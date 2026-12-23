# -*- coding: utf-8 -*-
# 四上 L08 技能圖鑑的資料（單一來源）：新技能卡、每課每步教的技能、SVG 封面。
# 由 make_skillbook.py 讀取，同步到技能百科、主頁的 SKILLS 與 assets/skillbook.js。
# made by 資訊老師黃博胤
import math

# ---------- 每課每步教的技能（依教學順序；圖鑑編號就是這個順序）----------
# 學習單頁面裡已有 wlink 的 id 會自動讀到；這裡補「頁面上有教、但沒有 wlink」的技能。
# skillbook.js 在頁面上把「wlink 讀到的」和這裡的合併（這裡的順序優先）。
LESSONS = {
    '第1課_開工與封面.html': [
        ('新文件', ['join', 'open-b5', 'rename']),
        ('編輯畫面', ['screen', 'undo']),
        ('範本', ['template']),
        ('封面的字', ['edit-text', 'font', 'size-color', 'move-text', 'delete', 'add-text']),
        ('繳交', ['share', 'save']),
    ],
    '第2課_路線圖與行程.html': [
        ('新增一頁', ['new-page']),
        ('目錄', ['align-list']),
        ('繳交', ['share']),
    ],
    '第3課_路線圖時間表排版.html': [
        ('認識元素', ['elements', 'search-image', 'frame']),
        ('行程規劃', ['shape-card', 'resize', 'copy-paste']),
        ('繳交', ['share']),
    ],
    '第4課_排整齊與路線圖.html': [
        ('認識位置按鈕', ['align']),
        ('排整齊', ['select-all', 'group']),
        ('畫路線', []),
        ('截圖貼上', ['snip-paste', 'paste-image', 'resize']),
        ('景點順序', ['arrow-sign']),
        ('繳交', ['share']),
    ],
    '第5課_第1站景點頁.html': [
        ('開新的一頁', ['new-page']),
        ('放邊框', ['frame']),
        ('貼資料', ['copy-paste', 'add-text']),
        ('放照片', ['paste-image', 'frame']),
        ('貼介紹', ['copy-paste']),
        ('做第 2', ['copy-page', 'swap-photo', 'edit-text']),
        ('繳交', ['share']),
    ],
}
# 以上每一組的第一個字串＝該步驟標題（h2）裡的關鍵字，不用步驟編號，學習單調整步驟順序也不會對錯
LESSON_NO = {'第1課_開工與封面.html': 1, '第2課_路線圖與行程.html': 2, '第3課_路線圖時間表排版.html': 3, '第4課_排整齊與路線圖.html': 4, '第5課_第1站景點頁.html': 5}

# 沒有任何一課的步驟在教、但技能卡保留（灰色，仍可點進去看）
LATER = {'upload-photo': ('第 5 課會用到', 5), 'save-photo': ('第 5 課會用到', 5)}


def taught_order():
    """回傳 (順序 id 清單, {id: 第一次出現的課})"""
    order, first = [], {}
    for fn in LESSONS:
        for _kw, ids in LESSONS[fn]:
            for i in ids:
                if i not in first:
                    first[i] = LESSON_NO[fn]
                    order.append(i)
    return order, first


