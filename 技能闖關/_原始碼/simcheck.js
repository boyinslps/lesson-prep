/* ============================================================
   電腦快手｜模擬桌面判定器 sim（C1 下載、C2 改名、D1 另存圖片）
   params = { scene:{…}, tasks:[{say, on:[事件], check:{type,…}, steps:[…]}] }
   判定看模擬桌面的事件＋檔案系統結果；「學」用 demo.run 真的操作。
   模擬桌面放在 site/sim/（同一個網站，所以直接讀 iframe 裡的 Win11Sim）。
   ============================================================ */
(function () {
  'use strict';
  var C = window.Checkers = window.Checkers || {};
  var Guide = window.Guide = window.Guide || {};
  Guide.steps = Guide.steps || {};

  var HOME = 'C:\\Users\\學生';
  function full(p) { return String(p).replace(/^~/, HOME).replace(/\//g, '\\'); }
  function same(a, b) { return full(a).toLowerCase() === full(b).toLowerCase(); }
  function esc(s) { return C.util.esc(s); }

  // 網站裡的腳本：回報按鈕位置；「學」的時候代替學生點
  var SITE_JS = '<script>(function(){function r(){var o={};[].forEach.call(document.querySelectorAll("[data-kq]"),function(e){var b=e.getBoundingClientRect();o[e.getAttribute("data-kq")]=[b.left,b.top,b.width,b.height]});parent.postMessage({kqrect:o},"*")}' +
    'setInterval(r,250);addEventListener("load",r);' +
    'addEventListener("message",function(ev){var d=ev.data||{};if(!d.kqdo)return;var e=document.querySelector(\'[data-kq="\'+d.kqdo+\'"]\');if(!e)return;var b=e.getBoundingClientRect();' +
    'if(d.act==="ctx")e.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:b.left+b.width/2,clientY:b.top+b.height/2,button:2}));else e.click()})})();<\/script>';

  function fillIds(obj) {
    var w = C.util.who();
    return JSON.parse(JSON.stringify(obj).replace(/\{grade\}/g, w.g).replace(/\{class\}/g, w.c).replace(/\{seat\}/g, w.s));
  }
  // 改名比對：忽略全形數字、空白、前面的 0
  function nname(s) { return String(s).replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/\s+/g, '').replace(/\d+/g, function (d) { return String(+d); }).toLowerCase(); }

  C.sim = function (el, params, ctx) {
    var p = fillIds(params), dead = false, W = null, win = null, doc = null, ready = false, rects = {}, finished = false;
    var list = p.tasks.map(function (t) { return t.say; });
    var box = document.createElement('div');
    box.className = 'sim ck-simwrap';
    box.style.cssText = 'display:flex;flex-direction:column;width:100%;height:100%;min-height:340px';
    var tl = document.createElement('div');
    tl.className = 'ck-tasks';
    tl.style.padding = '0 12px';
    tl.innerHTML = list.map(function (t, k) { return '<div class="task" data-k="' + k + '"><span class="dot">' + (k + 1) + '</span><span>' + t + '</span></div>'; }).join('');
    var area = document.createElement('div');
    area.style.cssText = 'flex:1;min-height:0;position:relative;overflow:hidden';
    var frame = document.createElement('iframe');
    frame.title = '練習用的電腦桌面';
    frame.style.cssText = 'position:absolute;left:0;top:0;border:0;transform-origin:0 0';
    frame.src = ((window.KQ && KQ.root) || '../') + 'sim/index.html?scene=empty&fast=1&nosig=1';
    area.appendChild(frame); box.appendChild(tl); box.appendChild(area); el.appendChild(box);

    var cur = 0, scale = 1;
    function paint() {
      [].forEach.call(tl.children, function (d, k) {
        d.classList.toggle('is-done', k < cur); d.classList.toggle('done', k < cur);
        d.classList.toggle('is-now', k === cur); d.classList.toggle('now', k === cur);
      });
    }
    paint();

    function fit() {
      var w = area.clientWidth, h = area.clientHeight;
      if (!w || !h) return;
      scale = Math.min(1, w / 900);   // 不整個縮小（字會太小）；高度不夠就讓桌面矮一點
      frame.style.width = (w / scale) + 'px'; frame.style.height = (h / scale) + 'px';
      frame.style.transform = 'scale(' + scale + ')';
    }
    var ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (ro) ro.observe(area);
    fit();

    // @show C
    function check(k, ev) {
      var t = p.tasks[k], c = t.check, path = full(c.path || c.to || '');
      // 要真的做過那個動作（下載、另存），自己新增同名檔案不算
      // 下載兩次會多出「檔名 (1)」的副本，打開或留著副本都算
      function orig(x) { return String(x || '').replace(/ ?[(（]\d+[)）](?=\.[^./]*$)/, ''); }
      function hasCopy() { return W.events.log.some(function (e) { var x = e.data && e.data.path; return x && same(orig(x), path) && W.fs.exists(x); }); }
      if (c.type === 'exists') return (W.fs.exists(path) || hasCopy()) && (t.on || []).every(function (ty) { return W.events.log.some(function (e) { return e.type === ty; }); });
      if (c.type === 'opened') return W.events.log.some(function (e) { return e.type === 'file:open' && (same(e.data.path, path) || same(orig(e.data.path), path)); });
      if (c.type === 'renamed') {   // 要是「原本那個檔案」被改成目標名稱（改好幾次也算）
        var now = full(c.from);
        W.events.log.forEach(function (e) { if (e.type === 'fs:rename' && e.data.from && same(e.data.from, now)) now = e.data.to; });
        return same(now, path) && W.fs.exists(path);
      }
      return false;
    }
    // @end
    // @show D
    function advance() {
      while (cur < p.tasks.length && check(cur)) {
        var i = cur++; paint();
        if (ctx.split) ctx.split(i, list[i]);
      }
      if (cur >= p.tasks.length && !finished) { finished = true; ctx.hint(''); ctx.pass(); }
    }
    // @end
    function renameMiss(t, got) {
      var want = t.check.to.split('/').pop(), from = t.check.from.split('/').pop();
      var w = nname(want), g = nname(got), ext = (w.match(/\.[^.]+$/) || [''])[0];
      if (g === w) { // 全形或多了空格：電腦會當成不同的名字
        ctx.miss('名字裡有全形字或空格。改成剛好是「' + esc(want) + '」。'); return;
      }
      if (g === w + ext) return ctx.miss('多了一個 ' + ext + '。後面本來就有了，只要改前面的名字。');
      if (g === w.slice(0, -ext.length)) return ctx.miss('後面的 ' + ext + ' 不見了！改名時只改前面，' + ext + ' 要留著。');
      if (g === nname(from)) return;
      ctx.miss('現在叫「' + esc(got) + '」，和「' + esc(want) + '」不一樣。再改一次。');
    }
    // 題目一開始就開著的視窗：關掉再從工作列開，要回到原本那一頁
    var HOMEPAGE = {};
    (p.scene.windows || []).forEach(function (w) {
      var a = JSON.parse(JSON.stringify(w.args || {}));
      if (a.path) a.path = full(a.path);   // 直接開視窗時不認得 ~
      HOMEPAGE[w.app] = a;
    });
    var APP = { edge: '瀏覽器', explorer: '檔案總管' };
    function onWindow(e) {
      var d = e.data || {}, name = APP[d.app];
      if (!name) return;
      if ((e.type === 'win:close' || e.type === 'win:minimize') && !finished) {
        setTimeout(function () {
          if (dead || W.wm.list().some(function (w) { return w.app === d.app && w.state !== 'min'; })) return;
          if (HOMEPAGE[d.app]) ctx.miss(name + '不見了。點下面工作列的' + name + '圖示打開。');
        }, 60);
      }
      if (e.type === 'win:open') {
        ctx.hint('');
        var home = HOMEPAGE[d.app], a = d.args || {};
        if (home && (home.url && !a.url)) setTimeout(function () { if (dead) return; W.wm.close(d.id, { force: true }); W.wm.openApp(d.app, JSON.parse(JSON.stringify(home))); }, 30);
        else if (home && home.path && !a.path) setTimeout(function () { if (dead) return; W.wm.close(d.id, { force: true }); W.wm.openApp(d.app, JSON.parse(JSON.stringify(home))); }, 30);
      }
    }
    function onEvent(e) {
      if (dead || !ready) return;
      if (/^win:/.test(e.type)) onWindow(e);
      if (e.type === 'win:open') setTimeout(function () { if (!dead && W.wm.list().some(function (x) { return x.id === e.data.id && x.state !== 'max'; })) W.wm.maximize(e.data.id); }, 60);
      var t = p.tasks[cur]; if (!t) return;
      if (e.type === 'fs:rename' && t.check.type === 'renamed') {
        var want = t.check.to.split('/').pop();
        if (e.data.newName !== want) renameMiss(t, e.data.newName);
      }
      if (e.type === 'fs:delete') ctx.miss('檔案被刪掉了。按「重來」再做一次。');
      if ((t.on || []).indexOf(e.type) >= 0 || /^(fs:|file:)/.test(e.type)) setTimeout(function () { if (!dead) advance(); }, 30);
    }

    function onMsg(ev) {
      var d = ev.data || {};
      if (d.kqrect) rects = d.kqrect;
    }

    var poll = setInterval(function () {
      if (dead) return clearInterval(poll);
      var w = frame.contentWindow;
      if (!w || !w.Win11Sim || !w.document.documentElement.getAttribute('data-sim-ready')) return;
      clearInterval(poll);
      win = w; W = w.Win11Sim; doc = w.document;
      var st = doc.createElement('style');
      // 介面小字一律放大到 16px 以上
      var big = [];
      [].forEach.call(doc.styleSheets, function (sh) {
        var rules; try { rules = sh.cssRules; } catch (e) { return; }
        [].forEach.call(rules, function (r) { var v = r.style && r.style.fontSize; if (v && /px$/.test(v) && parseFloat(v) < 16) big.push(r.selectorText + '{font-size:16px!important}'); });
      });
      st.textContent = '.demo-cursor{display:none!important}' + big.join('');
      doc.head.appendChild(st);
      win.addEventListener('message', onMsg);
      var scene = JSON.parse(JSON.stringify(p.scene));
      Object.keys(scene.sites || {}).forEach(function (u) { scene.sites[u].html += SITE_JS; });
      W.loadScene(scene).then(function () {
        if (dead) return;
        W.events.on('*', onEvent);
        W.wm.list().forEach(function (x) { W.wm.maximize(x.id); });
        ready = true;
      });
    }, 100);

    if (C.util.who().guest && p.tasks.some(function (t) { return t.check.type === 'renamed'; })) {
      setTimeout(function () { if (!dead) ctx.hint('你現在沒有登入，檔名先用 4 年 1 班 1 號來練習。'); }, 50);
    }

    // 模擬桌面裡的座標 → 外面畫面的座標
    function outer(r) {
      var f = frame.getBoundingClientRect();
      return { left: f.left + r.left * scale, top: f.top + r.top * scale, width: r.width * scale, height: r.height * scale };
    }
    function findIn(target) {
      if (!ready) return null;
      if (target.indexOf('web:') === 0) {
        var r = rects[target.slice(4)], inner = doc.querySelector('[data-sim-id$=":page"]');
        if (!r || !inner) return null;
        var b = inner.getBoundingClientRect();
        // 網頁被別的視窗蓋住就不指它
        var hit = doc.elementFromPoint(b.left + r[0] + r[2] / 2, b.top + r[1] + r[3] / 2);
        if (hit !== inner) return null;
        return outer({ left: b.left + r[0], top: b.top + r[1], width: r[2], height: r[3] });
      }
      var q = W.locate(target);
      if (target.indexOf('ctx:') === 0) {   // 右鍵選單同一個指令有上面小圖示和下面文字列兩個：指有字的那個
        var all = [].filter.call(doc.querySelectorAll('[data-sim-id="' + target + '"]'), function (n) { return n.getClientRects().length; });
        var c = all.length > 1 && all[all.length - 1].getBoundingClientRect();
        if (c) q = { x: c.left, y: c.top, w: c.width, h: c.height };
      }
      return q ? outer({ left: q.x, top: q.y, width: q.w, height: q.h }) : null;
    }

    return {
      destroy: function () { dead = true; clearInterval(poll); if (ro) ro.disconnect(); if (win) win.removeEventListener('message', onMsg); frame.src = 'about:blank'; },
      state: function () { return { cur: cur, total: list.length, tasks: list, done: cur >= list.length }; },
      ready: function () { return ready; },
      sim: function () { return W; },
      doc: function () { return doc; },
      locate: findIn,
      webDo: function (id, act) {
        var inner = doc.querySelector('[data-sim-id$=":page"]');
        if (inner) inner.contentWindow.postMessage({ kqdo: id, act: act }, '*');
      }
    };
  };

  /* ---------- 小步驟 ---------- */
  Guide.steps.sim = function (el, params, api) {
    var p = fillIds(params), H = api.handle, out = [];
    function W() { return H.sim(); }
    function doc() { return H.doc(); }
    function focusedApp() {
      if (!W()) return '';
      var s = W().sys.state(), w = s.windows.filter(function (x) { return x.id === s.focusedId && x.state !== 'min'; })[0];
      return w ? w.app : '';
    }
    function at(dir) {
      if (focusedApp() !== 'explorer') return false;
      var s = W().sys.state(), n = doc().querySelector('[data-sim-id="explorer:' + s.focusedId + ':root"]');
      return !!n && same(n.getAttribute('data-path'), dir);
    }
    function menu(label) { return !!(doc() && doc().querySelector('[data-sim-id="ctx:' + label + '"]')); }
    function renameBox() { return doc() && doc().querySelector('[data-sim-id="rename:input"]'); }
    var COND = {
      win: function (v) { return focusedApp() === v; },
      at: at,
      menu: menu,
      renaming: function () { return !!renameBox(); },
      value: function (v) { var b = renameBox(); return !!b && b.value === v; },
      menuOrRename: function () { return menu('重新命名') || !!renameBox(); }
    };
    function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    // 學生按了播放列的按鈕，改名框會因為失去焦點而收起來：示範前先把它叫回來
    function ensureRename(sim, text) {
      if (renameBox()) return Promise.resolve();
      var run = sim.demo.run([{ do: 'rightclick', target: 'explorer:*:item:*', ms: 60 }, { do: 'click', target: 'ctx:重新命名', ms: 60 }], { cursorVisible: false });
      return Promise.resolve(run).then(function () { return pause(250); }).then(function () {
        var b = renameBox(); if (!b || !text) return;
        b.focus();
        return sim.demo.run([{ do: 'type', text: text, delay: 10 }], { cursorVisible: false });
      });
    }

    p.tasks.forEach(function (t, k) {
      var T = function () { return api.state().cur > k; };
      t.steps.forEach(function (s, j) {
        var target = function () {
          // 檔案總管已經開著、只是走到別的資料夾：改指左邊的資料夾（再按工作列會把視窗縮小）
          if (s.fallback && s.done && s.done.at && focusedApp() === 'explorer') return H.locate('explorer:*:nav:' + s.done.at.split('/').pop());
          return H.locate(s.target);
        };
        var later = t.steps.slice(j + 1);
        var step = { say: s.say, short: s.short, why: s.why, back: s.back, fallback: s.fallback, ref: s.ref };
        // 這一步算完成：任務做完、自己的條件成立，或同一個任務後面的步驟已經成立
        step.done = function () {
          if (T()) return true;
          return [s].concat(later).some(function (x) {
            if (!x.done) return false;
            return Object.keys(x.done).every(function (key) { return COND[key](x.done[key]); });
          });
        };
        step.ghost = function (g) {
          if (s.do === 'key') return g.keys([s.key], { near: function () { return H.locate('rename:input'); } });
          if (s.do === 'type') { g.frame(target); return g.type(s.text, { near: target }); }
          // 要用的視窗關掉或縮小了：先指工作列的圖示
          var app = /^web:/.test(s.target) ? 'edge' : /^(explorer:|rename:)/.test(s.target) ? 'explorer' : '';
          if (app && !H.locate(s.target) && focusedApp() !== app) {
            var icon = function () { return H.locate('taskbar:app:' + app); };
            g.frame(icon);
            return g.move(icon, { cursor: 'arrow' }).then(function () {
              g.note('點下面的' + (app === 'edge' ? '瀏覽器' : '檔案總管') + '圖示打開');
              return g.click().then(function () { return g.wait(900); });
            });
          }
          g.frame(target);
          return g.move(target, { cursor: 'arrow' }).then(function () {
            if (s.do === 'dblclick') return g.dblclick();
            if (s.do === 'rightclick' || s.do === 'web-ctx') return g.rightClick();
            return g.click();
          });
        };
        step.apply = function () {
          var sim = W(); if (!sim) return pause(200);
          var run;
          if (s.do === 'web-click' || s.do === 'web-ctx') { H.webDo(s.target.slice(4), s.do === 'web-ctx' ? 'ctx' : 'click'); run = pause(500); }
          else if (s.do === 'key') {
            var typed = t.steps.filter(function (x) { return x.do === 'type'; })[0];
            run = (typed ? ensureRename(sim, typed.text) : Promise.resolve()).then(function () { return sim.demo.run([{ do: 'key', key: s.key }], { cursorVisible: false }); });
          } else if (s.do === 'type') {
            run = ensureRename(sim).then(function () {
              var b = renameBox(); if (b) b.focus();
              return sim.demo.run([{ do: 'type', text: s.text, delay: 40 }], { cursorVisible: false });
            });
          } else run = sim.demo.run([{ do: s.do, target: s.target, ms: 60 }], { cursorVisible: false });
          return Promise.resolve(run).catch(function (e) { console.warn('示範步驟沒做成：' + s.say, e); }).then(function () { return pause(350); });
        };
        out.push(step);
      });
    });
    return out;
  };
})();
