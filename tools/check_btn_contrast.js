/* tools/check_btn_contrast.js — 按鈕／文字「字色 vs 底色」對比＋「小字太粗」檢查(v5.725.0 建立)
 *
 * 用法 A(瀏覽器):在遊戲頁面的 Console 貼上本檔全文,再執行
 *     lxContrast()                         // 目前畫面上看得到的按鈕/膠囊/分頁籤
 *     lxContrast({ mode:'text' })          // 目前畫面上所有有字的元素(說明小字也算)
 *     lxContrast({ sel:'#adv-quiz-box *', mode:'text', onlyFail:true })
 *   會用 console.table 列出:元素、字、字級(實際顯示 px)、字重、字色、底色範圍、對比值、標準、是否通過、太粗提醒。
 *
 * 用法 B(node,自動開無頭 Chrome 走一輪常見畫面):
 *     node tools/check_btn_contrast.js                       // 三種尺寸 × 全部場景
 *     node tools/check_btn_contrast.js --size phone --scene kit,dlg,quiz
 *     node tools/check_btn_contrast.js --json out.json --onlyFail
 *     node tools/check_btn_contrast.js --shots 某資料夾                  // 每個畫面順便存一張截圖
 *     node tools/check_btn_contrast.js --url http://127.0.0.1:8671 --port 8795   // 量別的伺服器(例如改前版本);--port 只用來錯開 Chrome 除錯埠
 *   需要 Node 22 以上(內建 WebSocket)與 Chrome(預設 C:/Program Files/Google/Chrome/Application/chrome.exe,可用環境變數 CHROME 指定)。
 *   會在本機開靜態伺服器(預設 8790 埠)服務本專案資料夾、無登入 stub(不連雲端寫入)、Chrome 一律 --mute-audio。
 *
 * 計算規則(老師 12-11):
 *   ・一般字 ≥ 4.5:1;大字(實際顯示 ≥ 18px,或 ≥ 14px 且粗體 700 以上)≥ 3:1。
 *   ・漸層底:每個色標都算,取「最差」的那一端(白字=最亮端、深字=最暗端)。
 *   ・半透明底:往上找祖先的底色疊起來;一路都沒有不透明底(後面是背景圖/畫布/遊戲畫面)時,
 *     後面用「純白」和「純黑」兩種極端各算一次取最差 ⇒ 等於「最亮的背景圖狀況」。
 *   ・有描邊(-webkit-text-stroke)的字:以字的填色(-webkit-text-fill-color/color)對底色算,描邊只當輔助、不加分。
 *   ・漸層字(background-clip:text):以字本身漸層的每個色標對底色算。
 *   ・元素或祖先 opacity < 1:字色先依 opacity 混到底色上再算。
 *   ・「太粗」提醒:顯示 < 16px 且字重 ≥ 800(或用 LxTitle/LxArenaT/LxSumT/LxAdvS 這類 Black 字型);
 *     < 20px 且描邊 ≥ 1.5px;< 16px 且 text-shadow ≥ 3 層。
 *   ・限制:只看 DOM 祖先鏈,不看「疊在下面但不是祖先」的元素(例如畫布);那種情況會標「後面是畫面」並用黑白極端估。
 */
