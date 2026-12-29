# -*- coding: utf-8 -*-
# 產生五上 L14「找素材：一句台詞一個畫面」學習單（2026-12-29，老師要求；接在 L13 後面）。
#   步驟：一句一畫面 → 畫質與長寬 → 用關鍵字找圖（Canva 元素／Google 下載／素材資源庫）→ AI 生成（選做）→ 上傳放到那一句 → 檢查繳交
#   繳交區：自動帶出之前貼過的 Canva 連結（本節 → L13 → L12 週五版 → L12 的 studentWork __progress），按「編輯」改、按「確定」才生效。
#   步驟圖：make_stepimgs_L14.py；示範圖：assets/L14_示範_一句一畫面.jpg（Canva 示範稿匯出）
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
OUTDIR = os.path.join(ROOT, 'L14_找素材與一句一畫面')
OUT = os.path.join(OUTDIR, '五上_L14_找素材與一句一畫面.html')
PORTAL = 'https://boyinslps.github.io/pcclass/games/'
NL = chr(10)
_SSIDX = json.load(io.open(os.path.join(OUTDIR, 'assets', '步圖', 'index.json'), encoding='utf8'))


def ss(name):
    return '<div class="ss" data-ss data-imgs=\'%s\'></div>' % json.dumps(_SSIDX[name], ensure_ascii=False).replace("'", '&#39;')


def head(tone, title, lead):
    return ('<div class="bg-white border-4 border-%s-300 rounded-3xl p-6 mb-5 shadow-sm"><h2 class="cute text-3xl font-extrabold text-%s-700 m-0">%s</h2>'
            '<p class="text-slate-600 mt-2 text-lg">%s</p></div>\n') % (tone, tone, title, lead)


def card(tone, title, body):
    return ('<div class="bg-white border-4 border-%s-300 rounded-3xl p-6 mb-5 shadow-sm"><p class="cute text-xl font-extrabold text-%s-700 m-0">%s</p>%s</div>\n'
            % (tone, tone, title, body))


def ul(*items):
    return '<ul class="mt-3 space-y-2 text-lg text-slate-700 list-disc pl-6">' + ''.join('<li>%s</li>' % x for x in items) + '</ul>'


def terms(*items):
    return ('<div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5"><p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>'
            '<ul class="mt-1 space-y-1 text-lg text-slate-700">' + ''.join('<li><b>%s</b>：%s</li>' % x for x in items) + '</ul></div>\n')


def demo(img, points, alt):
    pic = '<img src="%s" alt="%s" class="w-full rounded-2xl border-2 border-slate-300 mt-3">' % (img, alt) if img else ''
    return ('<div class="bg-amber-50 border-4 border-amber-400 rounded-3xl p-5 mb-5 shadow-sm"><p class="cute text-xl font-extrabold text-amber-800 m-0">老師示範</p>'
            + pic + ul(*points) + '</div>\n')


DEMO_IMG = 'assets/L14_示範_一句一畫面.jpg'

# ---------- 1 一句一畫面 ----------
def _rows():
    rows = M.DEMOS['fact']['rows']
    return ''.join('<tr class="border-b border-slate-200"><td class="py-1.5 pr-3 font-bold">%d</td><td class="py-1.5 pr-3">%s</td><td class="py-1.5 font-bold text-amber-800">%s</td></tr>'
                   % (n, r[1], r[3]) for n, r in enumerate(rows, 1))


S1 = (head('fuchsia', '先檢查：一句台詞，一個語音', '打開你的 <b>Canva 影片</b>。語音都放好了，再開始找圖。')
      + card('fuchsia', '把語音都放上去',
             '<ol class="mt-3 space-y-2 text-lg text-slate-700 list-decimal pl-6"><li>把<b>每一句的音檔</b>都上傳到 Canva，放進時間軸。</li>'
             '<li>一句一句對：每一句<b>字幕</b>下面，都有<b>一個語音</b>。</li><li>從頭播放一次，少哪一句，就補哪一句。</li></ol>'
             '<img src="assets/L14_語音檢查.jpg" alt="Canva 時間軸：前 4 句字幕下面都有語音，第 5 句沒有語音，要補" class="w-full rounded-2xl border-2 border-slate-300 mt-4">'
             '<p class="text-lg text-slate-700 mt-4 mb-0">忘記怎麼做？看上一節：<a href="https://boyinslps.github.io/pcclass/g5/L13/" target="_blank" rel="noopener" class="cute inline-block no-underline bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-lg font-extrabold rounded-2xl px-5 py-2 ml-1">語音合成學習單 ↗</a></p>')
      + head('violet', '今天的目標：一句台詞，一個畫面', '打開你的<b>台詞表文件</b>和 <b>Canva 影片</b>，數一數：每一句台詞，至少要有一張圖。')
      + card('violet', '每一句用自己的關鍵字找圖',
             '<div class="overflow-x-auto mt-3"><table class="w-full text-lg text-left"><tr class="border-b-2 border-slate-300 text-slate-500"><th class="py-1 pr-3">第幾句</th><th class="py-1 pr-3">台詞</th><th class="py-1">關鍵字</th></tr>' + _rows() + '</table></div>')
      + demo(DEMO_IMG, ['7 句台詞，就有 <b>7 個畫面</b>。', '一張圖說不清楚，<b>可以放兩張</b>：第 2 句放血和藍色顏料，第 4 句放章魚和鰓。', '標題、圖片、字幕，<b>每一句都在同樣的位置</b>。'], '老師的示範影片：七句台詞，每一句都有圖，第 2 句和第 4 句各有兩張，標題在上、圖片在中間、字幕在下'))

