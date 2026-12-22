// 把很多截圖排成縮圖頁，方便一次檢查：node sheet.mjs 輸出資料夾 檔名前綴…
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, sleep, SHOTS } from './lib.mjs';
const [out, ...prefix] = process.argv.slice(2);
const files = fs.readdirSync(SHOTS).filter((f) => f.endsWith('.png') && prefix.some((p) => f.startsWith(p))).sort();
const B = await launch({ width: 1366, height: 990 });
const p = await B.page();
for (let i = 0; i < files.length; i += 6) {
  const html = '<body style="margin:0;display:grid;grid-template-columns:683px 683px;grid-auto-rows:330px;background:#000">' + files.slice(i, i + 6).map((f) => `<div style="position:relative;border:1px solid red;overflow:hidden"><img src="${pathToFileURL(path.join(SHOTS, f))}" style="width:681px"><b style="position:absolute;right:0;top:30px;background:#ff0;font:14px sans-serif">${f}</b></div>`).join('');
  const h = path.join(out, `sheet_${i / 6}.html`); fs.writeFileSync(h, '<meta charset="utf-8">' + html);
  await p.goto(pathToFileURL(h).href); await sleep(500);
  const r = await p.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(out, `sheet_${prefix[0]}_${String(i / 6).padStart(2, '0')}.png`), Buffer.from(r.data, 'base64'));
  console.log(`sheet_${prefix[0]}_${String(i / 6).padStart(2, '0')}.png`, files.slice(i, i + 6).join(' '));
}
await B.close(); process.exit(0);
