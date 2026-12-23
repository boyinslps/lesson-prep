// C2 模擬檔案總管和真的檔案總管截圖並排比對，量主要元素位置，圖示放大 6 倍。
//   先 build.py，再：set KQ_OUT=…  set REF=真實截圖資料夾  set CMP=輸出資料夾  node compare_explorer.mjs
//   REF 放 PrintWindow 拍的圖（可見範圍 1708×671，125% 縮放＝100% 的 1366×537）：
//   h_hover.png（沒選取）、e_menu_win.png（選取）、d_top.png（改名中）、menu_*.png（傳統右鍵選單）、
//   f_noext_0.png（改副檔名警告）、g_dup_0.png（同名）、i_tip_0.png（不能用的字）、j_taskbar.png（工作列）。
//   左欄只比 Windows 預設項目；參考圖留在暫存區，不要放進專案。
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, sleep, SHOTS } from './lib.mjs';

const REF = process.env.REF || path.join(SHOTS, 'ref');
const OUT = process.env.CMP || path.join(SHOTS, 'cmp');
const PORT = +(process.env.PORT || 8861), BASE = 'http://127.0.0.1:' + PORT;
fs.mkdirSync(OUT, { recursive: true });
const server = await serve(PORT); const B = await launch({ width: 1366, height: 657 }); const p = await B.page();
await p.goto(BASE + '/');
await p.eval(`localStorage.clear();sessionStorage.clear();localStorage.setItem('kq_ghost_off','1');localStorage.setItem('kq_session',JSON.stringify({g:4,c:1,s:5,local:true,at:Date.now()}))`);
await p.goto(`${BASE}/C2/#practice`);
await p.until('!!window.KQLevel&&!!window.ExplorerSim');
await sleep(500);
const shot = async (clip) => (await p.send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).data;
const save = (n, b64) => fs.writeFileSync(path.join(OUT, n), Buffer.from(b64, 'base64'));

// 整頁：學生實際看到的樣子
save('page_practice.png', await shot({ x: 0, y: 0, width: 1366, height: 657 }));

// 用和參考圖一樣的資料另外開一個模擬視窗（蓋在最上面）
const files = [
  ['午餐菜單.txt', 1800, '2026-09-21T12:03:00'], ['作業.txt', 21, '2026-10-12T08:42:00'], ['直笛練習曲.mp3', 3100003, '2026-10-02T13:11:00'],
  ['社團報名表.zip', 45118, '2026-09-29T09:47:00'], ['校外教學照片.jpg', 29273, '2026-10-09T15:20:00'], ['運動會海報.png', 252008, '2026-10-07T10:05:00']
].map(([name, size, date]) => ({ name, size, date }));
await p.eval(`(()=>{const d=document.createElement('div');d.id='cmpbox';d.style.cssText='position:fixed;left:0;top:0;width:1366px;height:585px;z-index:999';document.body.appendChild(d);
  document.querySelectorAll('.kq-kb,.gh-layer').forEach(e=>e.style.display='none')})()`);
const make = (menu) => p.eval(`(()=>{if(window.X)X.destroy();window.X=ExplorerSim.create(document.getElementById('cmpbox'),{files:${JSON.stringify(files)},menu:'${menu}',path:['本機','本機磁碟 (C:)','使用者','學生']});return 1})()`);
const id = (n) => p.eval(`X.byName(${JSON.stringify(n)}).id`);
const sims = {};
const full = () => shot({ x: 0, y: 0, width: 1366, height: 537 });
const away = () => p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 900, y: 450 });

await make('win11'); await away(); await sleep(300);
sims.folder = await full();
const f = await id('作業.txt');
await p.eval(`X.select('${f}')`); sims.select = await full();
save('sim_taskbar.png', await shot({ x: 0, y: 537, width: 1366, height: 48 }));
await p.eval(`X.startRename('${f}')`); await sleep(200); sims.rename = await full();
const clipOf = async (sel) => p.eval(`(()=>{const r=X.shadow.querySelector('${sel}').getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height}})()`);
// 改名框
await p.eval(`X.setRenameText('作業');X.commit()`); await sleep(200);
sims.dlgext = await shot(await clipOf('.dlg'));
save('sim_full_dlgext.png', await full());
await p.eval(`X.answer(false);X.startRename('${f}');X.setRenameText('午餐菜單.txt');X.commit()`); await sleep(200);
sims.dlgdup = await shot(await clipOf('.dlg'));
await p.eval(`X.answer(false);X.startRename('${f}');X.setRenameText('?')`); await sleep(200);
save('sim_full_tip.png', await full());
sims.tip = await shot(await clipOf('.tip'));
await p.eval(`X.cancelRename();X.openMenuOn('${f}')`); await sleep(200);
save('sim_menu_win11.png', await full());
await make('classic'); await away(); await sleep(200);
await p.eval(`X.openMenuOn(X.byName('作業.txt').id)`); await sleep(200);
sims.classic = await shot(await clipOf('.menu'));
save('sim_full_classic.png', await full());
for (const k of Object.keys(sims)) save(`sim_${k}.png`, sims[k]);

