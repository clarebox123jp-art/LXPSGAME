/* ★ T1218gw 幻境迷宮 BOSS 副本機制（老師 2026-12-29：「把ff14的機制放進小英雄的各種boss使用，要畫專屬的特效」「讓小英雄迷宮的每隻boss都有至少2~3種機制要處理」「原本就設計好的保留，放不重複的給他」）
   ● 51 隻 BOSS（貓、樹、杏花妖、台灣 26、秘境 14、八龍王）原本的招式完全不動，每隻另外加 3 種機制，挑牠原本沒有的類型（PLAN）。每隻至少 2 種一個人也能處理。
   ● 八種：iron 鋼鐵(離開圈)、donut 月環(進圈)、stack 分攤(集合)、spread 散開、knock 擊退(別撞刺)、tether 連線(拉斷)、tower 踩塔、bust 死刑。
   ● 沒處理好(老師定)：鋼鐵、月環＝扣最大血 50%＋1 層易傷(每層受傷 +25%)；分攤、散開、擊退、連線＝直接倒下；踩塔有空塔＝全隊扣 50%；死刑＝被點名的人扣 150%，只有坦克能進紅圈平分，其他職業待在紅圈裡直接倒下。
     輔助模式(assist)：直接倒下改成扣約 60% 血，其他傷害照舊 ×.6。保命、免死、無敵照樣有效。
   ● 判定、傷害都在隊長那台；隊友那台由 netMsg('bm'／'bmx') 收到後自己畫、自己被推。電腦隊友會自己處理機制（踩塔會留一座給玩家）。
   ● 特效全部自己畫：11 種屬性各一套地面陣紋＋立體裝飾，51 隻各一個專屬圖騰，不用 FF14 圖示。
   緊急關閉：網址加 ?bm=0 或 localStorage mz_bm_off=1 */
