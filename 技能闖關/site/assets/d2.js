/* ============================================================
   電腦快手｜D2 搜尋並下載圖片（規格 §8）
   Checkers.gsearch：學、練在模擬的 Chrome＋Google 裡做（chromesim.js、googlesim.js）。
   Checkers.realSave：過關到真的 Google 做，再把圖片交回來；
     圖片只在學生自己的瀏覽器裡檢查，不上傳、不保存。
   ============================================================ */
(function () {
  'use strict';
  var C = window.Checkers = window.Checkers || {};
  var Guide = window.Guide = window.Guide || {};
  Guide.steps = Guide.steps || {};

  /* ---------- 學、練：模擬 Chrome＋Google（chromesim.js、googlesim.js） ----------
     params＝{tasks:[{say, check:{kw}, steps:[{say, do, target, done…}]}]} */
  C.gsearch = function (el, params, ctx) {
    var tasks = params.tasks, list = tasks.map(function (t) { return t.say; });
    var kw = tasks[0].check.kw, cur = 0, saved = false, dead = false, finished = false, dlgOk = false, menuInfo = null, unusedT = null;
    var root = (window.KQ && KQ.root) || '../';
    var win = window.ChromeSim.create(el, {
      on: function (ev, d) {
        if (dead) return;
        if (ev === 'back') g.back();
        else if (ev === 'forward') g.forward();
        else if (ev === 'reload') g.reload();
        else if (ev === 'omnibox') g.omnibox(d);
        else if (ev === 'unused') unused();
      }
    });
    function unused() {
      if (finished) return;
      ctx.hint('這一關用不到這個。');
      clearTimeout(unusedT);
      unusedT = setTimeout(function () { if (!dead && !finished) ctx.hint(''); }, 2500);
    }
    // 這張圖為什麼不行（可以的話回傳空字串）
    function wrong(info) {
      if (info.target === 'thumb') return '這是小圖。先點一下看大圖，再按右鍵另存。';
      if (info.target !== 'big' || info.key !== kw) return '要存的是「' + kw + '」的大圖。';
      return '';
    }
    var MENU_MISS = {
      '複製圖片': '你選到「複製圖片」了。再按一次右鍵，選「另存圖片...」。',
      '另存連結為...': '你選到「另存連結為」了。再按一次右鍵，選「另存圖片...」。',
      '在新分頁中開啟圖片': '那是開新分頁。再按一次右鍵，選「另存圖片...」。',
      '在新分頁中開啟連結': '那是開新分頁。再按一次右鍵，選「另存圖片...」。'
    };
    var g = window.GoogleSim.create(win, {
      assets: root + 'D2/assets/',
      on: function (ev, d) {
        if (dead || finished) return;
        if (ev === 'ad') ctx.miss('那是廣告，不是「' + kw + '」的資料。');
        else if (ev === 'text') ctx.hint('那是文字網頁。要找圖片，請點上面的「圖片」。');
        else if (ev === 'search') {
          if (!d.key) ctx.miss('找不到，檢查看看有沒有打錯字。');
          else if (d.key !== kw) ctx.miss('這次要找的是「' + kw + '」，再打一次。');
          else ctx.hint('');
        } else if (ev === 'tab') ctx.hint('');
        else if (ev === 'big') ctx.hint('');
        else if (ev === 'savedialog') {
          var why = wrong(d);
          dlgOk = !why;
          if (why) ctx.miss(why.replace(/。$/, '') + '。先按「取消」。');
        } else if (ev === 'saved') {
          var bad = wrong(d.info);
          if (bad) { ctx.miss(bad); return; }
          saved = true; advance();
        } else if (ev === 'cancel') {
          if (!wrong(d)) ctx.miss('按到「取消」了，圖片沒有存。再按一次右鍵。');
        } else if (ev === 'pick') {
          var onPic = d.info.target === 'big' || d.info.target === 'thumb';
          if (MENU_MISS[d.label]) ctx.miss(MENU_MISS[d.label]);
          else if (onPic) ctx.miss('這一關用不到這個。再按一次右鍵，選「另存圖片...」。');
          else unused();
        }
      }
    });
    function advance() {
      while (cur < tasks.length && saved) {
        var i = cur++;
        if (ctx.split) ctx.split(i, list[i]);
      }
      if (cur >= tasks.length && !finished) { finished = true; ctx.hint(''); ctx.pass(); }
    }
    var TARGET = { 'web:box': 'box', 'web:tabimg': 'tabimg', 'web:thumb1': 'thumb1', 'web:big': 'big', 'kq:save': 'save', 'ctx:另存圖片...': 'ctx:另存圖片...' };
    return {
      state: function () { return { cur: cur, total: list.length, tasks: list, done: cur >= list.length }; },
      ready: function () { return !!win.page.querySelector('.g > *'); },
      // 給引導和示範用
      page: function () { return g.state(); },
      menuOnBig: function (label) { var m = win.menuInfo(); return !!m && m.target === 'big' && !!win.find('ctx:' + label); },
      dialog: function () { return win.dialogOpen() && dlgOk; },
      locate: function (target) {
        var n = win.find(TARGET[target] || String(target).replace(/^web:/, ''));
        if (!n || !n.getClientRects().length) return null;
        return n;
      },
      google: g, win: win,
      destroy: function () { dead = true; clearTimeout(unusedT); g.destroy(); win.destroy(); }
    };
  };

  /* ---------- 小步驟 ---------- */
  Guide.steps.gsearch = function (el, params, api) {
    var H = api.handle, out = [];
    var COND = {
      page: function (v) { var s = H.page(); return Object.keys(v).every(function (k) { return s[k] === v[k]; }); },
      menu: function (v) { return H.menuOnBig(v); },
      dialog: function () { return H.dialog(); }
    };
    function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    params.tasks.forEach(function (t, k) {
      var T = function () { return api.state().cur > k; };
      t.steps.forEach(function (s, j) {
        var target = function () { return H.locate(s.target); };
        var later = t.steps.slice(j + 1);
        var step = { say: s.say, short: s.short, why: s.why, back: s.back };
        // 這一步算完成：任務做完、自己的條件成立，或後面的步驟已經成立
        step.done = function () {
          if (T()) return true;
          return [s].concat(later).some(function (x) {
            return !!x.done && Object.keys(x.done).every(function (key) { return COND[key](x.done[key]); });
          });
        };
        step.ghost = function (g) {
          g.frame(target);
          if (s.do === 'type') return g.move(target, { cursor: 'arrow', at: [0.3, 0.75] }).then(function () { return g.wait(1100); });
          return g.move(target, { cursor: 'arrow' }).then(function () { return s.do === 'web-ctx' ? g.rightClick() : g.click(); });
        };
        step.apply = function () {
          if (s.do === 'type') return H.google.type(s.text).then(function () { return pause(600); });
          if (s.do === 'web-ctx') H.google.contextmenu('big');
          else if (s.target === 'web:box') H.google.click('box');
          else { var n = H.locate(s.target); if (n) n.click(); else console.warn('示範步驟沒做成：' + s.say); }
          return pause(650);
        };
        out.push(step);
      });
    });
    return out;
  };

  /* ---------- 交回來的檔案檢查 ---------- */
  var KINDS = { jpeg: 'JPG', png: 'PNG', gif: 'GIF', webp: 'WebP', avif: 'AVIF' };
  // 用檔頭認是什麼，不看副檔名
  function sniff(b, name) {
    var s = String.fromCharCode.apply(null, b);
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpeg';
    if (s.slice(0, 8) === '\x89PNG\r\n\x1a\n') return 'png';
    if (/^GIF8[79]a/.test(s)) return 'gif';
    if (s.slice(0, 4) === 'RIFF' && s.slice(8, 12) === 'WEBP') return 'webp';
    if (s.slice(4, 8) === 'ftyp' && /avif|avis/.test(s.slice(8, 40))) return 'avif';
    var t = s.replace(/^\xEF\xBB\xBF/, '').replace(/^\s+/, '').toLowerCase();
    if (/\.svgz?$/i.test(name) || /^<svg|^<\?xml[\s\S]*<svg/.test(t)) return 'svg';
    if (/\.(url|lnk|webloc)$/i.test(name) || /^\[internetshortcut\]/.test(t) || (b[0] === 0x4C && !b[1] && !b[2] && !b[3])) return 'link';
    if (/\.(html?|mht|mhtml)$/i.test(name) || /^(<!doctype html|<html|<head|<!--)/.test(t)) return 'html';
    if (s.slice(0, 2) === 'PK' || s.slice(0, 4) === 'Rar!' || s.slice(0, 2) === '7z') return 'zip';
    return '';
  }
  var WRONG = {
    svg: '這是 SVG 圖，這一關不能收。回 Google 換一張圖片。',
    link: '你存到的是「捷徑」，不是圖片。要點大圖，在圖片上按右鍵選「另存圖片」。',
    html: '你存到的是「整個網頁」，不是圖片。要在圖片上按右鍵選「另存圖片」。',
    zip: '這是壓縮檔，不是圖片。回 Google 另存圖片。',
    '': '這個檔案不是圖片。回 Google，在大圖上按右鍵另存。'
  };
  // 回傳 Promise<{ok, msg, kind}>
  function check(file, since) {
    return file.slice(0, 256).arrayBuffer().then(function (buf) {
      var kind = sniff(new Uint8Array(buf), file.name);
      if (!KINDS[kind]) return { msg: WRONG[kind] };
      return new Promise(function (done) {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var ok = img.naturalWidth > 0 && img.naturalHeight > 0;
          if (!ok) { URL.revokeObjectURL(url); return done({ msg: '這張圖打不開，回 Google 換一張。' }); }
          // 一分鐘的誤差：檔案時間和瀏覽器時間不會完全一樣
          if (file.lastModified < since - 60000) { URL.revokeObjectURL(url); return done({ msg: '這是以前存的圖片。請回 Google 重新下載一次。' }); }
          done({ ok: true, url: url, kind: kind });
        };
        img.onerror = function () { URL.revokeObjectURL(url); done({ msg: '這張圖打不開，可能壞掉了。回 Google 換一張。' }); };
        img.src = url;
      });
    }, function () { return { msg: '讀不到這個檔案。如果拖的是資料夾，請打開它，拖裡面的圖片。' }; });
  }
  C.realSaveCheck = check;

  /* ---------- 過關 ---------- */
  C.realSave = function (el, params, ctx) {
    var words = params.words, esc = C.util.esc, dead = false, urls = [], stage = 0, seq = 0;
    var store = 'kq_d2_' + ((window.KQ && KQ.sid && KQ.sid()) || 'guest');
    var mem = null;
    try { mem = JSON.parse(sessionStorage.getItem(store)); } catch (e) { /* 忽略 */ }
    // 同一次過關重新整理也不換題、開始時間不重算
    if (!mem || words.indexOf(mem.kw) < 0) mem = { kw: words[Math.floor(Math.random() * words.length)], t: Date.now(), opened: false };
    function save() { try { sessionStorage.setItem(store, JSON.stringify(mem)); } catch (e) { /* 忽略 */ } }
    save();
    if (mem.opened) stage = 1;
    var kw = mem.kw, root = (window.KQ && KQ.root) || '../';
    var tasks = ['按按鈕打開 Google', '搜尋「' + kw + '」的圖片，另存一張', '把存好的圖片交回來'];
    var REFS = [['google-images', '找「圖片」', 'Google 上面的「圖片」'], ['save-menu', '另存圖片', '在圖片上按右鍵的選單'], ['download-folder', '找「下載」', '檔案總管裡的下載資料夾']];

    var box = document.createElement('div');
    box.className = 'd2';
    box.innerHTML =
      '<div class="d2-main">' +
      '<p class="d2-kw">這次要找：<b data-kw>' + esc(kw) + '</b></p>' +
      '<div class="d2-card"><span class="d2-no">1</span><a class="btn btn-primary" id="d2Go" href="https://www.google.com/?safe=active" target="_blank" rel="noopener">開 Google（新分頁）</a></div>' +
      '<div class="d2-card"><span class="d2-no">2</span><p>搜尋「' + esc(kw) + '」→ 點「圖片」→ 點一張圖 → 按右鍵「另存圖片」</p></div>' +
      '<div class="d2-card d2-drop" id="d2Drop"><span class="d2-no">3</span><p>回到這裡，把圖片<b>拖進來</b></p>' +
      '<label class="btn" for="d2File">選檔案</label><input type="file" id="d2File" class="d2-file"></div>' +
      '</div>' +
      '<div class="d2-ref"><div class="d2-tabs">' + REFS.map(function (r, i) { return '<button type="button" data-r="' + i + '">' + (i + 1) + ' ' + r[1] + '</button>'; }).join('') + '</div>' +
      '<div class="kq-refs d2-refimg"></div></div>' +
      '<div class="d2-confirm" hidden><img alt="你交回來的圖片"><div><p>這是「' + esc(kw) + '」嗎？</p>' +
      '<button type="button" class="btn btn-primary btn-lg" data-yes>是</button><button type="button" class="btn btn-lg" data-no>不是，換一張</button></div></div>';
    el.appendChild(box);

    var confirmBox = box.querySelector('.d2-confirm'), preview = confirmBox.querySelector('img'), drop = box.querySelector('#d2Drop'), input = box.querySelector('#d2File');
    function showRef(i) {
      var holder = box.querySelector('.d2-refimg');
      holder.innerHTML = ''; holder.appendChild(window.KQRef.card(REFS[i][0]));
      [].forEach.call(box.querySelectorAll('.d2-tabs button'), function (b, k) { b.classList.toggle('on', k === i); });
    }
    showRef(stage ? 1 : 0);
    function free() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }
    function clear() { seq++; confirmBox.hidden = true; preview.removeAttribute('src'); free(); if (stage === 2) stage = 1; }

    function take(files) {
      if (dead || stage === 3) return;
      if (!files || !files.length) return ctx.miss('拖進來的不是檔案。請打開「下載」資料夾，把存好的圖片拖進來。');
      clear();
      var mine = seq;
      check(files[0], mem.t).then(function (r) {
        input.value = '';
        if (dead || mine !== seq) { if (r.url) URL.revokeObjectURL(r.url); return; }
        if (!r.ok) return ctx.miss(r.msg);
        urls.push(r.url); preview.src = r.url; confirmBox.hidden = false; stage = 2;
        ctx.hint('看看這張圖，是不是「' + kw + '」？');
        confirmBox.querySelector('[data-yes]').focus({ preventScroll: true });
      });
    }

    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-r],#d2Go,[data-yes],[data-no]'); if (!t) return;
      if (t.id === 'd2Go') { mem.opened = true; save(); if (!stage) stage = 1; setTimeout(function () { if (!dead) showRef(1); }, 300); }
      else if (t.hasAttribute('data-r')) showRef(+t.getAttribute('data-r'));
      else if (t.hasAttribute('data-no')) { clear(); showRef(1); ctx.miss('那回 Google 再找一張「' + kw + '」，存好再交一次。'); }
      else if (stage === 2) {
        stage = 3;
        try { sessionStorage.removeItem(store); } catch (x) { /* 忽略 */ }
        ctx.pass();
      }
    });
    input.addEventListener('change', function () { if (input.files.length) take(input.files); });

    // 整頁都接住拖放，放偏了瀏覽器才不會直接打開檔案離開這一頁
    function over(e) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; drop.classList.add('is-over'); }
    function leave(e) { if (!e.relatedTarget) drop.classList.remove('is-over'); }
    function onDrop(e) { e.preventDefault(); drop.classList.remove('is-over'); take(e.dataTransfer && e.dataTransfer.files); }
    var on = [['dragenter', over], ['dragover', over], ['dragleave', leave], ['drop', onDrop]];
    on.forEach(function (x) { document.addEventListener(x[0], x[1]); });

    return {
      destroy: function () { dead = true; on.forEach(function (x) { document.removeEventListener(x[0], x[1]); }); free(); },
      state: function () { return { cur: stage, total: 3, tasks: tasks, done: stage === 3 }; }
    };
  };
})();
