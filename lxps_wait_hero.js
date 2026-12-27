/* ★ v5.865.0(老師 12-22)「遊戲更新、讀取、下載等全畫面等待畫面時，旋轉小貓移除換成代表英雄走路小人的各種動作(同幻境迷宮首頁)，所有可以放的地方都做」
   共用等待小人：主遊戲、小遊戲(荒島/創藝…)、幻境迷宮都載這一支。
   ・小人＝玩家的代表英雄(主遊戲 window._myRepHero；還沒登入時用這台裝置上次記住的代表英雄)；沒有資料或迷宮還沒有這位英雄的動作圖 ⇒ 隨機挑一位。
   ・動作輪播跟幻境迷宮首頁一樣：正面走→正面跑→正面跳→側面走→側面跑→側面跳(每拍 0.12 秒、12 拍換一個動作)。
   ・圖：muzha/img/h_<代號>_walk|run|jump.webp(4 欄×3 列：第 0 列正面、第 2 列側面)；名字→代號讀 muzha/mz_ready.js(＋試玩名單)。
   用法：
     LXPSWaitHero.mount(容器元素, {size:160}) → 回傳 {el, stop()}
     LXPSWaitHero.replaceImg(原本小貓 img 元素, {size}) → 把小貓藏起來，在原位置放小人(小貓保留當退路：小人圖載不到就把小貓顯示回來)
   關閉：localStorage lxps_wait_hero_off=1 或 window._LXPS_WAIT_HERO_OFF=true ⇒ 不換(照舊小貓)。 */
