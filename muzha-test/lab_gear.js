/* ===== 迷宮試玩版：英雄圖鑑的「裝備頁」＋招式頁的成長條（老師 2026-12-13） =====
   ● 裝備頁：左邊是走路小人和兩排裝備欄位(依部位)＋至寶欄；右邊可以切換「📊 屬性(全部戰鬥屬性＋四維圖)／🎒 背包／🏠 倉庫」。
     探險中：幫隊伍裡的英雄穿脫這一局背包裡的裝備(沿用迷宮原本的穿脫函式)。
     不在探險中：決定個人倉庫裡的裝備「下次由誰穿」(跟倉庫視窗是同一份資料)。
   ● 招式頁成長條：技能等級(最高 10)、天賦階段(角色 10／20／30／40 級)、極限爆發等級(最高 5，吃極限爆發果實)。
   ● 靠 window.__mzGearApi 跟迷宮溝通；版面是我們自己的風格(只參考老師給的圖的排法)。 */
(function(){
'use strict';
var A=null,el=null,cur=null,tab='st',sl=null,onClose=null,wasP=false,D=document;
var CSS='#lxgear{position:fixed;inset:0;z-index:61;overflow:hidden;background:#f4efe2;touch-action:auto;-webkit-user-select:none;user-select:none;font-family:inherit;color:#2a2050}'
+'#lxgear .st{position:absolute;left:0;top:0;transform-origin:0 0;background:linear-gradient(135deg,#fff7e6,#ffe9c4 55%,#ffd9a8)}'
+'#lxgear .bk{position:absolute;left:14px;top:12px;min-height:44px;padding:6px 18px;border-radius:12px;border:2px solid #d99a12;background:linear-gradient(#ffe98a,#ffc93c);font:inherit;font-weight:800;font-size:17px;color:#3a2600;cursor:pointer;z-index:3}'
+'#lxgear .ttl{position:absolute;left:150px;top:14px;font-size:26px;font-weight:900;color:#7a4a08}#lxgear .ttl small{font-size:16px;color:#8a6a30;margin-left:10px}'
+'#lxgear .L{position:absolute;left:20px;top:70px;width:560px;bottom:16px;border-radius:22px;background:radial-gradient(ellipse at 50% 62%,#fffdf5 0,#ffeccb 60%,#f6d9a4 100%);border:3px solid #e2b45c;box-shadow:inset 0 0 0 4px rgba(255,255,255,.6)}'
+'#lxgear .portrait{position:absolute;left:158px;right:158px;top:82px;bottom:100px;pointer-events:none;display:flex;align-items:center;justify-content:center}'
+'#lxgear .portrait img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:12px;image-rendering:auto;filter:drop-shadow(0 5px 4px rgba(100,60,12,.18))}'
+'#lxgear .hero{position:absolute;left:50%;top:50%;width:96px;height:96px;margin:-48px 0 0 -48px;background-repeat:no-repeat;background-size:384px 288px;transform:scale(2.6);animation:lxgW .8s steps(4) infinite}'
+'@keyframes lxgW{from{background-position-x:0}to{background-position-x:-384px}}'
+'#lxgear .hsh{position:absolute;left:50%;top:50%;width:150px;height:34px;margin:96px 0 0 -75px;border-radius:50%;background:rgba(120,80,20,.22)}'
+'#lxgear .col{position:absolute;top:22px;display:flex;flex-direction:column;gap:14px}#lxgear .col.a{left:18px}#lxgear .col.b{right:18px}'
+'#lxgear .slot{width:132px;height:118px;border-radius:16px;border:3px solid #d8c08a;background:#fffaf0;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;position:relative;color:#2a2050}'
+'#lxgear .slot small{font-size:14px;font-weight:800;color:#8a6a30}#lxgear .slot b{font-size:14px;line-height:1.15;max-height:32px;overflow:hidden;text-align:center}#lxgear .slot .em{font-size:15px;color:#b9a67a}'
+'#lxgear .slot.on{box-shadow:0 0 0 4px #ffb020,0 6px 0 rgba(0,0,0,.12);transform:translateY(-2px)}#lxgear .slot i{position:absolute;right:-6px;top:-8px;min-width:24px;height:24px;border-radius:12px;background:#e53935;color:#fff;font-style:normal;font-weight:900;font-size:14px;line-height:24px;text-align:center}'
+'#lxgear .tre{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:236px;min-height:74px;border-radius:16px;border:3px solid #c9a0e8;background:#fbf4ff;display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:14px}'
+'#lxgear .tre b{display:block;font-size:15px}#lxgear .tre small{color:#7a5a9a}'
+'#lxgear .hn{position:absolute;left:0;right:0;top:20px;text-align:center;font-size:22px;font-weight:900;color:#7a4a08;pointer-events:none}#lxgear .hn small{display:block;font-size:15px;color:#a0742a}'
+'#lxgear .R{position:absolute;left:600px;right:20px;top:70px;bottom:16px;display:flex;flex-direction:column}'
+'#lxgear .tabs{display:flex;gap:8px;margin-bottom:8px}#lxgear .tabs button{flex:1;min-height:48px;border-radius:14px 14px 4px 4px;border:3px solid #e2b45c;background:#fff3d6;font:inherit;font-weight:900;font-size:18px;color:#8a6a30;cursor:pointer}'
+'#lxgear .tabs button.on{background:linear-gradient(#ffe98a,#ffc93c);color:#3a2600;border-color:#d99a12}'
+'#lxgear .pane{flex:1;min-height:0;overflow:auto;border-radius:6px 6px 20px 20px;border:3px solid #e2b45c;background:#fffdf7;padding:12px 14px;touch-action:pan-y;-webkit-overflow-scrolling:touch}'
+'#lxgear .stw{display:flex;gap:14px;align-items:flex-start}#lxgear .rad{width:270px;flex:none;text-align:center}#lxgear .rad small{display:block;font-size:13px;color:#8a7a5a}'
+'#lxgear .stt{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}'
+'#lxgear .stt div{display:flex;justify-content:space-between;align-items:baseline;padding:6px 10px;border-radius:10px;background:#fff6e0;font-size:16px;font-weight:700}#lxgear .stt div.w{grid-column:1/3;background:#ffe9b8}'
+'#lxgear .stt div b{font-size:18px;color:#7a2c0c}#lxgear .stt div>span:first-child{white-space:nowrap}#lxgear .stt div>span:last-child{text-align:right}#lxgear .stt div em{display:block;font-style:normal;font-size:12px;color:#2e7d32;line-height:1.1}'
+'#lxgear .gr{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;border:3px solid #ecd9a8;background:#fff;margin-bottom:8px}#lxgear .gr>div{flex:1;min-width:0}#lxgear .gr b{font-size:16px}#lxgear .gr small{display:block;font-size:14px;color:#5a5070}#lxgear .gr em{font-style:normal;font-size:13px;color:#b5560a;margin-left:6px}'
+'#lxgear .gb{min-height:44px;min-width:84px;border-radius:12px;border:2px solid #d99a12;background:linear-gradient(#ffe98a,#ffc93c);font:inherit;font-weight:800;font-size:16px;color:#3a2600;cursor:pointer;flex:none}#lxgear .gb.o{background:#fff;border-color:#b9a67a;color:#6a5a3a}'
+'#lxgear .flt{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}#lxgear .flt button{min-height:40px;padding:2px 12px;border-radius:999px;border:2px solid #d8c08a;background:#fff;font:inherit;font-size:15px;font-weight:700;color:#6a5a3a;cursor:pointer}#lxgear .flt button.on{background:#ffb020;border-color:#d98a00;color:#fff}'
+'#lxgear .nt{text-align:center;color:#8a7a5a;font-size:16px;padding:22px 8px;line-height:1.7}'
/* 招式頁上方的成長條(放在圖鑑裡) */
+'.lxgrow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:8px}.lxgrow>div{border-radius:12px;padding:6px 10px;background:#fff8e6;border:2px solid #ecd9a8;font-size:14px;line-height:1.35;color:#2a2050}'
+'.lxgrow b{font-size:15px}.lxgrow .bar{height:8px;border-radius:9px;background:#e8dcb8;overflow:hidden;margin:3px 0}.lxgrow .bar i{display:block;height:100%;background:linear-gradient(90deg,#8fd16a,#3aa35a)}'
+'.lxgrow .pip{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid #c9a24a;margin-right:3px;vertical-align:middle}.lxgrow .pip.on{background:#ffb020}'
+'.lxgrow button{min-height:36px;padding:2px 10px;border-radius:10px;border:2px solid #c2185b;background:linear-gradient(#ffd6e6,#ff9fc0);font:inherit;font-weight:800;font-size:14px;color:#6a0a30;cursor:pointer;margin-top:2px}.lxgrow button:disabled{opacity:.5}';
function api(){A=window.__mzGearApi;return A}
function inRun(){try{var S=A.S0;return !!(S&&S.team&&S.team.length&&!S.dead&&!S.won)}catch(e){return false}}
function ti(k){return inRun()?A.S0.team.findIndex(function(t){return t.k===k}):-1}
function worn(k){var i=ti(k);if(i>=0)return A.S0.team[i].eq||[];var n=A.name(k);return A.wh().g.filter(function(q){return q.on===n})}
function treOf(k){var i=ti(k);if(i>=0)return A.S0.team[i].tre||null;var n=A.name(k);return A.wh().t.filter(function(q){return q.on===n})[0]||null}
function fit(){if(!el)return;var vw=innerWidth,vh=innerHeight,k=Math.min(vw/1280,vh/640),st=el.firstChild;st.style.width=vw/k+'px';st.style.height=vh/k+'px';st.style.transform='scale('+k+')'}
var MX=null;function maxes(){if(MX)return MX;MX={hp:1,atk:1,sp:1,spd:1};A.HKEYS.forEach(function(k){var d=A.HD[k];['hp','atk','sp','spd'].forEach(function(f){MX[f]=Math.max(MX[f],+d[f]||0)})});return MX}
/* 全部戰鬥屬性：基本(等級＋配點) ＋ 裝備／至寶／技能等級加的 */
function stats(k){var Q=A.hStats(k),b=A.eqSum({k:k,eq:worn(k),tre:treOf(k)});
  var hp0=Q.hp*4,hpA=b.hp*4+Math.round(hp0*b.hpPct/100);
  return {Q:Q,b:b,hp:hp0+hpA,hpA:hpA,atk:Q.atk+b.atk,sp:Q.sp+b.sp,spd:Q.spd+b.spd}}
/* 四維圖(老師 12-13)：體魄／力量／智慧／敏捷。每條線分 10 格，99 到頂。
   兩個不同顏色的區塊：橘色＝基礎數值(已經配的點數)，綠色＝再加上裝備和至寶提升的(血量→體魄、攻擊→力量、特技→智慧、速度→敏捷，1 點換 1 點)。
   pre＝圖鑑配點頁按 ＋ 預覽時多加的點數(畫成虛線)。 */
var R4=[['vit','🛡 體魄'],['str','💪 力量'],['agi','🪶 敏捷'],['wis','📘 智慧']],R4MAX=99;
function radar4(k,pre){var Q=A.hStats(k),b=A.eqSum({k:k,eq:worn(k),tre:treOf(k)}),G={vit:b.hp,str:b.atk,wis:b.sp,agi:b.spd},cx=150,cy=124,r=74,h='',pv=0;   /* ★ 12-14 老師：四個數值放大(中文在上、數值在下)，圖本身縮一點把位置讓給字，整張大小不變 */
  var base={},tot={},prv={},bas={},B0=A.atBase?A.atBase(k):{};R4.forEach(function(x){var f=x[0];bas[f]=Math.max(0,Math.min(R4MAX,+B0[f]||0));base[f]=Math.max(0,Math.min(R4MAX,bas[f]+(+Q.p[f]||0)));tot[f]=Math.max(0,Math.min(R4MAX,base[f]+Math.max(0,Math.round(+G[f]||0))));var a=(pre&&+pre[f])||0;pv+=a;prv[f]=Math.max(0,Math.min(R4MAX,tot[f]+a))});
  var pt=function(i,v){var a=-Math.PI/2+i*Math.PI/2;return [(cx+Math.cos(a)*r*v),(cy+Math.sin(a)*r*v)]},ps=function(i,v){var q=pt(i,v);return q[0].toFixed(1)+','+q[1].toFixed(1)},nv=function(o,f){return Math.max(.035,o[f]/R4MAX)},poly=function(o){return R4.map(function(x,i){return ps(i,nv(o,x[0]))}).join(' ')};
  h='<svg viewBox="0 0 300 250" width="100%" style="max-width:300px" class="r4">';
  for(var n=10;n>=1;n--)h+='<polygon points="'+R4.map(function(x,i){return ps(i,n/10)}).join(' ')+'" fill="'+(n===10?'#fffaf0':'none')+'" stroke="'+(n===10||n===5?'#c9a85a':'#ead9ae')+'" stroke-width="'+(n===10?2:n===5?1.4:1)+'"/>';
  R4.forEach(function(x,i){h+='<line x1="'+cx+'" y1="'+cy+'" x2="'+ps(i,1).split(',')[0]+'" y2="'+ps(i,1).split(',')[1]+'" stroke="#c9a85a" stroke-width="1.5"/>';
    for(var n=1;n<=10;n++){var q=pt(i,n/10),d=n===10||n===5?4:2.5;h+=(i%2===0)?'<line x1="'+(q[0]-d)+'" y1="'+q[1]+'" x2="'+(q[0]+d)+'" y2="'+q[1]+'" stroke="#a8843a" stroke-width="1.2"/>':'<line x1="'+q[0]+'" y1="'+(q[1]-d)+'" x2="'+q[0]+'" y2="'+(q[1]+d)+'" stroke="#a8843a" stroke-width="1.2"/>'}});
  if(pv)h+='<polygon class="r4p" points="'+poly(prv)+'" fill="rgba(255,190,40,.2)" stroke="#e09a10" stroke-width="2.5" stroke-dasharray="6 4"/>';
  h+='<polygon class="r4t" points="'+poly(tot)+'" fill="rgba(60,170,90,.42)" stroke="#2e8b4a" stroke-width="2.5" stroke-linejoin="round"/>';
  h+='<polygon class="r4b" points="'+poly(base)+'" fill="rgba(240,120,50,.62)" stroke="#c8501e" stroke-width="2.5" stroke-linejoin="round"/>';
  h+='<polygon class="r4a" points="'+poly(bas)+'" fill="rgba(70,140,230,.6)" stroke="#2a6fc0" stroke-width="2.5" stroke-linejoin="round"/>';
  R4.forEach(function(x,i){var f=x[0],q=pt(i,nv(tot,f)),q0=pt(i,nv(base,f));if(tot[f]>base[f])h+='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="4.5" fill="#2e8b4a" stroke="#fff" stroke-width="1.5"/>';h+='<circle cx="'+q0[0].toFixed(1)+'" cy="'+q0[1].toFixed(1)+'" r="4.5" fill="#c8501e" stroke="#fff" stroke-width="1.5"/>'});
  var LP=[[cx,18,'middle'],[298,cy-30,'end'],[cx,222,'middle'],[2,cy-30,'start']],HALO=' stroke="#fffaf0" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';
  R4.forEach(function(x,i){var f=x[0],g=tot[f]-base[f],a=prv[f]-tot[f];h+='<text x="'+LP[i][0]+'" y="'+LP[i][1]+'" text-anchor="'+LP[i][2]+'" font-size="18" font-weight="900" fill="#5a3a08"'+HALO+'>'+x[1]+'</text>'
    +'<text x="'+LP[i][0]+'" y="'+(LP[i][1]+22)+'" text-anchor="'+LP[i][2]+'" font-size="20" font-weight="900"'+HALO+'><tspan fill="#2a6fc0">'+bas[f]+'</tspan><tspan fill="#c8501e" class="r4v" data-f="'+f+'" data-b="'+base[f]+'" data-g="'+g+'">＋'+(base[f]-bas[f])+'</tspan>'+(g?'<tspan fill="#2e8b4a"> +'+g+'</tspan>':'')+(a?'<tspan fill="#c8780a"> →'+prv[f]+'</tspan>':'')+'</text>'});
  return h+'</svg>'}
function radarHtml(k,pre){if(!api())return '';try{return radar4(k,pre)}catch(e){return ''}}
var R4NOTE='<small><b style="color:#2a6fc0">■</b> 基本　<b style="color:#c8501e">■</b> 配點　<b style="color:#2e8b4a">■</b> 裝備、至寶<br>每條線分 10 格，99 到頂</small>';
function stPane(k){var S=stats(k),b=S.b,row=function(n,v,add,w){return '<div'+(w?' class="w"':'')+'><span>'+n+'</span><span><b>'+v+'</b>'+(add?'<em>'+add+'</em>':'')+'</span></div>'},p=function(v){return (Math.round(v*10)/10)+'%'};
  return '<div class="stw"><div class="rad">'+radar4(k)+R4NOTE+'</div><div class="stt">'
   +row('❤ HP',Math.round(S.hp/4),S.hpA?'裝備 +'+Math.round(S.hpA/4):'',1)   /* ★ T1218u 老師 12-18「HP 要跟能力欄一樣」：這裡原本顯示內部 4 倍單位(364)，改成跟能力欄、戰鬥畫面一樣的卡牌版數字(91) */+row('⚔ 攻擊',S.atk,b.atk?'裝備 +'+b.atk:'')+row('🛡 防禦',(S.Q.def||0)+Math.min(30,b.dr||0),'體質 '+(S.Q.def||0)+(b.dr?'＋防具 '+Math.min(30,b.dr):'')+'＝減傷 '+Math.round(Math.min(80,Math.min(50,(S.Q.def||0)*.5)+Math.min(30,b.dr||0))*10)/10+'%')+row('✦ 特技',S.sp,b.sp?'裝備 +'+b.sp:'')+row('💨 速度',S.spd,b.spd?'裝備 +'+b.spd:'')   /* ★ T1218t 老師 12-18：戰鬥能力改成 HP(最上排)＋下面四格 攻擊 防禦 特技 速度 */
   +row('🛡 防具防禦','+'+Math.min(30,b.dr||0)+(b.dr>30?'(最多 30)':''))+row('💥 所有傷害','+'+p(b.allDmg))+row('🗡 普攻傷害','+'+p(b.naDmg))+row('📗 技能傷害','+'+p(b.skDmg),A.sklLv(k)>1?'含技能 Lv.'+A.sklLv(k):'')
   +row('🎯 暴擊率','+'+p(b.crit))+row('🍃 閃避率','+'+p(b.dodge))+row('💗 每 10 秒回血',p(b.regenPct))+row('🔰 開場護盾',b.openShield?Math.round(b.openShield*4):0)
   +row('⚡ 開場能量','+'+(b.openEnergy||0))+row('🌟 爆發傷害','+'+(A.bulLv(k)-1)*A.BUL_PCT+'%','爆發 Lv.'+A.bulLv(k))
   +'</div></div>'}   /* ★ 12-14 老師：幻境等級不用顯示 */
function fltHtml(){return '<div class="flt"><button data-s=""'+(sl?'':' class="on"')+'>全部部位</button>'+A.EQ_SL.map(function(s){return '<button data-s="'+s[0]+'"'+(sl===s[0]?' class="on"':'')+'>'+s[2]+' '+s[1]+'</button>'}).join('')+'</div>'}
/* ★ 12-20 武器：名字後面標種類小圖示；這位英雄不能拿的種類，按鈕換成灰色「不能拿」 */
function wear(w){return !w?'':A.wearTag&&/穿著$/.test(w)?A.wearTag(w==='現在穿著'?A.name(cur):w.replace(/ 穿著$/,''),w):'<em>'+A.esc(w)+'</em>'}
function enTx(q){return (q.en|0)>0?' +'+(q.en|0):''}
function gRow(q,who,btn){if(q.wt&&A.wpnOk&&!A.wpnOk(cur,q)&&/data-(on|won)=/.test(btn))btn='<button class="gb o" disabled>不能拿</button>';return '<div class="gr" style="border-color:'+A.esc(q.color||'#ecd9a8')+'">'+A.gearIco(q,40)+'<div><b>'+A.esc((q.rn?q.rn+'・':'')+q.n+enTx(q))+'</b>'+(A.wpnTag?' '+A.wpnTag(q):'')+'<em>'+A.esc(q.slotN||'')+'</em>'+wear(who)+'<small>'+A.gearTxtM(q).map(A.esc).join('、')+'</small></div>'+btn+'</div>'}
function bagPane(k){var i=ti(k);if(!inRun())return '<p class="nt">🎒 背包是「這一局探險」撿到的裝備。<br>現在不在探險中，請切到「🏠 倉庫」換裝；探險中再回來這裡，就能穿上剛撿到的裝備。</p>';
  if(i<0)return '<p class="nt">🎒 這位英雄不在這一局的隊伍裡，探險中不能幫他換裝。</p>';
  var bag=(A.S0.gearBag||[]).filter(function(q){return !sl||q.slot===sl}),eq=worn(k),h=fltHtml();
  eq.filter(function(q){return !sl||q.slot===sl}).forEach(function(q){h+=gRow(q,'現在穿著','<button class="gb o" data-off="'+A.esc(q.gid)+'">卸下</button>')});
  bag.forEach(function(q){var has=eq.some(function(x){return x.slot===q.slot});h+=gRow(q,'在背包裡','<button class="gb" data-on="'+A.esc(q.gid)+'">'+(has?'換上':'穿上')+'</button>')});
  if(!bag.length&&!eq.length)h+='<p class="nt">這個部位還沒有裝備。開寶箱、打倒 BOSS 都有機會拿到。</p>';return h}
function whPane(k){if(ti(k)>=0||inRun())return '<p class="nt">🏠 探險中不能拿倉庫裡的東西。<br>回到冒險者茶館後，再來這裡決定下次要穿什麼。</p>';
  if(!A.tcfg().keep)return '<p class="nt">🏠 老師目前沒有開放帶裝備進出個人倉庫。</p>';
  var n=A.name(k),W=A.wh(),RO={mythic:4,legend:3,epic:2,rare:1},L=W.g.filter(function(q){return !sl||q.slot===sl}).sort(function(a,b){return (b.on===n)-(a.on===n)||(RO[b.r]|0)-(RO[a.r]|0)}),h=fltHtml();
  L.forEach(function(q){var mine=q.on===n;h+=gRow(q,mine?'現在穿著':q.on?q.on+' 穿著':'放在倉庫',q.hold?'<button class="gb o" disabled>待確認</button>':mine?'<button class="gb o" data-woff="'+A.esc(q.gid)+'">卸下</button>':'<button class="gb" data-won="'+A.esc(q.gid)+'">'+(q.on?'拿過來穿':'穿上')+'</button>')});
  if(!L.length)h+='<p class="nt">倉庫裡'+(sl?'這個部位':'')+'還沒有裝備。<br>去迷宮探險，把裝備帶回來吧！</p>';return h}
let gemCat='素質',gemSel='',gemIdx=0,gemSearch=''
CSS+=`
#lxgear .gembox{font-size:17px;line-height:1.45}
#lxgear .gemhead{background:linear-gradient(120deg,#273054,#39416d);padding:12px 16px;color:#fff5cf;border-radius:15px;margin-bottom:10px}
#lxgear .gemhead small{display:block;color:#e1e7ff;font-size:15px}
#lxgear .gembox button{font:inherit;cursor:pointer;color:#373352;padding:7px 10px;border:2px solid #e1cca4;background:#fffaf0;border-radius:11px;min-height:48px;touch-action:manipulation}
#lxgear .gembox button.active{border-color:#a06c0f;background:#ffdf88;color:#56380f;box-shadow:inset 0 1px #fff}
#lxgear .socket{display:flex;align-items:center;gap:6px;margin:6px 0}
#lxgear .socket b{width:158px;font-size:15px}
#lxgear .socket button{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#lxgear .gembox button:disabled{opacity:.62;cursor:default}
#lxgear .gembox .catalog{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#lxgear .gembox .catalog button{display:flex;flex-direction:column;text-align:left;align-items:flex-start;gap:3px}
#lxgear .gembox .catalog small{font-size:15px;color:#615574}
#lxgear .gembox em{font-style:normal;color:#11675d;font-size:14px;font-weight:700}
#lxgear .gemtabs{display:flex;gap:6px;margin:12px 0;flex-wrap:wrap}
#lxgear .gemtabs button{flex:1}
#lxgear .gemtabs button:last-child{color:#9c4820}
#lxgear .gembox .gc{display:inline-block;margin-right:8px;vertical-align:middle;width:32px;height:32px;background:url(../muzha-test/img/skill-gems.png) no-repeat;background-size:200% 200%}
`
let forgeMode=false
function gemPane(k){
 const W=A.wh(),list=A.gemLibrary(),bound=A.gemBook().bound,items=[...worn(k),treOf(k)].filter(q=>A.gemCap(q))
 const all=[...W.g,...W.t],run=inRun(),active=A.gemActive({eq:worn(k),tre:treOf(k)})
 const row=items.find(q=>q.gid===gemSel)||items[0]
 if(!row||row.gid!==gemSel||gemIdx>=A.gemCap(row)){gemSel=row?.gid||'';gemIdx=0}
 const find=(q,i)=>list.find(g=>bound[g.id]?.[0]===q.gid&&bound[g.id][1]===i)
 const cats=['素質','元素攻擊','元素防禦','英雄'],color=['#24b7a8','#eb6c41','#458ddd','#9669e5']
 const icon=g=>g.k&&A.gemIcoH?A.gemIcoH(g.tier,0,g.k,g.n):'<i class="gc" style="background-position:'+['0 0','100% 0','0 100%','100% 100%'][cats.indexOf(g.cat)]+'"></i>'
 const out=['<div class="gembox"><div class="gemhead"><b>技能寶石　·　英雄收藏 '+list.filter(g=>g.k).length+' 顆</b><small>稀有無槽　史詩 1 槽　傳說 2 槽　神話 3 槽<br>個人收藏不佔空間，不能出售或贈送。每顆可免費移動。</small></div>']
 if(!row)out.push('<p>請先穿戴史詩以上裝備，或在個人倉庫指定史詩以上至寶。</p>')
 if(run)out.push('<p>探險期間僅供查看，結束探險回茶館後可以鑲嵌。</p>')
 items.forEach((q,j)=>{
  out.push('<div class="socket"><b>'+A.esc(q.n)+'</b>')
  for(let i=0;i<A.gemCap(q);i++){
   const g=find(q,i),on=g&&active.some(v=>v.id===g.id)
   out.push('<button data-socket="'+j+','+i+'" class="'+(q===row&&i===gemIdx?'active':'')+'">'+(g?icon(g)+(g.k?(bound[g.id][2]==='gY'?'Y · ':'T · '):'')+A.esc(g.name)+(on&&g.el?' Lv.'+active.filter(x=>x.cat===g.cat&&x.el===g.el).length:'')+(on?'':'（未啟用）'):'◇ 空槽')+'</button>')
  }
  out.push('</div>')
 })
 const curGem=row&&find(row,gemIdx)
 out.push('<div id="gemMsg" role="status" style="color:#a23916;font-weight:bold"></div>')
 out.push('<div class="gemtabs">'+cats.map(c=>'<button data-gcat="'+c+'" class="'+(c===gemCat?'active':'')+'">'+icon({cat:c})+c+'</button>').join('')+'<button data-gem="" '+(!curGem||run?'disabled':'')+'>拆下</button></div>')
 if(curGem)out.push('<p><b>'+A.esc(curGem.name)+'</b>　'+A.esc(curGem.desc)+'</p>')
 if(curGem?.k&&!run)out.push('<div class="gemtabs"><button data-hot="gT">設為 T</button><button data-hot="gY">設為 Y</button></div>')
 if(gemCat==='英雄')out.push('<p>技能一、二練到 Lv.4 得寶石（初學），Lv.7 進化熟練、Lv.10 進化大師（同一顆）。只有原英雄能練經驗，別的英雄裝備只能用 4／7／10 級。英雄寶石只能裝在至寶上，最多兩顆。點已鑲嵌的槽位可交換 T、Y，爆發專屬原英雄。</p>'+(row!==treOf(k)||!row?'<p>請選擇有鑲嵌槽的至寶。</p>':''))
 else out.push('<p>'+(gemCat==='素質'?'六個裝備部位與至寶皆可鑲嵌。':(gemCat==='元素攻擊'?'限主手、副手或至寶。':'限頭部、身軀、腿部或飾品。')+'同屬性每顆提升一級，最多 Lv.3（30%）。')+' 選好上方槽位，再點寶石鑲嵌。</p>')
 if(gemCat==='英雄')out.push('<input id="gemQuery" type="search" aria-label="搜尋英雄或招式" placeholder="搜尋英雄或招式" style="box-sizing:border-box;width:100%;padding:10px 14px;font:inherit;border-radius:12px;border:2px solid #e1cca4;margin-bottom:8px" value="'+A.esc(gemSearch)+'">')
 out.push('<div class="catalog">')
 list.forEach(g=>{
  if(g.cat!==gemCat)return
  const p=bound[g.id],q=p&&all.find(v=>v.gid===p[0]),here=g===curGem
  out.push('<button data-gem="'+A.esc(g.id)+'" '+(run||!row||here||!A.gemFits(g,row)?'disabled':'')+'><b>'+icon(g)+A.esc(g.name)+'</b><small>'+A.esc(g.desc)+'</small><em>'+(here?'目前鑲嵌':q?'移自 '+A.esc(q.n):curGem?'替換':'鑲嵌')+'</em></button>')
 })
 if(gemCat==='英雄'&&!list.some(g=>g.k))out.push('<p>尚無滿級招式。可到圖鑑查看各招練習進度。</p>')
 return out.join('')+'</div></div>'
}
function gemBind(st,k){
 const query=st.querySelector('#gemQuery')
 if(query){
  query.oninput=()=>{
   gemSearch=query.value
   const text=gemSearch.trim().toLowerCase()
   st.querySelectorAll('.catalog [data-gem]').forEach(b=>b.style.display=b.textContent.toLowerCase().includes(text)?'':'none')
  }
  query.oninput()
 }
 const items=[...worn(k),treOf(k)].filter(q=>A.gemCap(q))
 st.querySelectorAll('[data-socket]').forEach(b=>b.onclick=()=>{const [j,i]=b.dataset.socket.split(',').map(Number);gemSel=items[j].gid;gemIdx=i;rd()})
 st.querySelectorAll('[data-gcat]').forEach(b=>b.onclick=()=>{
  gemCat=b.dataset.gcat
  const tr=treOf(k)
  if(gemCat==='英雄'&&A.gemCap(tr)&&gemSel!==tr.gid){
   gemSel=tr.gid
   const used=Object.values(A.gemBook().bound).filter(p=>p[0]===tr.gid).map(p=>p[1])
   gemIdx=[0,1,2].find(i=>i<A.gemCap(tr)&&!used.includes(i))||0
  }
  rd()
 })
 st.querySelectorAll('[data-hot]').forEach(b=>b.onclick=()=>{
  const q=treOf(k),entry=Object.entries(A.gemBook().bound).find(([key,p])=>key.startsWith('hero/')&&p[0]===q?.gid&&p[1]===gemIdx)
  if(!q||!entry||inRun())return
  const msg=A.gemSet(k,q,gemIdx,entry[0],b.dataset.hot)
  if(msg)st.querySelector('#gemMsg').textContent=msg
  else rd()
 })
 st.querySelectorAll('[data-gem]').forEach(b=>b.onclick=()=>{
  const q=items.find(v=>v.gid===gemSel)
  if(!q||inRun())return
  const msg=A.gemSet(k,q,gemIdx,b.dataset.gem)
  if(msg){st.querySelector('#gemMsg').textContent=msg;return}
  A.sfx('sfx-sel',.5);rd()
 })
}
/* ★ 12-20 老師：圖鑑「💎 鑲嵌技能」不放說明文，右邊一次列出六件裝備＋至寶全部的鑲嵌槽(不用捲動)，點槽位後左邊列出能裝在這格的寶石 */
function dxGemPane(k){
 const W=A.wh(),list=A.gemLibrary(),bound=A.gemBook().bound,tr=treOf(k),eq=worn(k),items=[...eq,tr].filter(q=>A.gemCap(q))
 const all=[...W.g,...W.t],run=inRun(),active=A.gemActive({eq:eq,tre:tr})
 const row=items.find(q=>q.gid===gemSel)||items[0]
 if(!row||row.gid!==gemSel||gemIdx>=A.gemCap(row)){gemSel=row?.gid||'';gemIdx=0}
 const find=(q,i)=>list.find(g=>bound[g.id]?.[0]===q.gid&&bound[g.id][1]===i)
 const cats=['素質','元素攻擊','元素防禦','英雄']
 const icon=g=>g.k&&A.gemIcoH?A.gemIcoH(g.tier,0,g.k,g.n):'<i class="gc" style="background-position:'+['0 0','100% 0','0 100%','100% 100%'][cats.indexOf(g.cat)]+'"></i>'
 const parts=A.EQ_SL.map(s=>[s[2]+' '+s[1],eq.filter(q=>q.slot===s[0])[0]||null]).concat([['💎 至寶',tr||null]])
 const R=parts.map(([lab,q])=>{const cap=A.gemCap(q),j=items.indexOf(q);let b=''
  if(!q)b='<span class="gsX">沒有裝備</span>'
  else if(!cap)b='<span class="gsX">'+(q.r==='rare'||!q.r?'稀有無槽':'沒有槽')+'</span>'
  else for(let i=0;i<cap;i++){const g=find(q,i),on=g&&active.some(v=>v.id===g.id)
   b+='<button data-socket="'+j+','+i+'" class="gsB'+(q===row&&i===gemIdx?' active':'')+(g?'':' em')+(g&&!on?' off':'')+'" title="'+A.esc(g?g.name+'：'+g.desc:'空槽')+'">'+(g?icon(g)+'<span>'+(g.k?(bound[g.id][2]==='gY'?'Y·':'T·'):'')+A.esc(g.name)+(on&&g.el?' Lv.'+active.filter(x=>x.cat===g.cat&&x.el===g.el).length:'')+'</span>':'<span>◇ 空槽</span>')+'</button>'}
  return '<div class="gsRow'+(q&&q===row?' on':'')+'"><div class="gsN"><b>'+lab+'</b><small>'+(q?A.esc(q.n):'')+'</small></div><div class="gsS">'+b+'</div></div>'}).join('')
 const curGem=row&&find(row,gemIdx)
 let L='<div id="gemMsg" role="status" class="gsMsg"></div>'
 if(!row)L+='<p class="nt">穿上史詩以上的裝備或至寶才有鑲嵌槽。</p>'
 else{
  L+='<div class="gsCur"><b>'+A.esc(row.n)+' · 槽 '+(gemIdx+1)+'</b>'+(curGem?'<div>'+icon(curGem)+'<b>'+A.esc(curGem.name)+'</b><small>'+A.esc(curGem.desc)+'</small></div>':'<small>空槽：點下面的寶石鑲進去</small>')
   +'<div class="gsAct">'+(curGem?'<button data-gem=""'+(run?' disabled':'')+'>拆下</button>':'')+(curGem?.k&&!run?'<button data-hot="gT">設為 T</button><button data-hot="gY">設為 Y</button>':'')+'</div></div>'
  if(run)L+='<p class="nt">探險中只能查看，回茶館才能鑲嵌。</p>'
  const ok=list.filter(g=>A.gemFits(g,row))
  if(ok.some(g=>g.k))L+='<input id="gemQuery" type="search" aria-label="搜尋英雄或招式" placeholder="搜尋英雄或招式" class="gsQ" value="'+A.esc(gemSearch)+'">'
  L+='<div class="catalog">'
  cats.forEach(c=>{const gs=ok.filter(g=>g.cat===c);if(!gs.length)return
   L+='<div class="gsH">'+icon({cat:c})+c+'</div>'
   gs.forEach(g=>{const p=bound[g.id],q=p&&all.find(v=>v.gid===p[0]),here=g===curGem
    L+='<button data-gem="'+A.esc(g.id)+'"'+(run||here?' disabled':'')+'><b>'+icon(g)+A.esc(g.name)+'</b><small>'+A.esc(g.desc)+'</small><em>'+(here?'目前鑲嵌':q?'移自 '+A.esc(q.n):curGem?'替換':'鑲嵌')+'</em></button>'})})
  if(!ok.length)L+='<p class="nt">還沒有能裝在這格的寶石。</p>'
  L+='</div>'}
 return '<div class="gsW"><div class="gsL">'+L+'</div><div class="gsR">'+R+'</div></div>'
}
function draw(){if(!el)return;var k=cur,d=A.HD[k],eq=worn(k),tr=treOf(k),run=inRun(),i=ti(k),st=el.firstChild;
  var cnt=function(s){if(i>=0)return (A.S0.gearBag||[]).filter(function(q){return q.slot===s}).length;if(run)return 0;return A.wh().g.filter(function(q){return q.slot===s&&q.on!==A.name(k)&&!q.hold}).length};
  var slot=function(s){var g=eq.filter(function(q){return q.slot===s[0]})[0],c=cnt(s[0]);return '<button class="slot'+(sl===s[0]?' on':'')+'" data-sl="'+s[0]+'"'+(g?' style="border-color:'+A.esc(g.color||'#d8c08a')+'"':'')+'><small>'+s[2]+' '+s[1]+'</small>'+(g?A.gearIco(g,44)+'<b>'+A.esc(g.n)+'</b>':'<span class="em">空</span>')+(c?'<i>'+c+'</i>':'')+'</button>'};
  var S=A.EQ_SL,by=function(id){return S.filter(function(s){return s[0]===id})[0]};
  var restore=window.mzScroll(st);st.innerHTML='<button class="bk" data-x="1">← 返回</button><div class="ttl">🛡 裝備<small>'+(i>=0?'探險中：穿脫這一局背包裡的裝備':run?'這位英雄不在這一局的隊伍裡':'決定下次探險穿什麼（資料在個人倉庫）')+'</small></div>'
   +'<div class="L"><div class="hn">'+A.esc(d.n)+'<small>幻境 Lv.'+A.mzHLv(k)+'</small></div><div class="portrait"></div>'
   +'<div class="col a">'+['main','head','body'].map(function(x){return slot(by(x))}).join('')+'</div><div class="col b">'+['off','legs','acc'].map(function(x){return slot(by(x))}).join('')+'</div>'
   +'<div class="tre">'+(tr?A.treIco(tr,52)+'<div><b>💎 '+A.esc(tr.n)+' Lv.'+tr.lv+'</b><small>'+A.esc(A.treTxt(tr))+'</small></div>':'<div style="flex:1;text-align:center"><b>💎 至寶</b><small>還沒有帶至寶（在個人倉庫指定）</small></div>')+'</div></div>'
   +'<div class="R"><div class="tabs"><button data-t="st"'+(tab==='st'?' class="on"':'')+'>📊 屬性</button><button data-t="bag"'+(tab==='bag'?' class="on"':'')+'>🎒 背包</button><button data-t="wh"'+(tab==='wh'?' class="on"':'')+'>🏠 倉庫</button>'+(forgeMode?'<button data-t="gem" class="'+(tab==='gem'?'on':'')+'">💎 鑲嵌</button>':'')+'</div>'
   +'<div class="pane" id="lxgP">'+(tab==='gem'?gemPane(k):tab==='st'?stPane(k):tab==='bag'?bagPane(k):whPane(k))+'</div></div>';
  var frame=st.querySelector('.portrait'),src=A.heroPic&&A.heroPic(k);
  function fallback(){frame.innerHTML='<div class="hsh"></div><div class="hero" style="background-image:url('+A.imU('h_'+k+'_walk')+')"></div>'}
  if(src){
    var art=D.createElement('img');art.alt=d.n;art.onerror=fallback;frame.appendChild(art);art.src=src;
  }else fallback();
  restore();st.querySelector('[data-x]').onclick=close;if(tab==='gem')gemBind(st,k);
  [].forEach.call(st.querySelectorAll('.tabs button'),function(b){b.onclick=function(){tab=b.dataset.t;draw()}});
  [].forEach.call(st.querySelectorAll('.slot'),function(b){b.onclick=function(){if(tab==='gem'){const q=eq.find(v=>v.slot===b.dataset.sl);if(A.gemCap(q)){gemSel=q.gid;gemIdx=0;draw();return}}sl=sl===b.dataset.sl?null:b.dataset.sl;if(tab==='st'||tab==='gem')tab=inRun()?'bag':'wh';draw()}});
  [].forEach.call(st.querySelectorAll('.flt button'),function(b){b.onclick=function(){sl=b.dataset.s||null;draw()}});
  [].forEach.call(st.querySelectorAll('[data-on]'),function(b){b.onclick=function(){A.gearEquip(b.dataset.on,i);A.sfx('sfx-sel',.5);draw()}});
  [].forEach.call(st.querySelectorAll('[data-off]'),function(b){b.onclick=function(){A.gearOff(i,b.dataset.off);draw()}});
  [].forEach.call(st.querySelectorAll('[data-won]'),function(b){b.onclick=function(){var W=A.wh(),n=A.name(k),q=W.g.filter(function(z){return z.gid===b.dataset.won})[0];if(!q||q.hold)return;if(A.wpnOk&&!A.wpnOk(k,q)){A.wpnNo(k,q);return}W.g.forEach(function(z){if(z!==q&&z.on===n&&z.slot===q.slot)z.on=''});q.on=n;A.whStore();A.sfx('sfx-sel',.5);draw()}});
  [].forEach.call(st.querySelectorAll('[data-woff]'),function(b){b.onclick=function(){var q=A.wh().g.filter(function(z){return z.gid===b.dataset.woff})[0];if(!q)return;q.on='';A.whStore();draw()}})}
function open(k,cb,forge=false){forgeMode=forge;if(!api())return false;if(!D.getElementById('lxgCss')){var s=D.createElement('style');s.id='lxgCss';s.textContent=CSS;D.head.appendChild(s)}
  cur=k;onClose=cb||null;sl=null;gemSearch='';gemSel='';tab=forge?'gem':'st';if(!el){el=D.createElement('div');el.id='lxgear';el.appendChild(D.createElement('div')).className='st';D.body.appendChild(el);addEventListener('resize',fit)}
  el.style.display='block';try{wasP=A.paused;A.paused=true}catch(e){}fit();draw();return true}
/* 舊的裝備大畫面不再打開：一律改開英雄圖鑑的「🛡 裝備」分頁(forge＝工作台來的⇒直接在鑲嵌技能) */
function dexOpen(k,cb,forge){if(!api())return false;if(window.__mzDexOpen){dx.k=null;dx.sub=forge?'gem':'eq';window.__mzDexOpen(k,'gear',cb,'eq');return true}return open(k,cb,forge)}
function close(){forgeMode=false;if(!el)return;el.style.display='none';try{A.paused=wasP}catch(e){}var c=onClose;onClose=null;if(c)c()}
/* 招式頁上方的成長條 */
function skExtra(k){if(!api())return '';if(!D.getElementById('lxgCss')){var s=D.createElement('style');s.id='lxgCss';s.textContent=CSS;D.head.appendChild(s)}
  var L=A.sklLv(k),x=A.sklExp(k),lo=A.treCum(L),nx=L>=A.SKL_MAX?0:A.treCum(L+1),pc=nx?Math.max(0,Math.min(100,Math.round((x-lo)/(nx-lo)*100))):100,T=A.talLv(k),B=A.bulLv(k),W=A.wh(),pips=function(n,m){var h='';for(var i=1;i<=m;i++)h+='<span class="pip'+(i<=n?' on':'')+'"></span>';return h};
  return '<div class="lxgrow"><div><b>📗 技能 Lv.'+L+(L>=A.SKL_MAX?'（滿級 💎）':'')+'</b><div class="bar"><i style="width:'+pc+'%"></i></div>'+(nx?'經驗 '+Math.floor(x-lo)+' / '+(nx-lo):'已經練到最高')+'<br>技能傷害 +'+(L-1)*A.SKL_PCT+'%（去探險就會慢慢升）</div>'
   +'<div><b>✨ 天賦 第 '+T+' 階</b>（最高 4 階）<br>'+pips(T,4)+'<br>'+(T>=4?'已經封頂':'角色升到 Lv.'+(T+1)*10+' 進下一階')+'</div>'
   +'<div><b>🌟 極限爆發 Lv.'+B+(B>=A.BUL_MAX?'（滿級）':'')+'</b><br>'+pips(B,A.BUL_MAX)+'<br>爆發傷害 +'+(B-1)*A.BUL_PCT+'%　🍑 果實 '+W.fruit+' 顆<br><button id="lxgFeed"'+(B>=A.BUL_MAX||W.fruit<1?' disabled':'')+'>'+(B>=A.BUL_MAX?'已經滿級':W.fruit<1?'沒有果實':'吃 1 顆果實升級')+'</button></div></div>'}
/* ★ 12-14 老師：「三個技能等級和經驗條直接移到技能說明內的後方連接在一起」——不再放上方三個方塊，改成三小段，由圖鑑接在各自說明文字的後面 */
function levelBtn(n,l,max){
 return (l>=max?' Max':'')+'<button type="button" data-preview="'+n+'" style="height:1.65em;min-width:0;padding:0 .55em;margin:0;color:white;background:#51429c;border:1px solid #8070d0">等級預覽</button>'
}
/* ★ 12-19 老師：技能升級改成依定位加不同項目(傷害／狀態時間／成功率／補血／護盾／冷卻)，文字由 game.html sklFxTxt 提供。
   ★ T1218q 總部複核 Codex fire1218：等級預覽照實際規則寫(game.html sklB／BUL_PCT 只加在「這招造成的傷害」)，
   不再用描述關鍵字猜傷害類型；治療、護盾、狀態與持續時間不隨等級變。技能滿級另得英雄寶石。 */
function showLevels(k,n,btn){
 if(!api()||!A.HD[k]||!A.HD[k][n])return
 const old=D.getElementById('lxgLvDlg');if(old)old.remove()
 const s=A.HD[k][n],burst=n==='bu',max=burst?A.BUL_MAX:A.SKL_MAX,
 level=burst?A.bulLv(k):A.sklLv(k,n),step=burst?A.BUL_PCT:A.SKL_PCT,
 ref=btn&&btn.closest&&btn.closest('.skb'),fp=ref&&ref.querySelector('p'),fs=fp?getComputedStyle(fp).fontSize:'16px'
 const box=D.createElement('dialog');box.id='lxgLvDlg'
 box.style.cssText='width:min(32em,90vw);max-height:86dvh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;border:3px solid #8171cb;border-radius:1em;color:#302454;background:#faf9ff;padding:0;font:inherit;font-size:'+fs
 box.innerHTML='<header style="position:sticky;top:0;background:#40357c;color:white;padding:.55em;display:flex;align-items:center;justify-content:space-between;gap:.5em"><b></b><button type="button" style="font:inherit;color:#302454;border-radius:1em;padding:.15em .8em;min-height:2em">關閉</button></header><section style="padding:.6em"><p style="margin:0 0 .4em"></p><p style="margin:0 0 .5em;color:#6a5a9a;font-size:.9em"></p></section>'
 box.querySelector('b').textContent=s.n+' · 等級預覽'
 const panel=box.querySelector('section'),ps=panel.querySelectorAll('p')
 ps[0].textContent=s.d||''
 const kd=!burst&&A.sklKind?A.sklKind(k,n):'d',KI=A.SKF_INFO&&A.SKF_INFO[kd]
 ps[1].textContent=burst?'吃果實升級；每升 1 級，爆發傷害 +'+step+'%。':'用這招就會累積經驗。這招是「'+(KI?KI[0]:'傷害型')+'」：每升 1 級，'+(KI?KI[1]+(KI[2]<0?' -'+(-KI[2]):' +'+KI[2])+(kd==='r'?' 個百分點':'%'):'這招傷害 +'+step+'%')+'（依這招的定位決定升級加哪一項）。升到滿級還會得到 1 顆英雄寶石。'
 for(let i=1;i<=max;i++){
   const row=D.createElement('div')
   row.style.cssText='padding:.32em .5em;margin-top:.2em;border-radius:.4em;background:'+(i===level?'#ffe6a6;font-weight:800':'#eeeafa')
   row.textContent='Lv.'+i+(i===max?'（Max）':'')+(i===level?' ← 現在':'')+'　'+(i===1?'基礎效果':burst?'爆發傷害 +'+(i-1)*step+'%':A.sklFxTxt?A.sklFxTxt(k,n,i):'這招傷害 +'+(i-1)*step+'%')+(i===max&&!burst?'・得英雄寶石':'')
   panel.appendChild(row)
 }
 const close=e=>{if(e)e.stopPropagation();try{box.close()}catch(_){box.remove()}}
 box.querySelector('header button').onclick=close
 box.addEventListener('click',e=>{if(e.target===box)close(e)})
 box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}})
 box.addEventListener('wheel',e=>e.stopPropagation(),{passive:true})
 box.onclose=()=>box.remove()
 D.body.appendChild(box)
 if(box.showModal)box.showModal();else box.setAttribute('open','')
}
function skParts(k){if(!api())return null;var one=function(n){var L=A.sklLv(k,n),x=A.sklExp(k,n),lo=A.treCum(L),nx=L>=A.SKL_MAX?0:A.treCum(L+1),pc=nx?Math.max(0,Math.min(100,Math.round((x-lo)/(nx-lo)*100))):100;return '<span class="skx">📗 技能 Lv.'+L+levelBtn(n,L,A.SKL_MAX)+'<i class="br"><i style="width:'+pc+'%"></i></i>'+(nx?'經驗 '+Math.floor(x-lo)+'/'+(nx-lo):'最高了')+'</span>'};   /* ★ 12-14 老師：技能一、技能二各自的等級與經驗 */
  var L=A.sklLv(k),x=A.sklExp(k),lo=A.treCum(L),nx=L>=A.SKL_MAX?0:A.treCum(L+1),pc=nx?Math.max(0,Math.min(100,Math.round((x-lo)/(nx-lo)*100))):100,T=A.talLv(k),B=A.bulLv(k),W=A.wh(),pips=function(n,m){var h='';for(var i=1;i<=m;i++)h+='<i class="pp'+(i<=n?' on':'')+'"></i>';return h};
  return {s1:one('s1'),s2:one('s2'),sk:'<span class="skx">📗 技能 Lv.'+L+(L>=A.SKL_MAX?'（滿級 💎）':'')+'<i class="br"><i style="width:'+pc+'%"></i></i>'+(nx?'經驗 '+Math.floor(x-lo)+'/'+(nx-lo):'最高了')+'・傷害 +'+(L-1)*A.SKL_PCT+'%</span>',
    tal:'<span class="skx">✨ 第 '+T+' 階'+pips(T,4)+(T>=4?'已經封頂':'角色 Lv.'+(T+1)*10+' 進下一階')+'</span>',
    bu:'<span class="skx">🌟 爆發 Lv.'+B+levelBtn('bu',B,A.BUL_MAX)+pips(B,A.BUL_MAX)+'🍑 果實 '+W.fruit+' 顆<button id="lxgFeed"'+(B>=A.BUL_MAX||W.fruit<1?' disabled':'')+'>'+(B>=A.BUL_MAX?'已經滿級':W.fruit<1?'沒有果實':'吃 1 顆升級')+'</button></span>'}}
