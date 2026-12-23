/* ============================================================
   電腦快手｜模擬 Windows 11 檔案總管（window.ExplorerSim）｜made by 資訊老師黃博胤
   可重用：標題列、命令列、導覽列、搜尋、左欄、詳細資料清單、狀態列、
   右鍵選單（win11｜classic）、改名框、提示視窗、記事本、相片、工作列。
   全部放在 Shadow DOM 裡，不吃本站的樣式，也不放任何本站元素。
   尺寸照真的檔案總管（Windows 11，100% 縮放）。

   用法：
     var ex = ExplorerSim.create(容器, {
       files: [{name, size, date, text, img}],  // 下載資料夾的內容
       folders: {'圖片':[…], '圖片/花':[…]},
       home:'常用', recent:[…], closed:true,     // 從工作列打開時在「常用」；一開始沒開
       // 有另一個瀏覽器視窗時呼叫 setBrowser({running, active})：點工作列改成送 taskbar 事件     // 其他資料夾；子資料夾項目寫 {name, folder:true}
       menu: 'win11' | 'classic', taskbar: true, path: ['本機','下載'],
       clock: '2026-10-12T09:30:00', blurCommit: true,
       on: function (事件, 資料) {}
     });
   事件：rename、dialog、invalid、delete、undo、open、navigate、close、reopen、unused、change
   定位（給引導和測試）：ex.find('item:<id>'｜'icon:<id>'｜'menu:重新命名'｜'rename'｜'taskbar:explorer'｜'nav:下載'｜'dlg:no')
   ============================================================ */
