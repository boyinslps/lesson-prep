// C1、D1 模擬畫面和真實截圖並排比對：檔案總管「常用」首頁、下載泡泡、工作列、另存視窗。
//   先 build.py，再：set KQ_OUT=…  set REF=含 home.png、j_taskbar.png 的資料夾  set CMP=輸出資料夾  node compare_dl.mjs
//   home.png 有老師的私人檔名，參考圖和輸出的對照圖都只留在暫存區。泡泡和另存視窗用 _參考圖 的真圖。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, launch, sleep, SHOTS } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REF = process.env.REF || path.join(SHOTS, 'ref');
const OUT = process.env.CMP || path.join(SHOTS, 'cmp');
const PORT = +(process.env.PORT || 8862), BASE = 'http://127.0.0.1:' + PORT;
fs.mkdirSync(OUT, { recursive: true });
const server = await serve(PORT); const B = await launch({ width: 1366, height: 657 }); const p = await B.page();
await p.goto(BASE + '/');
await p.eval(`localStorage.clear();sessionStorage.clear();localStorage.setItem('kq_ghost_off','1');localStorage.setItem('kq_session',JSON.stringify({g:4,c:1,s:5,local:true,at:Date.now()}))`);
await p.goto(`${BASE}/D1/#practice`);
await p.until('!!window.KQLevel&&!!window.ExplorerSim&&!!window.ChromeSim');
await sleep(500);
const shot = async (clip) => (await p.send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).data;
const save = (n, b64) => fs.writeFileSync(path.join(OUT, n), Buffer.from(b64, 'base64'));
const url = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const run = async (js) => (await p.eval(`(async()=>{${js}})()`));
await p.eval(`(()=>{window.load=(s)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
  window.canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';return [c,g]};
  // 找一塊區域裡「有墨水的外框」
  window.ink=(g,x,y,w,h,th)=>{const d=g.getImageData(x,y,w,h).data,n={};for(let i=0;i<d.length;i+=4){const k=(d[i]>>2)+','+(d[i+1]>>2)+','+(d[i+2]>>2);n[k]=(n[k]||0)+1}
    const bg=Object.entries(n).sort((p,q)=>q[1]-p[1])[0][0].split(',').map(v=>v*4+2);let l=1e9,t=1e9,r=-1,b=-1;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4;if(Math.abs(d[o]-bg[0])+Math.abs(d[o+1]-bg[1])+Math.abs(d[o+2]-bg[2])>(th||40)){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j)}}
    return r<0?null:[x+l,y+t,x+r+1,y+b+1]};
  const box=(id,css)=>{const d=document.createElement('div');d.id=id;d.style.cssText='position:fixed;left:0;top:0;width:1366px;'+css;document.body.appendChild(d);return d};
  box('cx','height:585px;z-index:99990');box('cc','height:537px;z-index:99995;display:none');
  document.querySelectorAll('.kq-kb,.gh-layer').forEach(e=>e.style.display='none')})()`);

let bad = 0, total = 0; const out = [];
function report(title, rows, keys) {
  out.push('--- ' + title);
  for (const r of rows) {
    total++;
    const d = r.real && r.sim ? keys(r).map((i) => r.sim[i] - r.real[i]) : null;
    const ok = d && d.every((v) => Math.abs(v) <= 2); if (!ok) bad++;
    out.push(`${ok ? '  ' : '✗ '}${r.n}\t真 ${r.real}\t模擬 ${r.sim}\t差 ${d}`);
  }
}
const stack = (name, refUrl, sim, w, h, rw, rh, note) => run(`const a=await load(${JSON.stringify(refUrl)}),b=await load('data:image/png;base64,${sim}');const [c,g]=canv(${w},${h}*2+28);
  g.fillStyle='#c00';g.fillRect(0,0,c.width,c.height);g.drawImage(a,0,0,${rw},${rh});g.drawImage(b,0,${h}+28);g.fillStyle='#fff';g.font='bold 18px sans-serif';g.fillText(${JSON.stringify(note)},12,${h}+20);return c.toDataURL()`).then((u) => save(name, u.split(',')[1]));

