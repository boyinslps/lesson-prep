/* ============================================================
   電腦快手｜模擬鍵盤：只在教快捷鍵的那一步出現，該按的鍵亮起來
   只給看，不能點來打字；按到的鍵（KeyboardEvent.code）同步壓下，不攔截任何按鍵。
   ============================================================ */
(function () {
  'use strict';
  // code 顯示名稱 寬度（_ 代表空格）
  var F_ROW = 'Escape Esc,F1 F1,F2 F2,F3 F3,F4 F4,F5 F5,F6 F6,F7 F7,F8 F8,F9 F9,F10 F10,F11 F11,F12 F12,Delete Delete 1.5';
  var ROWS = [
    'Backquote `,Digit1 1,Digit2 2,Digit3 3,Digit4 4,Digit5 5,Digit6 6,Digit7 7,Digit8 8,Digit9 9,Digit0 0,Minus -,Equal =,Backspace Backspace 2',
    'Tab Tab 1.5,KeyQ Q,KeyW W,KeyE E,KeyR R,KeyT T,KeyY Y,KeyU U,KeyI I,KeyO O,KeyP P,BracketLeft [,BracketRight ],Backslash \\ 1.5',
    'CapsLock Caps_Lock 1.75,KeyA A,KeyS S,KeyD D,KeyF F,KeyG G,KeyH H,KeyJ J,KeyK K,KeyL L,Semicolon ;,Quote \',Enter Enter 2.25',
    'ShiftLeft Shift 2.25,KeyZ Z,KeyX X,KeyC C,KeyV V,KeyB B,KeyN N,KeyM M,Comma COMMA,Period .,Slash /,ShiftRight Shift 2.75',
    'ControlLeft Ctrl 1.25,MetaLeft Win 1.25,AltLeft Alt 1.25,Space 空白鍵 6.25,AltRight Alt 1.25,MetaRight Win 1.25,ContextMenu ☰ 1.25,ControlRight Ctrl 1.25'
  ];
  var NAMES = { Ctrl: 'ControlLeft', Shift: 'ShiftLeft', Alt: 'AltLeft', Enter: 'Enter', Tab: 'Tab', Delete: 'Delete', Esc: 'Escape' };
  // 指令裡的鍵名 → code
  function code(n) {
    if (NAMES[n]) return NAMES[n];
    if (/^[A-Za-z]$/.test(n)) return 'Key' + n.toUpperCase();
    if (/^[0-9]$/.test(n)) return 'Digit' + n;
    if (/^F\d+$/.test(n)) return n;
    return n === '空白鍵' ? 'Space' : '';
  }
  function row(r) {
    return '<div class="kq-kb-row">' + r.split(/,(?=[A-Z])/).map(function (s) {
      var a = s.split(' '), w = +a[2] || 1, label = a[1].replace('_', ' ').replace('COMMA', ',');
      return '<span class="kq-key' + (w > 1 ? ' is-wide' : '') + '" data-code="' + a[0] + '" style="flex:' + w + ' 1 0"><i>' + label + '</i></span>';
    }).join('') + '</div>';
  }

  var box = null, collapsed = false, pos = null, sig = '';
  function $(n) { return box && box.querySelector('[data-code="' + (code(n) || n) + '"]'); }
  function sync(e, on) { var k = box && box.querySelector('[data-code="' + e.code + '"]'); if (k) k.classList.toggle('is-down', on); }
  window.addEventListener('keydown', function (e) { sync(e, true); }, true);
  window.addEventListener('keyup', function (e) { sync(e, false); }, true);
  window.addEventListener('blur', function () { if (box) [].forEach.call(box.querySelectorAll('.is-down'), function (k) { k.classList.remove('is-down'); }); });

  function place() { if (box && pos) { box.style.left = pos.x + 'px'; box.style.top = pos.y + 'px'; box.style.right = 'auto'; box.style.bottom = 'auto'; } }
  function hide() { if (box) box.remove(); box = null; sig = ''; }
  // keys：['Ctrl','C']；where：bottom（打字框下面）或 side（右欄）
  function show(stage, where, keys) {
    var s = where + keys.join('+');
    if (box && box.parentNode === stage && s === sig) return;
    hide(); sig = s;
    var fn = keys.some(function (k) { return /^F\d+$|^Delete$/.test(k); });
    var me = box = document.createElement('div');
    box.className = 'kq-kb is-' + where + (fn ? ' has-f' : '');
    box.innerHTML = '<div class="kq-kb-head"><span>鍵盤：亮起來的鍵</span><button type="button" class="kq-kb-toggle"></button></div><div class="kq-kb-body" aria-hidden="true">' + (fn ? [F_ROW] : []).concat(ROWS).map(row).join('') + '</div>';
    stage.appendChild(box);
    keys.forEach(function (n) {
      var k = $(n); if (k) k.classList.add('is-next');
      if (n === 'Shift') box.querySelector('[data-code=ShiftRight]').classList.add('is-next');
    });
    var head = box.firstChild, btn = head.querySelector('button');
    function label() { me.classList.toggle('is-collapsed', collapsed); btn.textContent = collapsed ? '打開鍵盤' : '收起鍵盤'; }
    label();
    btn.addEventListener('click', function () { collapsed = !collapsed; label(); });
    head.addEventListener('mousedown', function (e) { e.preventDefault(); });   // 不搶走打字框的游標
    head.addEventListener('pointerdown', function (e) {   // 拖著移動
      if (e.target === btn) return;
      var b = me.getBoundingClientRect(), r = stage.getBoundingClientRect(), dx = e.clientX - b.left, dy = e.clientY - b.top;
      function mv(ev) {
        pos = { x: Math.max(0, Math.min(r.width - b.width, ev.clientX - r.left - dx)), y: Math.max(0, Math.min(r.height - 30, ev.clientY - r.top - dy)) };
        place();
      }
      function end() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', end); }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', end);
    });
    place();
  }
  window.KQKB = {
    show: show, hide: hide,
    reset: function () { pos = null; hide(); },
    // 示範手要按的鍵在鍵盤上：回傳那幾個元素
    keys: function (list) {
      if (!box || collapsed) return null;
      var out = list.map($);
      return out.every(Boolean) ? out : null;
    }
  };
})();
