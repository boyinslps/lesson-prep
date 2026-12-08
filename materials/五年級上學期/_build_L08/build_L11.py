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




_SSIDX = json.load(io.open(os.path.join(OUTDIR, 'assets', '步圖', 'index.json'), encoding='utf8'))


def ss(name):
    """可切換的步驟圖（stepshow 元件）：上一張／下一張、縮圖、點圖放大、←→ 鍵"""
    return '<div class="ss" data-ss data-imgs=\'%s\'></div>' % json.dumps(_SSIDX[name], ensure_ascii=False).replace("'", '&#39;')

GEM_URL = 'https://gemini.google.com/gem/12cBGlj2sHhJqrxkA1daqemMUBT6mYEvv?usp=sharing'   # 老師 2026-12-01 提供（貼上時中間有換行空格，已去掉）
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
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">完整台詞表，一鍵複製</p>
      <p class="text-lg text-slate-600 mt-1">主題、影片標題和每一句台詞都排好了，每句下面留了「關鍵字」。</p>
      <button type="button" id="tplCopy" class="mt-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-2xl font-extrabold rounded-2xl px-4 py-4">複製完整台詞表</button>
      <p class="text-base text-slate-500 mt-2">看到有錯，直接改上面的欄位，再按一次複製。</p>
    </div>
    <div class="bg-rose-50 border-4 border-rose-400 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-2xl font-extrabold text-rose-700 m-0 leading-snug">還沒完成台詞的同學：請把台詞表複製給 Gemini，照著它的步驟把台詞完成，再寫回上面的欄位。</p>
      <a href="@@GEMURL@@" target="_blank" rel="noopener" class="cute mt-4 inline-block bg-rose-600 hover:bg-rose-700 text-white text-2xl font-extrabold rounded-2xl px-8 py-4">打開 Gemini 台詞小幫手 ↗</a>
      <p class="text-lg text-slate-700 mt-3">做法：<b>複製完整台詞表</b> → 貼給 Gemini → 照它問的一步一步做 → 做好以後，把台詞<b>自己打進上面的欄位</b>。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">打開關鍵字文件</p>
      <p class="text-lg text-slate-600 mt-1">關鍵字寫在老師給你的那份文件裡，下一節找素材才會用到。</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 <b>Google Classroom</b>，找到老師貼的作業，像下面這樣，<b>點它</b>。
          <div class="mt-2"><img src="assets/Classroom_作業貼文.png" alt="Classroom 的動態消息：老師張貼了一份新作業" class="w-full max-w-[640px] rounded-2xl border-2 border-slate-200 bg-slate-100"></div></li>
        <li>在作業裡，找到「<b>我的作業</b>」，點裡面<b>你自己的那份文件</b>。</li>
        <li>文件裡每一句台詞下面的<b>「關鍵字」</b>，就是下一節找素材要搜尋的字。<b>還沒有貼台詞表</b>的，按上面的「複製完整台詞表」，到文件按 <b>Ctrl＋V</b> 貼上，再自己寫關鍵字。</li>
      </ol>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@CK@@', M.ckpt.CARD).replace('@@GEMURL@@', GEM_URL)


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
    <div class="bg-rose-50 border-4 border-rose-400 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">第一次用：先加入班級 Canva 團隊</p>
      <p class="text-lg text-slate-700 mt-1">用學校帳號加入團隊，才能用學校提供的 Canva 功能。<b>已經加入的同學，不用再按。</b></p>
      <a href="https://www.canva.com/brand/join?token=O5u7l6t8sRfXzjBVumWtQw&brandingVariant=edu&referrer=team-invite" target="_blank" rel="noopener" class="cute mt-3 inline-block bg-rose-600 hover:bg-rose-700 text-white text-2xl font-extrabold rounded-2xl px-8 py-4">加入班級 Canva 團隊 ↗</a>
      <p class="text-base text-slate-600 mt-2">按下去會開新視窗，用<b>學校帳號</b>登入，看到加入成功，再回到這一頁往下做。</p>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">開新專案</p>
      <p class="text-lg text-slate-700 mt-2">我們<b>統一做直式影片</b>（行動影片）。照下面的圖一張一張做：</p>
      <div class="mt-3">@@NEWV@@</div>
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
    <div class="stepnav"></div>
  </section>