/* ---------- 1 常用首頁 ---------- */
const files = [['午餐菜單.txt', 1800, '2026-09-21T12:03:00'], ['直笛練習曲.mp3', 3100003, '2026-10-02T13:11:00'], ['社團報名表.zip', 45118, '2026-09-29T09:47:00']].map(([name, size, date]) => ({ name, size, date }));
await p.eval(`(()=>{const f=${JSON.stringify(files)};window.X=ExplorerSim.create(document.getElementById('cx'),{files:f,clock:'2026-10-12T09:30:00',home:'常用',recent:f});X.go('常用');return 1})()`);
await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 900, y: 450 }); await sleep(400);
const homeSim = await shot({ x: 0, y: 0, width: 1366, height: 537 });
const tbSim = await shot({ x: 0, y: 537, width: 1366, height: 48 });
save('sim_home.png', homeSim);
await stack('cmp_home.png', url(path.join(REF, 'home.png')), homeSim, 1366, 537, 1366.4, 536.8, '上：真的（縮成 100%）　下：模擬');
// [名稱, x, y, w, h, 比哪幾邊]：文字內容不同，只比左和上下
const H = [['標題圖示', 4, 5, 20, 20], ['標題字', 26, 5, 34, 20], ['網址列首頁圖示', 145, 100, 22, 22], ['第一個路徑字', 180, 101, 30, 19],
  ['快速存取箭頭', 166, 145, 13, 16], ['快速存取字', 181, 144, 52, 19], ['最近使用箭頭', 166, 313, 13, 16], ['最近使用字', 181, 312, 52, 19],
  ...[0, 1, 2, 3].flatMap((i) => [[`資料夾${i + 1}名稱`, 248 + i * 228, 173, 60, 17], [`資料夾${i + 1}位置`, 248 + i * 228, 191, 60, 16], [`資料夾${i + 1}圖釘`, 247 + i * 228, 208, 16, 15]]),
  ...[0, 1, 2].flatMap((i) => { const y = Math.round(344 + i * 30.4); return [[`最近${i + 1}圖示`, 196, y, 22, 24, [0, 1, 2, 3]], [`最近${i + 1}檔名`, 226, y + 2, 110, 20], [`最近${i + 1}日期`, 564, y + 2, 40, 20], [`最近${i + 1}位置`, 733, y + 2, 60, 20]]; })];
const hr = JSON.parse(await run(`const H=${JSON.stringify(H)};const a=await load(${JSON.stringify(url(path.join(REF, 'home.png')))}),b=await load('data:image/png;base64,${homeSim}');
  const [c1,g1]=canv(1366,537),[c2,g2]=canv(1366,537);g1.drawImage(a,0,0,1366.4,536.8);g2.drawImage(b,0,0);
  return JSON.stringify(H.map(([n,x,y,w,h,k])=>({n,k,real:ink(g1,x,y,w,h),sim:ink(g2,x,y,w,h)})))`));
report('常用首頁（文字只比左、上、下）', hr, (r) => r.k || [0, 1, 3]);

/* ---------- 2 工作列 ---------- */
if (fs.existsSync(path.join(REF, 'j_taskbar.png'))) {
  await p.eval(`X.setBrowser({running:true,active:true})`);
  await p.eval(`X.closeWindow(false)`); await sleep(200);
  const tb = await shot({ x: 0, y: 537, width: 1366, height: 48 }); save('sim_taskbar.png', tb);
  const r = JSON.parse(await run(`const a=await load(${JSON.stringify(url(path.join(REF, 'j_taskbar.png')))}),b=await load('data:image/png;base64,${tb}');const [c,g]=canv(1366,48*2+8),k=.8;
    g.fillStyle='#c00';g.fillRect(0,0,1366,104);g.drawImage(a,(768-683)/k,0,1036/k,60,0,0,1036,48);g.drawImage(a,1920-330/k,0,330/k,60,1036,0,330,48);g.drawImage(b,0,56);
    const [c2,g2]=canv(1366,48);g2.drawImage(c,0,56,1366,48,0,0,1366,48);const [c1,g1]=canv(1366,48);g1.drawImage(c,0,0,1366,48,0,0,1366,48);
    return JSON.stringify({img:c.toDataURL(),real:c1.toDataURL(),sim:c2.toDataURL()})`));
  save('cmp_taskbar.png', r.img.split(',')[1]);
}

