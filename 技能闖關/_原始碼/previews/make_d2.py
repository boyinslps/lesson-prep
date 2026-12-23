# -*- coding: utf-8 -*-
"""D2「搜尋並下載圖片」模擬搜尋結果用的插圖（PNG 640×420）

用法（在專案根目錄）：
    工作台/runtime/python/python.exe 技能闖關/_原始碼/previews/make_d2.py
自己用 SVG 畫，再用本機 Chrome 轉成 PNG，輸出到 levels/D2_搜尋並下載圖片/assets/。
"""
import base64, io, json, os, pathlib, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'levels', 'D2_搜尋並下載圖片', 'assets')
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
INK = '#1E293B'
CREAM = '#FFF8EC'
PINK = '#F4A7B0'


def shape(tag, fill, sw=7, **a):
    s = ' '.join('%s="%s"' % (k.replace('_', '-'), v) for k, v in a.items())
    return ('<%s %s fill="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"/>'
            % (tag, s, fill, INK if sw else 'none', sw))


def P(d, fill='none', sw=7):
    return shape('path', fill, sw, d=d)


def E(cx, cy, rx, ry, fill, sw=7):
    return shape('ellipse', fill, sw, cx=cx, cy=cy, rx=rx, ry=ry)


def C(cx, cy, r, fill, sw=7):
    return shape('circle', fill, sw, cx=cx, cy=cy, r=r)


def G(inner, tf):
    return '<g transform="%s">%s</g>' % (tf, inner)


def scene(bg, ground, inner):
    return ('<rect width="640" height="420" fill="%s"/>' % bg
            + ('<path d="M0 340Q160 318 320 336T640 332V420H0Z" fill="%s"/>' % ground if ground else '') + inner)


# ---------- 小貓（原點＝頭中心）----------
def head(fur, mark=None, eyes='open', patch=None):
    s = P('M-92 -20L-84 -112L-28 -72Z', fur) + P('M92 -20L84 -112L28 -72Z', fur)
    s += P('M-72 -48L-72 -88L-47 -69Z', PINK, 0) + P('M72 -48L72 -88L47 -69Z', PINK, 0)
    s += E(0, 0, 102, 86, fur)
    if patch:
        s += P('M-92 -34Q-60 -92 -8 -83Q-6 -30 -40 -14Q-72 0 -96 -4Z', patch, 0) + E(0, 0, 102, 86, 'none')
    if mark:
        s += ''.join(P(d, mark, 0) for d in ('M-14 -83H14L0 -45Z', 'M-48 -74L-25 -79L-27 -47Z', 'M48 -74L25 -79L27 -47Z'))
    s += E(0, 36, 44, 30, CREAM, 0)
    if eyes == 'open':
        for x in (-42, 42):
            s += E(x, -4, 14, 19, INK, 0) + C(x + 5, -11, 5, '#FFFFFF', 0)
    elif eyes == 'happy':
        s += P('M-58 0Q-42 -22 -26 0M26 0Q42 -22 58 0')
    else:
        s += P('M-58 -6Q-42 10 -26 -6M26 -6Q42 10 58 -6')
    s += P('M-11 20H11L0 33Z', PINK, 5) + P('M0 33V42M0 42Q-10 54 -22 45M0 42Q10 54 22 45', sw=5)
    s += P('M-58 26L-124 16M-58 42L-122 50M58 26L124 16M58 42L122 50', sw=5)
    return s


def cat_sit(fur, **k):
    tail = P('M70 190Q170 190 160 100Q156 70 130 76', sw=44) + '<path d="M70 190Q170 190 160 100Q156 70 130 76" fill="none" stroke="%s" stroke-width="30" stroke-linecap="round"/>' % fur
    body = P('M-78 62Q-112 190 -70 206H70Q112 190 78 62Z', fur) + E(0, 140, 40, 52, CREAM, 0)
    body += E(-38, 202, 32, 18, CREAM) + E(38, 202, 32, 18, CREAM)
    return tail + body + head(fur, **k)