/* ---------- 並排、量位置、放大圖示 ---------- */
const file = (n) => 'data:image/png;base64,' + fs.readFileSync(path.join(REF, n)).toString('base64');
await p.eval(`(()=>{window.load=(s)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
  window.canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';return [c,g]};})()`);
const run = async (js) => (await p.eval(`(async()=>{${js}})()`));
const data = (u) => u.split(',')[1];

const PAIRS = [['1_folder', 'h_hover.png', 'folder'], ['2_select', 'e_menu_win.png', 'select'], ['3_rename', 'd_top.png', 'rename']];
for (const [name, ref, key] of PAIRS) {
  save(`cmp_${name}.png`, data(await run(`const a=await load(${JSON.stringify(file(ref))}),b=await load('data:image/png;base64,${sims[key]}');const [c,g]=canv(1366,537*2+28);
    g.fillStyle='#c00';g.fillRect(0,0,c.width,c.height);g.drawImage(a,0,0,1366.4,536.8);g.drawImage(b,0,537+28);g.fillStyle='#fff';g.font='bold 18px sans-serif';g.fillText('上：真的檔案總管（縮成 100%）　下：模擬',12,537+20);return c.toDataURL()`)));
}
// 對話框、選單、提示、工作列：真的（左，依 125% 縮回）和模擬（右）
const small = [['dlgext', 'f_noext_0.png', [8, 0, 442, 184]], ['dlgdup', 'g_dup_0.png', [8, 0, 442, 209]], ['tip', 'i_tip_0.png', [0, 0, 253, 76]]];
const menuRef = fs.readdirSync(REF).find((n) => /^menu_\d+\.png$/.test(n));
if (menuRef) small.push(['classic', menuRef, [0, 0, 352, 561]]);
for (const [key, ref, [x, y, w, h]] of small) {
  save(`cmp_${key}.png`, data(await run(`const a=await load(${JSON.stringify(file(ref))}),b=await load('data:image/png;base64,${sims[key]}');const W=Math.round(${w}*.8),H=Math.round(${h}*.8);
    const [c,g]=canv((Math.max(W,b.width)*2+24)*2,Math.max(H,b.height)*2+4);g.fillStyle='#c00';g.fillRect(0,0,c.width,c.height);g.scale(2,2);g.imageSmoothingEnabled=true;
    g.drawImage(a,${x},${y},${w},${h},0,0,W,H);g.drawImage(b,Math.max(W,b.width)+24,0);return c.toDataURL()`)));
}
if (fs.existsSync(path.join(REF, 'j_taskbar.png'))) {
  const sim = fs.readFileSync(path.join(OUT, 'sim_taskbar.png')).toString('base64');
  save('cmp_taskbar.png', data(await run(`const a=await load(${JSON.stringify(file('j_taskbar.png'))}),b=await load('data:image/png;base64,${sim}');const [c,g]=canv(1366,48*2+8);g.fillStyle='#c00';g.fillRect(0,0,1366,104);
    // 真的那張寬 1536（100%），取中間圖示區和右邊時間區
    const k=.8;g.drawImage(a,(768-683)/k,0,1036/k,60,0,0,1036,48);g.drawImage(a,1920-330/k,0,330/k,60,1036,0,330,48);g.drawImage(b,0,56);return c.toDataURL()`)));
}

