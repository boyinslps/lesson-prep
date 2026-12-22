/* ============================================================
   電腦快手｜共用核心（window.KQ）
   ------------------------------------------------------------
   window.SITE = {config, levels, level?} 由 build.py 注入；<body data-root="../">。
   本機紀錄：kq_session（登入狀態）、kq_prog_{年-班-座}（進度與個人最佳）。
   雲端讀寫都在 cloud.js（KQ.cloud），這裡只管本機狀態和畫面共用小工具。
   ============================================================ */
(function(){
  'use strict';
  var SITE = window.SITE || {config:{categories:[]}, levels:[]};
  var CFG = SITE.config, LEVELS = SITE.levels || [];
  var KQ = window.KQ = {config:CFG, levels:LEVELS, byCode:{}};
  LEVELS.forEach(function(l){ KQ.byCode[l.code] = l; });
  KQ.root = (document.body && document.body.getAttribute('data-root')) || './';

  var SKEY = 'kq_session', GKEY = 'kq_guest', IKEY = 'kq_idle', GDONE = 'kq_guest_done', IDLE = 45 * 60 * 1000, MIN_MS = 1500, MAX_MS = 3600000;
  KQ.MIN_MS = MIN_MS; KQ.MAX_MS = MAX_MS;

  /* ---------- 小工具 ---------- */
  KQ.esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  KQ.icon = function(name, cls){ return '<svg class="ico' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + KQ.esc(name) + '"/></svg>'; };
  KQ.badge = function(cat, off){ return '<svg class="badge' + (off ? ' is-off' : '') + '" viewBox="0 0 96 96" aria-hidden="true"><use href="#b-' + KQ.esc(cat) + '"/></svg>'; };
  KQ.fmt = function(ms){
    if(ms == null || !isFinite(ms)) return '--:--.--';
    var cs = Math.floor(Math.max(0, ms) / 10), m = Math.floor(cs / 6000), s = Math.floor(cs / 100) % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + '.' + (cs % 100 < 10 ? '0' : '') + (cs % 100);
  };
  var toastT;
  KQ.toast = function(t, bad){
    var h = document.querySelector('.toast-host');
    if(!h){ h = document.createElement('div'); h.className = 'toast-host'; h.setAttribute('aria-live', 'polite'); document.body.appendChild(h); }
    h.innerHTML = '<div class="toast' + (bad ? ' is-bad' : '') + '">' + KQ.esc(t) + '</div>';
    clearTimeout(toastT); toastT = setTimeout(function(){ h.innerHTML = ''; }, 3200);
  };
  function read(store, k){ try{ return JSON.parse(store.getItem(k) || 'null'); }catch(e){ return null; } }
  function write(store, k, v){ try{ if(v == null) store.removeItem(k); else store.setItem(k, JSON.stringify(v)); }catch(e){} }

  /* ---------- 身分 ---------- */
  function validId(g, c, s){ return g >= 3 && g <= 6 && c >= 1 && c <= 20 && s >= 1 && s <= 40; }
  var sess = null;
  (function(){
    var s = read(localStorage, SKEY);
    if(s && validId(s.g, s.c, s.s) && Date.now() - (s.at || 0) < IDLE) sess = s;
    else if(s){ markIdle(s.g + '-' + s.c + '-' + s.s); write(localStorage, SKEY, null); setTimeout(toLogin, 0); }
    try{ if(!sess && sessionStorage.getItem(GKEY)) sess = {guest:true}; }catch(e){}
  })();
  /* 閒置登出。最後活動時間存在 localStorage（所有分頁共用），所以一個分頁在用，其他分頁不會把它登出；
     睡眠醒來時比的是時鐘時間。先檢查過期、沒過期才更新時間。 */
  var leaving = false;
  function markIdle(sid){ write(localStorage, IKEY, {sid:sid, at:Date.now()}); }
  // 有紀錄的頁面才回登入畫面；老師後台、練習分頁只清掉登入
  function toLogin(){
    if(leaving || !document.querySelector('header[data-kqnav], #home, main.run, main.lv')) return;
    if(document.querySelector('#home')){ if(KQ._showIdle) KQ._showIdle(); return; }
    leaving = true;
    location.replace(KQ.root + '?login=1');
  }
  function idleOut(){
    var sid = sess.g + '-' + sess.c + '-' + sess.s;
    sess = null;
    try{ sessionStorage.removeItem('kq-just'); }catch(e){}
    clearGuest();
    loadLocal();
    if(KQ.cloud) KQ.cloud.logout().catch(function(){});
    toLogin();
    KQ._emit();
  }
  // 現在這個登入還算不算數；過期就當場登出
  function alive(){
    if(!sess) return false;
    if(sess.guest) return true;
    var cur = read(localStorage, SKEY);
    if(!cur || cur.g !== sess.g || cur.c !== sess.c || cur.s !== sess.s){ gone(cur); return false; }
    if(Date.now() - (cur.at || 0) >= IDLE){ markIdle(KQ.sid()); write(localStorage, SKEY, null); idleOut(); return false; }
    return true;
  }
  // 別的分頁把登入拿掉或換人了
  function gone(cur){
    if(leaving || !sess || sess.guest) return;
    var m = read(localStorage, IKEY);
    if(!cur && m && m.sid === KQ.sid()) idleOut();
    else { leaving = true; location.reload(); }
  }
  function touch(){
    if(!alive() || sess.guest) return;
    var cur = read(localStorage, SKEY);
    if(Date.now() - cur.at > 5000){ cur.at = Date.now(); write(localStorage, SKEY, cur); }
  }
  KQ._alive = alive;
  function onUse(e){
    touch();
    if(leaving){ e.stopImmediatePropagation(); e.preventDefault(); }   // 正要回登入畫面：這一下不要算
  }
  var USE = ['pointerdown','keydown','wheel'];
  USE.concat('click').forEach(function(n){ window.addEventListener(n, onUse, {capture:true, passive:false}); });
  // 模擬桌面在 iframe 裡，在裡面操作也算有在用
  document.addEventListener('load', function(e){
    var w = e.target && e.target.tagName === 'IFRAME' && e.target.contentWindow;
    try{ if(w) USE.forEach(function(n){ w.addEventListener(n, touch, true); }); }catch(x){}
  }, true);
  setInterval(alive, 20000);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) alive(); });
  window.addEventListener('pageshow', function(){ alive(); });
  window.addEventListener('focus', function(){ alive(); });

  KQ.session = function(){
    if(!sess) return null;
    return sess.guest ? {guest:true} : {g:sess.g, c:sess.c, s:sess.s};
  };
  KQ.isLocal = function(){ return !!(sess && sess.local); };
  KQ.sid = function(){ return sess && !sess.guest ? sess.g + '-' + sess.c + '-' + sess.s : null; };
  KQ.classKey = function(){ return sess && !sess.guest ? sess.g + '-' + sess.c : null; };
  KQ.defaultPw = function(c, s){ return ('0' + c).slice(-2) + ('0' + s).slice(-2); };
  KQ._rawSession = function(){ return sess; };
  KQ._setSession = function(v){
    sess = v;
    if(!v || !v.guest) clearGuest();
    try{ sessionStorage.removeItem(GKEY); sessionStorage.removeItem('kq-just'); }catch(e){}   // 換人就不播上一位的動畫
    if(!v) write(localStorage, SKEY, null);
    else if(v.guest){ write(localStorage, IKEY, null); write(localStorage, SKEY, null); try{ sessionStorage.setItem(GKEY, '1'); }catch(e){} }
    else { write(localStorage, IKEY, null); v.at = Date.now(); write(localStorage, SKEY, v); }
    loadLocal();
  };

  KQ.idleNote = function(){
    var m = read(localStorage, IKEY);
    return m && !sess && Date.now() - m.at < 10 * 60000 ? '太久沒動，已經登出' : '';
  };

  /* ---------- 進度 ---------- */
  var PROG;
  function blank(){ return {levels:{}, badges:{}, cert:null, best:{}, last:''}; }
  function normalize(o){
    o = o || {};
    return {levels:o.levels || {}, badges:o.badges || {}, cert:o.cert || null, best:o.best || {}, last:o.last || ''};
  }
  KQ._readProg = function(sid){ return normalize(read(localStorage, 'kq_prog_' + sid)); };
  KQ._allProg = function(){
    var out = [];
    try{
      for(var i = 0; i < localStorage.length; i++){
        var m = /^kq_prog_(\d+)-(\d+)-(\d+)$/.exec(localStorage.key(i));
        if(m) out.push({g:+m[1], c:+m[2], s:+m[3], prog:KQ._readProg(m[1] + '-' + m[2] + '-' + m[3])});
      }
    }catch(e){}
    return out;
  };
  function loadLocal(){ PROG = KQ.sid() ? KQ._readProg(KQ.sid()) : blank(); }
  function save(){ if(KQ.sid()) write(localStorage, 'kq_prog_' + KQ.sid(), PROG); }
  loadLocal();
  KQ._prog = function(){ return PROG; };
  KQ._save = save;
  KQ.progress = function(){ return PROG; };
  KQ.passed = function(code){ return !!PROG.levels[code]; };

  KQ.inCat = function(cat){ return LEVELS.filter(function(l){ return l.category === cat; }); };
  KQ.category = function(id){ return CFG.categories.filter(function(c){ return c.id === id; })[0] || null; };

  // 徽章和證書只看過關；一旦頒發就保留（之後新增關卡也不收回）
  function award(){
    var out = {badge:null, cert:false}, now = Date.now();
    CFG.categories.forEach(function(c){
      var ls = KQ.inCat(c.id);
      if(!PROG.badges[c.id] && ls.length && ls.every(function(l){ return PROG.levels[l.code]; })){ PROG.badges[c.id] = now; out.badge = c.id; }
    });
    if(!PROG.cert && LEVELS.length && LEVELS.every(function(l){ return PROG.levels[l.code]; })){
      var h = 0, s = (KQ.sid() || '') + '|' + now;
      for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
      PROG.cert = {at:now, id:'KQ-' + ('000000' + h.toString(36).toUpperCase()).slice(-6)};
      out.cert = true;
    }
    return out;
  }
  KQ._award = award;

  // 合併雲端（或別處）資料：過關、徽章、證書取較早的
  KQ._mergeIn = function(remote){
    remote = remote || {};
    var changed = false;
    ['levels','badges'].forEach(function(f){
      var r = remote[f] || {};
      Object.keys(r).forEach(function(k){ if(typeof r[k] === 'number' && (!PROG[f][k] || r[k] < PROG[f][k])){ PROG[f][k] = r[k]; changed = true; } });
    });
    var c = remote.cert;
    if(c && c.at && (!PROG.cert || c.at < PROG.cert.at)){ PROG.cert = {at:c.at, id:String(c.id || '')}; changed = true; }
    return changed;
  };

  /* ---------- 事件 ---------- */
  var listeners = [];
  KQ.onChange = function(fn){ listeners.push(fn); try{ fn(); }catch(e){ console.error(e); } };
  KQ._emit = function(){ listeners.forEach(function(fn){ try{ fn(); }catch(e){ console.error(e); } }); };
  var readyResolve;
  KQ.ready = new Promise(function(r){ readyResolve = r; });
  KQ._ready = function(){ readyResolve(); };

  /* ---------- 建議的下一關 ---------- */
  // 訪客過的關只記在這次瀏覽，只用來決定下一關（不算紀錄、不給徽章）
  function guestDone(){ var a = read(sessionStorage, GDONE); return Array.isArray(a) ? a : []; }
  function clearGuest(){ write(sessionStorage, GDONE, null); }
  // 規則：剛過完一關，先給同一類裡它後面還沒過的關（到底了就回頭補前面跳過的）；整類完成才到下一類。
  KQ.next = function(afterCode){
    var done = {}, last = '';
    if(!sess || sess.guest){
      guestDone().forEach(function(c){ done[c] = 1; last = c; });
    }else{
      done = PROG.levels;
      last = PROG.last && done[PROG.last] ? PROG.last : Object.keys(done).filter(function(c){ return KQ.byCode[c]; })
        .sort(function(a, b){ return done[b] - done[a]; })[0] || '';
    }
    last = afterCode || last;
    function has(c){ return !!done[c] || c === afterCode; }
    function ready(l){ return (l.prereq || []).every(has); }
    var cats = CFG.categories.map(function(c){ return c.id; }), from = KQ.byCode[last];
    var start = from ? cats.indexOf(from.category) : 0;
    for(var i = 0; i < cats.length; i++){
      var all = KQ.inCat(cats[(start + i) % cats.length]);
      var at = i === 0 && from ? all.indexOf(from) + 1 : 0;
      var open = all.slice(at).concat(all.slice(0, at)).filter(function(l){ return !has(l.code); });
      if(open.length) return open.filter(ready)[0] || open[0];
    }
    return null;
  };

  /* ---------- 過關 ---------- */
  KQ.pass = function(code){
    var was = sess;
    if(!alive() || sess.guest){
      // 閒置被登出的那一下不記；本來就是訪客（或沒登入）才記順序
      if((!was || was.guest) && KQ.byCode[code]) write(sessionStorage, GDONE, guestDone().filter(function(c){ return c !== code; }).concat(code));
      return Promise.resolve({badge:null, cert:false, guest:true});
    }
    if(!KQ.byCode[code]) return Promise.resolve({badge:null, cert:false, guest:false});
    PROG = KQ._readProg(KQ.sid());
    var first = !PROG.levels[code];
    if(first) PROG.levels[code] = Date.now();
    PROG.last = code;
    var r = award();
    save();
    if(first){ try{ sessionStorage.setItem('kq-just', code); }catch(e){} }   // 第一次過關：主畫面播一次「這一行亮起來」的動畫後清掉
    KQ._emit();
    if(KQ.cloud) KQ.cloud.pushPlayer();   // 先存本機，上傳在背景做
    return Promise.resolve({badge:r.badge, cert:r.cert, guest:false});
  };

  /* ---------- 競速 ---------- */
  KQ.raceable = function(code){ var l = KQ.byCode[code]; return !!l && l.race !== false; };
  // 競速項目：關卡代碼或 "cat-B"
  KQ.raceCodes = function(key){
    if(String(key).indexOf('cat-') === 0) return KQ.inCat(String(key).slice(4)).filter(function(l){ return l.race !== false; }).map(function(l){ return l.code; });
    return KQ.raceable(key) ? [key] : [];
  };
  KQ.raceTitle = function(key){
    if(String(key).indexOf('cat-') === 0){ var c = KQ.category(String(key).slice(4)); return c ? c.name.replace(/技能$/, '') + '　整類連跑' : key; }
    var l = KQ.byCode[key]; return l ? l.code + ' ' + l.title : key;
  };
  KQ.canRace = function(key){
    if(!sess || sess.guest) return false;
    var codes = KQ.raceCodes(key);
    if(String(key).indexOf('cat-') === 0){
      var all = KQ.inCat(String(key).slice(4));
      return codes.length >= 2 && all.every(function(l){ return PROG.levels[l.code]; });
    }
    return codes.length === 1 && !!PROG.levels[key];
  };
  KQ.best = function(key){
    var b = PROG.best[key];
    return b && b.ms ? {ms:b.ms, splits:(b.splits || []).slice()} : null;
  };
  KQ.saveRace = function(key, ms, splits){
    ms = Math.round(ms);
    alive();   // 過期就先登出，下面的 canRace 會擋掉
    var prev = KQ.best(key), prevMs = prev ? prev.ms : null;
    if(!KQ.canRace(key)) return Promise.resolve({best:false, prev:prevMs, rank:null});
    if(ms < MIN_MS || ms > MAX_MS) return Promise.resolve({best:false, prev:prevMs, rank:null, rejected:true});
    var isBest = !prev || ms < prev.ms;
    if(isBest){
      PROG.best[key] = {ms:ms, splits:(splits || []).slice(0, 30).map(function(x){ return Math.round(x || 0); }), at:Date.now(), pending:true};
      save(); KQ._emit();
    }
    var done = KQ.cloud ? KQ.cloud.pushBest(key).then(function(ok){
      if(!ok) return null;
      return Promise.all([KQ.board(key, 'class'), KQ.board(key, 'school')]).then(function(r){
        function mine(rows){ var m = rows.filter(function(x){ return x.me; })[0]; return m ? m.rank : null; }
        return {klass:mine(r[0]), school:mine(r[1])};
      });
    }).catch(function(){ return null; }) : Promise.resolve(null);
    return done.then(function(rank){ return {best:isBest, prev:prevMs, rank:rank}; });
  };
  KQ.syncBests = function(keys){ return KQ.cloud ? KQ.cloud.syncBests(keys) : Promise.resolve(); };
  KQ.board = function(key, scope){
    if(!sess || sess.guest || !KQ.cloud) return Promise.resolve([]);
    return KQ.cloud.board(key, scope);
  };

  /* ---------- 帳號 ---------- */
  KQ.login = function(g, c, s, pw){
    g = +g; c = +c; s = +s; pw = String(pw || '');
    if(!validId(g, c, s)) return Promise.reject(KQ.error('invalid', '請選好年級、班級和座號。'));
    if(!pw) return Promise.reject(KQ.error('invalid', '請輸入密碼。'));
    return KQ.cloud.login(g, c, s, pw).then(function(r){ KQ._emit(); return r; });
  };
  KQ.guest = function(){ KQ._setSession({guest:true}); KQ._emit(); return Promise.resolve(); };
  KQ.logout = function(){
    var p = KQ.cloud ? KQ.cloud.logout() : Promise.resolve();
    KQ._setSession(null); KQ._emit();
    return p.catch(function(){});
  };
  KQ.changePw = function(oldPw, newPw){ alive(); return KQ.cloud.changePw(String(oldPw || ''), String(newPw || '')); };
  KQ.error = function(code, msg){ var e = new Error(msg); e.code = code; return e; };

  /* ---------- 畫面共用：頂部導覽 ----------
     頁面放 <header class="top" data-kqnav="learn|race|me"></header>，這裡填內容 */
  KQ.renderNav = function(){
    var h = document.querySelector('header[data-kqnav]');
    if(!h) return;
    var cur = h.getAttribute('data-kqnav'), r = KQ.root, s = KQ.session();
    function a(href, label, k){ return '<a class="top-link" href="' + href + '"' + (cur === k ? ' aria-current="page"' : '') + '>' + label + '</a>'; }
    h.classList.add('top');
    h.innerHTML = '<a class="brand" href="' + r + '">' + KQ.icon('logo') + KQ.esc(CFG.siteTitle) + '</a>' +
      '<nav class="top-nav" aria-label="主要選單">' + a(r, '學習', 'learn') + a(r + 'race/', '競速', 'race') +
      (s && !s.guest ? a(r + 'me/', '我的', 'me') : a(r + '?login=1', '登入', 'login')) + '</nav>' +
      (s ? '<span class="top-who">' + (s.guest ? '訪客' : s.g + ' 年 ' + s.c + ' 班 ' + s.s + ' 號') + '</span>' : '');
  };
  KQ.onChange(KQ.renderNav);

  // 別的分頁登入、登出或換人：重新整理，避免紀錄記到別人身上
  window.addEventListener('storage', function(e){
    if(e.key !== SKEY) return;
    var n = read(localStorage, SKEY), a = n ? n.g + '-' + n.c + '-' + n.s : null;
    if(a === KQ.sid() || (sess && sess.guest)) return;
    if(sess) gone(n); else location.reload();
  });
})();
