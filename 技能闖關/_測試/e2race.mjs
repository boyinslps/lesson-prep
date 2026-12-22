// E2：關分頁的通知（bye）沒送到、又馬上救回來時，仍然要過關：node e2race.mjs
import { serve, launch, sleep } from './lib.mjs';
const server = await serve(); const B = await launch();
try {
  for (const drop of [false, true]) for (const mode of ['practice', 'pass']) {
    const p = await B.page('http://127.0.0.1:8802/');
    await p.eval(`localStorage.setItem('kq_session',JSON.stringify({g:4,c:1,s:5,local:true,at:Date.now()}))`);
    await p.goto('http://127.0.0.1:8802/E2/#' + mode); await p.until('!!window.KQLevel'); await sleep(800);
    const open = async () => {
      const before = (await B.targets()).map((t) => t.targetId); const r = await p.rect('[data-ck=link]');
      await p.click(r.x, r.y, { modifiers: 2 });
      for (let i = 0; i < 50; i++) { const t = (await B.targets()).find((x) => !before.includes(x.targetId)); if (t) return B.attach(t.targetId); await sleep(100); }
      throw new Error('沒開出分頁');
    };
    const tab = await open(); await sleep(700);
    const url = await tab.eval('location.href');
    if (drop) await tab.eval(`(()=>{const o=BroadcastChannel.prototype.postMessage;BroadcastChannel.prototype.postMessage=function(m){if(m.type!=='bye')o.call(this,m)}})()`);
    await tab.close(); await sleep(150);
    const again = await B.page(url); await sleep(2500);
    const done = await p.eval('KQLevel.finished');
    console.log(`${done ? '通過' : '失敗'} ${mode} ${drop ? 'bye 沒送到' : '正常'}，0.15 秒內救回`);
    await again.close(); await p.close();
  }
} finally { if (B.errors.length) console.log(B.errors.join('\n')); await B.close(); server.close(); process.exit(0); }
