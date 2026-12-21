# -*- coding: utf-8 -*-
# 四上 L08 第 5 課（第 1 站景點頁：找景點、放照片、標題與資訊、寫介紹）。
# 以第 4 課 HTML 當範本產出第 5 課頁，並把導覽列（各課頁、技能百科、主頁）與主頁第 5 課卡片接上。可重複執行（導覽列／主頁會檢查）。
# GEM_URL：老師做好 Gemini Gem 後把分享連結貼這裡，重跑即可出現「AI 小幫手」按鈕；空字串＝整塊不顯示。
# made by 資訊老師黃博胤
import io, json, os, re, sys
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'L08_Canva導覽手冊')
PAGES = os.path.join(OUT, 'pages')
F4 = '第4課_排整齊與路線圖.html'
F5 = '第5課_第1站景點頁.html'
WIKI = '技能百科.html'
HOME = '四上_L08_Canva導覽手冊.html'
TWTAINAN = 'https://www.twtainan.net/'
GEM_URL = 'https://gemini.google.com/gem/1fw6k2KFiXjXZ96tXm7OKWI_BFq4_mdmF?usp=sharing'   # 老師的 Gem 連結
IDX = json.load(io.open(os.path.join(OUT, 'assets', '步圖', 'index.json'), encoding='utf8'))
rd = lambda p: io.open(p, encoding='utf8').read()


def wr(p, s):
    io.open(p, 'w', encoding='utf8', newline='').write(s)


def ss_html(name, prefix='../', video=None, sel=None):
    imgs = [dict(src='%sassets/步圖/%s' % (prefix, e['file']), cap=e['caption'], sub=e.get('sub', '')) for e in IDX[name]]
    if sel is not None:
        imgs = imgs[sel[0]:sel[1]]
    v = ' data-video="%sassets/步_canva_%s.mp4"' % (prefix, video) if video else ''
    return '<div class="ss" data-ss data-imgs=\'%s\'%s></div>' % (json.dumps(imgs, ensure_ascii=False).replace("'", '&#39;').replace('&quot;', '"').replace('"', '&quot;'), v)


def _ic(body, w=3.0):
    return ('<span class="bicon"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round">%s</svg></span>' % (w, body))


ICONS = {
    '出處': _ic('<path d="M8 6h18l6 6v22H8z"/><path d="M26 6v6h6M14 20h12M14 27h12"/>'),
    '複製圖片': _ic('<rect x="13" y="13" width="22" height="22" rx="3"/><path d="M27 13V8a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v16a3 3 0 0 0 3 3h5"/>'),
    '上傳': _ic('<path d="M20 28V8M12 16l8-8 8 8"/><path d="M6 30v4h28v-4"/>'),
    '自己的話': _ic('<path d="M6 30l2-8L26 4l6 6-18 18z"/><path d="M22 8l6 6"/>'),
}


def terms(*rows):
    out = ''
    for r in rows:
        out += '<div class="row">%s<div class="tx"><dt>%s</dt><dd>：%s</dd></div></div>' % (ICONS[r[0]], r[0], r[1])
    return '<div class="terms"><span class="th">📖 名詞小卡</span><dl>%s</dl></div>' % out


def checks(items, title='這一步檢查'):
    return '<div class="checkbox"><p class="cbt">%s</p>%s</div>' % (title, ''.join('<label><input type="checkbox" class="chk"> <span>%s</span></label>' % i for i in items))


def legend(rows):
    return '<div class="legend">%s</div>' % ''.join('<div><span class="n">%d</span><span>%s</span></div>' % (i, t) for i, t in enumerate(rows, 1))


def linkbtn(text, href, color='#2563eb'):
    return ('<a href="%s" target="_blank" rel="noopener" style="display:inline-block;background:%s;color:#fff;font-weight:800;border-radius:14px;'
            'padding:8px 20px;font-size:1.1rem;text-decoration:none;margin:4px 8px 8px 0">%s</a>' % (href, color, text))


def big(txt, color='#c2410c'):
    return ('<p style="margin:18px 0 8px;font-size:1.5rem;font-weight:900;color:%s;border-left:8px solid %s;padding-left:10px">%s</p>' % (color, color, txt))


