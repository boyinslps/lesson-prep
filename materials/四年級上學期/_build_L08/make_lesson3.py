# -*- coding: utf-8 -*-
# 四上 L08 第 3 課（路線圖＋行程時間表＋排版技巧）。
# 注意：build_L08.py 已過時，不要用它重新產生。這支直接以第 2 課 HTML 當範本產出第 3 課頁，
#       並把 4 張新技能卡、導覽列、主頁課程卡同步進技能百科與主頁。只能跑一次（會檢查是否已加過）。
# 2026-12-02 老師回饋 #4：第 3 課只留行程規劃；第 4 課＝排整齊、認識元素、路線圖（預設只產生這兩頁；舊的導覽列／技能卡／主頁補丁要 --all）。
# 2026-12-02：加了技能圖鑑（skillbook.js 一行 script；技能卡 learned 一律 false，解鎖記在學生自己的 localStorage）。
#   跑完 --force 之後請再執行 make_skillbook.py（同步技能卡與 skillbook.js 資料，可重複執行）。
# made by 資訊老師黃博胤
import io, json, os, re, sys
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'L08_Canva導覽手冊')
PAGES = os.path.join(OUT, 'pages')
F2 = '第2課_路線圖與行程.html'
F3 = '第3課_路線圖時間表排版.html'
WIKI = '技能百科.html'
HOME = '四上_L08_Canva導覽手冊.html'
IDX = json.load(io.open(os.path.join(OUT, 'assets', '步圖', 'index.json'), encoding='utf8'))
DOC = 'https://boyinslps.github.io/pcclass/g4/L04/'
GMAP = 'https://www.google.com/maps/dir/'


def rd(p):
    return io.open(p, encoding='utf8').read()


def wr(p, s):
    io.open(p, 'w', encoding='utf8', newline='').write(s)


def esc(s):
    return s.replace('&', '&amp;').replace("'", '&#39;').replace('"', '&quot;')


def ss_html(name, prefix='../', video=None, sel=None):
    imgs = [dict(src='%sassets/步圖/%s' % (prefix, e['file']), cap=e['caption'], sub=e.get('sub', '')) for e in IDX[name]]
    if sel is not None:
        imgs = imgs[sel[0]:sel[1]]
    v = ' data-video="%sassets/步_canva_%s.mp4"' % (prefix, video) if video else ''
    return '<div class="ss" data-ss data-imgs=\'%s\'%s></div>' % (json.dumps(imgs, ensure_ascii=False).replace("'", '&#39;').replace('&quot;', '"').replace('"', '&quot;'), v)


def _ic(body, w=3.0):
    return ('<span class="bicon"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round">%s</svg></span>' % (w, body))


ICONS = {
    '元素': _ic('<circle cx="11" cy="11" r="6"/><rect x="22" y="5" width="12" height="12" rx="2"/><path d="M5 35l6-11 6 11z"/><path d="M28 23l2.3 4.8 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.7 5.2-.7z"/>'),
    '形狀': _ic('<rect x="4" y="12" width="20" height="20" rx="4"/><circle cx="27" cy="14" r="8"/>'),
    '圖像': _ic('<rect x="5" y="7" width="30" height="26" rx="3"/><circle cx="14" cy="16" r="3"/><path d="M5 30l9-8 7 6 5-4 9 8"/>'),
    '邊框': _ic('<rect x="4" y="4" width="32" height="32" rx="5"/><rect x="10" y="10" width="20" height="20" rx="2" stroke-dasharray="3 3"/>'),
    '複製貼上': _ic('<rect x="13" y="13" width="22" height="22" rx="3"/><path d="M27 13V8a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v16a3 3 0 0 0 3 3h5"/>'),
    '位置': _ic('<rect x="6" y="5" width="13" height="9" rx="2"/><rect x="6" y="16" width="28" height="9" rx="2"/><rect x="6" y="27" width="19" height="9" rx="2"/>'),
    '靠左': _ic('<path d="M5 8h30M5 16h19M5 24h30M5 32h19"/>', 3.2),
    '垂直': _ic('<path d="M5 5h30M5 35h30"/><rect x="11" y="12" width="18" height="6" rx="1.5"/><rect x="11" y="22" width="18" height="6" rx="1.5"/>'),
    '群組': _ic('<rect x="3" y="3" width="34" height="34" rx="3" stroke-dasharray="4 3"/><rect x="9" y="9" width="11" height="11" rx="2"/><rect x="20" y="20" width="11" height="11" rx="2"/>'),
    '置中': _ic('<rect x="3" y="3" width="34" height="34" rx="3"/><rect x="12" y="14" width="16" height="12" rx="2" fill="currentColor"/>'),
    '整理': _ic('<path d="M5 8h30M5 20h30M5 32h30"/>', 3.2),
    '路線': _ic('<circle cx="9" cy="31" r="3.5"/><path d="M12 31c10 0 4-10 12-10" stroke-dasharray="3 3"/><path d="M31 5a5 5 0 0 1 5 5c0 4-5 10-5 10s-5-6-5-10a5 5 0 0 1 5-5z"/><circle cx="31" cy="10" r="1.6" fill="currentColor"/>'),
    '截圖': _ic('<path d="M12 4v24h24M4 12h24v24"/>'),
    '景點順序': _ic('<circle cx="7" cy="20" r="4"/><circle cx="20" cy="20" r="4"/><circle cx="33" cy="20" r="4"/><path d="M11 20h5M24 20h5"/>'),
}