# ---------- 新技能卡（只用現有素材；ss 從 assets/步圖/index.json 取）----------
# ssrefs: [(index.json 的 key, 第幾張(0 起), 取代的 cap 或 None)]
NEW_CARDS = [
    dict(id='search-image', cat='image', title='用關鍵字找圖像',
         kw=['圖像', '搜尋', '關鍵字', '貼圖', '插圖', '旅遊', '植物', '動物', '元素', '找圖'],
         media=['op', '認識元素'],
         points=['左邊按「<b>元素</b>」，點「<b>圖像</b>」', '上面搜尋框打<b>關鍵字</b>，例如「旅遊」「植物」「動物」',
                 '點一個，就放到頁面上；不要的，點一下按 <kbd>Delete</kbd> 刪掉'],
         ssrefs=[('認識元素', 2, None)]),
    dict(id='select-all', cat='page', title='全選：Ctrl + A',
         kw=['全選', 'Ctrl+A', '選取', '全部選起來', '選到全部', '選起來'],
         media=['keys', ['Ctrl', 'A']],
         points=['改字：<b>連按兩下</b>字，按 <kbd>Ctrl</kbd> + <kbd>A</kbd>，整段選起來，直接打新的字',
                 '排整齊：想讓整頁的東西一起動，按 <kbd>Ctrl</kbd> + <kbd>A</kbd> 全部選到',
                 '改作品名字：點名字，按 <kbd>Ctrl</kbd> + <kbd>A</kbd>，舊名字整個選起來']),
    dict(id='group', cat='page', title='建立群組（綁在一起搬）',
         kw=['群組', '建立群組', '綁', '一起搬', '位置', '一起移動', '置中'],
         media=['op', '對齊與均分'],
         points=['<kbd>Ctrl</kbd> + <kbd>A</kbd> 全選，按上面的「<b>位置</b>」', '按「<b>建立群組</b>」，好幾個東西<b>綁成一個</b>，可以一起搬',
                 '再按「<b>置中</b>」，整組搬到紙的正中間'],
         ssrefs=[('對齊與均分', 2, None), ('對齊與均分', 3, None)]),
    dict(id='paste-image', cat='image', title='貼上複製的圖片',
         kw=['貼上', '複製圖片', '右鍵', 'Ctrl+V', 'Google 圖片', '照片', '不用存檔', '貼圖片'],
         media=['op', '貼上複製的圖片'], video='步_canva_貼上複製的圖片',
         points=['在照片上按<b>右鍵</b>，選「<b>複製圖片</b>」（不要選「複製圖片位址」）', '回 Canva，點一下要放照片的那一頁',
                 '按 <kbd>Ctrl</kbd> + <kbd>V</kbd>，照片就出現了，不用先存檔'],
         ssrefs=[('貼上複製的圖片', i, None) for i in range(5)]),
    dict(id='resize', cat='image', title='拉大拉小：拉角的白點',
         kw=['放大', '縮小', '變大', '變小', '拉角', '白點', '調整大小', '太小', '太大', '拉寬'],
         media=['op', '截圖貼上'],
         points=['先<b>點一下</b>圖或形狀，四個角會出現<b>白點</b>', '拉<b>四個角</b>的白點：整個一起變大、變小',
                 '形狀：拉<b>左右中間</b>的白點，只把寬度拉寬'],
         ssrefs=[('截圖貼上', 4, None), ('做時間卡片', 1, None)]),
    dict(id='arrow-sign', cat='text', title='打出「>」符號',
         kw=['大於', '>', '符號', '箭頭', '順序', '景點順序', '鍵盤', 'Shift', '英文', '怎麼打'],
         media=['big', 'A > B > C'],
         points=['先把輸入法切成<b>英文</b>', '按住 <kbd>Shift</kbd>，再按<b>ㄡ</b>那一顆鍵（逗號、句號旁邊那顆）',
                 '用 <b>&gt;</b> 把一個一個連起來，例：A &gt; B &gt; C']),
    dict(id='copy-page', cat='page', title='複製頁面（當成範本）',
         kw=['複製頁面', '複製一頁', '一樣的頁面', '再一頁', '範本', '同樣排版', '多一頁'],
         media=['op', '複製頁面換照片'],
         points=['先把一頁<b>排好</b>', '在那一頁的上面，按「<b>複製頁面</b>」', '下面多出一模一樣的頁面，<b>位置都不用重排</b>，只要換內容'],
         ssrefs=[('複製頁面換照片', 0, None)]),
    dict(id='swap-photo', cat='image', title='換掉邊框裡的照片',
         kw=['換照片', '換圖', '刪照片', '邊框', '框不見', 'Delete', '舊照片', '新照片', '框裡的照片'],
         media=['op', '複製頁面換照片'],
         points=['點一下框裡的照片，按 <b>1 次</b> <kbd>Delete</kbd>：照片不見，<b>框還在</b>',
                 '按到 2 次，框也會不見；按 <kbd>Ctrl</kbd> + <kbd>Z</kbd> 救回來', '貼上新照片，<b>拖進框裡</b>放開'],
         ssrefs=[('複製頁面換照片', i, None) for i in range(1, 5)]),
    # ---- 美化技巧（自己看的：沒有哪一課教，學生想讓作品更好看時來查；步驟圖由 工作台/步驟影片工具/build_l08_beautify_imgs.py 畫）----
    dict(id='recolor', cat='beauty', title='改形狀的顏色',
         kw=['顏色', '改色', '換色', '色塊', '色碼', '變色', '調色', '美化', '好看', '形狀顏色'],
         media=['op', '改顏色'],
         points=['點一下形狀，上面工具列最左邊會出現<b>顏色色塊</b>', '按色塊，左邊打開顏色面板，<b>點一個顏色</b>就換好了',
                 '想要自己的顏色：按「<b>＋ 新增顏色</b>」，拖色盤或打色碼', '字太淡看不清楚？把<b>字也改成深色</b>（深字配淡底）'],
         ssrefs=[('改顏色', i, None) for i in range(4)]),
    dict(id='gradient', cat='beauty', title='漸層色（兩種顏色慢慢變）',
         kw=['漸層', '漸變', '兩種顏色', '彩虹', '顏色漸漸', '美化', '好看', '色塊', '背景'],
         media=['op', '漸層色'],
         points=['點形狀，按工具列的<b>顏色色塊</b>', '顏色面板往下捲，找到「<b>漸層</b>」，點一個現成的',
                 '自己調：「＋ 新增顏色」→「<b>漸層</b>」分頁→再按「＋」加第二種顏色', '漸層上的字要<b>對比夠</b>，看不清就改字的顏色'],
         ssrefs=[('漸層色', i, None) for i in range(4)]),
    dict(id='mask', cat='beauty', title='遮罩：把照片裁成圓形、愛心…',
         kw=['遮罩', '相框', '邊框', '圓形', '愛心', '星星', '裁切', '裁成', '圖片變形狀', '框', '美化', '好看', '照片'],
         media=['op', '圖片遮罩'],
         points=['左邊按「<b>元素</b>」，搜尋「<b>圓形相框</b>」（也可以搜愛心、星星）', '點一個相框，放到頁面上',
                 '把照片<b>拖到相框上</b>再放開，照片就被裁成相框的形狀', '照片位置不對：<b>連按兩下照片</b>，拖一拖調位置'],
         ssrefs=[('圖片遮罩', i, None) for i in range(4)]),
    dict(id='opacity', cat='beauty', title='調透明度（變半透明）',
         kw=['透明', '透明度', '半透明', '淡一點', '蓋在照片上', '浮水印', '美化', '好看', '滑桿'],
         media=['op', '調透明度'],
         points=['點一下要變透明的東西（文字、形狀、圖片都可以）', '按上面工具列的「<b>透明度</b>」（像小格子的按鈕）',
                 '<b>拖滑桿</b>或打數字：數字越小越透明', '常用：<b>白色方塊放在照片上、調透明</b>，字就看得清楚'],
         ssrefs=[('調透明度', i, None) for i in range(3)]),
    dict(id='sticker', cat='beauty', title='加素材圖案，再改顏色',
         kw=['素材', '貼圖', '圖案', '插圖', '圖形', '花朵', '裝飾', '改素材顏色', '美化', '好看', '元素'],
         media=['op', '加素材圖案'],
         points=['左邊按「<b>元素</b>」，搜尋想要的，例如「花朵」「旅遊」「小吃」', '點一個素材放到頁面上，拉<b>四個角的白點</b>調大小',
                 '點素材，工具列有<b>顏色色塊</b>：有幾個色塊就能改幾種顏色', '沒有色塊的素材不能改色，換一個有色塊的'],
         ssrefs=[('加素材圖案', i, None) for i in range(4)]),
    dict(id='border', cat='beauty', title='加框線（形狀、圖片）',
         kw=['框線', '邊框', '外框', '框框', '線條', '虛線', '實線', '粗細', '描邊', '框起來', '美化', '好看'],
         media=['op', '加框線'],
         points=['點一下形狀或圖片，按上面工具列的「<b>框線樣式</b>」', '選<b>實線</b>或<b>虛線</b>，拖滑桿調<b>粗細</b>',
                 '按下面的「<b>顏色</b>」色塊，換框線的顏色', '文字不能用這個加框線；想框住文字，就在文字後面放一個有框線的形狀'],
         ssrefs=[('加框線', i, None) for i in range(4)]),
    dict(id='page-bg', cat='beauty', title='換整頁的背景顏色',
         kw=['背景', '背景顏色', '頁面顏色', '底色', '整頁', '淡色', '美化', '好看', '換背景'],
         media=['op', '背景顏色'],
         points=['點一下頁面的<b>空白處</b>（不要點到字或圖）', '按工具列最左邊的「<b>顏色色塊</b>」，這個色塊管整頁背景',
                 '選一個<b>淡淡的顏色</b>，字和圖才看得清楚'],
         ssrefs=[('背景顏色', i, None) for i in range(3)]),
]
BEAUTY = ['recolor', 'gradient', 'mask', 'opacity', 'sticker', 'border', 'page-bg']