(function(){
const SRC=function(){
const OFF=(()=>{try{return /[?&]bm=0/.test(location.search)||localStorage.getItem('mz_bm_off')==='1'}catch(e){return false}})();
if(OFF)return;
const CAST=4.2,FIRST=7,REST=10,CUT=205,SHARE=70,APART=72,TWR=46,BUSTR=68,SPIKE=34,VU_T=20,VU_MAX=4;
const KIND={
 iron:{n:'鋼鐵',tip:'快離開圓圈！',g:'牠腳下出現大圓圈，唸完前跑到圈外。沒躲開扣 50% 血，還會易傷。'},
 donut:{n:'月環',tip:'快躲進牠身邊的安全圈！',g:'只有牠身邊的亮圈安全，趕快靠過去。沒躲進去扣 50% 血，還會易傷。'},
 stack:{n:'分攤',two:1,g:'有人頭上掉下重物，大家靠過去一起扛。人數不夠，圈裡的人會直接倒下。'},
 spread:{n:'散開',two:1,tip:'大家散開，圈圈不要碰到別人！',g:'每個人身上都有圈，不要讓圈碰到別人。碰到的人會直接倒下。'},
 knock:{n:'擊退',g:'會被用力推向尖刺那一邊，先跑到另一邊站好。撞上尖刺會直接倒下。'},
 tether:{n:'連線',two:1,tip:'被連在一起的兩個人快跑遠，把線扯斷！',g:'兩個人被線連住，往相反方向跑到線斷掉。沒扯斷，兩個人都會直接倒下。'},
 tower:{n:'踩塔',g:'每座柱子下面都要站人。只要有一座沒人踩，全隊都扣 50% 血。'},
 bust:{n:'死刑',g:'被點名的人舉盾擋住(傷害是最大血的 150%)。只有坦克可以進紅圈幫忙分擔，其他職業要離開紅圈，不然會直接倒下。'}};
/* 每隻 BOSS：[特效屬性, 圖騰, [機制,招名]…]。避開原本就有的類型：環形招和「靠近」不放月環、「遠離」不放鋼鐵、抵風不放擊退、龍王有甩尾所以不放鋼鐵和擊退；
   台灣／秘境 BOSS 的爆發最後一波本來就是躲安全圈，所以都不放月環。 */
const PLAN={
 cat:['fire','paw','donut 狐火環舞','bust 貓王獵物','spread 狐火分身'],
 tree:['grass','root','donut 根牢月環','tower 鎮根石樁','tether 藤蔓纏身'],
 xing:['flower','blossom','donut 落花圓舞','knock 春風拂面','tether 紅線姻緣'],
 tw01:['fire','bowl','iron 滷鍋爆沸','stack 大鍋分食','tower 壓住鍋蓋'],
 tw02:['fire','pine','bust 一刀切酥','spread 熱糖飛濺','knock 烤箱熱風'],
 tw03:['dark','tofu','iron 臭氣炸開','tether 臭味相連','knock 排風巨扇'],
 tw04:['grass','ring','tower 年輪封印','tether 古藤牽絆','bust 千年樹矛'],
 tw05:['water','tent','knock 巨腕推浪','stack 同舟共濟','bust 觸手絞纏'],
 tw06:['dark','drop','iron 染缸潑灑','spread 染料四濺','tower 曬布木樁'],
 tw07:['water','cup','iron 珍珠滾爆','stack 分享大波霸','bust 吸管穿心'],
 tw08:['water','mirror','knock 湖面倒流','tether 鏡影雙生','tower 四方銅鏡'],
 tw09:['light','t101','tower 避雷高塔','spread 煙火散射','bust 塔尖雷罰'],
 tw10:['earth','peak','iron 崩天巨岩','stack 齊力頂石','knock 山風滾石'],
 tw11:['dark','lamp','iron 鬼火爆燃','tower 點放水燈','tether 牽魂紅線'],
 tw12:['fire','sunset','knock 夕潮推岸','stack 阿給分食','bust 落日一擊'],
 tw13:['earth','pick','iron 礦坑爆破','tower 礦坑支柱','spread 芋圓亂彈'],
 tw14:['fire','ball','bust 紅毛重砲','knock 砲風震退','stack 合力擋彈'],
 tw15:['earth','box','iron 貨櫃砸落','tether 磁鎖相連','tower 固定鋼樁'],
 tw16:['wind','light','iron 燈塔轟鳴','spread 落山風刃','bust 聚光鎖定'],
 tw17:['earth','snake','knock 峽谷落瀑','stack 合撐石壁','bust 蛇牙重咬'],
 tw18:['grass','turtle','iron 龜甲震地','spread 蔥花飛散','tower 龜島鎮石'],
 tw19:['water','heart','knock 退潮牽引','tether 雙心石緣','bust 石滬巨浪'],
 tw20:['wind','lion','iron 獅吼震天','stack 抱團抗風','tower 風獅鎮風'],
 tw21:['fire','sun','bust 烈日焚身','spread 雙日火雨','tower 日輪石座'],
 tw22:['water','snake','knock 洪峰沖刷','stack 合力築堤','tower 堵水沙包'],
 tw23:['earth','foot','knock 巨人吹氣','stack 合力撐天','bust 巨掌拍落'],
 tw24:['grass','ball2','iron 藤球滾爆','tether 厄運藤繩','bust 藤球重砸'],
 tw25:['dark','mist','knock 湖霧吞岸','tether 霧鎖雙影','tower 點亮燈柱'],
 tw26:['water','wave','knock 瘋狗巨浪','stack 同心划槳','bust 浪尖重擊'],
 rm_pharaoh:['light','scarab','tower 方尖石碑','spread 日輪碎片','bust 聖甲審判'],
 rm_queen:['wind','glass','knock 流沙狂風','tether 時沙相繫','tower 沙漏祭壇'],
 rm_boarking:['earth','tusk','iron 獠牙震地','knock 鐵牙頂飛','bust 山豬鎖定'],
 rm_thunderbird:['thunder','bolt','tower 引雷木樁','spread 雷羽散落','bust 雷擊宣告'],
 rm_batqueen:['dark','bat','tower 回音石柱','tether 血色羈絆','bust 血吻標記'],
 rm_gorgonqueen:['earth','eye','iron 石化震波','tower 石像基座','spread 蛇髮飛射'],
 rm_magmabeetle:['fire','scarab','iron 焰甲爆裂','knock 熔流推擠','bust 甲角重刺'],
 rm_lavacolossus:['fire','core','tower 冷卻岩柱','stack 合擋隕石','bust 熔核巨拳'],
 rm_giantsquid:['dark','tent','knock 墨潮噴湧','stack 齊抗水壓','bust 巨腕絞殺'],
 rm_crabking:['water','claw','iron 巨螯砸地','tether 蟹鉗夾鏈','tower 排水閥座'],
 rm_mammothking:['ice','tusk','iron 猛瑪踏地','knock 冰原滑行','stack 抱團取暖'],
 rm_yuki:['ice','snow','knock 暴雪狂風','spread 飛雪冰稜','tower 火盆圍爐'],
 rm_abyssshadow:['dark','bell','tower 鐘樓燭台','spread 黑羽紛飛','bust 午夜喪鐘'],
 rm_bull:['grass','rose','knock 獅爵盾撞','tether 薔薇荊鍊','bust 處刑長槍'],
 cuiyu_grass_dragon:['grass','drg','donut 古森樹環','tower 森林圖騰','tether 荊藤相縛'],
 shensheng_light_dragon:['light','drg','donut 日冕聖環','spread 聖羽分光','bust 日輪裁決'],
 taifeng_wind_dragon:['thunder','drg','donut 風暴之眼','tower 引雷天柱','tether 雷鏈共振'],
 bushi_dark_dragon:['dark','drg','donut 骸骨牢籠','stack 共抗骨壓','bust 冥骨宣判'],
 vesuvius_fire_dragon:['fire','drg','tower 熔脈封印','stack 隕火分擔','bust 熔牙重擊'],
 shenhai_water_dragon:['water','drg','donut 深海漩心','stack 水壓共擔','tower 鎮海石燈'],
 shanyue_earth_dragon:['earth','drg','tower 鎮嶺石柱','stack 齊頂山岳','bust 裂嶺重擊'],
 xingchen_omni_dragon:['star','drg','donut 日月蝕環','tower 星辰祭壇','tether 星座連線']};
for(const k in PLAN){const p=PLAN[k];PLAN[k]={el:p[0],em:p[1],m:p.slice(2).map(s=>{const i=s.indexOf(' ');return {k:s.slice(0,i),n:s.slice(i+1)}})}}

/* ---- 小工具 ---- */
let M=null,CD=new WeakMap(),MID=0,GS=null;
const gd=(x,y,X,Y)=>Math.hypot(X-x,(Y-y)/(gpOn()?GP:1)),sq=()=>gpOn()?GP:1;
const seat=i=>S0.mp?(S0.team[i]&&S0.team[i].seat):i+1,ofSeat=s=>S0.mp?S0.team.findIndex(t=>t.seat===s):s-1;
const pos=i=>bTeamPos(i),isTank=i=>(HROLE[S0.team[i].k]||[]).includes('tank');
/* 能處理機制的人(被魅惑、被抓、在異空間的人不算) */
const able=i=>{const t=S0.team[i];return !!pos(i)&&!t.dkLost&&!t.dkGrab&&!t.st.bloomCharm};
const alive=()=>S0.team.map((t,i)=>i).filter(able);
/* 王在行動時程式會暫時換成牠盯上的人，真正的玩家要看 ACT */
const me=()=>ACT!==null?ACT:S0.ai,human=i=>i===me()&&!window._bmAuto||!!S0.team[i].net;
const nm=i=>S0.team[i].d.n;
function dry(x,y){const t=tAt(x,y-4);return !(t===D||t===CR||t===SP||t===LO)}
function grid(B){const R=B.rc,a=[];for(let y=R.y0+24;y<R.y1-8;y+=22)for(let x=R.x0+24;x<R.x1-8;x+=22)if(!blockedP(x,y,0)&&dry(x,y)&&eReachOK(B,x,y))a.push({x,y});return a}
function near1(m,p,ok){let b=null,bd=1e9;for(const c of m.grid){const d=dist(c.x,c.y,p.x,p.y);if(d<bd&&ok(c)){bd=d;b=c}}return b}
/* 擊退：沿方向一小段一小段推，碰到牆或障礙就停 */
function slideEnd(m,p,k){let x=p.x,y=p.y;const n=Math.ceil(m.push/8),L=Math.round(n*(k==null?1:k));for(let i=0;i<L;i++){const nx=x+m.dx*m.push/n,ny=y+m.dy*m.push/n;if(blockedP(nx,ny,0))break;x=nx;y=ny}return {x,y}}
const inSpike=(m,p)=>m.dx?(p.x-m.line)*m.dx>0:(p.y-m.line)*m.dy>0;

const firm=(m,p)=>[[0,0],[9,0],[-9,0],[0,8],[0,-8]].every(([a,b])=>!inSpike(m,slideEnd(m,{x:p.x+a,y:p.y+b})));

/* ---- 開始 ---- */
function canStart(e){return !!(S0&&S0.bt&&S0.mp!==2&&!S0.tut&&!TUTL&&!drillKey&&!S0.dead&&!S0.won&&PLAN[e.ty]&&e.hp>0&&!e.hidden&&!e.bursting&&!e.napping&&!e.twTrial&&!e.dkA&&!(e.down>0)&&e.state!=='wind'&&e.state!=='rec'&&e.state!=='nap'&&!buBusy()&&!INB()&&!readingQuestion()&&!(e.fly>0))}
function setup(e,q,n){const B=S0.bt,L=alive(),K=KIND[q.k],P=PLAN[e.ty];if(!L.length||K.two&&L.length<2)return null;
 const dur=CAST*(assist?1.4:1),m={id:++MID,S:S0,e,k:q.k,name:q.n,el:P.el,em:P.em,dur,left:dur,x:e.x,y:e.y,on:[],pairs:[],tw:[],goal:new Map(),gT:0,grid:grid(B),rc:B.rc};
 if(m.grid.length<12)return null;m.tip=K.tip;
 if(q.k==='iron'){m.r=170;if(!m.grid.some(c=>gd(m.x,m.y,c.x,c.y)>m.r+20))return null}
 if(q.k==='donut'){m.r=Math.max(100,BRd(e)+52);if(!m.grid.some(c=>gd(m.x,m.y,c.x,c.y)<m.r-14))return null}
 if(q.k==='stack'){m.r=SHARE;m.on=[L[Math.floor(Math.random()*L.length)]];m.need=Math.max(2,Math.ceil(L.length*.6));m.tip='到 '+nm(m.on[0])+' 身邊集合，'+m.need+' 個人一起扛！'}
 if(q.k==='spread'){m.r=APART;m.on=L.slice()}
 if(q.k==='tether'){const a=L.slice().sort(()=>Math.random()-.5);/* 玩家一定會被連到，才有事做 */const h=a.findIndex(human);if(h>0)a.unshift(a.splice(h,1)[0]);for(let j=0;j+1<a.length;j+=2)m.pairs.push({a:a[j],b:a[j+1],cut:0})}
 if(q.k==='bust'){m.r=BUSTR;const t=L.filter(isTank),p=t.length?t:L;m.on=[p[Math.floor(Math.random()*p.length)]];m.tk=!!t.length;m.tip=nm(m.on[0])+' 快舉盾！其他人離開紅圈'+(t.length>1?'，坦克可以進去分擔':'')+'！'}
 if(q.k==='knock'){const xs=m.grid.map(c=>c.x),ys=m.grid.map(c=>c.y),X0=Math.min(...xs)-10,X1=Math.max(...xs)+10,Y0=Math.min(...ys)-10,Y1=Math.max(...ys)+10,ds=[[1,0],[-1,0],[0,1],[0,-1]].sort(()=>Math.random()-.5);let ok=0;
  for(const [dx,dy] of ds){const len=dx?X1-X0:Y1-Y0;m.dx=dx;m.dy=dy;m.push=Math.min(dx?210:160,len*.42);m.line=dx?(dx>0?X1-SPIKE:X0+SPIKE):(dy>0?Y1-SPIKE*.8:Y0+SPIKE*.8);m.ext=[X0,Y0,X1,Y1];
   const s=m.grid.filter(c=>!inSpike(m,slideEnd(m,c)));if(s.length>m.grid.length*.2&&s.length<m.grid.length*.9){ok=1;m.safeN=s;break}}
  if(!ok)return null;const N=m.dx?(m.dx>0?['右','左']:['左','右']):(m.dy>0?['下','上']:['上','下']);m.tip='會被推向'+N[0]+'邊的尖刺，快往'+N[1]+'邊跑！'}
 if(q.k==='tower'){const c=clamp(Math.round(L.length*.6),1,4),ok=(p,gap)=>gd(p.x,p.y,m.x,m.y)>BRd(e)+72&&m.tw.every(o=>gd(o.x,o.y,p.x,p.y)>gap)&&[[24,0],[-24,0],[0,18],[0,-18]].every(([a,b])=>!blockedP(p.x+a,p.y+b,0));
  for(let j=0;j<c;j++){let p=null;for(let t=0;t<60&&!p;t++){const g=m.grid[Math.floor(Math.random()*m.grid.length)];if(ok(g,t<40?170:110))p={x:g.x,y:g.y}}if(p)m.tw.push(p)}
  if(!m.tw.length)return null;m.tip=m.tw.length>1?m.tw.length+' 座柱子都要有人踩！':'快去踩住那座柱子！'}
 return m}
function start(e){const P=PLAN[e.ty];let c=CD.get(e);if(!c){c={at:time+FIRST,q:P.m.slice().sort(()=>Math.random()-.5),i:0};CD.set(e,c)}
 if(M||time<c.at||!canStart(e))return false;
 if(window._bmForce){const f=P.m.find(x=>x.k===window._bmForce)||{k:window._bmForce,n:KIND[window._bmForce].n};const m=setup(e,f);if(m){go(m);return true}}
 for(let t=0;t<P.m.length;t++){const m=setup(e,P.m[c.i++%P.m.length]);if(m){go(m);return true}}
 c.at=time+4;return false}
function go(m){const e=m.e;M=m;m.act=()=>{m.due=1};e.castN=m.name;e.castAt=time;e.state='wind';e.wt=e.wtMax=m.dur;e.act=m.act;e.kb=null;
 toast('⚠ '+m.name+'：'+m.tip,3400);bSay(e,m.name+'！',2);advSfx('sfx-wb-boss-skill',.45);
 netMsg(['bm',m.id,e.nid||0,m.k,m.name,m.el,m.em,Math.round(m.dur*100)/100,Math.round(m.x),Math.round(m.y),Math.round(m.r||0),m.on.map(seat),m.pairs.map(p=>[seat(p.a),seat(p.b)]),m.tw.map(t=>[Math.round(t.x),Math.round(t.y)]),m.need||0,m.k==='knock'?[m.dx,m.dy,Math.round(m.push),Math.round(m.line),...m.ext.map(Math.round)]:0])}
function endM(m){if(M===m)M=null;const c=CD.get(m.e);if(c)c.at=time+REST+Math.random()*4-(m.e.hp<m.e.mh*.5?2:0)}
function cancel(m,s){if(s)addTxt(m.e.x,m.e.y-m.e.d.h-20,s,'#9fe8ff',1);netMsg(['bmx',m.id,2,[],[]]);endM(m)}

/* ---- 判定(隊長那台) ---- */
/* 這個人現在的位置算不算失敗；畫面上頭頂的提示也用同一套 */
function wrong(m,i,g){const p=pos(i);if(!p)return false;g=g||0;
 if(m.k==='iron')return gd(m.x,m.y,p.x,p.y)<m.r-g;
 if(m.k==='donut')return gd(m.x,m.y,p.x,p.y)>m.r+g;
 if(m.k==='stack'){const o=pos(m.on[0]);return !!o&&(gd(o.x,o.y,p.x,p.y)>m.r+g||inStack(m,g)<need(m))}
 if(m.k==='spread')return alive().some(j=>{if(j===i)return false;const o=pos(j);return gd(o.x,o.y,p.x,p.y)<m.r-g});
 if(m.k==='knock')return inSpike(m,slideEnd(m,p));
 if(m.k==='tether'){const q=m.pairs.find(q=>q.a===i||q.b===i);return !!q&&!q.cut&&able(q.a)&&able(q.b)}
 if(m.k==='tower')return m.tw.some(t=>!stood(m,t,g));
 if(m.k==='bust'){if(m.on.includes(i)||isTank(i))return false;const o=pos(m.on[0]);return !!o&&gd(o.x,o.y,p.x,p.y)<m.r-g}
 return false}
const inStack=(m,g)=>{const o=pos(m.on[0]);return o?alive().filter(j=>{const q=pos(j);return gd(o.x,o.y,q.x,q.y)<=m.r+(g||0)}).length:0};
const need=m=>Math.min(m.need,Math.max(1,alive().length));
const stood=(m,t,g)=>alive().some(j=>{const q=pos(j);return gd(t.x,t.y,q.x,q.y)<=TWR+(g||0)});
/* 不帶攻擊來源，傷害才會剛好是最大血的固定比例(不暴擊、不算背擊和高低差)；防禦、護盾、減傷狀態、坦克代擋照樣有效 */
function hurtP(m,i,k,o){o=o||{};withActor(i,()=>{const h=hero();if(o.hard){S0.rollNoIv=1;S0.iv=0}const hp=h.hp;try{hitSrc=null;hurtHero(h,h.mh*k,{skySpell:1,tag:m.name})}finally{if(o.hard)S0.rollNoIv=0}
  if(o.vu&&h.alive&&h.hp<hp&&!h.st.pure&&!h.st.awaken&&!h.st.invinc){const v=h.st.mvuln,n=Math.min(VU_MAX,(v&&v.t>0?v.n||1:0)+1);h.st.mvuln={t:VU_T,max:VU_T,n};addTxt(S0.x,S0.y-118,'易傷 '+n+' 層','#ff8fb0',1)}})}
function killP(m,i){withActor(i,()=>{const h=hero();if(h.st.invinc||reviveSafe(h)){addTxt(S0.x,S0.y-100,'無敵！','#ffe27a',1);return}hurtHero(h,assist?h.mh:Math.ceil(h.hp)+1,{dot:1,tag:m.name})})}
function judge(m){if(M!==m)return;const L=alive(),G=i=>S0.team[i].net?16:4,bad=[],hurt=[];let ok=true;const tOk=[];
 if(m.k==='iron'||m.k==='donut')for(const i of L)if(wrong(m,i,G(i)))hurt.push(i);
 if(m.k==='stack'&&able(m.on[0])&&inStack(m,8)<need(m)){const o=pos(m.on[0]);L.forEach(i=>{const p=pos(i);if(gd(o.x,o.y,p.x,p.y)<=m.r)bad.push(i)})}
 if(m.k==='spread'||m.k==='tether')for(const i of L)if(wrong(m,i,m.k==='spread'?G(i):0))bad.push(i);
 if(m.k==='tower'){m.tw.forEach(t=>tOk.push(stood(m,t,6)?1:0));if(tOk.includes(0))hurt.push(...L)}
 if(m.k==='knock')for(const i of L){const p=pos(i),t=slideEnd(m,p);if(inSpike(m,t))bad.push(i);m.sl=(m.sl||[]);m.sl.push({i,x:p.x,y:p.y,u:0})}
 let tk=[];
 if(m.k==='bust'&&able(m.on[0])){const o=pos(m.on[0]),In=L.filter(i=>{const p=pos(i);return i!==m.on[0]&&gd(o.x,o.y,p.x,p.y)<m.r-G(i)});tk=[m.on[0],...In.filter(isTank)];bad.push(...In.filter(i=>!isTank(i)))}
 ok=!bad.length&&!hurt.length;netMsg(['bmx',m.id,ok?1:0,bad.concat(hurt).map(seat),tOk]);
 boom(m,ok,bad.concat(hurt),tOk);
 const after=()=>{if(!S0||S0!==m.S)return;
  if(m.k==='iron'||m.k==='donut')hurt.forEach(i=>hurtP(m,i,.5,{vu:1}));else if(m.k==='tower')hurt.forEach(i=>hurtP(m,i,.5,{hard:1}));
  /* 被點名的電腦隊友會舉盾；分擔的坦克每人一份 */
  tk.forEach(i=>{if(!human(i))withActor(i,()=>{S0.guard=1;S0.guardT0=Math.random()<.3?time:time-1});hurtP(m,i,1.5/tk.length,{hard:1})});
  bad.forEach(i=>killP(m,i));if(ok&&able(S0.ai))addTxt(S0.x,S0.y-128,'躲過了！','#8dffb4',1)};
 if(m.k==='knock')LATE.push({S:S0,t:.42,f:after});else after();
 endM(m)}

/* ---- 被推開：隊長推自己和電腦隊友，隊友那台自己推自己 ---- */
let SL=[],LATE=[];
function slideTick(dt){if(!SL.length)return;SL=SL.filter(s=>{if(s.S!==S0)return false;const u0=s.u;s.u=Math.min(1,s.u+dt/.38);const n=Math.max(1,Math.round(s.m.push*(s.u-u0)/7));
  withActor(s.i,()=>{const h=hero();if(!h||!h.alive)return;for(let k=0;k<n;k++){const nx=S0.x+s.m.dx*s.m.push*(s.u-u0)/n,ny=S0.y+s.m.dy*s.m.push*(s.u-u0)/n;if(blockedP(nx,ny,0)){s.u=1;break}S0.x=nx;S0.y=ny}S0.roll=0;S0.moving=0;if(S0.air<=0)S0.gh=hAt(S0.x,S0.y-4)});return s.u<1})}
function pushOff(m){S0.team.forEach((t,i)=>{if(!pos(i)||S0.mp===2&&i!==S0.ai||S0.mp===1&&t.net)return;SL.push({S:S0,m,i,u:0})})}

/* ---- 電腦隊友：算好站位，快來不及才動身(連線要馬上跑) ---- */
function plan(m){const L=alive(),ai=L.filter(i=>!human(i)),g=m.goal;
 if(m.k==='iron')ai.forEach(i=>{const p=pos(i);if(gd(m.x,m.y,p.x,p.y)<m.r+18)g.has(i)||g.set(i,near1(m,p,c=>gd(m.x,m.y,c.x,c.y)>m.r+26));else if(m.left<1.4&&!g.has(i))g.set(i,p)});
 if(m.k==='donut')ai.forEach((i,j)=>{if(!g.has(i))g.set(i,near1(m,pos(i),c=>gd(m.x,m.y,c.x,c.y)<m.r-12&&[...g.values()].every(o=>!o||dist(o.x,o.y,c.x,c.y)>20))||near1(m,pos(i),c=>gd(m.x,m.y,c.x,c.y)<m.r-6))});
 if(m.k==='stack'){const lead=human(m.on[0])?pos(m.on[0]):pos(L.find(human)??m.on[0]);ai.forEach((i,j)=>g.set(i,near1(m,{x:lead.x+(j%2?30:-30),y:lead.y+(j>1?16:-6)},c=>gd(lead.x,lead.y,c.x,c.y)<m.r-18)||lead))}
 if(m.k==='spread'){const fixed=L.filter(human).map(pos);ai.forEach(i=>{const p=pos(i);let b=null,bs=-1e9;for(const c of m.grid){let md=1e9;for(const f of fixed)md=Math.min(md,gd(f.x,f.y,c.x,c.y));const s=Math.min(md,190)*3-dist(p.x,p.y,c.x,c.y);if(s>bs){bs=s;b=c}}const o=g.get(i);if(o&&fixed.every(f=>gd(f.x,f.y,o.x,o.y)>m.r+40))b=o;g.set(i,b);fixed.push(b)})}
 if(m.k==='knock')ai.forEach(i=>{const p=pos(i);if(g.has(i)&&g.get(i))return;if(firm(m,p)){if(m.left<1.6)g.set(i,p)}else g.set(i,near1(m,p,c=>firm(m,{x:c.x+m.dx*16,y:c.y+m.dy*12}))||near1(m,p,c=>!inSpike(m,slideEnd(m,c))))});
 if(m.k==='tether')ai.forEach(i=>{const q=m.pairs.find(q=>q.a===i||q.b===i);if(!q||q.cut){g.delete(i);return}const o=pos(q.a===i?q.b:q.a),p=pos(i);if(!o)return;const c=near1(m,p,c=>gd(o.x,o.y,c.x,c.y)>CUT+26);if(c)g.set(i,c);else{let b=null,bd=0;for(const c of m.grid){const d=gd(o.x,o.y,c.x,c.y);if(d>bd){bd=d;b=c}}g.set(i,b)}});
 if(m.k==='tower'&&!g.size){const hs=L.filter(human),T0=m.tw.slice(),rv=[];/* 離玩家最近的柱子留給玩家踩 */
  for(const h of hs){if(T0.length<=0)break;const p=pos(h);T0.sort((a,b)=>dist(a.x,a.y,p.x,p.y)-dist(b.x,b.y,p.x,p.y));rv.push(T0.shift())}rv.forEach(t=>t.you=1);
  const fr=ai.slice();for(const t of T0){fr.sort((a,b)=>{const p=pos(a),q=pos(b);return dist(p.x,p.y,t.x,t.y)-dist(q.x,q.y,t.x,t.y)});const i=fr.shift();if(i==null){t.you=1;continue}g.set(i,{x:t.x,y:t.y+4})}if(!g.size)g.set(-1,null)}
 if(m.k==='bust'){const o=pos(m.on[0]);if(!o)return;ai.forEach(i=>{if(i===m.on[0])return;const p=pos(i),d=gd(o.x,o.y,p.x,p.y);if(isTank(i)){g.set(i,near1(m,p,c=>gd(o.x,o.y,c.x,c.y)<m.r-20)||o);return}if(d>m.r+20){if(m.left<1.4)g.set(i,p);else g.delete(i)}else g.set(i,near1(m,p,c=>gd(o.x,o.y,c.x,c.y)>m.r+30))})}}
const DUM={k:'bmhold',x:-9e5,y:-9e5,gone:1};
{const f=folAI;folAI=function(h,rk,dt,Ld){const m=M,i=S0.ai;
  if(m&&S0.bt&&S0.mp!==2&&able(i)&&!ctrlLocked(h)){const g=m.goal.get(i);
   if(g){const d=dist(S0.x,S0.y,g.x,g.y);if(m.k==='tether'||m.k==='spread'||m.left<d/105+(m.k==='tower'||m.k==='knock'?2:1.5)){if(d>14)S0.chant=null;const old=h.hold;h.hold={o:DUM,x:g.x,y:g.y};L.objs.push(DUM);try{return f(h,rk,dt,Ld)}finally{const q=L.objs.lastIndexOf(DUM);if(q>=0)L.objs.splice(q,1);h.hold=old}}}
   const r=f(h,rk,dt,Ld);if(m.k==='bust'&&(m.on.includes(i)||isTank(i)&&m.goal.has(i))&&m.left<.9&&!S0.chant){S0.guard=1;S0.guardT0=time-1}return r}
  return f(h,rk,dt,Ld)}}

/* ---- 每一格 ---- */
function tick(dt){if(!S0)return;if(GS!==S0){GS=S0;M=null;SL=[];LATE=[];FXL=[]}fxTick(dt);slideTick(dt);if(LATE.length){const q=LATE;LATE=[];for(const x of q){x.t-=dt;if(x.S!==S0)continue;if(x.t>0)LATE.push(x);else x.f()}}const m=M;if(!m)return;
 if(!S0.bt||m.e&&(m.e.hp<=0||m.e.hidden)){if(S0.mp!==2)cancel(m);else M=null;return}
 if(S0.mp===2){m.left-=dt;if(m.left<-2.5)M=null}
 else{const e=m.e;if(m.due)return judge(m);if(e.down>0)return cancel(m,'破防！機制中斷');if(e.state!=='wind'||e.act!==m.act)return cancel(m,'被打斷了！');m.left=e.wt;m.gT-=dt;if(m.gT<=0){m.gT=.3;try{plan(m)}catch(err){console.error('[bm]',err)}}}
 if(m.k==='tether')for(const q of m.pairs){if(q.cut||!able(q.a)||!able(q.b))continue;const a=pos(q.a),b=pos(q.b);if(gd(a.x,a.y,b.x,b.y)>CUT){q.cut=1;snap(m,a,b);advSfx('sfx-reflect',.5);if(q.a===S0.ai||q.b===S0.ai)addTxt(S0.x,S0.y-120,'線斷了！','#8dffb4',1)}}}
{const f=update;update=function(dt){const r=f(dt);try{tick(dt)}catch(e){console.error('[bm]',e);M=null}return r}}
{const f=bossAI;bossAI=function(e,dt,d,slow){try{if(start(e))return}catch(err){console.error('[bm]',err);M=null;const c=CD.get(e);if(c)c.at=time+15}return f(e,dt,d,slow)}}
/* 讀機制條時不會被一般控場打斷(不然一直暈牠就永遠不用處理)；破防倒地還是可以打斷 */
{const f=addSt;addSt=function(ent,ty,r,isP,x){if(M&&M.e===ent&&S0.mp!==2&&!isP&&CTRL.includes(ty)){if(!(M.saT>time)){M.saT=time+1;addTxt(ent.x,ent.y-70,'霸體！打不斷','#ffb020')}return false}return f(ent,ty,r,isP,x)}}
{const f=endBattle;endBattle=function(){if(M&&S0&&S0.mp!==2)netMsg(['bmx',M.id,2,[],[]]);M=null;SL=[];if(S0)S0.team.forEach(t=>{if(t.st)delete t.st.mvuln});return f.apply(this,arguments)}}

/* ---- 易傷(英雄用)：每層受到的傷害 +25%，20 秒，最多 4 層；倒下、戰鬥結束會消失。不放進 DEBUFF：補師隊友會馬上淨化掉，等於沒有懲罰 ---- */
STN.mvuln='易傷';ST_UI.mvuln=['💥','受到的傷害變多：每一層 +25%，持續 20 秒。'];DEBI.mvuln='💥';ST_BAD.add('mvuln');
{const f=hurtHero;hurtHero=function(h,amt,o){const v=h&&h.st&&h.st.mvuln;if(v&&v.t>0&&!(o&&o.dot)&&h===hero())amt*=1+.25*(v.n||1);return f(h,amt,o)}}
{const f=stsList;stsList=function(h){const r=f(h);for(const x of r)if(x.k==='mvuln'){const n=h.st.mvuln.n||1;x.n='易傷 '+n+' 層';x.fx='受到的傷害 +'+n*25+'%'}return r}}
{const f=bossGuide;bossGuide=function(k){const g=f(k),P=PLAN[k];if(!P)return g;return {mech:g.mech.concat(P.m.map(q=>'🎯 <b>'+q.n+'</b>（'+KIND[q.k].n+'）：'+KIND[q.k].g)),tip:g.tip}}}

/* ---- 連線：隊友那台 ---- */
{const E=window.__mzMP&&window.__mzMP.eng;if(E&&E.msgShow){const f=E.msgShow;E.msgShow=function(a){
  if(a&&a[0]==='bm'){if(!S0||S0.mp!==2||!KIND[a[3]])return;const n=q=>Number.isFinite(+q)?+q:0,e=S0.ens.find(x=>x.nid===a[2])||null,k=a[15];
   M={id:a[1],S:S0,e,k:a[3],name:String(a[4]).slice(0,12),el:EL[a[5]]?a[5]:'fire',em:EMB[a[6]]?a[6]:'paw',dur:clamp(n(a[7]),1,12),left:clamp(n(a[7]),1,12)-.15,x:n(a[8]),y:n(a[9]),r:n(a[10]),on:(a[11]||[]).map(ofSeat).filter(i=>i>=0),pairs:(a[12]||[]).map(p=>({a:ofSeat(p[0]),b:ofSeat(p[1]),cut:0})).filter(p=>p.a>=0&&p.b>=0),tw:(a[13]||[]).map(t=>({x:n(t[0]),y:n(t[1])})),need:n(a[14]),goal:new Map(),rc:S0.bt&&S0.bt.rc};
   if(Array.isArray(k)&&k.length===8)Object.assign(M,{dx:n(k[0]),dy:n(k[1]),push:n(k[2]),line:n(k[3]),ext:k.slice(4).map(n)});if((M.k==='stack'||M.k==='bust')&&!M.on.length)M=null;advSfx('sfx-wb-boss-skill',.45);return}
  if(a&&a[0]==='bmx'){const m=M;if(!S0||S0.mp!==2||!m||m.id!==a[1])return;M=null;if(a[2]===2)return;boom(m,!!a[2],(a[3]||[]).map(ofSeat),a[4]||[]);return}
  return f.apply(this,arguments)}}}

/* ==================== 專屬特效 ==================== */
/* 11 種屬性：[暗, 主, 亮, 最亮] */
const EL={fire:['#7a1608','#ff5a26','#ffb347','#fff3b8'],water:['#0b2f7a','#2a86ff','#7fd4ff','#eafcff'],ice:['#1d4f86','#6fcdf5','#c9f3ff','#ffffff'],thunder:['#3a1688','#9a5cff','#ffe45c','#fffde0'],wind:['#075a50','#18c9a8','#9dffe2','#f2fffb'],
 earth:['#4a2710','#b8763a','#f0bd78','#fff0cf'],dark:['#2b0a45','#a02c9c','#ec7fe0','#ffe3fb'],light:['#8a5a00','#ffc31e','#fff08a','#ffffff'],grass:['#1c4d12','#5cb52e','#b9f06a','#f6ffd9'],flower:['#8a1f58','#ff6fae','#ffc4de','#fff5fa'],star:['#2c1470','#8a6bff','#ff9be6','#fff8d8']};
/* 51 隻 BOSS 的圖騰(80×80，中心 0,0)；d＝實心外形，l＝裡面的線 */
const EMB={
 paw:['M0 34C-26 34 -26 12 -8 4C-4 2 4 2 8 4C26 12 26 34 0 34ZM-25 6a8 11 0 1 1 .1 0ZM-10 -10a8 12 0 1 1 .1 0ZM10 -10a8 12 0 1 1 .1 0ZM25 6a8 11 0 1 1 .1 0Z',''],
 root:['M-8 -36L8 -36L10 -6L34 18L26 26L10 14L12 36L-2 36L-4 16L-26 34L-34 26L-12 -4Z','M0 -30L-1 8M8 4L22 18M-10 8L-24 24'],
 blossom:['M0 -10C-16 -38 16 -38 0 -10C18 -34 40 -10 10 -2C40 6 22 34 4 10C6 40 -24 34 -7 8C-32 28 -42 0 -10 -3C-38 -14 -16 -38 0 -10Z','M-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0'],
 bowl:['M-34 -4L34 -4C32 22 18 34 0 34C-18 34 -32 22 -34 -4ZM-24 -8C-20 -26 20 -26 24 -8Z','M-10 -28c-6 -6 4 -8 0 -14M8 -28c-6 -6 4 -8 0 -14M-24 8H24'],
 pine:['M0 -10C24 -10 26 34 0 36C-26 34 -24 -10 0 -10ZM0 -12L-18 -34L-4 -26L0 -40L4 -26L18 -34Z','M-14 0L14 24M14 0L-14 24M-16 14L4 34M16 14L-4 34'],
 tofu:['M-28 -18L6 -30L32 -16L30 18L-2 32L-28 16Z','M-28 -18L0 -4L32 -16M0 -4L-2 32M-16 0l6 4M10 6l8 -4'],
 ring:['M0 -36C22 -36 38 -20 36 2C36 24 20 38 -2 36C-24 36 -38 20 -36 -2C-34 -24 -20 -36 0 -36Z','M0 -24a24 24 0 1 0 .1 0M0 -14a14 14 0 1 0 .1 0M0 -5a5 5 0 1 0 .1 0M16 -28L10 -14'],
 tent:['M-34 34C-40 -10 -20 -38 8 -36C34 -34 38 -2 16 2C2 4 -4 -10 8 -16C-10 -24 -20 4 6 34Z','M-24 20h.1M-24 4h.1M-16 -12h.1M-2 -24h.1M14 -24h.1'],
 drop:['M0 -38C10 -18 28 -4 28 12C28 28 16 36 0 36C-16 36 -28 28 -28 12C-28 -4 -10 -18 0 -38Z','M-16 12C-14 24 -6 27 2 27'],
 cup:['M-26 -18L26 -18L18 36L-18 36ZM-30 -18C-28 -32 28 -32 30 -18ZM2 -28L12 -42L18 -39L8 -26Z','M-22 2H22M-9 14h.1M0 24h.1M9 14h.1M-6 29h.1M7 30h.1'],
 mirror:['M0 -38C24 -38 32 -18 30 -4C28 14 14 22 6 23L8 38L-8 38L-6 23C-14 22 -28 14 -30 -4C-32 -18 -24 -38 0 -38Z','M0 -28a19 20 0 1 0 .1 0M-10 -8L6 -22M-4 0L12 -14'],
 t101:['M-3 -40H3L5 -28L12 -26L8 -14L14 -12L9 0L16 2L11 14L20 36H-20L-11 14L-16 2L-9 0L-14 -12L-8 -14L-12 -26L-5 -28Z','M-9 -14H9M-10 0H10M-11 14H11'],
 peak:['M-38 32L-12 -26L-2 -10L10 -34L38 32Z','M-20 -8L-10 -4L-4 -12M2 -16L10 -10L18 -14M-6 32L6 10L16 32'],
 lamp:['M-6 -36H6L8 -26C28 -22 28 18 8 22L6 34H-6L-8 22C-28 18 -28 -22 -8 -26Z','M-10 -24C-16 -8 -16 6 -10 20M10 -24C16 -8 16 6 10 20M0 -24V20'],
 sunset:['M-36 10A36 36 0 0 1 36 10ZM-36 16H36L28 23H-28ZM-22 28H22L14 35H-14Z','M-18 4A18 18 0 0 1 4 -14'],
 pick:['M-36 -8C-20 -34 20 -36 36 -10C18 -20 10 -20 6 -18L18 32L8 36L-4 -17C-12 -18 -22 -16 -36 -8Z','M2 -8L12 30'],
 ball:['M0 -28A32 32 0 1 0 14 -25L18 -34L6 -40L2 -29Z','M-18 6C-18 -6 -10 -14 0 -15M14 -38C22 -44 30 -38 28 -30'],
 box:['M-36 -20L30 -26L36 -16L36 20L-30 27L-36 18Z','M-30 -14V21M-18 -16V24M-6 -17V23M6 -18V22M18 -19V20M29 -20V18'],
 light:['M-14 36L-9 -12H9L14 36ZM-13 -12V-26L0 -36L13 -26V-12ZM16 -30L40 -40V-8L16 -16ZM-16 -30L-40 -40V-8L-16 -16Z','M-11 6H11M-12 20H12'],
 snake:['M-30 34C-34 14 14 20 10 4C8 -8 -30 0 -26 -22C-22 -40 26 -42 34 -18C36 -8 20 -6 14 -16C4 -24 -12 -22 -10 -14C-6 -4 30 -12 30 10C30 30 -10 20 -8 34Z','M22 -20h.1M34 -14L42 -8M34 -14L42 -16'],
 turtle:['M-30 14C-30 -30 30 -30 30 14ZM30 4C44 -2 44 16 30 14ZM-22 14L-26 28H-14L-10 14ZM10 14L14 28H26L22 14Z','M-16 14L-10 -4L10 -4L16 14M-10 -4L-4 -18M10 -4L4 -18'],
 heart:['M0 36C-46 4 -38 -32 -14 -30C-4 -30 0 -20 0 -18C0 -20 4 -30 14 -30C38 -32 46 4 0 36Z','M-24 -8C-24 -18 -18 -22 -12 -21M-8 6L8 6'],
 lion:['M0 -38L12 -30L26 -30L28 -16L38 -4L30 8L30 24L14 26L0 38L-14 26L-30 24L-30 8L-38 -4L-28 -16L-26 -30L-12 -30Z','M-12 -6h.1M12 -6h.1M-6 6H6L0 12ZM0 12V18M-12 18C-6 24 6 24 12 18'],
 sun:['M0 -18L6 -40L12 -15L32 -26L18 -4L40 6L16 9L24 32L4 17L-8 40L-10 15L-34 24L-17 4L-40 -6L-15 -9L-24 -32L-5 -17Z','M0 -9a9 9 0 1 0 .1 0'],
 foot:['M-16 36C-28 20 -14 8 -20 -10C-22 -22 14 -24 18 -8C22 10 8 14 10 34C8 40 -12 40 -16 36ZM-20 -20a6 8 0 1 1 .1 0ZM-7 -25a6 8 0 1 1 .1 0ZM6 -24a5 7 0 1 1 .1 0ZM17 -18a5 6 0 1 1 .1 0Z',''],
 ball2:['M0 -34A34 34 0 1 0 .1 -34Z','M-32 -6C-10 -20 10 -20 32 -6M-32 10C-10 26 10 26 32 10M-10 -32C-24 -10 -24 10 -10 32M10 -32C24 -10 24 10 10 32M-24 -22L24 22M24 -22L-24 22'],
 mist:['M-34 20C-44 0 -26 -8 -18 -4C-20 -30 14 -36 18 -12C34 -16 44 6 32 20C22 34 -24 34 -34 20Z','M-10 4h.1M10 4h.1M-6 14C-2 10 2 10 6 14'],
 wave:['M-38 30C-30 -20 6 -46 36 -20C20 -26 8 -14 16 -2C22 6 32 2 34 -4C36 16 24 24 38 30Z','M-22 20C-16 -4 -2 -20 14 -22M-4 22C-6 10 0 2 6 4'],
 scarab:['M0 -34C12 -34 14 -24 12 -18C30 -10 28 32 0 36C-28 32 -30 -10 -12 -18C-14 -24 -12 -34 0 -34ZM-20 -8L-38 -20L-34 -26L-15 -14ZM20 -8L38 -20L34 -26L15 -14ZM-22 14L-38 24L-34 30L-18 22ZM22 14L38 24L34 30L18 22Z','M0 -16V34M-14 -14H14'],
 glass:['M-24 -36H24V-28C24 -12 6 -8 6 0C6 8 24 12 24 28V36H-24V28C-24 12 -6 8 -6 0C-6 -8 -24 -12 -24 -28Z','M-14 -20H14M0 -4V14M-14 28C-8 18 8 18 14 28'],
 tusk:['M-34 -30C-30 10 -10 32 14 36C0 16 -8 0 -10 -28ZM34 -30C30 10 18 26 4 34C10 14 10 0 12 -28Z','M-24 -20C-20 0 -12 16 -2 26M24 -20C22 -2 16 12 12 20'],
 bolt:['M10 -40L-24 6H-4L-14 40L26 -10H4Z','M4 -26L-10 -2'],
 bat:['M0 -10L6 -22L10 -10C20 -24 34 -20 40 -6C30 -8 26 0 24 8C16 2 8 6 0 26C-8 6 -16 2 -24 8C-26 0 -30 -8 -40 -6C-34 -20 -20 -24 -10 -10L-6 -22Z','M-4 0h.1M4 0h.1'],
 eye:['M-38 0C-20 -28 20 -28 38 0C20 28 -20 28 -38 0Z','M0 -16a16 16 0 1 0 .1 0M0 -12V12'],
 core:['M0 -38L20 -26L36 -10L32 14L16 34L-10 36L-32 20L-36 -8L-20 -28Z','M0 -14a14 14 0 1 0 .1 0M10 -12L20 -26M-13 4L-32 20M8 12L16 34M-10 -10L-20 -28'],
 claw:['M-8 38C-34 24 -40 -16 -14 -36C-16 -20 -10 -12 -2 -10C2 -20 12 -30 28 -30C38 -8 26 24 8 38Z','M-22 -10C-22 6 -16 18 -8 26M20 -20C22 -4 16 10 8 20'],
 snow:['M-3 -38H3V-24L12 -31V-23L3 -15V-5L12 -10L15 -21L21 -17L18 -9L31 -17L34 -11L21 -3L30 0V6L18 4L10 0L3 5V15L12 23V31L3 24V38H-3V24L-12 31V23L-3 15V5L-10 0L-18 4L-30 6V0L-21 -3L-34 -11L-31 -17L-18 -9L-21 -17L-15 -21L-12 -10L-3 -5V-15L-12 -23V-31L-3 -24Z',''],
 bell:['M0 -38C6 -38 6 -30 4 -28C24 -24 20 8 32 20H-32C-20 8 -24 -24 -4 -28C-6 -30 -6 -38 0 -38ZM-8 24H8C8 36 -8 36 -8 24Z','M-20 10H20M-10 -14C-12 -6 -12 0 -14 6'],
 rose:['M0 -34C18 -38 34 -22 28 -4C34 14 14 28 4 24L6 38L-4 38L-4 24C-20 28 -36 10 -28 -6C-34 -24 -14 -38 0 -34Z','M0 -20C14 -22 18 -4 4 0C-8 2 -10 -10 0 -10M-20 -14C-20 6 -4 14 10 12M20 -16C24 -4 20 6 12 12'],
 drg:['M0 -22L6 -20C8 -32 18 -36 22 -42C28 -30 24 -20 18 -14L32 -20C34 -10 30 -4 22 0L34 4C30 12 22 14 17 13C16 24 12 36 6 40H-6C-12 36 -16 24 -17 13C-22 14 -30 12 -34 4L-22 0C-30 -4 -34 -10 -32 -20L-18 -14C-24 -20 -28 -30 -22 -42C-18 -36 -8 -32 -6 -20Z','M-14 -4L-4 2M14 -4L4 2M-4 28h.1M4 28h.1M0 -16V8M-9 34C-4 38 4 38 9 34']};
const SPR=new Map(),PTH={};
const pth=d=>PTH[d]||(PTH[d]=new Path2D(d));
function mk(key,w,h,f){let c=SPR.get(key);if(c)return c;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.lineCap=g.lineJoin='round';f(g,w,h);SPR.set(key,c);return c}
/* 圖騰：粗描邊＋漸層＋亮邊，像徽章的立體感 */
function emb(em,el){return mk('e|'+em+'|'+el,176,176,g=>{const C=EL[el],E=EMB[em]||EMB.paw,p=pth(E[0]);g.translate(88,88);g.scale(1.75,1.75);
 g.save();g.translate(0,4);g.fillStyle='rgba(20,8,24,.45)';g.fill(p);g.restore();g.strokeStyle='#24101f';g.lineWidth=9;g.stroke(p);
 const l=g.createLinearGradient(-20,-38,22,38);l.addColorStop(0,C[3]);l.addColorStop(.34,C[2]);l.addColorStop(.72,C[1]);l.addColorStop(1,C[0]);g.fillStyle=l;g.fill(p);
 g.save();g.clip(p);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=5;g.translate(2.4,3.2);g.stroke(p);g.restore();
 g.strokeStyle='#24101f';g.lineWidth=2.2;g.stroke(p);if(E[1]){const q=pth(E[1]);g.strokeStyle=C[0];g.lineWidth=4.4;g.stroke(q);g.strokeStyle=C[3];g.lineWidth=1.4;g.stroke(q)}})}
/* 立體裝飾(底部中間在 64,150)：每種屬性一個樣子 */
function orn(el){return mk('o|'+el,128,160,g=>{const C=EL[el];g.translate(64,150);
 const body=(d,s)=>{const p=new Path2D(d),l=g.createLinearGradient(-26,-10,30,-120);l.addColorStop(0,s?C[1]:C[0]);l.addColorStop(.4,C[1]);l.addColorStop(.78,C[2]);l.addColorStop(1,C[3]);g.strokeStyle='#24101f';g.lineWidth=7;g.stroke(p);g.fillStyle=l;g.fill(p);return p},hi=(d,w,c)=>{g.strokeStyle=c||C[3];g.lineWidth=w||3;g.stroke(new Path2D(d))},fl=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
 if(el==='fire'){body('M-34 0C-52 -34 -26 -48 -28 -78C-10 -66 -8 -54 -8 -44C2 -66 -6 -100 14 -138C16 -108 44 -86 32 -56C40 -60 42 -68 42 -76C56 -46 46 -14 32 0Z');fl('M-16 0C-28 -26 -8 -34 -6 -52C6 -44 2 -34 8 -30C14 -44 10 -56 16 -72C24 -52 30 -22 18 0Z',C[3]);hi('M-32 -24C-32 -40 -24 -46 -24 -60',3)}
 if(el==='water'){body('M-46 0C-44 -60 -10 -132 40 -110C54 -102 52 -78 36 -76C40 -92 20 -96 14 -78C6 -52 28 -44 44 -48C38 -22 44 -10 50 0Z');hi('M-32 -8C-26 -56 0 -104 30 -102',5);hi('M-14 -6C-10 -34 -4 -50 2 -60',3,C[2]);fl('M50 -124a6 8 0 1 0 .1 0ZM30 -140a4 5 0 1 0 .1 0Z',C[3])}
 if(el==='ice'){body('M-46 0L-40 -46L-26 -62L-16 0Z',1);body('M18 0L30 -72L44 -52L48 0Z',1);body('M-22 0L-18 -98L2 -138L22 -94L26 0Z');fl('M-18 -98L2 -138L4 -90L0 0L-22 0Z','rgba(255,255,255,.5)');hi('M4 -90L22 -94M4 -90L2 -8',2.4)}
 if(el==='thunder'){body('M-10 0L-30 -44L-10 -42L-34 -92L4 -78L-4 -138L42 -66L18 -70L36 -26L16 -30L22 0Z');fl('M-2 -8L-10 -34L6 -32L-8 -72L14 -62L10 -96L26 -58L10 -60L20 -20L8 -24Z',C[2]);hi('M0 -20L2 -56M10 -100L14 -72',4)}
 if(el==='wind'){body('M-14 0C10 -14 20 -30 -10 -36C-52 -44 -48 -92 -2 -94C-24 -78 -16 -62 6 -60C46 -58 48 -110 8 -136C64 -128 66 -44 22 -36C40 -22 22 -4 8 0Z');hi('M-36 -62C-34 -82 -20 -88 -12 -88M18 -46C44 -54 48 -92 32 -114M0 -6C16 -14 18 -24 10 -32',4)}
 if(el==='earth'){body('M-50 0L-42 -38L-20 -48L-8 0Z',1);body('M16 0L28 -58L46 -34L52 0Z',1);body('M-28 0L-22 -76L-2 -128L20 -88L30 0Z');fl('M-22 -76L-2 -128L0 -70L-8 0L-28 0Z','rgba(255,240,205,.42)');hi('M0 -70L20 -88M0 -70L-22 -76M0 -70L6 -34L-4 -4',2.6,C[0])}
 if(el==='dark'){body('M-32 0C-24 -20 -44 -36 -36 -70C-30 -100 -6 -104 0 -138C22 -112 42 -86 36 -56C32 -34 44 -24 40 0C30 -14 24 -10 18 0C12 -16 0 -14 -6 0C-12 -14 -22 -12 -32 0Z');fl('M-16 -66C-8 -74 0 -66 -2 -54C-10 -50 -16 -56 -16 -66ZM12 -66C22 -72 28 -64 24 -54C16 -50 11 -56 12 -66Z',C[3]);hi('M-28 -54C-26 -82 -8 -96 2 -112',4)}
 if(el==='light'){body('M-44 -4L-30 -62L-12 -8Z',1);body('M12 -8L32 -62L46 -4Z',1);body('M-20 0L-14 -70L0 -140L14 -70L20 0L0 10Z');fl('M-14 -70L0 -140L0 10L-20 0Z','rgba(255,255,255,.62)');hi('M-26 -100L-20 -84M26 -100L20 -84M-38 -76L-34 -68M38 -76L34 -68',4)}
 if(el==='grass'){body('M-14 0C-40 -30 14 -54 -12 -92C-22 -112 6 -140 34 -128C16 -122 10 -108 18 -94C36 -58 -4 -40 18 0Z');body('M-18 -44C-46 -44 -54 -64 -54 -78C-32 -78 -16 -66 -14 -50Z',1);body('M18 -62C34 -84 52 -82 58 -78C54 -58 38 -48 20 -52Z',1);hi('M-46 -70L-20 -50M50 -74L22 -56M-2 -10C-14 -30 18 -56 4 -92',3)}
 if(el==='flower'){g.strokeStyle='#24101f';g.lineWidth=11;const s=new Path2D('M0 0C-8 -26 10 -40 0 -66');g.stroke(s);g.strokeStyle='#8a5a3c';g.lineWidth=6;g.stroke(s);g.save();g.translate(0,-92);for(let i=0;i<5;i++){g.save();g.rotate(i*1.2566);body('M0 -4C-26 -14 -20 -46 0 -40C20 -46 26 -14 0 -4Z',1);fl('M0 -10C-10 -18 -8 -32 0 -32C8 -32 10 -18 0 -10Z','rgba(255,255,255,.55)');g.restore()}fl('M0 -9a9 9 0 1 0 .1 0Z','#ffe27a');g.restore()}
 if(el==='star'){body('M0 -140L16 -88L54 -72L16 -56L0 0L-16 -56L-54 -72L-16 -88Z');fl('M0 -124L8 -80L0 -72L-8 -80Z',C[3]);hi('M-36 -72H36M0 -26V-52',3);fl('M36 -122l5 -12l5 12l12 5l-12 5l-5 12l-5 -12l-12 -5Z',C[2])}})}
/* 地面陣紋(中心 256,256，外緣半徑 240)：mode 0 實心圓、1 只有外圈(月環外側用) */
function plate(el,red){return mk('p|'+el+'|'+(red||0),512,512,g=>{const C=red?['#6b0a14','#ff2f48','#ff9aa0','#fff0ee']:EL[el],E=EL[el],R=240;g.translate(256,256);
 const r=g.createRadialGradient(0,0,20,0,0,R);r.addColorStop(0,C[1]+'22');r.addColorStop(.6,C[1]+'55');r.addColorStop(.93,C[1]+'aa');r.addColorStop(1,C[2]+'dd');g.fillStyle=r;g.beginPath();g.arc(0,0,R,0,7);g.fill();
 g.save();g.beginPath();g.arc(0,0,R-6,0,7);g.clip();const ln=(p,w,c)=>{g.strokeStyle=C[0]+'aa';g.lineWidth=w+5;g.stroke(p);g.strokeStyle=c||C[2];g.lineWidth=w;g.stroke(p)};
 for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);const p=new Path2D();
  if(el==='fire'||el==='earth'){p.moveTo(40,0);p.lineTo(84,14);p.lineTo(112,-12);p.lineTo(156,10);p.lineTo(196,-8);p.lineTo(238,6);p.moveTo(112,-12);p.lineTo(150,-44);p.lineTo(190,-52);p.moveTo(156,10);p.lineTo(186,42)}
  else if(el==='water'){for(const q of [80,130,184]){p.moveTo(Math.cos(-.34)*q,Math.sin(-.34)*q);p.quadraticCurveTo(q*1.28,0,Math.cos(.34)*q,Math.sin(.34)*q)}}
  else if(el==='wind'){p.moveTo(30,0);p.bezierCurveTo(100,-10,150,40,120,110);p.moveTo(120,-10);p.bezierCurveTo(190,-10,220,50,190,110)}
  else if(el==='ice'){p.moveTo(30,0);p.lineTo(232,0);for(const q of [90,140,190]){p.moveTo(q,0);p.lineTo(q+30,-28);p.moveTo(q,0);p.lineTo(q+30,28)}}
  else if(el==='thunder'){p.moveTo(36,0);p.lineTo(92,-24);p.lineTo(84,10);p.lineTo(156,-18);p.lineTo(148,16);p.lineTo(236,-6)}
  else if(el==='dark'){p.moveTo(40,0);p.bezierCurveTo(90,-50,130,50,176,0);p.bezierCurveTo(200,-26,222,-10,212,12);p.bezierCurveTo(204,24,190,14,196,4)}
  else if(el==='light'){p.moveTo(44,0);p.lineTo(200,-14);p.lineTo(236,0);p.lineTo(200,14);p.closePath()}
  else if(el==='grass'){p.moveTo(30,0);p.bezierCurveTo(90,-40,130,40,236,0);for(const q of [96,150,196]){p.moveTo(q,0);p.quadraticCurveTo(q+10,-34,q+36,-30);p.quadraticCurveTo(q+28,-4,q,0)}}
  else if(el==='flower'){p.moveTo(60,0);p.bezierCurveTo(100,-60,190,-56,226,0);p.bezierCurveTo(190,56,100,60,60,0);p.moveTo(90,0);p.lineTo(180,0)}
  else {p.moveTo(130,0);p.lineTo(150,-9);p.lineTo(160,-34);p.lineTo(170,-9);p.lineTo(200,0);p.lineTo(170,9);p.lineTo(160,34);p.lineTo(150,9);p.closePath();p.moveTo(40,0);p.lineTo(116,0)}
  ln(p,i%2?3:5);g.restore()}g.restore();
 for(const [q,w,c] of [[236,9,C[0]],[236,4,C[3]],[214,3,C[2]],[72,3,C[2]]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,q,0,7);g.stroke()}
 g.fillStyle=C[3];for(let i=0;i<24;i++){g.save();g.rotate(i*Math.PI/12);g.beginPath();g.moveTo(216,-5);g.lineTo(232,0);g.lineTo(216,5);g.fill();g.restore()}})}
/* 胖箭頭(往右) */
function arw(c0,c1,c2){return mk('a|'+c0+c1,96,96,g=>{const p=new Path2D('M12 34H46V14L86 48L46 82V62H12L24 48Z');g.strokeStyle=c0;g.lineWidth=10;g.stroke(p);const l=g.createLinearGradient(0,14,0,82);l.addColorStop(0,c2);l.addColorStop(1,c1);g.fillStyle=l;g.fill(p);g.strokeStyle='#ffffffcc';g.lineWidth=3;g.stroke(new Path2D('M20 39H50V26'))})}
/* 踩塔的柱子：石座＋屬性水晶＋圖騰 */
function pillar(el,em,on){return mk('t|'+el+em+on,176,300,g=>{const C=EL[el];g.translate(88,280);const o='#24101f',st=(d,a,b)=>{const p=new Path2D(d),l=g.createLinearGradient(-50,0,50,0);l.addColorStop(0,b);l.addColorStop(.35,a);l.addColorStop(1,b);g.strokeStyle=o;g.lineWidth=7;g.stroke(p);g.fillStyle=l;g.fill(p);return p};
 st('M-58 0L-50 -26H50L58 0C40 14 -40 14 -58 0Z','#e9dcc3','#8b7660');st('M-40 -26L-30 -150H30L40 -26Z',on?'#fff6df':'#dccdb4',on?C[1]:'#7d6b5a');st('M-46 -150H46L38 -170H-38Z','#f3e7cd','#96806a');
 g.save();g.translate(0,-166);g.scale(.62,.62);g.translate(-64,-150);g.drawImage(orn(el),0,0);g.restore();
 g.save();g.translate(0,-88);g.scale(.42,.42);g.drawImage(emb(em,el),-88,-88);g.restore();
 g.strokeStyle=on?C[3]:C[1];g.lineWidth=4;g.stroke(new Path2D('M-36 -40H36M-28 -138H28'))})}
const beam=el=>mk('b|'+el,64,256,g=>{const C=EL[el],l=g.createLinearGradient(0,0,64,0);l.addColorStop(0,C[1]+'00');l.addColorStop(.3,C[1]+'88');l.addColorStop(.5,C[3]+'ee');l.addColorStop(.7,C[1]+'88');l.addColorStop(1,C[1]+'00');g.fillStyle=l;g.fillRect(0,0,64,256);g.globalCompositeOperation='destination-in';const v=g.createLinearGradient(0,0,0,256);v.addColorStop(0,'#0000');v.addColorStop(.5,'#000c');v.addColorStop(1,'#000');g.fillStyle=v;g.fillRect(0,0,64,256)});

const calm=()=>!!(OP_FXOFF||window._mzFxOff||MZ_RM),qn=(a,b,c)=>MZQ===0?a:MZQ===1?b:c;
/* 在地面上畫(壓扁)：f 裡面 0,0 就是那一點，1 單位＝判定用的 1 單位 */
function gnd(x,y,f){floor3(x,y,()=>{ctx.save();ctx.translate(x,y);f();ctx.restore()},1)}
const im=(s,x,y,w,h)=>ctx.drawImage(s,x-w/2,y-h/2,w,h);
/* 立著的裝飾：腳在 x,y */
function up1(el,x,y,k,rot,al){const s=orn(el);ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(al!=null)ctx.globalAlpha*=al;ctx.drawImage(s,-64*k,-150*k,128*k,160*k);ctx.restore()}
function ringOrn(m,x,y,r,n,k,al){const t=calm()?0:time,s=sq(),a=[];for(let i=0;i<n;i++){const A=i/n*6.2832+t*.12;a.push([x+Math.cos(A)*r,y+Math.sin(A)*r*s,A,i])}a.sort((p,q)=>p[1]-q[1]);for(const [X,Y,A,i] of a){const b=.88+.12*Math.sin(t*5+i*2.1);up1(m.el,X,Y+3,k*b,Math.cos(A)*.28,al)}}
function dial(r,u,c){ctx.strokeStyle='rgba(30,10,24,.55)';ctx.lineWidth=9;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,r,-1.5708,-1.5708+6.2832*u);ctx.stroke()}
function label(s,x,y,c,z){ctx.save();ctx.font='bold '+(z||15)+'px '+FNT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#24101f';ctx.strokeText(s,x,y);ctx.fillStyle=c||'#fff';ctx.fillText(s,x,y);ctx.restore()}
function pill(s,x,y,ok){ctx.save();ctx.font='bold 14px '+FNT;const w=ctx.measureText(s).width+20;ctx.translate(x,y);ctx.beginPath();ctx.roundRect(-w/2,-12,w,24,12);ctx.fillStyle=ok?'#12764a':'#c01f35';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,0,1);ctx.restore()}

