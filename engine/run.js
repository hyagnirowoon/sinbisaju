// 리포트 자동 생성 흐름: 계산 → 규칙표 판정 → AI 문장 → 품질 심사(실패 시 재생성 2회) → PDF
// 사용: node engine/run.js <객실> <입력 JSON 파일> [--dry] [--no-pdf]
//   객실: captain | observatory | engine | wind
const fs = require('fs');
const path = require('path');
const { buildChart } = require('./engine'); // 정본 명식 엔진 (옛 lib/chart.js와 같은 코드)
const { judge } = require('./lib/rules');
const rooms = require('./lib/rooms');
const { write } = require('./lib/writer');
const { review } = require('./lib/qa');
const { html, toPdf } = require('./lib/pdf');

const MAX_TRIES = 3;

async function generate(roomKey, order, { dry = false, outDir = 'out', pdf = true } = {}) {
  const room = rooms[roomKey];
  if (!room) throw new Error(`없는 객실: ${roomKey}`);
  const judged = judge(buildChart(order.me));
  const partnerJudged = room.pair ? judge(buildChart(order.partner)) : null;

  let report; let qa;
  for (let i = 1; i <= MAX_TRIES; i++) {
    report = await write(room, judged, partnerJudged, { dry });
    qa = review(report, room);
    if (qa.pass || dry) break; // dry 모드 문장은 심사 대상이 아님
    console.error(`심사 ${i}회 실패:`, qa.problems.slice(0, 5));
  }
  if (!qa.pass && !dry) {
    return { status: '예외', reason: '품질 심사 3회 실패 → 아침 브리핑으로', problems: qa.problems };
  }
  fs.mkdirSync(outDir, { recursive: true });
  const id = order.id || `T${Date.now()}`;
  const page = html(room, judged, report, { me: order.me.callName || '승객', partner: order.partner?.callName });
  const pdfPath = path.join(outDir, `${id}_${roomKey}.pdf`);
  const htmlPath = pdfPath.replace(/\.pdf$/, '.html');
  fs.writeFileSync(htmlPath, page);
  if (pdf) await toPdf(page, pdfPath);
  return { status: '완료', pdf: pdf ? pdfPath : null, html: htmlPath, model: report.model, qa };
}

if (require.main === module) {
  const [roomKey, inputFile, ...flags] = process.argv.slice(2);
  const order = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
  generate(roomKey, order, { dry: flags.includes('--dry'), pdf: !flags.includes('--no-pdf') })
    .then((r) => console.log(JSON.stringify(r, null, 1)))
    .catch((e) => { console.error('실패:', e.message); process.exit(1); });
}

module.exports = { generate };