(function(){
  'use strict';
  var BLACK_FONTS = /LxTitle|LxArenaT|LxSumT|LxAdvS/i;
  var DEFAULT_SEL = 'button,[role=button],.lx-gem,.lx-pill,.lx-tab,.lx-close,.ctrl-btn,.abtn,.adv-choice-btn,.aqo-btn,.aqt-btn,.taiwan-diff-card,.adv-reward-btn,.iop-btn,._pem-btn,.btn';

  function parseColor(s){
    if(!s) return null;
    s = String(s).trim();
    if(s === 'transparent') return { r:0, g:0, b:0, a:0 };
    var m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
    if(m){ var a = m[4] == null ? 1 : (m[4].slice(-1) === '%' ? parseFloat(m[4]) / 100 : parseFloat(m[4])); return { r:+m[1], g:+m[2], b:+m[3], a:a }; }
    m = s.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/i);
    if(m) return { r:m[1] * 255, g:m[2] * 255, b:m[3] * 255, a:m[4] == null ? 1 : +m[4] };
    return null;
  }
  function gradStops(img){
    // 計算後的 background-image:色標都會是 rgb()/rgba();url() 代表圖片
    var out = [], re = /rgba?\([^)]*\)|color\(srgb[^)]*\)/gi, m;
    while((m = re.exec(img))) { var c = parseColor(m[0]); if(c) out.push(c); }
    return out;
  }
  function lin(v){ v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function lum(c){ return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
  function ratio(a, b){ var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function over(top, bot){ var a = top.a; return { r:top.r * a + bot.r * (1 - a), g:top.g * a + bot.g * (1 - a), b:top.b * a + bot.b * (1 - a), a:1 }; }
  function hex(c){ function h(v){ v = Math.round(v); return (v < 16 ? '0' : '') + v.toString(16); } return '#' + h(c.r) + h(c.g) + h(c.b) + (c.a != null && c.a < 1 ? '@' + (Math.round(c.a * 100) / 100) : ''); }
  function uniq(list){ var seen = {}, out = []; list.forEach(function(c){ var k = Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b); if(!seen[k]){ seen[k] = 1; out.push(c); } }); return out; }
  function extremes(list){
    // 只留最亮、最暗兩個(加速;對比最差一定落在兩端之一)
    if(list.length <= 2) return list;
    var lo = list[0], hi = list[0];
    list.forEach(function(c){ if(lum(c) < lum(lo)) lo = c; if(lum(c) > lum(hi)) hi = c; });
    return [lo, hi];
  }

  // 底色:由元素往上收集各層,遇到不透明層就停;再從底層往上疊
  function bgCandidates(el){
    var layers = [], node = el, behind = false, notes = [];
    while(node && node.nodeType === 1){
      var cs = getComputedStyle(node);
      var bc = parseColor(cs.backgroundColor) || { r:0, g:0, b:0, a:0 };
      var img = cs.backgroundImage || 'none';
      var stops = img !== 'none' ? gradStops(img) : [];
      var hasUrl = img.indexOf('url(') >= 0;
      var clipText = (cs.webkitBackgroundClip || cs.backgroundClip || '').indexOf('text') >= 0;
      if(clipText){ stops = []; hasUrl = false; }        // 漸層字的漸層是字色,不是底
      var L = { bc:bc, stops:stops, url:hasUrl };
      if(bc.a > 0.01 || stops.length || hasUrl) layers.push(L);
      var opaque = bc.a >= 0.99 || (stops.length && stops.every(function(s){ return s.a >= 0.99; }) && !/radial/i.test(img) && img.split(/gradient\(/).length === 2);
      if(hasUrl && node !== el) notes.push('底下有圖');
      if(opaque) break;
      node = node.parentElement;
      if(!node){ behind = true; }
    }
    var base;
    if(behind){ base = [{ r:255, g:255, b:255, a:1 }, { r:0, g:0, b:0, a:1 }]; notes.push('半透明(後面是畫面:黑白極端估)'); }
    else base = null;
    for(var i = layers.length - 1; i >= 0; i--){
      var Ly = layers[i], next = [];
      var cur = base || [{ r:0, g:0, b:0, a:1 }];
      // 背景色在下、背景圖(漸層)在上
      cur = cur.map(function(c){ return Ly.bc.a > 0 ? over(Ly.bc, c) : c; });
      if(Ly.url){ cur = cur.concat([{ r:255, g:255, b:255, a:1 }, { r:0, g:0, b:0, a:1 }]); }
      if(Ly.stops.length){
        cur.forEach(function(c){ Ly.stops.forEach(function(s){ next.push(over(s, c)); }); });
                if(Ly.stops.some(function(s){ return s.a < 0.05; })) next = next.concat(cur);   // 只有「全透明」色標才算露出下面;半透明色標已經疊算過
        cur = next;
      }
      base = extremes(uniq(cur));
    }
    if(!base) base = [{ r:0, g:0, b:0, a:1 }];
    return { list:base, notes:notes };
  }

  function textColors(el, cs){
    var fill = parseColor(cs.webkitTextFillColor), col = parseColor(cs.color);
    var clipText = (cs.webkitBackgroundClip || cs.backgroundClip || '').indexOf('text') >= 0;
    if(clipText && (!fill || fill.a < 0.05)){
      var st = gradStops(cs.backgroundImage || '');
      if(st.length) return { list:extremes(uniq(st)), kind:'漸層字' };
    }
    var c = (fill && fill.a > 0.05 && cs.webkitTextFillColor !== cs.color) ? fill : col;
    return { list:[c || { r:0, g:0, b:0, a:1 }], kind:'' };
  }
  function opacityChain(el){ var o = 1, n = el; while(n && n.nodeType === 1){ var v = parseFloat(getComputedStyle(n).opacity); if(!isNaN(v)) o *= v; n = n.parentElement; } return o; }
  function scaleOf(el){ var r = el.getBoundingClientRect(); return el.offsetWidth ? r.width / el.offsetWidth : 1; }
  function ownText(el){
    var t = '';
    for(var i = 0; i < el.childNodes.length; i++){ var n = el.childNodes[i]; if(n.nodeType === 3) t += n.nodeValue; }
    return t.replace(/\s+/g, ' ').trim();
  }
  function label(el){
    if(el.id) return '#' + el.id;
    var p = el.parentElement, anc = '';
    while(p && !p.id) p = p.parentElement;
    if(p) anc = '#' + p.id + ' ';
    var cls = (typeof el.className === 'string' && el.className.trim()) ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return anc + el.tagName.toLowerCase() + cls;
  }
  function visible(el){
    if(el.checkVisibility && !el.checkVisibility({ checkOpacity:true, checkVisibilityCSS:true })) return false;
    var r = el.getBoundingClientRect();
    if(r.width < 2 || r.height < 2) return false;
    if(r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false;
    return true;
  }
  function textShadowLayers(s){ if(!s || s === 'none') return 0; return s.split(/,(?![^(]*\))/).length; }

  function audit(el, txt){
    var cs = getComputedStyle(el);
    var sc = scaleOf(el);
    var px = Math.round(parseFloat(cs.fontSize) * sc * 10) / 10;
    var fam = cs.fontFamily || '';
    var black = BLACK_FONTS.test(fam.split(',')[0]);
    var w = parseInt(cs.fontWeight, 10) || 400;
    var wEff = black ? 900 : w;
    var large = px >= 18 || (px >= 14 && wEff >= 700);
    var need = large ? 3 : 4.5;
    var bg = bgCandidates(el), tc = textColors(el, cs), op = opacityChain(el);
    // 兩層描邊金字(.lx-L2/.L2/.smB-L2:<span class="bk">外框</span><span class="fg">字</span>)⇒ 字對「自己的外框色」算;外框層本身不算
    var sib = el.previousElementSibling, L2 = false;
    if(el.classList && el.classList.contains('fg') && sib && sib.classList.contains('bk')){
      var oc = parseColor(getComputedStyle(sib).color); if(oc){ bg = { list:[oc], notes:['兩層描邊字:對外框色算'] }; L2 = true; }
    }
    var worst = 99, worstFg = null, worstBg = null;
    tc.list.forEach(function(t){ bg.list.forEach(function(b){
      var tt = t.a < 1 ? over(t, b) : t;
      if(op < 0.99) tt = over({ r:tt.r, g:tt.g, b:tt.b, a:op }, b);
      var r = ratio(tt, b); if(r < worst){ worst = r; worstFg = tt; worstBg = b; }
    }); });
    var stroke = parseFloat(cs.webkitTextStrokeWidth) || 0;
    var sh = textShadowLayers(cs.textShadow);
    var fat = [], cjk = /[㐀-鿿]/.test(txt || '');   // 太粗只看中文(英數字筆畫少,不會糊)
    if(cjk && px < 16 && wEff >= 800) fat.push('小字太粗(' + px + 'px/' + (black ? 'Black字型' : w) + ')');
    if(cjk && px < 20 && stroke >= 1.5) fat.push('小字描邊 ' + stroke + 'px');
    if(cjk && px < 16 && sh >= 3) fat.push('小字陰影 ' + sh + ' 層');
    var notes = bg.notes.slice();
    if(tc.kind) notes.push(tc.kind);
    if(op < 0.99) notes.push('opacity ' + (Math.round(op * 100) / 100));
    if(cs.filter && cs.filter !== 'none') notes.push('filter');
    var bgLum = bg.list.map(lum), fgLum = lum(worstFg || { r:0, g:0, b:0 });
    var tone = '';
    var bgHi = Math.max.apply(null, bgLum), bgLo = Math.min.apply(null, bgLum);
    if(fgLum > 0.4 && bgHi > 0.4) tone = '亮配亮';
    else if(fgLum < 0.1 && bgLo < 0.1) tone = '暗配暗';
    return {
      元素: label(el), 字: (txt || '').slice(0, 14), px: px, 字重: black ? '900(Black)' : w,
      字色: worstFg ? hex(worstFg) : '', 底色: bg.list.map(hex).join('~'),
      對比: Math.round(worst * 100) / 100, 標準: need, 通過: worst >= need ? 'O' : 'X',
      配色: tone, 太粗: fat.join(';'), 備註: notes.join(';')
    };
  }

  function lxContrast(opt){
    opt = opt || {};
    var mode = opt.mode || 'buttons';
    var root = opt.root || document;
    var rows = [], seen = new Set();
    function add(el, txt){ if(seen.has(el)) return; seen.add(el); if(el.classList && el.classList.contains('bk') && el.nextElementSibling && el.nextElementSibling.classList.contains('fg')) return; try{ rows.push(audit(el, txt)); }catch(e){} }
    if(mode === 'buttons' || mode === 'both'){
      root.querySelectorAll(opt.sel || DEFAULT_SEL).forEach(function(el){
        if(!visible(el)) return;
        var t = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
        if(!t) return;
        // 按鈕本身有直接文字就量按鈕;否則量裡面第一個有直接文字的子元素(例如 <b>技1</b>)
        if(ownText(el)) add(el, t);
        el.querySelectorAll('*').forEach(function(k){ var o = ownText(k); if(o && visible(k)) add(k, o); });
      });
    }
    if(mode === 'text' || mode === 'both'){
      root.querySelectorAll(opt.sel || 'body *').forEach(function(el){
        if(/^(SCRIPT|STYLE|NOSCRIPT|svg|SVG|CANVAS|IMG|VIDEO|AUDIO|OPTION)$/.test(el.tagName)) return;
        var o = ownText(el); if(!o || !/[\u3400-\u9fff\w]/.test(o)) return;
        if(!visible(el)) return;
        add(el, o);
      });
    }
    if(opt.onlyFail) rows = rows.filter(function(r){ return r.通過 === 'X' || r.太粗 || r.配色; });
    if(!opt.quiet && typeof console !== 'undefined' && console.table) console.table(rows);
    return rows;
  }
  if(typeof window !== 'undefined'){ window.lxContrast = lxContrast; window.lxContrastRatio = function(a, b){ return ratio(parseColor(a) || a, parseColor(b) || b); }; }
  if(typeof module !== 'undefined' && module.exports){ module.exports = { ratio:ratio, parseColor:parseColor }; }
})();

/* ════════════════ node 自動巡檢(瀏覽器裡不會執行) ════════════════ */
if(typeof window === 'undefined' && typeof require !== 'undefined' && require.main === module){
  (async function(){
    const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
    const ROOT = path.resolve(__dirname, '..');
    const SELF = fs.readFileSync(__filename, 'utf8').split('/* ════════════════ node 自動巡檢')[0];
    const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
    const has = k => process.argv.includes('--' + k);
    const PORT = +(arg('port') || 8790), CDP = PORT + 1000;
    const SIZES = (arg('size') || 'pc,ipad,phone').split(',');
    const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const T = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.gif':'image/gif' };
    const BASE = arg('url');   // 例:--url http://127.0.0.1:8671 ⇒ 不開伺服器,直接量別人開好的(例如改前版本)
    const srv = BASE ? { close(){} } : http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if(p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if(!f.startsWith(ROOT)){ r.writeHead(403); return r.end(); }
      fs.readFile(f, (e, d) => { if(e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type':T[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control':'no-store' }); r.end(d); }); }).listen(PORT);
    const ORIGIN = BASE || ('http://127.0.0.1:' + PORT);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const W = ms => `await new Promise(r=>setTimeout(r,${ms}));`;
    const STUB = `window._gUserId='test_uid'; window._lxpsResolveUid=function(){return 'test_uid';}; window._cloudVerified=true; window._progressLoaded=true; window._msCloudReadOk=true; window._tutorialDone=true; window.__killDlg=true;
      if(!window.__clean){ window.__clean=setInterval(function(){ ['_lxps-mod-fail','lxps-opc-ov','new-hero-announce-overlay','_lxps-fx-ask'].forEach(function(i){var e=document.getElementById(i); if(e) e.style.display='none';});
        document.querySelectorAll('[id*="login-gate"],[id*="toast"],[class*="toast"],[id^="_rsv"],[id*="tut"]').forEach(function(e){ if(e.id!=='ctrl-bar' && !e.closest('#action-panel')) e.style.display='none'; });
        var d=document.getElementById('lxps-dlg-ov'); if(d && window.__killDlg) d.remove(); }, 100); } ${W(600)}`;
    const BATTLE = `document.getElementById('overlay').style.display='none'; initGame(); ${W(900)} document.getElementById('hero-pick-overlay').style.display='none'; _tutorialDone=true;
      G.p1=['劍士','火法師','祭司','神射手'].map((n,i)=>newHero(n,'p1',i)); G.p2=['九尾空貓怪'].map((n,i)=>{var h=newHero(n,'p2',i); h.spd=1; return h;}); G.round=1;
      try{ _skillReplaceMap={}; }catch(e){} try{ renderField(true); }catch(e){ renderField(); } _doConfirmSkillReplace();
      for(var _i=0;_i<40;_i++){ ${W(500)} if(G.activeChar && G.activeChar.side==='p1' && document.getElementById('action-panel').style.display!=='none' && _i>8) break; }`;
    // 每個場景:[名稱, 準備程式, 量測範圍(選擇器), 模式]
    const SCENES = {
      kit: [[ '共用樣式色票', `var d=document.createElement('div'); d.id='__lxk'; d.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#120c30;display:flex;flex-wrap:wrap;gap:16px;padding:20px;align-content:flex-start;font-size:20px';
          d.innerHTML='<button class="lx-gem" style="padding:10px 20px">青綠寶石</button><button class="lx-gem gold" style="padding:10px 20px">金色寶石</button><button class="lx-gem off" style="padding:10px 20px">灰色寶石</button><button class="lx-gem blue" style="padding:10px 20px">藍色寶石</button><button class="lx-gem purple" style="padding:10px 20px">紫色寶石</button><button class="lx-gem red" style="padding:10px 20px">紅色寶石</button>'
           +'<span class="lx-pill"><b>123</b>膠囊</span><span class="lx-pill gold"><b>456</b>金膠囊</span><button class="lx-tab" style="padding:8px 18px">分頁</button><button class="lx-tab on" style="padding:8px 18px">選中分頁</button><button class="lx-close">✕</button><button class="lx-tile" style="padding:10px 18px">深紫方鍵</button>';
          document.body.appendChild(d); ${W(300)}`, '#__lxk', 'buttons', `var d=document.getElementById('__lxk'); if(d) d.remove();` ]],
      dlg: [
        [ '提示框', `window.__killDlg=false; window._lxpsDlg.confirm('確定要使用 1 張召喚卷嗎?'); ${W(1200)}`, '#lxps-dlg-ov', 'both', `var c=document.querySelector('#lxps-dlg-ov .ld-cancel'); if(c) c.click(); window.__killDlg=true; ${W(300)}` ],
        [ '舊確認框', `_customConfirm('確定要離開戰場嗎?', function(){}); ${W(600)}`, '#custom-confirm-overlay', 'both', `_customConfirmCancel(); ${W(300)}` ] ],
      ctrl: [
        [ '右上功能鍵', `var b=document.getElementById('ctrl-bar'); if(b.classList.contains('lxps-collapsed')) ctrlBarToggleCollapse(); ${W(400)} window._ctrlMenuToggle('acct'); ${W(500)}`, '#ctrl-bar', 'both', `window._ctrlMenuClose && window._ctrlMenuClose();` ] ],
      home: [
        [ '冒險首頁', `document.getElementById('overlay').style.display='none'; openAdventureOverlay(); ${W(5000)}`, '#adventure-overlay', 'both', '' ],
        [ '召喚星空', `openSummonOverlay(); ${W(5000)}`, '#summon-overlay', 'both', `try{ closeSummonOverlay(); }catch(e){ document.getElementById('summon-overlay').style.display='none'; }` ],
        [ '鬥技場主頁', `document.getElementById('adventure-overlay').style.display='none'; window._openArenaLobby(); ${W(5000)}`, 'body', 'both', `location.reload(); ${W(100)}` ] ],
      story: [
        [ '冒險過場對白', `document.getElementById('overlay').style.display='none'; _adventureMode=true; _adventureStage='maokong'; advStartCutscene('maokong'); ${W(3500)}`, '#adv-cutscene-overlay', 'both', '' ],
        [ '選題庫', `for(var i=0;i<8 && !document.querySelector('#adv-choice-panel .adv-choice-btn'); i++){ advNextDialog({stopPropagation(){}}); ${W(800)} } ${W(900)}`, '#adv-choice-panel', 'both', '' ],
        [ '台灣關難度', `document.getElementById('adv-cutscene-overlay').classList.remove('show'); _adventureStage='taiwan'; _showTaiwanDifficultySelect(Object.keys(TAIWAN_BOSSES)[0], function(){}); ${W(900)}`, '#taiwan-difficulty-overlay', 'both', `var m=document.getElementById('taiwan-difficulty-overlay'); if(m) m.remove();` ] ],
      battle: [
        [ '戰鬥中', BATTLE, '#gc', 'buttons', '' ],
        [ '爆發面板', `showBurstPanel(G.p1[0]); ${W(700)}`, '#burst-panel', 'both', `hideBurstPanel();` ],
        [ '暫停選單', `_adventureStage='maokong'; ctrlTogglePause(); ${W(800)}`, '#_pause_exit_modal', 'both', `_pauseExitDoResume(); ${W(300)}` ],
        [ '答題', `try{ _advQuizPhase='idle'; }catch(e){} document.getElementById('adv-quiz-overlay').classList.remove('show'); advShowQuiz(); ${W(1500)}`, '#adv-quiz-overlay', 'both', '' ],
        [ '答對', `var b=[...document.querySelectorAll('.aqo-btn')].find(x=>x.dataset.isCorrect==='1'); b && b.click(); ${W(700)}`, '#adv-quiz-overlay', 'buttons', '' ],
        [ '勝利結算', `var r=document.getElementById('adv-reward-overlay'); r.classList.remove('show'); document.getElementById('adv-quiz-overlay').classList.remove('show'); _adventureMode=true; _adventureStage='maokong'; G.p2.forEach(h=>h.curHp=0); try{ await advShowBattleResult(true); }catch(e){} ${W(4000)}`, '#adv-result-overlay', 'both', '' ] ],
      // 'TOP' = 畫面正中央最上層的那個 body 子元素(全畫面視窗)
      pages: [
        [ '冒險首頁', `document.getElementById('overlay').style.display='none'; openAdventureOverlay(); ${W(5000)}`, 'TOP', 'text', '' ],
        [ '隊伍整備', `startAdventureGame('maokong'); ${W(4000)}`, 'TOP', 'both', `location.reload(); ${W(100)}` ] ],
      pages2: [
        [ '英雄圖鑑', `document.getElementById('overlay').style.display='none'; openAdventureOverlay(); ${W(4000)} openHeroPage(); ${W(3500)}`, '#hero-page-overlay', 'both', '' ],
        [ '英雄詳情', `openHeroDetail('劍士'); ${W(3000)} var t=document.getElementById('_hut-prompt'); if(t) t.remove(); var t2=document.getElementById('_hut-prompt-dim'); if(t2) t2.remove();`, '#hero-detail-overlay', 'both', '' ] ],
      pages3: [
        [ '背包', `document.getElementById('overlay').style.display='none'; openAdventureOverlay(); ${W(4000)} openBackpackOverlay(); ${W(3500)}`, '#backpack-overlay', 'both', '' ] ],
      pages4: [
        [ '超商', `document.getElementById('overlay').style.display='none'; openAdventureOverlay(); ${W(4000)} openShopOverlay(); ${W(3500)}`, '#shop-overlay', 'both', '' ] ],
      pages5: [
        [ '更新日誌', `document.getElementById('overlay').style.display='none'; openChangelogPanel(); ${W(2500)}`, '#_changelog-panel', 'both', '' ] ],
      muzha: [[ '秘林迷宮', 'MUZHA', 'body', 'both', '' ]]
    };
    const want = (arg('scene') || Object.keys(SCENES).join(',')).split(',');
    const chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=' + CDP, '--user-data-dir=' + path.join(require('os').tmpdir(), 'lxcontrast_' + CDP), '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio:'ignore' });
    for(let i = 0; i < 60; i++){ try{ await fetch(`http://127.0.0.1:${CDP}/json/version`); break; }catch(_){ await sleep(250); } }
    async function newPage(){
      const t = await (await fetch(`http://127.0.0.1:${CDP}/json/new?about:blank`, { method:'PUT' })).json();
      const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
      ws.onmessage = e => { const d = JSON.parse(e.data); if(d.id && pend[d.id]){ pend[d.id](d); delete pend[d.id]; }
        else if(d.method === 'Page.javascriptDialogOpening'){ ws.send(JSON.stringify({ id:++id, method:'Page.handleJavaScriptDialog', params:{ accept:true } })); } };   // 原生 alert/confirm 自動按掉,免得卡住
      await new Promise(r => ws.onopen = r);
      const send = (m, p = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id:i, method:m, params:p })); });
      // 每一步最多等 60 秒(畫面切換卡住或 reload 時不會整支程式掛住)
      const ev = async code => { const r = await Promise.race([send('Runtime.evaluate', { expression:`(async()=>{${code}})()`, awaitPromise:true, returnByValue:true }), sleep(60000).then(() => ({ result:{ exceptionDetails:'逾時 60 秒' } }))]);
        return r.result && r.result.exceptionDetails ? { err:JSON.stringify(r.result.exceptionDetails).slice(0, 300) } : r.result && r.result.result && r.result.result.value; };
      await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
      await send('Network.setBlockedURLs', { urls:['*.m4a', '*.mp3', '*.wav', '*.mp4', '*.ogg', '*.webm', '*firestore.googleapis.com*', '*firebaseio.com*', '*identitytoolkit*', '*securetoken*', '*firebasestorage*'] });   // 只擋雲端讀寫;SDK 本身照常載入
      return { ws, send, ev, id:t.id };
    }
    const DEV = { pc:[1280, 720, false], ipad:[1024, 768, true], phone:[844, 390, true] };
    const UA = { ipad:'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1', phone:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' };
    const all = [];
    for(const size of SIZES){
      const S = DEV[size];
      const groups = want.filter(g => SCENES[g]);
      for(const g of groups){
        const p = await newPage();
        await p.send('Emulation.setDeviceMetricsOverride', { width:S[0], height:S[1], deviceScaleFactor:1, mobile:S[2] });
        await p.send('Emulation.setTouchEmulationEnabled', { enabled:S[2], maxTouchPoints:S[2] ? 5 : 0 });
        if(UA[size]) await p.send('Emulation.setUserAgentOverride', { userAgent:UA[size] });
        console.error('…', size, g);
        if(g === 'muzha'){
          await p.send('Page.addScriptToEvaluateOnNewDocument', { source:"try{localStorage.setItem('mzrg_story','1');localStorage.setItem('mzrg_dream','1');localStorage.setItem('mzrg_tut','1')}catch(e){}" });
          await p.send('Page.navigate', { url:`${ORIGIN}/muzha/index.html?t=${Date.now()}` }); await sleep(9000);
          await p.ev(`var vis=function(id){var e=document.getElementById(id); return !!e && e.checkVisibility();};
            for(var k=0;k<14;k++){ if(vis('bAtk') && !vis('tS') && !vis('fmGo')) break; if(vis('fmGo')){ document.getElementById('fmGo').click(); ${W(6000)} continue; } if(vis('tS')){ document.getElementById('tS').click(); ${W(4500)} continue; } ${W(1500)} }
            for(var j=0;j<4;j++){ ${W(900)} var md=document.getElementById('modal'); if(md && md.checkVisibility()){ var bb=md.querySelector('button'); if(bb) bb.click(); } } ${W(1500)}`);
          await p.ev(SELF + '; return 1;');
          const rows = await p.ev(`return lxContrast({ mode:'both', quiet:true, onlyFail:${has('onlyFail')} });`);
          (Array.isArray(rows) ? rows : []).forEach(r => all.push(Object.assign({ 尺寸:size, 畫面:'秘林迷宮' }, r)));
        } else {
          await p.send('Page.navigate', { url:`${ORIGIN}/index.html` }); await sleep(14000);
          await p.ev(STUB);
          await p.ev(SELF + '; return 1;');
          for(const [name, prep, scope, mode, after] of SCENES[g]){
            console.error('…', size, name);
            const r0 = await p.ev(prep + '; return 1;');
            if(r0 && r0.err){ console.error(size, name, '準備失敗', r0.err); continue; }
            const rows = await p.ev(`var R; if(${JSON.stringify(scope)}==='TOP'){ R=document.elementFromPoint(innerWidth/2, innerHeight/2); while(R && R.parentElement && R.parentElement!==document.body && R.parentElement.id!=='gc' && R.parentElement.id!=='adventure-overlay') R=R.parentElement; } else R=document.querySelector(${JSON.stringify(scope)}); if(!R) return []; return lxContrast({ root:R, mode:${JSON.stringify(mode)}, quiet:true, onlyFail:${has('onlyFail')} });`);
            (Array.isArray(rows) ? rows : []).forEach(r => all.push(Object.assign({ 尺寸:size, 畫面:name }, r)));
            if(arg('shots')){ const sc = await p.send('Page.captureScreenshot', { format:'png' }); if(sc.result) fs.writeFileSync(path.join(arg('shots'), size + '_' + name + '.png'), Buffer.from(sc.result.data, 'base64')); }
            if(after){ if(after.indexOf('location.reload') >= 0){ p.ev(after); await sleep(14000); await p.ev(STUB); await p.ev(SELF + '; return 1;'); } else await p.ev(after + '; return 1;'); }
          }
        }
        try{ await fetch(`http://127.0.0.1:${CDP}/json/close/${p.id}`); }catch(_){}
      }
    }
    const fails = all.filter(r => r.通過 === 'X'), fat = all.filter(r => r.太粗), tone = all.filter(r => r.配色);
    const line = r => [r.尺寸, r.畫面, r.元素, r.字, r.px + 'px', r.字重, r.字色, r.底色, r.對比 + ':1', '≥' + r.標準, r.通過, r.配色, r.太粗, r.備註].join('\t');
    console.log(['尺寸', '畫面', '元素', '字', '字級', '字重', '字色', '底色', '對比', '標準', '通過', '配色', '太粗', '備註'].join('\t'));
    (has('onlyFail') ? all : all).forEach(r => console.log(line(r)));
    console.log(`\n合計 ${all.length} 項:對比不足 ${fails.length}、亮配亮/暗配暗 ${tone.length}、小字太粗 ${fat.length}`);
    if(arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(all, null, 1));
    chrome.kill(); srv.close(); process.exit(fails.length ? 1 : 0);
  })().catch(e => { console.error(e); process.exit(2); });
}
