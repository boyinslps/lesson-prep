# -*- coding: utf-8 -*-
# 產生五上 L10「台詞表放進文件、填關鍵字、Canva 放台詞」學習單（2026-12-01 老師指定）。
#   前面：拿回主題和台詞表（從 L09 存的台詞拿）→ 一份可複製的完整台詞表 → 開文件貼上 → 在文件填關鍵字
#   後面：Canva 影片教學，今天只教到「把台詞放進影片」（建立影片＋放台詞），文字特效、找素材、旁白之後再教
#   示範影片：老師用 Canva 桌面版「檔案 → 新增螢幕錄製」直接錄，錄好把分享連結貼在 #admin，學生就會看到「看示範影片」按鈕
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
OUTDIR = os.path.join(ROOT, 'L10_台詞進文件與Canva放台詞')
OUT = os.path.join(OUTDIR, '五上_L10_台詞進文件與Canva放台詞.html')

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


# ---------- 步驟 1：拿回主題和台詞表 ----------
STEP_BACK = '''
  <!-- ===== 步驟 1：拿回主題和台詞表 ===== -->
  <section class="step" data-step="1">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0">拿回你的主題和台詞表</h2>
      <p class="text-slate-600 mt-2 text-lg">上一節你寫好了台詞。先填好最上面的年級、班級、座號，按下面的「讀取拿回」。拿回來以後，<b>順著看一遍</b>，有錯字或想改的，現在直接改。</p>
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

# ---------- 步驟 2：完整台詞表（可複製） ----------
STEP_FULL = '''
  <!-- ===== 步驟 2：完整台詞表，一次複製 ===== -->
  <section class="step hidden" data-step="2">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">完整台詞表，一次複製</h2>
      <p class="text-slate-600 mt-2 text-lg">主題、影片標題和每一句台詞，已經排好了。每一句下面留了「關鍵字：」，<b>等一下在文件裡自己寫</b>。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">我的完整台詞表</p>
      <pre id="tplText" class="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 mt-3 text-base whitespace-pre-wrap max-h-96 overflow-y-auto"></pre>
      <button type="button" id="tplCopy" class="mt-3 w-full bg-sky-600 hover:bg-sky-700 text-white text-2xl font-extrabold rounded-2xl px-4 py-4">複製完整台詞表</button>
      <p class="text-base text-slate-500 mt-2">看到有錯，回上一步改，這裡就會跟著變。</p>
    </div>
    <div class="bg-rose-50 border-4 border-rose-400 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-3xl font-extrabold text-rose-700 m-0 leading-snug">還沒完成台詞的同學：請把上面的台詞表複製給 Gemini，照著它的步驟把台詞完成，再寫回學習單。</p>
      <a href="@@GEMURL@@" target="_blank" rel="noopener" class="cute mt-4 inline-block bg-rose-600 hover:bg-rose-700 text-white text-2xl font-extrabold rounded-2xl px-8 py-4">打開 Gemini 台詞小幫手 ↗</a>
      <p class="text-lg text-slate-700 mt-3">做法：<b>複製完整台詞表</b> → 貼給 Gemini → 照它問的一步一步做 → 做好以後，<b>回到上一步「拿回台詞表」</b>，把台詞<b>自己打進欄位</b>。</p>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@GEMURL@@', GEM_URL)

