/* ★ 老師 12-29 第六關「珊瑚海底」：
   ①「海底各人有各自氧氣條，缺氧會直接倒下。可吃區域內特定位置間歇性冒出的氣泡來補充氧氣，或是上游到水面上換氣。」＋「參考荒島」(荒島海底洞穴：上限 100、每秒 -1、氣泡柱 poi_bubble)
   ②「海底新增隨機方向洋流，會把玩家強制漂流到隨機位置，可以抓住附近的固定景物防止被漂流。」
   ③「水下區域(需要氧氣)的所有角色跳躍高度提升至2倍可以越過障礙物(同飛行)，升起和掉落速度變慢50%。全水域(水底)區域和陸地區域要有不同的浮力和氧氣設定。」
     水底：扣氧、有氣泡和洋流、跳 2 倍高、上下慢一半、空中可飛越障礙；陸地(有空氣)：氧氣補滿、沒有氣泡和洋流、普通跳躍、不能游泳。分區看 LANDK / LANDS。
   氣泡什麼時候冒、洋流往哪個方向，全部由「海底時鐘 c＋種子 s」算出來，連線時隊長只要傳這兩個數字和大家的氧氣，每台畫面就會一樣。
   扣氧倒下由隊長那台算；漂流和抓住由每個人自己那台算(各自操作自己的角色)。
   在 game.html 主程式區塊裡執行(__mzDK8Eval)。緊急關閉：localStorage mz_oc_off=1 */
