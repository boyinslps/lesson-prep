/* ============================================================
   電腦快手｜雲端（Firebase 帳號＋Firestore）與本機模式
   ------------------------------------------------------------
   帳號：kq-{年}-{班}-{座}-r{rev}@kq.example，實際密碼 "kq-"+學生打的密碼。
   本機模式：只有在「登入功能沒開」時使用；斷線不會進本機模式。
   集合：kqPlayers、kqReset、kqClass/{項目}/times/{sid}、kqSchool/{項目}/times/{uid}
   ============================================================ */
(function(){
  'use strict';
  var KQ = window.KQ, CFG = KQ.config, FBCFG = CFG.firebase;
  var VER = 'https://www.gstatic.com/firebasejs/10.8.0/';
  var LOCAL_NOTE = '雲端還沒開啟，紀錄只存在這台電腦';
  var C = KQ.cloud = {LOCAL_NOTE:LOCAL_NOTE, state:''};   // state: ''｜'ok'｜'local'｜'offline'

  var BAD_PW = ['auth/wrong-password','auth/user-not-found','auth/invalid-credential','auth/invalid-login-credentials','auth/user-disabled'];
  var NOT_ON = ['auth/operation-not-allowed','auth/configuration-not-found'];
  function E(code){
    var M = {
      'bad-password':'密碼不對。忘記密碼請找老師重設。',
      'offline':'網路連不上。請等一下再試，或先不登入直接練習。',
      'too-many':'試太多次了。請等幾分鐘再試。',
      'unknown':'登入沒有成功。請等一下再試，或先不登入直接練習。'
    };
    return KQ.error(code, M[code] || M.unknown);
  }
  function mapErr(e){
    var c = (e && e.code) || '', m = String((e && e.message) || '');
    if(c === 'bad-password' || c === 'offline' || c === 'too-many' || c === 'unknown' || c === 'invalid') return e;
    if(BAD_PW.indexOf(c) >= 0 || /INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD/.test(m)) return E('bad-password');
    if(c === 'auth/network-request-failed' || c === 'unavailable' || c === 'deadline-exceeded') return E('offline');
    if(c === 'auth/too-many-requests') return E('too-many');
    console.warn(e);
    return E('unknown');
  }
  function notOn(e){ return NOT_ON.indexOf(e && e.code) >= 0 || /CONFIGURATION_NOT_FOUND|OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED/.test(String(e && e.message)); }
  function timeout(p, ms){
    return new Promise(function(res, rej){
      var t = setTimeout(function(){ rej(E('offline')); }, ms || 10000);
      p.then(function(v){ clearTimeout(t); res(v); }, function(e){ clearTimeout(t); rej(e); });
    });
  }
  function script(src){
    return new Promise(function(res, rej){
      var s = document.createElement('script'); s.src = src; s.async = false;
      s.onload = res; s.onerror = function(){ s.remove(); rej(E('offline')); };
      document.head.appendChild(s);
    });
  }

  /* ---------- SDK ---------- */
  var sdkP = null;
  C.noCloud = !FBCFG || !FBCFG.apiKey || location.protocol === 'file:';
  // 回傳 {app, auth, db, fb}。老師後台用另一個 app 名稱，不會蓋掉學生的登入
  C.sdk = function(){
    if(sdkP) return sdkP;
    sdkP = timeout(script(VER + 'firebase-app-compat.js')
      .then(function(){ return script(VER + 'firebase-auth-compat.js'); })
      .then(function(){ return script(VER + 'firebase-firestore-compat.js'); }), 12000)
      .then(function(){ return window.firebase; });
    sdkP.catch(function(){ sdkP = null; });
    return sdkP;
  };
  C.open = function(name){
    return C.sdk().then(function(fb){
      var app = fb.apps.filter(function(a){ return a.name === name; })[0] || fb.initializeApp(FBCFG, name);
      return {app:app, auth:app.auth(), db:app.firestore(), fb:fb};
    });
  };
  var studentP = null;
  function student(){
    if(C.noCloud) return Promise.reject(E('offline'));
    if(!studentP){ studentP = C.open('kq'); studentP.catch(function(){ studentP = null; }); }
    return studentP;
  }
  function authUser(f){
    return new Promise(function(res){
      var off = f.auth.onAuthStateChanged(function(u){ setTimeout(function(){ off(); }, 0); res(u); });
    });
  }
  function emailFor(sid, rev){ return 'kq-' + sid + '-r' + rev + '@kq.example'; }
  function getRev(f, sid){
    return timeout(f.db.collection('kqReset').doc(sid).get({source:'server'}), 8000)
      .then(function(d){ return d.exists ? (d.data().rev || 0) : 0; })
      .catch(function(e){
        // 規則或資料庫還沒設好：當作沒重設過，讓登入功能自己回答
        if(e.code === 'permission-denied' || e.code === 'not-found' || e.code === 'failed-precondition') return 0;
        throw mapErr(e);
      });
  }

  /* ---------- 本機模式帳號 ---------- */
  function hash(s){ var h = 2166136261; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
  function accKey(sid){ return 'kq_acc_' + sid; }
  function localLogin(g, c, s, pw){
    var sid = g + '-' + c + '-' + s, saved = null;
    try{ saved = localStorage.getItem(accKey(sid)); }catch(e){}
    if(saved ? saved !== hash(sid + '|' + pw) : pw !== KQ.defaultPw(c, s)) return Promise.reject(E('bad-password'));
    KQ._setSession({g:g, c:c, s:s, local:true});
    try{ localStorage.setItem('kq_mode', 'local'); }catch(e){}
    C.state = 'local';
    return Promise.resolve({local:true});
  }

  // 登入畫面要不要直接寫出「你的第一次密碼」：只有確定是本機模式、而且這台電腦沒有改過密碼才可以。
  // 雲端模式看不出別台電腦有沒有改過，一律不寫。
  C.defaultPwKnown = function(sid){
    try{
      return (C.noCloud || localStorage.getItem('kq_mode') === 'local') && !localStorage.getItem(accKey(sid));
    }catch(e){ return false; }
  };

  /* ---------- 登入、登出、改密碼 ---------- */
  C.login = function(g, c, s, pw){
    if(C.noCloud) return localLogin(g, c, s, pw);
    if(navigator.onLine === false) return Promise.reject(E('offline'));
    var sid = g + '-' + c + '-' + s;
    return student().then(function(f){
      return getRev(f, sid).then(function(rev){
        var email = emailFor(sid, rev), real = 'kq-' + pw;
        return timeout(f.auth.setPersistence(f.fb.auth.Auth.Persistence.LOCAL).then(function(){
          return f.auth.signInWithEmailAndPassword(email, real);
        })).catch(function(e){
          if(BAD_PW.indexOf(e.code) < 0 && !/INVALID_LOGIN_CREDENTIALS/.test(e.message)) throw e;
          if(pw !== KQ.defaultPw(c, s)) throw E('bad-password');
          return timeout(f.auth.createUserWithEmailAndPassword(email, real)).catch(function(e2){
            if(e2.code === 'auth/email-already-in-use') throw E('bad-password');
            throw e2;
          });
        });
      });
    }).then(function(){
      KQ._setSession({g:g, c:c, s:s});
      try{ localStorage.removeItem('kq_mode'); }catch(e){}
      C.state = 'ok';
      return timeout(C.load(), 6000).catch(function(){}).then(function(){ return {local:false}; });
    }).catch(function(e){
      if(notOn(e)) return localLogin(g, c, s, pw);
      throw mapErr(e);
    });
  };
  C.logout = function(){
    C.state = '';
    if(C.noCloud || !studentP) return Promise.resolve();
    return studentP.then(function(f){ return f.auth.signOut(); });
  };
  C.changePw = function(oldPw, newPw){
    var s = KQ._rawSession();
    if(!s || s.guest) return Promise.reject(KQ.error('invalid', '請先登入。'));
    if(newPw.length < 4 || newPw.length > 20) return Promise.reject(KQ.error('invalid', '新密碼要 4 到 20 個字。'));
    var sid = KQ.sid();
    if(s.local){
      var saved = null; try{ saved = localStorage.getItem(accKey(sid)); }catch(e){}
      if(saved ? saved !== hash(sid + '|' + oldPw) : oldPw !== KQ.defaultPw(s.c, s.s)) return Promise.reject(KQ.error('bad-password', '舊密碼不對。'));
      try{ localStorage.setItem(accKey(sid), hash(sid + '|' + newPw)); }catch(e){ return Promise.reject(KQ.error('unknown', '這台電腦存不了新密碼。')); }
      return Promise.resolve();
    }
    return student().then(function(f){
      return authUser(f).then(function(u){
        if(!u) throw KQ.error('invalid', '登入過期了，請登出後再登入一次。');
        var cred = f.fb.auth.EmailAuthProvider.credential(u.email, 'kq-' + oldPw);
        return timeout(u.reauthenticateWithCredential(cred).then(function(){ return u.updatePassword('kq-' + newPw); }));
      });
    }).catch(function(e){
      var m = e.code === 'invalid' ? e : mapErr(e);
      if(m.code === 'bad-password') throw KQ.error('bad-password', '舊密碼不對。');
      if(m.code === 'offline') throw KQ.error('offline', '網路連不上，密碼沒有改。請等一下再試。');
      throw m;
    });
  };

  /* ---------- 進度同步 ---------- */
  var cloudUid = null;
  // 取得「現在這位學生」的雲端連線；本機模式、訪客回 null
  function mine(){
    var s = KQ._rawSession();
    if(!s || s.guest || s.local || C.noCloud) return Promise.resolve(null);
    var sid = KQ.sid();
    return student().then(function(f){
      return authUser(f).then(function(u){
        if(KQ.sid() !== sid) return null;
        if(!u || (u.email || '').indexOf('kq-' + sid + '-r') !== 0){
          KQ._setSession(null); KQ._emit(); KQ.toast('登入過期了，請再登入一次。');
          return null;
        }
        cloudUid = u.uid;
        return {f:f, u:u, sid:sid};
      });
    });
  }
  function playerRef(m){ return m.f.db.collection('kqPlayers').doc(m.sid); }
  function playerData(m){
    var s = KQ._rawSession(), P = KQ._prog();
    var d = {g:s.g, c:s.c, s:s.s, levels:P.levels, badges:P.badges, updatedAt:m.f.fb.firestore.FieldValue.serverTimestamp()};
    if(P.cert) d.cert = P.cert;
    return d;
  }
  function has(remote, P){
    return Object.keys(P.levels).every(function(k){ return (remote.levels || {})[k]; }) &&
      Object.keys(P.badges).every(function(k){ return (remote.badges || {})[k]; }) && (!P.cert || remote.cert);
  }
  var pushing = Promise.resolve();
  C.pushPlayer = function(){
    pushing = pushing.then(function(){
      return mine().then(function(m){
        if(!m) return false;
        // 先讀雲端併進本機再寫：merge 遇到空的 {} 會把雲端整個欄位蓋掉（例如還沒讀到雲端徽章就先過關）
        return timeout(playerRef(m).get({source:'server'}), 8000).then(function(doc){
          if(KQ.sid() !== m.sid) return false;
          if(doc.exists){ KQ._mergeIn(doc.data()); KQ._award(); KQ._save(); }
          return timeout(playerRef(m).set(playerData(m), {merge:true}), 8000).then(function(){ C.state = 'ok'; return true; });
        });
      });
    }).catch(function(e){ console.warn('雲端存檔失敗', e); C.state = 'offline'; return false; });
    return pushing;
  };
  C.load = function(){
    return mine().then(function(m){
      if(!m) return;
      return getRev(m.f, m.sid).then(function(rev){
        if(m.u.email !== emailFor(m.sid, rev)){
          return m.f.auth.signOut().then(function(){ KQ._setSession(null); KQ._emit(); KQ.toast('老師重設了密碼，請再登入一次。'); });
        }
        return timeout(playerRef(m).get({source:'server'}), 8000).then(function(doc){
          if(KQ.sid() !== m.sid) return;
          var remote = doc.exists ? doc.data() : {};
          KQ._mergeIn(remote); KQ._award(); KQ._save();
          C.state = 'ok'; KQ._emit();
          if(!has(remote, KQ._prog())) C.pushPlayer();
          // 上次沒傳成功的最佳成績補傳
          var B = KQ._prog().best;
          Object.keys(B).forEach(function(k){ if(B[k].pending) C.pushBest(k); });
        });
      });
    }).catch(function(e){
      console.warn('雲端讀取失敗', e);
      C.state = 'offline'; KQ._emit();
    });
  };

  /* ---------- 競速成績 ---------- */
  function timeRef(m, key){ return m.f.db.collection('kqClass').doc(key).collection('times').doc(m.sid); }
  function setBest(key, v){
    var P = KQ._prog();
    if(v) P.best[key] = v; else delete P.best[key];
    KQ._save();
  }
  var queue = Promise.resolve();
  C.pushBest = function(key){
    var s = KQ._rawSession();
    if(s && s.local){ var b0 = KQ._prog().best[key]; if(b0){ b0.pending = false; KQ._save(); } return Promise.resolve(true); }
    queue = queue.then(function(){
      return pushing.then(function(){ return C.pushPlayer(); }).then(function(){ return mine(); }).then(function(m){
        if(!m) return false;
        var b = KQ._prog().best[key];
        if(!b) return false;
        var ref = timeRef(m, key);
        return timeout(ref.get({source:'server'}), 8000).then(function(doc){
          var old = doc.exists ? doc.data() : null;
          if(old && old.ms <= b.ms){ setBest(key, {ms:old.ms, splits:old.splits || [], at:b.at}); KQ._emit(); return true; }
          var ss = KQ._rawSession(), ck = ss.g + '-' + ss.c, now = m.f.fb.firestore.FieldValue.serverTimestamp();
          var batch = m.f.db.batch();
          batch.set(ref, {ck:ck, s:ss.s, ms:b.ms, splits:b.splits, uid:m.u.uid, at:now});
          batch.set(m.f.db.collection('kqSchool').doc(key).collection('times').doc(m.u.uid), {ck:ck, ms:b.ms, at:now});
          return timeout(batch.commit(), 8000).then(function(){ b.pending = false; setBest(key, b); return true; });
        });
      });
    }).catch(function(e){ console.warn('成績沒有上傳', e); return false; });
    return queue;
  };
  // 進競速頁時：以雲端為準更新個人最佳（老師刪掉的成績，本機也跟著拿掉）
  C.syncBests = function(keys){
    return mine().then(function(m){
      if(!m) return;
      return Promise.all(keys.map(function(key){
        return timeout(timeRef(m, key).get({source:'server'}), 8000).then(function(doc){
          var b = KQ._prog().best[key], r = doc.exists ? doc.data() : null;
          if(b && b.pending && (!r || b.ms < r.ms)) return C.pushBest(key);
          if(r) setBest(key, {ms:r.ms, splits:r.splits || [], at:(b && b.at) || 0});
          else if(b) setBest(key, null);
        });
      })).then(function(){ KQ._emit(); });
    }).catch(function(e){ console.warn('讀不到雲端成績', e); });
  };

  function ranked(rows){
    rows.sort(function(a, b){ return a.ms - b.ms; });
    rows.forEach(function(r, i){ r.rank = i && rows[i - 1].ms === r.ms ? rows[i - 1].rank : i + 1; });
    return rows;
  }
  function klassRows(list, mySeat){ return ranked(list.map(function(x){ return {label:x.s + ' 號', ms:x.ms, me:x.s === mySeat}; })); }
  function schoolRows(list, myCk){
    var seen = {}, out = [];
    list.sort(function(a, b){ return a.ms - b.ms; }).forEach(function(x){
      if(seen[x.ck] || !/^\d+-\d+$/.test(x.ck)) return;
      seen[x.ck] = 1;
      var p = x.ck.split('-');
      out.push({label:p[0] + ' 年 ' + p[1] + ' 班', ms:x.ms, me:x.ck === myCk});
    });
    return ranked(out);
  }
  C.board = function(key, scope){
    var s = KQ._rawSession();
    if(!s || s.guest) return Promise.resolve([]);
    var ck = s.g + '-' + s.c;
    if(s.local){
      var list = [];
      KQ._allProg().forEach(function(p){
        var b = p.prog.best[key];
        if(b && b.ms) list.push({ck:p.g + '-' + p.c, s:p.s, ms:b.ms});
      });
      return Promise.resolve(scope === 'class' ? klassRows(list.filter(function(x){ return x.ck === ck; }), s.s) : schoolRows(list, ck));
    }
    return mine().then(function(m){
      if(!m) return [];
      var col = m.f.db.collection(scope === 'class' ? 'kqClass' : 'kqSchool').doc(key).collection('times');
      var q = scope === 'class' ? col.where('ck', '==', ck) : col.orderBy('ms').limit(100);
      return timeout(q.get({source:'server'}), 8000).then(function(snap){
        var list = []; snap.forEach(function(d){ list.push(d.data()); });
        return scope === 'class' ? klassRows(list, s.s) : schoolRows(list, ck);
      });
    });
  };

  /* ---------- 開頁 ---------- */
  var start = Promise.resolve(), s0 = KQ._rawSession();
  if(s0 && !s0.guest){
    if(s0.local){ C.state = 'local'; KQ._award(); KQ._save(); }
    else start = C.load();
  }
  // 上一位因閒置被登出：雲端的登入也一起登出
  if(!KQ._rawSession() && KQ.idleNote() && !C.noCloud) student().then(function(f){ if(!KQ._rawSession()) return f.auth.signOut(); }).catch(function(){});
  Promise.race([start, new Promise(function(r){ setTimeout(r, 4000); })]).then(KQ._ready, KQ._ready);
})();
