# -*- coding: utf-8 -*-
# 四上 L08 第 3 課步驟圖：把 Canva 實測截圖疊上紅圈＋下方字卡，輸出到 assets/步圖/，並更新 index.json。
# 截圖來源：2026-12-02 在 B5 測試稿 DAHciFnpmXI 截的（claude-in-chrome blob，1536x674）。座標都用 1536 寬的畫面。
# made by 資訊老師黃博胤
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'materials', '四年級上學期', 'L08_Canva導覽手冊', 'assets', '步圖')
SRC = r'C:\Users\Roki\.claude\projects\D------------\9dd7cc83-557e-40c8-863b-5f1376db9fba\tool-results\mcp-claude-in-chrome-blob-'
FONT = r'C:\Windows\Fonts\msjhbd.ttc'
FONTR = r'C:\Windows\Fonts\msjh.ttc'
W = 1280
BG = (233, 236, 243)

# 名稱 -> [(截圖id, [(cx,cy,w,h)...], 步號, 標題, 副標)]
GROUPS = {
 '做時間卡片': [
  ('1796170483441-uqwsne', [(179, 469, 76, 76)], '1', '左邊按「元素」→「形狀」，點圓角方塊', '它會跑到頁面中間'),
  ('1796170495433-32qx51', [(855, 351, 30, 56), (1112, 351, 30, 56)], '2', '拉兩邊的白點，把方塊拉寬', '拉到差不多跟紙一樣寬'),
  ('1796173776622-km0ol7', [(804, 209, 150, 44)], '3', '連按兩下，直接打字', '第一行：時間、第幾站、景點名稱；按 Enter 換行，第二行：停留時間'),
  ('1796174228158-ax9nc7', [(666, 85, 96, 44)], '4', '字太小？改上面工具列的數字', '選到卡片，把字大小改成 22 左右'),
 ],
 '複製貼上': [
  ('1796174228160-xv42lq', [(810, 233, 250, 80)], '1', '點卡片，按 Ctrl＋C 再按 Ctrl＋V', '多出一張一模一樣的，疊在原本那張上面'),
  ('1796174228161-2iktmn', [(810, 313, 250, 80)], '2', '按住新的那張，拖到下面', '放開就好，中間要留一點空位給交通'),
  ('1796174244131-xd0sb6', [], '3', '再貼再拖，湊成 5 張', '歪歪的沒關係，等一下幫它們排整齊'),
  ('1796174267737-57eatw', [(810, 402, 160, 46)], '4', '點一下卡片，連按兩下字，Ctrl＋A', '字變藍色才打新的字；5 張都改成你的行程'),
 ],
 '加交通文字': [
  ('1796173858780-wrmamd', [(252, 165, 330, 44)], '1', '左邊按「文字」→「新增文字方塊」', '做出一個文字方塊，放在兩張卡片中間'),
  ('1796174279583-8xrsvz', [(802, 248, 110, 24), (825, 325, 110, 24), (793, 401, 110, 24), (825, 477, 110, 24)], '2', '兩張卡片中間，寫怎麼去下一站', '交通方式＋交通時間，例如「▼ 機車 17 分」（Google 地圖查到的）'),
  ('1796174279583-8xrsvz', [], '3', '一個做好，Ctrl＋C、Ctrl＋V 變出 4 個', '拖到每兩站中間，再改成每一段的交通'),
 ],
 '對齊與均分': [
  ('1796174288196-vx9qcw', [(1200, 85, 70, 40)], '1', 'Ctrl＋A 全選，按上面的「位置」', '卡片和交通文字都要選到'),
  ('1796174288196-nz40sg', [(324, 432, 160, 42)], '2', '按右邊那排的「置中」', '全部排在同一條中間線上'),
  ('1796174296866-wa4d6n', [(165, 573, 150, 42)], '3', '再按「垂直」', '上下的空隙變成一樣大'),
  ('1796174296866-m88qbd', [(740, 588, 150, 40)], '4', '變整齊了！按「建立群組」', '全部綁成一組，可以一起搬；灰色按鈕＝已經排好'),
  ('1796174305289-107ibe', [(324, 432, 160, 42)], '5', '再按「置中」，整組搬到紙正中間', '放開就好，不用再拖'),
  ('1796174313433-2kyt4l', [], '6', '完成！景點在卡片裡，交通在兩站中間', '每一站都看得出先後'),
 ],
 '認識元素': [
  ('1796172208146-boywru', [(36, 168, 56, 64)], '1', '左邊按「元素」，這是 Canva 的素材庫', '會看到形狀、圖像、動畫…一排分類'),
  ('1796172280061-n4lu97', [(244, 468, 330, 66)], '2', '點「形狀」：方塊、圓形、星星、線條', '點一個，就放到頁面上'),
  ('1796172297133-13oiec', [(250, 140, 330, 50)], '3', '點「圖像」，搜尋框打關鍵字，例如「旅遊」', '也可以試「植物」「動物」'),
  ('1796172309305-qvwg23', [(128, 257, 84, 84)], '4', '「邊框」：選一個框框，圖片拖進去就變成框框的樣子', '除了直接複製貼上圖片，邊框可以讓圖片更好看'),
 ],
 '放進相框': [
  ('1796172309305-qvwg23', [(128, 257, 84, 84)], '1', '按「元素」→「邊框」，點一個框框', '框框會出現在頁面上'),
  ('1796170392773-402qba', [(245, 490, 310, 150)], '2', '左邊按「上傳」，點你的地圖', '地圖會放到框框的上面'),
  ('1796170409567-2r40i9', [(990, 358, 190, 90)], '3', '按住地圖，拖到框框上面再放開', '框框會把地圖接住'),
  ('1796170419019-w4sm5g', [(985, 350, 160, 210)], '4', '地圖跑進框框了', '路線被切掉了？下一張來調'),
  ('1796170436120-epxgh3', [(1095, 193, 34, 34), (875, 506, 34, 34)], '5', '拉框框的角把框變大，看到整條路線', '要拉角，不是拉地圖'),
 ],
}


