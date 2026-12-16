// AI는 문장만 쓴다. 판정(judge 결과)은 바꾸지 않고, 이름·이메일은 보내지 않는다.
// SDK는 실제 생성 때만 불러온다 (dry 시험은 SDK·키 없이 돈다)

const MODEL = 'claude-opus-5-5';

const SCHEMA = {
  type: 'object',
  properties: {
    chapters: {
      type: 'array',
      items: {
        type: 'object',
        properties: { title: { type: 'string' }, body: { type: 'string' } },
        required: ['title', 'body'],
        additionalProperties: false,
      },
    },
  },
  required: ['chapters'],
  additionalProperties: false,
};

function systemPrompt(room) {
  return [
    `너는 신비사주의 하늘의 섬 신비도 ${room.room}에 있는 「${room.crew}」다. 신비사주가 만든 AI 가상 캐릭터다.`,
    `상품: ${room.product}. 말투: ${room.tone}`,
    '세계관: 구름 위를 나는 하늘의 섬 신비도. 나를 알아주는 새 아라조가 손님을 안내한다. 오방색 돛 5장(목·화·토·금·수), 흰 용과 봉황. 예언이 아니라 안내다. "하늘의 흐름은 도사가 읽고, 키는 당신이 잡아요."',
    '규칙:',
    '- 명리 판단을 새로 하지 마라. 사용자 메시지의 판정 JSON에 있는 내용만 이야기로 풀어라. 판정과 다른 결론을 쓰지 마라.',
    '- 용신이 "미확정"이면 보완 방향은 "채울 돛" 기준의 부드러운 제안으로만 쓰고, 단정하지 마라.',
    '- 한자를 쓰면 반드시 바로 뒤에 한글 독음을 괄호로 붙여라. 예: 癸酉(계유). 예외 없음.',
    '- 금지: 시기·금액 단정, 질병 언급, "행운 보장", "나쁜 기운", "기운이 약하다", "~할 것이다" 같은 예언형 문장, 다른 사람과 비교, 흉살을 사건처럼 말하기.',
    ...(room.extraRules || []).map((r) => `- ${r}`),
    '- 고객은 {{이름}} 자리표시자로 부른다. 실제 이름은 모른다.',
    `- 장은 정확히 ${room.chapters.length}개, 주어진 제목과 순서 그대로. 각 장 본문은 400~900자. 장 끝에 "이번 달 키 잡는 법" 행동 3개를 넣는다(인사·편지 장 제외).`,
  ].join('\n');
}

function userPrompt(room, judged, partnerJudged) {
  const payload = { 판정: judged, ...(partnerJudged ? { 상대_판정: partnerJudged } : {}), 장_제목: room.chapters };
  return `아래 판정 JSON만 근거로 리포트를 써 줘.\n\n${JSON.stringify(payload, null, 1)}`;
}

/** 실제 생성. 자격 증명이 없으면 dry 모드로 시험용 문장을 채워 흐름만 확인한다 */
async function write(room, judged, partnerJudged, { dry } = {}) {
  if (dry) return dryReport(room, judged);
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic();
  const msg = await client.beta.messages
    .stream({
      model: MODEL,
      max_tokens: 64000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'high', format: { type: 'json_schema', schema: SCHEMA } },
      system: systemPrompt(room),
      messages: [{ role: 'user', content: userPrompt(room, judged, partnerJudged) }],
    })
    .finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error(`생성 거절: ${msg.stop_details?.category ?? '알 수 없음'}`);
  if (msg.stop_reason === 'max_tokens') throw new Error('분량 초과로 잘림');
  const text = msg.content.find((b) => b.type === 'text')?.text;
  return { ...JSON.parse(text), model: msg.model, usage: msg.usage };
}

function dryReport(room, j) {
  return {
    model: 'dry-run',
    chapters: room.chapters.map((t, i) => ({
      title: t,
      body: `[시험용 문장] ${room.crew}가 {{이름}} 님께 드리는 ${i}장입니다. 일간은 ${j.dayMaster}이고, 강약 점수는 ${j.strength.score}로 ${j.guide}를 따릅니다. `
        + `원국은 ${Object.values(j.pillarsDisplay).filter(Boolean).join(' · ')}입니다. `
        + `오방 돛 가운데 채울 돛은 ${j.fillTargets.join('·') || '없음'}이에요. 이 문장은 API 연결 전 흐름 시험용이라 실제 리포트에는 나가지 않아요. `
        + '이번 달 키 잡는 법: 하나, 아침에 하늘 한 번 보기. 둘, 하루 한 줄 기록하기. 셋, 잠들기 전 숨 고르기.',
    })),
  };
}

module.exports = { write, systemPrompt, userPrompt };
