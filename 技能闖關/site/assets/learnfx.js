/* ============================================================
   電腦快手｜「學」用的迷你瀏覽器演示
   分頁、網址列、重新整理、Ctrl+F 這些在網頁外面的東西，用自己畫的小瀏覽器示範
   （沒有任何商標）。Guide.learn[判定器](el, params, api) → 步驟陣列。
   ============================================================ */
(function () {
  'use strict';
  var Guide = window.Guide = window.Guide || {};
  var learn = Guide.learn = Guide.learn || {};

  var CSS = [
    '.mb{border:2px solid #475569;border-radius:10px;overflow:hidden;background:#fff8ec;color:#1e293b;display:flex;flex-direction:column;min-height:330px;height:100%;position:relative;font-size:20px}',
    '.mb-tabs{display:flex;gap:4px;padding:6px 6px 0;background:#d8d2c4;min-height:42px}',
    '.mb-tab{display:flex;align-items:center;gap:8px;padding:6px 10px 6px 14px;border-radius:8px 8px 0 0;background:#e9e3d5;min-width:170px;max-width:230px;font-size:16px}',
    '.mb-tab.is-on{background:#fff8ec;font-weight:700}',
    '.mb-tab span{flex:1;white-space:nowrap;overflow:hidden}',
    '.mb-x{width:24px;height:24px;border-radius:4px;display:grid;place-items:center;font-style:normal;font-size:18px;line-height:1}',
    '.mb-bar{display:flex;gap:8px;align-items:center;padding:6px 10px;border-bottom:1px solid #cbc3b1}',
    '.mb-btn{width:30px;height:30px;display:grid;place-items:center;border-radius:6px;background:#f1ebdd}',
    '.mb-url{flex:1;background:#f1ebdd;border-radius:6px;padding:4px 12px;font-family:Consolas,monospace;font-size:16px;white-space:nowrap;overflow:hidden}',
    '.mb-url b{background:#2563eb;color:#fff8ec;font-weight:400}',
    '.mb-page{flex:1;padding:16px 22px;overflow:hidden;position:relative;zoom:var(--mbz,1)}',
    '.mb-page p{margin:0 0 10px}',
    '.mb-link{color:#1d4ed8;text-decoration:underline;font-weight:700;display:inline-block}',
    '.mb-input{display:inline-block;min-width:200px;min-height:34px;border:2px solid #64748b;border-radius:6px;padding:2px 10px;background:#fff8ec;vertical-align:middle;word-break:break-all}',
    '.mb-input.is-on{border-color:#2563eb}',
    '.mb-code{font-size:44px;font-weight:900;letter-spacing:10px}',
    '.mb-find{position:absolute;right:14px;top:86px;background:#f1ebdd;border:2px solid #475569;border-radius:8px;padding:8px 12px;display:flex;gap:12px;align-items:center;z-index:2;font-size:16px}',
    '.mb-find i{font-style:normal;min-width:120px;background:#fff8ec;border:1px solid #64748b;border-radius:4px;padding:2px 8px;min-height:28px}',
    '.mb mark{background:#ffd84d;color:#1e293b}',
    '.mb-load{display:grid;place-items:center;height:100%;gap:8px}'
  ].join('');

  function css() {
    if (document.getElementById('mb-style')) return;
    var s = document.createElement('style'); s.id = 'mb-style'; s.textContent = CSS; document.head.appendChild(s);
  }
  function esc(s) { return window.Checkers.util.esc(s); }
  function ok() { return Promise.resolve(); }

  // 迷你瀏覽器：改 S 再呼叫 paint()
  function browser(el, S) {
    css();
    var root = document.createElement('div'); root.className = 'mb'; el.appendChild(root);
    function paint() {
      root.innerHTML =
        '<div class="mb-tabs">' + S.tabs.map(function (t, i) { return '<div class="mb-tab' + (i === S.on ? ' is-on' : '') + '" data-tab="' + t.id + '"><span>' + esc(t.title) + '</span><i class="mb-x" data-x="' + t.id + '">×</i></div>'; }).join('') + '</div>' +
        '<div class="mb-bar"><span class="mb-btn">←</span><span class="mb-btn" data-mb="reload">↻</span><span class="mb-url" data-mb="url">' + (S.urlSel ? '<b>' + esc(S.url) + '</b>' : esc(S.url)) + '</span></div>' +
        (S.find != null ? '<div class="mb-find" data-mb="find"><i>' + (S.find ? window.Checkers.util.kqw(S.find) : '') + '</i><span data-mb="count">' + (S.count || '') + '</span></div>' : '') +
        '<div class="mb-page" style="--mbz:' + (S.zoom || 1) + '">' + S.page(S) + '</div>';
    }
    paint();
    return {
      paint: paint,
      q: function (sel) { return function () { return root.querySelector(sel); }; },
      root: root
    };
  }
  function set(B, S, patch) { return function () { for (var k in patch) S[k] = typeof patch[k] === 'function' ? patch[k]() : patch[k]; B.paint(); return ok(); }; }
  function step(say, why, ghost, apply) { return { say: say, why: why, ghost: ghost, apply: apply || ok, done: function () { return false; } }; }
  function clickOn(t) { return function (g) { g.frame(t); return g.move(t).then(function () { return g.click(); }); }; }
  function ctrlClickOn(t) { return function (g) { g.frame(t); return g.move(t).then(function () { g.keys(['Ctrl'], { near: t, hold: true }); return g.wait(600); }).then(function () { return g.click(); }).then(function () { return g.wait(400); }); }; }
  function keysOn(list, t) { return function (g) { if (t) g.frame(t); return g.keys(list, t ? { near: t } : {}); }; }

  var HOME = { id: 'main', title: '電腦快手' };

  /* ---------- E1 開新分頁與切換 ---------- */
  learn.tabPair = function (el) {
    var S = { tabs: [HOME], on: 0, url: 'kuaishou.example.tw/E1', view: 'main', typed: '' };
    S.page = function (s) {
      if (s.view === 'card') return '<p>密碼是</p><p class="mb-code">4821</p>';
      return '<p><span class="mb-link" data-mb="link">打開密碼小卡</span></p><p>密碼：<span class="mb-input' + (s.focus ? ' is-on' : '') + '" data-mb="code">' + esc(s.typed) + '</span></p>';
    };
    var B = browser(el, S);
    var link = B.q('[data-mb=link]'), card = B.q('[data-tab=card]'), main = B.q('[data-tab=main]'), code = B.q('[data-mb=code]'), x = B.q('[data-x=card]');
    var both = [HOME, { id: 'card', title: '密碼小卡' }];
    return [
      step('按住 <kbd>Ctrl</kbd>，再點藍色的連結', '新的網頁會開在「新分頁」，原本的還在。', ctrlClickOn(link), set(B, S, { tabs: both })),
      step('點上面的「密碼小卡」分頁', '分頁在畫面最上面，一格就是一個網頁。', clickOn(card), set(B, S, { on: 1, view: 'card', url: 'kuaishou.example.tw/card' })),
      step('記住密碼，點回「電腦快手」分頁', '也可以按 Ctrl＋Tab 切換。', clickOn(main), set(B, S, { on: 0, view: 'main', url: 'kuaishou.example.tw/E1' })),
      step('點一下「密碼」的框框', '', clickOn(code), set(B, S, { focus: true })),
      step('打上 4 個數字', '', function (g) { g.frame(code); return g.type('4821', { near: code }); }, set(B, S, { typed: '4821' })),
      step('用不到的分頁，按它的「×」關掉', '也可以按 Ctrl＋W。', clickOn(x), set(B, S, { tabs: [HOME] }))
    ];
  };

  /* ---------- B4 複製網址 ---------- */
  learn.tabUrl = function (el) {
    var URL_ = 'travel.example.tw/alishan';
    var S = { tabs: [HOME], on: 0, url: 'kuaishou.example.tw/B4', view: 'main', typed: '' };
    S.page = function (s) {
      if (s.view === 'web') return '<p><b>阿里山景點介紹</b></p><p>阿里山以日出和雲海聞名。</p>';
      return '<p><span class="mb-link" data-mb="link">打開景點介紹網頁</span></p><p>網址：<span class="mb-input' + (s.focus ? ' is-on' : '') + '" data-mb="box">' + esc(s.typed) + '</span></p>';
    };
    var B = browser(el, S);
    var link = B.q('[data-mb=link]'), web = B.q('[data-tab=web]'), main = B.q('[data-tab=main]'), url = B.q('[data-mb=url]'), box = B.q('[data-mb=box]');
    var both = [HOME, { id: 'web', title: '景點介紹' }];
    return [
      step('按住 <kbd>Ctrl</kbd>，再點藍色的連結', '網頁會開在新分頁。', ctrlClickOn(link), set(B, S, { tabs: both })),
      step('點上面的新分頁', '', clickOn(web), set(B, S, { on: 1, view: 'web', url: URL_ })),
      step('點一下網址列', '整串網址會變成藍色。', clickOn(url), set(B, S, { urlSel: true })),
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>C</kbd>', '網址複製好了。', keysOn(['Ctrl', 'C'], url)),
      step('點回「電腦快手」分頁', '', clickOn(main), set(B, S, { on: 0, view: 'main', url: 'kuaishou.example.tw/B4', urlSel: false })),
      step('點一下「網址」的框框', '', clickOn(box), set(B, S, { focus: true })),
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>V</kbd>', '網址一個字都不會錯。', keysOn(['Ctrl', 'V'], box), set(B, S, { typed: URL_ }))
    ];
  };

  /* ---------- E2 救回分頁 ---------- */
  learn.tabReopen = function (el) {
    var S = { tabs: [HOME], on: 0, url: 'kuaishou.example.tw/E2', view: 'main' };
    S.page = function (s) { return s.view === 'web' ? '<p><b>我的學習筆記</b></p><p>這一頁很重要。</p>' : '<p><span class="mb-link" data-mb="link">打開練習用的分頁</span></p>'; };
    var B = browser(el, S);
    var link = B.q('[data-mb=link]'), web = B.q('[data-tab=web]');
    var both = [HOME, { id: 'web', title: '學習筆記' }];
    return [
      step('按住 <kbd>Ctrl</kbd>，再點藍色的連結', '網頁會開在新分頁。', ctrlClickOn(link), set(B, S, { tabs: both })),
      step('點上面的新分頁', '', clickOn(web), set(B, S, { on: 1, view: 'web', url: 'kuaishou.example.tw/note' })),
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>W</kbd>', '分頁關掉了。按到「×」也會這樣。', keysOn(['Ctrl', 'W'], web), set(B, S, { tabs: [HOME], on: 0, view: 'main', url: 'kuaishou.example.tw/E2' })),
      step('按住 <kbd>Ctrl</kbd> 和 <kbd>Shift</kbd>，再按 <kbd>T</kbd>', '剛剛關掉的分頁回來了！', keysOn(['Ctrl', 'Shift', 'T']), set(B, S, { tabs: both, on: 1, view: 'web', url: 'kuaishou.example.tw/note' }))
    ];
  };

  /* ---------- F3 網頁卡住 ---------- */
  learn.reload = function (el) {
    var S = { tabs: [{ id: 'w', title: '載入中…' }], on: 0, url: 'school.example.tw', stuck: true };
    S.page = function (s) { return s.stuck ? '<div class="mb-load"><div class="spin"></div><p>載入中，請稍候……</p></div>' : '<p><b>學校網站</b></p><p>網頁正常出現了。</p>'; };
    var B = browser(el, S);
    var reload = B.q('[data-mb=reload]');
    return [
      step('看一下：網頁一直轉圈圈', '等很久都沒有出現，就是卡住了。', function (g) { var t = B.q('.mb-load'); g.frame(t); return g.move(t, { cursor: 'arrow' }); }),
      step('按鍵盤最上面一排的 <kbd>F5</kbd>', '網頁會重新載入。', keysOn(['F5']), set(B, S, { stuck: false, tabs: [{ id: 'w', title: '學校網站' }] })),
      step('沒有 F5 鍵，就按左上角的「重新整理」按鈕', '按鈕長得像一個轉圈的箭頭。', clickOn(reload))
    ];
  };

  /* ---------- E4 網頁縮放 ---------- */
  learn.zoom = function (el) {
    var S = { tabs: [{ id: 'w', title: '短文' }], on: 0, url: 'read.example.tw', zoom: 1 };
    S.page = function () { return '<p data-mb="text" style="font-size:16px">這段字很小。看不清楚的時候，可以把網頁放大。</p>'; };
    var B = browser(el, S);
    var text = B.q('[data-mb=text]');
    return [
      step('按住 <kbd>Ctrl</kbd> 不放', '', function (g) { return g.keys(['Ctrl'], { hold: true }).then(function () { return g.wait(500); }); }),
      step('滑鼠的滾輪往上轉', '整個網頁變大了。', function (g) { g.keys(['Ctrl'], { hold: true }); g.frame(text); return g.wheel(); }, set(B, S, { zoom: 1.9 })),
      step('按住 <kbd>Ctrl</kbd>，再按數字 <kbd>0</kbd>', '變回原本的大小。', keysOn(['Ctrl', '0']), set(B, S, { zoom: 1 }))
    ];
  };

  /* ---------- E5 找字 ---------- */
  learn.findWord = function (el, p) {
    var word = p.word, n = p.passage.split(word).length - 1;
    var S = { tabs: [{ id: 'w', title: '文章' }], on: 0, url: 'read.example.tw', find: null, count: '', mark: false, typed: '' };
    S.page = function (s) {
      var body = p.passage.split('\n').map(function (t) { var h = esc(t); if (s.mark) h = h.split(esc(word)).join('<mark>' + esc(word) + '</mark>'); return '<p style="margin:0 0 4px;font-size:17px">' + h + '</p>'; }).join('');
      return body + '<p>「' + window.Checkers.util.kqw(word) + '」出現幾次？<span class="mb-input' + (s.focus ? ' is-on' : '') + '" data-mb="box" style="min-width:80px">' + esc(s.typed) + '</span></p>';
    };
    var B = browser(el, S);
    var find = B.q('[data-mb=find]'), count = B.q('[data-mb=count]'), box = B.q('[data-mb=box]');
    return [
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>F</kbd>', '右上角會跑出搜尋框。', keysOn(['Ctrl', 'F']), set(B, S, { find: '' })),
      step('在搜尋框打「' + window.Checkers.util.kqw(word) + '」', '找到的字會變黃色。', function (g) { g.frame(find); return g.type(word, { near: find, hide: true }); }, set(B, S, { find: word, count: '1/' + n, mark: true })),
      step('看斜線後面的數字', '1/' + n + ' 的意思是：總共 ' + n + ' 個。', function (g) { g.frame(count); return g.move(count, { cursor: 'arrow' }).then(function () { return g.wait(600); }); }),
      step('點一下下面的框框', '', clickOn(box), set(B, S, { focus: true })),
      step('打上 ' + n, '', function (g) { g.frame(box); return g.type(String(n), { near: box }); }, set(B, S, { typed: String(n) }))
    ];
  };
})();
