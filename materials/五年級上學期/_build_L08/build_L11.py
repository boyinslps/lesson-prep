# -*- coding: utf-8 -*-
# 產生五上 L11「Canva 開專案、填入台詞、找素材放進 Canva」學習單（2026-12-01 老師指定）。
#   步驟：拿回台詞表 → 找素材 → 放進 Canva → 記下來源 → 檢查繳交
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


# ---------- 步驟 2：Canva 開專案、認識面板 ----------
CANVA_PANEL_SVG = '''<svg viewBox="0 0 640 360" class="w-full max-w-[640px] mx-auto" role="img" aria-label="Canva 編輯畫面示意：上方有專案名稱、預覽、分享；左邊是工具列；中間是頁面；下方有新增頁面">
  <rect x="2" y="2" width="636" height="356" rx="12" fill="#F1F5F9" stroke="#94A3B8" stroke-width="3"/>
  <rect x="2" y="2" width="636" height="44" rx="12" fill="#C7D2FE" stroke="#6366F1" stroke-width="3"/>
  <text x="44" y="31" font-size="18" font-weight="700" fill="#312E81">專案名稱</text>
  <text x="470" y="31" font-size="18" font-weight="700" fill="#312E81">預覽　分享</text>
  <rect x="2" y="48" width="96" height="310" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
  <text x="20" y="84" font-size="18" font-weight="700" fill="#78350F">設計</text>
  <text x="20" y="122" font-size="18" font-weight="700" fill="#78350F">元素</text>
  <text x="20" y="160" font-size="18" font-weight="700" fill="#78350F">文字</text>
  <text x="20" y="198" font-size="18" font-weight="700" fill="#78350F">上傳</text>
  <rect x="150" y="70" width="400" height="225" rx="6" fill="#FFF8EC" stroke="#0EA5E9" stroke-width="4"/>
  <text x="285" y="190" font-size="20" font-weight="700" fill="#075985">頁面（影片的一個畫面）</text>
  <rect x="150" y="312" width="400" height="34" rx="8" fill="#E0F7F3" stroke="#14B8A6" stroke-width="3"/>
  <text x="270" y="335" font-size="18" font-weight="700" fill="#115E59">＋ 新增頁面</text>
  <g font-size="22" font-weight="800" fill="#BE123C"><text x="8" y="24">①</text><text x="440" y="31">②</text><text x="106" y="70">③</text><text x="120" y="64">　</text><text x="540" y="92">④</text><text x="126" y="338">⑤</text></g>
</svg>'''

STEP_OPEN = '''
  <!-- ===== 步驟 2：Canva 開專案、認識面板 ===== -->
  <section class="step hidden" data-step="2">
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-rose-700 m-0">在 Canva 開專案，認識面板</h2>
      <p class="text-slate-600 mt-2 text-lg">Canva 的影片像<b>會動的簡報</b>：<b>一頁就是一個畫面</b>，一頁放一句台詞。已經有影片專案的人，直接打開自己的專案，看下面的「認識 Canva 面板」。</p>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-rose-700 m-0">開新專案</p>
      <ol class="mt-2 space-y-1 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 Canva，按「<b>建立設計</b>」。</li>
        <li>橫式影片：搜尋「<b>影片</b>」，選影片。直式影片：搜尋「<b>手機影片</b>」，選手機影片。（橫式、直式的差別，後面會講）</li>
        <li>點最上面的名稱，改成下面的「專案名稱」。</li>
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
        <li><b class="text-rose-700">①　專案名稱</b>：在左上方，點一下可以改名字。</li>
        <li><b class="text-rose-700">②　預覽、分享</b>：在右上方。「預覽」播放看看；「分享」之後用來輸出、交作業。</li>
        <li><b class="text-rose-700">③　左邊工具列</b>：今天用到「<b>元素</b>」（找素材）、「<b>文字</b>」（放字幕）、「<b>上傳</b>」（放自己存的圖）。</li>
        <li><b class="text-rose-700">④　頁面</b>：中間最大的那一塊，就是影片現在這一個畫面。</li>
        <li><b class="text-rose-700">⑤　＋ 新增頁面</b>：在頁面下方，要多一個畫面就按它。</li>
      </ul>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>頁面</b>：影片裡的一個畫面，一頁放一句字幕。</li>
        <li><b>工具列</b>：左邊那一排，要加字、加圖就從這裡開始。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-rose-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-rose-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="open"></span></div>
      <div id="openOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@PANEL@@', CANVA_PANEL_SVG)

# ---------- 步驟 3：填入台詞（有影片） ----------
STEP_TYPE = '''
  <!-- ===== 步驟 3：把台詞填進 Canva（示範影片取自 L10 的放進台詞） ===== -->
  <section class="step hidden" data-step="3">
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-emerald-700 m-0">把台詞填進 Canva，一句一頁</h2>
      <p class="text-slate-600 mt-2 text-lg">先做好字幕，再放素材。<b>一句台詞一頁</b>，每頁的字幕<b>大小、位置都一樣</b>。</p>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-5 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">看老師示範</p>
      <video class="w-full max-w-[560px] mx-auto rounded-2xl bg-slate-900 mt-3" src="assets/L11_放進台詞.mp4" poster="assets/L11_放進台詞_封面.jpg" controls playsinline preload="none"></video>
    </div>
    <div class="bg-white border-4 border-emerald-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-emerald-700 m-0">照著做</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>左邊按「<b>文字</b>」→「<b>新增文字方塊</b>」，做<b>一個</b>字幕方塊。</li>
        <li>回到你的台詞表（這張學習單的第 1 步，或你的文件），<b>只複製一句台詞</b>，貼進字幕方塊。</li>
        <li>調好字的大小，放在畫面<b>下方</b>。</li>
        <li>字幕方塊做好以後，<b>不要再「新增文字方塊」</b>：點選它，按 <b>Ctrl＋C</b> 複製，到下一頁按 <b>Ctrl＋V</b> 貼上，再把裡面的字換成下一句。這樣每頁的字幕位置和大小都一樣。</li>
        <li>需要多一頁，按下面的「<b>＋ 新增頁面</b>」。一句台詞一頁，做到最後一句。</li>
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

