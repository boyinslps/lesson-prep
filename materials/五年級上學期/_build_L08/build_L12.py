# -*- coding: utf-8 -*-
# 產生五上 L12「AI 語音生成：旁白語音」學習單（2026-12-15）。
#   步驟：拿回台詞表 → 認識 AI 語音生成 → 使用規範與倫理 → 打開工具做第一句 → 比較與調整 → 下載到資料夾＋上傳 Drive → 檢查繳交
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
OUTDIR = os.path.join(ROOT, 'L12_SpeedPainter與輸出')
OUT = os.path.join(OUTDIR, '五上_L12_AI語音旁白生成.html')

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



a = STEP_BACK.index('    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">\n      <p class="cute text-xl font-extrabold text-sky-700 m-0">打開關鍵字文件')
b = STEP_BACK.index('    <div class="stepnav">')
STEP_BACK = STEP_BACK[:a] + STEP_BACK[b:]
STEP_BACK = must(STEP_BACK, '今天要把台詞做成影片的字幕。先填好最上面的年級、班級、座號，按下面的「讀取拿回」，<b>每一句台詞</b>會出現在下面，做字幕時對照著看。', '今天要把台詞變成旁白語音。先填好年級、班級、座號，按下面的「讀取拿回」，<b>每一句台詞</b>會出現在下面，等一下一句一句做成語音。')
STEP_BACK = must(STEP_BACK, '主題、影片標題和每一句台詞都排好了，每句下面留了「關鍵字」。', '主題、影片標題和每一句台詞都排好了。')
# ---------- 步驟 2：認識 AI 語音生成 ----------
STEP_INTRO = '''
  <!-- ===== 步驟 2：認識 AI 語音生成 ===== -->
  <section class="step hidden" data-step="2">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">AI 語音生成是什麼？</h2>
      <p class="text-slate-600 mt-2 text-lg">不用自己錄音，打好台詞，AI 就能念出來，今天要用它做影片的旁白。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">文字變成聲音</p>
      <div class="flex flex-wrap items-center justify-center gap-3 mt-4 text-center">
        <div class="bg-sky-100 border-2 border-sky-300 rounded-2xl px-5 py-4 text-lg font-bold text-slate-800">台詞文字<br><span class="text-base font-normal text-slate-600">你知道嗎？……</span></div>
        <div class="cute text-3xl text-sky-600 font-extrabold">→</div>
        <div class="bg-violet-100 border-2 border-violet-300 rounded-2xl px-5 py-4 text-lg font-bold text-slate-800">AI 語音模型<br><span class="text-base font-normal text-slate-600">預測聲音怎麼唸</span></div>
        <div class="cute text-3xl text-sky-600 font-extrabold">→</div>
        <div class="bg-emerald-100 border-2 border-emerald-300 rounded-2xl px-5 py-4 text-lg font-bold text-slate-800">語音檔<br><span class="text-base font-normal text-slate-600">WAV，可以配影片</span></div>
      </div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>這種技術叫<b>語音合成</b>（TTS，Text to Speech）。</li>
        <li>AI 先聽很多很多人說話的錄音，學會<b>字怎麼唸、語氣怎麼變化</b>。之後給它一句新的話，它就<b>自己預測</b>出聲音，不是把舊錄音剪起來。</li>
        <li>聲音可以調：選<b>誰的聲音</b>、<b>語氣</b>（開心、神秘……）、<b>快慢</b>。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">今天用的工具</p>
      <ul class="mt-2 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>模型叫 <b>BreezeTTS 2</b>，直接在教室電腦的<b>顯示卡</b>上執行。</li>
        <li><b>不用上網、不用註冊</b>，你打的台詞和做出來的聲音，都只在這台電腦上，不會傳到網路。</li>
        <li>裡面的三個<b>台灣腔聲音</b>，來自願意公開分享的志願者錄音（Mozilla Common Voice，大家都可以用）。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">AI 聲音不是萬能的</p>
      <ul class="mt-2 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>有時<b>句尾會被截掉</b>，或唸得怪怪的，所以<b>一定要自己聽過</b>再用。</li>
        <li>[笑]、[嘆氣] 這類標記，<b>不一定每次都聽得出效果</b>，要自己試、自己比較。</li>
        <li>AI 只是幫你唸，<b>台詞的內容對不對，還是要你負責</b>。</li>
      </ul>
    </div>
    <div class="stepnav"></div>
  </section>
'''

