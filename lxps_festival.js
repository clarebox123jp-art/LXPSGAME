/* ★ 節慶活動引擎(老師 2026-12-24「設計聖誕節活動…GM選單新增 節慶活動…以後會有不同節日內容陸續開放,每年循環」)
   ・以後加新節日:只要在下面 FESTS 加一筆(id、名稱、起訖 MM-DD 可跨年、封面、音樂、17 格每日獎勵),GM 卡片與簽到視窗會自動長出來。
   ・雲端設定 gameConfig/festival = { xmas:{ on:'auto'|'on'|'off', login:true, start:'12-25', end:'01-10', mode:'total'(累積,預設)|'streak'(連續),
       cover:true, bgm:true, stage:{ on:false, openDate:'YYYY-MM-DD', openAll:false, st:{1:'auto',…,5:'auto'} }, rewards:[{items:[{id,n}]}×17] } }
     (GM 寫、登入可讀;沿用既有 gameConfig 規則)。讀不到(訪客/沒網路)⇒ 封面與音樂用這台上次讀到的設定或程式預設;獎勵一定要當場讀到雲端才發。
   ・天數:伺服器時間、台灣日期 0:00 換日(日曆日,不是遊戲的 8:00)。
   ・登記:每天簽到 = players/{uid}._evtClaims.festDay.<季號>_<YYYYMMDD>;每格獎勵 = _onceClaims.festRw_<季號>_d<格>(一輩子一次)。
     季號 = 活動 id + 開始那一年(12/25～1/10 整段都是 xmas2026)。
   ・發獎順序:先存檔確認雲端存得上去 → 雲端交易登記 → 發獎 → 馬上再存檔。只認登入 uid,中途換帳號就作廢。
   ・給其他程式用:window._lxpsFest.active(id) / season(id) / dayNo(id) / cfg(id) / stageOpen(id,關) / grant(uid, items, 來源名稱) */