def terms(*rows):
    out = ''
    for r in rows:
        out += '<div class="row">%s<div class="tx"><dt>%s</dt><dd>：%s</dd></div></div>' % (ICONS[r[0]], r[0] if len(r) < 3 else r[2], r[1])
    return '<div class="terms"><span class="th">📖 名詞小卡</span><dl>%s</dl></div>' % out


def checks(items, title='這一步檢查'):
    return '<div class="checkbox"><p class="cbt">%s</p>%s</div>' % (title, ''.join('<label><input type="checkbox" class="chk"> <span>%s</span></label>' % i for i in items))


def legend(rows):
    return '<div class="legend">%s</div>' % ''.join('<div><span class="n">%d</span><span>%s</span></div>' % (i, t) for i, t in enumerate(rows, 1))


def linkbtn(text, href, color='#2563eb'):
    return ('<a href="%s" target="_blank" rel="noopener" style="display:inline-block;background:%s;color:#fff;font-weight:800;border-radius:14px;'
            'padding:8px 20px;font-size:1.1rem;text-decoration:none;margin:4px 8px 8px 0">%s</a>' % (href, color, text))


t2 = rd(os.path.join(PAGES, F2))
if os.path.exists(os.path.join(PAGES, F3)) and '--force' not in sys.argv:
    sys.exit('第 3 課頁已存在；要重做請加 --force（技能卡／主頁不會重複加）')

# ---------- 取得範本片段 ----------
wl = re.search(r'<a class="wlink" href="[^"]*">.*?</a>', t2, re.S).group(0)


def wlink(h):
    return re.sub(r'href="[^"]*"', 'href="技能百科.html#%s"' % h, wl, count=1)


def section(n, color, title, wiki, body, hidden=True, extra=''):
    return ('  <section class="step s-%s%s" data-step="%d">\n'
            '    <div class="shead"><h2><span class="no">%d</span>%s</h2>%s</div>\n'
            '    <div class="sc sc-flat sc-nonum" data-sc><div class="sc-slide">%s</div></div>\n%s'
            '    <div class="stepnav"></div>\n  </section>\n' % (color, ' hidden' if hidden else '', n, n, title, wlink(wiki), body, extra))


# ---------- 1 認識元素（含形狀、圖像、邊框）----------
b1 = ('<p class="sc-t">先認識 Canva 的<b>元素</b>：Canva 的<b>素材庫</b></p>'
      + '<p class="sub" style="margin:0 0 8px">元素裡有<b>別人設計好的圖案和插圖</b>，直接拿來用，不用自己畫。</p>'
      + legend(['左邊按「<b>元素</b>」，會看到一排分類',
                '<b>形狀</b>：方塊、圓形、星星、線條，可以放進去打字、換顏色',
                '<b>圖像</b>：上面的搜尋框打<b>關鍵字</b>，例如「旅遊」「植物」「動物」，點一個就放到頁面上',
                '<b>邊框</b>：除了直接複製、貼上圖片，還可以用邊框讓圖片更好看——選一個框框，把圖片<b>拖進去</b>'])
      + ss_html('認識元素')
      + '<p class="tip">到第 3 頁旁邊的空白處<b>試試看</b>：搜尋「旅遊」「植物」「動物」，各放一個。不要的，點一下按 <kbd>Delete</kbd> 刪掉。</p>'
      + terms(('元素', 'Canva 的素材庫，裡面有別人設計好的圖案和插圖'), ('形狀', '方塊、圓形、星星這些基本圖形'), ('圖像', '貼圖和插圖，用關鍵字搜尋就找得到'), ('邊框', '一個空框框，圖片拖進去就變成框框的樣子')))


