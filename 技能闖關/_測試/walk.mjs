// 走一遍 20 關：node walk.mjs [學|練|過關 用 learn,practice,pass] [關卡…]
//   node walk.mjs practice,pass A1 B1
// 先 build.py；截圖在 SHOTS（沒設就放系統暫存資料夾）。
import { serve, launch, sleep, SHOTS } from './lib.mjs';
import * as d2 from './d2.mjs';
import * as d3 from './d3.mjs';
const argv = process.argv.slice(2);
const MODES = (argv[0] || 'learn,practice,pass').split(',');
const ALL = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C4', 'D1', 'D2', 'D3', 'E1', 'E2', 'E3', 'E4', 'E5', 'F3'];
const CODES = argv.length > 1 ? argv.slice(1) : ALL;
const BASE = 'http://127.0.0.1:' + (process.env.PORT || 8802);
const server = await serve(+(process.env.PORT || 8802));
const B = await launch();
const results = [];
const Q = JSON.stringify;

/* ---------- 共用動作 ---------- */
// 頁面裡找字的位置（測試自己量，不借用引導的程式）
const textPts = (p, sel, text) => p.eval(`(()=>{const root=document.querySelector(${Q(sel)});const w=document.createTreeWalker(root,4);let n,all='',ns=[];while(n=w.nextNode()){ns.push([n,all.length]);all+=n.nodeValue}
  const i=all.indexOf(${Q(text)}),j=i+${text.length};const r=document.createRange();for(const [n,s] of ns){const l=n.nodeValue.length;if(i>=s&&i<s+l)r.setStart(n,i-s);if(j>s&&j<=s+l)r.setEnd(n,j-s)}
  const a=r.getClientRects(),f=a[0],z=a[a.length-1];return {sx:f.left+1,sy:f.top+f.height/2,ex:z.right-1,ey:z.top+z.height/2,cx:f.left+f.width/2,cy:f.top+f.height/2}})()`);
// 文字框裡（第一行／折行都可以）用畫布量字寬
const areaPts = (p, sel, text) => p.eval(`(()=>{const t=document.querySelector(${Q(sel)}),cs=getComputedStyle(t),b=t.getBoundingClientRect(),g=document.createElement('canvas').getContext('2d');g.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
  const i=t.value.indexOf(${Q(text)}),x0=b.left+parseFloat(cs.borderLeftWidth)+parseFloat(cs.paddingLeft),lh=parseFloat(cs.lineHeight),y=b.top+parseFloat(cs.borderTopWidth)+parseFloat(cs.paddingTop)+lh/2;
  return {sx:x0+g.measureText(t.value.slice(0,i)).width+1,sy:y,ex:x0+g.measureText(t.value.slice(0,i+${text.length})).width-1,ey:y}})()`);
const sx = (r) => ({ x: r.sx, y: r.sy });
const ex = (r) => ({ x: r.ex, y: r.ey });
const clickSel = async (p, sel) => { const r = await p.rect(sel); await p.click(r.x, r.y); };

let ctx; // {code, mode, shots}
async function shot(p, label) { await p.shot(`${ctx.code}_${ctx.mode}_${label}`); }
// 練：等第 i 步出現、手走到定位後截圖
async function at(p, i, ms = 1500) {
  if (ctx.mode !== 'practice') return;
  await p.until(`window.KQLevel&&KQLevel.idx===${i}`, 12000, `第 ${i + 1} 步（目前 ${await p.eval('window.KQLevel&&KQLevel.idx')}）`);
  await sleep(ms);
  const ok = await p.eval('KQLevel.idx');
  if (ok !== i) throw new Error(`第 ${i + 1} 步沒有停住，跑到 ${ok + 1}`);
  await shot(p, String(i + 1).padStart(2, '0'));
}
const feedbackText = (p) => p.eval(`document.getElementById('kqFb').className+'｜'+document.getElementById('kqFb').textContent`);
const note = (t) => ctx.notes.push(t);