# ---------- 步驟 3：使用規範與倫理 ----------
STEP_ETHICS = '''
  <!-- ===== 步驟 3：使用規範與倫理 ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-rose-50 border-4 border-rose-400 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-rose-700 m-0">先看規範，再開始做</h2>
      <p class="text-lg text-slate-700 mt-2"><b>聲音是一個人的一部分。</b>AI 能做出很像真人的聲音，用對了很方便，用錯了會讓別人受傷、讓人上當。使用前要先記住下面這些。</p>
    </div>
    <div class="bg-rose-50 border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">絕對不可以</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li><b>冒用別人的聲音</b>：同學、老師、家人、藝人、網路名人的聲音，沒有本人明確同意，不能拿來當參考聲音。</li>
        <li><b>做假訊息、騙人的內容</b>：不能讓 AI 念出「某某人說過」但他其實沒說過的話，也不能做謠言、詐騙。</li>
        <li><b>取笑、辱罵、傷害別人</b>：不管是真人還是同學，都不行。</li>
        <li><b>把別人的個人資料放進台詞</b>：名字、電話、住址、學校班級座號都不放。</li>
        <li><b>拿去賣錢或營利</b>：BreezeTTS 2 只能用在學習和<b>非商業</b>用途。</li>
        <li><b>自己去解鎖「玩梗聲音」</b>：那需要老師的密碼，不要自己亂試。</li>
      </ol>
    </div>
    <div class="bg-emerald-50 border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">可以，而且要做到</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>用工具<b>內建的台灣腔聲音</b>。</li>
        <li>想用真人聲音，只用<b>自己的聲音</b>，或<b>對方清楚說「好」</b>，而且要告訴對方拿去做什麼。</li>
        <li><b>標註「旁白由 AI 語音合成」</b>：影片或作品裡寫清楚，讓看的人知道這不是真人在說話。</li>
        <li><b>台詞內容自己查證過</b>，確定是對的才念。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">想一想：可以嗎？</p>
      <div class="mt-3 space-y-3 text-lg text-slate-700">
        <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4"><b>情境一</b>　我錄了同學 5 秒鐘的聲音，上傳當參考聲音，讓 AI 用他的聲音念我的台詞。<br><b class="text-rose-700">不可以。</b>他沒有同意，聲音是他的。</div>
        <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4"><b>情境二</b>　我的影片旁白用內建的台灣腔聲音，結尾寫「旁白由 AI 語音合成」。<br><b class="text-emerald-700">可以。</b>用內建聲音，也讓觀眾知道這是 AI。</div>
        <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4"><b>情境三</b>　台詞寫「某位明星說這個商品超好用」，再讓 AI 念出來，放進影片。<br><b class="text-rose-700">不可以。</b>他沒說過這句話，這是假冒，也是假訊息。</div>
      </div>
    </div>
    <div class="stepnav"></div>
  </section>
'''

