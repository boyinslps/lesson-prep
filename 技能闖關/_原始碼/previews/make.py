# -*- coding: utf-8 -*-
"""電腦快手｜18 關預覽圖產生器

用法（在專案根目錄）：
    工作台/runtime/python/python.exe 技能闖關/_原始碼/previews/make.py
每關輸出 {代碼}.svg（靜態）和 {代碼}.anim.svg（同構圖循環動畫，一圈 3 秒）。
改圖請改這支，不要直接改 SVG。

寫法：元素畫出來的位置＝靜態圖；動畫只用 CSS 疊在上面（減少動態時就是靜態圖）。
"""
import io, os

HERE = os.path.dirname(os.path.abspath(__file__))
T = 3.0  # 一圈秒數

INK = '#1E293B'
PAPER = '#FFF8EC'
BAR = '#97A3B8'
YEL = '#FFD45C'
# 類別：(底色, 主色, 亮色) 對應 style.css 的 --ac / --block-hi
CAT = {
    'A': ('#D5E5FA', '#1F5FAD', '#8FBDFF'),
    'B': ('#D3EAD6', '#1F7348', '#80D58D'),
    'C': ('#F8E0B8', '#8F4B00', '#F9AA60'),
    'D': ('#E6DAF5', '#6C3FA8', '#DAA5FA'),
    'E': ('#CBE8E8', '#0C6470', '#5FD3DB'),
    'F': ('#F6D6D0', '#A62B27', '#FF9B98'),
}
FONT = "Arial,'Microsoft JhengHei','Noto Sans TC',sans-serif"


# ---------- 共用元件 ----------
def rect(x, y, w, h, r=12, fill=PAPER, stroke=INK, sw=6, extra=''):
    s = 'stroke="%s" stroke-width="%s"' % (stroke, sw) if stroke else ''
    return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s" %s %s/>' % (x, y, w, h, r, fill, s, extra)


def bar(x, y, w, h=18, fill=BAR, extra=''):
    return rect(x, y, w, h, h / 2.0, fill, None, extra=extra)


def path(d, stroke=INK, sw=6, fill='none', extra=''):
    return ('<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" '
            'stroke-linejoin="round" %s/>' % (d, fill, stroke, sw, extra))


def text(x, y, s, size, fill=INK, extra=''):
    return ('<text x="%s" y="%s" font-family="%s" font-size="%s" font-weight="700" fill="%s" '
            'text-anchor="middle" %s>%s</text>' % (x, y, FONT.replace('"', "'"), size, fill, extra, s))


def g(inner, cls='', tf='', extra=''):
    a = ' class="%s"' % cls if cls else ''
    a += ' transform="%s"' % tf if tf else ''
    return '<g%s %s>%s</g>' % (a, extra, inner)


def at(x, y, inner, cls=''):
    """放到 (x,y)；cls 的動畫是相對這個位置移動。"""
    return g(g(inner, cls) if cls else inner, tf='translate(%s %s)' % (x, y))


def cursor(x, y, cls=''):
    """滑鼠游標（全部 18 張同一個造型），(x,y)＝尖端。"""
    d = 'M0 0V60L15 47L25 70L39 64L29 42H49Z'
    return at(x, y, path(d, fill=PAPER), cls)


def hand(x, y, cls=''):
    """手（全部同一個造型），(x,y)＝食指指尖。"""
    d = ('M-10 8C-10 -5 10 -5 10 8V34C13 27 25 29 25 38C29 32 40 34 40 43C44 38 53 41 53 50V68'
         'C53 86 40 98 23 98H17C6 98 0 93 -7 84L-25 58C-31 48 -19 41 -13 49L-10 53Z')
    lines = path('M10 34V50M25 38V52M40 43V55', sw=5)
    return at(x, y, path(d, fill=PAPER) + lines, cls)


def key(x, y, w, label, cls='', h=56, size=30, fill=PAPER, color=INK):
    """按鍵；cls 套在鍵帽上（按下＝往下 7）。"""
    cap = rect(0, 0, w, h, 12, fill) + text(w / 2.0, h / 2.0 + size * 0.35, label, size, color)
    return at(x, y, rect(0, 8, w, h, 12, INK) + g(cap, cls))


def plus(x, y, c=INK):
    return path('M%s %sh20M%s %sv20' % (x - 10, y, x, y - 10), c, 6)


def folder(x, y, w, h, main, hi, cls=''):
    back = path('M0 14Q0 0 14 0H%s L%s 22H%s Q%s 22 %s 36V%s Q%s %s %s %s H14Q0 %s 0 %sZ'
                % (w * .36, w * .46, w - 14, w, w, h - 14, w, h, w - 14, h, h, h - 14), fill=main)
    front = rect(0, 44, w, h - 44, 14, hi)
    return at(x, y, g(back + front, cls))


