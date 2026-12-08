# -*- coding: utf-8 -*-
# 產生五上 L11「Canva 開專案、填入台詞、找素材放進 Canva」學習單（2026-12-01 老師指定）。
#   步驟：拿回台詞表 → 開專案認識面板 → 填入台詞 → 畫面版面（直式，標題／圖片／字幕）→ 檢查繳交（找素材、放進素材 2026-12-07 先砍掉）
#   2026-12-04 規劃：L11＝找素材放進 Canva（Canva 素材庫＋Google 圖，一頁 1～2 個素材（2026-12-07 老師：不做記素材來源，加開專案／面板／填入台詞／畫面比例）；繳交：每頁有素材）
# 骨架取自 L06 學習單（識別列、教師列、進度列、Firebase、靠椅子關卡、步驟卡），步驟內容：
#   merged_steps.py   : 挑關鍵字（STEP_KW）、台詞的段落常數（MAXR、DEFAULT_SEGS）、先繳交／讀取拿回（ckpt）
#   canva_steps_src.py: Canva 建立影片（STEP1）、放進文字（STEP2）
# ⚠ 不要用 _build_L05_L06/build.py（行號已過時，會把 L05、L06 弄壞）。
# 生成後（build 寫出 CRLF，repo 存 LF，記得 sed -i 's/\r$//'）：
#   python 引導規範/chair-gate/inject.py <本節 html>
#   python 引導規範/stepcards/inject.py <本節 html>
#   python 引導規範/game-portal/check.py <本節 html>
import io, json, os, re, sys
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import merged_steps as M
ROOT = os.path.dirname(HERE)                       # materials/五年級上學期
SKEL = os.path.join(ROOT, 'L06_Docs查證文件二', '五上_L06_Docs查證文件二.html')
OUTDIR = os.path.join(ROOT, 'L11_自由操作做作品')
OUT = os.path.join(OUTDIR, '五上_L11_找素材放進Canva.html')

_src = io.open(os.path.join(HERE, 'canva_steps_src.py'), encoding='utf8').read().split('\nBODY = ')[0]
NS = {'__file__': os.path.join(HERE, 'canva_steps_src.py')}
exec(compile(_src, 'canva_steps_src', 'exec'), NS)
PORTAL = NS['PORTAL']
NL = chr(10)


def must(s, a, b):
    assert s.count(a) == 1, a
    return s.replace(a, b)


def video_slot(key, tone, vid=None):
    """直接內嵌示範影片（assets/<vid>.mp4＋封面）；老師在 #admin 貼了分享連結，才另外多一個「看示範影片」按鈕。"""
    emb = ('''    <div class="bg-white border-4 border-@@T@@-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-@@T@@-700 m-0">看老師示範</p>
      <video class="w-full max-w-[560px] mx-auto rounded-2xl bg-slate-900 mt-3" src="assets/@@V@@.mp4" poster="assets/@@V@@_封面.jpg" controls playsinline preload="none"></video>
    </div>
''' if vid else '').replace('@@V@@', vid or '').replace('@@T@@', tone)
    return emb + ('''    <div data-set-show="@@K@@" class="hidden bg-white border-4 border-@@T@@-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-@@T@@-700 m-0">想放大看？開老師的示範影片</p>
      <p class="text-lg text-slate-700 mt-1">影片裡老師把這一步做一遍，可以暫停、倒退重看。</p>
      <a data-set-href="@@K@@" target="_blank" rel="noopener" class="cute inline-block mt-3 bg-@@T@@-600 hover:bg-@@T@@-700 text-white text-xl font-extrabold rounded-2xl px-6 py-3">看示範影片 ↗</a>
    </div>
    <div data-set-admin="@@K@@" class="hidden bg-slate-100 border-2 border-dashed border-slate-300 rounded-2xl p-4 mb-5">
      <p class="font-bold text-slate-600 text-sm">老師設定：這一步的示範影片網址（用 Canva 桌面版「檔案 → 新增螢幕錄製」錄好，開啟影片按「分享」複製連結，貼在這裡；不貼就不顯示）</p>
      <div class="flex gap-2 flex-wrap mt-2 items-center">
        <input type="url" data-set-input="@@K@@" autocomplete="off" class="flex-1 min-w-[16rem] border-2 border-slate-300 rounded-xl px-3 py-2 text-base bg-white">
        <button type="button" data-set-save class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-4 py-2">儲存網址</button>
      </div>
      <p data-set-stat class="text-sm font-bold mt-2 min-h-[20px]"></p>
    </div>
''').replace('@@K@@', key).replace('@@T@@', tone)



