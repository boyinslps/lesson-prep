# 產生 L11 的步驟圖（每張：截圖＋紅框＋底下深色說明列），給 stepshow 元件切換看
# 用系統 python（需要 PIL）：python make_stepimgs.py
import os, json
from PIL import Image, ImageDraw, ImageFont
A = r'C:/Users/Roki/AppData/Local/Temp/claude/b35d4181687dbd9d/9d589c4d-44bf-4449-9e7a-62e2fc972d7d/images'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'L12_週五版', 'assets', '步圖'); os.makedirs(OUT, exist_ok=True)
FB = ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc', 40)
FM = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 28)
FS = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 20)
W = 1280; BAR = 140
SETS = {
 '位置': [
  ('2.png', [(815,398,197,26)], '先點一下字幕方塊，選起來', '字幕外面會出現紫色的框'),
  ('2.png', [(1380,16,62,40)], '上面工具列按右邊的「位置」', '在「效果」「動畫」旁邊'),
  ('3.png', [(226,448,190,50)], '先按「置中」（左右置中）', '在「與頁面對齊」裡，右邊那一排的中間'),
  ('3.png', [(24,508,192,50)], '再按「靠下」', '字幕會貼在畫面最下面，而且在正中間'),
  ('2.png', [(14,606,300,38)], '要改顏色、大小：按住 Shift 在時間軸點選字幕', '把要一起改的字幕都選起來，再改字型、顏色、大小'),
  ('2.png', [(1462,16,36,40)], '或：先做好一段，按「複製格式」油漆刷', '再去點別段字幕，格式就一樣了'),
 ],
}
index = {}
for name, frames in SETS.items():
    index[name] = []
    for n, (src, boxes, cap, sub) in enumerate(frames, 1):
        im = Image.open(os.path.join(A, src)).convert('RGB')
        sw, sh = im.size
        sc = W / sw if sw >= 1000 else min(2.4, 700.0 / sh)
        im = im.resize((int(sw * sc), int(sh * sc)), Image.LANCZOS)
        ch = max(im.size[1], 0)
        canvas = Image.new('RGB', (W, ch + BAR), (226, 232, 240))
        ox = (W - im.size[0]) // 2
        canvas.paste(im, (ox, 0))
        d = ImageDraw.Draw(canvas, 'RGBA')
        for (x, y, bw, bh) in boxes:
            x0, y0 = ox + x * sc, y * sc
            x1, y1 = x0 + bw * sc, y0 + bh * sc
            d.rounded_rectangle([x0 - 5, y0 - 5, x1 + 5, y1 + 5], 8, fill=(250, 204, 21, 40), outline=(225, 29, 72, 255), width=6)
        d.rectangle([0, ch, W, ch + BAR], fill=(26, 26, 74))
        d.rectangle([0, ch, W, ch + 5], fill=(251, 191, 36))
        cx, cy = 72, ch + BAR // 2
        d.ellipse([cx - 36, cy - 36, cx + 36, cy + 36], fill=(251, 191, 36))
        t = str(n); tw = FB.getlength(t)
        d.text((cx - tw / 2, cy - 27), t, font=FB, fill=(26, 26, 74))
        d.text((140, ch + 22), cap, font=FB, fill=(255, 255, 255))
        d.text((140, ch + 80), sub, font=FM, fill=(199, 210, 254))
        mb = 'made by 資訊老師黃博胤'
        d.text((W - 12 - FS.getlength(mb), ch + BAR - 30), mb, font=FS, fill=(148, 163, 184))
        fn = '%s_%02d.jpg' % (name, n)
        canvas.convert('RGB').save(os.path.join(OUT, fn), quality=84)
        index[name].append({'src': 'assets/步圖/' + fn, 'cap': cap, 'sub': sub})
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print({k: len(v) for k, v in index.items()})
