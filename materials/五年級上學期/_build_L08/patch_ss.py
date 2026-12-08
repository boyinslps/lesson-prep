import json,re
P='build_L11.py'
t=open(P,encoding='utf-8',newline='').read().replace('\r\n','\n')
helper = '''
_SSIDX = json.load(io.open(os.path.join(OUTDIR, 'assets', '步圖', 'index.json'), encoding='utf8'))


def ss(name):
    """可切換的步驟圖（stepshow 元件）：上一張／下一張、縮圖、點圖放大、←→ 鍵"""
    return '<div class="ss" data-ss data-imgs=\\'%s\\'></div>' % json.dumps(_SSIDX[name], ensure_ascii=False).replace("'", '&#39;')

'''
# helper before "# ---------- 步驟 1"
t=t.replace("# ---------- 步驟 1：拿回台詞表 ----------", helper+"# ---------- 步驟 1：拿回台詞表 ----------",1)
# find grid
a=t.index('    <p class="cute text-xl font-extrabold text-sky-700 mb-2">三個辦法')
e=t.index('    <div class="bg-sky-50 border-2 border-sky-200 rounded-2xl p-4 mb-5">\n      <p class="cute text-lg font-extrabold text-sky-800 m-0">名詞小卡</p>\n      <ul class="mt-1 space-y-1 text-lg text-slate-700">\n        <li><b>素材</b>')
newfind='''    <p class="cute text-xl font-extrabold text-sky-700 mb-2">三個辦法，挑你好找的（點一下切換）</p>
    <div class="grid grid-cols-3 gap-3 mb-4" role="tablist">
      <button type="button" class="mtab on" data-mt="1"><span class="cute text-xl font-extrabold">辦法 1</span><br>Canva 元素<br><small>先從這裡找</small></button>
      <button type="button" class="mtab" data-mt="2"><span class="cute text-xl font-extrabold">辦法 2</span><br>Google 圖片<br><small>要自己複製圖</small></button>
      <button type="button" class="mtab" data-mt="3"><span class="cute text-xl font-extrabold">辦法 3</span><br>素材網站<br><small>開新視窗</small></button>
    </div>
    <div class="mpane bg-white border-4 border-sky-300 rounded-3xl p-5 mb-5 shadow-sm" data-mp="1">
      <p class="cute text-xl font-extrabold text-sky-700 m-0">辦法 1　Canva 元素</p>
      <div class="mt-3">@@SS1@@</div>
      <ul class="mt-4 space-y-2 text-lg text-slate-700 list-disc pl-6">
        <li>有<b>皇冠</b>的素材要付費，<b>不要用</b>。</li>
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
'''
t=t[:a]+newfind+t[e:]
t=t.replace(".replace('@@FS@@', FIND_SHOT).replace('@@GS@@', GOOGLE_SHOT).replace('@@SITES@@', FIND_SITES)",".replace('@@SS1@@', ss('canva找')).replace('@@SS2@@', ss('google找')).replace('@@SITES@@', FIND_SITES)")
# sites grid → 2 cols
t=t.replace('<div class="space-y-3">\n        <a href="https://www.flaticon','<div class="grid sm:grid-cols-2 gap-4">\n        <a href="https://www.flaticon')
# put
a=t.index('    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">\n      <p class="cute text-xl font-extrabold text-violet-700 m-0">第一步')
e=t.index('    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">\n      <p class="cute text-xl font-extrabold text-violet-700 m-0">第三步')
newput='''    <div class="bg-white border-4 border-violet-300 rounded-3xl p-6 mb-5 shadow-sm">
      <p class="cute text-xl font-extrabold text-violet-700 m-0">看步驟圖（按「下一張」，或按鍵盤 ← →）</p>
      <div class="mt-3">@@PSS@@</div>
      <ol class="mt-4 space-y-2 text-lg text-slate-700 list-decimal pl-6">
        <li><b>做形狀（只做一次）</b>：元素 → 形狀 → 方形，調成<b>圖片區</b>、改淺灰，按<b>鎖頭</b>鎖定，時間軸把它拉到最後。</li>
        <li><b>每一句</b>：播放頭拖到那句字幕 → Google 圖片點大圖 → 右鍵「<b>複製圖片</b>」→ 回 Canva 按 <b>Ctrl＋V</b> 貼上。</li>
        <li><b>Canva 元素</b>找到的圖，直接<b>點一下</b>就會放進來。</li>
      </ol>
    </div>
'''
t=t[:a]+newput+t[e:]
t=re.sub(r"\.replace\('@@SH@@', SHAPE_SHOT\)[^\n]*\n", ".replace('@@PSS@@', ss('放素材'))\n", t, count=1)
# css/js inject
t=t.replace("os.makedirs(OUTDIR, exist_ok=True)\nio.open(OUT", '''_css = io.open(os.path.join(HERE, 'stepshow.css'), encoding='utf8').read()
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
t = t.replace('</body>', '<script>\\n' + _js + '\\n</script>\\n</body>', 1)
os.makedirs(OUTDIR, exist_ok=True)
io.open(OUT''',1)
open(P,'w',encoding='utf-8',newline='').write(t.replace('\n','\r\n'))