def doc(x, y, w, h, fold=30, fill=PAPER):
    """折角紙張"""
    return (path('M%s %sH%s L%s %sV%s Q%s %s %s %sH%s Q%s %s %s %sV%s Q%s %s %s %sZ' % (
        x + 10, y, x + w - fold, x + w, y + fold, y + h - 10, x + w, y + h, x + w - 10, y + h,
        x + 10, x, y + h, x, y + h - 10, y + 10, x, y, x + 10, y), fill=fill)
        + path('M%s %sV%sH%s' % (x + w - fold, y, y + fold, x + w), sw=6))


def ripple(x, y, color, cls):
    return at(x, y, g('<circle r="30" fill="none" stroke="%s" stroke-width="7"/>' % color, cls, extra='opacity="0"'))


def kf(name, frames, ease='ease-in-out', origin=None, extra=''):
    """frames：[(百分比或 '0,10', 'css')]；回傳 .name 的動畫樣式。"""
    body = ''.join('%s{%s}' % (','.join('%s%%' % p for p in str(pc).split(',')), css) for pc, css in frames)
    o = 'transform-box:fill-box;transform-origin:%s;' % origin if origin else ''
    return '.%s{%sanimation:%s %ss %s infinite;%s}@keyframes %s{%s}\n' % (name, o, name, T, ease, extra, name, body)


def press(name, a, b=None):
    """按鍵在 a%～b% 之間按住。"""
    b = b or a + 10
    return kf(name, [('0,%s' % (a - 5), 'transform:translateY(0)'), ('%s,%s' % (a, b), 'transform:translateY(7px)'),
                     ('%s,100' % (b + 5), 'transform:translateY(0)')], 'linear')


def show(name, a, b=93):
    """a% 出現，b% 消失。"""
    return kf(name, [('0,%s' % a, 'opacity:0'), ('%s,%s' % (a + 3, b), 'opacity:1'), ('%s,100' % (b + 4), 'opacity:0')], 'linear')


def hide(name, a, b=93):
    return kf(name, [('0,%s' % a, 'opacity:1'), ('%s,%s' % (a + 3, b), 'opacity:0'), ('%s,100' % (b + 4), 'opacity:1')], 'linear')


def move(dx, dy=0, s=None):
    return 'transform:translate(%spx,%spx)%s' % (dx, dy, ' scale(%s)' % s if s is not None else '')


def pop(name, a, out=93):
    """點擊漣漪"""
    return kf(name, [('0,%s' % a, 'opacity:0;transform:scale(.3)'), (a + 2, 'opacity:1;transform:scale(.5)'),
                     ('%s,100' % (a + 14), 'opacity:0;transform:scale(1.3)')], 'ease-out', 'center')


LEVELS = {}


def level(code):
    def deco(fn):
        LEVELS[code] = fn
        return fn
    return deco


# ---------- 18 關 ----------
@level('A1')
def a1(bg, main, hi):
    s = rect(30, 30, 420, 240, 18)
    s += bar(64, 66, 250, 20) + bar(64, 214, 300, 20)
    words = [(72, 92), (178, 60), (252, 118)]
    s += ''.join(bar(x, 138, w, 24) for x, w in words)
    sel = rect(60, 118, 320, 64, 8, main, None) + ''.join(bar(x, 138, w, 24, PAPER) for x, w in words)
    # 反白用裁切框由左往右展開
    s += '<clipPath id="c">%s</clipPath>' % rect(60, 118, 320, 64, 0, '#000', None, extra='class="wipe"')
    s += g(sel, extra='clip-path="url(#c)"')
    s += cursor(380, 152, 'cur')
    css = (kf('wipe', [('0,12', 'transform:scaleX(0)'), ('62,92', 'transform:scaleX(1)'), (100, 'transform:scaleX(0)')], origin='left')
           + kf('cur', [('0,12', move(-320)), ('62,92', move(0)), (100, move(-320))]))
    return s, css


@level('A2')
def a2(bg, main, hi):
    # 虛線框＝目的地
    s = rect(276, 64, 172, 172, 20, PAPER, main, 8, 'stroke-dasharray="22 16" stroke-linecap="round"')
    s += g(rect(276, 64, 172, 172, 20, hi, main, 8), 'full', extra='opacity="0"')
    s += rect(36, 92, 116, 116, 16, 'none', BAR, 6, 'stroke-dasharray="4 16" stroke-linecap="round"')
    s += path('M120 66Q210 6 306 46', main, 9) + path('M284 22L310 48L274 56', main, 9)
    blk = rect(0, 0, 116, 116, 16, main) + bar(28, 34, 60, 16, PAPER) + bar(28, 64, 40, 16, PAPER)
    s += at(188, 102, g(blk, 'blk'))
    s += hand(262, 176, 'hd')
    css = (kf('blk', [('0,18', move(-152, -10)), ('62,92', move(116, -10)), (100, move(-152, -10))])
           + kf('hd', [(0, move(-152, -10)), (18, move(-152, -10)), (62, move(116, -10)), (68, move(116, -10)),
                       ('80,92', move(130, 30)), (100, move(-152, -10))])
           + show('full', 64))
    return s, css


