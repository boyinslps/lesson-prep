# -*- coding: utf-8 -*-
"""電腦快手｜畫面外的「範例圖」產生器（規格 §2.4）

用法（在專案根目錄）：
    工作台/runtime/python/python.exe 技能闖關/_原始碼/refs/make.py
每張 480×200：左邊是整個螢幕（或鍵盤）縮圖標位置，右邊是放大圖，橘圈是重點。
圖上的字一律 18 以上（顯示寬 440px 時至少 16px）。改圖請改這支。
"""
import io, os

HERE = os.path.dirname(os.path.abspath(__file__))
INK = '#1F2328'
SUB = '#5F6368'
ORANGE = '#E8710A'
BLUE = '#1A73E8'
FONT = "'Segoe UI','Microsoft JhengHei','Noto Sans TC',sans-serif"
# 放大圖的範圍
PX, PY, PW, PH = 156, 10, 314, 180


def rect(x, y, w, h, r=0, fill='none', stroke=None, sw=2, extra=''):
    s = ' stroke="%s" stroke-width="%s"' % (stroke, sw) if stroke else ''
    return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"%s %s/>' % (x, y, w, h, r, fill, s, extra)


def path(d, stroke=INK, sw=2.4, fill='none', extra=''):
    return ('<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" '
            'stroke-linejoin="round" %s/>' % (d, fill, stroke, sw, extra))


def circle(x, y, r, fill='none', stroke=None, sw=2):
    s = ' stroke="%s" stroke-width="%s"' % (stroke, sw) if stroke else ''
    return '<circle cx="%s" cy="%s" r="%s" fill="%s"%s/>' % (x, y, r, fill, s)


def text(x, y, s, size=19, fill=INK, anchor='middle', weight=500):
    return ('<text x="%s" y="%s" font-family="%s" font-size="%s" font-weight="%s" fill="%s" '
            'text-anchor="%s">%s</text>' % (x, y, FONT, size, weight, fill, anchor, s))


def ring(x, y, w, h):
    """橘色圈（外面墊一層淺色，深淺底都看得到）"""
    r = min(w, h) / 2.0
    return rect(x, y, w, h, r, 'none', '#FFF4E5', 9) + rect(x, y, w, h, r, 'none', ORANGE, 5)


def screen_thumb(mx, my, mw, mh, caption, kind='win'):
    """整個螢幕縮圖；(mx,my,mw,mh)＝橘框在螢幕裡的位置（螢幕 124×78）"""
    x, y = 16, 62
    s = rect(x - 4, y - 4, 132, 86, 7, '#3C4043') + rect(x, y, 124, 78, 3, '#CFE0F5')
    if kind == 'win':
        s += rect(x, y + 67, 124, 11, 0, '#F3F3F3') + ''.join(rect(x + 44 + i * 10, y + 69.5, 6, 6, 1.5, '#8AA4C8') for i in range(4))
    else:  # 瀏覽器開滿
        s += rect(x, y, 124, 9, 0, '#DEE1E6') + rect(x, y + 9, 124, 11, 0, '#FFFFFF') + rect(x + 24, y + 11.5, 78, 6, 3, '#E8EAED')
        s += rect(x, y + 20, 124, 58, 0, '#F8F9FA') + ''.join(rect(x + 14, y + 30 + i * 11, 96 - i * 18, 4, 2, '#C4C9D0') for i in range(3))
    s += rect(x + mx, y + my, mw, mh, 4, 'none', ORANGE, 4)
    s += text(78, 176, caption, 20, INK, weight=700)
    return s


def keyboard_thumb():
    x, y = 16, 72
    s = rect(x - 4, y - 4, 132, 66, 7, '#3C4043')
    for r in range(5):
        for c in range(12):
            s += rect(x + 1 + c * 10.3, y + 1 + r * 11.6, 8.3, 9, 1.5, '#E8EAED')
    s += rect(x - 1, y - 1, 126, 13, 3, 'none', ORANGE, 4)
    return s + text(78, 176, '鍵盤最上排', 20, INK, weight=700)


