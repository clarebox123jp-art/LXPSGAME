/* ══ 🎨 小英雄 共用繪圖工具包 MGPK(minigame_paintkit.js)══
   ★ v1.0.0(2026-11-10・老師「創藝工坊所有手繪關卡(包括解鎖後的美術設計師)新增
     1 油漆桶一鍵填滿(按住顏色拖到包圍的線條內自動填滿,可調臨界值)
     2 手繪線條長按不放 2 秒自動變成向量直線、圓、幾何
     3 圖層都要顯示、圖層名稱可編輯、色彩選擇器統一用外圍環型色相+內圈明度彩度三角形
     4 剪刀工具:把包圍起來的區塊剪下、拖曳移到指定圖層
     5 變形工具」)
   創藝工坊畫布(minigame_art.js canvasOpen)與遊戲美術設計師(minigame_designer.js)共用這一支:
   · 演算法(填色遮罩、手繪辨識成幾何、套索剪下、變形四角/扭曲網格)不碰任何畫面狀態,兩邊各自接自己的復原/存檔。
   · 介面小零件(環形色相+三角形明度彩度、拖顏色、臨界值條、變形工具列)用 inline style,不依賴任何一邊的 CSS 類名。
   ES5(小遊戲鐵律):不用箭頭函式、樣板字面值、let/const、可選串連。
   ★ v1.1.0(2026-11-19・老師選乙+「畫筆感壓、即時反應和流暢感再提升」「網路上推薦的其他繪圖 APP 好用功能學起來」)新增:
     K.stroke 筆畫濾波器(防抖/筆壓平滑+曲線/速度模擬筆壓/曲線內插)、K.strokeReplay、K.tiltOf、K.rng、K.taperK;
     K.fillMaskGap 縫隙偵測(學 Clip Studio Paint)、K.recolorPaint 重新著色、K.adjustData/K.blurData 調整、K.sel* 選取範圍、K.maskCut、
     K.BM 混合模式表、K.loupe 吸色放大鏡;選色器 K.wheel 加 🎡 色彩和諧(o.harm === false 可關);新功能 ? 說明 K.layerHelp。
   ★ v1.2.0(2026-11-25・老師「PC 版用繪圖板+觸控筆:只能畫圖但無法點擊所有功能鍵;感壓筆刷收筆時容易留下一大圓點」):
     K.stroke 筆壓 0(繪圖板收筆/下筆那一點)不再當成滿壓,改沿用上一點壓力並收細;K.penTap 筆點按鈕沒送 click 時自動補按(只管筆)。
   ★ v1.2.1(2026-11-25・老師「PC 版的繪圖板筆觸無法拖曳筆刷、透明度粗細、圖層位置等」):K.penRange 筆拖滑桿自己接手(pointer capture 換算數值、送 input/change)、
     所有滑桿 touch-action:none(筆拖滑桿不再被瀏覽器當成捲動面板)。 */
(function(){
'use strict';
var K = { ver: 'v1.4.7' };   /* ★ v1.4.5(2026-12-10・老師「設計師和自由創作功能雙向同步」)對稱/透視/三分法輔助 K.symT/K.perspDir/K.perspProj/K.guideDraw/K.perspHit、換色範圍 K.rcMask(從創藝工坊搬來共用,美術設計師也有了) */ void 'v1.4.4';   /* ★ v1.4.4(2026-12-10・老師「設計師和自由創作功能雙向同步」)炭筆/粉彩圓點筆頭 K.dab/K.dabLine、彩虹筆/霓虹筆 K.lineFx、👆 塗抹 K.smudgeSeg(從創藝工坊搬來共用,美術設計師也有了) */ void 'v1.4.3';   /* ★ v1.4.3(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)液化引擎 K.liqField/K.liqRender/K.liqUnion(從設計師 v1.3.2 搬來共用)、毛筆 K.inkSeg、平頭麥克筆 K.flatSeg */ void 'v1.4.2';   /* ★ v1.4.2(2026-12-10・老師)直式粗細/透明度滑桿 K.vsHtml/K.vsBind/K.vsSync(畫布最左邊緣常駐) */   /* ★ v1.4.1 長按變形狀秒數可調 K.qsSet/K.qsRow */   /* ★ v1.4.0(2026-12-10・老師「優化所有的筆刷…感應筆觸壓力更精準」)筆壓時間平滑+個人化校正 K.prCal、各筆刷手感表 K.FEEL/K.feel */   /* ★ v1.3.2 滑桿防手掌(畫一畫粗細/防抖突然變 100) */   /* ★ v1.3.1 QuickShape 停 1 秒 */   /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)扭曲確定改逐像素精確取樣(無格狀細線)、模糊重用緩衝+只算選取外框+K.blurPreview、面板防手掌 0.2 秒+↶↷/色票不擋、扭曲後拉角=扭曲、筆補按防重複、色輪 cancel 送 final/三角形快取、彈出選色器 click 才關、colorDrag.destroy 清乾淨;QuickShape 0.6 秒+第二指吸正圓/正方/45°+弧線、混色筆圓點貼圖、K.predict 預測筆跡、K.recent 最近 10 色、K.grainBrush 鉛筆/蠟筆顆粒、K.timelapse 縮時骨架 */ void 'v1.2.9';   /* ★ v1.2.9 混色筆不卡:取色改成分格讀一次存記憶體 */ void 'v1.2.8';   /* ★ v1.2.8 筆一直回報壓力 0(Mac 繪圖板常見)時照常畫,不再細到看不見 */ void 'v1.2.7';   /* ★ v1.2.7 iPad 不用接觸面大小判斷手掌(K.isPad) */ void 'v1.2.6';   /* ★ v1.2.6 面板防手掌自救(卡住的「按著」紀錄 4 秒自動清、筆懸停=放開、大接觸面只在用過筆時判斷) */ void 'v1.2.5';   /* ★ v1.2.5(2026-12-03・老師「PC 版無法用繪圖板的觸控筆點擊左右面板的功能」「新增移動功能,剪下的物體可以自由移動,有確認/取消」)— K.penOwn:筆自己帶出來的觸碰/點擊不再被面板防手掌擋掉(補按的點擊也不擋);變形列多「✋ 移動」模式(拖哪裡都是移動、沒有縮放把手),✅ 完成改叫 ✅ 確認 */ void 'v1.2.4';   /* ★ v1.2.4 iPad 多視窗:工具列讓開系統視窗按鈕+↶↷浮動鈕(K.winCtl)、多指輕點備用判斷(K.multiTap/K.tapOnce)、面板防手掌卡住自救 */ void 'v1.2.3';   /* ★ v1.2.3 防抖改「拉繩+慢追」更有感(K.stroke o.scr) */ void 'v1.2.2';   /* ★ v1.2.2 圖層透明度放大調節條 K.opPop */
function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
function now(){ return Date.now(); }

/* ── 顏色 ── */
K.hsv2hex = function(h, s, v){ h = ((h % 360) + 360) % 360; var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r = 0, g = 0, b = 0;
  if(h < 60){ r = c; g = x; } else if(h < 120){ r = x; g = c; } else if(h < 180){ g = c; b = x; } else if(h < 240){ g = x; b = c; } else if(h < 300){ r = x; b = c; } else { r = c; b = x; }
  function hx(n){ return ('0' + Math.round(clamp(n + m, 0, 1) * 255).toString(16)).slice(-2); } return '#' + hx(r) + hx(g) + hx(b); };
K.hex2rgb = function(hex){ hex = String(hex || '#000000'); if(hex.length === 4) hex = '#' + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2) + hex.charAt(3) + hex.charAt(3);
  return [parseInt(hex.substr(1, 2), 16) || 0, parseInt(hex.substr(3, 2), 16) || 0, parseInt(hex.substr(5, 2), 16) || 0]; };
K.hex2hsv = function(hex){ var c = K.hex2rgb(hex), r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
  if(d){ if(mx === r) h = 60 * (((g - b) / d) % 6); else if(mx === g) h = 60 * ((b - r) / d + 2); else h = 60 * ((r - g) / d + 4); }
  if(h < 0) h += 360; return { h: h, s: mx ? d / mx : 0, v: mx }; };

/* ══ 1 油漆桶:在「看得到的整張圖」上找相連的同色區(臨界值 0~100),畫進作用圖層 ══
   src = ImageData(建議先鋪白底再疊所有看得到的圖層,空白紙才是同一種顏色)
   回傳 { m: 遮罩, x0,y0,x1,y1(含), n } ;外擴 grow 像素蓋住線條邊緣的半透明鋸齒(不然線條旁會留一圈白邊) */
K.fillMask = function(src, sx, sy, tol, grow){
  var w = src.width, h = src.height, d = src.data, m, x, y, o, r0, g0, b0, a0, lim, st, n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1, xl, xr, up, dn, i, j;
  sx = Math.floor(sx); sy = Math.floor(sy);
  if(sx < 0 || sy < 0 || sx >= w || sy >= h) return null;
  m = new Uint8Array(w * h); o = (sy * w + sx) * 4; r0 = d[o]; g0 = d[o + 1]; b0 = d[o + 2]; a0 = d[o + 3];
  lim = clamp(tol == null ? 32 : tol, 0, 100) * 2.55 + 0.5;
  function ok(p){ var q = p * 4; return !m[p] && Math.abs(d[q] - r0) <= lim && Math.abs(d[q + 1] - g0) <= lim && Math.abs(d[q + 2] - b0) <= lim && Math.abs(d[q + 3] - a0) <= lim; }
  st = [sx, sy];
  while(st.length){
    y = st.pop(); x = st.pop(); if(!ok(y * w + x)) continue;
    xl = x; while(xl > 0 && ok(y * w + xl - 1)) xl--;
    xr = x; while(xr < w - 1 && ok(y * w + xr + 1)) xr++;
    up = false; dn = false;
    for(i = xl; i <= xr; i++){ m[y * w + i] = 1; n++;
      if(y > 0){ if(ok((y - 1) * w + i)){ if(!up){ st.push(i, y - 1); up = true; } } else up = false; }
      if(y < h - 1){ if(ok((y + 1) * w + i)){ if(!dn){ st.push(i, y + 1); dn = true; } } else dn = false; } }
    if(xl < x0) x0 = xl; if(xr > x1) x1 = xr; if(y < y0) y0 = y; if(y > y1) y1 = y;
  }
  grow = grow == null ? 2 : grow;
  if(grow > 0 && n){   /* 外擴:往外長 grow 圈(只長到看得到的整張圖「不是白紙」的地方也可以,線條底下被蓋住沒關係) */
    var gx0 = Math.max(0, x0 - grow), gy0 = Math.max(0, y0 - grow), gx1 = Math.min(w - 1, x1 + grow), gy1 = Math.min(h - 1, y1 + grow), pass, m2;
    for(pass = 0; pass < grow; pass++){ m2 = new Uint8Array(m);
      for(j = gy0; j <= gy1; j++){ for(i = gx0; i <= gx1; i++){ o = j * w + i; if(m[o]) continue;
        if((i > 0 && m[o - 1]) || (i < w - 1 && m[o + 1]) || (j > 0 && m[o - w]) || (j < h - 1 && m[o + w])){ m2[o] = 1; n++; } } }
      m = m2; }
    x0 = gx0; y0 = gy0; x1 = gx1; y1 = gy1;
  }
  return { m: m, w: w, h: h, x0: x0, y0: y0, x1: x1, y1: y1, n: n };
};
/* ★ v1.1.0(老師「網路上推薦的其他繪圖 APP 好用功能學起來」— 學 Clip Studio Paint 油漆桶的「縫隙偵測」)
   線條有小缺口時,一般油漆桶會「漏」到外面整張填滿;gap = 可以當作連起來的缺口半徑(像素)。
   做法:①不是起點顏色的像素 = 牆 ②把牆往外加厚 gap 圈(缺口就被補起來)③在加厚的牆裡面填 ④再往外長 gap+1 圈貼回真正的線條(只長在不是牆的地方)。
   起點本身落在加厚的牆裡(點在很窄的地方)⇒ 自動改回一般填色。 */
function dilate(B, w, h, g){
  var R = new Uint8Array(w * h), C = new Uint8Array(w * h), x, y, s, row, o;
  for(y = 0; y < h; y++){ row = y * w; s = 0;
    for(x = 0; x < Math.min(w, g); x++) s += B[row + x];
    for(x = 0; x < w; x++){ if(x + g < w) s += B[row + x + g]; if(x - g - 1 >= 0) s -= B[row + x - g - 1]; R[row + x] = s > 0 ? 1 : 0; } }
  for(x = 0; x < w; x++){ s = 0;
    for(y = 0; y < Math.min(h, g); y++) s += R[y * w + x];
    for(y = 0; y < h; y++){ o = y * w + x; if(y + g < h) s += R[(y + g) * w + x]; if(y - g - 1 >= 0) s -= R[(y - g - 1) * w + x]; C[o] = s > 0 ? 1 : 0; } }
  return C;
}
K.fillMaskGap = function(src, sx, sy, tol, gap, grow){
  gap = Math.round(gap || 0);
  if(gap < 1) return K.fillMask(src, sx, sy, tol, grow);
  var w = src.width, h = src.height, d = src.data, B, D, m, i, j, o, q, lim, r0, g0, b0, a0, st, x, y, xl, xr, n = 0, qu, qh, qt, dist2, step, nb, k;
  sx = Math.floor(sx); sy = Math.floor(sy);
  if(sx < 0 || sy < 0 || sx >= w || sy >= h) return null;
  o = (sy * w + sx) * 4; r0 = d[o]; g0 = d[o + 1]; b0 = d[o + 2]; a0 = d[o + 3]; lim = clamp(tol == null ? 32 : tol, 0, 100) * 2.55 + 0.5;
  B = new Uint8Array(w * h);
  for(i = 0; i < w * h; i++){ q = i * 4; B[i] = (Math.abs(d[q] - r0) <= lim && Math.abs(d[q + 1] - g0) <= lim && Math.abs(d[q + 2] - b0) <= lim && Math.abs(d[q + 3] - a0) <= lim) ? 0 : 1; }
  D = dilate(B, w, h, gap);
  if(D[sy * w + sx]) return K.fillMask(src, sx, sy, tol, grow);
  m = new Uint8Array(w * h); st = [sx, sy];
  while(st.length){ y = st.pop(); x = st.pop(); o = y * w + x; if(m[o] || D[o]) continue;
    xl = x; while(xl > 0 && !m[o - (x - xl) - 1] && !D[o - (x - xl) - 1]) xl--;
    xr = x; while(xr < w - 1 && !m[o + (xr - x) + 1] && !D[o + (xr - x) + 1]) xr++;
    var up = false, dn = false;
    for(i = xl; i <= xr; i++){ q = y * w + i; m[q] = 1; n++;
      if(y > 0){ if(!m[q - w] && !D[q - w]){ if(!up){ st.push(i, y - 1); up = true; } } else up = false; }
      if(y < h - 1){ if(!m[q + w] && !D[q + w]){ if(!dn){ st.push(i, y + 1); dn = true; } } else dn = false; } } }
  /* 往外長 gap+1 圈貼回線條(多起點 BFS,只走「不是牆」的像素) */
  qu = new Int32Array(w * h); qh = 0; qt = 0; dist2 = new Uint8Array(w * h);
  for(i = 0; i < w * h; i++){ if(m[i]){ qu[qt++] = i; } }
  while(qh < qt){ o = qu[qh++]; step = dist2[o]; if(step > gap) continue; x = o % w; y = (o - x) / w;
    for(k = 0; k < 4; k++){ nb = k === 0 ? (x > 0 ? o - 1 : -1) : k === 1 ? (x < w - 1 ? o + 1 : -1) : k === 2 ? (y > 0 ? o - w : -1) : (y < h - 1 ? o + w : -1);
      if(nb < 0 || m[nb] || B[nb]) continue; m[nb] = 1; n++; dist2[nb] = step + 1; qu[qt++] = nb; } }
  var x0 = w, y0 = h, x1 = -1, y1 = -1;
  for(j = 0; j < h; j++){ for(i = 0; i < w; i++){ if(m[j * w + i]){ if(i < x0) x0 = i; if(i > x1) x1 = i; if(j < y0) y0 = j; if(j > y1) y1 = j; } } }
  grow = grow == null ? 2 : grow;
  if(grow > 0 && n){ var gx0 = Math.max(0, x0 - grow), gy0 = Math.max(0, y0 - grow), gx1 = Math.min(w - 1, x1 + grow), gy1 = Math.min(h - 1, y1 + grow), pass, m2;
    for(pass = 0; pass < grow; pass++){ m2 = new Uint8Array(m);
      for(j = gy0; j <= gy1; j++){ for(i = gx0; i <= gx1; i++){ o = j * w + i; if(m[o]) continue;
        if((i > 0 && m[o - 1]) || (i < w - 1 && m[o + 1]) || (j > 0 && m[o - w]) || (j < h - 1 && m[o + w])){ m2[o] = 1; n++; } } }
      m = m2; }
    x0 = gx0; y0 = gy0; x1 = gx1; y1 = gy1; }
  return { m: m, w: w, h: h, x0: x0, y0: y0, x1: x1, y1: y1, n: n };
};
/* ★ v1.1.0 重新著色(Procreate Recolor):把遮罩範圍的顏色換成 hex,保留原本的透明度與深淺差(線條邊緣的反鋸齒不會變成硬邊)
   layer = 作用圖層 canvas;F = fillMask 的結果(以「只看這一層」的取樣算);回傳改到的範圍 */
K.recolorPaint = function(layer, F, hex, comp){
  if(!F || !F.n) return null;
  var bw = F.x1 - F.x0 + 1, bh = F.y1 - F.y0 + 1, x = layer.getContext('2d'), id, dd, i, j, q, col = K.hex2rgb(hex), L0 = 0, cnt = 0, lum, k;
  try{ id = x.getImageData(F.x0, F.y0, bw, bh); }catch(e){ return null; } dd = id.data;
  for(j = 0; j < bh; j++){ for(i = 0; i < bw; i++){ if(!F.m[(j + F.y0) * F.w + i + F.x0]) continue; q = (j * bw + i) * 4; if(dd[q + 3] < 8) continue; L0 += 0.299 * dd[q] + 0.587 * dd[q + 1] + 0.114 * dd[q + 2]; cnt++; } }
  if(!cnt) return null; L0 /= cnt;
  for(j = 0; j < bh; j++){ for(i = 0; i < bw; i++){ if(!F.m[(j + F.y0) * F.w + i + F.x0]) continue; q = (j * bw + i) * 4; if(dd[q + 3] < 8) continue;
    lum = 0.299 * dd[q] + 0.587 * dd[q + 1] + 0.114 * dd[q + 2]; k = (lum - L0) * 0.6;
    dd[q] = clamp(Math.round(col[0] + k), 0, 255); dd[q + 1] = clamp(Math.round(col[1] + k), 0, 255); dd[q + 2] = clamp(Math.round(col[2] + k), 0, 255); } }
  x.putImageData(id, F.x0, F.y0);
  return { x: F.x0, y: F.y0, w: bw, h: bh };
};
/* 只看一張 canvas(透明的地方當成透明)取樣 */
K.layerData = function(c){ try{ return c.getContext('2d').getImageData(0, 0, c.width, c.height); }catch(e){ return null; } };