(function () {
  'use strict';
  if (window.ExplorerSim) return;

  /* ---------- 圖示（照真的樣子自己畫） ---------- */
  function S(w, h, body, vb) { return '<svg width="' + w + '" height="' + h + '" viewBox="' + (vb || '0 0 ' + w + ' ' + h) + '" fill="none" aria-hidden="true">' + body + '</svg>'; }
  var G = '#646464', B = '#2384d6', D = '#cbcbcb', DB = '#c0ddf2';
  var FOLDER = '<path d="M.5 2.2Q.5 1 1.7 1h4.1q.6 0 1 .4L8.2 2.8h6.6q.7 0 .7.8V5H.5z" fill="#e8a317"/><path d="M.5 4.6q0-.8.8-.8h13.4q.8 0 .8.8v8.6q0 .8-.8.8H1.3q-.8 0-.8-.8z" fill="url(#exf)"/>';
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="exf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe394"/><stop offset="1" stop-color="#fcc937"/></linearGradient>' +
    '<linearGradient id="exb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#36c3e8"/><stop offset="1" stop-color="#0b64b8"/></linearGradient>' +
    '<linearGradient id="exg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35d39a"/><stop offset="1" stop-color="#0a9d8f"/></linearGradient>' +
    '<linearGradient id="exd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9cbe0"/><stop offset="1" stop-color="#6d8aad"/></linearGradient>' +
    '<linearGradient id="exw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fd0f7"/><stop offset="1" stop-color="#0a68c8"/></linearGradient>' +
    '<linearGradient id="exm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7a15c"/><stop offset="1" stop-color="#c2547f"/></linearGradient>' +
    '<linearGradient id="exv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b064e8"/><stop offset="1" stop-color="#5a3db8"/></linearGradient>' +
    '</defs></svg>';
  var PAGE = '<path d="M1.500.500h8.500L13.500 4v11.500h-12z" fill="#fff" stroke="#969696"/><path d="M10 .500V4h3.500" stroke="#969696"/>';
  var IC = {
    folder: S(15, 14, FOLDER, '0 0 16 15'),
    txt: S(16, 16, PAGE + '<path d="M3.500 4h8M3.500 6.500h8M3.500 9h8M3.500 11.500h8" stroke="#a2a2a2" stroke-width="1"/>'),
    img: S(16, 16, PAGE + '<path d="M3.500 4h8v8h-8z" fill="#1673c5"/><path d="M3.500 12l3.200-4.200 2.300 2.800 1-1.100 1.5 2.500z" fill="#fff"/><circle cx="9.500" cy="6" r="1" fill="#fff"/>'),
    audio: S(16, 16, PAGE + '<circle cx="6.200" cy="11" r="1.900" fill="#e8743b"/><path d="M8 11V4.200l3.200 1.400V7L8.900 6" stroke="#e8743b" stroke-width="1.300"/>'),
    zip: S(16, 16, '<path d="M.500 3q0-1.200 1.200-1.200h4.100L8.200 3.500h6.600q.7 0 .7.800v9.900q0 .8-.8.8H1.300q-.8 0-.8-.8z" fill="url(#exf)"/><path d="M8.800 3.500v8" stroke="#6b5a2a" stroke-width="2.200" stroke-dasharray="1 1"/><rect x="7.500" y="10" width="2.600" height="3.400" rx=".6" fill="#8a7a4a"/>'),
    /* 左欄 */
    home: S(16, 16, '<path d="M2.800 7.200V14.500q0 .6.600.6h3V10.500h3.200v4.600h3q.6 0 .6-.6V7.200L8 3z" fill="#b9b9b9"/><path d="M.900 7.800 8 1.600l7.100 6.200" stroke="#e2670f" stroke-width="1.900"/>'),
    desktop: S(16, 16, '<rect x=".500" y="2" width="15" height="12" rx="1.200" fill="url(#exb)"/><path d="M2.300 4h1.200M2.300 6h1.200M11 12.500h3" stroke="#e8f7ff" stroke-width="1.100"/>'),
    downloads: S(16, 16, '<path d="M8 1.200v10M3.800 7.400 8 11.600l4.200-4.200" stroke="url(#exg)" stroke-width="2"/><path d="M2.500 14.800h11" stroke="#14a892" stroke-width="1.700"/>'),
    documents: S(16, 16, '<rect x="2.500" y=".500" width="11" height="15" rx="1" fill="url(#exd)"/><path d="M5 6h6M5 8.500h6M5 11h6" stroke="#fff" stroke-width="1.200"/><path d="M9 3.200h2.200v1.600H9z" fill="#fff"/>'),
    pictures: S(16, 16, '<rect x=".800" y=".800" width="14.4" height="14.4" rx="1.400" fill="url(#exw)"/><path d="M2 15.200 8 8.600l6 6.6z" fill="#fff"/><circle cx="11.600" cy="4.600" r="1.400" fill="#fff"/>'),
    music: S(16, 16, '<circle cx="8" cy="8" r="7.600" fill="url(#exm)"/><circle cx="6.200" cy="10.800" r="1.800" fill="#fff"/><path d="M8 10.800V3.800l3 1.600" stroke="#fff" stroke-width="1.400"/>'),
    videos: S(16, 16, '<rect x="1.500" y="1" width="13" height="14" rx="1.400" fill="url(#exv)"/><path d="M6 5.200 11 8l-5 2.800z" fill="#fff"/><path d="M3 3h1M3 6.500h1M3 10h1M3 13h1M12 3h1M12 6.500h1M12 10h1M12 13h1" stroke="#fff" stroke-width="1.100"/>'),
    pc: S(16, 16, '<rect x=".600" y="1.600" width="14.800" height="10.400" rx="1" fill="url(#exb)" stroke="#2d5670" stroke-width=".8"/><path d="M8 12.200v2.300M4.800 14.800h6.400" stroke="#56646e" stroke-width="1.300"/>'),
    drive: S(16, 16, '<rect x=".500" y="8" width="15" height="5.500" rx="1" fill="#6f7478"/><path d="M1.500 9h13v1.200h-13z" fill="#b9bdc1"/><circle cx="13" cy="11.800" r=".8" fill="#7ee36a"/><path d="M2.200 1.500h2.700v2.700H2.200zM5.400 1.500h2.700v2.700H5.400zM2.200 4.700h2.700v2.700H2.200zM5.4 4.7h2.700v2.700H5.400z" fill="#1c8ad6"/>'),
    network: S(16, 16, '<rect x="1" y="2" width="11" height="8" rx=".8" fill="url(#exb)"/><rect x="5" y="6.500" width="10.500" height="7.500" rx=".8" fill="url(#exw)" stroke="#fff" stroke-width=".8"/><path d="M10.200 14v1.200M7.800 15.500h5" stroke="#56646e"/>'),
    pin: S(12, 12, '<path d="M7 .800 11.200 5l-1 .4-2 2-.1 2.700-1.1.6L4.600 8.300 1.600 11.400 1 11l3-3.100L1.400 5.500 2 4.400l2.700-.1 2-2.100z" fill="#8a8f93"/>'),
    down: S(10, 10, '<path d="M1.500 3.200 5 6.800l3.500-3.600" stroke="#333" stroke-width="1.200"/>'),
    right: S(10, 10, '<path d="M3.200 1.500 6.800 5 3.200 8.500" stroke="#7a7a7a" stroke-width="1.100"/>'),
    crumb: S(8, 10, '<path d="M2.500 2 5.500 5l-3 3" stroke="#555" stroke-width="1.100"/>'),
    /* 標題列 */
    min: S(10, 10, '<path d="M0 5.500h10" stroke="#8c8c8c"/>'),
    max: S(10, 10, '<rect x=".500" y=".500" width="9" height="9" rx="1" stroke="#8c8c8c"/>'),
    restore: S(10, 10, '<rect x=".500" y="2.500" width="7" height="7" rx="1" stroke="#8c8c8c"/><path d="M2.500 2.300V1.500q0-1 1-1h5q1 0 1 1v5q0 1-1 1h-.8" stroke="#8c8c8c"/>'),
    x: S(10, 10, '<path d="M.500.500l9 9M9.500.500l-9 9" stroke="#8c8c8c"/>'),
    /* 導覽列 */
    back: S(14, 14, '<path d="M13 7H1.500M7 1.500 1.500 7 7 12.500" stroke="currentColor" stroke-width="1.200"/>'),
    fwd: S(14, 14, '<path d="M1 7h11.500M7 1.500 12.500 7 7 12.500" stroke="currentColor" stroke-width="1.200"/>'),
    cv: S(8, 5, '<path d="M1 1 4 4l3-3" stroke="currentColor"/>'),
    chev: S(12, 12, '<path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="1.100"/>'),
    up: S(14, 14, '<path d="M7 13V1.500M1.500 7 7 1.500 12.500 7" stroke="currentColor" stroke-width="1.200"/>'),
    refresh: S(14, 14, '<path d="M12.300 7.200a5.300 5.300 0 1 1-1.800-4.200M10.900.700v2.600H8.3" stroke="#666" stroke-width="1.100"/>'),
    search: S(12, 12, '<circle cx="4.800" cy="4.800" r="3.800" stroke="#6b6b6b"/><path d="M7.600 7.600 11.300 11.300" stroke="#6b6b6b"/>'),
    /* 命令列：c＝線的顏色，a＝藍色強調 */
    add: function () { return S(16, 16, '<circle cx="8" cy="8" r="7" stroke="' + G + '"/><path d="M8 4.600v6.800M4.600 8h6.8" stroke="' + B + '" stroke-width="1.100"/>'); },
    cut: function (c, a) { return S(17, 19, '<path d="M4.600 1.200 12.400 14M13.400 1.200 5.600 14" stroke="' + c + '" stroke-width="1.100"/><circle cx="4.200" cy="16.200" r="2.400" stroke="' + a + '" stroke-width="1.300"/><circle cx="13.800" cy="16.200" r="2.400" stroke="' + a + '" stroke-width="1.100"/>', '0 0 18 20'); },
    copy: function (c, a) { return S(18, 18, '<path d="M5.500 6H4.800Q2.500 6 2.500 8.300v7.400Q2.500 18 4.800 18h5.4q2 0 2.3-1.800" stroke="' + c + '" stroke-width="1.300"/><rect x="6.500" y="2" width="11" height="13.500" rx="2.600" stroke="' + a + '" stroke-width="1.300"/>', '0 0 20 20'); },
    paste: function (c, a) { return S(18, 18, '<path d="M7 3H4.500Q3 3 3 4.500v12Q3 18 4.500 18H8" stroke="' + c + '" stroke-width="1.300"/><rect x="6.500" y="1.500" width="7" height="3" rx="1.200" stroke="' + c + '" stroke-width="1.200"/><path d="M13.500 3H15q1.500 0 1.500 1.500V7" stroke="' + c + '" stroke-width="1.300"/><rect x="8.500" y="7" width="9" height="11" rx="1.800" stroke="' + a + '" stroke-width="1.300"/>', '0 0 20 20'); },
    rename: function (c, a) { return S(20, 20, '<path d="M11 4.500H3.800Q2 4.500 2 6.300v7.4q0 1.800 1.800 1.8H11M15 4.500h1.200q1.8 0 1.8 1.800v7.4q0 1.8-1.8 1.8H15" stroke="' + c + '" stroke-width="1.300"/><path d="M4.800 13 7.4 6.800 10 13M5.700 11h3.400M11.500 2h3M11.500 18h3M13 2v16" stroke="' + a + '" stroke-width="1.300"/>'); },
    share: function (c, a) { return S(20, 20, '<path d="M8 4H5.500Q3 4 3 6.500v8Q3 17 5.500 17h8q2.500 0 2.5-2.5V13" stroke="' + c + '" stroke-width="1.300"/><path d="M12.500 2.500 18 7.500l-5.5 5V10q-4 0-6.500 3 .5-7.500 6.500-8z" stroke="' + a + '" stroke-width="1.300" stroke-linejoin="round"/>'); },
    trash: function (c) { return S(17, 19, '<path d="M1 4.500h16M6.500 4.200q0-2.700 2.500-2.700t2.500 2.700M3 4.700l1.200 12Q4.400 18.500 6 18.500h6q1.6 0 1.8-1.8l1.200-12M7 8.500v6M11 8.500v6" stroke="' + c + '" stroke-width="1.200"/>', '0 0 18 20'); },
    sort: function () { return S(20, 20, '<path d="M6 17V3.500M2 7.500l4-4 4 4" stroke="' + G + '" stroke-width="1.300"/><path d="M13.500 3v13.500M9.500 12.500l4 4 4-4" stroke="' + B + '" stroke-width="1.300"/>'); },
    view: function () { return S(18, 18, '<path d="M1 3.500h16M1 7.200h16M1 10.900h16M1 14.600h16" stroke="' + G + '" stroke-width="1.200"/>'); },
    more: function () { return S(18, 6, '<circle cx="2.500" cy="3" r="1.600" fill="#222"/><circle cx="9" cy="3" r="1.600" fill="#222"/><circle cx="15.500" cy="3" r="1.600" fill="#222"/>'); },
    bg: function () { return S(18, 18, '<rect x="1.500" y="2.500" width="15" height="12" rx="2" stroke="' + G + '" stroke-width="1.200"/><path d="M3 13.500 8 8.500l5 5" stroke="' + B + '" stroke-width="1.300"/><circle cx="12" cy="6.500" r="1.200" fill="' + B + '"/>'); },
    rotl: function () { return S(18, 18, '<path d="M3 2.500v5h5" stroke="' + B + '" stroke-width="1.300"/><path d="M3.500 7C8 1.500 15.500 4 15.500 9.500S10 17 6 14.500" stroke="' + G + '" stroke-width="1.300"/>'); },
    rotr: function () { return S(18, 18, '<path d="M15 2.500v5h-5" stroke="' + B + '" stroke-width="1.300"/><path d="M14.500 7C10 1.500 2.500 4 2.500 9.500S8 17 12 14.500" stroke="' + G + '" stroke-width="1.300"/>'); },
    /* 選單 */
    mOpen: S(16, 16, '<path d="M9 2h5v5M14 2 7.500 8.500M12 9.500V13q0 1-1 1H3q-1 0-1-1V5q0-1 1-1h3.500" stroke="#333" stroke-width="1.100"/>'),
    mWith: S(16, 16, '<rect x="2" y="2" width="12" height="12" rx="2" stroke="#333" stroke-width="1.100"/><path d="M2 6h12M6 6v8" stroke="#333" stroke-width="1.100"/>'),
    mStar: S(16, 16, '<path d="m8 1.800 1.900 4 4.3.5-3.2 3 .9 4.3L8 11.400l-3.9 2.2.9-4.3-3.200-3 4.300-.5z" stroke="#333" stroke-width="1.100" stroke-linejoin="round"/>'),
    mZip: S(16, 16, '<path d="M2 4q0-1 1-1h3l1.500 1.500H13q1 0 1 1V12q0 1-1 1H3q-1 0-1-1z" stroke="#333" stroke-width="1.100"/><path d="M9 6v1M9 8.500v1M9 11v1" stroke="#333" stroke-width="1.200"/>'),
    mPath: S(16, 16, '<rect x="1.500" y="3" width="13" height="10" rx="1.500" stroke="#333" stroke-width="1.100"/><path d="M4 8h1M7 8h1M10 8h2" stroke="#333" stroke-width="1.300"/>'),
    mProp: S(16, 16, '<path d="M10.500 2.500a3.500 3.500 0 0 0-3.3 4.700L2.500 12q0 2 2 1.500L9.300 8.800a3.500 3.500 0 0 0 4.4-4.5L11.500 6.500 9.500 4.500l2.2-2.2z" stroke="#333" stroke-width="1.100"/>'),
    mNote: S(16, 16, '<rect x="3" y="2" width="10" height="12" rx="1" fill="#dff0fb" stroke="#1c7fc0"/><path d="M5 6h6M5 8.500h6M5 11h4" stroke="#1c7fc0"/>'),
    mMore: S(16, 16, '<rect x="2" y="2" width="12" height="12" rx="2" stroke="#333" stroke-width="1.100"/><path d="M5 11l6-6M6.500 5H11v4.500" stroke="#333" stroke-width="1.100"/>'),
    mShare: S(20, 20, '<path d="M8 4H5.500Q3 4 3 6.500v8Q3 17 5.500 17h8q2.500 0 2.5-2.5V13M12.500 2.500 18 7.500l-5.5 5V10q-4 0-6.500 3 .5-7.500 6.500-8z" stroke="#333" stroke-width="1.200" stroke-linejoin="round"/>'),
    shield: S(16, 16, '<path d="M8 1q3 2 6.500 2.200Q14.500 12 8 15.500 1.500 12 1.500 3.200 5 3 8 1z" fill="#1183d9"/><path d="M8 1v14.500C1.500 12 1.500 3.2 1.5 3.2 5 3 8 1 8 1z" fill="#3aa0ea"/>'),
    warn: S(30, 28, '<defs><linearGradient id="exwarn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe35a"/><stop offset="1" stop-color="#f7ae0a"/></linearGradient></defs><path d="M13.200 2q1.800-2.600 3.600 0l11.800 22q1.100 2.800-1.900 2.800H3.300q-3 0-1.900-2.800z" fill="url(#exwarn)" stroke="#b07a10" stroke-width="1"/><path d="M15 9v8.800" stroke="#1d1d1d" stroke-width="2.200" stroke-linecap="round"/><circle cx="15" cy="22.400" r="1.450" fill="#1d1d1d"/>'),
    /* 工作列 */
    start: S(24, 24, '<path d="M1 1h10.500v10.500H1zM12.500 1H23v10.500H12.500zM1 12.500h10.500V23H1zM12.500 12.500H23V23H12.500z" fill="url(#exw)"/>'),
    tsearch: S(24, 24, '<circle cx="10.500" cy="10.500" r="8" stroke="#1d1d1d" stroke-width="2"/><path d="M16.500 16.500 22 22" stroke="#1d1d1d" stroke-width="2.400" stroke-linecap="round"/>'),
    texplorer: S(26, 24, '<path d="M1 4q0-2 2-2h6l3 3h11q2 0 2 2v3H1z" fill="#e8a317"/><rect x="1" y="6.500" width="24" height="16" rx="2" fill="url(#exf)"/><path d="M5 22.500v-4q0-2 2-2h12q2 0 2 2v4h-4v-2H9v2z" fill="#1c86d8"/>'),
    chrome: '<svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#fff"/><path fill="#ea4335" d="M24 2a22 22 0 0 1 19 11H24a11 11 0 0 0-10.400 7.400L5 13A22 22 0 0 1 24 2z"/><path fill="#fbbc04" d="M43 13a22 22 0 0 1-17 33l9.500-16.500a11 11 0 0 0-.3-11.500z"/><path fill="#34a853" d="M26 46A22 22 0 0 1 5 13l9.500 16.500A11 11 0 0 0 26 34.800z"/><circle cx="24" cy="24" r="9" fill="#4285f4"/></svg>',
    tup: S(14, 14, '<path d="M2 9.500 7 4.500l5 5" stroke="#111" stroke-width="1.200"/>'),
    tnet: S(17, 17, '<rect x="1" y="2" width="12" height="10" rx="1.500" stroke="#111" stroke-width="1.100"/><path d="M5 12v3M9 12v3M3.500 15.500h8M14.500 6v10" stroke="#111" stroke-width="1.100"/><rect x="12.800" y="2" width="3.400" height="4.500" rx=".6" fill="#dadada" stroke="#111" stroke-width="1"/>'),
    tvol: S(17, 17, '<path d="M1.500 6h3l4-3.500v12L4.500 11h-3z" stroke="#111" stroke-width="1.100" stroke-linejoin="round"/><path d="M11 6q1.500 2.500 0 5" stroke="#111" stroke-width="1.100"/><path d="M13 4.500q2.500 4 0 8M15 3q3.500 5.500 0 11" stroke="#b5b5b5" stroke-width="1.100"/>')
  };

  /* ---------- 樣式 ---------- */
  var CSS = [
    ':host{all:initial;display:block;position:absolute;inset:0;overflow:hidden}',
    '*{box-sizing:border-box;margin:0;padding:0}',
    '[hidden]{display:none!important}',
    'button{font:inherit;color:inherit;background:none;border:0;cursor:default}',
    'input,textarea{font:inherit;color:inherit}',
    'svg{display:block;flex:none}',
    '.root{position:absolute;inset:0;background:#10548f;color:#1a1a1a;font:12px/16px "Segoe UI","Microsoft JhengHei UI",sans-serif;user-select:none;cursor:default;outline:0}',
    /* 桌面（視窗關掉時看得到） */
    '.desk{position:absolute;left:0;top:0;right:0;bottom:48px;background:linear-gradient(135deg,#0b3d6e,#1668ad 55%,#6db4e8)}',
    '.tb0 .desk{bottom:0}',
    /* 只有打開的檔案浮在別的視窗上面（從瀏覽器的下載泡泡打開） */
    '.root.float{background:transparent}.float .desk,.float .win{visibility:hidden}.float .app,.float .task{pointer-events:auto}',
    /* 視窗 */
    '.win{position:absolute;left:0;top:0;right:0;bottom:48px;background:#fff;overflow:hidden}',
    '.tb0 .win{bottom:0}',
    '.top{position:absolute;left:0;top:0;right:0;height:85px;background:#f3f3f3;border-bottom:1px solid #e3e3e3}',
    '.ticon{position:absolute;left:8px;top:8px}',
    '.ttl{position:absolute;left:27px;top:6px;line-height:18px;white-space:nowrap}',
    '.wc{position:absolute;top:0;width:46px;height:30px;display:grid;place-items:center}',
    '.wc.min{right:95px}.wc.max{right:49px}.wc.cls{right:1px}',
    '.wc:hover{background:#e6e6e6}',
    '.wc.cls:hover{background:#c42b1c}.wc.cls:hover path{stroke:#fff}',
    '.cb{position:absolute;top:38px;height:40px;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:12px;line-height:16px;white-space:nowrap}',
    '.cb:hover{background:#eaeaea}',
    '.cb:active{background:#e4e4e4}',
    '.cb:disabled{background:none;color:#a0a0a0}',
    '.cb .t{position:absolute;top:12px}',
    '.cb .i{position:absolute;top:0;bottom:0;display:flex;align-items:center}',
    '.cb .cv{position:absolute;top:18px;color:#666}',
    '.sep{position:absolute;top:42px;width:1px;height:31px;background:#e0e0e0}',
    /* 導覽列 */
    '.nav{position:absolute;top:96px;width:28px;height:28px;border-radius:4px;display:grid;place-items:center;color:#5f5f5f}',
    '.nav:hover{background:#f0f0f0}',
    '.nav:disabled{color:#b4b4b4;background:none}',
    '.addr{position:absolute;left:139px;top:93px;right:258px;height:35px;border:1px solid #d9d9d9;background:#fff;display:flex;align-items:center;overflow:hidden;white-space:nowrap}',
    '.addr .fi{margin:-2px 0 0 8px}',
    '.addr .sg{margin:0 6px}',
    '.addr .cr{padding:6px 0;line-height:18px;margin-top:-2px}',
    '.addr .cr:hover{background:#e5f3ff}',
    '.addr .dd{position:absolute;right:50px;top:12px;color:#666}',
    '.addr .rf{position:absolute;right:11px;top:11px}',
    '.find{position:absolute;right:11px;top:93px;width:237px;height:35px;border:1px solid #d9d9d9;background:#fff;color:#6d6d6d}',
    '.find svg{position:absolute;left:14px;top:11px}',
    '.find input{position:absolute;left:42px;top:7px;width:185px;height:19px;border:0;outline:0;background:transparent;font-size:12px}',
    '.find input::placeholder{color:#6d6d6d}',
    /* 左欄 */
    '.tree{position:absolute;left:8px;top:137px;width:133px;bottom:25px;overflow:hidden}',
    '.tree .in{position:absolute;left:0;right:0;top:0;margin-top:6px}',
    '.tn{position:absolute;left:0;right:0;height:26px;white-space:nowrap;overflow:hidden}',
    '.tn:hover{background:#e5f3ff}',
    '.tn.on{background:#d9d9d9}',
    '.tn .ch{position:absolute;top:8px}',
    '.tn .ic{position:absolute;top:5px}',
    '.tn .lb{position:absolute;top:4px;line-height:17px}',
    '.tn .pn{position:absolute;left:118px;top:7px}',
    '.sbar{position:absolute;left:141px;top:137px;width:16px;bottom:25px;background:#f0f0f0}',
    '.sbar i{position:absolute;left:5px;width:5px;background:#858585}',
    '.split{position:absolute;left:158px;top:137px;bottom:25px;width:1px;background:#f0f0f0}',
    /* 清單 */
    '.list{position:absolute;left:167px;top:137px;right:0;bottom:25px;overflow:auto;background:#fff;outline:0}',
    '.hd{position:absolute;top:0;height:30px;color:#4c607a}',
    '.hd:hover{background:#f3f9ff}',
    '.hd span{position:absolute;top:4px;left:8px;white-space:nowrap}',
    '.hl{position:absolute;top:0;width:1px;height:33px;background:#e5e5e5}',
    '.sortc{position:absolute;left:136px;top:0}',
    '.row{position:absolute;left:8px;width:599px;height:28px;border:1px solid transparent;border-radius:2px}',
    '.row .ic{position:absolute;left:4px;top:5px}',
    '.row .nm{position:absolute;left:23px;top:5px;white-space:pre;max-width:240px;overflow:hidden;text-overflow:ellipsis}',
    '.row .c{position:absolute;top:5px;color:#6d6d6d;white-space:nowrap}',
    '.row .dt{left:263px;letter-spacing:.32px}.row .ty{left:407px;max-width:130px;overflow:hidden;text-overflow:ellipsis}.row .sz{right:5px}',
    '.row:hover{background:#e5f3ff}',
    '.row.sel{background:#cce8ff;border-color:#99d1ff}',
    '.win.blur .row.sel{background:#d9d9d9;border-color:#d9d9d9}',
    '.row.foc:not(.sel){border-color:#99d1ff}',
    '.empty{position:absolute;left:0;right:0;top:44px;text-align:center;color:#6d6d6d}',
    '.ren{position:absolute;left:21px;top:3px;height:19px;border:1px solid #000;background:#fff;color:#000;outline:0;padding:0 1px;font:12px/17px "Segoe UI","Microsoft JhengHei UI",sans-serif;border-radius:0;z-index:2}',
    '.ren::selection{background:#0078d7;color:#fff}',
    '.meas{position:absolute;visibility:hidden;white-space:pre;left:0;top:0}',
    /* 狀態列 */
    '.stat{position:absolute;left:0;right:0;bottom:0;height:25px;background:#fff;white-space:nowrap}',
    '.stat span{position:absolute;top:4px}.stat .vt{top:2px}',
    '.stat i{position:absolute;top:6px;width:1px;height:13px;background:#d9d9d9}',
    '.vt{position:absolute;top:2px;width:21px;height:21px;display:grid;place-items:center}',
    '.vt.on{background:#cce8f4;border:1px solid #26a0da}',
    /* 右鍵選單：Windows 11 */
    '.shade{position:absolute;inset:0;z-index:20}',
    '.menu{position:absolute;z-index:21;width:272px;padding:4px;background:#f9f9f9;border:1px solid #dcdcdc;border-radius:8px;box-shadow:0 8px 16px rgba(0,0,0,.18);font-size:14px;line-height:20px;outline:0}',
    '.mi{display:block;position:relative;width:100%;height:32px;border-radius:4px;text-align:left;white-space:nowrap}',
    '.mi svg{position:absolute;left:11px;top:8px}',
    '.mi span{position:absolute;left:40px;top:6px}',
    '.mi small{position:absolute;right:12px;top:7px;font-size:12px;line-height:18px;color:#6a6a6a}',
    '.mi .sub{position:absolute;left:auto;right:10px;top:11px}',
    '.mi:hover,.mi.on{background:#ededed}',
    '.msep{height:1px;background:#e2e2e2;margin:3px -4px}',
    '.mrow{display:flex;gap:4px;padding:0 4px;height:40px;align-items:center}',
    '.mrow button{position:relative;width:40px;height:36px;border-radius:4px;display:grid;place-items:center}',
    '.mrow button:hover{background:#ededed}',
    /* 右鍵選單：傳統（顯示其他選項） */
    '.menu.classic{width:282px;padding:4px 1px;border-color:#a0a0a0;border-radius:8px;font-size:12px;line-height:16px;background:#f9f9f9}',
    '.classic .mi{height:22.4px;border-radius:0}.classic .mi span{left:36px;top:3px}.classic .mi svg{left:9px;top:3px;width:16px;height:16px}.classic .mi .sub{left:auto;right:10px;top:6px;width:10px;height:10px}',
    '.classic .msep{margin:3px 4px}',
    '.classic .mi:first-child span{font-weight:700}',
    /* 常用 */
    '.hsec{position:absolute;left:1px;height:20px;color:#1e3f7a;font-size:12px;line-height:20px;white-space:nowrap}.hsec svg{position:absolute;left:0;top:5px}.hsec span{position:absolute;left:15px}',
    '.ftile{position:absolute;width:220px;height:62px;border-radius:4px;white-space:nowrap}.ftile:hover{background:#e5f3ff}.ftile.sel{background:#cce8ff}',
    '.ftile .ic{position:absolute;left:8px;top:8px;width:44px;height:44px}.ftile .ic svg{width:44px;height:42px}',
    '.ftile b.nm,.ftile small{position:absolute;left:60px;font-weight:400;font-size:12px;line-height:16px}.ftile b.nm{left:60px;top:5px;max-width:150px}.ftile small{top:21px;color:#666}.ftile .pin{position:absolute;left:61px;top:39px}',
    '.row.recent .nm{margin-left:1px}.row.recent{width:760px}.row.recent .c.dt{left:390px}.row.recent .c.at{left:558px;color:#666}',
    /* 提示視窗 */
    '.block{position:absolute;inset:0;z-index:30}',
    '.dlg{position:absolute;z-index:31;width:354px;background:#fff;border:1px solid #9a9a9a;border-radius:8px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,.34)}',
    '.dlg .cap{position:relative;height:30px;background:#f3f3f3;color:#8a8a8a}',
    '.dlg .cap b{position:absolute;left:7px;top:7px;font-weight:400}',
    '.dlg .cap button{position:absolute;right:0;top:0;width:46px;height:30px;display:grid;place-items:center}',
    '.dlg .cap button:hover{background:#c42b1c}.dlg .cap button:hover path{stroke:#fff}',
    '.dlg .body{position:relative;height:77px}',
    '.dlg .body svg{position:absolute;left:12px;top:12px}',
    '.dlg .body p{position:absolute;left:53px;white-space:nowrap}',
    '.dlg.dup .body{height:97px}',
    '.dlg.dup .body h1{position:absolute;left:11px;top:9px;width:332px;font:400 16px/22px "Segoe UI","Microsoft JhengHei UI",sans-serif;color:#003399;overflow-wrap:anywhere}',
    '.dlg.dup .body p{left:11px;top:66px}',
    '.dlg .foot{position:relative;height:40px;background:#f0f0f0;border-top:1px solid #dfdfdf}',
    '.dlg .foot button{position:absolute;top:6px;width:65px;height:23px;border:1px solid #d0d0d0;border-radius:4px;background:#fdfdfd;font-size:12px;line-height:19px}',
    '.dlg .foot button:hover{background:#e0eef9;border-color:#0078d4}',
    '.dlg .foot button:focus{outline:0}',
    '.dlg .foot button.def{border:1px solid #0067c0;box-shadow:inset 0 0 0 .5px #0067c0}',
    '.dlg .foot .y{right:77px}.dlg .foot .n{right:6px}',
    /* 不能用的字：氣球提示 */
    '.tip{position:absolute;z-index:25;width:202px;height:50px;background:#fff;border:1px solid #6e6e6e;border-radius:6px;box-shadow:2px 3px 6px rgba(0,0,0,.25);text-align:center;padding-top:8px;line-height:16px}',
    '.tip::before{content:"";position:absolute;left:14px;top:-7px;width:12px;height:12px;background:#fff;border-left:1px solid #6e6e6e;border-top:1px solid #6e6e6e;transform:rotate(45deg)}',
    /* 記事本、相片 */
    '.app{position:absolute;z-index:10;border:1px solid #9a9a9a;border-radius:8px;overflow:hidden;box-shadow:0 14px 36px rgba(0,0,0,.34);display:flex;flex-direction:column;background:#fff}',
    '.app .cap{position:relative;flex:none;height:32px;background:#f3f3f3}',
    '.app .cap b{position:absolute;left:12px;top:8px;font-weight:400;white-space:nowrap}',
    '.app .cap .wc{height:32px}',
    '.app .mbar{flex:none;height:30px;background:#f9f9f9;border-bottom:1px solid #e5e5e5;display:flex;align-items:center;padding-left:6px;gap:2px;font-size:14px;line-height:20px}',
    '.app .mbar button{padding:2px 9px;border-radius:4px}.app .mbar button:hover{background:#ededed}',
    '.app textarea{flex:1;border:0;outline:0;resize:none;padding:6px 8px;font:15px/20px Consolas,"Microsoft JhengHei",monospace;user-select:text;cursor:text}',
    '.app .nst{flex:none;height:26px;border-top:1px solid #e5e5e5;background:#f3f3f3;display:flex;align-items:center;justify-content:flex-end;gap:36px;padding-right:18px;color:#333}',
    '.app .pic{flex:1;min-height:0;background:#202020;display:flex;align-items:center;justify-content:center}',
    '.app .pic img{max-width:92%;max-height:92%}',
    /* 工作列 */
    '.task{position:absolute;left:0;right:0;bottom:0;height:48px;background:#dcdcdc;border-top:1px solid #b9b9b9}',
    '.tk{position:absolute;top:4px;width:40px;height:40px;border-radius:4px;display:grid;place-items:center}',
    '.tk:hover{background:#ebebeb}',
    '.tk.run::after{content:"";position:absolute;bottom:2px;left:17px;width:6px;height:3px;border-radius:2px;background:#8a8a8a}',
    '.tk.act{background:#ebebeb}.tk.act::after{left:12px;width:16px;background:#0067c0}',
    '.tray{position:absolute;right:0;top:0;height:47px;width:230px;color:#111}',
    '.tray>span{position:absolute;top:16px}',
    '.tray .clk{right:44px;top:7px;text-align:right;line-height:16px;white-space:nowrap}'
  ].join('');

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function extOf(n) { var m = /\.[^.]*$/.exec(n); return m ? m[0] : ''; }
  var KIND = { '.txt': ['txt', '文字文件'], '.jpg': ['img', 'JPG 檔案'], '.png': ['img', 'PNG 檔案'], '.mp3': ['audio', 'MP3 檔案'], '.zip': ['zip', '壓縮的 (zipped) 資料夾'] };
  function kind(n) { var e = extOf(n).toLowerCase(); return KIND[e] || ['txt', e ? e.slice(1).toUpperCase() + ' 檔案' : '檔案']; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fdate(s) {   // 2026/10/12 上午 08:42
    var d = new Date(s), h = d.getHours();
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + (h < 12 ? '上午' : '下午') + ' ' + pad(h % 12 || 12) + ':' + pad(d.getMinutes());
  }
  function kb(n) { return Math.max(n ? 1 : 0, Math.ceil(n / 1024)).toLocaleString('en-US') + ' KB'; }
  function sizeText(n) { return n < 1024 ? n + ' 個位元組' : (Math.round(n / 102.4) / 10).toLocaleString('en-US') + ' KB'; }
  var BAD = /[\\\/:*?"<>|]/g;
  var ROOT = '下載';

  function create(mount, opt) {
    opt = opt || {};
    var host = document.createElement('div');
    host.className = 'explorersim';
    host.style.cssText = 'position:relative;width:100%;height:100%;min-height:360px';
    var sh = document.createElement('div');
    sh.style.cssText = 'position:absolute;inset:0';
    host.appendChild(sh); mount.appendChild(host);
    var sr = sh.attachShadow({ mode: 'open' });
    var hasTask = opt.taskbar !== false;
    var menuKind = opt.menu === 'classic' ? 'classic' : 'win11';
    var emit = function (e, d) { if (opt.on) opt.on(e, d || {}); };

    var collator; try { collator = new Intl.Collator('zh-Hant-TW-u-co-stroke', { numeric: true }); } catch (e) { collator = { compare: function (a, b) { return a < b ? -1 : 1; } }; }
    var nid = 0;
    var clock = opt.clock || '2026-10-12T09:30:00';
    function make(f) {
      return { id: 'f' + (++nid), name: f.name, dir: !!f.folder, size: f.folder ? 0 : f.size != null ? f.size : new Blob([f.text || '']).size, date: f.date || clock, text: f.text || '', img: f.img || '' };
    }
    // 資料夾在前面，其他照名稱（和真的一樣）
    function sorted(a) { return a.sort(function (x, y) { return (y.dir ? 1 : 0) - (x.dir ? 1 : 0) || collator.compare(x.name, y.name); }); }
    // store['下載']、store['圖片']、store['圖片/花']…＝每個資料夾裡的東西
    var store = { '下載': sorted((opt.files || []).map(make)) };
    Object.keys(opt.folders || {}).forEach(function (k) { store[k] = sorted((opt.folders[k] || []).map(make)); });
    // home＝從工作列打開時在哪裡（真的 Windows 是「常用」）；closed＝一開始沒開
    var home = opt.home || ROOT, browser = null;
    var recent = (opt.recent || []).map(make);
    if (home === '常用') store['常用'] = ['桌面', '下載', '文件', '圖片', '音樂', '影片'].map(function (n) { return make({ name: n, folder: true }); });
    var st = { open: !opt.closed, min: false, folder: ROOT, hist: [ROOT], hi: 0, sel: null, focus: null, ren: null, menu: null, dlg: null, app: null, navScroll: 0 };
    var undo = [], trash = [];

    var ttlPath = (opt.path || ['本機']).slice();
    sr.innerHTML = '<style>' + CSS + '</style>' + DEFS +
      '<div class="root' + (hasTask ? '' : ' tb0') + '" tabindex="-1"><div class="desk"></div>' +
      '<div class="win">' +
      '<div class="top"><span class="ticon">' + IC.folder + '</span><span class="ttl"></span>' +
      '<button class="wc min" data-k="min">' + IC.min + '</button><button class="wc max" data-k="unused">' + IC.restore + '</button><button class="wc cls" data-k="close">' + IC.x + '</button>' +
      '<div class="cmds"></div></div>' +
      '<button class="nav" data-k="back" style="left:7px">' + IC.back + '</button><button class="nav" data-k="fwd" style="left:42px">' + IC.fwd + '</button>' +
      '<button class="nav" data-k="unused" style="left:74px;width:28px">' + IC.chev + '</button><button class="nav" data-k="up" style="left:103px">' + IC.up + '</button>' +
      '<div class="addr"></div><div class="find">' + IC.search + '<input data-k="find" autocomplete="off" spellcheck="false"></div>' +
      '<div class="tree"><div class="in"></div></div><div class="sbar"><i></i></div><div class="split"></div>' +
      '<div class="list" tabindex="-1"></div>' +
      '<div class="stat"></div></div>' +
      (hasTask ? '<div class="task"></div>' : '') +
      '<div class="layer"></div><span class="meas"></span></div>';
    var $ = function (s) { return sr.querySelector(s); };
    var root = $('.root'), winEl = $('.win'), list = $('.list'), layer = $('.layer'), meas = $('.meas');

    function shown() { return store[st.folder] || []; }
    function folderOf(id) { if (recent.some(function (f) { return f.id === id; })) return '常用'; for (var k in store) for (var i = 0; i < store[k].length; i++) if (store[k][i].id === id) return k; return null; }
    function byId(id) { var k = folderOf(id); return k === null ? null : (k === '常用' ? store[k].concat(recent) : store[k]).filter(function (f) { return f.id === id; })[0]; }
    function byName(n, folder) { var l = String(n).toLowerCase(); return (store[folder || st.folder] || []).filter(function (f) { return f.name.toLowerCase() === l; })[0] || null; }
    function leaf(path) { return String(path).split('/').pop(); }
    function known(path) { return !!(store[path] || FOLD[path]); }

    /* ---------- 畫面 ---------- */
    function cmdBar() {
      var f = byId(st.sel), on = !!f;
      var c = on ? G : D, a = on ? B : DB;
      var h = '<button class="cb" style="left:12px;width:84px" data-k="unused" aria-label="新增"><span class="i" style="left:8px">' + IC.add() + '</span><span class="t" style="left:34px">新增</span><span class="cv" style="left:64px">' + IC.cv + '</span></button><span class="sep" style="left:99px"></span>';
      [['cut', '剪下', 106], ['copy', '複製', 154], ['paste', '貼上', 202], ['rename', '重新命名', 250], ['share', '共用', 298], ['trash', '刪除', 346]].forEach(function (x) {
        var dis = x[0] === 'paste' || !on;
        h += '<button class="cb" style="left:' + x[2] + 'px;width:40px" data-k="c-' + x[0] + '" aria-label="' + x[1] + '" title="' + x[1] + '"' + (dis ? ' disabled' : '') + '>' + IC[x[0]](dis ? D : c, dis ? DB : a) + '</button>';
      });
      h += '<span class="sep" style="left:393px"></span>' +
        '<button class="cb" style="left:400px;width:81px" data-k="unused" aria-label="排序"><span class="i" style="left:6px">' + IC.sort() + '</span><span class="t" style="left:33px">排序</span><span class="cv" style="left:62px">' + IC.cv + '</span></button>' +
        '<button class="cb" style="left:489px;width:81px" data-k="unused" aria-label="檢視"><span class="i" style="left:7px">' + IC.view() + '</span><span class="t" style="left:33px">檢視</span><span class="cv" style="left:64px">' + IC.cv + '</span></button>' +
        '<span class="sep" style="left:575px"></span>';
      var x = 579;
      if (f && !f.dir && kind(f.name)[0] === 'img') {
        [['bg', '設成背景', 110], ['rotl', '向左旋轉', 104], ['rotr', '向右旋轉', 104]].forEach(function (b) {
          h += '<button class="cb" style="left:' + x + 'px;width:' + b[2] + 'px" data-k="unused"><span class="i" style="left:10px">' + IC[b[0]]() + '</span><span class="t" style="left:37px">' + b[1] + '</span></button>';
          x += b[2];
        });
        h += '<span class="sep" style="left:' + (x + 3) + 'px"></span>'; x += 8;
      }
      h += '<button class="cb" style="left:' + (x + 1) + 'px;width:40px" data-k="unused" aria-label="查看更多">' + IC.more() + '</button>';
      $('.cmds').innerHTML = h;
    }
    function address() {
      $('.ttl').textContent = leaf(st.folder);
      var segs = st.folder.split('/');
      var parts = st.folder === '本機' || st.folder === '常用' || st.folder === '網路' ? [st.folder] : ttlPath.concat(segs);
      // 路徑上每一段點下去要去哪裡
      var to = parts.map(function (x, i) { var j = i - (parts.length - segs.length); return j < 0 ? x : segs.slice(0, j + 1).join('/'); });
      var fi = st.folder === '常用' ? IC.home : IC.folder;
      sr.querySelector('.ticon').innerHTML = fi;
      $('.addr').innerHTML = '<span class="fi">' + fi + '</span>' + IC.crumb.replace('<svg', '<svg class="sg"') +
        parts.map(function (p, i) { return '<span class="cr" data-k="crumb" data-v="' + esc(to[i]) + '">' + esc(p) + '</span>' + IC.crumb.replace('<svg', '<svg class="sg"'); }).join('') +
        '<span class="dd">' + IC.chev + '</span><span class="rf" data-k="unused">' + IC.refresh + '</span>';
      $('.find input').placeholder = '搜尋 ' + leaf(st.folder);
      sr.querySelector('[data-k=back]').disabled = st.hi <= 0;
      sr.querySelector('[data-k=fwd]').disabled = st.hi >= st.hist.length - 1;
      sr.querySelector('[data-k=up]').disabled = st.folder === '本機';
    }
    var FOLD = { 常用: 'home', 桌面: 'desktop', 下載: 'downloads', 文件: 'documents', 圖片: 'pictures', 音樂: 'music', 影片: 'videos', 本機: 'pc', '本機磁碟 (C:)': 'drive', 網路: 'network' };
    // [名稱, 層, y, 展開箭頭, 圖釘]
    var NAV = [['常用', 0, 0, 'down'], ['桌面', 1, 26, '', 1], ['下載', 1, 51.5, '', 1], ['文件', 1, 77, '', 1], ['圖片', 1, 102.5, '', 1], ['音樂', 1, 128, '', 1], ['影片', 1, 153.5, '', 1],
      ['本機', 0, 186, 'down'], ['下載', 2, 212, 'right'], ['文件', 2, 237.5, 'right'], ['音樂', 2, 263, 'right'], ['桌面', 2, 288.5, 'right'], ['圖片', 2, 314, 'right'], ['影片', 2, 339.5, 'right'], ['本機磁碟 (C:)', 2, 365, 'right'], ['網路', 0, 398, 'right']];
    var NAVH = 432;
    function tree() {
      var onDone = false;
      $('.tree .in').innerHTML = NAV.map(function (n, i) {
        var lv = n[1], ix = lv === 1 ? 25 : lv === 2 ? 28 : 17, cx = lv === 2 ? 11 : 0;
        var on = !onDone && n[0] === st.folder; if (on) onDone = true;
        return '<div class="tn' + (on ? ' on' : '') + '" style="top:' + (n[2] + 1) + 'px" data-k="nav" data-v="' + esc(n[0]) + '" data-i="' + i + '">' +
          (n[3] ? '<span class="ch" style="left:' + cx + 'px">' + IC[n[3]] + '</span>' : '') +
          '<span class="ic" style="left:' + ix + 'px">' + IC[FOLD[n[0]]] + '</span><span class="lb" style="left:' + (ix + 20) + 'px">' + esc(n[0]) + '</span>' +
          (n[4] ? '<span class="pn">' + IC.pin + '</span>' : '') + '</div>';
      }).join('');
      scrollNav(0);
    }
    function scrollNav(dy) {
      var box = $('.tree'), h = box.clientHeight, max = Math.max(0, NAVH - h);
      st.navScroll = Math.max(0, Math.min(max, st.navScroll + dy));
      $('.tree .in').style.top = -st.navScroll + 'px';
      var bar = $('.sbar i');
      bar.style.display = max ? '' : 'none';
      if (max) { var th = Math.max(20, h * h / NAVH); bar.style.height = th + 'px'; bar.style.top = (4 + (h - 8 - th) * st.navScroll / max) + 'px'; }
    }
    var PITCH = 32.8;
    function drawList() {
      var f = shown();
      if (st.folder === '常用') return drawHome();
      var head = [['名稱', 0, 265, 23], ['修改日期', 266, 143, 7], ['類型', 410, 119, 6], ['大小', 530, 79, 6]];
      list.innerHTML = head.map(function (h, i) {
        return '<div class="hd" data-k="unused" style="left:' + h[1] + 'px;width:' + h[2] + 'px"><span style="left:' + h[3] + 'px">' + h[0] + '</span></div><i class="hl" style="left:' + (h[1] + h[2]) + 'px"></i>';
      }).join('') + '<span class="sortc" style="left:136px;top:-3px">' + S(10, 6, '<path d="M1 4.800 5 1.200l4 3.600" stroke="#555"/>') + '</span>' +
        f.map(function (x, i) {
          var k = x.dir ? ['folder', '檔案資料夾'] : kind(x.name);
          return '<div class="row' + (st.sel === x.id ? ' sel' : st.focus === x.id ? ' foc' : '') + '" data-k="row" data-id="' + x.id + '" style="top:' + (30.4 + i * PITCH) + 'px">' +
            '<span class="ic">' + IC[k[0]] + '</span><span class="nm">' + esc(x.name) + '</span><span class="c dt">' + fdate(x.date) + '</span><span class="c ty">' + k[1] + '</span><span class="c sz">' + (x.dir ? '' : kb(x.size)) + '</span></div>';
        }).join('') +
        (f.length ? '' : '<div class="empty">此資料夾是空的。</div>');
      if (st.ren) mountRename();
    }
    // 常用：上面是快速存取的資料夾，下面是最近用過的檔案
    function drawHome() {
      var sec = function (top, name) { return '<div class="hsec" style="top:' + top + 'px">' + S(10, 10, '<path d="M1 3l4 4 4-4" stroke="#555"/>') + '<span>' + name + '</span></div>'; };
      var row = function (x) { return (st.sel === x.id ? ' sel' : ''); };
      list.innerHTML = sec(6, '快速存取') + shown().map(function (x, i) {
        return '<div class="row ftile' + row(x) + '" data-k="row" data-id="' + x.id + '" style="left:' + (20 + i % 5 * 228) + 'px;top:' + (32 + Math.floor(i / 5) * 65) + 'px;width:220px;height:62px">' +
          '<span class="ic">' + IC.folder + '</span><b class="nm">' + esc(x.name) + '</b><small>本機</small><span class="pin">' + S(11, 11, '<path d="M6.500 1 10 4.500 8 5 7 8 3 4l3-1zM3.500 7.500 1 10" stroke="#888" fill="#888"/>') + '</span></div>';
      }).join('') + sec(174, '最近使用') + recent.map(function (x, i) {
        return '<div class="row recent' + row(x) + '" data-k="row" data-id="' + x.id + '" style="top:' + (203 + i * 30.4) + 'px">' +
          '<span class="ic">' + IC[kind(x.name)[0]] + '</span><span class="nm">' + esc(x.name) + '</span><span class="c dt">' + fdate(x.date) + '</span><span class="c at">本機\\下載</span></div>';
      }).join('');
    }
    function status() {
      var f = shown(), x = st.sel && byId(st.sel);
      $('.stat').innerHTML = '<span style="left:14px">' + (f.length + (st.folder === '常用' ? recent.length : 0)) + ' 個項目</span>' +
        (x && f.length ? '<i style="left:68px"></i><span style="left:81px">已選取 1 個項目</span>' + (x.dir ? '' : '<span style="left:173px">' + sizeText(x.size) + '</span>') : '') +
        '<span class="vt on" style="right:27px">' + S(12, 12, '<path d="M1 1.500h10M1 4.500h10M1 7.500h10M1 10.500h10" stroke="#000"/>') + '</span>' +
        '<span class="vt" data-k="unused" style="right:6px">' + S(12, 12, '<path d="M1.500 1.500h9v7h-9zM1 10.500h10" stroke="#000"/>') + '</span>';
    }
    function taskbar() {
      if (!hasTask) return;
      var d = new Date(clock), h = d.getHours();
      var front = browser && browser.active;
      var run = st.open, act = st.open && !st.min && !front;
      $('.task').innerHTML =
        '<button class="tk" data-k="unused" style="left:calc(50% - 88px)" aria-label="開始">' + IC.start + '</button>' +
        '<button class="tk" data-k="unused" style="left:calc(50% - 44px)" aria-label="搜尋">' + IC.tsearch + '</button>' +
        '<button class="tk' + (run ? act ? ' run act' : ' run' : '') + '" data-k="tb-explorer" style="left:50%" aria-label="檔案總管">' + IC.texplorer + '</button>' +
        '<button class="tk' + (browser && browser.running ? front ? ' run act' : ' run' : '') + '" data-k="' + (browser ? 'tb-chrome' : 'unused') + '" style="left:calc(50% + 44px)" aria-label="Google Chrome">' + IC.chrome + '</button>' +
        '<div class="tray"><span style="left:26px">' + IC.tup + '</span><span style="left:60px;top:15px;font-size:14px;line-height:18px">中</span><span style="left:91px;top:15px">' + IC.tnet + '</span><span style="left:113px;top:15px">' + IC.tvol + '</span>' +
        '<span class="clk" style="right:14px">' + (h < 12 ? '上午' : '下午') + ' ' + pad(h % 12 || 12) + ':' + pad(d.getMinutes()) + '<br>' + d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + '</span></div>';
    }
    function paint() {
      winEl.hidden = !st.open || st.min;
      cmdBar(); address(); tree(); drawList(); status(); taskbar();
    }
    // 只改選取的樣子，不重畫整個清單（按兩下時元素要留著）
    function paintSel() {
      [].forEach.call(list.querySelectorAll('.row'), function (r) {
        var id = r.getAttribute('data-id');
        r.classList.toggle('sel', id === st.sel); r.classList.toggle('foc', id === st.focus && id !== st.sel);
      });
      cmdBar(); status();
      var r = st.sel && list.querySelector('.row[data-id="' + st.sel + '"]');
      if (r) { if (r.offsetTop < list.scrollTop + 30) list.scrollTop = r.offsetTop - 30; else if (r.offsetTop + 28 > list.scrollTop + list.clientHeight) list.scrollTop = r.offsetTop + 28 - list.clientHeight; }
      emit('change');
    }
    function select(id) { st.sel = id; st.focus = id; paintSel(); }

    /* ---------- 改名 ---------- */
    function mountRename() {
      var row = list.querySelector('.row[data-id="' + st.ren.id + '"]');
      if (!row) return;
      var nm = row.querySelector('.nm');
      nm.style.visibility = 'hidden';
      var inp = document.createElement('input');
      inp.className = 'ren'; inp.setAttribute('data-k', 'ren'); inp.value = st.ren.value;
      inp.spellcheck = false; inp.autocomplete = 'off'; inp.setAttribute('aria-label', '重新命名');
      row.appendChild(inp);
      row.style.zIndex = 3;
      function size() { meas.textContent = inp.value; inp.style.width = Math.max(24, meas.offsetWidth + 20) + 'px'; }
      size();
      inp.addEventListener('input', function () {
        var v = inp.value, clean = v.replace(BAD, '');
        if (clean !== v) {
          var at = Math.max(0, inp.selectionStart - (v.length - clean.length));
          inp.value = clean; inp.setSelectionRange(at, at);
          showTip(row); emit('invalid');
        } else hideTip();
        if (st.ren) st.ren.value = inp.value;
        size();
      });
      inp.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.isComposing || e.keyCode === 229) return;   // 注音選字中的 Enter、Esc 不算
        if (e.key === 'Enter') { e.preventDefault(); commit(); focusRoot(); }
        else if (e.key === 'Escape') { e.preventDefault(); cancelRename(); focusRoot(); }
        else if (e.key === 'Tab') { e.preventDefault(); commit(); focusRoot(); }
        else if (e.key === 'F2') e.preventDefault();
      });
      inp.addEventListener('blur', function () {
        setTimeout(function () {
          if (!st.ren || st.ren.input !== inp || sr.activeElement === inp || !document.hasFocus()) return;
          if (opt.blurCommit !== false) commit();
        }, 0);
      });
      st.ren.input = inp;
      inp.focus({ preventScroll: true });
      var e = extOf(st.ren.value);
      inp.setSelectionRange(0, st.ren.value.length - e.length || st.ren.value.length);
    }
    function startRename(id) {
      var f = byId(id); if (!f || folderOf(id) !== st.folder || st.dlg) return;
      closeMenu(); clearSlow();
      if (st.ren) { if (st.ren.id === id) { st.ren.input.focus(); return; } commit(); }
      st.sel = st.focus = id; st.ren = { id: id, value: f.name };
      paintSel(); mountRename(); emit('change');
    }
    function endRename() { hideTip(); st.ren = null; drawList(); status(); cmdBar(); emit('change'); }
    function cancelRename() { if (st.ren) endRename(); }
    function focusRoot() { root.focus({ preventScroll: true }); }
    function setRenameText(v) {
      var i = st.ren && st.ren.input; if (!i) return;
      i.focus({ preventScroll: true }); i.value = v; i.setSelectionRange(v.length, v.length);
      i.dispatchEvent(new Event('input'));
    }
    // 把 id 這個檔案改成 name（Windows 會去掉前後空白和最後的點）
    function commit() {
      var r = st.ren; if (!r || st.dlg) return;
      var f = byId(r.id), name = String(r.value).replace(/^\s+|[\s.]+$/g, '');
      if (!f || !name || name === f.name) return endRename();
      hideTip(); st.ren = null; drawList();
      var oe = f.dir ? '' : extOf(f.name).toLowerCase(), ne = extOf(name).toLowerCase(), dir = folderOf(f.id);
      var next = function () {
        var other = byName(name, dir);
        if (other && other !== f) {
          var e = extOf(name), stem = name.slice(0, name.length - e.length), n = 2;
          while (byName(stem + ' (' + n + ')' + e, dir)) n++;
          var alt = stem + ' (' + n + ')' + e;
          dialog('dup', { from: f.name, to: alt }, function (yes) { if (yes) apply(f, alt); else endRename(); });
        } else apply(f, name);
      };
      if (oe && oe !== ne) dialog('ext', { from: f.name, to: name }, function (yes) { if (yes) next(); else { endRename(); emit('keptext', { id: f.id }); } });
      else next();
    }
    function apply(f, name) {
      var from = f.name;
      undo.push({ type: 'rename', id: f.id, from: from });
      f.name = name;
      endRename();
      emit('rename', { id: f.id, from: from, to: name });
    }
    function remove(id) {
      if (folderOf(id) !== st.folder) return;
      var files = shown(), i = files.indexOf(byId(id));
      var f = files.splice(i, 1)[0];
      undo.push({ type: 'delete', file: f, at: i, folder: st.folder });
      st.sel = st.focus = null; paint(); emit('delete', { id: f.id, name: f.name });
    }
    function doUndo() {
      var u = undo.pop(); if (!u) return;
      if (u.type === 'delete') { store[u.folder].splice(u.at, 0, u.file); st.sel = st.focus = u.file.id; paint(); emit('undo', { id: u.file.id, to: u.file.name }); return; }
      var f = byId(u.id); if (!f) return;
      f.name = u.from; st.sel = st.focus = f.id; paint(); emit('undo', { id: f.id, to: f.name });
    }

    /* ---------- 氣球提示 ---------- */
    var tipEl = null, tipT = 0;
    function hideTip() { clearTimeout(tipT); if (tipEl) tipEl.remove(); tipEl = null; }
    function showTip(row) {
      hideTip();
      var a = root.getBoundingClientRect(), b = row.getBoundingClientRect();
      tipEl = document.createElement('div'); tipEl.className = 'tip';
      tipEl.innerHTML = '檔案名稱不可以包含下列任意字元:<br>\\ / : * ? " &lt; &gt; |';
      tipEl.style.left = (b.left - a.left + 30) + 'px'; tipEl.style.top = (b.bottom - a.top + 4) + 'px';
      layer.appendChild(tipEl);
      tipT = setTimeout(hideTip, 6000);
    }

    /* ---------- 提示視窗 ---------- */
    function dialog(type, d, done) {
      closeMenu();
      var block = document.createElement('div'); block.className = 'block';
      var box = document.createElement('div'); box.className = 'dlg ' + type;
      var cap = type === 'ext' ? '重新命名' : '重新命名檔案';
      box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-label', cap);
      box.innerHTML = '<div class="cap"><b>' + cap + '</b>' + (type === 'dup' ? '<button data-k="dlg-no">' + IC.x + '</button>' : '') + '</div><div class="body">' +
        (type === 'ext' ? IC.warn + '<p style="top:13px">如果您變更副檔名，檔案可能會變成無法使用。</p><p style="top:42px">您確定要變更嗎?</p>' :
          '<h1>您要將 "' + esc(d.from) + '" 重新命名為 "' + esc(d.to) + '" 嗎?</h1><p>此位置已經有同名的檔案。</p>') +
        '</div><div class="foot"><button class="y def" data-k="dlg-yes">是(Y)</button><button class="n" data-k="dlg-no">否(N)</button></div>';
      block.appendChild(box); layer.appendChild(block);
      box.style.left = Math.max(0, (root.clientWidth - 354) / 2) + 'px';
      box.style.top = Math.max(0, (root.clientHeight - 170) / 2 - 40) + 'px';
      st.dlg = { type: type, done: function (yes) { st.dlg = null; block.remove(); focusRoot(); done(yes); emit('change'); } };
      box.querySelector('.y').focus({ preventScroll: true });
      emit('dialog', { type: type, from: d.from, to: d.to });
    }

    /* ---------- 右鍵選單 ---------- */
    function closeMenu() { if (!st.menu) return; st.menu.el.remove(); st.menu.shade.remove(); st.menu = null; emit('change'); }
    function mi(label, icon, key, sub) {
      return '<button class="mi" data-k="m" data-v="' + esc(label) + '">' + (icon || '') + '<span>' + label + '</span>' + (key ? '<small>' + key + '</small>' : '') + (sub ? IC.right.replace('<svg', '<svg class="sub"') : '') + '</button>';
    }
    function mbtn(label, icon) { return '<button data-k="m" data-v="' + label + '" aria-label="' + label + '" title="' + label + '">' + icon + '</button>'; }
    var SEP = '<div class="msep"></div>';
    function openMenu(x, y, id) {
      closeMenu(); clearSlow();
      var f = id && byId(id), k = f && !f.dir && kind(f.name)[0];
      var el = document.createElement('div'); el.className = 'menu' + (menuKind === 'classic' ? ' classic' : ''); el.setAttribute('role', 'menu');
      var shade = document.createElement('div'); shade.className = 'shade';
      var iconRow = '<div class="mrow">' + mbtn('剪下', IC.cut(G, B)) + mbtn('複製', IC.copy(G, B)) + mbtn('重新命名', IC.rename(G, B)) + mbtn('共用', IC.share(G, B)) + mbtn('刪除', IC.trash(G)) + '</div>';
      var items;
      if (!f) items = mi('檢視', IC.view(), '', 1) + mi('排序方式', IC.sort(), '', 1) + SEP + mi('復原', IC.back, 'Ctrl+Z') + mi('新增', IC.add(), '', 1) + SEP + mi('內容', IC.mProp, 'Alt+Enter');
      else if (menuKind === 'classic') items = mi('開啟(O)') + mi('編輯(E)') + mi('列印') + SEP + mi('使用 Microsoft Defender 掃描...', IC.shield) + mi('開啟檔案(H)', '', '', 1) + mi('複製路徑(A)') + mi('分享', IC.mShare) + SEP + mi('傳送到(N)', '', '', 1) + SEP + mi('剪下(T)') + mi('複製(C)') + SEP + mi('建立捷徑(S)') + mi('刪除(D)') + mi('重新命名(M)') + SEP + mi('內容(R)');
      else items = mi('開啟', IC.mOpen, 'Enter') + mi('開啟檔案', IC.mWith, '', 1) + mi('新增至我的最愛', IC.mStar) + mi('壓縮成 ZIP 檔案', IC.mZip) + mi('複製路徑', IC.mPath, 'Ctrl+Shift+C') + mi('內容', IC.mProp, 'Alt+Enter') + SEP +
        (k === 'txt' ? mi('在記事本中編輯', IC.mNote) + SEP : '') + mi('顯示其他選項', IC.mMore, 'Shift+F10');
      el.innerHTML = items;
      layer.appendChild(shade); layer.appendChild(el);
      var W = root.clientWidth, H = root.clientHeight - (hasTask ? 48 : 0);
      var row = f && menuKind === 'win11';
      var h = el.offsetHeight + (row ? 47 : 0);
      var up = y + h > H - 4;
      // 圖示列放在靠近游標的那一邊（跟真的一樣）
      if (row) el.innerHTML = up ? items + SEP + iconRow : iconRow + SEP + items;
      h = el.offsetHeight;
      el.style.left = Math.max(2, Math.min(x, W - el.offsetWidth - 4)) + 'px';
      el.style.top = Math.max(2, up ? Math.min(y - h, H - h - 4) : y) + 'px';
      st.menu = { el: el, shade: shade, id: id };
      shade.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); closeMenu(); });
      shade.addEventListener('contextmenu', function (e) { e.preventDefault(); e.stopPropagation(); closeMenu(); });
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); e.stopPropagation(); });
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      emit('change'); emit('menu', { id: id });
    }
    function pickMenu(label) {
      var id = st.menu && st.menu.id;
      var plain = label.replace(/\(.\)$/, '');
      closeMenu();
      if (plain === '重新命名') return startRename(id);
      if (plain === '刪除') return remove(id);
      if (plain === '開啟' || plain === '在記事本中編輯' || plain === '編輯') return openFile(id);
      if (plain === '復原') return doUndo();
      emit('unused', { what: plain });
    }

    /* ---------- 記事本、相片 ---------- */
    function closeApp() { if (!st.app) return; st.app.el.remove(); st.app = null; winEl.classList.remove('blur'); focusRoot(); emit('change'); }
    function openFile(id) {
      var f = byId(id); if (!f) return;
      if (f.dir) return go(folderOf(id) === '常用' ? f.name : folderOf(id) + '/' + f.name);
      var k = kind(f.name)[0];
      if (k !== 'txt' && !(k === 'img' && f.img)) return emit('unused', { what: '開啟' });
      closeApp(); clearSlow();
      var W = root.clientWidth, H = root.clientHeight - (hasTask ? 48 : 0);
      var w = Math.min(760, W - 80), h = Math.min(440, H - 40);
      var el = document.createElement('div'); el.className = 'app';
      el.style.cssText = 'left:' + ((W - w) / 2) + 'px;top:' + ((H - h) / 2) + 'px;width:' + w + 'px;height:' + h + 'px';
      var ctl = '<button class="wc min" data-k="appclose">' + IC.min + '</button><button class="wc max" data-k="unused">' + IC.max + '</button><button class="wc cls" data-k="appclose" aria-label="關閉">' + IC.x + '</button>';
      el.innerHTML = '<div class="cap"><b>' + esc(f.name) + (k === 'txt' ? ' - 記事本' : '') + '</b>' + ctl + '</div>' +
        (k === 'txt' ? '<div class="mbar"><button data-k="unused">檔案</button><button data-k="unused">編輯</button><button data-k="unused">檢視</button></div><textarea spellcheck="false" readonly></textarea><div class="nst"><span>第 1 行，第 1 欄</span><span>100%</span><span>Windows (CRLF)</span><span>UTF-8</span></div>'
          : '<div class="pic"><img alt="" src="' + esc(f.img) + '"></div>');
      if (k === 'txt') el.querySelector('textarea').value = f.text;
      layer.appendChild(el);
      st.app = { el: el, id: id }; winEl.classList.add('blur');
      emit('open', { id: id, name: f.name }); emit('change');
    }

    /* ---------- 切資料夾、開關視窗 ---------- */
    function go(folder, keepHist) {
      if (folder === st.folder || !known(folder)) { if (!known(folder)) emit('unused', { what: folder }); return; }
      if (st.ren) commit();
      st.folder = folder; st.sel = st.focus = null;
      if (!keepHist) { st.hist = st.hist.slice(0, st.hi + 1); st.hist.push(folder); st.hi++; }
      list.scrollTop = 0;
      paint(); emit('navigate', { folder: folder }); emit('change');
    }
    function step(d) { var i = st.hi + d; if (i < 0 || i >= st.hist.length) return; st.hi = i; go(st.hist[i], true); }
    function closeWindow(min) {
      if (!st.open) return;
      if (st.ren) commit();
      closeMenu();
      if (min) st.min = true; else { st.open = false; st.sel = st.focus = null; }
      paint(); emit('close', { min: !!min }); emit('change');
    }
    function openWindow() {
      if (st.open && !st.min) { st.min = true; paint(); emit('close', { min: true }); emit('change'); return; }
      if (!st.open) { st.folder = home; st.hist = [home]; st.hi = 0; st.sel = st.focus = null; st.navScroll = 0; }
      st.open = true; st.min = false; paint(); focusRoot(); emit('reopen'); emit('change');
    }

    /* ---------- 滑鼠 ---------- */
    var slowT = 0, last = { id: null, t: 0 };
    function clearSlow() { clearTimeout(slowT); slowT = 0; }
    function keyOf(e) { var n = e.target.closest ? e.target.closest('[data-k]') : null; return n; }
    root.addEventListener('pointerdown', function (e) {
      if (st.dlg) return;
      var n = keyOf(e), k = n && n.getAttribute('data-k');
      if (k === 'ren') return;
      if (st.ren) { commit(); if (st.dlg) return; }
      if (k !== 'find' && !e.target.closest('textarea')) { e.preventDefault(); focusRoot(); }
    });
    root.addEventListener('click', function (e) {
      var n = keyOf(e);
      if (st.dlg) { if (n && /^dlg-/.test(n.getAttribute('data-k'))) st.dlg.done(n.getAttribute('data-k') === 'dlg-yes'); return; }
      if (!n) {
        if (e.target === list || (e.target.closest && e.target.closest('.list'))) { clearSlow(); if (st.sel) select(null); }
        return;
      }
      var k = n.getAttribute('data-k'), v = n.getAttribute('data-v');
      if (k === 'row') {
        var id = n.getAttribute('data-id'), now = Date.now();
        var onName = e.target.closest && e.target.closest('.nm, .ic');
        if (e.detail >= 2) { clearSlow(); return; }
        // 已經選取的檔案，隔一下再點一次名字＝改名
        if (st.sel === id && onName && e.target.closest('.nm') && now - last.t > 500) { clearSlow(); slowT = setTimeout(function () { if (st.sel === id && st.open && !st.menu) startRename(id); }, 500); }
        last = { id: id, t: now };
        if (st.sel !== id) select(id);
        return;
      }
      if (k === 'ren') return;
      if (k === 'm') return pickMenu(v);
      clearSlow();
      if (k === 'nav') return go(v);
      if (k === 'crumb') return go(v);
      if (k === 'back') return step(-1);
      if (k === 'fwd') return step(1);
      if (k === 'up') return go(st.folder.indexOf('/') > 0 ? st.folder.replace(/\/[^\/]*$/, '') : '本機');
      if (k === 'min') return closeWindow(true);
      if (k === 'close') return closeWindow(false);
      // 有瀏覽器視窗時（setBrowser），工作列由外面決定要切到哪一個視窗
      if (browser && (k === 'tb-explorer' || k === 'tb-chrome')) return emit('taskbar', { app: k.slice(3) });
      if (k === 'tb-explorer') return openWindow();
      if (k === 'appclose') return closeApp();
      if (k === 'c-rename') return startRename(st.sel);
      if (k === 'c-trash') return remove(st.sel);
      if (k === 'find') return;
      if (k === 'unused' || /^c-/.test(k)) emit('unused', { what: n.getAttribute('aria-label') || '' });
    });
    root.addEventListener('dblclick', function (e) {
      if (st.dlg) return;
      var n = keyOf(e);
      if (n && n.getAttribute('data-k') === 'row') { clearSlow(); openFile(n.getAttribute('data-id')); }
    });
    root.addEventListener('contextmenu', function (e) {
      var n = keyOf(e), k = n && n.getAttribute('data-k');
      if (k === 'ren' || k === 'find') return;
      e.preventDefault();
      if (st.dlg || st.app && e.target.closest('.app')) return;
      var a = root.getBoundingClientRect(), x = e.clientX - a.left, y = e.clientY - a.top;
      if (k === 'row') { var id = n.getAttribute('data-id'); if (st.ren) commit(); if (st.dlg) return; select(id); openMenu(x, y, id); }
      else if (e.target.closest('.list')) { select(null); openMenu(x, y, null); }
    });
    root.addEventListener('wheel', function (e) { if (e.target.closest('.tree, .sbar')) { e.preventDefault(); scrollNav(e.deltaY > 0 ? 48 : -48); } }, { passive: false });

    /* ---------- 鍵盤 ---------- */
    function onKey(e) {
      if (e.isComposing || e.keyCode === 229) return;
      var a = document.activeElement;
      if (opt.readonly || browser && browser.active || a && a !== document.body && a !== sh) return;   // 示範中、或焦點在本站的按鈕上就不管
      if (sr.activeElement && /^(INPUT|TEXTAREA)$/.test(sr.activeElement.tagName) && !st.dlg) return;
      var k = e.key;
      if (st.dlg) {
        if (e.repeat) return;
        if (k === 'y' || k === 'Y') st.dlg.done(true);
        else if (k === 'n' || k === 'N' || k === 'Escape') st.dlg.done(false);
        else if (k === 'Enter') st.dlg.done(!(sr.activeElement && sr.activeElement.classList.contains('n')));
        else return;
        e.preventDefault(); return;
      }
      if (st.menu) { if (k === 'Escape') { e.preventDefault(); closeMenu(); } else if (k === 'm' || k === 'M') { if (menuKind === 'classic' && st.menu.id) { e.preventDefault(); pickMenu('重新命名'); } } return; }
      if (st.app) { if (k === 'Escape') closeApp(); return; }
      if (!st.open || st.min) return;
      var f = shown(), i = -1;
      f.forEach(function (x, j) { if (x.id === (st.sel || st.focus)) i = j; });
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End') {
        e.preventDefault(); clearSlow();
        if (!f.length) return;
        var j = k === 'Home' ? 0 : k === 'End' ? f.length - 1 : i < 0 ? 0 : Math.max(0, Math.min(f.length - 1, i + (k === 'ArrowDown' ? 1 : -1)));
        select(f[j].id);
      } else if (k === 'F2') { e.preventDefault(); if (st.sel) startRename(st.sel); }
      else if (k === 'Enter') { if (st.sel) { e.preventDefault(); openFile(st.sel); } }
      else if (k === 'Delete') { if (st.sel) { e.preventDefault(); remove(st.sel); } }
      else if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'Z')) { e.preventDefault(); doUndo(); }
      else if (k === 'Escape' && st.sel) select(null);
    }
    document.addEventListener('keydown', onKey);

    var ro = window.ResizeObserver ? new ResizeObserver(function () { scrollNav(0); }) : null;
    if (ro) ro.observe(host);
    paint();

    /* ---------- 給引導和測試用 ---------- */
    function find(target) {
      var m = /^([a-z]+):?(.*)$/.exec(String(target)) || [], t = m[1], v = m[2], n = null;
      var gone = !st.open || st.min;
      if (t === 'taskbar') return sr.querySelector('[data-k="tb-' + v + '"]');
      if (t === 'menu') return st.menu ? sr.querySelector('.menu .mi[data-v="' + v + '"], .menu .mi[data-v^="' + v + '("]') || sr.querySelector('.menu [data-v="' + v + '"]') : null;
      if (t === 'dlg') return sr.querySelector('.dlg .foot .' + (v === 'yes' ? 'y' : 'n'));
      if (gone) return null;
      if (t === 'rename') n = st.ren && st.ren.input;
      else if (t === 'row' || t === 'name' || t === 'icon' || t === 'item') {
        var row = list.querySelector('.row[data-id="' + v + '"]');
        if (!row) return null;
        if (t === 'row') return row;
        if (t === 'name') return row.querySelector('.nm');
        if (t === 'icon') return row.querySelector('.ic');
        // 圖示＋檔名那一塊（示範的手指在這裡）
        var a = row.querySelector('.ic').getBoundingClientRect(), b = row.querySelector('.nm').getBoundingClientRect(), r = row.getBoundingClientRect();
        return { left: a.left, top: r.top, width: Math.max(b.right, a.right + 40) - a.left, height: r.height };
      } else if (t === 'nav') {
        var all = sr.querySelectorAll('.tn[data-v="' + v + '"]'); n = all[0] || null;
      }
      return n || null;
    }
    return {
      find: find,
      el: host, shadow: sr,
      state: function () {
        return {
          open: st.open && !st.min, folder: st.folder, selected: st.sel, menu: !!st.menu, menuFor: st.menu ? st.menu.id : null, dialog: st.dlg ? st.dlg.type : '',
          renaming: st.ren ? { id: st.ren.id, value: st.ren.value } : null, app: st.app ? st.app.id : null,
          files: store[ROOT].map(function (f) { return { id: f.id, name: f.name }; }),
          list: shown().map(function (f) { return { id: f.id, name: f.name, folder: f.dir }; })
        };
      },
      // 另一個視窗（瀏覽器）的狀態：工作列照它畫底線。沒呼叫過就和以前一樣
      setBrowser: function (b) { browser = b; taskbar(); },
      file: byId, byName: byName, folderOf: folderOf, open: openFile,
      // 外層要另外把這個元件放到最上面；沒被點到的地方讓滑鼠穿過去
      openOnTop: function (id) { root.classList.add('float'); openFile(id); },
      endTop: function () { if (!root.classList.contains('float')) return; root.classList.remove('float'); closeApp(); },
      // 之後「存到指定資料夾」用：在某個資料夾放一個檔案
      addFile: function (folder, f) { var x = make(f); (store[folder] = store[folder] || []).push(x); sorted(store[folder]); paint(); emit('change'); return x.id; },
      select: select, startRename: startRename, setRenameText: setRenameText, commit: commit, cancelRename: cancelRename,
      openMenuOn: function (id) {
        var row = list.querySelector('.row[data-id="' + id + '"]'); if (!row) return;
        var a = root.getBoundingClientRect(), r = row.querySelector('.nm').getBoundingClientRect();
        select(id); openMenu(r.left - a.left + Math.min(30, r.width / 2), r.top - a.top + 8, id);
      },
      pickMenu: pickMenu, undo: doUndo, openWindow: openWindow, closeWindow: closeWindow, go: go, remove: remove,
      answer: function (yes) { if (st.dlg) st.dlg.done(yes); },
      destroy: function () { clearSlow(); hideTip(); document.removeEventListener('keydown', onKey); if (ro) ro.disconnect(); st.ren = null; host.remove(); }
    };
  }

  window.ExplorerSim = { create: create };
})();
