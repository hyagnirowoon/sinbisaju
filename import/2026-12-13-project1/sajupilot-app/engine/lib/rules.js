// 판정은 규칙표가 한다 — AI는 이 결과를 바꾸지 않고 문장으로만 옮긴다.
// 강약 규칙 v1: strength_v1.py(아이린 기초분석 16건으로 맞춘 첫 버전)를 그대로 옮김.

const HANJA_STEM = { 갑: '甲', 을: '乙', 병: '丙', 정: '丁', 무: '戊', 기: '己', 경: '庚', 신: '辛', 임: '壬', 계: '癸' };
const HANJA_BRANCH = { 자: '子', 축: '丑', 인: '寅', 묘: '卯', 진: '辰', 사: '巳', 오: '午', 미: '未', 신: '申', 유: '酉', 술: '戌', 해: '亥' };
const EL_OF_STEM = { 갑: '목', 을: '목', 병: '화', 정: '화', 무: '토', 기: '토', 경: '금', 신: '금', 임: '수', 계: '수' };
const EL_OF_BRANCH = { 자: '수', 축: '토', 인: '목', 묘: '목', 진: '토', 사: '화', 오: '화', 미: '토', 신: '금', 유: '금', 술: '토', 해: '수' };
// 지장간 (여기·중기·정기) — 도구_명식분석 v1.0과 같은 표
const HIDDEN = { 자: '임계', 축: '계신기', 인: '무병갑', 묘: '갑을', 진: '을계무', 사: '무경병', 오: '병기정', 미: '정을기', 신: '무임경', 유: '경신', 술: '신정무', 해: '무갑임' };
const SHENG = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };
const ELEMENTS = ['목', '화', '토', '금', '수'];
const EL_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };

/** 간지 한 쌍을 "乙亥(을해)" 꼴로 — 한자에는 언제나 독음을 붙인다 */
function withReading(pillar) {
  return `${HANJA_STEM[pillar[0]]}${HANJA_BRANCH[pillar[1]]}(${pillar})`;
}

/** 지장간 가중 오행 (천간 1.0, 지지: 정기 1.0 · 중기 0.5 · 여기 0.3) */
function weightedElements(pillars) {
  const w = Object.fromEntries(ELEMENTS.map((e) => [e, 0]));
  for (const p of pillars) {
    if (!p) continue;
    w[EL_OF_STEM[p[0]]] += 1.0;
    const hs = [...HIDDEN[p[1]]];
    const weights = hs.length === 1 ? [1.0] : hs.length === 2 ? [0.3, 1.0] : [0.3, 0.5, 1.0];
    hs.forEach((h, i) => { w[EL_OF_STEM[h]] += weights[i]; });
  }
  for (const e of ELEMENTS) w[e] = Number(w[e].toFixed(1));
  return w;
}

/** 강약 규칙 v1. 시간 모름이면 시주를 빼고 같은 식으로 계산한다(6자 기준 검증은 아직 없음 → flag) */
function strength(chart) {
  const { year, month, day, hour } = chart.pillars;
  const w = weightedElements([year, month, day, hour]);
  const de = EL_OF_STEM[day[0]];
  const ins = ELEMENTS.find((e) => SHENG[e] === de);
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  let s = (w[de] + w[ins]) / total;
  s += [de, ins].includes(EL_OF_BRANCH[day[1]]) ? 0.03 : -0.03;
  const verdict = s > 0.5 ? '신강' : s < 0.45 ? '신약' : '중화';
  const border = Math.min(Math.abs(s - 0.45), Math.abs(s - 0.5)) < 0.03;
  return { score: Number(s.toFixed(3)), verdict, balanceGuide: border, sixCharOnly: !hour };
}

/** 오방 돛: 가중 오행으로 펼친 돛·채울 돛을 정한다 (평균보다 1.0 이상 많으면 펼침, 0.5 이하면 채움) */
function sails(chart) {
  const w = weightedElements(Object.values(chart.pillars));
  const avg = Object.values(w).reduce((a, b) => a + b, 0) / 5;
  return ELEMENTS.map((e) => ({
    element: e, hanja: EL_HANJA[e], weight: w[e],
    state: w[e] >= avg + 1.0 ? '활짝' : w[e] <= 0.5 ? '채울 돛' : '보통',
  }));
}

/** 리포트 생성에 넘길 판정 묶음. 용신 규칙은 아직 없음(v0 작업 중) → 보완 방향은 '가정'으로 표시 */
function judge(chart) {
  const st = strength(chart);
  const sl = sails(chart);
  return {
    pillarsDisplay: Object.fromEntries(Object.entries(chart.pillars).map(([k, p]) => [k, p ? withReading(p) : null])),
    dayMaster: `${HANJA_STEM[chart.dayMaster.stem]}(${chart.dayMaster.stem}) · ${EL_HANJA[chart.dayMaster.element]}(${chart.dayMaster.element})`,
    strength: st,
    guide: st.balanceGuide ? '균형 가이드' : st.verdict === '신강' ? '덜어 내기 가이드' : st.verdict === '신약' ? '채우기 가이드' : '균형 가이드',
    sails: sl,
    fillTargets: sl.filter((s) => s.state === '채울 돛').map((s) => s.element),
    yongsin: { status: '미확정', note: '용신 규칙 v0 확정 전. 보완 방향은 채울 돛 기준의 가정으로만 쓴다.' },
    flags: chart.flags,
  };
}

module.exports = { judge, strength, sails, weightedElements, withReading, HANJA_STEM, HANJA_BRANCH };
