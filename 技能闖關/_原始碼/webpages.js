/* ============================================================
   電腦快手｜模擬瀏覽器裡的網頁（window.KQWeb）｜made by 資訊老師黃博胤
   畫在 ChromeSim 的網頁區裡，要像真的網站。網址一律用保留網域 .example / .tw 範例，
   網站名稱都是虛構的；照片用 D2 的自由授權照片（出處在 D2/assets/credits.html）。
   ============================================================ */
(function () {
  'use strict';
  if (window.KQWeb) return;

  // 本平台的小圖示（和模擬搜尋網站同一個樣子）
  var MARK = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#2563eb"/><g transform="translate(3.600 3.600) scale(.7)" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2v5"/><path d="M11 15.500V8.600a1.600 1.600 0 0 1 3.200 0v4.600l4.600 1a2 2 0 0 1 1.500 2.300L19.600 21.500h-6.200l-3.700-4.300a1.450 1.450 0 0 1 1.3-2.300z"/></g></svg>';
  var INK = ['#2563eb', '#e8590c', '#0f9d58', '#7c3aed'];
  var LOGO = '<svg width="272" height="92" viewBox="0 0 272 92" role="img" aria-label="電腦快手" font-family="\'Microsoft JhengHei\',\'Noto Sans TC\',sans-serif" font-weight="700" font-size="66">' + '電腦快手'.split('').map(function (c, i) { return '<text x="' + (3 + i * 67) + '" y="66" fill="' + INK[i] + '">' + c + '</text>'; }).join('') + '</svg>';

  function esc(s) { return window.ChromeSim.esc(s); }
  function photo(key, n, small) { return ((window.KQ && KQ.root) || '../') + 'D2/assets/' + encodeURIComponent(key) + '_' + n + (small ? '_s' : '') + '.jpg'; }
  function img(key, n, style, alt) { return '<img src="' + photo(key, n, true) + '" alt="' + esc(alt || key) + '" style="' + style + '">'; }

  var CSS = [
    '.w{min-height:100%;font:16px/1.7 "Segoe UI","Microsoft JhengHei",sans-serif;color:#202124;background:#fff}',
    '.w h1,.w h2,.w h3{line-height:1.35}',
    '.w img{display:block;object-fit:cover}',
    '.w a{cursor:pointer}',
    '.w .hd{display:flex;align-items:center;gap:28px;height:56px;padding:0 40px;font-size:14px;white-space:nowrap}',
    '.w .hd b{display:flex;align-items:center;gap:10px;font-size:20px}',
    '.w .body{padding:20px 40px}',
    '.w .lk{color:#1a57c9;text-decoration:underline;font-weight:700;font-size:20px;display:inline-block}',
    '.w .box{display:inline-block;width:260px;height:42px;border:1px solid #80868b;border-radius:6px;background:#fff8ec;padding:0 12px;line-height:40px;vertical-align:middle;white-space:nowrap;overflow:hidden;font-size:16px}',
    '.w .box.wide{width:430px}',
    '.w .box.on{border:2px solid #1a57c9;line-height:38px}',
    '.w .box.on::after{content:"";display:inline-block;width:1px;height:20px;background:#000;vertical-align:-4px;animation:wblink 1.1s steps(1) infinite}',
    '@keyframes wblink{50%{opacity:0}}',
    '.w.kq{background:#fbf1de;color:#1e293b}',
    '.w.kq .hd{background:#0f1622;color:#e6edf7}',
    '.w.kq .card{margin:28px 40px;width:620px;padding:26px 30px;border:1px solid #cbbf9f;border-radius:10px;background:#fff8ec}',
    '.w.kq .card p{margin:0 0 18px;font-size:18px}',
    '.w.pass{background:#fff8ec;text-align:center;padding-top:44px}',
    '.w.pass .big{font:700 96px/1.2 Consolas,monospace;letter-spacing:.15em}',
    '.w.note{background:#fdfaf2}',
    '.w.note .hd{border-bottom:1px solid #e8dfc8;color:#6b5310}',
    '.w.note li{margin:0 0 8px 22px}',
    '.w.sea .hd{background:#0b5c7a;color:#fff}',
    '.w.sea .body{display:flex;gap:28px}',
    '.w.sea .body>img{width:520px;height:340px;border-radius:8px}',
    '.w.sea table{border-collapse:collapse;margin-top:12px;font-size:14px}',
    '.w.sea td{border:1px solid #d5e3e8;padding:4px 16px}',
    '.w.school .hd{background:#1f7a4d;color:#fff}',
    '.w.school .news{display:flex;gap:20px;margin-top:14px}',
    '.w.school .news div{width:260px}',
    '.w.school .news img{width:260px;height:165px;border-radius:8px}',
    '.w.school .news p{font-size:14px;margin-top:6px;line-height:1.5}',
    '.w.wait{display:grid;place-content:center;justify-items:center;min-height:440px;color:#5f6368}',
    '.w .ring{width:44px;height:44px;border-radius:50%;border:4px solid #dadce0;border-top-color:#1a73e8;animation:wsp .9s linear infinite;margin-bottom:12px}',
    '@keyframes wsp{to{transform:rotate(360deg)}}',
    '.w.read .hd{border-bottom:1px solid #e1e3e1;color:#8a3b12}',
    '.w.read .body{display:flex;gap:36px}',
    '.w.read .art{width:760px}',
    '.w.read h1{font-size:28px;margin-bottom:8px}',
    '.w.read .meta{font-size:12px;color:#5f6368;margin-bottom:10px}',
    '.w.read .art p{margin:0 0 6px}',
    '.w.read .side img{width:380px;height:250px;border-radius:8px}',
    '.w.read .side p{font-size:12px;color:#5f6368;margin-top:6px}',
    '.w.read .quiz{margin-top:14px;padding:10px 16px;border:1px solid #e3d3b8;border-radius:8px;background:#fff8ec;display:flex;align-items:center;gap:14px;width:520px}',
    '.w.read .quiz .box{width:90px}',
    '.w mark{background:#ffff00;color:#000}',
    '.w mark.cur{background:#ff9632}',
    '.w.dict .hd{background:#1d4ed8;color:#fff}',
    '.w.dict .find{margin:22px 40px 0;width:640px;height:46px;border:1px solid #c4c7c5;border-radius:23px;display:flex;align-items:center;padding:0 22px}',
    '.w.dict .body{display:flex;gap:60px}',
    '.w.dict .word{width:640px}',
    '.w.dict .word h1{font-size:40px}',
    '.w.dict .word p{margin:6px 0}',
    '.w.dict .aside{width:360px;font-size:14px}',
    '.w.dict .aside div{padding:8px 0;border-bottom:1px solid #e8eaed}',
    '.w.zoo .hd{background:#2f6b3a;color:#fff}',
    '.w.zoo .row{display:flex;gap:16px;margin-top:14px}',
    '.w.zoo .row img{width:300px;height:200px;border-radius:8px}',
    /* 跳出來的視窗（網站自己放的） */
    '.fb-layer{position:absolute;inset:0;pointer-events:none;z-index:12;font:14px/1.6 "Segoe UI","Microsoft JhengHei",sans-serif;color:#202124}',
    '.fb-layer>*{pointer-events:auto}',
    '.fb-layer button{font:inherit;cursor:pointer;border:0;border-radius:6px;padding:0 20px;height:40px;white-space:nowrap}',
    '.pp-mask{position:absolute;inset:0;background:rgba(0,0,0,.6);display:grid;place-items:center}',
    '.pp{position:relative;background:#fff;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.4);text-align:center;overflow:hidden}',
    '.pp-cookie{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:24px;padding:18px 40px;background:#fff;border-top:1px solid #dadce0;box-shadow:0 -4px 18px rgba(0,0,0,.18)}',
    '.pp-cookie b{font-size:18px;display:block}',
    '.pp-cookie .t{flex:1}',
    '.fb-layer .pp-blue{background:#1a73e8;color:#fff;font-weight:700}',
    '.fb-layer .pp-line{background:#fff;color:#1a73e8;box-shadow:inset 0 0 0 1px #dadce0}',
    '.pp-ad{width:440px}',
    '.pp-ad .pic{width:440px;height:200px}',
    '.pp-ad h3{font-size:24px;margin:10px 0 0;color:#b3261e}',
    '.pp-ad p{margin:0 0 10px;color:#5f6368}',
    '.fb-layer .pp-big{background:#e8590c;color:#fff;font-weight:700;font-size:20px;height:50px;border-radius:25px;padding:0 44px;box-shadow:0 4px 0 #a83f06}',
    '.fb-layer .pp-fake{display:block;margin:14px auto 16px;background:#80868b;color:#fff;height:34px}',
    '.pp-tag{position:absolute;left:0;top:0;background:rgba(0,0,0,.55);color:#fff;font-size:11px;padding:1px 8px}',
    '.pp-x{position:absolute;right:8px;top:8px;width:26px;height:26px;border-radius:13px;background:rgba(0,0,0,.55);color:#fff;font:18px/24px Arial;cursor:pointer;text-align:center}',
    '.pp-x.l{right:auto;left:8px;top:22px}',
    '.pp-wait{position:absolute;right:8px;top:8px;background:rgba(0,0,0,.55);color:#fff;font-size:12px;padding:2px 10px;border-radius:12px}',
    '.pp-prize{width:430px;padding:20px 30px 22px;border:4px solid #f9ab00}',
    '.pp-prize h3{font-size:30px;color:#d93025;margin:4px 0}',
    '.pp-prize .red{color:#d93025;font-weight:700;margin-bottom:12px}',
    '.pp-prize .row{display:flex;justify-content:center;gap:14px}',
    '.pp-sub{width:420px;padding:24px 32px 18px}',
    '.pp-sub h3{font-size:22px;margin:0 0 6px}',
    '.fb-layer .pp-sub input{width:100%;height:42px;border:1px solid #c4c7c5;border-radius:6px;padding:0 12px;margin:12px 0;font:inherit}',
    '.pp-sub .pp-blue{width:100%}',
    '.pp-no{display:inline-block;margin-top:10px;color:#5f6368;text-decoration:underline;cursor:pointer;font-size:13px}'
  ].join('');

  /* ---------- 各個網頁 ---------- */
  function head(cls, name, items) { return '<div class="hd"><b>' + name + '</b>' + (items || []).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>'; }

  var pages = {
    // 本站的關卡頁（示範用的簡化版）
    home: function (o) {
      return '<div class="w kq">' + head('', MARK + '電腦快手', [esc(o.level)]) + '<div class="card">' + o.html + '</div></div>';
    },
    code: function () { return '<div class="w pass"><h1>密碼小卡</h1><p>今天的密碼是</p><div class="big">4821</div></div>'; },
    note: function () {
      return '<div class="w note">' + head('', '我的筆記', ['全部筆記', '標籤', '最近編輯']) + '<div class="body"><h1>我的學習筆記</h1><p style="color:#80754f;font-size:12px">最後修改：今天</p>' +
        '<ul><li>植物需要陽光、空氣和水。</li><li>葉子負責製造養分。</li><li>根會從土裡吸收水分。</li><li>下次上課要帶放大鏡。</li></ul></div></div>';
    },
    ocean: function () {
      return '<div class="w sea">' + head('', '小小海洋館', ['首頁', '展覽區', '開放時間', '交通方式']) + '<div class="body">' + img('企鵝', 4, '', '企鵝') +
        '<div style="width:520px"><h1>企鵝展區</h1><p>企鵝是不會飛的鳥，可是很會游泳。展區裡可以隔著玻璃，看牠們在水裡像飛一樣前進。</p>' +
        '<table><tr><td>開放時間</td><td>上午九點到下午五點</td></tr><tr><td>餵食秀</td><td>每天上午十點半</td></tr><tr><td>位置</td><td>二樓極地區</td></tr></table></div></div></div>';
    },
    school: function () {
      return '<div class="w school">' + head('', '晴天國小學習網', ['最新消息', '班級網頁', '學習資源', '行事曆']) + '<div class="body"><h2>最新消息</h2><div class="news">' +
        [['小貓', 2, '校園小動物觀察週開始了，記得帶觀察紀錄本。'], ['企鵝', 2, '海洋教育展在圖書室，歡迎下課去看。'], ['小貓', 5, '攝影社作品展出中，快來投票給喜歡的照片。']].map(function (x) {
          return '<div>' + img(x[0], x[1], '', x[2]) + '<p>' + x[2] + '</p></div>';
        }).join('') + '</div></div></div>';
    },
    waiting: function () { return '<div class="w wait"><div class="ring"></div><p>載入中，請稍候……</p></div>'; },
    penguin: function () {
      return '<div class="w read">' + head('', '兒童閱讀網', ['動物', '自然', '科學', '故事']) + '<div class="body"><div class="art"><h1>企鵝爸爸的任務</h1><div class="meta">自然小記者　閱讀時間三分鐘</div>' +
        '<p style="font-size:12px">皇帝企鵝生活在很冷的地方。企鵝媽媽生下蛋以後，就出海找食物。企鵝爸爸把蛋放在腳上，用肚子的皮毛蓋住，不讓蛋碰到冰。</p>' +
        '<p style="font-size:12px">爸爸們會擠在一起擋風，一等就是兩個月左右。小企鵝出生以後，媽媽帶著食物回來，換爸爸去吃飯。</p></div>' +
        '<div class="side">' + img('企鵝', 1, '', '企鵝') + '<p>照片：雪地裡的企鵝</p></div></div></div>';
    },
    box: function (o) {
      var w = '紙箱', n = 0;
      var text = ['很多貓看到紙箱，第一件事就是鑽進去。', '紙箱小小的，四面包著身體，讓貓覺得很安全。', '躲在紙箱裡，貓可以偷偷看外面，自己卻不容易被發現。',
        '天氣冷的時候，紙箱也能幫忙保暖。', '下次家裡有空紙箱，可以先留給貓玩。', '不過紙箱裡如果有釘書針或膠帶，要先拿掉。'];
      var body = text.map(function (t) {
        return '<p>' + t.split(w).reduce(function (a, b) { n++; return a + (o.mark ? '<mark data-n="' + n + '"' + (n === o.cur ? ' class="cur"' : '') + '>' + w + '</mark>' : w) + b; }) + '</p>';
      }).join('');
      return '<div class="w read">' + head('', '兒童閱讀網', ['動物', '自然', '科學', '故事']) + '<div class="body"><div class="art"><h1>貓咪為什麼愛鑽箱子</h1><div class="meta">寵物小學堂　閱讀時間兩分鐘</div>' + body +
        '<div class="quiz"><span>閱讀小測驗：「<span class="kq-qw" data-w="' + w + '"></span>」出現幾次？</span><span class="box' + (o.focus ? ' on' : '') + '" data-kq="answer">' + esc(o.typed || '') + '</span></div></div>' +
        '<div class="side">' + img('小貓', 3, '', '小貓') + '<p>照片：好奇的小貓</p></div></div></div>';
    },
    dict: function () {
      return '<div class="w dict">' + head('', '小學生線上字典', ['查單字', '部首查詢', '成語', '每日一字']) + '<div class="find">電腦</div><div class="body"><div class="word"><h1>電腦</h1><p>ㄉㄧㄢˋ　ㄋㄠˇ</p><p>英文：computer</p><p>可以照著人給的指令，很快地算數字、存資料和上網的機器。</p><p>例句：我們每個星期在電腦教室上課。</p></div>' +
        '<div class="aside"><b>大家也在查</b><div>滑鼠　mouse</div><div>鍵盤　keyboard</div><div>螢幕　monitor</div><div>網路　internet</div></div></div></div>';
    },
    zoo: function () {
      return '<div class="w zoo">' + head('', '動物小百科', ['哺乳類', '鳥類', '海洋生物', '昆蟲']) + '<div class="body"><h1>小貓的成長</h1><p>剛出生的小貓眼睛是閉著的，大約一到兩個星期才會睜開。兩個月左右就會跑會跳，最喜歡和兄弟姊妹打打鬧鬧。</p><div class="row">' +
        img('小貓', 1, '', '小貓') + img('小貓', 9, '', '小貓') + img('小貓', 10, '', '小貓') + img('小貓', 4, '', '小貓') + '</div></div></div>';
    }
  };

  // 在關卡舞台（或競速頁）裡開一個模擬瀏覽器
  function open(el, opt) {
    var box = document.createElement('div');
    box.className = 'kq-simbox';
    el.appendChild(box);
    var win = window.ChromeSim.create(box, opt);
    var st = document.createElement('style');
    st.textContent = CSS + '.kq-qw::after{content:attr(data-w)}';
    win.root.appendChild(st);
    return win;
  }

  window.KQWeb = { open: open, pages: pages, photo: photo, MARK: MARK, LOGO: LOGO };
})();