/* 把遮罩用某個顏色畫到 ctx(畫布座標 = 遮罩座標 × k;k 給「取樣圖比畫布小」時用) */
K.fillPaint = function(ctx, F, hex, alpha, k, comp){
  if(!F || !F.n) return null;
  var bw = F.x1 - F.x0 + 1, bh = F.y1 - F.y0 + 1, c = document.createElement('canvas'), x, id, dd, i, j, o, q, col = K.hex2rgb(hex);
  k = k || 1; c.width = bw; c.height = bh; x = c.getContext('2d'); id = x.createImageData(bw, bh); dd = id.data;
  for(j = 0; j < bh; j++){ for(i = 0; i < bw; i++){ if(!F.m[(j + F.y0) * F.w + i + F.x0]) continue; q = (j * bw + i) * 4; dd[q] = col[0]; dd[q + 1] = col[1]; dd[q + 2] = col[2]; dd[q + 3] = 255; } }
  x.putImageData(id, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = comp || 'source-over'; ctx.globalAlpha = alpha == null ? 1 : alpha;   /* comp = 'source-atop' ⇒ 阿爾法鎖定:只塗在本來就有顏色的地方 */
  if(k !== 1){ ctx.imageSmoothingEnabled = false; ctx.drawImage(c, F.x0 * k, F.y0 * k, bw * k, bh * k); } else ctx.drawImage(c, F.x0, F.y0);
  ctx.restore();
  return { x: F.x0 * k, y: F.y0 * k, w: bw * k, h: bh * k };
};

/* ══ 2 手繪辨識:長按 2 秒把剛畫的線條變成 直線/折線/圓/橢圓/三角形/四邊形/長方形/正方形/多邊形 ══ */
function dist(a, b){ var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
function plen(p){ var s = 0, i; for(i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; }
function resample(p, n){ var L = plen(p), I = L / (n - 1), D = 0, out = [{ x: p[0].x, y: p[0].y }], i, d, q, a = p.slice();
  if(!(L > 0)) return out;
  for(i = 1; i < a.length; i++){ d = dist(a[i - 1], a[i]);
    if(D + d >= I && d > 0){ q = { x: a[i - 1].x + (I - D) / d * (a[i].x - a[i - 1].x), y: a[i - 1].y + (I - D) / d * (a[i].y - a[i - 1].y) }; out.push(q); a.splice(i, 0, q); D = 0; }
    else D += d; }
  while(out.length < n) out.push({ x: p[p.length - 1].x, y: p[p.length - 1].y });
  return out; }
function segDist(p, a, b){ var dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t; if(!l) return dist(p, a); t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0, 1); return dist(p, { x: a.x + t * dx, y: a.y + t * dy }); }
function dp(p, eps){ if(p.length < 3) return p.slice(); var md = 0, mi = 0, i, d, a, b;
  for(i = 1; i < p.length - 1; i++){ d = segDist(p[i], p[0], p[p.length - 1]); if(d > md){ md = d; mi = i; } }
  if(md > eps){ a = dp(p.slice(0, mi + 1), eps); b = dp(p.slice(mi), eps); return a.slice(0, -1).concat(b); }
  return [p[0], p[p.length - 1]]; }
function centroid(p){ var x = 0, y = 0, i; for(i = 0; i < p.length; i++){ x += p[i].x; y += p[i].y; } return { x: x / p.length, y: y / p.length }; }
/* 角度太平(接近一直線)的轉角拿掉 */
function prune(v, closed, minDeg){ var ch = true, i, a, b, c, ang, n;
  while(ch && v.length > (closed ? 3 : 2)){ ch = false; n = v.length;
    for(i = closed ? 0 : 1; i < (closed ? n : n - 1); i++){ a = v[(i - 1 + n) % n]; b = v[i]; c = v[(i + 1) % n];
      ang = Math.abs(Math.atan2(a.y - b.y, a.x - b.x) - Math.atan2(c.y - b.y, c.x - b.x)) * 180 / Math.PI; if(ang > 180) ang = 360 - ang;
      if(ang > 180 - minDeg){ v.splice(i, 1); ch = true; break; } } }
  return v; }
/* ★ v1.3.0 套圓:回傳弧線形狀或 null(p = 重新取樣過的點) */
function fitArc(p, diag){
  var n = p.length, c = centroid(p), i, x, y, z, Sxx = 0, Syy = 0, Sxy = 0, Sxz = 0, Syz = 0, Sz = 0, det, D, E, cx, cy, r, err = 0, a0, a1, prev, sw = 0, da, out = [], m, t;
  for(i = 0; i < n; i++){ x = p[i].x - c.x; y = p[i].y - c.y; z = x * x + y * y; Sxx += x * x; Syy += y * y; Sxy += x * y; Sxz += x * z; Syz += y * z; Sz += z; }
  /* 解 [Sxx Sxy][D] = -[Sxz]、[Sxy Syy][E] = -[Syz](中心化後 x、y 平均是 0) */
  det = Sxx * Syy - Sxy * Sxy; if(Math.abs(det) < 1e-9) return null;
  D = -(Sxz * Syy - Syz * Sxy) / det; E = -(Sxx * Syz - Sxy * Sxz) / det;
  cx = -D / 2; cy = -E / 2; r = Math.sqrt(cx * cx + cy * cy + Sz / n); cx += c.x; cy += c.y;
  if(!(r > 6) || r > diag * 4) return null;   /* 半徑太大 ⇒ 幾乎是直線(交給直線/折線) */
  for(i = 0; i < n; i++) err += Math.abs(dist(p[i], { x: cx, y: cy }) - r); err /= n;
  if(err > r * 0.07 || err > diag * 0.045) return null;
  /* 累計轉過的角度(方向照手畫的方向) */
  prev = Math.atan2(p[0].y - cy, p[0].x - cx); a0 = prev;
  for(i = 1; i < n; i++){ t = Math.atan2(p[i].y - cy, p[i].x - cx); da = t - prev; if(da > Math.PI) da -= 2 * Math.PI; if(da < -Math.PI) da += 2 * Math.PI; sw += da; prev = t; }
  if(Math.abs(sw) < 25 * Math.PI / 180 || Math.abs(sw) > 330 * Math.PI / 180) return null;
  m = Math.max(12, Math.ceil(Math.abs(sw) * r / 6)); if(m > 90) m = 90;
  for(i = 0; i <= m; i++){ t = a0 + sw * i / m; out.push({ x: cx + Math.cos(t) * r, y: cy + Math.sin(t) * r }); }
  a1 = a0 + sw;
  return { k: 'poly', pts: out, closed: false, arc: { cx: cx, cy: cy, r: r, a0: a0, a1: a1 }, n: '弧線' };
}
K.recog = function(raw){
  if(!raw || raw.length < 4) return null;
  var L = plen(raw), p, c, i, closed, diag, mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9, sxx = 0, syy = 0, sxy = 0, dx, dy, th, ux, uy, a, b, err, v, e2, ce, ang, sh;
  if(L < 24) return null;
  p = resample(raw, 72);
  for(i = 0; i < p.length; i++){ if(p[i].x < mnx) mnx = p[i].x; if(p[i].y < mny) mny = p[i].y; if(p[i].x > mxx) mxx = p[i].x; if(p[i].y > mxy) mxy = p[i].y; }
  diag = Math.sqrt((mxx - mnx) * (mxx - mnx) + (mxy - mny) * (mxy - mny)) || 1;
  closed = dist(p[0], p[p.length - 1]) < Math.max(18, diag * 0.22);
  if(!closed){
    /* 直線:每一點離頭尾連線都很近 */
    var md = 0; for(i = 0; i < p.length; i++){ e2 = segDist(p[i], p[0], p[p.length - 1]); if(e2 > md) md = e2; }
    if(md < Math.max(6, dist(p[0], p[p.length - 1]) * 0.07)) return { k: 'line', a: { x: raw[0].x, y: raw[0].y }, b: { x: raw[raw.length - 1].x, y: raw[raw.length - 1].y }, n: '直線' };
    /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)弧線辨識(原本這裡直接 return null):
       用最小平方法套一個圓(Kasa 法),每一點離圓周都很近、而且彎過的角度在 25°~330° 之間 ⇒ 弧線。
       要在「折線」之前判斷(弧線簡化後也常常只剩 3~5 個轉角)。回傳 k:'poly' 開放折線(沿圓弧取點),兩邊程式不用新增形狀種類就能畫。 */
    var arc = fitArc(p, diag); if(arc) return arc;
    v = prune(dp(p, diag * 0.06), false, 25);
    if(v.length >= 3 && v.length <= 6) return { k: 'poly', pts: v, closed: false, n: '折線' };
    return null;
  }
  /* 封閉:先用主軸(PCA)套橢圓,誤差小就是圓/橢圓;不然找轉角當多邊形 */
  c = centroid(p);
  for(i = 0; i < p.length; i++){ dx = p[i].x - c.x; dy = p[i].y - c.y; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
  th = 0.5 * Math.atan2(2 * sxy, sxx - syy); ux = Math.cos(th); uy = Math.sin(th);
  a = 0; b = 0; var pa = [], pb = [];
  for(i = 0; i < p.length; i++){ dx = p[i].x - c.x; dy = p[i].y - c.y; pa.push(dx * ux + dy * uy); pb.push(-dx * uy + dy * ux); }
  for(i = 0; i < p.length; i++){ a = Math.max(a, Math.abs(pa[i])); b = Math.max(b, Math.abs(pb[i])); }
  /* 用平均半徑比較穩(手畫的圓常常一邊凸出) */
  var ra = 0, rb = 0; for(i = 0; i < p.length; i++){ ra += Math.abs(pa[i]); rb += Math.abs(pb[i]); }
  ra = ra / p.length * Math.PI / 2; rb = rb / p.length * Math.PI / 2;
  a = (a + ra) / 2; b = (b + rb) / 2;
  err = 0; for(i = 0; i < p.length; i++){ ce = Math.sqrt(pa[i] * pa[i] / (a * a || 1) + pb[i] * pb[i] / (b * b || 1)); err += Math.abs(ce - 1); } err /= p.length;
  v = prune(dp(p.slice(0, p.length - 1), diag * 0.07), true, 28);
  /* 頭尾重疊時第一點常常是假轉角 */
  if(v.length > 3 && dist(v[0], v[v.length - 1]) < diag * 0.12) v.splice(v.length - 1, 1);
  var perr = 0; if(v.length >= 3){ for(i = 0; i < p.length; i++){ var best = 1e9, j; for(j = 0; j < v.length; j++){ e2 = segDist(p[i], v[j], v[(j + 1) % v.length]); if(e2 < best) best = e2; } perr += best; } perr /= p.length * (diag || 1); } else perr = 1;
  if(err < 0.12 && (v.length > 6 || perr > 0.018 || err < 0.06)){
    if(Math.min(a, b) / Math.max(a, b) > 0.82){ var r = (a + b) / 2; return { k: 'ellipse', cx: c.x, cy: c.y, rx: r, ry: r, rot: 0, n: '圓形' }; }
    return { k: 'ellipse', cx: c.x, cy: c.y, rx: a, ry: b, rot: th, n: '橢圓' };
  }
  if(v.length < 3) return null;
  if(v.length === 3) return { k: 'poly', pts: v, closed: true, n: '三角形' };
  if(v.length === 4){
    /* 四個角都接近直角 ⇒ 長方形(用主軸方向拉正);邊長差不多 ⇒ 正方形 */
    var rt = true; for(i = 0; i < 4; i++){ var A = v[(i + 3) % 4], B = v[i], C = v[(i + 1) % 4]; ang = Math.abs(Math.atan2(A.y - B.y, A.x - B.x) - Math.atan2(C.y - B.y, C.x - B.x)) * 180 / Math.PI; if(ang > 180) ang = 360 - ang; if(Math.abs(ang - 90) > 22) rt = false; }
    if(rt){ var e0 = { x: v[1].x - v[0].x, y: v[1].y - v[0].y }, rot = Math.atan2(e0.y, e0.x), cr = Math.cos(rot), sr = Math.sin(rot), lx0 = 1e9, lx1 = -1e9, ly0 = 1e9, ly1 = -1e9, q;
      /* 角度吸到水平/垂直(差 8 度以內) */
      var deg = rot * 180 / Math.PI, snapd = Math.round(deg / 90) * 90; if(Math.abs(deg - snapd) < 8){ rot = snapd * Math.PI / 180; cr = Math.cos(rot); sr = Math.sin(rot); }
      for(i = 0; i < p.length; i++){ dx = p[i].x - c.x; dy = p[i].y - c.y; q = dx * cr + dy * sr; if(q < lx0) lx0 = q; if(q > lx1) lx1 = q; q = -dx * sr + dy * cr; if(q < ly0) ly0 = q; if(q > ly1) ly1 = q; }
      var hw = (lx1 - lx0) / 2 * 0.94, hh = (ly1 - ly0) / 2 * 0.94, mx = c.x + ((lx0 + lx1) / 2) * cr - ((ly0 + ly1) / 2) * sr, my = c.y + ((lx0 + lx1) / 2) * sr + ((ly0 + ly1) / 2) * cr, sq = Math.min(hw, hh) / Math.max(hw, hh) > 0.86;
      if(sq){ hw = hh = (hw + hh) / 2; }
      function P(u, w2){ return { x: mx + u * cr - w2 * sr, y: my + u * sr + w2 * cr }; }
      return { k: 'poly', pts: [P(-hw, -hh), P(hw, -hh), P(hw, hh), P(-hw, hh)], closed: true, n: sq ? '正方形' : '長方形' }; }
    return { k: 'poly', pts: v, closed: true, n: '四邊形' };
  }
  return { k: 'poly', pts: v, closed: true, n: v.length === 5 ? '五邊形' : v.length === 6 ? '六邊形' : '多邊形' };
};
K.shapeCopy = function(s){ var o = {}, k, i; for(k in s){ if(s.hasOwnProperty(k)) o[k] = s[k]; } if(s.pts){ o.pts = []; for(i = 0; i < s.pts.length; i++) o.pts.push({ x: s.pts[i].x, y: s.pts[i].y }); } if(s.a) o.a = { x: s.a.x, y: s.a.y }; if(s.b) o.b = { x: s.b.x, y: s.b.y }; if(s.arc) o.arc = { cx: s.arc.cx, cy: s.arc.cy, r: s.arc.r, a0: s.arc.a0, a1: s.arc.a1 }; return o; };
/* 沿著形狀走一圈的點(給各自的筆刷照原本的質感重畫一次) */
K.shapePts = function(s, step){
  var o = [], i, j, n, a, b, t, c, cs, sn, pts;
  step = step || 3;
  if(s.k === 'line'){ n = Math.max(2, Math.ceil(dist(s.a, s.b) / step)); for(i = 0; i <= n; i++) o.push({ x: s.a.x + (s.b.x - s.a.x) * i / n, y: s.a.y + (s.b.y - s.a.y) * i / n }); return o; }
  if(s.k === 'ellipse'){ n = Math.max(24, Math.ceil(Math.PI * (s.rx + s.ry) / step)); cs = Math.cos(s.rot || 0); sn = Math.sin(s.rot || 0);
    for(i = 0; i <= n; i++){ t = i / n * Math.PI * 2; a = Math.cos(t) * s.rx; b = Math.sin(t) * s.ry; o.push({ x: s.cx + a * cs - b * sn, y: s.cy + a * sn + b * cs }); } return o; }
  pts = s.pts.slice(); if(s.closed) pts.push(pts[0]);
  for(j = 1; j < pts.length; j++){ a = pts[j - 1]; b = pts[j]; n = Math.max(1, Math.ceil(dist(a, b) / step)); for(i = (j === 1 ? 0 : 1); i <= n; i++) o.push({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }); }
  return o;
};
K.shapeCenter = function(s){ if(s.k === 'line') return { x: (s.a.x + s.b.x) / 2, y: (s.a.y + s.b.y) / 2 }; if(s.k === 'ellipse') return { x: s.cx, y: s.cy }; return centroid(s.pts); };
/* 辨識完手還沒放開:繼續拖可以調整 — 直線拉另一端;圓/橢圓放大縮小;多邊形放大縮小+轉方向(以中心為準) */
/* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)QuickShape 吸附:辨識完、另一指按住 ⇒
   直線吸到 45° 倍數(長度不變)、圓/橢圓變正圓、四邊形變正方形、三角形/多邊形變正多邊形(角度吸到 15° 倍數)、折線每段吸 45°、弧線吸成 90°/180°/270° 的正圓弧 */
function snapAng(a, st){ return Math.round(a / st) * st; }
K.shapeSnap = function(s0){
  var s = K.shapeCopy(s0), c, i, n, L, a, rr, q, pts, A, st;
  if(s.k === 'line'){ L = dist(s.a, s.b); a = snapAng(Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x), Math.PI / 4); s.b = { x: s.a.x + Math.cos(a) * L, y: s.a.y + Math.sin(a) * L }; return s; }
  if(s.k === 'ellipse'){ rr = (s.rx + s.ry) / 2; s.rx = s.ry = rr; s.rot = 0; s.n = '正圓'; return s; }
  if(!s.pts || s.pts.length < 2) return s;
  if(s.arc){ A = s.arc; st = Math.PI / 2; a = A.a1 - A.a0; a = (a < 0 ? -1 : 1) * Math.max(st, snapAng(Math.abs(a), st)); n = s.pts.length - 1; pts = [];
    for(i = 0; i <= n; i++){ q = A.a0 + a * i / n; pts.push({ x: A.cx + Math.cos(q) * A.r, y: A.cy + Math.sin(q) * A.r }); } s.pts = pts; s.arc.a1 = A.a0 + a; return s; }
  if(!s.closed){ pts = [{ x: s.pts[0].x, y: s.pts[0].y }];
    for(i = 1; i < s.pts.length; i++){ L = dist(s.pts[i - 1], s.pts[i]); a = snapAng(Math.atan2(s.pts[i].y - s.pts[i - 1].y, s.pts[i].x - s.pts[i - 1].x), Math.PI / 4); pts.push({ x: pts[i - 1].x + Math.cos(a) * L, y: pts[i - 1].y + Math.sin(a) * L }); }
    s.pts = pts; return s; }
  n = s.pts.length; c = centroid(s.pts); rr = 0; for(i = 0; i < n; i++) rr += dist(s.pts[i], c); rr /= n;
  a = Math.atan2(s.pts[0].y - c.y, s.pts[0].x - c.x);
  a = n === 4 ? snapAng(a - Math.PI / 4, Math.PI / 2) + Math.PI / 4 : (n === 3 ? snapAng(a + Math.PI / 2, Math.PI * 2 / 3) - Math.PI / 2 : snapAng(a, Math.PI / 12));   /* 正方形擺正、正三角形尖端朝上 */
  pts = []; for(i = 0; i < n; i++){ q = a + i * Math.PI * 2 / n * (polyCW(s.pts) ? 1 : -1); pts.push({ x: c.x + Math.cos(q) * rr, y: c.y + Math.sin(q) * rr }); }
  s.pts = pts; s.n = n === 4 ? '正方形' : n === 3 ? '正三角形' : '正' + n + '邊形'; return s;
};
function polyCW(v){ var i, a = 0; for(i = 0; i < v.length; i++){ a += v[i].x * v[(i + 1) % v.length].y - v[(i + 1) % v.length].x * v[i].y; } return a >= 0; }
/* ★ v1.3.0 另一指按住偵測:整頁(捕捉階段)數目前按著的指標數 ≥ 2 ⇒ 吸附;超過 6 秒沒消息的紀錄當成遺失清掉 */
var qsPtr = {};
K.qsSnapHeld = function(){ var k, n = 0, t = now(); for(k in qsPtr){ if(qsPtr.hasOwnProperty(k)){ if(t - qsPtr[k] > 6000) delete qsPtr[k]; else n++; } } return n >= 2; };
if(typeof document !== 'undefined' && !document._mgpkQsPtr){ document._mgpkQsPtr = 1;
  document.addEventListener('pointerdown', function(e){ qsPtr[e.pointerId] = now(); }, true);
  document.addEventListener('pointermove', function(e){ if(qsPtr.hasOwnProperty(e.pointerId)) qsPtr[e.pointerId] = now(); }, true);
  document.addEventListener('pointerup', function(e){ delete qsPtr[e.pointerId]; }, true);
  document.addEventListener('pointercancel', function(e){ delete qsPtr[e.pointerId]; }, true); }
/* ★ v1.3.0 snap:true/false 強制;不給 ⇒ 自動看「有沒有另一指按住」(K.qsSnapHeld) */
K.shapeAdjust = function(s0, p0, p, snap){
  if(snap === undefined) snap = K.qsSnapHeld();
  var r0 = shapeAdjust0(s0, p0, p); return snap ? K.shapeSnap(r0) : r0; };
function shapeAdjust0(s0, p0, p){
  var s = K.shapeCopy(s0), c = K.shapeCenter(s0), d0 = dist(p0, c), d1 = dist(p, c), f = d0 > 4 ? clamp(d1 / d0, 0.1, 10) : 1, r, i, cs, sn, dx, dy;
  if(s.k === 'line'){ s.b = { x: p.x, y: p.y }; return s; }
  if(s.k === 'ellipse'){ s.rx = s0.rx * f; s.ry = s0.ry * f; return s; }
  r = d0 > 4 ? Math.atan2(p.y - c.y, p.x - c.x) - Math.atan2(p0.y - c.y, p0.x - c.x) : 0; cs = Math.cos(r); sn = Math.sin(r);
  for(i = 0; i < s.pts.length; i++){ dx = (s0.pts[i].x - c.x) * f; dy = (s0.pts[i].y - c.y) * f; s.pts[i] = { x: c.x + dx * cs - dy * sn, y: c.y + dx * sn + dy * cs }; }
  if(s.arc){ dx = (s0.arc.cx - c.x) * f; dy = (s0.arc.cy - c.y) * f; s.arc = { cx: c.x + dx * cs - dy * sn, cy: c.y + dx * sn + dy * cs, r: s0.arc.r * f, a0: s0.arc.a0 + r, a1: s0.arc.a1 + r }; }   /* ★ v1.3.0 弧線的圓心/半徑跟著縮放旋轉(吸附要用) */
  return s;
}
/* 長按偵測器:筆畫中一直呼叫 move(x,y);同一個地方(半徑 tolPx)停住 ms 毫秒就呼叫 fire()。progress() 給畫面畫倒數圈 */
/* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)QuickShape 長按時間 2 秒 → 0.6 秒(跟 Procreate 差不多),做成可調參數 K.qsHoldMs;
   兩邊程式原本都寫死 holdTimer(2000, …) ⇒ 傳 2000 或不傳一律改用 K.qsHoldMs(不用改 art.js/designer.js 就生效);這台可用 localStorage mgpk_qsms(300~3000)微調 */
K.qsHoldMs = 1000;   /* ★ v1.3.1(2026-12-07・老師「線條停下自動轉成向量線條的功能,把停滯時間標準延長到1秒」) 0.6 秒 → 1 秒(創藝工坊與美術設計師共用) */
try{ (function(){ var v = +localStorage.getItem('mgpk_qsms'); if(v >= 300 && v <= 3000) K.qsHoldMs = Math.max(500, Math.min(2000, v)); })(); }catch(_qm){}
/* ★ v1.4.1(2026-12-10・老師「任意筆刷長按自動變向量直線或圓圈的功能,長按時間讓使用者可以自己調節(0.5秒~2秒之間)」)
   K.qsSet(ms):0.5~2 秒(0.1 秒一格),存這台裝置 localStorage mgpk_qsms(不放存檔);創藝工坊自由創作與美術設計師共用。K.qsRow(attr) 兩邊設定面板用同一條滑桿(在 palmGuard 範圍內,自動走滑桿閘門)。 */
K.qsSet = function(ms){ ms = Math.round(Math.max(500, Math.min(2000, +ms || 1000)) / 100) * 100; K.qsHoldMs = ms; try{ localStorage.setItem('mgpk_qsms', String(ms)); }catch(e){} return ms; };
/* ★ v1.4.47(2026-12-24・老師「創藝工坊的長按變直線功能改成可以勾選是否需要這功能，可以開關」)
   K.qsOn：長按變形狀(直線/圓/幾何)要不要開，預設開；K.qsOnSet(開/關) 存這台裝置 localStorage mgpk_qson('0'＝關)，不放存檔；
   創藝工坊與美術設計師共用。關掉時 holdTimer 不倒數、不出倒數圈、不變形狀(Shift 直線、第二指吸附以外的功能不受影響)。
   勾選框跟秒數滑桿放在同一列(K.qsRow)，兩邊設定面板不用改就會出現。 */
K.qsOn = true;
try{ if(localStorage.getItem('mgpk_qson') === '0') K.qsOn = false; }catch(_qo){}
K.qsOnSet = function(on){ K.qsOn = !!on; try{ localStorage.setItem('mgpk_qson', K.qsOn ? '1' : '0'); }catch(e){} return K.qsOn; };
K.qsRow = function(attr){ var v = Math.round(K.qsHoldMs / 100); return '<label style="display:inline-flex;align-items:center;gap:4px;margin-right:6px;"><input type="checkbox" data-qson="1"' + (K.qsOn ? ' checked' : '') + ' onchange="try{ MGPK.qsOnSet(this.checked); var r = this.parentNode.parentNode.querySelector(\'input[type=range]\'); if(r) r.disabled = !this.checked; }catch(e){}" style="width:20px;height:20px;"> 開</label>⏱ 長按變形狀 <input ' + (K.qsOn ? '' : 'disabled ') + 'type="range" min="5" max="20" step="1" value="' + v + '" ' + attr + ' style="touch-action:none"><b>' + (v / 10).toFixed(1) + ' 秒</b>'; };
K.holdTimer = function(ms, tolPx, fire){
  var H = { x: 0, y: 0, t: 0, on: false, done: false, tm: 0 };
  var _qs = (ms == null || ms === 2000);   /* 長按變形狀用的(兩邊程式都傳 2000) */
  if(_qs) ms = K.qsHoldMs;
  H.ms = ms;
  if(_qs && K.qsOn === false){   /* ★ v1.4.47 使用者關掉長按變形狀 ⇒ 給一個不會倒數、不會觸發的計時器 */
    H.move = function(){}; H.stop = function(){}; H.reset = function(){}; H.progress = function(){ return 0; };
    return H;
  }
  H.move = function(x, y, tol){ var t2 = tol || tolPx; if(H.done) return; if(!H.on || Math.abs(x - H.x) + Math.abs(y - H.y) > t2){ H.x = x; H.y = y; H.t = now(); H.on = true; clearTimeout(H.tm); H.tm = setTimeout(function(){ if(H.on && !H.done){ H.done = true; fire(H.x, H.y); } }, ms); } };
  H.stop = function(){ clearTimeout(H.tm); H.on = false; };
  H.reset = function(){ clearTimeout(H.tm); H.on = false; H.done = false; };
  H.progress = function(){ return H.on && !H.done ? clamp((now() - H.t) / ms, 0, 1) : 0; };
  return H;
};
/* 畫倒數圈(畫面座標系已經是畫布座標;r 是畫布單位) */
K.drawHold = function(ctx, x, y, pr, r){ if(pr < 0.2) return; ctx.save(); ctx.lineWidth = r * 0.28; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ff7a59'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pr - 0.2) / 0.8); ctx.stroke(); ctx.restore(); };

/* ══ 4 剪刀:用套索圈起來的範圍從圖層剪下來,變成可以拖曳/變形的「浮動圖片」 ══ */
K.pathOf = function(ctx, pts){ var i; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for(i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); };
function opaqueBox(c, x0, y0, w, h){ var d, i, j, o, mx0 = w, my0 = h, mx1 = -1, my1 = -1; if(w < 1 || h < 1) return null;
  try{ d = c.getContext('2d').getImageData(x0, y0, w, h).data; }catch(e){ return null; }
  for(j = 0; j < h; j++){ for(i = 0; i < w; i++){ o = (j * w + i) * 4 + 3; if(d[o] > 6){ if(i < mx0) mx0 = i; if(i > mx1) mx1 = i; if(j < my0) my0 = j; if(j > my1) my1 = j; } } }
  return mx1 < 0 ? null : { x: x0 + mx0, y: y0 + my0, w: mx1 - mx0 + 1, h: my1 - my0 + 1 }; }
K.lassoCut = function(layer, pts){
  if(!pts || pts.length < 3) return null;
  var W = layer.width, H = layer.height, i, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, bx, by, bw, bh, tmp, tx, ob, pc, lx, orig;
  for(i = 0; i < pts.length; i++){ if(pts[i].x < x0) x0 = pts[i].x; if(pts[i].y < y0) y0 = pts[i].y; if(pts[i].x > x1) x1 = pts[i].x; if(pts[i].y > y1) y1 = pts[i].y; }
  bx = clamp(Math.floor(x0) - 1, 0, W); by = clamp(Math.floor(y0) - 1, 0, H); bw = clamp(Math.ceil(x1) + 1, 0, W) - bx; bh = clamp(Math.ceil(y1) + 1, 0, H) - by;
  if(bw < 2 || bh < 2) return null;
  tmp = document.createElement('canvas'); tmp.width = bw; tmp.height = bh; tx = tmp.getContext('2d');
  tx.save(); tx.translate(-bx, -by); K.pathOf(tx, pts); tx.clip(); tx.drawImage(layer, 0, 0); tx.restore();
  ob = opaqueBox(tmp, 0, 0, bw, bh); if(!ob) return null;
  pc = document.createElement('canvas'); pc.width = ob.w; pc.height = ob.h; pc.getContext('2d').drawImage(tmp, ob.x, ob.y, ob.w, ob.h, 0, 0, ob.w, ob.h);
  orig = document.createElement('canvas'); orig.width = bw; orig.height = bh; orig.getContext('2d').drawImage(layer, bx, by, bw, bh, 0, 0, bw, bh);
  lx = layer.getContext('2d'); lx.save(); lx.globalCompositeOperation = 'destination-out'; K.pathOf(lx, pts); lx.fill(); lx.restore();
  return { F: K.floatMk(pc, bx + ob.x, by + ob.y), orig: { c: orig, x: bx, y: by } };
};
/* ══ 5 變形:把整個圖層(畫到的範圍)拿起來 ══ */
K.liftLayer = function(layer){
  var W = layer.width, H = layer.height, ob = opaqueBox(layer, 0, 0, W, H), pc, orig, lx;
  if(!ob) return null;
  pc = document.createElement('canvas'); pc.width = ob.w; pc.height = ob.h; pc.getContext('2d').drawImage(layer, ob.x, ob.y, ob.w, ob.h, 0, 0, ob.w, ob.h);
  orig = document.createElement('canvas'); orig.width = ob.w; orig.height = ob.h; orig.getContext('2d').drawImage(pc, 0, 0);
  lx = layer.getContext('2d'); lx.clearRect(ob.x, ob.y, ob.w, ob.h);
  return { F: K.floatMk(pc, ob.x, ob.y), orig: { c: orig, x: ob.x, y: ob.y } };
};
/* 浮動圖片 F:c=圖、w/h、中心 tx/ty、sx/sy(負的 = 翻面)、rot(弧度);q = 扭曲後的四個角 [左上,右上,右下,左下](null = 沒扭曲) */
K.floatMk = function(c, x, y){ return { c: c, w: c.width, h: c.height, tx: x + c.width / 2, ty: y + c.height / 2, sx: 1, sy: 1, rot: 0, q: null }; };
K.floatCorners = function(F){ if(F.q) return F.q; var cs = Math.cos(F.rot), sn = Math.sin(F.rot), hw = F.w / 2 * F.sx, hh = F.h / 2 * F.sy, a = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], o = [], i;
  for(i = 0; i < 4; i++) o.push({ x: F.tx + a[i][0] * cs - a[i][1] * sn, y: F.ty + a[i][0] * sn + a[i][1] * cs }); return o; };
K.floatBox = function(F){ var q = K.floatCorners(F), i, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for(i = 0; i < 4; i++){ x0 = Math.min(x0, q[i].x); y0 = Math.min(y0, q[i].y); x1 = Math.max(x1, q[i].x); y1 = Math.max(y1, q[i].y); } return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
function mid2(a, b){ return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
function rotHandle(F, hs){ var q = K.floatCorners(F), t = mid2(q[0], q[1]), c = mid2(mid2(q[0], q[2]), mid2(q[1], q[3])), dx = t.x - c.x, dy = t.y - c.y, l = Math.sqrt(dx * dx + dy * dy) || 1; return { x: t.x + dx / l * hs * 2.6, y: t.y + dy / l * hs * 2.6, bx: t.x, by: t.y }; }
function inQuad(p, q){ var i, s = 0, a, b, cr, pos = 0, neg = 0; for(i = 0; i < 4; i++){ a = q[i]; b = q[(i + 1) % 4]; cr = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); if(cr > 0) pos++; else if(cr < 0) neg++; } return !(pos && neg); }
/* 點到哪個把手:'c0'~'c3' 四角、'e0'~'e3' 四邊中點(上右下左)、'rot' 旋轉、'in' 裡面;hs = 把手半徑(畫布單位) */
K.floatHit = function(F, p, hs, mode){
  var q = K.floatCorners(F), i, r = rotHandle(F, hs), e;
  if(mode === 'move') return 'in';   /* ★ v1.2.5 ✋ 移動:按哪裡拖都是搬位置(不會不小心縮放/旋轉) */
  if(dist(p, r) < hs * 1.4 && mode !== 'dist') return 'rot';
  for(i = 0; i < 4; i++){ if(dist(p, q[i]) < hs * 1.5) return 'c' + i; }
  if(mode === 'free'){ for(i = 0; i < 4; i++){ e = mid2(q[i], q[(i + 1) % 4]); if(dist(p, e) < hs * 1.3) return 'e' + i; } }
  if(inQuad(p, q)) return 'in';
  return null;
};
K.floatDragStart = function(F, kind, p){ return { k: kind, p0: { x: p.x, y: p.y }, F0: { tx: F.tx, ty: F.ty, sx: F.sx, sy: F.sy, rot: F.rot, q: F.q ? F.q.map(function(o){ return { x: o.x, y: o.y }; }) : null }, Q0: K.floatCorners(F).map(function(o){ return { x: o.x, y: o.y }; }) }; };
K.floatDrag = function(F, st, p, mode){
  var F0 = st.F0, dx = p.x - st.p0.x, dy = p.y - st.p0.y, i, k = st.k, ci, O, cs, sn, du, dv, du0, dv0, f, c0, a0, a1, Q;
  if(k === 'in'){ if(F0.q){ F.q = F0.q.map(function(o){ return { x: o.x + dx, y: o.y + dy }; }); } else { F.tx = F0.tx + dx; F.ty = F0.ty + dy; } return; }
  if(k === 'rot'){ c0 = F0.q ? centroid(F0.q) : { x: F0.tx, y: F0.ty }; a0 = Math.atan2(st.p0.y - c0.y, st.p0.x - c0.x); a1 = Math.atan2(p.y - c0.y, p.x - c0.x); f = a1 - a0;
    var deg = (F0.rot + f) * 180 / Math.PI, sd = Math.round(deg / 45) * 45; if(!F0.q && Math.abs(deg - sd) < 4) f = sd * Math.PI / 180 - F0.rot;   /* 接近 0/45/90 度自動吸過去 */
    if(F0.q){ cs = Math.cos(f); sn = Math.sin(f); F.q = F0.q.map(function(o){ var x = o.x - c0.x, y = o.y - c0.y; return { x: c0.x + x * cs - y * sn, y: c0.y + x * sn + y * cs }; }); } else F.rot = F0.rot + f; return; }
  if(mode === 'dist' && k.charAt(0) === 'c'){ ci = +k.charAt(1); F.q = st.Q0.map(function(o){ return { x: o.x, y: o.y }; }); F.q[ci] = { x: st.Q0[ci].x + dx, y: st.Q0[ci].y + dy }; return; }
  /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)扭曲過再切回等比/自由,原本拉角直接 return 沒反應 ⇒
     已經扭曲過(F.q)時:拉角 = 扭曲(只動那一角);拉邊中點 = 那條邊的兩個角一起平移 */
  if(F0.q){ Q = st.Q0;
    if(k.charAt(0) === 'c'){ ci = +k.charAt(1); F.q = Q.map(function(o){ return { x: o.x, y: o.y }; }); F.q[ci] = { x: Q[ci].x + dx, y: Q[ci].y + dy }; }
    else if(k.charAt(0) === 'e'){ ci = +k.charAt(1); F.q = Q.map(function(o){ return { x: o.x, y: o.y }; }); F.q[ci] = { x: Q[ci].x + dx, y: Q[ci].y + dy }; F.q[(ci + 1) % 4] = { x: Q[(ci + 1) % 4].x + dx, y: Q[(ci + 1) % 4].y + dy }; }
    return; }
  cs = Math.cos(F0.rot); sn = Math.sin(F0.rot); Q = st.Q0;
  if(k.charAt(0) === 'c'){ ci = +k.charAt(1); O = Q[(ci + 2) % 4];
    du0 = (Q[ci].x - O.x) * cs + (Q[ci].y - O.y) * sn; dv0 = -(Q[ci].x - O.x) * sn + (Q[ci].y - O.y) * cs;
    du = (p.x - O.x) * cs + (p.y - O.y) * sn; dv = -(p.x - O.x) * sn + (p.y - O.y) * cs;
    if(mode === 'free'){ f = du / (du0 || 1); var g = dv / (dv0 || 1); if(Math.abs(f) < 0.03) f = f < 0 ? -0.03 : 0.03; if(Math.abs(g) < 0.03) g = g < 0 ? -0.03 : 0.03; F.sx = F0.sx * f; F.sy = F0.sy * g; }
    else { f = (du * du0 + dv * dv0) / ((du0 * du0 + dv0 * dv0) || 1); if(f < 0.03) f = 0.03; F.sx = F0.sx * f; F.sy = F0.sy * f; du = du0 * f; dv = dv0 * f; }
    if(mode === 'free'){ du = du0 * (F.sx / F0.sx); dv = dv0 * (F.sy / F0.sy); }
    F.tx = O.x + (du * cs - dv * sn) / 2; F.ty = O.y + (du * sn + dv * cs) / 2; return; }
  if(k.charAt(0) === 'e'){ ci = +k.charAt(1); var a = Q[ci], b = Q[(ci + 1) % 4], m = mid2(a, b), oa = Q[(ci + 2) % 4], ob = Q[(ci + 3) % 4], om = mid2(oa, ob), ax = m.x - om.x, ay = m.y - om.y, al = Math.sqrt(ax * ax + ay * ay) || 1, pr = ((p.x - om.x) * ax + (p.y - om.y) * ay) / al;
    f = pr / al; if(Math.abs(f) < 0.03) f = f < 0 ? -0.03 : 0.03;
    if(ci % 2 === 0) F.sy = F0.sy * f; else F.sx = F0.sx * f;
    F.tx = om.x + ax / al * pr / 2; F.ty = om.y + ay / al * pr / 2; }
};
K.floatFlip = function(F, axis){ var q;
  if(F.q){ q = F.q; F.q = axis === 'h' ? [q[1], q[0], q[3], q[2]] : [q[3], q[2], q[1], q[0]]; return; }
  if(axis === 'h') F.sx = -F.sx; else F.sy = -F.sy; };
K.floatRot90 = function(F){ if(F.q){ var c = centroid(F.q); F.q = F.q.map(function(o){ return { x: c.x - (o.y - c.y), y: c.y + (o.x - c.x) }; }); return; } F.rot += Math.PI / 2; };
/* 三角形 s → d 的仿射對應,畫一塊(稍微外擴半個像素避免接縫) */
function triDraw(ctx, img, s0, s1, s2, d0, d1, d2, kk){
  var den = s0.x * (s1.y - s2.y) + s1.x * (s2.y - s0.y) + s2.x * (s0.y - s1.y), a, b, c, d, e, f, cx, cy, k = kk || 1.02;   /* ★ v1.3.0 kk = 外擴倍數(精確算法退回時給 1 = 不重疊) */
  if(Math.abs(den) < 1e-6) return;
  a = (d0.x * (s1.y - s2.y) + d1.x * (s2.y - s0.y) + d2.x * (s0.y - s1.y)) / den;
  b = (d0.y * (s1.y - s2.y) + d1.y * (s2.y - s0.y) + d2.y * (s0.y - s1.y)) / den;
  c = (d0.x * (s2.x - s1.x) + d1.x * (s0.x - s2.x) + d2.x * (s1.x - s0.x)) / den;
  d = (d0.y * (s2.x - s1.x) + d1.y * (s0.x - s2.x) + d2.y * (s1.x - s0.x)) / den;
  e = (d0.x * (s1.x * s2.y - s2.x * s1.y) + d1.x * (s2.x * s0.y - s0.x * s2.y) + d2.x * (s0.x * s1.y - s1.x * s0.y)) / den;
  f = (d0.y * (s1.x * s2.y - s2.x * s1.y) + d1.y * (s2.x * s0.y - s0.x * s2.y) + d2.y * (s0.x * s1.y - s1.x * s0.y)) / den;
  cx = (d0.x + d1.x + d2.x) / 3; cy = (d0.y + d1.y + d2.y) / 3;
  ctx.save(); ctx.beginPath();
  ctx.moveTo(cx + (d0.x - cx) * k, cy + (d0.y - cy) * k); ctx.lineTo(cx + (d1.x - cx) * k, cy + (d1.y - cy) * k); ctx.lineTo(cx + (d2.x - cx) * k, cy + (d2.y - cy) * k); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, d, e, f); ctx.drawImage(img, 0, 0); ctx.restore(); }
function bil(q, u, v){ var tx = q[0].x + (q[1].x - q[0].x) * u, ty = q[0].y + (q[1].y - q[0].y) * u, bx = q[3].x + (q[2].x - q[3].x) * u, by = q[3].y + (q[2].y - q[3].y) * u; return { x: tx + (bx - tx) * v, y: ty + (by - ty) * v }; }
/* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)扭曲「✅ 確認」改用精確算法(修:確定後出現格狀細線)
   根因:三角形剪裁區外擴 1.02 倍,相鄰三角形重疊處被畫兩次 ⇒ 半透明的地方多一條較深的格線。
   做法:逐像素「反向雙線性」— 每個目標像素反推它在原圖的 (u,v),再對原圖做雙線性取樣(預乘 alpha,邊緣自然反鋸齒),
   每個像素只寫一次 ⇒ 沒有重疊、沒有縫。先畫到外框大小的暫存畫布,再 drawImage 回去(globalAlpha/阿爾法鎖定等合成設定照常有效)。
   拖曳中的預覽(fine=false)維持原本的快速三角形網格。呼叫點:minigame_art.js 變形確認(PK.floatDraw(tgt…, F, true))、minigame_designer.js(PK.floatDraw(tc…, f.F, true))。
   原圖讀不到像素(跨網域)或範圍太大(> 1600 萬像素)⇒ 退回不外擴的網格畫法。 */
