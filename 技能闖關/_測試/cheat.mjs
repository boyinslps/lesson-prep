// 投機取巧回歸：每一種偷吃步都「應該不過」；另外驗關掉模擬視窗再開、過關畫面。
//   先設 KQ_OUT 並 build.py，再 node cheat.mjs
import { serve, launch, sleep } from './lib.mjs';
import * as d2 from './d2.mjs';
import * as d3 from './d3.mjs';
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
  if ((/^(C1|C2|D1)$/.test(code) || (code === 'D2' && mode !== 'pass') || code === 'D3')) await p.until('KQLevel.handle()&&KQLevel.handle().ready()', 20000, '模擬桌面沒開好');
};
const state = () => p.eval(`({cur:KQLevel.handle().state().cur,done:KQLevel.finished,fb:document.getElementById('kqFb').textContent})`);
// 共用小工具放進頁面
const HELP = `window.T={el:s=>document.querySelector('#kqStage [data-ck='+s+']'),
  paste(f,v){const e=T.el(f);e.focus();e.value=v;e.dispatchEvent(new Event('paste',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}))},
  copy(node){const r=document.createRange();r.selectNodeContents(node);const s=getSelection();s.removeAllRanges();s.addRange(r);document.dispatchEvent(new Event('copy'))},
  cut(f,a,b){const e=T.el(f);e.focus();e.setSelectionRange(a,b);e.dispatchEvent(new Event('cut',{bubbles:true}));e.setRangeText('');e.dispatchEvent(new Event('input',{bubbles:true}))},
  params:()=>window.SITE.level.challenge.params};1`;
