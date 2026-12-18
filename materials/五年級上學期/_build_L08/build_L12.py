# -*- coding: utf-8 -*-
# 產生五上 L12「AI 語音生成：旁白語音」學習單（2026-12-15）。
#   步驟（2026-12-17 改 4 步，不提台詞、不做上傳雲端）：檢查 Canva 進度 → 分享可編輯連結＋繳交 → 認識 AI 語音生成 → 開工具玩一玩
#   資料來源：老師的「旁白語音合成（黃老師訂製版）」工具＋學習單資料.md（在 L12 資料夾，圖在 assets/L12_tts_*.png）
# 骨架同 build_L11.py（識別列、教師列、進度列、Firebase、靠椅子關卡、步驟卡）。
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
FRI = bool(os.environ.get('L12_FRI'))   # 週五版：多一步「用位置對齊字幕」，另存 L12_週五版（發布到 g5/L12-fri）
OUTDIR = os.path.join(ROOT, 'L12_週五版' if FRI else 'L12_SpeedPainter與輸出')
OUT = os.path.join(OUTDIR, '五上_L12_週五版.html' if FRI else '五上_L12_AI語音旁白生成.html')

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
    return '<div class="ss" data-ss data-imgs=\'%s\'></div>' % json.dumps(_SSIDX[name], ensure_ascii=False).replace('台詞', '一句話').replace("'", '&#39;')

GEM_URL = 'https://gemini.google.com/gem/12cBGlj2sHhJqrxkA1daqemMUBT6mYEvv?usp=sharing'   # 老師 2026-12-01 提供（貼上時中間有換行空格，已去掉）
# ---------- 四步（2026-12-17 老師改版：不提台詞、不做上傳雲端）----------
def tile(color, num, title, text):
    return ('<div class="bg-@C@-100 border-4 border-@C@-300 rounded-3xl p-4 text-center"><div class="cute text-4xl font-extrabold text-@C@-700">@N@</div>'
            '<div class="cute text-xl font-extrabold text-slate-800 mt-1">@T@</div><div class="text-base text-slate-600 mt-1">@X@</div></div>'
            ).replace('@C@', color).replace('@N@', num).replace('@T@', title).replace('@X@', text)