# ---------- 步驟 3：開文件，貼上 ----------
STEP_DOC = '''
  <!-- ===== 步驟 3：開一份文件，貼上完整台詞表 ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">打開自己的文件，貼上完整台詞表</h2>
      <p class="text-slate-600 mt-2 text-lg">老師已經在 Classroom 給了你一份文件。台詞表要放在這份文件裡，後面做影片、找素材，都從這裡複製。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">照著做</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 <b>Google Classroom</b>，找到老師貼的作業，像下面這樣，<b>點它</b>。
          <div class="mt-2"><img src="assets/Classroom_作業貼文.png" alt="Classroom 的動態消息：老師張貼了一份新作業「短影片製作：台詞文件」" class="w-full max-w-[640px] rounded-2xl border-2 border-slate-200 bg-slate-100"></div></li>
        <li>在作業裡，找到「<b>我的作業</b>」，點裡面<b>你自己的那份文件</b>。</li>
        <li>進去以後，<b>先改文件名稱</b>：點最上面的名稱，加上你的<b>班級座號</b>。班級座號有 5 位數：年級 1 位，班級和座號各 2 位。例如 5 年 7 班 12 號，名稱寫成 <b>50712 台詞表</b>。</li>
        <li>回上一步按「複製完整台詞表」，到文件裡按 <b>Ctrl+V</b> 貼上。</li>
        <li>往下看一遍，影片標題和每一句台詞都有貼進去。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-sky-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="doc"></span></div>
      <div id="docOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''

# ---------- 步驟 4 的練習：五句台詞，想關鍵字（不存檔，只練習） ----------
PRACTICE = [
    ('卡皮巴拉是一種喜歡泡溫泉的動物',
     '<b>卡皮巴拉　泡溫泉</b>',
     '畫面是「卡皮巴拉在溫泉裡」。<b>指定的動物一定要加上去</b>，只打「泡溫泉」會找到泡湯的人。'),
    ('你知道嗎',
     '<b>你的主題</b>，例如「卡皮巴拉」',
     '這句<b>看不到畫面</b>，打「你知道嗎」只會找到文字圖。真的想不到，就選一張<b>和主題相關</b>的照片，開頭先讓大家看到主角。'),
    ('讓我們來破解這個謠言',
     '<b>放大鏡</b>，或<b>你的主題</b>',
     '「破解」「謠言」看不到畫面。換成<b>看得到的東西</b>：放大鏡有「調查」的感覺；或是用跟主題相關的照片，例如「仙人掌」。'),
    ('雖然仙人掌不能吸收輻射，但放在桌上綠綠的很可愛',
     '<b>仙人掌　盆栽　桌上</b>',
     '這句有兩件事：「不能吸收輻射」和「桌上很可愛」。「輻射」看不到，選<b>畫面最清楚的那一件</b>：桌上的小盆栽仙人掌。'),
    ('按讚訂閱，了解更多關於有趣的冷知識',
     '<b>按讚　訂閱</b>，或<b>燈泡</b>',
     '結尾的「按讚訂閱」，可以直接搜尋「按讚 訂閱」找到按鈕圖案；「冷知識」看不到，可以用燈泡這種大家都懂的圖。'),
]
PRAC_HTML = ''.join(
    '        <div class="bg-teal-50 border-2 border-teal-200 rounded-2xl p-4"><p class="text-xl font-bold text-slate-800 m-0">%d．%s</p></div>\n'
    % (n + 1, q[0]) for n, q in enumerate(PRACTICE))   # 只放句子，答案老師口頭問，不放在頁面上

# 「你知道嗎？」的圖像舉例：燈泡＋問號（自己畫的 SVG，不用 emoji）
BULBQ_SVG = ('<svg viewBox="0 0 400 250" role="img" aria-label="畫面上方是一個發亮的燈泡和一個大問號，下面是字幕「你知道嗎？」" class="w-full rounded-2xl border-2 border-slate-300">'
             '<rect width="400" height="250" rx="16" fill="#1e293b"/>'
             '<g stroke="#FDE68A" stroke-width="5" stroke-linecap="round"><line x1="110" y1="14" x2="110" y2="30"/><line x1="52" y1="38" x2="64" y2="50"/><line x1="168" y1="38" x2="156" y2="50"/><line x1="30" y1="96" x2="46" y2="96"/><line x1="190" y1="96" x2="174" y2="96"/></g>'
             '<path d="M110 52 C72 52 56 82 56 104 C56 126 72 134 80 152 L140 152 C148 134 164 126 164 104 C164 82 148 52 110 52 Z" fill="#FACC15" stroke="#EAB308" stroke-width="4"/>'
             '<path d="M92 104 L100 124 L110 104 L120 124 L128 104" fill="none" stroke="#B45309" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
             '<rect x="82" y="156" width="56" height="12" rx="5" fill="#94A3B8"/><rect x="88" y="172" width="44" height="12" rx="5" fill="#94A3B8"/><rect x="98" y="188" width="24" height="9" rx="4" fill="#64748B"/>'
             '<path d="M262 74 C262 44 330 40 332 78 C334 104 298 108 298 134" fill="none" stroke="#38BDF8" stroke-width="22" stroke-linecap="round"/>'
             '<circle cx="298" cy="170" r="13" fill="#38BDF8"/>'
             '<rect x="70" y="208" width="260" height="30" rx="8" fill="#0f172a"/>'
             '<text x="200" y="230" text-anchor="middle" font-size="22" font-weight="700" fill="#FDE047" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">你知道嗎？</text>'
             '</svg>')

# ---------- 步驟 4：填關鍵字（取自 L09 的 STEP_KW，改掉「下週」） ----------
STEP_KW = '''
  <!-- ===== 步驟 4：在文件裡自己挑每一句的關鍵字 ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-amber-700 m-0">在文件裡，自己挑每一句的關鍵字</h2>
      <p class="text-slate-600 mt-2 text-lg">回到文件，在每一句下面的「<b>關鍵字：</b>」後面，寫 1～2 個關鍵字。關鍵字是<b>搜尋圖片、影片要打的字</b>，後面找素材要用。</p>
    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-700 m-0">先再看一次示範影片</p>
      <p class="text-lg text-slate-700 mt-2">這次不看別的，只看：<b>每一句台詞說到什麼，畫面就放什麼</b>。台詞和圖片，是怎麼配在一起的？</p>
    </div>
    <div class="grid lg:grid-cols-2 gap-5 mb-5 max-w-4xl mx-auto">
