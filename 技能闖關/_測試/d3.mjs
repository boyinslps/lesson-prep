// D3「存到指定資料夾」的共用動作（walk、cheat 用）
import { sleep } from './lib.mjs';
export async function pt(p, id) {
  await p.until(`!!KQLevel.handle().locate(${JSON.stringify(id)})`, 15000, '模擬畫面裡的 ' + id);
  await sleep(350);
  return p.eval(`(()=>{const e=KQLevel.handle().locate(${JSON.stringify(id)});const get=()=>e.getBoundingClientRect?e.getBoundingClientRect():e;let r=get();if(e.scrollIntoView&&(r.top+10>innerHeight||r.top<60)){e.scrollIntoView({block:'center'});r=get()}return {x:r.left+r.width/2,y:r.top+Math.min(r.height/2,40)}})()`);
}
export async function hit(p, id, how) {
  const r = await pt(p, id);
  if (how === 'right') await p.rightclick(r.x, r.y);
  else if (how === 'dbl') await p.dblclick(r.x, r.y);
  else await p.click(r.x, r.y);
  await sleep(450);
}
// 右鍵 → 另存圖片 → （左欄圖片 → 打開資料夾）→ 存檔
export async function save(p, folder, img = 'web:img') {
  await hit(p, img, 'right'); await hit(p, 'ctx:另存圖片...');
  if (folder) { await hit(p, 'dlg:nav:圖片'); await hit(p, 'dlg:item:' + folder, 'dbl'); }
  await hit(p, 'kq:save');
}
export async function look(p, folder) {
  await hit(p, 'taskbar:explorer'); await hit(p, 'explorer:nav:圖片'); await hit(p, 'explorer:item:' + folder, 'dbl');
}