/* ---------- 3 下載泡泡 ---------- */
await p.eval(`(()=>{document.getElementById('cx').style.display='none';const d=document.getElementById('cc');d.style.display='';window.W=ChromeSim.create(d,{on:()=>{}});W.setURL('www.sunny-school.example/class/notice');return 1})()`);
const bubbleRef = path.join(HERE, '..', '_參考圖', '瀏覽器', '下載完成泡泡.png');
const bubbles = [];
for (const [name, size] of [['任務卡.txt', '27 B'], ['寶藏地圖.zip', '19.1 MB']]) {
  await p.eval(`W.download({name:${JSON.stringify(name)},size:${JSON.stringify(size)}})`); await sleep(300);
  const b = await p.eval(`(()=>{const r=document.querySelector('#cc .chromesim').shadowRoot.querySelector('.bubble').getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height}})()`);
  bubbles.push({ b, img: await shot(b) });
}
// 真的清單裡兩列：以圖示中心為原點比相對位置
const br = JSON.parse(await run(`const a=await load(${JSON.stringify(url(bubbleRef))});const [c,g]=canv(1366,585);g.drawImage(a,0,0);
  const out=[];const sims=[${bubbles.map((x) => `'data:image/png;base64,${x.img}'`).join(',')}];
  const [c3,g3]=canv(700,200);g3.fillStyle='#c00';g3.fillRect(0,0,700,200);g3.drawImage(a,885,88,320,104,8,8,320,104);
  for(let i=0;i<2;i++){const b=await load(sims[i]);const [c2,g2]=canv(b.width,b.height);g2.drawImage(b,0,0);g3.drawImage(b,360,8+i*92);
    const y=88+i*52, R=[ink(g,900,y+10,34,30),ink(g,941,y+10,200,19),ink(g,941,y+28,200,15)], S=[ink(g2,18,14,34,34),ink(g2,58,17,250,20),ink(g2,58,37,250,16)];
    const rel=(v,o)=>v&&[v[0]-o[0],v[1]-o[1],v[2]-o[0],v[3]-o[1]];
    ['圖示','檔名','大小'].forEach((n,k)=>out.push({n:(i?'zip ':'txt ')+n,real:rel(R[k],R[1]),sim:rel(S[k],S[1])}));}
  return JSON.stringify({rows:out,img:c3.toDataURL()})`));
save('cmp_bubble.png', br.img.split(',')[1]);
report('下載泡泡（相對於檔名左上角；大小後面的字不同，不比右邊）', br.rows, (r) => (/圖示/.test(r.n) ? [0, 1, 2, 3] : [0, 1, 3]));

/* ---------- 4 另存視窗 ---------- */
await p.eval(`(()=>{W.closeBubble();W.saveDialog({name:'little-tabby-cat-looking-sideways.jpg',fs:{'桌面':[],'下載':[],'文件':[],'圖片':[],'音樂':[],'影片':[],'本機磁碟 (C:)':[]},dir:'下載',onSave:()=>{},onCancel:()=>{}});return 1})()`);
await sleep(400);
const dlg = await p.eval(`(()=>{const r=document.querySelector('#cc .chromesim').shadowRoot.querySelector('[data-kq=save]').closest('.dlg,.sdlg')||document.querySelector('#cc .chromesim').shadowRoot.querySelector('[data-kq=save]').parentElement.parentElement;const b=r.getBoundingClientRect();return {x:b.left,y:b.top,width:b.width,height:b.height}})()`);
const dimg = await shot(dlg); save('sim_dialog.png', dimg);
const dref = path.join(HERE, '..', '_參考圖', '搜尋', '7_另存新檔.png');
const rh = Math.round(835 * dlg.width / 1338);
await stack('cmp_dialog.png', url(dref), dimg, Math.round(dlg.width), Math.max(rh, Math.round(dlg.height)), Math.round(dlg.width), rh, '上：真的（縮到同寬）　下：模擬');
out.push(`另存視窗 模擬 ${Math.round(dlg.width)}×${Math.round(dlg.height)}；真圖縮到同寬是 ${Math.round(dlg.width)}×${rh}`);

console.log(out.join('\n'));
console.log(`量了 ${total} 處，超過 2px：${bad} 處`);
console.log(B.errors.join('\n'));
await B.close(); server.close(); process.exit(0);
