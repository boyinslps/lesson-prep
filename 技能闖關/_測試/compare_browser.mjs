// 瀏覽器類關卡（E1～E5、F3、B4）的模擬畫面和真的 Chrome 截圖上下並排，並量位置。
//   先 build.py，再：node compare_browser.mjs      （REF=真圖資料夾、CMP=輸出資料夾、PORT）
//   第一部分：照真圖的分頁名稱和網址擺出同樣的畫面（量位置、疊圖看）。
//   第二部分：每一關「學」的每一步實際畫面（沒有箭頭），和最接近的真圖並排。
//   預期差異（不必修）：網頁內容、網站圖示、網址、「敬請採取行動」擴充功能按鈕、電腦快手取代 Google。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { HERE, serve, launch, sleep, SHOTS } from './lib.mjs';

const REF = process.env.REF || path.join(HERE, '..', '_參考圖', '瀏覽器');
const OUT = process.env.CMP || path.join(SHOTS, 'cmp_browser');
const PORT = +(process.env.PORT || 8831), BASE = 'http://127.0.0.1:' + PORT;
fs.mkdirSync(path.join(OUT, 'sim'), { recursive: true });
const server = await serve(PORT); const B = await launch({ width: 1366, height: 657 }); const p = await B.page();
const login = `localStorage.clear();sessionStorage.clear();localStorage.setItem('kq_ghost_off','1');localStorage.setItem('kq_session',JSON.stringify({g:4,c:1,s:5,local:true,at:Date.now()}))`;
await p.goto(BASE + '/'); await p.eval(login);
await p.goto(`${BASE}/E1/#pass`); await p.until('!!window.KQWeb&&!!window.ChromeSim');

// node compare_browser.mjs full E1 B4 …：整頁（提示列＋箭頭）「學」的每一步，存 full/
if (process.argv[2] === 'full') {
  fs.mkdirSync(path.join(OUT, 'full'), { recursive: true });
  const save = async (n) => { const r = await p.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, 'full', n + '.png'), Buffer.from(r.data, 'base64')); };
  for (const code of process.argv.slice(3)) {
    await p.goto(`${BASE}/`); await p.eval(login); await p.eval(`localStorage.removeItem('kq_ghost_off')`);
    await p.goto(`${BASE}/${code}/#learn`); await p.until('!!window.KQLevel&&document.querySelector("#kqCount").textContent.includes("／")', 15000, code);
    await p.eval(`document.querySelector('[data-p=pause]').click()`);
    const n = +(await p.eval(`document.querySelector('#kqCount').textContent`)).split('／')[1];
    for (let i = 0; i < n; i++) {
      if (i) await p.eval(`document.querySelector('[data-p=next]').click()`);
      await p.until(`document.querySelector('#kqCount').textContent.startsWith('${i + 1}／')`, 8000, code + ' 第 ' + (i + 1) + ' 步');
      await sleep(+(process.env.HOLD || 1900)); await save(`${code}_學_${String(i + 1).padStart(2, '0')}`);
    }
    console.log(code, n, '步');
  }
  if (B.errors.length) console.log(B.errors.join('\n'));
  await B.close(); server.close(); process.exit(0);
}

const shot = async (name) => {
  const r = await p.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1366, height: 585, scale: 1 } });
  fs.writeFileSync(path.join(OUT, 'sim', name + '.png'), Buffer.from(r.data, 'base64'));
};
// 對照圖最後才合成：開第二個分頁後，原本的分頁在背景，截圖會卡住
const queue = [];
const compose = (name, refName) => queue.push([name, refName]);
let cv;
async function paste([name, refName]) {
  const src = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const data = await cv.eval(`(async()=>{const load=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});
    const a=await load(${JSON.stringify(src(path.join(REF, refName + '.png')))}),b=await load(${JSON.stringify(src(path.join(OUT, 'sim', name + '.png')))}),G=26;
    const c=document.createElement('canvas');c.width=1366;c.height=585*2+G*2;const x=c.getContext('2d');x.fillStyle='#d0006f';x.fillRect(0,0,c.width,c.height);x.font='bold 17px sans-serif';x.fillStyle='#fff';
    x.fillText('真的 '+${JSON.stringify(refName)},8,19);x.drawImage(a,0,G);x.fillText('模擬',8,585+G+19);x.drawImage(b,0,585+G*2);return c.toDataURL('image/png').split(',')[1]})()`);
  fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(data, 'base64'));
}