@level('A3')
def a3(bg, main, hi):
    s = ''
    # 兩個大鍵：中 → 英
    s += rect(48, 34, 156, 140, 22) + text(126, 135, '中', 92)
    s += rect(276, 34, 156, 140, 22) + text(354, 135, '英', 92)
    on = rect(48, 34, 156, 140, 22, main) + text(126, 135, '中', 92, PAPER)
    s += at(228, 0, g(on.replace('中', '英'), 'eng'))
    s += g(on, 'chn', extra='opacity="0"')
    s += path('M218 92H260M248 78L262 92L248 106', main, 9)
    s += key(140, 208, 200, 'Shift', 'k', 62, 36)
    css = (press('k', 30, 40)
           + kf('chn', [('0,34', 'opacity:1'), ('38,92', 'opacity:0'), (96, 'opacity:1'), (100, 'opacity:1')], 'linear')
           + kf('eng', [('0,34', 'opacity:0'), ('38,92', 'opacity:1'), ('96,100', 'opacity:0')], 'linear'))
    return s, css


@level('A4')
def a4(bg, main, hi):
    s = rect(30, 24, 420, 166, 18)
    s += bar(62, 58, 270, 20) + bar(62, 146, 210, 20) + bar(62, 102, 80, 22)
    s += rect(160, 92, 170, 42, 8, 'none', main, 5, 'stroke-dasharray="12 10"')
    s += g(rect(160, 92, 170, 42, 8, main, None) + bar(178, 104, 134, 18, PAPER), 'word')
    # 往回轉的大箭頭
    s += g(path('M416 150C440 90 408 50 352 74', main, 11) + path('M354 46L346 78L380 86', main, 11), 'arr')
    s += key(108, 214, 120, 'Ctrl', 'k1') + plus(252, 242) + key(276, 214, 76, 'Z', 'k2', fill=main, color=PAPER)
    css = (kf('word', [('0,10', 'opacity:1;' + move(0)), ('20,46', 'opacity:0;' + move(0)),
                       (47, 'opacity:0;' + move(150, -34)), ('66,100', 'opacity:1;' + move(0))])
           + press('k1', 36, 58) + press('k2', 44, 54)
           + kf('arr', [('0,40', 'opacity:.25;transform:rotate(40deg)'), ('62,90', 'opacity:1;transform:rotate(0)'),
                        (100, 'opacity:.25;transform:rotate(40deg)')], origin='30% 70%'))
    return s, css


def sheet(main):
    """一張有內容的紙（B1 用），左上角在 0,0"""
    return (doc(0, 0, 150, 180, 36) + rect(24, 46, 102, 52, 8, main, None)
            + bar(24, 120, 102, 16) + bar(24, 148, 70, 16))


@level('B1')
def b1(bg, main, hi):
    s = at(48, 26, sheet(main))
    s += at(282, 26, g(sheet(main), 'copy'))
    s += path('M212 116H266M248 96L268 116L248 136', main, 10)
    for x, ch, c in ((54, 'C', 'kc'), (288, 'V', 'kv')):
        s += key(x, 230, 68, 'Ctrl', c, 40, 24) + plus(x + 82, 250) + key(x + 96, 230, 46, ch, c, 40, 26, main, PAPER)
    css = (press('kc', 16, 26) + press('kv', 44, 54)
           + kf('copy', [('0,44', 'opacity:0;' + move(-234)), (47, 'opacity:1;' + move(-234)),
                         ('68,92', 'opacity:1;' + move(0)), (96, 'opacity:0;' + move(0)), (100, 'opacity:0;' + move(-234))]))
    return s, css


