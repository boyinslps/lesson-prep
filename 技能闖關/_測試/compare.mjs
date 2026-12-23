// D2 模擬畫面和真的 Chrome＋Google 截圖並排比對，並量元素座標。
//   先 build.py，再：set REF=真實截圖資料夾  set CMP=輸出資料夾  node compare.mjs
//   預期差異（老師決定，不必修）：標誌、分頁和側欄小圖示、「電腦快手」字樣、search.example 網址。
//   REF 要有 1_首頁.png…8_下載泡泡.png（1366×585，100% 縮放的 Chrome）。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve, launch, sleep, SHOTS } from './lib.mjs';

const REF = process.env.REF || path.join(SHOTS, 'ref');
const OUT = process.env.CMP || path.join(SHOTS, 'cmp');
const PORT = +(process.env.PORT || 8812), BASE = 'http://127.0.0.1:' + PORT;
fs.mkdirSync(OUT, { recursive: true });
const server = await serve(PORT); const B = await launch({ width: 1366, height: 657 }); const p = await B.page();
await p.goto(BASE + '/');
await p.eval(`localStorage.clear();sessionStorage.clear();localStorage.setItem('kq_ghost_off','1');localStorage.setItem('kq_session',JSON.stringify({g:4,c:1,s:5,local:true,at:Date.now()}))`);
await p.goto(`${BASE}/D2/#practice`);
await p.until('!!window.KQLevel&&KQLevel.handle()&&KQLevel.handle().ready()');
await sleep(600);

const R = `document.querySelector('.chromesim').shadowRoot`;
const rect = (sel) => p.eval(`(()=>{const e=${R}.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top-48,r.width,r.height]})()`);
const byText = (sel, text) => p.eval(`(()=>{const e=[...${R}.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.textContent.trim().startsWith(${JSON.stringify(text)}));if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top-48,r.width,r.height]})()`);
const rows = [];
// 期望值是整張截圖的座標（網頁量測值 y＋87）
async function measure(state, label, got, want) {
  const g = await got;
  if (!g) { rows.push({ state, label, d: null }); return; }
  rows.push({ state, label, want, got: g.map((v) => Math.round(v * 10) / 10), d: want.map((v, i) => (v == null ? null : Math.round((g[i] - v) * 10) / 10)) });
}
const Y = (x, y, w, h) => [x, y + 87, w, h];
const shot = async (clip) => (await p.send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).data;
const full = () => shot({ x: 0, y: 48, width: 1366, height: 585 });
const file = (n) => 'data:image/png;base64,' + fs.readFileSync(path.join(REF, n)).toString('base64');
const click = async (sel) => { const r = await rect(sel); await p.click(r[0] + r[2] / 2, r[1] + 48 + r[3] / 2); };
const away = () => p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1330, y: 640 });
const sims = new Proxy({}, { set(o, k, v) { o[k] = v; fs.writeFileSync(path.join(OUT, `sim_${String(k)}.png`), Buffer.from(v, 'base64')); return true; } });