@@VIDS@@    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-700 m-0">挑關鍵字，想兩件事</p>
      <ol class="mt-2 space-y-1 text-lg text-slate-700 list-decimal pl-6">
        <li>這一句台詞，適合放<b>什麼畫面</b>？（先想：我想看到什麼？）</li>
        <li>要打<b>什麼字</b>，才找得到這個畫面？</li>
      </ol>
      <div class="grid md:grid-cols-2 gap-3 mt-4 text-lg">
        <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3"><b class="text-emerald-700">好找的</b><br>閃電、慢跑、草原、汽車、科學家</div>
        <div class="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3"><b class="text-rose-700">不好找的</b><br>意見不一樣、真正、關鍵（看不到畫面，換成能看到的東西）</div>
      </div>
      <div class="mt-4 bg-sky-50 border-2 border-sky-200 rounded-2xl p-4">
        <p class="text-lg font-bold text-slate-800 m-0">舉例：「你知道嗎？」這句看不到畫面，下面用「燈泡」「問號」的圖像</p>
        <div class="mt-3 max-w-[420px]">@@BULBQ@@</div>
        <p class="text-lg text-slate-700 mt-2"><b>關鍵字：</b>燈泡　問號。想不到能看見的東西，就找大家都懂的<b>小圖像</b>。</p>
      </div>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">錯誤示範（以章魚為例）</p>
      <div class="space-y-3 mt-3 text-lg">
        <div class="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3"><b class="text-rose-700">不好：</b>銅、藍色<br><b class="text-emerald-700">比較好：</b>章魚血　藍色<br><span class="text-slate-600">因為我們要的是「章魚的血」是藍色的畫面，只打「銅」「藍色」會找到別的東西。</span></div>
        <div class="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3"><b class="text-rose-700">不好：</b>鰓、心臟<br><b class="text-emerald-700">比較好：</b>章魚　鰓、章魚　心臟<br><span class="text-slate-600">只打「鰓」「心臟」，不一定找得到章魚的。<b>如果有指定的動物、作品、運動，建議每一個關鍵字都加上去。</b></span></div>
      </div>
      <p class="text-lg text-slate-700 mt-4"><b>不確定的話</b>，可以直接去搜尋看看，結果是不是你想要的圖片。<b>真的找不到</b>，就選一張<b>和你的主題相關</b>的照片。</p>
    </div>
    <div class="bg-white border-4 border-teal-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-teal-700 m-0">練習：這一句，你會打什麼關鍵字？</p>
      <p class="text-lg text-slate-700 mt-2">老師會一句一句問你。想三件事：<b>畫面裡有什麼？指定的動物、東西要不要加上去？這句看不看得到畫面？</b></p>
      <div class="space-y-4 mt-4">
