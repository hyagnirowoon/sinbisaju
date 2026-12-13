// 자동 품질 심사 — 통과 기준: 금지어 0건, 독음 누락 0건, 장 구성·분량 충족 (PRD 9장)
const FORBIDDEN = [
  /기운이 약하/, /나쁜 기운/, /행운(을)? 보장/, /사건이 생긴/, /바람기/, /불운/, /액운/, /흉하다/,
  /(할|될|올|생길|온다고 할) 것이다/, /반드시 [가-힣]+(된다|한다)/,
  /\d+\s*(원|만원|억)/, /\d{4}년 \d{1,2}월 \d{1,2}일에/, // 금액·날짜 단정
  /((^|\s)암(이|을|에|으로|\s)|당뇨|우울증|고혈압|질환|질병)/,
];
const PAIR_FORBIDDEN = [/궁합 점수/, /\d+\s*점/, /헤어지/, /이별하게/, /결혼하게 될/, /결혼은 (안|못)/];

// 한자(CJK) 연속 뒤에 바로 "(한글)"이 붙지 않으면 독음 누락
function missingReadings(text) {
  const miss = [];
  const re = /[一-鿿]+/g;
  let m;
  while ((m = re.exec(text))) {
    const after = text.slice(m.index + m[0].length);
    if (!/^\([가-힣·\s]+\)/.test(after)) miss.push(m[0]);
  }
  return miss;
}

function review(report, room) {
  const problems = [];
  const all = report.chapters.map((c) => `${c.title}\n${c.body}`).join('\n');
  const rules = room.pair ? FORBIDDEN.concat(PAIR_FORBIDDEN) : FORBIDDEN;
  for (const r of rules) {
    const hit = all.match(r);
    if (hit) problems.push({ kind: '금지어', detail: hit[0] });
  }
  for (const h of missingReadings(all)) problems.push({ kind: '독음 누락', detail: h });
  if (report.chapters.length !== room.chapters.length) {
    problems.push({ kind: '구조', detail: `장 수 ${report.chapters.length}/${room.chapters.length}` });
  }
  report.chapters.forEach((c, i) => {
    if ((c.body || '').replace(/\s/g, '').length < 120) problems.push({ kind: '분량', detail: `${i}장 "${c.title}" 너무 짧음` });
  });
  if (room.pair && /상대방 이름|실명/.test(all)) problems.push({ kind: '개인정보', detail: '상대방 이름 노출 의심' });
  return { pass: problems.length === 0, problems };
}

module.exports = { review, missingReadings };
