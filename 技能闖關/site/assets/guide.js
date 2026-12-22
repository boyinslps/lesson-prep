/* ============================================================
   電腦快手｜小步驟引導
   Guide.steps[判定器](el, params, api) → [{ say, why?, back?, enter?, ghost(g), done(), apply(), learnOnly? }]
     say   一個動作一句話
     done  看「現在」的真實狀態回傳 true/false；目前步驟＝第一個 done() 為 false 的
     apply 在「學」裡把結果做出來
     back  從這一步退回前面時要跟學生說的話
   api = { state(), mode, mouse, el }
   ============================================================ */
(function () {
  'use strict';
  var Guide = window.Guide = window.Guide || {};
  var steps = Guide.steps = Guide.steps || {};

  function U() { return window.Checkers.util; }
  function norm(s) { return U().norm(s); }
  function esc(s) { return U().esc(s); }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function fire(node, type) { node.dispatchEvent(new Event(type, { bubbles: true })); }
  function key(node, k, mods) {
    var o = { key: k, bubbles: true, cancelable: true }; for (var m in mods) o[m] = mods[m];
    node.dispatchEvent(new KeyboardEvent('keydown', o));
    node.dispatchEvent(new KeyboardEvent('keyup', o));
  }

  /* ---------- 文字位置 ---------- */
  // 在元素裡找一段字，回傳 Range（可跨多個標籤）
  function rangeOf(root, text) {
    if (!root) return null;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [], all = '', n;
    while ((n = w.nextNode())) { nodes.push({ n: n, s: all.length }); all += n.nodeValue; }
    var i = all.indexOf(text); if (i < 0) return null;
    var j = i + text.length, r = document.createRange();
    nodes.forEach(function (x) {
      var len = x.n.nodeValue.length;
      if (i >= x.s && i < x.s + len) r.setStart(x.n, i - x.s);
      if (j > x.s && j <= x.s + len) r.setEnd(x.n, j - x.s);
    });
    return r;
  }
  // 文字框裡第 s～e 個字在畫面上的位置：用同樣樣式的「鏡像」元素來量
  function areaRects(ta, s, e) {
    if (!ta || !ta.isConnected) return [];
    var cs = getComputedStyle(ta), box = ta.getBoundingClientRect(), d = document.createElement('div');
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'wordSpacing', 'lineHeight', 'textIndent', 'textTransform', 'textAlign',
      'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'tabSize'].forEach(function (p) { d.style[p] = cs[p]; });
    var bl = parseFloat(cs.borderLeftWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0;
    d.style.borderStyle = 'solid';
    d.style.boxSizing = 'border-box';
    d.style.width = (ta.clientWidth + bl + br) + 'px';
    d.style.position = 'fixed'; d.style.left = box.left + 'px'; d.style.top = box.top + 'px';
    d.style.visibility = 'hidden'; d.style.whiteSpace = 'pre-wrap'; d.style.overflowWrap = 'break-word'; d.style.margin = '0';
    var span = document.createElement('span'); span.textContent = ta.value.substring(s, e);
    d.appendChild(document.createTextNode(ta.value.substring(0, s))); d.appendChild(span); d.appendChild(document.createTextNode(ta.value.substring(e)));
    document.body.appendChild(d);
    var out = [].map.call(span.getClientRects(), function (r) { return { left: r.left - ta.scrollLeft, top: r.top - ta.scrollTop, width: r.width, height: r.height }; });
    d.remove();
    return out;
  }
  Guide.util = { rangeOf: rangeOf, areaRects: areaRects, fire: fire, key: key, delay: delay };

  function setSel(range) { var s = window.getSelection(); s.removeAllRanges(); s.addRange(range); }
  function selString() { var s = window.getSelection(); return s && !s.isCollapsed ? s.toString() : ''; }
  // 滑鼠按住中，而且是在目標第一個字附近按下去的
  function pressingAt(api, target) {
    var m = api.mouse; if (!m.down) return false;
    var list = window.Ghost.rectsOf(target); if (!list.length) return false;
    var r = list[0];
    return m.x >= r.left - 22 && m.x <= r.left + Math.min(22, r.width / 2) && m.y >= r.top - 8 && m.y <= r.top + r.height + 8;
  }
  // 指位置用整個詞；句子太長就用前幾個字
  function head(t) { var a = Array.from(t.replace(/[。，！？、.]+$/, '')); return a.length <= 16 ? a.join('') : a.slice(0, 4).join('') + '…'; }

  // 「在第一個字前面按住」「拖到最後一個字放開」這兩步
  function dragSelect(api, target, text, isSelected, after, doSelect) {
    return [
      {
        say: '在「' + esc(head(text)) + '」的最前面，按住左鍵',
        why: '滑鼠游標要變成「I」的樣子。',
        ghost: function (g) { g.frame(target); return g.hold(target, { at: 'start' }); },
        done: function () { return after() || isSelected() || pressingAt(api, target); },
        apply: function () { return Promise.resolve(); }
      },
      {
        say: '往右拖到最後面，再放開',
        why: '選到的字會變藍色。',
        back: '放開的地方不對。回到最前面，重新按住。',
        ghost: function (g) { g.frame(target); return g.drag(target, target, { fromAt: 'start', toAt: 'end', select: target }); },
        done: function () { return after() || (isSelected() && !api.mouse.down); },
        apply: function () { doSelect(); return delay(80); }
      }
    ];
  }

  /* ---------- A1 選取文字 ---------- */
  steps.selectText = function (el, p, api) {
    var passage = el.querySelector('[data-ck=passage]'), ta = el.querySelector('[data-ck=all]'), out = [];
    p.tasks.forEach(function (t, k) {
      var T = function () { return api.state().cur > k; };
      if (t.kind === 'all') {
        out.push({
          say: '點一下下面的框框',
          ghost: function (g) { g.frame(ta); return g.move(ta).then(function () { return g.click(); }); },
          done: function () { return T() || document.activeElement === ta; },
          apply: function () { ta.focus(); return delay(60); }
        });
        out.push({
          say: '按住 <kbd>Ctrl</kbd>，再按 <kbd>A</kbd>',
          why: '框框裡的字會全部變藍色。',
          back: '游標不在框框裡了，先點一下框框。',
          ghost: function (g) { g.frame(ta); return g.keys(['Ctrl', 'A'], { near: ta }); },
          done: T,
          apply: function () { ta.focus(); ta.select(); fire(ta, 'keyup'); return delay(120); }
        });
        return;
      }
      var target = function () { return rangeOf(passage, t.target); };
      if (t.kind === 'word') {
        out.push({
          say: '在「' + esc(t.target) + '」上面，快速按兩下左鍵',
          why: '整個單字會一起變藍色。',
          ghost: function (g) { g.frame(target); return g.move(target, { cursor: 'ibeam' }).then(function () { return g.dblclick(); }); },
          done: T,
          apply: function () { setSel(target()); fire(passage, 'dblclick'); return delay(120); }
        });
        return;
      }
      var selected = function () { var s = window.getSelection(); return !!selString() && passage.contains(s.anchorNode) && norm(selString()) === norm(t.target); };
      out.push.apply(out, dragSelect(api, target, t.target, selected, T, function () { setSel(target()); fire(passage, 'mouseup'); }));
    });
    return out;
  };

  /* ---------- B1 複製貼上／B2 剪下 ---------- */
  steps.copyPaste = function (el, p, api) {
    var src = el.querySelector('[data-ck=src]'), passage = el.querySelector('[data-ck=passage]'), out = [];
    p.tasks.forEach(function (t, k) {
      var f = el.querySelector('[data-ck=f' + k + ']');
      var T = function () { return api.state().cur > k; };
      var got = function () {
        var c = api.state().clip;
        if (!c || U().noEnd(c) !== U().noEnd(t.target)) return false;
        return !p.cut || norm(src.value).indexOf(norm(t.target)) < 0;
      };
      var target, selected, doSelect;
      if (p.cut) {
        var at = function () { return src.value.indexOf(t.target); };
        target = function () { var i = at(); return i < 0 ? null : areaRects(src, i, i + t.target.length); };
        selected = function () { return document.activeElement === src && norm(src.value.substring(src.selectionStart, src.selectionEnd)) === norm(t.target); };
        doSelect = function () { src.focus(); var i = at(); src.setSelectionRange(i, i + t.target.length); };
      } else {
        target = function () { return rangeOf(passage, t.target); };
        selected = function () { var s = window.getSelection(); return !!selString() && passage.contains(s.anchorNode) && norm(selString()) === norm(t.target); };
        doSelect = function () { setSel(target()); };
      }
      var after = function () { return T() || got(); };
      out.push.apply(out, dragSelect(api, target, t.target, selected, after, doSelect));
      out.push({
        say: '按住 <kbd>Ctrl</kbd>，再按 <kbd>' + (p.cut ? 'X' : 'C') + '</kbd>',
        why: p.cut ? '剪下：原本的字會不見，電腦幫你記住了。' : '複製：畫面沒有變化，但電腦記住了。',
        back: '藍色的選取不見了。重新把字選起來。',
        ghost: function (g) { if (!got()) g.frame(target); return g.keys(['Ctrl', p.cut ? 'X' : 'C'], { near: p.cut ? src : passage }); },
        done: after,
        apply: function () {
          doSelect();
          if (p.cut) {
            fire(src, 'cut');
            src.setRangeText('', src.selectionStart, src.selectionEnd, 'start');
          } else fire(document.body, 'copy');
          return delay(80);
        }
      });
      out.push({
        say: '點一下「' + esc(t.label) + '」下面的框框',
        ghost: function (g) { g.frame(f); return g.move(f).then(function () { return g.click(); }); },
        done: function () { return T() || (got() && document.activeElement === f); },
        apply: function () { f.focus(); return delay(80); }
      });
      out.push({
        say: '按住 <kbd>Ctrl</kbd>，再按 <kbd>V</kbd>',
        why: 'V 是「貼上」。',
        back: '游標不在框框裡了，先點一下框框。',
        ghost: function (g) { g.frame(f); return g.keys(['Ctrl', 'V'], { near: f }); },
        done: T,
        apply: function () { f.focus(); fire(f, 'paste'); f.value = t.target; fire(f, 'input'); return delay(120); }
      });
    });
    return out;
  };

  /* ---------- B3 純文字貼上 ---------- */
  steps.plainPaste = function (el, p, api) {
    var rich = el.querySelector('[data-ck=rich]'), doc = el.querySelector('[data-ck=doc]');
    var text = p.target;
    var target = function () { return rangeOf(rich, text); };
    var cur = function () { return api.state().cur; };
    var after = function () { return cur() >= 1; };
    var selected = function () { var s = window.getSelection(); return !!selString() && rich.contains(s.anchorNode) && norm(selString()) === norm(text); };
    var slot = function () { return doc.querySelector('.slot') || doc.lastElementChild || doc; };
    var out = dragSelect(api, target, text, selected, after, function () { setSel(target()); });
    out.push({
      say: '按住 <kbd>Ctrl</kbd>，再按 <kbd>C</kbd>',
      why: '這樣就複製好了。',
      back: '藍色的選取不見了。重新把字選起來。',
      ghost: function (g) { g.frame(target); return g.keys(['Ctrl', 'C'], { near: rich }); },
      done: after,
      apply: function () { setSel(target()); fire(document.body, 'copy'); return delay(80); }
    });
    out.push({
      say: '點一下文件裡灰色的「貼在這裡」',
      ghost: function (g) { g.frame(slot); return g.move(slot, { cursor: 'ibeam' }).then(function () { return g.click(); }); },
      done: function () { return cur() >= 2 || (cur() >= 1 && document.activeElement === doc); },
      apply: function () { doc.focus(); return delay(150); }
    });
    var demoNode = null;
    out.push({
      learnOnly: true,
      say: '先看錯的做法：按 <kbd>Ctrl</kbd>＋<kbd>V</kbd>',
      why: '顏色和大字也一起貼過來了。',
      ghost: function (g) { return g.keys(['Ctrl', 'V'], { near: doc }); },
      done: function () { return true; },
      apply: function () {
        demoNode = document.createElement('span');
        demoNode.innerHTML = p.richHtml.replace(/<\/?p[^>]*>/g, '');
        doc.lastElementChild.appendChild(demoNode);
        return delay(200);
      }
    });
    out.push({
      learnOnly: true,
      say: '貼錯了，按 <kbd>Ctrl</kbd>＋<kbd>Z</kbd> 復原',
      ghost: function (g) { return g.keys(['Ctrl', 'Z'], { near: doc }); },
      done: function () { return true; },
      apply: function () { if (demoNode) demoNode.remove(); demoNode = null; return delay(200); }
    });
    // 練的時候貼錯（顏色跟過來）才出現：先復原
    var styled = function () { return [].some.call(doc.querySelectorAll('*'), function (n) { return !n.hasAttribute('data-keep') && (n.hasAttribute('style') || /^(B|STRONG|I|EM|U|FONT|H\d|SPAN)$/.test(n.tagName)); }); };
    out.push({
      fallback: true, practiceOnly: true,
      say: '貼錯了，按 <kbd>Ctrl</kbd>＋<kbd>Z</kbd> 復原',
      why: '顏色跟著貼過來了，先收回去。',
      ghost: function (g) { g.frame(doc); return g.keys(['Ctrl', 'Z'], { near: doc }); },
      done: function () { return cur() >= 2 || !styled(); },
      apply: function () { return Promise.resolve(); }
    });
    out.push({
      say: '按住 <kbd>Ctrl</kbd> 和 <kbd>Shift</kbd>，再按 <kbd>V</kbd>',
      why: '只貼文字，顏色和字型不會跟過來。',
      back: '游標不在文件裡了，先點一下文件。',
      ghost: function (g) { g.frame(doc); return g.keys(['Ctrl', 'Shift', 'V'], { near: doc }); },
      done: function () { return cur() >= 2; },
      apply: function () {
        doc.focus();
        doc.lastElementChild.appendChild(document.createTextNode(text));
        fire(doc, 'paste');
        return delay(150);
      }
    });
    return out;
  };

  /* ---------- E3 彈出視窗 ---------- */
  var POP_SAY = {
    cookie: ['點「只接受必要的」', 'Cookie 是網站記下你看過什麼，只選必要的。'],
    notify: ['點「封鎖」', '不認識的網站不要讓它傳通知。'],
    ad: ['按角落小小的「×」關掉', '大按鈕都是廣告的陷阱。'],
    prize: ['點「關閉」', '中獎視窗是騙人的，不要按「領獎」。'],
    subscribe: ['點「不用了，謝謝」', '不需要的東西不要留 Email。']
  };
  steps.popup = function (el, p, api) {
    return api.state().list.map(function (kind, k) {
      var ok = function () { return api.state().showing === k ? el.querySelector('.fb-layer [data-ok]:not([hidden])') : null; };
      return {
        say: POP_SAY[kind][0],
        why: POP_SAY[kind][1],
        enter: function () { if (api.mode === 'learn') api.handle.show(); },
        ghost: function (g) { g.frame(ok, 8); return g.move(ok).then(function () { return g.click(); }); },
        done: function () { return api.state().cur > k; },
        apply: function () {
          return new Promise(function (res) {
            (function wait() { var b = ok(); if (b) { b.click(); setTimeout(res, 650); } else if (el.isConnected) setTimeout(wait, 150); })();
          });
        }
      };
    });
  };

  /* ---------- A2 拖曳／C4 分類 ---------- */
  steps.quiz = function (el, p, api) {
    if (p.kind !== 'bucket') return [];
    var out = [];
    p.items.forEach(function (it, k) {
      var item = function () { return el.querySelector('.qz-item[data-k="' + k + '"]'); };
      var bucket = function () { return el.querySelector('.qz-bucket[data-b="' + it.b + '"]'); };
      var placed = function () { return !!api.state().placed[k]; };
      var name = esc(it.t), bname = esc(p.buckets[it.b]);
      var demoDrag = function (g) { g.frame(item); g.frame(bucket); return g.drag(item, bucket, { carry: it.t }); };
      if (p.dragOnly && k > 0) {
        out.push({
          say: '把「' + name + '」拖到「' + bname + '」的框框',
          ghost: demoDrag,
          done: placed,
          apply: function () { api.handle.put(k); return delay(150); }
        });
      } else if (p.dragOnly) {
        out.push({
          say: '在「' + name + '」上面，按住左鍵不放',
          ghost: function (g) { g.frame(item); return g.hold(item); },
          done: function () { return placed() || api.state().dragging === k; },
          apply: function () { return Promise.resolve(); }
        });
        out.push({
          say: '按著不放，拖到「' + bname + '」的框框上',
          why: '到了框框上面，框框會變色。',
          back: '還沒到框框就放開了。重新按住「' + name + '」。',
          ghost: demoDrag,
          done: function () { var s = api.state(); return placed() || (s.dragging === k && s.over === it.b); },
          apply: function () { return Promise.resolve(); }
        });
        out.push({
          say: '放開左鍵',
          back: '離開框框了，拖回「' + bname + '」上面再放開。',
          ghost: function (g) { g.frame(bucket); return g.move(bucket).then(function () { g.press(true); return g.wait(500); }).then(function () { g.press(false); g.ripple(); return g.wait(500); }); },
          done: placed,
          apply: function () { api.handle.put(k); return delay(150); }
        });
      } else {
        out.push({
          say: '把「' + name + '」放進「' + bname + '」',
          why: it.why,
          ghost: function (g) {
            g.frame(item); g.frame(bucket);
            return g.move(item).then(function () { return g.click(); }).then(function () { return g.move(bucket); }).then(function () { return g.click(); });
          },
          done: placed,
          apply: function () { api.handle.pick(k); return delay(300).then(function () { api.handle.put(k); return delay(150); }); }
        });
      }
    });
    return out;
  };

  /* ---------- A3 打字／A4 復原（步驟寫在 level.json 的 tasks[].steps） ---------- */
  steps.keyTask = function (el, p, api) {
    var ta = el.querySelector('[data-ck=ta]'), out = [];
    var has = function (s) { return ta.value.indexOf(s) >= 0; };
    p.tasks.forEach(function (t, k) {
      var T = function () { return api.state().cur > k; };
      (t.steps || []).forEach(function (s) {
        var step = { say: s.say, why: s.why, back: s.back };
        var target = function () { var i = ta.value.indexOf(s.text); return i < 0 ? null : areaRects(ta, i, i + s.text.length); };
        var selected = function () { return ta.value.substring(ta.selectionStart, ta.selectionEnd) === s.text; };
        if (s.do === 'focus') {
          step.back = step.back || '游標不在框框裡了，先點一下框框。';
          step.ghost = function (g) { g.frame(ta); return g.move(ta, { at: [0.3, 0.3] }).then(function () { return g.click(); }); };
          step.done = function () { return T() || document.activeElement === ta; };
          step.apply = function () { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); return delay(80); };
        } else if (s.do === 'shift') {
          var base = null;
          step.enter = function () { base = api.state().shift; };
          step.ghost = function (g) { g.frame(ta); return g.keys(['Shift'], { near: ta }); };
          step.done = function () { return T() || has(s.until) || (base != null && api.state().shift > base); };
          step.apply = function () { key(ta, 'Shift'); base = api.state().shift - 1; return delay(80); };
        } else if (s.do === 'zhuyin') {

          step.ghost = function (g) { g.frame(ta); return g.keys(s.keys, { near: ta, sep: '' }); };
          step.done = function () { return T() || has(s.until); };
          step.apply = function () { ta.focus(); ta.value += s.text; return delay(100); };
        } else if (s.do === 'commit') {
          step.ghost = function (g) { g.frame(ta); return g.keys(s.keys, { near: ta }); };
          step.done = T;
          step.apply = function () { ta.focus(); ta.value = ta.value.replace('ㄋㄧˇㄏㄠˇ', '') + s.text; fire(ta, 'input'); return delay(150); };
        } else if (s.do === 'type' || s.do === 'enter') {
          var add = s.do === 'enter' ? '\n' : s.text;
          step.ghost = function (g) { g.frame(ta); return s.keys ? g.keys(s.keys, { near: ta }) : g.type(add, { near: ta }); };
          step.done = function () { return T() || has(s.until || add); };
          step.apply = function () { ta.focus(); ta.value += add; fire(ta, 'input'); return delay(100); };
        } else if (s.do === 'press' || s.do === 'drag') {
          var pair = dragSelect(api, target, s.text, selected, T, function () { ta.focus(); var i = ta.value.indexOf(s.text); ta.setSelectionRange(i, i + s.text.length); });
          step = pair[s.do === 'press' ? 0 : 1];
          if (s.do === 'drag') step.done = function () { return T() || (selected() && !api.mouse.down); };
        } else { // key
          step.ghost = function (g) { g.frame(ta); return g.keys(s.keys, { near: ta }); };
          step.done = T;
          step.apply = function () {
            ta.focus();
            var mod = s.keys.length > 1;
            key(ta, mod ? s.keys[s.keys.length - 1].toLowerCase() : s.keys[0], mod ? { ctrlKey: true } : {});
            var c = t.cond || {};
            if (c.equals === '@original') ta.value = p.text;
            else if (c.notContains) ta.value = ta.value.replace(c.notContains, '');
            fire(ta, 'input');
            return delay(150);
          };
        }
        out.push(step);
      });
    });
    return out;
  };

  /* ---------- 分頁類（練） ---------- */
  function ctrlClick(el, api, p) {
    var link = function () { return el.querySelector('[data-ck=link]'); };
    return {
      say: '按住 <kbd>Ctrl</kbd>，再點藍色的連結',
      why: '這樣會開在新分頁，這一頁還在。',
      ghost: function (g) { g.frame(link); return g.move(link).then(function () { g.keys(['Ctrl'], { near: link, hold: true }); return g.wait(500); }).then(function () { return g.click(); }).then(function () { return g.wait(500); }); },
      done: function () { return api.state().cur >= 1; },
      apply: function () { return Promise.resolve(); }
    };
  }
  function goTab(say, why, done, label) {
    return {
      say: say, why: why,
      ghost: function (g) { return g.point('up', { label: label || '點上面的新分頁', x: .28, ms: 2200 }); },
      done: done,
      apply: function () { return Promise.resolve(); }
    };
  }
  steps.tabPair = function (el, p, api) {
    var inp = el.querySelector('[data-ck=code]');
    var cur = function () { return api.state().cur; };
    var out = [
      ctrlClick(el, api, p),
      goTab('點畫面最上面的「密碼小卡」分頁', '記住 4 個數字，再點回這一頁的分頁。', function () { return cur() >= 2; }),
      {
        say: '點一下「密碼」的框框',
        ghost: function (g) { g.frame(inp); return g.move(inp).then(function () { return g.click(); }); },
        done: function () { return cur() >= 3 || document.activeElement === inp; },
        apply: function () { return Promise.resolve(); }
      },
      {
        say: '打上剛剛看到的 4 個數字',
        why: '忘記了就再點上面的分頁看一次。',
        back: '游標不在框框裡了，先點一下框框。',
        ghost: function (g) { g.frame(inp); return g.wait(1500); },
        done: function () { return cur() >= 3; },
        apply: function () { return Promise.resolve(); }
      }
    ];
    if (p.closeTab) out.push(goTab('到「密碼小卡」分頁，按它的「×」', '也可以在那一頁按 Ctrl＋W。', function () { return cur() >= 4; }, '把上面的「密碼小卡」分頁關掉'));
    return out;
  };
  steps.tabUrl = function (el, p, api) {
    var f = el.querySelector('[data-ck=url]');
    var st = function () { return api.state(); };
    return [
      ctrlClick(el, api, p),
      goTab('點畫面最上面的新分頁', '到了那一頁，照上面寫的做。', function () { return st().seen || st().cur >= 3; }),
      goTab('在新分頁，點一下最上面的網址列', '整串網址會變成藍色。', function () { return st().urlStep >= 1 || st().back || st().cur >= 3; }, '新分頁的網址列在最上面'),
      goTab('按住 <kbd>Ctrl</kbd>，再按 <kbd>C</kbd>', '網址就複製好了。', function () { return st().urlStep >= 2 || st().back || st().cur >= 3; }, '在新分頁按 Ctrl＋C'),
      goTab('點上面的「電腦快手」分頁回來', '', function () { return st().back || st().cur >= 3; }, '點上面的分頁回來'),
      {
        say: '點一下「網址」的框框',
        ghost: function (g) { g.frame(f); return g.move(f).then(function () { return g.click(); }); },
        done: function () { return st().cur >= 3 || (st().back && document.activeElement === f); },
        apply: function () { return Promise.resolve(); }
      },
      {
        say: '按住 <kbd>Ctrl</kbd>，再按 <kbd>V</kbd>',
        back: '游標不在框框裡了，先點一下框框。',
        ghost: function (g) { g.frame(f); return g.keys(['Ctrl', 'V'], { near: f }); },
        done: function () { return st().cur >= 3; },
        apply: function () { return Promise.resolve(); }
      }
    ];
  };
  steps.tabReopen = function (el, p, api) {
    var st = function () { return api.state(); };
    return [
      ctrlClick(el, api, p),
      goTab('點畫面最上面的新分頁', '切過去看一看。', function () { return st().seen || st().cur >= 2; }),
      {
        say: '在那個分頁按住 <kbd>Ctrl</kbd>，再按 <kbd>W</kbd>',
        why: '分頁會關掉。',
        ghost: function (g) { g.keys(['Ctrl', 'W']); return g.point('up', { label: '先到新分頁再按', x: .28, ms: 2200 }); },
        done: function () { return st().cur >= 2; },
        apply: function () { return Promise.resolve(); }
      },
      {
        say: '按住 <kbd>Ctrl</kbd> 和 <kbd>Shift</kbd>，再按 <kbd>T</kbd>',
        why: '剛剛關掉的分頁會回來。',
        ghost: function (g) { return g.keys(['Ctrl', 'Shift', 'T']); },
        done: function () { return st().cur >= 3; },
        apply: function () { return Promise.resolve(); }
      }
    ];
  };

  /* ---------- F3 重新整理／E4 縮放／E5 找字（練） ---------- */
  steps.reload = function (el, p, api) {
    return [{
      say: '按鍵盤最上面一排的 <kbd>F5</kbd>',
      why: '也可以按網址列左邊的「重新整理」按鈕。',
      ghost: function (g) { g.keys(['F5']); return g.point('up-left', { label: '重新整理按鈕在左上角', x: 92, ms: 2400 }); },
      done: function () { return api.state().cur >= 1; },
      apply: function () { return Promise.resolve(); }
    }];
  };
  steps.zoom = function (el, p, api) {
    var st = function () { return api.state(); };
    return [
      {
        say: '按住 <kbd>Ctrl</kbd> 不放',
        ghost: function (g) { return g.keys(['Ctrl'], { hold: true }).then(function () { return g.wait(800); }); },
        done: function () { return st().ctrl || st().cur >= 1; },
        apply: function () { return Promise.resolve(); }
      },
      {
        say: '滑鼠的滾輪往上轉',
        why: '字變大就對了。',
        back: 'Ctrl 放開了，要先按住 Ctrl。',
        ghost: function (g) { g.keys(['Ctrl'], { hold: true }); return g.wheel(); },
        done: function () { return st().cur >= 1; },
        apply: function () { return Promise.resolve(); }
      },
      {
        say: '按住 <kbd>Ctrl</kbd>，再按數字 <kbd>0</kbd>',
        why: '畫面會變回原本的大小。',
        ghost: function (g) { return g.keys(['Ctrl', '0']); },
        done: function () { return st().cur >= 2; },
        apply: function () { return Promise.resolve(); }
      }
    ];
  };
  steps.findWord = function (el, p, api) {
    var inp = el.querySelector('[data-ck=n]');
    var st = function () { return api.state(); };
    function timed(say, why, ms) {
      var t0 = 0;
      return {
        say: say, why: why,
        enter: function () { t0 = Date.now(); },
        ghost: function (g) { return g.point('up-right', { label: '搜尋框在右上角', ms: 2200 }); },
        done: function () { return st().cur >= 2 || (st().cur >= 1 && (document.activeElement === inp || (t0 && Date.now() - t0 > ms))); },
        apply: function () { return Promise.resolve(); }
      };
    }
    return [
      {
        say: '按住 <kbd>Ctrl</kbd>，再按 <kbd>F</kbd>',
        why: '右上角會跑出搜尋框。',
        ghost: function (g) { return g.keys(['Ctrl', 'F']); },
        done: function () { return st().cur >= 1; },
        apply: function () { return Promise.resolve(); }
      },
      // 瀏覽器的搜尋框網頁看不到：打字、看數字兩步用時間往下走，學生點了框框就直接跳過
      timed('在右上角的搜尋框打「' + U().kqw(p.word) + '」', '找到的字會變黃色。', 6000),
      timed('看搜尋框旁邊斜線後面的數字', '1/9 的意思是總共 9 個。', 5000),
      {
        say: '點一下下面的框框',
        ghost: function (g) { g.frame(inp); return g.move(inp).then(function () { return g.click(); }); },
        done: function () { return st().cur >= 2 || (st().cur >= 1 && document.activeElement === inp); },
        apply: function () { return Promise.resolve(); }
      },
      {
        say: '打上總共幾個',
        back: '游標不在框框裡了，先點一下框框。',
        ghost: function (g) { g.frame(inp); return g.wait(1500); },
        done: function () { return st().cur >= 2; },
        apply: function () { return Promise.resolve(); }
      }
    ];
  };
})();
