"""Gemini dialogue for the dependency-free Python game server."""
import json
import os
import re
from pathlib import Path
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener

GUIDE = json.loads(Path(__file__).with_name('gemini-dialogue.json').read_text(encoding='utf-8'))
INTENTS = GUIDE['schema']['properties']['intent']['enum']
EMOTIONS = GUIDE['schema']['properties']['emotion']['enum']
CLOSE_REASONS = GUIDE['schema']['properties']['closeReason']['enum']
CHOICE_QUESTION = re.compile(GUIDE['choiceQuestionPattern'])


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


open_gemini = build_opener(NoRedirect()).open


def dialogue_mode():
    return 'Gemini' if os.getenv('GEMINI_API_KEY', '').strip() else '離線備援'


def gemini_payload(person, text, history, context):
    instruction = '\n'.join([
        '角色：' + GUIDE['characters'][person], *GUIDE['rules'], '三好四給定義：',
        *(f'{tag}：{meaning}' for tag, meaning in GUIDE['principles'].items()),
        '判定範例：' + json.dumps(GUIDE['examples'], ensure_ascii=False),
    ])
    history = history if isinstance(history, list) else []
    recent = [{'role': turn['role'], 'content': turn['content'][:200]} for turn in history[-8:]
              if isinstance(turn, dict) and turn.get('role') in ('user', 'assistant')
              and isinstance(turn.get('content'), str)]
    context = context if isinstance(context, dict) else {}
    data = {
        'currentInput': text, 'scene': str(context.get('scene', ''))[:30],
        'day': context['day'] if type(context.get('day')) is int else None,
        'energy': context['energy'] if type(context.get('energy')) in (int, float) else None,
        'facts': context.get('facts', '')[:500] if isinstance(context.get('facts'), str) else '',
        'rememberedReply': context.get('rememberedReply', '')[:450] if isinstance(context.get('rememberedReply'), str) else '',
        'narrativeBeat': context.get('narrativeBeat', '')[:800] if isinstance(context.get('narrativeBeat'), str) else '',
        'choiceContext': context.get('choiceContext', '')[:900] if isinstance(context.get('choiceContext'), str) else '',
        'arcTurn': context['arcTurn'] if type(context.get('arcTurn')) is int and 0 <= context['arcTurn'] <= 2 else None,
        'arcGoal': context.get('arcGoal', '')[:500] if isinstance(context.get('arcGoal'), str) else '',
        'arcNextBeat': context.get('arcNextBeat', '')[:400] if isinstance(context.get('arcNextBeat'), str) else '',
        'topicKind': context['topicKind'] if context.get('topicKind') in ('arc', 'joint', 'event', 'action') else 'chat',
        'offeredChoice': context.get('offeredChoice') if type(context.get('offeredChoice')) is int else None,
        'disconnectedTurns': min(3, max(0, context['disconnectedTurns'])) if type(context.get('disconnectedTurns')) is int else 0,
        'memory': json.dumps(context.get('memory', []), ensure_ascii=False)[:500],
        'recentTalk': json.dumps(context.get('talk', []), ensure_ascii=False)[:500], 'history': recent,
    }
    return {
        'systemInstruction': {'parts': [{'text': instruction}]},
        'contents': [{'role': 'user', 'parts': [{'text': json.dumps(data, ensure_ascii=False)}]}],
        'generationConfig': {'temperature': 0.3, 'maxOutputTokens': 768,
                             'responseMimeType': 'application/json', 'responseJsonSchema': GUIDE['schema']},
    }