def demo(img, alt, text):
    return ('<div class="ttwrap" style="margin:6px 0 12px;background:#FFF8EC;border:3px solid #FFEBD3;border-radius:18px;padding:12px">'
            '<img src="../assets/%s" alt="%s" class="shot zoomable"><div><p class="sub" style="margin:0 0 4px;font-weight:900;color:#c2410c">老師示範</p>'
            '<p class="sub" style="margin:0">%s</p></div></div>' % (img, alt, text))


t4 = rd(os.path.join(PAGES, F4))
t4 = re.sub(r'<a href="%s" class="(on)?">第 5 課</a>' % re.escape(F5), '', t4)   # 重跑時先去掉已加的第 5 課分頁，避免重複
wl = re.search(r'<a class="wlink" href="[^"]*">.*?</a>', t4, re.S).group(0)


def wlink(h):
    return re.sub(r'href="[^"]*"', 'href="技能百科.html#%s"' % h, wl, count=1)


def section(n, color, title, wiki, body, hidden=True):
    return ('  <section class="step s-%s%s" data-step="%d">\n'
            '    <div class="shead"><h2><span class="no">%d</span>%s</h2>%s</div>\n'
            '    <div class="sc sc-flat sc-nonum" data-sc><div class="sc-slide">%s</div></div>\n'
            '    <div class="stepnav"></div>\n  </section>\n' % (color, ' hidden' if hidden else '', n, n, title, wlink(wiki), body))


# ---------- 1 找景點 ----------
b1 = ('<p class="sc-t">第 5 課做<b>第 5 頁</b>：你<b>第 1 站</b>的景點頁。先到<b>台南旅遊網</b>找到它</p>'
      + '<p class="tip" style="margin:0 0 8px">想快一點？可以用 Canva 的<b>範本</b>：找一個有照片和文字位置的範本，把裡面的照片、字換成<b>自己的</b>。</p>'
      + demo('手冊_p5.jpg', '老師示範的第 1 站景點頁', '上面一張<b>照片</b>，中間是<b>「第 1 站　景點名」</b>和一段介紹，下面是<b>地址、開放時間、門票、交通</b>。你做的景點不一樣，排法也可以不一樣。')
      + linkbtn('開台南旅遊網 ↗', TWTAINAN)
      + legend(['按上面的按鈕，用網頁上的<b>搜尋框</b>，打你<b>第 1 站</b>的景點名字（看你第 3 頁的行程規劃）',
                '點進景點的頁面，往下慢慢看',
                '找到這幾樣，等一下都會用到：<b>照片</b>、<b>介紹文字</b>、<b>地址</b>、<b>開放時間</b>、<b>門票</b>、<b>交通</b>'])
      + '<p class="tip">找不到？換一個字再搜尋（例如只打「赤崁」），或舉手問老師。別的網站不要用，資料才不會錯。</p>')

# ---------- 2 放照片 ----------
b2 = ('<p class="sc-t">先到第 4 頁下面<b>新增第 5 頁</b>，再放上<b>景點照片</b></p>'
      + legend(['到第 4 頁最下面，按「<b>＋ 新增頁面</b>」，多出第 5 頁（忘記了？按右上角查技能百科）',
                '在台南旅遊網的景點頁，點「<b>照片</b>」，選一張你喜歡的大照片'])
      + big('方法一：複製圖片（比較快）', '#0f766e')
      + '<p class="sub" style="margin:0 0 4px">照片上按<b>滑鼠右鍵</b> → 「<b>複製圖片</b>」，回 Canva 按 <kbd>Ctrl</kbd> + <kbd>V</kbd>：</p>'
      + ss_html('貼上複製的圖片', video='貼上複製的圖片')
      + big('方法二：存起來，再上傳', '#0f766e')
      + '<p class="sub" style="margin:0 0 4px">方法一貼不上去，就用這個。照片上按右鍵 → 「<b>另存圖片為…</b>」，存到「<b>下載</b>」資料夾。再回 Canva：</p>'
      + ss_html('加照片')
      + big('放好、放大')
      + legend(['拉照片的<b>四個角</b>放大，拖到第 5 頁<b>上半部</b>'])
      + terms(('複製圖片', '把網頁上的圖暫時記起來，到 Canva 按 Ctrl+V 就貼得進去'), ('上傳', '把電腦裡存好的檔案送進 Canva')))