# ---------- 步驟 4：畫面與圖片比例 ----------
def _ratio_svg():
    return '''<svg viewBox="0 0 640 250" class="w-full max-w-[640px] mx-auto" role="img" aria-label="三種情形：橫圖放進橫式頁面剛剛好；橫圖放進直式頁面左右會超出；圖放太小頁面會留白">
  <g font-size="17" font-weight="700" text-anchor="middle">
    <rect x="20" y="40" width="192" height="108" fill="#FFF8EC" stroke="#0EA5E9" stroke-width="4"/>
    <rect x="20" y="40" width="192" height="108" fill="#BAE6FD" opacity=".8"/>
    <text x="116" y="100" fill="#075985">橫圖</text>
    <text x="116" y="176" fill="#334155">橫式頁面 16：9</text>
    <text x="116" y="198" fill="#047857">剛剛好</text>
    <rect x="270" y="20" width="78" height="138" fill="#FFF8EC" stroke="#E11D48" stroke-width="4"/>
    <rect x="236" y="62" width="146" height="82" fill="#FBCFE8" opacity=".75" stroke="#BE123C" stroke-dasharray="6 4" stroke-width="2"/>
    <text x="309" y="107" fill="#9F1239">橫圖</text>
    <text x="309" y="180" fill="#334155">直式頁面 9：16</text>
    <text x="309" y="202" fill="#BE123C">兩邊超出去</text>
    <text x="309" y="224" fill="#BE123C">超出的看不到</text>
    <rect x="430" y="40" width="192" height="108" fill="#FFF8EC" stroke="#0EA5E9" stroke-width="4"/>
    <rect x="490" y="70" width="72" height="40" fill="#BAE6FD" opacity=".9"/>
    <text x="526" y="96" fill="#075985">圖太小</text>
    <text x="526" y="176" fill="#334155">橫式頁面 16：9</text>
    <text x="526" y="198" fill="#B45309">四周留白</text>
  </g>
</svg>'''