# ---------- 2 畫質與長寬 ----------
_l11 = io.open(os.path.join(HERE, 'build_L11.py'), encoding='utf8').read()
_a = _l11.index('def _px_svg():'); _b = _l11.index("FIND_SITES = '''")
exec(compile(_l11[_a:_b], 'px_svg', 'exec'))          # 沿用 L11 設計好的像素圖

ORIENT = """<svg viewBox="0 0 700 210" class="w-full max-w-[700px] mx-auto mt-3" role="img" aria-label="橫向的圖放進直式影片的圖片區剛好；直向的圖會太高">
<g font-size="17" font-weight="800" text-anchor="middle">
<rect x="40" y="35" width="200" height="120" rx="6" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/><text x="140" y="102" fill="#075985">橫向：寬比高長</text><text x="140" y="190" fill="#047857">放進圖片區剛剛好</text>
<rect x="330" y="10" width="95" height="150" rx="6" fill="#FECDD3" stroke="#E11D48" stroke-width="3"/><text x="378" y="80" fill="#9F1239">直向</text><text x="378" y="102" fill="#9F1239">高比寬長</text><text x="378" y="190" fill="#BE123C">會蓋到標題和字幕</text>
<rect x="540" y="5" width="100" height="168" fill="#FFF8EC" stroke="#475569" stroke-width="3"/><rect x="546" y="12" width="88" height="22" fill="#FDE68A"/><text x="590" y="29" font-size="14" fill="#78350F">標題</text><rect x="546" y="50" width="88" height="66" fill="#BAE6FD"/><text x="590" y="89" font-size="15" fill="#075985">圖片區</text><rect x="546" y="134" width="88" height="26" fill="#BBF7D0"/><text x="590" y="153" font-size="14" fill="#166534">字幕</text><text x="590" y="196" fill="#334155">你的影片</text>
</g></svg>"""
# 同一張照片真的存成兩種大小（不是後製模糊），放到一樣大來比
def _pxc(img, tag, size, alt):
    return ('<div><p class="cute text-xl font-extrabold text-slate-800 mt-0 mb-2">%s <span class="text-lg text-slate-600">%s</span></p>'
            '<img src="assets/%s" alt="%s" class="rounded-2xl border-2 border-slate-300" style="width:100%%;aspect-ratio:3/2;display:block"></div>') % (tag, size, img, alt)


PXCMP = ('<p class="text-lg text-slate-700 mt-6 mb-3">同一張照片，放到一樣大：</p><div class="grid grid-cols-2 gap-5">'
         + _pxc('L14_畫質_高_1200.jpg', '像素多', '1200 × 800', '像素多的章魚照片，皮膚紋路很清楚')
         + _pxc('L14_畫質_低_120.jpg', '像素少', '120 × 80', '像素少的同一張照片，放大後模糊')
         + '</div><p class="text-sm text-slate-500 mt-2 mb-0">照片：LASZLO ILYES，CC BY 2.0，Wikimedia Commons，已縮小</p>')
S2 = (head('sky', '先會挑：畫質和長寬', '找圖以前，先知道什麼樣的圖放進影片才清楚。')
      + card('sky', '畫質：像素越多，越清楚', '<div class="mt-3">' + _px_svg() + '</div>' + PXCMP)
      + card('sky', '長寬：選橫向的圖', ORIENT)
      + demo('', ['挑<b>橫向</b>的圖，寬<b>盡量 1000 px 以上</b>。', '在 Google 圖片點開圖，右下角會寫尺寸，例如 <b>1600 × 900</b>，第一個數字是寬。'], '')
      + terms(('像素（px）', '圖片裡一個個小方格'), ('畫質', '圖清不清楚')))

