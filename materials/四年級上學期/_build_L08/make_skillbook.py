# -*- coding: utf-8 -*-
# 四上 L08 技能圖鑑同步（可重複執行）：
#   1. 技能百科與主頁的 SKILLS 同步：補新卡、依「每課每步教的技能」重算 lesson／tag／taught、learned 全部歸零（false）
#   2. 產生 assets/skillbook.js 的資料區（META／封面 SVG／每步補充技能）
#   3. 在第 1、2、3 課、技能百科、主頁補上 <script src=".../skillbook.js">（已有就略過）
# 不會改步驟圖、不會改學習單內容；SKILLS 已有的卡只改 learned／taught／lesson／tag，內容欄位保持不動。
# made by 資訊老師黃博胤
import io, json, os, re, sys
sys.stdout.reconfigure(encoding='utf8')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import skillbook_data as D

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'L08_Canva導覽手冊')
PAGES = os.path.join(OUT, 'pages')
WIKI = os.path.join(PAGES, '技能百科.html')
HOME = os.path.join(OUT, '四上_L08_Canva導覽手冊.html')
JS = os.path.join(OUT, 'assets', 'skillbook.js')
IDX = json.load(io.open(os.path.join(OUT, 'assets', '步圖', 'index.json'), encoding='utf8'))


def rd(p):
    return io.open(p, encoding='utf8').read()


def wr(p, s):
    io.open(p, 'w', encoding='utf8', newline='').write(s)


RE_SK = re.compile(r'var SKILLS=(\[.*?\]);\n', re.S)


def plain(p):
    return re.sub(r'<[^>]+>', '', p).replace('&gt;', '>').replace('&lt;', '<')


def make_card(c):
    ss = []
    for key, i, cap in c.get('ssrefs', []):
        e = IDX[key][i]
        ss.append(dict(src='步圖/' + e['file'], cap=cap or e['caption'], sub=e.get('sub', ''), step=e['step']))
    text = ' '.join(plain(p) for p in c['points']) + ' ' + ' '.join(s['cap'] + ' ' + s['sub'] for s in ss)
    if c['media'][0] == 'big':
        text += ' ' + c['media'][1]
    d = dict(id=c['id'], cat=c['cat'], cats=[c['cat']], lesson=0, tag='', learned=False, title=c['title'], kw=c['kw'],
             media=c['media'], points=c['points'])
    if c.get('video'):
        d['video'] = c['video']
    if ss:
        d['ss'] = ss
    d['text'] = text
    return d


def sync_skills(arr):
    arr = [a for a in arr if a['id'] not in D.REMOVE]
    byid = {a['id']: a for a in arr}
    for i, ov in D.OVERRIDES.items():
        a = byid.get(i)
        if not a:
            continue
        if 'title' in ov:
            a['title'] = ov['title']
        if 'points' in ov:
            a['points'] = ov['points']
        for k in ov.get('kw_add', []):
            if k not in a['kw']:
                a['kw'].append(k)
        a['text'] = ' '.join(plain(p) for p in a['points']) + ' ' + ' '.join(x['cap'] + ' ' + x.get('sub', '') for x in a.get('ss', []))
    for c in D.NEW_CARDS:
        if c['id'] not in byid:
            a = make_card(c)
            arr.append(a)
            byid[a['id']] = a
    order, first = D.taught_order()
    rank = {i: n for n, i in enumerate(order)}
    for a in arr:
        i = a['id']
        a['learned'] = False                      # 解鎖狀態歸零（真正的解鎖記在學生自己的 localStorage）
        a['taught'] = i in first
        if i in first:
            a['lesson'] = first[i]
            a['tag'] = '第 %d 課' % first[i]
        elif i in D.BEAUTY:
            a['tag'], a['lesson'] = '美化小技巧', 0
        elif i in D.LATER:
            a['tag'], lesson = D.LATER[i]
            a['lesson'] = lesson or 0
        else:
            a['lesson'] = 0
            a['tag'] = '之後的課'
    # 排序：教學順序；還沒教到的放最後
    pos = {a['id']: n for n, a in enumerate(arr)}
    arr.sort(key=lambda a: (rank.get(a['id'], 999), pos[a['id']]))
    missing = [i for i in order if i not in byid]
    assert not missing, '步驟設定的技能沒有卡：%s' % missing
    return arr


BEAUTY_CSS = ('  .c-beauty{--c:#a16207;--cbg:#FEF3C7;--cbd:#FCD34D}\n')