function cr2(ax, ay, bx, by){ return ax * by - ay * bx; }
function warpExact(ctx, F){
  var q = F.q, w = F.w, h = F.h, sd, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i, bw, bh, cw = 0, ch = 0, tf = null, out, ox, od, ex, ey, fx, fy, gx, gy, k2, px, py, hx, hy, k0, k1, u, v, disc, sq, v1, v2, den, sx, sy, ix, iy, tx, ty, a00, a10, a01, a11, o, j, R, G, B, A, wgt, pp, okp;
  for(i = 0; i < 4; i++){ x0 = Math.min(x0, q[i].x); y0 = Math.min(y0, q[i].y); x1 = Math.max(x1, q[i].x); y1 = Math.max(y1, q[i].y); }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
  try{ tf = ctx.getTransform ? ctx.getTransform() : null; }catch(_t){ tf = null; }
  if(tf && tf.a === 1 && tf.b === 0 && tf.c === 0 && tf.d === 1 && ctx.canvas){   /* 畫布座標 = 像素座標 ⇒ 只算畫布裡看得到的部分 */
    cw = ctx.canvas.width; ch = ctx.canvas.height; x0 = Math.max(x0, -Math.round(tf.e)); y0 = Math.max(y0, -Math.round(tf.f)); x1 = Math.min(x1, cw - Math.round(tf.e)); y1 = Math.min(y1, ch - Math.round(tf.f)); }
  bw = x1 - x0; bh = y1 - y0; if(bw < 1 || bh < 1) return true;
  if(bw * bh > 16000000) return false;
  try{ sd = F.c.getContext('2d').getImageData(0, 0, w, h).data; }catch(_s){ return false; }
  out = document.createElement('canvas'); out.width = bw; out.height = bh; ox = out.getContext('2d'); od = ox.createImageData(bw, bh); var odd = od.data;
  ex = q[1].x - q[0].x; ey = q[1].y - q[0].y; fx = q[3].x - q[0].x; fy = q[3].y - q[0].y; gx = q[0].x - q[1].x + q[2].x - q[3].x; gy = q[0].y - q[1].y + q[2].y - q[3].y;
  k2 = cr2(gx, gy, fx, fy);
  function tex(X, Y){ return (X < 0 || Y < 0 || X >= w || Y >= h) ? 0 : 1; }
  for(j = 0; j < bh; j++){ py = y0 + j + 0.5;
    for(i = 0; i < bw; i++){ px = x0 + i + 0.5; hx = px - q[0].x; hy = py - q[0].y;
      k1 = cr2(ex, ey, fx, fy) + cr2(hx, hy, gx, gy); k0 = cr2(hx, hy, ex, ey); okp = false;
      /* p = q0 + u·e + v·f + u·v·g ⇒ v 的二次式 k2·v² + k1·v + k0 = 0 */
      if(Math.abs(k2) < 1e-7){ if(Math.abs(k1) < 1e-9) continue; v = -k0 / k1; den = ex + gx * v; u = Math.abs(den) > 1e-7 ? (hx - fx * v) / den : (hy - fy * v) / (ey + gy * v || 1e-7); okp = true; }
      else { disc = k1 * k1 - 4 * k0 * k2; if(disc < 0) continue; sq = Math.sqrt(disc);
        for(pp = 0; pp < 2 && !okp; pp++){ v = pp === 0 ? (-k1 - sq) / (2 * k2) : (-k1 + sq) / (2 * k2);
          den = ex + gx * v; u = Math.abs(den) > Math.abs(ey + gy * v) ? (hx - fx * v) / den : (hy - fy * v) / ((ey + gy * v) || 1e-7);
          if(u > -0.02 && u < 1.02 && v > -0.02 && v < 1.02) okp = true; } }
      if(!okp) continue;
      sx = u * w - 0.5; sy = v * h - 0.5;
      if(sx < -1 || sy < -1 || sx > w || sy > h) continue;
      ix = Math.floor(sx); iy = Math.floor(sy); tx = sx - ix; ty = sy - iy;
      R = 0; G = 0; B = 0; A = 0;
      /* 四個鄰點雙線性(預乘 alpha;原圖外面當透明 ⇒ 邊緣自然淡出) */
      for(pp = 0; pp < 4; pp++){ var X = ix + (pp & 1), Y = iy + (pp >> 1); if(!tex(X, Y)) continue;
        wgt = ((pp & 1) ? tx : 1 - tx) * ((pp >> 1) ? ty : 1 - ty); if(wgt <= 0) continue; o = (Y * w + X) * 4; a00 = sd[o + 3] * wgt;
        R += sd[o] * a00; G += sd[o + 1] * a00; B += sd[o + 2] * a00; A += a00; }
      if(A < 0.5) continue;
      o = (j * bw + i) * 4; odd[o] = R / A; odd[o + 1] = G / A; odd[o + 2] = B / A; odd[o + 3] = A; } }
  ox.putImageData(od, 0, 0); ctx.drawImage(out, x0, y0); return true;
}
/* 把浮動圖片畫到 ctx(ctx 目前的座標系 = 畫布座標);fine = 交出去時(✅ 確認)用精確算法 */
K.floatDraw = function(ctx, F, fine, alpha){
  ctx.save(); if(alpha != null) ctx.globalAlpha = alpha;
  if(!F.q){ ctx.translate(F.tx, F.ty); ctx.rotate(F.rot); ctx.scale(F.sx, F.sy); ctx.drawImage(F.c, -F.w / 2, -F.h / 2); ctx.restore(); return; }
  var q = F.q, n = fine ? 14 : 7, i, j, u0, u1, v0, v1, A, B, C, D, w = F.w, h = F.h;
  /* 剛好是平行四邊形 ⇒ 一次畫完(沒有接縫) */
  if(Math.abs(q[0].x + q[2].x - q[1].x - q[3].x) < 0.5 && Math.abs(q[0].y + q[2].y - q[1].y - q[3].y) < 0.5){
    ctx.transform((q[1].x - q[0].x) / w, (q[1].y - q[0].y) / w, (q[3].x - q[0].x) / h, (q[3].y - q[0].y) / h, q[0].x, q[0].y); ctx.drawImage(F.c, 0, 0); ctx.restore(); return; }
  if(fine){ var okW = false; try{ okW = warpExact(ctx, F); }catch(_w){ okW = false; } if(okW){ ctx.restore(); return; } }   /* ★ v1.3.0 確認 = 精確算法 */
  for(j = 0; j < n; j++){ v0 = j / n; v1 = (j + 1) / n;
    for(i = 0; i < n; i++){ u0 = i / n; u1 = (i + 1) / n; A = bil(q, u0, v0); B = bil(q, u1, v0); C = bil(q, u1, v1); D = bil(q, u0, v1);
      triDraw(ctx, F.c, { x: u0 * w, y: v0 * h }, { x: u1 * w, y: v0 * h }, { x: u1 * w, y: v1 * h }, A, B, C, fine ? 1 : 0);
      triDraw(ctx, F.c, { x: u0 * w, y: v0 * h }, { x: u1 * w, y: v1 * h }, { x: u0 * w, y: v1 * h }, A, C, D, fine ? 1 : 0); } }
  ctx.restore();
};
/* 把手(hs = 半徑,畫布單位) */
K.floatHandles = function(ctx, F, hs, mode, hot){
  var q = K.floatCorners(F), i, r = rotHandle(F, hs), e, lw = hs * 0.22;
  ctx.save(); ctx.lineWidth = lw; ctx.strokeStyle = '#2f7de1'; if(ctx.setLineDash) ctx.setLineDash([hs * 0.7, hs * 0.5]);
  ctx.beginPath(); ctx.moveTo(q[0].x, q[0].y); for(i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y); ctx.closePath(); ctx.stroke();
  if(ctx.setLineDash) ctx.setLineDash([]);
  if(mode === 'move'){ ctx.restore(); return; }   /* ★ v1.2.5 移動模式只畫虛線框 */
  if(mode !== 'dist'){ ctx.beginPath(); ctx.moveTo(r.bx, r.by); ctx.lineTo(r.x, r.y); ctx.stroke(); ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(r.x, r.y, hs * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b2335'; ctx.font = 'bold ' + (hs * 1.1) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⟳', r.x, r.y + hs * 0.05); }
  for(i = 0; i < 4; i++){ ctx.fillStyle = hot === 'c' + i ? '#ff7a59' : (mode === 'dist' ? '#a36bff' : '#fff'); ctx.beginPath(); ctx.arc(q[i].x, q[i].y, hs * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  if(mode === 'free'){ for(i = 0; i < 4; i++){ e = mid2(q[i], q[(i + 1) % 4]); ctx.fillStyle = hot === 'e' + i ? '#ff7a59' : '#e9f2ff'; ctx.fillRect(e.x - hs * 0.55, e.y - hs * 0.55, hs * 1.1, hs * 1.1); ctx.strokeRect(e.x - hs * 0.55, e.y - hs * 0.55, hs * 1.1, hs * 1.1); } }
  ctx.restore();
};
/* 套索路徑(畫的過程中) */
K.lassoDraw = function(ctx, pts, s){ if(!pts || pts.length < 2) return; var i; ctx.save(); ctx.lineWidth = 2.2 / s; ctx.strokeStyle = '#000'; if(ctx.setLineDash) ctx.setLineDash([7 / s, 5 / s]);
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for(i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineDashOffset = 6 / s; ctx.stroke(); if(pts.length > 2){ ctx.globalAlpha = 0.12; ctx.fillStyle = '#2f7de1'; ctx.closePath(); ctx.fill(); } ctx.restore(); };

/* ══ 3 色彩選擇器:外圍環 = 色相、裡面三角形 = 明度+彩度(白/黑/純色三個角)══
   K.wheel(parent, { size, hex, onChange(hex, final), gray:false })
   回傳 { set(hex), get(), el, destroy() };正在拖的時候外面 set 不會打斷手指 */
/* ══ ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)最近 10 色 ══
   K.recent.list() → ['#rrggbb', …](新的在前)  K.recent.push(hex) 記一筆(重複的移到最前)  K.recent.clear()
   K.recent.bar(parent, onPick(hex)) → { el, paint(), destroy() } 一排小圓點(沒有紀錄時不佔位置);任何一處 push 後所有 bar 自動更新
   存在 localStorage 'mgpk_recent'(創藝工坊與美術設計師共用)。K.wheel、K.wheelPop 已經內建,其他地方要記錄就呼叫 push。 */
K.recent = (function(){
  var KEY = 'mgpk_recent', MAX = 10, bars = [], R = {};
  function norm(h){ h = String(h || '').toLowerCase(); if(/^#[0-9a-f]{3}$/.test(h)) h = '#' + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2) + h.charAt(3) + h.charAt(3); return /^#[0-9a-f]{6}$/.test(h) ? h : null; }
  R.list = function(){ var a; try{ a = JSON.parse(localStorage.getItem(KEY) || '[]'); }catch(e){ a = []; } if(!(a instanceof Array)) a = []; return a.filter(function(x){ return !!norm(x); }).slice(0, MAX); };
  R.push = function(hex){ var h = norm(hex), a, i; if(!h) return; a = R.list(); for(i = a.length - 1; i >= 0; i--){ if(a[i] === h) a.splice(i, 1); } a.unshift(h); a = a.slice(0, MAX);
    try{ localStorage.setItem(KEY, JSON.stringify(a)); }catch(e){} for(i = 0; i < bars.length; i++) bars[i].paint(); };
  R.clear = function(){ var i; try{ localStorage.removeItem(KEY); }catch(e){} for(i = 0; i < bars.length; i++) bars[i].paint(); };
  R.bar = function(parent, onPick){ var el = document.createElement('div'), B = { el: el };
    el.style.cssText = 'display:flex;align-items:center;gap:.5vmin;flex-wrap:wrap;justify-content:center;margin-top:.4vmin;font:900 clamp(10px,1.5vmin,14px) sans-serif;color:#6b6178';
    B.paint = function(){ var a = R.list(), h = '', i; if(a.length){ h = '<span title="最近用過的顏色">🕘</span>'; for(i = 0; i < a.length; i++) h += '<span data-rc="' + a[i] + '" title="' + a[i] + '" style="width:2.8vmin;height:2.8vmin;min-width:16px;min-height:16px;border-radius:50%;border:.25vmin solid #3a2f45;display:inline-block;cursor:pointer;background:' + a[i] + '"></span>'; }
      if(el.innerHTML !== h) el.innerHTML = h; el.style.display = a.length ? 'flex' : 'none'; };
    el.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    el.onclick = function(e){ var t = e.target; while(t && t !== el && !(t.getAttribute && t.getAttribute('data-rc'))) t = t.parentNode; if(!t || t === el) return; e.stopPropagation(); if(onPick) onPick(t.getAttribute('data-rc')); };
    B.destroy = function(){ var i = bars.indexOf(B); if(i >= 0) bars.splice(i, 1); if(el.parentNode) el.parentNode.removeChild(el); };
    if(parent) parent.appendChild(el); bars.push(B); B.paint(); return B; };
  return R;
})();
K.wheel = function(parent, o){
  o = o || {};
  var W = { h: 0, s: 1, v: 1, drag: null, dead: false }, cv = document.createElement('canvas'), x, N, dpr = Math.min(2, window.devicePixelRatio || 1), ring = null, R0, R1, RT, cx, cy;
  cv.style.cssText = 'display:block;width:100%;aspect-ratio:1/1;touch-action:none;cursor:crosshair;max-width:' + (o.max || 260) + 'px;margin:0 auto';
  parent.appendChild(cv); W.el = cv;
  /* ★ v1.1.0(Procreate「色彩和諧」)— 選色器下面一列:模式鈕(點一下換:互補→相近→三等分→分割互補→關)+配色色票(點一下直接用)
     色相環上同時標出配色的位置;模式記在這台(mgpk_harm)。o.harm === false 不顯示 */
  var HM = [['off', '🎡 配色'], ['comp', '互補'], ['ana', '相近'], ['tri', '三等分'], ['split', '分割互補']], hrow = null;
  try{ W.hm = localStorage.getItem('mgpk_harm') || 'off'; }catch(_h){ W.hm = 'off'; }
  function harmH(){ var h = W.hm, a = W.h; return h === 'comp' ? [a + 180] : h === 'ana' ? [a - 30, a + 30] : h === 'tri' ? [a + 120, a + 240] : h === 'split' ? [a + 150, a + 210] : []; }
  if(o.harm !== false){ hrow = document.createElement('div'); hrow.style.cssText = 'display:flex;align-items:center;gap:.5vmin;flex-wrap:wrap;justify-content:center;margin-top:.4vmin;font:900 clamp(10px,1.6vmin,15px) sans-serif;color:#2b2335';
    parent.appendChild(hrow);
    hrow.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    hrow.onclick = function(e){ var t = e.target, i, hh; e.stopPropagation(); while(t && t !== hrow && !(t.getAttribute && (t.getAttribute('data-hm') || t.getAttribute('data-hh')))) t = t.parentNode; if(!t || t === hrow) return;
      if(t.getAttribute('data-hm')){ for(i = 0; i < HM.length; i++){ if(HM[i][0] === W.hm){ W.hm = HM[(i + 1) % HM.length][0]; break; } } try{ localStorage.setItem('mgpk_harm', W.hm); }catch(_s){} paint(); return; }
      hh = +t.getAttribute('data-hh'); W.h = ((hh % 360) + 360) % 360; if(W.s < 0.05) W.s = 0.8; if(W.v < 0.05) W.v = 0.8; paint(); emit(true); }; }
  /* ★ v1.3.0 最近 10 色(Procreate「歷史」):選色器下面一排小圓點,點一下直接用;o.recent === false 不顯示;資料在 localStorage mgpk_recent(兩個編輯器共用) */
  var rrow = null;
  if(o.recent !== false){ rrow = K.recent.bar(parent, function(hx){ W.set(hx); emit(true); }); }
  function harmPaint(){ if(!hrow) return; var hs = harmH(), h = '', i, nm = '🎡 配色'; for(i = 0; i < HM.length; i++){ if(HM[i][0] === W.hm) nm = HM[i][1]; }
    h = '<button data-hm="1" title="色彩和諧:點一下換模式" style="font:inherit;padding:.25vmin .8vmin;border-radius:1vmin;border:.25vmin solid #3a2f45;background:' + (W.hm === 'off' ? '#fff' : '#ffd93b') + ';cursor:pointer">' + (W.hm === 'off' ? nm : '🎡 ' + nm) + '</button>';
    for(i = 0; i < hs.length; i++){ var c2 = K.hsv2hex(hs[i], Math.max(W.s, 0.15), Math.max(W.v, 0.2)); h += '<span data-hh="' + Math.round(((hs[i] % 360) + 360) % 360) + '" data-sw="' + c2 + '" title="點一下用這個顏色" style="width:3.2vmin;height:3.2vmin;border-radius:50%;border:.3vmin solid #3a2f45;display:inline-block;cursor:pointer;background:' + c2 + '"></span>'; }
    if(hrow.innerHTML !== h) hrow.innerHTML = h; }
  function size(){ var w = cv.clientWidth || o.size || 180; N = Math.max(80, Math.round(w * dpr)); if(cv.width !== N){ cv.width = N; cv.height = N; ring = null; } cx = N / 2; cy = N / 2; R1 = N / 2 - 1; R0 = R1 * 0.80; RT = R0 * 0.93; x = cv.getContext('2d'); }
  function mkRing(){ var c = document.createElement('canvas'), rx, id, d, i, j, dx, dy, r, h, col, q; c.width = N; c.height = N; rx = c.getContext('2d'); id = rx.createImageData(N, N); d = id.data;
    for(j = 0; j < N; j++){ for(i = 0; i < N; i++){ dx = i + 0.5 - cx; dy = j + 0.5 - cy; r = Math.sqrt(dx * dx + dy * dy); if(r < R0 - 1 || r > R1 + 1) continue;
      h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360; col = K.hex2rgb(K.hsv2hex(h, 1, 1)); q = (j * N + i) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2];
      d[q + 3] = Math.round(255 * clamp(Math.min(r - R0 + 1, R1 + 1 - r), 0, 1)); } }
    rx.putImageData(id, 0, 0); ring = c; }
  function verts(){ var a = W.h * Math.PI / 180; return [{ x: cx + Math.cos(a) * RT, y: cy + Math.sin(a) * RT }, { x: cx + Math.cos(a + 2.0944) * RT, y: cy + Math.sin(a + 2.0944) * RT }, { x: cx + Math.cos(a + 4.18879) * RT, y: cy + Math.sin(a + 4.18879) * RT }]; }   /* 純色、白、黑 */
  function bary(p, V){ var a = V[0], b = V[1], c = V[2], den = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y), l1 = ((b.y - c.y) * (p.x - c.x) + (c.x - b.x) * (p.y - c.y)) / den, l2 = ((c.y - a.y) * (p.x - c.x) + (a.x - c.x) * (p.y - c.y)) / den; return [l1, l2, 1 - l1 - l2]; }
  /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)三角形只跟色相、尺寸有關 ⇒ 快取起來,在三角形裡拖(只改明度彩度)不再每次重算整塊像素 */
  var triC = null, triK = '';
  function triImg(){ var tk = N + '_' + W.h; if(triC && triK === tk) return triC; triK = tk; triC = triImg0(); return triC; }
  function triImg0(){ var V = verts(), mnx = Math.floor(Math.min(V[0].x, V[1].x, V[2].x)), mxx = Math.ceil(Math.max(V[0].x, V[1].x, V[2].x)), mny = Math.floor(Math.min(V[0].y, V[1].y, V[2].y)), mxy = Math.ceil(Math.max(V[0].y, V[1].y, V[2].y)),
      w = mxx - mnx + 1, h = mxy - mny + 1, id = x.createImageData(w, h), d = id.data, i, j, b, hc = K.hex2rgb(K.hsv2hex(W.h, 1, 1)), q, e, al;
    for(j = 0; j < h; j++){ for(i = 0; i < w; i++){ b = bary({ x: mnx + i + 0.5, y: mny + j + 0.5 }, V); e = Math.min(b[0], b[1], b[2]); if(e < -0.012) continue;
      al = clamp((e + 0.012) / 0.012, 0, 1); b[0] = Math.max(0, b[0]); b[1] = Math.max(0, b[1]); b[2] = Math.max(0, b[2]); var sm = b[0] + b[1] + b[2]; b[0] /= sm; b[1] /= sm;
      q = (j * w + i) * 4; d[q] = Math.round(hc[0] * b[0] + 255 * b[1]); d[q + 1] = Math.round(hc[1] * b[0] + 255 * b[1]); d[q + 2] = Math.round(hc[2] * b[0] + 255 * b[1]); d[q + 3] = Math.round(255 * al); } }
    var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(id, 0, 0); return { c: c, x: mnx, y: mny }; }
  function paint(){ if(W.dead) return; size(); if(!ring) mkRing(); x.clearRect(0, 0, N, N); x.drawImage(ring, 0, 0);
    var T = triImg(), V = verts(), a = W.h * Math.PI / 180, rm = (R0 + R1) / 2, px, py, lw = Math.max(2, N / 90);
    x.drawImage(T.c, T.x, T.y);
    x.lineWidth = lw; x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx + Math.cos(a) * rm, cy + Math.sin(a) * rm, (R1 - R0) * 0.52, 0, Math.PI * 2); x.stroke(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = lw * 0.5; x.stroke();
    px = V[0].x * W.v * W.s + V[1].x * W.v * (1 - W.s) + V[2].x * (1 - W.v); py = V[0].y * W.v * W.s + V[1].y * W.v * (1 - W.s) + V[2].y * (1 - W.v);
    x.lineWidth = lw; x.strokeStyle = W.v > 0.55 && W.s < 0.6 ? '#222' : '#fff'; x.beginPath(); x.arc(px, py, N / 30, 0, Math.PI * 2); x.stroke();
    var hs = harmH(), hi, ha; for(hi = 0; hi < hs.length; hi++){ ha = hs[hi] * Math.PI / 180; x.lineWidth = lw * 0.8; x.strokeStyle = '#fff'; x.fillStyle = K.hsv2hex(hs[hi], 1, 1); x.beginPath(); x.arc(cx + Math.cos(ha) * rm, cy + Math.sin(ha) * rm, (R1 - R0) * 0.34, 0, Math.PI * 2); x.fill(); x.stroke(); }
    harmPaint(); }
  function pos(e){ var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * N / (r.width || 1), y: (e.clientY - r.top) * N / (r.height || 1) }; }
  function svAt(p){ var V = verts(), b = bary(p, V), sm, v, s;
    b[0] = Math.max(0, b[0]); b[1] = Math.max(0, b[1]); b[2] = Math.max(0, b[2]); sm = b[0] + b[1] + b[2] || 1; b[0] /= sm; b[1] /= sm; b[2] /= sm;
    v = clamp(b[0] + b[1], 0, 1); s = v > 0.001 ? clamp(b[0] / v, 0, 1) : 0; W.s = s; W.v = v; }
  function emit(fin){ if(o.onChange) o.onChange(K.hsv2hex(W.h, W.s, W.v), !!fin); }
  function act(e, fin){ var p = pos(e); if(W.drag === 'h'){ W.h = (Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI + 360) % 360; if(W.s < 0.02 && W.v > 0.98){ W.s = 1; } } else svAt(p); paint(); emit(fin); }
  cv.addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); size(); var p = pos(e), r = Math.sqrt((p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy));
    W.drag = r >= R0 - N * 0.02 ? 'h' : 'sv'; try{ cv.setPointerCapture(e.pointerId); }catch(_){} act(e, false); });
  cv.addEventListener('pointermove', function(e){ if(!W.drag) return; e.preventDefault(); act(e, false); });
  function up(e){ if(!W.drag) return; act(e, true); W.drag = null; K.recent.push(W.get()); }   /* ★ v1.3.0 放開 = 選定 ⇒ 記進最近顏色 */
  /* ★ v1.3.0 被系統取消(pointercancel,例如多工手勢)時也要送出 final,不然外面停在「預覽中」的顏色 */
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function(){ if(!W.drag) return; W.drag = null; emit(true); K.recent.push(W.get()); });
  W.set = function(hex){ if(W.drag) return; var hv = K.hex2hsv(hex); if(hv.s > 0.01 && hv.v > 0.01) W.h = hv.h; W.s = hv.s; W.v = hv.v; paint(); };
  W.get = function(){ return K.hsv2hex(W.h, W.s, W.v); };
  W.paint = paint;
  W.destroy = function(){ W.dead = true; if(cv.parentNode) cv.parentNode.removeChild(cv); if(hrow && hrow.parentNode) hrow.parentNode.removeChild(hrow); if(rrow) rrow.destroy(); };
  W.set(o.hex || '#2e6fd8');
  setTimeout(paint, 0); setTimeout(paint, 120);
  return W;
};
/* 彈出式色彩選擇器(美術設計師的形狀填色/外框色等用):K.wheelPop(hex, cb(hex), title) */
K.wheelPop = function(hex, cb, title, anchor){
  var m = document.createElement('div'), box, w, cur = hex, sw;
  m.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(20,16,30,.45);display:flex;align-items:safe center;justify-content:center';
  m.innerHTML = '<div style="background:#fff9ef;color:#2b2335;border:.5vmin solid #3a2f45;border-radius:2vmin;padding:2vmin;width:min(46vmin,86vw);max-height:min(92dvh,92vh);overflow-y:auto;box-sizing:border-box;font:900 clamp(13px,2.2vmin,20px) sans-serif;text-align:center">'
    + '<div style="margin-bottom:1vmin">' + (title || '🎨 選顏色') + '</div><div class="pkw"></div><div style="display:flex;gap:1vmin;align-items:center;justify-content:center;margin-top:1vmin"><span class="pksw" style="width:5vmin;height:5vmin;border-radius:1vmin;border:.3vmin solid #3a2f45;display:inline-block"></span><span class="pkhx"></span></div>'
    + '<div style="display:flex;gap:1.4vmin;justify-content:center;margin-top:1.4vmin"><button class="pkno" style="font:inherit;padding:1vmin 2.4vmin;border-radius:1.4vmin;border:.35vmin solid #3a2f45;background:#fff">取消</button><button class="pkok" style="font:inherit;padding:1vmin 2.4vmin;border-radius:1.4vmin;border:.35vmin solid #3a2f45;background:#7be07b">✅ 用這個顏色</button></div></div>';
  document.body.appendChild(m);
  box = m.querySelector('.pkw'); sw = m.querySelector('.pksw');
  function show(){ sw.style.background = cur; m.querySelector('.pkhx').textContent = cur; }
  w = K.wheel(box, { hex: hex, onChange: function(h){ cur = h; show(); } }); show();
  function close(){ w.destroy(); if(m.parentNode) m.parentNode.removeChild(m); }
  m.querySelector('.pkno').onclick = function(e){ e.stopPropagation(); close(); };
  m.querySelector('.pkok').onclick = function(e){ e.stopPropagation(); close(); K.recent.push(cur); cb(cur); };
  /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)點外面關閉:原本 pointerdown 就關 ⇒ 接下來的 click 穿透到底下的按鈕(誤按)。
     改成按下與放開都在灰色背景上、在 click 時才關,並把這個 click 擋下來 */
  var bgDown = false;
  m.addEventListener('pointerdown', function(e){ bgDown = e.target === m; });
  m.addEventListener('click', function(e){ if(e.target === m && bgDown){ e.stopPropagation(); e.preventDefault(); close(); } bgDown = false; });
  return m;
};

/* ══ 1 拖顏色:按住色票拖到畫布上放開 = 油漆桶;拖到畫布上停住不放 0.5 秒 ⇒ 先預覽,左右滑動改臨界值,放開才定案 ══
   K.colorDrag({ root, colorOf(el)→hex 或 null, over(cx,cy)→true/false, preview(cx,cy,hex,tol), adjust(tol), drop(cx,cy,hex,tol,held), cancel(), tol()→目前臨界值 })
   短按(沒拖動)照舊是點選顏色(不攔 click);有拖動才把接下來那一下 click 吃掉 */
K.colorDrag = function(o){
  var D = null, ghost = null, lab = null, eat = false;
  function mkGhost(hex){ ghost = document.createElement('div'); ghost.style.cssText = 'position:fixed;z-index:99995;width:7vmin;height:7vmin;margin:-3.5vmin 0 0 -3.5vmin;border-radius:50%;border:.5vmin solid #fff;box-shadow:0 0 0 .3vmin #3a2f45,0 .8vmin 2vmin rgba(0,0,0,.4);pointer-events:none;background:' + hex;
    lab = document.createElement('div'); lab.style.cssText = 'position:fixed;z-index:99995;pointer-events:none;transform:translate(-50%,-190%);background:#2b2335;color:#fff;font:900 clamp(12px,2vmin,18px) sans-serif;padding:.4vmin 1.2vmin;border-radius:1vmin;white-space:nowrap';
    lab.textContent = '🪣 拖到要填色的地方'; document.body.appendChild(ghost); document.body.appendChild(lab); }
  function place(x, y){ if(!ghost) return; ghost.style.left = x + 'px'; ghost.style.top = y + 'px'; lab.style.left = x + 'px'; lab.style.top = y + 'px'; }
  function clean(){ if(ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); if(lab && lab.parentNode) lab.parentNode.removeChild(lab); ghost = lab = null; if(D) clearTimeout(D.ht); D = null; }
  function down(e){ var t = e.target, hex = null; while(t && t !== o.root && hex == null){ hex = o.colorOf(t); t = t.parentNode; }
    if(!hex) return; D = { id: e.pointerId, sx: e.clientX, sy: e.clientY, hex: hex, on: false, held: false, tol0: o.tol(), x: e.clientX, y: e.clientY }; }
  function move(e){ if(!D || e.pointerId !== D.id) return; D.x = e.clientX; D.y = e.clientY;
    if(!D.on){ if(Math.abs(e.clientX - D.sx) + Math.abs(e.clientY - D.sy) < 12) return; D.on = true; mkGhost(D.hex); }
    if(e.cancelable) e.preventDefault();
    place(e.clientX, e.clientY);
    var ov = o.over(e.clientX, e.clientY);
    if(D.held){ var tol = clamp(Math.round(D.tol0 + (e.clientX - D.hx) / 3), 0, 100); if(tol !== D.tol){ D.tol = tol; o.adjust(tol); } lab.textContent = '↔ 臨界值 ' + tol + '%(放開就填好)'; return; }
    lab.textContent = ov ? '🪣 放開就填色(停住不動可以先預覽)' : '🪣 拖到要填色的地方';
    clearTimeout(D.ht);
    if(ov){ var cx = e.clientX, cy = e.clientY; D.ht = setTimeout(function(){ if(!D || D.held || !o.over(D.x, D.y) || Math.abs(D.x - cx) + Math.abs(D.y - cy) > 10) return; D.held = true; D.hx = D.x; D.tol = D.tol0; if(o.preview(D.x, D.y, D.hex, D.tol) === false){ D.held = false; return; } lab.textContent = '↔ 左右滑動調臨界值 ' + D.tol + '%'; }, 500); } }
  function up(e){ if(!D || e.pointerId !== D.id) return; var d = D;
    if(d.on){ eat = true; setTimeout(function(){ eat = false; }, 80);
      if(d.held) o.drop(e.clientX, e.clientY, d.hex, d.tol, true); else if(o.over(e.clientX, e.clientY)) o.drop(e.clientX, e.clientY, d.hex, d.tol0, false); }
    clean(); }
  function cancel(e){ if(!D || e.pointerId !== D.id) return; if(D.held && o.cancel) o.cancel(); clean(); }
  o.root.addEventListener('pointerdown', down, true);
  window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
  function clk(e){ if(eat){ e.stopPropagation(); e.preventDefault(); eat = false; } }
  o.root.addEventListener('click', clk, true);
  /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)destroy 也移除 root 上的 pointerdown/click(原本留著 ⇒ 重開編輯器會疊好幾份) */
  return { destroy: function(){ clean(); o.root.removeEventListener('pointerdown', down, true); o.root.removeEventListener('click', clk, true); window.removeEventListener('pointermove', move, { passive: false }); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); } };
};

/* ══ 浮動小工具列(臨界值條、變形工具列)— 掛在畫布區上方 ══ */
var BTN = 'font:900 clamp(12px,2vmin,18px) sans-serif;padding:.5vmin 1.1vmin;border-radius:1.2vmin;border:.3vmin solid #3a2f45;background:#fff;color:#2b2335;cursor:pointer;white-space:nowrap;touch-action:manipulation';
function bar(parent){ var b = document.createElement('div'); b.style.cssText = 'position:absolute;left:50%;top:1vmin;transform:translateX(-50%);z-index:30;display:flex;flex-wrap:wrap;gap:.6vmin;align-items:center;justify-content:center;max-width:96%;background:rgba(255,249,239,.97);border:.4vmin solid #3a2f45;border-radius:1.6vmin;padding:.6vmin 1vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.3);font:900 clamp(12px,2vmin,18px) sans-serif;color:#2b2335';
  b.addEventListener('pointerdown', function(e){ e.stopPropagation(); }); parent.appendChild(b); return b; }
K.BTN = BTN; K.barMk = function(parent, bottom){ var b = bar(parent); if(bottom){ b.style.top = 'auto'; b.style.bottom = '1vmin'; } return b; };   /* ★ v1.4.5(2026-12-10・老師「設計師和自由創作功能雙向同步」)美術設計師的 ⬚ 選取列 / 🎛 調整列用同一種小工具列 */
/* 臨界值條:K.tolBar(parent, tol, onInput(tol), onDone()) */
K.tolBar = function(parent, tol, onInput, onDone){
  var b = bar(parent);
  b.innerHTML = '<span>🪣 臨界值</span><input type="range" min="0" max="100" value="' + tol + '" style="width:min(28vmin,40vw);touch-action:none"><span class="v" style="min-width:3.6em">' + tol + '%</span><span style="font-weight:700;opacity:.75;font-size:.85em">越大填越多</span><button style="' + BTN + ';background:#7be07b">✓ 好了</button>';
  var r = b.querySelector('input'), v = b.querySelector('.v'), T = { el: b };
  r.oninput = function(){ v.textContent = r.value + '%'; onInput(+r.value); };
  b.querySelector('button').onclick = function(e){ e.stopPropagation(); T.close(); };
  T.close = function(){ if(b.parentNode) b.parentNode.removeChild(b); if(onDone) onDone(); onDone = null; };
  T.set = function(t){ r.value = t; v.textContent = t + '%'; };
  return T;
};
/* 變形工具列:K.xformBar(parent, { mode, layers:[{i,n}], target, cut:true/false, onMode, onFlip, onRot, onTarget, onNew, onOk, onCancel }) */
K.xformBar = function(parent, o){
  var b = bar(parent), X = { el: b };
  function paint(){ var h = '<span>' + (o.cut ? '✂️ 剪下來了' : (o.mode === 'move' ? '✋ 移動' : '⤡ 變形')) + '</span>', i, M = [['move', '✋ 移動'], ['uni', '等比'], ['free', '自由'], ['dist', '扭曲']];
    for(i = 0; i < M.length; i++) h += '<button data-xm="' + M[i][0] + '" style="' + BTN + (o.mode === M[i][0] ? ';background:#ffd93b;box-shadow:0 0 0 .3vmin #ff7a59' : '') + '">' + M[i][1] + '</button>';
    h += '<button data-xa="fh" style="' + BTN + '" title="左右翻面">↔</button><button data-xa="fv" style="' + BTN + '" title="上下翻面">↕</button><button data-xa="r90" style="' + BTN + '" title="轉 90 度">⟳90°</button>';
    h += '<span style="margin-left:.6vmin">放到 📚</span>';
    for(i = 0; i < o.layers.length; i++) h += '<button data-xt="' + o.layers[i].i + '" style="' + BTN + (o.target === o.layers[i].i ? ';background:#9fd3ff;box-shadow:0 0 0 .3vmin #2f7de1' : '') + '">' + String(o.layers[i].n).replace(/</g, '&lt;') + '</button>';
    if(o.onNew) h += '<button data-xa="new" style="' + BTN + '">＋新圖層</button>';
    h += '<button data-xa="no" style="' + BTN + ';background:#ffd0d0">✖ 取消</button><button data-xa="ok" style="' + BTN + ';background:#7be07b">✅ 確認</button>';
    b.innerHTML = h; }
  b.onclick = function(e){ var t = e.target, k; while(t && t !== b && !(t.getAttribute && (t.getAttribute('data-xm') || t.getAttribute('data-xa') || t.getAttribute('data-xt') != null))) t = t.parentNode; if(!t || t === b) return; e.stopPropagation();
    if(t.getAttribute('data-xm')){ o.mode = t.getAttribute('data-xm'); paint(); if(o.onMode) o.onMode(o.mode); return; }
    if(t.getAttribute('data-xt') != null){ o.target = +t.getAttribute('data-xt'); paint(); if(o.onTarget) o.onTarget(o.target); return; }
    k = t.getAttribute('data-xa');
    if(k === 'fh' || k === 'fv'){ if(o.onFlip) o.onFlip(k === 'fh' ? 'h' : 'v'); } else if(k === 'r90'){ if(o.onRot) o.onRot(); } else if(k === 'new'){ if(o.onNew) o.onNew(); } else if(k === 'no'){ if(o.onCancel) o.onCancel(); } else if(k === 'ok'){ if(o.onOk) o.onOk(); } };
  X.set = function(k, v){ o[k] = v; paint(); };
  X.close = function(){ if(b.parentNode) b.parentNode.removeChild(b); };
  paint();
  return X;
};
/* 拖到圖層列上:回傳指到的圖層編號(元素要有 attr 屬性),沒有就 null */
K.layerAt = function(cx, cy, attr){ var el = document.elementFromPoint ? document.elementFromPoint(cx, cy) : null; while(el && el.getAttribute){ if(el.getAttribute(attr) != null) return +el.getAttribute(attr); el = el.parentNode; } return null; };