/* ---- 讀條時：地面 ---- */
function drawG(){const m=M;if(!m||!S0.bt)return;const u=clamp(1-m.left/m.dur,0,1),C=EL[m.el],t=calm()?0:time,late=m.left<1.1,pu=late?.75+.25*Math.sin(time*22):1;ctx.save();ctx.globalAlpha=1;const R=m.rc;if(R&&(m.k==='donut'||m.k==='iron'||m.k==='knock')){ctx.beginPath();ctx.rect(R.x0+6,R.y0-30,R.x1-R.x0-12,R.y1-R.y0+24);ctx.clip()}
 if(m.k==='iron'){gnd(m.x,m.y,()=>{const k=m.r/236;ctx.save();ctx.rotate(t*.1);ctx.globalAlpha=(.62+.3*u)*pu;im(plate(m.el),0,0,512*k,512*k);ctx.restore();
   ctx.save();ctx.globalAlpha=.34;ctx.fillStyle=C[1];ctx.beginPath();ctx.arc(0,0,m.r*u,0,7);ctx.fill();ctx.restore();
   const a=arw(C[0],C[1],C[3]),b=(time*1.6)%1;for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4+.39);ctx.globalAlpha=1-b*.6;im(a,m.r*.72+b*26,0,46,46);ctx.restore()}});
  ringOrn(m,m.x,m.y,m.r,qn(22,16,12),.2+.24*u);for(let i=0;i<4;i++){const A=i*1.5708+.785+t*.12;im(emb(m.em,m.el),m.x+Math.cos(A)*m.r*.5,m.y+Math.sin(A)*m.r*.5*sq(),46,46)}}
 if(m.k==='donut'){gnd(m.x,m.y,()=>{const r=m.r;ctx.save();ctx.beginPath();ctx.rect(-900,-1200,1800,2400);ctx.moveTo(r,0);ctx.arc(0,0,r,0,6.2832,true);ctx.closePath();ctx.clip('evenodd');ctx.globalAlpha=(.5+.3*u)*pu;const k=2.35;ctx.rotate(-t*.05);im(plate(m.el),0,0,512*k,512*k);ctx.globalAlpha=.3+.25*u;ctx.fillStyle=C[0];ctx.fillRect(-900,-1200,1800,2400);ctx.restore();
   const g=ctx.createRadialGradient(0,0,r*.3,0,0,r);g.addColorStop(0,'rgba(140,255,190,.12)');g.addColorStop(1,'rgba(140,255,190,.5)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.lineWidth=9;ctx.strokeStyle='#0f5c3c';ctx.stroke();ctx.lineWidth=4.5;ctx.strokeStyle='#d8ffe6';ctx.stroke();
   const a=arw('#0f5c3c','#35d98a','#eafff2'),b=(time*1.4)%1;for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.translate(r+62-b*30,0);ctx.rotate(Math.PI);ctx.globalAlpha=.4+b*.6;im(a,0,0,44,44);ctx.restore()}});
  const n=qn(34,22,14),pts=[];for(let i=0;i<n;i++){const A=i*2.39996,q=m.r+44+Math.sqrt(i/n)*330;pts.push([m.x+Math.cos(A)*q,m.y+Math.sin(A)*q*sq(),i])}pts.sort((a,b)=>a[1]-b[1]);for(const [x,y,i] of pts)up1(m.el,x,y,(.14+.26*u)*(.85+.15*Math.sin(t*4+i)),0,.95)}
 if(m.k==='knock'&&m.ext){const [X0,Y0,X1,Y1]=m.ext,hz=!!m.dx,sg=m.dx+m.dy;
  /* 尖刺牆 */const n=Math.round((hz?Y1-Y0:X1-X0)/(hz?20:26)),w=hz?(sg>0?X1:X0):(sg>0?Y1:Y0),ln=m.line;ctx.save();ctx.fillStyle='rgba(255,30,60,'+(.28+.16*Math.sin(time*7))+')';hz?ctx.fillRect(Math.min(w,ln),Y0-10,Math.abs(w-ln),Y1-Y0+20):ctx.fillRect(X0-10,Math.min(w,ln),X1-X0+20,Math.abs(w-ln));ctx.restore();
  ctx.strokeStyle='#ff3048';ctx.lineWidth=4;ctx.setLineDash([12,8]);ctx.beginPath();hz?(ctx.moveTo(ln,Y0-10),ctx.lineTo(ln,Y1+10)):(ctx.moveTo(X0-10,ln),ctx.lineTo(X1+10,ln));ctx.stroke();ctx.setLineDash([]);
  for(let i=0;i<=n;i++){const q=i/n;hz?up1(m.el,(w+ln)/2+(i%2?7:-7)*1,Y0+(Y1-Y0)*q+6,.34+.05*Math.sin(t*6+i),-sg*.3):up1(m.el,X0+(X1-X0)*q,(w+ln)/2+(i%2?5:-5)+8,.34+.05*Math.sin(t*6+i))}
  /* 大箭頭一波一波往尖刺方向推 */const a=arw(C[0],C[1],C[3]),L0=hz?X1-X0:Y1-Y0,W0=hz?Y1-Y0:X1-X0,rows=hz?5:6,co=4,rot=hz?(sg>0?0:Math.PI):(sg>0?1.5708:-1.5708),ph=(time*.5)%1;
  for(let c=0;c<co;c++)for(let r=0;r<rows;r++){let q=(c+ph)/co;const al=Math.sin(q*Math.PI)*(.6+.4*u);if(sg<0)q=1-q;const l=(hz?X0:Y0)+L0*q,v=(hz?Y0:X0)+W0*(r+.5)/rows,x=hz?l:v,y=hz?v:l;ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.scale(1,hz?.8:1);ctx.rotate(rot);im(a,0,0,58,58);ctx.restore()}}
 if(m.k==='stack'){const p=pos(m.on[0]);if(p){const n=inStack(m),ok=n>=need(m);gnd(p.x,p.y,()=>{const k=m.r/236;ctx.save();ctx.rotate(-t*.5);ctx.globalAlpha=.95;im(plate(m.el),0,0,512*k,512*k);ctx.restore();dial(m.r+7,u,ok?'#7dffae':'#ffe27a');const a=arw('#6b3a00','#ffb01e','#fff7c4'),b=(time*1.8)%1;for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*1.5708+.785);ctx.translate(m.r+58-b*32,0);ctx.rotate(Math.PI);ctx.globalAlpha=.45+.55*b;im(a,0,0,60,60);ctx.restore()}})}}
 if(m.k==='spread')for(const i of m.on){if(!able(i))continue;const p=pos(i),bd=wrong(m,i);gnd(p.x,p.y,()=>{const k=m.r/236;ctx.save();ctx.rotate((i%2?1:-1)*t*.4);ctx.globalAlpha=bd?pu:.8;im(plate(m.el,bd?1:0),0,0,512*k,512*k);ctx.restore();dial(m.r+5,u,bd?'#ff5a6a':C[3]);const a=arw(C[0],bd?'#ff2f48':C[1],C[3]),b=(time*1.6)%1;for(let j=0;j<4;j++){ctx.save();ctx.rotate(j*1.5708+.785);ctx.globalAlpha=1-b*.6;im(a,m.r*.62+b*20,0,34,34);ctx.restore()}});ringOrn(m,p.x,p.y,m.r,6,.16+.1*u)}
 if(m.k==='tether')for(const q of m.pairs){const a=pos(q.a),b=pos(q.b);if(!a||!b||q.cut)continue;for(const p of [a,b])gnd(p.x,p.y,()=>{ctx.save();ctx.rotate(t*.8);im(plate(m.el,1),0,0,92,92);ctx.restore();dial(46,u,'#ffe27a')})}
 if(m.k==='tower')for(const o of m.tw){const on=stood(m,o);gnd(o.x,o.y,()=>{const k=TWR/236;ctx.save();ctx.rotate(t*.3);im(plate(m.el),0,0,512*k*1.12,512*k*1.12);ctx.restore();dial(TWR+6,u,on?'#7dffae':'#ff6a5a');if(!on){const a=arw(C[0],C[1],C[3]),b=(time*1.8)%1;for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*1.5708);ctx.translate(TWR+44-b*24,0);ctx.rotate(Math.PI);ctx.globalAlpha=.4+.6*b;im(a,0,0,38,38);ctx.restore()}}})}
 if(m.k==='bust'){const p=pos(m.on[0]);if(p){gnd(p.x,p.y,()=>{const k=m.r/236;ctx.save();ctx.rotate(t*.7);ctx.globalAlpha=pu;im(plate(m.el,1),0,0,512*k,512*k);ctx.restore();dial(m.r+7,u,'#fff')});const n=4;for(let i=0;i<n;i++){const A=i/n*6.2832+t*.9,q=m.r*(1.45-.65*u);up1(m.el,p.x+Math.cos(A)*q,p.y+Math.sin(A)*q*sq()+6,.36+.16*u,-Math.cos(A)*.6)}}}
 ctx.restore()}
