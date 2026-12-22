// 印出每一關左欄的短句（學、練），檢查有沒有整句漏掉或配錯：node shorts.mjs
import { serve, launch, sleep } from './lib.mjs';
const server = await serve(); const B = await launch();
const p = await B.page();
for (const c of ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C4', 'D1', 'E1', 'E2', 'E3', 'E4', 'E5', 'F3']) {
  for (const m of ['learn', 'practice']) {
    await p.goto('about:blank'); await p.goto(`http://127.0.0.1:8802/${c}/#${m}`); await p.until('!!window.KQLevel&&KQLevel.total>0'); await sleep(m === 'practice' && /C1|C2|D1/.test(c) ? 2500 : 300);
    console.log(c, m, await p.eval(`(()=>{const says=KQLevel.steps();return says.map((s,i)=>{const d=document.createElement('div');d.innerHTML=s;const b=document.querySelector('.step-btn[data-i="'+i+'"] .step-say');return (b?b.textContent:'-')+'＝'+d.textContent}).join(' | ')})()`));
  }
}
console.log(B.errors.join('\n')); await B.close(); server.close(); process.exit(0);