function skBind(k,root,redraw){root.querySelectorAll('[data-preview]').forEach(btn=>btn.onclick=e=>{e.stopPropagation();showLevels(k,btn.dataset.preview,btn)});var b=root.querySelector('#lxgFeed');if(!b)return;b.onclick=function(e){e.stopPropagation();if(!b._ask){b._ask=1;b.textContent='確定要吃嗎？';return}var r=A.bulFeed(k);if(r==='ok'){A.sfx('sfx-level-up',.6);A.toast('🌟 '+A.HD[k].n+' 的極限爆發升到 Lv.'+A.bulLv(k)+'！',2600)}redraw()}}
/* ===== ★ 12-20 老師：舊的「裝備」大畫面拿掉，整合進英雄圖鑑的「🛡 裝備」分頁 =====
   一頁裡有：六件裝備＋至寶(點一下看可以換的)、「⚡ 一鍵最強裝備」、戰鬥能力清單(不放四維圖)、「💎 鑲嵌技能」。
   點清單裡的裝備＝先預覽：右邊能力清單直接顯示換上後的變化(綠色上升、紅色下降)，再按「穿上」才真的換。
   探險中：穿脫這一局包包裡的；不在探險：決定下次穿倉庫裡哪一件(跟個人倉庫同一份資料)。 */
