// 冤枉學生回歸：「正確但不同的做法」都要能過。
//   先設 KQ_OUT 並 build.py，再 node fair.mjs
import { serve, launch, sleep } from './lib.mjs';
import * as d2 from './d2.mjs';
const PORT = +(process.env.PORT || 8802), BASE = 'http://127.0.0.1:' + PORT;
const server = await serve(PORT); const B = await launch(); const p = await B.page();
await p.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 657, deviceScaleFactor: 1, mobile: false });
const results = [];
const Q = JSON.stringify;
await p.goto(BASE + '/');
await p.eval(`localStorage.clear();sessionStorage.clear();localStorage.setItem('kq_session',JSON.stringify({g:4,c:1,s:5,local:true,at:Date.now()}))`);
const go = async (code, mode = 'pass') => {
  await p.goto('about:blank'); await p.goto(`${BASE}/${code}/#${mode}`);
  await p.until('!!window.KQLevel'); await sleep(500);
  if ((/^(C1|C2|D1)$/.test(code) || (code === 'D2' && mode !== 'pass'))) await p.until('KQLevel.handle()&&KQLevel.handle().ready()', 20000, '模擬桌面沒開好');
};
const state = () => p.eval(`({cur:KQLevel.handle().state().cur,done:KQLevel.finished,fb:document.getElementById('kqFb').textContent})`);
// 共用小工具放進頁面
const HELP = `window.T={el:s=>document.querySelector('#kqStage [data-ck='+s+']'),
  paste(f,v){const e=T.el(f);e.focus();e.value=v;e.dispatchEvent(new Event('paste',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}))},
  copy(node){const r=document.createRange();r.selectNodeContents(node);const s=getSelection();s.removeAllRanges();s.addRange(r);document.dispatchEvent(new Event('copy'))},
  cut(f,a,b){const e=T.el(f);e.focus();e.setSelectionRange(a,b);e.dispatchEvent(new Event('cut',{bubbles:true}));e.setRangeText('');e.dispatchEvent(new Event('input',{bubbles:true}))},
  params:()=>window.SITE.level.challenge.params};1`;
