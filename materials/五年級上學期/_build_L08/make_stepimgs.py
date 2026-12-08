# 產生 L11 的步驟圖（每張：截圖＋紅框＋底下深色說明列），給 stepshow 元件切換看
# 用系統 python（需要 PIL）：python make_stepimgs.py
import os, json
from PIL import Image, ImageDraw, ImageFont
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'L11_自由操作做作品', 'assets')
OUT = os.path.join(A, '步圖'); os.makedirs(OUT, exist_ok=True)
FB = ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc', 40)
FM = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 28)
FS = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 20)
W = 1280; BAR = 140
SETS = {
 '開影片': [
  ('L11_new_1.jpg', [(110,540,310,50)], '按「建立設計」，左邊選「影片」', '在 Canva 首頁按左上角「建立設計」'),
  ('L11_new_2.jpg', [(813,325,312,260)], '選「行動影片」（直式）', '手機看的短影片是直的，我們統一做直式'),
  ('L11_new_3.jpg', [(838,250,334,590)], '空白的影片打開了', '白色直立的長方形，就是你的影片畫面'),
  ('L11_new_3.jpg', [(1420,118,200,50)], '點右上角的名稱，改成「班級座號　影片標題」', '例如 50712　章魚的三顆心臟'),
 ],
 'canva找': [
  ('L11_canva_元素搜尋.jpg', [(14,148,44,58)], '左邊按「元素」', '工具列上的第三個按鈕'),
  ('L11_canva_元素搜尋.jpg', [(88,74,328,56)], '搜尋框打關鍵字，按 Enter', '用台詞表裡那一句的關鍵字'),
  ('L11_canva_元素搜尋.jpg', [(88,146,320,30)], '切換「圖像、影片、照片」', '挑和台詞有關、看得清楚的'),
 ],
 'google找': [
  ('L11_google_大小.jpg', [(652,104,52,26)], '搜尋後按「圖片」，再按「工具」', '關鍵字搜尋，切到圖片'),
  ('L11_google_大小.jpg', [(645,146,222,30)], '按「大小」', '工具列多出一排選項'),
  ('L11_google_大小.jpg', [(876,176,114,30)], '選「大型」', '圖片尺寸大，放大才不會糊'),
 ],
 '放素材': [
  ('L11_canva_形狀.jpg', [(14,148,44,58)], '左邊按「元素」', '第一次要做定位用的形狀'),
  ('L11_canva_形狀.jpg', [(96,308,86,98)], '按「形狀」，點一個方形放進畫面', '調成圖片區，顏色改淺灰'),
  ('L11_u2.jpg', [(86,42,36,38)], '點選形狀，按上面的「鎖頭」', '鎖定位置和外觀，不會不小心拖歪'),
  ('L11_u5.jpg', [(39,625,433,36)], '時間軸：形狀的右邊邊緣拖到最後', '和標題一樣長，整支影片都在'),
  ('L11_u5.jpg', [(458,545,30,235)], '把播放頭拖到要放圖的那一句字幕', '畫面就會出現那一句'),
  ('L11_u3.jpg', [(26,275,296,170)], '在 Google 圖片點開一張橫向的大圖', '清楚、尺寸大的'),
  ('L11_u4.jpg', [(1470,626,76,26)], '在圖上按右鍵，選「複製圖片」', '不要選「複製圖片網址」'),
  ('L11_u6.jpg', [(811,154,194,166)], '回到 Canva 按 Ctrl＋V 貼上', '圖貼在播放頭那一刻，再調成和形狀同寬'),
  ('L11_u6.jpg', [(464,578,148,35)], '時間軸多一個片段，和字幕上下對齊', '沒對齊就拖左右邊緣'),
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
