// v0.2 흐름 검증 (2026-12-17 합치기) — 정본 엔진 + 규칙표 + 품질 심사 + 4객실 dry 흐름 + 브라우저 묶음
// 시험 자료는 전부 가상 날짜다. 실제 고객 자료는 쓰지 않는다. AI·결제·외부 전송 없음.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const { buildChart } = require('./engine');
const { judge, strength, HANJA_STEM, HANJA_BRANCH } = require('./lib/rules');
const rooms = require('./lib/rooms');
const { review, missingReadings } = require('./lib/qa');
const { userPrompt } = require('./lib/writer');
const { generate } = require('./run');

const ROOT = path.join(__dirname, '..');
let pass = 0;
const tests = [];
const t = (name, fn) => tests.push([name, fn]);

// 고정 씨앗 난수 — 같은 시험을 몇 번 돌려도 같은 가상 날짜가 나온다
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
function virtualInputs(n, seed) {
  const r = rng(seed);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      year: 1950 + Math.floor(r() * 60), month: 1 + Math.floor(r() * 12), day: 1 + Math.floor(r() * 28),
      hour: Math.floor(r() * 24), minute: Math.floor(r() * 60), calendar: 'solar', gender: r() < 0.5 ? 'male' : 'female',
    });
  }
  return out;
}
const toHanja = (p) => HANJA_STEM[p[0]] + HANJA_BRANCH[p[1]];

t('강약 규칙: JS 이식본 = strength_v1.py (가상 100건, 8자)', () => {
  const charts = virtualInputs(100, 20261217).map(buildChart);
  const pillars = charts.map((c) => ['year', 'month', 'day', 'hour'].map((k) => toHanja(c.pillars[k])));
  const py = 'import sys,json\nsys.path.insert(0, sys.argv[1])\nfrom strength_v1 import strength\n'
    + 'print(json.dumps([strength(p) for p in json.load(sys.stdin)]))';
  const pyOut = JSON.parse(execFileSync('python3', ['-c', py, __dirname], { input: JSON.stringify(pillars) }).toString());
  const diff = [];
  charts.forEach((c, i) => {
    const js = strength(c);
    const p = pyOut[i];
    if (Math.abs(js.score - p.score) > 0.0011 || js.verdict !== p.verdict || js.balanceGuide !== p.balanceGuide) diff.push({ i, js, p });
  });
  assert.deepStrictEqual(diff, [], `불일치 ${diff.length}건`);
});

t('판정: 한자에는 언제나 독음이 붙는다 (원국 표시)', () => {
  for (const c of virtualInputs(30, 7).map(buildChart)) {
    const j = judge(c);
    for (const v of Object.values(j.pillarsDisplay)) assert.deepStrictEqual(missingReadings(v), []);
    assert.deepStrictEqual(missingReadings(j.dayMaster), []);
  }
});

t('판정: 시간 모름(6자)이면 sixCharOnly 표시, 용신은 미확정으로 둔다', () => {
  const j = judge(buildChart({ year: 1985, month: 7, day: 3, calendar: 'solar', gender: 'male' }));
  assert.strictEqual(j.strength.sixCharOnly, true);
  assert.strictEqual(j.pillarsDisplay.hour, null);
  assert.strictEqual(j.yongsin.status, '미확정');
});

t('품질 심사: 금지어·독음 누락을 잡는다', () => {
  const room = rooms.observatory;
  const ok = '바람이 부드럽게 부는 시기예요. 癸酉(계유) 일주는 조용히 살피는 힘이 있어요. '.repeat(4);
  const mk = (body) => ({ chapters: room.chapters.map((title) => ({ title, body })) });
  assert.strictEqual(review(mk(ok), room).pass, true);
  const bad = review(mk(`${ok} 올해는 반드시 성공한다. 癸酉 기운이 약하다.`), room);
  const kinds = new Set(bad.problems.map((p) => p.kind));
  assert.ok(kinds.has('금지어') && kinds.has('독음 누락'));
});

t('품질 심사: 궁합 객실은 점수·이별 단정을 잡는다', () => {
  const room = rooms.wind;
  const body = '두 사람은 서로 다른 속도로 걸어요. 대화를 천천히 이어 가면 좋아요. '.repeat(4);
  const r = review({ chapters: room.chapters.map((title) => ({ title, body: `${body} 궁합 점수는 80점.` })) }, room);
  assert.ok(r.problems.some((p) => p.kind === '금지어'));
});

