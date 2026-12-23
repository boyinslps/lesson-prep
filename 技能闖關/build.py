# -*- coding: utf-8 -*-
"""電腦快手｜產生網站

用法（在專案根目錄）：
    工作台/runtime/python/python.exe 技能闖關/build.py

讀 設定.json＋levels/*/level.json＋_原始碼/，輸出到 site/：
    site/index.html          登入／主畫面
    site/{代碼}/index.html   每一關（levels/xx/assets/ 一起複製過去）
    site/race/、race/play/   競速
    site/me/、admin/、tab/   我的、教師後台、分頁練習
    site/assets/             共用 CSS／JS（網址帶內容雜湊 ?v=）
新增關卡＝在 levels/ 新增一個「代碼_名稱」資料夾放 level.json，再跑一次這支。
"""
import hashlib, html, io, json, os, re, shutil, sys, textwrap

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, '_原始碼')
# 輸出資料夾：預設 site/；設了環境變數 KQ_OUT 就輸出到那裡（各自測試用，不動 site/）
OUT = os.path.abspath(os.environ.get('KQ_OUT') or os.path.join(ROOT, 'site'))
# 舊版關卡用過、現在沒有頁面引用的圖：原始檔留著，只是不輸出
SKIP_ASSETS = ('挑戰_火箭.png', '練習_小貓.png')
REQUIRED = ['code', 'title', 'category', 'summary', 'learn', 'practice', 'challenge']

BASE_JS = ['core.js', 'cloud.js', 'dissolve.js', 'shell.js']
CHECK_JS = ['checkers.js', 'photos.js', 'chromesim.js', 'refsim.js', 'webpages.js', 'popuplv.js', 'googlesim.js', 'd2.js', 'explorersim.js', 'renamelv.js', 'downlv.js', 'savelv.js']
LEVEL_JS = BASE_JS + CHECK_JS + ['keyboard.js', 'ghost.js', 'guide.js', 'learnfx.js', 'level.js']
WARNED = set()
# 模擬畫面的關卡（wide）練習時不能連外，整頁不掛網路字型
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">\n'


def rd(*p):
    return io.open(os.path.join(*p), encoding='utf-8-sig').read()


def die(msg):
    print('[錯誤] ' + msg)
    sys.exit(1)


def warn(msg):
    if msg not in WARNED:
        WARNED.add(msg)
        print('[警告] ' + msg)


def src(name):
    """讀 _原始碼/ 的檔案；還沒有就印警告、回 None。"""
    f = os.path.join(SRC, name)
    if not os.path.isfile(f):
        warn('缺少 _原始碼/%s，先略過' % name)
        return None
    return rd(f)


def load_levels(cfg):
    cats = [c['id'] for c in cfg['categories']]
    levels = []
    for name in sorted(os.listdir(os.path.join(ROOT, 'levels'))):
        d = os.path.join(ROOT, 'levels', name)
        f = os.path.join(d, 'level.json')
        if not os.path.isfile(f):
            continue
        try:
            lv = json.loads(rd(f))
        except ValueError as e:
            die('%s/level.json 格式錯誤：%s' % (name, e))
        if lv.get('enabled', True) is False:
            continue
        for k in REQUIRED:
            if k not in lv:
                die('%s 缺少欄位 %s' % (name, k))
        if not name.startswith(lv['code'] + '_'):
            die('%s：資料夾名稱要以「%s_」開頭' % (name, lv['code']))
        if not re.match(r'^[A-F][0-9]+$', lv['code']):
            die('%s：關卡代碼要是 A～F 加數字（雲端規則也照這個檢查）' % name)
        if lv['category'] not in cats or not lv['code'].startswith(lv['category']):
            die('%s：類別 %s 不在 設定.json，或和代碼開頭不同' % (name, lv['category']))
        lv['_dir'] = d
        lv.setdefault('prereq', [])
        lv.setdefault('order', 99)
        # 重新整理類的關卡會把計時洗掉，不能競速
        lv.setdefault('race', lv['challenge'].get('checker') != 'reload')
        levels.append(lv)
    codes = [l['code'] for l in levels]
    dup = set(c for c in codes if codes.count(c) > 1)
    if dup:
        die('關卡代碼重複：' + '、'.join(sorted(dup)))
    by = {l['code']: l for l in levels}
    for l in levels:
        for p in l['prereq']:
            if p not in by:
                die('%s 的先修 %s 不存在（或被停用）' % (l['code'], p))
    # 先修不能繞成一圈
    state = {}

    def visit(c, path):
        if state.get(c) == 1:
            die('先修關係繞成一圈：' + ' → '.join(path + [c]))
        if state.get(c) == 2:
            return
        state[c] = 1
        for p in by[c]['prereq']:
            visit(p, path + [c])
        state[c] = 2
    for c in codes:
        visit(c, [])
    levels.sort(key=lambda l: (cats.index(l['category']), l['order'], l['code']))
    return levels