/* ---------- 第一部分：照真圖擺 ---------- */
const rows = [];
await p.eval(`(()=>{
  const L=['阿里山以日出、雲海、晚霞、森林與鐵路五奇聞名。','每年秋天到隔年春天，是看雲海最好的季節。','除了阿里山，合歡山、太平山和二格山也能看到雲海。','想拍到雲海，最好前一天下過雨。','遊客在觀景台等日出，金色的陽光照在雲海上。','雲海像大海，雲海像棉被，雲海很壯觀，大家都愛雲海。'];
  window.__page=(h,lines,mark)=>{let n=0;return '<div style="min-height:100%;background:#fff8ec;color:#1e293b;padding:22px 34px;font:18px/1.7 \\'Microsoft JhengHei\\',sans-serif"><h1 style="font-size:25px;line-height:1.35;margin-bottom:22px">'+h+'</h1>'+
    (lines||L).map(t=>'<p>'+(mark?t.split('雲海').reduce((a,b)=>{n++;return a+'<span style="background:'+(n===mark?'#ff9632':'#ffff00')+';color:#000">雲海</span>'+b}):t)+'</p>').join('')+'</div>'};
  window.__make=(o)=>{
    if(window.__win){window.__win.destroy();window.__host.remove()}
    const h=window.__host=document.createElement('div');h.style.cssText='position:fixed;left:0;top:0;width:1366px;height:585px;z-index:999;background:#fff';document.body.appendChild(h);
    const w=window.__win=window.KQWeb.open(h,{brand:' Google '});h.firstChild.style.cssText='position:absolute;inset:0;height:auto;border:0';
    w.setProfile('icon');w.setDownloadIcon(true);w.setReserve(82);
    w.setTabs(o.tabs.map((t,i)=>({id:'t'+i,title:t[0],icon:t[1],loading:t[2]})),'t'+o.on);
    if(o.url)w.setURL(o.url,'http://'+o.url);
    w.setNav(!!o.back,false);
    w.page.innerHTML=o.page||'';
    return true};
})()`);
const T2 = [['班級公告'], ['密碼小卡']];
const spot = `__page('景點介紹',['阿里山以日出、雲海、晚霞、森林與高山鐵路聞名。'])`;
const find = (mark) => `__page('阿里山森林遊樂區',null,${mark})`;
const SCENES = {
  三分頁_第一個作用中: `__make({tabs:[['班級公告'],['密碼小卡'],['新分頁','newtab']],on:0,url:'127.0.0.1:8881',page:__page('班級公告',['今天的任務卡放在這裡，請下載下來看。'])})`,
  兩分頁_第二個作用中: `__make({tabs:${JSON.stringify(T2)},on:1,url:'127.0.0.1:8881/code',page:__page('密碼小卡',['今天的密碼是：7429'])})`,
  三分頁_新分頁頁面: `(__make({tabs:[['班級公告'],['密碼小卡'],['新分頁','newtab']],on:2}),__win.setNewTab({logo:KQWeb.LOGO,mark:KQWeb.MARK,brand:'電腦快手'}))`,
  重新整理鈕_載入中變X: `(__make({tabs:[['班級公告'],['學習單',null,true]],on:1,url:'127.0.0.1:8881/slow',back:true,page:__page('學習單',['網頁載入中……'])}),__win.setLoading(true))`,
  重新整理鈕_載入完成: `__make({tabs:[['班級公告'],['學習單']],on:1,url:'127.0.0.1:8881/slow',back:true,page:__page('學習單',['網頁載入中……'])})`,
  網址列點一下_反白: `(__make({tabs:[['班級公告'],['景點介紹']],on:1,url:'127.0.0.1:8881/spot',page:${spot}}),__win.setOmni('drop'))`,
  網址列反白_下拉收起: `(__make({tabs:[['班級公告'],['景點介紹']],on:1,url:'127.0.0.1:8881/spot',page:${spot}}),__win.setOmni('selected'))`,
  找字_空的: `(__make({tabs:[['班級公告'],['阿里山的雲海']],on:1,url:'127.0.0.1:8881/find',page:${find(0)}}),__win.setFind({q:'',count:''}))`,
  找字_雲海_1之9: `(__make({tabs:[['班級公告'],['阿里山的雲海']],on:1,url:'127.0.0.1:8881/find',page:${find(1)}}),__win.setFind({q:'雲海',count:'1/9'}))`,
  找字_沒有結果_0之0: `(__make({tabs:[['班級公告'],['阿里山的雲海']],on:1,url:'127.0.0.1:8881/find',page:${find(0)}}),__win.setFind({q:'火車站',count:'0/0'}))`,
  縮放125_泡泡: `(__make({tabs:[['班級公告'],['阿里山的雲海']],on:1,url:'127.0.0.1:8881/find',page:'<div style="zoom:1.25;height:100%">'+${find(0)}+'</div>'}),__win.setZoom({icon:true,pct:125}))`,
  縮放150_泡泡: `(__make({tabs:[['班級公告'],['阿里山的雲海']],on:1,url:'127.0.0.1:8881/find',page:'<div style="zoom:1.5;height:100%">'+${find(0)}+'</div>'}),__win.setZoom({icon:true,pct:150}))`,
  通知權限詢問泡泡: `(__make({tabs:[['班級公告'],['彈出視窗測試']],on:1,url:'127.0.0.1:8881/popup',page:__page('彈出視窗測試',[])}),__win.setNotify('ask','http://127.0.0.1:8881'))`,
  通知封鎖後_網址列圖示: `(__make({tabs:[['班級公告'],['彈出視窗測試']],on:1,url:'127.0.0.1:8881/popup',page:__page('彈出視窗測試',[])}),__win.setNotify('blocked'))`,
};
for (const [name, js] of Object.entries(SCENES)) {
  await p.eval(js); await sleep(250); await shot(name); await compose(name, name);
  if (name === '三分頁_第一個作用中') await measure(name, [
    ['分頁1', '.ctab[data-tabid=t0]', [40, 6, 232, 34]], ['分頁2', '.ctab[data-tabid=t1]', [278, 6, 232, 34]], ['分頁3', '.ctab[data-tabid=t2]', [516, 6, 232, 34]],
    ['分頁1關閉', '[data-close=t0]', [248, 12, 16, 16]], ['分頁2關閉', '[data-close=t1]', [486, 12, 16, 16]], ['＋鈕', '.plus', [754, 6, 28, 28]], ['分隔線', '[data-tabid=t1] .tsep', [512, 12, 2, 16]],
    ['＋圖形', '.plus svg', [763, 15, 10, 10]], ['網址列', '.omni', [121, 46, 1042, 34]], ['下載鈕', '.dl', [1172, 46, 34, 34]], ['個人圖示', '.me', [1208, 46, 34, 34]], ['星號', '.starb', [1125, 49, 28, 28]]]);
  if (name === '找字_雲海_1之9') await measure(name, [['搜尋列', '.findbar', [813, 80, 350, 52]], ['次數右緣', '.findbar .fc', [null, 98, null, 16]], ['分隔線', '.findbar .fl', [1038, 89, 1, 33]],
    ['上一個', '[data-kq=findprev]', [1051, 92, 28, 28]], ['下一個', '[data-kq=findnext]', [1087, 92, 28, 28]], ['關閉', '[data-kq=findclose]', [1123, 92, 28, 28]], ['搜尋圖示', '[data-kq="icon:find"]', [1095, 51, 24, 24]]]);
  if (name === '縮放125_泡泡') await measure(name, [['縮放泡泡', '.zbub', [867, 80, 258, 51]], ['重設鈕', '.zbub .zr', [1044, 87, 64, 37]], ['放大鏡', '[data-kq="icon:zoom"]', [1095, 51, 24, 24]]]);
  if (name === '通知權限詢問泡泡') await measure(name, [['泡泡', '.nbub', [120, 76, 322, 181]], ['允許', '[data-kq=allow]', [285, 199, 64, 37]], ['封鎖', '[data-kq=block]', [357, 199, 64, 37]], ['膠囊', '.nchip', [126, 51, 116, 24]]]);
  if (name === '網址列點一下_反白') await measure(name, [['下拉面板', '.ndrop', [115, 41, 1054, 134]], ['反白網址', '.ndrop .u', [171, 54, 130, 19]]]);
  if (name === '三分頁_新分頁頁面') await measure(name, [['標誌', '.ntpage svg[aria-label=電腦快手]', [540, 218, 272, 92]], ['網址列', '.omni', [121, 46, 1042, 34]]]);
}
async function measure(state, list) {
  for (const [label, sel, want] of list) {
    const g = await p.eval(`(()=>{const e=__win.root.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()`);
    rows.push({ state, label, want, got: g && g.map((v) => Math.round(v * 10) / 10) });
  }
}
fs.writeFileSync(path.join(OUT, '量測.json'), JSON.stringify(rows));