// 1 首頁
await away(); await sleep(200);
sims[1] = await full();
await measure('首頁', '分頁', rect('.ctab'), [40, 6, 232, 34]);
await measure('首頁', '新增分頁鈕', rect('.plus'), [278, 6, 28, 28]);
await measure('首頁', '關閉視窗鈕', rect('.wctl .x'), [1320, 0, 46, 39]);
await measure('首頁', '返回鈕', rect('.back'), [6, 46, 34, 34]);
await measure('首頁', '網址列', rect('.omni'), [121, 46, 1031, 34]);
await measure('首頁', '登入Chrome膠囊', rect('.cchip'), [1161, 46, 160, 34]);
await measure('首頁', '首頁標誌', rect('svg[aria-label=電腦快手]'), [571.5, 189, 272, 92]);
await measure('首頁', '搜尋框', rect('.sbox'), Y(363.5, 256, 688, 52));
await measure('首頁', '建立圖像', byText('.hbtn', '建立圖像'), Y(458.5, 338, 114, 42));
await measure('首頁', '詢問檔案', byText('.hbtn', '詢問'), Y(580.5, 338, 170, 42));
await measure('首頁', '好手氣', byText('.hbtn', '好手氣'), Y(880.5, 338, 76, 42));
await measure('首頁', '登入鈕', rect('.login'), Y(1246, 28.5, 85, 40));
// 2 打字建議
await p.type('小貓'); await sleep(400);
sims[2] = await full();
await measure('打字', '建議清單', rect('.drop'), Y(363.5, 307, 688, 191));
await measure('打字', '藍色箭頭鈕', rect('.go'), Y(994.5, 264, 48, 36));
await measure('打字', '第一列文字', byText('.sg span', '小貓'), Y(412.5, 318, null, 21));
// 3 全部
await p.key('Enter'); await sleep(900); await away();
sims[3] = await full();
await measure('全部', '搜尋框', rect('.sbox'), Y(104, 26, 861, 52));
await measure('全部', '分頁「全部」', byText('.tab>span', '全部'), [173.1, null, 28, null]);
await measure('全部', '分頁「圖片」', byText('.tab>span', '圖片'), [225.1, null, 28, null]);
await measure('全部', '分頁「工具」', byText('a.tab', '工具'), [555.1, null, null, null]);
await measure('全部', 'AI摘要字', byText('.a', 'AI 摘要'), Y(134, 172, 45.1, 16));
await measure('全部', '知識面板首圖', rect('img.kimg'), Y(888, 224, 213, 119));
// 4 圖片
await click('[data-kq=tabimg]'); await sleep(900); await away(); await sleep(300);
sims[4] = await full();
await measure('圖片', '標誌', rect('a[data-home] svg'), Y(104, 34, 92, 31));
await measure('圖片', '搜尋框', rect('.sbox'), Y(240, 26, 725, 52));
await measure('圖片', '膠囊1', byText('.chip', '短毛'), Y(20, 158, 103, 48));
await measure('圖片', '膠囊2', byText('a.chip', 'Cats'), Y(131, 158, 103.8, 48));
await measure('圖片', '膠囊3', byText('a.chip', '橘貓'), Y(242.8, 158, 145, 48));
const L4 = [25, 287.2, 549.4, 811.6, 1073.8];
for (let i = 0; i < 5; i++) await measure('圖片', `第${i + 1}欄圖片`, rect(`.card[data-n="${i}"] .im`), Y(L4[i], 235, 252.2, null));
// 5 看大圖
await click('[data-kq=thumb2] .im'); await sleep(500); await away(); await sleep(300);
sims[5] = await full();
for (let i = 0; i < 3; i++) await measure('大圖', `第${i + 1}欄圖片`, rect(`.card[data-n="${i}"] .im`), Y([25, 264, 503][i], 235, 229, null));
await measure('大圖', '預覽面板', rect('.panel'), Y(757, 232, 576, 246));
await measure('大圖', '大圖區', rect('.pimg'), Y(774, 285, 542, 100));
await measure('大圖', '造訪鈕', rect('.visit'), Y(1236, 401, 80, 36));
await measure('大圖', '分享鈕', byText('button.act', '分享'), Y(774, 453, 264, 36));
await measure('大圖', '網址列', rect('.omni'), [121, 46, null, 34]);
await measure('大圖', '個人圖示', rect('.me'), [1290, 46, 34, 34]);
// 6 右鍵選單：在大圖上按右鍵
{ const r = await rect('[data-kq=big]'); await p.rightclick(r[0] + 20, r[1] + 48 + 20); await away(); await sleep(200); }
const menu = await rect('.menu');
sims[6] = await shot({ x: menu[0] - 24, y: menu[1] + 48 - 12, width: 312, height: 493 });
await measure('選單', '選單大小', Promise.resolve(menu), [null, null, 264, 445]);
for (const [t, cy] of [['在新分頁中開啟連結', 27], ['為這張圖片', 157], ['在新分頁中開啟圖片', 259], ['另存圖片', 287], ['檢查', 420]]) {
  const g = await byText('.mi', t); await measure('選單', t + '（列中心）', Promise.resolve(g && [0, g[1] - menu[1] + g[3] / 2, 0, 0]), [null, cy, null, null]);
}
// 7 另存新檔
{ const r = await byText('.mi', '另存圖片'); await p.click(r[0] + 80, r[1] + 48 + 14); await sleep(400); }
const dlg = await rect('.dlg');
sims[7] = await shot({ x: dlg[0], y: dlg[1] + 48, width: dlg[2], height: dlg[3] });
sims['7full'] = await full();
await measure('存檔視窗', '大小', Promise.resolve(dlg), [null, null, 940, 560]);
// 8 下載後
await click('[data-kq=save]'); await sleep(500); await away();
const bub = await rect('.bubble');
sims['8b'] = await shot({ x: bub[0] - 6, y: bub[1] + 48 - 4, width: 334, height: 102 });
sims['8full'] = await full();
await p.eval(`KQLevel.handle().win.closeBubble()`); await sleep(200);
sims[8] = await full();
await measure('下載後', '下載鈕', rect('.dl'), [1253, 46, 34, 34]);
await measure('下載後', '星號', rect('.starb'), [1207, 49, 28, 28]);

