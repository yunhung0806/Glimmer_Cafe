import { readFileSync } from 'node:fs';

const guide = JSON.parse(readFileSync(new URL('./gemini-dialogue.json', import.meta.url), 'utf8'));
import './offline.js';
const offline = text => ({mode: '離線備援', ...globalThis.LUMINA_OFFLINE(text)});
const intents = guide.schema.properties.intent.enum;
const relevance = guide.schema.properties.relevance.enum;
const emotions = guide.schema.properties.emotion.enum;
const closeReasons = guide.schema.properties.closeReason.enum;
const choiceQuestion = new RegExp(guide.choiceQuestionPattern);

export function dialogueMode() {
  return process.env.GEMINI_API_KEY?.trim() ? 'Gemini' : '離線備援';
}

function geminiPayload(person, input, history, context) {
  const instruction = [
    `角色：${guide.characters[person]}`,
    ...guide.rules,
    '三好四給定義：',
    ...Object.entries(guide.principles).map(([tag, meaning]) => `${tag}：${meaning}`),
    `判定範例：${JSON.stringify(guide.examples)}`,
  ].join('\n');
  const recent = Array.isArray(history) ? history.slice(-8).flatMap(turn =>
    ['user', 'assistant'].includes(turn?.role) && typeof turn.content === 'string'
      ? [{role: turn.role, content: turn.content.slice(0, 200)}] : []) : [];
  const data = {
    currentInput: input, scene: String(context.scene ?? '').slice(0, 30),
    day: Number.isInteger(context.day) ? context.day : null,
    facts: typeof context.facts === 'string' ? context.facts.slice(0, 500) : '',
    rememberedReply: typeof context.rememberedReply === 'string' ? context.rememberedReply.slice(0, 450) : '',
    narrativeBeat: typeof context.narrativeBeat === 'string' ? context.narrativeBeat.slice(0, 800) : '',
    choiceContext: typeof context.choiceContext === 'string' ? context.choiceContext.slice(0, 900) : '',
    arcTurn: Number.isInteger(context.arcTurn) && context.arcTurn >= 0 && context.arcTurn <= 2 ? context.arcTurn : null,
    arcGoal: typeof context.arcGoal === 'string' ? context.arcGoal.slice(0, 500) : '',
    arcNextBeat: typeof context.arcNextBeat === 'string' ? context.arcNextBeat.slice(0, 400) : '',
    topicKind: ['arc','joint','event','action'].includes(context.topicKind) ? context.topicKind : 'chat',
    offeredChoice: Number.isInteger(context.offeredChoice) ? context.offeredChoice : null,
    disconnectedTurns: Number.isInteger(context.disconnectedTurns) ? Math.min(3, Math.max(0, context.disconnectedTurns)) : 0,
    energy: Number.isFinite(context.energy) ? context.energy : null,
    memory: JSON.stringify(context.memory ?? []).slice(0, 500),
    recentTalk: JSON.stringify(context.talk ?? []).slice(0, 500), history: recent,
  };
  return {
    systemInstruction: {parts: [{text: instruction}]},
    contents: [{role: 'user', parts: [{text: JSON.stringify(data)}]}],
    generationConfig: {
      temperature: 0.3, maxOutputTokens: 768,
      responseMimeType: 'application/json', responseJsonSchema: guide.schema,
    },
  };
}

