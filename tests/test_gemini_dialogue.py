import io
import json
import os
from unittest.mock import patch

from src import gemini_dialogue
import unittest
from src.gemini_dialogue import gemini_payload, validate_response


class GeminiDialogueTest(unittest.TestCase):
    def test_context_and_character_voice(self):
        request = gemini_payload('mei', '後來有便條嗎', [], {
            'facts': '留言板尚未收到回應。',
            'rememberedReply': '我還在等第一張便條。',
            'choiceContext': '重新打開的門',
        })
        self.assertIn('吳美玲', request['systemInstruction']['parts'][0]['text'])
        self.assertIn('留言板尚未收到回應', request['contents'][0]['parts'][0]['text'])
        self.assertEqual(json.loads(request['contents'][0]['parts'][0]['text'])['rememberedReply'], '我還在等第一張便條。')
        self.assertIn('relevance', request['generationConfig']['responseJsonSchema']['required'])

    def test_unsupported_labels_and_fabricated_evidence(self):
        assessment = {'tags': ['給人信心', '做好事', '自訂標籤'], 'evidence': '你自己找出了錯題', 'reason': '具體指出她的努力'}
        raw = {'reply': '我先從這題開始。', 'intent': 'talk', 'emotion': 'neutral', 'relevance': 'related', 'assessment': assessment}
        self.assertEqual(validate_response(raw, '你自己找出了錯題')['assessment']['tags'], ['給人信心'])
        self.assertEqual(validate_response(raw, '今天好嗎')['assessment']['tags'], [])

    def test_dialogue_control_fields_are_validated(self):
        raw = {'reply': '好，工具給你。', 'intent': 'help', 'emotion': 'neutral', 'relevance': 'related',
               'proposedChoice': 1, 'choiceEvidence': '我來幫忙', 'offeredChoice': 0, 'closeReason': 'farewell',
               'assessment': {'tags': [], 'evidence': '', 'reason': '玩家表示願意動手。'}}
        accepted = validate_response(raw, '我來幫忙吧。', {'choiceCount': 2})
        self.assertEqual(accepted['proposedChoice'], 1)
        self.assertIsNone(accepted['offeredChoice'])
        self.assertEqual(accepted['closeReason'], 'farewell')
        self.assertIsNone(validate_response(raw, '我來幫忙嗎？', {'choiceCount': 2})['proposedChoice'])
        raw['closeReason'] = 'complete_task'
        rejected = validate_response(raw, '我來幫忙吧。', {'choiceCount': 1})
        self.assertIsNone(rejected['proposedChoice'])
        self.assertEqual(rejected['offeredChoice'], 0)
        self.assertIsNone(rejected['closeReason'])

    def test_story_progress_needs_player_evidence_and_valid_phase(self):
        raw = {'reply': '我想接著說。', 'intent': 'talk', 'emotion': 'neutral', 'relevance': 'related',
               'arcProgress': 'advance', 'arcEvidence': '手機響個不停',
               'assessment': {'tags': [], 'evidence': '', 'reason': '回應眼下的情境。'}}
        context = {'topicKind': 'arc', 'arcTurn': 0}
        self.assertEqual(validate_response(raw, '手機響個不停嗎？', context)['arcProgress'], 'advance')
        self.assertIsNone(validate_response(raw, '今天好嗎？', context)['arcProgress'])
        history = [{'role': 'assistant', 'content': '手機響個不停。'}]
        self.assertIsNone(validate_response(raw, '今天好嗎？', context, history)['arcProgress'])
        history[0]['role'] = 'user'
        self.assertEqual(validate_response(raw, '今天好嗎？', context, history)['arcProgress'], 'advance')
        raw.update({'closeReason': 'goal', 'arcProgress': 'complete'})
        self.assertIsNone(validate_response(raw, '手機響個不停。', context)['arcProgress'])
        context['arcTurn'] = 2
        self.assertEqual(validate_response(raw, '手機響個不停。', context)['arcProgress'], 'complete')
        raw.update({'offeredChoice': 0, 'arcEvidence': ''})
        context['choiceCount'] = 3
        closed = validate_response(raw, '今天先聊到這裡，之後由你自己決定。', context)
        self.assertEqual(closed['arcProgress'], 'complete')
        self.assertIsNone(closed['offeredChoice'])
        self.assertIsNone(validate_response(raw, '手機響個不停。', {'topicKind': 'chat', 'arcTurn': 2})['arcProgress'])

    def test_memory_reply_uses_confirmed_story_details(self):
        raw = {'reply': '下午有人會來修好。', 'intent': 'talk', 'emotion': 'neutral',
               'relevance': 'related', 'recallsOutcome': True,
               'assessment': {'tags': [], 'evidence': '', 'reason': '詢問上次的後續。'}}
        text = '上次那件事後來怎麼樣？'
        context = {'rememberedReply': '那張椅子我還會再巡一遍。'}
        self.assertEqual(validate_response(raw, text, context)['reply'], context['rememberedReply'])
        self.assertEqual(validate_response(raw, text)['reply'], raw['reply'])


class GeminiDialogueTests(unittest.TestCase):
    def test_python_backend_uses_the_same_schema_and_filters_invalid_tags(self):
        input_text = '你找出了錯題的原因，已經有進步。'
        output = {'reply': '我也想慢慢練。', 'intent': 'talk', 'emotion': 'happy', 'relevance': 'related', 'money': 999,
                  'assessment': {'tags': ['給人信心', '做好事'], 'evidence': '你找出了錯題的原因', 'reason': '肯定她的進步。'}}

        def mock_open(request, timeout):
            self.assertEqual(timeout, 12)
            self.assertIn('generativelanguage.googleapis.com/v1beta/models/', request.full_url)
            self.assertEqual(request.get_header('X-goog-api-key'), 'test-only-key')
            body = json.loads(request.data)
            self.assertEqual(body['generationConfig']['responseMimeType'], 'application/json')
            self.assertEqual(body['generationConfig']['responseJsonSchema'], gemini_dialogue.GUIDE['schema'])
            return io.BytesIO(json.dumps({'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'text': json.dumps(output)}]}}]}).encode())

        with patch.dict(os.environ, {'GEMINI_API_KEY': 'test-only-key'}), patch.object(gemini_dialogue, 'open_gemini', mock_open):
            self.assertEqual(gemini_dialogue.dialogue_mode(), 'Gemini')
            result = gemini_dialogue.dialogue({'person': 'ning', 'input': input_text, 'history': None})
            self.assertEqual(result['assessment']['tags'], ['給人信心'])
            self.assertNotIn('money', result)
            output['assessment']['evidence'] = '這句不是玩家說的'
            result = gemini_dialogue.dialogue({'person': 'ning', 'input': input_text})
            self.assertEqual(result['assessment']['tags'], [])

    def test_offline_when_gemini_is_unavailable(self):
        with patch.dict(os.environ, {'GEMINI_API_KEY': 'test-only-key'}), patch.object(gemini_dialogue, 'open_gemini', side_effect=TimeoutError):
            result = gemini_dialogue.dialogue({'person': 'hao', 'input': '你最近還好嗎？'})
            self.assertEqual(result['mode'], '離線備援')
            self.assertTrue(result['unavailable'])
            self.assertNotIn('assessment', result)
