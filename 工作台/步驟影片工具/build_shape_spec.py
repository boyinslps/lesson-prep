# L11 第 7 步「用形狀定位」示範影片：真實 Canva 截圖（老師帳號的複製設計）＋游標、紅圈、字卡
import json
S = 1280 / 1536.0
def P(x, y, oy=56): return round(x * S), round(y * S + oy)
def R(x, y, w, h, oy=56): return dict(x=round(x * S), y=round(y * S + oy), w=round(w * S), h=round(h * S))
def cur(*k, oy=56): return [{"t": t, "x": P(x, y, oy)[0], "y": P(x, y, oy)[1]} for t, x, y in k]
def circ(t, x, y, w, h, pad=8, oy=56): d = R(x, y, w, h, oy); d.update(t=t, dur=99, pad=pad); return d
def box(t, x, y, w, h, oy=56): d = R(x, y, w, h, oy); d.update(t=t, dur=99); return d
sc = []
sc.append({"type": "title", "dur": 1, "title": "用形狀定位圖片", "subtitle": "每一句的圖，大小和位置就會一樣"})
sc.append({"dur": 5, "img": "shots/shape_f0.png", "step": "1", "caption": "左邊按「元素」",
  "sub": "先在影片裡放一個方形，當圖片的位置記號",
  "circles": [circ(0.6, 14, 150, 44, 56, 10)],
  "clicks": [{"t": 2.6, "x": P(36, 170)[0], "y": P(36, 170)[1]}],
  "cursor": cur((0, 700, 300), (2.4, 36, 170), (5, 36, 170))})
sc.append({"dur": 5, "img": "shots/shape_f0b.png", "step": "2", "caption": "按「形狀」",
  "circles": [circ(0.6, 100, 305, 76, 100, 8)],
  "clicks": [{"t": 2.6, "x": P(137, 345)[0], "y": P(137, 345)[1]}],
  "cursor": cur((0, 400, 300), (2.4, 137, 345), (5, 137, 345))})
sc.append({"dur": 5, "img": "shots/shape_f1.png", "step": "3", "caption": "點一個「方形」",
  "sub": "在「基本形狀」裡，第一個黑色的方形",
  "circles": [circ(0.6, 88, 441, 56, 56, 8)],
  "clicks": [{"t": 2.6, "x": P(116, 469)[0], "y": P(116, 469)[1]}],
  "cursor": cur((0, 500, 300), (2.4, 116, 469), (5, 116, 469))})
sc.append({"dur": 9, "img": "shots/shape_f2.png",
  "imgs": [{"t": 0, "img": "shots/shape_f2.png"}, {"t": 6.5, "img": "shots/shape_f3.png"}],
  "step": "4", "caption": "拖方形的邊，把它變成「圖片區」",
  "sub": "寬度和畫面一樣寬，放在標題的下面、字幕的上面",
  "boxes": [box(0.6, 898, 113, 173, 308)],
  "cursor": cur((0, 1200, 400), (0.8, 1011, 267), (2.6, 1071, 267), (3.2, 958, 267), (5.0, 898, 267), (5.6, 984, 293), (6.4, 984, 350), (9, 984, 350))})
sc.append({"dur": 8, "img": "shots/shape_f3.png",
  "imgs": [{"t": 0, "img": "shots/shape_f3.png"}, {"t": 5.2, "img": "shots/shape_f4.png"}],
  "step": "5", "caption": "看時間軸：把形狀的右邊拖到最後",
  "sub": "讓形狀和字幕一樣長，每一句都有圖片區",
  "boxes": [box(0.6, 448, 526, 366, 62)],
  "cursor": cur((0, 984, 350), (1.0, 578, 572), (4.8, 808, 572), (8, 808, 572))})
sc.append({"dur": 10, "img": "shots/shape_f5.png",
  "step": "6", "caption": "放圖片：寬度和形狀一樣寬",
  "sub": "圖拖到形狀的位置，拖四個角調大小。每一句都這樣放，大小就會一樣",
  "labels": [{"t": 2.0, "dur": 99, "x": 880, "y": 200, "text": "圖片區（形狀的位置）", "color": "green", "size": 26}],
  "arrows": [{"t": 2.0, "x1": 880, "y1": 215, "x2": 700, "y2": 290}],
  "cursor": [{"t": 0, "x": 900, "y": 500, "mode": "hide"}]})
json.dump({"w": 1280, "h": 720, "band": 140, "fps": 25, "scenes": sc}, open('specs/五上L11_形狀定位.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ok', len(sc))
