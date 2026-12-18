/* ═══════════════════════════════════════════════════════════════════════════
 * lxps_vergate.js — 「版本關卡」(主遊戲、小遊戲、秘林迷宮共用)
 *   老師 2026-12-13/14:
 *     「確保所有玩家都看得到、主動點擊並更新到最新版。」
 *     「強制更新視窗出現在遊戲首頁,如果學生沒按更新並確實更新到最新版,就無法進入任何遊戲,這樣才安全。」
 *     「網路不穩寧可不能玩,也不要玩到舊快取、污染的存檔。」
 *     「要如何確認這種情況絕對不是我們程式的錯,只能是學生使用的裝置和網路的問題。」
 *   做法:
 *     ・每次回到首頁、每次按遊戲入口、每 60 秒(不在戰鬥/答題時)向伺服器查一次版本(不吃快取)。
 *     ・沒有「確認是最新版」就不放行:入口進不去(LXVG.guard)、雲端存檔不寫(LXVG.blocksSave)。
 *     ・每一次被擋都分類原因、畫面顯示代碼、記一筆到本機佇列,連得上時補送雲端:
 *         A 裝置離線(瀏覽器回報沒網路)
 *         B 有網路但連不到我們的網站(查版本和對照小檔兩個都失敗)
 *         C 連得到但版本檔不對(抓不到版本檔但對照檔抓得到、格式壞、缺欄位)……我們或部署的錯
 *         D 版本確實比較舊,等學生按更新(正常)
 *         E 按了更新、重新載入後仍是舊版(快取或背景程式沒換掉)
 *           ・細節 reload-swallowed = 按了更新但這一頁一直沒有換頁。12-14 Safari 案例後改成兩段:
 *             第一段照各頁自己的更新流程(存檔、清程式快取);12 秒還沒換頁 ⇒ 第二段由這支檔案直接帶新網址換頁
 *             (不等任何東西);再 12 秒仍在原頁才記 E,細節會帶「卡在哪一步」「第二段做了什麼」。
 *         F 檢查程式自己出錯(例外)……一定是我們的錯
 *         G 本機比伺服器新(推送途中版本檔還沒上去)……不擋,只記錄
 *         S 這台裝置的本機儲存寫不進去或快滿了……不擋,畫面上方跳提示、記錄並回報(12-14)
 *     ・戰鬥/答題中(cfg.busy)不跳視窗,等回到首頁再擋。
 *     ・GM 可以「緊急略過 30 分鐘」;GM 可以用雲端開關整個關掉(cfg.cloudSwitch 讀得到 off:true 才生效)。
 *   每一頁先設定 LXVG.init({...}) 才會啟動;沒呼叫 init 這支檔案什麼都不做。
 * ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if(window.LXVG && window.LXVG._v) return;
  var FRESH_MS = 3 * 60 * 1000;        /* 入口:最近 3 分鐘內確認過是最新 ⇒ 直接放行;超過 ⇒ 當場再查一次 */
  var SAVE_OK_MS = 15 * 60 * 1000;     /* 存檔:最近 15 分鐘內確認過是最新、而且沒查到新版 ⇒ 可以寫雲端 */
  var POLL_MS = 60 * 1000;             /* 背景每 60 秒查一次(分頁看得到、不在戰鬥時) */
  var RETRY_MS = 10 * 1000;            /* 被擋(A/B/C/F)時每 10 秒自動重查 */
  var FETCH_MS = 7000;
  var BYPASS_MS = 30 * 60 * 1000;
  var LOG_MAX = 60;
  var cfg = null;
  var S = { code: '', okAt: 0, local: '', server: '', sig: '', checking: null, lastAt: 0, ms: 0, why: '', detail: '', off: false, offAt: 0, shownCode: '', retryT: null, pollT: null, pend: null, nFail: 0 };

  function now(){ return Date.now(); }
  /* ★ 12-14 主畫面 App:有的 iPad 本機儲存寫不進去(滿了或被系統擋)。以前寫失敗就當沒事 ⇒
     「按過更新」的記號、被擋紀錄都不見:永遠停在代碼 D、不會升級成徹底清、老師也收不到回報。
     ⇒ 寫失敗改記在記憶體(這一頁還用得到),並記下 LS_BAD,回報時帶「本機儲存寫不進去」。 */
  var MEM = {}, LS_BAD = 0;
  function lsGet(k){ if(Object.prototype.hasOwnProperty.call(MEM, k)) return MEM[k]; try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); if(localStorage.getItem(k) !== v) throw new Error('readback'); delete MEM[k]; return true; }catch(e){ MEM[k] = v; LS_BAD++; return false; } }
  function lsDel(k){ delete MEM[k]; try{ localStorage.removeItem(k); }catch(e){} }
  function jget(k, d){ try{ var v = JSON.parse(lsGet(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
  function call(fn, d){ try{ return (typeof fn === 'function') ? fn() : d; }catch(e){ return d; } }
  function kind(){ return (cfg && cfg.kind) || 'x'; }

  /* ── 裝置代號(隨機 6 碼,不含個資)與裝置類型 ── */
  function devId(){
    var d = lsGet('lxvg_dev');
    if(!d || !/^[a-z0-9]{6}$/.test(d)){ d = ''; for(var i = 0; i < 6; i++) d += 'abcdefghjkmnpqrstuvwxyz23456789'.charAt(Math.floor(Math.random() * 31)); lsSet('lxvg_dev', d); }
    return d;
  }
  function devType(){
    var u = '', t = 'PC', b = '其他';
    try{ u = navigator.userAgent || ''; }catch(e){}
    var touch = 0; try{ touch = navigator.maxTouchPoints | 0; }catch(e){}
    if(/iPad/.test(u) || (/Macintosh/.test(u) && touch > 1)) t = 'iPad';
    else if(/iPhone|iPod/.test(u)) t = 'iPhone';
    else if(/Android/.test(u)) t = /Mobile/.test(u) ? 'Android手機' : 'Android平板';
    else if(/CrOS/.test(u)) t = 'Chromebook';
    else if(/Windows/.test(u)) t = 'Windows';
    else if(/Macintosh/.test(u)) t = 'Mac';
    if(/Edg\//.test(u)) b = 'Edge'; else if(/CriOS|Chrome\//.test(u)) b = 'Chrome'; else if(/FxiOS|Firefox\//.test(u)) b = 'Firefox'; else if(/Safari\//.test(u)) b = 'Safari';
    var pwa = false; try{ pwa = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }catch(e){}
    return t + ' ' + b + (pwa ? ' 主畫面App' : '');
  }

  /* ── 本機佇列:每次被擋記一筆(同原因 60 秒內只加次數) ── */
  function logRow(code, extra){
    try{
      var q = jget('lxvg_log', []); if(!Array.isArray(q)) q = [];
      var last = q[q.length - 1], t = now();
      if(last && last.c === code && last.k === kind() && (t - last.t) < 60000 && !extra){ last.n = (last.n | 0) + 1; last.t2 = t; }
      else {
        var row = { t: t, k: kind(), c: code, l: String(S.local || '').slice(0, 24), s: String(S.server || '').slice(0, 24), ms: S.ms | 0, d: devId(), ua: devType(), n: 1 };
        if(S.detail) row.x = String(S.detail).slice(0, 120);
        if(cfg && !call(cfg.loggedIn, false)) row.g = 1;   /* g=1:這一筆發生時沒有登入(先存在這台,之後有人登入才補送) */
        if(LS_BAD) row.ls = 0;   /* 0 = 這台的本機儲存寫不進去 */
        if(extra) row.e = String(extra).slice(0, 40);
        q.push(row);
        if(code === 'C' || code === 'E' || code === 'F'){ try{ if(cfg && typeof cfg.alert === 'function') cfg.alert(code, row); }catch(_){} }
      }
      /* ★ 12-14 沒登入時不能上傳,紀錄要在這台留到有人登入:滿了先丟「正常」的(D 等按更新、G、OK),失敗紀錄(A/B/C/E/F/H/S)留到最後 */
      while(q.length > LOG_MAX){
        var di = -1; for(var qi = 0; qi < q.length - 1; qi++){ if(/^(D|G|OK)$/.test(q[qi].c)){ di = qi; break; } }
        q.splice(di < 0 ? 0 : di, 1);
      }
      lsSet('lxvg_log', JSON.stringify(q));
    }catch(e){}
  }
  var flushing = false;
  function flush(force){
    try{
      if(flushing || !cfg || typeof cfg.report !== 'function') return;
      var q = jget('lxvg_log', []); if(!Array.isArray(q) || !q.length) return;
      var worth = false; for(var i = 0; i < q.length; i++){ if(/^[ABCEFHS]$/.test(q[i].c)){ worth = true; break; } }
      if(!worth && !force){ if(q.length > 20) lsSet('lxvg_log', JSON.stringify(q.slice(-20))); return; }   /* 只有 D(等按更新)/G/OK 這種正常紀錄 ⇒ 不上傳,免得洗版 */
      if(!force && (now() - (+lsGet('lxvg_flush_at') || 0)) < 5 * 60 * 1000) return;   /* 最多 5 分鐘補送一次 */
      flushing = true;
      var n = q.length, gN = 0; for(var gi = 0; gi < q.length; gi++){ if(q[gi].g) gN++; }
      Promise.resolve(cfg.report(q.slice(), { dev: devId(), ua: devType(), kind: kind(), guestN: gN })).then(function(ok){
        flushing = false;
        if(ok === true){ lsSet('lxvg_flush_at', String(now())); var q2 = jget('lxvg_log', []); lsSet('lxvg_log', JSON.stringify(Array.isArray(q2) ? q2.slice(n) : [])); }
      }, function(){ flushing = false; });
    }catch(e){ flushing = false; }
  }

  /* ── 抓檔(不吃快取、有逾時) ── */
  function fetchText(url){
    return new Promise(function(res){
      var done = false, t0 = now();
      var fin = function(o){ if(done) return; done = true; clearTimeout(tm); o.ms = now() - t0; res(o); };
      var tm = setTimeout(function(){ fin({ ok: false, why: 'timeout' }); }, FETCH_MS);
      try{
        fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + '_vg=' + now(), { cache: 'no-store' }).then(function(r){
          if(!r || !r.ok) return fin({ ok: false, why: 'http' + (r ? r.status : '') });
          return r.text().then(function(t){ fin({ ok: true, text: t }); });
        })['catch'](function(e){ fin({ ok: false, why: 'net' }); });
      }catch(e){ fin({ ok: false, why: 'throw' }); }
    });
  }

  /* ── 版號比較:v5.792.0 這種格式;看不懂回 null ── */
  function verParts(v){ var m = String(v == null ? '' : v).match(/(\d+)\.(\d+)(?:\.(\d+))?/); return m ? [+m[1], +m[2], +(m[3] || 0)] : null; }
  function verCmp(a, b){ var x = verParts(a), y = verParts(b); if(!x || !y) return null; for(var i = 0; i < 3; i++){ if(x[i] !== y[i]) return x[i] > y[i] ? 1 : -1; } return 0; }

  /* ── ★ 12-14 本機儲存健康檢查(老師「平板本機空間滿／寫入失敗時明確提示」)──
     開頁時試寫一筆再讀回來;另外問瀏覽器已用空間(問得到才算)。有問題 ⇒ 代碼 S:
     不擋遊戲(登入後進度照樣存雲端),但畫面上方跳提示請學生先登入並告訴老師,同時記一筆紀錄回報。
     只看能不能寫,不讀也不動裡面的存檔或作品。 */
  var ST = { bad: '', closedAt: 0, done: false };
  function storageProbe(){
    if(ST.done) return; ST.done = true;
    var why = '';
    try{ var k = 'lxvg_probe', v = 'p' + now(); localStorage.setItem(k, v); if(localStorage.getItem(k) !== v) why = 'ls-readback'; localStorage.removeItem(k); }
    catch(e){ why = 'ls-write:' + String((e && e.name) || 'err').slice(0, 24); }
    var fin = function(extra){
      if(extra) why = why ? (why + ' ' + extra) : extra;
      if(!why) return;
      ST.bad = why; if(/^ls-/.test(why)) LS_BAD++;
      logRow('S', why);
      try{ console.warn('[版本關卡] 這台裝置的本機儲存有問題:' + why); }catch(_){}
    };
    try{
      if(navigator.storage && typeof navigator.storage.estimate === 'function'){
        var tm = setTimeout(function(){ tm = null; fin(''); }, 3000);
        navigator.storage.estimate().then(function(e){
          if(!tm) return; clearTimeout(tm);
          var q = +(e && e.quota) || 0, us = +(e && e.usage) || 0;
          fin((q > 0 && us / q >= 0.95) ? ('quota:' + Math.round(us / q * 100) + '%') : '');
        }, function(){ if(tm){ clearTimeout(tm); fin(''); } });
        return;
      }
    }catch(e){}
    fin('');
  }
  function storageMsg(){
    return /^ls-/.test(ST.bad)
      ? '這台平板的儲存空間滿了(或存不進去),進度和作品可能存不到這台。<br>請先登入帳號(登入後會存到雲端),並告訴老師這台平板需要清出空間。'
      : '這台平板的儲存空間快滿了。<br>請先登入帳號(登入後會存到雲端),並告訴老師這台平板需要清出空間。';
  }
  function storageBanner(){
    try{
      var b = el('lxvg-st');
      if(!ST.bad || !document.body || (ST.closedAt && (now() - ST.closedAt) < 10 * 60 * 1000) || (cfg && call(cfg.busy, false))){ if(b) b.style.display = 'none'; return; }
      if(!b){
        b = document.createElement('div'); b.id = 'lxvg-st'; b.setAttribute('role', 'alert');
        b.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:2147483000;box-sizing:border-box;width:min(680px,94vw);background:#3a1010;border:3px solid #ff8a5c;border-radius:14px;padding:10px 14px;color:#fff;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;font-size:clamp(15px,2.4vmin,20px);line-height:1.5;box-shadow:0 6px 24px rgba(0,0,0,0.5);display:flex;gap:10px;align-items:center;';
        b.innerHTML = '<div style="font-size:1.6em;line-height:1;">⚠️</div><div id="lxvg-st-t" style="flex:1;text-align:left;"></div><button id="lxvg-st-x" type="button" style="flex:none;padding:8px 14px;font-size:1em;font-weight:800;background:#ffcc44;border:none;color:#1a1400;border-radius:10px;cursor:pointer;font-family:inherit;">知道了</button>';
        document.body.appendChild(b);
        el('lxvg-st-x').addEventListener('click', function(e){ try{ e.stopPropagation(); }catch(_){} ST.closedAt = now(); b.style.display = 'none'; }, false);
      }
      el('lxvg-st-t').innerHTML = storageMsg() + '<div style="font-size:0.8em;color:#ffd9c2;margin-top:2px;">代碼 S・' + ST.bad + '・裝置 ' + devId() + '</div>';
      b.style.display = 'flex';
    }catch(e){}
  }

  /* ── GM 略過與雲端緊急開關 ── */
  function bypassed(){ try{ return (+sessionStorage.getItem('lxvg_bypass') || 0) > now(); }catch(e){ return false; } }
  function gateOff(){
    if(S.off) return true;
    var c = jget('lxvg_off', null);   /* 同網站別頁(主遊戲)最近 6 小時內從雲端讀到的開關 */
    return !!(c && c.off === true && c.at && (now() - c.at) < 6 * 3600 * 1000);
  }
  function readSwitch(){
    try{
      if(!cfg || typeof cfg.cloudSwitch !== 'function') return;
      if(now() - S.offAt < 5 * 60 * 1000) return;
      S.offAt = now();
      Promise.resolve(cfg.cloudSwitch()).then(function(r){
        if(!r || typeof r !== 'object') return;                       /* 讀不到 ⇒ 不動(照老師原則繼續擋) */
        var was = S.off; S.off = (r.off === true);
        lsSet('lxvg_off', JSON.stringify({ off: S.off, at: now() }));
        if(S.off && !was){ hide(); try{ console.warn('[版本關卡] GM 已用雲端緊急開關關閉強制更新'); }catch(_){} }
        if(!S.off && was) check('switch-on');
      }, function(){});
    }catch(e){}
  }

  /* ── 查版本並分類 ── */
  function setCode(code, detail){
    S.code = code; S.detail = detail || ''; S.lastAt = now();
    if(code === 'OK' || code === 'G'){ S.okAt = now(); S.nFail = 0; }
    else S.nFail++;
    try{ if(cfg && typeof cfg.onState === 'function') cfg.onState(state()); }catch(e){}
  }
  /* ★ v5.837.0 遊玩中照常查版本(不再 15 分鐘內略過不查):查到新版照樣記成 D ⇒ 舊程式的存檔閘門照舊擋住;
     只有「跳更新視窗/換頁」延到玩完(見 holdUpdate) */
  function check(why){
    if(!cfg) return Promise.resolve(state());
    if(S.checking) return S.checking;
    S.why = why || '';
    var t0 = now(), fin = false;
    var pr = new Promise(function(res){
      var done = function(code, detail){
        if(fin) return;
        S.ms = now() - t0;
        var prev = S.code;
        if(code === 'B' && again) detail = String(detail || '') + ' after-2s';   /* 從背景回來、隔 2 秒再查仍然失敗 */
        setCode(code, detail);
        fin = true; S.checking = null;
        try{ afterCheck(prev); }catch(e){}
        res(state());
      };
      try{
        var online = true; try{ online = navigator.onLine !== false; }catch(e){}
        if(!online){ S.server = ''; return done('A', 'navigator.onLine=false'); }
        S.local = String(call(cfg.localVer, '') || '');
        /* ★ 12-14(老師裁定)主畫面 App 從背景叫回來的那一刻,網路常常還沒接上,第一次查一定失敗 ⇒ 一閃而過的「連不到伺服器」。
           從背景回來(visible / bfcache / online)觸發的檢查:第一次連不上先等 2 秒再查一次,仍然失敗才算 B。
           等的這 2 秒不放行任何東西(狀態維持原樣,入口照樣要等檢查結果)。 */
        var resume = /^(visible|bfcache|online|wake)$/.test(String(why || '')), again = false;
        var onVer = function(r, second){
          if(!r.ok && resume && !again && /^(timeout|net)/.test(String(r.why))){
            again = true;
            return new Promise(function(rs){ setTimeout(rs, 2000); }).then(function(){ return fetchText(cfg.verUrl); }).then(function(r2){ return onVer(r2, second); });
          }
          if(!r.ok){
            /* 對照:同網站另一個小檔。兩個都失敗才算 B;對照抓得到 ⇒ 是版本檔自己有問題(C) */
            if(!cfg.probeUrl){ S.server = ''; return done('B', 'ver:' + r.why); }
            return fetchText(cfg.probeUrl).then(function(p){
              S.server = '';
              var on2 = true; try{ on2 = navigator.onLine !== false; }catch(e){}
              if(!on2) return done('A', 'offline-during-check');
              if(p.ok){
                /* 版本檔只是逾時/斷線、同站對照檔卻抓得到 ⇒ 多半是網路慢或剛好卡一下:先再抓一次;
                   還是不行算 B(連線問題)。只有「抓得到但狀態碼/內容不對」才算 C(我們或部署的問題)。 */
                if(/^(timeout|net)/.test(String(r.why))){
                  if(!second) return fetchText(cfg.verUrl).then(function(r2){ return onVer(r2, true); });
                  return done('B', 'ver:' + r.why + ' probe:ok slow');
                }
                return done('C', 'ver:' + r.why + ' probe:ok');
              }
              return done('B', 'ver:' + r.why + ' probe:' + p.why);
            });
          }
          var c;
          try{ c = cfg.compare(r.text); }
          catch(e){ S.server = ''; return done('F', 'compare:' + String((e && e.message) || e).slice(0, 50)); }
          if(!c || typeof c !== 'object' || !c.state){ S.server = ''; return done('C', 'bad-format'); }
          S.server = String(c.server || ''); S.sig = String(c.sig || c.server || '');
          if(c.local) S.local = String(c.local);
          if(c.state === 'bad') return done('C', c.detail || 'bad-content');
          if(c.state === 'ahead') return done('G', c.detail || 'local-ahead');
          if(c.state === 'old'){
            /* 剛按過更新、載入後還是舊的 ⇒ E */
            var u = updRec();
            if(u && u.t && (now() - u.t) < 10 * 60 * 1000 && u.pageT !== PAGE_T) return done('E', (c.detail || '') + ' tried:' + (u.n | 0) + (u.url ? ' urlmark' : '') + (u.st ? ' st:' + u.st : '') + (u.nav ? ' nav:' + u.nav : ''));
            return done('D', c.detail || '');
          }
          if(c.state === 'ok'){
            var u2 = updRec();
            if(u2){ lsDel('lxvg_upd_' + kind()); setUrlMark(0); logRow('OK', 'updated'); }
            return done('OK', '');
          }
          return done('C', 'unknown-state');
        };
        fetchText(cfg.verUrl).then(function(r){ return onVer(r, false); })['catch'](function(e){ S.server = ''; done('F', 'check:' + String((e && e.message) || e).slice(0, 50)); });
      }catch(e){ S.server = ''; done('F', 'outer:' + String((e && e.message) || e).slice(0, 50)); }
    });
    S.checking = fin ? null : pr;   /* 離線時是當場就有結果:不可以把「已經結束的檢查」留著,否則之後永遠不會再查 */
    return pr;
  }
  /* ★ 12-14「按過更新」的記號除了本機儲存,網址上也帶一份(_vgn=第幾次.時間):
     儲存寫不進去的裝置,重新載入後一樣認得出「剛按過更新還是舊版」(代碼 E),第 2 次起也照樣走徹底清。10 分鐘內有效。 */
  function urlMark(){
    try{
      var m = String(location.search || '').match(/[?&]_vgn=(\d+)\.(\d+)/);
      if(!m) return null;
      var t = +m[2];
      if(!(t > 0) || (now() - t) > 10 * 60 * 1000 || t > now() + 60000) return null;
      return { t: t, n: +m[1] | 0, pageT: 0, url: 1 };
    }catch(e){ return null; }
  }
  function setUrlMark(n){
    try{ var u = new URL(location.href); if(n) u.searchParams.set('_vgn', n + '.' + now()); else u.searchParams['delete']('_vgn'); history.replaceState(history.state, '', u.toString()); }catch(e){}
  }
  function updRec(){
    var u = jget('lxvg_upd_' + kind(), null), m = urlMark();
    if(u && u.t) return (m && m.n > (u.n | 0)) ? m : u;
    return m;
  }
  var PAGE_T = now();   /* 這一頁載入的時間:分辨「按過更新之後重新載入的新頁」和「同一頁還沒重整」 */

  function passNow(){ return !!cfg && (S.code === 'OK' || S.code === 'G') && (now() - S.okAt) < FRESH_MS; }
  function allowed(){ return !cfg || gateOff() || bypassed(); }
  function pass(){ return allowed() || passNow(); }
  function blocked(){ return !allowed() && S.code !== '' && S.code !== 'OK' && S.code !== 'G'; }

  // 同時保護主遊戲內嵌迷宮和獨立試玩入口。隱藏提示不等於放行版本檢查。
  function playing(){
    if(mzPrep && now() - mzPrep < 45000) return false;   /* ★ v5.844.0 迷宮已按頂部「立即更新」存好檔 ⇒ 這 45 秒內照常更新換頁 */
    if(typeof window._lxpsPlayingForUpdate==='function' && window._lxpsPlayingForUpdate())return true;
    return kind()==='muzhaT' && !!(document.querySelector('#game.on') || window.__mzTea?.isOpen?.() || window.__mzT?.state?.()?.team);
  }
  /* ★ v5.837.0 主遊戲內嵌迷宮:「遊玩中」只因為迷宮開著時,查到新版就先請迷宮存檔回茶館(_mzBeforeReload,不跳提示),
     存好後主遊戲把迷宮當成「可以更新」⇒ 照常跳更新並換頁;迷宮回報還不能存(戰鬥中、連線中…)⇒ 照舊延後,10 秒後再試;
     只對代碼 D 自動做(代碼 E = 剛更新過還是舊版,不自動重來,免得一直重載) */
  var mzTryAt = 0, mzRun = false;
  function mazeOnly(){ try{ return typeof window._lxpsMazeOnlyPlaying === 'function' && !!window._lxpsMazeOnlyPlaying(); }catch(e){ return false; } }
  /* ★ v5.844.0 老師 12-18「幻境中也要接收更新通知在頂部(同主遊戲)，除了在戰鬥中的玩家以外，非戰鬥、待在茶館都可以按了更新後立即儲存進度並重新整理遊戲，會維持玩家原地狀態」
     迷宮開著(主遊戲內嵌 mz-frame，或獨立試玩頁)查到新版(代碼 D/E) ⇒ 不再背景自動存檔換頁，改在畫面頂部亮一條通知＋「立即更新」：
     按了 ⇒ 迷宮先存檔(探險中＝存到原地、茶館＝回茶館) ⇒ 照常走更新換頁；回來時自動接回原地。戰鬥中、知識戰、BOSS、連線中存不了 ⇒ 通知條上說原因，打完再按。 */
  var mzPrep = 0, mzBusy = false;
  function mzHost(){
    try{
      if(document.getElementById('mz-frame') && typeof window._mzBeforeReload === 'function') return (typeof window._lxpsPlayingNotMaze === 'function' && window._lxpsPlayingNotMaze()) ? '' : 'emb';   /* 主遊戲那邊也在戰鬥 ⇒ 不亮 */
      if(kind() === 'muzhaT' && typeof window.__mzPrepareUpdate === 'function' && playing()) return 'solo';
    }catch(e){}
    return '';
  }
  function mzBar(on, msg){
    try{
      var b = el('lxvg-mz');
      if(!on){ if(b) b.style.display = 'none'; return; }
      if(!document.body) return;
      if(!b){
        b = document.createElement('div'); b.id = 'lxvg-mz'; b.setAttribute('role', 'status');
        b.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:2147483000;box-sizing:border-box;width:min(640px,94vw);background:linear-gradient(135deg,#123c78f2,#0a2850f2);border:2px solid #7fc4ff;border-radius:14px;padding:8px 12px;color:#fff;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;font-size:clamp(13px,2.2vmin,17px);font-weight:700;display:flex;align-items:center;gap:10px;box-shadow:0 6px 20px #0009';
        b.innerHTML = '<div style="font-size:1.5em;line-height:1">🆕</div><div style="flex:1;text-align:left;line-height:1.35"><div>遊戲有新版本</div><div id="lxvg-mz-t" style="font-size:.82em;color:#cfe6ff;font-weight:600"></div></div><button id="lxvg-mz-go" type="button" style="flex:none;padding:8px 14px;font-size:1em;font-weight:900;background:#ffcc44;border:none;color:#1a1400;border-radius:10px;cursor:pointer;font-family:inherit">立即更新</button>';
        document.body.appendChild(b);
        el('lxvg-mz-go').addEventListener('click', function(e){ try{ e.stopPropagation(); }catch(_){} mzGo(); }, false);
      }
      el('lxvg-mz-t').textContent = msg || '按「立即更新」會先存好進度，更新後回到原來的地方（戰鬥中不能更新）';
      if(!mzBusy){ el('lxvg-mz-go').disabled = false; el('lxvg-mz-go').textContent = '立即更新'; }
      b.style.display = 'flex';
    }catch(e){}
  }
  function mzGo(){
    var h = mzHost(); if(!h || mzBusy) return;
    mzBusy = true; var btn = el('lxvg-mz-go'); btn.disabled = true; btn.textContent = '存檔中…';
    var fail = function(t){ mzBusy = false; mzBar(true, '⚠ ' + (t || '現在不能存檔') + '　（等一下再按一次）'); };
    var frame = document.getElementById('mz-frame');
    Promise.resolve(h === 'emb' ? window._mzBeforeReload(true) : window.__mzPrepareUpdate()).then(function(ok){
      if(!ok){
        var t = ''; try{ t = h === 'emb' ? (frame && frame.contentWindow && frame.contentWindow.__mzPrepareUpdateError) : window.__mzPrepareUpdateError; }catch(_){}
        fail(t); return;
      }
      if(h === 'solo'){
        try{ var u = new URL(location.href); if(window.__mzUpdateTeaAt) u.searchParams.set('resumeUpdate', window.__mzUpdateTeaAt); else u.searchParams['delete']('resumeUpdate'); history.replaceState(history.state, '', u.toString()); }catch(_){}
      }
      mzPrep = now(); mzBusy = false; mzBar(false); logRow(S.code, 'maze-bar-update');
      show(); if(el('lxvg-main') && !S.updating) onMain(null, true);
    }, function(err){ fail(err && err.message); });
  }
  function mazeUpdate(){
    if(!cfg || allowed() || (S.code !== 'D' && S.code !== 'E') || !mzHost()){ if(!mzBusy) mzBar(false); return false; }
    if(!mzBusy) mzBar(true);
    return true;
  }
  var playWatch;
  function holdUpdate(){
    if(!playing())return false;
    mazeUpdate();
    if(S.updating){S.updRun=(S.updRun|0)+1;S.updating=0}
    hide();
    if(blocked())startRetry();
    return true;
  }
  function watchPlay(){
    if(playWatch)return;
    playWatch=setInterval(function(){
      if(!S.shownCode || holdUpdate()){clearInterval(playWatch);playWatch=null}
    },250);
  }
  function afterCheck(prev){
    readSwitch();
    if(allowed()){ hide(); return; }
    var c = S.code;
    if(c === 'OK' || c === 'G'){
      mzBar(false);
      if(c === 'G' && prev !== 'G') logRow('G');
      if(S.killWant && call(cfg.loggedIn, false)) killStale();
      hide(); stopRetry();
      var p = S.pend; S.pend = null;
      if(p){ try{ p(); }catch(e){} }
      flush(false);
      return;
    }
    if(prev !== c || !S.loggedThis){ logRow(c); S.loggedThis = true; }
    else logRow(c);
    flush(false);   /* ★ 12-14 被擋住時也試著補送(以前只有通過檢查才送 ⇒ 一直卡住的裝置永遠不會自動回報);沒登入時 cfg.report 回 false,紀錄原封不動留著 */
    /* ★ v5.837.0 遊玩中(例如召喚畫面)按的動作沒通過版本確認 ⇒ 這次不執行(不留到之後突然執行),畫面上說一聲 */
    if(S.pend && playing()){
      S.pend = null;
      try{ if(typeof window._showInGameToast === 'function') window._showInGameToast((c === 'D' || c === 'E') ? '這次操作尚未執行，請回首頁更新後再試。' : '版本確認沒有通過，這次操作尚未執行，請稍後再試。', '#ffdc78', 2800); }catch(e){}
    }
    if(mazeUpdate()){ startRetry(); return; }   /* ★ v5.837.0 只因內嵌迷宮而忙:先存迷宮再更新 */
    if(call(cfg.busy, false) && !S.pend){ startRetry(); return; }   /* 戰鬥/答題中:不跳,等回首頁(背景繼續查) */
    if(holdUpdate())return;
    show();
    if(c !== 'D' && c !== 'E') startRetry(); else stopRetry();
  }
  function startRetry(){
    if(S.retryT) return;
    S.retryT = setInterval(function(){
      if(allowed()){ stopRetry(); hide(); return; }
      if(S.code === 'OK' || S.code === 'G'){ stopRetry(); return; }
      if(S.code === 'D' || S.code === 'E'){ if(mazeUpdate()) return; if(!call(cfg.busy, false)) show(); return; }   /* ★ v5.837.0 內嵌迷宮:每 10 秒再試存檔回茶館 */
      check('auto-retry');
    }, RETRY_MS);
  }
  function stopRetry(){ if(S.retryT){ clearInterval(S.retryT); S.retryT = null; } }

  /* ── 入口檢查:回傳 true = 擋下(呼叫端就不要進去) ── */
  function guard(where, proceed){
    if(pass()) return false;   /* ★ v5.837.0 召喚不再有 15 分鐘通行:和其他入口一樣,3 分鐘內確認過才放行,否則當場再查(查好自動接著召喚) */
    if(playing() && (S.code==='D'||S.code==='E')){
      if(typeof window._showInGameToast==='function')window._showInGameToast('這次操作尚未執行，請回首頁更新後再試。','#ffdc78',2800);
      startRetry();return true;
    }
    S.pend = (typeof proceed === 'function') ? proceed : null;
    if(S.code === 'D' || S.code === 'E'){ S.pend = null; show(); return true; }
    showChecking();
    check('entry:' + (where || ''));
    return true;
  }
  /* ── 存檔閘門:true = 這一頁現在不可以寫雲端 ── */
  function blocksSave(){
    if(allowed()) return false;
    if(S.updating && (now() - S.updating) < 20000) return false;      /* 按下更新後存的那一次 */
    if(S.code === 'D' || S.code === 'E' || S.code === 'C' || S.code === 'F') return !(S.shownAt && S.code === 'D' && (now() - S.shownAt) < 8000);
    if(!S.okAt) return true;                                           /* 從來沒確認過是最新 */
    return (now() - S.okAt) > SAVE_OK_MS;                              /* A/B:確認過最新、15 分鐘內 ⇒ 還可以存 */
  }

  /* ── 畫面 ── */
  var TXT = {
    A: ['📶', '連不到伺服器', '這台裝置現在沒有網路。<br>請檢查 Wi-Fi 或網路後按「重試」。'],
    B: ['📶', '連不到伺服器', '有網路,但是連不到遊戲網站。<br>請檢查網路後按「重試」。'],
    C: ['🛠️', '版本檢查沒有通過', '遊戲的版本資料讀不出來,這不是你的錯。<br>已經自動通知老師,請等一下再按「重試」。'],
    F: ['🛠️', '版本檢查沒有通過', '檢查程式出了問題,這不是你的錯。<br>已經自動通知老師,請等一下再按「重試」。'],
    D: ['🆕', '遊戲有新版本', '請按下面的按鈕更新,更新後才能繼續玩。'],
    E: ['🔁', '還沒有更新成功', '剛剛按了更新,但這台裝置拿到的還是舊版。<br><span style="display:inline-block;text-align:left;margin-top:4px;">① 按「再試一次」<br>② 還是不行:把這個分頁(或 App)整個關掉,再重新打開遊戲<br>③ 還是不行:按「回報給老師」,先玩別的等老師處理</span>']
  };
  function el(id){ return document.getElementById(id); }
  function fmtT(t){ var d = new Date(t || now()); var p = function(n){ return (n < 10 ? '0' : '') + n; }; return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function ensureBox(){
    var o = el('lxvg-ov');
    if(o) return o;
    o = document.createElement('div'); o.id = 'lxvg-ov';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483646;background:rgba(4,10,22,0.95);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;overflow:auto;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;-webkit-text-size-adjust:100%;';
    o.innerHTML = '<div id="lxvg-card" style="box-sizing:border-box;background:linear-gradient(160deg,#10143a,#080c20);border:3px solid #ffcc44;border-radius:20px;padding:clamp(12px,3vmin,30px) clamp(14px,4vmin,40px);width:min(600px,96vw);max-height:96vh;overflow:auto;text-align:center;color:#fff;box-shadow:0 0 50px rgba(255,200,80,0.35);">'
      + '<div id="lxvg-ico" style="font-size:clamp(34px,8vmin,64px);line-height:1;"></div>'
      + '<div id="lxvg-ttl" style="font-size:clamp(22px,4.6vmin,36px);font-weight:900;color:#ffcc44;margin-top:6px;line-height:1.25;"></div>'
      + '<div id="lxvg-msg" style="font-size:clamp(16px,2.9vmin,23px);line-height:1.55;margin-top:8px;color:#e8ecff;"></div>'
      + '<div id="lxvg-why" style="font-size:clamp(14px,2.3vmin,18px);line-height:1.45;margin-top:8px;color:#ffe9a8;font-weight:700;">為了保護你的存檔,連上網路並更新到最新版才能玩。</div>'
      + '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">'
      + '<button id="lxvg-main" type="button" style="padding:clamp(10px,2.2vmin,18px) clamp(22px,5vmin,48px);font-size:clamp(20px,3.8vmin,30px);font-weight:900;background:linear-gradient(135deg,#ffcc44,#ff9944);border:none;color:#1a1400;border-radius:14px;cursor:pointer;font-family:inherit;min-width:min(260px,70vw);"></button>'
      + '<button id="lxvg-rep" type="button" style="display:none;padding:clamp(10px,2.2vmin,18px) clamp(16px,3vmin,28px);font-size:clamp(16px,2.8vmin,22px);font-weight:800;background:#1d2a55;border:2px solid #7f95d8;color:#e8ecff;border-radius:14px;cursor:pointer;font-family:inherit;">📨 回報給老師</button>'
      + '</div>'
      + '<div id="lxvg-auto" style="font-size:clamp(13px,2.1vmin,17px);color:#9fb0d8;margin-top:8px;min-height:1.3em;"></div>'
      + '<button id="lxvg-gm" type="button" style="display:none;margin-top:6px;padding:6px 14px;font-size:clamp(13px,2vmin,16px);font-weight:700;background:transparent;border:1px dashed #8a93b8;color:#b8c2e6;border-radius:10px;cursor:pointer;font-family:inherit;">🔧 GM 緊急略過(30 分鐘)</button>'
      + '<div id="lxvg-code" style="font-size:clamp(12px,1.9vmin,15px);color:#8f9cc4;margin-top:8px;line-height:1.4;word-break:break-all;"></div>'
      + '</div>';
    ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'keydown', 'keyup', 'wheel'].forEach(function(ev){
      o.addEventListener(ev, function(e){ try{ e.stopPropagation(); }catch(_){} }, false);
    });
    (document.body || document.documentElement).appendChild(o);
    el('lxvg-main').addEventListener('click', onMain, false);
    el('lxvg-rep').addEventListener('click', onReport, false);
    el('lxvg-gm').addEventListener('click', onBypass, false);
    return o;
  }
  function codeLine(){
    var c = S.code || '…';
    return '代碼 ' + c + '・' + kindName() + '・本機 ' + (S.local || '?') + '・伺服器 ' + (S.server || '查不到') + '・' + fmtT(S.lastAt) + '・' + devType() + '・裝置 ' + devId() + (LS_BAD ? '・儲存✗' : '');
  }
  function kindName(){ return ({ main: '主遊戲', mg: '小遊戲', muzha: '秘林迷宮', muzhaT: '迷宮試玩版' })[kind()] || kind(); }
  function showChecking(){
    if(holdUpdate())return;
    watchPlay();
    if(!document.body){ return; }
    ensureBox();
    S.shownCode = '?';
    el('lxvg-ico').textContent = '🔎'; el('lxvg-ttl').textContent = '正在確認遊戲版本…';
    el('lxvg-msg').innerHTML = '請等一下,馬上就好。';
    el('lxvg-main').style.display = 'none'; el('lxvg-rep').style.display = 'none'; el('lxvg-gm').style.display = 'none';
    el('lxvg-auto').textContent = ''; el('lxvg-code').textContent = '';
    el('lxvg-ov').style.display = 'flex';
  }
  function isPwa(){ try{ return /主畫面App/.test(devType()); }catch(e){ return false; } }
  /* 主畫面 App 沒有網址列、沒有重新整理鈕,「把分頁關掉」學生不知道怎麼做 ⇒ 換成平板上實際的手勢 */
  var E_PWA = '剛剛按了更新,但這台平板拿到的還是舊版。<br><span style="display:inline-block;text-align:left;margin-top:4px;">① 按「再試一次」,等 30 秒不要連點<br>② 還是不行:從螢幕最下面往上滑、停一下,把這個遊戲的畫面往上滑掉(整個關閉),再點主畫面的圖示重新打開<br>③ 還是不行:按「回報給老師」,先玩別的等老師處理</span>';
  function show(){
    if(holdUpdate())return;
    watchPlay();
    if(!document.body){ document.addEventListener('DOMContentLoaded', show); return; }
    var c = S.code, T = TXT[c];
    if(!T) return;
    if(c === 'E' && isPwa()) T = [T[0], T[1], E_PWA];
    ensureBox();
    if(S.shownCode !== c){ S.shownAt = now(); S.shownCode = c;
      if(c === 'D'){ try{ if(typeof cfg.saveFirst === 'function') cfg.saveFirst(); }catch(e){} }   /* 視窗一出現先存一次檔(8 秒放行) */
    }
    el('lxvg-ico').textContent = T[0]; el('lxvg-ttl').textContent = T[1];
    try{ el('lxvg-ico').style.display = (window.innerHeight < 460) ? 'none' : ''; }catch(_){}   /* 手機橫放高度不夠:省掉大圖示,文字和按鈕才不用捲 */
    el('lxvg-msg').innerHTML = T[2] + (c === 'D' && call(cfg.loggedIn, false) ? '<br>會先幫你存檔,不用重新登入。' : '')
      + ((c === 'E' && (ST.bad || LS_BAD)) ? '<br><span style="color:#ffb199;">⚠ 這台平板的儲存空間可能滿了,請告訴老師。</span>' : '');
    var b = el('lxvg-main'); b.style.display = ''; b.disabled = false; b.style.opacity = '1';
    if(!(c === 'D' && S.autoT)) b.textContent = (c === 'D') ? '🔄 按這裡更新' : (c === 'E') ? '🔄 再試一次' : '🔁 重試';
    el('lxvg-rep').style.display = (c === 'E' || c === 'C' || c === 'F' || S.nFail >= 3) ? '' : 'none';
    el('lxvg-rep').disabled = false; el('lxvg-rep').textContent = '📨 回報給老師';
    el('lxvg-gm').style.display = call(cfg.isAdmin, false) ? '' : 'none';
    el('lxvg-auto').textContent = (c === 'D' || c === 'E') ? '已下載的圖片、音樂都會保留' : '每 10 秒會自動再查一次';
    if((c==='D'||c==='E')&&(document.getElementById('mz-frame')||window.__mzPrepareUpdate)){
      el('lxvg-auto').textContent='單人探險會先存檔回茶館，更新後可繼續冒險。';
    }
    el('lxvg-code').textContent = codeLine();
    el('lxvg-ov').style.display = 'flex';
    autoUpdArm();
  }
  /* ★ 主畫面常停在舊版(老師 12-14「主畫面常常沒有更新到最新版導致登入困難」)— 發現舊版(代碼 D)時不再只等學生按鈕:
     主畫面 App、或這一頁沒有人登入(沒有進度可丟)⇒ 倒數 5 秒自動開始更新(畫面看得到倒數,也可以自己先按)。
     只自動一次:10 分鐘內已經試過更新(不管自動或手動)就不再自動,回到原本的按鈕/代碼 E 流程,不會無限重整。
     走的是同一個 onMain(先存檔→各頁自己的更新→第二段直接換頁),新頁照樣要通過版本檢查;不放行舊版、不略過檢查。 */
  function autoUpdOk(armed){
    if(playing())return false;
    if(document.getElementById('mz-frame')||window.__mzPrepareUpdate)return false;
    try{
      S.autoWhy = '';
      if(!cfg || cfg.noAutoUpdate || S.code !== 'D' || S.updating){ S.autoWhy = 'state'; return false; }
      if(!armed && call(cfg.busy, false)){ S.autoWhy = 'busy'; return false; }   /* 只在開始倒數那一刻看忙不忙(戰鬥/答題中本來就不會跳這個視窗);倒數中才冒出來的小視窗被本視窗蓋住、學生也按不到,不算 */
      if(!(isPwa() || !call(cfg.loggedIn, false))){ S.autoWhy = 'tab-loggedin'; return false; }
      var u = updRec(); if(u && u.t && (now() - u.t) < 10 * 60 * 1000){ S.autoWhy = 'tried'; return false; }
      return true;
    }catch(e){ S.autoWhy = 'err:' + String((e && e.message) || e).slice(0, 40); return false; }
  }
  function autoUpdStop(){ if(S.autoT){ clearInterval(S.autoT); S.autoT = null; } S.autoLeft = 0; }
  function autoUpdArm(){
    if(S.autoT) return;
    if(!autoUpdOk()) return;
    S.autoLeft = 5;
    var paint = function(){ try{ var b = el('lxvg-main'); if(b && !b.disabled) b.textContent = '🔄 更新(' + S.autoLeft + ' 秒後自動開始)'; }catch(e){} };
    paint();
    S.autoT = setInterval(function(){
      var o = el('lxvg-ov');
      if(!o || o.style.display === 'none' || S.code !== 'D' || document.hidden){ autoUpdStop(); if(S.code === 'D' && o && o.style.display !== 'none'){ try{ el('lxvg-main').textContent = '🔄 按這裡更新'; }catch(e){} } return; }
      S.autoLeft--;
      if(S.autoLeft > 0){ paint(); return; }
      autoUpdStop();
      if(!autoUpdOk(true)){ try{ el('lxvg-main').textContent = '🔄 按這裡更新'; }catch(e){} return; }
      logRow('D', 'auto-update');
      onMain(null);
    }, 1000);
  }
  function hide(){ autoUpdStop(); var o = el('lxvg-ov'); if(o) o.style.display = 'none'; S.shownCode = ''; }
  /* ── 第二段保險:不等任何東西,直接帶新網址換頁 ──
     ① 先叫這一頁做換頁前的準備(cfg.beforeNav,例如「這次重整是自己按的、不要登出」的記號)
     ② 把這一頁的背景程式(Service Worker)解除,最多等 1.5 秒 ⇒ 新頁直接跟伺服器拿,不經過可能卡住的背景程式;
        素材快取不動,新頁開起來會自己重新登記背景程式
     ③ location.replace(網址加時間參數,不吃瀏覽器快取);4 秒後還在原頁再用 location.href 推一次(不同路徑) */
  var NAV = { replace: function(u){ location.replace(u); }, assign: function(u){ location.href = u; } };
  function bustUrl(){
    var p = (cfg && cfg.navParam) || '_vgr';
    try{ var u = new URL(location.href); u.searchParams.set(p, String(now())); return u.toString(); }
    catch(e){ var q = String(location.search || ''); return location.pathname + (q ? q + '&' : '?') + p + '=' + now(); }
  }
  function directNav(run){
    if(holdUpdate())return;
    var went = false;
    var go = function(){
      if(went || S.updRun !== run || holdUpdate()) return; went = true;
      try{ if(cfg && typeof cfg.beforeNav === 'function') cfg.beforeNav(); }catch(e){}
      try{ var rec = jget('lxvg_upd_' + kind(), null); if(rec && rec.t){ rec.nav = S.nav + '>replace'; lsSet('lxvg_upd_' + kind(), JSON.stringify(rec)); } }catch(e){}   /* 換頁前把「第二段做了什麼」記進記號,新頁才帶得出來 */
      try{ NAV.replace(bustUrl()); S.nav += '>replace'; }catch(e){ S.nav += '>replace-throw'; }
      setTimeout(function(){ if(S.updRun !== run || holdUpdate()) return; try{ if(cfg && typeof cfg.beforeNav === 'function') cfg.beforeNav(); }catch(e){} try{ NAV.assign(bustUrl()); S.nav += '>href'; }catch(e){ S.nav += '>href-throw'; } }, 4000);
    };
    S.nav = (S.nav ? S.nav + '>' : '') + 'direct';
    try{
      var sw = navigator.serviceWorker;
      if(sw && typeof sw.getRegistration === 'function'){
        Promise.resolve(sw.getRegistration()).then(function(r){ if(r && typeof r.unregister === 'function'){ S.nav += '>unreg'; return r.unregister(); } }).then(go, go);
      }
      else go();
    }catch(e){ go(); }
    setTimeout(go, 1500);
  }
  function onMain(e,mazeReady){
    if(holdUpdate())return;
    try{ e.stopPropagation(); }catch(_){}
    var b = el('lxvg-main'); if(b.disabled) return;
    autoUpdStop();
    if(S.code === 'D' || S.code === 'E'){
      if(!mazeReady && (document.getElementById('mz-frame')||window.__mzPrepareUpdate)){
        b.disabled=true;b.textContent='正在保存迷宮進度…';
        Promise.resolve().then(function(){
          if(window._mzBeforeReload)return window._mzBeforeReload();
          return window.__mzPrepareUpdate().then(function(ok){
            if(!ok)throw Error(window.__mzPrepareUpdateError||'尚未完成存檔');
            const url=new URL(location.href);
            if(window.__mzUpdateTeaAt)url.searchParams.set('resumeUpdate',window.__mzUpdateTeaAt);
            else url.searchParams.delete('resumeUpdate');
            history.replaceState(history.state,'',url);
            return true;
          });
        }).catch(function(err){window.alert((err.message||'存檔失敗')+'，已取消更新。');return false}).then(function(ok){
          b.disabled=false;
          if(!ok){hide();return}
          onMain(e,true);
        });
        return;
      }
      var u = updRec() || { n: 0 };
      u = { t: now(), n: (u.n | 0) + 1, from: S.local, want: S.server, pageT: PAGE_T };
      lsSet('lxvg_upd_' + kind(), JSON.stringify(u));
      setUrlMark(u.n);   /* 各頁自己的更新流程、第二段直接換頁都是拿目前網址去加參數 ⇒ 記號會一路帶到新頁 */
      logRow(S.code, 'click-update#' + u.n);
      b.disabled = true; b.style.opacity = '0.7'; b.textContent = '⏳ 更新中…';
      S.updating = now();
      /* ★ 12-14 Safari「按了更新 20 秒沒換頁、連兩次 E reload-swallowed」:
         各頁自己的更新流程(存檔→讀版本表→清程式快取→問背景程式)裡有幾步在 Safari 可能一直等不到結果,
         換頁那一行就永遠跑不到。⇒ 這裡加第二段保險:時間到還在原頁,就不再等任何東西,直接帶新網址換頁。
         只是換頁方式更硬,新頁照樣要通過版本檢查才放行;不寫存檔、不放行舊版。 */
      var run = (S.updRun = (S.updRun | 0) + 1), wd0 = Math.max(6000, +(cfg.updWaitMs) || 12000), wd = (u.n >= 2) ? Math.round(wd0 * 2 / 3) : wd0;   /* 第二次以後(已經失敗過)少等一點;小遊戲要先等作品上傳,自己設 updWaitMs */
      S.nav = '';
      try{ cfg.doUpdate({ n: u.n, full: u.n >= 2 }); }catch(_e){ S.nav = 'doUpdate-throw'; }
      /* ★ 12-14 更新走到哪一步(存檔→讀版本表→清快取→背景程式→換頁)邊走邊記進「按過更新」的記號:
         換頁後如果還是舊版(代碼 E),細節就帶得出上一次走到哪裡;沒登入也先存在這台,登入後補送。 */
      var trail = [], lastNav = '', stT = setInterval(function(){
        if(S.updRun !== run){ clearInterval(stT); return; }
        var st = ''; try{ st = String(call(cfg.updStage, '') || '').slice(0, 16); }catch(_s){}
        var ch = false;
        if(st && trail[trail.length - 1] !== st){ trail.push(st); if(trail.length > 10) trail.shift(); u.st = trail.join('>'); ch = true; }
        if(S.nav !== lastNav){ lastNav = S.nav; u.nav = S.nav; ch = true; }
        if(ch) lsSet('lxvg_upd_' + kind(), JSON.stringify(u));
      }, 400);
      setTimeout(function(){ clearInterval(stT); }, wd + 13000);
      setTimeout(function(){ if(S.updRun === run) directNav(run); }, S.nav ? 300 : wd);
      setTimeout(function(){   /* 第二段也過了 12 秒還在這一頁 ⇒ 換頁真的被吞掉:算 E */
        if(S.updRun !== run) return;
        if(!el('lxvg-ov') || el('lxvg-ov').style.display === 'none') return;
        var st = u.st || ''; if(!st){ try{ st = String(call(cfg.updStage, '') || ''); }catch(_s){} }
        var d = 'reload-swallowed' + (st ? ' st:' + st : '') + ' nav:' + (S.nav || '-');
        S.updating = 0; setCode('E', d); logRow('E', 'swallowed'); show();
      }, wd + 12000);
      return;
    }
    b.disabled = true; b.style.opacity = '0.7'; b.textContent = '⏳ 檢查中…';
    check('retry-btn').then(function(){ if(blocked()) show(); });
  }
  function onReport(e){
    try{ e.stopPropagation(); }catch(_){}
    var b = el('lxvg-rep'); b.disabled = true; b.textContent = '⏳ 回報中…';
    logRow(S.code, 'student-report');
    var okTxt = '✅ 已回報給老師', noTxt = '請把這個畫面拍下來或直接告訴老師';
    if(!cfg || typeof cfg.report !== 'function'){ b.textContent = noTxt; return; }
    var q = jget('lxvg_log', []);
    var tm = setTimeout(function(){ b.textContent = noTxt; }, 9000);
    Promise.resolve(cfg.report(Array.isArray(q) ? q.slice() : [], { dev: devId(), ua: devType(), kind: kind(), manual: true })).then(function(ok){
      clearTimeout(tm);
      if(ok === true){ lsSet('lxvg_log', '[]'); b.textContent = okTxt; } else b.textContent = noTxt;
    }, function(){ clearTimeout(tm); b.textContent = noTxt; });
  }
  function onBypass(e){
    try{ e.stopPropagation(); }catch(_){}
    if(!call(cfg.isAdmin, false)) return;
    try{ sessionStorage.setItem('lxvg_bypass', String(now() + BYPASS_MS)); }catch(_){}
    logRow(S.code, 'gm-bypass');
    hide(); stopRetry();
    var p = S.pend; S.pend = null; if(p){ try{ p(); }catch(_){} }
  }

  /* ── ★ 12-14 讓同一台裝置上「很久沒重新載入的舊頁面」失效(6213 案:停在 v5.713.0 的頁面還在跑、還會搶登入)──
     ① 背景程式問「你是哪一版」(LXPS_PING_VER)時回答 ⇒ 表示這一頁是有版本關卡的新頁面,不會被強制重載。
     ② 這一頁有人登入、而且確認是最新版的那一刻,請背景程式把同裝置上不會回答的舊頁面重新載入(見 sw.js 檔尾 _lxpsKillStale)。
     只對同一個瀏覽器(同一個背景程式)管得到的頁面有效;別台裝置、或 iPad「主畫面 App」和 Safari 之間互相管不到,那要靠雲端規則。 */
  function swListen(){
    try{
      var sw = navigator.serviceWorker; if(!sw || !sw.addEventListener) return;
      sw.addEventListener('message', function(ev){
        try{
          var d = ev.data || {};
          if(d.type==='LXPS_DEFERRED_VERSION_CHECK'){
            /* ★ v5.837.0 先立刻回條給背景程式(證明是新頁面、不要強制重載),再照常查版本;遊玩中查到新版只記不跳 */
            try{ if(ev.ports && ev.ports[0]) ev.ports[0].postMessage({ type: 'LXPS_DEFERRED_ACK', kind: kind() }); }catch(_a){}
            check('worker');
            return;
          }
          if(d.type === 'LXPS_PING_VER'){
            var ans = { type: 'LXPS_VER', kind: kind(), local: String(S.local || ''), code: S.code };
            if(ev.ports && ev.ports[0]) ev.ports[0].postMessage(ans);
          }
        }catch(e){}
      });
      if(sw.startMessages){ try{ sw.startMessages(); }catch(e){} }
    }catch(e){}
  }
  var killAt = 0;
  function killStale(){
    try{
      if(/[?&]gmtool=1(?:&|#|$)/.test(location.search || '')) return;   /* ★ 12-15 GM 查詢分頁(?gmtool=1)只查資料,不去叫背景程式重載同瀏覽器的其他分頁(老師:GM 查詢分頁不能讓老師自己的遊戲/GM 分頁被停掉) */
      if(!passNow()){ S.killWant = true; return; }   /* 還沒確認這一頁是最新版 ⇒ 先記著,確認後再做(舊頁面不可以去重載別人) */
      S.killWant = false;
      if(now() - killAt < 60000) return; killAt = now();
      var sw = navigator.serviceWorker;
      if(sw && sw.controller) sw.controller.postMessage({ type: 'LXPS_KILL_STALE', kind: kind(), ver: String(S.local || '') });
    }catch(e){}
  }

  function state(){ return { code: S.code, local: S.local, server: S.server, okAt: S.okAt, lastAt: S.lastAt, ms: S.ms, detail: S.detail, off: gateOff(), bypass: bypassed(), pass: pass(), blocksSave: blocksSave(), autoWhy: S.autoWhy || '', shown: !!(el('lxvg-ov') && el('lxvg-ov').style.display !== 'none') }; }

  function init(c){
    if(cfg || !c || !c.verUrl || typeof c.compare !== 'function' || typeof c.doUpdate !== 'function') return false;
    cfg = c;
    S.local = String(call(cfg.localVer, '') || '');
    var wasHome = false;
    var wasIn = false;
    var tick = function(){
      try{
        /* ★ 12-14 有人登入的那一刻:把這台之前沒登入時存下來的失敗紀錄補送出去(不受 5 分鐘一次的限制) */
        var inNow = call(cfg.loggedIn, false) === true;
        if(inNow && !wasIn){ lsDel('lxvg_flush_at'); flush(false); killStale(); }
        wasIn = inNow;
        /* ★ 主畫面常停在舊版(12-14):主畫面 App 從背景叫回來時,iPad 不一定會通知「畫面回來了」(這一頁只是被凍住再解凍)。
           計時器每 3 秒跑一次,中間隔了 10 秒以上 = 剛被凍住過 ⇒ 當成「叫回來」立刻重查版本(查不到照樣擋)。 */
        var tk = now(), gap = tk - (S.tickAt || tk); S.tickAt = tk;
        if(gap > 10000 && !document.hidden && !cfg.noPoll && !allowed() && !call(cfg.busy, false) && (tk - S.lastAt) > 5000){ check('wake'); return; }
        storageBanner();   /* 儲存有問題的提示(不忙的時候才顯示;按「知道了」10 分鐘內不再跳) */
        readSwitch();
        if(allowed()){ hide(); return; }
        if(document.hidden) return;
        if(cfg.noPoll){ if(blocked() && S.shownCode !== S.code) show(); return; }   /* 單頁模式(迷宮):只在開頁時查,玩到一半不打斷 */
        var busy = call(cfg.busy, false), home = !busy && call(cfg.isHome, true);
        if(home && !wasHome){ wasHome = true; check('home'); return; }                    /* 每次回到首頁都查 */
        if(!home) wasHome = false;
        if(blocked() && !busy){ if(S.shownCode !== S.code) show(); return; }               /* 戰鬥結束 ⇒ 補跳 */
        if(!busy && (now() - S.lastAt) >= POLL_MS) check('poll');
        else if(busy && (now() - S.lastAt) >= POLL_MS * 2) check("poll-busy");             /* 戰鬥中 2 分鐘查一次,只記不跳 */
      }catch(e){}
    };
    S.pollT = setInterval(tick, 3000);
    try{ document.addEventListener('visibilitychange', function(){ if(!document.hidden && !cfg.noPoll && !allowed() && !call(cfg.busy, false)) check('visible'); }); }catch(e){}
    try{ window.addEventListener('pageshow', function(ev){ if(ev && ev.persisted && !allowed()) check('bfcache'); }); }catch(e){}
    try{ window.addEventListener('online', function(){ if(!allowed() && S.code !== 'OK') check('online'); }); }catch(e){}
    try{ window.addEventListener('offline', function(){ if(!allowed() && !call(cfg.busy, false)) check('offline'); }); }catch(e){}
    storageProbe();
    swListen();
    check('init');
    return true;
  }

  /* ── 單頁模式(秘林迷宮、迷宮試玩版:頁面自己沒有版號)──
     比的是「這一頁載入時的程式內容」和「伺服器現在的同一頁」:把頁面裡每一段內嵌程式做指紋,不一樣 ⇒ 這一頁是舊的。
     開頁時先擋住(正在確認版本),確認是最新才放行;被主遊戲用 iframe 嵌進去時由主遊戲的版本關卡負責,這裡不重複擋。 */
  function fp(list){ var x = 5381, n = 0; for(var i = 0; i < list.length; i++){ var t = list[i]; n += t.length; for(var j = 0; j < t.length; j += 7){ x = ((x << 5) + x + t.charCodeAt(j)) >>> 0; } x = ((x << 5) + x + t.length) >>> 0; } return list.length + '-' + n + '-' + x.toString(36); }
  function inlineOf(doc){ var out = [], ss = doc.getElementsByTagName('script'); for(var i = 0; i < ss.length; i++){ if(!ss[i].getAttribute('src') && !ss[i].getAttribute('data-vg-skip')){ var t = ss[i].textContent || ''; if(t.length > 40) out.push(t); } } return out; }
  function initPage(kindName){
    try{
      if(cfg) return false;
      try{ if(window.top !== window && window.parent && window.parent.LXVG && window.parent.LXVG._v) return false; }catch(e){}   /* 嵌在主遊戲裡 ⇒ 主遊戲負責 */
      var localFp = '', start = function(){
        try{ localFp = fp(inlineOf(document)); }catch(e){ localFp = 'ERR'; }
        var path = location.pathname;
        init({
          kind: kindName || 'muzha', verUrl: path, probeUrl: '../version.json', noPoll: true,
          localVer: function(){ return localFp; },
          compare: function(text){
            if(localFp === 'ERR') throw new Error('local-fp');
            if(!/<html[\s>]/i.test(text) || text.length < 2000) return { state: 'bad', detail: 'not-html:' + text.length, local: localFp };
            var d = new DOMParser().parseFromString(text, 'text/html'), sv = fp(inlineOf(d));
            return { state: (sv === localFp) ? 'ok' : 'old', local: localFp, server: sv, sig: sv };
          },
          busy: function(){ return false; }, isHome: function(){ return true; }, isAdmin: function(){ return false; }, loggedIn: function(){ return false; },
          doUpdate: function(){
            var go = function(){ if(holdUpdate())return; try{ var u = new URL(location.href); u.searchParams.set('_vgr', String(Date.now())); location.replace(u.toString()); }catch(e){ location.reload(); } };
            try{ if(window.caches && caches.keys){ caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return !/asset|img|bgm|audio|video|media/i.test(k); }).map(function(k){ return caches.open(k).then(function(c){ return c.keys().then(function(rs){ return Promise.all(rs.filter(function(r){ return r.url.indexOf(path) >= 0; }).map(function(r){ return c['delete'](r); })); }); }); })); }).then(go, go); setTimeout(go, 3000); return; } }catch(e){}
            go();
          }
        });
        if(!pass()) showChecking();
      };
      if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
      return true;
    }catch(e){ return false; }
  }

  window.LXVG = { _v: 1, init: init, initPage: initPage, check: check, pass: pass, guard: guard, blocksSave: blocksSave, state: state, verCmp: verCmp, flush: flush,
    log: function(){ return jget('lxvg_log', []); }, devId: devId, devType: devType,
    _test: { S: S, NAV: NAV, killStale: killStale, ST: ST, storageBanner: storageBanner, lsBad: function(){ return LS_BAD; }, urlMark: urlMark, directNav: directNav, show: show, hide: hide, setCode: setCode, logRow: logRow, fresh: function(ms){ S.okAt = now() - ms; }, mazeUpdate: mazeUpdate, mzGo: mzGo, mzHost: mzHost } };
})();