# ---------- SVG 封面 ----------
P = 'fill="#FFF8EC"'                 # 淡米（紙）
T = 'fill="currentColor" fill-opacity=".25" stroke="none"'   # 分類色的淡色塊
S = 'fill="currentColor" stroke="none"'                      # 分類色實心


def star(cx, cy, r, ri=None):
    ri = ri or r * 0.45
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5
        rr = r if k % 2 == 0 else ri
        pts.append('%.1f,%.1f' % (cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return '<polygon points="%s" %s/>' % (' '.join(pts), P)


def cloud(extra=''):
    return '<path d="M34 66a14 14 0 0 1-1-28 21 21 0 0 1 40-6 17 17 0 0 1 11 34z" %s/>' % P + extra


def mountain(x, y, w=60, h=44):
    # 照片框內的山和太陽
    return ('<path d="M%d %dl%d -%d 11 9 9 -9 %d %dz" %s/><circle cx="%d" cy="%d" r="4.5" %s/>'
            % (x + 4, y + h - 4, 16, 16, 15, 16, T, x + w - 14, y + 12, T))


COVERS = {
    'join': '<circle cx="48" cy="33" r="10" %s/><path d="M26 70c0-15 9-21 22-21s22 6 22 21z" %s/>'
            '<circle cx="78" cy="38" r="7" %s/><path d="M74 68c1-10 5-14 12-14s11 5 11 14"/><path d="M96 12v14M89 19h14"/>' % (P, P, T),
    'open-b5': '<rect x="38" y="10" width="42" height="58" rx="3" %s/><path d="M59 31v18M50 40h18"/>'
               '<path d="M38 77h42M38 72v10M80 72v10M90 10v58M85 10h10M85 68h10"/>' % P,
    'rename': '<rect x="12" y="24" width="72" height="28" rx="8" %s/><path d="M24 38h26" stroke-width="5"/>'
              '<path d="M66 78l3-13 26-27 10 10-26 27z" %s/><path d="M91 43l10 10"/>' % (P, P),
    'screen': '<rect x="10" y="12" width="100" height="66" rx="7" %s/><path d="M10 28h100M32 28v50"/>'
              '<rect x="46" y="36" width="34" height="34" rx="2" %s/><circle cx="20" cy="20" r="2" %s/>' % (P, T, S),
    'undo': '<path d="M46 32h28a19 19 0 0 1 0 38H44"/><path d="M58 18L44 32l14 14"/>',
    'save': cloud('<path d="M50 52l9 9 17-19"/>'),
    'template': '<rect x="14" y="10" width="42" height="32" rx="3" %s/><rect x="64" y="10" width="42" height="32" rx="3" %s/>'
                '<rect x="14" y="48" width="42" height="32" rx="3" %s/><rect x="64" y="48" width="42" height="32" rx="3" %s/>'
                '<path d="M20 18h22M20 26h14M70 36h30M70 18h14" stroke-width="2.6"/><circle cx="35" cy="64" r="8" %s/>'
                '<rect x="70" y="54" width="30" height="12" rx="2" %s/>' % (P, P, P, P, T, T),
    'edit-text': '<rect x="12" y="22" width="96" height="46" rx="7" stroke-dasharray="6 6"/><path d="M26 38h42M26 52h28" stroke-width="5"/>'
                 '<path d="M82 34v26M76 34h12M76 60h12"/>',
    'delete': '<path d="M26 28h68M48 28v-8h24v8"/><path d="M33 28l4 46h46l4-46z" %s/><path d="M50 40v24M70 40v24"/>' % P,
    'font': '<path d="M14 72L38 18l24 54M24 54h28" stroke-width="5"/><circle cx="84" cy="58" r="11" %s/><path d="M95 47v26"/>' % P,
    'size-color': '<path d="M16 66L36 18l20 48M23 50h26" stroke-width="5"/><rect x="14" y="72" width="44" height="7" rx="3.5" %s/>'
                  '<path d="M76 66l8-20 8 20M79 59h10"/><path d="M104 26v36M98 33l6-8 6 8M98 55l6 8 6-8" stroke-width="3"/>' % S,
    'move-text': '<rect x="14" y="20" width="62" height="34" rx="2" stroke-width="2.6"/><path d="M24 33h30M24 43h20" stroke-width="4"/>'
                 '<circle cx="14" cy="20" r="4.5" %s/><circle cx="76" cy="20" r="4.5" %s/><circle cx="14" cy="54" r="4.5" %s/><circle cx="76" cy="54" r="4.5" %s/>'
                 '<path d="M92 50v34M75 67h34M87 56l5-6 5 6M87 78l5 6 5-6M81 62l-6 5 6 5M103 62l6 5-6 5" stroke-width="3"/>' % (P, P, P, P),
    'add-text': '<path d="M26 22h56M26 22v12M82 22v12M54 22v46M44 68h20" stroke-width="6"/><circle cx="92" cy="62" r="14" %s/>'
                '<path d="M92 54v16M84 62h16" stroke="#FFF8EC" stroke-width="4"/>' % S,
    'upload-photo': cloud('<path d="M60 70V46M49 57l11-11 11 11"/>'),
    'snip-paste': '<path d="M26 8v56h66M8 26h58v56"/><rect x="38" y="30" width="36" height="22" rx="2" stroke-dasharray="5 5" stroke-width="2.6" %s/>' % T,
    'elements': '<circle cx="34" cy="30" r="14" %s/><rect x="62" y="16" width="28" height="28" rx="4" %s/>'
                '<path d="M20 78l15-26 15 26z" %s/>%s' % (P, P, P, star(78, 64, 17)),
    'shape-card': '<rect x="14" y="20" width="92" height="50" rx="14" %s/><circle cx="36" cy="45" r="8" %s/><path d="M54 38h38M54 53h26" stroke-width="5"/>' % (P, S),
    'copy-paste': '<rect x="48" y="10" width="46" height="56" rx="4" %s/><rect x="26" y="26" width="46" height="56" rx="4" %s/><path d="M36 44h26M36 54h26M36 64h16"/>' % (T, P),
    'align': '<path d="M20 10v70"/><rect x="28" y="16" width="58" height="14" rx="3" %s/><rect x="28" y="38" width="38" height="14" rx="3" %s/>'
             '<rect x="28" y="60" width="74" height="14" rx="3" %s/>' % (P, P, P),
    'frame': '<rect x="14" y="10" width="92" height="70" rx="9" %s/><rect x="26" y="22" width="68" height="46" rx="3" stroke-dasharray="5 5" stroke-width="2.8"/>'
             '<path d="M32 62l18-20 14 14 10-10 16 16" %s/><circle cx="78" cy="34" r="5" %s/>' % (P, T, S),
    'new-page': '<rect x="30" y="10" width="46" height="62" rx="3" %s/><path d="M40 28h26M40 38h26M40 48h16"/>'
                '<circle cx="82" cy="64" r="17" %s/><path d="M82 55v18M73 64h18" stroke="#FFF8EC" stroke-width="4.5"/>' % (P, S),
    'save-photo': '<rect x="12" y="12" width="64" height="48" rx="4" %s/>%s<path d="M94 40v30M83 59l11 11 11-11M80 80h28"/>' % (P, mountain(12, 12, 64, 48)),
    'align-list': '<circle cx="22" cy="24" r="5" %s/><circle cx="22" cy="45" r="5" %s/><circle cx="22" cy="66" r="5" %s/>'
                  '<path d="M38 24h60M38 45h46M38 66h54" stroke-width="5"/>' % (S, S, S),
    'share': '<path d="M12 42L108 12 80 78 58 56z" %s/><path d="M58 56l50-44"/><path d="M58 56l-1 20 13-12" %s/>' % (P, P),
    'paste-image': '<rect x="10" y="14" width="64" height="50" rx="4" %s/>%s<rect x="64" y="30" width="38" height="48" rx="5" %s/>'
                   '<path d="M74 30v-5h18v5"/><path d="M73 52l10 14 12-16"/>' % (P, mountain(10, 14, 64, 50), P),
    'select-all': '<rect x="12" y="14" width="96" height="62" rx="4" stroke-dasharray="6 5" stroke-width="2.8"/>'
                  '<rect x="24" y="26" width="26" height="18" rx="3" %s/><rect x="58" y="26" width="38" height="18" rx="3" %s/>'
                  '<rect x="24" y="52" width="56" height="14" rx="3" %s/>'
                  '<rect x="8" y="10" width="9" height="9" %s stroke-width="2.4"/><rect x="103" y="10" width="9" height="9" %s stroke-width="2.4"/>'
                  '<rect x="8" y="71" width="9" height="9" %s stroke-width="2.4"/><rect x="103" y="71" width="9" height="9" %s stroke-width="2.4"/>' % ((P,) * 7),
    'group': '<rect x="12" y="14" width="96" height="62" rx="6" stroke-dasharray="6 5" stroke-width="2.8"/>'
             '<rect x="26" y="28" width="30" height="30" rx="4" %s/><circle cx="76" cy="50" r="15" %s/>'
             '<rect x="86" y="16" width="18" height="11" rx="5.5" %s stroke-width="3"/><rect x="95" y="22" width="18" height="11" rx="5.5" %s stroke-width="3"/>' % (P, P, P, P),
    'resize': '<rect x="14" y="40" width="34" height="34" rx="3" %s/><rect x="14" y="40" width="70" height="40" rx="3" stroke-dasharray="5 5" stroke-width="2.6"/>'
              '<path d="M54 54l36-36M72 18h18v18"/><circle cx="84" cy="80" r="5" %s stroke-width="2.6"/>' % (P, P),
    'search-image': '<circle cx="46" cy="42" r="22" %s/><path d="M63 59l26 22" stroke-width="6"/><circle cx="46" cy="42" r="5" %s/>'
                    '<rect x="74" y="10" width="34" height="26" rx="3" %s/><path d="M78 30l9-9 6 6 4-4 8 8" stroke-width="2.6"/>' % (P, T, P),
    'arrow-sign': '<circle cx="20" cy="45" r="10" %s/><circle cx="60" cy="45" r="10" %s/><circle cx="100" cy="45" r="10" %s/>'
                  '<path d="M33 35l8 10-8 10M73 35l8 10-8 10" stroke-width="5"/>' % (P, P, P),
}

COVERS.update({
    'copy-page': '<rect x="50" y="8" width="42" height="58" rx="3" %s/><rect x="28" y="22" width="42" height="58" rx="3" %s/><rect x="34" y="29" width="30" height="20" rx="2" %s/><path d="M35 58h26M35 68h18"/>' % (T, P, T),
    'swap-photo': '<rect x="26" y="22" width="68" height="48" rx="4" %s/>%s<path d="M12 40a50 34 0 0 1 20-28M32 12l-11 0M32 12l-1 11M108 50a50 34 0 0 1-20 30M88 80l11 0M88 80l1-11"/>' % (P, mountain(28, 24, 64, 44)),
    'recolor': '<path d="M60 12C48 30 36 40 36 54a24 24 0 0 0 48 0C84 40 72 30 60 12z" %s/><path d="M48 56a12 12 0 0 0 10 12" stroke-width="3"/>'
               '<rect x="16" y="74" width="88" height="8" rx="4" %s/>' % (P, S),
    'gradient': '<defs><linearGradient id="sbgrad" x1="0" x2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".9"/>'
                '<stop offset="1" stop-color="currentColor" stop-opacity=".08"/></linearGradient></defs>'
                '<rect x="14" y="16" width="92" height="58" rx="10" fill="url(#sbgrad)"/>',
    'mask': '<circle cx="60" cy="44" r="32" %s/><path d="M32 62l16-18 12 12 8-8 18 14a32 32 0 0 1-54 0z" %s/><circle cx="72" cy="30" r="5" %s/>' % (P, T, S),
    'opacity': '<circle cx="46" cy="44" r="26" %s/><circle cx="74" cy="44" r="26" %s stroke-dasharray="4 5"/>' % (S.replace('"currentColor"', '"currentColor"'), T),
    'sticker': '<circle cx="60" cy="24" r="12" %s/><circle cx="82" cy="40" r="12" %s/><circle cx="74" cy="64" r="12" %s/><circle cx="46" cy="64" r="12" %s/>'
               '<circle cx="38" cy="40" r="12" %s/><circle cx="60" cy="46" r="9" %s/>' % (P, P, P, P, P, S),
    'border': '<rect x="18" y="22" width="84" height="46" rx="12" %s stroke-width="6"/><rect x="30" y="34" width="60" height="22" rx="6" stroke-dasharray="5 5" stroke-width="2.6"/>' % P,
    'page-bg': '<rect x="26" y="10" width="68" height="70" rx="4" %s/><rect x="36" y="26" width="48" height="16" rx="6" %s/><path d="M38 56h44M38 66h28" stroke-width="3"/>' % (T, P),
})

# 其餘沒設定封面的卡，用這個
GENERIC = '<rect x="26" y="14" width="68" height="62" rx="6" %s/><path d="M38 34h44M38 46h44M38 58h26"/>' % P


def svg_cover(inner):
    return ('<svg class="sb-svg" viewBox="0 0 120 90" aria-hidden="true" focusable="false">'
            '<rect width="120" height="90" rx="12" fill="var(--sbbg)"/>'
            '<g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">%s</g></svg>' % inner)


# ---------- 只收 Canva 操作／名稱要通用（2026-12-02 老師回饋）----------
REMOVE = ['gmap-route']   # Google 地圖不是 Canva 的操作
# 既有卡改名（id 不變）；只改這裡列的欄位，其餘內容不動。kw_add＝補搜尋字（保留舊名稱的字，舊名稱搜得到）
OVERRIDES = {
    'frame': dict(kw_add=['放照片', '拖進框', '固定位置', '雲朵', '藍天']),
    'align': dict(kw_add=['多選', 'Shift', '排頭', '整理', '平均分配', '水平'],
                  points=['<kbd>Ctrl</kbd> + <kbd>A</kbd> 全選；只選幾個：按住 <kbd>Shift</kbd> + <b>左鍵</b>多選，再按上面的「<b>位置</b>」',
                          '「<b>靠左／右／上／下</b>」以<b>最外面</b>的元素（排頭）為基準；「<b>置中</b>」以<b>版面中間</b>為基準',
                          '「<b>垂直／水平</b>」：空隙一樣大；「<b>整理</b>」：Canva 自己判斷幫你排整齊']),
    'open-b5': dict(title='開新文件、自訂紙張大小', kw_add=['新增文件', '紙張大小', '尺寸']),
    'save-photo': dict(title='下載照片並貼上', kw_add=['下載', '貼上', '照片'],
                       points=['到有照片的網站（例：台南旅遊網），找到你要的照片', '在照片上按<b>右鍵</b> →「<b>另存圖片</b>」',
                               '存到「<b>下載</b>」資料夾', '回 Canva，用「<b>上傳</b>」放上紙，或複製圖片後按 <kbd>Ctrl</kbd> + <kbd>V</kbd> 貼上']),
}