/* ---- 讀條時：上層(鎖鏈、頭頂記號、提示) ---- */
function chain(m,a,b){const C=EL[m.el],d=gd(a.x,a.y,b.x,b.y),k=clamp(d/CUT,0,1),n=Math.max(6,Math.round(dist(a.x,a.y,b.x,b.y)/16)),ax=a.x,ay=a.y-34,bx=b.x,by=b.y-34,sag=26*(1-k),P=[];for(let i=0;i<=n;i++){const q=i/n,w=calm()?0:Math.sin(time*9+i*.9)*2.4*(.4+k);P.push([ax+(bx-ax)*q,ay+(by-ay)*q+Math.sin(q*Math.PI)*sag+w])}
 const L1=(w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke()};ctx.save();ctx.lineJoin=ctx.lineCap='round';L1(13,'#24101f');L1(8,k>.75?'#ffd23d':C[1]);L1(3,C[3]);
 for(let i=1;i<n;i++){const [x,y]=P[i],A=Math.atan2(P[i+1][1]-P[i-1][1],P[i+1][0]-P[i-1][0]);ctx.save();ctx.translate(x,y);ctx.rotate(A+1.5708+(i%2?Math.PI:0));ctx.drawImage(orn(m.el),-8,-22,17,21);ctx.restore()}
 const c=P[Math.floor(n/2)];im(emb(m.em,m.el),c[0],c[1],44,44);ctx.restore();label('再拉遠 '+Math.max(1,Math.ceil((CUT-d)/10)),c[0],c[1]-32,k>.75?'#ffe27a':'#ffb0b8',15)}