def demo(img, alt, text):
    return ('<div class="ttwrap" style="margin:6px 0 12px;background:#FFF8EC;border:3px solid #FFEBD3;border-radius:18px;padding:12px">'
            '<img src="../assets/%s" alt="%s" class="shot zoomable"><div><p class="sub" style="margin:0 0 4px;font-weight:900;color:#c2410c">老師示範</p>'
            '<p class="sub" style="margin:0">%s</p></div></div>' % (img, alt, text))

# ---------- 2 行程規劃 ----------
b2 = ('<p class="sc-t">第 3 頁做<b>行程規劃</b>：一站一張<b>卡片</b>，兩站中間寫<b>交通</b></p>'
      + demo('手冊_p3.jpg', '老師示範的行程規劃頁', '最上面有<b>標題「行程規劃」</b>；景點資料在卡片裡，到下一站怎麼去，寫在兩張卡片中間。排法可以跟老師不一樣。')
      + '<p class="sub" style="margin:0 0 6px">先到第 3 頁打標題<b>「行程規劃」</b>。資料看你自己的第六週 Google 旅遊文件。</p>'
      + legend(['<b>時間</b>：幾點到', '<b>第幾站</b>', '<b>景點名稱</b>', '<b>停留時間</b>：待多久（以上四樣，放在<b>同一張卡片</b>裡）',
                '<b>交通方式</b>：機車或走路', '<b>交通時間</b>：幾分鐘（這兩樣，寫在<b>兩張卡片中間</b>）'])
      + '<p class="sub" style="margin:8px 0 4px"><b>先做第 1 張卡片</b>（用元素裡的形狀，直接打字）：</p>'
      + ss_html('做時間卡片')
      + '<p class="sub" style="margin:14px 0 4px"><b>再複製貼上，變出 5 張</b>：</p>'
      + ss_html('複製貼上')
      + '<p class="sub" style="margin:14px 0 4px"><b>兩張卡片中間，加上交通</b>：</p>'
      + ss_html('加交通文字')
      + '<p class="tip">要看到字<b>變成藍色</b>才打新的字。每站都要有一張卡片，順序從上到下。「▼」想打的話，輸入法打「三角」就找得到，也可以不打。</p>'
      + terms(('複製貼上', '先 <kbd>Ctrl</kbd>+<kbd>C</kbd> 把東西複製起來，再 <kbd>Ctrl</kbd>+<kbd>V</kbd> 變出一份一樣的')))

# ---------- 3 排整齊（兩節：先排、再認識按鈕）----------
b3 = ('<p class="sc-t">回到<b>第 3 頁</b>：卡片和交通歪歪的？用<b>位置</b>一下子排整齊</p>'
      + legend(['<kbd>Ctrl</kbd> + <kbd>A</kbd> 選到全部（卡片和交通文字），按上面工具列的「<b>位置</b>」', '按右邊那排的「<b>置中</b>」，再按「<b>垂直</b>」', '按「<b>建立群組</b>」，再按一次「<b>置中</b>」'])
      + '<p class="tip">💡 <b>小技巧</b>：只想選<b>其中幾個</b>？按住 <kbd>Shift</kbd>，再用<b>左鍵</b>一個一個點，就能<b>多選</b>。</p>'
      + ss_html('對齊與均分')
      + '<p class="tip">按鈕<b>變灰色</b>，就是已經排好了，不用再按。</p>'
      + terms(('位置', '工具列上的按鈕，點開可以排整齊'), ('群組', '把很多個東西綁成一個，一起搬')))

def fig(img, cap):
    return ('<figure style="margin:0;background:#FFF8EC;border:3px solid #FFEBD3;border-radius:14px;padding:8px;text-align:center">'
            '<img src="../assets/對齊示範/%s" alt="%s" class="zoomable" style="width:100%%;height:auto;border-radius:8px;border:1px solid #e5d9c3">'
            '<figcaption style="margin-top:6px;font-weight:700;font-size:.95rem;line-height:1.45">%s</figcaption></figure>' % (img, re.sub(r'<[^>]+>', '', cap), cap))