# ---------- 步驟 4：打開工具、做第一句 ----------
STEP_MAKE = '''
  <!-- ===== 步驟 4：打開工具、做第一句語音 ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0">打開工具，做出第一句旁白</h2>
      <p class="text-slate-600 mt-2 text-lg">先用「簡單版」，從台詞表裡挑第一句來做。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">啟動</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開「<b>旁白語音合成</b>」資料夾，雙擊裡面的「<b>一鍵啟動.bat</b>」。跳出的黑色視窗<b>不要關</b>。</li>
        <li>等 <b>10～20 秒</b>，瀏覽器會自己打開。右上角的小圓點變<b>綠色</b>、寫著「就緒」，才能用。</li>
        <li>不會用？按右上角的「<b>教學導覽</b>」，它會一步一步帶你做出第一段。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">七個動作</p>
      <p class="text-lg text-slate-600 mt-1">左右切換，一張一個動作。</p>
      <div class="mt-3">@@SS@@</div>
    </div>
    <div class="bg-amber-50 border-4 border-amber-400 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">一次只做一句</p>
      <p class="text-lg text-slate-700 mt-2">台詞表有幾句，就做幾段語音，後面配影片比較好對。聲音太長、太多字，句尾比較容易被截掉。</p>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@SS@@', ss('語音工具'))

# ---------- 步驟 5：比較與調整 ----------
STEP_TRY = '''
  <!-- ===== 步驟 5：比較與調整（三個小實驗＋選做進階） ===== -->
  <section class="step hidden" data-step="5">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">比一比，找出最適合你影片的聲音</h2>
      <p class="text-slate-600 mt-2 text-lg">拿同一句台詞，做三個小實驗，每個都用耳朵聽、再把結果寫下來。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">實驗一：語氣</p>
      <p class="text-lg text-slate-700 mt-1">同一句台詞，語氣分別選「平穩」「開心」「神秘」各做一次。</p>
      <label for="rec1" class="cute text-lg font-extrabold text-violet-700 block mt-3">三種聲音有什麼不同？</label>
      <textarea id="rec1" data-k="rec1" rows="3" class="fld ans mt-1 text-lg"></textarea>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">實驗二：事件標記</p>
      <p class="text-lg text-slate-700 mt-1">在台詞裡加上「笑」「嘆氣」「咳嗽」「清嗓子」，生成，聽聽看。</p>
      <label for="rec2" class="cute text-lg font-extrabold text-violet-700 block mt-3">哪個標記聽得出來？哪個沒有效果？</label>
      <textarea id="rec2" data-k="rec2" rows="3" class="fld ans mt-1 text-lg"></textarea>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">實驗三：語速</p>
      <p class="text-lg text-slate-700 mt-1">同一句分別用 0.8、1.0、1.2 倍各做一次。想像它是影片的旁白，要讓人聽得清楚。</p>
      <label for="rec3" class="cute text-lg font-extrabold text-violet-700 block mt-3">我覺得最適合配影片的是</label>
      <select id="rec3" data-k="rec3" class="fld ans mt-1 text-lg"><option value="">選一個</option><option>慢 0.8 倍</option><option>正常 1.0 倍</option><option>快 1.2 倍</option></select>
    </div>
    <div class="bg-amber-50 border-4 border-amber-400 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">整支影片，聲音要一致</p>
      <p class="text-lg text-slate-700 mt-2">比完之後，<b>選定一種聲音、一種語氣、一種語速</b>，把台詞表每一句都做一遍。整支影片用同一個聲音，聽起來才像同一個人在講。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">選做：進階版</p>
      <p class="text-lg text-slate-600 mt-1">按頁首的「進階版」，能挑更多語氣。做完前面的再來玩。<b>「上傳參考聲音」請回頭看規範，只能用自己的聲音。</b></p>
      <div class="mt-3">@@SS@@</div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@SS@@', ss('進階'))

