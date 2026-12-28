/* ★ v5.907.0 老師 12-28「知識幣單位的圖示要顯示(跟左上角一樣，全遊戲知識幣圖示通用)」：主遊戲、小遊戲、幻境共用
   畫面上只要是「代表知識幣」的 💰／🪙(幻境另加 📘)，一律換成同一張知識幣圖(muzha-test/img/tea_ui_kc.webp)。
   怎麼認：符號後面緊接著數字或「知識幣」，或前面緊接著數字或「知識幣」。
   其他用途不動：「💰 賣出」按鈕、獎章和技能名稱的 💰、輸入框、下拉選單、程式碼。
   只換畫面上的顯示，不改任何資料。 */
(function(){
  if(window.LXPSKcIcon) return;
  var me = document.currentScript, base = me && me.src ? me.src.replace(/[^\/]*(\?.*)?$/, '') : './';
  var SRC = base + 'muzha-test/img/tea_ui_kc.webp', EM = ['💰', '🪙'].concat(me && me.getAttribute('data-book') ? ['📘'] : []);
  var RE = new RegExp('(' + EM.join('|') + ')\\uFE0F?', 'u');
  var AFTER = /^\s*(?:[+＋\-−×xX]\s*)?(?:\d|(?:現有|補償|總)?(?:幻境|主遊戲)?知識幣)/, BEFORE = /(?:\d|萬|知識幣)\s*$/, WORD = /^\s*[\u4e00-\u9fff]/;
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT|TITLE|INPUT|NOSCRIPT|CANVAS)$/;
  function has(s){ for(var i = 0; i < EM.length; i++) if(s.indexOf(EM[i]) >= 0) return true; return false; }
  function side(n, k){   /* 旁邊那一塊的字(最多往外找兩層，跨過 <span>💰</span><span>知識幣</span> 這種寫法) */
    for(var i = 0; i < 3 && n; i++){ var q = n[k]; while(q && q.nodeType === 8) q = q[k]; if(q) return q.nodeType === 1 && /^(BR|HR|DIV|P|LI|TR|BUTTON)$/.test(q.tagName) ? '' : String(q.textContent || '').slice(k === 'nextSibling' ? 0 : -24).slice(0, 24); n = n.parentNode; if(!n || !/^(SPAN|B|I|EM|SMALL|STRONG)$/.test(n.tagName)) return ''; }
    return '';
  }
  function img(){ var m = document.createElement('img'); m.src = SRC; m.alt = '💰'; m.className = 'lxpsKc'; m.draggable = false; m.style.cssText = 'display:inline-block;width:1.25em;height:1.25em;object-fit:contain;vertical-align:-.25em;margin:0 .08em;pointer-events:none;filter:none'; return m; }
  function one(t){
    var p = t.parentNode; if(!p || SKIP.test(p.tagName) || p.isContentEditable || p.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
    for(var g = 0; g < 20 && t; g++){
      var s = t.nodeValue, m, from = 0, hit = null;
      while((m = RE.exec(s.slice(from)))){
        var a = from + m.index, z = a + m[0].length, af = s.slice(z), bf = s.slice(0, a);
        if(/^[\s+＋×x]*$/.test(af)) af += side(t, 'nextSibling'); if(!bf.trim()) bf = side(t, 'previousSibling');
        if(AFTER.test(af) || (BEFORE.test(bf) && !WORD.test(af))){ hit = [a, z]; break; }
        from = z;
      }
      if(!hit) return;
      var rest = t.splitText(hit[0]); rest.nodeValue = rest.nodeValue.slice(hit[1] - hit[0]);
      p.insertBefore(img(), rest); t = rest;
    }
  }
  function scan(n){
    if(n.nodeType === 3){ if(has(n.nodeValue)) one(n); return; }
    if(n.nodeType !== 1 || SKIP.test(n.tagName) || !has(n.textContent || '')) return;
    var w = document.createTreeWalker(n, 4), L = [], t; while((t = w.nextNode())) if(has(t.nodeValue)) L.push(t);
    L.forEach(one);
  }
  window.LXPSKcIcon = { src: SRC, scan: scan };
  function start(){
    try{ scan(document.body); }catch(_){}
    new MutationObserver(function(R){ for(var i = 0; i < R.length; i++) for(var A = R[i].addedNodes, j = 0; j < A.length; j++) try{ if(A[j].parentNode) scan(A[j]); }catch(_){} }).observe(document.body, { childList: true, subtree: true });
  }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