/* ---------- 並排圖 ---------- */
const cv = await B.page();
async function compose(name, ref, sim, vertical) {
  const data = await cv.eval(`(async()=>{const load=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
    const a=await load(${JSON.stringify(ref.src)}),b=await load(${JSON.stringify('data:image/png;base64,' + sim)});
    const aw=${ref.w || 0}||a.width, ah=${ref.h || 0}||a.height, v=${vertical}, G=28;
    const c=document.createElement('canvas');c.width=v?Math.max(aw,b.width):aw+b.width+12;c.height=v?ah+b.height+G*2:Math.max(ah,b.height)+G;
    const x=c.getContext('2d');x.fillStyle='#d0006f';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.font='bold 18px sans-serif';x.fillStyle='#fff';
    x.fillText('真的',8,20);x.drawImage(a,0,G,aw,ah);
    if(v){x.fillText('模擬',8,ah+G+20);x.drawImage(b,0,ah+G*2)}else{x.fillText('模擬',aw+20,20);x.drawImage(b,aw+12,G)}
    return c.toDataURL('image/png').split(',')[1]})()`);
  fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(data, 'base64'));
}
for (const [k, n] of [[1, '1_首頁'], [2, '2_打字建議'], [3, '3_全部'], [4, '4_圖片'], [5, '5_看大圖'], [8, '8_下載後']]) await compose(n, { src: file(n + '.png') }, sims[k], true);
await compose('6_右鍵選單', { src: file('6_右鍵選單.png') }, sims[6], false);
await compose('7_另存新檔', { src: file('7_另存新檔.png'), w: Math.round(dlg[2]), h: Math.round(835 * dlg[2] / 1338) }, sims[7], false);
await compose('8_下載泡泡', { src: file('8_下載泡泡.png') }, sims['8b'], false);

/* ---------- 表格 ---------- */
let bad = 0, n = 0;
console.log('畫面｜元素｜真的 x,y,w,h｜模擬 x,y,w,h｜誤差');
for (const r of rows) {
  if (!r.d) { console.log(`${r.state}｜${r.label}｜找不到`); bad++; n++; continue; }
  const max = Math.max(...r.d.filter((v) => v != null).map(Math.abs));
  n++; if (max > 2) bad++;
  console.log(`${r.state}｜${r.label}｜${r.want.map((v) => v ?? '-').join(',')}｜${r.got.join(',')}｜${r.d.map((v) => v ?? '-').join(',')}${max > 2 ? '  ← 超過 2px' : ''}`);
}
console.log(`\n${n - bad}／${n} 項在 2px 以內。對照圖：${OUT}`);
if (B.errors.length) console.log(B.errors.join('\n'));
await B.close(); server.close(); process.exit(0);
