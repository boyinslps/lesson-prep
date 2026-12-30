# -*- coding: utf-8 -*-
# 四上 L08 第 5 課（景點介紹頁）：開新的一頁（看要求）→ 放邊框 → 貼資料 → 放照片 → 貼介紹 → 複製頁面做第 2 站（第 3 站有時間再做）→ 交作業。
# 以第 5 課頁面自己為底，只換掉七個步驟、LESSON 設定與本課樣式；可重複執行。改內容改這裡再重跑，不要直接改 HTML。
# 步驟圖與「示範_L5_*」由 工作台/步驟影片工具/export_l08_lesson5_imgs.py 產生（示範_L5_景點1～3 從 Canva 匯出）。
# 景點資料從學生自己的「景點規劃」文件複製；照片重新找（旅遊網或 Google 圖片）；介紹從旅遊網或 Google AI 模式複製。範本只提醒先選，不教。
# made by 資訊老師黃博胤
import io, json, os, re, sys
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'L08_Canva導覽手冊')
F5 = os.path.join(OUT, 'pages', '第5課_第1站景點頁.html')      # 檔名與 worksheetId 不改（已發布的網址、繳交紀錄）
TITLE = '景點介紹頁'
TWTAINAN = 'https://www.twtainan.net/zh-tw/attractions/'       # 景點搜尋頁：比首頁少找一次搜尋框
GOOGLE_AI = 'https://www.google.com/search?udm=50&hl=zh-TW'
GOOGLE_IMG = 'https://www.google.com/imghp?hl=zh-TW'
CANVA = 'https://www.canva.com/'
IDX = json.load(io.open(os.path.join(OUT, 'assets', '步圖', 'index.json'), encoding='utf8'))


def ss_html(name, prefix='../', video=None, sel=None):
    imgs = [dict(src='%sassets/步圖/%s' % (prefix, e['file']), cap=e['caption'], sub=e.get('sub', '')) for e in IDX[name]]
    if sel is not None:
        imgs = imgs[sel[0]:sel[1]]
    v = ' data-video="%sassets/步_canva_%s.mp4"' % (prefix, video) if video else ''
    return '<div class="ss" data-ss data-imgs=\'%s\'%s></div>' % (json.dumps(imgs, ensure_ascii=False).replace("'", '&#39;').replace('&quot;', '"').replace('"', '&quot;'), v)


def checks(items, title='這一步檢查'):
    return '<div class="checkbox"><p class="cbt">%s</p>%s</div>' % (title, ''.join('<label><input type="checkbox" class="chk"> <span>%s</span></label>' % i for i in items))


def legend(rows):
    return '<div class="legend">%s</div>' % ''.join('<div><span class="n">%d</span><span>%s</span></div>' % (i, t) for i, t in enumerate(rows, 1))


def linkbtn(text, href, cls=''):
    return '<a class="golink %s" href="%s" target="_blank" rel="noopener">%s ↗</a>' % (cls, href, text)


def demo(imgs, text):
    return ('<div class="demo"><div class="demoimgs">%s</div><div><p class="demot">老師示範</p><p>%s</p></div></div>'
            % (''.join('<img src="../assets/%s" alt="%s" class="shot zoomable" loading="lazy">' % i for i in imgs), text))


P1 = ('示範_L5_景點1.jpg', '老師示範：第 1 站赤崁樓')
P2 = ('示範_L5_景點2.jpg', '老師示範：第 2 站安平古堡')
P3 = ('示範_L5_景點3.jpg', '老師示範：第 3 站安平老街')

base = io.open(F5, encoding='utf8').read()
wl = re.search(r'<a class="wlink" href="[^"]*">.*?</a>', base, re.S).group(0)


def section(n, color, title, wiki, body, tail=''):
    link = re.sub(r'href="[^"]*"', 'href="技能百科.html#%s"' % wiki, wl, count=1).replace('忘記怎麼做？查技能百科', '忘記怎麼做？') if wiki else ''
    return ('  <section class="step s-%s%s" data-step="%d">\n'
            '    <div class="shead"><h2><span class="no">%d</span>%s</h2>%s</div>\n'
            '    <div class="sc sc-flat sc-nonum" data-sc><div class="sc-slide">%s</div></div>\n%s'
            '    <div class="stepnav"></div>\n  </section>\n' % (color, ' hidden' if n > 1 else '', n, n, title, link, body, tail))


MUST = ['第幾站、景點名字', '在哪一區', '開放時間', '門票', '景點介紹', '照片']

# ---------- 1 開新的一頁（提要＋要求） ----------
b1 = ('<p class="sc-t">行程規劃、路線圖做好了，現在來<b>介紹景點</b></p>'
      + '<div class="must"><p class="mt">每一頁都要有</p><ul>%s</ul><p class="mn">放哪裡都可以，要讓人<b>看得清楚</b></p></div>' % ''.join('<li>%s</li>' % i for i in MUST)
      + linkbtn('開 Canva', CANVA)
      + ss_html('開第5頁')
      + '<p class="tip">想用範本？<b>現在先選好</b>，三頁用同一款。</p>'
      + demo([P1, P2, P3], '三頁長得一樣。'))