async function cheat(code, name, js, max = 0, wait = 900) {
  try {
    await go(code); await p.eval(HELP);
    await p.eval(`(async()=>{const P=T.params(),W=KQLevel.handle().sim&&KQLevel.handle().sim();const zz=ms=>new Promise(r=>setTimeout(r,ms));${js}})()`);
    await sleep(wait);
    const s = await state();
    const ok = !s.done && s.cur <= max;
    results.push([ok, `${code} ${name}`, `停在第 ${s.cur} 項｜${s.fb || '（沒有提示）'}`]);
  } catch (e) { results.push([false, `${code} ${name}`, '腳本錯誤 ' + e.message]); }
}
const dir = (n) => `'C:\\\\Users\\\\學生\\\\${n}'`;
const DL = dir('下載'), DESK = dir('桌面'), at = (d, n) => `${d}+'\\\\${n}'`;
// C2：模擬檔案總管的改名（只能改清單裡的檔案）
const RN = `const X=KQLevel.handle().ex;const rn=async(a,b,yes)=>{X.startRename(X.byName(a).id);X.setRenameText(b);X.commit();await zz(150);if(X.state().dialog){X.answer(!!yes);await zz(150)}if(X.state().renaming)X.cancelRename()};`;
await cheat('C2', '別的檔案改成目標名稱', RN + `await rn('午餐菜單.txt','5號報告.txt')`);
await cheat('C2', '全形數字', RN + `await rn('報告.txt','５號報告.txt')`);
await cheat('C2', '多打一次副檔名', RN + `await rn('報告.txt','5號報告.txt.txt')`);
await cheat('C2', '刪掉副檔名還按是', RN + `await rn('報告.txt','5號報告',true)`);
// C1、D1：模擬檔案總管裡自己弄一個同名檔案再打開
const FAKE = (name) => `const H=KQLevel.handle(),X=H.ex,id=X.byName('午餐菜單.txt','下載').id;H.taskbar('explorer');X.go('下載');X.startRename(id);X.setRenameText(${name});X.commit();await zz(150);if(X.state().dialog)X.answer(true);await zz(150);X.open(id)`;
await cheat('C1', '自己建同名檔再打開，沒下載', FAKE(`'寶藏地圖.txt'`));
await cheat('D1', '自己建同名圖片，沒另存', FAKE(`P.item.file`));
await cheat('B1', '整段貼進兩格', `const all=T.el('passage').textContent;T.copy(T.el('passage'));T.paste('f0',all);await zz(200);T.paste('f1',all)`);
await cheat('B1', '下一格先貼錯字，再貼對第一格', `T.paste('f1','亂貼的字');await zz(200);T.paste('f0',P.tasks[0].target)`, 1);
await cheat('B2', '整篇剪下整篇貼', `const v=T.el('src').value;T.cut('src',0,v.length);T.paste('f0',v)`);
await cheat('B2', '整篇剪掉只貼目標字', `T.cut('src',0,T.el('src').value.length);T.paste('f0',P.tasks[0].target)`);
await cheat('B3', '整頁複製貼進文件', `const rich=document.querySelector('#kqStage .rich');T.copy(document.querySelector('#kqStage .stage-in'));const d=T.el('doc');d.focus();await zz(100);d.lastElementChild.appendChild(document.createTextNode('網頁上的資料'+rich.textContent+'我的文件'));d.dispatchEvent(new Event('paste',{bubbles:true}))`, 0);
await cheat('B4', '不開分頁直接貼連結網址', `T.paste('url',T.el('link').href)`);
await cheat('A4', '全部刪光', `const t=T.el('ta');t.focus();t.value='';t.dispatchEvent(new Event('input'))`);
await cheat('A4', '多刪了別句', `const t=T.el('ta');t.focus();t.value='椅子要靠好。';t.dispatchEvent(new Event('input'))`);
await cheat('A1', '整段全選當作選一句', `const r=document.createRange();r.selectNodeContents(T.el('passage'));getSelection().removeAllRanges();getSelection().addRange(r);document.dispatchEvent(new MouseEvent('mouseup'))`);
await cheat('A3', '英數打成全形', `const a=T.el('ta');a.value='Ｃａｔ２０２６我喜歡上學';a.dispatchEvent(new Event('input'))`);
// 找字關卡：整頁 Ctrl＋F 找得到的次數要等於文章裡的次數
const COUNT = `(()=>{const w=window.SITE.level.MODE.params.word,n=window.SITE.level.MODE.params.passage.split(w).length-1;let c=0;getSelection().removeAllRanges();while(window.find(w,false,false,false,false,true)&&c<99)c++;getSelection().removeAllRanges();return {c,n}})()`;
const countAll = async (label, mode) => { const r = await p.eval(COUNT.replaceAll('MODE', mode)); results.push([r.c === r.n, `E5 ${label} Ctrl+F 次數`, `找到 ${r.c}，答案 ${r.n}`]); };
await go('E5', 'learn');
for (let t = 0, last = -1; t < 200; t++) {
  const s = await p.eval(`({pos:KQLevel.pos,end:!document.getElementById('kqOver').hidden})`);
  if (s.end) break;
  if (s.pos !== last) { last = s.pos; await sleep(1800);
    const leak = await p.eval(`(()=>{const h=document.querySelector('.chromesim').shadowRoot.textContent+document.getElementById('lv').textContent;return [window.SITE.level.practice.params.word,window.SITE.level.challenge.params.word].filter(w=>h.includes(w))})()`);
    results.push([!leak.length, `E5 學 第 ${last + 1} 步 不洩漏練習和過關的字`, leak.join('、') || '沒有']); }
  await sleep(150);
}
await go('E5', 'practice'); await countAll('練 開始', 'practice');
await p.key('Ctrl+F'); await sleep(1500); await countAll('練 打字步驟（手勢泡泡出現中）', 'practice');
await go('E5', 'pass'); await sleep(800); await countAll('過關', 'challenge');
await p.goto(BASE + '/race/play/?c=E5'); await sleep(2500);
await p.eval(`document.getElementById('start')&&document.getElementById('start').click()`); await sleep(5000);
results.push([true, 'E5 競速頁內容', await p.eval(`(document.querySelector('[data-ck=passage]')?'有文章 ':'沒有文章 ')+document.body.innerText.slice(0,80).replace(/\\n/g,' ')`)]);
await p.eval(`(async()=>{})()`);
{ const has = await p.eval(`!!document.querySelector('[data-ck=passage]')`); if (has) { const r = await p.eval(`(()=>{const w=window.SITE&&window.SITE.level?window.SITE.level.challenge.params.word:'雲海';const n=document.querySelector('[data-ck=passage]').textContent.split(w).length-1;let c=0;getSelection().removeAllRanges();while(window.find(w,false,false,false,false,true)&&c<99)c++;return {c,n}})()`); results.push([r.c === r.n, 'E5 競速 Ctrl+F 次數', `找到 ${r.c}，答案 ${r.n}`]); } }
await cheat('E5', '不按 Ctrl+F 直接填答案', `const i=T.el('n');i.value=String(P.passage.split(P.word).length-1);i.dispatchEvent(new Event('input'))`, 0, 1200);

