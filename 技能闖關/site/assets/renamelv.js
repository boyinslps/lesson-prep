/* ============================================================
   電腦快手｜C2 檔案重新命名（判定器 rename＋小步驟）｜made by 資訊老師黃博胤
   畫面用 explorersim.js 的模擬檔案總管。
   params = { files:[…], menu:'win11'|'classic', clock,
              tasks:[{say, check:{from, to}, steps:[{say, do, target, done…}]}] }
   判定：要是「原本那個檔案」被改成目標名稱。
   ============================================================ */
(function () {
  'use strict';
  var C = window.Checkers = window.Checkers || {};
  var Guide = window.Guide = window.Guide || {};
  Guide.steps = Guide.steps || {};

  function fillIds(obj) {
    var w = C.util.who();
    return JSON.parse(JSON.stringify(obj).replace(/\{grade\}/g, w.g).replace(/\{class\}/g, w.c).replace(/\{seat\}/g, w.s));
  }
  // 改名比對：忽略全形數字、空白、前面的 0
  function nname(s) { return String(s).replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/\s+/g, '').replace(/\d+/g, function (d) { return String(+d); }).toLowerCase(); }
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  C.rename = function (el, params, ctx) {
    var p = fillIds(params), esc = C.util.esc, dead = false, finished = false, cur = 0, unusedT = null;
    var list = p.tasks.map(function (t) { return t.say; });
    var box = document.createElement('div');
    box.className = 'sim';
    box.style.cssText = 'display:flex;flex-direction:column;width:100%;height:100%';
    // 競速頁沒有左欄，題目要寫在畫面上方
    if (ctx.mode === 'race') box.innerHTML = '<div class="ck-tasks">' + list.map(function (t, k) { return '<div class="task" data-k="' + k + '"><span class="dot">' + (k + 1) + '</span><span>' + esc(t) + '</span></div>'; }).join('') + '</div>';
    var area = document.createElement('div');
    area.style.cssText = 'flex:1;min-height:0;position:relative';
    box.appendChild(area); el.appendChild(box);

    var ex = window.ExplorerSim.create(area, {
      files: p.files, folders: p.folders, menu: p.menu, clock: p.clock,
      blurCommit: ctx.mode !== 'learn', readonly: ctx.mode === 'learn',
      on: function (ev, d) { if (!dead) on(ev, d); }
    });
    var ids = p.tasks.map(function (t) { var f = ex.byName(t.check.from); return f && f.id; });

    function ok(k) { var f = ex.file(ids[k]); return !!f && f.name.toLowerCase() === p.tasks[k].check.to.toLowerCase() && ex.state().files.some(function (x) { return x.id === ids[k]; }); }
    function paintTasks() {
      [].forEach.call(box.querySelectorAll('.task'), function (d, k) { d.classList.toggle('done', k < cur); d.classList.toggle('now', k === cur); });
    }
    function advance() {
      while (cur < p.tasks.length && ok(cur)) { var i = cur++; paintTasks(); if (ctx.split) ctx.split(i, list[i]); }
      if (cur >= p.tasks.length && !finished) { finished = true; ctx.hint(''); ctx.pass(); }
    }
    function renameMiss(t, got) {
      var want = t.check.to, w = nname(want), g = nname(got), e = (w.match(/\.[^.]+$/) || [''])[0];
      if (g === w) return ctx.miss('名字裡有全形字、空格或多了 0。改成剛好是「' + esc(want) + '」。');
      if (g === w + e) return ctx.miss('多了一個 ' + e + '。後面本來就有了，只要改前面的名字。');
      if (g === w.slice(0, -e.length)) return ctx.miss('後面的 ' + e + ' 不見了！改名時只改前面，' + e + ' 要留著。');
      if (g === nname(t.check.from)) return;
      ctx.miss('現在叫「' + esc(got) + '」，和「' + esc(want) + '」不一樣。再改一次。');
    }
    function soft(text, ms) {
      ctx.hint(text);
      clearTimeout(unusedT);
      unusedT = setTimeout(function () { if (!dead && !finished) ctx.hint(''); }, ms || 2500);
    }
    function on(ev, d) {
      if (finished) return;
      var t = p.tasks[cur];
      if (!t) return;
      if (ev === 'rename') {
        if (d.id !== ids[cur]) ctx.miss('改到別的檔案了。按 Ctrl＋Z 改回來，再改「' + esc(t.check.from) + '」。');
        else if (d.to !== t.check.to) renameMiss(t, d.to);
        advance();
      } else if (ev === 'undo') advance();
      else if (ev === 'dialog') {
        if (d.type === 'ext') ctx.miss('後面的副檔名不能改。按「否」，再改一次。');
        else ctx.miss('已經有一個叫這個名字的檔案。按「否」，再改一次。');
      } else if (ev === 'invalid') ctx.miss('檔名不能用 \\ / : * ? " &lt; &gt; | 這些符號。');
      else if (ev === 'delete') ctx.miss('檔案被刪掉了。按 Ctrl＋Z 拿回來。');
      else if (ev === 'close') ctx.miss('檔案總管不見了。點下面工作列的檔案總管圖示打開。');
      else if (ev === 'reopen') ctx.hint('');
      else if (ev === 'open') soft('這是打開檔案。看完按右上角的叉叉。', 4000);
      else if (ev === 'unused') soft('這一關用不到這個。');
    }
    if (C.util.who().guest) setTimeout(function () { if (!dead) ctx.hint('你現在沒有登入，檔名先用 4 年 1 班 1 號來練習。'); }, 50);
    paintTasks();

    return {
      // 競速頁用寬版（模擬畫面填滿）
      wide: true,
      destroy: function () { dead = true; clearTimeout(unusedT); ex.destroy(); },
      state: function () { return { cur: cur, total: list.length, tasks: list, done: cur >= list.length }; },
      ready: function () { return true; },
      ex: ex,
      target: function (k) { return ids[k || 0]; },
      locate: function (target) {
        var i = ids[Math.min(cur, ids.length - 1)];
        return ex.find(target === 'item' ? 'item:' + i : target);
      }
    };
  };

  /* ---------- 小步驟 ---------- */
  Guide.steps.rename = function (el, params, api) {
    var p = fillIds(params), H = api.handle, ex = H.ex, out = [];
    p.tasks.forEach(function (t, k) {
      var id = H.target(k);
      var T = function () { return api.state().cur > k; };
      var renaming = function () { var r = ex.state().renaming; return !!r && r.id === id; };
      var COND = {
        at: function (v) { var s = ex.state(); return s.open && s.folder === v; },
        menu: function (v) { var s = ex.state(); return s.menu && s.menuFor === id && !!ex.find('menu:' + v); },
        renaming: renaming,
        value: function (v) { return renaming() && ex.state().renaming.value === v; },
        menuOrRename: function () { return COND.menu('重新命名') || renaming(); }
      };
      var ext = (/\.[^.]*$/.exec(t.check.to) || [''])[0];
      function ensureRename() { if (!renaming()) ex.startRename(id); }
      t.steps.forEach(function (s, j) {
        var target = function () {
          var st = ex.state();
          // 檔案總管還開著、只是走到別的資料夾：指左邊的資料夾
          if (s.fallback && st.open) return H.locate('nav:下載');
          return H.locate(s.target);
        };
        var later = t.steps.slice(j + 1);
        var step = { say: s.say, short: s.short, why: s.why, back: s.back, fallback: s.fallback };
        step.done = function () {
          if (T()) return true;
          return [s].concat(later).some(function (x) {
            return !!x.done && Object.keys(x.done).every(function (key) { return COND[key](x.done[key]); });
          });
        };
        step.ghost = function (g) {
          if (s.do === 'key') return g.keys([s.key], { near: function () { return H.locate('rename'); } });
          g.frame(target);
          if (s.do === 'type') return g.move(target, { cursor: 'arrow', at: [0.8, 0.8] }).then(function () { return g.wait(1100); });
          return g.move(target, { cursor: 'arrow' }).then(function () { return s.do === 'rightclick' ? g.rightClick() : g.click(); });
        };
        step.apply = function () {
          if (s.do === 'rightclick') ex.openMenuOn(id);
          else if (s.do === 'click' && s.target === 'menu:重新命名') { if (!ex.state().menu) ex.openMenuOn(id); ex.pickMenu('重新命名'); }
          else if (s.do === 'click') ex.openWindow();
          else if (s.do === 'key') { if (!renaming()) { ensureRename(); ex.setRenameText(s.text || t.check.to); } ex.commit(); }
          else if (s.do === 'type') {
            ensureRename();
            var full = s.text + ext, n = 0;
            return (function next() {
              if (!renaming() || n >= s.text.length) { if (renaming()) ex.setRenameText(full); return pause(600); }
              n++; ex.setRenameText(s.text.slice(0, n) + ext);
              return pause(120).then(next);
            })();
          }
          return pause(650);
        };
        out.push(step);
      });
    });
    return out;
  };
})();