@level('B2')
def b2(bg, main, hi):
    s = rect(30, 20, 420, 88, 16) + rect(30, 192, 420, 88, 16)
    s += bar(56, 54, 90, 20) + bar(322, 54, 100, 20)
    s += rect(170, 42, 130, 44, 8, 'none', main, 6, 'stroke-dasharray="12 10"')
    s += bar(56, 226, 140, 20)
    s += rect(220, 214, 130, 44, 8, 'none', BAR, 6, 'stroke-dasharray="12 10"')
    s += path('M104 122V176M80 154L104 178L128 154', main, 11)
    # 剪刀夾著剪下的字往下搬
    chip = rect(0, 0, 130, 44, 8, main) + bar(20, 15, 90, 14, PAPER)
    ring = lambda y: '<circle cx="42" cy="%s" r="20" fill="%s" stroke="%s" stroke-width="11"/>' % (y, PAPER, main)
    b_up = path('M-50 21L20 -12', INK, 12) + ring(-27)
    b_dn = path('M-50 -21L20 12', INK, 12) + ring(27)
    sc = g(b_up, 'bu') + g(b_dn, 'bd') + '<circle r="7" fill="%s"/>' % PAPER
    s += at(195, 128, g(chip + at(172, 22, sc), 'chip'))
    snip = lambda n, d: kf(n, [('0,8', 'transform:rotate(%ddeg)' % d), (15, 'transform:rotate(%ddeg)' % -d), (22, 'transform:rotate(%ddeg)' % d),
                              ('30,100', 'transform:rotate(0)')], extra='transform-box:view-box;transform-origin:0 0;')
    css = (snip('bu', 14) + snip('bd', -14)
           + kf('chip', [('0,32', 'opacity:1;' + move(-25, -86)), ('64,90', 'opacity:1;' + move(25, 86)), (95, 'opacity:0;' + move(25, 86)),
                         (96, 'opacity:0;' + move(-25, -86)), (100, 'opacity:1;' + move(-25, -86))]))
    return s, css


@level('B3')
def b3(bg, main, hi):
    s = rect(24, 44, 180, 212, 16) + rect(276, 44, 180, 212, 16)
    rows = [(78, 128, 30, '#D6336C'), (126, 98, 22, '#2F6FD6'), (168, 132, 40, '#E07B00'), (222, 88, 18, '#7B45C4')]
    for y, w, h, c in rows:
        s += rect(48, y - h / 2.0, w, h, 6, c, None)
    s += path('M214 150H264M246 130L266 150L246 170', main, 10)
    plain = [(90, 132), (130, 108), (170, 132), (210, 84)]
    for i, ((y, w), (y0, w0, h0, c)) in enumerate(zip(plain, rows)):
        s += at(300, y - 9, g(bar(0, 0, w, 18, INK) + g(rect(0, -(h0 - 18) / 2.0, w, h0, 6, c, None), 'tint%d' % i, extra='opacity="0"'), 'fly%d' % i))
    css = ''
    for i, ((y, w), (y0, w0, h0, c)) in enumerate(zip(plain, rows)):
        a = 14 + i * 4
        css += kf('fly%d' % i, [('0,%s' % a, 'opacity:0;' + move(-252, y0 - y)), (a + 3, 'opacity:1;' + move(-252, y0 - y)),
                                ('%s,92' % (a + 34), 'opacity:1;' + move(0)), (96, 'opacity:0;' + move(0)),
                                (100, 'opacity:0;' + move(-252, y0 - y))])
        css += kf('tint%d' % i, [('0,%s' % (a + 18), 'opacity:1'), ('%s,100' % (a + 30), 'opacity:0')], 'linear')
    return s, css


def link_icon(x, y, c):
    return at(x, y, g(path('M-4 -12H-12A12 12 0 0 0 -12 12H-4M4 -12H12A12 12 0 0 1 12 12H4M-9 0H9', c, 7), tf='rotate(-35)'))


@level('B4')
def b4(bg, main, hi):
    s = rect(26, 24, 428, 130, 16)
    s += '<circle cx="56" cy="48" r="8" fill="%s"/><circle cx="82" cy="48" r="8" fill="%s"/>' % (BAR, BAR)
    # 反白的網址列
    s += rect(48, 62, 384, 56, 28, PAPER)
    s += g(rect(60, 70, 312, 40, 8, main, None), 'sel') + link_icon(88, 90, PAPER) + bar(116, 82, 232, 16, PAPER)
    s += rect(96, 204, 288, 70, 14, PAPER, main, 8)
    chip = rect(0, 0, 232, 44, 8, main) + link_icon(30, 22, PAPER) + bar(58, 14, 150, 16, PAPER)
    s += at(124, 217, g(chip, 'chip'))
    s += path('M420 140Q456 196 410 230', main, 9) + path('M434 220L408 232L406 204', main, 9)
    css = (kf('sel', [('0,6', 'transform:scaleX(0)'), ('22,92', 'transform:scaleX(1)'), (100, 'transform:scaleX(0)')], origin='left')
           + kf('chip', [('0,34', 'opacity:0;' + move(-64, -147)), (37, 'opacity:1;' + move(-64, -147)),
                         ('66,92', 'opacity:1;' + move(0)), ('96,100', 'opacity:0;' + move(0))]))
    return s, css