function hint(m){const i=S0.ai,L=Math.max(0,m.left).toFixed(1);if(!able(i))return null;const w=wrong(m,i,0);
 if(m.k==='iron')return w?['快離開！ '+L,0]:['✓ 這裡安全',1];if(m.k==='donut')return w?['快進亮圈！ '+L,0]:['✓ 這裡安全',1];
 if(m.k==='stack'){const o=pos(m.on[0]),p=pos(i);if(!o)return null;const n=inStack(m);return n>=need(m)&&!w?['✓ 人數夠了',1]:gd(o.x,o.y,p.x,p.y)<=m.r?['還差 '+(need(m)-n)+' 人 '+L,0]:['快去集合！ '+L,0]}
 if(m.k==='spread')return w?['太近了，快散開！ '+L,0]:['✓ 距離夠了',1];if(m.k==='knock')return w?['會撞到尖刺！ '+L,0]:['✓ 站這裡安全',1];
 if(m.k==='tether'){const q=m.pairs.find(q=>q.a===i||q.b===i);return q?q.cut?['✓ 線斷了',1]:['跑遠一點！ '+L,0]:null}
 if(m.k==='tower'){const p=pos(i),on=m.tw.some(t=>gd(t.x,t.y,p.x,p.y)<=TWR);return on?['✓ 踩住了，別走',1]:w?['還有柱子沒人踩！ '+L,0]:['✓ 都有人踩了',1]}
 if(m.k==='bust')return m.on.includes(i)?S0.guard?['✓ 舉盾中',1]:['按住防禦！ '+L,0]:w?['離開紅圈！ '+L,0]:['✓ 這裡安全',1];return null}