(function(){
const SRC=function(){
const OFF=(()=>{try{return localStorage.mz_oc_off==='1'}catch(e){return false}})();if(OFF)return;
const MX=100,DRAIN=1,LOW=30,EAT=50,UPZ=120,UPV=55,BREATH=55;            /* 氣泡一顆 +50；水面換氣每秒 +55(約 2 秒滿) */
const VT=9,VON=4,VR=44;                                                 /* 氣泡：每 9 秒冒 4 秒，走進 44 點內就吃到 */
const CT=28,CWARN=4,CFLOW=6,CV=235,GR=92;                               /* 洋流：每 28 秒一次，預告 4 秒、流動 6 秒；抓得到的距離 92 */
const rnd=(a,b)=>{const v=Math.sin((a+1)*127.1+(b+1)*311.7)*43758.5453;return v-Math.floor(v)};
const st=()=>S0.oc||(S0.oc={c:0,s:1+Math.floor(Math.random()*997)});
const on=()=>!!S0&&TREE==='ocean'&&!!L&&!S0.tut&&!drillKey&&!S0.won&&!S0.dead;
const dry=()=>!!(window.__dk8In&&window.__dk8In());                       /* 龍王巢穴、珍珠蚌殼宮：裡面有空氣 */
const LANDK=new Set(['start','shop']),LANDS=new Set(['ocean5']);             /* 陸地：起點、商店、海底神殿(ocean5) */
const landM=m=>!!m&&(LANDK.has(m.kind)||LANDS.has(m.sc)&&m.kind!=='boss');
const landAt=p=>dry()||!p||landM(roomOf(p.x,p.y-4));
const wet=p=>on()&&!landAt(p);
const body=(t,i)=>i===S0.ai?S0:t.ps;
/* ---------- 氣泡點：每一區固定 3 個，彼此盡量分散 ---------- */
const VC=new Map();
function vents(m){
 if(!m||!m.sc||landM(m)||!/^ocean\d$/.test(m.sc))return [];const key=L;let c=VC.get(key);if(!c){VC.clear();VC.set(key,c={})}
 const id=m.rx+'_'+m.ry;if(c[id])return c[id];
 const cx=(m.rx+.5)*CW*T,cy=(m.ry+.5)*CH*T;let out=[];
 for(const [sx,sy,gap,mid] of [[34,24,2.4,1.3],[20,14,2,1],[8,6,1.7,.5]]){                                                               /* 走道寬的區放寬鬆一點；窄的區逐級放寬，每區至少湊到 3 個(真的太小才會少於 3) */
  const ok=(x,y)=>[[0,0],[-sx,0],[sx,0],[0,-sy],[0,sy]].every(([a,b])=>Realms.maskSnap(TREE,m,x+a,y+b,T,1)===null),C=[];
  try{for(let y=1.8;y<CH-1.2;y+=.5)for(let x=1.8;x<CW-1.6;x+=.5){const X=(m.rx*CW+x)*T,Y=(m.ry*CH+y)*T;if(dist(X,Y,cx,cy)>=T*mid&&ok(X,Y))C.push({x:X,y:Y})}}catch(e){return []}
  if(!C.length)continue;
  if(!out.length){let b=C[0],bd=-1;for(const p of C){const d=dist(p.x,p.y,cx,cy);if(d>bd&&d<T*4.6){bd=d;b=p}}out.push(b)}                /* 離正中央遠一點：正中央常放寶箱、祭壇 */
  while(out.length<3){let q=null,qd=T*gap;for(const p of C){const d=Math.min(...out.map(o=>dist(o.x,o.y,p.x,p.y)));if(d>qd){qd=d;q=p}}if(!q)break;out.push(q)}
  if(out.length>2)break}
 return c[id]=out.map((p,i)=>({x:p.x,y:p.y,i,k:m.rx*31+m.ry*7+i}))}
const ventT=v=>{const c=st().c+v.i*VT/3+(v.k%5)*.6;return {n:Math.floor(c/VT),t:c%VT}};
const ventOn=v=>{const q=ventT(v);return q.t<VON?q:null};
/* ---------- 洋流 ---------- */
function cur(){const c=st().c,n=Math.floor(c/CT),t=c-n*CT-(CT-CWARN-CFLOW);if(t<0)return null;return {n,ph:t<CWARN?'warn':'flow',t:t<CWARN?t:t-CWARN,left:t<CWARN?CWARN-t:CWARN+CFLOW-t}}
function curA(q){return rnd(st().s+q.n*13,0)*6.2832}                       /* 預告的方向＝一開始的方向 */
function flowA(q){const k=Math.floor(q.t/1.5);let a=curA(q);for(let i=1;i<=k;i++)a+=(rnd(st().s+q.n*13,i)-.5)*3.4;return a}   /* 每 1.5 秒亂轉一次 ⇒ 最後漂到哪裡每次都不同 */
const ARW=['→','↘','↓','↙','←','↖','↑','↗'],arw=a=>ARW[((Math.round(a/(Math.PI/4))%8)+8)%8];
/* 抓得到的固定景物：場景裡會擋住人的大石、珊瑚、柱子(遮擋資料)＋寶箱、石碑、攤位這些不會動的東西 */
const AC={};
function pieces(m){const i=+m.sc.slice(5);if(AC[i])return AC[i];const f=window.MZ_RL3D?.ocean?.[i]?.f;if(!f)return [];return AC[i]=f.map(s=>{const [p,b]=String(s).split('|'),n=p.trim().split(/\s+/).map(Number);let a=1e9,z=-1e9;for(let j=0;j<n.length;j+=2){a=Math.min(a,n[j]);z=Math.max(z,n[j])}return {l:a/100,r:z/100,y:+b/100}})}
const FIX=new Set(['chest','stele','shop','npc','sign','rune','weak','altar','portal']);
function anchor(x,y){const m=roomOf(x,y-4);if(!m||!m.sc||!/^ocean\d$/.test(m.sc))return null;const w=CW*T,h=CH*T,ox=m.rx*w,oy=m.ry*h;let b=null,bd=GR;
 for(const p of pieces(m)){const px=clamp(x,ox+p.l*w,ox+p.r*w),py=oy+p.y*h,d=dist(x,y,px,py);if(d<bd){bd=d;b={x:px,y:py}}}
 for(const o of L.objs){if(o.gone||!FIX.has(o.k))continue;const d=dist(x,y,o.x,o.y);if(d<bd){bd=d;b={x:o.x,y:o.y}}}
 return b}
const calm=p=>{const m=roomOf(p.x,p.y-4);return dry()||!m||landM(m)||m.kind==='boss'||m.kind==='start'||m.kind==='vault'||readingQuestion()};   /* 起點、BOSS 房、讀題時沒有洋流 */
function drift(q,dt){const a=flowA(q),k=Math.min(1,q.t/.5,q.left/.4+.2),v=CV*k*dt,n=Math.max(1,Math.ceil(v/6)),r0=roomOf(S0.x,S0.y-4);
 for(let i=0;i<n;i++){const x=S0.x,y=S0.y;tryMove(Math.cos(a)*v/n,Math.sin(a)*v/n);if(S0.bt)btClamp(S0.bt,S0,16);if(roomOf(S0.x,S0.y-4)!==r0){S0.x=x;S0.y=y;break}}}   /* 不會被沖到隔壁區 */
let GRB=0,said=-1,flowN=-1,DRF=0;
function drop(){GRB=0}
function curTick(dt){const q=cur(),h=hero();DRF=0;
 if(!q||dry()){if(GRB)drop();return}
 const quiet=!h||!h.alive||h.inTea||calm(S0);
 if(q.ph==='warn'){if(said!==q.n&&!quiet){said=q.n;toast('🌊 洋流要來了 '+arw(curA(q))+'　快靠近大石頭或珊瑚，按「抓住」！',3600);try{advSfx('sfx-windchime',.6)}catch(e){}}}
 else if(flowN!==q.n&&!quiet){flowN=q.n;if(!GRB)toast('🌊 被洋流沖走了！靠近大石頭、珊瑚可以按「抓住」',2400);try{fileSfx('../minigame/audio/海浪聲.mp3',.5);}catch(e){}}
 if(GRB&&(S0.roll>0||S0.air>0||ctrlLocked(h)||dist(S0.x,S0.y,GRB.sx,GRB.sy)>40))drop();
 if(q.ph!=='flow')return;
 if(!quiet&&!GRB&&!S0.leap&&!(S0.fly>0)){DRF=1;drift(q,dt)}
 if(S0.mp!==2)S0.team.forEach((t,i)=>{if(i===S0.ai||!t.alive||t.port||t.net||t.inTea||!t.ps||t.ocUp||GRB&&dist(t.ps.x,t.ps.y,S0.x,S0.y)<230||calm(t.ps))return;withActor(i,()=>drift(q,dt))})}   /* 電腦隊友：你有抓住時，旁邊的隊友也會跟著抓好 */
function grab(){if(GRB){drop();addTxt(S0.x,S0.y-104,'放開','#cfe9ff');return}const a=anchor(S0.x,S0.y);if(!a)return;GRB={sx:S0.x,sy:S0.y};S0.moving=0;S0.face=a.x>=S0.x?1:-1;addTxt(S0.x,S0.y-104,'✊ 抓緊了！','#ffe066');try{advSfx('sfx-gentle',.6)}catch(e){}}
{const f=findNear;findNear=function(){if(on()&&!dry()&&hero()?.alive){const q=cur();if(q&&!calm(S0)&&S0.air<=0){if(GRB)return {k:'ocG',x:S0.x,y:S0.y};const a=anchor(S0.x,S0.y);if(a)return {k:'ocG',x:S0.x+(a.x-S0.x)*.6,y:S0.y+(a.y-S0.y)*.6}}}return f.apply(this,arguments)}}
{const f=actLabel;actLabel=function(o){return o&&o.k==='ocG'?(GRB?'放開':'✊ 抓住'):f.apply(this,arguments)}}
{const f=interact;interact=function(){if(near&&near.k==='ocG'){if(!paused&&!readingQuestion())grab();return}return f.apply(this,arguments)}}
{const f=walkRate;walkRate=function(h){const v=f.apply(this,arguments);return ACT===null&&on()&&h===hero()?(GRB?0:DRF?v*.3:v):v}}       /* 被沖走時幾乎划不動；抓住時停在原地 */
/* ---------- 按住跳躍：一路往上游到水面 ---------- */
let HOLD=0,HT=0,JP=null;
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!HOLD){HOLD=1;HT=0}});
addEventListener('keyup',e=>{if(e.code==='Space')HOLD=0});addEventListener('blur',()=>{HOLD=0;JP=null});
{const b=$('bJump');if(b){b.addEventListener('pointerdown',e=>{HOLD=1;HT=0;JP=e.pointerId});for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{if(JP===e.pointerId){JP=null;HOLD=0}},true)}}
/* 目前的角色(S0 或 withActor 裡的隊友)往上／往下一格；回傳 true＝還在水中 */
function swim(h,want,dt){if(want){if(!h.ocUp){h.ocUp=1;S0.roll=0;S0.guard=0;S0.chg=null}h.ocZ=Math.min(UPZ,(h.ocZ||S0.z||0)+UPV*dt)}else h.ocZ=Math.max(0,(h.ocZ||0)-UPV*dt);
 h.ocJ=1;
 if(h.ocZ>0){S0.z=h.ocZ;S0.air=.4;S0.airMax=.55;S0.j2=0;S0.jm=1;return true}
 h.ocUp=0;h.ocZ=0;S0.z=0;S0.air=.001;return false}
