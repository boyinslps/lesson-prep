// D2 搜尋並下載圖片：測試用的交件檔案與拖放／選檔（不連真的 Google）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SITE, sleep } from './lib.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kq-d2-'));
// 用 writeFileSync 寫新檔（copyFileSync 會保留原本的時間）
export function make(name, data, oldDays = 0) {
  const f = path.join(dir, name);
  fs.writeFileSync(f, data);
  if (oldDays) { const t = new Date(Date.now() - oldDays * 86400000); fs.utimesSync(f, t, t); }
  return f;
}
export const png = () => fs.readFileSync(path.join(SITE, 'D2', 'assets', '企鵝_1.png'));
export async function drop(p, files) {
  const r = await p.rect('#d2Drop');
  const data = { items: [], files, dragOperationsMask: 1 };
  for (const type of ['dragEnter', 'dragOver', 'drop']) await p.send('Input.dispatchDragEvent', { type, x: r.x, y: r.y, data });
  await sleep(600);
}
export async function pick(p, files) {
  const { result } = await p.send('Runtime.evaluate', { expression: `document.getElementById('d2File')` });
  await p.send('DOM.enable');
  await p.send('DOM.setFileInputFiles', { files, objectId: result.objectId });
  await sleep(600);
}
// 按「開 Google」：先把網址換掉，測試不連外
export async function openGoogle(p) {
  await p.eval(`(()=>{const a=document.getElementById('d2Go');a.dataset.real=a.href+'|'+a.rel+'|'+a.target;a.href='about:blank'})()`);
  const r = await p.rect('#d2Go');
  await p.click(r.x, r.y); await sleep(600);
  return p.eval(`document.getElementById('d2Go').dataset.real`);
}