b3b = ('<p class="sc-t">認識<b>位置</b>裡面的按鈕：每一顆是什麼意思？</p>'
       + '<div class="ttwrap" style="margin:0 0 10px"><img src="../assets/位置面板.png" alt="位置面板：對齊元素、平均分配間距、整理" class="shot zoomable" style="max-width:340px"></div>'
       + '<p class="sub" style="margin:10px 0 6px;font-weight:900">用 4 個方塊來看看（先看<b>對齊前</b>，再看按了之後）：</p>'
       + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:10px">'
       + fig('01_對齊前.png', '對齊前：4 個方塊歪歪的')
       + fig('02_靠左.png', '<b>靠左</b>：以最左邊的 <b>1</b>（排頭）為基準，大家向它看齊')
       + fig('03_靠右.png', '<b>靠右</b>：以最右邊的 <b>4</b>（排頭）為基準，大家向它看齊')
       + fig('04_靠上.png', '<b>靠上</b>：以最上面的 <b>1</b>（排頭）為基準，大家向它看齊')
       + fig('05_靠下.png', '<b>靠下</b>：以最下面的 <b>3</b>（排頭）為基準，大家向它看齊')
       + fig('06_置中左右.png', '<b>置中</b>（左右）：以<b>紙的中間</b>為基準，全部排到中間線上')
       + fig('07_置中上下.png', '<b>置中</b>（上下）：以<b>紙的中間</b>為基準，全部排到中間線上')
       + fig('08_垂直.png', '<b>垂直</b>：最上面的 1、最下面的 3 不動，中間的上下空隙變一樣大')
       + fig('09_水平.png', '<b>水平</b>：最左邊的 1、最右邊的 4 不動，中間的左右空隙變一樣大')
       + '</div>'
       + terms(('靠左', '靠左、靠右、靠上、靠下，都以最外面的那一個元素（排頭）為基準，其他的向它看齊', '靠左（靠右、靠上、靠下）'), ('置中', '有兩顆，都以版面（紙）的中間為基準，排到紙的中間線上'), ('垂直', '平均分配間距：每個東西中間的空隙一樣大', '垂直（水平）'), ('整理', 'Canva 自己判斷，幫你排整齊')))

# ---------- 4 路線圖（四節：畫路線、截圖、貼到 Canva、景點順序）----------
def big(txt, color='#c2410c'):
    return ('<p style="margin:18px 0 8px;font-size:1.5rem;font-weight:900;color:%s;border-left:8px solid %s;padding-left:10px">%s</p>' % (color, color, txt))


b4a = ('<p class="sc-t">第 4 頁要做<b>路線圖</b>：先用 <b>Google 地圖</b>畫出路線</p>'
       + demo('手冊_p4.jpg', '老師示範的路線圖頁', '最上面有<b>標題「路線圖」</b>；中間是 Google 地圖的路線截圖，下面寫景點順序。')
       + '<p class="sub" style="margin:0 0 8px">先到第 4 頁打標題<b>「路線圖」</b>（忘記了？按右上角查技能百科）。</p>'
       + linkbtn('開 Google 地圖 ↗', GMAP)
       + legend(['在 Google 地圖按「路線」，<b>每一站</b>都加進去，交通選<b>機車</b>（搭公車的人也選機車，只是用來畫線）'])
       + ss_html('Google地圖路線')
       + terms(('路線', 'Google 地圖幫你畫出從一站走到下一站的線')))

b4b = ('<p class="sc-t"><b>截圖</b>路線，再<b>貼到 Canva</b></p>'
       + big('① 截圖：把整條路線拍下來', '#0f766e')
       + legend(['按 <kbd>Win</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>，拖框框住整條路線'])
       + ss_html('截圖貼上', video='截圖貼上', sel=(0, 2))
       + big('② 貼到 Canva：放進第 4 頁', '#0f766e')
       + legend(['回 Canva，在第 4 頁按 <kbd>Ctrl</kbd> + <kbd>V</kbd> 貼上，拉角放大'])
       + ss_html('截圖貼上', sel=(2, 6))
       + big('補充：貼上複製的圖片')
       + '<div class="legend" style="grid-template-columns:1fr"><div><span class="n">補</span><span><b>Canva 可以直接貼上你複製的圖片</b>。Google 找到的景點照片，在照片上按右鍵「<b>複製圖片</b>」，回 Canva 按 <kbd>Ctrl</kbd> + <kbd>V</kbd>，也可以貼進來。</span></div></div>'
       + ss_html('貼上複製的圖片', video='貼上複製的圖片')
       + terms(('截圖', '把畫面上的一塊拍下來，存在剪貼簿，等一下貼進 Canva')))

