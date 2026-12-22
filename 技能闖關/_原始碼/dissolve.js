/* ============================================================
   電腦快手｜電子文字消解轉場（window.Dissolve）｜made by 資訊老師黃博胤
   ------------------------------------------------------------
   原則：真正的文字和圖一直在 DOM 裡；動畫畫在最上層的 canvas
   （aria-hidden、不接滑鼠），播放時只把底下那幾個元素設成透明。
   Dissolve.swap(area, update, {dir})  換一面：舊的散成方塊，新的聚起來
   Dissolve.reveal(el, {ms})           單一元素的文字聚合出現
   Dissolve.stats                      上一次動畫每一幀的間隔（毫秒）
   ============================================================ */
(function(){
  'use strict';
  if(window.Dissolve) return;
  var TOTAL = 540, run = null;
  var D = window.Dissolve = {stats:[], mode:''};
  var reduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
  var slow = false;
  try{ slow = sessionStorage.getItem('kq-dz-slow') === '1'; }catch(e){}

  function ease(t){ t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - (1 - t) * (1 - t) * (1 - t); }
  function all(area, sel){ return Array.prototype.slice.call(area.querySelectorAll(sel)); }
  function noise(i){ var x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); }
  function canvas(w, h, scale){
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
    var g = c.getContext('2d'); g.scale(scale, scale);
    return {c:c, g:g};
  }

  /* ---------- 快照（讀版面只在動畫開始前做一次） ---------- */
  // 一個字一張小圖
  function glyphs(el, scale){
    var st = getComputedStyle(el), font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily, color = st.color;
    var out = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), node, range = document.createRange();
    while((node = walk.nextNode())){
      var text = node.nodeValue;
      for(var i = 0; i < text.length; i++){
        if(!text[i].trim()) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        var r = range.getBoundingClientRect();
        if(!r.width) continue;
        out.push({ch:text[i], x:r.left, y:r.top, w:r.width, h:r.height, font:font, color:color});
      }
    }
    out.forEach(function(q){ q.img = glyph(q.ch, q, scale); });
    return out;
  }
  var cache = {};
  function glyph(ch, q, scale){
    var key = ch + '|' + q.font + '|' + q.color + '|' + Math.round(q.w) + 'x' + Math.round(q.h) + '|' + scale;
    if(cache[key]) return cache[key];
    var o = canvas(q.w, q.h, scale);
    o.g.font = q.font; o.g.fillStyle = q.color; o.g.textAlign = 'center'; o.g.textBaseline = 'middle';
    o.g.fillText(ch, q.w / 2, q.h / 2 + 1);
    return (cache[key] = o.c);
  }
  // 每張預覽圖只點陣化一次（SVG 每次重畫很貴），和顯示大小無關，可以閒置時先做好
  var shots = {};
  function raster(img){
    var key = img.currentSrc || img.src, c = shots[key];
    if(c) return c;
    if(!img.complete || !img.naturalWidth) return null;
    var o = canvas(560, 350, 1);
    try{ o.g.drawImage(img, 0, 0, 560, 350); }catch(e){ return null; }
    return (shots[key] = o.c);
  }
  D.prepare = function(imgs){
    var list = imgs.slice();
    function one(){
      var img = list.shift();
      if(!img) return;
      (img.decode ? img.decode() : Promise.resolve()).then(function(){ raster(img); }, function(){}).then(function(){
        setTimeout(one, 60);
      });
    }
    setTimeout(one, 400);
  };
  function picture(img){
    var r = img.getBoundingClientRect(), c = r.width && raster(img);
    return c ? {img:c, x:r.left, y:r.top, w:r.width, h:r.height, k:c.width / r.width, alpha:1} : null;
  }
  // 背景程式碼：整塊畫成一張圖
  function block(el, scale){
    if(el.hidden) return null;
    var r = el.getBoundingClientRect(), st = getComputedStyle(el);
    if(!r.width) return null;
    var o = canvas(r.width, r.height, scale), lines = el.textContent.split('\n'), lh = parseFloat(st.lineHeight) || 24;
    var top = (r.height - lines.length * lh) / 2;
    o.g.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; o.g.fillStyle = st.color; o.g.textBaseline = 'middle';
    lines.forEach(function(t, i){ o.g.fillText(t.replace(/ /g, '\u00a0'), 0, top + lh * (i + .5)); });
    return {img:o.c, x:r.left, y:r.top, w:r.width, h:r.height, k:scale, alpha:parseFloat(st.opacity) || 1};
  }
  function box(el){
    var r = el.getBoundingClientRect();
    return {x:r.left, y:r.top, w:r.width, h:r.height, color:getComputedStyle(el).backgroundColor};
  }
  function snap(area, sel, scale){
    var s = {boxes:[], pics:[], texts:[], els:[]};
    if(sel.boxes) all(area, sel.boxes).forEach(function(e){ s.boxes.push(box(e)); });
    if(sel.pics) all(area, sel.pics).forEach(function(e){ var p = picture(e); if(p){ s.pics.push(p); s.els.push(e); } });
    if(sel.blocks) all(area, sel.blocks).forEach(function(e){ var p = block(e, scale); if(p){ s.pics.push(p); s.els.push(e); } });
    if(sel.texts) all(area, sel.texts).forEach(function(e){ s.texts.push(glyphs(e, scale)); s.els.push(e); });
    return s;
  }

  /* ---------- 畫 ---------- */
  // 一張圖切成小方格，依 dir 由一側往另一側消解或聚合
  function tiles(g, p, t, start, dir, out, scale){
    var size = Math.max(20, Math.round(p.w / 12)), cols = Math.ceil(p.w / size), rows = Math.ceil(p.h / size);
    for(var cx = 0; cx < cols; cx++){
      var pos = dir > 0 ? cx / cols : 1 - cx / cols;
      for(var cy = 0; cy < rows; cy++){
        var n = noise(cx * 31 + cy), k = ease((t - start - pos * 150 - n * 50) / 170);
        var a = out ? 1 - k : k;
        if(a <= 0.01) continue;
        var w = Math.min(size, p.w - cx * size), h = Math.min(size, p.h - cy * size);
        var shrink = (1 - a) * .7, drift = (out ? k : k - 1) * dir * 22 * (.4 + n);
        g.globalAlpha = a * p.alpha;
        g.drawImage(p.img, cx * size * p.k, cy * size * p.k, w * p.k, h * p.k,
          p.x + cx * size + drift + w * shrink / 2, p.y + cy * size + h * shrink / 2, w * (1 - shrink) + .5, h * (1 - shrink) + .5);
      }
    }
  }
  // 一個字切成 3×3 方塊
  function bits(g, q, k, out, dir, seed, scale, img){
    var a = out ? 1 - k : k;
    if(a <= 0.01) return;
    if(k >= .999 && !out){ g.globalAlpha = 1; g.drawImage(img, q.x, q.y, q.w, q.h); return; }
    var N = 3, w = q.w / N, h = q.h / N, away = out ? k : 1 - k;
    g.globalAlpha = a;
    for(var i = 0; i < N * N; i++){
      var col = i % N, row = (i / N) | 0, n = noise(seed + i), m = noise(seed + i + 57);
      var dx = (n - .5) * 26 * away + dir * away * (out ? 14 : -14), dy = (m - .5) * 30 * away, s = 1 - away * .5;
      g.drawImage(img, col * w * scale, row * h * scale, w * scale, h * scale, q.x + col * w + dx, q.y + row * h + dy, w * s + .4, h * s + .4);
    }
  }
  function textOut(g, list, t, dir, scale, seed){
    var step = Math.min(18, 140 / Math.max(1, list.length));
    list.forEach(function(q, i){
      var order = dir > 0 ? i : list.length - 1 - i;
      bits(g, q, ease((t - order * step) / 160), true, dir, seed + i * 17, scale, q.img);
    });
  }
  function textIn(g, list, pool, t, start, dur, dir, scale, seed){
    var step = Math.max(6, Math.min(22, 150 / Math.max(1, list.length)));
    list.forEach(function(q, i){
      var order = dir > 0 ? i : list.length - 1 - i;
      var raw = (t - start - order * step) / dur;
      if(raw <= 0) return;
      var img = q.img;
      // 定住之前快速換字，只用新舊兩段文字裡的字
      if(raw < .55 && pool.length) img = glyph(pool[(Math.floor(t / 45) + i * 7) % pool.length], q, scale);
      bits(g, q, ease(raw), false, dir, seed + i * 29, scale, img);
    });
  }

  /* ---------- 播放 ---------- */
  function stop(){
    if(!run) return;
    cancelAnimationFrame(run.raf); clearTimeout(run.timer);
    run.hidden.forEach(function(e){ e.classList.remove('dz-hide'); });
    if(run.cv.parentNode) run.cv.parentNode.removeChild(run.cv);
    run = null;
  }
  D.stop = stop;
  function fade(els, ms){
    els.forEach(function(e){ if(e.animate) e.animate([{opacity:0}, {opacity:getComputedStyle(e).opacity}], {duration:ms, easing:'ease-out'}); });
  }
  function play(rect, hidden, total, paint){
    var scale = Math.min(window.devicePixelRatio || 1, 1);
    var cv = document.createElement('canvas');
    cv.className = 'dz-layer'; cv.setAttribute('aria-hidden', 'true');
    cv.width = Math.round(rect.width * scale); cv.height = Math.round(rect.height * scale);
    cv.style.cssText = 'left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px';
    document.body.appendChild(cv);
    var g = cv.getContext('2d'), me = run = {cv:cv, hidden:hidden, raf:0, timer:0}, t0 = 0, last = 0, bad = 0, awful = 0;
    hidden.forEach(function(e){ e.classList.add('dz-hide'); });
    D.stats = []; D.mode = 'dissolve';
    function frame(now){
      if(run !== me) return;
      if(!t0){ t0 = last = now; }
      else{
        var dt = now - last; last = now; D.stats.push(Math.round(dt * 10) / 10);
        // 電腦太慢：這次直接結束，之後改成淡入淡出
        if(dt > 34) bad++;
        if(dt > 90) awful++;
        if(bad >= 4 || awful >= 2){ slow = true; try{ sessionStorage.setItem('kq-dz-slow', '1'); }catch(e){} stop(); return; }
      }
      var t = now - t0;
      g.setTransform(scale, 0, 0, scale, -rect.left * scale, -rect.top * scale);
      g.clearRect(rect.left, rect.top, rect.width, rect.height);
      paint(g, t, scale);
      if(t < total) me.raf = requestAnimationFrame(frame);
      else stop();
    }
    // 第一幀馬上畫，舊畫面不會先閃掉
    g.setTransform(scale, 0, 0, scale, -rect.left * scale, -rect.top * scale);
    paint(g, 0, scale);
    me.raf = requestAnimationFrame(frame);
    me.timer = setTimeout(function(){ if(run === me) stop(); }, total + 400);   // 分頁在背景時 rAF 不跑
  }

  var PARTS = {boxes:'.card', pics:'.card-pic img', texts:'.card-type', blocks:'.bg-code'};
  D.swap = function(area, update, opt){
    opt = opt || {};
    var dir = opt.dir < 0 ? -1 : 1, sel = opt.parts || PARTS;
    var busy = !!run;
    stop();
    if(!area || reduce.matches || document.hidden){ update(); D.mode = 'none'; return; }
    if(slow){ update(); D.mode = 'fade'; fade(all(area, sel.boxes || sel.texts), 200); return; }
    var scale = Math.min(window.devicePixelRatio || 1, 1);
    var before = snap(area, sel, scale), rect = area.getBoundingClientRect();
    update();
    var after = snap(area, sel, scale);
    var pool = [];
    before.texts.concat(after.texts).forEach(function(l){ l.forEach(function(q){ pool.push(q.ch); }); });
    if(!busy) D.stats = [];
    all(area, sel.boxes || '.card').forEach(function(e){
      if(e.animate) e.animate([{opacity:0, transform:'translateX(' + dir * 18 + 'px)'}, {opacity:1, transform:'none'}], {duration:300, delay:120, easing:'cubic-bezier(.22,.61,.36,1)', fill:'backwards'});
    });
    play(rect, after.els, TOTAL, function(g, t){
      var out = 1 - ease(t / 200);
      if(out > 0.01) before.boxes.forEach(function(b){ g.globalAlpha = out; g.fillStyle = b.color; g.fillRect(b.x, b.y, b.w, b.h); });
      before.pics.forEach(function(p){ tiles(g, p, t, 0, dir, true, scale); });
      after.pics.forEach(function(p){ tiles(g, p, t, 160, dir, false, scale); });
      before.texts.forEach(function(l, i){ textOut(g, l, t, dir, scale, i * 101); });
      after.texts.forEach(function(l, i){ textIn(g, l, pool, t, 160, 230, dir, scale, i * 211); });
      g.globalAlpha = 1;
    });
  };

  D.reveal = function(el, opt){
    opt = opt || {};
    if(!el || reduce.matches || document.hidden) return;
    var ms = opt.ms || 700;
    if(slow){ fade([el], Math.min(ms, 250)); return; }
    if(run) return;   // 正在換面就不疊
    var scale = Math.min(window.devicePixelRatio || 1, 1), list = glyphs(el, scale);
    if(!list.length) return;
    var r = el.getBoundingClientRect(), pad = 24;
    var pool = list.map(function(q){ return q.ch; }), delay = opt.delay || 0;
    var spread = Math.min(150, list.length * 22);
    play({left:r.left - pad, top:r.top - pad, width:r.width + pad * 2, height:r.height + pad * 2}, [el], delay + ms,
      function(g, t){ textIn(g, list, pool, t, delay, Math.max(120, ms - spread), 1, scale, 7); g.globalAlpha = 1; });
  };

  /* ---------- 進出頁面 ---------- */
  var ENTER = '.tab.is-on span, .card-type, .page-title, .login-intro h1, .lv-title';
  function enter(){
    if(reduce.matches || document.hidden) return;
    var els = all(document.body, ENTER).filter(function(e){ return !e.closest('.is-just') && e.getBoundingClientRect().width; });
    if(!els.length) return;
    if(slow){ fade(els, 200); return; }
    var scale = Math.min(window.devicePixelRatio || 1, 1), lists = els.map(function(e){ return glyphs(e, scale); });
    var pool = []; lists.forEach(function(l){ l.forEach(function(q){ pool.push(q.ch); }); });
    stop();
    play({left:0, top:0, width:window.innerWidth, height:window.innerHeight}, els, 450, function(g, t){
      lists.forEach(function(l, i){ textIn(g, l, pool, t, i * 20, 230, 1, scale, i * 37); });
      g.globalAlpha = 1;
    });
  }
  // 點站內連結：文字先散開（很短），再換頁
  var leaving = false;
  document.addEventListener('click', function(e){
    if(leaving || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || reduce.matches || slow) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if(!a || a.target || a.hasAttribute('download') || a.origin !== location.origin) return;
    if(a.pathname === location.pathname && a.search === location.search) return;
    var els = all(document.body, ENTER);
    var card = a.querySelector('.card-type'); if(card) els = [card];
    els = els.filter(function(x){ return x.getBoundingClientRect().width; });
    if(!els.length) return;
    e.preventDefault(); leaving = true;
    var scale = Math.min(window.devicePixelRatio || 1, 1), lists = els.map(function(x){ return glyphs(x, scale); }), href = a.href;
    stop();
    play({left:0, top:0, width:window.innerWidth, height:window.innerHeight}, els, 240, function(g, t){
      lists.forEach(function(l, i){ textOut(g, l, t * 1.4, 1, scale, i * 53); });
      g.globalAlpha = 1;
    });
    // 最後一幀之後舊文字不要再跳回來
    var keep = run; if(keep) keep.hidden = [];
    setTimeout(function(){ location.href = href; }, 220);
  });
  window.addEventListener('pageshow', function(e){
    leaving = false;
    if(e.persisted){ stop(); all(document, '.dz-hide').forEach(function(x){ x.classList.remove('dz-hide'); }); }
  });
  window.addEventListener('resize', stop);

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ requestAnimationFrame(enter); });
  else requestAnimationFrame(enter);
})();
