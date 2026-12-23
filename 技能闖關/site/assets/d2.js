/* ============================================================
   電腦快手｜D2 搜尋並下載圖片（規格 §8）
   KQSearchSite()：學、練用的「搜尋」網頁（放在模擬桌面的瀏覽器裡，圖全部自己畫）。
   Checkers.realSave：過關到真的 Google 做，再把圖片交回來；
     圖片只在學生自己的瀏覽器裡檢查，不上傳、不保存。
   ============================================================ */
(function () {
  'use strict';
  var C = window.Checkers = window.Checkers || {};

  /* ---------- 模擬搜尋網頁 ---------- */
  // 圖片放在 site/D2/assets/，網頁的基準位置是 site/sim/
  // 模擬瀏覽器的網頁高度只有 250px 左右（1366×657），搜尋框和分頁排成一列
  var SITE_CSS =
    '*{box-sizing:border-box}body{margin:0;padding:8px 20px 12px;background:#FFF8EC;color:#1e293b;font:18px/1.45 "Microsoft JhengHei",sans-serif}' +
    'header{display:flex;gap:18px;align-items:center;border-bottom:2px solid #D9C9A3;padding-bottom:6px;margin-bottom:8px}' +
    'form{display:flex;gap:10px;align-items:center;margin:0}b.logo{font-size:24px;color:#1D4E89}' +
    'input{width:330px;font:20px "Microsoft JhengHei",sans-serif;padding:4px 16px;border:2px solid #A8946A;border-radius:24px;background:#FFF8EC;color:#1e293b}' +
    'input:focus{outline:4px solid #7DB8E8;border-color:#1D4E89}' +
    'button{font:700 18px "Microsoft JhengHei",sans-serif;padding:4px 18px;border:2px solid #1D4E89;border-radius:24px;background:#E3F3FD;color:#1D4E89;cursor:pointer}' +
    'nav{display:flex;gap:4px}nav button{border-color:transparent;border-radius:8px;background:none;color:#475569}' +
    'nav button.on{color:#FFF8EC;background:#1D4E89}' +
    '.grid{display:flex;flex-wrap:wrap;gap:8px 10px}' +
    '.it{width:118px;padding:0;border:2px solid #D9C9A3;border-radius:8px;background:#FFF8EC;overflow:hidden;cursor:pointer}' +
    '.it img{display:block;width:114px;height:76px;object-fit:cover}' +
    '.it span{display:block;font-size:16px;color:#475569;white-space:nowrap}' +
    '.it.ad span{background:#FFE08A;color:#1e293b;font-weight:700}' +
    '.big{display:flex;gap:18px;align-items:flex-start}.big img{height:calc(100vh - 76px);min-height:140px;max-height:380px;border:3px solid #1D4E89;border-radius:8px}' +
    '.big p{margin:0 0 10px}.r{margin:0 0 6px;cursor:pointer}.r a{color:#1D4E89;font-size:20px;text-decoration:underline}.r div{color:#475569;font-size:16px}' +
    '.r em{font-style:normal;font-weight:700;background:#FFE08A;border-radius:4px;padding:0 6px;margin-right:6px}' +
    '.note{background:#FFEBD3;border:2px solid #E0A050;border-radius:8px;padding:3px 14px;margin:0 0 6px;font-weight:700}';

  // 這段整個變成字串放進網頁裡執行
  function page() {
    var D = '../D2/assets/', tab = 'all', key = '', asked = null, big = 0;
    var $ = function (s) { return document.querySelector(s); };
    var input = $('input'), out = $('#out');
    var TEXT = { '小貓': ['小貓怎麼照顧？', '認識各種小貓', '小貓為什麼喜歡紙箱？'], '企鵝': ['企鵝住在哪裡？', '認識各種企鵝', '企鵝為什麼不怕冷？'] };
    function keyOf(q) { q = q.replace(/\s+/g, ''); return q.indexOf('企鵝') >= 0 ? '企鵝' : q.indexOf('貓') >= 0 ? '小貓' : ''; }
    function send(o) { parent.postMessage(o, '*'); }
    function state() { send({ kqpage: { q: key, tab: tab, big: !!big, focus: document.activeElement === input, asked: asked, n: big } }); }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function draw(note) {
      document.querySelectorAll('nav button').forEach(function (b) { b.className = b.getAttribute('data-tab') === tab ? 'on' : ''; });
      var h = note ? '<div class="note">' + note + '</div>' : '';
      if (asked === null) h += '<p>在上面的框框打要找的東西。</p>';
      else if (!key) h += '<div class="note">找不到「' + esc(asked) + '」。檢查看看有沒有打錯字。</div>';
      else if (tab === 'all') {
        h += '<div class="r" data-ev="ad"><em>廣告</em><a>最新球鞋大特價</a><div>限時優惠，快來看看！</div></div>';
        h += TEXT[key].map(function (t) { return '<div class="r" data-ev="text"><a>' + t + '</a><div>一篇介紹' + key + '的文章。</div></div>'; }).join('');
      } else if (big) {
        h += '<div class="big"><img data-kq="big" src="' + D + key + '_' + big + '.png?b" alt="' + key + '"><div><p><b>' + key + '</b>　大圖</p><button type="button" id="back">← 回到圖片</button></div></div>';
      } else {
        var list = [1, 2, 0, 3, 4, 5, 6];
        h += '<div class="grid">' + list.map(function (n) {
          return n ? '<button type="button" class="it" data-n="' + n + '" data-kq="thumb' + n + '"><img src="' + D + key + '_' + n + '.png?s" alt="' + key + '"><span>' + key + '的照片</span></button>'
            : '<button type="button" class="it ad" data-ev="ad" data-kq="ad"><img src="' + D + '廣告_鞋子.png" alt="廣告"><span>廣告：球鞋特價</span></button>';
        }).join('') + '</div>';
      }
      out.innerHTML = h;
      state();
    }
    function search(q) {
      q = q.trim(); if (!q) return;
      input.value = q; asked = q; key = keyOf(q); big = 0; draw();
      send({ kqev: 'search', q: q, key: key });
    }
    $('form').addEventListener('submit', function (e) { e.preventDefault(); search(input.value); });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tab],[data-n],[data-ev],#back'); if (!t) return;
      if (t.id === 'back') { big = 0; return draw(); }
      if (t.hasAttribute('data-tab')) { tab = t.getAttribute('data-tab'); big = 0; return draw(); }
      if (t.hasAttribute('data-n')) { big = +t.getAttribute('data-n'); return draw(); }
      var ev = t.getAttribute('data-ev');
      send({ kqev: ev });
      draw(ev === 'ad' ? '這是廣告，不是你要找的資料。' : '這是文字網頁。要找圖片，請點上面的「圖片」。');
    });
    // 廣告圖按右鍵也提醒
    document.addEventListener('contextmenu', function (e) { if (e.target.closest('.ad')) send({ kqev: 'ad' }); });
    input.addEventListener('focus', state);
    addEventListener('message', function (e) {
      var d = e.data || {}, r = d.kqrestore;
      if (d.kqtype) search(d.kqtype);
      if (d.kqdo === 'box') input.focus();
      // 切分頁回來網頁會重新載入：把剛才找到哪裡放回去
      if (r && asked === null) { input.value = asked = r.asked; key = r.q; tab = r.tab; big = r.n; draw(); }
    });
    setInterval(state, 250);
    draw();
    send({ kqhello: 1 });
  }

  window.KQSearchSite = function () {
    return '<html><head><style>' + SITE_CSS + '</style></head><body>' +
      '<header><form><b class="logo">搜尋</b><input data-kq="box" autocomplete="off" aria-label="搜尋框" placeholder="打要找的東西，再按 Enter"><button>搜尋</button></form>' +
      '<nav><button type="button" data-tab="all">全部</button><button type="button" data-tab="img" data-kq="tabimg">圖片</button></nav></header>' +
      '<div id="out"></div><script>(' + page.toString() + ')()<\/script></body></html>';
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
      '<div class="kq-refs d2-refimg"><img width="480" height="200" alt=""></div></div>' +
      '<div class="d2-confirm" hidden><img alt="你交回來的圖片"><div><p>這是「' + esc(kw) + '」嗎？</p>' +
      '<button type="button" class="btn btn-primary btn-lg" data-yes>是</button><button type="button" class="btn btn-lg" data-no>不是，換一張</button></div></div>';
    el.appendChild(box);

    var confirmBox = box.querySelector('.d2-confirm'), preview = confirmBox.querySelector('img'), drop = box.querySelector('#d2Drop'), input = box.querySelector('#d2File');
    function showRef(i) {
      var im = box.querySelector('.d2-refimg img');
      im.src = root + 'assets/refs/' + REFS[i][0] + '.svg'; im.alt = '範例圖：' + REFS[i][2];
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