# ---------- 步驟 1：拿回台詞表 ----------
STEP_BACK = '''
  <!-- ===== 步驟 1：拿回台詞表 ===== -->
  <section class="step" data-step="1">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0">拿回你的台詞表</h2>
      <p class="text-slate-600 mt-2 text-lg">今天要把台詞做成影片的字幕。先填好最上面的年級、班級、座號，按下面的「讀取拿回」，<b>每一句台詞</b>會出現在下面，做字幕時對照著看。</p>
    </div>
    @@CK@@
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm space-y-5">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">我的主題</p>
      <div><label for="cat" class="cute text-lg font-extrabold text-emerald-700 block">類型</label>
        <select id="cat" data-k="cat" class="fld ans mt-1 text-lg"><option value="">選一個</option><option>冷知識</option><option>謠言</option><option>事實澄清</option></select></div>
      <div><label for="hook" class="cute text-lg font-extrabold text-emerald-700 block">開頭句</label>
        <textarea id="hook" data-k="hook" rows="2" class="fld ans mt-1 text-lg"></textarea></div>
      <div><label for="src" class="cute text-lg font-extrabold text-emerald-700 block">來源網址</label>
        <input id="src" data-k="src" type="url" autocomplete="off" class="fld ans mt-1 text-lg"></div>
      <div><label for="core" class="cute text-lg font-extrabold text-emerald-700 block">核心訊息</label>
        <textarea id="core" data-k="core" rows="2" class="fld ans mt-1 text-lg"></textarea></div>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">我的台詞表</p>
      <div class="mt-3">
        <label for="vtitle" class="cute text-lg font-extrabold text-emerald-700 block">我的影片標題</label>
        <input id="vtitle" data-k="vtitle" type="text" autocomplete="off" maxlength="30" class="fld ans mt-1 text-lg">
      </div>
      <div id="scriptRows" class="space-y-4 mt-5"></div>
      <div class="flex flex-wrap gap-2 mt-5">
        <button type="button" data-addseg="q" class="cute bg-rose-100 hover:bg-rose-200 border-2 border-rose-300 text-rose-800 text-lg font-extrabold rounded-2xl px-5 py-2">＋ 新增開頭</button>
        <button type="button" data-addseg="e" class="cute bg-sky-100 hover:bg-sky-200 border-2 border-sky-300 text-sky-800 text-lg font-extrabold rounded-2xl px-5 py-2">＋ 新增主體</button>
        <button type="button" data-addseg="c" class="cute bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-300 text-emerald-800 text-lg font-extrabold rounded-2xl px-5 py-2">＋ 新增行動呼籲（CTA）</button>
      </div>
      <p id="scriptCount" class="text-lg font-bold text-slate-700 mt-4"></p>
      <p class="text-base text-slate-500 mt-1">拿回來的內容都可以直接改字，也能新增或刪掉一句。沒拿到就是空白表格，自己打上去也可以。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-emerald-700 m-0">我確認了</p><span class="qtypeSlot" data-qid="back"></span></div>
      <div id="backOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@CK@@', M.ckpt.CARD)
GEM_URL = 'https://gemini.google.com/gem/12cBGlj2sHhJqrxkA1daqemMUBT6mYEvv?usp=sharing'   # 老師 2026-12-01 提供（貼上時中間有換行空格，已去掉）


# ---------- 真實 Canva／Google 截圖（紅框＋數字疊在圖上，座標用原圖像素） ----------
def shot(img, w, h, marks, alt, maxw=900):
    """marks: ('box', x, y, bw, bh) 或 ('num', 數字, 中心x, 中心y)；座標是原圖像素，輸出用百分比"""
    ov = ''
    for m in marks:
        if m[0] == 'box':
            _, x, y, bw, bh = m
            ov += ('<div style="position:absolute;left:%.2f%%;top:%.2f%%;width:%.2f%%;height:%.2f%%;border:4px solid #E11D48;border-radius:8px;box-sizing:border-box"></div>'
                   % (x * 100.0 / w, y * 100.0 / h, bw * 100.0 / w, bh * 100.0 / h))
        elif m[0] == 'zone':
            _, x, y, bw, bh, col, lab = m
            ov += ('<div style="position:absolute;left:%.2f%%;top:%.2f%%;width:%.2f%%;height:%.2f%%;border:4px solid %s;background:%s33;box-sizing:border-box;font-weight:800;font-size:15px;color:#1e293b;padding:2px 6px">%s</div>'
                   % (x * 100.0 / w, y * 100.0 / h, bw * 100.0 / w, bh * 100.0 / h, col, col, lab))
        else:
            _, n, cx, cy = m
            ov += ('<div style="position:absolute;left:%.2f%%;top:%.2f%%;transform:translate(-50%%,-50%%);width:30px;height:30px;line-height:30px;border-radius:50%%;background:#E11D48;color:#FFF8EC;font-weight:800;font-size:18px;text-align:center">%s</div>'
                   % (cx * 100.0 / w, cy * 100.0 / h, n))
    return ('<div style="position:relative;max-width:%dpx;margin:0 auto"><img src="assets/%s" alt="%s" style="width:100%%;display:block;border:3px solid #94A3B8;border-radius:12px">%s</div>'
            % (maxw, img, alt, ov))


# ---------- 步驟 2：Canva 開專案、認識面板 ----------
CANVA_PANEL = shot('L11_canva_面板.jpg', 1536, 674, [
    ('box', 1108, 12, 68, 32), ('num', 1, 1092, 28),
    ('box', 1330, 8, 132, 40), ('num', 2, 1396, 72),
    ('box', 6, 72, 62, 570), ('num', 3, 100, 100),
    ('box', 726, 112, 156, 272), ('num', 4, 700, 135),
    ('box', 86, 456, 1426, 182), ('num', 5, 1490, 440)],
    'Canva 影片編輯畫面：右上有專案名稱、預覽、分享；左邊是工具列；中間是畫面；下方是時間軸')

STEP_OPEN = '''
  <!-- ===== 步驟 2：Canva 開專案、認識面板 ===== -->
  <section class="step hidden" data-step="2">
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-rose-700 m-0">在 Canva 開專案，認識面板</h2>
      <p class="text-slate-600 mt-2 text-lg">Canva 的影片是用<b>時間軸</b>把畫面和文字一段一段接起來。已經有影片專案的人，直接打開自己的專案，看下面的「認識 Canva 面板」。</p>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">開新專案</p>
      <ol class="mt-2 space-y-1 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 Canva，按「<b>建立設計</b>」。</li>
        <li>搜尋「<b>行動影片</b>」，選<b>行動影片</b>。我們<b>統一做直式影片</b>。</li>
        <li>點右上角的名稱，改成下面的「專案名稱」。</li>
      </ol>
      <p class="text-lg text-slate-700 mt-4">名字的格式是<b>班級座號　影片標題</b>，中間空一格。班級座號是 5 位數：<b>年級 1 位＋班級 2 位＋座號 2 位</b>，例如 5 年 7 班 12 號寫成 <b>50712</b>。</p>
      <div class="flex gap-2 flex-wrap items-center mt-3">
        <b id="projName" class="text-2xl text-rose-700 bg-rose-50 border-2 border-rose-200 rounded-2xl px-4 py-2"></b>
        <button type="button" id="projCopy" class="bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl px-4 py-2">複製名稱</button>
      </div>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">認識 Canva 面板</p>
      <div class="mt-3">@@PANEL@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700">
        <li><b class="text-rose-700">①　專案名稱</b>：在右上方，點一下可以改名字。</li>
        <li><b class="text-rose-700">②　預覽、分享</b>：在右上方。「預覽」播放看看；「分享」之後用來輸出、交作業。</li>
        <li><b class="text-rose-700">③　左邊工具列</b>：會用到「<b>文字</b>」（放標題和字幕）、「<b>元素</b>」和「<b>上傳</b>」（放圖片、影片）。</li>
        <li><b class="text-rose-700">④　畫面</b>：中間那一塊，就是影片現在這一刻的樣子。</li>
        <li><b class="text-rose-700">⑤　時間軸</b>：在最下面，一條一條的彩色長條。下一步詳細看。</li>
      </ul>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>畫面</b>：影片播到某一刻，你看到的樣子。</li>
        <li><b>工具列</b>：左邊那一排，要加字、加圖就從這裡開始。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-rose-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="open"></span></div>
      <div id="openOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@PANEL@@', CANVA_PANEL)

# ---------- 步驟 3：影片剪輯與時間軸 ----------
TL_SHOT1 = shot('L11_canva_面板.jpg', 1536, 674, [
    ('box', 86, 456, 1426, 26), ('num', 1, 1492, 440),
    ('box', 88, 492, 360, 34), ('num', 2, 470, 560),
    ('box', 80, 450, 14, 188), ('num', 3, 118, 620)],
    'Canva 時間軸：上面有秒數刻度，彩色長條是片段，左邊的黑線是播放頭', 900)
TL_SHOT2 = shot('L11_canva_片段.jpg', 1536, 674, [
    ('box', 552, 70, 76, 32), ('num', 1, 590, 126),
    ('box', 450, 492, 120, 32), ('num', 2, 510, 560)],
    '點選一個片段後，上方會顯示它的長度（5.0 秒）', 900)


def _tl_svg():
    def blk(x, y, w, label, fill, stroke, tc):
        return ('<rect x="%d" y="%d" width="%d" height="44" rx="8" fill="%s" stroke="%s" stroke-width="3"/>'
                '<text x="%d" y="%d" font-size="18" font-weight="700" text-anchor="middle" fill="%s">%s</text>'
                % (x, y, w, fill, stroke, x + w / 2, y + 28, tc, label))
    s = '<svg viewBox="0 0 640 290" class="w-full max-w-[640px] mx-auto" role="img" aria-label="標題從頭到尾；字幕一句接一句；圖片放在同一段時間，上下對齊">'
    s += '<line x1="40" y1="30" x2="610" y2="30" stroke="#64748B" stroke-width="3"/><polygon points="610,24 622,30 610,36" fill="#64748B"/>'
    s += '<text x="40" y="20" font-size="16" font-weight="700" fill="#475569">0 秒</text><text x="560" y="20" font-size="16" font-weight="700" fill="#475569">時間 →</text>'
    s += blk(40, 44, 530, '影片標題（從頭到尾都在最上面）', '#FDE68A', '#D97706', '#78350F')
    for i, nm in enumerate(('第 1 句字幕', '第 2 句字幕', '第 3 句字幕')):
        s += blk(40 + i * 180, 104, 170, nm, '#BBF7D0', '#16A34A', '#166534')
        s += blk(40 + i * 180, 162, 170, '圖片 %d' % (i + 1), '#BAE6FD', '#0284C7', '#075985')
    s += '<text x="320" y="246" font-size="19" font-weight="800" text-anchor="middle" fill="#BE123C">上下對齊＝同一段時間，標題、字幕和圖片一起出現</text>'
    s += '<text x="320" y="272" font-size="16" font-weight="700" text-anchor="middle" fill="#475569">標題一直都在；字幕一句接著一句，圖片放在那句字幕的正下方</text>'
    return s + '</svg>'