'''.replace('@@PANEL@@', CANVA_PANEL).replace('@@NEWV@@', ss('開影片'))

# ---------- 步驟 3：影片剪輯與時間軸 ----------
TL_SHOT1 = shot('L11_canva_面板.jpg', 1536, 674, [
    ('box', 86, 456, 1426, 26), ('num', 1, 1492, 440),
    ('box', 88, 492, 360, 34), ('num', 2, 470, 560),
    ('num', 3, 118, 620)],
    'Canva 時間軸：上面有秒數刻度，彩色長條是片段，左邊的黑線是播放頭', 900)
TL_SHOT2 = shot('L11_canva_片段.jpg', 1536, 674, [
    ('box', 552, 70, 76, 32), ('num', 1, 590, 126),
    ('box', 450, 492, 120, 32), ('num', 2, 510, 560)],
    '點選一個片段後，上方會顯示它的長度（5.0 秒）', 900)


def _tl_svg():
    def blk(x, y, w, label, fill, stroke, tc, fs=18):
        return ('<rect x="%d" y="%d" width="%d" height="44" rx="8" fill="%s" stroke="%s" stroke-width="3"/>'
                '<text x="%d" y="%d" font-size="%d" font-weight="700" text-anchor="middle" fill="%s">%s</text>'
                % (x, y, w, fill, stroke, x + w / 2, y + 28, fs, tc, label))
    s = '<svg viewBox="0 0 640 250" class="w-full max-w-[640px] mx-auto" role="img" aria-label="標題從頭到尾；字幕一句接一句；每句的圖片和字幕上下對齊，第二句有兩張圖">'
    s += '<line x1="40" y1="30" x2="610" y2="30" stroke="#64748B" stroke-width="3"/><polygon points="610,24 622,30 610,36" fill="#64748B"/>'
    s += '<text x="40" y="20" font-size="16" font-weight="700" fill="#475569">0 秒</text><text x="560" y="20" font-size="16" font-weight="700" fill="#475569">時間 →</text>'
    s += blk(40, 44, 530, '影片標題（從頭到尾）', '#FDE68A', '#D97706', '#78350F')
    for i, nm in enumerate(('第 1 句字幕', '第 2 句字幕', '第 3 句字幕')):
        s += blk(40 + i * 180, 104, 170, nm, '#BBF7D0', '#16A34A', '#166534')
    s += blk(40, 162, 170, '圖片 1', '#BAE6FD', '#0284C7', '#075985')
    s += blk(220, 162, 83, '圖片 2', '#BAE6FD', '#0284C7', '#075985', 15)
    s += blk(307, 162, 83, '圖片 3', '#BAE6FD', '#0284C7', '#075985', 15)
    s += blk(400, 162, 170, '圖片 4', '#BAE6FD', '#0284C7', '#075985')
    s += '<text x="320" y="238" font-size="17" font-weight="800" text-anchor="middle" fill="#BE123C">上下對齊＝同一段時間一起出現；一句也可以放 2 張圖</text>'
    return s + '</svg>'


STEP_TIME = '''
  <!-- ===== 步驟 3：影片剪輯與時間軸 ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">認識影片剪輯和時間軸</h2>
      <p class="text-slate-600 mt-2 text-lg"><b>剪輯</b>就是把一小段一小段的文字、圖片、影片<b>照順序接起來</b>，再調整每一段出現多久。Canva 用<b>時間軸</b>把這件事畫出來。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">時間軸怎麼看</p>
      <div class="mt-3">@@T1@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700">
        <li><b class="text-rose-700">①　時間刻度</b>：從左到右是影片的時間，越往右越晚。</li>
        <li><b class="text-rose-700">②　片段</b>：一個彩色長條，就是一個東西出現的那段時間。<b>越長，出現越久。</b></li>
        <li><b class="text-rose-700">③　播放頭</b>：黑色直線，停在幾秒就顯示那一秒的畫面。可以左右拖。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">剪輯就是調整片段</p>
      <div class="mt-3">@@T2@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700">
        <li><b class="text-rose-700">①　長度</b>：點一下片段，上面顯示它有幾秒，例如 <b>5.0 秒</b>。</li>
        <li><b class="text-rose-700">②　拖邊緣</b>：拖片段的<b>左右邊緣</b>，變短或變長；拖<b>中間</b>，改它出現的時間。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">你的影片會長這樣</p>
      <div class="mt-3">@@TLSVG@@</div>
      <p class="text-lg text-slate-700 mt-3">每一句字幕是<b>一個片段</b>，圖片放在<b>同一段時間</b>，就會一起出現。</p>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>剪輯</b>：把很多段接起來，再調整順序和長短。</li>
        <li><b>時間軸</b>：用橫線表示影片時間的那一條。</li>
        <li><b>片段</b>：時間軸上的一個彩色長條。</li>
        <li><b>播放頭</b>：時間軸上的黑色直線。</li>
      </ul>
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
      <p class="text-slate-600 mt-2 text-lg">先做好標題和字幕，一句一個片段。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">看老師示範</p>
      <video class="w-full max-w-[560px] mx-auto rounded-2xl bg-slate-900 mt-3" src="assets/L11_放進台詞.mp4" poster="assets/L11_放進台詞_封面.jpg" controls playsinline preload="none"></video>
    </div>
    <div class="bg-amber-50 border-4 border-amber-400 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">注意：新文字從「黑線」的位置開始</p>
      <p class="text-lg text-slate-700 mt-2">新建的字幕，<b>起始線會跟著黑線（播放頭）</b>。所以<b>每次「建立副本」下一句以前</b>，先把黑線<b>移到上一句台詞的尾端</b>，再建立副本。黑線忘了移，新的字幕就會<b>疊在前一句上面</b>。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">重點步驟</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>「<b>文字</b>」→「<b>新增文字方塊</b>」，打<b>影片標題</b>，放<b>最上面</b>。</li>
        <li>再做一個<b>字幕方塊</b>，貼上<b>一句</b>台詞，放<b>下方</b>。</li>
        <li>先把<b>播放頭（黑線）移到台詞的尾端</b>，在字幕方塊上按<b>右鍵</b> →「<b>建立副本</b>」（不用 Ctrl＋C／V），把副本的字換成下一句。</li>
        <li>做完每一句。最後把<b>標題片段的右邊</b>拖到最後，讓標題一直都在。</li>
        <li>按「<b>預覽</b>」看一遍。</li>
      </ol>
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