b4d = ('<p class="sc-t">路線圖下面，寫上<b>景點順序</b></p>'
       + '<p class="sub" style="margin:0 0 4px">用文字，景點之間打 <b>&gt;</b>（例：<b>A &gt; B &gt; C &gt; D &gt; E</b>，A、B、C 換成你的景點名字）。</p>'
       + '<div class="legend" style="grid-template-columns:1fr"><div><span class="n">&gt;</span><span>鍵盤打法：先把輸入法切成<b>英文</b>，按住 <kbd>Shift</kbd> 再按 <kbd>ㄡ</kbd> 那一顆鍵（逗號、句號旁邊那顆）。</span></div></div>'
       + terms(('景點順序', '一站接一站的先後，用 &gt; 連起來')))

# ---------- 交作業（用第 2 課的繳交區；只有這裡有檢查）----------
m = re.search(r'  <section class="step s-rose hidden" data-step="3">.*?</section>\n', t2, re.S)


def submit_section(n, items):
    s6 = m.group(0).replace('data-step="3"', 'data-step="%d"' % n).replace('<span class="no">3</span>', '<span class="no">%d</span>' % n)
    s6 = re.sub(r'<div class="checkbox"><p class="cbt">交之前檢查</p>.*?</div>\n',
                lambda _: checks(items + ['按了右上角<b>「繳交給老師」</b>，選對老師，按了<b>「傳送」</b>'], '交之前檢查') + '\n', s6, count=1, flags=re.S)
    assert 'data-step="%d"' % n in s6
    return s6


# 2026-12-02 老師：第 3 課只留「行程規劃」就繳交；排整齊、認識元素、路線圖順延到第 4 課
F4 = '第4課_排整齊與路線圖.html'
b3 = b3.replace('<p class="sc-t">卡片和交通歪歪的？用<b>位置</b>一下子排整齊</p>',
                '<p class="sc-t">回到<b>第 3 頁</b>：卡片和交通歪歪的？用<b>位置</b>一下子排整齊</p>')
sections3 = (section(1, 'sky', '認識元素', 'elements', b1, hidden=False)
             + section(2, 'orange', '行程規劃', 'shape-card', b2)
             + submit_section(3, ['第 3 頁有<b>行程規劃</b>（每站一張卡片，兩站中間有交通）']))
sections4 = (section(1, 'violet', '認識位置按鈕', 'align', b3b, hidden=False)
             + section(2, 'sky', '排整齊', 'align', b3)
             + section(3, 'teal', '畫路線', 'snip-paste', b4a)
             + section(4, 'orange', '截圖貼上', 'snip-paste', b4b)
             + section(5, 'violet', '景點順序', 'arrow-sign', b4d)
             + submit_section(6, ['第 3 頁的卡片和交通已<b>排整齊</b>', '第 4 頁有<b>路線圖</b>（地圖、景點順序）']))

TABS_OLD = '<a href="%s" class="on">第 2 課</a><a href="%s" class="">第 3 課</a>' % (F2, F3)
assert TABS_OLD in t2


def tabs(on):
    return ''.join('<a href="%s" class="%s">第 %d 課</a>' % (f, 'on' if n == on else '', n) for n, f in ((2, F2), (3, F3), (4, F4)))


def build(sections, no, title_txt, tabs_on, lesson):
    p = re.sub(r'  <section class="step s-sky".*</section>\n(?=</main>)', lambda _: sections, t2, flags=re.S)
    assert p != t2
    p = p.replace('<title>第 2 課｜台南小導遊</title>', '<title>第 %d 課｜台南小導遊</title>' % no)
    # 技能圖鑑：學習單裡的「學習技能」鈕由共用腳本 assets/skillbook.js 注入（資料與規則見 make_skillbook.py）
    if 'assets/skillbook.js' not in p:
        p = p.replace('</body>', '<script src="../assets/skillbook.js"></script>\n</body>', 1)
    p = p.replace('<small>第 2 課</small>做目錄', '<small>第 %d 課</small>%s' % (no, title_txt))
    p = p.replace(TABS_OLD, tabs(tabs_on))
    p = p.replace(tabs(tabs_on) + '<a href="%s" class="">第 4 課</a>' % F4, tabs(tabs_on))  # t2 已含第 4 課分頁，避免重複
    return re.sub(r'var LESSON=\{.*?\};', lambda _: 'var LESSON=' + json.dumps(lesson, ensure_ascii=False) + ';', p, count=1, flags=re.S)


