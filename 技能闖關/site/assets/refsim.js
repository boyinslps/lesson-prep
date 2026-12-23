/* ============================================================
   電腦快手｜範例圖（window.KQRef）｜made by 資訊老師黃博胤
   「畫面外要看的東西」用模擬瀏覽器、模擬檔案總管畫出真的位置的一小塊，加黃框。
   畫法：先在畫面外擺好模擬畫面，量到重點位置，複製一份「不會動的樣子」放進卡片，
   原本那份馬上關掉（不留鍵盤監聽和計時器）。分頁標題、網址用學生那一頁實際的。
   用法：容器.appendChild(KQRef.card('tabs', {focus:'main'}))
   ============================================================ */
(function () {
  'use strict';
  if (window.KQRef) return;

  var CSS = '.kq-ref{box-sizing:border-box;width:100%;padding:6px 8px 8px;border:2px solid #C9B68C;border-radius:10px;background:#FFF8EC;box-shadow:0 4px 14px rgba(15,22,34,.25);text-align:left}' +
    '.kq-ref-cap{display:flex;align-items:center;gap:8px;margin:0 0 6px;font:700 17px/1.4 "Segoe UI","Microsoft JhengHei",sans-serif;color:#1e293b}' +
    '.kq-ref-cap b{padding:0 8px;border-radius:6px;background:#1F2328;color:#FFF8EC}' +
    '.kq-ref-view{position:relative;overflow:hidden;height:80px;border:1px solid #80868B;border-radius:6px;pointer-events:none;user-select:none}' +
    '.kq-ref-pic{position:absolute;left:0;top:0;transform-origin:0 0}' +
    '.kq-ref-mark{position:absolute;box-sizing:border-box;border-radius:6px;outline:3px solid #FFD60A;box-shadow:0 0 0 2px #0F1622,0 0 12px 3px rgba(255,214,10,.8)}';

  // 分頁類關卡：另一個分頁的名字
  var SECOND = { E1: '密碼小卡', E2: '我的學習筆記', B4: '景點介紹' };
  var CAP = {
    tabs: '畫面最上面的分頁', 'tab-close': '分頁上的「×」', address: '畫面最上面的網址列', reload: '左上角的「重新整理」', zoom: '網址列右邊的放大鏡', find: '右上角的搜尋框',
    'ime-zh': '螢幕右下角顯示「中」', 'ime-en': '螢幕右下角顯示「英」',
    'google-images': '上面的「圖片」', 'save-menu': '圖片按右鍵，有的寫「另存影像」', 'download-folder': '檔案總管左邊的「下載」'
  };

  function addStyle() {
    if (document.getElementById('kqRefCss')) return;
    var s = document.createElement('style'); s.id = 'kqRefCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  // Chrome 網址列的寫法：不顯示 http://
  function show(u) { var s = String(u).replace(/^[a-z]+:\/\//i, ''); try { s = decodeURI(s); } catch (e) { /* 保持原樣 */ } return s; }
  function rootUrl() { return new URL((window.KQ && KQ.root) || '../', location.href).href; }

  // 學生現在的兩個分頁：關卡頁和另開的那一頁
  function tabsNow(info) {
    var onTab = !!document.getElementById('tabMain');
    var code = (window.SITE && SITE.level && SITE.level.code) || '';
    var link = document.querySelector('#kqStage [data-ck=link]');
    var op = null;
    if (onTab) { try { op = window.opener && { title: window.opener.document.title, url: window.opener.location.href }; } catch (e) { op = null; } }
    return {
      onTab: onTab, code: code,
      main: onTab ? (op || { title: '電腦快手', url: rootUrl() }) : { title: document.title, url: location.href },
      other: onTab ? { title: document.title, url: location.href } : { title: info.title || SECOND[code] || '新分頁', url: link ? link.href : rootUrl() + 'tab/' }
    };
  }

  /* ---------- 在畫面外擺模擬畫面 ---------- */
  function stage(w, h) {
    var d = document.createElement('div');
    d.setAttribute('inert', '');
    d.style.cssText = 'position:fixed;left:-20000px;top:0;width:' + w + 'px;height:' + h + 'px';
    document.body.appendChild(d);
    return d;
  }
  // 量重點位置（相對於模擬畫面左上角）
  function rectIn(box, el) { var a = box.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; }
  // 不會動的複本
  function freeze(box, shadow, w, h) {
    var host = document.createElement('div');
    host.className = 'kq-ref-pic';
    host.style.width = w + 'px'; host.style.height = h + 'px';
    var inner = document.createElement('div');
    inner.setAttribute('lang', 'zh-TW');
    inner.style.cssText = 'position:absolute;inset:0';
    inner.attachShadow({ mode: 'open' }).innerHTML = shadow.innerHTML;
    host.appendChild(inner);
    return host;
  }

  function browser(info, W, H) {
    var T = tabsNow(info), box = stage(W, H);
    var win = window.ChromeSim.create(box, {});
    win.setProfile('icon');
    var active = info.active || (T.onTab ? 'other' : 'main');
    return { T: T, box: box, win: win, W: W, H: H, active: active, tabs: function (list) {
      win.setTabs(list.map(function (id) { return { id: id, title: T[id].title }; }), active);
      win.setURL(show(T[active].url));
    } };
  }
  // 交出：複本、要剪下的範圍、黃框
  function done(B, crop, mark) {
    var pic = freeze(B.box, B.win.root, B.W, B.H);
    B.win.destroy(); B.box.remove();
    return { pic: pic, crop: crop, mark: mark };
  }
  function around(mark, w, y, h, W, shift) {
    var x = Math.max(0, Math.min(W - w, mark.x + mark.w / 2 - w / 2 + (shift || 0)));
    return { x: x, y: y, w: w, h: h };
  }
  function pad(r, p) { return { x: r.x - p, y: r.y - p, w: r.w + p * 2, h: r.h + p * 2 }; }

  var MAKE = {
    tabs: function (info) {
      var B = browser(info, 700, 200), focus = info.focus || (B.T.onTab ? 'main' : 'other');
      B.tabs(['main', 'other']);
      var m = rectIn(B.box, B.win.find('tab:' + focus));
      return done(B, around(m, 310, 0, 46, B.W), m);
    },
    'tab-close': function (info) {
      var B = browser(info, 700, 200);
      B.tabs(['main', 'other']);
      var m = rectIn(B.box, B.win.find('close:other'));
      return done(B, around(m, 270, 0, 46, B.W, -90), pad(m, 3));
    },
    address: function (info) {
      var B = browser(Object.assign({ active: 'other' }, info), 900, 200);
      B.tabs(['main', 'other']);
      var omni = rectIn(B.box, B.win.root.querySelector('.omni'));
      var text = rectIn(B.box, B.win.root.querySelector('.urlv'));
      // urlv 佔滿整格，用字的實際寬度框住網址
      var r = document.createRange(); r.selectNodeContents(B.win.root.querySelector('.urlv'));
      var a = B.box.getBoundingClientRect(), b = r.getBoundingClientRect();
      var right = Math.min(omni.x + omni.w - 34, b.width ? b.right - a.left : text.x + text.w);
      var m = { x: omni.x + 4, y: omni.y + 3, w: right - omni.x + 6, h: omni.h - 6 };
      var w = Math.max(340, Math.min(480, m.w + 70));
      return done(B, { x: omni.x - 40, y: 0, w: w, h: 88 }, m);
    },
    reload: function (info) {
      var B = browser(info, 700, 200);
      B.tabs(['main']);
      var m = rectIn(B.box, B.win.find('reload'));
      return done(B, { x: 0, y: 0, w: 280, h: 88 }, m);
    },
    zoom: function (info) {
      var B = browser(info, 700, 200);
      B.tabs(['main']);
      B.win.setZoom({ icon: true });
      var m = rectIn(B.box, B.win.find('icon:zoom'));
      return done(B, { x: m.x + m.w + 62 - 320, y: 41, w: 320, h: 46 }, pad(m, 2));
    },
    find: function (info) {
      var B = browser(info, 800, 220);
      B.tabs(['main']);
      B.win.setFind({ q: '天氣', count: '1/9' });
      var m = rectIn(B.box, B.win.find('findbar'));
      return done(B, around(m, 362, 44, 94, B.W), m);
    },
    'ime-zh': function () { return taskbar('中'); },
    'ime-en': function () { return taskbar('英'); },
    'save-menu': function () {
      var B = browser({}, 800, 585);
      B.tabs(['main']);
      B.win.page.innerHTML = '<div style="height:100%;background:#fff"><img alt="" src="' + rootUrl() + 'D2/assets/' + encodeURIComponent('小貓') + '_3_s.jpg" style="position:absolute;left:20px;top:40px;width:420px;height:280px;object-fit:cover"></div>';
      B.win.menu(['在新分頁中開啟圖片', '另存圖片...', '複製圖片', '複製圖片網址'].map(function (t) { return { label: t }; }), 250, 190, function () {});
      var m = rectIn(B.box, B.win.find('ctx:另存圖片...'));
      return done(B, { x: m.x - 60, y: m.y - 64, w: 340, h: 148 }, m);
    },
    'google-images': function () {
      var B = browser({}, 900, 500);
      B.tabs(['main']);
      var g = window.GoogleSim.create(B.win, { assets: rootUrl() + 'D2/assets/' });
      g.search('小貓');
      return new Promise(function (res) {
        setTimeout(function () {
          var m = rectIn(B.box, B.win.find('tabimg'));
          var out = done(B, around(m, 320, m.y - 24, m.h + 44, B.W, 20), pad(m, 3));
          g.destroy();
          res(out);
        }, 1600);
      });
    },
    'download-folder': function () {
      var W = 900, H = 520, box = stage(W, H);
      var ex = window.ExplorerSim.create(box, { taskbar: false, path: ['本機', '下載'], files: [], readonly: true });
      var n = ex.find('nav:下載'), m = rectIn(box, n);
      var pic = freeze(box, ex.shadow, W, H);
      ex.destroy(); box.remove();
      return { pic: pic, crop: { x: 0, y: m.y - 62, w: 320, h: 150 }, mark: m };
    }
  };

  // Windows 工作列右下角（模擬檔案總管的工作列）
  function taskbar(lang) {
    var W = 800, H = 420, box = stage(W, H);
    var ex = window.ExplorerSim.create(box, { closed: true, files: [], readonly: true, clock: '2026-10-12T09:30:00' });
    var zh = [].filter.call(ex.shadow.querySelectorAll('.tray>span'), function (s) { return s.textContent === '中'; })[0];
    zh.textContent = lang; zh.style.left = '54px';
    var bpm = zh.cloneNode(true); bpm.textContent = 'ㄅ'; bpm.style.left = '73px'; zh.parentNode.appendChild(bpm);
    var m = rectIn(box, zh);
    var pic = freeze(box, ex.shadow, W, H);
    ex.destroy(); box.remove();
    return { pic: pic, crop: { x: W - 232, y: H - 48, w: 232, h: 48 }, mark: { x: m.x - 3, y: m.y - 2, w: m.w + 6, h: m.h + 4 } };
  }

  function place(view, r) {
    var mark = document.createElement('div'); mark.className = 'kq-ref-mark';
    function fit() {
      var w = view.clientWidth; if (!w) return;
      var s = w / r.crop.w;
      view.style.height = Math.round(r.crop.h * s) + 'px';
      r.pic.style.transform = 'scale(' + s + ') translate(' + (-r.crop.x) + 'px,' + (-r.crop.y) + 'px)';
      mark.style.left = ((r.mark.x - r.crop.x) * s) + 'px'; mark.style.top = ((r.mark.y - r.crop.y) * s) + 'px';
      mark.style.width = (r.mark.w * s) + 'px'; mark.style.height = (r.mark.h * s) + 'px';
    }
    view.appendChild(r.pic); view.appendChild(mark);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(view);
    fit();
  }

  function card(name, info) {
    if (!MAKE[name]) return null;
    addStyle();
    var el = document.createElement('div');
    el.className = 'kq-ref'; el.setAttribute('data-ref', name); el.setAttribute('role', 'img'); el.setAttribute('aria-label', '範例圖：' + CAP[name]);
    el.innerHTML = '<div class="kq-ref-cap"><b>範例圖</b><span>' + CAP[name] + '</span></div><div class="kq-ref-view"></div>';
    var view = el.lastChild;
    var r = MAKE[name](info || {});
    if (r.then) r.then(function (x) { place(view, x); }); else place(view, r);
    return el;
  }

  window.KQRef = { card: card, has: function (n) { return !!MAKE[n]; } };
})();