# ---------- 3 找圖、下載 ----------
def site(url, tone, name, text, img=None):
    pic = '<img src="assets/%s" alt="%s 網站首頁" style="width:100%%;display:block;border:2px solid #94A3B8;border-radius:10px" class="mb-2">' % (img, name) if img else ''
    return ('<a href="%s" target="_blank" rel="noopener" class="block bg-%s-50 hover:bg-%s-100 border-4 border-%s-300 rounded-2xl p-3 no-underline">%s'
            '<p class="cute text-lg font-extrabold text-%s-800 m-0">%s ↗</p><p class="text-base text-slate-700 mt-1">%s</p></a>') % (url, tone, tone, tone, pic, tone, name, text)


SITES = ('<div class="grid sm:grid-cols-2 gap-4 mt-3">'
         + site('https://www.irasutoya.com/', 'rose', 'いらすとや', '日本可愛插畫，可用<b>英文</b>搜尋', 'L14_site_irasutoya.jpg')
         + site('https://www.flaticon.com/', 'amber', 'Flaticon', '小圖示、貼紙風，用<b>英文</b>搜尋', 'L14_site_flaticon.jpg')
         + site('https://pixabay.com/zh/', 'emerald', 'Pixabay', '照片、插圖、短影片，可用<b>中文</b>搜尋')
         + site('https://www.pexels.com/zh-tw/', 'sky', 'Pexels', '清楚的照片、短影片，可用<b>中文</b>搜尋') + '</div>')


def tabs(items):
    b = ''.join('<button type="button" class="mtab%s" data-mt="%d"><span class="cute text-xl font-extrabold">%s</span><br><small>%s</small></button>' % (' on' if i == 0 else '', i, t, s) for i, (t, s, _) in enumerate(items))
    p = ''.join('<div class="mpane%s bg-white border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm" data-mp="%d">%s</div>' % ('' if i == 0 else ' hidden', i, h) for i, (_, _, h) in enumerate(items))
    return '<div class="grid grid-cols-3 gap-3 mb-4">' + b + '</div>\n' + p


# 關鍵字重點（複習 L10 第 4 步；2026-12-29 老師：要聯想，把抽象轉成具體，而且能表達台詞）
KW = [('你知道嗎？', '看不到畫面', '想問問題的樣子', '燈泡　問號'),
      ('章魚是一種住在海裡的<b>軟體動物</b>。', '「軟體」看不到', '軟軟的身體，擠進石縫', '章魚　石縫'),
      ('讓我們來<b>破解</b>這個<b>謠言</b>。', '「破解」「謠言」看不到', '拿放大鏡調查', '放大鏡'),
      ('兩顆心臟，把血送去<b>鰓</b>。', '只打「鰓」，會找到別的動物', '章魚的鰓', '章魚　鰓')]
KWCARD = card('amber', '想關鍵字：把看不到的，變成看得到的',
              '<div class="overflow-x-auto mt-3"><table class="w-full text-lg text-left"><tr class="border-b-2 border-slate-300 text-slate-500"><th class="py-1 pr-3">台詞</th><th class="py-1 pr-3">問題在哪</th><th class="py-1 pr-3">聯想到的畫面</th><th class="py-1">關鍵字</th></tr>'
              + ''.join('<tr class="border-b border-slate-200"><td class="py-2 pr-3">%s</td><td class="py-2 pr-3 text-rose-700">%s</td><td class="py-2 pr-3">%s</td><td class="py-2 font-bold text-emerald-700 whitespace-nowrap">%s</td></tr>' % x for x in KW)
              + '</table></div><p class="cute text-lg font-extrabold text-amber-800 mt-4 mb-0">選圖以前，問自己三件事</p>'
              + '<ol class="mt-2 space-y-1 text-lg text-slate-700 list-decimal pl-6"><li>這個關鍵字，<b>看得到</b>嗎？</li><li>有指定的動物、東西，<b>加上去</b>了嗎？</li><li>只看這張圖，<b>猜得到這句台詞</b>在說什麼嗎？</li></ol>')

S3 = (head('sky', '用關鍵字，找每一句的圖', '看台詞表文件，<b>第 1 句的關鍵字</b>先找，找到再換第 2 句。三個地方挑一個（點一下切換）。')
      + KWCARD
      + tabs([('Canva 元素', '先從這裡找', ss('canva找')),
              ('Google 圖片', '要下載再上傳', ss('google找')),
              ('素材資源庫', '要下載再上傳', '<p class="text-lg text-slate-700 m-0">點卡片開新視窗，下載圖片，檔名用 <b>01、02、03</b>。</p>' + SITES)])
      + card('rose', '這些圖不要用', ul('看得出是誰的<b>同學、老師</b>照片。', '有<b>浮水印</b>的圖。', '和那一句台詞<b>沒有關係</b>的圖。'))
      + '<p class="text-lg text-slate-700 mb-5 px-2">找不到合適的圖，下一步可以用 <b>AI 生成</b>。</p>\n'
      + demo('', ['第 2 句「而且牠的血是藍色的。」，老師分成兩張找：「<b>血</b>」和「<b>藍色　顏料</b>」。', '搜尋不到想要的，就<b>換一個字</b>再找。'], '')
      + terms(('抽象', '看不到、摸不到的，例如「破解」'), ('具體', '看得到的，例如「放大鏡」'), ('素材', '放進影片的圖片、插圖、短影片'), ('素材資源庫', '專門放圖片和影片給人下載的網站')))

