/* ═══════════════════════════════════════════════════════════════════════════
 * fx_port.js — 新版元素特效移植第一階段(2026-12-16・老師「將新版九種元素特效、召喚星空、詠唱粒子及效能優化技術整合到主遊戲」)
 * 共用 window.FXE(根目錄 fx_elements.js,Codex 新版:256×256 離屏圖集＋stamp)。只做視覺,不碰任何數值、抽卡、扣卷、結算、音效。
 *
 * 樣品 A「wish」召喚星空祈願星金藍星芒
 *   一張透明畫布限定在祈願星周圍(pointer-events:none、aria-hidden),在背景之上、人物與按鈕之下。
 *   待機:金星/藍星環繞閃爍(省電 20 格/秒、一般 30 格/秒);
 *   祈願開始:只「讀」doSummon 成功扣水晶後設的 _summonAnimUntil(變大一次 = 一次有效召喚),金藍星交錯收束 0.9 秒;
 *   英雄揭曉:結果卡(.lxsr2-c.fx = SR/SSR/UR 英雄或寵物)翻到一半時,在卡片後面擴散 0.6 秒(畫布在卡片底下,不蓋臉/字/按鈕)。
 *   演出期間(開場星星層、獲得角色全畫面 'hg'、召喚卷儀式 'tk')不畫、不加負擔(v5.818.0 iPad 記憶體修正不動)。
 * 樣品 B「hit」冒險戰鬥九元素命中
 *   在 doDmg 外面包一層「只讀結果」:原函式照原參數呼叫、回傳值原封不動;實際造成傷害(>0)才在目標卡片冒元素粒子。
 *   屬性 = 技能屬性欄位(opts.element/elem → SKILL_FORCE_ELEMENT[目前技能] → 技能時才用攻擊者屬性),同引擎 _ur4ElemOf 口徑;
 *   遊戲把冰歸水、雷歸風(子屬),畫面上依技能名稱分出 ice / thunder。未知屬性、普攻、持續傷害、反彈不加(沿用原表現)。
 *   雷屬性同一招打到第二個目標起用 FXE.chain 依實際命中順序連起來。粒子用自己的亂數,不吃遊戲的 Math.random(戰鬥結果與特效開關無關)。
 *   只有粒子存在時才跑畫面迴圈,沒粒子就停(平常零負擔);分頁隱藏時停。
 * 設定:影音設定「動畫開關」關 ⇒ 全關;「流暢模式」/平板 ⇒ 省電品質(FXE.setQ(1));系統「減少動態」⇒ 最省(setQ(2))且祈願星只留靜態亮光。
 *   一鍵開關:影音設定「✨ 新元素特效」(記在這台裝置 localStorage lxps_fxe_port=off)。
 *   個別:LXPS_FXE_PORT.set('wish'|'hit', true/false);範圍:LXPS_FXE_PORT.scope = 'adv'(只冒險)| 'all'(預設)。
 * ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if(window.LXPS_FXE_PORT) return;
  var KEY = 'lxps_fxe_port';
  var P = window.LXPS_FXE_PORT = {
    on: { wish: true, hit: true },
    scope: 'all',
    stats: { hits: 0, chains: 0, wishStart: 0, reveal: 0, skipped: 0 }
  };
  function now(){ return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function userOff(){ try{ return localStorage.getItem(KEY) === 'off'; }catch(_){ return false; } }
  function reduced(){ try{ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(_){ return false; } }
  function lite(){ try{ return !!(window._lxpsLiteOn && window._lxpsLiteOn()); }catch(_){ return false; } }
  function quality(){ if(reduced()) return 2; if(lite() || window._lxpsIsTablet) return 1; return 0; }
  function enabled(k){ return !!(window.FXE && P.on[k] && !userOff() && !window._lxpsFxOff); }
  P.enabled = enabled; P.quality = quality;
  P.set = function(k, v){ if(k in P.on){ P.on[k] = !!v; if(!v){ if(k === 'wish') W.stop(true); else H.reset(); } else if(k === 'wish') W.check(); } };
  P.isOff = userOff;
  P.toggle = function(){
    var off = !userOff();
    try{ if(off) localStorage.setItem(KEY, 'off'); else localStorage.removeItem(KEY); }catch(_){}
    if(off){ W.stop(true); H.reset(); } else W.check();
    P.syncBtn();
    try{ if(typeof window._showInGameToast === 'function') window._showInGameToast(off ? '✨ 新元素特效:關(回到原本的畫面)' : '✨ 新元素特效:開', '#ffe08a', 1800); }catch(_){}
    return !off;
  };
  P.syncBtn = function(){
    try{
      var off = userOff(), b = document.getElementById('ctrl-fxe'), l = document.getElementById('ctrl-fxe-lbl');
      if(b) b.style.opacity = off ? '0.5' : '';
      if(l) l.textContent = '新元素特效:' + (off ? '關' : '開');
    }catch(_){}
  };
  /* 粒子用自己的亂數(不消耗遊戲的 Math.random 序列) */
  var seed = (Date.now() % 2147483646) + 1;
  function prand(){ seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; }
  function withOwnRandom(fn){ var r = Math.random; Math.random = prand; try{ return fn(); } finally { Math.random = r; } }

  /* ══════════ 樣品 A:召喚星空祈願星星芒 ══════════ */
  var W = (function(){
    var S = { cv: null, ctx: null, raf: 0, last: 0, lastDraw: 0, t: 0, gather: -1, lastUntil: 0, box: null, k: 1,
              rv: null, rvCtx: null, rvOv: null, bursts: [], obs: null };
    var SZ = 2.4;   /* 圖集星星是迷宮 48px 格子的尺寸,召喚星空是 1920 寬的介面 ⇒ 放大 2.4 倍 */
    function $(id){ return document.getElementById(id); }
    function ov(){ return $('summon-overlay'); }
    function open(){ var o = ov(); return !!(o && o.style.display !== 'none' && o.style.display !== ''); }
    function held(){ try{ var h = window._lxpsSumBgHolds; return !!(h && (h.hg || h.tk)); }catch(_){ return false; } }
    function busy(){ return (window._summonAnimUntil || 0) > Date.now(); }
    /* 以祈願星中心定位:尺寸異動/旋轉/每次打開才重算(不是每格量) */
    function layout(){
      var o = ov(), b = $('summon-wish-btn');
      if(!o || !b || !b.offsetWidth){ S.box = null; return false; }
      var or = o.getBoundingClientRect(), br = b.getBoundingClientRect();
      var k = o.offsetWidth ? or.width / o.offsetWidth : 1; if(!(k > 0)) k = 1;
      var cx = (br.left + br.width / 2 - or.left) / k, cy = (br.top + br.height / 2 - or.top) / k;
      var R = Math.max(120, b.offsetWidth * 1.35), Wd = Math.round(R * 2.4), Ht = Math.round(R * 2.1);
      var c = S.cv;
      if(!c){
        c = S.cv = document.createElement('canvas'); c.id = 'smB-fxs'; c.setAttribute('aria-hidden', 'true');
        c.style.cssText = 'position:absolute;pointer-events:none;z-index:2;';
        S.ctx = c.getContext('2d');
      }
      if(c.parentNode !== o){ var sh = $('smB-shade'); o.insertBefore(c, sh ? sh.nextSibling : o.firstChild); }
      var dpr = Math.min(window.devicePixelRatio || 1, quality() ? 1.5 : 2), bk = Math.min(2, k * dpr);
      c.style.left = Math.round(cx - Wd / 2) + 'px'; c.style.top = Math.round(cy - Ht / 2) + 'px';
      c.style.width = Wd + 'px'; c.style.height = Ht + 'px';
      var bw = Math.round(Wd * bk), bh = Math.round(Ht * bk);
      if(c.width !== bw || c.height !== bh){ c.width = bw; c.height = bh; }
      S.k = bk; S.box = { w: Wd, h: Ht, cx: Wd / 2, cy: Ht / 2, oy: Ht / 2 - R * 0.3, R: R };   /* oy:環繞中心比祈願星高一點(星在畫面底邊,下半圈會被切掉) */
      return true;
    }
    function clear(){ if(S.ctx && S.cv){ S.ctx.setTransform(1, 0, 0, 1, 0, 0); S.ctx.clearRect(0, 0, S.cv.width, S.cv.height); } }
    function stamp(ctx, n, x, y, w){ try{ window.FXE.stamp(ctx, n, x, y, w); }catch(_){} }
    /* 待機:金藍星沿橢圓環繞(避開中間的「祈願」字),亮度慢慢呼吸 */
    function drawIdle(ctx, B, t, low){
      var n = low ? 6 : 10, i, a, tw;
      ctx.globalCompositeOperation = 'lighter';
      for(i = 0; i < n; i++){
        a = i * 6.2832 / n + t * 0.35;
        tw = 0.62 + 0.38 * Math.sin(t * 2.2 + i * 1.7);
        ctx.globalAlpha = Math.max(0, tw);
        stamp(ctx, i % 2 ? 'sky' : 'star', B.cx + Math.cos(a) * B.R * 0.95, B.oy + Math.sin(a) * B.R * 0.6, (i % 2 ? 17 : 26) * SZ);
      }
    }
    /* 祈願開始:按下召喚的同時,開場星星層會立刻蓋住整個畫面 ⇒ 收束改畫在最上層一張「只活 0.9 秒」的透明畫布:
       金星/藍星交錯,從浮動水晶球中心飛向開場那顆星(畫面中央偏上)收成一點,結束就拆掉畫布(不留記憶體、不擋點擊) */
    function gatherBegin(){
      var b = document.querySelector('#smB-altar .orb'); if(!b || !b.offsetWidth) return false;
      var r = b.getBoundingClientRect(), w = window.innerWidth || 800, h = window.innerHeight || 600;
      var c = S.gcv;
      if(!c){ c = S.gcv = document.createElement('canvas'); c.id = 'smB-fxg'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;'; }
      var dpr = Math.min(window.devicePixelRatio || 1, quality() ? 1 : 1.5);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); S.gk = dpr; S.gcx = c.getContext('2d');
      if(c.parentNode !== document.body) document.body.appendChild(c);
      S.gFrom = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; S.gTo = { x: w * 0.5, y: h * 0.34 };
      S.gVis = Math.max(0.4, Math.min(1.6, r.width / (b.offsetWidth || r.width)));
      return true;
    }
    function gatherEnd(){ var c = S.gcv; if(c){ if(c.parentNode) c.parentNode.removeChild(c); c.width = c.height = 0; } S.gcx = null; }
    function drawGather(p, low, red){
      var c = S.gcv, ctx = S.gcx; if(!c || !ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
      ctx.setTransform(S.gk, 0, 0, S.gk, 0, 0); ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var F = S.gFrom, T = S.gTo, v = S.gVis, dx = T.x - F.x, dy = T.y - F.y, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
      if(red){ ctx.globalAlpha = 0.8 * Math.sin(Math.PI * p); stamp(ctx, 'flare', F.x, F.y, 220 * v); ctx.restore(); return; }
      var n = low ? 8 : 14, i, q, e, sw;
      for(i = 0; i < n; i++){
        q = Math.max(0, Math.min(1, p * 1.55 - (i / n) * 0.55)); if(q <= 0 || q >= 1) continue;
        e = q * q * (3 - 2 * q);
        sw = Math.sin(e * Math.PI) * (i % 2 ? 1 : -1) * (60 + (i % 3) * 30) * v;   /* 金藍交錯、左右兩股螺旋收束 */
        ctx.globalAlpha = Math.sin(Math.PI * q) * 0.95;
        stamp(ctx, i % 2 ? 'sky' : 'star', F.x + dx * e + nx * sw, F.y + dy * e + ny * sw, (i % 2 ? 17 : 26) * SZ * v * (1 - 0.45 * e));
      }
      if(p > 0.68){ ctx.globalAlpha = Math.min(1, (1 - p) / 0.32) * 0.85; stamp(ctx, 'flare', T.x, T.y, 200 * v); }
      ctx.restore();
    }
    /* 交接包 drawWishStars(英雄揭曉擴散,p 0→1) */
    function drawWishStars(ctx, cx, cy, radius, p, low, m, yk){
      if(!(p >= 0 && p < 1)) return;
      var n = low ? 6 : 12, i, a, d;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= Math.sin(Math.PI * p) * 0.8;
      for(i = 0; i < n; i++){
        a = i * 2 * Math.PI / n + p * 0.75;
        d = radius * (0.25 + 0.75 * p);
        stamp(ctx, i % 2 ? 'sky' : 'star', cx + Math.cos(a) * d, cy + Math.sin(a) * d * (yk || 0.6), (i % 2 ? 17 : 26) * (m || 1));
      }
      ctx.restore();
    }
    P._drawWishStars = drawWishStars;
    /* 結果長卡版:十一張牌左右緊貼,星星從卡緣外圈(上下)擴散才看得到;單抽則四周都看得到 */
    function drawCardBurst(ctx, b, p, low){
      var n = low ? 8 : 14, i, a, k = 0.82 + 0.38 * p;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= Math.sin(Math.PI * p) * 0.95;
      for(i = 0; i < n; i++){
        a = i * 6.2832 / n + p * 0.75 - 1.5708;
        stamp(ctx, i % 2 ? 'sky' : 'star', b.x + Math.cos(a) * b.rx * k, b.y + Math.sin(a) * b.ry * k, (i % 2 ? 17 : 26) * SZ * (1.1 - 0.3 * p));
      }
      ctx.restore();
    }
    /* 揭曉層:一層共用畫布放在結果畫面裡、卡片列底下 */
    function revealLayer(ovEl){
      if(S.rvOv === ovEl && S.rv && S.rv.parentNode === ovEl) return true;
      S.rvOv = ovEl; S.bursts = [];
      var c = S.rv;
      if(!c){ c = S.rv = document.createElement('canvas'); c.id = 'smB-fxr'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1;'; S.rvCtx = c.getContext('2d'); }
      ovEl.insertBefore(c, ovEl.firstChild);
      var k = ovEl.offsetWidth ? ovEl.getBoundingClientRect().width / ovEl.offsetWidth : 1;
      var bk = Math.min(1.5, (k > 0 ? k : 1) * Math.min(window.devicePixelRatio || 1, quality() ? 1.25 : 2));
      c.width = Math.round(ovEl.offsetWidth * bk); c.height = Math.round(ovEl.offsetHeight * bk); S.rvK = bk; S.rvScale = k > 0 ? k : 1;
      var cards = ovEl.querySelectorAll('.lxsr2-c.fx'), t0 = now(), i, d;
      for(i = 0; i < cards.length; i++){
        d = parseFloat(cards[i].style.getPropertyValue('--d')) || 0;
        S.bursts.push({ el: cards[i], at: t0 + (d + 0.23) * 1000, p: -1, x: 0, y: 0, r: 0 });
      }
      return true;
    }
    function drawReveal(ts, low){
      var c = S.rv, x = S.rvCtx, any = false, i, b, r, orr;
      if(!c || !x) return false;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
      x.setTransform(S.rvK, 0, 0, S.rvK, 0, 0);
      for(i = 0; i < S.bursts.length; i++){
        b = S.bursts[i]; if(b.p >= 1) continue; any = true;
        if(ts < b.at) continue;
        if(b.p < 0){
          if(!b.el.isConnected){ b.p = 1; continue; }
          r = b.el.getBoundingClientRect(); orr = S.rvOv.getBoundingClientRect();   /* 開始擴散時量一次位置 */
          b.x = (r.left + r.width / 2 - orr.left) / S.rvScale; b.y = (r.top + r.height / 2 - orr.top) / S.rvScale;
          b.r = Math.max(60, r.width / S.rvScale); b.rx = b.r * 0.85 + 20; b.ry = r.height / S.rvScale * 0.5 + 34; P.stats.reveal++;   /* 畫布在卡片/標題/按鈕(z-index 2)底下,不會蓋到臉、字、按鈕 */
        }
        b.p = Math.min(1, (ts - b.at) / 600);
        if(reduced()){ x.globalAlpha = (1 - b.p) * 0.8; window.FXE.stamp(x, 'flare', b.x, b.y, b.r * 1.4); x.globalAlpha = 1; }
        else drawCardBurst(x, b, b.p, low);
      }
      return any;
    }
    function loop(ts){
      S.raf = 0;
      if(!enabled('wish') || !open() || document.hidden){ stop(true); return; }
      var dt = S.last ? Math.min(0.1, (ts - S.last) / 1000) : 0.016; S.last = ts; S.t += dt;
      var low = quality() > 0, red = reduced();
      /* 一次有效召喚:_summonAnimUntil 變大(doSummon 扣完水晶、鎖按鈕後才設) ⇒ 收束一次 */
      var u = window._summonAnimUntil || 0;
      if(u > S.lastUntil + 1000 && u > Date.now() && S.gather < 0){ if(gatherBegin()){ S.gather = 0; P.stats.wishStart++; } }
      S.lastUntil = u;
      var hg = false; try{ hg = !!(window._lxpsSumBgHolds && window._lxpsSumBgHolds.hg); }catch(_){}
      /* 揭曉:結果畫面出現(新節點)就排好每張稀有卡的擴散;獲得角色全畫面期間不畫 */
      var fxl = $('summon-fx-layer'), ro = fxl && fxl.style.display !== 'none' ? fxl.querySelector('.lxsr2-ov') : null, rvAny = false;
      if(ro && !hg){ revealLayer(ro); rvAny = drawReveal(ts, low); }
      else if(S.rv && S.rv.parentNode){ S.rv.parentNode.removeChild(S.rv); S.rvOv = null; S.bursts = []; }
      var ctx = S.ctx, B = S.box;
      if(S.gather >= 0){   /* 收束:最上層畫布每格畫,祈願區不畫 */
        S.gather += dt / 0.9;
        if(S.gather >= 1 || held()){ S.gather = -1; gatherEnd(); } else drawGather(S.gather, low, red);
      }
      if(!B && !layout()){   /* 祈願星還沒出現(還沒開放祈願/版面未排好)⇒ 每秒再看一次,不空轉 */
        if(rvAny || busy()) S.raf = requestAnimationFrame(loop);
        else if(!S.retry) S.retry = setTimeout(function(){ S.retry = 0; if(!S.raf) start(); }, 1000);
        return;
      }
      B = S.box;
      var gathering = S.gather >= 0;
      /* 演出期間(按鈕鎖著、星星開場層/結果/獲得角色蓋住畫面)祈願區不畫 */
      var quiet = gathering || busy() || held() || hg;
      var fps = red ? 4 : (low ? 20 : 30);
      if(!gathering && !rvAny && ts - S.lastDraw < 1000 / fps - 2){ S.raf = requestAnimationFrame(loop); return; }
      S.lastDraw = ts;
      if(quiet){ if(!S.blank){ clear(); S.blank = true; } }
      else { clear(); S.blank = false; }
      if(!quiet){
        ctx.setTransform(S.k, 0, 0, S.k, 0, 0); ctx.save();
        drawIdle(ctx, B, red ? 0 : S.t, low);   /* 減少動態:靜態亮光(每秒只檢查 4 次) */
        ctx.restore();
      }
      S.raf = requestAnimationFrame(loop);
    }
    function start(){ if(S.raf || !enabled('wish') || !open() || document.hidden) return; S.last = 0; S.lastDraw = 0; S.lastUntil = window._summonAnimUntil || 0; layout(); S.raf = requestAnimationFrame(loop); }
    function stop(wipe){
      if(S.raf){ try{ cancelAnimationFrame(S.raf); }catch(_){} S.raf = 0; }
      if(S.gather >= 0){ S.gather = -1; gatherEnd(); }
      if(wipe){ clear(); if(S.rv && S.rv.parentNode) S.rv.parentNode.removeChild(S.rv); S.rvOv = null; S.bursts = []; }
    }
    function check(){ if(open() && enabled('wish')) start(); else stop(true); }
    function relayout(){ if(S.cv) { S.box = null; } }
    function init(){
      var o = ov(); if(!o) return false;
      if(!S.obs && window.MutationObserver){ S.obs = new MutationObserver(function(){ check(); }); S.obs.observe(o, { attributes: true, attributeFilter: ['style'] }); }
      try{ window.addEventListener('resize', relayout); window.addEventListener('orientationchange', relayout); }catch(_){}
      check();
      return true;
    }
    return { init: init, check: check, stop: stop, start: start, S: S };
  })();
  P.wish = W;

  /* ══════════ 樣品 B:冒險戰鬥九元素命中 ══════════ */
  var H = (function(){
    var E = { cv: null, ctx: null, raf: 0, last: 0, sc: 3, k: 1, until: 0, recent: {}, lastThunder: null, wrapped: false };
    var KNOWN = { fire: 1, water: 1, ice: 1, thunder: 1, wind: 1, grass: 1, earth: 1, light: 1, dark: 1 };
    function inScope(){
      if(P.scope === 'all') return true;
      if(window._isAdventurePickMode === false) return false;   /* 鬥技場 */
      if(window._wbClientMode || window._wbConnectedHostMode || window._wbConnectedClientMode || window._wbSoloPracticeMode) return false;   /* 龍王 */
      return true;
    }
    function skillName(){ try{ return (typeof window._curSkillName === 'string') ? window._curSkillName : ''; }catch(_){ return ''; } }
    /* 同引擎 _ur4ElemOf 口徑;普攻(沒有技能標記也沒有技能屬性)回空字串 = 沿用原表現 */
    function elemOf(opts){
      var e = (opts && (opts.element || opts.elem)) || '', sn = skillName();
      if(!e && sn){ try{ if(typeof SKILL_FORCE_ELEMENT !== 'undefined' && typeof SKILL_FORCE_ELEMENT[sn] === 'string') e = SKILL_FORCE_ELEMENT[sn]; }catch(_){} }
      if(!e && opts && opts.isSkill && opts.actor && opts.actor.element) e = opts.actor.element;
      if(typeof e !== 'string') return '';
      if(e === 'water' && /冰|霜|雪|凍|寒/.test(sn)) e = 'ice';
      else if(e === 'wind' && /雷|電|霹靂|閃電/.test(sn)) e = 'thunder';
      return KNOWN[e] ? e : '';
    }
    function gc(){ return document.getElementById('gc'); }
    function canvas(){
      var g = gc(); if(!g) return null;
      var c = E.cv;
      if(!c){
        c = E.cv = document.createElement('canvas'); c.id = 'fxe-hit'; c.setAttribute('aria-hidden', 'true');
        c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3;';   /* 只比戰場卡片(#sb z2)高一層:答題/暫停/結算等所有視窗(120 以上)都蓋得住它,不遮字與按鈕 */
        E.ctx = c.getContext('2d');
      }
      if(c.parentNode !== g) g.appendChild(c);
      return c;
    }
    function size(){
      var c = E.cv, g = gc(); if(!c || !g) return;
      var ow = g.offsetWidth || 1920, oh = g.offsetHeight || 1080, r = g.getBoundingClientRect();
      var vis = r.width > 0 ? r.width / ow : 1, q = quality();
      var k = Math.min([1.25, 0.6, 0.5][q], vis * (window.devicePixelRatio || 1));   /* 粒子是柔光,省電/最省用低解析畫布(iPad 實測全解析畫布太吃) */
      var bw = Math.round(ow * k), bh = Math.round(oh * k);
      if(c.width !== bw || c.height !== bh){ c.width = bw; c.height = bh; }
      E.k = k;
    }
    function loop(ts){
      E.raf = 0;
      var c = E.cv, x = E.ctx; if(!c || !x || !window.FXE) return;
      if(document.hidden){ E.last = 0; return; }   /* 分頁隱藏:停;回來時 kick 會重設時間基準 */
      if(E.last && quality() > 0 && ts - E.last < 30){ E.raf = requestAnimationFrame(loop); return; }   /* 省電:粒子 30 格/秒就夠順 */
      var dt = E.last ? Math.min(0.05, (ts - E.last) / 1000) : 0.016; E.last = ts;
      var D = E.dirty;   /* 只清有粒子的範圍(命中卡片周圍的聯集),不整張清 */
      x.setTransform(1, 0, 0, 1, 0, 0);
      if(D) x.clearRect(Math.max(0, Math.floor(D.x0 * E.k)), Math.max(0, Math.floor(D.y0 * E.k)), Math.ceil((D.x1 - D.x0) * E.k) + 2, Math.ceil((D.y1 - D.y0) * E.k) + 2);
      else x.clearRect(0, 0, c.width, c.height);
      try{ window.FXE.step(dt); x.setTransform(E.k * E.sc, 0, 0, E.k * E.sc, 0, 0); window.FXE.draw(x); }catch(_){}
      if(window.FXE.n > 0 || now() < E.until) E.raf = requestAnimationFrame(loop);
      else { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); E.dirty = null; }
    }
    function grow(rc){
      var mx = rc.w * 1.0 + 120, my = rc.h * 0.8 + 120, D = E.dirty;
      var x0 = rc.x - mx, y0 = rc.y - my, x1 = rc.x + mx, y1 = rc.y + my;
      if(!D) E.dirty = { x0: x0, y0: y0, x1: x1, y1: y1 };
      else { if(x0 < D.x0) D.x0 = x0; if(y0 < D.y0) D.y0 = y0; if(x1 > D.x1) D.x1 = x1; if(y1 > D.y1) D.y1 = y1; }
    }
    function kick(sec){
      if(!canvas()) return;
      E.until = Math.max(E.until, now() + (sec || 1) * 1000);
      if(!E.raf){ size(); E.last = 0; E.raf = requestAnimationFrame(loop); }
    }
    function reset(){
      if(E.raf){ try{ cancelAnimationFrame(E.raf); }catch(_){} E.raf = 0; }
      try{ if(window.FXE) window.FXE.clear(); }catch(_){}
      if(E.ctx && E.cv){ E.ctx.setTransform(1, 0, 0, 1, 0, 0); E.ctx.clearRect(0, 0, E.cv.width, E.cv.height); }
      E.lastThunder = null; E.recent = {}; E.dirty = null; Q = []; if(qRaf){ try{ cancelAnimationFrame(qRaf); }catch(_){} qRaf = 0; }
    }
    /* 傷害結算當下只記下「誰、什麼屬性」(不量版面、不動亂數、不花時間),真正畫在下一格畫面;戰鬥邏輯完全不受特效影響 */
    var Q = [], qRaf = 0;
    function onHit(target, ret, opts, forceEl){
      if(!(ret > 0) || !target || !enabled('hit') || !inScope() || document.hidden) return;
      if(opts && (opts._isDotTick || opts.isRebound || opts.isNioGuard || opts.isHeal)) return;
      var el = forceEl || elemOf(opts); if(!el){ P.stats.skipped++; return; }
      if(Q.length >= 48) return;   /* 一格畫面最多排 48 下,再多看不出差別 */
      Q.push({ tg: target, el: el, big: !!(opts && (opts.isBurst || opts._isBurst)), actor: opts && opts.actor, sn: skillName(), t: now() });
      if(!qRaf) qRaf = requestAnimationFrame(flush);
    }
    function flush(){
      qRaf = 0; var L = Q; Q = [];
      for(var i = 0; i < L.length; i++){ try{ paint(L[i]); }catch(_){} }
    }
    function paint(h){
      var target = h.tg, el = h.el, opts = { actor: h.actor };
      if(!enabled('hit') || document.hidden) return;
      var rc = null; try{ rc = (typeof cardRect === 'function') ? cardRect(target) : null; }catch(_){ rc = null; }
      if(!rc || !(rc.h > 0)) return;
      var t = h.t, key = target.side + '-' + target.pos + '-' + el;
      if(E.recent[key] && t - E.recent[key] < 45) return;   /* 同一下被引擎重複結算(代承/轉嫁)只冒一次;合法多段間隔遠大於此 */
      E.recent[key] = t;
      try{ window.FXE.setQ(quality()); }catch(_){}
      var sc = Math.max(1.8, Math.min(4.2, rc.h / 95)); E.sc = sc;   /* 主遊戲卡片比迷宮小人大很多,粒子跟著放大 */
      var ax = null; try{ ax = (opts && opts.actor && typeof cardRect === 'function') ? cardRect(opts.actor) : null; }catch(_){}
      var dir = (ax && ax.x > rc.x) ? -1 : 1;
      var cx = rc.x / sc, cy = rc.y / sc, sn = h.sn;
      /* ★ hq/mainfx(老師 12-23 第 12 筆)雷=細白折線、風=橢圓線圈、土=深棕碎石(深色卡上看不到)＋紫色鋸齒連鎖
         → 這三種屬性的一般命中改播手繪短動畫(T09/T07/T11 單體模板的命中段);爆發級命中與其他屬性照舊。
         這張卡正在播技能大動畫或畫面特效已多時 cardFx 會自己略過(回 true),不再補畫線條。 */
      if(!h.big && (el === 'thunder' || el === 'wind' || el === 'earth')){
        try{ if(window.LXPS_FX && LXPS_FX.cardFx && LXPS_FX.on && LXPS_FX.on() && LXPS_FX.cardFx('hit/H_' + el, target, { k: 1.25, ms: 520, light: true })){ P.stats.hits++; return; } }catch(_){}
      }
      var ok = false;
      withOwnRandom(function(){
        ok = window.FXE.hit(el, cx, cy, { big: h.big, dir: dir, foot: rc.h * 0.36 / sc });
        if(el === 'thunder'){
          var L = E.lastThunder;
          if(L && L.sn === sn && t - L.t < 450 && L.key !== target.side + '-' + target.pos){ window.FXE.chain([{ x: L.x, y: L.y }, { x: cx, y: cy }], { gap: 0 }); P.stats.chains++; }
          E.lastThunder = { sn: sn, t: t, x: cx, y: cy, key: target.side + '-' + target.pos };
        }
      });
      if(ok){ P.stats.hits++; grow(rc); kick(1.1); }
    }
    P._elemOf = elemOf;
    /* 包 doDmg:原參數、原 this、原回傳值;特效出錯不影響戰鬥 */
    function wrap(){
      if(E.wrapped) return true;
      var f = window.doDmg;
      if(typeof f !== 'function') return false;
      if(f._fxe){ E.wrapped = true; return true; }
      var g = function(target, rawDmg, opts){
        var r = f.apply(this, arguments);
        try{ onHit(target, r, opts); }catch(_){}
        return r;
      };
      g._fxe = 1; g._orig = f;
      window.doDmg = g; E.wrapped = true;
      return true;
    }
    function init(){
      if(wrap()) return;
      var n = 0, iv = setInterval(function(){ if(wrap() || ++n > 120) clearInterval(iv); }, 500);
    }
    try{ window.addEventListener('resize', function(){ if(E.cv) size(); }); }catch(_){}
    /* 展示/量測用:不經過傷害,直接在某張卡冒某屬性(只畫畫面) */
    function fire(target, el, big){ onHit(target, 1, { isBurst: !!big }, el); }
    return { init: init, reset: reset, kick: kick, fire: fire, E: E, unwrap: function(){ var f = window.doDmg; if(f && f._orig){ window.doDmg = f._orig; E.wrapped = false; } } };
  })();
  P.hit = H;
  // 僅呈現畫面，沿用全域的動畫、平板與省電選項。
  var previousTags=new WeakMap(), activeAccents=0;
  /* ★ hq/mainfx(第 14 筆)不利狀態上身的那一刻,依狀態種類播對應的手繪模板:暈眩/麻痺=T19 轉星星、冰凍=T20 冰塊、
     封印/禁動=T21 禁錮、睡眠/魅惑/混亂/失明=T22、其他(中毒/燃燒/易傷…)=T23 弱化。常駐的狀態小圖示沒有現成素材,已列入給 Codex 的清單。 */
  function badTpl(t){
    t=String(t||'');
    if(/stun|dizz|faint|para/i.test(t))return 'T19';
    if(/freez|frozen|ice/i.test(t))return 'T20';
    if(/seal|trap|lock|bind|prison|noatk|immob|root/i.test(t))return 'T21';
    if(/sleep|charm|confus|blind|dream|nightmare/i.test(t))return 'T22';
    return 'T23';
  }
  P.accent=function(node,kind,stType){
    if(!node || !node.animate || document.hidden || !enabled('hit') || reduced()) return;
    var small=quality()>0,cap=small?3:8;
    if(activeAccents>=cap)return;
    var color=({heal:'#6affc0',good:'#ffd263',bad:'#df8dff',right:'#72efff',wrong:'#ff8c87'})[kind];
    if(!color)return;
    /* ★ hq/mainfx(老師 12-23 第 20 筆)戰鬥卡上「新增益/新減益」原本只有一圈細線＋小方塊(幾乎看不出來)
       → 改播手繪模板:增益=T28 金色上升光、減益=T23 紫色弱化;卡片正在播大動畫或特效已多時自動略過。讀不到圖才畫原本的細框。 */
    if(kind==='good'||kind==='bad'){
      try{
        var m=/^card-(p[12])-(\d+)$/.exec(node.id||'');
        if(m && window.LXPS_FX && LXPS_FX.cardFx && LXPS_FX.on && LXPS_FX.on() && LXPS_FX.cardFx('tpl/'+(kind==='good'?'T28':badTpl(stType)),{side:m[1],pos:+m[2]},{k:1.15,ms:1150,light:true,gap:1400})) return;
      }catch(_){}
    }
    var ring=document.createElement('span');
    ring.setAttribute('aria-hidden','true');
    ring.style.cssText='position:absolute;inset:2px;border-radius:inherit;pointer-events:none;z-index:3;overflow:hidden;box-shadow:inset 0 0 0 2px '+color+',inset 0 0 14px '+color+'66';
    var duration=small?320:540;
    if(!small)for(var i=0;i<6;i++){
      var spark=document.createElement('i');
      spark.style.cssText='display:block;position:absolute;background:'+color+';width:7px;height:7px;left:'+(i%2?94:3)+'%;top:'+(24+Math.floor(i/2)*29)+'%;clip-path:'+(kind==='heal'?'polygon(36% 0,64% 0,64% 36%,100% 36%,100% 64%,64% 64%,64% 100%,36% 100%,36% 64%,0 64%,0 36%,36% 36%)':'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)');
      ring.appendChild(spark);
      spark.animate([{transform:'translateY(0) scale(.6)'},{transform:'translateY('+(kind==='bad'?13:-13)+'px) scale(1.35)'}],{duration:duration,easing:'ease-out',fill:'forwards'});
    }
    var a=ring.animate([{opacity:0},{opacity:1,offset:.2},{opacity:0}],duration);
    function finish(){if(!ring)return;ring.remove();ring=null;activeAccents--;}
    node.appendChild(ring);activeAccents++;a.onfinish=a.oncancel=finish;
    setTimeout(finish,duration+120);
  };
  P.cardTags=function(node,h){
    if(!node||!h)return;
    var before=previousTags.get(h),tags=new Set();
    (h.status||[]).forEach(function(s){tags.add('bad:'+s.type+(s._strong?'!':''))});
    (h.buffs||[]).forEach(function(b){tags.add('good:'+b.type)});
    previousTags.set(h,tags);
    if(before)for(var key of tags)if(!before.has(key)){P.accent(node,key.split(':')[0],key.split(':')[1]);break;}
  };

  /* 共用:FXE 品質跟著設定走;流暢模式切換/分頁隱藏 */
  function boot(){
    try{ if(window.FXE) window.FXE.setQ(quality()); }catch(_){}
    W.init(); H.init(); P.syncBtn();
  }
  try{
    document.addEventListener('visibilitychange', function(){
      if(document.hidden){ W.stop(false); }
      else { W.check(); if(H.E.raf === 0 && window.FXE && window.FXE.n > 0) H.kick(0.2); }
    });
    window.addEventListener('lxps-lite-change', function(){ try{ if(window.FXE) window.FXE.setQ(quality()); }catch(_){} W.stop(true); W.check(); });
  }catch(_){}
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  try{ window.addEventListener('load', function(){ W.init(); H.init(); P.syncBtn(); }); }catch(_){}
})();
