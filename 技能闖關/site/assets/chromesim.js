/* ============================================================
   電腦快手｜模擬 Chrome（window.ChromeSim）｜made by 資訊老師黃博胤
   可重用：分頁列、工具列、網址列、下載按鈕與泡泡、右鍵選單、Windows 存檔視窗。
   全部放在 Shadow DOM 裡，不吃本站的樣式，也不放任何本站元素。
   尺寸照真的 Chrome（100% 縮放，上面 87px 是外框）。
   用法：var win = ChromeSim.create(容器, {on:function(事件, 資料){…}});
        網頁畫在 win.page 裡。所有可以點的東西標 data-kq，用 win.find('名字') 找。
   ============================================================ */
(function () {
  'use strict';
  if (window.ChromeSim) return;

  /* ---------- 圖示（Material 樣式的路徑，24×24） ---------- */
  var P = {
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    forward: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
    refresh: 'M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 7.73 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4z',
    close: 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
    star: 'm22 9.24-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28z',
    account: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM7.07 18.28c.43-.9 3.05-1.78 4.93-1.78s4.51.88 4.93 1.78A7.9 7.9 0 0 1 12 20c-1.860 0-3.570-.64-4.93-1.72zm11.29-1.450c-1.430-1.74-4.9-2.330-6.36-2.330s-4.930.59-6.360 2.330A7.96 7.96 0 0 1 4 12c0-4.410 3.590-8 8-8s8 3.590 8 8c0 1.820-.62 3.490-1.64 4.830zM12 6c-1.94 0-3.500 1.560-3.500 3.500S10.060 13 12 13s3.500-1.560 3.500-3.500S13.940 6 12 6zm0 5a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z',
    more: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    download: 'm12 16-5-5 1.400-1.450 2.600 2.600V4h2v8.150l2.600-2.600L17 11zM5 18h14v2H5z',
    chevron: 'M16.590 8.590 12 13.170 7.410 8.590 6 10l6 6 6-6z'
  };
  function svg(d, size, color, extra) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="' + (color || 'currentColor') + '" aria-hidden="true"' + (extra || '') + '><path d="' + d + '"/></svg>';
  }
  var TUNE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#2b2b2b" stroke-width="1.500" aria-hidden="true"><circle cx="4.3" cy="5" r="1.9"/><circle cx="11.7" cy="11" r="1.9"/><path d="M8 5h6M3 11h6" stroke="#6b6b6b" stroke-width="2"/></svg>';
  var PLUS = '<svg width="10" height="10" viewBox="0 0 10 10" fill="#3c4043" aria-hidden="true"><path d="M4.150 0h1.700v4.150H10v1.700H5.850V10h-1.700V5.850H0v-1.700h4.150z"/></svg>';
  // 網頁沒有自己圖示時的地球、新分頁的圖示
  var GLOBE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#5f6368" aria-hidden="true" style="margin:0"><path transform="translate(-1.200 -1.200) scale(1.100)" d="M12 2C6.480 2 2 6.480 2 12s4.480 10 10 10 10-4.480 10-10S17.520 2 12 2zm-1 17.930c-3.950-.49-7-3.850-7-7.930 0-.62.080-1.210.210-1.790L9 15v1c0 1.100.900 2 2 2v1.930zm6.900-2.540c-.26-.81-1-1.390-1.900-1.390h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.100 0 2-.9 2-2v-.41c2.930 1.190 5 4.060 5 7.410 0 2.080-.8 3.970-2.100 5.390z"/></svg>';
  var NEWTAB = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#3c4043"/><circle cx="8" cy="8" r="3.800" fill="#fff"/><circle cx="8" cy="8" r="2.500" fill="#3c4043"/><path d="M8 4.700h6.400M5.150 9.650 1.950 4.100M10.850 9.650 7.650 15.200" stroke="#fff" stroke-width="1.100" fill="none"/></svg>';
  var MENU_ICONS = {
    split: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#474747" stroke-width="1.25" style="top:5px"><path d="M6 2.500H2.600v11H6M8 2.500h5.400v11H8"/><path d="M8 1v14" stroke="#8a8a8a" stroke-width="1.800"/></svg>',
    qr: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#474747" stroke-width="1.2" style="top:4.500px"><path d="M.600 6V2a1.400 1.400 0 0 1 1.4-1.4H6M10 .600h4A1.400 1.400 0 0 1 15.400 2v4M15.400 10v4a1.400 1.400 0 0 1-1.4 1.4h-4M6 15.400H2A1.400 1.400 0 0 1 .600 14v-4"/><path d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z" shape-rendering="crispEdges" fill="#474747" stroke="none"/></svg>',
    lens: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#474747" stroke-width="1.5" style="top:7.500px"><path d="M1.800 7V5.200a2 2 0 0 1 2-2h8.400a2 2 0 0 1 2 2V7M1.800 9.500v1.300a2 2 0 0 0 2 2h4"/><path d="M5.800 2.200h4.400" stroke-width="2"/><circle cx="8" cy="8" r="2.300" fill="#474747" stroke="none"/><circle cx="12.300" cy="12" r="1.500" fill="#474747" stroke="none"/></svg>'
  };
  var CHROME_ICON = '<svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#fff"/><path fill="#ea4335" d="M24 2a22 22 0 0 1 19 11H24a11 11 0 0 0-10.400 7.400L5 13A22 22 0 0 1 24 2z"/><path fill="#fbbc04" d="M43 13a22 22 0 0 1-17 33l9.500-16.500a11 11 0 0 0-.3-11.500z"/><path fill="#34a853" d="M26 46A22 22 0 0 1 5 13l9.500 16.500A11 11 0 0 0 26 34.800z"/><circle cx="24" cy="24" r="9" fill="#4285f4"/></svg>';

  /* ---------- 樣式 ---------- */
  var CSS = [
    ':host{all:initial;display:block;position:absolute;inset:0;overflow:hidden}',
    '*{box-sizing:border-box;margin:0;padding:0}',
    '[hidden]{display:none!important}',
    'button{font:inherit;color:inherit;background:none;border:0;cursor:default}',
    'input{font:inherit}',
    'svg{display:block;flex:none}',
    '.cr{position:absolute;inset:0;display:flex;flex-direction:column;background:#fff;color:#1f1f1f;font:12px/1.35 "Segoe UI Variable Text","Segoe UI","Microsoft JhengHei UI",sans-serif;user-select:none;cursor:default}',
    /* 分頁列 */
    '.strip{position:relative;flex:none;height:40px;background:#d3e3fd;border-top:1px solid #6b6f76}',
    '.tsearch{position:absolute;left:6px;top:5px;width:28px;height:28px;border-radius:10px;background:#e8f0fe;display:grid;place-items:center;color:#0b2347}',
    '.tsearch:hover{background:#f4f8ff}',
    '.tabs{position:absolute;left:40px;top:5px;height:34px;display:flex}',
    '.ctab{position:relative;width:232px;height:34px;border-radius:10px 10px 0 0;background:#fff;display:flex;align-items:center}',
    '.ctab::before,.ctab::after{content:"";position:absolute;bottom:0;width:10px;height:10px}',
    '.ctab::before{left:-10px;background:radial-gradient(circle at 0 0,transparent 9.5px,#fff 10px)}',
    '.ctab::after{right:-10px;background:radial-gradient(circle at 100% 0,transparent 9.5px,#fff 10px)}',
    '.ctab.bg{background:transparent;margin-left:2px}',
    '.ctab.bg::before,.ctab.bg::after{display:none}',
    '.fav{position:absolute;left:10px;top:7px;width:16px;height:16px}',
    '.spin{width:16px;height:16px;border-radius:50%;border:2px solid transparent;border-top-color:#0b57d0;border-right-color:#0b57d0;animation:sp .7s linear infinite}',
    '@keyframes sp{to{transform:rotate(360deg)}}',
    '.title{position:absolute;left:32px;right:36px;top:7px;white-space:nowrap;overflow:hidden;line-height:16px;font-size:12px}',
    '.tclose svg{stroke:currentColor;stroke-width:.200px}',
    '.tclose{position:absolute;right:7px;top:6px;width:16px;height:16px;border-radius:8px;display:grid;place-items:center}',
    '.tclose:hover{background:#e3e3e3}',
    '.plus{width:28px;height:28px;margin:1px 0 0 6px;border-radius:14px;display:grid;place-items:center}',
    '.plus:hover{background:#c0d3f5}',
    '.wctl{position:absolute;right:0;top:-1px;display:flex}',
    '.wctl button{width:46px;height:39px;display:grid;place-items:center}',
    '.wctl button:hover{background:#c0d3f5}',
    '.wctl button.x:hover{background:#e81123;color:#fff}',
    /* 工具列 */
    '.bar{position:relative;flex:none;height:47px;background:#fff;border-bottom:1px solid #dadce0;border-radius:10px 10px 0 0;margin-top:0;display:flex;align-items:flex-start;padding-top:6px}',
    '.nb{position:absolute;top:6px;width:34px;height:34px;border-radius:17px;display:grid;place-items:center;color:#474747}',
    '.nb.rel svg{position:relative;stroke:currentColor;stroke-width:.200px}',
    '.nb.me svg{position:relative;left:-.250px}',
    '.starb svg{position:relative;left:-1.500px;top:-.500px;stroke:currentColor;stroke-width:.800px}',
    '.nb:hover{background:#eceef1}',
    '.nb:disabled{color:#a9abad;background:none}',
    '.omni{position:absolute;left:121px;top:6px;height:34px;border-radius:17px;background:#edf2fa}',
    '.omni:hover{background:#e2e7f0}',
    '.omni.on{background:#fff;box-shadow:0 0 0 2px #0b57d0}',
    '.site{position:absolute;left:5px;top:5px;width:24px;height:24px;border-radius:12px;background:#fff;display:grid;place-items:center}',
    '.url{position:absolute;left:37px;right:48px;top:0;height:34px;border:0;background:transparent;outline:0;font:15px/34px "Segoe UI","Microsoft JhengHei UI",sans-serif;color:transparent;text-overflow:ellipsis;cursor:text}',
    '.omni.on .url{color:#1f1f1f}',
    '.urlv{position:absolute;left:37px;right:48px;top:0;height:34px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;pointer-events:none;font:15px/34px "Segoe UI","Microsoft JhengHei UI",sans-serif;color:#55575c}',
    '.urlv b{font-weight:400;color:#1f1f1f}',
    '.omni.on .urlv{display:none}',
    '.url::selection{background:#0b57d0;color:#fff}',
    '.starb{position:absolute;right:9px;top:3px;width:28px;height:28px;border-radius:14px;display:grid;place-items:center;color:#474747}',
    '.starb:hover{background:#dde3ee}',
    '.cchip{position:absolute;top:6px;height:34px;width:160px;right:45px;border-radius:17px;background:#d3e3fd;display:flex;align-items:center;color:#0a1d3f;padding-left:11px;white-space:nowrap;font-size:12px;letter-spacing:.2px}',
    '.cchip svg{margin-right:7px;color:#0b57d0}',
    '.cchip:hover{background:#c2d7fc}',
    '.me{right:42px;color:#0b57d0}',
    '.kebab{right:6px}',
    '.dl{right:79px;background:#e3e3e3;color:#0b57d0}',
    '.dl:hover{background:#d6d6d6}',
    /* 網頁區 */
    '.view{position:relative;flex:1;min-height:0;background:#fff;overflow:hidden}',
    '.page{position:absolute;inset:0;overflow-x:hidden;overflow-y:auto;background:#fff}',
    '.page::-webkit-scrollbar{width:15px;background:#fcfcfc}',
    '.page::-webkit-scrollbar-thumb{background:#8b8b8b;border-left:3px solid #fcfcfc;border-right:3px solid #fcfcfc;border-radius:8px}',
    '.page::-webkit-scrollbar-thumb:hover{background:#636363}',
    '.page::-webkit-scrollbar-button{display:none}',
    '.page::-webkit-scrollbar-button:single-button:vertical{display:block;height:18px;background-repeat:no-repeat;background-position:center}',
    '.page::-webkit-scrollbar-button:single-button:vertical:decrement{background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%279%27 height=%277%27%3E%3Cpath d=%27M3.5 0h2L9 6v1H0V6z%27 fill=%27%238b8b8b%27/%3E%3C/svg%3E")}',
    '.page::-webkit-scrollbar-button:single-button:vertical:increment{background-position:center 7px}',
    '.page::-webkit-scrollbar-button:single-button:vertical:increment{background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%279%27 height=%277%27%3E%3Cpath d=%27M0 0h9v1L5.5 7h-2L0 1z%27 fill=%27%238b8b8b%27/%3E%3C/svg%3E")}',
    '.page::-webkit-scrollbar-button:single-button:vertical:decrement{background-position:center 5px}',
    /* 右鍵選單 */
    '.shade{position:absolute;inset:0;z-index:20}',
    '.menu{position:absolute;z-index:21;width:264px;background:#fff;border-radius:12px;padding:13px 0 11px;box-shadow:0 6px 20px rgba(0,0,0,.24),0 1px 4px rgba(0,0,0,.14);outline:0}',
    '.mi{display:flex;align-items:center;width:100%;height:28px;padding-left:53px;position:relative;text-align:left;font-size:12px;white-space:nowrap;color:#1f1f1f;letter-spacing:.1px}',
    '.mi svg{position:absolute;left:22px;top:6px}',
    '.mi.on{background:#e9eef6}',
    '.msep{height:1px;background:#d3e3fd;margin:9px 0 8px}',
    '.msep:nth-last-child(2){margin-bottom:11px}',
    /* 下載泡泡 */
    '.bubble{position:absolute;z-index:15;top:82px;right:24px;width:322px;height:90px;border-radius:12px;background:#fff;box-shadow:0 4px 16px rgba(0,0,0,.28),0 0 2px rgba(0,0,0,.2)}',
    '.bubble .fi{position:absolute;left:25px;top:21px}.bubble .fi svg{width:20px;height:20px;transform:scale(.940,1.050);transform-origin:100% 100%}',
    '.bubble .fn{position:absolute;left:61px;right:16px;top:19px;font-size:14px;line-height:16px;overflow-wrap:anywhere;max-height:32px;overflow:hidden}',
    '.bubble .fs{position:absolute;left:61px;top:58px;font-size:12px;line-height:14px;color:#5e5e5e}',
    // 檔名只有一行時，大小緊接在下面（真的兩行中心差 18px），泡泡也矮一點
    '.bubble.one{height:72px}.bubble.one .fs{top:36px}',
    '.bubble:hover{background:#f7f8f9}',
    /* 存檔視窗：可以瀏覽資料夾（傳 fs 才用到） */
    '.dlg:focus{outline:0}',
    '.dlg .si,.dlg .nav .arr,.dlg .nf{cursor:default}',
    '.dlg .rows{height:calc(100% - 24px);overflow-y:auto;padding:0 12px 0 4px}',
    '.dlg .fr{display:flex;align-items:center;height:22px;white-space:nowrap;border:1px solid transparent}',
    '.dlg .fr:hover{background:#e5f3ff}',
    '.dlg .fr.sel{background:#cce8ff;border-color:#99d1ff}',
    '.dlg .fr>span{flex:none;overflow:hidden;text-overflow:ellipsis;padding-left:8px;color:#6d6d6d}',
    '.dlg .fr>span:first-child{width:235px;display:flex;align-items:center;gap:6px;color:#1b1b1b;padding-left:5px}',
    '.dlg .fr input{flex:1;min-width:0;height:19px;border:1px solid #333;outline:0;padding:0 2px;font:12px "Segoe UI","Microsoft JhengHei UI",sans-serif}',
    '.dlg .path [data-go]{padding:4px 3px;margin:0 -3px}',
    '.dlg .path [data-go]:hover{background:#e5f3ff}',
    '.dlg .ask{position:absolute;inset:0;z-index:2;background:rgba(0,0,0,.06)}',
    '.dlg .ask>div{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:360px;background:#fff;border:1px solid #6e6e6e;border-radius:8px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.34)}',
    '.dlg .ask h4{font:12px "Segoe UI","Microsoft JhengHei UI",sans-serif;padding:8px 12px}',
    '.dlg .ask p{display:flex;gap:14px;align-items:center;padding:12px 16px 20px;font-size:12px;overflow-wrap:anywhere}',
    '.dlg .ask p b{flex:none;width:28px;height:28px;border-radius:50%;background:#f8b319;color:#1b1b1b;text-align:center;font:700 18px/28px "Segoe UI"}',
    '.dlg .ask footer{display:flex;justify-content:flex-end;gap:10px;padding:10px 12px;background:#f0f0f0;border-top:1px solid #dfdfdf}',
    /* Windows 存檔視窗 */
    '.block{position:absolute;inset:0;z-index:30}',
    '.dlg{position:absolute;z-index:31;display:flex;flex-direction:column;background:#fff;border:1px solid #6e6e6e;border-radius:8px;overflow:hidden;box-shadow:0 14px 40px rgba(0,0,0,.34);font:12px/1.4 "Segoe UI","Microsoft JhengHei UI",sans-serif;color:#1b1b1b}',
    '.dlg .tt{flex:none;height:26px;background:#f3f3f3;display:flex;align-items:center;padding-left:12px;gap:8px}',
    '.dlg .tt button{margin-left:auto;width:46px;height:25px;display:grid;place-items:center}',
    '.dlg .tt button:hover{background:#e81123;color:#fff}',
    '.dlg .nav{flex:none;height:46px;display:flex;align-items:center;padding:0 9px 0 14px;gap:0}',
    '.dlg .nav .arr{width:28px;display:grid;place-items:center;color:#1b1b1b}',
    '.dlg .nav .arr.off{color:#b0b0b0}',
    '.dlg .path{flex:1;height:30px;margin-left:8px;border:1px solid #d9d9d9;display:flex;align-items:center;padding:0 8px;gap:7px;white-space:nowrap;overflow:hidden;font-size:12px}',
    '.dlg .path .rf{margin-left:auto}',
    '.dlg .find{width:180px;height:30px;margin-left:9px;border:1px solid #d9d9d9;display:flex;align-items:center;padding-left:12px;gap:12px;color:#6b6b6b}',
    '.dlg .cmdbar{flex:none;height:27px;display:flex;align-items:center;padding:0 14px 0 16px;gap:28px;background:#f5f6f8;border-top:1px solid #ededed;border-bottom:1px solid #e3e3e3}',
    '.dlg .cmdbar .r{margin-left:auto;display:flex;align-items:center;margin-right:6px}',
    '.dlg .cmdbar .dn{width:0;height:0;margin:2px 27px 0 8px;border:3px solid transparent;border-bottom:0;border-top:3.500px solid #333}',
    '.dlg .help{width:15px;height:15px;border-radius:50%;background:#0067c0;color:#fff;font:700 10px/15px "Segoe UI";text-align:center}',
    '.dlg .mid{flex:1;min-height:0;display:flex}',
    '.dlg .snav{flex:none;width:145px;overflow-x:hidden;overflow-y:auto;border-right:1px solid #ededed}',
    '.dlg .snav::-webkit-scrollbar{width:14px;background:#f0f0f0}',
    '.dlg .snav::-webkit-scrollbar-thumb{background:#8a8a8a;border-left:5px solid #f0f0f0;border-right:5px solid #f0f0f0;background-clip:padding-box}',
    '.dlg .si{display:flex;align-items:center;flex:none;height:22.600px;padding-left:9px;white-space:nowrap}',
    '.dlg .si>svg{margin-right:2px}',
    '.dlg .si.pinned{padding-left:15px}',
    '.dlg .si:hover{background:#e5f3ff}',
    '.dlg .si.sel{background:#d9d9d9}',
    '.dlg .si.sub{padding-left:17px}',
    '.dlg .si .tw{width:13px;margin-right:5px;color:#5a5a5a}',
    '.dlg .si .pin{margin-left:auto;margin-right:8px;color:#8a8a8a}',
    '.dlg .gap{height:6px}',
    '.dlg .list{flex:1;min-width:0;position:relative}',
    '.dlg .cols{display:flex;height:24px;color:#4c607a;position:relative}',
    '.dlg .cols .sort{position:absolute;left:127px;top:0;width:7px;height:7px;border:solid #777;border-width:1px 0 0 1px;transform:translateY(3px) rotate(45deg) scale(.800)}',
    '.dlg .cols span{border-right:1px solid #e5e5e5;padding:3px 0 0 8px;overflow:hidden;white-space:nowrap}',
    '.dlg .empty{width:542px;text-align:center;color:#6d6d6d;padding-top:12px}',
    '.dlg .form{flex:none;background:#fff;border-top:1px solid #ededed;padding:8px 10px 8px 0}',
    '.dlg .row{display:flex;align-items:center;height:22px;margin-top:1px;position:relative}',
    '.dlg .row .dd{position:absolute;right:4px;top:5px;color:#555;pointer-events:none}',
    '.dlg .row .in{padding-right:20px!important}',
    '.dlg .grip{position:absolute;right:2px;bottom:2px;width:9px;height:9px;background:radial-gradient(circle,#9a9a9a 1px,transparent 1.300px) 0 0/3px 3px;clip-path:polygon(100% 0,100% 100%,0 100%,0 66%,33% 66%,33% 33%,66% 33%,66% 0)}',
    '.dlg .row label{width:117px;text-align:right;padding-right:6px;white-space:nowrap}',
    '.dlg .row .in{flex:1;min-width:0;height:21px;border:1px solid #ccc;border-bottom-color:#868686;background:#fff;padding:0 3px;outline:0;font:12px "Segoe UI","Microsoft JhengHei UI",sans-serif;color:#1b1b1b;display:flex;align-items:center}',
    '.dlg input.in:focus{border-color:#0067c0}',
    '.dlg input.in::selection{background:#0078d7;color:#fff}',
    '.dlg .dfoot{flex:none;height:50px;position:relative;background:#f0f0f0;border-top:1px solid #dfdfdf;display:flex;align-items:center;justify-content:flex-end;padding:0 23px 0 14px;gap:12px}',
    '.dlg .dfoot .hide{margin-right:auto;display:flex;align-items:center;gap:6px}',
    '.dlg .btn{width:76px;height:23px;border:1px solid #d0d0d0;border-bottom-color:#bcbcbc;border-radius:4px;background:#fdfdfd;text-align:center}',
    '.dlg .btn:hover{background:#e0eef9;border-color:#0067c0}',
    '.dlg .btn.def{border-color:#0067c0}',
    /* 多個分頁 */
    '.tabs.multi .ctab{margin:0 6px 0 0}',
    '.tabs.multi .ctab.on{z-index:2}',
    '.tabs.multi .ctab.bg:hover{background:#e7effd;border-radius:10px}',
    '.tabs.multi .plus{margin-left:0}',
    '.tsep{position:absolute;left:234px;top:6px;width:2px;height:16px;border-radius:1px;background:#a8c7fa}',
    '.fav .wait{position:relative;display:block;width:16px;height:16px}',
    '.fav .wait .spin{position:absolute;inset:-1px;width:18px;height:18px;border-right-color:transparent;border-left-color:transparent}',
    '.fav .wait>svg{position:absolute;left:3px;top:3px;width:10px;height:10px}',
    /* 網址列：反白、下拉、右邊的小圖示、左邊的通知膠囊 */
    '.omni.sel,.omni.ntp{background:#fff;box-shadow:0 0 0 2px #0b57d0}',
    '.omni.sel .urlv{color:#fff}',
    '.omni.sel .urlv b{color:#fff}',
    '.omni.sel .urlv span{background:#0b57d0;display:inline-block;height:19px;line-height:19px;vertical-align:middle;margin-top:-3px}',
    '.pi{position:absolute;top:5px;width:24px;height:24px;border-radius:12px;background:#d3d7df;display:grid;place-items:center;color:#474747}',
    '.omni .starb~.pi{right:43px}',
    '.ntph{position:absolute;left:37px;top:0;height:34px;white-space:nowrap;font:14px/34px "Segoe UI","Microsoft JhengHei UI",sans-serif;color:#5f6368;letter-spacing:.1px}',
    '.aimode{position:absolute;right:5px;top:5px;width:82px;height:24px;border-radius:12px;background:#d3e3fd;display:flex;align-items:center;justify-content:center;gap:4px;font-size:12px;color:#0a1d3f;white-space:nowrap}',
    '.omni.ntp .url,.omni.ntp .urlv,.omni.ntp .starb{visibility:hidden}',
    '.nchip{position:absolute;left:5px;top:5px;height:24px;border-radius:12px;display:flex;align-items:center;gap:5px;padding-left:7px;font-size:12px;white-space:nowrap;background:#c3cad6;color:#0b57d0;z-index:2}',
    '.nchip.no{background:#fff;color:#1f1f1f;width:68px}',
    '.omni.chip-ask .site,.omni.chip-no .site{display:none}',
    '.omni.chip-ask .url,.omni.chip-ask .urlv{left:129px}',
    '.omni.chip-no .url,.omni.chip-no .urlv{left:81px}',
    '.ndrop{position:absolute;left:115px;top:41px;height:134px;border-radius:16px;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.24),0 0 3px rgba(0,0,0,.14);z-index:14;font-size:14px}',
    '.ndrop>*{position:absolute;white-space:nowrap}',
    '.ndrop .u{left:56px;top:13px;height:19px;line-height:19px;background:#0b57d0;color:#fff;font:15px/19px "Segoe UI","Microsoft JhengHei UI",sans-serif}',
    /* 搜尋列（Ctrl+F） */
    '.findbar{position:absolute;top:80px;width:350px;height:52px;border-radius:10px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.22),0 0 3px rgba(0,0,0,.16);z-index:14}',
    '.findbar>*{position:absolute;white-space:nowrap}',
    '.findbar .ft{left:16px;top:17px;font-size:12px;line-height:18px;letter-spacing:.3px}',
    '.findbar .ft i{display:inline-block;width:1px;height:15px;background:#000;vertical-align:-3px;animation:blink 1.1s steps(1) infinite}',
    '@keyframes blink{50%{opacity:0}}',
    '.findbar .fc{right:141px;top:18px;font-size:12px;line-height:16px;color:#474747}',
    '.findbar .fl{left:225px;top:9px;width:1px;height:33px;background:#d3e3fd}',
    '.findbar button{top:12px;width:28px;height:28px;border-radius:14px;display:grid;place-items:center;color:#474747}',
    '.findbar button.off{color:#b4b6b8}',
    /* 縮放泡泡 */
    '.zbub{position:absolute;top:80px;width:258px;height:51px;border-radius:14px;background:#fff;border:1px solid #e1e3e1;box-shadow:0 3px 10px rgba(0,0,0,.14);z-index:14}',
    '.zbub>*{position:absolute;white-space:nowrap}',
    '.zbub .zp{left:16px;top:18px;font-size:12px;line-height:16px}',
    '.zbub button{top:12px;width:28px;height:28px;border-radius:14px;display:grid;place-items:center;color:#1f1f1f}',
    '.zbub .zr{left:176px;top:6px;width:64px;height:37px;border-radius:19px;border:1px solid #a8c7fa;color:#0b57d0;font-size:12px}',
    /* 通知權限泡泡 */
    '.nbub{position:absolute;left:120px;top:76px;width:322px;height:181px;border-radius:14px;background:#fff;border:1px solid #e1e3e1;box-shadow:0 4px 14px rgba(0,0,0,.2);z-index:15}',
    '.nbub>*{position:absolute;white-space:nowrap}',
    '.nbub .nt{left:20px;top:20px;width:250px;white-space:normal;overflow-wrap:anywhere;font:16px/24px "Segoe UI","Microsoft JhengHei UI",sans-serif;letter-spacing:.7px}',
    '.nbub .nt b{font-weight:400;font-size:17.4px;letter-spacing:.15px;-webkit-text-stroke:.25px}',
    '.nbub .nx{left:278px;top:16px;width:28px;height:28px;border-radius:14px;display:grid;place-items:center;color:#1f1f1f}',
    '.nbub .nb1{left:23px;top:88px}',
    '.nbub .nl{left:48px;top:87px;font-size:12px;line-height:17px}',
    '.nbub .ok{top:122px;width:64px;height:37px;border-radius:19px;background:#d3e3fd;color:#0a1d3f;font-size:12px}',
    '.nbub .ok:hover{background:#bdd4fb}',
    /* 左下角的網址提示 */
    '.stat{position:absolute;left:0;bottom:0;height:21px;padding:0 8px 0 5px;border-top-right-radius:8px;background:#d3e3fd;color:#474747;font-size:12px;line-height:20px;white-space:nowrap;z-index:12;max-width:60%;overflow:hidden}',
    /* 新分頁 */
    '.ntpage{position:absolute;inset:0;overflow-y:scroll;background:#fff}',
    '.ntpage::-webkit-scrollbar{width:15px;background:#fcfcfc}',
    '.ntpage::-webkit-scrollbar-thumb{background:#8b8b8b;border-left:3px solid #fcfcfc;border-right:3px solid #fcfcfc;border-radius:8px}',
    '.ntpage .in{position:relative;height:585px}',
    '.ntpage .in>*{position:absolute;white-space:nowrap}'
  ].join('');

  function el(html) { var t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- 存檔視窗的小圖示 ---------- */
  function ico(kind) {
    var s = '<svg width="16" height="16" viewBox="0 0 16 16">';
    var map = {
      desktop: '<defs><linearGradient id="kq-desk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fd6e0"/><stop offset="1" stop-color="#1673c9"/></linearGradient></defs><rect x="1" y="2" width="14" height="11.500" rx="1.500" fill="url(#kq-desk)"/><path d="M1 11h14v1a1.500 1.500 0 0 1-1.500 1.500h-11A1.500 1.500 0 0 1 1 12z" fill="#0d5ea8"/><path d="M3 4.500h1.500M3 6.500h1.500" stroke="#d8fbff" stroke-width="1"/>',
      down: '<defs><linearGradient id="kq-down" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fc7a0"/><stop offset="1" stop-color="#0b8a63"/></linearGradient></defs><path d="M8 1.500v9M3.800 6.800 8 11l4.200-4.200M3 14h10" fill="none" stroke="url(#kq-down)" stroke-width="1.900" />',
      doc: '<defs><linearGradient id="kq-doc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c5d5e4"/><stop offset="1" stop-color="#6f8aa6"/></linearGradient></defs><rect x="2.500" y="1.500" width="11" height="13" rx="1" fill="url(#kq-doc)"/><path d="M5 5h3M5 7.500h6M5 10h6" stroke="#fff" stroke-width="1"/><path d="M9 4h2v2H9z" fill="#2f6fb5"/>',
      pic: '<defs><linearGradient id="kq-pic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55c2f5"/><stop offset="1" stop-color="#1565c0"/></linearGradient></defs><rect x="1.500" y="2.500" width="13" height="11" rx="1.500" fill="url(#kq-pic)"/><path d="m2 12.500 4-5 3 3 2-2 3 4z" fill="#eaf6ff"/><circle cx="11" cy="5.500" r="1.100" fill="#fff"/>',
      music: '<defs><linearGradient id="kq-music" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4866a"/><stop offset="1" stop-color="#9b4fb4"/></linearGradient></defs><circle cx="8" cy="8" r="7" fill="url(#kq-music)"/><path d="M7.200 11V5l3.600 1.200V8" stroke="#fff" fill="none" stroke-width="1.200"/><circle cx="6.200" cy="11" r="1.500" fill="#fff"/>',
      video: '<defs><linearGradient id="kq-video" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a66be0"/><stop offset="1" stop-color="#5b2f9e"/></linearGradient></defs><rect x="1.500" y="2" width="13" height="12" rx="2" fill="url(#kq-video)"/><path d="m6 5.500 5 2.500-5 2.500z" fill="#fff"/>',
      pc: '<rect x="1.500" y="2.500" width="13" height="9" rx="1" fill="#2a9be0"/><path d="M6 14h4M8 11.500V14" stroke="#555" stroke-width="1.400"/>',
      disk: '<defs><linearGradient id="kq-disk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d5d9de"/><stop offset="1" stop-color="#7b8088"/></linearGradient></defs><rect x="1.500" y="8" width="13" height="5" rx="1" fill="url(#kq-disk)"/><circle cx="12" cy="10.500" r="1" fill="#4cc94c"/><path d="M3 2.500h4.500v4H3zM8.500 2.500H13v4H8.500z" fill="#1e90d8"/>',
      cloud: '<defs><linearGradient id="kq-cloud" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f62c4"/><stop offset="1" stop-color="#4cc3f5"/></linearGradient></defs><path d="M3.800 13a3.200 3.200 0 0 1-.6-6.300 4.300 4.300 0 0 1 8-1 3.700 3.700 0 0 1 .3 7.300z" fill="url(#kq-cloud)"/>',
      page: '<path d="M3 1.500h7L13.500 5v9.500H3z" fill="#fff" stroke="#8a8a8a"/><path d="M10 1.500V5h3.500" fill="none" stroke="#8a8a8a"/>',
      net: '<rect x="1.500" y="3" width="10" height="7" rx="1" fill="#7fb6e8"/><rect x="5" y="6" width="10" height="7" rx="1" fill="#2a8fe0"/><path d="M8 14.500h4" stroke="#555" stroke-width="1.200"/>',
      folder: '<path d="M1.500 3.500h4.700l1.600 1.700h6.700v8H1.500z" fill="#e8a825"/><path d="M1.500 6h13v7.200h-13z" fill="#ffd65c"/>',
      file: '<path d="M2.500 1h7.500l3.500 3.500V15h-11z" fill="#fafafa" stroke="#bdbdbd"/><path d="M10 1v3.500h3.500" fill="none" stroke="#bdbdbd"/><rect x="4" y="6" width="8" height="7" fill="#0f6cbd"/><path d="m4 13 2.800-3.500 1.800 2 1.200-1.300L12 13z" fill="#fff"/><circle cx="9.800" cy="8" r=".9" fill="#fff"/>'
    };
    return s + map[kind] + '</svg>';
  }
  var AIQ = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M10.500 4.600a7 7 0 1 0 7.400 7.900M15.300 15.600 20.500 21"/><path d="M17.500 0c.7 3.600 2.200 5.100 5.800 5.800-3.600.7-5.100 2.200-5.800 5.800-.7-3.600-2.200-5.100-5.800-5.800 3.600-.7 5.100-2.200 5.800-5.800z" fill="currentColor" stroke="none"/></svg>';
  var LENS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><path d="M3 9V7.500A4.500 4.500 0 0 1 7.500 3H9M15 3h1.500A4.500 4.500 0 0 1 21 7.500V9M3 15v1.500A4.500 4.500 0 0 0 7.500 21H10"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/><circle cx="18.500" cy="18.500" r="2.500" fill="currentColor" stroke="none"/></svg>';
  var THIN = function (d, w, h) { return '<svg width="' + (w || 14) + '" height="' + (h || 14) + '" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.100"><path d="' + d + '"/></svg>'; };

  function create(host, opt) {
    opt = opt || {};
    var mount = document.createElement('div');
    mount.className = 'chromesim';
    mount.setAttribute('lang', 'zh-TW');
    mount.style.cssText = 'position:absolute;inset:0;max-width:none;margin:0';
    host.appendChild(mount);
    var root = mount.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="cr" lang="zh-TW">' +
      '<div class="strip">' +
      '<button class="tsearch" data-ui="搜尋分頁">' + '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.700" aria-hidden="true"><path d="M4.200 6.200 8 10l3.800-3.800"/></svg>' + '</button>' +
      '<div class="tabs"><div class="ctab"><span class="fav"></span><span class="title"></span><button class="tclose" data-ui="關閉分頁">' + svg(P.close, 14) + '</button></div>' +
      '<button class="plus" data-ui="開新分頁">' + PLUS + '</button></div>' +
      '<div class="wctl"><button data-ui="最小化">' + THIN('M2 7h10') + '</button><button data-ui="最大化">' + THIN('M2.500 2.500h9v9h-9z') + '</button><button class="x" data-ui="關閉視窗">' + THIN('M2 2l10 10M12 2 2 12') + '</button></div>' +
      '</div>' +
      '<div class="bar">' +
      '<button class="nb back" style="left:6px" data-nav="back" aria-label="返回">' + svg(P.back.replace('M20 11H7.83','M21.300 11H7.83').replace('H20v-2z','H21.300v-2z'), 18) + '</button>' +
      '<button class="nb fwd" style="left:42px" data-nav="forward" aria-label="下一頁">' + svg(P.forward.replace('H4v2','H2.700v2'), 18) + '</button>' +
      '<button class="nb rel" style="left:78px" data-nav="reload" data-kq="reload" aria-label="重新載入">' + svg(P.refresh, 20) + '</button>' +
      '<div class="omni" data-kq="url"><button class="site" data-ui="網站資訊">' + TUNE + '</button><input class="url" spellcheck="false" aria-label="網址列"><span class="urlv" aria-hidden="true"></span><button class="starb" data-ui="加入書籤">' + svg(P.star, 16) + '</button></div>' +
      '<button class="cchip" data-ui="登入 Chrome">' + svg(P.account, 18) + '要登入 Chrome 嗎？</button>' +
      '<button class="nb me" data-ui="個人資料" hidden>' + svg(P.account, 18.5) + '</button>' +
      '<button class="nb dl" data-nav="downloads" aria-label="下載" hidden>' + '<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M18 10v9M14 15.500l4 4 4-4M12 20v2.500A1.500 1.500 0 0 0 13.500 24h9a1.500 1.500 0 0 0 1.500-1.500V20"/><path d="M11 28h14" stroke-width="2"/></svg>' + '</button>' +
      '<button class="nb kebab" data-ui="自訂及控制 Chrome">' + svg(P.more, 18) + '</button>' +
      '</div>' +
      '<div class="view"><div class="page"></div></div>' +
      '</div>';

    var cr = root.querySelector('.cr'), page = root.querySelector('.page'), view = root.querySelector('.view');
    var q = function (s) { return root.querySelector(s); };
    var omni = q('.omni'), url = q('.url'), tabs = q('.tabs'), tab = q('.ctab'), fav = q('.fav'), title = q('.title');
    var on = opt.on || function () {};
    var full = '', shown = '', loadTimer = null, favHtml = '', menu = null, dialog = null, bubble = null, profile = 'chip', hasDl = false;
    var reserve = 0, findBox = null, zoomBox = null, dropBox = null, noteBox = null, statBox = null, pIcon = {}, ntp = null, loading = false;

    function layout() {
      var w = mount.clientWidth || 1366;
      var right = 45 + reserve;   // 右邊三點
      var right2;
      var chip = profile === 'chip';
      q('.cchip').hidden = !chip; q('.me').hidden = chip;
      q('.dl').hidden = !hasDl;
      right2 = chip ? 45 + 160 + 9 : 86 + reserve;
      if (hasDl) { q('.dl').style.right = (chip ? right + 160 + 6 : 79 + reserve) + 'px'; right2 += 36; }
      if (!chip) q('.me').style.right = (42 + reserve) + 'px';
      var ow = Math.max(120, w - 121 - right2), edge = 121 + ow;
      omni.style.width = ow + 'px';
      if (findBox) findBox.style.left = (edge + 1 - 350) + 'px';
      if (zoomBox) zoomBox.style.left = (edge - 37 - 258) + 'px';
      if (dropBox) dropBox.style.width = (edge + 7 - 115) + 'px';
    }
    var ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(mount);
    layout();

    /* ---------- 右鍵選單 ---------- */
    function closeMenu() { if (!menu) return; menu.shade.remove(); menu.box.remove(); var f = menu.onClose; menu = null; if (f) f(); }
    // items：[{id, label, icon}] 或 '-'；x、y 是整個瀏覽器視窗裡的座標
    function openMenu(items, x, y, onPick, info) {
      closeMenu();
      var shade = el('<div class="shade"></div>'), box = el('<div class="menu" role="menu" tabindex="-1"></div>');
      box.innerHTML = items.map(function (it, i) {
        return it === '-' ? '<div class="msep"></div>' :
          '<button class="mi" role="menuitem" data-i="' + i + '" data-kq="ctx:' + esc(it.label) + '">' + (it.icon ? MENU_ICONS[it.icon] : '') + esc(it.label) + '</button>';
      }).join('');
      cr.appendChild(shade); cr.appendChild(box);
      var W = cr.clientWidth, H = cr.clientHeight, w = box.offsetWidth, h = box.offsetHeight;
      // 靠近邊界時往另一邊開
      var left = x + w > W ? Math.max(0, x - w) : x;
      var top = y + h > H ? y - h : y;
      if (top < 0) top = Math.max(0, H - h);
      box.style.left = left + 'px'; box.style.top = top + 'px';
      menu = { shade: shade, box: box, info: info };
      var cur = -1, list = [].slice.call(box.querySelectorAll('.mi'));
      function mark(i) { cur = i; list.forEach(function (b, k) { b.classList.toggle('on', k === i); }); }
      list.forEach(function (b, k) { b.addEventListener('mouseenter', function () { mark(k); }); b.addEventListener('mouseleave', function () { mark(-1); }); });
      function pick(b) { var it = items[+b.getAttribute('data-i')]; closeMenu(); onPick(it); }
      box.addEventListener('click', function (e) { var b = e.target.closest('.mi'); if (b) pick(b); });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark((cur + (e.key === 'ArrowDown' ? 1 : list.length - (cur < 0 ? 0 : 1))) % list.length); }
        else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); pick(list[cur]); }
        else if (e.key === 'Escape') { e.preventDefault(); closeMenu(); }
      });
      shade.addEventListener('mousedown', function (e) { e.preventDefault(); closeMenu(); });
      shade.addEventListener('contextmenu', function (e) { e.preventDefault(); closeMenu(); });
      box.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      box.addEventListener('mousedown', function (e) { e.preventDefault(); });
      box.focus({ preventScroll: true });
    }

    /* ---------- 存檔視窗 ---------- */
    function closeDialog() { if (!dialog) return; dialog.block.remove(); dialog.box.remove(); dialog = null; }
    // 可以瀏覽資料夾的版本：o.fs＝{路徑:[{name, folder, size, date}]}（共用同一個物件，新增資料夾會寫進去）。
    // o.dir＝一開始在哪裡；o.onSave(檔名, 路徑)；o.onFs()＝資料夾有變；o.onOpen(api) 給引導查目前在哪。
    function browseDialog(o, box, input) {
      var fs = o.fs, PC = ['桌面', '下載', '文件', '圖片', '音樂', '影片', '本機磁碟 (C:)'];
      var ICON = { 桌面: 'desktop', 下載: 'down', 文件: 'doc', 圖片: 'pic', 音樂: 'music', 影片: 'video', 本機: 'pc', '本機磁碟 (C:)': 'disk' };
      var collator; try { collator = new Intl.Collator('zh-Hant-TW-u-co-stroke', { numeric: true }); } catch (e) { collator = { compare: function (a, b) { return a < b ? -1 : 1; } }; }
      var st = { path: o.dir || '下載', hist: [o.dir || '下載'], hi: 0, sel: null };
      var list = box.querySelector('.list'), cols = list.querySelector('.cols'), pathEl = box.querySelector('.path');
      var arrs = box.querySelectorAll('.nav .arr'), saveBtn = box.querySelector('[data-act=save]');
      var rows = document.createElement('div'); rows.className = 'rows';
      list.innerHTML = ''; list.appendChild(cols); list.appendChild(rows);
      arrs[0].setAttribute('data-kq', 'dlg:back'); arrs[3].setAttribute('data-kq', 'dlg:up');
      var nf = [].filter.call(box.querySelectorAll('.cmdbar>span'), function (n) { return n.textContent === '新增資料夾'; })[0];
      nf.className = 'nf'; nf.setAttribute('data-kq', 'dlg:new');
      var navs = [].slice.call(box.querySelectorAll('.snav .si'));
      navs.forEach(function (n) {
        var name = n.querySelector('.tw+svg+span').textContent;
        n.setAttribute('data-path', name); n.setAttribute('data-kq', 'dlg:nav:' + name);
      });
      box.querySelector('.snav').scrollTop = 0;
      function leaf(p) { return p.split('/').pop(); }
      function join(n) { return st.path === '本機' ? n : st.path + '/' + n; }
      function parent() { if (st.path === '本機') return null; var i = st.path.lastIndexOf('/'); return i < 0 ? '本機' : st.path.slice(0, i); }
      function items(p) { return p === '本機' ? PC.map(function (n) { return { name: n, folder: true }; }) : (fs[p] || []); }
      function find(n) { var l = n.toLowerCase(); return items(st.path).filter(function (x) { return x.name.toLowerCase() === l; })[0]; }
      function selected() { var x = st.sel && find(st.sel); return x && x.folder ? x : null; }
      function when(d) { d = new Date(d || '2026-10-12T09:30:00'); var h = d.getHours(), p = function (v) { return (v < 10 ? '0' : '') + v; }; return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + (h < 12 ? '上午' : '下午') + ' ' + p(h % 12 || 12) + ':' + p(d.getMinutes()); }
      function mark() {
        [].forEach.call(rows.children, function (r) { r.classList.toggle('sel', r.getAttribute('data-name') === st.sel); });
        saveBtn.textContent = selected() ? '開啟(O)' : '存檔(S)';
      }
      function render() {
        var segs = st.path === '本機' ? [] : st.path.split('/'), sep = THIN('M5 3l4 4-4 4', 10, 10);
        pathEl.innerHTML = ico(ICON[leaf(st.path)] || 'folder') + '<span data-go="本機">本機</span>' + segs.map(function (x, i) { return sep + '<span data-go="' + esc(segs.slice(0, i + 1).join('/')) + '">' + esc(x) + '</span>'; }).join('') +
          '<span class="rf">' + THIN('M3 5l4 4 4-4', 12, 12) + '</span>' + svg(P.refresh, 15);
        box.querySelector('.find').lastChild.textContent = '搜尋 ' + leaf(st.path);
        arrs[0].classList.toggle('off', st.hi <= 0); arrs[1].classList.toggle('off', st.hi >= st.hist.length - 1); arrs[3].classList.toggle('off', !parent());
        var on = false;
        navs.forEach(function (n) { var hit = !on && n.getAttribute('data-path') === st.path; n.classList.toggle('sel', hit); if (hit) on = true; });
        // 和存檔類型一樣的檔案才列出來
        var show = items(st.path).filter(function (x) { return x.folder || /\.jpe?g$/i.test(x.name); });
        if (st.path !== '本機') show.sort(function (a, b) { return (b.folder ? 1 : 0) - (a.folder ? 1 : 0) || collator.compare(a.name, b.name); });
        rows.innerHTML = show.map(function (x) {
          return '<div class="fr" data-name="' + esc(x.name) + '" data-kq="dlg:item:' + esc(x.name) + '"><span style="width:235px">' + ico(x.folder ? (st.path === '本機' ? ICON[x.name] : 'folder') : 'file') + '<span>' + esc(x.name) + '</span></span>' +
            '<span style="width:126px">' + (st.path === '本機' ? '' : when(x.date)) + '</span><span style="width:106px">' + (x.folder ? '檔案資料夾' : 'JPG 檔案') + '</span><span style="width:70px">' + (x.folder ? '' : Math.max(1, Math.ceil((x.size || 0) / 1024)) + ' KB') + '</span></div>';
        }).join('') || '<div class="empty">沒有符合搜尋條件的項目</div>';
        mark();
      }
      function go(p, keep) {
        st.sel = null;
        if (p !== st.path && !keep) { st.hist = st.hist.slice(0, st.hi + 1); st.hist.push(p); st.hi++; }
        st.path = p; render();
      }
      function step(d) { var i = st.hi + d; if (i < 0 || i >= st.hist.length) return; st.hi = i; go(st.hist[i], true); }
      function cancel() { closeDialog(); o.onCancel(); }
      function finish(name) { var p = st.path; closeDialog(); o.onSave(name, p); }
      function ask(name) {
        var a = el('<div class="ask"><div role="alertdialog" aria-label="確認另存新檔"><h4>確認另存新檔</h4><p><b>!</b><span>' + esc(name) + ' 已經存在。<br>您要取代它嗎？</span></p>' +
          '<footer><button class="btn" data-ask="yes" data-kq="dlg:yes">是(Y)</button><button class="btn def" data-ask="no" data-kq="dlg:no">否(N)</button></footer></div></div>');
        a.name_ = name; box.appendChild(a); a.querySelector('[data-ask=no]').focus();
      }
      function answer(yes) { var a = box.querySelector('.ask'); a.remove(); if (yes) finish(a.name_); else { input.focus(); input.select(); } }
      function act() {
        var f = selected();
        if (f) return go(join(f.name));
        var v = input.value.trim();
        if (!v) return;
        if (st.path === '本機') return;
        var same = find(v);
        if (same && same.folder) { input.value = o.name; return go(join(same.name)); }
        if (!/\.(jpe?g|png|gif|webp)$/i.test(v)) v += '.jpg';
        if (find(v)) return ask(v);
        finish(v);
      }
      function newFolder() {
        if (st.path === '本機') return;
        var name = '新增資料夾', n = 1;
        while (find(name)) name = '新增資料夾 (' + (++n) + ')';
        var item = { name: name, folder: true };
        (fs[st.path] = fs[st.path] || []).push(item); fs[join(name)] = [];
        st.sel = null; render();
        var row = [].filter.call(rows.children, function (r) { return r.getAttribute('data-name') === name; })[0];
        var cell = row.firstChild.lastChild, edit = document.createElement('input'), done = false;
        edit.value = name; edit.spellcheck = false; cell.replaceWith(edit);
        function commit(keep) {
          if (done) return; done = true;
          var v = keep ? '' : edit.value.replace(/[\\\/:*?"<>|]/g, '').trim();
          if (v && !find(v)) { var old = join(item.name); item.name = v; fs[join(v)] = fs[old]; delete fs[old]; }
          st.sel = item.name; render();
          if (o.onFs) o.onFs();
        }
        edit.addEventListener('keydown', function (e) {
          e.stopPropagation();
          if (e.isComposing || e.keyCode === 229) return;
          if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); commit(e.key === 'Escape'); box.focus(); }
        });
        edit.addEventListener('blur', function () { commit(); });
        edit.focus(); edit.select();
      }
      box.tabIndex = -1;
      box.addEventListener('click', function (e) {
        var t = e.target, b;
        if ((b = t.closest('[data-ask]'))) return answer(b.getAttribute('data-ask') === 'yes');
        if ((b = t.closest('[data-act]'))) return b.getAttribute('data-act') === 'save' ? act() : cancel();
        if ((b = t.closest('.snav .si'))) return go(b.getAttribute('data-path'));
        if ((b = t.closest('[data-go]'))) return go(b.getAttribute('data-go'));
        if ((b = t.closest('.nav .arr'))) { var i = [].indexOf.call(arrs, b); if (i === 0) step(-1); else if (i === 1) step(1); else if (i === 3 && parent()) go(parent()); return; }
        if (t.closest('.nf')) return newFolder();
        if (t.tagName === 'INPUT') return;
        b = t.closest('.fr');
        if (b) { st.sel = b.getAttribute('data-name'); var x = find(st.sel); if (x && !x.folder) input.value = x.name; }
        else if (t.closest('.rows')) st.sel = null;
        else return;
        mark();
      });
      // 按兩下：資料夾進去，檔案就是用它的名字存
      rows.addEventListener('dblclick', function (e) {
        var r = e.target.closest('.fr');
        if (!r || e.target.tagName === 'INPUT') return;
        st.sel = r.getAttribute('data-name');
        var x = find(st.sel);
        if (x && x.folder) go(join(x.name)); else act();
      });
      input.addEventListener('input', function () { st.sel = null; mark(); });
      box.addEventListener('keydown', function (e) {
        if (e.isComposing || e.keyCode === 229) return;
        var asking = box.querySelector('.ask'), k = e.key;
        if (asking) {
          if (k === 'y' || k === 'Y' || k === 'Escape' || k === 'n' || k === 'N') { e.preventDefault(); answer(k === 'y' || k === 'Y'); }
          else if (k === 'Enter') { e.preventDefault(); answer(e.target.getAttribute('data-ask') === 'yes'); }
          return;
        }
        if (k === 'Enter') { e.preventDefault(); if (e.target.getAttribute('data-act') === 'cancel') cancel(); else act(); }
        else if (k === 'Escape') { e.preventDefault(); cancel(); }
        else if (k === 'Backspace' && e.target !== input) { e.preventDefault(); step(-1); }
      });
      box.addEventListener('contextmenu', function (e) { if (e.target !== input) e.preventDefault(); });
      render();
      if (o.onOpen) o.onOpen({ path: function () { return st.path; }, go: go });
      input.focus({ preventScroll: true }); input.select();
    }
    function saveDialog(o) {
      closeDialog(); closeMenu();
      var row = function (icon, name, cls, pin) { return '<div class="si ' + (pin ? 'pinned ' : '') + (cls || '') + '">' + '<span class="tw">' + (pin ? '' : THIN(cls && /sub|shut/.test(cls) ? 'M5 3l4 4-4 4' : 'M3 5l4 4 4-4', 12, 12)) + '</span>' + ico(icon) + '<span>' + name + '</span>' + (pin ? '<span class="pin">' + THIN('M7 9v4M4 9h6L9 6V2H5v4z', 12, 12) + '</span>' : '') + '</div>'; };
      var block = el('<div class="block"></div>');
      var box = el('<div class="dlg" role="dialog" aria-label="另存新檔">' +
        '<div class="tt">' + CHROME_ICON + '<span>另存新檔</span><button data-act="cancel" aria-label="關閉">' + THIN('M2 2l10 10M12 2 2 12', 12, 12) + '</button></div>' +
        '<div class="nav"><span class="arr off">' + svg(P.back, 16) + '</span><span class="arr off">' + svg(P.forward, 16) + '</span><span class="arr">' + THIN('M3 5l4 4 4-4', 12, 12) + '</span><span class="arr">' + THIN('M7 12V2M3 6l4-4 4 4') + '</span>' +
        '<div class="path">' + ico('down') + '<span>本機</span>' + THIN('M5 3l4 4-4 4', 10, 10) + '<span>下載</span><span class="rf">' + THIN('M3 5l4 4 4-4', 12, 12) + '</span>' + svg(P.refresh, 15) + '</div>' +
        '<div class="find"><svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.100"><circle cx="5.500" cy="5.500" r="4"/><path d="m8.500 8.500 4 4"/></svg>搜尋 下載</div></div>' +
        '<div class="cmdbar"><span>組合管理 ▾</span><span>新增資料夾</span><span class="r">' + THIN('M2 3h10M2 6h10M2 9h10M2 12h10') + '<i class="dn"></i><span class="help">?</span></span></div>' +
        '<div class="mid"><div class="snav">' +
        row('desktop', '桌面', '', true) + row('down', '下載', '', true) + row('pic', '圖片', '', true) +
        row('folder', '學校', '', true) + row('folder', '作業', '', true) + row('folder', '照片', '', true) + row('folder', '文件', '', true) + row('folder', '其他', '', true) +
        '<div class="gap"></div>' + row('cloud', 'OneDrive', 'shut') + '<div class="gap"></div>' + row('page', 'OneDrive - 個人', 'shut') +
        '<div class="gap"></div>' + row('pc', '本機') + row('down', '下載', 'sub sel') + row('doc', '文件', 'sub') + row('music', '音樂', 'sub') + row('desktop', '桌面', 'sub') + row('pic', '圖片', 'sub') + row('video', '影片', 'sub') + row('disk', '本機磁碟 (C:)', 'sub') +
        '<div class="gap"></div>' + row('net', '網路', 'shut') +
        '</div><div class="list"><div class="cols"><i class="sort"></i><span style="width:240px">名稱</span><span style="width:126px">修改日期</span><span style="width:106px">類型</span><span style="width:70px">大小</span></div><div class="empty">沒有符合搜尋條件的項目</div></div></div>' +
        '<div class="form"><div class="row"><label>檔案名稱(N):</label><input class="in name" spellcheck="false" autocomplete="off">' + '<i class="dd">' + THIN('M3 5l4 4 4-4', 12, 12) + '</i>' + '</div>' +
        '<div class="row"><label>存檔類型(T):</label><div class="in">' + esc(o.type || 'JPG 檔案 (*.jpg)') + '</div>' + '<i class="dd">' + THIN('M3 5l4 4 4-4', 12, 12) + '</i>' + '</div></div>' +
        '<div class="dfoot"><span class="hide">' + THIN('M3 9l4-4 4 4', 12, 12) + '隱藏資料夾</span><button class="btn def" data-act="save" data-kq="save">存檔(S)</button><button class="btn" data-act="cancel" data-kq="cancel">取消</button><i class="grip"></i></div></div>');
cr.appendChild(block); cr.appendChild(box);
      var W = cr.clientWidth, H = cr.clientHeight;
      var w = Math.min(940, W - 16), h = Math.min(560, H - 16);
      box.style.width = w + 'px'; box.style.height = h + 'px';
      box.style.left = Math.round((W - w) / 2) + 'px'; box.style.top = Math.round(Math.min(46, (H - h) / 2)) + 'px';
      dialog = { block: block, box: box };
      var input = box.querySelector('.name');
      input.value = o.name;
      if (o.fs) { block.addEventListener('contextmenu', function (e) { e.preventDefault(); }); return browseDialog(o, box, input); }
      box.querySelector('.snav').scrollTop = 90;
      function done(ok) {
        var v = input.value.trim();
        if (ok && !v) return;
        closeDialog();
        if (ok) o.onSave(/\.(jpe?g|png|gif|webp)$/i.test(v) ? v : v + '.jpg'); else o.onCancel();
      }
      box.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b) done(b.getAttribute('data-act') === 'save'); });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); done(!(e.target.getAttribute && e.target.getAttribute('data-act') === 'cancel')); }
        else if (e.key === 'Escape') { e.preventDefault(); done(false); }
      });
      block.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      box.addEventListener('contextmenu', function (e) { if (e.target !== input) e.preventDefault(); });
      input.focus({ preventScroll: true }); input.select();
    }

    /* ---------- 下載 ---------- */
    function closeBubble() { if (bubble) { bubble.remove(); bubble = null; } }
    function showBubble(d) {
      closeBubble();
      bubble = el('<div class="bubble" data-kq="dlitem"><span class="fi">' + dlIcon(d.name) + '</span><div class="fn">' + esc(d.name) + '</div><div class="fs">' + esc(d.size) + ' • 完成</div></div>');
      cr.appendChild(bubble);
      if (bubble.querySelector('.fn').offsetHeight <= 17) bubble.classList.add('one');
    }
    // 圖示跟著檔案類型走
    function dlIcon(name) {
      var x = String(name).split('.').pop().toLowerCase();
      if (x === 'txt') return '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M2.500.500h8L13.500 3.500v12h-11z" fill="#fff" stroke="#9a9a9a"/><path d="M4.500 4.500h5M4.500 6.500h7M4.500 8.500h7M4.500 10.500h7M4.500 12.500h5" stroke="#a8a8a8"/></svg>';
      if (x === 'zip') return '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M1 2.500h5l1.500 2H15v10H1z" fill="#e8b93a"/><path d="M1 5.500h14v9H1z" fill="#ffd964"/><rect x="9" y="1" width="6" height="7" fill="#1c2fb0"/><path d="M10.500 3h3l-3 3h3" fill="none" stroke="#fff" stroke-width="1"/></svg>';
      return ico(x === 'mp3' ? 'music' : /^(jpe?g|png|gif|webp)$/.test(x) ? 'file' : 'page');
    }
    var lastDl = null;
    function download(d) { lastDl = d; hasDl = true; profile = 'icon'; layout(); showBubble(d); }

    /* ---------- 多個分頁 ---------- */
    // list：[{id, title, icon, loading}]；activeId：作用中的那一個
    function setTabs(list, activeId) {
      var plus = q('.plus');
      [].forEach.call(tabs.querySelectorAll('.ctab'), function (n) { n.remove(); });
      tabs.classList.add('multi');
      list.forEach(function (t, i) {
        var act = t.id === activeId, next = list[i + 1];
        var icon = t.icon === 'newtab' ? NEWTAB : t.icon || GLOBE;
        var n = el('<div class="ctab ' + (act ? 'on' : 'bg') + '" data-tabid="' + esc(t.id) + '" data-kq="tab:' + esc(t.id) + '"><span class="fav">' +
          (t.loading ? '<span class="wait"><span class="spin"></span>' + icon + '</span>' : icon) + '</span><span class="title">' + esc(t.title) + '</span>' +
          '<button class="tclose" data-close="' + esc(t.id) + '" data-kq="close:' + esc(t.id) + '" aria-label="關閉分頁">' + svg(P.close, 14) + '</button>' +
          (!act && !(next && next.id === activeId) ? '<i class="tsep"></i>' : '') + '</div>');
        tabs.insertBefore(n, plus);
        if (act) { fav = n.querySelector('.fav'); title = n.querySelector('.title'); favHtml = icon; }
      });
      plus.setAttribute('data-kq', 'newtab');
    }

    /* ---------- 網址列的狀態 ---------- */
    function setLoading(on) {
      loading = !!on;
      q('.rel').innerHTML = svg(on ? P.close : P.refresh, on ? 19 : 20);
    }
    // 右邊的小圖示：'find' 搜尋、'zoom' 縮放
    var PI = {
      find: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.500"><path d="M12.500 7.500V5L9 1.500H4A1.500 1.500 0 0 0 2.500 3v10A1.500 1.500 0 0 0 4 14.500h8"/><circle cx="8.300" cy="9.300" r="2.400"/><path d="m10.100 11.100 3.400 3.400"/></svg>',
      zoom: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.500"><circle cx="6.300" cy="6.300" r="4.600"/><path d="m9.700 9.700 4.600 4.600M4 6.300h4.600M6.300 4v4.600"/></svg>'
    };
    function pageIcon(kind, on) {
      if (pIcon[kind]) { pIcon[kind].remove(); pIcon[kind] = null; }
      if (on) { pIcon[kind] = el('<span class="pi" data-kq="icon:' + kind + '">' + PI[kind] + '</span>'); omni.appendChild(pIcon[kind]); }
    }
    // mode：'' 一般、'drop' 點了網址列（反白＋下拉）、'selected' 只有反白
    function setOmni(mode) {
      var v = q('.urlv');
      if (dropBox) { dropBox.remove(); dropBox = null; }
      omni.classList.toggle('sel', mode === 'selected' || mode === 'drop');
      if (mode === 'selected' || mode === 'drop') v.innerHTML = '<span>' + esc(shown) + '</span>';
      else setURL(shown, full);
      if (mode === 'drop') {
        dropBox = el('<div class="ndrop" data-kq="drop">' +
          '<span style="left:22px;top:14px;color:#474747">' + GLOBE + '</span><span class="u">' + esc(shown) + '</span>' +
          '<span class="aimode" style="right:11px;top:10px">' + AIQ + 'AI 模式</span>' +
          '<span style="left:16px;top:50px;width:28px;height:28px;border-radius:6px;background:#d3e3fd;display:grid;place-items:center;color:#0a1d3f">' + LENS + '</span>' +
          '<span style="left:56px;top:54px;line-height:20px">問問' + esc(opt.brand || '電腦快手') + '這個網頁的內容 - <span style="color:#474747">&nbsp;' + esc(shown.split('/')[0].split(':')[0]) + '</span></span>' +
          '<span style="left:10px;top:84px;width:40px;height:40px;border-radius:20px;background:#f2f2f2;display:grid;place-items:center">' + svg(P.add, 20) + '</span></div>');
        cr.appendChild(dropBox);
      }
      layout();
    }
    // o：null 收起；{q:打的字, count:'1/9'}
    function setFind(o) {
      if (findBox) { findBox.remove(); findBox = null; }
      pageIcon('find', !!o);
      if (!o) return;
      var has = o.q && o.count && o.count !== '0/0';
      var btn = function (x, off, d, id, label) { return '<button class="' + (off ? 'off' : '') + '" style="left:' + x + 'px" data-ui="' + label + '" data-kq="' + id + '">' + THIN(d, 14, 14).replace('stroke-width="1.100"', 'stroke-width="1.700"') + '</button>'; };
      findBox = el('<div class="findbar" data-kq="findbar"><span class="ft">' + esc(o.q || '') + '<i></i></span><span class="fc" data-kq="count">' + esc(o.count || '') + '</span><span class="fl"></span>' +
        btn(238, !has, 'M2.500 9 7 4.500 11.500 9', 'findprev', '上一個') + btn(274, !has, 'M2.500 5 7 9.500 11.500 5', 'findnext', '下一個') + btn(310, false, 'M2.500 2.500l9 9M11.500 2.500l-9 9', 'findclose', '關閉搜尋列') + '</div>');
      cr.appendChild(findBox);
      layout();
    }
    // o：{icon:網址列放大鏡, pct:百分比（有給才有泡泡）}
    function setZoom(o) {
      if (zoomBox) { zoomBox.remove(); zoomBox = null; }
      pageIcon('zoom', !!(o && o.icon));
      if (!o || !o.pct) return;
      zoomBox = el('<div class="zbub" data-kq="zoombubble"><span class="zp">' + o.pct + '%</span>' +
        '<button style="left:105px" data-ui="縮小">' + THIN('M1.500 7h11', 14, 14).replace('stroke-width="1.100"', 'stroke-width="1.700"') + '</button>' +
        '<button style="left:137px" data-ui="放大">' + THIN('M1.500 7h11M7 1.500v11', 14, 14).replace('stroke-width="1.100"', 'stroke-width="1.700"') + '</button>' +
        '<button class="zr" data-ui="重設">重設</button></div>');
      cr.appendChild(zoomBox);
      layout();
    }
    // state：null、'ask'（詢問泡泡）、'blocked'（網址列「不允許」）
    var BELL = 'M8 2.200a4 4 0 0 0-4 4v3.600L2.800 11.500h10.400L12 9.800V6.200a4 4 0 0 0-4-4zM6.500 13.500a1.500 1.500 0 0 0 3 0';
    function bell(s, off) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.400" aria-hidden="true"><path d="' + BELL + '"/>' + (off ? '<path d="M2 1.500 14 14.500"/>' : '') + '</svg>'; }
    function setNotify(state, origin) {
      if (noteBox) { noteBox.remove(); noteBox = null; }
      var old = omni.querySelector('.nchip'); if (old) old.remove();
      omni.classList.toggle('chip-ask', state === 'ask');
      omni.classList.toggle('chip-no', state === 'blocked');
      if (!state) return;
      var ask = state === 'ask';
      omni.appendChild(el('<span class="nchip' + (ask ? '' : ' no') + '"' + (ask ? ' style="width:116px"' : '') + ' data-kq="nchip">' + bell(13, !ask) + (ask ? '要接收通知嗎？' : '不允許') + '</span>'));
      if (!ask) return;
      noteBox = el('<div class="nbub" data-kq="notify"><div class="nt">「<b>' + esc(origin) + '</b>」要求下列權限</div>' +
        '<button class="nx" data-bad="叉叉" aria-label="關閉">' + THIN('M2 2l10 10M12 2 2 12', 12, 12).replace('stroke-width="1.100"', 'stroke-width="1.600"') + '</button>' +
        '<span class="nb1">' + bell(16) + '</span><span class="nl">顯示通知</span>' +
        '<button class="ok" style="left:164px" data-bad="允許" data-kq="allow">允許</button><button class="ok" style="left:236px" data-ok data-kq="block">封鎖</button></div>');
      cr.appendChild(noteBox);
    }
    function setStatus(t) {
      if (statBox) { statBox.remove(); statBox = null; }
      if (t) { statBox = el('<div class="stat">' + esc(t) + '</div>'); cr.appendChild(statBox); }
    }
    // 新分頁（Chrome 內建頁；搜尋網站的標誌換成自己的）。o＝{logo, mark, brand}；傳 null 收起
    function setNewTab(o) {
      if (ntp) { ntp.remove(); ntp = null; }
      var old = omni.querySelectorAll('.ntph,.aimode,.ntpm'); [].forEach.call(old, function (n) { n.remove(); });
      omni.classList.toggle('ntp', !!o);
      if (!o) return;
      omni.appendChild(el('<span class="site ntpm">' + o.mark + '</span>'));
      omni.appendChild(el('<span class="ntph">→| 依序按下 Tab 和 Enter 鍵，即可詢問 AI 模式</span>'));
      omni.appendChild(el('<span class="aimode">' + AIQ + 'AI 模式</span>'));
      var at = function (x, y, w, h, extra) { return 'left:' + x + 'px;top:' + (y - 87) + 'px;width:' + w + 'px;height:' + h + 'px;' + (extra || ''); };
      var mid = 'display:flex;align-items:center;justify-content:center;';
      var card = function (x, icon, a, b) { return '<div style="' + at(x, 421, 240, 56, 'border-radius:16px;background:#edf2fa') + '"><span style="position:absolute;left:15px;top:19px;color:#474747">' + icon + '</span><b style="position:absolute;left:46px;top:11px;font-size:12px;line-height:17px;font-weight:400;-webkit-text-stroke:.25px">' + a + '</b><span style="position:absolute;left:46px;top:30px;font-size:12px;line-height:17px;color:#474747">' + b + '</span></div>'; };
      var dot = function (x, inner) { return '<div style="' + at(x, 535, 48, 48, 'border-radius:24px;background:#edf2fa;' + mid) + '">' + inner + '</div>'; };
      var grid = ''; [4, 10, 16].forEach(function (y) { [4, 10, 16].forEach(function (x) { grid += '<circle cx="' + x + '" cy="' + y + '" r="2"/>'; }); });
      ntp = el('<div class="ntpage"><div class="in">' +
        '<span style="' + at(1208, 111, 30, 16, 'font-size:13px;line-height:16px') + '">信箱</span><span style="' + at(1256, 111, 30, 16, 'font-size:13px;line-height:16px') + '">圖片</span>' +
        '<span style="' + at(1307, 109, 20, 20) + '"><svg width="20" height="20" viewBox="0 0 20 20" fill="#444746">' + grid + '</svg></span>' +
        '<div style="' + at(540, 218, 272, 92) + '">' + o.logo + '</div>' +
        '<div style="' + at(304, 349, 744, 56, 'border-radius:28px;border:1px solid #e3e5e8;box-shadow:0 2px 8px rgba(31,31,31,.1)') + '"></div>' +
        '<span style="' + at(321, 367, 20, 20) + '">' + svg(P.add, 20) + '</span>' +
        '<span style="' + at(355, 367, 200, 20, 'font-size:16px;line-height:20px;color:#8a8d91') + '">問問' + esc(o.brand) + '</span>' +
        '<span style="' + at(874, 367, 20, 20) + '">' + svg('M12 14c1.660 0 3-1.340 3-3V5c0-1.660-1.340-3-3-3S9 3.340 9 5v6c0 1.660 1.340 3 3 3zm5.300-3c0 3-2.540 5.100-5.300 5.100S6.700 14 6.700 11H5c0 3.410 2.720 6.230 6 6.720V21h2v-3.280c3.280-.48 6-3.300 6-6.720z', 20) + '</span>' +
        '<span style="' + at(914, 367, 20, 20) + '">' + LENS.replace(/width="16" height="16"/, 'width="20" height="20"') + '</span>' +
        '<div style="' + at(954, 359, 85, 36, 'border-radius:18px;background:#f3f5f6;gap:5px;font-size:13px;' + mid) + '">' + AIQ + 'AI 模式</div>' +
        card(429, AIQ.replace(/width="14" height="14"/, 'width="20" height="20"'), '運用 AI 模式完成更多工作', '創作、摘要、規劃') +
        card(683, '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.600"><rect x="2.500" y="2.500" width="15" height="15" rx="3"/><path d="M6 13c6 1 2-7 8-6"/></svg>', '生成圖片', '重新構思、繪圖、編輯') +
        dot(540, '<b style="width:24px;height:24px;border-radius:12px;background:#6b7a12;color:#fff;font-size:10px;line-height:24px;text-align:center">班</b>') +
        dot(652, GLOBE.replace('width="16" height="16"', 'width="24" height="24"')) + dot(764, svg(P.add, 20)) +
        '<div style="' + at(1218, 537, 132, 33, 'border-radius:17px;background:#d3e3fd;gap:8px;font-size:12px;box-shadow:0 1px 4px rgba(0,0,0,.2);' + mid) + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="#0a1d3f"><path d="M3 17.250V21h3.750L17.810 9.940l-3.750-3.750zM20.710 7.040a1 1 0 0 0 0-1.410l-2.340-2.340a1 1 0 0 0-1.410 0l-1.830 1.830 3.750 3.750z"/></svg>自訂 Chrome</div>' +
        '</div></div>');
      view.appendChild(ntp);
    }

    /* ---------- 網址列 ---------- */
    function setURL(display, whole) {
      shown = display; full = whole || 'https://' + display;
      if (root.activeElement !== url) url.value = shown;
      var cut = shown.indexOf('/');
      q('.urlv').innerHTML = '<b>' + esc(cut < 0 ? shown : shown.slice(0, cut)) + '</b>' + (cut < 0 ? '' : esc(shown.slice(cut)));
    }
    url.addEventListener('focus', function () { omni.classList.add('on'); url.value = full; setTimeout(function () { if (root.activeElement === url) url.select(); }, 0); });
    url.addEventListener('blur', function () { omni.classList.remove('on'); url.value = shown; url.setSelectionRange(0, 0); });
    url.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter') { e.preventDefault(); var v = url.value; url.blur(); if (v !== full) on('omnibox', v); }
      if (e.key === 'Escape') url.blur();
    });

    // 點別的地方就收掉下載泡泡（用捕捉階段：存檔那一下之後才跳出來的泡泡不會馬上被收掉）
    root.addEventListener('click', function (e) { if (bubble && !e.target.closest('.bubble,.dl')) closeBubble(); }, true);
    root.addEventListener('click', function (e) {
      // 點泡泡裡的檔案：真的 Chrome 會直接打開它
      if (e.target.closest('.bubble')) { closeBubble(); return on('openfile', lastDl); }
      var tc = e.target.closest('.tabs.multi [data-close]'), tb = e.target.closest('.tabs.multi [data-tabid]');
      if (tc) return on('tabclose', tc.getAttribute('data-close'));
      if (tb) return on('tab', tb.getAttribute('data-tabid'));
      var t = e.target.closest('[data-ui],[data-nav]');
      if (!t) return;
      if (t.hasAttribute('data-ui')) return on('unused', t.getAttribute('data-ui'));
      var n = t.getAttribute('data-nav');
      if (n === 'downloads') return bubble ? closeBubble() : showBubble(lastDl);
      on(n);
    });
    // 網頁和外框上按右鍵，不讓真的瀏覽器選單跑出來（打字的框框除外）
    root.addEventListener('contextmenu', function (e) { if (!(e.target.matches && e.target.matches('input,textarea'))) e.preventDefault(); });
    root.addEventListener('dragstart', function (e) { e.preventDefault(); });

    return {
      el: mount, root: root, page: page, view: view, frame: cr,
      setURL: setURL,
      setTitle: function (t, icon) { title.textContent = t; if (icon != null) { favHtml = icon; if (!loadTimer) fav.innerHTML = icon; } },
      setNav: function (b, f) { q('.back').disabled = !b; q('.fwd').disabled = !f; },
      setProfile: function (p) { if (!hasDl) { profile = p; layout(); } },
      // 分頁轉圈圈一下再畫出新網頁
      load: function (ms, done) {
        clearTimeout(loadTimer);
        fav.innerHTML = '<div class="spin"></div>';
        q('.rel').innerHTML = svg(P.close, 19);
        loadTimer = setTimeout(function () { loadTimer = null; fav.innerHTML = favHtml; q('.rel').innerHTML = svg(P.refresh, 19); if (done) done(); }, ms);
      },
      // 背景多開一個分頁（在新分頁中開啟），一下子又收掉
      ghostTab: function (t, ms) {
        var b = el('<div class="ctab bg"><span class="fav">' + favHtml + '</span><span class="title">' + esc(t) + '</span><button class="tclose">' + svg(P.close, 14) + '</button></div>');
        tabs.insertBefore(b, q('.plus'));
        setTimeout(function () { b.remove(); }, ms);
      },
      menu: openMenu, closeMenu: closeMenu,
      menuInfo: function () { return menu ? menu.info || {} : null; },
      saveDialog: saveDialog, closeDialog: closeDialog,
      setTabs: setTabs, setLoading: setLoading, setOmni: setOmni, setFind: setFind, setZoom: setZoom,
      setNotify: setNotify, setStatus: setStatus, setNewTab: setNewTab,
      setReserve: function (px) { reserve = px; layout(); },
      setDownloadIcon: function (on) { hasDl = on; layout(); },
      dialogOpen: function () { return !!dialog; },
      download: download, closeBubble: closeBubble,
      find: function (id) { return root.querySelector('[data-kq="' + id + '"]'); },
      destroy: function () { clearTimeout(loadTimer); if (ro) ro.disconnect(); mount.remove(); }
    };
  }

  window.ChromeSim = { create: create, svg: svg, paths: P, esc: esc, GLOBE: GLOBE };
})();
