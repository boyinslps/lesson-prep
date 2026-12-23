# -*- coding: utf-8 -*-
# 四上 L08 第 5 課步驟圖：Canva／台南旅遊網實際截圖（2026-12-23）＋紅圈＋下方字卡，輸出到 assets/步圖/ 並更新 index.json。
# 原始截圖在 shots/l08_lesson5/。Google 文件是測試用文件，不是學生的檔案。
# made by 資訊老師黃博胤
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'shots', 'l08_lesson5')
OUT = os.path.join(HERE, '..', '..', 'materials', '四年級上學期', 'L08_Canva導覽手冊', 'assets', '步圖')
W, SH, CH = 1280, 612, 120
PAGE_BG = (248, 248, 240)
# 頁面在截圖裡的位置（49% 縮放）；示範頁 page_1～3.png 從 Canva 複本 DAHegMrSrj0 匯出，單位用 Canva 的 665×945。
PX, PY, PK = 821, 147, 327 / 665


def box(x, y, w, h):
    """Canva 頁面座標 → 截圖上的圈（中心與寬高）"""
    return (PX + (x + w / 2) * PK, PY + (y + h / 2) * PK, w * PK, h * PK)


PHOTO, TITLE, INTRO, INFO = (41, 43, 583, 339), (41, 400, 583, 68), (41, 488, 583, 124), (41, 740, 583, 120)
NAME = (41, 400, 410, 68)
FLOAT = box(110, 300, 440, 290)

# (截圖, [(中心x, 中心y, 寬, 高)...], 標題, 說明)；comp_* 是 comps() 合成的畫面
G = {
 '開第5頁': [
  ('page5_blank', [(983, 654, 320, 38)], '新增第 5 頁', '按「＋ 新增頁面」'),
 ],
 '放邊框': [
  ('el_frame', [(36, 172, 62, 62), (244, 608, 86, 104)], '按「元素」→「邊框」', ''),
  ('frame_list', [(128, 257, 96, 96)], '點第一個方形', ''),
  ('frame_added', [(984, 380, 186, 186)], '拖到最上面', ''),
  ('frame_wide', [(841, 252, 26, 44), (1128, 252, 26, 44)], '拉兩邊，變寬', ''),
 ],
 '貼資料': [
  ('doc_line1', [(514, 252, 146, 28)], '複製第 1 行', ''),
  ('comp_title', [box(*NAME)], '貼到 Canva，把字放大', ''),
  ('doc_line3', [(626, 302, 372, 78)], '再複製這 3 行', ''),
  ('comp_info', [box(*INFO)], '貼到 Canva', '放哪裡都可以，不要疊在一起'),
 ],
 '照片進邊框': [
  ('web_photo', [(65, 335, 50, 50), (1199, 335, 50, 50)], '找一張大照片', '按箭頭換照片'),
  ('web_menu', [(721, 438, 330, 42)], '按右鍵 →「複製圖片」', '不是「複製圖片位址」'),
  ('comp_photo', [FLOAT], '回 Canva 第 5 頁，按 Ctrl＋V', ''),
  ('comp_inframe', [box(*PHOTO)], '把照片拖進框裡', ''),
 ],
 '貼介紹': [
  ('web_intro', [(778, 443, 745, 50)], '選你要的介紹，按 Ctrl＋C', ''),
  ('comp_intro_pasted', [(984, 381, 290, 96)], '回 Canva，按 Ctrl＋V', '蓋到標題沒關係'),
  ('comp_intro_placed', [(984, 425, 300, 84)], '拖到空的地方', ''),
 ],
 '複製頁面換照片': [
  ('comp_dup', [(1062, 129, 36, 36)], '按「複製頁面」', ''),
  ('comp_p6_old', [box(*PHOTO)], '點照片，按 1 次 Delete', ''),
  ('comp_p6_empty', [box(*PHOTO)], '照片刪掉，框還在', '框不見了？按 Ctrl＋Z'),
  ('comp_p6_photo', [FLOAT], '貼上第 2 站的照片', ''),
  ('comp_p6_inframe', [box(*PHOTO)], '拖進框裡', ''),
 ],
 '複製頁面換文字': [
  ('comp_p6_inframe', [box(*NAME)], '標題連按兩下，按 Ctrl＋A', ''),
  ('comp_p6_title', [box(*NAME)], '打第 2 站的名字', ''),
  ('comp_p6_done', [box(*INTRO), box(*INFO)], '介紹和資料，也一樣換掉', ''),
 ],
}