(function(){
  'use strict';
  var W = window;   /* ★ v5.867.0 荒島等待畫面改放荒島寵物(見 PETS) */
  if(W.LXPSWaitHero) return;
  var ROOT = (function(){
    try{
      var s = document.currentScript && document.currentScript.src;
      if(s) return s.replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
    }catch(_){}
    return './';
  })();
  var LS_KEY = 'lxps_wait_rep';
  /* 主遊戲把 localStorage 包成「每個帳號各一份」(key 後面加 @@帳號)⇒ 這裡直接用原生方法存取，小遊戲／迷宮才讀得到同一筆 */
  /* 幻境迷宮則是把 Storage.prototype 整個換掉(加 mzT_ 前綴)⇒ 本檔一載入就先記下原生方法(迷宮頁裡本檔排在換掉之前) */
  var _G = null, _S = null; try{ _G = Storage.prototype.getItem; _S = Storage.prototype.setItem; }catch(_){}
  function lsGet(k){ try{ if(W.__mzRaw) return W.__mzRaw(k); return _G.call(W.localStorage, k); }catch(_){ return null; } }
  function lsSet(k, v){ try{ _S.call(W.localStorage, k, v); }catch(_){} }
  /* 跟幻境迷宮首頁同一份「有改過的圖」版本號(muzha-test/index.html VER) */
  var VER = {sword:['1219ba','1219h','1219h'],angel:'1219h',mortal:'1219h',bball:'1219h',tsuk:'1209q',manga:'1221a',beauty:'1221a',pastry:'1221a',astron:'1221a',zcg:'1221a',wfox:'1221a',bluedragon:'1221a',aso:'1221a',odin:'1221a',mazu:'1221a',alchboy:'1221a',baleng:'1221a',biyung:'1221a',blade:'1221a',mgirl:'1221a',simalao:'1221a',watan:'1221a'};
  /* 隨機備用名單(迷宮首頁抽選名單，不含還沒有高解析新圖的奧汀、媽祖) */
  var POOL = 'alchboy alchem ama angel aquar archer aries aso assn astro astron athena bajie baleng bard bball beauty biyung blade bluedragon bomber bullking bunai cancer capri catbunny catchief cg chef chiyou cleo cloud clown coder crimson cyborg dancer detainer detect dmage dolphin dragcall drama flamegirl flute fmage gemini ghostfox guanyu guard gunner hacker hadesch hellg holynec hotgirl idol image inventor itteach jiang kinder lava lavas leo libra liubei lmage lubu magician manga match mayaw mech medhorse mermaid mgirl miko milin mjj monk mortal nail necro nerd nezha nico oniking onmyo paladin pastry pharaoh phoenix pisces priest protag puppet qiongqi reaper redp robo2 sagit samurai scholar sci scorpio sheriff shroomgirl shuten simalao slimeman smith steam strat striker strong sword tamamo tangseng taurus tengu thief timemage tmage track trex tsuk twin ugod vamp viking violin virgo watan wfox windmage wood wspirit wujing wukong xiaoli xue yangjian youyou zeus zhangfei zhaoyun zhuge zhuyue zoo'.split(' ');
  /* ★ v5.867.0(老師 12-22)「荒島所有的下載、讀取的畫面，都不用代表英雄，改用各種寵物的走路動畫」「只用荒島的寵物圖」
     ⇒ 荒島的等待畫面改放荒島寵物四向走路圖 minigame/img/island_pet4_<寵物>.webp(4×4：列 0 正面、1 背面、2 朝左、3 朝右；每列 4 格走路)
     動作：正面走→朝左走→背面走→朝右走，走完一圈換下一隻寵物(隨機、不重複上一隻) */
  var PETS = 'albatross arcticfox barbet bear bluemagpie bluering capybara cloudleopard coconutcrab deer eagle empenguin firefly gull isopod jaguar leopardcat macaque macaw owl pangolin puffin sailfish salmon seaotter snowyowl spoonbill swallowtail tortoise treefrog turtle'.split(' ');
  var PET_ROWS = [0,2,1,3];
  function petSrc(k){ return ROOT + 'minigame/img/island_pet4_' + k + '.webp'; }
  function petPick(not){ var a = []; PETS.forEach(function(p){ a.push(p); a.push(p + '_cub'); }); var k; do{ k = a[Math.floor(Math.random() * a.length)]; }while(k === not && a.length > 1); return k; }
  /* 這個畫面算不算荒島：小遊戲 ?mode=island 直入、小遊戲裡荒島畫面開著，或主遊戲安裝畫面正在下載荒島資源 */
  function islandCtx(o){
    try{
      if(o && /荒島/.test(o.textContent || '')) return true;
      var L = W.location;
      if(/\/minigame\//.test(L.pathname)){
        if(/[?&]mode=island(?:&|$)/.test(L.search)) return true;
        var r = document.getElementById('island-root'); if(r && !r.classList.contains('hidden')) return true;
      }
    }catch(_){}
    return false;
  }
  var POSES = [['walk',0,'012301230123'],['run',0,'012301230123'],['jump',0,'000112223333'],['walk',2,'012301230123'],['run',2,'012301230123'],['jump',2,'000112223333']];
  var LIFT = [0,0,0,10,19,25,26,24,17,8,0,0];

  function off(){ try{ return W._LXPS_WAIT_HERO_OFF === true || lsGet('lxps_wait_hero_off') === '1'; }catch(_){ return false; } }
  function repName(){
    var n = '';
    try{ n = (W._myRepHero && W._myRepHero.name) || ''; }catch(_){}
    if(!n){ try{ n = (W.parent && W.parent !== W && W.parent._myRepHero && W.parent._myRepHero.name) || ''; }catch(_){} }
    if(!n){ try{ n = (W.top && W.top !== W && W.top._myRepHero && W.top._myRepHero.name) || ''; }catch(_){} }
    if(n){ lsSet(LS_KEY, n); return n; }
    return lsGet(LS_KEY) || '';
  }
  /* 主遊戲登入後代表英雄才知道：背景每 10 秒記一次(只寫本機，下次還沒登入的等待畫面就能用) */
  try{ setInterval(function(){ try{ if(W._myRepHero && W._myRepHero.name && lsGet(LS_KEY) !== W._myRepHero.name) lsSet(LS_KEY, W._myRepHero.name); }catch(_){} }, 10000); }catch(_){}

  var _readyP = null;
  function loadReady(){
    if(W.MZ_READY_LIST) return Promise.resolve();
    if(_readyP) return _readyP;
    _readyP = new Promise(function(res){
      var n = 0, done = function(){ if(++n >= 2) res(); };
      ['muzha/mz_ready.js','muzha/mz_ready_test.js'].forEach(function(f){
        try{ var s = document.createElement('script'); s.src = ROOT + f; s.onload = done; s.onerror = done; (document.head || document.documentElement).appendChild(s); }catch(_){ done(); }
      });
      setTimeout(res, 2500);
    });
    return _readyP;
  }
  function keyOf(name){
    var m = Object.assign({}, W.MZ_READY_LIST || {}, W.MZ_READY_TEST_LIST || {});
    if(!name) return '';
    if(m[name]) return m[name];
    var base = String(name).replace(/[（(].*$/, '').trim();   // 造型/括號別名 ⇒ 本名
    return m[base] || '';
  }
  function src(key, sheet){
    var v = VER[key]; if(v && typeof v !== 'string') v = v[['walk','run','jump'].indexOf(sheet)];
    return ROOT + 'muzha/img/h_' + key + '_' + sheet + '.webp' + (v ? '?v=' + v : '');
  }

  function mount(box, opt){
    opt = opt || {};
    var size = opt.size || 160;
    var wrap = document.createElement('div');
    wrap.className = 'lxps-wait-hero';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'position:relative;width:' + size + 'px;height:' + size + 'px;margin:0 auto;pointer-events:none;flex:none;';
    var sh = document.createElement('div');
    sh.style.cssText = 'position:absolute;left:28%;right:28%;bottom:3%;height:7%;border-radius:50%;background:rgba(0,0,0,.35);filter:blur(2px);';
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;inset:0;background:0 0/400% 300% no-repeat;transform-origin:50% 93.75%;image-rendering:auto;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45));';
    wrap.appendChild(sh); wrap.appendChild(el);
    box.appendChild(wrap);
    if(opt.pet){
      el.style.backgroundSize = '400% 400%'; el.style.transformOrigin = '50% 90%';
      var pk = '', pim = null, pt = 0, ptm = 0, pstop = false, pfail = 0;
      var pred = false; try{ pred = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(_){}
      var pNext = function(){
        pk = petPick(pk); var im = new Image();
        im.onload = function(){ if(pim !== im) return; el.style.backgroundImage = 'url("' + im.src + '")'; pDraw(); };
        im.onerror = function(){ if(pim !== im) return; if(++pfail < 4) pNext(); else if(opt.onFail){ try{ opt.onFail(); }catch(_){} } };
        pim = im; im.src = petSrc(pk);
      };
      var pDraw = function(){
        if(pstop || !pim || !pim.naturalWidth) return;
        var row = pred ? 0 : PET_ROWS[Math.floor(pt / 12) % 4], fr = pred ? 0 : pt % 4;
        el.style.backgroundPosition = (fr * 100 / 3) + '% ' + (row * 100 / 3) + '%';
        el.style.transform = 'translateY(-' + (fr % 2 ? 2 : 0) + '%)';
      };
      pNext();
      if(!pred) ptm = setInterval(function(){
        if(!wrap.isConnected){ clearInterval(ptm); ptm = 0; pstop = true; return; }
        if(document.hidden || !wrap.getClientRects().length) return;
        pt++; if(pt >= 48){ pt = 0; pNext(); return; }   // 走完一圈(四個方向)換下一隻
        pDraw();
      }, 120);
      return { el:wrap, pet:true, stop:function(){ pstop = true; if(ptm) clearInterval(ptm); ptm = 0; try{ wrap.remove(); }catch(_){} } };
    }
    var h = { key:'', images:{} }, tick = 0, timer = 0, stopped = false, failN = 0;
    var reduced = false; try{ reduced = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(_){}
    function load(sheet){
      if(!h.images[sheet]){
        var im = new Image();
        im.onerror = function(){ if(sheet === 'walk'){ failN++; if(failN < 3){ h.key = POOL[Math.floor(Math.random() * POOL.length)]; h.images = {}; } else if(opt.onFail){ try{ opt.onFail(); }catch(_){} } } };
        im.src = src(h.key, sheet); h.images[sheet] = im;
      }
      return h.images[sheet];
    }
    function draw(){
      if(stopped || !h.key) return;
      var step = reduced ? 0 : Math.floor(tick / 12) % POSES.length, t = reduced ? 1 : tick % 12;
      var p = POSES[step], sheet = p[0], row = p[1], fr = +p[2][t];
      var im = load(sheet);
      if(!reduced && t === 6) load(POSES[(step + 1) % POSES.length][0]);
      if(!im.naturalWidth){ sheet = 'walk'; row = 0; fr = 1; im = load('walk'); if(!im.naturalWidth) return; }
      if(el._src !== im.src){ el._src = im.src; el.style.backgroundImage = 'url("' + im.src + '")'; }
      el.style.backgroundPosition = (fr * 100 / 3) + '% ' + (row * 50) + '%';
      var lift = sheet === 'jump' ? LIFT[t] : 0;
      el.style.transform = 'translateY(-' + lift + '%)';
      sh.style.opacity = lift ? String(1 - lift / 40) : '1';
    }
    function start(){
      var k = keyOf(opt.name || repName());
      h.key = k || POOL[Math.floor(Math.random() * POOL.length)];
      load('walk');
      draw();
      if(!reduced) timer = setInterval(function(){ if(!wrap.isConnected){ clearInterval(timer); timer = 0; stopped = true; return; } if(document.hidden || !wrap.getClientRects().length) return; tick = (tick + 1) % (POSES.length * 12); draw(); }, 120);
    }
    loadReady().then(start, start);
    return { el:wrap, stop:function(){ stopped = true; if(timer) clearInterval(timer); timer = 0; try{ wrap.remove(); }catch(_){} } };
  }

  /* 把原本的小貓 img 換成小人：小貓藏起來留著當退路 */
  function replaceImg(img, opt){
    try{
      if(!img || off()) return null;
      if(img._lxpsWaitHero) return img._lxpsWaitHero;
      opt = opt || {};
      var r = img.getBoundingClientRect ? img.getBoundingClientRect() : null;
      var size = opt.size || (r && r.width > 20 ? Math.round(Math.max(r.width, r.height)) : 0) || parseInt(img.style.width, 10) || 160;
      var holder = document.createElement('span');
      holder.style.cssText = 'display:inline-block;vertical-align:middle;';
      img.parentNode.insertBefore(holder, img);
      var oldDisp = img.style.display;
      img.style.display = 'none';
      var w = mount(holder, { size:size, pet:opt.pet !== undefined ? opt.pet : islandCtx(null), onFail:function(){ img.style.display = oldDisp; try{ holder.remove(); }catch(_){} } });
      img._lxpsWaitHero = w;
      return w;
    }catch(_){ return null; }
  }

  /* ── 自動偵測：各遊戲的全畫面等待畫面(id 固定)出現時，自動放小人；畫面關掉小人跟著停 ──
     icon：原本的圖示(🔄/🔎/🎮/⏳/小貓)藏起來，小人放它的位置；into：沒有圖示的畫面，小人放在卡片最上面；
     float：內容會整個被換字的畫面(迷宮 #load)，小人浮在畫面中間偏上 */
  function vis(el){ try{ if(!el.getClientRects().length) return false; var cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; }catch(_){ return false; } }
  function emo(root, ch){ var a = root.querySelectorAll('div'); for(var i = 0; i < a.length; i++){ if(a[i].children.length === 0 && a[i].textContent.trim() === ch) return a[i]; } return null; }
  function vh(n, f){ return Math.max(64, Math.min(n, Math.round((W.innerHeight || 800) * f))); }
  var RULES = [
    /* 主遊戲 */
    { id:'lxps-loading-overlay', img:'#lxps-loading-cat', size:function(){ return vh(170, .26); } },
    { id:'lxps-entry-upd', icon:function(o){ return emo(o, '🔄'); }, size:function(){ return vh(170, .26); } },
    { id:'boot-loader', into:'.boot-loader-card', size:function(){ return vh(140, .2); } },
    { id:'lxvg-ov', icon:function(o){ var i = o.querySelector('#lxvg-ico'); return i && /^(🔎|⏳|🔄|📥|⬇️?)$/.test(i.textContent.trim()) ? i : null; }, size:function(){ return vh(130, .18); }, live:true },
    { id:'_pwa-install-overlay', icon:function(o){ return emo(o, '🎮'); }, size:function(){ return vh(150, .22); } },
    { id:'lxps-od-card', into:'', size:function(){ return vh(120, .18); } },
    { id:'mz-overlay', behind:'iframe', size:function(){ return vh(200, .3); } },
    /* 小遊戲(荒島/創藝/設計師) */
    { id:'mg-boot', into:':scope > div', size:function(){ return vh(150, .24); } },
    { id:'isl-direct-veil', icon:function(o){ return o.querySelector('.dot'); }, size:function(){ return vh(160, .26); } },
    { id:'mg-boot-upd', icon:function(o){ return emo(o, '🔄'); }, size:function(){ return vh(170, .26); } },
    { id:'loading', img:'img', size:function(){ return vh(170, .26); } },
    { id:'isl-preload', pet:true, into:'.box', size:function(){ return vh(130, .2); } },
    { id:'isl-install', pet:true, into:':scope > div', size:function(){ return vh(110, .16); } },
    /* 幻境迷宮(試玩版) */
    { id:'load', img:'section > img', float:true, size:function(){ return vh(170, .24); } },
    { id:'mpWaitBox', into:'', size:function(){ return vh(140, .22); } }
  ];
  function applyRule(R){
    var o = document.getElementById(R.id); if(!o) return;
    var st = o._lxpsWH;
    var on = vis(o);
    var pet = !!R.pet || islandCtx(o);
    /* 同一個畫面從「下載主遊戲」換到「下載荒島資源」(或反過來)⇒ 小人／寵物收掉重放 */
    if(on && st && st.w && !!st.w.pet !== pet){ st.w.stop(); if(st.icon) st.icon.style.display = st.disp; try{ st.box && st.box.remove(); }catch(_){} o._lxpsWH = st = null; }
    if(R.img && on){ var im0 = o.querySelector(R.img); if(im0 && im0._lxpsWaitHero && !!im0._lxpsWaitHero.pet !== pet){ im0._lxpsWaitHero.stop(); im0._lxpsWaitHero = null; im0.style.display = ''; } }
    if(R.img){
      var im = o.querySelector(R.img);
      if(im && st && st.box){ st.w.stop(); try{ st.box.remove(); }catch(_){} o._lxpsWH = st = null; }   // 迷宮下載畫面出現 ⇒ 浮動小人收掉、改換小貓
      if(im && on){ if(!im._lxpsWaitHero) replaceImg(im, { size:R.size(), pet:pet }); return; }
      if(im) return;
    }
    if(R.float){
      if(on){
        if(!st || !st.w.el.isConnected){
          var box = document.createElement('div');
          var z = 0; try{ z = parseInt(getComputedStyle(o).zIndex, 10) || 0; }catch(_){}
          box.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,calc(-100% - 34px));z-index:' + (z + 1) + ';pointer-events:none;';
          document.body.appendChild(box);
          o._lxpsWH = st = { w:mount(box, { size:R.size(), pet:pet }), box:box };
        }
        st.box.style.display = '';
      } else if(st){ st.w.stop(); try{ st.box.remove(); }catch(_){} o._lxpsWH = null; }
      return;
    }
    if(R.behind){
      if(st || !on) return;
      var fr = o.querySelector(R.behind); if(!fr) return;
      var hb = document.createElement('div');
      hb.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:0;pointer-events:none;';
      fr.style.position = 'relative'; fr.style.zIndex = '1';
      o.insertBefore(hb, o.firstChild);
      var w = mount(hb, { size:R.size(), pet:pet });
      o._lxpsWH = { w:w };
      var done = function(){ setTimeout(function(){ try{ w.stop(); hb.remove(); }catch(_){} }, 1500); };
      try{ fr.addEventListener('load', done); }catch(_){}
      setTimeout(done, 30000);
      return;
    }
    if(R.icon){
      var ic = R.icon(o);
      if(st && st.icon && (st.icon !== ic || !st.w.el.isConnected)){   // 圖示換成別的(例如變成錯誤提示)⇒ 小人收起、原圖示回來
        st.w.stop(); st.icon.style.display = st.disp; o._lxpsWH = st = null;
      }
      if(ic && on && !st){
        var holder = document.createElement('div');
        holder.style.cssText = 'display:flex;justify-content:center;';
        ic.parentNode.insertBefore(holder, ic);
        var disp = ic.style.display; ic.style.display = 'none';
        o._lxpsWH = { icon:ic, disp:disp, w:mount(holder, { size:R.size(), pet:pet, onFail:function(){ ic.style.display = disp; } }) };
      }
      return;
    }
    if(R.into !== undefined){
      var host = R.into ? o.querySelector(R.into) : o;
      if(!host || !on) return;
      if(st && st.w.el.isConnected && host.contains(st.w.el)) return;
      var hd = document.createElement('div');
      hd.style.cssText = 'display:flex;justify-content:center;margin-bottom:6px;';
      host.insertBefore(hd, host.firstChild);
      o._lxpsWH = { w:mount(hd, { size:R.size(), pet:pet }) };
    }
  }
  function scan(){ if(off()) return; for(var i = 0; i < RULES.length; i++){ try{ applyRule(RULES[i]); }catch(_){} } }
  try{ setInterval(scan, 300); if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); scan(); }catch(_){}

  /* ★ v5.905.0(老師 12-27)「搶答擂台的排名公布可以放玩家的代表英雄小人勝利動作」
     win(元素, 英雄名, {t0:開始時間}) ⇒ 在元素裡播勝利動作：第 0 列慶祝一次，再循環第 1 列(跟幻境打贏 BOSS 的畫面同一種播法)。
     圖：muzha-test/img/h_<代號>_win.webp(192 格)；還沒有高清版的用 muzha/img(OLDW)；沒有勝利圖的用跳躍小人 walk/<名>_j.webp；都沒有 ⇒ 不顯示。 */
  var OLDW = /^(coder|crimson|cyborg|dancer|detainer|detect|dmage|dolphin|dragcall|drama|flamegirl|flute|fmage|pisces|priest|protag|puppet|reaper|redp|sagit|samurai|scholar|sci|scorpio|sheriff|shroomgirl|shuten|simalao|slimeman|steam|strat|strong)$/;
  var NOWIN = /^(hadesch|itteach|match|mech|pharaoh|smith)$/, XWIN = { '大小姐·蕾歐娜':'leona', '聖誕快遞員':'xmasboy', '飛鏢客':'dartman', '陸・戰甲型態':'luarmor', '輔助精靈':'elfsup' };
  var winList = [], winT = 0;
  function winDraw(o){
    var t = (Date.now() - o.t0) / 1000, row = 0, fr = 0;
    if(o.red) t = 0;
    if(t > 0){
      if(o.jump) fr = Math.floor(t * 5) % 4;
      else{ fr = Math.floor(t * 6); if(fr > 3){ row = 1; fr = Math.floor((t - 4 / 6) * 4) % 4; } }
    }
    var p = (fr * 100 / 3) + '% ' + (row * 50) + '%';
    if(o.p !== p){ o.p = p; o.in.style.backgroundPosition = p; }
  }
  function win(el, name, opt){
    opt = opt || {};
    if(!el || !name) return;
    loadReady().then(function(){
      var k = XWIN[name] || keyOf(name), urls = [];
      if(k && !NOWIN.test(k)) urls.push([ROOT + (OLDW.test(k) ? 'muzha/img/h_' : 'muzha-test/img/h_') + k + '_win.webp?v=1227w', false]);
      urls.push([ROOT + 'walk/' + encodeURIComponent(name + '_j') + '.webp?v=' + encodeURIComponent(W._CN_WALK_VER || '1'), true]);
      (function next(){
        var u = urls.shift(); if(!u || !el.isConnected) return;
        var im = new Image();
        im.onerror = next;
        im.onload = function(){
          if(!el.isConnected) return;
          var d = document.createElement('b'), z = 1; try{ z = Math.min(1.15, W._heroSizeK ? W._heroSizeK(name) : 1); }catch(_){}
          d.style.cssText = 'position:absolute;inset:0;background:url("' + im.src + '") 0 0/400% 300% no-repeat;transform-origin:50% 93.75%;transform:scale(' + z + ');';
          el.innerHTML = ''; el.appendChild(d); el.classList.add('on');
          var red = false; try{ red = W.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(_){}
          var o = { el:el, in:d, jump:u[1], t0:opt.t0 || Date.now(), red:red }; winDraw(o); winList.push(o);
          if(!winT) winT = setInterval(function(){
            winList = winList.filter(function(x){ return x.el.isConnected; });
            if(!winList.length){ clearInterval(winT); winT = 0; return; }
            if(!document.hidden) winList.forEach(winDraw);
          }, 80);
        };
        im.src = u[0];
      })();
    });
  }
  /* 沒設定代表英雄 ⇒ 依玩家編號固定挑一位(每台看到同一位) */
  function anyName(id){
    var h = 0, s = String(id || ''), a = Object.keys(W._HERO_SIZE || {}).filter(function(n){ return (W._CN_WALK_HEROES || []).indexOf(n) >= 0; });
    for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return a.length ? a[h % a.length] : '劍士';
  }

  W.LXPSWaitHero = { win:win, anyName:anyName, islandCtx:islandCtx, mount:mount, replaceImg:replaceImg, off:off, repName:repName, keyOf:keyOf, root:ROOT, scan:scan };
})();