/* D2：交舊檔、假圖、網頁檔、捷徑、壓縮檔、壞圖、按「不是」、拖網址，一律不過 */
const PNG = d2.png();
const BAD = [
  ['交舊檔', 'old.png', PNG, 3, /以前存的/],
  ['改副檔名的假圖（其實是文字）', 'fake.jpg', 'hello', 0, /不是圖片/],
  ['網頁改成圖片副檔名', 'page.png', '<!DOCTYPE html><html></html>', 0, /整個網頁/],
  ['網頁檔', '網頁.html', '<html></html>', 0, /整個網頁/],
  ['SVG', 'a.svg', '<svg xmlns="http://www.w3.org/2000/svg" onload="window.pwned=1"/>', 0, /SVG/],
  ['捷徑', 'a.url', '[InternetShortcut]\r\nURL=https://example.com', 0, /捷徑/],
  ['壓縮檔', 'a.zip', Buffer.from([0x50, 0x4B, 3, 4, 0, 0, 0, 0]), 0, /壓縮檔/],
  ['只有檔頭的壞圖', 'broken.png', PNG.subarray(0, 40), 0, /打不開/],
];
for (const [name, file, data, old, want] of BAD) {
  try {
    await go('D2'); await d2.drop(p, [d2.make(file, data, old)]); await sleep(500);
    const s = await state(), extra = await p.eval(`({c:!document.querySelector('.d2-confirm').hidden,u:location.pathname,x:!!window.pwned})`);
    results.push([!s.done && !extra.c && !extra.x && extra.u === '/D2/' && want.test(s.fb), 'D2 ' + name, s.fb || '（沒有提示）']);
    await p.shot('D2_cheat_' + file.split('.')[0]);
  } catch (e) { results.push([false, 'D2 ' + name, e.message]); }
}
try {
  await go('D2'); await d2.drop(p, [d2.make('ok.png', PNG)]);
  await p.eval(`document.querySelector('[data-no]').click()`); await sleep(500);
  const s = await state(); results.push([!s.done && s.cur < 2, 'D2 按「不是」', `第 ${s.cur} 項｜${s.fb}`]);
  const r = await p.rect('#d2Drop'); const data = { items: [{ mimeType: 'text/uri-list', data: 'https://example.com/a.png' }], dragOperationsMask: 1 };
  for (const type of ['dragEnter', 'dragOver', 'drop']) await p.send('Input.dispatchDragEvent', { type, x: r.x, y: r.y, data });
  await sleep(600);
  const t = await state(), u = await p.eval('location.pathname');
  results.push([!t.done && u === '/D2/' && /不是檔案/.test(t.fb), 'D2 拖網址不是檔案', t.fb]);
  // 放偏（拖到標題列）也不能離開頁面
  const data2 = { items: [], files: [d2.make('off.html', '<html></html>')], dragOperationsMask: 1 };
  for (const type of ['dragEnter', 'dragOver', 'drop']) await p.send('Input.dispatchDragEvent', { type, x: 20, y: 20, data: data2 });
  await sleep(900);
  results.push([await p.eval(`location.pathname==='/D2/'&&!!window.KQLevel`), 'D2 放偏不離開頁面', (await state()).fb]);
  // 換題與重新整理
  const kw1 = await p.eval(`document.querySelector('[data-kw]').textContent`);
  const seen = [];
  for (let i = 0; i < 5; i++) { await p.send('Page.reload'); await sleep(900); await p.until('!!document.querySelector("[data-kw]")'); seen.push(await p.eval(`document.querySelector('[data-kw]').textContent`)); }
  results.push([seen.every((x) => x === kw1), 'D2 重新整理不換題', kw1 + '→' + seen.join()]);
} catch (e) { results.push([false, 'D2 按不是／拖網址／重整', e.message]); }
/* D2 練：小圖另存、廣告、複製圖片、打錯字、按取消，一律不算完成 */
try {
  await go('D2', 'practice'); await sleep(800);
  const web = (id, button) => d2.hit(p, id, button);
  const menu = (id) => d2.hit(p, id);
  const check = async (name, want) => { const s = await state(); results.push([!s.done && want.test(s.fb), 'D2 練：' + name, s.fb || '（沒有提示）']); await p.shot('D2_cheat_練_' + name); };
  await web('box'); await p.type('小苗'); await p.key('Enter'); await sleep(900); await check('打錯字', /打錯字/);
  await p.eval(`(()=>{KQLevel.handle().google.type('小貓')})()`); await sleep(1500);
  await web('ad'); await check('點廣告', /廣告/);
  await web('tabimg'); await web('thumb1', true); await menu('ctx:另存圖片...'); await check('在小圖上另存', /小圖/); await menu('cancel');
  await web('thumb2'); await web('big', true); await menu('ctx:複製圖片'); await check('選複製圖片', /複製圖片/);
  await web('big', true); await menu('ctx:另存圖片...'); await menu('cancel'); await check('按取消', /取消/);
  await web('big', true); await menu('ctx:在新分頁中開啟圖片'); await sleep(900); await check('開新分頁', /新分頁/);
  await web('big', true); await menu('ctx:另存圖片...'); await menu('save'); await sleep(900);
  const s = await state(); results.push([s.done, 'D2 練：做錯很多次後照樣能過', `完成 ${s.done}｜${s.fb}`]);
} catch (e) { results.push([false, 'D2 練的取巧', e.message]); await p.shot('D2_cheat_FAIL'); }