# ---------- 3 標題與資訊 ----------
b3 = ('<p class="sc-t">照片下面，加<b>標題</b>，再把<b>資訊</b>貼進來</p>'
      + big('① 標題：第 1 站　景點名', '#c2410c')
      + legend(['<b>文字</b> → 新增標題，連按兩下，<kbd>Ctrl</kbd> + <kbd>A</kbd>，打「<b>第 1 站　景點名字</b>」（忘記了？查技能百科）'])
      + ss_html('加文字', sel=(0, 3))
      + big('② 資訊：把網頁上的字「複製貼上」', '#c2410c')
      + legend(['回台南旅遊網，用滑鼠<b>拖過</b>要的字（地址、開放時間、門票、交通），字會變<b>藍底</b>',
                '按 <kbd>Ctrl</kbd> + <kbd>C</kbd> 複製',
                '回 Canva，新增一個文字方塊，連按兩下，按 <kbd>Ctrl</kbd> + <kbd>V</kbd> 貼上',
                '四樣都貼好，前面各打<b>「地址：」「開放時間：」「門票：」「交通：」</b>，一行一樣'])
      + '<p class="tip">貼上的字太長？只留你<b>需要的</b>那一句。字太大或顏色怪怪的？選到它，改成跟其他字一樣。</p>'
      + terms(('自己的話', '不是整句照抄，而是看懂以後，用自己的說法寫出來')))

# ---------- 4 寫介紹 ----------
def chips(label, items, color):
    return ('<p class="sub" style="margin:8px 0 4px;font-weight:900;color:%s">%s</p><div class="aichips">%s</div>'
            % (color, label, ''.join('<button type="button" class="aichip" data-cp="%s" style="--c:%s">%s</button>' % (t, color, n) for n, t in items)))


TOPICS = [('寫歷史', '請多寫一些這個景點的歷史，像是什麼時候蓋的、發生過什麼事。'),
          ('寫美食', '請多寫一些這個景點附近好吃的小吃，只寫小吃的種類。'),
          ('寫觀光', '請多寫一些來這裡觀光可以做什麼、看什麼。'),
          ('寫外觀', '請多寫一些這個景點看起來是什麼樣子，像是建築的樣子、顏色、特別的地方。'),
          ('寫有趣的小故事', '請多寫一個跟這個景點有關的有趣小故事或傳說。'),
          ('寫哪裡最特別', '請多寫一些這個景點跟別的地方不一樣的地方。'),
          ('寫拍照好去處', '請多寫一些在這裡哪些地方最適合拍照。'),
          ('寫適合小朋友的玩法', '請多寫一些小朋友來這裡可以怎麼玩、怎麼逛。'),
          ('寫什麼時候去最好', '請寫什麼季節或什麼時間去這個景點最舒服。'),
          ('寫怎麼去', '請簡單寫怎麼到這個景點，搭什麼車、走哪裡。')]
GEMJS = ("<script>(function(){function cp(t,b,keep){var o=b.getAttribute('data-old')||b.textContent;b.setAttribute('data-old',o);"
         "function ok(){b.textContent=keep||'✓ 已複製';b.classList.add('done');setTimeout(function(){b.textContent=o;b.classList.remove('done');},1500);}"
         "function fb(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-9999px';document.body.appendChild(a);a.select();"
         "try{document.execCommand('copy');ok();}catch(e){b.textContent='請按 Ctrl+C 複製';}document.body.removeChild(a);}"
         "try{navigator.clipboard.writeText(t).then(ok,fb);}catch(e){fb();}}"
         "[].forEach.call(document.querySelectorAll('.aichip'),function(b){b.onclick=function(){cp(b.getAttribute('data-cp'),b);};});"
         "var sel=document.getElementById('aiTopic'),bt=document.getElementById('aiTopicBtn');"
         "if(sel){sel.onchange=function(){if(sel.value)cp(sel.value,bt,'✓ 已複製：'+sel.options[sel.selectedIndex].text);};"
         "bt.onclick=function(){if(sel.value)cp(sel.value,bt);else{bt.textContent='先選一個主題';setTimeout(function(){bt.textContent='複製';},1200);}};}})();</script>")