// 按住 Ctrl 點連結，回傳新分頁
async function ctrlClickTab(p) {
  const before = (await B.targets()).map((t) => t.targetId);
  const r = await p.rect('[data-ck=link]');
  await p.click(r.x, r.y, { modifiers: 2 });
  for (let i = 0; i < 50; i++) {
    const t = (await B.targets()).find((t) => !before.includes(t.targetId));
    if (t) { const tab = await B.attach(t.targetId); await tab.until(`document.getElementById('tabMsg')&&!document.getElementById('tabMsg').textContent.includes('連線中')`); return tab; }
    await sleep(100);
  }
  throw new Error('Ctrl＋點連結沒有開出新分頁');
}
const front = async (p) => { await B.raw('Target.activateTarget', { targetId: p.targetId }); await sleep(300); };

/* ---------- 模擬桌面 ---------- */
const simPt = (p, q) => p.eval(`(()=>{const f=document.querySelector('.ck-simwrap iframe'),d=f.contentDocument,b=f.getBoundingClientRect(),s=b.width/f.offsetWidth;
  let e,off={left:0,top:0};
  if(${Q(q)}.startsWith('web:')){return null}
  e=[...d.querySelectorAll(${Q(q)})].find(x=>x.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect();return {x:b.left+(r.left+r.width/2)*s,y:b.top+(r.top+r.height/2)*s}})()`);