function meSwim(dt){const h=hero();if(!h)return;if(HOLD)HT+=dt;const can=h.alive&&!h.inTea&&!ctrlLocked(h)&&!S0.leap&&!(S0.fly>0)&&!readingQuestion();
 if(h.ocUp){if(!h.alive||S0.fly>0){h.ocUp=0;h.ocZ=0;return}if((h.ox??MX)>=MX&&h.ocZ>=UPZ)HOLD=0;swim(h,HOLD&&can&&wet(S0),dt)}                      /* 吸飽氣就自動沉下去，不能一直躲在水面 */
 else if(HOLD&&HT>.22&&S0.air>0&&can&&wet(S0))swim(h,1,dt)}
/* ---------- 水中的浮力：跳 2 倍高、上下速度慢一半(高 2 倍×慢一半＝在空中的時間 4 倍)、空中越過障礙物(同飛行) ---------- */
let JN=0;                                                               /* 玩家在水裡跳了幾次：電腦隊友看到就跟著跳 */
{const f=doJump;doJump=function(){const h=hero(),a0=S0.air;f.apply(this,arguments);
 if(!h||S0.fly>0||!(S0.air>a0)||!wet(S0))return;if(!(a0>0)||!S0.flyOk)S0.flyOk={x:S0.x,y:S0.y};S0.jm=(S0.jm||1)*2;S0.air*=4;S0.airMax=S0.air;h.ocJ=1;{const x=S0.x,y=S0.y,z=feet(S0);fxAdd('oc_swimjump',96,8,12,()=>[x,z-14,y])}if(ACT===null)JN++}}
