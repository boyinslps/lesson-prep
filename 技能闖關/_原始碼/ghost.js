/* ============================================================
   電腦快手｜示範層 Ghost
   半透明的手／箭頭／I 型游標、目標外框、點擊漣漪、假選取色塊、按鍵圖、滾輪。
   整層固定在視窗上（.ghost.is-fixed，pointer-events:none），座標＝畫面座標，
   每一個畫面更新都重新量目標位置，所以捲動、縮放視窗、換行都會跟著對。
   目標（target）可以是：元素、Range、矩形，或回傳以上三者的函式。
   所有動作回傳 Promise；stop() 後，進行中的 Promise 會以 Ghost.CANCEL 拒絕。
   ============================================================ */
(function () {
  'use strict';
  var CANCEL = { cancel: true };
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(reduceQuery && reduceQuery.matches); }

  var CSS = [
    '.gh-layer{position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden}',
    '.gh-layer>*{position:absolute;pointer-events:none}',
    '.gh-layer .ghost-cur{transition:none!important;margin:0;transform:none;width:auto;height:auto;overflow:visible;opacity:.94;filter:drop-shadow(0 4px 6px rgba(15,22,34,.45))}',
    '.gh-layer .gh-cur .gh-dot{opacity:0}',
    '.gh-layer .gh-cur.is-press .gh-dot{opacity:1}',
    '.gh-layer .gh-cur.is-press .gh-skin{fill:#FF9F1C}',
    '.gh-layer .gh-cur.is-press svg{transform:scale(.88)}',
    '.gh-layer .gh-cur svg{display:block;transition:transform .12s;overflow:visible;transform-origin:34% 6%}',
    '.gh-layer .gh-caret{width:4px;margin-left:-2px;background:#C46A00;box-shadow:0 0 0 1.5px #FFF8EC;border-radius:2px}',
    '.gh-layer .gh-caret::before,.gh-layer .gh-caret::after{content:"";position:absolute;left:-5px;width:14px;height:4px;background:#C46A00;border-radius:2px}',
    '.gh-layer .gh-caret::before{top:-2px}.gh-layer .gh-caret::after{bottom:-2px}',
    // 深色的模擬視窗裡，外框要夠亮
    '.gh-layer.is-dark .ghost-target{outline:4px solid #FFD60A;box-shadow:0 0 0 2px #0F1622,0 0 16px 4px rgba(255,214,10,.8);animation:none}',
    '.gh-layer .gh-burst{width:80px;height:80px;margin:-40px 0 0 -40px;border-width:6px}',
    '.gh-layer .ghost-target{box-sizing:border-box;margin:0;outline-offset:1px}',
    '.gh-layer.is-busy .gh-cur,.gh-layer.is-busy .gh-selbox,.gh-layer.is-busy .gh-carry,.gh-layer.is-busy .gh-label,.gh-layer.is-busy .ghost-ripple,.gh-layer.is-busy .gh-line,.gh-layer.is-busy .gh-caret{visibility:hidden}',
    '.gh-layer .ghost-select{background:rgba(37,99,235,.32);transform:none;margin:0}',
    '.gh-layer .gh-carry{background:#fff8ec;color:#1e293b;border:2px dashed var(--ghost,#C46A00);border-radius:8px;padding:6px 12px;font-size:17px;font-weight:700;opacity:.85;white-space:nowrap}',
    '.gh-layer .gh-label{background:#1e293b;color:#fff8ec;border-radius:8px;padding:8px 14px;font-size:18px;font-weight:700;white-space:nowrap;transform:none}',
    '.gh-layer .gh-type{background:#fff8ec;color:#1e293b;border:2px solid #1e293b;border-radius:8px;padding:6px 12px;font-size:20px;font-weight:700;white-space:pre}',
    '.gh-layer .gh-big-arrow{width:64px;height:64px}',
    '.gh-layer .gh-big-arrow svg{display:block}',
    '.gh-layer .ghost-keys{white-space:nowrap;margin:0;transform:none}',
    '.gh-layer .ghost-keys kbd{color:#1e293b}',
    '.gh-layer svg.gh-line{left:0;top:0;width:100%;height:100%;overflow:visible}',
    '@keyframes gh-bob{0%,100%{translate:0 0}50%{translate:0 -10px}}',
    '.gh-layer .gh-bob{animation:gh-bob 1s ease-in-out infinite}',
    '@media (prefers-reduced-motion:reduce){.gh-layer .gh-bob{animation:none}}'
  ].join('');

  var CUR = {
    // 指尖在 (15,3)
    hand: { hx: 15, hy: 3, svg: '<svg width="44" height="52" viewBox="0 0 44 52"><path d="M11 6.5a4 4 0 0 1 8 0V22l2.2.3v-2.8a3.6 3.6 0 0 1 7.2 0v3.8l1.4.2v-1.8a3.5 3.5 0 0 1 7 0v3.3l.9.2v-.7a3.3 3.3 0 0 1 6.4 0V35c0 9-5.500 15-13.500 15h-6c-5.200 0-8.200-2.400-11.200-6.800L5.200 33.600c-2-3.2 1.7-6.6 4.500-4.200L11 30.800z" class="gh-skin" fill="#ffd9a8" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/><circle class="gh-dot" cx="15" cy="3" r="9" fill="none" stroke="#C46A00" stroke-width="4"/></svg>' },
    arrow: { hx: 4, hy: 3, svg: '<svg width="44" height="52" viewBox="0 0 44 52"><path d="M4 3l30 29-13.500 1.200 7.500 15.300-7 3.300-7.400-15.500L4 45z" class="gh-skin" fill="#ffd9a8" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/><circle class="gh-dot" cx="4" cy="3" r="9" fill="none" stroke="#C46A00" stroke-width="4"/></svg>' },
    ibeam: { hx: 14, hy: 20, svg: '<svg width="28" height="40" viewBox="0 0 28 40"><path d="M6 4c5 0 8 2 8 5 0-3 3-5 8-5M14 9v22M6 36c5 0 8-2 8-5 0 3 3 5 8 5M9 20h10" fill="none" stroke="#fff8ec" stroke-width="7" stroke-linecap="round"/><path d="M6 4c5 0 8 2 8 5 0-3 3-5 8-5M14 9v22M6 36c5 0 8-2 8-5 0 3 3 5 8 5M9 20h10" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/></svg>' }
  };
  // 投影要看得清楚：游標放大
  var BIG = 1.6;
  ['hand', 'arrow'].forEach(function (k) {
    var c = CUR[k];
    c.hx *= BIG; c.hy *= BIG;
    c.svg = c.svg.replace('width="44" height="52"', 'width="' + 44 * BIG + '" height="' + 52 * BIG + '"');
  });
  // 是文字目標（Range 或文字框裡量出來的矩形）
  function isText(t) {
    if (typeof t === 'function') t = t();
    return !!t && (Array.isArray(t) || !!(window.Range && t instanceof Range));
  }
  var ARROW_SVG = '<svg width="64" height="64" viewBox="0 0 64 64"><path d="M32 4L58 32H43v28H21V32H6z" style="fill:var(--ghost,#C46A00)" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/></svg>';

  function injectCss() {
    if (document.getElementById('gh-style')) return;
    var s = document.createElement('style'); s.id = 'gh-style'; s.textContent = CSS; document.head.appendChild(s);
  }

  // 目標 → 畫面矩形陣列（多行文字會有多個）
  function rectsOf(t) {
    if (typeof t === 'function') t = t();
    if (!t) return [];
    var list;
    if (Array.isArray(t)) list = t;
    else if (window.Range && t instanceof Range) list = [].slice.call(t.getClientRects());
    else if (t.nodeType === 1) { if (!t.isConnected) return []; list = [t.getBoundingClientRect()]; }
    else list = [t];
    return list.filter(function (r) { return r && (r.width > 0 || r.height > 0); });
  }
  function unionOf(list) {
    if (!list.length) return null;
    var l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    list.forEach(function (x) { l = Math.min(l, x.left); t = Math.min(t, x.top); r = Math.max(r, x.left + x.width); b = Math.max(b, x.top + x.height); });
    return { left: l, top: t, width: r - l, height: b - t, right: r, bottom: b };
  }
  // at：'center'（預設）、'start'（第一個字前面）、'end'（最後一個字後面）、[fx,fy] 比例
  function pointOf(t, at) {
    var list = rectsOf(t); if (!list.length) return null;
    var f = list[0], last = list[list.length - 1];
    if (at === 'start') return { x: f.left + 2, y: f.top + f.height - 2 };
    if (at === 'end') return { x: last.left + last.width - 2, y: last.top + last.height - 2 };
    var u = unionOf(list);
    if (at === 'low') return { x: u.left + u.width / 2, y: u.top + u.height - 3 };
    if (Array.isArray(at)) return { x: u.left + u.width * at[0], y: u.top + u.height * at[1] };
    return { x: u.left + u.width / 2, y: u.top + u.height / 2 };
  }

  function scrollTo(t) {
    if (typeof t === 'function') t = t();
    if (!t) return;
    var el = t.nodeType === 1 ? t : (window.Range && t instanceof Range) ? (t.startContainer.nodeType === 1 ? t.startContainer : t.startContainer.parentNode) : null;
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* 忽略 */ } }
  }

  function Ghost(stage) {
    if (!(this instanceof Ghost)) return new Ghost(stage);
    injectCss();
    this.stage = stage;
    this.gen = 0;
    this.hidden = false;
    this.items = [];      // 每個畫面更新都要重畫的東西
    this.anim = null;
    this.pos = null;
    var layer = this.layer = document.createElement('div');
    layer.className = 'ghost is-fixed gh-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    var self = this;
    (function tick() {
      if (!self.layer) return;
      self.draw();
      self.raf = requestAnimationFrame(tick);
    })();
  }
  Ghost.CANCEL = CANCEL;
  Ghost.reduced = reduced;
  Ghost.pointOf = pointOf;
  Ghost.rectsOf = rectsOf;

  // stop() 之後沒人接的取消訊號不算錯誤
  window.addEventListener('unhandledrejection', function (e) { if (e.reason === CANCEL) e.preventDefault(); });

  var P = Ghost.prototype;

  P.draw = function () {
    this.layer.classList.toggle('is-dark', !!this.stage.querySelector('.sim'));
    for (var i = 0; i < this.items.length; i++) this.items[i]();
  };
  P.add = function (node, update) {
    this.layer.appendChild(node);
    if (update) { this.items.push(update); update(); }
    return node;
  };
  P.make = function (tag, cls, html) {
    var n = document.createElement(tag); n.className = cls; if (html != null) n.innerHTML = html; return n;
  };
  P.drop = function (node, fn) {
    if (node && node.parentNode) node.parentNode.removeChild(node);
    if (fn) { var i = this.items.indexOf(fn); if (i >= 0) this.items.splice(i, 1); }
  };

  /* 停掉正在播的動作並清掉畫面 */
  P.stop = function () {
    this.gen++;
    this.clear();
  };
  P.clear = function () {
    this.items = [];
    this.cur = null;
    this.framed = null;
    this.layer.innerHTML = '';
  };
  P.destroy = function () {
    this.stop();
    cancelAnimationFrame(this.raf);
    if (this.layer.parentNode) this.layer.parentNode.removeChild(this.layer);
    this.layer = null;
  };
  P.setHidden = function (v) { this.hidden = v; this.layer.hidden = v; };
  P.setBusy = function (v) { this.layer.classList.toggle('is-busy', v); };

  P.wait = function (ms) {
    var self = this, gen = this.gen;
    return new Promise(function (res, rej) { setTimeout(function () { if (gen !== self.gen) rej(CANCEL); else res(); }, ms); });
  };
  P.check = function (gen) { if (gen !== this.gen) throw CANCEL; };

  /* 游標 */
  P.cursor = function (kind) {
    var self = this;
    if (this.cur && this.cur.kind === kind && this.cur.node.parentNode) return this.cur;
    var prev = this.cur;
    if (prev) this.drop(prev.node, prev.fn);
    var c = CUR[kind] || CUR.hand;
    var node = this.make('span', 'ghost-cur ghost-hand gh-cur', c.svg);
    var cur = { kind: kind, node: node, target: prev && prev.target, at: prev && prev.at, from: null, p: 1, down: prev && prev.down };
    cur.fn = function () {
      var to = cur.target ? pointOf(cur.target, cur.at) : null;
      if (!to && !self.pos) { node.style.display = 'none'; return; }
      var x, y;
      if (cur.path && cur.p < 1) {
        var q = cur.path(cur.p); x = q.x; y = q.y;
      } else if (cur.from && cur.p < 1 && to) {
        var e = cur.p < .5 ? 2 * cur.p * cur.p : 1 - Math.pow(-2 * cur.p + 2, 2) / 2;
        x = cur.from.x + (to.x - cur.from.x) * e; y = cur.from.y + (to.y - cur.from.y) * e;
      } else if (to) { x = to.x; y = to.y; } else { x = self.pos.x; y = self.pos.y; }
      self.pos = { x: x, y: y };
      node.style.display = '';
      node.style.left = (x - c.hx) + 'px'; node.style.top = (y - c.hy) + 'px';
      node.classList.toggle('is-press', !!cur.down);
    };
    this.cur = cur;
    this.add(node, cur.fn);
    return cur;
  };

  P.animate = function (ms, step) {
    var self = this, gen = this.gen;
    return new Promise(function (res, rej) {
      var t0 = performance.now();
      (function f() {
        if (gen !== self.gen) return rej(CANCEL);
        var p = Math.min(1, (performance.now() - t0) / ms);
        step(p);
        if (p < 1) setTimeout(f, 16); else res();
      })();
    });
  };

  /* 移到目標。opt：{at, cursor:'hand'|'arrow'|'ibeam', ms} */
  P.move = function (target, opt) {
    opt = opt || {};
    var self = this, gen = this.gen;
    scrollTo(target);
    var at = opt.at || (isText(target) ? 'low' : [0.55, 0.72]);
    var row = !opt.at && this.stage.querySelector('.sim') && unionOf(rectsOf(target));
    if (row && row.width > 360 && row.height < 70) at = [110 / row.width, .7];   // 檔案那一列：指在檔名旁邊，不要指到日期欄
    var cur = this.cursor(opt.cursor === 'arrow' ? 'arrow' : 'hand');
    var from = this.pos;
    var to = pointOf(target, at);
    if (!to) return this.wait(150).then(function () { return self.move(target, opt); }); // 目標還沒出現就等一下
    if (!from) {
      var r = this.stage.getBoundingClientRect();
      from = { x: Math.min(to.x + 160, r.right - 40), y: Math.min(to.y + 120, r.bottom - 40) };
    }
    cur.path = null; cur.target = target; cur.at = at; cur.from = from; cur.p = 0;
    if (reduced()) { cur.p = 1; cur.fn(); return Promise.resolve(); }
    var dist = Math.hypot(to.x - from.x, to.y - from.y);
    var ms = opt.ms || Math.max(350, Math.min(900, dist * 1.6));
    cur.fn();
    return this.animate(ms, function (p) { cur.p = p; cur.fn(); }).then(function () { self.check(gen); });
  };

  /* 目標外框（一直跟著目標） */
  P.frame = function (target, pad) {
    var node = this.make('span', 'ghost-target gh-frame');
    pad = pad == null ? 4 : pad;
    this.framed = target;
    this.add(node, function () {
      var u = unionOf(rectsOf(target));
      if (!u) { node.style.display = 'none'; return; }
      node.style.display = '';
      node.style.left = (u.left - pad) + 'px'; node.style.top = (u.top - pad) + 'px';
      node.style.width = (u.width + pad * 2) + 'px'; node.style.height = (u.height + pad * 2) + 'px';
    });
    return node;
  };

  P.ripple = function (big) {
    if (!this.pos || reduced()) return;
    var node = this.make('span', 'ghost-ripple' + (big ? ' gh-burst' : ''));
    node.style.left = this.pos.x + 'px'; node.style.top = this.pos.y + 'px';
    this.add(node);
    setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 700);
  };

  P.press = function (down) { if (this.cur) { this.cur.down = down; this.cur.fn(); } };

  P.click = function (opt) {
    var self = this;
    this.press(true); this.ripple();
    return this.wait(260).then(function () { self.press(false); return self.wait(250); }).then(function () {
      if (opt && opt.label) self.note(opt.label);
    });
  };
  P.rightClick = function () {
    var self = this;
    this.note('按右鍵', true);
    this.press(true); this.ripple();
    return this.wait(320).then(function () { self.press(false); return self.wait(300); });
  };
  P.dblclick = function () {
    var self = this;
    this.note('快按兩下');
    function one() { self.press(true); self.ripple(); return self.wait(130).then(function () { self.press(false); return self.wait(130); }); }
    return one().then(one).then(function () { return self.wait(300); });
  };

  /* 游標旁邊的小字 */
  P.note = function (text, outside) {
    var self = this;
    var node = this.make('span', 'gh-label');
    node.textContent = text;
    this.add(node, function () {
      if (!self.pos) return;
      var x = self.pos.x + 58, y = self.pos.y + 40;
      var w = node.offsetWidth, h = node.offsetHeight;
      var u = self.framed ? unionOf(rectsOf(self.framed)) : null;
      if (outside && u && u.height > 80 && u.width < 520) {   // 不蓋住圖片本身
        x = u.right + 16; y = u.top + u.height / 2 - h / 2;
        if (x + w > innerWidth - 8) x = u.left - w - 16;
      }
      if (x + w > innerWidth - 8) x = self.pos.x - w - 16;
      if (y + h > innerHeight - 8) y = self.pos.y - h - 70;
      node.style.left = x + 'px'; node.style.top = y + 'px';
    });
    return node;
  };

  /* 按住不放（手停在那裡、變橘色） */
  P.hold = function (target, opt) {
    var self = this;
    return this.move(target, opt).then(function () { return self.wait(350); }).then(function () {
      self.press(true); self.ripple(); self.note('按住左鍵');
      return self.wait(1500);
    });
  };

  /* 拖曳軌跡：淡色虛線是要走的路，實線是走到哪裡。文字畫在字的下面 */
  P.track = function (from, to, opt) {
    var NS = 'http://www.w3.org/2000/svg', self = this, text = !!opt.select;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'gh-line');
    var state = { p: 0 };
    function arrowHead(b, ang) {
      var p = function (d) { return (b.x - 24 * Math.cos(ang + d)) + ' ' + (b.y - 24 * Math.sin(ang + d)); };
      return 'M' + p(.5) + ' L' + b.x + ' ' + b.y + ' L' + p(-.5);
    }
    function path(d, extra) { return '<path d="' + d + '" fill="none" stroke="#C46A00" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>'; }
    this.add(svg, function () {
      var a, b, full = '', done = '', head, html;
      if (text) {
        var list = rectsOf(opt.select); if (!list.length) return;
        list.forEach(function (r) {
          var y = r.top + r.height + 5;
          full += 'M' + r.left + ' ' + y + ' L' + (r.left + r.width) + ' ' + y + ' ';
          if (self.pos && state.p > 0) {
            var w = self.pos.y > r.top + r.height + 4 ? r.width : self.pos.y < r.top ? 0 : Math.max(0, Math.min(r.width, self.pos.x - r.left));
            if (w > 0) done += 'M' + r.left + ' ' + y + ' L' + (r.left + w) + ' ' + y + ' ';
          }
        });
        var f = list[0], l = list[list.length - 1];
        a = { x: f.left, y: f.top + f.height + 5 }; b = { x: l.left + l.width, y: l.top + l.height + 5 };
        head = arrowHead(b, 0);
      } else {
        a = pointOf(from, opt.fromAt || [0.55, 0.72]); b = pointOf(to, opt.toAt || [0.55, 0.72]);
        if (!a || !b) return;
        var m = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 50 };
        full = 'M' + a.x + ' ' + a.y + ' Q' + m.x + ' ' + m.y + ' ' + b.x + ' ' + b.y;
        head = arrowHead(b, Math.atan2(b.y - m.y, b.x - m.x));
      }
      html = path(full, 'stroke-width="5" stroke-dasharray="10 9" opacity=".75"') + path(head, 'stroke-width="7"');
      if (done) html += path(done, 'stroke-width="9"');
      html += '<circle cx="' + a.x + '" cy="' + a.y + '" r="9" fill="#C46A00" stroke="#FFF8EC" stroke-width="3"/>' +
        '<circle cx="' + b.x + '" cy="' + b.y + '" r="12" fill="none" stroke="#C46A00" stroke-width="4"/>';
      svg.innerHTML = html;
    });
    return state;
  };

  /* 拖曳。opt：{fromAt, toAt, cursor, select: Range 或矩形（跟著拖變藍）, carry: '跟著走的字'} */
  P.drag = function (from, to, opt) {
    opt = opt || {};
    var self = this, gen = this.gen;
    var extra = [], state = this.track(from, to, opt);
    return this.move(from, { at: opt.fromAt }).then(function () {
      var start = self.pos, label;
      function say(t) { if (label) label.textContent = t; else label = self.note(t); }
      if (reduced()) { say('按住左鍵，拖到箭頭那裡放開'); return self.wait(1800); }
      return self.wait(450).then(function () {
        self.press(true); self.ripple(); say('按住左鍵');
        if (opt.select) {
          extra.push(self.fakeSelect(opt.select, start));
          var caret = self.make('span', 'gh-caret');
          var cfn = function () {
            var list = rectsOf(opt.select); if (!list.length || !self.pos) return;
            var line = list.filter(function (r) { return self.pos.y <= r.top + r.height + 1; })[0] || list[list.length - 1];
            caret.style.left = self.pos.x + 'px'; caret.style.top = line.top + 'px'; caret.style.height = line.height + 'px';
          };
          self.add(caret, cfn);
        }
        if (opt.carry) {
          var c = self.make('span', 'gh-carry'); c.textContent = opt.carry;
          var fn = function () { if (self.pos) { c.style.left = (self.pos.x - c.offsetWidth - 14) + 'px'; c.style.top = (self.pos.y - 16) + 'px'; } };
          self.add(c, fn); extra.push({ node: c, fn: fn });
        }
        return self.wait(700);
      }).then(function () {
        say('拖過去');
        var cur = self.cur;
        cur.from = self.pos; cur.target = to; cur.at = opt.toAt || [0.55, 0.72]; cur.p = 0;
        // 跨行的字：手沿著每一行走，不斜著穿過去
        cur.path = !opt.select || rectsOf(opt.select).length < 2 ? null : function (p) {
          var list = rectsOf(opt.select), total = 0, i;
          for (i = 0; i < list.length; i++) total += list[i].width;
          var d = p * total;
          for (i = 0; i < list.length - 1 && d > list[i].width; i++) d -= list[i].width;
          var r = list[i];
          return { x: r.left + Math.min(d, r.width), y: r.top + r.height - 2 };
        };
        return self.animate(opt.ms || 1500, function (p) { state.p = p; cur.p = p; cur.fn(); });
      }).then(function () { return self.wait(450); }).then(function () {
        self.check(gen);
        self.press(false); self.ripple(true); say('放開');
        if (opt.carry && extra.length) { var last = extra.pop(); self.drop(last.node, last.fn); }
        return self.wait(800);
      });
    });
  };

  // 假的藍色選取：從起點拖到游標目前位置
  P.fakeSelect = function (range, start) {
    var self = this, box = this.make('span', 'gh-selbox');
    box.style.left = '0'; box.style.top = '0';
    var fn = function () {
      var list = rectsOf(range); if (!list.length || !self.pos) return;
      var pos = self.pos, html = '';
      list.forEach(function (r) {
        var w;
        if (pos.y > r.top + r.height) w = r.width;              // 游標已經到下面的行
        else if (pos.y < r.top) w = 0;
        else w = Math.max(0, Math.min(r.width, pos.x - r.left));
        if (w > 0) html += '<span class="ghost-select" style="position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + w + 'px;height:' + r.height + 'px"></span>';
      });
      box.innerHTML = html;
    };
    this.add(box, fn);
    return { node: box, fn: fn };
  };

  /* 按鍵圖。list 例：['Ctrl','C']；前面的鍵先按住，最後一個再按下去。
     opt：{near: 目標（放在目標下面）, hold: 保持按住}
     不給 near 時放在舞台下方中央。 */
  P.keys = function (list, opt) {
    opt = opt || {};
    var self = this, gen = this.gen;
    var node = this.make('span', 'ghost-keys gh-keys', list.map(function (k) { var d = document.createElement('i'); d.textContent = k; return '<kbd>' + d.innerHTML + '</kbd>'; }).join(opt.sep != null ? opt.sep : '<b>＋</b>'));
    this.add(node, function () {
      var w = node.offsetWidth, h = node.offsetHeight, x, y;
      var u = opt.near ? unionOf(rectsOf(opt.near)) : null;
      var s = self.stage.getBoundingClientRect();
      if (u) {
        x = u.left + u.width / 2 - w / 2; y = u.top + u.height + 14;
        if (y + h > Math.min(innerHeight, s.bottom) - 6) y = u.top - h - 14;
        if (self.pos && Math.abs(self.pos.y - y) < 40 && Math.abs(self.pos.x - (x + w / 2)) < w / 2 + 20) x = self.pos.x + 60;
      } else { x = s.left + s.width / 2 - w / 2; y = Math.min(innerHeight, s.bottom) - h - 18; }
      node.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px';
      node.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px';
    });
    var kbds = node.querySelectorAll('kbd');
    if (reduced()) { [].forEach.call(kbds, function (k) { k.classList.add('is-down'); }); return this.wait(1200); }
    var p = this.wait(450);
    [].forEach.call(kbds, function (k) { p = p.then(function () { k.classList.add('is-down'); return self.wait(420); }); });
    return p.then(function () { return self.wait(350); }).then(function () {
      self.check(gen);
      if (!opt.hold) [].forEach.call(kbds, function (k) { k.classList.remove('is-down'); });
      return self.wait(300);
    });
  };

  /* 打字泡泡 */
  P.type = function (text, opt) {
    opt = opt || {};
    var self = this;
    var node = this.make('span', 'gh-type');
    this.add(node, function () {
      var u = opt.near ? unionOf(rectsOf(opt.near)) : null;
      var s = self.stage.getBoundingClientRect();
      var x = u ? u.left + 12 : s.left + s.width / 2 - 60;
      var y = u ? u.top + u.height + 10 : s.bottom - 70;
      if (y + 48 > innerHeight) y = u.top - 52;
      node.style.left = x + 'px'; node.style.top = y + 'px';
    });
    var p = Promise.resolve(), shown = '';
    function put(v) { if (opt.hide) node.innerHTML = window.Checkers.util.kqw(v); else node.textContent = v; }   // hide：畫面看得到、Ctrl+F 找不到
    if (reduced()) { put('打：' + text); return this.wait(1200); }
    Array.from(text).forEach(function (ch) { p = p.then(function () { shown += ch; put(shown); return self.wait(Math.max(90, Math.min(230, 1400 / text.length))); }); });
    return p.then(function () { return self.wait(500); });
  };

  /* Ctrl＋滾輪 */
  P.wheel = function (opt) {
    var self = this;
    var node = this.make('span', 'ghost-wheel', '<i></i>');
    var lab = this.make('span', 'gh-label'); lab.textContent = '滾輪往上轉';
    this.add(node, function () {
      var s = self.stage.getBoundingClientRect();
      var x = s.left + s.width / 2 + 90, y = Math.min(innerHeight, s.bottom) - 130;
      node.style.left = x + 'px'; node.style.top = y + 'px';
      lab.style.left = (x + 46) + 'px'; lab.style.top = (y + 16) + 'px';
    });
    this.add(lab);
    return this.wait(1600).then(function () { return opt && opt.keep ? null : self.wait(100); });
  };

  /* 指向畫面邊緣（分頁列、網址列、搜尋框在網頁外面）
     dir：'up'｜'up-left'｜'up-right'；x：目標的橫向位置（0～1 或像素）；label：說明 */
  P.point = function (dir, opt) {
    opt = opt || {};
    var self = this;
    var box = this.make('span', 'gh-point');
    var arrow = this.make('span', 'gh-big-arrow gh-bob', ARROW_SVG);
    var lab = this.make('span', 'gh-label');
    lab.textContent = opt.label || '';
    var rot = dir === 'up-left' ? -40 : dir === 'up-right' ? 40 : 0;
    arrow.firstChild.style.transform = 'rotate(' + rot + 'deg)';
    box.style.left = '0'; box.style.top = '0';
    this.add(box);
    this.add(arrow, function () {
      var fx = opt.x != null ? opt.x : dir === 'up-left' ? 70 : dir === 'up-right' ? innerWidth - 200 : .3;
      var x = fx <= 1 ? innerWidth * fx : fx;
      var w = lab.offsetWidth;
      var t = document.querySelector('.lv-title'), m = document.querySelector('.lv-head .seg');
      if (t && m) {
        var l = t.getBoundingClientRect().right + 16, r = m.getBoundingClientRect().left - 16, h = m.getBoundingClientRect();
        if (r - l >= w + 72) {   // 放得下：箭頭和文字排成一列，不蓋住左欄和按鈕
          var right = dir === 'up-right';
          x = right ? r - 32 : Math.min(Math.max(x, l + 32), r - w - 40);
          arrow.style.left = (x - 32) + 'px'; arrow.style.top = Math.max(0, h.top - 6) + 'px';
          lab.style.left = (right ? x - 40 - w : x + 40) + 'px'; lab.style.top = h.top + 'px';
          return;
        }
      }
      arrow.style.left = (x - 32) + 'px'; arrow.style.top = '6px';
      lab.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; lab.style.top = '80px';
    });
    if (opt.label) this.add(lab);
    return this.wait(opt.ms || 1400).then(function () { self.check(self.gen); });
  };

  window.Ghost = Ghost;
})();