/* D3：存到下載、相近的資料夾、存縮圖、按取消，一律不算完成 */
try {
  await go('D3'); await sleep(800);
  const check = async (name, want) => { await sleep(500); const s = await state(); results.push([!s.done && s.cur === 0 && want.test(s.fb), 'D3 ' + name, s.fb || '（沒有提示）']); };
  await d3.save(p); await check('直接存到下載', /「下載」/);
  await d3.save(p, '美勞照片'); await check('存到名字很像的資料夾', /美勞照片/);
  await d3.hit(p, 'web:pic1', 'right'); await d3.hit(p, 'ctx:另存圖片...'); await d3.hit(p, 'dlg:nav:圖片'); await d3.hit(p, 'dlg:item:美勞作品', 'dbl'); await d3.hit(p, 'kq:save'); await check('存成旁邊的小圖', /小圖/);
  await d3.hit(p, 'web:img', 'right'); await d3.hit(p, 'ctx:另存圖片...'); await d3.hit(p, 'kq:cancel'); await check('按取消', /取消/);
  await d3.save(p, '美勞作品'); await d3.look(p, '美勞作品'); await sleep(900);
  const s = await state(); results.push([s.done, 'D3 做錯很多次後照樣能過', `完成 ${s.done}｜${s.fb}`]);
} catch (e) { results.push([false, 'D3 的取巧', e.message]); await p.shot('D3_cheat_FAIL'); }

/* 反向確認：原檔改名（中途改錯一次再改對）要能過 */
try {
  await go('C2');
  await p.eval(`(async()=>{const X=KQLevel.handle().ex,zz=()=>new Promise(r=>setTimeout(r,200));const id=X.byName('報告.txt').id;for(const n of ['錯.txt','5號報告.txt']){X.startRename(id);X.setRenameText(n);X.commit();await zz()}})()`);
  await sleep(900); const s = await state();
  results.push([s.done, 'C2 原檔改名（改兩次）要能過', `完成 ${s.done}｜${s.fb}`]);
} catch (e) { results.push([false, 'C2 原檔改名要能過', e.message]); }