def svg(name, label, thumb, zoom, bg='#F8F9FA'):
    s = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 200" width="480" height="200" role="img" aria-label="範例圖：%s">\n' % label)
    s += rect(0, 0, 480, 200, 10, '#FFF8EC') + rect(1, 1, 478, 198, 10, 'none', '#C9B68C', 2)
    s += rect(12, 12, 78, 30, 6, INK) + text(51, 33.5, '範例圖', 19, '#FFF8EC', weight=700)
    s += thumb
    s += '<clipPath id="p">%s</clipPath>' % rect(PX, PY, PW, PH, 8, '#000')
    s += '<g clip-path="url(#p)">%s%s</g>' % (rect(PX, PY, PW, PH, 0, bg), zoom)
    s += rect(PX, PY, PW, PH, 8, 'none', '#80868B', 2)
    io.open(os.path.join(HERE, name), 'w', encoding='utf-8', newline='\n').write(s + '\n</svg>\n')


# ---------- 工作列右下角 ----------
def taskbar(lang):
    s = rect(PX, PY, PW, 96, 0, '#CFE0F5') + rect(PX, 106, PW, 84, 0, '#F3F3F3') + path('M156 106H470', '#D0D3D8', 2)
    s += path('M170 152L177 145L184 152', INK, 2.4)
    s += text(216, 156, lang, 26, INK, weight=600)
    s += text(257, 156, 'ㄅ', 24, INK, weight=700)
    # 網路、音量、電池
    s += path('M280 143Q292 133 304 143M284.500 148.500Q292 142 299.500 148.500', INK, 2.4) + circle(292, 155, 2.6, INK)
    s += path('M312 144H316L323 138V158L316 152H312Z', INK, 2, INK) + path('M327 143Q332 148 327 153', INK, 2.2)
    s += rect(337, 142, 20, 12, 3, 'none', INK, 2) + rect(340, 145, 12, 6, 1, INK) + path('M359.500 146V150', INK, 2.4)
    s += text(462, 141, '上午 09:30', 18, INK, 'end') + text(462, 167, '2026/12/23', 18, INK, 'end')
    s += ring(192, 122, 48, 50)
    return s


def br_thumb():
    return screen_thumb(84, 60, 40, 18, '右下角')


# ---------- Chrome ----------
def win_tab(x, w, label, active, close=True):
    fill = '#FFFFFF' if active else '#CDD1D8'
    s = path('M%s 68V34Q%s 24 %s 24H%s Q%s 24 %s 34V68Z' % (x, x, x + 10, x + w - 10, x + w, x + w), fill, 0, fill)
    s += circle(x + 18, 46, 7, '#8AB4F8') + text(x + 33, 53, label, 19, INK, 'start')
    if close:
        s += path('M%s 40L%s 52M%s 40L%s 52' % (x + w - 24, x + w - 12, x + w - 12, x + w - 24), SUB, 2.6)
    return s


def chrome(tabs, url='', selected=False, right='', page=True, reload_ring=False):
    """tabs：[(x, 寬, 字, 目前)]；放大圖的上半是分頁列，下半是網址列。"""
    s = rect(PX, PY, PW, 58, 0, '#DEE1E6') + ''.join(win_tab(*t) for t in tabs)
    s += rect(PX, 68, PW, 56, 0, '#FFFFFF') + path('M156 124H470', '#DADCE0', 2)
    s += path('M184 96H170M177 89L170 96L177 103', SUB) + path('M200 96H214M207 89L214 96L207 103', '#BDC1C6')
    s += path('M247 93A9 9 0 1 0 248 99', SUB, 2.8) + path('M248 86V93.500H240.500', SUB, 2.8)
    s += rect(264, 76, 198, 40, 20, '#F1F3F4')
    if selected:
        s += rect(275, 82, 152, 28, 2, BLUE) + text(279, 103, 'example.com', 20, '#FFFFFF', 'start')
    else:
        s += text(279, 103, 'example.com', 20, INK, 'start')
    s += right
    if page:
        s += rect(PX, 125, PW, 66, 0, '#F8F9FA') + ''.join(rect(178, 142 + i * 18, 230 - i * 70, 8, 4, '#C4C9D0') for i in range(2))
    return s