STEP_RATIO = '''
  <!-- ===== 步驟 4：畫面與圖片比例 ===== -->
  <section class="step hidden" data-step="4">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">畫面比例，和圖片比例</h2>
      <p class="text-slate-600 mt-2 text-lg">找素材以前，先搞懂一件事：<b>頁面有形狀，圖片也有形狀</b>。形狀不一樣，放進去就會超出去或留白。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">什麼是比例？</p>
      <p class="text-lg text-slate-700 mt-2">比例就是畫面的<b>寬</b>和<b>高</b>的比。兩種最常見：</p>
      <div class="flex flex-wrap items-end justify-center gap-10 mt-4">
        <div class="text-center">
          <div class="bg-sky-100 border-4 border-sky-400 rounded-xl flex items-center justify-center text-sky-800 font-extrabold text-xl" style="width:224px;height:126px">橫式　16：9</div>
          <p class="text-lg text-slate-700 mt-2">像電腦螢幕、電視。<br>在教室電腦上播最合適。</p>
        </div>
        <div class="text-center">
          <div class="bg-rose-100 border-4 border-rose-400 rounded-xl flex items-center justify-center text-rose-800 font-extrabold text-xl" style="width:126px;height:224px">直式<br>9：16</div>
          <p class="text-lg text-slate-700 mt-2">像手機拿直看。<br>前面看的兩支示範就是直式。</p>
        </div>
      </div>
      <p class="text-lg text-slate-700 mt-4">橫的、直的都可以，你的專案是哪一種，就是哪一種。</p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">圖片放進頁面會怎樣？</p>
      <div class="mt-3">@@RSVG@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>橫式影片，找<b>橫的圖</b>最剛好；直式影片，找<b>直的圖</b>最剛好。找圖的時候就先看形狀。</li>
        <li>圖超出頁面的部分，<b>影片裡看不到</b>。重要的東西不要放在邊邊。</li>
        <li>圖太小就拖<b>角</b>放大；太大就拖角縮小。一定要拖<b>四個角</b>，圖才不會被拉歪、變形。</li>
        <li>圖有多餘的部分，<b>連點兩下</b>那張圖，可以<b>裁切</b>掉不要的邊。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-violet-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="ratio"></span></div>
      <div id="ratioOpts" class="space-y-2 mt-3"></div>
    </div>
    <div class="stepnav"></div>
  </section>
'''.replace('@@RSVG@@', _ratio_svg())