/* 關掉模擬視窗，從工作列重開要回到原本的網頁 */
const tap = async (js) => {
  const r = await p.eval(`(()=>{const e=${js},b=e.getBoundingClientRect?e.getBoundingClientRect():e;return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);
  await p.click(r.x, r.y);
};
for (const [code, mode] of [['D1', 'practice'], ['C1', 'pass']]) {
  try {
    await go(code, mode); await sleep(1500);
    await tap(`KQLevel.handle().win.root.querySelector('[data-ui=關閉視窗]')`);
    await sleep(2500);
    const hint = await p.eval(`document.getElementById('kqFb').textContent`);
    await p.shot(`關掉瀏覽器_${code}`);
    await tap(`KQLevel.handle().ex.find('taskbar:chrome')`); await sleep(1500);
    const web = await p.eval(`!!KQLevel.handle().locate('web:${code === 'D1' ? 'img' : 'dl'}')&&KQLevel.handle().front()==='chrome'`);
    results.push([/圖示打開/.test(hint) && web, `${code} ${mode} 關掉瀏覽器再開`, `提示：${hint}｜找得到內容 ${web}`]);
  } catch (e) { results.push([false, `${code} 關掉瀏覽器再開`, e.message]); }
}

/* C2：檔案總管關掉，從工作列重開要回到下載資料夾 */
try {
  await go('C2', 'practice'); await sleep(1500);
  await p.eval(`KQLevel.handle().ex.closeWindow()`);
  await sleep(1500);
  const hint = await p.eval(`document.getElementById('kqFb').textContent`);
  const r = await p.eval(`(()=>{const e=KQLevel.handle().locate('taskbar:explorer'),b=e.getBoundingClientRect?e.getBoundingClientRect():e;return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);
  await p.click(r.x, r.y); await sleep(2000);
  const ok = await p.eval(`(()=>{const h=KQLevel.handle();return h.ex.state().folder==='下載'&&!!h.locate('item')})()`);
  results.push([ok && /圖示打開/.test(hint), 'C2 關掉檔案總管再開', `提示：${hint}｜看得到原本的檔案 ${ok}`]);
  await p.shot('重開檔案總管_C2');
} catch (e) { results.push([false, 'C2 關掉檔案總管再開', e.message]); }

/* 過關畫面：下一關和主畫面一致；剛出現時 Enter 不作用 */
try {
  await go('B4'); 
  await go('A1'); await p.eval(HELP);
  await p.eval(`(async()=>{const zz=ms=>new Promise(r=>setTimeout(r,ms));const pick=(node,a,b)=>{const r=document.createRange();r.setStart(node,a);r.setEnd(node,b);getSelection().removeAllRanges();getSelection().addRange(r)};
    const P=T.params(),ps=T.el('passage');const txt=ps.textContent;
    for(const t of P.tasks){ if(t.kind==='all'){const a=T.el('all');a.focus();a.select();a.dispatchEvent(new Event('keyup'))}
      else{const i=txt.indexOf(t.target);pick(ps.firstChild,i,i+t.target.length);if(t.kind==='word')ps.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}));document.dispatchEvent(new MouseEvent('mouseup'))} await zz(200)} })()`);
  await p.until(`!!document.getElementById('kqDone')`, 5000, '過關畫面沒出現');
  const before = await p.eval('location.href');
  await p.key('Enter'); await p.key(' '); await sleep(300);
  const after = await p.eval('location.href');
  const r = await p.eval(`({a:document.querySelector('#kqDone .btn-primary').textContent,n:KQ.next()&&KQ.next().title})`);
  results.push([before === after && r.a.includes(r.n), '過關畫面', `剛出現按 Enter 仍在原頁 ${before === after}｜按鈕「${r.a}」主畫面建議「${r.n}」`]);
} catch (e) { results.push([false, '過關畫面', e.message]); }

for (const [ok, n, d] of results) console.log((ok ? '通過 ' : '失敗 ') + n + '｜' + d);
console.log(results.filter((r) => r[0]).length + '／' + results.length);
console.log(B.errors.join('\n')); await B.close(); server.close(); process.exit(0);
