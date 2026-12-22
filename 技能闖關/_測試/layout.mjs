// 關卡頁在各種視窗大小（含 125%、150% 縮放）的版面：node layout.mjs
import { serve, launch, sleep } from './lib.mjs';
const server = await serve(); const B = await launch();
const p = await B.page();
const SIZES = [[1366, 768], [1366, 657], [1920, 960], [1024, 700], [1093, 526], [911, 438], [375, 740]];
for (const [w, h] of SIZES) {
  for (const c of ['A1', 'C2']) {
    await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await p.goto('about:blank'); await p.goto(`http://127.0.0.1:8802/${c}/#practice`); await p.until('!!window.KQLevel'); await sleep(c === 'C2' ? 4500 : 1800);
    const r = await p.eval(`(()=>{const q=s=>{const e=document.querySelector(s);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return [r.left|0,r.top|0,r.width|0,r.height|0]};return JSON.stringify({hx:document.documentElement.scrollWidth-innerWidth,sy:document.documentElement.scrollHeight-innerHeight,cmd:q('.cmd'),stage:q('.stage'),seg:q('.lv-head .seg'),hide:q('#kqHide'),bar:q('.statusbar')})})()`);
    console.log(w + 'x' + h, c, r);
    await p.shot(`layout_${c}_${w}x${h}`);
  }
}
console.log(B.errors.join('\n')); await B.close(); server.close(); process.exit(0);