function drawT(){fxDraw();const m=M;if(!m||!S0.bt)return;const u=clamp(1-m.left/m.dur,0,1),C=EL[m.el],bob=calm()?0:Math.sin(time*6)*4;ctx.save();ctx.globalAlpha=1;
 if(m.k==='stack'){const p=pos(m.on[0]);if(p){const n=inStack(m),ok=n>=need(m),y=p.y-172+50*u*u+bob;ctx.save();ctx.globalAlpha=.5;ctx.drawImage(beam(m.el),p.x-34,y,68,p.y-y);ctx.restore();im(emb(m.em,m.el),p.x,y,66+16*u,66+16*u);label('集合 '+n+'／'+need(m)+' 人',p.x,y-52,ok?'#8dffb4':'#ffe27a',18)}}
 if(m.k==='spread')for(const i of m.on){if(!able(i))continue;const p=pos(i);im(emb(m.em,m.el),p.x,p.y-122+bob,34,34)}
 if(m.k==='tether')for(const q of m.pairs){const a=pos(q.a),b=pos(q.b);if(a&&b&&!q.cut)chain(m,a,b)}
 if(m.k==='tower')for(const o of m.tw){const on=stood(m,o);if(!on)label(o.you?'這座等你踩！':'要有人踩！',o.x,o.y-134+bob,'#ffe27a',16)}
 if(m.k==='bust'){const p=pos(m.on[0]);if(p){const y=p.y-138+bob*.6,z=56+10*Math.sin(time*(4+u*8));im(emb(m.em,m.el),p.x,y,z,z);ctx.save();ctx.translate(p.x,y);ctx.rotate(calm()?0:time*1.4);const q=48-14*u;for(let i=0;i<4;i++){ctx.rotate(1.5708);const v=new Path2D('M'+q+' -20L'+(q+9)+' 0L'+q+' 20');ctx.strokeStyle='#24101f';ctx.lineWidth=11;ctx.stroke(v);ctx.strokeStyle='#ff3f56';ctx.lineWidth=6;ctx.stroke(v)}ctx.restore();label(Math.max(0,m.left).toFixed(1),p.x,y+1,'#fff',22)}}
 const h=hint(m);if(h)pill(h[0],S0.x,S0.y-(S0.gh||0)*12-S0.z-100,h[1]);ctx.restore()}