LAYOUT_SHOT = shot('L11_layout_demo.jpg', 575, 940, [], '示範影片的畫面：最上面是標題區，中間是圖片區，下面是字幕區', 340)

STEP_LAYOUT = '''
  <!-- ===== 步驟 4：畫面版面（在填入台詞之前，先知道每樣東西放哪裡） ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">畫面怎麼排：標題、圖片、字幕</h2>
      <p class="text-slate-600 mt-2 text-lg">我們<b>統一做直式影片</b>（9：16，像手機拿直看）。先看老師示範影片的畫面，知道每一樣東西要放哪裡，再開始做。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">示範影片的畫面</p>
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


def _px_svg():
    s = '<svg viewBox="0 0 760 270" class="w-full max-w-[760px] mx-auto" role="img" aria-label="圖片是由很多像素小方格排成；尺寸寫成寬乘高 px，HD 1080 就是 1920 乘 1080 px；格子越多放大越清楚">'
    heart = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000']
    s += '<g transform="translate(30,40)">'
    for r, row in enumerate(heart):
        for c, v in enumerate(row):
            if v == '1':
                s += '<rect x="%d" y="%d" width="22" height="22" fill="#E11D48" stroke="#FFF8EC" stroke-width="1"/>' % (c * 22, r * 22)
    s += '</g>'
    s += '<text x="118" y="22" font-size="16" font-weight="800" text-anchor="middle" fill="#334155">① 圖片是很多小方格</text>'
    s += '<text x="118" y="226" font-size="15" font-weight="700" text-anchor="middle" fill="#BE123C">每一個小方格叫一個</text>'
    s += '<text x="118" y="248" font-size="15" font-weight="700" text-anchor="middle" fill="#BE123C">像素（px）</text>'
    s += '<rect x="285" y="70" width="200" height="112" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>'
    s += '<text x="385" y="132" font-size="22" font-weight="800" text-anchor="middle" fill="#075985">1920 × 1080</text>'
    s += '<line x1="285" y1="56" x2="485" y2="56" stroke="#475569" stroke-width="2"/><text x="385" y="46" font-size="15" font-weight="700" text-anchor="middle" fill="#334155">寬：1920 個像素</text>'
    s += '<line x1="271" y1="70" x2="271" y2="182" stroke="#475569" stroke-width="2"/><text x="262" y="126" font-size="15" font-weight="700" text-anchor="end" fill="#334155">高</text><text x="262" y="146" font-size="15" font-weight="700" text-anchor="end" fill="#334155">1080</text>'
    s += '<text x="385" y="22" font-size="16" font-weight="800" text-anchor="middle" fill="#334155">② 尺寸＝寬 × 高 px</text>'
    s += '<text x="385" y="226" font-size="15" font-weight="700" text-anchor="middle" fill="#075985">HD 1080 就是</text><text x="385" y="248" font-size="15" font-weight="700" text-anchor="middle" fill="#075985">1920 × 1080 px</text>'
    s += '<text x="640" y="22" font-size="16" font-weight="800" text-anchor="middle" fill="#334155">③ 放大看清不清楚</text>'
    s += '<g transform="translate(545,60)">'
    for r, row in enumerate(heart):
        for c, v in enumerate(row):
            if v == '1':
                s += '<rect x="%d" y="%d" width="11" height="11" fill="#E11D48"/>' % (c * 11, r * 11)
    s += '</g><text x="590" y="168" font-size="15" font-weight="700" text-anchor="middle" fill="#BE123C">格子少</text><text x="590" y="188" font-size="15" font-weight="700" text-anchor="middle" fill="#BE123C">放大變糊</text>'
    s += '<g transform="translate(655,52)"><path d="M45 85 C-8 40 12 -2 45 25 C78 -2 98 40 45 85 Z" fill="#E11D48"/></g>'
    s += '<text x="700" y="168" font-size="15" font-weight="700" text-anchor="middle" fill="#047857">格子多</text><text x="700" y="188" font-size="15" font-weight="700" text-anchor="middle" fill="#047857">還是清楚</text>'
    s += '<text x="640" y="226" font-size="15" font-weight="700" text-anchor="middle" fill="#334155">所以找圖要挑</text><text x="640" y="248" font-size="15" font-weight="800" text-anchor="middle" fill="#334155">像素多（尺寸大）的</text>'
    return s + '</svg>'


FIND_SITES = '''<div class="grid sm:grid-cols-2 gap-4">
        <a href="https://www.flaticon.com/" target="_blank" rel="noopener" class="block bg-amber-50 hover:bg-amber-100 border-4 border-amber-300 rounded-2xl p-3 no-underline">
          <img src="assets/L11_site_flaticon.jpg" alt="Flaticon 網站首頁" style="width:100%;display:block;border:2px solid #94A3B8;border-radius:10px">
          <p class="cute text-lg font-extrabold text-amber-800 m-0 mt-2">Flaticon</p>
          <p class="text-base text-slate-700 mt-1">各種<b>小圖示、貼紙風</b>圖案，用<b>英文</b>搜尋。</p>
          <p class="text-base font-bold text-amber-800 mt-1">點這張圖，開新視窗 →</p>
        </a>
        <a href="https://www.irasutoya.com/" target="_blank" rel="noopener" class="block bg-rose-50 hover:bg-rose-100 border-4 border-rose-300 rounded-2xl p-3 no-underline">
          <img src="assets/L11_site_irasutoya.jpg" alt="いらすとや 網站首頁" style="width:100%;display:block;border:2px solid #94A3B8;border-radius:10px">
          <p class="cute text-lg font-extrabold text-rose-800 m-0 mt-2">いらすとや</p>
          <p class="text-base text-slate-700 mt-1">日本<b>可愛插畫</b>，左邊可以用<b>英文</b>搜尋。</p>
          <p class="text-base font-bold text-rose-800 mt-1">點這張圖，開新視窗 →</p>
        </a>
      </div>'''

STEP_FIND = '''
  <!-- ===== 步驟 6：用關鍵字找素材 ===== -->
  <section class="step hidden" data-step="6">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">照關鍵字，找每一句的素材</h2>
      <p class="text-slate-600 mt-2 text-lg">打開你的台詞表文件，看每一句下面的<b>關鍵字</b>，拿去搜尋。<b>每一句至少找 1 個素材</b>（圖片或短影片），一句最多放 2 個。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">先看：要找什麼樣的圖</p>
      <div class="mt-3">@@PX@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li><b>畫質</b>就是圖清不清楚。圖片由很多<b>像素</b>排成，尺寸寫成<b>寬 × 高 px</b>，例如 <b>1920 × 1080 px</b>。</li>
        <li>像素<b>越多</b>，<b>長和寬越大</b>，放大後越清楚；像素太少，放大就會<b>一格一格、變模糊</b>。</li>
        <li>我們常說的 <b>HD 1080</b>，就是 <b>1920 × 1080 px</b>。</li>
        <li>圖片要放在畫面中間，盡量找<b>橫向</b>的圖（橫著比較寬），放進去寬度剛好。</li>
      </ul>
    </div>
    <p class="cute text-xl font-extrabold text-sky-700 mb-2">三個辦法，挑你好找的（點一下切換）</p>
    <div class="grid grid-cols-3 gap-3 mb-4" role="tablist">
      <button type="button" class="mtab on" data-mt="1"><span class="cute text-xl font-extrabold">辦法 1</span><br>Canva 元素<br><small>先從這裡找</small></button>
      <button type="button" class="mtab" data-mt="2"><span class="cute text-xl font-extrabold">辦法 2</span><br>Google 圖片<br><small>要自己複製圖</small></button>
      <button type="button" class="mtab" data-mt="3"><span class="cute text-xl font-extrabold">辦法 3</span><br>素材網站<br><small>開新視窗</small></button>
    </div>
    <div class="mpane bg-white border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm" data-mp="1">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 1　Canva 元素</p>
      <div class="mt-3">@@SS1@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>找不到就<b>換關鍵字</b>，或把中文換成英文再搜。</li>
      </ul>
    </div>
    <div class="mpane hidden bg-white border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm" data-mp="2">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 2　Google 圖片</p>
      <div class="mt-3">@@SS2@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>挑<b>橫向</b>、清楚的大圖。</li>
        <li>放進 Canva 的方法在下一步：在圖上按<b>右鍵</b> →「<b>複製圖片</b>」。</li>
      </ul>
    </div>
    <div class="mpane hidden bg-white border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm" data-mp="3">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 3　素材網站</p>
      <p class="text-lg text-slate-700 mt-1 mb-3">點圖片卡會<b>開新視窗</b>。找到喜歡的圖，一樣按右鍵「複製圖片」。存圖前先看一下網站上的使用說明。</p>
      @@SITES@@
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>素材</b>：放進影片的圖片、插圖、短影片。</li>
        <li><b>像素（px）</b>：圖片裡一個個小方格。</li>
        <li><b>畫質</b>：圖清不清楚，像素越多越清楚。</li>
        <li><b>橫向</b>：圖橫著比較寬。</li>
      </ul>
    </div>
    <div class="bg-amber-50 border-4 border-amber-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">找素材前先看一下</p>
      <ul class="mt-2 space-y-1 text-lg text-slate-700 list-disc pl-6">
        <li>選<b>清楚、看得懂</b>的，要跟那一句台詞有關。</li>
        <li>整支影片盡量用<b>同一種風格</b>（都用照片，或都用插畫）。</li>
        <li>不要用有<b>同學、老師</b>臉孔的照片，也不要用看得出品牌、商標的圖。</li>
        <li>找不到想要的，就選一張<b>和你的主題相關</b>的素材，不用每句都完美。</li>
      </ul>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@PX@@', _px_svg()).replace('@@SS1@@', ss('canva找')).replace('@@SS2@@', ss('google找')).replace('@@SITES@@', FIND_SITES)