async function fair(code, mode, name, js, want = 'done') {
  try {
    await go(code, mode); await p.eval(HELP);
    await p.eval(`(async()=>{const P=window.SITE.level.${mode === 'pass' ? 'challenge' : 'practice'}.params,zz=ms=>new Promise(r=>setTimeout(r,ms));${js}})()`);
    await sleep(1200);
    const s = await state();
    const ok = want === 'done' ? s.done : s.cur >= want;
    results.push([ok, `${code} ${mode} ${name}`, `完成 ${s.done}，第 ${s.cur} 項｜${s.fb || '（沒有提示）'}`]);
  } catch (e) { results.push([false, `${code} ${mode} ${name}`, e.message]); }
}
const copy = (k, x) => `{const n=document.createElement('span');n.textContent=${x};T.el('passage').append(n);T.copy(n);n.remove();T.paste('f${k}',${x});await zz(200);}`;
const noDot = (x) => `${x}.replace(/。$/,'')`;
await fair('B1', 'pass', '先做第二格', copy(1, 'P.tasks[1].target') + copy(0, 'P.tasks[0].target'));
await fair('B1', 'pass', '少了句尾句號', copy(0, noDot('P.tasks[0].target')) + copy(1, noDot('P.tasks[1].target')));
await fair('B2', 'pass', '少了句尾句號', `const t=P.tasks[0],x=${noDot('t.target')},a=T.el('src').value.indexOf(x);T.cut('src',a,a+x.length);T.paste('f0',x)`);
await fair('A3', 'pass', '先打中文再打英數', `const a=T.el('ta');a.value='我喜歡上學 Cat2026';a.dispatchEvent(new Event('input'))`);
// 下載出現「(1)」副本
for (const code of ['C1', 'D1']) {
  try {
    await go(code); 
    const r = await p.eval(`(async()=>{const zz=ms=>new Promise(r=>setTimeout(r,ms)),W=KQLevel.handle().sim(),P=window.SITE.level.challenge.params;
      const e=W.events.log, out=[];for(const t of P.tasks)out.push({type:t.check.type,path:t.check.path,on:t.on});return out})()`);
    const path = r[0].path, copy1 = path.replace(/(\.[^.]+)$/, ' (1)$1');
    await p.eval(`(async()=>{const zz=ms=>new Promise(r=>setTimeout(r,ms)),W=KQLevel.handle().sim();
      const full=x=>x.replace('~',['C:','Users','學生'].join(String.fromCharCode(92))).split('/').join(String.fromCharCode(92));const copy=full(${Q(copy1)}),dir=copy.slice(0,copy.lastIndexOf(String.fromCharCode(92))),name=copy.slice(copy.lastIndexOf(String.fromCharCode(92))+1);
      W.fs.create(dir,name);for(const t of ${Q(r[0].on || [])})W.events.emit(t,{path:copy});await zz(300);
      ${r[1] && r[1].type === 'opened' ? "W.events.emit('file:open',{path:copy});" : ''}})()`);
    await sleep(1200); const s = await state();
    results.push([s.done, `${code} pass 只有「(1)」副本`, `完成 ${s.done}，第 ${s.cur} 項｜${s.fb}`]);
  } catch (e) { results.push([false, `${code} pass 只有「(1)」副本`, e.message]); }
}
// D2：用「選檔案」代替拖放、沒按 Google 按鈕、JPG 檔名是大寫也能過
for (const [name, how] of [['選檔代替拖放', 'pick'], ['沒按按鈕直接拖', 'drop'], ['先給錯的再給對的', 'retry']]) {
  try {
    await go('D2'); const good = d2.make('下載 (1).PNG', d2.png());
    if (how === 'pick') await d2.pick(p, [good]);
    else { if (how === 'retry') await d2.drop(p, [d2.make('x.txt', 'abc')]); await d2.drop(p, [good]); }
    await p.eval(`document.querySelector('[data-yes]').click()`); await sleep(1200);
    const s = await state(); results.push([s.done, 'D2 pass ' + name, `完成 ${s.done}｜${s.fb}`]);
  } catch (e) { results.push([false, 'D2 pass ' + name, e.message]); }
}
// D2 練：先切「圖片」再搜尋、用搜尋鈕代替 Enter、點第 4 張
try {
  await go('D2', 'practice'); await sleep(800);
  const web = async (id, button) => {
    await p.until(`!!KQLevel.handle().locate('web:${id}')`, 8000, id); await sleep(300);
    const r = await p.eval(`(()=>{const r=KQLevel.handle().locate('web:${id}');return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    if (button) await p.rightclick(r.x, r.y); else await p.click(r.x, r.y);
    await sleep(500);
  };
  const menu = async (label) => {
    const r = await p.eval(`(()=>{const f=document.querySelector('.ck-simwrap iframe'),d=f.contentDocument,b=f.getBoundingClientRect(),s=b.width/f.offsetWidth;const e=[...d.querySelectorAll('[data-sim-id="${label}"]')].find(x=>x.getClientRects().length).getBoundingClientRect();return {x:b.left+(e.left+e.width/2)*s,y:b.top+(e.top+e.height/2)*s}})()`);
    await p.click(r.x, r.y); await sleep(600);
  };
  await web('tabimg'); await web('box'); await p.type('可愛 貓咪'); await p.eval(`(()=>{const d=document.querySelector('.ck-simwrap iframe').contentDocument;d.querySelector('[data-sim-id$=":page"]')})()`);
  await p.key('Enter'); await sleep(600);
  await web('thumb4'); await web('big', true); await menu('ctx:另存圖片為...'); await menu('kq:save'); await sleep(900);
  const s = await state(); results.push([s.done, 'D2 練：先切圖片再搜尋、點別張', `完成 ${s.done}｜${s.fb}`]);
} catch (e) { results.push([false, 'D2 練：不同順序', e.message]); await p.shot('D2_fair_FAIL'); }

// 競速頁：先照規矩過 E5，再數整頁 Ctrl＋F 找得到幾次
try {
  await go('E5'); await p.key('Ctrl+F'); await sleep(300);
  await p.eval(`(()=>{const q=window.SITE.level.challenge.params,i=document.querySelector('#kqStage [data-ck=n]');i.value=String(q.passage.split(q.word).length-1);i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await sleep(1200);
  const passed = (await state()).done;
  await p.goto(BASE + '/race/play/?c=E5'); await sleep(2500);
  await p.eval(`document.getElementById('start')&&document.getElementById('start').click()`); await sleep(5000);
  const r = await p.eval(`(()=>{const e=document.querySelector('.passage');if(!e)return null;const w='雲海',n=e.textContent.split(w).length-1;let c=0;getSelection().removeAllRanges();while(window.find(w,false,false,false,false,true)&&c<99)c++;return {c,n}})()`);
  results.push([passed && !!r && r.c === r.n, 'E5 競速頁 Ctrl＋F 次數', r ? `找到 ${r.c}，答案 ${r.n}` : `沒進到題目（過關 ${passed}）`]);
  await p.shot('race_E5');
} catch (e) { results.push([false, 'E5 競速頁 Ctrl＋F 次數', e.message]); }

for (const [ok, n, d] of results) console.log((ok ? '通過 ' : '失敗 ') + n + '｜' + d);
console.log(results.filter((r) => r[0]).length + '／' + results.length);
console.log(B.errors.join('\n')); await B.close(); server.close(); process.exit(0);
