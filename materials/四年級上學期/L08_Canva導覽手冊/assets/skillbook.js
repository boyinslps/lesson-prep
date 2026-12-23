/* ============================================================
   skillbook.js — 技能圖鑑：解鎖狀態、SVG 封面、學習單裡的「學習技能」鈕（含飛進導覽列的動畫）
   載入方式：學習單／技能百科／主頁 都在 </body> 前加  <script src="…/assets/skillbook.js"></script>
   解鎖資料：localStorage 鍵 l08_skillbook_v1（本機快取）＋ 雲端備份（Firestore studentWork/g4-L08-skillbook__年-班-座號__skills，
     學生填好年級／班級／座號後自動雙向合併：換電腦也能拿回；沒填身分時只存本機）
     { v:1, users:{ "<年-班-座號 或 anon>":{ ids:{ "<技能id>":解鎖時間戳 }, seen:時間戳 } } }
     身分讀學習單既有的 localStorage wk_identity（沒填就用 anon；填了以後 anon 的解鎖會併進該身分）
   學習單注入規則：每個 section.step → 取裡面 a[href*="技能百科.html#id"] 的 id，
     再合併下面 SB_STEPS（依步驟標題 h2 的關鍵字）補的、頁面有教但沒有 wlink 的技能→ 在 .stepnav 前放「學習技能」區塊。
   資料區（SB_META／SB_COVERS／SB_STEPS）由 _build_L08/make_skillbook.py 產生，請勿手改。
   made by 資訊老師黃博胤
   ============================================================ */