# ---------- 步驟 6：下載到資料夾、上傳 Drive ----------
STEP_SAVE = '''
  <!-- ===== 步驟 6：下載到資料夾、上傳 Google 雲端硬碟 ===== -->
  <section class="step hidden" data-step="6">
    <div class="bg-white border-4 border-orange-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-orange-700 m-0">把語音存起來，再上傳雲端</h2>
      <p class="text-slate-600 mt-2 text-lg">工具裡的「最近紀錄」最多只留 10 筆，所以做好的語音要<b>下載成檔案</b>，再<b>上傳到雲端硬碟</b>備份。</p>
    </div>
    <div class="bg-white border-4 border-orange-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-orange-700 m-0">一、下載到資料夾</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>每做好一句，在右邊「<b>最近紀錄</b>」找到那一筆，按「<b>下載 WAV</b>」。</li>
        <li>檔案會存到瀏覽器的<b>下載</b>資料夾。如果跳出「另存新檔」視窗，就選<b>你自己的資料夾</b>。</li>
        <li>檔名照台詞順序改成「<b>第1句</b>」「<b>第2句</b>」「<b>第3句</b>」……，之後配影片才不會排錯。</li>
        <li>打開資料夾，每一個檔案<b>雙擊聽一遍</b>，確認都有聲音、句子是完整的。</li>
      </ol>
    </div>
    <div class="bg-white border-4 border-orange-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-orange-700 m-0">二、上傳到 Google 雲端硬碟</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>瀏覽器打開 <b>drive.google.com</b>，用<b>學校的帳號</b>登入。</li>
        <li>左上角按「<b>新增</b>」→「<b>新資料夾</b>」，取名「<b>旁白語音</b>」，按「建立」，再<b>點兩下</b>進去。</li>
        <li>按「<b>新增</b>」→「<b>檔案上傳</b>」，到你存檔的資料夾，按 <b>Ctrl＋A</b> 全選，按「開啟」。也可以直接把檔案<b>拖進網頁</b>。</li>
        <li>右下角出現「<b>上傳完成</b>」，檔案都出現在列表裡。<b>點一個檔案</b>，確認能播放。</li>
      </ol>
    </div>
    <div class="bg-amber-50 border-4 border-amber-400 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-amber-800 m-0">為什麼要上傳？</p>
      <p class="text-lg text-slate-700 mt-2">放在電腦上的檔案，換一台電腦或電腦重置就可能不見。放進雲端硬碟，<b>之後在 Canva 放旁白</b>，用哪一台電腦都拿得到。</p>
    </div>
    <div class="bg-white border-4 border-orange-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-orange-700 m-0">用完了</p>
      <p class="text-lg text-slate-700 mt-1">關掉瀏覽器頁面，再雙擊「<b>停止語音引擎.bat</b>」，把顯示卡讓給下一位同學。</p>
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
      <p class="text-slate-600 mt-2 text-lg">對照下面每一項，做到了再勾，最後按繳交。</p>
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


ORDER = [STEP_BACK, STEP_INTRO, STEP_ETHICS, STEP_MAKE, STEP_TRY, STEP_SAVE, STEP_SUBMIT]  # 2026-12-08 老師：光貼字幕就一節課，找素材／放進素材（STEP_FIND、STEP_PUT）移出本節
NAMES = ['拿回台詞表', '認識AI語音生成', '使用規範與倫理', '打開工具做第一句', '比較與調整', '下載與上傳雲端', '檢查繳交']
BODY = (NL + ''.join(renum(s, i + 1) for i, s in enumerate(ORDER)) + NL).replace('bg-white border-4', 'bg-[#FFF8EC] border-4')

_TEXTS = ['cat', 'hook', 'src', 'core', 'vtitle', 'rec1', 'rec2', 'rec3'] + ['%s%d' % (p, i) for p in 'sg' for i in range(1, M.MAXR + 1)]
CHOICES = {
    'chk': {'opts': ['每一句台詞都做成語音，下載存好了，沒有少句', '每一段我都聽過，唸錯或怪怪的地方已經重做', '整支影片的聲音、語氣、語速前後一致', '我沒有用別人的聲音，也沒有做誤導或傷害別人的內容', '檔案都上傳到我的雲端硬碟「旁白語音」資料夾了'], 'multi': True, 'block': True},
}
CFG = {
    'ws': 'g5-L12', 'lessonPath': 'g5/L12', 'title': 'AI 語音旁白生成', 'stateKey': 'g5L12flow',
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
      '自查表：已勾 '+((state.chk||[]).length)+' 項（共 5 項）','語速選擇：'+(state.rec3||'還沒選')];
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
    var t='我的台詞表\n我的主題：\n'+topicLines()+'\n影片標題：'+(state.vtitle||'')+'\n\n台詞：',n=0;
    slots().forEach(function(i){n++;var g=SEGI[state['g'+i]];t+='\n\n第 '+n+' 句（'+g[0]+g[3]+'）：'+(state['s'+i]||'')+'';});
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
    return authResolved.then(function(){return ensureAuth();}).then(function(){
      var wss=['g5-L12','g5-L11','g5-L10'],k=0;
      function older(){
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
      }
      function nx(){
        if(k>=wss.length)return older();
        return getDoc(i,wss[k++],'script').then(function(d){return d.exists?{sc:(d.data()||{}).data||{}}:nx();});
      }
      return nx();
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
    'summary': '拿回台詞表；認識 AI 語音生成；說明使用規範與倫理（不冒用聲音、不做假訊息、標註 AI、非商業）；用本機 BreezeTTS 2 把台詞做成旁白語音；比較語氣、事件標記、語速；下載到資料夾並上傳 Google 雲端硬碟；自己檢查後繳交。',
    'questions': [
        {'qid': 'scriptAll', 'prompt': '我的完整台詞表（每一句台詞）。', 'mode': 'checklist',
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


t = sub1(r'<title>.*?</title>', '<title>AI 語音旁白生成｜L12 教學活動</title>', t)
t = sub1(r'<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">.*?</h1>',
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">AI 語音生成：做出影片旁白</h1>', t)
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
