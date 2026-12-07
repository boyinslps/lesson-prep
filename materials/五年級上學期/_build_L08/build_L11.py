# -*- coding: utf-8 -*-
# 產生五上 L11「照字幕和關鍵字找素材、放進 Canva、記來源」學習單（2026-12-01 老師指定）。
#   步驟：拿回台詞表 → 找素材 → 放進 Canva → 記下來源 → 檢查繳交
#   2026-12-04 規劃：L11＝找素材放進 Canva（Canva 素材庫＋Google 圖，記來源，一頁 1～2 個素材；繳交：每頁有素材）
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
      <p class="text-slate-600 mt-2 text-lg">今天要照每一句台詞找素材。先填好最上面的年級、班級、座號，按下面的「讀取拿回」，<b>每一句台詞</b>會出現在下面，找素材時對照著看。</p>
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


# ---------- 步驟 2：找素材 ----------
STEP_FIND = '''
  <!-- ===== 步驟 2：用關鍵字找素材 ===== -->
  <section class="step hidden" data-step="2">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">照關鍵字，找每一句的素材</h2>
      <p class="text-slate-600 mt-2 text-lg">打開你的台詞表文件，看每一句下面的<b>關鍵字</b>，拿去搜尋。<b>每一句至少找 1 個素材</b>（圖片或短影片），一句最多放 2 個。兩個地方可以找，挑你好找的。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 1　Canva 素材庫（先從這裡找）</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 Canva，進到你自己的影片專案。</li>
        <li>左邊工具列按「<b>素材</b>」，在搜尋框打上<b>關鍵字</b>，按 Enter。</li>
        <li>上面可以切換<b>圖片</b>、<b>影片</b>、<b>插圖</b>，挑一個和台詞有關、看得清楚的。</li>
        <li>有<b>皇冠</b>標誌的素材要付費，<b>不要用</b>，再找別的。</li>
        <li>找不到就<b>換一個關鍵字</b>，或把中文換成英文再搜。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 2　Google 圖片</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>到 Google 搜尋，打上關鍵字，上面按「<b>圖片</b>」。</li>
        <li>按「<b>工具</b>」→「<b>使用權限</b>」→ 選「<b>創用 CC 授權</b>」，這樣找到的圖比較可以安心用。</li>
        <li>點開一張圖看大圖，旁邊會看到它是<b>從哪個網站</b>來的，把<b>網站名稱和網頁網址</b>記下來（下一步會寫進文件）。</li>
        <li>在大圖上按<b>右鍵</b> →「<b>另存圖片</b>」，存到「<b>下載</b>」資料夾。</li>
      </ol>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>素材</b>：放進影片的圖片、插圖、短影片。</li>
        <li><b>創用 CC 授權</b>：作者說「可以用，但要依規定」的標示。</li>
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
'''

# ---------- 步驟 3：放進 Canva ----------
STEP_PUT = '''
  <!-- ===== 步驟 3：把素材放進 Canva，每一頁 1～2 個 ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">把素材放進 Canva，一頁一句</h2>
      <p class="text-slate-600 mt-2 text-lg">上一節你已經一句一頁放好字幕。現在照<b>頁面順序</b>，把找到的素材放到<b>那一頁</b>。<b>每一頁至少 1 個素材，最多 2 個。</b></p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">照著做</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li><b>Canva 素材庫</b>找到的：直接<b>點一下</b>素材，它就會放進現在選到的那一頁。</li>
        <li><b>Google 圖片</b>存下來的：Canva 左邊按「<b>上傳</b>」→「<b>上傳檔案</b>」，選剛剛存的圖；再<b>點一下</b>上傳好的圖，放進頁面。</li>
        <li>拖曳素材的<b>角</b>調整大小，<b>拖曳素材中間</b>移動位置。</li>
        <li>素材<b>不要蓋住字幕</b>，字幕要看得清楚。字幕在下方，素材就放在上方或中間。</li>
        <li>一頁放 2 個素材時，兩個<b>不要重疊</b>，各放一邊。</li>
        <li>每放完一頁，按<b>預覽</b>看一下，字幕和素材都看得到才換下一頁。</li>
      </ol>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>上傳</b>：把電腦裡存好的圖，送進 Canva 來用。</li>
        <li><b>頁面</b>：影片裡的一個畫面，一頁放一句字幕。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-violet-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="put"></span></div>
      <div id="putOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''

# ---------- 步驟 4：記下素材來源 ----------
STEP_SRC = '''
  <!-- ===== 步驟 4：在文件裡記下素材來源 ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-amber-700 m-0">在文件裡，記下素材從哪裡來</h2>
      <p class="text-slate-600 mt-2 text-lg">用了別人做的素材，要老實寫出<b>從哪裡來</b>。回到你的台詞表文件，在每一句下面多寫一行「<b>素材來源：</b>」。<b>只寫文字，不用把圖片貼進文件。</b></p>
    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-700 m-0">怎麼寫</p>
      <div class="space-y-3 mt-3 text-lg">
        <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3"><b class="text-amber-800">Canva 素材庫：</b>寫「Canva」和你搜尋的關鍵字。<br><span class="text-slate-600">例：素材來源：Canva　章魚</span></div>
        <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3"><b class="text-amber-800">Google 圖片：</b>寫那張圖<b>所在網站的名稱和網頁網址</b>。<br><span class="text-slate-600">例：素材來源：○○海洋網　https://example.com/octopus</span></div>
      </div>
      <p class="text-lg text-slate-700 mt-3">一句用了 2 個素材，就寫 2 行。</p>
    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-700 m-0">需要的話，複製這份格式貼進文件</p>
      <pre id="tplText" class="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 mt-3 text-base whitespace-pre-wrap max-h-96 overflow-y-auto"></pre>
      <button type="button" id="tplCopy" class="mt-3 w-full bg-amber-500 hover:bg-amber-600 text-white text-2xl font-extrabold rounded-2xl px-4 py-4">複製「素材來源」格式</button>
      <p class="text-base text-slate-500 mt-2">文件裡已經有台詞和關鍵字的人，只要在每句下面補「素材來源：」就好，不用整份重貼。</p>
    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-amber-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="srcdone"></span></div>
      <div id="srcdoneOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''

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