STEP_TIME = '''
  <!-- ===== 步驟 3：影片剪輯與時間軸 ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">認識影片剪輯和時間軸</h2>
      <p class="text-slate-600 mt-2 text-lg"><b>剪輯</b>就是把一小段一小段的文字、圖片、影片，<b>照順序接起來</b>，再調整每一段出現多久。Canva 用<b>時間軸</b>把這件事畫出來。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">時間軸怎麼看</p>
      <div class="mt-3">@@T1@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700">
        <li><b class="text-rose-700">①　時間刻度</b>：從左到右是影片的時間，0 秒在最左邊，越往右越晚。</li>
        <li><b class="text-rose-700">②　片段</b>：一個彩色長條，就是一個東西（一句字幕、一張圖、一段影片）出現在畫面上的那段時間。<b>長條越長，出現越久。</b></li>
        <li><b class="text-rose-700">③　播放頭</b>：那條黑色直線。它停在幾秒，上面的畫面就是那一秒的樣子。用滑鼠<b>左右拖</b>它，就能看影片的每一個地方。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">剪輯就是調整片段</p>
      <div class="mt-3">@@T2@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700">
        <li><b class="text-rose-700">①　長度</b>：點一下片段，上面會顯示它有幾秒，例如 <b>5.0 秒</b>。</li>
        <li><b class="text-rose-700">②　拖邊緣</b>：把滑鼠移到片段的<b>左邊或右邊邊緣</b>，按住往左右拖，片段就變短或變長。按住片段<b>中間</b>左右拖，就是改它出現的時間。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">你的影片會長這樣</p>
      <div class="mt-3">@@TLSVG@@</div>
      <p class="text-lg text-slate-700 mt-3">你的每一句台詞是<b>一個字幕片段</b>，一句接著一句。每一句要配的<b>圖片或短影片</b>，放在<b>那一句字幕的同一段時間</b>，播到這一句，字幕和畫面就一起出現。</p>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>剪輯</b>：把很多段接起來，再調整順序和長短。</li>
        <li><b>時間軸</b>：用橫線表示影片時間的那一條。</li>
        <li><b>片段</b>：時間軸上的一個彩色長條。</li>
        <li><b>播放頭</b>：時間軸上的黑色直線，代表現在看的這一刻。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-sky-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="time"></span></div>
      <div id="timeOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@T1@@', TL_SHOT1).replace('@@T2@@', TL_SHOT2).replace('@@TLSVG@@', _tl_svg())

# ---------- 步驟 4：填入台詞（有影片） ----------
STEP_TYPE = '''
  <!-- ===== 步驟 4：把台詞填進 Canva（示範影片取自 L10 的放進台詞） ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0">把台詞填進 Canva，一句一個片段</h2>
      <p class="text-slate-600 mt-2 text-lg">先做好字幕，再放素材。<b>一句台詞是一個字幕片段</b>，每一句字幕的<b>大小、位置都一樣</b>。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">看老師示範</p>
      <video class="w-full max-w-[560px] mx-auto rounded-2xl bg-slate-900 mt-3" src="assets/L11_放進台詞.mp4" poster="assets/L11_放進台詞_封面.jpg" controls playsinline preload="none"></video>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">照著做</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>左邊按「<b>文字</b>」→「<b>新增文字方塊</b>」，先打上<b>影片標題</b>，放在畫面<b>最上面</b>。</li>
        <li>再新增一個文字方塊，做<b>一個</b>字幕方塊。</li>
        <li>回到你的台詞表（這張學習單的第 1 步，或你的文件），<b>只複製一句台詞</b>，貼進字幕方塊。</li>
        <li>調好字的大小，放在畫面<b>下方</b>。</li>
        <li>字幕方塊做好以後，<b>不要再「新增文字方塊」</b>：點選它，按 <b>Ctrl＋C</b> 複製，把時間軸的<b>播放頭</b>移到這句字幕的<b>後面</b>，按 <b>Ctrl＋V</b> 貼上，再把裡面的字換成下一句。這樣每一句字幕的位置和大小都一樣。</li>
        <li>一句台詞一個字幕片段，一句接著一句，做到最後一句。</li>
        <li>最後回到<b>標題</b>：在時間軸點選標題的片段，把它的<b>右邊邊緣</b>往右拖到最後，讓標題<b>從頭到尾都在最上面</b>。</li>
        <li>按「<b>預覽</b>」看一遍，字幕都看得清楚才算好。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-emerald-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="type"></span></div>
      <div id="typeOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''

# ---------- 步驟 5：畫面版面（直式：標題、圖片、字幕） ----------
def _layout_svg():
    def page(x, img_y, img_h, img_w=None, fill='#FFF8EC', stroke='#0EA5E9'):
        iw = img_w or 96
        ix = x + (108 - iw) / 2
        return ('<rect x="%d" y="20" width="108" height="192" fill="%s" stroke="%s" stroke-width="3"/>' % (x, fill, stroke)
                + '<rect x="%d" y="26" width="96" height="22" fill="#FDE68A"/><text x="%d" y="42" font-size="13" text-anchor="middle" fill="#78350F" font-weight="700">標題</text>' % (x + 6, x + 54)
                + '<rect x="%.0f" y="%d" width="%d" height="%d" fill="#BAE6FD"/><text x="%d" y="%d" font-size="13" text-anchor="middle" fill="#075985" font-weight="700">圖片</text>' % (ix, img_y, iw, img_h, x + 54, img_y + img_h / 2 + 5)
                + '<rect x="%d" y="176" width="96" height="30" fill="#BBF7D0"/><text x="%d" y="196" font-size="13" text-anchor="middle" fill="#166534" font-weight="700">字幕</text>' % (x + 6, x + 54))
    good = ''.join(page(x, 54, 114) for x in (20, 140, 260))
    bad = ''.join(page(x, y, h, w, stroke='#E11D48') for x, y, h, w in ((400, 54, 114, 96), (520, 62, 70, 70), (640, 54, 118, 108)))
    return ('<svg viewBox="0 0 780 270" class="w-full max-w-[780px] mx-auto" role="img" aria-label="左邊三個畫面：標題、圖片、字幕位置和大小每個都一樣；右邊三個畫面：圖片忽大忽小">'
            + good + bad
            + '<g font-size="17" font-weight="700" text-anchor="middle"><text x="194" y="240" fill="#047857">每個畫面位置、大小都一樣</text><text x="574" y="240" fill="#BE123C">圖片忽大忽小，看起來很亂</text></g></svg>')

LAYOUT_SHOT = shot('L11_canva_版面.jpg', 450, 340, [
    ('zone', 138, 13, 173, 57, '#D97706', '標題區'),
    ('zone', 138, 71, 173, 194, '#0284C7', '圖片區'),
    ('zone', 138, 265, 173, 57, '#059669', '字幕區')],
    '老師的示範畫面：最上面是標題區，中間是圖片區，下面是字幕區', 450)