const over=h=>!!h&&h.ocJ&&S0.air>0&&!(S0.fly>0)&&on();
{const f=tryMove0;tryMove0=function(){if(!over(hero()))return f.apply(this,arguments);S0.fly=1;try{return f.apply(this,arguments)}finally{S0.fly=0}}}
/* 隊友落地：腳下是障礙物就回到最後能站的地方 */
function folLand(h){h.ocJ=0;S0.z=0;S0.air=0;const p=S0.flyOk;S0.flyOk=null;if(p&&blockedP(S0.x,S0.y,0)){S0.x=p.x;S0.y=p.y}S0.gh=hAt(S0.x,S0.y-4)}
{const f=folAI;folAI=function(h,rk,dt){if(on()&&!h.net){if(h.ocUp){S0.moving=0;S0.chant=null;if((h.ox??MX)>=MX||ctrlLocked(h)||!wet(S0))h.ocDn=1;if(!swim(h,!h.ocDn,dt)){h.ocDn=0;folLand(h)}return}
  if(wet(S0)&&(h.ox??MX)<LOW-2+rk*5&&!ctrlLocked(h)&&S0.air<=0&&!(S0.bt?.kb&&!S0.bt.kb.done)){h.ocDn=0;S0.flyOk={x:S0.x,y:S0.y};swim(h,1,dt);return}               /* 電腦隊友自己會浮上去換氣，三個人錯開 */
  if(h.ocN!==JN){if(h.ocN===undefined||S0.bt||!wet(S0))h.ocN=JN;else if((h.ocW=(h.ocW||0)+dt)>.12+rk*.12){h.ocN=JN;h.ocW=0;if(S0.air<=0&&!(S0.roll>0)&&!ctrlLocked(h))doJump()}}   /* 你跳過障礙物，隊友也會跟著跳 */
  if(h.ocJ){const r=f.apply(this,arguments);if(S0.fly>0)return r;if(S0.air>0)S0.z=Math.sin(Math.PI*(1-S0.air/(S0.airMax||2.2)))*30*(S0.jm||1);else folLand(h);return r}}
  return f.apply(this,arguments)}}