# ---------- 4 AI 生成圖片（選做；提示詞、把圖片說清楚）----------
# 提示詞＝一串固定指令，學生只填風格、方向、台詞（2026-12-29 老師：原本六格表太多，改成把台詞直接交給 Gemini）
STYLES = ['紀錄片', '寫實照片', '卡通', '插畫', '3D 遊戲', '科普圖解']
DIRS = ['橫向', '直向', '正方形']


def _sel(k, label, opts, own=False):
    return ('<select data-k="%s" aria-label="%s" class="fld ans text-xl font-bold" style="width:auto;display:inline-block;margin:0 4px">' % (k, label)
            + ''.join('<option>%s</option>' % o for o in opts) + ('<option>自己寫</option>' if own else '') + '</select>'
            + ('<input type="text" data-k="%sOwn" data-own="%s" autocomplete="off" aria-label="%s（自己寫）" class="fld ans text-xl hidden" style="width:9em;margin:0 4px">' % (k, k, label) if own else ''))


def _pic(img, alt, tag):
    return ('<div><p class="cute text-xl font-extrabold text-slate-800 mt-0 mb-2">%s</p>'
            '<img src="assets/%s" alt="%s" class="w-full rounded-2xl border-2 border-slate-300"></div>') % (tag, img, alt)


SAI = (head('violet', '選做：用 AI 生成圖片', '找不到合適的圖再用。圖都找齊了，直接到下一步。')
       + card('violet', '把台詞交給 AI',
              '<p class="text-lg text-slate-700 mt-2 mb-0">貼上<b>一句</b>還沒有圖的台詞。風格和方向可以換。</p>'
              '<div class="bg-violet-50 border-2 border-violet-200 rounded-2xl p-5 mt-3 text-xl text-slate-800" style="line-height:2.4">我要做一支講解影片，希望是' + _sel('pStyle', '風格', STYLES, True)
              + '的風格，圖片是' + _sel('pDir', '圖片方向', DIRS) + '。請根據我的台詞，生成一張能展現台詞含意，或可以當作示範的圖片。圖裡不要有文字。<br>台詞：<input type="text" data-k="pLine" autocomplete="off" aria-label="台詞" class="fld ans text-xl" style="width:calc(100% - 4em)"></div>'
              '<div class="flex gap-3 flex-wrap items-center mt-3"><button type="button" id="aiCopy" class="ans cute bg-violet-600 hover:bg-violet-700 text-white text-lg font-extrabold rounded-2xl px-6 py-2">複製提示詞</button>'
              '<a href="https://gemini.google.com/" target="_blank" rel="noopener" class="cute inline-block no-underline bg-sky-600 hover:bg-sky-700 text-white text-lg font-extrabold rounded-2xl px-6 py-2">打開 Gemini ↗</a><span id="aiMsg" class="text-base font-bold text-emerald-700"></span></div>'
              '<p class="text-lg text-slate-700 mt-4 mb-0">在 Gemini 貼上提示詞，<b>先選「建立圖像」再送出</b>：</p>'
              '<ol class="mt-2 space-y-1 text-lg text-slate-700 list-decimal pl-6"><li>按左下角的「<b>＋</b>」。</li><li>選「<b>建立圖像</b>」。</li><li>按箭頭送出。</li></ol>'
              '<img src="assets/L14_Gemini_建立圖像.jpg" alt="Gemini 畫面：1 按左下角的加號，2 選建立圖像，3 按右下角的箭頭送出" class="w-full rounded-2xl border-2 border-slate-300 mt-3" style="max-width:760px">')
       + card('violet', '成果：同一句台詞，兩種風格',
              '<p class="text-lg text-slate-700 mt-2 mb-0">台詞：<b>兩顆心臟，把血送去鰓。</b></p>'
              '<div class="grid sm:grid-cols-2 gap-5 mt-4 items-start">'
              + _pic('L14_AI_紀錄片.jpg', 'AI 生成：像紀錄片的章魚，看得到身體裡的心臟和鰓', '紀錄片')
              + _pic('L14_AI_卡通.jpg', 'AI 生成：卡通章魚，看得到身體裡的心臟和鰓', '卡通') + '</div>')
       + card('violet', '看一看，再放進影片',
              '<ol class="mt-3 space-y-2 text-lg text-slate-700 list-decimal pl-6"><li>跟你<b>查過的資料</b>比一比。AI 會畫錯，例如章魚的腳不是八隻。</li>'
              '<li>不對，就告訴 AI <b>哪裡要改</b>。例如：章魚要有八隻腳，其他不變。</li>'
              '<li>放進 Canva 以後，在圖片角落加上文字「<b>AI 生成</b>」。</li></ol>')
       + demo('', ['第 4 句「兩顆心臟，把血送去鰓。」用 AI 生成，右下角標上「<b>AI 生成</b>」。'], '').replace('</ul></div>', '</ul><img src="assets/L14_AI_標註.jpg?v=4" alt="老師的示範：AI 生成的章魚圖，右下角有 AI 生成四個字" class="rounded-2xl border-2 border-slate-300 mt-3 mx-auto" style="width:100%;max-width:340px"></div>')
       + terms(('提示詞', '你打給 AI 的話，告訴它要做什麼'), ('AI 生成', '圖是 AI 做的，不是真的照片，要標出來')))

