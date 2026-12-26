/* 圖鑑右側捲動條(老師 12-26「所有的圖鑑右邊都補一個好看的下拉捲動條」)
   主遊戲、荒島小遊戲、幻境迷宮共用。iPad 的 Safari 會自動藏掉內建捲動條，所以自己畫一條，手指和滑鼠都能拖。
   要多加一個圖鑑：在 SEL 補上「真正在捲動的那一塊」的選擇器即可。只管畫面，不碰存檔與連線。 */
(function(){
'use strict';
if(window._lxpsCodexBar) return;
var D = document;
var SEL = [
  /* 主遊戲：英雄、英雄詳情、魔物、寵物、獎章、至寶、裝備 */
  '#hero-page-grid', '#hero-detail-box', '#monster-page-content', '#pet-page-content', '#medal-page-content',
  '#medal-page-overlay .m2-list', '#medal-page-overlay .m2-subs', '#medal-page-overlay .m2-pb',
  '#tt-grid', '#tt-detail', '#gg-grid', '#gg-detail',
  /* 荒島：自然圖鑑、夥伴圖鑑(同一種大面板)、物品說明 */
  '#isl-modal .isl-cxbox > .bd', '#isl-modal .isl-bagbox.wide.full > .bd',
  /* 幻境：英雄圖鑑(清單、各分頁)、魔物圖鑑、BOSS 圖鑑 */
  '#lxdex .gg', '#lxdex .pane', '#lxdex .atp', '#fieldBook section', '#mbox .bdxL'
].join(',');
/* 疊在圖鑑右上／右下角的按鈕：捲動條要從它下面開始、到它上面為止，才按得到 */
var AVOID = '#ctrl-bar, #ctrl-collapse, #hero-detail-box > button, #medal-page-overlay .m2-fab';
var CSS = '.lxsb{position:absolute;box-sizing:border-box;touch-action:none;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;padding:0;margin:0}'
 + '.lxsb.off{display:none}'
 + '.lxsb i{position:absolute;display:block;box-sizing:border-box;pointer-events:none}'
 + '.lxsb .tk{left:50%;top:0;bottom:0;width:var(--w);margin-left:calc(var(--w) / -2);border-radius:99px;background:linear-gradient(90deg,#1b1238,#3a2a6b 45%,#241845);box-shadow:inset 0 0 0 calc(var(--w) * .1) #b98a35,0 1px 3px rgba(0,0,0,.45)}'
 + '.lxsb .th{left:50%;width:calc(var(--w) * 1.3);margin-left:calc(var(--w) * -.65);border-radius:99px;background:linear-gradient(90deg,#d9922a,#ffe9a3 38%,#ffc94d 62%,#b86f16);border:calc(var(--w) * .12) solid #fff6d2;box-shadow:0 0 0 calc(var(--w) * .08) #7a4a10,0 2px 5px rgba(0,0,0,.5)}'
 + '.lxsb .th:after{content:"";position:absolute;left:22%;right:22%;top:50%;height:calc(var(--w) * .75);margin-top:calc(var(--w) * -.375);background:repeating-linear-gradient(180deg,#9a5c12 0,#9a5c12 calc(var(--w) * .13),transparent calc(var(--w) * .13),transparent calc(var(--w) * .31))}'
 + '.lxsb:hover .th,.lxsb.drag .th{filter:brightness(1.12)}'
 + '.lxsb-on{scrollbar-width:none !important;-ms-overflow-style:none !important}'
 + '.lxsb-on::-webkit-scrollbar{display:none !important;width:0 !important;height:0 !important}';
var bars = [], queued = false;

function make(el){
  var b = D.createElement('div'), tk = D.createElement('i'), th = D.createElement('i');
  b.className = 'lxsb off'; tk.className = 'tk'; th.className = 'th';
  b.setAttribute('aria-hidden', 'true'); b.setAttribute('data-lxps-nodrag', '1');
  b.appendChild(tk); b.appendChild(th);
  var o = { el: el, b: b, th: th, grab: 0, on: false };
  function to(y){   /* y＝手指在螢幕上的位置 */
    var r = b.getBoundingClientRect(), t = th.getBoundingClientRect(), room = r.height - t.height;
    if(room > 0) el.scrollTop = Math.max(0, Math.min(1, (y - r.top - o.grab) / room)) * (el.scrollHeight - el.clientHeight);
    place(o);
  }
  b.addEventListener('pointerdown', function(e){
    if(e.button) return;
    var t = th.getBoundingClientRect();
    o.grab = (e.clientY >= t.top && e.clientY <= t.bottom) ? e.clientY - t.top : t.height / 2;   /* 點空白處：滑塊中心直接跳過去 */
    o.on = true; b.classList.add('drag');
    try{ b.setPointerCapture(e.pointerId); }catch(_){}
    to(e.clientY); e.preventDefault(); e.stopPropagation();
  });
  b.addEventListener('pointermove', function(e){ if(!o.on) return; to(e.clientY); e.preventDefault(); e.stopPropagation(); });
  function end(e){ o.on = false; b.classList.remove('drag'); e.stopPropagation(); }
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
  /* 不讓後面的卡片、關閉視窗、拖曳捲動收到這些事件 */
  ['click', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend'].forEach(function(n){
    b.addEventListener(n, function(e){ e.stopPropagation(); }, { passive: true });
  });
  return o;
}

/* 位置一律用「螢幕上量到的」換算：主遊戲舞台有縮放、手機版有些圖鑑又另外放大(zoom)，直接用 offset 會偏掉 */
function place(o){
  var el = o.el, b = o.b, over = el.scrollHeight - el.clientHeight, r = el.getBoundingClientRect();
  if(over < 24 || r.height < 90 || !el.offsetWidth){ b.classList.add('off'); o.key = ''; return; }
  var seen = !b.classList.contains('off') ? b.getBoundingClientRect() : { left: 0, top: 0 };
  var key = [r.width, r.height, r.left - seen.left, r.top - seen.top, over, window.innerHeight].map(Math.round).join();
  if(key !== o.key) layout(o, r);
  move(o);
}
function layout(o, r){
  var el = o.el, b = o.b, s = b.style, W = window.innerHeight <= 520 ? 11 : 15, hit = W * 1.9, pad = 5;
  var ke = r.width / el.offsetWidth || 1, need = Math.ceil((hit + 2) / ke);
  if(o.need !== need){                                  /* 右邊留出位置，不蓋到卡片 */
    o.need = need; el.style.removeProperty('padding-right');
    if(parseFloat(getComputedStyle(el).paddingRight) < need) el.style.setProperty('padding-right', need + 'px', 'important');
  }
  b.classList.remove('off');
  s.left = '0px'; s.top = '0px'; s.width = '100px'; s.height = '100px';
  var q = b.getBoundingClientRect(), k = q.width / 100 || 1;
  var cs = getComputedStyle(el), bt = (parseFloat(cs.borderTopWidth) || 0) * ke, br = (parseFloat(cs.borderRightWidth) || 0) * ke, bb = (parseFloat(cs.borderBottomWidth) || 0) * ke;
  var top = r.top + bt + pad, bot = r.bottom - bb - pad, x1 = r.right - br, x0 = x1 - hit, mid = (top + bot) / 2;
  Array.prototype.forEach.call(D.querySelectorAll(AVOID), function(a){
    var t = a.getBoundingClientRect(); if(!t.width || t.right <= x0 || t.left >= x1 || t.height > r.height / 2) return;
    if(el.contains(a)) t = { top: t.top + el.scrollTop * ke, bottom: t.bottom + el.scrollTop * ke };   /* 會跟著捲走的，用還沒捲動時的位置算 */
    if(t.bottom > top && t.bottom < mid) top = t.bottom + 4;
    else if(t.top < bot && t.top > mid) bot = t.top - 4;
  });
  o.h = (bot - top) / k;
  s.setProperty('--w', (W / k).toFixed(2) + 'px');
  s.width = hit / k + 'px'; s.height = o.h + 'px';
  s.left = (r.right - br - hit - q.left) / k + 'px';
  s.top = (top - q.top) / k + 'px';
  var z = parseInt(cs.zIndex, 10); s.zIndex = (z > 0 ? z : 0) + 6;
  o.min = 46 / k;
  var n = b.getBoundingClientRect(), r2 = el.getBoundingClientRect();
  o.key = [r2.width, r2.height, r2.left - n.left, r2.top - n.top, el.scrollHeight - el.clientHeight, window.innerHeight].map(Math.round).join();
}
function move(o){
  var el = o.el, over = Math.max(1, el.scrollHeight - el.clientHeight);
  var th = Math.min(o.h * .8, Math.max(o.min, o.h * el.clientHeight / el.scrollHeight));
  o.th.style.height = th + 'px';
  o.th.style.top = (o.h - th) * Math.max(0, Math.min(1, el.scrollTop / over)) + 'px';
}

function attach(o){   /* 放在捲動區旁邊(同一層)，跟著圖鑑一起開關、一起被蓋住 */
  var p = o.el.parentNode; if(!p || o.b.parentNode === p) return;
  p.insertBefore(o.b, o.el === p.firstElementChild && o.el !== p.lastElementChild ? o.el.nextSibling : o.el);
}

function tick(){
  if(D.hidden) return;
  bars = bars.filter(function(o){
    if(o.el.isConnected) return true;
    o.el._lxsb = null; if(o.b.parentNode) o.b.parentNode.removeChild(o.b); return false;
  });
  var L = D.querySelectorAll(SEL), i, el, o;
  for(i = 0; i < L.length; i++){
    el = L[i]; if(!el.getClientRects().length) continue;
    o = el._lxsb;
    if(!o){
      if(el.scrollHeight - el.clientHeight < 24 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      o = el._lxsb = make(el); el.classList.add('lxsb-on'); bars.push(o);
    }
    attach(o); if(!o.on) place(o);
  }
}
function soon(){
  if(queued) return; queued = true;
  requestAnimationFrame(function(){ queued = false; bars.forEach(function(o){ if(!o.on && o.b.isConnected && o.el.getClientRects().length) place(o); }); });
}
function start(){
  var s = D.createElement('style'); s.id = 'lxps-codexbar-css'; s.textContent = CSS; D.head.appendChild(s);
  D.addEventListener('scroll', function(e){ if(e.target && e.target._lxsb) soon(); }, true);
  window.addEventListener('resize', soon);
  setInterval(tick, 350);
}
window._lxpsCodexBar = { tick: tick, sel: SEL };
if(D.body) start(); else D.addEventListener('DOMContentLoaded', start);
})();
