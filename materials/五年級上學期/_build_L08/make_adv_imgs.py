# 進階版「上傳參考聲音＋逐字稿」步驟圖：由 L12_tts_2.png 裁切放大＋紅框＋說明列；寫進 L12 與 L12_週五版 的 assets/步圖
import os, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'L12_SpeedPainter與輸出', 'assets', 'L12_tts_2.png')
FB = ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc', 40); FM = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 28); FS = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 20)
W = 1280; BAR = 140
FR = [  # (裁切區 x0,y0,x1,y1, 紅框們(原圖座標), 說明, 小字)
 ((70, 690, 745, 850), [(86, 796, 72, 26)], '按「選擇檔案」，選一個音檔', '用老師給的音檔，或自己的錄音（5～15 秒、很安靜；wav、mp3、ogg 都可以）'),
 ((70, 690, 745, 850), [(412, 782, 316, 44)], '逐字稿不用打：打開同名的 txt，複製文字，貼進右邊格子', '每個音檔旁邊都有一個同名的 .txt，裡面就是音檔裡說的話'),
 ((70, 70, 1215, 280), [(86, 114, 642, 154), (776, 114, 418, 50)], '回到「01 台詞」打要念的話，再按「生成語音」', '聲音就會用你上傳的那個人的聲音念出來'),
]
os.makedirs(os.path.join(ROOT, 'L12_週五版', 'assets', '步圖'), exist_ok=True)
items = []
for n, (box, marks, cap, sub) in enumerate(FR, 1):
    im = Image.open(SRC).convert('RGB').crop(box)
    sc = W / im.size[0]; im = im.resize((W, int(im.size[1] * sc)), Image.LANCZOS)
    ch = im.size[1]; cv = Image.new('RGB', (W, ch + BAR), (226, 232, 240)); cv.paste(im, (0, 0))
    d = ImageDraw.Draw(cv, 'RGBA')
    for (x, y, bw, bh) in marks:
        x0, y0 = (x - box[0]) * sc, (y - box[1]) * sc
        d.rounded_rectangle([x0 - 6, y0 - 6, x0 + bw * sc + 6, y0 + bh * sc + 6], 10, fill=(250, 204, 21, 40), outline=(225, 29, 72, 255), width=7)
    d.rectangle([0, ch, W, ch + BAR], fill=(26, 26, 74)); d.rectangle([0, ch, W, ch + 5], fill=(251, 191, 36))
    cx, cy = 72, ch + BAR // 2
    d.ellipse([cx - 36, cy - 36, cx + 36, cy + 36], fill=(251, 191, 36)); t = str(n)
    d.text((cx - FB.getlength(t) / 2, cy - 27), t, font=FB, fill=(26, 26, 74))
    fc = FB if FB.getlength(cap) < 1100 else ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc', 32)
    d.text((140, ch + 22), cap, font=fc, fill=(255, 255, 255)); d.text((140, ch + 80), sub, font=FM, fill=(199, 210, 254))
    mb = 'made by 資訊老師黃博胤'; d.text((W - 12 - FS.getlength(mb), ch + BAR - 30), mb, font=FS, fill=(148, 163, 184))
    fn = '上傳聲音_%02d.jpg' % n
    for folder in ('L12_SpeedPainter與輸出', 'L12_週五版'):
        cv.save(os.path.join(ROOT, folder, 'assets', '步圖', fn), quality=84)
    items.append({'src': 'assets/步圖/' + fn, 'cap': cap, 'sub': sub})
for folder in ('L12_SpeedPainter與輸出', 'L12_週五版'):
    p = os.path.join(ROOT, folder, 'assets', '步圖', 'index.json')
    d = json.load(open(p, encoding='utf-8')); d['上傳聲音'] = items
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok')