var dx={sl:null,pv:null,sub:'eq',k:null},redrawFn=null;
function rd(){if(redrawFn)redrawFn();else draw()}
function statsW(k,eq,tre){var Q=A.hStats(k),b=A.eqSum({k:k,eq:eq,tre:tre});var hp0=Q.hp*4,hpA=b.hp*4+Math.round(hp0*b.hpPct/100);return {Q:Q,b:b,hp:hp0+hpA,atk:Q.atk+b.atk,sp:Q.sp+b.sp,spd:Q.spd+b.spd}}
function statVals(S){var b=S.b,r=function(v){return Math.round((+v||0)*10)/10};return [
 ['❤ HP',Math.round(S.hp/4),'',1],['⚔ 攻擊',S.atk,''],['🛡 防禦',(S.Q.def||0)+Math.min(30,b.dr||0),''],['✦ 特技',S.sp,''],['💨 速度',S.spd,''],
 ['🛡 防具防禦',Math.min(30,b.dr||0),''],['💥 所有傷害',r(b.allDmg),'%'],['🗡 普攻傷害',r(b.naDmg),'%'],['📗 技能傷害',r(b.skDmg),'%'],['🎯 暴擊率',r(b.crit),'%'],
 ['🍃 閃避率',r(b.dodge),'%'],['💗 10秒回血',r(b.regenPct),'%'],['🔰 開場護盾',Math.round((b.openShield||0)*4),''],['⚡ 開場能量',b.openEnergy||0,'']]}
