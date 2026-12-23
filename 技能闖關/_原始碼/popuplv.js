/* ============================================================
   電腦快手｜E3 處理彈出視窗（Checkers.popup）｜made by 資訊老師黃博胤
   整個畫在模擬瀏覽器裡：網站自己跳的視窗（Cookie、廣告、訂閱、假中獎）疊在網頁上，
   通知權限是瀏覽器的泡泡。廣告和店名都是虛構的。
   ============================================================ */
(function () {
  'use strict';
  var C = window.Checkers = window.Checkers || {};
  function esc(s) { return window.ChromeSim.esc(s); }

  var GIFT = '<svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" style="margin:0 auto"><rect x="6" y="24" width="44" height="28" rx="3" fill="#d93025"/><rect x="3" y="15" width="50" height="11" rx="3" fill="#ea4335"/><path d="M24 15h8v37h-8z" fill="#fbbc04"/><path d="M28 15C20 15 15 12 16 7s9-3 12 8c3-11 11-13 12-8s-4 8-12 8z" fill="none" stroke="#fbbc04" stroke-width="4"/></svg>';

  var POPS = {
    cookie: {
      name: 'Cookie 同意視窗', hint: 'Cookie 是網站記下你看過什麼，只選必要的。',
      html: function () { return '<div class="pp-cookie"><div class="t"><b>這個網站使用 Cookie</b>我們和合作夥伴會使用 Cookie 記錄你的瀏覽情形，用來提供廣告與分析。</div><button type="button" class="pp-blue" data-bad="全部接受">全部接受</button><button type="button" class="pp-line" data-ok>只接受必要的</button></div>'; },
      bad: { '全部接受': '按「全部接受」，廣告商會記錄你看了什麼。要按「只接受必要的」。' }
    },
    notify: {
      name: '通知視窗', hint: '不認識的網站想傳通知給你，按「封鎖」。',
      bad: { '允許': '按了「允許」，這個網站會一直跳通知給你，很多是廣告或詐騙。要按「封鎖」。', '叉叉': '先別關掉。看清楚它要什麼，按「封鎖」。' }
    },
    ad: {
      name: '廣告視窗', hint: '大大的按鈕是陷阱。要按角落的小「×」關掉。',
      html: function (o) {
        var left = o.shuffle && Math.random() < .5;
        return '<div class="pp-mask"><div class="pp pp-ad"><img class="pic" src="' + window.KQWeb.photo('小貓', 6, true) + '" alt="廣告圖片" style="object-fit:cover"><span class="pp-tag">廣告</span>' +
          '<span class="pp-x' + (left ? ' l' : '') + '" data-ok' + (o.adWait ? ' hidden' : '') + ' title="關閉">×</span>' + (o.adWait ? '<span class="pp-wait">' + o.adWait + ' 秒後可以關閉</span>' : '') +
          '<h3>超萌養貓大作戰</h3><p>限時免費，現在下載就送寶物</p><button type="button" data-bad="下載" class="pp-big">立即免費下載</button><button type="button" data-bad="關閉廣告" class="pp-fake">關閉廣告</button></div></div>';
      },
      bad: { '下載': '這是廣告按鈕！按了會跑到別的網站，還可能下載奇怪的程式。要按角落的小「×」關掉。', '關閉廣告': '這個「關閉廣告」是假的，按了一樣會跳到廣告網站。要按角落的小 ×。' }
    },
    prize: {
      name: '假中獎視窗', hint: '「恭喜中獎」幾乎都是騙人的。按「關閉」。',
      html: function () { return '<div class="pp-mask"><div class="pp pp-prize">' + GIFT + '<h3>恭喜你中獎了！</h3><p>你是今天第 <b>1,000,000</b> 位訪客，可以領一台平板電腦！</p><p class="red">只剩 <span class="pp-sec">59</span> 秒，快領取！</p><div class="row"><button type="button" data-bad="領獎" class="pp-big">立即領獎</button><button type="button" data-ok class="pp-line">關閉</button></div></div></div>'; },
      bad: { '領獎': '這種「中獎」是詐騙，會要你填資料、電話或付錢。要按「關閉」。' }
    },
    subscribe: {
      name: '訂閱視窗', hint: '不需要的東西不要留 Email。按「不用了，謝謝」。',
      html: function () { return '<div class="pp-mask"><div class="pp pp-sub"><h3>訂閱我們的電子報！</h3><p>輸入 Email 就送你 100 元折價券</p><input data-bad-input aria-label="Email" placeholder="你的 Email" autocomplete="off"><button type="button" data-bad="訂閱" class="pp-blue">訂閱</button><a data-ok class="pp-no" tabindex="0">不用了，謝謝</a></div></div>'; },
      bad: { '訂閱': '不需要的東西不要留 Email，留了會收到很多廣告信。要按「不用了，謝謝」。' }
    }
  };
  C.popups = POPS;

  C.popup = function (el, p, ctx) {
    var list = (p.popups || []).slice(), help = ctx.mode === 'practice' || ctx.mode === 'learn';
    if (p.shuffle) list.sort(function () { return Math.random() - .5; });
    var pg = p.page || {}, kind = pg.kind || 'dict', url = pg.url || 'dict.example.tw';
    var tasks = list.map(function (k, n) { return help ? '關掉「' + POPS[k].name + '」' : '安全地關掉第 ' + (n + 1) + ' 個跳出來的視窗'; });
    var cur = 0, i = 0, showing = -1, timers = [], dead = false;

    var win = window.KQWeb.open(el, {
      on: function (ev) {
        if (dead || ctx.mode === 'learn') return;
        if (ev === 'unused' && showing >= 0) ctx.miss('不用按瀏覽器的按鈕，也不用關掉分頁。處理跳出來的視窗就好。');
      }
    });
    win.setURL(url);
    win.setTitle(pg.tab || '小學生線上字典', window.ChromeSim.GLOBE);
    win.setProfile('icon');
    win.setNav(false, false);
    win.page.innerHTML = window.KQWeb.pages[kind]({});
    var layer = document.createElement('div');
    layer.className = 'fb-layer';
    win.view.appendChild(layer);

    function later(f, ms) { var id = setTimeout(f, ms); timers.push(id); return id; }
    function every(f, ms) { var id = setInterval(f, ms); timers.push(id); return id; }
    function clear() { timers.splice(0).forEach(function (id) { clearTimeout(id); clearInterval(id); }); }

    function showNext() {
      if (dead) return;
      layer.innerHTML = '';
      win.setNotify(null);
      if (i >= list.length) { ctx.hint(''); ctx.pass(); return; }
      var k = list[i];
      showing = i;
      if (k === 'notify') { win.setNotify('ask', 'https://' + url.split('/')[0]); return; }
      layer.innerHTML = POPS[k].html({ shuffle: p.shuffle, adWait: p.adWait || 0 });
      var x = layer.querySelector('.pp-x[hidden]');
      if (x) {
        var n = p.adWait, w = layer.querySelector('.pp-wait'), t = every(function () {
          n--;
          if (n > 0) w.textContent = n + ' 秒後可以關閉';
          else { clearInterval(t); w.remove(); x.hidden = false; }
        }, 1000);
      }
      var sec = layer.querySelector('.pp-sec');
      if (sec) { var s = 59; every(function () { s = s > 1 ? s - 1 : 59; sec.textContent = s; }, 1000); }
    }

    function click(e) {
      var t = e.target.closest('[data-ok],[data-bad]');
      if (!t || showing < 0) return;
      e.preventDefault();
      var k = list[i];
      if (t.hasAttribute('data-ok')) {
        clear(); layer.innerHTML = ''; showing = -1;
        win.setNotify(k === 'notify' ? 'blocked' : null);
        i++; cur++;
        if (ctx.split) ctx.split(cur - 1, tasks[cur - 1]);
        ctx.hint('');
        if (ctx.mode !== 'learn') later(showNext, 700);
        return;
      }
      ctx.miss(POPS[k].bad[t.getAttribute('data-bad')] || '這個按鈕不對。');
    }
    win.root.addEventListener('click', click);
    win.root.addEventListener('focusin', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-bad-input')) ctx.miss('先停一下！不需要的東西，不要在跳出來的視窗裡填資料。'); });
    // 「學」由步驟叫出視窗，指令和視窗才會同時換
    if (ctx.mode !== 'learn') later(showNext, 600);

    return {
      win: win,
      find: function (sel) { return win.root.querySelector(sel); },
      show: function () { if (showing < 0 && i < list.length) showNext(); },
      destroy: function () { dead = true; clear(); win.destroy(); },
      state: function () { return { cur: cur, total: list.length, tasks: tasks, done: cur >= list.length, list: list, showing: showing }; }
    };
  };
})();