def kittens():
    o, gr, wh, br, bk = '#F4A24C', '#AEB6C4', CREAM, '#C58A5C', '#4A5266'
    yarn = C(0, 0, 58, '#E35D6A') + P('M-46 -30Q0 0 46 30M-54 6Q-6 20 28 50M-24 -52Q14 -14 56 -6', sw=5) + P('M50 28Q110 60 150 30', sw=6)
    box = P('M140 250H500L478 402H162Z', '#D9A066') + P('M140 250L104 298H214L246 250ZM500 250L536 298H426L394 250Z', '#E9BC85') + P('M286 330H354', sw=9)
    lying = (P('M430 300Q560 300 552 210', sw=48) + '<path d="M430 300Q560 300 552 210" fill="none" stroke="%s" stroke-width="34" stroke-linecap="round"/>' % gr
             + E(350, 290, 150, 74, gr) + E(262, 354, 42, 20, CREAM) + E(350, 358, 42, 20, CREAM))
    curl = (E(330, 270, 190, 112, br) + P('M500 290Q500 392 330 380Q230 374 216 342', sw=44)
            + '<path d="M500 290Q500 392 330 380Q230 374 216 342" fill="none" stroke="%s" stroke-width="30" stroke-linecap="round"/>' % br
            + P('M330 172V210M386 176L378 212M440 196L420 228', '#8A5A36', 14))
    return [
        scene('#D7ECF7', '#B9DFA8', G(cat_sit(o, mark='#D9772A'), 'translate(300 150)')),
        scene('#FBE3D3', '#E8C39E', G(head(wh, patch=o, eyes='open'), 'translate(320 232) scale(1.7)')),
        scene('#E9E1F6', '#C9B8E6', lying + G(head(gr, mark='#7D879A'), 'translate(210 220)')),
        scene('#E2F1DC', '#B9DFA8', G(cat_sit(bk, eyes='happy'), 'translate(240 150)') + G(yarn, 'translate(470 320)')),
        scene('#FDEFC4', '#E9CF8E', curl + G(head(br, mark='#8A5A36', eyes='sleep'), 'translate(222 260)')
              + P('M432 70H466L432 108H466M488 30H512L488 58H512', sw=8)),
        scene('#D9E6F9', '#C7D3E8', G(head(wh, mark=None), 'translate(320 184)') + box + E(232, 252, 34, 22, CREAM) + E(408, 252, 34, 22, CREAM)),
    ]


# ---------- 企鵝（原點＝身體中心，約高 300）----------
def penguin(wing='down', body='#2F3B57', belly=CREAM):
    s = E(-44, 146, 40, 17, '#F5A623') + E(44, 146, 40, 17, '#F5A623')
    left = P('M-88 -28Q-156 34 -128 90Q-96 62 -80 30Z', body)
    right = P('M88 -28Q156 34 128 90Q96 62 80 30Z', body)
    if wing == 'wave':
        right = P('M84 -10Q150 -40 156 -116Q112 -100 80 -56Z', body)
    s += left + right
    s += P('M0 -150C70 -150 104 -86 104 10C104 100 68 148 0 148C-68 148 -104 100 -104 10C-104 -86 -70 -150 0 -150Z', body)
    s += P('M0 -88C24 -116 74 -100 68 -50C90 30 68 128 0 128C-68 128 -90 30 -68 -50C-74 -100 -24 -116 0 -88Z', belly, 0)
    s += C(-32, -66, 11, INK, 0) + C(32, -66, 11, INK, 0) + C(-28, -70, 4, '#FFFFFF', 0) + C(36, -70, 4, '#FFFFFF', 0)
    s += P('M-26 -42Q0 -54 26 -42L0 -14Z', '#F5A623', 6)
    s += E(-55, -38, 13, 8, PINK, 0) + E(55, -38, 13, 8, PINK, 0)
    return s


def snow(n=9):
    pts = [(60, 60), (140, 130), (90, 230), (560, 70), (500, 150), (585, 240), (210, 45), (430, 50), (330, 28)]
    return ''.join(C(x, y, 9, '#FFFFFF', 0) for x, y in pts[:n])