@@PRAC@@      </div>
    </div>
    <div class="bg-white border-4 border-indigo-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-indigo-700 m-0">想不出來？問 AI 當參考</p>
      <p class="text-lg text-slate-700 mt-2">選一句台詞，按「複製提示詞」，貼給 AI（Gemini）。它給的只是<b>參考</b>：<b>你自己挑</b>看得到畫面的詞，再<b>拿去搜尋看看</b>，找得到想要的圖才寫進文件。</p>
      <div class="mt-3 flex items-center gap-2 flex-wrap">
        <label for="kwPick" class="cute text-lg font-extrabold text-indigo-700">要問哪一句</label>
        <select id="kwPick" class="fld text-lg"></select>
      </div>
      <pre id="kwPrompt" class="mt-3 whitespace-pre-wrap bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 text-lg text-slate-800 font-sans"></pre>
      <button type="button" id="kwPromptCopy" class="cute mt-3 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-extrabold rounded-2xl px-6 py-2">複製提示詞</button>
    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-700 m-0">老師的關鍵字</p>
      <div class="overflow-x-auto mt-3">
        <table class="w-full text-left text-lg">
          <thead><tr class="text-slate-500 text-base"><th class="pb-1 pr-2">段</th><th class="pb-1 pr-3">台詞（字幕）</th><th class="pb-1">關鍵字</th></tr></thead>
          <tbody>@@EXK@@</tbody>
        </table>
      </div>
    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-amber-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="kw"></span></div>
      <div id="kwOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@EXK@@', M.EX_KW_HTML).replace('@@PRAC@@', PRAC_HTML).replace('@@BULBQ@@', BULBQ_SVG).replace('@@VIDS@@', '      <div class="bg-white border-4 border-sky-300 rounded-3xl p-4 shadow-sm flex flex-col"><p class="cute text-xl font-extrabold text-sky-700 m-0">冷知識<span class="text-sm font-bold text-slate-500 ml-2">48 秒</span></p><div class="aspect-[9/16] max-h-[460px] mx-auto w-full mt-2 rounded-2xl overflow-hidden bg-slate-900"><iframe class="w-full h-full" src="https://www.youtube-nocookie.com/embed/1CTlLdkNNPw?rel=0" title="動物也有慣用手？" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="font-bold text-slate-800 mt-3 text-base leading-snug">動物也有慣用手？</p><p class="text-sm text-slate-500 mt-1">維思維 WeisWay</p><p class="text-lg text-slate-700 mt-2"><b>看看：</b>黑底，最上面一條標題問問題，重點字用黃色；中間是簡單插畫，下面一句一句字幕。</p><a href="https://www.youtube.com/watch?v=1CTlLdkNNPw" target="_blank" rel="noopener" class="text-sm font-bold text-indigo-600 underline mt-2">影片播不出來？在 YouTube 開啟 ↗</a></div>\n      <div class="bg-white border-4 border-amber-300 rounded-3xl p-4 shadow-sm flex flex-col"><p class="cute text-xl font-extrabold text-amber-700 m-0">冷知識<span class="text-sm font-bold text-slate-500 ml-2">34 秒</span></p><div class="aspect-[9/16] max-h-[460px] mx-auto w-full mt-2 rounded-2xl overflow-hidden bg-slate-900"><iframe class="w-full h-full" src="https://www.youtube-nocookie.com/embed/iUkynDTlRn0?rel=0" title="新發現恐龍「地獄雞」！特別愛吃水果？" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="font-bold text-slate-800 mt-3 text-base leading-snug">新發現恐龍「地獄雞」！特別愛吃水果？</p><p class="text-sm text-slate-500 mt-1">志祺七七 Shorts</p><p class="text-lg text-slate-700 mt-2"><b>看看：</b>上面放真實的復原圖和論文裡的化石照片，角落寫出圖片出處，黃色字幕一句一句出現；下面有人講解。</p><a href="https://www.youtube.com/watch?v=iUkynDTlRn0" target="_blank" rel="noopener" class="text-sm font-bold text-indigo-600 underline mt-2">影片播不出來？在 YouTube 開啟 ↗</a></div>\n')

# ---------- 步驟 5：進 Canva 前，看一份完成的台詞文件（含關鍵字） ----------
def _doc_example():
    rows = M.DEMOS['fact']['rows']
    hook = rows[0][1]
    lines = []
    for n, (g, text, _note, kw) in enumerate(rows, 1):
        tone = M._TONE[g[0]]
        seg = g[0] + g[1:3]            # ①開頭／②主體／③行動呼籲 的前兩字；下面再補全
        seg = {'①': '①開頭', '②': '②主體', '③': '③行動呼籲'}[g[0]]
        lines.append(
            '<p class="mt-4 mb-0"><span class="font-bold text-%s-700">第 %d 句（%s）：</span>'
            '<span class="bg-sky-50 border-b-2 border-sky-300 px-1">%s</span></p>'
            '<p class="m-0"><span class="text-slate-500">關鍵字：</span>'
            '<span class="bg-amber-100 border-b-2 border-amber-400 text-amber-900 font-bold px-1">%s</span></p>'
            % (tone, n, seg, text, kw))
    return ('<p class="m-0 font-bold">我的台詞表</p><p class="m-0">我的主題：</p>'
            '<p class="m-0">類型：冷知識</p><p class="m-0">開頭句：%s</p>'
            '<p class="m-0">來源網址：（這裡貼你自己的來源網址）</p>'
            '<p class="m-0">核心訊息：章魚有三顆心臟，血是藍色的。</p>'
            '<p class="m-0">影片標題：章魚的三顆心臟</p>'
            '<p class="mt-4 mb-0 text-slate-500">台詞（關鍵字等一下在文件裡寫）：</p>' % hook) + ''.join(lines)