/* ---------- 氧氣 ---------- */
let hint=0,lowAt=-99,LAST=-1;
function fill(t,n,p,txt){const a=t.ox??MX;t.ox=Math.min(MX,a+n);if(txt)addTxt(p.x,p.y-(p.z||0)-104,txt,'#9ff0ff')}
function o2Tick(dt){const read=readingQuestion()||INB(),safe=dry();if(S0.air<=0)hero().ocJ=0;
 S0.team.forEach((t,i)=>{if(t.ox===undefined)t.ox=MX;const p=body(t,i),me=i===S0.ai;
  if(!t.alive){t.ocX=1;t.ocUp=0;t.ocZ=0;return}if(t.ocX){t.ocX=0;t.ox=MX}                                                              /* 被救起來：氧氣補滿 */
  if(!p||t.port)return;if(t.inTea||safe){t.ox=MX;return}if(landM(roomOf(p.x,p.y-4))){fill(t,BREATH*dt,p);t.ocB=0;return}                 /* 陸地有空氣：很快補滿，不扣氧 */
  if((p.z||0)>=UPZ-14&&!(p.fly>0)){if(!t.ocB){t.ocB=1;addTxt(p.x,p.y-p.z-104,'🌊 水面換氣！','#9ff0ff');if(me)try{advSfx('sfx-heal',.45)}catch(e){}}fill(t,BREATH*dt,p);return}t.ocB=0;
  const m=roomOf(p.x,p.y-4);for(const v of vents(m)){const q=ventOn(v);if(!q||t.ox>=MX-1||(p.z||0)>40||dist(p.x,p.y,v.x,v.y)>VR)continue;const id=v.k*1000+q.n%1000;if(t.ocV===id)continue;t.ocV=id;fill(t,EAT,p,'🫧 氧氣 +'+EAT);fxAdd('oc_bubble_eat',128,8,14,()=>{const b=body(t,i);return b&&[b.x,feet(b)-40,b.y]});if(me)try{advSfx('sfx-recharge',.6)}catch(e){}}
  if(read)return;t.ox=Math.max(0,t.ox-DRAIN*dt);                                                                                       /* 讀題、開場演出時不扣氧 */
  if(me&&t.ox<LOW&&time>lowAt+9){lowAt=time;toast('🫧 快沒氣了！去吃冒出來的氣泡，或按住跳躍鍵浮上水面換氣',3000);try{chvTone(330,.25,.18,'triangle')}catch(e){}}
  if(t.ox>0||S0.mp===2)return;
  withActor(i,()=>{addTxt(S0.x,S0.y-104,'缺氧！','#ff8a7a');hurtHero(t,t.hp*4+20,{dot:1,self:1,o2:1})});if(t.alive)t.ox=15})}                /* 有保命、不倒下效果的人撐住這一次，留 15 點氧氣 */
function tick(dt){if(!S0)return;if(!on()){if(GRB)drop();DRF=0;return}st().c+=readingQuestion()||INB()?0:dt;
 if(!hint&&!INB()&&S0.t0>1.5){hint=1;toast('🫧 海底要注意氧氣！吃氣泡，或按住跳躍鍵浮上水面換氣',4200)}
 {const v=landAt(S0)?1:0;if(v!==LAST){if(LAST>=0&&!dry()&&!INB())toast(v?'🏝️ 這裡有空氣，可以放心呼吸':'🌊 進入水底：注意氧氣，跳起來可以越過障礙物',2600);LAST=v}}
 meSwim(dt);curTick(dt);o2Tick(dt)}
{const f=lavaTick;lavaTick=function(dt){const r=f.apply(this,arguments);try{tick(dt)}catch(e){_mzErr('ocean',e)}return r}}
/* ---------- 畫面：氣泡柱(荒島原圖)、腳下氧氣條、左上角與隊友欄的氧氣條 ---------- */
/* 12-29 Codex 交件 Ocean1229 的專屬圖(img/ocean_fx)：岩縫、冒泡、吃氣泡、水面波光、洋流、抓住、水中起跳、空氣穹頂 */
const OI=n=>jgIm('ocean_fx/'+n);
function strip(n,fw,k,x,y,al,rot,sc){const im=OI(n);if(!im||al<=0)return;const h=im.naturalHeight;ctx.save();ctx.globalAlpha*=Math.min(1,al);ctx.translate(x,y);if(rot)ctx.rotate(rot);if(sc)ctx.scale(sc,sc);ctx.drawImage(im,k*fw,0,fw,h,-fw/2,-h/2,fw,h);ctx.restore()}
const FXS=[];                                                              /* 只播一次的小特效：吃到氣泡、水中起跳 */
const fxAdd=(n,fw,N,fps,get)=>{if(FXS.length>12)FXS.shift();FXS.push({n,fw,N,fps,get,t0:time,L})};
function ventDraw(v){const q=ventT(v),x=v.x,y=v.y-hAt(v.x,v.y-4)*12-36;strip('oc_vent_idle',96,0,x,y,1);
 const o=q.t<VON?Math.min(1,q.t/.35,(VON-q.t)/.5):q.t>VT-1.2?.35+.2*Math.sin(time*12):0;if(o>0)strip('oc_vent_on',96,Math.floor(time*8+v.k)%6,x,y,o)}   /* 快冒泡前 1.2 秒先微微冒 */