def penguins():
    chick = penguin(body='#98A2B6')
    floe = P('M82 326L170 308L262 318L388 304L470 316L560 328L522 356L506 384L404 372L318 390L232 374L132 382L118 352Z', '#FFFFFF') + P('M118 352L232 340L318 356L404 338L522 356', sw=5) + P('M20 366Q60 346 100 366T180 366M460 394Q500 374 540 394T620 394', sw=7)
    slide = (P('M120 268C150 170 330 150 452 196C530 226 540 300 470 318H170C120 318 108 296 120 268Z', '#2F3B57')
             + P('M140 296C230 322 380 322 500 290C494 310 484 316 470 318H170C152 318 144 308 140 296Z', CREAM, 0)
             + P('M270 230Q200 196 150 130Q232 134 320 204Z', '#2F3B57') + E(112, 308, 34, 15, '#F5A623')
             + C(448, 232, 11, CREAM, 0) + C(451, 232, 6, INK, 0) + P('M516 252L576 272L514 288Z', '#F5A623', 6)
             + P('M40 220H92M22 262H82M52 182H98', sw=8))
    fish = G(P('M-34 0Q0 -34 40 0Q0 34 -34 0ZM-34 0L-62 -24V24Z', '#6FB7E8', 6) + C(20, -5, 5, INK, 0), 'translate(490 262)')
    return [
        scene('#CDE7F8', '#FFFFFF', snow() + G(penguin(), 'translate(320 205)')),
        scene('#DCD6F5', '#FFFFFF', G(penguin('wave'), 'translate(300 205)')),
        scene('#D5F0EC', '#FFFFFF', G(penguin(), 'translate(232 202) scale(1.04)') + G(chick, 'translate(436 270) scale(.56)')),
        scene('#BFE0F5', '#6FB7E8', floe + G(penguin('wave'), 'translate(318 172) scale(.95)')),
        scene('#D8ECFA', '#FFFFFF', snow(6) + slide),
        scene('#FCE4D2', '#FFFFFF', G(penguin(), 'translate(262 205)') + fish),
    ]


def ad():
    shoe = (P('M70 250V128Q70 104 96 108L170 122Q196 168 262 176Q356 190 372 250V268H70Z', '#E35D6A')
            + P('M70 250H376Q388 298 344 300H96Q64 298 70 250Z', CREAM)
            + P('M178 150L212 128M206 168L242 146M238 180L272 160', sw=9) + P('M90 210Q170 190 210 250', CREAM, 0))
    t = lambda x, y, s, size, fill: ('<text x="%s" y="%s" font-family="Microsoft JhengHei,sans-serif" font-size="%s" '
                                     'font-weight="700" fill="%s" text-anchor="middle">%s</text>' % (x, y, size, fill, s))
    s = G(shoe, 'translate(14 40) rotate(-6 220 220)') + C(496, 196, 96, '#1E293B', 0) + t(496, 218, '特價', 62, '#FFD45C')
    s += '<rect x="24" y="24" width="180" height="76" rx="14" fill="%s"/>' % INK + t(114, 80, '廣告', 50, CREAM)
    return '<rect width="640" height="420" fill="#FFD45C"/>' + s


def main():
    items = [('小貓_%d' % (i + 1), s) for i, s in enumerate(kittens())]
    items += [('企鵝_%d' % (i + 1), s) for i, s in enumerate(penguins())]
    items.append(('廣告_鞋子', ad()))
    urls = ['data:image/svg+xml;base64,' + base64.b64encode(
        ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">%s</svg>' % s).encode('utf-8')).decode()
        for _, s in items]
    page = ('<meta charset="utf-8"><pre id="o"></pre><script>Promise.all(%s.map(u=>new Promise((ok,no)=>{const i=new Image();'
            'i.onload=()=>{const c=document.createElement("canvas");c.width=640;c.height=420;c.getContext("2d").drawImage(i,0,0);'
            'ok(c.toDataURL("image/png"))};i.onerror=no;i.src=u}))).then(a=>o.textContent=a.join("\\n"))</script>' % json.dumps(urls))
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        f = os.path.join(tmp, 'p.html')
        io.open(f, 'w', encoding='utf-8').write(page)
        dom = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--user-data-dir=' + os.path.join(tmp, 'prof'),
                              '--virtual-time-budget=8000', '--dump-dom', pathlib.Path(f).as_uri()],
                             capture_output=True, timeout=90).stdout.decode('utf-8', 'replace')
    data = re.findall(r'data:image/png;base64,([A-Za-z0-9+/=]+)', dom)
    if len(data) != len(items):
        sys.exit('轉檔失敗：只拿到 %d 張' % len(data))
    for (name, _), d in zip(items, data):
        io.open(os.path.join(OUT, name + '.png'), 'wb').write(base64.b64decode(d))
    print('完成：%d 張 PNG' % len(items))


if __name__ == '__main__':
    main()
