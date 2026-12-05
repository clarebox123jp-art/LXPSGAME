/* ════════════════════════════════════════════════════════════════════════
 * ui_layout.js — GM 版面調整（主遊戲＋小遊戲／荒島 共用）
 * ★ v5.576.0（2026-12-05・老師「給 GM 調整圖片、介面位置、文字尺寸的特殊功能，
 *   儲存並發布到雲端後整個遊戲套用，並自動產生新版號」＋「Ctrl+U 快捷鍵、右上影音設定選單入口、
 *   小遊戲與荒島也要能調、所有點得到的圖片/框架/文字都能微調、文字 ±1 級、鎖定/解鎖、圖層 ±1」
 *   ＋「只要有任何改變，離開調整模式時必定詢問：儲存並發布新版號，或取消修改(復原)」）
 *
 * 【資料】雲端 gameConfig/uiLayout（只有 GM 能寫）：
 *   { ver:版面版號, at:時間, by:'GM', schema:1,
 *     main:{ pc:[規則], ipad:[規則], phone:[規則] },   ← 主遊戲
 *     mini:{ pc:[…], ipad:[…], phone:[…] } }          ← 小遊戲＋荒島(同一頁)
 *   規則 = { s:CSS 選擇器, x,y:位移 px, k:大小倍率, f:文字級數(每級 ×1.1), z:圖層, p:補 position, lk:鎖定 }
 *   發布紀錄 gameConfig/gm_uiLayoutHist（gm_ 前綴＝只有 GM 讀得到）最近 20 版，可一鍵回復。
 * 【套用】產生一張 <style>，用 CSS 的 translate / scale / z-index（!important）蓋上去：
 *   ・translate/scale 是獨立屬性，會和遊戲原本的 transform 動畫疊加，不會把動畫蓋掉。
 *   ・文字級數用 scale 視覺放大(每級 ×1.1)。iPad Safari 的 CSS zoom 放不大文字(見 pxscale 備忘)，
 *     改 font-size 又會和 #lxps-ipad-pxscale-js 互相乘倍率，所以統一用 scale；缺點是不會把旁邊的東西推開。
 *   ・設定是雲端資料、不經 Service Worker 快取 ⇒ 每次調版面都不必改程式版號；版面有自己的版號，
 *     開著的遊戲收到新版號立刻套用。本機另存一份快取，下次開遊戲在雲端連上之前就先套用。
 * 【保險】網址加 ?nolayout ⇒ 完全不套用任何版面調整（調壞了 GM 自己也救得回來）。
 * ════════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
if(window.LXL) return;
var VER = 'v5.576.0';
var CACHE_KEY = 'lxps_uiLayout_cache_v1';
var PAGE = /\/minigame\//.test(location.pathname) ? 'mini' : 'main';
var OFF = /[?&]nolayout\b/.test(location.search);
var DEVS = ['pc', 'ipad', 'phone'];
var DEV_NAME = { pc:'電腦', ipad:'iPad', phone:'手機' };
var PAGE_NAME = { main:'主遊戲', mini:'小遊戲／荒島' };
var FSTEP = 1.1;          // 文字每一級的倍率
var KSTEP = 0.05;         // 大小每按一下 ±5%

/* ── 小工具 ── */
function $(id){ return document.getElementById(id); }
function clone(o){ return o == null ? o : JSON.parse(JSON.stringify(o)); }
function num(v, lo, hi){ v = +v; if(!isFinite(v)) v = 0; if(lo != null && v < lo) v = lo; if(hi != null && v > hi) v = hi; return Math.round(v * 10) / 10; }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
function fmtTime(ms){ try{ var d = new Date(ms); function p(n){ return (n < 10 ? '0' : '') + n; } return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }catch(e){ return ''; } }

function devClass(){
  var ua = navigator.userAgent || '';
  var touch = (navigator.maxTouchPoints || 0) > 1;
  var sw = Math.min(screen.width || innerWidth, screen.height || innerHeight);
  if(/iPhone|iPod/.test(ua) || (/Android/.test(ua) && /Mobile/.test(ua)) || (touch && sw < 600)) return 'phone';
  if(/iPad/.test(ua) || (/Macintosh/.test(ua) && touch) || (/Android/.test(ua) && !/Mobile/.test(ua))) return 'ipad';
  return 'pc';
}
function isGM(){
  try{
    if(typeof window._isAdminUser === 'function') return !!window._isAdminUser();
    if(window.mgLayoutHost) return !!window.mgLayoutHost.isGM();   /* 小遊戲:MG 在 IIFE 內，由 mgLayoutHost 出口回答 */
  }catch(e){}
  return false;
}

/* ── 雲端讀寫：主遊戲用 game_cloud.js 掛的 window._fbUiLayout；小遊戲用 MG.fb.db(compat) ── */
function be(){
  if(window._fbUiLayout) return window._fbUiLayout;
  var db = window.mgLayoutHost && window.mgLayoutHost.db();
  if(db){
    var d = function(id){ return db.collection('gameConfig').doc(id); };
    return {
      get:      function(){ return d('uiLayout').get().then(function(s){ return s.exists ? s.data() : null; }); },
      watch:    function(cb, onErr){ return d('uiLayout').onSnapshot(function(s){ cb(s.exists ? s.data() : null); }, function(e){ if(onErr) onErr(e); }); },
      save:     function(x){ return d('uiLayout').set(x); },
      histGet:  function(){ return d('gm_uiLayoutHist').get().then(function(s){ return s.exists ? s.data() : null; }); },
      histSave: function(x){ return d('gm_uiLayoutHist').set(x); }
    };
  }
  return null;
}

/* ── 已發布版面(pub)與本機快取 ── */
var pub = null;
try{ pub = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); }catch(e){ pub = null; }
function cacheWrite(d){ try{ localStorage.setItem(CACHE_KEY, JSON.stringify(d)); }catch(e){} }

/* ── 選擇器安全檢查(只接受單純的 CSS 選擇器，擋掉 {}<>@; 之類可夾帶其他樣式的字元) ── */
function validSel(s){
  if(typeof s !== 'string' || !s || s.length > 500) return false;
  if(/[{}<@;\\]/.test(s) || /lxl-/.test(s)) return false;   /* '>' 是子元素選擇器，要允許 */
  try{ document.querySelector(s); return true; }catch(e){ return false; }
}
function kOf(r){
  var k = +(r.k == null ? 1 : r.k); if(!isFinite(k) || k <= 0) k = 1; k = Math.max(0.2, Math.min(5, k));
  var f = Math.max(-8, Math.min(12, (r.f | 0)));
  return k * Math.pow(FSTEP, f);
}
function listOf(doc, page, dev){ return (doc && doc[page] && Array.isArray(doc[page][dev])) ? doc[page][dev] : []; }
function cssOf(list){
  var out = [];
  list.forEach(function(r){
    if(!r || !validSel(r.s)) return;
    var p = [], x = num(r.x, -4000, 4000), y = num(r.y, -4000, 4000), k = kOf(r);
    if(x || y) p.push('translate:' + x + 'px ' + y + 'px!important');
    if(Math.abs(k - 1) > 0.0005) p.push('scale:' + k.toFixed(4) + '!important');
    if(r.z != null && isFinite(r.z)){ p.push('z-index:' + Math.max(-999, Math.min(99999, r.z | 0)) + '!important'); if(r.p) p.push('position:relative!important'); }
    if(p.length) out.push(r.s + '{' + p.join(';') + '}');
  });
  return out.join('\n');
}
/* 調整模式中實際套用的清單＝目前的調整，但清單裡打 ✗(不修改) 的項目換回雲端原本的樣子 */
function effList(page, dev){
  var L = clone(listOf(work, page, dev)) || [];
  items.forEach(function(it){
    if(it.st !== 'no' || it.page !== page || it.dev !== dev) return;
    L = L.filter(function(r){ return r && r.s !== it.sel; });
    if(it.base) L.push(clone(it.base));
  });
  return L;
}