STEP1 = '''
  <!-- ===== 先檢查 Canva 進度 ===== -->
  <section class="step" data-step="1">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0">先檢查 Canva 影片的進度</h2>
      <p class="text-slate-600 mt-2 text-lg"><b>Canva 影片還沒做完的人，先把它做完</b>，再往下一步。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">打開你的 Canva 影片，按播放從頭看到尾</p>
      <div class="grid grid-cols-2 gap-3 mt-4">@@TILES@@</div>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">我檢查過了</p>
      <div class="flex items-center gap-2 flex-wrap mt-1"><span class="qtypeSlot" data-qid="prog"></span></div>
      <div id="progOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="bg-amber-50 border-4 border-amber-400 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">還沒做完？</p>
      <p class="text-lg text-slate-700 mt-2">先把影片做完整，<b>不用急著往下</b>。做好了，再按下面的「下一步」。</p>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@TILES@@', ''.join([
    tile('sky', '①', '標題', '在最上面，從頭到尾都在'),
    tile('violet', '②', '字幕', '每一句都做成一段字幕'),
    ]))

SHARE_MOCK = '''<div class="mx-auto max-w-[420px] bg-[#FFF8EC] border-4 border-slate-300 rounded-2xl p-4 text-left shadow">
        <p class="font-bold text-slate-500 text-sm m-0">示意畫面：Canva 的「分享」視窗</p>
        <p class="cute text-xl font-extrabold text-slate-800 mt-2 mb-1">分享這個設計</p>
        <div class="border-2 border-slate-300 rounded-xl bg-[#FDF3DF] px-3 py-2 text-slate-600">新增名稱或電子郵件</div>
        <p class="font-bold text-slate-700 mt-3 mb-1 text-base">誰可以存取</p>
        <div class="border-4 border-rose-500 rounded-xl bg-[#FFE6EA] px-3 py-2 font-extrabold text-rose-700 text-lg">任何人都可以編輯 ▾</div>
        <div class="mt-3 bg-sky-600 text-white text-center rounded-xl py-2 font-extrabold border-4 border-sky-300">複製連結</div>
      </div>'''

STEP2 = '''
  <!-- ===== 分享可編輯連結、繳交 ===== -->
  <section class="step hidden" data-step="2">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">分享「可以編輯」的連結，再繳交</h2>
      <p class="text-slate-600 mt-2 text-lg">老師要用連結打開你的影片、幫你檢查。連結要設成<b>任何人都可以編輯</b>。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">① 取得連結</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>在 Canva 按右上角的「<b>分享</b>」。</li>
        <li>找到「誰可以存取」，改成「<b class="text-rose-700">任何人都可以編輯</b>」。</li>
        <li>按「<b>複製連結</b>」。</li>
      </ol>
      <div class="mt-4">@@MOCK@@</div>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">② 貼在這裡</p>
      <div class="flex items-center gap-2 flex-wrap mt-2"><span class="qtypeSlot" data-qid="canvaLink"></span></div>
      <input id="canvaLink" data-k="canvaLink" type="url" autocomplete="off" class="fld ans mt-2 text-lg">
      <p id="linkMsg" class="text-base font-bold mt-2 min-h-[24px]"></p>
    </div>
    <div class="bg-white border-4 border-indigo-300 rounded-3xl p-5 shadow-sm text-center mt-6">
      <h2 class="cute text-xl font-extrabold text-indigo-700 mb-1">③ 繳交學習單</h2>
      <p class="text-sm text-slate-500 mb-3">連結貼好了嗎？按下面按鈕交給老師（可以重交，會覆蓋前一次）。。</p>
      <button id="submitBtn" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white cute text-xl font-extrabold rounded-2xl py-3">繳交學習單</button>
      <p id="submitStat" class="text-sm font-bold mt-3 min-h-[20px]"></p>
    </div>
    <div id="rewardBox" class="hidden text-center bg-gradient-to-b from-indigo-100 to-sky-100 border-4 border-indigo-300 rounded-3xl p-7 mt-6">
      <div class="text-6xl mb-2 pop"></div>
      <h2 class="cute text-3xl font-extrabold text-indigo-700">已經繳交了！</h2>
      <div class="flex flex-wrap gap-3 justify-center mt-4">
        <a href="@@PORTAL@@" target="_blank" rel="noopener" class="cute inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-2xl font-extrabold rounded-2xl px-10 py-4">電腦教室遊戲網站</a>
      </div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@MOCK@@', SHARE_MOCK).replace('@@PORTAL@@', PORTAL)

