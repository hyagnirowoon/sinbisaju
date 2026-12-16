// PDF 출력 — 신비사주 디자인(사이트와 같은 색·글꼴). 자리표시자는 이 단계에서만 실제 호칭으로 바꾼다.
// playwright는 PDF를 만들 때만 불러온다

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function html(room, judged, report, names) {
  const fill = (s) => esc(s).replaceAll('{{이름}}', esc(names.me)).replaceAll('{{상대}}', esc(names.partner || '상대'));
  const sailColor = { 목: '#2F6E8E', 화: '#B8402F', 토: '#D2A23A', 금: '#C9C3B3', 수: '#20252C' };
  const sails = judged.sails.map((s) => `<div class="sail"><i style="background:${sailColor[s.element]};height:${Math.max(12, s.weight * 18)}px"></i><b>${s.hanja}(${s.element})</b><span>${s.state}</span></div>`).join('');
  const chapters = report.chapters.map((c, i) => `<section><h2><small>${i}장</small> ${fill(c.title)}</h2>${fill(c.body).split(/\n+/).map((p) => `<p>${p}</p>`).join('')}</section>`).join('');
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
@page{size:A4;margin:18mm 16mm}
body{font-family:"Noto Sans CJK KR","Noto Sans KR",sans-serif;color:#17202B;font-size:10.5pt;line-height:1.75}
.cover{height:240mm;display:flex;flex-direction:column;justify-content:center;border-bottom:2px solid #17202B;page-break-after:always}
.cover small{letter-spacing:.2em;color:#2F6E8E}.cover h1{font-size:28pt;margin:.2em 0;font-family:"Noto Serif CJK KR",serif}
.pillars{display:flex;gap:10px;margin:16px 0}.pillars div{border:1px solid #17202B;padding:8px 12px;text-align:center}
.sails{display:flex;gap:14px;align-items:flex-end;margin-top:18px}.sail{display:flex;flex-direction:column;align-items:center;font-size:9pt}.sail i{width:26px;display:block;border:1px solid #17202B}
h2{font-family:"Noto Serif CJK KR",serif;font-size:15pt;border-bottom:1px solid #ddd;padding-bottom:4px;margin-top:0}h2 small{color:#B8402F;font-size:9pt}
section{page-break-inside:auto;margin-bottom:22px}
.foot{font-size:8pt;color:#555;border-top:1px solid #ddd;margin-top:30px;padding-top:8px}
</style></head><body>
<div class="cover"><small>신비사주 · ${esc(room.room)} · ${esc(room.crew)}</small><h1>${esc(room.product)}</h1>
<p>${fill('{{이름}}')} 님의 승선권</p>
<div class="pillars">${['hour', 'day', 'month', 'year'].map((k) => `<div><small>${{ hour: '시', day: '일', month: '월', year: '년' }[k]}</small><br>${judged.pillarsDisplay[k] || '모름'}</div>`).join('')}</div>
<div class="sails">${sails}</div></div>
${chapters}
<p class="foot">${esc(room.crew)}는 신비사주가 만든 AI 가상 캐릭터입니다. 이 리포트는 명리학 표준 규칙으로 해석을 정하고 생성형 AI가 문장을 쓴 뒤 자동 품질 심사를 거쳤습니다. 자기 이해와 생활의 참고 자료이며 의료·법률·세무·재무·투자·심리 상담을 대신하지 않습니다.</p>
</body></html>`;
}

async function toPdf(htmlText, outPath) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(htmlText, { waitUntil: 'load' });
    await page.pdf({ path: outPath, format: 'A4', printBackground: true });
  } finally {
    await browser.close();
  }
}

module.exports = { html, toPdf };