DOC_HTML = ('<div class="mt-3 bg-slate-100 rounded-2xl p-3 md:p-5"><div id="docShot" class="mx-auto max-w-[680px] bg-white border border-slate-300 shadow rounded-lg">'
            '<div class="flex items-center gap-2 border-b border-slate-200 px-4 py-2 text-slate-600 text-base"><span class="inline-block w-5 h-6 bg-blue-500 rounded-sm"></span><b>台詞表</b></div>'
            '<div class="px-6 md:px-10 py-6 text-lg text-slate-900 leading-relaxed">' + _doc_example() + '</div></div></div>')
DOC_IMG = ('<div class="mt-3 text-center"><img src="assets/範例_完整台詞文件.png" alt="示範文件：標題「台詞表」，主題、影片標題，第 1 到第 7 句台詞，每一句下面都有「關鍵字：」，例如第 1 句「你知道嗎？章魚有三顆心臟！」關鍵字「章魚　心臟」" '
           'class="w-full max-w-[720px] mx-auto rounded-2xl border-2 border-slate-200 bg-slate-100"></div>')
DOC_BOX = DOC_HTML if os.environ.get('L10_DOC_HTML') else DOC_IMG

STEP_SHOW = '''
  <!-- ===== 步驟 5：看一份完成的台詞文件 ===== -->
  <section class="step hidden" data-step="5">
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-amber-700 m-0">先看一份完成的文件</h2>
      <p class="text-slate-600 mt-2 text-lg">你的台詞表文件做好以後，會<b>長得像下面這樣</b>：標題、每一句台詞，<b>每一句下面都有關鍵字</b>。</p>
    </div>
    <div class="bg-white border-4 border-amber-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-700 m-0">老師的示範文件（冷知識：章魚）</p>
      @@DOCBOX@@
      <div data-set-show="docExampleUrl" class="hidden mt-4">
        <a data-set-href="docExampleUrl" target="_blank" rel="noopener" class="cute inline-block bg-amber-500 hover:bg-amber-600 text-white text-xl font-extrabold rounded-2xl px-6 py-3">打開老師的示範文件 ↗</a>
        <span class="text-base text-slate-500 ml-2">真的文件，可以點進去看、複製。</span>
      </div>
      <div data-set-admin="docExampleUrl" class="hidden bg-slate-100 border-2 border-dashed border-slate-300 rounded-2xl p-4 mt-4">
        <p class="font-bold text-slate-600 text-sm">老師設定：示範台詞文件（Google 文件）的分享網址（權限要設成「知道連結的人可以檢視」；不貼就不顯示按鈕）</p>
        <div class="flex gap-2 flex-wrap mt-2 items-center">
          <input type="url" data-set-input="docExampleUrl" autocomplete="off" class="flex-1 min-w-[16rem] border-2 border-slate-300 rounded-xl px-3 py-2 text-base bg-white">
          <button type="button" data-set-save class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-4 py-2">儲存網址</button>
        </div>
        <p data-set-stat class="text-sm font-bold mt-2 min-h-[20px]"></p>
      </div>
      <div class="grid md:grid-cols-2 gap-3 mt-4 text-lg">
        <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3"><b class="text-sky-700">藍色底線：台詞</b><br>每一句台詞<b>都要完整、沒有少</b>，之後做影片的字幕，就是從這裡一句一句複製。</div>
        <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3"><b class="text-amber-800">黃色底線：關鍵字</b><br>之後<b>找素材</b>，就用這些字去搜尋圖片、影片。</div>
      </div>
    </div>
    <div class="stepnav"></div>
  </section>
'''\
.replace('@@DOCBOX@@', DOC_BOX)