/* ══ 圖層「⋯」選單的說明(老師 18:44「圖層新增右側功能鍵可開啟下拉視窗:透明度、參照、阿爾法鎖定。都有 ? 可開啟說明視窗。參考 procreate」)══ */
K.layerHelp = {
  op: { t: '🔅 透明度', c: '讓這一整個圖層變淡。拉到左邊越透明,看得到下面的圖層;拉回 100% 就恢復。圖層裡畫的東西不會被改掉,隨時可以調回來。小技巧:把草稿圖層調淡,在上面新增一個圖層描出乾淨的線條。',
        p: '調整整個圖層的不透明度,數值越低越透明,可透出下方圖層;僅改變顯示與合成,不會改變圖層內容,可隨時調回。常用於將草稿圖層調淡後於上方描線。' },
  ref: { t: '🎯 參照', c: '把線稿圖層設成「參照」後,用 🪣 油漆桶填色時,電腦只看這個圖層的線條來決定要填的範圍,但顏色會塗在你目前選的圖層。這樣就能把線條和顏色分開放:線條在上面一層、顏色在下面一層,塗錯也不會弄髒線條。同時只能有一個參照圖層。',
         p: '將線稿圖層設為「參照」後,油漆桶將僅依此圖層的線條判斷填色範圍,顏色則填入目前選取的圖層,可將線稿與上色分層處理。同一時間僅能有一個參照圖層。' },
  lk: { t: '🔒 阿爾法鎖定', c: '打開後,這個圖層只能畫在「本來就有顏色的地方」,空白的地方畫不上去。很適合幫畫好的形狀換顏色、加陰影或花紋,完全不會塗出界!鎖定時不能用橡皮擦;想再畫到外面,把鎖打開就好。',
        p: '開啟後僅能在圖層既有像素上繪製,透明區域不受影響,適合為既有形狀改色、加陰影或紋理而不超出邊界;鎖定期間無法使用橡皮擦。' }
};
/* ★ v1.1.0 新功能的 ? 說明(創藝工坊與美術設計師共用) */
(function(){ var H = {
  clip: ['✂️ 剪切遮罩', '打開後,這個圖層只會顯示在「正下方那個圖層有畫的地方」。例如下面一層畫了一顆蘋果,上面一層開剪切遮罩,隨便塗陰影和亮光都不會跑出蘋果外面;而且兩層是分開的,隨時可以只改陰影。', '本圖層僅顯示於下方基底圖層有像素的範圍內,可將陰影、紋理與底色分層繪製而不超出邊界;與阿爾法鎖定不同,兩者保持在不同圖層,可分別修改。'],
  bm: ['🎭 混合模式', '決定這個圖層怎麼「疊」在下面的圖上:\n・一般:直接蓋上去\n・色彩增值:像透明色紙疊上去,會變暗,最適合畫陰影\n・濾色:會變亮,適合畫光、星星、發光\n・覆蓋:讓亮的更亮、暗的更暗\n・顏色:只換顏色,保留下面的明暗,適合幫黑白素描上色', '設定圖層與下方畫面的合成方式:色彩增值(加深,適合陰影)、濾色(提亮,適合光效)、覆蓋(增強對比)、變暗/變亮、顏色(僅替換色相與彩度,保留明度)。'],
  sym: ['🦋 對稱輔助', '打開後,所有筆刷畫一邊,另一邊會自動照鏡子畫出來:\n・左右:畫臉、面具、蝴蝶\n・上下:畫倒影\n・四向:畫雪花、窗花\n・放射:像萬花筒一樣轉圈複製(可選 4/6/8 份)', '啟用後所有筆刷會依對稱軸即時鏡射:左右、上下、四向(兩軸)與放射(旋轉複製 4/6/8 份)。'],
  persp: ['📐 透視格線', '一點透視:一個消失點,適合畫一條路、走廊、鐵軌往遠方變小。兩點透視:兩個消失點,適合畫街角的房子。\n拖曳畫面上的紅色圓點可以移動消失點。打開「線條吸附」後,畫線會自動對齊格線方向,畫出來的線又直又準。', '一點透視適用於道路、走廊;兩點透視適用於建築轉角。可拖曳紅色消失點調整位置;開啟「線條吸附」後,筆畫會自動貼齊最接近的透視方向。'],
  sl: ['〰 防抖', '手抖畫出來的線會歪歪扭扭。打開防抖後,筆尖像用一條看不見的短繩被手指拉著走:手指小小抖動時筆尖不會動,線條就又順又直。數字越大,繩子越長、線越平順,但筆跡會「跟在後面」一點,放開時會自動補到最後一點。寫字建議 10~30,畫長長的弧線、圓可以開到 50~80。', '以「拉繩+平滑追蹤」降低手部抖動:繩長範圍內的細微抖動不產生位移,筆尖再以時間平滑追隨。數值越高線條越平順、延遲越明顯,收筆時自動補齊終點。一般 10~30,長弧線 50~80。'],
  taper: ['✒ 頭尾變細', '讓每一筆的開頭和結尾自動變細,就像用毛筆或沾水筆畫出來的線,看起來更有精神。數字越大,變細的部分越長。', '筆畫起筆與收筆自動漸細,模擬毛筆或沾水筆的筆鋒;數值越大漸細段越長。'],
  pc: ['🖊 筆壓', '用 Apple Pencil 或繪圖板時,壓得越用力線條越粗。\n・軟:輕輕畫就會粗(力氣小的人適合)\n・標準\n・硬:要很用力才會粗(容易畫出細線)\n「速度模擬筆壓」:用手指或滑鼠時,畫得快變細、畫得慢變粗。\n「筆壓控制透明」:炭筆、水彩、粉彩、噴槍壓輕會比較淡。', '筆壓曲線:軟(輕壓即可變粗)/標準/硬(需重壓);速度模擬筆壓適用於手指與滑鼠;筆壓控制透明度適用於炭筆、水彩、粉彩、噴槍。'],
  gap: ['🧱 縫隙偵測', '線條沒有完全接起來、有小缺口時,油漆桶會漏出去把整張都塗滿。把縫隙偵測調大,電腦會當作缺口已經接起來,只塗在線條裡面。缺口越大,數字要越大。', '線稿有小缺口時,啟用縫隙偵測可將缺口視為封閉,避免填色外溢;數值代表可補的缺口寬度。'],
  sel: ['⬚ 選取', '先圈出一塊範圍,之後畫畫、擦掉、油漆桶、調整顏色都只會影響這一塊,外面完全不會被畫到。\n・矩形/橢圓:拖一拖拉出範圍\n・手繪:自己圈\n・魔術棒:點一下,選起跟那裡顏色一樣的一整塊\n・反轉:改成選外面\n選取後按 ⤡ 變形,就只移動選起來的部分。', '建立選取範圍後,繪圖、橡皮擦、油漆桶與調整只作用於範圍內。提供矩形、橢圓、手繪套索、魔術棒(依顏色)與反轉;選取中使用變形僅作用於選取內容。'],
  adj: ['🎛 調整', '把目前圖層(有選取時只改選起來的地方)整個調色:\n・色相:顏色繞著色相環轉\n・彩度:更鮮豔或更灰\n・明度:更亮或更暗\n・模糊:變得朦朧,適合畫遠山、背景\n拉好按「✅ 套用」,不滿意按「取消」或之後按 ↶ 復原。', '對作用圖層(或選取範圍)套用色相、彩度、明度與高斯模糊;按套用後可用復原撤銷。'],
  recolor: ['🖌 重新著色', '點一下畫好的色塊,就把那一塊的顏色換成目前的顏色,線條邊緣的深淺也會一起照顧好。打開「全部同色」,整個圖層裡同樣顏色的地方會一起換,很適合快速試配色。', '點選色塊即替換為目前顏色,保留邊緣漸層;勾選「全部同色」會替換整個圖層中相近的顏色(不需相連)。'],
  text: ['🔤 文字', '打字後文字會出現在畫面上,可以拖曳移動、拉角放大縮小、旋轉,放好按 ✅ 完成就畫進圖層。適合做海報、招牌、卡片。', '輸入文字後可拖曳、縮放、旋轉,按完成後合成至目標圖層;適用於海報、招牌與卡片設計。'],
  refw: ['🖼 參考小視窗', '一個可以拖來拖去的小窗,隨時看得到整張畫的樣子。放大畫細節時,也知道整張畫看起來怎麼樣。', '可拖曳的縮圖視窗,即時顯示整張畫面,便於放大局部時掌握整體構圖。'],
  gray: ['🌗 灰階檢視', '把畫面暫時變成黑白來看(作品本身不會變)。美術老師常說「先看明暗再看顏色」:變成黑白後,很容易看出哪裡太平、哪裡不夠暗。再按一次恢復彩色。', '暫時以灰階顯示畫面(不改變作品),便於檢查明暗層次與對比;再按一次恢復。'],
  mix: ['🎨 混色筆', '像真的顏料一樣:筆上沾著你選的顏色,畫過已經有顏色的地方,會把底下的顏色沾起來跟筆上的顏色混在一起,越畫越混,很適合畫天空、皮膚、漸層。\n・混色範圍:筆一次沾起多大一圈的顏色。越大,遠一點的顏色也會被混進來。\n・混色程度:底下的顏色混進來多少。0 = 幾乎只畫自己的顏色;100 = 幾乎都是底下的顏色(像用乾淨的筆去推開顏料)。', '模擬顏料混合:筆刷攜帶目前顏色,經過既有色彩時會拾取並與之混合,適合漸層、膚色與天空。混色範圍 = 取色範圍(筆刷半徑倍數);混色程度 = 底色混入比例(0 偏向筆刷色、100 偏向底色)。'],
  flip: ['↔ 翻轉檢視', '把畫面左右翻過來看(作品本身不會變)。畫家常用這招檢查:臉有沒有歪、構圖有沒有偏一邊。看久了不容易發現的問題,一翻就看出來了!', '暫時左右翻轉顯示畫面(不改變作品),用於檢查比例與構圖偏差。']
}, k; for(k in H){ if(H.hasOwnProperty(k)) K.layerHelp[k] = { t: H[k][0], c: H[k][1], p: H[k][2] }; } })();
K.helpHtml = function(k, style){ var h = K.layerHelp[k]; if(!h) return ''; return '<h3>' + h.t + '</h3><p style="line-height:1.7">' + String(style === 'p' ? h.p : h.c).replace(/\n/g, '<br>') + '</p>'; };

/* ══ ★ v1.1.0 筆畫濾波器(老師「畫筆感壓、即時反應和流暢感再提升」)══
   K.stroke({ sl:0~1 防抖, gamma 筆壓曲線(<1 軟、>1 硬), pen:是不是筆, speed:用速度模擬筆壓, step:取樣間距(畫布單位), onSeg(a,b) })
   .add(x, y, pressure, tilt, t) 每個(coalesced)點丟進來;.end() 收筆(防抖追上最後一點+畫完最後一段)
   一路上做四件事:
   ①防抖 StreamLine:位置往手指「慢慢追」,追的速度跟時間有關(Apple Pencil 240Hz 和滑鼠 60Hz 手感一樣)
   ②筆壓平滑+曲線:壓力先做指數平滑(不會一點一點忽粗忽細),再套曲線;沒有筆壓時可用速度模擬(快=細、慢=粗)
   ③曲線內插:點跟點之間不是直線,而是穿過中點的二次曲線,快速畫圓也不會出現折角
   ④輸出等距的小段 onSeg(a,b);每個點帶 p(0~1)、t(傾斜 0~1)、d(從起筆算起的距離)
   濾波器本身沒有亂數 ⇒ 同一串輸入重播結果完全一樣(收筆時「頭尾變細」要整筆重畫用) */
/* ★ v1.4.0(2026-12-10・老師「感應筆觸壓力更精準」)筆壓個人化校正(這台裝置,localStorage mgpk_prcal):
   每個人、每支筆「用力」的壓力不一樣(Apple Pencil 一般寫字常只到 0.5~0.6,繪圖板容易到 1)⇒ 記每筆最大壓力的移動平均 hi,
   map(pr) = pr ÷ (hi × 1.1) 再夾在 0~1 ⇒ 平常用力就能畫到最粗/最濃,輕輕畫仍然細淡;hi 限制在 0.45~1(不會因為一兩筆特別輕就變得超敏感)。 */
K.prCal = (function(){ var C = { hi: 0.85, n: 0 };
  try{ var o = JSON.parse(localStorage.getItem('mgpk_prcal') || 'null'); if(o && o.hi > 0) { C.hi = clamp(+o.hi, 0.45, 1); C.n = +o.n || 0; } }catch(e){}
  return { map: function(pr, hi){ return clamp(pr / Math.max(0.4, (hi || C.hi) * 1.1), 0, 1); },
    learn: function(pk){ if(!(pk > 0.05)) return; var w = C.n < 10 ? 0.3 : 0.08; C.hi = clamp(C.hi + (pk - C.hi) * w, 0.45, 1); C.n++; try{ localStorage.setItem('mgpk_prcal', JSON.stringify({ hi: Math.round(C.hi * 1000) / 1000, n: C.n })); }catch(e){} },
    get: function(){ return C.hi; }, reset: function(){ C.hi = 0.85; C.n = 0; try{ localStorage.removeItem('mgpk_prcal'); }catch(e){} } }; })();
/* ★ v1.4.0(2026-12-10・老師「優化所有的筆刷,使其更如名稱般的手感與視覺效果」)各筆刷的筆壓手感表(兩邊共用):
   w = [最輕時粗細比例, 最重]、a = [最輕時濃淡比例, 最重];例:麥克筆是毛氈頭,壓力幾乎不改粗細也不改濃淡;水彩、毛筆壓下去筆毛散開變粗;噴槍壓力 = 出墨量 */
K.FEEL = {
  pencil: { w: [0.55, 1.05], a: [0.3, 1] }, charcoal: { w: [0.45, 1.1], a: [0.25, 1] }, pastel: { w: [0.6, 1.05], a: [0.35, 1] }, crayon: { w: [0.65, 1.05], a: [0.4, 1] },
  marker: { w: [0.88, 1], a: [1, 1] }, mround: { w: [0.85, 1], a: [1, 1] }, mflat: { w: [0.92, 1], a: [1, 1] },
  water: { w: [0.35, 1.15], a: [0.45, 1] }, ink: { w: [0.2, 1.2], a: [1, 1] }, air: { w: [0.8, 1.05], a: [0.12, 1] },
  eraser: { w: [0.4, 1], a: [1, 1] }, neon: { w: [0.5, 1.1], a: [1, 1] }, rainbow: { w: [0.45, 1.05], a: [1, 1] }, mirror: { w: [0.45, 1.05], a: [1, 1] },
  def: { w: [0.25, 1], a: [0.3, 1] } };
K.feel = function(kind, p){ var f = K.FEEL[kind] || K.FEEL.def; p = clamp(p == null ? 1 : p, 0, 1); return { w: f.w[0] + (f.w[1] - f.w[0]) * p, a: f.a[0] + (f.a[1] - f.a[0]) * p }; };
K.stroke = function(o){
  if(!o.calHi) o.calHi = K.prCal.get();   /* ★ v1.4.0 整筆用同一個校正值(收筆重畫頭尾變細時結果一樣) */
  var F = { raw: [], sm: null, prev: null, mid: null, last: null, d: 0, ps: null, ts: 0, tl: null, vp: 1, ended: false };
  var k = clamp(o.sl || 0, 0, 1) * 0.9, gm = o.gamma || 1, step = o.step || 2;
  /* ★ v1.2.2(2026-12-02 11:32・老師「防抖功能看起來沒有實質作用?再讓他更有感一些」)
     根因:舊公式每 8.33ms 只「落後」sl×0.9 的比例 ⇒ 預設 25 的時間常數約 5ms、拉到 100 也才約 80ms,手抖(8~12Hz)幾乎原封不動畫出來。
     改成兩段式(類似 Procreate StreamLine + Lazy Brush):
     ①拉繩:筆尖跟手指之間有一條看不見的短繩,手指在繩長內抖動,筆尖完全不動 ⇒ 小抖動直接消失;繩長以「螢幕像素」計(o.scr = 1 畫布單位是幾個螢幕像素),放大縮小手感一樣
     ②慢慢追:筆尖再用時間常數 τ 追向繩子另一端;τ 隨數值變大(25 ≈ 34ms、50 ≈ 92ms、100 ≈ 270ms)
     收筆時筆尖追上最後一點,線不會變短。 */
  var slv = clamp(o.sl || 0, 0, 1), tau = slv > 0 ? 6 + 260 * Math.pow(slv, 1.6) : 0, rope = slv > 0 ? slv * 14 / Math.max(0.05, o.scr || 1) : 0;
  function pz(pr, x, y, t){
    var p, dt, v;
    /* ★ v1.4.0(2026-12-10・老師「感應筆觸壓力更精準」)①筆壓平滑改看時間(時間常數 9ms):Apple Pencil 240Hz、繪圖板 100Hz 反應一樣快(舊版每點固定追 45%,點少的裝置慢半拍)
       ②個人化校正 K.prCal:記住這台筆平常用力時的壓力,輕畫的人也拿得到全範圍;剛下筆頭 2 點直接用(輕點也準) */
    if(o.pen && pr > 0){ F.anyP = true; K.penPr = true; var cp = K.prCal.map(pr, o.calHi); F.pk = Math.max(F.pk || 0, pr);
      F.pn = (F.pn || 0) + 1;
      if(F.ps == null || F.pn <= 2) F.ps = cp; else { dt = clamp(t - (F.pt || t), 1, 40); F.ps += (cp - F.ps) * (1 - Math.exp(-dt / 9)); }
      F.pt = t; p = Math.pow(clamp(F.ps, 0.01, 1), gm); return p; }
    /* ★ v1.2.8(2026-12-03・老師「Mac 電腦有時只能用滑鼠畫,無法用繪圖板和觸控筆」)— 根因:Mac 上繪圖板驅動有時(睡眠喚醒後、某些板子/瀏覽器)
       只回報「是筆」但壓力一直是 0 ⇒ 上面 v1.2.0 的規則把整筆畫成 0.1 粗細,幾乎看不到 = 畫不出來。
       改成:這台還沒收到過任何筆壓,或這一筆已經連續 6 點以上都是 0 ⇒ 當成「沒有筆壓的筆」,跟滑鼠一樣畫(有開速度模擬就用速度) */
    var noP = false; if(o.pen && !F.anyP){ F.zn = (F.zn || 0) + 1; noP = !K.penPr || F.zn > 6; }
    /* ★ v1.2.0(老師「PC 繪圖板+觸控筆:感壓筆刷收筆時容易留下一大圓點」)根因:繪圖板筆離開前最後幾點(和某些板子剛下筆那一點)回報壓力 0,
       原本落到下面「沒有筆壓 ⇒ 1」= 用最粗的寬度畫最後一點 ⇒ 大圓點。改成:筆的壓力 0 ⇒ 沿用上一點壓力再減半(自然收細);還沒有任何壓力就用很細的 0.1 */
    if(o.pen && !noP){ if(F.ps == null) return Math.pow(0.1, gm); F.ps = F.ps * 0.5; return Math.pow(clamp(F.ps, 0.01, 1), gm); }
    if(o.speed){ if(F.tl){ dt = Math.max(1, t - F.tl.t); v = Math.sqrt((x - F.tl.x) * (x - F.tl.x) + (y - F.tl.y) * (y - F.tl.y)) / dt; F.vp = F.vp + (clamp(1.08 - v * 0.42, 0.28, 1) - F.vp) * 0.18; } F.tl = { x: x, y: y, t: t }; return F.vp; }
    return 1;
  }
  function emit(q){ var a = F.last; if(!a){ F.last = { x: q.x, y: q.y, p: q.p, t: q.t, d: 0 }; o.onSeg(F.last, { x: q.x + 0.01, y: q.y, p: q.p, t: q.t, d: 0.01 }); return; }
    var dd = Math.sqrt((q.x - a.x) * (q.x - a.x) + (q.y - a.y) * (q.y - a.y)); if(dd < 0.05) return;
    var b = { x: q.x, y: q.y, p: q.p, t: q.t, d: a.d + dd }; o.onSeg(a, b); F.last = b; F.d = b.d; }
  function quad(a, c, b){ var L = Math.sqrt((c.x - a.x) * (c.x - a.x) + (c.y - a.y) * (c.y - a.y)) + Math.sqrt((b.x - c.x) * (b.x - c.x) + (b.y - c.y) * (b.y - c.y)), n = Math.max(1, Math.ceil(L / step)), i, u, iu;
    for(i = 1; i <= n; i++){ u = i / n; iu = 1 - u; emit({ x: iu * iu * a.x + 2 * iu * u * c.x + u * u * b.x, y: iu * iu * a.y + 2 * iu * u * c.y + u * u * b.y, p: a.p + (b.p - a.p) * u, t: a.t + (b.t - a.t) * u }); } }
  function line(a, b){ var L = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)), n = Math.max(1, Math.ceil(L / step)), i, u; for(i = 1; i <= n; i++){ u = i / n; emit({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, p: a.p + (b.p - a.p) * u, t: a.t + (b.t - a.t) * u }); } }
  function ctrl(c){
    if(!F.prev){ F.prev = c; F.mid = c; emit(c); return; }
    if(Math.abs(c.x - F.prev.x) + Math.abs(c.y - F.prev.y) < 0.6){ F.prev.p = c.p; F.prev.t = c.t; return; }
    var m = { x: (F.prev.x + c.x) / 2, y: (F.prev.y + c.y) / 2, p: (F.prev.p + c.p) / 2, t: (F.prev.t + c.t) / 2 };
    quad(F.mid, F.prev, m); F.mid = m; F.prev = c; }
  F.add = function(x, y, pr, tilt, t){
    if(F.ended) return; t = t || 0; F.raw.push([x, y, pr, tilt, t]);
    var p = pz(pr, x, y, t), tt = tilt || 0, a;
    if(!F.sm){ F.sm = { x: x, y: y, p: p, t: tt, tm: t, rx: x, ry: y }; ctrl({ x: x, y: y, p: p, t: tt }); return; }
    var tx = x, ty = y, ddx, ddy, dd;
    if(rope > 0){ ddx = x - F.sm.rx; ddy = y - F.sm.ry; dd = Math.sqrt(ddx * ddx + ddy * ddy);
      if(dd > rope){ F.sm.rx = x - ddx / dd * rope; F.sm.ry = y - ddy / dd * rope; } tx = F.sm.rx; ty = F.sm.ry; }
    a = tau > 0 ? 1 - Math.exp(-clamp(t - F.sm.tm, 4, 50) / tau) : 1;
    F.sm.x += (tx - F.sm.x) * a; F.sm.y += (ty - F.sm.y) * a; F.sm.p = p; F.sm.t += (tt - F.sm.t) * 0.3; F.sm.tm = t;
    ctrl({ x: F.sm.x, y: F.sm.y, p: F.sm.p, t: F.sm.t });
  };
  F.end = function(){
    if(!F.ended && F.pk && !o.replay && F.pn >= 6) K.prCal.learn(F.pk);   /* ★ v1.4.0 這一筆夠長才拿來校正(點一下不算) */
    if(F.ended || !F.sm) { F.ended = true; return; } F.ended = true;
    var r = F.raw[F.raw.length - 1], i;
    if(k > 0 && r){ for(i = 1; i <= 4; i++) ctrl(   /* ★ v1.2.2 拉繩+慢追後落後較多,一樣分 4 段追上 */{ x: F.sm.x + (r[0] - F.sm.x) * i / 4, y: F.sm.y + (r[1] - F.sm.y) * i / 4, p: F.sm.p, t: F.sm.t }); }   /* 防抖收筆:追上最後一點 */
    if(F.prev && F.mid) line(F.mid, F.prev);
  };
  F.len = function(){ return F.d; };
  F.head = function(){ return F.last; };
  return F;
};
/* ══ ★ v1.2.3(2026-12-02 11:35・老師「新增防止手掌壓到左右側面板」,創藝工坊與美術設計師共用)面板防手掌 ══
   K.palmGuard({ root 整個編輯器, inArea(el) 這個元素是不是在畫布區(畫布區的手指交給原本的捏合/畫畫邏輯) })
   畫布區以外(左右面板、上方工具列)的「手指」觸碰,以下情況一律不算(不按按鈕、不拉滑桿、不拖圖層):
   ①正在畫(畫布上有任何手指/筆/滑鼠按著)或剛放開 0.5 秒內 ②觸控筆正在畫或剛離開 0.6 秒內
   ③接觸面大(手掌:touch 半徑 ≥ 22px 或 pointer 寬高 ≥ 44px)
   ④先放上去的手掌:手指還沒離開時畫布就開始畫 ⇒ 放開時不當成點擊(不會按到按鈕)
   觸控筆與滑鼠永遠不擋(筆要能點按鈕)。回傳 { busy() 現在是不是在畫, destroy() } */
K.isPad = (function(){ try{ var ua = navigator.userAgent || ''; return /iPad/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1); }catch(e){ return false; } })();
/* ★ v1.3.0 不受「剛畫完」限制的按鈕(依兩邊實際的標記):
   ↶↷ = data-c / data-k / data-m / data-pz 值是 undo、redo,以及 data-wur(多視窗浮動鈕);
   色票 = data-sw(創藝工坊)、data-pc(美術設計師)、data-hh(配色)、data-rc(最近顏色)、#art-cv-cur、#dsg-cur;其他地方要不擋可加 data-mgpk-free */
K.palmUpMs = 200;
function palmFree(t){ var n = 0, v, a, i, A = ['data-c', 'data-k', 'data-m', 'data-pz'], F = ['data-wur', 'data-sw', 'data-pc', 'data-hh', 'data-rc', 'data-mgpk-free'];
  while(t && t.nodeType === 1 && n < 6){
    for(i = 0; i < A.length; i++){ v = t.getAttribute(A[i]); if(v === 'undo' || v === 'redo') return true; }
    for(i = 0; i < F.length; i++){ if(t.hasAttribute && t.hasAttribute(F[i])) return true; }
    a = t.id; if(a === 'art-cv-cur' || a === 'dsg-cur') return true;
    t = t.parentNode; n++; }
  return false; }