def comps():
    # 介面用真的 Canva 截圖，中間那張紙換成示範頁「做到這一步」的樣子
    L = lambda n: Image.open(os.path.join(SRC, n)).convert('RGB')
    size = (327, 465)
    pages = [L('page_%d.png' % i).resize(size, Image.LANCZOS) for i in (1, 2)]
    empty = L('empty_frame.png').resize(size, Image.LANCZOS)
    r = lambda b: (round(b[0] * PK) - 2, round(b[1] * PK), round((b[0] + b[2]) * PK) + 3, round((b[1] + b[3]) * PK))
    ph = lambda b: (round(b[0] * PK) - 1, round(b[1] * PK) - 1, round((b[0] + b[2]) * PK) + 1, round((b[1] + b[3]) * PK) + 1)

    def paper(photo=None, title=None, intro=None, info=None):
        c = Image.new('RGB', size, PAGE_BG)
        c.paste((empty if photo is None else pages[photo]).crop(ph(PHOTO)), ph(PHOTO)[:2])
        for which, b in ((title, TITLE), (intro, INTRO), (info, INFO)):
            if which is not None:
                c.paste(pages[which].crop(r(b)), r(b)[:2])
        return c

    def save(name, base, p, extra=()):
        im = L(base + '.jpg')
        im.paste(p, (PX, PY))
        for src, at in extra:
            im.paste(src, at)
        im.save(os.path.join(SRC, name + '.jpg'), quality=95)

    fw, fh = round(FLOAT[2]), round(FLOAT[3])
    fl = lambda i: (pages[i].crop(ph(PHOTO)).resize((fw, round(fw * 339 / 583)), Image.LANCZOS), (round(FLOAT[0] - fw / 2), round(FLOAT[1] - fw * 339 / 583 / 2)))
    B5, B6 = 'p5_inframe', 'p6_inframe'
    save('comp_title', B5, paper(title=0))
    save('comp_info', B5, paper(title=0, info=0))
    save('comp_photo', B5, paper(title=0, info=0), [fl(0)])
    save('comp_inframe', B5, paper(0, 0, None, 0))
    save('comp_intro_pasted', B5, paper(0, 0, None, 0), [(L('p5_intro_pasted.jpg').crop((672, 280, 937, 358)), (852, 342))])
    save('comp_intro_placed', B5, paper(0, 0, None, 0), [(L('p5_intro_placed.jpg').crop((655, 324, 953, 403)), (835, 386))])
    save('comp_dup', 'dup_btn', paper(0, 0, 0, 0))
    save('comp_p6_old', B6, paper(0, 0, 0, 0))
    save('comp_p6_empty', B6, paper(None, 0, 0, 0))
    save('comp_p6_photo', B6, paper(None, 0, 0, 0), [fl(1)])
    save('comp_p6_inframe', B6, paper(1, 0, 0, 0))
    save('comp_p6_title', B6, paper(1, 1, 0, 0))
    save('comp_p6_done', B6, paper(1, 1, 1, 1))

    # 老師示範圖
    a = os.path.join(OUT, '..')
    for i in (1, 2, 3):
        L('page_%d.png' % i).resize((640, 909), Image.LANCZOS).save(os.path.join(a, '示範_L5_景點%d.jpg' % i), quality=88)
    paper(title=0, info=0).save(os.path.join(a, '示範_L5_資料.jpg'), quality=92)
    paper(0, 0, None, 0).save(os.path.join(a, '示範_L5_照片.jpg'), quality=92)


def font(sz, bold=True):
    return ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc' if bold else r'C:\Windows\Fonts\msjh.ttc', sz, index=0)


def make(name, i, shot, circles, cap, sub):
    im = Image.open(os.path.join(SRC, shot + '.jpg')).convert('RGB')
    k = W / im.width
    im = im.resize((W, round(im.height * k)), Image.LANCZOS).crop((0, 0, W, SH))
    c = Image.new('RGB', (W, SH + CH), (30, 27, 75))
    c.paste(im, (0, 0))
    d = ImageDraw.Draw(c)
    for cx, cy, w, h in circles:
        x, y, rw, rh = cx * k, cy * k, w * k / 2 + 6, h * k / 2 + 6
        d.rounded_rectangle([x - rw, y - rh, x + rw, y + rh], min(rw, rh, 26), outline=(239, 68, 68), width=6)
    y = SH
    d.rectangle([0, y, W, y + 5], fill=(250, 204, 21))
    d.ellipse([30, y + 28, 98, y + 96], fill=(250, 204, 21))
    d.text((64, y + 62), str(i), font=font(42), fill=(30, 27, 75), anchor='mm')
    if sub:
        d.text((126, y + 42), cap, font=font(44), fill='white', anchor='lm')
        d.text((126, y + 92), sub, font=font(29, False), fill=(215, 215, 240), anchor='lm')
    else:
        d.text((126, y + 62), cap, font=font(48), fill='white', anchor='lm')
    d.text((W - 14, y + 108), 'made by 資訊老師黃博胤', font=font(15, False), fill=(130, 130, 170), anchor='rm')
    assert 126 + d.textlength(cap, font=font(48)) < W - 10, cap
    fn = '%s_%02d.jpg' % (name, i)
    c.save(os.path.join(OUT, fn), quality=86)
    return dict(file=fn, step=str(i), caption=cap, sub=sub)


def right_click_menu():
    # Chrome 的右鍵選單截不到圖：借用「貼上複製的圖片_02」畫好的選單，貼到赤崁樓的照片上
    old = Image.open(os.path.join(OUT, '貼上複製的圖片_02.jpg')).convert('RGB').crop((557, 329, 885, 557))
    im = Image.open(os.path.join(SRC, 'web_photo.jpg')).convert('RGB')
    m = Image.new('L', old.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([2, 2, old.width - 3, old.height - 3], 10, fill=255)
    im.paste(old, (557, 329), m)
    im.save(os.path.join(SRC, 'web_menu.jpg'), quality=95)


def demos():
    # 老師示範圖：從同一批截圖裁出「做到這一步的樣子」
    a = os.path.join(OUT, '..')
    im = Image.open(os.path.join(SRC, 'frame_wide.jpg')).convert('RGB')
    ImageDraw.Draw(im).rectangle((824, 346, 1145, 606), fill=PAGE_BG)
    im.crop((821, 147, 1148, 608)).save(os.path.join(a, '示範_L5_邊框.jpg'), quality=90)


right_click_menu()
demos()
comps()
ip = os.path.join(OUT, 'index.json')
idx = json.load(open(ip, encoding='utf8'))
for name, items in G.items():
    idx[name] = [make(name, i, *it) for i, it in enumerate(items, 1)]
    print(name, len(items))
json.dump(idx, open(ip, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