# ---------- 5 上傳、放進影片 ----------
def _align():
    def r(x, y, w, t, f, s, c):
        return '<rect x="%d" y="%d" width="%d" height="42" rx="8" fill="%s" stroke="%s" stroke-width="3"/><text x="%d" y="%d" font-size="18" font-weight="700" text-anchor="middle" fill="%s">%s</text>' % (x, y, w, f, s, x + w / 2, y + 27, c, t)
    s, x = '', 20
    for n, w in ((1, 150), (2, 190), (3, 230)):
        s += r(x, 10, w, '第 %d 句字幕' % n, '#BBF7D0', '#16A34A', '#166534') + r(x, 62, w, '圖 0%d' % n, '#BAE6FD', '#0284C7', '#075985') + r(x, 114, w, '聲音 0%d' % n, '#DDD6FE', '#7C3AED', '#4C1D95')
        x += w + 10
    return '<svg viewBox="0 0 630 166" class="w-full max-w-[680px] mx-auto mt-3" role="img" aria-label="每一句的字幕、圖片、聲音，開頭和結尾都對齊">' + s + '</svg>'


S4 = (head('emerald', '上傳，放到那一句', '一次做一句：放好第 1 句，再放第 2 句。Canva 元素的圖不用上傳，從第 3 張開始看。')
      + card('emerald', '看圖做', '<div class="mt-3">' + ss('放素材') + '</div>')
      + card('emerald', '時間軸：圖和字幕一樣長', _align() + ul('圖太長或太短，拖圖片片段的<b>左右邊緣</b>，和那一句字幕對齊。', '上一句的圖結束，<b>下一句的圖</b>才出現。'))
      + demo(DEMO_IMG, ['每一張圖都放在<b>中間</b>，一樣寬。', '全部放好，從頭<b>播放一次</b>，每一句都有圖。'], '老師的示範影片：每一句的圖都在中間同樣的位置'))

