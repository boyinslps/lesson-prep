# 產生 L12 的步驟圖（每張：截圖＋紅框＋底下深色說明列），給 stepshow 元件切換看
# 用系統 python（需要 PIL）：python make_stepimgs.py
import os, json
from PIL import Image, ImageDraw, ImageFont
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'L12_SpeedPainter與輸出', 'assets')
OUT = os.path.join(A, '步圖'); os.makedirs(OUT, exist_ok=True)
FB = ImageFont.truetype(r'C:\Windows\Fonts\msjhbd.ttc', 40)
FM = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 28)
FS = ImageFont.truetype(r'C:\Windows\Fonts\msjh.ttc', 20)
W = 1280; BAR = 140
SETS = {
 '語音工具': [
  ('L12_tts_1.png', [(87,116,640,150)], '01 台詞：打進或貼上一句台詞', '一次做一句，等一下才好比較、好重做'),
  ('L12_tts_1.png', [(87,298,320,34),(87,358,290,34)], '想加笑聲、停頓的地方，按一下按鈕', '先把游標點在要插入的位置，台詞裡會出現 [笑] 之類的標記'),
  ('L12_tts_1.png', [(87,464,447,44)], '02 聲音：選一個台灣腔的聲音', '按旁邊的「試聽」可以先聽聽看'),
  ('L12_tts_1.png', [(87,595,645,58)], '03 語速：慢 0.8、正常 1.0、快 1.2', '只變快慢，聲音高低不會變'),
  ('L12_tts_1.png', [(87,720,615,44)], '04 語氣：點 1～3 個', '例如「平穩」「開心」「神秘」'),
  ('L12_tts_1.png', [(777,116,416,46)], '按「生成語音」，等 2～5 秒', '做好會自動播放；也可以按 Ctrl＋Enter'),
  ('L12_tts_1.png', [(761,292,448,76)], '最近紀錄：可以重聽，按「下載 WAV」存檔', '最多只留 10 筆，每做好一句就下載一句'),
 ],
 '進階': [
  ('L12_tts_2.png', [(1178,11,82,40)], '不會用時，按右上角「教學導覽」', '它會一步一步帶你做出第一段語音'),
  ('L12_tts_2.png', [(87,1135,640,200)], '進階版：100 種語氣詞可以選，最多選 5 個', '分成情緒、風格、氣氛、節奏、角色場景等類別，也可以自己寫一句描述'),
  ('L12_tts_2.png', [(87,762,640,62)], '進階版：可以上傳「參考聲音」，要特別小心', '只能用自己的聲音，或有人明確同意你用；絕對不能拿別人的聲音亂用'),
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
