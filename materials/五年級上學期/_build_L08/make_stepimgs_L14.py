# 產生 L14 步驟圖（沿用 L11、L13 的真實截圖；遮掉帳號頭像）。用系統 python（要 PIL）：python make_stepimgs_L14.py
import os, json
from PIL import Image, ImageDraw, ImageFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(R, 'L11_自由操作做作品', 'assets')
B = os.path.join(R, 'L13_AI語音進階與Canva對齊', 'assets', '步圖')
OUT = os.path.join(R, 'L14_找素材與一句一畫面', 'assets', '步圖'); os.makedirs(OUT, exist_ok=True)
FB = ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc', 40)
FM = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 28)
FS = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 20)
W, BAR = 1280, 140
# 頭像位置（原圖像素：中心x, 中心y, 半徑, 蓋上的顏色）
HIDE = {'L11_canva_元素搜尋.jpg': (1212, 28, 17, (91, 76, 219)), 'L11_google_大小.jpg': (1482, 52, 19, (226, 232, 240)),
        'L11_u3.jpg': (1844, 47, 24, (226, 232, 240)), 'L11_u4.jpg': (1834, 47, 24, (226, 232, 240))}
UP = ('對齊_05.jpg', (0, 0, 385, 480))      # 只取左邊「上傳」面板
SETS = {
 'canva找': [
  ('L11_canva_元素搜尋.jpg', [(14,148,44,58)], '左邊按「元素」', ''),
  ('L11_canva_元素搜尋.jpg', [(88,74,328,56)], '搜尋框打這一句的關鍵字，按 Enter', '找不到就換一個字，或改用英文'),
  ('L11_canva_元素搜尋.jpg', [(88,146,320,30)], '切換「圖像、影片、照片」', '點一下就放進影片，不用下載'),
 ],
 'google找': [
  ('L11_google_大小.jpg', [(652,104,52,26)], '搜尋關鍵字，按「圖片」，再按「工具」', ''),
  ('L11_google_大小.jpg', [(645,146,222,30), (876,176,114,30)], '按「大小」，選「大型」', '尺寸大，放大才不會糊'),
  ('L11_u3.jpg', [(26,275,296,170)], '點開一張橫向的圖', '寬比高長的，就是橫向'),
  ('L11_u4.jpg', [(1470,591,90,27)], '在大圖上按右鍵，選「另存圖片」', '存到 D 槽「班級座號」資料夾，檔名用第幾句：01、02、03'),
 ],
 '放素材': [
  (UP, [(12,268,42,56), (78,72,252,36)], '回到 Canva，按「上傳」→「上傳檔案」', '到 D 槽「班級座號」資料夾，選 01'),
  (UP, [(78,166,38,32)], '傳好的圖，在「影像」這一頁', '先不要點圖，下一張先移黑線'),
  ('L11_canva_元素搜尋.jpg', [(438,452,22,182)], '把播放頭（黑線）拖到那一句字幕的開頭', '新的圖會從黑線的位置開始'),
  ('L11_u6.jpg', [(811,154,194,166)], '點一下圖，放進畫面，調到中間的圖片區', '拉四個角放大縮小，不要蓋住標題和字幕'),
 ],
}
index = {}
for name, frames in SETS.items():
    index[name] = []
    for n, (src, boxes, cap, sub) in enumerate(frames, 1):
        if isinstance(src, tuple):
            im = Image.open(os.path.join(B, src[0])).convert('RGB').crop(src[1])
        else:
            im = Image.open(os.path.join(A, src)).convert('RGB')
            if src in HIDE:
                x, y, r, col = HIDE[src]
                ImageDraw.Draw(im).ellipse([x - r, y - r, x + r, y + r], fill=col)
        sw, sh = im.size
        sc = W / sw if sw >= 1000 else 600.0 / sh
        im = im.resize((int(sw * sc), int(sh * sc)), Image.LANCZOS)
        ch = im.size[1]
        cv = Image.new('RGB', (W, ch + BAR), (226, 232, 240))
        ox = (W - im.size[0]) // 2
        cv.paste(im, (ox, 0))
        d = ImageDraw.Draw(cv, 'RGBA')
        for (x, y, bw, bh) in boxes:
            x0, y0 = ox + x * sc, y * sc
            d.rounded_rectangle([x0 - 5, y0 - 5, x0 + bw * sc + 5, y0 + bh * sc + 5], 8, fill=(250, 204, 21, 40), outline=(225, 29, 72, 255), width=6)
        d.rectangle([0, ch, W, ch + BAR], fill=(26, 26, 74)); d.rectangle([0, ch, W, ch + 5], fill=(251, 191, 36))
        cy = ch + BAR // 2
        d.ellipse([36, cy - 36, 108, cy + 36], fill=(251, 191, 36))
        t = str(n); d.text((72 - FB.getlength(t) / 2, cy - 27), t, font=FB, fill=(26, 26, 74))
        assert 140 + FB.getlength(cap) < W and 140 + FM.getlength(sub) < W, cap
        d.text((140, ch + (22 if sub else 44)), cap, font=FB, fill=(255, 255, 255))
        d.text((140, ch + 80), sub, font=FM, fill=(199, 210, 254))
        mb = 'made by 資訊老師黃博胤'
        d.text((W - 12 - FS.getlength(mb), ch + BAR - 28), mb, font=FS, fill=(148, 163, 184))
        fn = '%s_%02d.jpg' % (name, n)
        cv.save(os.path.join(OUT, fn), quality=84)
        index[name].append({'src': 'assets/步圖/' + fn, 'cap': cap, 'sub': sub})
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# 檢查用總覽（暫存，不進專案）
import sys
if len(sys.argv) > 1:
    fs = [f['src'].split('/')[-1] for v in index.values() for f in v]
    S = Image.new('RGB', (4 * 480, 3 * 330), (90, 90, 90))
    for k, f in enumerate(fs):
        i = Image.open(os.path.join(OUT, f)); i.thumbnail((474, 324)); S.paste(i, (k % 4 * 480 + 3, k // 4 * 330 + 3))
    S.save(sys.argv[1])
