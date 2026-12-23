// 無頭 Chrome＋CDP 的測試工具：送「真的」滑鼠與鍵盤事件
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SITE = process.env.KQ_OUT || path.join(HERE, '..', 'site');
export const SHOTS = process.env.SHOTS || path.join(os.tmpdir(), 'kq-shots');
fs.mkdirSync(SHOTS, { recursive: true });
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg' };
export function serve(port = 8802) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(SITE, p);
    fs.readFile(f, (err, data) => {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  });
  return new Promise((ok, bad) => { server.once('error', bad); server.listen(port, '127.0.0.1', () => ok(server)); });
}

export async function launch({ width = 1366, height = 657 } = {}) {
  const chrome = process.env.BROWSER || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kq-chrome-'));
  const port = 9400 + Math.floor(Math.random() * 200);
  const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, '--no-first-run', '--mute-audio', '--disable-popup-blocking', 'about:blank'], { stdio: 'ignore' });
  let ver;
  for (let i = 0; i < 80 && !ver; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(200); } }
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map(); const listeners = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } else listeners.forEach((f) => f(d)); };
  const raw = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; pend.set(i, (d) => d.error ? rej(new Error(method + ': ' + d.error.message)) : res(d.result)); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const errors = [];

  async function page(url) {
    const { targetId } = await raw('Target.createTarget', { url: 'about:blank' });
    const p = await attach(targetId);
    if (url) await p.goto(url);
    return p;
  }
  async function attach(targetId) {
    const { sessionId } = await raw('Target.attachToTarget', { targetId, flatten: true });
    const send = (m, params) => raw(m, params, sessionId);
    listeners.push((d) => {
      if (d.sessionId !== sessionId) return;
      if (d.method === 'Runtime.exceptionThrown') errors.push('[例外] ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('[console.error] ' + d.params.args.map((a) => a.description || a.value).join(' '));
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('[log] ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
    });
    await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    const P = {
      send, targetId,
      async eval(expression) {
        const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      },
      async goto(u) { await send('Page.navigate', { url: u }); await sleep(600); },
      async until(expr, ms = 15000, label = expr) {
        const t = Date.now();
        while (Date.now() - t < ms) { try { if (await P.eval(expr)) return true; } catch (e) { /* 頁面換頁中 */ } await sleep(100); }
        throw new Error('等不到：' + label);
      },
      async shot(name) { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64')); },
      mouse(type, x, y, o = {}) { return send('Input.dispatchMouseEvent', { type, x, y, button: o.button || 'left', buttons: o.buttons ?? (type === 'mouseReleased' ? 0 : 1), clickCount: o.clickCount || 1, modifiers: o.modifiers || 0 }); },
      async click(x, y, o = {}) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await P.mouse('mousePressed', x, y, o); await sleep(40); await P.mouse('mouseReleased', x, y, o); await sleep(60); },
      async rightclick(x, y) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await P.mouse('mousePressed', x, y, { button: 'right', buttons: 2 }); await P.mouse('mouseReleased', x, y, { button: 'right' }); await sleep(100); },
      async dblclick(x, y) { await P.click(x, y); await P.mouse('mousePressed', x, y, { clickCount: 2 }); await P.mouse('mouseReleased', x, y, { clickCount: 2 }); await sleep(100); },
      async down(x, y) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await P.mouse('mousePressed', x, y); },
      async move(x, y, from) { const n = 8; for (let i = 1; i <= n; i++) { const px = from ? from.x + (x - from.x) * i / n : x, py = from ? from.y + (y - from.y) * i / n : y; await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: px, y: py, button: 'left', buttons: 1 }); await sleep(15); } },
      async up(x, y) { await P.mouse('mouseReleased', x, y); await sleep(100); },
      async drag(a, b) { await P.down(a.x, a.y); await P.move(b.x, b.y, a); await P.up(b.x, b.y); },
      // combo 例：'Ctrl+C'、'Delete'、'Ctrl+Shift+V'、'Shift+H'
      async key(combo) {
        const parts = combo.split('+'); const main = parts.pop();
        const bit = { Alt: 1, Ctrl: 2, Shift: 8 }; const VK = { Ctrl: 17, Shift: 16, Alt: 18 }; const KN = { Ctrl: 'Control', Shift: 'Shift', Alt: 'Alt' };
        const special = { Enter: [13, 'Enter', '\r'], Delete: [46, 'Delete'], Backspace: [8, 'Backspace'], Tab: [9, 'Tab'], Escape: [27, 'Escape'], F5: [116, 'F5'], Shift: [16, 'ShiftLeft'] };
        let mod = 0;
        for (const p of parts) { mod |= bit[p]; await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: KN[p], code: KN[p] + 'Left', windowsVirtualKeyCode: VK[p], modifiers: mod }); }
        let k = main, code, vk, text;
        if (special[main]) { [vk, code, text] = special[main]; if (main === 'Shift') mod |= 8; }
        else { const up = main.toUpperCase(); vk = up.charCodeAt(0); code = /\d/.test(main) ? 'Digit' + main : 'Key' + up; k = mod & 8 ? up : main.toLowerCase(); if (!(mod & 3)) text = k; }
        const cmd = { 'Ctrl+A': 'selectAll', 'Ctrl+C': 'copy', 'Ctrl+V': 'paste', 'Ctrl+X': 'cut', 'Ctrl+Z': 'undo', 'Ctrl+Y': 'redo', 'Ctrl+Shift+V': 'pasteAndMatchStyle', 'Delete': 'deleteForward', 'Backspace': 'deleteBackward' }[combo];
        await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod, text, unmodifiedText: text, commands: cmd ? [cmd] : [] });
        await sleep(30);
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod });
        for (const p of parts.reverse()) { mod &= ~bit[p]; await send('Input.dispatchKeyEvent', { type: 'keyUp', key: KN[p], code: KN[p] + 'Left', windowsVirtualKeyCode: VK[p], modifiers: mod }); }
        await sleep(80);
      },
      async type(text) { for (const ch of text) { await send('Input.insertText', { text: ch }); await sleep(15); } await sleep(80); },
      // 元素中心／左緣座標（selector 或回傳矩形的 JS 運算式）
      async rect(expr) {
        const js = expr.startsWith('js:') ? expr.slice(3) : `document.querySelector(${JSON.stringify(expr)})`;
        const r = await P.eval(`(()=>{const e=${js};if(!e)return null;const r=e.getClientRects?e.getClientRects():null;const a=r&&r.length?r[0]:e.getBoundingClientRect(),z=r&&r.length?r[r.length-1]:a;return {x:a.left+a.width/2,y:a.top+a.height/2,l:a.left,t:a.top,w:a.width,h:a.height,sx:a.left+2,sy:a.top+a.height/2,ex:z.right-2,ey:z.top+z.height/2}})()`);
        if (!r) throw new Error('找不到 ' + expr);
        return r;
      },
      close() { return raw('Target.closeTarget', { targetId }); },
    };
    return P;
  }
  return {
    page, attach, raw, errors,
    async targets() { return (await raw('Target.getTargets')).targetInfos.filter((t) => t.type === 'page'); },
    async close() { try { await raw('Browser.close'); } catch { /* ignore */ } setTimeout(() => proc.kill(), 500); await sleep(800); try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ } },
  };
}