const feet=(p,g)=>p.y-(g??p.gh??0)*12-(p.z||0);
/* 洋流：水流線貼著世界座標、順著流向移動；預告用很淡的版本 */
function flowDraw(q){const a=q.ph==='warn'?curA(q):flowA(q),al=q.ph==='warn'?.55+.25*Math.sin(time*5):Math.min(1,q.t/.4,q.left/.5)*.85,n=q.ph==='warn'?'oc_flow_warn':'oc_flow',c=Math.cos(a),d=Math.sin(a),mv=time*(q.ph==='warn'?70:230);
 for(let j=0;j<9;j++){const u=((mv+j*173)%900)-450,w=(j%3-1)*150+((j*67)%60-30);strip(n,256,(Math.floor(time*10)+j)%8,S0.x+c*u-d*w,S0.y-40+d*u+c*w,al*Math.max(0,1-Math.abs(u)/450)*1.4,a)}}
{const f=lavaQ;lavaQ=function(list){f.apply(this,arguments);if(!on()||dry())return;const s=new Set();for(const p of [S0,...S0.team.map(t=>t.ps)])if(p){const m=roomOf(p.x,p.y-4);if(m)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=L.rooms[(m.ry+b)*RW+m.rx+a];if(q&&q.rx===m.rx+a&&q.ry===m.ry+b)s.add(q)}}
 for(const m of s){for(const v of vents(m))list.push({tile:false,x:v.x,y:v.y-6,f:()=>ventDraw(v)});
  if(landM(m)&&OI('oc_dome_fg')){const w=CW*T,h=CH*T;list.push({tile:false,x:m.rx*w+w/2,y:m.ry*h+h-1,f:()=>ctx.drawImage(OI('oc_dome_fg'),m.rx*w,m.ry*h,w,h)})}}   /* 陸地區外圈的空氣膜 */
 S0.team.forEach((t,i)=>{const p=i===S0.ai?S0:t.ps;if(!p||!t.alive||t.port)return;if((p.z||0)>=UPZ-14&&!(p.fly>0)&&wet(p))list.push({tile:false,x:p.x,y:p.y+2,f:()=>strip('oc_surface',192,Math.floor(time*9+i)%8,p.x,feet(p)-38,.95)})});
 if(GRB)list.push({tile:false,x:S0.x,y:S0.y+3,f:()=>strip('oc_grab',96,Math.floor(time*9)%6,S0.x+(S0.face||1)*22,feet(S0)-40,.95)});
 for(let i=FXS.length-1;i>=0;i--){const e=FXS[i],k=Math.floor((time-e.t0)*e.fps);if(k>=e.N||k<0||e.L!==L){FXS.splice(i,1);continue}const p=e.get();if(p)list.push({tile:false,x:p[0],y:p[2]+4,f:()=>strip(e.n,e.fw,k,p[0],p[1],1)})}
 const q=cur();if(q&&!calm(S0))list.push({tile:false,x:S0.x,y:S0.y+2000,f:()=>flowDraw(q)})}}