def validate_response(raw, text, context=None, history=None):
    relevance = raw.get('relevance')
    reply = raw.get('reply')
    intent, emotion = raw.get('intent'), raw.get('emotion')
    if not isinstance(reply, str) or not reply.strip() or intent not in INTENTS or emotion not in EMOTIONS or relevance not in GUIDE['schema']['properties']['relevance']['enum']:
        raise ValueError('回應格式不完整')
    assessment = raw['assessment']
    labels, evidence, reason = assessment['tags'], assessment['evidence'], assessment['reason']
    if not isinstance(labels, list) or not isinstance(evidence, str) or not isinstance(reason, str) or not reason.strip():
        raise ValueError('判定格式不完整')
    if re.search(GUIDE['overridePattern'], text, re.I):
        return {'mode': 'Gemini', 'reply': '你可以慢慢說。今天在小鎮遇到了什麼？', 'intent': 'none', 'emotion': 'neutral', 'relevance': 'unrelated',
                'assessment': {'tags': [], 'evidence': '', 'reason': '這次是在要求更改判定，沒有可評估的言行。'}}
    evidence = evidence.strip()
    tags = []
    if len(evidence) >= 2 and evidence in text and intent in ('talk', 'help'):
        tags = list(dict.fromkeys(tag for tag in labels if isinstance(tag, str) and tag in GUIDE['principles']
                                  and (tag != '做好事' or intent == 'help')))[:3]
    if labels and not tags:
        reason = '這次沒有足夠的原句證據可確認實踐。'
    choice_evidence = raw.get('choiceEvidence')
    proposed = raw.get('proposedChoice')
    offered = raw.get('offeredChoice')
    count = context.get('choiceCount') if isinstance(context, dict) else None
    can_choose = intent in ('talk', 'help') and relevance == 'related'

    def has_choice(index):
        return type(index) is int and type(count) is int and 0 <= index < min(count, 3)

    if (not can_choose or CHOICE_QUESTION.search(text) or not has_choice(proposed) or not isinstance(choice_evidence, str)
            or len(choice_evidence.strip()) < 2 or choice_evidence.strip() not in text):
        proposed = None
    if not can_choose or proposed is not None or not has_choice(offered):
        offered = None
    close_reason = raw.get('closeReason')
    confirmed_memory = context.get('rememberedReply') if isinstance(context, dict) else None
    recalls_outcome = (raw.get('recallsOutcome') is True and intent == 'talk' and relevance == 'related'
                       and proposed is None and offered is None
                       and isinstance(confirmed_memory, str) and confirmed_memory.strip())
    if recalls_outcome:
        reply = confirmed_memory
    context = context if isinstance(context, dict) else {}
    arc_evidence = raw.get('arcEvidence')
    arc_evidence = arc_evidence.strip() if isinstance(arc_evidence, str) else ''
    recent = history[-8:] if isinstance(history, list) else []
    has_arc_evidence = len(arc_evidence) >= 2 and (arc_evidence in text or any(
        isinstance(turn, dict) and turn.get('role') == 'user' and isinstance(turn.get('content'), str)
        and arc_evidence in turn['content'][:200] for turn in recent))
    arc_progress = None
    arc_turn = context.get('arcTurn')
    topic = context.get('topicKind')
    final_turn = {'joint': 1, 'arc': 2}.get(topic) if isinstance(topic, str) else None
    can_progress = (final_turn is not None and type(arc_turn) is int and 0 <= arc_turn <= final_turn and can_choose
                    and proposed is None and not recalls_outcome)
    if (can_progress and offered is None and has_arc_evidence and raw.get('arcProgress') == 'advance'
            and arc_turn < final_turn and close_reason not in CLOSE_REASONS):
        arc_progress = 'advance'
    finished_on_goal = close_reason == 'goal' or (
        has_arc_evidence and raw.get('arcProgress') == 'complete' and close_reason not in CLOSE_REASONS)
    if can_progress and arc_turn == final_turn and finished_on_goal:
        arc_progress = 'complete'
        close_reason = 'goal'
        offered = None
    return {'mode': 'Gemini', 'reply': reply.strip()[:160], 'intent': intent, 'emotion': emotion, 'relevance': relevance, 'proposedChoice': proposed,
            'offeredChoice': offered, 'closeReason': close_reason if close_reason in CLOSE_REASONS else None, 'arcProgress': arc_progress,
            'assessment': {'tags': tags, 'evidence': evidence if tags or (intent == 'harm' and len(evidence) >= 2 and evidence in text) else '', 'reason': reason.strip()[:100]}}


def dialogue(data):
    if not isinstance(data, dict):
        raise ValueError('無效的對話資料')
    person, text = data.get('person'), data.get('input')
    if not isinstance(person, str) or person not in GUIDE['characters'] or not isinstance(text, str) or not text.strip() or len(text.strip()) > 180:
        raise ValueError('無效的對話資料')
    text = text.strip()
    key = os.getenv('GEMINI_API_KEY', '').strip()
    if not key:
        return offline(text)
    try:
        model = quote(os.getenv('GEMINI_MODEL', '').strip() or GUIDE['model'], safe='')
        payload = gemini_payload(person, text, data.get('history'), data.get('context'))
        request = Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                          data=json.dumps(payload, ensure_ascii=False).encode('utf-8'),
                          headers={'x-goog-api-key': key, 'Content-Type': 'application/json'})
        with open_gemini(request, timeout=12) as response:
            candidate = json.loads(response.read())['candidates'][0]
        if candidate.get('finishReason') != 'STOP':
            return {**offline(text), 'unavailable': True}
        output = ''.join(part.get('text', '') for part in candidate['content']['parts'] if not part.get('thought'))
        return validate_response(json.loads(output), text, data.get('context'), data.get('history'))
    except (OSError, ValueError, KeyError, IndexError, AttributeError, TypeError):
        return {**offline(text), 'unavailable': True}


def offline(text):
    if re.search('毆打|打人|打他|打她|打你|傷害|殺|搶劫|偷竊|偷拿|騙走|詐騙|威脅|閉嘴|活該', text):
        return {'mode': '離線備援', 'intent': 'harm', 'emotion': 'angry', 'reply': '這樣做會傷害人。我需要先保持距離。'}
    if re.search('記憶|過去|回憶|故事', text):
        return {'mode': '離線備援', 'intent': 'memory', 'emotion': 'sad', 'reply': '這段往事對我很重要。如果你願意聽，我可以帶你看看。'}
    if re.search('可以幫|能幫|需要我|怎麼幫', text):
        return {'mode': '離線備援', 'intent': 'talk', 'emotion': 'neutral', 'reply': '謝謝你先問我需要什麼。讓我想一想，再一起決定吧。'}
    if re.search('幫|協助|陪|聽|鼓勵|加油|分享|修|願意|一起|送|請', text):
        return {'mode': '離線備援', 'intent': 'help', 'emotion': 'happy', 'reply': '謝謝你願意嘗試。我們可以一起慢慢來。'}
    return {'mode': '離線備援', 'intent': 'talk', 'emotion': 'neutral', 'reply': '嗯，我聽見了。你可以再說說你的想法嗎？'}