function statList(k,alt){var c=statVals(statsW(k,worn(k),treOf(k))),a=alt?statVals(statsW(k,alt.eq,alt.tre)):null;
 return '<div class="stt dxS">'+c.map(function(x,i){var v=a?a[i][1]:x[1],d=a?Math.round((a[i][1]-x[1])*10)/10:0;
  return '<div'+(x[3]?' class="w"':'')+'><span>'+x[0]+'</span><span><b>'+v+x[2]+'</b>'+(d?'<i class="'+(d>0?'up':'dn')+'">'+(d>0?'▲ +':'▼ ')+d+x[2]+'</i>':'')+'</span></div>'}).join('')+'</div>'}
function dxCands(k){var s=dx.sl,i=ti(k),run=inRun(),n=A.name(k);if(!s)return null;
 if(s==='tre'){if(run)return [];return A.wh().t.filter(function(q){return q.on!==n})}
 if(run){if(i<0)return [];return (A.S0.gearBag||[]).filter(function(q){return q.slot===s})}
 return A.wh().g.filter(function(q){return q.slot===s&&q.on!==n&&!q.hold})}
function dxAlt(k,q){var eq=worn(k).slice(),tre=treOf(k);if(!q)return null;if(dx.sl==='tre')tre=q;else{eq=eq.filter(function(x){return x.slot!==q.slot});eq.push(q)}return {eq:eq,tre:tre}}
function dxOn(k,q){var i=ti(k),n=A.name(k);if(!q)return;
 if(dx.sl==='tre'){if(inRun())return;var W=A.wh();W.t.forEach(function(z){if(z!==q&&z.on===n)z.on=''});q.on=n;A.whStore();return}
 if(A.wpnOk&&!A.wpnOk(k,q)){A.wpnNo(k,q);return}
 if(inRun()){if(i>=0)A.gearEquip(q.gid,i);return}
 if(q.hold)return;A.wh().g.forEach(function(z){if(z!==q&&z.on===n&&z.slot===q.slot)z.on=''});q.on=n;A.whStore()}
