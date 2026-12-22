# -*- coding: utf-8 -*-
"""把 win11-sim 的成品複製成「去商標版」放到 技能闖關/_模擬桌面/。

用法（專案根目錄）：
    工作台/runtime/python/python.exe 技能闖關/_原始碼/patch_sim.py [來源 dist]

可以重複執行（每次整份重做）。來源只讀不改。
做的事：圖示全部換成自己畫的通用圖（檔名不變）、開始鈕換成九個圓點、
「Microsoft Edge」改「瀏覽器」、其他 Microsoft／Google 產品字樣拿掉、音效換成靜音、拿掉範例網頁。
"""
import io, json, os, re, shutil, struct, sys, zlib

SRC = sys.argv[1] if len(sys.argv) > 1 else r'D:\claude 工作區\win11-sim\dist'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, '_模擬桌面')

NAVY = (30, 41, 59, 255)
BLUE = (29, 78, 137, 255)
SKY = (150, 196, 240, 255)
GOLD = (242, 190, 70, 255)
GOLD2 = (214, 155, 40, 255)
CREAM = (255, 248, 236, 255)
GREY = (148, 163, 184, 255)


# ---------- 很小的畫圖工具（不用外部套件） ----------
def rrect(x0, y0, x1, y1, r=0):
    def f(x, y):
        if not (x0 <= x <= x1 and y0 <= y <= y1):
            return False
        cx = min(max(x, x0 + r), x1 - r)
        cy = min(max(y, y0 + r), y1 - r)
        return (x - cx) ** 2 + (y - cy) ** 2 <= r * r
    return f


def circle(cx, cy, r, inner=0):
    return lambda x, y: inner * inner <= (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def ellipse_ring(cx, cy, rx, ry, w):
    def f(x, y):
        a = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
        b = ((x - cx) / max(rx - w, .1)) ** 2 + ((y - cy) / max(ry - w, .1)) ** 2
        return a <= 1 <= b
    return f


def png(shapes, size=64):
    """shapes：[(顏色, 判斷函式)]，座標用 0～64。3x3 超取樣讓邊緣平滑。"""
    rows = []
    k = 64.0 / size
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            acc = [0, 0, 0, 0]
            for sy in range(3):
                for sx in range(3):
                    x, y = (px + (sx + .5) / 3) * k, (py + (sy + .5) / 3) * k
                    col = None
                    for c, f in shapes:
                        if f(x, y):
                            col = c
                    if col:
                        acc[0] += col[0]; acc[1] += col[1]; acc[2] += col[2]; acc[3] += 1
            n = acc[3]
            row += bytes([acc[0] // n, acc[1] // n, acc[2] // n, n * 255 // 9] if n else [0, 0, 0, 0])
        rows.append(bytes(row))

    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(b''.join(rows), 9)) + chunk(b'IEND', b''))


def ico(data, size=64):
    return struct.pack('<HHH', 0, 1, 1) + struct.pack('<BBBBHHII', size, size, 0, 0, 1, 32, len(data), 22) + data


GLOBE = [(BLUE, circle(32, 32, 28)), (CREAM, ellipse_ring(32, 32, 13, 28, 4)), (CREAM, rrect(5, 30, 59, 34)),
         (CREAM, rrect(30, 5, 34, 59))]
FOLDER = [(GOLD2, rrect(5, 11, 31, 28, 4)), (GOLD2, rrect(5, 17, 59, 53, 5)), (GOLD, rrect(5, 23, 59, 54, 5))]
BIN = [(GREY, rrect(18, 18, 46, 58, 5)), (NAVY, rrect(12, 12, 52, 18, 3)), (NAVY, rrect(25, 5, 39, 12, 3)),
       (CREAM, rrect(23, 25, 26, 50, 1)), (CREAM, rrect(31, 25, 34, 50, 1)), (CREAM, rrect(39, 25, 42, 50, 1))]
DOTS = [(BLUE, circle(x, y, 7)) for x in (14, 32, 50) for y in (14, 32, 50)]
CALC = [(NAVY, rrect(12, 6, 52, 58, 6)), (CREAM, rrect(18, 12, 46, 24, 2))] + \
       [(SKY, rrect(x, y, x + 7, y + 7, 1)) for x in (18, 28, 39) for y in (30, 42)]


def badge(extra):
    return FOLDER + extra


ICONS = {
    'apps/edge.png': GLOBE, 'apps/chrome.png': GLOBE, 'apps/explorer.png': FOLDER, 'apps/folder.png': FOLDER,
    'apps/recyclebin.png': BIN, 'apps/windows.png': DOTS, 'apps/calculator.png': CALC,
}


def line(x0, y0, x1, y1, w):
    def f(x, y):
        dx, dy = x1 - x0, y1 - y0
        t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / float(dx * dx + dy * dy)))
        return (x - x0 - t * dx) ** 2 + (y - y0 - t * dy) ** 2 <= (w / 2.0) ** 2
    return f