def font(sz, bold=True):
    return ImageFont.truetype(FONT if bold else FONTR, sz, index=0)


def make(name, i, sid, circles, step, cap, sub):
    p = SRC + sid + '.jpg'
    im = Image.open(p).convert('RGB')
    k = im.width / 1536.0
    shot_w = W
    s = shot_w / im.width
    shot = im.resize((shot_w, round(im.height * s)), Image.LANCZOS)
    canvas = Image.new('RGB', (W, 860), BG)
    y0 = (720 - shot.height) // 2
    canvas.paste(shot, (0, y0))
    d = ImageDraw.Draw(canvas)
    f = W / 1536.0
    for cx, cy, w, h in circles:
        X, Y = cx * f, y0 + cy * f
        rw, rh = w * f / 2 + 8, h * f / 2 + 8
        d.ellipse([X - rw, Y - rh, X + rw, Y + rh], outline=(239, 68, 68), width=7)
    # 字卡
    d.rectangle([0, 720, W, 860], fill=(30, 27, 75))
    d.rectangle([0, 718, W, 724], fill=(250, 204, 21))
    d.ellipse([36, 752, 108, 824], fill=(250, 204, 21))
    d.text((72, 788), step, font=font(44), fill=(30, 27, 75), anchor='mm')
    d.text((140, 770), cap, font=font(40), fill=(255, 255, 255), anchor='lm')
    d.text((140, 818), sub, font=font(27, False), fill=(190, 190, 225), anchor='lm')
    d.text((W - 16, 846), 'made by 資訊老師黃博胤', font=font(18, False), fill=(130, 130, 170), anchor='rm')
    fn = '%s_%02d.jpg' % (name, i)
    canvas.save(os.path.join(OUT, fn), quality=88)
    return dict(file=fn, step=step, caption=cap, sub=sub)


def main():
    ip = os.path.join(OUT, 'index.json')
    idx = json.load(open(ip, encoding='utf8'))
    for name, items in GROUPS.items():
        lst = []
        for i, it in enumerate(items, 1):
            lst.append(make(name, i, *it))
        idx[name] = lst
        print(name, len(lst))
    json.dump(idx, open(ip, 'w', encoding='utf8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
