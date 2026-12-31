/* ★ T1218bz 老師 12-20「解鎖英雄時，套用主遊戲召喚星空召喚到該角色的全畫面＋爆發動畫展示＋走路小人循環動畫(用幻境的英雄圖鑑那個)，並將技能說明改成幻境迷宮版本，接著展示特色玩法說明視窗。玩家一樣右下角確認後關閉」
   流程：① 星空開場(主遊戲 _lxpsStarOpen 原樣搬來，SSR/UR 那顆變彩色) ② 全畫面角色登場(立繪＋稀有度＋名字)
   ③ 爆發動畫(主遊戲同一支 3 秒影片；沒有影片就放爆發特寫圖) ④ 走路小人循環＋幻境版技能說明(圖鑑同一套) 右下「下一步」
   ⑤ 特色玩法說明視窗(mzSigIntro，右下「知道了！」關閉)。任何一步出錯都直接跳下一步，不會卡住。 */
(function(){'use strict';
var AC=null,_sfxMuted=false;
function playSfx(id,v){try{var A=window.__mzLab;if(A&&A.sndOn!==false&&A.advSfx)A.advSfx(id,v)}catch(e){}}
var BV={"藝天使．克雷爾":"天界彩繪動畫.mp4","主神奧汀":"諸神的黃昏.mp4","大天狗":"神威風獵動畫.mp4","玉藻前":"禍世邪魅動畫.mp4","酒吞童子":"鬼王酒宴動畫.mp4","巫女":"神樂舞動畫.mp4","法老王":"太陽神的審判動畫.mp4","埃及豔后":"尼羅河的詛咒.mp4","哪吒":"哪吒動畫.mp4","關羽":"關羽動畫.mp4","姜子牙":"姜子牙動畫.mp4","牛魔王":"牛魔王動畫.mp4","呂布":"呂布動畫.mp4","蚩尤":"蚩尤動畫.mp4","妲己":"妲己動畫.mp4","曹操":"曹操動畫.mp4","孫悟空":"孫悟空動畫.mp4","諸葛亮":"諸葛亮動畫.mp4","天照大神":"天照大神動畫.mp4","月讀大神":"月讀大神動畫.mp4","究極神兵":"究極神兵動畫.mp4","媽祖":"媽祖動畫.mp4","鄭成功":"鄭成功動畫.mp4","射日勇士・瓦旦":"射日勇士・瓦旦_動漫風動畫.mp4","玉山取火獵人・比勇":"玉山取火獵人・比勇_動漫風動畫.mp4","海岸守護勇士・馬耀":"海岸守護勇士・馬耀_動漫風動畫.mp4","五年祭刺球手・拉瓦斯":"五年祭刺球手・拉瓦斯_動漫風動畫.mp4","鬼湖百合公主・巴冷":"鬼湖百合公主・巴冷_動漫風動畫.mp4","拼板舟飛魚勇士・希瑪拉歐":"拼板舟飛魚勇士・希瑪拉歐_動漫風動畫.mp4","楊戩":"楊戩動畫.mp4","劉備":"劉備動畫.mp4","張飛":"張飛動畫.mp4","趙雲":"趙雲動畫.mp4","唐三藏":"唐三藏動畫.mp4","豬八戒":"豬八戒動畫.mp4","沙悟淨":"沙悟淨動畫.mp4","布奶鳥獸":"布奶鳥獸動畫.mp4","火柴人":"火柴人動畫.mp4","青炎龍王":"青炎龍王動畫.mp4","風術士":"風術士動畫.mp4","鳳凰":"鳳凰動畫.mp4","天神宙斯":"天神宙斯動畫.mp4","雅典娜":"雅典娜動畫.mp4","死神":"死神動畫.mp4","地府酋長":"地府酋長動畫.mp4","地獄將軍":"地獄將軍動畫.mp4","鋁合金暴龍":"鋁合金暴龍動畫.mp4","阿蘇火山龍王":"阿蘇火山龍王動畫.mp4","熔岩巨人":"熔岩巨人動畫.mp4","窮奇":"窮奇動畫.mp4","超鬼神王":"超鬼神王動畫.mp4","科技生化人":"科技生化人動畫.mp4","電腦老師":"電腦老師動畫.mp4","網路駭客":"網路駭客動畫.mp4","科學發明家":"科學發明家動畫.mp4","武器精靈":"武器精靈動畫.mp4","死靈法師":"死靈法師動畫.mp4","聖冥法師":"聖冥法師動畫.mp4","魔術師":"魔術師動畫.mp4","暗魔將·血":"暗魔將·血動畫.mp4","幽魂暗狐":"幽魂暗狐動畫.mp4","水狐":"水狐動畫.mp4","美人魚‧角角":"美人魚‧角角動畫.mp4","菇女":"菇女動畫.mp4","魔界花使‧朱玥":"魔界花使‧朱玥動畫.mp4","御雲使‧沐雲雪":"御雲使‧沐雲雪動畫.mp4","神槍手":"神槍手動畫.mp4","火爆女":"火爆女動畫.mp4","大刀勇士":"大刀勇士動畫.mp4","維京海盜船長":"維京海盜船長動畫.mp4","炸彈客":"炸彈客動畫.mp4","雙星姊妹":"雙星姊妹動畫.mp4","米鈴":"米鈴動畫.mp4","救醫馬":"救醫馬動畫.mp4","小鬼貓與兔":"小鬼貓與兔動畫.mp4","我的豚豚":"我的豚豚動畫.mp4","麻吉喵‧Nico":"麻吉喵‧Nico動畫.mp4","貓人族長":"貓人族長動畫.mp4","炎火超少女":"炎火超少女動畫.mp4","拘留者":"拘留者動畫.mp4","紅色玩家":"紅色玩家動畫.mp4","學霸(轉學生)":"學霸(轉學生)動畫.mp4","操偶師":"操偶師動畫.mp4","小丑":"小丑動畫.mp4","幽幽":"幽幽動畫.mp4","喚龍使‧蜜鶴林":"喚龍使‧蜜鶴林動畫.mp4","魔劍姬‧伊莉雅":"魔劍姬‧伊莉雅動畫.mp4","電腦繪圖師":"電腦繪圖師動畫.mp4","程式設計師":"程式設計師動畫.mp4","弦樂團員":"弦樂團員動畫.mp4","小劇團員":"小劇團員動畫.mp4","田徑隊員":"田徑隊員動畫.mp4","直笛團員":"直笛團員動畫.mp4","籃球隊員":"籃球隊員動畫.mp4","動物學家":"動物學家動畫.mp4","小力":"小力動畫.mp4","幼兒園小孩":"幼兒園小孩動畫.mp4","機關王雙人組":"機關王雙人組動畫.mp4","劍士":"劍士動畫.mp4","祭司":"祭司動畫.mp4","刺客":"刺客動畫.mp4","陰陽師":"陰陽師動畫.mp4","雷法師":"雷法師動畫.mp4","吸血鬼":"吸血鬼動畫.mp4","占星師":"占星師動畫.mp4","暗法師":"暗法師動畫.mp4","武士":"武士動畫.mp4","火法師":"火法師動畫.mp4","冰法師":"冰法師動畫.mp4","煉金術師":"煉金術師動畫.mp4","時空法師":"時空法師動畫.mp4","大力士":"大力士動畫.mp4","學者":"學者動畫.mp4","神射手":"神射手動畫.mp4","舞者":"舞者動畫.mp4","光法師":"光法師動畫.mp4","聖騎士":"聖騎士動畫.mp4","武鬥家":"武鬥家動畫.mp4","守衛":"守衛動畫.mp4","神偷":"神偷動畫.mp4","機械師":"機械師動畫.mp4","木靈使":"木靈使動畫.mp4","凡人":"凡人動畫.mp4","吟遊詩人":"吟遊詩人動畫.mp4","軍師":"軍師動畫.mp4","警長":"警長動畫.mp4","鐵匠":"鐵匠動畫.mp4","偵探":"偵探動畫.mp4","煉丹小藥童":"煉丹小藥童動畫.mp4","偶像歌手":"偶像歌手動畫.mp4","主廚":"主廚動畫.mp4","美容師":"美容師動畫.mp4","魔法少女":"魔法少女動畫.mp4","漫畫家":"漫畫家動畫.mp4","太空人":"太空人動畫.mp4","點心師傅":"點心師傅動畫.mp4","蒸氣龐克未來機械人":"蒸氣龐克未來機械人動畫.mp4","史萊姆人":"史萊姆人動畫.mp4","血紅戰甲":"血紅戰甲動畫.mp4","釘子手":"釘子手動畫.mp4","科展小組":"科展小組動畫.mp4","足球隊員":"足球隊員動畫.mp4","殺人娃娃":"殺人娃娃動畫.mp4","暗影將軍":"暗影將軍動畫.mp4","菇火明月":"菇火明月動畫.mp4","太陽系・殞":"太陽系・殞動畫.mp4","墮落戰神・虛空型態":"墮落戰神・虛空型態動畫.mp4","墨娜":"墨娜動畫.mp4","大小姐·蕾歐娜":"大小姐·蕾歐娜動畫.mp4","飛鏢客":"飛鏢客動畫.mp4","陸・戰甲型態":"陸・戰甲型態動畫.mp4","輔助精靈":"輔助精靈動畫.mp4"},BV_VER='13';
function _lxpsStarNote(i){
  try{
    try{ if(_sfxMuted) return; }catch(_m){}
    if(typeof AC === 'undefined' || !AC || AC.state === 'closed') return;
    try{ if(AC.state === 'suspended') AC.resume(); }catch(_r){}
    var uv = (typeof window._sfxUserVol === 'number') ? window._sfxUserVol : 1; if(uv <= 0) return;
    var STEP = [0, 2, 4, 5, 7, 9, 11], k = Math.max(0, i | 0), semi = Math.floor(k / 7) * 12 + STEP[k % 7];
    var f = 783.99 * Math.pow(2, semi / 12);
    var t = (typeof _safeAcTime === 'function') ? _safeAcTime() : AC.currentTime;
    var out = (typeof _getMasterGain === 'function') ? _getMasterGain() : AC.destination;
    [[f, 'triangle', 0.10, 0.55, 0], [f * 2, 'sine', 0.045, 0.35, 0], [f * 3, 'sine', 0.025, 0.18, 0.01], [f * 4.02, 'sine', 0.03, 0.12, 0.045]].forEach(function(o){
      var osc = AC.createOscillator(), g = AC.createGain(), t1 = t + o[4], v = Math.max(0.0002, o[2] * uv);
      osc.type = o[1]; osc.frequency.setValueAtTime(o[0], t1);
      g.gain.setValueAtTime(0.0001, t1); g.gain.exponentialRampToValueAtTime(v, t1 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t1 + o[3]);
      osc.connect(g); g.connect(out); osc.start(t1); osc.stop(t1 + o[3] + 0.03);
    });
  }catch(_){}
}
function _lxpsStarOpen(n, rareIdx, onDone, goldIdx){
  /* ★ v5.565.0 老師「音效是否有點大聲」:開場各音效音量約降 4～5 成(0.25～0.55) */
  var done = false, ov = null, cv = null, ctx = null, raf = 0, wd = null, t0 = 0, sfxRare = false, sfxFall = false, sfxStar = 0;
  var rare = {}; (rareIdx || []).forEach(function(i){ rare[i] = 1; });
  /* ★ v5.565.0 老師「SR 獎勵出現時有金色的放大光芒(跟 SSR 的彩色做區分)」:goldIdx = SR 獎勵位置 */
  var gold = {}; (goldIdx || []).forEach(function(i){ if(!rare[i]) gold[i] = 1; });
  var hasGold = Object.keys(gold).length > 0, sfxGold = false;
  var hasRare = (rareIdx || []).length > 0 || hasGold, ten = n > 1;
  /* 時間軸(ms) */
  var T_IN = 300, GAP = ten ? 120 : 0, FLY = 650;
  var T_HOLD = T_IN + (n - 1) * GAP + FLY + 250;
  var T_RARE = hasRare ? 1300 : 0;
  var T_FALL = T_HOLD + T_RARE, FALL = ten ? 1000 : 800, FGAP = ten ? 45 : 0;
  var T_END = T_FALL + (n - 1) * FGAP + FALL + 350;
  function finish(){
    if(done) return; done = true;
    try{ cancelAnimationFrame(raf); }catch(_){} try{ clearTimeout(wd); }catch(_){}
    try{ if(ov) ov.style.opacity = '0'; }catch(_){}
    try{ if(onDone) onDone(); }catch(_){}
    setTimeout(function(){ try{ if(ov && ov.parentNode) ov.parentNode.removeChild(ov); }catch(_){} }, 420);
  }
  try{
    try{ var _o = document.getElementById('summon-fx-layer'); if(_o){ _o.innerHTML = ''; } }catch(_){}
    ov = document.createElement('div');
    ov.id = '_summon-star-ov';
    ov.setAttribute('data-lxps-no-pczoom', '1');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483646;opacity:0;transition:opacity 0.35s ease;overflow:hidden;'
      + 'background:radial-gradient(ellipse at 50% 38%,rgba(40,30,95,0.93),rgba(6,4,24,0.97) 70%);';
    cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';   /* 12-14:畫布不接點擊(本來就沒有點擊功能,點到的改算在有底色的外框上)⇒ 卡頓黑盒子不再把「召喚星空時點畫面」誤記成「透明層擋住點擊」 */
    ov.appendChild(cv);
    if(ten){
      var sk = document.createElement('button');
      sk.type = 'button'; sk.textContent = '跳過 ⏭';
      sk.style.cssText = 'position:absolute;right:18px;bottom:18px;z-index:5;padding:10px 22px;font-size:18px;font-weight:bold;color:#fff;'
        + 'background:rgba(0,0,0,0.55);border:2px solid rgba(255,255,255,0.75);border-radius:26px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;';
      sk.addEventListener('click', function(e){ try{ e.stopPropagation(); }catch(_){} finish(); });
      ov.appendChild(sk);
    }
    document.body.appendChild(ov);
    ctx = cv.getContext('2d');
    if(!ctx){ finish(); return; }
    var W = 0, H = 0, DPR = Math.min(1.5, window.devicePixelRatio || 1);
    function size(){ W = window.innerWidth || 800; H = window.innerHeight || 600; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    size();
    /* 背景小星點 */
    var bg = []; for(var b = 0; b < 70; b++) bg.push({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.1, p: Math.random() * 6.28 });
    /* 星星定位:十連抽排成上方一道弧,單抽在正中偏上 */
    var S = [];
    for(var i = 0; i < n; i++){
      var fx, fy;
      /* ★ v5.573.0 老師「十一顆星星初始位置改成不同的高低位置且有上下懸浮動態」:高度依序錯落(相鄰不同高)＋小亂數 */
      if(ten){ var u = i / (n - 1); fx = 0.10 + u * 0.80 + (Math.random() - 0.5) * 0.025; fy = 0.17 + (((i * 7) % n) / (n - 1)) * 0.30 + (Math.random() - 0.5) * 0.04; }
      else { fx = 0.5; fy = 0.34; }
      S.push({ fx: fx, fy: fy, ph: Math.random() * 6.28, hue: 40 + Math.random() * 20, dx: (Math.random() - 0.5) * 0.25, rare: !!rare[i], gold: !!gold[i], k: i });
    }
    var VPX = 0.5, VPY = 0.42;   /* 消失點(遠方) */
    /* ★ v5.697.0 老師 12-10「單抽和十連抽出金和彩時的放射光束追加該顏色的發光粒子持續以放射狀飛出消失」:
       同一張 canvas 畫粒子(不加 DOM);十連以最高稀有度為準(有彩只噴彩、否則噴金);
       上限 PMAX 顆、減少動態設定只噴少量;星星開始掉落就停止發射,舊粒子自然淡出,收尾跟著 canvas 一起結束 */
    var RM = false; try{ RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(_){}
    var PT = [], PMAX = RM ? 24 : (ten ? 150 : 120), PRATE = RM ? 0.012 : (ten ? 0.09 : 0.11), pLast = 0, pAcc = {};
    var PSRC = (rareIdx || []).length ? 'r' : (hasGold ? 'g' : '');
    function pEmit(sx, sy, R, kind, hueNow, dt, key, k){
      var want = (pAcc[key] || 0) + dt * PRATE * k; var nn = Math.floor(want); pAcc[key] = want - nn;
      var M2 = Math.min(W, H);
      for(var q = 0; q < nn && PT.length < PMAX; q++){
        var a = Math.random() * 6.283, sp = M2 * (0.00022 + Math.random() * 0.00042);
        PT.push({ x: sx + Math.cos(a) * R * 0.6, y: sy + Math.sin(a) * R * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 0, max: 700 + Math.random() * 700, sz: M2 * (0.004 + Math.random() * 0.006),
          h: kind === 'r' ? (hueNow + Math.random() * 360) % 360 : 38 + Math.random() * 16, r: kind === 'r' });
      }
    }
    function pDraw(dt){
      for(var q = PT.length - 1; q >= 0; q--){
        var o = PT[q]; o.life += dt;
        if(o.life >= o.max){ PT[q] = PT[PT.length - 1]; PT.pop(); continue; }
        var lp = o.life / o.max; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1.0008; o.vy *= 1.0008;
        var a = lp < 0.15 ? lp / 0.15 : 1 - (lp - 0.15) / 0.85, sz = o.sz * (1 - lp * 0.55);
        if(o.r) o.h = (o.h + dt * 0.25) % 360;
        ctx.globalAlpha = a * 0.35; ctx.fillStyle = 'hsl(' + o.h + ',100%,' + (o.r ? 62 : 58) + '%)';
        ctx.beginPath(); ctx.arc(o.x, o.y, sz * 2.4, 0, 6.283); ctx.fill();
        ctx.globalAlpha = a; ctx.fillStyle = 'hsl(' + o.h + ',100%,' + (o.r ? 80 : 76) + '%)';
        ctx.beginPath(); ctx.arc(o.x, o.y, sz, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function ease(x){ return x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3); }
    function starShape(x, y, r, rot){
      ctx.beginPath();
      for(var j = 0; j < 10; j++){ var a = rot + j * Math.PI / 5 - Math.PI / 2, rr = (j % 2) ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath();
    }
    function glow(x, y, r, col, a){
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
    /* ★ v5.565.0 老師「兩種放射線也要有漸層光暈」:每道光束 = 外層寬柔光 + 內層亮芯,都由中心往外漸層淡出 */
    function ray(ang, L, wOut, wIn, rgb, a){
      var lg = ctx.createLinearGradient(0, 0, Math.cos(ang) * L, Math.sin(ang) * L);
      lg.addColorStop(0, 'rgba(' + rgb + ',' + (a * 0.55) + ')'); lg.addColorStop(0.55, 'rgba(' + rgb + ',' + (a * 0.22) + ')'); lg.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang - wOut) * L, Math.sin(ang - wOut) * L); ctx.lineTo(Math.cos(ang + wOut) * L, Math.sin(ang + wOut) * L); ctx.fill();
      var L2 = L * 0.92, ig = ctx.createLinearGradient(0, 0, Math.cos(ang) * L2, Math.sin(ang) * L2);
      ig.addColorStop(0, 'rgba(255,255,255,' + a + ')'); ig.addColorStop(0.25, 'rgba(' + rgb + ',' + (a * 0.95) + ')'); ig.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang - wIn) * L2, Math.sin(ang - wIn) * L2); ctx.lineTo(Math.cos(ang + wIn) * L2, Math.sin(ang + wIn) * L2); ctx.fill();
    }
    function hsl2rgb(h){ h = ((h % 360) + 360) % 360 / 60; var c = 1, x = 1 - Math.abs(h % 2 - 1), m = [[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h) % 6];
      return Math.round(70 + m[0] * 185) + ',' + Math.round(70 + m[1] * 185) + ',' + Math.round(70 + m[2] * 185); }
    function frame(now){
      if(done) return;
      if(!t0) t0 = now;
      var t = now - t0, M = Math.min(W, H), base = M * (ten ? 0.022 : 0.04);
      var pdt = pLast ? Math.min(50, now - pLast) : 16; pLast = now;
      if((window.innerWidth || 0) !== W || (window.innerHeight || 0) !== H) size();
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      for(var b = 0; b < bg.length; b++){ var q = bg[b]; ctx.globalAlpha = 0.25 + 0.35 * Math.sin(t / 500 + q.p) * 0.5 + 0.175; ctx.fillStyle = '#cfd8ff'; ctx.fillRect(q.x * W, q.y * H, q.r, q.r); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      for(var i = 0; i < S.length; i++){
        var s = S[i], ts = T_IN + i * GAP, p = ease((t - ts) / FLY);
        if(t < ts) continue;
        if(p > 0 && p < 0.25 && sfxStar <= i){ sfxStar = i + 1; _lxpsStarNote(i); }   /* ★ v5.626.0 老師 12-09:每顆星一個音階往上爬的閃亮音(11 顆=11 個音) */
        var hx = s.fx * W, hy = s.fy * H + Math.sin(t / (520 + (s.k % 4) * 90) + s.ph) * H * (ten ? 0.022 : 0.014) * p;   /* ★ v5.573.0 上下懸浮 */
        var x = VPX * W + (hx - VPX * W) * p, y = VPY * H + (hy - VPY * H) * p;
        var r = base * (0.15 + 0.85 * p) * (1 + 0.12 * Math.sin(t / 180 + s.ph));
        var hue = s.hue, rainbow = 0, golden = 0, rot = t / 900 + s.ph;
        /* ★ v5.565.0 SR:金色放大光芒(不變色、金色光束) */
        if(s.gold && t >= T_HOLD){
          var gp = Math.min(1, (t - T_HOLD) / 450); golden = gp;
          if(!sfxGold){ sfxGold = true; try{ playSfx('sfx-medal-unlock', 0.5); }catch(_){} try{ setTimeout(function(){ try{ playSfx('sfx-gentle', 0.45); }catch(_){} }, 260); }catch(_){} }
          r *= 1 + gp * (ten ? 1.2 : 0.7) + 0.1 * Math.sin(t / 110);
          hue = 45; rot = t / 400;
        }
        /* ② 彩色光芒 */
        if(s.rare && t >= T_HOLD){
          var rp = Math.min(1, (t - T_HOLD) / 500); rainbow = rp;
          if(!sfxRare){ sfxRare = true; try{ playSfx('sfx-burst-ready', 0.55); }catch(_){} try{ setTimeout(function(){ try{ playSfx('sfx-goddess', 0.55); }catch(_){} }, 220); }catch(_){} try{ setTimeout(function(){ try{ playSfx('sfx-medal-unlock', 0.5); }catch(_){} }, 520); }catch(_){} }
          r *= 1 + rp * (ten ? 1.6 : 0.9) + 0.15 * Math.sin(t / 90);
          hue = (t / 4) % 360; rot = t / 260;
        }
        var rH = r, fxA = 1;   /* ★ v5.565.0 光芒/光暈用的半徑與透明度:掉落時不跟著星星放大到蓋滿畫面,並快速淡出 */
        /* ③ 掉落 */
        var tf = T_FALL + i * FGAP, fp = (t - tf) / FALL;
        if(fp > 0){
          if(!sfxFall){ sfxFall = true; try{ playSfx('sfx-fantasy', 0.5); }catch(_){} }
          if(fp >= 1) continue;
          var e = fp * fp;
          var x0 = x, y0 = y;
          /* ★ v5.565.0 老師「所有星星掉落的方向都改成飛向下方鏡頭近處,有獲得到玩家手中的視覺感」:
             全部飛向畫面下方正中(鏡頭前),越近越大,像落進玩家手裡 */
          var gx = W * 0.5 + (s.fx - 0.5) * W * 0.55, gy = H * 1.04;
          x = x0 + (gx - x0) * e; y = y0 + (gy - y0) * e;
          rH = r * (1 + e * 0.8); fxA = Math.max(0, 1 - fp * 2.2);
          r *= 1 + e * (ten ? 2.2 : 2.6); ctx.globalAlpha = fp > 0.7 ? Math.max(0, 1 - (fp - 0.7) / 0.3) : 1;   /* 最後 3 成淡出,不疊成一片白 */
          /* 光尾:朝來的方向(往畫面深處)拖回去 */
          var tl = Math.min(H * 0.5, 30 + fp * H * 0.55), ang = Math.atan2(gy - y0, gx - x0), tx = x - Math.cos(ang) * tl, ty = y - Math.sin(ang) * tl;
          /* ★ v5.565.0 老師「掉落的尾巴線也要有漸層光暈」:外層寬柔光 → 中層彩色 → 內層白芯,三層都從星星往尾端漸層淡出 */
          var tw = (rainbow || golden) ? 1.1 : 0.8;
          function trail(wMul, aMul, core){
            var lg = ctx.createLinearGradient(x, y, tx, ty);
            if(core){ lg.addColorStop(0, 'rgba(255,255,255,' + aMul + ')'); lg.addColorStop(0.45, 'rgba(255,255,255,0)'); }
            else if(rainbow){ for(var c = 0; c <= 6; c++) lg.addColorStop(c / 6, 'hsla(' + ((hue + c * 50) % 360) + ',100%,65%,' + (aMul * (1 - c / 6)) + ')'); }
            else { lg.addColorStop(0, 'hsla(' + hue + ',100%,' + (golden ? 65 : 80) + '%,' + aMul + ')'); lg.addColorStop(0.6, 'hsla(' + hue + ',100%,70%,' + (aMul * 0.35) + ')'); lg.addColorStop(1, 'hsla(' + hue + ',100%,70%,0)'); }
            /* ★ v5.565.0 老師「所有尾巴末端變細」:改成星星端粗、尾端尖的楔形(不再是等寬線) */
            var hw = Math.min(r, rH * 1.8) * tw * wMul * 0.5, px = -Math.sin(ang), py = Math.cos(ang);
            ctx.fillStyle = lg; ctx.beginPath();
            ctx.moveTo(x + px * hw, y + py * hw);
            ctx.quadraticCurveTo(x + px * hw * 0.5 - Math.cos(ang) * tl * 0.45, y + py * hw * 0.5 - Math.sin(ang) * tl * 0.45, tx, ty);
            ctx.quadraticCurveTo(x - px * hw * 0.5 - Math.cos(ang) * tl * 0.45, y - py * hw * 0.5 - Math.sin(ang) * tl * 0.45, x - px * hw, y - py * hw);
            ctx.arc(x, y, hw, ang - Math.PI / 2, ang + Math.PI / 2, false);
            ctx.closePath(); ctx.fill();
          }
          trail(2.4, 0.12, false); trail(1.6, 0.25, false); trail(1.0, 0.9, false); trail(0.4, 0.95, true);
        }
        /* 光暈＋星體 */
        if(golden){
          ctx.save(); ctx.translate(x, y); ctx.rotate(-t / 900);
          for(var gk = 0; gk < 8; gk++){ ray(gk * Math.PI / 4, rH * (3.1 + 0.5 * Math.sin(t / 140 + gk)), 0.2, 0.07, (gk % 2) ? '255,225,110' : '255,195,60', 0.85 * golden * fxA); }
          ctx.restore();
          glow(x, y, rH * 3.2, 'rgba(255,200,60,A)', 0.6 * golden * fxA);
        }
        if(rainbow){
          ctx.save(); ctx.translate(x, y); ctx.rotate(t / 700);
          for(var k = 0; k < 12; k++){ ray(k * Math.PI / 6, rH * (3.5 + 0.6 * Math.sin(t / 120 + k)), 0.16, 0.055, hsl2rgb(hue + k * 30), 0.85 * rainbow * fxA); }
          ctx.restore();
          glow(x, y, rH * 3.4, 'hsla(' + hue + ',100%,70%,A)', 0.55 * rainbow * fxA);
          glow(x, y, rH * 2.0, 'hsla(' + ((hue + 120) % 360) + ',100%,75%,A)', 0.45 * rainbow * fxA);
        }
        /* ★ v5.697.0 發光粒子:光束亮起後持續從中心放射飛出;掉落開始(fp>0)就停止發射 */
        if(!(fp > 0) && ((PSRC === 'r' && rainbow > 0.3) || (PSRC === 'g' && golden > 0.3))){
          try{ pEmit(x, y, rH, PSRC, hue, pdt, s.k, PSRC === 'r' ? rainbow : golden); }catch(_){}
        }
        glow(x, y, Math.min(r, rH * 1.6) * 2.6, 'hsla(' + hue + ',100%,75%,A)', 0.5);
        starShape(x, y, r, rot);
        ctx.fillStyle = rainbow ? 'hsl(' + hue + ',100%,' + (88 - 10 * rainbow) + '%)' : golden ? 'hsl(45,100%,' + (88 - 22 * golden) + '%)' : 'hsl(' + hue + ',100%,88%)'; ctx.fill();
        glow(x, y, r * 0.7, 'rgba(255,255,255,A)', 0.95);
        ctx.globalAlpha = 1;
      }
      if(PT.length){ ctx.globalCompositeOperation = 'lighter'; try{ pDraw(pdt); }catch(_){ PT.length = 0; } ctx.globalCompositeOperation = 'source-over'; }
      /* ④ 落地閃光 */
      var tl2 = T_FALL + (n - 1) * FGAP + FALL * 0.7;
      if(t > tl2){
        var fl = Math.min(1, (t - tl2) / 250) * Math.max(0, 1 - (t - tl2 - 250) / 400);
        ctx.globalCompositeOperation = 'source-over';
        var fg = ctx.createRadialGradient(W / 2, H, 0, W / 2, H, Math.max(W, H));
        fg.addColorStop(0, hasRare ? 'rgba(255,220,255,' + (0.85 * fl) + ')' : 'rgba(255,240,200,' + (0.7 * fl) + ')'); fg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      if(t >= T_END){ finish(); return; }
      raf = requestAnimationFrame(frame);
    }
    requestAnimationFrame(function(){ try{ ov.style.opacity = '1'; }catch(_){} });
    raf = requestAnimationFrame(frame);
    wd = setTimeout(finish, T_END + 4000);
  }catch(_e){ try{ console.warn('[召喚星星開場]', _e); }catch(_){} finish(); }
}

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var CSS_DONE=false;function css(){if(CSS_DONE)return;CSS_DONE=true;var dx=document.getElementById('lxdex-css'),s=document.createElement('style');s.id='mzUS-css';
 s.textContent=(dx?dx.textContent.replace(/#lxdex/g,'#mzUS'):'')+
 '#mzUS{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:radial-gradient(ellipse at 50% 38%,#2a1f6a,#07051a 72%);color:#fff;font-family:"Microsoft JhengHei UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",system-ui,sans-serif;touch-action:manipulation;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .35s}'+
 '#mzUS.on{opacity:1}#mzUS .usStage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}'+
 '#mzUS .usRays{position:absolute;left:50%;top:46%;width:180vmax;height:180vmax;margin:-90vmax 0 0 -90vmax;background:repeating-conic-gradient(from 0deg,rgba(255,240,180,.16) 0 6deg,transparent 6deg 18deg);animation:usSpin 14s linear infinite;pointer-events:none}'+
 '#mzUS.ur .usRays{background:repeating-conic-gradient(from 0deg,rgba(255,120,220,.18) 0 6deg,rgba(120,220,255,.14) 6deg 12deg,transparent 12deg 18deg)}'+
 '@keyframes usSpin{to{transform:rotate(360deg)}}'+
 '#mzUS .usArt{position:relative;height:min(82vh,760px);max-width:70vw;object-fit:contain;filter:drop-shadow(0 0 26px rgba(255,220,120,.75));animation:usIn .9s cubic-bezier(.2,1.4,.4,1) both}'+
 '@keyframes usIn{0%{opacity:0;transform:scale(.6) translateY(40px);filter:brightness(4) drop-shadow(0 0 60px #fff)}100%{opacity:1;transform:none}}'+
 '#mzUS .usTag{position:absolute;left:0;right:0;bottom:7vh;text-align:center;animation:usUp .6s .5s both}'+
 '#mzUS .usTag .r{display:inline-block;padding:4px 18px;border-radius:999px;font:900 26px/1.2 sans-serif;background:linear-gradient(90deg,#ff6ad5,#ffd36a,#6af0ff,#a78bff);color:#2a1050;box-shadow:0 0 18px rgba(255,255,255,.6)}'+
 '#mzUS .usTag b{display:block;font-size:clamp(28px,5vw,48px);margin-top:6px;text-shadow:0 0 12px #ffcf6a,0 2px 0 #3a2070}#mzUS .usTag small{display:block;font-size:18px;color:#ffe9a8;margin-top:2px}'+
 '@keyframes usUp{0%{opacity:0;transform:translateY(20px)}100%{opacity:1;transform:none}}'+
 '#mzUS video,#mzUS .usBi{height:min(92vh,960px);max-width:96vw;aspect-ratio:9/16;object-fit:cover;border-radius:14px;box-shadow:0 0 40px rgba(255,210,120,.6);background:#000;animation:usIn .5s both}'+
 '#mzUS .usBi{object-fit:contain;background:transparent}'+
 '#mzUS .usBn{position:absolute;left:0;right:0;top:4vh;text-align:center;font:900 clamp(22px,4vw,38px)/1.2 sans-serif;color:#fff;text-shadow:0 0 14px #ff7a3c,0 2px 0 #5a1a00;animation:usUp .4s both}'+
 '#mzUS .usP{position:relative;display:flex;gap:18px;align-items:stretch;width:1100px;height:700px;flex:none;background:rgba(255,255,255,.97);color:#1c1840;border-radius:18px;padding:16px;box-shadow:0 10px 50px rgba(120,80,220,.6);animation:usUp .4s both}'+
 /* ★ T1218et 老師 12-23「視窗文字都要再放大。小人從圖片中跳出到右手邊走路，立繪中白色的名稱移到正上方外面且改成對比較強的字體顏色和底色」：
    整個視窗依螢幕等比例放大(panel() 設 zoom)、右邊技能文字再放大 1.2 倍；名字搬到立繪上方的深藍底金字名牌；小人從立繪跳出來、落在立繪右邊原地走路 */
 '#mzUS .usL{flex:0 0 32%;position:relative;display:flex;flex-direction:column;align-items:stretch;border-radius:14px;overflow:hidden;background:#1b1446}'+
 '#mzUS .usL .pic{position:relative;flex:1;min-height:0;background:linear-gradient(160deg,#fff6dc,#e8dcff)}'+
 '#mzUS .usL img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;opacity:.95}'+
 '#mzUS .usP>.walk{left:calc(32% + 30px);right:auto;bottom:8px;z-index:4;animation:usHop 1.15s .45s cubic-bezier(.3,.1,.4,1) both}'+
 '@keyframes usHop{0%{opacity:0;transform:translate(-250px,-210px) scale(.4)}12%{opacity:1}55%{transform:translate(-80px,-290px) scale(1)}84%{transform:translate(0,0)}92%{transform:translate(0,-20px)}100%{opacity:1;transform:none}}'+
 '#mzUS .usL .nm{flex:none;text-align:center;padding:9px 6px;background:#1b1446;color:#ffe24a;border-bottom:4px solid #ffb03c;font:900 28px/1.2 "Microsoft JhengHei","PingFang TC",sans-serif;letter-spacing:1px;text-shadow:none!important;-webkit-text-stroke:0!important;paint-order:normal}'+
 '#mzUS .usR{flex:1;min-width:0;overflow:auto;padding-right:4px;padding-bottom:6px;margin-bottom:125px;zoom:1.2}#mzUS .usR h3{margin:2px 0 8px;font-size:22px}'+
 '#mzUS .usR .sk{display:flex;flex-direction:column;gap:8px}#mzUS .usR button,#mzUS .usR .skx{display:none!important}'+
 '#mzUS .usNext{position:absolute;right:16px;bottom:14px;padding:12px 26px;font:900 20px/1 sans-serif;color:#fff;background:linear-gradient(#ffb03c,#e8622e);border:3px solid #fff;border-radius:999px;box-shadow:0 4px 0 #9a2c0c;cursor:pointer;z-index:5}'+
 '#mzUS .usSkip{position:absolute;right:16px;bottom:14px;padding:10px 22px;font:bold 18px sans-serif;color:#fff;background:rgba(0,0,0,.55);border:2px solid rgba(255,255,255,.75);border-radius:26px;cursor:pointer;z-index:5}'+
 '#mzUS .usNext{font-size:24px;padding:14px 30px}';
 document.head.appendChild(s)}
function show(k,rar,done){
 var A=window.__mzLab||{},HD=A.HD||{},d=HD[k];if(!d){if(done)done();return}
 var nm=(window.MZ_NAME&&window.MZ_NAME[k])||d.n,pic='';try{var LP=window.__mzLabPics||{},lp=LP[nm]||LP[d.n];pic=lp?'../'+encodeURIComponent(lp):A.heroPic(k)||''}catch(e){}   /* ★ T1218gf 和圖鑑同一套立繪、同一支影片 */
 var walk='';try{walk=A.imU('h_'+k+'_walk')}catch(e){walk='../muzha-test/img/h_'+k+'_walk.webp'}
 var wasP=false;try{wasP=A.paused;A.paused=true}catch(e){}
 var ov=null,ended=false;
 function finish(){if(ended)return;ended=true;try{if(ov){ov.classList.remove('on');var o2=ov;setTimeout(function(){o2.remove()},380)}}catch(e){}
  var shown=false;try{shown=window.mzSigIntro&&window.mzSigIntro(k,true)}catch(e){}
  var back=function(){try{A.paused=wasP}catch(e){}if(done)try{done()}catch(e){}};
  if(shown){var iv=setInterval(function(){if(!document.getElementById('sigIn')){clearInterval(iv);back()}},250)}else back()}
 function stage(html){ov.innerHTML='<div class="usRays"></div><div class="usStage">'+html+'</div>';return ov.querySelector('.usStage')}
 function reveal(){css();ov=document.createElement('div');ov.id='mzUS';if(rar==='UR')ov.classList.add('ur');document.body.appendChild(ov);requestAnimationFrame(function(){ov.classList.add('on')});
  stage((pic?'<img class="usArt" src="'+pic+'" alt="'+esc(nm)+'">':'<div class="usArt" style="width:240px;height:240px;background:url('+walk+') 0 0/960px 720px no-repeat'+(window.hsSty?window.hsSty(k):'')+'"></div>')+'<div class="usTag"><span class="r">'+esc(rar||'')+'</span><b>'+esc(d.n)+'</b><small>🎉 解鎖成功！加入你的英雄隊伍</small></div><button class="usSkip" type="button">下一步 ▶</button>');
  try{playSfx('sfx-level-up',.7)}catch(e){}
  var t=setTimeout(burst,3200);ov.querySelector('.usSkip').onclick=function(e){e.stopPropagation();clearTimeout(t);burst()}}
 var bDone=false;function burst(){if(bDone)return;bDone=true;var MB=window.MZ_BVDB||{},mu=MB[nm]||MB[d.n]||'',f=mu||BV[nm]||BV[d.n]||(d.n+'動畫.mp4'),bn=(d.bu&&d.bu.n)||'爆發';
  if(f){var u=mu||'../'+encodeURIComponent(f)+'?v='+BV_VER;var st=stage('<div class="usBn">💥 爆發「'+esc(bn)+'」</div><video playsinline autoplay preload="auto" src="'+u+'"></video><button class="usSkip" type="button">跳過 ⏭</button>'),v=st.querySelector('video'),go=false,nx=function(){if(go)return;go=true;try{v.pause()}catch(e){}panel()};
   v.muted=A.sndOn===false;v.onended=nx;v.onerror=function(){burstPic()};var p=v.play();if(p&&p.catch)p.catch(function(){v.muted=true;v.play().catch(function(){})});setTimeout(nx,6500);st.querySelector('.usSkip').onclick=function(e){e.stopPropagation();nx()}}
  else burstPic()}
 var bpDone=false;function burstPic(){if(bpDone)return;bpDone=true;var u='';try{u=A.burstSrc?A.burstSrc(k):''}catch(e){}if(!u)u=pic;var st=stage('<div class="usBn">💥 爆發「'+esc((d.bu&&d.bu.n)||'')+'」</div>'+(u?'<img class="usBi" src="'+u+'" alt="">':'')+'<button class="usSkip" type="button">跳過 ⏭</button>'),t=setTimeout(panel,2600);st.querySelector('.usSkip').onclick=function(e){e.stopPropagation();clearTimeout(t);panel()}}
 var pDone=false;function panel(){if(pDone)return;pDone=true;var sk='';try{sk=window.__mzDexSk?window.__mzDexSk(k):''}catch(e){}
  var st=stage('<div class="usP"><div class="usL"><div class="nm">'+esc(d.n)+'</div><div class="pic">'+(pic?'<img src="'+pic+'" alt="">':'')+'</div></div><div class="walk"><div style="position:absolute;inset:0'+(window.hsSty?window.hsSty(k):'')+'"><i class="sh"></i><i class="wk" style="background-image:url('+walk+')"></i></div></div><div class="usR"><h3>📜 技能說明（幻境迷宮）</h3>'+(sk||'')+'</div><button class="usNext" type="button">下一步：特色玩法 ▶</button></div>');
  var bx=st.querySelector('.usP'),fit=function(){try{bx.style.zoom=Math.max(.4,Math.min(2.4,Math.min(window.innerWidth*.97/1100,window.innerHeight*.94/700))).toFixed(3)}catch(e){}};fit();window.addEventListener('resize',fit);
  st.querySelector('.usNext').onclick=function(e){e.stopPropagation();window.removeEventListener('resize',fit);finish()}}
 var hasRare=rar==='SSR'||rar==='UR';
 try{_lxpsStarOpen(1,hasRare?[0]:[],reveal,hasRare?[]:[0])}catch(e){reveal()}
 setTimeout(function(){if(!ov&&!ended)reveal()},12000)}
window.__mzStarOpen=_lxpsStarOpen;window.__mzUSCss=css;   /* ★ 12-21 至寶展示(mzTreShow)共用星空開場與樣式 */
window.mzUnlockShow=function(k,rar,done){try{if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C()}}catch(e){}try{_sfxMuted=!!(window.__mzLab&&window.__mzLab.sndOn===false)}catch(e){}show(k,rar,done)};
})();

/* ★ 老師 12-21「看成果有得到至寶要出現全畫面召喚過場展現至寶圖片和能力介紹，比照主遊戲召喚星空獲得 SSR 角色的格式」
   流程：星空開場(神話/傳說＝彩色、其他＝金色) → 全畫面至寶登場(圖＋稀有度＋名字＋能力說明) → 右下「下一個／收下！」。多件就一件一件來。 */
(function(){'use strict';
var TS_CSS=false;function tsCss(){if(TS_CSS)return;TS_CSS=true;var s=document.createElement('style');s.id='mzTS-css';
 s.textContent='#mzUS .usTre{height:min(46vh,440px);max-width:80vw;margin-bottom:24vh}#mzUS .usEm{display:flex;align-items:center;justify-content:center;font-size:min(34vh,300px);line-height:1;width:auto}'+
 '#mzUS .usTag .usTx{max-width:min(920px,92vw);margin:8px auto 0;font-size:clamp(16px,2vw,23px);line-height:1.55;color:#fff6d8;background:rgba(10,6,40,.62);padding:8px 16px;border-radius:12px;box-shadow:0 0 0 2px rgba(255,214,120,.45)}';
 document.head.appendChild(s)}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
window.mzTreShow=function(list,done){list=(list||[]).filter(Boolean);if(!list.length){if(done)done();return}
 var A=window.__mzLab||{},wasP=false;try{wasP=A.paused;A.paused=true}catch(e){}var i=0,ov=null,ended=false;
 function sfx(id,v){try{if(A&&A.sndOn!==false&&A.advSfx)A.advSfx(id,v)}catch(e){}}
 function drop(){try{if(ov){ov.classList.remove('on');var o2=ov;setTimeout(function(){o2.remove()},380)}}catch(e){}ov=null}
 function end(){if(ended)return;ended=true;drop();try{A.paused=wasP}catch(e){}if(done)try{done()}catch(e){}}
 function one(){var q=list[i];try{window.__mzUSCss&&window.__mzUSCss()}catch(e){}tsCss();
  ov=document.createElement('div');ov.id='mzUS';if(q.r==='mythic')ov.classList.add('ur');document.body.appendChild(ov);requestAnimationFrame(function(){ov&&ov.classList.add('on')});
  ov.innerHTML='<div class="usRays"></div><div class="usStage">'+(q.img?'<img class="usArt usTre" src="'+q.img+'" alt="" onerror="this.outerHTML=\'<div class=&quot;usArt usTre usEm&quot;>'+esc(q.ic||'💎')+'</div>\'">':'<div class="usArt usTre usEm">'+esc(q.ic||'💎')+'</div>')+
   '<div class="usTag"><span class="r">'+esc(q.rn?q.rn+'・至寶':'至寶')+'</span><b>'+esc(q.n)+(q.lv>1?' Lv.'+q.lv:'')+'</b><small class="usTx">'+esc(q.txt||'')+'</small></div><button class="usSkip" type="button">'+(i<list.length-1?'下一個 ▶':'收下！ ✔')+'</button></div>';
  sfx('sfx-level-up',.7);
  ov.querySelector('.usSkip').onclick=function(e){e.stopPropagation();i++;drop();if(i<list.length)go();else end()}}
 function go(){var q=list[i],top=q.r==='mythic'||q.r==='legend',shown=false,nx=function(){if(shown||ended)return;shown=true;one()};
  try{if(typeof window.__mzStarOpen==='function')window.__mzStarOpen(1,top?[0]:[],nx,top?[]:[0]);else nx()}catch(e){nx()}setTimeout(nx,12000)}
 go()};
})();