STEP3 = '''
  <!-- ===== 步驟 3：認識 AI 語音生成 ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">打字，AI 就會說話！</h2>
      <p class="text-slate-600 mt-2 text-lg">不用自己錄音。打一句話，按一個鈕，AI 就念給你聽。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">文字變成聲音</p>
      <div class="flex flex-wrap items-center justify-center gap-3 mt-4 text-center">
        <div class="bg-sky-100 border-4 border-sky-300 rounded-2xl px-5 py-4"><div class="text-4xl">⌨</div><div class="cute text-lg font-extrabold text-slate-800">打字</div><div class="text-base text-slate-600">你知道嗎？……</div></div>
        <div class="cute text-4xl text-violet-600 font-extrabold">→</div>
        <div class="bg-violet-100 border-4 border-violet-300 rounded-2xl px-5 py-4"><div class="text-4xl">🧠</div><div class="cute text-lg font-extrabold text-slate-800">AI 語音模型</div><div class="text-base text-slate-600">預測聲音怎麼唸</div></div>
        <div class="cute text-4xl text-violet-600 font-extrabold">→</div>
        <div class="bg-emerald-100 border-4 border-emerald-300 rounded-2xl px-5 py-4"><div class="text-4xl">🔊</div><div class="cute text-lg font-extrabold text-slate-800">聲音檔</div><div class="text-base text-slate-600">可以放進影片</div></div>
      </div>
      <p class="text-lg text-slate-700 mt-4">這種技術叫<b>語音合成</b>（TTS）。AI 聽過很多人說話，學會<b>字怎麼唸、語氣怎麼變</b>，再自己預測出新的聲音。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">老師準備的語音工具長這樣</p>
      <img src="assets/L12_tts_1.png" alt="旁白語音合成工具的畫面" class="w-full rounded-2xl border-2 border-slate-300 mt-3">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 text-center">@@FEAT@@</div>
    </div>
    <div class="bg-sky-50 border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">在教室電腦上，這個工具</p>
      <div class="grid md:grid-cols-3 gap-3 mt-3 text-center">
        <div class="bg-white/70 rounded-2xl p-3 text-lg"><div class="text-3xl">🖥</div><b>在這台電腦上跑</b></div>
        <div class="bg-white/70 rounded-2xl p-3 text-lg"><div class="text-3xl">🚫</div><b>不用上網、不用註冊</b></div>
        <div class="bg-white/70 rounded-2xl p-3 text-lg"><div class="text-3xl">🔒</div><b>你打的字不會傳出去</b></div>
      </div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@FEAT@@', ''.join([
    tile('sky', '01', '打字', '想念的一句話'), tile('emerald', '02', '聲音', '選誰的聲音，可以試聽'),
    tile('amber', '03', '語速', '慢、正常、快'), tile('rose', '04', '語氣', '開心、神秘、平穩')]))

STEP4 = '''
  <!-- ===== 步驟 4：開工具玩一玩、進階版 ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0">開工具，玩玩看！</h2>
      <p class="text-slate-600 mt-2 text-lg">先用「簡單版」做出第一句聲音，再試試進階版。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">三步打開工具</p>
      <div class="grid md:grid-cols-3 gap-3 mt-3 text-center">
        <div class="bg-emerald-100 border-4 border-emerald-300 rounded-2xl p-4"><div class="cute text-3xl font-extrabold text-emerald-700">①</div><div class="text-lg mt-1">打開「<b>旁白語音合成</b>」資料夾，雙擊「<b>一鍵啟動.bat</b>」</div></div>
        <div class="bg-amber-100 border-4 border-amber-300 rounded-2xl p-4"><div class="cute text-3xl font-extrabold text-amber-700">②</div><div class="text-lg mt-1">黑色視窗<b>不要關</b>，等 10～20 秒</div></div>
        <div class="bg-sky-100 border-4 border-sky-300 rounded-2xl p-4"><div class="cute text-3xl font-extrabold text-sky-700">③</div><div class="text-lg mt-1">瀏覽器打開，右上角小圓點變<b>綠色</b>「就緒」就能用</div></div>
      </div>
      <p class="text-lg text-slate-700 mt-3">不會用？按右上角的「<b>教學導覽</b>」，它會一步一步帶你做。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">簡單版：七個動作</p>
      <p class="text-lg text-slate-600 mt-1">左右切換，一張一個動作。</p>
      <div class="mt-3">@@SS@@</div>
    </div>
    <details class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <summary class="cute text-xl font-extrabold text-violet-700 cursor-pointer">想挑戰？按這裡打開：進階版怎麼玩（點一下展開、再點一下收起來）</summary>
      <div class="grid md:grid-cols-2 gap-3 mt-4 text-center">
        <div class="bg-violet-100 border-4 border-violet-300 rounded-2xl p-4 text-lg"><div class="cute text-3xl font-extrabold text-violet-700">①</div>按頁首的「<b>進階版</b>」</div>
        <div class="bg-fuchsia-100 border-4 border-fuchsia-300 rounded-2xl p-4 text-lg"><div class="cute text-3xl font-extrabold text-fuchsia-700">②</div>有<b>更多語氣、更多聲音</b>可以玩</div>
      </div>
      <div class="mt-3">@@SS2@@</div>
      <p class="cute text-xl font-extrabold text-violet-700 mt-5 mb-1">進階版的大招：用「參考聲音」</p>
      <p class="text-lg text-slate-700 m-0">上傳一個<b>音檔</b>，再把和它<b>同名的 txt</b>裡的文字，<b>複製、貼進逐字稿</b>（不用自己打），AI 就會學那個聲音。照著下面三張圖做：</p>
      <div class="mt-3">@@SS3@@</div>
      <div class="bg-rose-50 border-4 border-rose-300 rounded-2xl p-4 mt-3 text-lg text-slate-700">只能用<b>自己的聲音</b>，或<b>有人明確同意</b>你用；不能拿別人的聲音亂用。</div>
    </details>
    <div class="bg-rose-50 border-4 border-rose-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">玩的時候記得</p>
      <div class="grid md:grid-cols-3 gap-3 mt-3 text-center text-lg">
        <div class="bg-white/70 rounded-2xl p-3"><div class="text-3xl">🙋</div>只用<b>自己的聲音</b>，或工具內建的聲音</div>
        <div class="bg-white/70 rounded-2xl p-3"><div class="text-3xl">🤝</div>不拿來<b>取笑、騙人</b></div>
        <div class="bg-white/70 rounded-2xl p-3"><div class="text-3xl">🏷</div>影片裡要寫「<b>旁白由 AI 語音合成</b>」</div>
      </div>
    </div>
    <div class="bg-amber-50 border-4 border-amber-400 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">做好的聲音，存在 D 槽自己的資料夾</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開「檔案總管」，進到 <b>D 槽</b>，新增一個資料夾，名字取「<b>班級座號</b>」（例：50712）。</li>
        <li>每做好一句，按「<b>下載 WAV</b>」，把檔案存進這個資料夾。檔名用句子順序：01、02、03……</li>
        <li>如果檔案直接跑到「下載」資料夾，就把它<b>移到</b>你的資料夾裡。</li>
        <li>不用上傳到任何地方，留在 D 槽就好。</li>
      </ol>
    </div>
    <div class="bg-sky-50 border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">用完了</p>
      <p class="text-lg text-slate-700 mt-1">關掉瀏覽器頁面，雙擊「<b>停止語音引擎.bat</b>」，把顯示卡讓給下一位同學。</p>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@SS@@', ss('語音工具')).replace('@@SS2@@', ss('進階')).replace('@@SS3@@', ss('上傳聲音'))