// 位置：在兩張圖的同一塊區域找「有墨水的外框」，比左、上、右、下
const R = [
  ['標題圖示', 4, 5, 20, 20], ['標題字', 26, 5, 34, 20], ['最小化', 1236, 5, 26, 20], ['還原', 1282, 5, 26, 20], ['關閉', 1330, 5, 26, 20],
  ['新增加號', 18, 46, 24, 24], ['新增字', 43, 46, 29, 24], ['新增箭頭', 73, 46, 14, 24], ['分隔線一', 96, 40, 7, 36],
  ['剪下', 113, 45, 26, 27], ['複製', 161, 45, 26, 27], ['貼上', 209, 45, 26, 27], ['重新命名鈕', 257, 45, 26, 27], ['共用', 305, 45, 26, 27], ['刪除', 353, 45, 26, 27], ['分隔線二', 390, 40, 7, 36],
  ['排序圖示', 404, 45, 25, 27], ['排序字', 431, 46, 28, 24], ['排序箭頭', 460, 46, 13, 24], ['檢視圖示', 493, 45, 25, 27], ['檢視字', 519, 46, 28, 24], ['查看更多', 586, 48, 28, 20],
  ['上一頁', 12, 100, 20, 20], ['下一頁', 46, 100, 20, 20], ['紀錄箭頭', 80, 100, 18, 20], ['上一層', 107, 100, 20, 20],
  ['網址列左框', 134, 89, 10, 44], ['網址列資料夾', 146, 101, 20, 19], ['第一個路徑字', 178, 101, 30, 19], ['網址列箭頭', 1040, 100, 22, 22], ['重新整理', 1078, 99, 22, 22],
  ['搜尋框左框', 1113, 89, 10, 44], ['放大鏡', 1130, 101, 18, 18], ['搜尋字', 1155, 100, 60, 20],
  ['名稱欄頭', 186, 140, 32, 19], ['排序尖角', 298, 134, 22, 10], ['日期欄頭', 436, 140, 54, 19], ['欄線一', 428, 138, 8, 22], ['類型欄頭', 580, 140, 30, 19], ['大小欄頭', 700, 140, 30, 19],
  ...[0, 1, 2, 4, 5].flatMap((i) => [[`第${i + 1}列圖示`, 177, Math.round(172 + i * 32.8), 19, 20], [`第${i + 1}列檔名`, 198, Math.round(172 + i * 32.8), 130, 20], [`第${i + 1}列日期`, 436, Math.round(172 + i * 32.8), 136, 20], [`第${i + 1}列大小`, 710, Math.round(172 + i * 32.8), 62, 20]]),
  ['常用箭頭', 9, 147, 14, 19], ['常用圖示', 24, 146, 20, 22], ['常用字', 45, 148, 30, 19], ['桌面圖示', 33, 173, 19, 20], ['下載圖示', 33, 199, 19, 20], ['文件圖示', 33, 224, 19, 20], ['圖片圖示', 33, 250, 19, 20], ['圖釘', 128, 174, 16, 17],
  ['左欄捲軸', 143, 160, 12, 60], ['項目數', 10, 516, 56, 17], ['檢視切換一', 1316, 514, 23, 22], ['檢視切換二', 1341, 514, 20, 22]
];
const rows = JSON.parse(await run(`const R=${JSON.stringify(R)};const a=await load(${JSON.stringify(file('h_hover.png'))}),b=await load('data:image/png;base64,${sims.folder}');
  const [c1,g1]=canv(1366,537),[c2,g2]=canv(1366,537);g1.drawImage(a,0,0,1366.4,536.8);g2.drawImage(b,0,0);
  const box=(g,x,y,w,h,th)=>{const d=g.getImageData(x,y,w,h).data,n={};for(let i=0;i<d.length;i+=4){const k=(d[i]>>2)+','+(d[i+1]>>2)+','+(d[i+2]>>2);n[k]=(n[k]||0)+1}
    const bg=Object.entries(n).sort((p,q)=>q[1]-p[1])[0][0].split(',').map(v=>v*4+2);let l=1e9,t=1e9,r=-1,bt=-1;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4;if(Math.abs(d[o]-bg[0])+Math.abs(d[o+1]-bg[1])+Math.abs(d[o+2]-bg[2])>th){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);bt=Math.max(bt,j)}}
    return r<0?null:[x+l,y+t,x+r+1,y+bt+1]};
  return JSON.stringify(R.map(([n,x,y,w,h])=>{const th=/線/.test(n)?10:40;return {n,real:box(g1,x,y,w,h,th),sim:box(g2,x,y,w,h,th)}}))`));
let bad = 0;
const lines = rows.map((r) => {
  const d = r.real && r.sim ? r.sim.map((v, i) => v - r.real[i]) : null;
  const ok = d && d.every((v) => Math.abs(v) <= 2); if (!ok) bad++;
  return `${ok ? '  ' : '✗ '}${r.n}\t真 ${r.real}\t模擬 ${r.sim}\t差 ${d}`;
});
console.log(lines.join('\n'));
console.log(`量了 ${rows.length} 處（左上右下四邊），超過 2px：${bad} 處`);
fs.writeFileSync(path.join(OUT, '量測.txt'), lines.join('\n') + `\n超過 2px：${bad}／${rows.length}\n`);