def frame(x0, y0, x1, y1, r, w):
    a, b = rrect(x0, y0, x1, y1, r), rrect(x0 + w, y0 + w, x1 - w, y1 - w, max(r - w, 0))
    return lambda x, y: a(x, y) and not b(x, y)


W = CREAM
# 右鍵選單上排與工具列的小圖示（深色選單上用淺色線條）
OPTIONS = {
    'cut': [(W, circle(17, 46, 11, 6)), (W, circle(47, 46, 11, 6)), (W, line(23, 38, 46, 7, 7)), (W, line(41, 38, 18, 7, 7))],
    'copy': [(W, frame(8, 6, 42, 46, 6, 6)), (W, frame(22, 18, 56, 58, 6, 6))],
    'paste': [(W, frame(10, 10, 54, 60, 6, 6)), (SKY, rrect(20, 4, 44, 18, 4)), (W, line(20, 32, 44, 32, 5)), (W, line(20, 45, 44, 45, 5))],
    'rename': [(W, frame(4, 16, 60, 48, 6, 5)), (W, line(14, 32, 28, 32, 6)), (SKY, line(40, 7, 40, 57, 6)),
               (SKY, line(33, 6, 47, 6, 5)), (SKY, line(33, 58, 47, 58, 5))],
    'delete': [(W, frame(16, 18, 48, 60, 6, 6)), (W, line(9, 14, 55, 14, 6)), (W, line(24, 6, 40, 6, 6)),
               (W, line(27, 29, 27, 49, 5)), (W, line(37, 29, 37, 49, 5))],
    'share': [(W, line(10, 30, 10, 56, 6)), (W, line(10, 56, 46, 56, 6)), (W, line(46, 56, 46, 44, 6)),
              (W, line(24, 40, 52, 12, 6)), (W, line(34, 10, 54, 10, 6)), (W, line(54, 10, 54, 30, 6))],
    'new': [(W, circle(32, 32, 27, 22)), (SKY, line(32, 20, 32, 44, 6)), (SKY, line(20, 32, 44, 32, 6))],
    'sort': [(W, line(20, 8, 20, 54, 6)), (W, line(20, 8, 10, 20, 6)), (W, line(20, 8, 30, 20, 6)),
             (W, line(44, 10, 44, 56, 6)), (W, line(44, 56, 34, 44, 6)), (W, line(44, 56, 54, 44, 6))],
    'view': [(W, frame(6, 6, 28, 28, 4, 5)), (W, frame(36, 6, 58, 28, 4, 5)), (W, frame(6, 36, 28, 58, 4, 5)), (W, frame(36, 36, 58, 58, 4, 5))],
    'filter': [(W, line(8, 14, 56, 14, 7)), (W, line(17, 32, 47, 32, 7)), (W, line(26, 50, 38, 50, 7))],
    'details': [(W, frame(6, 8, 58, 56, 6, 5)), (W, line(38, 10, 38, 54, 5))],
    'dots': [(W, circle(x, 32, 6)) for x in (12, 32, 52)],
}