ORDER = [STEP_BACK, STEP_FIND, STEP_PUT, STEP_SRC, STEP_SUBMIT]
NAMES = ['拿回台詞表', '找素材', '放進 Canva', '記下來源', '檢查繳交']
BODY = NL + ''.join(renum(s, i + 1) for i, s in enumerate(ORDER)) + NL

_TEXTS = ['cat', 'hook', 'src', 'core', 'vtitle'] + ['%s%d' % (p, i) for p in 'sg' for i in range(1, M.MAXR + 1)]
CHOICES = {
    'back': {'opts': ['每一句台詞都拿回來了', '我順著看過一遍，台詞沒有問題'], 'multi': True, 'block': True},
    'put': {'opts': ['每一頁都放了 1～2 個素材', '素材沒有蓋住字幕，預覽看得清楚'], 'multi': True, 'block': True},
    'srcdone': {'opts': ['文件裡每一句下面都寫了「素材來源：」', 'Google 圖片的素材，有寫網站名稱和網頁網址'], 'multi': True, 'block': True},
    'chk': {'opts': ['影片每一頁都有素材，每頁最多 2 個', '字幕看得清楚，沒有被素材蓋住', '台詞表文件每一句下面都有「素材來源：」'], 'multi': True, 'block': True},
}
CFG = {
    'ws': 'g5-L11', 'lessonPath': 'g5/L11', 'title': '找素材放進 Canva', 'stateKey': 'g5L11flow',
    'steps': NAMES,
    'reveals': [], 'revealOf': {}, 'autoFb': [], 'textSettings': [],
    'qtypes': {'back': 'experience', 'put': 'experience', 'srcdone': 'experience',
               'chk': 'experience', 'scriptAll': 'open'},
    'choices': CHOICES,
    'texts': _TEXTS,
    'patterns': {},
    'openQtexts': {'scriptAll': '我的台詞表（每句台詞；素材來源寫在文件裡）。'},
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
    if(nm==='放進 Canva')return a('put')&&n!==curStep;
    if(nm==='記下來源')return a('srcdone')&&n!==curStep;
    return null;   // 只閱讀的步驟、最後的繳交：看過就算完成
  };
  H.report=function(){
    return ['台詞：拿回 '+nS()+' 句（開頭 '+segCount('q')+'、主體 '+segCount('e')+'、CTA '+segCount('c')+'）',
      '影片標題：'+(String(state.vtitle||'').trim()||'還沒寫'),
      '自查表：已勾 '+((state.chk||[]).length)+' 項（共 3 項）'];
  };
  H.showAnswers=function(){};
  H.clear=function(){
    ['back','put','srcdone','chk'].forEach(function(k){state[k]=[];});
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
    'summary': '拿回台詞表；照關鍵字用 Canva 素材庫或 Google 圖片（創用 CC）找素材，每句至少 1 個；把素材放進 Canva 每一頁（1～2 個、不蓋字幕）；在文件每句下面記下素材來源；自己檢查後繳交。',
    'questions': [
        {'qid': 'scriptAll', 'prompt': '我的完整台詞表（貼進文件的內容，每句下面有關鍵字）。', 'mode': 'checklist',
         'checks': [{'desc': '文件裡有影片標題和每一句台詞（沒有少句）', 'pts': 4},
                    {'desc': '每一句下面都寫了「素材來源：」（Canva 寫關鍵字；Google 圖片寫網站名稱和網址）', 'pts': 5},
                    {'desc': '素材來源真的對得上（網址點得開、是那張素材所在的網頁），沒有用付費或看得出品牌的素材', 'pts': 4}]},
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


t = sub1(r'<title>.*?</title>', '<title>找素材放進 Canva｜L11 教學活動</title>', t)
t = sub1(r'<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">.*?</h1>',
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">照關鍵字找素材，放進影片</h1>', t)
t = sub1(r'<p class="text-sm text-slate-500 mt-2">L06 Docs[^<]*</p>',
         '<p class="text-sm text-slate-500 mt-2">L11 找素材・放進 Canva・記來源 · 教學活動流程</p>', t)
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
