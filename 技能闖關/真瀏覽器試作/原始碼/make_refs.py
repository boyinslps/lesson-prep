# -*- coding: utf-8 -*-
"""範例圖產生器（規格 §2.4）。改圖請改這支，再跑一次：python make_refs.py
每張寬 320（面板裡就是原尺寸顯示），圖上的字都在 16px 以上。made by 資訊老師黃博胤"""
import io, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ui', 'refs')
INK, SUB, ORANGE, BLUE = '#1F2328', '#5F6368', '#E8710A', '#1A73E8'
FONT = "'Segoe UI','Microsoft JhengHei','Noto Sans TC',sans-serif"
W, H = 320, 200


def rect(x, y, w, h, r=0, fill='none', stroke=None, sw=2):
    s = ' stroke="%s" stroke-width="%s"' % (stroke, sw) if stroke else ''
    return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"%s/>' % (x, y, w, h, r, fill, s)


def text(x, y, s, size=16, fill=INK, anchor='start', weight=500):
    return ('<text x="%s" y="%s" font-family="%s" font-size="%s" font-weight="%s" fill="%s" text-anchor="%s">%s</text>'
            % (x, y, FONT, size, weight, fill, anchor, s))


def path(d, stroke=INK, sw=2.4, fill='none'):
    return ('<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"/>'
            % (d, fill, stroke, sw))


def ring(x, y, w, h):
    r = min(w, h) / 2.0
    return rect(x, y, w, h, r, 'none', '#FFF4E5', 8) + rect(x, y, w, h, r, 'none', ORANGE, 4)


def screen(mx, my, mw, mh):
    """右上角的整個螢幕小圖；橘框＝要看的地方（螢幕 76×46）"""
    x, y = 236, 6
    s = rect(x - 3, y - 3, 82, 52, 5, '#3C4043') + rect(x, y, 76, 46, 2, '#FFF8EC')
    s += rect(x, y, 22, 41, 0, '#4F3160') + rect(x + 22, y, 54, 9, 0, '#E4D4B2') + rect(x, y + 41, 76, 5, 0, '#C4C9D0')
    return s + rect(x + mx, y + my, mw, mh, 2, 'none', ORANGE, 3)


def save(name, caption, mark, body, bg='#F8F9FA'):
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" role="img" aria-label="範例圖：%s">' % (W, H, W, H, caption)
    s += rect(0, 0, W, H, 8, '#FFF8EC')
    s += rect(8, 6, 68, 24, 5, INK) + text(42, 23.5, '範例圖', 16, '#FFF8EC', 'middle', 700)
    s += text(8, 49, caption, 16, INK, weight=700)
    s += screen(*mark)
    s += '<clipPath id="c">%s</clipPath>' % rect(6, 58, 308, 136, 6, '#000')
    s += '<g clip-path="url(#c)">%s%s</g>' % (rect(6, 58, 308, 136, 0, bg), body)
    s += rect(6, 58, 308, 136, 6, 'none', '#80868B', 1.5) + '</svg>\n'
    io.open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8', newline='\n').write(s)


def arrow_cursor(x, y):
    return path('M%s %sv22l6-5 4 10 6-3-5-9h9z' % (x, y), INK, 1.6, '#FFFFFF')