# ---------- 步驟 6：進階（選做）把找到的圖片存進雲端硬碟 ----------
STEP_ADV = '''
  <!-- ===== 步驟 6：進階（選做）圖片存進 Google 雲端硬碟 ===== -->
  <section class="step hidden" data-step="6">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute inline-block bg-emerald-100 text-emerald-800 text-base font-extrabold rounded-full px-3 py-0.5 m-0">進階・選做</p>
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0 mt-2">把找到的圖片，存進自己的雲端硬碟</h2>
      <p class="text-slate-600 mt-2 text-lg">文件做好、時間還有剩的人再做。用你寫的<b>關鍵字</b>找圖，把圖<b>存好放在雲端硬碟</b>，之後做影片就不用再找一次。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">照著做</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 <b>Google 雲端硬碟</b>，按左上角「<b>新增</b>」→「<b>資料夾</b>」，名稱寫<b>班級座號加素材</b>，例如 <b>50712 素材</b>。</li>
        <li>回到你的台詞表文件，挑<b>一句</b>的關鍵字，到 <b>Google 圖片</b>搜尋，找到想要的圖，<b>點開看大圖</b>。</li>
        <li>在大圖上按<b>右鍵</b> →「<b>另存圖片</b>」，存到「<b>下載</b>」資料夾。檔名改成<b>句子號碼加關鍵字</b>，例如 <b>3 章魚血</b>。</li>
        <li>回到雲端硬碟，打開你的素材資料夾，把剛剛存的圖<b>拖進去</b>；或按「新增」→「<b>上傳檔案</b>」，選那張圖。</li>
        <li>其他句子照做，<b>每一句至少存一張</b>。</li>
      </ol>
    </div>
    <div class="bg-amber-50 border-4 border-amber-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">存圖前先看一下</p>
      <ul class="mt-2 space-y-1 text-lg text-slate-700 list-disc pl-6">
        <li>選<b>清楚、看得懂</b>的圖，圖要跟那一句台詞有關。</li>
        <li>不要存有<b>同學、老師</b>臉孔的照片。</li>
        <li>圖放在<b>自己的</b>雲端硬碟，不要公開分享。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-emerald-700 m-0">我做到了（選做）</p><span class="qtypeSlot" data-qid="adv"></span></div>
      <div id="advOpts" class="space-y-2 mt-3"></div>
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


ORDER = [STEP_BACK, STEP_FULL, STEP_DOC, STEP_KW, STEP_SHOW, STEP_ADV, STEP_SUBMIT]
NAMES = ['拿回台詞表', '完整台詞表', '開文件貼上', '填關鍵字', '看完成文件', '進階存圖片', '檢查繳交']
BODY = NL + ''.join(renum(s, i + 1) for i, s in enumerate(ORDER)) + NL

_TEXTS = ['cat', 'hook', 'src', 'core', 'vtitle'] + ['%s%d' % (p, i) for p in 'sg' for i in range(1, M.MAXR + 1)]
CHOICES = {
    'back': {'opts': ['主題、影片標題和每一句台詞，都拿回來了', '我順著看過一遍，有錯的地方改好了'], 'multi': True, 'block': True},
    'doc': {'opts': ['我從 Classroom 打開了「我的作業」裡自己的文件', '文件名稱已經加上班級座號', '我按了「複製完整台詞表」，貼進文件了，影片標題和每一句台詞都在'], 'multi': True, 'block': True},
    'kw': {'opts': ['我每一句都打上了 1～2 個關鍵字', '我確認過關鍵字可以找到想要的圖片'], 'multi': True, 'block': True},
    'adv': {'opts': ['我在雲端硬碟建了素材資料夾，名稱有班級座號', '每一句至少存了一張圖進去，檔名有句子號碼和關鍵字'], 'multi': True},
    'chk': {'opts': ['台詞表文件裡，影片標題和每一句台詞都貼進去了', '文件裡每一句台詞，下面都寫了關鍵字'], 'multi': True, 'block': True},
}
CFG = {
    'ws': 'g5-L10', 'lessonPath': 'g5/L10', 'title': '台詞進文件、填關鍵字', 'stateKey': 'g5L10flow',
    'steps': NAMES,
    'reveals': [], 'revealOf': {}, 'autoFb': [], 'textSettings': ['docExampleUrl'],
    'qtypes': {'back': 'experience', 'doc': 'experience', 'kw': 'experience', 'adv': 'experience',
               'chk': 'experience', 'scriptAll': 'open'},
    'choices': CHOICES,
    'texts': _TEXTS,
    'patterns': {},
    'openQtexts': {'scriptAll': '我的完整台詞表（貼進文件的內容，每句下面有關鍵字）。'},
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
    if(nm==='開文件貼上')return a('doc')&&n!==curStep;
    if(nm==='填關鍵字')return a('kw')&&n!==curStep;
    return null;   // 只閱讀的步驟、最後的繳交：看過就算完成
  };
  H.report=function(){
    return ['台詞：拿回 '+nS()+' 句（開頭 '+segCount('q')+'、主體 '+segCount('e')+'、CTA '+segCount('c')+'）',
      '影片標題：'+(String(state.vtitle||'').trim()||'還沒寫'),
      '自查表：已勾 '+((state.chk||[]).length)+' 項（共 2 項）'];
  };
  H.showAnswers=function(){};
  H.clear=function(){
    ['back','doc','kw','adv','chk'].forEach(function(k){state[k]=[];});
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
    return authResolved.then(function(){return ensureAuth();}).then(function(){return getDoc(i,'g5-L10','script');}).then(function(d0){
      if(d0.exists)return {sc:(d0.data()||{}).data||{}};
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
      if(!r){ckSay('還沒有找到你上一節存的台詞。請老師幫忙，或回上一節的學習單補好再來。','amber');return;}
      if(workHas()&&!confirm('找到了你上一節存的內容。要用它換掉現在的內容嗎？'))return;
      applyPrev(r);save();renderAll();ckSay('✓ 已拿回你上一節存的主題和台詞表。','emerald');
    });
  };
  // 身分填好、而且這節的內容還是空的，就自動拿一次（不會蓋掉學生已經有的）
  function autoLoad(){
    var i=getIdentity();if(!identityValid(i)||!db||workHas())return;
    fetchPrev(i).then(function(r){if(!r||workHas())return;applyPrev(r);save();renderAll();ckSay('✓ 已自動拿回你上一節存的主題和台詞表。','emerald');}).catch(function(e){console.warn('自動拿回失敗',e);});
  }
  document.addEventListener('change',function(e){if(e.target&&/^id(Grade|Class|Student)$/.test(e.target.id))autoLoad();});
  fbReady.then(function(){return authResolved;}).then(autoLoad).catch(function(){});

  if($('tplCopy'))$('tplCopy').onclick=function(){copyText(tplText(),this);};
  if($('projCopy'))$('projCopy').onclick=function(){var p=projName();if(p)copyText(p,this);};
  H.render();
'''.replace('@@MAXR@@', str(M.MAXR)).replace('@@DEFSEG@@', M.DEFAULT_SEGS)