WALLPAPER = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<rect width="1600" height="1000" fill="#33415A"/>
<circle cx="1360" cy="180" r="420" fill="#3A4A66"/><circle cx="180" cy="980" r="520" fill="#2D3950"/>
<circle cx="1180" cy="820" r="230" fill="#384862"/>
</svg>'''


def silent_mp3(frames=12):
    # MPEG1 Layer III 32kbps 44.1kHz 單聲道，資料全是 0＝沒有聲音
    return (b'\xff\xfb\x10\xc4' + b'\x00' * 100) * frames


def main():
    if not os.path.isfile(os.path.join(SRC, 'index.html')):
        sys.exit('[錯誤] 找不到模擬桌面成品：' + SRC)
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns('examples', '*.map', '*.LICENSE.txt'))
    # 上游的授權聲明要保留
    for base, _, files in os.walk(SRC):
        for n in files:
            if n.endswith('.LICENSE.txt'):
                shutil.copy(os.path.join(base, n), os.path.join(OUT, os.path.relpath(base, SRC), n))

    def put(rel, data):
        io.open(os.path.join(OUT, rel), 'wb').write(data)

    img = os.path.join(OUT, 'images')
    for base, _, files in os.walk(img):
        for n in files:
            rel = os.path.relpath(os.path.join(base, n), img).replace('\\', '/')
            p = 'images/' + rel
            if rel.startswith('options/') and n[:-4] in OPTIONS:
                put(p, png(OPTIONS[n[:-4]], 48))
            elif rel in ICONS:
                put(p, png(ICONS[rel]))
            elif n.lower().endswith('.ico'):
                put(p, ico(png(FOLDER)))
            elif n.lower().endswith('.png'):
                put(p, png([(GREY, rrect(12, 12, 52, 52, 8))], 32))
            else:
                os.remove(os.path.join(base, n))
    put('favicon.ico', ico(png(DOTS)))
    # 桌布：原本的圖整個拿掉，換成素色幾何
    wp = os.path.join(OUT, 'wallpapers')
    shutil.rmtree(wp)
    os.makedirs(wp)
    # 設定.json 的「模擬桌布」：素色（預設）或 老師的圖（_原始碼/桌布.jpg）
    with io.open(os.path.join(ROOT, '設定.json'), encoding='utf-8') as fh:
        pick = json.load(fh).get('模擬桌布', '素色')
    if pick == '老師的圖':
        paper = 'wallpapers/teacher.jpg'
        shutil.copyfile(os.path.join(ROOT, '_原始碼', '桌布.jpg'), os.path.join(OUT, paper))
    else:
        paper = 'wallpapers/plain.svg'
        put(paper, WALLPAPER.encode('utf-8'))
    print('模擬桌布：' + pick)
    for base, _, files in os.walk(OUT):
        for n in files:
            if n.endswith(('.js', '.json', '.css', '.html')):
                f = os.path.join(base, n)
                t = io.open(f, encoding='utf-8').read()
                u = re.sub(r'wallpapers/[\w.-]+\.(?:jpg|png|webp)', paper, t)
                # 模擬瀏覽器的 iframe 是行內元素，多出 3px 就冒出第二條捲軸
                u = u.replace('.edge-view iframe{', '.edge-view iframe{display:block;')
                # 右鍵選單上排四顆原本都用同一張「檔案」圖，換成認得出來的小圖示
                for zh, pic in (('剪下', 'cut'), ('複製', 'copy'), ('重新命名', 'rename'), ('刪除', 'delete')):
                    esc = zh.encode('unicode_escape').decode('ascii')
                    u = u.replace('icon:"file",label:"%s"' % esc, 'icon:"img:images/options/%s.png",label:"%s"' % (pic, esc))
                if u != t:
                    io.open(f, 'w', encoding='utf-8', newline='').write(u)
    for n in os.listdir(os.path.join(OUT, 'audio')):
        put('audio/' + n, silent_mp3())
    for n in os.listdir(os.path.join(OUT, 'scenes')):
        if n != 'empty.json':
            os.remove(os.path.join(OUT, 'scenes', n))

    jsdir = os.path.join(OUT, 'static', 'js')
    done = {}
    for n in os.listdir(jsdir):
        if not n.endswith('.js'):
            continue
        p = os.path.join(jsdir, n)
        s = io.open(p, encoding='utf-8').read()
        # 開始鈕和開機畫面的四格窗 → 九個圓點
        start = s.find('windows:()=>(0,')
        if start >= 0:
            end = s.find('})]})', start)
            old = s[start:end + 5]
            mod = old.split('(0,')[1].split('.jsxs)')[0]
            dots = ','.join('(0,%s.jsx)("circle",{cx:%d,cy:%d,r:3.4,fill:"#4cc2ff"})' % (mod, x, y) for x in (7, 16, 25) for y in (7, 16, 25))
            s = s[:start] + 'windows:()=>(0,%s.jsxs)("g",{children:[%s]})' % (mod, dots) + s[end + 5:]
            done['開始鈕'] = 1
        for a, b in [('Microsoft Edge', '瀏覽器'), ('Microsoft Word', 'Word'), ('Microsoft Excel', 'Excel'),
                     ('Microsoft PowerPoint', 'PowerPoint'), (' - Google \\u6587\\u4ef6', ' - \\u7dda\\u4e0a\\u6587\\u4ef6'),
                     ('Windows \\u627e\\u4e0d\\u5230', '\\u96fb\\u8166\\u627e\\u4e0d\\u5230')]:
            done[a] = done.get(a, 0) + s.count(a)
            s = s.replace(a, b)
        io.open(p, 'w', encoding='utf-8', newline='').write(s)

    h = os.path.join(OUT, 'index.html')
    s = io.open(h, encoding='utf-8').read().replace('Windows 11 教學模擬', '電腦快手｜練習桌面')
    io.open(h, 'w', encoding='utf-8', newline='').write(s)

    if not done.get('開始鈕') or not done.get('Microsoft Edge'):
        sys.exit('[錯誤] 來源版本和預期不同，沒有換到：%r' % done)
    print('完成 →', OUT, done)


if __name__ == '__main__':
    main()