(function () {
  if (window.SkillBook) return;

  /*SB-DATA-START*/
  var SB_META = {"join": ["start", "加入團隊、開 Canva", "第 1 課", 1], "open-b5": ["start", "開新文件、自訂紙張大小", "第 1 課", 1], "rename": ["start", "改作品名字", "第 1 課", 1], "screen": ["start", "認識編輯畫面", "第 1 課", 1], "undo": ["start", "弄錯了：復原", "第 1 課", 1], "template": ["page", "選範本", "第 1 課", 1], "edit-text": ["text", "改文字", "第 1 課", 1], "font": ["text", "換字型", "第 1 課", 1], "size-color": ["text", "字的大小和顏色", "第 1 課", 1], "move-text": ["text", "移動文字、調文字框", "第 1 課", 1], "delete": ["text", "刪掉不要的字或圖", "第 1 課", 1], "add-text": ["text", "加新的文字", "第 1 課", 1], "share": ["done", "繳交給老師（交作業）", "第 1 課", 1], "save": ["start", "要存檔嗎？", "第 1 課", 1], "new-page": ["page", "新增頁面、換頁", "第 2 課", 2], "align-list": ["text", "靠左和項目符號", "第 2 課", 2], "elements": ["image", "認識元素（Canva 的素材庫）", "第 3 課", 3], "search-image": ["image", "用關鍵字找圖像", "第 3 課", 3], "frame": ["image", "把圖放進邊框", "第 3 課", 3], "shape-card": ["image", "加形狀、在形狀裡打字", "第 3 課", 3], "resize": ["image", "拉大拉小：拉角的白點", "第 3 課", 3], "copy-paste": ["page", "複製貼上（文字、形狀、圖片）", "第 3 課", 3], "align": ["page", "位置：靠左、置中、排整齊", "第 4 課", 4], "select-all": ["page", "全選：Ctrl + A", "第 4 課", 4], "group": ["page", "建立群組（綁在一起搬）", "第 4 課", 4], "snip-paste": ["image", "截圖貼到 Canva", "第 4 課", 4], "paste-image": ["image", "貼上複製的圖片", "第 4 課", 4], "arrow-sign": ["text", "打出「>」符號", "第 4 課", 4], "copy-page": ["page", "複製頁面（當成範本）", "第 5 課", 5], "swap-photo": ["image", "換掉邊框裡的照片", "第 5 課", 5], "upload-photo": ["image", "上傳照片、放到紙上", "第 5 課會用到", 5], "save-photo": ["image", "下載照片並貼上", "第 5 課會用到", 5], "recolor": ["beauty", "改形狀的顏色", "美化小技巧", 0], "gradient": ["beauty", "漸層色（兩種顏色慢慢變）", "美化小技巧", 0], "mask": ["beauty", "遮罩：把照片裁成圓形、愛心…", "美化小技巧", 0], "opacity": ["beauty", "調透明度（變半透明）", "美化小技巧", 0], "sticker": ["beauty", "加素材圖案，再改顏色", "美化小技巧", 0], "page-bg": ["beauty", "換整頁的背景顏色", "美化小技巧", 0], "border": ["beauty", "加框線（形狀、圖片）", "美化小技巧", 0]};
  var SB_COVERS = {"join": "<circle cx=\"48\" cy=\"33\" r=\"10\" fill=\"#FFF8EC\"/><path d=\"M26 70c0-15 9-21 22-21s22 6 22 21z\" fill=\"#FFF8EC\"/><circle cx=\"78\" cy=\"38\" r=\"7\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><path d=\"M74 68c1-10 5-14 12-14s11 5 11 14\"/><path d=\"M96 12v14M89 19h14\"/>", "open-b5": "<rect x=\"38\" y=\"10\" width=\"42\" height=\"58\" rx=\"3\" fill=\"#FFF8EC\"/><path d=\"M59 31v18M50 40h18\"/><path d=\"M38 77h42M38 72v10M80 72v10M90 10v58M85 10h10M85 68h10\"/>", "rename": "<rect x=\"12\" y=\"24\" width=\"72\" height=\"28\" rx=\"8\" fill=\"#FFF8EC\"/><path d=\"M24 38h26\" stroke-width=\"5\"/><path d=\"M66 78l3-13 26-27 10 10-26 27z\" fill=\"#FFF8EC\"/><path d=\"M91 43l10 10\"/>", "screen": "<rect x=\"10\" y=\"12\" width=\"100\" height=\"66\" rx=\"7\" fill=\"#FFF8EC\"/><path d=\"M10 28h100M32 28v50\"/><rect x=\"46\" y=\"36\" width=\"34\" height=\"34\" rx=\"2\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><circle cx=\"20\" cy=\"20\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/>", "undo": "<path d=\"M46 32h28a19 19 0 0 1 0 38H44\"/><path d=\"M58 18L44 32l14 14\"/>", "template": "<rect x=\"14\" y=\"10\" width=\"42\" height=\"32\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"64\" y=\"10\" width=\"42\" height=\"32\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"14\" y=\"48\" width=\"42\" height=\"32\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"64\" y=\"48\" width=\"42\" height=\"32\" rx=\"3\" fill=\"#FFF8EC\"/><path d=\"M20 18h22M20 26h14M70 36h30M70 18h14\" stroke-width=\"2.6\"/><circle cx=\"35\" cy=\"64\" r=\"8\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><rect x=\"70\" y=\"54\" width=\"30\" height=\"12\" rx=\"2\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/>", "edit-text": "<rect x=\"12\" y=\"22\" width=\"96\" height=\"46\" rx=\"7\" stroke-dasharray=\"6 6\"/><path d=\"M26 38h42M26 52h28\" stroke-width=\"5\"/><path d=\"M82 34v26M76 34h12M76 60h12\"/>", "font": "<path d=\"M14 72L38 18l24 54M24 54h28\" stroke-width=\"5\"/><circle cx=\"84\" cy=\"58\" r=\"11\" fill=\"#FFF8EC\"/><path d=\"M95 47v26\"/>", "size-color": "<path d=\"M16 66L36 18l20 48M23 50h26\" stroke-width=\"5\"/><rect x=\"14\" y=\"72\" width=\"44\" height=\"7\" rx=\"3.5\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M76 66l8-20 8 20M79 59h10\"/><path d=\"M104 26v36M98 33l6-8 6 8M98 55l6 8 6-8\" stroke-width=\"3\"/>", "move-text": "<rect x=\"14\" y=\"20\" width=\"62\" height=\"34\" rx=\"2\" stroke-width=\"2.6\"/><path d=\"M24 33h30M24 43h20\" stroke-width=\"4\"/><circle cx=\"14\" cy=\"20\" r=\"4.5\" fill=\"#FFF8EC\"/><circle cx=\"76\" cy=\"20\" r=\"4.5\" fill=\"#FFF8EC\"/><circle cx=\"14\" cy=\"54\" r=\"4.5\" fill=\"#FFF8EC\"/><circle cx=\"76\" cy=\"54\" r=\"4.5\" fill=\"#FFF8EC\"/><path d=\"M92 50v34M75 67h34M87 56l5-6 5 6M87 78l5 6 5-6M81 62l-6 5 6 5M103 62l6 5-6 5\" stroke-width=\"3\"/>", "delete": "<path d=\"M26 28h68M48 28v-8h24v8\"/><path d=\"M33 28l4 46h46l4-46z\" fill=\"#FFF8EC\"/><path d=\"M50 40v24M70 40v24\"/>", "add-text": "<path d=\"M26 22h56M26 22v12M82 22v12M54 22v46M44 68h20\" stroke-width=\"6\"/><circle cx=\"92\" cy=\"62\" r=\"14\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M92 54v16M84 62h16\" stroke=\"#FFF8EC\" stroke-width=\"4\"/>", "share": "<path d=\"M12 42L108 12 80 78 58 56z\" fill=\"#FFF8EC\"/><path d=\"M58 56l50-44\"/><path d=\"M58 56l-1 20 13-12\" fill=\"#FFF8EC\"/>", "save": "<path d=\"M34 66a14 14 0 0 1-1-28 21 21 0 0 1 40-6 17 17 0 0 1 11 34z\" fill=\"#FFF8EC\"/><path d=\"M50 52l9 9 17-19\"/>", "new-page": "<rect x=\"30\" y=\"10\" width=\"46\" height=\"62\" rx=\"3\" fill=\"#FFF8EC\"/><path d=\"M40 28h26M40 38h26M40 48h16\"/><circle cx=\"82\" cy=\"64\" r=\"17\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M82 55v18M73 64h18\" stroke=\"#FFF8EC\" stroke-width=\"4.5\"/>", "align-list": "<circle cx=\"22\" cy=\"24\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"22\" cy=\"45\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"22\" cy=\"66\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M38 24h60M38 45h46M38 66h54\" stroke-width=\"5\"/>", "elements": "<circle cx=\"34\" cy=\"30\" r=\"14\" fill=\"#FFF8EC\"/><rect x=\"62\" y=\"16\" width=\"28\" height=\"28\" rx=\"4\" fill=\"#FFF8EC\"/><path d=\"M20 78l15-26 15 26z\" fill=\"#FFF8EC\"/><polygon points=\"78.0,47.0 82.5,57.8 94.2,58.7 85.3,66.4 88.0,77.8 78.0,71.7 68.0,77.8 70.7,66.4 61.8,58.7 73.5,57.8\" fill=\"#FFF8EC\"/>", "search-image": "<circle cx=\"46\" cy=\"42\" r=\"22\" fill=\"#FFF8EC\"/><path d=\"M63 59l26 22\" stroke-width=\"6\"/><circle cx=\"46\" cy=\"42\" r=\"5\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><rect x=\"74\" y=\"10\" width=\"34\" height=\"26\" rx=\"3\" fill=\"#FFF8EC\"/><path d=\"M78 30l9-9 6 6 4-4 8 8\" stroke-width=\"2.6\"/>", "frame": "<rect x=\"14\" y=\"10\" width=\"92\" height=\"70\" rx=\"9\" fill=\"#FFF8EC\"/><rect x=\"26\" y=\"22\" width=\"68\" height=\"46\" rx=\"3\" stroke-dasharray=\"5 5\" stroke-width=\"2.8\"/><path d=\"M32 62l18-20 14 14 10-10 16 16\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><circle cx=\"78\" cy=\"34\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/>", "shape-card": "<rect x=\"14\" y=\"20\" width=\"92\" height=\"50\" rx=\"14\" fill=\"#FFF8EC\"/><circle cx=\"36\" cy=\"45\" r=\"8\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M54 38h38M54 53h26\" stroke-width=\"5\"/>", "resize": "<rect x=\"14\" y=\"40\" width=\"34\" height=\"34\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"14\" y=\"40\" width=\"70\" height=\"40\" rx=\"3\" stroke-dasharray=\"5 5\" stroke-width=\"2.6\"/><path d=\"M54 54l36-36M72 18h18v18\"/><circle cx=\"84\" cy=\"80\" r=\"5\" fill=\"#FFF8EC\" stroke-width=\"2.6\"/>", "copy-paste": "<rect x=\"48\" y=\"10\" width=\"46\" height=\"56\" rx=\"4\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><rect x=\"26\" y=\"26\" width=\"46\" height=\"56\" rx=\"4\" fill=\"#FFF8EC\"/><path d=\"M36 44h26M36 54h26M36 64h16\"/>", "align": "<path d=\"M20 10v70\"/><rect x=\"28\" y=\"16\" width=\"58\" height=\"14\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"28\" y=\"38\" width=\"38\" height=\"14\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"28\" y=\"60\" width=\"74\" height=\"14\" rx=\"3\" fill=\"#FFF8EC\"/>", "select-all": "<rect x=\"12\" y=\"14\" width=\"96\" height=\"62\" rx=\"4\" stroke-dasharray=\"6 5\" stroke-width=\"2.8\"/><rect x=\"24\" y=\"26\" width=\"26\" height=\"18\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"58\" y=\"26\" width=\"38\" height=\"18\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"24\" y=\"52\" width=\"56\" height=\"14\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"8\" y=\"10\" width=\"9\" height=\"9\" fill=\"#FFF8EC\" stroke-width=\"2.4\"/><rect x=\"103\" y=\"10\" width=\"9\" height=\"9\" fill=\"#FFF8EC\" stroke-width=\"2.4\"/><rect x=\"8\" y=\"71\" width=\"9\" height=\"9\" fill=\"#FFF8EC\" stroke-width=\"2.4\"/><rect x=\"103\" y=\"71\" width=\"9\" height=\"9\" fill=\"#FFF8EC\" stroke-width=\"2.4\"/>", "group": "<rect x=\"12\" y=\"14\" width=\"96\" height=\"62\" rx=\"6\" stroke-dasharray=\"6 5\" stroke-width=\"2.8\"/><rect x=\"26\" y=\"28\" width=\"30\" height=\"30\" rx=\"4\" fill=\"#FFF8EC\"/><circle cx=\"76\" cy=\"50\" r=\"15\" fill=\"#FFF8EC\"/><rect x=\"86\" y=\"16\" width=\"18\" height=\"11\" rx=\"5.5\" fill=\"#FFF8EC\" stroke-width=\"3\"/><rect x=\"95\" y=\"22\" width=\"18\" height=\"11\" rx=\"5.5\" fill=\"#FFF8EC\" stroke-width=\"3\"/>", "snip-paste": "<path d=\"M26 8v56h66M8 26h58v56\"/><rect x=\"38\" y=\"30\" width=\"36\" height=\"22\" rx=\"2\" stroke-dasharray=\"5 5\" stroke-width=\"2.6\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/>", "paste-image": "<rect x=\"10\" y=\"14\" width=\"64\" height=\"50\" rx=\"4\" fill=\"#FFF8EC\"/><path d=\"M14 60l16 -16 11 9 9 -9 15 16z\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><circle cx=\"60\" cy=\"26\" r=\"4.5\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><rect x=\"64\" y=\"30\" width=\"38\" height=\"48\" rx=\"5\" fill=\"#FFF8EC\"/><path d=\"M74 30v-5h18v5\"/><path d=\"M73 52l10 14 12-16\"/>", "arrow-sign": "<circle cx=\"20\" cy=\"45\" r=\"10\" fill=\"#FFF8EC\"/><circle cx=\"60\" cy=\"45\" r=\"10\" fill=\"#FFF8EC\"/><circle cx=\"100\" cy=\"45\" r=\"10\" fill=\"#FFF8EC\"/><path d=\"M33 35l8 10-8 10M73 35l8 10-8 10\" stroke-width=\"5\"/>", "copy-page": "<rect x=\"50\" y=\"8\" width=\"42\" height=\"58\" rx=\"3\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><rect x=\"28\" y=\"22\" width=\"42\" height=\"58\" rx=\"3\" fill=\"#FFF8EC\"/><rect x=\"34\" y=\"29\" width=\"30\" height=\"20\" rx=\"2\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><path d=\"M35 58h26M35 68h18\"/>", "swap-photo": "<rect x=\"26\" y=\"22\" width=\"68\" height=\"48\" rx=\"4\" fill=\"#FFF8EC\"/><path d=\"M32 64l16 -16 11 9 9 -9 15 16z\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><circle cx=\"78\" cy=\"36\" r=\"4.5\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><path d=\"M12 40a50 34 0 0 1 20-28M32 12l-11 0M32 12l-1 11M108 50a50 34 0 0 1-20 30M88 80l11 0M88 80l1-11\"/>", "upload-photo": "<path d=\"M34 66a14 14 0 0 1-1-28 21 21 0 0 1 40-6 17 17 0 0 1 11 34z\" fill=\"#FFF8EC\"/><path d=\"M60 70V46M49 57l11-11 11 11\"/>", "save-photo": "<rect x=\"12\" y=\"12\" width=\"64\" height=\"48\" rx=\"4\" fill=\"#FFF8EC\"/><path d=\"M16 56l16 -16 11 9 9 -9 15 16z\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><circle cx=\"62\" cy=\"24\" r=\"4.5\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><path d=\"M94 40v30M83 59l11 11 11-11M80 80h28\"/>", "recolor": "<path d=\"M60 12C48 30 36 40 36 54a24 24 0 0 0 48 0C84 40 72 30 60 12z\" fill=\"#FFF8EC\"/><path d=\"M48 56a12 12 0 0 0 10 12\" stroke-width=\"3\"/><rect x=\"16\" y=\"74\" width=\"88\" height=\"8\" rx=\"4\" fill=\"currentColor\" stroke=\"none\"/>", "gradient": "<defs><linearGradient id=\"sbgrad\" x1=\"0\" x2=\"1\"><stop offset=\"0\" stop-color=\"currentColor\" stop-opacity=\".9\"/><stop offset=\"1\" stop-color=\"currentColor\" stop-opacity=\".08\"/></linearGradient></defs><rect x=\"14\" y=\"16\" width=\"92\" height=\"58\" rx=\"10\" fill=\"url(#sbgrad)\"/>", "mask": "<circle cx=\"60\" cy=\"44\" r=\"32\" fill=\"#FFF8EC\"/><path d=\"M32 62l16-18 12 12 8-8 18 14a32 32 0 0 1-54 0z\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><circle cx=\"72\" cy=\"30\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/>", "opacity": "<circle cx=\"46\" cy=\"44\" r=\"26\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"74\" cy=\"44\" r=\"26\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\" stroke-dasharray=\"4 5\"/>", "sticker": "<circle cx=\"60\" cy=\"24\" r=\"12\" fill=\"#FFF8EC\"/><circle cx=\"82\" cy=\"40\" r=\"12\" fill=\"#FFF8EC\"/><circle cx=\"74\" cy=\"64\" r=\"12\" fill=\"#FFF8EC\"/><circle cx=\"46\" cy=\"64\" r=\"12\" fill=\"#FFF8EC\"/><circle cx=\"38\" cy=\"40\" r=\"12\" fill=\"#FFF8EC\"/><circle cx=\"60\" cy=\"46\" r=\"9\" fill=\"currentColor\" stroke=\"none\"/>", "page-bg": "<rect x=\"26\" y=\"10\" width=\"68\" height=\"70\" rx=\"4\" fill=\"currentColor\" fill-opacity=\".25\" stroke=\"none\"/><rect x=\"36\" y=\"26\" width=\"48\" height=\"16\" rx=\"6\" fill=\"#FFF8EC\"/><path d=\"M38 56h44M38 66h28\" stroke-width=\"3\"/>", "border": "<rect x=\"18\" y=\"22\" width=\"84\" height=\"46\" rx=\"12\" fill=\"#FFF8EC\" stroke-width=\"6\"/><rect x=\"30\" y=\"34\" width=\"60\" height=\"22\" rx=\"6\" stroke-dasharray=\"5 5\" stroke-width=\"2.6\"/>"};
  var SB_GENERIC = "<rect x=\"26\" y=\"14\" width=\"68\" height=\"62\" rx=\"6\" fill=\"#FFF8EC\"/><path d=\"M38 34h44M38 46h44M38 58h26\"/>";
  var SB_STEPS = {"第1課_開工與封面.html": [["新文件", ["join", "open-b5", "rename"]], ["編輯畫面", ["screen", "undo"]], ["範本", ["template"]], ["封面的字", ["edit-text", "font", "size-color", "move-text", "delete", "add-text"]], ["繳交", ["share", "save"]]], "第2課_路線圖與行程.html": [["新增一頁", ["new-page"]], ["目錄", ["align-list"]], ["繳交", ["share"]]], "第3課_路線圖時間表排版.html": [["認識元素", ["elements", "search-image", "frame"]], ["行程規劃", ["shape-card", "resize", "copy-paste"]], ["繳交", ["share"]]], "第4課_排整齊與路線圖.html": [["認識位置按鈕", ["align"]], ["排整齊", ["select-all", "group"]], ["畫路線", []], ["截圖貼上", ["snip-paste", "paste-image", "resize"]], ["景點順序", ["arrow-sign"]], ["繳交", ["share"]]], "第5課_第1站景點頁.html": [["開新的一頁", ["new-page"]], ["放邊框", ["frame"]], ["貼資料", ["copy-paste", "add-text"]], ["放照片", ["paste-image", "frame"]], ["貼介紹", ["copy-paste"]], ["做第 2", ["copy-page", "swap-photo", "edit-text"]], ["繳交", ["share"]]]};
  /*SB-DATA-END*/

  var KEY = 'l08_skillbook_v1';
  var CAT_NAME = { start: '開始', text: '文字', image: '圖片', page: '頁面', done: '完成' };

  /* ---------- 樣式 ---------- */
  var css = [
    /* 分類色：淡色底（天藍／淡橘／薄荷／淡紫／淡粉），封面與卡片共用 */
    '.sb-c-start{--sbc:#0369a1;--sbbg:#E3F3FD;--sbbd:#9ED5F3}',
    '.sb-c-text{--sbc:#c2410c;--sbbg:#FFEBD3;--sbbd:#F8C48F}',
    '.sb-c-image{--sbc:#0f766e;--sbbg:#E0F7F3;--sbbd:#8ADCCF}',
    '.sb-c-page{--sbc:#6d28d9;--sbbg:#EEEAFE;--sbbd:#C6B8F6}',
    '.sb-c-beauty{--sbc:#a16207;--sbbg:#FEF3C7;--sbbd:#F5D372}',
    '.sb-c-done{--sbc:#be123c;--sbbg:#FFE6EA;--sbbd:#F7A9B8}',
    /* 未解鎖：灰階＋降低對比 */
    '.sb-locked{--sbc:#6b7280;--sbbg:#E6E2D8;--sbbd:#CFC8B8}',
    '.sb-cover{display:block;line-height:0;color:var(--sbc);border-radius:12px;overflow:hidden;transition:filter .5s,opacity .5s}',
    '.sb-cover .sb-svg{display:block;width:100%;height:auto}',
    '.sb-locked .sb-cover{filter:grayscale(1) contrast(.8);opacity:.82}',
    /* 學習單裡的區塊 */
    '.sk-box{margin-top:16px;border:3px dashed var(--sbd,#fdba74);border-radius:22px;background:var(--sbg,#FFF8EC);padding:12px 16px}',
    '.sk-head{display:flex;align-items:center;gap:8px;font-weight:900;font-size:1.25rem;color:var(--s,#c2410c);margin:0 0 10px}',
    '.sk-head svg{width:24px;height:24px;flex:none}',
    '.sk-cards{display:flex;flex-wrap:wrap;gap:12px}',
    '.sk-card{display:block;width:132px;text-decoration:none;color:#1e293b;border:3px solid var(--sbbd);border-radius:16px;background:var(--sbbg);padding:6px;text-align:center}',
    '.sk-card:hover{box-shadow:0 3px 0 rgba(30,41,59,.18)}',
    '.sk-nm{display:block;font-weight:800;font-size:.95rem;line-height:1.3;margin-top:4px}',
    '.sk-card.pop{animation:sk-pop .6s ease-out}',
    '@keyframes sk-pop{0%{transform:scale(.8) rotate(-4deg)}45%{transform:scale(1.14) rotate(3deg)}100%{transform:none}}',
    '.sk-act{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:12px}',
    '.sk-btn{font:inherit;font-weight:900;font-size:1.35rem;border-radius:18px;padding:8px 28px;background:#FBBF24;color:#1e293b;border:3px solid #F59E0B;box-shadow:0 4px 0 #D97706;cursor:pointer}',
    '.sk-btn:hover{background:#FCD34D}',
    '.sk-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #D97706}',
    '.sk-btn.done{background:#D1FAE5;border-color:#6EE7B7;color:#065F46;box-shadow:none;cursor:default;transform:none}',
    '.sk-msg{font-weight:800;font-size:1.05rem;color:#065F46}',
    /* 飛行的技能卡 */
    '.sk-fly{position:fixed;left:0;top:0;width:132px;z-index:100000;pointer-events:none;border:3px solid var(--sbbd);border-radius:16px;background:var(--sbbg);padding:6px;text-align:center;color:#1e293b;box-shadow:0 10px 26px rgba(30,41,59,.28);will-change:transform,opacity}',
    '.sk-fly .sk-nm{margin-top:4px}',
    /* 導覽列「技能百科」的數字 */
    '.sk-navlink{position:relative}',
    '.sk-nb{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;margin-left:6px;border-radius:999px;background:#FBBF24;color:#1e293b;font-size:.85rem;font-weight:900;line-height:1}',
    '.sk-nb.bump{animation:sk-bump .55s ease-out}',
    '.sk-navlink.bump{animation:sk-bump .55s ease-out}',
    '@keyframes sk-bump{0%{transform:scale(1)}35%{transform:scale(1.28)}65%{transform:scale(.92)}100%{transform:scale(1)}}',
    /* 導覽列不在畫面上（頁面捲到下面）時，飛到畫面頂端，用這個小標籤收 */
    '.sk-top{position:fixed;top:10px;z-index:100000;pointer-events:none;background:#FBBF24;color:#1e293b;font-weight:900;font-size:1.05rem;border-radius:999px;padding:4px 16px;box-shadow:0 6px 18px rgba(30,41,59,.25);animation:sk-top 1.1s ease-out forwards}',
    '@keyframes sk-top{0%{opacity:0;transform:translate(-50%,-14px) scale(.8)}20%{opacity:1;transform:translate(-50%,0) scale(1.1)}70%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,0)}}',
    '@media(prefers-reduced-motion:reduce){.sk-card.pop,.sk-nb.bump,.sk-navlink.bump,.sk-top{animation:none!important}}'
  ].join('\n');
  function addCss() {
    if (document.getElementById('sb-css')) return;
    var st = document.createElement('style'); st.id = 'sb-css'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 解鎖狀態 ---------- */
  var mem = null; // localStorage 不能用時的暫存
  function readAll() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { if (mem) return mem; }
    var o = null;
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    if (!o || typeof o !== 'object' || !o.users) o = { v: 1, users: {} };
    return o;
  }
  function writeAll(o) {
    mem = o;
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function uid() {
    try {
      var o = JSON.parse(localStorage.getItem('wk_identity') || '{}');
      if (o && o.grade && o.className && o.studentId) return o.grade + '-' + o.className + '-' + o.studentId;
    } catch (e) {}
    return 'anon';
  }
  // 取得目前身分的資料；身分剛填好時，把 anon 的解鎖併進來
  function bucket(all) {
    var id = uid();
    if (id !== 'anon' && all.users.anon) {
      var b0 = all.users[id] || { ids: {}, seen: 0 };
      Object.keys(all.users.anon.ids || {}).forEach(function (k) { if (!b0.ids[k]) b0.ids[k] = all.users.anon.ids[k]; });
      all.users[id] = b0; delete all.users.anon; writeAll(all);
    }
    if (!all.users[id]) all.users[id] = { ids: {}, seen: 0 };
    if (!all.users[id].ids) all.users[id].ids = {};
    return all.users[id];
  }
  /* ---------- 雲端備份（Firestore studentWork；只在年級／班級／座號都填好時啟用） ---------- */
  var CFG = {apiKey:'AIzaSyAaodBvsP-BSovON14izt22DOXeH40TTGM',authDomain:'pcclass-94300.firebaseapp.com',projectId:'pcclass-94300',
    storageBucket:'pcclass-94300.firebasestorage.app',messagingSenderId:'1034787516465',appId:'1:1034787516465:web:73c334b2ddad152c472510'};
  var FBV = 'https://www.gstatic.com/firebasejs/10.8.0/';
  var cloud = { db: null, boot: null, pulled: {}, timer: null, state: '' };
  function identity() {
    try {
      var o = JSON.parse(localStorage.getItem('wk_identity') || '{}');
      if (o && /^\d+$/.test(String(o.grade)) && /^\d+$/.test(String(o.className)) && /^\d+$/.test(String(o.studentId))) return o;
    } catch (e) {}
    return null;
  }
  function loadScript(u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function cloudDb() {
    if (cloud.boot) return cloud.boot;
    cloud.boot = new Promise(function (res) {   // 先等學習單自己把 Firebase 載好；沒有（技能百科、主頁）就自己載
      var t0 = Date.now();
      (function wait() {
        if (window.firebase && firebase.firestore && firebase.auth) return res();
        if (Date.now() - t0 > 1500) {
          return loadScript(FBV + 'firebase-app-compat.js').then(function () { return loadScript(FBV + 'firebase-auth-compat.js'); })
            .then(function () { return loadScript(FBV + 'firebase-firestore-compat.js'); }).then(res, function () { res(); });
        }
        setTimeout(wait, 200);
      })();
    }).then(function () {
      if (!window.firebase || !firebase.firestore) throw new Error('no firebase');
      var app; try { app = firebase.app('sbcloud'); } catch (e) { app = firebase.initializeApp(CFG, 'sbcloud'); }
      var au = app.auth();
      return (au.currentUser ? Promise.resolve() : au.signInAnonymously()).then(function () { cloud.db = app.firestore(); return cloud.db; });
    });
    cloud.boot.catch(function () { cloud.boot = null; });
    return cloud.boot;
  }
  function cloudRef(db, idn) { return db.collection('studentWork').doc('g4-L08-skillbook__' + idn.grade + '-' + idn.className + '-' + idn.studentId + '__skills'); }
  function setState(st) { cloud.state = st; var b = document.querySelector('.sk-nb'); if (b) b.title = '已解鎖 ' + SB.count() + '／' + SB.total() + (st === 'ok' ? '（已存到雲端）' : st === 'err' ? '（雲端暫時連不上，先存在這台電腦）' : ''); }
  // 讀雲端、跟本機合併（取聯集），再把聯集寫回雲端
  function cloudSync(overwrite) {
    var idn = identity(); if (!idn) return Promise.resolve();
    return cloudDb().then(function (db) {
      var ref = cloudRef(db, idn), key = uid();
      var pull = (cloud.pulled[key] || overwrite) ? Promise.resolve(null) : ref.get().then(function (d) { return d.exists ? ((d.data().data || {}).ids || {}) : {}; });
      return pull.then(function (remote) {
        cloud.pulled[key] = true;
        var all = readAll(), b = bucket(all), changed = false;
        if (remote) Object.keys(remote).forEach(function (i) { if (SB_META[i] && !b.ids[i]) { b.ids[i] = remote[i]; changed = true; } });
        if (changed) { writeAll(all); fire(); }
        var mine = {}; Object.keys(b.ids).forEach(function (i) { if (SB_META[i]) mine[i] = b.ids[i]; });
        return ref.set({ worksheetId: 'g4-L08-skillbook', kind: 'skills', grade: Number(idn.grade), className: Number(idn.className), studentId: Number(idn.studentId),
          data: { ids: mine }, text: Object.keys(mine).length + ' 個技能', updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
      });
    }).then(function () { setState('ok'); }, function (e) { try { console.warn('技能卡雲端備份失敗', e); } catch (x) {} setState('err'); });
  }
  function cloudSoon(overwrite, delay) {
    if (!identity()) return;
    clearTimeout(cloud.timer);
    cloud.timer = setTimeout(function () { cloudSync(overwrite); }, delay || 500);
  }

  var listeners = [];
  function fire() { listeners.forEach(function (f) { try { f(); } catch (e) {} }); }

  // 美化技巧是自己看的，不用解鎖（一直是彩色），也不算進解鎖數
  function isBeauty(id) { return !!(SB_META[id] && SB_META[id][0] === 'beauty'); }

  var SB = {
    meta: SB_META,
    ids: function () { return Object.keys(bucket(readAll()).ids); },
    has: function (id) { return isBeauty(id) || !!bucket(readAll()).ids[id]; },
    count: function () { return Object.keys(bucket(readAll()).ids).filter(function (i) { return SB_META[i] && !isBeauty(i); }).length; },
    total: function () { return Object.keys(SB_META).filter(function (i) { return !isBeauty(i); }).length; },
    unlock: function (list) {
      var all = readAll(), b = bucket(all), now = Date.now(), added = [];
      list.forEach(function (i) { if (SB_META[i] && !b.ids[i]) { b.ids[i] = now; added.push(i); } });
      if (added.length) { writeAll(all); fire(); cloudSoon(); }
      return added;
    },
    reset: function () {
      var all = readAll(); delete all.users[uid()]; writeAll(all); fire(); cloudSoon(true);
    },
    // 上次來百科以後新解鎖的 id（只回報一次：呼叫後記為「看過」）
    takeNew: function () {
      var all = readAll(), b = bucket(all), seen = b.seen || 0, out = [];
      Object.keys(b.ids).forEach(function (i) { if (b.ids[i] > seen) out.push(i); });
      b.seen = Date.now(); writeAll(all);
      return out;
    },
    onChange: function (f) { listeners.push(f); },
    catClass: function (cat) { return 'sb-c-' + cat; },
    catName: function (cat) { return CAT_NAME[cat] || ''; },
    // 封面（彩色／灰色由外層的 sb-c-* 與 sb-locked 決定）
    cover: function (id) {
      var inner = SB_COVERS[id] || SB_GENERIC;
      return '<span class="sb-cover"><svg class="sb-svg" viewBox="0 0 120 90" aria-hidden="true" focusable="false">' +
        '<rect width="120" height="90" rx="12" fill="var(--sbbg)"/>' +
        '<g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g></svg></span>';
    },
    reducedMotion: function () {
      try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
    }
  };
  window.SkillBook = SB;
  window.addEventListener('storage', function (e) { if (e.key === KEY) fire(); });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function metaCat(id) { return (SB_META[id] || ['start'])[0]; }
  function metaTitle(id) { return (SB_META[id] || [0, id])[1]; }

  /* ---------- 導覽列「技能百科」＋ 數字 ---------- */
  function navLink() {
    var a = document.querySelector('.topnav .tabs a[href$="技能百科.html"]') || document.querySelector('.topnav a[href*="技能百科.html"]');
    return a || null;
  }
  function paintNav(bump) {
    var a = navLink(); if (!a) return;
    a.classList.add('sk-navlink');
    var n = SB.count(), b = a.querySelector('.sk-nb');
    if (!b) { b = document.createElement('span'); b.className = 'sk-nb'; a.appendChild(b); }
    b.textContent = n; b.title = '已解鎖 ' + n + '／' + SB.total();
    if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); a.classList.remove('bump'); void a.offsetWidth; a.classList.add('bump'); }
  }

  /* ---------- 學習單：每個 step 注入「學習技能」區塊 ---------- */
  var STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';
  var boxes = [];
  var pending = {}; // 正在飛的 id：到站前先維持灰色

  function pageKey() {
    var p = location.pathname.split('/').pop() || '';
    try { p = decodeURIComponent(p); } catch (e) {}
    return p;
  }
  function stepIds(sec) {
    var h = sec.querySelector('h2'), title = h ? h.textContent : '', ids = [];
    (SB_STEPS[pageKey()] || []).forEach(function (r) {   // 用步驟標題的關鍵字對應，不靠步驟編號
      if (title.indexOf(r[0]) >= 0) r[1].forEach(function (i) { if (ids.indexOf(i) < 0) ids.push(i); });
    });
    [].forEach.call(sec.querySelectorAll('a[href*="技能百科.html#"]'), function (a) {
      var m = (a.getAttribute('href') || '').match(/#([\w-]+)\s*$/);
      if (m && ids.indexOf(m[1]) < 0) ids.push(m[1]);
    });
    return ids.filter(function (i) { return SB_META[i]; });
  }
  function cardHtml(id) {
    return '<a class="sk-card" data-id="' + id + '" href="技能百科.html#' + id + '" target="_blank" rel="noopener" title="看這個技能怎麼做">' +
      SB.cover(id) + '<span class="sk-nm">' + esc(metaTitle(id)) + '</span></a>';
  }
  function injectStep(sec) {
    if (sec.querySelector('.sk-box')) return;
    var ids = stepIds(sec); if (!ids.length) return;
    var box = document.createElement('div'); box.className = 'sk-box';
    box.innerHTML = '<p class="sk-head">' + STAR + '這一步的技能卡' + '</p>' +
      '<div class="sk-cards">' + ids.map(cardHtml).join('') + '</div>' +
      '<div class="sk-act"><button type="button" class="sk-btn">學習技能</button><span class="sk-msg"></span></div>';
    var nav = sec.querySelector('.stepnav');
    if (nav) nav.parentNode.insertBefore(box, nav); else sec.appendChild(box);
    var o = { el: box, ids: ids, btn: box.querySelector('.sk-btn'), msg: box.querySelector('.sk-msg') };
    boxes.push(o);
    o.btn.addEventListener('click', function () { learn(o); });
  }
  function paintBox(o) {
    [].forEach.call(o.el.querySelectorAll('.sk-card'), function (c) {
      var id = c.getAttribute('data-id'), got = SB.has(id) && !pending[id];
      c.classList.remove('sb-c-start', 'sb-c-text', 'sb-c-image', 'sb-c-page', 'sb-c-beauty', 'sb-c-done', 'sb-locked');
      c.classList.add('sb-c-' + metaCat(id));
      if (!got) c.classList.add('sb-locked');
    });
    var all = o.ids.every(function (i) { return SB.has(i); });
    o.btn.classList.toggle('done', all);
    o.btn.textContent = all ? '已學習 ✓' : '學習技能';
    o.btn.setAttribute('aria-disabled', all ? 'true' : 'false');
    var anyPending = o.ids.some(function (i) { return pending[i]; });
    o.msg.textContent = all ? (anyPending ? '' : '收進技能百科了') : '';
  }
  function paintAll() { boxes.forEach(paintBox); paintNav(false); }

  /* 按下「學習技能」：解鎖 → 技能卡（彩色）從按鈕飛向導覽列的「技能百科」 */
  function learn(o) {
    if (o.busy) return;
    var fresh = o.ids.filter(function (i) { return !SB.has(i); });
    if (!fresh.length) return;
    o.busy = true;
    var link = navLink();
    if (SB.reducedMotion() || !link || !o.btn.animate) {
      SB.unlock(fresh); o.busy = false; paintAll(); return;
    }
    fresh.forEach(function (i) { pending[i] = true; });
    SB.unlock(fresh); // 先存起來（飛到一半換頁也不會漏）
    paintBox(o);
    o.btn.classList.add('done'); o.btn.textContent = '已學習 ✓';

    var br = o.btn.getBoundingClientRect(), lr = link.getBoundingClientRect();
    var sx = br.left + br.width / 2, sy = br.top + br.height / 2;
    var inView = lr.bottom > 0 && lr.top < innerHeight;
    var tx = lr.left + lr.width / 2, ty = inView ? lr.top + lr.height / 2 : 22;
    var W = 132, H = 128, n = fresh.length, left = n, DUR = 1000, flies = [];
    function arrive(id) {
      delete pending[id];
      boxes.forEach(function (b) {
        if (b.ids.indexOf(id) < 0) return;
        paintBox(b);
        var c = b.el.querySelector('.sk-card[data-id="' + id + '"]');
        if (c) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
      });
    }
    fresh.forEach(function (id, k) {
      var f = document.createElement('div');
      f.className = 'sk-fly sb-c-' + metaCat(id);
      f.innerHTML = SB.cover(id) + '<span class="sk-nm">' + esc(metaTitle(id)) + '</span>';
      document.body.appendChild(f); flies.push(f);
      var spread = (k - (n - 1) / 2) * Math.min(80, 420 / Math.max(n, 1));
      var px = sx + spread, py = sy - 70;                 // 先在按鈕上方亮相
      var mx = (px + tx) / 2, my = Math.min(py, ty) - 40;  // 飛行弧線的最高點
      function T(x, y, s, r) { return 'translate(' + (x - W / 2) + 'px,' + (y - H / 2) + 'px) scale(' + s + ') rotate(' + (r || 0) + 'deg)'; }
      var an = f.animate([
        { transform: T(sx, sy, .25, -8), opacity: 0, offset: 0 },
        { transform: T(px, py, 1.05, 0), opacity: 1, offset: .3, easing: 'ease-in-out' },
        { transform: T(mx, my, .62, 6), opacity: 1, offset: .66, easing: 'ease-in' },
        { transform: T(tx, ty, .16, 12), opacity: .9, offset: 1 }
      ], { duration: DUR, delay: k * 90, easing: 'ease-out', fill: 'both' });
      var finished = false;
      function done() {
        if (finished) return; finished = true;
        if (f.parentNode) f.parentNode.removeChild(f);
        arrive(id);
        if (--left === 0) {
          o.busy = false; paintBox(o);
          paintNav(true);
          if (!inView) {
            var t = document.createElement('div'); t.className = 'sk-top'; t.style.left = tx + 'px';
            t.textContent = '技能百科 +' + n; document.body.appendChild(t);
            setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 1300);
          }
        }
      }
      an.onfinish = done;
      setTimeout(done, DUR + k * 90 + 600); // 保險：動畫沒跑完也要清掉飄浮卡片
    });
  }

  function initLesson() {
    var steps = document.querySelectorAll('section.step');
    [].forEach.call(steps, injectStep);
    ['idGrade', 'idClass', 'idStudent'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.addEventListener('input', function () { setTimeout(function () { paintAll(); cloudSoon(false, 1500); }, 0); });
    });
  }

  function boot() {
    addCss();
    initLesson();
    SB.onChange(paintAll);
    paintAll();
    if (identity()) cloudSync();   // 開頁就跟雲端合併（換電腦拿回解鎖）
    else if (document.getElementById('idStudent') == null) window.addEventListener('storage', function (e) { if (e.key === 'wk_identity') cloudSoon(); });
  }
  SB._paintNav = paintNav;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