# ---------- 步驟 7：放進素材 ----------
SHAPE_SHOT = shot('L11_canva_形狀.jpg', 1536, 730, [
    ('box', 14, 148, 44, 58), ('num', 1, 84, 164),
    ('box', 96, 308, 86, 98), ('num', 2, 200, 330)],
    'Canva 左邊按元素，再按形狀', 900)
LOCK_SHOT = shot('L11_u2.jpg', 313, 285, [
    ('box', 86, 42, 36, 38), ('num', 1, 146, 30)],
    '點選形狀，上面按鎖頭，鎖定位置和外觀', 313)
SHAPETL_SHOT = shot('L11_u5.jpg', 1757, 775, [
    ('box', 39, 625, 433, 36), ('num', 1, 28, 612),
    ('num', 2, 500, 555)],
    '形狀在時間軸是一個片段，右邊拉到最後；播放頭停在那一刻', 900)
GRESULT_SHOT = shot('L11_u3.jpg', 1876, 867, [
    ('box', 26, 275, 296, 170), ('num', 1, 340, 300)],
    'Google 圖片搜尋結果，點一張橫向的大圖', 900)
GMENU_SHOT = shot('L11_u4.jpg', 1866, 757, [
    ('box', 1470, 626, 76, 26), ('num', 2, 1574, 639)],
    '在圖上按右鍵，選複製圖片', 900)