K.palmFree = palmFree;
K.palmGuard = function(o){
  var root = o.root, inA = o.inArea, G = { draw: {}, upAt: 0, penDown: false, penAt: 0, penSeen: 0, seq: 0 }, bad = {}, tch = {}, killUntil = 0, H = [];
  if(!root || root._mgPalm) return root ? root._mgPalm : null;
  /* ★ v1.2.6(2026-12-03・老師「用過觸控筆後改用手指,除了畫線以外什麼功能鍵都點不動」)— 自救:畫布上「按著」的紀錄或「筆按著」超過 4 秒沒有任何動靜
     ⇒ 當成放開事件被系統吃掉,自動清掉;筆懸停 = 已放開;接觸面大才當手掌的判斷只在 3 分鐘內用過筆時做,門檻放寬(半徑 30px/寬 60px) */
  /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)畫完 0.5 秒內手指點面板會被吃掉 ⇒
     ①「剛放開」的保護時間 0.5 秒 → 0.2 秒(K.palmUpMs 可調);0.2~0.5 秒之間只擋「離最後筆跡放開處 140px 內」的觸碰(手掌通常落在剛畫的地方旁邊)
     ②↶↷、色票、最近顏色這些按鈕不受「剛放開」限制(palmFree 依實際標記判斷;畫布上還有東西按著時照樣擋,那才是真的手掌) */
  function drawingNow(){ var k, n = now(), any = false; for(k in G.draw){ if(G.draw.hasOwnProperty(k)){ if(n - G.draw[k].at > 4000) delete G.draw[k]; else any = true; } } return any; }
  function drawing(x, y){ var n = now(), dt = n - G.upAt; if(drawingNow()) return true;
    if(dt < K.palmUpMs) return true;
    if(dt < 500 && x != null && G.upX != null && Math.abs(x - G.upX) + Math.abs(y - G.upY) < 140) return true;
    return false; }
  function penBusy(){ return (G.penDown && now() - G.penAt < 4000) || now() - G.penAt < 600; }
  function penRecent(){ return G.penSeen && now() - G.penSeen < 180000; }
  function inside(t){ try{ return !!inA(t); }catch(e){ return true; } }
  /* ★ v1.2.7(2026-12-03・老師:iPad 上用過 Apple Pencil 改手指,功能鍵都點不動)— iPadOS 自己就會在用筆時擋掉手掌,
     而 iPad 回報的手指接觸面常常不小 ⇒ 手指被誤判成手掌。iPad 上不做「接觸面大 = 手掌」判斷,只留「正在畫/筆剛離開」 */
  function big(e){ return !K.isPad && penRecent() && ((e.width || 0) >= 60 || (e.height || 0) >= 60); }
  function kill(e){ e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); }
  function on(t, f, opt){ root.addEventListener(t, f, opt); H.push([t, f, opt]); }
  /* ★ v1.3.2(2026-12-07・老師「創藝工坊常常發生線條畫一畫,筆刷粗細突然變成100超粗、防抖也是會突然變成100」)滑桿防手掌:
     根因 = 手掌先壓在滑桿上(那時還沒開始畫,舊防線放行)→ 筆開始畫、手掌一路滑 ⇒ 滑桿被拖到最右邊 100。
     ① 手指按著滑桿時,畫布上一開始畫 ⇒ 滑桿立刻退回手指按下前的數值,這根手指之後的拖動全部不算,直到放開
     ② 被判成手掌(正在畫/筆剛離開)的滑桿觸碰,也鎖住不讓它改值(只靠 preventDefault 擋不住 iPad 原生滑桿) */
  var rl = {};   /* key(p+pointerId / t+identifier) → { el, v0, lock } */
  function rangeOf(t){ return (t && t.nodeType === 1 && t.tagName === 'INPUT' && String(t.type).toLowerCase() === 'range') ? t : null; }
  function rlAdd(key, el, lock){ if(!el) return; var o = rl[key]; if(o && o.el === el){ if(lock) o.lock = true; return; } rl[key] = { el: el, v0: el.value, lock: !!lock }; }
  function rlRevert(o){ if(String(o.el.value) === String(o.v0)) return; G.rev = 1; try{ o.el.value = o.v0; o.el.dispatchEvent(new Event('input', { bubbles: true })); o.el.dispatchEvent(new Event('change', { bubbles: true })); }catch(_){} G.rev = 0; }
  function rlLockAll(){ var k; for(k in rl){ if(rl.hasOwnProperty(k)){ rl[k].lock = true; rlRevert(rl[k]); } } }
  function rlDrop(key){ var o = rl[key]; if(!o) return; if(!o.lock){ delete rl[key]; return; } rlRevert(o); o.dying = 1;   /* 放開後滑桿可能還會補送一次 change ⇒ 再鎖 0.4 秒 */
    setTimeout(function(){ if(rl[key] === o){ rlRevert(o); delete rl[key]; } }, 400); }
  function rlLocked(el){ var k; for(k in rl){ if(rl.hasOwnProperty(k) && rl[k].lock && rl[k].el === el) return rl[k]; } return null; }
  /* ★ v1.4.21(2026-12-09・老師「美術工作坊的筆刷還是會突然莫名變成100%,請仔細修正不要再發生」)滑桿閘門:
     滑桿只有「真的有手指/筆/滑鼠按在它上面而且拖動過」或「它有焦點時剛按了鍵盤」才准改值;其他來源(碰一下就跳、手掌壓著、
     系統補送的事件、按住紀錄卡住)送來的改值一律退回上一個數值,遊戲裡的粗細/透明度/防抖完全不會變。
     手指要從圓鈕附近開始拖(跟 iPad 原生滑桿一樣),點在軌道別處不會跳;滑鼠點軌道照常(電腦上是故意的)。 */
  var gA = {}, gV = (typeof WeakMap !== 'undefined') ? new WeakMap() : null, gKeyAt = 0;
  function gThumbNear(el, x){ try{ var rc = el.getBoundingClientRect(), mn = parseFloat(el.min), mx = parseFloat(el.max), v = parseFloat(el.value), tw, cx, zone;
      if(isNaN(mn)) mn = 0; if(isNaN(mx)) mx = 100; if(!(rc.width > 4) || mx <= mn || isNaN(v)) return true;
      tw = Math.min(rc.height || 16, 22, rc.width / 4); cx = rc.left + tw / 2 + (v - mn) / (mx - mn) * (rc.width - tw);
      zone = Math.max(28, rc.height || 0, tw * 1.5); return Math.abs(x - cx) <= zone; }catch(_){ return true; } }
  function gStart(key, el, x, y, kind){ if(gV && !gV.has(el)) gV.set(el, el.value);
    gA[key] = { el: el, x: x, y: y, mv: kind === 'mouse', at: now(), ok: kind === 'mouse' || kind === 'pen' || gThumbNear(el, x), end: 0 }; }
  function gMove(key, x, y){ var a = gA[key]; if(a && !a.end) a.at = now(); if(a && !a.mv && !a.end && Math.abs(x - a.x) + Math.abs(y - a.y) >= 6) a.mv = true; }
  function gEnd(key){ var a = gA[key]; if(!a || a.end) return; a.end = now(); setTimeout(function(){ if(gA[key] === a) delete gA[key]; }, 600); }
  function gOk(el){ var k, a, n = now(); for(k in gA){ if(gA.hasOwnProperty(k)){ a = gA[k]; if(a.el === el && a.mv && a.ok && (a.end ? n - a.end < 600 : n - a.at < 3000)) return true;   /* 放開事件被系統吃掉也不會一直放行:3 秒沒動就不算按著 */ } }
    return n - gKeyAt < 800 && document.activeElement === el; }
  function gBlock(e, el){ var pv = gV ? gV.get(el) : null; e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation();
    if(pv != null){ try{ el.value = pv; }catch(_){} } else if(typeof o.resync === 'function'){ setTimeout(function(){ try{ o.resync(); }catch(_){} }, 0); }
    G.blocked = (G.blocked || 0) + 1; }
  function rlGuard(e){ if(G.rev) return; var el = e.target, o2 = rlLocked(el);
    if(o2){ try{ el.value = o2.v0; }catch(_){} e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation(); return; }
    if(!rangeOf(el)) return;
    if(!e.isTrusted || gOk(el)){ if(gV) gV.set(el, el.value); return; }   /* 程式送的(放大調節條、筆接手、還原)或真的拖動 ⇒ 記下新值 */
    gBlock(e, el); }
  on('input', rlGuard, true); on('change', rlGuard, true);
  on('keydown', function(){ gKeyAt = now(); }, true);
  /* 追蹤「誰按在哪條滑桿上」:放在其他防手掌監聽之前(那些會 stopImmediatePropagation) */
  function gSeed(){ if(!gV || !root.querySelectorAll) return; try{ var q = root.querySelectorAll('input[type=range]'), i; for(i = 0; i < q.length; i++) if(!gV.has(q[i])) gV.set(q[i], q[i].value); }catch(_){} }   /* 每次按下先記住所有滑桿目前的值(之後被亂改才退得回來) */
  on('pointerdown', function(e){ gSeed(); var rg = rangeOf(e.target); if(rg) gStart('p' + e.pointerId, rg, e.clientX, e.clientY, e.pointerType || 'mouse'); }, true);
  on('pointermove', function(e){ gMove('p' + e.pointerId, e.clientX, e.clientY); }, true);
  on('pointerup', function(e){ gEnd('p' + e.pointerId); }, true); on('pointercancel', function(e){ var a = gA['p' + e.pointerId]; if(a && a.mv) gEnd('p' + e.pointerId); }, true);   /* iOS 原生滑桿接手時會送 cancel ⇒ 改看 touch */
  on('touchstart', function(e){ var i, t, rg; gSeed(); for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i]; rg = rangeOf(t.target); if(rg) gStart('t' + t.identifier, rg, t.clientX, t.clientY, t.touchType === 'stylus' ? 'pen' : 'touch'); } }, { capture: true, passive: true });
  on('touchmove', function(e){ var i, t; for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i]; gMove('t' + t.identifier, t.clientX, t.clientY); } }, { capture: true, passive: true });
  function gTEnd(e){ var i; for(i = 0; e.changedTouches && i < e.changedTouches.length; i++) gEnd('t' + e.changedTouches[i].identifier); }
  on('touchend', gTEnd, { capture: true, passive: true }); on('touchcancel', gTEnd, { capture: true, passive: true });
  on('pointerdown', function(e){
    delete bad[e.pointerId];
    if(e.pointerType === 'pen'){ G.penDown = true; G.penAt = G.penSeen = now(); }
    if(inside(e.target)){ G.draw[e.pointerId] = { t: e.pointerType || 1, at: now() }; G.seq++; rlLockAll(); return; }   /* ★ v1.3.2 開始畫 ⇒ 按著的滑桿退回原值並鎖住 */
    if(e.pointerType !== 'touch' || K.penOwn(e.clientX, e.clientY)) return;   /* ★ v1.2.5 筆自己帶出來的觸碰不擋 */
    var rg = rangeOf(e.target); if(rg) rlAdd('p' + e.pointerId, rg, false);
    if(palmFree(e.target) && !drawingNow() && !G.penDown && !big(e)) return;   /* ★ v1.3.0 ↶↷/色票:只在畫布上真的有東西按著時才擋 */
    if(drawing(e.clientX, e.clientY) || penBusy() || big(e)){ bad[e.pointerId] = 1; if(rg) rlAdd('p' + e.pointerId, rg, true); kill(e); } }, true);
  on('pointermove', function(e){ if(e.pointerType === 'pen'){ if(e.buttons || e.pressure > 0) G.penAt = now(); else G.penDown = false; } if(G.draw[e.pointerId]){
      if(e.pointerType !== 'touch' && e.buttons === 0 && !(e.pressure > 0)) delete G.draw[e.pointerId];
      else G.draw[e.pointerId].at = now();
    } if(bad[e.pointerId] || (rl['p' + e.pointerId] && rl['p' + e.pointerId].lock)) kill(e); }, true);
  function up(e){ if(e.pointerType === 'pen'){ G.penDown = false; G.penAt = now(); }
    if(G.draw[e.pointerId]){ delete G.draw[e.pointerId]; G.upAt = now(); G.upX = e.clientX; G.upY = e.clientY; }   /* ★ v1.3.0 記住放開位置 */
    rlDrop('p' + e.pointerId);   /* ★ v1.3.2 */
    if(bad[e.pointerId]){ delete bad[e.pointerId]; kill(e); } }
  on('pointerup', up, true); on('pointercancel', up, true);
  /* iOS:touchstart/touchend 擋掉才不會合成 click */
  on('touchstart', function(e){ var i, t, r, rej = false;
    for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i]; if(t.touchType === 'stylus' || inside(t.target) || K.penOwn(t.clientX, t.clientY)) continue;
      r = Math.max(t.radiusX || t.webkitRadiusX || 0, t.radiusY || t.webkitRadiusY || 0);
      tch[t.identifier] = G.seq;
      var rgT = rangeOf(t.target); if(rgT) rlAdd('t' + t.identifier, rgT, false);   /* ★ v1.3.2 滑桿防手掌 */
      if(palmFree(t.target) && !drawingNow() && !G.penDown && !(r >= 30 && penRecent() && !K.isPad)) continue;   /* ★ v1.3.0 */
      if(drawing(t.clientX, t.clientY) || penBusy() || (r >= 30 && penRecent() && !K.isPad)){ rej = true; if(rgT) rlAdd('t' + t.identifier, rgT, true); } }
    if(rej){ killUntil = now() + 600; kill(e); } }, { capture: true, passive: false });
  on('touchend', function(e){ var i, t, rej = false;
    for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i]; rlDrop('t' + t.identifier); if(!tch.hasOwnProperty(t.identifier)) continue;
      if(tch[t.identifier] !== G.seq || (palmFree(t.target) ? drawingNow() : drawing(t.clientX, t.clientY))) rej = true; delete tch[t.identifier]; }   /* ★ v1.3.0 同上:0.2 秒/離筆跡近才擋;↶↷/色票只看「現在按著」 */
    if(rej){ killUntil = now() + 600; kill(e); } }, { capture: true, passive: false });
  /* ★ v1.2.4 多視窗時系統可能吞掉 pointerup/pointercancel ⇒ 「正在畫」卡住、面板按鈕全部被擋。所有手指與筆都離開螢幕(touches 0)時,
     把觸控/筆的「正在畫」紀錄清掉、筆也視為放開;另外遺失捕捉也清 */
  on('touchmove', function(e){ var i, t, o; for(i = 0; e.changedTouches && i < e.changedTouches.length; i++){ t = e.changedTouches[i]; o = rl['t' + t.identifier]; if(o && o.lock && !o.dying){ if(e.cancelable) e.preventDefault(); return; } } }, { capture: true, passive: false });   /* ★ v1.3.2 鎖住的滑桿觸碰不准拖 */
  function tclr(e){ var k; if(e.type === 'touchcancel'){ for(k in rl){ if(rl.hasOwnProperty(k) && k.charAt(0) === 't') rlDrop(k); } } if(e.touches && e.touches.length) return;for(k in G.draw){ if(G.draw.hasOwnProperty(k) && G.draw[k].t !== 'mouse'){ delete G.draw[k]; G.upAt = now(); } } if(G.penDown){ G.penDown = false; G.penAt = now(); } }
  function tclrW(e){ if(root._mgPalm === G && document.documentElement.contains(root)) tclr(e); else { window.removeEventListener('touchend', tclrW, true); window.removeEventListener('touchcancel', tclrW, true); } }   /* 掛在 window 捕捉階段:比本面板自己的 touchend(會 stopImmediatePropagation)先跑 */
  window.addEventListener('touchend', tclrW, { capture: true, passive: true }); window.addEventListener('touchcancel', tclrW, { capture: true, passive: true });
  G.release = function(id){
    if(G.draw[id] && G.draw[id].t === 'pen') G.penDown = false;
    delete G.draw[id]; delete bad[id]; rlDrop('p' + id);
  };
  on('lostpointercapture', function(e){ if(G.draw[e.pointerId]) G.release(e.pointerId); }, true);
  G.reset = function(){
    G.draw = {}; G.penDown = false; G.penAt = G.upAt = killUntil = 0;
    bad = {}; tch = {}; gA = {};
    Object.keys(rl).forEach(rlDrop);
  };
  on('click', function(e){ if(now() < killUntil && !inside(e.target) && e.pointerType !== 'pen' && e.pointerType !== 'mouse' && e.isTrusted && !K.penOwn(e.clientX, e.clientY, e)) kill(e); }, true);   /* ★ v1.2.5 補按的、筆尖位置的點擊不擋 */
  G.busy = function(){ return drawing(); };
  G.free = palmFree;
  G.destroy = function(){ var i; for(i = 0; i < H.length; i++) root.removeEventListener(H[i][0], H[i][1], H[i][2]); window.removeEventListener('touchend', tclrW, true); window.removeEventListener('touchcancel', tclrW, true); root._mgPalm = null; };
  root._mgPalm = G; return G;
};
/* ══ ★ v1.2.3(2026-12-02 11:35・老師「新增混色筆功能,可以調節混色範圍」,創藝工坊與美術設計師共用)混色筆 ══
   像真的顏料:筆上沾著目前的顏色,畫過已經有顏色的地方會把底下的顏色「沾起來」跟筆上的顏色混在一起,越畫越混。
   K.mixer({ hex 筆的顏色, amt 0~1 混色程度(0 = 幾乎只畫筆的顏色、1 = 大部分是底下的顏色), rng 0~1 混色範圍(取色範圍 = 筆刷半徑 × 0.6~3) })
   .seg(ctx, src, a, b, w, al, lk):從 a 到 b 一顆一顆蓋軟邊圓點;src = 要取色的畫布(通常就是作用圖層本身);lk = 阿爾法鎖定(只畫在有顏色的地方)
   取色:把取色範圍縮到 6×6 小畫布再讀像素(很省),用透明度加權平均;透明的地方不改變筆上的顏色。 */
/* ★ v1.3.0 軟邊圓點貼圖:中心到 55% 實心、外圈淡出(跟原本漸層一樣);DOT = 64px 遮罩畫一次,dotTint 依顏色上色並快取 */
var DOT = 64, dotMask = null, dotCache = {}, dotKeys = [];
function dotMaskC(){ if(dotMask) return dotMask; var c = document.createElement('canvas'), x, g; c.width = c.height = DOT; x = c.getContext('2d');
  g = x.createRadialGradient(DOT / 2, DOT / 2, 0, DOT / 2, DOT / 2, DOT / 2); g.addColorStop(0, '#000'); g.addColorStop(0.55, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, DOT, DOT); dotMask = c; return c; }
function dotTint(r, g, b){ var k, c, x, old;
  r = Math.min(255, Math.round(r / 3) * 3); g = Math.min(255, Math.round(g / 3) * 3); b = Math.min(255, Math.round(b / 3) * 3);   /* 混色時顏色一直微變:每 3 階一張,肉眼看不出差別、快取命中率高 */
  k = r + ',' + g + ',' + b; c = dotCache[k];
  if(c) return c;
  if(dotKeys.length >= 24){ old = dotKeys.shift(); c = dotCache[old]; delete dotCache[old]; }   /* 滿了就拿最舊的那張重新上色(不再新開畫布) */
  if(!c){ c = document.createElement('canvas'); c.width = c.height = DOT; }
  x = c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(dotMaskC(), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgb(' + k + ')'; x.fillRect(0, 0, DOT, DOT); x.globalCompositeOperation = 'source-over';
  dotCache[k] = c; dotKeys.push(k);
  return c; }
K.dotTint = function(hex){ var c = K.hex2rgb(hex); return dotTint(c[0], c[1], c[2]); };   /* ★ v1.3.0 給其他筆刷(水彩、噴槍)也能用同一張圓點貼圖 */
K.mixer = function(o){
  var M = { amt: clamp(o.amt == null ? 0.5 : o.amt, 0, 1), rng: clamp(o.rng == null ? 0.5 : o.rng, 0, 1) };
  var h = String(o.hex || '#000000').replace('#', ''); if(h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
  M.b = { r: parseInt(h.substr(0, 2), 16) || 0, g: parseInt(h.substr(2, 2), 16) || 0, b: parseInt(h.substr(4, 2), 16) || 0 }; M.c = { r: M.b.r, g: M.b.g, b: M.b.b };
  /* ★ v1.2.9(2026-12-04・老師「混色筆用起來卡卡的不順」)— 原本每 1~2 顆圓點就從畫布讀一次像素(drawImage→getImageData),
     每讀一次都要等顯示卡把前面的筆跡畫完再送回來,一筆上百次 ⇒ 卡。改成:畫布切成 128×128 小格,這一筆第一次碰到某一格才讀一次、記在記憶體,
     之後取色都在記憶體裡算(一筆通常只讀幾格);圓點間距 0.25→0.3 筆寬、不再每顆 save/restore。 */
  var TS = 128, tiles = {}, srcC = null;
  function tile(src, tx, ty){ var k = tx + '_' + ty, t = tiles[k], w, hh;
    if(t !== undefined) return t;
    w = Math.min(TS, src.width - tx * TS); hh = Math.min(TS, src.height - ty * TS); t = null;
    if(w > 0 && hh > 0){ try{ t = { d: src.getContext('2d').getImageData(tx * TS, ty * TS, w, hh).data, w: w }; }catch(e){ t = null; } }
    tiles[k] = t; return t; }
  function sample(src, x, y, R){ var i, j, px, py, t, q, a, sr = 0, sg = 0, sb = 0, sa = 0, cnt = 0, sw = src.width, sh = src.height, x0 = Math.max(0, x - R), y0 = Math.max(0, y - R), x1 = Math.min(sw - 1, x + R), y1 = Math.min(sh - 1, y + R);
    if(src !== srcC){ tiles = {}; srcC = src; }
    if(x1 - x0 < 0.5 || y1 - y0 < 0.5) return null;
    for(j = 0; j < 6; j++){ py = Math.floor(y0 + (y1 - y0) * (j + 0.5) / 6); for(i = 0; i < 6; i++){ px = Math.floor(x0 + (x1 - x0) * (i + 0.5) / 6);
      t = tile(src, Math.floor(px / TS), Math.floor(py / TS)); cnt++; if(!t) continue;
      q = ((py % TS) * t.w + (px % TS)) * 4; a = t.d[q + 3]; sr += t.d[q] * a; sg += t.d[q + 1] * a; sb += t.d[q + 2] * a; sa += a; } }
    if(sa < 1) return { a: 0 }; return { r: sr / sa, g: sg / sa, b: sb / sa, a: sa / (cnt * 255) }; }
  M.col = function(){ return 'rgb(' + Math.round(M.c.r) + ',' + Math.round(M.c.g) + ',' + Math.round(M.c.b) + ')'; };
  /* 一顆圓點:先沾底下的顏色、再慢慢補回一點筆的顏色(混色程度越低補越多),最後蓋上去 */
  M.dab = function(ctx, src, x, y, r, al, lk){ var s, k, g, col, cr, cg, cb;
    if(M.amt > 0){ s = sample(src, x, y, Math.max(1.5, r * (0.6 + 2.4 * M.rng))); if(s && s.a > 0.01){ k = M.amt * 0.33 * Math.min(1, s.a * 1.3); M.c.r += (s.r - M.c.r) * k; M.c.g += (s.g - M.c.g) * k; M.c.b += (s.b - M.c.b) * k; } }
    k = (1 - M.amt) * 0.14; M.c.r += (M.b.r - M.c.r) * k; M.c.g += (M.b.g - M.c.g) * k; M.c.b += (M.b.b - M.c.b) * k;
    cr = Math.round(M.c.r); cg = Math.round(M.c.g); cb = Math.round(M.c.b);
    /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)不再每顆 createRadialGradient+arc:
       用預先做好的軟邊圓點貼圖(dotTint:同一個顏色只上色一次,快取最近 24 色),每顆只要一次 drawImage */
    ctx.globalAlpha = clamp(al, 0.02, 1); ctx.drawImage(dotTint(cr, cg, cb), x - r, y - r, r * 2, r * 2); };
  M.seg = function(ctx, src, a, b, w, al, lk){ var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy), r = Math.max(1, w / 2), nn = Math.max(1, Math.ceil(d / Math.max(0.8, r * 0.3))), i, u, ga = ctx.globalAlpha, gc = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = lk ? 'source-atop' : 'source-over';
    for(i = 1; i <= nn; i++){ u = i / nn; M.dab(ctx, src, a.x + dx * u, a.y + dy * u, r, al, lk); }
    ctx.globalAlpha = ga; ctx.globalCompositeOperation = gc; };
  return M;
};
/* 重播:把一筆的原始輸入重新跑一次(收筆時套「頭尾變細」整筆重畫) */
K.strokeReplay = function(raw, o){ o.replay = 1; var f = K.stroke(o), i; for(i = 0; i < raw.length; i++) f.add(raw[i][0], raw[i][1], raw[i][2], raw[i][3], raw[i][4]); f.end(); return f; };
/* 筆的傾斜 0(直立)~1(躺平):Safari 用 altitudeAngle,Chrome/Edge 用 tiltX/tiltY */
K.tiltOf = function(e){ if(!e || e.pointerType !== 'pen') return 0; if(typeof e.altitudeAngle === 'number' && e.altitudeAngle > 0) return clamp(1 - e.altitudeAngle / (Math.PI / 2), 0, 1);
  var tx = e.tiltX || 0, ty = e.tiltY || 0; if(!tx && !ty) return 0; return clamp(Math.sqrt(tx * tx + ty * ty) / 70, 0, 1); };
/* 可重播的亂數(同一個種子 ⇒ 同一串數字) */
K.rng = function(seed){ var s = (seed >>> 0) || 1; return function(){ s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul ? Math.imul(t ^ (t >>> 15), t | 1) : ((t ^ (t >>> 15)) * (t | 1)) >>> 0; t ^= t + (Math.imul ? Math.imul(t ^ (t >>> 7), t | 61) : ((t ^ (t >>> 7)) * (t | 61)) >>> 0); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/* 頭尾變細的倍率:d = 這一點離起筆多遠、L = 整筆長(還不知道就給 0)、T = 變細長度 */
K.taperK = function(d, L, T){ if(!(T > 0)) return 1; var a = clamp(d / T, 0, 1), b = L > 0 ? clamp((L - d) / T, 0, 1) : 1; a = 0.15 + 0.85 * Math.sin(a * Math.PI / 2); b = 0.15 + 0.85 * Math.sin(b * Math.PI / 2); return Math.min(a, b); };

/* ══ ★ v1.1.0 圖層混合模式 ══ */
K.BM = [['source-over', '一般'], ['multiply', '色彩增值'], ['screen', '濾色'], ['overlay', '覆蓋'], ['darken', '變暗'], ['lighten', '變亮'], ['color', '顏色']];
K.bmName = function(m){ var i; for(i = 0; i < K.BM.length; i++){ if(K.BM[i][0] === m) return K.BM[i][1]; } return '一般'; };

/* ══ ★ v1.1.0 調整:色相/彩度/明度/模糊(作用在 ImageData;mask = 選取遮罩的 alpha(Uint8ClampedArray,W×H×4)或 null)══ */
K.adjustData = function(src, dst, o, mask){
  var s = src.data, d = dst.data, n = s.length, i, r, g, b, mx, mn, h, sat, v, dd, f, p, q, t, hh = (o.h || 0) / 360, ks = 1 + (o.s || 0) / 100, kv = (o.v || 0) / 100, m;
  for(i = 0; i < n; i += 4){
    d[i + 3] = s[i + 3];
    if(!s[i + 3] || (mask && !mask[i + 3])){ d[i] = s[i]; d[i + 1] = s[i + 1]; d[i + 2] = s[i + 2]; continue; }
    r = s[i] / 255; g = s[i + 1] / 255; b = s[i + 2] / 255; mx = Math.max(r, g, b); mn = Math.min(r, g, b); dd = mx - mn; v = mx; sat = mx ? dd / mx : 0; h = 0;
    if(dd){ if(mx === r) h = ((g - b) / dd) % 6; else if(mx === g) h = (b - r) / dd + 2; else h = (r - g) / dd + 4; h /= 6; if(h < 0) h += 1; }
    h = (h + hh + 1) % 1; sat = clamp(sat * ks, 0, 1); v = kv >= 0 ? v + (1 - v) * kv : v * (1 + kv);
    t = Math.floor(h * 6); f = h * 6 - t; p = v * (1 - sat); q = v * (1 - f * sat); var u = v * (1 - (1 - f) * sat);
    switch(t % 6){ case 0: r = v; g = u; b = p; break; case 1: r = q; g = v; b = p; break; case 2: r = p; g = v; b = u; break; case 3: r = p; g = q; b = v; break; case 4: r = u; g = p; b = v; break; default: r = v; g = p; b = q; }
    m = mask ? mask[i + 3] / 255 : 1;
    d[i] = Math.round(s[i] + (r * 255 - s[i]) * m); d[i + 1] = Math.round(s[i + 1] + (g * 255 - s[i + 1]) * m); d[i + 2] = Math.round(s[i + 2] + (b * 255 - s[i + 2]) * m);
  }
  return dst;
};
/* 模糊:預乘 alpha 後做 3 次方框模糊(接近高斯);只改遮罩範圍
   ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)舊 iPad 閃退風險:原本每次(art.js 拖滑桿每一幀)都新配兩塊 W×H×4 的 Float32Array
   (1600×1200 畫布 ≈ 每幀 61MB)⇒ ①兩塊緩衝區重複使用(只在需要更大時才重配)②有遮罩時只算「遮罩外框 + 3 倍模糊半徑」的範圍
   ③另外提供 K.blurPreview(拖滑桿時用的縮小版快速預覽,跟 blurData 一樣的參數,直接改 img)。 */
var blurBufA = null, blurBufB = null;
function blurBufs(len){ if(!blurBufA || blurBufA.length < len){ blurBufA = new Float32Array(len); blurBufB = new Float32Array(len); } return [blurBufA, blurBufB]; }
K.blurFree = function(){ blurBufA = blurBufB = null; pvBuf = null; };   /* ★ v1.3.0 離開調整時可呼叫,把緩衝區還給系統 */
function maskBox(mask, w, h){ var x, y, o, x0 = w, y0 = h, x1 = -1, y1 = -1;
  for(y = 0; y < h; y++){ o = y * w * 4 + 3; for(x = 0; x < w; x++, o += 4){ if(mask[o]){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; } } }
  return x1 < 0 ? null : { x0: x0, y0: y0, x1: x1, y1: y1 }; }
K.blurData = function(img, rad, mask){
  rad = Math.round(rad || 0); if(rad < 1) return img;
  var W = img.width, H = img.height, d = img.data, rr = Math.max(1, Math.round(rad / 1.7)), bx0 = 0, by0 = 0, bx1 = W - 1, by1 = H - 1, mb, pad, w, h, n, bf, A, B, i, pass, x, y, c, acc, o, src, dst, k, inv, gi, al, a2, ia;
  if(mask){ mb = maskBox(mask, W, H); if(!mb) return img; pad = rr * 3 + 2;
    bx0 = Math.max(0, mb.x0 - pad); by0 = Math.max(0, mb.y0 - pad); bx1 = Math.min(W - 1, mb.x1 + pad); by1 = Math.min(H - 1, mb.y1 + pad); }
  w = bx1 - bx0 + 1; h = by1 - by0 + 1; n = w * h; bf = blurBufs(n * 4); A = bf[0]; B = bf[1]; inv = 1 / (2 * rr + 1);
  for(y = 0; y < h; y++){ for(x = 0; x < w; x++){ i = (y * w + x) * 4; gi = ((y + by0) * W + x + bx0) * 4; al = d[gi + 3] / 255; A[i] = d[gi] * al; A[i + 1] = d[gi + 1] * al; A[i + 2] = d[gi + 2] * al; A[i + 3] = d[gi + 3]; } }
  for(pass = 0; pass < 3; pass++){
    src = A; dst = B;
    for(y = 0; y < h; y++){ for(c = 0; c < 4; c++){ acc = 0; o = y * w;
      for(x = -rr; x <= rr; x++) acc += src[(o + clamp(x, 0, w - 1)) * 4 + c];
      for(x = 0; x < w; x++){ dst[(o + x) * 4 + c] = acc * inv; acc += src[(o + Math.min(w - 1, x + rr + 1)) * 4 + c] - src[(o + Math.max(0, x - rr)) * 4 + c]; } } }
    src = B; dst = A;
    for(x = 0; x < w; x++){ for(c = 0; c < 4; c++){ acc = 0;
      for(y = -rr; y <= rr; y++) acc += src[(clamp(y, 0, h - 1) * w + x) * 4 + c];
      for(y = 0; y < h; y++){ dst[(y * w + x) * 4 + c] = acc * inv; acc += src[(Math.min(h - 1, y + rr + 1) * w + x) * 4 + c] - src[(Math.max(0, y - rr) * w + x) * 4 + c]; } } }
  }
  for(y = 0; y < h; y++){ for(x = 0; x < w; x++){ i = (y * w + x) * 4; gi = ((y + by0) * W + x + bx0) * 4; k = mask ? mask[gi + 3] / 255 : 1; if(!k) continue; a2 = A[i + 3]; ia = a2 > 0 ? 255 / a2 : 0;
    d[gi] = Math.round(d[gi] + (clamp(A[i] * ia, 0, 255) - d[gi]) * k); d[gi + 1] = Math.round(d[gi + 1] + (clamp(A[i + 1] * ia, 0, 255) - d[gi + 1]) * k);
    d[gi + 2] = Math.round(d[gi + 2] + (clamp(A[i + 2] * ia, 0, 255) - d[gi + 2]) * k); d[gi + 3] = Math.round(d[gi + 3] + (a2 - d[gi + 3]) * k); } }
  return img;
};
/* ★ v1.3.0 快速預覽模糊:K.blurPreview(img, rad, mask) 參數跟 blurData 一樣、直接改 img。
   做法:縮小 f 倍(f ≈ 模糊半徑/3,最多 8 倍)→ 小圖上做 blurData(半徑也縮 f 倍)→ 雙線性放大貼回(有遮罩照遮罩混合)。
   1600×1200、模糊 30 時計算量約只有原本的 1/50;縮小用的緩衝區也重複使用。半徑 ≤ 3 直接用 blurData(本來就快)。
   拖滑桿時用它,放開/按 ✅ 套用時再用 blurData 算一次正式的。 */
var pvBuf = null;
K.blurPreview = function(img, rad, mask){
  rad = Math.round(rad || 0); if(rad < 1) return img;
  var f = Math.min(8, Math.max(1, Math.floor(rad / 3))), W = img.width, H = img.height, d = img.data, sw, sh, sm, sd, x, y, i, j, o, gi, al, r, g, b, a, cnt, k, fx, fy, ix, iy, tx, ty, q0, q1, q2, q3, w00, w10, w01, w11, aa, ia, mb = null;
  if(f < 2) return K.blurData(img, rad, mask);
  if(mask){ mb = maskBox(mask, W, H); if(!mb) return img; }
  sw = Math.ceil(W / f); sh = Math.ceil(H / f);
  if(!pvBuf || pvBuf.length < sw * sh * 4) pvBuf = new Uint8ClampedArray(sw * sh * 4);
  sd = pvBuf; sm = { width: sw, height: sh, data: sd.length === sw * sh * 4 ? sd : sd.subarray(0, sw * sh * 4) };
  sd = sm.data;
  /* 縮小:每格 f×f 取平均(預乘 alpha) */
  for(y = 0; y < sh; y++){ for(x = 0; x < sw; x++){ r = g = b = a = 0; cnt = 0;
    for(j = 0; j < f; j++){ if(y * f + j >= H) break; o = ((y * f + j) * W + x * f) * 4;
      for(i = 0; i < f; i++, o += 4){ if(x * f + i >= W) break; al = d[o + 3]; r += d[o] * al; g += d[o + 1] * al; b += d[o + 2] * al; a += al; cnt++; } }
    o = (y * sw + x) * 4; if(a > 0){ sd[o] = r / a; sd[o + 1] = g / a; sd[o + 2] = b / a; } else { sd[o] = sd[o + 1] = sd[o + 2] = 0; } sd[o + 3] = cnt ? a / cnt : 0; } }
  K.blurData(sm, Math.max(1, Math.round(rad / f)), null);
  /* 放大貼回(只貼遮罩外框裡) */
  var X0 = mb ? mb.x0 : 0, Y0 = mb ? mb.y0 : 0, X1 = mb ? mb.x1 : W - 1, Y1 = mb ? mb.y1 : H - 1;
  for(y = Y0; y <= Y1; y++){ fy = (y + 0.5) / f - 0.5; iy = Math.max(0, Math.min(sh - 1, Math.floor(fy))); ty = clamp(fy - iy, 0, 1); var iy2 = Math.min(sh - 1, iy + 1);
    for(x = X0; x <= X1; x++){ gi = (y * W + x) * 4; k = mask ? mask[gi + 3] / 255 : 1; if(!k) continue;
      fx = (x + 0.5) / f - 0.5; ix = Math.max(0, Math.min(sw - 1, Math.floor(fx))); tx = clamp(fx - ix, 0, 1); var ix2 = Math.min(sw - 1, ix + 1);
      q0 = (iy * sw + ix) * 4; q1 = (iy * sw + ix2) * 4; q2 = (iy2 * sw + ix) * 4; q3 = (iy2 * sw + ix2) * 4;
      w00 = (1 - tx) * (1 - ty) * sd[q0 + 3]; w10 = tx * (1 - ty) * sd[q1 + 3]; w01 = (1 - tx) * ty * sd[q2 + 3]; w11 = tx * ty * sd[q3 + 3]; aa = w00 + w10 + w01 + w11; ia = aa > 0 ? 1 / aa : 0;
      d[gi] = Math.round(d[gi] + ((sd[q0] * w00 + sd[q1] * w10 + sd[q2] * w01 + sd[q3] * w11) * ia - d[gi]) * k);
      d[gi + 1] = Math.round(d[gi + 1] + ((sd[q0 + 1] * w00 + sd[q1 + 1] * w10 + sd[q2 + 1] * w01 + sd[q3 + 1] * w11) * ia - d[gi + 1]) * k);
      d[gi + 2] = Math.round(d[gi + 2] + ((sd[q0 + 2] * w00 + sd[q1 + 2] * w10 + sd[q2 + 2] * w01 + sd[q3 + 2] * w11) * ia - d[gi + 2]) * k);
      d[gi + 3] = Math.round(d[gi + 3] + (aa - d[gi + 3]) * k); } }
  return img;
};

/* ══ ★ v1.1.0 選取範圍(一張跟畫布一樣大的 canvas,不透明 = 選起來)══ */
K.selNew = function(W, H){ var c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
K.selShape = function(sel, kind, a, b, pts){ var x = sel.getContext('2d'), x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y), w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
  x.clearRect(0, 0, sel.width, sel.height); x.fillStyle = '#000';
  if(kind === 'rect'){ x.fillRect(x0, y0, w, h); }
  else if(kind === 'ell'){ x.beginPath(); if(x.ellipse) x.ellipse(x0 + w / 2, y0 + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2); else { x.save(); x.translate(x0 + w / 2, y0 + h / 2); x.scale(Math.max(0.5, w / 2), Math.max(0.5, h / 2)); x.arc(0, 0, 1, 0, Math.PI * 2); x.restore(); } x.fill(); }
  else if(kind === 'free' && pts && pts.length > 2){ K.pathOf(x, pts); x.fill(); }
  return sel; };
K.selFromMask = function(sel, F){ var x = sel.getContext('2d'); x.clearRect(0, 0, sel.width, sel.height); if(F && F.n) K.fillPaint(x, F, '#000000', 1, sel.width / F.w); return sel; };
K.selInvert = function(sel){ var t = document.createElement('canvas'), x; t.width = sel.width; t.height = sel.height; x = t.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, t.width, t.height); x.globalCompositeOperation = 'destination-out'; x.drawImage(sel, 0, 0);
  x = sel.getContext('2d'); x.clearRect(0, 0, sel.width, sel.height); x.drawImage(t, 0, 0); return sel; };
K.selEmpty = function(sel){ return !opaqueBox(sel, 0, 0, sel.width, sel.height); };
K.selBox = function(sel){ return opaqueBox(sel, 0, 0, sel.width, sel.height); };
/* 選取外面畫上斜紋暗影(tmp = 重複使用的畫布,跟畫布一樣大) */
K.selOverlay = function(ctx, sel, tmp, s){ var x = tmp.getContext('2d'), W = sel.width, H = sel.height, g = 14 / (s || 1), i;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(40,30,70,.32)'; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = g * 0.3; x.beginPath(); for(i = -H; i < W; i += g){ x.moveTo(i, 0); x.lineTo(i + H, H); } x.stroke();
  x.globalCompositeOperation = 'destination-out'; x.drawImage(sel, 0, 0); x.globalCompositeOperation = 'source-over'; ctx.drawImage(tmp, 0, 0); };
/* 把 c 的內容只留在選取裡;outside 給「選取外面要放回去的原圖」(沒給 = 外面變透明) */
K.selKeep = function(c, sel, before, tmp){ var x = c.getContext('2d'), t, tx; x.save(); x.globalCompositeOperation = 'destination-in'; x.drawImage(sel, 0, 0); x.restore();
  if(before){ t = tmp || document.createElement('canvas'); t.width = c.width; t.height = c.height; tx = t.getContext('2d'); tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, t.width, t.height); tx.drawImage(before, 0, 0); tx.globalCompositeOperation = 'destination-out'; tx.drawImage(sel, 0, 0); tx.globalCompositeOperation = 'source-over'; x.drawImage(t, 0, 0); } };
