// 사주 AI 명식 엔진 v0.1 — 계산은 코드가 한다 (AI는 계산하지 않음)
// 기반: manseryeok 2.0.0 (한국천문연구원 정본 데이터, 진태양시·과거 서머타임 보정)
const m = require('manseryeok');

const ELEMENT_OF_STEM = { 갑: '목', 을: '목', 병: '화', 정: '화', 무: '토', 기: '토', 경: '금', 신: '금', 임: '수', 계: '수' };
const ELEMENT_OF_BRANCH = { 인: '목', 묘: '목', 사: '화', 오: '화', 진: '토', 술: '토', 축: '토', 미: '토', 신: '금', 유: '금', 해: '수', 자: '수' };
const ELEMENTS = ['목', '화', '토', '금', '수'];

/**
 * input: { year, month, day, calendar: 'solar'|'lunar', isLeapMonth, gender: 'male'|'female',
 *          hour?, minute? (모르면 생략), longitude? (국내판 기본 127.5) }
 * 반환: 리포트 생성·검수에 쓰는 명식 JSON
 */
function buildChart(input) {
  const timeKnown = Number.isInteger(input.hour);
  const birth = {
    year: input.year, month: input.month, day: input.day,
    // 시간을 모르면 정오로 계산한 뒤 시주는 버린다 (연·월·일주는 정오 기준으로 안정적)
    hour: timeKnown ? input.hour : 12,
    minute: timeKnown ? (input.minute || 0) : 0,
    isLunar: input.calendar === 'lunar',
    isLeapMonth: !!input.isLeapMonth,
    gender: input.gender,
    trueSolarTime: { longitude: input.longitude ?? 127.5, applyEquationOfTime: true, applyHistoricalDst: true },
    dayBoundary: 'jasi', // 아이린 상담 관행: 자시(23시~)부터 다음 날로 본다 (회귀 검증 67건으로 확인)
  };
  const r = m.calculateFourPillars(birth);
  const o = r.toObject();

  const pillars = { year: o.year, month: o.month, day: o.day, hour: timeKnown ? o.hour : null };
  const chars = [];
  for (const [pos, p] of Object.entries(pillars)) {
    if (!p) continue;
    chars.push({ pos, kind: 'stem', char: p[0], element: ELEMENT_OF_STEM[p[0]] });
    chars.push({ pos, kind: 'branch', char: p[1], element: ELEMENT_OF_BRANCH[p[1]] });
  }
  const elementCount = Object.fromEntries(ELEMENTS.map((e) => [e, chars.filter((c) => c.element === e).length]));

  // 절기 경계일 여부: 생일 ±1일 안에 절(節)이 들어 있으면 시간 모름일 때 월주가 바뀔 수 있다
  const nearTerm = isNearSolarTermBoundary(input, birth);

  return {
    engine: 'manseryeok@2.0.0',
    precision: timeKnown ? '8자(시간 포함)' : '6자(시간 모름)',
    pillars,
    dayMaster: { stem: o.day[0], element: ELEMENT_OF_STEM[o.day[0]] },
    elementCount,
    tenGods: timeKnown ? r.tenGods : { ...r.tenGods, hour: null }, // 시간 모름이면 시주 십신도 버린다
    voidBranches: r.voidBranches,
    luckPillars: r.luckPillars || null,
    flags: { timeKnown, solarTermBoundary: nearTerm },
  };
}

function isNearSolarTermBoundary(input, birth) {
  if (Number.isInteger(input.hour)) return false; // 시간을 알면 정확히 판정됨
  const early = m.calculateFourPillars({ ...birth, hour: 0, minute: 0 }).toObject().month;
  const late = m.calculateFourPillars({ ...birth, hour: 23, minute: 59 }).toObject().month;
  return early !== late; // 하루 안에서 월주가 바뀌면 "절입 전/후" 질문이 필요
}

module.exports = { buildChart };