@level('C1')
def c1(bg, main, hi):
    arrow = path('M-30 0H30V58H62L0 120L-62 58H-30Z', fill=main, sw=7)
    s = folder(120, 138, 240, 140, main, hi, 'fd')
    s += at(240, 22, g(arrow, 'arr'))
    s += rect(120, 182, 240, 96, 14, hi, extra='class="fd"') + bar(208, 222, 64, 16, PAPER)
    css = (kf('arr', [(0, 'opacity:0;' + move(0, -22)), (10, 'opacity:1;' + move(0, -18)), (32, 'opacity:1;' + move(0, -10)),
                      ('56', 'opacity:1;' + move(0, 80)), (57, 'opacity:0;' + move(0, 80)), (64, 'opacity:0;' + move(0, -22)),
                      (76, 'opacity:1;' + move(0, 0)), ('92', 'opacity:1;' + move(0, 0)), (100, 'opacity:0;' + move(0, -22))], 'ease-in')
           + kf('fd', [('0,54', move(0, 0)), (60, move(0, 9)), (68, move(0, -5)), ('76,100', move(0, 0))]))
    return s, css


@level('C2')
def c2(bg, main, hi):
    def field(y):
        ic = doc(48, y + 18, 46, 60, 16)
        return rect(24, y, 432, 96, 18) + ic + rect(312, y + 14, 130, 68, 10, YEL) + text(377, y + 64, '.txt', 50)
    s = field(20) + field(184)
    s += bar(118, 56, 150, 24)
    s += g(path('M108 68H278', INK, 8), 'strike')
    s += path('M200 130V166M176 148L200 172L224 148', main, 11)
    s += '<clipPath id="c">%s</clipPath>' % rect(110, 200, 190, 66, 0, '#000', None, extra='class="type"')
    s += g(rect(112, 210, 166, 44, 8, main, None) + bar(130, 224, 56, 16, PAPER) + bar(200, 224, 60, 16, PAPER), extra='clip-path="url(#c)"')
    s += at(292, 204, g(path('M0 0V56', sw=8), 'caret'))
    css = (kf('strike', [('0,8', 'transform:scaleX(0)'), ('24,93', 'transform:scaleX(1)'), ('96,100', 'transform:scaleX(0)')], origin='left')
           + kf('type', [('0,30', 'transform:scaleX(0)'), ('70,93', 'transform:scaleX(1)'), ('96,100', 'transform:scaleX(0)')], 'linear', 'left')
           + kf('caret', [('0,30', move(-178)), ('70,93', move(0)), ('96,100', move(-178))], 'linear'))
    return s, css


@level('C4')
def c4(bg, main, hi):
    s = ''
    icons = [
        ('.jpg', '<circle cx="-18" cy="-13" r="9" fill="%s"/>' % PAPER + path('M-32 20L-8 -4L6 10L16 1L34 20Z', PAPER, 6, PAPER)),
        ('.mp3', path('M-8 14V-18L24 -26V6', PAPER, 7) + '<circle cx="-18" cy="15" r="11" fill="%s"/><circle cx="14" cy="8" r="11" fill="%s"/>' % (PAPER, PAPER)),
        ('.txt', path('M-26 -18H26M-26 0H26M-26 18H8', PAPER, 9)),
    ]
    for i, (ext, ic) in enumerate(icons):
        cx = 88 + i * 152
        s += rect(cx - 64, 178, 128, 96, 14, main) + at(cx, 228, ic)
        f = doc(-56, 0, 112, 122, 26) + text(0, 88, ext, 36)
        s += at(cx, 30, g(f, 'f%d' % i))
    css = ''
    for i, dx in enumerate((152, 152, -304)):  # 起點欄位位移
        a = 14 + i * 14
        css += kf('f%d' % i, [('0,%s' % a, 'opacity:1;' + move(dx, -8)), (a + 9, 'opacity:1;' + move(dx / 2.0, -22 + i * 3)),
                              ('%s,90' % (a + 18), 'opacity:1;' + move(0)), (95, 'opacity:0;' + move(0)),
                              (96, 'opacity:0;' + move(dx, -8)), (100, 'opacity:1;' + move(dx, -8))])
    return s, css


def picture(w, h, main, hi):
    return (rect(0, 0, w, h, 14, hi) + '<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (w * .73, h * .27, h * .12, PAPER)
            + path('M%s %sL%s %sL%s %sL%s %sL%s %sZ' % (w * .08, h * .86, w * .36, h * .42, w * .55, h * .68,
                                                       w * .7, h * .54, w * .92, h * .86), main, 5, main))