/* 用選取範圍剪下(跟 lassoCut 回傳一樣的格式) */
K.maskCut = function(layer, sel){
  var W = layer.width, H = layer.height, bb = opaqueBox(sel, 0, 0, W, H), tmp, tx, ob, pc, orig, lx;
  if(!bb) return null;
  tmp = document.createElement('canvas'); tmp.width = bb.w; tmp.height = bb.h; tx = tmp.getContext('2d');
  tx.drawImage(layer, bb.x, bb.y, bb.w, bb.h, 0, 0, bb.w, bb.h); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(sel, bb.x, bb.y, bb.w, bb.h, 0, 0, bb.w, bb.h); tx.globalCompositeOperation = 'source-over';
  ob = opaqueBox(tmp, 0, 0, bb.w, bb.h); if(!ob) return null;
  pc = document.createElement('canvas'); pc.width = ob.w; pc.height = ob.h; pc.getContext('2d').drawImage(tmp, ob.x, ob.y, ob.w, ob.h, 0, 0, ob.w, ob.h);
  orig = document.createElement('canvas'); orig.width = bb.w; orig.height = bb.h; orig.getContext('2d').drawImage(layer, bb.x, bb.y, bb.w, bb.h, 0, 0, bb.w, bb.h);
  lx = layer.getContext('2d'); lx.save(); lx.globalCompositeOperation = 'destination-out'; lx.drawImage(sel, 0, 0); lx.restore();
  return { F: K.floatMk(pc, bb.x + ob.x, bb.y + ob.y), orig: { c: orig, x: bb.x, y: bb.y } };
};
/* 吸色放大鏡(學 Procreate:吸色時手指旁邊出現一個圓環,外圈 = 吸到的顏色、內圈 = 原本的顏色) */
K.loupe = function(cx, cy, hex, old){ var e = document.getElementById('pk-loupe');
  if(!e){ e = document.createElement('div'); e.id = 'pk-loupe'; e.style.cssText = 'position:fixed;z-index:99996;width:13vmin;height:13vmin;margin:-17vmin 0 0 -6.5vmin;border-radius:50%;pointer-events:none;box-shadow:0 0 0 .35vmin #fff,0 0 0 .7vmin rgba(0,0,0,.35),0 .8vmin 2vmin rgba(0,0,0,.35);transition:opacity .25s'; document.body.appendChild(e); }
  e.style.left = cx + 'px'; e.style.top = cy + 'px'; e.style.opacity = '1';
  e.style.background = 'radial-gradient(circle,' + (old || hex) + ' 0 38%,#fff 38% 44%,' + hex + ' 44%)';
  clearTimeout(K._lpT); K._lpT = setTimeout(function(){ e.style.opacity = '0'; }, 700); };

/* ══ ★ v1.2.0(老師「PC 版用繪圖板+觸控筆:只能畫圖,但無法點擊所有功能鍵」)筆點按鈕保險 ══
   Windows 上 Chrome/Edge 把觸控筆的「點一下」當成觸控手勢:筆尖稍微晃一下(被當成要捲動)、或按得稍久(Windows Ink「按住 = 右鍵」)
   ⇒ 只送 pointerdown/pointerup(或 pointercancel),不送 click ⇒ 按鈕都沒反應(畫布自己聽 pointer 事件,所以畫圖正常)。
   修法:只管 pointerType === 'pen'。筆在同一個可按的東西上按下又放開(移動 < 18px、2 秒內),80ms 內沒等到真的 click ⇒ 我們替它補按一下;
   補按之後 0.8 秒內同一個目標又來真的 click ⇒ 吃掉(不會按兩次)。畫布、輸入框、滑桿、下拉選單不補(它們自己聽 pointer 事件)。
   滑鼠、手指完全不受影響。 */
/* ★ v1.2.5 這個觸碰/點擊是不是觸控筆自己的:筆正按著、或 0.8 秒內剛按過,而且位置在筆尖 48px 內;我們補按的點擊(_mgPen)也算 */
K.penLast = null;
K.penOwn = function(x, y, e){ var d = K.penLast; if(e && (e._mgPen || e.pointerType === 'pen')) return true; if(!d || x == null) return false;
  if(Date.now() - d.t > (d.down ? 4000 : 800)) return false; return Math.abs(x - d.x) + Math.abs(y - d.y) < 48; };
K.penTap = (function(){
  var P = null, synT = null, synAt = 0, synX = -1e9, synY = -1e9;
  function skip(t){ var tg = t && t.tagName, ty; if(!tg) return true; tg = tg.toUpperCase();
    if(tg === 'CANVAS' || tg === 'TEXTAREA' || tg === 'SELECT' || tg === 'OPTION' || tg === 'HTML' || tg === 'BODY') return true;
    if(tg === 'INPUT'){ ty = String(t.type || '').toLowerCase(); return !(ty === 'checkbox' || ty === 'radio' || ty === 'button' || ty === 'submit' || ty === 'color' || ty === 'file'); }
    return !!t.isContentEditable; }
  function bigCv(t){ var cs = t.getElementsByTagName ? t.getElementsByTagName('canvas') : [], i; for(i = 0; i < cs.length && i < 30; i++){ if((cs[i].offsetWidth || 0) > 300) return true; } return false; }   /* 圖層縮圖這種小畫布不算 */
  function hasData(t){ var a = t.attributes, i; if(!a) return false; for(i = 0; i < a.length; i++){ if(a[i].name.indexOf('data-') === 0) return true; } return false; }
  /* 可以按的東西:按鈕/連結/標籤/勾選框、有 onclick、role=button,或帶 data-* 的格子(圖層列、色票、選項卡都是 data-* + 外層代理 click);
     碰到畫布或「裡面有畫布的大框」就停(那是畫畫區,不補按) */
  function hot(t){ var n = 0; while(t && t.nodeType === 1 && n < 8){ var tg = t.tagName.toUpperCase();
      if(tg === 'BUTTON' || tg === 'A' || tg === 'LABEL' || tg === 'SUMMARY' || tg === 'INPUT' || t.onclick || t.getAttribute('role') === 'button') return t;
      if(tg === 'CANVAS' || bigCv(t)) return null;
      if(hasData(t)) return t;
      t = t.parentNode; n++; } return null; }
  function contains(a, b){ return !!(a && b && (a === b || (a.contains && a.contains(b)))); }
  function fire(el, x, y){ var ev; synAt = Date.now(); synT = el; synX = x; synY = y;   /* ★ v1.3.0 記住補按位置 */
    try{ ev = new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0, detail: 1 }); ev._mgPen = 1; el.dispatchEvent(ev); }catch(_){ try{ el.click(); }catch(_2){} } }
  function settle(e, cancelled){ var d = P; if(!d || e.pointerId !== d.id) return; P = null;
    if(cancelled || d.down.defaultPrevented && d.touch) return;
    if(Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 18 || Date.now() - d.t > 2000) return;
    var up = document.elementFromPoint(e.clientX, e.clientY) || e.target;
    if(!contains(d.h, up)) return;
    d.wait = setTimeout(function(){ if(d.got || document.hidden || !d.h.isConnected || d.h.disabled || e.defaultPrevented && d.touch) return;
      if(!contains(d.h, document.elementFromPoint(e.clientX, e.clientY))) return;
      fire(d.t0.isConnected ? d.t0 : d.h, e.clientX, e.clientY);
    }, d.touch ? 350 : 80);
    d.ux = e.clientX; d.uy = e.clientY; K._ptLast = d; }
  if(typeof document === 'undefined' || document._mgpkPenTap) return { on: false };
  document._mgpkPenTap = 1;
  /* ★ v1.2.5 記住筆最後在哪裡按/放(K.penOwn 用):Windows 上 Chrome/Edge 的繪圖板筆常會「順便」送出觸控事件、或點擊被標成觸控,
     面板防手掌(K.palmGuard、美術設計師 palmBind)以為是手掌 ⇒ 擋掉 ⇒ 筆點左右面板沒反應。筆尖附近、剛按過的觸碰一律當成筆自己的。 */
  function penMark(e, dn){ if(e.pointerType !== 'pen') return; K.penLast = { x: e.clientX, y: e.clientY, t: Date.now(), down: dn }; }
  document.addEventListener('pointerdown', function(e){ penMark(e, true); }, true);
  document.addEventListener('pointerup', function(e){ penMark(e, false); }, true);
  document.addEventListener('pointercancel', function(e){ penMark(e, false); }, true);
  // 繪圖板可能回報成滑鼠或觸控。工坊內只補同一控制項的短按，不補拖曳、取消或被擋的手掌。
  document.addEventListener('pointerdown', function(e){
    var art = e.target.closest && e.target.closest('#art-cv'), pen = e.pointerType === 'pen';
    if(P && e.pointerId !== P.id && e.pointerType === 'touch' && P.pen && Date.now()-P.t<2000) return;
    P = null; synT = null;
    if((!pen && !art) || e.isPrimary === false || e.button > 0 || skip(e.target)) return;
    var h = hot(e.target); if(!h || h.disabled) return;
    if(!pen && !h.closest('button,[role="button"],[onclick],[data-tool],[data-wur],[data-c],[data-sw],[data-vis],[data-ly]')) return;
    P = { id:e.pointerId, x:e.clientX, y:e.clientY, t:Date.now(), t0:e.target, h:h, got:false,
          down:e, pen:pen, touch:e.pointerType === 'touch' };
  }, true);
  document.addEventListener('pointermove', function(e){
    if(!P || P.id !== e.pointerId) return;
    if(Math.abs(e.clientX-P.x)+Math.abs(e.clientY-P.y)>18) P=null;
  }, true);
  document.addEventListener('pointerup', function(e){ settle(e, false); }, true);
  document.addEventListener('pointercancel', function(e){ settle(e, true); }, true);
  function clearTap(){ P = synT = K.penLast = null; if(K._ptLast) clearTimeout(K._ptLast.wait); K._ptLast = null; }
  window.addEventListener('blur',clearTap);
  document.addEventListener('visibilitychange',function(){ if(document.hidden) clearTap(); });
  document.addEventListener('click', function(e){
    if(e._mgPen) return;
    // 原生 click 或控制項自行觸發 click 都取消待補按，鍵盤操作不被去重邏輯攔截。
    if(!e.isTrusted || e.detail === 0){
      if(K._ptLast && contains(K._ptLast.h,e.target)) K._ptLast.got=true;
      return;
    }
    if(P && contains(P.h, e.target)) P.got = true;
    /* ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)觸控筆偶爾按兩次 — 根因:面板按一下常會整個重畫(innerHTML),
       遲到的真 click 落在「新的」按鈕上,跟補按的舊按鈕沒有包含關係 ⇒ 沒被認出來 ⇒ 又按一次。
       改成:①真 click 跟筆放開處 ±12px 內也算「真的有來」(不補)②補按後 0.8 秒內、同位置 ±12px(或同一個按鈕)的真 click 一律吃掉(不只吃一次) */
    var d = K._ptLast, nearD = d && d.ux != null && Math.abs(e.clientX - d.ux) <= 12 && Math.abs(e.clientY - d.uy) <= 12;
    if(d && !d.got && (nearD || contains(d.h, e.target) || contains(e.target, d.t0))){ d.got = true; clearTimeout(d.wait); }   /* 真的 click 有來 ⇒ 不補 */
    if(synT && Date.now() - synAt < 800 && ((Math.abs(e.clientX - synX) <= 12 && Math.abs(e.clientY - synY) <= 12) || contains(synT, e.target) || contains(e.target, synT))){ e.stopPropagation(); e.preventDefault(); }   /* 補按過了,遲到的真 click 吃掉 */
  }, true);
  /* Windows Ink 筆按住會跳右鍵選單:在按鈕上不要跳 */
  document.addEventListener('contextmenu', function(e){ if(e.pointerType === 'pen' || (P && Date.now() - P.t < 3000)){ if(hot(e.target)) e.preventDefault(); } }, true);
  return { on: true };
})();
/* ══ ★ 2026-12-25(老師「所有調整大小的視窗都不可以蓋住畫布」)K.dock(host, area, onRe):畫布區以外的停靠區,美術設計師與自由創作共用 ══
   · T = 畫布上方一條(顯示比例、旋轉);B = 畫布下方一條(選取、臨界值):有東西時把畫布區上下縮小讓位(area 的 margin),不疊在畫布上。
   · L = 左側(調整、變形、圖層透明度、骨架大小…):疊在左邊工具面板上;左邊沒有面板(直向、收合、隱藏介面)⇒ 自動改放 B。
   · onRe(做版面變動的函式):呼叫端可在畫布區大小改變前後保持目前的顯示比例。 */
K.dock = function(host, area, onRe){
  var D = {}, dead = false, busy = false, raf = 0, mo = null, ro = null, mt = 0, mb = 0, xl = 0;
  if(!document.getElementById('mgpk-dock-css')){ var st = document.createElement('style'); st.id = 'mgpk-dock-css';
    st.textContent = '.mgpk-dk{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;-webkit-overflow-scrolling:touch}.mgpk-dk:empty{display:none!important}'
      + '.mgpk-dkT{z-index:9;flex-wrap:wrap;gap:.5vmin 1vmin;padding:.5vmin .6vmin}.mgpk-dkT>*{position:static!important;transform:none!important;flex:0 1 auto;max-width:100%;box-sizing:border-box;flex-wrap:wrap;justify-content:center}.mgpk-dkT.tight .lb{display:none}'
      + '.mgpk-dkB{z-index:31;flex-direction:column;justify-content:flex-start;gap:.5vmin;padding:.5vmin .6vmin;overflow:auto}.mgpk-dkL{z-index:45;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:.6vmin;overflow:auto;touch-action:pan-y}'
      + '.mgpk-dkB>*,.mgpk-dkL>*{position:static!important;transform:none!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;max-width:100%!important;max-height:none!important;box-sizing:border-box;flex:0 0 auto}'
      + '.mgpk-dkL>*{width:100%!important;margin:0!important;justify-content:flex-start!important}.mgpk-dkL label{display:flex;align-items:center;gap:.6vmin;width:100%}.mgpk-dkL label input[type=range]{flex:1;min-width:0;width:auto!important}.mgpk-dk button{min-height:0}';
    (document.head || document.documentElement).appendChild(st); }
  function mk(c){ var e = document.createElement('div'); e.className = 'mgpk-dk ' + c; e.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); }); host.appendChild(e); return e; }
  D.T = mk('mgpk-dkT'); D.B = mk('mgpk-dkB'); D.L = mk('mgpk-dkL');
  function css(e, o){ var k; for(k in o){ if(o.hasOwnProperty(k) && e.style[k] !== o[k]) e.style[k] = o[k]; } }
  function move(from, to, only){ var a = [], i; for(i = 0; i < from.children.length; i++){ if(!only || from.children[i]._dkL) a.push(from.children[i]); } for(i = 0; i < a.length; i++) to.appendChild(a[i]); }
  D.pos = function(){
    if(dead || busy || !host.parentNode) return; busy = true;
    try{ var hr = host.getBoundingClientRect(), r = area.getBoundingClientRect(), vm = Math.min(window.innerWidth, window.innerHeight) / 100, left = r.left - hr.left, top = r.top - hr.top - mt, H = r.height + mt + mb, W = r.width, wide, t, b, kids, i, tight = false;
      if(W < 2 || H < 2) return;
      wide = left >= Math.max(150, 22 * vm);
      if(wide) move(D.B, D.L, true); else move(D.L, D.B, false);
      css(D.T, { left: left + 'px', top: top + 'px', width: W + 'px' });
      if(D.T.firstChild){ D.T.classList.remove('tight'); kids = D.T.children; for(i = 1; i < kids.length; i++){ if(kids[i].offsetHeight && kids[i].offsetTop > kids[0].offsetTop + kids[0].offsetHeight / 2) tight = true; } if(tight) D.T.classList.add('tight'); }
      css(D.B, { left: left + 'px', width: W + 'px', maxHeight: Math.round(H * 0.5) + 'px' });
      t = D.T.offsetHeight; b = D.B.offsetHeight;
      css(D.B, { top: (top + H - b) + 'px' });
      css(D.L, { left: Math.round(.6 * vm) + 'px', top: Math.round(top + .6 * vm) + 'px', width: Math.round(left - 1.2 * vm) + 'px', maxHeight: Math.round(H - 1.2 * vm) + 'px' });
      if(t !== mt || b !== mb){ var go = function(){ mt = t; mb = b; area.style.marginTop = t + 'px'; area.style.marginBottom = b + 'px'; }; if(onRe) onRe(go); else go(); }
      D.mt = mt; D.mb = mb;
    }finally{ busy = false; } };
  D.soon = function(){ if(raf || dead) return; raf = requestAnimationFrame(function(){ raf = 0; D.pos(); }); };
  /* where:'L' 左側、'B' 畫布下方、'T' 畫布上方 */
  D.put = function(el, where){ el._dkL = where === 'L'; (where === 'T' ? D.T : where === 'L' ? D.L : D.B).appendChild(el); D.pos(); return el; };
  D.off = function(){ dead = true; if(K._dk === D) K._dk = null; if(ro) ro.disconnect(); if(mo) mo.disconnect(); window.removeEventListener('resize', D.soon); };
  try{ if(window.MutationObserver){ mo = new MutationObserver(D.soon); mo.observe(D.T, { childList: true }); mo.observe(D.B, { childList: true, subtree: true }); mo.observe(D.L, { childList: true }); } }catch(e1){}
  try{ if(window.ResizeObserver){ ro = new ResizeObserver(D.soon); ro.observe(D.T); ro.observe(D.B); ro.observe(area); ro.observe(host); } }catch(e2){}
  window.addEventListener('resize', D.soon);
  K._dk = D; return D; };
/* 圖層 ⋯ 選單放在右側面板裡(面板寬、貼著那一列),不伸到畫布上 */
K.menuIn = function(m, row, panel){
  /* ★ 2026-12-31(老師「圖層設定視窗會跑到畫面外」)① 電腦版整頁放大(zoom)時,量到的是放大後的位置、寫進 style 的卻會再放大一次 ⇒ 一律除以實際倍率 k
     ② iPad 直拿時那一列可能捲到面板外面 ⇒ 先夾回面板看得到的範圍,最後再夾一次,保證整個視窗在畫面裡 */
  var k = 1; try{ var mb0 = m.getBoundingClientRect().width; if(m.offsetWidth > 0 && mb0 > 0) k = mb0 / m.offsetWidth; }catch(e0){}
  var r0 = row.getBoundingClientRect(), p0 = panel.getBoundingClientRect(), H = window.innerHeight / k, W = window.innerWidth / k, p = { left: p0.left / k, top: p0.top / k, bottom: p0.bottom / k, width: p0.width / k },
    top = Math.max(4, p.top), bot = Math.min(H - 4, p.bottom), w = Math.min(W - 8, Math.max(120, p.width - 6)), h, y, x,
    r = { top: Math.min(bot, Math.max(top, r0.top / k)), bottom: Math.min(bot, Math.max(top, r0.bottom / k)) };
  m.style.width = Math.round(w) + 'px'; m.style.maxHeight = Math.round(Math.max(90, bot - top)) + 'px'; m.style.overflowY = 'auto'; h = m.offsetHeight;
  y = r.bottom + 2; if(y + h > bot) y = r.top - h - 2; if(y < top || y + h > bot) y = Math.max(top, bot - h);
  x = Math.max(4, Math.min(p.left + 3, W - w - 4));
  m.style.left = Math.round(x) + 'px'; m.style.top = Math.round(y) + 'px'; m.style.visibility = 'visible'; };
/* ══ ★ v1.2.2(2026-12-02 10:01・老師「IPAD 版的圖層調整透明度的長條太短無法調整,改成點了後浮現放大尺寸的透明度調節條」)══
   K.opPop({ find, label, min, max }):在螢幕下方浮出一條放大的調節條(滑桿高 12vmin、圓鈕 9vmin、左右 −/＋ 各 5%、大字顯示百分比、完成鈕),
   手指在 iPad 上好拉;點空白處或「完成」收起。它不自己改資料:每次拖動就把數值寫回圖層選單裡那根(隱藏的)原本滑桿並送出 input / change 事件,
   所以創藝工坊與美術設計師原本的處理(即時預覽、復原步驟、存檔)一行都不用改。find() 每次重新查那根滑桿(圖層選單重畫後也找得到)。 */
