# -*- coding: utf-8 -*-
# 四上 L08 第 5 課步驟圖：Canva／台南旅遊網實際截圖（2026-12-23）＋紅圈＋下方字卡，輸出到 assets/步圖/ 並更新 index.json。
# 原始截圖在 shots/l08_lesson5/。erase＝把那一步還沒做出來的文字蓋掉，讓畫面和學生當下看到的一樣。
# made by 資訊老師黃博胤
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'shots', 'l08_lesson5')
OUT = os.path.join(HERE, '..', '..', 'materials', '四年級上學期', 'L08_Canva導覽手冊', 'assets', '步圖')
W, SH, CH = 1280, 612, 120
PAGE_BG = (248, 248, 240)
INTRO, INFO = (836, 344, 1132, 424), (836, 468, 1132, 532)

# (截圖, [(中心x, 中心y, 寬, 高)...], 標題, 說明[, 要蓋掉的區塊])
G = {
 '找景點': [
  ('web_search', [(916, 332, 370, 46)], '打景點名字，按 Enter', '找不到就少打幾個字'),
  ('web_search', [(167, 535, 290, 140)], '點照片進去', ''),
  ('web_info', [(246, 155, 84, 34), (246, 411, 84, 34), (229, 569, 54, 34)], '往下捲，找到這三樣', ''),
 ],
 '放邊框': [
  ('page5_blank', [(858, 129, 84, 30)], '新增第 5 頁', '按「＋ 新增頁面」'),
  ('el_frame', [(36, 172, 62, 62), (244, 608, 86, 104)], '按「元素」→「邊框」', ''),
  ('frame_list', [(128, 257, 96, 96)], '點第一個方形', ''),
  ('frame_added', [(984, 380, 186, 186)], '拖到最上面', ''),
  ('frame_wide', [(841, 252, 26, 44), (1128, 252, 26, 44)], '拉兩邊，變寬', ''),
 ],
 '照片進邊框': [
  ('web_photo', [(65, 335, 50, 50), (1199, 335, 50, 50)], '找一張大照片', '按箭頭換照片'),
  ('web_menu', [(721, 438, 330, 42)], '按右鍵 →「複製圖片」', '不是「複製圖片位址」'),
  ('p5_pasted', [(984, 380, 240, 160)], '回 Canva 第 5 頁，按 Ctrl＋V', ''),
  ('p5_inframe', [(984, 252, 300, 176)], '把照片拖進框裡', ''),
 ],
 '標題和資訊': [
  ('p5_text', [(36, 244, 62, 62), (244, 413, 316, 64), (920, 320, 176, 40)], '按「文字」→「新增標題」', '打第幾站和景點名字', [INTRO, INFO]),
  ('web_info', [(388, 258, 190, 230), (420, 411, 250, 34), (432, 569, 268, 44)], '看這三樣', ''),
  ('p5_text', [(252, 165, 330, 44), (944, 500, 224, 76)], '按「新增文字方塊」，打三行', '放最下面', [INTRO]),
 ],
 '貼介紹': [
  ('web_intro', [(778, 443, 745, 50)], '選你要的介紹，按 Ctrl＋C', ''),
  ('p5_intro_pasted', [(804, 319, 290, 96)], '回 Canva，按 Ctrl＋V', '蓋到標題沒關係'),
  ('p5_intro_placed', [(804, 363, 300, 84)], '拖到標題下面', ''),
 ],
 '複製頁面換照片': [
  ('dup_btn', [(1062, 129, 36, 36)], '按「複製頁面」', ''),
  ('p6_select', [(984, 252, 300, 176)], '點照片，按 1 次 Delete', ''),
  ('p6_empty', [(984, 252, 300, 176)], '照片刪掉，框還在', '框不見了？按 Ctrl＋Z'),
  ('p6_pasted', [(984, 380, 240, 160)], '貼上第 2 站的照片', ''),
  ('p6_inframe', [(984, 252, 300, 176)], '拖進框裡', ''),
 ],
 '複製頁面換文字': [
  ('p6_title_sel', [(984, 361, 300, 40)], '標題連按兩下，按 Ctrl＋A', ''),
  ('p6_title_new', [(932, 361, 200, 40)], '打第 2 站的名字', ''),
  ('p6_title_new', [(976, 417, 300, 64), (944, 542, 224, 66)], '介紹和資訊也換掉', '介紹：連按兩下，Ctrl＋A，再 Ctrl＋V'),
 ],
}


def font(sz, bold=True):
    return ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc' if bold else r'C:\Windows\Fonts\msjh.ttc', sz, index=0)


def make(name, i, shot, circles, cap, sub, erase=()):
    im = Image.open(os.path.join(SRC, shot + '.jpg')).convert('RGB')
    d0 = ImageDraw.Draw(im)
    for box in erase:
        d0.rectangle(box, fill=PAGE_BG)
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
    Image.open(os.path.join(SRC, 'p5_inframe.jpg')).convert('RGB').crop((821, 147, 1148, 608)).save(os.path.join(a, '示範_L5_照片.jpg'), quality=90)


right_click_menu()
demos()
ip = os.path.join(OUT, 'index.json')
idx = json.load(open(ip, encoding='utf8'))
for name, items in G.items():
    idx[name] = [make(name, i, *it) for i, it in enumerate(items, 1)]
    print(name, len(items))
json.dump(idx, open(ip, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
