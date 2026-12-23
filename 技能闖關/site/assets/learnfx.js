/* ============================================================
   電腦快手｜「學」的瀏覽器示範｜made by 資訊老師黃博胤
   分頁、網址列、重新整理、縮放、Ctrl+F 這些在網頁外面的東西，用模擬瀏覽器（chromesim.js）示範。
   練和過關用學生自己的瀏覽器真的操作。Guide.learn[判定器](el, params, api) → 步驟陣列。
   ============================================================ */
(function () {
  'use strict';
  var Guide = window.Guide = window.Guide || {};
  var learn = Guide.learn = Guide.learn || {};

  function ok() { return Promise.resolve(); }
  function after(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function step(say, why, ghost, apply) { return { say: say, why: why, ghost: ghost, apply: apply || ok, done: function () { return false; } }; }
  function clickOn(t) { return function (g) { g.frame(t); return g.move(t).then(function () { return g.click(); }); }; }
  function ctrlClickOn(t) { return function (g) { g.frame(t); return g.move(t).then(function () { g.keys(['Ctrl'], { near: t, hold: true }); return g.wait(600); }).then(function () { return g.click(); }).then(function () { return g.wait(400); }); }; }
  function keysOn(list, t) { return function (g) { if (t) g.frame(t); return g.keys(list, t ? { near: t } : {}); }; }

  // 開一個模擬瀏覽器；S 是畫面的狀態，改完呼叫 paint()
  function browser(el, S) {
    var win = window.KQWeb.open(el, {});
    win.setProfile('icon');
    function paint() {
      var on = S.tabs.filter(function (t) { return t.id === S.on; })[0];
      win.setTabs(S.tabs, S.on);
      win.setOmni('');
      win.setNewTab(null);
      if (on.newtab) {
        win.page.innerHTML = '';
        win.setNewTab({ logo: window.KQWeb.LOGO, mark: window.KQWeb.MARK, brand: '電腦快手' });
      } else {
        win.setURL(on.url);
        win.page.innerHTML = window.KQWeb.pages[on.page](S);
      }
      win.setNav(false, false);
    }
    paint();
    return { win: win, paint: paint, q: function (id) { return function () { return win.find(id); }; } };
  }
  function set(B, S, patch) { return function () { for (var k in patch) S[k] = patch[k]; B.paint(); return after(150); }; }

  // 本站的分頁
  function main(code, extra) {
    var t = { id: 'main', title: '電腦快手', icon: window.KQWeb.MARK, url: 'kuaishou.example.tw/' + code, page: 'home' };
    for (var k in extra) t[k] = extra[k];
    return t;
  }
  var NEW = { id: 'new', title: '新分頁', icon: 'newtab', newtab: true };
  function linkHtml(text) { return '<p><a class="lk" data-kq="link">' + text + '</a></p>'; }
  function hover(s, B, url) { s.enter = function () { B.win.setStatus(url); }; var a = s.apply; s.apply = function () { B.win.setStatus(''); return a(); }; return s; }

  /* ---------- E1 開新分頁與切換 ---------- */
  learn.tabPair = function (el) {
    var HOME = main('E1'), CARD = { id: 'card', title: '密碼小卡', url: 'kuaishou.example.tw/card', page: 'code' };
    var S = { tabs: [HOME], on: 'main', level: '開新分頁與切換分頁', typed: '', focus: false };
    Object.defineProperty(S, 'html', { get: function () { return linkHtml('打開密碼小卡') + '<p>密碼　<span class="box' + (S.focus ? ' on' : '') + '" data-kq="code">' + S.typed + '</span></p>'; } });
    var B = browser(el, S);
    return [
      hover(step('按住 <kbd>Ctrl</kbd>，再點藍色的連結', '新的網頁會開在「新分頁」，原本的還在。', ctrlClickOn(B.q('link')), set(B, S, { tabs: [HOME, CARD] })), B, 'https://kuaishou.example.tw/card'),
      step('點上面的「密碼小卡」分頁', '分頁在畫面最上面，一格就是一個網頁。', clickOn(B.q('tab:card')), set(B, S, { on: 'card' })),
      step('記住密碼，點回「電腦快手」分頁', '也可以按 Ctrl＋Tab 切換。', clickOn(B.q('tab:main')), set(B, S, { on: 'main' })),
      step('點一下「密碼」的框框', '', clickOn(B.q('code')), set(B, S, { focus: true })),
      step('打上 4 個數字', '', function (g) { g.frame(B.q('code')); return g.type(); }, set(B, S, { typed: '4821' })),
      step('用不到的分頁，按它的「×」關掉', '也可以按 Ctrl＋W。', clickOn(B.q('close:card')), set(B, S, { tabs: [HOME], focus: false })),
      step('按上面的「＋」開新分頁', '要找別的網頁時，開一個空白的分頁。', clickOn(B.q('newtab')), set(B, S, { tabs: [HOME, NEW], on: 'new' })),
      step('按新分頁的「×」關掉', '關掉以後，會回到前一個分頁。', clickOn(B.q('close:new')), set(B, S, { tabs: [HOME], on: 'main' }))
    ];
  };

  /* ---------- B4 複製網址 ---------- */
  learn.tabUrl = function (el) {
    var URL_ = 'ocean-museum.example/penguin';
    var HOME = main('B4'), WEB = { id: 'web', title: '小小海洋館｜企鵝展區', url: URL_, page: 'ocean' };
    var S = { tabs: [HOME], on: 'main', level: '複製網址', typed: '', focus: false };
    Object.defineProperty(S, 'html', { get: function () { return linkHtml('打開「企鵝展區」網頁') + '<p>網址　<span class="box wide' + (S.focus ? ' on' : '') + '" data-kq="box">' + S.typed + '</span></p>'; } });
    var B = browser(el, S);
    return [
      hover(step('按住 <kbd>Ctrl</kbd>，再點藍色的連結', '網頁會開在新分頁。', ctrlClickOn(B.q('link')), set(B, S, { tabs: [HOME, WEB] })), B, 'https://' + URL_),
      step('點上面的新分頁', '', clickOn(B.q('tab:web')), set(B, S, { on: 'web' })),
      step('點一下網址列', '整串網址會變成藍色。', clickOn(B.q('url')), function () { B.win.setOmni('drop'); return after(200); }),
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>C</kbd>', '網址複製好了。', keysOn(['Ctrl', 'C'])),
      step('點回「電腦快手」分頁', '', clickOn(B.q('tab:main')), set(B, S, { on: 'main' })),
      step('點一下「網址」的框框', '', clickOn(B.q('box')), set(B, S, { focus: true })),
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>V</kbd>', '網址一個字都不會錯。', keysOn(['Ctrl', 'V'], B.q('box')), set(B, S, { typed: 'https://' + URL_ }))
    ];
  };

  /* ---------- E2 救回分頁 ---------- */
  learn.tabReopen = function (el) {
    var HOME = main('E2'), WEB = { id: 'web', title: '我的學習筆記', url: 'mynotes.example/plant', page: 'note' };
    var S = { tabs: [HOME], on: 'main', level: '救回關錯的分頁', html: linkHtml('打開練習用的分頁') };
    var B = browser(el, S);
    return [
      hover(step('按住 <kbd>Ctrl</kbd>，再點藍色的連結', '網頁會開在新分頁。', ctrlClickOn(B.q('link')), set(B, S, { tabs: [HOME, WEB] })), B, 'https://mynotes.example/plant'),
      step('點上面的新分頁', '', clickOn(B.q('tab:web')), set(B, S, { on: 'web' })),
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>W</kbd>', '分頁關掉了。按到「×」也會這樣。', keysOn(['Ctrl', 'W'], B.q('tab:web')), set(B, S, { tabs: [HOME], on: 'main' })),
      step('按住 <kbd>Ctrl</kbd> 和 <kbd>Shift</kbd>，再按 <kbd>T</kbd>', '剛剛關掉的分頁回來了！', keysOn(['Ctrl', 'Shift', 'T']), set(B, S, { tabs: [HOME, WEB], on: 'web' }))
    ];
  };

  /* ---------- F3 網頁卡住 ---------- */
  learn.reload = function (el) {
    var tab = { id: 'w', title: '晴天國小學習網', url: 'sunny-school.example/news', page: 'waiting' };
    var S = { tabs: [tab], on: 'w' };
    var B = browser(el, S);
    // 按了重新整理：轉圈圈、按鈕變 ×，再出現網頁
    function reload() {
      tab.page = 'waiting'; tab.loading = true; B.paint(); B.win.setLoading(true);
      return after(1100).then(function () { tab.page = 'school'; tab.loading = false; B.paint(); B.win.setLoading(false); });
    }
    function stuck() { tab.page = 'waiting'; B.paint(); }
    var third = step('沒有 F5，就按左上角的「重新整理」', '按鈕長得像一個轉圈的箭頭。', clickOn(B.q('reload')), reload);
    third.enter = stuck;
    return [
      step('看一下：網頁一直轉圈圈', '等很久都沒有出現，就是卡住了。', function (g) { var t = function () { return B.win.root.querySelector('.ring'); }; g.frame(t, 10); return g.move(t).then(function () { return g.wait(700); }); }),
      step('按鍵盤最上面一排的 <kbd>F5</kbd>', '網頁會重新載入。', keysOn(['F5']), reload),
      third
    ];
  };

  /* ---------- E4 網頁縮放 ---------- */
  learn.zoom = function (el) {
    var S = { tabs: [{ id: 'w', title: '企鵝爸爸的任務', url: 'kids-reading.example/penguin', page: 'penguin' }], on: 'w' };
    var B = browser(el, S);
    var text = function () { return B.win.root.querySelector('.art p'); };
    function zoom(pct, bubble) { B.win.page.firstChild.style.zoom = pct / 100; B.win.setZoom({ icon: true, pct: bubble ? pct : 0 }); }
    return [
      step('按住 <kbd>Ctrl</kbd> 不放', '', function (g) { return g.keys(['Ctrl'], { hold: true }).then(function () { return g.wait(500); }); }),
      step('滑鼠的滾輪往上轉', '整個網頁變大了。網址列右邊出現放大鏡。', function (g) { g.keys(['Ctrl'], { hold: true }); g.frame(text); return g.wheel(); }, function () {
        zoom(110, true);
        return after(350).then(function () { zoom(125, true); return after(350); }).then(function () { zoom(150, true); return after(200); });
      }),
      step('按住 <kbd>Ctrl</kbd>，再按數字 <kbd>0</kbd>', '變回原本的大小。', keysOn(['Ctrl', '0']), function () { zoom(100, true); return after(1200).then(function () { B.win.setZoom(null); }); })
    ];
  };

  /* ---------- E5 找字（用的字和次數跟練習、過關都不一樣） ---------- */
  learn.findWord = function (el) {
    var word = '紙箱';
    var S = { tabs: [{ id: 'w', title: '貓咪為什麼愛鑽箱子', url: 'kids-reading.example/cat-box', page: 'box' }], on: 'w', mark: false, cur: 1, focus: false, typed: '' };
    var B = browser(el, S);
    var n = 0;
    function count() { B.paint(); n = B.win.root.querySelectorAll('mark').length; }
    S.mark = true; count(); S.mark = false; B.paint();
    function find(q, c) { B.win.setFind({ q: q, count: c }); }
    function marks(cur) { S.mark = true; S.cur = cur; B.paint(); find(word, cur + '/' + n); }
    var kw = window.Checkers.util.kqw(word);
    return [
      step('按住 <kbd>Ctrl</kbd>，再按 <kbd>F</kbd>', '右上角會跑出搜尋框。', keysOn(['Ctrl', 'F']), function () { find('', ''); return after(200); }),
      step('在搜尋框打「' + kw + '」', '找到的字會變黃色。', function (g) { g.frame(B.q('findbar')); return g.type(); }, function () { marks(1); return after(300); }),
      step('看斜線後面的數字', '1/' + n + ' 的意思是：總共 ' + n + ' 個。', function (g) { g.frame(B.q('count')); return g.move(B.q('count')).then(function () { return g.wait(600); }); }),
      step('按 <kbd>Enter</kbd> 跳到下一個', '橘色是現在找到的那一個。', keysOn(['Enter']), function () { marks(2); return after(300); }),
      step('點一下下面的框框', '', clickOn(B.q('answer')), function () { S.focus = true; marks(2); return after(150); }),
      step('打上 ' + n, '', function (g) { g.frame(B.q('answer')); return g.type(); }, function () { S.typed = String(n); marks(2); return after(150); })
    ];
  };
})();