# ---------- 6 檢查、繳交 ----------
S5 = (head('indigo', '檢查，確認連結，繳交', '從頭播放一次，再確認下面的連結是不是這一個影片。')
      + '<div class="bg-white border-4 border-indigo-300 rounded-3xl p-6 mb-5 shadow-sm"><p class="cute text-xl font-extrabold text-indigo-700 m-0">我檢查過了</p><div class="flex items-center gap-2 flex-wrap mt-1"><span class="qtypeSlot" data-qid="chk"></span></div><div id="chkOpts" class="space-y-2 mt-3"></div></div>\n'
      + """<div class="bg-white border-4 border-sky-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">我的 Canva 影片連結</p>
      <div class="flex items-center gap-2 flex-wrap mt-1"><span class="qtypeSlot" data-qid="canvaLink"></span></div>
      <div id="linkView" class="hidden mt-3">
        <p id="linkAsk" class="text-lg text-slate-700 mt-0 mb-2"><b>點開連結</b>，看看是不是<b>你自己的影片</b>。</p>
        <a id="linkA" target="_blank" rel="noopener" class="block break-all text-lg font-bold text-sky-800 underline bg-sky-50 border-2 border-sky-200 rounded-2xl px-4 py-3"></a>
        <div class="flex gap-2 flex-wrap mt-3">
          <button type="button" id="linkMine" class="hidden ans cute bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-extrabold rounded-2xl px-6 py-2">是我的影片</button>
          <button type="button" id="linkEdit" class="ans cute bg-amber-500 hover:bg-amber-600 text-white text-lg font-extrabold rounded-2xl px-6 py-2">編輯</button>
        </div>
      </div>
      <div id="linkForm" class="hidden mt-3">
        <p class="text-lg text-slate-700 m-0">Canva 右上角「<b>分享</b>」→「<b>任何人都可以編輯</b>」→「<b>複製連結</b>」，貼在這裡。</p>
        <input id="linkInput" type="text" autocomplete="off" aria-label="Canva 影片連結" class="fld ans mt-2 text-lg">
        <div class="flex gap-2 flex-wrap mt-3">
          <button type="button" id="linkOk" class="ans cute bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-extrabold rounded-2xl px-6 py-2">確定</button>
          <button type="button" id="linkCancel" class="ans bg-white border-2 border-slate-300 text-slate-700 font-bold rounded-2xl px-5 py-2">取消</button>
        </div>
      </div>
      <p id="linkMsg" class="text-base font-bold mt-2 min-h-[24px]"></p>
    </div>
    <div class="bg-white border-4 border-indigo-300 rounded-3xl p-5 shadow-sm text-center mt-6">
      <h2 class="cute text-xl font-extrabold text-indigo-700 mb-3">繳交學習單</h2>
      <button id="submitBtn" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white cute text-xl font-extrabold rounded-2xl py-3">繳交學習單</button>
      <p id="submitStat" class="text-sm font-bold mt-3 min-h-[20px]"></p>
    </div>
    <div id="rewardBox" class="hidden text-center bg-gradient-to-b from-indigo-100 to-sky-100 border-4 border-indigo-300 rounded-3xl p-7 mt-6">
      <h2 class="cute text-3xl font-extrabold text-indigo-700">已經繳交了！</h2>
      <div class="flex flex-wrap gap-3 justify-center mt-4"><a href="@@PORTAL@@" target="_blank" rel="noopener" class="cute inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-2xl font-extrabold rounded-2xl px-10 py-4">電腦教室遊戲網站</a></div>
    </div>
""".replace('@@PORTAL@@', PORTAL)
      + '<div class="mt-6">' + demo(DEMO_IMG, ['數一數：<b>7 句台詞，每一句都有圖</b>，沒有少。', '圖片沒有蓋住標題和字幕。'], '老師完成的示範影片') + '</div>')

NAMES = ['一句一畫面', '畫質與長寬', '用關鍵字找圖', 'AI 生成（選做）', '上傳放進影片', '檢查並繳交']
BODY = NL + ''.join('  <section class="step%s" data-step="%d">\n%s    <div class="stepnav"></div>\n  </section>\n' % ('' if i == 0 else ' hidden', i + 1, s)
                    for i, s in enumerate((S1, S2, S3, SAI, S4, S5))) + NL
BODY = BODY.replace('bg-white border-4', 'bg-[#FFF8EC] border-4')

CHK = ['每一句台詞，都有一張圖', '每一張圖，都和那一句台詞有關', '圖片清楚，沒有變糊、沒有變形', '圖片沒有蓋住標題和字幕', '圖片和那一句字幕同時出現、同時結束', 'AI 做的圖，都標了「AI 生成」（沒有用 AI 也打勾）']
CFG = {
    'ws': 'g5-L14', 'lessonPath': 'g5/L14', 'title': '找素材：一句台詞一個畫面', 'stateKey': 'g5L14flow',
    'steps': NAMES, 'reveals': [], 'revealOf': {}, 'autoFb': [], 'textSettings': [],
    'qtypes': {'chk': 'experience', 'canvaLink': 'open'},
    'choices': {'chk': {'opts': CHK, 'multi': True, 'block': True}},
    'texts': ['canvaLink', 'pStyle', 'pStyleOwn', 'pDir', 'pLine'],
    'patterns': {'canvaLink': r'^https?://(www\.)?canva\.(com|link)/\S+'},
    'openQtexts': {'canvaLink': '我的 Canva 影片連結（任何人都可以編輯）。'},
}

