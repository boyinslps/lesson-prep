# -*- coding: utf-8 -*-
# 四上 L08：把第 4 課（排整齊、認識元素、路線圖）接進導覽列與主頁，原第 4、5、6 課順延成 5、6、7。只跑一次（有檢查）。
# made by 資訊老師黃博胤
import io, os, re, sys
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'L08_Canva導覽手冊')
PAGES = os.path.join(OUT, 'pages')
F3 = '第3課_路線圖時間表排版.html'
F4 = '第4課_排整齊與路線圖.html'
rd = lambda p: io.open(p, encoding='utf8').read()


def wr(p, s):
    io.open(p, 'w', encoding='utf8', newline='').write(s)


for fn in ('第1課_開工與封面.html', '第2課_路線圖與行程.html', '技能百科.html'):
    p = os.path.join(PAGES, fn)
    s = rd(p)
    if F4 in s:
        continue
    old = re.search(r'<a href="%s" class="(on)?">第 3 課</a>' % F3, s).group(0)
    s = s.replace(old, old + '<a href="%s" class="">第 4 課</a>' % F4, 1)
    wr(p, s)
    print('導覽列加第 4 課', fn)

hp = os.path.join(OUT, '四上_L08_Canva導覽手冊.html')
s = rd(hp)
if 'lnum">第 7 課' in s:
    sys.exit('主頁已處理過')
tab3 = '<a href="pages/%s" class="">第 3 課</a>' % F3
assert tab3 in s
s = s.replace(tab3, tab3 + '<a href="pages/%s" class="">第 4 課</a>' % F4, 1)
s = s.replace('一課做幾頁，六課做完一整本。', '一課做幾頁，七課做完一整本。')


def badges(rows):
    cls = {'text': 'c-text', 'image': 'c-image', 'page': 'c-page'}
    return ''.join('<a class="badge %s" href="pages/技能百科.html#%s" style="text-decoration:none">%s</a>' % (cls[c], i, t) for c, i, t in rows)


# 舊第 4、5、6 課（soon）順延，由大到小
for a, b in ((6, 7), (5, 6), (4, 5)):
    s = re.sub(r'(<div class="lesson soon" aria-disabled="true"><div class="lnum">)第 %d 課' % a, r'\g<1>第 %d 課' % b, s)
# 第 3 課卡改成只做行程規劃
m3 = re.search(r'    <div class="lesson open"><div class="lnum">第 3 課</div>.*?進入第 3 課 →</a></div>\n', s, re.S)
new3 = ('    <div class="lesson open"><div class="lnum">第 3 課</div><div class="lbody"><p class="ltitle">行程規劃</p><p class="lgoal">做第 3 頁行程規劃：每站一張卡片，兩站中間寫交通</p><div class="lskills">'
        + badges([('image', 'shape-card', '加形狀、在形狀裡打字'), ('page', 'copy-paste', '複製貼上（文字、形狀、圖片）')])
        + '</div></div><a class="lgo" href="pages/%s">進入第 3 課 →</a></div>\n' % F3)
new4 = ('    <div class="lesson open"><div class="lnum">第 4 課</div><div class="lbody"><p class="ltitle">排整齊、認識元素、路線圖</p><p class="lgoal">把行程規劃排整齊，再做第 4 頁路線圖（Google 地圖截圖）</p><div class="lskills">'
        + badges([('page', 'select-all', '全選：Ctrl + A'), ('page', 'align', '位置：靠左、置中、排整齊'), ('page', 'group', '建立群組（綁在一起搬）'),
                  ('image', 'elements', '認識元素（Canva 的素材庫）'), ('image', 'search-image', '用關鍵字找圖像'), ('image', 'frame', '把圖放進邊框'),
                  ('image', 'snip-paste', '截圖貼到 Canva'), ('image', 'paste-image', '貼上複製的圖片')])
        + '</div></div><a class="lgo" href="pages/%s">進入第 4 課 →</a></div>\n' % F4)
s = s.replace(m3.group(0), new3 + new4)
# 手冊縮圖上的「第幾課做」
def badge(page, name, a, b, soon):
    global s
    sf = ' soon' if soon else ''
    old = '<b>%d</b> %s<span class="badge-lesson%s">第 %d 課</span>' % (page, name, sf, a)
    assert old in s, old
    s = s.replace(old, '<b>%d</b> %s<span class="badge-lesson%s">第 %d 課</span>' % (page, name, sf, b))
badge(11, '封底', 6, 7, True); badge(10, '小提醒', 6, 7, True)
for pg, nm in ((9, '第5站小吃'), (8, '第4站景點'), (7, '第3站午餐'), (6, '第2站景點')):
    badge(pg, nm, 5, 6, True)
badge(5, '第1站景點', 4, 5, True)
badge(4, '路線圖', 3, 4, False)
wr(hp, s)
print('主頁已更新')