def patch_cats(s):
    if '["beauty"' not in s:
        s = s.replace('["page", "頁面"], ["done", "完成"]]', '["page", "頁面"], ["beauty", "美化"], ["done", "完成"]]', 1)
    if '.c-beauty{' not in s:
        s = s.replace('  .c-done{', BEAUTY_CSS + '  .c-done{', 1)
    return s


def sync_html(path):
    s = patch_cats(rd(path))
    m = RE_SK.search(s)
    arr = sync_skills(json.loads(m.group(1)))
    s = s[:m.start(1)] + json.dumps(arr, ensure_ascii=False) + s[m.end(1):]
    wr(path, s)
    return arr


def write_js(arr):
    meta = {a['id']: [a['cat'], a['title'], a['tag'], a['lesson']] for a in arr}
    covers = {}
    for a in arr:
        covers[a['id']] = D.COVERS.get(a['id'], D.GENERIC)
    nocover = [a['id'] for a in arr if a['id'] not in D.COVERS]
    steps = {fn: [[k, v] for k, v in d] for fn, d in D.LESSONS.items()}
    block = ('/*SB-DATA-START*/\n  var SB_META = %s;\n  var SB_COVERS = %s;\n  var SB_GENERIC = %s;\n  var SB_STEPS = %s;\n  /*SB-DATA-END*/'
             % (json.dumps(meta, ensure_ascii=False), json.dumps(covers, ensure_ascii=False),
                json.dumps(D.GENERIC, ensure_ascii=False), json.dumps(steps, ensure_ascii=False)))
    s = rd(JS)
    s2 = re.sub(r'/\*SB-DATA-START\*/.*?/\*SB-DATA-END\*/', lambda _: block, s, flags=re.S)
    assert s2 != s or block in s
    wr(JS, s2)
    return nocover


def ensure_script(path, src, head=False):
    # 學習單：放 </body> 前；技能百科／主頁自己的程式要用 SkillBook，所以放 </head> 前
    s = rd(path)
    if '<script src="%s">' % src in s:
        return False
    tag = '<script src="%s"></script>\n' % src
    end = '</head>' if head else '</body>'
    assert end in s, path
    s = s.replace(end, tag + end, 1)
    wr(path, s)
    return True


if __name__ == '__main__':
    wiki_arr = sync_html(WIKI)
    home_arr = sync_html(HOME)
    assert wiki_arr == home_arr, '兩處 SKILLS 不一致'
    nocover = write_js(wiki_arr)
    print('技能卡', len(wiki_arr), '張；沒有專屬封面（用通用封面）:', nocover)
    for fn in D.LESSONS:
        print(fn, '加 script' if ensure_script(os.path.join(PAGES, fn), '../assets/skillbook.js') else '已有 script')
    print('技能百科', '加 script' if ensure_script(WIKI, '../assets/skillbook.js', head=True) else '已有 script')
    print('主頁', '加 script' if ensure_script(HOME, 'assets/skillbook.js', head=True) else '已有 script')
    # 主頁課程卡的技能 badge 還在不在
    home = rd(HOME)
    # 課程卡 badge 的字跟著技能卡標題走（改名後同步）
    home = home.replace('<span class="badge c-all">從台南旅遊網存照片</span>', '<span class="badge c-all">下載照片並貼上</span>')
    wr(HOME, home)
    titles = {a['id']: a['title'] for a in wiki_arr}
    def _bt(m):
        return m.group(1) + titles.get(m.group(2), m.group(4)) + m.group(5)
    home_t = re.sub(r'(<(?:a|span) class="badge [^"]*" href="pages/技能百科\.html#([\w-]+)"( style="[^"]*")?>)([^<]*)(</a>)', _bt, home)
    if home_t != home:
        wr(HOME, home_t)
        home = home_t
        print('主頁 badge 文字已同步技能卡標題')
    for rid in D.REMOVE:
        home2 = re.sub(r'<a class="badge [^"]*" href="pages/技能百科\.html#%s"[^>]*>.*?</a>' % rid, '', home)
        if home2 != home:
            wr(HOME, home2)
            home = home2
            print('主頁課程卡已移除 badge', rid)
    ids = set(a['id'] for a in wiki_arr)
    bad = [i for i in re.findall(r'href="pages/技能百科\.html#([\w-]+)"', home) if i not in ids]
    print('主頁 badge 指到不存在的 id:', bad)
