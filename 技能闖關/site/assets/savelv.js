/* ============================================================
   電腦快手｜D3 存到指定資料夾（判定器 savefolder＋小步驟）｜made by 資訊老師黃博胤
   網頁在模擬的 Chrome（chromesim.js），存好後到模擬的檔案總管（explorersim.js）確認。
   params = { site:'kitten'|'penguin'|'whitecat', folder:'要存的資料夾', others:['干擾資料夾'…],
              tasks:[{say, check:{type:'saved'|'seen'}, steps:[{say, do, target, done…}]}] }
   判定：原本那張大圖存進「圖片\指定資料夾」，再到檔案總管看到它。改檔名不算錯。
   ============================================================ */
(function () {
  'use strict';
  var C = window.Checkers = window.Checkers || {};
  var Guide = window.Guide = window.Guide || {};
  Guide.steps = Guide.steps || {};
  var CLOCK = '2026-10-12T09:30:00';
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // 練習用的網頁（虛構網站）。main＝要存的大圖，more＝旁邊的小圖
  var SITES = {
    kitten: {
      host: 'www.maohai-diary.example', path: '/cat/first-week', name: '毛孩日記', color: '#c2410c',
      nav: ['首頁', '養貓筆記', '養狗筆記', '照片分享'], title: '小貓到家的第一個星期', date: '2026/10/05',
      text: ['新來的小貓常常躲在角落，這是很正常的事。先準備好水、飼料和貓砂盆，讓牠自己慢慢探索，不要急著抱牠。',
        '過了幾天，牠就會開始從門邊、窗邊探出頭來看你。這時候蹲低一點、小聲叫牠的名字，牠會更放心。',
        '等牠願意靠近了，可以拿小球或逗貓棒陪牠玩。小貓玩一下就會累，讓牠睡覺的時候不要吵牠。',
        '家裡的電線和小東西要收好，窗戶也要關好。牠好奇心很重，什麼都想咬一咬、鑽一鑽。'],
      main: { file: 'kitten-playing-with-a-ball-in-the-sunlight.jpg', alt: '在陽光下玩球的小貓', kb: 111, pos: '50% 50%' },
      more: [{ file: 'close-up-of-a-tabby-kitten-with-bright-blue-eyes.jpg', alt: '藍眼睛的虎斑小貓' }, { file: 'small-cream-white-kitten-sitting-on-a-black-sofa.jpg', alt: '黑色沙發上的小白貓' }]
    },
    penguin: {
      host: 'www.animals-wiki.example', path: '/birds/gentoo', name: '動物小百科', color: '#166534',
      nav: ['首頁', '哺乳類', '鳥類', '海洋生物'], title: '巴布亞企鵝', date: '2026/09/28',
      text: ['巴布亞企鵝的眼睛上方有一塊白色，嘴巴是橘紅色的，很容易認出來。牠們不會飛，翅膀是用來游泳的。',
        '牠們住在很冷的海邊，在陸地上走路搖搖晃晃，下水以後游得很快，會潛到水裡抓魚和磷蝦。',
        '企鵝爸爸和媽媽會用小石頭堆成巢，輪流孵蛋。小企鵝身上有灰色的絨毛，長大換毛以後才能下水。',
        '到動物園看企鵝時，請小聲說話，不要拍打玻璃，也不要用閃光燈。'],
      main: { file: 'gentoo-penguin-spreading-its-wings-under-blue-sky.jpg', alt: '張開翅膀的巴布亞企鵝', kb: 60, pos: '50% 10%' },
      more: [{ file: 'gentoo-penguin-standing-on-the-white-snow-field.jpg', alt: '站在雪地上的巴布亞企鵝' }, { file: 'king-penguin-swimming-in-the-clear-blue-ocean.jpg', alt: '在海裡游泳的國王企鵝' }]
    },
    whitecat: {
      host: 'www.nature-notes.example', path: '/note/odd-eyes', name: '自然觀察筆記', color: '#1d4ed8',
      nav: ['首頁', '植物', '昆蟲', '身邊的動物'], title: '兩隻眼睛不一樣顏色的貓', date: '2026/10/09',
      text: ['有些貓的兩隻眼睛顏色不一樣，例如一邊是黃色、一邊是藍色，大家常叫牠「鴛鴦眼」。這種情形在白色的貓身上比較常看到。',
        '眼睛顏色不同，不代表看到的顏色也不同。觀察時不要用閃光燈照牠的眼睛，安靜地看就可以了。',
        '做觀察紀錄時，可以寫下日期、地點、毛色和眼睛的顏色，再拍一張清楚的照片。',
        '遇到不認識的貓，不要伸手去摸，也不要追著牠跑，站遠一點看就好。'],
      main: { file: 'white-cat-with-one-yellow-eye-and-one-blue-eye.jpg', alt: '一黃一藍鴛鴦眼的白貓', kb: 172, pos: '50% 58%' },
      more: [{ file: 'orange-and-white-cat-resting-on-dry-rice-straw.jpg', alt: '躺在稻草上的橘白貓' }, { file: 'spotted-kitten-looking-back-at-the-camera-outdoors.jpg', alt: '回頭看鏡頭的花色小貓' }]
    }
  };
  var IMG_MENU = [{ label: '在新分頁中開啟圖片' }, { label: '另存圖片...' }, { label: '複製圖片' }, { label: '複製圖片網址' }, { label: '為這張圖片建立 QR 圖碼', icon: 'qr' }, { label: '使用 Google 智慧鏡頭搜尋這張圖片', icon: 'lens' }, '-', { label: '檢查' }];
  var PAGE_MENU = [{ label: '返回' }, { label: '下一頁' }, { label: '重新載入' }, '-', { label: '另存新檔...' }, { label: '列印...' }, '-', { label: '檢視網頁原始碼' }, { label: '檢查' }];

  function pageHTML(s, root) {
    var img = function (m, kq, small, css) { return '<img data-kq="' + kq + '" src="' + root + (small ? 'thumb-' : '') + m.file + '" alt="' + m.alt + '" style="' + css + '">'; };
    return '<style>.kqweb{font:16px/1.8 "Microsoft JhengHei",sans-serif;color:#202124;background:#fff;min-height:100%;user-select:none}' +
      '.kqweb header{display:flex;align-items:center;gap:28px;height:52px;padding:0 40px;background:' + s.color + ';color:#fff}.kqweb header b{font-size:21px}.kqweb header span{font-size:14px}' +
      '.kqweb main{display:flex;gap:36px;padding:8px 40px 40px;max-width:1180px;margin:0 auto}.kqweb article{flex:1;min-width:0}.kqweb h1{font-size:24px;line-height:1.35}' +
      '.kqweb .by{font-size:13px;color:#70757a;margin-bottom:8px}.kqweb figure{margin:0 0 10px}.kqweb figcaption{font-size:13px;color:#70757a}.kqweb p{margin:0 0 12px}' +
      '.kqweb aside{width:220px;flex:none}.kqweb aside h2{font-size:16px;border-bottom:3px solid ' + s.color + ';margin-bottom:10px}.kqweb aside figure{margin-bottom:14px}' +
      '.kqweb footer{padding:16px 40px;background:#f1f3f4;font-size:13px;color:#5f6368}</style>' +
      '<div class="kqweb"><header><b>' + s.name + '</b>' + s.nav.map(function (n) { return '<span data-ui="' + n + '">' + n + '</span>'; }).join('') + '</header>' +
      '<main><article><h1>' + s.title + '</h1><div class="by">' + s.name + '編輯室・' + s.date + '</div>' +
      '<figure>' + img(s.main, 'img', false, 'display:block;width:100%;aspect-ratio:11/5;object-fit:cover;object-position:' + s.main.pos) + '<figcaption>' + s.main.alt + '</figcaption></figure>' +
      s.text.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</article>' +
      '<aside><h2>你可能想看</h2>' + s.more.map(function (m, i) { return '<figure>' + img(m, 'pic' + (i + 1), true, 'display:block;width:220px;height:146px;object-fit:cover') + '<figcaption>' + m.alt + '</figcaption></figure>'; }).join('') +
      '</aside></main><footer>© ' + s.name + '　本站是練習用的網站</footer></div>';
  }

  C.savefolder = function (el, params, ctx) {
    var site = SITES[params.site], folder = params.folder, target = '圖片/' + folder, tasks = params.tasks, list = tasks.map(function (t) { return t.say; });
    var root = ((window.KQ && KQ.root) || '../') + 'D3/assets/', main = root + site.main.file;
    var cur = 0, dead = false, finished = false, saved = false, dlg = null, dlgOk = false, ex = null, unusedT = null, poll = null, last = null, peek = false;
    var files = {
      下載: [{ name: '班級通訊.pdf', size: 184320, date: '2026-10-08T10:20:00' }, { name: '作業單.docx', size: 23552, date: '2026-10-07T14:05:00' }],
      桌面: [], 文件: [], 圖片: [params.folder].concat(params.others).map(function (n) { return { name: n, folder: true, date: '2026-10-02T09:00:00' }; }),
      音樂: [], 影片: [], '本機磁碟 (C:)': []
    };
    files['圖片'].forEach(function (f) { files['圖片/' + f.name] = []; });

    var box = document.createElement('div');
    box.className = 'sim';
    box.style.cssText = 'display:flex;flex-direction:column;width:100%;height:100%;min-height:420px';
    if (ctx.mode === 'race') box.innerHTML = '<div class="ck-tasks" style="padding:0 12px">' + list.map(function (t, k) { return '<div class="task" data-k="' + k + '"><span class="dot">' + (k + 1) + '</span><span>' + C.util.esc(t) + '</span></div>'; }).join('') + '</div>';
    var area = document.createElement('div');
    area.style.cssText = 'flex:1;min-height:0;position:relative';
    var exBox = document.createElement('div'); exBox.style.cssText = 'position:absolute;inset:0';
    var crBox = document.createElement('div'); crBox.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:48px;z-index:2';
    area.appendChild(exBox); area.appendChild(crBox); box.appendChild(area); el.appendChild(box);

    function paintTasks() { [].forEach.call(box.querySelectorAll('.task'), function (d, k) { d.classList.toggle('done', k < cur); d.classList.toggle('now', k === cur); }); }
    function soft(text) {
      ctx.hint(text);
      clearTimeout(unusedT);
      unusedT = setTimeout(function () { if (!dead && !finished) ctx.hint(''); }, 3000);
    }
    function unused() { if (!finished) soft('這一關用不到這個。'); }

    /* ---------- Chrome 和網頁 ---------- */
    var win = window.ChromeSim.create(crBox, { on: function (ev) { if (dead) return; if (ev === 'openfile') openFromBubble(); else if (ev === 'unused' || ev === 'omnibox' || ev === 'reload') unused(); } });
    win.setURL(site.host + site.path);
    win.setTitle(site.title + ' - ' + site.name, '<svg width="16" height="16" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="' + site.color + '"/></svg>');
    win.setNav(false, false);
    win.page.innerHTML = pageHTML(site, root);
    win.page.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      var f = win.frame.getBoundingClientRect(), pic = e.target.closest('img');
      var which = !pic ? 'page' : pic.getAttribute('data-kq') === 'img' ? 'main' : 'other';
      var info = { which: which, url: pic && pic.getAttribute('src') };
      win.menu(pic ? IMG_MENU : PAGE_MENU, e.clientX - f.left, e.clientY - f.top, function (it) { pick(it.label, info); }, info);
    });
    var bad = function () { return '這是旁邊的小圖。要存的是大張的「' + site.main.alt + '」。'; };
    function pick(label, info) {
      if (finished) return;
      if (label !== '另存圖片...') {
        if (info.which === 'page') return unused();
        return ctx.miss(label === '複製圖片' ? '你選到「複製圖片」了。再按一次右鍵，選「另存圖片...」。' : '這一關用不到這個。再按一次右鍵，選「另存圖片...」。');
      }
      var isMain = info.which === 'main';
      var name = isMain ? site.main.file : 'thumb-' + info.url.split('thumb-').pop();
      dlgOk = isMain;
      win.saveDialog({
        name: name, fs: files, dir: '下載',
        onOpen: function (api) { dlg = api; },
        onFs: build,
        onSave: function (saveName, path) { store(saveName, path, info); },
        onCancel: function () { if (info.which === 'main') ctx.miss('按到「取消」了，圖片沒有存。再按一次右鍵。'); }
      });
      if (!isMain) ctx.miss(bad() + '先按「取消」。');
    }
    // 點下載泡泡裡的檔案：和真的一樣直接打開，但不算完成
    function openFromBubble() {
      var f = last && ex.byName(last.name, last.path);
      if (!f || finished) return;
      peek = true; exBox.style.zIndex = 3; exBox.style.pointerEvents = 'none';
      ex.openOnTop(f.id);
      ctx.hint(saved ? '這次到「圖片」裡的「' + C.util.esc(folder) + '」資料夾確認。' : '圖片要存到「圖片」裡的「' + C.util.esc(folder) + '」資料夾。');
      clearTimeout(unusedT);
      unusedT = setTimeout(function () { if (!dead && !finished) ctx.hint(''); }, 5000);
    }
    function endPeek() {
      if (!peek) return;
      peek = false; exBox.style.zIndex = ''; exBox.style.pointerEvents = '';
      ex.endTop();
    }
    function pretty(p) { return '「' + p.split('/').join('」裡的「') + '」'; }
    function store(name, path, info) {
      var list = files[path] = files[path] || [], kb = info.which === 'main' ? site.main.kb : 14;
      var over = false, item = { name: name, size: kb * 1024, date: CLOCK, img: info.url };
      for (var i = list.length - 1; i >= 0; i--) if (list[i].name.toLowerCase() === name.toLowerCase()) { list.splice(i, 1); over = true; }
      list.push(item);
      last = { name: name, path: path };
      win.download({ name: name, size: kb + ' KB' });
      if (over) build(); else ex.addFile(path, item);   // 取代舊檔才整個重做
      if (info.which !== 'main') return ctx.miss(bad() + '再存一次。');
      if (path !== target) return ctx.miss('存到' + pretty(path) + '了。再按一次右鍵，這次要存到「圖片」裡的「' + C.util.esc(folder) + '」。');
      saved = true; ctx.hint(''); advance();
    }

    /* ---------- 檔案總管（新增資料夾、取代舊檔時重做一份） ---------- */
    function showChrome() { crBox.style.display = ex && ex.state().open ? 'none' : ''; }
    function build() {
      if (ex) { endPeek(); ex.destroy(); }
      exBox.innerHTML = '';
      var folders = {};
      Object.keys(files).forEach(function (k) { if (k !== '下載') folders[k] = files[k]; });
      var made = null;
      made = window.ExplorerSim.create(exBox, {
        files: files['下載'], folders: folders, clock: CLOCK, readonly: ctx.mode === 'learn',
        on: function (ev) {
          if (dead || !made || ex !== made) return;
          if (peek && ev === 'change' && made.state().app == null) endPeek();   // 按了打開的那張圖的關閉
          showChrome();
          if (ev === 'reopen' && !saved) ctx.miss('圖片還沒存到「' + C.util.esc(folder) + '」。點下面的瀏覽器圖示回去存。');
          else if (ev === 'unused') unused();
          check();
        }
      });
      ex = made;
      ex.closeWindow();
      // 工作列的瀏覽器圖示：檔案總管開著時點它，回到瀏覽器
      // 打開圖片時總管那一層蓋在上面：點圖片視窗和工作列以外的地方＝回到瀏覽器
      ex.shadow.addEventListener('pointerdown', function (e) { if (peek && !e.target.closest('.app,.task')) endPeek(); }, true);
      ex.shadow.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-k^="tb-"]')) endPeek();
        if (e.target.closest && e.target.closest('[aria-label="Google Chrome"]') && made.state().open) made.closeWindow(true);
      }, true);
      showChrome();
    }
    function seen() {
      var s = ex.state();
      return s.open && s.folder === target && s.list.some(function (x) { var f = ex.file(x.id); return f && f.img === main; });
    }
    function check() {
      if (saved && !finished && seen()) advance(true);
    }
    function advance(looked) {
      while (cur < tasks.length) {
        var type = tasks[cur].check.type;
        if (!(type === 'saved' ? saved : looked)) break;
        var i = cur++; paintTasks();
        if (ctx.split) ctx.split(i, list[i]);
      }
      if (cur >= tasks.length && !finished) { finished = true; ctx.hint(''); ctx.pass(); }
    }
    build(); paintTasks();
    poll = setInterval(function () { if (!dead) showChrome(); }, 200);

    var chromeBtn = function () { return ex.shadow.querySelector('[aria-label="Google Chrome"]'); };
    return {
      destroy: function () { dead = true; clearTimeout(unusedT); clearInterval(poll); ex.destroy(); win.destroy(); },
      state: function () { return { cur: cur, total: list.length, tasks: list, done: cur >= list.length }; },
      ready: function () { return true; },
      win: win,
      get ex() { return ex; },
      folder: folder,
      // 給引導和示範用
      menuReady: function () { var m = win.menuInfo(); return !!m && m.which === 'main' && !!win.find('ctx:另存圖片...'); },
      dialog: function () { return win.dialogOpen() && dlgOk; },
      dialogAt: function () { return win.dialogOpen() && dlgOk && dlg ? dlg.path() : null; },
      dialogGo: function (p) { if (win.dialogOpen() && dlg) dlg.go(p); },
      saved: function () { return saved; },
      locate: function (t) {
        var m = /^(web|ctx|dlg|kq|taskbar|explorer):(.*)$/.exec(t), kind = m && m[1], v = m && m[2], open = ex.state().open, n = null;
        if (kind === 'taskbar') return ex.find(t);
        if (kind === 'explorer') {
          if (!open) return ex.find('taskbar:explorer');
          if (v.indexOf('item:') === 0) { var f = ex.byName(v.slice(5), '圖片'); return f && ex.find('item:' + f.id); }
          return ex.find(v);
        }
        if (open) return chromeBtn();
        n = win.find(kind === 'web' ? v : kind === 'kq' ? v : t);
        return n && n.getClientRects().length ? n : null;
      }
    };
  };

  /* ---------- 小步驟 ---------- */
  Guide.steps.savefolder = function (el, params, api) {
    var H = api.handle, out = [], target = '圖片/' + params.folder;
    var COND = {
      menu: function () { return H.menuReady(); },
      dialog: function () { return H.dialog(); },
      dlgAt: function (v) { return H.dialogAt() === v; },
      exOpen: function () { return H.ex.state().open; },
      exAt: function (v) { var s = H.ex.state(); return s.open && s.folder === v; }
    };
    function click(t) { var n = H.locate(t); if (n && n.click) n.click(); }
    params.tasks.forEach(function (t, k) {
      var T = function () { return api.state().cur > k; };
      t.steps.forEach(function (s, j) {
        var target_ = function () { return H.locate(s.target); };
        var later = t.steps.slice(j + 1);
        var step = { say: s.say, short: s.short, why: s.why, back: s.back };
        step.done = function () {
          if (T()) return true;
          return [s].concat(later).some(function (x) {
            return !!x.done && Object.keys(x.done).every(function (key) { return COND[key](x.done[key]); });
          });
        };
        step.ghost = function (g) {
          var aim = s.do !== 'web-ctx' ? target_ : function () {
            var n = H.locate(s.target);
            if (!n) return n;
            var r = n.getBoundingClientRect(), v = H.win.view.getBoundingClientRect(), top = Math.max(r.top, v.top);
            return { left: r.left, top: top, width: r.width, height: Math.max(0, Math.min(r.bottom, v.bottom) - top) };
          };
          g.frame(aim);
          return g.move(aim, { cursor: 'arrow' }).then(function () { return s.do === 'web-ctx' ? g.rightClick() : s.do === 'dblclick' ? g.dblclick() : g.click(); });
        };
        step.apply = function () {
          if (s.do === 'web-ctx') {
            var img = H.locate(s.target), r = img.getBoundingClientRect();
            img.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + Math.min(r.height / 2, 120) }));
          } else if (s.target === 'taskbar:explorer') H.ex.openWindow();
          else if (s.target.indexOf('explorer:nav:') === 0) H.ex.go('圖片');
          else if (s.target.indexOf('explorer:item:') === 0) H.ex.go(target);
          else if (s.target.indexOf('dlg:item:') === 0) H.dialogGo(target);
          else click(s.target);
          return pause(650);
        };
        out.push(step);
      });
    });
    return out;
  };
})();