TWO = [(166, 140, '首頁', False), (306, 140, '新聞', True)]


def main():
    svg('ime-zh.svg', '螢幕右下角顯示中', br_thumb(), taskbar('中'))
    svg('ime-en.svg', '螢幕右下角顯示英', br_thumb(), taskbar('英'))

    # 注音打字中：字下面有虛線
    z = rect(172, 30, 282, 140, 8, '#FFFFFF', '#9AA0A6', 2)
    z += text(190, 110, '今天', 34, INK, 'start') + text(266, 110, '天氣很好', 34, INK, 'start')
    z += path('M268 124H400', INK, 3, extra='stroke-dasharray="3 8"') + path('M408 80V118', INK, 2.6)
    z += ring(256, 66, 162, 76)
    svg('ime-pick.svg', '打注音時，字下面有虛線',
        screen_thumb(30, 24, 64, 26, '打字的地方'), z)

    svg('address.svg', '瀏覽器最上面的網址列', screen_thumb(18, 6, 92, 17, '最上面', 'web'),
        chrome(TWO) .replace(text(279, 103, 'example.com', 20, INK, 'start'),
                             rect(275, 82, 152, 28, 2, BLUE) + text(279, 103, 'example.com', 20, '#FFFFFF', 'start'))
        + ring(258, 72, 208, 48))
    svg('tabs.svg', '瀏覽器分頁列的第二個分頁', screen_thumb(0, -2, 76, 15, '左上方', 'web'),
        chrome(TWO) + ring(300, 17, 154, 58))
    svg('tab-close.svg', '分頁上的關閉按鈕', screen_thumb(0, -2, 76, 15, '左上方', 'web'),
        chrome(TWO) + ring(409, 27, 38, 38))
    svg('reload.svg', '網址列左邊的重新整理按鈕', screen_thumb(2, 6, 30, 17, '左上角', 'web'),
        chrome(TWO) + ring(217, 74, 44, 44))
    mag = circle(432, 94, 8, 'none', INK, 2.6) + path('M438 100L445 107M428.500 94H435.500M432 90.500V97.500', INK, 2.4)
    svg('zoom.svg', '網址列右邊的放大鏡', screen_thumb(90, 6, 32, 17, '右上方', 'web'),
        chrome(TWO, right=mag) + ring(414, 74, 44, 44))

    # 搜尋框
    f = chrome(TWO, page=False)
    f += rect(196, 122, 266, 56, 8, '#FFFFFF', '#BDC1C6', 2)
    f += text(212, 157, '天氣', 20, INK, 'start') + path('M255 138V162', INK, 2)
    f += text(321, 157, '1/9', 20, SUB) + path('M346 136V164', '#DADCE0', 2)
    f += path('M358 154L366 146L374 154M389 146L397 154L405 146', SUB, 2.6) + path('M430 143L444 157M444 143L430 157', SUB, 2.6)
    f += ring(186, 114, 278, 72)
    svg('find.svg', '右上角的搜尋框', screen_thumb(72, 14, 52, 18, '右上角', 'web'), f)

    # F5
    k = rect(PX, PY, PW, PH, 0, '#3C4043')

    def cap(x, y, w, h, s, size):
        return rect(x, y + 4, w, h, 7, '#202124') + rect(x, y, w, h, 7, '#F8F9FA') + text(x + w / 2.0, y + h / 2.0 + size * .35, s, size, INK, weight=600)

    for x, s in ((164, 'F3'), (216, 'F4'), (284, 'F5'), (352, 'F6'), (404, 'F7')):
        k += cap(x, 46, 46, 46, s, 21)
    for i, s in enumerate('345678'):
        k += cap(166 + i * 50, 118, 44, 52, s, 21)
    k += ring(275, 37, 64, 68)
    svg('f5.svg', '鍵盤最上面一排的 F5', keyboard_thumb(), k)
    # 搜尋結果上方的「圖片」（不放商標）
    q = rect(PX, PY, PW, PH, 0, '#FFFFFF')
    q += rect(170, 22, 286, 40, 20, '#FFFFFF', '#BDC1C6', 2) + text(190, 49, '風景', 20, INK, 'start')
    q += circle(432, 40, 8, 'none', BLUE, 3) + path('M438 46L445 53', BLUE, 3)
    for x, s in ((194, '全部'), (268, '圖片'), (342, '影片'), (416, '新聞')):
        q += text(x, 106, s, 20, INK if s == '圖片' else SUB, weight=700 if s == '圖片' else 500)
    q += path('M156 126H470', '#DADCE0', 2) + path('M174 124H214', INK, 4)
    q += ''.join(rect(x, 144, 84, 52, 8, '#C4C9D0') for x in (170, 266, 362))
    q += ring(234, 80, 68, 40)
    svg('google-images.svg', '搜尋結果上方的圖片', screen_thumb(22, 18, 48, 15, '上面', 'web'), q)

    # 圖片右鍵選單
    m = rect(166, 24, 128, 100, 6, '#CFE0F5') + circle(264, 48, 11, '#FFFFFF') + path('M176 114L212 68L234 96L250 80L284 114Z', '#7A93BD', 2, '#7A93BD')
    m += rect(214, 46, 244, 108, 8, '#FFFFFF', '#9AA0A6', 2)
    m += rect(219, 84, 234, 32, 4, '#E8F0FE')
    m += text(232, 75, '在新分頁開啟圖片', 19, INK, 'start') + text(232, 107, '另存圖片為...', 20, INK, 'start', 700)
    m += text(232, 140, '複製圖片', 19, INK, 'start')
    m += path('M186 58V80L192 75L196 84L201 82L197 73H204Z', INK, 2, '#FFFFFF')
    m += ring(219, 82, 182, 36)
    m += rect(PX, 160, PW, 30, 0, '#FFF4E5') + text(313, 182, '有的電腦寫「另存影像」', 19, INK, weight=700)
    svg('save-menu.svg', '圖片上按右鍵，選另存圖片或另存影像', screen_thumb(40, 24, 56, 36, '圖片上按右鍵', 'web'), m)

    # 檔案總管左邊的「下載」
    e = rect(PX, PY, PW, PH, 0, '#FFFFFF') + rect(PX, PY, PW, 34, 0, '#F3F3F3') + text(172, 33, '檔案總管', 19, INK, 'start')
    e += path('M436 20L448 32M448 20L436 32', SUB, 2.4) + rect(PX, 44, 144, 146, 0, '#F9F9F9') + path('M300 44V190', '#DADCE0', 2)

    def folder_ic(x, y, c):
        return path('M%s %sh8l3 3h11v14h-22Z' % (x, y), c, 2, c)

    for y, s, c in ((72, '桌面', '#8AB4F8'), (112, '下載', '#1C8A4E'), (152, '文件', '#9AA0A6'), (182, '圖片', '#8AB4F8')):
        e += folder_ic(182, y - 15, c) + text(214, y, s, 20, INK, 'start', 700 if s == '下載' else 500)
    for i, x in enumerate((316, 392)):
        e += rect(x, 60, 60, 52, 6, '#E8EAED') + rect(x + 6, 120, 48, 8, 4, '#C4C9D0')
    e += ring(170, 86, 108, 38)
    svg('download-folder.svg', '檔案總管左邊的下載', screen_thumb(10, 12, 40, 46, '左邊'), e)
    print('完成 13 張')


if __name__ == '__main__':
    main()
