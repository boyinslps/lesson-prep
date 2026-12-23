/* ============================================================
   電腦快手｜關卡頁：1 學　2 練　3 過關
   學：自動示範（apply）。練：逐步引導（done）。過關：只有任務。
   ============================================================ */
(function () {
  'use strict';
  // 左欄只放短句；完整指令只在操作區上方出現一次
  var SHORT = [
    [/再點一下/, '放進框框'], [/搜尋框打/, '打要找的字'], [/看斜線|斜線後面/, '看總共幾個'], [/是「中」就/, '換成英文'], [/是「英」就/, '換回中文'], [/最上面的網址列/, '點網址列'], [/先看錯/, '錯的示範'], [/沒有 F5/, '或按按鈕'], [/^看一下/, '看一看'], [/只接受必要/, '選必要的'],
    [/Ctrl.*Shift.*按 ?T/, '救回分頁'], [/Ctrl.*Shift.*按 ?V/, '只貼文字'],
    [/Ctrl.*點藍色|Ctrl.*再點.*連結/, '開新分頁'], [/復原/, '復原'],
    [/Ctrl.*按 ?A\b/, '全部選取'], [/Ctrl.*按 ?C\b/, '複製'], [/Ctrl.*按 ?X\b/, '剪下'], [/Ctrl.*按 ?V\b/, '貼上'],
    [/Ctrl.*按 ?Z\b/, '復原'], [/Ctrl.*按 ?Y\b/, '取消復原'], [/Ctrl.*按 ?W\b|分頁.*「×」/, '關掉分頁'], [/Ctrl.*按 ?F\b/, '打開搜尋'],
    [/Ctrl.*數字 ?0/, '變回原本大小'], [/Ctrl.*不放/, '按住 Ctrl'], [/滾輪/, '轉滾輪'],
    [/^按一下 Shift.*英/, '換成英文'], [/^按一下 Shift.*中/, '換回中文'], [/按住 Shift.*H/, '打大寫 H'],
    [/F5/, '重新整理'], [/按 Delete/, '刪掉'], [/按 Enter/, '按 Enter'],
    [/按住左鍵/, '按住左鍵'], [/拖到|往右拖/, '拖過去'], [/^放開/, '放開左鍵'], [/快速按兩下/, '按兩下'], [/按右鍵/, '按右鍵'],
    [/在新分頁複製/, '複製網址'], [/回「.*」分頁|點回/, '回到這一頁'], [/點.*分頁/, '切到分頁'], [/網址列/, '點網址列'],
    [/打字的框框|文字框|下面的框框|」的框框$|灰色|「密碼」|「網址」/, '點框框'],
    [/接著打|打數字|注音|打上|打總共|幾個/, '打字'], [/搜尋框/, '找字'],
    [/^點一下/, '點選'],
    [/下載.*按鈕/, '下載'], [/檔案總管/, '開檔案總管'], [/左邊的「下載」/, '進下載資料夾'], [/重新命名/, '重新命名'],
    [/另存圖片/, '另存圖片'], [/「×」/, '按叉叉'], [/關閉|封鎖|不用了/, '關掉視窗']
  ];
  function shortOf(say) {
    var t = String(say).replace(/<[^>]+>/g, '');
    var m = /^把「(.+?)」(放進|拖到)/.exec(t);
    if (m) return '放好 ' + m[1];
    for (var i = 0; i < SHORT.length; i++) if (SHORT[i][0].test(t)) return SHORT[i][1];
    return t;
  }

  function start() {
    var KQ = window.KQ, LV = window.SITE && window.SITE.level, host = document.getElementById('lv');
    if (!KQ || !LV || !host) return;
    var Ghost = window.Ghost, Guide = window.Guide, esc = KQ.esc, Sh = window.Shell;
    var MODES = [['learn', '學'], ['practice', '練'], ['pass', '過關']];
    var icon = function (n) { return '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
    var $ = function (s) { return host.querySelector(s); };

    host.setAttribute('data-cat', LV.category);
    var L = LV.learn || {};
    host.innerHTML =
      '<div class="lv-head"><a class="lv-back" href="' + KQ.root + '">' + icon('back') + '回到學習</a>' +
      '<h1 class="lv-title">' + esc(Sh.title(LV)) + '</h1>' +
      '<nav class="seg" role="tablist">' + MODES.map(function (m, i) { return '<button type="button" class="seg-btn" role="tab" data-mode="' + m[0] + '"><b>' + (i + 1) + '</b>' + m[1] + '</button>'; }).join('') + '</nav></div>' +
      '<div class="lv-body"><aside class="side"><ol class="steps" id="kqSteps"></ol>' +
      '<div id="kqExtra">' + ((L.tips || []).length ? '<details class="video kq-tips"><summary>小提醒</summary><ul class="tips">' + L.tips.map(function (t) { return '<li>' + icon('bulb') + '<span>' + t + '</span></li>'; }).join('') + '</ul></details>' : '') +
      (L.video ? '<details class="video"><summary>看影片</summary><video controls playsinline preload="none" src="' + esc(L.video) + '"' + (L.poster ? ' poster="' + esc(L.poster) + '"' : '') + '></video></details>' : '') + '</div></aside>' +
      '<section class="work"><div class="cmd"><span class="cmd-no" id="kqNo"></span><p class="cmd-say" id="kqSay" aria-live="polite"></p></div>' +
      '<div class="stage" id="kqStage"><div class="stage-in" id="kqIn"></div><div class="kq-block" id="kqBlock" hidden></div><div class="stage-over" id="kqOver" hidden></div></div>' +
      '<div class="feedback" id="kqFb" role="status"></div>' +
      '<div class="player" id="kqPlayer" hidden>' +
      '<button type="button" class="btn btn-sm" data-p="prev">' + icon('prev') + '上一步</button>' +
      '<button type="button" class="btn btn-sm" data-p="pause" id="kqPause"></button>' +
      '<button type="button" class="btn btn-sm" data-p="next">' + icon('next') + '下一步</button>' +
      '<button type="button" class="btn btn-sm" data-p="replay">' + icon('replay') + '重播</button>' +
      '<span class="player-bar"><i id="kqBar"></i></span><span class="player-count" id="kqCount"></span></div>' +
      '<div class="actions" id="kqActs" hidden>' +
      '<button type="button" class="btn btn-sm" id="kqHide"></button>' +
      '<button type="button" class="btn btn-sm" id="kqRetry">' + icon('replay') + '重來</button>' +
      '<span class="spacer"></span>' +
      '<button type="button" class="btn btn-primary" id="kqGo" hidden>前往闖關</button></div></section></div>';

    var stage = $('#kqStage'), stageIn = $('#kqIn'), over = $('#kqOver'), fb = $('#kqFb');

    /* ---------- 全寬版面（level.json 的 wide）：學和練時模擬畫面 1:1 填滿，上面一條提示列、下面一條狀態列 ---------- */
    var wideBar = null, wideFoot = null, moved = [];
    function setWide(on) {
      if (!!wideBar === on) return;
      document.body.classList.toggle('kq-wide', on);
      if (!on) {
        moved.reverse().forEach(function (m) { m.parent.insertBefore(m.node, m.next); });
        moved = []; wideBar.remove(); wideFoot.remove(); wideBar = wideFoot = null;
        return;
      }
      wideBar = document.createElement('div'); wideBar.className = 'kq-bar';
      wideFoot = document.createElement('div'); wideFoot.className = 'kq-foot';
      function move(box, node) { moved.push({ node: node, parent: node.parentNode, next: node.nextSibling }); box.appendChild(node); }
      [$('.cmd'), over, $('#kqPlayer'), $('#kqActs'), $('.seg'), $('.lv-back')].forEach(function (n) { move(wideBar, n); });
      move(wideFoot, fb);
      if (LV.credits) {
        var a = document.createElement('a');
        a.className = 'kq-credits'; a.href = KQ.root + LV.credits; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '照片出處';
        wideFoot.appendChild(a);
      }
      host.insertBefore(wideBar, host.firstChild); host.appendChild(wideFoot);
    }
    var ghost = new Ghost(stage);
    var mouse = { down: false, x: 0, y: 0 };
    var S = { mode: '', handle: null, steps: [], idx: -1, run: 0, finished: false, gen: 0 };
    var hideGhost = false;
    try { hideGhost = localStorage.getItem('kq_ghost_off') === '1'; } catch (e) { /* 忽略 */ }

    document.addEventListener('pointerdown', function (e) { if (e.button === 0) { mouse.down = true; mouse.x = e.clientX; mouse.y = e.clientY; if (S.mode === 'practice' && stage.contains(e.target)) ghost.setBusy(true); } }, true);
    function up() { mouse.down = false; ghost.setBusy(false); }
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    document.addEventListener('dragend', up, true);
    // 「學」的時候不能動操作區（示範自己送出的事件不擋）
    ['keydown', 'keypress', 'beforeinput', 'paste', 'cut'].forEach(function (n) {
      document.addEventListener(n, function (e) { if (S.mode === 'learn' && e.isTrusted && stageIn.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } }, true);
    });

    /* ---------- 回饋 ---------- */
    var fbKind = '';
    function feedback(kind, html) {
      fbKind = html ? kind : '';
      fb.className = 'feedback' + (html ? ' is-' + kind : '');
      fb.innerHTML = html ? icon(kind === 'ok' ? 'check' : kind === 'bad' ? 'warn' : 'bulb') + '<p>' + html + '</p>' : '';
    }
    var lastMiss = 0;
    // 補充說明只在輪到那一步時，以一句話出現在操作區下緣
    function showWhy() {
      var s = S.mode === 'practice' ? S.steps[S.idx] : null;
      feedback(s && s.why ? 'info' : '', (s && s.why) || '');
    }

    /* ---------- 掛載 ---------- */
    // 「學」可以換一套詞（learn.swap），示範和練習才不是同一題
    function params(mode) {
      var t = JSON.stringify((mode === 'pass' ? LV.challenge : LV.practice).params || {});
      var swap = mode === 'learn' && LV.learn && LV.learn.swap;
      Object.keys(swap || {}).forEach(function (k) { t = t.split(k).join(swap[k]); });
      return JSON.parse(t);
    }
    function checkerName(mode) { return (mode === 'pass' ? LV.challenge : LV.practice).checker; }

    function teardown() {
      S.gen++; S.run++;
      ghost.stop();
      if (S.handle && S.handle.destroy) { try { S.handle.destroy(); } catch (e) { console.error(e); } }
      S.handle = null; S.steps = []; S.idx = -1; S.finished = false;
      if (window.KQKB) window.KQKB.hide();
      stageIn.innerHTML = ''; stageIn.scrollTop = 0;
      var s = window.getSelection(); if (s) s.removeAllRanges();
      if (document.activeElement && stage.contains(document.activeElement)) document.activeElement.blur();
      over.hidden = true; over.innerHTML = '';
      feedback('', '');
    }

    function mount(mode) {
      teardown();
      var gen = S.gen, name = checkerName(mode), p = params(mode);
      var api = { mode: mode, el: stageIn, mouse: mouse, handle: null, ghost: ghost, state: function () { return S.handle ? S.handle.state() : { cur: 0, total: 0, tasks: [] }; } };
      var ctx = {
        mode: mode,
        hint: function (t) { if (gen !== S.gen || mode === 'learn') return; if (t) feedback('info', t); else showWhy(); },
        miss: function (t) { if (gen !== S.gen || mode === 'learn') return; lastMiss = Date.now(); feedback('bad', t); },
        pass: function () { if (gen !== S.gen || mode === 'learn') return; finish(mode); },
        split: function () { if (gen !== S.gen) return; if (mode === 'pass') feedback('ok', '這一項做對了！'); }
      };
      if (mode === 'learn' && Guide.learn && Guide.learn[name]) {
        S.steps = Guide.learn[name](stageIn, p, api);
      } else {
        var make = window.Checkers[name];
        if (!make) { stageIn.innerHTML = '<p>這一關暫時不能玩（找不到 ' + esc(name) + '）。</p>'; return; }
        S.handle = make(stageIn, p, ctx);
        api.handle = S.handle;
        if (mode !== 'pass' && Guide.steps[name]) S.steps = Guide.steps[name](stageIn, p, api).filter(function (s) { return mode === 'learn' ? !s.practiceOnly && !s.fallback : !s.learnOnly; });   // 示範不演補救步驟
      }
      stage.classList.toggle('is-pass', mode === 'pass');
      mountAids(mode);
    }

    /* ---------- 範例圖與模擬鍵盤（規格 §2.4） ---------- */
    var refBox = null;
    // 哪一步要看畫面外的東西：步驟自己寫的 ref 優先
    function refOf(s) {
      if (s.ref) return [].concat(s.ref);
      var t = String(s.say) + (s.why || ''), c = LV.code;
      if (c === 'E4') return ['zoom'];
      if (c === 'E5') return /搜尋框|斜線|<kbd>F<\/kbd>/.test(t) ? ['find'] : [];
      if (c === 'F3') return ['reload'];
      if (c === 'B4' || c === 'E1' || c === 'E2') {
        if (/網址列|<kbd>C<\/kbd>/.test(t)) return ['address'];
        if (/×|<kbd>W<\/kbd>/.test(t)) return ['tab-close'];
        if (/分頁|連結|<kbd>T<\/kbd>/.test(t)) return ['tabs'];
      }
      return [];
    }
    function paintRefs(names, say) {
      if (document.body.classList.contains('kq-wide')) names = [];   // 全寬模擬畫面本身就看得到
      var focus = /「電腦快手」分頁/.test(say || '') ? 'main' : '';
      var sig = names.join() + focus;
      if (!refBox || refBox.getAttribute('data-refs') === sig) return;
      refBox.setAttribute('data-refs', sig);
      var ALT = { 'ime-zh': '螢幕右下角顯示「中」', 'ime-en': '螢幕右下角顯示「英」', 'ime-pick': '打注音時的選字窗', address: '瀏覽器最上面的網址列', tabs: '瀏覽器最上面的分頁', 'tab-close': '分頁上的叉叉', reload: '左上角的重新整理按鈕', zoom: '網頁放大縮小', find: '右上角的搜尋框', f5: '鍵盤最上排的 F5' };
      refBox.innerHTML = '';
      names.forEach(function (n) {
        // 螢幕上的東西用模擬畫面畫；鍵盤（f5）是實體的，用原本的圖
        var card = window.KQRef && window.KQRef.card(n, { focus: focus });
        if (card) return refBox.appendChild(card);
        refBox.insertAdjacentHTML('beforeend', '<img src="' + KQ.root + 'assets/refs/' + n + '.svg" alt="範例圖：' + (ALT[n] || n) + '" width="480" height="200">');
      });
    }
    // 快捷鍵步驟要亮的鍵：指令裡的 <kbd>（只按 Enter 的不算快捷鍵）；滾輪那步亮 Ctrl
    function combo(s) {
      if (!s || S.mode === 'pass') return [];
      var list = (String(s.say).match(/<kbd>[^<]+<\/kbd>/g) || []).map(function (x) { return x.slice(5, -6); });
      if (/滾輪/.test(s.say) && list.indexOf('Ctrl') < 0) list.unshift('Ctrl');
      return list.join() === 'Enter' ? [] : list;
    }
    var kbAt = 'side';
    function mountAids(mode) {
      window.KQKB.reset();
      var passRef = [].concat((LV.challenge && LV.challenge.ref) || []);
      if (!refBox) { refBox = document.createElement('div'); refBox.className = 'kq-refs'; }
      refBox.removeAttribute('data-refs'); refBox.innerHTML = '';
      stage.appendChild(refBox);
      stage.classList.toggle('has-ref', checkerName(mode) !== 'sim' && !!passRef.length);
      // 這個模式裡有快捷鍵步驟：先把鍵盤的位置留好，出現和收起時版面不跳
      kbAt = (LV.practice.params || {}).keyboard || 'side';
      var use = mode !== 'pass' && S.steps.some(function (s) { return combo(s).length; });
      stage.classList.toggle('kb-side', use && kbAt === 'side');
      stage.classList.toggle('kb-bottom', use && kbAt === 'bottom');
      if (mode === 'pass') paintRefs(passRef);
    }
    function aids(s) {
      paintRefs(s ? refOf(s) : [], s && String(s.say));
      var keys = combo(s);
      if (keys.length) window.KQKB.show(stage, kbAt, keys); else window.KQKB.hide();
    }

    /* ---------- 側欄與指令 ---------- */
    function setCmd(no, html) {
      $('#kqNo').textContent = no;
      var say = $('#kqSay');
      if (say.getAttribute('data-h') === html) return;
      say.setAttribute('data-h', html); say.innerHTML = html;
    }
    // 操作區上方的步驟號碼要和左欄一致（沒出現的補救步驟不算號）
    function noOf(list, i) { var n = 0; for (var k = 0; k <= i; k++) if (!list[k].fallback || k === i) n++; return n; }
    function renderSide(list, now, clickable) {
      var box = $('#kqSteps');
      var no = 0, el = null;
      box.innerHTML = list.map(function (s, i) {
        var done = i < now, cur = i === now;
        if (s.fallback && !cur) return '';   // 補救步驟：走偏了才出現
        no++;
        return '<li class="step' + (done ? ' is-done' : cur ? ' is-now' : '') + '"><button type="button" class="step-btn" data-i="' + i + '"' + (clickable ? '' : ' disabled') + '><span class="step-no">' + (done ? icon('check') : no) + '</span><span class="step-say">' + esc(s.short || shortOf(s.say)) + '</span></button></li>';
      }).join('');
      el = box.querySelector('.step.is-now');
      if (el) {
        var side = box.parentNode, a = el.getBoundingClientRect(), b = side.getBoundingClientRect();
        if (a.bottom > b.bottom || a.top < b.top) side.scrollTop += a.top - b.top - b.height / 3;
      }
    }

    /* ---------- 練：找出目前步驟，示範手一直示範 ---------- */
    function currentIndex() {
      var st = S.handle ? S.handle.state() : {};
      if (S.finished || st.done) return S.steps.length;
      for (var i = 0; i < S.steps.length; i++) if (!S.steps[i].done()) return i;
      return S.steps.length;
    }
    var pending = null;
    function tick() {
      if (S.mode === 'pass') { paintTasks(); return; }
      if (S.mode !== 'practice' || !S.steps.length) return;
      if (S.handle && S.handle.ready && !S.handle.ready()) return;
      var i = currentIndex();
      if (i === S.idx) { pending = null; return; }
      // 往回退要等兩次都一樣，避免動作中間的一瞬間閃回去
      if (i < S.idx && (!pending || pending.i !== i || Date.now() - pending.t < 280)) { if (!pending || pending.i !== i) pending = { i: i, t: Date.now() }; return; }
      pending = null;
      setStep(i);
    }
    function setStep(i) {
      var prev = S.idx; S.idx = i;
      var s = S.steps[i];
      if (s && s.enter) s.enter();
      renderSide(S.steps, i, false);
      aids(s);
      if (!s) { S.run++; ghost.stop(); if (!S.finished) setCmd('', '快好了……'); return; }
      setCmd(noOf(S.steps, i), s.say);
      if (prev >= 0 && i < prev) {
        var from = S.steps[prev];
        if (Date.now() - lastMiss > 1500) feedback('bad', (from && from.back) || '退回這一步，照著手再做一次。');
      } else if ((fbKind !== 'bad' || Date.now() - lastMiss > 400)) showWhy();
      loopGhost(s);
    }
    function loopGhost(s) {
      var token = ++S.run;
      ghost.stop();
      if (hideGhost) return;
      (function once() {
        if (token !== S.run) return;
        ghost.stop();
        if (document.hidden) { setTimeout(once, 600); return; }
        Promise.resolve(s.ghost(ghost)).then(function () { return ghost.wait(900); }).then(once).catch(function (e) { if (e !== Ghost.CANCEL) console.error(e); });
      })();
    }
    function paintHide() {
      var b = $('#kqHide');
      b.innerHTML = icon(hideGhost ? 'eye' : 'eye-off') + (hideGhost ? '顯示示範' : '隱藏示範');
    }

    /* ---------- 過關模式：只有任務 ---------- */
    var taskSig = '';
    function paintTasks() {
      if (!S.handle) return;
      var st = S.handle.state(), tasks = st.tasks || [];
      var sig = st.cur + '/' + tasks.length + (S.finished ? 'f' : '');
      if (sig === taskSig) return;
      taskSig = sig;
      var choice = checkerName('pass') === 'quiz', drag = choice && params('pass').kind === 'bucket';
      var list = drag ? [{ say: '把每一個拖到對的框框裡', short: '全部放好' }] : tasks.map(function (t, k) { return { say: t, short: (params('pass').splitNames || [])[k] || '第 ' + (k + 1) + (choice ? ' 題' : ' 項') }; });
      var cur = drag ? (st.done ? 1 : 0) : Math.min(st.cur, list.length);
      renderSide(list, S.finished ? list.length : cur, false);
      if (S.finished || cur >= list.length) setCmd('', esc(LV.learned || '這一關完成了'));
      else setCmd(drag ? '' : cur + 1, list[cur].say);
    }

    /* ---------- 完成 ---------- */
    var practiced = false;
    function finish(mode) {
      if (S.finished) return;
      S.finished = true;
      if (mode === 'practice') {
        practiced = true;
        S.run++; ghost.stop();
        S.idx = S.steps.length; renderSide(S.steps, S.idx, false);
        window.KQKB.hide();
        setCmd('', '做完了！換你過關');
        feedback('', '');
        $('#kqGo').hidden = false; $('#kqHide').hidden = true;
        $('[data-mode=practice]').classList.add('is-done');
        $('#kqGo').focus({ preventScroll: true });
        return;
      }
      taskSig = ''; paintTasks(); feedback('', '');
      var code = LV.code, gen = S.gen;
      KQ.pass(code).then(function (r) { if (gen === S.gen) showDone(r || {}); });
    }
    // 這一類過了幾關、還差幾關拿徽章
    function progressLine(r, cat) {
      if (r.guest || r.badge || !KQ.inCat) return '';
      var all = KQ.inCat(LV.category), n = all.filter(function (l) { return KQ.passed(l.code); }).length;
      if (!all.length || n >= all.length) return '';
      return '<p class="done-count"><b>' + esc(Sh.short(cat) || LV.category) + ' ' + n + '／' + all.length + '</b>，再過 ' + (all.length - n) + ' 關拿徽章</p>';
    }
    function showDone(r) {
      var cat = KQ.config.categories.filter(function (c) { return c.id === (r.badge || LV.category); })[0] || {};
      var next = KQ.next ? KQ.next() : null;   // 和主畫面建議的同一關
      var box = document.createElement('div');
      box.className = 'overlay'; box.id = 'kqDone';
      box.innerHTML = '<div class="done-box done" role="dialog" aria-modal="true" data-cat="' + esc(LV.category) + '">' +
        '<span class="done-mark">' + icon('check') + '</span><h2>過關了！</h2>' +
        '<p class="done-learned">你學會了：' + esc(LV.learned || LV.title) + '</p>' +
        progressLine(r, cat) +
        (r.badge ? '<div class="award"><svg class="badge is-new" viewBox="0 0 96 96"><use href="#b-' + esc(r.badge) + '"/></svg><div><b>得到徽章：' + esc(Sh.short(cat) || r.badge) + '</b><p>這一類全部過關了。</p></div></div>' : '') +
        (r.cert ? '<div class="award"><svg class="ico award-ico"><use href="#i-award"/></svg><div><b>得到證書</b></div></div>' : '') +
        (r.guest ? '<p class="msg is-info">你現在是訪客，紀錄沒有保存。</p>' : '') +
        (LV.credits ? '<p><a href="' + KQ.root + LV.credits + '" target="_blank" rel="noopener">練習照片的出處</a></p>' : '') +
        '<div class="done-actions">' +
        (next && next.code !== LV.code ? '<a class="btn btn-primary btn-lg" href="' + KQ.root + next.code + '/">下一關：' + esc(Sh.title(next)) + '</a>' : r.guest ? '' : '<a class="btn btn-primary btn-lg" href="' + KQ.root + 'me/">去看證書</a>') +
        (LV.race === false || r.guest ? '' : '<a class="btn btn-lg" href="' + KQ.root + 'race/?c=' + LV.code + '">' + icon('clock') + '挑戰速度</a>') +
        '</div><a class="btn ' + (r.guest && !(next && next.code !== LV.code) ? 'btn-primary btn-lg' : 'btn-quiet') + '" href="' + KQ.root + '">回到學習</a></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) box.remove(); });
      var a = box.querySelector('.btn-primary'); if (a) a.focus({ preventScroll: true });
      // 剛跳出來的 0.8 秒不收 Enter 和空白鍵，打字打順了才不會直接跳走
      var shown = Date.now();
      var hold = function (e) { if ((e.key === 'Enter' || e.key === ' ') && Date.now() - shown < 800) { e.preventDefault(); e.stopPropagation(); } };
      ['keydown', 'keyup'].forEach(function (n) { document.addEventListener(n, hold, true); setTimeout(function () { document.removeEventListener(n, hold, true); }, 900); });
    }

    /* ---------- 學：自動播放 ---------- */
    var P = { pos: 0, applied: 0, playing: true };
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function paintPlayer() {
      var n = S.steps.length, i = Math.min(P.pos, n - 1);
      $('#kqPause').innerHTML = icon(P.playing ? 'pause' : 'play') + (P.playing ? '暫停' : '播放');
      $('#kqBar').style.width = (n ? (Math.min(P.pos + 1, n) / n * 100) : 0) + '%';
      $('#kqCount').textContent = (i + 1) + '／' + n;
      $('[data-p=prev]').disabled = P.pos <= 0;
    }
    async function play(pos) {
      var token = ++S.run;
      ghost.stop(); over.hidden = true;
      var alive = function () { return token === S.run && S.mode === 'learn'; };
      if (pos < P.applied) { mount('learn'); token = ++S.run; P.applied = 0; }
      P.pos = pos; paintPlayer();
      if (S.handle && S.handle.ready) { setCmd('', '示範準備中……'); while (!S.handle.ready()) { await wait(150); if (!alive()) return; } }
      // 先把前面的步驟直接做完
      while (P.applied < pos && P.applied < S.steps.length) {
        var j = P.applied; P.applied++;
        setCmd(noOf(S.steps, j), S.steps[j].say);
        if (S.steps[j].enter) S.steps[j].enter();
        await S.steps[j].apply(true);
        if (!alive()) return;
      }
      for (var i = pos; i < S.steps.length; i++) {
        var s = S.steps[i];
        P.pos = i; paintPlayer();
        renderSide(S.steps, i, true);
        aids(s);
        setCmd(noOf(S.steps, i), s.say);
        feedback(s.why ? 'info' : '', s.why || '');
        if (s.enter) s.enter();
        do {
          ghost.stop(); if (!alive()) return;
          try { await wait(350); if (!alive()) return; await s.ghost(ghost); await ghost.wait(P.playing ? 150 : 1200); }
          catch (e) { if (e !== Ghost.CANCEL) console.error(e); return; }
          if (!alive()) return;
        } while (!P.playing);
        ghost.clear();
        P.applied = i + 1;
        try { await s.apply(); } catch (e) { console.error(e); }
        if (!alive()) return;
        await wait(1500);
        if (!alive()) return;
        if (!P.playing) { P.playing = true; return play(i + 1); }
      }
      P.pos = S.steps.length; paintPlayer();
      renderSide(S.steps, S.steps.length, true);
      window.KQKB.hide();
      ghost.clear(); feedback('', '');
      setCmd('', '');
      over.innerHTML = '<div class="stage-over-box"><h2>看完了！</h2><button type="button" class="btn btn-primary btn-lg" data-go="practice">換你練習</button><p><button type="button" class="btn btn-quiet" data-go="replay">再看一次</button></p></div>';
      over.hidden = false;
    }
    function playerAction(a) {
      var n = S.steps.length;
      if (a === 'replay') { P.playing = true; P.applied = 1e9; return play(0); }
      if (a === 'pause') {
        P.playing = !P.playing; paintPlayer();
        if (P.pos >= n) { if (P.playing) { P.applied = 1e9; play(0); } return; }
        // 繼續播放：已經做出結果的步驟就接下一步
        if (P.playing) play(P.applied > P.pos ? P.applied : P.pos);
        return;
      }
      if (a === 'prev') return play(Math.max(0, Math.min(P.pos, n) - 1));
      if (a === 'next') return play(Math.min(n, P.pos + 1));
    }

    /* ---------- 換模式 ---------- */
    function setMode(mode) {
      var again = !!S.mode && S.mode !== mode;
      var box = document.getElementById('kqDone'); if (box) box.remove();
      S.mode = mode; taskSig = ''; pending = null;
      ghost.setHidden(false); ghost.setBusy(false);
      // wide: true＝學和練；陣列＝只有列出的模式（分頁那幾關只有「學」是模擬畫面）
      var wide = Array.isArray(LV.wide) ? LV.wide.indexOf(mode) >= 0 : !!LV.wide && mode !== 'pass';
      setWide(wide);
      ghost.plain = wide;   // 模擬畫面裡只放箭頭和黃框
      [].forEach.call(host.querySelectorAll('.seg-btn'), function (b) { var on = b.getAttribute('data-mode') === mode; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
      $('#kqPlayer').hidden = mode !== 'learn';
      $('#kqActs').hidden = mode === 'learn';
      $('#kqBlock').hidden = mode !== 'learn';
      $('#kqGo').hidden = true;
      $('#kqHide').hidden = mode !== 'practice';
      $('#kqExtra').hidden = mode === 'pass';
      $('#kqSteps').innerHTML = '';
      host.querySelector('.side').scrollTop = 0;
      var v = host.querySelector('video'); if (v) v.pause();
      try { history.replaceState(null, '', '#' + mode); } catch (e) { /* 忽略 */ }
      mount(mode);
      if (mode === 'learn') { P = { pos: 0, applied: 0, playing: true }; play(0); }
      else if (mode === 'practice') { ghost.setHidden(hideGhost); paintHide(); setCmd('', '準備好了嗎？'); tick(); }
      else { paintTasks(); }
      // 學、練、過關切換：題目用同一套文字聚合出現
      if (again && window.Dissolve) window.Dissolve.reveal($('#kqSay'), { ms: 360 });
    }

    host.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-mode]'))) return setMode(t.getAttribute('data-mode'));
      if ((t = e.target.closest('[data-p]'))) return playerAction(t.getAttribute('data-p'));
      if ((t = e.target.closest('[data-go]'))) return t.getAttribute('data-go') === 'replay' ? playerAction('replay') : setMode(t.getAttribute('data-go'));
      if ((t = e.target.closest('.step-btn')) && S.mode === 'learn') { P.playing = true; return play(+t.getAttribute('data-i')); }
    });
    $('#kqGo').addEventListener('click', function () { setMode('pass'); });
    $('#kqRetry').addEventListener('click', function () { setMode(S.mode); });
    $('#kqHide').addEventListener('click', function () {
      hideGhost = !hideGhost;
      try { localStorage.setItem('kq_ghost_off', hideGhost ? '1' : '0'); } catch (e) { /* 忽略 */ }
      ghost.setHidden(hideGhost); paintHide();
      var s = S.steps[S.idx]; if (s) loopGhost(s);
    });
    window.addEventListener('hashchange', function () { var h = hashMode(); if (h && h !== S.mode) setMode(h); });
    function hashMode() { var h = (location.hash || '').slice(1); if (h === 'challenge') h = 'pass'; return /^(learn|practice|pass)$/.test(h) ? h : ''; }

    KQ.onChange(function () { $('[data-mode=pass]').classList.toggle('is-done', !!KQ.passed(LV.code)); });
    if (window.matchMedia && matchMedia('(pointer: coarse)').matches && innerWidth < 700) KQ.toast('請用電腦操作這一關。');
    setInterval(tick, 120);
    // 給測試腳本看的狀態
    window.KQLevel = { get mode() { return S.mode; }, get idx() { return S.idx; }, get total() { return S.steps.length; }, get pos() { return P.pos; }, get finished() { return S.finished; }, steps: function () { return S.steps.map(function (s) { return s.say; }); }, handle: function () { return S.handle; }, setMode: setMode };
    setMode(hashMode() || 'learn');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else setTimeout(start, 0);
})();
