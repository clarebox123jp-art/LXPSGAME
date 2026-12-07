/* 小英雄大對抗 — 木柵秘林迷宮連接層 muzha_bridge.js(v5.596.0)
   載入順序:game_adv.js、mainstory.js 之後(要用 BACKPACK_ITEM_DEF / SHOP_PRODUCTS / backpackAdd 等)。
   載入失敗只影響木柵秘林迷宮(入口不出現),遊戲其餘照常。 */
// ════════════════════════════════════════════════════════════════════════════
// ★★★ v5.594.0 木柵秘林迷宮(即時動作肉鴿,遊戲本體在 muzha/index.html)★★★
//   老師 2026-12-07:「做好後入口放在故事冒險模式的木柵關卡下方新增一個,目前只開放給 GM 測試。
//                    GM 選單有開關勾選是否開放給學生。」
//   ① 入口 #adv-muzha-btn(index.html 木柵防衛戰下方):GM 一律看得到;學生要等雲端開關打開才看得到。
//   ② 開關存 gameConfig/stageGates 的 muzhaOpen 欄位(沿用關卡閘門那份文件,GM 可寫、登入者可讀,免改規則)。
//      ⚠ 與其他關卡相反,這裡是 fail-closed:讀不到/沒有這個欄位 = 不開放(新功能寧可晚開,不可提早漏給學生)。
//   ③ 秘林種子 = 背包道具 mz_seed_1/2/3(★/★★/★★★,掉落比例 70/25/5);種下時自選題庫、解謎、獎勵(老師選甲案)。
//      來源:冒險小怪 3%、冒險 BOSS 10%、木柵防衛戰 BOSS 20%(都乘掉寶倍率)、迷宮內掉落;所有掉落合計每天最多 3 顆。
//      超商一顆 10,000 知識幣、每週限 5 顆。每天/每週次數都用雲端領取記號 _fbClaimEvent 計(換裝置、舊存檔都蓋不掉)。
//   ④ 每天前 3 局正式獎勵全額、之後減半(開局時用 _fbClaimEvent('mzRun') 拿號碼);同一局只入帳一次(_fbClaimEvent('mzPay')).
//   ⑤ 迷宮頁用同站 iframe 開,經 window._mzBridge 呼叫這裡的函式拿種子、入帳獎勵,不直接碰存檔。
// ════════════════════════════════════════════════════════════════════════════
(function(){
  var W = window;
  var MZ_VER = 'v5.604.0';   // ★ v5.604.0 迷宮地圖立體化(竹叢擋人、矮障礙/裂縫要跳、樹冠前景遮擋) ｜   // ★ v5.596.0 迷宮第一批 8 位英雄＋編組只放行已擁有＋已開放(_mzBridge.heroes)
  W._muzhaOpen = false;   // 雲端 gameConfig/stageGates.muzhaOpen === true 才對學生開放
  W._mzIsGM = function(){ try{ return typeof W._isAdminUser === 'function' && !!W._isAdminUser(); }catch(_){ return false; } };
  W._mzOpenForMe = function(){ return W._mzIsGM() || W._muzhaOpen === true; };
  W._mzRefreshEntry = function(){
    try{
      var b = document.getElementById('adv-muzha-btn'); if(!b) return;
      var on = W._mzOpenForMe();
      b.style.display = on ? '' : 'none';
      var t = document.getElementById('adv-muzha-gmtag');
      if(t) t.style.display = (on && W._muzhaOpen !== true) ? '' : 'none';
    }catch(_){}
  };
  setInterval(W._mzRefreshEntry, 1500);
  // GM 寫開關(只寫 muzhaOpen 與時間/操作者,merge 不動其他關卡閘門欄位)→ Promise<bool>
  W._fbSetMuzhaOpen = function(on){
    return new Promise(function(resolve){
      try{
        var F = W._fbFns;
        if(!(F && F.setDoc && F.doc && W._fbDb) || !W._mzIsGM()){ resolve(false); return; }
        var by = '';
        try{ by = (W._fbAuth && W._fbAuth.currentUser && W._fbAuth.currentUser.email) || ''; }catch(_){}
        F.setDoc(F.doc(W._fbDb, 'gameConfig', 'stageGates'), { muzhaOpen: !!on, muzhaUpdatedAt: Date.now(), muzhaUpdatedBy: by }, { merge: true })
          .then(function(){ W._muzhaOpen = !!on; W._mzRefreshEntry(); resolve(true); })
          .catch(function(){ resolve(false); });
      }catch(_){ resolve(false); }
    });
  };

  // ── 秘林種子道具 ──
  var SEED_DESC = '木柵秘林迷宮用的神奇種子。到冒險關卡「🌲 木柵秘林迷宮」種下,可以自己選題庫、解謎類型、獎勵種類,一顆管整局。';
  try{
    if(typeof BACKPACK_ITEM_DEF !== 'undefined'){
      BACKPACK_ITEM_DEF['mz_seed_1'] = { name:'秘林種子 ★',     icon:'🌱', desc:SEED_DESC + '年輪 1 圈:一般難度。', type:'sell_only' };
      BACKPACK_ITEM_DEF['mz_seed_2'] = { name:'秘林種子 ★★',   icon:'🌿', desc:SEED_DESC + '年輪 2 圈:敵人血量 +25%,正式獎勵 +50%。', type:'sell_only' };
      BACKPACK_ITEM_DEF['mz_seed_3'] = { name:'秘林種子 ★★★', icon:'🌳', desc:SEED_DESC + '年輪 3 圈:敵人血量 +50%,正式獎勵 +100%。', type:'sell_only' };
    }
    if(typeof SHOP_PRODUCTS !== 'undefined' && !SHOP_PRODUCTS.some(function(p){ return p && p.id === 'mz_seed'; })){
      SHOP_PRODUCTS.push({ id:'mz_seed', name:'秘林種子(隨機年輪)', icon:'🌱',
        desc:'木柵秘林迷宮用的種子,買到的年輪隨機:★ 70%、★★ 25%、★★★ 5%。種下時自己選題庫、解謎、獎勵。每週限購 5 顆(每週一早上 8 點重置)。',
        price:10000, stock:'每週5個', weeklyLimit:5 });
    }
  }catch(_eDef){ console.warn('[木柵秘林] 道具定義失敗', _eDef); }
  W._mzRollStar = function(){ var p = Math.random(); return p < 0.05 ? 3 : (p < 0.30 ? 2 : 1); };
  W._mzSeedCounts = function(){ var o = [0,0,0]; try{ for(var i = 1; i <= 3; i++) o[i-1] = backpackGet('mz_seed_' + i) || 0; }catch(_){} return o; };
  // 台灣日期(早上 8 點換日,與超商同口徑)/ 本週一日期
  //   台灣早上 8 點 = UTC 0 點 ⇒「早上 8 點換日」的台灣日期剛好就是 UTC 日期
  W._mzDayKey = function(){ try{ if(typeof W._lxpsGetGameDayKey === 'function'){ var k = W._lxpsGetGameDayKey(); if(k) return String(k).replace(/-/g, ''); } }catch(_){} return new Date().toISOString().slice(0, 10).replace(/-/g, ''); };
  W._mzWeekKey = function(){
    try{ if(typeof _getShopWeeklyKey === 'function'){ var k = _getShopWeeklyKey(); if(k) return String(k).replace(/[^0-9A-Za-z]/g, ''); } }catch(_){}
    var d = new Date(); var day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() - day + 1);
    return d.toISOString().slice(0, 10).replace(/-/g, '');
  };
  // 依序領 name 的第 1..max 號,拿到就回號碼;全部已領回 0;雲端失敗回 -1
  async function _claimSlot(name, prefix, max, keepDays){
    if(typeof W._fbClaimEvent !== 'function') return -1;
    for(var i = 1; i <= max; i++){
      var r = await W._fbClaimEvent(name, prefix + '_' + i, keepDays);
      if(r && r.ok) return i;
      if(!r || r.error) return -1;
    }
    return 0;
  }
  W._mzSeedDropBusy = false;
  // 掉種子(冒險小怪/BOSS/迷宮內共用):每天最多 3 顆。回傳 Promise<star|0>
  W._mzGrantDropSeed = async function(srcLabel){
    var n = await _claimSlot('mzSeedDrop', W._mzDayKey(), 3, 3);
    if(n <= 0) return 0;
    var star = W._mzRollStar();
    try{ backpackAdd('mz_seed_' + star, 1, '秘林種子掉落-' + (srcLabel || '')); }catch(_){ return 0; }
    try{ if(typeof W.gameCloudSave === 'function') W.gameCloudSave(); }catch(_){}
    return star;
  };
  // 冒險關卡打贏後擲骰(kind:'mob'|'boss';mult=掉寶倍率)
  W._mzAdvSeedDrop = function(kind, mult){
    try{
      if(!W._mzOpenForMe()) return;
      var st = (typeof _adventureStage !== 'undefined') ? _adventureStage : '';
      if(!st || ['worldboss','mainstory','arena'].indexOf(st) >= 0) return;
      var m = Number(mult);
      if(!(m > 0)){
        m = ((typeof _advDropRateMult === 'function') ? _advDropRateMult() : 1)
          * ((typeof W._gameBlessingMult === 'function') ? W._gameBlessingMult() : 1);
      }
      var base = (kind === 'boss') ? (st === 'maokong' ? 0.20 : 0.10) : 0.03;
      if(Math.random() >= Math.min(0.95, base * m)) return;
      W._mzGrantDropSeed(kind === 'boss' ? 'BOSS' : '小怪').then(function(star){
        if(!star) return;
        var nm = ((typeof BACKPACK_ITEM_DEF !== 'undefined' && BACKPACK_ITEM_DEF['mz_seed_' + star]) || {}).name || '秘林種子';
        try{ setTimeout(function(){ _showInGameToast('🌱 撿到【' + nm + '】!可以到「木柵秘林迷宮」種下', '#8fe39a', 3200); }, kind === 'boss' ? 2600 : 900); }catch(_){}
        try{ if(typeof log === 'function') log('🌱 掉落了【' + nm + '】×1!已放入背包。'); }catch(_){}
      });
    }catch(_e){ console.warn('[木柵秘林] 種子掉落', _e); }
  };
  // 超商買種子(shopBuyItem 內 id==='mz_seed' 時呼叫):先拿雲端每週號碼,拿到幾顆就扣幾顆的錢
  W._mzShopBuy = async function(qty, unitPrice){
    var got = 0, stars = [];
    for(var i = 0; i < qty; i++){
      var n = await _claimSlot('mzSeedBuy', W._mzWeekKey(), 5, 10);
      if(n <= 0){ if(n < 0 && !got) return { error:true }; break; }
      got++;
    }
    if(!got) return { soldOut:true };
    _knowledgeCoins = Math.max(0, (_knowledgeCoins || 0) - unitPrice * got);
    try{ _logCoinTx(-unitPrice * got, '消費:商店-秘林種子×' + got); }catch(_){}
    for(var k = 0; k < got; k++){ var s = W._mzRollStar(); stars.push(s); backpackAdd('mz_seed_' + s, 1, '超商購買'); }
    return { ok:true, got:got, stars:stars };
  };

  // ── 開局號碼、獎勵入帳 ──
  var _runs = {};
  var RW_NAME = { kc:'知識幣', exp:'英雄經驗值之書', book:'技能升級書', forge:'研磨劑或洗鍊劑', fruit:'超越極限果實', treasure:'答題寶物', mimic:'寶箱怪金幣' };
  W._mzBridge = {
    ver: MZ_VER,
    info: function(){
      var nm = '';
      try{ nm = (typeof _playerName !== 'undefined' && _playerName) || ''; }catch(_){}
      return { gm: W._mzIsGM(), open: W._muzhaOpen === true, login: !!W._gUserId, seeds: W._mzSeedCounts(), name: nm };
    },
    // 玩家擁有的英雄(主遊戲名稱陣列);迷宮編組只讓選「已擁有＋已做進迷宮」的英雄。讀不到回 [](不放行,不回 null 免得變成全部可選)
    heroes: function(){
      try{ var a = (typeof advGetUnlockedHeroes === 'function') ? advGetUnlockedHeroes() : []; return Array.isArray(a) ? a.slice() : []; }
      catch(_){ return []; }
    },
    useSeed: function(star){
      star = Math.round(Number(star));
      if(!(star >= 1 && star <= 3)) return false;
      try{
        if((backpackGet('mz_seed_' + star) || 0) < 1) return false;
        backpackRemove('mz_seed_' + star, 1, '木柵秘林迷宮種下');
        if(typeof W.gameCloudSave === 'function') W.gameCloudSave();
        return true;
      }catch(_){ return false; }
    },
    startRun: async function(){
      var id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      var n = await _claimSlot('mzRun', W._mzDayKey(), 3, 3);
      _runs[id] = { full: n > 0, paid: false, t: Date.now() };
      return { runId: id, full: n > 0, n: n, offline: n < 0 };
    },
    gainSeed: async function(src){ return await W._mzGrantDropSeed('迷宮-' + (src || '')); },
    // F:{kc,exp,book,forge,fruit,treasure,mimic} 已含年輪倍率;half:倒下保留一半
    finish: async function(runId, F, half){
      var R = _runs[runId];
      if(!R || R.paid) return { error:true, reason:'run' };
      if(Date.now() - R.t < 120000) return { error:true, reason:'short' };   // 一局至少 2 分鐘才入帳(防直接呼叫刷獎勵)
      R.paid = true;
      var c = await (typeof W._fbClaimEvent === 'function' ? W._fbClaimEvent('mzPay', runId, 7) : Promise.resolve({ error:true }));
      if(!(c && c.ok)) return { error:true, reason:'claim' };
      var m = (R.full ? 1 : 0.5) * (half ? 0.5 : 1);
      function cap(v, mx){ v = Math.floor(Number(v) || 0); return Math.max(0, Math.min(mx, v)); }
      F = F || {};
      var kc = cap(Math.round((Number(F.kc) || 0) * m), 3000) + cap(Math.floor((F.treasure || 0) * m), 20) * 20 + cap(F.mimic, 10) * 30;
      var exp = cap((F.exp || 0) * m, 20), book = cap((F.book || 0) * m, 10), forge = cap((F.forge || 0) * m, 6), fruit = cap((F.fruit || 0) * m, 1);
      var out = [];
      try{
        if(kc > 0){ addKnowledgeCoins(kc, '木柵秘林迷宮'); out.push({ icon:'🪙', name:'知識幣', n:kc }); }
        if(exp > 0){ backpackAdd('hero_exp_book', exp, '木柵秘林迷宮'); out.push({ icon:'📗', name:'英雄經驗值之書', n:exp }); }
        if(book > 0){ backpackAdd('skill_upgrade_book', book, '木柵秘林迷宮'); out.push({ icon:'📖', name:'技能升級書', n:book }); }
        for(var i = 0; i < forge; i++){
          var g = Math.random() < 0.5 ? ['gear_grind_agent','🧪','裝備研磨劑'] : ['gear_reroll_agent','🎲','裝備洗鍊劑'];
          backpackAdd(g[0], 1, '木柵秘林迷宮'); out.push({ icon:g[1], name:g[2], n:1 });
        }
        if(fruit > 0){ backpackAdd('burst_upgrade_fruit', fruit, '木柵秘林迷宮'); out.push({ icon:'🍑', name:'超越極限果實', n:fruit }); }
        try{ if(typeof W._logActivity === 'function') W._logActivity('muzha', { run: runId, full: R.full, half: !!half, kc: kc, exp: exp, book: book, forge: forge, fruit: fruit }); }catch(_){}
        if(typeof W.gameCloudSave === 'function') W.gameCloudSave();
        try{ _syncCoinsDisplay(); }catch(_){}
      }catch(e){ console.warn('[木柵秘林] 入帳失敗', e); }
      return { ok:true, full: R.full, items: out };
    },
    close: function(){ W._mzClose(); }
  };

  // ── 開啟/關閉迷宮畫面 ──
  W._mzOpen = function(){
    try{
      if(!W._mzOpenForMe()){ _showInGameToast('🌲 木柵秘林迷宮還在準備中,敬請期待!', '#ffaa44', 3000); return; }
      if(!W._gUserId && !W._mzIsGM()){ _showInGameToast('請先登入再進入木柵秘林迷宮', '#ffaa44', 3000); return; }
      if(document.getElementById('mz-overlay')) return;
      try{ if(typeof playSfx === 'function') playSfx('sfx-sel', 0.6); }catch(_){}
      try{ if(typeof bgmStop === 'function') bgmStop(); }catch(_){}
      var ov = document.createElement('div');
      ov.id = 'mz-overlay';
      ov.style.cssText = 'position:fixed;inset:0;z-index:30000;background:#0d1a12;';
      var fr = document.createElement('iframe');
      fr.id = 'mz-frame';
      fr.setAttribute('allow', 'autoplay; fullscreen');
      fr.style.cssText = 'border:0;width:100%;height:100%;display:block;';
      fr.src = 'muzha/index.html?v=' + MZ_VER;
      ov.appendChild(fr);
      document.body.appendChild(ov);
      try{ fr.focus(); }catch(_){}
    }catch(e){ console.warn('[木柵秘林] 開啟失敗', e); }
  };
  W._mzClose = function(){
    try{ var ov = document.getElementById('mz-overlay'); if(ov) ov.remove(); }catch(_){}
    try{ _syncCoinsDisplay(); }catch(_){}
  };
})();
// ★★★ v5.594.0 木柵秘林迷宮 END ★★★
;(window._LXPS_MOD_OK || (window._LXPS_MOD_OK = {}))['muzha_bridge.js'] = 1;