function dxOff(k,s){var i=ti(k),n=A.name(k);
 if(s==='tre'){if(inRun())return;var t=treOf(k);if(t){t.on='';A.whStore()}return}
 if(inRun()){var g=worn(k).filter(function(x){return x.slot===s})[0];if(g&&i>=0)A.gearOff(i,g.gid);return}
 A.wh().g.forEach(function(z){if(z.on===n&&z.slot===s)z.on=''});A.whStore()}
function dxBest(k){var run=inRun(),i=ti(k),n=A.name(k),c=0,sc=A.gearScore||function(){return 0};if(run&&i<0)return 0;
 A.EQ_SL.forEach(function(S){var s=S[0],cur=worn(k).filter(function(x){return x.slot===s})[0]||null,pool=run?(A.S0.gearBag||[]).filter(function(q){return q.slot===s}):A.wh().g.filter(function(q){return q.slot===s&&!q.hold&&(!q.on||q.on===n)}),best=null;
  pool.forEach(function(q){if(A.wpnOk&&!A.wpnOk(k,q))return;if(sc(q)>sc(best))best=q});
  if(best&&best!==cur&&sc(best)>sc(cur)){var s0=dx.sl;dx.sl=s;dxOn(k,best);dx.sl=s0;c++}});
 return c}