STEP_LAYOUT = '''
  <!-- ===== 步驟 4：畫面版面（在填入台詞之前，先知道每樣東西放哪裡） ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">畫面怎麼排：標題、圖片、字幕</h2>
      <p class="text-slate-600 mt-2 text-lg">我們<b>統一做直式影片</b>（9：16，像手機拿直看）。先看老師做好的畫面，知道每一樣東西要放哪裡，再開始做。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">老師的示範畫面</p>
      <div class="mt-3">@@LS@@</div>
      <ul class="mt-4 space-y-3 text-lg text-slate-700">
        <li><b class="text-amber-800">上方：標題區</b>。你的影片標題，<b>從頭到尾都在最上面</b>，每一句都看得到。</li>
        <li><b class="text-sky-800">中間：圖片區</b>。這一句台詞的圖片或短影片。</li>
        <li><b class="text-emerald-800">下方：字幕區</b>。現在播到的那一句台詞。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">位置和大小要固定，才不會忽大忽小</p>
      <div class="mt-3">@@LSVG@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li><b>標題</b>只做一個，放在最上面，不要每一句各做一個。</li>
        <li><b>字幕</b>每一句的大小、位置都一樣。</li>
        <li><b>圖片</b>每一張都放在中間的圖片區，大小一樣。</li>
        <li>圖片不要蓋住標題和字幕。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-violet-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="ratio"></span></div>
      <div id="ratioOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@LS@@', LAYOUT_SHOT).replace('@@LSVG@@', _layout_svg())

# ---------- 步驟 6：找素材 ----------
FIND_SHOT = shot('L11_canva_元素搜尋.jpg', 1536, 674, [
    ('box', 14, 148, 44, 58), ('num', 1, 84, 164),
    ('box', 88, 74, 328, 56), ('num', 2, 442, 92),
    ('box', 88, 146, 320, 30), ('num', 3, 442, 164)],
    'Canva 左邊按元素，搜尋框打關鍵字，下面可以看圖像、影片、照片', 900)
GOOGLE_SHOT = shot('L11_google_大小.jpg', 1536, 730, [
    ('box', 652, 104, 52, 26), ('num', 1, 632, 117),
    ('box', 645, 146, 222, 30), ('num', 2, 628, 161),
    ('box', 876, 176, 114, 30), ('num', 3, 1012, 191)],
    'Google 圖片：按工具，再按大小，選大型', 900)


def _ratio_find_svg():
    # 左：橫向的圖，寬度剛好放滿圖片區；右：太小的圖放大後一格一格（模糊）
    s = '<svg viewBox="0 0 700 250" class="w-full max-w-[700px] mx-auto" role="img" aria-label="橫向的圖放進圖片區剛好；小圖放大會變模糊">'
    s += '<rect x="30" y="10" width="130" height="230" fill="#FFF8EC" stroke="#94A3B8" stroke-width="3"/>'
    s += '<rect x="36" y="16" width="118" height="22" fill="#FDE68A"/><text x="95" y="32" font-size="13" text-anchor="middle" fill="#78350F" font-weight="700">標題</text>'
    s += '<rect x="36" y="44" width="118" height="136" fill="none" stroke="#0284C7" stroke-width="2" stroke-dasharray="5 4"/>'
    s += '<rect x="36" y="76" width="118" height="72" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/><text x="95" y="118" font-size="14" text-anchor="middle" fill="#075985" font-weight="700">橫向的圖</text>'
    s += '<rect x="36" y="196" width="118" height="30" fill="#BBF7D0"/><text x="95" y="216" font-size="13" text-anchor="middle" fill="#166534" font-weight="700">字幕</text>'
    s += '<text x="95" y="244" font-size="14" text-anchor="middle" fill="#047857" font-weight="700">寬度剛好放滿</text>'
    # 像素圖
    heart = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000']
    s += '<g transform="translate(260,40)">'
    for r, row in enumerate(heart):
        for c, v in enumerate(row):
            if v == '1':
                s += '<rect x="%d" y="%d" width="20" height="20" fill="#E11D48"/>' % (c * 20, r * 20)
    s += '</g><text x="340" y="215" font-size="15" text-anchor="middle" fill="#BE123C" font-weight="700">小圖放大：一格一格，模糊</text>'
    s += '<g transform="translate(480,40)"><path d="M80 140 C-10 70 30 0 80 40 C130 0 170 70 80 140 Z" fill="#E11D48"/></g>'
    s += '<text x="560" y="215" font-size="15" text-anchor="middle" fill="#047857" font-weight="700">大圖放大：還是很清楚</text>'
    return s + '</svg>'


FIND_SITES = '''<div class="grid sm:grid-cols-2 gap-4">
        <a href="https://www.flaticon.com/" target="_blank" rel="noopener" class="block bg-amber-50 hover:bg-amber-100 border-4 border-amber-300 rounded-2xl p-3 no-underline">
          <img src="assets/L11_site_flaticon.jpg" alt="Flaticon 網站首頁" style="width:100%;display:block;border:2px solid #94A3B8;border-radius:10px">
          <p class="cute text-xl font-extrabold text-amber-800 m-0 mt-2">Flaticon</p>
          <p class="text-lg text-slate-700 mt-1">各種<b>小圖示、貼紙風</b>的圖案。搜尋用<b>英文關鍵字</b>比較找得到。</p>
          <p class="text-base font-bold text-amber-800 mt-2">點這張圖，開新視窗 →</p>
        </a>
        <a href="https://www.irasutoya.com/" target="_blank" rel="noopener" class="block bg-rose-50 hover:bg-rose-100 border-4 border-rose-300 rounded-2xl p-3 no-underline">
          <img src="assets/L11_site_irasutoya.jpg" alt="いらすとや 網站首頁" style="width:100%;display:block;border:2px solid #94A3B8;border-radius:10px">
          <p class="cute text-xl font-extrabold text-rose-800 m-0 mt-2">いらすとや（Irasutoya）</p>
          <p class="text-lg text-slate-700 mt-1">日本的<b>可愛插畫</b>，人物、動物、生活用品都有。左邊「Search in English」可以用<b>英文</b>搜尋。</p>
          <p class="text-base font-bold text-rose-800 mt-2">點這張圖，開新視窗 →</p>
        </a>
      </div>'''

STEP_FIND = '''
  <!-- ===== 步驟 6：用關鍵字找素材 ===== -->
  <section class="step hidden" data-step="6">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">照關鍵字，找每一句的素材</h2>
      <p class="text-slate-600 mt-2 text-lg">打開你的台詞表文件，看每一句下面的<b>關鍵字</b>，拿去搜尋。<b>每一句至少找 1 個素材</b>（圖片或短影片），一句最多放 2 個。下面有三個地方可以找，挑你好找的。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">先看：要找什麼樣的圖</p>
      <div class="mt-3">@@RS@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>圖片要放在畫面中間，所以盡量找<b>橫向</b>的圖（橫著比較寬），放進去寬度剛好。</li>
        <li><b>圖的尺寸越大，畫質越好</b>：小圖放大會一格一格、變模糊；大圖放大還是很清楚。所以找圖時要挑<b>大張</b>的。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 1　Canva 元素（先從這裡找）</p>
      <div class="mt-3">@@FS@@</div>
      <ol class="mt-4 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 Canva，進到你自己的影片專案。</li>
        <li>左邊工具列按「<b>元素</b>」（①），在搜尋框（②）打上<b>關鍵字</b>，按 Enter。</li>
        <li>搜尋框下面可以切換<b>所有、圖像、影片、照片</b>（③），挑一個和台詞有關、看得清楚的。</li>
        <li>有<b>皇冠</b>標誌的素材要付費，<b>不要用</b>，再找別的。</li>
        <li>找不到就<b>換一個關鍵字</b>，或把中文換成英文再搜。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 2　Google 圖片</p>
      <div class="mt-3">@@GS@@</div>
      <ol class="mt-4 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>到 Google 搜尋，打上關鍵字，上面按「<b>圖片</b>」。</li>
        <li>按「<b>工具</b>」（①）→「<b>大小</b>」（②）→ 選「<b>大型</b>」（③），這樣找到的圖都是大張的，放大不會糊。</li>
        <li>點開一張圖看大圖，挑<b>橫向</b>的、清楚的。</li>
        <li>在大圖上按<b>右鍵</b> →「<b>另存圖片</b>」，存到「<b>下載</b>」資料夾。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 3　素材網站</p>
      <p class="text-lg text-slate-700 mt-1 mb-3">按下面的卡片會<b>開新視窗</b>。找到喜歡的圖，一樣按右鍵「另存圖片」。存圖前先看一下網站上的使用說明。</p>
      @@SITES@@
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>素材</b>：放進影片的圖片、插圖、短影片。</li>
        <li><b>橫向</b>：圖橫著比較寬。</li>
        <li><b>畫質</b>：圖清不清楚。圖的尺寸越大，放大後畫質越好。</li>
      </ul>
    </div>
    <div class="bg-amber-50 border-4 border-amber-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">找素材前先看一下</p>
      <ul class="mt-2 space-y-1 text-lg text-slate-700 list-disc pl-6">
        <li>選<b>清楚、看得懂</b>的，要跟那一句台詞有關。</li>
        <li>整支影片盡量用<b>同一種風格</b>（都用照片，或都用插畫），看起來比較整齊。</li>
        <li>不要用有<b>同學、老師</b>臉孔的照片，也不要用看得出品牌、商標的圖。</li>
        <li>找不到想要的，就選一張<b>和你的主題相關</b>的素材，不用每句都完美。</li>
      </ul>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@RS@@', _ratio_find_svg()).replace('@@FS@@', FIND_SHOT).replace('@@GS@@', GOOGLE_SHOT).replace('@@SITES@@', FIND_SITES)