(function(){
  'use strict';
  var W = window;
  if(W._lxpsFest) return;
  var DAY = 86400000, TW = 8 * 3600000, CELLS = 17, BIG = { 3:1, 7:1, 10:1 }, LATE_DAYS = 30;

  /* ── 可以拿來當獎勵的物品(GM 下拉選單也用這張表;不放 UR 類) ── */
  var ITEMS = [
    { id:'coins',                    name:'知識幣',            max:50000, img:'./minigame/img/coinrush_coin_gold.webp' },
    { id:'summon_crystal',           name:'召喚水晶',          max:50 },
    { id:'skill_upgrade_book',       name:'技能升級書',        max:50 },
    { id:'hero_exp_book',            name:'英雄經驗書',        max:50 },
    { id:'hero_exp_book_deluxe',     name:'精裝經驗書',        max:50 },
    { id:'hero_exp_book_premium',    name:'豪華典藏經驗書',    max:50 },
    { id:'gear_reroll_agent',        name:'裝備洗鍊劑',        max:50 },
    { id:'gear_grind_agent',         name:'裝備研磨劑',        max:50 },
    { id:'treasure_exp_scroll',      name:'至寶經驗卷軸',      max:50 },
    { id:'burst_upgrade_fruit',      name:'超越極限果實',      max:10 },
    { id:'summon_ticket_sr',         name:'SR 英雄召喚卷',     max:10 },
    { id:'summon_ticket_sr_pick',    name:'SR 自選召喚卷',     max:5 },
    { id:'summon_ticket_ssr',        name:'SSR 英雄召喚卷',    max:5 },
    { id:'summon_ticket_ssr_pick',   name:'SSR 自選召喚卷',    max:3 },
    { id:'summon_ticket_treasure',   name:'隨機至寶召喚卷',    max:3 },
    { id:'summon_ticket_xmas_courier', name:'SSR 聖誕快遞員召喚卷', max:1, img:'./fest/xmas/ticket_courier.webp', imgAlt:'./items/item_summon_ticket_ssr.webp' },
    { id:'pet_summon_ticket',        name:'隨機寵物召喚卷',    max:10 },
    { id:'stat_reset_book',          name:'能力素質重置藥水',  max:10 },
    { id:'skill_reset_book',         name:'技能等級重置藥水',  max:10 }
  ];
  var ITEM = {}; ITEMS.forEach(function(x){ ITEM[x.id] = x; });
  function R(){ var a = []; for(var i = 0; i < arguments.length; i += 2) a.push({ id: arguments[i], n: arguments[i + 1] }); return { items: a }; }

  /* ── 節慶表(加新節日＝加一筆) ── */
  var FESTS = [
    { id:'xmas', name:'聖誕節活動', title:'聖誕節每日登入', icon:'🎄', src:'聖誕節每日登入',
      start:'12-25', end:'01-10', mode:'total', cover:true, bgm:true,
      coverFile:'fest/xmas/cover.webp', homeBg:'fest/xmas/st5.webp', giftTreasure:'xmas_stocking', giftSrc:'event_xmas', bgmFile:'fest/xmas/bgm_home.mp3', loginBg:'fest/xmas/login_bg.webp', cellBg:'fest/xmas/day_', sideL:'fest/xmas/santa.webp', sideR:'聖誕快遞員_去背.webp',   // ★ v5.881.0 每格一張聖誕插畫、兩側人物
      theme:{ a:'#7d1420', b:'#4a0c18', c:'#0f4a33', gold:'#ffd97a' },
      stageCount:5, heroFlag:'_LXPS_XMAS_HERO_ON',
      rewards:[
        R('skill_upgrade_book', 3), R('coins', 2000), R('summon_crystal', 10), R('hero_exp_book_premium', 2), R('gear_reroll_agent', 5),
        R('gear_grind_agent', 5), R('summon_ticket_ssr_pick', 1), R('treasure_exp_scroll', 5), R('burst_upgrade_fruit', 1), R('summon_ticket_xmas_courier', 1),
        R('coins', 3000), R('skill_upgrade_book', 5), R('hero_exp_book_premium', 3), R('summon_crystal', 5), R('gear_reroll_agent', 5, 'gear_grind_agent', 5),
        R('treasure_exp_scroll', 5), R('burst_upgrade_fruit', 1, 'coins', 5000)
      ] }
  ];
  function F(id){ for(var i = 0; i < FESTS.length; i++) if(FESTS[i].id === id) return FESTS[i]; return null; }

  /* ── 共用小工具 ── */
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function uidNow(){ return W._gUserId || ''; }
  function isGM(){ try{ return typeof W._isAdminUser === 'function' && !!W._isAdminUser(); }catch(_){ return false; } }
  function isToolTab(){ return /[?&]gmtool=1(?:&|#|$)/.test(String(W.location.search || '')); }
  function sfx(k, v){ try{ if(typeof playSfx === 'function') playSfx(k, v); }catch(_){} }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  /* ★ 節慶音效表(老師 12-25:打勾要有音效、缺的從現有音效補、不要太重複、留意音量)。全部用遊戲現有的音檔。
     每個檔案錄得大小差很多 ⇒ 各自配好倍率，聽起來都差不多大聲(約 -24 LUFS)。[檔案, 音量, 播放速度, 幾毫秒後淡出, 播不了時改用的舊音效] */
  var SND = {
    open:  ['風鈴聲.mp3', .2, 1, 1300, 'sfx-windchime'],          // 打開簽到
    stamp: ['sfx2/mz_hblunt.mp3', 1, 1, 0, 'sfx-punch'],         // 印章蓋下去
    tick:  ['sfx2/m3_clear.mp3', .7, 1, 0, 'sfx-equip'],           // 打勾亮起來
    coin:  ['coin03.mp3', .42, 1, 0, 'sfx-coin'],                  // 禮物入袋
    big:   ['升級.mp3', .2, 1, 0, 'sfx-level-up'],                 // 大禮
    err:   ['sfx2/x_error.mp3', .7, 1, 0, 'sfx-cancel'],           // 沒成功
    snow:  ['sfx2/hg_star.mp3', .75, 1.25, 0, 'sfx-recharge'],     // 得到雪花、一顆星亮起
    ask:   ['sfx2/x_toast.mp3', .7, 1, 0, 'sfx-equip'],            // 問孩子一個問題
    blur:  ['sfx2/mz_wind.mp3', .8, 1, 0, 'sfx-powerdown'],        // 線索被弄模糊
    wish:  ['使用答題獎勵.mp3', .42, 1, 2000, 'sfx-reward-use'],   // 猜中願望
    idea:  ['sfx2/b_idea.mp3', .95, 1, 0, 'sfx-quiz-correct'],     // 看出來了(說反話、壞掉的地方、想起夥伴)
    good:  ['sfx2/m3_clear.mp3', .75, 1.12, 0, 'sfx-equip'],       // 小步驟做對
    put:   ['sfx2/mz_hblunt.mp3', .85, 1.25, 0, 'sfx-equip'],      // 放進格子
    take:  ['sfx2/mg_card.mp3', .6, .9, 0, 'sfx-cancel'],          // 拿出來、放不進去
    turn:  ['sfx2/mz_roll.mp3', .55, 1.1, 0, 'sfx-equip'],         // 轉個方向
    look:  ['sfx2/x_target.mp3', .6, 1, 0, 'sfx-equip'],           // 檢查一個地方
    fix:   ['sfx2/i_hammer.mp3', .7, 1.1, 260, 'sfx-equip'],       // 修理
    made:  ['sfx2/b_alch.mp3', .6, 1, 0, 'sfx-powerup'],           // 禮物完成
    pack:  ['穿裝備.mp3', .32, 1, 0, 'sfx-equip'],                 // 箱子裝好
    elf:   ['sfx2/mz_swap.mp3', .7, 1, 0, 'sfx-passive'],          // 精靈出現
    king:  ['sfx2/mz_dark.mp3', .75, .85, 0, 'sfx-passive'],       // 精靈王出現
    steal: ['sfx2/b_steal.mp3', .6, 1, 0, 'sfx-powerdown'],        // 能量被搶
    back:  ['補充能量.mp3', .45, 1, 0, 'sfx-recharge'],            // 能量還回來
    toss:  ['sfx2/a_trash.mp3', .7, 1, 0, 'sfx-powerdown'],        // 物品卡被丟
    pick:  ['sfx2/mg_card.mp3', .75, 1.1, 0, 'sfx-deal'],          // 撿回物品卡
    sigh:  ['sfx2/i_gust.mp3', .75, .9, 900, 'sfx-powerdown'],     // 抱怨嘆氣
    smile: ['sfx2/x_toast.mp3', .7, 1.2, 0, 'sfx-recharge'],       // 心情好一點
    happy: ['sfx2/b_wind.mp3', .5, 1.1, 1300, 'sfx-heal'],         // 心情變好了
    win:   ['掌聲.mp3', .2, 1, 1900, 'sfx-applause'],              // 打贏
    lose:  ['powerdown07.mp3', .28, .9, 0, 'sfx-powerdown']        // 沒打贏
  };
  function snd(k, rate){
    try{
      var x = SND[k], P = W._lxpsSfx2; if(!x) return;
      var a = (typeof AC !== 'undefined') ? AC : null;
      if(P && a && a.state !== 'closed'){
        if(a.state !== 'running'){                                // 還沒點過畫面 ⇒ 聲音排著隊會在第一次點擊時一起爆出來，所以只等一下下
          try{ a.resume(); }catch(_){}
          setTimeout(function(){ if(a.state === 'running') P.play(x[0], x[1], { rate:x[2] * (rate || 1), fade:x[3] }); }, 120); return;
        }
        if(P.play(x[0], x[1], { rate:x[2] * (rate || 1), fade:x[3] })) return;
      }
      if(x[4]) sfx(x[4], .4);
    }catch(_){}
  }
  function preSnd(ks){ try{ (ks || Object.keys(SND)).forEach(function(k){ if(SND[k]) W._lxpsSfx2.load(SND[k][0]); }); }catch(_){} }   // 先解碼好，第一聲才不會慢
  /* 節慶設定全校共用、不含個資 ⇒ 用原生 localStorage(不分帳號),訪客也讀得到上次的設定 */
  var _g = null, _s = null; try{ _g = Storage.prototype.getItem; _s = Storage.prototype.setItem; }catch(_){}
  function lsGet(k){ try{ return _g.call(W.localStorage, k); }catch(_){ return null; } }
  function lsSet(k, v){ try{ _s.call(W.localStorage, k, v); }catch(_){} }

  /* ── 日期 ── */
  function nowMs(){ try{ if(typeof W._lxpsNow === 'function') return W._lxpsNow(); }catch(_){} return Date.now(); }
  function dayIdx(ms){ return Math.floor((ms + TW) / DAY); }                                   // 台灣日曆日的序號
  function idxYmd(i){ return new Date(i * DAY).toISOString().slice(0, 10).replace(/-/g, ''); }  // 20261225
  function ymdIdx(s){ return Math.round(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)) / DAY); }
  function idxMD(i){ var d = new Date(i * DAY); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate(); }
  function mdOk(s){
    var m = /^(\d{2})-(\d{2})$/.exec(String(s || '')); if(!m) return false;
    var d = new Date(Date.UTC(2028, +m[1] - 1, +m[2]));                                         // 2028 是閏年,2/29 也收
    return d.getUTCMonth() === +m[1] - 1 && d.getUTCDate() === +m[2];
  }
  function ymdOk(s){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return !!m && new Date(ymdIdx(s.replace(/-/g, '')) * DAY).toISOString().slice(0, 10) === s; }
  function today(){ return new Date(dayIdx(nowMs()) * DAY).toISOString().slice(0, 10); }           // 台灣今天 YYYY-MM-DD
  function mdIdx(y, md){ return Math.round(Date.UTC(y, +md.slice(0, 2) - 1, +md.slice(3, 5)) / DAY); }
  /* 這一刻屬於哪一季:在期間內就是那一季;不在期間內取最近的一季(給 GM 強制開與活動後補領用) */
  function range(c, ms){
    var t = dayIdx(ms), y = new Date(t * DAY).getUTCFullYear(), best = null;
    for(var k = y - 1; k <= y + 1; k++){
      var s = mdIdx(k, c.start), e = mdIdx(c.end < c.start ? k + 1 : k, c.end);
      var dist = t < s ? s - t : (t > e ? t - e : 0);
      if(!best || dist < best.dist) best = { y:k, s:s, e:e, t:t, dist:dist, inside: dist === 0 };
    }
    return best;
  }

  /* ── 設定(程式預設 ＋ 雲端蓋過) ── */
  var CK = 'lxps_fest_cfg';
  var S = { cloud:null, cloudAt:0, vis:'', tried:{}, busy:false, last:null, stat:{}, bgmOk:{}, bgmTwo:false, bgmAlt: Math.random() < 0.5, preview:false };
  try{ var _c0 = JSON.parse(lsGet(CK) || 'null'); if(_c0 && typeof _c0 === 'object') S.cloud = _c0; }catch(_){}
  function cleanItems(a){
    var out = [];
    (Array.isArray(a) ? a : []).forEach(function(x){
      if(!x || !ITEM[x.id] || out.length >= 3) return;
      var n = Math.floor(+x.n || 0); if(n < 1) return;
      out.push({ id:x.id, n: Math.min(n, ITEM[x.id].max) });
    });
    return out;
  }
  function sw(v){ return v === 'on' || v === 'off' ? v : 'auto'; }
  function merge(f, o){
    o = (o && typeof o === 'object') ? o : {};
    var c = { id:f.id, name:f.name, on: sw(o.on), login: o.login !== false,
      start: mdOk(o.start) ? o.start : f.start, end: mdOk(o.end) ? o.end : f.end,
      mode: (o.mode === 'total' || o.mode === 'streak') ? o.mode : f.mode,
      cover: typeof o.cover === 'boolean' ? o.cover : f.cover, bgm: typeof o.bgm === 'boolean' ? o.bgm : f.bgm,
      stage: { on:false, openDate:'', openAll:false, st:{} }, rewards:[] };
    var st = (o.stage && typeof o.stage === 'object') ? o.stage : {}, ss = (st.st && typeof st.st === 'object') ? st.st : {};
    c.stage.openDate = ymdOk(st.openDate) ? st.openDate : '';
    c.stage.on = st.on === true; c.stage.openAll = st.openAll === true;
    for(var i = 1; i <= (f.stageCount || 0); i++) c.stage.st[i] = sw(ss[i]);
    for(var d = 0; d < CELLS; d++){
      var it = Array.isArray(o.rewards) && o.rewards[d] ? cleanItems(o.rewards[d].items) : [];
      c.rewards.push({ items: it.length ? it : cleanItems(f.rewards[d].items) });
    }
    return c;
  }
  function cfg(id){ var f = F(id); return f ? merge(f, S.cloud && S.cloud[id]) : null; }
  function activeC(c){ return c.on === 'off' ? false : (c.on === 'on' ? true : range(c, nowMs()).inside); }
  function active(id){ var c = cfg(id); return !!c && activeC(c); }
  function season(id){ var c = cfg(id); return c ? id + range(c, nowMs()).y : ''; }
  function dayNo(id){ var c = cfg(id); if(!c) return 0; var r = range(c, nowMs()); return Math.max(1, r.t - r.s + 1); }
  /* 起算日是不是這一季的(去年留下來的日期不算,老師今年要重新打開) */
  function openDateOk(c){ return ymdOk(c.stage.openDate) && range(c, ymdIdx(c.stage.openDate.replace(/-/g, '')) * DAY).y === range(c, nowMs()).y; }
  /* 關卡第幾天:老師打開關卡總開關那天=1;0 以下=還沒到或沒有起算日 */
  function stageDay(id){ var c = cfg(id); return c && openDateOk(c) ? dayIdx(nowMs()) - ymdIdx(c.stage.openDate.replace(/-/g, '')) + 1 : 0; }
  /* 英雄圖齊了活動才開(老師 12-24):快遞員還沒開放 ⇒ 關卡一律不對學生開 */
  function heroReady(id){ var f = F(id); return !!f && (!f.heroFlag || W[f.heroFlag] === true); }
  /* 活動專屬關卡第 n 關「開關與日期」開了沒(不含上一關通關條件);GM 試玩由關卡程式自己放行 */
  function stageOpen(id, n){
    var c = cfg(id); if(!c || !c.stage.on || !activeC(c) || !heroReady(id) || !openDateOk(c)) return false;
    var v = c.stage.st[n]; if(!v || v === 'off') return false;
    return v === 'on' || c.stage.openAll || stageDay(id) >= n;
  }
  /* 最晚哪天打開,才來得及一天一關開完(YYYY-MM-DD) */
  function stageLastDay(id, o){ var f = F(id), c = o ? merge(f, o) : cfg(id); return new Date((range(c, nowMs()).e - (f.stageCount || 1) + 1) * DAY).toISOString().slice(0, 10); }
  function setCloud(d){
    S.cloud = (d && typeof d === 'object') ? d : {}; S.cloudAt = Date.now();
    lsSet(CK, JSON.stringify(S.cloud));
    refreshLook();
    try{ W.dispatchEvent(new Event('lxps-fest-cfg')); }catch(_){}
  }

  /* ── 首頁封面、首頁音樂 ── */
  function current(){ for(var i = 0; i < FESTS.length; i++) if(active(FESTS[i].id)) return FESTS[i]; return null; }
  W._lxpsFestCover = function(){
    try{ var f = current(); if(f && f.coverFile && cfg(f.id).cover) return { k:'fest_' + f.id, n:f.name, f:f.coverFile }; }catch(_){}
    return null;
  };
  /* ★ v5.883.0 關卡主頁背景(老師 12-24:芬蘭聖誕老人村);跟首頁封面共用 GM 的「封面」開關 */
  W._lxpsFestHomeBg = function(){
    try{ var f = current(); if(f && f.homeBg && cfg(f.id).cover) return './' + f.homeBg; }catch(_){}
    return '';
  };
  /* 首頁音樂:檔案真的在、而且活動中 ⇒ 回傳 <audio> 的 id;否則空字串(照舊播一般首頁曲) */
  W._lxpsFestBgm = function(){
    try{ var f = current(); if(f && f.bgmFile && cfg(f.id).bgm && S.bgmOk[f.id] === 1) return bgmId(f); }catch(_){}
    return '';
  };
  /* 聖誕節只用「遊戲開始音樂 聖誕版」(老師 12-24 指定,竹琴聖誕兩首不用);有設 bgmFile2 的節慶才會兩首輪流:開機隨機一首,快播完時換另一首;第二首載不到就只播第一首 */
  function bgmId(f){ return 'bgm-fest-' + f.id + (S.bgmTwo && S.bgmAlt ? '-2' : ''); }
  function addBgm(f, id, file){
    if(document.getElementById(id)) return;
    var a = document.createElement('audio'); a.id = id; a.preload = 'none'; a.loop = true; a.src = './' + file;
    a.addEventListener('timeupdate', function(){
      try{
        if(!S.bgmTwo || a.paused || !(a.duration > 20) || a.duration - a.currentTime > 1.2) return;
        if(typeof _curBgm === 'undefined' || _curBgm !== id || bgmId(f) !== id || typeof bgmFadeTo !== 'function') return;
        S.bgmAlt = !S.bgmAlt;
        var nx = document.getElementById(bgmId(f)); if(nx){ try{ nx.currentTime = 0; }catch(_){} }
        bgmFadeTo('bgm-menu-02', 900);
      }catch(_){}
    });
    (document.body || document.documentElement).appendChild(a);
  }
  function probeBgm(f){
    if(!f || !f.bgmFile || S.bgmOk[f.id] !== undefined || typeof fetch !== 'function') return;
    S.bgmOk[f.id] = 0;
    fetch('./' + f.bgmFile, { method:'HEAD' }).then(function(r){
      if(!r || !r.ok) return;
      addBgm(f, 'bgm-fest-' + f.id, f.bgmFile);
      if(f.bgmFile2) fetch('./' + f.bgmFile2, { method:'HEAD' }).then(function(r2){ if(r2 && r2.ok){ addBgm(f, 'bgm-fest-' + f.id + '-2', f.bgmFile2); S.bgmTwo = true; } }).catch(function(){});
      S.bgmOk[f.id] = 1; syncBgm();
    }).catch(function(){ delete S.bgmOk[f.id]; });     // 斷線 ⇒ 下次再試
  }
  function syncBgm(){
    try{
      if(typeof _curBgm === 'undefined' || typeof bgmFadeTo !== 'function' || !_curBgm) return;
      var want = W._lxpsFestBgm(), cur = String(_curBgm);
      if(want && (cur === 'bgm-menu-01' || cur === 'bgm-menu-02')) bgmFadeTo('bgm-menu-02', 700);
      else if(!want && cur.indexOf('bgm-fest-') === 0) bgmFadeTo('bgm-menu-02', 700);
    }catch(_){}
  }
  function refreshLook(){
    try{
      var f = current(), cv = W._lxpsFestCover(), k = cv ? cv.k : '';
      if(f && cfg(f.id).bgm) probeBgm(f);
      if(k !== S.vis){ S.vis = k; if(W._lxpsCover && W._lxpsCover.cur !== undefined && typeof W._lxpsCover.shuffle === 'function') W._lxpsCover.shuffle(); }
      syncBgm();
      var hb = W._lxpsFestHomeBg(); if(hb !== S.hbg){ S.hbg = hb; W.dispatchEvent(new Event('lxps-fest-look')); }
    }catch(_){}
    syncBtn();
  }

  /* ── 發獎 ── */
  function itemReady(id, n){
    if(!ITEM[id]) return 'soon';
    if(id === 'coins') return typeof W._lxpsRewardApplyMem === 'function' ? '' : 'wait';
    if(typeof BACKPACK_ITEM_DEF === 'undefined' || !BACKPACK_ITEM_DEF[id]) return 'soon';         // 道具還沒開放
    if(typeof backpackAdd !== 'function' || typeof _playerBackpack === 'undefined') return 'wait';
    try{ if(W._isTicketInstId && W._isTicketInstId(id) && W._ticketHydrated !== true) return 'wait'; }catch(_){}
    var cap = 999; try{ cap = W._bpMaxFor(id); }catch(_){}
    return ((_playerBackpack[id] || 0) + n > cap) ? 'full' : '';
  }
  /* 這一格現在發不發得出去;'' = 可以 */
  function canGrant(items){
    if(W._progressLoaded !== true) return 'wait';
    var sum = {}, why = '';
    (items || []).forEach(function(x){ sum[x.id] = (sum[x.id] || 0) + (+x.n || 0); });
    Object.keys(sum).forEach(function(id){ var r = itemReady(id, sum[id]); if(r && !why) why = r; });
    return Object.keys(sum).length ? why : 'soon';
  }
  /* 發進記憶體(呼叫前必須已經雲端登記成功,呼叫後自己要存檔)。回傳 { ok, got:[{id,n,name}], reason } */
  function grant(uid, items, src){
    if(!uid || uidNow() !== uid) return { ok:false, got:[], reason:'switched' };
    if(typeof W._memoryOwnerUid === 'string' && W._memoryOwnerUid && W._memoryOwnerUid !== uid) return { ok:false, got:[], reason:'owner' };
    var list = cleanItems(items), why = canGrant(list);
    if(list.length !== (items || []).length) return { ok:false, got:[], reason:'soon' };
    if(why) return { ok:false, got:[], reason:why };
    src = String(src || '節慶活動').slice(0, 24);
    var got = [], prev = W._ticketGrantSrc;
    try{
      W._ticketGrantSrc = src;                       // 券類:每張新編號、券帳本、權狀都記這個來源
      list.forEach(function(x){
        var n = 0;
        if(x.id === 'coins') n = (W._lxpsRewardApplyMem({ coins:x.n, coinsMode:'add' }, src) || {}).coins || 0;
        else n = backpackAdd(x.id, x.n, src) || 0;
        if(n > 0) got.push({ id:x.id, n:n, name:ITEM[x.id].name });
      });
    }catch(e){ try{ console.warn('[節慶活動] 發獎例外', e); }catch(_){} }
    finally{ W._ticketGrantSrc = prev; }
    return { ok: got.length === list.length, got:got, reason: got.length === list.length ? '' : 'partial' };
  }

  /* ── 簽到計算(純函式):days = { YYYYMMDD:1 } ⇒ { cur:目前天數, best:這一季走到過第幾格 } ── */
  function progress(days, mode, todayIdx){
    var a = Object.keys(days || {}).filter(function(k){ return /^\d{8}$/.test(k); }).map(ymdIdx).sort(function(x, y){ return x - y; });
    if(mode === 'total') return { cur:a.length, best:a.length };
    var best = 0, run = 0, prev = null;
    a.forEach(function(i){ run = (prev !== null && i === prev + 1) ? run + 1 : 1; prev = i; if(run > best) best = run; });
    return { cur: (prev !== null && todayIdx - prev <= 1) ? run : 0, best:best };
  }

  /* ★ v5.883.0 活動特別禮物(至寶,每人一件):活動關卡序幕看完時呼叫(fest_xmas_stage.js)。
     先存檔 → 雲端登記(一季一次)→ 放進至寶圖鑑 → 再存檔。登記過但身上沒有＝上次沒存成功 ⇒ 補放(至寶只有「有或沒有」,不會變兩件)。
     回傳 { ok, id } / { have:true } / { err } */
  function giftNeed(id){
    try{ return typeof _grantTaiwanTreasure === 'function' && !!TAIWAN_TREASURES[id] && !!_taiwanTreasureData && !_taiwanTreasureData[id]; }catch(_){ return false; }
  }
  async function giveGift(id){
    var f = F(id), u = uidNow(), t = f && f.giftTreasure;
    if(!t || !u) return { err:'nouser' };
    if(W._progressLoaded !== true || typeof W._lxpsClaim !== 'function' || typeof gameCloudSave !== 'function') return { err:'wait' };
    if(!giftNeed(t)) return { have:true };
    try{
      if(!active(id) && !stageOpen(id, 1)) return { err:'closed' };
      var ok = await gameCloudSave(); if(uidNow() !== u) return { err:'switched' };
      if(ok !== true) return { err:'save' };
      var z = await W._lxpsClaim('festRw', season(id) + '_gift'); if(uidNow() !== u) return { err:'switched' };
      if(!z || z.error) return { err:'net' };
      if(!giftNeed(t)) return { have:true };
      if(!_grantTaiwanTreasure(t, f.giftSrc)) return { err:'net' };
      await W._lxpsSaveNow(12000);
      return { ok:true, id:t };
    }catch(e){ try{ console.warn('[節慶活動] 特別禮物', e); }catch(_){} return { err:'net' }; }
  }
  /* ── 簽到主流程:late = 活動剛結束,只補之前「準備中/背包滿」還沒領到的格子 ── */
  function checkin(id, uid){
    var f = F(id), out = { id:id, uid:uid, got:[], pend:{}, newDay:false };
    function fail(w){ out.err = w; return out; }
    function same(){ return uidNow() === uid; }
    return (async function(){
      if(W._progressLoaded !== true) return fail('wait');
      if(typeof W._fbFestGet !== 'function' || typeof W._lxpsClaim !== 'function' || typeof gameCloudSave !== 'function') return fail('net');
      /* ① 雲端設定、伺服器時間一定要當場確認到 */
      var g = await W._fbFestGet(); if(!same()) return fail('switched');
      if(!g || g.error) return fail('net');
      setCloud(g.data);
      var ck = false; try{ ck = await W._lxpsSyncServerTime(true); if(!ck) ck = await W._lxpsSyncServerTime(true); }catch(_){}
      if(!same()) return fail('switched');
      if(!ck) return fail('clock');
      var c = cfg(id), r = range(c, nowMs()), sea = id + r.y, today = idxYmd(r.t);
      out.season = sea; out.today = today;
      var late = !activeC(c) && c.on !== 'off' && r.t > r.e && r.t - r.e <= LATE_DAYS;
      if(!c.login || (!activeC(c) && !late)) return fail('closed');
      /* ② 本人雲端記號 */
      var rd = await W._fbFestRead(sea); if(!same()) return fail('switched');
      if(!rd || rd.error) return fail('net');
      var days = rd.days, got = rd.got, fresh = !late && !days[today];
      if(late && !Object.keys(days).length) return fail('closed');
      var sim = Object.assign({}, days); if(fresh) sim[today] = 1;
      var pg = progress(sim, c.mode, r.t), todo = [];
      for(var d = 1; d <= Math.min(CELLS, pg.best); d++){
        if(got[d]) continue;
        var why = canGrant(c.rewards[d - 1].items);
        if(why) out.pend[d] = why; else todo.push(d);
      }
      /* ③ 先存一次檔,確認雲端現在存得上去,才可以登記 */
      if(fresh || todo.length){
        var ok = false; try{ ok = await gameCloudSave(); }catch(_){ ok = false; }
        if(!same()) return fail('switched');
        if(ok !== true) return fail('save');
      }
      /* ④ 今天打勾 */
      if(fresh){
        var q = await W._lxpsClaim('festDay', sea + '_' + today); if(!same()) return fail('switched');
        if(!q || q.error) return fail('net');
        out.newDay = q.ok === true; days[today] = 1;
      }
      /* ⑤ 一格一格登記 → 發 */
      for(var i = 0; i < todo.length; i++){
        var n = todo[i], its = c.rewards[n - 1].items, w2 = canGrant(its);
        if(w2){ out.pend[n] = w2; continue; }
        var z = await W._lxpsClaim('festRw', sea + '_d' + n); if(!same()) return fail('switched');
        if(!z || z.error){ out.pend[n] = 'net'; out.err = 'net'; break; }
        got[n] = 1;
        if(z.ok !== true) continue;                     // 別台已經領過
        var gr = grant(uid, its, f.src);
        if(!gr.ok){ try{ console.warn('[節慶活動] 已登記但沒有全部發出', n, gr.reason); }catch(_){} }
        out.got.push({ d:n, items:gr.got });
      }
      /* ⑥ 馬上存檔 */
      if(out.got.length){ out.saved = await W._lxpsSaveNow(12000); if(!same()) return fail('switched'); }
      out.late = late; out.cur = late ? 0 : pg.cur; out.best = pg.best; out.days = days; out.gotMap = got; out.cfg = c;
      S.stat[uid] = { season:sea, today:today, cur:out.cur, best:pg.best, got:got, pend:out.pend, late:late };
      return out;
    })().catch(function(e){ try{ console.warn('[節慶活動] 簽到例外', e); }catch(_){} return fail('net'); });
  }

  /* ── 打勾動態(老師 12-25):印章落下 → 光圈、雪花四散 → 勾一筆畫出來 → 禮物跳一下;補領好幾天就一格接一格 ── */
  var _tm = [];
  function later(f, ms){ _tm.push(setTimeout(f, ms)); }
  function calm(){ try{ return !!W._lxpsFxOff || W.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(_){ return false; } }
  var FLAKE = '<svg viewBox="-12 -12 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' + [0, 60, 120, 180, 240, 300].map(function(a){ return '<path transform="rotate(' + a + ')" d="M0 0V-10M0-5.6l-2.6-2.4M0-5.6l2.6-2.4"/>'; }).join('') + '</g></svg>';
  var TWINK = '<svg viewBox="-12 -12 24 24"><path fill="currentColor" d="M0-11Q1.4-1.4 11 0 1.4 1.4 0 11-1.4 1.4-11 0-1.4-1.4 0-11Z"/></svg>';
  function burst(o, cell, big){
    if(calm() || document.hidden) return;
    var fc = o.firstChild, st = cell.querySelector('.st'); if(!fc || !st) return;
    var R0 = fc.getBoundingClientRect(), q = cell.getBoundingClientRect(), N = big ? 16 : 11, h = '<i class="ring"></i><i class="ring b"></i><i class="glow"></i>';
    for(var i = 0; i < N; i++){
      var a = (i / N) * 6.283 + Math.random() * .35, d = (big ? 1.9 : 1.45) * (0.75 + Math.random() * .6), z = i % 3 === 2 ? .3 : .4;
      h += '<i class="pt" style="--x:' + (Math.cos(a) * d * 100 / z).toFixed(0) + '%;--y:' + ((Math.sin(a) * d + .35) * 100 / z).toFixed(0) + '%;--r:' + Math.round(Math.random() * 300 - 150) + 'deg;width:' + z * 100 + '%;height:' + z * 100 + '%;left:' + (50 - z * 50) + '%;top:' + (50 - z * 50) + '%;color:' + ['#ffffff', '#cfeeff', '#ffd75e'][i % 3] + '">' + (i % 3 === 2 ? TWINK : FLAKE) + '</i>';
    }
    /* 位置用百分比(大螢幕整窗放大時也對得準);放在視窗最上層，不會被格子的圓角裁掉 */
    var b = document.createElement('div'), sr = st.getBoundingClientRect(); b.className = 'bst'; b.innerHTML = h;
    b.style.cssText = 'left:' + ((sr.left + sr.width / 2 - R0.left) / R0.width * 100) + '%;top:' + ((sr.top + sr.height / 2 - R0.top) / R0.height * 100) + '%;width:' + (sr.width / R0.width * 100) + '%';
    if(q.bottom < R0.top || q.top > R0.bottom) return;           // 捲到看不見的格子不播
    fc.appendChild(b); later(function(){ b.remove(); }, 1300);
  }
  function stampAll(o, first){
    var L = Array.prototype.slice.call(o.querySelectorAll('.c.new')), n = L.length, gap = n > 8 ? 170 : n > 3 ? 260 : 420, anyBig = false;
    L.forEach(function(c, i){
      var big = c.classList.contains('big') || c.getAttribute('data-d') === String(CELLS), t = first + i * gap; if(big) anyBig = true;
      later(function(){ c.classList.add('go'); }, t);
      later(function(){ c.classList.add('hit'); burst(o, c, big); snd('stamp', 1 + Math.min(i, 6) * .05); }, t + 210);
      later(function(){ c.classList.remove('new', 'go', 'hit'); }, t + 2000);   // 蓋完章 ⇒ 跟其他領過的一樣變淡
      if(n <= 6 || i % 2 === 0) later(function(){ snd('tick', 1 + Math.min(i, 6) * .07); }, t + 330);
    });
    if(n) later(function(){ snd(anyBig ? 'big' : 'coin'); }, first + (n - 1) * gap + 640);
  }

  /* ── 簽到視窗 ── */
  function css(){
    if(document.getElementById('lxps-fest-css')) return;
    var st = document.createElement('style'); st.id = 'lxps-fest-css';
    st.textContent = [
      '#lxps-fest-ov{position:fixed;inset:0;z-index:99985;display:flex;align-items:center;justify-content:center;background:rgba(4,6,16,.78);padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));box-sizing:border-box;font-family:"M PLUS Rounded 1c","Nunito","Microsoft JhengHei",sans-serif;color:#fff;animation:lxfIn .25s ease-out}',
      '#lxps-fest-ov *{box-sizing:border-box}',
      '#lxps-fest-ov .fc{position:relative;width:min(100%,1480px,calc((100vh - 16px)*1.7));max-height:100%;display:flex;flex-direction:column;border-radius:26px;overflow:hidden;border:4px solid var(--g);box-shadow:0 0 0 2px rgba(80,30,0,.6),0 18px 60px rgba(0,0,0,.7),0 0 46px rgba(255,205,110,.35);background:radial-gradient(120% 90% at 15% 0%,rgba(255,214,130,.22),transparent 55%),radial-gradient(90% 80% at 100% 100%,rgba(40,150,95,.5),transparent 60%),linear-gradient(155deg,var(--a) 0%,var(--b) 48%,var(--c) 100%)}',
      '#lxps-fest-ov .fbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}',
      '#lxps-fest-ov .fh,#lxps-fest-ov .fb,#lxps-fest-ov .ff{position:relative;z-index:1}',
      '#lxps-fest-ov .fh{padding:clamp(8px,1.8vh,18px) 76px clamp(4px,1vh,10px);text-align:center;flex:none;background:linear-gradient(180deg,rgba(30,4,10,.85),rgba(30,4,10,.35))}',
      '#lxps-fest-ov .ft{font-size:clamp(24px,4.6vh,44px);font-weight:900;letter-spacing:3px;line-height:1.2;color:#fff3cf;text-shadow:0 2px 0 #7a3a00,0 0 18px rgba(255,200,90,.75)}',
      '#lxps-fest-ov .fs{font-size:clamp(18px,2.6vh,24px);font-weight:800;color:#ffe9b8;line-height:1.35;text-shadow:0 2px 4px rgba(0,0,0,.75)}',
      '#lxps-fest-ov .fx{position:absolute;z-index:3;top:8px;right:10px;width:54px;height:54px;border-radius:50%;border:3px solid var(--g);background:rgba(60,8,16,.9);color:#fff3cf;font-size:28px;font-weight:900;line-height:1;cursor:pointer;font-family:inherit}',
      '#lxps-fest-ov .fb{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px clamp(10px,2vw,26px)}',
      '#lxps-fest-ov .fg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:minmax(clamp(112px,16.2vh,142px),auto);gap:clamp(6px,1.1vh,12px)}',
      '#lxps-fest-ov .c{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;border-radius:16px;padding:5px 6px 7px;text-align:center;background:linear-gradient(180deg,#fffaf0,#f3dfba);border:3px solid #d9b46a;color:#4b2308;box-shadow:0 4px 10px rgba(0,0,0,.35),inset 0 0 0 2px rgba(255,255,255,.6)}',
      '#lxps-fest-ov .c.big{grid-column:span 2;background:linear-gradient(160deg,#fff6d2,#ffd36b 55%,#f7a93c);border-color:#fff0b0;box-shadow:0 0 0 3px #b8791b,0 0 22px rgba(255,214,110,.75)}',
      /* ★ v5.881.0(老師 12-24「打卡頁面要圖片豐富」)每格插畫底圖、獎品放大、兩側人物 */
      '#lxps-fest-ov .c.pic{padding:5px 0 0;overflow:hidden;background:#2a1030;border-color:#ffd97a}',
      '#lxps-fest-ov .c.pic .cb{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}',
      '#lxps-fest-ov .c.pic>span{position:relative}#lxps-fest-ov .c.pic .d{margin-left:5px;box-shadow:0 2px 6px rgba(0,0,0,.5)}#lxps-fest-ov .c.pic .d{z-index:3}#lxps-fest-ov .c.pic.big .d{position:absolute;left:0;top:5px}',
      '#lxps-fest-ov .c.pic .i{width:100%;background:radial-gradient(closest-side,rgba(255,246,205,.92),rgba(255,236,170,.45) 55%,rgba(255,236,170,0))}',
      '#lxps-fest-ov .c.pic .i img{height:clamp(50px,8.2vh,84px)}#lxps-fest-ov .c.pic.big .i img{height:clamp(58px,9.6vh,98px)}',
      '#lxps-fest-ov .c.pic.big .i{justify-content:flex-start;padding-left:18%;background:radial-gradient(closest-side at 29% 50%,rgba(255,246,205,.92),rgba(255,236,170,.45) 55%,rgba(255,236,170,0))}',
      '#lxps-fest-ov .c.pic .i.two img{height:clamp(46px,7.6vh,74px)}',
      '#lxps-fest-ov .c.pic .t{width:100%;padding:3px 4px 5px;background:linear-gradient(180deg,rgba(255,250,236,.94),#fbe6b4);border-top:2px solid #e0ad4a}',
            '#lxps-fest-ov .c.pic .st{z-index:2}#lxps-fest-ov .c.pic .w{position:absolute;z-index:2}',
      '#lxps-fest-ov .sd{position:absolute;z-index:2;pointer-events:none;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6));top:6px;height:clamp(74px,12.5vh,112px);width:auto}',
      '#lxps-fest-ov .sd.l{left:14px}#lxps-fest-ov .sd.r{right:78px}',
      '@media (min-width:1260px) and (min-height:720px) and (min-aspect-ratio:3/2){#lxps-fest-ov .has-sd .fb{padding-left:calc(13.5% + 8px);padding-right:calc(13.5% + 8px)}#lxps-fest-ov .sd{top:auto;bottom:clamp(74px,11vh,112px);height:auto;width:15.5%;max-height:62vh;object-position:50% 100%}#lxps-fest-ov .sd.l{left:0}#lxps-fest-ov .sd.r{right:4px;width:13.6%}}',
      '@media (max-aspect-ratio:1/1){#lxps-fest-ov .has-sd .fh{padding-left:96px;padding-right:96px}#lxps-fest-ov .sd{height:84px}#lxps-fest-ov .sd.r{right:62px;top:62px;height:70px}}',
      '@media (max-width:760px),(max-height:520px){#lxps-fest-ov .has-sd .fh{padding-left:16px;padding-right:62px}#lxps-fest-ov .sd{display:none}}',
      '#lxps-fest-ov .fd{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;font-size:18px;font-weight:900;color:#ffe9b8}',
      '#lxps-fest-ov .fd button{min-height:44px;padding:4px 16px;border-radius:12px;border:2px solid #ffd97a;background:rgba(15,90,60,.95);color:#fff;font:inherit;cursor:pointer}#lxps-fest-ov .fd button.on{background:#ffd97a;color:#4a2100}',
      '#lxps-fest-ov .c .d{align-self:flex-start;font-size:18px;font-weight:900;line-height:1.25;color:#fff;background:#a5202f;border-radius:10px;padding:1px 10px}',
      '#lxps-fest-ov .c.big .d{position:absolute;left:6px;top:5px;background:#0f6a45;font-size:20px}',
      '#lxps-fest-ov .c .i{display:flex;gap:4px;align-items:center;justify-content:center;flex:1 1 auto;min-height:0}',
      '#lxps-fest-ov .c .i img{height:clamp(42px,7.2vh,62px);width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(90,40,0,.4))}',
      '#lxps-fest-ov .c.big .i img{height:clamp(66px,11.4vh,98px)}',
      '#lxps-fest-ov .c .t{font-size:18px;font-weight:900;line-height:1.2}',
      '#lxps-fest-ov .c.big .t{font-size:clamp(20px,2.8vh,24px)}',
      '#lxps-fest-ov .c.now{outline:5px solid #fff;outline-offset:1px;animation:lxfNow 1.5s ease-in-out infinite}',
      /* ★ v5.890.0(老師 12-26「聖誕登入領過的格子變淡」)領過的整格變淡,紅色打勾章維持清楚;今天剛領的先亮著蓋章,蓋完再變淡 */
      '#lxps-fest-ov .c,#lxps-fest-ov .c .cb,#lxps-fest-ov .c .i,#lxps-fest-ov .c .t,#lxps-fest-ov .c .d{transition:opacity .6s ease,background-color .6s ease,border-color .6s ease,box-shadow .6s ease}',
      '#lxps-fest-ov .c.got:not(.new){background:#efe5d6;border-color:#d8c8ae;box-shadow:none}',
      '#lxps-fest-ov .c.got:not(.new) .cb{opacity:.24}#lxps-fest-ov .c.got:not(.new) .i{opacity:.38}#lxps-fest-ov .c.got:not(.new) .t,#lxps-fest-ov .c.got:not(.new) .d{opacity:.6}',
      '#lxps-fest-ov .c .st{position:absolute;right:4px;top:4px;width:clamp(50px,8vh,68px);height:clamp(50px,8vh,68px);transform:rotate(-12deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}',
      
      '#lxps-fest-ov .c.new .st{opacity:0}#lxps-fest-ov .c.new .st .ck{stroke-dasharray:1;stroke-dashoffset:1}',
      '#lxps-fest-ov .c.new.go .st{opacity:1;animation:lxfSt .42s cubic-bezier(.5,0,.75,.6) both}#lxps-fest-ov .c.new.go .st .ck{animation:lxfCk .3s ease-out .3s both}',
      '#lxps-fest-ov .c.new.hit{animation:lxfHit .34s ease-out}#lxps-fest-ov .c.new.now.hit{animation:lxfHit .34s ease-out,lxfNow 1.5s ease-in-out .34s infinite}#lxps-fest-ov .c.new.hit .i{animation:lxfPop .6s cubic-bezier(.3,1.5,.5,1) .16s both}',
      '#lxps-fest-ov .bst{position:absolute;z-index:4;pointer-events:none;aspect-ratio:1/1;transform:translate(-50%,-50%)}#lxps-fest-ov .bst i{position:absolute;display:block;will-change:transform,opacity}#lxps-fest-ov .bst svg{display:block;width:100%;height:100%;overflow:visible}',
      '#lxps-fest-ov .bst .ring{inset:0;border-radius:50%;box-shadow:0 0 0 3px rgba(255,236,170,.95),0 0 18px 6px rgba(255,200,90,.7),inset 0 0 14px 4px rgba(255,240,190,.7);animation:lxfRing .62s ease-out both}#lxps-fest-ov .bst .ring.b{animation:lxfRing .8s ease-out .1s both}',
      '#lxps-fest-ov .bst .glow{inset:-60%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,250,220,.95),rgba(255,214,110,.5) 45%,rgba(255,214,110,0));animation:lxfGlow .5s ease-out both}',
      '#lxps-fest-ov .bst .pt{filter:drop-shadow(0 0 3px rgba(20,60,120,.75));animation:lxfPt 1.1s cubic-bezier(.12,.7,.3,1) both}',
      '@media (prefers-reduced-motion:reduce){#lxps-fest-ov .c.new.go .st,#lxps-fest-ov .c.new.hit,#lxps-fest-ov .c.new.hit .i,#lxps-fest-ov .c.new.go .st .ck{animation:none}#lxps-fest-ov .c.new.go .st .ck{stroke-dashoffset:0}}',
      '#lxps-fest-ov .c .w{position:absolute;left:4px;right:4px;bottom:4px;border-radius:10px;padding:3px 4px;background:rgba(20,60,110,.94);color:#fff;font-size:18px;font-weight:800;line-height:1.2}',
      '#lxps-fest-ov .ff{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 18px;padding:clamp(6px,1.2vh,12px) 16px clamp(8px,1.6vh,16px);background:linear-gradient(0deg,rgba(20,4,8,.88),rgba(20,4,8,.55))}',
      '#lxps-fest-ov .fm{flex:1 1 320px;font-size:clamp(18px,2.9vh,26px);font-weight:900;line-height:1.35;color:#fff6da;text-align:center;text-shadow:0 2px 4px rgba(0,0,0,.8)}',
      '#lxps-fest-ov .fm small{display:block;font-size:18px;font-weight:700;color:#ffe4ac}',
      '#lxps-fest-ov .fo{flex:none;min-width:150px;min-height:52px;padding:8px 26px;border:3px solid #fff0b0;border-radius:999px;background:linear-gradient(180deg,#ffdf79,#f2a42d);color:#4a2100;font-size:clamp(22px,3vh,28px);font-weight:900;cursor:pointer;font-family:inherit}',
      '#home-fest-btn{position:absolute;top:180px;right:26px;z-index:40;display:none;align-items:center;gap:10px;padding:8px 24px 8px 14px;font-family:"M PLUS Rounded 1c","Nunito",sans-serif;font-size:36px;font-weight:900;color:#fff6da;cursor:pointer;background:linear-gradient(135deg,#a51f30,#6d1020 60%,#0f5a3c);border:3px solid #ffd97a;border-radius:40px;box-shadow:0 4px 16px rgba(0,0,0,.45),0 0 16px rgba(255,200,90,.5)}',
      '#home-fest-btn img{height:54px;width:auto}',
      '#home-fest-btn .n{position:absolute;top:-9px;right:-7px;width:26px;height:26px;border-radius:50%;background:#ff2d55;border:3px solid #fff}',
      '@media (orientation:landscape) and (max-height:520px){#home-fest-btn{top:200px;font-size:46px;padding:10px 26px 10px 14px}#home-fest-btn img{height:62px}#lxps-fest-ov .fc{width:min(100%,900px)}#lxps-fest-ov .fh{padding-top:6px;padding-bottom:2px}#lxps-fest-ov .fx{width:46px;height:46px;top:5px;font-size:24px}#lxps-fest-ov .ft{letter-spacing:1px}}',
      /* ★ v5.881.0(老師 12-24「打卡頁用橫式接近全畫面，不要捲動就能看到全部」)橫的螢幕:視窗鋪滿、格子平分高度 ⇒ 不用捲 */
      '@media (min-aspect-ratio:11/10){#lxps-fest-ov{padding:max(6px,env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))}#lxps-fest-ov .fc{width:min(100%,230vh);height:100%;border-width:3px;border-radius:20px}#lxps-fest-ov .fb{overflow:hidden;display:flex}#lxps-fest-ov .fg{flex:1;min-height:0;grid-template-rows:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}#lxps-fest-ov .c{min-height:0;overflow:hidden}#lxps-fest-ov .c .i,#lxps-fest-ov .c.pic .i{width:100%;height:0;min-height:0;flex:1 1 0}#lxps-fest-ov .c .i img,#lxps-fest-ov .c.pic .i img,#lxps-fest-ov .c.pic.big .i img,#lxps-fest-ov .c.pic .i.two img{height:auto;max-height:min(100%,13vh);max-width:80%}#lxps-fest-ov .c.pic .i.two img{max-width:44%}#lxps-fest-ov .c .t{flex:none;font-size:clamp(18px,2.2vh,26px)}#lxps-fest-ov .c.big .t{font-size:clamp(20px,2.7vh,32px)}#lxps-fest-ov .ff{flex-wrap:nowrap;gap:6px 14px}#lxps-fest-ov .fd{flex:none}#lxps-fest-ov .fm{flex:1 1 0;min-width:0}}',
      /* 扁長的畫面(手機橫拿、平板瀏覽器):7 欄 3 列剛好放滿,第 17 天也放大 */
      '@media (min-aspect-ratio:29/20) and (max-width:1259px),(min-aspect-ratio:29/20) and (max-height:719px){#lxps-fest-ov .fg{grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr))}#lxps-fest-ov .c[data-d="17"]{grid-column:span 2}#lxps-fest-ov .fb{padding-left:10px;padding-right:10px}}',
      '@media (min-aspect-ratio:3/2) and (max-height:520px){#lxps-fest-ov .fh{display:flex;align-items:baseline;justify-content:center;gap:12px;padding:3px 56px 3px 12px!important}#lxps-fest-ov .ft{font-size:22px}#lxps-fest-ov .fs{font-size:15px;white-space:nowrap}#lxps-fest-ov .fx{width:40px;height:40px;top:2px;right:4px;font-size:20px}#lxps-fest-ov .fb{padding:4px 8px}#lxps-fest-ov .fg{gap:5px}#lxps-fest-ov .c,#lxps-fest-ov .c.pic{border-width:2px;border-radius:10px;padding-top:0}#lxps-fest-ov .c .d,#lxps-fest-ov .c.big .d,#lxps-fest-ov .c.pic .d,#lxps-fest-ov .c.pic.big .d{position:absolute;left:0;top:0;margin:0;font-size:14px;padding:0 6px;border-radius:0 0 8px 0}#lxps-fest-ov .c .i img,#lxps-fest-ov .c.pic .i img,#lxps-fest-ov .c.pic.big .i img,#lxps-fest-ov .c.pic .i.two img{max-height:96%}#lxps-fest-ov .c .t,#lxps-fest-ov .c.big .t{font-size:15px;line-height:1.12;padding:1px 2px 2px}#lxps-fest-ov .c .st{width:36px;height:36px;right:1px;top:1px}#lxps-fest-ov .c .w{font-size:14px;left:1px;right:1px;bottom:1px;padding:1px 2px}#lxps-fest-ov .ff{padding:4px 10px;gap:8px}#lxps-fest-ov .fm{font-size:16px;line-height:1.2}#lxps-fest-ov .fm small{font-size:14px}#lxps-fest-ov .fo{min-width:92px;min-height:44px;padding:2px 14px;font-size:20px}#lxps-fest-ov .fd{gap:4px;font-size:14px}#lxps-fest-ov .fd button{padding:2px 7px}}',
      '@media (min-aspect-ratio:3/2) and (max-height:520px) and (max-width:760px){#lxps-fest-ov .c .t,#lxps-fest-ov .c.big .t{font-size:13px;line-height:1.1}#lxps-fest-ov .fs{font-size:13px}#lxps-fest-ov .fm{font-size:14px}#lxps-fest-ov .fm small{font-size:13px}#lxps-fest-ov .ff{padding:2px 8px}}',
      '@media (max-width:640px){#lxps-fest-ov .fg{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '@keyframes lxfIn{from{opacity:0}to{opacity:1}}',
      '@keyframes lxfNow{0%,100%{outline-color:#fff}50%{outline-color:#ffcf4a}}',
      '@keyframes lxfSt{0%{opacity:0;transform:rotate(14deg) scale(2.7)}50%{opacity:1;transform:rotate(-12deg) scale(.88)}75%{transform:rotate(-12deg) scale(1.1)}100%{opacity:1;transform:rotate(-12deg) scale(1)}}',
      '@keyframes lxfCk{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}',
      '@keyframes lxfHit{0%{transform:none}30%{transform:scale(.955)}65%{transform:scale(1.03)}100%{transform:none}}',
      '@keyframes lxfPop{0%{transform:none}45%{transform:scale(1.16)}100%{transform:none}}',
      '@keyframes lxfRing{from{opacity:1;transform:scale(.55)}to{opacity:0;transform:scale(2.5)}}',
      '@keyframes lxfGlow{from{opacity:.95;transform:scale(.4)}to{opacity:0;transform:scale(1.25)}}',
      '@keyframes lxfPt{0%{opacity:0;transform:translate(0,0) scale(.3)}14%{opacity:1}62%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }
  function icon(id){
    var it = ITEM[id] || {}, u = it.imgAlt || it.img || '';
    if(!u){ try{ u = W._bpItemImgUrl(id); }catch(_){} }
    return '<img src="' + esc(u) + '" alt="" draggable="false"' + (it.imgAlt ? ' data-want="' + esc(it.img) + '"' : '') + '>';
  }
  /* 專屬圖還沒到(或載不到)⇒ 先用現有的圖;真的載得到才換上去 */
  function upgrade(root){
    Array.prototype.forEach.call(root.querySelectorAll('img[data-want]'), function(el){
      var im = new Image(), u = el.getAttribute('data-want'); el.removeAttribute('data-want');
      im.onload = function(){ el.src = u; }; im.src = u;
    });
  }
  function itemText(items){ return (items || []).map(function(x){ return ((ITEM[x.id] || {}).name || x.name || x.id) + '×' + (+x.n).toLocaleString('en-US'); }).join('、'); }
  var STAMP = '<svg class="st" viewBox="0 0 100 100" aria-label="已領"><circle cx="50" cy="50" r="44" fill="#fff8e8" fill-opacity=".9" stroke="#c51f36" stroke-width="7"/><circle cx="50" cy="50" r="35" fill="none" stroke="#c51f36" stroke-width="2.5"/><path class="ck" pathLength="1" d="M29 51l15 16 29-33" fill="none" stroke="#c51f36" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var WHY = { soon:'準備中，之後自動補領', full:'背包滿了，用掉一些再領', wait:'下次登入自動補領', net:'下次登入自動補領' };
  var ERR = { net:'網路還沒確認成功，今天的簽到先保留。', clock:'還沒確認到正確時間，今天的簽到先保留。', save:'雲端存檔現在沒有成功，今天的簽到先保留。',
              wait:'存檔還在讀取中，請等一下再試。', closed:'活動目前沒有開放。', switched:'帳號已經切換，請重新打開。' };
  function close(){ _tm.forEach(clearTimeout); _tm = []; var o = document.getElementById('lxps-fest-ov'); if(o) o.remove(); }
  /* v = { cur, best, got:{}, pend:{}, news:{格:1}, msg, sub, retry:bool, title } */
  function show(id, v){
    var f = F(id), c = v.cfg || cfg(id); if(!f || !c) return null;
    css(); close(); preSnd(['open', 'stamp', 'tick', 'coin', 'big']); if(!v.mute) snd('open');
    var nowCell = v.cur > 0 && v.cur <= CELLS ? v.cur : 0, h = '', r = range(c, nowMs()), t = f.theme;
    for(var d = 1; d <= CELLS; d++){
      var its = c.rewards[d - 1].items, g = !!(v.got && v.got[d]), p = v.pend && v.pend[d];
      h += '<div class="c' + (BIG[d] ? ' big' : '') + (f.cellBg ? ' pic' : '') + (g ? ' got' : '') + (d === nowCell ? ' now' : '') + (v.news && v.news[d] ? ' new' : '') + '" data-d="' + d + '">'
        + (f.cellBg ? '<img class="cb" src="./' + esc(f.cellBg + d) + '.webp" alt="" draggable="false" onerror="this.remove()">' : '')
        + '<span class="d">第 ' + d + ' 天</span><span class="i' + (its.length > 1 ? ' two' : '') + '">' + its.map(function(x){ return icon(x.id); }).join('') + '</span>'
        + '<span class="t">' + its.map(function(x){ return esc(((ITEM[x.id] || {}).name || x.id) + ' ×' + (+x.n).toLocaleString('en-US')); }).join('<br>') + '</span>'
        + (g ? STAMP : (p ? '<span class="w">' + WHY[p] + '</span>' : '')) + '</div>';
    }
    var o = document.createElement('div'); o.id = 'lxps-fest-ov';
    o.style.cssText = '--a:' + t.a + ';--b:' + t.b + ';--c:' + t.c + ';--g:' + t.gold;
    o.innerHTML = '<div class="fc' + (f.sideL ? ' has-sd' : '') + '" role="dialog" aria-label="' + esc(f.title) + '">'
      + '<button type="button" class="fx" aria-label="關閉">✕</button>'
      + '<div class="fh"><div class="ft">' + esc(f.title) + '</div><div class="fs">' + idxMD(r.s) + '～' + idxMD(r.e) + '　'
      + (c.mode === 'total' ? '累積登入越多天，領越多禮物，漏一天也沒關係' : '連續登入越多天，禮物越豐富') + '</div></div>'
      + '<div class="fb"><div class="fg">' + h + '</div></div>'
      + (f.sideL ? '<img class="sd l" src="./' + esc(f.sideL) + '" alt="" onerror="this.remove()">' : '') + (f.sideR ? '<img class="sd r" src="./' + esc(f.sideR) + '" alt="" onerror="this.remove()">' : '')
      + '<div class="ff">' + (v.pvDays || '') + '<div class="fm">' + esc(v.msg || '') + (v.sub ? '<small>' + esc(v.sub) + '</small>' : '') + '</div>'
      + '<button type="button" class="fo">' + (v.retry ? '再試一次' : '確定') + '</button></div></div>';
    document.body.appendChild(o);
    upgrade(o);
    var bg = new Image(); bg.className = 'fbg'; bg.alt = '';
    bg.onload = function(){ o.firstChild.insertBefore(bg, o.firstChild.firstChild); }; bg.src = './' + f.loginBg;   // 沒有底圖 ⇒ 用漸層底
    o.querySelector('.fx').onclick = function(){ sfx('sfx-cancel', 0.4); close(); };
    o.querySelector('.fo').onclick = function(){ sfx('sfx-confirm', 0.5); if(v.retry) openBy(id); else close(); };
    try{
      var b = o.querySelector('.fb'), n = o.querySelector('.c.new') || o.querySelector('.c.now');
      if(n && b.scrollHeight > b.clientHeight + 4) b.scrollTop = Math.max(0, n.offsetTop - b.offsetTop - 8);
    }catch(_){}
    return o;
  }
  function showResult(out){
    var id = out.id, c = out.cfg || cfg(id), again = !!document.getElementById('lxps-fest-ov');   // 玩家自己按開的 ⇒ 視窗已經在，開啟聲不響第二次
    if(out.err && !out.gotMap){
      snd('err');
      var st = S.stat[out.uid] || {};
      return show(id, { cur:st.cur || 0, got:st.got || {}, pend:{}, msg: ERR[out.err] || ERR.net, sub: out.err === 'closed' ? '' : '什麼都沒有扣，按「再試一次」就好。', retry: out.err !== 'closed' && out.err !== 'switched', mute:true });
    }
    var news = {}, all = []; out.got.forEach(function(x){ news[x.d] = 1; all = all.concat(x.items); });
    var msg, sub = '', head = c.mode === 'total' ? '累積登入第 ' : '連續登入第 ';
    if(out.late) msg = all.length ? '補領成功！獲得 ' + itemText(all) : '活動已經結束，謝謝你的參與！';
    else if(all.length) msg = head + out.cur + ' 天！獲得 ' + itemText(all);
    else if(out.newDay) msg = head + out.cur + ' 天，今天打勾成功！';
    else msg = head + out.cur + ' 天，今天已經簽到了。';
    if(all.length && out.saved === false) sub = '禮物已經拿到，雲端存檔稍後會自動補存，請先不要關掉遊戲。';
    else if(!out.late && out.cur < CELLS){
      var nx = 0; for(var d = out.cur + 1; d <= CELLS; d++) if(!out.gotMap[d]){ nx = d; break; }
      sub = (nx ? '再登入 ' + (nx - out.cur) + ' 天可以領：' + itemText(c.rewards[nx - 1].items) + '。' : '')
          + (c.mode === 'streak' ? '漏一天會從第 1 天重算，領過的禮物都還在。' : '漏一天也不會重算。');
    }
    var o = show(id, { cfg:c, cur:out.cur, got:out.gotMap, pend:out.pend, news:news, msg:msg, sub:sub, mute:again });
    if(o && all.length) stampAll(o, again ? 150 : 480);
    return o;
  }
  /* GM/後台預覽:不讀不寫任何人的資料、不發獎 */
  function preview(id, opt){
    opt = opt || {}; var f = F(id); if(!f) return;
    var c = opt.cfg ? merge(f, opt.cfg) : cfg(id), day = Math.max(1, Math.min(CELLS, opt.day || 3)), got = {}, again = !!document.getElementById('lxps-fest-ov');
    for(var i = 1; i <= day; i++) got[i] = 1;
    var nw = {}; nw[day] = 1;
    var o = show(id, { cfg:c, cur:day, mute:again, got:got, pend:{}, news:nw, msg:(c.mode === 'total' ? '累積' : '連續') + '登入第 ' + day + ' 天！獲得 ' + itemText(c.rewards[day - 1].items), sub:'GM 預覽：只看畫面，不會簽到，也不會發獎。',
      pvDays: '<div class="fd">預覽：' + [1, 3, 7, 10, 17].map(function(n){ return '<button type="button" data-pv="' + n + '"' + (n === day ? ' class="on"' : '') + '>第 ' + n + ' 天</button>'; }).join('') + '</div>' });
    if(o) Array.prototype.forEach.call(o.querySelectorAll('[data-pv]'), function(b){ b.onclick = function(){ sfx('sfx-sel', 0.5); preview(id, { cfg:opt.cfg, day:+b.getAttribute('data-pv') }); }; });
    if(o){ o.style.zIndex = '2147483600'; stampAll(o, again ? 200 : 480); }                       // 要蓋在 GM 後台上面
    return o;
  }
  /* 玩家按入口鈕 */
  function openBy(id){
    var uid = uidNow();
    if(isGM()) return preview(id);
    if(!uid || S.busy) return;
    S.busy = true;
    show(id, { cur:(S.stat[uid] || {}).cur || 0, got:(S.stat[uid] || {}).got || {}, pend:{}, msg:'簽到確認中…' });
    checkin(id, uid).then(function(out){ S.busy = false; mark(out); if(uidNow() === uid && document.getElementById('lxps-fest-ov')) showResult(out); else if(uidNow() !== uid) close(); syncBtn(); });
  }

  /* ── 首頁入口 ── */
  function loginFest(){ for(var i = 0; i < FESTS.length; i++){ var c = cfg(FESTS[i].id); if(c.login && activeC(c)) return FESTS[i]; } return null; }
  function syncBtn(){
    try{
      var b = document.getElementById('home-fest-btn'), f = loginFest(), uid = uidNow(), on = !!(f && uid && W._progressLoaded === true);
      if(!on){ if(b) b.style.display = 'none'; return; }
      if(!b){
        var ov = document.getElementById('overlay'); if(!ov) return;
        css(); b = document.createElement('div'); b.id = 'home-fest-btn'; b.setAttribute('role', 'button');
        b.onclick = function(){ sfx('sfx-sel', 0.6); openBy(b.dataset.f); };
        ov.appendChild(b);
      }
      if(b.dataset.f !== f.id){ b.dataset.f = f.id; b.innerHTML = icon(cfg(f.id).rewards[9].items[0].id) + '<span>' + esc(f.title.replace('每日登入', '登入禮')) + '</span><i class="n"></i>'; upgrade(b); }
      b.style.display = 'flex';
      var st = S.stat[uid], done = isGM() || !!(st && st.today === idxYmd(dayIdx(nowMs())));
      b.querySelector('.n').style.display = done ? 'none' : 'block';
    }catch(_){}
  }

  /* ── 自動打開:登入後讀檔完成、首頁或冒險主畫面沒有別的視窗蓋著(連續 3 次確認),每天第一次 ──
     本機記號只用來「今天已經跳過就不再自動跳」,有沒有資格一律問雲端。 */
  function dk(uid){ return 'lxps_fest_seen_' + uid; }
  function ver(id){ return season(id) + '_' + idxYmd(dayIdx(nowMs())) + '_' + (itemReady('summon_ticket_xmas_courier', 1) === 'soon' ? 0 : 1); }   // 道具一開放 ⇒ 同一天也會再檢查一次補領
  function mark(out){ if(out && (!out.err || out.err === 'closed') && out.uid) lsSet(dk(out.uid), ver(out.id)); }
  function idle(){
    try{
      if(document.visibilityState && document.visibilityState !== 'visible') return false;
      if(!(W._progressLoaded === true && W._cloudLoadDone === true)) return false;
      if(W._lxpsTabYielded || W._kickedFromSession || W._lxpsStaleBlocked || W._authoritativeReloadTriggered) return false;
      var pts = [[0.5, 0.5], [0.3, 0.42], [0.7, 0.6]];
      for(var i = 0; i < pts.length; i++){
        var el = document.elementFromPoint(innerWidth * pts[i][0], innerHeight * pts[i][1]);
        if(!el || !el.closest || !el.closest('#overlay, #adventure-overlay')) return false;
      }
      return !(typeof _advExchBlocked === 'function' && _advExchBlocked());
    }catch(_){ return false; }
  }
  function autoTarget(){                                      // 活動中,或剛結束 30 天內(補領「準備中」的格子)
    for(var i = 0; i < FESTS.length; i++){
      var c = cfg(FESTS[i].id); if(!c.login || c.on === 'off') continue;
      var r = range(c, nowMs());
      if(activeC(c) || (r.t > r.e && r.t - r.e <= LATE_DAYS)) return FESTS[i].id;
    }
    return '';
  }
  var _ok = 0;
  function tick(){
    try{
      var uid = uidNow();
      if(!uid || S.busy || S.wait || isGM() || isToolTab() || W._lxpsFestNoAuto === true){ _ok = 0; return; }
      var id = autoTarget(); if(!id){ _ok = 0; return; }
      var v = ver(id); if(lsGet(dk(uid)) === v && S.stat[uid]) return;
      var tr = S.tried[uid] || (S.tried[uid] = { v:'', n:0, at:0 });
      if(tr.v !== v){ tr.v = v; tr.n = 0; tr.at = 0; }
      if(tr.n >= 6 || Date.now() - tr.at < 60000) return;
      _ok = idle() ? _ok + 1 : 0; if(_ok < 3) return;
      _ok = 0; tr.n++; tr.at = Date.now(); S.busy = true;
      checkin(id, uid).then(function(out){
        S.busy = false; mark(out); syncBtn();
        if(!out.err) tr.n = 99;
        if(!(out.newDay || out.got.length)) return;           // 今天在別台簽過、或沒有新東西 ⇒ 不跳
        /* 發完了,等畫面空下來再給他看 */
        S.wait = setInterval(function(){
          if(uidNow() !== uid){ clearInterval(S.wait); S.wait = 0; return; }
          if(!idle()) return;
          clearInterval(S.wait); S.wait = 0; showResult(out);
        }, 700);
      });
    }catch(e){ S.busy = false; try{ console.warn('[節慶活動]', e); }catch(_){} }
  }

  /* ── 啟動:登入後監聽雲端設定(GM 一改,學生端很快生效);換日、換帳號定時檢查 ── */
  var _wUid = '', _un = null, _n = 0;
  function watch(){
    var uid = uidNow();
    if(uid === _wUid || (uid && typeof W._fbFestWatch !== 'function')) return;
    if(_un){ try{ _un(); }catch(_){} _un = null; }
    if(_wUid) close();                                   // 換帳號 ⇒ 上一位的視窗不留
    _wUid = uid;
    if(uid) _un = W._fbFestWatch(function(d){ setCloud(d); }, function(){ setTimeout(function(){ if(_wUid === uid) _wUid = ''; }, 60000); });
  }
  setInterval(function(){ watch(); tick(); if(++_n % 4 === 0) syncBtn(); if(_n % 20 === 0) refreshLook(); }, 1500);
  S.vis = (W._lxpsFestCover() || {}).k || '';                 // 首頁封面程式開機時自己會來問
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refreshLook); else refreshLook();

  W._lxpsFest = {
    list: function(){ return FESTS.map(function(f){ return { id:f.id, name:f.name, icon:f.icon, stageCount:f.stageCount || 0 }; }); },
    items: ITEMS.map(function(x){ return { id:x.id, name:x.name, max:x.max }; }), cells: CELLS,
    active:active, season:season, dayNo:dayNo, cfg:cfg, stageOpen:stageOpen, stageDay:stageDay, stageLastDay:stageLastDay, heroReady:heroReady, today:today, canGrant:canGrant, grant:grant,
    defaults: function(id){ var f = F(id); return f ? merge(f, null) : null; },
    clean: function(id, o){ var f = F(id); return f ? merge(f, o) : null; },
    range: function(id, ms){ var c = cfg(id); return c ? range(c, ms || nowMs()) : null; },
    progress: progress, preview: preview, open: openBy, close: close, snd: snd, preSnd: preSnd, setCloud: setCloud, giveGift: giveGift,
    _t: { S:S, SND:SND, checkin:checkin, range:range, merge:merge, mdOk:mdOk, ymdOk:ymdOk, openDateOk:function(o){ return openDateOk(merge(F(o.id), o)); }, idxYmd:idxYmd, tick:tick, showResult:showResult, idle:idle }
  };
})();
