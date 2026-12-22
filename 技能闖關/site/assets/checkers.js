/* ============================================================
   電腦快手｜判定器（checker）
   ------------------------------------------------------------
   Checkers[名稱](el, params, ctx) → { destroy(), state() }
     el     ：放關卡畫面的容器
     params ：level.json 裡 practice／challenge 的 params
     ctx.mode  'learn' | 'practice' | 'pass' | 'race'
     ctx.pass()  全部完成
     ctx.miss(t) 做錯一次；ctx.hint(t) 單純提示
     ctx.split(i, label) 完成第 i 個任務（競速分段用）
   state() → { cur, total, tasks:[說明 html], done, …各判定器自己的狀態 }
   原則：一定要偵測「真的做了那個動作」，不能只按一個「我完成了」。
   這個檔案只依賴 window.KQ（core.js），不依賴 level.js，競速頁也能用。
   ============================================================ */
(function () {
  'use strict';
  var C = window.Checkers = window.Checkers || {};

  function esc(s) {
    if (window.KQ && KQ.esc) return KQ.esc(s);
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function icon(n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function norm(s) { return String(s || '').replace(/\s+/g, '').replace(/[，。、！？：；「」（）,.!?:;()"']/g, ''); }
  function who() {
    var s = window.KQ && KQ.session && KQ.session();
    if (s && !s.guest && s.g) return { g: s.g, c: s.c, s: s.s, guest: false };
    return { g: 4, c: 1, s: 1, guest: true };
  }
  // 這些字要讓學生看得到、但 Ctrl+F 找不到（找字關卡的題目文字）
  function kqw(s) { return '<span class="kq-w" data-w="' + esc(s) + '"></span>'; }
  (function () { var st = document.createElement('style'); st.textContent = '.kq-w::after{content:attr(data-w)}'; document.head.appendChild(st); })();
  // 句尾的標點少選或多選一個不算錯
  function noEnd(s) { return String(s || '').trim().replace(/[。．.！!？?，,、；;\s]+$/, ''); }
  C.util = { esc: esc, norm: norm, who: who, icon: icon, kqw: kqw, noEnd: noEnd };

  // 共用：任務清單＋進度＋分段
  function tasks(el, list, ctx) {
    var box = document.createElement('div');
    box.className = 'ck-tasks';
    box.innerHTML = list.map(function (t, k) { return '<div class="task" data-k="' + k + '"><span class="dot">' + (k + 1) + '</span><span>' + t + '</span></div>'; }).join('');
    el.appendChild(box);
    var T = {
      cur: 0, list: list,
      paint: function () {
        [].forEach.call(box.children, function (d, k) {
          d.classList.toggle('is-done', k < T.cur); d.classList.toggle('done', k < T.cur);
          d.classList.toggle('is-now', k === T.cur); d.classList.toggle('now', k === T.cur);
          if (k < T.cur) d.querySelector('.dot').innerHTML = icon('check');
        });
      },
      next: function () {
        var i = T.cur++;
        T.paint();
        if (ctx.split) ctx.split(i, list[i]);
        return T.cur >= list.length;
      },
      state: function (extra) {
        var o = { cur: T.cur, total: list.length, tasks: list, done: T.cur >= list.length };
        for (var k in extra) o[k] = extra[k];
        return o;
      }
    };
    T.paint();
    return T;
  }

  // 收集監聽器和計時器，destroy 一次清掉
  function bag() {
    var fns = [];
    return {
      on: function (t, ev, f, opt) { t.addEventListener(ev, f, opt); fns.push(function () { t.removeEventListener(ev, f, opt); }); },
      later: function (f, ms) { var id = setTimeout(f, ms); fns.push(function () { clearTimeout(id); }); return id; },
      every: function (f, ms) { var id = setInterval(f, ms); fns.push(function () { clearInterval(id); }); return id; },
      add: function (f) { fns.push(f); },
      destroy: function () { fns.splice(0).forEach(function (f) { try { f(); } catch (e) { /* 忽略 */ } }); }
    };
  }
  function isHelp(ctx) { return ctx.mode === 'practice' || ctx.mode === 'learn'; }
  function markTargets(passage, list) {
    var html = esc(passage);
    list.forEach(function (t) { if (t) html = html.replace(esc(t), '<mark>' + esc(t) + '</mark>'); });
    return html;
  }
  function selText() { var s = window.getSelection(); return s && !s.isCollapsed ? s.toString() : ''; }

  /* ---------- selectText：選取文字（拖選、雙擊選詞、Ctrl+A 全選） ---------- */
  C.selectText = function (el, p, ctx) {
    var B = bag(), help = isHelp(ctx);
    var T = tasks(el, p.tasks.map(function (t) { return t.say; }), ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="passage" data-ck="passage">' + markTargets(p.passage, help ? p.tasks.map(function (t) { return t.kind === 'all' ? '' : t.target; }) : []) + '</div>' +
      (p.tasks.some(function (t) { return t.kind === 'all'; }) ? '<label class="lbl">框框<textarea class="field" data-ck="all" rows="3" spellcheck="false">' + esc(p.allText || p.passage) + '</textarea></label>' : '');
    el.appendChild(wrap);
    var passage = wrap.querySelector('[data-ck=passage]'), ta = wrap.querySelector('[data-ck=all]');
    var lastDbl = 0;
    B.on(passage, 'dblclick', function () { lastDbl = Date.now(); B.later(check, 30); });
    function check() {
      var t = p.tasks[T.cur]; if (!t) return;
      // @show A
      if (t.kind === 'all') {
        if (ta && document.activeElement === ta && ta.selectionStart === 0 && ta.selectionEnd === ta.value.length && ta.value.length > 0) ok();
        return;
      }
      var sel = window.getSelection(); if (!sel || sel.isCollapsed) return;
      if (!passage.contains(sel.anchorNode)) return;
      var got = sel.toString();
      if (norm(got) === norm(t.target)) {
      // @end
        if (t.kind === 'word' && Date.now() - lastDbl > 800) { ctx.hint('選對了！不過這一題要練「快速按兩下」：在單字上快速按兩下左鍵。'); return; }
        ok();
      } else if (got.length > 2 && t.kind === 'range') {
        var g = norm(got), w = norm(t.target);
        ctx.miss(g.indexOf(w) >= 0 ? '選太多了。從第一個字按住，拖到最後一個字就放開。' :
          w.indexOf(g) >= 0 ? '還沒選完整，要從第一個字一路拖到最後一個字。' : '選到別的字了，看清楚要選哪幾個字。');
      }
    }
    function ok() { ctx.hint(''); if (T.next()) ctx.pass(); }
    function onUp() { B.later(check, 20); }
    B.on(document, 'mouseup', onUp);   // 滑鼠常常在段落外面才放開
    if (ta) { B.on(ta, 'keyup', onUp); B.on(ta, 'select', onUp); }
    return { destroy: B.destroy, state: function () { return T.state(); } };
  };

  /* ---------- copyPaste：複製（或剪下）→ 貼上 ---------- */
  C.copyPaste = function (el, p, ctx) {
    var B = bag(), help = isHelp(ctx);
    var T = tasks(el, p.tasks.map(function (t) { return t.say || ((p.cut ? '剪下' : '複製') + '「' + esc(t.target) + '」，貼到「' + esc(t.label) + '」'); }), ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = (p.cut ? '<label class="lbl">' + esc(p.srcLabel || '原本的文字') + '<textarea class="field" data-ck="src" rows="2" spellcheck="false"></textarea></label>' : '<div class="passage" data-ck="passage">' + markTargets(p.passage, help ? p.tasks.map(function (t) { return t.target; }) : []) + '</div>') +
      p.tasks.map(function (t, k) { return '<label class="lbl">' + esc(t.label) + '<textarea class="field" data-ck="f' + k + '" rows="1" spellcheck="false"></textarea></label>'; }).join('');
    el.appendChild(wrap);
    var src = wrap.querySelector('[data-ck=src]'), cutDone = false, clip = '';
    if (src) {
      src.value = p.passage;
      B.on(src, 'cut', function () { cutDone = true; clip = src.value.substring(src.selectionStart, src.selectionEnd); });
      B.on(src, 'copy', function (e) { e.stopPropagation(); ctx.miss('這是「複製」，原本的字還在。這一關要用 Ctrl＋X 剪下。'); });
    } else {
      B.on(document, 'copy', function () {
        clip = selText();
        var t = p.tasks[T.cur];
        if (t && clip.trim() && noEnd(clip) !== noEnd(t.target) && clip.indexOf(noEnd(t.target)) >= 0) ctx.miss('多選了。只要選「' + esc(t.target) + '」，再複製一次。');
      });
    }
    var checks = [];
    p.tasks.forEach(function (t, k) {
      var f = wrap.querySelector('[data-ck=f' + k + ']'), pasted = false, tm = null;
      // 貼上會同時觸發 paste 和 input，合併成一次判定
      function later() { clearTimeout(tm); tm = B.later(check, 30); }
      B.on(f, 'paste', function () { pasted = true; later(); });
      B.on(f, 'input', later);
      checks[k] = check;
      var lastBad = '';
      // 練：照順序帶著做；過關和競速：每一格各自比對，先做哪一格都可以
      function check() {
        if (f.readOnly) return;
        var v = f.value.trim();
        if (!v) {   // 清空了：紅字跟著消失；別格還有錯的就再講一次
          lastBad = ''; ctx.hint('');
          p.tasks.forEach(function (x, j) { var o = wrap.querySelector('[data-ck=f' + j + ']'); if (j !== k && !o.readOnly && o.value.trim()) checks[j](); });
          return;
        }
        if (!pasted) { ctx.miss('要用「貼上」，不要自己打字。用 Ctrl＋V 貼上。'); f.value = ''; return; }
        if (noEnd(v) !== noEnd(t.target)) {
          clip = '';
          var other = p.tasks.filter(function (x) { return x !== t && noEnd(x.target) === noEnd(v); })[0];
          var left = lastBad && v.length > lastBad.length && v.indexOf(lastBad) >= 0;
          lastBad = v;
          ctx.miss(left ? '框框裡還有上次的字，先清掉再貼。'
            : other ? '貼錯框了。按 Ctrl＋Z 清掉，再貼到「' + esc(other.label) + '」。'
            : v.indexOf(noEnd(t.target)) >= 0 ? '多選了，按 Ctrl＋Z 再試一次。' : '貼上的字不對或少選了，按 Ctrl＋Z 再試一次。');
          return;
        }
        lastBad = '';
        if (src) {
          if (!cutDone || src.value.indexOf(noEnd(t.target)) >= 0) { ctx.miss('原本的地方還有這段字，這是「複製」不是「剪下」。按「重來」，改用 Ctrl＋X。'); return; }
          if (norm(src.value) !== norm(p.passage.replace(noEnd(t.target), ''))) { ctx.miss('多剪了別的字。按「重來」，只剪下「' + esc(t.target) + '」。'); return; }
        }
        if (help && T.cur !== k) { ctx.hint('這一格對了。再做「' + esc(p.tasks[T.cur].label) + '」。'); return; }
        ctx.hint(''); f.readOnly = true;
        clip = '';
        if (T.next()) ctx.pass();
        else if (help && checks[T.cur]) B.later(function () { checks[T.cur](); }, 0);
      }
    });
    return { destroy: B.destroy, state: function () { return T.state({ clip: clip }); } };
  };

  /* ---------- plainPaste：純文字貼上（Ctrl+Shift+V） ---------- */
  C.plainPaste = function (el, p, ctx) {
    var B = bag();
    var T = tasks(el, [p.say1 || '把上面彩色的那句話複製起來', p.say2 || '用「純文字貼上」貼到文件裡'], ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="lbl">網頁上的資料</div><div class="rich" data-ck="rich">' + p.richHtml + '</div>' +
      '<div class="lbl">我的文件</div><div class="docbar">文件｜字型：預設　大小：16</div><div class="doc" data-ck="doc" contenteditable="true" spellcheck="false">' + p.docHtml + '</div>';
    el.appendChild(wrap);
    var doc = wrap.querySelector('[data-ck=doc]'), clip = '';
    [].forEach.call(doc.querySelectorAll('*'), function (n) { n.setAttribute('data-keep', '1'); });
    var slot0 = doc.querySelector('.slot');
    var base = norm(doc.textContent).length - (slot0 ? norm(slot0.textContent).length : 0);   // 文件原本的字數
    B.on(document, 'copy', function () {
      var s = selText();
      if (!s) return;
      clip = s;
      if (norm(s) === norm(p.target)) { if (T.cur === 0) T.next(); }
      else if (T.cur === 0) ctx.miss(norm(s).indexOf(norm(p.target)) >= 0 ? '多選了。只要選那一句話，再複製一次。' : '還沒選完整。要把整句話都選起來再複製。');
    });
    // 點進文件時把灰色「貼在這裡」拿掉，游標放在那一段最後面
    B.on(doc, 'focus', function () {
      var s = doc.querySelector('.slot'); if (!s) return;
      var par = s.parentNode; par.removeChild(s);
      B.later(function () { var r = document.createRange(); r.selectNodeContents(par); r.collapse(false); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }, 0);
    });
    B.on(doc, 'paste', function () { B.later(check, 30); });
    function styled() {
      var bad = false;
      [].forEach.call(doc.querySelectorAll('*'), function (n) {
        if (n.hasAttribute('data-keep')) return;
        if (n.hasAttribute('style') || /^(B|STRONG|I|EM|U|FONT|H\d|SPAN|A|TABLE|IMG)$/.test(n.tagName)) bad = true;
      });
      return bad;
    }
    var FMT = '顏色和粗體也跟著貼過來了！先按 Ctrl＋Z 復原，再改按 Ctrl＋Shift＋V。';
    function check() {
      // @show B
      if (norm(doc.textContent).indexOf(norm(p.target)) < 0) {
        ctx.miss(styled() ? FMT : '貼進來的字不完整。按 Ctrl＋Z 復原，再把整句複製一次。');
        return;
      }
      if (styled()) { ctx.miss(FMT); return; }
      if (norm(doc.textContent).length !== base + norm(p.target).length) { ctx.miss('多貼了別的字，按 Ctrl＋Z 再試一次。'); return; }
      ctx.hint('');
      if (T.cur === 0) T.next();
      if (T.next()) { doc.contentEditable = 'false'; ctx.pass(); }
      // @end
    }
    return { destroy: B.destroy, state: function () { return T.state({ clip: clip }); } };
  };

  /* ---------- popup：處理彈出視窗（網頁內模擬） ---------- */
  var POPS = {
    cookie: {
      name: 'Cookie 同意視窗', hint: 'Cookie 是網站記下你看過什麼，只選必要的。',
      html: function () { return '<div class="pp pp-cookie"><b>這個網站使用 Cookie</b><p>我們和合作夥伴會使用 Cookie 來提供廣告與分析。</p><div class="pp-row"><button type="button" data-bad="全部接受">全部接受</button><button type="button" data-ok class="pp-plain">只接受必要的</button></div></div>'; },
      bad: { '全部接受': '按「全部接受」，廣告商會記錄你看了什麼。要按「只接受必要的」。' }
    },
    notify: {
      name: '通知視窗', hint: '不認識的網站想傳通知給你，按「封鎖」。',
      html: function (o) { return '<div class="pp pp-notify"><b>' + esc(o.host) + ' 想要</b><p>顯示通知</p><div class="pp-row"><button type="button" data-bad="允許">允許</button><button type="button" data-ok class="pp-plain">封鎖</button></div></div>'; },
      bad: { '允許': '按了「允許」，這個網站會一直跳通知給你，很多是廣告或詐騙。要按「封鎖」。' }
    },
    ad: {
      name: '廣告視窗', hint: '大大的按鈕是陷阱。要按角落的小「×」關掉。',
      html: function (o) { var left = o.shuffle && Math.random() < .5; return '<div class="pp-mask"><div class="pp pp-ad"><span class="pp-x' + (left ? ' l' : '') + '" data-ok' + (o.adWait ? ' hidden' : '') + ' title="關閉">×</span>' + (o.adWait ? '<span class="pp-wait">' + o.adWait + ' 秒後可以關閉</span>' : '') + '<div class="pp-adart">超好玩手機遊戲<br><small>限時免費</small></div><button type="button" data-bad="下載" class="pp-big">立即免費下載</button><button type="button" data-bad="關閉廣告" class="pp-fake">關閉廣告</button></div></div>'; },
      bad: { '下載': '這是廣告按鈕！按了會跑到別的網站，還可能下載奇怪的程式。要按角落的小「×」關掉。', '關閉廣告': '這個「關閉廣告」是假的，按了一樣會跳到廣告網站。要按角落的小 ×。' }
    },
    prize: {
      name: '假中獎視窗', hint: '「恭喜中獎」幾乎都是騙人的。按「關閉」。',
      html: function () { return '<div class="pp-mask"><div class="pp pp-prize"><div class="pp-trophy">恭喜你！</div><p>你是今天第 <b>1,000,000</b> 位訪客，可以領一台平板電腦！</p><p class="pp-red">只剩 59 秒，快領取！</p><div class="pp-row"><button type="button" data-bad="領獎" class="pp-big">立即領獎</button><button type="button" data-ok class="pp-plain">關閉</button></div></div></div>'; },
      bad: { '領獎': '這種「中獎」是詐騙，會要你填資料、電話或付錢。要按「關閉」。' }
    },
    subscribe: {
      name: '訂閱視窗', hint: '不需要的東西不要留 Email。按「不用了，謝謝」。',
      html: function () { return '<div class="pp-mask"><div class="pp pp-sub"><b>訂閱我們的電子報！</b><p>輸入 Email 就送你 100 元折價券</p><input class="field" data-bad-input aria-label="Email"><div class="pp-row"><button type="button" data-bad="訂閱" class="pp-big">訂閱</button></div><a href="#" data-ok class="pp-no">不用了，謝謝</a></div></div>'; },
      bad: { '訂閱': '不需要的東西不要留 Email，留了會收到很多廣告信。要按「不用了，謝謝」。' }
    }
  };
  C.popups = POPS;
  C.popup = function (el, p, ctx) {
    var B = bag(), help = isHelp(ctx), list = (p.popups || []).slice();
    if (p.shuffle) list.sort(function () { return Math.random() - .5; });
    var pg = p.page || {};
    var T = tasks(el, list.map(function (k, n) { return help ? '關掉「' + POPS[k].name + '」' : '安全地關掉第 ' + (n + 1) + ' 個跳出來的視窗'; }), ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="fb"><div class="fb-tabs"><span class="fb-tab">' + esc(pg.tab || '小學生線上字典') + '</span></div><div class="fb-url">' + esc(pg.url || 'dict.example.tw') + '</div><div class="fb-page">' + (pg.html || '<h3>小學生線上字典</h3><p>搜尋：<b>電腦</b></p><p>英文：computer</p>') + '</div><div class="fb-layer"></div></div>';
    el.appendChild(wrap);
    var layer = wrap.querySelector('.fb-layer'), i = 0, showing = -1, timer = null;
    function showNext() {
      layer.innerHTML = '';
      if (i >= list.length) { ctx.hint(''); ctx.pass(); return; }
      var k = list[i], P = POPS[k];
      layer.innerHTML = P.html({ host: pg.url || 'dict.example.tw', shuffle: p.shuffle, adWait: p.adWait || 0 });
      showing = i;
      var x = layer.querySelector('.pp-x[hidden]');
      if (x) { var n = p.adWait, w = layer.querySelector('.pp-wait'); timer = B.every(function () { n--; if (n > 0) { w.textContent = n + ' 秒後可以關閉'; } else { clearInterval(timer); w.remove(); x.hidden = false; } }, 1000); }
    }
    B.on(layer, 'click', function (e) {
      var t = e.target.closest('[data-ok],[data-bad]'); if (!t) return;
      e.preventDefault();
      if (t.hasAttribute('data-ok')) { clearInterval(timer); layer.innerHTML = ''; showing = -1; i++; T.next(); ctx.hint(''); if (ctx.mode !== 'learn') B.later(showNext, 500); return; }
      ctx.miss(POPS[list[i]].bad[t.getAttribute('data-bad')] || '這個按鈕不對。');
    });
    B.on(layer, 'focusin', function (e) { if (e.target.hasAttribute('data-bad-input')) ctx.miss('先停一下！不需要的東西，不要在跳出來的視窗裡填資料。'); });
    // 「學」由步驟叫出視窗，指令和視窗才會同時換
    if (ctx.mode !== 'learn') B.later(showNext, 600);
    return { destroy: B.destroy, show: function () { if (showing < 0 && i < list.length) showNext(); }, state: function () { return T.state({ list: list, showing: showing }); } };
  };

  /* ---------- 分頁類共用 ---------- */
  function tabChannel(B, ctx) {
    if (!window.BroadcastChannel) { ctx.hint('這個瀏覽器太舊了，請改用新的瀏覽器。'); return null; }
    var ch = new BroadcastChannel('skillquest-tab');
    B.add(function () { ch.close(); });
    return ch;
  }
  function tabUrl(sid) { return ((window.KQ && KQ.root) || '../') + 'tab/#' + sid; }
  function newSid(pre) { return pre + Math.random().toString(36).slice(2, 8); }
  function linkHtml(sid, text) { return '<div class="passage"><a class="ck-link" href="' + tabUrl(sid) + '" target="_blank" rel="opener" data-ck="link">' + esc(text) + '</a></div>'; }
  function needCtrl(B, link, ctx) {
    B.on(link, 'click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      ctx.miss('直接點會蓋掉這一頁！要按住 Ctrl 不放，再點連結。');
    });
  }

  /* ---------- tabPair：開新分頁 → 切過去看密碼 → 切回來輸入 →（關掉分頁） ---------- */
  C.tabPair = function (el, p, ctx) {
    var B = bag(), sid = newSid(ctx.mode), code = String(1000 + Math.floor(Math.random() * 9000));
    var steps = ['按住 <kbd>Ctrl</kbd> 點下面的連結，在新分頁打開', '切到新分頁，看密碼是多少', '切回這個分頁，把密碼打進框框'];
    if (p.closeTab) steps.push('把「密碼小卡」分頁關掉，按 <kbd>Ctrl</kbd>＋<kbd>W</kbd> 或按「×」關掉');
    var T = tasks(el, steps, ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = linkHtml(sid, p.linkText || '打開密碼小卡') +
      '<label class="lbl">密碼<input class="field ck-code" data-ck="code" inputmode="numeric" maxlength="4" autocomplete="off" disabled></label>';
    el.appendChild(wrap);
    var link = wrap.querySelector('[data-ck=link]'), inp = wrap.querySelector('[data-ck=code]');
    needCtrl(B, link, ctx);
    var ch = tabChannel(B, ctx), seen = false, typed = false, lastPong = 0, poll = null, opened = false;
    var st = { destroy: B.destroy, state: function () { return T.state({ opened: opened, seen: seen, typed: typed }); } };
    if (!ch) return st;
    // 分頁被關掉時 bye 不一定送得出來，所以輸入密碼後每秒 ping，2.5 秒沒回應就當作關掉了
    function closed() { clearInterval(poll); if (T.cur === 3) { T.next(); ctx.hint(''); ctx.pass(); } }
    function startPoll() { lastPong = Date.now(); poll = B.every(function () { ch.postMessage({ sid: sid, type: 'ping' }); if (Date.now() - lastPong > 2500) closed(); }, 1000); }
    ch.onmessage = function (e) {
      var d = e.data || {}; if (d.sid !== sid) return;
      if (d.type === 'pong') { lastPong = Date.now(); return; }
      if (d.type === 'hello') {
        opened = true;
        ch.postMessage({ sid: sid, type: 'code', code: code, guide: ctx.mode === 'practice' });
        if (T.cur === 0) T.next();
      } else if (d.type === 'seen' && !seen) {
        seen = true; while (T.cur < 2) T.next(); inp.disabled = false;
      } else if (d.type === 'bye') {
        opened = false;
        if (!p.closeTab) return;
        if (!typed) { ctx.miss('密碼還沒打，就把分頁關掉了。按住 Ctrl 再點一次連結。'); seen = false; inp.disabled = true; return; }
        closed();
      }
    };
    // @show E
    B.on(inp, 'input', function () {
      var v = inp.value.replace(/\D/g, ''); if (v !== inp.value) inp.value = v;
      if (v.length < 4) return;
      if (v !== code) { ctx.miss('密碼不對，切過去再看一次。'); inp.value = ''; return; }
      typed = true; inp.disabled = true; T.next();
      if (!p.closeTab) { ctx.hint(''); ctx.pass(); }
      else startPoll();
    });
    // @end
    return st;
  };

  /* ---------- tabUrl：開新分頁 → 複製網址列 → 切回來貼上 ---------- */
  C.tabUrl = function (el, p, ctx) {
    var B = bag(), sid = newSid('u' + ctx.mode);
    var T = tasks(el, ['按住 <kbd>Ctrl</kbd> 點下面的連結，在新分頁打開', '到新分頁，點網址列，按 <kbd>Ctrl</kbd>＋<kbd>C</kbd> 複製', '切回這裡，把網址貼到框框'], ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = linkHtml(sid, p.linkText || '打開要複製網址的網頁') + '<label class="lbl">網址<textarea class="field" data-ck="url" rows="2" spellcheck="false"></textarea></label>';
    el.appendChild(wrap);
    var link = wrap.querySelector('[data-ck=link]'), f = wrap.querySelector('[data-ck=url]'), pasted = false, seen = false, back = false, away = false;
    needCtrl(B, link, ctx);
    var urlStep = 0;
    var st = { destroy: B.destroy, state: function () { return T.state({ seen: seen, back: back, urlStep: urlStep }); } };
    var ch = tabChannel(B, ctx);
    if (!ch) return st;
    ch.onmessage = function (e) {
      var d = e.data || {}; if (d.sid !== sid) return;
      if (d.type === 'hello') { ch.postMessage({ sid: sid, type: 'code', mode: 'url', guide: ctx.mode === 'practice' }); if (T.cur === 0) T.next(); }
      else if (d.type === 'seen') { seen = true; }
      else if (d.type === 'urlstep') { urlStep = d.n; }
    };
    B.on(document, 'visibilitychange', function () { if (document.visibilityState === 'hidden') away = true; else if (away && seen) back = true; });
    B.on(window, 'focus', function () { if (seen) back = true; });
    B.on(document, 'pointerdown', function () { if (seen) back = true; });   // 保險：能在這頁按滑鼠就是回來了
    var tm = null; function later() { clearTimeout(tm); tm = B.later(check, 30); }
    B.on(f, 'paste', function () { pasted = true; later(); });
    B.on(f, 'input', later);
    function clean(u) { try { u = decodeURI(u); } catch (x) { /* 忽略 */ } return u.trim().replace(/^https?:\/\//, '').replace(/\/$/, ''); }
    function check() {
      var v = f.value.trim(); if (!v) return;
      if (!pasted) { ctx.miss('網址要用複製貼上，自己打很容易打錯。'); f.value = ''; return; }
      if (!seen) { ctx.miss('要先按住 Ctrl 點連結打開分頁，到那一頁複製網址。'); pasted = false; f.value = ''; return; }
      if (clean(v) !== clean(link.href)) { ctx.miss(v.indexOf('#' + sid) < 0 ? '這不是那個分頁的網址。到新分頁點網址列，再複製一次。' : '網址不完整。點一下網址列讓它整個變藍，再複製。'); pasted = false; f.value = ''; return; }
      while (T.cur < 3) T.next(); f.readOnly = true; ctx.hint(''); ctx.pass();
    }
    return st;
  };

  /* ---------- tabReopen：開分頁 → 關掉 → Ctrl+Shift+T 救回來 ---------- */
  C.tabReopen = function (el, p, ctx) {
    var B = bag(), sid = newSid('r' + ctx.mode);
    var T = tasks(el, ['按住 <kbd>Ctrl</kbd> 點下面的連結，在新分頁打開', '切到那個分頁，把它關掉，按 <kbd>Ctrl</kbd>＋<kbd>W</kbd>', '關錯了！按 <kbd>Ctrl</kbd>＋<kbd>Shift</kbd>＋<kbd>T</kbd> 把它救回來'], ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = linkHtml(sid, p.linkText || '打開練習用的分頁');
    el.appendChild(wrap);
    needCtrl(B, wrap.querySelector('[data-ck=link]'), ctx);
    var seen = false;
    var st = { destroy: B.destroy, state: function () { return T.state({ seen: seen }); } };
    var ch = tabChannel(B, ctx);
    if (!ch) return st;
    var lastPong = 0, poll = null, tabId = null;
    function closed() { clearInterval(poll); poll = null; seen = false; if (T.cur === 1) T.next(); }
    function reopened() { ch.postMessage({ sid: sid, type: 'code', mode: 'back' }); T.next(); ctx.hint(''); ctx.pass(); }
    function askClose(id) {
      tabId = id;
      ch.postMessage({ sid: sid, type: 'code', mode: 'close', guide: ctx.mode === 'practice' });
      lastPong = Date.now();
      if (!poll) poll = B.every(function () { ch.postMessage({ sid: sid, type: 'ping' }); if (Date.now() - lastPong > 2500) closed(); }, 1000);
      if (T.cur === 0) T.next();
    }
    ch.onmessage = function (e) {
      var d = e.data || {}; if (d.sid !== sid) return;
      if (d.type === 'pong') { if (d.tab === tabId) lastPong = Date.now(); return; }
      if (d.type === 'seen') { seen = true; return; }
      if (d.type === 'bye') { if (d.tab === tabId) closed(); return; }
      if (d.type !== 'hello') return;
      if (T.cur === 2) return reopened();
      if (T.cur !== 1 || !tabId) return askClose(d.tab);
      // 關分頁的通知不一定送得到：問一下舊分頁還在不在，不在就代表這一個是救回來的
      clearInterval(poll); poll = null; lastPong = 0;
      ch.postMessage({ sid: sid, type: 'ping' });
      B.later(function () {
        if (T.cur === 2) return reopened();
        if (lastPong) return askClose(d.tab);
        closed(); reopened();
      }, 600);
    };
    return st;
  };

  /* ---------- keyTask：在文字框裡依序完成任務，可指定要用哪個快速鍵 ---------- */
  function comboOf(e) {
    var mod = e.ctrlKey || e.metaKey, parts = [];
    if (mod) parts.push('ctrl');
    if (e.shiftKey && (mod || e.altKey || e.key.length > 1)) parts.push('shift');
    if (e.altKey) parts.push('alt');
    parts.push(e.key.toLowerCase());
    return parts.join('+');
  }
  function keyLabel(c) { return c.split('+').map(function (k) { return '<kbd>' + (k.length === 1 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1)) + '</kbd>'; }).join('＋'); }
  C.keyTask = function (el, p, ctx) {
    var B = bag(), L = p.tasks;
    var T = tasks(el, L.map(function (t) { return t.say; }), ctx);
    var wrap = document.createElement('div');
    wrap.innerHTML = '<textarea class="field ck-big" data-ck="ta" rows="4" spellcheck="false" aria-label="打字的框框"></textarea>';
    el.appendChild(wrap);
    var ta = wrap.querySelector('[data-ck=ta]'); ta.value = p.text || '';
    var lastCombo = '', lastAt = 0, lastBad = '', shift = 0, shiftAlone = false;
    function bad(t) {
      var hit = null; (t.bad || p.bad || []).some(function (b) { if (new RegExp(b.re).test(ta.value)) { hit = b.msg; return true; } return false; });
      if (hit && hit !== lastBad) ctx.miss(hit);
      lastBad = hit || ''; return !!hit;
    }
    function met(c) {
      var v = ta.value;
      if (c.equals != null && v !== (c.equals === '@original' ? p.text : c.equals)) return false;
      if (c.contains != null && v.indexOf(c.contains) < 0) return false;
      if (c.notContains != null && v.indexOf(c.notContains) >= 0) return false;
      return true;
    }
    function check() {
      var t = L[T.cur]; if (!t) return;
      if (bad(t)) return;
      if (p.text && !ta.value.trim()) { ctx.miss('全部刪光了，按 Ctrl＋Z 找回來。'); return; }
      // 要刪掉某一句的題目：剩下的字要剛好是「原文少了那一句」
      var c = t.cond || {};
      if (p.text && c.notContains) {
        var rest = norm(p.text.replace(c.notContains, '')), now = norm(ta.value);
        if (now !== rest) { if (now.length < rest.length) ctx.miss('刪到別的字了，按 Ctrl＋Z 找回來。'); return; }
      }
      if (!met(c)) return;
      if (t.key) {
        var ok = t.key.split('|').indexOf(lastCombo) >= 0 && Date.now() - lastAt < 1500;
        if (!ok) { ctx.miss(t.miss || ('這一步要用 ' + keyLabel(t.key.split('|')[0]) + ' 完成。')); return; }
      }
      ctx.hint('');
      if (T.next()) { ta.readOnly = true; ctx.pass(); }
      else if (!L[T.cur].key) B.later(check, 20);   // 後面的字先打好了也算
    }
    B.on(ta, 'keydown', function (e) {
      if (e.key === 'Shift') shiftAlone = true; else { shiftAlone = false; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1) { lastCombo = comboOf(e); lastAt = Date.now(); }
    });
    B.on(ta, 'keyup', function (e) { if (e.key === 'Shift' && shiftAlone) shift++; B.later(check, 10); });
    B.on(ta, 'input', function (e) { if (!e.isComposing) B.later(check, 10); });
    B.on(ta, 'compositionend', function () { B.later(check, 30); });
    return { destroy: B.destroy, state: function () { return T.state({ shift: shift }); } };
  };

  /* ---------- quiz：選擇題或分類題 ---------- */
  C.quiz = function (el, p, ctx) {
    var B = bag(), help = isHelp(ctx);
    var wrap = document.createElement('div');
    if (p.kind === 'bucket') {
      var T = tasks(el, p.items.map(function (it) { return '把「' + esc(it.t) + '」放到對的框框'; }), ctx);
      el.querySelector('.ck-tasks').hidden = true;
      el.appendChild(wrap);
      wrap.innerHTML = '<div class="qz-pool" data-ck="pool">' + p.items.map(function (it, k) { return '<span class="qz-item" tabindex="0" data-k="' + k + '">' + esc(it.t) + '</span>'; }).join('') + '</div>' +
        '<div class="qz-buckets">' + p.buckets.map(function (b, k) { return '<div class="qz-bucket" data-b="' + k + '"><b>' + esc(b) + '</b><div class="qz-in"></div></div>'; }).join('') + '</div>';
      var pick = null, drag = null, over = -1, placed = {};
      var sel = function (it) { [].forEach.call(wrap.querySelectorAll('.qz-item'), function (x) { x.classList.toggle('on', x === it); x.classList.toggle('is-on', x === it); }); pick = it; };
      var put = function (it, bk) {
        var I = p.items[+it.dataset.k];
        if (I.b !== +bk.dataset.b) { ctx.miss('「' + esc(I.t) + '」不是放這裡。' + (help && I.why ? esc(I.why) : '')); sel(null); return; }
        bk.querySelector('.qz-in').appendChild(it); it.classList.remove('on', 'is-on'); it.classList.add('ok', 'is-ok'); pick = null;
        placed[it.dataset.k] = true;
        ctx.hint(help && I.why ? '答對了！' + esc(I.why) : '');
        T.cur = Object.keys(placed).length;
        if (ctx.split) ctx.split(T.cur - 1, I.t);
        if (T.cur === p.items.length) ctx.pass();
      };
      var bucketAt = function (x, y) {
        var found = null;
        [].forEach.call(wrap.querySelectorAll('.qz-bucket'), function (b) { var r = b.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) found = b; });
        return found;
      };
      var ghost = null;
      var endDrag = function () { if (ghost) ghost.remove(); ghost = null; if (drag) drag.it.style.opacity = ''; drag = null; over = -1; [].forEach.call(wrap.querySelectorAll('.qz-bucket'), function (b) { b.classList.remove('on', 'is-on'); }); };
      B.on(wrap, 'pointerdown', function (e) {
        var it = e.target.closest('.qz-item'); if (!it || it.classList.contains('ok') || e.button !== 0) return;
        e.preventDefault();
        var r = it.getBoundingClientRect();
        drag = { it: it, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, w: r.width };
      });
      B.on(document, 'pointermove', function (e) {
        if (!drag) return;
        if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 5) return;
        if (!drag.moved) {
          drag.moved = true; sel(drag.it);
          ghost = drag.it.cloneNode(true); ghost.removeAttribute('data-k'); ghost.classList.add('ck-drag');
          ghost.style.cssText = 'position:fixed;z-index:60;pointer-events:none;margin:0;width:' + drag.w + 'px';
          wrap.appendChild(ghost); drag.it.style.opacity = '.35';
        }
        ghost.style.left = (e.clientX - drag.dx) + 'px'; ghost.style.top = (e.clientY - drag.dy) + 'px';
        var b = bucketAt(e.clientX, e.clientY); over = b ? +b.dataset.b : -1;
        [].forEach.call(wrap.querySelectorAll('.qz-bucket'), function (x) { x.classList.toggle('on', x === b); x.classList.toggle('is-on', x === b); });
      });
      B.on(document, 'pointerup', function (e) {
        if (!drag) return;
        var d = drag, b = bucketAt(e.clientX, e.clientY); endDrag();
        if (d.moved) { if (b) put(d.it, b); else sel(null); return; }
        sel(d.it);
        if (p.dragOnly) ctx.hint('要用拖曳：在它上面按住左鍵不放，移到框框上再放開。');
      });
      B.on(document, 'pointercancel', endDrag);
      B.on(wrap, 'click', function (e) { var bk = e.target.closest('.qz-bucket'); if (bk && pick && !p.dragOnly && !e.target.closest('.qz-item:not(.ok)')) put(pick, bk); });   // 框框裡已放好的卡片也算點框框
      B.on(wrap, 'keydown', function (e) { var it = e.target.closest('.qz-item'); if (it && !p.dragOnly && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel(it); } });
      return {
        destroy: B.destroy,
        state: function () { return T.state({ placed: placed, dragging: drag && drag.moved ? +drag.it.dataset.k : -1, over: over, picked: pick ? +pick.dataset.k : -1 }); },
        put: function (k) { var it = wrap.querySelector('.qz-item[data-k="' + k + '"]'); if (it && !placed[k]) put(it, wrap.querySelector('.qz-bucket[data-b="' + p.items[k].b + '"]')); },
        pick: function (k) { sel(wrap.querySelector('.qz-item[data-k="' + k + '"]')); }
      };
    }
    var Qs = p.questions, i = 0;
    var T2 = tasks(el, Qs.map(function (q) { return q.q; }), ctx);
    el.querySelector('.ck-tasks').hidden = true;
    el.appendChild(wrap);
    function show() {
      if (i >= Qs.length) { ctx.hint(''); ctx.pass(); return; }
      var q = Qs[i];
      wrap.innerHTML = '<div class="task now is-now"><span class="dot">' + (i + 1) + '</span><span>' + q.q + '</span></div><div class="qz-opts">' + q.options.map(function (o, k) { return '<button type="button" class="qz-opt" data-k="' + k + '">' + o + '</button>'; }).join('') + '</div>';
    }
    var lock = false;
    B.on(wrap, 'click', function (e) {
      var b = e.target.closest('.qz-opt'); if (!b || lock) return;
      var q = Qs[i];
      if (+b.dataset.k !== q.answer) { b.classList.add('no', 'is-bad'); ctx.miss(q.wrong || '再想想看。'); return; }
      lock = true;
      ctx.hint(help && q.why ? '答對了！' + q.why : ''); i++; T2.next(); B.later(function () { lock = false; show(); }, help && q.why ? 1400 : 300);
    });
    show();
    return { destroy: B.destroy, state: function () { return T2.state(); } };
  };

  /* ---------- reload：網頁卡住了 → 按 F5 ---------- */
  C.reload = function (el, p, ctx) {
    var B = bag(), key = 'sq-reload-' + ctx.mode, t0 = 0;
    try { t0 = +sessionStorage.getItem(key) || 0; } catch (e) { /* 忽略 */ }
    var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    var T = tasks(el, [p.say || '這個網頁卡住了，一直轉圈圈。按重新整理讓它重新載入'], ctx);
    var st = { destroy: B.destroy, state: function () { return T.state(); } };
    // @show F
    if (t0 && Date.now() - t0 < 10 * 60 * 1000 && nav.type === 'reload') {
      try { sessionStorage.removeItem(key); } catch (e) { /* 忽略 */ }
      el.insertAdjacentHTML('beforeend', '<div class="passage ck-center"><b>重新整理成功，網頁正常了！</b></div>');
      B.later(function () { T.next(); ctx.pass(); }, 400);
      return st;
    }
    // @end
    try { sessionStorage.setItem(key, String(Date.now())); } catch (e) { /* 忽略 */ }
    el.insertAdjacentHTML('beforeend', '<div class="fb"><div class="fb-tabs"><span class="fb-tab">' + esc(p.tab || '載入中…') + '</span></div><div class="fb-url">' + esc(p.url || 'school.example.tw') + '</div><div class="fb-page ck-loading"><div class="spin"></div><p>載入中，請稍候……</p></div></div>');
    // 離開關卡或換模式時把記號清掉；重新整理（pagehide）時要留著
    var leaving = false;
    B.on(window, 'pagehide', function () { leaving = true; });
    B.add(function () { if (!leaving) { try { sessionStorage.removeItem(key); } catch (e) { /* 忽略 */ } } });
    return st;
  };

  /* ---------- zoom：網頁縮放（放大再用 Ctrl+0 還原） ---------- */
  C.zoom = function (el, p, ctx) {
    var B = bag(), base = window.devicePixelRatio, k0 = false, ctrl = false;
    var T = tasks(el, ['把網頁<b>放大</b>：按住 <kbd>Ctrl</kbd>，滑鼠滾輪往上轉', '按 <kbd>Ctrl</kbd>＋數字 <kbd>0</kbd> 變回原本大小'], ctx);
    el.insertAdjacentHTML('beforeend', '<div class="passage ck-small">這段字很小很小。看不清楚的時候，可以把網頁放大。放大之後記得變回原本大小，不然畫面會跑掉。</div>');
    function check() {
      var r = window.devicePixelRatio / base;
      if (T.cur === 0 && r >= (p.bigger || 1.2)) { T.next(); return; }
      if (T.cur === 1 && Math.abs(r - 1) < 0.02) {
        if (!k0) { ctx.miss('大小回來了，但這一關要練 Ctrl＋0。再放大一次，然後按 Ctrl＋0。'); T.cur = 0; T.paint(); return; }
        T.next(); ctx.hint(''); ctx.pass();
      }
    }
    B.on(document, 'keydown', function (e) {
      if (e.key === 'Control' || e.key === 'Meta') ctrl = true;
      if ((e.ctrlKey || e.metaKey) && (e.key === '0' || e.code === 'Digit0' || e.code === 'Numpad0')) { k0 = true; B.later(function () { k0 = false; }, 2500); B.later(check, 300); }
    });
    B.on(document, 'keyup', function (e) { if (e.key === 'Control' || e.key === 'Meta') ctrl = false; });
    B.on(window, 'blur', function () { ctrl = false; });
    B.on(window, 'resize', check);
    return { destroy: B.destroy, state: function () { return T.state({ ctrl: ctrl, ratio: window.devicePixelRatio / base }); } };
  };

  /* ---------- findWord：用 Ctrl+F 找字，回答出現幾次 ---------- */
  C.findWord = function (el, p, ctx) {
    var B = bag(), usedF = false, n = p.passage.split(p.word).length - 1;
    var T = tasks(el, ['按 <kbd>Ctrl</kbd>＋<kbd>F</kbd>，在搜尋框打「<b>' + kqw(p.word) + '</b>」', '看搜尋框旁邊的數字，回答下面的問題'], ctx);
    el.insertAdjacentHTML('beforeend', '<div class="passage ck-long">' + p.passage.split('\n').map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
      '<label class="lbl ck-ask">「' + kqw(p.word) + '」在文章裡出現幾次？<input class="field ck-num" data-ck="n" inputmode="numeric" maxlength="3" autocomplete="off"></label>');
    var inp = el.querySelector('[data-ck=n]'), tm = null;
    B.on(document, 'keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { usedF = true; if (T.cur === 0) T.next(); } });
    B.on(inp, 'input', function () {
      var v = inp.value.replace(/\D/g, ''); if (v !== inp.value) inp.value = v;
      clearTimeout(tm); if (!v) return;
      tm = B.later(function () {
        if (!usedF) { ctx.miss('先按 Ctrl＋F 讓電腦幫你找，不要用眼睛一個一個數。'); inp.value = ''; return; }
        if (+v !== n) { ctx.miss('不對喔，再看一次搜尋框旁邊斜線後面的數字。'); inp.value = ''; return; }
        while (T.cur < 2) T.next(); inp.readOnly = true; ctx.hint(''); ctx.pass();
      }, 700);
    });
    return { destroy: B.destroy, state: function () { return T.state({ usedF: usedF }); } };
  };
})();