# ---------- 步驟 7：放進素材 ----------
UPLOAD_SHOT = shot('L11_canva_上傳.jpg', 440, 354, [
    ('box', 8, 296, 56, 70), ('num', 1, 86, 318),
    ('box', 88, 81, 284, 42), ('num', 2, 404, 102)],
    'Canva 左邊按上傳，再按上傳檔案', 440)
SHAPE_SHOT = shot('L11_canva_形狀.jpg', 1536, 730, [
    ('box', 14, 148, 44, 58), ('num', 1, 84, 164),
    ('box', 96, 308, 86, 98), ('num', 2, 200, 330)],
    'Canva 左邊按元素，再按形狀', 900)

STEP_PUT = '''
  <!-- ===== 步驟 7：用形狀定位，把素材放進 Canva ===== -->
  <section class="step hidden" data-step="7">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">用形狀定位，把素材放進 Canva</h2>
      <p class="text-slate-600 mt-2 text-lg">先做一個<b>形狀</b>當「圖片區」的記號，每一張圖都調成<b>和形狀一樣大</b>，這樣每一句的圖大小、位置就會一樣。<b>每一句至少 1 個素材，最多 2 個。</b></p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">看老師示範：用形狀定位</p>
      <video class="w-full max-w-[560px] mx-auto rounded-2xl bg-slate-900 mt-3" src="assets/L11_形狀定位.mp4" poster="assets/L11_形狀定位_封面.jpg" controls playsinline preload="none"></video>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">第一步　做定位用的形狀（只做一次）</p>
      <div class="mt-3">@@SH@@</div>
      <ol class="mt-4 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>左邊按「<b>元素</b>」（①）→「<b>形狀</b>」（②），點一個<b>方形</b>放進畫面。</li>
        <li>把方形調成<b>圖片區</b>的大小：<b>寬度和畫面一樣寬</b>，放在<b>標題下面、字幕上面</b>。拖<b>四個角</b>調大小，拖<b>中間</b>移動。</li>
        <li>把形狀改成<b>淺灰色</b>，圖片放上去以後才看得清楚。</li>
        <li>看<b>時間軸</b>：形狀是一個片段，把它的<b>右邊邊緣</b>拖到最後，讓它和標題一樣長。<b>標題也要一直到最後</b>，整支影片都在最上面。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">第二步　一句一句放圖</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>先把時間軸的<b>播放頭</b>拖到<b>那一句字幕</b>上，畫面就會出現那一句。</li>
        <li><b>Canva 元素</b>找到的：直接<b>點一下</b>素材，它就會放進畫面。</li>
        <li><b>Google 圖片、素材網站</b>存下來的：左邊按「<b>上傳</b>」（下圖①）→「<b>上傳檔案</b>」（②），選剛剛存的圖；再<b>點一下</b>上傳好的圖，放進畫面。</li>
        <li>拖圖的<b>四個角</b>調整大小（不會變形），讓圖的<b>寬度和形狀一樣寬</b>，再把圖移到<b>形狀的位置</b>。</li>
        <li>圖太高、超出形狀的部分，<b>連點兩下</b>圖，把多的裁掉。</li>
        <li>看<b>時間軸</b>：新放進來的素材會多出一個片段。要和那句字幕<b>上下對齊</b>；沒對齊，就拖素材片段的<b>左右邊緣</b>，讓它和字幕一樣長。</li>
        <li>一句放 2 個素材時，兩個<b>不要重疊</b>，各放一邊。</li>
        <li>每放完一句，按<b>預覽</b>看一下，標題、字幕和素材都看得到才換下一句。</li>
      </ol>
      <div class="mt-4">@@US@@</div>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>形狀</b>：Canva 裡的方形、圓形等圖案，這裡用來當「圖片放哪裡」的記號。</li>
        <li><b>上傳</b>：把電腦裡存好的圖，送進 Canva 來用。</li>
        <li><b>裁切</b>：把圖多出來的部分剪掉。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-violet-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="put"></span></div>
      <div id="putOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@SH@@', SHAPE_SHOT).replace('@@US@@', UPLOAD_SHOT)


# ---------- 步驟 7：檢查、繳交 ----------
STEP_SUBMIT = '''
  <!-- ===== 步驟 7：自己檢查，再繳交 ===== -->
  <section class="step hidden" data-step="7">
    <div class="bg-white border-4 border-indigo-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-indigo-700 m-0">自己檢查，再繳交</h2>
      <p class="text-slate-600 mt-2 text-lg">回到你的台詞表文件，自己看一遍，再按繳交。</p>
    </div>
    <div class="bg-white border-4 border-indigo-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h3 class="cute text-xl font-extrabold text-indigo-700 m-0">繳交前自己檢查</h3>
      <div class="flex items-center gap-2 flex-wrap mt-1"><span class="qtypeSlot" data-qid="chk"></span></div>
      <div id="chkOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="bg-white border-4 border-indigo-300 rounded-3xl p-5 shadow-sm text-center mt-6">
      <h2 class="cute text-xl font-extrabold text-indigo-700 mb-1">繳交學習單</h2>
      <p class="text-sm text-slate-500 mb-3">確定都填好了嗎？按下面按鈕交給老師（可以重交，會覆蓋前一次）。</p>
      <button id="submitBtn" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white cute text-xl font-extrabold rounded-2xl py-3">繳交學習單</button>
      <p id="submitStat" class="text-sm font-bold mt-3 min-h-[20px]"></p>
    </div>

    <div id="rewardBox" class="hidden text-center bg-gradient-to-b from-indigo-100 to-sky-100 border-4 border-indigo-300 rounded-3xl p-7 mt-6">
      <div class="text-6xl mb-2 pop"></div>
      <h2 class="cute text-3xl font-extrabold text-indigo-700">恭喜你已經做完今日的作業，可以遊玩！</h2>
      <div class="flex flex-wrap gap-3 justify-center mt-4">
        <a href="@@PORTAL@@" target="_blank" rel="noopener" class="cute inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-2xl font-extrabold rounded-2xl px-10 py-4">電腦教室遊戲網站</a>
      </div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@PORTAL@@', PORTAL)