def main():
    os.makedirs(OUT, exist_ok=True)

    # 1 網址列
    b = rect(6, 58, 308, 40, 0, '#E4D4B2') + rect(14, 66, 130, 32, 8, '#FFF8EC') + text(26, 88, 'Google') + text(130, 88, '×', 18, SUB, 'middle') + text(160, 88, '＋', 18, SUB, 'middle')
    b += rect(6, 98, 308, 54, 0, '#FFF8EC') + path('M32 125H18M25 118L18 125L25 132', SUB)
    b += path('M64 119a8 8 0 1 0 1 9M65 112v8h-8', SUB, 2.4)
    b += rect(84, 108, 220, 34, 17, '#FBF1DE', '#A8946A', 2) + text(100, 131, '在這裡打字搜尋', 16, SUB)
    b += ring(80, 103, 228, 44) + arrow_cursor(230, 130)
    save('address', '螢幕上面的網址列', (24, 7, 50, 10), b, '#FFFFFF')

    # 2 圖片分頁
    b = rect(22, 68, 276, 34, 17, '#FFFFFF', '#BDC1C6', 1.5) + text(40, 91, '石虎')
    x = 18
    for label, w in (('AI 模式', 68), ('全部', 50), ('圖片', 50), ('影片', 50), ('購物', 50)):
        b += text(x, 140, label, 16, INK if label == '圖片' else SUB, weight=700 if label == '圖片' else 500)
        x += w + 4
    b += path('M6 154H314', '#DADCE0', 1.5) + ring(130, 119, 54, 32) + arrow_cursor(166, 142)
    for i in range(3):
        b += rect(18 + i * 98, 164, 88, 40, 6, '#C9D6C3')
    save('images', '搜尋框下面的「圖片」', (24, 14, 34, 8), b, '#FFFFFF')

    # 3 點小圖看大圖
    def cat(x, y, w, h):
        return (rect(x, y, w, h, 7, '#B9CBA6') + '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#C08A4A"/>' % (x + w * .5, y + h * .62, w * .26, h * .22)
                + '<circle cx="%s" cy="%s" r="%s" fill="#D39B57"/>' % (x + w * .66, y + h * .42, h * .18))
    b = cat(14, 66, 62, 50) + cat(84, 66, 62, 50) + cat(14, 124, 62, 50) + cat(84, 124, 62, 50)
    b += arrow_cursor(112, 88)
    b += rect(160, 64, 148, 124, 10, '#FFFFFF', '#DADCE0', 1.5) + cat(168, 72, 132, 88) + text(172, 180, '大圖', 16, INK, weight=700) + text(296, 180, '×', 20, SUB, 'end')
    b += ring(162, 66, 144, 100)
    save('big', '點小圖，旁邊出現大圖', (26, 14, 46, 24), b, '#FFFFFF')

    # 4 右鍵選單
    b = cat(6, 58, 308, 136)
    b += rect(92, 64, 216, 124, 8, '#FFFFFF', '#9AA0A6', 1.5)
    for i, label in enumerate(('複製連結', '另存影像', '複製影像', '複製影像連結')):
        b += text(112, 86 + i * 31, label, 17, INK, weight=900 if label == '另存影像' else 500)
    b += ring(98, 101, 204, 30)
    # 滑鼠：右鍵塗橘色
    b += rect(24, 100, 46, 68, 22, '#FFFFFF', INK, 2.5) + path('M47 101v26h22c0-16-9-26-22-26z', INK, 2, ORANGE) + path('M24 127h46M47 101v26', INK, 2)
    b += rect(14, 172, 66, 20, 5, '#FFF8EC') + text(47, 188, '按右鍵', 16, INK, 'middle', 700)
    save('menu', '大圖上按右鍵', (50, 14, 18, 24), b)

    # 5 存檔視窗
    b = rect(6, 58, 308, 30, 0, '#FFFFFF') + text(18, 79, '另存新檔', 16) + text(302, 80, '×', 20, SUB, 'end')
    b += text(18, 116, '檔案名稱：') + rect(98, 98, 204, 26, 3, '#FFFFFF', BLUE, 1.5) + text(106, 117, 'cat.jpg')
    b += rect(116, 146, 92, 34, 5, '#FFFFFF', BLUE, 2.5) + text(162, 169, '存檔(S)', 17, INK, 'middle', 700)
    b += rect(218, 146, 84, 34, 5, '#FFFFFF', '#BDC1C6', 1.5) + text(260, 169, '取消', 17, INK, 'middle')
    b += ring(110, 140, 104, 46)
    save('save', '跳出視窗下面的「存檔」', (44, 28, 16, 9), b, '#F0F0F0')
    print('5 張')


if __name__ == '__main__':
    main()