lesson3 = dict(ws='g4-L08-3', path='g4/L08', wstitle='台南小導遊：Canva 導覽手冊 第 3 課（認識元素、行程規劃）', quiz=[],
               names=['認識元素', '行程規劃', '交作業'],
               qdefs=[dict(id='q1', steps=[3], label='行程規劃', text='第 3 頁有行程規劃（每站一張卡片，卡片中有時間、第幾站、景點名稱、停留時間，兩站中間有交通方式和交通時間），並已按「繳交給老師」送出（全部勾選）。')])
lesson4 = dict(ws='g4-L08-4', path='g4/L08', wstitle='台南小導遊：Canva 導覽手冊 第 4 課（排整齊、路線圖）', quiz=[],
               names=['認識位置按鈕', '排整齊', '畫路線', '截圖貼上', '景點順序', '交作業'],
               qdefs=[dict(id='q1', steps=[6], label='排整齊與路線圖', text='第 3 頁的行程規劃已排整齊，第 4 頁有路線圖（地圖、景點順序），並已按「繳交給老師」送出（全部勾選）。')])
wr(os.path.join(PAGES, F3), build(sections3, 3, '行程規劃', 3, lesson3))
wr(os.path.join(PAGES, F4), build(sections4, 4, '排整齊與路線圖', 4, lesson4))
print('寫出', F3, F4)
if '--all' not in sys.argv:
    sys.exit('只重做第 3、4 課頁（導覽列、技能卡、主頁請另外處理；舊版的其餘步驟只在 --all 時跑）')

# ---------- 新技能卡 ----------
def card(id_, cat, title, kw, op, points):
    ss = [dict(src='步圖/' + e['file'], cap=e['caption'], sub=e.get('sub', ''), step=e['step']) for e in IDX[op]]
    text = ' '.join(re.sub(r'<[^>]+>', '', p) for p in points) + ' ' + ' '.join(s['cap'] + ' ' + s['sub'] for s in ss)
    return dict(id=id_, cat=cat, cats=[cat], lesson=3, tag='第 3 課', learned=False, taught=True, title=title, kw=kw, media=['op', op],
                points=points, ss=ss, text=text)


NEW = [
    card('shape-card', 'image', '加形狀、在形狀裡打字', ['形狀', '元素', '方塊', '卡片', '色塊', '圓角', '框', '時間表'], '做時間卡片',
         ['左邊按「<b>元素</b>」→「<b>形狀</b>」，點一個', '拉兩邊的<b>白點</b>拉寬，<b>連按兩下</b>直接打字', '字太小：改上面工具列的數字']),
    card('copy-paste', 'page', '複製貼上（文字、形狀、圖片）', ['複製', '貼上', 'Ctrl+C', 'Ctrl+V', '一樣的', '再一個', '複製圖片', '多一張'], '複製貼上',
         ['點一下東西，<kbd>Ctrl</kbd> + <kbd>C</kbd> 複製，<kbd>Ctrl</kbd> + <kbd>V</kbd> 貼上', '新的疊在舊的上面，<b>拖開</b>就好', '網頁上的圖：右鍵「複製圖片」，回 Canva 貼上']),
    card('align', 'page', '位置：靠左、置中、排整齊', ['位置', '對齊', '靠左', '置中', '均分', '間距', '整齊', '歪', '群組', '排版'], '對齊與均分',
         ['<kbd>Ctrl</kbd> + <kbd>A</kbd> 全選，按上面的「<b>位置</b>」', '「<b>靠左</b>」左邊對齊；「<b>垂直</b>」上下間隔一樣', '「<b>建立群組</b>」後按「<b>置中</b>」，整組放紙正中間']),
    card('frame', 'image', '把圖放進相框', ['相框', '框', '邊框', '圖片形狀', '切圖', '地圖', '照片'], '放進相框',
         ['<b>元素</b>搜尋「相框」，點「邊框」裡的框', '把圖片<b>拖到框框上</b>放開', '圖被切掉：拉<b>框的角</b>把框變大']),
]
for fn, prefix in ((WIKI, ''), (HOME, '')):
    p = os.path.join(PAGES if fn == WIKI else OUT, fn)
    s = rd(p)
    if '"id": "shape-card"' in s:
        print(fn, '已有新技能卡，略過')
        continue
    mm = re.search(r'var SKILLS=(\[.*?\]);\n', s, re.S)
    arr = json.loads(mm.group(1))
    for a in arr:
        if a.get('id') == 'save-photo':
            a['lesson'] = 4
            a['tag'] = '第 4 課會用到'
    # 放在 snip-paste 後面
    pos = [i for i, a in enumerate(arr) if a['id'] == 'snip-paste'][0] + 1
    arr[pos:pos] = NEW
    s = s[:mm.start(1)] + json.dumps(arr, ensure_ascii=False) + s[mm.end(1):]
    wr(p, s)
    print(fn, '加了', len(NEW), '張技能卡')