async function simWait(p, q) { for (let i = 0; i < 80; i++) { const r = await simPt(p, q); if (r) return r; await sleep(100); } throw new Error('模擬桌面找不到 ' + q); }
async function webPt(p, sel) {
  const id = sel.match(/data-kq=(\w+)/)[1];
  await p.until(`!!KQLevel.handle().locate('web:${id}')`, 15000, '網頁裡的 ' + id);
  await sleep(400);
  return p.eval(`(()=>{const r=KQLevel.handle().locate('web:${id}');return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
}
const sim = (id) => `[data-sim-id="${id}"]`;
const simLike = (a, b) => `[data-sim-id^="${a}"][data-sim-id$="${b}"]`;
async function simReady(p) { await p.until('window.KQLevel&&KQLevel.handle()&&KQLevel.handle().ready&&KQLevel.handle().ready()', 20000, '模擬桌面載入'); await sleep(500); }
async function simClick(p, q) { const r = await simWait(p, q); await p.click(r.x, r.y); }
async function simDbl(p, q) { const r = await simWait(p, q); await p.dblclick(r.x, r.y); }
async function openInDownloads(p, file, first) {
  await at(p, first); await simClick(p, sim('taskbar:app:explorer'));
  await at(p, first + 1); await simClick(p, simLike('explorer:', ':nav:下載'));
  await at(p, first + 2); await simDbl(p, simLike('explorer:', ':item:' + file));
}

/* ---------- 各關動作（練和過關共用，練的時候每步先截圖） ---------- */
const P = (p) => p; 
/* C1、D1：模擬 Chrome＋檔案總管（用關卡的 locate 找位置，滑鼠是真的送出） */
async function kqClick(p, q, how = 'click') {
  const js = `(()=>{const h=KQLevel.handle(),e=h&&h.locate&&h.locate(${Q(q)});if(!e)return null;const r=e.getBoundingClientRect?e.getBoundingClientRect():e;return {x:r.left+Math.min(r.width/2,60),y:r.top+r.height/2}})()`;
  await p.until(`!!(${js})`, 10000, '畫面上的 ' + q);
  const r = await p.eval(js); await p[how](r.x, r.y); await sleep(300);
}
async function downloadWalk(p, saveIt) {
  const file = (await params(p)).item.file;
  const i = await saveIt();
  await at(p, i); await kqClick(p, 'taskbar:explorer');
  await at(p, i + 1); await kqClick(p, 'explorer:nav:下載');
  await at(p, i + 2); await kqClick(p, 'explorer:item:' + file, 'dblclick');
} 
async function dragText(p, sel, text, i, area) {
  const r = area ? await areaPts(p, sel, text) : await textPts(p, sel, text);
  await at(p, i);
  await p.down(r.sx, r.sy);
  await sleep(300);
  if (ctx.mode === 'practice') { await p.until(`KQLevel.idx===${i + 1}`, 4000, '按住後換到拖曳步驟'); await shot(p, String(i + 2).padStart(2, '0') + '_held'); }
  await p.move(r.ex, r.ey, sx(r));
  await p.up(r.ex, r.ey);
}
const LV = () => (ctx.mode === 'pass' ? 'challenge' : 'practice');
const params = (p) => p.eval(`window.SITE.level.${LV()}.params`);

const ACT = {
  async A1(p) {
    const q = await params(p), [r, w] = q.tasks;
    await dragText(p, '[data-ck=passage]', r.target, 0, false);
    const wp = await textPts(p, '[data-ck=passage]', w.target);
    await at(p, 2); await p.dblclick(wp.cx, wp.cy);
    await at(p, 3); await clickSel(p, '[data-ck=all]');
    await at(p, 4); await p.key('Ctrl+A');
  },
  async A2(p) {
    const q = await params(p);
    for (let k = 0; k < q.items.length; k++) {
      const a = await p.rect(`.qz-item[data-k="${k}"]`), b = await p.rect(`.qz-bucket[data-b="${q.items[k].b}"]`);
      const one = k > 0 && ctx.mode === 'practice';   // 第二輪起一步做完
      await at(p, one ? k + 2 : k * 3); await p.down(a.x, a.y); await p.move(a.x + 14, a.y + 14, a);
      if (!one) await at(p, 1, 1700);
      await p.move(b.x, b.y, { x: a.x + 14, y: a.y + 14 });
      if (!one) await at(p, 2, 900);
      await p.up(b.x, b.y);
    }
  },
  async A3(p) {
    const q = await params(p);
    if (ctx.mode === 'practice') {
      await at(p, 0); await clickSel(p, '[data-ck=ta]');
      await at(p, 1); await p.key('Shift');
      await at(p, 2); await p.type('Hello');
      await at(p, 3); await p.type('2026');
      await at(p, 4); await p.key('Shift');
      await at(p, 5); await p.type('你好');
    } else {
      await clickSel(p, '[data-ck=ta]');
      await p.type(q.tasks[0].cond.contains); await p.key('Enter'); await p.type(q.tasks[1].cond.contains);
    }
  },
  async A4(p) {
    const q = await params(p), del = q.tasks[0].cond.notContains;
    await dragText(p, '[data-ck=ta]', del, 0, true);
    await at(p, 2); await p.key('Delete');
    // 游標本來就在框框裡，「點一下框框」會自動跳過
    await at(p, 4); await p.key('Ctrl+Z');
    await at(p, 6); await p.key('Ctrl+Y');
  },
  async B1(p) {
    const q = await params(p);
    let i = 0;
    for (let k = 0; k < q.tasks.length; k++) {
      const t = q.tasks[k];
      await dragText(p, '[data-ck=passage]', t.target, i, false);
      await at(p, i + 2); await p.key('Ctrl+C');
      await at(p, i + 3); await clickSel(p, `[data-ck=f${k}]`);
      await at(p, i + 4); await p.key('Ctrl+V');
      i += 5; await sleep(300);
    }
  },
  async B2(p) {
    const q = await params(p), t = q.tasks[0];
    await dragText(p, '[data-ck=src]', t.target, 0, true);
    await at(p, 2); await p.key('Ctrl+X');
    await at(p, 3); await clickSel(p, '[data-ck=f0]');
    await at(p, 4); await p.key('Ctrl+V');
  },
  async B3(p) {
    const q = await params(p);
    await dragText(p, '[data-ck=rich]', q.target, 0, false);
    await at(p, 2); await p.key('Ctrl+C');
    await at(p, 3); await clickSel(p, '.doc .slot');
    // 第 5 個（索引 4）是「貼錯才出現」的復原步驟，平常直接跳到索引 5
    await at(p, 5);
    if (ctx.mode === 'practice') {
      await p.key('Ctrl+V'); await sleep(500);
      note('一般貼上 → ' + await feedbackText(p));
      await at(p, 4); note('貼錯後出現復原步驟');
      await p.key('Ctrl+Z'); await sleep(300);
      await at(p, 5);
    }
    await p.key('Ctrl+Shift+V');
  },
  async B4(p) {
    await at(p, 0); const tab = await ctrlClickTab(p);
    await front(tab); await sleep(600); if (ctx.mode === 'practice') await shot(tab, 'tab');
    const url = await tab.eval('location.href');
    await front(p); await p.eval(`window.dispatchEvent(new Event('focus'))`); note('無頭瀏覽器切分頁不會觸發焦點事件，用程式補發 focus');
    if (ctx.mode === 'practice') { await p.until('KQLevel.idx>=2', 5000, '切回來'); await sleep(1500); await shot(p, '03'); }
    await B.raw('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: BASE });
    await p.eval(`navigator.clipboard.writeText(${Q(url)})`);
    note('網址列在無頭瀏覽器點不到，改用程式把分頁網址放進剪貼簿');
    await at(p, 5); await clickSel(p, '[data-ck=url]');
    await at(p, 6); await p.key('Ctrl+V');
    await tab.close();
  },
  async C1(p) { await downloadWalk(p, async () => { await at(p, 0, 1500); await kqClick(p, 'web:dl'); return 1; }); },
  async C2(p) {
    const t = (await params(p)).tasks[0];
    const fill = (s) => s.replace('{grade}', '4').replace('{class}', '1').replace('{seat}', '5');
    const base = fill(t.check.to).replace('.txt', '');
    // 模擬檔案總管：用關卡提供的 locate 找位置，滑鼠和鍵盤都是真的送出
    const pt = async (q) => {
      const js = `(()=>{const h=KQLevel.handle(),e=h&&h.locate&&h.locate(${Q(q)});if(!e)return null;const r=e.getBoundingClientRect?e.getBoundingClientRect():e;return {x:r.left+Math.min(r.width/2,60),y:r.top+r.height/2}})()`;
      await p.until(`!!(${js})`, 10000, '檔案總管裡的 ' + q);
      return p.eval(js);
    };
    const rightItem = async () => { const r = await pt('item'); await p.rightclick(r.x, r.y); };
    const pickRename = async () => { const r = await pt('menu:重新命名'); await p.click(r.x, r.y); };
    // 清單裡第 0 步是補救步驟（已經在下載資料夾，直接跳過）
    await at(p, 1, 1500); await rightItem();
    await at(p, 2); await pickRename();
    if (ctx.mode === 'practice') {
      await at(p, 3); await p.type(base + 'x'); await p.key('Enter'); await sleep(700);
      note('改錯名字 → ' + await feedbackText(p)); await shot(p, 'miss');
      await p.until('KQLevel.idx===1', 4000, '改錯後退回右鍵');
      await rightItem();
      await at(p, 2); await pickRename();
    } else await sleep(400);
    await at(p, 3); await p.type(base);
    await at(p, 4); await p.key('Enter');
  },
  async C4(p) {
    const q = await params(p);
    if (q.kind === 'bucket') {
      for (let k = 0; k < q.items.length; k++) {
        await at(p, k, 1300); await clickSel(p, `.qz-item[data-k="${k}"]`);
        await sleep(200); await clickSel(p, `.qz-bucket[data-b="${q.items[k].b}"]`);
      }
    } else for (const item of q.questions) { await p.until(`!!document.querySelector('.qz-opt')`); await clickSel(p, `.qz-opt[data-k="${item.answer}"]`); await sleep(700); }
  },
  async D1(p) {
    await downloadWalk(p, async () => {
      await at(p, 0, 1500); await kqClick(p, 'web:img', 'rightclick');
      await at(p, 1); await kqClick(p, 'ctx:另存圖片...');
      await at(p, 2); await kqClick(p, 'kq:save');
      return 3;
    });
  },
  async D2(p) {
    if (ctx.mode === 'pass') {
      const real = await d2.openGoogle(p); note('Google 按鈕：' + real);
      if (!/google\.com\/\?safe=active\|noopener\|_blank/.test(real)) throw new Error('Google 按鈕屬性不對');
      for (const t of await B.targets()) if (t.url === 'about:blank') await B.raw('Target.closeTarget', { targetId: t.targetId }).catch(() => {});
      await front(p); await shot(p, '01');
      await d2.drop(p, [d2.make('石虎.png', d2.png())]); await shot(p, '02');
      await clickSel(p, '[data-yes]');
      return;
    }
    await simReady(p);
    await at(p, 0, 2000); await d2.hit(p, 'box');
    await at(p, 1); await p.type('小貓'); await p.key('Enter');
    await at(p, 2); await d2.hit(p, 'tabimg');
    await at(p, 3); await d2.hit(p, 'thumb1');
    await at(p, 4); await d2.hit(p, 'big', true);
    await at(p, 5); await d2.hit(p, 'ctx:另存圖片...');
    await at(p, 6); await d2.hit(p, 'save');
  },
  async D3(p) {
    const f = (await params(p)).folder; await simReady(p);
    await at(p, 0, 2000); await d3.hit(p, 'web:img', 'right');
    await at(p, 1); await d3.hit(p, 'ctx:另存圖片...');
    await at(p, 2); await d3.hit(p, 'dlg:nav:圖片');
    await at(p, 3); await d3.hit(p, 'dlg:item:' + f, 'dbl');
    await at(p, 4); await d3.hit(p, 'kq:save');
    await at(p, 5); await d3.hit(p, 'taskbar:explorer');
    await at(p, 6); await d3.hit(p, 'explorer:nav:圖片');
    await at(p, 7); await d3.hit(p, 'explorer:item:' + f, 'dbl');
  },
  async E1(p) {
    const q = await params(p);
    await at(p, 0); const tab = await ctrlClickTab(p);
    await front(tab); await sleep(500); if (ctx.mode === 'practice') await shot(tab, 'tab');
    const code = await tab.eval(`document.querySelector('.tabcard-code').textContent`);
    await front(p);
    await at(p, 2); await clickSel(p, '[data-ck=code]');
    await at(p, 3); await p.type(code);
    if (q.closeTab) { await sleep(500); await at(p, 4); await tab.close(); } else await tab.close();
  },
  async E2(p) {
    await at(p, 0); const tab = await ctrlClickTab(p);
    await front(tab); await sleep(500); if (ctx.mode === 'practice') await shot(tab, 'tab');
    const url = await tab.eval('location.href');
    await front(p);
    await at(p, 2); await tab.close();
    note('Ctrl＋W、Ctrl＋Shift＋T 是瀏覽器本身的快速鍵，無頭模式按不到：用 CDP 關分頁、再開同一個網址代替');
    await at(p, 3);
    const again = await B.page(url); await sleep(800); if (ctx.mode === 'practice') await shot(again, 'tab_back');
    await front(p); await sleep(500); await again.close();
  },
  async E3(p) {
    const n = (await params(p)).popups.length;
    for (let i = 0; i < n; i++) {
      // 彈出視窗畫在模擬瀏覽器（shadow DOM）裡
      const R = `document.querySelector('.chromesim').shadowRoot`;
      await p.until(`!!${R}.querySelector('[data-ok]:not([hidden])')`, 10000, '彈出視窗');
      await at(p, i);
      if (i === 0 && ctx.mode === 'practice') { const bad = await p.eval(`!!${R}.querySelector('button[data-bad]')`); if (bad) { await clickSel(p, `js:${R}.querySelector('button[data-bad]')`); await sleep(200); note('按錯按鈕 → ' + await feedbackText(p)); } }
      await clickSel(p, `js:${R}.querySelector('[data-ok]:not([hidden])')`);
      await sleep(800);
    }
  },
  async E4(p) {
    const zoom = async (z) => { await p.send('Emulation.setDeviceMetricsOverride', { width: Math.round(1366 / z), height: Math.round(657 / z), deviceScaleFactor: z, mobile: false }); await sleep(500); };
    await at(p, 0);
    await p.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Control', code: 'ControlLeft', windowsVirtualKeyCode: 17, modifiers: 2 });
    await at(p, 1);
    await zoom(1.5);
    await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Control', code: 'ControlLeft', windowsVirtualKeyCode: 17 });
    await at(p, 2);
    await p.key('Ctrl+0'); await zoom(1);
    note('網頁縮放在無頭瀏覽器做不到：用改視窗比例模擬放大與還原（按鍵是真的送出）');
  },
  async E5(p) {
    const q = await params(p), n = q.passage.split(q.word).length - 1;
    await at(p, 0); await p.key('Ctrl+F');
    await at(p, 2, 500); await at(p, 3); await clickSel(p, '[data-ck=n]');
    await at(p, 4); await p.type(String(n));
    note('瀏覽器自己的搜尋框無頭模式沒有畫面，只驗證了 Ctrl＋F 按鍵和回答');
  },
  async F3(p) {
    await at(p, 0, 2600);
    await p.send('Page.reload'); await sleep(1500);
    note('F5 在無頭瀏覽器不會重新整理，用 CDP 的重新整理代替');
  },
};

/* ---------- 跑 ---------- */
async function learnRun(p) {
  let last = -1; const t0 = Date.now();
  while (Date.now() - t0 < 150000) {
    const s = await p.eval(`window.KQLevel?{pos:KQLevel.pos,n:KQLevel.total,end:!document.getElementById('kqOver').hidden}:null`);
    if (s && s.end) { await shot(p, 'end'); if (s.n === 0) throw new Error('沒有示範步驟'); if (/C1|C2|D[123]/.test(ctx.code) && !(await p.eval('KQLevel.handle().state().done'))) throw new Error('示範播完，但模擬桌面的任務沒有做完'); note(`示範 ${s.n} 步`); return; }
    if (s && s.pos !== last && s.pos < s.n) { last = s.pos; await sleep(1500); await shot(p, String(last + 1).padStart(2, '0')); }
    await sleep(120);
  }
  throw new Error('示範沒有播完，停在第 ' + (last + 1) + ' 步');
}

for (const code of CODES) {
  for (const mode of MODES) {
    ctx = { code, mode, notes: [] };
    const before = B.errors.length;
    let p, ok = false, err = '';
    try {
      p = await B.page();
      await p.goto(BASE + '/');
      await p.eval(`localStorage.clear();sessionStorage.clear();localStorage.setItem('kq_session',JSON.stringify({g:4,c:1,s:5,local:true,at:Date.now()}))`);
      await p.goto(`${BASE}/${code}/#${mode}`);
      await p.until('!!window.KQLevel');
      if (mode === 'learn') await learnRun(p);
      else {
        await sleep(mode === 'pass' ? 700 : 100);
        if (mode === 'pass') { const g = await p.eval(`document.querySelector('.gh-layer').childElementCount`); if (g) throw new Error('過關模式出現示範手'); await shot(p, '00'); }
        await ACT[code](p);
        if (mode === 'practice') {
          await p.until('window.KQLevel&&KQLevel.finished&&!document.getElementById("kqGo").hidden', 10000, '練習完成');
          await sleep(300); await shot(p, 'zz_done');
          note(`練 ${await p.eval('KQLevel.total')} 步`);
        } else {
          await p.until('!!document.getElementById("kqDone")', 12000, '過關畫面');
          await sleep(500); await shot(p, 'zz_done');
          note('過關畫面：' + (await p.eval(`document.querySelector('#kqDone').textContent`)).replace(/\s+/g, ' ').slice(0, 90));
        }
      }
      ok = true;
    } catch (e) {
      err = e.message;
      try { await shot(p, 'FAIL'); ctx.notes.push('回饋：' + await feedbackText(p)); ctx.notes.push('idx=' + await p.eval('window.KQLevel&&KQLevel.idx')); } catch { /* ignore */ }
    }
    const errs = B.errors.slice(before);
    results.push({ code, mode, ok, err, errs, notes: ctx.notes });
    console.log(`${ok ? '通過' : '失敗'} ${code} ${mode}${err ? '｜' + err : ''}${ctx.notes.length ? '｜' + ctx.notes.join('；') : ''}${errs.length ? '\n   主控台：' + errs.join('\n   ') : ''}`);
    try { for (const t of await B.targets()) if (t.url !== 'about:blank') await B.raw('Target.closeTarget', { targetId: t.targetId }); } catch { /* ignore */ }
  }
}
console.log(`\n${results.filter((r) => r.ok).length}／${results.length} 通過。截圖：${SHOTS}`);
await B.close(); server.close(); process.exit(0);