def renum(s, n):
    s = re.sub(r'data-step="\d+"', 'data-step="%d"' % n, s, count=1)
    return re.sub(r'<section class="step( hidden)?"', '<section class="step' + (' hidden' if n > 1 else '') + '"', s, count=1)


ORDER = [STEP_BACK, STEP_OPEN, STEP_TIME, STEP_LAYOUT, STEP_TYPE, STEP_FIND, STEP_PUT, STEP_SUBMIT]
NAMES = ['拿回台詞表', '開專案認識面板', '影片剪輯與時間軸', '畫面版面', '填入台詞', '找素材', '放進素材', '檢查繳交']
BODY = NL + ''.join(renum(s, i + 1) for i, s in enumerate(ORDER)) + NL

_TEXTS = ['cat', 'hook', 'src', 'core', 'vtitle'] + ['%s%d' % (p, i) for p in 'sg' for i in range(1, M.MAXR + 1)]
CHOICES = {
    'back': {'opts': ['每一句台詞都拿回來了', '我順著看過一遍，台詞沒有問題'], 'multi': True, 'block': True},
    'open': {'opts': ['我打開了自己的影片專案', '專案名稱是「班級座號　影片標題」'], 'multi': True, 'block': True},
    'time': {'opts': ['我找得到時間軸、播放頭和片段', '我知道片段越長，那個東西出現越久', '我知道每一句字幕是一個片段，一句接著一句'], 'multi': True, 'block': True},
    'type': {'opts': ['每一句台詞各是一個字幕片段，一句接著一句', '每一句字幕的大小、位置都一樣', '標題拉到最後，從頭到尾都在最上面', '按預覽看過，字幕看得清楚'], 'multi': True, 'block': True},
    'ratio': {'opts': ['我說得出標題區、圖片區、字幕區各在畫面的哪裡', '我知道標題只做一個，要一直在最上面'], 'multi': True, 'block': True},
    'put': {'opts': ['我先做了一個形狀當圖片區的定位', '每一句台詞都放進了至少 1 個素材，大小和形狀一樣', '素材片段和那句字幕在時間軸上是上下對齊的'], 'multi': True, 'block': True},
    'chk': {'opts': ['標題從頭到尾都在最上面，字幕在下面', '每一句字幕的大小、位置都一樣', '每一句都有至少 1 個素材，大小和位置整齊', '素材沒有蓋住標題和字幕', '按預覽看過，標題、字幕和素材都看得清楚'], 'multi': True, 'block': True},
}
CFG = {
    'ws': 'g5-L11', 'lessonPath': 'g5/L11', 'title': 'Canva 做直式影片', 'stateKey': 'g5L11flow',
    'steps': NAMES,
    'reveals': [], 'revealOf': {}, 'autoFb': [], 'textSettings': [],
    'qtypes': {'back': 'experience', 'open': 'experience', 'time': 'experience', 'type': 'experience', 'ratio': 'experience',
               'put': 'experience', 'chk': 'experience', 'scriptAll': 'open'},
    'choices': CHOICES,
    'texts': _TEXTS,
    'patterns': {},
    'openQtexts': {'scriptAll': '我的台詞表（每一句台詞）。'},
}