/* ---- 判定那一下 ---- */
let FXL=[];
const add=o=>{o.t=0;FXL.push(o);if(FXL.length>260)FXL.splice(0,FXL.length-260)};
function fxTick(dt){if(FXL.length)FXL=FXL.filter(f=>(f.t+=dt)<f.l+(f.w||0))}
/* 從地上竄出來的裝飾 */
function erupt(m,x,y,k,w){add({k:'up',el:m.el,x,y,s:k,w:w||0,l:.75,a:(Math.random()-.5)*.5})}
function ring(m,x,y,r,c,w){add({k:'rg',x,y,r,c:c||EL[m.el][2],c2:EL[m.el][3],l:.55,w:w||0})}
function shard(m,x,y,n,v){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=v*(.4+Math.random()*.7);add({k:'sh',el:m.el,x,y:y-14,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-150-Math.random()*130,r:Math.random()*6,s:.09+Math.random()*.1,l:.8})}}
function snap(m,a,b){if(calm())return;for(let i=0;i<=8;i++){const q=i/8;shard(m,a.x+(b.x-a.x)*q,a.y-20+(b.y-a.y)*q,1,90)}}
function slam(m,x,y,z,ok){add({k:'sl',em:m.em,el:m.el,x,y,s:z,l:.7,ok})}
function boom(m,ok,bad,tOk){const s=sq(),n=qn(26,16,9),C=EL[m.el];advSfx(ok?'sfx-explode':'sfx-earthquake',ok?.45:.7);if(!ok)advSfx('sfx-explode',.5);shake=Math.max(shake,ok?6:14);if(m.k==='knock')pushOff(m);if(calm()){ring(m,m.x,m.y,m.r||120);return}
 if(m.k==='iron'){for(let i=0;i<n;i++){const a=i*2.39996,q=Math.sqrt(i/n)*m.r*.94;erupt(m,m.x+Math.cos(a)*q,m.y+Math.sin(a)*q*s,.55+.3*Math.random(),q/m.r*.16)}ring(m,m.x,m.y,m.r);ring(m,m.x,m.y,m.r*1.12,C[1],.08);shard(m,m.x,m.y,qn(16,10,5),260)}
 if(m.k==='donut'){const R=m.rc;for(let i=0;i<n*1.6;i++){const a=i*2.39996,q=m.r+34+Math.sqrt(i/n/1.6)*330,x=m.x+Math.cos(a)*q,y=m.y+Math.sin(a)*q*s;if(!R||x>R.x0+30&&x<R.x1-30&&y>R.y0+40&&y<R.y1-10)erupt(m,x,y,.5+.35*Math.random(),(q-m.r)/330*.2)}add({k:'rg',x:m.x,y:m.y,r:m.r,c:'#7dffae',c2:'#fff',l:.6,still:1})}
 if(m.k==='stack'){const p=pos(m.on[0])||m;slam(m,p.x,p.y,1.15,ok);ring(m,p.x,p.y,ok?m.r*1.3:m.r*2,ok?'#ffe27a':'#ff3f56',.14);for(let i=0;i<(ok?8:14);i++){const a=i/(ok?8:14)*6.283;erupt(m,p.x+Math.cos(a)*m.r,p.y+Math.sin(a)*m.r*s,ok?.4:.7,.14)}if(ok)add({k:'dm',x:p.x,y:p.y,r:m.r*1.05,c:C,l:.8})}
 if(m.k==='spread')for(const i of m.on){const p=pos(i);if(!p)continue;for(let j=0;j<5;j++){const a=j*1.2566+i;erupt(m,p.x+Math.cos(a)*m.r*.6,p.y+Math.sin(a)*m.r*.6*s,bad.includes(i)?.62:.34,j*.02)}ring(m,p.x,p.y,m.r,bad.includes(i)?'#ff3f56':0)}
 if(m.k==='tether'&&!ok)for(const q of m.pairs){if(q.cut)continue;const a=pos(q.a),b=pos(q.b);if(!a||!b)continue;for(let j=0;j<=8;j++)erupt(m,a.x+(b.x-a.x)*j/8,a.y+(b.y-a.y)*j/8,.5,j*.02);ring(m,a.x,a.y,70,'#ff3f56');ring(m,b.x,b.y,70,'#ff3f56')}
 if(m.k==='tower')m.tw.forEach((o,j)=>{const k=tOk[j];slam(m,o.x,o.y,k?.7:1.35,k);ring(m,o.x,o.y,k?70:300,k?'#8dffb4':'#ff3f56',.14);for(let i=0;i<(k?6:18);i++){const a=i*2.39996,q=k?40:Math.sqrt(i/18)*240;erupt(m,o.x+Math.cos(a)*q,o.y+Math.sin(a)*q*s,k?.34:.66,.14+q/900)}})
 if(m.k==='bust'){const p=pos(m.on[0])||m;slam(m,p.x,p.y,1.35,0);ring(m,p.x,p.y,m.r*1.5,'#ff3f56',.14);for(let i=0;i<9;i++){const a=i*.698;erupt(m,p.x+Math.cos(a)*m.r*.7,p.y+Math.sin(a)*m.r*.7*s,.62,.14)}shard(m,p.x,p.y,qn(14,9,5),240)}
 if(m.k==='knock'&&m.ext)add({k:'kn',el:m.el,dx:m.dx,dy:m.dy,e:m.ext,l:.6})}