def js(o):
    return json.dumps(o, ensure_ascii=False).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')


def write(rel, text):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    io.open(p, 'w', encoding='utf-8', newline='\n').write(text)


def show_code():
    """主畫面背景用：從判定器原始碼擷取 // @show A … // @end 之間的程式（每類取第一段，太寬的行裁掉尾巴）。"""
    out = {}
    for name in CHECK_JS:
        for cat, body in re.findall(r'//[ \t]*@show[ \t]+([A-F])[^\n]*\n(.*?)\n[ \t]*//[ \t]*@end', src(name) or '', re.S):
            lines = textwrap.dedent(body.replace('\r', '').expandtabs(2)).split('\n')
            out.setdefault(cat, '\n'.join(x[:64] for x in lines))
    return out


def build_assets(levels):
    """CSS／JS 寫到 site/assets/，回傳 {檔名: 'assets/檔名?v=雜湊'}"""
    files = {}
    for name in ['style.css'] + LEVEL_JS:
        text = src(name)
        if text is not None:
            files[name] = text
    ch = {l['code']: {'checker': l['challenge']['checker'], 'params': l['challenge'].get('params', {})}
          for l in levels if l['race']}
    files['levels.js'] = 'window.KQ_CHALLENGES=%s;\n' % js(ch)
    urls = {}
    for name, text in files.items():
        write(os.path.join('assets', name), text)
        urls[name] = 'assets/%s?v=%s' % (name, hashlib.md5(text.encode('utf-8')).hexdigest()[:8])
    return urls


def copy_previews(levels):
    """關卡預覽圖 _原始碼/previews/*.svg → site/assets/previews/，缺檔印警告。"""
    d = os.path.join(SRC, 'previews')
    out = os.path.join(OUT, 'assets', 'previews')
    os.makedirs(out, exist_ok=True)
    for name in [l['code'] + ext for l in levels for ext in ('.svg', '.anim.svg')]:
        f = os.path.join(d, name)
        if os.path.isfile(f):
            shutil.copy(f, out)
        else:
            warn('缺少 _原始碼/previews/%s' % name)


def page(rel, title, body, cfg, urls, sprite, scripts, site, body_class='', webfont=True):
    """rel：'' 或 'A1'、'race/play' 這種資料夾。"""
    root = '../' * len([x for x in rel.split('/') if x]) or './'
    tags = ''.join('<script src="%s%s"></script>\n' % (root, urls[n]) for n in scripts if n in urls)
    tags = '<script>window.SITE=%s;</script>\n%s' % (js(site), tags)
    if '<!--scripts-->' in body:
        body = body.replace('<!--scripts-->', tags, 1)
    else:
        body = body + '\n' + tags
    css = '<link rel="stylesheet" href="%s%s">' % (root, urls['style.css']) if 'style.css' in urls else ''
    text = u'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="author" content="資訊老師黃博胤">
