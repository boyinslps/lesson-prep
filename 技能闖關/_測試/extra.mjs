// 退回步驟、隱藏示範、減少動態、1920x1080、雜項檢查：node extra.mjs
import { serve, launch, sleep, SHOTS } from './lib.mjs';
const server = await serve(); const B = await launch();
const out = (n, ok, more = '') => console.log(`${ok ? '通過' : '失敗'} ${n} ${more}`);
const pts = (p, text) => p.eval(`(()=>{const root=document.querySelector('[data-ck=passage]'),w=document.createTreeWalker(root,4);let n;while(n=w.nextNode()){const i=n.nodeValue.indexOf(${JSON.stringify(text)});if(i>=0){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+${text.length});const b=r.getBoundingClientRect();return {sx:b.left+1,ex:b.right-1,y:b.top+b.height/2}}}})()`);
const idx = (p) => p.eval('KQLevel.idx');
try {
  const p = await B.page();
  await p.goto('http://127.0.0.1:8802/B1/#practice'); await p.until('!!window.KQLevel'); await sleep(800);
  const t = await p.eval('SITE.level.practice.params.tasks[0].target');
  const r = await pts(p, t);
  await p.drag({ x: r.sx, y: r.y }, { x: r.ex, y: r.y }); await sleep(600);
  out('選到字後到第 3 步', await idx(p) === 2, 'idx=' + await idx(p));
  await p.click(1200, 500); await sleep(900);
  out('點別處取消選取會退回第 1 步', await idx(p) === 0, 'idx=' + await idx(p)); await p.shot('x_back');
  await p.drag({ x: r.sx, y: r.y }, { x: r.ex, y: r.y }); await sleep(400); await p.key('Ctrl+C'); await sleep(600);
  await p.eval(`document.querySelector('[data-ck=f0]').focus()`); await sleep(600);
  out('複製後到第 5 步', await idx(p) === 4, 'idx=' + await idx(p));
  await p.eval(`document.activeElement.blur()`); await sleep(900);
  out('框框失焦退回第 4 步', await idx(p) === 3, 'idx=' + await idx(p));
  const btn = `[...document.querySelectorAll('button')].find(b=>/隱藏示範/.test(b.textContent))`;
  const b = await p.rect('js:' + btn); await p.click(b.x, b.y); await sleep(900);
  out('隱藏示範後沒有手', await p.eval(`document.querySelector('.gh-layer').childElementCount===0||getComputedStyle(document.querySelector('.gh-layer')).display==='none'||getComputedStyle(document.querySelector('.gh-layer')).visibility==='hidden'`)); await p.shot('x_hidden');
  await p.eval('localStorage.clear()');
  await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await p.goto('http://127.0.0.1:8802/A1/#practice'); await sleep(2000); await p.shot('x_reduced_a');
  const pos = () => p.eval(`(()=>{const c=document.querySelector('.ghost-cur');if(!c)return '';const r=c.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)})()`);
  const seen = new Set(); for (let i = 0; i < 10; i++) { seen.add(await pos()); await sleep(250); }
  out('減少動態：手不移動', seen.size <= 1, [...seen].join(' | '));
  await p.send('Emulation.setEmulatedMedia', { features: [] });
  await p.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 960, deviceScaleFactor: 1, mobile: false });
  for (const c of ['A1', 'B2', 'C2', 'C4']) { await p.goto(`http://127.0.0.1:8802/${c}/#practice`); await sleep(c === 'C2' ? 4500 : 2500); await p.shot('x_wide_' + c); }
  await p.send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 657, deviceScaleFactor: 1, mobile: false });
  await p.goto('http://127.0.0.1:8802/C1/#pass'); await sleep(4000); await p.shot('x_pass_C1');
  out('過關模式沒有手', await p.eval(`document.querySelector('.gh-layer').childElementCount===0`));
  out('每頁有署名', await p.eval(`document.body.textContent.includes('made by 資訊老師黃博胤')`));
} catch (e) { console.log('失敗', e.message); } finally { console.log(B.errors.join('\n')); await B.close(); server.close(); process.exit(0); }