@level('D1')
def d1(bg, main, hi):
    s = at(24, 22, picture(184, 132, main, hi))
    s += folder(336, 174, 120, 104, main, hi, 'fd')
    # 滑鼠，右鍵亮起
    body = 'M0 40Q0 0 38 0Q76 0 76 40V64Q76 102 38 102Q0 102 0 64Z'
    mouse = path(body, fill=PAPER)
    mouse += g(path('M38 0Q76 0 76 40V46H38Z', fill=main), 'rb')
    mouse += path('M0 46H76M38 0V46')
    s += at(40, 176, mouse)
    # 右鍵選單
    menu = rect(0, 0, 164, 124, 12) + bar(20, 20, 100, 14) + rect(10, 44, 144, 40, 8, main, None) + bar(56, 56, 82, 16, PAPER)
    menu += path('M32 52V74M22 65L32 76L42 65', PAPER, 6) + bar(20, 96, 82, 14)
    s += at(142, 104, g(menu, 'menu'))
    s += ripple(124, 90, INK, 'rp')
    s += path('M262 66Q384 54 396 138', main, 10) + path('M376 120L396 142L416 120', main, 10)
    s += at(352, 204, g(g(picture(184, 132, main, hi), tf='scale(.48)'), 'fly', extra='opacity="0"'))
    s += cursor(124, 90, 'cur')
    css = (pop('rp', 12) + show('rb', 10, 52) + show('menu', 17, 52)
           + kf('cur', [('0,24', move(0)), ('36,52', move(100, 46)), ('66,92', move(0)), (100, move(0))])
           + kf('fly', [('0,50', 'opacity:0;' + move(-328, -182, 2.083)), (53, 'opacity:1;' + move(-328, -182, 2.083)),
                        (76, 'opacity:1;' + move(0, 0, 1)), ('84,100', 'opacity:0;' + move(0, 36, .8))])
           + kf('fd', [('0,76', move(0)), (82, move(0, 8)), ('88,100', move(0))]))
    return s, css


def tab_shape(x, w, fill):
    return path('M%s 92V52Q%s 36 %s 36H%s Q%s 36 %s 52V92Z' % (x, x, x + 16, x + w - 16, x + w, x + w), fill=fill)


@level('D2')
def d2(bg, main, hi):
    # 搜尋框
    s = rect(40, 16, 400, 56, 28)
    s += '<circle cx="78" cy="42" r="11" fill="none" stroke="%s" stroke-width="6"/>' % main + path('M86 50L96 59', main, 7)
    s += g(bar(112, 35, 170, 18, INK), 'typed')
    # 搜尋結果
    pics = ''.join(at(x, 90, picture(124, 90, main, hi)) for x in (28, 178, 328))
    s += g(pics, 'pics')
    s += rect(170, 82, 140, 106, 18, 'none', main, 8, 'class="pick"')
    s += folder(316, 200, 130, 86, main, hi, 'fd')
    s += path('M232 196Q236 252 296 250', main, 11) + path('M274 228L300 250L272 270', main, 11)
    s += at(354, 228, g(g(picture(124, 90, main, hi), tf='scale(.44)'), 'fly', extra='opacity="0"'))
    s += ripple(246, 136, INK, 'rp')
    s += cursor(246, 136, 'cur')
    css = (kf('typed', [('0,4', 'transform:scaleX(0)'), ('24,94', 'transform:scaleX(1)'), ('98,100', 'transform:scaleX(0)')], 'steps(6,end)', 'left')
           + kf('pics', [('0,24', 'opacity:0'), ('32,94', 'opacity:1'), ('98,100', 'opacity:0')], 'linear')
           + kf('cur', [('0,30', move(140, -76)), ('46,92', move(0)), (100, move(140, -76))])
           + pop('rp', 48) + show('pick', 49)
           + kf('fly', [('0,58', 'opacity:0;' + move(-176, -138, 2.273)), (61, 'opacity:1;' + move(-176, -138, 2.273)),
                        (80, 'opacity:1;' + move(0, 0, 1)), ('88,100', 'opacity:0;' + move(0, 30, .8))])
           + kf('fd', [('0,80', move(0)), (85, move(0, 8)), ('90,100', move(0))]))
    return s, css


@level('E1')
def e1(bg, main, hi):
    def tab(x, fill):
        return path('M%s 124V88Q%s 70 %s 70H%s Q%s 70 %s 88V124Z' % (x, x, x + 18, x + 182, x + 200, x + 200), fill=fill)
    def ic_pic(x):
        return rect(x, 80, 56, 36, 6, hi, INK, 4) + path('M%s 111L%s 93L%s 111Z' % (x + 8, x + 24, x + 40), INK, 3, INK)
    def ic_txt(x):
        return path('M%s 86h52M%s 98h52M%s 110h32' % (x, x, x), INK, 6)
    body = rect(24, 122, 432, 158, 16)
    seam = lambda x: rect(x + 3, 118, 194, 10, 0, PAPER, None)
    two = body + tab(34, hi) + ic_txt(108) + tab(246, PAPER) + ic_pic(318) + seam(246)
    one = body + tab(246, hi) + ic_pic(318) + tab(34, PAPER) + ic_txt(108) + seam(34)
    s = two + at(140, 142, picture(200, 118, main, hi))
    lines = ''.join(bar(64, y, w, 22) for y, w in ((148, 280), (192, 350), (236, 210)))
    s += g(one + lines, 'p1', extra='opacity="0"')
    s += path('M150 52Q240 2 330 52', main, 10) + path('M142 22L146 54L178 52M338 22L334 54L302 52', main, 10)
    s += ripple(366, 100, INK, 'r2') + ripple(154, 100, INK, 'r1')
    s += cursor(366, 100, 'cur')
    css = (kf('p1', [('0,34', 'opacity:1'), ('35,84', 'opacity:0'), ('85,100', 'opacity:1')], 'linear')
           + kf('cur', [('0,10', move(-212)), ('30,62', move(0)), ('80,92', move(-212)), (100, move(-212))])
           + pop('r2', 33) + pop('r1', 82))
    return s, css