K.opPop = function(cfg){
  var old = document.getElementById('mgpk-oppop'), src, mn, mx, ov, rg, big, v0, tm, iv = 0, dk = K._dk;
  if(old && old.parentNode) old.parentNode.removeChild(old);
  src = cfg && cfg.find ? cfg.find() : null;
  if(!src) return false;
  mn = +cfg.min || 10; mx = +cfg.max || 100; v0 = clamp(Math.round(+src.value || mx), mn, mx);
  if(!document.getElementById('mgpk-oppop-css')){
    var st = document.createElement('style'); st.id = 'mgpk-oppop-css';
    st.textContent = '#mgpk-oppop{position:fixed;left:0;right:0;top:0;bottom:0;z-index:10020;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.16);font-family:inherit}'
      + '#mgpk-oppop .pc{width:min(94vw,900px);box-sizing:border-box;margin:0 0 max(3vmin,env(safe-area-inset-bottom));background:#fff8e1;color:#3a2f45;border:.6vmin solid #3a2f45;border-radius:3vmin;padding:2.4vmin 3vmin 2.8vmin;box-shadow:0 1vmin 4vmin rgba(0,0,0,.45);text-align:center}'
      + '#mgpk-oppop .tt{display:flex;align-items:center;justify-content:space-between;font-size:3.6vmin;font-weight:900;margin-bottom:1.6vmin}'
      + '#mgpk-oppop .tt b{font-size:7vmin;min-width:22vmin;text-align:right;color:#c0392b}'
      + '#mgpk-oppop .rw{display:flex;align-items:center;gap:2vmin}'
      + '#mgpk-oppop .rw button{flex:0 0 auto;width:11vmin;height:11vmin;min-height:0;border-radius:50%;border:.5vmin solid #3a2f45;background:#ffd45a;color:#3a2f45;font-size:6vmin;font-weight:900;line-height:1;padding:0;cursor:pointer}'
      + '#mgpk-oppop input[type=range]{flex:1;min-width:0;height:12vmin;margin:0;padding:0;background:transparent;-webkit-appearance:none;appearance:none;touch-action:none}'
      + '#mgpk-oppop input[type=range]::-webkit-slider-runnable-track{height:3.6vmin;border-radius:2vmin;background:linear-gradient(90deg,#e0d6c2,#3a2f45);border:.4vmin solid #3a2f45}'
      + '#mgpk-oppop input[type=range]::-moz-range-track{height:3.6vmin;border-radius:2vmin;background:linear-gradient(90deg,#e0d6c2,#3a2f45);border:.4vmin solid #3a2f45}'
      + '#mgpk-oppop input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:9vmin;height:9vmin;margin-top:-3.1vmin;border-radius:50%;background:#ffd45a;border:.6vmin solid #3a2f45;box-shadow:0 .4vmin 1.2vmin rgba(0,0,0,.4)}'
      + '#mgpk-oppop input[type=range]::-moz-range-thumb{width:9vmin;height:9vmin;border-radius:50%;background:#ffd45a;border:.6vmin solid #3a2f45;box-shadow:0 .4vmin 1.2vmin rgba(0,0,0,.4)}'
      + '#mgpk-oppop .ok{display:block;width:100%;margin-top:2vmin;min-height:0;height:10vmin;border-radius:2vmin;border:.5vmin solid #3a2f45;background:#7fd0ff;color:#123;font-size:4vmin;font-weight:900;cursor:pointer}'
      + '@media (orientation:landscape) and (max-height:520px){#mgpk-oppop .pc{width:min(80vw,900px);padding:1.4vmin 2.4vmin 1.8vmin}#mgpk-oppop .tt{margin-bottom:.6vmin;font-size:4vmin}#mgpk-oppop .tt b{font-size:7.5vmin}#mgpk-oppop .ok{height:9vmin;margin-top:1vmin}}'
      + '#mgpk-oppop.dk{display:block;background:none;z-index:auto}#mgpk-oppop.dk .pc{width:100%;margin:0;padding:1.4vmin 1.6vmin;border-width:.4vmin;border-radius:1.6vmin;box-shadow:0 .6vmin 1.6vmin rgba(0,0,0,.35)}#mgpk-oppop.dk .tt{font-size:max(13px,2.4vmin);margin-bottom:.4vmin}#mgpk-oppop.dk .tt b{font-size:max(20px,4.4vmin);min-width:0}#mgpk-oppop.dk .rw{flex-wrap:wrap;justify-content:space-between;gap:.6vmin}#mgpk-oppop.dk input[type=range]{order:-1;flex:1 0 100%;height:9vmin}#mgpk-oppop.dk .rw button{width:max(44px,8vmin);height:max(44px,8vmin);font-size:4.4vmin}#mgpk-oppop.dk .ok{margin-top:.8vmin;height:max(40px,7vmin);font-size:max(15px,2.8vmin)}.mgpk-dkB #mgpk-oppop.dk{width:100%}.mgpk-dkB #mgpk-oppop.dk .rw{flex-wrap:nowrap}.mgpk-dkB #mgpk-oppop.dk input[type=range]{order:0;flex:1 1 0}';
    (document.head || document.documentElement).appendChild(st);
  }
  function fire(el, name){
    if(!el) return;
    try{ el.dispatchEvent(new Event(name, { bubbles: true })); }catch(_){ try{ var e = document.createEvent('Event'); e.initEvent(name, true, true); el.dispatchEvent(e); }catch(_2){} }
  }
  function put(v, fin){
    var t;
    v = clamp(Math.round(v), mn, mx);
    rg.value = String(v); big.textContent = v + '%';
    t = cfg.find(); if(!t) return;
    t.value = String(v); fire(t, 'input'); if(fin) fire(t, 'change');
  }
  function close(){ clearTimeout(tm); clearInterval(iv); document.removeEventListener('pointerdown', outside, true); if(ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; }
  /* ★ 2026-12-25 停靠模式:點調節條外面 = 收起;那根滑桿不見了(選單收起、換圖層)也收起 */
  function outside(e){ if(ov && !contains2(ov, e.target)) close(); }
  function contains2(a, b){ while(b){ if(b === a) return true; b = b.parentNode; } return false; }
  ov = document.createElement('div'); ov.id = 'mgpk-oppop';
  ov.innerHTML = '<div class="pc"><div class="tt"><span>' + (cfg.label || '🔅 圖層透明度') + '</span><b>' + v0 + '%</b></div>'
    + '<div class="rw"><button type="button" data-d="-5" aria-label="少一點">−</button><input type="range" min="' + mn + '" max="' + mx + '" step="1" value="' + v0 + '" data-tw="64"><button type="button" data-d="5" aria-label="多一點">＋</button></div>'
    + '<button type="button" class="ok">✅ 完成</button></div>';
  rg = ov.querySelector('input'); big = ov.querySelector('.tt b');
  rg.addEventListener('input', function(){ put(+rg.value, false); });
  rg.addEventListener('change', function(){ fire(cfg.find(), 'change'); });
  ov.addEventListener('click', function(e){
    var t = e.target, d;
    if(t === ov){ close(); return; }
    if(t.className === 'ok'){ close(); return; }
    d = t.getAttribute && t.getAttribute('data-d');
    if(d != null){ put((+rg.value) + (+d), true); }
  });
  ov.addEventListener('pointerdown', function(e){ e.stopPropagation(); }, false);
  if(dk && dk.L.parentNode && dk.L.getClientRects){ ov.className = 'dk'; dk.put(ov, 'L'); setTimeout(function(){ if(ov) document.addEventListener('pointerdown', outside, true); }, 0); iv = setInterval(function(){ if(!ov || !ov.parentNode || !cfg.find()) close(); }, 400); }
  else document.body.appendChild(ov);
  try{ rg.setAttribute('data-tw', String(Math.round(Math.min(window.innerWidth || 800, window.innerHeight || 600) * 0.09))); }catch(_tw){}   /* 筆拖時圓鈕寬 = 9vmin */
  return true;
};
K.opPopClose = function(){ var o = document.getElementById('mgpk-oppop'); if(o && o.parentNode) o.parentNode.removeChild(o); };
/* ══ ★ v1.2.1(2026-11-25・老師「PC 版的繪圖板筆觸無法拖曳筆刷、透明度、粗細、圖層位置等」)筆拖滑桿保險 ══
   Windows 的 Chrome/Edge 把觸控筆的拖曳當成觸控手勢:滑桿在可以上下捲動的面板裡(touch-action:pan-y)或沒設 touch-action 時,
   筆一拖,瀏覽器就判定「要捲動」⇒ 送 pointercancel ⇒ 滑桿不動(手指在 iPad 上不受影響,因為 Safari 自己處理滑桿)。
   修法:只管 pointerType === 'pen' 在 <input type=range> 上按下 ⇒ 我們自己接手:抓住這支筆(setPointerCapture),
   依筆的水平位置換算數值、送出 input 事件(跟手拖一樣即時),放開送 change。另外所有滑桿加 touch-action:none,不讓筆被當成捲動。
   滑鼠、手指完全不受影響;停用中的滑桿不理。 */
/* ★ v1.4.22(2026-12-09・老師「如果學生在阿爾法鎖定的色彩區塊以外的地方嘗試畫圖,彈出提示『無法在鎖定色彩區以外的地方畫圖喔』」)
   K.lkOutside(圖層畫布, x, y):那一點是不是透明(= 鎖定色彩區以外);讀 1 個像素,呼叫端自己節流。K.lkTip(toast):3 秒內只提示一次。 */
K.lkOutside = function(cv, x, y){ try{ x = Math.floor(x); y = Math.floor(y); if(!cv || x < 0 || y < 0 || x >= cv.width || y >= cv.height) return true; return cv.getContext('2d').getImageData(x, y, 1, 1).data[3] < 8; }catch(e){ return false; } };
K.lkTip = function(toast){ var n = Date.now(); if(n - (K._lkTipAt || 0) < 3000) return; K._lkTipAt = n; try{ toast('🔒 無法在鎖定色彩區以外的地方畫圖喔'); }catch(e){} };
K.penRange = (function(){
  var R = null;
  if(typeof document === 'undefined' || document._mgpkPenRange) return { on: false };
  document._mgpkPenRange = 1;
  try{ var st = document.createElement('style'); st.id = 'mgpk-pen-range-css'; st.textContent = 'input[type=range]{touch-action:none}'; (document.head || document.documentElement).appendChild(st); }catch(_){}
  function isR(t){ return !!(t && t.tagName && t.tagName.toUpperCase() === 'INPUT' && String(t.type || '').toLowerCase() === 'range' && !t.disabled && !(t.hasAttribute && t.hasAttribute('data-vsl'))); }   /* ★ v1.4.2 直式滑桿(K.vs)自己處理筆 */
  /* ★ v1.4.21(2026-12-09・老師「筆刷還是會突然莫名變成100%」)筆碰到滑桿不再「點哪跳哪」:
     舊版筆一按下就把數值跳到筆尖位置(筆經過滑桿右半邊 = 突然變很大/100%),放開事件被系統吃掉時,之後畫畫筆往右移數值還會跟著跑。
     改成:① 按下不改值,要沿著滑桿左右拖超過 6px 才開始,依「拖了多少」加減(從原本的數值出發)
     ② 筆離開滑桿上下太遠 ⇒ 退回按下前的數值並結束 ③ 筆已經沒有接觸(沒按鍵、沒壓力)⇒ 當作放開 */
  function geo(el){ var rc = el.getBoundingClientRect(), mn = parseFloat(el.min), mx = parseFloat(el.max), stp = parseFloat(el.step);
    if(isNaN(mn)) mn = 0; if(isNaN(mx)) mx = 100; return { rc: rc, mn: mn, mx: mx, stp: stp, tw: parseFloat(el.getAttribute('data-tw')) || Math.min(rc.height || 16, 22, rc.width / 4) }; }
  function put(el, v){ var old = el.value; el.value = String(v);
    if(el.value !== old){ try{ el.dispatchEvent(new Event('input', { bubbles: true })); }catch(_){ try{ var e1 = document.createEvent('Event'); e1.initEvent('input', true, true); el.dispatchEvent(e1); }catch(_2){} } R.ch = true; } }
  function setFrom(el, x, y){
    var g = geo(el), rc = g.rc, v;
    if(!(rc.width > 4) || g.mx <= g.mn) return;
    if(y != null && (y < rc.top - Math.max(40, rc.height * 1.5) || y > rc.bottom + Math.max(40, rc.height * 1.5))){ if(R.go){ put(el, R.v0); R.go = false; } R.x0 = x; return; }   /* 離開滑桿太遠 ⇒ 退回 */
    if(!R.go){ if(Math.abs(x - R.x0) < 6) return; R.go = true; R.x0 = x; return; }
    v = R.n0 + (x - R.x0) / Math.max(1, rc.width - g.tw) * (g.mx - g.mn);
    if(!isNaN(g.stp) && g.stp > 0) v = g.mn + Math.round((v - g.mn) / g.stp) * g.stp;
    put(el, clamp(v, g.mn, g.mx)); }
  function fin(e){ if(!R || e.pointerId !== R.id) return; var d = R; R = null;
    try{ d.el.releasePointerCapture(e.pointerId); }catch(_){}
    if(d.ch){ try{ d.el.dispatchEvent(new Event('change', { bubbles: true })); }catch(_){ try{ var e2 = document.createEvent('Event'); e2.initEvent('change', true, true); d.el.dispatchEvent(e2); }catch(_2){} } } }
  document.addEventListener('pointerdown', function(e){
    if(e.pointerType !== 'pen' || (e.button && e.button !== 0) || !isR(e.target)) return;
    R = { id: e.pointerId, el: e.target, ch: false, x0: e.clientX, v0: e.target.value, n0: parseFloat(e.target.value) || 0, go: false };
    try{ e.target.setPointerCapture(e.pointerId); }catch(_){}
    if(e.cancelable) e.preventDefault();   /* 原生滑桿 + 捲動手勢都不要搶 */
    try{ e.target.focus({ preventScroll: true }); }catch(_f){} }, true);
  document.addEventListener('pointermove', function(e){ if(!R || e.pointerId !== R.id) return;
    if(e.pointerType === 'pen' && !(e.buttons & 1) && !(e.pressure > 0)){ fin(e); return; }   /* 筆已經離開螢幕(只是懸停)⇒ 放開 */
    if(e.cancelable) e.preventDefault(); setFrom(R.el, e.clientX, e.clientY); }, true);
  document.addEventListener('pointerup', fin, true);
  document.addEventListener('pointercancel', fin, true);
  document.addEventListener('lostpointercapture', function(e){ if(R && e.pointerId === R.id) fin(e); }, true);
  return { on: true };
})();
/* ══ ★ v1.4.2(2026-12-10・老師「自由創作的面板完全和美術設計師一樣就好了。再修:筆刷粗細和透明度改成直式常駐在畫布最左邊緣」)直式滑桿 K.vs ══
   兩個編輯器共用:K.vsHtml(o) 產生一條直式滑桿(上 = 大、下 = 小),K.vsBind(root) 綁定、K.vsSync(root) 依目前數值重畫(程式改了 .value 之後呼叫)。
   裡面還是一個真的 <input type=range data-vsl>(透明、蓋滿整條),所以 palmGuard 的滑桿閘門/防手掌照常作用;拖動由我們自己換算(不靠瀏覽器的直式滑桿,舊 iPad 也能用):
   滑鼠/手指/觸控筆 = 點哪跳哪、拖曳跟著走(v1.627.0 老師要求;手掌觸碰由 palmGuard 擋);滾輪也可以調。
   改值一律送 input 事件(放開送 change),呼叫端照原本的 oninput 接。 */
/* ══ ★ v1.627.0(2026-12-10・老師「參考圖新增『匯入』可以匯入裝置中的圖片作為參考圖。存檔時一律不包含參考圖」)匯入參考圖 K.lref ══
   ⚠ 鐵則:匯入的圖片只存在這台裝置的 IndexedDB(資料庫 mgpk_lref,跟作品/草稿/雲端同步完全分開),絕不放進存檔、草稿、雲端、投稿、縮圖、匯出。
   K.lrefPick(cb(blob, 檔名)):開檔案選擇(相簿/檔案),長邊縮到 ≤2048px 再交出來(iPad 記憶體安全)。
   K.lref.put(key, blob, 檔名) / get(key, cb(rec{b,n,t}|null)):這台裝置的參考圖;最多留 30 張,舊的自動刪。
   K.lrefWarn(toast, done):匯入時的說明(只存這台裝置+著作權提醒);勾「下次不再提醒」後只跳一行著作權提醒。 */
K.lref = (function(){ var DB = null, Q = [];
  function open(cb){ if(DB){ cb(DB); return; } if(Q.push(cb) > 1) return;
    try{ var rq = indexedDB.open('mgpk_lref', 1); rq.onupgradeneeded = function(){ try{ rq.result.createObjectStore('r'); }catch(_){} };
      rq.onsuccess = function(){ DB = rq.result; var q = Q; Q = []; q.forEach(function(f){ f(DB); }); };
      rq.onerror = function(){ var q = Q; Q = []; q.forEach(function(f){ f(null); }); }; }catch(e){ var q2 = Q; Q = []; q2.forEach(function(f){ f(null); }); } }
  function trim(db){ try{ var st = db.transaction('r', 'readwrite').objectStore('r'), a = []; st.openCursor().onsuccess = function(e){ var c = e.target.result; if(c){ a.push([c.key, (c.value && c.value.t) || 0]); c.continue(); return; }
      a.sort(function(x, y){ return y[1] - x[1]; }); for(var i = 30; i < a.length; i++){ try{ st.delete(a[i][0]); }catch(_){} } }; }catch(e){} }
  return { put: function(key, b, n, cb){ open(function(db){ if(!db){ if(cb) cb(false); return; } try{ var tx = db.transaction('r', 'readwrite'); tx.objectStore('r').put({ b: b, n: String(n || '').slice(0, 60), t: Date.now() }, key); tx.oncomplete = function(){ trim(db); if(cb) cb(true); }; tx.onerror = function(){ if(cb) cb(false); }; }catch(e){ if(cb) cb(false); } }); },
    get: function(key, cb){ open(function(db){ if(!db){ cb(null); return; } try{ var rq = db.transaction('r', 'readonly').objectStore('r').get(key); rq.onsuccess = function(){ cb(rq.result && rq.result.b ? rq.result : null); }; rq.onerror = function(){ cb(null); }; }catch(e){ cb(null); } }); },
    del: function(key){ open(function(db){ if(!db) return; try{ db.transaction('r', 'readwrite').objectStore('r').delete(key); }catch(e){} }); } }; })();
K.lrefPick = function(cb, onErr){ var ip = document.createElement('input'); ip.type = 'file'; ip.accept = 'image/*'; ip.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  ip.onchange = function(){ var f = ip.files && ip.files[0]; if(ip.parentNode) ip.parentNode.removeChild(ip); if(!f) return; K.lrefFromFile(f, cb, onErr); };
  document.body.appendChild(ip); ip.click(); };
K.lrefFromFile = function(f, cb, onErr){ var u = URL.createObjectURL(f), im = new Image();
  im.onload = function(){ var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 2048 / Math.max(w, h, 1)), c = document.createElement('canvas'), x, png = /png|gif|webp/i.test(f.type || '');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); x = c.getContext('2d'); if(!png){ x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    var done = function(b){ c.width = c.height = 1; if(b) cb(b, f.name || '參考圖'); else if(onErr) onErr(); };
    try{ c.toBlob(done, png ? 'image/png' : 'image/jpeg', 0.9); }catch(e){ if(onErr) onErr(); } };
  im.onerror = function(){ URL.revokeObjectURL(u); if(onErr) onErr(); }; im.src = u; };
K.lrefWarn = function(toast, done){ var SHORT = '©️ 網路上別人的圖只能參考練習,不可以描了當自己的作品投稿喔', nag = false;
  try{ nag = localStorage.getItem('mgpk_lref_nag') === '1'; }catch(e){}
  if(nag){ try{ toast(SHORT); }catch(e){} done(); return; }
  var o = document.createElement('div'); o.id = 'mgpk-lref-warn'; o.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(20,14,30,.55);display:flex;align-items:center;justify-content:center;font-family:inherit';
  o.innerHTML = '<div style="background:#fff9ef;color:#2b2335;border:.5vmin solid #3a2f45;border-radius:2vmin;padding:2vmin 2.6vmin;width:min(92vw,640px);max-height:90vh;overflow-y:auto;font-size:max(14px,2.2vmin);line-height:1.55;box-shadow:0 1vmin 3vmin rgba(0,0,0,.4)">'
    + '<div style="font-weight:900;font-size:1.25em;margin-bottom:.6em">📂 匯入參考圖之前,先看看這兩件事</div>'
    + '<div style="background:#e6f4ff;border-radius:1.2vmin;padding:.6em .8em;margin:.4em 0">① <b>參考圖只存在這台裝置</b>,存檔不會帶走。換一台平板或電腦,要<b>重新下載圖片再匯入</b>才看得到。</div>'
    + '<div style="background:#fff0d6;border-radius:1.2vmin;padding:.6em .8em;margin:.4em 0">② <b>版權提醒</b>:網路上別人的圖片有<b>著作權</b>,只能拿來<b>參考練習</b>。<br>🚫 不可以描圖後當成自己的作品投稿<br>🚫 不可以拿去賣或公開發表<br>✅ 投稿要用<b>自己畫的</b>;不確定能不能用,就問老師!</div>'
    + '<label style="display:flex;align-items:center;gap:.5em;margin:.7em 0;font-weight:700"><input type="checkbox" id="mgpk-lref-no" style="width:1.3em;height:1.3em"> 下次不再提醒(還是會有一行版權提醒)</label>'
    + '<div style="text-align:center"><button type="button" id="mgpk-lref-ok" style="font:inherit;font-weight:900;padding:.5em 1.6em;border-radius:1.4vmin;border:.4vmin solid #3a2f45;background:#ffd93b;color:#2b2335;cursor:pointer;min-height:0">我知道了</button></div></div>';
  function fin(){ try{ if($c && $c.checked) localStorage.setItem('mgpk_lref_nag', '1'); }catch(e){} if(o.parentNode) o.parentNode.removeChild(o); done(); }
  document.body.appendChild(o); var $c = o.querySelector('#mgpk-lref-no');
  o.querySelector('#mgpk-lref-ok').onclick = function(e){ e.stopPropagation(); fin(); };
  o.addEventListener('click', function(e){ if(e.target === o) fin(); });   /* 點外面 = 我知道了 */
  o.addEventListener('pointerdown', function(e){ e.stopPropagation(); }); };
K.vsCss = function(){ if(typeof document === 'undefined' || document.getElementById('mgpk-vs-css')) return; var st = document.createElement('style'); st.id = 'mgpk-vs-css';
  st.textContent = '.mgpk-vdock{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:1.2vmin;width:max(50px,6.6vmin);padding:1vmin 0 1.2vmin;box-sizing:border-box;background:rgba(0,0,0,.34);border-right:.3vmin solid rgba(255,255,255,.18);touch-action:none;-webkit-user-select:none;user-select:none;overflow:hidden;z-index:12}'
    + '.mgpk-vdock.off .mgpk-vs{opacity:.45}'
    + '.mgpk-vs{flex:1 1 0;min-height:0;max-height:40vh;display:flex;flex-direction:column;align-items:center;gap:.5vmin;width:100%;color:#fff;font-family:inherit}'
    + '.mgpk-vs .l{font-weight:900;font-size:max(11px,1.5vmin);line-height:1.1;white-space:nowrap;opacity:.95}.mgpk-vs .v{font-weight:900;font-size:max(11px,1.55vmin);line-height:1.1;color:#ffd45a;white-space:nowrap;min-height:1.1em;font-variant-numeric:tabular-nums}'
    + '.mgpk-vst{position:relative;flex:1 1 0;min-height:44px;width:max(32px,4.4vmin);border-radius:99px;background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 max(1.5px,.25vmin) rgba(255,255,255,.5);touch-action:none}'
    + '.mgpk-vst .f{position:absolute;left:30%;right:30%;bottom:max(3px,.4vmin);height:calc(var(--p,0) * (100% - max(30px,4vmin)) + max(12px,1.6vmin));border-radius:99px;background:linear-gradient(#ffd45a,#ff9f2a);pointer-events:none}'
    + '.mgpk-vst .b{position:absolute;left:50%;top:calc((1 - var(--p,0)) * (100% - max(30px,4vmin)));width:max(30px,4vmin);height:max(30px,4vmin);margin-left:calc(max(30px,4vmin) / -2);border-radius:50%;background:#fff;border:max(3px,.45vmin) solid #ffd45a;box-sizing:border-box;box-shadow:0 .3vmin .8vmin rgba(0,0,0,.45);pointer-events:none}'
    + '.mgpk-vs.op .mgpk-vst{background:linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.06))}'
    + '.mgpk-vst input{position:absolute;left:0;top:0;width:100%;height:100%;margin:0;padding:0;opacity:0;-webkit-appearance:none;appearance:none;background:transparent;writing-mode:vertical-lr;direction:rtl;touch-action:none;cursor:ns-resize}';
  (document.head || document.documentElement).appendChild(st); };
/* o: { id 滑桿 id, vid 數值顯示 id, lid 標題 id, label 標題, val 顯示文字, min, max, step, value, cls 額外 class, title } */
K.vsHtml = function(o){ K.vsCss(); var mn = o.min == null ? 0 : o.min, mx = o.max == null ? 100 : o.max, v = o.value == null ? mn : o.value, p = mx > mn ? clamp((v - mn) / (mx - mn), 0, 1) : 0;
  return '<div class="mgpk-vs' + (o.cls ? ' ' + o.cls : '') + '"' + (o.title ? ' title="' + o.title + '"' : '') + '><span class="l"' + (o.lid ? ' id="' + o.lid + '"' : '') + '>' + (o.label || '') + '</span>'
    + '<div class="mgpk-vst" style="--p:' + p + '"><i class="f"></i><i class="b"></i><input type="range" data-vsl="1"' + (o.id ? ' id="' + o.id + '"' : '') + ' min="' + mn + '" max="' + mx + '" step="' + (o.step || 1) + '" value="' + v + '" aria-label="' + String(o.label || '').replace(/<[^>]*>/g, ' ').replace(/["<>&]/g, '') + '" tabindex="-1"></div>'
    + '<b class="v"' + (o.vid ? ' id="' + o.vid + '"' : '') + '>' + (o.val == null ? v : o.val) + '</b></div>'; };
K.vsSyncOne = function(el){ if(!el || !el.parentNode) return; var mn = parseFloat(el.min), mx = parseFloat(el.max), v = parseFloat(el.value); if(isNaN(mn)) mn = 0; if(isNaN(mx)) mx = 100; if(isNaN(v)) v = mn;
  el.parentNode.style.setProperty('--p', String(mx > mn ? clamp((v - mn) / (mx - mn), 0, 1) : 0)); };
K.vsSync = function(root){ try{ var q = (root || document).querySelectorAll('input[data-vsl]'), i; for(i = 0; i < q.length; i++) K.vsSyncOne(q[i]); }catch(e){} };
K.vsBind = function(root){ var q, i; try{ q = (root || document).querySelectorAll('input[data-vsl]'); }catch(e){ return; } for(i = 0; i < q.length; i++) one(q[i]);
  function one(el){ if(el._vsB) return; el._vsB = 1; var R = null;
    function g(){ var rc = el.getBoundingClientRect(), mn = parseFloat(el.min), mx = parseFloat(el.max), stp = parseFloat(el.step), th = Math.min(rc.width, rc.height / 3);
      if(isNaN(mn)) mn = 0; if(isNaN(mx)) mx = 100; return { rc: rc, mn: mn, mx: mx, stp: stp > 0 ? stp : 1, th: th }; }
    function put(v){ var G = g(), old = el.value; v = G.mn + Math.round((clamp(v, G.mn, G.mx) - G.mn) / G.stp) * G.stp; el.value = String(v);
      if(el.value !== old){ try{ el.dispatchEvent(new Event('input', { bubbles: true })); }catch(_){ try{ var e1 = document.createEvent('Event'); e1.initEvent('input', true, true); el.dispatchEvent(e1); }catch(_2){} } if(R) R.ch = true; }
      K.vsSyncOne(el); }
    function abs(y){ var G = g(), h = Math.max(1, G.rc.height - G.th); put(G.mn + (G.rc.bottom - G.th / 2 - y) / h * (G.mx - G.mn)); }
    function fin(e){ if(!R || (e && e.pointerId !== R.id)) return; var d = R; R = null; try{ el.releasePointerCapture(d.id); }catch(_){}
      if(d.ch){ try{ el.dispatchEvent(new Event('change', { bubbles: true })); }catch(_){} } K.vsSyncOne(el); }
    el.addEventListener('pointerdown', function(e){ if(e.button && e.button !== 0) return; if(e.cancelable) e.preventDefault(); e.stopPropagation();
      R = { id: e.pointerId, typ: e.pointerType || 'mouse', y0: e.clientY, n0: parseFloat(el.value) || 0, go: false, ch: false };
      try{ el.setPointerCapture(e.pointerId); }catch(_){}
      R.go = true; abs(e.clientY); });   /* ★ v1.627.0(老師「點直式滑桿的軌道就跳到那裡」)滑鼠/手指/筆都一樣:點哪跳哪,接著拖曳跟著走(手掌已被 palmGuard 在捕捉階段擋掉) */
    el.addEventListener('pointermove', function(e){ if(!R || e.pointerId !== R.id) return;
      if(R.typ === 'pen' && !(e.buttons & 1) && !(e.pressure > 0)){ fin(e); return; }   /* 筆已經離開螢幕(只是懸停)⇒ 放開 */
      if(e.cancelable) e.preventDefault();
      abs(e.clientY); });
    el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin); el.addEventListener('lostpointercapture', fin);
    el.addEventListener('touchstart', function(e){ if(e.cancelable) e.preventDefault(); }, { passive: false });   /* iOS:不要原生滑桿、不要捲動 */
    el.addEventListener('wheel', function(e){ if(e.cancelable) e.preventDefault(); e.stopPropagation(); var G = g(), d = e.deltaY < 0 ? 1 : -1; put((parseFloat(el.value) || 0) + d * Math.max(G.stp, Math.round((G.mx - G.mn) / 40))); }, { passive: false });
    el.addEventListener('input', function(){ K.vsSyncOne(el); });
    el.addEventListener('focus', function(){ try{ el.blur(); }catch(_){} });   /* 不留鍵盤焦點(快捷鍵照常) */
    K.vsSyncOne(el); } };
/* ══ ★ v1.2.4(2026-12-02 11:51~11:55・老師「美術設計師和自由創作在 iPad 使用多視窗功能時,會失去復原的快捷功能」「連點左上角的復原按鈕似乎都沒效」)══
   根因:iPadOS 26 的「視窗化 App」(分割/多視窗)會在視窗左上角疊一組系統視窗按鈕(關閉/縮小/全螢幕),視窗頂端也是系統拖曳視窗的區域,
   網頁的 env(safe-area-inset-top/left) 卻是 0 ⇒ 上方工具列靠左、靠上的按鈕被系統先接走(按了沒反應);
   多視窗時系統多工手勢也會先搶多指觸碰,常把兩指/三指輕點改送「取消」(pointercancel/touchcancel),舊判斷只認正常放開 ⇒ 不復原。
   ① K.winCtl:偵測 iPad 視窗化(視窗寬高不是整個螢幕)⇒ <html> 加 class mg-ipwin,兩個編輯器的上方工具列往下、往右讓開系統按鈕,
      畫布左下角多一組 ↶ ↷ 浮動鈕(.mgpk-wur,只在多視窗時出現)。回到全螢幕自動恢復。網址 ?ipwin=1/0 或 localStorage mg_ipwin '1'/'0' 可強制開關(實機調整用)。
   ② K.multiTap:用原生 touch 事件另外數手指的備用兩指/三指輕點判斷,被系統「取消」也照算(沒移動、0.35 秒內);
      編輯器自己的 pointer 判斷照留,兩條路用 K.tapOnce(手勢開始時間)去重,同一次輕點只執行一次。 */
K.winCtl = (function(){
  var de = document.documentElement, W = { on: false }, css = null, tmr = 0;
  function force(){ var m = /[?&]ipwin=([01])/.exec(location.search || ''), v; if(m) return m[1]; try{ v = localStorage.getItem('mg_ipwin'); }catch(e){ v = null; } return v === '1' || v === '0' ? v : ''; }
  function isPad(){ var ua = navigator.userAgent || ''; return /iPad/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1); }
  function standalone(){ try{ return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || (window.matchMedia && matchMedia('(display-mode: fullscreen)').matches)); }catch(e){ return false; } }
  function calc(){ var f = force(), w = window.innerWidth || 0, h = window.innerHeight || 0, sw = screen.width || 0, sh = screen.height || 0, fh;
    if(f) return f === '1';
    if(!isPad() || !w || !sw) return false;
    if(Math.abs(w - sw) <= 2) fh = sh; else if(Math.abs(w - sh) <= 2) fh = sw; else return true;   /* 寬度不是螢幕任何一邊 ⇒ 分割/縮小視窗 */
    return standalone() && h < fh - 40;   /* 主畫面 App 全寬但高度明顯少 ⇒ 也是視窗(Safari 分頁有網址列,不用高度判斷) */ }
  function cssOn(){ if(css || !document.head) return; css = document.createElement('style'); css.id = 'mgpk-wc-css';
    css.textContent = 'html.mg-ipwin #dsg-ed .bar,html.mg-ipwin #art-cv .cvtop{padding-top:calc(1vmin + 22px)!important;padding-left:calc(1.4vmin + 96px + env(safe-area-inset-left))!important}'
      + '.mgpk-wur{display:none}html.mg-ipwin .mgpk-wur{display:flex;position:absolute;left:10px;bottom:10px;z-index:31;gap:10px;pointer-events:auto}'
      + 'html.mg-ipwin .mgpk-wur button{min-height:0!important;width:54px;height:54px;padding:0;border-radius:50%;border:3px solid #fff;background:rgba(43,35,53,.86);color:#fff;font:900 26px/1 sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.4);touch-action:manipulation;cursor:pointer}'
      + 'html.mg-ipwin .mgpk-wur button:active{transform:scale(.92)}';
    document.head.appendChild(css); }
  function apply(){ var on = calc(); cssOn(); W.on = on; if(on) de.className.indexOf('mg-ipwin') < 0 && (de.className += (de.className ? ' ' : '') + 'mg-ipwin');
    else de.className = de.className.replace(/(^|\s)mg-ipwin(?=\s|$)/g, ' ').replace(/^\s+|\s+$/g, ''); return on; }
  function soon(){ clearTimeout(tmr); tmr = setTimeout(apply, 150); setTimeout(apply, 700); }
  window.addEventListener('resize', soon); window.addEventListener('orientationchange', soon);
  if(window.visualViewport) try{ visualViewport.addEventListener('resize', soon); }catch(e){}
  W.check = apply; W.btns = function(){ return '<div class="mgpk-wur"><button type="button" data-wur="undo" title="復原">↶</button><button type="button" data-wur="redo" title="重做">↷</button></div>'; };
  apply(); return W;
})();
/* 同一次多指輕點只執行一次:t0 = 手勢開始時間(兩條路的開始時間差不到 0.15 秒算同一次) */
var tapT0 = -1e9, tapAt = -1e9;
K.tapOnce = function(t0){ var n = now(); if(Math.abs(t0 - tapT0) < 150 || n - tapAt < 150) return false; tapT0 = t0; tapAt = n; return true; };   /* 開始時間相近、或 0.15 秒內剛做過 ⇒ 同一次 */
/* K.multiTap({ el, skip(target) 不算的地方, begin() ⇒ 手勢開始時的狀態, fire(n, state, t0) }) */
K.multiTap = function(o){
  var el = o.el, G = null;
  if(!el || el._mgTap) return; el._mgTap = 1;
  function pos(t){ return { x: t.clientX, y: t.clientY }; }
  el.addEventListener('touchstart', function(e){ var i, t;
    if(!G || e.touches.length === e.changedTouches.length){ if(e.touches.length !== e.changedTouches.length) return; G = { t: now(), n: 0, mv: false, p: {}, bad: false, st: null }; try{ G.st = o.begin ? o.begin() : null; }catch(x){} }
    for(i = 0; i < e.changedTouches.length; i++){ t = e.changedTouches[i]; if(t.touchType === 'stylus' || (o.skip && o.skip(t.target))) G.bad = true; G.p[t.identifier] = pos(t); }
    G.n = Math.max(G.n, e.touches.length); }, { capture: true, passive: true });
  el.addEventListener('touchmove', function(e){ var i, t, p0; if(!G) return;
    for(i = 0; i < e.changedTouches.length; i++){ t = e.changedTouches[i]; p0 = G.p[t.identifier]; if(p0 && Math.abs(t.clientX - p0.x) + Math.abs(t.clientY - p0.y) > 16) G.mv = true; } }, { capture: true, passive: true });
  function end(e){ var g = G; if(!g || e.touches.length) return; G = null;
    if(!g.bad && !g.mv && g.n >= 2 && now() - g.t < 350) setTimeout(function(){ try{ o.fire(g.n, g.st, g.t); }catch(x){} }, 0); }   /* 等 pointer 那條路先跑完(它先執行就去重) */
  el.addEventListener('touchend', end, { capture: true, passive: true }); el.addEventListener('touchcancel', end, { capture: true, passive: true });
};
/* ══ ★ v1.3.0(2026-12-07・老師「創藝工坊全修，用 Procreate 的質量比較」)預測筆跡 ══
   iPad Safari 沒有 getPredictedEvents ⇒ 自己用最後 2~3 點的速度往前推 ms 毫秒(預設 8ms),只畫在每幀重畫的預覽上,不寫進圖層。
   K.predict(points, ms) points = [{x,y,t}, …](t = 毫秒,至少 2 點,用最後 3 點)⇒ 回傳 [{x,y}](0 或 1 點)
   K.predictor() ⇒ { add(x,y,t), get(ms), reset() } 自己記最後 4 點,比較好接。轉急彎、停住、點太舊(> 50ms)時不預測。 */
K.predict = function(P, ms){
  var n = P ? P.length : 0, a, b, c, dt1, dt2, vx, vy, v2x, v2y, L, mx, my, lim, cosA;
  ms = ms == null ? 8 : ms; if(n < 2) return [];
  b = P[n - 2]; c = P[n - 1]; a = n >= 3 ? P[n - 3] : null;
  dt1 = (c.t || 0) - (b.t || 0); if(!(dt1 > 0.5) || dt1 > 50) return [];
  vx = (c.x - b.x) / dt1; vy = (c.y - b.y) / dt1;
  if(a){ dt2 = (b.t || 0) - (a.t || 0);
    if(dt2 > 0.5 && dt2 < 50){ v2x = (b.x - a.x) / dt2; v2y = (b.y - a.y) / dt2;
      L = Math.sqrt(vx * vx + vy * vy) * Math.sqrt(v2x * v2x + v2y * v2y); cosA = L > 1e-9 ? (vx * v2x + vy * v2y) / L : 1;
      if(cosA < 0.5) return [];   /* 轉角大於 60°:不猜 */
      vx = vx * 0.65 + v2x * 0.35; vy = vy * 0.65 + v2y * 0.35; } }
  mx = vx * ms; my = vy * ms; L = Math.sqrt(mx * mx + my * my);
  if(L < 0.3) return [];
  lim = Math.min(40, Math.max(2, Math.sqrt((c.x - b.x) * (c.x - b.x) + (c.y - b.y) * (c.y - b.y)) * 1.5));   /* 最多推「上一段 1.5 倍」且 ≤ 40 */
  if(L > lim){ mx *= lim / L; my *= lim / L; }
  return [{ x: c.x + mx, y: c.y + my }];
};
K.predictor = function(){ var R = { p: [] };
  R.add = function(x, y, t){ R.p.push({ x: x, y: y, t: t == null ? now() : t }); if(R.p.length > 4) R.p.shift(); };
  R.get = function(ms){ return K.predict(R.p, ms); };
  R.reset = function(){ R.p = []; };
  return R; };

/* ══ ★ v1.3.0 筆尖紋理(鉛筆、蠟筆顆粒)══ 不下載圖片:用可重播亂數現場產生 64×64 小貼圖(可無縫重複),
   K.grain(kind) ⇒ 64px canvas(alpha = 紙紋顆粒;'pencil' 細顆粒、'crayon' 粗顆粒+紙紋空洞)
   K.grainBrush({ kind, hex }) ⇒ { seg(ctx, a, b, w, al), dab(ctx, x, y, r, al), setColor(hex) }
   紋理用 createPattern 鋪滿、對齊畫布座標(像紙的紋路固定不動,跟 Procreate 的「顆粒:紋理化」一樣),同一個地方重複塗會慢慢補滿。 */