AICSS = ('<style>.aichips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px}.aichip{font:inherit;font-weight:800;font-size:1.05rem;color:#1e293b;background:#FFF8EC;'
         'border:3px solid var(--c);border-radius:999px;padding:5px 16px;cursor:pointer}.aichip:hover{background:#FFEBD3}.aichip.done{background:#E0F7F3}'
         '.aisel{font:inherit;font-weight:700;font-size:1.05rem;color:#1e293b;background:#FFF8EC;border:3px solid #7c3aed;border-radius:12px;padding:5px 10px;margin:0 8px 6px 0}</style>')
gem = (AICSS + big('請 AI 小幫手幫忙', '#6d28d9')
       + (linkbtn('開 AI 小幫手 ↗', GEM_URL, '#7c3aed') if GEM_URL else '')
       + legend(['跟小幫手說<b>景點名字</b>',
                 '不滿意？點下面的<b>快捷指令</b>（會複製），貼給它',
                 '<b>自己讀一遍</b>，改成<b>自己的話</b>'])
       + chips('點一下，複製', [('剪短一點', '請寫短一點。'), ('長一點', '請寫長一點。'), ('嚴肅一點', '請用比較嚴肅的語氣寫。'), ('輕鬆一點', '請用比較輕鬆、好玩的語氣寫。'),
                          ('再簡單一點', '請用更簡單的字詞寫，我是四年級。')], '#0f766e')
       + '<p class="sub" style="margin:8px 0 4px;font-weight:900;color:#c2410c">想多寫什麼？選一個（會自動複製）</p>'
       + '<select id="aiTopic" class="aisel"><option value="">選一個…</option>%s</select>' % ''.join('<option value="%s">%s</option>' % (t, n) for n, t in TOPICS)
       + '<button type="button" id="aiTopicBtn" class="aichip" style="--c:#c2410c">複製</button>'
       + '<p class="tip">AI 寫的<b>不一定對</b>，要自己<b>查一查</b>喔！</p>'
       + GEMJS)
b4 = ('<p class="sc-t">寫<b>一段介紹</b>（3～4 句），放在標題下面</p>'
      + demo('手冊_p5.jpg', '老師示範的第 1 站景點頁', '標題下面這一段，就是你要寫的<b>介紹</b>。')
      + legend(['這個地方<b>是什麼</b>？', '去了<b>可以看什麼</b>？', '它<b>哪裡特別</b>？'])
      + '<p class="sub" style="margin:6px 0 4px">用<b>一個文字方塊</b>，寫成<b>自己的話</b>，不要整段照抄網頁。</p>'
      + gem)

# ---------- 5 再做其他景點 ----------
b5 = ('<p class="sc-t">第 1 站做好了！其他景點，<b>用同樣的方法</b>再做一次</p>'
      + legend(['按第 5 頁上面的<b>「複製頁面」</b>，多出一頁一樣的（<b>照片、標題、字的位置都留著</b>）',
                '換<b>照片</b>：刪掉舊的，放新景點的（跟第 2 步一樣）',
                '改<b>標題</b>：「第 2 站　景點名」，再改<b>地址、開放時間、門票、交通</b>（跟第 3 步一樣）',
                '改<b>介紹</b>：打開 AI 小幫手，寫新景點的一段（跟第 4 步一樣）'])
      + '<p class="tip">一站一頁。照片、字要<b>每一樣都換掉</b>，不要留到上一站的內容喔！</p>')

# ---------- 6 交作業 ----------
m = re.search(r'  <section class="step s-rose hidden" data-step="6">.*?</section>\n', t4, re.S)
s5 = m.group(0)
items = ['第 5 頁有一張景點<b>照片</b>，已經放大',
         '有標題「<b>第 1 站　景點名</b>」，和<b>地址、開放時間、門票、交通</b>',
         '標題下面有<b>一段介紹</b>，是<b>自己的話</b>，不是整段照抄',
         '其他景點<b>每一站都有自己的一頁</b>，排法跟第 5 頁一樣',
         '按了右上角<b>「繳交給老師」</b>，選對老師，按了<b>「傳送」</b>']
s5 = re.sub(r'<div class="checkbox"><p class="cbt">交之前檢查</p>.*?</div>\n', lambda _: checks(items, '交之前檢查') + '\n', s5, count=1, flags=re.S)
assert 'data-step="6"' in s5 and '景點<b>照片</b>' in s5