t('개인정보: AI에 보내는 글에 호칭·이메일이 들어가지 않는다', () => {
  const order = JSON.parse(fs.readFileSync(path.join(__dirname, 'samples/virtual_1.json'), 'utf8'));
  for (const [key, room] of Object.entries(rooms)) {
    const pj = room.pair ? judge(buildChart(order.partner)) : null;
    const prompt = userPrompt(room, judge(buildChart(order.me)), pj);
    assert.ok(!prompt.includes(order.me.callName) && !prompt.includes(order.partner.callName), key);
    assert.ok(!/@/.test(prompt), key);
  }
});

t('4객실 dry 흐름: 계산 → 판정 → 시험 문장 → 심사 → HTML (AI·PDF 없이)', async () => {
  const order = JSON.parse(fs.readFileSync(path.join(__dirname, 'samples/virtual_1.json'), 'utf8'));
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sinbisaju-dry-'));
  for (const key of Object.keys(rooms)) {
    const r = await generate(key, order, { dry: true, outDir, pdf: false });
    assert.strictEqual(r.status, '완료', key);
    const page = fs.readFileSync(r.html, 'utf8');
    assert.ok(page.includes('신비사주가 만든 AI 가상 캐릭터'), `${key}: AI 가상 캐릭터 고지`);
    assert.ok(page.includes('자동 품질 심사'), `${key}: 품질 심사 고지`);
    assert.ok(!page.includes('{{이름}}') && !page.includes('{{상대}}'), `${key}: 자리표시자 남음`);
    assert.ok(!page.includes('사주파일럿'), `${key}: 옛 이름 남음`);
    assert.strictEqual((page.match(/<section>/g) || []).length, rooms[key].chapters.length, `${key}: 장 수`);
  }
  fs.rmSync(outDir, { recursive: true });
});

// 브라우저 묶음(site/assets/free-ticket.js)을 브라우저 비슷한 빈 환경에서 실행한다
function loadBundle(file) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
  return ctx.window.SinbisajuFree || ctx.window.SajuPilotFree;
}

t('무료 승선권 묶음 = 정본 엔진 (가상 60건 + 경계 사례)', () => {
  const bundle = loadBundle(path.join(ROOT, 'site/assets/free-ticket.js'));
  assert.ok(bundle, 'site/assets/free-ticket.js가 없거나 SinbisajuFree가 없음 — npm run build:free');
  global.window = {};
  delete require.cache[require.resolve('./browser/free-ticket-entry')];
  require('./browser/free-ticket-entry');
  const node = global.window.SinbisajuFree;
  delete global.window;
  const cases = virtualInputs(60, 99).concat([
    { year: 1985, month: 7, day: 3, calendar: 'solar', gender: 'female' }, // 시간 모름
    { year: 1992, month: 9, day: 29, hour: 5, minute: 30, calendar: 'lunar', gender: 'female' }, // 음력
    { year: 2000, month: 1, day: 1, hour: 23, minute: 40, calendar: 'solar', gender: 'male' }, // 자시
    { year: 2024, month: 2, day: 4, calendar: 'solar', gender: 'female' }, // 입춘 경계
    { year: 1988, month: 7, day: 1, hour: 10, minute: 0, calendar: 'solar', gender: 'male' }, // 과거 서머타임
  ]);
  for (const c of cases) assert.deepStrictEqual(JSON.parse(JSON.stringify(bundle.freeTicket(c))), node.freeTicket(c), JSON.stringify(c));
});

t('무료 승선권 새 묶음 = 12/13 옛 초안 묶음 (화면 결과가 바뀌지 않음)', () => {
  const oldFile = path.join(ROOT, 'import/2026-12-13-project1/sajupilot-app/site-sinbisaju/assets/free-ticket.js');
  if (!fs.existsSync(oldFile)) return;
  const now = loadBundle(path.join(ROOT, 'site/assets/free-ticket.js'));
  const old = loadBundle(oldFile);
  for (const c of virtualInputs(60, 4242)) {
    assert.deepStrictEqual(JSON.stringify(now.freeTicket(c)), JSON.stringify(old.freeTicket(c)), JSON.stringify(c));
  }
});

(async () => {
  let fail = 0;
  for (const [name, fn] of tests) {
    try { await fn(); pass++; console.log('✓', name); } catch (e) { fail++; console.log('✗', name, '\n   ', e.message.split('\n')[0]); }
  }
  console.log(`\nv0.2 흐름: ${pass}개 통과, ${fail}개 실패`);
  if (fail) process.exit(1);
})();