SPEC = {
    'summary': '拿回上一節的主題和台詞表並檢查；把主題、影片標題和每一句台詞排成完整台詞表，一次複製，貼進自己開的文件；在文件裡每一句下面寫 1～2 個關鍵字（自己挑、看得到畫面）；看一份完成的文件；進階（選做）：用關鍵字找圖，另存圖片後放進自己雲端硬碟的素材資料夾；自己檢查後繳交。今天不做 Canva。',
    'questions': [
        {'qid': 'scriptAll', 'prompt': '我的完整台詞表（貼進文件的內容，每句下面有關鍵字）。', 'mode': 'checklist',
         'checks': [{'desc': '文件裡有影片標題、主題和每一句台詞（和上一節的台詞表一樣，沒有少句）', 'pts': 4},
                    {'desc': '每一句下面都有 1～2 個關鍵字', 'pts': 5},
                    {'desc': '關鍵字是自己挑的、看得到畫面、拿去搜尋圖片或影片找得到（不是「真正」「關鍵」這類看不到畫面的詞）', 'pts': 4}]},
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


t = sub1(r'<title>.*?</title>', '<title>台詞進文件、填關鍵字｜L10 教學活動</title>', t)
t = sub1(r'<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">.*?</h1>',
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">台詞放進文件，挑好關鍵字</h1>', t)
t = sub1(r'<p class="text-sm text-slate-500 mt-2">L06 Docs[^<]*</p>',
         '<p class="text-sm text-slate-500 mt-2">L10 台詞表・關鍵字・完成文件 · 教學活動流程</p>', t)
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