HOOKS = r"""
  // ===== Canva 連結：帶出之前貼過的 → 編輯 → 確定才生效 =====
  var LINK_RE=/https?:\/\/(?:www\.)?canva\.(?:com|link)\/\S+/;
  var linkEditing=false,linkLoading=false,linkSeen='';   // linkSeen＝這次點開過的連結；state.linkMine＝學生確認是自己的那個連結
  function linkClean(v){var m=String(v||'').match(LINK_RE);return m?m[0]:'';}
  function whoKey(i){return i.grade+'-'+i.className+'-'+i.studentId;}
  function linkSay(msg,tone){var m=$('linkMsg');m.className='text-base font-bold mt-2 min-h-[24px] text-'+(tone||'emerald')+'-600';m.textContent=msg;}
  // ===== AI 生成（選做）：風格、方向、台詞填進固定指令 =====
  var AI_K=['pStyle','pDir','pLine'],AI_N={pStyle:'風格',pDir:'方向',pLine:'台詞'};
  function aiVal(k){return String((state[k]==='自己寫'?state[k+'Own']:state[k])||'').trim();}
  function aiText(){return '我要做一支講解影片，希望是'+aiVal('pStyle').replace(/風格$/,'')+'的風格，圖片是'+aiVal('pDir')+'。請根據我的台詞，生成一張能展現台詞含意，或可以當作示範的圖片。圖裡不要有文字。\n台詞：'+aiVal('pLine');}
  $('aiCopy').onclick=function(){
    var miss=AI_K.filter(function(k){return !aiVal(k);}).map(function(k){return AI_N[k];}),m=$('aiMsg');
    if(miss.length){m.className='text-base font-bold text-amber-700';m.textContent='還沒寫：'+miss.join('、');return;}
    navigator.clipboard.writeText(aiText()).then(function(){m.className='text-base font-bold text-emerald-700';m.textContent='✓ 複製好了，到 Gemini 貼上';},
      function(){m.className='text-base font-bold text-amber-700';m.textContent='不能自動複製，請再按一次';});
  };
  H.stepDone=function(n){return null;};
  H.report=function(){return ['Canva 連結：'+(state.canvaLink?state.canvaLink:'還沒貼'),'自我檢查：已勾 '+((state.chk||[]).length)+' 項（共 @@NCHK@@ 項）'];};
  H.showAnswers=function(){};
  H.hasContent=function(){return filled(state.canvaLink)||(state.chk||[]).length>0;};
  H.clear=function(){state.chk=[];AI_K.forEach(function(k){state[k]='';state[k+'Own']='';});state.canvaLink='';state.linkWho='';state.linkMine='';linkSeen='';linkEditing=false;};
  H.render=function(){
    if(!REVIEW_ID&&(!state.pDir||!state.pStyle)){state.pDir=state.pDir||'橫向';state.pStyle=state.pStyle||'紀錄片';fillFields();}
    document.querySelectorAll('[data-own]').forEach(function(e){e.classList.toggle('hidden',state[e.dataset.own]!=='自己寫');});
    if(!$('linkView'))return;
    var u=linkClean(state.canvaLink),form=!REVIEW_ID&&(linkEditing||(!u&&!linkLoading));
    $('linkView').classList.toggle('hidden',!u||form);
    $('linkForm').classList.toggle('hidden',!form);
    $('linkCancel').classList.toggle('hidden',!u);
    $('linkEdit').classList.toggle('hidden',!!REVIEW_ID);
    var mine=!!u&&state.linkMine===u;
    $('linkAsk').classList.toggle('hidden',!!REVIEW_ID||mine);
    $('linkMine').classList.toggle('hidden',!!REVIEW_ID||mine||linkSeen!==u);
    if(u){$('linkA').href=u;$('linkA').textContent=u;}else $('linkA').removeAttribute('href');
  };
  H.changed=function(){$('aiMsg').textContent='';H.render();};
  function linkOpened(){linkSeen=linkClean(state.canvaLink);if(!REVIEW_ID&&state.linkMine!==linkSeen)linkSay('是你的影片，就按「是我的影片」。不是，就按「編輯」重貼。','indigo');H.render();}
  $('linkA').addEventListener('click',linkOpened);
  $('linkA').addEventListener('auxclick',function(e){if(e.button===1)linkOpened();});
  $('linkMine').onclick=function(){state.linkMine=linkClean(state.canvaLink);save();H.render();linkSay('✓ 確認是你的影片了，可以繳交。');};
  $('linkEdit').onclick=function(){linkEditing=true;$('linkInput').value=state.canvaLink||'';linkSay('');H.render();$('linkInput').focus();$('linkInput').select();};
  $('linkCancel').onclick=function(){linkEditing=false;$('linkInput').value='';linkSay('沒有更改，還是用原本的連結。','indigo');H.render();};
  $('linkOk').onclick=function(){
    var u=linkClean($('linkInput').value);
    if(!u){linkSay('這不是 Canva 的連結。回 Canva 按「分享」→「複製連結」，再貼一次。','amber');return;}
    var i=getIdentity();
    state.canvaLink=u;state.linkWho=identityValid(i)?whoKey(i):'';linkEditing=false;$('linkInput').value='';
    save();H.render();linkSay('✓ 連結換好了，再點開看一次。');
  };
  $('linkInput').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();$('linkOk').click();}});
  // 連結改到一半（還沒按確定）就按繳交：先擋下來，不要交出舊的
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('#submitBtn');
    if(!b||REVIEW_ID)return;
    var stop=function(msg,el){e.preventDefault();e.stopImmediatePropagation();linkSay(msg,'rose');el.focus();$('linkMsg').scrollIntoView({block:'center'});};
    if($('linkInput').value.trim()&&!$('linkForm').classList.contains('hidden')){stop('連結還沒確定。先按「確定」，再繳交。',$('linkInput'));return;}
    var u=linkClean(state.canvaLink);
    if(u&&state.linkMine!==u){if(linkSeen===u)stop('是你的影片嗎？按「是我的影片」，再繳交。',$('linkMine'));else stop('還不能繳交。先點開連結，看看是不是你自己的影片。',$('linkA'));}
  },true);
  // 依序找：這節存過的 → L13 → L12 週五版 → L12
  function findLink(i,list){
    if(!list.length)return Promise.resolve(null);
    return db.collection('studentWork').doc(list[0]+'__'+whoKey(i)+'__progress').get().then(function(d){
      var st=d.exists?(((d.data()||{}).data||{}).state||{}):{},u=linkClean(st.canvaLink);
      return u?{u:u,from:list[0]}:findLink(i,list.slice(1));
    });
  }
  function autoLink(){
    if(REVIEW_ID)return;
    var i=getIdentity();if(!identityValid(i))return;
    var k=whoKey(i);
    if(state.linkWho&&state.linkWho!==k){H.clear();$('linkInput').value='';save();renderAll();linkSay('');}   // 換人了：不要留著上一個人的連結與勾選
    if(state.canvaLink){if(!state.linkWho){state.linkWho=k;save();}return;}
    if(!db||linkLoading||linkEditing)return;
    linkLoading=true;H.render();linkSay('正在找你之前貼的連結…','indigo');
    authResolved.then(function(){return ensureAuth();}).then(function(){return findLink(i,['g5-L14','g5-L13','g5-L12-fri','g5-L12']);}).then(function(r){
      linkLoading=false;
      var n=getIdentity();
      if(!identityValid(n)||whoKey(n)!==k){linkSay('');H.render();autoLink();return;}
      if(r&&!state.canvaLink){state.canvaLink=r.u;state.linkWho=k;save();linkSay('這是你之前貼的連結。');}
      else if(!r)linkSay('沒有找到之前的連結，請貼上來，再按「確定」。','amber');
      H.render();
    }).catch(function(e){console.warn('讀取連結失敗',e);linkLoading=false;linkSay('現在拿不到之前的連結，請自己貼上來。','amber');H.render();});
  }
  document.addEventListener('change',function(e){if(e.target&&/^id(Grade|Class|Student)$/.test(e.target.id))autoLink();});
  fbReady.then(function(){return authResolved;}).then(autoLink).catch(function(){});
  H.render();
""".replace('@@NCHK@@', str(len(CHK)))