const col=o=>o<LOW?(Math.sin(time*9)>0?'#ff7a6a':'#ffc2b8'):'#6fe3ff';
{const f=folBar;folBar=function(){f.apply(this,arguments);if(!on()||dry())return;const h=hero(),o=h.ox??MX,bw=30,x=S0.x,y=S0.y-S0.gh*12+(S0.chant||S0.resc&&S0.resc.by===S0.ai?20:12);ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(x-bw/2-1.5,y-1,bw+3,4);ctx.fillStyle=col(o);ctx.fillRect(x-bw/2,y,bw*o/MX,2)}}
{const s=document.createElement('style');s.textContent='#moxB{position:relative;height:13px;margin-top:3px}#moxB i{display:block;height:100%;background:linear-gradient(#b8f6ff,#35b6e8)}#moxB.lo i{background:linear-gradient(#ffb0a4,#e0503f)}#moxB b{position:absolute;inset:0;text-align:center;font:700 10px/12px system-ui,sans-serif;color:#fff;text-shadow:0 0 2px #000,0 0 2px #000}.slot .ob{position:absolute;left:44px;right:8px;bottom:0;height:3px;background:#0b2436;border-radius:2px;overflow:hidden}.slot .ob i{display:block;height:100%;background:#6fe3ff}.slot .ob.lo i{background:#ff7a6a}@media(max-height:520px){.slot .ob{left:36px;height:2px}}';document.head.appendChild(s)}
let box=null;
{const f=hud;hud=function(){const r=f.apply(this,arguments);if(!S0)return r;const v=on()&&!dry();
 if(v&&!box){box=document.createElement('div');box.className='bar';box.id='moxB';box.title='氧氣：吃氣泡或按住跳躍浮上水面補充，用完會倒下';box.innerHTML='<i></i><b></b>';$('mstaB').after(box)}
 if(box){const d=v?'':'none';if(box.style.display!==d)box.style.display=d}
 const sl=$('team').children;S0.team.forEach((t,i)=>{const s=sl[i];if(!s)return;let b=s.querySelector('.ob');if(!v){if(b)b.remove();return}if(!b){b=document.createElement('div');b.className='ob';b.innerHTML='<i></i>';s.appendChild(b)}const o=t.alive?t.ox??MX:0,w=Math.round(o)+'%';if(b._w!==w){b._w=w;b.firstChild.style.width=w;b.classList.toggle('lo',o<LOW)}});
 if(v){const o=Math.ceil(hero().alive?hero().ox??MX:0);if(box._o!==o){box._o=o;box.firstChild.style.width=o+'%';box.lastChild.textContent='氧氣 '+o;box.classList.toggle('lo',o<LOW)}}return r}}
/* ---------- 連線：隊長每秒傳一次時鐘、種子和四個人的氧氣 ---------- */
function netOut(){return on()&&S0.mp===1?[Math.floor(st().c),st().s,...S0.team.map(t=>Math.round(t.ox??MX))]:null}
function netIn(a){if(!on()||S0.mp!==2||!Array.isArray(a))return;const o=st();o.s=+a[1]||1;if(Math.abs(o.c-(+a[0]||0)-.5)>1.2)o.c=+a[0]||0;S0.team.forEach((t,i)=>{const v=+a[2+i];if(v>=0&&v<=MX&&Math.abs(v-(t.ox??MX))>3)t.ox=v})}
{const M=window.__mzMP;if(M&&M.eng){const fo=M.eng.dkNet,fi=M.eng.dkSet;
 M.eng.dkNet=function(){const s=(fo&&fo.apply(this,arguments))||'',o=netOut();if(!o)return s;const j=JSON.stringify(o);return s?s.slice(0,-1)+',"oc":'+j+'}':'{"oc":'+j+'}'};
 M.eng.dkSet=function(o){if(o&&o.oc){netIn(o.oc);if(o.k===undefined)return}return fi&&fi.apply(this,arguments)}}}
window.__ocAir={wet,landM,st,cur,vents,ventOn,anchor,grab,netOut,netIn,hold:v=>{HOLD=v;HT=0},info:()=>({grb:!!GRB,drf:DRF,hold:HOLD})};
};
function boot(){if(typeof window.__mzDK8Eval!=='function'||!window.__dk8&&(boot.w=(boot.w||0)+1)<60){if((boot.n=(boot.n||0)+1)<200)setTimeout(boot,50);return}try{window.__mzDK8Eval('('+SRC.toString()+')()')}catch(e){console.error('[ocean_air] 載入失敗',e)}}
boot();
})();