HOOKS = r'''
  var MAXR=@@MAXR@@,DEFSEG='@@DEFSEG@@',OLDSEG='qqeeeecc';
  var SEGI={q:['①','開頭（Hook）','rose','開頭'],e:['②','主體（Body）','sky','主體'],c:['③','行動呼籲（CTA）','emerald','行動呼籲']},SEGO=['q','e','c'];
  // 每一句是一個「欄位」s1..s12，屬於哪一段記在 g1..g12（q 開頭／e 主體／c CTA），o 是排序用的序號
  function slots(){
    var out=[];
    SEGO.forEach(function(sg){
      var a=[];for(var i=1;i<=MAXR;i++)if(state['g'+i]===sg)a.push(i);
      a.sort(function(x,y){return ((+state['o'+x]||x)-(+state['o'+y]||y))||(x-y);});
      out=out.concat(a);
    });
    return out;
  }
  function textOf(i){return String(state['s'+i]||'').trim();}
  function nS(){return slots().filter(function(i){return textOf(i);}).length;}
  function segCount(sg){return slots().filter(function(i){return state['g'+i]===sg&&textOf(i);}).length;}
  function ensureSegs(){
    var any=false,k;for(k=1;k<=MAXR;k++)if(state['g'+k]){any=true;break;}
    if(!any){for(k=1;k<=DEFSEG.length;k++)state['g'+k]=DEFSEG.charAt(k-1);}   // 什麼都沒拿到：給空白表格（開頭2、主體4、行動呼籲1），自己打字
    for(var i=1;i<=MAXR;i++)if(!state['g'+i]&&String(state['s'+i]||'').trim())state['g'+i]=OLDSEG.charAt(i-1)||'e';}
  function agg(){
    var out=[],n=0;
    slots().forEach(function(i){var v=textOf(i);if(v){n++;out.push(n+'.（'+SEGI[state['g'+i]][3]+'）'+v);}});
    state.scriptAll=out.join(String.fromCharCode(10));
  }
  H.stepDone=function(n){
    var a=function(k){return state[k]!=null&&(Array.isArray(state[k])?state[k].length>0:filled(state[k]));};
    var nm=STEP_NAMES[n-1];
    if(nm==='拿回台詞表')return nS()>=1&&a('back')&&n!==curStep;
    if(nm==='開專案認識面板')return a('open')&&n!==curStep;
    if(nm==='影片剪輯與時間軸')return a('time')&&n!==curStep;
    if(nm==='填入台詞')return a('type')&&n!==curStep;
    if(nm==='放進素材')return a('put')&&n!==curStep;
    if(nm==='畫面版面')return a('ratio')&&n!==curStep;
    return null;   // 只閱讀的步驟、最後的繳交：看過就算完成
  };
  H.report=function(){
    return ['台詞：拿回 '+nS()+' 句（開頭 '+segCount('q')+'、主體 '+segCount('e')+'、CTA '+segCount('c')+'）',
      '影片標題：'+(String(state.vtitle||'').trim()||'還沒寫'),
      '自查表：已勾 '+((state.chk||[]).length)+' 項（共 5 項）'];
  };
  H.showAnswers=function(){};
  H.clear=function(){
    ['back','open','time','type','ratio','put','chk'].forEach(function(k){state[k]=[];});
    C.texts.forEach(function(k){state[k]='';});
    for(var i=1;i<=MAXR;i++)delete state['o'+i];
    ensureSegs();agg();
  };

  function topicLines(){return '類型：'+(state.cat||'')+'\n開頭句：'+(state.hook||'')+'\n來源網址：'+(state.src||'')+'\n核心訊息：'+(state.core||'');}
  function tplText(){
    var t='我的台詞表\n影片標題：'+(state.vtitle||''),n=0;
    slots().forEach(function(i){n++;var g=SEGI[state['g'+i]];t+='\n\n第 '+n+' 句（'+g[0]+g[3]+'）：'+(state['s'+i]||'')+'\n關鍵字：\n素材來源：';});
    return t;
  }
  function projName(){
    var i;try{i=getIdentity();}catch(e){return '';}
    if(!identityValid(i))return '';
    var p2=function(x){x=String(x).trim();return x.length<2?('0'+x):x;};
    return String(i.grade).trim()+p2(i.className)+p2(i.studentId)+' '+(String(state.vtitle||'').trim()||'影片標題');
  }
  function workHas(){return nS()>0||filled(state.vtitle);}
  function say(el,msg,tone){if(!el)return;el.className=el.className.replace(/ ?text-(rose|amber|emerald|indigo)-600/g,'')+' text-'+tone+'-600';el.textContent=msg;}
  function copyText(text,btn){
    var old=btn.textContent;
    function done(){btn.textContent='已複製';setTimeout(function(){btn.textContent=old;},2000);}
    function fallback(){
      var ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');done();}catch(e){btn.textContent='請按 Ctrl+C 複製';}
      document.body.removeChild(ta);
    }
    try{navigator.clipboard.writeText(text).then(done,fallback);}catch(e){fallback();}
  }

  // ===== 台詞表（拿回來後可以改字；不能新增、刪除，段落結構照上一節）=====
  var lastSig=null;
  function buildRows(){
    var host=$('scriptRows');if(!host)return;
    var sl=slots(),sig=sl.map(function(i){return i+state['g'+i];}).join(',');
    if(sig===lastSig&&host.children.length===sl.length)return;
    lastSig=sig;host.innerHTML='';
    if(!sl.length){host.innerHTML='<p class="text-lg text-slate-500">還沒有台詞。填好年級、班級、座號，按上面的「讀取拿回」。</p>';return;}   // 實際上 ensureSegs 會先給空白表格
    sl.forEach(function(i,n){
      var g=SEGI[state['g'+i]],row=document.createElement('div');
      row.className='flex items-start gap-2 flex-wrap';
      row.innerHTML='<span class="shrink-0 inline-block bg-'+g[2]+'-100 border-2 border-'+g[2]+'-300 text-'+g[2]+'-800 rounded-full px-2.5 py-0.5 text-sm font-bold">'+g[0]+g[1]+'　第 '+(n+1)+' 句</span>'
        +'<div class="flex-1 min-w-[14rem]"><input id="s'+i+'" data-k="s'+i+'" type="text" autocomplete="off" maxlength="40" class="fld ans text-lg"></div>'
        +'<button type="button" data-delrow="'+i+'" class="ans shrink-0 text-slate-500 hover:text-rose-600 font-bold px-2 py-1" title="刪掉這一句">刪除</button>';
      var inp=row.querySelector('input');inp.value=state['s'+i]||'';
      inp.addEventListener('input',function(){state['s'+i]=inp.value;save();renderFeedback();if(H.changed)H.changed('s'+i);});
      host.appendChild(row);
    });
  }
  var fullMsg=false;
  function addRow(sg){
    var free=0,i,m=MAXR;
    for(i=1;i<=MAXR;i++){if(state['g'+i])m=Math.max(m,+state['o'+i]||i);else if(!free)free=i;}
    if(!free){fullMsg=true;H.render();return;}
    fullMsg=false;state['g'+free]=sg;state['s'+free]='';state['o'+free]=m+1;
    save();buildRows();H.render();
    var inp=$('s'+free);if(inp)inp.focus();
  }
  function delRow(i){
    if(textOf(i)&&!confirm('這一句已經寫了字，確定要刪掉嗎？'))return;
    fullMsg=false;state['g'+i]='';state['s'+i]='';delete state['o'+i];
    save();buildRows();H.render();
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('[data-addseg]');if(a){addRow(a.dataset.addseg);return;}
    var d=e.target.closest&&e.target.closest('[data-delrow]');if(d)delRow(+d.dataset.delrow);
  });
  document.querySelectorAll('[data-addseg]').forEach(function(b){b.classList.add('ans');});
  H.hasContent=function(){return workHas()||filled(state.hook)||filled(state.core);};
  H.render=function(){
    ensureSegs();agg();buildRows();kwPromptRender();
    var t=$('tplText');if(t)t.textContent=tplText();
    var pn=$('projName');if(pn)pn.textContent=projName()||'先在最上面填好年級、班級、座號';
    var sc=$('scriptCount');
    if(sc){var n=nS();sc.textContent=n?('目前有 '+n+' 句（開頭 '+segCount('q')+'、主體 '+segCount('e')+'、行動呼籲 '+segCount('c')+'）'+(filled(state.vtitle)?'。':'，影片標題還沒寫。')+(fullMsg?'　最多 '+MAXR+' 句，不能再新增了。':'')):'';}
  };
  // 步驟 4：選一句台詞，組出「找畫面的關鍵字」提示詞，可複製
  var kwSig=null;
  function kwPromptRender(){
    var sel=$('kwPick'),box=$('kwPrompt');if(!sel||!box)return;
    var sl=slots(),sig=sl.join(',');
    if(sig!==kwSig){
      kwSig=sig;var cur=sel.value;sel.innerHTML='';
      sl.forEach(function(i,n){var o=document.createElement('option');o.value=i;o.textContent='第 '+(n+1)+' 句';sel.appendChild(o);});
      if(cur&&sl.indexOf(+cur)>=0)sel.value=cur;
    }
    var line=textOf(sel.value||sl[0]),vt=String(state.vtitle||'').trim();
    box.textContent='我在做一支短影片'+(vt?'，影片標題是「'+vt+'」':'')+'。\n我要找這句台詞的畫面，有沒有適合的關鍵字來表達？\n台詞：「'+(line||'（先在上面把這一句台詞填好）')+'」\n請給我 3 組關鍵字，每組 1～2 個詞，要能拿去 Google 圖片搜尋，找到看得見的畫面。台詞裡如果有指定的動物、作品或運動，每一組都要加上去。';
  }
  if($('kwPick'))$('kwPick').addEventListener('change',kwPromptRender);
  if($('kwPromptCopy'))$('kwPromptCopy').onclick=function(){copyText($('kwPrompt').textContent,this);};
  H.changed=function(){H.render();};
  ['idGrade','idClass','idStudent'].forEach(function(id){var e=$(id);if(e)e.addEventListener('input',function(){H.render();});});

  // ===== 拿回上一節的內容：L09 存的台詞（studentWork g5-L09__年-班-號__script）→ L09 進度 → L08 進度 → L07 主題；這節自己存的優先 =====
  function wid(i,ws,kind){return ws+'__'+i.grade+'-'+i.className+'-'+i.studentId+'__'+kind;}
  function getDoc(i,ws,kind){return db.collection('studentWork').doc(wid(i,ws,kind)).get();}
  function fetchPrev(i){
    return authResolved.then(function(){return ensureAuth();}).then(function(){return getDoc(i,'g5-L11','script');}).then(function(d0){
      if(d0.exists)return {sc:(d0.data()||{}).data||{}};
      return getDoc(i,'g5-L10','script').then(function(dx){
      if(dx.exists)return {sc:(dx.data()||{}).data||{}};
      return getDoc(i,'g5-L09','script').then(function(d1){
        if(d1.exists)return {sc:(d1.data()||{}).data||{}};
        return getDoc(i,'g5-L09','progress').then(function(d2){
          var st=d2.exists?(((d2.data()||{}).data||{}).state):null;
          if(st&&(st.s1||st.s2||st.cat))return {st:st};
          return getDoc(i,'g5-L08','progress').then(function(d3){
            var s3=d3.exists?(((d3.data()||{}).data||{}).state):null;
            if(s3)return {st:s3};
            return getDoc(i,'g5-L07','topic').then(function(d4){return d4.exists?{d:(d4.data()||{}).data||{}}:null;});
          });
        });
      });
      });
    });
  }
  function applyPrev(r){
    var x;
    function clearRows(){for(x=1;x<=MAXR;x++){state['g'+x]='';state['s'+x]='';delete state['o'+x];}}
    if(r.sc){
      var d=r.sc;
      ['cat','hook','src','core','vtitle'].forEach(function(k){if(d[k]!=null)state[k]=d[k];});
      clearRows();
      if(d.slots){d.slots.forEach(function(q,n){x=n+1;if(x>MAXR)return;state['g'+x]=q.g||'';state['s'+x]=q.s||'';if(q.o)state['o'+x]=q.o;});}
      else{(d.rows||[]).forEach(function(q,n){x=n+1;if(x>MAXR)return;state['g'+x]=OLDSEG.charAt(n)||'e';state['s'+x]=q.s||'';});}
    }else if(r.st){
      ['cat','hook','src','core','vtitle'].forEach(function(k){state[k]=r.st[k]==null?'':r.st[k];});
      clearRows();
      for(x=1;x<=MAXR;x++){state['g'+x]=r.st['g'+x]||'';state['s'+x]=r.st['s'+x]||'';if(r.st['o'+x])state['o'+x]=r.st['o'+x];}
    }else{state.cat=r.d.cat||'';state.hook=r.d.hook||'';state.src=r.d.src||'';state.core=r.d.core||'';}
  }
  function scriptData(){
    var d={cat:state.cat||'',hook:state.hook||'',src:state.src||'',core:state.core||'',vtitle:state.vtitle||'',slots:[]};
    for(var i=1;i<=MAXR;i++){var r={g:state['g'+i]||'',s:state['s'+i]||''};if(state['o'+i])r.o=+state['o'+i];d.slots.push(r);}
    return d;
  }
  function saveWork(i){
    return authResolved.then(function(){return ensureAuth();}).then(function(){
      return db.collection('studentWork').doc(wid(i,WS,'script')).set({worksheetId:WS,kind:'script',grade:i.grade,className:i.className,studentId:i.studentId,data:scriptData(),text:String(state.scriptAll||'').slice(0,1500),updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
    });
  }
  H.afterSubmit=function(i){if(workHas())saveWork(i).catch(function(e){console.warn('存台詞失敗',e);});};
  // 「讀取拿回」找不到這節的進度時，改讀上一節（L09 的台詞，再往前 L09 進度、L08 進度、L07 主題）
  H.fallbackLoad=function(i){
    return fetchPrev(i).then(function(r){
      if(!r){ckSay('還沒有找到你之前存的台詞。請老師幫忙，或回上一節的學習單補好再來。','amber');return;}
      if(workHas()&&!confirm('找到了你之前存的內容。要用它換掉現在的內容嗎？'))return;
      applyPrev(r);save();renderAll();ckSay('✓ 已拿回你之前存的主題和台詞表。','emerald');
    });
  };
  // 身分填好、而且這節的內容還是空的，就自動拿一次（不會蓋掉學生已經有的）
  function autoLoad(){
    var i=getIdentity();if(!identityValid(i)||!db||workHas())return;
    fetchPrev(i).then(function(r){if(!r||workHas())return;applyPrev(r);save();renderAll();ckSay('✓ 已自動拿回你之前存的主題和台詞表。','emerald');}).catch(function(e){console.warn('自動拿回失敗',e);});
  }
  document.addEventListener('change',function(e){if(e.target&&/^id(Grade|Class|Student)$/.test(e.target.id))autoLoad();});
  fbReady.then(function(){return authResolved;}).then(autoLoad).catch(function(){});

  if($('tplCopy'))$('tplCopy').onclick=function(){copyText(tplText(),this);};
  if($('projCopy'))$('projCopy').onclick=function(){var p=projName();if(p)copyText(p,this);};
  H.render();
'''.replace('@@MAXR@@', str(M.MAXR)).replace('@@DEFSEG@@', M.DEFAULT_SEGS)