/* ---------- 第二部分：每一關「學」的每一步 ---------- */
const PAIR = {
  E1: ['首頁一分頁', '兩分頁_第一個作用中', '兩分頁_第二個作用中', '兩分頁_第一個作用中', '兩分頁_第一個作用中', '兩分頁_第一個作用中', '首頁一分頁', '三分頁_新分頁頁面', '首頁一分頁'],
  B4: ['首頁一分頁', '兩分頁_第一個作用中', '景點頁_網址列未點', '網址列點一下_反白', '網址列點一下_反白', '兩分頁_第一個作用中', '兩分頁_第一個作用中', '兩分頁_第一個作用中'],
  E2: ['首頁一分頁', '兩分頁_第一個作用中', '兩分頁_第二個作用中', '關掉分頁後_只剩一個', 'CtrlShiftT救回分頁後'],
  F3: ['重新整理鈕_載入完成', '重新整理鈕_載入完成', '重新整理鈕_載入完成', '重新整理鈕_載入完成'],
  E4: ['景點頁_網址列未點', '景點頁_網址列未點', '縮放150_泡泡', '縮放還原100後_圖示短暫仍在'],
  E5: ['景點頁_網址列未點', '找字_空的', '找字_雲海_1之9', '找字_雲海_1之9', '找字_雲海_2之9', '找字_雲海_2之9', '找字_雲海_2之9'],
};
const NAMES = { E1: 'tabPair', B4: 'tabUrl', E2: 'tabReopen', F3: 'reload', E4: 'zoom', E5: 'findWord' };
for (const code of Object.keys(PAIR)) {
  await p.goto(`${BASE}/${code}/#pass`); await p.until('!!window.KQWeb&&!!window.Guide.learn');
  await p.eval(`(()=>{const h=document.createElement('div');h.id='__h';h.style.cssText='position:fixed;left:0;top:0;width:1366px;height:585px;z-index:999;background:#fff';document.body.appendChild(h);
    window.__steps=Guide.learn.${NAMES[code]}(h,SITE.level.practice.params,{});const b=h.querySelector('.kq-simbox');b.style.cssText='position:absolute;inset:0;height:auto;border:0'})()`);
  await sleep(700);
  const n = await p.eval('__steps.length');
  for (let i = 0; i <= n; i++) {
    if (i) await p.eval(`__steps[${i - 1}].apply()`);
    await sleep(i ? 350 : 900);
    const name = `${code}_學_${i}`;
    await shot(name); await compose(name, PAIR[code][Math.min(i, PAIR[code].length - 1)]);
  }
}
/* E3：彈出視窗（通知泡泡有真圖，其餘是網站自己的內容） */
await p.goto(`${BASE}/E3/#pass`); await p.until('!!window.KQWeb');
for (const [k, kind, url, tab] of [['cookie', 'dict', 'dict.example.tw', '小學生線上字典'], ['ad', 'dict', 'dict.example.tw', '小學生線上字典'], ['prize', 'dict', 'dict.example.tw', '小學生線上字典'], ['subscribe', 'zoo', 'animals-wiki.example/cat', '動物小百科'], ['notify', 'zoo', 'animals-wiki.example/cat', '動物小百科']]) {
  await p.eval(`(()=>{if(window.__h){__h.h.destroy();__h.el.remove()}const el=document.createElement('div');el.style.cssText='position:fixed;left:0;top:0;width:1366px;height:585px;z-index:999;background:#fff';document.body.appendChild(el);
    const h=Checkers.popup(el,{popups:['${k}'],page:{kind:'${kind}',url:'${url}',tab:'${tab}'}},{mode:'learn',miss(){},hint(){},pass(){}});el.querySelector('.ck-tasks')&&el.querySelector('.ck-tasks').remove();el.querySelector('.kq-simbox').style.cssText='position:absolute;inset:0;height:auto;border:0';h.show();window.__h={h,el}})()`);
  await sleep(700); await shot('E3_' + k); await compose('E3_' + k, k === 'notify' ? '通知權限詢問泡泡' : '首頁一分頁');
}

