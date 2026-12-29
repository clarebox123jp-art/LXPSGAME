/* ★ T1218dm 八龍王隱藏首領＋八王隱藏房（五題關卡）＋沙漠寶物庫（試玩版 muzha-test）
   美術：Codex dragon8（bm_<id>.webp 動作表 224 格 6 欄 16 列，腳底 112,202，朝左）＋ dragonRooms（房間圖／前景／可走多邊形／台詞）。
   特效 dragonFX 只負責畫；判定、時機、音效、震動都在這裡。
   本檔在 game.html 主程式區塊裡執行(__mzDK8Eval)，直接沿用試玩版既有 BOSS 系統(MD、BMOT、bmDraw、BOSS 能量、BOSS 圖鑑、小天使情報、至寶 TRE)。
   緊急關閉：網址加 ?dk8=0 或 localStorage mz_dk8_off=1 */
(function(){
/* ===== Codex dragon8/fx.js（原樣） ===== */
if(!window.dragonFX){
// normalized local space: foot (0,0), facing left. p = release progress, t = seconds
window.dragonFX=function(g,{x=0,y=0,scale=1,face=1,p,t,action:a,color:c,tx=-220,ty=-30,low=false,layer=1,count=7}){
g.save();g.translate(x,y);g.scale(scale*face,scale)
const T=2*Math.PI,C=Math.cos,S=Math.sin,m=Math.min,u=S(Math.PI*p),q=low?2:1
function fill(style){g.fillStyle=style;g.fill()}
function orb(x,y,r,b=c,h=r,k=1){if(r<=0||h<=0)return;g.save();g.globalAlpha*=k;g.translate(x,y);g.scale(r,h);let z=g.createRadialGradient(0,0,0,0,0,1);z.addColorStop(0,'white');z.addColorStop(.19,b);z.addColorStop(1,b+'00');g.fillStyle=z;g.fillRect(-1,-1,2,2);g.restore()}
function arc(x,y,r,h,s,d,w,b=c){g.beginPath();for(let j=0;j<=32;j++){let v=j/32,l=s+d*v;g.lineTo(x+C(l)*r,y+S(l)*h)}for(let j=32;j>=0;j--){let v=j/32,l=s+d*v,o=w*S(v*Math.PI);g.lineTo(x+C(l)*(r-o),y+S(l)*(h-o))}fill(b)}
/* ★ 12-23 吐息／神罰／落地碎石精緻化：柔光團改貼預先畫好的貼圖(依顏色快取)，不再每格建立幾十個漸層 */
function gl(b,core){const Q=window.__dk8gl||(window.__dk8gl=new Map()),key=b+(core?'c':'');let s=Q.get(key);if(s)return s;s=document.createElement('canvas');s.width=s.height=96;const q=s.getContext('2d'),z=q.createRadialGradient(48,48,0,48,48,48);if(core){z.addColorStop(0,'#ffffffe6');z.addColorStop(.22,b+'d0');z.addColorStop(.6,b+'38');z.addColorStop(1,b+'00')}else{z.addColorStop(0,b+'b8');z.addColorStop(.45,b+'60');z.addColorStop(.8,b+'18');z.addColorStop(1,b+'00')}q.fillStyle=z;q.fillRect(0,0,96,96);if(Q.size>40)Q.clear();Q.set(key,s);return s}
function blob(x,y,r,h,b,k,core){if(r<=0||h<=0||k<=0)return;const A=g.globalAlpha;g.globalAlpha=A*m(1,k);g.drawImage(gl(b,core),x-r,y-h,2*r,2*h);g.globalAlpha=A}
function ray(x,y,X,Y,w,b=c){let l=Math.atan2(Y-y,X-x);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+X)/2+w*S(l),(y+Y)/2-w*C(l),X,Y);g.quadraticCurveTo((x+X)/2-w*S(l),(y+Y)/2+w*C(l),x,y);fill(b)}
g.globalAlpha*=m(1,p*14,(1-p)*9)
g.globalCompositeOperation='lighter'
if(!layer){
if(['flight','stomp','dash','death'].includes(a)){
for(let i=0;i<(a==='stomp'?4:1);i++){let v=(p-i*.16)*1.8;if(v<=0||v>=1)continue;g.save();g.globalAlpha*=1-v;let r=340*v;orb(0,0,r,c,r*.32,.28);for(let j=0;j<7;j++)arc(0,0,r,r*.32,j*.9+t,.99,8,c);g.restore()}}
if(a==='shield'||a==='cast')orb(0,-24,150,c,47,.6)
g.restore();return}
if(a==='breath'){   /* ★ 12-23 原本 80 顆白芯光球疊成一團白色鋸齒光塊→依龍王屬性色的柔霧氣流(不疊加變白)＋細亮芯＋飛散光點 */
if(window.MZART&&MZART.breath(g,({'#8aff62':'grass','#ffec87':'light','#888eff':'wind','#cc79ff':'dark','#ff6826':'fire','#45edff':'water','#ffc16c':'earth'})[c]||'omni',-60,-103,tx,ty,t,1)){g.restore();return}   /* ★ 12-25 GPT 吐息圖 */
g.globalCompositeOperation='source-over';const N=low?26:52;
for(let i=0;i<N;i++){let v=(t*1.7+i*.618)%1,X=-60+(tx+60)*v,Y=-103+(ty+103)*v+S(i*73+t*8)*v*34,r=(13+30*v)*(i%3?1:.72);blob(X,Y,r*1.5,r,c,.42*(1-v*.72))}
g.globalCompositeOperation='lighter';
for(let i=0;i<(low?8:16);i++){let v=(t*2.1+i*.618)%1,X=-60+(tx+60)*v,Y=-103+(ty+103)*v+S(i*41+t*9)*v*10,r=(9+9*v);blob(X,Y,r*1.7,r*.8,c,.5*(1-v),true)}
for(let i=0;i<(low?6:14);i++){let v=(t*1.4+i*.382)%1,X=-60+(tx+60)*v+C(i*7)*26*v,Y=-103+(ty+103)*v+S(i*57+t*6)*v*46,z=2.5+4*S(v*Math.PI);blob(X,Y,z*2,z*2,c,S(v*Math.PI),true)}}
if(a==='claw'||a==='tail'){for(let j=0;j<3;j++){let r=(a==='claw'?113:194)+j*11,l=1+p*3+j*.06;arc(-22,-63,r,r*(a==='claw'?.68:.28),l-1.7,1.85,10);arc(-22,-63,r-2,r*(a==='claw'?.68:.28)-2,l-1.6,1.7,3,'white');orb(-22+C(l)*r,-63+S(l)*r*(a==='claw'?.68:.28),17)}}
if(a==='roar')for(let i=0;i<4;i++){let r=35+((p+i*.25)%1)*210;g.save();g.globalAlpha*=1-r/245;arc(-43,-132,r,r*.72,1.95,2.35,7);g.restore()}
if(a==='dash'){for(let n=0;n<48;n++){let v=(n*.618+t*2)%1;orb(37+v*168,-20-100*(n%7)/7-v*26,14*(1-v),'#ff5919',8*(1-v))}}if(a==='dash')for(let i=0;i<29;i+=q){let Y=-15-i*5;ray(5,Y,80+165*((t*3+i*.73)%1),Y+S(i)*10,3+i%5)}
if(a==='homing')for(let j=0;j<count;j++){let v=p*2-j/count;if(v<0||v>1)continue;let pt=f=>[-50+(tx+50)*f,-110+(ty+110)*f+S(f*Math.PI)*(j%2?1:-1)*(46+7*j)];for(let i=0;i<11;i+=q){let h=m(1,Math.max(0,v-i*.018));orb(...pt(h),18-i*1.55,c,16-i*1.4,1-i*.089)}}
if(a==='cast'){g.globalAlpha*=.56;let r=78*u;orb(0,-164,r);for(let i=0;i<16;i++)ray(0,-164,C(i*T/16+t)*r*2,-164+S(i*T/16+t)*r*2,8);if(p>.55){let v=(p-.55)/.45;for(let j=-4;j<=4;j++){let X=j*78;if(window.MZART&&MZART.pillar(g,X,96,430,v)){blob(X,88,34*v,11,c,.7,true);continue}blob(X,-150,46*v,260,c,.5);blob(X,-150,13*v,250,'#fff3c0',.55,true);blob(X,88,34*v,11,c,.7,true)}blob(0,-80,480,320,c,.1)}}   /* ★ 12-23 日輪神罰：整片泛白→細光柱＋落點光暈，全畫面光暈壓到一成 */
if(a==='shield'){g.globalAlpha*=.69;orb(0,-89,132,c,119,.23);for(let i=0;i<17;i++){let l=i*T/17+t;arc(0,-89,122,111,l,.26,4);g.save();g.translate(115*C(l),-89+105*S(l));g.rotate(l+S(t*3)*.3);ray(0,-19,0,16,9);ray(0,-15,0,8,3,'white');g.restore()}}
if(a==='flight'){
for(let j=0;j<8;j++){let l=t*6+j*2.4,h=(j/8+t*.8)%1;arc(0,-h*133,60+h*85,18+h*17,l,2.7,5*(1-h),'#96ecff')}
for(let j=-1;j<=1;j+=2){let X=j*120,Y=-285;for(let k=1;k<=9;k++){let A=j*(118+24*S(k*38+Math.floor(t*27))),B=Y+31;ray(X,Y,A,B,6-k*.45,'#cceaff');orb(A,B,13,c,18,.7);if(k%3===1)ray(A,B,A+j*43,B+27,3);X=A;Y=B}}}
if(a==='grab'){for(let i=0;i<3;i++){let l=-.6+i*.52;arc(-82,-70,52+i*5,44,l,1.54,7,'#e5b0ff')}}

if(a==='portal'){g.save();g.translate(tx,ty-22);g.rotate(-.34);g.globalCompositeOperation='source-over';orb(0,0,110,c,128);g.beginPath();g.ellipse(0,0,50,68,0,0,T);fill('#120829');g.globalCompositeOperation='lighter';for(let i=0;i<24;i++){let v=(i/24+t*.7)%1,r=49+96*(1-v)**2,l=i*2.4-t*4;arc(0,0,r,r*1.32,l,1.6,v*7,i%2?c:'#72adff');orb(C(l)*r,S(l)*r*1.32,7*v)}g.restore()}
if(a==='grab'){let X=-90+(tx+90)*Math.max(0,p*4-3),Y=-84-70*S(Math.max(0,p*4-3)*Math.PI);for(let i=0;i<5;i++)arc(X,Y,33+i*2,21,i*1.26+t*5,1.2,6);orb(X,Y,42,c,38,.4)}
if(['flight','stomp','death'].includes(a))for(let i=0;i<30;i+=q){let X=(i%2?1:-1)*(24+i*8*p),Y=-u*(32+i%7*14)+S(i*71)*42;g.save();g.translate(X,Y);g.rotate(i+t*4);let r=3+i%9;g.globalCompositeOperation='source-over';const A1=window.Area1220;if(A1&&A1.spr&&A1.spr.shard){const z=r*2.6;g.drawImage(A1.spr.shard(i%3?'#9a7450':'#c9a873',i),-z/2,-z/2,z,z)}else{g.beginPath();g.moveTo(-r,0);g.lineTo(0,-r);g.lineTo(r,-r*.3);g.lineTo(r*.45,r);fill('#624035');g.beginPath();g.moveTo(-r,0);g.lineTo(0,-r);g.lineTo(r,-r*.3);fill(c)}g.restore();if(i%2===0)blob(X,Y,17,14,c,.3)}   /* ★ 12-23 落地碎石：灰色三角形→有明暗面的土色碎石 */
if(a==='hit')orb(-35,-86,72)
if(!['idle','move'].includes(a))for(let i=0;i<36;i+=q){let v=(i*.618+t)%1,l=i*2.4;orb(C(l)*(50+v*94),-60+S(l)*65-v*72,2+i%5,c,3+i%6,S(v*Math.PI))}
g.restore()
}
}
/* ===== 主程式 ===== */
var SRC=function(){
const DKV='T1218dm',IMGB='../muzha-test/img/dk8/';
const OFF=(()=>{try{return /[?&]dk8=0/.test(location.search)||localStorage.getItem('mz_dk8_off')==='1'}catch(e){return false}})();
const RD={"bushi_dark_dragon":{"poly":[[532,1056],[536,820],[420,796],[228,620],[228,376],[436,216],[812,216],[1012,380],[1012,600],[828,784],[712,820],[712,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"喀啦。別怕，是我的下巴鬆了。五題全對，才輪得到你把它打掉。","prompts":["先來一題暖暖骨頭。","第二題。別聽旁邊那顆骷髏亂猜。","第三題。我可沒把答案刻在肋骨上。","第四題。你盯著我看，我也不會臉紅。","最後一題。等我把下巴扶好。"],"pass":"喀！五題全對。來吧，把你的本事亮出來……別真的開燈！","fail":"答錯了！吼——回上一區，替我找找下巴！"}},"cuiyu_grass_dragon":{"poly":[[544,1056],[544,900],[392,848],[292,756],[152,636],[104,372],[264,280],[468,220],[772,220],[976,276],[1144,372],[1104,636],[956,756],[844,852],[708,900],[708,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"噓，小芽在睡覺。答對五題，我就請藤蔓給我們騰一塊比試的地方。","prompts":["第一顆種子，埋得淺些。","發芽了。第二題，慢慢讀。","長出兩片葉子啦。接著看第三題。","第四題藏在葉背，你瞧。","花苞快開了，還差這一題。"],"pass":"五朵花都開了。藤蔓，鬆開吧！讓我看看你的身手。","fail":"哎呀，答錯了。吼——風兒，送客人回上一區！"}},"shanyue_earth_dragon":{"poly":[[516,1056],[540,860],[368,772],[292,784],[200,644],[156,596],[180,460],[116,376],[236,268],[436,176],[800,176],[1000,264],[1132,384],[1068,476],[1100,612],[988,700],[952,784],[880,768],[716,864],[748,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"等我……坐穩。上回打個呵欠，山就矮了半截。五題都對，咱們再動手。","prompts":["第一題。不急。","第二題。嗯……這塊岩石還年輕。","第三題。我只瞇了一下，怎麼又下雪了？","第四題。讓我把腳放穩。","第五題。這回我醒著。"],"pass":"五題全對。站穩了……我要起身了。","fail":"答錯了。吼——回上一區，慢慢想。"}},"shenhai_water_dragon":{"poly":[[548,1056],[544,888],[412,812],[304,736],[176,684],[116,576],[92,428],[212,320],[388,220],[508,200],[740,200],[864,220],[1040,320],[1152,428],[1132,576],[1072,684],[944,736],[836,812],[704,888],[700,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"我聽見你的心跳了。深呼吸。五題全對，冰封才會解除。","prompts":["第一題，聽潮。","第二題。別跟著氣泡跑。","第三題。水面靜下來了。","第四題。你的心跳快了。","最後一題。冰層只剩一線。"],"pass":"五題全對。冰裂了。游快些。","fail":"答錯。吼——退潮，送回上一區！"}},"shensheng_light_dragon":{"poly":[[512,1056],[524,868],[484,820],[340,760],[220,624],[188,476],[232,344],[376,240],[544,184],[708,184],[888,256],[1008,344],[1060,480],[1000,632],[908,756],[764,816],[724,864],[744,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"應試者，請上前。此庭有五問，須全數答對，方可向我挑戰。","prompts":["第一問，請審題。","第二問，請自行判斷。","第三問，不必畏懼我的目光。","第四問，請看清每個選項。","第五問。你的答案將解除最後一道封印。"],"pass":"五問皆正確。以天界之名，准予挑戰！","fail":"此答有誤。吼——退回上一區！"}},"taifeng_wind_dragon":{"poly":[[536,1056],[540,848],[396,772],[260,724],[156,604],[120,436],[168,336],[344,240],[532,212],[716,212],[912,244],[1096,344],[1124,468],[1068,612],[952,740],[708,848],[716,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"追上來啦？來場五題全對的資格賽！放心，這回我不跟你搶答。","prompts":["第一題，起跑！","第二題，過彎囉！","第三題！我差點把答案喊出來！","第四題！雷聲是我在鼓掌！","最後衝刺！別漏看一個字！"],"pass":"五連中！換我追你了，看招！","fail":"答錯啦！吼——逆風一吹，回上一區！"}},"vesuvius_fire_dragon":{"poly":[[508,1056],[544,920],[464,868],[384,788],[296,804],[212,740],[132,632],[140,344],[260,248],[448,176],[636,200],[860,176],[1040,296],[1104,388],[1108,624],[1028,756],[928,804],[860,784],[716,912],[756,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"誰敲我的火山口？膽子不小！連答對五題，我炎之翼就陪你打一場！","prompts":["第一題！熱身！","第二題！別被火星燙著！","第三題！好，總算有點熱了！","第四題！我可沒在替你加油！","最後一題！拿出你的膽量！"],"pass":"五題全對！痛快！這回我可不收著火了！","fail":"答錯了！吼——回上一區冷靜一下！"}},"xingchen_omni_dragon":{"poly":[[572,1056],[564,904],[444,824],[332,788],[248,668],[172,696],[140,512],[96,396],[268,260],[524,200],[716,200],[988,260],[1148,392],[1108,588],[1076,696],[1004,672],[924,780],[828,824],[684,904],[684,1056]],"entry":[624,776],"exit":[624,1032],"boss":[624,476],"reinforcements":[[400,524],[848,524]],"dlg":{"intro":"在另一條時間線，你已經向我挑戰了。這一條呢？先讓五個答案都正確吧。","prompts":["第一題，點亮第一顆星。","第二題。別偷問明天的你。","第三題。看，星星連成線了。","第四題。另一個你也在思考。","第五題。再往後，連我也沒看過。"],"pass":"五星連成了你的星座。來吧，讓我看看未知的結局！","fail":"星軌偏了！吼——回到上一區的此刻！"}},"vault":{"poly":[[552,1056],[548,860],[472,804],[316,736],[176,648],[136,520],[188,348],[384,220],[620,184],[872,220],[1060,348],[1112,520],[1072,648],[928,736],[780,812],[696,860],[700,1056]],"entry":[624,776],"exit":[624,1032],"mimics":[[400,448],[836,440],[632,604]],"chests":[[624,368],[344,644],[892,644]]}};
const KINGS={
 cuiyu_grass_dragon:{n:'翠綠森龍王',c:'#8aff62',el:'grass',sig:'shield',title:'古森結界',world:'木柵',region:'bamboo',tre:'dragon_whisker_grass',deb:'poison'},
 shensheng_light_dragon:{n:'神聖光龍王',c:'#ffec87',el:'light',sig:'cast',title:'日輪神罰',world:'沙漠',region:'desert',tre:'dragon_feather_light',deb:'blind'},
 taifeng_wind_dragon:{n:'風暴雷龍王',c:'#888eff',el:'thunder',sig:'flight',title:'風眼天墜',world:'叢林',region:'jungle',tre:'dragon_wing_thunder',deb:'para'},
 bushi_dark_dragon:{n:'邪骨暗龍王',c:'#cc79ff',el:'dark',sig:'grab',title:'冥骨擒摔',world:'洞穴',region:'cave',tre:'dragon_bone_dark',deb:'blind'},
 vesuvius_fire_dragon:{n:'火山炎龍王',c:'#ff6826',el:'fire',sig:'dash',title:'熔脈突襲',world:'火山',region:'volcano',tre:'dragon_fang_fire',deb:'burn'},
 shenhai_water_dragon:{n:'深淵海龍王',c:'#45edff',el:'water',sig:'homing',title:'深海逐流',world:'海底',region:'ocean',tre:'dragon_claw_sea',deb:'wet'},
 shanyue_earth_dragon:{n:'山岳地龍王',c:'#ffc16c',el:'earth',sig:'stomp',title:'裂嶺震波',world:'冰山',region:'glacier',tre:'dragon_scale_earth',deb:'slow'},
 xingchen_omni_dragon:{n:'星辰幻龍王',c:'#fa8dde',el:null,sig:'portal',title:'星界隧道',world:'古堡',region:'castle',tre:'dragon_horn_omni',deb:'confuse'}};
const KIDS=Object.keys(KINGS);
const TREE2K={bamboo:'cuiyu_grass_dragon',banyan:'cuiyu_grass_dragon',desert:'shensheng_light_dragon',jungle:'taifeng_wind_dragon',cave:'bushi_dark_dragon',volcano:'vesuvius_fire_dragon',ocean:'shenhai_water_dragon',glacier:'shanyue_earth_dragon',castle:'xingchen_omni_dragon'};
const REINF={
 bamboo:['保護森龍大人！別踩到我的芽！','誰敢修剪陛下？先過我這片葉！'],desert:['光龍大人，我帶了遮陽傘！','護駕！墨鏡先借我一下！'],
 jungle:['風龍大人等我！我被吹回去了！','全隊抓緊！這次一定站得穩！'],cave:['骨龍大人，您的骨頭一根都不能少！','護駕！誰拿走我的膝蓋了？'],
 volcano:['保護炎龍大人！鞋底又融了！','陛下息怒！我只帶了一桶水！'],ocean:['海龍大人，我來救您了！咕嚕！','列隊護駕！別又游成一圈！'],
 glacier:['地龍大人，我滑過來救您啦！','保護陛下！先教我怎麼煞車！'],castle:['幻龍大人，我從明天趕來了！','護駕！這次沒走錯傳送門吧？']};
const ROWS={idle:0,move:1,roar:2,breath:3,claw:4,tail:5,flight:6,dash:7,cast:8,homing:9,shield:10,stomp:11,grab:12,portal:13,hit:14,death:15};
const FXA={roar:'roar',breath:'breath',claw:'claw',tail:'tail',homing:'homing',grab:'grab',flight:'flight',ripple:'stomp',stomp:'stomp',dash:'dash',cast:'cast',shield:'shield',portal:'portal'};
const BODY=187,DH=133,PWR=1.6*1.1;   /* ★ 12-23 老師「BOSS 最大是劍士的 4 倍高」：龍王畫面身高 170→133(劍士實測 34.2 的 3.9 倍，站立最高的一格剛好 4 倍) */   /* 10 星 BOSS 強度(台灣王星級公式 1+(10-5)×0.12＝1.6)再 +10%，只乘這一次 */
/* 七個部位：idle 姿勢的位置(動作表像素，腳底為 0,0，朝左)；左右以龍自己的身體為準 */
const PARTS=[{k:'head',n:'頭',x:-55,y:-133,seal:'homing',sn:'連續追蹤彈'},{k:'larm',n:'左腕',x:-6,y:-67,seal:'claw',sn:'爪擊'},{k:'rarm',n:'右腕',x:-80,y:-68,seal:'grab',sn:'抓人'},
 {k:'tail',n:'尾巴',x:78,y:-43,seal:'tail',sn:'甩尾'},{k:'wing',n:'翅膀',x:51,y:-136,seal:'flight',sn:'飛天'},{k:'lleg',n:'左腳',x:27,y:-18,seal:'ripple',sn:'地震漣漪'},{k:'rleg',n:'右腳',x:-39,y:-15,seal:'dash',sn:'衝刺'}];
const POSE={claw:{larm:[-28,4],rarm:[-26,4],head:[-8,6]},grab:{rarm:[-34,-6],larm:[-14,0]},tail:{tail:[34,6]},dash:{head:[-22,22],larm:[-16,12],rarm:[-16,12],wing:[-6,14]},breath:{head:[-14,8]},roar:{head:[-6,-6]},cast:{larm:[6,-30],rarm:[-6,-30]},stomp:{lleg:[0,-6],rleg:[0,-6]},flight:{wing:[0,-24],head:[0,-14]}};
const CDS={roar:17,breath:7,claw:2.6,tail:5,homing:11,grab:18,flight:34,ripple:10,dash:10};
const IM={};function dimg(n){let im=IM[n];if(!im){im=IM[n]=new Image();im.decoding='async';im.src=IMGB+n+'.webp?v='+DKV}return im.complete&&im.naturalWidth?im:null}

/* ---- 資料：MD／動作表／圖鑑情報 ---- */
for(const id of KIDS){const K=KINGS[id],D=RD[id].dlg;
 MD[id]={n:K.n,cls:'m',race:'龍族',hp:560,atk:13,sp:21,spd:15,mv:78,h:DH,boss:1,dk8:1,el:K.el||undefined,art:IMGB+'icon_'+id+'.webp?v='+DKV,
  hint:K.world+'的隱藏首領。',sk:[{n:'爪擊',c:2.6,u:'dkClaw'},{n:K.title,c:5,u:'dkSig'}]};
 BMOT[id]={cell:224,cols:6,ox:112,oy:202,body:BODY};MSP_NAT[id]=-1;BOSS_IN[id]=[D.pass];
 const sigTx={shield:'「古森結界」：張開強力護盾並慢慢回血，打破護盾牠會倒地。',cast:'「日輪神罰」：固定 5 秒詠唱，之後全場一定命中重傷，先把血補好、開護盾。',flight:'「風眼天墜」：飛上天後連續三次從天而降，紅圈出現就離開。',grab:'「冥骨擒摔」：抓住一人 10 秒後狠狠摔出去，隊友集中打牠 20 下就能救人。',dash:'「熔脈突襲」：連續三次直線衝撞到場邊，還會燒傷。',homing:'「深海逐流」：10 顆追蹤水彈，翻滾閃開。',stomp:'「裂嶺震波」：一圈接一圈的大震波，跳起來躲。',portal:'「星界隧道」：打開會吸人的異空間，被吸進去 20 秒不能行動。'}[K.sig];
 BOSS_GUIDE[id]={mech:['⚡ 能量 10 格集滿或血剩一半，放出招牌技'+sigTx,'🦴 頭、左右腕、尾巴、翅膀、左右腳 7 個部位都能破壞：破壞後那個部位的招式被封印，龍王之寶掉落率也會提高。','📣 血剩 75% 會叫來護駕的小怪和菁英。','🛫 飛天會消失 10 秒，2 秒紅圈後重重落下；衝刺會直線撞到場邊；抓人 10 秒後摔出去。'],
  tip:['站在龍的不同方向打，可以打到不同部位(站上方打頭和翅膀、站下方打腳)。','地震漣漪的波紋貼著地面，跳起來就能躲。','隊友被抓住時，大家一起打龍(20 下)就能救人。']};
}
window.__dk8In=()=>{try{return !!(S0&&S0.dk&&inVault(S0.y))}catch(e){return false}};

/* ---- 房間幾何(地圖最下面那一列空白區，龍王房第 0 欄、寶物庫第 1 欄) ---- */
function rmCol(kind){return kind==='vault'?Math.min(1,RW-1):0}
function rms(){return S0&&S0.dk&&S0.dk.rm||[]}
function rmAt(x,y){if(y<MH*T||y>=WH*T)return null;const c=Math.floor(x/T/CW);for(const R of rms())if(R.col===c)return R;return null}
function rmBy(kind){return rms().find(R=>R.kind===kind)||null}
function W2(R,p){return {x:R.col*CW*T+p[0]/2,y:MH*T+p[1]/2}}
function polyIn(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function rmWalk(R,x,y){const lx=(x-R.col*CW*T)*2,ly=(y-MH*T)*2;return polyIn(RD[R.id].poly,lx,ly)}
function rmBlk(x,y,offs){const R=rmAt(x,y-4);if(!R)return null;return offs.some(([a,b])=>!rmWalk(R,x+a,y+b))}
function carve(R){const P=RD[R.id].poly;for(let ty=0;ty<CH;ty++)for(let tx=0;tx<CW;tx++){const gx=R.col*CW+tx,gy=RH*CH+ty,i=gy*WW+gx;if(i<0||i>=L.t.length)continue;L.t[i]=polyIn(P,(tx+.5)*T*2,(ty+.5)*T*2)?G:W;L.e[i]=0}}
function rmRect(R){const P=RD[R.id].poly;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y] of P){if(y>900)continue;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}const o=W2(R,[x0+70,y0+60]),q=W2(R,[x1-70,y1-50]);return {x0:o.x,y0:o.y,x1:q.x,y1:q.y}}
function dirName(x,y){const a=Math.atan2(-(y-S0.y),x-S0.x),N=['東','東北','北','西北','西','西南','南','東南'];return N[((Math.round(a/(Math.PI/4))%8)+8)%8]+'方'}

/* ---- 小工具 ---- */
function eachHero(fn){S0.team.forEach((t,i)=>{if(!t.alive||t.port||(!t.ps&&i!==S0.ai))return;withActor(i,()=>fn(t,i))})}
function heroPos(i){const t=S0.team[i];if(!t||!t.alive||t.port)return null;if(i===S0.ai)return {x:S0.x,y:S0.y};return t.ps?{x:t.ps.x,y:t.ps.y}:null}
function aliveIdx(){const a=[];S0.team.forEach((t,i)=>{if(heroPos(i)&&!t.dkGrab)a.push(i)});return a}
function nearIdx(x,y){let b=-1,bd=1e9;aliveIdx().forEach(i=>{const p=heroPos(i),d=dist(x,y,p.x,p.y);if(d<bd){bd=d;b=i}});return b}
function randIdx(){const a=aliveIdx();return a.length?a[Math.floor(Math.random()*a.length)]:-1}
function pushHero(dx,dy){const n=Math.ceil(Math.hypot(dx,dy)/8)||1;for(let k=0;k<n;k++){const sx=dx/n,sy=dy/n;if(!blockedP(S0.x+sx,S0.y,0))S0.x+=sx;if(!blockedP(S0.x,S0.y+sy,0))S0.y+=sy}}
function setPos(x,y){S0.x=x;S0.y=y;S0.gh=hAt(x,y-4);S0.air=0;S0.z=0;S0.roll=0;S0.lastSafe={x,y,gh:S0.gh}}
function teleTeam(p){landHero(p);S0.trail=[];S0.team.forEach((t,i)=>{if(i===S0.ai||!t.ps)return;const a=i*1.9;Object.assign(t.ps,{x:p.x+Math.cos(a)*26,y:p.y+Math.sin(a)*12,gh:S0.gh,air:0,z:0,roll:0,chant:null,chg:null,guard:0,lastSafe:{x:p.x,y:p.y,gh:S0.gh}})});S0.team.forEach((t,i)=>mvNet(i));try{cam.x=S0.x-VW/SC/2;cam.y=S0.y-VH/SC/2}catch(e){}S0.iv=Math.max(S0.iv||0,1)}
/* ★ 12-27 連線：真人隊友的位置由他自己那台決定，隊長這台把他移動(傳送、甩飛、抓住)以後要通知他那台一起移 */
const isG=()=>!!(S0&&S0.mp===2);
function mvNet(i){const t=S0.team[i];if(S0.mp!==1||!t||!t.net||t.inTea||t.away)return;const p=i===S0.ai?S0:t.ps;if(!p)return;const Q=S0.dkMv||(S0.dkMv=[]);Q.push([t.seat||i+1,S0.dkMvN=(S0.dkMvN|0)+1,Math.round(p.x),Math.round(p.y),performance.now()]);if(Q.length>12)Q.shift()}
function mpNotReady(){if(S0.mp!==1)return '';try{return (window.__mzMP.bossReady()||[]).join('、')}catch(e){return ''}}
function lostHide(e){/* 消失時不能被選中 */e.hidden=1;e.dkHide=1;e.st.invinc={t:99}}
function lostShow(e){e.hidden=0;e.dkHide=0;delete e.st.invinc}
function sayD(e,s,d){try{bSay(e,s,d||2.2)}catch(_){}}
function roarSnd(v){advSfx('sfx-wb-boss-skill',v||.8)}

/* ---- 訊息排隊(兩件事同時發生不重疊、不擋操作) ---- */
const MQ=[];let mqT=0;
function msgQ(a,b,f){MQ.push({a,b,f})}
function msgTick(){if(!MQ.length||performance.now()<mqT)return;{const md=$('modal');if(md&&md.style.display==='flex')return}const m=MQ.shift();mqT=performance.now()+3800;try{m.f&&m.f()}catch(e){}
 let el=document.getElementById('dk8Msg');if(!el){el=document.createElement('div');el.id='dk8Msg';el.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:40;pointer-events:none;background:rgba(20,10,30,.86);color:#fff;border:2px solid #ffcf6b;border-radius:14px;padding:12px 22px;font:700 20px/1.5 system-ui,sans-serif;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.5);transition:opacity .4s;max-width:80vw';document.body.appendChild(el)}
 el.innerHTML='<div style="font-size:15px;color:#ffcf6b">'+esc(m.a)+'</div>'+esc(m.b);el.style.opacity=1;clearTimeout(msgTick.t);msgTick.t=setTimeout(()=>{el.style.opacity=0},3400)}

/* ---- 開局：掛上隱藏房 ---- */
function onNewRun(){if(OFF||!S0||S0.tut||TUTL||S0.mp||drillKey)return;const pend=window.__dk8Pend;window.__dk8Pend=null;
 const k=pend&&KINGS[pend.k]?pend.k:TREE2K[S0.tree||TREE]||'cuiyu_grass_dragon';
 S0.dk={k,st:0,rm:[{kind:'dragon',id:k,col:rmCol('dragon')}],test:pend?1:0,go:pend?1:0,ret:null,br:0,tries:0};
 if((S0.tree||TREE)==='desert'&&!pend&&RW>1){S0.dk.rm.push({kind:'vault',id:'vault',col:rmCol('vault')});S0.dkv={st:0};desertMimic()}
 if((S0.tree||TREE)==='jungle'&&!pend&&RW>1){S0.dk.rm.push({kind:'vault',id:'temple',col:rmCol('vault')});S0.dkv={st:0,tm:1,rd:0,miss:0,ph:'idle'}}   /* ★ 12-26 第三關：四象神殿 */
 if((S0.tree||TREE)==='cave'&&!pend&&RW>1){S0.dk.rm.push({kind:'vault',id:'lantern',col:rmCol('vault')});S0.dkv={st:0,tm:2,rd:0,miss:0,ph:'idle',on:31,left:0}}   /* ★ 12-27 第四關：燈籠洞窟 */
 if((S0.tree||TREE)==='volcano'&&!pend&&RW>1){S0.dk.rm.push({kind:'vault',id:'drum',col:rmCol('vault')});S0.dkv={st:0,tm:3,rd:0,miss:0,ph:'idle',on:0,left:0}}   /* ★ 12-27 第五關：火山太鼓神社 */
  if((S0.tree||TREE)==='ocean'&&!pend&&RW>1){S0.dk.rm.push({kind:'vault',id:'pearl',col:rmCol('vault')});S0.dkv={st:0,tm:4,rd:0,miss:0,ph:'idle',on:228,left:0,i:-1}}   /* ★ 12-29 第六關：珍珠蚌殼宮 */
 for(const R of S0.dk.rm)carve(R);
 if(pend){try{toast('🧪 測試龍王戰：'+KINGS[k].n+'（Lv＝隊伍平均＋10；測試不發任何正式獎勵）',3600)}catch(e){}}}
function desertMimic(){const cs=L.objs.filter(o=>o.k==='chest'&&!o.top&&!o.bossC);if(cs.some(o=>o.mimic))return;
 const c=cs.find(o=>o.rar<2)||cs[0];if(c){c.mimic=1;return}
 const ms=L.rooms.filter(m=>m.kind!=='start'&&m.kind!=='boss'&&m.kind!=='void');for(const m of ms){const p=vaultSpots(m)[0];if(p){L.objs.push({k:'chest',rar:0,x:p.x,y:p.y,lock:0,mimic:1});return}}}

/* ---- 觸發條件 ---- */
function mobN(){let n=0;for(const e of S0.ens)if(e.hp>0&&!e.hidden&&!e.boss&&!e.dkAdd&&!e.dkV&&!e.vault&&e.ty!=='mimic'&&e.ty!=='sapling'&&!e.flowerAdd&&!inVault(e.y))n++;return n}
function liveMobs(){return mobN()>0}
/* ★ 12-27 BOSS 房的三個寶箱不算(開完就過關結束了，算進去龍王永遠來不及出現) */
function chestN(){let n=0;for(const o of L.objs)if(o.k==='chest'&&!o.gone&&!o.open&&!o.dkV&&!o.vault&&!o.bossC&&!inVault(o.y))n++;return n}
function chestsLeft(){return chestN()>0}
/* ★ 12-27 委託：完成(2)、失敗(3)都算處理完；小怪已經清光，捕捉／安撫／拍照不可能再做；東西都打破了、地上也沒有碎片，鑑定不可能再做 ⇒ 都不擋龍王。已經做完還沒回報的要回報 */
function wqLeft(q,qi,noMob){if(q.st===2||q.st===3)return false;if(q.p>=q.need&&q.st===1)return true;
 if(noMob&&(q.q==='cap'||q.q==='calm'||q.q==='photo'))return false;
 if(q.q==='idn'&&!(L.brk||[]).some(b=>!b.gone)&&!L.objs.some(o=>o.k==='wqa'&&!o.gone))return false;return true}
function wqN(noMob){const w=S0.wq;return w&&w.list?w.list.filter((q,i)=>wqLeft(q,i,noMob===undefined?!liveMobs():noMob)).length:0}
function wqDone(){return wqN()===0}
/* 委託清單最下面的一行提示、走到 BOSS 房門口的提醒(條件原本完全沒寫出來，學生不知道怎麼讓龍王出現) */
let hintT=0,hintV=[0,0,0];
function hintNums(){if(isG())return S0.dkH||[0,0,0];if(time>=hintT||time<hintT-2){hintT=time+1;const m=mobN();hintV=[m,chestN(),wqN(!m)]}return hintV}
window.__dk8Hint=short=>{try{const D=S0&&S0.dk;if(!D||D.test||OFF||S0.tut)return '';const c='<div class="r">';
 if(D.st===0){const h=hintNums();return c+(short?'🐉 <em>怪'+h[0]+' 箱'+h[1]+' 託'+h[2]+'</em></div>':'<b>🐉 龍王的氣息</b><em>小怪 '+h[0]+'・寶箱 '+h[1]+'・委託 '+h[2]+'</em></div>')}
 if(D.st===1&&!D.in)return c+(short?'🐉 <em class="rp">'+dirName(D.gx,D.gy)+'</em></div>':'<b>🐉 龍王的巢穴打開了</b><em class="rp">在'+dirName(D.gx,D.gy)+'</em></div>');
 return ''}catch(e){return ''}};
function gateSpot(){const used=L.objs.filter(o=>o.k==='dk8g'||o.k==='dk8v').map(o=>roomOf(o.x,o.y-4));const rs=L.rooms.filter(m=>m.kind!=='void'&&m.kind!=='boss'&&m.kind!=='start'&&!used.includes(m)).sort((a,b)=>dist(S0.x,S0.y,(b.rx+.5)*CW*T,(b.ry+.5)*CH*T)-dist(S0.x,S0.y,(a.rx+.5)*CW*T,(a.ry+.5)*CH*T));
 for(const m of rs){const ps=vaultSpots(m);if(ps.length)return ps[Math.min(ps.length-1,1)]}return {x:S0.x+60,y:S0.y}}
let chkT=0;
function trigTick(){if(time<chkT&&time>=chkT-2)return;chkT=time+1;const D=S0.dk;if(!D||D.test||S0.bt||inVault(S0.y))return;
 const clear=!liveMobs()&&!chestsLeft();
 if(D.st===0&&clear&&wqDone()){D.st=1;const p=gateSpot();const o={k:'dk8g',x:p.x,y:p.y};L.objs.push(o);D.gx=p.x;D.gy=p.y;try{bmOf(D.k);dimg('sc_'+D.k);dimg('icon_'+D.k)}catch(e){}
  gateMsg('g',p.x,p.y);try{netMsg(['dk','g',Math.round(p.x),Math.round(p.y)])}catch(e){}}
 const V=S0.dkv;if(V&&V.st===0&&!chestsLeft()&&(V.tm||S0.F&&S0.F.mimic>=1)){V.st=1;const p=gateSpot();L.objs.push({k:'dk8v',x:p.x,y:p.y});V.gx=p.x;V.gy=p.y;if(V.tm===4){dimg('pearl_gate');dimg('sc_pearl');dimg('sc_pearl_fg');dimg('clam');dimg('clam_glow');dimg('clam_pop')}else if(V.tm===3){dimg('drum_gate');dimg('sc_drum');dimg('sc_drum_fg');dimg('drum_ring');dimg('drum_hit');for(let i=1;i<5;i++)dimg('drum_'+i)}else if(V.tm===2){dimg('lantern_gate');dimg('sc_lantern');dimg('sc_lantern_fg');for(let i=1;i<6;i++)dimg('lamp_'+i)}else if(V.tm){dimg('temple_gate');dimg('sc_temple');dimg('sc_temple_fg');TOT.forEach(t=>dimg('totem_'+t.id))}else{dimg('vault_gate');dimg('sc_vault')}
  gateMsg('v'+(V.tm|0),p.x,p.y);try{netMsg(['dk','v'+(V.tm|0),Math.round(p.x),Math.round(p.y)])}catch(e){}}}
function gateMsg(k,x,y){const dn=dirName(x,y);if(k==='g')return msgQ('⚠ 大地震動','從〔'+dn+'〕傳來驚人的魔物咆嘯聲……',()=>{shake=Math.max(shake,16);hitStop=Math.max(hitStop,.2);advSfx('sfx-earthquake',.9);roarSnd(.9)});
 const m={v0:['⚙ 機關轉動','〔'+dn+'〕似乎有了變化……'],v1:['🐆 圖騰甦醒','〔'+dn+'〕傳來四種動物的叫聲，藤蔓後面好像有一座神殿……'],v2:['🏮 燈火搖曳','〔'+dn+'〕透出微弱的燈光，鐘乳石後面好像有一間掛滿燈籠的洞窟……'],v3:['🥁 鼓聲隆隆','〔'+dn+'〕傳來咚咚的太鼓聲，紅色鳥居後面好像有一座神社……'],v4:['🦪 珍珠微光','〔'+dn+'〕透出珍珠般的白光，珊瑚礁後面好像有一座蚌殼宮殿……']}[k];if(m)msgQ(m[0],m[1],()=>{shake=Math.max(shake,12);advSfx('sfx-earthquake',.8);advSfx('sfx-wb-burst-grass',.8,300)})}

/* ---- 進房／離房 ---- */
function enterDragon(o){const D=S0.dk;if(S0.bt)return toast('戰鬥中不能進去');if(D.st!==1)return;{const w=mpNotReady();if(w&&!D.goF)return toast('⏳ 還不能進去：'+w+' 還沒準備好',2600)}
 D.ret={x:S0.x,y:S0.y};const R=rmBy('dragon');teleTeam(W2(R,RD[D.k].entry));D.in=1;
 if(!L.objs.some(q=>q.k==='dk8x'&&q.rm==='dragon')){const p=W2(R,RD[D.k].exit);L.objs.push({k:'dk8x',rm:'dragon',x:p.x,y:p.y-10})}
 D.qk=0;D.qOn=0;D.qT=0;D.qp=0;setTimeout(()=>{if(S0&&S0.dk===D&&D.in&&D.st===1&&!S0.bt&&$('modal').style.display!=='flex')quiz5()},350)}
function backTo(ret,kind){if(!ret){const g=L.objs.find(o=>o.k===(kind==='vault'?'dk8v':'dk8g')),r=L.start||L.rooms[0];ret=g?{x:g.x,y:g.y+40}:{x:(r.rx+.5)*CW*T,y:(r.ry+.5)*CH*T}}let p=null;try{p=safeLand(ret.x,ret.y,{x:ret.x,y:ret.y+50})}catch(e){}teleTeam(p||ret)}
function leaveRoom(kind){if(S0.bt)return toast('戰鬥中不能離開');releaseAll();if(kind==='vault'){backTo(S0.dkv.ret,'vault');S0.dkv.in=0;return}const D=S0.dk;D.in=0;if(D.test){testExit();return}backTo(D.ret,'dragon')}
function testExit(){try{releaseAll()}catch(e){}try{$('boss').style.display='none'}catch(e){}try{closeModal()}catch(e){}
 /* ★ T1218ej 老師 12-23「連線的隊友看不到測試龍王戰結束的視窗」：連線時改走連線的結束流程，每台都跳結束視窗，再一起回連線茶館(原本只有隊長看到、按了還會掉回單人) */
 if(S0.mp){try{toast('🧪 測試龍王戰結束（測試入口不發正式獎勵）',4000);if(S0.mp===1)netMsg(['o','🧪 測試龍王戰結束（測試入口不發正式獎勵）',4000])}catch(e){}mzEndRun('end');return}
 showModal('<h2>🧪 測試龍王戰結束</h2><p class="cheer">這是測試入口，不會發放任何正式獎勵。</p><div class="row"><button class="mb pri" id="dk8Back">回到種子選單</button></div>',false);
 $('dk8Back').onclick=()=>{closeModal();try{mzxClean()}catch(e){}try{mzClearSave()}catch(e){}S0=null;try{whSettle()}catch(e){}TEA_NEXT=0;grovePage=3;title()}}
function enterVault(){const V=S0.dkv;if(!V||V.st<1)return;if(S0.bt)return toast('戰鬥中不能進去');if(V.st>=3&&!L.objs.some(o=>o.dkV&&o.k==='chest'&&!o.gone&&(rmAt(o.x,o.y)||{}).kind==='vault'))return toast(V.tm===4?'蚌殼都闔起來睡著了':V.tm===3?'太鼓神社已經安靜下來了':V.tm===2?'燈籠洞窟的燈已經熄了':V.tm?'四象神殿已經沉睡了':'寶物庫已經空了');{const w=mpNotReady();if(w)return toast('⏳ 還不能進去：'+w+' 還沒準備好',2600)}
 V.ret={x:S0.x,y:S0.y};const R=rmBy('vault'),rd=RD[R.id];teleTeam(W2(R,rd.entry));V.in=1;
 if(!L.objs.some(q=>q.k==='dk8x'&&q.rm==='vault')){const p=W2(R,rd.exit);L.objs.push({k:'dk8x',rm:'vault',x:p.x,y:p.y-10})}
 if(V.tm===4){if(V.st===1){V.st=2;pclSetup(R)}else if(V.st===2)toast('到中央的石頭，就能再開始一次找珍珠',2400);return}
 if(V.tm===3){if(V.st===1){V.st=2;drmSetup(R)}else if(V.st===2)toast('到中央的石頭，就能再開始一次太鼓挑戰',2400);return}
 if(V.tm===2){if(V.st===1){V.st=2;lmpSetup(R)}else if(V.st===2)toast('摸一摸中央的石頭，就能點亮新的一組燈籠',2400);return}
 if(V.tm){if(V.st===1){V.st=2;tmpSetup(R)}else if(V.st===2)toast('踩上中央的太陽石板，就能再聽一次圖騰的順序',2400);return}
 if(V.st===1){V.st=2;V.end=time+60;const rc=rmRect(R);
  rd.chests.forEach(c=>{const p=W2(R,c);L.objs.push({k:'chest',rar:3,x:p.x,y:p.y,lock:0,dkV:1})});
  rd.mimics.forEach(c=>{const p=W2(R,c),e=mkMimic(p.x,p.y,'');e.dkV=1;e.dkR=rc;e.room=-9});
  sfx('portal');banner('沙漠寶物庫','3 隻寶箱怪會一直逃！60 秒後還沒打倒的會逃走，彩虹寶箱會留著。')}
 else if(V.end>time)toast('寶箱怪還剩 '+Math.ceil(V.end-time)+' 秒就要逃走了！',2000)}
/* ★ 12-26 第三關熱帶叢林「四象神殿」：美洲豹、金剛鸚鵡、凱門鱷、大蛇四座圖騰照順序發光發聲，學生照順序敲響。
   共三回合(3、4、5 個)，每過一回合出現一個彩虹寶箱(總數和沙漠寶物庫一樣 3 個)。順序錯了會驚動守衛，打完可以重來；第二次錯神殿就沉睡，已經出現的寶箱留著。 */
const TOT=[{id:'jaguar',n:'美洲豹',c:'#ffc94a',f:262,p:[624,336]},{id:'macaw',n:'金剛鸚鵡',c:'#ff5c4d',f:523,p:[868,500]},{id:'caiman',n:'凱門鱷',c:'#3fe0d0',f:196,p:[624,692]},{id:'snake',n:'大蛇',c:'#c884ff',f:392,p:[380,500]}],
 TMC=[[250,440],[998,440],[800,704]],TML=[3,4,5];
RD.temple=Object.assign({},RD.vault,{mimics:[],chests:TMC});
function tmpSetup(R){TOT.forEach((t,i)=>{const p=W2(R,t.p);L.objs.push({k:'dk8t',ti:i,x:p.x,y:p.y})});const p=W2(R,[624,500]);L.objs.push({k:'dk8s',x:p.x,y:p.y});
 sfx('portal');banner('四象神殿','記住圖騰發光的順序，再照順序敲響它們！到中央的太陽石板開始。')}
function tmpLit(i,d){const V=S0.dkv,t=TOT[i];V.lit=i;V.litT=d||.55;chvTone(t.f,.5,.2,'triangle');chvTone(t.f*2,.35,.07,'sine',.03);const o=L.objs.find(q=>q.k==='dk8t'&&q.ti===i);if(o)fx({k:'ring',x:o.x,y:o.y-30,r:52,c:t.c})}
function tmpShow(nw){const V=S0.dkv,n=TML[V.rd];if(nw||!V.seq||V.seq.length!==n){V.seq=[];for(let i=0;i<n;i++){let k;do{k=Math.floor(Math.random()*4)}while(i>1&&k===V.seq[i-1]&&k===V.seq[i-2]);V.seq.push(k)}}V.ph='show';V.i=0;V.w=1.2;V.lit=-1;sfx('portal')}
function tmpStart(){const V=S0.dkv;if(!V||V.st!==2)return;if(V.tm===2)return lmpStart();if(V.tm===3)return drmStart();if(V.tm===4)return pclStart();if(S0.bt)return toast('先打退守衛！');if(V.ph==='show')return toast('仔細看圖騰發光的順序');tmpShow(V.ph==='idle')}
function tmpHit(o){const V=S0.dkv;if(!V||V.st!==2)return toast('圖騰已經沉睡了');if(S0.bt)return toast('先打退守衛！');if(V.ph==='show')return toast('等圖騰全部亮完，再照順序敲');if(V.ph!=='in')return toast('先到中央的太陽石板開始');
 tmpLit(o.ti,.4);const ok=V.seq[V.i]===o.ti;if(ok){V.i++;if(V.i>=V.seq.length){V.ph='win';V.w=.7}return}
 V.miss++;V.ph='bad';V.w=.8;advSfx('sfx-quiz-wrong',.7);shake=Math.max(shake,8);toast('順序錯了！這一個應該是「'+TOT[V.seq[V.i]].n+'」',2600)}
function tmpWave(){const V=S0.dkv,R=rmBy('vault'),pool=(V.tm===4?['rm_puffer','rm_lionfish','rm_jelly']:V.tm===3?['rm_ember','rm_salamander','rm_ventember']:V.tm===2?['rm_cavespider','rm_shadow','rm_golem']:['rm_armyant','rm_poisonfrog','rm_stranglevine']).filter(k=>MD[k]);let mx=0;try{if(!L._lo)mzLoCalc();mx=Math.max(0,...L.rooms.map(m=>m.lo|0))}catch(_){}const v0=S0.vLo;S0.vLo=mx;let a=null;
 try{[[440,400],[808,400],[624,440]].forEach((c,j)=>{const p=W2(R,c),m=spawnEnemy(pool[j%pool.length],p.x,p.y,0,-9);m.dkV=1;m.tmG=1;m.awake=1;m.room=-9;a=a||m;fx({k:'poof',x:p.x,y:p.y-20,c:'#9dff8a'})})}finally{S0.vLo=v0}
 if(a){startBattle(a,1);V.ph='mob'}else V.ph='idle'}
function tmpTick(dt){const V=S0.dkv;if(!V||!V.tm)return;if(V.litT>0){V.litT-=dt;if(V.litT<=0)V.lit=-1}if(V.tm===3&&V.st===2&&V.ph==='in'&&!paused)V.t=(V.t||0)+dt;if(V.tm===4&&V.st>=2){if(V.st===2&&(V.ph==='show'||V.ph==='mix')&&!paused)V.t=(V.t||0)+dt;pclPlace()}if(V.st!==2||isG())return;if(V.tm===4)return pclTick(dt);if(V.tm===3)return drmTick(dt);if(V.tm===2)return lmpTick(dt);
 if(V.ph==='show'){if(S0.bt)return;V.w-=dt;if(V.w<=0){if(V.i<V.seq.length){tmpLit(V.seq[V.i++]);V.w=.8}else{V.ph='in';V.i=0;toast('換你了！照順序敲響圖騰',1600)}}}
 else if(V.ph==='win'){V.w-=dt;if(V.w<=0){const R=rmBy('vault'),p=W2(R,TMC[V.rd]);L.objs.push({k:'chest',rar:3,x:p.x,y:p.y,lock:0,dkV:1});fx({k:'ring',x:p.x,y:p.y-16,r:70,c:'#ffe27a'});advSfx('sfx-quiz-correct',.7);V.rd++;V.ph='idle';V.seq=null;
   if(V.rd>=TML.length){V.st=3;TOT.forEach((t,i)=>chvTone(t.f*2,.9,.09,'triangle',i*.12));banner('圖騰認可了你！','三個彩虹寶箱都出現了')}else toast('✨ 答對了！彩虹寶箱出現。回中央石板開始第 '+(V.rd+1)+' 回合',3200)}}
 else if(V.ph==='bad'){V.w-=dt;if(V.w<=0){if(V.miss>=2){V.st=3;V.ph='idle';toast('四象神殿沉睡了……'+(V.rd?'已經出現的寶箱還在':'下次再來挑戰吧'),3400)}else{toast('神殿守衛被驚動了！打退牠們，可以再試一次',2600);tmpWave()}}}
 else if(V.ph==='mob'&&!S0.bt&&!S0.ens.some(e=>e.tmG&&e.hp>0&&!e.hidden)){V.ph='idle';V.seq=null;toast('守衛退下了。回中央石板再挑戰一次',2800)}
 else if(V.ph==='mob'&&!S0.bt){V.w2=(V.w2||0)+dt;if(V.w2>6){V.w2=0;const a=S0.ens.find(e=>e.tmG&&e.hp>0);if(a&&rmAt(S0.x,S0.y)&&rmAt(S0.x,S0.y).kind==='vault')startBattle(a,1)}}}
/* 示範順序與敲圖騰時鏡頭拉遠，四座圖騰一定同時看得到；結束就回到原本大小 */
let TCAM=0;window.__mzTmpCam=()=>{const V=S0&&S0.dkv,on=!!(V&&V.tm&&V.st===2&&(V.ph==='show'||V.ph==='mix'||V.ph==='in'||V.ph==='win'||V.tm>=2&&V.ph==='bad')&&!S0.bt&&inVault(S0.y)&&(rmAt(S0.x,S0.y)||{}).kind==='vault'),S1=SC0*ZM;if(!on){if(TCAM){TCAM=0;SC=S1}return null}
 const c=W2(rmBy('vault'),[624,470]);TCAM=1;SC=Math.min(S1,VW*.72/350,VH*.72/290);return {x:c.x-VW/SC/2,y:c.y-VH*.47/SC,vw:VW/SC,vh:VH/SC}}
/* ★ 12-27 第四關越南鐘乳洞「燈籠洞窟」：五盞燈籠排成一圈，碰一盞，它自己和左右兩盞都會變(亮的熄掉、熄的亮起)，五盞全亮就過一回合。
   三回合最少要碰 1、2、3 次，限 4、6、8 次；每過一回合出現一個彩虹寶箱(和沙漠、叢林一樣共 3 個)。次數用完會驚動洞裡的守衛，打退可以再試；第二次失敗燈就熄了，已經出現的寶箱留著。
   每盞燈形狀不同，看不清楚顏色也分得出來。重試時會有一圈光提示可以碰哪一盞。 */
const LMP=[{n:'圓燈籠',c:'#ff6a4d',f:262,p:[624,325]},{n:'鑽石燈籠',c:'#ffd24d',f:330,p:[852,446]},{n:'蓮花燈籠',c:'#4de6d8',f:392,p:[765,642]},{n:'長燈籠',c:'#b78bff',f:440,p:[483,642]},{n:'星星燈籠',c:'#ff9ad0',f:523,p:[396,446]}],LMC=[[250,440],[998,440],[290,650]],LML=[4,6,8];
RD.lantern=Object.assign({},RD.vault,{mimics:[],chests:LMC});
const lmpX=i=>(1<<i)|(1<<(i+1)%5)|(1<<(i+4)%5);
function lmpSol(on){for(let n=0;n<=5;n++)for(let m=0;m<32;m++){let c=0,v=on;for(let i=0;i<5;i++)if(m>>i&1){c++;v^=lmpX(i)}if(c===n&&v===31)return m}return 0}
function lmpHint(){const V=S0.dkv;if(!V||V.ph!=='in'||!(V.miss>0))return -1;const m=lmpSol(V.on|0);for(let i=0;i<5;i++)if(m>>i&1)return i;return -1}
function lmpSetup(R){LMP.forEach((t,i)=>{const p=W2(R,t.p);L.objs.push({k:'dk8l',ti:i,x:p.x,y:p.y})});const p=W2(R,[624,428]);L.objs.push({k:'dk8s',x:p.x,y:p.y});const V=S0.dkv;V.on=31;V.left=0;V.ph='idle';
 sfx('portal');banner('燈籠洞窟','碰一盞燈，它和左右兩盞都會變。想辦法讓五盞全部亮起來！到中央的石頭開始。')}
function lmpNew(){const V=S0.dkv,ix=[0,1,2,3,4].sort(()=>Math.random()-.5).slice(0,V.rd+1);V.on=31;ix.forEach(i=>V.on^=lmpX(i));V.left=LML[V.rd];V.ph='in';sfx('portal');toast('🏮 第 '+(V.rd+1)+' 回合：讓五盞燈籠全部亮起來，可以碰 '+V.left+' 次（每盞最多碰一次就夠了）',3200)}
function lmpStart(){const V=S0.dkv;if(S0.bt)return toast('先打退守衛！');if(V.ph==='in')return toast('還可以碰 '+V.left+' 次，讓五盞燈籠全部亮起來');if(V.ph==='idle')lmpNew()}
function lmpHit(o){const V=S0.dkv;if(!V||V.st!==2)return toast('燈籠已經不會再變了');if(S0.bt)return toast('先打退守衛！');if(V.ph!=='in')return toast('先到中央的石頭開始');
 V.on^=lmpX(o.ti);V.left--;V.lit=o.ti;V.litT=.4;chvTone(LMP[o.ti].f,.4,.18,'triangle');fx({k:'ring',x:o.x,y:o.y-30,r:52,c:LMP[o.ti].c});
 if(V.on===31){V.ph='win';V.w=.7}else if(V.left<=0){V.ph='bad';V.w=.9;advSfx('sfx-quiz-wrong',.7);shake=Math.max(shake,8);toast('次數用完了，燈籠一盞一盞熄掉……',2400)}}
function lmpTick(dt){const V=S0.dkv;
 if(V.ph==='win'){V.w-=dt;if(V.w<=0){const p=W2(rmBy('vault'),LMC[V.rd]);L.objs.push({k:'chest',rar:3,x:p.x,y:p.y,lock:0,dkV:1});fx({k:'ring',x:p.x,y:p.y-16,r:70,c:'#ffe27a'});advSfx('sfx-quiz-correct',.7);V.rd++;V.ph='idle';
   if(V.rd>=LML.length){V.st=3;LMP.forEach((t,i)=>chvTone(t.f*2,.9,.09,'triangle',i*.12));banner('燈火通明！','三個彩虹寶箱都出現了')}else toast('✨ 全部亮了！彩虹寶箱出現。回中央的石頭開始第 '+(V.rd+1)+' 回合',3200)}}
 else if(V.ph==='bad'){V.w-=dt;if(V.w<=0){V.miss++;if(V.miss>=2){V.st=3;V.ph='idle';V.on=0;toast('燈籠洞窟暗了下來……'+(V.rd?'已經出現的寶箱還在':'下次再來挑戰吧'),3400)}else{toast('黑暗驚動了洞裡的守衛！打退牠們，可以再試一次',2600);tmpWave()}}}
 else if(V.ph==='mob'&&!S0.bt){if(!S0.ens.some(e=>e.tmG&&e.hp>0&&!e.hidden)){V.ph='idle';V.on=31;toast('守衛退下了。回中央的石頭再挑戰一次，這次會有光圈提示',2800)}else{V.w2=(V.w2||0)+dt;if(V.w2>6){V.w2=0;const a=S0.ens.find(e=>e.tmG&&e.hp>0),q=rmAt(S0.x,S0.y);if(a&&q&&q.kind==='vault')startBattle(a,1)}}}}
function lmpDraw(o){const g=ctx,V=S0.dkv||{},S=window.SC23,t=LMP[o.ti],on=V.st===3?V.on!==0:!!((V.on|0)>>o.ti&1),im=dimg('lamp_'+(o.ti+1)),w=88,fl=on?.62+.12*Math.sin(time*5+o.ti*1.7)+.05*Math.sin(time*13+o.ti):0;
 shadow(o.x,o.y,26);if(on&&S){S.glow(g,o.x,o.y+2,60,26,t.c,fl*.5,true);S.glow(g,o.x,o.y-48,54,54,t.c,fl*.8,true)}
 if(im){const h=im.naturalHeight,W=im.naturalWidth/2;g.drawImage(im,on?W:0,0,W,h,o.x-w/2,o.y+5-w,w,w)}
 if(V.st===2&&lmpHint()===o.ti&&S){const pu=.5+.5*Math.sin(time*4);S.ring(g,o.x,o.y,38+4*pu,17+2*pu,'#fff3b0',.5+.4*pu,true)}
 g.save();g.font='bold 12px '+FNT;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle=on?t.c:'#cfd6e4';txSF(t.n,o.x,o.y+20);g.restore()}
/* ★ 12-27 第五關日本火山「火山太鼓神社」：四座太鼓輪流出現往內縮的金色光圈，光圈剛好貼到鼓面時敲下去就成功；淡淡的小光點預告下一座是哪一座。
   三回合各 4、5、6 下，每回合可以失誤一次；每過一回合出現一個彩虹寶箱(和前面幾關一樣共 3 個)。失誤兩次會驚動守衛，打退可以再試(判定放寬)；第二次失敗神社就安靜下來，已經出現的寶箱留著。
   四座鼓的花紋都不同，看不清楚顏色也分得出來。連線時隊友按鍵送到隊長那台會晚一點，所以隊友的判定往後放寬半秒。 */
const DRM=[{n:'三巴紋太鼓',c:'#ff6a4d',f:98,p:[624,340]},{n:'波浪太鼓',c:'#5ab4ff',f:123,p:[830,530]},{n:'楓葉太鼓',c:'#ffd24d',f:147,p:[624,700]},{n:'狐狸太鼓',c:'#c78bff',f:165,p:[418,530]}],DMC=[[250,440],[998,440],[290,650]],DMN=[4,5,6],DMT=[3,2.6,2.25];
RD.drum=Object.assign({},RD.vault,{mimics:[],chests:DMC});
const drmWin=()=>S0.dkv.miss>0?.42:.3,drmCur=V=>(V.on|0)&7,drmNx=V=>((V.on|0)>>3)-1;
function drmDon(i,v){const t=DRM[i];chvTone(t.f,.5,v,'sine');chvTone(t.f*1.5,.16,v*.45,'triangle');chvTone(t.f*3.1,.05,v*.25,'square')}
function drmSetup(R){DRM.forEach((t,i)=>{const p=W2(R,t.p);L.objs.push({k:'dk8d',ti:i,x:p.x,y:p.y})});const p=W2(R,[624,478]);L.objs.push({k:'dk8s',x:p.x,y:p.y});
 sfx('portal');banner('火山太鼓神社','跑到發光的太鼓旁邊，光圈縮到鼓面時敲下去！到中央的石頭開始。')}
function drmBeat(){const V=S0.dkv;V.t=0;V.d=DMT[V.rd]+(V.miss?.5:0);V.on=V.q[V.i]|((V.i+1<V.q.length?V.q[V.i+1]+1:0)<<3);V.left=V.q.length-V.i}
function drmStart(){const V=S0.dkv;if(S0.bt)return toast('先打退守衛！');if(V.ph!=='idle')return;V.q=[];for(let i=0;i<DMN[V.rd];i++){let k;do k=Math.floor(Math.random()*4);while(k===V.q[i-1]);V.q.push(k)}
 V.i=0;V.bm=0;V.ph='in';drmBeat();V.d+=1;sfx('portal');toast('🥁 第 '+(V.rd+1)+' 回合：一共 '+DMN[V.rd]+' 下，光圈貼到鼓面時敲！',2600)}
function drmMiss(tx){const V=S0.dkv,o=L.objs.find(q=>q.k==='dk8d'&&q.ti===drmCur(V));V.bm++;advSfx('sfx-quiz-wrong',.5);if(o)addTxt(o.x,o.y-96,tx,'#ffb0a0');if(V.bm>=2){V.ph='bad';V.w=.9;shake=Math.max(shake,8);toast('失誤兩次，鼓聲停了下來……',2200)}else drmNext()}
function drmNext(){const V=S0.dkv;V.i++;if(V.i>=V.q.length){V.ph='win';V.w=.8;V.on=7}else drmBeat()}
function drmHit(o){const V=S0.dkv;if(!V||V.st!==2)return toast('太鼓已經安靜下來了');if(S0.bt)return toast('先打退守衛！');if(V.ph!=='in')return toast('先到中央的石頭開始');
 V.lit=o.ti;V.litT=.35;if(o.ti!==drmCur(V)){drmDon(o.ti,.12);return addTxt(o.x,o.y-96,'不是這一座','#dfe6f2')}
 const g=S0.mp===1&&folCtx(),w=drmWin(),q=V.t-V.d;if(q<-.75){drmDon(o.ti,.12);return addTxt(o.x,o.y-96,'等光圈縮小','#dfe6f2')}
 drmDon(o.ti,.42);if(q<-w)return drmMiss('太早了！');if(q>w+(g?.5:0))return;const p=Math.abs(q)<w*.45;V.hx=time;addTxt(o.x,o.y-96,p?'咚！完美！':'咚！','#ffe27a',1);drmNext()}
function drmTick(dt){const V=S0.dkv;
 if(V.ph==='in'){if(V.t-V.d>drmWin()+(S0.mp?.5:0))drmMiss('太晚了！')}
 else if(V.ph==='win'){V.w-=dt;if(V.w<=0){const p=W2(rmBy('vault'),DMC[V.rd]);L.objs.push({k:'chest',rar:3,x:p.x,y:p.y,lock:0,dkV:1});fx({k:'ring',x:p.x,y:p.y-16,r:70,c:'#ffe27a'});advSfx('sfx-quiz-correct',.7);V.rd++;V.ph='idle';
   if(V.rd>=DMN.length){V.st=3;[0,1,2,3].forEach(i=>setTimeout(()=>drmDon(i,.35),i*150));banner('火山之鼓響徹雲霄！','三個彩虹寶箱都出現了')}else toast('✨ 敲得好！彩虹寶箱出現。回中央的石頭開始第 '+(V.rd+1)+' 回合',3200)}}
 else if(V.ph==='bad'){V.w-=dt;if(V.w<=0){V.miss++;if(V.miss>=2){V.st=3;V.ph='idle';toast('太鼓神社安靜了下來……'+(V.rd?'已經出現的寶箱還在':'下次再來挑戰吧'),3400)}else{toast('停下的鼓聲驚動了守衛！打退牠們，可以再試一次',2600);tmpWave()}}}
 else if(V.ph==='mob'&&!S0.bt){if(!S0.ens.some(e=>e.tmG&&e.hp>0&&!e.hidden)){V.ph='idle';toast('守衛退下了。回中央的石頭再挑戰一次，這次光圈會慢一點',2800)}else{V.w2=(V.w2||0)+dt;if(V.w2>6){V.w2=0;const a=S0.ens.find(e=>e.tmG&&e.hp>0),q=rmAt(S0.x,S0.y);if(a&&q&&q.kind==='vault')startBattle(a,1)}}}}
const DRMW=98;   /* 太鼓畫面寬；鼓面中心在格子 (120,110)、半徑約 58(圖 240) */
function drmDraw(o){const g=ctx,V=S0.dkv||{},S=window.SC23,t=DRM[o.ti],im=dimg('drum_'+(o.ti+1)),w=DRMW,k=w/240,hit=V.lit===o.ti&&V.litT>0,play=V.st===2&&V.ph==='in',on=play&&drmCur(V)===o.ti,nx=play&&drmNx(V)===o.ti,fy=o.y+5-w+110*k;
 shadow(o.x,o.y,32);if(on&&S)S.glow(g,o.x,o.y+2,64,28,t.c,.5+.15*Math.sin(time*6),true);
 if(im){const h=im.naturalHeight;g.drawImage(im,hit?h:0,0,h,h,o.x-w/2,o.y+5-w,w,w)}
 if(nx&&S)S.glow(g,o.x,o.y-w-2,11,11,t.c,.55+.25*Math.sin(time*5),true);
 if(on){const u=Math.max(0,1-(V.t||0)/(V.d||1)),R=58*k*(1+u*1.9),r=dimg('drum_ring'),near=Math.abs((V.t||0)-(V.d||1))<(V.miss>0?.42:.3);g.save();g.globalAlpha=near?1:.55+.35*(1-u);if(near)g.globalCompositeOperation='lighter';if(r){const z=R*DRMR;g.drawImage(r,o.x-z,fy-z,z*2,z*2)}else if(S)S.ring(g,o.x,fy,R,R,'#ffe27a',.9,true);g.restore()}
 if(hit){const h=dimg('drum_hit');if(h){const n=Math.min(5,Math.floor((.35-V.litT)/.06));g.drawImage(h,n*128,0,128,128,o.x-48,fy-48,96,96)}}
 g.save();g.font='bold 12px '+FNT;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle=on?t.c:'#fff';txSF(t.n,o.x,o.y+20);g.restore()}
const DRMR=1.23;
/* ★ 12-29 第六關印尼海底「珍珠蚌殼宮」：四個一模一樣的大蚌殼先打開，讓學生看珍珠在哪一個；闔起來以後蚌殼兩兩交換位置，停下來再走到有珍珠的那一個旁邊打開。
   三回合各換 3、5、7 次，越換越快；每過一回合出現一個彩虹寶箱(和前面幾關一樣共 3 個)。選錯會驚動守衛，打退可以再試(換得比較慢、看得比較久)；第二次選錯蚌殼就睡著了，已經出現的寶箱留著。
   考的是眼睛跟不跟得上，不用記順序、不用抓時機，和前面三關都不一樣。V.on：每個蚌殼在第幾格(各 2 位元)｜珍珠在哪個蚌殼｜正在交換的兩個；V.i＝學生打開的那一個。連線時每台照這些數字自己算位置。 */
const PCP=[[624,340],[830,530],[624,700],[418,530]],PCC=[[250,440],[998,440],[290,650]],PCN=[3,5,7],PCT=[.95,.75,.6];
RD.pearl=Object.assign({},RD.vault,{mimics:[],chests:PCC});
const pclSlot=(V,i)=>((V.on|0)>>(i*2))&3,pclPc=V=>((V.on|0)>>8)&3,pclSw=V=>((V.on|0)>>14)&1?[((V.on|0)>>10)&3,((V.on|0)>>12)&3]:null;
function pclXY(V,i){const R=rmBy('vault'),a=W2(R,PCP[pclSlot(V,i)]),s=pclSw(V);if(!s||V.ph!=='mix'||(s[0]!==i&&s[1]!==i))return a;
 const j=s[0]===i?s[1]:s[0],b=W2(R,PCP[pclSlot(V,j)]),u0=Math.max(0,Math.min(1,(V.t||0)/(V.d||1))),u=u0*u0*(3-2*u0),dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,k=Math.sin(u*Math.PI)*30;
 return {x:a.x+dx*u-dy/l*k,y:a.y+dy*u+dx/l*k}}
function pclPlace(){const V=S0.dkv;if(!V||!rmBy('vault'))return;for(const o of L.objs)if(o.k==='dk8c'){const p=pclXY(V,o.ti);o.x=p.x;o.y=p.y}}
function pclSetup(R){const V=S0.dkv;V.on=228;V.i=-1;V.ph='idle';for(let i=0;i<4;i++){const p=W2(R,PCP[i]);L.objs.push({k:'dk8c',ti:i,x:p.x,y:p.y})}const p=W2(R,[624,478]);L.objs.push({k:'dk8s',x:p.x,y:p.y});
 sfx('portal');banner('珍珠蚌殼宮','看清楚珍珠在哪個蚌殼裡，蚌殼換位置時眼睛要跟好！到中央的石頭開始。')}
function pclStart(){const V=S0.dkv;if(S0.bt)return toast('先打退守衛！');if(V.ph==='in')return toast('走到有珍珠的蚌殼旁邊，打開它');if(V.ph!=='idle')return toast('眼睛跟好有珍珠的那個蚌殼');
 V.on=(V.on&255)|(Math.floor(Math.random()*4)<<8);V.i=-1;V.lp=-1;V.ph='show';V.t=0;V.d=2.2+(V.miss?.8:0);V.left=PCN[V.rd];sfx('portal');toast('🦪 第 '+(V.rd+1)+' 回合：記住珍珠在哪個蚌殼，等一下會交換 '+PCN[V.rd]+' 次',2800)}
function pclSwap(){const V=S0.dkv;let a,b,k;do{a=Math.floor(Math.random()*4);b=(a+1+Math.floor(Math.random()*3))%4;k=Math.min(a,b)*4+Math.max(a,b)}while(k===V.lp);V.lp=k;V.on=(V.on&1023)|(a<<10)|(b<<12)|(1<<14);V.t=0;V.d=PCT[V.rd]+(V.miss?.35:0);V.ph='mix';chvTone(392,.12,.07,'triangle');chvTone(523,.1,.05,'sine',.06)}
function pclHit(o){const V=S0.dkv;if(!V||V.st!==2)return toast('蚌殼已經睡著了');if(S0.bt)return toast('先打退守衛！');if(V.ph==='show'||V.ph==='mix')return toast('等蚌殼停下來再選');if(V.ph!=='in')return toast('先到中央的石頭開始');
 V.i=o.ti;if(o.ti===pclPc(V)){V.ph='win';V.w=1.1;chvTone(784,.5,.14,'triangle');chvTone(1175,.6,.1,'sine',.1);addTxt(o.x,o.y-96,'找到珍珠了！','#ffe27a',1)}
 else{V.ph='bad';V.w=1.5;advSfx('sfx-quiz-wrong',.7);shake=Math.max(shake,8);addTxt(o.x,o.y-96,'空的……','#dfe6f2');toast('珍珠在另一個蚌殼裡……',2200)}}
function pclTick(dt){const V=S0.dkv;
 if(V.ph==='show'){if(!S0.bt&&V.t>=V.d)pclSwap()}
 else if(V.ph==='mix'){if(V.t>=V.d){const s=pclSw(V),sa=pclSlot(V,s[0]),sb=pclSlot(V,s[1]);V.on=((V.on&1023)&~(3<<(s[0]*2))&~(3<<(s[1]*2)))|(sb<<(s[0]*2))|(sa<<(s[1]*2));V.left--;if(V.left>0)pclSwap();else{V.ph='in';V.t=0;toast('換你了！走到有珍珠的蚌殼旁邊，打開它',2400)}}}
 else if(V.ph==='win'){V.w-=dt;if(V.w<=0){const p=W2(rmBy('vault'),PCC[V.rd]);L.objs.push({k:'chest',rar:3,x:p.x,y:p.y,lock:0,dkV:1});fx({k:'ring',x:p.x,y:p.y-16,r:70,c:'#ffe27a'});advSfx('sfx-quiz-correct',.7);V.rd++;V.ph='idle';V.i=-1;
   if(V.rd>=PCN.length){V.st=3;[523,659,784,1047].forEach((f,i)=>chvTone(f,.9,.09,'triangle',i*.12));banner('珍珠閃閃發亮！','三個彩虹寶箱都出現了')}else toast('✨ 眼力真好！彩虹寶箱出現。回中央的石頭開始第 '+(V.rd+1)+' 回合',3200)}}
 else if(V.ph==='bad'){V.w-=dt;if(V.w<=0){V.miss++;V.i=-1;if(V.miss>=2){V.st=3;V.ph='idle';toast('蚌殼都闔起來睡著了……'+(V.rd?'已經出現的寶箱還在':'下次再來挑戰吧'),3400)}else{toast('蚌殼闔上的聲音驚動了守衛！打退牠們，可以再試一次',2600);tmpWave()}}}
 else if(V.ph==='mob'&&!S0.bt){if(!S0.ens.some(e=>e.tmG&&e.hp>0&&!e.hidden)){V.ph='idle';toast('守衛退下了。回中央的石頭再挑戰一次，這次蚌殼會換得慢一點',2800)}else{V.w2=(V.w2||0)+dt;if(V.w2>6){V.w2=0;const a=S0.ens.find(e=>e.tmG&&e.hp>0),q=rmAt(S0.x,S0.y);if(a&&q&&q.kind==='vault')startBattle(a,1)}}}}
const PCLW=104;   /* 蚌殼畫面寬；圖每格 240：緊閉、半開、全開空的、全開有珍珠 */
function pclDraw(o){const g=ctx,V=S0.dkv||{},im=dimg('clam'),w=PCLW,pc=pclPc(V)===o.ti,ph=V.ph,cy=o.y+5-w*.5;let f=0;
 if(V.st===2){if(ph==='show'){const t=V.t||0,d=V.d||1;f=t<.22||t>d-.22?1:pc?3:2}else if((ph==='win'||ph==='bad')&&(V.i===o.ti||ph==='bad'&&pc&&(V.w==null||V.w<.9)))f=pc?3:2}
 if(ph==='win'&&V.i===o.ti)o.wt=o.wt||time;else o.wt=0;
 shadow(o.x,o.y,34);
 if(im){const h=im.naturalHeight;g.drawImage(im,f*h,0,h,h,o.x-w/2,o.y+5-w,w,w)}
 if(f===3){const gl=dimg('clam_glow');if(gl){const z=40+4*Math.sin(time*5);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.75;g.drawImage(gl,o.x-z,cy-z,z*2,z*2);g.restore()}}
 if(o.wt){const p=dimg('clam_pop'),n=Math.floor((time-o.wt)/.1);if(p&&n<6)g.drawImage(p,n*128,0,128,128,o.x-56,cy-56,112,112)}
 if(V.st===2&&ph==='in'){g.save();g.font='bold 16px '+FNT;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle='#fff3b0';txSF('？',o.x,o.y-w-2+2*Math.sin(time*4+o.ti));g.restore()}}
function tmpDraw(o){if(o.k==='dk8c')return pclDraw(o);if(o.k==='dk8d')return drmDraw(o);if(o.k==='dk8l')return lmpDraw(o);const g=ctx,V=S0.dkv||{},S=window.SC23;if(o.k==='dk8s'){const on=V.st===2&&(V.ph==='idle'||V.ph==='in'),pu=.5+.5*Math.sin(time*3);if(S){S.glow(g,o.x,o.y,52,26,'#ffd76a',on?.35+.25*pu:.12,true);S.ring(g,o.x,o.y,40+3*pu,(40+3*pu)*.5,'#ffe9a8',on?.7:.25,true);if(on&&V.ph==='idle')S.beam(g,o.x,o.y+2,30,70,'#ffe9a8',.25+.15*pu)}
  if(V.st===2){g.save();g.font='bold 13px '+FNT;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle='#ffe9a8';txSF(V.tm===4?(V.ph==='show'?'記住珍珠在哪裡':V.ph==='mix'?'還要換 '+V.left+' 次':V.ph==='in'?'珍珠在哪一個？':'第 '+Math.min(3,V.rd+1)+'／3 回合'):V.tm===3&&V.ph==='in'?'還有 '+V.left+' 下':V.tm===3||V.tm===2?(V.ph==='in'?'還可以碰 '+V.left+' 次':'第 '+Math.min(3,V.rd+1)+'／3 回合'):V.ph==='in'?'敲響 '+V.i+'／'+V.seq.length:V.ph==='show'?'仔細看 '+(V.seq?V.seq.length:'')+' 個':'第 '+Math.min(3,V.rd+1)+'／3 回合',o.x,o.y-14);g.restore()}return}
 const t=TOT[o.ti],im=dimg('totem_'+t.id),on=V.lit===o.ti,w=88,sz=im?im.naturalHeight:240;shadow(o.x,o.y,30);if(on&&S)S.glow(g,o.x,o.y-40,70,64,t.c,.75,true);if(im)g.drawImage(im,on?sz:0,0,sz,sz,o.x-w/2,o.y+5-w,w,w);if(on&&S)S.ring(g,o.x,o.y,40,18,t.c,.9,true);
 g.save();g.font='bold 12px '+FNT;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle=on?t.c:'#fff';txSF(t.n,o.x,o.y+20);g.restore()}
function vaultTick(){const V=S0.dkv;if(!V||V.tm||V.st!==2)return;
 if(time>=V.end&&!isG()){V.st=3;let n=0;S0.ens.forEach(e=>{if(e.dkV&&e.hp>0){e.hp=0;e.hidden=1;n++;fx({k:'poof',x:e.x,y:e.y-20,c:'#ffd54a'})}});if(n)toast('時間到！'+n+' 隻寶箱怪逃走了…彩虹寶箱還在',2600)}
 let el=document.getElementById('dk8Tm');const show=V.st===2&&rmAt(S0.x,S0.y)&&rmAt(S0.x,S0.y).kind==='vault';
 if(show){if(!el){el=document.createElement('div');el.id='dk8Tm';el.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:20;pointer-events:none;background:rgba(0,0,0,.6);color:#ffe27a;border-radius:10px;padding:4px 14px;font:800 18px system-ui,sans-serif';document.body.appendChild(el)}el.style.display='block';el.textContent='⏳ 寶箱怪逃走倒數 '+Math.max(0,Math.ceil(V.end-time))+' 秒'}else if(el)el.style.display='none'}

/* ---- 五題關卡 ---- */
function quiz5(){{const m=document.getElementById('dk8Msg');if(m)m.style.opacity=0}const D=S0.dk,dl=RD[D.k].dlg,K=KINGS[D.k];let k=D.qk||0;const used=new Set();D.qOn=1;D.qT=0;
 const pick=()=>{for(let n=0;n<25;n++){const q=nextQ();if(q&&!used.has(q[0])){used.add(q[0]);return q}}return nextQ()};
 const ask=()=>{const q=pick();if(!q){closeModal();toast('題庫還沒載入，先回上一區');failQuiz(1);return}const opts=q[1].map((s,i)=>({s,i})).sort(()=>Math.random()-.5);
  advSfx('sfx-gentle',.45);D.qk=k;
  showModal('<h2>🐉 '+esc(K.n)+'的五題試煉</h2><div style="display:flex;gap:10px;align-items:center;margin:2px 0 6px"><img src="'+IMGB+'icon_'+D.k+'.webp?v='+DKV+'" alt="" style="width:64px;height:64px;image-rendering:pixelated;transform:scaleX(-1)"><p style="margin:0;font-weight:700">'+(k===0?esc(dl.intro)+'<br>':'')+'「'+esc(dl.prompts[k])+'」</p></div><p>第 '+(k+1)+'／5 題（要全部答對，答錯就會被趕出去）　<span style="color:#668;font-size:13px">科目：'+curSub()+'</span></p><div class="q">'+examPic(q[4])+esc(q[0])+'</div><div class="ch">'+opts.map(o=>'<button data-i="'+o.i+'">'+esc(o.s)+'</button>').join('')+'</div><p id="qres"></p>',false);
  $('mbox').dataset.dk8q='1';$('mbox').querySelectorAll('.ch button').forEach(b=>b.onclick=()=>{const ok=+b.dataset.i===q[2];S0.qAll=(S0.qAll||0)+1;try{mzRec(q,ok)}catch(e){}
   $('mbox').querySelectorAll('.ch button').forEach(x=>{x.disabled=true;if(+x.dataset.i===q[2])qMark(x,1,ok?'✔ 答對':'✔ 正確答案')});try{qStamp(ok)}catch(e){}
   if(ok){S0.qOk=(S0.qOk||0)+1;advSfx('sfx-quiz-correct',.7);k++;if(k>=5){$('qres').innerHTML='<span class="ok" style="font-size:18px">⭕ 五題全對！</span><p style="font-weight:700">「'+esc(dl.pass)+'」</p>';setTimeout(()=>{if($('mbox').dataset.dk8q)closeModal();D.qOn=0;D.qk=0;passQuiz()},1500)}else{D.qk=k;$('qres').innerHTML='<span class="ok" style="font-size:18px">⭕ 答對了！下一題…</span>';setTimeout(()=>{if($('mbox').dataset.dk8q&&$('modal').style.display==='flex')ask();else D.qOn=0},900)}}
   else{advSfx('sfx-quiz-wrong',.7);qMark(b,0);$('qres').innerHTML=qAns(q[1][q[2]])+'<span class="ng">答錯了！</span><p style="font-weight:700;color:#b3261e">「'+esc(dl.fail)+'」</p>';setTimeout(()=>{if($('mbox').dataset.dk8q)closeModal();D.qOn=0;D.qk=0;failQuiz()},1500)}})};
 ask()}
/* ★ T1218dq 12-22 老師「測試龍王戰：樹長出來、小人跳進迷宮後就卡死，重開遊戲才出現龍王戰」：
   五題只在進巢穴後 0.35 秒彈一次；那一刻若剛好有別的視窗(祝福、專屬玩法說明、提示…)，題目被蓋掉就再也不出來 ⇒ 卡在巢穴裡。
   守門：人在龍王巢穴、還沒答完五題、沒在戰鬥、畫面上沒有任何視窗 0.6 秒 ⇒ 從答到的那一題接著出題。 */
{const f=showModal;showModal=function(){try{delete $('mbox').dataset.dk8q}catch(e){}return f.apply(this,arguments)}}
{const f=closeModal;closeModal=function(){try{delete $('mbox').dataset.dk8q}catch(e){}return f.apply(this,arguments)}}
function quizGuard(dt){const D=S0.dk;if(!D||!D.in||D.st!==1||D.qp||S0.bt||S0.dead||S0.won||S0.ens.some(e=>e.dk8&&e.hp>0))return;
 const m=$('modal'),open=m&&m.style.display==='flex',ours=open&&$('mbox').dataset.dk8q;
 if(ours){D.qT=0;return}if(open){D.qT=0;return}
 D.qT=(D.qT||0)+dt;if(D.qT>=.6){D.qT=0;D.qOn=0;try{quiz5()}catch(e){console.error('[dk8] quiz',e)}}}
function failQuiz(noSeal){const D=S0.dk;shake=Math.max(shake,18);hitStop=.25;roarSnd(1);advSfx('sfx-earthquake',.6);
 if(D.test){D.in=0;testExit();return}
 if(!noSeal){D.st=3;L.objs.forEach(o=>{if(o.k==='dk8g')o.gone=1});}D.in=0;backTo(D.ret,'dragon');toast(noSeal?'先回上一區':'吼——！被龍王趕回上一區，巢穴的入口封起來了。這次沒有獎勵。',3200)}
function passQuiz(){const D=S0.dk;D.qp=1;const e=spawnDragon();startBattle(e,1);S0.bossX=e;S0.dkCd3={e:e,t:null,n:0};try{$('bnm').textContent=e.d.n+'　Lv.'+(e.lv||1);$('boss').style.display='block'}catch(_){}
 try{bossIntro(e)}catch(_){toast(e.d.n+'出現了！',2600)}}   /* ★ T1218ej 首次攻略改由 cd3Tick 在登場動畫結束後顯示(顯示時暫停)，關掉攻略才開始倒數 */

/* ★ T1218ej 老師 12-23「龍王戰開戰時回答完問題並且等登場動畫結束後，進行倒數 3 秒，龍王和 AI 操作角色才能開始行動」：
   答完五題 → 登場動畫(bossIntro，暫停中)結束 → 畫面中央倒數 3、2、1 → 「開戰！」。倒數期間龍王(含牠叫來的)與電腦隊友都不動，玩家自己可以先走位；
   龍王這 3 秒不會受傷(避免白打)。龍王各招的起手時間往後順延同樣秒數。緊急關閉：window._dk8NoCd=1 */
function cd3On(){const C=S0&&S0.dkCd3;return !!(C&&S0.bt&&C.e&&C.e.hp>0&&!window._dk8NoCd)}
function cd3El(){let el=document.getElementById('dk8Cd');if(!el){el=document.createElement('div');el.id='dk8Cd';el.style.cssText='position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:41;pointer-events:none;color:#fff;font:900 120px/1 system-ui,sans-serif;text-shadow:0 0 18px #ff8a2a,0 6px 0 #5a1d00,0 0 4px #000;text-align:center;display:none';document.body.appendChild(el)}return el}
function cd3Tick(dt){const C=S0.dkCd3;if(!C)return;const el=cd3El();
 if(!cd3On()){S0.dkCd3=null;el.style.display='none';return}
 if(C.t===null){const bi=$('bi');if(paused||(bi&&bi.style.display==='block'))return;if(!C.g){C.g=1;let sh=0;try{if(bossDexAdd(C.e.ty)&&!S0.mp){advSfx('sfx-goddess',.6);bossGuideShow(C.e,1);sh=1}}catch(_){}if(sh)return}if($('modal').style.display==='flex')return;C.t=3;C.t0=time;try{if(S0.mp===1)netMsg(['o','🐉 倒數 3 秒後開戰！',2800])}catch(_){}}
 C.t-=dt;const n=Math.ceil(C.t);
 if(C.t<=0){const add=time-C.t0,e=C.e;if(e.dkC)for(const k in e.dkC)e.dkC[k]+=add;S0.dkCd3=null;el.textContent='開戰！';el.style.fontSize='84px';el.style.display='block';roarSnd(1);shake=Math.max(shake,10);setTimeout(()=>{if(!(S0&&S0.dkCd3)){el.style.display='none';el.style.fontSize='120px'}},700);return}
 if(n!==C.n){C.n=n;el.style.fontSize='120px';el.textContent=String(n);el.style.display='block';try{sfx('swing')}catch(_){}}}
{const f=eAI;eAI=function(e,dt){if(cd3On()&&S0.bt.ens.includes(e)){e.face=S0.x>=e.x?1:-1;return}return f.apply(this,arguments)}}
{const f=folAI;folAI=function(h){if(cd3On()){S0.moving=0;S0.guard=0;return}return f.apply(this,arguments)}}
{const f=dmgEnemy;dmgEnemy=function(e){if(e&&e.dk8&&cd3On())return 0;return f.apply(this,arguments)}}

/* ---- 生成龍王 ---- */
/* ★ 12-27 老師「龍王能力跟關卡等級無關，只跟玩家平均等級有關」「龍王等級必定是玩家平均等級+5以上」：
   Lv＝隊伍平均＋DK_LV(不可低於 5)；血量攻擊的基準四關共用(mobRef 'bamboo')，血量再 ×DK_HP(原本森林最低、鐘乳洞將近 4 倍，取中間)；敏捷不看種子星級 */
const DK_LV=10,DK_HP=2;
function spawnDragon(){const D=S0.dk,R=rmBy('dragon'),p=W2(R,RD[D.k].boss);D.tries=(D.tries|0)+1;D.br=0;
 const e=spawnEnemy(D.k,p.x,p.y,0,-9),lv=mzEnemyLv()+Math.max(5,DK_LV);
 if(e.b0){e.mh=e.b0.mh;e.atk=e.b0.atk;e.sp=e.b0.sp}e.lv=lv;try{mobPts(e,lv)}catch(err){}try{bossFloor(e,lv)}catch(err){}
 e.mh=e.hp=Math.round(e.mh*PWR*DK_HP);e.agi=1;e.atk*=PWR;e.sp*=PWR;e.b0=null;
 e.secretX=1;e.dk8=1;e.awake=1;e.face=-1;e.en=0;e.ult=[0,0];e.dkC={roar:time+4,grab:time+9,flight:time+22,homing:time+6,dash:time+5,ripple:time+7};e.dkCd=1.2;
 e.dkP=PARTS.map(q=>({k:q.k,n:q.n,seal:q.seal,sn:q.sn,mh:e.mh*.12,hp:e.mh*.12,br:0}));   /* 每個部位耐久＝龍王血量 12%(七個加起來 84%，一場通常能破壞 3～5 個) */
 return e}

/* ---- 部位 ---- */
function fxFace(e){return e.face>0?-1:1}
function sc(e){return (e.d.h*(e.scl||1))/BODY}
function partPos(e,P){const s=sc(e),f=fxFace(e),A=e.dkA,base=PARTS.find(q=>q.k===P.k);let x=base.x,y=base.y;const o=A&&POSE[A.anim]&&POSE[A.anim][P.k];if(o){x+=o[0];y+=o[1]}return {x:e.x+x*s*f,y:e.y+y*s}}
function partHit(e,a){if(!e.dkP)return;const A=e.dkA;
 if(A&&A.grab&&A.ph==='hold'){A.hits=(A.hits|0)+1;const P=e.dkP.find(q=>q.k==='rarm');if(P&&!P.br)hurtPart(e,P,a);addTxt(e.x,e.y-e.d.h-40,'救人 '+A.hits+'/20','#ffe27a');if(A.hits>=20)grabRelease(e,1);return}
 const live=e.dkP.filter(q=>!q.br);if(!live.length)return;const cx=e.x,cy=e.y-e.d.h*.45,aa=Math.atan2(S0.y-cy,S0.x-cx);let b=null,bd=1e9;
 for(const P of live){const pp=partPos(e,P),pa=Math.atan2(pp.y-cy,pp.x-cx),d=Math.abs(((aa-pa)+Math.PI*3)%(Math.PI*2)-Math.PI);if(d<bd){bd=d;b=P}}if(b)hurtPart(e,b,a)}
function hurtPart(e,P,a){P.hp-=a;P.hitT=time;if(P.hp>0)return;P.hp=0;P.br=1;S0.dk.br=(S0.dk.br|0)+1;const pp=partPos(e,P);
 fx({k:'ring',x:pp.x,y:pp.y,r:60,c:KINGS[e.ty].c});addTxt(pp.x,pp.y-20,P.n+'破壞！','#ffb020',1);shake=Math.max(shake,10);advSfx('sfx-explode',.7);
 toast('💥 '+e.d.n+'的「'+P.n+'」被破壞了！「'+P.sn+'」被封印，龍王之寶掉落率提高！',2800);
 if(!e.dkA||!e.dkA.sig){endAct(e);e.down=Math.max(e.down||0,1.4)}}

/* ---- 招式 ---- */
let actN=0;function act(e,n,dur,o){e.dkA=Object.assign({n,anim:n,t:0,dur,id:++actN},o||{});e.dkMv=0}
function endAct(e){const A=e.dkA;if(!A)return;if(A.grab&&A.ph==='hold')grabRelease(e,0,1);if(A.hidden)lostShow(e);e.dkA=null}
function teleF(e,x,y,o){return tele(Object.assign({x,y,src:e,col:'r'},o))}
function hitTele(o,fn){eachHero((t,i)=>{if(t.dkLost||t.dkGrab)return;if(pHit(o))fn(t,i)})}
function deb(e,h){const k=KINGS[e.ty].deb;if(k==='burn')addSt(h,'burn',.6,1,{per:h.mh*.01});else if(k==='poison')addSt(h,'poison',.6,1,{per:h.mh*.008});else if(k==='para'||k==='confuse')addSt(h,k,.1,1);else addSt(h,k,.5,1)}
function unbal(){addSt(hero(),'stun',.1,1);addTxt(S0.x,S0.y-84,'失衡！','#ffb347')}
function aimTo(e,i){const p=heroPos(i)||{x:S0.x,y:S0.y};if(Math.abs(p.x-e.x)>8)e.face=p.x>=e.x?1:-1;return p}

function doRoar(e){act(e,'roar',1.4,{up(e,A){if(!A.h&&A.t>=.45){A.h=1;shake=Math.max(shake,12);roarSnd(.9);sayD(e,'吼——！',1.4);eachHero(()=>{if(hero().dkLost||hero().dkGrab)return;if(Math.random()<.5){addSt(hero(),'stun',.2,1);addTxt(S0.x,S0.y-84,'嚇得腿軟！','#ffd54a')}})}}})}
function doBreath(e,i){const p=aimTo(e,i),a=Math.atan2(p.y-e.y,p.x-e.x),o=teleF(e,e.x,e.y,{sh:'f',r:290,a,sp:.6,dur:.8});
 act(e,'breath',1.9,{aim:p,fxP:[.8,1.9],up(e,A){if(!A.h&&A.t>=.8){A.h=1;advSfx('sfx-explode',.5);hitTele(o,()=>{hurtHero(hero(),e.sp*1.0,{src:e});deb(e,hero())})}}})}
function doClaw(e,i){const p=aimTo(e,i),a=Math.atan2(p.y-e.y,p.x-e.x),o=teleF(e,e.x,e.y,{sh:'f',r:135,a,sp:1,dur:.5});
 act(e,'claw',1.05,{fxP:[.5,1.05],up(e,A){if(!A.h&&A.t>=.5){A.h=1;shake=Math.max(shake,6);hitTele(o,()=>hurtHero(hero(),e.atk*2.0,{src:e}))}}})}
function doTail(e){const o=teleF(e,e.x,e.y,{sh:'c',r:175,dur:.65});
 act(e,'tail',1.25,{fxP:[.6,1.25],up(e,A){if(!A.h&&A.t>=.65){A.h=1;shake=Math.max(shake,8);hitTele(o,(t,i)=>{hurtHero(hero(),e.atk*1.7,{src:e});const a=Math.atan2(S0.y-e.y,S0.x-e.x);pushHero(Math.cos(a)*90,Math.sin(a)*90);mvNet(i);addTxt(S0.x,S0.y-84,'被甩飛！','#ffb347')})}}})}
function doHoming(e,sig){const n=sig?10:5+Math.floor(Math.random()*6);
 act(e,'homing',sig?3.4:2.6,{sig,cnt:n,fxP:[.4,sig?3.4:2.6],up(e,A){const k=Math.floor((A.t-.6)/.16);while((A.k|0)<n&&(A.k|0)<=k&&A.t>=.6){A.k=(A.k|0)+1;const s=sc(e),f=fxFace(e),tg=randIdx();if(tg<0)break;(S0.dkOrbs||(S0.dkOrbs=[])).push({x:e.x-50*s*f,y:e.y-110*s,tg,vx:(Math.random()-.5)*160,vy:-120-Math.random()*80,life:5,dmg:e.sp*(sig?.4:.36),c:KINGS[e.ty].c,sig});advSfx('sfx-gunshot',.25)}}})}
function orbTick(dt){const O=S0.dkOrbs;if(!O||!O.length)return;for(let j=O.length-1;j>=0;j--){const b=O[j];b.life-=dt;let p=heroPos(b.tg);if(!p||S0.team[b.tg].dkLost){b.tg=nearIdx(b.x,b.y);p=heroPos(b.tg)}
  if(p){const a=Math.atan2(p.y-30-b.y,p.x-b.x),sp=250;b.vx+=(Math.cos(a)*sp-b.vx)*Math.min(1,dt*2.4);b.vy+=(Math.sin(a)*sp-b.vy)*Math.min(1,dt*2.4)}
  b.x+=b.vx*dt;b.y+=b.vy*dt;let hit=false;
  if(p&&dist(b.x,b.y,p.x,p.y-30)<24){hit=true;withActor(b.tg,()=>{if(S0.roll>0||S0.iv>0){addTxt(S0.x,S0.y-84,'閃過！','#9ef');return}hurtHero(hero(),b.dmg,{src:S0.bossX||null});if(b.sig)addSt(hero(),'wet',.5,1)})}
  if(hit||b.life<=0||(rmAt(b.x,b.y+30)&&!rmWalk(rmAt(b.x,b.y+30),b.x,b.y+30)&&b.life<4.3)){fx({k:'ring',x:b.x,y:b.y,r:22,c:b.c});O.splice(j,1)}}}
function doGrab(e,sig){const i=nearIdx(e.x,e.y);if(i<0)return false;const p=aimTo(e,i);bDashTo(e,p.x,p.y,70);const o=teleF(e,p.x,p.y,{sh:'c',r:62,dur:.7});
 act(e,'grab',.7+(sig?10:10)+.6,{sig,grab:1,ph:'reach',ti:i,o,up(e,A,dt){
   if(A.ph==='reach'){A.fr=Math.min(2,Math.floor(A.t/.7*3));if(A.t>=.7){let got=false;withActor(i,()=>{if(!hero().dkLost&&!hero().dkGrab&&pHit(A.o))got=true});
     if(!got){A.ph='miss';A.t0=A.t;return}A.ph='hold';A.t0=A.t;A.hits=0;S0.team[i].dkGrab=1;{const rp=partPos(e,{k:'rarm'});withActor(i,()=>{setPos(rp.x,e.y+6);mvNet(i)})}sayD(e,sig?'抓到了！骨頭別亂動！':'抓到你了！',2);toast('😱 '+S0.team[i].d.n+'被抓住了！大家一起打龍 20 下救人！',2600);roarSnd(.6)}}
   else if(A.ph==='hold'){A.fr=3;if(!S0.team[A.ti]||!S0.team[A.ti].alive){grabRelease(e,0,1);return}const rp=partPos(e,{k:'rarm'});withActor(A.ti,()=>{setPos(rp.x,e.y+6);addSt(hero(),'stun',.1,1);if(Math.random()<dt*1.2)addTxt(S0.x,S0.y-70,'好痛！','#ff9a9a')});if(A.t-A.t0>=10)grabThrow(e)}
   else{A.fr=Math.min(5,4+Math.floor((A.t-A.t0)/.3));if(A.t-A.t0>.6)A.t=A.dur}}});return true}
function grabRelease(e,saved,silent){const A=e.dkA;if(!A||!A.grab)return;const t=S0.team[A.ti];if(t)t.dkGrab=0;if(A.ph==='hold'&&!silent&&saved){toast('👏 救出來了！'+e.d.n+'痛得鬆手了！',2200);e.down=Math.max(e.down||0,1.5);fx({k:'ring',x:e.x,y:e.y-60,r:70,c:'#ffe27a'})}A.ph='done';A.t0=A.t;A.fr=5;A.t=A.dur}
function grabThrow(e){const A=e.dkA,i=A.ti,t=S0.team[i];A.ph='throw';A.t0=A.t;
 withActor(i,()=>{const a=Math.atan2(S0.y-e.y,S0.x-e.x)+(Math.random()-.5),px=S0.x,py=S0.y;let d=0;for(;d<300;d+=10){if(blockedP(px+Math.cos(a)*d,py+Math.sin(a)*d,0))break}setPos(px+Math.cos(a)*Math.max(0,d-12),py+Math.sin(a)*Math.max(0,d-12));mvNet(i);
  hurtHero(hero(),e.sp*(A.sig?3.4:2.4),{src:e});unbal();if(A.sig)addSt(hero(),'blind',.5,1)});
 if(t)t.dkGrab=0;shake=Math.max(shake,16);advSfx('sfx-explode',.8);sayD(e,A.sig?'喀啦！飛遠一點！':'飛出去吧！',1.8);A.t=A.dur-.5}
function doFlight(e,sig){const tgs=[];
 act(e,'flight',.8+(sig?3:10)+(sig?3*1.9:2.5),{sig,hidden:0,ph:'up',up(e,A,dt){
   if(A.ph==='up'){A.fr=Math.min(3,Math.floor(A.t/.8*4));if(A.t>=.8){A.ph='gone';A.t0=A.t;A.hidden=1;lostHide(e);advSfx('sfx-windchime',.6);toast('🛫 '+e.d.n+'飛上天消失了！注意地上的紅圈！',2400)}}
   else if(A.ph==='gone'){if(A.t-A.t0>=(sig?3:10)){A.ph='warn';A.t0=A.t;A.n=0;A.next()}}
   else if(A.ph==='warn'){if(A.t-A.t0>=A.wd){A.ph='land';A.t0=A.t;e.x=A.lx;e.y=A.ly;lostShow(e);A.hidden=0;A.fr=4;shake=Math.max(shake,18);hitStop=Math.max(hitStop,.12);advSfx('sfx-earthquake',.8);
      hitTele(A.o,()=>{hurtHero(hero(),e.sp*(sig?1.6:2.0),{src:e});unbal();if(sig)addSt(hero(),'para',.1,1)})}}
   else if(A.ph==='land'){A.fr=A.t-A.t0<.2?4:5;if(A.t-A.t0>=.45){A.n++;if(sig&&A.n<3){A.ph='warn';A.t0=A.t;A.hidden=1;lostHide(e);A.next()}else A.t=A.dur}}},
  next(){const A=e.dkA;const i=randIdx(),p=heroPos(i)||{x:e.x,y:e.y};A.lx=p.x;A.ly=p.y;A.wd=sig?1.4:2;A.o=teleF(e,p.x,p.y,{sh:'c',r:118,dur:A.wd});A.anim='flight'}})}
function stepPath(e,a,max){let x=e.x,y=e.y,d=0;for(;d<max;d+=8){const nx=x+Math.cos(a)*8,ny=y+Math.sin(a)*8;if(blockedE(nx,ny,0,24))break;x=nx;y=ny}return {x,y,d}}
function doDash(e,sig,i){i=i==null?nearIdx(e.x,e.y):i;const p=aimTo(e,i),a=Math.atan2(p.y-e.y,p.x-e.x),end=stepPath(e,a,700);
 const o=teleF(e,e.x,e.y,{sh:'r',a,len:Math.max(60,end.d),w:96,dur:sig?.6:.85});
 act(e,'dash',(sig?.6:.85)+.4+.5,{sig,o,sx:e.x,sy:e.y,end,fxP:[sig?.6:.85,(sig?.6:.85)+.4],up(e,A){const w=sig?.6:.85;
   if(A.t<w){A.fr=Math.min(1,Math.floor(A.t/w*2));return}
   if(!A.h){A.h=1;shake=Math.max(shake,14);advSfx('sfx-explode',.7);hitTele(A.o,()=>{hurtHero(hero(),e.sp*1.3,{src:e});unbal();if(sig)addSt(hero(),'burn',.5,1,{per:hero().mh*.012})})}
   const q=Math.min(1,(A.t-w)/.35);e.x=A.sx+(A.end.x-A.sx)*q;e.y=A.sy+(A.end.y-A.sy)*q;A.fr=2+Math.min(3,Math.floor(q*3));if(q>=1&&!A.h2){A.h2=1;shake=Math.max(shake,10);fx({k:'ring',x:e.x,y:e.y,r:70,c:KINGS[e.ty].c})}
   if(sig&&q>=1&&A.t>=A.dur-.05&&(A.rep|0)<2){const r=(A.rep|0)+1;e.dkA=null;doDash(e,1);e.dkA.rep=r}}})}
function doRipple(e,sig){const n=sig?5:3,gap=sig?.38:.42,sp=sig?320:260,o=teleF(e,e.x,e.y,{sh:'c',r:70,dur:.55,ground:1});
 act(e,'stomp',.55+n*gap+1.3,{sig,anim:'stomp',fxP:[.55,.55+n*gap+1.3],rings:[],up(e,A,dt){
   while(A.rings.length<n&&A.t>=.55+A.rings.length*gap){A.rings.push({t0:A.t,x:e.x,y:e.y,hit:{}});shake=Math.max(shake,8);advSfx('sfx-earthquake',.4)}
   for(const R of A.rings){const r=(A.t-R.t0)*sp;R.r=r;if(r>360)continue;eachHero((t,i)=>{if(R.hit[i]||t.dkLost||t.dkGrab)return;const d=dist(S0.x,S0.y,R.x,R.y);if(Math.abs(d-r)<18){R.hit[i]=1;if(S0.air>0){addTxt(S0.x,S0.y-84,'跳過！','#9ef');return}hurtHero(hero(),e.sp*(sig?.8:.6),{src:e})}})}}})}
function doCast(e){act(e,'cast',5.7,{sig:1,bar:1,fxP:[0,5.7],up(e,A){A.fr=A.t<5?Math.min(3,Math.floor(A.t/5*4)):Math.min(5,4+Math.floor((A.t-5)/.3));
   if(!A.h&&A.t>=5){A.h=1;shake=Math.max(shake,22);hitStop=Math.max(hitStop,.2);advSfx('sfx-explode',.9);advSfx('sfx-goddess',.5);eachHero(t=>{if(t.dkLost)return;hurtHero(hero(),e.sp*2.2,{src:e});addSt(hero(),'blind',.3,1)})}}});toast('☀ 日輪神罰詠唱中！5 秒後全場一定命中，快補血、開護盾！',3000)}
function doShield(e){act(e,'shield',1.3,{sig:1,up(e,A){if(!A.h&&A.t>=.6){A.h=1;e.st.shield={t:12,v:Math.round(e.mh*.12)};e.dkSh=time+12;advSfx('sfx-guard',.8);toast('🛡 古森結界！打破護盾讓牠倒地！',2600)}}})}
function doPortal(e){act(e,'portal',1.6,{sig:1,up(e,A){if(!A.h&&A.t>=.8){A.h=1;const ix=aliveIdx();let x=0,y=0;ix.forEach(i=>{const p=heroPos(i);x+=p.x;y+=p.y});if(ix.length){x/=ix.length;y/=ix.length}else{x=e.x;y=e.y+80}
   const R=rmAt(e.x,e.y),a=Math.random()*6.28;let px=x+Math.cos(a)*60,py=y+Math.sin(a)*40;if(R&&!rmWalk(R,px,py)){px=x;py=y}
   S0.dkPortal={x:px,y:py,end:time+7,c:KINGS[e.ty].c};advSfx('sfx-summon-reveal',.7);toast('🌌 星界隧道打開了！離漩渦遠一點，被吸進去 20 秒不能行動！',2800)}}})}
function portalTick(dt){const P=S0.dkPortal;if(!P)return;if(time>=P.end){S0.dkPortal=null;return}
 eachHero((t,i)=>{if(t.dkLost||t.dkGrab)return;const d=dist(S0.x,S0.y,P.x,P.y);if(d<34){lose(i);return}if(d<250&&!t.net){const a=Math.atan2(P.y-S0.y,P.x-S0.x),v=95*dt*(1.3-d/250);pushHero(Math.cos(a)*v,Math.sin(a)*v)}})}
function realAI(){return ACT!==null?ACT:S0.ai}
function lose(i){const t=S0.team[i];if(!t||t.dkLost)return;t.dkLost=time+20;addTxt(S0.x,S0.y-80,'被吸進異空間！','#e9a0ff',1);fx({k:'ring',x:S0.x,y:S0.y-30,r:40,c:'#fa8dde'});toast('🌀 '+t.d.n+'被吸進異空間，20 秒後回來',2400);
 if(i===realAI()&&S0.mp){S0.dkHideMe=1;return}
 if(i===realAI()){const nx=S0.team.findIndex((q,j)=>j!==i&&q.alive&&!q.port&&!q.dkLost);if(nx>=0){setTimeout(()=>{try{switchTo(nx,1);t.port=1e9}catch(e){}},0);return}S0.dkHideMe=1;return}
 t.port=1e9}
function lostTick(){S0.team.forEach((t,i)=>{if(!t.dkLost)return;if(time>=t.dkLost||(!t.port&&i!==S0.ai)){t.dkLost=0;if(t.port===1e9)t.port=0;if(i===S0.ai)S0.dkHideMe=0;toast('✨ '+t.d.n+'從異空間回來了！',1600);return}
  if(i===S0.ai||t.net){addSt(t,'stun',.1,1);t.st.invinc={t:.3}}})}
function releaseAll(){if(!S0)return;S0.team.forEach(t=>{t.dkGrab=0;if(t.dkLost){t.dkLost=0;if(t.port===1e9)t.port=0}});S0.dkHideMe=0;S0.dkPortal=null;S0.dkOrbs=[];for(const e of S0.ens)if(e.dk8&&e.dkA){if(e.dkA.hidden)lostShow(e);e.dkA=null}}

/* ---- AI ---- */
function sealed(e,m){return e.dkP&&e.dkP.some(p=>p.br&&p.seal===m)}
function sig(e){const K=KINGS[e.ty];e.en=0;e.dkHalf=1;try{bCut(e,K.title)}catch(_){}sayD(e,K.title+'！',2.4);
 switch(K.sig){case 'shield':doShield(e);break;case 'cast':doCast(e);break;case 'flight':doFlight(e,1);break;case 'grab':if(!doGrab(e,1))doRoar(e);break;case 'dash':doDash(e,1);break;case 'homing':doHoming(e,1);break;case 'stomp':doRipple(e,1);break;case 'portal':doPortal(e);break}e.dkA&&(e.dkA.sig=1)}
function actTick(dt){for(const e of S0.ens){if(!e.dk8||e.hp<=0||!e.dkA)continue;const A=e.dkA;
  if(A.grab&&A.ph==='hold'&&(e.down>0||CTRL.some(k=>e.st[k]))){grabRelease(e,1);continue}   /* 被打斷(暈、倒地)就放人 */
  if(!A.sig&&e.down>0){endAct(e);continue}
  if(A.sig)for(const k of CTRL)delete e.st[k];   /* 招牌技不會被控場打斷 */
  A.t+=dt;try{A.up&&A.up(e,A,dt)}catch(err){console.error('[dk8]',err)}if(e.dkA===A&&A.t>=A.dur){if(A.hidden)lostShow(e);e.dkA=null;e.dkCd=A.sig?1.4:.7}}}
function ai(e,dt,d,slow){if(e.dkHalf===undefined)e.dkHalf=0;
 if(e.dkA)return;
 e.dkCd=(e.dkCd||0)-dt;
 if(e.dkSh&&time>=e.dkSh){e.dkSh=0;delete e.st.shield}else if(e.dkSh&&!e.st.shield){e.dkSh=0;e.down=Math.max(e.down||0,2.2);toast('🍃 古森結界被打破了！'+e.d.n+'倒地 2 秒！',2200)}else if(e.dkSh)e.hp=Math.min(e.mh,e.hp+e.mh*.004*dt);
 const ti=nearIdx(e.x,e.y);if(ti<0)return;const p=heroPos(ti),dd=dist(e.x,e.y,p.x,p.y);
 if(e.dkCd<=0&&!buBusy()&&((e.en||0)>=BEN_MAX||(!e.dkHalf&&e.hp<=e.mh*.5))){buLockNow();sig(e);return}
 if(e.dkCd<=0){const c=[],ok=m=>!sealed(e,m)&&(e.dkC[m]||0)<=time;
  if(ok('claw')&&dd<140)c.push(['claw',5]);if(ok('tail')&&dd<185)c.push(['tail',3]);if(ok('breath')&&dd<320)c.push(['breath',3]);if(ok('roar'))c.push(['roar',1]);
  if(ok('homing'))c.push(['homing',2]);if(ok('grab')&&dd<220&&aliveIdx().length)c.push(['grab',2]);if(ok('flight')&&e.hp<e.mh*.92)c.push(['flight',1.6]);if(ok('ripple')&&dd<280)c.push(['ripple',2]);if(ok('dash')&&dd>130)c.push(['dash',2]);
  if(c.length){let s=c.reduce((a,b)=>a+b[1],0)*Math.random(),m=c[0][0];for(const q of c){s-=q[1];if(s<=0){m=q[0];break}}e.dkC[m]=time+CDS[m]*(.85+Math.random()*.3);
   switch(m){case 'claw':doClaw(e,ti);break;case 'tail':doTail(e);break;case 'breath':doBreath(e,ti);break;case 'roar':doRoar(e);break;case 'homing':doHoming(e,0);break;case 'grab':doGrab(e,0)||doRoar(e);break;case 'flight':doFlight(e,0);break;case 'ripple':doRipple(e,0);break;case 'dash':doDash(e,0,ti);break}return}}
 if(dd>110){const ox=e.x,oy=e.y;moveTo(e,p.x,p.y,e.d.mv*slow*dt);e.dkMv=Math.hypot(e.x-ox,e.y-oy)>.1?.15:Math.max(0,(e.dkMv||0)-dt)}else e.dkMv=Math.max(0,(e.dkMv||0)-dt);
 if(Math.abs(p.x-e.x)>14)e.face=p.x>=e.x?1:-1}
function rowOf(e0,e){const A=e0.dkA;
 if(A){const r=ROWS[A.anim]!=null?ROWS[A.anim]:0;const f=A.fr!=null?A.fr:Math.min(5,Math.floor(A.t/A.dur*6));return [r,f]}
 if(e.hurt>0)return [14,Math.max(0,Math.min(5,Math.floor((.18-e.hurt)/.03)))];
 if(e.down>0||CTRL.some(k=>e.st[k]))return [14,2];
 if(e0.dkMv>0)return [1,Math.floor(time*8+(e.bob||0))%6];
 return [0,Math.floor(time*6+(e.bob||0))%6]}

/* ---- 75% 援軍、勝利 ---- */
function reinfTick(){const e=S0.bossX;if(!e||!e.dk8||e.hp<=0||e.dkReinf||e.hp>e.mh*.75||!S0.bt)return;e.dkReinf=1;
 const D=S0.dk,R=rmBy('dragon'),rg=TREE2K[S0.tree]===D.k?S0.tree:KINGS[D.k].region,tr=(TREES[rg]&&TREES[rg].mob)?TREES[rg]:(TREES[S0.tree]||TREES.bamboo);
 const pool=[...new Set(tr.mob)].filter(k=>MD[k]&&!MD[k].boss&&k!=='mimic').sort((a,b)=>MD[b].hp*MD[b].atk-MD[a].hp*MD[a].atk);const ty0=pool[0]||'goblin',ty1=(tr.el&&MD[tr.el])?tr.el:(pool[1]||ty0);
 const lines=REINF[rg==='banyan'?'bamboo':rg]||REINF.bamboo;let mx=0;try{if(!L._lo)mzLoCalc();mx=Math.max(0,...L.rooms.map(m=>m.lo|0))}catch(_){}const v0=S0.vLo;S0.vLo=mx;
 try{RD[D.k].reinforcements.forEach((c,j)=>{const p=W2(R,c),m=spawnEnemy(j?ty1:ty0,p.x,p.y,j?1:0,-9);m.dkAdd=1;m.awake=1;m.room=-9;btJoin(m);fx({k:'ring',x:p.x,y:p.y-20,r:46,c:j?'#ffd54a':'#fff'});try{ui20('smoke',p.x,p.y-24,1.15)}catch(_){}setTimeout(()=>sayD(m,lines[j],3.2),j*700)})}finally{S0.vLo=v0}
 roarSnd(.7);toast('📣 '+e.d.n+'叫來了護駕的手下！',2400)}
function finish(e){const D=S0.dk,K=KINGS[e.ty];releaseAll();S0.bossX=null;try{$('boss').style.display='none'}catch(_){}
 for(const x of S0.ens)if(x.dkAdd&&x.hp>0){x.hp=0;x.hidden=1;fx({k:'poof',x:x.x,y:x.y-20,c:'#fff'})}
 advSfx('sfx-wb-boss-down',.9);shake=Math.max(shake,16);D.st=4;L.objs.forEach(o=>{if(o.k==='dk8g')o.gone=1});
 if(D.test){banner('🧪 測試：'+K.n+'倒下了','測試入口不發放任何獎勵');setTimeout(()=>{if(S0&&S0.dk===D)testExit()},2600);return}
 const drops=[];const kc=Math.round(bossKc(e.lv,TREE)*1.5);S0.F.kc+=kc;drops.push('知識幣 +'+Math.round(kc*ringRw()));
 const g=Math.random()<.6?gearDrop('boss'):null;if(g)drops.push(g.rn+'・'+g.n);
 const base=.08+.04*(D.br|0);   /* 杏花妖：10%×11 種隨機一種(單一至寶約 0.9%)；龍王：自己的至寶 8%，每破壞一個部位 +4%(最多 36%) */
 if(S0.mp===1){if(WH_ON&&TRE[K.tre]&&!S0.trl&&Math.random()<luckChance(base)){drops.push('💎 至寶掉落！');advSfx('sfx-medal-unlock',.8);setTimeout(()=>{try{if(S0&&S0.dk===D&&!S0.trl)trlStart(K.tre,null)}catch(err){console.error('[dk8]',err)}},2200)}}   /* ★ 12-27 連線：和 BOSS 至寶一樣，全隊按需求／放棄擲骰 */
 else if(WH_ON&&TRE[K.tre]&&!treOwned(K.tre)&&Math.random()<luckChance(base)){const t=treNew(K.n,K.tre);(S0.treBag||=[]).push(t);drops.push('至寶・'+t.n);advSfx('sfx-medal-unlock',.8)}
 {const rl=()=>{const p=Math.random();return p<.5?1:p<.85?2:3},rs=[3,rl(),rl()];rs.forEach((rr,i)=>{L.objs.push({k:'chest',rar:rr,x:e.x+(i-1)*T*1.4,y:e.y+(i===1?T*.6:0),lock:0,dkV:1});fx({k:'ring',x:e.x+(i-1)*T*1.4,y:e.y,r:50,c:RAR[rr].c})});drops.push('寶箱 ×3')}
 banner(K.n+'倒下了！',drops.join('　'));}
function retreat(){const D=S0.dk;if(!D)return;releaseAll();for(const x of S0.ens)if(x.dkAdd&&x.hp>0){x.hp=0;x.hidden=1}S0.bossX=null;try{$('boss').style.display='none'}catch(_){}
 if(D.test){setTimeout(()=>{if(S0&&S0.dk===D)testExit()},900);return}
 if(D.st===1&&D.in){D.in=0;S0.sched.push({t:.7,f:()=>{backTo(D.ret,'dragon');toast('退出了龍王巢穴。龍王回到沉睡，下次進去要重新答五題。',3200)}})}}
function wipeDo(){try{endBattle('esc')}catch(e){}S0.team.forEach((t,i)=>{reviveHero(t);t._down=0;t.st={};t.hp=t.mh;t.dkGrab=0;t.dkLost=0;if(t.port===1e9)t.port=0});try{const nx=S0.team.findIndex(t=>t.alive);if(nx>=0&&nx!==S0.ai)switchTo(nx,1)}catch(e){}
 try{buildTeamHud()}catch(e){}banner('大家都累倒了…','已退回龍王巢穴外，全員回滿血。想再挑戰要重新答五題。')}

/* ---- 畫面 ---- */
const ORB={};function orbSpr(c){let s=ORB[c];if(s)return s;s=ORB[c]=document.createElement('canvas');s.width=s.height=48;const g=s.getContext('2d'),z=g.createRadialGradient(24,24,0,24,24,24);z.addColorStop(0,'#fff');z.addColorStop(.3,c);z.addColorStop(1,c+'00');g.fillStyle=z;g.fillRect(0,0,48,48);return s}
function fxP(A){if(!A)return 0;const r=A.fxP;if(r)return Math.max(0,Math.min(1,(A.t-r[0])/(r[1]-r[0])));return Math.max(0,Math.min(1,A.t/A.dur))}
function lowQ(){try{return (typeof MZQ==='number'&&MZQ<1)||S0.team.length>=3}catch(e){return false}}
function dfx(e,layer){const A=e.dkA,K=KINGS[e.ty];if(!window.dragonFX)return;const s=sc(e),f=fxFace(e),low=lowQ();
 const run=(a,p,o)=>{try{window.dragonFX(ctx,Object.assign({x:e.x,y:e.y,scale:s,face:f,p,t:time,action:a,color:K.c,layer,low},o||{}))}catch(err){}};
 if(A&&!A.hidden&&FXA[A.anim]&&!(A.anim==='flight'&&A.ph!=='up'&&A.ph!=='land')){let o={};if(A.aim)o={tx:(A.aim.x-e.x)/(s*f),ty:(A.aim.y-e.y)/s};if(A.anim==='homing')o.count=Math.min(10,A.cnt||7);if(A.grab&&A.ph==='hold'){const p=heroPos(A.ti);if(p)o={tx:(p.x-e.x)/(s*f),ty:(p.y-e.y)/s}}
  if(A.anim!=='portal')run(FXA[A.anim],A.grab&&A.ph==='hold'?.75:fxP(A),o)}
 if(e.dkSh&&e.st.shield&&(!A||A.anim!=='shield'))run('shield',.5);
 if(layer===1){const P=S0.dkPortal;if(P){try{window.dragonFX(ctx,{x:P.x,y:P.y,scale:.62,face:1,p:.5,t:time,action:'portal',color:P.c,tx:0,ty:0,layer:1,low})}catch(err){}}
  const O=S0.dkOrbs;if(O&&O.length){ctx.save();ctx.globalCompositeOperation='lighter';for(const b of O){ctx.drawImage(orbSpr(b.c),b.x-18,b.y-18,36,36)}ctx.restore()}
  if(A&&A.rings){ctx.save();ctx.strokeStyle=K.c;ctx.lineWidth=5;for(const R of A.rings){if(!R.r||R.r>360)continue;ctx.globalAlpha=Math.max(0,1-R.r/380);if(window.Area1220&&Area1220.ringAt&&Area1220.ringAt(ctx,R.x,R.y,R.r,1,K.c,1))continue;ctx.beginPath();ctx.ellipse(R.x,R.y,R.r,R.r,0,0,7);ctx.stroke()}ctx.restore()}   /* ★ 12-23 擴散環改柔光環貼圖 */}}
/* ★ 12-23 老師「醜醜的特效」：部位標記原本是灰色叉叉＋光禿禿的圓弧→水晶準星徽章(深色底、柔光寶石、圓頭血量環)，打壞的部位改畫碎裂水晶。底圖每種顏色只畫一次。 */
const PSPR={};function partSpr(c,br){const k=c+(br?'x':'');let s=PSPR[k];if(s)return s;s=PSPR[k]=document.createElement('canvas');s.width=s.height=108;const q=s.getContext('2d');q.scale(3,3);q.translate(18,18);q.lineCap=q.lineJoin='round';
 let g=q.createRadialGradient(0,0,0,0,0,17);g.addColorStop(0,'rgba(8,12,28,.84)');g.addColorStop(.6,'rgba(8,12,28,.62)');g.addColorStop(1,'rgba(8,12,28,0)');q.fillStyle=g;q.fillRect(-18,-18,36,36);
 if(!br){q.strokeStyle='rgba(255,255,255,.17)';q.lineWidth=3.4;q.beginPath();q.arc(0,0,9.5,0,7);q.stroke();
  g=q.createRadialGradient(-1,-1.6,0,0,0,5.6);g.addColorStop(0,'#ffffff');g.addColorStop(.42,c);g.addColorStop(1,'rgba(0,0,0,.5)');q.shadowColor=c;q.shadowBlur=14;q.fillStyle=g;q.beginPath();q.moveTo(0,-5.4);q.quadraticCurveTo(1.3,-1.3,4.4,0);q.quadraticCurveTo(1.3,1.3,0,5.4);q.quadraticCurveTo(-1.3,1.3,-4.4,0);q.quadraticCurveTo(-1.3,-1.3,0,-5.4);q.fill()}
 else{q.strokeStyle='rgba(176,190,216,.5)';q.lineWidth=2;for(let i=0;i<4;i++){q.beginPath();q.arc(0,0,9.5,i*1.571+.35,i*1.571+1.15);q.stroke()}
  for(let i=0;i<3;i++){const a=-.6+i*2.09,dx=Math.cos(a)*2.9,dy=Math.sin(a)*2.9;g=q.createLinearGradient(-3,-4,3,4);g.addColorStop(0,'#f1f5ff');g.addColorStop(1,'#5f6c86');q.fillStyle=g;q.save();q.translate(dx,dy);q.rotate(a+.5);q.beginPath();q.moveTo(0,-3.8);q.quadraticCurveTo(2.8,-.6,1.7,3);q.quadraticCurveTo(-.4,1.7,-2.6,2.3);q.quadraticCurveTo(-1.7,-1.5,0,-3.8);q.fill();q.restore()}
  q.fillStyle='#ffffff';q.globalAlpha=.8;for(let i=0;i<5;i++){const a=i*1.257+.3;q.beginPath();q.arc(Math.cos(a)*7.2,Math.sin(a)*7.2,.8,0,7);q.fill()}}
 return s}
function drawParts(e){if(!e.dkP||e.dkHide||!S0.bt)return;ovl(()=>{ctx.save();ctx.lineCap='round';for(const P of e.dkP){const p=partPos(e,P),c=KINGS[e.ty].c,hit=time-(P.hitT||-9)<.4;ctx.globalAlpha=P.br?.7:(hit?1:P.hp<P.mh?.74:.42);   /* ★ 12-23 還沒被打的部位調淡，不要七個徽章一直蓋在龍身上 */
  if(P.br){ctx.drawImage(partSpr(c,1),p.x-18,p.y-18,36,36);continue}
  const z=hit?1.2:1,a0=-Math.PI/2,a1=a0+6.283*Math.max(0,Math.min(1,P.hp/P.mh));ctx.drawImage(partSpr(c,0),p.x-18*z,p.y-18*z,36*z,36*z);
  if(a1>a0+.03){ctx.lineWidth=3.4;ctx.strokeStyle=c;ctx.beginPath();ctx.arc(p.x,p.y,9.5,a0,a1);ctx.stroke();ctx.lineWidth=1.1;ctx.strokeStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(p.x,p.y,10.3,a0,a1);ctx.stroke()}}
  ctx.lineCap='butt';ctx.lineWidth=3;
  const A=e.dkA;if(A&&A.grab&&A.ph==='hold'){const p=partPos(e,{k:'rarm'});ctx.globalAlpha=1;ctx.font='bold 14px '+FNT;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.fillStyle='#ffe27a';txSF('打右腕救人 '+(A.hits|0)+'/20',p.x,p.y-26)}
  if(A&&A.bar){const p=Math.min(1,A.t/5),bw=120,by=e.y-e.d.h-34;ctx.globalAlpha=1;ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(e.x-bw/2-2,by-2,bw+4,8);ctx.fillStyle='#ffec87';ctx.fillRect(e.x-bw/2,by,bw*p,4);ctx.font='bold 13px '+FNT;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.fillStyle='#fff';txSF(KINGS[e.ty].title,e.x,by-5)}
  ctx.restore()})}
/* ★ 12-26 房間左右和上緣慢慢淡出，寬螢幕看到邊界時不再是一條直線切斷 */
const SFT={};function softRoom(n){const im=dimg(n);if(!im)return null;if(SFT[n])return SFT[n];try{const c=document.createElement('canvas'),w=c.width=im.naturalWidth,h=c.height=im.naturalHeight,g=c.getContext('2d'),q=70;g.drawImage(im,0,0);g.globalCompositeOperation='destination-out';for(const [x0,y0,x1,y1,x,y,W,H] of [[0,0,q,0,0,0,q,h],[w,0,w-q,0,w-q,0,q,h],[0,0,0,q,0,0,w,q]]){const d=g.createLinearGradient(x0,y0,x1,y1);d.addColorStop(0,'rgba(0,0,0,1)');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(x,y,W,H)}for(const k in SFT)if(Object.keys(SFT).length>3)delete SFT[k];return SFT[n]=c}catch(e){return im}}
function drawRooms(fg){if(!S0||!S0.dk||!inVault(S0.y))return;const vw=VW/SC,vh=VH/SC;for(const R of rms()){const x0=R.col*CW*T,y0=MH*T;if(x0>cam.x+vw+20||x0+CW*T<cam.x-20)continue;
  const nm='sc_'+R.id+(fg?'_fg':''),im=softRoom(nm);if(im)ctx.drawImage(im,x0,y0,CW*T,CH*T)}}
function drawObj8(o){const g=ctx;if(o.k==='dk8t'||o.k==='dk8s'||o.k==='dk8l'||o.k==='dk8d'||o.k==='dk8c')return tmpDraw(o);if(o.k==='dk8v'){const im=dimg(S0.dkv&&S0.dkv.tm?(S0.dkv.tm===4?'pearl_gate':S0.dkv.tm===3?'drum_gate':S0.dkv.tm===2?'lantern_gate':'temple_gate'):'vault_gate');if(im){const w=150,h=w*im.naturalHeight/im.naturalWidth;g.drawImage(im,o.x-w/2,o.y+10-h,w,h)}return}
 if(o.k==='dk8g'){const D=S0.dk,K=KINGS[D.k];shadow(o.x,o.y,30);try{window.dragonFX(ctx,{x:o.x,y:o.y,scale:.42,face:1,p:.5,t:time,action:'portal',color:K.c,tx:0,ty:-10,layer:1,low:true})}catch(e){}
  g.save();g.font='bold 13px '+FNT;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle=K.c;txSF('🐉 龍王的巢穴',o.x,o.y-78);g.restore();return}
 if(o.k==='dk8x'){g.save();const S=window.SC23,pu=.5+.5*Math.sin(time*3);   /* ★ 12-23 平塗橢圓改成柔光圈＋光環＋短光柱 */
   if(S){S.glow(g,o.x,o.y,34,14,'#ffe9a8',.5+.2*pu,true);S.ring(g,o.x,o.y,28+2*pu,(28+2*pu)*.4,'#ffe9a8',.6+.3*pu,true);S.beam(g,o.x,o.y+2,30,84,'#ffe9a8',.4+.2*pu)}else{g.globalAlpha=.85;g.fillStyle='rgba(255,240,180,.25)';g.beginPath();g.ellipse(o.x,o.y,26,10,0,0,7);g.fill()}
   g.globalAlpha=.95;g.font='bold 12px '+FNT;g.textAlign='center';g.lineWidth=3;g.strokeStyle='#000';g.fillStyle='#ffe9a8';txSF('出口',o.x,o.y-20);g.restore()}}

/* ---- 掛勾(沿用既有函式，包一層) ---- */
{const f=newRun;newRun=function(){const r=f.apply(this,arguments);if(r!==false)try{onNewRun()}catch(e){console.error('[dk8]',e)}return r}}
{const f=blockedP;blockedP=function(x,y,air){if(S0&&S0.dk){const q=rmBlk(x,y,[[-11,-9],[11,-9],[-11,0],[11,0]]);if(q!==null)return q}return f(x,y,air)}}
{const f=blockedE;blockedE=function(x,y,fly,r){if(S0&&S0.dk){r=r||12;const q=rmBlk(x,y,[[-r,-8],[r,-8],[-r,0],[r,0]]);if(q!==null)return q}return f(x,y,fly,r)}}
{const f=bossAI;bossAI=function(e,dt,d,slow){if(e&&e.dk8)return ai(e,dt,d,slow);return f(e,dt,d,slow)}}
{const f=bNew;bNew=function(e){return !!(e&&e.dk8)||f(e)}}
{const f=bmRow;bmRow=function(e0,e){if(e0.dk8)return rowOf(e0,e);return f(e0,e)}}
{const f=bossView;bossView=function(e0){if(e0&&e0.dk8)return 0;return f(e0)}}
{const f=drawMDie;drawMDie=function(o){if(!KINGS[o.ty])return f(o);const bm=bmOf(o.ty);if(!bm)return;const p=o.t/o.life,i=Math.min(5,Math.floor(o.t/.16));ctx.save();ctx.globalAlpha=p<.8?1:Math.max(0,1-(p-.8)/.2);shadow(o.x,o.y,62);ctx.translate(o.x,o.y);if(o.face*(-1)<0)ctx.scale(-1,1);bmDraw(bm,o.ty,[15,i],o.dh/1.12);ctx.restore()}}
{const f=drawEnemy;drawEnemy=function(e0){if(!e0||!e0.dk8)return f(e0);try{dfx(e0,0)}catch(err){}if(!e0.dkHide)f(e0);try{dfx(e0,1);drawParts(e0)}catch(err){}}}
{const f=bloomFinish;bloomFinish=function(e){if(e&&e.dk8){try{finish(e)}catch(err){console.error('[dk8]',err)}return}return f(e)}}
{const f=dmgEnemy;dmgEnemy=function(e,amt,o){if(e&&e.dk8&&e.dkHide)return 0;const a=f(e,amt,o);if(e&&e.dk8&&a>0&&!(o&&o.dot))try{partHit(e,a)}catch(err){}return a}}
{const f=endBattle;endBattle=function(kind,rt){const B=S0&&S0.bt,dk=B&&B.ens.find(x=>x.dk8),alive=!!(dk&&dk.hp>0);const r=f.apply(this,arguments);if(dk){try{if(alive)retreat();else releaseAll()}catch(err){console.error('[dk8]',err)}}return r}}
{const f=bossWipe;bossWipe=function(){if(S0&&S0.bt&&S0.bt.ens.some(x=>x.dk8&&x.hp>0)){S0.dkWipe=1;return true}return f()}}
{const f=angelBack;angelBack=function(boss){if(S0&&S0.bt&&S0.bt.ens.some(x=>x.dk8&&x.hp>0)){wipeDo();try{toast('小天使：'+angSay('ng'),3600)}catch(e){}return}return f(boss)}}
{const f=mimRect;mimRect=function(e){if(e&&e.dkR)return e.dkR;return f(e)}}
{const f=mzWind;mzWind=function(c){try{drawRooms(0)}catch(e){}return f(c)}}
{const f=drawCanopies;drawCanopies=function(a,b,c,d){const r=f(a,b,c,d);try{drawRooms(1)}catch(e){}return r}}
{const f=drawPlayer;drawPlayer=function(){if(S0&&S0.dkHideMe)return;return f.apply(this,arguments)}}
{const f=drawObj;drawObj=function(o){if(o&&/^dk8/.test(o.k||''))return drawObj8(o);return f(o)}}
{const f=actLabel;actLabel=function(o){if(o&&o.k==='dk8g')return '進入龍王的巢穴';if(o&&o.k==='dk8v')return S0.dkv&&S0.dkv.st>=3&&!L.objs.some(q=>q.dkV&&q.k==='chest'&&!q.gone&&(rmAt(q.x,q.y)||{}).kind==='vault')?(S0.dkv.tm===4?'蚌殼已睡著':S0.dkv.tm===3?'神社已安靜':S0.dkv.tm===2?'燈火已熄':S0.dkv.tm?'神殿已沉睡':'寶物庫已空'):S0.dkv&&S0.dkv.tm===4?'進入珍珠蚌殼宮':S0.dkv&&S0.dkv.tm===3?'進入火山太鼓神社':S0.dkv&&S0.dkv.tm===2?'進入燈籠洞窟':S0.dkv&&S0.dkv.tm?'進入四象神殿':'進入沙漠寶物庫';if(o&&o.k==='dk8l')return '碰一下'+LMP[o.ti].n;if(o&&o.k==='dk8d')return '敲'+DRM[o.ti].n;if(o&&o.k==='dk8c')return S0.dkv&&S0.dkv.st===2&&S0.dkv.ph==='in'?'打開這個蚌殼':'大蚌殼';if(o&&o.k==='dk8s'&&S0.dkv&&S0.dkv.tm===4)return S0.dkv.st===2&&S0.dkv.ph==='idle'?'開始第 '+(S0.dkv.rd+1)+' 回合':'中央的石頭';if(o&&o.k==='dk8s'&&S0.dkv&&S0.dkv.tm===3)return S0.dkv.st===2&&S0.dkv.ph==='idle'?'開始第 '+(S0.dkv.rd+1)+' 回合':'中央的石頭';if(o&&o.k==='dk8s'&&S0.dkv&&S0.dkv.tm===2)return S0.dkv.st===2?(S0.dkv.ph==='in'?'還可以碰 '+S0.dkv.left+' 次':'開始第 '+(S0.dkv.rd+1)+' 回合'):'中央的石頭';if(o&&o.k==='dk8t')return '敲響'+TOT[o.ti].n+'圖騰';if(o&&o.k==='dk8s')return S0.dkv&&S0.dkv.st===2?(S0.dkv.ph==='in'?'再看一次順序':'開始第 '+(S0.dkv.rd+1)+' 回合'):'太陽石板';if(o&&o.k==='dk8x')return S0.bt?'戰鬥中':'離開';return f(o)}}
{const f=interact;interact=function(){const o=near;if(o&&/^dk8/.test(o.k||'')){if(paused)return;if(isG()){window.__mzMP?.field?.(o.k,o.x,o.y);return}if(o.k==='dk8g')return enterDragon(o);if(o.k==='dk8l')return lmpHit(o);if(o.k==='dk8d')return drmHit(o);if(o.k==='dk8c')return pclHit(o);if(o.k==='dk8v')return enterVault();if(o.k==='dk8t')return tmpHit(o);if(o.k==='dk8s')return tmpStart();if(o.k==='dk8x')return leaveRoom(o.rm);return}return f()}}
{const f=folAI;folAI=function(h){if(h&&(h.dkGrab||h.dkLost))return;return f.apply(this,arguments)}}
{const f=gainSeed;gainSeed=function(){if(S0&&S0.dk&&S0.dk.test)return;return f.apply(this,arguments)}}
{const f=lvGain;lvGain=function(e){if(S0&&S0.dk&&S0.dk.test)return;return f(e)}}
{const f=recoverVault;recoverVault=function(){const keep=[];if(S0&&S0.dk){for(const o of [...L.objs,...S0.ens])if(o.dkV||o.dkAdd||/^dk8/.test(o.k||''))keep.push([o,o.x,o.y])}
 const inR=S0&&S0.dk&&rmAt(S0.x,S0.y);f();keep.forEach(([o,x,y])=>{o.x=x;o.y=y});
 if(S0&&S0.dk){for(const e of S0.ens)if(e.dkAdd)e.hp=0;S0.dkOrbs=[];S0.dkPortal=null;S0.team.forEach(t=>{t.dkGrab=0;if(t.dkLost){t.dkLost=0;if(t.port===1e9)t.port=0}});
  if(inR){const ret=inR.kind==='vault'?S0.dkv&&S0.dkv.ret:S0.dk.ret;if(inR.kind==='dragon'){S0.dk.in=0}else if(S0.dkv)S0.dkv.in=0;if(ret)backTo(ret)}}}}
{const f=update;update=function(dt){f(dt);if(!S0||!S0.dk)return;try{
  if(S0.dkWipe){S0.dkWipe=0;wipeDo()}
  if(isG()){guestTick(dt);return}
  const D=S0.dk;if(D.go&&!paused&&!S0.bt){const m=$('modal');D.goT=(D.goT||0)+dt;if((!m||m.style.display!=='flex')&&(!mpNotReady()||D.goT>25)){D.go=0;D.st=1;D.goF=1;enterDragon();D.goF=0}}
  cd3Tick(dt);if(S0.bt)actTick(dt);quizGuard(dt);trigTick();msgTick();orbTick(dt);portalTick(dt);lostTick();reinfTick();vaultTick();if(!paused)tmpTick(dt);
 }catch(e){console.error('[dk8]',e)}}}
{const f=title;title=function(){const r=f.apply(this,arguments);try{addTestBtn()}catch(e){}return r}}
function addTestBtn(){if(OFF)return;const tS=$('tS');if(!tS||tS.hidden||$('dk8T'))return;const b=document.createElement('button');b.id='dk8T';b.textContent='🐉 測試龍王戰';tS.parentNode.insertBefore(b,tS);
 b.onclick=()=>{let box=$('dk8Pick');if(box){box.remove();return}box=document.createElement('div');box.id='dk8Pick';box.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2000;background:#fffaf0;border:3px solid #7a4a1a;border-radius:14px;padding:14px;max-width:92vw;box-shadow:0 10px 40px rgba(0,0,0,.5);font:600 15px system-ui,sans-serif;color:#3a2a10';
  box.innerHTML='<b style="font-size:18px">🐉 測試龍王戰</b><p style="margin:4px 0 8px;font-size:13px">選一隻龍王直接進巢穴(仍要答五題)。龍王 Lv＝隊伍平均＋10。<b style="color:#b3261e">測試入口不發放任何正式獎勵</b>，結束後回到種子選單。</p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'+KIDS.map(k=>'<button data-k="'+k+'" style="padding:6px 4px;border-radius:10px;border:2px solid '+KINGS[k].c+';background:#fff;cursor:pointer"><img src="'+IMGB+'icon_'+k+'.webp?v='+DKV+'" style="width:56px;height:56px;image-rendering:pixelated;transform:scaleX(-1);display:block;margin:0 auto" alt=""><small>'+KINGS[k].world+'</small><br>'+KINGS[k].n+'</button>').join('')+'</div><div style="text-align:right;margin-top:8px"><button id="dk8PickX">取消</button></div>';
  document.body.appendChild(box);$('dk8PickX').onclick=()=>box.remove();
  box.querySelectorAll('button[data-k]').forEach(x=>x.onclick=()=>{window.__dk8Pend={k:x.dataset.k};box.remove();tS.click()})}}
/* ===== ★ 12-27 連線同步：隊長那台每次送畫面時附上龍王戰的狀態(招式、部位、追蹤彈、漩渦、隱藏房機關)，隊友那台照著演出；判定和獎勵仍只在隊長那台算 ===== */
const r0=v=>Math.round(v||0),r1=v=>Math.round((v||0)*10)/10;
function netOut(){const D=S0&&S0.dk;if(!D||S0.mp!==1)return '';const V=S0.dkv,n=performance.now(),o={k:D.k,s:D.st,i:D.in?1:0,t:D.test?1:0,g:[r0(D.gx),r0(D.gy)]};
 if(D.st===0&&!D.test)o.h=hintNums();
 if(V)o.v=[V.st|0,V.rd|0,V.miss|0,V.ph||'',V.i|0,V.lit==null?-1:V.lit,V.seq?V.seq.length:0,V.on|0,V.left|0,V.end&&V.st===2?Math.max(0,Math.ceil(V.end-time)):0];if(V&&V.tm>=3)o.v.push(Math.round((V.t||0)*100)/100,V.d||1);
 const e=S0.ens.find(x=>x.dk8&&x.hp>0);
 if(e){const A=e.dkA;o.e=[e.nid||0,e.dkHide?1:0,e.dkSh&&e.st.shield?1:0,e.down>0?1:0,e.dkP.map(p=>p.br?0:Math.max(1,Math.round(p.hp/p.mh*99))).join('.')];
  if(A){const g=A.ti!=null&&S0.team[A.ti];o.a=[A.id|0,A.anim,A.ph||'',r1(A.t),r1(A.dur),A.fr==null?-1:A.fr,A.sig?1:0,A.bar?1:0,A.hidden?1:0,A.grab?1:0,A.hits|0,g?g.seat||A.ti+1:0,A.aim?1:0,r0(A.aim&&A.aim.x),r0(A.aim&&A.aim.y),A.cnt|0,A.fxP?r1(A.fxP[0]):-1,A.fxP?r1(A.fxP[1]):-1];if(A.rings)o.r=A.rings.filter(R=>A.t-R.t0<1.6).map(R=>[r0(R.x),r0(R.y),r1(A.t-R.t0)])}}
 if(S0.dkOrbs&&S0.dkOrbs.length)o.o=S0.dkOrbs.slice(0,10).map(b=>[r0(b.x),r0(b.y),r0(b.vx),r0(b.vy)]);
 const P=S0.dkPortal;if(P)o.p=[r0(P.x),r0(P.y),Math.max(0,Math.ceil(P.end-time))];
 const l=S0.team.filter(t=>t.dkLost).map(t=>t.seat);if(l.length)o.l=l;
 const C=S0.dkCd3;if(C&&C.t>0)o.c=Math.ceil(C.t);
 if(S0.dkMv&&S0.dkMv.length){S0.dkMv=S0.dkMv.filter(q=>n-q[4]<1600);if(S0.dkMv.length){const last={};S0.dkMv.forEach(q=>last[q[0]]=q.slice(0,4));o.m=Object.values(last)}}
 return JSON.stringify(o)}
function netIn(o){if(!isG()||!o||!S0.dk)return;const D=S0.dk;
 if(KINGS[o.k]&&o.k!==D.k){D.k=o.k;const R=rmBy('dragon');if(R){R.id=o.k;carve(R)}}
 D.st=o.s|0;D.in=o.i?1:0;D.test=o.t?1:0;if(Array.isArray(o.g)){D.gx=+o.g[0]||0;D.gy=+o.g[1]||0}if(Array.isArray(o.h))S0.dkH=o.h.map(x=>x|0);
 if(D.st===1&&!D.pre){D.pre=1;try{bmOf(D.k);dimg('sc_'+D.k);dimg('sc_'+D.k+'_fg');dimg('icon_'+D.k)}catch(e){}}
 const V=S0.dkv;if(V&&Array.isArray(o.v)){const v=o.v,was=V.lit;V.st=v[0];V.rd=v[1];V.miss=v[2];V.ph=String(v[3]);V.i=v[4];V.seq=v[6]?Array(Math.min(9,v[6])).fill(0):null;const chg=(V.on|0)!==(v[7]|0);V.on=v[7]|0;V.left=v[8]|0;if(v[9])V.end=time+v[9];else V.end=0;
  if(V.tm>=3&&v.length>11){if(chg||Math.abs(+v[10]-(V.t||0))>.3)V.t=+v[10]||0;V.d=+v[11]||1}
  if(v[5]>=0&&(v[5]!==was||!(V.litT>0))&&(v[5]!==was||chg)){V.lit=v[5];V.litT=.55;const t=(V.tm===3?DRM:V.tm===2?LMP:TOT)[v[5]],q=L.objs.find(q=>(q.k==='dk8t'||q.k==='dk8l'||q.k==='dk8d')&&q.ti===v[5]);if(t){chvTone(t.f,.5,.2,'triangle');if(q)fx({k:'ring',x:q.x,y:q.y-30,r:52,c:t.c})}}else if(v[5]<0)V.lit=-1}
 const e=o.e&&S0.ens.find(x=>x.hp>0&&KINGS[x.ty]);S0.ens.forEach(x=>{if(KINGS[x.ty]&&x.hp>0)netDrg(x)});
 if(e){e.dkHide=o.e[1]?1:0;e.dkSh=o.e[2]?1:0;if(o.e[2])e.st.shield=e.st.shield||{t:9,v:1};e.down=o.e[3]?.6:0;
  String(o.e[4]).split('.').forEach((q,j)=>{const P=e.dkP[j];if(!P)return;const h=(+q||0)/99*P.mh;if(h<P.hp-.01)P.hitT=time;P.hp=h;if(!+q&&!P.br){P.br=1;const pp=partPos(e,P);fx({k:'ring',x:pp.x,y:pp.y,r:60,c:KINGS[e.ty].c});shake=Math.max(shake,10);advSfx('sfx-explode',.7)}});
  const a=o.a;if(!a)e.dkA=null;else{let A=e.dkA;if(!A||A.id!==a[0]){A=e.dkA={id:a[0],n:a[1],anim:ROWS[a[1]]!=null?a[1]:'idle',t:+a[3]||0,net:1};if(A.anim==='roar'){A.snd=1}}
   if(A.ph!==a[2]&&a[2]==='land'){shake=Math.max(shake,18);advSfx('sfx-earthquake',.8)}
   A.ph=a[2];if(Math.abs((+a[3]||0)-A.t)>.35)A.t=+a[3]||0;A.dur=Math.max(.1,+a[4]||1);A.fr=a[5]<0?null:a[5];A.sig=a[6];A.bar=a[7];A.hidden=a[8];A.grab=a[9];A.hits=a[10];A.ti=S0.team.findIndex(t=>t.seat===a[11]);A.aim=a[12]?{x:a[13],y:a[14]}:null;A.cnt=a[15];A.fxP=a[16]<0?null:[a[16],a[17]];
   A.rings=Array.isArray(o.r)?o.r.map(q=>({x:q[0],y:q[1],t0:A.t-q[2]})):null}}
 S0.team.forEach(t=>{t.dkGrab=0});if(e&&e.dkA&&e.dkA.grab&&e.dkA.ph==='hold'&&S0.team[e.dkA.ti])S0.team[e.dkA.ti].dkGrab=1;
 const c=KINGS[D.k].c;S0.dkOrbs=Array.isArray(o.o)?o.o.map(q=>({x:q[0],y:q[1],vx:q[2],vy:q[3],c})):[];
 S0.dkPortal=Array.isArray(o.p)?{x:o.p[0],y:o.p[1],end:time+o.p[2]+.5,c}:null;
 const ls=Array.isArray(o.l)?o.l:[];S0.team.forEach((t,i)=>{const on=ls.includes(t.seat);if(on){t.dkLost=time+20;if(i!==S0.ai)t.port=1e9}else if(t.dkLost){t.dkLost=0;if(t.port===1e9)t.port=0}});S0.dkHideMe=hero()&&hero().dkLost?1:0;
 {const el=cd3El(),n=o.c|0;if(n>0){if(S0.dkCdN!==n){S0.dkCdN=n;el.style.fontSize='120px';el.textContent=String(n);el.style.display='block';try{sfx('swing')}catch(_){}}}else if(S0.dkCdN){S0.dkCdN=0;el.textContent='開戰！';el.style.fontSize='84px';setTimeout(()=>{if(!(S0&&S0.dkCdN))el.style.display='none'},700)}}
 if(Array.isArray(o.m)){const me=hero();for(const [st,id,x,y] of o.m)if(me&&me.seat===st&&id>(S0.dkMvS|0)&&Number.isFinite(x)&&Number.isFinite(y)){const far=dist(S0.x,S0.y,x,y)>300;S0.dkMvS=id;if(far)landHero({x,y});setPos(x,y);S0.iv=Math.max(S0.iv||0,far?1:.15);if(far)S0.trail=[]}}}
function netDrg(e){if(e.dk8)return;e.dk8=1;e.secretX=1;e.dkP=PARTS.map(q=>({k:q.k,n:q.n,seal:q.seal,sn:q.sn,mh:1,hp:1,br:0}))}
function guestTick(dt){msgTick();vaultTick();const V=S0.dkv;if(V&&V.tm)tmpTick(dt);
 for(const e of S0.ens){if(!e.dk8||e.hp<=0)continue;const mv=e.tx!==undefined&&Math.hypot(e.tx-e.x,e.ty2-e.y)>3;e.dkMv=mv?.15:Math.max(0,(e.dkMv||0)-dt);const A=e.dkA;if(!A)continue;A.t=Math.min(A.dur,A.t+dt);
  if(A.rings){const sp=A.sig?320:260;for(const R of A.rings)R.r=(A.t-R.t0)*sp}
  if(!A.h&&A.t>=(A.fxP?A.fxP[0]:.45)&&!A.grab&&A.anim!=='flight'){A.h=1;shake=Math.max(shake,A.bar?0:9);if(A.anim==='roar')roarSnd(.9);else if(A.anim==='breath'||A.anim==='dash')advSfx('sfx-explode',.5);else if(A.anim==='stomp')advSfx('sfx-earthquake',.4)}}
 if(S0.dkOrbs)for(const b of S0.dkOrbs){b.x+=b.vx*dt;b.y+=b.vy*dt}
 const P=S0.dkPortal;if(P){if(time>=P.end)S0.dkPortal=null;else{const h=hero(),d=dist(S0.x,S0.y,P.x,P.y);if(h&&h.alive&&!h.dkLost&&!h.dkGrab&&d<250&&d>10){const a=Math.atan2(P.y-S0.y,P.x-S0.x),v=95*dt*(1.3-d/250);pushHero(Math.cos(a)*v,Math.sin(a)*v)}}}
 if(hero()&&hero().dkLost)hero().st.stun={t:.4,max:1}}
/* 隊長離線換人：巢穴裡打到一半的龍王收掉，大家回到入口，可以重新挑戰 */
function takeOver(){const D=S0.dk,V=S0.dkv;if(!D)return;const was=S0.ens.some(e=>e.dk8&&e.hp>0),inR=rmAt(S0.x,S0.y);S0.ens.forEach(e=>{if(e.dk8||KINGS[e.ty]||inVault(e.y)){e.hp=0;e.hidden=1}});return()=>{
 try{releaseAll()}catch(e){}S0.dkMv=[];S0.dkMvN=1e6;S0.dkCdN=0;cd3El().style.display='none';D.qp=0;D.qk=0;
 if(V&&V.tm&&V.st===2&&V.ph!=='idle'){V.ph='idle';V.seq=null;if(V.tm===2)V.on=31}
 if(inR&&inR.kind==='dragon'){D.in=0;if(D.st===1&&was)toast('換隊長了：龍王回到沉睡，可以重新進去挑戰',3200);if(D.test)testExit();else backTo(null,'dragon')}}}
{const M=window.__mzMP;if(M&&M.eng){M.eng.dkNet=netOut;M.eng.dkSet=netIn;
 {const f=M.eng.msgShow;M.eng.msgShow=function(a){if(a&&a[0]==='dk'){if(isG())gateMsg(String(a[1]),+a[2]||0,+a[3]||0);return}return f.apply(this,arguments)}}
 {const f=M.eng.spawn;M.eng.spawn=function(o){const e=f.apply(this,arguments);if(e&&KINGS[e.ty]){netDrg(e);try{bossDexAdd(e.ty)}catch(_){}}return e}}
 {const f=M.eng.takeover;M.eng.takeover=function(o){let g=null;try{g=takeOver()}catch(e){console.error('[dk8]',e)}const r=f.apply(this,arguments);try{g&&g()}catch(e){console.error('[dk8]',e)}return r}}}}
/* BOSS 房門口的提醒：打倒 BOSS 就會結束這次探險，龍王要先打 */
{const f=bossAsk;bossAsk=function(){const r=f.apply(this,arguments);try{const D=S0.dk;if(D&&!D.test&&!S0.tut&&!OFF&&D.st<=1){const h=hintNums(),p=document.createElement('p');p.style.cssText='margin:6px 0;font-weight:700;color:#7a2ea0';p.textContent=D.st===1?'🐉 龍王的巢穴已經打開，還沒去挑戰！打倒 BOSS 後這次探險就會結束，想挑戰龍王要先去。':'🐉 隱藏的龍王還沒醒來。小怪全部打倒、寶箱全部打開、委託全部做完才會出現（還剩 小怪 '+h[0]+'、寶箱 '+h[1]+'、委託 '+h[2]+'）。';const c=$('mbox').querySelector('.ch');if(c)c.parentNode.insertBefore(p,c)}}catch(e){}return r}}
window.__dk8={KINGS,RD,netOut,netIn,drmHit,drmStart,pclHit,pclStart,pcl:{slot:pclSlot,pc:pclPc,sw:pclSw},lmpHit,lmpStart,lmpSol,counts:()=>[mobN(),chestN(),wqN()],passQuiz,testExit,enterDragon,enterVault,spawnDragon,act:{doRoar,doBreath,doClaw,doTail,doHoming,doGrab,doFlight,doDash,doRipple,doCast,doShield,doPortal,sig},trigTick,mapClear:()=>!liveMobs()&&!chestsLeft()&&wqDone(),releaseAll,rmBy,W2,rmAt};
};
function boot(){if(typeof window.__mzDK8Eval!=='function'){if((boot.n=(boot.n||0)+1)<200)setTimeout(boot,50);return}try{window.__mzDK8Eval('('+SRC.toString()+')()')}catch(e){console.error('[dk8] 載入失敗',e)}}
boot();
})();