sections = (section(1, 'sky', '介紹景點', 'save-photo', b1, hidden=False)
            + section(2, 'teal', '放照片', 'paste-image', b2)
            + section(3, 'orange', '標題與資訊', 'add-text', b3)
            + section(4, 'violet', '寫介紹', 'edit-text', b4)
            + section(5, 'teal', '再做其他景點', 'copy-paste', b5)
            + s5)

lesson5 = dict(ws='g4-L08-5', path='g4/L08', wstitle='台南小導遊：Canva 導覽手冊 第 5 課（第 1 站景點頁）', quiz=[],
               names=['介紹景點', '放照片', '標題與資訊', '寫介紹', '再做其他景點', '交作業'],
               qdefs=[dict(id='q1', steps=[6], label='第 1 站景點頁', text='第 5 頁有景點照片、標題、地址／開放時間／門票／交通、自己寫的一段介紹，其他景點也一站一頁做好，並已按「繳交給老師」送出（全部勾選）。')])

TABS4 = '<a href="%s" class="on">第 4 課</a>' % F4
assert TABS4 in t4
p = re.sub(r'  <section class="step s-violet" data-step="1">.*</section>\n(?=</main>)', lambda _: sections, t4, flags=re.S)
assert p != t4
p = p.replace('<title>第 4 課｜台南小導遊</title>', '<title>第 5 課｜台南小導遊</title>')
p = p.replace('<small>第 4 課</small>排整齊與路線圖', '<small>第 5 課</small>第 1 站景點頁')
p = p.replace(TABS4, '<a href="%s" class="">第 4 課</a><a href="%s" class="on">第 5 課</a>' % (F4, F5))
p = re.sub(r'var LESSON=\{.*?\};', lambda _: 'var LESSON=' + json.dumps(lesson5, ensure_ascii=False) + ';', p, count=1, flags=re.S)
wr(os.path.join(PAGES, F5), p)
print('寫出', F5, '（GEM_URL %s）' % ('已設' if GEM_URL else '空，AI 小幫手區塊未顯示'))

# ---------- 導覽列：各課頁、技能百科 ----------
for fn in ('第1課_開工與封面.html', '第2課_路線圖與行程.html', '第3課_路線圖時間表排版.html', F4, WIKI):
    fp = os.path.join(PAGES, fn)
    s = rd(fp)
    if F5 in s:
        continue
    old = re.search(r'<a href="%s" class="(on)?">第 4 課</a>' % F4, s).group(0)
    s = s.replace(old, old + '<a href="%s" class="">第 5 課</a>' % F5, 1)
    wr(fp, s)
    print('導覽列加第 5 課', fn)

# ---------- 主頁 ----------
hp = os.path.join(OUT, HOME)
s = rd(hp)
if 'pages/%s' % F5 not in s:
    tab4 = '<a href="pages/%s" class="">第 4 課</a>' % F4
    assert tab4 in s
    s = s.replace(tab4, tab4 + '<a href="pages/%s" class="">第 5 課</a>' % F5, 1)
    m5 = re.search(r'    <div class="lesson soon" aria-disabled="true"><div class="lnum">第 5 課</div>.*?還沒開始</span></div>\n', s, re.S)
    assert m5
    badges = ''.join('<a class="badge %s" href="pages/技能百科.html#%s" style="text-decoration:none">%s</a>' % (c, i, t) for c, i, t in
                     [('c-image', 'paste-image', '貼上複製的圖片'), ('c-image', 'upload-photo', '上傳照片、放到紙上'), ('c-text', 'edit-text', '改文字')])
    new5 = ('    <div class="lesson open"><div class="lnum">第 5 課</div><div class="lbody"><p class="ltitle">第 1 站景點頁</p><p class="lgoal">到台南旅遊網找景點，放照片、貼資訊、寫一段介紹</p><div class="lskills">'
            + badges + '</div></div><a class="lgo" href="pages/%s">進入第 5 課 →</a></div>\n' % F5)
    s = s.replace(m5.group(0), new5)
    old_b = '<b>5</b> 第1站景點<span class="badge-lesson soon">第 5 課</span>'
    assert old_b in s
    s = s.replace(old_b, '<b>5</b> 第1站景點<span class="badge-lesson">第 5 課</span>')
    wr(hp, s)
    print('主頁已更新')