# ---------- 導覽列 ----------
for fn in (os.path.join(PAGES, '第1課_開工與封面.html'), os.path.join(PAGES, F2), os.path.join(PAGES, WIKI)):
    s = rd(fn)
    if F3 in s:
        continue
    s = s.replace('class="">第 2 課</a>', 'class="">第 2 課</a><a href="%s" class="">第 3 課</a>' % F3).replace('class="on">第 2 課</a>', 'class="on">第 2 課</a><a href="%s" class="">第 3 課</a>' % F3)
    wr(fn, s)
hp = os.path.join(OUT, HOME)
s = rd(hp)
if 'pages/%s' % F3 not in s.split('class="tabs"')[1].split('</div>')[0]:
    s = s.replace('<a href="pages/第2課_路線圖與行程.html" class="">第 2 課</a>', '<a href="pages/第2課_路線圖與行程.html" class="">第 2 課</a><a href="pages/%s" class="">第 3 課</a>' % F3, 1)
s = s.replace('<a class="bigbtn third" href="pages/第2課_路線圖與行程.html"><span class="step">3</span>照第 2 課做 →</a>',
              '<a class="bigbtn third" href="pages/%s"><span class="step">3</span>照第 3 課做 →</a>' % F3)
s = s.replace('一課做幾頁，五課做完一整本。', '一課做幾頁，六課做完一整本。')
# 課程卡：第 2 課改成做目錄；新增第 3 課；舊 3、4、5 課順延成 4、5、6
LK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'


def badges(rows):
    cls = {'text': 'c-text', 'image': 'c-image', 'page': 'c-page'}
    return ''.join('<a class="badge %s" href="pages/技能百科.html#%s" style="text-decoration:none">%s</a>' % (cls[c], i, t) for c, i, t in rows)


old2 = re.search(r'    <div class="lesson open"><div class="lnum">第 2 課</div>.*?進入第 2 課 →</a></div>\n', s, re.S).group(0)
new2 = ('    <div class="lesson open"><div class="lnum">第 2 課</div><div class="lbody"><p class="ltitle">做目錄</p><p class="lgoal">新增第 2 頁，做出目錄（手冊的章節架構）</p><div class="lskills">'
        + badges([('page', 'new-page', '新增頁面、換頁'), ('text', 'add-text', '加新的文字'), ('text', 'align-list', '靠左和項目符號')])
        + '</div></div><a class="lgo" href="pages/第2課_路線圖與行程.html">進入第 2 課 →</a></div>\n')
new3 = ('    <div class="lesson open"><div class="lnum">第 3 課</div><div class="lbody"><p class="ltitle">路線圖、時間表、排版技巧</p><p class="lgoal">畫路線圖、做行程時間表，學會對齊、複製貼上和相框</p><div class="lskills">'
        + badges([('image', 'snip-paste', '截圖貼到 Canva'), ('image', 'shape-card', '加形狀、在形狀裡打字'),
                  ('page', 'copy-paste', '複製貼上'), ('page', 'align', '位置：靠左、置中、排整齊'), ('image', 'frame', '把圖放進相框')])
        + '</div></div><a class="lgo" href="pages/%s">進入第 3 課 →</a></div>\n' % F3)
FIRST = 'lnum">第 3 課' not in s
if FIRST:
    s = s.replace(old2, new2 + new3)
for a, b in (((5, 6), (4, 5), (3, 4)) if FIRST else ()):   # 由大到小，避免連續替換
    s = re.sub(r'(<div class="lesson soon" aria-disabled="true"><div class="lnum">)第 %d 課' % a, r'\g<1>第 %d 課 ' % b, s)
s = s.replace('課 </div>', '課</div>')
# 手冊縮圖的「第幾課做」
for page, name, a, b in ((3, '行程規劃', 2, 3), (4, '路線圖', 2, 3)):
    s = s.replace('<b>%d</b> %s<span class="badge-lesson">第 %d 課</span>' % (page, name, a), '<b>%d</b> %s<span class="badge-lesson">第 %d 課</span>' % (page, name, b))