# ---------- 步驟 5：找素材 ----------
STEP_FIND = '''
  <!-- ===== 步驟 5：用關鍵字找素材 ===== -->
  <section class="step hidden" data-step="5">
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-sky-700 m-0">照關鍵字，找每一句的素材</h2>
      <p class="text-slate-600 mt-2 text-lg">打開你的台詞表文件，看每一句下面的<b>關鍵字</b>，拿去搜尋。<b>每一句至少找 1 個素材</b>（圖片或短影片），一句最多放 2 個。兩個地方可以找，挑你好找的。</p>
    </div>
    <div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 1　Canva 元素（先從這裡找）</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li>打開 Canva，進到你自己的影片專案。</li>
        <li>左邊工具列按「<b>元素</b>」，在搜尋框打上<b>關鍵字</b>，按 Enter。</li>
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
        <li>點開一張圖看大圖，挑<b>形狀和你的頁面一樣</b>的：橫式影片找橫的，直式影片找直的。</li>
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
  <!-- ===== 步驟 6：把素材放進 Canva，每一頁 1～2 個 ===== -->
  <section class="step hidden" data-step="6">
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <h2 class="cute text-3xl font-extrabold text-violet-700 m-0">把素材放進 Canva，一頁一句</h2>
      <p class="text-slate-600 mt-2 text-lg">字幕已經一句一頁做好了。現在照<b>頁面順序</b>，把找到的素材放到<b>那一頁</b>。<b>每一頁至少 1 個素材，最多 2 個。</b></p>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">照著做</p>
      <ol class="mt-2 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li><b>Canva 元素</b>找到的：直接<b>點一下</b>素材，它就會放進現在選到的那一頁。</li>
        <li><b>Google 圖片</b>存下來的：Canva 左邊按「<b>上傳</b>」→「<b>上傳檔案</b>」，選剛剛存的圖；再<b>點一下</b>上傳好的圖，放進頁面。</li>
        <li>拖曳素材的<b>四個角</b>調整大小（不會變形），<b>拖曳素材中間</b>移動位置。</li>
        <li>素材<b>不要蓋住字幕</b>，字幕要看得清楚。字幕在下方，素材就放在上方或中間。</li>
        <li>一頁放 2 個素材時，兩個<b>不要重疊</b>，各放一邊。</li>
        <li>每放完一頁，按<b>預覽</b>看一下，字幕和素材都看得到才換下一頁。</li>
      </ol>
    </div>
    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">
      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>
      <ul class="mt-1 space-y-1 text-lg text-slate-700">
        <li><b>上傳</b>：把電腦裡存好的圖，送進 Canva 來用。</li>
      </ul>
    </div>
    <div class="bg-white border-4 border-violet-300 rounded-3xl p-5 mb-5 shadow-sm">
      <div class="flex items-center gap-2 flex-wrap"><p class="cute text-xl font-extrabold text-violet-700 m-0">我做到了</p><span class="qtypeSlot" data-qid="put"></span></div>
      <div id="putOpts" class="space-y-2 mt-3"></div>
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


ORDER = [STEP_BACK, STEP_OPEN, STEP_TYPE, STEP_RATIO, STEP_FIND, STEP_PUT, STEP_SUBMIT]
NAMES = ['拿回台詞表', '開專案認識面板', '填入台詞', '畫面與圖片比例', '找素材', '放進素材', '檢查繳交']
BODY = NL + ''.join(renum(s, i + 1) for i, s in enumerate(ORDER)) + NL

_TEXTS = ['cat', 'hook', 'src', 'core', 'vtitle'] + ['%s%d' % (p, i) for p in 'sg' for i in range(1, M.MAXR + 1)]
CHOICES = {
    'back': {'opts': ['每一句台詞都拿回來了', '我順著看過一遍，台詞沒有問題'], 'multi': True, 'block': True},
    'open': {'opts': ['我打開了自己的影片專案', '專案名稱是「班級座號　影片標題」'], 'multi': True, 'block': True},
    'type': {'opts': ['每一句台詞各放在一頁', '每頁字幕的大小、位置都一樣', '按預覽看過，字幕看得清楚'], 'multi': True, 'block': True},
    'ratio': {'opts': ['我說得出自己的影片是橫式還是直式', '我知道拖四個角縮放，圖才不會變形'], 'multi': True, 'block': True},
    'put': {'opts': ['每一頁都放了 1～2 個素材', '素材沒有蓋住字幕，預覽看得清楚'], 'multi': True, 'block': True},
    'chk': {'opts': ['影片每一頁都有素材，每頁最多 2 個', '字幕看得清楚，沒有被素材蓋住', '素材沒有被拉歪變形，重要的部分沒有超出頁面'], 'multi': True, 'block': True},
}
CFG = {
    'ws': 'g5-L11', 'lessonPath': 'g5/L11', 'title': '找素材放進 Canva', 'stateKey': 'g5L11flow',
    'steps': NAMES,
    'reveals': [], 'revealOf': {}, 'autoFb': [], 'textSettings': [],
    'qtypes': {'back': 'experience', 'open': 'experience', 'type': 'experience', 'ratio': 'experience', 'put': 'experience',
               'chk': 'experience', 'scriptAll': 'open'},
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
    if(nm==='填入台詞')return a('type')&&n!==curStep;
    if(nm==='畫面與圖片比例')return a('ratio')&&n!==curStep;
    if(nm==='放進素材')return a('put')&&n!==curStep;
    return null;   // 只閱讀的步驟、最後的繳交：看過就算完成
  };
  H.report=function(){
    return ['台詞：拿回 '+nS()+' 句（開頭 '+segCount('q')+'、主體 '+segCount('e')+'、CTA '+segCount('c')+'）',
      '影片標題：'+(String(state.vtitle||'').trim()||'還沒寫'),
      '自查表：已勾 '+((state.chk||[]).length)+' 項（共 3 項）'];
  };
  H.showAnswers=function(){};
  H.clear=function(){
    ['back','open','type','ratio','put','chk'].forEach(function(k){state[k]=[];});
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
    'summary': '拿回台詞表；在 Canva 開專案、認識面板；把台詞一句一頁填成字幕；了解頁面與圖片比例；照關鍵字用 Canva 元素或 Google 圖片找素材；把素材放進每一頁（1～2 個、不蓋字幕、不變形）；自己檢查後繳交。',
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


t = sub1(r'<title>.*?</title>', '<title>找素材放進 Canva｜L11 教學活動</title>', t)
t = sub1(r'<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">.*?</h1>',
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">照關鍵字找素材，放進影片</h1>', t)
t = sub1(r'<p class="text-sm text-slate-500 mt-2">L06 Docs[^<]*</p>',
         '<p class="text-sm text-slate-500 mt-2">L11 Canva 開專案・填入台詞・找素材 · 教學活動流程</p>', t)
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
