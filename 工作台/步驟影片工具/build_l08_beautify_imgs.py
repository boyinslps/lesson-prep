# -*- coding: utf-8 -*-
# 四上 L08 美化技巧步驟圖：自己畫 Canva 編輯器示意畫面（頂端列、左邊面板、工具列、頁面）＋紅圈＋下方字卡。
# 輸出：assets/步圖/{組名}_{01..}.jpg，並更新 index.json（和其他步驟圖同格式）。
# 步驟文字依 Canva 官方說明（顏色色塊、漸層、相框、透明度、元素搜尋）。
# made by 資訊老師黃博胤
import json, os, sys, math
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'materials', '四年級上學期', 'L08_Canva導覽手冊', 'assets', '步圖')
FB = r'C:\Windows\Fonts\msjhbd.ttc'
FR = r'C:\Windows\Fonts\msjh.ttc'
W, H = 1280, 720
BG = (233, 236, 243)
INK = (40, 44, 60)


def F(sz, b=True):
    return ImageFont.truetype(FB if b else FR, sz, index=0)


def grad_rect(im, box, c1, c2, horiz=True):
    x0, y0, x1, y1 = box
    d = ImageDraw.Draw(im)
    n = (x1 - x0) if horiz else (y1 - y0)
    for i in range(n):
        t = i / max(1, n - 1)
        c = tuple(int(c1[k] + (c2[k] - c1[k]) * t) for k in range(3))
        if horiz:
            d.line([(x0 + i, y0), (x0 + i, y1)], fill=c)
        else:
            d.line([(x0, y0 + i), (x1, y0 + i)], fill=c)


def rr(d, box, r, fill=None, outline=None, w=1):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=w)


# ---------------- 畫面零件 ----------------
def header(im):
    grad_rect(im, (0, 0, W, 46), (20, 184, 200), (124, 58, 237))
    d = ImageDraw.Draw(im)
    for x, t in [(78, '檔案'), (130, '調整尺寸'), (205, '編輯')]:
        d.text((x, 23), t, font=F(14), fill='white', anchor='lm')
    d.text((900, 23), '40108 我的台南手冊', font=F(14, False), fill='white', anchor='lm')
    rr(d, (1090, 8, 1150, 38), 9, fill=(255, 255, 255, ), outline=None)
    d.text((1120, 23), '分享', font=F(14), fill=INK, anchor='mm')
    rr(d, (1160, 6, 1250, 40), 9, fill=(240, 236, 250))
    d.text((1205, 23), '指派', font=F(14), fill=INK, anchor='mm')


SIDE = ['範本', '元素', '文字', '品牌', '上傳', '工具', '專案', '應用程式']


def sidebar(im, active):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 46, 76, H], fill=(250, 250, 253))
    d.line([(76, 46), (76, H)], fill=(215, 219, 232), width=2)
    for i, t in enumerate(SIDE):
        cy = 90 + i * 70
        if t == active:
            rr(d, (14, cy - 24, 62, cy + 14), 12, fill=(230, 224, 252))
        col = (91, 64, 220) if t == active else (70, 74, 90)
        d.rounded_rectangle((26, cy - 16, 50, cy + 4), 5, outline=col, width=3)
        d.text((38, cy + 24), t, font=F(12), fill=col, anchor='mm')


def panel_base(im, title=None):
    d = ImageDraw.Draw(im)
    d.rectangle([76, 46, 372, H], fill=(255, 255, 255))
    d.rectangle([372, 46, 374, H], fill=(225, 228, 238))
    if title:
        d.text((104, 82), '←  ' + title, font=F(17), fill=INK, anchor='lm')
    return d


def search_box(d, y, text):
    rr(d, (96, y, 352, y + 44), 22, fill=(246, 247, 251), outline=(210, 214, 226), w=2)
    d.ellipse((112, y + 13, 128, y + 29), outline=(90, 94, 110), width=2)
    d.text((140, y + 22), text, font=F(15, False), fill=INK if text else (140, 144, 160), anchor='lm')