@level('E2')
def e2(bg, main, hi):
    def tab(x, w, fill, extra=''):
        return path('M%s 134V98Q%s 80 %s 80H%s Q%s 80 %s 98V134Z' % (x, x, x + 18, x + w - 18, x + w, x + w), fill=fill, extra=extra)
    s = rect(24, 132, 432, 66, 14) + bar(56, 158, 250, 16)
    s += tab(40, 180, PAPER) + bar(68, 100, 112, 16, INK) + rect(43, 128, 174, 10, 0, PAPER, None)
    s += path('M238 132V98Q238 80 256 80H400Q418 80 418 98V132', main, 6, extra='stroke-dasharray="8 14"')
    # 彈回來的分頁
    back = (path('M0 54V18Q0 0 18 0H162Q180 0 180 18V54Z', fill=main) + bar(34, 19, 112, 16, PAPER))
    s += at(238, 14, g(g(back, tf='rotate(-7 90 27)'), 'tab'))
    s += path('M276 78L270 100M328 76V102M380 68L388 90', main, 8, extra='class="ln"')
    s += path('M38 56C50 18 140 8 208 36', main, 11) + path('M180 46L212 39L202 8', main, 11)
    s += key(38, 214, 118, 'Ctrl', 'k1') + key(176, 214, 148, 'Shift', 'k2') + key(344, 214, 98, 'T', 'k3', fill=main, color=PAPER)
    css = (press('k1', 26, 54) + press('k2', 32, 54) + press('k3', 42, 52)
           + kf('tab', [('0,12', 'opacity:1;' + move(0, 66)), (18, 'opacity:0;' + move(0, 90)), ('44', 'opacity:0;' + move(0, 80)),
                        (54, 'opacity:1;' + move(0, 4)), (62, 'opacity:1;' + move(0, 74)), (68, 'opacity:1;' + move(0, 58)),
                        ('74,100', 'opacity:1;' + move(0, 66))])
           + show('ln', 48, 58))
    return s, css


@level('E3')
def e3(bg, main, hi):
    # 後面的網頁（變暗）
    s = rect(22, 20, 436, 260, 16) + bar(48, 46, 200, 16) + bar(48, 248, 300, 14)
    s += rect(25, 23, 430, 254, 13, INK, None, extra='opacity=".32"')
    pp = rect(80, 66, 300, 190, 18) + rect(120, 100, 180, 62, 10, hi, None) + bar(138, 122, 144, 18, PAPER)
    pp += rect(130, 188, 200, 44, 22, BAR, None)
    pp += '<circle cx="380" cy="66" r="40" fill="%s" stroke="%s" stroke-width="7"/>' % (main, PAPER)
    pp += path('M364 50L396 82M396 50L364 82', PAPER, 11)
    s += g(pp, 'pp')
    s += ripple(386, 78, INK, 'rp')
    s += cursor(390, 82, 'cur')
    css = (kf('cur', [('0,10', move(-190, 110)), ('42,58', move(0)), ('80,92', move(-30, 60)), (100, move(-190, 110))])
           + pop('rp', 46)
           + kf('pp', [('0,48', 'opacity:1;transform:scale(1)'), ('58,88', 'opacity:0;transform:scale(.15)'),
                       (89, 'opacity:0;transform:scale(1)'), ('97,100', 'opacity:1;transform:scale(1)')], 'ease-in', '87% 13%'))
    return s, css


@level('E4')
def e4(bg, main, hi):
    s = rect(30, 20, 420, 180, 18)
    s += at(240, 110, g(text(0, 52, '字', 148), 'zi'))
    # 四個往外的箭頭
    arrows = ''.join(path(d, main, 9) for d in (
        'M102 66L68 44M68 66V44H90', 'M378 66L412 44M390 44H412V66',
        'M102 154L68 176M68 154V176H90', 'M378 154L412 176M390 176H412V154'))
    s += g(arrows, 'arr')
    s += key(104, 220, 140, 'Ctrl', 'k0') + plus(276, 248) + key(308, 220, 84, '+', 'kp', size=44, fill=main, color=PAPER)
    css = (press('kp', 16, 30) + press('k0', 12, 34)
           + kf('zi', [('0,18', 'transform:scale(.45)'), ('44,86', 'transform:scale(1)'), ('97,100', 'transform:scale(.45)')], origin='center')
           + kf('arr', [('0,20', 'opacity:0'), ('40,86', 'opacity:1'), ('94,100', 'opacity:0')]))
    return s, css