# ---------- 2 放邊框 ----------
b2 = ('<p class="sc-t">先放<b>空的邊框</b></p>'
      + ss_html('放邊框')
      + '<p class="tip">用範本的，跳過這一步。</p>'
      + demo([('示範_L5_邊框.jpg', '老師示範：第 5 頁只有一個空的邊框')], '還沒有照片，沒錯。'))

# ---------- 3 貼資料 ----------
b3 = ('<p class="sc-t">打開你的<b>景點規劃</b>文件，把資料複製過來</p>'
      + ss_html('貼資料')
      + demo([('示範_L5_資料.jpg', '老師示範：有標題和三行資料，邊框還是空的')], '標題要最大。'))

# ---------- 4 放照片 ----------
b4 = ('<p class="sc-t">找一張景點照片，<b>拖進邊框</b></p>'
      + linkbtn('台南旅遊網', TWTAINAN) + linkbtn('Google 圖片', GOOGLE_IMG)
      + ss_html('照片進邊框')
      + '<details class="more"><summary>貼不上？</summary><p>右鍵「<b>另存圖片</b>」，再上傳：</p>'
      + ss_html('加照片') + '</details>'
      + demo([('示範_L5_照片.jpg', '老師示範：照片已經裝進邊框')], '不用自己裁。'))

# ---------- 5 貼介紹 ----------
# 接著問的提示詞：景點名字已在第一句打過，這裡不用再填
ASKS = [(k, '介紹這個景點%s，寫成一段，50 字以內' % k) for k in ('更多歷史', '更多好玩的', '更多美景')]
ASK_JS = '''<script>
(function(){
  var s=document.getElementById('askSel'),b=document.getElementById('askCopy'),o=document.getElementById('askText'),t;
  function show(){o.textContent=s.value;b.textContent='複製';clearTimeout(t);}
  function ok(){b.textContent='✓ 已複製';clearTimeout(t);t=setTimeout(function(){b.textContent='複製';},2000);}
  function old(){
    var a=document.createElement('textarea');a.value=s.value;document.body.appendChild(a);a.select();
    var done=false;try{done=document.execCommand('copy');}catch(e){}
    a.remove();if(done)ok();else b.textContent='請選字按 Ctrl+C';
  }
  s.onchange=show;show();
  b.onclick=function(){try{navigator.clipboard.writeText(s.value).then(ok,old);}catch(e){old();}};
})();
</script>'''
b5 = ('<p class="sc-t">選你要的介紹，<b>複製貼上</b></p>'
      + linkbtn('台南旅遊網', TWTAINAN) + linkbtn('Google AI 模式', GOOGLE_AI)
      + '<p class="tip">旅遊網沒有？用 AI 模式，打「<b>景點名字 介紹</b>」。</p>'
      + ('<div class="asks"><p>想知道更多？選一個，複製後貼到 AI 模式接著問：</p>'
         '<div class="askrow"><select id="askSel" aria-label="想多知道什麼">%s</select>'
         '<button type="button" id="askCopy">複製</button></div><p id="askText"></p></div>'
         % ''.join('<option value="%s">%s</option>' % (v, k) for k, v in ASKS)) + ASK_JS
      + ss_html('貼介紹')
      + demo([P1], '字不要疊在一起。'))

# ---------- 6 做第 2 站（第 3 站有時間再做） ----------
b6 = ('<p class="sc-t">複製第 5 頁，換成<b>第 2 站</b></p>'
      + '<p class="subhead">換照片</p>'
      + ss_html('複製頁面換照片')
      + '<p class="subhead">換文字</p>'
      + ss_html('複製頁面換文字')
      + '<p class="subhead">有時間？複製第 6 頁，做第 3 站</p>'
      + demo([P2, P3], '只換內容，位置不動。'))

# ---------- 7 交作業 ----------
b7 = ('<p class="sc-t">在 <b>Canva</b> 交給老師</p>'
      + legend(['右上角「<b>繳交給老師</b>」', '選老師', '按「<b>傳送</b>」'])
      + demo([P1, P2], '第 6 頁還有第 1 站的字嗎？'))
submit = re.search(r'    <div class="checkbox" style="background:#fff7ed[^>]*>\s*<p class="sub"[^>]*>還沒做完？.*?(?=    <div class="stepnav"></div>\n  </section>\n</main>)', base, re.S).group(0)
assert 'id="submitBtn"' in submit and 'id="rewardBox"' in submit
submit = re.sub(r'還沒做完？[^<]*', '還沒做完？先交，之後可以再交。', submit)
tail7 = '    ' + checks(['第 5、6 頁做好了，六樣都有', '在 Canva 按了<b>「傳送」</b>'], '交之前檢查') + '\n' + submit

sections = (section(1, 'sky', '開新的一頁', 'new-page', b1)
            + section(2, 'teal', '放邊框', 'frame', b2)
            + section(3, 'violet', '貼資料', 'copy-paste', b3)
            + section(4, 'orange', '放照片', 'paste-image', b4)
            + section(5, 'sky', '貼介紹', '', b5)
            + section(6, 'teal', '做第 2 站', 'copy-page', b6)
            + section(7, 'rose', '繳交給老師', 'share', b7, tail7))

