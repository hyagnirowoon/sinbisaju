const m=require('/home/claude/work/saju-engine/node_modules/manseryeok');
const cases=require('../regress/cases.json');const ms=a=>[...a].sort().join(',');
const out={n:0,match:0,overseas:0},bad=[];
for(const c of cases){
  if(c.overseas){out.overseas++;continue}
  out.n++;
  const base={year:c.year,month:c.month,day:c.day,hour:c.hour??12,minute:c.hour==null?0:c.minute,isLunar:c.calendar==='lunar',gender:c.gender,trueSolarTime:{longitude:c.lon??127.5},dayBoundary:'jasi'};
  const o=m.calculateFourPillars(base).toObject();
  const eng=c.hour==null?[o.year,o.month,o.day]:[o.year,o.month,o.day,o.hour];
  const ok=c.hour==null?eng.every(p=>c.pool.includes(p)):ms(eng)===ms(c.irene);
  if(ok)out.match++;else bad.push({id:c.id,y:c.year,time:c.hour==null?'미상':`${c.hour}:${String(c.minute).padStart(2,'0')}`,irene:c.irene.join(' '),engine:eng.join(' ')});
}
console.log(out);bad.forEach(b=>console.log(JSON.stringify(b)));
