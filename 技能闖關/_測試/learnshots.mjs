// 「學」的每一步：暫停在那一步、等手走到定位後截圖，再排成總覽圖。
//   node learnshots.mjs 輸出資料夾 [關卡…]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { serve, launch, sleep } from './lib.mjs';
const [out, ...only] = process.argv.slice(2);
const CODES = only.length ? only : ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C4', 'D1', 'E1', 'E2', 'E3', 'E4', 'E5', 'F3'];
fs.mkdirSync(out, { recursive: true });
const server = await serve(); const B = await launch();
const p = await B.page();
const shots = [];
for (const c of CODES) {
  await p.goto('about:blank'); await p.goto(`http://127.0.0.1:8802/${c}/#learn`);
  await p.until('!!window.KQLevel&&KQLevel.total>0');
  const btn = async (a) => { const r = await p.rect(`[data-p=${a}]`); await p.click(r.x, r.y); };
  await btn('pause');
  const n = await p.eval('KQLevel.total');
  for (let i = 0; i < n; i++) {
    if (i) await btn('next');
    await p.until(`KQLevel.pos===${i}&&(!KQLevel.handle()||!KQLevel.handle().ready||KQLevel.handle().ready())`, 40000, c + ' 第 ' + (i + 1) + ' 步');
    await sleep(i === 0 && /C1|C2|D1/.test(c) ? 2500 : 800);
    // 示範是循環播的：等手（或按鍵、箭頭）出現而且停住了才拍
    const probe = `(()=>{const l=document.querySelector('.gh-layer');if(!l||!l.childElementCount)return '';return [...l.children].map(e=>{const r=e.getBoundingClientRect();return e.className.baseVal!==undefined?'':e.className.split(' ').pop()+':'+(r.left|0)+','+(r.top|0)}).filter(x=>/gh-cur|is-press|keys|key|type|label|wheel|hand|arrow|ibeam|bob/.test(x)).join(';')})()`;
    let prev = '', found = false;
    for (let t = 0; t < 60; t++) { const now = await p.eval(probe); if (now && now === prev) { found = true; break; } prev = now; await sleep(150); }
    if (!found) console.log('沒等到手', c, i + 1);
    const name = `${c}_${String(i + 1).padStart(2, '0')}`;
    const r = await p.send('Page.captureScreenshot', { format: 'png', clip: { x: 186, y: 0, width: 1170, height: 624, scale: 1 } });
    fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(r.data, 'base64'));
    shots.push(name);
    // 拖曳的步驟：再拍一張手拖到終點的樣子
    if ((await p.eval(`KQLevel.steps()[${i}]`)).includes('拖')) {
      const at = () => p.eval(`(()=>{const c=document.querySelector('.gh-cur');if(!c)return null;const r=c.getBoundingClientRect();return [r.left|0,r.top|0]})()`);
      const a = await at(); let prev = null;
      for (let t = 0; t < 80; t++) { const n = await at(); if (a && n && prev && (Math.abs(n[0] - a[0]) > 20 || Math.abs(n[1] - a[1]) > 20) && n[0] === prev[0] && n[1] === prev[1]) break; prev = n; await sleep(80); }
      const e = await p.send('Page.captureScreenshot', { format: 'png', clip: { x: 186, y: 0, width: 1170, height: 624, scale: 1 } });
      fs.writeFileSync(path.join(out, name + 'b.png'), Buffer.from(e.data, 'base64'));
      shots.push(name + 'b');
    }
  }
  console.log(c, n);
}
// 總覽圖
async function sheet(file, list, cols, w) {
  const h = Math.round(w * 624 / 1170), rows = Math.ceil(list.length / cols);
  const html = `<meta charset="utf-8"><body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);grid-auto-rows:${h}px;gap:4px;background:#c00">` +
    list.map((n) => `<div style="position:relative;overflow:hidden"><img src="${pathToFileURL(path.join(out, n + '.png'))}" style="width:${w}px;height:${h}px"><b style="position:absolute;right:0;bottom:0;background:#ff0;font:bold 14px sans-serif;padding:0 4px">${n}</b></div>`).join('');
  const hf = path.join(out, file + '.html'); fs.writeFileSync(hf, html);
  const width = cols * w + (cols - 1) * 4, height = rows * h + (rows - 1) * 4;
  await p.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await p.goto(pathToFileURL(hf).href); await sleep(900);
  const r = await p.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(out, file + '.png'), Buffer.from(r.data, 'base64'));
  fs.rmSync(hf);
}
for (let i = 0; i < shots.length; i += 12) await sheet(`頁_${String(i / 12 + 1).padStart(2, '0')}`, shots.slice(i, i + 12), 3, 452);
if (!only.length) await sheet('總覽_學', shots, 6, 330);
console.log(shots.length, '張'); console.log(B.errors.join('\n'));
await B.close(); server.close(); process.exit(0);