SPEC = {
    'summary': '用台詞表的關鍵字找圖（Canva 元素、Google 圖片、素材資源庫），選做用提示詞請 AI 生成圖片並標註，看懂像素與橫向，下載後上傳 Canva，做到一句台詞一個畫面；確認之前貼的 Canva 連結（可編輯重貼）並繳交。',
    'questions': [{'qid': 'canvaLink', 'prompt': '我的 Canva 影片連結（任何人都可以編輯）。', 'mode': 'checklist',
                   'checks': [{'desc': '連結點得開，每一句台詞都有一張相關的圖', 'pts': 13}]}],
    'scoring': {'base': 100, 'floor': 80, 'deduction': 1, 'itemPoints': {}},
}


_EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-⛿✀-➿⬀-⯿️‍]')
_KEEP = '✓✔☐☑★☆'


def strip_emoji(html):
    return ''.join(ch for ch in html if not (_EMOJI.match(ch) and ch not in _KEEP))


raw = io.open(SKEL, encoding='utf8', newline='').read()
t = raw.replace('\r\n', '\n')
_ok = '<span id="idOk"'
assert t.count(_ok) == 1
t = t.replace(_ok, '<span class="text-indigo-700 font-bold text-sm">填完按 Enter</span>\n    ' + _ok)   # 按 Enter 才會去找這位學生的 Canva 連結


def sub1(pat, repl, s, flags=re.S):
    new, n = re.subn(pat, lambda m: repl, s, count=1, flags=flags)
    assert n == 1, pat
    return new


t = sub1(r'<title>.*?</title>', '<title>找素材：一句台詞一個畫面｜L14 教學活動</title>', t)
t = sub1(r'<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">.*?</h1>',
         '<h1 class="cute text-3xl md:text-5xl font-extrabold text-indigo-600">找素材：一句台詞，一個畫面</h1>', t)
t = sub1(r'<p class="text-sm text-slate-500 mt-2">L06 Docs[^<]*</p>',
         '<p class="text-sm text-slate-500 mt-2">L14 找素材 · 教學活動流程</p>', t)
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