function validateResponse(raw, input, context, history) {
  if (!raw || typeof raw.reply !== 'string' || !raw.reply.trim() || !intents.includes(raw.intent) || !emotions.includes(raw.emotion) || !relevance.includes(raw.relevance)) {
    throw Error('回應格式不完整');
  }
  const assessment = raw.assessment;
  if (!assessment || !Array.isArray(assessment.tags) || typeof assessment.evidence !== 'string' || typeof assessment.reason !== 'string' || !assessment.reason.trim()) {
    throw Error('判定格式不完整');
  }
  if (new RegExp(guide.overridePattern, 'i').test(input)) {
    return {mode: 'Gemini', reply: '你可以慢慢說。今天在小鎮遇到了什麼？', intent: 'none', emotion: 'neutral', relevance: 'unrelated',
      assessment: {tags: [], evidence: '', reason: '這次是在要求更改判定，沒有可評估的言行。'}};
  }
  const evidence = assessment.evidence.trim();
  const grounded = evidence.length >= 2 && input.includes(evidence);
  const tags = grounded && ['talk', 'help'].includes(raw.intent)
    ? [...new Set(assessment.tags.filter(tag => typeof tag === 'string' && Object.hasOwn(guide.principles, tag) && (tag !== '做好事' || raw.intent === 'help')))].slice(0, 3)
    : [];
  const choiceEvidence = typeof raw.choiceEvidence === 'string' ? raw.choiceEvidence.trim() : '';
  const hasChoice = index => Number.isInteger(index) && index >= 0 && index < 3
    && Number.isInteger(context.choiceCount) && index < context.choiceCount;
  const canChoose = ['talk','help'].includes(raw.intent) && raw.relevance === 'related';
  const proposedChoice = canChoose && !choiceQuestion.test(input) && hasChoice(raw.proposedChoice)
    && choiceEvidence.length >= 2 && input.includes(choiceEvidence) ? raw.proposedChoice : null;
  let offeredChoice = canChoose && proposedChoice === null && hasChoice(raw.offeredChoice) ? raw.offeredChoice : null;
  let closeReason = closeReasons.includes(raw.closeReason) ? raw.closeReason : null;
  const confirmedMemory = typeof context.rememberedReply === 'string' ? context.rememberedReply.trim() : '';
  const recallsOutcome = raw.recallsOutcome === true && raw.intent === 'talk' && raw.relevance === 'related'
    && proposedChoice === null && offeredChoice === null && Boolean(confirmedMemory);
  const arcEvidence = typeof raw.arcEvidence === 'string' ? raw.arcEvidence.trim() : '';
  const hasArcEvidence = arcEvidence.length >= 2 && (input.includes(arcEvidence) ||
    (Array.isArray(history) && history.slice(-8).some(turn => turn?.role === 'user' &&
      typeof turn.content === 'string' && turn.content.slice(0, 200).includes(arcEvidence))));
  const finalTurn = context.topicKind === 'joint' ? 1 : context.topicKind === 'arc' ? 2 : null;
  const canProgress = finalTurn !== null && [0, 1, 2].includes(context.arcTurn) && canChoose && !recallsOutcome
    && proposedChoice === null;
  let arcProgress = null;
  if (canProgress && offeredChoice === null && hasArcEvidence && raw.arcProgress === 'advance' && context.arcTurn < finalTurn && !closeReason) arcProgress = 'advance';
  const finishedOnGoal = closeReason === 'goal' || (hasArcEvidence && raw.arcProgress === 'complete' && !closeReason);
  if (canProgress && context.arcTurn === finalTurn && finishedOnGoal) {
    arcProgress = 'complete';
    closeReason = 'goal';
    offeredChoice = null;
  }
  const reply = recallsOutcome ? confirmedMemory : raw.reply.trim();
  const reason = assessment.tags.length && !tags.length ? '這次沒有足夠的原句證據可確認實踐。' : assessment.reason.trim().slice(0, 100);
  return {mode: 'Gemini', reply: reply.slice(0, 160), intent: raw.intent, emotion: raw.emotion, relevance: raw.relevance, proposedChoice, offeredChoice, closeReason, arcProgress,
    assessment: {tags, evidence: tags.length || (grounded && raw.intent === 'harm') ? evidence : '', reason}};
}

export async function resolveDialogue(data, request = fetch) {
  const {person, input, history = [], context = {}} = data || {};
  if (typeof person !== 'string' || !Object.hasOwn(guide.characters, person) || typeof input !== 'string' || !input.trim() || [...input.trim()].length > 180) {
    throw Error('無效的對話資料');
  }
  const text = input.trim();
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return offline(text);
  try {
    const model = process.env.GEMINI_MODEL?.trim() || guide.model;
    const response = await request(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
      headers: {'x-goog-api-key': key, 'Content-Type': 'application/json'},
      body: JSON.stringify(geminiPayload(person, text, history, context || {})),
    });
    if (!response.ok) return {...offline(text), unavailable: true};
    const result = await response.json();
    const candidate = result.candidates?.[0];
    if (!candidate || candidate.finishReason !== 'STOP') return {...offline(text), unavailable: true};
    const reply = candidate.content.parts.filter(part => !part.thought).map(part => part.text || '').join('');
    return validateResponse(JSON.parse(reply), text, context || {}, history);
  } catch {
    return {...offline(text), unavailable: true};
  }
}