function dexPane(k){if(!api())return '';if(dx.k!==k){dx.k=k;dx.sl=null;dx.pv=null}
 var run=inRun(),i=ti(k),eq=worn(k),tr=treOf(k),tiles=A.EQ_SL.map(function(s){var g=eq.filter(function(q){return q.slot===s[0]})[0];
  return '<button class="dxT'+(dx.sl===s[0]?' on':'')+'" data-dsl="'+s[0]+'"'+(g?' style="border-color:'+A.esc(g.color||'#d8c08a')+'"':'')+'><small>'+s[2]+' '+s[1]+'</small>'+(g?A.gearIco(g,40)+'<b>'+A.esc(String(g.n).replace(/^【幻境】/,''))+'</b>':'<span class="em">空</span>')+'</button>'}).join('')
  +'<button class="dxT tre'+(dx.sl==='tre'?' on':'')+'" data-dsl="tre"><small>💎 至寶</small>'+(tr?A.treIco(tr,40)+'<b>'+A.esc(tr.n)+' Lv.'+tr.lv+'</b>':'<span class="em">空</span>')+'</button>';
 var note=run&&i<0?'這位英雄不在這一局的隊伍裡，探險中不能換裝。':run?'探險中：穿脫這一局包包裡的裝備（至寶回茶館才能換）':'不在探險：決定下次探險穿什麼（資料在個人倉庫）';
 var h='<div class="dxe">'+(dx.sub==='gem'?'':'<div class="dxTop">'+tiles+'</div>')+'<div class="dxBar"><button class="dxB best" data-dxbest="1"'+(run&&i<0?' disabled':'')+'>⚡ 一鍵最強裝備</button><button class="dxB'+(dx.sub==='eq'?' on':'')+'" data-dxsub="eq">📊 裝備與能力</button><button class="dxB'+(dx.sub==='gem'?' on':'')+'" data-dxsub="gem">💎 鑲嵌技能</button><small>'+note+'</small></div>';
 if(dx.sub==='gem')return h+'<div class="dxGem">'+dxGemPane(k)+'</div></div>';
 var L=dxCands(k),pv=null,list='';
 if(dx.sl){var curG=dx.sl==='tre'?tr:eq.filter(function(q){return q.slot===dx.sl})[0];
  /* ★ 老師 12-25「裝備清單排版太糟，被擠成很多行」：上排＝圖示＋名稱＋誰穿著＋按鈕，詞條改成下面整排的小格(強化過的直接寫強化後的數值) */
  var tre=dx.sl==='tre',card=function(q,cls,at,bd,wh,btn){var fx=tre?String(A.treTxt(q)).split('、'):(A.gearTxtE||A.gearTxtM)(q);
   return '<div class="gr dxG '+cls+'"'+at+' style="border-color:'+A.esc(bd)+'">'+(tre?A.treIco(q,38):A.gearIco(q,38))+'<div class="dxN"><b>'+A.esc((q.rn?q.rn+'・':'')+q.n+(tre?'':enTx(q)))+'</b>'+(A.wpnTag&&!tre?A.wpnTag(q):'')+wear(wh)+'</div>'+btn+'<div class="dxF">'+(!tre&&(q.en|0)>0?'<span class="en">⚒ 強化 +'+(q.en|0)+'　數值已加 '+(q.en|0)*20+'%</span>':'')+fx.map(function(x){return '<span>'+A.esc(x.replace(/\(每點[^)]*\)/,''))+'</span>'}).join('')+'</div></div>'};
  if(curG)list+=card(curG,'cur','',curG.color||'#ecd9a8','現在穿著',(tre&&run)?'':'<button class="gb o" data-dxoff="1">卸下</button>');
  if(!L.length)list+='<p class="nt">'+(dx.sl==='tre'?(run?'探險中不能換至寶。':'倉庫裡沒有其他至寶。'):(run?'包包裡沒有這個部位的裝備。':'倉庫裡沒有這個部位的其他裝備。'))+'</p>';
  L.forEach(function(q){var sel=dx.pv===q.gid;if(sel)pv=q;var no=dx.sl!=='tre'&&A.wpnOk&&!A.wpnOk(k,q),who=q.on?q.on+' 穿著':'';
   list+=card(q,'dxC'+(sel?' sel':''),' data-dxpv="'+A.esc(q.gid)+'"',sel?'#2e8b4a':(q.color||'#ecd9a8'),who,no?'<button class="gb o" disabled>不能拿</button>':'<button class="gb" data-dxon="'+A.esc(q.gid)+'">'+(curG?'換上':'穿上')+'</button>')})}
 return h+'<div class="dxBody'+(dx.sl?'':' wide')+'">'+(dx.sl?'<div class="dxL">'+list+'</div>':'')+'<div class="dxR"><div class="dxRh">'+(pv?'👀 預覽：換上「'+A.esc(pv.n)+'」之後':'⚔ 戰鬥能力')+'</div>'+statList(k,pv?dxAlt(k,pv):null)+'</div></div></div>'}