COLORS = [(239, 68, 68), (249, 115, 22), (250, 204, 21), (34, 197, 94), (20, 184, 166), (59, 130, 246), (139, 92, 246), (236, 72, 153),
          (30, 41, 59), (100, 116, 139), (203, 213, 225), (255, 247, 237)]


def color_panel(im, pick=None, scroll_grad=False, plus_ring=False):
    """左邊「顏色」面板。回傳 {名稱: (cx,cy)} 方便畫紅圈"""
    d = panel_base(im, '顏色')
    search_box(d, 108, '嘗試「藍色」或「#00c4cc」')
    pos = {}
    if not scroll_grad:
        d.text((96, 186), '文件顏色', font=F(15), fill=INK, anchor='lm')
        rr(d, (96, 206, 140, 250), 22, outline=(180, 184, 200), w=2)
        d.text((118, 228), '＋', font=F(26), fill=INK, anchor='mm')
        pos['plus'] = (118, 228)
        x = 154
        for c in [(203, 213, 225), (30, 41, 59)]:
            d.ellipse((x, 206, x + 44, 250), fill=c)
            x += 54
        d.text((96, 290), '預設顏色', font=F(15), fill=INK, anchor='lm')
        for i, c in enumerate(COLORS):
            cx, cy = 118 + (i % 5) * 54, 332 + (i // 5) * 54
            d.ellipse((cx - 22, cy - 22, cx + 22, cy + 22), fill=c, outline=(255, 255, 255))
            pos['c%d' % i] = (cx, cy)
        d.text((96, 500), '漸層', font=F(15), fill=INK, anchor='lm')
        d.text((340, 500), '查看全部', font=F(12, False), fill=(110, 114, 130), anchor='rm')
        grad_rect(im, (96, 522, 176, 590), (250, 204, 21), (239, 68, 68), False)
        d.rectangle([96, 522, 176, 590], outline=(220, 224, 234))
        pos['gradhint'] = (136, 556)
    else:
        d.text((96, 186), '漸層', font=F(17), fill=INK, anchor='lm')
        gs = [((250, 204, 21), (239, 68, 68)), ((34, 211, 238), (124, 58, 237)), ((74, 222, 128), (20, 184, 166)),
              ((251, 146, 60), (236, 72, 153)), ((147, 197, 253), (196, 181, 253)), ((253, 224, 71), (74, 222, 128))]
        for i, (a, b) in enumerate(gs):
            cx0, cy0 = 96 + (i % 3) * 86, 214 + (i // 3) * 96
            grad_rect(im, (cx0, cy0, cx0 + 76, cy0 + 84), a, b, False)
            d.rectangle([cx0, cy0, cx0 + 76, cy0 + 84], outline=(220, 224, 234))
            pos['g%d' % i] = (cx0 + 38, cy0 + 42)
        d.text((96, 430), '自訂漸層：「＋ 新增顏色」→「漸層」分頁', font=F(13, False), fill=(110, 114, 130), anchor='lm')
    return pos


def toolbar(im, items, x0=430, y0=58):
    """items: list of (kind,label)；回傳每個項目的中心座標 dict"""
    d = ImageDraw.Draw(im)
    widths = []
    for k, t in items:
        widths.append({'sw': 40, 'tr': 40, 'txt': len(t) * 15 + 22, 'sep': 14, 'ico': 40, 'multi': 100}.get(k, 44))
    total = sum(widths) + 24
    rr(d, (x0, y0, x0 + total, y0 + 48), 16, fill=(255, 255, 255), outline=(226, 229, 238), w=2)
    pos = {}
    x = x0 + 12
    for (k, t), w in zip(items, widths):
        cx, cy = x + w // 2, y0 + 24
        if k == 'sw':
            d.ellipse((cx - 13, cy - 13, cx + 13, cy + 13), fill=t, outline=(190, 194, 210), width=2)
            pos['sw'] = (cx, cy)
        elif k == 'multi':
            for j, c in enumerate(t):
                d.ellipse((x + 6 + j * 30, cy - 13, x + 32 + j * 30, cy + 13), fill=c, outline=(190, 194, 210), width=2)
                pos['sw%d' % j] = (x + 19 + j * 30, cy)
        elif k == 'tr':
            for a in range(4):
                for b in range(4):
                    d.rectangle([cx - 12 + a * 6, cy - 12 + b * 6, cx - 7 + a * 6, cy - 7 + b * 6], fill=(150, 154, 170) if (a + b) % 2 == 0 else (225, 228, 238))
            pos['透明度'] = (cx, cy)
        elif k == 'txt':
            d.text((cx, cy), t, font=F(15), fill=INK, anchor='mm')
            pos[t] = (cx, cy)
        elif k == 'sep':
            d.line([(cx, cy - 14), (cx, cy + 14)], fill=(220, 224, 234), width=2)
        elif k == 'ico':
            d.rounded_rectangle((cx - 12, cy - 12, cx + 12, cy + 12), 4, outline=(90, 94, 110), width=3)
            d.line([(cx - 7, cy - 4), (cx + 7, cy - 4)], fill=(90, 94, 110), width=2)
            d.line([(cx - 7, cy + 3), (cx + 7, cy + 3)], fill=(90, 94, 110), width=4)
            pos['ico%d' % sum(1 for q in pos if q.startswith('ico'))] = (cx, cy)
        x += w
    return pos


def flower(d, cx, cy, r, petal, center=(250, 204, 21)):
    for k in range(6):
        a = k * math.pi / 3
        px, py = cx + r * 0.62 * math.cos(a), cy + r * 0.62 * math.sin(a)
        d.ellipse((px - r * 0.42, py - r * 0.42, px + r * 0.42, py + r * 0.42), fill=petal)
    d.ellipse((cx - r * 0.3, cy - r * 0.3, cx + r * 0.3, cy + r * 0.3), fill=center)


def thumb(im, box):
    photo(im, box)
    ImageDraw.Draw(im).rectangle(box, outline=(170, 175, 195), width=2)


def photo(im, box, circle=False):
    x0, y0, x1, y1 = box
    tmp = Image.new('RGB', (x1 - x0, y1 - y0))
    grad_rect(tmp, (0, 0, x1 - x0, y1 - y0), (125, 211, 252), (254, 240, 200), False)
    t = ImageDraw.Draw(tmp)
    w, h = tmp.size
    t.ellipse((w * 0.62, h * 0.14, w * 0.62 + w * 0.2, h * 0.14 + w * 0.2), fill=(253, 224, 71))
    t.polygon([(0, h), (0, h * 0.62), (w * 0.3, h * 0.45), (w * 0.55, h * 0.7), (w * 0.8, h * 0.5), (w, h * 0.66), (w, h)], fill=(74, 150, 100))
    t.rectangle([w * 0.18, h * 0.58, w * 0.42, h * 0.86], fill=(200, 90, 70))
    t.polygon([(w * 0.15, h * 0.58), (w * 0.3, h * 0.44), (w * 0.45, h * 0.58)], fill=(120, 50, 40))
    if circle:
        m = Image.new('L', tmp.size, 0)
        ImageDraw.Draw(m).ellipse((0, 0, w - 1, h - 1), fill=255)
        im.paste(tmp, (x0, y0), m)
    else:
        im.paste(tmp, (x0, y0))


PG = (940, 120, 1220, 610)      # 頁面（B5 直式比例）
CARD = (980, 210, 1180, 300)


def page(im, bg=(255, 255, 255)):
    d = ImageDraw.Draw(im)
    d.rectangle([374, 100, W, 640], fill=(235, 238, 245))
    d.rectangle([PG[0] + 5, PG[1] + 6, PG[2] + 5, PG[3] + 6], fill=(214, 218, 230))
    d.rectangle(PG, fill=bg, outline=(190, 195, 212), width=2)
    d.text((PG[0], PG[1] - 16), '第 3 頁', font=F(13), fill=(100, 104, 120), anchor='lm')
    return d


def sel(d, box, handles=True):
    x0, y0, x1, y1 = box
    d.rectangle(box, outline=(139, 92, 246), width=3)
    if handles:
        for x, y in [(x0, y0), (x1, y0), (x0, y1), (x1, y1)]:
            d.ellipse((x - 7, y - 7, x + 7, y + 7), fill='white', outline=(139, 92, 246), width=2)
        for x, y in [((x0 + x1) // 2, y0), ((x0 + x1) // 2, y1)]:
            d.rounded_rectangle((x - 9, y - 4, x + 9, y + 4), 3, fill='white', outline=(139, 92, 246))
        for x, y in [(x0, (y0 + y1) // 2), (x1, (y0 + y1) // 2)]:
            d.rounded_rectangle((x - 4, y - 9, x + 4, y + 9), 3, fill='white', outline=(139, 92, 246))


def card_text(d, box, t='赤崁樓', fill=INK):
    d.text(((box[0] + box[2]) // 2, (box[1] + box[3]) // 2), t, font=F(26), fill=fill, anchor='mm')


def canvas(active='元素'):
    im = Image.new('RGB', (W, H), (255, 255, 255))
    header(im)
    sidebar(im, active)
    return im


def circle_pos(c):
    return c


# ---------------- 場景 ----------------
TB_SHAPE = lambda col: [('sw', col), ('sep', ''), ('ico', ''), ('ico', ''), ('sep', ''), ('txt', '效果'), ('txt', '動畫'), ('txt', '位置'), ('tr', '')]


def s_recolor(step):
    im = canvas('元素')
    base = (203, 213, 225)
    new = COLORS[1]
    d = page(im)
    if step == 1:
        panel_base(im)
        ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        d = page(im)
        rr(d, CARD, 22, fill=base); card_text(d, CARD); sel(d, CARD)
        toolbar(im, TB_SHAPE(base))
        return im, [(1080, 255, 260, 110)]
    if step == 2:
        color_panel(im)
        d = page(im)
        rr(d, CARD, 22, fill=base); card_text(d, CARD); sel(d, CARD)
        p = toolbar(im, TB_SHAPE(base))
        return im, [(p['sw'][0], p['sw'][1], 40, 40)]
    if step == 3:
        pos = color_panel(im)
        d = page(im)
        rr(d, CARD, 22, fill=new); card_text(d, CARD, fill='white'); sel(d, CARD)
        toolbar(im, TB_SHAPE(new))
        cx, cy = pos['c1']
        return im, [(cx, cy, 50, 50)]
    if step == 4:
        pos = color_panel(im)
        d = page(im)
        rr(d, CARD, 22, fill=new); card_text(d, CARD, fill='white'); sel(d, CARD)
        toolbar(im, TB_SHAPE(new))
        cx, cy = pos['plus']
        return im, [(cx, cy, 50, 50)]


def s_gradient(step):
    im = canvas('元素')
    base = COLORS[5]
    d = page(im)
    if step == 1:
        rr(d, CARD, 22, fill=base); sel(d, CARD)
        p = toolbar(im, TB_SHAPE(base)); panel_base(im)
        ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        return im, [(p['sw'][0], p['sw'][1], 40, 40)]
    if step == 2:
        pos = color_panel(im)
        rr(d, CARD, 22, fill=base); sel(d, CARD)
        toolbar(im, TB_SHAPE(base))
        cx, cy = pos['gradhint']
        return im, [(216, 500, 150, 36)]
    if step == 3:
        pos = color_panel(im, scroll_grad=True)
        d = page(im)
        tmp = Image.new('RGB', (CARD[2] - CARD[0], CARD[3] - CARD[1]))
        grad_rect(tmp, (0, 0, tmp.width, tmp.height), (34, 211, 238), (124, 58, 237), False)
        m = Image.new('L', tmp.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, tmp.width - 1, tmp.height - 1), 22, fill=255)
        im.paste(tmp, (CARD[0], CARD[1]), m)
        d = ImageDraw.Draw(im); card_text(d, CARD, fill='white'); sel(d, CARD)
        toolbar(im, TB_SHAPE((34, 211, 238)))
        cx, cy = pos['g1']
        return im, [(cx, cy, 84, 92)]
    if step == 4:
        pos = color_panel(im)
        rr(d, CARD, 22, fill=base); sel(d, CARD)
        toolbar(im, TB_SHAPE(base))
        cx, cy = pos['plus']
        return im, [(cx, cy, 50, 50)]


def s_mask(step):
    im = canvas('元素')
    d = page(im)
    FR_BOX = (990, 200, 1170, 380)
    if step == 1:
        d = panel_base(im, None)
        d.text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        search_box(d, 108, '圓形相框')
        d.text((96, 186), '邊框', font=F(15), fill=INK, anchor='lm')
        for i in range(4):
            cx = 140 + i * 76
            d.ellipse((cx - 30, 220, cx + 30, 280), fill=(215, 219, 230), outline=(170, 174, 190), width=2)
        d.text((96, 330), '圖像', font=F(15), fill=INK, anchor='lm')
        return im, [(216, 129, 270, 52)]
    if step == 2:
        d = panel_base(im, None)
        d.text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        search_box(d, 108, '圓形相框')
        for i in range(4):
            cx = 140 + i * 76
            d.ellipse((cx - 30, 220, cx + 30, 280), fill=(215, 219, 230), outline=(170, 174, 190), width=2)
        d = page(im)
        d.ellipse(FR_BOX, fill=(215, 219, 230)); sel(d, FR_BOX)
        return im, [(140, 250, 66, 66)]
    if step == 3:
        d = panel_base(im, None)
        d.text((104, 82), '上傳', font=F(17), fill=INK, anchor='lm')
        d.text((96, 150), '你的照片', font=F(15), fill=INK, anchor='lm')
        for i in range(3):
            thumb(im, (96 + i * 88, 176, 176 + i * 88, 246))
        d = page(im)
        d.ellipse(FR_BOX, fill=(215, 219, 230)); sel(d, FR_BOX)
        # 拖曳箭頭
        d.line([(190, 212), (560, 260), (970, 290)], fill=(239, 68, 68), width=6)
        d.polygon([(985, 292), (952, 270), (950, 306)], fill=(239, 68, 68))
        return im, [(136, 211, 84, 74)]
    if step == 4:
        d = panel_base(im, None)
        d.text((104, 82), '上傳', font=F(17), fill=INK, anchor='lm')
        for i in range(3):
            thumb(im, (96 + i * 88, 176, 176 + i * 88, 246))
        d = page(im)
        photo(im, FR_BOX, circle=True)
        d = ImageDraw.Draw(im); sel(d, FR_BOX, handles=True)
        return im, [(1080, 290, 200, 200)]


def s_opacity(step):
    im = canvas('元素')
    d = page(im)
    RB = (960, 180, 1200, 420)

    def draw_content(alpha):
        photo(im, RB)
        ImageDraw.Draw(im).rectangle(RB, outline=(170, 175, 195), width=2)
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        od.rounded_rectangle((985, 250, 1175, 350), 20, fill=(255, 255, 255, int(255 * alpha)))
        im.paste(ov, (0, 0), ov)
        dd = ImageDraw.Draw(im)
        dd.text((1080, 300), '赤崁樓', font=F(30), fill=INK, anchor='mm')
        sel(dd, (985, 250, 1175, 350))
    if step == 1:
        draw_content(1.0)
        panel_base(im)
        ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        toolbar(im, TB_SHAPE((255, 255, 255)))
        return im, [(1080, 300, 210, 110)]
    if step == 2:
        draw_content(1.0)
        panel_base(im)
        ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        p = toolbar(im, TB_SHAPE((255, 255, 255)))
        return im, [(p['透明度'][0], p['透明度'][1], 40, 40)]
    if step == 3:
        draw_content(0.45)
        panel_base(im)
        ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        p = toolbar(im, TB_SHAPE((255, 255, 255)))
        x, y = p['透明度'][0] - 120, 118
        d = ImageDraw.Draw(im)
        rr(d, (x, y, x + 290, y + 70), 14, fill='white', outline=(226, 229, 238), w=2)
        d.text((x + 18, y + 22), '透明度', font=F(14), fill=INK, anchor='lm')
        d.line([(x + 18, y + 48), (x + 210, y + 48)], fill=(200, 204, 216), width=6)
        d.line([(x + 18, y + 48), (x + 105, y + 48)], fill=(139, 92, 246), width=6)
        d.ellipse((x + 95, y + 38, x + 115, y + 58), fill='white', outline=(139, 92, 246), width=3)
        rr(d, (x + 226, y + 30, x + 272, y + 62), 8, fill=(246, 247, 251), outline=(210, 214, 226))
        d.text((x + 249, y + 46), '45', font=F(14), fill=INK, anchor='mm')
        return im, [(x + 105, y + 48, 50, 40)]


def s_border(step):
    im = canvas('元素')
    base = (255, 247, 237)
    OR = COLORS[1]
    panel_base(im)
    ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
    d = page(im)
    has = step >= 3
    col = OR if step == 4 else (30, 41, 59)
    wd = 6 if has else 0
    if has:
        rr(d, CARD, 22, fill=base, outline=col, w=wd)
        if step == 3:
            pass
    else:
        rr(d, CARD, 22, fill=base)
    card_text(d, CARD)
    sel(d, CARD)
    p = toolbar(im, [('sw', base), ('sep', ''), ('ico', ''), ('ico', ''), ('sep', ''), ('txt', '效果'), ('txt', '動畫'), ('txt', '位置'), ('tr', '')])
    if step == 1:
        return im, [(1080, 255, 260, 110)]
    if step == 2:
        return im, [(p['ico0'][0], p['ico0'][1], 40, 40)]
    # 框線樣式面板
    d = ImageDraw.Draw(im)
    x, y = p['ico0'][0] - 30, 112
    rr(d, (x, y, x + 300, y + 190), 14, fill='white', outline=(226, 229, 238), w=2)
    d.text((x + 18, y + 22), '框線樣式', font=F(15), fill=INK, anchor='lm')
    for i in range(3):
        bx = x + 18 + i * 90
        rr(d, (bx, y + 42, bx + 78, y + 84), 8, fill=(246, 247, 251) if i != 0 else (230, 224, 252), outline=(210, 214, 226), w=2)
    d.line([(x + 30, y + 63), (x + 84, y + 63)], fill=INK, width=4)
    for k in range(4):
        d.line([(x + 120 + k * 14, y + 63), (x + 128 + k * 14, y + 63)], fill=INK, width=4)
    d.text((x + 18, y + 108), '框線粗細', font=F(14), fill=INK, anchor='lm')
    d.line([(x + 18, y + 134), (x + 210, y + 134)], fill=(200, 204, 216), width=6)
    d.line([(x + 18, y + 134), (x + 120, y + 134)], fill=(139, 92, 246), width=6)
    d.ellipse((x + 110, y + 124, x + 130, y + 144), fill='white', outline=(139, 92, 246), width=3)
    rr(d, (x + 226, y + 118, x + 272, y + 150), 8, fill=(246, 247, 251), outline=(210, 214, 226))
    d.text((x + 249, y + 134), '6', font=F(14), fill=INK, anchor='mm')
    d.text((x + 18, y + 168), '顏色', font=F(14), fill=INK, anchor='lm')
    d.ellipse((x + 78, y + 156, x + 102, y + 180), fill=col, outline=(190, 194, 210), width=2)
    if step == 3:
        return im, [(x + 40, y + 63, 80, 46), (x + 120, y + 134, 36, 36)]
    return im, [(x + 90, y + 168, 36, 36)]


def s_sticker(step):
    im = canvas('元素')
    d = page(im)
    FC = (1080, 300)
    if step == 1:
        d = panel_base(im, None)
        d.text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        search_box(d, 108, '花朵')
        d.text((96, 186), '圖像', font=F(15), fill=INK, anchor='lm')
        for i in range(6):
            cx, cy = 130 + (i % 3) * 86, 250 + (i // 3) * 92
            d.rounded_rectangle((cx - 36, cy - 36, cx + 36, cy + 36), 10, fill=(246, 247, 251), outline=(200, 205, 220), width=2)
            flower(d, cx, cy, 28, [(244, 114, 182), (251, 146, 60), (167, 139, 250)][i % 3])
        return im, [(216, 129, 270, 52)]
    if step == 2:
        d = panel_base(im, None)
        d.text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        search_box(d, 108, '花朵')
        for i in range(6):
            cx, cy = 130 + (i % 3) * 86, 250 + (i // 3) * 92
            d.rounded_rectangle((cx - 36, cy - 36, cx + 36, cy + 36), 10, fill=(246, 247, 251), outline=(200, 205, 220), width=2)
            flower(d, cx, cy, 28, [(244, 114, 182), (251, 146, 60), (167, 139, 250)][i % 3])
        d = page(im)
        flower(d, FC[0], FC[1], 70, (244, 114, 182))
        sel(d, (FC[0] - 100, FC[1] - 100, FC[0] + 100, FC[1] + 100))
        return im, [(130, 250, 80, 80)]
    if step == 3:
        panel_base(im)
        ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        d = page(im)
        flower(d, FC[0], FC[1], 70, (244, 114, 182))
        sel(d, (FC[0] - 100, FC[1] - 100, FC[0] + 100, FC[1] + 100))
        p = toolbar(im, [('multi', [(244, 114, 182), (250, 204, 21)]), ('sep', ''), ('txt', '效果'), ('txt', '動畫'), ('txt', '位置'), ('tr', '')])
        return im, [(p['sw0'][0], p['sw0'][1], 40, 40)]
    if step == 4:
        pos = color_panel(im)
        d = page(im)
        flower(d, FC[0], FC[1], 70, COLORS[5], center=(250, 204, 21))
        sel(d, (FC[0] - 100, FC[1] - 100, FC[0] + 100, FC[1] + 100))
        toolbar(im, [('multi', [COLORS[5], (250, 204, 21)]), ('sep', ''), ('txt', '效果'), ('txt', '動畫'), ('txt', '位置'), ('tr', '')])
        cx, cy = pos['c5']
        return im, [(cx, cy, 50, 50)]


def s_bg(step):
    im = canvas('元素')
    if step == 1:
        panel_base(im)
        ImageDraw.Draw(im).text((104, 82), '元素', font=F(17), fill=INK, anchor='lm')
        d = page(im)
        d.rectangle(PG, outline=(139, 92, 246), width=4)
        rr(d, CARD, 22, fill=(203, 213, 225), outline=(150, 160, 180), w=2); card_text(d, CARD)
        p = toolbar(im, [('sw', (255, 255, 255)), ('sep', ''), ('txt', '動畫'), ('tr', '')], x0=500)
        return im, [(1080, 520, 260, 130)]
    if step == 2:
        pos = color_panel(im)
        d = page(im)
        d.rectangle(PG, outline=(139, 92, 246), width=4)
        rr(d, CARD, 22, fill=(203, 213, 225), outline=(150, 160, 180), w=2); card_text(d, CARD)
        p = toolbar(im, [('sw', (255, 255, 255)), ('sep', ''), ('txt', '動畫'), ('tr', '')], x0=500)
        return im, [(p['sw'][0], p['sw'][1], 40, 40)]
    if step == 3:
        pos = color_panel(im)
        d = page(im, bg=(255, 247, 237))
        d.rectangle(PG, outline=(139, 92, 246), width=4)
        rr(d, CARD, 22, fill=(203, 213, 225), outline=(150, 160, 180), w=2); card_text(d, CARD)
        toolbar(im, [('sw', (255, 247, 237)), ('sep', ''), ('txt', '動畫'), ('tr', '')], x0=500)
        cx, cy = pos['c11']
        return im, [(cx, cy, 50, 50)]


# 組名: (函式, [(步號, 標題, 副標)])
GROUPS = {
    '改顏色': (s_recolor, [
        ('點一下要改色的形狀', '四周出現紫色框，上面多了一排工具列'),
        ('按工具列最左邊的「顏色色塊」', '左邊會打開顏色面板'),
        ('點一個你喜歡的顏色', '形狀馬上變色；字太淡就把字也改深色'),
        ('想要自己調？按「＋ 新增顏色」', '拖色盤，或打色碼，調出自己的顏色')]),
    '漸層色': (s_gradient, [
        ('點一下形狀，再按「顏色色塊」', '漸層就是兩種顏色慢慢變過去'),
        ('左邊顏色面板往下捲，找到「漸層」', '一排一排都是現成的漸層'),
        ('點一個漸層', '形狀馬上套上漸層；字被蓋住就改字的顏色'),
        ('想自己調？按「＋ 新增顏色」→「漸層」分頁', '再按「＋」加進第二種顏色')]),
    '圖片遮罩': (s_mask, [
        ('左邊按「元素」，搜尋「圓形相框」', '想要別的形狀，就搜「愛心相框」「星星相框」'),
        ('點一個相框，放到頁面上', '它是一個空的框，等著放照片'),
        ('把照片拖到相框上面再放開', '照片在「上傳」裡；網頁複製來的圖也可以'),
        ('照片被裁成圓形了', '這就是「遮罩」：框是什麼形狀，照片就變什麼形狀')]),
    '調透明度': (s_opacity, [
        ('點一下要變透明的東西', '例：蓋在照片上的白色方塊'),
        ('按上面工具列的「透明度」', '長得像小格子的按鈕'),
        ('拖滑桿（或打數字）', '數字越小越透明；底下的照片和字都看得到')]),
    '加素材圖案': (s_sticker, [
        ('左邊按「元素」，搜尋「花朵」', '搜「旅遊」「小吃」「飛機」也可以'),
        ('點一個素材，放到頁面上', '拉四個角的白點調大小'),
        ('點素材，按工具列的「顏色色塊」', '有幾個色塊就能改幾種顏色；沒有色塊的素材不能改色'),
        ('點一個新顏色，花就換色了', '素材改色，整頁的顏色就能搭配起來')]),
    '加框線': (s_border, [
        ('點一下形狀或圖片', '框線可以讓它跟背景分開，更清楚'),
        ('按上面工具列的「框線樣式」', '長得像幾條粗細不同的線'),
        ('選實線或虛線，拖滑桿調粗細', '數字越大，框線越粗；文字不能用這個加框'),
        ('按下面的「顏色」色塊，換框線顏色', '框線顏色和裡面的顏色要分得開')]),
    '背景顏色': (s_bg, [
        ('點一下頁面的空白處', '整張紙外面出現紫色框，工具列變成頁面的'),
        ('按工具列最左邊的「顏色色塊」', '這個色塊管的是整頁的背景'),
        ('點一個淡淡的顏色', '背景用淡色，字和圖才看得清楚')]),
}


def band(im, step, cap, sub):
    canvas_im = Image.new('RGB', (W, 860), BG)
    canvas_im.paste(im, (0, 0))
    d = ImageDraw.Draw(canvas_im)
    d.rectangle([0, 720, W, 860], fill=(30, 27, 75))
    d.rectangle([0, 718, W, 724], fill=(250, 204, 21))
    d.ellipse([36, 752, 108, 824], fill=(250, 204, 21))
    d.text((72, 788), str(step), font=F(44), fill=(30, 27, 75), anchor='mm')
    d.text((140, 770), cap, font=F(40), fill=(255, 255, 255), anchor='lm')
    d.text((140, 818), sub, font=F(27, False), fill=(190, 190, 225), anchor='lm')
    d.text((W - 16, 846), 'made by 資訊老師黃博胤', font=F(18, False), fill=(130, 130, 170), anchor='rm')
    return canvas_im, d


def main():
    ip = os.path.join(OUT, 'index.json')
    idx = json.load(open(ip, encoding='utf8'))
    only = sys.argv[1:]
    for name, (fn, steps) in GROUPS.items():
        if only and name not in only:
            continue
        lst = []
        for i, (cap, sub) in enumerate(steps, 1):
            im, circles = fn(i)
            full, d = band(im, i, cap, sub)
            for cx, cy, w, h in circles:
                d.ellipse([cx - w / 2 - 6, cy - h / 2 - 6, cx + w / 2 + 6, cy + h / 2 + 6], outline=(239, 68, 68), width=7)
            f = '%s_%02d.jpg' % (name, i)
            full.save(os.path.join(OUT, f), quality=88)
            lst.append(dict(file=f, step=str(i), caption=cap, sub=sub))
        idx[name] = lst
        print(name, len(lst))
    json.dump(idx, open(ip, 'w', encoding='utf8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