PASTE_SHOT = shot('L11_u6.jpg', 1748, 802, [
    ('box', 811, 154, 194, 166), ('num', 1, 1030, 237),
    ('box', 464, 578, 148, 35), ('num', 2, 640, 596)],
    '回到 Canva 按 Ctrl＋V，圖會貼在播放頭那一刻，時間軸多一個片段', 900)

STEP_PUT = '''
  <!-- ===== 步驟 7：用形狀定位，把素材放進 Canva ===== -->
  <section class="step hidden" data-step="7">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">用形狀定位，把素材放進 Canva</h2>
      <p class="text-slate-600 mt-2 text-lg">先做一個<b>形狀</b>當「圖片區」的記號，並<b>鎖定</b>它；每一張圖都調成<b>和形狀一樣大</b>，每一句的圖大小、位置就會一樣。<b>每一句至少 1 個素材，最多 2 個。</b></p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">看步驟圖（按「下一張」，或按鍵盤 ← →）</p>
      <div class="mt-3">@@PSS@@</div>
      <ol class="mt-4 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li><b>做形狀（只做一次）</b>：元素 → 形狀 → 方形，調成<b>圖片區</b>、改淺灰，按<b>鎖頭</b>鎖定，時間軸把它拉到最後。</li>
        <li><b>每一句</b>：播放頭拖到那句字幕 → Google 圖片點大圖 → 右鍵「<b>複製圖片</b>」→ 回 Canva 按 <b>Ctrl＋V</b> 貼上。</li>
        <li><b>Canva 元素</b>找到的圖，直接<b>點一下</b>就會放進來。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">第三步　調整，再預覽</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>拖圖的<b>四個角</b>調整大小（不會變形），讓圖的<b>寬度和形狀一樣寬</b>，移到<b>形狀的位置</b>。</li>
        <li>圖太高、超出形狀的部分，<b>連點兩下</b>圖，把多的裁掉。</li>
        <li>時間軸上的圖片片段，要和那句字幕<b>上下對齊</b>；沒對齊，就拖<b>左右邊緣</b>，讓它和字幕一樣長。</li>
        <li>一句放 2 個素材時，兩個<b>不要重疊</b>，各放一邊。</li>
        <li>按<b>預覽</b>，標題、字幕和素材都看得到，再換下一句。</li>
      </ol>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>形狀</b>：Canva 裡的方形、圓形等圖案，這裡當「圖片放哪裡」的記號。</li>
        <li><b>鎖定</b>：把東西固定住，不會被拖動。</li>
        <li><b>裁切</b>：把圖多出來的部分剪掉。</li>
      </ul>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@PSS@@', ss('放素材'))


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


ORDER = [STEP_BACK, STEP_OPEN, STEP_TIME, STEP_LAYOUT, STEP_TYPE, STEP_SUBMIT]  # 2026-12-08 老師：光貼字幕就一節課，找素材／放進素材（STEP_FIND、STEP_PUT）移出本節
NAMES = ['拿回台詞表', '開專案認識面板', '影片剪輯與時間軸', '畫面版面', '填入台詞', '檢查繳交']
BODY = NL + ''.join(renum(s, i + 1) for i, s in enumerate(ORDER)) + NL

_TEXTS = ['cat', 'hook', 'src', 'core', 'vtitle'] + ['%s%d' % (p, i) for p in 'sg' for i in range(1, M.MAXR + 1)]
CHOICES = {
    'chk': {'opts': ['標題從頭到尾都在最上面，字幕在下面', '每一句字幕的大小、位置都一樣', '每一句台詞都做成字幕，沒有少句', '按預覽看過，標題和字幕都看得清楚'], 'multi': True, 'block': True},
}
CFG = {
    'ws': 'g5-L11', 'lessonPath': 'g5/L11', 'title': 'Canva 做直式影片', 'stateKey': 'g5L11flow',
    'steps': NAMES,
    'reveals': [], 'revealOf': {}, 'autoFb': [], 'textSettings': [],
    'qtypes': {'chk': 'experience', 'scriptAll': 'open'},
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
    if(nm==='拿回台詞表')return nS()>=1&&n!==curStep;
    return null;   // 只閱讀的步驟、最後的繳交：看過就算完成
  };
  H.report=function(){
    return ['台詞：拿回 '+nS()+' 句（開頭 '+segCount('q')+'、主體 '+segCount('e')+'、CTA '+segCount('c')+'）',
      '影片標題：'+(String(state.vtitle||'').trim()||'還沒寫'),
      '自查表：已勾 '+((state.chk||[]).length)+' 項（共 5 項）'];
  };
  H.showAnswers=function(){};
  H.clear=function(){
    ['chk'].forEach(function(k){state[k]=[];});
    C.texts.forEach(function(k){state[k]='';});
    for(var i=1;i<=MAXR;i++)delete state['o'+i];
    ensureSegs();agg();
  };

  function topicLines(){return '類型：'+(state.cat||'')+'\n開頭句：'+(state.hook||'')+'\n來源網址：'+(state.src||'')+'\n核心訊息：'+(state.core||'');}
  function tplText(){
    var t='我的台詞表\n我的主題：\n'+topicLines()+'\n影片標題：'+(state.vtitle||'')+'\n\n台詞（關鍵字等一下在文件裡寫）：',n=0;
    slots().forEach(function(i){n++;var g=SEGI[state['g'+i]];t+='\n\n第 '+n+' 句（'+g[0]+g[3]+'）：'+(state['s'+i]||'')+'\n關鍵字：';});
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
    'summary': '拿回台詞表；在 Canva 開專案、認識面板；認識影片剪輯與時間軸（片段、播放頭）；把台詞一句一個片段填成字幕；認識直式畫面版面；自己檢查後繳交（找素材、放進素材移到下一節）。',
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
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">Canva 開專案、認識時間軸、放進台詞</h1>', t)
t = sub1(r'<p class="text-sm text-slate-500 mt-2">L06 Docs[^<]*</p>',
         '<p class="text-sm text-slate-500 mt-2">L11 Canva 時間軸・填入台詞 · 教學活動流程</p>', t)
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

_css = io.open(os.path.join(HERE, 'stepshow.css'), encoding='utf8').read()
_css += """
  .mtab{background:#E3F3FD;border:3px solid #7DD3FC;border-radius:18px;padding:10px 8px;text-align:center;font-size:1.05rem;color:#0c4a6e;cursor:pointer;line-height:1.5}
  .mtab small{font-size:.85rem;color:#475569}
  .mtab.on{background:#0284c7;border-color:#0284c7;color:#fff}.mtab.on small{color:#e0f2fe}
"""
_js = io.open(os.path.join(HERE, 'stepshow.js'), encoding='utf8').read()
_js += """
(function(){var tabs=document.querySelectorAll('.mtab');tabs.forEach(function(b){b.onclick=function(){tabs.forEach(function(x){x.classList.toggle('on',x===b);});document.querySelectorAll('.mpane').forEach(function(p){p.classList.toggle('hidden',p.getAttribute('data-mp')!==b.getAttribute('data-mt'));});};});})();
"""
t = t.replace('</style>', _css + '</style>', 1)
t = t.replace('</body>', '<script>\n' + _js + '\n</script>\n</body>', 1)
os.makedirs(OUTDIR, exist_ok=True)
io.open(OUT, 'w', encoding='utf8', newline='\r\n').write(t)
print('wrote', OUT, len(t) // 1024, 'KB')