# ---------- 本課樣式：淡色底、少一層外框 ----------
CSS = '''<style id="l5css">
  :root{--bg:#FBF1DE;--card:#FFF8EC}
  .topnav,.idbar,.ss,.ss-prev,.ss-th,.step .wlink:hover{background:#FFF8EC}
  .stepbar{background:rgba(255,248,236,.97)}
  .stepbar .bg-white,.stepnav .bg-white{background:#FFF8EC!important}
  .idnum{background:#FBF1DE}
  .step{border-width:0}
  .s-sky{background:#E3F3FD}.s-teal{background:#E0F7F3}.s-orange{background:#FFEBD3}.s-violet{background:#EEEAFE}.s-rose{background:#FFE6EA}
  .step{--sbg:#FFF8EC}
  .step .sc-flat .sc-slide{background:transparent;border:0;padding:0;margin:0}
  .step .ss{border:0;margin-top:14px}
  .ss:not(:has(.ss-th)) .ss-bar{display:none}
  .stepnav{border-top-color:var(--sbd)}
  .legend div{align-items:flex-start}
  .legend .n{background:var(--s)}
  .step .checkbox{border:0}
  .subhead{font-size:1.45rem;font-weight:900;color:var(--s);margin:26px 0 8px}
  .golink{display:inline-block;background:#0369a1;color:#fff;font-weight:800;font-size:1.2rem;border-radius:14px;padding:8px 20px;text-decoration:none;margin:10px 10px 0 0}
  .golink:hover{filter:brightness(.92)}
  .must{background:#FFF8EC;border-radius:18px;padding:14px 20px;margin-top:14px;font-weight:700;font-size:1.25rem}
  .must p{margin:0}.must .mt{font-weight:900;color:var(--s)}
  .must ul{list-style:none;margin:10px 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .must li{background:#E3F3FD;border-radius:12px;padding:8px 14px}
  .tip{margin:14px 0 0;font-weight:700;font-size:1.2rem}
  .asks{background:#FFF8EC;border-radius:18px;padding:14px 20px;margin-top:14px}
  .asks p{margin:0 0 4px;font-weight:700;font-size:1.2rem}
  .askrow{display:flex;gap:12px;margin:10px 0}
  .askrow select,.askrow button{font:inherit;font-size:1.25rem;font-weight:800;border-radius:14px;padding:8px 18px;cursor:pointer}
  .askrow select{background:#FBF1DE;color:#1e293b;border:2px solid var(--sbd)}
  .askrow button{background:#0369a1;color:#fff;border:0;min-width:130px}
  .askrow button:hover{filter:brightness(.92)}
  .more{background:#FFF8EC;border-radius:14px;padding:8px 14px;margin-top:12px}
  .more p{margin:8px 0 0;font-weight:700;font-size:1.2rem}
  .more summary{cursor:pointer;font-weight:800;font-size:1.2rem;color:#334155}
  .demo{display:flex;gap:22px;align-items:center;margin-top:24px;background:#FFF8EC;border-radius:18px;padding:16px 18px;font-size:1.25rem;font-weight:700}
  .demo p{margin:0}.demo b{color:var(--s)}
  .demo .demot{font-weight:900;color:var(--s);margin-bottom:4px}
  .demoimgs{display:flex;gap:12px;flex:none}
  .demoimgs img{width:180px;height:auto;border:0;border-radius:6px}
</style>
'''

lesson5 = dict(ws='g4-L08-5', path='g4/L08', wstitle='台南小導遊：Canva 導覽手冊 第 5 課（%s）' % TITLE, quiz=[],
               names=['開新的一頁', '放邊框', '貼資料', '放照片', '貼介紹', '做第 2 站', '交作業'],
               qdefs=[dict(id='q1', steps=[7], label=TITLE, text='第 5、6 頁各介紹一個景點（第 7 頁有時間才做）：有第幾站和景點名字、在哪一區、開放時間、門票、介紹和照片，位置自由但看得清楚，兩頁版面一致，並已按「繳交給老師」送出（全部勾選）。')])


def sub1(pat, new, s):
    s2, n = re.subn(pat, lambda _: new, s, count=1, flags=re.S)
    assert n == 1, pat
    return s2


p = sub1(r'(?<=<main class="wrap">\n)  <section class="step .*</section>\n(?=</main>)', sections, base)
p = re.sub(r'<style id="l5css">.*?</style>\n', '', p, flags=re.S)
p = p.replace('</head>', CSS + '</head>', 1)
p = sub1(r'<small>第 5 課</small>[^<]*', '<small>第 5 課</small>' + TITLE, p)
p = sub1(r'var LESSON=\{.*?\};', 'var LESSON=' + json.dumps(lesson5, ensure_ascii=False) + ';', p)
io.open(F5, 'w', encoding='utf8', newline='').write(p)
print('寫出', os.path.basename(F5))