function fxDraw(){if(!FXL.length)return;ctx.save();for(const f of FXL){const t=f.t-(f.w||0);if(t<0)continue;const p=Math.min(1,t/f.l);ctx.save();ctx.globalAlpha=1;
  if(f.k==='up'){const k=p<.22?1-Math.pow(1-p/.22,3):1,v=p>.55?(p-.55)/.45:0;ctx.globalAlpha=1-v;ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.scale(f.s*(1+.1*v),f.s*k*(1-.35*v));ctx.drawImage(orn(f.el),-64,-150)}
  if(f.k==='rg')gnd(f.x,f.y,()=>{const r=f.still?f.r:f.r*(1-Math.pow(1-p,3));ctx.globalAlpha=1-p;ctx.lineWidth=26*(1-p)+3;ctx.strokeStyle=f.c;ctx.beginPath();ctx.arc(0,0,Math.max(1,r),0,7);ctx.stroke();ctx.lineWidth=7*(1-p)+1;ctx.strokeStyle=f.c2;ctx.stroke()});
  if(f.k==='sh'){ctx.globalAlpha=1-p*p;ctx.translate(f.x+f.vx*t,f.y+f.vy*t+300*t*t);ctx.rotate(f.r+t*9);ctx.scale(f.s,f.s);ctx.drawImage(orn(f.el),-64,-90)}
  if(f.k==='sl'){const q=Math.min(1,p/.2),y=f.y-130*(1-q*q)-30;ctx.globalAlpha=p<.55?1:1-(p-.55)/.45;ctx.translate(f.x,y);const z=f.s*(p<.2?1:1+.25*(p-.2));ctx.scale(z,z*(p<.2||p>.34?1:.8));im(emb(f.em,f.el),0,0,88,88)}
  if(f.k==='dm'){ctx.globalAlpha=(1-p)*.9;const r=f.r*(.7+.3*Math.min(1,p*5)),g=ctx.createRadialGradient(f.x,f.y-30,r*.2,f.x,f.y-30,r);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.75,f.c[2]+'55');g.addColorStop(1,f.c[3]);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(f.x,f.y,r,r*1.05,0,Math.PI,0);ctx.ellipse(f.x,f.y,r,r*sq(),0,0,Math.PI);ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=f.c[3];ctx.stroke()}
  if(f.k==='kn'){const [X0,Y0,X1,Y1]=f.e,hz=!!f.dx,sg=f.dx+f.dy,q=sg>0?p:1-p,n=hz?9:11;ctx.globalAlpha=Math.sin(Math.min(1,p*1.05)*Math.PI);for(let c=0;c<3;c++)for(let i=0;i<=n;i++){const v=i/n,b=q-sg*c*.09;if(b<0||b>1)continue;const x=hz?X0+(X1-X0)*b:X0+(X1-X0)*v,y=hz?Y0+(Y1-Y0)*v:Y0+(Y1-Y0)*b;up1(f.el,x,y+8,(.62-.15*c)*(1+.12*Math.sin(i*2+c)),hz?sg*.5:0,1-c*.28)}}
  ctx.restore()}ctx.restore()}
{const f=twFxFins;twFxFins=function(){const r=f.apply(this,arguments);if(M)try{drawG()}catch(e){if(!drawG._e){drawG._e=1;console.error('[bm]',e)}}return r}}
{const f=sayDraw;sayDraw=function(){if(M||FXL.length)try{drawT()}catch(e){if(!drawT._e){drawT._e=1;console.error('[bm]',e)}}return f.apply(this,arguments)}}
{const f=sgObjDraw;sgObjDraw=function(list){const m=M;if(m&&m.k==='tower'&&S0.bt)for(const o of m.tw)list.push({tile:false,x:o.x,y:o.y-8,f:()=>{const on=stood(m,o)?1:0;ctx.save();ctx.globalAlpha=on?.95:.55;ctx.drawImage(beam(m.el),o.x-36,o.y-250,72,250);ctx.globalAlpha=1;ctx.drawImage(pillar(m.el,m.em,on),o.x-34,o.y-114,68,116);ctx.restore()}});return f.apply(this,arguments)}}
window.__bm={PLAN,KIND,EL,EMB,emb,orn,plate,pillar,get M(){return M},get fx(){return FXL.length},CD,setup,go};
};
function boot(){if(typeof window.__mzDK8Eval!=='function'){if((boot.n=(boot.n||0)+1)<200)setTimeout(boot,50);return}try{window.__mzDK8Eval('('+SRC.toString()+')()')}catch(e){console.error('[bm] 載入失敗',e)}}
boot();
})();