var grainC = {};
K.grain = function(kind){
  kind = kind === 'crayon' ? 'crayon' : 'pencil';
  if(grainC[kind]) return grainC[kind];
  var S = 64, c = document.createElement('canvas'), x, id, d, i, j, o, rnd = K.rng(kind === 'crayon' ? 7331 : 4242), cell = 8, G = 64 / cell, vn = [], a, u, v, i0, j0, t;
  c.width = c.height = S; x = c.getContext('2d'); id = x.createImageData(S, S); d = id.data;
  for(i = 0; i < G * G; i++) vn.push(rnd());
  function sm(q){ return q * q * (3 - 2 * q); }
  function val(px, py){ var fx = px / cell, fy = py / cell, ix = Math.floor(fx), iy = Math.floor(fy), tx = sm(fx - ix), ty = sm(fy - iy), x0 = ix % G, y0 = iy % G, x1 = (ix + 1) % G, y1 = (iy + 1) % G;
    var p00 = vn[y0 * G + x0], p10 = vn[y0 * G + x1], p01 = vn[y1 * G + x0], p11 = vn[y1 * G + x1]; return (p00 + (p10 - p00) * tx) + ((p01 + (p11 - p01) * tx) - (p00 + (p10 - p00) * tx)) * ty; }
  for(j = 0; j < S; j++){ for(i = 0; i < S; i++){ o = (j * S + i) * 4; u = rnd();
    if(kind === 'pencil'){ a = 0.35 + 0.65 * u; a = a * (0.75 + 0.25 * val(i, j)); }
    else { v = val(i, j) * 0.7 + val((i * 2) % S, (j * 2) % S) * 0.3; t = v * 0.8 + u * 0.35; a = t < 0.42 ? 0 : clamp((t - 0.42) / 0.25, 0, 1); }   /* 蠟筆:紙紋低的地方塗不到(留白點) */
    d[o] = d[o + 1] = d[o + 2] = 0; d[o + 3] = Math.round(255 * clamp(a, 0, 1)); } }
  x.putImageData(id, 0, 0); grainC[kind] = c; return c; };
K.grainBrush = function(o){
  o = o || {}; var B = { kind: o.kind === 'crayon' ? 'crayon' : 'pencil' }, tint = null, pat = null, patCtx = null, hex = null;
  B.setColor = function(h){ if(h === hex && tint) return; hex = h; var g = K.grain(B.kind), x;
    if(!tint){ tint = document.createElement('canvas'); tint.width = g.width; tint.height = g.height; }
    x = tint.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(g, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = h || '#000'; x.fillRect(0, 0, tint.width, tint.height); x.globalCompositeOperation = 'source-over'; pat = null; };
  function pattern(ctx){ if(!pat || patCtx !== ctx){ pat = ctx.createPattern(tint, 'repeat'); patCtx = ctx; } return pat; }
  B.dab = function(ctx, x, y, r, al){ var ga = ctx.globalAlpha; ctx.globalAlpha = clamp(al == null ? 1 : al, 0.02, 1); ctx.fillStyle = pattern(ctx); ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = ga; };
  B.seg = function(ctx, a, b, w, al){ var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy), r = Math.max(0.5, w / 2), sp = Math.max(0.6, r * (B.kind === 'crayon' ? 0.35 : 0.25)), n = Math.max(1, Math.ceil(d / sp)), i, u, ga = ctx.globalAlpha;
    ctx.globalAlpha = clamp(al == null ? 1 : al, 0.02, 1); ctx.fillStyle = pattern(ctx); ctx.beginPath();
    for(i = 1; i <= n; i++){ u = i / n; ctx.moveTo(a.x + dx * u + r, a.y + dy * u); ctx.arc(a.x + dx * u, a.y + dy * u, r, 0, Math.PI * 2); }
    ctx.fill(); ctx.globalAlpha = ga; };   /* 一段的圓點合成一條路徑一次填 ⇒ 同一段內不會重疊變深(像真的鉛筆一筆) */
  B.setColor(o.hex || '#000000');
  return B; };

/* ══ ★ v1.3.0 縮時錄影(骨架)══ K.timelapse({ src() → 要拍的 canvas(整張合成圖), w: 縮圖寬(預設 360), max: 最多幾格(預設 400), q: JPEG 品質(0.6) })
   .snap() 每畫完一筆/每一步呼叫(0.25 秒內重複呼叫只拍一次);格數滿了就「隔一格丟一格」,永遠保留從頭到尾的過程
   .count()  .frames() → dataURL 陣列  .play(canvasEl, fps, onEnd) → stop()  .clear()
   目前只存在記憶體(換頁就沒了);要存雲端或匯出影片之後再接(舊 iPad 不支援 MediaRecorder 錄 canvas,所以先用圖片格子)。 */
K.timelapse = function(o){
  o = o || {}; var T = { f: [] }, last = 0, cv = null, W = o.w || 360, MAX = o.max || 400, Q = o.q || 0.6;
  T.snap = function(force){ var c, x, h, t = now();
    if(!force && t - last < 250) return false; last = t;
    try{ c = o.src && o.src(); }catch(e){ c = null; } if(!c || !c.width) return false;
    if(!cv) cv = document.createElement('canvas'); h = Math.max(1, Math.round(c.height * W / c.width)); if(cv.width !== W || cv.height !== h){ cv.width = W; cv.height = h; }
    x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, h); x.drawImage(c, 0, 0, W, h);
    try{ T.f.push(cv.toDataURL('image/jpeg', Q)); }catch(e2){ return false; }
    if(T.f.length > MAX) T.f = T.f.filter(function(_, i){ return i % 2 === 0 || i === T.f.length - 1; });
    return true; };
  T.count = function(){ return T.f.length; };
  T.frames = function(){ return T.f.slice(); };
  T.clear = function(){ T.f = []; };
  T.play = function(el, fps, onEnd){ var i = 0, img = new Image(), x = el.getContext('2d'), tm = 0, dead = false;
    fps = fps || 15;
    function next(){ if(dead) return; if(i >= T.f.length){ if(onEnd) onEnd(); return; } img.onload = function(){ if(dead) return; x.clearRect(0, 0, el.width, el.height); x.drawImage(img, 0, 0, el.width, el.height); tm = setTimeout(next, 1000 / fps); }; img.src = T.f[i++]; }
    next(); return function(){ dead = true; clearTimeout(tm); }; };
  return T; };

/* ══ ★ v1.4.3(2026-12-10・老師「美術設計師所有功能都要同步做到自由創作」)🫠 液化引擎(共用)══
   跟美術設計師 v1.3.2「液化 2.0」同一套算法(位移場 + 單次 Catmull-Rom 取樣,推很多次也一樣清楚),搬進工具包讓自由創作也能用。
   b = { d: 液化前原圖 Uint8ClampedArray, w, h, fx, fy: Float32Array(w*h) 位移場 };呼叫端自己決定 b 什麼時候重記(圖層被別的工具改過)。
   K.liqField(b, cx, cy, R, mode, dx, dy, k, sp) 改位移場,回傳受影響方框;mode = push/cw/ccw/pinch/bulge/rec;k 強度 0~1;sp 擴散 0~1
   K.liqRender(img, b, bb, sp) 依位移場把方框 bb 從原圖重新取樣進 img(ImageData);K.liqUnion(a, b) 合併方框 */
K.LIQ_MODES = [['push', '👉', '推移'], ['cw', '↻', '順時針'], ['ccw', '↺', '逆時針'], ['pinch', '🤏', '收縮'], ['bulge', '🎈', '膨脹'], ['rec', '↩', '還原']];
var liqLutC = { key: '', a: null };
function liqLut(pw, k){ var key = pw.toFixed(3) + '|' + k.toFixed(3), a, i; if(liqLutC.key === key) return liqLutC.a;
  a = new Float32Array(1024); for(i = 0; i < 1024; i++) a[i] = Math.pow(i / 1023, pw) * k; liqLutC.key = key; liqLutC.a = a; return a; }
function liqEmpty(b){ if(b.et) return b.et; var W = b.w, H = b.h, tw = Math.ceil(W / 16), th = Math.ceil(H / 16), et = new Uint8Array(tw * th), d = b.d, x, y, t;
  for(t = 0; t < et.length; t++) et[t] = 1;
  for(y = 0; y < H; y++){ for(x = 0; x < W; x++){ if(d[(y * W + x) * 4 + 3]){ et[(y >> 4) * tw + (x >> 4)] = 0; x = ((x >> 4) + 1) * 16 - 1; } } }
  b.etw = tw; b.eth = th; b.et = et; return et; }
K.liqUnion = function(a, b){ if(!a) return b; if(!b) return a; var x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y), x1 = Math.max(a.x + a.w, b.x + b.w), y1 = Math.max(a.y + a.h, b.y + b.h); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
K.liqBase = function(img){ var n = img.width * img.height; return { d: new Uint8ClampedArray(img.data), w: img.width, h: img.height, fx: new Float32Array(n), fy: new Float32Array(n) }; };
K.liqField = function(b, cx, cy, R, mode, dx, dy, k, sp){
  var W = b.w, H = b.h, FX = b.fx, FY = b.fy, x0 = Math.max(0, Math.floor(cx - R)), y0 = Math.max(0, Math.floor(cy - R)), x1 = Math.min(W - 1, Math.ceil(cx + R)), y1 = Math.min(H - 1, Math.ceil(cy + R));
  if(x1 < x0 || y1 < y0) return null;
  var M = (mode === 'push' ? Math.ceil(Math.sqrt(dx * dx + dy * dy)) : Math.ceil(R * 0.3)) + 2,
    ex0 = Math.max(0, x0 - M), ey0 = Math.max(0, y0 - M), ex1 = Math.min(W - 1, x1 + M), ey1 = Math.min(H - 1, y1 + M), ew = ex1 - ex0 + 1, eh = ey1 - ey0 + 1,
    tx = new Float32Array(ew * eh), ty = new Float32Array(ew * eh), x, y, o, i, rx, ry, rr, r2 = R * R, f, a, qx, qy, ang, ca, sa, pw = 3 - 2 * sp, ix, iy, fx, fy, j, w00, w10, w01, w11, pcx, pcy;
  for(y = 0; y < eh; y++){ o = (ey0 + y) * W + ex0; tx.set(FX.subarray(o, o + ew), y * ew); ty.set(FY.subarray(o, o + ew), y * ew); }
  var MK = b.mk || (b.mk = new Uint8Array(W * H)), lut = liqLut(pw, k);
  for(y = y0; y <= y1; y++){ for(x = x0; x <= x1; x++){
    pcx = x + 0.5; pcy = y + 0.5; rx = pcx - cx; ry = pcy - cy; rr = rx * rx + ry * ry; if(rr >= r2) continue;
    f = lut[Math.round((1 - rr / r2) * 1023)]; if(f < 0.0005) continue;
    i = y * W + x; MK[i] = 1;
    if(mode === 'rec'){ a = 1 - Math.min(1, f * 1.6); FX[i] *= a; FY[i] *= a; continue; }
    if(mode === 'push'){ a = Math.min(1, f * 1.25); qx = pcx - dx * a; qy = pcy - dy * a; }
    else if(mode === 'cw' || mode === 'ccw'){ ang = (mode === 'cw' ? -1 : 1) * f * 0.35; ca = Math.cos(ang); sa = Math.sin(ang); qx = cx + rx * ca - ry * sa; qy = cy + rx * sa + ry * ca; }
    else if(mode === 'pinch'){ qx = cx + rx * (1 + f * 0.25); qy = cy + ry * (1 + f * 0.25); }
    else { qx = cx + rx * (1 - f * 0.2); qy = cy + ry * (1 - f * 0.2); }
    fx = qx - 0.5 - ex0; fy = qy - 0.5 - ey0; if(fx < 0) fx = 0; if(fy < 0) fy = 0; if(fx > ew - 1) fx = ew - 1; if(fy > eh - 1) fy = eh - 1;
    ix = Math.floor(fx); iy = Math.floor(fy); if(ix > ew - 2) ix = Math.max(0, ew - 2); if(iy > eh - 2) iy = Math.max(0, eh - 2); fx -= ix; fy -= iy;
    w00 = (1 - fx) * (1 - fy); w10 = fx * (1 - fy); w01 = (1 - fx) * fy; w11 = fx * fy; j = iy * ew + ix;
    FX[i] = qx - pcx + (ew > 1 && eh > 1 ? tx[j] * w00 + tx[j + 1] * w10 + tx[j + ew] * w01 + tx[j + ew + 1] * w11 : tx[j]);
    FY[i] = qy - pcy + (ew > 1 && eh > 1 ? ty[j] * w00 + ty[j + 1] * w10 + ty[j + ew] * w01 + ty[j + ew + 1] * w11 : ty[j]); } }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
};
K.liqRender = function(img, b, bb, sp){
  var W = b.w, H = b.h, S0 = b.d, D = img.data, FX = b.fx, FY = b.fy, soft = sp >= 0.8, x, y, i, p, dx, dy, sx, sy, ix, iy, tx, ty, wx = [0, 0, 0, 0], wy = [0, 0, 0, 0], m, n, px, py, q, w, A, R0, G0, B0, al, t2, t3;
  var MK = b.mk, ET = liqEmpty(b), tw = b.etw, th = b.eth, ta, tb, tc, td, xe = bb.x + bb.w, ye = bb.y + bb.h;
  if(bb.x < 0 || bb.y < 0 || xe > W || ye > H) return;
  for(y = bb.y; y < ye; y++){ for(x = bb.x; x < xe; x++){
    i = y * W + x; if(MK && !MK[i]) continue; if(MK) MK[i] = 0;
    p = i * 4; dx = FX[i]; dy = FY[i];
    if(dx > -0.002 && dx < 0.002 && dy > -0.002 && dy < 0.002){ D[p] = S0[p]; D[p + 1] = S0[p + 1]; D[p + 2] = S0[p + 2]; D[p + 3] = S0[p + 3]; continue; }
    sx = x + dx; sy = y + dy; ix = Math.floor(sx); iy = Math.floor(sy); tx = sx - ix; ty = sy - iy; A = R0 = G0 = B0 = 0;
    ta = (ix - 1) >> 4; tb = (ix + 2) >> 4; tc = (iy - 1) >> 4; td = (iy + 2) >> 4;
    if((ta < 0 || ta >= tw || tc < 0 || tc >= th || ET[tc * tw + ta]) && (tb < 0 || tb >= tw || tc < 0 || tc >= th || ET[tc * tw + tb]) &&
       (ta < 0 || ta >= tw || td < 0 || td >= th || ET[td * tw + ta]) && (tb < 0 || tb >= tw || td < 0 || td >= th || ET[td * tw + tb])){ D[p] = D[p + 1] = D[p + 2] = D[p + 3] = 0; continue; }
    if(soft){
      for(n = 0; n < 2; n++){ py = iy + n; if(py < 0 || py >= H) continue; for(m = 0; m < 2; m++){ px = ix + m; if(px < 0 || px >= W) continue;
        w = (m ? tx : 1 - tx) * (n ? ty : 1 - ty); q = (py * W + px) * 4; al = S0[q + 3] * w; A += al; R0 += S0[q] * al; G0 += S0[q + 1] * al; B0 += S0[q + 2] * al; } }
    } else {
      t2 = tx * tx; t3 = t2 * tx; wx[0] = (-t3 + 2 * t2 - tx) / 2; wx[1] = (3 * t3 - 5 * t2 + 2) / 2; wx[2] = (-3 * t3 + 4 * t2 + tx) / 2; wx[3] = (t3 - t2) / 2;
      t2 = ty * ty; t3 = t2 * ty; wy[0] = (-t3 + 2 * t2 - ty) / 2; wy[1] = (3 * t3 - 5 * t2 + 2) / 2; wy[2] = (-3 * t3 + 4 * t2 + ty) / 2; wy[3] = (t3 - t2) / 2;
      for(n = 0; n < 4; n++){ py = iy - 1 + n; if(py < 0 || py >= H) continue; for(m = 0; m < 4; m++){ px = ix - 1 + m; if(px < 0 || px >= W) continue;
        w = wx[m] * wy[n]; q = (py * W + px) * 4; al = S0[q + 3] * w; A += al; R0 += S0[q] * al; G0 += S0[q + 1] * al; B0 += S0[q + 2] * al; } }
    }
    if(A < 0.5){ D[p] = D[p + 1] = D[p + 2] = D[p + 3] = 0; continue; }
    D[p] = Math.round(R0 / A); D[p + 1] = Math.round(G0 / A); D[p + 2] = Math.round(B0 / A); D[p + 3] = A > 255 ? 255 : Math.round(A); } }
};
/* ══ ★ v1.4.3 毛筆、平頭麥克筆的筆頭(共用;跟美術設計師同樣的畫法)══
   K.inkSeg(ctx, a, b, r0, r1):從半徑 r0 漸變到 r1 的一串圓點(毛筆粗細由呼叫端依速度/筆壓算,畫得快變細、慢變粗)
   K.flatSeg(ctx, a, b, w):斜 45° 的扁筆頭掃過去(平頭麥克筆:橫畫粗、斜畫細);顏色用 ctx 目前的 fillStyle/strokeStyle */
K.inkSeg = function(ctx, a, b, r0, r1){ var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.ceil(d / Math.max(0.8, Math.min(r0, r1) * 0.5))), i, u;
  for(i = 1; i <= n; i++){ u = i / n; ctx.beginPath(); ctx.arc(a.x + dx * u, a.y + dy * u, Math.max(0.6, r0 + (r1 - r0) * u), 0, Math.PI * 2); ctx.fill(); } };
K.flatSeg = function(ctx, a, b, w){ var vx = Math.cos(-Math.PI / 4) * w / 2, vy = Math.sin(-Math.PI / 4) * w / 2, cap = ctx.lineCap;
  ctx.beginPath(); ctx.moveTo(a.x + vx, a.y + vy); ctx.lineTo(b.x + vx, b.y + vy); ctx.lineTo(b.x - vx, b.y - vy); ctx.lineTo(a.x - vx, a.y - vy); ctx.closePath(); ctx.fill();
  ctx.lineWidth = Math.max(0.6, w * 0.12); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(b.x + vx, b.y + vy); ctx.lineTo(b.x - vx, b.y - vy); ctx.stroke(); ctx.lineCap = cap; };

/* ══ ★ v1.4.4(2026-12-10・老師「設計師和自由創作功能雙向同步」)從創藝工坊搬來共用的筆頭(兩邊畫出來一樣)══
   K.dab(ctx, x, y, r, o):一顆圓點;o = { c 顏色 #rrggbb, soft 軟邊, wet 水彩水痕邊, grit 炭筆/粉彩顆粒碎點, rn 亂數 };透明度用 ctx.globalAlpha
   K.dabLine(ctx, a, b, w0, w1, o):從 a 到 b 一路蓋圓點(粗細 w0→w1),o 多 jitter 抖動、bb(x, y, r) 回報畫到哪裡
   K.lineFx(ctx, x0, y0, x1, y1, w, c, st, glow):一段線;st 有給 ⇒ 🌈 彩虹(st.hue 一路變色)、glow ⇒ ✨ 霓虹(外發光+白色芯)
   K.smudgeSeg(ctx, src, st, a, b, w0, w1, al, lk, hk, bb):👆 塗抹,把 src(作用圖層)筆下的顏色往前推;st 記住沾到的顏色(每一筆一個新的 {}),
     hk = { pre(x, y, D), post(x, y, D) } 選取範圍用(可省略),bb(x, y, r) 回報範圍 */
K.dab = function(ctx, x, y, r, o){ var g, c = o.c, rn, gi, ga, gr2, gs, a0;
  if(o.wet){ g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c + '99'); g.addColorStop(0.72, c + 'cc'); g.addColorStop(0.9, c); g.addColorStop(1, c + '00'); ctx.fillStyle = g; }
  else if(o.soft){ g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); ctx.fillStyle = g; } else ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if(o.grit){ rn = o.rn || Math.random; gs = Math.max(0.8, r * 0.18); a0 = ctx.globalAlpha; ctx.fillStyle = c; ctx.globalAlpha = Math.min(1, a0 * 2.2);
    for(gi = 0; gi < 4; gi++){ ga = rn() * Math.PI * 2; gr2 = r * (0.7 + rn() * 0.55); ctx.fillRect(x + Math.cos(ga) * gr2 - gs / 2, y + Math.sin(ga) * gr2 - gs / 2, gs, gs); } ctx.globalAlpha = a0; } };
K.dabLine = function(ctx, a, b, w0, w1, o){ var rnd = o.rn || Math.random, d = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)), n = Math.max(1, Math.ceil(d / Math.max(1, w1 * 0.22))), i, t, x, y, r;
  for(i = 1; i <= n; i++){ t = i / n; x = a.x + (b.x - a.x) * t; y = a.y + (b.y - a.y) * t; r = (w0 + (w1 - w0) * t) / 2;
    if(o.jitter){ x += (rnd() - 0.5) * r * o.jitter * 2; y += (rnd() - 0.5) * r * o.jitter * 2; r *= 0.5 + rnd() * 0.5; }
    K.dab(ctx, x, y, r, o); if(o.bb) o.bb(x, y, r); } };
K.lineFx = function(ctx, x0, y0, x1, y1, w, c, st, glow){ var col = c;
  if(st){ st.hue = ((st.hue || 0) + Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) * 0.9) % 360; col = 'hsl(' + Math.round(st.hue) + ',90%,55%)'; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if(glow){ ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = w * 2; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1, w * 0.35); }
  else { ctx.strokeStyle = col; ctx.lineWidth = w; }
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
K.smudgeSeg = function(ctx, src, st, p0, p1, w0, w1, al, lk, hk, bb){
  var d = Math.sqrt((p1.x - p0.x) * (p1.x - p0.x) + (p1.y - p0.y) * (p1.y - p0.y)), r, D2, n, i, t, x, y, bx, tx, mx, gr;
  r = Math.max(2, (w0 + w1) / 4); D2 = Math.ceil(r * 2) + 2;
  if(!st.smB || st.smB.width !== D2){ st.smB = document.createElement('canvas'); st.smB.width = st.smB.height = D2; st.smT = document.createElement('canvas'); st.smT.width = st.smT.height = D2;
    st.smM = document.createElement('canvas'); st.smM.width = st.smM.height = D2; mx = st.smM.getContext('2d'); gr = mx.createRadialGradient(D2 / 2, D2 / 2, 0, D2 / 2, D2 / 2, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); mx.fillStyle = gr; mx.fillRect(0, 0, D2, D2);
    bx = st.smB.getContext('2d'); bx.clearRect(0, 0, D2, D2); bx.drawImage(src, Math.round(p0.x - D2 / 2), Math.round(p0.y - D2 / 2), D2, D2, 0, 0, D2, D2); }
  bx = st.smB.getContext('2d'); tx = st.smT.getContext('2d');
  n = Math.max(1, Math.ceil(d / Math.max(1, r * 0.3)));
  for(i = 1; i <= n; i++){ t = i / n; x = Math.round(p0.x + (p1.x - p0.x) * t - D2 / 2); y = Math.round(p0.y + (p1.y - p0.y) * t - D2 / 2);
    tx.globalCompositeOperation = 'source-over'; tx.globalAlpha = 1; tx.clearRect(0, 0, D2, D2); tx.drawImage(st.smB, 0, 0); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(st.smM, 0, 0); tx.globalCompositeOperation = 'source-over';
    if(hk && hk.pre) hk.pre(x, y, D2);
    ctx.save(); ctx.globalAlpha = clamp(al, 0.05, 1); if(lk) ctx.globalCompositeOperation = 'source-atop'; ctx.drawImage(st.smT, x, y); ctx.restore();
    if(hk && hk.post) hk.post(x, y, D2);
    bx.globalAlpha = 0.22; bx.drawImage(src, x, y, D2, D2, 0, 0, D2, D2); bx.globalAlpha = 1;   /* 沾一點新的顏色 */
    if(bb) bb(x + D2 / 2, y + D2 / 2, D2 / 2); } };

/* ══ ★ v1.4.5(2026-12-10・老師「設計師和自由創作功能雙向同步」)繪圖輔助共用(從創藝工坊 v1.3.0 搬來,美術設計師也用同一支)══
   K.symT(mode, n, W, H):對稱輔助 'off'|'v' 左右|'h' 上下|'quad' 四向|'rad' 放射(n 份)⇒ 回傳一串座標轉換(第一個 = 原本那一筆)
   K.perspDir / K.perspProj:透視「線條吸附」— 起點 s 往 p 畫,挑最接近的透視線/垂直/水平方向,之後每一點投影到那條線上
   K.guideDraw(ctx, o):畫對稱軸、透視格線+消失點、三分法格線(o = { W, H, s 畫面倍率, sym, symN, persp, grid, hr 消失點半徑 });只畫在畫面上,不進作品
   K.rcMask(src, x, y, tol, all):🔁 換色的範圍(只看作用圖層;all = 整層顏色相近的都算,不用相連) */
K.symT = function(mode, n, W, H){ var a = [function(p){ return p; }], i, cx = W / 2, cy = H / 2;
  if(mode === 'v' || mode === 'quad') a.push(function(p){ return { x: W - p.x, y: p.y, p: p.p, k: p.k, t: p.t }; });
  if(mode === 'h' || mode === 'quad') a.push(function(p){ return { x: p.x, y: H - p.y, p: p.p, k: p.k, t: p.t }; });
  if(mode === 'quad') a.push(function(p){ return { x: W - p.x, y: H - p.y, p: p.p, k: p.k, t: p.t }; });
  if(mode === 'rad'){ for(i = 1; i < n; i++) (function(an){ var cs = Math.cos(an), sn = Math.sin(an); a.push(function(p){ var dx2 = p.x - cx, dy2 = p.y - cy; return { x: cx + dx2 * cs - dy2 * sn, y: cy + dx2 * sn + dy2 * cs, p: p.p, k: p.k, t: p.t }; }); })(i * Math.PI * 2 / n); }
  return a; };
K.perspDir = function(s, p, P0){ var mx = p.x - s.x, my = p.y - s.y, ml = Math.sqrt(mx * mx + my * my) || 1, cand = [{ x: 0, y: 1 }], vps = P0.m === 1 ? [P0.v[0]] : [P0.v[1], P0.v[2]], i, dxv, dyv, l, best = null, bd = -1, dd;
  if(P0.m === 1) cand.push({ x: 1, y: 0 });
  for(i = 0; i < vps.length; i++){ dxv = s.x - vps[i].x; dyv = s.y - vps[i].y; l = Math.sqrt(dxv * dxv + dyv * dyv); if(l > 2) cand.push({ x: dxv / l, y: dyv / l }); }
  for(i = 0; i < cand.length; i++){ dd = Math.abs((cand[i].x * mx + cand[i].y * my) / ml); if(dd > bd){ bd = dd; best = cand[i]; } }
  return best; };
K.perspProj = function(ps, p){ var u = ps.u, t = (p.x - ps.s.x) * u.x + (p.y - ps.s.y) * u.y; return { x: ps.s.x + u.x * t, y: ps.s.y + u.y * t }; };
K.perspNew = function(W, H){ return { m: 0, snap: true, v: [{ x: W / 2, y: H * 0.42 }, { x: W * 0.08, y: H * 0.42 }, { x: W * 0.92, y: H * 0.42 }] }; };
K.guideDraw = function(dx, o){
  var W = o.W, H = o.H, s = o.s || 1, lw = 2 / s, i, n, a, R = Math.max(W, H) * 2.2, P0 = o.persp || { m: 0 }, vp, sym = o.sym || 'off', q;
  if(sym !== 'off'){ dx.save(); dx.beginPath(); dx.rect(0, 0, W, H); dx.clip(); dx.strokeStyle = 'rgba(163,107,255,.6)'; dx.lineWidth = lw; if(dx.setLineDash) dx.setLineDash([10 / s, 8 / s]); dx.beginPath();
    if(sym === 'v' || sym === 'quad'){ dx.moveTo(W / 2, 0); dx.lineTo(W / 2, H); }
    if(sym === 'h' || sym === 'quad'){ dx.moveTo(0, H / 2); dx.lineTo(W, H / 2); }
    if(sym === 'rad'){ n = o.symN; for(i = 0; i < n; i++){ a = i * Math.PI * 2 / n - Math.PI / 2; dx.moveTo(W / 2, H / 2); dx.lineTo(W / 2 + Math.cos(a) * R, H / 2 + Math.sin(a) * R); } }
    dx.stroke(); dx.restore(); }
  if(P0.m){ dx.save(); dx.beginPath(); dx.rect(0, 0, W, H); dx.clip(); dx.lineWidth = lw * 0.7; dx.strokeStyle = 'rgba(47,125,225,.38)';
    var vps = P0.m === 1 ? [P0.v[0]] : [P0.v[1], P0.v[2]];
    dx.beginPath(); for(q = 0; q < vps.length; q++){ vp = vps[q]; n = 28; for(i = 0; i < n; i++){ a = i * Math.PI * 2 / n; dx.moveTo(vp.x, vp.y); dx.lineTo(vp.x + Math.cos(a) * R, vp.y + Math.sin(a) * R); } }
    if(P0.m === 2){ for(i = 1; i < 12; i++){ dx.moveTo(W * i / 12, 0); dx.lineTo(W * i / 12, H); } }
    dx.stroke();
    dx.strokeStyle = 'rgba(255,90,60,.75)'; dx.lineWidth = lw; dx.beginPath(); if(P0.m === 1){ dx.moveTo(0, vps[0].y); dx.lineTo(W, vps[0].y); } else { var sl2 = (vps[1].y - vps[0].y) / ((vps[1].x - vps[0].x) || 1); dx.moveTo(-W, vps[0].y - sl2 * (W + vps[0].x)); dx.lineTo(2 * W, vps[0].y + sl2 * (2 * W - vps[0].x)); } dx.stroke();
    dx.restore();
    for(q = 0; q < vps.length; q++){ vp = vps[q]; dx.save(); dx.fillStyle = '#ff5a3c'; dx.strokeStyle = '#fff'; dx.lineWidth = lw * 1.2; dx.beginPath(); dx.arc(vp.x, vp.y, (o.hr || 13 / s) * 0.9, 0, Math.PI * 2); dx.fill(); dx.stroke(); dx.restore(); } }
  if(o.grid){ dx.strokeStyle = 'rgba(255,90,60,.7)'; dx.lineWidth = 2 / s; dx.beginPath(); dx.moveTo(W / 3, 0); dx.lineTo(W / 3, H); dx.moveTo(W * 2 / 3, 0); dx.lineTo(W * 2 / 3, H); dx.moveTo(0, H / 3); dx.lineTo(W, H / 3); dx.moveTo(0, H * 2 / 3); dx.lineTo(W, H * 2 / 3); dx.stroke(); }
};
/* 點到哪個消失點(拖曳用);回傳 v 的索引或 -1 */
K.perspHit = function(P0, p, hr){ var vi = P0 && P0.m ? (P0.m === 1 ? [0] : [1, 2]) : [], j, v; for(j = 0; j < vi.length; j++){ v = P0.v[vi[j]]; if(Math.abs(p.x - v.x) + Math.abs(p.y - v.y) < hr * 2.2) return vi[j]; } return -1; };
K.rcMask = function(src, fx, fy, tol, all){ var W = src.width, H = src.height, d = src.data, n = W * H, o = (Math.floor(fy) * W + Math.floor(fx)) * 4, r0 = d[o], g0 = d[o + 1], b0 = d[o + 2], a0 = d[o + 3], lim, m, i, q, cnt = 0, x0 = W, y0 = H, x1 = -1, y1 = -1, xx, yy;
  if(a0 < 8) return null;
  if(!all) return K.fillMask(src, fx, fy, tol, 0);
  lim = clamp(tol, 0, 100) * 2.55 + 0.5; m = new Uint8Array(n);
  for(i = 0; i < n; i++){ q = i * 4; if(d[q + 3] < 8) continue; if(Math.abs(d[q] - r0) <= lim && Math.abs(d[q + 1] - g0) <= lim && Math.abs(d[q + 2] - b0) <= lim){ m[i] = 1; cnt++; xx = i % W; yy = (i - xx) / W; if(xx < x0) x0 = xx; if(xx > x1) x1 = xx; if(yy < y0) y0 = yy; if(yy > y1) y1 = yy; } }
  return cnt ? { m: m, w: W, h: H, x0: x0, y0: y0, x1: x1, y1: y1, n: cnt } : null; };

window.MGPK = K;
})();