// 圖示放大 6 倍：每格左＝真的、右＝模擬
const ICONS = ['標題圖示', '最小化', '還原', '關閉', '新增加號', '剪下', '複製', '貼上', '重新命名鈕', '共用', '刪除', '排序圖示', '檢視圖示', '查看更多', '上一頁', '上一層', '網址列資料夾', '重新整理', '放大鏡', '第1列圖示', '第3列圖示', '第4列圖示', '第5列圖示', '常用圖示', '桌面圖示', '下載圖示', '文件圖示', '圖片圖示', '圖釘', '檢視切換一', '檢視切換二'];
const IR = ICONS.map((n) => { const r = R.find((x) => x[0] === n) || [n, 177, Math.round(172 + (+n[1] - 1) * 32.8), 19, 20]; return r; });
save('cmp_icons_x6.png', data(await run(`const R=${JSON.stringify(IR)};const a=await load(${JSON.stringify(file('h_hover.png'))}),b=await load('data:image/png;base64,${sims.folder}'),s=await load('data:image/png;base64,${sims.select}'),as=await load(${JSON.stringify(file('e_menu_win.png'))});
  const [c1,g1]=canv(1366,537),[c2,g2]=canv(1366,537),[c3,g3]=canv(1366,537),[c4,g4]=canv(1366,537);g1.drawImage(a,0,0,1366.4,536.8);g2.drawImage(b,0,0);g3.drawImage(as,0,0,1366.4,536.8);g4.drawImage(s,0,0);
  const CW=360,CH=190,cols=4,[c,g]=canv(CW*cols,CH*Math.ceil(R.length/cols));g.fillStyle='#888';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
  R.forEach(([n,x,y,w,h],i)=>{const X=(i%cols)*CW,Y=Math.floor(i/cols)*CH;g.fillStyle='#000';g.font='14px sans-serif';g.fillText(n,X+4,Y+16);
    const sel=/剪下|複製|重新命名|共用|刪除/.test(n);
    g.drawImage(sel?c3:c1,x,y,w,h,X+4,Y+22,w*6,h*6);g.drawImage(sel?c4:c2,x,y,w,h,X+4+w*6+10,Y+22,w*6,h*6)});return c.toDataURL()`)));
// 資料夾瀏覽（C1、D1 和「存到指定資料夾」會用）：左欄點圖片、進出子資料夾、雙擊開圖片，都用真的滑鼠
await p.eval(`(()=>{const d=document.createElement('div');d.id='brw';d.style.cssText='position:fixed;left:0;top:0;width:1366px;height:585px;z-index:99999';document.body.appendChild(d);
  window.BX=ExplorerSim.create(d,{files:[{name:'作業.txt'}],folders:{'圖片':[{name:'動物',folder:true},{name:'風景.jpg',img:'assets/小貓.jpg',size:100}],'圖片/動物':[{name:'小貓.jpg',img:'assets/小貓.jpg',size:100}],'文件':[{name:'心得.txt',text:'很好玩'}]}})})()`);
const rc = (q) => p.eval(`(()=>{const e=BX.find(${q}),b=e.getBoundingClientRect?e.getBoundingClientRect():e;return {x:b.left+Math.min(b.width/2,60),y:b.top+b.height/2}})()`);
const nav = async (n) => { const r = await rc(`'nav:${n}'`); await p.click(r.x, r.y); await sleep(250); };
const dbl = async (n) => { const r = await rc(`'item:'+BX.byName('${n}').id`); await p.dblclick(r.x, r.y); await sleep(400); };
const st = () => p.eval(`(()=>{const s=BX.state();return s.folder+'｜'+s.list.map(f=>f.name).join()+'｜'+(s.app||'')})()`);
const br = [];
const want = async (name, re) => { const v = await st(); br.push((re.test(v) ? '通過 ' : '失敗 ') + name + '｜' + v); };
await nav('圖片'); await want('左欄點圖片', /^圖片｜動物,風景\.jpg/);
await dbl('動物'); await want('雙擊進子資料夾', /^圖片\/動物｜小貓\.jpg/); await p.shot('瀏覽_子資料夾');
await dbl('小貓.jpg'); await want('雙擊開圖片', /｜.+$/.test(await st()) ? /｜[^｜]+$/ : /開不了/); await p.shot('瀏覽_看圖片');
const sh = async (sel) => { const r = await p.eval(`(()=>{const b=BX.shadow.querySelector('${sel}').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()`); await p.click(r.x, r.y); await sleep(300); };
await sh('.app .cls'); await want('關掉圖片', /｜$/);
await sh('[data-k="up"]'); await want('上一層', /^圖片｜/);
await sh('[data-k="back"]'); await want('上一頁', /^圖片.動物｜/);
await nav('文件'); await want('左欄點文件', /^文件｜心得\.txt/);
await nav('下載'); await want('回到下載', /^下載｜作業\.txt/);
await p.eval(`BX.openWindow();BX.destroy();document.getElementById('brw').innerHTML=''`);
console.log(br.join('\n'));
console.log(B.errors.join('\n'));
console.log('輸出：' + OUT);
await B.close(); server.close(); process.exit(0);