<meta name="description" content="{desc}">
<title>{title}</title>
<link rel="icon" href="data:,">
{fonts}{css}
</head>
<body data-root="{root}"{cls}>
{sprite}
{body}
<div class="sig">made by 資訊老師黃博胤</div>
</body>
</html>
'''.format(desc=html.escape(cfg['tagline']), fonts=FONTS if webfont else '', title=html.escape(title), css=css, root=root,
           cls=' class="%s"' % body_class if body_class else '', sprite=sprite, body=body)
    write(os.path.join(rel, 'index.html') if rel else 'index.html', text)


def main():
    cfg = json.loads(rd(ROOT, '設定.json'))
    levels = load_levels(cfg)

    if os.path.isdir(OUT):
        # 保險：KQ_OUT 指到別的地方時，只清「空的」或「上次 build 產生的」資料夾
        if os.environ.get('KQ_OUT') and os.listdir(OUT) and not os.path.isfile(os.path.join(OUT, 'assets', 'core.js')):
            sys.exit('KQ_OUT 不是空資料夾，也不是上次的輸出，停止以免誤刪：' + OUT)
        # 只清內容，資料夾留著（預覽伺服器可能正開著它）
        for n in os.listdir(OUT):
            p = os.path.join(OUT, n)
            if os.path.isdir(p):
                shutil.rmtree(p)
            else:
                os.remove(p)
    os.makedirs(OUT, exist_ok=True)

    urls = build_assets(levels)
    refs = os.path.join(ROOT, '_原始碼', 'refs')   # 畫面外的範例圖（規格 §2.4）
    if os.path.isdir(refs):
        shutil.copytree(refs, os.path.join(OUT, 'assets', 'refs'), ignore=shutil.ignore_patterns('*.py', '__pycache__', 'ime-pick.svg'), dirs_exist_ok=True)
    copy_previews(levels)
    sprite = '\n'.join(t for t in (src('icons.svg'), src('badges.svg')) if t)
    sprite = re.sub(r'<\?xml.*?\?>\s*', '', sprite)
    summary = [{k: l[k] for k in ('code', 'title', 'category', 'prereq', 'summary', 'race')} for l in levels]
    for s, l in zip(summary, levels):
        if l.get('raceNote'):
            s['raceNote'] = l['raceNote']
    base = {'config': cfg, 'levels': summary}
    name = cfg['siteTitle']

    pages = [
        ('', name, 'home.html', BASE_JS, ''),
        ('race', name + '｜競速', 'race.html', BASE_JS, ''),
        ('race/play', name + '｜競速進行', 'play.html', BASE_JS + CHECK_JS + ['levels.js'], 'page-level'),
        ('me', name + '｜我的', 'me.html', BASE_JS, ''),
        ('admin', name + '｜教師後台', 'admin.html', BASE_JS, ''),
        ('tab', '練習分頁', 'tab.html', ['core.js', 'dissolve.js', 'chromesim.js', 'refsim.js'], ''),
    ]
    for rel, title, tpl, scripts, cls in pages:
        body = src(tpl)
        if body is not None:
            page(rel, title, body, cfg, urls, sprite, scripts, base if rel else dict(base, show=show_code()), cls)

    tpl = src('level.html')
    for l in levels:
        a = os.path.join(l['_dir'], 'assets')
        if os.path.isdir(a):
            shutil.copytree(a, os.path.join(OUT, l['code'], 'assets'), ignore=shutil.ignore_patterns(*SKIP_ASSETS))
        if tpl is None:
            continue
        full = {k: v for k, v in l.items() if not k.startswith('_') and k != 'production'}
        body = (tpl.replace('{{CODE}}', l['code']).replace('{{CAT}}', l['category']).replace('{{ROOT}}', '../')
                .replace('{{TITLE}}', html.escape(l['title'])).replace('{{SUMMARY}}', html.escape(l['summary'])))
        page(l['code'], '%s｜%s' % (name, re.sub(r'[（(][^（）()]*[）)]', '', l['title'])), body, cfg, urls, sprite, LEVEL_JS,
             dict(base, level=full), 'page-level', not (l.get('wide') is True or 'practice' in (l.get('wide') or [])))

    print('完成：%d 關 → %s' % (len(levels), OUT))
    for l in levels:
        print('  %-4s %-14s 先修:%-8s %s' % (l['code'], l['title'], ','.join(l['prereq']) or '-', '' if l['race'] else '不競速'))


if __name__ == '__main__':
    main()
