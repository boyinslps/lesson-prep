/* ============================================================
   電腦快手｜模擬搜尋網站（window.GoogleSim）｜made by 資訊老師黃博胤
   畫在 ChromeSim 的網頁區裡：首頁、打字建議、「全部」、「圖片」、大圖預覽。
   位置和字級照真的 Google 截圖（網頁寬 1351 時），視窗變寬就照真的方式延展。
   照片清單在 photos.js（KQ_PHOTOS）。不連任何外部網站。
   用法：var g = GoogleSim.create(ChromeSim 視窗, {assets:'照片資料夾/', on:function(事件, 資料){…}});
   版面照真的搜尋網站做；標誌和網站名稱用本平台的「電腦快手」，網址用保留網域 search.example。
   ============================================================ */
(function () {
  'use strict';
  if (window.GoogleSim) return;
  // 本平台的搜尋網站標誌（自己畫的字，四個字各一色）和小圖示；不用任何別家公司的商標
  var NAME = '電腦快手', INK = ['#2563eb', '#e8590c', '#0f9d58', '#7c3aed'];
  var MARK = '<rect width="24" height="24" rx="6" fill="#2563eb"/><g transform="translate(3.600 3.600) scale(.7)" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2v5"/><path d="M11 15.500V8.600a1.600 1.600 0 0 1 3.200 0v4.600l4.600 1a2 2 0 0 1 1.500 2.300L19.600 21.500h-6.200l-3.700-4.300a1.450 1.450 0 0 1 1.300-2.300z"/></g>';

  var C = function () { return window.ChromeSim; };
  function esc(s) { return window.ChromeSim.esc(s); }
  function logo(w) { return '<svg width="' + w + '" height="' + Math.round(w * 92 / 272) + '" viewBox="0 0 272 92" role="img" aria-label="' + NAME + '" font-family="\'Microsoft JhengHei\',\'Noto Sans TC\',sans-serif" font-weight="700" font-size="66">' + NAME.split('').map(function (c, i) { return '<text x="' + (3 + i * 67) + '" y="66" fill="' + INK[i] + '">' + c + '</text>'; }).join('') + '</svg>'; }
  function gmark(s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' + MARK + '</svg>'; }

  /* ---------- 圖示 ---------- */
  var I = {
    add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
    mic: 'M12 14c1.66 0 2.990-1.340 2.990-3L15 5c0-1.660-1.340-3-3-3S9 3.340 9 5v6c0 1.660 1.340 3 3 3zm5.300-3c0 3-2.540 5.100-5.300 5.100S6.700 14 6.700 11H5c0 3.410 2.720 6.230 6 6.720V21h2v-3.280c3.280-.48 6-3.300 6-6.720z',
    search: 'M15.500 14h-.790l-.280-.270A6.470 6.470 0 0 0 16 9.500 6.500 6.500 0 1 0 9.500 16c1.610 0 3.090-.590 4.230-1.570l.270.280v.790l5 4.990L20.490 19zm-6 0C7.010 14 5 11.990 5 9.500S7.010 5 9.500 5 14 7.010 14 9.500 11.990 14 9.500 14z',
    close: 'M19 6.410 17.590 5 12 10.590 6.410 5 5 6.410 10.590 12 5 17.590 6.410 19 12 13.410 17.590 19 19 17.590 13.410 12z',
    share: 'M18 16.080c-.760 0-1.440.300-1.960.770L8.910 12.700c.05-.230.09-.460.09-.700s-.04-.470-.09-.700l7.050-4.110c.54.500 1.250.810 2.040.810 1.660 0 3-1.340 3-3s-1.340-3-3-3-3 1.340-3 3c0 .24.04.47.09.70L8.040 9.810C7.500 9.310 6.790 9 6 9c-1.660 0-3 1.340-3 3s1.340 3 3 3c.79 0 1.500-.310 2.040-.810l7.120 4.160c-.05.21-.08.43-.08.65 0 1.610 1.310 2.920 2.920 2.920s2.920-1.310 2.920-2.920-1.310-2.920-2.920-2.920z',
    bookmark: 'M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.100-.9-2-2-2zm0 15-5-2.180L7 18V5h10z',
    left: 'M15.410 7.410 14 6l-6 6 6 6 1.410-1.410L10.830 12z',
    right: 'M10 6 8.590 7.410 13.170 12l-4.580 4.590L10 18l6-6z',
    down: 'M16.590 8.590 12 13.170 7.410 8.590 6 10l6 6 6-6z',
    arrow: 'M12 4l-1.410 1.410L16.170 11H4v2h12.170l-5.580 5.590L12 20l8-8z',
    more: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    gear: 'M19.140 12.940c.04-.3.06-.610.06-.940s-.020-.640-.070-.940l2.030-1.580c.18-.140.23-.410.12-.610l-1.920-3.320c-.120-.220-.370-.290-.590-.220l-2.390.96c-.5-.380-1.030-.7-1.620-.940l-.36-2.540a.484.484 0 0 0-.480-.41h-3.84c-.240 0-.430.17-.470.41l-.36 2.54c-.590.24-1.130.57-1.620.94l-2.390-.96c-.220-.08-.470 0-.590.22L2.740 8.870c-.12.21-.08.47.12.61l2.030 1.580c-.05.3-.09.630-.09.940s.02.64.07.94l-2.030 1.580c-.18.14-.23.41-.12.61l1.920 3.320c.12.22.37.29.59.22l2.39-.96c.5.38 1.030.7 1.620.94l.36 2.540c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.540c.59-.24 1.130-.56 1.620-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.320c.12-.22.07-.47-.12-.61zM12 15.600c-1.980 0-3.600-1.620-3.600-3.600s1.620-3.600 3.600-3.600 3.600 1.620 3.600 3.600-1.620 3.600-3.600 3.600z',
    bulb: 'M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1v-1H9zm3-19C8.100 2 5 5.100 5 9c0 2.400 1.200 4.500 3 5.700V17c0 .5.4 1 1 1h6c.6 0 1-.5 1-1v-2.300c1.800-1.300 3-3.400 3-5.700 0-3.900-3.100-7-7-7zm2.850 11.100-.85.6V16h-4v-2.3l-.85-.6A4.997 4.997 0 0 1 7 9c0-2.760 2.240-5 5-5s5 2.240 5 5c0 1.630-.8 3.160-2.150 4.100z',
    clip: 'M16.500 6v11.500c0 2.210-1.790 4-4 4s-4-1.790-4-4V5a2.500 2.500 0 0 1 5 0v10.500c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.500a2.500 2.500 0 0 0 5 0V5c0-2.210-1.790-4-4-4S7 2.790 7 5v12.500c0 3.040 2.460 5.500 5.500 5.500s5.500-2.460 5.500-5.500V6z'
  };
  function ic(n, size, color) { return C().svg(I[n], size, color); }
  function stroke(d, size, color, w) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" aria-hidden="true">' + d + '</svg>'; }
  function lensIcon(s, c) { return stroke('<path d="M3.500 10.500V8a3.500 3.500 0 0 1 3.500-3.500h10A3.500 3.500 0 0 1 20.500 8v2.500M3.500 14v2a3.500 3.500 0 0 0 3.500 3.500h5"/><path d="M9.500 3h5" stroke-linecap="butt" stroke-width="2.600"/><circle cx="12" cy="12" r="3.200" fill="currentColor" stroke="none"/><circle cx="18.500" cy="18" r="2.100" fill="currentColor" stroke="none"/>', s, c, 2.1); }
  function aiSearch(s) { return stroke('<path d="M11.500 4.100a7 7 0 1 0 7.200 8M15.300 15.300 20 20"/><path d="M17 .2c.6 3 1.800 4.200 4.8 4.8-3 .6-4.200 1.8-4.8 4.8-.6-3-1.800-4.200-4.8-4.800 3-.6 4.200-1.800 4.8-4.800z" fill="currentColor" stroke="none"/>', s, null, 2); }
  // 結果頁右上的齒輪：外框加粗、中間實心
  function gearIcon(s, c) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + I.gear.split(/z\s*M12 15/)[0] + 'z" fill="none" stroke="' + c + '" stroke-width="2.500" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.400" fill="' + c + '"/></svg>'; }
  // 側欄的齒輪：八個圓齒的細線
  function railGear() {
    var d = '', k, pt = function (r, a) { a = a * Math.PI / 180; return (12 + r * Math.cos(a)).toFixed(2) + ' ' + (12 + r * Math.sin(a)).toFixed(2); };
    for (k = 0; k < 8; k++) { var a = k * 45 - 90; d += (k ? 'L' : 'M') + pt(10.6, a - 10) + 'L' + pt(10.6, a + 10) + 'L' + pt(8.4, a + 18) + 'L' + pt(8.4, a + 27); }
    return stroke('<path d="' + d + 'z" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.800"/>', 17.500, '#0a0a0a', 1.800);
  }
  function outline(d, s, c) { return stroke(d, s, c, 1.700); }
  var SHARE_O = '<circle cx="18" cy="5" r="2.600"/><circle cx="6" cy="12" r="2.600"/><circle cx="18" cy="19" r="2.600"/><path d="m8.300 10.700 7.4-4.3M8.300 13.300l7.4 4.3"/>', MARK_O = '<path d="M6 4h12v16.500L12 17.800 6 20.500z" stroke-linejoin="round"/>';
  function apps(s) { var h = ''; [6, 12, 18].forEach(function (y) { [6, 12, 18].forEach(function (x) { h += '<circle cx="' + x + '" cy="' + y + '" r="2"/>'; }); }); return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="#444746" aria-hidden="true">' + h + '</svg>'; }
  function compose() { return '<span style="display:flex;transform:translate(1px,.500px)">' + stroke('<path d="M20.500 11.500c.3 5.500-3.200 9.500-8.500 9.500S3 17.200 3 12s3.800-9 9-9c1 0 1.900.1 2.700.4"/><path d="m9.500 14.500.6-3 7-7a1.700 1.700 0 0 1 2.400 2.400l-7 7z"/>', 20, '#0a0a0a', 1.800) + '</span>'; }
  var BANANA = '<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">' +
    '<g stroke="#c98312" stroke-width=".9" stroke-linejoin="round"><path d="M16 4c0 6-4.500 10.500-14.500 8.500C3 18 12 19.500 16.500 14 19 11 19 7 18 3.500z" fill="#f4b32c"/>' +
    '<path d="M17 4.500c1 7-3.500 13.500-13.500 12.500 2.500 4.500 11 5 15-.5 2.500-3.500 2-9-.3-12.500z" fill="#fbc53d"/>' +
    '<path d="M18.200 5c3 5.500 1.500 14-7 16 3 2.500 8.500 1.500 10.500-3 2-4.5 0-10.500-2.3-13z" fill="#f2a925"/></g><path d="M16 4.500 16.500 1.500h2.300l.4 3.500z" fill="#8d5a1b"/></svg>';
  var SPARK = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="spk" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4285f4"/><stop offset="1" stop-color="#2f6be8"/></linearGradient></defs><path d="M12 1c1.200 6.500 4.500 9.800 11 11-6.500 1.200-9.800 4.500-11 11-1.200-6.5-4.500-9.800-11-11C7.500 10.800 10.800 7.500 12 1z" fill="url(#spk)"/></svg>';

  /* ---------- 虛構的來源網站（通用小圖示） ---------- */
  var GLYPH = {
    paw: '<circle cx="5" cy="7" r="1.600"/><circle cx="11" cy="7" r="1.600"/><circle cx="7" cy="4.500" r="1.500"/><circle cx="9.500" cy="4.500" r="1.500"/><path d="M8 7.500c2 0 3.600 3 2.400 4.200-.8.7-1.6 0-2.4 0s-1.600.7-2.400 0C4.400 10.500 6 7.500 8 7.500z"/>',
    leaf: '<path d="M12.500 3C6 3 3.500 6 4 10c.3 1 .8 1.600.8 1.600L3.500 13l.8.6 1.4-1.400C11 13.500 13 9 12.500 3z"/>',
    book: '<path d="M3 3.500c2-.6 3.800-.3 5 .8 1.200-1.1 3-1.400 5-.8v8.800c-2-.6-3.800-.3-5 .8-1.200-1.1-3-1.400-5-.8z"/>',
    cam: '<path d="M5.500 4 6.500 3h3l1 1H13v8.500H3V4zM8 10.700a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z" fill-rule="evenodd"/>',
    wave: '<path d="M2 6.500c2-2 3.500 1.500 6 0s4-1 6 0V9c-2-1-3.500-1.500-6 0s-4-2-6 0zM2 10.500c2-2 3.500 1.500 6 0s4-1 6 0V12c-2-1-3.500-1.500-6 0s-4-2-6 0z"/>',
    wm: '<circle cx="8" cy="5" r="2.500"/><path d="M8 8.500a4.500 4.500 0 0 1 4.500 4.500h-9A4.500 4.500 0 0 1 8 8.500z"/>',
    home: '<path d="M2.500 8 8 3l5.500 5v5h-4v-3.5h-3V13h-4z"/>'
  };
  function site(name, host, color, glyph) { return { name: name, host: host, icon: '<svg width="16" height="16" viewBox="0 0 16 16" fill="#fff" aria-hidden="true"><rect width="16" height="16" rx="4" fill="' + color + '"/>' + GLYPH[glyph] + '</svg>' }; }
  var S = {
    wm: site('Wikimedia Commons', 'commons.wikimedia.org', '#36648b', 'wm'),
    paw: site('毛孩日記', 'maohai-diary.example', '#e07b39', 'paw'),
    enc: site('動物小百科', 'animals-wiki.example', '#2e7d5b', 'book'),
    nat: site('自然觀察筆記', 'nature-notes.example', '#5a8f29', 'leaf'),
    cam: site('小小攝影社', 'photo-club.example', '#6a5acd', 'cam'),
    sea: site('海洋教室', 'ocean-class.example', '#1b87a8', 'wave'),
    pet: site('寵物生活網', 'petlife.example', '#c2477a', 'home')
  };
  var CAT_SRC = ['paw', 'wm', 'cam', 'enc', 'wm', 'pet', 'nat', 'wm'], PEN_SRC = ['enc', 'wm', 'sea', 'nat', 'wm', 'cam', 'sea', 'wm'];

  /* ---------- 內容（適合國小、事實正確） ---------- */
  var INFO = {
    '小貓': {
      lead: '<b>小貓</b>是指還沒長大的貓，一般指一歲以前的貓。剛出生的小貓眼睛是閉著的，大約一到兩個星期才會睜開，前幾個星期主要喝媽媽的奶。',
      head: '照顧小貓的重點',
      list: [['吃什麼', '出生後先喝母奶或小貓專用奶粉，大約四週大開始學吃軟的食物。不要給牠喝一般的牛奶，很多貓喝了會拉肚子。'],
        ['保暖', '小貓很怕冷，要給牠一個溫暖、安靜、可以躲起來的小窩。'],
        ['睡覺', '小貓一天大部分時間都在睡覺，睡飽了才長得好，不要一直吵牠。'],
        ['看醫生', '帶小貓給獸醫檢查，照醫生安排的時間打預防針。']],
      kTitle: '幼貓', kText: '幼貓是年紀還小的貓。牠們喜歡追著會動的東西玩，一邊玩一邊練習跳躍和抓東西。',
      entity: ['幼貓', '哺乳動物'],
      sug: ['小貓', '小貓叫聲', 1, '小貓一直叫', '小貓跳舞', '小貓熊 浣熊'],
      chips: ['短毛', 'Cats', '橘貓小時候', '寵物貓咪', '紙箱', '鴛鴦眼', '貓咪品種', '貓咪短毛', 'Profile picture', '玩耍', '無毛貓', '小白貓', '可愛貓咪', '維基百科'],
      pics: [8, 1, 9, 13, 10, 7, 4, 0, 2, 5, 15, 16, 3, 11],
      related: ['小貓照顧', '小貓品種', '小貓可愛', '小貓喝奶', '小貓什麼時候睜開眼睛'],
      docs: [['enc', '小貓怎麼照顧？剛帶回家要注意的五件事', '準備好貓砂盆、水碗和小貓飼料，先讓牠在一個安靜的房間裡慢慢熟悉新環境，不要急著抱牠。'],
        ['paw', '認識小貓的成長過程', '大約兩週睜開眼睛，三到四週開始學走路、長牙齒，兩個月左右會跑會跳，最喜歡和兄弟姊妹打打鬧鬧。'],
        ['nat', '小貓為什麼喜歡紙箱？', '紙箱小小的、暖暖的，躲在裡面讓貓覺得安全，也方便偷偷觀察外面的動靜。'],
        ['pet', '小貓可以吃什麼？哪些東西不能吃', '巧克力、洋蔥、葡萄對貓有危險，家裡的食物不要隨便餵。']],
      ask: ['小貓什麼時候睜開眼睛？', '小貓可以喝牛奶嗎？', '小貓一天要睡多久？', '小貓什麼時候開始吃飼料？'],
      more: [['enc', '小貓的鬍鬚有什麼用？', '鬍鬚可以幫小貓感覺四周有多寬，走過窄窄的地方時很有用，所以不可以剪掉。'],
        ['nat', '小貓為什麼常常舔自己？', '舔毛可以把身上清乾淨，也能讓心情放鬆，是貓咪很自然的習慣。'],
        ['paw', '陪小貓玩要注意什麼', '用逗貓棒陪牠玩，不要用手逗牠，以免牠養成抓手、咬手的習慣。'],
        ['pet', '帶小貓回家前的準備清單', '貓砂盆、飼料碗、水碗、外出籠和抓板先準備好，電線和小東西要收起來。'],
        ['enc', '小貓的爪子為什麼可以收起來？', '走路時爪子收在肉墊裡，走起來沒有聲音；要爬或抓東西時才伸出來。'],
        ['nat', '貓咪呼嚕呼嚕代表什麼？', '貓咪放鬆、舒服時常常發出呼嚕聲，有時候緊張或不舒服也會，要一起看牠的樣子。'],
        ['wm', '小貓的照片集', '收錄許多可以自由使用的小貓照片，使用時記得看清楚授權方式。']],
      ad: ['毛毛寵物百貨', 'maomao-pet.example', '寵物用品大特賣｜小貓飼料、貓砂限時優惠', '全館滿額免運費，新會員再送貓抓板。快來看看！']
    },
    '企鵝': {
      lead: '<b>企鵝</b>是不會飛的鳥。牠的翅膀像船槳，很會游泳和潛水。大部分的企鵝住在南半球，例如南極、南美洲、非洲南部和紐西蘭。',
      head: '企鵝的小知識',
      list: [['不怕冷', '企鵝身上有又密又防水的羽毛，皮膚下面還有厚厚的脂肪，可以保住身體的熱。'],
        ['吃什麼', '企鵝在海裡抓小魚、磷蝦和烏賊來吃。'],
        ['怎麼走路', '在陸地上走起路來搖搖晃晃，在雪地上會趴下來用肚子滑行。'],
        ['養寶寶', '皇帝企鵝爸爸會把蛋放在腳上保暖，大約兩個月，一直等到小企鵝出生。']],
      kTitle: '企鵝', kText: '企鵝是生活在海邊的鳥類。最大的是皇帝企鵝，身高大約一公尺；第二大的是國王企鵝。',
      entity: ['皇帝企鵝', '鳥類'],
      sug: ['企鵝', '企鵝住在哪裡', 1, '企鵝叫聲', '企鵝走路', '企鵝寶寶'],
      chips: ['雪地', 'Penguin', '巴布亞企鵝', '國王企鵝', '企鵝寶寶', '企鵝走路', '企鵝品種', '皇帝企鵝', 'Antarctica', '游泳', '潛水', '海洋動物', '可愛企鵝', '維基百科'],
      pics: [1, 4, 2, 16, 3, 8, 5, 0, 9, 14, 12, 10, 6, 7],
      related: ['企鵝住在哪裡', '企鵝種類', '企鵝寶寶', '皇帝企鵝', '企鵝為什麼不會飛'],
      docs: [['enc', '企鵝住在哪裡？不是只有南極', '有些企鵝住在冰天雪地，也有些住在比較溫暖的海邊，像是非洲南部的海灘。'],
        ['sea', '企鵝明明是鳥，為什麼不會飛？', '企鵝的翅膀又短又硬，在空中飛不起來，到了水裡卻像在「飛」一樣快。'],
        ['nat', '認識各種企鵝', '皇帝企鵝、國王企鵝、巴布亞企鵝……看嘴巴、頭上的花紋和身高就能分辨。'],
        ['cam', '小企鵝怎麼長大', '剛出生的小企鵝身上是軟軟的絨毛，還不能下水，要等換上防水的羽毛才行。']],
      ask: ['企鵝住在哪裡？', '企鵝會飛嗎？', '企鵝吃什麼？', '企鵝的蛋由誰孵？'],
      more: [['enc', '企鵝的羽毛為什麼不怕水？', '企鵝會把尾巴附近分泌的油抹在羽毛上，讓海水不容易滲進去。'],
        ['sea', '企鵝怎麼認出自己的寶寶？', '很多企鵝靠叫聲找到彼此，就算一大群擠在一起也認得出來。'],
        ['nat', '企鵝游泳有多厲害？', '企鵝在水裡比在陸地上快很多，翅膀像船槳一樣划水，還能潛到很深的地方。'],
        ['cam', '到動物園看企鵝要注意什麼', '不要敲玻璃、不要用閃光燈，安靜觀察牠們怎麼走路和游泳。'],
        ['enc', '企鵝的腳為什麼不怕冰？', '企鵝腳上的血管排列很特別，可以減少熱跑掉，站在冰上也不容易凍傷。'],
        ['nat', '企鵝為什麼要擠在一起？', '天氣很冷時，有些企鵝會靠得很近，互相擋風、保暖。'],
        ['wm', '企鵝的照片集', '收錄許多可以自由使用的企鵝照片，使用時記得看清楚授權方式。']],
      ad: ['冰冰文具館', 'bingbing-shop.example', '企鵝造型保溫杯｜週年慶特價', '超可愛企鵝杯、鉛筆盒，任選兩件打八折。']
    }
  };
  function keyOf(q) { q = String(q).replace(/\s+/g, ''); return q.indexOf('企鵝') >= 0 ? '企鵝' : q.indexOf('貓') >= 0 ? '小貓' : ''; }

  /* ---------- 樣式 ---------- */
  var CSS = [
    '.view .g{display:flow-root;position:relative;min-height:100%;font:14px/normal arial,"Microsoft JhengHei",sans-serif;color:#16171a;-webkit-font-smoothing:auto}',
    '.view .g a{color:inherit;text-decoration:none;cursor:pointer}',
    '.view .a{position:absolute;white-space:nowrap}',
    '.view .g button,.view .side button{cursor:pointer;font:inherit}',
    '.view .ib{position:absolute;display:grid;place-items:center;width:40px;height:40px;border-radius:20px}',
    '.view .ib:hover{background:#f1f3f4}',
    '.view .ul:hover{text-decoration:underline!important}',
    '.view .login{position:absolute;height:40px;width:85px;border-radius:20px;background:#0b57d0;color:#fff!important;font:500 14px/40px "Google Sans Text",Roboto,arial,"Microsoft JhengHei",sans-serif;text-align:center}',
    '.view .login:hover{background:#1b66de;box-shadow:0 1px 3px rgba(60,64,67,.3)}',
    '.view .side{position:absolute;left:0;top:0;bottom:0;width:64px;background:#f7f8fa;z-index:3}',
    '.view .side .ib{left:12px}',
    '.view .side .ib:hover{background:#eceef1}',
    /* 搜尋框 */
    '.view .sbox{position:absolute;height:52px;border:1px solid #dadce0;border-radius:26px;background:#fff;box-shadow:0 3px 10px rgba(31,31,31,.08);z-index:6}',
    '.view .sbox:hover{box-shadow:0 3px 10px rgba(31,31,31,.16)}',
    '.view .sbox.open{border-radius:26px 26px 0 0;border-bottom-color:transparent;box-shadow:0 2px 8px 1px rgba(64,60,67,.24)}',
    '.view .q{position:absolute;top:0;height:50px;border:0;outline:0;background:transparent;resize:none;overflow:hidden;white-space:nowrap;font:16px/22px arial,"Microsoft JhengHei",sans-serif;color:#16171a;padding:14px 0 0;caret-color:#000}',
    '.view .sbox .ib{top:5px;color:#16171a}',
    '.view .sbox.k-img .ib{color:#4e5059}',
    '.view .sbox .ib.lz{padding-top:2px}',
    '.view .sbox .ib.cx{padding-left:2px}',
    '.view .pill{position:absolute;top:7px;width:89px;height:36px;border-radius:18px;background:#f3f5f6;display:flex;align-items:center;gap:1px;padding-left:9px;font-size:14px;color:#16171a;white-space:nowrap}',
    '.view .pill svg{margin-right:8px}',
    '.view .pill:hover{background:#e7eaed}',
    '.view .go{position:absolute;top:7px;width:48px;height:36px;border-radius:18px;background:#336ef3;display:grid;place-items:center;color:#fff}',
    '.view .drop{position:absolute;left:-1px;right:-1px;top:50px;background:#fff;border-radius:0 0 26px 26px;box-shadow:0 4px 6px rgba(32,33,36,.28);overflow:hidden}',
    '.view .drop::before{content:"";position:absolute;left:0;right:0;top:0;border-top:1px solid #dadce0}',
    '.view .sg{position:relative;height:33px;margin-top:0;cursor:default}',
    '.view .sg svg,.view .sg img{position:absolute;left:15px;top:7px}',
    '.view .sg img{left:10px;top:8px;width:32px;height:32px;border-radius:4px;object-fit:cover}',
    '.view .sg span{position:absolute;left:49px;top:6px;font-size:16px;color:#212121;white-space:nowrap;line-height:21px}',
    '.view .sg.ent{height:48px}.sg.ent span{line-height:18px}.sg.ent small{position:absolute;left:49px;top:26px;font-size:12px;line-height:16px;color:#70757a}',
    '.view .sg:hover,.view .sg.on{background:#f3f5f6}',
    '.view .report{position:absolute;right:20px;bottom:2px;font-size:11px;line-height:12px;color:#656771;padding-bottom:6px}',
    '.view .fakebar{position:absolute;right:0;top:5px;width:15px;background:#fcfcfc}',
    '.view .fakebar i{position:absolute}',
    /* 首頁 */
    '.view .hbtn{position:absolute;top:338px;height:42px;border-radius:21px;background:#f3f5f6;display:flex;align-items:center;justify-content:center;gap:10px;white-space:nowrap;font-size:14px}',
    '.view .hbtn:hover{background:#e9ecee;box-shadow:0 1px 2px rgba(60,64,67,.2)}',
    '.view .foot{position:absolute;left:64px;right:0;height:107px;background:#fff}',
    '.view .foot .r1{position:absolute;left:0;right:0;top:0;height:51px;border-bottom:1px solid #d2d2d2;font-size:15px}',
    '.view .foot a.f{position:absolute;top:51px;line-height:40px}',
    /* 結果頁 */
    '.view .tab{position:absolute;top:107px;height:31px;font:500 14px/20px arial,"Microsoft JhengHei",sans-serif;color:#70757a!important;white-space:nowrap}',
    '.view .tab span{display:inline-block}',
    '.view .tab:hover{color:#16171a!important}',
    '.view .tab.on{color:#16171a!important;border-bottom:3px solid #16171a}',
    '.view .hr{position:absolute;right:0;top:138px;border-top:1px solid #d2d2d2}',
    '.view .chips{position:absolute;left:0;right:0;top:150px;height:74px;overflow:hidden}',
    '.view .chip{position:absolute;top:8px;height:48px;border-radius:8px;box-shadow:inset 0 0 0 1px #d2d2d2;background:#fff;font:500 14px/48px arial,"Microsoft JhengHei",sans-serif;white-space:nowrap;overflow:hidden}',
    '.view .chip img{position:absolute;left:1px;top:1px;width:46px;height:46px;border-radius:7px 0 0 7px;object-fit:cover}',
    '.view .chip:hover{background:#f5f6f7}',
    '.view .chev{position:absolute;right:0;top:8px;width:64px;height:48px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff 45%);display:flex;align-items:center;justify-content:flex-end;padding-right:12px}',
    '.view .card{position:absolute;cursor:pointer}',
    '.view .card .im{display:block;width:100%;border-radius:16px;object-fit:cover;background:#f1f3f4}',
    '.view .card .t{position:absolute;left:0;right:28px;font-size:12px;line-height:16px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.view .card .s{position:absolute;left:0;right:0;display:flex;align-items:center;gap:6px;font-size:12px;line-height:16px;color:#65676f;white-space:nowrap;overflow:hidden}',
    '.view .card .bm{position:absolute;right:0;color:#474747}',
    '.view .card:hover .t{text-decoration:underline}',
    '.view .card:hover .im{filter:brightness(.93)}',
    '.view .selbg{position:absolute;border:1px solid #0b57d0;border-radius:16px;background:#e8f0fe}',
    /* 大圖面板 */
    '.view .panel{position:absolute;z-index:4;background:#fff;border:1px solid #d2d2d2;border-radius:24px;overflow:hidden;font:14px/normal arial,"Microsoft JhengHei",sans-serif;color:#16171a}',
    '.view .pscroll{position:absolute;inset:0 3px 0 0;overflow-y:auto;overflow-x:hidden}',
    '.view .pscroll::-webkit-scrollbar{width:8px}',
    '.view .pscroll::-webkit-scrollbar-thumb{background:#babdc3;border-radius:4px}',
    '.view .pscroll::-webkit-scrollbar-track{margin:52px 0 16px}',
    '.view .phead{position:sticky;top:0;height:52px;background:#fff;z-index:2}',
    '.view .fav32{position:absolute;left:16px;top:10px;width:32px;height:32px;border-radius:16px;background:#f1f3f4;display:grid;place-items:center}',
    '.view .phead .ib{top:7px;width:40px;height:40px;margin-top:-1px;color:#65687a}',
    '.view .act svg{color:#55585e;position:relative;left:1px}',
    '.view .pimg{position:absolute;left:16px;border-radius:16px;background:#f3f5f6;overflow:hidden}',
    '.view .pimg img{display:block;margin:0 auto;height:100%;cursor:pointer}',
    '.view .lens{position:absolute;left:16px;width:36px;height:36px;border-radius:18px;background:rgba(0,0,0,.6);color:#fff;display:grid;place-items:center}',
    '.view .size{position:absolute;right:0;bottom:0;height:20px;padding:0 4px;background:rgba(32,33,36,.86);color:#fff;font-size:10px;line-height:20px;border-radius:4px 0 0 0;font-weight:700}',
    '.view .ptitle{position:absolute;left:16px;font-size:18px;line-height:24px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.view .visit{position:absolute;width:80px;height:36px;border-radius:18px;background:#0b57d0;color:#fff!important;display:flex;align-items:center;justify-content:center;gap:0;font-weight:500;padding-left:3px}',
    '.view .act{position:absolute;height:36px;border-radius:18px;background:#e8f0fe;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:500}',
    '.view .act:hover{background:#d9e6fd}',
    /* 全部 */
    '.view .ai{position:absolute;left:104px;color:#0a0a0a;font-size:16px;line-height:24px}',
    '.view .kimg{position:absolute;object-fit:cover;cursor:pointer}',
    '.view .res{position:relative;margin-bottom:30px;width:652px}',
    '.view .res .who{display:flex;align-items:center;gap:12px;height:36px}',
    '.view .res .ri{width:28px;height:28px;border-radius:14px;background:#f1f3f4;display:grid;place-items:center}',
    '.view .res .nm{font-size:14px;line-height:18px;color:#1f1f1f}',
    '.view .res .ur{font-size:12px;line-height:16px;color:#4d5156}',
    '.view .res h3{font-weight:400;font-size:20px;line-height:26px;color:#1a0dab;margin:6px 0 4px;cursor:pointer}',
    '.view .res h3:hover{text-decoration:underline}',
    '.view .res p{font-size:14px;line-height:22px;color:#474747}',
    '.view .rel{display:grid;grid-template-columns:320px 320px;gap:8px 12px;margin:14px 0 34px}',
    '.view .rel a{display:flex;align-items:center;gap:12px;height:48px;border-radius:24px;background:#f3f5f6;padding-left:16px;font-size:14px;font-weight:700}',
    '.view .rel a:hover{background:#e9ecee}',
    '.view .pager{display:flex;align-items:flex-end;justify-content:center;width:652px;gap:0;height:74px;color:#4285f4;font-size:14px}',
    '.view .pager i{font-style:normal;text-align:center;width:29px;cursor:pointer}',
    '.view .pager b{display:block;font:700 28px/36px "Microsoft JhengHei",sans-serif}',
    '.view .gfoot{background:#f2f2f2;border-top:1px solid #dadce0;color:#70757a;padding:16px 104px 20px;font-size:14px;margin-top:30px}'
  ].join('');

  function create(win, opt) {
    var photos = window.KQ_PHOTOS, A = opt.assets, on = opt.on || function () {};
    var page = win.page, root = win.root;
    var st = document.createElement('style'); st.textContent = CSS; root.appendChild(st);
    var g = document.createElement('div'); g.className = 'g'; page.appendChild(g);
    var over = document.createElement('div'); win.view.appendChild(over);    // 不跟著捲動的東西（側欄、大圖面板）
    var HOME = { view: 'home', q: '', key: '', tab: 'all', sel: -1 };
    var hist = [HOME], at = 0, gen = 0, touched = false, dead = false;
    function cur() { return hist[at]; }
    var measure = document.createElement('canvas').getContext('2d');
    function textW(t, font) { measure.font = font || '500 14px arial, "Microsoft JhengHei"'; return measure.measureText(t).width; }
    function W() { return page.clientWidth || 1351; }
    function H() { return page.clientHeight || 498; }
    function photo(key, i) { return photos[key][i]; }
    // 搜尋結果有 104 張：前 16 張照清單順序，後面挑「最久沒出現、出現最少次」的，附近不會看到同一張
    var seqs = {}, TOTAL = 104;
    function seq(key) {
      if (seqs[key]) return seqs[key];
      var n = photos[key].length, out = [], used = [], i, k, gap = 11;
      for (i = 0; i < n; i++) { out.push(i); used[i] = 1; }
      for (k = n; k < TOTAL; k++) {
        var best = -1, score = 1e9, recent = out.slice(-gap);
        for (i = 0; i < n; i++) {
          var sc = used[i] * 100 + (i * 7 + k * 5) % 23;
          if (recent.indexOf(i) < 0 && sc < score) { best = i; score = sc; }
        }
        out.push(best); used[best]++;
      }
      return (seqs[key] = out);
    }
    function shot(key, i) { return photos[key][seq(key)[i % TOTAL]]; }
    function src(key, p, small) { return A + encodeURIComponent(key) + '_' + p.n + (small ? '_s' : '') + '.jpg'; }
    function srcOf(key, i) { return S[(key === '企鵝' ? PEN_SRC : CAT_SRC)[i % 8]]; }

    /* ---------- 網址與分頁 ---------- */
    var SCA = '6fb1718d871e4d03';
    function urlOf(s) {
      if (s.view === 'home') return ['search.example/?hl=zh-TW&safe=active&zx=1797996365278'];
      var u = s.tab === 'img'
        ? 'search.example/search?safe=active&sca_esv=' + SCA + '&hl=zh-TW&sxsrf=AKL5yDg3ifXkbpFCHEPEZ_t4EQ3c4Y0ccg:1797996369544&udm=2&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpmAsnXNjF&q=' + s.q
        : 'search.example/search?q=' + s.q + '&safe=active&sca_esv=' + SCA + '&hl=zh-TW&sxsrf=AKL5yDi7JduTzjF5KYXO7y6vYQ5tuuBZJA%3A1797996368123&source=hp';
      return [u];
    }
    function chrome() {
      var s = cur();
      win.setURL(urlOf(s)[0], 'https://' + urlOf(s)[0]);
      win.setTitle(s.view === 'home' ? NAME : s.q + ' - ' + NAME + ' 搜尋', gmark(16));
      win.setNav(at > 0, at < hist.length - 1);
    }
    function go(next, silent) {
      hist = hist.slice(0, at + 1); hist.push(next); at++;
      show(true, silent ? 0 : 420);
    }
    function set(patch) { var s = {}; for (var k in cur()) s[k] = cur()[k]; for (var j in patch) s[j] = patch[j]; hist[at] = s; }
    function show(toTop, ms) {
      var mine = ++gen;
      chrome(); win.closeMenu();
      function paint() { if (mine !== gen || dead) return; if (toTop) page.scrollTop = 0; render(); }
      if (!ms) { paint(); return; }
      win.load(ms, null);
      g.innerHTML = ''; over.innerHTML = '';
      setTimeout(paint, Math.min(300, ms - 60));
    }
    function search(q) {
      q = String(q).trim(); if (!q) return;
      var key = keyOf(q), tab = cur().tab === 'img' ? 'img' : 'all';
      go({ view: 'results', q: q, key: key, tab: tab, sel: -1 });
      on('search', { q: q, key: key });
    }

    /* ---------- 搜尋框和建議 ---------- */
    function suggestions(v) {
      var k = keyOf(v);
      if (k) {
        var list = INFO[k].sug.map(function (x) { return x === 1 ? { t: INFO[k].entity[0], sub: INFO[k].entity[1], img: src(k, photos[k][1], true) } : { t: x }; });
        if (v !== k) list = [{ t: v }].concat(list.filter(function (x) { return x.t.indexOf(v) === 0 && x.t !== v; }));
        return list;
      }
      var more = { '小': ['小貓', '小狗', '小白兔', '小熊'], '企': ['企鵝', '企鵝住在哪裡'] }[v] || [v + ' 意思', v + ' 圖片', v + ' 英文'];
      return [v].concat(more).map(function (t) { return { t: t }; });
    }
    function searchBox(left, top, width, kind) {
      var s = cur(), box = document.createElement('div');
      box.className = 'sbox k-' + kind; box.style.cssText = 'left:' + left + 'px;top:' + top + 'px;width:' + width + 'px';
      box.setAttribute('data-kq', 'box');
      var R = width;
      var qx = kind === 'home' ? 48 : 20;
      var ta = '<textarea class="q" rows="1" spellcheck="false" autocomplete="off" aria-label="搜尋" style="left:' + qx + 'px"></textarea>';
      var h = ta;
      if (kind === 'home') {
        h += '<button class="ib" style="left:3px;top:5px" data-ui="新增檔案">' + ic('add', 24) + '</button><span class="idle">' +
          '<button class="ib" style="left:501px" data-ui="語音搜尋">' + ic('mic', 24) + '</button>' +
          '<button class="ib lz" style="left:541px" data-ui="以圖搜尋">' + lensIcon(22) + '</button>' +
          '<button class="pill" style="left:589px" data-ui="AI 模式">' + aiSearch(18) + 'AI 模式</button></span>' +
          '<span class="typed" hidden><button class="ib" style="left:587px" data-ui="AI 模式">' + aiSearch(20) + '</button>' +
          '<button class="go" style="left:630px" data-go="1" aria-label="搜尋">' + C().svg(I.arrow, 20) + '</button></span>';
      } else {
        var a = kind === 'img' ? [158, 133, 109, 69, 29] : [116, 93, 69, 29];
        h += '<button class="ib" style="left:' + (R - a[0] - 21) + 'px" data-clear="1" aria-label="清除">' + (kind === 'img' ? ic('close', 25) : stroke('<path d="M7 7l10 10M17 7 7 17"/>', 24, null, 2.150)) + '</button>' +
          '<i class="a" style="left:' + (R - a[1] - 1) + 'px;top:10px;height:30px;border-left:1px solid #d2d2d2"></i>' +
          '<button class="ib" style="left:' + (R - a[2] - 21) + 'px" data-ui="語音搜尋">' + ic('mic', 24) + '</button>' +
          '<button class="ib lz" style="left:' + (R - a[3] - 21) + 'px" data-ui="以圖搜尋">' + lensIcon(22) + '</button>' +
          (kind === 'img' ? '<button class="ib" style="left:' + (R - a[4] - 21) + 'px" data-go="1" aria-label="搜尋">' + ic('search', 24) + '</button>' : '');
      }
      box.innerHTML = h;
      var input = box.querySelector('.q');
      input.style.width = (kind === 'home' ? 450 : R - (kind === 'img' ? 200 : 160)) + 'px';
      input.value = s.q;
      var drop = null, items = [], sel = -1, typed = s.q;
      function close() {
        if (!drop) return;
        drop.remove(); drop = null; box.classList.remove('open'); sel = -1;
        box.style.zIndex = '';
        g.classList.remove('dropping');
        var row = g.querySelectorAll('.hbtn'); [].forEach.call(row, function (b) { b.hidden = false; });
        face();
      }
      function face() {
        if (kind !== 'home') return;
        var t = !!input.value;
        box.querySelector('.idle').hidden = t; box.querySelector('.typed').hidden = !t;
        input.style.width = (t ? 532 : 450) + 'px';
      }
      function openDrop() {
        var v = input.value.trim();
        face();
        if (!v) return close();
        typed = input.value;
        items = suggestions(v); sel = -1;
        if (!drop) { drop = document.createElement('div'); drop.className = 'drop'; box.appendChild(drop); }
        box.classList.add('open');
        var full = items.reduce(function (n, x) { return n + (x.sub ? 48 : 33); }, 5) + 26;
        var h = kind === 'home' ? Math.min(full, Math.max(150, H() - 307)) : Math.min(full, 330);
        drop.style.height = h + 'px';
        drop.innerHTML = '<div style="padding-top:5px">' + items.map(function (x, i) {
          return '<div class="sg' + (x.sub ? ' ent' : '') + '" data-s="' + i + '">' + (x.img ? '<img src="' + x.img + '" alt="">' : ic('search', 20, '#9aa0a6')) + '<span>' + esc(x.t) + '</span>' + (x.sub ? '<small>' + x.sub + '</small>' : '') + '</div>';
        }).join('') + '</div>' +
          '<span class="report" style="right:20px;bottom:0">回報不適當的預測查詢字串</span>' +
          (full > h ? '<div class="fakebar" style="height:' + (h - 6) + 'px"><i style="top:6px;left:3px;width:9px;height:7px;background:#8b8b8b;clip-path:polygon(38% 0,62% 0,100% 85%,100% 100%,0 100%,0 85%)"></i><i style="top:18px;left:3px;width:9px;height:' + Math.round((h - 41) * .493) + 'px;background:#8b8b8b;border-radius:5px"></i><i style="top:' + (h - 21) + 'px;left:3px;width:9px;height:7px;background:#8b8b8b;clip-path:polygon(0 0,100% 0,100% 15%,62% 100%,38% 100%,0 15%)"></i></div>' : '');
        [].forEach.call(g.querySelectorAll('.hbtn'), function (b) { b.hidden = true; });
      }
      function mark(i) {
        sel = i;
        [].forEach.call(drop.querySelectorAll('.sg'), function (n, k) { n.classList.toggle('on', k === i); });
        input.value = i < 0 ? typed : items[i].t;
      }
      input.addEventListener('mousedown', function () { touched = true; });
      input.addEventListener('click', function () { touched = true; input.focus(); });
      input.addEventListener('input', function () { touched = true; openDrop(); });
      input.addEventListener('keydown', function (e) {
        // 注音選字中的 Enter 不是送出
        if (e.isComposing || e.keyCode === 229) { if (e.key === 'Enter') e.preventDefault(); return; }
        if (e.key === 'Enter') { e.preventDefault(); touched = true; search(input.value); }
        else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && drop) {
          e.preventDefault();
          var n = items.length, d = e.key === 'ArrowDown' ? 1 : -1;
          mark(sel + d < -1 ? n - 1 : sel + d >= n ? -1 : sel + d);
        } else if (e.key === 'Escape') { e.preventDefault(); input.value = typed; close(); }
      });
      input.addEventListener('blur', function () { setTimeout(function () { if (drop && root.activeElement !== input) close(); }, 150); });
      box.addEventListener('mousedown', function (e) { if (e.target !== input) { e.preventDefault(); if (e.target.closest('[data-clear]')) return; touched = true; input.focus(); } });
      box.addEventListener('click', function (e) {
        var t = e.target.closest('[data-s],[data-go],[data-clear]');
        if (!t) { if (!e.target.closest('[data-ui]')) { touched = true; input.focus(); } return; }
        e.stopPropagation();
        if (t.hasAttribute('data-s')) search(items[+t.getAttribute('data-s')].t);
        else if (t.hasAttribute('data-go')) search(input.value);
        else { input.value = ''; typed = ''; close(); input.focus(); }
      });
      box.api = { input: input, type: function (v) { input.value = v; openDrop(); }, close: close };
      face();
      return box;
    }

    /* ---------- 各頁 ---------- */
    function railHTML() {
      return '<div class="side"><button class="ib" style="top:12px;left:12px" data-ui="電腦快手">' + gmark(28) + '</button>' +
        '<button class="ib" style="top:88px" data-ui="新對話">' + compose() + '</button>' +
        '<button class="ib" style="bottom:16px;left:11.500px" data-ui="設定">' + railGear() + '</button></div>';
    }
    function home() {
      var w = W(), c = (64 + w) / 2, s = cur(), h = '';
      g.style.height = Math.max(576, H()) + 'px';
      h += '<a class="a ul" data-ui="關於 電腦快手" style="left:90px;top:41px;line-height:18px">關於 電腦快手</a><a class="a ul" data-ui="電腦快手 商店" style="left:187px;top:41px;line-height:18px">電腦快手 商店</a>';
      h += '<a class="a ul" data-ui="信箱" style="left:' + (w - 243) + 'px;top:40px;font-size:13px;line-height:16px;color:#1f1f1f">信箱</a><a class="a ul" data-imghome="1" style="left:' + (w - 194) + 'px;top:40px;font-size:13px;line-height:16px;color:#1f1f1f">圖片</a>' +
        '<button class="ib" style="left:' + (w - 153) + 'px;top:28px" data-ui="應用程式">' + apps(24) + '</button><a class="login" style="left:' + (w - 105) + 'px;top:28px" data-ui="登入">登入</a>';
      h += '<div class="a" style="left:' + (c - 136) + 'px;top:102px">' + logo(272) + '</div>';
      if (s.tab === 'img') h += '<div class="a" style="left:' + (c + 76) + 'px;top:192px;font-size:16px;color:#4285f4">圖片</div>';
      h += '<div class="hbtn" style="left:' + (c - 249) + 'px;width:114px" data-ui="建立圖像">' + BANANA + '建立圖像</div>' +
        '<div class="hbtn" style="left:' + (c - 127) + 'px;width:170px" data-ui="詢問檔案相關問題">' + '<span style="display:flex;transform:rotate(45deg)">' + C().svg(I.clip, 19) + '</span>' + '詢問檔案相關問題</div>' +
        '<div class="hbtn" style="left:' + (c + 51) + 'px;width:114px" data-ui="腦力激盪">' + C().svg(I.bulb, 20) + '腦力激盪</div>' +
        '<div class="hbtn" style="left:' + (c + 173) + 'px;width:76px" data-ui="好手氣">好手氣</div>';
      h += '<a class="a ul" data-ui="更多練習" style="left:64px;right:0;top:420px;text-align:center;font-size:13px;line-height:17px;color:#1a0dab">試試看電腦快手的其他練習關卡</a>';
      var fy = Math.max(469, H() - 107);
      h += '<div class="foot" style="top:' + fy + 'px"><div class="r1"><span class="a" style="left:30px;top:16px">台灣</span></div>' +
        [['廣告', 20], ['商業', 78], ['搜尋服務的運作方式', 136]].map(function (x) { return '<a class="f a ul" data-ui="' + x[0] + '" style="left:' + x[1] + 'px;padding:0 15px">' + x[0] + '</a>'; }).join('') +
        '<a class="f a ul" data-ui="隱私權" style="right:106px;padding:0 15px">隱私權</a><a class="f a ul" data-ui="服務條款" style="right:19px;padding:0 15px">服務條款</a></div>';
      g.innerHTML = h;
      over.innerHTML = railHTML();
      var box = searchBox(c - 344, 256, 688, 'home');
      g.appendChild(box);
      if (!root.activeElement || root.activeElement === root.host) box.api.input.focus({ preventScroll: true });
    }

    function header(kind) {
      var w = W(), s = cur(), img = kind === 'img', h = '';
      if (img) h += '<a class="a" data-home="1" style="left:104px;top:35px" aria-label="電腦快手 首頁">' + logo(92) + '</a>';
      if (!img) h += '<button class="ib" style="left:' + (w - 195) + 'px;top:32px" data-ui="分享">' + ic('share', 20, '#5f6368') + '</button>';
      h += '<button class="ib" style="left:' + (w - (img ? 213 : 237)) + 'px;top:32px" data-ui="設定">' + gearIcon(22, '#5f6368') + '</button>' +
        '<button class="ib" style="left:' + (w - 153) + 'px;top:32px" data-ui="應用程式">' + apps(24) + '</button><a class="login" style="left:' + (w - 105) + 'px;top:32px" data-ui="登入">登入</a>';
      var tabs = [['AI 模式', 104, 45.1], ['全部', 173.1, 28], ['圖片', 225.1, 28], ['購物', 277.1, 28], ['影片', 329.1, 28], ['短片', 381.1, 28], ['新聞', 433.1, 28], ['更多', 485.1, 46], ['工具', img ? 547.1 : 555.1, 46]];
      tabs.forEach(function (t, i) {
        var onTab = (t[0] === '全部' && !img) || (t[0] === '圖片' && img);
        var more = i >= 7;
        h += '<a class="tab' + (onTab ? ' on' : '') + '" style="left:' + t[1] + 'px" ' + (t[0] === '全部' ? 'data-tab="all"' : t[0] === '圖片' ? 'data-tab="img" data-kq="tabimg"' : 'data-ui="' + t[0] + '"') + '><span style="margin-top:0;line-height:20px">' + t[0] + '</span>' +
          (more ? '<span style="vertical-align:top;margin:2px 0 0 2px">' + C().svg('M7 10l5 5 5-5z', 16, '#70757a') + '</span>' : '') + '</a>';
      });
      h += '<div class="hr" style="left:' + (img ? 0 : 64) + 'px"></div>';
      var box = searchBox(img ? 240 : 104, 26, img ? 725 : 861, kind);
      return { html: h, box: box, s: s };
    }

    /* --- 圖片 --- */
    function cardsLayout(sel) {
      var w = W(), panelW = Math.max(576, Math.round(w * 0.426)), panelLeft = w - panelW - 18;
      var gw = (sel >= 0 ? panelLeft : w) - 50, cols = Math.max(2, Math.round((gw + 10) / (sel >= 0 ? 243 : 262)));
      return { cols: cols, cw: (gw - (cols - 1) * 10) / cols, panelLeft: panelLeft, panelW: panelW };
    }
    function images() {
      var s = cur(), key = s.key, w = W();
      var head = header('img'), h = head.html;
      over.innerHTML = '';
      if (!key) { g.innerHTML = h + nothing(s.q, 168); g.appendChild(head.box); g.style.height = H() + 'px'; return; }
      var list = photos[key], info = INFO[key];
      // 膠囊列
      var x = 20, chips = '';
      info.chips.forEach(function (t, i) {
        var bare = !info.pics[i], cw = textW(t) + (bare ? 32 : 75), p = list.filter(function (x) { return x.n === info.pics[i]; })[0];
        if (x < w + 40) chips += '<a class="chip" data-ui="' + t + '" style="left:' + x + 'px;width:' + cw + 'px">' + (bare ? '' : '<img src="' + src(key, p, true) + '" alt="">') + '<span style="position:absolute;left:' + (bare ? 16 : 59) + 'px">' + t + '</span></a>';
        x += cw + 8;
      });
      if (s.sel >= 0) chips += '<a class="chev" data-ui="更多篩選條件">' + stroke('<path d="M9.500 6.500 15 12l-5.500 5.500"/>', 24, '#6b6e76', 1.500) + '</a>';
      h += '<div class="chips">' + chips + '</div>';
      // 瀑布流
      var L = cardsLayout(s.sel), bottom = [], i, cards = '';
      for (i = 0; i < L.cols; i++) bottom.push(235);
      // 照片不夠長就排兩輪
      seq(key).forEach(function (idx, k) {
        var p = list[idx];
        var c = 0; for (var j = 1; j < L.cols; j++) if (bottom[j] < bottom[c] - 0.5) c = j;
        if (k < L.cols) c = k;
        var left = 25 + c * (L.cw + 10), top = bottom[c], ih = Math.round(L.cw * p.r * 10) / 10, so = srcOf(key, k);
        if (k === s.sel) cards += '<div class="selbg" style="left:' + (left - 4) + 'px;top:' + (top - 4) + 'px;width:' + (L.cw + 8) + 'px;height:' + (ih + 51) + 'px"></div>';
        cards += '<div class="card" data-n="' + k + '" data-kq="thumb' + (k + 1) + '" style="left:' + left + 'px;top:' + top + 'px;width:' + L.cw + 'px;height:' + (ih + 40) + 'px">' +
          '<img class="im" loading="lazy" decoding="async" data-n="' + k + '" src="' + src(key, p, true) + '" alt="' + esc(p.t) + '" style="height:' + ih + 'px">' +
          '<div class="t" style="top:' + (ih + 6) + 'px">' + esc(p.t + (k % 3 === 0 ? '｜' + so.name + '上的照片分享' : k % 3 === 1 ? ' - ' + so.name : '')) + '</div>' +
          '<div class="s" style="top:' + (ih + 24) + 'px">' + so.icon + '<span>' + so.name + '</span></div>' +
          '<button class="bm" data-ui="儲存" style="top:' + (ih + 4) + 'px">' + ic('bookmark', 20) + '</button></div>';
        bottom[c] = top + ih + 53;
      });
      var tall = Math.max.apply(null, bottom);
      g.innerHTML = h + cards;
      g.appendChild(head.box);
      g.style.height = (tall + 20) + 'px';
      if (s.sel >= 0) panel(L);
    }
    function placePanel() {
      var pn = over.querySelector('.panel'); if (!pn) return;
      var top = Math.max(12, 232 - page.scrollTop);
      pn.style.top = top + 'px'; pn.style.height = Math.max(120, win.view.clientHeight - top - 20) + 'px';
    }
    function panel(L) {
      var s = cur(), key = s.key, list = photos[key], p = shot(key, s.sel), so = srcOf(key, s.sel);
      var pw = L.panelW, inner = pw - 34;
      var ih = Math.round(Math.max(100, Math.min(H() - 398, inner * p.r)));
      var pn = document.createElement('div');
      pn.className = 'panel'; pn.style.left = L.panelLeft + 'px'; pn.style.width = pw + 'px';
      var y = 53 + ih;
      var rel = '', cw = (inner - 16) / 3, cols = [y + 228, y + 228, y + 228];
      for (var i = 0; i < 9; i++) {
        var k = (s.sel + 1 + i) % TOTAL, q = shot(key, k), c = i % 3, hh = Math.round(cw * q.r);
        rel += '<img class="kimg" loading="lazy" data-n="' + k + '" src="' + src(key, q, true) + '" alt="' + esc(q.t) + '" style="left:' + (16 + c * (cw + 8)) + 'px;top:' + cols[c] + 'px;width:' + cw + 'px;height:' + hh + 'px;border-radius:12px">';
        cols[c] += hh + 8;
      }
      var half = (inner - 12) / 2;
      pn.innerHTML = '<div class="pscroll"><div style="position:relative;height:' + (Math.max.apply(null, cols) + 16) + 'px">' +
        '<div class="phead"><span class="fav32">' + so.icon + '</span><a class="a ul" data-ui="' + so.name + '" style="left:60px;top:19px;font-weight:500">' + so.name + '</a>' +
        '<button class="ib" data-step="-1" aria-label="上一張" style="left:' + (pw - 202) + 'px">' + ic('left', 28) + '</button>' +
        '<button class="ib" data-step="1" aria-label="下一張" style="left:' + (pw - 154) + 'px">' + ic('right', 28) + '</button>' +
        '<button class="ib" data-ui="更多選項" style="left:' + (pw - 106) + 'px">' + ic('more', 24) + '</button>' +
        '<button class="ib" data-close="1" aria-label="關閉" style="left:' + (pw - 58) + 'px">' + ic('close', 24) + '</button></div>' +
        '<div class="pimg" style="top:52px;width:' + inner + 'px;height:' + ih + 'px"><img data-kq="big" src="' + src(key, p) + '" alt="' + esc(p.t) + '"><span class="size">' + p.w.toLocaleString('en-US') + ' × ' + p.h.toLocaleString('en-US') + '</span></div>' +
        '<button class="lens" data-ui="智慧鏡頭" style="left:32px;top:' + (y - 52) + 'px">' + lensIcon(22) + '</button>' +
        '<div class="ptitle" style="top:' + (y + 22) + 'px;width:' + (inner - 92) + 'px">' + esc(p.t) + ' - ' + so.name + '</div>' +
        '<a class="visit" data-ui="造訪" style="left:' + (pw - 98) + 'px;top:' + (y + 16) + 'px">造訪' + ic('right', 18) + '</a>' +
        '<button class="act" data-ui="分享" style="left:16px;width:' + half + 'px;top:' + (y + 68) + 'px">' + outline(SHARE_O, 18) + '分享</button>' +
        '<button class="act" data-ui="儲存" style="left:' + (28 + half) + 'px;width:' + half + 'px;top:' + (y + 68) + 'px">' + outline(MARK_O, 21) + '儲存</button>' +
        '<div class="a" style="left:16px;top:' + (y + 120) + 'px;font-size:12px;color:#65676f">圖片可能受版權保護。<a class="ul" data-ui="瞭解詳情" style="color:#1a0dab">瞭解詳情</a></div>' +
        '<div class="a" style="left:16px;top:' + (y + 190) + 'px;font-size:16px;font-weight:700">相關圖片</div>' +
        rel + '</div></div>';
      over.appendChild(pn);
      win.setProfile('icon');
      placePanel();
    }

    /* --- 全部 --- */
    function nothing(q, top) {
      return '<div class="ai" style="top:' + top + 'px;width:640px;font-size:14px;line-height:22px"><p style="margin-bottom:14px">找不到和「<b>' + esc(q) + '</b>」相符的搜尋結果。</p><p>建議：</p><p style="padding-left:24px">• 請檢查有無錯別字。<br>• 試試其他關鍵字。<br>• 試試更常見的關鍵字。</p></div>';
    }
    function resRow(so, path, title, text, ev) {
      return '<div class="res"><div class="who"><span class="ri">' + so.icon + '</span><div><div class="nm">' + so.name + '</div><div class="ur">https://www.' + so.host + ' › ' + path + '</div></div></div>' +
        '<h3 data-ev="' + ev + '">' + title + '</h3><p>' + text + '</p></div>';
    }
    function all() {
      var s = cur(), key = s.key, w = W();
      var head = header('all');
      over.innerHTML = railHTML();
      g.innerHTML = head.html; g.appendChild(head.box);
      var div = document.createElement('div'); div.style.display = 'flow-root';
      if (!key) { div.innerHTML = nothing(s.q, 168); g.appendChild(div); g.style.height = H() + 'px'; return; }
      var info = INFO[key], list = photos[key];
      g.style.height = 'auto';
      var h = '<div class="a" style="left:104px;top:168px">' + SPARK + '</div><div class="a" style="left:134px;top:172px;font-weight:500;line-height:16px">AI 摘要</div>';
      h += '<div style="position:relative;margin:208px 0 0 104px;width:708px;color:#0a0a0a;font-size:16px;line-height:24px">' +
        '<div class="aitext" style="height:' + (s.more ? 'auto' : '270px') + ';overflow:hidden">' +
        '<p>' + info.lead + ' <span style="display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 8px;border-radius:10px;background:#eef0f5;font-size:11px;font-weight:700;color:#45464f;vertical-align:1px">維基百科<span style="font-weight:400">+2</span></span></p><p style="font-size:20px;font-weight:700;line-height:28px;margin:16px 0 14px">' + info.head + '</p>' +
        '<ul style="list-style:none">' + info.list.map(function (x) { return '<li style="position:relative;padding-left:22px;margin-bottom:12px"><i style="position:absolute;left:4px;top:10px;width:5px;height:5px;border-radius:3px;background:#0a0a0a"></i><b>' + x[0] + '</b>：' + x[1] + '</li>'; }).join('') + '</ul></div>' +
        (s.more ? '' : '<div style="height:57px;margin-top:-57px;position:relative;background:linear-gradient(rgba(255,255,255,0),#fff)"></div>') +
        '<button data-more="1" style="display:flex;align-items:center;justify-content:center;gap:8px;width:708px;height:50px;border:1px solid #a3c9ff;border-radius:25px;background:#fff;font-weight:500;font-size:14px;color:#001d35">' + (s.more ? '顯示較少' : '顯示更多') + ic('down', 20, '#0b57d0') + '</button></div>';
      // 右邊的知識面板
      var K = [[888, 224, 213, 119, '16px 0 0 0'], [1103, 224, 213, 119, '0 16px 0 0'], [888, 345, 299, 119, '0 0 0 16px'], [1189, 345, 127, 119, '0 0 16px 0']];
      h += '<i class="a" style="left:867px;top:162px;height:420px;border-left:1px solid #d2d2d2"></i>' +
        '<div class="a" style="left:888px;top:172px;font-size:28px;font-weight:500;line-height:36px">' + info.kTitle + '</div>' +
        '<button class="ib" style="left:1286px;top:172px" data-ui="更多選項">' + ic('more', 16) + '</button>' +
        K.map(function (r, i) { return '<img class="kimg" data-ui="圖片" src="' + src(key, list[[5, 1, 3, 6][i]], true) + '" alt="" style="left:' + r[0] + 'px;top:' + r[1] + 'px;width:' + r[2] + 'px;height:' + r[3] + 'px;border-radius:' + r[4] + '">'; }).join('') +
        '<div class="a" style="left:888px;top:478px;width:420px;white-space:normal;line-height:22px">' + info.kText + '</div>';
      h += '<span class="a" data-ui="圖片" style="left:1261px;top:410px;width:40px;height:40px;border-radius:20px;background:rgba(0,0,0,.65);color:#fff;display:grid;place-items:center">' + stroke('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m7 16.500 3.500-4 2.500 2.800 1.800-2 2.700 3.200"/>', 20) + '</span>';
      // 贊助商廣告與一般結果
      var ad = info.ad;
      h += '<div style="margin:44px 0 0 104px;width:652px">' +
        '<div data-kq="ad" data-ev="ad" style="cursor:pointer"><div style="font-size:16px;font-weight:700;margin-bottom:16px;color:#1f1f1f">贊助商搜尋結果</div>' +
        resRow({ name: ad[0], host: ad[1], icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="#5f6368"><path d="M19 6h-2a5 5 0 0 0-10 0H5L3 21h18zm-10 0a3 3 0 0 1 6 0z"/></svg>' }, 'sale', ad[2], ad[3], 'ad') + '</div>' +
        '<div style="border-top:1px solid #d2d2d2;margin:-6px 0 26px"></div>' +
        info.docs.slice(0, 2).map(function (d, i) { return resRow(S[d[0]], 'article › ' + (1024 + i * 37), d[1], d[2], 'text'); }).join('') +
        '<div style="font-size:20px;line-height:26px;margin-bottom:10px">其他人也問了</div><div style="margin-bottom:30px">' + info.ask.map(function (t) {
          return '<button data-ui="展開問題" style="display:flex;align-items:center;justify-content:space-between;width:652px;height:49px;border-top:1px solid #d2d2d2;font-size:16px;color:#1f1f1f;text-align:left">' + t + ic('down', 24, '#70757a') + '</button>';
        }).join('') + '</div>' +
        '<div style="font-size:20px;line-height:26px;margin-bottom:14px">圖片</div><div style="display:flex;gap:8px;margin-bottom:34px">' + [2, 4, 7, 9].map(function (i) {
          return '<img data-ui="圖片" loading="lazy" alt="' + esc(list[i].t) + '" src="' + src(key, list[i], true) + '" style="width:157px;height:157px;object-fit:cover;border-radius:12px;cursor:pointer">';
        }).join('') + '</div>' +
        info.docs.slice(2).concat(info.more).map(function (d, i) { return resRow(S[d[0]], 'article › ' + (1098 + i * 37), d[1], d[2], 'text'); }).join('') +
        resRow({ name: '維基百科', host: 'zh.wikipedia.org', icon: '<b style="font:700 13px serif">W</b>' }, 'wiki', (key === '小貓' ? '貓' : '企鵝') + ' - 維基百科，自由的百科全書', info.kText, 'text') +
        '<div style="font-size:20px;line-height:26px">其他人也搜尋了以下項目</div><div class="rel">' + info.related.map(function (r) { return '<a data-rel="' + r + '">' + ic('search', 20, '#474747') + r + '</a>'; }).join('') + '</div>' +
        '<div class="pager">' + ['電', '腦', '快', '快', '快', '快', '快', '手'].map(function (c, i) {
          var color = INK[i < 2 ? i : i === 7 ? 3 : 2];
          return '<i data-ui="下一頁"><b style="color:' + color + '">' + c + '</b>' + (i >= 2 && i <= 6 ? i - 1 : '&nbsp;') + '</i>';
        }).join('') + '<a class="ul" data-ui="下一頁" style="margin-left:16px;font-weight:700">下一頁</a></div></div>' +
        '<div class="gfoot">台灣　·　說明　·　傳送意見　·　隱私權　·　條款</div>';
      div.innerHTML = h;
      g.appendChild(div);
    }

    function render() {
      var s = cur();
      // 重畫前先記住打到一半的字
      var old = g.querySelector('.sbox'), typing = old && root.activeElement === old.api.input ? old.api.input.value : null;
      // 捲軸要先決定，版面寬度才算得準
      page.style.overflowY = (s.view === 'home' ? H() < 576 : !!s.key) ? 'scroll' : 'hidden';
      if (s.view === 'home') home(); else if (s.tab === 'img') images(); else all();
      if (typing != null && typing !== s.q) { var box = g.querySelector('.sbox'); box.api.input.focus({ preventScroll: true }); box.api.type(typing); }
    }

    /* ---------- 點擊 ---------- */
    function select(n) { var was = cur().sel; set({ sel: n }); render(); if (was < 0 || n >= 0) on('big', n); }
    function click(e) {
      var t = e.target.closest('[data-ui],[data-tab],[data-n],[data-ev],[data-home],[data-imghome],[data-close],[data-step],[data-rel],[data-more]');
      if (!t || e.target.closest('.sbox') && !t.hasAttribute('data-ui')) return;
      e.preventDefault();
      if (t.hasAttribute('data-ui')) return on('unused', t.getAttribute('data-ui'));
      if (t.hasAttribute('data-home')) return go(HOME);
      if (t.hasAttribute('data-imghome')) { go({ view: 'home', q: '', key: '', tab: 'img', sel: -1 }); return; }
      if (t.hasAttribute('data-tab')) {
        var tab = t.getAttribute('data-tab');
        if (tab !== cur().tab) { go({ view: 'results', q: cur().q, key: cur().key, tab: tab, sel: -1 }); on('tab', tab); }
        return;
      }
      if (t.hasAttribute('data-n')) return select(+t.getAttribute('data-n'));
      if (t.hasAttribute('data-close')) { set({ sel: -1 }); return render(); }
      if (t.hasAttribute('data-step')) { var n = TOTAL; return select((cur().sel + +t.getAttribute('data-step') + n) % n); }
      if (t.hasAttribute('data-rel')) return search(t.getAttribute('data-rel'));
      if (t.hasAttribute('data-more')) { set({ more: !cur().more }); return render(); }
      on(t.getAttribute('data-ev'));
    }
    g.addEventListener('click', click);
    over.addEventListener('click', click);
    page.addEventListener('scroll', placePanel);
    // 面板上滾輪到底時不要帶著後面的網頁捲
    over.addEventListener('wheel', function (e) { if (e.target.closest('.side')) page.scrollTop += e.deltaY; }, { passive: true });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && cur().sel >= 0 && !win.menuInfo() && !win.dialogOpen()) { set({ sel: -1 }); render(); }
    });

    /* ---------- 右鍵選單 ---------- */
    function M(label, icon) { return { label: label, icon: icon }; }
    var IMG_MENU = [M('在新分頁中開啟連結'), M('在新視窗中開啟連結'), M('在分割畫面開啟連結', 'split'), M('在無痕視窗中開啟連結'), '-', M('為這張圖片建立 QR 圖碼', 'qr'), M('另存連結為...'), M('複製連結網址'), '-', M('在新分頁中開啟圖片'), M('另存圖片...'), M('複製圖片'), M('複製圖片網址'), M('使用 Google 智慧鏡頭搜尋這張圖片', 'lens'), '-', M('檢查')];
    var LINK_MENU = [M('在新分頁中開啟連結'), M('在新視窗中開啟連結'), M('在分割畫面開啟連結', 'split'), M('在無痕視窗中開啟連結'), '-', M('另存連結為...'), M('複製連結網址'), '-', M('檢查')];
    var PAGE_MENU = [M('返回'), M('下一頁'), M('重新載入'), '-', M('另存新檔...'), M('列印...'), '-', M('檢視網頁原始碼'), M('檢查')];
    function contextmenu(e) {
      if (e.target.matches('textarea,input')) return;
      e.preventDefault();
      var f = win.frame.getBoundingClientRect(), s = cur();
      var x = e.clientX - f.left, y = e.clientY - f.top;
      var t = e.target, img = t.closest('img'), info = { target: 'page' }, items = PAGE_MENU;
      var card = t.closest('.card'), big = t.closest('[data-kq=big]');
      if (big) info = { target: 'big', key: s.key, i: s.sel };
      else if (card && img) info = { target: 'thumb', key: s.key, i: +card.getAttribute('data-n') };
      else if (t.closest('[data-ev=ad]')) info = { target: 'ad' };
      else if (img && img.hasAttribute('data-n')) info = { target: 'thumb', key: s.key, i: +img.getAttribute('data-n') };
      else if (t.closest('a,h3,.card')) info = { target: 'link' };
      else if (img) info = { target: 'other' };
      if (info.target === 'big' || info.target === 'thumb' || info.target === 'other') items = IMG_MENU;
      else if (info.target === 'link' || info.target === 'ad') items = LINK_MENU;
      if (info.i != null) { var p = shot(info.key, info.i); info.name = info.target === 'big' ? p.f : 'images.jpg'; info.kb = info.target === 'big' ? p.kb : 18; }
      if (info.target === 'other') info.name = 'images.jpg';
      win.menu(items, x, y, function (it) { pick(it.label, info); }, info);
      on('menu', info);
    }
    g.addEventListener('contextmenu', contextmenu);
    over.addEventListener('contextmenu', contextmenu);
    function pick(label, info) {
      if (label === '返回') return back();
      if (label === '下一頁') return forward();
      if (label === '重新載入') return show(false, 420);
      if (label === '另存圖片...') {
        on('savedialog', info);
        win.saveDialog({
          name: info.name,
          onSave: function (name) { win.download({ name: name, size: (info.kb || 24) + ' KB' }); on('saved', { info: info, name: name }); },
          onCancel: function () { on('cancel', info); }
        });
        return;
      }
      if (label.indexOf('在新分頁中開啟') === 0) win.ghostTab(label.indexOf('圖片') > 0 ? (info.name || '圖片') : NAME, 900);
      on('pick', { label: label, info: info });
    }
    function back() { if (at > 0) { at--; show(true, 250); } }
    function forward() { if (at < hist.length - 1) { at++; show(true, 250); } }

    var rw = 0, rh = 0;
    var ro = window.ResizeObserver ? new ResizeObserver(function () {
      var w = win.view.clientWidth, h = win.view.clientHeight;
      if (!w || (w === rw && h === rh)) return;
      var first = !rw; rw = w; rh = h;
      if (!first && g.firstChild) render();
    }) : null;
    if (ro) ro.observe(win.view);
    show(true, 0);

    return {
      back: back, forward: forward,
      reload: function () { show(false, 500); },
      omnibox: function (v) { search(v.replace(/^https?:\/\/(www\.)?search\.example\/.*[?&]q=([^&]*).*$/, '$2')); },
      search: search,
      // 給引導和示範用
      state: function () {
        var s = cur(), box = g.querySelector('.sbox');
        var focus = touched && !!box && root.activeElement === box.api.input;
        return { q: s.view === 'results' ? s.key : '', tab: s.tab, big: s.view === 'results' && s.tab === 'img' && s.sel >= 0 && !!s.key, focus: focus, n: s.sel };
      },
      click: function (id) {
        var n = win.find(id); if (!n) return;
        if (id === 'box') { touched = true; n.api.input.focus({ preventScroll: true }); return; }
        n.click();
      },
      // 示範打字：一個字一個字出現，最後送出
      type: function (text) {
        var box = g.querySelector('.sbox'); if (!box) return Promise.resolve();
        var chars = Array.from(text), i = 0;
        box.api.input.focus({ preventScroll: true });
        return new Promise(function (res) {
          (function next() {
            if (dead) return res();
            if (i >= chars.length) return setTimeout(function () { if (!dead) search(text); res(); }, 700);
            box.api.type(chars.slice(0, ++i).join(''));
            setTimeout(next, 380);
          })();
        });
      },
      contextmenu: function (id) {
        var n = win.find(id); if (!n) return;
        var r = n.getBoundingClientRect();
        n.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 2 }));
      },
      destroy: function () { dead = true; gen++; if (ro) ro.disconnect(); }
    };
  }

  window.GoogleSim = { create: create, keyOf: keyOf };
})();