@level('E5')
def e5(bg, main, hi):
    s = rect(26, 26, 428, 248, 18)
    hits = [(176, 56), (58, 148), (242, 224)]
    grey = [(58, 58, 100), (58, 104, 150), (222, 104, 80), (162, 150, 120), (58, 194, 180), (252, 194, 110),
            (58, 226, 166), (352, 226, 66)]
    s += ''.join(bar(x, y, w, 16) for x, y, w in grey)
    for i, (x, y) in enumerate(hits):
        s += g(rect(x - 6, y - 10, 92, 36, 8, YEL, INK, 4), 'h%d' % i) + bar(x + 8, y, 64, 16, INK)
    lens = '<circle cx="0" cy="0" r="56" fill="%s" fill-opacity=".22" stroke="%s" stroke-width="14"/>' % (hi, main)
    lens += path('M42 42L76 76', main, 22)
    s += at(354, 100, g(lens, 'lens'))
    css = ''
    for i, a in enumerate((18, 38, 58)):
        css += show('h%d' % i, a)
    css += kf('lens', [('0,8', move(0)), ('22,28', move(-132, -30)), ('42,48', move(-250, 56)),
                       ('62,68', move(-66, 130)), ('84,100', move(0))])
    return s, css


@level('F3')
def f3(bg, main, hi):
    s = rect(26, 20, 428, 260, 16) + path('M26 84H454', sw=6)
    s += rect(118, 36, 312, 32, 16, bg, None) + bar(138, 46, 150, 12)

    def reload_(c, w):
        return path('M14 -11A18 18 0 1 0 18 4', c, w) + path('M18 -23L15 -9L1 -12', c, w)

    s += at(70, 52, g(reload_(main, 7), 'btn'))
    dots = ''.join('<circle cx="0" cy="-42" r="12" fill="%s" opacity="%.2f" transform="rotate(%d)"/>'
                   % (INK, .15 + .85 * i / 7.0, i * 45) for i in range(8))
    s += g(at(128, 134, g(g(dots, 'spin'), tf='scale(.8)')), 'stuck')
    s += path('M214 134H264M244 112L268 134L244 156', main, 11)
    okmark = '<circle cx="352" cy="134" r="46" fill="#1C6B42"/>' + path('M329 135L346 152L377 119', PAPER, 14)
    s += g(okmark, 'ok')
    s += key(182, 212, 116, 'F5', 'k', 50, 36, hi)
    s += ripple(70, 52, INK, 'rp')
    origin = 'transform-box:view-box;transform-origin:0 0;'
    css = (press('k', 34, 46) + pop('rp', 36)
           + kf('spin', [('0', 'transform:rotate(0)'), ('100', 'transform:rotate(1080deg)')], 'steps(24,end)', extra=origin)
           + kf('btn', [('0,36', 'transform:rotate(0)'), ('60,100', 'transform:rotate(360deg)')], extra=origin)
           + kf('stuck', [('0,56', 'opacity:1'), ('64,92', 'opacity:.18'), ('97,100', 'opacity:1')], 'linear')
           + kf('ok', [('0,56', 'opacity:.12;transform:scale(.8)'), ('64', 'opacity:1;transform:scale(1.08)'),
                       ('70,92', 'opacity:1;transform:scale(1)'), ('97,100', 'opacity:.12;transform:scale(.8)')], origin='center'))
    return s, css


# ---------- 輸出 ----------
def svg(body, bg, css=''):
    style = ''
    if css:
        style = '<style>\n%s@media (prefers-reduced-motion:reduce){*{animation:none!important}}\n</style>\n' % css
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="480" height="300">\n%s'
            '<rect width="480" height="300" fill="%s"/>\n%s\n</svg>\n' % (style, bg, body))


def main():
    for code, fn in sorted(LEVELS.items()):
        bg, mc, hi = CAT[code[0]]
        body, css = fn(bg, mc, hi)
        for name, text_ in (('%s.svg' % code, svg(body, bg)), ('%s.anim.svg' % code, svg(body, bg, css))):
            io.open(os.path.join(HERE, name), 'w', encoding='utf-8', newline='\n').write(text_)
    print('完成：%d 關，%d 個檔' % (len(LEVELS), len(LEVELS) * 2))


if __name__ == '__main__':
    main()
