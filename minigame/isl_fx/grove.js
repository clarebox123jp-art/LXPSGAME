/* ★ 荒島風動分層(Codex grove 1222 第2～4批：森林等16景、海岸營地15景、山谷極地海底12景)。
   資料 grove_data.js；每景兩張同版面圖集 grove/<key>_a.webp(可動草木，原像素去背)、<key>_g.webp(同位置補地，只在草木下方)。
   野外：可見範圍一張「背景畫布」(補地＋全部草木，在原圖與舊動態層之上、角色與採集物之下)；
         每個角色一張小「前景畫布」(只畫比他腳底更前面的草木)，交給 islFgTick 依腳底排序。
         前景片(island_fg2)扣掉會動的草木，原遮擋深度改由前景畫布負責；補地比草木外擴 6px 並蓋在舊風動層之上(覆蓋區舊風動看不到，不用逐格挖洞)；腳邊草葉在覆蓋區不畫。
   營地：只加背景畫布(疊在營地風動與第 8 組之上；營地原本就沒有植物遮擋)。
   減少動態 ⇒ 不掛；一般 20 格/秒、省電 10 格/秒；圖還沒載完 ⇒ 照舊顯示原圖。換場景釋放圖集。只改畫面，不動碰撞/存檔/戰鬥/任務。
   緊急關閉：localStorage.islGroveOff='1' 或 window._islGroveOff=1 */