SPEC = {
    'summary': '拿回台詞表；在 Canva 開專案、認識面板；認識影片剪輯與時間軸（片段、播放頭）；把台詞一句一個片段填成字幕；認識直式畫面版面；用關鍵字找素材（Canva 元素、Google 圖片）並放進每一句；自己檢查後繳交。',
    'questions': [
        {'qid': 'scriptAll', 'prompt': '我的完整台詞表（貼進文件的內容，每句下面有關鍵字）。', 'mode': 'checklist',
         'checks': [{'desc': '拿回的台詞表有影片標題和每一句台詞，沒有少句', 'pts': 13}]},
    ],
    'scoring': {'base': 100, 'floor': 80, 'deduction': 1, 'itemPoints': {}},
}

_EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-⛿✀-➿⬀-⯿️‍]')
_KEEP = '✓✔☐☑★☆'


def strip_emoji(html):
    return ''.join(ch for ch in html if not (_EMOJI.match(ch) and ch not in _KEEP))


raw = io.open(SKEL, encoding='utf8', newline='').read()
t = raw.replace('\r\n', '\n')


def sub1(pat, repl, s, flags=re.S):
    new, n = re.subn(pat, lambda m: repl, s, count=1, flags=flags)
    assert n == 1, pat
    return new


t = sub1(r'<title>.*?</title>', '<title>Canva 做直式影片｜L11 教學活動</title>', t)
t = sub1(r'<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">.*?</h1>',
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">Canva 開專案、認識時間軸、放進台詞和素材</h1>', t)
t = sub1(r'<p class="text-sm text-slate-500 mt-2">L06 Docs[^<]*</p>',
         '<p class="text-sm text-slate-500 mt-2">L11 Canva 時間軸・填入台詞・找素材放進去 · 教學活動流程</p>', t)
i = t.index('  </header>\n') + len('  </header>\n')
j = t.index('  <footer')
t = t[:i] + strip_emoji(BODY) + '\n' + t[j:]
t = sub1(r'<footer class="text-center text-xs text-slate-400 mt-8 pb-2">.*?</footer>',
         '<footer class="text-center text-xs text-slate-400 mt-8 pb-2">老師設定與檢視：在網址列加上 <code class="bg-slate-200 rounded px-1">#admin</code> 後重新整理。</footer>', t)
t = sub1(r'  var C=\{.*?\};\n', '  var C=' + json.dumps(CFG, ensure_ascii=False) + ';\n', t)
a = t.index('// ===== 複製七個欄位')
a = t.rfind('\n', 0, a) + 1
b = t.index('// ===== 作答狀態（localStorage 暫存）')
b = t.rfind('\n', 0, b) + 1
t = t[:a] + HOOKS + '\n' + t[b:]
t = t.replace("已儲存，學生繳交後就會看到按鈕", "已儲存，學生馬上就會看到按鈕")
t = M.ckpt.patch_submit(t)   # 繳交區塊換成支援「先繳交（存檔）」的版本
t = sub1(r'<script type="application/json" id="grading-spec">\n.*?\n</script>',
         '<script type="application/json" id="grading-spec">\n' + json.dumps(SPEC, ensure_ascii=False, indent=2) + '\n</script>', t)

os.makedirs(OUTDIR, exist_ok=True)
io.open(OUT, 'w', encoding='utf8', newline='\r\n').write(t)
print('wrote', OUT, len(t) // 1024, 'KB')
