/* 木柵秘林迷宮：公開試玩版 → 主遊戲正式版「搬移說明」視窗
   正名(老師 12-15)：現在大家玩的是「公開試玩版」；轉正式版後分成「公開正式版」(網址、迷宮探索首頁進入)和「主遊戲正式版」(主遊戲選單進入)，兩邊資料不相通。
   搬移是複製：公開那一份保留、可以繼續玩；每個主遊戲帳號只能搬一次；同一份公開資料只能搬給一個帳號(本機蓋章 mzt_mig，之後雲端也要登記)。
   (原標題) 公開版 → 正式版「搬移說明」視窗（老師 12-15：轉正式版那天告訴玩家哪些會轉、哪些不轉，列表格打勾打叉）
   ● 只有新的正式模式(MZF_ON)才會載入這個檔案。
   ● 目前用開關藏著(MIG_ON=false)，不會自己跳出來；還沒有接雲端，按「我同意搬移」不會真的搬、不會發知識幣。
   ● 只讀這台裝置上公開版的存檔來算數量，不改任何存檔；不存圖片。
   ● 設定值(等老師定案可改)：等級上限、每招技能上限、轉換率、知識幣總額上限。 */
(function(){'use strict';
var CFG={MIG_ON:false,MIG_LV_CAP:20,MIG_SK_CAP:3,MIG_XP_KC:.7,MIG_SKX_KC:1.4,/* 老師 12-15 定案 0.7／1.4 */MIG_KC_CAP:100000};
function raw(k){try{return JSON.parse((window.__mzRaw?window.__mzRaw('mzT_'+k):null)||'null')}catch(e){return null}}
function lvCum(L){return 10*L*(L-1)}function skCum(L){return 27*L*(L-1)}
function lvOf(x){var L=1;while(L<99&&lvCum(L+1)<=x)L++;return L}function skOf(x){var L=1;while(L<10&&skCum(L+1)<=x)L++;return L}
function calc(){var W=raw('mzt_wh')||{},S=raw('mzt_save')||{},LV=raw('mzlv_guest')||{},xp=LV.xp||{},o={has:false,bul:0,ach:0,logs:0,stamp:null,heroes:0,over:0,lvX:0,sk:0,skOver:0,skX:0,gear:0,tre:0,items:0,kc:0,own:0,tk:0,utk:0,fruit:0};
 for(var k in xp){var x=Math.max(0,+xp[k]||0);if(x<=0)continue;o.heroes++;var c=lvCum(CFG.MIG_LV_CAP);if(x>c){o.over++;o.lvX+=x-c}}
 var sx=W.skx2||{};for(var h in sx)for(var n in sx[h]){var v=Math.max(0,+sx[h][n]||0);if(skOf(v)>1)o.sk++;var c2=skCum(CFG.MIG_SK_CAP);if(v>c2){o.skOver++;o.skX+=v-c2}}
 o.gear=Array.isArray(W.g)?W.g.length:0;o.tre=Array.isArray(W.t)?W.t.length:0;
 var it=W.i||{};for(var a in it)o.items+=Math.max(0,it[a]|0);var fd=W.food||{};for(var b in fd)o.items+=Math.max(0,fd[b]|0);
 o.kc=Math.max(0,W.kc|0);o.fruit=Math.max(0,W.fruit|0);o.own=Array.isArray(S.own)?S.own.length:0;o.tk=Math.max(0,S.tk|0);o.utk=Math.max(0,S.utk|0);
 var bl=W.bul||{};for(var q in bl)if((bl[q]|0)>0)o.bul++;o.ach=Array.isArray(W.ach)?W.ach.length:0;o.logs=Array.isArray(W.log)?W.log.length:0;o.stamp=raw('mzt_mig');
 o.coin=Math.min(CFG.MIG_KC_CAP,Math.round(o.lvX*CFG.MIG_XP_KC+o.skX*CFG.MIG_SKX_KC));
 o.has=!!(o.heroes||o.gear||o.tre||o.items||o.sk);return o}
function uid(){try{var b=parent!==window&&parent._mzBridge,i=b&&b.info&&b.info();return String((i&&i.uid)||'')}catch(e){return ''}}
function num(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function rows(o){var Y='✅',N='❌';return [
 [Y,'英雄的幻境等級','最高帶到 Lv.'+CFG.MIG_LV_CAP+'。'+(o.heroes?'你練過 '+o.heroes+' 位英雄'+(o.over?'，其中 '+o.over+' 位超過 Lv.'+CFG.MIG_LV_CAP:''):'你還沒有練過英雄')+'。主遊戲裡還沒有的英雄，等級會先幫你留著，等你拿到那位英雄就有了'],
 [Y,'技能等級','每一招最高帶到 Lv.'+CFG.MIG_SK_CAP+'。'+(o.sk?'你有 '+o.sk+' 招升過級':'')],
 [Y,'超過上限的等級和技能','多練的部分不會白費，換成知識幣送給你'+(o.coin?'：大約 <b>'+num(o.coin)+'</b> 知識幣':'')+'（最多 '+num(CFG.MIG_KC_CAP)+'）'],
 [Y,'爆發等級','吃果實升上去的爆發等級會帶過去'+(o.bul?'：'+o.bul+' 位英雄':'')],
 [N,'倉庫裡的裝備','限迷宮使用，不會搬'+(o.gear?'：'+o.gear+' 件':'')],
 [N,'至寶','限迷宮使用，不會搬'+(o.tre?'：'+o.tre+' 個':'')],
 [Y,'藥水、卷軸、食材和工作桌材料','倉庫裡的全部帶過去'+(o.items?'：'+o.items+' 個':'')],
 [Y,'冒險日誌和成就','帶過去當紀念（不會再發一次獎勵）'],
 [N,'公開試玩版的知識幣','不會搬'+(o.kc?'（你有 '+num(o.kc)+'）':'')+'。主遊戲正式版用你在主遊戲的知識幣'],
 [N,'幻境幣','每一趟探險結束就歸零，本來就不會留下來'],
 [N,'公開試玩版解鎖的英雄','不會搬。主遊戲正式版只能用你在主遊戲裡擁有的英雄'],
 [N,'迷宮SSR/UR英雄招募卷','不會搬'+((o.tk||o.utk)?'（你還有 '+(o.tk+o.utk)+' 張沒用）':'')+'。這是公開這一邊專用的'],
 [N,'還沒吃的極限爆發果實','不會搬'+(o.fruit?'（你有 '+o.fruit+' 顆）':'')+'。主遊戲正式版用的是主遊戲的「超越極限果實」'],
 [N,'玩到一半的探險','不會搬。還沒打完的探險請先打完']]}
var CSS='#mzMig{position:fixed;inset:0;z-index:60;background:rgba(5,15,10,.82);display:flex;align-items:center;justify-content:center;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));font-family:inherit}'+
'#mzMigB{background:#fffaf0;color:#16261b;border:3px solid #e0a21b;border-radius:16px;width:min(760px,100%);max-height:100%;display:flex;flex-direction:column;box-shadow:0 10px 40px rgba(0,0,0,.5);overflow:hidden}'+
'#mzMigB h2{margin:0;padding:10px 14px;font-size:20px;background:#1b2440;color:#ffe9a8;text-align:center;flex:none}'+
'#mzMigS{overflow:auto;-webkit-overflow-scrolling:touch;padding:8px 12px;flex:1 1 auto;min-height:0}'+
'#mzMigS p{margin:4px 0 8px;font-size:15px;line-height:1.5}'+
'#mzMigT{width:100%;border-collapse:collapse;font-size:15px;line-height:1.45}'+
'#mzMigT th{background:#f3e3b5;text-align:left;padding:6px 8px;position:sticky;top:-8px;z-index:1;white-space:nowrap}'+
'#mzMigT td{padding:6px 8px;border-bottom:1px solid #ecdfbe;vertical-align:top}'+
'#mzMigT td.m{font-size:20px;text-align:center;width:52px;white-space:nowrap}#mzMigT td.n{font-weight:700;width:34%}'+
'#mzMigT tr.no td{background:#fbf1ee;color:#5a3a35}'+
'#mzMigF{flex:none;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:8px 12px;border-top:2px solid #ecdfbe;background:#fff6dd}'+
'#mzMigF button{font:inherit;font-size:16px;min-height:46px;padding:6px 18px;border-radius:12px;border:2px solid #cfe0d2;background:#fff;color:#16261b;cursor:pointer}'+
'#mzMigF #mzMigOk{background:#2e7d4f;border-color:#1f5c39;color:#fff;font-weight:700}'+
'#mzMigMsg{flex-basis:100%;text-align:center;font-size:14px;color:#8a4b00;margin:0}'+
'@media (max-height:480px){#mzMigB h2{font-size:16px;padding:6px 10px}#mzMigT,#mzMigS p{font-size:13.5px}#mzMigT td,#mzMigT th{padding:4px 6px}#mzMigT td.m{font-size:17px;width:40px}#mzMigF{padding:5px 10px}#mzMigF button{min-height:40px;font-size:14.5px;padding:4px 14px}}';
function close(){var e=document.getElementById('mzMig');if(e)e.remove()}
function open(opt){opt=opt||{};close();if(!document.getElementById('mzMigCss')){var st=document.createElement('style');st.id='mzMigCss';st.textContent=CSS;document.head.appendChild(st)}
 var o=opt.data||calc(),R=rows(o),blk=!!(o.stamp&&o.stamp.uid&&o.stamp.uid!==uid()),h='<div id="mzMigB" role="dialog" aria-label="公開試玩版搬到主遊戲正式版的說明"><h2>📦 公開試玩版 → 主遊戲正式版：要把東西搬過來嗎？</h2><div id="mzMigS"><p>迷宮變成正式版了！你在「公開試玩版」練的東西，有些可以帶到「主遊戲正式版」、有些不行。看完下面的表，按「我同意搬移」就會幫你搬，<b>每個帳號只能搬一次</b>。</p><p>📌 搬過來是「複製一份」：<b>公開那一邊的東西還會留著，可以繼續玩</b>。不過搬完之後兩邊就各自分開了，之後在一邊練的，不會出現在另一邊。</p>'+(blk?'<p style="color:#b3261e;font-weight:700">⚠ 這台裝置的公開試玩版資料已經搬給別的帳號了，不能再搬一次。</p>':'')+'<table id="mzMigT"><thead><tr><th>項目</th><th style="text-align:center">會搬嗎</th><th>說明</th></tr></thead><tbody>';
 R.forEach(function(r){h+='<tr'+(r[0]==='❌'?' class="no"':'')+'><td class="n">'+r[1]+'</td><td class="m">'+r[0]+'</td><td>'+r[2]+'</td></tr>'});
 h+='</tbody></table><p style="margin-top:8px">⚠ 如果這台平板是大家一起用的，請確定上面的數量是<b>你自己</b>練的再按同意。還沒決定可以先按「之後再說」，之後到茶館找茶老伯（櫃台）再打開這張表。</p></div><div id="mzMigF"><button id="mzMigNo">之後再說</button><button id="mzMigOk"'+(blk?' disabled style="opacity:.45"':'')+'>✅ 我同意搬移</button><p id="mzMigMsg"></p></div></div>';
 var d=document.createElement('div');d.id='mzMig';d.innerHTML=h;document.body.appendChild(d);
 ['pointerdown','mousedown','touchstart','keydown','wheel'].forEach(function(ev){d.addEventListener(ev,function(e){e.stopPropagation()})});
 document.getElementById('mzMigNo').onclick=function(){close();if(opt.onLater)opt.onLater()};
 document.getElementById('mzMigOk').onclick=function(){if(blk)return;if(opt.onAgree){opt.onAgree(o);return}document.getElementById('mzMigMsg').textContent='搬移功能還沒有開放，現在按了不會搬、東西也不會不見。'};
 return o}
window.__mzMig={CFG:CFG,calc:calc,rows:rows,open:open,close:close};
})();
