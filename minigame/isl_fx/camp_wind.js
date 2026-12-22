/* ★ 營地風車與植栽隨風動(Codex grove 1222 coast/wind.js，營地最終 24 組含正面變體的後 11 組)。
   風車：塔身固定圖＋扇葉圖繞軸心轉；植栽：盆/莖固定圖＋葉片圖繞支點小幅擺動(座標以 256 方格記，依原圖寬度換算)。
   圖檔放 isl_fx/camp_deco/<名稱>_fixed|_rotor|_base|_leaves.webp，只在營地真的擺了該裝飾時才載入(?v=MG_VER)。
   圖還沒載完 ⇒ ready() 回 false，呼叫端維持原圖。其餘布料/吊掛類交給 CampFx0(camp_fx0.js)。只改畫面，不動碰撞/存檔/互動。 */
(function(root){
'use strict';
var MILL = { windmill: [134, 107], windmill_front: [128, 108] };
var DECO = { palm: [126, 93, .026], palm_front: [128, 93, .026], pot: [125, 139, .046], r_sapling: [121, 153, .039], cacaopot: [130, 81, .032],
  flower: [127, 161, .025], bamboo: [122, 217, .017], bamboo_front: [124, 209, .017], r_wetland: [128, 128, .026] };
var cache = {};
function has(name){ return !!(MILL[name] || DECO[name]); }
function pair(name){
  var c = cache[name], suf, i, im;
  if(c) return c;
  suf = MILL[name] ? ['_fixed', '_rotor'] : ['_base', '_leaves'];
  c = cache[name] = [];
  for(i = 0; i < 2; i++){ im = new Image(); im.decoding = 'async'; im.src = 'isl_fx/camp_deco/' + name + suf[i] + '.webp?v=' + (root.MG_VER || ''); c.push(im); }
  return c;
}
function ok(im){ return im.complete && im.naturalWidth > 0; }
function ready(name){ if(!has(name)) return false; var p = pair(name); return ok(p[0]) && ok(p[1]); }
function draw(c, name, im, time, opts){
  opts = opts || {};
  var W = im.naturalWidth || im.width, wind = opts.still ? 0 : (Number.isFinite(opts.wind) ? Math.min(1.6, Math.max(0, opts.wind)) : 1), p, x, y, d;
  if(!W) return;
  if(!ready(name)){ c.drawImage(im, 0, 0, W, W); return; }
  p = pair(name);
  if(MILL[name]){
    x = MILL[name][0] * W / 256; y = MILL[name][1] * W / 256;
    c.drawImage(p[0], 0, 0, W, W); c.save(); c.translate(x, y); c.rotate(time * .68 * wind); c.drawImage(p[1], -x, -y, W, W); c.restore(); return;
  }
  d = DECO[name]; x = d[0] * W / 256; y = d[1] * W / 256;
  c.drawImage(p[0], 0, 0, W, W); c.save(); c.translate(x, y); c.rotate(d[2] * wind * Math.sin(time * 2.13 + d[0])); c.drawImage(p[1], -x, -y, W, W); c.restore();
}
function release(){ cache = {}; }
root.CampCoast = { draw: draw, has: has, ready: ready, release: release };
})(window);