function dexBind(k,root,redraw){if(!api())return;redrawFn=redraw;
 root.querySelectorAll('[data-dsl]').forEach(function(b){b.onclick=function(){var s=b.dataset.dsl;dx.sl=dx.sl===s?null:s;dx.pv=null;dx.sub='eq';A.sfx('sfx-sel',.4);redraw()}});
 root.querySelectorAll('[data-dxsub]').forEach(function(b){b.onclick=function(){dx.sub=b.dataset.dxsub;redraw()}});
 root.querySelectorAll('[data-dxbest]').forEach(function(b){b.onclick=function(){var n=dxBest(k);A.toast(n?'⚡ 換上了 '+n+' 件更強的裝備':'身上已經是最強的了（或沒有可以換的）',1800);if(n)A.sfx('sfx-sel',.6);dx.pv=null;redraw()}});
 root.querySelectorAll('[data-dxpv]').forEach(function(b){b.onclick=function(e){if(e.target.closest('button'))return;dx.pv=dx.pv===b.dataset.dxpv?null:b.dataset.dxpv;redraw()}});
 root.querySelectorAll('[data-dxon]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var L=dxCands(k)||[],q=L.filter(function(z){return z.gid===b.dataset.dxon})[0];dxOn(k,q);A.sfx('sfx-sel',.5);dx.pv=null;redraw()}});
 root.querySelectorAll('[data-dxoff]').forEach(function(b){b.onclick=function(){dxOff(k,dx.sl);dx.pv=null;redraw()}});
 if(dx.sub==='gem')gemBind(root,k)}
function dexCss(){if(D.getElementById('lxdxCss'))return;var s=D.createElement('style');s.id='lxdxCss';
 s.textContent=CSS.split('\n').join('').split('}').filter(function(r){return /#lxgear \.(stt|gr|gb|nt|gem|socket|catalog)/.test(r)}).map(function(r){return r.replace(/#lxgear /g,'#lxdex .dxe ')+'}'}).join('\n')
 +'#lxdex .dxe{display:flex;flex-direction:column;gap:8px;height:100%}'
 +'#lxdex .dxTop{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}'
 +'#lxdex .dxT{min-height:96px;border-radius:14px;border:3px solid #d8c08a;background:#fffaf0;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 2px;color:#3a2a10}'
 +'#lxdex .dxT small{font-size:13px;font-weight:800;color:#7a5a20;white-space:nowrap}#lxdex .dxT b{font-size:12.5px;line-height:1.15;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lxdex .dxT .em{color:#b8a888;font-size:14px}'
 +'#lxdex .dxT.on{background:#ffe9a8;box-shadow:0 0 0 3px #ffb020}#lxdex .dxT.tre{background:#f6efff;border-color:#b69be6}'
 +'#lxdex .dxBar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#lxdex .dxBar small{flex:1 1 200px;font-size:13px;color:#7a6a4a}'
 +'#lxdex .dxB{min-height:42px;padding:2px 14px;border-radius:12px;border:2px solid #d8c08a;background:#fff;font:inherit;font-size:16px;font-weight:800;color:#5a3a10;cursor:pointer}#lxdex .dxB.on{background:#ffdf88;border-color:#c49020}'
 +'#lxdex .dxB.best{background:linear-gradient(#ffe066,#ffb627);border-color:#c47a00;color:#4a2600}#lxdex .dxB:disabled{opacity:.5}'
 +'#lxdex .dxBody{display:flex;gap:10px;min-height:0;flex:1}#lxdex .dxL{flex:1;min-width:0;overflow:auto}#lxdex .dxR{flex:1.25;min-width:0}#lxdex .dxS div{gap:4px}#lxdex .dxS div>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}'+'#lxdex .dxe .dxS{gap:4px 8px}#lxdex .dxBody.wide .dxS{grid-template-columns:repeat(4,1fr)}#lxdex .dxBody.wide .dxS div.w{grid-column:span 2}'
 +'#lxdex .dxL{flex:1.35;padding:6px 4px 0 0}#lxdex .dxe .dxG{display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;align-items:center;padding:8px 10px}#lxdex .dxe .dxG .dxN{min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:3px 6px}#lxdex .dxe .dxG .dxN>b{font-size:17px;line-height:1.25}#lxdex .dxe .dxG .gb{min-width:76px}#lxdex .dxe .dxG .dxF{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 6px}#lxdex .dxF span{padding:1px 9px;border-radius:9px;background:#fff;border:1.5px solid #e4d2a2;font-size:14px;line-height:1.45;color:#3a2a10}#lxdex .dxF span.en{background:#ffe2d8;border-color:#e08a6a;color:#a3260f;font-weight:800}'
 +'#lxdex .dxRh{font-weight:900;color:#5a3a10;margin:0 0 6px;font-size:16px}#lxdex .dxS i{font-style:normal;font-size:12px;font-weight:900;line-height:1.1;white-space:nowrap}#lxdex .dxS div>span:last-child{display:flex;align-items:baseline;gap:4px;white-space:nowrap}#lxdex .dxS i.up{color:#1f9d45}#lxdex .dxS i.dn{color:#d0342c}'
 +'#lxdex .dxe .stt div{font-size:14px;padding:3px 8px}#lxdex .dxe .stt div b{font-size:16px}#lxdex .dxC{cursor:pointer}#lxdex .dxC.sel{background:#eaffe9}#lxdex .gr.cur{background:#fff8e0}'
 +'#lxdex .dxGem{flex:1;min-height:0;display:flex}'+'#lxdex .gsW{display:flex;gap:10px;flex:1;min-height:0;font-size:14px}#lxdex .gsL{flex:1;min-width:0;overflow:auto}#lxdex .gsR{flex:1.25;min-width:0;display:flex;flex-direction:column;gap:4px}'+'#lxdex .gsRow{display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:10px;background:#fffaf0;border:2px solid #efe0bd}#lxdex .gsRow.on{border-color:#ffb020;background:#fff3cf}'+'#lxdex .gsN{width:96px;flex:none;display:flex;flex-direction:column;line-height:1.15}#lxdex .gsN b{font-size:13px;color:#7a5a20}#lxdex .gsN small{font-size:11.5px;color:#6a5a3a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+'#lxdex .gsS{flex:1;min-width:0;display:flex;gap:4px}#lxdex .gsX{color:#b8a888;font-size:13px}'+'#lxdex .gsB{flex:1;min-width:0;min-height:36px;display:flex;align-items:center;gap:3px;padding:2px 5px;border-radius:9px;border:2px solid #e1cca4;background:#fff;font:inherit;font-size:12.5px;font-weight:700;color:#373352;cursor:pointer}'+'#lxdex .gsB span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lxdex .gsB.em{color:#a898b8}#lxdex .gsB.off{opacity:.6}#lxdex .gsB.active{border-color:#a06c0f;background:#ffdf88;box-shadow:0 0 0 2px #ffb020}'+'#lxdex .gsB .gc,#lxdex .gsH .gc,#lxdex .gsCur .gc,#lxdex .gsL .catalog .gc{display:inline-block;flex:none;width:22px;height:22px;margin-right:4px;vertical-align:middle;background:url(../muzha-test/img/skill-gems.png) no-repeat;background-size:200% 200%}'+'#lxdex .gsCur{background:linear-gradient(120deg,#273054,#39416d);color:#fff5cf;border-radius:12px;padding:6px 10px;margin-bottom:6px}#lxdex .gsCur small{display:block;color:#e1e7ff;font-size:12.5px}#lxdex .gsCur div{margin-top:3px}'+'#lxdex .gsAct{display:flex;gap:6px;margin-top:4px}#lxdex .gsAct button{font:inherit;font-size:13px;padding:3px 10px;border-radius:9px;border:2px solid #e1cca4;background:#fffaf0;color:#373352;cursor:pointer}'+'#lxdex .gsQ{box-sizing:border-box;width:100%;padding:6px 10px;font:inherit;border-radius:10px;border:2px solid #e1cca4;margin-bottom:6px}#lxdex .gsMsg{color:#a23916;font-weight:bold}'+'#lxdex .gsH{font-weight:900;color:#5a3a10;margin:6px 0 3px}#lxdex .gsL .catalog{display:flex;flex-direction:column;gap:5px}'+'#lxdex .gsL .catalog button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:2px;font:inherit;padding:5px 8px;border-radius:10px;border:2px solid #e1cca4;background:#fffaf0;color:#373352;cursor:pointer}#lxdex .gsL .catalog button:disabled{opacity:.6;cursor:default}#lxdex .gsL .catalog small{font-size:12.5px;color:#615574}#lxdex .gsL .catalog em{font-style:normal;color:#11675d;font-size:12.5px;font-weight:700}';
 D.head.appendChild(s)}

window.__mzGear={atForge:()=>(forgeMode&&tab==='gem'&&el?.style.display==='block')||(dx.sub==='gem'&&!!window.__mzDexIsOpen?.()),open:dexOpen,oldOpen:open,dexPane:function(k){dexCss();return dexPane(k)},dexBind:dexBind,dexReset:function(sub){dx.k=null;dx.sub=sub||'eq'},close:close,isOpen:function(){return !!(el&&el.style.display!=='none')},skExtra:skExtra,skParts:skParts,skBind:skBind,radarHtml:radarHtml,radarNote:function(){return R4NOTE},_set:function(t,s){tab=t;sl=s||null;draw()}};
})();