(function(root){
'use strict';
var TY = ['c','v','g','b','carpet','canopy','sail','grass','shrub','bush','kelp','vine','fir','rust','crown','grain','pendant'];
var CANOPY = { 0:1, 5:1, 6:1, 14:1, 12:1 };          /* 樹冠類：跳躍/飛行中仍可在頭上 */
var GROUND = { 2:1, 3:1, 4:1, 7:1, 8:1, 9:1, 13:1, 15:1 };   /* 地面草叢：腳邊草葉在這裡不重複畫 */
var Z = null, C = null, dataWait = null;
function off(){ try{ return !!root._islGroveOff || localStorage.getItem('islGroveOff') === '1'; }catch(e){ return !!root._islGroveOff; } }
function ver(){ return root.MG_VER || ''; }
function needData(js, cb){
  if(root.IslGroveData) return cb(true);
  if(dataWait){ dataWait.push(cb); return; }
  dataWait = [cb];
  js('grove_data', function(ok){ var q = dataWait; dataWait = null; for(var i = 0; i < q.length; i++){ try{ q[i](ok && !!root.IslGroveData); }catch(e){} } });
}
function loadImg(u){ return new Promise(function(res, rej){ var i = new Image(); i.decoding = 'async'; i.onload = function(){ (i.decode ? i.decode() : Promise.resolve()).then(function(){ res(i); }, function(){ res(i); }); }; i.onerror = rej; i.src = u; }); }
function blobUrl(cv){ return new Promise(function(res){ try{ cv.toBlob(function(b){ res(b ? URL.createObjectURL(b) : ''); }, 'image/png'); }catch(e){ res(''); } }); }

/* ── 場景 ── */
function Scene(key, d, k){
  var n = d.n, p = d.p, i, o;
  this.key = key; this.b = d.b; this.W = d.W; this.H = d.H; this.k = k; this.n = n;
  this.parts = [];
  for(i = 0; i < n; i++){
    o = { x:p[i*10], y:p[i*10+1], w:p[i*10+2], h:p[i*10+3], u:p[i*10+4], v:p[i*10+5], px:p[i*10+6], py:p[i*10+7], t:p[i*10+8], amp:p[i*10+9] / 1000, i:i, a:0, vel:0, sh:0, sv:0 };
    o.depth = d.b === 'f' ? o.y + o.h : o.py;   /* 沒有對到前景片的草木：底線(支點)以上的角色被它蓋住 */
    this.parts.push(o);
  }
  this.water = /^deep/.test(key); this.inside = /cave|dg_/.test(key);
  this.dead = false; this.ready = false; this.last = 0; this.tPrev = 0;
  this.fronts = []; this.urls = [];
  /* 腳邊草葉擋格：32px 一格 */
  var gw = Math.ceil(this.W / 32), gh = Math.ceil(this.H / 32), gx, gy;
  this.gw = gw; this.block = new Uint8Array(gw * gh); this.cover = new Uint8Array(gw * gh);
  for(i = 0; i < n; i++){ o = this.parts[i];
    for(gy = Math.max(0, o.y >> 5); gy <= Math.min(gh - 1, (o.y + o.h) >> 5); gy++)
      for(gx = Math.max(0, o.x >> 5); gx <= Math.min(gw - 1, (o.x + o.w) >> 5); gx++) this.cover[gy * gw + gx] = 1; }
  for(i = 0; i < n; i++){ o = this.parts[i]; if(!GROUND[o.t]) continue;
    for(gy = Math.max(0, (o.y + o.h * .3) >> 5); gy <= Math.min(gh - 1, (o.y + o.h + 6) >> 5); gy++)
      for(gx = Math.max(0, o.x >> 5); gx <= Math.min(gw - 1, (o.x + o.w) >> 5); gx++) this.block[gy * gw + gx] = 1; }
}
Scene.prototype.load = function(){
  var s = this, base = 'isl_fx/grove/' + s.key, v = '?v=' + ver();
  return Promise.all([loadImg(base + '_a.webp' + v), loadImg(base + '_g.webp' + v)]).then(function(r){ if(s.dead) throw 0; s.A = r[0]; s.G = r[1]; });
};
Scene.prototype.release = function(){
  var s = this, i, m;
  s.dead = true; s.ready = false;
  if(s.cv && s.cv.parentNode) s.cv.parentNode.removeChild(s.cv);
  for(i = 0; i < s.fronts.length; i++) if(s.fronts[i].c.parentNode) s.fronts[i].c.parentNode.removeChild(s.fronts[i].c);
  try{ s.patchFree(); }catch(e){}
  if(s.fgEls && s.fgOrig) for(i = 0; i < s.fgEls.length; i++){ try{ if(s.fgEls[i].el.style.backgroundImage === s.fgSet) s.fgEls[i].el.style.backgroundImage = s.fgOrig; }catch(e){} }
  for(i = 0; i < s.urls.length; i++){ try{ URL.revokeObjectURL(s.urls[i]); }catch(e){} }
  if(s.A) s.A.src = ''; if(s.G) s.G.src = '';
  s.A = s.G = s.cv = s.g = null; s.fronts = []; s.urls = [];
};
/* 前景片(island_fg2)：重疊的可動草木改由前景畫布遮擋，深度沿用該片的底線；靜態前景扣掉它們 */
Scene.prototype.fgPrep = function(fg){
  var s = this;
  if(!fg || !fg.b || !fg.els || !fg.els.length || !fg.url) return Promise.resolve();
  var k = s.k, B = fg.b;
  return loadImg(fg.url).then(function(im){
    if(s.dead) return;
    var c = document.createElement('canvas'), g, fa, ac, ag, aa, i, o, x, y, cnt, hit, fx, fy, j, p, best, bo, ov, hits = [], W = im.naturalWidth, H = im.naturalHeight;
    var sx = W / B[2], sy = H / B[3];   /* 前景圖像素 / 世界像素 */
    c.width = W; c.height = H; g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    fa = g.getImageData(0, 0, W, H).data;
    ac = document.createElement('canvas'); ac.width = s.A.naturalWidth; ac.height = s.A.naturalHeight; ag = ac.getContext('2d', { willReadFrequently: true }); ag.drawImage(s.A, 0, 0);
    var id0 = ag.getImageData(0, 0, ac.width, ac.height); aa = id0.data;
    /* 扣前景用的二值遮罩：草木不透明度過半才扣掉前景(半透明柔邊保留靜態前景，靜止時不會透出後面的人或物) */
    var bin = new ImageData(ac.width, ac.height), bd = bin.data; for(x = 3; x < aa.length; x += 4) bd[x] = aa[x] >= 128 ? 255 : 0;
    ag.putImageData(bin, 0, 0);
    for(i = 0; i < s.n; i++){ o = s.parts[i]; cnt = hit = 0;
      for(y = 0; y < o.h; y += 2) for(x = 0; x < o.w; x += 2){
        if(aa[((o.v + y) * s.A.naturalWidth + o.u + x) * 4 + 3] < 128) continue; cnt++;
        fx = Math.floor(((o.x + x) / k - B[0]) * sx); fy = Math.floor(((o.y + y) / k - B[1]) * sy);
        if(fx >= 0 && fy >= 0 && fx < W && fy < H && fa[(fy * W + fx) * 4 + 3] > 96) hit++; }
      if(!cnt || hit < cnt * .3) continue;
      /* 找所屬的遮蔽片：含草木底部中點者優先，否則取重疊面積最大 */
      best = null; bo = 0;
      for(j = 0; j < fg.els.length; j++){ p = fg.els[j];
        ov = Math.max(0, Math.min(p.x + p.w, (o.x + o.w) / k) - Math.max(p.x, o.x / k)) * Math.max(0, Math.min(p.y + p.h, (o.y + o.h) / k) - Math.max(p.y, o.y / k));
        if(o.px / k > p.x && o.px / k < p.x + p.w && (o.y + o.h) / k > p.y && (o.y + o.h) / k <= p.y + p.h + 8) ov += 1e7;
        if(ov > bo){ bo = ov; best = p; } }
      if(best){ o.depth = (best.by + 6) * k; o.fg = 1; hits.push(o); }
    }
    if(!hits.length){ c.width = c.height = 1; ac.width = ac.height = 1; return; }
    g.globalCompositeOperation = 'destination-out';
    for(i = 0; i < hits.length; i++){ o = hits[i];
      g.drawImage(ac, o.u, o.v, o.w, o.h, (o.x / k - B[0]) * sx, (o.y / k - B[1]) * sy, o.w / k * sx, o.h / k * sy); }
    ac.width = ac.height = 1;
    return blobUrl(c).then(function(u){ c.width = c.height = 1; if(!u || s.dead){ if(u) URL.revokeObjectURL(u); throw 0; } s.urls.push(u); s.fgUrl = 'url("' + u + '")'; s.fgSrc = fg.url; });
  });   /* 前景圖讀不到/不能取像素 ⇒ 整組不掛(避免靜態前景與動態草木重影) */
};

/* ── 物理(各批照 Codex 原式，dt 校正) ── */
function stepF(s, o, t, dt, A){   /* 森林 grove.js */
  var v = o.t === 1, tree = o.t === 0, amp = tree ? .011 : v ? .033 : .024, j, a, dx, dy, d, hit, force = 0, st;
  var wind = Math.sin(t * 1.8 - o.px * .005) + .44 * Math.sin(t * 3.1 + o.i * .45) + .22 * Math.cos(t * 4.3 + o.y * .007);
  if(!tree) for(j = 0; j < A.length; j++){ a = A[j]; if(a.air) continue;
    dx = o.px - a.x; dy = o.y + o.h - a.y; d = Math.hypot(dx / (.55 * o.w + 24), dy / (.35 * o.h + 27)); if(d >= 1) continue;
    hit = Math.sign(dx + .15 * a.vx) * (1 - d * d) * Math.min(.128, 10 / o.h); if(Math.abs(hit) > Math.abs(force)) force = hit; }
  var target = amp * wind + force; st = Math.min(dt, .06) / 3;
  for(j = 0; j < 3; j++){ o.vel += ((target - o.a) * 165 - o.vel * 13) * st; o.a += o.vel * st; }
  o.r = v ? -o.a : o.a;
}
function stepC(s, o, t, dt, A){   /* 海岸營地 coast.js：4 地被 5 樹冠 6 帆布 7 草 8 灌木 */
  var carpet = o.t === 4, canopy = o.t === 5, sail = o.t === 6, grass = o.t === 7, ax = o.px, ay = o.py, j, a, dx, dy, dist, press, reach = 0;
  var breeze = Math.sin(t * 1.85 + ax * .013 + ay * .002) + .41 * Math.sin(t * 3.15 - ax * .012 + ay * .01);
  var dd = Math.max(o.w, o.h), amp = carpet ? .017 : canopy ? .029 : sail ? .034 : grass ? .088 : .043;
  if(!canopy && !sail) for(j = 0; j < A.length; j++){ a = A[j]; if(a.air) continue;
    dx = ax - a.x; dy = ay - a.y; dist = Math.hypot(dx, dy * 1.5) / (dd * .51 + s.W * .015);
    if(dist < 1){ press = (1 - dist * dist) * (carpet ? .045 : grass ? .35 : .144) * Math.sign(dx + a.vx * .27 || 1); if(Math.abs(press) > Math.abs(reach)) reach = press; } }
  dt = Math.min(.045, dt);
  o.vel += ((amp * breeze + reach) - o.a) * 142 * dt; o.vel *= Math.exp(-9 * dt); o.a += o.vel * dt; o.r = o.a;
}
function stepW(s, o, t, dt, A){   /* 山谷極地海底 wild/index.html：9 bush 10 kelp 11 vine 12 fir 13 rust 14 crown 15 grain 16 pendant */
  var x = o.px, y = o.py, amp = o.amp, j, a, f = dt * 30;
  var u = t * (s.water ? 1.32 : o.t === 16 ? 3.8 : 2.1) - x / s.W * 11 + y / s.H * 1.8;
  var wind = (.76 * Math.sin(u) + .24 * Math.sin(u * 1.73 + y)) * (.71 + .29 * Math.sin(.81 * t - x / s.W * 5));
  if(o.t === 9 || o.t === 13 || o.t === 15) for(j = 0; j < A.length; j++){ a = A[j]; if(a.air) continue;
    if(Math.hypot(a.x - o.px, a.y - o.py + o.h * .4) < o.w * .55){ o.sv = a.x < o.px ? .028 : -.028; break; } }
  o.sv = (o.sv - .13 * o.sh * f) * Math.pow(.8, f); o.sh = Math.max(-amp, Math.min(amp, o.sh + o.sv * f));
  o.r = Math.max(-amp, Math.min(amp, wind * amp + o.sh)) * (s.inside ? .45 : 1);
}
Scene.prototype.step = function(t, dt, A){
  var f = this.b === 'f' ? stepF : this.b === 'c' ? stepC : stepW, i;
  for(i = 0; i < this.n; i++) f(this, this.parts[i], t, dt, A);
};
Scene.prototype.drawParts = function(g, ox, oy, x0, y0, x1, y1, pick){
  var s = this, P = s.parts, i, o, c, n;
  g.setTransform(1, 0, 0, 1, 0, 0);
  for(i = 0; i < s.n; i++){ o = P[i]; if(o.x > x1 || o.y > y1 || o.x + o.w < x0 || o.y + o.h < y0 || (pick && !pick(o))) continue;
    g.drawImage(s.G, o.u, o.v, o.w, o.h, o.x - ox, o.y - oy, o.w, o.h); }
  for(i = 0; i < s.n; i++){ o = P[i]; if(o.x - 24 > x1 || o.y - 24 > y1 || o.x + o.w + 24 < x0 || o.y + o.h + 24 < y0 || (pick && !pick(o))) continue;
    if(!o.r || Math.abs(o.r) < 2e-4){ g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.A, o.u, o.v, o.w, o.h, o.x - ox, o.y - oy, o.w, o.h); continue; }
    c = Math.cos(o.r); n = Math.sin(o.r);
    g.setTransform(c, n, -n, c, o.px - ox, o.py - oy); g.drawImage(s.A, o.u, o.v, o.w, o.h, o.x - o.px, o.y - o.py, o.w, o.h); }
  g.setTransform(1, 0, 0, 1, 0, 0);
};
/* 背景畫布增量重畫：只重畫位移超過 0.35px 的草木(連同相交者，裁在髒區內)；全部沒動就不碰畫布 */
Scene.prototype.drawDirty = function(g, ox, oy, x0, y0, x1, y1, full){
  var s = this, P = s.parts, i, j, o, q, m, R = [], hit;
  if(full){
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    s.drawParts(g, ox, oy, x0, y0, x1, y1, null);
    for(i = 0; i < s.n; i++) P[i].rd = P[i].r || 0;
    return s.n;
  }
  for(i = 0; i < s.n; i++){ o = P[i]; if(o.x > x1 || o.y > y1 || o.x + o.w < x0 || o.y + o.h < y0) continue;
    if(o.dg === undefined) o.dg = Math.hypot(o.w, o.h);
    if(Math.abs((o.r || 0) - (o.rd || 0)) * o.dg < .35) continue;
    m = Math.ceil(o.dg * (Math.abs(o.r || 0) + Math.abs(o.rd || 0))) + 3;
    R.push([o.x - m, o.y - m, o.x + o.w + m, o.y + o.h + m]); o.rd = o.r || 0; }
  if(!R.length) return 0;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath();
  for(j = 0; j < R.length; j++){ q = R[j]; g.rect(q[0] - ox, q[1] - oy, q[2] - q[0], q[3] - q[1]); g.clearRect(q[0] - ox, q[1] - oy, q[2] - q[0], q[3] - q[1]); }
  g.clip();
  s.drawParts(g, ox, oy, x0, y0, x1, y1, function(o){
    for(var k = 0; k < R.length; k++){ var r = R[k]; if(o.x - 24 < r[2] && o.x + o.w + 24 > r[0] && o.y - 24 < r[3] && o.y + o.h + 24 > r[1]) return true; }
    return false; });
  g.restore();
  return R.length;
};
/* 對到前景片的草木：畫在該前景片(.isl-fg)裡的子畫布，顯示/隱藏/層級全由遊戲原本的前景片決定(與原遮擋完全相同) */
Scene.prototype.patchInit = function(fe){
  var s = this, i, j, p, c, L, o, k = s.k;
  s.patchFree();
  s.pcEl0 = fe[0] && fe[0].el; s.pcs = [];
  for(i = 0; i < fe.length; i++){ p = fe[i]; L = [];
    for(j = 0; j < s.n; j++){ o = s.parts[j]; if(!o.fg) continue;
      if(o.x / k - 24 < p.x + p.w && (o.x + o.w) / k + 24 > p.x && o.y / k - 24 < p.y + p.h && (o.y + o.h) / k + 24 > p.y) L.push(o); }
    if(!L.length) continue;
    c = document.createElement('canvas'); c.className = 'isl-grove-fg'; c.setAttribute('aria-hidden', 'true');
    c.width = Math.round(p.w * k); c.height = Math.round(p.h * k); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;';
    p.el.appendChild(c); s.pcs.push({ p: p, c: c, g: c.getContext('2d'), L: L, on: false });
  }
};
Scene.prototype.patchFree = function(){ var s = this, i; for(i = 0; s.pcs && i < s.pcs.length; i++) if(s.pcs[i].c.parentNode) s.pcs[i].c.parentNode.removeChild(s.pcs[i].c); s.pcs = []; s.pcEl0 = null; };
Scene.prototype.patchDraw = function(onlyNew){
  var s = this, i, j, q, o, g, c, n, k = s.k, ox, oy;
  for(i = 0; s.pcs && i < s.pcs.length; i++){ q = s.pcs[i];
    if(q.p.el.style.display !== 'block'){ q.on = false; continue; }
    if(onlyNew && q.on) continue;
    g = q.g; ox = q.p.x * k; oy = q.p.y * k; q.on = true;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.c.width, q.c.height);
    for(j = 0; j < q.L.length; j++){ o = q.L[j]; c = Math.cos(o.r || 0); n = Math.sin(o.r || 0);
      g.setTransform(c, n, -n, c, o.px - ox, o.py - oy); g.drawImage(s.A, o.u, o.v, o.w, o.h, o.x - o.px, o.y - o.py, o.w, o.h); g.drawImage(s.A, o.u, o.v, o.w, o.h, o.x - o.px, o.y - o.py, o.w, o.h); }   /* 畫兩次：柔邊半透明處補足不透明度 */
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
};
/* 前景畫布只畫草木本身(不畫補地) */
Scene.prototype.drawFront = function(g, ox, oy, x0, y0, x1, y1, pick){
  var s = this, P = s.parts, i, o, c, n, any = false;
  for(i = 0; i < s.n; i++){ o = P[i]; if(o.x - 24 > x1 || o.y - 24 > y1 || o.x + o.w + 24 < x0 || o.y + o.h + 24 < y0 || !pick(o)) continue;
    if(!any){ any = true; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); }
    c = Math.cos(o.r || 0); n = Math.sin(o.r || 0);
    g.setTransform(c, n, -n, c, o.px - ox, o.py - oy); g.drawImage(s.A, o.u, o.v, o.w, o.h, o.x - o.px, o.y - o.py, o.w, o.h); g.drawImage(s.A, o.u, o.v, o.w, o.h, o.x - o.px, o.y - o.py, o.w, o.h); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  return any;
};
Scene.prototype.blocked = function(x, y, all){ var gx = x >> 5, gy = y >> 5; return gx >= 0 && gy >= 0 && gx < this.gw && !!(all ? this.cover : this.block)[gy * this.gw + gx]; };
function velOf(s, el, x, y, t){
  var m = s.vm || (s.vm = new WeakMap()), r = el && m.get(el), vx = 0;
  if(r && t > r.t){ vx = (x - r.x) / Math.max(.016, t - r.t); if(!isFinite(vx)) vx = 0; }
  if(el){ if(!r || t - r.t > .03) m.set(el, { x: x, y: y, t: t, vx: vx }); else vx = r.vx; }
  return Math.max(-600, Math.min(600, vx));
}
function start(key, o, kind){
  var d = root.IslGroveData && root.IslGroveData[key];
  if(!d) return null;
  var k = d.W / o.w, s = new Scene(key, d, k);
  s.img = o.img; s.kind = kind;
  s.load().then(function(){
    return kind === 'zone' ? s.fgPrep(o.fg) : null;
  }).then(function(){ if(!s.dead) s.ready = true; }, function(){ s.dead = true; });
  return s;
}
function placeBack(s, parent, after){
  if(!s.cv){ s.cv = document.createElement('canvas'); s.cv.className = 'isl-grove'; s.cv.setAttribute('aria-hidden', 'true');
    s.cv.style.cssText = 'position:absolute;pointer-events:none;'; s.g = s.cv.getContext('2d'); }
  if(s.cv.parentNode !== parent || s.cv.previousSibling !== after) parent.insertBefore(s.cv, after.nextSibling);
}

/* ── 野外：islFgTick 每幀呼叫 ── */
function zone(o){
  if(off() || o.still){ if(Z){ Z.release(); Z = null; } return; }
  var img = o.img, key = o.key;
  if(!img || !key || !img.naturalWidth){ return; }
  if(Z && (Z.key !== key || Z.img !== img || Z.dead)){ Z.release(); Z = null; }
  if(!Z){
    if(!root.IslGroveData){ needData(o.js, function(){}); return; }
    Z = start(key, o, 'zone'); if(!Z) return;
  }
  var s = Z, t = performance.now() / 1000, map = o.map, i, a, A = [], k = s.k, fe, run;
  s.seen = t;
  if(!s.ready) return;
  /* 前景片換成扣掉可動草木的版本(換日夜背景時遊戲會重設，這裡跟著換回) */
  if(s.fgUrl && o.fg && o.fg.els){ fe = o.fg.els;
    if(o.fg.url !== s.fgSrc){ /* 背景鍵換了：前景圖不同，整組重來 */ s.release(); Z = null; return; }
    s.fgEls = fe; s.fgOrig = 'url("' + s.fgSrc + '")'; s.fgSet = s.fgUrl;
    for(i = 0; i < fe.length; i++) if(fe[i].el.style.backgroundImage !== s.fgUrl) fe[i].el.style.backgroundImage = s.fgUrl;
    if(s.pcEl0 !== fe[0].el) s.patchInit(fe); }
  /* 背景畫布：緊接在原圖與舊動態層(.isl-sfx)之後 */
  var last = img, nx; while((nx = last.nextElementSibling) && nx !== s.cv && nx.tagName === 'CANVAS' && !/isl-grove-front|isl-grass-step|isl-amb|fallback/.test(nx.className || '') && nx.id !== 'isl-grass') last = nx;
  placeBack(s, img.parentNode, last);
  for(i = 0; i < o.actors.length; i++){ a = o.actors[i];
    run = { el: a.el, x: a.x * k, y: a.y * k, size: (a.size || 64) * k, lift: a.lift || 0 };
    run.air = run.lift > 3 || (a.el && a.el.dataset && (a.el.dataset.bridge === '1' || a.el.dataset.fly === '1'));
    run.vx = velOf(s, a.el, run.x, run.y, t) ; A.push(run); }
  var low = !!o.low;
  if(!s.last || t - s.last >= (low ? .1 : .05)){
    var dt = s.last ? Math.min(.12, t - s.last) : .05; s.last = t;
    s.step(t, dt, A);
    /* 可見範圍(原圖像素)；地圖整張可見時就是整張 */
    var mr = map.getBoundingClientRect(), pr = (map.parentElement || map).getBoundingClientRect(), sc = mr.width / o.w || 1;
    var vx0 = Math.max(0, (Math.max(pr.left, 0) - mr.left) / sc - 96), vy0 = Math.max(0, (Math.max(pr.top, 0) - mr.top) / sc - 96);
    var vx1 = Math.min(o.w, (Math.min(pr.right, innerWidth) - mr.left) / sc + 96), vy1 = Math.min(o.h, (Math.min(pr.bottom, innerHeight) - mr.top) / sc + 96);
    if(!(vx1 > vx0 && vy1 > vy0)){ vx0 = 0; vy0 = 0; vx1 = o.w; vy1 = o.h; }
    vx0 = Math.floor(vx0 / 64) * 64; vy0 = Math.floor(vy0 / 64) * 64; vx1 = Math.min(o.w, Math.ceil(vx1 / 64) * 64); vy1 = Math.min(o.h, Math.ceil(vy1 / 64) * 64);
    var cw = Math.round((vx1 - vx0) * k), ch = Math.round((vy1 - vy0) * k), cs = s.cv.style;
    var full = false;
    if(s.cv.width !== cw || s.cv.height !== ch){ s.cv.width = cw; s.cv.height = ch; full = true; }
    if(s.ox !== vx0 || s.oy !== vy0 || s.cw !== cw || s.ch !== ch){ cs.left = vx0 + 'px'; cs.top = vy0 + 'px'; cs.width = (vx1 - vx0) + 'px'; cs.height = (vy1 - vy0) + 'px'; s.ox = vx0; s.oy = vy0; s.cw = cw; s.ch = ch; full = true; }
    s.drawDirty(s.g, vx0 * k, vy0 * k, vx0 * k, vy0 * k, vx1 * k, vy1 * k, full);
    s.patchDraw();
  }
  else s.patchDraw(true);   /* 這一幀剛被遊戲打開的前景片立刻補畫，不等下一拍 */
  /* 每個角色一張前景畫布：比腳底更前面的草木蓋在他身上 */
  var used = 0, f, bx0, by0, bx1, by1, w, h;
  for(i = 0; i < A.length; i++){ a = A[i]; if(!a.el || a.el.parentNode !== map || !isFinite(a.y)) continue;
    bx0 = Math.floor(a.x - a.size * .62 - 8); bx1 = Math.ceil(a.x + a.size * .62 + 8);
    by0 = Math.floor(a.y - a.size * 1.3 - (isFinite(a.lift) ? Math.min(a.lift, 240) * k : 0)); by1 = Math.ceil(a.y + 10 * k);
    w = bx1 - bx0; h = by1 - by0; if(w <= 0 || h <= 0 || w > 2000 || h > 2000) continue;
    f = s.fronts[used]; if(!f){ f = { c: document.createElement('canvas') }; f.c.className = 'isl-grove-front'; f.c.setAttribute('aria-hidden', 'true'); f.c.style.cssText = 'position:absolute;pointer-events:none;opacity:.85;'; f.g = f.c.getContext('2d'); s.fronts.push(f); }
    if(f.c.width < w || f.c.height < h){ f.c.width = Math.ceil(w / 32) * 32; f.c.height = Math.ceil(h / 32) * 32; }
    var ay = a.y, air = a.air;
    if(!s.drawFront(f.g, bx0, by0, bx0, by0, bx1, by1, function(p){ return !p.fg && p.depth > ay && (!air || CANOPY[p.t]); })) continue;
    if(f.c.parentNode !== map) map.appendChild(f.c);
    f.c.style.display = 'block'; f.c.style.left = bx0 / k + 'px'; f.c.style.top = by0 / k + 'px'; f.c.style.width = f.c.width / k + 'px'; f.c.style.height = f.c.height / k + 'px';
    o.order.push({ el: f.c, base: a.y / k + .3 });
    used++;
  }
  for(i = used; i < s.fronts.length; i++) if(s.fronts[i].c.style.display !== 'none') s.fronts[i].c.style.display = 'none';
}

/* ── 營地：islCampTick 每幀呼叫 ── */
function camp(o){
  if(off() || o.still || o.cabin){ if(C){ C.release(); C = null; } return; }
  var img = o.img, src = img && img.getAttribute('src') || '', m = src.match(/island_camp_(day|night)\.jpg/i), key = m ? 'camp_' + m[1].toLowerCase() : '';
  if(!key || !img.naturalWidth){ if(C){ C.release(); C = null; } return; }
  if(C && (C.key !== key || C.img !== img || C.dead)){ C.release(); C = null; }
  if(!C){
    if(!root.IslGroveData){ needData(o.js, function(){}); return; }
    C = start(key, { img: img, w: 1024, h: 768 }, 'camp'); if(!C) return;
  }
  var s = C, t = performance.now() / 1000, i, after = img, el, A = [], B, r, p;
  s.seen = t;
  if(!s.ready) return;
  for(i = 0; i < o.layers.length; i++){ el = o.layers[i]; if(el && el.parentNode === img.parentNode && el.compareDocumentPosition(after) & 2) after = el; }
  placeBack(s, img.parentNode, after);
  if(s.cv.width !== 1024){ s.cv.width = 1024; s.cv.height = 768; s.cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0;'; s.full = true; }
  if(s.last && t - s.last < (o.low ? .125 : .066)) return;
  var dt = s.last ? Math.min(.12, t - s.last) : .05; s.last = t;
  B = img.getBoundingClientRect();
  function add(e, air){ if(!e || !(B.width > 0)) return; r = e.getBoundingClientRect(); if(!(r.width > 0)) return;
    var x = (r.left + r.width / 2 - B.left) / B.width * 1024, y = (r.bottom - r.height * .04 - B.top) / B.height * 768;
    A.push({ el: e, x: x, y: y, air: !!air, vx: velOf(s, e, x, y, t) }); }
  add(o.hero, o.heroAir);
  for(i = 0; i < (o.pets || []).length; i++){ p = o.pets[i]; if(p && p.el) add(p.el, p.hop || p.fly || p.perch || (p.h || 0) > 3 || (p.el.classList && p.el.classList.contains('mv-fly'))); }
  s.step(t, dt, A);
  s.drawDirty(s.g, 0, 0, 0, 0, 1024, 768, !!s.full); s.full = false;
}

/* 腳邊草葉(IslandGrassDOM)：覆蓋區不重複貼 */
root.islGrassBlocked = function(key, x, y){
  var s = key && key.indexOf('camp_') === 0 ? C : Z;
  if(!s || !s.ready || s.key !== key) return false;
  return s.blocked(x * s.k, y * s.k);
};
/* 腳邊草葉系統的原生灌木葉(islandStep shrubs)：已被分層覆蓋的草木範圍不再疊畫 */
root.islGroveCovered = function(key, x, y){
  var s = key && key.indexOf('camp_') === 0 ? C : Z;
  if(!s || !s.ready || s.key !== key) return false;
  return s.blocked(x * s.k, y * s.k, true);
};
setInterval(function(){
  var t = performance.now() / 1000;
  if(Z && (!Z.img.isConnected || t - (Z.seen || t) > 90)){ Z.release(); Z = null; }
  if(C && (!C.img.isConnected || t - (C.seen || t) > 30)){ C.release(); C = null; }
}, 2000);
root.IslGrove = { zone: zone, camp: camp, stats: function(){ var s = Z || C; return s ? { key: s.key, ready: s.ready, parts: s.n, fronts: s.fronts.filter(function(f){ return f.c.style.display === 'block'; }).length, fg: s.parts.filter(function(p){ return p.fg; }).length } : null; },
  fgParts: function(){ return Z ? Z.parts.filter(function(p){ return p.fg; }).map(function(p){ return [p.px / Z.k, p.depth / Z.k, p.y / Z.k, p.h / Z.k, p.t]; }) : []; },
  release: function(){ if(Z){ Z.release(); Z = null; } if(C){ C.release(); C = null; } } };
})(window);