cv = await B.page();
for (const item of queue) await paste(item);

/* ---------- 圖示放大 6 倍、位置表 ---------- */
const ICONS = [['三分頁_第一個作用中', 490, 6, 300, 30], ['三分頁_第一個作用中', 30, 6, 90, 30], ['三分頁_新分頁頁面', 500, 6, 60, 30], ['重新整理鈕_載入中變X', 270, 6, 60, 30], ['重新整理鈕_載入中變X', 70, 46, 50, 34],
  ['找字_雲海_1之9', 1090, 46, 70, 34], ['找字_雲海_1之9', 1045, 90, 110, 32], ['縮放150_泡泡', 1090, 46, 70, 34], ['縮放150_泡泡', 975, 90, 135, 32], ['通知權限詢問泡泡', 126, 48, 150, 30], ['通知封鎖後_網址列圖示', 122, 48, 90, 30], ['通知權限詢問泡泡', 140, 98, 290, 90], ['網址列點一下_反白', 125, 46, 190, 120]];
const py = path.join(OUT, 'icons.py');
fs.writeFileSync(py, `import sys,json\nfrom PIL import Image\nrows=json.loads(open(sys.argv[1],encoding='utf-8').read())\nims=[]\nfor n,x,y,w,h in rows:\n    a=Image.open(sys.argv[2]+'/'+n+'.png').convert('RGB').crop((x,y,x+w,y+h));b=Image.open(sys.argv[3]+'/'+n+'.png').convert('RGB').crop((x,y,x+w,y+h))\n    c=Image.new('RGB',(w*12+24,h*6),(208,0,111));c.paste(a.resize((w*6,h*6),Image.NEAREST),(0,0));c.paste(b.resize((w*6,h*6),Image.NEAREST),(w*6+24,0));ims.append(c)\nfor k in range(0,len(ims),5):\n    g=ims[k:k+5];W=max(i.width for i in g);o=Image.new('RGB',(W,sum(i.height+12 for i in g)),(40,40,40));y=0\n    for i in g:\n        o.paste(i,(0,y));y+=i.height+12\n    o.save(sys.argv[4]+'/圖示放大_%d.png'%(k//5+1))\n`);
fs.writeFileSync(path.join(OUT, 'icons.json'), JSON.stringify(ICONS));
try { execFileSync(process.env.PYTHON || 'python', ['-I', py, path.join(OUT, 'icons.json'), REF, path.join(OUT, 'sim'), OUT]); } catch (e) { console.log('圖示放大圖沒做出來：' + e.message); }

let bad = 0;
console.log('畫面｜元素｜真的 x,y,w,h｜模擬｜最大誤差');
for (const r of rows) {
  const d = r.got ? Math.max(...r.want.map((v, i) => (v == null ? 0 : Math.abs(r.got[i] - v)))) : Infinity;
  if (d > 2) bad++;
  console.log(`${r.state}｜${r.label}｜${r.want.map((v) => v ?? '-').join(',')}｜${r.got ? r.got.join(',') : '找不到'}｜${Math.round(d * 10) / 10}${d > 2 ? '  ← 超過 2px' : ''}`);
}
console.log(`\n${rows.length - bad}／${rows.length} 項在 2px 以內。對照圖：${OUT}`);
if (B.errors.length) console.log(B.errors.join('\n'));
await B.close(); server.close(); process.exit(0);