/* ── 改文字(★ 老師「創藝工坊也讓 GM 可以修改介面文字」)：規則 { t0:原本的字, t:改成的字 }。
   只改「沒有子元素的純文字元素」，而且只有畫面上的字還是原本那句(t0)時才替換——
   分數、名字、倒數這類會變動的字不會被蓋掉。遊戲重畫畫面時由 MutationObserver 補套。 ── */
var textRules = [], textMod = [], textObs = null, textPend = 0;
function runText(){
  textPend = 0;
  var want = [], i, j, r, els, el;
  for(i = 0; i < textRules.length; i++){
    r = textRules[i];
    try{ els = document.querySelectorAll(r.s); }catch(e){ continue; }
    for(j = 0; j < els.length; j++){
      el = els[j];
      if(el.childElementCount || inUI(el)) continue;
      var cur = el.textContent;
      if(el.__lxlSet != null && cur === el.__lxlSet && el.__lxlT0 === r.t0){
        if(cur !== r.t){ el.textContent = r.t; el.__lxlSet = el.textContent; }
        want.push(el); continue;
      }
      if(cur.trim() === r.t0){
        el.__lxlOrig = cur; el.__lxlT0 = r.t0;
        el.textContent = r.t; el.__lxlSet = el.textContent;
        if(textMod.indexOf(el) < 0) textMod.push(el);
        want.push(el);
      }
    }
  }
  /* 規則拿掉/改成不修改：把我們改過、而且遊戲沒有再動過的字還原 */
  for(i = textMod.length - 1; i >= 0; i--){
    el = textMod[i];
    if(want.indexOf(el) >= 0) continue;
    if(el.isConnected && el.textContent === el.__lxlSet && el.__lxlOrig != null) el.textContent = el.__lxlOrig;
    el.__lxlSet = null; textMod.splice(i, 1);
  }
}
function schedText(){ if(!textPend) textPend = setTimeout(runText, 120); }
function setTextRules(L){
  textRules = L.filter(function(r){ return r && typeof r.t === 'string' && typeof r.t0 === 'string' && r.t0 && validSel(r.s); })
               .map(function(r){ return { s: r.s, t0: r.t0, t: r.t.slice(0, 300) }; });
  if((textRules.length || textMod.length) && !textObs && window.MutationObserver && document.body){
    textObs = new MutationObserver(function(){ if(textRules.length) schedText(); });
    textObs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  runText();
}

var styleEl = null;
function apply(){
  if(OFF) return;
  try{
    var L = editing ? effList(PAGE, editDev) : listOf(pub, PAGE, devClass());
    var css = cssOf(L);
    try{ if(document.body) setTextRules(L); }catch(e2){}
    if(!styleEl){
      styleEl = document.createElement('style');
      styleEl.id = 'lxl-style';
    }
    if(!styleEl.parentNode) (document.head || document.documentElement).appendChild(styleEl);
    if(styleEl.textContent !== css) styleEl.textContent = css;
  }catch(e){ try{ console.warn('[版面調整] 套用失敗', e); }catch(_){} }
}

/* ── 雲端監聽：連不上(未登入/權限/離線)就 60 秒後再試；同時沿用本機快取 ── */
var unwatch = null, watchTries = 0;
function startWatch(){
  if(OFF || unwatch) return;
  var b = be();
  if(!b){ setTimeout(startWatch, 3000); return; }
  try{
    unwatch = b.watch(function(d){
      watchTries = 0;
      if(!d){ return; }
      var newer = !pub || (d.ver | 0) !== (pub.ver | 0) || (d.at || 0) !== (pub.at || 0);
      pub = d; cacheWrite(d);
      if(!editing) apply();
      else if(newer) toast('雲端版面有新版本(第 ' + (d.ver | 0) + ' 版)，離開調整模式後套用');
    }, function(){
      try{ if(unwatch) unwatch(); }catch(e){}
      unwatch = null;
      if(++watchTries < 60) setTimeout(startWatch, 60000);
    }) || function(){};
  }catch(e){ unwatch = null; setTimeout(startWatch, 60000); }
}

/* ════════════════ 調整模式 ════════════════ */
var editing = false, work = null, editDev = 'pc', dirty = false, touched = {}, undoStack = [];
var selEl = null, selStr = '', selCount = 0, selMode = 'one', step = 1, lastPt = null, passThru = false;   /* passThru＝暫時操作遊戲(點擊照常送給遊戲) */
var ui = null, boxEl = null, hovEl = null, rafId = 0, drag = null;
/* ★ 老師「調整清單小視窗」：這一次調過的每一項 { sel, page, dev, base:雲端原本的規則, st:'todo'|'ok'|'no', label, screen }；
   全部打 ✓(確認) 或 ✗(不修改) 才能儲存發布；✗ 的項目當場換回原本的樣子。 */
var items = [], listEl = null, listOpen = false;

function findRule(L, sel){ for(var i = 0; i < L.length; i++) if(L[i] && L[i].s === sel) return L[i]; return null; }
function elFor(sel){ if(sel === selStr && selEl && selEl.isConnected) return selEl; try{ return document.querySelector(sel); }catch(e){ return null; } }
function describeEl(el, sel){
  if(el){
    var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if(t) return t.length > 16 ? t.slice(0, 16) + '…' : t;
    if(el.alt) return '圖片：' + el.alt;
    var src = el.currentSrc || el.src || '';
    if(!src){ try{ var bg = getComputedStyle(el).backgroundImage; var m = /url\(["']?([^"')]+)/.exec(bg || ''); if(m) src = m[1]; }catch(e){} }
    if(src) return '圖片：' + decodeURIComponent(src.split('/').pop().split('?')[0]).slice(0, 24);
  }
  var tail = String(sel).split('>').pop().trim();
  return tail.length > 24 ? tail.slice(0, 24) + '…' : tail;
}
function screenHint(el){
  var top = null, cur = el;
  while(cur && cur.parentElement && cur.parentElement !== document.body){ cur = cur.parentElement; if(okId(cur.id)) top = cur; }
  if(cur && cur.parentElement === document.body && okId(cur.id)) top = cur;
  return (document.title || '').replace(/\s+/g, ' ').slice(0, 20) + (top ? '・#' + top.id : '');
}
function record(sel){
  if(!sel) return;
  var key = PAGE + '|' + editDev + '|' + sel, it = null, i;
  for(i = 0; i < items.length; i++) if(items[i].key === key) it = items[i];
  if(!it){
    var el = elFor(sel);
    it = { key: key, page: PAGE, dev: editDev, sel: sel, base: clone(findRule(listOf(pub, PAGE, editDev), sel)), st: 'todo', label: describeEl(el, sel), screen: el ? screenHint(el) : '' };
    items.push(it);
    if(!listOpen) listOpen = true;
  } else it.st = 'todo';
  dirty = true; touched[PAGE + '/' + editDev] = 1;
}
function itemDiff(it){
  var cur = findRule(listOf(work, it.page, it.dev), it.sel) || {}, b = it.base || {}, p = [];
  if(num(cur.x) !== num(b.x) || num(cur.y) !== num(b.y)) p.push('位置 ' + num(cur.x) + ',' + num(cur.y));
  if((cur.k == null ? 1 : cur.k) !== (b.k == null ? 1 : b.k)) p.push('大小 ' + Math.round((cur.k == null ? 1 : cur.k) * 100) + '%');
  if((cur.f | 0) !== (b.f | 0)) p.push('文字 ' + ((cur.f | 0) > 0 ? '+' : '') + (cur.f | 0) + ' 級');
  if(cur.z !== b.z) p.push('圖層 ' + (cur.z == null ? '原本' : cur.z));
  if(!!cur.lk !== !!b.lk) p.push(cur.lk ? '🔒 鎖定' : '🔓 解鎖');
  if((cur.t || '') !== (b.t || '')) p.push(cur.t != null ? '文字改成「' + (cur.t.length > 12 ? cur.t.slice(0, 12) + '…' : cur.t) + '」' : '文字改回原本');
  return p.length ? p.join('・') : '(和原本一樣)';
}
function pendingCount(){ return items.filter(function(it){ return it.st === 'todo'; }).length; }
function okCount(){ return items.filter(function(it){ return it.st === 'ok'; }).length; }

function curList(create){
  if(!work) work = {};
  if(!work[PAGE]) { if(!create) return []; work[PAGE] = {}; }
  if(!Array.isArray(work[PAGE][editDev])) { if(!create) return []; work[PAGE][editDev] = []; }
  return work[PAGE][editDev];
}
function getRule(create){
  if(!selStr) return null;
  var L = curList(create), i;
  for(i = 0; i < L.length; i++) if(L[i] && L[i].s === selStr) return L[i];
  if(!create) return null;
  var r = { s: selStr };
  L.push(r);
  return r;
}
function isDefault(r){ return !num(r.x) && !num(r.y) && (r.k == null || Math.abs(r.k - 1) < 0.0005) && !(r.f | 0) && r.z == null && !r.lk && r.t == null; }
function mutate(fn){
  if(!selStr) { toast('先點一下畫面上要調整的東西'); return; }
  undoStack.push(clone(curList(false)));
  if(undoStack.length > 80) undoStack.shift();
  record(selStr);
  var r = getRule(true);
  fn(r);
  var L = curList(true), i;
  for(i = L.length - 1; i >= 0; i--) if(isDefault(L[i])) L.splice(i, 1);
  dirty = true; touched[PAGE + '/' + editDev] = 1;
  apply(); paint();
}
function undo(){
  if(!undoStack.length){ toast('沒有上一步了'); return; }
  var prev = undoStack.pop();
  curList(true);
  work[PAGE][editDev] = prev || [];
  dirty = true; touched[PAGE + '/' + editDev] = 1;
  apply(); paint();
}
function lockedSels(){ return curList(false).filter(function(r){ return r && r.lk && validSel(r.s); }).map(function(r){ return r.s; }); }
function isLockedEl(el){
  var L = lockedSels(), i;
  for(i = 0; i < L.length; i++){ try{ if(el.matches(L[i]) || (el.closest && el.closest(L[i]))) return true; }catch(e){} }
  return false;
}

/* ── 由元素產生 CSS 選擇器：先找最近有固定 id 的祖先，往下用「標籤＋穩定 class(＋第幾個)」串起來 ── */
var BAD_CLS = /^(hidden|hide|show|shown|active|on|off|sel|selected|open|opened|closed|disabled|hover|pressed|focus|focused|cur|current|lit|new|done|locked|unlocked|visible|invisible|anim|animate|animated|in|out|tipable|lk|lock|unlock|dim|ok|no|win|lose|err|warn|busy|ready|full|empty|got|owned|cleared|clear|best)$|^(anim|fade|pulse|glow|shake|bounce|is-|has-|lxl|ng-|js-)|\d{3,}/i;
function okId(id){
  if(!id || !/^[A-Za-z_][\w-]*$/.test(id) || /\d{4,}/.test(id) || /^lxl/.test(id)) return false;
  try{ return document.querySelectorAll('#' + id).length === 1; }catch(e){ return false; }
}
function part(el, nth){
  var t = el.tagName.toLowerCase();
  var cls = [].slice.call(el.classList || []).filter(function(c){ return /^[A-Za-z_][\w-]*$/.test(c) && !BAD_CLS.test(c); }).slice(0, 3);
  var s = t + cls.map(function(c){ return '.' + c; }).join('');
  if(nth && el.parentElement){
    var same = [].filter.call(el.parentElement.children, function(c){ return c.tagName === el.tagName; });
    if(same.length > 1) s += ':nth-of-type(' + (same.indexOf(el) + 1) + ')';
  }
  return s;
}
function buildSel(el, mode){
  if(okId(el.id)) return '#' + el.id;
  var parts = [], cur = el, depth = 0, anchor = null;
  while(cur && cur !== document.body && cur !== document.documentElement && depth < 9){
    if(cur !== el && okId(cur.id)){ anchor = '#' + cur.id; break; }
    parts.unshift(part(cur, mode === 'one'));
    cur = cur.parentElement; depth++;
  }
  var head = anchor ? anchor + ' > ' : (cur === document.body ? 'body > ' : '');
  var s = head + parts.join(' > ');
  try{
    var all = document.querySelectorAll(s);
    if([].indexOf.call(all, el) < 0) return mode === 'one' ? s : buildSel(el, 'one');
  }catch(e){ return ''; }
  return s;
}
function select(el){
  if(!el || el === document.body || el === document.documentElement){ selEl = null; selStr = ''; selCount = 0; paint(); return; }
  selEl = el;
  selStr = buildSel(el, selMode);
  try{ selCount = selStr ? document.querySelectorAll(selStr).length : 0; }catch(e){ selCount = 0; }
  paint();
}

/* ── 指到的東西(略過調整面板、外框、鎖定的東西；按住 Alt 可選到鎖定的) ── */
function inUI(t){ return !!(t && t.closest && t.closest('#lxl-ui,#lxl-list,#lxl-dlg,#lxl-toast')); }
function pickAt(x, y, alt){
  var arr = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
  for(var i = 0; i < arr.length; i++){
    var e = arr[i];
    if(!e || e === document.documentElement || e === document.body || inUI(e) || e === boxEl || e === hovEl) continue;
    if(!alt && isLockedEl(e)) continue;
    return e;
  }
  return null;
}

/* ── 拖曳：先量「位移 100px 實際在螢幕上動多少」，自動抵銷外層 zoom/縮放 ── */
function moveFactor(el){
  var r = getRule(false), x0 = r ? num(r.x) : 0, y0 = r ? num(r.y) : 0;
  var oldV = el.style.getPropertyValue('translate'), oldP = el.style.getPropertyPriority('translate');
  var b0 = el.getBoundingClientRect();
  el.style.setProperty('translate', (x0 + 100) + 'px ' + (y0 + 100) + 'px', 'important');
  var b1 = el.getBoundingClientRect();
  if(oldV) el.style.setProperty('translate', oldV, oldP); else el.style.removeProperty('translate');
  var fx = (b1.left - b0.left) / 100, fy = (b1.top - b0.top) / 100;
  if(!(Math.abs(fx) > 0.02)) fx = 1;
  if(!(Math.abs(fy) > 0.02)) fy = 1;
  return { fx: fx, fy: fy };
}
function onPointerDown(e){
  lastPt = { x: e.clientX, y: e.clientY };
  var t = pickAt(e.clientX, e.clientY, e.altKey);
  if(!t){ select(null); return; }
  var onSel = selEl && (t === selEl || selEl.contains(t));
  if(!onSel) select(t);
  if(!selEl) return;
  if(isLockedEl(selEl)){ toast('🔒 這個已鎖定，先按「解鎖」才能移動'); return; }
  var r = getRule(false), f = moveFactor(selEl);
  drag = { sx: e.clientX, sy: e.clientY, rx: r ? num(r.x) : 0, ry: r ? num(r.y) : 0, fx: f.fx, fy: f.fy, moved: false, pushed: false };
}
function onPointerMove(e){
  if(!editing) return;
  if(!drag){
    if(e.pointerType === 'mouse' && !passThru && !inUI(e.target)) hoverAt(e.clientX, e.clientY, e.altKey); else if(passThru) hovTarget = null;
    return;
  }
  e.preventDefault(); e.stopImmediatePropagation();
  var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if(!drag.moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
  drag.moved = true;
  if(!drag.pushed){ undoStack.push(clone(curList(false))); drag.pushed = true; record(selStr); }
  var r = getRule(true);
  r.x = Math.round(drag.rx + dx / drag.fx);
  r.y = Math.round(drag.ry + dy / drag.fy);
  dirty = true; touched[PAGE + '/' + editDev] = 1;
  apply(); paintVals();
  if(drag.moved && !drag.listed){ drag.listed = true; paintList(); }
}
function onPointerUp(e){
  if(drag){
    if(drag.moved){ var L = curList(true), i; for(i = L.length - 1; i >= 0; i--) if(isDefault(L[i])) L.splice(i, 1); apply(); paint(); }
    drag = null;
    e.preventDefault(); e.stopImmediatePropagation();
  }
}

/* 調整模式中，攔下所有點擊/觸控，不讓遊戲按鈕真的被按到 */
var BLOCK = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu', 'touchstart', 'touchend'];
function onCap(e){
  if(!editing || passThru || inUI(e.target)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if(e.type === 'pointerdown') onPointerDown(e);
  else if(e.type === 'pointerup') onPointerUp(e);
}
function onTouchMove(e){ if(editing && drag) e.preventDefault(); }   /* 拖曳中不讓 iPad 捲動畫面 */

/* ── 外框 ── */
function placeBox(b, el, color){
  if(!el || !el.isConnected){ b.style.display = 'none'; return; }
  var r = el.getBoundingClientRect();
  b.style.display = 'block';
  b.style.left = (r.left - 2) + 'px'; b.style.top = (r.top - 2) + 'px';
  b.style.width = (r.width + 4) + 'px'; b.style.height = (r.height + 4) + 'px';
  b.style.borderColor = color;
}
var hovTarget = null;
function hoverAt(x, y, alt){ hovTarget = pickAt(x, y, alt); }
function loop(){
  if(!editing){ rafId = 0; return; }
  if(selEl && !selEl.isConnected && selStr){ try{ var n = document.querySelector(selStr); if(n) selEl = n; }catch(e){} }
  placeBox(boxEl, selEl, selEl && isLockedEl(selEl) ? '#9aa4b2' : '#ff3b8d');
  if(hovTarget && hovTarget !== selEl) placeBox(hovEl, hovTarget, '#39c5ff'); else hovEl.style.display = 'none';
  rafId = requestAnimationFrame(loop);
}

/* ── 鍵盤 ── */
function onKey(e){
  var k = e.key;
  if((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (k === 'u' || k === 'U')){
    if(!isGM()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    toggle();
    return;
  }
  if(!editing) return;
  if(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !inUI(e.target)) return;
  if(passThru && !dlgOpen) return;
  if(dlgOpen && e.target && e.target.closest && e.target.closest('#lxl-dlg') && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && k !== 'Escape'){ e.stopImmediatePropagation(); return; }
  if(dlgOpen){ if(k === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); closeDlg(); } return; }
  var big = e.shiftKey ? 10 : step, done = true;
  if((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'Z')) undo();
  else if(k === 'ArrowLeft')  nudge(-big, 0);
  else if(k === 'ArrowRight') nudge(big, 0);
  else if(k === 'ArrowUp')    nudge(0, -big);
  else if(k === 'ArrowDown')  nudge(0, big);
  else if(k === '+' || k === '=') act('k+');
  else if(k === '-' || k === '_') act('k-');
  else if(k === ']') act('f+');
  else if(k === '[') act('f-');
  else if(k === 'PageUp') act('z+');
  else if(k === 'PageDown') act('z-');
  else if(k === 'l' || k === 'L') act('lock');
  else if(k === 'Escape'){ if(passThru){ done = false; } else select(null); }
  else done = false;
  if(done){ e.preventDefault(); e.stopImmediatePropagation(); }
}
function nudge(dx, dy){ mutate(function(r){ r.x = num((r.x || 0) + dx); r.y = num((r.y || 0) + dy); }); }

/* ── 面板 ── */
var CSS_UI =
  '#lxl-ui{position:fixed;left:8px;top:8px;z-index:2147483646;width:330px;max-height:calc(100vh - 16px);overflow:auto;background:#141b2d;color:#fff;border:3px solid #ff3b8d;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.55);font:13px/1.35 "Microsoft JhengHei","PingFang TC",sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;}' +
  '#lxl-ui *{box-sizing:border-box;}' +
  '#lxl-ui button,#lxl-dlg button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font-family:inherit;line-height:1.2;white-space:nowrap;}' +
  '#lxl-ui .hd{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#ff3b8d;cursor:move;font-weight:700;font-size:14px;}' +
  '#lxl-ui .hd .t{flex:1;}' +
  '#lxl-ui .hd button{background:rgba(0,0,0,.25);border:0;color:#fff;border-radius:8px;padding:4px 8px;font-size:13px;cursor:pointer;}' +
  '#lxl-ui .bd{padding:8px 9px 10px;}' +
  '#lxl-ui .row{display:flex;align-items:center;gap:5px;margin:5px 0;flex-wrap:wrap;}' +
  '#lxl-ui .lb{width:38px;color:#ffd166;font-weight:700;flex:none;}' +
  '#lxl-ui .v{min-width:46px;text-align:center;color:#9fe6ff;font-weight:700;}' +
  '#lxl-ui button.b{background:#2b3a5c;color:#fff;border:1px solid #4d6aa3;border-radius:8px;min-width:34px;height:32px;padding:0 8px;font-size:13px;cursor:pointer;}' +
  '#lxl-ui button.b:active{transform:translateY(1px);}' +
  '#lxl-ui button.b.on{background:#ff3b8d;border-color:#ff8fc0;}' +
  '#lxl-ui button.b:disabled{opacity:.35;}' +
  '#lxl-ui button.g{background:#1f7a4d;border-color:#47c286;}' +
  '#lxl-ui button.r{background:#7a2b33;border-color:#d16a76;}' +
  '#lxl-ui .sel{background:#0b1120;border-radius:8px;padding:5px 7px;font:11px/1.3 Consolas,monospace;color:#c8d3f5;word-break:break-all;max-height:52px;overflow:auto;}' +
  '#lxl-ui .st{margin-top:7px;font-size:12px;color:#aab6d3;}' +
  '#lxl-ui .st b{color:#ffd166;}' +
  '#lxl-ui .hint{font-size:11px;color:#8090b0;margin-top:4px;}' +
  '#lxl-ui.min .bd{display:none;}' +
  '.lxl-box{position:fixed;z-index:2147483645;pointer-events:none;border:2px dashed #ff3b8d;border-radius:4px;display:none;box-shadow:0 0 0 1px rgba(0,0,0,.4);}' +
  '#lxl-dlg{position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;font:15px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif;}' +
  '#lxl-dlg .box{background:#141b2d;color:#fff;border:3px solid #ff3b8d;border-radius:16px;padding:18px 20px;width:min(460px,92vw);max-height:86vh;overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.6);}' +
  '#lxl-dlg h3{margin:0 0 8px;font-size:18px;color:#ffd166;}' +
  '#lxl-dlg .btns{display:flex;flex-direction:column;gap:8px;margin-top:14px;}' +
  '#lxl-dlg button{display:block;width:100%;border-radius:10px;border:2px solid #4d6aa3;background:#2b3a5c;color:#fff;font-size:15px;padding:10px 12px;cursor:pointer;text-align:left;}' +
  '#lxl-dlg button.g{background:#1f7a4d;border-color:#47c286;}' +
  '#lxl-dlg button.r{background:#7a2b33;border-color:#d16a76;}' +
  '#lxl-dlg .it{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #2b3a5c;font-size:14px;}' +
  '#lxl-dlg .it span{flex:1;}' +
  '#lxl-dlg .it button{width:auto;flex:none;padding:6px 10px;font-size:13px;}' +
  '#lxl-list{position:fixed;left:346px;top:8px;z-index:2147483646;width:290px;max-height:calc(100vh - 16px);display:flex;flex-direction:column;background:#141b2d;color:#fff;border:3px solid #39c5ff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.55);font:13px/1.35 "Microsoft JhengHei","PingFang TC",sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;}' +
  '#lxl-list *{box-sizing:border-box;}' +
  '#lxl-list button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font-family:inherit;cursor:pointer;}' +
  '#lxl-list .hd{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#39c5ff;color:#0b1120;cursor:move;font-weight:700;font-size:14px;border-radius:10px 10px 0 0;}' +
  '#lxl-list .hd .t{flex:1;}' +
  '#lxl-list .hd button{background:rgba(0,0,0,.18);border-radius:8px;padding:3px 8px;}' +
  '#lxl-list .cnt{padding:5px 9px;font-size:12px;color:#aab6d3;border-bottom:1px solid #2b3a5c;}' +
  '#lxl-list .ls{overflow:auto;flex:1;min-height:40px;}' +
  '#lxl-list .it{display:flex;gap:7px;align-items:flex-start;padding:7px 9px;border-bottom:1px solid #22304d;cursor:pointer;}' +
  '#lxl-list .it:hover{background:#1d2740;}' +
  '#lxl-list .it.cur{background:#2b2140;box-shadow:inset 3px 0 0 #ff3b8d;}' +
  '#lxl-list .ck{flex:none;width:30px;height:30px;border-radius:8px;border:2px solid #4d6aa3;background:#0b1120;font-size:17px;font-weight:700;}' +
  '#lxl-list .ck.ok{background:#1f7a4d;border-color:#47c286;}' +
  '#lxl-list .ck.no{background:#7a2b33;border-color:#d16a76;}' +
  '#lxl-list .tx{flex:1;min-width:0;}' +
  '#lxl-list .tx b{display:block;font-size:13px;word-break:break-all;}' +
  '#lxl-list .tx small{display:block;color:#9fe6ff;font-size:11px;margin-top:2px;}' +
  '#lxl-list .tx i{display:block;color:#7f8db0;font-size:10px;font-style:normal;margin-top:1px;}' +
  '#lxl-list .it.no .tx b{text-decoration:line-through;color:#d16a76;}' +
  '#lxl-list .ft{padding:8px 9px;border-top:1px solid #2b3a5c;}' +
  '#lxl-list .ft button{width:100%;height:36px;border-radius:10px;background:#1f7a4d;border:2px solid #47c286;color:#fff;font-size:14px;font-weight:700;}' +
  '#lxl-list .ft button:disabled{opacity:.4;cursor:not-allowed;}' +
  '#lxl-list .ft .h{font-size:11px;color:#ffd166;margin-bottom:5px;}' +
  '#lxl-list.min .ls,#lxl-list.min .ft,#lxl-list.min .cnt{display:none;}' +
  '#lxl-dlg textarea{width:100%;min-height:70px;margin-top:8px;border-radius:10px;border:2px solid #4d6aa3;background:#0b1120;color:#fff;font:16px/1.4 "Microsoft JhengHei","PingFang TC",sans-serif;padding:8px;box-sizing:border-box;}' +
  '#lxl-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;background:rgba(20,27,45,.95);color:#fff;border:2px solid #ff3b8d;border-radius:12px;padding:8px 14px;font:14px "Microsoft JhengHei","PingFang TC",sans-serif;pointer-events:none;transition:opacity .3s;}';

function ensureUI(){
  if(ui) return;
  var st = document.createElement('style'); st.id = 'lxl-ui-css'; st.textContent = CSS_UI;
  (document.head || document.documentElement).appendChild(st);
  boxEl = document.createElement('div'); boxEl.className = 'lxl-box'; boxEl.id = 'lxl-box';
  hovEl = document.createElement('div'); hovEl.className = 'lxl-box'; hovEl.id = 'lxl-hov'; hovEl.style.borderStyle = 'dotted';
  ui = document.createElement('div'); ui.id = 'lxl-ui'; ui.setAttribute('data-lxps-no-pczoom', '1');
  document.body.appendChild(boxEl); document.body.appendChild(hovEl); document.body.appendChild(ui);
  ui.addEventListener('click', function(e){
    var b = e.target.closest('[data-a]'); if(!b || b.disabled) return;
    e.preventDefault(); act(b.getAttribute('data-a'), b);
  });
  /* 拖曳面板標題列 */
  function dragHead(box){
    box.addEventListener('pointerdown', function(e){
      var hd = e.target.closest('.hd'); if(!hd || e.target.closest('button')) return;
      var r = box.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
      function mv(ev){ box.style.left = Math.max(0, Math.min(innerWidth - 60, r.left + ev.clientX - sx)) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - 40, r.top + ev.clientY - sy)) + 'px'; }
      function up(){ window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', up, true); }
      window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', up, true);
    });
  }
  dragHead(ui);
  /* 📋 調整清單小視窗 */
  listEl = document.createElement('div'); listEl.id = 'lxl-list'; listEl.setAttribute('data-lxps-no-pczoom', '1'); listEl.style.display = 'none';
  document.body.appendChild(listEl);
  dragHead(listEl);
  listEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-l]'); if(!b || b.disabled) return;
    e.preventDefault(); listAct(b.getAttribute('data-l'), b.getAttribute('data-i'));
  });
}
function paintList(){
  if(!listEl) return;
  if(!editing || !listOpen){ listEl.style.display = 'none'; return; }
  if(listEl.style.display === 'none'){
    listEl.style.display = '';
    if(!listEl.style.left && ui){ var ur = ui.getBoundingClientRect(); listEl.style.left = Math.max(0, Math.min(innerWidth - 300, ur.right + 8)) + 'px'; listEl.style.top = Math.max(0, ur.top) + 'px'; }
  }
  var pend = pendingCount(), ok = okCount(), no = items.length - pend - ok;
  var rows = items.map(function(it, i){
    var mark = it.st === 'ok' ? '✓' : it.st === 'no' ? '✗' : '';
    var isCur = selStr && it.sel === selStr && it.page === PAGE && it.dev === editDev;
    return '<div class="it' + (it.st === 'no' ? ' no' : '') + (isCur ? ' cur' : '') + '" data-l="go" data-i="' + i + '">' +
      '<button class="ck ' + it.st + '" data-l="ck" data-i="' + i + '" title="打勾＝確認可以；再按一下變 ✗＝不修改">' + mark + '</button>' +
      '<span class="tx"><b>' + (i + 1) + '. ' + esc(it.label) + '</b><small>' + (it.st === 'no' ? '✗ 不修改(維持原本)' : esc(itemDiff(it))) + '</small>' +
      '<i>' + esc(PAGE_NAME[it.page] + '・' + DEV_NAME[it.dev] + (it.screen ? '・' + it.screen : '')) + '</i></span></div>';
  }).join('');
  listEl.innerHTML =
    '<div class="hd"><span class="t">📋 這次的調整(' + items.length + ')</span><button data-l="min">' + (listEl.classList.contains('min') ? '▢' : '—') + '</button><button data-l="close">✕</button></div>' +
    '<div class="cnt">✓ 確認 ' + ok + '　✗ 不修改 ' + no + '　☐ 待確認 <b style="color:' + (pend ? '#ffd166' : '#47c286') + '">' + pend + '</b><br>點項目可以回到那一項繼續調整；確認可以就打勾，再按一下變 ✗ 不修改。</div>' +
    '<div class="ls">' + (rows || '<div style="padding:12px;color:#7f8db0">還沒有調整任何東西。</div>') + '</div>' +
    '<div class="ft">' + (items.length && pend ? '<div class="h">還有 ' + pend + ' 項沒確認，全部打 ✓ 或 ✗ 才能發布。</div>' : '') +
      '<button data-l="pub"' + (items.length && !pend ? '' : ' disabled') + '>💾 儲存並發布(新版號)</button></div>';
}
function listAct(a, idx){
  var it = items[idx | 0];
  if(a === 'min'){ listEl.classList.toggle('min'); paintList(); return; }
  if(a === 'close'){ listOpen = false; paintList(); paint(); return; }
  if(a === 'pub'){ requestExit(); return; }
  if(!it) return;
  if(a === 'ck'){
    it.st = it.st === 'ok' ? 'no' : 'ok';
    apply(); paint(); paintList();
    return;
  }
  if(a === 'go') gotoItem(it);
}
function gotoItem(it){
  if(it.page !== PAGE){ toast('這一項在「' + PAGE_NAME[it.page] + '」，請到那邊再打開版面調整'); return; }
  if(it.dev !== editDev){ editDev = it.dev; undoStack = []; apply(); }
  passThru = false;
  var el = null, all = [], i;
  try{ all = document.querySelectorAll(it.sel); }catch(e){}
  for(i = 0; i < all.length && !el; i++) if(all[i].getClientRects().length) el = all[i];
  if(!el){
    selEl = null; selStr = it.sel; selCount = all.length; paint(); paintList();
    toast('這一項不在目前的畫面' + (it.screen ? '(在「' + it.screen + '」)' : '') + '，請按「🖱 暫時操作遊戲」切過去後再點一次');
    return;
  }
  selEl = el; selStr = it.sel; selCount = all.length;
  try{ var r = el.getBoundingClientRect(); if(r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) el.scrollIntoView({ block: 'center', inline: 'center' }); }catch(e){}
  paint(); paintList();
}
/* ✏️ 改文字 */
function canEditText(el){ return !!(el && !el.childElementCount && (el.textContent || '').trim()); }
function editText(){
  var r = getRule(false), el = selEl;
  if(!(r && r.t != null) && !canEditText(el)){ toast('這個裡面還有其他東西，請按「⬇ 內層」選到文字本身'); return; }
  var t0 = (r && r.t0) || (el ? el.textContent.trim() : '');
  var curT = (r && r.t != null) ? r.t : t0;
  var bx = dlg('<h3>✏️ 修改介面文字</h3><div style="font-size:13px;color:#aab6d3">原本的字：「' + esc(t0) + '」<br>只會改「目前還是原本這句」的地方；會變動的字(分數、名字…)不會被蓋掉。</div><textarea id="lxl-tx" maxlength="300"></textarea>', [
    ['g', '✅ 套用', function(){
      var v = (($('lxl-tx') || {}).value || '').replace(/\r/g, '').trim();
      if(!v){ toast('文字不能是空的'); return true; }
      mutate(function(r){ if(v === t0){ delete r.t; delete r.t0; } else { r.t0 = t0; r.t = v; } });
      paintList();
    }],
    ['', '↺ 改回原本的字', function(){ mutate(function(r){ delete r.t; delete r.t0; }); paintList(); }],
    ['', '取消']
  ]);
  var ta = bx.querySelector('#lxl-tx'); ta.value = curT; setTimeout(function(){ try{ ta.focus(); ta.select(); }catch(e){} }, 30);
}
function btn(a, label, cls, dis, title){ return '<button class="b' + (cls ? ' ' + cls : '') + '" data-a="' + a + '"' + (dis ? ' disabled' : '') + (title ? ' title="' + esc(title) + '"' : '') + '>' + label + '</button>'; }
function paint(){
  if(!ui) return;
  var r = getRule(false), has = !!selStr, lk = !!(r && r.lk);
  var devBtns = DEVS.map(function(d){ return btn('dev:' + d, DEV_NAME[d] + (d === devClass() ? '＊' : ''), d === editDev ? 'on' : ''); }).join('');
  var nLock = lockedSels().length;
  ui.innerHTML =
    '<div class="hd"><span class="t">🛠️ 版面調整(GM)・' + esc(PAGE_NAME[PAGE]) + '</span>' + btn('min', ui.classList.contains('min') ? '▢' : '—') + '</div>' +
    '<div class="bd">' +
      '<div class="row">' + btn('pass', passThru ? '🎯 回到選取模式' : '🖱 暫時操作遊戲', passThru ? 'on' : '', false, '開著時可以照常點遊戲(關視窗、換到別的畫面)，再按一次回來選取') + '</div>' +
      (passThru ? '<div class="hint" style="color:#ffd166">現在點畫面會真的操作遊戲。到想調整的畫面後，按「🎯 回到選取模式」。</div>' : '') +
      '<div class="row"><span class="lb">版面</span>' + devBtns + '</div>' +
      (editDev !== devClass() ? '<div class="hint">⚠ 正在用這台' + DEV_NAME[devClass()] + '預覽「' + DEV_NAME[editDev] + '」版面，實際樣子請在' + DEV_NAME[editDev] + '上確認。</div>' : '') +
      '<div class="row"><span class="lb">選取</span>' + btn('mode:one', '只這一個', selMode === 'one' ? 'on' : '') + btn('mode:all', '同類全部', selMode === 'all' ? 'on' : '') + btn('up', '⬆ 外層', '', !has, '改選外面那一層框') + btn('down', '⬇ 內層', '', !has, '改選裡面那一層') + '</div>' +
      '<div class="sel">' + (has ? esc(selStr) + '<br>（符合 ' + selCount + ' 個）' : '點一下畫面上的圖片、框框或文字來選取；按住拖曳可以直接移動。') + '</div>' +
      '<div class="row"><span class="lb">位置</span>' + btn('mv:l', '←', '', !has || lk) + btn('mv:u', '↑', '', !has || lk) + btn('mv:d', '↓', '', !has || lk) + btn('mv:r', '→', '', !has || lk) + btn('step', step + 'px', '', false, '每按一下移動幾 px') + '<span class="v" id="lxl-vxy">' + (r ? num(r.x) + ',' + num(r.y) : '0,0') + '</span></div>' +
      '<div class="row"><span class="lb">大小</span>' + btn('k-', '−', '', !has || lk) + '<span class="v" id="lxl-vk">' + Math.round((r && r.k != null ? r.k : 1) * 100) + '%</span>' + btn('k+', '＋', '', !has || lk) + '</div>' +
      '<div class="row"><span class="lb">文字</span>' + btn('f-', 'A−', '', !has || lk) + '<span class="v" id="lxl-vf">' + ((r && r.f) ? ((r.f > 0 ? '+' : '') + r.f + ' 級') : '0 級') + '</span>' + btn('f+', 'A＋', '', !has || lk) + '</div>' +
      '<div class="row"><span class="lb">圖層</span>' + btn('z-', '−1 往下', '', !has || lk) + '<span class="v" id="lxl-vz">' + (r && r.z != null ? r.z : '原本') + '</span>' + btn('z+', '+1 往上', '', !has || lk) + '</div>' +
      '<div class="row"><span class="lb">內容</span>' + btn('text', (r && r.t != null) ? '✏️ 改文字(已改)' : '✏️ 改文字', (r && r.t != null) ? 'on' : '', !has || lk || !((r && r.t != null) || canEditText(selEl)), '修改這段介面文字(要選到文字本身)') + '</div>' +
      '<div class="row"><span class="lb">鎖定</span>' + btn('lock', lk ? '🔓 解鎖' : '🔒 鎖定', lk ? 'on' : '', !has) + btn('locks', '已鎖定 ' + nLock + ' 個', '', !nLock) + '</div>' +
      '<div class="row">' + btn('undo', '↶ 上一步', '', !undoStack.length) + btn('reset1', '↺ 這個回預設', '', !has || !r) + btn('resetAll', '🗑 這版面全部回預設', 'r', !curList(false).length) + '</div>' +
      '<div class="row">' + btn('list', '📋 調整清單 ' + items.length + (pendingCount() ? '(待確認 ' + pendingCount() + ')' : ''), listOpen ? 'on' : '') + btn('hist', '📜 發布紀錄') + '</div>' +
      '<div class="row">' + btn('exit', '✅ 完成(Ctrl+U)', 'g') + '</div>' +
      '<div class="st">雲端版面：<b>第 ' + ((pub && pub.ver) | 0) + ' 版</b>' + (items.length ? '　<b style="color:#ff8fc0">● 這次調整 ' + items.length + ' 項</b>' : '') + '</div>' +
      '<div class="hint">鍵盤：方向鍵移動(Shift ×10)・+/− 大小・[ ] 文字・PageUp/PageDown 圖層・L 鎖定・Ctrl+Z 上一步・Alt+點 可選到鎖定的</div>' +
    '</div>';
  paintList();
}
function paintVals(){
  var r = getRule(false), a = $('lxl-vxy');
  if(a) a.textContent = r ? num(r.x) + ',' + num(r.y) : '0,0';
}

/* ── 按鈕動作 ── */
function act(a){
  var r;
  if(a === 'min'){ ui.classList.toggle('min'); paint(); return; }
  if(a === 'pass'){ passThru = !passThru; drag = null; hovTarget = null; paint(); return; }
  if(a.indexOf('dev:') === 0){ editDev = a.slice(4); undoStack = []; apply(); select(selEl); return; }
  if(a.indexOf('mode:') === 0){ selMode = a.slice(5); select(selEl); return; }
  if(a === 'step'){ step = step === 1 ? 5 : step === 5 ? 20 : 1; paint(); return; }
  if(a === 'up'){ if(selEl && selEl.parentElement && selEl.parentElement !== document.body && !inUI(selEl.parentElement)) select(selEl.parentElement); return; }
  if(a === 'down'){
    if(!selEl) return;
    var c = null;
    if(lastPt){
      var arr = document.elementsFromPoint(lastPt.x, lastPt.y);
      for(var i = 0; i < arr.length && !c; i++){ var e = arr[i]; while(e && e.parentElement && e.parentElement !== selEl) e = e.parentElement; if(e && e.parentElement === selEl) c = e; }
    }
    if(!c) c = selEl.firstElementChild;
    if(c) select(c); else toast('裡面沒有更小的東西了');
    return;
  }
  if(a === 'undo'){ undo(); return; }
  if(a === 'list'){ listOpen = !listOpen; paint(); return; }
  if(a === 'text'){ editText(); return; }
  if(a === 'hist'){ openHist(); return; }
  if(a === 'exit'){ requestExit(); return; }
  if(a === 'locks'){ openLocks(); return; }
  if(a === 'resetAll'){
    dlg('<h3>這個版面全部回預設？</h3><div>會清掉「' + esc(PAGE_NAME[PAGE]) + '・' + DEV_NAME[editDev] + '」版面的所有調整(還沒發布前都可以按「取消修改」救回來)。</div>',
      [['r', '🗑 全部回預設', function(){ undoStack.push(clone(curList(false))); curList(false).forEach(function(r){ if(r) record(r.s); }); curList(true); work[PAGE][editDev] = []; apply(); paint(); }], ['', '算了']]);
    return;
  }
  if(!selStr){ toast('先點一下畫面上要調整的東西'); return; }
  r = getRule(false);
  if(a === 'lock'){ mutate(function(r){ r.lk = r.lk ? 0 : 1; if(!r.lk) delete r.lk; }); return; }
  if(r && r.lk && a !== 'reset1'){ toast('🔒 這個已鎖定，先按「解鎖」'); return; }
  if(a === 'mv:l') nudge(-step, 0);
  else if(a === 'mv:r') nudge(step, 0);
  else if(a === 'mv:u') nudge(0, -step);
  else if(a === 'mv:d') nudge(0, step);
  else if(a === 'k+' || a === 'k-') mutate(function(r){ var k = (r.k == null ? 1 : r.k) + (a === 'k+' ? KSTEP : -KSTEP); r.k = Math.round(Math.max(0.2, Math.min(5, k)) * 100) / 100; if(Math.abs(r.k - 1) < 0.0005) delete r.k; });
  else if(a === 'f+' || a === 'f-') mutate(function(r){ var f = (r.f | 0) + (a === 'f+' ? 1 : -1); f = Math.max(-8, Math.min(12, f)); if(f) r.f = f; else delete r.f; });
  else if(a === 'z+' || a === 'z-') mutate(function(r){
    if(r.z == null){
      var cs = selEl ? getComputedStyle(selEl) : null;
      r.z = cs ? (parseInt(cs.zIndex, 10) || 0) : 0;
      if(cs && cs.position === 'static') r.p = 1;
    }
    r.z += (a === 'z+' ? 1 : -1);
  });
  else if(a === 'reset1') mutate(function(r){ delete r.x; delete r.y; delete r.k; delete r.f; delete r.z; delete r.p; delete r.lk; delete r.t; delete r.t0; });
}

/* ── 對話框 ── */
var dlgOpen = false;
function dlg(html, buttons){
  closeDlg();
  var d = document.createElement('div'); d.id = 'lxl-dlg'; d.setAttribute('data-lxps-no-pczoom', '1');
  var bx = document.createElement('div'); bx.className = 'box'; bx.innerHTML = html;
  if(buttons && buttons.length){
    var bs = document.createElement('div'); bs.className = 'btns';
    buttons.forEach(function(b){
      var el = document.createElement('button'); el.className = b[0] || ''; el.textContent = b[1];
      el.onclick = function(){ var keep = b[2] && b[2](); if(keep !== true) closeDlg(); };
      bs.appendChild(el);
    });
    bx.appendChild(bs);
  }
  d.appendChild(bx);
  document.body.appendChild(d);
  dlgOpen = true;
  return bx;
}
function closeDlg(){ var d = $('lxl-dlg'); if(d) d.remove(); dlgOpen = false; }
var toastT = 0;
function toast(msg){
  var t = $('lxl-toast');
  if(!t){ t = document.createElement('div'); t.id = 'lxl-toast'; document.body.appendChild(t); }
  t.textContent = msg; t.style.opacity = '1';
  clearTimeout(toastT); toastT = setTimeout(function(){ t.style.opacity = '0'; }, 2600);
}
function openLocks(){
  var L = curList(false).filter(function(r){ return r && r.lk; });
  var bx = dlg('<h3>🔒 已鎖定的東西(' + L.length + ')</h3><div style="font-size:13px;color:#aab6d3">鎖定的東西點不到、也不會被拖到，方便選它上面的東西。</div><div id="lxl-lk"></div>', [['', '關閉']]);
  var box = bx.querySelector('#lxl-lk');
  L.forEach(function(r){
    var it = document.createElement('div'); it.className = 'it';
    it.innerHTML = '<span style="font:11px Consolas,monospace;word-break:break-all">' + esc(r.s) + '</span>';
    var b = document.createElement('button'); b.textContent = '🔓 解鎖';
    b.onclick = function(){ undoStack.push(clone(curList(false))); record(r.s); delete r.lk; var A = curList(true), i; for(i = A.length - 1; i >= 0; i--) if(isDefault(A[i])) A.splice(i, 1); apply(); paint(); it.remove(); };
    it.appendChild(b); box.appendChild(it);
  });
}

/* ── 發布 ── */
function summary(){
  var oks = items.filter(function(it){ return it.st === 'ok'; });
  var secs = {};
  oks.forEach(function(it){ secs[PAGE_NAME[it.page] + '・' + DEV_NAME[it.dev]] = 1; });
  return oks.length + ' 項(' + Object.keys(secs).join('、') + ')：' + oks.slice(0, 6).map(function(it){ return it.label; }).join('、') + (oks.length > 6 ? '…' : '');
}
function publish(data, note){
  var b = be();
  if(!b) return Promise.reject(new Error('雲端還沒連線(請確認已用 GM 帳號登入)'));
  return b.get().then(function(latest){
    latest = latest || {};
    var out;
    if(data){ out = data; }
    else {
      /* 只動清單裡打 ✓ 的項目：以雲端最新版為底，把 ✓ 項目的規則換成這次調好的樣子(✗ 與其他項目維持雲端原樣) */
      out = clone(latest);
      items.forEach(function(it){
        if(it.st !== 'ok') return;
        out[it.page] = out[it.page] || {};
        var L = Array.isArray(out[it.page][it.dev]) ? out[it.page][it.dev] : [];
        L = L.filter(function(r){ return r && r.s !== it.sel; });
        var mine = findRule(listOf(work, it.page, it.dev), it.sel);
        if(mine && !isDefault(mine)) L.push(clone(mine));
        out[it.page][it.dev] = L;
      });
    }
    var prevVer = latest.ver | 0;
    out.ver = prevVer + 1; out.at = Date.now(); out.by = 'GM'; out.schema = 1;
    return b.histGet().catch(function(){ return null; }).then(function(h){
      var items = (h && Array.isArray(h.items)) ? h.items : [];
      var body = clone(out); delete body.ver; delete body.at; delete body.by;
      items.unshift({ ver: out.ver, at: out.at, note: note || '', data: JSON.stringify(body) });
      items = items.slice(0, 20);
      return b.save(out).then(function(){
        return b.histSave({ items: items }).catch(function(){});
      }).then(function(){ pub = out; cacheWrite(out); return out.ver; });
    });
  });
}
function openHist(){
  var b = be();
  if(!b){ toast('雲端還沒連線'); return; }
  var bx = dlg('<h3>📜 版面發布紀錄</h3><div id="lxl-h">讀取中…</div>', [['', '關閉']]);
  b.histGet().then(function(h){
    var box = bx.querySelector('#lxl-h'); if(!box) return;
    var items = (h && Array.isArray(h.items)) ? h.items : [];
    box.innerHTML = items.length ? '' : '還沒有發布過。';
    items.forEach(function(it){
      var row = document.createElement('div'); row.className = 'it';
      row.innerHTML = '<span><b>第 ' + (it.ver | 0) + ' 版</b>　' + fmtTime(it.at) + '<br><small style="color:#aab6d3">' + esc(it.note || '') + '</small></span>';
      if((it.ver | 0) !== ((pub && pub.ver) | 0)){
        var rb = document.createElement('button'); rb.textContent = '↩ 回復成這版';
        rb.onclick = function(){
          dlg('<h3>回復成第 ' + (it.ver | 0) + ' 版？</h3><div>會用第 ' + (it.ver | 0) + ' 版的內容發布成新的一版，全校馬上套用。' + (dirty ? '<br><b style="color:#ff8fc0">這次還沒儲存的調整會被丟掉。</b>' : '') + '</div>',
            [['g', '↩ 回復並發布', function(){
              var data; try{ data = JSON.parse(it.data || '{}'); }catch(e){ toast('這一版的資料讀不出來'); return; }
              publish(data, '回復成第 ' + (it.ver | 0) + ' 版').then(function(v){
                work = clone(pub) || {}; dirty = false; touched = {}; undoStack = []; items = []; apply(); paint();
                toast('✅ 已回復，現在是雲端第 ' + v + ' 版');
              }).catch(function(e){ toast('❌ 發布失敗：' + (e && e.message || e)); });
            }], ['', '算了']]);
          return true;
        };
        row.appendChild(rb);
      } else {
        var cur = document.createElement('small'); cur.textContent = '(目前這版)'; cur.style.color = '#47c286'; row.appendChild(cur);
      }
      box.appendChild(row);
    });
  }).catch(function(e){ var box = bx.querySelector('#lxl-h'); if(box) box.textContent = '讀取失敗：' + (e && e.message || e); });
}

/* ── 進入／離開 ── */
function enter(){
  if(editing) return;
  if(!isGM()){ return; }
  if(OFF){ alert('目前網址有 ?nolayout(不套用版面調整)，請拿掉後再進入調整模式。'); return; }
  editing = true; passThru = false; work = clone(pub) || {}; editDev = devClass(); dirty = false; touched = {}; undoStack = []; items = []; listOpen = false; selEl = null; selStr = ''; drag = null;
  ensureUI(); ui.style.display = ''; boxEl.style.display = 'none'; hovEl.style.display = 'none';
  document.documentElement.classList.add('lxl-editing');
  apply(); paint();
  if(!rafId) rafId = requestAnimationFrame(loop);
  toast('🛠️ 進入版面調整模式：點選畫面上的東西來調整');
}
function leave(){
  editing = false; drag = null; selEl = null; selStr = ''; hovTarget = null;
  items = []; listOpen = false;
  if(ui) ui.style.display = 'none';
  if(listEl) listEl.style.display = 'none';
  if(boxEl) boxEl.style.display = 'none';
  if(hovEl) hovEl.style.display = 'none';
  document.documentElement.classList.remove('lxl-editing');
  closeDlg();
  apply();
}
function requestExit(){
  if(!items.length){ leave(); toast('已離開版面調整模式(沒有任何改變)'); return; }
  var pend = pendingCount(), ok = okCount(), nextVer = ((pub && pub.ver) | 0) + 1;
  var cancelBtn = ['r', '↩ 取消修改(全部復原)', function(){ dirty = false; touched = {}; work = null; leave(); toast('已取消，版面恢復成雲端第 ' + ((pub && pub.ver) | 0) + ' 版'); }];
  if(pend){
    dlg('<h3>還有 ' + pend + ' 項調整沒確認</h3><div>這次一共調整了 <b>' + items.length + '</b> 項。請在「📋 調整清單」裡逐項確認：<br>可以就打 <b style="color:#47c286">✓</b>，不要就再按一下變 <b style="color:#d16a76">✗ 不修改</b>。<br>全部確認完才能儲存並發布新版號。</div>',
      [['g', '📋 打開調整清單', function(){ listOpen = true; paint(); }], cancelBtn, ['', '繼續調整']]);
    return;
  }
  if(!ok){
    dlg('<h3>全部都選了「不修改」</h3><div>這次沒有要發布的調整，版面維持雲端第 ' + ((pub && pub.ver) | 0) + ' 版。</div>',
      [['g', '離開(不發布)', function(){ dirty = false; touched = {}; work = null; leave(); }], ['', '繼續調整']]);
    return;
  }
  dlg('<h3>要儲存這次的版面調整嗎？</h3><div>確認 <b style="color:#47c286">✓ ' + ok + '</b> 項、不修改 <b style="color:#d16a76">✗ ' + (items.length - ok) + '</b> 項。<br>儲存後會發布成<b>雲端第 ' + nextVer + ' 版</b>，全校的遊戲會自動套用。</div>',
    [['g', '💾 儲存並發布(新版號)', function(){
        dlg('<h3>發布中…</h3><div>正在存到雲端，請稍候。</div>', []);
        publish(null, summary()).then(function(v){
          dirty = false; touched = {}; leave(); toast('✅ 已發布：雲端版面第 ' + v + ' 版');
        }).catch(function(e){
          dlg('<h3>❌ 發布失敗</h3><div>' + esc(e && e.message || e) + '<br>調整內容還留著，可以再試一次。</div>', [['', '回到調整模式']]);
        });
        return true;
      }],
     cancelBtn,
     ['', '繼續調整']]);
}
function toggle(){ if(editing) requestExit(); else enter(); }

/* ── 入口按鈕(主遊戲影音設定選單 / 荒島 ⚙ 設定 / 小遊戲大廳)：只有 GM 看得到 ── */
function syncEntries(){
  var gm = isGM();
  ['ctrl-lxl-row', 'isl-gear-lxl', 'mg-lxl-btn'].forEach(function(id){
    var e = $(id); if(e){ var want = gm ? '' : 'none'; if(e.style.display !== want) e.style.display = want; }
  });
}

/* ── 啟動 ── */
window.LXL = { ver: VER, toggle: toggle, enter: enter, exit: requestExit, apply: apply, isEditing: function(){ return editing; }, devClass: devClass,
  info: function(){ return { page: PAGE, dev: devClass(), pubVer: (pub && pub.ver) | 0, rules: listOf(pub, PAGE, devClass()).length, off: OFF }; } };
window.addEventListener('keydown', onKey, true);
['keyup', 'keypress'].forEach(function(t){ window.addEventListener(t, function(e){ if(e.target && e.target.closest && e.target.closest('#lxl-dlg') && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.stopImmediatePropagation(); }, true); });
BLOCK.forEach(function(t){ window.addEventListener(t, onCap, { capture: true, passive: false }); });
window.addEventListener('pointermove', onPointerMove, { capture: true, passive: false });
window.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });
window.addEventListener('beforeunload', function(e){ if(editing && dirty){ e.preventDefault(); e.returnValue = ''; } });
apply();
function boot(){ apply(); startWatch(); syncEntries(); setInterval(syncEntries, 2000); }
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