STEP_POS = '''
  <!-- ===== 用「位置」把字幕對齊底部 ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-rose-700 m-0">用「位置」，把字幕排整齊</h2>
      <p class="text-slate-600 mt-2 text-lg">字幕用手拖，位置容易歪。用「位置」裡的對齊按鈕，每一段字幕都會排在<b>同一個地方</b>：<b>先置中，再靠下</b>。</p>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">一句字幕這樣做（每一段都照做）</p>
      @@SS@@
      <div class="grid grid-cols-2 gap-3 mt-4 text-center">
        <div class="bg-sky-100 border-4 border-sky-300 rounded-2xl p-3"><div class="cute text-3xl font-extrabold text-sky-700">①</div><div class="cute text-xl font-extrabold text-slate-800">置中</div><div class="text-base text-slate-600">左右排在正中間</div></div>
        <div class="bg-amber-100 border-4 border-amber-300 rounded-2xl p-3"><div class="cute text-3xl font-extrabold text-amber-700">②</div><div class="cute text-xl font-extrabold text-slate-800">靠下</div><div class="text-base text-slate-600">貼在畫面最下面</div></div>
      </div>
    </div>
    <div class="bg-emerald-50 border-4 border-emerald-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">字幕的顏色、大小，一起設定</p>
      <ul class="mt-2 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>先把<b>一段字幕</b>調成想要的樣子：字型、顏色、大小。</li>
        <li>要一起改：按住 <b>Shift</b>，在時間軸把字幕<b>一個一個點選</b>起來，再改一次，全部都跟著變。</li>
        <li>或選好那一段，按右上角的<b>「複製格式」</b>（油漆刷），再去點其他字幕。</li>
        <li>最後每一段都做「<b>置中 → 靠下</b>」。整支影片的字幕就一模一樣了。</li>
      </ul>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@SS@@', ss('位置') if '位置' in _SSIDX else '')

def renum(s, n):
    return s

if FRI:
    ORDER = [STEP1, STEP_POS, STEP3, STEP4, STEP2]   # 繳交放最後
    NAMES = ['檢查Canva進度', '用位置對齊字幕', '認識AI語音生成', '開工具玩一玩', '分享連結並繳交']
else:
    ORDER = [STEP1, STEP2, STEP3, STEP4]
    NAMES = ['檢查Canva進度', '分享連結並繳交', '認識AI語音生成', '開工具玩一玩']
ORDER = [re.sub(r'<section class="step( hidden)?" data-step="\d+">', '<section class="step%s" data-step="%d">' % ('' if i == 0 else ' hidden', i + 1), x, count=1) for i, x in enumerate(ORDER)]
BODY = re.sub(r'<div class="text-[34]xl">[^<]{0,3}</div>', '', NL + ''.join(ORDER) + NL).replace('bg-white border-4', 'bg-[#FFF8EC] border-4')   # 不用 emoji

CFG = {
    'ws': 'g5-L12-fri' if FRI else 'g5-L12', 'lessonPath': 'g5/L12-fri' if FRI else 'g5/L12', 'title': 'AI 語音旁白生成（週五版）' if FRI else 'AI 語音旁白生成', 'stateKey': 'g5L12frflow' if FRI else 'g5L12flow',
    'steps': NAMES,
    'reveals': [], 'revealOf': {}, 'autoFb': [], 'textSettings': [],
    'qtypes': {'prog': 'experience', 'canvaLink': 'open'},
    'choices': {'prog': {'opts': ['標題在最上面，從頭到尾都在', '每一句都做成字幕，沒有漏掉'], 'multi': True, 'block': True}},
    'texts': ['canvaLink'],
    'patterns': {'canvaLink': r'^https?://(www\.)?canva\.(com|link)/\S+'},
    'openQtexts': {'canvaLink': '我的 Canva 影片連結（任何人都可以編輯）。'},
}

HOOKS = r'''
  H.stepDone=function(n){return null;};
  H.report=function(){
    return ['Canva 連結：'+(filled(state.canvaLink)?'已貼':'還沒貼'),
      'Canva 進度自查：已勾 '+((state.prog||[]).length)+' 項（共 2 項）'];
  };
  H.showAnswers=function(){};
  H.hasContent=function(){return filled(state.canvaLink)||(state.prog||[]).length>0;};
  H.clear=function(){state.prog=[];state.canvaLink='';};
  H.render=function(){
    var m=$('linkMsg'),v=String(state.canvaLink||'').trim();
    if(!m)return;
    if(!v){m.textContent='';return;}
    var ok=/^https?:\/\/(www\.)?canva\.(com|link)\/\S+/.test(v);
    m.className='text-base font-bold mt-2 min-h-[24px] '+(ok?'text-emerald-600':'text-amber-600');
    m.textContent=ok?'連結看起來可以。貼好後，自己點開確認看得到影片。':'這看起來不是 Canva 的連結，回 Canva 按「分享」→「複製連結」再貼一次。';
  };
  H.changed=function(){H.render();};
  H.render();
'''

SPEC = {
    'summary': '先檢查並完成 Canva 影片；把 Canva 分享權限設成「任何人都可以編輯」，貼上連結並繳交；'+('用「位置」把字幕置中、靠下，並一起設定格式；' if FRI else '')+'認識 AI 語音生成；開啟本機語音工具玩一玩，聲音存在 D 槽自己的資料夾。',
    'questions': [
        {'qid': 'canvaLink', 'prompt': '我的 Canva 影片連結（任何人都可以編輯）。', 'mode': 'checklist',
         'checks': [{'desc': '連結點得開，看得到影片，而且是可編輯的連結', 'pts': 13}]},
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


t = sub1(r'<title>.*?</title>', '<title>AI 語音旁白生成'+('（週五版）' if FRI else '')+'｜L12 教學活動</title>', t)
t = sub1(r'<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">.*?</h1>',
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">AI 語音生成：做出影片旁白'+('（週五版）' if FRI else '')+'</h1>', t)
t = sub1(r'<p class="text-sm text-slate-500 mt-2">L06 Docs[^<]*</p>',
         '<p class="text-sm text-slate-500 mt-2">L12 AI 語音旁白 · 教學活動流程</p>', t)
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
