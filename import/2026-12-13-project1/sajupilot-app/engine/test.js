// 엔진 기본 검증 — 라이브러리 README의 알려진 값과 대조
const assert = require('assert');
const { buildChart } = require('./lib/chart');
const m = require('manseryeok');
let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('✓', name); };

t('README 예시: 1992-10-24 05:30 = 임신·경술·계유·을묘 (보정 없이)', () => {
  const o = m.calculateFourPillars({ year: 1992, month: 10, day: 24, hour: 5, minute: 30 }).toObject();
  assert.deepStrictEqual(o, { year: '임신', month: '경술', day: '계유', hour: '을묘' });
});

t('음력 1992-09-29 입력 = 양력 1992-10-24와 같은 일주', () => {
  const a = buildChart({ year: 1992, month: 10, day: 24, calendar: 'solar', gender: 'female' });
  const b = buildChart({ year: 1992, month: 9, day: 29, calendar: 'lunar', gender: 'female' });
  assert.strictEqual(a.pillars.day, b.pillars.day);
});

t('시간 모름 → 6자, 시주 null', () => {
  const c = buildChart({ year: 1985, month: 7, day: 3, calendar: 'solar', gender: 'male' });
  assert.strictEqual(c.pillars.hour, null);
  assert.strictEqual(Object.values(c.elementCount).reduce((a, b) => a + b), 6);
});

t('시간 앎 → 8자', () => {
  const c = buildChart({ year: 1985, month: 7, day: 3, hour: 9, minute: 10, calendar: 'solar', gender: 'male' });
  assert.ok(c.pillars.hour);
  assert.strictEqual(Object.values(c.elementCount).reduce((a, b) => a + b), 8);
});

t('입춘 당일(2024-02-04, 시간 모름) → 절기 경계 플래그', () => {
  const c = buildChart({ year: 2024, month: 2, day: 4, calendar: 'solar', gender: 'female' });
  assert.strictEqual(c.flags.solarTermBoundary, true);
});

t('진태양시: 07:05 KST 서울 → 묘시 (README 예시)', () => {
  const c = buildChart({ year: 1990, month: 5, day: 15, hour: 7, minute: 5, longitude: 126.978, calendar: 'solar', gender: 'male' });
  assert.strictEqual(c.pillars.hour[1], '묘');
});

t('대운 포함 (성별 입력 시)', () => {
  const c = buildChart({ year: 1990, month: 5, day: 15, hour: 14, minute: 30, calendar: 'solar', gender: 'male' });
  assert.ok(c.luckPillars && c.luckPillars.pillars.length > 0);
});

console.log(`\n${pass}개 통과`);
console.log(JSON.stringify(buildChart({ year: 1985, month: 7, day: 3, hour: 9, minute: 10, calendar: 'solar', gender: 'male' }), null, 1).slice(0, 900));