for page, name, a, b in ((10, '小提醒', 5, 6), (11, '封底', 5, 6), (6, '第2站景點', 4, 5), (7, '第3站午餐', 4, 5), (8, '第4站景點', 4, 5), (9, '第5站小吃', 4, 5), (5, '第1站景點', 3, 4)):
    s = s.replace('<b>%d</b> %s<span class="badge-lesson soon">第 %d 課</span>' % (page, name, a), '<b>%d</b> %s<span class="badge-lesson soon">第 %d 課</span>' % (page, name, b))
wr(hp, s)
print('主頁已更新')

# ---------- 2026-12-02 改版（老師回饋）：重整技能卡與主頁的第 3 課文字，可重複執行 ----------
def refresh(arr):
    byid = {a['id']: a for a in arr}
    def upd(id_, op, **kw):
        a = byid[id_]
        fresh = card(id_, a['cat'], kw.get('title', a['title']), kw.get('kw', a['kw']), op, kw.get('points', a['points']))
        a.update(title=fresh['title'], kw=fresh['kw'], media=fresh['media'], points=fresh['points'], ss=fresh['ss'], text=fresh['text'], lesson=3, tag='第 3 課')
    if 'elements' not in byid:
        c = card('elements', 'image', '認識元素（Canva 的素材庫）', ['元素', '形狀', '圖像', '素材', '貼圖', '插圖', '搜尋', '關鍵字', '旅遊', '植物', '動物'], '認識元素',
                 ['左邊按「<b>元素</b>」，這是 Canva 的<b>素材庫</b>', '<b>形狀</b>：方塊、圓形、星星；<b>圖像</b>：用關鍵字搜尋貼圖', '搜尋框打「旅遊」「植物」「動物」，點一個放到頁面上'])
        pos = [i for i, a in enumerate(arr) if a['id'] == 'shape-card'][0]
        arr.insert(pos, c); byid['elements'] = c
    else:
        upd('elements', '認識元素')
    upd('shape-card', '做時間卡片', kw=['形狀', '元素', '方塊', '卡片', '色塊', '圓角', '框', '行程規劃', '行程'], points=['左邊按「<b>元素</b>」→「<b>形狀</b>」，點一個', '拉兩邊的<b>白點</b>拉寬，<b>連按兩下</b>直接打字', '第一行：時間、第幾站、景點名稱；第二行：停留時間'])
    upd('copy-paste', '複製貼上')
    upd('align', '對齊與均分', kw=['位置', '對齊', '置中', '垂直', '均分', '間距', '整齊', '歪', '群組', '排版'], points=['<kbd>Ctrl</kbd> + <kbd>A</kbd> 全選，按上面的「<b>位置</b>」', '右邊那排的「<b>置中</b>」排在同一條中間線；「<b>垂直</b>」上下空隙一樣大', '「<b>建立群組</b>」綁成一個，再按「<b>置中</b>」搬到紙正中間'])
    upd('frame', '放進相框', title='把圖放進邊框', kw=['邊框', '相框', '框', '圖片形狀', '切圖', '地圖', '照片'],
        points=['按<b>元素</b> → <b>邊框</b>，點一個框框', '把圖片<b>拖到框框上</b>放開', '圖被切掉：拉<b>框的角</b>把框變大'])
    # 路線圖／截圖卡：補上貼上複製圖片與景點順序
    return arr


for fn in (os.path.join(PAGES, WIKI), os.path.join(OUT, HOME)):
    s = rd(fn)
    mm = re.search(r'var SKILLS=(\[.*?\]);\n', s, re.S)
    arr = refresh(json.loads(mm.group(1)))
    s = s[:mm.start(1)] + json.dumps(arr, ensure_ascii=False) + s[mm.end(1):]
    wr(fn, s)
    print(os.path.basename(fn), '技能卡已更新', len(arr))

s = rd(hp)
s = s.replace('路線圖、時間表、排版技巧', '元素、行程規劃、路線圖、排版技巧')
s = s.replace('畫路線圖、做行程時間表，學會對齊、複製貼上和相框', '做行程規劃、畫路線圖，學會元素、對齊、複製貼上和邊框')
if "badge c-image\" href=\"pages/技能百科.html#elements\"" not in s:
    s = s.replace('<a class="badge c-image" href="pages/技能百科.html#gmap-route"', '<a class="badge c-image" href="pages/技能百科.html#elements" style="text-decoration:none">認識元素</a><a class="badge c-image" href="pages/技能百科.html#gmap-route"', 1)
s = s.replace('把圖放進相框</a>', '把圖放進邊框</a>')
wr(hp, s)
print('主頁第 3 課卡已更新')
