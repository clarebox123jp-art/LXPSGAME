// 一地一份。只記錄收藏狀態，愛心與價格皆從帳號倉庫推算。
window.MazeGifts=(()=>{
 const goods={
  bamboo:['台灣','木柵茶壺','🫖'],desert:['埃及','聖甲蟲護符','🪲'],
  jungle:['巴西','金剛鸚鵡木雕','🦜'],cave:['越南','會安絲燈籠','🏮'],
  volcano:['日本','富士山風鈴','🎐'],ocean:['印尼','峇里島蠟染布','🧣'],
  glacier:['挪威','維京長船模型','⛵'],castle:['法國','百合花胸針','⚜️']
 }
 const keys=()=>Object.keys(goods)
 const state=(w,k)=>[1,2].includes(w?.teaGifts?.[k])?w.teaGifts[k]:0
 const count=w=>Math.min(10,keys().filter(k=>state(w,k)===2).length)
 const pct=w=>5*Math.floor(count(w)/2)
 const price=(p,d)=>Math.max(1,Math.round(p*(100-d)/100))
 function receive(w,k){
  if(!Object.hasOwn(goods,k)||state(w,k))return false
  w.teaGifts={...w.teaGifts,[k]:1};return true
 }
 function give(w,k,save){
  if(!Object.hasOwn(goods,k)||state(w,k)!==1||count(w)>=10)return false
  const old=w.teaGifts
  w.teaGifts={...old,[k]:2}
  try{if(save()===true)return true} catch(_){}
  w.teaGifts=old;return false
 }
 function hearts(w){
  const n=count(w)
  return '<span role="img" aria-label="好感度 '+n/2+' 顆心，共五顆" style="display:inline-flex;gap:.12em;vertical-align:middle;color:#8e514c;font:700 clamp(22px,3.3vmin,36px)/1.15 sans-serif">'+Array.from({length:5},(_,i)=>'<span style="position:relative">♡<span style="position:absolute;left:0;top:0;color:#df3653;overflow:hidden;width:'+Math.max(0,Math.min(2,n-i*2))*50+'%">♥</span></span>').join('')+'</span>'
 }
 return {goods,keys,state,count,pct,price,receive,give,hearts}
})();

/* ===== 迷宮試玩版：冒險者茶館（進迷宮前的大廳）老師 2026-12-13 =====
   ● 只有試玩版(muzha-test/game.html)載入；跟迷宮本體用 window.__mzTeaApi 溝通，不直接碰迷宮內部變數。
   ● 畫面：一張底圖(白天／夜晚)＋程式放上去的小人、茶老伯、小動物、水面波光、天氣。座標一律用「底圖的百分比」。
   ● 互動點：倉庫、冒險日誌(成就)、英雄照片牆(圖鑑)、爐灶(烹飪)、出菜窗台(吃料理→下一場探險一開始的祝福)、櫃台(茶老伯商店)、信箱、椅子、出口(去種種子)。
   ● 存檔都放在個人倉庫那一筆(mzt_wh)裡：food 食材、meal 做好的料理、pre 吃下去等著生效的祝福、st 成就統計、ach 已領的成就、teaTut 看過導覽。只存代號和數字，不存圖。
   ● 底圖還沒放進來時會用暫代的色塊，功能照常。 */
(function(){
'use strict';
var A=null,el=null,stage=null,open=false,done=null,raf=0,last=0,keys={},P={x:50,y:74,dir:0,face:1,mv:0,sit:null},trail=[],tgt=null,pend=null,near=null,chars=[],animals=[],tutOn=false,night=false,weather='sun',bgOk=false,bgmV=0,T=0;
// 茶館共用原畫座標；鏡頭只改顯示與點擊換算，不改行走範圍。
var room=null,ticket=0,skyMask,fxAt=-1,fxLite=false
function point(x,y){return room?room.project(x,y):[x,y]}
function pin(e,x,y){
 const [a,b]=point(x,y)
 e.style.left=a+'%';e.style.top=b+'%'
}
function exteriorRegions(){
 // 後山天際、前庭與室外石階。刻意避開屋瓦、室內地板、欄柱與燈罩。
 return [
 [[-10,-10],[110,-10],[110,13],[90,13],[90,15],[55,15],[53,13],[40,13],[27,7],[16,7],[0,19],[-10,19]],
 [[-10,59],[5,59],[16,64],[27,73],[32,73],[32,76],[36,76],[36,73],[41,73],[41,84],[43,84],[44,73],[57.6,73],[59.6,84],[62,84],[61,73],[63,73],[63,76],[68,76],[68,73],[74,73],[91,65],[101,60],[110,60],[110,115],[-10,115]]]
}
function outdoor(){
 skyMask=new Path2D()
 for(const poly of exteriorRegions()){
  poly.forEach(([x,y],i)=>{
   const [a,b]=point(x,y)
   skyMask[i?'lineTo':'moveTo'](a*15.36,b*10.24)
  })
  skyMask.closePath()
 }
 fxLite=liteOn()||matchMedia('(prefers-reduced-motion: reduce)').matches
 const canvas=$('teaFx')
 canvas.width=fxLite?768:1152;canvas.height=canvas.width*2/3
 fxAt=-1
}
const motes=Array.from({length:360},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
function weatherFrame(){
 if(!skyMask||(!night&&weather==='sun')||T-fxAt<(fxLite ? .06 : .033))return
 fxAt=T
 const canvas=$('teaFx'),g=canvas.getContext('2d'),k=canvas.width/1536
 g.save();g.scale(k,k);g.clearRect(0,0,1536,1024);g.clip(skyMask)
 if(weather==='rain'){
  const gust=.12+.07*Math.sin(T*.83)+.035*Math.cos(T*1.7)
  g.lineCap='round'
  for(let i=0;i<(fxLite?170:360);i++){
   const [a,b,z,d]=motes[i],speed=430+510*z,length=6+14*z
   const y=(b*1060+T*speed)%1060-18,x=(a*1536-T*speed*.12+24*Math.sin(T*1.2+d*4)+1536*10000)%1536
   g.beginPath();g.moveTo(x,y);g.lineTo(x-length*(gust+.04*d),y+length)
   g.strokeStyle='rgba(219,239,255,'+(.17+.36*z)+')';g.lineWidth=.85+z;g.stroke()
  }
  for(let i=0;i<26;i++){
   const [a,b,z]=motes[i],t=((z+T*1.6)%1+1)%1
   const [x,y]=point(17+a*12,86+b*8)
   g.strokeStyle='rgba(214,247,255,'+(.55*(1-t))+')';g.lineWidth=1.4
   g.beginPath();g.ellipse(x*15.36,y*10.24,2+10*t,1+3*t,0,0,Math.PI*2);g.stroke()
  }
 }else if(weather==='fog'){
  g.scale(1,.45)
  for(let i=0;i<12;i++){
   const x=(i*347+T*(10+i%4*5))%2260-360,y=(i%2?885:90)+65*Math.sin(i+T*.24)
   const grad=g.createRadialGradient(x,y/.45,0,x,y/.45,420)
   grad.addColorStop(0,'rgba(226,240,248,.4)');grad.addColorStop(1,'rgba(218,236,248,0)')
   g.fillStyle=grad;g.fillRect(x-420,y/.45-420,840,840)
  }
  g.scale(1,1/.45)
 }
 if(night&&weather!=='rain'&&!vid){
  for(let i=0;i<24;i++){
   const [a,b,z]=motes[i],x=a*1536+22*Math.sin(T*.7+i),y=760+b*250+16*Math.cos(T*.56+i)
   g.globalAlpha=.5+.46*Math.sin(T*(1+z)+i)
   g.fillStyle='#d5ff552b';g.beginPath();g.arc(x,y,7,0,Math.PI*2);g.fill()
   g.fillStyle='#ffff91';g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fill()
  }
 }
 g.restore()
}
function roomOff(){
 ticket++
 if(room){room.dispose();room=null}
 stage.classList.remove('teaDepth')
}
// 相框內緣，座標以茶館原畫等比例的 1800 × 1200 畫布為準。
const portraits=[
 [105,96,25,21,'木靈使'],[145,72,39,26,'火法師'],[202,59,35,23,'冰法師'],[269,76,52,51,'劍士'],
 [101,139,29,22,'雷法師'],[149,114,46,44,'祭司'],[214,100,36,50,'神射手'],
 [141,176,40,27,'守衛'],[212,169,30,21,'巫女'],[268,147,23,35,'刺客'],[313,148,19,28,'光法師'],
 [347,94,30,47,'占星師',.5],[362,169,17,25,'吟遊詩人',.52]
]
function alignPortraits(){
 let wall=$('teaPortraits')
 if(!wall){
  wall=document.createElement('div');wall.id='teaPortraits'
  wall.style.cssText='position:absolute;z-index:1;inset:0;pointer-events:none;overflow:hidden'
  stage.insertBefore(wall,$('teaL'))
  for(const [x,y,w,h,name,slope] of portraits){
   const pic=document.createElement('div')
   pic.style.cssText='position:absolute;overflow:hidden;transform-origin:top left;box-shadow:inset 0 1px 3px #381903a6;background:linear-gradient(#ffecc4,#c38b55)'
   if(slope)pic.style.transform='skewY('+Math.atan(slope)+'rad)'
   const im=new Image();im.alt=name;im.src='../chibi/'+encodeURIComponent(name)+'.webp'
   im.style.cssText='position:absolute;width:100%;height:100%;object-fit:cover;object-position:center 10%;filter:sepia(.12)'
   pic.appendChild(im);wall.appendChild(pic)
  }
 }
 wall.style.filter=night?'brightness(.87) sepia(.15)':''
 portraits.forEach(([x,y,w,h],i)=>{
  const a=point((1275+x)/18,(165+y)/12),b=point((1275+x+w)/18,(165+y+h)/12)
  Object.assign(wall.children[i].style,{left:a[0]+'%',top:a[1]+'%',width:(b[0]-a[0])+'%',height:(b[1]-a[1])+'%'})
 })
}
function alignRoom(){
 if(room)room.paint(0,CFG.occ)
 alignPortraits()
 stage.classList.toggle('teaDepth',!!room)
 for(const e of stage.querySelectorAll('.teaW,.teaWs,.teaWk,#teaNpc,#teaDyn i')){
  if(!e.dataset.home)e.dataset.home=[parseFloat(e.style.left),parseFloat(e.style.top)].join(',')
  pin(e,...e.dataset.home.split(',').map(Number))
 }
 outdoor();layT=0
 if(tutOn)tutPos()
}
async function roomMode(on){
 const id=++ticket
 if(on){
  try{
   const api=await import('../muzha-test/view3d/teaRoom.js?v='+window.MZ_TEST_VER)
   await $('teaBg').decode()
   if(id!==ticket||!open)return
   room=api.createTea($('teaBg'),stage,()=>roomMode(false))
  }catch(err){
   if(id!==ticket)return
   console.warn('茶館 3D',err);A.toast('這台裝置暫時無法開啟 3D，已使用 2D',2500)
  }
 }else roomOff()
 try{vidStart();alignRoom()}catch(err){
  console.warn('茶館視角',err);roomOff();vidStart();alignRoom()
 }
}

/* 連線大廳(老師 12-13「走出茶館就會自動標示準備出發」)：NET＝連線模組交進來的接口；PEER＝同房其他人的小人；outSt＝我現在算不算「走出門口」 */
var NET=null,PEER={},outSt=false,teamT=0,teamH='',OUT_Y=95.5,IN_Y=92;
var $=function(id){return document.getElementById(id)};
/* ---------- 場景設定(底圖換了只要改這裡) ---------- */
var CFG={
  bg:{day:'../muzha-test/img/tea_day.webp',night:'../muzha-test/img/tea_night.webp'},
  /* 動態底圖(白天晴天才用)：靜音循環影片，構圖跟底圖一樣，疊在底圖上。檔案由總部提供；沒有檔案或播不了就維持靜態底圖 */
  vid:{day:'../muzha-test/img/tea_day_loop.mp4',night:'../muzha-test/img/tea_night_loop.mp4'},
  /* 夜晚影片(12-14 老師同意用 Gemini 生成)是 16:9，只蓋住底圖中間那一段(上下各留 7.8% 是靜態底圖)：[上緣%,高度%]。白天影片跟底圖同比例，不用設 */
  vidBox:{night:[7.8125,84.375]},bgm:'../%E5%8F%B0%E7%81%A3%E9%97%9C%E5%8D%A1%E7%B0%A1%E4%BB%8B%E5%8A%87%E6%83%85BGM.m4a',   /* 老師 12-14：「茶館的bgm 試玩版和正式版 都換成「台灣關卡簡介劇情.m4a」」——沿用主遊戲根目錄現成的那個檔，不另外複製 */
  
  /* 以下座標都是「底圖的百分比」，照 tea_day.webp／tea_night.webp(1536×1024，兩張構圖相同)量的 */
  /* 可以走的區塊(長方形 x1,y1,x2,y2)：木地板、台階、前院石板路、往小橋的路、小橋 */
  walk:[[16.5,36,85,58],[24,58,78,62.5],[34,62.5,66,66.5],[43.5,66.5,59,83],[38,83,64,99.5],[23,82.5,38,85]],
  /* ★ 老師 12-14：「這裡的木橋欄杆遮擋沒做好人物穿過欄杆踏到橋下了。」——小橋原本是一整塊長方形(包到橋下的水面)，改成照橋面描的多邊形：
     橋面(兩排欄杆中間的木板)、橋左端下去的石板、橋右端繞過欄柱後方接到岸邊石頭。腳只能踩在這些範圍裡，走不到欄杆外面和橋下。 */
  walkP:[[[8.9,79.6],[18,76.7],[20.7,77.7],[12.5,81.4]],[[6.5,80.4],[9.4,79.45],[12.5,81.25],[11.6,85.2],[6.5,85.2]],[[19.6,76.9],[23.6,77.4],[25.6,82.7],[23,82.7],[20.35,78.1]]],
  /* 不能走的東西：四張茶桌(含椅子) */
  block:[[16.8,55.8,24.8,60.6],[19.5,40,32.5,51],[53,38.5,66,49.5],[35.5,49.5,49,60],[68.5,48,81.5,63]],
  /* ★ 老師 12-14：「茶館的欄杆、燈、桌椅等應遮擋主角的也做好，同之前作法。」
     做法同迷宮的景物遮擋：把底圖上「會擋在角色前面」的景物照輪廓(p＝底圖百分比座標的多邊形)再畫一次，蓋在角色上面。
     z＝這個景物踩在地上的那條線(底圖 y%)：角色腳底的 y 比它小＝在景物後面，被遮住；比它大＝在景物前面，照舊蓋過景物。
     sl＝斜的景物(樓梯扶手、沿著樓梯往下)切成一條一條，每條的深度＝那一條的 y＋dz(最多到 zm)。不新增圖檔，用的就是同一張底圖。 */
  occ:[
   {n:'燈左',z:71.5,p:[[34,61.5],[34.7,61.5],[36.45,63.4],[36.45,64.6],[35.9,64.9],[35.9,68.5],[35.05,68.6],[35.05,71.7],[33.4,71.7],[33.4,68.6],[32.9,68.5],[32.9,64.9],[32.2,64.8],[32.2,63.9],[32.6,63]]},
   {n:'燈右',z:71.5,p:[[65.4,61.5],[66.1,61.5],[67.9,64],[67.9,64.8],[67.3,65],[67.35,68.5],[66.6,68.6],[66.6,71.7],[65,71.7],[65,68.6],[64.3,68.5],[64.3,65],[63.8,64.9],[63.7,63.2]]},
   {n:'欄杆柱左',z:67.3,p:[[42.3,65.1],[44,65.1],[44,67.1],[43.9,69],[42.4,69],[42.3,67.1]]},
   {n:'欄杆柱右',z:67.3,p:[[57.9,65],[59.7,65],[59.7,67.1],[59.5,69],[57.95,69],[57.9,67.1]]},
   {n:'樓梯扶手左',sl:1.4,dz:5.5,zm:83.9,p:[[42.4,67.2],[44,67.2],[44,70.5],[43.5,73],[42.7,79],[42.6,82.3],[42.6,83.9],[41,83.9],[41,82.3],[41.2,82.3],[41.2,77.3],[41.1,77.2],[41.1,75.7]]},
   {n:'樓梯扶手右',sl:1.4,dz:5.5,zm:83.9,p:[[57.95,67.2],[59.6,67.2],[61.35,75.8],[61.35,77.5],[61.2,77.6],[61.2,82.1],[61.5,82.1],[61.5,83.9],[59.85,83.9],[59.85,82.1],[59.9,79],[58.9,74],[57.95,70.5]]},
   {n:'圓桌左',z:49.5,p:[[19.5,41.6],[21,40.6],[21.8,41.2],[22,43.6],[23.3,42.6],[23.5,40.5],[24.6,38],[26.2,37.9],[27.5,39.5],[27.4,42.2],[28.9,42.8],[29.8,42.6],[29.8,40],[30.6,39.9],[32.2,41.6],[32.2,49.3],[30.2,49.6],[29.3,50.3],[26,51],[22.4,50.4],[21.9,49.8],[19.8,49.8]]},
   {n:'圓桌右',z:48,p:[[53.2,41.2],[54.9,39.7],[55.7,40.6],[55.9,43],[56.8,42],[58,41.2],[58.4,38.5],[59.5,37.5],[61.6,38.4],[61.6,41.2],[62.6,42.2],[63.6,42.6],[63.7,39.8],[64.4,39.7],[65.95,41.5],[65.95,48.6],[64,48.9],[62.5,49.7],[57,49.7],[55.5,49],[53.4,48.9]]},
   {n:'方桌中',z:58.5,p:[[35.6,50.7],[37.4,49.2],[38.1,50],[38.3,52.5],[39.2,52.3],[39.2,50.4],[40.5,50.4],[40.5,48],[41.8,46.7],[43.7,48],[43.7,50.4],[45.2,50.4],[45.2,52.3],[46,52.5],[46.3,49.9],[46.7,49.2],[48.6,50.7],[48.6,59.3],[46.5,59.5],[45.3,60.7],[39.2,60.7],[38.6,59.2],[36.2,59],[35.8,56]]},
   {n:'方桌右',z:61.5,p:[[69.1,48.6],[70.9,47.7],[71.6,48.5],[71.8,50.2],[72.5,50],[72.5,47.8],[73.8,46.3],[75.9,47.5],[75.9,50],[76.6,50.2],[76.8,47.8],[77.5,47.7],[78.9,48.8],[79.1,52],[80.7,53.6],[80.9,61.8],[78.5,62.2],[76.6,61],[75.2,58.8],[73.8,58.8],[73.6,61.2],[71,61.4],[69.3,60.8],[69.3,53.5]]},
   {n:'方桌右近側',z:61.7,p:[[70.2,52.4],[76.8,50.6],[79.1,53.6],[80.9,54],[80.9,61.8],[78.5,62.2],[76.6,61],[75.2,58.8],[73.8,58.8],[73.6,61.2],[71,61.4],[69.3,60.8],[69.3,54],[70.2,53.5]]},   /* 桌面＋近側兩張椅子：擋住坐在遠側椅子上的人的腿 */
   {n:'小橋近側扶手',z:84,p:[[13.97,79.2],[15,78.5],[16.1,78],[17.5,77.3],[19,76.95],[20.55,76.8],[20.55,77.8],[19,77.9],[17.5,78.25],[16.1,78.95],[15,79.5],[13.97,80.3]]},
   {n:'小橋近側橫梁',z:84,p:[[13.97,81.5],[16.1,80.35],[18.3,79.65],[20.55,79.4],[20.55,80.7],[18.3,81],[16.1,82.1],[13.97,83.5]]},
   {n:'小橋欄柱1',z:84,p:[[14.94,79.5],[15.46,79.3],[15.46,81.6],[14.94,81.8]]},{n:'小橋欄柱2',z:84,p:[[16.44,78.8],[16.96,78.6],[16.96,80.3],[16.44,80.5]]},
   {n:'小橋欄柱3',z:84,p:[[18.07,77.9],[18.65,77.8],[18.65,79.7],[18.07,79.8]]},{n:'小橋欄柱4',z:84,p:[[19.56,77.7],[20.09,77.7],[20.09,79.5],[19.56,79.6]]},
   {n:'小橋柱左',z:84,p:[[12.45,78.6],[13.97,78.6],[13.97,85.6],[12.55,85.6],[12.45,80]]},
   {n:'小橋柱右',z:84,p:[[20.5,74.9],[21.95,74.9],[21.95,83.5],[20.6,83.5]]}],
  water:[[16,86,37,97],[3,63,10,75]],
  /* ★ 老師 12-14：「茶館的水流要有波光，靠近時要有流水聲。參考荒島做法。」
     spark＝水面上的十字星光位置(底圖百分比；從白天、夜晚兩張底圖都是水的地方算出來的，不會落在石頭、荷葉、小橋上)。畫法同荒島：大部分時間暗、瞬間一閃，慢慢往旁邊漂。
     wsrc＝會發出水聲的地方(瀑布、橋下小瀑布、池塘、溪流)；wsnd＝荒島現成的溪流環境音(不新增檔案)。離最近的水源越近越大聲，走遠就聽不到。 */
  spark:[[18.3,85.3],[16.7,85.1],[19.1,91.6],[17.4,91.1],[22.2,86.8],[18.4,90.2],[7.3,76],[7,65.9],[18.9,87.8],[25,87.3],[17.8,83.1],[4.5,78.2],[20,88],[5.3,76.1],[23.1,88.7],[26.6,95.6],[9.4,69.2],[6.6,78.2],[20.9,92.9],[20.1,90.2],[9.3,73.1],[27.6,87.7],[16.7,83],[19.9,93.5],[10.8,72.9],[20.6,85.7],[8.2,67.2],[23.9,87.5],[10.5,76.7],[21.7,94],[17.1,89.1],[15.7,83.9],[28.7,88.7],[3.6,77.1],[25.6,96.2],[23.4,95.8],[3.5,79.1],[4,64.9],[10.3,71.3],[27,97.2],[5.6,77.7],[5.2,65],[7.1,63.8]],
  wsrc:[[8,70],[17,84],[26,90],[6,76]],wsnd:'../minigame/audio/%E6%BA%AA%E6%B5%81.m4a',
  /* o＝這個設施「圖片本體」在底圖上的範圍(百分比 [左,上,右,下])，導覽光圈用；x,y 是玩家要站過去的互動點(不是圖片位置)，lx,ly 是名牌位置。
     ★ 12-14 老師：「茶館教學圈的區域沒有對準文字和目標圖片」——以前光圈畫在互動點上(例如信箱的互動點在信箱左下方)，所以框到旁邊的花盆 */
  spots:[
    {id:'shop',x:26,y:37.5,lx:24,ly:36.3,o:[15,19,38,37],n:'茶老伯的櫃台',ic:'🍵'},{id:'forge',x:25.7,y:56.8,lx:20.8,ly:52.6,o:[16.8,52.5,25,60.6],n:'工作台',ic:'🛠️'},{id:'stove',x:49,y:37,lx:49,ly:33.8,o:[42.5,19.5,55.5,33.5],n:'爐灶',ic:'🔥'},{id:'meal',x:62.5,y:37,lx:62.5,ly:33.8,o:[56.5,18,69,32],n:'出菜窗台',ic:'🍱'},
    {id:'dex',x:78.5,y:37.5,lx:81.5,ly:35.6,o:[75.5,18,90,31.5],n:'英雄照片牆',ic:'🖼️'},{id:'library',x:72.3,y:40.5,lx:72.3,ly:24.6,o:[69.4,23.5,75.2,36.5],n:'百科全書',ic:'📚'},{id:'log',x:83.5,y:46,lx:91.5,ly:52.8,o:[85,37,98.5,52],n:'冒險日誌',ic:'📖'},{id:'stars',x:86,y:51,lx:91.5,ly:59,n:'天賦星盤 J',ic:'✧'},   /* ★ T1218ai 老師 12-19：「天賦星盤按鈕在冒險日誌旁、快捷鍵 J」 */{id:'wh',x:18,y:47,lx:11,ly:33.5,o:[5.5,31,16.5,55.5],n:'個人倉庫',ic:'📦'},
    {id:'mail',x:63.5,y:84.5,lx:68.7,ly:72.3,o:[66.5,72,71,84.5],n:'信箱',ic:'📮'},{id:'exit',x:50,y:97.5,lx:50,ly:99.2,o:[44,86,56,99],n:'出發去迷宮',ic:'🌳'}],
  /* ★ 老師 12-14：「坐下圖留給椅子和石頭用。」十張椅子一張一張對底圖：[x,y,朝向(舊欄位),坐下圖第幾格,疊放順序]。
     x,y＝椅墊中心，顯示時依坐姿格的臀部定位；第幾格＝0 正面 1 右前 2 正右 3 右後 4 背面 5 左後 6 正左 7 左前；
     疊放順序要比那張桌子的遮擋大 1(人畫在自己的椅子上面)。右下方桌是斜的：遠側兩張(右前/左前)要被桌面和近側椅子擋住，所以排在「方桌右近側」那塊遮擋(617)下面；
     近側兩張背對鏡頭(右後/左後)，排在最上面。 */
  chairs:[[21.45,45.5,1,1,496],[30.2,45,-1,7,496],[55.3,44.7,1,1,481],[63.75,44.5,-1,7,481],[38.1,54.7,1,1,586],[46.25,54.7,-1,7,586],[71.1,53.2,1,1,616],[77.55,52.8,-1,7,616],[71.6,57.7,1,3,623],[78.6,57.65,-1,5,623],
   /* 庭院池邊兩顆平的石頭也能坐(疊放順序 0＝照腳底位置算)；第 6 個是按鈕圖示 */
   [39.3,87.3,1,1,0,'🪨'],[41.4,91.8,-1,7,0,'🪨']],
  /* ★ 12-14 老師：臉部大小對齊——每位角色的縮放係數和迷宮共用同一個 hScale()(在 game.html，__mzTeaApi.hScale)，這裡不另外存一套 */
  npc:{x:30,y:32.17,s:1.05,cut:29.4},   /* ★ T1218t 老師 12-18 看實機截圖「阿伯太大了」：1.45 → 1.05(臉寬約等於主角的頭，斗笠不算)；遮擋線 cut 不變(量底圖確認＝櫃台淺色桌面後緣) ｜ ★ T1218s 老師 12-18：「櫃台的茶老伯要再放大些，頭要跟主角一樣大，身體被櫃台遮擋的水平線也要正確」——量圖：主角(劍士)頭寬約 43 原圖格×1.3≈56px，老伯頭寬(含兩側白髮)約 92/300 原圖高；s 1.45 時約 56px。cut＝櫃台淺色桌面後緣在底圖的高度(%)，老伯身體從這條線以下被櫃台擋住，不再跟著縮放比例漂移 */   /* ★ 12-14 老師：「茶老伯的位置要在低一些貼近桌子上緣」「茶館老伯的尺寸稍微縮小 對齊英雄群的頭部尺寸」——s＝老伯相對英雄小人的倍率(原本 1.05；0.9 → 12-14 再依臉部基準 25 調成 0.85：老伯臉寬(不含斗笠)1.05 倍時約 32 → 0.85 倍約 26)。量圖：英雄小人臉寬約 27～30px、老伯臉寬(耳到耳)在 1.05 倍時約 32px → 0.9 倍時約 27px，和英雄一致。
     小人下半身被裁掉的那條線要剛好落在櫃台桌面後緣(底圖 y≈300/1024)：y = (300 + 23.04×s×1.5)/1024；改 s 要一起改 y。日夜兩張底圖櫃台位置相同 */
  zooR:[38.5,84,64.5,99],/* ★ 老師 12-14：「小動物只用台灣會在山中出現的寵物，隨機出現1隻。」每次進茶館從這份名單隨機挑 1 隻(圖是荒島現成的 minigame/img/animal_*.webp)。
     名單：台灣獼猴、石虎、五色鳥、白頭翁、黑冠麻鷺、梅花鹿、校犬小力、台灣藍鵲。沒放的：其他狗、月輪熊/綠雉/大山椒魚(圖是日本篇的動物)。 */
  zoo:[['../muzha-test/img/zoo_macaque_walk.webp',56,87,{sh:1,s:1.35}],['../muzha-test/img/zoo_leopardcat_walk.webp',56,87,{sh:1,s:1.35}],['../muzha-test/img/zoo_barbet_walk.webp',60,92,{sh:1,s:1.35}],['../muzha-test/img/zoo_bulbul_walk.webp',44,88,{sh:1,s:1.35}],['../muzha-test/img/zoo_nightheron_walk.webp',44,89,{sh:1,s:1.35}],['../muzha-test/img/zoo_sikadeer_walk.webp',57,88,{sh:1,s:1.35}],['../muzha-test/img/h_xiaoli_walk.webp',56,87,{sh:1,s:1.15}],['island_bt_pet_bluemagpie_idle',60,91,{s:1.5,wk:'island_bt_pet_bluemagpie_walk'}]]
  /* 第 4 格(可省略)：sh=迷宮走路圖表(4 格×3 列：正面/背面/側面，會照方向換列、走路換格)；wk=走路時交替的第二張圖；s=放大倍率(圖四周留白多的用) */   /* 老師 12-14：「可以，狗? 小力可以。」——狗只放校犬小力(迷宮的走路圖表 h_xiaoli_walk)，其他狗不放；「台灣動物還有 台灣藍鵲 石虎」——台灣藍鵲用荒島夥伴的站姿圖 */
};
/* ★ 老師 12-14：「單人版茶館中預設用自己的代表英雄小人走路(或上一次的隊長)。後面不要跟著其他角色。」
   單人只放一個小人：有代表英雄資料(之後從主遊戲入口進來時由 window.__mzTeaRep() 提供英雄代號)就用它，沒有就用上一次的隊長。連線大廳不受影響。 */
/* 從主遊戲入口進來時(最上層是主遊戲)：讀主遊戲的代表英雄名字(只讀)，換成迷宮的英雄代號；那位英雄迷宮裡沒有就回空字串 */
function repFromMain(){
 try{
  var n=parent._myRepHero?.name||window.top._myRepHero?.name;
  return n&&A.heroKey?A.heroKey(n):''
 }catch(e){return ''}
}
var teaPicked=false;
function soloTeam(){
 if(A.resting)return [A.resting];
 if(!teaPicked&&!NET&&A.teaFirstLeader){
  var k='';try{k=window.__mzTeaRep?.()||repFromMain()}catch(e){}
  if(A.teaFirstLeader(k))teaPicked=true
 }
 return [A.leader||A.team?.[0]||'sword']
}
function inR(r,x,y){return x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]}
function inP(p,x,y){var c=false,i,j;for(i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c}return c}
// Shallows follow the painted shoreline. Keep the bridge rail and exit separate.
const pondEdge=[[16.8,86.2],[19,85.8],[23,86.5],[24.3,84.9],[34,84.9],[34.5,87.3],[36.5,88],[38.1,87.3],[38.1,92.2],[34,93.2],[30,93.2],[26,96],[20,94.5],[18.7,91],[17,90]]
function inPond(x,y){return x<38&&y>85&&inP(pondEdge,x,y)}
/* ★ T1218ae Codex 場景第 9 批(scene9/*.js)：池塘照底圖描的水界，用「腳底那一點」決定泡不泡水；池中石頭、小橋側面從水裡走過去會擋(跳起來可以過)；池水用底圖本身做緩慢水流(只在沒播影片時)。模組沒載到就全部照舊。 */
function s9Key(){return night?'tea_night':'tea_day'}
function s9Src(){var b=$('teaBg');return b&&bgOk&&b.naturalWidth?{img:b,sx:0,sy:0,sw:b.naturalWidth,sh:b.naturalHeight}:null}
function s9Wet(x,y){var S=window.MzScene9;if(!S)return null;try{var k=s9Key(),f=function(a,b){return S.footWet(k,s9Src,(x+a)/100,(y+b)/100,{})},w=f(0,0);if(w!==false||S.surface(k,x/100,y/100))return w;return !!(f(-1.2,0)&&f(1.2,0)||f(0,-.8)&&f(0,.8))}catch(e){return null}}   /* 一兩步寬的小縫不算上岸，免得連續濺兩次水花 */
function s9Block(nx,ny){var S=window.MzScene9;if(!S||HOP>0||!inPond(P.x,P.y))return false;var k=s9Key(),s=S.surface(k,nx/100,ny/100);if(!s||s.part==='entry')return false;var c=S.surface(k,P.x/100,P.y/100);return !(c&&c.top===s.top)}
function s9Tick(){var S=window.MzScene9,cv=$('teaS9');if(!S||!cv)return;var f=null;
 try{if(bgOk&&!(vid&&vid.classList.contains('on'))&&!liteOn()){S.config({q:A.q|0});f=S.frame(s9Key(),s9Src,T,undefined,{ov:1})}}catch(e){f=null}
 if(!f){if(cv.style.display!=='none')cv.style.display='none';return}
 if(cv._t!==f._s9t){cv._t=f._s9t;var r=f._s9r||[0,0,f.width,f.height];if(cv.width!==r[2]||cv.height!==r[3]){cv.width=r[2];cv.height=r[3];cv.style.left=r[0]/f.width*100+'%';cv.style.top=r[1]/f.height*100+'%';cv.style.width=r[2]/f.width*100+'%';cv.style.height=r[3]/f.height*100+'%'}var g=cv.getContext('2d');g.clearRect(0,0,r[2],r[3]);g.drawImage(f,r[0],r[1],r[2],r[3],0,0,r[2],r[3])}   /* 只搬會動的那一塊(池塘) */
 if(cv.style.display!=='block')cv.style.display='block'}
function s9Off(){var cv=$('teaS9');if(cv)cv.style.display='none';var S=window.MzScene9;if(S){S.destroy('tea_day');S.destroy('tea_night')}}
function canWalk(x,y){if(inPond(x,y))return true;var i,ok=false;for(i=0;i<CFG.walk.length;i++)if(inR(CFG.walk[i],x,y)){ok=true;break}if(!ok)for(i=0;i<(CFG.walkP||[]).length;i++)if(inP(CFG.walkP[i],x,y)){ok=true;break}if(!ok)return false;for(i=0;i<CFG.block.length;i++)if(inR(CFG.block[i],x,y))return false;return true}
function stand(){if(P.sit){P.sit=null;if(P.back){P.x=P.back.x;P.y=P.back.y}}}
function W(){return A.wh()}
/* ★ 12-15 老師裁定：正式版茶館的知識幣和主遊戲合併成一種。正式模式(MZF_ON)下倉庫自己那份知識幣不用，
   看餘額、扣款、入帳都透過 window.__mzKc 問主遊戲(game.html 提供；主遊戲還沒接上時商店會說「還沒開放」，不會扣也不會給)。
   公開版照舊直接改倉庫那份數字。 kcPay／kcGain 都是「主遊戲確認成功才執行 done」，失敗就什麼都不變。 */
var kcBusy=0;
function kcF(){return !!(window.__mzMode&&window.__mzMode.MZF_ON)}
/* ★ 12-23 老師「茶館內改成花真的知識幣」：從主遊戲登入時買東西扣主遊戲的知識幣(game.html 的 __mzTeaKc)。
   先把「要買什麼＋操作編號」記進倉庫存檔(w.teaPay)再扣款，扣成功和給東西同一次存檔；中途關掉或網路斷，下次進茶館用同一個編號再問一次：扣過就補給東西，不會扣兩次。
   ★ 12-23 老師「幻境迷宮就是賺知識幣的地方」：賣東西／成就／信箱／探險結算也直接入帳主遊戲(T.add→T.flush，主遊戲有每日上限)。 */
function kcR(){try{return window.__mzTeaKc?window.__mzTeaKc.state():'maze'}catch(e){return 'maze'}}
function kcTxt(w){var r=kcF()?'maze':kcR();return r==='wait'?'確認中…':String(kcHave(w))}
function kcNm(){return kcF()?'知識幣':'幻境知識幣'}
function kcG(){try{return !kcF()&&window.__mzTeaKc.canGive()?window.__mzTeaKc:null}catch(e){return null}}   /* 賺到的可以直接入帳主遊戲嗎 */
/* 今天賣東西／成就／信箱還能入帳多少(主遊戲設每日上限)；不夠就先不賣、不領，東西不會不見 */
function kcFull(T,n){var o=T.room();if(!o||n<=Math.max(0,o.etc-T.pend('etc')))return false;var l=Math.max(0,o.etc-T.pend('etc'));A.toast(l>0?'今天賣東西和領獎還能入帳 '+l+' 幻境知識幣，這次超過了。少賣一點，或明天再來':'今天賣東西和領獎的幻境知識幣已經達到上限，明天再來',3600);return true}
function kcUndo(w,n){var T=kcG();if(T)T.undo(n);else w.kc-=n}
function payGive(w,g){if(!g)return;if(g.t==='fu'){fuApply(w,g);return}if(g.t==='i')w.i[g.k]=(w.i[g.k]|0)+1;else if(g.t==='f'){w.food=w.food||{};w.food[g.k]=(w.food[g.k]|0)+1}else if(g.t==='g'){var f=fgWk(w),gn=Math.max(1,g.n|0);if(g.k==='g'){f.g+=gn;f.bg+=gn}else{f.r+=gn;f.br+=gn}}else if(g.t==='p'){try{A.potReset(g.k)}catch(e){}}}
var payT=0,payT2=0;
function payResume(){try{if(kcF()||kcBusy||window.__mzTeaKc.link()!=='real')return;var w=W(),o=w.teaPay,T=window.__mzTeaKc;if(!o||typeof o!=='object')return;
  if(!(o.n>0)||!o.id||Date.now()-(+o.at||0)>13*864e5){delete w.teaPay;save();return}   /* 主遊戲的操作編號只保留 14 天，過期不可再送(會變成重扣) */
  if(o.u!==T.uid()||Date.now()-payT<8000)return;payT=Date.now();kcBusy=1;
  T.spend(o.id,o.n,o.why).then(function(r){kcBusy=0;if(r!=='ok')return;var w=W();if(!w.teaPay||w.teaPay.id!==o.id)return;delete w.teaPay;payGive(w,o.g);A.whLog('補上之前買的',{n:o.nm||''},'主遊戲知識幣 -'+o.n);save();A.toast('之前買的「'+(o.nm||'東西')+'」已經放進倉庫',3200);hud()},function(){kcBusy=0})}catch(e){kcBusy=0}}
function payReal(w,p,why,done,g,nm){var T=window.__mzTeaKc;if(kcBusy)return;if(w.teaPay){payT=0;payResume();A.toast('上一筆購買還在確認，請等一下再買',2800);return}
 if(kcHave(w)<p)return;var id='mztea_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);w.teaPay={id:id,n:p,u:T.uid(),g:g,nm:nm,why:why,at:Date.now()};
 if(A.whStore()===false){delete w.teaPay;A.toast('倉庫存檔沒有成功，所以沒有買',2800);return}
 kcBusy=1;payT=Date.now();A.toast('正在向主遊戲付款…',1600);
 T.spend(id,p,why).then(function(r){kcBusy=0;var w=W();if(!w.teaPay||w.teaPay.id!==id)return;
  if(r==='ok'){delete w.teaPay;done();hud();return}
  if(r==='unk'){A.toast('網路不穩，正在確認有沒有付款成功。付過的話，東西會自動放進倉庫',4200);setTimeout(payResume,9000);return}
  delete w.teaPay;save();A.toast(r==='short'?'主遊戲的知識幣不夠，沒有買':'幻境知識幣沒有扣成功，所以沒有買。請再試一次',2800)},function(){kcBusy=0})}
/* ★ T1218hd 老師 12-28「加保護」(扣過款就自動補發)：正式版(從主遊戲進來、花主遊戲知識幣)買東西，照上面 payReal 的做法——
   先把「要買什麼＋操作編號」記進倉庫存檔(w.teaPayF)再請主遊戲扣款；扣成功和給東西同一次存檔。
   ・主遊戲太久沒回(32 秒)、出錯、中途關掉 ⇒ 不知道有沒有扣 ⇒ 那一筆留著，9 秒後、之後每次回茶館／再按購買時，用同一個編號再問：扣過就把東西補進倉庫，沒扣過就照常扣款給東西，不會扣兩次。
   ・這一次呼叫自己回的「不夠／存檔沒成功…」是確定沒扣 ⇒ 直接取消那一筆。重問時只有「金額或編號不合」「知識幣不夠」(主遊戲扣過的編號會先回成功)才取消，其他(忙、連不上)繼續留著再問。
   ・主遊戲的操作編號保留 14 天 ⇒ 13 天後不再重問。 */
var payTF=0;
function payGiveF(o,how){var w=W();if(!w.teaPayF||w.teaPayF.id!==o.id)return;delete w.teaPayF;payGive(w,o.g);A.whLog('補上之前買的',{n:o.nm||''},'知識幣 -'+o.n);save();A.toast('之前買的「'+(o.nm||'東西')+'」已經放進倉庫',3600);hud();try{if($('teaShopList'))openShop('補上之前買的 '+(o.nm||''))}catch(e){}}
function payResumeF(){try{if(!kcF()||kcBusy)return;var K=window.__mzKc;if(!K||!K.pay||!K.ready())return;var w=W(),o=w.teaPayF;if(!o||typeof o!=='object')return;
  if(!(o.n>0)||!o.id||Date.now()-(+o.at||0)>13*864e5){delete w.teaPayF;save();return}
  if(o.u!==K.uid()||Date.now()-payTF<8000)return;payTF=Date.now();kcBusy=1;
  K.pay(o.id,o.n,o.why,o.kind).then(function(r){kcBusy=0;var w=W();if(!w.teaPayF||w.teaPayF.id!==o.id)return;
   if(r==='ok'){payGiveF(o);return}
   if(r==='short'||r==='amount'||r==='id'){delete w.teaPayF;save();A.toast('之前要買的「'+(o.nm||'東西')+'」沒有扣款，所以沒有買',3200)}},function(){kcBusy=0})}catch(e){kcBusy=0}}
function payMain(w,p,why,done,g,nm,kind){var K=window.__mzKc;if(kcBusy)return;if(w.teaPayF){payTF=0;payResumeF();A.toast('上一筆購買還在確認，請等一下再買',2800);return}
 if(kcHave(w)<p)return;var id='mztf_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);w.teaPayF={id:id,n:p,u:K.uid(),g:g,nm:nm,why:why,kind:kind||'',at:Date.now()};
 if(A.whStore()===false){delete w.teaPayF;A.toast('倉庫存檔沒有成功，所以沒有買',2800);return}
 kcBusy=1;payTF=Date.now();
 K.pay(id,p,why,kind).then(function(r){kcBusy=0;var w=W();if(!w.teaPayF||w.teaPayF.id!==id)return;
  if(r==='ok'){delete w.teaPayF;done();hud();return}
  if(r==='unk'||r==='error'){A.toast('網路不穩，正在確認有沒有付款成功。付過的話，東西會自動放進倉庫',4200);setTimeout(payResumeF,9000);setTimeout(payResumeF,40000);return}
  delete w.teaPayF;save();A.toast(r==='short'?'知識幣不夠，沒有買':'知識幣沒有扣成功，所以沒有買。請再試一次',2800)},function(){kcBusy=0})}
function kcHave(w){if(!kcF()){var r=kcR();return r==='real'?window.__mzTeaKc.get():r==='wait'?0:w.kc}var K=window.__mzKc;return K&&K.ready()?K.get():0}
function kcPay(w,p,why,done,g,nm){if(!kcF()){var r=kcR();if(r==='real'){payReal(w,p,why,done,g,nm);return}if(r==='wait'){A.toast('正在確認你的主遊戲資料，請等一下再買',2600);return}w.kc-=p;done();return}var K=window.__mzKc;if(!K||!K.ready()){A.toast('正式版的茶館商店還沒有開放，先不能買東西',2600);return}if(g&&K.pay&&K.uid&&K.uid()){payMain(w,p,why,done,g,nm,g.t==='g'?'forge':void 0);return}if(kcBusy)return;kcBusy=1;
 K.spend(p,why,void 0,false,g&&g.t==='g'?'forge':void 0).then(function(ok){kcBusy=0;if(ok)done();else A.toast('幻境知識幣沒有扣成功，所以沒有買。請再試一次',2800)},function(){kcBusy=0;A.toast('幻境知識幣沒有扣成功，所以沒有買。請再試一次',2800)})}
function kcGain(w,n,id,why,done){if(!kcF()){var T=kcG();if(T){if(!(n>0)){done();return}if(kcFull(T,n))return;T.add(n,'etc',why);done();T.flush(1800);return}w.kc=(w.kc|0)+n;done();return}var K=window.__mzKc;if(!K||!K.ready()){A.toast('正式版的幻境知識幣獎勵還沒有開放，先不能領',2600);return}if(kcBusy)return;kcBusy=1;
 K.give(id,n,why).then(function(ok){kcBusy=0;if(ok)done();else A.toast('幻境知識幣沒有領成功，請再試一次',2800)},function(){kcBusy=0;A.toast('幻境知識幣沒有領成功，請再試一次',2800)})}
function save(){A.whStore()}
function css(){if($('teaCss'))return;var s=document.createElement('style');s.id='teaCss';s.textContent=
 /* ★ T1218hc 工作台在手機(矮螢幕)：標題收起、頁籤排成一列可左右滑、按鈕縮矮，清單才看得到 */
 '@media(max-height:480px){#mbox.fgBox>h2{display:none}#mbox.fgBox>.fgTabs{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;-webkit-overflow-scrolling:touch}#mbox.fgBox>.fgTabs>.mb{flex:0 0 auto;width:auto;min-width:0;white-space:nowrap}#mbox.fgBox>.row>.mb{font-size:14px!important;min-height:44px!important;padding:4px 10px!important;margin:0!important;line-height:1.2}#mbox.fgBox>.row{margin:4px 0!important;gap:6px}#mbox.fgBox>.fuOd br{display:none}#mbox.fgBox>.fuOd b:nth-of-type(2){margin-left:18px}#mbox.fgBox>p,#mbox.fgBox>#fgP p{margin:2px 0!important;font-size:14px!important}#mbox.fgBox>.teaScr{max-height:none!important;min-height:96px}}'
+'@media(min-width:900px){#mbox.fgBox{width:min(840px,94vw)!important;max-width:min(840px,94vw)!important}}#mbox.fgBox>#fuS{min-height:150px}#mbox.fgBox>.fgTabs{scrollbar-width:none}#mbox.fgBox>.fgTabs::-webkit-scrollbar{display:none}@media(max-height:480px){#mbox.fgBox>.row:not(.fgTabs){flex-wrap:nowrap}#mbox.fgBox>.row:not(.fgTabs)>.mb{flex:1 1 auto!important;min-width:0!important;width:auto!important}#mbox.fgBox>#fuS{min-height:110px}#mbox.fgBox>.fuNo{display:none}}'
+'@media(max-height:480px){#mbox.shBox>h2{display:none}#mbox.shBox .shTalk{display:none}#mbox.shBox>p{margin:0!important}#mbox.shBox>.row{margin:4px 0 0!important;gap:6px;flex-wrap:nowrap}#mbox.shBox>.row>.mb{flex:1 1 auto!important;min-width:0!important;width:auto!important;font-size:14px!important;min-height:44px!important;padding:4px 10px!important;margin:0!important;line-height:1.2}#mbox.shBox>.teaScr{max-height:none!important;min-height:120px}}'   /* ★ T1218hd 手機(矮螢幕)的茶老伯櫃台：收起標題和招呼語，清單才看得到 */
+'#mbox.fgBox .fuOd{font-size:16px;line-height:1.6;margin:6px 0}'
+'#tea{position:fixed;inset:0;z-index:19;background:#0d1a14;display:none;align-items:center;justify-content:center;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit}'
+'#teaS{position:relative;background:linear-gradient(#9fd6ff 0,#cfeeff 18%,#7fae6a 19%,#caa46a 30%,#b98d55 70%,#7fb56a 78%,#6aa35a 100%);overflow:hidden}'
+'#teaS.nt{background:linear-gradient(#0b1638 0,#1c2a5a 18%,#2a4a3a 19%,#6a5238 30%,#5a442e 70%,#2f5a3a 78%,#264a30 100%)}'
+'#teaVer{position:absolute;right:.6%;bottom:.6%;z-index:9;pointer-events:none;color:#fff5cf;font-weight:800;font-size:clamp(11px,1.5vmin,15px);background:#082820c8;border-radius:99px;padding:.2em .9em;white-space:nowrap}'   /* ★ T1218o 老師 12-18：茶館右下角顯示版本號(同幻境首頁) */
+'#teaBg{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;display:none;pointer-events:none}'
+'.teaPh{position:absolute;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:13px;color:#fff;background:rgba(40,25,10,.45);border:2px dashed rgba(255,255,255,.5);pointer-events:none}'
+'.teaW{position:absolute;pointer-events:none;border-radius:40%;background:linear-gradient(110deg,rgba(255,255,255,0) 0,rgba(255,255,255,.28) 12%,rgba(255,255,255,0) 24%,rgba(255,255,255,0) 50%,rgba(255,255,255,.22) 62%,rgba(255,255,255,0) 74%);background-size:200% 100%;animation:teaWv 3.2s linear infinite;mix-blend-mode:screen}'
+'#teaS.ph .teaW{background-color:rgba(60,150,220,.7)}'
+'@keyframes teaWv{from{background-position:0 0}to{background-position:-200% 0}}'
+'.teaC{position:absolute;width:96px;height:96px;margin:-84px 0 0 -48px;background-repeat:no-repeat;background-size:384px 288px;pointer-events:none;transform-origin:50% 88%;image-rendering:auto}'
+'.teaC.sit{clip-path:inset(0 0 26% 0)}'
+'.teaAB{position:absolute;left:10px;bottom:10px;width:54px;height:54px;border-radius:50%;border:2px solid rgba(255,255,255,.75);background:rgba(20,16,50,.72);color:#fff;font-size:14px;font-weight:800;z-index:9400;pointer-events:auto;cursor:pointer;padding:0}#teaJmpB{left:72px}#teaRollB{left:134px}.teaAB i{position:absolute;right:-4px;top:-6px;font-style:normal;font-size:10px;color:#1a1d2e;background:#ffe066;border-radius:5px;padding:0 4px;line-height:14px}.teaAB:active{transform:scale(.93)}#teaS.sm .teaAB{width:44px;height:44px;font-size:12px;left:6px;bottom:6px}#teaS.sm #teaJmpB{left:56px}#teaS.sm #teaRollB{left:106px}@media (hover:none){.teaAB i{display:none}}'
+'#teaJoy{position:absolute;left:22px;bottom:84px;width:120px;height:120px;border-radius:50%;border:3px solid rgba(255,255,255,.7);background:rgba(20,30,50,.38);box-shadow:0 0 0 2px rgba(0,0,0,.3);z-index:9650;display:none;touch-action:none;box-sizing:border-box}#teaJoy::before{content:"";position:absolute;inset:-22px;border-radius:50%}#teaJoy i{position:absolute;left:32px;top:32px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.5);pointer-events:none}#teaJoy::after{content:"移動";position:absolute;left:0;right:0;top:46px;text-align:center;font-size:12px;font-weight:800;color:#fff;text-shadow:0 0 3px #000;pointer-events:none}#teaJoy.on::after{display:none}body.touch #teaJoy{display:block}#teaS.sm~#teaJoy{width:92px;height:92px;left:14px;bottom:62px}#teaS.sm~#teaJoy i{left:18px;top:18px}#teaS.sm~#teaJoy::after{top:32px}'
+'#teaZz{position:absolute;transform:translate(-50%,0);margin-top:5px;padding:1px 8px;border-radius:999px;background:rgba(20,16,50,.78);color:#bff5c4;font-size:12px;font-weight:800;white-space:nowrap;pointer-events:none;display:none}'
+'.teaOc{position:absolute;left:0;width:100%;overflow:hidden;pointer-events:none}.teaOc>i{position:absolute;left:0;width:100%;display:block;background-size:100% 100%;background-repeat:no-repeat}#teaS.ph .teaOc,#teaS.ph .teaWs{display:none}'
+'.teaWs{position:absolute;width:0;height:0;pointer-events:none;z-index:1;opacity:0;animation:teaWsT var(--d,3s) linear var(--dl,0s) infinite}.teaWs:before,.teaWs:after{content:"";position:absolute;background:#fff;border-radius:2px;box-shadow:0 0 4px #fff}.teaWs:before{left:calc(var(--s)*var(--tz,1)*-1);top:-.8px;width:calc(var(--s)*var(--tz,1)*2);height:1.6px}.teaWs:after{top:calc(var(--s)*var(--tz,1)*-.7);left:-.8px;height:calc(var(--s)*var(--tz,1)*1.4);width:1.6px}@keyframes teaWsT{0%,58%{opacity:0;transform:translateX(0) scale(.5)}70%{opacity:.95;transform:translateX(3px) scale(1.15)}82%{opacity:.25;transform:translateX(5px) scale(.8)}100%{opacity:0;transform:translateX(7px) scale(.5)}}'
+'.teaSh{position:absolute;width:44px;height:14px;margin:-7px 0 0 -22px;border-radius:50%;background:rgba(0,0,0,.28);pointer-events:none}'
+'.teaN{position:absolute;width:96px;height:96px;margin:-90px 0 0 -48px;background:center/contain no-repeat;pointer-events:none;transform-origin:50% 94%}#teaS:not(.ph) .teaN{clip-path:inset(0 0 var(--npcCut,30%) 0)}'
+'.teaA{position:absolute;width:44px;height:44px;margin:-40px 0 0 -22px;background:center/contain no-repeat;pointer-events:none;transform-origin:50% 92%}   /* 老師 12-14：「小動物翻頁像紙片很怪，直接切換就好」——轉向不做翻面動畫 */'
+'#teaL .teaWk.teaDish,.nt #teaL .teaWk.teaDish{filter:none;height:auto}#teaL .teaWk.teaDish{position:absolute;width:5.2%;aspect-ratio:1;transform:translate(-50%,-100%);cursor:pointer;display:flex;align-items:center;justify-content:center;pointer-events:auto;animation:teaDishF 2.4s ease-in-out infinite}.teaDish>*{width:100%!important;height:100%!important;font-size:min(4.2vw,7vh)!important;line-height:1;text-align:center;animation:teaDishG 1.6s ease-in-out infinite alternate}.teaDish::before{content:"";position:absolute;inset:-35%;border-radius:50%;background:radial-gradient(circle,#fff6b8cc,#ffd75a55 45%,transparent 70%);animation:teaDishG 1.6s ease-in-out infinite alternate;z-index:-1}@keyframes teaDishF{0%,100%{margin-top:0}50%{margin-top:-1.2%}}@keyframes teaDishG{from{filter:drop-shadow(0 0 4px #ffe680) brightness(1);opacity:.85}to{filter:drop-shadow(0 0 14px #ffd23a) brightness(1.18);opacity:1}}'
+'.teaWk{position:absolute;width:8.2%;height:auto;transform:translate(-50%,-100%);filter:drop-shadow(0 4px 3px #48220866);cursor:pointer}#teaS.nt .teaWk{filter:brightness(.8) saturate(.89) drop-shadow(0 4px 3px #26132a99)}@keyframes fgShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px) rotate(-1deg)}40%{transform:translateX(6px) rotate(1deg)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}'
+'.teaT{position:absolute;transform:translate(-50%,-100%);padding:5px 12px;min-height:44px;min-width:44px;border-radius:999px;border:2px solid #f2b632;background:linear-gradient(#2b3358,#1a1d2e);color:#fff6d0;font-weight:800;font-size:14px;white-space:nowrap;cursor:pointer;box-shadow:0 3px 0 #0c0e1a;display:flex;align-items:center;gap:4px;font-family:inherit}'
+'.teaT.far{opacity:.92;min-height:30px;min-width:32px;padding:2px 10px;justify-content:center;font-size:13px;border-color:rgba(242,182,50,.7)}.teaT.far::after{content:"";position:absolute;inset:-8px}'   /* ★ 老師 12-13「茶館要顯示各互動功能物件的名稱標籤」：遠的名牌也一直顯示名稱(只是小一號)，靠近的那一個放大跳動 */
+'#teaVid{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;opacity:0;transition:opacity .8s;pointer-events:none}#teaVid.on{opacity:1}#teaVid.bx{-webkit-mask-image:linear-gradient(#0000 0,#000 2.5%,#000 97.5%,#0000 100%);mask-image:linear-gradient(#0000 0,#000 2.5%,#000 97.5%,#0000 100%)}'
+'#teaAcc,#teaGm{pointer-events:auto;cursor:pointer;padding:4px 12px;border-radius:999px;background:rgba(20,16,50,.82);border:2px solid #8fb8ff;color:#eaf2ff;font-weight:800;font-size:14px;white-space:nowrap}#teaGm{border-color:#ff9a6a;color:#ffe9dc}#teaS.sm #teaAcc,#teaS.sm #teaGm{font-size:13px;padding:2px 8px;border-width:1px}'
+'#teaNmB{pointer-events:auto;cursor:pointer;padding:4px 12px;border-radius:999px;background:rgba(20,16,50,.82);border:2px solid #8fd6a0;color:#eaffea;font-weight:800;font-size:14px;white-space:nowrap}#teaS.sm #teaNmB{font-size:11px;padding:2px 8px;border-width:1px}'
+'#teaDyn{position:absolute;inset:0;pointer-events:none;overflow:hidden}#teaDyn i{position:absolute;display:block;pointer-events:none;will-change:opacity,transform}'
+'.tdG{aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,214,120,.5),rgba(255,170,60,.2) 42%,rgba(255,150,40,0) 70%);mix-blend-mode:screen;animation:tdFl 3s ease-in-out infinite}'
+'@keyframes tdFl{0%,100%{opacity:.35;transform:scale(.96)}22%{opacity:.85;transform:scale(1.05)}40%{opacity:.5}63%{opacity:1;transform:scale(1.08)}82%{opacity:.6}}'
+'.tdS{width:2.6%;aspect-ratio:1;margin:-1.3% 0 0 -1.3%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(255,255,255,.15) 50%,rgba(255,255,255,0) 72%);opacity:0;animation:tdSt 4.2s linear infinite}'
+'@keyframes tdSt{0%{opacity:0;transform:translate(0,0) scale(.5)}18%{opacity:.75}60%{opacity:.4}100%{opacity:0;transform:translate(35%,-330%) scale(1.7)}}'
+'.tdF{width:.9%;aspect-ratio:1;margin:-.45% 0 0 -.45%;border-radius:50%;background:radial-gradient(circle,#f6ffb0 0,#d8ff5a 30%,rgba(190,255,80,.35) 55%,rgba(190,255,80,0) 75%);animation:tdMv 10s ease-in-out infinite alternate,tdBk 3s ease-in-out infinite}'
+'@keyframes tdMv{0%{transform:translate(0,0)}25%{transform:translate(260%,-180%)}50%{transform:translate(-140%,-320%)}75%{transform:translate(-300%,120%)}100%{transform:translate(180%,220%)}}@keyframes tdBk{0%,100%{opacity:.1}45%{opacity:1}60%{opacity:.85}}'
+'.tdT{width:.34%;aspect-ratio:1;border-radius:50%;background:#fff8d8;box-shadow:0 0 3px 1px rgba(255,240,180,.8);animation:tdTw 3s ease-in-out infinite}@keyframes tdTw{0%,100%{opacity:.05}50%{opacity:.95}}'
+'.teaT i.teaBd{position:absolute;right:-7px;top:-8px;min-width:24px;height:24px;padding:0 5px;border-radius:12px;background:#e0342c;border:2px solid #fff;color:#fff;font-style:normal;font-size:14px;font-weight:900;line-height:20px;box-shadow:0 0 0 3px rgba(224,52,44,.35);text-align:center;box-sizing:border-box;animation:teaBob .9s ease-in-out infinite}'
+'.teaT.on{border-color:#fff3a8;box-shadow:0 3px 0 #0c0e1a,0 0 0 3px rgba(255,243,168,.55)}'
+'@keyframes teaBob{0%,100%{transform:translate(-50%,-100%)}50%{transform:translate(-50%,-112%)}}'
+'#teaHud .tui,#teaFriends .tui{width:1.55em;height:1.55em;object-fit:contain;vertical-align:middle;margin:-.35em .25em -.3em -.2em;filter:drop-shadow(0 1px 1px #0008)}#teaHud>span,#teaHud>button{display:inline-flex;align-items:center;pointer-events:auto}'
+'#teaS.sm #teaHud{flex-wrap:nowrap;gap:3px}#teaS.sm #teaHud .tui,#teaS.sm #teaFriends .tui{width:1.35em;height:1.35em;margin:-.3em .15em -.3em -.15em}#teaS.sm #teaHud .tlab{display:none}#teaS.sm #teaHud>*{white-space:nowrap}#teaS.sm #teaStars{font-size:12px!important;padding:2px 7px!important;border-width:1px!important}#teaS.sm #teaFriends button{padding:2px 6px!important;min-height:24px!important;font-size:12px!important}#teaS.sm #teaAcc,#teaS.sm #teaGm,#teaS.sm #teaNmB{font-size:12px!important;padding:2px 7px!important}'
+'#teaSide{display:none}#tea.side #teaSide{display:flex;flex-direction:column;gap:6px;position:fixed;left:0;top:0;bottom:0;padding:6px 4px;box-sizing:border-box;overflow-y:auto;z-index:9600;background:linear-gradient(90deg,rgba(10,12,30,.72),rgba(10,12,30,.45));scrollbar-width:none}'
+'#tea.side #teaSide #teaHud{position:static!important;display:flex;flex-direction:column;align-items:stretch;flex-wrap:nowrap!important;gap:5px!important;margin:0!important}#tea.side #teaSide #teaHud>*{white-space:normal!important;justify-content:flex-start;text-align:left;margin:0!important}#tea.side #teaSide #teaFriends{flex-direction:column;align-items:stretch}#tea.side #teaSide #teaFriends button{text-align:left}#tea.side #teaSide .tlab{display:inline!important;font-weight:800}#tea.side #teaSide .tlab::after{content:"\\A";white-space:pre}#tea.side #teaSide #teaTt{display:block!important;line-height:1.5}#tea.side #teaSide #teaHud>*,#tea.side #teaSide #teaFriends button{font-size:12px!important;padding:4px 5px!important;border-radius:12px!important;letter-spacing:-.02em;border-width:2px!important;min-height:0!important}#tea.side #teaSide #teaStars small{display:none}#tea.side #teaSide .tui{width:18px!important;height:18px!important;margin:0 3px 0 0!important}#tea.side #teaSide #teaTeam .tr{font-size:12px}'
+'#tea.side #teaSide #teaTW{position:static!important;top:auto!important;left:auto!important;align-items:stretch}#tea.side #teaSide #teaTeam{position:static!important}'
+'#tea.side #teaSide [hidden]{display:none!important}'
+'#tea.side #teaSide{overflow:visible!important}#tea.side #teaSide #teaTeam .tr{white-space:nowrap!important;overflow:visible!important;max-width:none!important;width:max-content;text-shadow:0 1px 2px #000,0 0 4px #000}#tea.side #teaSide #teaTeam,#tea.side #teaSide #teaTW{overflow:visible!important}#tea.side #teaSide #teaTeam .tr u{margin-left:6px;font-size:.72em!important;line-height:1.3;padding:0 6px;border-radius:8px;background:#ffd34d;color:#4a2a00!important;text-decoration:none;text-shadow:none!important;-webkit-text-stroke:0!important;vertical-align:middle}'   /* ★ 12-19 老師「茶館中隊伍的名稱文字可以覆蓋到背景圖上」：電腦版側欄放大後，隊伍名單整行顯示、可以超出側欄蓋到茶館場景上(加黑邊好讀) */
+'.tuiE{display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:1.05em;line-height:1}#tea.side #teaSide .tuiE{font-size:17px;margin:0 3px 0 0}'
+'#tea.side1 #teaSide #teaHud{grid-template-columns:1fr!important}#tea.side1 #teaSide #teaConnect,#tea.side1 #teaSide #teaStars,#tea.side1 #teaSide #teaAcc,#tea.side1 #teaSide #teaGm{aspect-ratio:auto!important;min-height:64px!important;font-size:12px!important}#tea.side1 #teaSide #teaConnect .tui,#tea.side1 #teaSide #teaStars .tui,#tea.side1 #teaSide #teaAcc .tui,#tea.side1 #teaSide #teaGm .tui{width:36px!important}'
+'#teaHud #teaStars,#teaHud #teaAcc,#teaHud #teaGm,#teaHud #teaConnect,#teaHud #teaCopy{background:linear-gradient(180deg,#3d8fbf,#1f5a7d)!important;border:2px solid #8fd3f4!important;color:#fff!important;box-shadow:0 3px 0 #0e3348,0 4px 10px rgba(0,0,0,.4)!important;text-shadow:0 1px 2px rgba(0,0,0,.6);font-weight:900!important;cursor:pointer}'
+'#tea #teaStars{position:relative!important;inset:auto!important;overflow:visible!important;z-index:2}#tea #teaStars .stDot{position:absolute!important;right:-11px;top:-12px;z-index:9;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:10px;background:#e8453c;border:2px solid #fff;color:#fff;font:800 12px/16px system-ui,"Noto Sans TC",sans-serif;text-align:center;letter-spacing:0;pointer-events:none}'
 +'#teaHud #teaStars{background:linear-gradient(180deg,#b8902c,#7d5e12)!important;border-color:#ffd166!important;color:#fff6d0!important}#teaHud #teaGm{background:linear-gradient(180deg,#a04a24,#6b2f16)!important;border-color:#ff9f43!important}'
+'#teaHud #teaStars:active,#teaHud #teaAcc:active,#teaHud #teaGm:active,#teaHud #teaConnect:active{transform:translateY(2px);box-shadow:0 1px 0 #0e3348!important}'
+'#teaHud #teaTt,#teaHud #teaKc{background:linear-gradient(180deg,#6b4423,#3e2612)!important;border:2px solid #e0b562!important;color:#fff3cf!important;box-shadow:inset 0 1px 0 rgba(255,230,170,.35),0 3px 8px rgba(0,0,0,.45)}'
+'#tea.side #teaSide #teaHud{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important}#tea.side #teaSide #teaFriends{display:contents}#tea.side #teaSide #teaHud>#teaTt,#tea.side #teaSide #teaHud>#teaKc,#tea.side #teaSide #teaHud>#teaNmB,#tea.side #teaSide #teaHud>#teaPre,#tea.side #teaSide #teaHud>#teaSvH,#tea.side #teaSide #teaOp,#tea.side #teaSide #teaCopy{grid-column:1 / -1}'
+'#tea.side #teaSide #teaTt{order:1}#tea.side #teaSide #teaKc{order:2}#tea.side #teaSide #teaNmB{order:3}#tea.side #teaSide #teaConnect{order:4}#tea.side #teaSide #teaStars{order:5}#tea.side #teaSide #teaAcc{order:6}#tea.side #teaSide #teaGm{order:7}#tea.side #teaSide #teaCopy,#tea.side #teaSide #teaOp{order:8}#tea.side #teaSide #teaPre,#tea.side #teaSide #teaSvH{order:9}'
+'#tea.side #teaSide #teaConnect,#tea.side #teaSide #teaStars,#tea.side #teaSide #teaAcc,#tea.side #teaSide #teaGm{display:flex;flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;aspect-ratio:1;min-height:0!important;padding:3px 2px 4px!important;border-width:3px!important;border-radius:14px!important;font-size:11px!important;line-height:1.1!important;letter-spacing:0!important;white-space:normal!important}'
+'#tea.side #teaSide #teaConnect .tui,#tea.side #teaSide #teaStars .tui,#tea.side #teaSide #teaAcc .tui,#tea.side #teaSide #teaGm .tui{width:62%!important;height:auto!important;aspect-ratio:1;margin:0 0 2px!important}'
+'#teaHud{position:absolute;left:10px;top:8px;right:10px;display:flex;gap:8px;align-items:center;pointer-events:none;z-index:9500;flex-wrap:wrap}'
+'#teaHud span{padding:5px 12px;border-radius:999px;background:rgba(20,16,50,.82);border:2px solid #f2b632;color:#fff6d0;font-weight:800;font-size:14px}'
+'#teaS.sm #teaHud{left:4px;top:3px;gap:4px}#teaS.sm #teaHud span{font-size:11px;padding:2px 8px;border-width:1px}#teaS.sm #teaHelp{font-size:10px;padding:2px 8px;bottom:2px}#teaS.sm .teaT{font-size:12px;padding:3px 9px}#teaS.sm .teaT.far{min-width:26px;min-height:24px;font-size:12px;padding:1px 7px}'
+'.teaT[data-id="stars"]{display:none!important}'   /* ★ T1218eq 老師：茶館右側的天賦星盤按鈕移除(和左側那顆功能重複；J 鍵和左側按鈕照舊) */
+'.teaNm.pOn{background:#ffd23a;color:#3a2400;border-color:#fff}.teaNm{position:absolute;transform:translate(-50%,0);margin-top:5px;padding:1px 8px;border-radius:999px;background:rgba(20,16,50,.78);border:1px solid rgba(255,255,255,.55);color:#fff;font-size:13px;font-weight:800;white-space:nowrap;pointer-events:none}#teaS.sm .teaNm{font-size:11px;padding:0 6px;margin-top:2px}'
+'#teaTW{position:absolute;left:10px;top:50px;z-index:9500;display:flex;flex-direction:column;align-items:flex-start;gap:4px;pointer-events:none}'
+'#teaOp{pointer-events:auto;display:flex;gap:5px;align-items:center}#teaOpL,#teaFind{display:flex;align-items:center;gap:4px;min-height:30px;padding:2px 10px;border-radius:999px;border:2px solid #f2b632;background:linear-gradient(#2b3358,#1a1d2e);color:#fff6d0;font-weight:800;font-size:13px;white-space:nowrap;cursor:pointer;font-family:inherit}#teaOpL.off{opacity:.75;cursor:default}#teaOpC{width:17px;height:17px;margin:0;accent-color:#f2b632}#teaS.sm #teaOpL,#teaS.sm #teaFind{font-size:12px;min-height:26px;padding:1px 8px;border-width:1px}'
+'#teaRoom{pointer-events:auto;cursor:pointer;position:relative;padding:5px 12px;border-radius:999px;border:2px solid #8a5a12;background:linear-gradient(#ffe98a,#ffc93c);color:#3a2600;font-weight:800;font-size:14px;white-space:nowrap}#teaRoom::after{content:"";position:absolute;inset:-7px -4px}'
+'#teaTeam{display:none;flex-direction:column;gap:4px;pointer-events:none}'
+'#teaTeam .tr{display:flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:999px;background:rgba(20,16,50,.84);border:2px solid #8a93c8;color:#fff;font-size:14px;font-weight:800;white-space:nowrap}'
+'#teaTeam .tr s{text-decoration:none;font-weight:700;color:#cfe0ff;margin-left:-4px}#teaTeam .tr.solo{font-size:13px;padding:2px 9px 2px 3px}#teaTeam .tr.solo i{width:26px;height:26px;background-size:208px 156px;background-position:-13px -4px}#teaS.sm #teaTeam .tr.solo{font-size:11px;padding:0 6px 0 2px}#teaS.sm #teaTeam .tr.solo i{width:18px;height:18px;background-size:144px 108px;background-position:-9px -3px}'
 +'@media (pointer:fine){#tea.side #teaTeam{gap:1px}#tea.side #teaTeam .tr{font-size:10.5px!important;padding:0 6px 0 1px!important;gap:3px;line-height:1.15;border-width:1.5px}#tea.side #teaTeam .tr i{width:17px!important;height:17px!important;background-size:136px 102px!important;background-position:-8.5px -3px!important}#tea.side #teaTeam .tr s{font-size:.85em}#tea.side #teaTeam .tr u{font-size:.68em!important;margin-left:3px}}'   /* ★ 12-19 老師「PC 版茶館左下的隊伍名單字太大、距離太遠，適當縮小」 */
+'#teaTeam .tr.me{border-color:#f2b632}#teaTeam .tr i{width:34px;height:34px;border-radius:50%;background-color:#dfeaf5;background-repeat:no-repeat;background-size:272px 204px;background-position:-17px -5px;flex:none}'
+'#teaTeam .tr em{font-style:normal;font-size:13px;padding:1px 8px;border-radius:999px;background:#5b6488;color:#fff}#teaTeam .tr em.go{background:#e08a1a}#teaTeam .tr em.pick{background:#2f7fd0}#teaTeam .tr em.ok{background:#2f9d55}#teaTeam .tr em.off{background:#a33}#teaTeam .tr u{text-decoration:none;font-size:12px;color:#ffe27a}'
+'#teaS.sm #teaHud{top:37px}#teaS.sm #teaTW{left:4px;top:62px;gap:3px}#teaS.sm #teaRoom{font-size:12px;padding:3px 9px;border-width:1px}#teaS.sm #teaTeam{gap:2px}#teaS.sm #teaTeam .tr{font-size:12px;padding:1px 7px 1px 2px;border-width:1px;gap:4px}#teaS.sm #teaTeam .tr i{width:24px;height:24px;background-size:192px 144px;background-position:-12px -3px}#teaS.sm #teaTeam .tr em{font-size:11px;padding:0 6px}#teaS.sm #teaTeam .tr u{font-size:11px}'
+'#teaHelp{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);padding:4px 14px;border-radius:999px;background:rgba(20,16,50,.7);color:#e8f0ff;font-size:13px;pointer-events:none;z-index:9500;white-space:nowrap}'
+'#teaFx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:9400}'
+'#teaS::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:9399;--fade:#0d1a14,#0d1a1480 30%,#0d1a141c 70%,#0d1a1400;background:linear-gradient(to right,var(--fade)) left/5% 100%,linear-gradient(to left,var(--fade)) right/5% 100%,linear-gradient(to bottom,var(--fade)) top/100% 7.5%,linear-gradient(to top,var(--fade)) bottom/100% 7.5%;background-repeat:no-repeat}'
+'#teaS.teaDepth .teaOc{display:none}#teaS.teaDepth #teaBg{visibility:hidden}'

+'#teaMask{position:absolute;inset:0;z-index:9600;display:none}'
+'#teaHole{position:absolute;border-radius:50%;box-shadow:0 0 0 4000px rgba(0,0,0,.74);border:3px solid #ffe27a;pointer-events:none;transition:all .35s}'
+'#teaHand{position:absolute;font-size:40px;pointer-events:none;animation:teaPt .7s ease-in-out infinite;transition:left .35s,top .35s}'
+'@keyframes teaPt{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,12px)}}'
+'#teaTalk{position:absolute;left:50%;transform:translateX(-50%);width:min(92%,640px);background:#fffaf0;border:3px solid #d99a12;border-radius:16px;padding:10px 14px;color:#3a2a10;font-size:16px;line-height:1.55;display:flex;gap:10px;align-items:center;box-shadow:0 6px 0 rgba(0,0,0,.3)}'
+'#teaTalk img{width:64px;height:64px;object-fit:contain;flex:none}#teaTalk b{color:#8a5a12}'
+'#teaTalk button{min-height:44px;min-width:88px;border-radius:12px;border:2px solid #d99a12;background:linear-gradient(#ffe98a,#ffc93c);font:inherit;font-weight:800;color:#3a2600;cursor:pointer;flex:none}'
/* ★ 12-14 老師：「全螢幕後的茶館字都好小，都放大」——茶館裡的字和按鈕跟著茶館圖實際顯示的寬度等比放大(--tz：圖寬 1080 時 1 倍、1620 時 1.5 倍、2160 時 2 倍，由 fit() 算；不會小於 1)。
   手機橫放(.sm)另外把名牌提高到 14px、資訊列 13px、底部說明 12px。只動字級與版面，下面這一整段是覆蓋用的樣式 */
+'.teaT,.teaT.far{font-size:calc(14px*var(--tz,1));padding:calc(2px*var(--tz,1)) calc(10px*var(--tz,1));min-height:calc(32px*var(--tz,1));min-width:calc(32px*var(--tz,1));gap:calc(4px*var(--tz,1));justify-content:center;opacity:1}.teaT::after{content:"";position:absolute;inset:calc(-8px*var(--tz,1))}'
+'.teaT i.teaBd{right:calc(-7px*var(--tz,1));top:calc(-8px*var(--tz,1));min-width:calc(24px*var(--tz,1));height:calc(24px*var(--tz,1));padding:0 calc(5px*var(--tz,1));border-radius:calc(12px*var(--tz,1));font-size:calc(14px*var(--tz,1));line-height:calc(20px*var(--tz,1))}'
+'#teaTeam .tr,#teaTeam .tr i,#teaTeam .tr.me{border:0!important;box-shadow:none!important;outline:0;background-color:#12152788;text-shadow:0 1px 3px #111}'
+'#teaHud{left:calc(10px*var(--tz,1));top:calc(8px*var(--tz,1));gap:calc(8px*var(--tz,1))}#teaHud span{padding:calc(5px*var(--tz,1)) calc(12px*var(--tz,1));font-size:calc(14px*var(--tz,1))}'
+'.teaNm{font-size:calc(13px*var(--tz,1));padding:calc(1px*var(--tz,1)) calc(8px*var(--tz,1));margin-top:calc(5px*var(--tz,1))}'
+'#teaTW{left:calc(10px*var(--tz,1));top:calc(50px*var(--tz,1));gap:calc(4px*var(--tz,1))}#teaOp{gap:calc(5px*var(--tz,1))}#teaOpL,#teaFind{min-height:calc(32px*var(--tz,1));padding:calc(2px*var(--tz,1)) calc(10px*var(--tz,1));font-size:calc(14px*var(--tz,1));gap:calc(4px*var(--tz,1))}#teaOpC{width:calc(17px*var(--tz,1));height:calc(17px*var(--tz,1))}'
+'#teaRoom{padding:calc(5px*var(--tz,1)) calc(12px*var(--tz,1));font-size:calc(14px*var(--tz,1))}#teaTeam{gap:calc(4px*var(--tz,1))}'
+'#teaTeam .tr{gap:calc(6px*var(--tz,1));padding:calc(3px*var(--tz,1)) calc(10px*var(--tz,1)) calc(3px*var(--tz,1)) calc(4px*var(--tz,1));font-size:calc(14px*var(--tz,1))}#teaTeam .tr i{width:calc(34px*var(--tz,1));height:calc(34px*var(--tz,1));background-size:calc(272px*var(--tz,1)) calc(204px*var(--tz,1));background-position:calc(-17px*var(--tz,1)) calc(-5px*var(--tz,1))}#teaTeam .tr em{font-size:calc(13px*var(--tz,1));padding:calc(1px*var(--tz,1)) calc(8px*var(--tz,1))}#teaTeam .tr u{font-size:calc(12px*var(--tz,1))}'
+'#teaHelp{bottom:calc(8px*var(--tz,1));padding:calc(4px*var(--tz,1)) calc(14px*var(--tz,1));font-size:calc(14px*var(--tz,1))}#teaHand{font-size:calc(40px*var(--tz,1))}'
+'#teaTalk{width:min(92%,calc(640px*var(--tz,1)));font-size:calc(16px*var(--tz,1));padding:calc(10px*var(--tz,1)) calc(14px*var(--tz,1));gap:calc(10px*var(--tz,1));border-radius:calc(16px*var(--tz,1))}#teaTalk img{width:calc(64px*var(--tz,1));height:calc(64px*var(--tz,1))}#teaTalk button{min-height:calc(44px*var(--tz,1));min-width:calc(88px*var(--tz,1));padding:0 calc(12px*var(--tz,1));border-radius:calc(12px*var(--tz,1))}'
+'#teaS.sm .teaT,#teaS.sm .teaT.far{font-size:14px;min-height:26px;min-width:28px;padding:1px 7px}#teaS.sm #teaHud span{font-size:13px}#teaS.sm #teaHelp{font-size:12px}#teaS.sm .teaNm{font-size:12px}#teaS.sm #teaOpL,#teaS.sm #teaFind,#teaS.sm #teaRoom,#teaS.sm #teaTeam .tr{font-size:13px}#teaS.sm #teaTeam .tr em,#teaS.sm #teaTeam .tr u{font-size:12px}'
+'#teaNmB{font-size:calc(14px*var(--tz,1));padding:calc(4px*var(--tz,1)) calc(12px*var(--tz,1))}#teaS.sm #teaNmB{font-size:13px;padding:2px 8px}'
+'#teaSk{display:none}#teaMask.ang #teaSk{display:block;flex:none;border:0;background:none;color:#8a5a78;font:inherit;font-size:calc(13px*var(--tz,1));text-decoration:underline;padding:8px 4px;cursor:pointer}'
+'#teaAngF,#teaAngI{display:none}#teaMask.ang #teaTalk>img{display:none!important}#teaMask.ang #teaAngI{display:block;flex:none;width:calc(64px*var(--tz,1));line-height:0;filter:drop-shadow(0 0 6px #fff3a0)}#teaTalk #teaAngI img{display:block;width:100%;height:auto}#teaMask.ang #teaTalk{border-color:#e7a9d0;background:#fff7fc}'
+'#teaMask.ang #teaAngF{display:block;position:absolute;margin:calc(-48px*var(--tz,1)) 0 0 calc(-33px*var(--tz,1));width:calc(66px*var(--tz,1));height:calc(83px*var(--tz,1));pointer-events:none;animation:teaAngFl 2.2s ease-in-out infinite alternate}#teaAngF b{display:block;width:100%;height:100%;background:url(../muzha-test/img/npc_angel_fly.webp) 0 0/400% 100% no-repeat;animation:teaAngFr .8s steps(1) infinite;filter:drop-shadow(0 0 8px #fff3a0) drop-shadow(0 2px 2px rgba(0,0,0,.4))}#teaAngF.pop{animation:teaAngPop .45s ease-out,teaAngFl 2.2s .45s ease-in-out infinite alternate}'
+'@keyframes teaAngFr{0%{background-position:0 0}25%{background-position:33.333% 0}50%{background-position:66.667% 0}75%{background-position:100% 0}}@keyframes teaAngFl{from{transform:translateY(-6%)}to{transform:translateY(10%)}}@keyframes teaAngPop{0%{transform:scale(.6) rotate(-12deg)}60%{transform:scale(1.18) rotate(6deg)}100%{transform:scale(1)}}'
+'#mbox.teaFixM{display:flex;flex-direction:column;overflow:hidden}#mbox.teaFixM>*{flex:none}#mbox.teaFixM>.teaScr{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:4px}#mbox.teaFixM>.row{margin-top:8px}.teaScr .bagR small.teaD{display:block;color:#3d6b4a;font-weight:700;line-height:1.35;font-size:13px}.teaScr .bagR>div{min-width:0}.teaScr .bagR .mb{flex:none}'
+'.teaAB{width:calc(54px*var(--tz,1));height:calc(54px*var(--tz,1));font-size:calc(16px*var(--tz,1));left:calc(10px*var(--tz,1));bottom:calc(10px*var(--tz,1))}.teaAB i{font-size:calc(11px*var(--tz,1));line-height:calc(15px*var(--tz,1));padding:0 calc(4px*var(--tz,1))}#teaS.sm .teaAB{width:46px;height:46px;font-size:13px;left:6px;bottom:6px}#teaJmpB{left:calc(72px*var(--tz,1))}#teaRollB{left:calc(134px*var(--tz,1))}#teaS.sm #teaJmpB{left:58px}#teaS.sm #teaRollB{left:110px}'
+'#teaNmB{font-size:calc(15px*var(--tz,1))}#teaS.sm #teaNmB{font-size:13px}#teaHelp{background:rgba(14,12,40,.9);color:#fff;font-weight:700;border:1px solid rgba(255,255,255,.35)}';
 s.textContent+=`
 #teaS .teaT,#teaS .teaT.far,#teaS .teaT.on{border:0;box-shadow:none;outline:none;color:#fff;letter-spacing:.04em;text-shadow:0 1px 3px #15120c,0 0 4px #161414;background:linear-gradient(90deg,#10172070,#10172042 78%,transparent);border-radius:5px;gap:6px;font-weight:600;padding:3px 12px 3px 7px}
 #teaS .teaT.far{background:#12171833;font-size:clamp(12px,1.15vw,18px);min-height:28px}
 #teaS .teaT.on{background:linear-gradient(90deg,#141d2ab0,#161e2e77 80%,transparent);min-height:38px}
 #teaS .teaT.on::before{content:"F";color:#373328;text-shadow:none;background:#fff9eaed;border-radius:4px;min-width:22px;line-height:22px;font:700 16px/22px system-ui}
 #teaS .teaT:focus-visible{outline:2px solid #fff7dc}
 @media(pointer:coarse){#teaS .teaT.on::before{display:none}#teaS .teaT.on{min-height:44px}}
 `
 s.textContent+=`
#teaFriends{display:flex;align-items:center;gap:5px;pointer-events:auto;flex-wrap:wrap}
#teaFriends button,#teaFriends #teaOpL{font:700 clamp(12px,1.3vw,18px) system-ui;min-height:34px;cursor:pointer;padding:4px 9px;border:1px solid #dbbb75;border-radius:18px;background:#242240e6;color:#fff8df}
#teaFriends #teaCopy{background:#ffe39c;color:#492c12;font-variant-numeric:tabular-nums}
#teaFriends #teaOpL span{padding:0;border:none;background:none;font-size:inherit;color:inherit}
#teaFriends #teaOpC{accent-color:#2ab581;width:17px;height:17px;margin:0}
#teaFriends #teaOpL:has(input:checked){background:#225e4e}
#teaFriends button:active{filter:brightness(.85)}
#teaFriends [hidden]{display:none}
#teaS.sm #teaFriends button,#teaS.sm #teaFriends #teaOpL{min-height:28px;padding:3px 6px}
/* 桌面設施、隊員、登入與連線工具列跟著茶館舞台縮放。 */
@media (min-width:1000px) and (min-height:680px){
 #teaS:not(.sm) .teaT.far,#teaS:not(.sm) .teaT.on{font-size:max(17px,15px * var(--tz));font-weight:800;min-height:calc(24px * var(--tz));background:#140d08a8;border-radius:10px;letter-spacing:0}
 #teaS:not(.sm) .teaT.on{background:#153836eb;color:#fff3aa}
 #teaS .teaT.on::before{font-size:calc(12px * var(--tz));line-height:1.35;min-width:1.35em}
 #teaS #teaAcc,#teaS #teaGm,#teaS #teaFriends button,#teaS #teaFriends #teaOpL{font-size:max(16px,14px * var(--tz));padding:.25em .66em;border-radius:2em}
 #teaFriends #teaOpC{width:1em;height:1em}
 #teaTeam .tr.solo{font-size:max(15px,13px * var(--tz));padding:.1em .55em .1em .15em;background:#0b1236c7}
 #teaTeam .tr.solo i{width:1.54em;height:1.54em;background-size:12.32em 9.24em;background-position:-.77em -.24em}
 #teaTeam .tr.solo s{margin-left:0}
}
`
 /* ★ 12-20 老師「這是PC版，請優化所有的選單和文字尺寸及位置，每個都要完整顯示且不會互相重疊覆蓋」：只改電腦版(body 沒有 .touch)。
    左側欄整欄已經用 zoom 等比放大，欄內的字改用固定小字(不再乘 --tz，以前會放大兩次)；開放搜尋/搜尋茶館改上下兩顆、邀請鈕整顆放進欄內、
    隊員狀態標籤縮小並可換行留在欄內；跟朋友連線／天賦星盤／登入 從大方塊改成一行的長鈕(省空間、不鬆散)；底部操作說明和版本字搬進左側欄最下面(不再壓到門口的角色名牌和右下表情鈕)。 */
 s.textContent+=`
#tea.pcside #teaSide{gap:5px}
#tea.pcside #teaSide #teaTt{display:flex!important;flex-wrap:wrap;align-items:center;gap:2px 3px;line-height:1.25}
#tea.pcside #teaSide #teaTt .tlab{margin-right:auto}
#tea.pcside #teaSide #teaTt .tui{width:16px!important;height:16px!important;margin:0!important}
#tea.pcside #teaSide #teaTt .tlab::after{content:none}
#tea.pcside #teaSide #teaConnect,#tea.pcside #teaSide #teaStars,#tea.pcside #teaSide #teaAcc,#tea.pcside #teaSide #teaGm{grid-column:1 / -1;aspect-ratio:auto!important;flex-direction:row!important;justify-content:flex-start!important;text-align:left!important;min-height:30px!important;padding:3px 7px!important;border-width:2px!important;border-radius:12px!important;font-size:12px!important;white-space:nowrap!important}
#tea.pcside #teaSide #teaConnect .tui,#tea.pcside #teaSide #teaStars .tui,#tea.pcside #teaSide #teaAcc .tui,#tea.pcside #teaSide #teaGm .tui{width:22px!important;height:22px!important;margin:0 5px 0 0!important}
#tea.pcside #teaSide #teaStars small{display:inline!important;margin-left:4px;opacity:.75}
#tea.pcside #teaSide #teaOp{flex-direction:column;align-items:stretch;gap:4px}
#tea.pcside #teaSide #teaOpL,#tea.pcside #teaSide #teaFind{font:700 12px/1.2 system-ui,"Noto Sans TC",sans-serif!important;min-height:26px!important;padding:3px 6px!important;border-radius:13px!important;border-width:1px!important;justify-content:center!important;width:100%;box-sizing:border-box;white-space:nowrap;letter-spacing:0!important}
#tea.pcside #teaSide #teaOpC{width:14px!important;height:14px!important}
#tea.pcside #teaSide #teaRoom{display:block;box-sizing:border-box;width:100%;font-size:12px!important;padding:5px 4px!important;border-radius:13px;text-align:center;white-space:nowrap;letter-spacing:0}
#tea.pcside #teaSide #teaRoom::after{inset:-3px 0}
#tea.pcside #teaSide #teaTeam{gap:3px!important;width:100%}
#tea.pcside #teaSide #teaTeam .tr{display:flex!important;flex-wrap:wrap;align-items:center;white-space:normal!important;width:auto!important;max-width:100%!important;box-sizing:border-box;gap:1px 3px!important;font-size:11px!important;line-height:1.3!important;padding:2px 4px 2px 2px!important;border-radius:9px!important;background-color:#0b1236b0!important}
#tea.pcside #teaSide #teaTeam .tr b{white-space:nowrap}
#tea.pcside #teaSide #teaTeam .tr s{margin-left:-2px;font-size:.88em}
#tea.pcside #teaSide #teaTeam .tr u{font-size:9.5px!important;margin-left:0!important;padding:0 4px!important;line-height:14px!important}
#tea.pcside #teaSide #teaTeam .tr em{margin-left:auto;font-size:10px!important;padding:0 6px!important;line-height:16px;border-radius:8px;white-space:nowrap}
#tea.pcside #teaSide #teaHelp{position:static!important;transform:none!important;left:auto!important;bottom:auto!important;margin-top:auto!important;white-space:normal!important;font-size:11px!important;line-height:1.45;padding:6px 7px!important;border-radius:10px!important;text-align:left;flex:none}
#tea.pcside #teaSide #teaVer{position:static!important;align-self:flex-start;font-size:10px!important;padding:1px 7px!important;white-space:nowrap;flex:none}
body:not(.touch) #tea:not(.side) #teaTW{top:auto!important;bottom:calc(74px*var(--tz,1))}
body:not(.touch) #tea:not(.side) #teaHelp{bottom:auto;top:var(--hudB,calc(52px*var(--tz,1)))}
body:not(.touch) #tea:not(.side) #teaTeam .tr{font-size:12px!important}
body:not(.touch) #tea:not(.side) #teaTeam .tr i{width:24px!important;height:24px!important;background-size:192px 144px!important;background-position:-12px -3px!important}
body:not(.touch) #tea:not(.side) #teaTeam .tr em{font-size:11px!important;padding:0 6px!important}
`
 document.head.appendChild(s)
 /* ★ 12-22 Codex 茶館面板美術(星夜鳶尾側欄＋按鈕底紋)：只套 #tea 左側欄，一定要排在茶館樣式最後載入；圖 img/astral_iris.webp 相對於 muzha-test/ */
 try{var lk=document.createElement('link');lk.id='teaArtCss';lk.rel='stylesheet';lk.href='../muzha-test/tea-art.css?v='+(window.MZ_TEST_VER||'');document.head.appendChild(lk)}catch(e){}}
/* ★ T1218ar 老師 12-19「茶館的上方選單重新排版集中在上方列，並且生圖片產生圖示(比照荒島)」：
   登入/GM/稱呼併進上方列；每顆前面加圖示。正式圖 tea_ui_<k>.webp 由 Codex 生(96×96 去背，荒島 island_ui_ 同畫風)，交件前先借荒島同畫風圖示。 */
const TUI_TMP={house:'camp',day:'day',night:'sleep',login:'char',friends:'friends',kc:'codex',stars:'talent',gm:'build'},TUI_OK={house:1,day:1,night:1,rain:1,fog:1,login:1,friends:1,kc:1,stars:1,gm:1}   /* ★ T1218at Codex 茶館圖示 10 張已交件驗收 */
const TUI_EMO={day:'☀️',night:'🌙',rain:'🌧️',fog:'🌫️'}   /* ★ T1218at 天氣三張還沒有圖，先用表情符號同尺寸暫代(Codex 生 tea_ui_sunny/rain/fog) */
function tui(k){if(!TUI_OK[k]&&TUI_EMO[k])return '<i class="tui tuiE">'+TUI_EMO[k]+'</i>';return '<img class="tui" alt="" draggable="false" src="'+(TUI_OK[k]?'../muzha-test/img/tea_ui_'+k+'.webp':'../minigame/img/island_ui_'+TUI_TMP[k]+'.webp')+'">'}
// 單人茶館只顯示入口。隊長真的開房後，房號才來自連線大廳。
function roomControlsBar(){
 const title=$('teaTt'),op=$('teaOp'),bar=document.createElement('div')
 bar.id='teaFriends'
 bar.innerHTML='<button id="teaConnect">'+tui('friends')+'跟朋友連線</button><button id="teaCopy" hidden title="複製六位數房號"></button>'
 title.after(bar);bar.appendChild(op)
 ;['teaNmB','teaAcc','teaGm'].forEach(id=>{const e=$(id);if(e)$('teaHud').appendChild(e)})   /* 登入／GM／稱呼搬到上方列 */
 ;(()=>{const w=$('teaStars')?.querySelector('.tuiW');if(w)w.outerHTML=tui('stars');const g=$('teaGm');if(g)g.innerHTML=tui('gm')+'GM 選單'})()
 bar.onpointerdown=e=>e.stopPropagation()
 $('teaConnect').onclick=()=>{
  if(NET||tutOn)return
  if(A.tutDone===false){A.toast('先完成小天使的新手教學，再跟朋友連線',2200);return}
  /* ★ 12-20 老師：不跳出茶館，在茶館裡開連線大視窗(邀請好友過來／加入好友房間／好友列表) */
  if(window.MZSocial){window.MZSocial.open();return}
  const url=new URL(location.href)
  url.searchParams.delete('room');url.searchParams.set('mp','1')
  url.searchParams.set('v',window.MZ_TEST_VER)
  location.assign(url.href)
 }
 $('teaCopy').onclick=async()=>{
  const code=NET&&NET.code
  if(!/^\d{6}$/.test(code||''))return
  let copied=false
  try{await navigator.clipboard.writeText(code);copied=true}catch(_){
   const input=document.createElement('input')
   input.style.cssText='position:fixed;top:0;opacity:0;font-size:16px'
   input.value=code;input.readOnly=true;document.body.appendChild(input)
   try{input.focus();input.select();input.setSelectionRange(0,6);copied=document.execCommand('copy')}catch(_){}
   input.remove()
  }
  if(copied)A.toast('已複製房號 '+code,1600)
  else window.prompt('請複製房號',code)
 }
 function fitBar(){
  const hud=$('teaHud'),tw=$('teaTW')
  tw.style.top=(hud.offsetTop+hud.offsetHeight+4)+'px';stage.style.setProperty('--hudB',(hud.offsetTop+hud.offsetHeight+6)+'px');layT=0
 }
 if(window.ResizeObserver)new ResizeObserver(fitBar).observe($('teaHud'))
 else window.addEventListener('resize',fitBar)
}
function renderRoomCode(){
 const code=NET&&NET.code,copy=$('teaCopy')
 $('teaConnect').hidden=!!NET;copy.hidden=!code
 if(copy.dataset.code!==(code||'')){copy.dataset.code=code||'';copy.textContent=code?'房號 '+code+'  ⧉ 複製':''}
}
/* ★ T1218ha 老師 12-30「iPad 在茶館沒有虛擬搖桿」：左下角固定一顆，推多少走多快、推到底 1 秒才跑；點地板走過去照舊(觸控時改用走的，不會一點就衝過去) */
var JOY={id:null,x:0,y:0,m:0,run:0,fT:0};
function joyOff(){JOY.id=null;JOY.x=JOY.y=JOY.m=JOY.run=JOY.fT=0;var j=$('teaJoy');if(j){j.classList.remove('on');j.firstChild.style.transform=''}}
/* 位置：左側欄下方有空就放那裡，沒空就放到側欄右邊、坐下鈕上方；開視窗或教學時藏起來 */
var joyPutT=0;
function joyPut(){var j=$('teaJoy');if(!j)return;var hide=modalOn()||tutOn?'hidden':'';if(j.style.visibility!==hide)j.style.visibility=hide;if(hide||JOY.id!==null||T-joyPutT<.5&&T>=joyPutT)return;joyPutT=T;
 var sd=$('teaSide'),w=j.offsetWidth;if(!w)return;var x=0,b=0,H=innerHeight,on=el.classList.contains('side')&&sd,sb=$('teaSitB').getBoundingClientRect(),sr=stage.getBoundingClientRect();
 if(on){var r=sd.getBoundingClientRect(),end=0;[].forEach.call(sd.querySelectorAll('#teaHud>*,.tr,#teaFriends button'),function(e){var q=e.getBoundingClientRect();if(q.height)end=Math.max(end,q.bottom)});if(r.width>=w+8&&H-end>w+26){x=(r.width-w)/2;b=Math.max(12,Math.min(84,H-end-w-14))}}
 if(!x){x=Math.max(14,sr.left+14);b=Math.max(14,H-sb.top+16)}
 j.style.left=Math.round(x)+'px';j.style.bottom=Math.round(b)+'px'}
function joyInit(){var j=document.createElement('div');j.id='teaJoy';j.innerHTML='<i></i>';el.appendChild(j);
 function mv(e){var r=j.getBoundingClientRect(),R=r.width/2,dx=e.clientX-r.left-R,dy=e.clientY-r.top-R,l=Math.hypot(dx,dy),k=l>R?R/l:1,n=performance.now();j.firstChild.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
  JOY.m=Math.pow(Math.max(0,Math.min(1,(l-R*.18)/(R*.78))),1.7);JOY.x=l?dx/l:0;JOY.y=l?dy/l:0;if(l<R*.82){JOY.run=0;JOY.fT=0}else if(l>=R*.96&&!JOY.fT)JOY.fT=n}
 j.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();if(modalOn()||tutOn)return;JOY.id=e.pointerId;keys={};tgt=pend=null;j.classList.add('on');try{j.setPointerCapture(e.pointerId)}catch(_){}mv(e)});
 j.addEventListener('pointermove',function(e){if(e.pointerId===JOY.id)mv(e)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){j.addEventListener(t,function(e){if(e.pointerId===JOY.id)joyOff()})});
 ['touchend','touchcancel'].forEach(function(t){addEventListener(t,function(e){if(JOY.id!==null&&!e.touches.length)joyOff()},{capture:true,passive:true})});
 addEventListener('blur',joyOff)}
function openStars(){if(tutOn||modalOn()||!window.MazeStars)return;keys={};tgt=pend=null;window.MazeStars.open(W(),()=>A.whStore(),modal,()=>{A.closeModal();hud()},function(n,s){try{A.sfx(n,s)}catch(e){}})}
function build(){css();el=document.createElement('div');el.id='tea';
 el.innerHTML='<div id="teaVer" title="版本"></div><div id="teaS"><img id="teaBg" alt=""><canvas id="teaS9" aria-hidden="true" style="position:absolute;left:0;top:0;width:100%;height:100%;display:none;pointer-events:none"></canvas><div id="teaL"></div><canvas id="teaFx"></canvas><div id="teaHud"><span id="teaTt">🍵 冒險者茶館</span><span id="teaKc"></span><button id="teaStars" class="teaAB" style="position:static;width:auto;height:auto;pointer-events:auto;border:2px solid #f8d17d;border-radius:24px;background:#191938;color:#ffdf90;font:inherit;font-weight:bold;padding:4px 10px;white-space:nowrap;cursor:pointer">'+'<span class="tuiW"></span>天賦星盤 <small style="opacity:.75">J</small></button><span id="teaPre" style="display:none"></span><span id="teaSvH" style="display:none"></span></div><div id="teaTW"><div id="teaNmR" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span id="teaNmB"></span><span id="teaAcc" style="display:none"></span><span id="teaGm" style="display:none">🛠 GM 選單</span></div><span id="teaRoom" style="display:none"></span><div id="teaOp" style="display:none"><label id="teaOpL"><input type="checkbox" id="teaOpC"><span>開放搜尋</span></label><button id="teaFind">🔍 搜尋茶館</button></div><div id="teaTeam"></div></div><div id="teaHelp"></div><button id="teaSitB" class="teaAB">坐下<i>G</i></button><button id="teaRollB" class="teaAB">滾<i>Shift</i></button><button id="teaJmpB" class="teaAB">跳<i>空白</i></button><div id="teaMask"><div id="teaHole"></div><div id="teaHand">👇</div><div id="teaAngF"><b></b></div><div id="teaTalk"><img alt=""><span id="teaAngI"><img src="../muzha-test/img/npc_angel_bust.webp" alt="小天使"></span><div style="flex:1" id="teaTx"></div><button id="teaNx">下一步</button><button id="teaSk">先等一下</button></div></div></div>';
 document.body.appendChild(el);stage=$('teaS');joyInit();roomControlsBar();setTimeout(function(){try{keyRefresh()}catch(e){}},0);
 /* ★ T1218as 老師 12-19「茶館所有選單和隊伍列都放在左邊多出來的區域」：寬螢幕左側空白夠寬(≥96px)時，上方選單＋隊伍列搬進左側欄；iPad 等沒有左側空白的維持上方一列 */
 var sd=document.createElement('div');sd.id='teaSide';el.appendChild(sd);sd.onpointerdown=function(e){e.stopPropagation()};
 try{$('teaVer').textContent='免登入試玩版 · '+(window.MZ_TEST_VER||'')}catch(e){}
 var bg=$('teaBg');bg.onload=function(){bgOk=true;bg.style.display='block';stage.classList.remove('ph');stage.style.background='#0d1a14';[].forEach.call(stage.querySelectorAll('.teaPh'),function(e){e.remove()})};bg.onerror=function(){bgOk=false;bg.style.display='none'};
 $('teaStars').onclick=function(){openStars()};
 stage.addEventListener('pointerdown',function(e){if(tutOn||e.target.closest?.('.teaAB'))return;var t=e.target.closest&&e.target.closest('.teaT,.teaWk');var r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;if(room)[x,y]=room.invert(x,y);
   if(t){var s=spotById(t.dataset.id);if(s){goSpot(s);e.preventDefault();return}}
   stand();pend=null;tgt={x:x,y:y}});
 $('teaOp').addEventListener('pointerdown',function(e){e.stopPropagation()});$('teaOpC').addEventListener('change',function(){if(NET&&NET.setOpen)NET.setOpen($('teaOpC').checked)});$('teaFind').addEventListener('click',function(e){e.preventDefault();if(NET&&NET.find&&!tutOn)NET.find()});
 $('teaRoom').addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();if(NET&&NET.menu&&!tutOn)NET.menu()});
 document.addEventListener('keydown',function(e){if(!open)return;if(e.code==='Space'||e.key===' ')e.stopPropagation();if(e.code==='KeyJ'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&!e.target?.closest?.('input,textarea,select,[contenteditable]')){var mb=document.getElementById('mbox');if(mb&&mb.classList.contains('mzStars')&&modalOn()){e.preventDefault();var ex=document.getElementById('stExit');if(ex)ex.click();return}if(!modalOn()&&!tutOn){e.preventDefault();openStars();return}}   /* ★ T1218ai 老師 12-19：J 開關天賦星盤 */
 if(modalOn()||tutOn)return;var k=e.key.toLowerCase();keys[k]=1;if(e.repeat||e.target?.closest?.('input,textarea,select,[contenteditable]'))return
 if((k==='p'||e.code==='KeyP')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing){
  e.preventDefault();e.stopPropagation();teaSwap();return}
 });
 /* ★ 12-19 老師「茶館中點選左邊的角色頭像就可以開啟 P 的編組換角色」：P 鍵和點頭像共用 */
 /* ★ 12-23 有暫停中的探險(存檔回茶館)：原本點頭像整個擋掉，連解鎖英雄都不行 ⇒ 改成打開英雄召集「只能看、只能解鎖，不能換隊」(A.lockForm)；
    探險還開著在茶館休息(A.resting)照舊擋，提示改成說清楚什麼時候可以 */
 function teaSwap(){if(!open||modalOn()||tutOn)return;
  var held=!NET&&A.sv&&A.sv();
  if(A.resting||held&&!A.lockForm){A.toast('有暫停中的探險，結算後才能換角；要解鎖英雄也請等結算後，再點左邊的角色頭像',3200);return}
  keys={};tgt=pend=null;
  var after=function(){
   teaPicked=true;var c=chars[0];if(c){c.k=A.leader;c.el.style.backgroundImage='url('+A.img(c.k,'walk')+')';c.el.style.backgroundSize='';c._sh=null;c._bk=null;sitOk(c.k)}
   teamDraw();hud()
  };
  if(held){A.toast('⏸ 有暫停中的探險：現在只能看英雄、解鎖英雄，不能換隊伍',3200);A.lockForm(after);return}
  if(NET)A.pickTea(NET.hero,NET.pickHero);
  else (A.teaForm?function(cb){A.teaForm(cb)}:function(cb){A.pickTea(chars[0]?.k||A.leader,null,cb)})(after);
 }
 window.__mzTeaSwap=teaSwap;
 document.addEventListener('keydown',function(e){if(!open)return;if(modalOn()||tutOn)return;var k=e.key.toLowerCase();if(e.repeat||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;if(k==='p'||e.code==='KeyP')return;
 if(TEA_MVK.indexOf(e.code)>=0){var n=performance.now();if(lastMK.c===e.code&&n-lastMK.t<300)RUNK=1;lastMK={c:e.code,t:n}}
 {var rc='ShiftLeft';try{if(typeof kmCur==='function')rc=kmCur('roll')||rc}catch(x){}if(e.code===rc||rc==='ShiftLeft'&&e.code==='ShiftRight'){e.preventDefault();e.stopPropagation();teaRoll();return}}
 if(k==='f'||e.code==='KeyF'){e.preventDefault();e.stopPropagation();if(near)act(near);else if(nearP)peerMenu(nearP)}
 else if(k===' '){jump();e.preventDefault()}else if(k==='g')sitTog()});
 [['teaSitB',sitTog],['teaJmpB',jump],['teaRollB',teaRoll]].forEach(function(a){var b=$(a[0]);if(b)b.onclick=function(e){e.stopPropagation();a[1]()}});
 document.addEventListener('keyup',function(e){keys[e.key.toLowerCase()]=0});
 window.addEventListener('resize',function(){fit();setTimeout(function(){try{layLabels()}catch(e){}tutPos()},380);layT=0});document.addEventListener('visibilitychange',function(){if(!vid)return;try{if(document.hidden)vid.pause();else if(open){var p=vid.play();if(p&&p.catch)p.catch(function(){})}}catch(e){}})}
function modalOn(){if($('fieldBook')?.open)return true;if($('mzSetW'))return true;   /* ★ 12-19 設定視窗開著時茶館不搶按鍵(改快捷鍵時按 F、空白不會順便觸發茶館) */if(window.__mzGear?.isOpen())return true;var m=$('modal'),f=$('form'),mu=$('mpUI');return (mu&&mu.style.display==='flex')||(m&&m.style.display==='flex')||(f&&f.style.display&&f.style.display!=='none')||$('lxdex')?.style.display==='block'}
function sideSet(){var sd=$('teaSide');if(!sd)return;var m=stage.offsetLeft||(innerWidth-stage.offsetWidth)/2,on=m>=96,z=on&&stage._sz>1?stage._sz:1;sd.style.zoom=z;sd.style.width=Math.max(0,m/z)+'px';el.classList.toggle('side',on);el.classList.toggle('side1',on&&m<120);var hd=$('teaHud'),tw=$('teaTW');var hp=$('teaHelp'),vr=$('teaVer'),ps=on&&!document.body.classList.contains('touch');el.classList.toggle('pcside',ps);if(ps){if(hp.parentNode!==sd||hd.parentNode!==sd){sd.appendChild(hd);sd.appendChild(tw);sd.appendChild(hp);if(vr)sd.appendChild(vr)}}else{if(hp.parentNode!==stage)stage.appendChild(hp);if(vr&&vr.parentNode!==el)el.insertBefore(vr,el.firstChild);if(on){if(hd.parentNode!==sd){sd.appendChild(hd);sd.appendChild(tw)}}else if(hd.parentNode!==stage){stage.insertBefore(hd,hp);stage.insertBefore(tw,hp)}}layT=0}   /* ★ 12-20 電腦版有左側欄時，底部操作說明和版本字搬進左側欄最下面 */
/* ★ 12-19 老師「PC 版左上方選單太小了，放大到跟那些設施名稱一樣大」：電腦大螢幕(寬≥1100、橫向)時左側選單整欄放大(設施名稱是 14px×tz，選單原本 12px ⇒ 放大 tz×1.17)，左邊留不夠寬就把茶館場景往右推、不蓋住場景 */
function fit(){if(!el)return;var w=innerWidth,h=innerHeight,sw=Math.min(w,h*1.5),sh,ml=0;stage._sz=1;if(w>=1100&&w>h){var z=Math.round(Math.max(1,Math.min(2.4,sw/1080))*1.17*100)/100,P=Math.round(150*z);if(w-sw<2*P){sw=Math.min(sw,w-P-6);ml=2*P-(w-sw)}stage._sz=z}stage.style.marginLeft=ml>0?ml+'px':'';sh=sw/1.5;stage.style.width=sw+'px';stage.style.height=sh+'px';stage._k=sw/1536*1.5;stage.classList.toggle('sm',sw<760);var tz=Math.max(1,Math.min(2.4,sw/1080));tz=Math.round(tz*100)/100;document.documentElement.style.setProperty('--tz',tz);try{sideSet()}catch(e){}}
/* ★ 12-14 老師：「現在坐下來很怪，要特別畫。先取消茶館中靠近椅子的坐下動作。改成可以用野外的坐下、跳躍功能。」
   椅子的「坐下」先關掉(CHAIR_ON，等專用的坐姿圖畫好再開)；改成跟迷宮野外一樣：G 鍵／「坐下」鈕＝原地坐下休息(一移動就站起來)，空白鍵／「跳」鈕＝跳一下。
   連線：位置封包第 6 欄 99＝坐著、98＝正在跳(舊版看不懂就當 0，不影響)。 */
/* ★ 12-14 坐姿圖第一批到了，程式已接好(自己的英雄有坐下圖才開放坐椅子)，但十張椅子的位置和桌椅遮擋還沒一張一張對準(實測人會浮在椅背上、近側椅子被桌子整個蓋住)，
   所以 CHAIR_ON 先維持關；對準後把 CHAIR_ON 改 true 即可。測試可用 window.__mzTea._chair(1) 暫時打開。 */
function chOn(){try{return CHAIR_ON&&!!(chars&&chars[0])}catch(e){return false}}   /* ★ T1218ai 沒有椅子坐姿圖的英雄也能坐(用蹲坐格) */
var CHAIR_ON=true,HOP=0,HOP_T=.42,HOP_H=30,zzEl=null;
/* ★ 12-20 老師「茶館中也要能跑步和翻滾」：照迷宮操作——連按兩下方向鍵＝跑步(放開就停)、翻滾鍵(預設 Shift)＝往前翻滾；點地板走很遠時自動跑；手機多一顆「滾」鈕 */
var RUNK=0,ROLL=0,ROLL_T=.33,ROLLCD=0,RDX=0,RDY=0,lastMK={c:'',t:0},TEA_MVK=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
function teaRoll(){if(!open||modalOn()||tutOn||ROLL>0||ROLLCD>0||HOP>0)return;stand();var dx=0,dy=0;if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;if(keys.w||keys.arrowup)dy-=1;if(keys.s||keys.arrowdown)dy+=1;if(JOY.id!==null&&JOY.m>0){dx=JOY.x;dy=JOY.y}
 if(!dx&&!dy){if(P.dir===2)dx=P.face<0?-1:1;else dy=P.dir===1?-1:1}var l=Math.hypot(dx,dy)||1;RDX=dx/l;RDY=dy/l;ROLL=ROLL_T;ROLLCD=.5;tgt=null;pend=null;try{A.sfx('sfx-evade',.3)}catch(e){}}
function hopY(t){return t>0?Math.sin((1-t/HOP_T)*Math.PI)*HOP_H:0}
function sitTog(){if(modalOn()||tutOn)return;if(P.sit){stand();return}if(HOP>0)return;tgt=null;pend=null;P.back=null;P.sit={floor:1,a8:P.a8==null?(P.dir===1?4:P.dir===2?(P.face<0?6:2):0):P.a8};A.sfx('sfx-sel',.35);   /* 老師 12-14：坐下換成輕音(選擇中) */A.toast('坐下休息一下（一移動就站起來）',1500)}
function jump(){if(modalOn()||tutOn||HOP>0||ROLL>0)return;stand();HOP=HOP_T;A.sfx('sfx-evade',.3)}
function nmAsk(){var NM=window.__mzName;if(!NM||modalOn()||tutOn)return;if(NM.fixed()){A.toast('你用的是主遊戲的稱呼，要改請到主遊戲改',2200);return}NM.ask(function(){nmPaint()},{change:1})}
try{addEventListener('mzname',function(){try{if(open){nmPaint();teamDraw()}}catch(e){}})}catch(e){}   /* 主遊戲暱稱讀到後，茶館左上角馬上換 */
function nmPaint(){var b=$('teaNmB'),NM=window.__mzName;if(!b||!NM)return;var n=NM.get();b.style.display=n&&!NET?'':'none';   /* 連線時左上隊伍列已經有自己的稱呼(點自己那一列就能改)，這顆不顯示，免得擠到上方橫幅 */
 b.textContent='🪪 '+n+(NM.fixed()?'':' ✏');layT=0;accInit();b.onclick=function(e){e.stopPropagation();if(modalOn()||tutOn)return;if(NM.fixed()){A.toast('你用的是主遊戲的稱呼，要改請到主遊戲改',2200);return}NM.ask(function(){nmPaint()},{change:1})}}
/* ---------- 帳號：登入／登出、GM 選單入口 ----------
   老師 12-14：「原有獨立試玩版的茶館左上的玩家名稱旁新增登入/登出帳號功能。也讓gm可以開啟gm選單。」
   ● 用試玩版自己的連線核心 mp_core.js(window.MZNet)：獨立的登入狀態，跟主遊戲互不影響；不讀寫玩家正式存檔。這裡沒有任何信箱或名單。
   ● 沒登入過的人不會載入任何登入程式；按了「登入」才載入。登入過(本機記一個記號 mzt_acc)下次進茶館會自動還原登入狀態。
   ● GM 判定沿用 MZNet.isGM()(雲端 mzAdmins)；只有 GM 看得到「GM 選單」鈕，按下去另開 gm.html(那一頁自己會再檢查一次)。
   ● 連線大廳裡(NET)不顯示這兩顆：連線時換帳號會讓自己從房間掉出去。 */
var ACC={gm:false,ld:null,hooked:false,busy:false};
function accFlag(v){try{if(v===undefined)return localStorage.getItem('mzt_acc')==='1';if(v)localStorage.setItem('mzt_acc','1');else localStorage.removeItem('mzt_acc')}catch(e){}return false}
function accNet(cb){var done=function(){var N=window.MZNet||null;if(N&&!ACC.hooked){ACC.hooked=true;try{N.onAuth(function(){accGm()})}catch(e){}}cb(N)};
  if(window.MZNet){done();return}if(ACC.ld){ACC.ld.push(done);return}ACC.ld=[done];var fin=function(){var q=ACC.ld||[];ACC.ld=null;q.forEach(function(f){f()})};
  if(window.__mzMP&&window.__mzMP.on){var n=0,t=setInterval(function(){if(window.MZNet||++n>60){clearInterval(t);fin()}},250);return}   /* 連線版自己會載入，等它 */
  var e=document.createElement('script');e.src='../muzha-test/mp_core.js';e.onload=fin;e.onerror=fin;document.head.appendChild(e)}
/* ★ T1218dw 公開試玩版：登入／登出後要整頁重新載入，切換帳號紀錄／裝置紀錄(mz_account.js 提供) */
function accPub(){try{return parent!==window&&parent.__mzPubAcct||null}catch(e){return null}}
function accUser(){var N=window.MZNet,u=null;try{u=N&&N.user()}catch(e){}return u&&!u.anon?u:null}
var gmEpoch=0,gmUid=null;
function accGm(){

  var N=window.MZNet,u=accUser(),epoch=++gmEpoch;
  ACC.gm=false;gmUid=null;accPaint();
  if(!N||!u||!u.uid)return;
  N.isGM().then(function(ok){
    var current=accUser();
    if(epoch!==gmEpoch||!current||current.uid!==u.uid||window.MZNet!==N)return;
    ACC.gm=!!ok;gmUid=ok?u.uid:null;accPaint();
  },function(){});
}
/* ★ T1218ev 老師 12-24「先做 GM 帳號修改自己存檔的功能，同主遊戲」：GM 選單多一項「✏️ 修改我的存檔」；主遊戲登入的 GM 也看得到 GM 鈕(直接開修改存檔) */
function gmMenu(){var pub=gmAllowed(),se=false;try{se=!!(A.gmSelf&&A.gmSelf.ok())}catch(er){}if(pub&&!se)return openGmSettings();if(!pub&&se)return gmSelfOpen();if(!pub)return;
 modal('<h2>🔧 GM 選單</h2><div class="row" style="flex-direction:column;gap:10px"><button class="mb pri" id="gmM1" style="min-height:48px;font-size:17px">✏️ 修改我的存檔</button><button class="mb" id="gmM2" style="min-height:48px;font-size:17px">⚙️ GM 設定頁</button><button class="mb" id="teaX" style="min-height:44px">關閉</button></div>');
 $('gmM1').onclick=function(){gmSelfOpen()};$('gmM2').onclick=function(){A.closeModal();openGmSettings()};closeBtn('teaX')}
var GMS={q:''};
function gmSelfOpen(msg){var G=A.gmSelf;if(!G||!G.ok())return;var D=G.load(),e=A.esc,IN='width:84px;font-size:17px;min-height:40px;text-align:center',
 inp=function(t,k,v,max,nm,min){return '<input type="number" class="gmsI" data-t="'+t+'" data-k="'+e(k)+'" data-o="'+v+'" data-n="'+e(nm)+'" min="'+(min||0)+'" max="'+max+'" value="'+v+'" style="'+IN+'">'};
 var h='<h2>✏️ 修改我的存檔（GM）</h2><p style="margin:2px 0 8px;font-size:14px">只會改<b>你自己這個 GM 帳號</b>在幻境的存檔。改好按最下面的「儲存」。'+(D.cloudLv?'<br>英雄等級有接主遊戲雲端，只能調高。':'')+'</p>';
 if(msg)h+='<p id="gmsMsg" style="background:#eaffea;border:2px solid #5cb85c;border-radius:10px;padding:8px 12px;font-size:15px;font-weight:700;text-align:left">'+msg+'</p>';
 h+='<div class="gmsL" style="max-height:52vh;overflow:auto;text-align:left"><div style="font-weight:800;margin:4px 0">📦 數量</div>'+D.rows.map(function(r){return '<div class="bagR" style="font-size:16px;gap:8px"><div style="flex:1;min-width:0">'+e(r.n)+'<small>　上限 '+r.max+'</small></div>'+inp(r.t,r.k,r.v,r.max,r.n)+'</div>'}).join('');
 h+='<div style="font-weight:800;margin:10px 0 4px">🧙 英雄（等級 1～'+((D.heroes[0]||{}).cap||99)+'、招式 1～'+D.SKL_MAX+'、爆發 1～'+D.BUL_MAX+'）</div><input type="text" id="gmsQ" placeholder="🔍 找英雄名字" value="'+e(GMS.q)+'" style="width:100%;box-sizing:border-box;font-size:16px;min-height:40px;margin-bottom:4px">';
 h+=D.heroes.map(function(o){return '<div class="bagR gmsH" data-hn="'+e(o.n)+'" style="font-size:15px;gap:6px;flex-wrap:wrap"><div style="flex:1;min-width:120px;font-weight:800">'+e(o.n)+'</div><label>等級 '+inp('lv',o.k,o.L,o.cap,o.n+' 等級',1)+'</label>'+o.sk.map(function(q){return '<label title="'+e(q.nm)+'">'+(q.n==='s1'?'技一 ':'技二 ')+inp('sk',o.k+'|'+q.n,q.L,D.SKL_MAX,o.n+'「'+q.nm+'」',1)+'</label>'}).join('')+'<label>爆發 '+inp('bul',o.k,o.bul,D.BUL_MAX,o.n+' 爆發',1)+'</label></div>'}).join('')+'</div>';
 h+='<div class="row"><button class="mb pri" id="gmsGo" style="min-height:48px;font-size:18px">💾 儲存</button><button class="mb" id="gmsRe" style="min-height:48px">🔄 重新讀取</button><button class="mb" id="teaX" style="min-height:48px">關閉</button></div>';
 modal(h);closeBtn('teaX');var box=$('mbox'),flt=function(){var q=GMS.q=String($('gmsQ').value||'').trim();[].forEach.call(box.querySelectorAll('.gmsH'),function(r){r.style.display=!q||r.dataset.hn.indexOf(q)>=0?'':'none'})};$('gmsQ').oninput=flt;flt();
 $('gmsRe').onclick=function(){gmSelfOpen()};
 var go=$('gmsGo');go.onclick=function(){var ch=[];[].forEach.call(box.querySelectorAll('.gmsI'),function(el){var v=String(el.value||'').trim();if(v==='')return;var n=parseInt(v,10),o=+el.dataset.o;if(isNaN(n))return;n=Math.max(+el.min||0,Math.min(+el.max,n));if(n===o)return;ch.push({t:el.dataset.t,k:el.dataset.k,o:o,n:n,n0:el.dataset.n})});
  if(!ch.length){A.toast('沒有任何修改',1800);return}
  if(!go._ask){go._ask=1;go.textContent='確定改 '+ch.length+' 項？再按一次';return}
  var r=G.apply(ch);if(!r||!r.ok){A.toast(r&&r.why==='stale'?'讀取之後這些數值又變了（'+r.stale.join('、')+'），請重新讀取再改':r&&r.why==='run'?'探險中不能改，回茶館再改':'沒有改成，存檔沒有變動',3600);go._ask=0;go.textContent='💾 儲存';return}
  try{A.sfx('sfx-level-up',.6)}catch(er){}hud();gmSelfOpen((r.saved?'✅ 已儲存：':'⚠ 改好了但這台存檔寫入失敗：')+r.done.map(function(t){return '<br>・'+e(t)}).join('')+(r.fail.length?'<br><span style="color:#c0392b">❌ 沒改成：'+r.fail.map(e).join('、')+'</span>':''))}}
function gmAllowed(){var u=accUser();return !!(ACC.gm&&gmUid&&u&&u.uid===gmUid)}
function openGmSettings(){
  if(!gmAllowed())return;
  try{var w=window.open('../muzha-test/gm.html','mzGM','popup,width=1000,height=800,resizable=yes,scrollbars=yes');
    if(w){w.focus();return}
  }catch(err){}
  if(A&&A.toast)A.toast('請允許此網站開啟彈出式視窗',2400);
}
/* ★ T1218m 老師 12-18「所有的視窗都可 esc 關閉，有些關閉前仍須要確認的保留確認流程」：
   茶館裡開著視窗時按 Esc ＝ 幫玩家按那個視窗自己的「返回／關閉」鈕(會跳確認的照樣跳確認，不直接關)。百科全書看書頁按 Esc 先回書架，書架再按一次關掉。 */
window.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||e.repeat||e.isComposing||!open||tutOn)return;
  if(e.target?.closest?.('input[type=search],input[type=text],textarea,[contenteditable]')&&e.target.value)return;
  if(document.querySelector('dialog[open]'))return;
  var m=$('modal');if(!(m&&m.style.display==='flex'))return;
  var box=$('mbox');if(!box)return;
  var vis=function(b){return b&&!b.disabled&&b.offsetParent!==null};
  var ids=['libBack','libShelfBack','libClose','teaX','wildClose','fgBack','whX','tX','mX','tiX','tgX','gdX','gBack','viewBack','levelBack'],b=null;
  for(var i=0;i<ids.length&&!b;i++){var c=box.querySelector('#'+ids[i]);if(vis(c))b=c}
  if(!b)b=[].slice.call(box.querySelectorAll('button')).find(function(x){return vis(x)&&/^\s*(✖|×|✕|‹|←|返回|關閉|收起|取消|離開)/.test(x.textContent||'')})||null;
  if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();b.click();
},true);
window.addEventListener('keydown',function(e){
  if(e.key!=='F10'||!e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!gmAllowed())return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat)openGmSettings();
},true);
/* ★ 老師 12-14：「茶館中右上角的選單要有離開茶館(回到遊戲主畫面)的選項。」
   右上角 ⚙️ 控制選單(mz_set.js，和迷宮共用)在茶館裡打開時，多一顆「🚪 離開茶館」：從主遊戲進來＝關掉體驗版回主遊戲；獨立試玩版＝回迷宮首頁。
   按兩下才離開(防誤觸)。只呼叫關閉函式，不傳任何資料。(原本左上那顆「回主遊戲」拿掉，不重複佔位) */
function bkMain(){try{var T=window.top;if(T&&T!==window&&T!==parent&&typeof T._mzClose==='function')return T}catch(e){}return null}
function lvGo(){if(NET&&window.__mzMP?.lobbyOn?.()){window.__mzMP.exitLobby().then(lvGo,function(){});return}try{bgmStop()}catch(e){}try{wsOff()}catch(e){}var T=bkMain();if(T){try{const a=parent.MZTrialAccount;if(a)return a.finish(()=>T._mzClose());T._mzClose()}catch(e){}return}try{if(parent&&parent!==window&&parent.__mzSolo)parent.__mzSolo()}catch(e){}}
function lvHook(){var M=window.MZSET;if(!M||!M.open||M.open._tea)return;var o=M.open;M.open=function(){var r=o.apply(this,arguments);try{lvAdd()}catch(e){}return r};M.open._tea=1}
function lvAdd(){var w=document.getElementById('mzSetW');if(!w||w.querySelector('.teaLv')||!(window.__mzTea&&window.__mzTea.isOpen&&window.__mzTea.isOpen()))return;
 var x=w.querySelector('.mzs-x');if(!x)return;var main=!!bkMain(),solo=false;try{solo=!!(parent&&parent!==window&&parent.__mzSolo)}catch(e){}
 /* ★ 老師 12-14：「茶館中右上角也新增存檔回到迷宮首頁的功能。」
    兩顆各管一件事、不重複：「💾 存檔回迷宮首頁」＝先把倉庫／茶館進度存好，回到迷宮自己的首頁(暫停中的探險留著，下次進茶館到門口還能繼續)；
    「🚪 離開茶館」只在從主遊戲進來時出現＝整個關掉、回主遊戲。獨立試玩版原本的「離開茶館」目的地就是迷宮首頁，所以改成只留上面那一顆。按兩下才動作(防誤觸)。 */
 /* ★ 12-20 老師「暫停時回到首頁儲存－再按一次儲存的按鈕字放大、配色改醒目」：主字 24px 粗體、說明另起一行；按第一下變成橘紅閃爍的「再按一次」 */
 if(!document.getElementById('teaLvCss')){var cs=document.createElement('style');cs.id='teaLvCss';cs.textContent='#mzSetW .teaLv{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:64px;padding:8px 14px!important;border-width:3px!important;border-radius:14px!important;font-size:24px!important;font-weight:900!important;line-height:1.2!important;cursor:pointer}#mzSetW .teaLv small{display:block;font-size:14px;font-weight:700;opacity:.85}#mzSetW .teaLv.ask{background:linear-gradient(180deg,#ff7a3d,#e0331f)!important;border-color:#fff1c7!important;color:#fff!important;font-size:27px!important;animation:teaLvAsk .7s ease-in-out infinite;text-shadow:0 2px 0 rgba(0,0,0,.35)}@keyframes teaLvAsk{50%{box-shadow:0 0 0 4px #ffd34d,0 0 26px rgba(255,140,40,.95);transform:scale(1.015)}}';document.head.appendChild(cs)}
 var two=function(b,txt,sub,go){b.innerHTML='<span>'+txt+'</span><small>'+sub+'</small>';var t=0;b.addEventListener('click',function(){if(Date.now()-t<3000){try{x.click()}catch(e){}go();return}t=Date.now();b.classList.add('ask');b.innerHTML='<span>👉 再按一次：'+txt+'</span><small>3 秒內再按一下才會執行</small>';setTimeout(function(){if(b.parentNode){b.classList.remove('ask');b.innerHTML='<span>'+txt+'</span><small>'+sub+'</small>'}},3000)})};
 if(solo){var s=document.createElement('button');s.type='button';s.className='teaLv teaSvHome';s.style.cssText='grid-column:1/-1;border-color:#c47a00;background:linear-gradient(180deg,#ffe27a,#ffb627);color:#4a2600';
  var pend=false;try{pend=!!(A&&A.sv&&A.sv())}catch(e){}two(s,'💾 存檔回迷宮首頁',pend?'進度都會存好；暫停中的探險會留著，下次到門口可以繼續':'倉庫、幻境知識幣和茶館進度都會存好',svHome);x.parentNode.insertBefore(s,x)}
 if(main){var b=document.createElement('button');b.type='button';b.className='teaLv';b.style.cssText='grid-column:1/-1;border-color:#ff9a6a;background:#5a2a18;color:#ffe9dc';two(b,'🚪 離開茶館','回到小英雄大對抗主畫面（進度也會先存好）',function(){try{save()}catch(e){}lvGo()});x.parentNode.insertBefore(b,x)}}
function svHome(){var ok=true;try{ok=A.whStore()!==false}catch(e){ok=false}if(!ok){try{A.toast('存檔沒有成功（裝置空間不足），先不要離開',2800)}catch(e){}return}
 if(NET){parent.__mzSolo();return}
 try{bgmStop()}catch(e){}try{wsOff()}catch(e){}try{vidStop()}catch(e){}try{parent.__mzSolo()}catch(e){}}
function accPaint(){lvHook();var b=$('teaAcc'),g=$('teaGm');if(!b||!g)return;var u=accUser(),F=!!(window.__mzName?.linked()||window.__mzMode&&window.__mzMode.MZF_ON);/* ★ 12-15 正式模式已經用主遊戲帳號登入，不顯示公開版自己的登入鈕和 GM 鈕 */b.style.display=(NET||F)?'none':'';b.innerHTML=tui('login')+(u?'已登入・登出':'登入');var gs=false;try{gs=!!(A&&A.gmSelf&&A.gmSelf.ok())}catch(er){}g.style.display=((u&&ACC.gm&&!NET&&!F)||gs)?'':'none';layT=0;
  b.onclick=function(e){e.stopPropagation();if(modalOn()||tutOn)return;if(accUser())accOutAsk();else accInAsk()};
  g.onclick=function(e){e.stopPropagation();if(modalOn()||tutOn)return;gmMenu()}}
function accInAsk(){A.showModal('<h2>🔑 登入帳號</h2><p>用 Google 帳號登入。登入後迷宮紀錄改用<b>帳號的紀錄</b>(跟從主遊戲進迷宮是同一份)；這台裝置原本的紀錄會保留，登出後就回來。不會動到主遊戲的英雄和道具。</p><p id="teaAcMsg" style="min-height:1.4em;color:#ffd27a"></p><div class="row"><button class="mb pri" id="teaAcGo" disabled>準備中…</button><button class="mb" id="teaAcNo">先不要</button></div>',false);
  closeBtn('teaAcNo');var go=$('teaAcGo'),msg=$('teaAcMsg');
  accNet(function(N){if(!go.isConnected)return;if(!N||N.mode==='off'){msg.textContent='登入功能現在沒有開放。';go.textContent='不能登入';return}
    N.ready().then(function(){if(!go.isConnected)return;go.disabled=false;go.textContent='用 Google 登入';
      go.onclick=function(){if(ACC.busy)return;ACC.busy=true;go.disabled=true;msg.textContent='請在跳出來的視窗選帳號…';
        N.signIn('google',window.__mzTeaDevUid||undefined).then(function(){ACC.busy=false;accFlag(1);A.closeModal();hud();accGm();A.toast('✅ 登入成功',1800);var P=accPub();if(P){A.toast('✅ 登入成功，切換到帳號的迷宮紀錄…',2400);setTimeout(function(){try{P.loggedIn()}catch(e){}},900)}},
          function(e){ACC.busy=false;if(!go.isConnected)return;go.disabled=false;msg.textContent='登入沒有完成：'+String((e&&(e.code||e.message))||e).slice(0,60)})}},
      function(){if(go.isConnected){msg.textContent='連不上登入服務，請檢查網路後再試。';go.textContent='不能登入'}})})}
/* 登出：照主遊戲 v5.690.0 的做法，可以選要不要連這台裝置的 Google 帳號一起登出 */
function accOutAsk(){A.showModal('<h2>👤 登出帳號</h2><p>要登出嗎？帳號的迷宮進度會先存到雲端；登出後換回這台裝置原本的紀錄。</p><p style="font-size:.9em;opacity:.85">如果這台是<b>大家共用的平板或電腦</b>，請選「連 Google 一起登出」，下一位同學才不會用到你的帳號。</p><div class="row"><button class="mb pri" id="teaAcO1">只登出遊戲</button><button class="mb" id="teaAcO2">連 Google 一起登出</button><button class="mb" id="teaAcNo">先不要</button></div>',false);
  closeBtn('teaAcNo');var out=function(goo){var N=window.MZNet;if(!N)return;var P=accPub();Promise.resolve(P&&P.beforeOut()).then(function(){return N.signOut()}).then(function(){accFlag(0);ACC.gm=false;A.closeModal();hud();accPaint();if(P&&!(goo&&N.mode==='live')){A.toast('已登出，切換回這台裝置的紀錄…',2000);setTimeout(function(){try{P.loggedOut()}catch(e){}},700);return}
      if(goo&&N.mode==='live'){try{var T=window.top||window,back=T.location.origin+T.location.pathname;T.location.assign('https://accounts.google.com/Logout?continue='+encodeURIComponent('https://appengine.google.com/_ah/logout?continue='+encodeURIComponent(back)))}catch(e){A.toast('已登出遊戲；Google 帳號請到瀏覽器右上角手動登出',3200)}}
      else A.toast(goo?'已登出（本機測試不會真的登出 Google）':'已登出',1800)},function(){A.toast('登出沒有完成，請再試一次',2000)})};
  $('teaAcO1').onclick=function(){out(false)};$('teaAcO2').onclick=function(){out(true)}}
function accInit(){accPaint();if(window.__mzName?.linked())return;if(window.MZNet||accFlag()||(window.__mzMP&&window.__mzMP.on))accNet(function(N){if(N)try{N.ready().then(accGm,function(){})}catch(e){}})}
function spotById(id){var a=CFG.spots.concat((chOn()?CFG.chairs:[]).map(function(c,i){return {id:'chair'+i,x:c[0],y:c[1],n:'坐下',ic:c[5]||'🪑',chair:c}}));for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}
function allSpots(all){return CFG.spots.filter(function(s){return s.id!=='stars'}).concat(((all?CHAIR_ON:chOn())?CFG.chairs:[]).map(function(c,i){return {id:'chair'+i,x:c[0],y:c[1],n:'坐下',ic:c[5]||'🪑',chair:c}}))}   /* all＝畫按鈕用(坐下圖還在載入時也先畫好、先藏著)；平常＝自己的英雄有坐下圖才算 */
/* ---------- 畫面上的東西 ---------- */
/* 水面波光：十字星光。流暢模式只放三分之一 */
function sparkHtml(){var h='',lt=liteOn();(CFG.spark||[]).forEach(function(q,i){if(lt&&i%3)return;var r=(i*37%17)/17,r2=(i*53%23)/23;h+='<i class="teaWs" style="left:'+q[0]+'%;top:'+q[1]+'%;--s:'+(3.5+r*3.5).toFixed(1)+'px;--d:'+(2.2+r2*2.6).toFixed(2)+'s;--dl:-'+(r*4.7).toFixed(2)+'s"></i>'});return h}
/* 流水聲：離最近的水源越近越大聲(三段＋再遠線性變小到聽不到)；音量每 0.22 秒才算一次(同荒島，iPad 每幀改音量會有雜音)。用音訊緩衝循環，跟音效開關連動 */
var WS_VOL=.45,WS={st:0,buf:null,src:null,g:null,v:0,w:0,t:9};
function wsNear(){var best=1e9;(CFG.wsrc||[]).forEach(function(q){var d=Math.sqrt(Math.pow((q[0]-P.x)*1.5,2)+Math.pow(q[1]-P.y,2));if(d<best)best=d});return best<=9?1:best<=15?.75:best<=22?.5:Math.max(0,.5-(best-22)*.03)}
function wsLoad(){WS.st=1;try{fetch(CFG.wsnd).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(ab){return new Promise(function(ok,no){A.acx().decodeAudioData(ab,ok,no)})}).then(function(b){WS.buf=b;WS.st=2}).catch(function(){WS.st=3})}catch(e){WS.st=3}}
function wsOff(){if(WS.src){try{WS.src.stop()}catch(e){}try{WS.src.disconnect();WS.g.disconnect()}catch(e){}}WS.src=null;WS.g=null;WS.v=0}
function wsTick(dt){WS.t+=dt;if(WS.t>=.22){WS.t=0;WS.w=open&&A.snd&&!document.hidden?WS_VOL*wsNear():0}
 if(WS.w>0&&!WS.st)wsLoad();if(WS.st!==2)return;WS.v+=(WS.w-WS.v)*Math.min(1,dt*3);
 if(WS.w>0&&!WS.src){try{var c=A.acx(),g=c.createGain(),s=c.createBufferSource();g.gain.value=0;s.buffer=WS.buf;s.loop=true;s.connect(g);g.connect(c.destination);s.start(0);WS.src=s;WS.g=g}catch(e){WS.st=3;return}}
 if(WS.g)WS.g.gain.value=Math.max(0,Math.min(1,WS.v));if(WS.w===0&&WS.src&&WS.v<.004)wsOff()}
/* 景物遮擋：把 CFG.occ 的每一塊照輪廓用同一張底圖再畫一次；OCCB＝每一塊的外框與深度(名牌貼在景物上時要排在它上面) */
var OCCB=[];
function occHtml(){var u=night?CFG.bg.night:CFG.bg.day,h='';OCCB=[];(CFG.occ||[]).forEach(function(o){
  var pp=o.p.map(function(q){return q[0]+'% '+q[1]+'%'}).join(','),xs=o.p.map(function(q){return q[0]}),ys=o.p.map(function(q){return q[1]}),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),
      im='background-image:url('+u+');clip-path:polygon('+pp+');-webkit-clip-path:polygon('+pp+')';
  if(o.sl){for(var y=y0;y<y1-.01;y+=o.sl){var hh=Math.min(o.sl,y1-y),z=Math.min(o.zm||99,y+hh+(o.dz||0));
     h+='<div class="teaOc" data-n="'+o.n+'" style="top:'+y.toFixed(2)+'%;height:'+hh.toFixed(2)+'%;z-index:'+Math.round(z*10)+'"><i style="top:'+(-y/hh*100).toFixed(2)+'%;height:'+(100/hh*100).toFixed(2)+'%;'+im+'"></i></div>'}
    OCCB.push({b:[Math.min.apply(0,xs),y0,Math.max.apply(0,xs),y1],z:o.zm||y1})}
  else{h+='<div class="teaOc" data-n="'+o.n+'" style="top:0;height:100%;z-index:'+Math.round(o.z*10)+'"><i style="top:0;height:100%;'+im+'"></i></div>';OCCB.push({b:[Math.min.apply(0,xs),y0,Math.max.apply(0,xs),y1],z:o.z})}});return h}
function paint(){var L=$('teaL'),h='',i;try{var sx=CFG.spots.filter(function(s){return s.id==='exit'})[0],s0=!NET&&A&&A.sv&&A.sv();if(sx){sx.n=s0?'繼續剛剛的探險':'出口：森林／學校';sx.ic=s0?'▶':'🚪'}}catch(e){}stage.classList.toggle('nt',night);stage.classList.toggle('ph',!bgOk);
 if(!bgOk){CFG.block.forEach(function(b,i){if(i<3)h+='<div class="teaPh" style="left:'+b[0]+'%;top:'+b[1]+'%;width:'+(b[2]-b[0])+'%;height:'+(b[3]-b[1])+'%">茶桌</div>'});
   CFG.spots.forEach(function(s){h+='<div class="teaPh" style="left:'+(s.x-5)+'%;top:'+(s.y-9)+'%;width:10%;height:7%">'+s.ic+' '+s.n+'</div>'})}
 CFG.water.forEach(function(b){h+='<div class="teaW" style="left:'+b[0]+'%;top:'+b[1]+'%;width:'+(b[2]-b[0])+'%;height:'+(b[3]-b[1])+'%"></div>'});
 h+='<img class="teaWk" data-id="library" alt="百科全書" draggable="false" src="../muzha-test/img/tea_shelf.webp" style="left:72.3%;top:37%;width:7%;z-index:370">';   /* ★ T1218m 老師 12-18：百科全書書架改到英雄照片牆和出菜窗台之間靠牆 */
 h+='<img class="teaWk" data-id="forge" alt="工作桌" draggable="false" src="../muzha-test/img/tea_bench_T1215l.webp" style="left:20.9%;top:60.6%;z-index:606">';
 h+='<div class="teaN" id="teaNpc" style="left:'+CFG.npc.x+'%;top:'+CFG.npc.y+'%;background-image:url(img/o_farmer.webp);z-index:'+Math.round(CFG.npc.y*10)+'"></div>';
 allSpots(1).forEach(function(s){h+='<button class="teaT far" data-id="'+s.id+'" style="left:'+(s.lx||s.x)+'%;top:'+(s.ly||(s.y-3))+'%;z-index:8000'+(s.chair?';display:none':'')+'">'+s.ic+' <span>'+s.n+'</span></button>'});
 h+=occHtml()+sparkHtml();L.innerHTML=h;try{mailBadge()}catch(e){}chars=[];for(var ps in PEER){PEER[ps].el=null}var tm=NET?[NET.hero]:soloTeam();if(!tm.length)tm=['sword'];
 tm.forEach(function(k,i){var sh=document.createElement('div');sh.className='teaSh';var c=document.createElement('div');c.className='teaC';c.style.backgroundImage='url('+A.img(k,'walk')+')';L.appendChild(sh);L.appendChild(c);sitOk(k);chars.push({k:k,el:c,sh:sh,x:P.x,y:P.y+i*.1,dir:0,face:1})});
 animals=[CFG.zoo[Math.floor(Math.random()*CFG.zoo.length)]].map(function(z){var a=document.createElement('div');a.className='teaA';a.style.backgroundImage='url('+(z[0].indexOf('/')>=0?z[0]:'../minigame/img/'+z[0]+'.webp')+')';var o=z[3]||{},U=function(n){return n.indexOf('/')>=0?n:'../minigame/img/'+n+'.webp'};if(o.sh)a.style.backgroundSize='400% 300%';if(o.wk){new Image().src=U(o.wk)}L.appendChild(a);return {el:a,x:z[1],y:z[2],hx:z[1],hy:z[2],tx:z[1],ty:z[2],w:Math.random()*3,f:1,o:o,u0:U(z[0]),u1:o.wk?U(o.wk):'',row:0,cur:0}});
 var np=$('teaNpc');if(np){var _nk=(stage._k||1)*(CFG.npc.s||1);np.style.transform='scale('+_nk+')';if(CFG.npc.cut!=null){var _sh=stage.offsetHeight||1,_Y=CFG.npc.y/100*_sh,_C=CFG.npc.cut/100*_sh,_yl=90.24+(_C-(_Y-90)-90.24)/_nk;np.style.setProperty('--npcCut',Math.max(0,Math.min(96,96-_yl)).toFixed(2)+'px')}}   /* ★ T1218s 遮擋線固定在櫃台桌面後緣(換算回老伯縮放前的格子) */$('teaFx').className=weather==='rain'?'rain':weather==='fog'?'fog':'';hud()}
/* ★ T1218o 老師 12-18「做完的菜要出現在出菜窗台上方發光懸浮等玩家去食用」：窗台上有料理(w.meal)就浮一盤發光的菜，點它會走去窗台開吃；吃掉就消失 */
function mealFloat(){var L=$('teaL');if(!L)return;var d=$('teaDish'),w=W(),m=w&&w.meal;if(!m){if(d)d.remove();return}
 var r=RCP.filter(function(x){return x.id===m.id})[0];if(!d){d=document.createElement('div');d.id='teaDish';d.className='teaDish teaWk';d.dataset.id='meal';d.style.left='62.6%';d.style.top='27.5%';d.style.zIndex='7900';L.appendChild(d)}
 if(d.dataset.k!==m.id+m.q){d.dataset.k=m.id+m.q;d.innerHTML=dishArt(r,64);d.title=m.n+'（點我去吃）'}}
/* ★ T1218gh 老師 12-28「天賦星盤有未投資點數時要有紅點提示在按鈕右上(紅點在上層)」：樣式沿用荒島主角鈕的紅點，數字＝還沒用的星點 */
function starDot(){try{var b=$('teaStars');if(!b)return;var n=window.MazeStars&&window.MazeStars.left?window.MazeStars.left(W()):0,d=b.querySelector('.stDot');if(n<1){if(d)d.remove();return}if(!d){d=document.createElement('span');d.className='stDot';b.appendChild(d)}var t=n>99?'99+':String(n);if(d.textContent!==t){d.textContent=t;d.title='還有 '+n+' 個星點沒用'}}catch(e){}}
setInterval(function(){if(open&&!document.hidden)starDot()},3000);   /* 英雄等級可能比茶館晚讀好(登入的帳號)，定時補看一次 */
/* ★ T1218gm 老師 12-28：點左上角「幻境知識幣」→ 提領到主遊戲／從主遊戲存進來，每天各 3 次(記帳與防複製在 game.html __mzKcX＋主遊戲 muzha_bridge.js _kcXMove) */
function kcI(){return '<img class="lxpsKc" src="../muzha-test/img/tea_ui_kc.webp" alt="" draggable="false" style="display:inline-block;width:1.3em;height:1.3em;object-fit:contain;vertical-align:-.28em;margin:0 .15em">'}
var KCX_WHY={day:'今天的 3 次已經用完了，明天再來',room:'超過今天還能提領的數量',short:'幻境知識幣不夠',amount:'先填要搬多少',busy:'上一筆還在處理，請等一下',unsaved:'上一筆還在跟主遊戲確認，請等一下再試',claim:'網路不穩，沒有搬成，幻境知識幣沒有變動',state:'主遊戲帳號還在準備中，等一下再試',switched:'登入的帳號換了，請重新進來'};
function kcOpen(msg){if(kcF())return;var X=window.__mzKcX,st=X?X.state():'maze',i=st==='real'?X.info():null,w=W(),num=function(v){return Number(v|0).toLocaleString()},P=X&&X.pending();
 var h='<h2>'+kcI()+'幻境知識幣</h2><p style="font-size:18px;margin:4px 0 10px">幻境有 <b>'+num(w.kc)+'</b>'+(i?'　・　主遊戲有 <b>'+num(i.coins)+'</b>':'')+'</p>';
 if(msg)h+='<p style="background:#eaffea;border:2px solid #5cb85c;border-radius:10px;padding:8px 12px;font-size:16px;font-weight:700">'+msg+'</p>';
 if(P||(i&&!i.safe))h+='<p class="tgQ">⏳ 上一筆還在跟主遊戲確認，確認好才能再搬。不會不見，也不會重複。</p>';
 if(!i)h+='<p class="tgQ">'+(st==='maze'?'要從主遊戲登入、點「幻境迷宮」進來，才能提領到主遊戲或從主遊戲存進來。':'主遊戲帳號還在準備中，等一下再開一次。')+'</p>';
 else{var row=function(d,t,s,left,max){var off=left<1||max<1||P||!i.safe;return '<div class="bagR" style="font-size:17px;flex-wrap:wrap;gap:8px"><div style="flex:1;min-width:210px;text-align:left"><b>'+t+'</b><small style="display:block;font-size:14px">'+s+'　今天還有 <span style="font-weight:900;color:#b4580a;font-size:17px">'+left+'</span> 次</small></div><input type="number" inputmode="numeric" id="kcx_'+d+'" min="1" max="'+max+'" placeholder="數量" style="width:130px;font-size:20px;min-height:44px"'+(off?' disabled':'')+'><button class="mb kcxA" data-d="'+d+'" data-n="'+max+'" style="min-height:44px'+(off?';opacity:.5':'')+'"'+(off?' disabled':'')+'>全部</button><button class="mb pri kcxG" data-d="'+d+'" data-n="'+max+'" style="min-height:44px'+(off?';opacity:.5':'')+'"'+(off?' disabled':'')+'>'+(d==='out'?'提領':'存入')+'</button></div>'};
  h+=row('out','提領到主遊戲','今天還能領 '+num(i.room),i.outLeft,Math.min(w.kc|0,i.room))+row('in','從主遊戲存進來','1 比 1',i.inLeft,i.coins)+'<p style="font-size:14px;color:#6b5a3a;margin:8px 0 0">每天提領、存入各 3 次，半夜 12 點重新計算。提領一天合計最多 '+num(i.max)+'。</p>'}
 h+='<div class="row"><button class="mb" id="teaX" style="min-height:46px">關閉</button></div>';modal(h);closeBtn('teaX');var box=$('mbox');
 [].forEach.call(box.querySelectorAll('.kcxA'),function(b){b.onclick=function(){$('kcx_'+b.dataset.d).value=b.dataset.n}});
 [].forEach.call(box.querySelectorAll('.kcxG'),function(b){b.onclick=function(){var d=b.dataset.d,n=Math.floor(+$('kcx_'+d).value||0),mx=+b.dataset.n;if(n<1){A.toast('先填要'+(d==='out'?'提領':'存入')+'多少',1800);return}if(n>mx){A.toast('最多只能'+(d==='out'?'提領 ':'存入 ')+num(mx),2200);return}
  if(b._ask!==n){b._ask=n;b.textContent='確定 '+num(n)+'？再按一次';return}
  [].forEach.call(box.querySelectorAll('button,input'),function(q){q.disabled=true});b.textContent='處理中…';
  X.go(d,n).then(function(r){hud();if(r&&r.ok){try{A.sfx('sfx-sell-item',.7)}catch(e){}kcOpen(r.saved?'✅ '+(d==='out'?'已提領 ':'已存入 ')+num(n)+(d==='out'?' 到主遊戲':' 到幻境'):'⏳ 網路有點慢，正在確認，確認好會自動更新')}else{A.toast(r&&r.pending?'⏳ 主遊戲還沒回應，先幫你記著，確認後會自動更新':'沒有搬成：'+(KCX_WHY[r&&r.reason]||'請再試一次'),4200);kcOpen()}})}})}
function hud(){starDot();var w=W();try{if(window.__mzKcX&&!kcF())window.__mzKcX.info()}catch(e){}{var kb=$('teaKc');if(!kb._k){kb._k=1;kb.style.cursor='pointer';kb.style.pointerEvents='auto';kb.title='提領到主遊戲／從主遊戲存進來';kb.setAttribute('role','button');kb.addEventListener('click',function(e){e.stopPropagation();kcOpen()})}}try{mealFloat()}catch(e){}$('teaKc').innerHTML=tui('kc')+kcNm()+' '+kcTxt(w);payResume();payResumeF();if(kcG())kcG().flush(2500);if(kcR()==='wait'){clearTimeout(payT2);payT2=setTimeout(hud,2500)}var p=$('teaPre');if(w.pre){p.style.display='';p.textContent='🍱 已經吃飽：下一場探險開始時獲得「'+w.pre.n+'」'}else p.style.display='none';try{var sh=$('teaSvH'),s1=!NET&&A.sv&&A.sv();if(sh){sh.style.display=s1?'':'none';if(s1)sh.textContent='⏸ 探險暫停中（探索度 '+(s1.prog|0)+'%）・到門口可以繼續'}}catch(e){}
 var _wx=weather==='rain'?'rain':weather==='fog'?'fog':'sunny';$('teaTt').innerHTML=tui('house')+'<b class="tlab">冒險者茶館</b>'+tui(night?'night':'day')+(_wx==='sunny'?'':tui(_wx));$('teaTt').title=(night?'夜晚':'白天')+'・'+(_wx==='rain'?'下雨':_wx==='fog'?'起霧':'晴天');   /* ★ T1218at 老師：白天/夜晚、天氣改成圖示，省空間不擠兩行 */
 if(NET&&NET.note&&NET.note()){$('teaHelp').textContent=NET.note();return}
 $('teaHelp').textContent=helpTxt()}
/* ★ 12-19 老師「茶館中修改操作設定…操作說明也要同步更新」：底部提示照設定裡的自訂按鍵 */
function helpTxt(){if('ontouchstart' in window)return '左下搖桿或點地板移動・點名稱互動';var K=function(id,d){try{return typeof kmLabel==='function'?kmLabel(kmCur(id)):d}catch(e){return d}};
 return K('up','W')+K('left','A')+K('down','S')+K('right','D')+'／方向鍵走路(連按兩下跑步)・'+K('roll','Shift')+' 翻滾・'+K('act','F')+' 互動・'+K('team','P')+' 換角・'+K('jump','空白鍵')+' 跳躍'}
/* ★ 12-14 老師：「茶館中坐下要顯示坐下的動作圖」——還沒有專用坐姿圖，先用跳躍圖第 1 格(蹲坐，迷宮野外坐下也是用這一格)；坐在地上(sit.floor)才換，椅子坐姿(CHAIR_ON)等專用圖 */
/* ★ 老師 12-14：「小人坐下(坐在椅子、石頭上)要有八個角度(每45度一張)」。坐下圖 muzha/img/h_<代號>_sit.webp：384×192、4 欄×2 列，
   八格＝0 正面、1 右前、2 正右、3 右後、4 背面、5 左後、6 正左、7 左前。有圖的英雄才用(一批一批上)，沒有的照舊(椅子＝走路圖遮腿、地上＝蹲下格)。
   坐椅子：照椅子朝向(朝右＝右前、朝左＝左前；椅子設定第 4 個數字可指定角度)。坐地上：照坐下前最後移動的方向(八方向)。 */
/* ★ 12-25 老師「蕾歐娜沒有坐下圖」：蕾歐娜、聖誕快遞員交的是「正面大圖兩格」(384×192、2 欄×1 列，第二格閉眼)，照八方向切會只剩四分之一個人。
   SITOK=2＝整格縮小畫正面；背對的椅子改用蹲坐背面。之後八方向圖(768×384)放進來會自動改走八方向，不用改程式。 */
var SIT2={leona:1,xmasboy:1};
var SITOK={};
function sitOk(k){if(!k)return 0;if(SITOK[k]==null){SITOK[k]=0;try{var im=new Image();im.onload=function(){if(im.naturalWidth>=384)SITOK[k]=SIT2[k]&&im.naturalWidth<768?2:1};im.src=A.img(k,'sit')}catch(e){}}return SITOK[k]}
function chA8(ch){return ch&&ch[3]!=null?(ch[3]&7):(ch&&ch[2]<0?7:1)}
/* ★ 12-20 老師「茶館坐下後開隊伍編組再切回來，人物破裂變形」：換回走路圖時沒清掉「目前用哪張圖」的記號，坐姿的圖框大小套在走路圖上 ⇒ 換圖時一併重設 */
var LFOK={};function leftOk(k,sh){var key=k+'_'+sh;if(LFOK[key]==null){LFOK[key]=0;try{var im=new Image();im.onload=function(){if(im.naturalWidth)LFOK[key]=1};im.src=A.img(k,sh+'_left')}catch(e){}}return LFOK[key]}
function sitA8(sit,face){if(sit&&sit.a8!=null)return sit.a8&7;if(sit&&sit.chair)return chA8(sit.chair);return face<0?7:1}
// 坐姿以椅墊為基準，身高倍率只作用於角色本身。
function place(c,x,y,moving,dir,face,sit){if(sit&&sit.chair&&!sit.floor&&c.k&&(!sitOk(c.k)||(sitOk(c.k)===2&&sitA8(sit,face)>=3&&sitA8(sit,face)<=5))){var ca=sitA8(sit,face);sit={floor:1,cz:sit.chair[4]||0,cd:ca>=3&&ca<=5?1:ca===0?0:2,cf:ca>=5?-1:1}}   /* ★ T1218ai 老師 12-19「茶館的椅子坐下功能遺失了」：約一半英雄沒有椅子坐姿圖，以前整個不給坐；改成用蹲坐格坐在椅子上(背對的椅子用背面) */
var k=stage._k||1,fs=(A.hScale&&c.k&&A.hScale(c.k))||1,fl=!!(sit&&sit.floor),so=!!(sit&&!fl&&sitOk(c.k)),   /* 老師 12-14 裁定：「坐下圖留給椅子和石頭用。」原地坐下(fl)照舊用蹲下格 */
 air=!sit&&c.hopT>0,sh=so?'sit':fl||air?'jump':'walk',rl=!sit&&!air&&c.rollT>0;
 if(rl)sh=c.motion&&c.motion.roll&&c.motion.roll.naturalWidth?'roll':'jump';else if(!sit&&!air&&moving&&c.run)sh='run';   /* ★ 12-20 跑步用跑步圖、翻滾用翻滾圖(沒有的英雄用跳躍蹲姿) */   /* ★ T1218af 老師 12-18：茶館走路小人改成跟迷宮一樣(走路圖表、每秒 8 格；劍士用八方向走路圖)，不再用跑步圖 */
 if(c.k&&c.motionKey!==c.k){
  c.motionKey=c.k;c._sh=null;c.motion={};c.drawHeading=null;c.prevDrawX=x;c.prevDrawY=y;c.stepStart=null;
  for(const action of ['run','jump',...(A.hasRoll?.(c.k)?['roll']:[]),...(A.hasEight?.(c.k)?['walk8','run8','jump8']:[])]){
   const im=new Image();c.motion[action]=im;im.src=A.img(c.k,action)
  }
 }
 const dx=x-(c.prevDrawX??x),dy=y-(c.prevDrawY??y)
 c.prevDrawX=x;c.prevDrawY=y
 if(moving&&(dx||dy))c.drawHeading=A.spriteHeading?.(dx,dy/.67)
 if(!moving||sit)c.stepStart=null
 else if(c.stepStart==null)c.stepStart=T
 if(moving&&!sit&&!air&&!rl&&!c.run&&A.hasEight?.(c.k)&&T-c.stepStart<.5)sh="walk"
 const oct=!sit&&c.motion?.[sh+'8']?.naturalWidth===384&&c.motion[sh+'8'].naturalHeight===768
 if(oct)sh+='8'
 const sprite=c.motion&&c.motion[sh];
 if(sprite&&!(sprite.complete&&sprite.naturalWidth))sh='walk';
 if(c._sh!==sh&&c.k){c._sh=sh;c._bk=null;c.el.style.backgroundImage='url('+A.img(c.k,sh)+')';c.el.style.backgroundSize=so?(sitOk(c.k)===2?'192px 96px':'384px 192px'):oct?'384px 768px':''}
 if(!so&&c.faceLayer){c.faceLayer.remove();c.faceLayer=null}
 if(so){dryFeet(c);var a8=sitA8(sit,face);pin(c.el,x,y);pin(c.sh,x,y);c.sh.style.display=fl?'':'none';c.el.style.backgroundPosition=sitOk(c.k)===2?(T%3.6>3.42?'-96px 0px':'0px 0px'):(-96*(a8&3))+'px '+(-96*(a8>>2))+'px';c.el.style.transform='translateY('+(sit.chair&&sit.chair[4]?k*(12*fs-2):0)+'px) scale('+(k*fs)+')';c.el.style.zIndex=(sit.chair&&sit.chair[4])||Math.round(y*10)+5;c.el.classList.remove('sit');
 // 桌面可以擋住膝蓋，頭部使用相同的格子及投影、單獨在桌面上方顯示。
 if(sit.chair&&sit.chair[4]){
  if(!c.faceLayer||!c.faceLayer.isConnected){
   c.faceLayer=document.createElement('div');c.faceLayer.className='teaC';c.faceLayer.setAttribute('aria-hidden','true')
   c.el.parentNode.appendChild(c.faceLayer)
  }
  const css=c.el.style.cssText
  if(c.faceLayer._src!==css){
   c.faceLayer._src=css;c.faceLayer.style.cssText=css
   c.faceLayer.style.zIndex='630';c.faceLayer.style.clipPath='inset(0 0 48% 0)'
  }
 }else if(c.faceLayer){c.faceLayer.remove();c.faceLayer=null}
 c.sh.style.transform='scale('+k+')';c.sh.style.zIndex=Math.round(y*10)-1;return}if(fl){moving=0;dir=sit.cd!=null?sit.cd:0;if(sit.cf)face=sit.cf}pin(c.el,x,y);pin(c.sh,x,y);c.sh.style.display=sit&&!fl?'none':'';
 var fr=fl?0:rl?(sh==='roll'?Math.min(3,Math.floor((1-c.rollT/ROLL_T)*4)):2):air&&(sh==='jump'||sh==='jump8')?Math.min(3,Math.floor((1-c.hopT/HOP_T)*4)):moving?Math.floor(T*(c.k==='mooncap'?13:c.run?11:8))%4:1,row=oct?(c.drawHeading??(dir===1?0:dir===2?(face<0?6:2):4)):dir===1?1:dir===2?2:0;var lf=!oct&&row===2&&face<0&&(sh==='walk'||sh==='run'||sh==='jump')&&A.hasLeft&&A.hasLeft(c.k)&&leftOk(c.k,sh);   /* ★ 12-20 有獨立左向圖的英雄(拿武器的手固定)往左用左向圖，不鏡射 */
 var bk=lf?sh+'_left':sh;if(c._bk!==bk){c._bk=bk;if(lf||c._sh===sh){c.el.style.backgroundImage='url('+A.img(c.k,bk)+')';c.el.style.backgroundSize=lf?'384px 96px':''}}
 c.el.style.backgroundPosition=(-96*fr)+'px '+(lf?0:-96*row)+'px';c.el.style.transform=(c.hop?'translateY('+(-c.hop*k)+'px) ':'')+'scale('+(k*fs*(!oct&&!lf&&row===2&&face<0?-1:1))+','+(k*fs)+')';c.el.style.zIndex=sit&&sit.cz?sit.cz:Math.round(y*10)+(sit?5:0);c.el.classList.toggle('sit',!!sit&&!fl);c.sh.style.transform='scale('+k+')';c.sh.style.zIndex=Math.round(y*10)-1
 if(!air&&inPond(x,y)&&s9Wet(x,y)!==false)wade(c,x,y,moving,k*fs)
 else dryFeet(c)
}
let pondNoise=null,pondSoundAt=-1
function waterStep(land){
 if(!A.snd||document.hidden||T-pondSoundAt<.12)return
 try{
  const ctx=A.acx(),now=ctx.currentTime,d=land ? .31 : .16
  if(!pondNoise){
   pondNoise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.48),ctx.sampleRate)
   const data=pondNoise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  // Connect through the game's SFX bus, not the tea music destination.
  const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  gain.connect(gain.context.destination)
  noise.buffer=pondNoise;noise.connect(filter);filter.connect(gain)
  filter.type='bandpass';filter.frequency.setValueAtTime(900,now)
  filter.frequency.exponentialRampToValueAtTime(4300,now+d*.37)
  filter.frequency.exponentialRampToValueAtTime(1300,now+d)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(land ? .33 : .16,now+.015)
  gain.gain.exponentialRampToValueAtTime(.0001,now+d)
  noise.start(now,Math.random()*.15,d)
  for(let i=0;i<(land?5:2);i++){
   const o=ctx.createOscillator(),v=ctx.createGain(),t=now+i*.042,f=370+Math.random()*680
   o.connect(v);v.connect(v.context.destination)
   o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.86,t+.05)
   v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(land ? .06 : .035,t+.006)
   v.gain.exponentialRampToValueAtTime(.0001,t+.076);o.start(t);o.stop(t+.08)
  }
  pondSoundAt=T
 }catch(e){}
}
const pondFx=[]
function spray(x,y,land){
 const count=liteOn()?(land?5:2):(land?12:5)
 for(let i=0;i<count+2;i++){
  const el=document.createElement('i'),ring=i<2
  el.className=ring?'teaRipple':'teaDrop'
  el.style.cssText='position:absolute;pointer-events:none;border-radius:50%;z-index:'+(Math.round(y*10)+6)+';'+(ring?
   'width:64px;height:17px;border:2px solid #ceffff;box-shadow:0 1px 3px #3afaff,inset 0 1px 3px #3afaff':
   'width:4px;height:6px;background:#efffff;box-shadow:0 0 3px 1px #61eaff')
  $('teaL').appendChild(el)
  pondFx.push({el,x,y,start:T,ring,life:ring?(i ? .48 : .89):.3+Math.random()*.12,
   dx:(i%2?1:-1)*(17+Math.random()*24),h:(land?1:.54)*(9+Math.random()*17),size:land?1.42:1})
 }
}
function pondTick(clear){
 const k=stage._k||1
 for(let i=pondFx.length-1;i>=0;i--){
  const f=pondFx[i],t=(T-f.start)/f.life
  if(clear||t>=1){f.el.remove();pondFx.splice(i,1);continue}
  pin(f.el,f.x,f.y)
  f.el.style.opacity=1-t*t
  f.el.style.transform='translate(-50%,-50%) scale('+k+') '+(f.ring?
   'scale('+((.43+t*.95)*f.size)+')':
   'translate('+(f.dx*(.35+.83*t))+'px,'+(-4*f.h*t*(1-t))+'px) rotate('+(f.dx*.9)+'deg) scale('+f.size+')')
 }
}
function dryFeet(c){
 if(!c.pond)return
 c.pond=null;c.el.style.clipPath='';c.sh.style.background='';c.sh.style.boxShadow=''
}
function wade(c,x,y,moving,k){
 const last=c.pond
 if(!last){
  c.el.style.clipPath='inset(0 0 23px)'
  c.sh.style.background='rgba(65,196,230,.48)'
  c.sh.style.boxShadow='inset 0 -2px 2px #dcffff,0 1px 3px #4cefff'
 }
 c.el.style.transform='translateY('+(11*k)+'px) '+c.el.style.transform
 if(!last||(moving&&T-last.at>=.18&&bridgeDist(last,{x,y})>1.15)){
  spray(x,y,!last)
  if(c===chars[0])waterStep(!last)
  c.pond={x,y,at:T}
 }
}
/* 名牌不可以蓋到茶老伯的臉、左上資訊列，也不互相重疊：放在景物上的固定位置。
   ★ 12-14 老師：「功能設施名稱文字位置固定就好，並且不要蓋住角色」——不再跟著小人閃來閃去(小人、連線隊友不算進避讓)；名牌的層級排在它腳下那個高度，走到名牌前面的小人會畫在名牌上面，不會被蓋住；靠近時只換邊框顏色，不放大、不跳動 */
var layT=0,layN=null;
function hit(a,b){return a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]}
function layLabels(){var Wp=stage.clientWidth,Hp=stage.clientHeight,k=stage._k||1,boxes=[],placed=[];if(!Wp)return;
 var tmE=$('teaTW');if(tmE&&tmE.offsetWidth>0){var tr0=tmE.getBoundingClientRect(),sr0=stage.getBoundingClientRect();boxes.push([tr0.left-sr0.left-3,tr0.top-sr0.top-3,tr0.right-sr0.left+3,tr0.bottom-sr0.top+3])}
 var tq=$('teaTeam');if(tq&&tq.style.position==='absolute'&&tq.offsetWidth>0){var tr1=tq.getBoundingClientRect(),sr1=stage.getBoundingClientRect();boxes.push([tr1.left-sr1.left-3,tr1.top-sr1.top-3,tr1.right-sr1.left+3,tr1.bottom-sr1.top+3])}
 var nx=CFG.npc.x/100*Wp,ny=CFG.npc.y/100*Hp;var ns=(CFG.npc.s||1)/1.05;boxes.push([nx-30*k*ns,ny-96*k*ns,nx+30*k*ns,ny-26*k*ns]);
 var sr=stage.getBoundingClientRect();[].forEach.call($('teaHud').children,function(e){if(e.style.display==='none')return;var r=e.getBoundingClientRect();boxes.push([r.left-sr.left-3,r.top-sr.top-3,r.right-sr.left+3,r.bottom-sr.top+3])});var hp=$('teaHelp').getBoundingClientRect();boxes.push([hp.left-sr.left,hp.top-sr.top,hp.right-sr.left,hp.bottom-sr.top]);var PCL=!document.body.classList.contains('touch'),EX=PCL?Math.max(4,Wp*.035):4;if(PCL)['ctlB','emoB','teaSitB','teaJmpB','teaRollB'].forEach(function(id){var q=$(id);if(q&&q.offsetWidth){var r=q.getBoundingClientRect();boxes.push([r.left-sr.left-4,r.top-sr.top-4,r.right-sr.left+4,r.bottom-sr.top+4])}});if(PCL){var sp=point(50,90.5),spx=sp[0]/100*Wp,spy=sp[1]/100*Hp;boxes.push([spx-58*k,spy-100*k,spx+58*k,spy+36*k])}   /* ★ 12-20 電腦版：名牌離左右邊緣暗角遠一點(不被切到)、避開右側「操作」鈕和表情鈕，而且一律排在角色上面；門口(進茶館時角色站的位置)空出來給角色和角色名字，「出口」名牌改放旁邊 */
 var L=[].slice.call(stage.querySelectorAll('.teaT')).filter(function(b){return b.style.display!=='none'});L.sort(function(a,b){return (b.classList.contains('on')?1:0)-(a.classList.contains('on')?1:0)});
 L.forEach(function(b){var s=spotById(b.dataset.id);if(!s)return;var w=b.offsetWidth,h=b.offsetHeight,pt=point(s.lx||s.x,s.ly||(s.y-3)),ax=pt[0]/100*Wp,ay=pt[1]/100*Hp,g=6;
  if(s.chair&&b.classList.contains('on'))ay-=32*k
  var DX=[0,-(w/2+38*k),(w/2+38*k),-(w+70*k),(w+70*k)],DY=[0,-(h+g),-98*k,h+g+4,-150*k,h+62*k,-(h+g)*2-98*k],C=[],best=null;
  DX.forEach(function(dx){DY.forEach(function(dy){C.push([dx,dy])})});C.sort(function(p,q){return (Math.abs(p[0])+Math.abs(p[1]))-(Math.abs(q[0])+Math.abs(q[1]))});
  for(var i=0;i<C.length&&!best;i++){var cx=Math.max(w/2+EX,Math.min(Wp-w/2-EX,ax+C[i][0])),by=Math.max(h+4,Math.min(Hp-30,ay+C[i][1])),r=[cx-w/2-2,by-h-2,cx+w/2+2,by+2];
    if(!boxes.some(function(q){return hit(r,q)})&&!placed.some(function(q){return hit(r,q)}))best={cx:cx,by:by,r:r}}
  if(!best){var cx0=Math.max(w/2+EX,Math.min(Wp-w/2-EX,ax)),by0=Math.max(h+4,Math.min(Hp-30,ay));best={cx:cx0,by:by0,r:[cx0-w/2,by0-h,cx0+w/2,by0]}}
  placed.push(best.r);b.style.left=best.cx+'px';b.style.top=best.by+'px';var lz=Math.round(best.by/Hp*1000)-2;OCCB.forEach(function(q){if(hit(best.r,[q.b[0]/100*Wp,q.b[1]/100*Hp,q.b[2]/100*Wp,q.b[3]/100*Hp]))lz=Math.max(lz,Math.round(q.z*10)+1)});b.style.zIndex=Math.max(PCL?1100:1,lz)})}   /* 名牌貼在會遮擋的景物上時，排在那個景物上面，不然會被景物蓋掉 */
/* ---------- 動態底圖(影片)：只有白天晴天、畫質沒有降、沒開省流量／減少動態時才播；沒載好或播不了就用靜態底圖；離開茶館就停掉釋放 ---------- */
var vid=null;
var vidBad={};   /* 這次開著頁面時播不出來的影片(day/night)：不再試，夜晚退回程式畫的動態層 */
function vidOk(){try{var vk=night?'night':'day';if(!CFG.vid||!CFG.vid[vk]||vidBad[vk])return false;   /* ★ 12-14 老師：「背景要用動態背景」——白天下雨、起霧也播動態影片(雨、霧是疊在上面的)；夜晚沒有影片，改用下面的 dynSet 動態層 */
  if(window.__mzTeaNoVid)return false;if(liteOn())return false;var c=navigator.connection;if(c&&c.saveData)return false;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return false;if((navigator.deviceMemory||8)<3)return false;return true}catch(e){return false}}
/* ★ 12-14 老師：「背景要用動態背景」夜晚版(今晚先上的做法)：夜晚底圖上疊一層用程式畫的動態——燈籠和爐火的光暈閃爍、蒸籠冒蒸氣、庭院螢火蟲、遠方城市燈火和星星閃爍、纜車燈。
   全部用底圖百分比定位(跟互動點同一套座標)，只用 opacity／transform 動畫，不擋點擊。流暢模式(A.q>0)、系統設定「減少動態」、省流量時不開＝靜態圖。 */
var DYN={glow:[[17,16,9],[31.5,16,9],[34.2,65.5,10],[65.8,65,10],[8,92,11],[97,82.5,11],[90,94.5,10],[92.5,35,7],[71,22,5],[45.3,30.8,5],[49,30.8,5],[52.7,30.8,5],[85,9,3.5],[90,6,3.5],[95,3.6,3.5]],
 steam:[[45.6,22],[47.4,21.5],[50.4,20.5]],fly:[[6,74,30,24],[62,72,36,26],[36,84,26,14]],tw:[[38,5.5,34,5],[36,0.5,36,3.5],[72,9,20,4]]};
/* 流暢模式才退回靜態圖：玩家自己把「流暢模式」打開(lite==='on')，或遊戲因為太卡自動降到最低畫質(q>=2)。
   手機、iPad 預設是「自動」(q=1)，以前這樣就不播動態，老師 12-14 要動態背景 → 自動時照樣播(茶館畫面很輕；影片播不出來會自己退回靜態圖)。 */
function liteOn(){try{return A.lite==='on'||(A.q|0)>=2}catch(e){return (A.q|0)>0}}
function dynOk(){try{if(!night||window.__mzTeaNoDyn)return false;if(vidOk())return false;   /* 夜晚影片播得出來就用影片(裡面已經有螢火蟲、燈火)，不再疊程式畫的動態層 */if(liteOn())return false;var c=navigator.connection;if(c&&c.saveData)return false;if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return false;return true}catch(e){return false}}
function dynOff(){var d=$('teaDyn');if(d)d.remove();s9Off()}
function dynSet(){dynOff();if(!dynOk())return;var h='',r=function(a,b){return a+Math.random()*(b-a)},j;
 DYN.glow.forEach(function(g){h+='<i class="tdG" style="left:'+g[0]+'%;top:'+g[1]+'%;width:'+g[2]+'%;margin:-'+g[2]/2+'% 0 0 -'+g[2]/2+'%;animation-duration:'+r(2.2,3.6).toFixed(2)+'s;animation-delay:-'+r(0,3).toFixed(2)+'s"></i>'});
 DYN.steam.forEach(function(s){for(j=0;j<3;j++)h+='<i class="tdS" style="left:'+(s[0]+r(-.5,.5)).toFixed(2)+'%;top:'+s[1]+'%;animation-duration:'+r(3.6,5).toFixed(2)+'s;animation-delay:-'+(j*1.5+r(0,.6)).toFixed(2)+'s"></i>'});
 // 螢火蟲統一畫在室外遮罩內。
 DYN.tw.forEach(function(t,k){for(j=0;j<(k===0?16:9);j++)h+='<i class="tdT" style="left:'+r(t[0],t[0]+t[2]).toFixed(1)+'%;top:'+r(t[1],t[1]+t[3]).toFixed(1)+'%;animation-duration:'+r(1.6,4).toFixed(1)+'s;animation-delay:-'+r(0,4).toFixed(1)+'s"></i>'});
 var d=document.createElement('div');d.id='teaDyn';d.innerHTML=h;stage.insertBefore(d,$('teaL'))}
function vidStart(){vidStop();dynSet();if(!vidOk())return;try{var v=document.createElement('video');v.id='teaVid';v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.disablePictureInPicture=true;
  /* ★ T1218m 老師 12-18「茶館要改用動態背景圖，晝夜都是」：立體模式(預設)也播；影片藏起來，一格一格貼到立體地板上。2D 模式整張都動(不再只動室外) */
  v.addEventListener('playing',function(){if(vid!==v||!open)return;if(room&&room.setVideo)room.setVideo(v,CFG.vidBox&&CFG.vidBox[night?'night':'day']);else v.classList.add('on')});var vk=night?'night':'day',bad=function(){if(vid!==v)return;vidBad[vk]=1;vidStop();dynSet()};v.addEventListener('error',bad);v.addEventListener('stalled',function(){});
  var bx=CFG.vidBox&&CFG.vidBox[vk];if(bx){v.style.top=bx[0]+'%';v.style.bottom='auto';v.style.height=bx[1]+'%';v.classList.add('bx')}
  if(room)v.style.cssText='position:absolute;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
  v.src=CFG.vid[vk];stage.insertBefore(v,$('teaL'));vid=v;var p=v.play();if(p&&p.catch)p.catch(bad)}catch(e){vidStop()}}
function vidStop(){var v=vid;vid=null;if(!v)return;try{if(room&&room.setVideo)room.setVideo(null)}catch(e){}try{v.pause();v.removeAttribute('src');v.load()}catch(e){}try{v.remove()}catch(e){}}
function goSpot(s){stand();if(s.id==='library'){act(s);return}if(Math.hypot(P.x-s.x,P.y-s.y)<5){act(s);return}pend=s;tgt={x:s.x,y:s.y+(s.chair?0:1)}}
// 僅往返左下橋時使用。橋端先對準石板，再轉入橋面。
var bridgeGraph=null
function bridgeClear(a,b){
 var dx=b.x-a.x,dy=b.y-a.y,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*10))
 for(var i=1;i<n;i++)if(!canWalk(a.x+dx*i/n,a.y+dy*i/n))return false
 return canWalk(b.x,b.y)
}
function bridgeDist(a,b){return Math.hypot(a.x-b.x,(a.y-b.y)/.67)}
function bridgeNodes(){
 if(bridgeGraph)return bridgeGraph
 var pts=[[25,61],[34.5,62],[35,65],[44,66],[58.5,66],[65,65],[65,62],[44,83.5],[58,83.5],
  [39,90],[35,90],[28,90],[20,88],[28,84],[38.5,84],[24.5,83.5],[24.3,82.6],[22.4,78.3],[20.5,77.5],[19.5,77.7],[11,80.4],[9,81]]
 CFG.block.forEach(function(b){
  for(var x of [b[0]-.55,b[2]+.55])for(var y of [b[1]-.55,b[3]+.55])pts.push([x,y])
 })
 var nodes=pts.filter(function(p){return canWalk(p[0],p[1])}).map(function(p){return {x:p[0],y:p[1],edges:[]}})
 nodes.forEach(function(a,i){
  for(var j=0;j<i;j++){var b=nodes[j];if(!bridgeClear(a,b))continue
   var d=bridgeDist(a,b);a.edges.push([j,d]);b.edges.push([i,d])
  }
 })
 return bridgeGraph=nodes
}
function bridgePath(goal){
 if(bridgeClear(P,goal))return [goal]
 var nodes=bridgeNodes(),prev=[],used=[],dist=nodes.map(function(a){return bridgeClear(P,a)?bridgeDist(P,a):Infinity})
 var last=-1,best=Infinity
 for(;;){
  var k=-1
  for(var j=0;j<nodes.length;j++)if(!used[j]&&dist[j]<best&&(k<0||dist[j]<dist[k]))k=j
  if(k<0)break
  used[k]=true
  var a=nodes[k],total=dist[k]+bridgeDist(a,goal)
  if(total<best&&bridgeClear(a,goal)){best=total;last=k}
  for(var edge of a.edges){var v=edge[0],cost=dist[k]+edge[1];if(cost<dist[v]){dist[v]=cost;prev[v]=k}}
 }
 if(last<0)return null
 var way=[goal]
 for(;last!=null;last=prev[last])way.unshift(nodes[last])
 return way
}
function bridgeZone(p){return p.x<38.5&&p.y>75&&p.y<97}
function bridgeStep(sp){
 if(!tgt.bridge){
  var goal={x:tgt.x,y:tgt.y}
  if(!canWalk(goal.x,goal.y)){
   // 點到欄杆附近時，將落腳點吸附到最近的可走位置。
   var best=pend?36:4
   for(var i=-24;i<=24;i++)for(var j=-16;j<=16;j++){
    var d=(i*i+2.25*j*j)/16
    if(d<best&&canWalk(tgt.x+i/4,tgt.y+j/4)){best=d;goal={x:tgt.x+i/4,y:tgt.y+j/4}}
   }
   if(!canWalk(goal.x,goal.y)){tgt=pend=null;return}
  }
  var path=bridgePath(goal)
  if(!path){tgt=pend=null;return}
  tgt.bridge=path;tgt.index=0
 }
 var pt=tgt.bridge[tgt.index],dx=pt.x-P.x,dy=pt.y-P.y,d=bridgeDist(P,pt)
 var ratio=d>sp?sp/d:1
 var nx=ratio===1?pt.x:P.x+dx*ratio,ny=ratio===1?pt.y:P.y+dy*ratio
 if(!canWalk(nx,ny)){tgt=pend=null;return}
 P.x=nx;P.y=ny
 if(ratio===1&&++tgt.index===tgt.bridge.length){
  var s=pend;tgt=pend=null
  if(s&&s.id!=='exit'&&Math.hypot(P.x-s.x,P.y-s.y)<7)act(s)
 }
 return {x:dx,y:dy/.67}
}
function step(dt){var vx=0,vy=0,sp=20*dt;if(!modalOn()&&!tutOn){if(keys.a||keys.arrowleft)vx-=1;if(keys.d||keys.arrowright)vx+=1;if(keys.w||keys.arrowup)vy-=1;if(keys.s||keys.arrowdown)vy+=1}
 joyPut();if(JOY.id!==null){if(modalOn()||tutOn)joyOff();else if(JOY.m>0){vx=JOY.x;vy=JOY.y;if(JOY.fT&&performance.now()-JOY.fT>=1000)JOY.run=1;RUNK=JOY.run;sp*=Math.max(.15,JOY.m)}}
 if(!vx&&!vy)RUNK=0;if(ROLLCD>0)ROLLCD=Math.max(0,ROLLCD-dt);if(ROLL>0&&(modalOn()||tutOn))ROLL=0;
 P.run=0;if(ROLL>0)sp*=2.6;else if(!P.sit&&(RUNK&&(vx||vy)||!vx&&!vy&&tgt&&!tgt.bridge&&Math.hypot(tgt.x-P.x,(tgt.y-P.y)*1.5)>(document.body.classList.contains('touch')?70:22))){sp*=1.48;P.run=1}
 var wasDry=!inPond(P.x,P.y),via=null
 if(!vx&&!vy&&tgt&&(tgt.bridge||bridgeZone(P)||bridgeZone(tgt))){
  if(modalOn()||tutOn){tgt=pend=null}
  else{stand();via=bridgeStep(sp)}
 }else if(vx||vy){tgt=null;pend=null;stand()}else if(tgt){stand();var dx=tgt.x-P.x,dy=(tgt.y-P.y),d=Math.hypot(dx,dy*1.5);if(d<.8){tgt=null;if(pend){var s=pend;pend=null;if(Math.hypot(P.x-s.x,P.y-s.y)<7)act(s)}}else{vx=dx/d;vy=dy*1.5/d}}
 P.mv=0
 if(via){vx=via.x;vy=via.y}
 if(ROLL>0){ROLL=Math.max(0,ROLL-dt);vx=RDX;vy=RDY;tgt=null;pend=null;P.run=0}
 if(vx||vy){
  var moved=!!via
  if(!via){var n=Math.hypot(vx,vy);vx=vx/n*sp;vy=vy/n*sp*.67;var nx=P.x+vx,ny=P.y+vy;
   if(canWalk(nx,ny)&&!s9Block(nx,ny)){P.x=nx;P.y=ny;moved=true}else if(canWalk(nx,P.y)&&!s9Block(nx,P.y)){P.x=nx;moved=true}else if(canWalk(P.x,ny)&&!s9Block(P.x,ny)){P.y=ny;moved=true}else{tgt=null;if(pend){var s2=pend;pend=null;if(Math.hypot(P.x-s2.x,P.y-s2.y)<9)act(s2)}}}
   if(moved){P.mv=1;P.sit=null;P.a8=(Math.round(Math.atan2(vx,vy)/(Math.PI/4))+8)&7;if(Math.abs(vx)>Math.abs(vy)*1.2){P.dir=2;P.face=vx<0?-1:1}else P.dir=vy<0?1:0;trail.unshift({x:P.x,y:P.y,dir:P.dir,face:P.face});if(trail.length>80)trail.pop()}}
 if(wasDry&&inPond(P.x,P.y)&&HOP===0)jump()
 if(HOP>0)HOP=Math.max(0,HOP-dt);var fl=P.sit&&P.sit.floor;if(!zzEl||!zzEl.isConnected){zzEl=document.createElement('div');zzEl.id='teaZz';zzEl.textContent='休息中 💤';$('teaL').appendChild(zzEl)}zzEl.style.display=fl?'block':'none';if(fl){pin(zzEl,P.x,P.y);zzEl.style.zIndex=Math.round(P.y*10)+2}
 chars.forEach(function(c,i){c.run=P.run&&P.mv;c.rollT=i===0?ROLL:0;if(i===0){c.hopT=HOP;c.hop=hopY(HOP);place(c,P.x,P.y,P.mv,P.sit&&!fl?0:P.dir,P.face,P.sit)}else{var t=trail[Math.min(trail.length-1,i*14)];if(t){var mv=P.mv&&(Math.abs(c.x-t.x)+Math.abs(c.y-t.y)>.01);c.x=t.x;c.y=t.y;place(c,t.x,t.y,mv,t.dir,t.face,P.sit&&P.sit.floor?P.sit:null)}else place(c,P.x-i*2.4,P.y+.6,0,0,1,P.sit&&P.sit.floor?P.sit:null)}});
 netStep(dt);pondTick(false);s9Tick();
 /* 靠近哪個互動點 */
 var best=null,bd=6.5;allSpots().forEach(function(s){var d=Math.hypot(P.x-s.x,(P.y-s.y)*1.3);if(d<bd){bd=d;best=s}});
 {var bp=null,bpd=7;if(!best&&NET&&NET.actSet)for(var ps in PEER){var pp=PEER[ps];if(!pp.el)continue;var dp=Math.hypot(P.x-pp.x,(P.y-pp.y)*1.3);if(dp<bpd){bpd=dp;bp=ps}}if(bp!==nearP){nearP=bp;for(var ps2 in PEER){var nn=PEER[ps2].nm;if(nn){var onp=ps2===nearP;nn.classList.toggle('pOn',onp);nn.textContent=PEER[ps2].name+(onp?'　F 互動':'')}}}}
 if(best!==near){near=best;[].forEach.call(stage.querySelectorAll('.teaT'),function(b){var on=near&&b.dataset.id===near.id;b.classList.toggle('on',!!on);b.classList.toggle('far',!on);if(b.dataset.id.indexOf('chair')===0)b.style.display=on&&!P.sit&&chOn()?'flex':'none'})}
 layT-=dt;if(layT<=0||best!==layN){layT=modalOn()?.8:.28;layN=best;layLabels()}
 /* 小動物：在家附近晃，人靠近就跳開一點，不進水、不上地板 */
 animals.forEach(function(a){a.w-=dt;var dP=Math.hypot(a.x-P.x,a.y-P.y);if(dP<7&&dP>.01){a.tx=a.x+(a.x-P.x)/dP*6;a.ty=a.y+(a.y-P.y)/dP*3;a.w=1.2}else if(a.w<=0){a.tx=a.hx+(Math.random()*14-7);a.ty=a.hy+(Math.random()*5-2.5);a.w=2+Math.random()*4}
   var dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);if(d>.4){var s=(dP<7?16:6)*dt,nx=a.x+dx/d*s,ny=a.y+dy/d*s;if(inR(CFG.zooR,nx,ny)){a.x=nx;a.y=ny;a.f=dx<0?-1:1;a.row=Math.abs(dy)*1.5>Math.abs(dx)*1.2?(dy<0?1:0):2}else a.w=0}
   var mvA=d>.4,o=a.o;if(o.sh){var fr=mvA?Math.floor(T*8)%4:0,rw=mvA?a.row:(a.row===1?0:a.row);a.el.style.backgroundPosition=(fr*100/3)+'% '+(rw*50)+'%'}else if(a.u1){var w1=mvA&&Math.floor(T*6)%2?1:0;if(w1!==a.cur){a.cur=w1;a.el.style.backgroundImage='url('+(w1?a.u1:a.u0)+')'}}
   var k=(stage._k||1)*.9*(a.o.s||1),fx=(a.o.sh&&a.row!==2)?1:a.f;pin(a.el,a.x,a.y);a.el.style.zIndex=Math.round(a.y*10);a.el.style.transform='scale('+(k*fx)+','+k+') translateY('+(d>.4&&!a.o.sh?-Math.abs(Math.sin(T*10))*4:0)+'px)'})}
/* ---------- 連線大廳：別人的小人、門口判定、左上隊伍列表 ---------- */
function peerMk(p){var L=$('teaL');if(!L)return;var sh=document.createElement('div');sh.className='teaSh';var c=document.createElement('div');c.className='teaC';c.style.backgroundImage='url('+A.img(p.k,'walk')+')';var n=document.createElement('div');n.className='teaNm';n.textContent=p.name;L.appendChild(sh);L.appendChild(c);L.appendChild(n);p.el=c;p.sh=sh;p.nm=n;p.k0=p.k;n.style.pointerEvents='auto';n.style.cursor='pointer';['pointerdown','touchstart','mousedown'].forEach(function(ev){n.addEventListener(ev,function(e){e.stopPropagation()})});n.addEventListener('click',function(e){e.stopPropagation();if(p.seat&&!modalOn())peerMenu(p.seat)})}
function peerDel(s){var p=PEER[s];if(!p)return;[p.el,p.sh,p.nm,p.faceLayer].forEach(function(e){if(e&&e.remove)e.remove()});delete PEER[s]}
function chairBusy(i){for(var s in PEER)if(PEER[s].sit===i+1)return PEER[s];return null}
function netStep(dt){
 if(NET){for(var s in PEER){var p=PEER[s];if(!p.el||!p.el.isConnected||p.k0!==p.k){[p.el,p.sh,p.nm,p.faceLayer].forEach(function(e){if(e&&e.remove)e.remove()});peerMk(p)}if(!p.el)continue;
     var ch=p.sit?CFG.chairs[p.sit-1]:null;if(ch){p.x=ch[0];p.y=ch[1]}else{var dx=p.tx-p.x,dy=p.ty-p.y;if(Math.abs(dx)+Math.abs(dy)>30){p.x=p.tx;p.y=p.ty}else{var f=Math.min(1,dt*9);p.x+=dx*f;p.y+=dy*f}}
     if(p.hopT>0)p.hopT=Math.max(0,p.hopT-dt);p.hop=hopY(p.hopT||0);var mv=!ch&&(p.mv||Math.abs(p.tx-p.x)+Math.abs(p.ty-p.y)>.25);place(p,p.x,p.y,mv?1:0,ch?0:p.dir,ch?ch[2]:p.face,ch?{chair:ch}:(p.zz?{floor:1,a8:p.a8==null?0:p.a8}:null));
     var nmT=p.name+(p.zz?' 💤':'');if(p.nm.textContent!==nmT)p.nm.textContent=nmT;pin(p.nm,p.x,p.y);p.nm.style.zIndex=Math.round(p.y*10)+1}}
 /* 門口：走到最下面那一段＝走出茶館；要往回走過一小段才算回來(不會在邊界上一直跳) */
 if(!tutOn&&!modalOn()){var o=P.x>=38&&P.y>=(outSt?IN_Y:OUT_Y);if(o!==outSt){outSt=o;if(NET){try{NET.go(o)}catch(e){}hud()}else if(o){doorAsk(A.sv&&A.sv())}}}
 teamT-=dt;if(teamT<=0){teamT=NET?.3:.8;teamDraw()}}
function teamDraw(){var e=$('teaTeam'),rm=$('teaRoom');if(!e)return;renderRoomCode();if(!NET){rm.style.display='none';$('teaOp').style.display='none';
  /* ★ 老師 12-14：「茶館中左上角也顯示當前的隊伍成員英雄名稱(後面括弧內寫玩家暱稱)。」單人：自己編好的隊伍，每位一行「英雄名稱（自己的暱稱）」 */
  var nk='',hs='';try{nk=(window.__mzName&&window.__mzName.get())||''}catch(x){}try{(A.team||[]).forEach(function(k,i){hs+='<div class="tr solo'+(k===A.leader?' me':'')+'"><i style="background-image:url('+A.img(k,'walk')+')"></i><b>'+A.esc(A.name(k)||'')+'</b>'+(nk?'<s>（'+A.esc(nk)+'）</s>':'')+(k===A.leader?'<u>隊長</u>':'')+'</div>'})}catch(x){}
  e.classList.add('solo');if(hs!==teamH){teamH=hs;e.innerHTML=hs;e.style.display=hs?'flex':'none';layT=0;
   e.querySelectorAll('.tr').forEach(function(r){r.style.pointerEvents='auto';r.style.cursor='pointer';r.title='點一下換角色（'+KL('team')+'）';r.onclick=function(ev){ev.stopPropagation();window.__mzTeaSwap&&window.__mzTeaSwap()}})}
  /* 小畫面(手機橫向)：左上角放四行會蓋到茶老伯的臉和設施名牌，所以名單改放在左邊靠下(瀑布那一塊、「坐下／跳」按鈕的正上方)，那裡沒有人臉、名牌和按鈕 */
  try{var sm=hs&&stage.classList.contains('sm')&&!el.classList.contains('side'),tp='';if(sm){var tw=$('teaTW').getBoundingClientRect(),sb=$('teaSitB'),br=sb&&sb.offsetParent?sb.getBoundingClientRect():null,bot=br?br.top-6:stage.getBoundingClientRect().bottom-60;tp=Math.round(bot-e.offsetHeight-tw.top)+'px'}
   if(e.style.top!==tp){e.style.position=sm?'absolute':'';e.style.left=sm?'0':'';e.style.top=tp;layT=0}}catch(x){}return}
 e.classList.remove('solo');if(e.style.position){e.style.position='';e.style.left='';e.style.top=''}
 var op=NET.open?NET.open():null,ob=$('teaOp'),oc=$('teaOpC');ob.style.display=op?'flex':'none';if(op){if(oc.checked!==!!op.on)oc.checked=!!op.on;if(oc.disabled!==!op.can){oc.disabled=!op.can;$('teaOpL').classList.toggle('off',!op.can);$('teaOpL').title=op.can?'':'只有隊長可以改';layT=0}}
 var rt=NET.roomTx?NET.roomTx():'';if(rm.textContent!==rt){rm.textContent=rt;rm.style.display=rt?'':'none';layT=0}
 var h='';NET.roster().forEach(function(r){h+='<div class="tr'+(r.me?' me':'')+'" data-seat="'+r.seat+'"><i style="background-image:url('+A.img(r.k,'walk')+')"></i><b>'+A.esc(A.name(r.k)||'')+'</b><s>（'+A.esc(r.name)+'）</s>'+(r.cap?'<u>隊長</u>':'')+'<em class="'+r.c+'">'+r.st+'</em></div>'});
 if(h!==teamH){teamH=h;e.innerHTML=h;var me=e.querySelector('.tr.me');if(me){me.style.pointerEvents='auto';me.style.cursor='pointer';me.title='點頭像換角色（'+KL('team')+'）；點名字改稱呼';me.onclick=function(ev){ev.stopPropagation();if(ev.target&&ev.target.tagName==='I'){window.__mzTeaSwap&&window.__mzTeaSwap()}else nmAsk()}}nmPaint();e.style.display='flex';layT=0;hud()}}
/* 單人(沒開房)：走出門口直接開編組畫面，編組好再去種種子 */
function leaveForm(){if(!A.form)return leave();teaHide();A.form()}
var teaNext=0,teaElapsed=0;
function loop(now){
 if(!open)return;
 var dt=Math.max(0,Math.min(.05,(now-last)/1000||0));last=now;T+=dt;
 try{
  const panel=modalOn();
  bgmTick(dt);wsTick(dt);
  // 單人只保留低頻背景動態。多人仍逐幀處理隊友、房間與出入口。
  teaElapsed+=dt;
  if(!panel||NET||now>=teaNext){
   step(Math.min(.14,teaElapsed));teaElapsed=0
  }
  if(!panel||now>=teaNext){weatherFrame();teaNext=panel?now+110:0}
 }catch(e){console.error(e)}
 raf=requestAnimationFrame(loop)
}
/* ---------- 音樂：茶館專用曲(檔案由總部提供；沒有檔案就安靜，不報錯)。循環、進出淡入淡出、跟音樂開關連動 ---------- */
/* 進茶館才下載(不拖慢首頁)；用音訊緩衝循環播放，接點不會停頓(iPad 用 <audio> 循環 MP3 會頓一下)。
   音量 TEA_VOL=.32：這首 -15.6 LUFS、迷宮探索曲 -13.7 LUFS 用 .4 播 ⇒ 茶館大約比迷宮小聲 4 dB(老師要安靜的氛圍)。 */
var TEA_VOL=.32,BG={st:0,buf:null,src:null,g:null,a:0,b:0};
function bgmLoad(){BG.st=1;try{fetch(CFG.bgm).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(ab){return new Promise(function(ok,no){A.acx().decodeAudioData(ab,ok,no)})}).then(function(buf){
   /* MP3 解碼後頭尾可能多出一小段編碼補的空白 ⇒ 找出真正有聲音的範圍當循環點(頭尾各最多看 0.1 秒) */
   var d=buf.getChannelData(0),n=d.length,lim=Math.min(n>>1,Math.round(buf.sampleRate*.1)),i=0,j=n-1;while(i<lim&&Math.abs(d[i])<.0004)i++;while(n-1-j<lim&&Math.abs(d[j])<.0004)j--;
   BG.a=i/buf.sampleRate;BG.b=(j+1)/buf.sampleRate;BG.buf=buf;BG.st=2}).catch(function(){BG.st=3})}catch(e){BG.st=3}}
function bgmOff(){if(BG.src){try{BG.src.stop()}catch(e){}try{BG.src.disconnect();BG.g.disconnect()}catch(e){}BG.src=null;BG.g=null}bgmV=0}
function bgmTick(dt){try{if(window.__mzAmbF)window.__mzAmbF(open&&A.snd?(night?'ngt':weather==='rain'?null:'bird'):null,.3)}catch(e){}   /* ★ 12-14 老師：茶館白天有鳥叫、晚上有蟲鳴(用荒島現成的環境音檔，和迷宮共用 game.html 的 ambF)；下雨天不放鳥叫 */
 if(!BG.st)bgmLoad();if(BG.st!==2)return;var want=open&&A.snd&&!document.hidden?TEA_VOL:0;bgmV+=(want-bgmV)*Math.min(1,dt*2.5);
 if(want>0&&!BG.src){try{var c=A.acx(),g=c.createGain(),s=c.createBufferSource();g.gain.value=0;s.buffer=BG.buf;s.loop=true;s.loopStart=BG.a;s.loopEnd=BG.b;s.connect(g);g.connect(c.destination);s.start(0,BG.a);BG.src=s;BG.g=g}catch(e){BG.st=3;return}}
 if(BG.g)BG.g.gain.value=Math.max(0,Math.min(1,bgmV));if(want===0&&BG.src&&bgmV<.01)bgmOff()}
function bgmStop(){if(!BG.src)return;var n=0,t=setInterval(function(){if(open||!BG.g){clearInterval(t);return}bgmV=Math.max(0,bgmV-TEA_VOL/20);BG.g.gain.value=bgmV;if(bgmV<=.005||++n>30){clearInterval(t);bgmOff()}},40)}
/* ---------- 互動 ---------- */
function act(s){tgt=null;pend=null;keys={};
 if(s.chair&&NET){var cb=chairBusy(+s.id.slice(5));if(cb){A.toast('🪑 這張椅子 '+cb.name+' 坐著了，換一張吧',1800);return}}
 if(s.chair){var bk=null;if(canWalk(P.x,P.y))bk={x:P.x,y:P.y};else [[-4,0],[4,0],[0,4],[0,-4],[-7,0],[7,0],[0,7],[0,-7]].some(function(d){if(canWalk(s.chair[0]+d[0],s.chair[1]+d[1])){bk={x:s.chair[0]+d[0],y:s.chair[1]+d[1]};return true}});P.back=bk;P.x=s.chair[0];P.y=s.chair[1];P.sit=s;P.face=s.chair[2];trail.unshift({x:P.x,y:P.y,dir:0,face:P.face});A.toast('🪑 坐下來休息一下（再走動就會站起來）',1600);return}
 if(s.id==='wh')return A.whOpen(hud);
 if(s.id==='dex')return dexChoice();
 if(s.id==='library')return window.openTeaLibrary(modal,()=>{A.closeModal();hud()});
 if(s.id==='log')return openLog();
 if(s.id==='stars')return openStars();
 if(s.id==='shop')return openShop();
 if(s.id==='forge')return openForge();
 if(s.id==='stove')return openCook();
 if(s.id==='meal')return openMeal();
 if(s.id==='mail')return openMail();
 if(s.id==='exit'){if(NET){NET.go(true);return}return doorAsk(A.sv&&A.sv())}}
/* ★ 12-14 老師「存檔回到茶館…整備後可以再繼續回到剛剛的迷宮位置」：有暫停中的探險時，門口不開編組畫面，改問要不要繼續(不能換英雄、不能同時開第二場) */
function svTxt(sv){var m=Math.max(0,Math.round((Date.now()-sv.ts)/60000)),ago=m<1?'剛剛':m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':Math.round(m/1440)+' 天前';
 return '探索度 <b>'+(sv.prog|0)+'%</b>'+(sv.tl!=null?'，倒數還剩 <b>'+Math.floor(sv.tl/60)+':'+String(sv.tl%60).padStart(2,'0')+'</b>':'')+'，'+ago+'存的'}
function teaHide(){pondTick(true);open=false;roomOff();cancelAnimationFrame(raf);el.style.display='none';bgmStop();wsOff();vidStop();dynOff();done=null}
/* ★ 老師 12-14：「迷宮的茶館中往下走到出口，可選擇『回到學校(主遊戲的主畫面)』和『前往森林探索』」
   門口(走到最下面／點門口)一律先跳這個選擇，不再直接開編組畫面(順便防誤觸)。和「暫停中的探險」併成同一個視窗：
   沒有暫停的探險：🌲 前往森林探索(開編組畫面) ／ 🏫 回到學校 ／ ↩ 留在茶館
   有暫停的探險：🌲 前往森林探索＝繼續剛剛的探險 ／ 🏁 不回去了，結算 ／ 🏫 回到學校(暫停的探險留著) ／ ↩ 再整備一下
   回到學校：先存檔；從主遊戲進來＝關掉迷宮回主遊戲主畫面，獨立試玩版沒有主遊戲＝回迷宮首頁(按鈕上寫明)。連線等候室(NET)不走這裡，門口仍是「準備出發」。 */
function schDest(){if(bkMain())return 'main';try{if(parent&&parent!==window&&parent.__mzSolo)return 'home'}catch(e){}return ''}
function goSchool(){var ok=true;try{ok=A.whStore()!==false}catch(e){ok=false}if(!ok){try{A.toast('存檔沒有成功（裝置空間不足），先不要離開',2800)}catch(e){}return}
 A.closeModal();if(bkMain()){try{vidStop()}catch(e){}lvGo()}else svHome()}
function doorAsk(sv){if(A.resting){leave();return}if(sv&&sv.quick&&!sv.old){if(!open)return;tgt=pend=null;keys={};teaHide();A.svGo();return}var d=A.svDays?A.svDays():7,dst=schDest(),sm='<br><span style="font-size:12px;opacity:.72">',
  sch=dst?'<button id="teaExSch">🏫 回到學校'+sm+(dst==='main'?'存檔後回小英雄大對抗主畫面':(sv?'存檔後回迷宮首頁':'存檔後回迷宮首頁（試玩版沒有學校）'))+(sv?'・探險會留著':'')+'</span></button>':'';
 if(!sv)A.showModal('<h2>🚪 要去哪裡呢？</h2><p class="cheer">走到茶館門口了！</p><div class="ch" style="grid-template-columns:1fr 1fr">'
   +'<button id="teaExGo">🌲 前往森林探索'+sm+'選好英雄，再種下種子出發</span></button>'+sch+'<button id="teaSvNo" style="grid-column:1/-1">↩ 留在茶館</button></div>',false);
 else A.showModal('<h2>🚪 要去哪裡呢？</h2><p style="font-size:15px;margin:4px 0">⏸ <b>'+A.esc(sv.lead||'')+'</b>的隊伍還停在秘林裡（'+svTxt(sv)+'）</p>'
  +(sv.old?'<p style="font-size:14px;color:#a33">⚠ 這份存檔已經超過 '+d+' 天，不能再回去了，只能結算、帶走那一趟拿到的獎勵。</p>'
   :'<p style="font-size:13px;line-height:1.45;margin:2px 0">回去會回到原本的位置；倉庫換好的裝備、要帶的道具、剛吃的料理都會帶上，隊伍不能換人。</p>')
  +'<div class="ch" style="grid-template-columns:1fr 1fr;margin-top:6px">'+(sv.old?'':'<button id="teaSvGo">🌲 前往森林探索'+sm+'▶ 繼續剛剛的探險</span></button>')+'<button id="teaSvEnd">🏁 不回去了'+sm+'結算這場探險</span></button>'+sch+'<button id="teaSvNo">↩ 再整備一下</button></div>',false);
 var g=$('teaSvGo');if(g)g.onclick=function(){A.closeModal();teaHide();A.svGo()};
 var e=$('teaSvEnd');if(e)e.onclick=function(){A.closeModal();teaHide();A.svEnd()};
 var f=$('teaExGo');if(f)f.onclick=function(){A.closeModal();leaveForm()};
 var c=$('teaExSch');if(c)c.onclick=goSchool;/* 留在茶館：停下腳步、退回門內一步(再往下走就會再問一次，不會關掉後馬上又跳出來) */
 $('teaSvNo').onclick=function(){tgt=null;pend=null;keys={};if(P.y>=IN_Y-.6){P.y=IN_Y-.6}outSt=false;A.closeModal()}}
function leave(){open=false;try{window.MZSocial&&(window.MZSocial.close(),window.MZSocial.saveSoon(800))}catch(e){}roomOff();cancelAnimationFrame(raf);el.style.display='none';bgmStop();wsOff();vidStop();dynOff();var d=done;done=null;if(d)d()}
/* ★ 12-14 老師截圖：櫃台視窗右邊有兩條捲軸(清單一條、整個視窗一條)。改成視窗本身不捲，只有中間清單(.teaScr)捲；標題和最下面那排按鈕固定，不會被切到 */
function modal(html){A.showModal(html,false);var b=$('mbox');if(b&&b.querySelector(':scope>.teaScr'))b.classList.add('teaFixM')}
/* ★ 12-19 老師：開放測試版玩家進遊戲先看到 GM 公告(英雄使用權調整＋天賦星盤新規則)，每台裝置只自動跳一次，信箱裡也留一封 */
function annPop(next){var w=W(),x=(w.mail||[]).filter(function(q){return q.id==='ann1219'})[0];if(!x||w.annPop1219)return false;w.annPop1219=1;x.read=1;save();
  var q=0;try{q=window.__mzStarQuota?window.__mzStarQuota():0}catch(e){}
  var mine=w.starRf?'<p style="margin:8px 0 0;padding:8px 10px;border-radius:10px;background:#fff3c4;border:2px solid #e0b040;font-weight:700">✨ 你原本點亮的 '+w.starRf+' 顆星已經全部退回；照你現在英雄的等級，你有 '+q+' 個星點可以重新分配。</p>':'<p style="margin:8px 0 0;padding:8px 10px;border-radius:10px;background:#eef6ff;border:2px solid #9cc0e8;font-weight:700">✨ 照你現在英雄的等級，你有 '+q+' 個星點可以用。</p>';
  modal('<h2>📮 '+A.esc(x.title)+'</h2><div class="teaScr" style="text-align:left;line-height:1.7;white-space:normal">'+A.esc(x.body).replace(/\n/g,'<br>')+mine+'</div><div class="row"><button class="mb pri" id="annOk">我知道了，出發冒險！</button></div>');
  closeBtn('annOk',function(){mailBadge();if(next)setTimeout(next,200)});return true}
function closeBtn(id,fn){var b=$(id);if(b)b.onclick=function(){A.closeModal();hud();if(fn)fn()}}
/* --- 茶老伯的櫃台：用知識幣買迷宮用的東西和食材 --- */
var SHOP=[['small','小補血藥水',150],['big','大補血藥水',300],['energy','能量藥水',250],['stamina','活力果汁',200],['hint','答題提示卡',250],['feather','奇蹟復活羽毛',1500],['shp','護盾藥水',300],['trap','捕捉陷阱',250]];   /* ★ T1218al 12-19 老師：新增護盾藥水；同日調成 3 倍＝300 知識幣(幻境小攤 60 幻境幣) */
function teaArt(id,size){return '<img src="../muzha-test/img/inventory_T1215m/'+id+'.webp'+(id==80||id==81?'?v=T1218at':'')+'" alt="" width="'+size+'" height="'+size+'" style="object-fit:contain;vertical-align:middle">'}
function ingredient(k,size){if(FOOD[k]?.[3])return '<span style="font-size:'+size+'px;vertical-align:middle">'+FOOD[k][0]+'</span>';return teaArt(32+Object.keys(FOOD).indexOf(k),size)}
function dishArt(r,size){if(!r)return '🍱';if(r.zone)return '<span style="font-size:'+size+'px;vertical-align:middle">'+r.e+'</span>';return teaArt(39+RCP.indexOf(r),size)}
var FOOD={tea:['🍃','茶葉',50],rice:['🍚','白米',50],egg:['🥚','雞蛋',60],veg:['🥬','青菜',60],yam:['🍠','地瓜',50],fish:['🐟','溪魚',100],pork:['🥩','豬肉',100]};

// 食材籃、窗台與出發祝福均沿用原代號。台灣七道圖示的順序固定，國外食譜追加在後面。
var kitchenCountries={bamboo:'台灣',desert:'埃及',jungle:'巴西',cave:'越南',volcano:'日本',ocean:'印尼',glacier:'挪威',castle:'法國'}
var kitchenBenefits={atk:'傷害',crit:'暴擊',burn:'燃燒',hp:'血量',regen:'回血',qh:'答題回血',en:'能量',cd:'節能',chant:'詠唱',roll:'翻滾耐力',rspike:'翻滾反擊',swb:'換人突擊',coin:'幻境幣'}
Object.assign(FOOD,{
 dates:['🌴','椰棗',80,'desert'],cumin:['🌾','孜然',70,'desert'],
 cassava:['🫚','木薯',65,'jungle'],cacao:['🍫','可可',90,'jungle'],
 lime:['🍋','萊姆',60,'cave'],basil:['🌿','九層塔',65,'cave'],
 miso:['🫘','味噌',75,'volcano'],tofu:['⬜','豆腐',60,'volcano'],
 coconut:['🥥','椰子',70,'ocean'],shrimp:['🦐','鮮蝦',95,'ocean'],
 salmon:['🐟','鮭魚',100,'glacier'],dill:['🌿','蒔蘿',65,'glacier'],
 butter:['🧈','奶油',75,'castle'],cheese:['🧀','乳酪',90,'castle']
})
function kitchenReleased(zone){return !zone||zone==='bamboo'||!!window.RealmMobs?.released(zone)}
function kitchenTabs(cook){
 var zones=Object.keys(kitchenCountries).filter(kitchenReleased)
 var picks=zones.map(function(k){return '<button type="button" class="mb" data-cuisine="'+k+'">'+kitchenCountries[k]+'</button>'}).join('')
 var available=RCP.filter(function(r){return kitchenReleased(r.zone)})
 return '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:6px 0"><button type="button" class="mb pri" aria-pressed="true" data-cuisine="">全部</button>'+picks+
 (cook?'<select aria-label="祝福效果" id="teaBenefit" style="font:inherit;padding:7px;color:#313027;background:#fff7df;border:2px solid #cc9d51;border-radius:9px"><option value="">所有能力</option>'+Object.keys(kitchenBenefits).filter(function(k){return available.some(function(r){return r.bl===k})}).map(function(k){return '<option value="'+k+'">'+kitchenBenefits[k]+'</option>'}).join('')+'</select><label><input id="teaReady" type="checkbox">食材足夠</label>':'')+'</div>'
}
function kitchenBind(cook){
 var root=$('mbox'),zone='',tabs=root.querySelectorAll('[data-cuisine]'),rows=root.querySelectorAll('[data-kitchen]')
 function filter(){
  var n=0,bl=cook?$('teaBenefit').value:''
  tabs.forEach(function(b){var active=b.dataset.cuisine===zone;b.classList.toggle('pri',active);b.setAttribute('aria-pressed',String(active))})
  rows.forEach(function(row){
   var show=(!zone||row.dataset.kitchen===zone||(!cook&&row.dataset.kitchen==='bamboo'))&&(!bl||row.dataset.bless===bl)&&(!cook||!$('teaReady').checked||!row.querySelector('.teaR').disabled)
   row.style.display=show?'':'none';if(show)n++
  })
  if(cook){$('teaNoRecipe').hidden=!!n;root.querySelector('.teaScr').scrollTop=0}
 }
 tabs.forEach(function(b){b.onclick=function(){zone=b.dataset.cuisine;filter()}})
 if(cook){$('teaBenefit').onchange=filter;$('teaReady').onchange=filter}
 filter()
}

// 茶館收購與迷宮小攤使用相同價值（1 幻境幣折 10 幻境知識幣）。每筆只賣一件。
function teaMaterialRows(w){
 if(!A.matList)return ''
 var html=''
 ;['mats','matHold'].forEach(function(field){
  A.matList(w[field]).forEach(function(q){
   html+='<div class="bagR">'+A.matIcon(q)+'<div style="flex:1"><b>'+q.n+' ×'+q.qty+'</b><small class="teaD">'+(field==='matHold'?'櫃台暫存・':'')+A.matNote(q)+'</small></div><button class="mb" data-stock="'+field+'" data-key="'+q.k+'">賣一件 📘 '+q.price*10+'</button></div>'
  })
 })
 return html?'<p class="plh">🧺 魔物材料收購</p>'+html:''
}
function teaMaterialClick(ev){
 var btn=ev.target.closest('button[data-stock]')
 if(!btn||kcBusy)return
 if(!btn._ask){btn._ask=1;btn.textContent='確定出售？';return}
 var w=W(),field=btn.dataset.stock,k=btn.dataset.key,q=A.matList(w[field]).find(function(x){return x.k===k})
 if(!q)return
 var price=q.price*10,seq=w.matSale|0
 kcGain(w,price,'mzmaterial_'+seq+'_'+k,'茶館出售 '+q.n,function(){
  if(W()!==w||seq!==(w.matSale|0)||!A.matTake(w[field],k))return
  w.matSale=seq+1
  if(!A.whStore()){
   w[field][k]=(w[field][k]||0)+1;w.matSale=seq
   if(!kcF())kcUndo(w,price)
   return
  }
  A.sfx('sfx-sell-item',.6)
  if($('teaMaterials')){$('teaMaterials').innerHTML=teaMaterialRows(w);openShop('售出 '+q.n+'，幻境知識幣 +'+price)}
 })
}
function giftPanel(w){
 const g=window.MazeGifts
 const stock=g.keys().filter(k=>g.state(w,k)===1)
 return '<div style="padding:.55em .8em;background:#ffefd8;border:1px solid #dda968;border-radius:16px;color:#65340e;margin:4px 0"><b>阿伯好感度</b>　'+g.hearts(w)+'　<b>全地區茶農優惠 '+g.pct(w)+'%</b><div style="font-size:.88em">每區紀念品只能買、送各一次。每份半顆心，每滿一顆折 5%。</div>'+
 (stock.length?stock.map(k=>'<button class="mb" data-teagift="'+k+'">'+g.goods[k][2]+' 送出'+g.goods[k][1]+'</button>').join(' '):'<small>'+(g.count(w)===g.keys().length?'已送出所有已收錄地區的紀念品。':'到各地茶農小攤購買紀念品，帶回茶館送給阿伯。')+'</small>')+'</div>'
}
function bindGifts(w){
 const g=window.MazeGifts
 $('teaShopList').querySelectorAll('[data-teagift]').forEach(b=>b.onclick=()=>{
   if(!b.isConnected||W()!==w)return
   const k=b.dataset.teagift
   if(!g.give(w,k,()=>A.whStore()))return
   A.sfx('sfx-sell-item',.6);openShop()
   $('teaShopStatus').textContent='「'+g.goods[k][1]+'！這下我又想起那趟旅行了。」　好感度 + 半顆心'
 })
}
function openShop(msg){
 // Keep the same scroll container and purchase buttons alive during a transaction.
 if(msg){
  var list=$('teaShopList')
  if(!list)return
  var state=W(),balance=kcHave(state),weekly=fgWk(state)
  $('teaShopBalance').textContent=kcTxt(state)
  $('teaShopStatus').textContent=msg
  list.querySelectorAll('.teaB,.teaF,.teaG').forEach(function(btn){
   var k=btn.dataset.k,m=btn.dataset.m,price,info,sold=false
   if(m){
    var bought=m==='g'?weekly.bg:weekly.br
    price=logPrice(state,FG_PRICE[m]);sold=bought>=FG_WEEK
    info='你有 '+(m==='g'?weekly.g:weekly.r)+' 個・這週買了 '+bought+'/'+FG_WEEK
    fgQSync(state,m,btn.closest('.bagR'))
   }else if(btn.classList.contains('teaF')){
    price=logPrice(state,FOOD[k][2]);info='食材籃裡有 '+((state.food||{})[k]|0)+' 個'
   }else{
    price=+btn.dataset.p;info='倉庫裡有 '+(state.i[k]|0)+' 個'
   }
   var counter=(btn.closest('.bagR')||btn.parentNode).querySelector('div>small:last-child')
   if(counter&&counter.textContent!==info)counter.textContent=info
   if(m)return
   btn.disabled=sold||balance<price;btn.style.opacity=btn.disabled?'.5':''
  })
  return
 }
 var w=W(),e=A.esc,h='<h2>🍵 茶老伯的櫃台</h2><p style="margin:2px 0 6px"><span class="shTalk">「聞到焙茶香了嗎？1919 年，張迺妙和張迺乾兄弟從安溪帶回鐵觀音茶苗，木柵的山坡就多了這一味。今天茶簍裡卻全是杏花瓣，幫我看看是誰送來的吧！」　</span>'+kcI()+'你有'+kcNm()+' <b id="teaShopBalance">'+kcTxt(w)+'</b></p>'+'<div id="teaShopStatus" role="status" style="color:#2e7d32;font-weight:700;line-height:1.3;height:1.3em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis"></div><div id="teaShopList" class="teaScr" style="text-align:left">'+giftPanel(w)+'<p class="plh" style="margin:4px 0">🎒 迷宮用的道具（買了放進個人倉庫，記得在倉庫選要帶幾個去）</p>';
 SHOP.forEach(function(x){x=x.slice();x[2]=logPrice(w,x[2]);var inf=(A.itemInfo&&A.itemInfo(x[0]))||{};h+='<div class="bagR"><span class="bi">'+(A.itemIc?A.itemIc(x[0]):A.icI(x[0]))+'</span><div style="flex:1"><b>'+x[1]+'</b>'+(inf.d?'<small class="teaD">'+inf.d+'</small>':'')+'<small style="display:block">倉庫裡有 '+(w.i[x[0]]|0)+' 個</small></div><button class="mb teaB" data-k="'+x[0]+'" data-p="'+x[2]+'"'+(kcHave(w)<x[2]?' disabled style="opacity:.5"':'')+'>📘 '+x[2]+'</button></div>'});
 /* ★ T1218em 老師 12-23「茶館老伯也要賣能力重置藥水 500 知識幣」：買了馬上生效(選一位加過點的英雄，四項素質全部退回)，不放倉庫 */
 if(A.potList){var pp=logPrice(w,POT_KC);h+='<div class="bagR"><span class="bi">'+A.icI('pot')+'</span><div style="flex:1"><b>幻境能力重置藥水</b><small class="teaD">買了馬上生效：選一位英雄，四項素質點數全部退回，可以重新加點</small></div><button class="mb" id="teaPot" data-p="'+pp+'"'+(kcHave(w)<pp?' disabled style="opacity:.5"':'')+'>📘 '+pp+'</button></div>'}
 h+='<p class="plh" style="margin:8px 0 4px">🧺 食材（拿去爐灶做料理；放在食材籃，不佔倉庫格子）</p>';
 h+=kitchenTabs(false)
 Object.keys(FOOD).forEach(function(k){var f=FOOD[k];if(!kitchenReleased(f[3]))return;h+='<div class="bagR" data-kitchen="'+(f[3]||'bamboo')+'"><span class="bi" style="font-size:26px">'+ingredient(k,32)+'</span><div style="flex:1"><b>'+f[1]+'</b><small class="teaD">'+foodUse(k)+'</small><small style="display:block">食材籃裡有 '+((w.food||{})[k]|0)+' 個</small></div><button class="mb teaF" data-k="'+k+'"'+(kcHave(w)<logPrice(w,f[2])?' disabled style="opacity:.5"':'')+'>📘 '+logPrice(w,f[2])+'</button></div>'});
 h+='<div id="teaMaterials">'+teaMaterialRows(w)+'</div>'+fgShopHtml(w);
 var MG=kcF()&&window.__mzMig&&window.__mzMig.CFG.MIG_ON;   /* ★ 12-15 老師：搬移說明按了「之後再說」，到茶老伯這裡再打開(開關關著時不顯示) */
 h+='</div><div class="row">'+(MG?'<button class="mb" id="teaMig">📦 搬移說明</button>':'')+'<button class="mb" id="teaReTut">🗣️ 重新介紹這間茶館</button>'+(!NET&&!A.resting&&A.tutGo?'<button class="mb" id="teaReAng"><img class="angIc" src="../muzha-test/img/npc_angel_bust.webp" alt="">找小天使去教學關</button>':'')+'<button class="mb pri" id="teaX">離開櫃台</button></div>';modal(h);$('mbox').classList.add('shBox');bindGifts(w);fgShopBind();kitchenBind(false);
 $('teaMaterials').onclick=teaMaterialClick;
 {var pb=$('teaPot');if(pb)pb.onclick=function(){var p=+pb.dataset.p;if(kcHave(W())<p){A.toast('幻境知識幣不夠',2000);return}potPick(p)}}
 var mg=$('teaMig');if(mg)mg.onclick=function(){A.closeModal();hud();window.__mzMig.open()};
 var ra=$('teaReAng');if(ra)ra.onclick=function(){A.closeModal();hud();angAsk()};
 var rt=$('teaReTut');if(rt)rt.onclick=function(){A.closeModal();hud();if(NET){A.toast('連線大廳裡先不介紹，回到自己的茶館再找茶老伯',2400);return}tutStep(0)};
 [].forEach.call($('mbox').querySelectorAll('.teaB'),function(b){b.onclick=function(){var k=b.dataset.k,p=+b.dataset.p,w=W();if(kcHave(w)<p)return;if(!A.tcfg().keep){A.toast('老師目前沒有開放把道具放進個人倉庫，先不能買道具',2600);return}if(!(w.i[k]>0)&&A.whCount()>=A.WH_MAX){A.toast('個人倉庫滿了（'+A.WH_MAX+' 格），先整理一下再來買',2600);return}
   if((w.i[k]|0)>=99){A.toast('倉庫裡這樣東西已經有 99 個，放不下了',2200);return}var nm=b.parentNode.querySelector('b').textContent;kcPay(w,p,'茶館買 '+nm,function(){var w=W();w.i[k]=(w.i[k]|0)+1;A.whLog('向茶老伯買',{n:nm},kcNm()+' -'+p);save();A.sfx('sfx-sell-item',.6);openShop('買了 '+nm+' ×1')},{t:'i',k:k},nm)}});
 [].forEach.call($('mbox').querySelectorAll('.teaF'),function(b){b.onclick=function(){var k=b.dataset.k,f=FOOD[k],w=W();if(kcHave(w)<logPrice(w,f[2]))return;kcPay(w,logPrice(w,f[2]),'茶館買 '+f[1],function(){var w=W();w.food=w.food||{};w.food[k]=(w.food[k]|0)+1;save();A.sfx('sfx-sell-item',.6);openShop('買了 '+f[1]+' ×1')},{t:'f',k:k},f[1])}});
 closeBtn('teaX')}
/* ===== ★ T1218ep 老師 12-23「茶館中的玩家之間也要能有互動選單，可以加好友和交易」「至寶、上鎖裝備、SSR 券一律不能交易」 =====
   連線茶館裡走到別的玩家旁邊按 F(或點他的名字)：看資料、加好友、交易。交易的是「個人倉庫」裡的道具和裝備，一次最多 4 樣。
   不能交易：至寶、上鎖(愛心)的裝備、已經指定給英雄穿的裝備、招募券(SSR／UR 券本來就不在可選清單裡)。
   傳輸：每個人只寫自己的大廳欄位(好友碼＋交易狀態)，兩邊互相看對方的狀態一步一步往下走；雙方都按「確認交易」後才交換資料，兩邊都收齊才各自入庫。
   緊急關閉：window._mzTeaTradeOff=1 */
var LT_WK=0,nearP=null,LT=null,LT_ACT={},LT_HUM=[],LT_SIG='',LT_NO={},LT_TOLD='';
function ltPid(){try{return (window.MZSocial&&window.MZSocial.pid&&window.MZSocial.pid())||''}catch(e){return ''}}
function ltParse(o){var d=String(o&&o.d||'');if(d.slice(0,3)!=='L1|')return null;var a=d.split('|');return {pid:a[1]||'',peer:+a[2]||0,nonce:a[3]||'',ph:a[4]||'',offer:a[5]||'',seq:+a[6]||0,total:+a[7]||0,ack:+a[8]||0,chunk:a[9]||''}}
function ltClean(s){return String(s==null?'':s).replace(/[|,.\u0001]/g,' ')}
function ltSum(L){return (L||[]).map(function(q){return q.c==='g'?'g.'+ltClean(q.q.gid)+'.'+ltClean((q.q.rn?q.q.rn+'・':'')+q.q.n).slice(0,16):'i.'+q.k+'.'+q.n}).join(',')}
function ltSumList(s){return String(s||'').split(',').filter(Boolean).map(function(x){var a=x.split('.');return a[0]==='g'?{c:'g',t:a[2]||'裝備'}:{c:'i',t:ltItemN(a[1])+' ×'+(+a[2]||1)}})}
function ltItemN(k){for(var i=0;i<SHOP.length;i++)if(SHOP[i][0]===k)return SHOP[i][1];return k}
function ltPub(){if(!NET||!NET.actSet)return;var T=LT,s='1|'+ltPid()+'|';if(T&&T.ph!=='q'){var tx=T.ph==='s'||T.ph==='d';s+=T.peer+'|'+T.nonce+'|'+T.ph+'|'+(tx?'':ltSum(T.mine))+'|'+(T.seq|0)+'|'+(T.pay?T.pay.length:0)+'|'+(T.recv?T.recv.length:0)+'|'+(T.ph==='s'&&T.pay&&T.seq<T.pay.length?T.pay[T.seq]:'')}else s+='0||||0|0|0|';NET.actSet(s)}
function ltName(s){try{return NET.nameOf(s)||(s+'P')}catch(e){return s+'P'}}
function ltCan(){var w=W(),out=[];SHOP.forEach(function(x){var n=w.i[x[0]]|0;if(n>0)out.push({c:'i',k:x[0],max:n})});LT_WK=0;(w.g||[]).forEach(function(q){if(q.on||q.fav||q.hold||q.out||q.lk||q.tre)return;var wk='';try{wk=A.gearWk(q)}catch(e){}if(wk){LT_WK++;return}out.push({c:'g',q:q,max:1})});return out}
function ltStart(seat){if(window._mzTeaTradeOff){A.toast('交易功能暫時關閉',2000);return}if(LT){A.toast('你已經有一筆交易在進行',2000);return}var pa=ltParse(LT_ACT[seat]);if(!pa){A.toast(ltName(seat)+' 那邊還沒準備好（可能是舊版本），等一下再試',2800);return}if(pa.ph&&pa.ph!=='x'&&pa.ph!=='d'&&pa.peer){A.toast(ltName(seat)+' 正在和別人交易，等一下再試',2400);return}
 LT={peer:seat,nonce:Date.now().toString(36)+Math.random().toString(36).slice(2,5),ph:'a',mine:[],t0:Date.now()};ltPub();ltDraw(1)}
function ltEnd(msg,rej){if(LT&&rej)LT_NO[LT.nonce]=1;var was=LT;LT=null;LT_SIG='';if(was&&was.ph!=='q'&&NET&&NET.actSet){NET.actSet('1|'+ltPid()+'|'+was.peer+'|'+was.nonce+'|x||0|0|0|');setTimeout(function(){if(!LT)ltPub()},1500)}else ltPub();if($('ltBox')){A.closeModal();hud()}if(msg)A.toast(msg,2600)}
function ltPay(L){var s=JSON.stringify((L||[]).map(function(q){return q.c==='g'?{c:'g',q:q.q}:{c:'i',k:q.k,n:q.n}})).replace(/\|/g,'\u0001'),out=[];for(var i=0;i<s.length;i+=180)out.push(s.slice(i,i+180));return out.length?out:['[]']}
function ltHave(L){var w=W();return (L||[]).every(function(q){if(q.c==='g'){var g=(w.g||[]).filter(function(z){return z.gid===q.q.gid})[0];return !!g&&!g.on&&!g.fav&&!g.hold&&!g.out}return (w.i[q.k]|0)>=q.n})}
function ltCommit(){var T=LT,w=W(),theirs=[];try{theirs=JSON.parse(T.recv.join('').replace(/\u0001/g,'|'))}catch(e){theirs=[]}if(!Array.isArray(theirs))theirs=[];theirs=theirs.slice(0,4);var nm=ltName(T.peer),got=[];
 T.mine.forEach(function(q){if(q.c==='g'){var i=-1;(w.g||[]).forEach(function(z,j){if(z.gid===q.q.gid)i=j});if(i>=0){var g=w.g.splice(i,1)[0];A.whLog('玩家交易 給出',g,'給 '+nm)}}else{w.i[q.k]=Math.max(0,(w.i[q.k]|0)-q.n);A.whLog('玩家交易 給出',{n:ltItemN(q.k)+' ×'+q.n},'給 '+nm)}});
 theirs.forEach(function(q){if(!q)return;if(q.c==='g'&&q.q&&q.q.gid&&q.q.n&&q.q.slot&&!(w.g||[]).some(function(z){return z.gid===q.q.gid})){var g=q.q;g.on='';delete g.fav;delete g.hold;delete g.out;g.src='玩家交易（'+nm+'）';g.t=Date.now();w.g.push(g);A.whLog('玩家交易 收到',g,'來自 '+nm);got.push((g.rn?g.rn+'・':'')+g.n)}
  else if(q.c==='i'&&SHOP.some(function(x){return x[0]===q.k})){var n=Math.max(1,Math.min(99,Math.floor(+q.n||0))),add=Math.min(n,Math.max(0,99-(w.i[q.k]|0)));w.i[q.k]=(w.i[q.k]|0)+add;A.whLog('玩家交易 收到',{n:ltItemN(q.k)+' ×'+add},'來自 '+nm);got.push(ltItemN(q.k)+' ×'+add+(add<n?'（倉庫滿 99，多的放不下）':''))}});
 save();T.got=got;T.ph='d';T.td=Date.now();try{A.sfx('sfx-sell-item',.6)}catch(e){}}
function ltOnAct(act,hum){LT_ACT=act||{};LT_HUM=hum||[];var me=NET&&NET.mySeat?NET.mySeat():0,now=Date.now();if(!me)return;
 if(!LT){for(var s=1;s<=4;s++){if(s===me)continue;var pa=ltParse(LT_ACT[s]);if(pa&&pa.peer===me&&pa.ph==='a'&&!LT_NO[pa.nonce]&&!window._mzTeaTradeOff){LT={peer:s,nonce:pa.nonce,ph:'q',mine:[],t0:now};break}}
  var mine=ltParse(LT_ACT[me]);if(!LT&&(!mine||mine.pid!==ltPid()||mine.ph))ltPub();if(LT)ltDraw();return}
 var T=LT,pa=ltParse(LT_ACT[T.peer]),same=pa&&pa.nonce===T.nonce,gone=LT_HUM.indexOf(T.peer)<0;
 if(T.ph==='q'){if(gone||!same||pa.ph!=='a'){LT=null;LT_SIG='';if($('ltBox')){A.closeModal();hud()}}else ltDraw();return}
 if(T.ph==='a'){if(gone||now-T.t0>40000)return ltEnd(gone?'對方離開了':'對方沒有回應，交易取消');if(same&&pa.ph==='x')return ltEnd(ltName(T.peer)+' 現在不方便交易');if(same&&(pa.ph==='o'||pa.ph==='k')){T.ph='o';ltPub()}ltDraw();return}
 if(T.ph==='o'||T.ph==='k'||T.ph==='g'){if(gone)return ltEnd('對方離開了，交易取消');if(pa&&pa.peer===me&&pa.nonce===T.nonce&&pa.ph==='a'){ltDraw();return}   /* 對方還沒看到我接受 */
  if(!same||pa.ph==='x'||!pa.ph)return ltEnd('對方取消了交易');T.their=pa.offer;T.pph=pa.ph;
  if(T.ph==='g'&&pa.ph==='o'){T.ph='k';ltPub()}
  if(T.ph==='g'&&(pa.ph==='g'||pa.ph==='s')){if(pa.ph==='g'&&pa.offer!==T.goSum){T.ph='k';ltPub();A.toast('對方改了要給的東西，請再確認一次',2600)}else if(!ltHave(T.mine)){return ltEnd('你要給的東西已經不在倉庫裡了，交易取消')}else{T.pay=ltPay(T.mine);T.seq=0;T.recv=[];T.ph='s';T.ts=now;ltPub()}}
  ltDraw();return}
 if(T.ph==='s'){if(same&&(pa.ph==='s'||pa.ph==='d')){var ch=0;if(pa.ph==='s'&&pa.total>T.recv.length&&pa.seq===T.recv.length&&pa.chunk){T.recv.push(pa.chunk);ch=1}if(pa.ack>T.seq){T.seq=Math.min(pa.ack,T.pay.length);ch=1}T.pTot=pa.total;
   if(T.seq>=T.pay.length&&pa.total>0&&T.recv.length>=pa.total){ltCommit();ch=1}if(ch){T.ts=now;ltPub()}}
  else if(same&&pa.ph==='x'||gone){LT=null;LT_SIG='';ltPub();if($('ltBox')){A.closeModal();hud()}A.toast('對方中途離開，交易沒有完成，東西都還在',3200);return}
  if(T.ph==='s'&&now-T.ts>25000){LT=null;LT_SIG='';ltPub();if($('ltBox')){A.closeModal();hud()}A.toast('連線太慢，交易沒有完成，東西都還在',3200);return}
  ltDraw();return}
 if(T.ph==='d'){ltDraw()}}
function ltRow(q){return '<div class="bagR" style="font-size:18px"><span class="bi">'+(q.c==='g'?'🛡️':'🧪')+'</span><div style="flex:1"><b>'+A.esc(q.t)+'</b></div></div>'}
function ltDraw(force){var T=LT;if(!T||!open)return;var mine=$('ltBox'),m=$('modal'),shown=m&&m.style.display==='flex';if(shown&&!mine&&!force){if(T.ph==='q'&&LT_TOLD!==T.nonce){LT_TOLD=T.nonce;A.toast('🤝 '+ltName(T.peer)+' 想跟你交易（關掉目前的視窗就會看到）',3200)}return}
 var sig=[T.ph,T.pph||'',T.their||'',ltSum(T.mine),T.pick?1:0,T.seq|0,T.recv?T.recv.length:0].join('~');if(shown&&mine&&sig===LT_SIG)return;LT_SIG=sig;
 var e=A.esc,nm=e(ltName(T.peer)),h='<div id="ltBox"><h2>🤝 '+(T.ph==='d'?'交易完成':'和 '+nm+' 交易')+'</h2>';
 if(T.ph==='q')h+='<p style="font-size:20px"><b>'+nm+'</b> 想跟你交易倉庫裡的東西</p><div class="row"><button class="mb pri" id="ltAcc">接受</button><button class="mb" id="ltRej">拒絕</button></div>';
 else if(T.ph==='a')h+='<p style="font-size:20px">等待 <b>'+nm+'</b> 回應…</p><div class="row"><button class="mb" id="ltNo">取消</button></div>';
 else if(T.ph==='s')h+='<p style="font-size:20px">正在交換東西，請不要離開…（'+((T.seq|0)+(T.recv?T.recv.length:0))+'/'+((T.pay?T.pay.length:0)+(T.pTot|0))+'）</p>';
 else if(T.ph==='d')h+='<p style="font-size:20px">'+(T.got&&T.got.length?'收到的東西已經放進個人倉庫：':'這次沒有收到東西。')+'</p>'+(T.got||[]).map(function(t){return ltRow({c:'i',t:t})}).join('')+'<div class="row"><button class="mb pri" id="ltDone">好</button></div>';
 else if(T.pick){var C=T.pick;h+='<p class="plh" style="font-size:18px">勾選要給 '+nm+' 的東西（最多 4 樣）</p><div class="teaScr" style="text-align:left;max-height:46vh">'+(C.length?C.map(function(q,j){var cur=T.mine.filter(function(z){return z.c===q.c&&(q.c==='g'?z.q.gid===q.q.gid:z.k===q.k)})[0];return '<label class="bagR" style="font-size:18px;cursor:pointer"><input type="checkbox" data-j="'+j+'"'+(cur?' checked':'')+' style="width:26px;height:26px"><span class="bi">'+(q.c==='g'?A.gearIco(q.q,36):(A.itemIc?A.itemIc(q.k):A.icI(q.k)))+'</span><div style="flex:1"><b>'+e(q.c==='g'?(q.q.rn?q.q.rn+'・':'')+q.q.n:ltItemN(q.k))+'</b>'+(q.c==='g'?'<small style="display:block">'+e(q.q.slotN||'')+'</small>':'')+'</div>'+(q.max>1?'<input type="number" min="1" max="'+q.max+'" value="'+(cur?Math.min(cur.n,q.max):1)+'" data-n="'+j+'" style="width:80px;font-size:18px"> / '+q.max:'')+'</label>'}).join(''):'<p>倉庫裡沒有可以交易的東西</p>')+'</div>'+(LT_WK?'<p style="font-size:15px;color:#b3261e;margin:6px 0 0">🔒 有 '+LT_WK+' 件裝備鑲了寶石、強化過或研磨過，暫時不能交易（鑲寶石的請先到英雄圖鑑的整備把寶石拆下來）。</p>':'')+'<div class="row"><button class="mb pri" id="ltPut">放入交易</button><button class="mb" id="ltPx">取消</button></div>'}
 else{var ok=T.ph==='k'||T.ph==='g',pok=T.pph==='k'||T.pph==='g',col=function(t,L,k,g){return '<div style="flex:1;min-width:0;border:3px solid '+(k?'#3fc070':'#e2cf9e')+';border-radius:14px;padding:8px;background:'+(k?'#f0fff2':'#fff')+'"><b style="font-size:19px">'+t+(k?' ✔':'')+(g?' 🟢':'')+'</b>'+(L.length?L.map(ltRow).join(''):'<p style="color:#888">還沒放東西</p>')+'</div>'};
  h+='<div style="display:flex;gap:12px;text-align:left">'+col('我',ltSumList(ltSum(T.mine)),ok,T.ph==='g')+col(nm,ltSumList(T.their),pok,T.pph==='g')+'</div><p style="font-size:15px;color:#6a5a40;margin:8px 0">至寶、上鎖（愛心）的裝備、已經給英雄穿的裝備、招募券都不能交易。雙方都按「確認物品」後才能按「確認交易」。</p><div class="row"><button class="mb" id="ltPick"'+(ok?' disabled style="opacity:.5"':'')+'>🎒 從倉庫選</button><button class="mb" id="ltOk">'+(ok?'↩ 取消確認':'✔ 確認物品')+'</button><button class="mb pri" id="ltGo"'+(T.ph==='k'&&pok?'':' disabled style="opacity:.5"')+'>'+(T.ph==='g'?'等待對方…':'確認交易')+'</button><button class="mb" id="ltNo">✖ 取消交易</button></div>'}
 h+='</div>';modal(h);
 var on=function(id,f){var b=$(id);if(b)b.onclick=f};
 on('ltAcc',function(){T.ph='o';ltPub();LT_SIG='';ltDraw(1)});on('ltRej',function(){var s=T.peer,n=T.nonce;LT_NO[n]=1;LT=null;LT_SIG='';NET.actSet('1|'+ltPid()+'|'+s+'|'+n+'|x||0|0|0|');setTimeout(function(){if(!LT)ltPub()},1500);A.closeModal();hud()});
 on('ltNo',function(){ltEnd('已取消交易')});on('ltDone',function(){LT=null;LT_SIG='';ltPub();A.closeModal();hud()});
 on('ltPick',function(){T.pick=ltCan();LT_SIG='';ltDraw(1)});on('ltPx',function(){T.pick=null;LT_SIG='';ltDraw(1)});
 on('ltPut',function(){var L=[],C=T.pick||[];[].forEach.call($('mbox').querySelectorAll('input[type=checkbox]'),function(c){if(!c.checked||L.length>=4)return;var q=C[+c.dataset.j];if(!q)return;if(q.c==='g')L.push({c:'g',q:q.q});else{var ni=$('mbox').querySelector('input[data-n="'+c.dataset.j+'"]');L.push({c:'i',k:q.k,n:Math.max(1,Math.min(q.max,Math.floor(+(ni?ni.value:1)||1)))})}});T.mine=L;T.pick=null;ltPub();LT_SIG='';ltDraw(1)});
 on('ltOk',function(){if(T.ph==='o'){if(!ltHave(T.mine)){A.toast('有東西已經不在倉庫裡了，請重新選',2400);T.mine=[];ltPub();LT_SIG='';ltDraw(1);return}T.ph='k'}else T.ph='o';ltPub();LT_SIG='';ltDraw(1)});
 on('ltGo',function(){if(T.ph!=='k')return;T.goSum=T.their||'';T.ph='g';ltPub();LT_SIG='';ltDraw(1);ltOnAct(LT_ACT,LT_HUM)})}
function peerMenu(seat){if(!NET||!NET.nameOf||tutOn)return;seat=+seat;var e=A.esc,nm=ltName(seat),c={};try{c=NET.cardOf(seat)||{}}catch(x){}var pa=ltParse(LT_ACT[seat]),fr=false;try{fr=!!(pa&&pa.pid&&window.MZSocial.isFriend(pa.pid))}catch(x){}
 var h='<div id="pmBox"><h2>'+e(nm)+'</h2><p style="font-size:20px">'+(c.k?'代表英雄：<b>'+e(A.name(c.k)||'')+'</b>　幻境 Lv.'+(c.lv||1):'')+(fr?'<br>💛 你們是好友':'')+'</p><div class="row" style="flex-wrap:wrap;gap:10px"><button class="mb" id="pmFr"'+(fr?' disabled style="opacity:.5"':'')+' style="font-size:20px;min-height:52px">👋 加好友</button><button class="mb pri" id="pmTr" style="font-size:20px;min-height:52px">🤝 交易</button><button class="mb" id="pmX" style="font-size:20px;min-height:52px">關閉</button></div></div>';modal(h);
 $('pmX').onclick=function(){A.closeModal();hud()};$('pmTr').onclick=function(){A.closeModal();hud();ltStart(seat)};
 $('pmFr').onclick=function(){if(!pa||!pa.pid){A.toast(nm+' 那邊還沒準備好好友碼，等一下再試',2600);return}var S=window.MZSocial;if(!S||!S.add){A.toast('好友功能還沒準備好',2200);return}$('pmFr').disabled=true;Promise.resolve().then(function(){return S.add(pa.pid)}).then(function(){A.toast('👋 已送出好友申請，等 '+nm+' 同意',2800)},function(er){A.toast((er&&er.message)||'沒有送出成功，請再試一次',2800)})}}
var POT_KC=500;
function potPick(p){var L=A.potList(),e=A.esc;if(!L.length){A.toast('目前沒有英雄加過素質點數，不需要重置',2600);return}
 var h='<h2>🧪 幻境能力重置藥水</h2><p>「這瓶<b>買了會馬上生效</b>喔！選一位英雄，他的四項素質會全部退回來，記得到編組隊伍重新加點。」<br>'+kcI()+p+' '+kcNm()+'</p><div class="teaScr" style="text-align:left">';
 L.forEach(function(x,i){h+='<div class="bagR"><div style="flex:1"><b>'+e(x.n)+'</b><small style="display:block">Lv.'+x.lv+'・已分配 '+x.u+' 點 → 全部退回</small></div><button class="mb teaPotH" data-i="'+i+'">重置這位</button></div>'});
 h+='</div><div class="row"><button class="mb pri" id="teaPotX">先不要</button></div>';modal(h);
 $('teaPotX').onclick=function(){openShop()};
 [].forEach.call($('mbox').querySelectorAll('.teaPotH'),function(b){b.onclick=function(){var x=L[+b.dataset.i],w=W();if(!x||kcHave(w)<p)return;b.disabled=true;
  kcPay(w,p,'茶館買 幻境能力重置藥水',function(){A.potReset(x.k);A.whLog('向茶老伯買',{n:'幻境能力重置藥水（'+x.n+'）'},kcNm()+' -'+p);save();A.sfx('sfx-sell-item',.6);openShop();var st=$('teaShopStatus');if(st)st.textContent='🧪 '+x.n+' 的素質全部退回來了，到編組隊伍重新加點';A.toast('🧪 '+x.n+' 的素質全部退回來了！記得到編組隊伍重新加點',3200)},{t:'p',k:x.k},'幻境能力重置藥水')}})}
/* --- 工作桌：裝備洗鍊、研磨（老師 12-13「洗鍊和研磨 只能在茶館進行。茶館新增一個工作桌」「直接搬主遊戲的系統即可」） ---
   規則、數值照搬主遊戲 game_adv.js 51747～52208（_lxpsGrindCalc／_lxpsRerollPool／_lxpsRerollAffix／_lxpsForgeGo／_lxpsForgeChoose）：
   ・一次選 1 條詞條、用掉 1 個研磨劑或洗鍊劑，不另外收錢。
   ・研磨：80% 成功＝+max(1, 四捨五入(現值×0.5))；20% 大成功＝max(現值+1, 現值×2)；都不超過該詞條的最高值，到最高就不能再磨。沒有失敗。
   ・洗鍊：從可以出現的詞條裡照權重抽 1 種(可以和別條重複)，數值在最低～最高之間隨機；抽完由玩家選「保留原有」或「換成新的」，沒選就關掉＝保留原有。洗鍊劑在抽的時候就用掉。
   ・詞條表 FG_POOL 抄自主遊戲 game_battle.js 82816 的 GEAR_AFFIX_POOL(編號、最低、最高、權重、部位限制都一樣)，只留「在迷宮裡有效果」的 11 種；
     主遊戲另外 47 種(命中、治癒、格擋、抗性、免疫、掉寶、金幣、經驗、反彈、攻擊附加狀態、狀態抵抗、開場增益)在迷宮沒有作用，先不放進來。
   ・茶館定價：研磨劑 1500、洗鍊劑 500 知識幣，每週各限 50 個(茶老伯的櫃台；★ T1218hd 老師 12-28 從 10 提高到 50，可按加減或直接輸入一次買好幾個)；第一次來工作桌各送 1 個(主遊戲鐵匠教學也是各送 1 個)。
   ・連線：只在茶館、只動自己個人倉庫裡的裝備，迷宮裡不能做；每次洗鍊、研磨都寫進倉庫紀錄(道具編號、原本→之後)。 */
var FG_BIG=.2,FG_PRICE={g:1500,r:500},FG_WEEK=50,FG_N={g:'【幻境】裝備研磨劑',r:'【幻境】裝備洗鍊劑'},FG_IC={g:'🧪',r:'🎲'};
var FG_POOL=[{id:'af_hp',k:'hp',min:4,max:12,w:10},{id:'af_atk',k:'atk',min:2,max:8,w:10},{id:'af_sp',k:'sp',min:2,max:8,w:10},{id:'af_spd',k:'spd',min:2,max:6,w:8},{id:'af_dodge',k:'dodge',min:3,max:8,w:6},{id:'af_crit',k:'crit',min:3,max:10,w:6},{id:'af_dr',k:'dr',min:2,max:6,w:6},
 {id:'af_na_dmg',k:'naDmg',min:3,max:10,w:6},{id:'af_sk_dmg',k:'skDmg',min:3,max:10,w:6},{id:'af_burst_dmg',k:'burstDmg',min:3,max:10,w:5},{id:'af_open_shield',k:'openShield',min:12,max:20,w:4,slot:'acc'},
 /* ★ T1218eq 老師 12-23「裝備的屬性開放洗練和研磨」：原本只有上面 11 種能磨，迷宮裝備另外 5 種(生命%、全傷害、回血、生命上限、開場能量)補進來；w:0＝洗鍊不會抽到(只能研磨) */
 {id:'af_hp_pct',k:'hpPct',min:3,max:11,w:6},{id:'af_all_dmg',k:'allDmg',min:3,max:9,w:4},{id:'af_regen',k:'regenPct',min:1,max:3,w:3},{id:'af_hp_max',k:'hpMax',min:15,max:30,w:4},{id:'af_open_en',k:'openEnergy',min:1,max:1,w:0}];
/* 研磨上限：每種詞條的最高值(現有裝備裡出現過的最高值)；稀有 60%、史詩 75%、傳說 90%、神話 100%，但不會低於原本(主遊戲)的上限。window._mzGrindOld=1 回到舊上限 */
var FG_TOP={hp:12,atk:10,sp:10,spd:15,dodge:9,crit:11,dr:10,naDmg:10,skDmg:10,burstDmg:10,openShield:25,hpPct:12,allDmg:10,regenPct:4,hpMax:40,openEnergy:1},FG_RF={rare:.6,epic:.75,legend:.9,mythic:1};
function fgMax(e,g){var d=fgDef(e.k);if(!d)return 0;if(window._mzGrindOld||!g)return d.max;return Math.max(d.max,Math.round((FG_TOP[e.k]||d.max)*(FG_RF[g.r]||.6)))}
var FG_R={rare:0,epic:1,legend:2,mythic:3},FG={m:'g',gid:'',sel:-1,pend:null,busy:0,msg:''};
function fgDef(k){for(var i=0;i<FG_POOL.length;i++)if(FG_POOL[i].k===k)return FG_POOL[i];return null}
function fgBag(w){w.fg=w.fg||{g:0,r:0,gift:0,wk:'',bg:0,br:0};return w.fg}
function fgWk(w){var f=fgBag(w),d=new Date(Date.now()+8*3600e3),mon=Math.floor(d.getTime()/864e5)-(d.getUTCDay()+6)%7,k='w'+mon;if(f.wk!==k){f.wk=k;f.bg=0;f.br=0}return f}
/* 研磨算式(主遊戲 _lxpsGrindCalc) */
function fgGrind(e,g){var d=fgDef(e.k),v=+e.v||0,mx=fgMax(e,g);if(!d)return {ok:false,why:'none'};if(v>=mx)return {ok:false,why:'max',v:v,max:mx};var st=function(x){return Math.min(mx,x+Math.max(1,Math.round(x*.5)))};return {ok:true,v:v,max:mx,s:st(v),b:Math.min(mx,Math.max(v+1,v*2)),st:st}}
/* ★ 12-19 老師「統一說法：現在的精練改名強化。用來提升裝備 +1～+5 用。工作臺新增強化」：
   強化＝用魔物材料(可強化的那些，普通算 1 點、優質算 2 點)把裝備從 +0 升到 +5；每 +1 讓這件裝備所有詞條數值 +20%(12-20 由 +10% 改；+5 共 +100%，在 eqSum 套用，不改原本詞條)。
   需要點數 +1:2／+2:3／+3:4／+4:5／+5:6；成功率 100／90／80／70／60%；失敗只用掉材料、不會掉級。
   鐵匠專屬玩法(老師原話「強化裝備時使用的材料有 30% 機率不消耗」)：隊伍裡有鐵匠，每次強化 30% 不消耗材料。 */
var EN_MAX=5,EN_COST=[2,3,4,5,6],EN_RATE=[1,.9,.8,.7,.6];
function enMats(w){var L=[];try{L=A.matList(w.mats||{}).filter(function(q){return q.refine})}catch(e){}return L.sort(function(a,b){return (a.quality?1:0)-(b.quality?1:0)})}
function enPts(w){return enMats(w).reduce(function(t,q){return t+q.qty*(q.quality?2:1)},0)}
function smithIn(){try{return (A.team||[]).indexOf('smith')>=0}catch(e){return false}}
function enPay(w,need){var got=0,used=[];enMats(w).forEach(function(q){while(got<need&&w.mats[q.k]>0){A.matTake(w.mats,q.k);got+=q.quality?2:1;used.push(q.n)}});return used}
function fgEnGear(g){var w=W(),e=A.esc,lv=g.en|0,h=fgHead(w)+'<div style="text-align:left">'+A.gfCard(g,-1,g.on?A.esc(g.on)+' 穿著':'')+'</div><div id="fgP" style="min-height:92px;margin:4px 0">',dis='',pts=enPts(w),sm=smithIn();
 if(lv>=EN_MAX){h+='<p class="tgQ">這件裝備已經是 <b>+5</b>（最高），所有詞條數值 +100%</p>';dis='已經 +5'}
 else{var c=EN_COST[lv],r=EN_RATE[lv];h+='<p class="tgQ">⚒️ 強化 <b>+'+lv+' → +'+(lv+1)+'</b>：所有詞條數值 +'+(lv*20)+'% → <b>+'+((lv+1)*20)+'%</b></p><p style="margin:2px 0;font-size:14px">需要強化材料 <b>'+c+' 點</b>（普通 1 點、優質 2 點；你有 '+pts+' 點）　成功率 <b>'+Math.round(r*100)+'%</b>（失敗只用掉材料，不會掉級）'+(sm?'<br><b style="color:#9b4700">🔨 鐵匠在隊伍裡：30% 機率不消耗材料！</b>':'')+'</p>';if(pts<c)dis='材料不夠（還差 '+(c-pts)+' 點）'}
 h+='</div><div class="row"><button class="mb pri" id="fgGo" style="min-height:44px"'+(dis?' disabled style="opacity:.5"':'')+'>'+(dis||'⚒️ 強化')+'</button><button class="mb" id="fgBk" style="min-height:44px">🔄 換一件裝備</button><button class="mb" id="teaX" style="min-height:44px">離開工作桌</button></div><p style="font-size:12px;color:#777;margin:4px 0 0">強化材料：在迷宮打倒魔物掉落的材料（魔物圖鑑寫著「可用於裝備強化」的那些）。</p>';
 modal(h);fgBindHead();var go=$('fgGo');if(go&&!dis)go.onclick=function(){fgEnGo(g.gid)};$('fgBk').onclick=function(){if(FG.busy)return;FG.gid='';fgList()};$('teaX').onclick=function(){A.closeModal();hud()}}
function fgEnGo(gid){var w=W(),g=fgFind(w,gid);if(FG.busy||!g)return;var lv=g.en|0;if(lv>=EN_MAX)return;var c=EN_COST[lv];if(enPts(w)<c)return;
 var free=smithIn()&&Math.random()<.3;if(!free)enPay(w,c);var ok=Math.random()<EN_RATE[lv];if(ok)g.en=lv+1;
 A.whLog(ok?'強化（成功）':'強化（失敗）',g,'+'+lv+(ok?' → +'+(lv+1):' 維持')+(free?'；鐵匠：材料沒有消耗':'；用掉材料 '+c+' 點'));save();
 FG.busy=1;A.sfx('sfx-recharge',.5);fgFx(ok?'⚒️ 強化成功！':'強化失敗…',ok?('+'+lv+' → +'+(lv+1)+'，詞條數值 +'+((lv+1)*20)+'%'):'這次沒成功，裝備維持 +'+lv+(free?'（鐵匠幫你省下材料了）':''),ok&&lv+1>=EN_MAX,function(){FG.busy=0;if(free)FG.msg='🔨 鐵匠的手藝：這次材料沒有消耗！';A.sfx(ok?'sfx-level-up':'sfx-quiz-wrong',.6);fgEnGear(g)})}
function fgCan(g,m){if(m==='e')return (g.en|0)<EN_MAX;return (g.fx||[]).some(function(e){return m==='r'||fgGrind(e,g).ok})}
/* 洗鍊可以抽到的詞條(主遊戲 _lxpsRerollPool：部位限制一樣、可以和別條重複) */
function fgPool(g){return FG_POOL.filter(function(d){return !d.slot||d.slot===g.slot})}
function fgRoll(g){var p=fgPool(g),t=0,i,r;for(i=0;i<p.length;i++)t+=p[i].w;r=Math.random()*t;for(i=0;i<p.length;i++){r-=p[i].w;if(r<0)break}var d=p[Math.min(i,p.length-1)];return {k:d.k,v:d.min+Math.floor(Math.random()*(d.max-d.min+1))}}
function fgFind(w,gid){for(var i=0;i<w.g.length;i++)if(w.g[i].gid===gid)return w.g[i];return null}
function fgKeep(){var w=W(),p=FG.pend;if(!p)return;FG.pend=null;var g=fgFind(w,p.gid);if(g)A.whLog('洗鍊（保留原有）',g,A.effTxt(p.old)+'；沒換成 '+A.effTxt(p.nw));save()}
function fgTag(e){var d=fgDef(e.k),v=+e.v||0,g=null;try{g=fgFind(W(),FG.gid)}catch(x){}var mx=fgMax(e,g);return !d?'沒有最高值，不能研磨':v>=mx?'已經最高':v+' / 最高 '+mx}
// 木柵魔物野帳。評級來自魔物基礎資料，不參與戰鬥結算。
const fieldNotes={
 goblin:['天沒亮就摸進竹林，背袋裡的筍殼常常一路掉到藏身處。','看準蓄力的空檔往側面閃。','留心腳下的土坑。'],
 bamboo:['雨後的嫩筍最愛躲在落葉堆裡。別急著伸手，筍尖正對著你呢！','硬起筍殼保護自己。','小心從地面竄出的筍尖。'],
 slime:['貓空茶農一轉身，茶甕就少了半甕。循著茶香找找看，牠還在打嗝。','舔一口，恢復生命。','地上的黏液會讓腳步變慢。'],
 fairy:['花叢裡的笑聲忽遠忽近。杏花妖一聲呼喚，牠就會趕來助陣。','從遠處擲出花瓣。','花粉會干擾視線。'],
 shroom:['老榕樹下光線微弱，菇傘卻鮮豔得發亮。那是牠在警告你別靠近。','孢子雲會使人中毒，趕緊離開。'],
 mole:['地面鼓起一串小土包時，這位地下旅客就快到腳邊了。','潛入地下，再從腳邊突襲。'],
 bat:['榕樹洞裡傳來細碎的振翅聲。牠掠過頭頂時，試試遠程攻擊。','咬傷獵物，吸取生命。'],
 vine:['牠從不追人，卻記得每一條通往老樹的小路。','藤刺向外伸展，離開預警區。'],
 hornet:['聽到一陣急促的嗡嗡聲，記得抬頭。牠已在樹冠間瞄準了。','帶著毒針從空中衝下。'],
 crab:['溪石旁的小武士總是舉著雙鉗。繞到背後，就能避開正面的硬殼。','雙鉗近身夾擊，別在面前久留。'],
 stag:['牠把大顎磨得鋥亮，只等有人踏上林間小徑，接受牠的挑戰。','直線衝鋒，夾住獵物再甩開。'],
 mimic:['這只寶箱竟然有腳印！追上牠以前，先想好怎麼回答求饒時的考題。','每失去三成生命就求饒，最多三次。答錯會逃走。'],
 sapling:['根鬚冒出的嫩芽正在倒數。趁它還沒長滿尖刺，快把它拔掉！','十秒後長成棘藤妖。'],
 cat:['貓空的夜霧中，九條尾巴一閃而過。別被牠慵懶的呵欠騙了。','撲向紅圈連抓，往側邊閃。','睡著後會回血，連打四下叫醒牠。'],
 tree:['這棵巨木把根鬚伸遍了整片榕林。腳下的震動比眼前的枝葉更值得留意。','根鬚從地下冒出，避開紅圈。','趁樹苗尚未長大先清掉。'],
 xing:['收集五片杏花瓣，獻給杏花林的祭壇。風一停，她就會從落花間現身。','讓隊友倒戈，可用淨化解除。','花瓣接連落下，持續移動躲避。']
}
function dexChoice(){
 modal('<h2>英雄照片牆</h2><div class="row"><button id="heroBook" class="mb pri">英雄圖鑑</button><button class="mb" id="wildBook">魔物圖鑑</button></div><button class="mb" id="teaX">回茶館</button>')
 closeBtn('heroBook',()=>A.dex());closeBtn('wildBook',fieldBook);closeBtn('teaX')
}
function fieldBook(){
 const {MD,TREES,MEL}=A.fieldData
 const all=Object.keys(MD).filter(k=>fieldNotes[k]||MD[k].tw||MD[k].art)
 const tribes={
  獸族:'cat mole bat harpy tw05 tw17 tw18 tw19 tw20 tw22',
  草木:'bamboo shroom vine sapling tree tw04 tw24',
  蟲甲:'hornet crab stag',
  妖精:'fairy xing teaSpirit tw06 tw08 tw16 tw21 tw25 tw26',
  魔物:'goblin slime mimic tw01 tw02 tw03 tw07 tw09 tw10 tw11 tw12 tw13 tw14 tw15 tw23'
 }
 const race=k=>MD[k].race||Object.keys(tribes).find(n=>tribes[n].split(' ').includes(k))||'魔物'
 const rank=k=>MD[k].boss?'BOSS':Object.values(TREES).some(t=>t.el===k)?'菁英':'小怪'
 // 樹種池裡的小怪也會以菁英身分出現。寶箱怪與召喚物不在這個池中。
 const canElite=k=>Object.values(TREES).some(t=>t.mob?.includes(k))
 const matches=(k,t)=>!t||rank(k)===t||t==='小怪'&&canElite(k)||t==='菁英'&&canElite(k)
 let tribe='',tier='',ids=all
 function bookmarks(){
  const ranks=['','小怪','菁英','BOSS']
  return '<nav aria-label="圖鑑書籤"><label>種族<select aria-label="種族" id="wildRace">'+['',...new Set(all.map(race))].map(n=>'<option value="'+n+'" '+(n===tribe?'selected':'')+'>'+(n||'全部')+'</option>').join('')+'</select></label>'+
   ranks.map(n=>'<button data-rank="'+n+'" aria-pressed="'+(tier===n)+'" '+(all.some(k=>(!tribe||race(k)===tribe)&&matches(k,n))?'':'disabled')+'>'+(n||'全階級')+'</button>').join('')+'</nav>'
 }
 function filter(r,t){
  tribe=r;tier=t
  ids=all.filter(k=>(!r||race(k)===r)&&matches(k,t))
  if(!ids.length)return filter(r,'')
  turn(0,true)
 }
 const root=document.createElement('dialog');root.id='fieldBook'
 const css=`#fieldBook{margin:auto;border:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#192b27;color:#4b3422;overflow:hidden;font-family:"Kaiti TC","DFKai-SB","Microsoft JhengHei",sans-serif}
 #fieldBook::backdrop{background:#192b27}#fieldBook *{box-sizing:border-box}
 #fieldBook article{position:absolute;width:1200px;height:720px;top:50%;left:50%;transform:translate(-50%,-50%) scale(var(--zoom));background:#fbeac5 url(../muzha-test/img/monster-note.webp) center/100% 100%;display:grid;grid-template-columns:1fr 1fr;line-height:1.42}
 #fieldBook section{padding:48px 52px 32px;display:flex;flex-direction:column;gap:14px;min-width:0}
 #fieldBook button,#fieldBook select{font-weight:700;font-family:inherit;font-size:21px;color:inherit;cursor:pointer;background:#fff8e2bb;border:1px solid #ab8456;border-radius:12px;padding:7px 13px;min-height:46px}
 #fieldBook header,#fieldBook footer{display:flex;align-items:center;justify-content:space-between;gap:10px}
 #fieldBook header{justify-content:flex-end;font:bold 22px Georgia,serif;color:#845938;letter-spacing:2px}
 #fieldBook h2{font-size:42px;color:#215845;margin:6px 0 0;text-align:center;line-height:1.15}
 #fieldBook h3{margin:0;font-size:24px;color:#245748;border-bottom:2px dashed #8d6a4355;padding-bottom:4px}
 #fieldBook p{margin:0;font-size:22px}#fieldBook small{font-size:17px;color:#74533b}
 #fieldBook .specimen{display:flex;align-items:center;height:267px;justify-content:space-around}
 #fieldBook .wild{height:202px;width:202px;filter:drop-shadow(1px 6px 3px #66351044);image-rendering:pixelated}
 #fieldBook footer{margin-top:auto;padding-left:35px}
 #fieldBook .label{text-align:center;font-size:20px;color:#844429;font-weight:bold}
 #fieldBook .caption{font-size:22px;align-self:center;width:90%;padding:12px 14px;background:#fff6da88;transform:rotate(-1deg);border-left:3px solid #b5804b}
 #fieldBook .loot{max-width:420px;background:#fff4d9a6;padding:5px}
 #fieldBook strong{color:#9c4524}#fieldBook button:hover{background:#ffefb1}
 #fieldBook select{max-width:290px}
 #fieldBook .stamp{background:#21634e;color:#fff8e1;font-weight:bold}
 #fieldBook .stamp:hover{background:#366d57}
 #fieldBook article{left:calc(50% + 46px * var(--zoom));grid-template-rows:100%}
 #fieldBook nav{position:absolute;left:-88px;top:141px;display:grid;gap:11px;width:108px}
 #fieldBook nav :is(button,label){display:block;color:#fff6d9;line-height:1.25;font-family:inherit;font-size:23px;font-weight:bold;background:#286554;border:2px solid #d9b771;border-right:0;border-radius:14px 0 0 14px;padding:16px 6px;box-shadow:0 4px 0 #0004;text-align:center}
 #fieldBook nav label{background:#713f32;padding:12px 6px}
 #fieldBook nav select{width:100%;font-weight:bold;padding:2px;margin-top:7px;color:#4a2d18;background:#fff2c8}
 #fieldBook nav button:is(:hover,[aria-pressed=true]){background:#ffdb85;color:#532911;transform:translateX(-5px)}
 #fieldBook nav button:disabled{opacity:.5;cursor:default}
 #fieldBook section:last-child{gap:10px;min-height:0;overflow:auto}
 #fieldBook .material{display:flex;align-items:center;gap:12px;color:#194f42;font-weight:bold;background:#f8efd4b0;border:1px solid #bb984f;border-radius:12px;padding:7px 12px;font-size:21px}
 #fieldBook .material img{width:58px;height:58px;object-fit:contain}
 #fieldBook .material span{display:block;color:#76511f;font-size:19px}
 #fieldBook .loot{max-width:none}
 #fieldBook h2{font-size:36px}
 #fieldBook .specimen{height:247px}
 @media(max-height:530px){#fieldBook section{gap:9px;padding:40px 42px 32px}#fieldBook p,#fieldBook .caption,#fieldBook .label,#fieldBook button,#fieldBook select{font-size:25px}#fieldBook .material span{font-size:22px}#fieldBook nav select{font-size:22px}#fieldBook button,#fieldBook select{min-height:56px}}`
 document.body.appendChild(root)
 let index=0
 function fitBook(){root.style.setProperty('--zoom',Math.min(innerWidth/1304,innerHeight/720))}
 function turn(i,filtering=false){
  if(root.open&&(filtering||ids.length>1))A.fieldSound(false)
  index=(i+ids.length)%ids.length
  const k=ids[index],d=MD[k],note=fieldNotes[k]||[d.hint||'留意地上的預警，趁牠出招後反擊。']
  const where=d.realm?TREES[d.realm].zone+(d.boss?' · 隨機首領':''):({xing:'杏花林 · 祭壇',mimic:'秘林各區 · 開啟寶箱時可能遇見',sapling:'古榕樹 · 絞殺巨木靈的戰場'})[k]||(d.boss?'秘林各區 · 隨機最終 BOSS':Object.values(TREES).filter(t=>t.mob?.includes(k)||t.el===k).map(t=>t.n).join('、')+(k==='fairy'?'、杏花林':''))
  const mat=A.fieldMaterial(k),fine=A.fieldMaterial(k,true)
  const material=mat&&fine?'<div class="material"><img src="'+mat.img+'" alt=""><div>'+mat.n.slice(3)+'（普通／優質）<span>售價 '+mat.price+' ／ '+fine.price+' 幻境幣'+(mat.refine||fine.refine?'　·　可用於裝備強化':'')+'</span></div></div>':''
  const foodDrops=(mat?.food||[]).filter(id=>FOOD[id]).map(id=>FOOD[id][1]).join('、')
  const loot=k==='xing'?'幻境知識幣、首領經驗，機率獲得裝備或至寶。':d.boss?'單人通關可開三個寶箱，另有機會獲得裝備、至寶。':k==='mimic'?'幻境幣、種子、幻境知識幣與隨機獎勵。答對求饒題可追加獎勵。':k==='sapling'?'召喚物，優先阻止它長大。':'幻境幣，機率獲得種子、補給品。菁英另掉銀箱。'
  const grade=['hp','atk','sp','spd'].map(f=>Math.min(5,1+Math.floor(5*all.filter(id=>MD[id][f]<d[f]).length/all.length)))
  const poly=v=>[0,1,2,3].map(j=>[135+[0,1,0,-1][j]*15*v[j],123+[-1,0,1,0][j]*15*v[j]].join(',')).join(' ')
  const graph='<svg width="270" height="259" viewBox="0 0 270 259" role="img" aria-label="四維評級">'+[1,2,3,4,5].map(n=>'<polygon points="'+poly([n,n,n,n])+'" stroke="#a78857" stroke-width="1.3" fill="none"/>').join('')+'<path d="M60 123H210M135 48V198" stroke="#936946" stroke-dasharray="4 4"/><polygon points="'+poly(grade)+'" fill="#39947755" stroke="#215845" stroke-width="3"/>'+['體質','力量','智慧','敏捷'].map((n,j)=>'<text x="'+[135,235,135,35][j]+'" y="'+[36,129,222,129][j]+'" text-anchor="middle" font-size="18" fill="#49331e">'+n+' <tspan fill="#a34421" font-weight="bold">'+' DCBAS'[grade[j]]+'</tspan></text>').join('')+'</svg>'
  const {MSPF_D,MSPF,monsterPixels,mspOf,mspUrl}=A.fieldData
  root.innerHTML='<style>'+css+'</style><article>'+bookmarks()+'<section><header>幻境觀察筆記　Nº '+String(all.indexOf(k)+1).padStart(2,'0')+'</header><h2>'+d.n+'</h2><div class="label">'+race(k)+'　·　'+(tier|| (canElite(k)?'小怪／菁英':rank(k)))+'　·　'+({m:'近戰',c:'中程',r:'遠程'})[d.cls]+('　'+(MEL[k]||d.label||''))+'</div><div class="specimen"><canvas class="wild" width="96" height="96" aria-label="'+d.n+'"></canvas>'+graph+'</div><div class="caption">'+note[0]+'</div><footer><button id="wildPrev" aria-label="上一頁">◀</button><select id="wildIndex" aria-label="選擇魔物">'+ids.map((id,j)=>'<option value="'+j+'" '+(index===j?'selected':'')+'>'+MD[id].n+'</option>').join('')+'</select><button id="wildNext" aria-label="下一頁">▶</button></footer></section><section><header><button id="swapDex">英雄圖鑑</button><button id="wildClose" class="stamp">收起筆記 ×</button></header><h3>招式與應對</h3>'+ (d.sk.length?d.sk:[{n:'生長'}]).map((s,j)=>'<p><strong>'+s.n+'</strong>　'+(note[j+1]||s.desc||'留意預警範圍。')+'</p>').join('')+'<h3>出沒區域</h3><p>'+where+'</p><h3>掉落與獎勵</h3><p class="loot">'+loot+(foodDrops?' 可取得食材：'+foodDrops+'。':'')+'</p>'+material+'</section></article>'
  const canvas=root.querySelector('.wild'),g=canvas.getContext('2d')
  const motion={...MSPF_D,...MSPF[k]},frames=[...motion.walk,...motion.walk,...motion.atk]
  const BM=window.__mzBmInfo&&window.__mzBmInfo(k)   /* ★ 12-19 老師「魔物圖鑑的 BOSS 圖片也要換成新畫的戰鬥用高解析度像素圖，不用原本的立繪去背圖」：有戰鬥動作表的王，播待機那一列 6 格 */
  const sheet=(!d.art||!!(A.fieldData.mob192&&A.fieldData.mob192(k)))&&!BM,im=(sheet&&mspOf(k))||new Image()   /* ★ 12-20 mob192：沙漠 6 隻也播 192 格動作表(不再用立繪) */
  function play(){
   let tick=0
   function draw(){
    if(!canvas.isConnected||!root.open)return
    if(BM){const C=BM.cell,Z=Math.min(C,Math.round((BM.body||C*.6)*1.45));if(canvas.width!==Z){canvas.width=canvas.height=Z;canvas.style.imageRendering='pixelated';g.imageSmoothingEnabled=false}
     /* 只裁王身體附近(身高×1.45 的方框，腳底對齊原點)，圖才會放大到填滿圖鑑框 */
     const f=tick%6,sx=Math.max(0,Math.min(C-Z,BM.ox-Z/2)),sy=Math.max(0,Math.min(C-Z,BM.oy+4-Z));g.clearRect(0,0,Z,Z);g.drawImage(im,f*C+sx,sy,Z,Z,0,0,Z,Z);tick++;setTimeout(draw,140);return}
    const f=sheet?frames[tick%frames.length]:-1
    /* ★ 12-19 老師「魔物圖鑑的怪物圖片都要換成高解析度版」：畫布改用原圖解析度(動作表每格原尺寸，最多 192；單張圖最多 384)，不再先縮成 96 格再放大 */
    const S=sheet?Math.max(96,Math.min(192,Math.round(im.naturalWidth/4))):Math.max(96,Math.min(384,Math.max(im.naturalWidth,im.naturalHeight)||96)),k=S/96
    if(canvas.width!==S){canvas.width=canvas.height=S;canvas.style.imageRendering=sheet?'pixelated':'auto';g.imageSmoothingEnabled=!sheet}
    const ratio=sheet||d.portrait?1:im.naturalWidth/im.naturalHeight
    const w=92*k*Math.min(1,ratio),h=92*k/Math.max(1,ratio)
    const y=(S-h)/2+(sheet?0:Math.round(2*k*Math.sin(tick*.625)))
    g.clearRect(0,0,S,S)
    g.save()
    if(d.portrait){g.beginPath();g.arc(S/2,y+46*k,46*k,0,7);g.clip()}
    g.drawImage(sheet?monsterPixels(im,f,S):im,(S-w)/2,y,w,h)   /* ★ 12-20 九尾空貓怪改讀修正版 _spx(每格四周多留空間)：整格畫進框裡，尾巴身體不會被切掉 */
    g.restore()
    tick++
    setTimeout(draw,125)
   }
   requestAnimationFrame(draw)
  }
  if(im.naturalWidth)play()
  else {im.onload=play;im.src=BM?BM.src:(sheet&&mspUrl?mspUrl(k):d.art||'img/m_'+k+'_sp.webp')}   /* ★ 12-20 Codex mob192：森林/沙漠小怪動作表改讀試玩版 192 格新圖 */
  $('wildRace').onchange=e=>filter(e.target.value,tier)
  root.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>filter(tribe,b.dataset.rank))
  $('wildIndex').onchange=e=>turn(+e.target.value)
  $('wildPrev').onclick=()=>turn(index-1);$('wildNext').onclick=()=>turn(index+1)
  $('wildClose').onclick=()=>root.close();$('swapDex').onclick=()=>{root.close();A.dex()}
 }
 root.onkeydown=e=>{e.stopPropagation();if(e.target.tagName!=='SELECT'){if(e.key==='ArrowLeft')turn(index-1);if(e.key==='ArrowRight')turn(index+1)}}
 root.onclose=()=>{A.fieldSound(true);removeEventListener('resize',fitBook);root.remove()}
 addEventListener('resize',fitBook);fitBook();turn(0);root.showModal()
}
function forgeGems(){
 const G=window.__mzGearApi,gear=window.__mzGear
 if(!G||!gear||A.resting||A.sv()||NET)return A.toast('請在單人探索結束後回茶館整備')
 const items=[...W().g,...W().t].filter(q=>G.gemCap(q)&&q.on)
 const keys=[...new Set([A.leader,...A.team,...G.HKEYS.filter(k=>G.canUse(k)&&items.some(q=>q.on===G.name(k)))])].filter(k=>G.HD[k])
 modal('<h2>💎 工作台 · 技能寶石</h2><p>選擇英雄，再點防具或至寶的空槽。其他英雄可先在個人倉庫穿戴裝備。</p>'+((W().t||[]).length?'':'<p style="background:#fff3d6;border:2px solid #f0c24a;border-radius:10px;padding:6px 10px;margin:6px 0">🔒 <b>英雄技能寶石要鑲在至寶上才能用。</b>第一次打倒任何一隻 BOSS 必得一件至寶（台灣首領給牠的專屬至寶），拿到後就解鎖了！</p>')+'<div class="teaScr">'+keys.map(k=>'<button class="mb" data-jewel="'+k+'">'+A.esc(G.HD[k].n)+' · '+items.filter(q=>q.on===G.name(k)).reduce((n,q)=>n+G.gemCap(q),0)+' 槽</button>').join('')+'</div><div class="row"><button class="mb" id="fgLearn">小天使教學</button><button class="mb" id="fgBack">回工作台</button></div>')
 $('fgBack').onclick=fgList
 $('fgLearn').onclick=()=>{A.closeModal();gemLesson(0)}
 $('mbox').querySelectorAll('[data-jewel]').forEach(b=>b.onclick=()=>{A.closeModal();gear.open(b.dataset.jewel,forgeGems,true)})
}
function gemLesson(i){
 const lines=['拿到寶石了呀！看見個人倉庫右下方、欄杆旁的<b>工作台</b>了嗎？選「鑲嵌寶石」，再選英雄和空槽。','<b>綠色素質晶石</b>能裝在六個裝備部位和至寶。史詩有 1 槽、傳說 2 槽、神話 3 槽，稀有沒有槽喔！','<b>紅色攻晶</b>可裝主手、副手或至寶。<b>藍色守晶</b>可裝頭部、身軀、腿部或飾品。同元素同類型每顆加 10%，三顆就是 30%！','把主動技能練滿就能拿到<b>紫色英雄寶石</b>。裝在至寶後用 T、Y 施放。每招只有一顆，爆發技要留給原英雄喔！']
 if(i===lines.length){angEnd();openForge();forgeGems();return}
 const m=$('teaMask'),f=$('teaAngF'),tk=$('teaTalk')
 tutOn=true;tutI=-1;tgt=null;pend=null;keys={};stand();m.style.display='block';m.classList.add('ang')
 $('teaHole').style.width=$('teaHole').style.height='0px';$('teaHand').style.display='none'
 f.style.left='28%';f.style.top='45%';tk.style.top='6%';tk.style.bottom=''
 $('teaAngI').querySelector('img').src='../muzha-test/img/'+['angel_wow_m','npc_angel_bust','angel_worry_m','angel_joy_m'][i]+'.webp'
 $('teaTx').innerHTML='<b>小天使 · 寶石課 '+(i+1)+'/4</b><br>'+lines[i]
 $('teaSk').onclick=angEnd
 $('teaNx').textContent=i===3?'試試鑲嵌':'下一步'
 $('teaNx').onclick=()=>gemLesson(i+1)
 if(!i){const g=window.__mzGearApi;g.gemBook().introSeen=1;g.whStore()}
}
function gemWelcome(){
 if(!open||NET||A.resting||A.sv()||!window.__mzGearApi)return
 const G=window.__mzGearApi,b=G.gemBook()
 if(b.introSeen||(!b.introReady&&!G.gemLibrary().some(g=>g.k)&&!Object.keys(b.bound).length))return
 if(tutOn||modalOn()||window.__mzGear?.isOpen())return setTimeout(gemWelcome,800)
 gemLesson(0)
}
function openForge(){var w=W(),f=fgBag(w);if(!f.gift){f.gift=1;f.g+=1;f.r+=1;save();FG.msg='🎁 第一次來工作桌：送你 研磨劑 ×1、洗鍊劑 ×1！'}
 FG.gid='';FG.sel=-1;FG.pend=null;FG.busy=0;FU.pick=[];FU.keep=[];FU.st=0;FU.out=null;fgList()}
function fgHead(w){var f=fgBag(w),h='<h2>🛠️ 工作台 · 裝備整備</h2>'+(FG.msg?'<p id="fgMsg" style="color:#2e7d32;font-weight:700;margin:2px 0">'+FG.msg+'</p>':'');FG.msg='';
 return h+'<div class="row fgTabs" style="margin:4px 0"><button class="mb" id="fgGems">💎 鑲嵌寶石</button><button class="mb'+(FG.m==='g'?' pri':'')+' fgM" data-m="g">🧪 研磨（有 '+f.g+' 個）</button><button class="mb'+(FG.m==='r'?' pri':'')+' fgM" data-m="r">🎲 洗鍊（有 '+f.r+' 個）</button><button class="mb'+(FG.m==='e'?' pri':'')+' fgM" data-m="e">⚒️ 強化（材料 '+enPts(w)+' 點）</button><button class="mb'+(FG.m==='c'?' pri':'')+' fgM" data-m="c">🔁 轉換</button><button class="mb'+(FG.m==='f'?' pri':'')+' fgM" data-m="f">🔥 融合</button><button class="mb'+(FG.m==='x'?' pri':'')+' fgM" data-m="x">📚 經驗書（'+(f.x|0)+'＋'+(f.b|0)+' 本）</button></div>'}
function fgBindHead(){$('mbox').classList.add('fgBox');try{var on=$('mbox').querySelector('.fgTabs .pri'),tb=on&&on.parentNode;if(tb&&tb.scrollWidth>tb.clientWidth)tb.scrollLeft=on.offsetLeft-tb.offsetLeft-60}catch(e){}$('fgGems').onclick=()=>{if(FG.busy)return;if(FG.pend)fgKeep();forgeGems()};[].forEach.call($('mbox').querySelectorAll('.fgM'),function(b){b.onclick=function(){if(FG.busy)return;if(FG.pend)fgKeep();FG.m=b.dataset.m;FG.sel=-1;if(FG.m==='c')return fgConv();if(FG.m==='x')return fgXb();if(FG.m==='f'){FU.pick=[];FU.keep=[];FU.st=0;return fgFuse()}FG.gid?fgGear():fgList()}})}
/* ★ T1218er 老師 12-23「工作台新增【轉換】分頁，可以把【幻境】洗鍊劑和【幻境】研磨劑轉換成主遊戲用的。(1 天只能轉換 1 次，每次不限轉換數量，可以兩個同時轉換，
   最多到幻境或是主遊戲的持有上限，不可超過)轉換時確認幻境和主遊戲的持有數量增減要正確且避免換裝置或共用平板造成複製」：記帳與防複製在 game.html __mzFgConv＋主遊戲 muzha_bridge.js _fgGive */
function fgConv(res){var C=window.__mzFgConv,w=W(),h=fgHead(w),e=A.esc,st=C?C.state():'maze',XB=A.xb||{N:'【幻境】豪華經驗書'};
 var done=function(){modal(h+'<div class="row"><button class="mb pri" id="teaX">離開工作桌</button></div>');fgBindHead();closeBtn('teaX')};
 h+='<p style="margin:2px 0 8px;font-size:15px"><b>轉換</b>：把【幻境】裝備研磨劑、【幻境】裝備洗鍊劑、'+XB.N+'換成主遊戲用的（1 個換 1 個）。<b>一天只能轉換 1 次</b>，三種可以一起換，數量不限，但不能超過主遊戲背包的上限。</p>';
 if(st!=='real'){h+='<p class="tgQ">'+(st==='wait'?'主遊戲帳號還在準備中，等一下再開一次。':'要從主遊戲登入、再進幻境迷宮，才能把東西轉換到主遊戲。')+'</p>';return done()}
 if(C.pending()){h+='<p class="tgQ">⏳ 上一次的轉換還在跟主遊戲確認…</p>';done();C.resume().then(function(r){if(!$('fgCv0')&&!$('teaX'))return;if(r&&r.ok)fgConv(r);else A.toast('⏳ 主遊戲還沒回應，東西先幫你保留著，等一下再開這一頁就會繼續確認',3600)});return}
 var i=C.info();if(!i){h+='<p class="tgQ">主遊戲帳號還在準備中，等一下再開一次。</p>';return done()}
 w=W();var f=fgBag(w),KS=[['g','🧪',FG_N.g,'主遊戲的裝備研磨劑'],['r','🎲',FG_N.r,'主遊戲的裝備洗鍊劑'],['x','📚',XB.N,'主遊戲的豪華典藏版經驗之書']].filter(function(k){return i[k[0]+'Max']!=null}),cap={},any=0,have=0;
 KS.forEach(function(k){cap[k[0]]=C.room(i,k[0]);any+=cap[k[0]];have+=f[k[0]]|0});
 if(res&&res.ok){var got=(res.g|0)+(res.r|0)+(res.x|0);h+='<p style="background:#eaffea;border:2px solid #5cb85c;border-radius:10px;padding:8px 12px;font-size:16px;font-weight:700">'+(got>0?'✅ 轉換完成：研磨劑 '+(res.g|0)+' 個、洗鍊劑 '+(res.r|0)+' 個、經驗書 '+(res.x|0)+' 本已經放進主遊戲背包。':res.reason==='day'?'今天已經轉換過了（可能在別台裝置），東西都還給你了，明天再來。':'這次沒有換成，東西都還給你了，請再試一次。')+'</p>'}
 h+='<div id="fgCv0" style="text-align:left">'+KS.map(function(k){var c=cap[k[0]],off=i.done||!c;return '<div class="bagR" style="font-size:17px"><span class="bi" style="font-size:26px">'+k[1]+'</span><div style="flex:1"><b>'+k[2]+'</b><small style="display:block;font-size:14px">→ '+k[3]+'　幻境有 <b>'+(f[k[0]]|0)+'</b>　主遊戲有 <b>'+i[k[0]]+'</b> / '+i[k[0]+'Max']+'</small></div><input type="number" id="fgCv'+k[0]+'" min="0" max="'+c+'" value="0" style="width:96px;font-size:20px;min-height:44px"'+(off?' disabled':'')+'><button class="mb fgCvA" data-k="'+k[0]+'" data-n="'+c+'" style="min-height:44px'+(off?';opacity:.5':'')+'"'+(off?' disabled':'')+'>全部（'+c+'）</button></div>'}).join('')+'</div>';
 h+=i.done?'<p class="tgQ">今天已經轉換過了，明天再來。</p>':(!any?'<p class="tgQ">'+(have>0?'主遊戲背包已經滿了，放不下。':'你沒有可以轉換的【幻境】研磨劑、洗鍊劑或經驗書。')+'</p>':'');
 var off=i.done||!any;h+='<div class="row"><button class="mb pri" id="fgCvGo" style="min-height:48px;font-size:18px'+(off?';opacity:.5':'')+'"'+(off?' disabled':'')+'>🔁 轉換到主遊戲（今天只能 1 次）</button><button class="mb" id="teaX" style="min-height:48px">離開工作桌</button></div>';
 modal(h);fgBindHead();closeBtn('teaX');
 [].forEach.call($('mbox').querySelectorAll('.fgCvA'),function(b){b.onclick=function(){$('fgCv'+b.dataset.k).value=b.dataset.n}});
 var go=$('fgCvGo');if(go&&!go.disabled)go.onclick=function(){var v={g:0,r:0,x:0},sum=0;KS.forEach(function(k){var el=$('fgCv'+k[0]);v[k[0]]=Math.max(0,Math.min(cap[k[0]],Math.floor(+(el&&el.value)||0)));sum+=v[k[0]]});if(sum<1){A.toast('先填要轉換幾個',1800);return}
  if(!go._ask){go._ask=1;go.textContent='確定把 研磨劑 '+v.g+'、洗鍊劑 '+v.r+'、經驗書 '+v.x+' 轉到主遊戲？再按一次';return}
  go.disabled=true;go.textContent='轉換中，請不要關掉…';FG.busy=1;C.go(v.g,v.r,v.x).then(function(x){FG.busy=0;hud();if(x&&x.ok){try{A.sfx('sfx-level-up',.6)}catch(er){}fgConv(x)}else{var why=x&&x.reason;A.toast(why==='day'?'今天已經轉換過了，明天再來':x&&x.pending?'⏳ 主遊戲還沒回應：東西先幫你保留著，等一下再開這一頁會繼續確認，不會不見也不會重複':'沒有換成（'+(why||'未知')+'），東西沒有變動',4200);fgConv()}})}}
/* ★ T1218eu 老師 12-24「【幻境】豪華經驗書，每本可在幻境中獲得大量經驗值」：工作台「📚 經驗書」分頁，選一位英雄、填本數，直接加幻境經驗(每本 XP 在 game.html XB_XP) */
function fgXb(msg){var w=W(),h=fgHead(w),XB=A.xb,e=A.esc;if(!XB){modal(h+'<div class="row"><button class="mb pri" id="teaX">離開工作桌</button></div>');fgBindHead();closeBtn('teaX');return}
 var f=fgBag(w),L=XB.list().sort(function(a,b){return b.L-a.L||(a.n<b.n?-1:1)}),have=f.x|0,SB=A.sb,hb=f.b|0,SK={};if(SB)SB.list().forEach(function(o){SK[o.k]=o.sk});
 h+='<p style="margin:2px 0 8px;font-size:15px"><b>經驗書</b>：'+XB.N+' 每本給一位英雄 <b>幻境經驗 +'+XB.XP+'</b>。你有 <b style="font-size:18px">'+have+'</b> 本（探險開寶箱、完成委託會拿到；也可以在「🔁 轉換」換成主遊戲的書）。'+(SB?'<br><b>技能經驗書</b>：'+SB.N+' 每本給一位英雄的一招 <b>技能經驗 +'+SB.XP+'</b>。你有 <b style="font-size:18px">'+hb+'</b> 本（只能在幻境用）。':'')+'</p>';
 if(msg)h+='<p style="background:#eaffea;border:2px solid #5cb85c;border-radius:10px;padding:8px 12px;font-size:16px;font-weight:700">'+msg+'</p>';
 h+='<div class="fgXL" style="max-height:46vh;overflow:auto;text-align:left">'+L.map(function(o){var full=!o.max,n1=Math.min(have,o.max),up=Math.min(have,Math.max(1,Math.ceil(o.next/XB.XP)));
  return '<div class="bagR" style="font-size:16px;gap:8px"><div style="flex:1;min-width:0"><span style="font-weight:800">'+e(o.n)+'　幻境 Lv.'+o.L+'</span>'+(full?'（已滿級）':'<small>　再 '+o.next+' 經驗升級</small>')+'</div>'+(full||!have?'':'<button class="mb fgXU" data-k="'+o.k+'" data-n="1" style="min-height:44px">用 1 本</button><button class="mb fgXU" data-k="'+o.k+'" data-n="'+up+'" style="min-height:44px">升 1 級（'+up+' 本）</button><button class="mb fgXU" data-k="'+o.k+'" data-n="'+n1+'" style="min-height:44px">全部（'+n1+' 本）</button>')+'</div>'+(SK[o.k]||[]).map(function(q){var fl=!q.max,u=Math.min(hb,Math.max(1,Math.ceil(q.next/SB.XP)));return '<div class="bagR" style="font-size:15px;gap:8px;padding-left:26px;background:rgba(120,200,160,.10)"><div style="flex:1;min-width:0">📗 '+(q.n==='s1'?'技能一':'技能二')+'「'+e(q.nm)+'」<span style="font-weight:800">Lv.'+q.L+'</span>'+(fl?'（已滿級）':'<small>　再 '+q.next+' 技能經驗升級</small>')+'</div>'+(fl||!hb?'':'<button class="mb fgSU" data-k="'+o.k+'" data-s="'+q.n+'" data-n="1" style="min-height:40px">用 1 本</button><button class="mb fgSU" data-k="'+o.k+'" data-s="'+q.n+'" data-n="'+u+'" style="min-height:40px">升 1 級（'+u+' 本）</button>')+'</div>'}).join('')}).join('')+'</div>';
 if(!have&&!hb)h+='<p class="tgQ">你現在沒有經驗書。</p>';
 h+='<div class="row"><button class="mb pri" id="teaX" style="min-height:48px">離開工作桌</button></div>';modal(h);fgBindHead();closeBtn('teaX');
 [].forEach.call($('mbox').querySelectorAll('.fgSU'),function(b){b.onclick=function(){var n=+b.dataset.n|0,k=b.dataset.k;if(n>1&&!b._ask){b._ask=1;b.textContent='確定用 '+n+' 本？';return}var sc=($('mbox').querySelector('.fgXL')||{}).scrollTop|0,r=SB.use(k,b.dataset.s,n);if(r&&r.ok){try{A.sfx(r.L1>r.L0?'sfx-level-up':'sfx-powerup',.6)}catch(er){}var nm=(L.filter(function(o){return o.k===k})[0]||{}).n||'';fgXb('📗 '+e(nm)+'「'+e(r.sn)+'」用了 '+r.n+' 本：技能經驗 +'+r.g+(r.L1>r.L0?'，升到 <b>Lv.'+r.L1+'</b>！':'（Lv.'+r.L1+'）'));var x=$('mbox').querySelector('.fgXL');if(x)x.scrollTop=sc}else A.toast(r&&r.why==='cap'?'這一招已經滿級了':'沒有用成，書沒有減少',2600)}});
 [].forEach.call($('mbox').querySelectorAll('.fgXU'),function(b){b.onclick=function(){var n=+b.dataset.n|0,k=b.dataset.k;if(n>1&&!b._ask){b._ask=1;b.textContent='確定用 '+n+' 本？';return}var sc=($('mbox').querySelector('.fgXL')||{}).scrollTop|0,r=XB.use(k,n);if(r&&r.ok){try{A.sfx(r.L1>r.L0?'sfx-level-up':'sfx-powerup',.6)}catch(er){}hud();var nm=(L.filter(function(o){return o.k===k})[0]||{}).n||'';fgXb('📚 '+e(nm)+' 用了 '+r.n+' 本：幻境經驗 +'+r.g+(r.L1>r.L0?'，升到 <b>Lv.'+r.L1+'</b>！':'（Lv.'+r.L1+'）'));var x=$('mbox').querySelector('.fgXL');if(x)x.scrollTop=sc}else A.toast(r&&r.why==='cap'?'這位英雄已經滿級了':r&&r.why==='run'?'探險中不能用，回茶館再用':'沒有用成，書沒有減少',2600)}})}
function fgList(){if(FG.m==='c')return fgConv();if(FG.m==='x')return fgXb();if(FG.m==='f')return fgFuse();var w=W(),e=A.esc,m=FG.m,gs=w.g.slice().sort(function(a,b){return (fgCan(b,m)?1:0)-(fgCan(a,m)?1:0)||(FG_R[b.r]|0)-(FG_R[a.r]|0)});
 var h=fgHead(w)+'<p style="margin:2px 0 6px;font-size:13px">'+(m==='e'?'<b>強化</b>：用魔物材料把裝備從 +0 升到 +5，每 +1 這件裝備所有詞條數值 +20%。':m==='g'?'<b>研磨</b>：選 1 條詞條，把數值磨高（80% 成功、20% 大成功，不會失敗），每次用掉 1 個研磨劑。':'<b>洗鍊</b>：選 1 條詞條，重新抽一種新的；抽完可以選「保留原有」或「換成新的」，每次用掉 1 個洗鍊劑。')+'</p><div class="teaScr" style="text-align:left">';
 if(!gs.length)h+='<p style="text-align:center;color:#777;margin:18px 0">個人倉庫裡還沒有裝備。<br>去迷宮打到裝備帶回來，就可以在這裡研磨、洗鍊。</p>';
 gs.forEach(function(g){var ok=fgCan(g,m);h+='<div style="display:flex;align-items:center;gap:6px"><div style="flex:1;min-width:0">'+A.gfCard(g,-1,g.on?A.esc(g.on)+' 穿著':'')+'</div><button class="mb fgG" data-g="'+e(g.gid)+'" style="min-width:86px;min-height:44px"'+(ok?'':' disabled style="opacity:.5"')+'>'+(ok?(m==='e'?'⚒️ +'+(g.en|0)+' 強化':m==='g'?'🧪 研磨':'🎲 洗鍊'):(m==='e'?'已經 +5':'已經最強'))+'</button></div>'});
 h+='</div><p style="font-size:12px;color:#777;margin:6px 0 0">研磨劑、洗鍊劑可以到 🍵 茶老伯的櫃台用幻境知識幣買（每週各 '+FG_WEEK+' 個）。</p><div class="row"><button class="mb pri" id="teaX">離開工作桌</button></div>';modal(h);fgBindHead();
 [].forEach.call($('mbox').querySelectorAll('.fgG'),function(b){b.onclick=function(){FG.gid=b.dataset.g;FG.sel=-1;fgGear()}});closeBtn('teaX')}
function fgGear(){if(FG.m==='c')return fgConv();if(FG.m==='x')return fgXb();if(FG.m==='f')return fgFuse();var w=W(),f=fgBag(w),g=fgFind(w,FG.gid),m=FG.m,e=A.esc;if(!g){FG.gid='';return fgList()}if(m==='e')return fgEnGear(g);
 var h=fgHead(w)+'<div style="text-align:left">'+A.gfCard(g,FG.pend?-1:'all',g.on?A.esc(g.on)+' 穿著':'')+'</div><div id="fgP" style="min-height:92px;margin:4px 0">',n=m==='g'?f.g:f.r,nm=FG_N[m],sel=FG.sel,ef=sel>=0?g.fx[sel]:null,dis='';
 if(FG.pend){h+=A.gfChoices([FG.pend.old,FG.pend.nw],'🎲 洗鍊出新的詞條了！選 1 個留下：')+'<p style="font-size:12px;color:#777;margin:4px 0 0">沒有選就離開，會保留原有的詞條。</p>'}
 else if(!ef){h+='<p class="tgQ">👆 先點上面一條發亮的詞條</p>';dis='先選詞條'}
 else if(m==='g'){var c=fgGrind(ef,g);if(!c.ok){h+='<p class="tgQ">「'+e(A.effTxt(ef))+'」'+(c.why==='max'?'已經是最高值了，不能再研磨':'沒有最高值，不能研磨（可以改用洗鍊換成別的詞條）')+'</p>';dis=c.why==='max'?'已經最高':'不能研磨'}
   else h+='<p class="tgQ">研磨「'+e(A.effTxt(ef))+'」（'+fgTag(ef)+'）</p><p style="margin:2px 0;font-size:14px">成功 80% → <b>'+e(A.effTxt({k:ef.k,v:c.s}))+'</b><br>大成功 20% → <b style="color:#c2410c">'+e(A.effTxt({k:ef.k,v:c.b}))+'</b>　<small>（這件最高可磨到 '+e(A.effTxt({k:ef.k,v:c.max}))+'）</small>'+(smithIn()?'<br><b style="color:#9b4700">🔨 鐵匠在隊伍裡：30% 機率額外再提升 1 階段！</b>':'')+'</p>'}
 else h+='<p class="tgQ">洗鍊「'+e(A.effTxt(ef))+'」</p><p style="margin:2px 0;font-size:14px">會從 <b>'+fgPool(g).length+'</b> 種詞條裡隨機抽一種（可能和原本一樣），抽完再選要不要換。</p>';
 if(!FG.pend&&!dis&&n<=0)dis='沒有'+nm+'了';
 h+='</div><div class="row">'+(FG.pend?'':'<button class="mb pri" id="fgGo" style="min-height:44px"'+(dis?' disabled style="opacity:.5"':'')+'>'+(dis||FG_IC[m]+' '+(m==='g'?'研磨':'洗鍊')+'（用掉 1 個，還有 '+n+'）')+'</button>')+'<button class="mb" id="fgBk" style="min-height:44px">🔄 換一件裝備</button><button class="mb" id="teaX" style="min-height:44px">離開工作桌</button></div>';
 modal(h);fgBindHead();
 [].forEach.call($('mbox').querySelectorAll('.tgA.pk'),function(a){var i=+a.dataset.a;a.title=fgTag(g.fx[i]);if(i===sel){a.style.background='#ffd27a';a.style.borderColor='#e8590c'}a.onclick=function(){if(FG.busy)return;FG.sel=i;A.sfx('sfx-sel',.4);fgGear()}});
 [].forEach.call($('mbox').querySelectorAll('.tgC'),function(b,i){b.textContent=(i?'換成新的：':'保留原有：')+b.textContent;b.style.minHeight='44px';if(!i)b.classList.remove('pri');b.onclick=function(){fgChoose(i===1)}});
 var go=$('fgGo');if(go&&!dis)go.onclick=fgGo;$('fgBk').onclick=function(){if(FG.busy)return;if(FG.pend)fgKeep();FG.gid='';FG.sel=-1;fgList()};
 $('teaX').onclick=function(){if(FG.pend)fgKeep();A.closeModal();hud()}}
function fgGo(){var w=W(),f=fgBag(w),g=fgFind(w,FG.gid),m=FG.m,i=FG.sel;if(FG.busy||FG.pend||!g||!(i>=0)||!g.fx[i])return;if((m==='g'?f.g:f.r)<=0)return;
 var ef=g.fx[i];
 if(m==='g'){var c=fgGrind(ef,g);if(!c.ok)return;var big=Math.random()<FG_BIG,nv=big?c.b:c.s,old={k:ef.k,v:ef.v},ex=smithIn()&&nv<c.max&&Math.random()<.3;if(ex)nv=c.st(nv);   /* ★ T1218eq 鐵匠專屬玩法：研磨 30% 機率額外提升 1 階段，最高到上限 */f.g-=1;ef.v=nv;g.gr=1;A.whLog(big?'研磨（大成功）':'研磨（成功）',g,A.effTxt(old)+' → '+A.effTxt(ef)+(ex?'；鐵匠：額外提升 1 階段':''));save();if(ex)FG.msg='🔨 鐵匠的手藝：額外再提升 1 階段！';
   FG.busy=1;A.sfx('sfx-recharge',.5);fgFx(big?'✨ 大成功！':'🧪 研磨成功',A.effTxt(old)+' → '+A.effTxt(ef),big,function(){FG.busy=0;A.sfx(big?'sfx-level-up':'sfx-statup',.6);fgGear()})}
 else{var nw=fgRoll(g);f.r-=1;FG.pend={gid:g.gid,i:i,old:{k:ef.k,v:ef.v},nw:nw};save();FG.busy=1;A.sfx('sfx-recharge',.5);fgFx('🎲 洗鍊出…',A.effTxt(nw),false,function(){FG.busy=0;A.sfx('sfx-summon-reveal',.5);fgGear()})}}
function fgChoose(rep){var w=W(),p=FG.pend;if(!p||FG.busy)return;var g=fgFind(w,p.gid);FG.pend=null;if(!g||!g.fx[p.i]){fgGear();return}
 var cur=g.fx[p.i];if(rep&&cur.k===p.old.k&&cur.v===p.old.v){g.fx[p.i]={k:p.nw.k,v:p.nw.v};A.whLog('洗鍊（換成新的）',g,A.effTxt(p.old)+' → '+A.effTxt(p.nw));FG.msg='🎲 換成新的詞條：'+A.effTxt(p.nw)}
 else{A.whLog('洗鍊（保留原有）',g,A.effTxt(p.old)+'；沒換成 '+A.effTxt(p.nw));FG.msg='保留原有的詞條：'+A.effTxt(p.old)}
 save();A.sfx('sfx-sel',.5);FG.sel=-1;fgGear()}
/* ★ T1218hc 老師 12-30「幻境迷宮新增裝備(不含至寶)融合系統，一樣在工作台」：
   ・三件相同品質的任意裝備(部位、種類可以混)＋幻境知識幣(稀有 200／史詩 500／傳說 1000／神話 2000)，不用材料。
   ・成功 75%＝隨機 1 件相同品質；大成功 25%＝隨機 1 件高一階品質。強化值＝三件平均(無條件捨去)。
   ・可以從三件裡勾最多 2 條舊詞條保留：保留的放進新裝備，新裝備自己的詞條同種類先讓位，其餘補滿到原本條數(不會越合越多條)。
   ・神話已經最高：成品一定是神話，強化值＝平均＋1(大成功＋2)；超過 +5 的部分改成詞條數值提高，每超過 1 級約 +10%(至少 +1)，最多到該詞條最高值的 1.5 倍。
   ・穿著中、上鎖(愛心)、探險中、待確認、鑲著寶石的裝備不能選。先抽好結果再「扣款＋拿走三件＋放進新裝備」同一次存檔，存檔失敗全部還原。 */
var FU={r:'',pick:[],keep:[],st:0,out:null,help:0},FU_PR={rare:200,epic:500,legend:1000,mythic:2000},FU_RN={rare:'稀有',epic:'史詩',legend:'傳說',mythic:'神話'},FU_C={rare:'#1f8fb5',epic:'#7a3fd0',legend:'#b86a00',mythic:'#c21fc2'},FU_UP={rare:'epic',epic:'legend',legend:'mythic',mythic:'mythic'},FU_BIG=.25,FU_OV=.1,FU_CAP=1.5;
function fuNo(g){if(!FU_PR[g.r]||g.tut||g.tre)return 'x';if(g.on)return 'on';if(g.fav)return 'fav';if(g.out||g.hold||g.lk)return 'out';if(A.gearGem(g))return 'gem';return ''}
function fuAvg(gs){return Math.floor(gs.reduce(function(a,g){return a+Math.max(0,Math.min(EN_MAX,g.en|0))},0)/gs.length)}
function fuUpV(e,n){var top=FG_TOP[e.k],v=+e.v||0;if(!top||e.k==='openEnergy')return v;var cap=Math.max(v,Math.floor(top*FU_CAP));for(var i=0;i<n;i++)v=Math.min(cap,v+Math.max(1,Math.round(v*FU_OV)));return v}
/* 只算結果，不動倉庫 */
function fuRoll(gs,keep){var r=gs[0].r,big=Math.random()<FU_BIG,nr=big?FU_UP[r]:r,d=A.fusePick(nr);if(!d)return null;
 var en=fuAvg(gs)+(r==='mythic'?(big?2:1):0),ov=Math.max(0,en-EN_MAX),K=keep.slice(0,2).map(function(q){return {k:q.k,v:q.v}}),nat=(d.fx||[]).map(function(q){return {k:q.k,v:q.v}}),n=Math.max(nat.length,K.length);
 var fx=K.concat(nat.filter(function(q){return !K.some(function(z){return z.k===q.k})})).slice(0,n);if(ov)fx.forEach(function(q){q.v=fuUpV(q,ov)});
 d.gid='L'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);d.fx=fx;d.en=Math.min(EN_MAX,en);d.src='融合';d.t=Date.now();if(gs.some(function(g){return g.gr}))d.gr=1;
 return {t:'fu',ids:gs.map(function(g){return g.gid}),q:A.gearMk(d),big:big?1:0,ov:ov,p:FU_PR[r],r:r}}
/* 拿走三件、放進新的；三件少了任何一件就完全不動 */
function fuApply(w,o){var gs=o.ids.map(function(id){return fgFind(w,id)});if(gs.some(function(g){return !g})||fgFind(w,o.q.gid))return false;
 w.g=w.g.filter(function(g){return o.ids.indexOf(g.gid)<0});w.g.push(o.q);gs.forEach(function(g){A.whLog('融合用掉',g,(g.fx||[]).map(A.effTxt).join('、')+((g.en|0)?'；+'+g.en:''))});
 A.whLog(o.big?'融合（大成功）':'融合（成功）',o.q,(o.q.fx||[]).map(A.effTxt).join('、')+((o.q.en|0)?'；+'+o.q.en:'')+'；'+kcNm()+' -'+o.p);return true}
function fuHelp(){return '<div id="fuH" class="tgQ" style="text-align:left;font-size:16px;line-height:1.6">・選 <b>三件一樣品質</b>的裝備，合成 <b>1 件</b>新裝備（部位、種類隨機）。<br>・<b>成功 75%</b>：相同品質。<b>大成功 25%</b>：高一階品質。<br>・強化值＝三件的平均（小數捨去）。<br>・最多保留 <b>2 條</b>舊詞條。<br>・神話已經最高：強化值＝平均 +1，大成功 +2；超過 +5 就改成<b>詞條數值變高</b>。<br>・穿著、上鎖 💗、鑲著寶石的裝備不能選，至寶不能融合。</div>'}
function fgFuse(){var w=W(),e=A.esc,h=fgHead(w),hb='<button class="mb" id="fuQ" aria-label="融合規則" style="min-height:44px;min-width:44px">❓ 規則</button>',by={},no=0;
 w.g.forEach(function(g){var n=fuNo(g);if(n){if(n!=='x')no++;return}(by[g.r]=by[g.r]||[]).push(g)});
 var gs=FU.pick.map(function(id){return fgFind(w,id)}).filter(function(g){return g&&!fuNo(g)&&g.r===FU.r});if(gs.length!==FU.pick.length){FU.pick=gs.map(function(g){return g.gid});FU.keep=[];if(FU.st===1)FU.st=0}
 if(!FU.r||!by[FU.r]&&!FU.pick.length){FU.r=['rare','epic','legend','mythic'].filter(function(r){return (by[r]||[]).length>=3})[0]||['rare','epic','legend','mythic'].filter(function(r){return by[r]})[0]||'rare'}
 var leave=function(){$('teaX').onclick=function(){if(FG.busy)return;A.closeModal();hud()};$('fuQ').onclick=function(){if(FG.busy)return;FU.help=!FU.help;fgFuse()}};
 if(FU.st===2&&FU.out){var o=FU.out;h+='<div style="text-align:center;font-size:24px;font-weight:900;margin:6px 0;color:'+(o.big?'#c2410c':'#2d5a1e')+'">'+(o.big?'✨ 大成功！':'🔥 融合成功！')+'</div><div id="fuR" style="text-align:left">'+A.gfCard(o.q,-1)+'</div>'+(o.ov?'<p class="tgQ">強化已經到 +5，多出來的 '+o.ov+' 級讓詞條數值變高了</p>':'')+'<p style="font-size:16px;margin:6px 0">新裝備已經放進個人倉庫。</p><div class="row"><button class="mb pri" id="fuAg" style="min-height:48px;font-size:18px">🔥 再融合一次</button>'+hb+'<button class="mb" id="teaX" style="min-height:48px">離開工作桌</button></div>'+(FU.help?fuHelp():'');
  modal(h);fgBindHead();leave();$('fuAg').onclick=function(){FU.st=0;FU.out=null;fgFuse()};return}
 var p=FU_PR[FU.r],kc=kcHave(w);
 if(FU.st===1&&gs.length===3){var av=fuAvg(gs),my=FU.r==='mythic',en=function(n){return '<b>+'+Math.min(EN_MAX,n)+'</b>'+(n>EN_MAX?'，詞條數值再提高 '+(n-EN_MAX)+' 級':'')},dis=kc<p?'幻境知識幣不夠（要 '+p+'，你有 '+kcTxt(w)+'）':'';
  h+='<div id="fgP"><p style="font-size:17px;margin:4px 0;font-weight:700">👆 點詞條可以保留到新裝備（'+FU.keep.length+' / 2，不選也可以）</p></div><div class="teaScr" id="fuS" style="text-align:left;max-height:34vh">'+gs.map(function(g,i){return '<div class="fuG" data-i="'+i+'">'+A.gfCard(g,'all')+'</div>'}).join('')+'</div>';
  h+='<p class="fuOd">'+(my?'成功 75% → 神話 '+en(av+1)+'<br><b style="color:#c2410c">大成功 25%</b> → 神話 '+en(av+2):'成功 75% → '+FU_RN[FU.r]+' '+en(av)+'<br><b style="color:#c2410c">大成功 25%</b> → <b style="color:'+FU_C[FU_UP[FU.r]]+'">'+FU_RN[FU_UP[FU.r]]+'</b> '+en(av))+'</p>';
  h+='<div class="row"><button class="mb pri" id="fuGo" style="min-height:48px;font-size:18px'+(dis?';opacity:.5" disabled':'"')+'>'+(dis||'🔥 融合（'+p+' '+kcNm()+'）')+'</button><button class="mb" id="fuBk" style="min-height:48px">↩ 重選</button>'+hb+'<button class="mb" id="teaX" style="min-height:48px">離開工作桌</button></div>'+(FU.help?fuHelp():'');
  var y=($('fuS')||{}).scrollTop|0;modal(h);$('fuS').scrollTop=y;fgBindHead();leave();
  [].forEach.call($('mbox').querySelectorAll('.fuG'),function(d){var gi=+d.dataset.i;[].forEach.call(d.querySelectorAll('.tgA.pk'),function(a){var id=gi+'_'+a.dataset.a,at=FU.keep.indexOf(id);a.style.cssText+=';font-size:16px;padding:8px 10px;margin:3px;min-height:26px;display:inline-block;cursor:pointer';if(at>=0){a.style.background='#ffd27a';a.style.borderColor='#e8590c';a.textContent='✔ '+a.textContent}
   a.onclick=function(){if(FG.busy)return;if(at>=0)FU.keep.splice(at,1);else if(FU.keep.length>=2){A.toast('最多保留 2 條，先取消一條再選',2000);return}else FU.keep.push(id);A.sfx('sfx-sel',.4);fgFuse()}})});
  $('fuBk').onclick=function(){if(FG.busy)return;FU.st=0;FU.keep=[];fgFuse()};var go=$('fuGo');if(!dis)go.onclick=function(){if(FG.busy)return;if(!go._ask){go._ask=1;go.textContent='三件會消失，確定融合？再按一次';return}fuGo()};return}
 h+='<div class="row" style="margin:4px 0">'+['rare','epic','legend','mythic'].map(function(r){return '<button class="mb fuT'+(FU.r===r?' pri':'')+'" data-r="'+r+'" style="min-height:44px">'+FU_RN[r]+'（'+(by[r]||[]).length+'）</button>'}).join('')+hb+'</div>'+(FU.help?fuHelp():'');
 var L=(by[FU.r]||[]).slice().sort(function(a,b){return (a.en|0)-(b.en|0)||(a.slot<b.slot?-1:a.slot>b.slot?1:0)});
 h+='<p style="font-size:17px;margin:4px 0"><b>選 3 件'+FU_RN[FU.r]+'裝備</b>，每次 '+p+' '+kcNm()+'</p><div class="teaScr" id="fuS" style="text-align:left;max-height:42vh">'+(L.length?L.map(function(g){var on=FU.pick.indexOf(g.gid)>=0;return '<div style="display:flex;align-items:center;gap:6px"><div style="flex:1;min-width:0">'+A.gfCard(g,-1)+'</div><button class="mb fuP'+(on?' pri':'')+'" data-g="'+e(g.gid)+'" style="min-width:86px;min-height:44px">'+(on?'✔ 已選':'選這件')+'</button></div>'}).join(''):'<p style="text-align:center;color:#777;margin:18px 0">沒有可以融合的'+FU_RN[FU.r]+'裝備。</p>')+'</div>';
 if(no)h+='<p class="fuNo" style="font-size:14px;color:#777;margin:4px 0">🔒 另有 '+no+' 件穿著、上鎖、探險中或鑲著寶石，不能選。</p>';
 var ok=FU.pick.length===3;h+='<div class="row"><button class="mb pri" id="fuNx" style="min-height:48px;font-size:18px'+(ok?'"':';opacity:.5" disabled')+'>'+(ok?'下一步 ▶':'已選 '+FU.pick.length+' / 3')+'</button><button class="mb" id="teaX" style="min-height:48px">離開工作桌</button></div>';
 var y0=($('fuS')||{}).scrollTop|0;modal(h);$('fuS').scrollTop=y0;fgBindHead();leave();
 [].forEach.call($('mbox').querySelectorAll('.fuT'),function(b){b.onclick=function(){if(b.dataset.r===FU.r)return;FU.r=b.dataset.r;FU.pick=[];FU.keep=[];fgFuse();$('fuS').scrollTop=0}});
 [].forEach.call($('mbox').querySelectorAll('.fuP'),function(b){b.onclick=function(){var id=b.dataset.g,i=FU.pick.indexOf(id);if(i>=0)FU.pick.splice(i,1);else if(FU.pick.length>=3){A.toast('已經選 3 件了，先取消一件再選',2000);return}else FU.pick.push(id);FU.keep=[];A.sfx('sfx-sel',.4);fgFuse()}});
 if(ok)$('fuNx').onclick=function(){FU.st=1;fgFuse()}}
function fuGo(){var w=W(),gs=FU.pick.map(function(id){return fgFind(w,id)});if(FG.busy||kcBusy||gs.length!==3||gs.some(function(g){return !g||fuNo(g)||g.r!==FU.r}))return fgFuse();if(LT){A.toast('你正在和別人交易，交易完再融合',2400);return}
 var p=FU_PR[FU.r];if(kcHave(w)<p)return fgFuse();var keep=FU.keep.map(function(s){var a=s.split('_'),g=gs[+a[0]];return g&&g.fx[+a[1]]}).filter(Boolean),o=fuRoll(gs,keep);if(!o){A.toast('裝備資料還沒準備好，等一下再試',2400);return}
 var g0=w.g,kc0=w.kc,log0=Array.isArray(w.log)?w.log.slice():w.log,loc=!kcF()&&kcR()==='maze';
 kcPay(w,p,'工作台融合裝備',function(){var w=W();if(!fuApply(w,o)){if(loc)w.kc=kc0;FU.st=0;FU.pick=[];FU.keep=[];fgFuse();return}
  if(A.whStore()===false&&loc){w.g=g0;w.kc=kc0;w.log=log0;fgFuse();return}
  FU.pick=[];FU.keep=[];FU.out=o;FU.st=2;FG.busy=1;A.sfx('sfx-recharge',.5);hud();
  fgFx(o.big?'✨ 大成功！':'🔥 融合成功',(o.q.rn?o.q.rn+'・':'')+o.q.n+((o.q.en|0)?' +'+o.q.en:''),!!o.big,function(){FG.busy=0;A.sfx(o.big?'sfx-level-up':'sfx-summon-reveal',.6);if($('fgP'))fgFuse()})},{t:'fu',ids:o.ids,q:o.q,big:o.big,ov:o.ov,p:o.p,r:o.r},'融合裝備')}
function fgFx(t,s,big,done){var bx=$('fgP');if(!bx){done();return}bx.innerHTML='<div style="text-align:center;padding:10px 0;animation:fgShake .5s"><div style="font-size:22px;font-weight:900;color:'+(big?'#c2410c':'#2d5a1e')+'">'+t+'</div><div style="font-size:16px;font-weight:700;margin-top:4px">'+A.esc(s)+'</div></div>';
 [].forEach.call($('mbox').querySelectorAll('button'),function(b){b.disabled=true});setTimeout(done,900)}
/* 茶老伯的櫃台：研磨劑、洗鍊劑(限購數量不變) */
/* ★ 12-14 老師：「補上這些商店道具的功能說明在後面」——食材的說明＝可以做哪些料理，直接從食譜表 RCP 算出來(食譜改了這裡自動跟著變) */
function foodUse(k){var a=RCP.filter(function(r){return kitchenReleased(r.zone)&&r.need[k]>0}).map(function(r){return r.e+r.n});return a.length?'可以做：'+a.join('、'):'目前沒有用到的料理'}
var FG_D={g:'在工作桌用：把裝備的一條詞條數值磨高（不會失敗）',r:'在工作桌用：把裝備的一條詞條換成新的（可以選要不要換）'};
/* ★ T1218hd 老師 12-28「研磨劑和洗鍊劑的購買數量改成可以按加減或是直接輸入，每週購買上限提高至 50 個」
   ・FGQ＝這次想買幾個(每種各記一個)；最多＝這週還能買的數量、也不超過錢夠買的數量。正式版(主遊戲付款)一筆有上限：★ T1218hd 主遊戲 v5.938.0 起研磨劑／洗鍊劑一筆最多 75,000(__mzKc.cap('forge'))，舊版主遊戲仍是 FG_ONE；一次買的總價不超過它。
   ・買 2 個以上要再按一次確認(小朋友手滑不會一次花掉一大筆)。斷線補發(payGive)用 g.n 記數量。 */
var FGQ={g:1,r:1},FG_ONE=3000,FGT=0;   /* FGT＝上次買完的時間：0.7 秒內再按不算(確認時連點太快，會多買一個) */
function fgQMax(w,m){var f=fgWk(w),p=logPrice(w,FG_PRICE[m]),left=FG_WEEK-(m==='g'?f.bg:f.br),mx=p>0?Math.min(left,Math.floor(kcHave(w)/p)):left;if(p>0&&(kcF()||kcR()==='real')){var one=FG_ONE;try{var K=window.__mzKc;if(kcF()&&K&&K.cap)one=K.cap('forge')}catch(e){}mx=Math.min(mx,Math.floor(one/p))}return Math.max(0,mx)}
function fgQ(w,m){var mx=fgQMax(w,m);return FGQ[m]=Math.max(1,Math.min(mx||1,Math.floor(+FGQ[m])||1))}
function fgQSync(w,m,row,typing){if(!row)return;var f=fgWk(w),mx=fgQMax(w,m),q=fgQ(w,m),p=logPrice(w,FG_PRICE[m]),sold=(m==='g'?f.bg:f.br)>=FG_WEEK,off=sold||mx<1,set=function(b,d){if(!b)return;b.disabled=d;b.style.opacity=d?'.5':''};
 var inp=row.querySelector('.fgQi'),go=row.querySelector('.teaG');if(inp){if(!typing)inp.value=q;inp.max=mx||1;set(inp,off)}
 set(row.querySelector('.fgQm[data-d="-1"]'),off||q<=1);set(row.querySelector('.fgQm[data-d="1"]'),off||q>=mx);
 if(go){go._ask=0;go.textContent=sold?'這週買完了':'📘 '+p*q;set(go,off)}}
function fgShopHtml(w){var f=fgWk(w),h='<p class="plh" style="margin:8px 0 4px">🛠️ 工作桌用的材料（每週一重新計算，各限買 '+FG_WEEK+' 個；不佔倉庫格子）</p>';
 ['g','r'].forEach(function(m){var bought=m==='g'?f.bg:f.br,p=logPrice(w,FG_PRICE[m]),mx=fgQMax(w,m),q=fgQ(w,m),sold=bought>=FG_WEEK,no=sold||mx<1,d=no?' disabled style="opacity:.5"':'',sb='min-width:46px;min-height:46px;padding:0;text-align:center;font-size:24px;font-weight:900';
  h+='<div class="bagR" style="flex-wrap:wrap"><span class="bi" style="font-size:26px">'+teaArt(m==='g'?30:31,32)+'</span><div style="flex:1;min-width:150px"><b>'+FG_N[m]+'</b><small class="teaD">'+FG_D[m]+'</small><small style="display:block">你有 '+(m==='g'?f.g:f.r)+' 個・這週買了 '+bought+'/'+FG_WEEK+'</small></div>'
   +'<div class="fgQB" style="display:flex;gap:6px;align-items:center;flex:none;margin-left:auto"><button class="mb fgQm" data-m="'+m+'" data-d="-1" aria-label="少買一個" style="'+sb+(no||q<=1?';opacity:.5':'')+'"'+(no||q<=1?' disabled':'')+'>－</button>'
   +'<input type="number" inputmode="numeric" class="fgQi" data-m="'+m+'" min="1" max="'+(mx||1)+'" value="'+q+'" aria-label="'+FG_N[m]+'要買幾個" style="width:64px;min-height:46px;font:inherit;font-size:20px;font-weight:800;text-align:center;border:2px solid #cfe0d2;border-radius:12px;padding:0;box-sizing:border-box'+(no?';opacity:.5':'')+'"'+(no?' disabled':'')+'>'
   +'<button class="mb fgQm" data-m="'+m+'" data-d="1" aria-label="多買一個" style="'+sb+(no||q>=mx?';opacity:.5':'')+'"'+(no||q>=mx?' disabled':'')+'>＋</button>'
   +'<button class="mb teaG" data-m="'+m+'" style="min-width:96px;text-align:center"'+d+'>'+(sold?'這週買完了':'📘 '+p*q)+'</button></div></div>'});return h}
function fgShopBind(){var box=$('mbox');
 [].forEach.call(box.querySelectorAll('.fgQm'),function(b){b.onclick=function(){var m=b.dataset.m,w=W();FGQ[m]=fgQ(w,m)+(+b.dataset.d);fgQSync(w,m,b.closest('.bagR'))}});
 [].forEach.call(box.querySelectorAll('.fgQi'),function(i){var m=i.dataset.m;
  i.oninput=function(){var n=Math.floor(+i.value);if(!(n>=1))return;var w=W(),mx=fgQMax(w,m);FGQ[m]=n;fgQSync(w,m,i.closest('.bagR'),n<=mx)};   /* 打字途中不硬改(清空也可以)；超過最多才馬上改回最多 */
  i.onchange=i.onblur=function(){var w=W();FGQ[m]=Math.floor(+i.value)||1;fgQSync(w,m,i.closest('.bagR'))};
  i.onfocus=function(){try{i.select()}catch(e){}};i.onkeydown=function(ev){if(ev.key==='Enter'){ev.preventDefault();i.blur()}}});
 [].forEach.call(box.querySelectorAll('.teaG'),function(b){b.onclick=function(){if(Date.now()-FGT<700)return;var m=b.dataset.m,w=W(),f=fgWk(w),p=logPrice(w,FG_PRICE[m]),mx=fgQMax(w,m);if(mx<1||(m==='g'?f.bg:f.br)>=FG_WEEK)return;var q=fgQ(w,m),tot=p*q,nm=FG_N[m]+(q>1?' ×'+q:'');if(kcHave(w)<tot)return;
  if(q>1&&b._ask!==q){fgQSync(w,m,b.closest('.bagR'));b._ask=q;b.textContent='買 '+q+' 個？再按一次';return}
  kcPay(w,tot,'茶館買 '+nm,function(){var w=W(),f=fgWk(w);if(m==='g'){f.g+=q;f.bg+=q}else{f.r+=q;f.br+=q}FGQ[m]=1;FGT=Date.now();A.whLog('向茶老伯買',{n:nm},kcNm()+' -'+tot);save();A.sfx('sfx-sell-item',.6);openShop('買了 '+FG_N[m]+' ×'+q)},{t:'g',k:m,n:q},nm)}})}
/* --- 爐灶：選食譜 → 甜蜜點起鍋 → 料理放到出菜窗台 --- */

var RCP=[{id:'egg',n:'茶葉蛋',e:'🥚',need:{tea:1,egg:1},bl:'hp'},
 {id:'porridge',n:'地瓜粥',e:'🥣',need:{rice:1,yam:1},bl:'regen'},
 {id:'friedrice',n:'鐵觀音炒飯',e:'🍛',need:{rice:1,tea:1,egg:1},bl:'atk'},
 {id:'fish',n:'清蒸溪魚',e:'🐟',need:{fish:1,veg:1},bl:'qh'},
 {id:'stew',n:'包種茶燉肉',e:'🍲',need:{pork:1,tea:1},bl:'en'},
 {id:'veg',n:'快炒青菜',e:'🥬',need:{veg:2},bl:'crit'},
 {id:'soup',n:'茶香魚湯',e:'🍵',need:{fish:1,tea:1,veg:1},bl:'cd'}];

;[
 ['desert','dateRice','椰棗米布丁','🍮',{dates:1,rice:1,egg:1},'regen'],
 ['desert','cuminFish','孜然烤魚','🐟',{cumin:1,fish:1},'burn'],
 ['desert','egyptEgg','埃及香料烘蛋','🍳',{cumin:1,egg:1,veg:1},'roll'],
 ['jungle','cassavaCake','巴西木薯糕','🍰',{cassava:1,egg:1},'hp'],
 ['jungle','brigadeiro','巴西巧克力球','🍫',{cacao:2},'crit'],
 ['jungle','cassavaMeat','木薯焗肉','🥘',{cassava:1,pork:1,veg:1},'swb'],
 ['cave','limeFish','越式萊姆蒸魚','🐟',{lime:1,fish:1},'en'],
 ['cave','herbRoll','越南生春捲','🌯',{rice:1,basil:1,veg:1},'chant'],
 ['cave','limePork','香草拌米線','🍜',{basil:1,lime:1,pork:1},'atk'],
 ['volcano','misoSoup','味噌豆腐湯','🍲',{miso:1,tofu:1},'qh'],
 ['volcano','misoRice','味噌烤飯糰','🍙',{miso:1,rice:1},'cd'],
 ['volcano','coldTofu','日式冷豆腐','🥢',{tofu:1,veg:1},'rspike'],
 ['ocean','coconutRice','印尼椰香飯','🍚',{coconut:1,rice:1},'coin'],
 ['ocean','prawnRice','印尼蝦仁炒飯','🍤',{shrimp:1,rice:1,egg:1},'atk'],
 ['ocean','prawnSoup','椰汁鮮蝦湯','🥥',{shrimp:1,coconut:1},'regen'],
 ['glacier','dillSalmon','蒔蘿醃鮭魚','🐟',{salmon:1,dill:1},'crit'],
 ['glacier','salmonSoup','挪威鮭魚湯','🥣',{salmon:1,veg:1},'hp'],
 ['glacier','dillEgg','蒔蘿炒蛋','🍳',{dill:1,egg:1},'chant'],
 ['castle','souffle','乳酪舒芙蕾','🧀',{cheese:1,egg:1},'roll'],
 ['castle','sole','法式奶油煎魚','🧈',{butter:1,fish:1},'burn'],
 ['castle','gratin','法式焗烤蔬菜','🥘',{butter:1,cheese:1,veg:1},'en']
].forEach(function(x){RCP.push({zone:x[0],id:x[1],n:x[2],e:x[3],need:x[4],bl:x[5]})})

var QN=['普通','普通','優質','極品'];
function blOf(id){for(var i=0;i<A.BL.length;i++)if(A.BL[i].id===id)return A.BL[i];return null}
function blTxt(r,q){var b=blOf(r.bl);return b?b.n+'：'+b.d(b.cap*(q+1)/5):''}
function has(need){var f=W().food||{};for(var k in need)if((f[k]|0)<need[k])return false;return true}
function needTxt(need){var f=W().food||{};return Object.keys(need).map(function(k){var ok=(f[k]|0)>=need[k];return '<span style="color:'+(ok?'#2e7d32':'#b3261e')+'">'+ingredient(k,20)+FOOD[k][1]+' '+(f[k]|0)+'/'+need[k]+'</span>'}).join('　')}
function openCook(msg){var w=W(),h='<h2>🔥 各國料理</h2><p style="margin:2px 0 6px">下一場全隊獲得祝福，命中兩次甜蜜點再加 50%。食材顯示「持有／需要」。</p>'+(msg?'<p style="color:#2e7d32;font-weight:700;margin:2px 0">'+msg+'</p>':'')+(w.meal?'<p style="color:#b5560a;margin:2px 0">出菜窗台上已經有一道「'+w.meal.n+'」，再做會換掉它。</p>':'')+'<div class="teaScr" style="text-align:left">'+kitchenTabs(true);
 h+='<p id="teaNoRecipe" hidden>沒有符合的料理，請更換國家或放寬條件。</p>'
 RCP.forEach(function(r){if(!kitchenReleased(r.zone))return;var ok=has(r.need);h+='<div class="bagR" data-kitchen="'+(r.zone||'bamboo')+'" data-bless="'+r.bl+'"><span class="bi" style="font-size:28px">'+dishArt(r,36)+'</span><div style="flex:1"><b>'+kitchenCountries[r.zone||'bamboo']+'・'+r.n+'</b><small style="display:block">'+needTxt(r.need)+'</small><small style="display:block">普通：'+A.esc(blTxt(r,1))+'<br>優質：'+A.esc(blTxt(r,2))+'</small></div><button class="mb teaR" data-id="'+r.id+'"'+(ok?'':' disabled style="opacity:.5"')+'>'+(ok?'開始做':'食材不夠')+'</button></div>'});
 h+='</div><p style="font-size:13px;color:#668;margin:6px 0 0">食材可以在迷宮採集，也能向茶老伯購買。</p><div class="row"><button class="mb pri" id="teaX">離開爐灶</button></div>';modal(h);kitchenBind(true);
 [].forEach.call($('mbox').querySelectorAll('.teaR'),function(b){b.onclick=function(){cookTiming(RCP.filter(function(r){return r.id===b.dataset.id})[0])}});closeBtn('teaX')}
function cookTiming(r,step=0,hits=0){
 if(!r||!kitchenReleased(r.zone)||!has(r.need)){openCook();return}
 var stages=['備料','烹調','起鍋'],stage=stages[step]
 var center=32+Math.random()*36,half=10,pos=0,finished=false,frame,start
 modal('<h2>'+dishArt(r,40)+' '+r.n+'</h2>'+
  '<p>'+stages.map(function(n,i){return i===step?'<b style="color:#9b4700">【'+n+'】</b>':n}).join(' → ')+'<br>已命中 '+hits+' 次，三次中命中兩次，料理效果多 50%。</p>'+
  '<div id="cookTrack" style="position:relative;height:32px;margin:25px 18px;border:3px solid #503220;border-radius:18px;background:linear-gradient(#201e2d,#514259);box-shadow:inset 0 3px 6px #0007">'+
  '<div style="position:absolute;inset:0 auto 0 '+(center-half)+'%;width:'+2*half+'%;background:linear-gradient(#fff2a3,#ffc334,#ec8517);box-shadow:0 0 14px #ffbd3a;text-align:center;line-height:32px;color:#744012">★</div>'+
  '<i id="cookNeedle" style="position:absolute;top:-7px;bottom:-7px;width:5px;left:0;transform:translateX(-50%);background:white;box-shadow:0 0 0 2px #402818,0 0 9px white;border-radius:5px"></i></div>'+
  '<div class="row"><button class="mb" id="cookCancel">返回</button><button class="mb pri" id="cookStop" style="min-width:150px;min-height:52px;touch-action:manipulation">🍳 '+stage+'（'+KL('jump')+'）</button></div>')
 var btn=$('cookStop'),needle=$('cookNeedle'),track=$('cookTrack')
 function active(){return btn.isConnected&&$('modal').style.display==='flex'}
 function stop(){
  finished=true;cancelAnimationFrame(frame)
  window.removeEventListener('keydown',key,true)
 }
 function tick(now){
  if(finished||!active()){stop();return}
  if(start==null)start=now
  pos=100*(1-Math.abs(((now-start)/1250)%2-1))
  needle.style.left=pos+'%'
  frame=requestAnimationFrame(tick)
 }
 function hit(e){
  if(finished||!active()||e.button>0)return
  e.preventDefault();stop()
  var sweet=Math.abs(pos-center)<=half
  btn.disabled=true;$('cookCancel').disabled=true
  if(sweet)hits++
  btn.textContent=sweet?'✨ 命中甜蜜點！':'已完成'+stage
  if(step<2)A.sfx(sweet?'sfx-quiz-correct':'sfx-sel',.45)
  if(sweet){
   track.style.boxShadow='0 0 20px #ffb12d'
   if(track.animate)track.animate([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],240)
  }
  setTimeout(function(){
   if(!active())return
   if(step<2)cookTiming(r,step+1,hits)
   else if(chefIn())cookOrder(r,hits)
   else cookDone(r,hits)
  },550)
 }
 function key(e){
  if(e.code==='Space'&&active()){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)hit(e)
  }
 }
 $('cookCancel').onclick=function(){stop();openCook()}
 btn.onpointerdown=hit;btn.onclick=hit
 window.addEventListener('keydown',key,true)
 frame=requestAnimationFrame(tick)
}
/* ★ 12-19 老師(主廚專屬)：隊伍裡有主廚 ⇒ 天賦：50% 不消耗食材、甜蜜點沒命中也保證優質；專屬玩法：三段火候後多一關「下鍋順序」，記住順序依序點對 ⇒ 極品料理(祝福再高一階) */
function chefIn(){try{return (A.team||[]).indexOf('chef')>=0}catch(e){return false}}
var SEAS=[['salt','🧂','鹽'],['soy','🫙','醬油'],['garlic','🧄','蒜頭'],['chili','🌶️','辣椒'],['scal','🌿','蔥花']];
function cookOrder(r,hits){var keys=Object.keys(r.need).map(function(k){return {k:k,ic:ingredient(k,30),n:FOOD[k]?FOOD[k][1]:k}}),pool=SEAS.slice().sort(function(){return Math.random()-.5});
 while(keys.length<4)keys.push((function(x){return {k:x[0],ic:'<span style="font-size:28px">'+x[1]+'</span>',n:x[2]}})(pool.shift()));
 var seq=keys.slice().sort(function(){return Math.random()-.5}),pick=[],shown=true;
 function card(x,i,btn){return '<'+(btn?'button class="mb cOrd" data-i="'+i+'"':'div')+' style="display:inline-flex;flex-direction:column;align-items:center;min-width:72px;margin:4px;padding:6px 4px;border:2px solid #c98a3a;border-radius:10px;background:#fff8ea">'+x.ic+'<small>'+x.n+'</small></'+(btn?'button':'div')+'>'}
 modal('<h2>👨‍🍳 主廚的考驗：下鍋順序</h2><p>記住下鍋的順序！<b id="cOrdT">3</b> 秒後蓋起來，再依序點出來。全對就能做出<b style="color:#b5560a">極品料理</b>。</p><div id="cOrdA" style="text-align:center">'+seq.map(function(x,i){return '<span style="display:inline-block;text-align:center"><b style="display:block;color:#9b4700">'+(i+1)+'</b>'+card(x,i,0)+'</span>'}).join(' → ')+'</div><div id="cOrdB"></div>');
 var n=3,iv=setInterval(function(){n--;var t=$('cOrdT');if(!t){clearInterval(iv);return}t.textContent=n;if(n<=0){clearInterval(iv);ask()}},1000);
 function ask(){var opts=seq.slice().sort(function(){return Math.random()-.5});$('cOrdA').innerHTML='<p style="margin:4px 0">依序點：<b id="cOrdP">第 1 個</b></p>'+opts.map(function(x){return card(x,seq.indexOf(x),1)}).join('');
  [].forEach.call(document.querySelectorAll('.cOrd'),function(b){b.onclick=function(){var i=+b.dataset.i;if(i!==pick.length){A.sfx('sfx-quiz-wrong',.5);finish(0);return}pick.push(i);b.disabled=true;b.style.opacity=.45;A.sfx('sfx-sel',.45);if(pick.length>=seq.length)finish(1);else $('cOrdP').textContent='第 '+(pick.length+1)+' 個'}})}
 function finish(ok){[].forEach.call(document.querySelectorAll('.cOrd'),function(b){b.disabled=true});$('cOrdB').innerHTML='<p style="text-align:center;font-weight:700;color:'+(ok?'#2e7d32':'#b3261e')+'">'+(ok?'✨ 順序完全正確！極品料理！':'順序錯了…這次做成一般的料理')+'</p>';setTimeout(function(){cookDone(r,hits,ok)},900)}}
function cookDone(r,hits,ex){
 var sweet=hits>=2,chef=chefIn()
 var w=W(),ql=ex?3:(sweet||chef)?2:1
 if(!r||!kitchenReleased(r.zone)||!has(r.need)){openCook();return}
 var free=chef&&Math.random()<.5
 if(!free)for(var k in r.need)w.food[k]-=r.need[k]
 w.meal={id:r.id,n:QN[ql]+'的'+r.n,q:ql,bl:r.bl}
 w.st=w.st||{};w.st.cook=(w.st.cook|0)+1
 if(sweet)w.st.cookP=(w.st.cookP|0)+1
 save();A.sfx(sweet?'sfx-level-up':'sfx-reward-use',.6);try{mealFloat()}catch(e){}
 modal('<h2>'+dishArt(r,36)+' '+w.meal.n+'！</h2><p>命中 '+hits+' / 3　'+(ql>=3?'🌟 極品料理！祝福再高一階！':sweet?'✨ 祝福效果多 50%！':chef?'👨‍🍳 主廚在，保證優質！':'下次再挑戰優質料理！')+'</p>'+(free?'<p style="color:#2e7d32">👨‍🍳 主廚省下了食材：這次沒有消耗！</p>':'')+'<p>祝福：<b>'+A.esc(blTxt(r,ql))+'</b></p><p>料理放到<b>出菜窗台</b>了，走過去讓全隊開動吧！</p><div class="row"><button class="mb pri" id="teaX">好</button></div>')
 closeBtn('teaX')
}
/* --- 出菜窗台：全隊吃料理 --- */
function openMeal(){var w=W(),h='<h2>🍱 出菜窗台</h2>';
 if(w.pre)h+='<p>全隊已經吃飽了：下一場探險一開始會得到<br><b>'+A.esc(w.pre.n)+'</b></p>'+(w.meal?'<p style="color:#b5560a">窗台上還有一道「'+A.esc(w.meal.n)+'」，要等這次的祝福用掉（去探險一次）才能再吃。</p>':'')+'<div class="row"><button class="mb pri" id="teaX">好</button></div>';
 else if(w.meal){var r=RCP.filter(function(x){return x.id===w.meal.id})[0];h+='<p style="font-size:44px;margin:4px 0">'+dishArt(r,58)+'</p><p><b>'+A.esc(w.meal.n)+'</b></p><p>全隊吃了之後，下一場探險一開始就得到：<br><b>'+A.esc(blTxt(r,w.meal.q))+'</b></p><div class="row"><button class="mb" id="teaX">先不吃</button><button class="mb pri" id="teaEat">🍽 全隊開動！</button></div>'}
 else h+='<p>窗台上現在沒有料理。<br>到旁邊的<b>爐灶</b>做一道吧！（在迷宮採集或向茶老伯購買食材）</p><div class="row"><button class="mb pri" id="teaX">好</button></div>';
 modal(h);closeBtn('teaX');if($('teaEat'))$('teaEat').onclick=function(){var w=W(),r=RCP.filter(function(x){return x.id===w.meal.id})[0];w.pre={bl:w.meal.bl,q:w.meal.q,n:blTxt(r,w.meal.q),dish:w.meal.n};w.meal=null;w.st=w.st||{};w.st.eat=(w.st.eat|0)+1;save();A.sfx('sfx-heal',.6);A.closeModal();hud();A.toast('😋 全隊吃飽了！下一場探險一開始會得到「'+w.pre.n+'」',3200)}}
/* --- 冒險日誌：成就 --- */
var ACH=[['run1','🌱','第一次探險','完成 1 次迷宮探險','runs',1,200],['run10','🥾','熟門熟路','完成 10 次迷宮探險','runs',10,1000],['clear1','🏆','秘林通關','打倒 BOSS 過關 1 次','clears',1,500],['clear5','👑','秘林常勝軍','打倒 BOSS 過關 5 次','clears',5,2000],['clear20','🌟','貓空守護者','打倒 BOSS 過關 20 次','clears',20,6000],
 ['kill100','⚔️','小試身手','累計打倒 100 個敵人','kills',100,500],['kill1000','🗡️','千人斬','累計打倒 1000 個敵人','kills',1000,3000],['chest30','📦','開箱達人','累計打開 30 個寶箱','chests',30,800],
 ['q100','📚','用功的冒險者','累計答對 100 題','qOk',100,1000],['q500','🎓','知識小博士','累計答對 500 題','qOk',500,4000],['perf1','💯','BOSS 題全對','BOSS 戰的題目全部答對 1 次','perfect',1,1500],
 ['tre1','💎','第一件至寶','得到 1 件至寶','tre',1,2000],['tre10','🔱','至寶滿級','把 1 件至寶練到 Lv.10','treMax',10,5000],['gear20','🛡️','裝備收藏家','個人倉庫裡有 20 件裝備','gear',20,1000],
 ['cook1','🍳','小廚師','做出 1 道料理','cook',1,300],['cook10','👨‍🍳','茶館主廚','做出 10 道料理','cook',10,1500],['cookP','✨','優質料理','做出 1 道「優質」的料理','cookP',1,800],['kc50k','💰','小富翁','累計賺到 50000 幻境知識幣','kcAll',50000,3000]];
function statOf(k){var w=W(),s=w.st||{};if(k==='tre')return w.t.length;if(k==='treMax')return w.t.reduce(function(m,q){return Math.max(m,q.lv|0)},0);if(k==='gear')return w.g.length;return s[k]|0}
// 沿用舊成就代號作為唯一領獎憑據。每組三段依目標難度發給銅、銀、金章。
var logGroups=[
 ['adv','秘林探險',[
 ['runs','完成探險','次','run1','run10',[50,'踏遍秘林',5000]],
 ['clears','擊敗首領通關','次','clear1','clear5','clear20'],
 ['chests','打開寶箱','個','chest30',[120,'寶箱獵人',2000],[500,'秘林尋寶王',6000]]]],
 ['arena','實戰歷練',[
 ['kills','擊敗敵人','個','kill100','kill1000',[5000,'秘林戰神',8000]],
 ['elites','擊敗菁英','個',[5,'迎戰強敵',500],[50,'菁英剋星',2000],[250,'勇者無懼',6000]],
 ['hardWins','困難通關','次',[1,'挑戰極限',1000],[5,'登峰造極',3000],[20,'無畏探險家',8000]]]],
 ['quiz','答題學習',[
 ['qOk','答對題目','題','q100','q500',[2000,'知識之星',8000]],
 ['perfect','首領戰全對','次','perf1',[5,'對答如流',3500],[20,'學識淵博',7500]],
 ['studyRuns','單場答對至少 10 題','次',[1,'勤學不倦',500],[10,'學海泛舟',2000],[40,'學習領航員',6000]]]],
 ['hero','裝備收藏',[
 ['tre','持有至寶','件','tre1',[3,'至寶珍藏',3500],[6,'鑑寶名家',7000]],
 ['treMax','至寶最高等級','級',[3,'寶光初現',700],[6,'璀璨寶光',2500],'tre10'],
 ['gear','倉庫裝備','件',[5,'整裝出發',300],'gear20',[40,'武備充足',4500]]]],
 ['class','茶館生活',[
 ['cook','做出料理','道','cook1','cook10',[50,'秘林廚神',4500]],
 ['cookP','做出優質料理','道','cookP',[5,'精益求精',1800],[20,'星級主廚',5000]],
 ['kcAll','探險賺得幻境知識幣','枚',[10000,'積少成多',500],'kc50k',[250000,'富甲秘林',6500]]]]
];
var medalIcons=['🥉','🥈','🥇'],medalMult=[10,15,20];
logGroups.forEach(function(group,i){
 group[2].forEach(function(row){
  row.slice(3).forEach(function(item,t){
   var a=Array.isArray(item)?[row[0]+'_'+item[0],'',item[1],row[1]+' '+item[0]+' '+row[2],row[0],item[0],item[2]]:ACH.find(function(x){return x[0]===item});
   if(Array.isArray(item))ACH.push(a);
   a.group=i;a.tier=t;a[6]*=medalMult[t];
  })
 })
});
function logCounts(w){
 var n=[0,0,0],got=w.ach||[];
 ACH.forEach(function(a){if(got.indexOf(a[0])>=0)n[a.tier]++});
 return n
}
function logPct(n){return n>=12?10:n>=6?5:0}
window.mzLogPct=function(w,tier){return logPct(logCounts(w)[tier])};
function logPrice(w,p){return window.MazeGifts.price(p*(100-window.mzLogPct(w,2))/100,window.MazeGifts.pct(w))}
function openLog(msg,cat,page){
 var w=W(),got=w.ach=Array.isArray(w.ach)?w.ach:[],n=logCounts(w),total=n.reduce(function(a,b){return a+b},0);
 var items=ACH.map(function(a){
  var owned=got.indexOf(a[0])>=0,v=owned?a[5]:Math.min(a[5],statOf(a[4]));
  return {a:a,owned:owned,v:v,ready:!owned&&v>=a[5],ratio:v/a[5]}
 });
 var ready=items.filter(function(x){return x.ready}).length;
 if(cat==null)cat=ready?-1:0;
 var list=items.filter(function(x){return cat===-1?x.ready:x.a.group===cat})
   .sort(function(a,b){return a.owned-b.owned||b.ratio-a.ratio||a.a.tier-b.a.tier});
 var pages=Math.max(1,Math.ceil(list.length/3));
 page=Math.max(0,Math.min(page||0,pages-1));
 var tabs=logGroups.map(function(g,i){
  var arr=items.filter(function(x){return x.a.group===i});
  return '<button data-group="'+i+'" aria-pressed="'+(cat===i)+'"><img src="../ui/medal/cat_'+g[0]+'.webp" alt="">'+g[1]+' '+arr.filter(function(x){return x.owned}).length+'/9'+(arr.some(function(x){return x.ready})?' 🎁':'')+'</button>'
 }).join('');
 var rows=list.slice(page*3,page*3+3).map(function(x){
  var a=x.a;
  return '<article class="'+(x.ready?'claim':!x.owned&&x.ratio>=.8?'near':'')+'"><div><strong>'+medalIcons[a.tier]+' '+a[2]+'</strong><br>'+a[3]+'<br><progress max="'+a[5]+'" value="'+x.v+'"></progress> '+x.v+'/'+a[5]+'</div><button class="teaAc" data-id="'+a[0]+'" '+(x.ready?'':'disabled')+'>'+(x.owned?'✓ 已領取':(x.ready?'領取<br>':'')+'📘 '+a[6])+'</button></article>'
 }).join('');
 var buffs=['戰鬥經驗','探險幻境知識幣','茶館商店'].map(function(label,i){var p=logPct(n[i]);return '<div>'+medalIcons[i]+' '+n[i]+' 枚　'+label+' '+(i===2?'−':'+')+p+'%</div>'}).join('');
 modal(`<style>
 #mbox.logBook{width:min(97vw,150vh);max-width:none;max-height:96vh;padding:0;border:0;background:#fff4cf;color:#41290d;font-size:clamp(15px,2.1vh,30px);overflow:auto;text-align:left}
 #mbox.logBook .logSpread{display:grid;grid-template-columns:44% 56%;background:linear-gradient(90deg,#fff5dbda 41%,#79541b55 44%,#fff5dbda 47%),url(../ui/medal/bg.jpg) center/cover}
 .logSpread section{padding:1em 1.4em;min-width:0}
 .logSpread header,.logSpread footer,.logSpread article{display:flex;align-items:center;justify-content:space-between;gap:.4em}
 .logSpread header{font-size:1.23em;font-weight:bold;color:#24604c}
 .logSpread button{background:#fffae9;color:#53360b;border:2px solid #ad8148;border-radius:.6em;font:inherit;font-weight:bold;padding:.36em .54em;cursor:pointer}
 .logSpread button[aria-pressed=true],.logSpread .claim button,#teaX.logExit{background:#225c4c;color:#fffce8}
 .logSpread button:disabled{cursor:default;border-color:#dbc795;background:#fff8e0}
 .logSpread nav{display:grid;gap:.26em;margin:.6em 0}
 .logSpread nav button{display:flex;align-items:center;gap:.5em}
 .logSpread img{height:2.1em;width:3em;object-fit:contain}
 .logSpread article{padding:.55em;margin:.55em 0;background:#fffbefb0;border:1px solid #c5aa79;border-radius:.65em;line-height:1.45}
 .logSpread article.near,.logSpread article.claim{background:#ffe49e}
 .logSpread progress{width:8em;max-width:52%;accent-color:#38795a}
 .logSpread aside{font-weight:bold;margin:.5em 0;color:#1d6148}
 .logSpread .logRing{display:grid;place-items:center;width:3.5em;height:3.5em;border-radius:50%;background:radial-gradient(closest-side,#fff4d8 78%,transparent 79%),conic-gradient(#197e61 ${total*100/ACH.length}%,#decda7 0);font-size:.8em}
 @media(max-height:590px){#mbox.logBook .logSpread section{padding:.35em .5em}.logSpread nav,.logSpread article,.logSpread aside{margin:.23em 0}.logSpread img{height:1.45em}.logSpread button,.logSpread article{padding:.22em}.logSpread article{line-height:1.2}}
 @media(orientation:portrait){#mbox.logBook .logSpread{grid-template-columns:1fr;background:#fff3d2}.logSpread nav{grid-template-columns:1fr 1fr}.logSpread nav img{display:none}#mbox.logBook{font-size:clamp(15px,1.85vh,23px)}.logSpread section{padding:.45em .55em}.logSpread nav button{padding:.28em}.logSpread article{margin:.32em 0;padding:.4em}}
 </style><div class="logSpread"><section><header>冒險日誌<span class="logRing">${total}/${ACH.length}</span><button data-group="-1" aria-pressed="${cat===-1}">可領 ${ready}</button></header><nav>${tabs}</nav>
 <b>永久加成・同色 6 枚 5%，12 枚 10%</b>${buffs}</section>
 <section><header>${cat===-1?'待領獎章':logGroups[cat][1]}<button class="logExit" id="teaX">合上日誌 ×</button></header>
 <aside>${msg||'幻境知識幣獎勵　🥉 ×10　🥈 ×15　🥇 ×20'}</aside>
 ${rows||'目前沒有待領獎章。'}<footer><button id="logPrev" ${page?'':'disabled'}>◀ 上一頁</button>${page+1} / ${pages}<button id="logNext" ${page+1<pages?'':'disabled'}>下一頁 ▶</button></footer></section></div>`);
 var box=$('mbox');box.classList.add('logBook');
 box.querySelectorAll('[data-group]').forEach(function(b){b.onclick=function(){openLog('',+b.dataset.group)}});
 $('logPrev').onclick=function(){openLog('',cat,page-1)};
 $('logNext').onclick=function(){openLog('',cat,page+1)};
 box.querySelectorAll('.teaAc').forEach(function(b){b.onclick=function(){
  var a=ACH.find(function(x){return x[0]===b.dataset.id});
  if(!a||!box.contains(b)||W()!==w||got.indexOf(a[0])>=0||statOf(a[4])<a[5]||kcBusy)return;
  kcGain(w,a[6],'mzach_'+a[0],'茶館成就 '+a[2],function(){
   if(W()!==w||got.indexOf(a[0])>=0)return;
   got.push(a[0]);A.whLog('成就獎勵',{n:a[2]},'幻境知識幣 +'+a[6]);
   if(A.whStore()===false&&!kcF()){got.pop();kcUndo(w,a[6]);return}
   A.sfx('sfx-level-up',.6);
   if(box.contains(b))openLog(medalIcons[a.tier]+' '+a[2]+'　幻境知識幣 +'+a[6],cat,page)
  })
 }});closeBtn('teaX')
}
/* --- 信箱(老師 12-13「門外有信箱可以收好友寄送的信和物品」) ---
   ● 新信有明顯提示：信箱名牌上有會跳的紅色數字(還沒看的＋有東西還沒領的)，進茶館時再跳一次短提示。
   ● 信存在個人倉庫那一筆(mzt_wh)的 mail：[{id,from,ic,title,body,t,it:{道具:數量},kc:知識幣,read,got}]，只存文字和數字，不放圖片。
   ● 試玩版免登入、不連雲端，所以現在只有「茶館自己寄的信」(歡迎信、探險回來的信、成就信)，每封只寄一次(用 id 認)。
   ● 好友寄信要先能認得「誰是誰」(登入帳號＋雲端)，試玩版還沒開放；做法建議寫在說明文件，等老師決定。
   ● 附件數量都是暫定，等老師定。 */
var MAIL_SYS=[
 ['hello','茶老伯','🍵','歡迎來到冒險者茶館','小英雄，歡迎光臨！\n這裡可以整理倉庫、煮料理、看冒險日誌。信箱會收到給你的信，有附東西的記得按「領取」。\n這兩瓶藥水送你，出發前可以在倉庫勾選帶去探險。',{small:2},0,function(){return true}],
 ['run1','領角鴞商人','🦉','第一次探險辛苦了','咕咕～聽說你剛從秘林回來。\n不管有沒有打贏，願意再試一次的人最厲害。\n這張答題提示卡給你，下次遇到難題可以用。',{hint:1},0,function(s){return (s.runs|0)>=1}],
 ['win1','茶老伯','🍵','恭喜第一次通關','聽說你們把秘林的 BOSS 打倒了！阿伯請你們喝茶。\n這些幻境知識幣拿去買喜歡的東西吧。',null,3000,function(s){return (s.clears|0)>=1}],
 ['upd1218','小英雄GM老師','📮','幻境迷宮更新通知（12 月 18 日）','小英雄，幻境迷宮這幾天更新了這些：\n🎁 寶箱：每個寶箱都會帶出主遊戲資源。幻境知識幣、英雄豪華典藏經驗之書一定有；技能升級書、研磨劑或洗鍊劑各一半機會；極限膠囊 10%。金寶箱抽到的再 +1、彩虹寶箱再 +1～2，每一場每一種最多多拿 3 個（試玩版不會發到主遊戲帳號）。\n👥 預設隊伍改成劍士、木靈使、火法師、神射手；換過的隊伍下次打開也會記住。技能經驗照這場用了幾次來算。\n🙋 從主遊戲進來，不會每次都問暱稱了。\n🍵 茶館：百科全書書架搬到英雄照片牆和出菜窗台中間，書架頁左上角有「返回」；茶館裡的視窗都能按 Esc 關閉；白天晚上都有會動的背景；右下角看得到版本號；做好的料理會在出菜窗台上方發光飄著，點它就能走過去開動；在茶館按 P 可以直接換四位隊員。\n🆕 有新版本時畫面上方會出現通知，按「立即更新」會先幫你存檔，更新完回到原來的地方（戰鬥中要先打完）。\n🌱 選種子時，下面直接看得到會遇到哪些魔物和等級。\n🧑‍🌾 茶農阿伯變得和大家一樣是像素小人，也長高了一點。\n📋 隊伍詳情（P）重新排好：隊友頭像在標題那一排，天賦在爆發下面，狀態在頭像旁邊，裝備說明按「？」看。\n🐉 陰陽師召喚的朱雀、青龍、玄武、白虎會出現在身邊幫忙。\n🐾 動物學家的小動物夥伴直接上場，最多 3 隻一起打。\n🔉 「知識就是力量」的音效變小聲一點。\n⚡ 隊伍詳情（P）有「一鍵自動裝備」，會幫全隊換上包包裡更好的裝備。\n📜 委託做完了卻忘記回去回報，結算時的安慰獎提高到全額報酬的一半。\n💥 蓄力攻擊放出去的聲音換新了：近戰是風壓斬、中程是重魔法彈、遠程是光束。\n⚔ 普攻預設會自動連續攻擊範圍內的敵人（近戰要走到旁邊才會打）；不想要可以到「設定→戰鬥→自動連續普攻」關掉。\n🗺 地圖的 3D 視角先暫停，大家都用 2D。\n防禦耗耐力、高低差攻擊、詠唱經驗、寶箱提示，新手教學關裡有教，可以回去複習喔！',null,0,function(){return true}],
 ['ann1219','小英雄GM老師','📮','給每一位小英雄的一封信：英雄使用權調整＆天賦星盤新規則','親愛的小英雄：\n\n謝謝你這段時間在幻境迷宮裡的每一次冒險。看到大家帶著英雄闖過秘林、一起把 BOSS 打倒，GM 老師真的很開心。\n\n今天想跟你說一個重要的改變：開放測試剛開始時，所有英雄都能直接上場；從現在起，SSR 和 UR 英雄要靠你自己一步一步解鎖。打倒 BOSS 就能拿到「迷宮 SSR 英雄招募卷」，用它把你最想要的那位英雄請進隊伍。\n\n為什麼要這樣改呢？因為每一位英雄都有自己的個性和本領：有人衝在最前面保護大家，有人在後面補血、加護盾，有人專門讓敵人暈眩、睡著。英雄一下子全部擺在眼前時，我們很容易只挑最強的那幾位，反而錯過了其他英雄的有趣之處。\n\n所以 GM 老師想邀請你：多試試不同的 R、SR 英雄，找出最適合你的搭配，摸熟每一招的用法；再朝著心目中的那位 SSR 英雄前進，親手把他解鎖。那份「終於等到你了！」的感動，會是這趟冒險裡最棒的回憶之一。\n\n請放心，你努力的成果都還在：\n🌟 以前練過的英雄，等級、技能等級和天賦階段都完整保存著，重新解鎖後馬上就能用。\n🎟 你拿到的 SSR 招募卷，會一直保留到正式版開放。\n\n天賦星盤也有新規則：你的任何一位英雄每升到 5 級（5、10、15…），就多得到 1 個星點；練越多英雄、練得越高，星點就越多。之前已經點過星盤的小英雄，GM 老師已經幫你免費重置，星點會照你現在英雄的等級重新計算，記得回到星盤重新點亮喔！\n\n每一位英雄都在等你認識他。祝你冒險愉快，我們在秘林裡見！\n\n小英雄GM老師',null,0,function(s){return !!window.__mzPubTrial&&((s.runs|0)>=1||!!W().teaTut)}],
 ['run5','貓空纜車站長','🚡','常客小禮物','你已經出發探險 5 次了，纜車站的大家都認得你囉。\n送你一瓶能量藥水，繼續加油！',{energy:1},0,function(s){return (s.runs|0)>=5}]];
function mailName(k){var o={small:'小補血藥水',big:'大補血藥水',energy:'能量藥水',stamina:'活力果汁',hint:'答題提示卡',feather:'奇蹟復活羽毛'};return o[k]||k}
/* 該寄的信寄出去(每封一次)。回傳這次新寄了幾封 */
function mailSync(){var w=W(),n=0;w.mail=w.mail||[];var s=w.st||{};w.mail.forEach(function(x){if(x.id==='win1'&&!x.got&&(x.kc|0)<3000){x.kc=3000;n++}});   /* ★ T1218ai 老師 12-19：第一次通關信 30→3000；已收到還沒領的舊信也補成 3000 */MAIL_SYS.forEach(function(m){if(w.mail.some(function(x){return x.id===m[0]}))return;var ok=false;try{ok=!!m[7](s)}catch(e){}if(!ok)return;
   w.mail.push({id:m[0],from:m[1],ic:m[2],title:m[3],body:m[4],t:Date.now(),it:m[5]||null,kc:m[6]|0,read:0,got:(m[5]||m[6])?0:1});n++});
  if(w.mail.length>40)w.mail.splice(0,w.mail.length-40);if(n)save();return n}
// 單元代碼與版本固定，更新時只提高該課的版本。信箱現算未讀，不占用四十封附件信的名額。
const courses=[
 ['stars',1,'天賦星盤','stars','從中央的「初始之星」開始，點亮 1 級就能往外走。戰鬥加強攻擊、生存減少傷害、尋寶增加收穫，解謎讓你有更多時間答題。每次升級花 1 星點，每顆最高 5 級。單人探索時，星盤加成會跟著你切換到目前操作的英雄，AI 隊友不會得到加成，想換路線時可以免費重置，取回全部星點。',
 '第一次點亮星盤，要從哪裡開始？',['最外圈','中央的初始之星'],1,'想換另一條路線，該怎麼辦？',['免費重置，拿回星點','刪掉存檔'],0],
 ['basic',1,'第一趟冒險','用方向鍵或搖桿走到發光處，靠近物件後按互動。跳過障礙後跟著小天使前進。'],
 ['skill',1,'詠唱、治療與爆發','看技能上的能量和冷卻時間。詠唱時留意敵人的位置，受傷時換補師幫忙。'],
 ['key',1,'石碑與機關','靠近石碑按互動，讀完線索再操作機關。取得鑰匙後再去找上鎖的門。'],
 ['answers',1,'知識戰','先讀下方題目，再找頭上有正確答案的小怪。複選題要找齊所有正解。'],
 ['level',1,'升級與配點','打倒敵人獲得幻境經驗。每升一級拿到兩點，可依英雄的職責分配。'],
 ['boss',1,'首領與救援','先解開首領的知識護盾再進攻。奇蹟復活羽毛可立即使用，隊友復活後有兩秒保護。'],
 ['lucky',1,'三連答與幸運草','answers','每場三題，連對三題，地圖旁的幸運草就多一層。每層讓小怪、菁英和首領掉落至寶的機率增加 2 個百分點，最多十層。','連對六題，掉落機率增加多少？',['2%','4%','6%'],1,'答錯會影響什麼？',['只中斷連答','清空所有層數'],0],
 ['seed',1,'選難度和題庫','answers','種植前可選簡單、普通或困難。難度越高，敵人和題目也越難。關閉知識戰會少掉答題寶箱。','想多練習答題該怎麼做？',['關閉知識戰','勾選知識戰開關'],1,'想先試低中年級的題目？',['簡單','困難'],0],
 ['collect',1,'採集與帶回茶館','key','靠近食材後按互動，採集完成會放進食材籃。結算時看迷宮倉庫那一欄，試玩版不發主遊戲獎勵。','採集可以得到什麼？',['食材','幻境幣'],0,'試玩時哪些東西可以帶回茶館？',['主遊戲獎勵','迷宮結算帶回的物品'],1],
 ['water',1,'池塘與溪流','basic','跳進茶館左下的水池可以踩水。迷宮溪流有深有淺，靠近瀑布可以聽見水聲，橋上則不會泡水。','想踩出水花，可以跳進哪裡？',['平坦的溪水','瀑布的垂直岩壁'],0,'想調整溪流聲要去哪裡？',['個人倉庫','設定中的環境音'],1],
 ['team',1,'隊友、表情和休息','skill','隊友預設會施放技能，也能用對話提醒你。長按表情可換一句話。坐下休息時全隊每三秒回復一次。','要換表情的話該怎麼做？',['長按表情','連按跳躍'],0,'怎樣讓全隊加快回復？',['衝刺','坐下休息'],1],
 ['growth',1,'探索與升級','level','清完各區再打倒首領，入場 1～30 級約升 3～5 級，31～60 級約升 2～3 級，61～99 級約升 1～2 級。最高 99 級。','怎麼拿到完整的戰鬥經驗？',['只打首領','清完各區再打首領'],1,'打倒的小怪會在原地重生嗎？',['不會','會'],0]
]
function lessonBook(){
 const w=W()
 if(!w.learn||typeof w.learn!=='object'||Array.isArray(w.learn))w.learn={}
 const book=w.learn
 if(!book.initialized){
  book.initialized=1
  if(A.tutDone)for(const c of courses)if(c.length===4&&!book[c[0]])book[c[0]]={v:1,done:1}
  save()
 }
 return book
}
function lessonState(c){
 const s=lessonBook()[c[0]]
 return s?.v===c[1]?s:{v:c[1]}
}
function unreadLessons(){return courses.filter(c=>{const s=lessonState(c);return !s.done&&!s.read})}
/* ★ 12-19 老師：會拿到物品的教學，按鈕旁直接顯示物品圖示＋名稱，讓玩家好發現(目前只有完整新手教學送東西) */
function giftTag(){var g=[];try{g=A.tutGifts?A.tutGifts():[]}catch(e){}return g.length?'<span class="lsGift">🎁 '+g.map(function(x){return '<span>'+x[0]+x[1]+'</span>'}).join('')+'</span>':''}
/* ★ 12-20 老師「小天使教學信，新手教學關卡系列要強制玩家按照順序讀」：新手教學六封(第一趟冒險→詠唱→石碑→知識戰→升級→首領)固定照順序排，
   前一封還沒讀(或還沒完成)的，後面那封鎖住；其他延伸教學要先讀它掛的那一封(courses 第 4 欄)。天賦星盤不受限 */
const LS_SERIES=['basic','skill','key','answers','level','boss']
function lessonSeen(id){const c=courses.find(x=>x[0]===id);if(!c)return true;const s=lessonState(c);return !!(s.read||s.done)}
function lessonLock(c){const i=LS_SERIES.indexOf(c[0]);if(i>0){for(let j=0;j<i;j++)if(!lessonSeen(LS_SERIES[j]))return LS_SERIES[j];return ''}
 if(i<0&&c.length>4&&typeof c[3]==='string'&&c[3]!==c[0]){if(LS_SERIES.includes(c[3])){const k=LS_SERIES.indexOf(c[3]);for(let j=0;j<=k;j++)if(!lessonSeen(LS_SERIES[j]))return LS_SERIES[j]}else if(!lessonSeen(c[3]))return c[3]}
 return ''}
function lessonName(id){const c=courses.find(x=>x[0]===id);return c?c[2]:id}
function lessonList(){
 const ord=[...courses.filter(c=>c[0]==='stars'),...LS_SERIES.map(id=>courses.find(c=>c[0]===id)).filter(Boolean),...courses.filter(c=>c[0]!=='stars'&&!LS_SERIES.includes(c[0]))]
 const items=ord.map(c=>{
  const s=lessonState(c),lk=lessonLock(c),n=LS_SERIES.indexOf(c[0])
  return '<button class="mb" style="text-align:left;width:100%;margin:3px 0'+(lk?';opacity:.55':'')+'" data-lesson="'+c[0]+'"'+(lk?' data-lock="'+lk+'"':'')+'>'+(lk?'🔒 先讀「'+lessonName(lk)+'」':s.done?'✅ 已完成':s.read?'📖 已讀簡介':'🟠 未讀')+'　'+(n>=0?(n+1)+'. ':'')+c[2]+'</button>'
 })
 modal('<h2>'+ANG_H+' 小天使的教學</h2><div class="teaScr" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13em),1fr));gap:3px 8px">'+items.join('')+'</div><div class="row"><button class="mb" id="teaX">回信箱</button><button class="mb pri" id="teaLearn">完整新手教學'+giftTag()+'</button></div>')
 $('teaX').onclick=()=>openMail()
 $('teaLearn').onclick=()=>lessonEnter('full')
 for(const b of $('mbox').querySelectorAll('[data-lesson]'))b.onclick=()=>{if(b.dataset.lock)return A.toast('小天使：要照順序讀喔！先讀「'+lessonName(b.dataset.lock)+'」',2600);lessonPage(courses.find(c=>c[0]===b.dataset.lesson))}
}
function lessonEnter(id){
 if(NET||A.resting||!A.lessonGo)return A.toast('請先結束連線或這趟探索，再開始教學。',2800)
 A.lessonGo(id)
}
function starLesson(c){
 const s=lessonState(c)
 const read=()=>{
  if(s.read||s.done)return true
  const book=lessonBook(),prior=book.stars
  book.stars={v:c[1],read:1}
  if(A.whStore()===false){
   if(prior)book.stars=prior;else delete book.stars
   A.toast('閱讀紀錄尚未儲存，請稍後再試。',2400)
   return false
  }
  mailBadge()
  return true
 }
 modal('<h2>'+ANG_H+' 天賦星盤</h2><div class="teaScr" style="line-height:1.65;text-align:left">'+
  '<p>✧ <b>先點中央</b>　選「初始之星」，再按「點亮」。每顆升到 1 級，就能沿線點下一顆。</p>'+
  '<p>⚔️ <b>戰鬥</b>　增加暴擊機會、強化攻擊。<br>🛡️ <b>生存</b>　減少傷害、提高閃避機會。<br>💎 <b>尋寶</b>　增加寶箱幻境幣、提升優質材料機率。<br>📖 <b>解謎</b>　限時問答多一點時間，答對單選題可額外回能。</p>'+
  '<p>單人探索時，星盤加成會跟著你切換到目前操作的英雄，AI 隊友不會得到加成。每次升級用 1 星點，每顆最高 5 級。「免費重置」可取回全部星點。</p>'+
  '<p>隨時可從茶館上方開啟星盤。實作會儲存配點，選星星查看說明不會扣點。</p>'+
  '<div class="row"><button class="mb" id="teaPractice">'+(s.done?'再練一次':'練習兩題')+'</button><button class="mb pri" id="teaStarsTry">✧ 開啟天賦星盤</button></div></div>'+
  '<div class="row"><button class="mb" id="teaX">'+(s.done||s.read?'返回上一頁':'稍後再看')+'</button>'+(!s.read&&!s.done?'<button class="mb pri" id="teaStarRead">我讀完了</button>':'')+'</div>')
 $('teaX').onclick=lessonList
 if($('teaStarRead'))$('teaStarRead').onclick=()=>{if(read())lessonList()}
 $('teaPractice').onclick=()=>{if(read())lessonPage(c,1)}
 $('teaStarsTry').onclick=()=>{
  if(!window.MazeStars?.open)return A.toast('星盤還在準備中，請稍後再試。',2400)
  if(read())window.MazeStars.open(W(),()=>A.whStore(),modal,()=>starLesson(c))
 }
}
/* ★ T1218aq 老師 12-19：小天使教學頁標題的天使臉改用定稿頭像圖(不用 👼)；練習頁「學習紀錄」改「返回上一頁」 */
const ANG_H='<img src="../muzha-test/img/npc_angel_bust.webp" alt="小天使" style="width:1.6em;height:1.6em;object-fit:contain;vertical-align:-.4em;margin-right:.1em">'
function lessonPage(c,step=0){
 {const lk=lessonLock(c);if(lk){A.toast('小天使：要照順序讀喔！先讀「'+lessonName(lk)+'」',2600);return lessonList()}}
 if(c[0]==='stars'&&!step)return starLesson(c)
 const book=lessonBook(),prior=book[c[0]],s=book[c[0]]=lessonState(c)
 if(prior?.done&&prior.v!==c[1])s.lastCompleted=prior.at||prior.lastCompleted||1
 if(!s.read){s.read=1;save();mailBadge()}
 const practice=c.length>4,i=5+(step-1)*3
 const text=step?c[i]:practice?c[4]:c[3]
 const actions=step?c[i+1].map((label,j)=>'<button class="mb" data-answer="'+j+'">'+label+'</button>').join(''):(practice?'<button class="mb pri" id="teaPractice">'+(s.done?'再練一次':'練習兩題')+'</button>':'')
 modal('<h2>'+ANG_H+' '+c[2]+(step?'　'+step+'/2':'')+'</h2><div class="teaScr"><p style="line-height:1.6">'+text+'</p><div class="row">'+actions+'</div><p id="teaHint" role="status"></p></div><div class="row"><button class="mb" id="teaX">返回上一頁</button><button class="mb pri" id="teaLearn">'+(c[0]==='stars'?'回星盤簡介':'到教學關練習')+'</button></div>')
 $('teaX').onclick=lessonList
 $('teaLearn').onclick=()=>c[0]==='stars'?starLesson(c):lessonEnter(practice?c[3]:c[0])
 if($('teaPractice'))$('teaPractice').onclick=()=>lessonPage(c,1)
 /* ★ 12-20 老師「小天使教學信的練習兩題，答對時也要有打圈正確的反饋」：答對＝按鈕打圈＋⭕ 答對了！＋答對音效，停一下再到下一題；答錯＝打叉＋提示 */
 for(const b of $('mbox').querySelectorAll('[data-answer]'))b.onclick=()=>{
  if(b.dataset.busy)return
  const ok=+b.dataset.answer===c[i+2]
  if(A.quizFb)A.quizFb(b,ok)
  if(!ok){$('teaHint').textContent='再想想看。'+c[4];return}
  for(const x of $('mbox').querySelectorAll('[data-answer]')){x.dataset.busy=1;if(x!==b)x.disabled=true}
  $('teaHint').textContent=''
  setTimeout(()=>{
   if(step===1)return lessonPage(c,2)
   s.done=1;s.at=Date.now();save();lessonList();A.toast('小天使：完成「'+c[2]+'」！',2200)
  },900)
 }
}
function mailNew(){var w=W();return (unreadLessons().length?1:0)+(w.mail||[]).filter(function(x){return !x.read||!x.got}).length}
function mailBadge(){var n=0;try{n=mailNew()}catch(e){}var b=stage&&stage.querySelector('.teaT[data-id="mail"]');if(b){var i=b.querySelector('i.teaBd');if(n){if(!i){i=document.createElement('i');i.className='teaBd';b.appendChild(i)}i.textContent=n>9?'9+':n}else if(i)i.remove()}
  return n}
function mailAtt(x){var a=[];if(x.it)for(var k in x.it)a.push(mailName(k)+' ×'+x.it[k]);if(x.kc)a.push('幻境知識幣 +'+x.kc);return a}
function openMail(msg){mailSync();var w=W(),L=(w.mail||[]).slice().reverse()
 const pending=unreadLessons(),count=pending.length,newStars=pending.some(c=>c[0]==='stars')
 var h='<button class="mb" style="width:100%;text-align:left;margin:4px 0" id="teaLessons">'+ANG_H+' 小天使的教學　'+(newStars?'<b style="display:inline-block;background:#a72313;color:white;border-radius:10px;padding:3px 8px">✧ 天賦星盤未讀</b>　':'')+(count?'🟠 '+count+' 個新單元':'查看與複習')+giftTag()+'</button>'
  L.forEach(function(x){var at=mailAtt(x),nw=!x.read;h+='<div class="bagR teaMl" data-id="'+x.id+'" style="cursor:pointer;'+(nw?'border-color:#d99a12;background:#fff3c4':x.got?'opacity:.75':'')+'"><span class="bi" style="font-size:26px">'+A.esc(x.ic||'✉️')+'</span><div style="flex:1;min-width:0"><b>'+(nw?'<span style="color:#d0342c">●</span> ':'')+A.esc(x.title)+'</b><small style="display:block">'+A.esc(x.from)+(at.length?'　🎁 '+A.esc(at.join('、'))+(x.got?'（已領）':''):'')+'</small></div><span style="font-weight:800;color:#8a6a2a">'+(nw?'新':'')+'</span></div>'});
  modal('<h2>📮 信箱</h2><p style="margin:2px 0 6px">點一封信打開來看。有 🎁 的信記得領取。</p>'+(msg?'<p style="color:#2e7d32;font-weight:700;margin:2px 0">'+msg+'</p>':'')+'<div class="teaScr" style="text-align:left">'+(h||'<p style="text-align:center;color:#668">信箱是空的</p>')+'</div><p style="color:#668;font-size:13px;margin:6px 0 0">👫 好友寄信：試玩版還沒開放（要先能認得好友是誰）。</p><div class="row"><button class="mb pri" id="teaX">關上信箱</button></div>');
  [].forEach.call($('mbox').querySelectorAll('.teaMl'),function(b){b.onclick=function(){mailRead(b.dataset.id)}});closeBtn('teaX',mailBadge);$('teaLessons').onclick=lessonList;mailBadge()}
function mailRead(id){var w=W(),x=(w.mail||[]).filter(function(q){return q.id===id})[0];if(!x)return openMail();if(!x.read){x.read=1;save()}var at=mailAtt(x);
  modal('<h2>'+A.esc(x.ic||'✉️')+' '+A.esc(x.title)+'</h2><div style="text-align:left;background:#fffaf0;border:2px solid #e8d7a8;border-radius:12px;padding:10px 14px;line-height:1.7;white-space:pre-line;max-height:40vh;overflow:auto">'+A.esc(x.body)+'\n\n<span style="display:block;text-align:right;font-weight:800">'+A.esc(x.from)+'</span></div>'
   +(at.length?'<p style="margin:8px 0 0;font-weight:800">🎁 '+A.esc(at.join('、'))+(x.got?'　<span style="color:#2e7d32">✔ 已領</span>':'')+'</p>':'')
   +'<div class="row">'+(at.length&&!x.got?'<button class="mb pri" id="teaGet">領取</button>':'')+'<button class="mb" id="teaX">回信箱</button></div>');
  var g=$('teaGet');if(g)g.onclick=function(){var r=mailGet(id);A.sfx(r?'sfx-reward-use':'sfx-sel',.6);openMail(r?'🎁 已領取：'+r:'')};$('teaX').onclick=function(){openMail()};mailBadge()}
/* 領附件：道具放進個人倉庫、知識幣直接加；每封只能領一次 */
function mailGet(id){var w=W(),x=(w.mail||[]).filter(function(q){return q.id===id})[0];if(!x||x.got)return '';var at=mailAtt(x);
  if(kcF()&&x.kc){/* 正式模式：信裡有知識幣就先請主遊戲入帳(每封信一個領取記號)，成功才標成已領 */kcGain(w,x.kc|0,'mzmail_'+id,'茶館信箱 '+x.title,function(){var w=W(),y=(w.mail||[]).filter(function(q){return q.id===id})[0];if(!y||y.got)return;y.got=1;y.read=1;if(y.it)for(var k in y.it)w.i[k]=(w.i[k]|0)+(y.it[k]|0);A.whLog('信箱領取',{n:y.title},at.join('、'));save();hud();A.sfx('sfx-reward-use',.6);openMail('🎁 已領取：'+at.join('、'))});return ''}
  var T=x.kc?kcG():null;if(T&&kcFull(T,x.kc|0))return '';
  x.got=1;x.read=1;if(x.it)for(var k in x.it)w.i[k]=Math.min(99,(w.i[k]|0)+(x.it[k]|0));if(T){T.add(x.kc|0,'etc','茶館信箱');T.flush(1800)}else if(x.kc)w.kc=(w.kc|0)+(x.kc|0);
  A.whLog('信箱領取',{n:x.title},at.join('、'));save();hud();return at.join('、')}
/* ---------- 第一次來：茶老伯帶著看一圈(全畫面變暗、亮圈和手指指到位置) ---------- */
var TUT=[[null,'歡迎來到<b>冒險者茶館</b>！我是茶老伯。進迷宮探險之前，大家都先在這裡準備。我帶你看一圈！'],
 ['shop','這裡是我的<b>櫃台</b>。用幻境知識幣可以買補血藥水、提示卡，還有做料理的食材。'],['forge','個人倉庫右下方、欄杆旁的<b>工作台</b>可以鑲嵌技能寶石，也能把裝備<b>研磨</b>（數值變高）、<b>洗鍊</b>（換一條詞條），或把三件一樣品質的裝備<b>融合</b>成一件新的。這些都要在茶館完成。'],['stove','<b>爐灶</b>可以做料理。備料、烹調、起鍋都要抓準金色甜蜜點，三次命中兩次就能做出效果多 50% 的優質料理！'],
 ['meal','料理做好會放在<b>出菜窗台</b>。全隊吃了，下一場探險一開始就多一個祝福。'],['wh','<b>個人倉庫</b>有 100 格，探險帶回來的裝備、道具、至寶和幻境知識幣都放這裡，也在這裡決定誰穿什麼、帶什麼去。'],
 ['log','書桌上的<b>冒險日誌</b>記著你的成就，完成目標可以領幻境知識幣。'],['dex','牆上是<b>英雄照片牆</b>，可以選英雄圖鑑或魔物圖鑑。'],
 ['mail','門外的<b>信箱</b>之後可以收好友寄來的信和物品。'],['exit','準備好了，就從這條路<b>出發去迷宮</b>：選好隊伍、全員準備好，再種下種子就能開始。祝你們探險順利！']];
/* ★ 12-14 老師：「所有進遊戲到茶館看完介紹後，就會有劇情對白出現傲驕小天使(老伯看不到小天使)帶玩家進入教學關。教學關完成才能解鎖連線遊玩功能和種樹功能。」
   茶老伯導覽看完(或之前看過了但教學關還沒過)→ 小天使飄到玩家旁邊講幾句 → 最後一句只有一個鈕，按了就離開茶館進教學關。教學關過了就不再出現。
   小天使用老師 12-14 定稿的圖(「就是他，以後所有小天使說話或功能出現都要使用」)：飄浮 npc_angel_fly.webp 四格、頭像 npc_angel_bust.webp。連線大廳(NET)不出現：沒過教學關本來就進不了連線。 */
var ANG=['喂——你！對，就是你，<b>{n}</b>。看這邊啦！','我是<b>小天使</b>。先說好，茶老伯<b>看不到我</b>，你不用跟他介紹，他只會以為你在跟空氣講話。','哼，我才不是特地來接你的，只是……剛好路過而已！','你什麼都還不會就想進迷宮？太亂來了。先跟我去<b>教學關</b>練一練。','教學關過了，才能<b>跟朋友連線</b>、才能<b>種幻境種子</b>。……走啦，別讓我等！'];
function angNeed(){try{return !NET&&A.tutDone===false&&!!A.tutGo}catch(e){return false}}
/* ★ 12-14 老師：「茶館的小天使新手教學不要重複出現」。以前沒有「看過了」的記號：只要教學關還沒過，每次進茶館(重新整理、從教學關中途回來、從主遊戲再點進來)都會整段再跳一次，而且只有「跟小天使走」一條路。
   現在跟茶老伯導覽(teaTut)同一個做法：第一句一出現就在個人倉庫那一筆存檔記 teaAng=1(只存一個數字；存檔跟著帳號，沒登入就跟著這台裝置)，之後不再自動出現；
   對白多一個「先等一下」可以關掉；想再看：到櫃台按「找小天使去教學關」(angAsk)。走到門口出發時，教學關沒過一樣會先進教學關，不會因為跳過就卡住。 */
function angSeen(){try{return !!W().teaAng}catch(e){return false}}
function angTry(ms){if(!angNeed()||angSeen()){setTimeout(gemWelcome,ms||0);return}setTimeout(function(){if(open&&!tutOn&&!modalOn()&&angNeed()&&!angSeen())angStep(0)},ms||0)}
function angAsk(){if(A.resting||NET||!A.tutGo||tutOn)return false;angStep(0);return true}
function angEnd(){tutI=-1;var m=$('teaMask');m.style.display='none';m.classList.remove('ang');tutOn=false}
function angStep(i){var m=$('teaMask'),ho=$('teaHole'),hd=$('teaHand'),tk=$('teaTalk'),f=$('teaAngF'),NM=window.__mzName;
 if(i>=ANG.length){angEnd();open=false;roomOff();cancelAnimationFrame(raf);el.style.display='none';bgmStop();wsOff();vidStop();dynOff();done=null;try{A.tutGo()}catch(e){}return}
 try{var w0=W();if(!w0.teaAng){w0.teaAng=1;save()}}catch(e){}
 $('teaSk').onclick=function(){angEnd();A.toast('小天使：哼，那我先去旁邊等。想找我，到櫃台按「找小天使去教學關」',3200)};
 tutOn=true;tutI=-1;tgt=null;pend=null;keys={};stand();m.style.display='block';m.classList.add('ang');ho.style.borderRadius='50%';ho.style.display='';ho.style.width=ho.style.height='0px';ho.style.left=P.x+'%';ho.style.top=(P.y-8)+'%';hd.style.display='none';
 f.style.left=Math.max(8,Math.min(92,P.x+7))+'%';f.style.top=Math.max(12,P.y-17)+'%';f.classList.remove('pop');void f.offsetWidth;f.classList.add('pop');
 $('teaAngI').querySelector('img').src='../muzha-test/img/'+['angel_wow_m','npc_angel_bust','angel_pout_m','angel_worry_m','angel_joy_m'][i]+'.webp';
 tk.style.top=P.y>55?'8%':'';tk.style.bottom=P.y>55?'':'6%';$('teaTx').innerHTML='<b>小天使</b>（'+(i+1)+'/'+ANG.length+'）<br>'+ANG[i].replace('{n}',A.esc((NM&&NM.get())||'冒險者'));
 $('teaNx').textContent=i===ANG.length-1?'跟小天使走 ▶':'下一步';$('teaNx').onclick=function(){if(i===ANG.length-1)A.sfx('sfx-reward-use',.4);angStep(i+1)}}   /* 老師 12-14「音效 2～13照建議」：小天使對白每按下一步不響，只留最後一句一聲 */
var tutI=-1;
/* 導覽光圈：框住「目標物圖片＋它的名牌」——拿設施圖片範圍(spot.o)和名牌在畫面上的實際矩形取聯集，再加一點邊；不寫死像素，視窗大小改變、進出全螢幕會重算(fit → tutPos)。
   手指指向目標物(放在光圈正上方，上面放不下就改放下方往上指)。對話框放在光圈的另一側，而且不蓋到光圈、手指、茶老伯的臉。 */
function tutPos(){if(!tutOn||tutI<0||tutI>=TUT.length)return;var ho=$('teaHole'),hd=$('teaHand'),tk=$('teaTalk'),s=TUT[tutI][0]?spotById(TUT[tutI][0]):null,r=stage.getBoundingClientRect(),Wp=r.width,Hp=r.height,tz=Math.max(1,Math.min(2.4,Wp/1080)),box=null,hr=null;
 if(s){var o=s.o||[s.x-6,s.y-12,s.x+6,s.y+2],x0=o[0]/100*Wp,y0=o[1]/100*Hp,x1=o[2]/100*Wp,y1=o[3]/100*Hp,lb=stage.querySelector('.teaT[data-id="'+s.id+'"]');if(room){const a=point(o[0],o[1]),b=point(o[2],o[3]);x0=a[0]*Wp/100;y0=a[1]*Hp/100;x1=b[0]*Wp/100;y1=b[1]*Hp/100}
  if(lb&&lb.style.display!=='none'){var q=lb.getBoundingClientRect();if(q.width>0){x0=Math.min(x0,q.left-r.left);y0=Math.min(y0,q.top-r.top);x1=Math.max(x1,q.right-r.left);y1=Math.max(y1,q.bottom-r.top)}}
  if(s.id==='mail'){var bd=$('teaMailBd')||stage.querySelector('.teaT[data-id="mail"] .teaBd');if(bd&&bd.getClientRects().length){var q2=bd.getBoundingClientRect();x0=Math.min(x0,q2.left-r.left);y0=Math.min(y0,q2.top-r.top);x1=Math.max(x1,q2.right-r.left);y1=Math.max(y1,q2.bottom-r.top)}}
  var pad=Math.round(10*tz);x0=Math.max(3,x0-pad);y0=Math.max(3,y0-pad);x1=Math.min(Wp-3,x1+pad);y1=Math.min(Hp-3,y1+pad);box=[x0,y0,x1,y1];
  ho.style.display='';ho.style.left=x0+'px';ho.style.top=y0+'px';ho.style.width=(x1-x0)+'px';ho.style.height=(y1-y0)+'px';ho.style.borderRadius=Math.round(22*tz)+'px';
  var hs=40*tz,ox=Math.max(hs/2,Math.min(Wp-hs/2,(o[0]+o[2])/200*Wp)),HU=y0-hs*1.45>=2?[ox-hs/2,y0-hs*1.45,ox+hs/2,y0]:null,HD=y1+hs*1.5<=Hp-2?[ox-hs/2,y1,ox+hs/2,y1+hs*1.5]:null,my=(y0+y1)/2,HL=x0-hs*1.4>=2?[x0-hs*1.4,my-hs*.7,x0,my+hs*.7]:null,HR=x1+hs*1.4<=Wp-2?[x1,my-hs*.7,x1+hs*1.4,my+hs*.7]:null}
 else{ho.style.display='';ho.style.width=ho.style.height='0px';ho.style.left='50%';ho.style.top='40%';hd.style.display='none'}
 /* 對話框：先試光圈的另一側，再試其他高度；手指先試「在上面往下指」，放不下或會被對話框蓋到就改「在下面往上指」。挑第一組不蓋到光圈、手指、茶老伯臉的 */
 tk.style.bottom='';var th=tk.offsetHeight||90,tw=tk.offsetWidth||Wp*.9,tl=(Wp-tw)/2,k=stage._k||1,ns=(CFG.npc.s||1),nx=CFG.npc.x/100*Wp,ny=CFG.npc.y/100*Hp,face=[nx-30*k*ns,ny-92*k*ns,nx+30*k*ns,ny-26*k*ns];
 var cy=box?(box[1]+box[3])/2:Hp*.3,T=[Hp-th-Hp*.06,Hp*.08,Hp*.42,Hp*.62,Hp*.24,Hp*.3,Hp*.35,Hp*.5,Hp*.56,Hp*.14,Hp*.7,Hp*.02],ord=cy>Hp*.5?[1,2,4,5,6,9,11,7,0,3,8,10]:[0,3,10,8,7,2,6,5,4,1,9,11],best=null,bs=1e9,bh=null;
 (s?[HU,HD,HL,HR].filter(function(x){return x}):[null]).concat(s&&!HU&&!HD&&!HL&&!HR?[null]:[]).forEach(function(H,hn){ord.forEach(function(ix){var t=Math.max(4,Math.min(Hp-th-4,T[ix])),R=[tl,t,tl+tw,t+th],sc=hn*.2;[box,H,face].forEach(function(b,n){if(b&&hit(R,b)){var ov=(Math.min(R[2],b[2])-Math.max(R[0],b[0]))*(Math.min(R[3],b[3])-Math.max(R[1],b[1]));sc+=ov*(n===0?5:n===2?2:1)}});if(sc<bs-.5){bs=sc;best=t;bh=H}})});
 if(s){if(bh){hd.style.display='';hd.textContent=bh===HU?'👇':bh===HD?'👆':bh===HL?'👉':'👈';hd.style.left=(bh===HL||bh===HR?(bh[0]+bh[2])/2:ox)+'px';hd.style.top=(bh===HU?bh[1]:bh===HD?bh[1]+hs*.15:bh[1]+hs*.1)+'px'}else hd.style.display='none'}
 tk.style.top=best+'px'}
function tutStep(i){var m=$('teaMask'),tk=$('teaTalk');if(i>=TUT.length){m.style.display='none';tutOn=false;tutI=-1;var w=W();w.teaTut=1;save();angTry(300);return}
 /* ★ 老師 12-14：「確認茶屋引導只出現首次第一次，之後不再出現(留記錄)茶屋老伯對話可以再選『重新介紹這間茶館』。」
    導覽一開始就記下「看過了」(只存一個數字在倉庫存檔)，看到一半離開也不會再自動跳出來；想再看到櫃台按「重新介紹這間茶館」 */
 {var w0=W();if(!w0.teaTut){w0.teaTut=1;save()}}
 tutOn=true;tutI=i;m.style.display='block';m.classList.remove('ang');tk.querySelector('img').src='img/o_farmer.webp';$('teaTx').innerHTML='<b>茶老伯</b>（'+(i+1)+'/'+TUT.length+'）<br>'+TUT[i][1];
 $('teaNx').textContent=i===TUT.length-1?'知道了！':'下一步';$('teaNx').onclick=function(){if(i===TUT.length-1)A.sfx('sfx-reward-use',.4);tutStep(i+1)};   /* 老師 12-14：「茶館教學時移除那個介紹完一個就發出的音效。」只留整段導覽結束那一聲 */
 try{layLabels()}catch(e){}tutPos();setTimeout(tutPos,420)}
/* ---------- 對外 ---------- */
window.__mzTeaCfgSpot=function(id){return spotById(id)};
/* ★ 12-20 老師「更改操控快捷鍵時遊戲中所有相對應的快捷鍵也要同步修改」：茶館按鈕角標(天賦星盤、坐下、翻滾、跳)照目前設定；接手把時坐下/跳顯示手把鍵 */
function KL(id){try{return typeof kmLabel==='function'?kmLabel(kmCur(id)):''}catch(e){return ''}}
function keyRefresh(){var L=function(id,pad){try{return window.__mzKeyLbl?window.__mzKeyLbl(id,pad):''}catch(e){return ''}},t=function(sel,v){var e=document.querySelector(sel);if(e&&v&&e.textContent!==v)e.textContent=v};
 t('#teaStars small',L('atk',false));t('#teaSitB i',L('sit'));t('#teaRollB i',L('roll',false));t('#teaJmpB i',L('jump'));try{if(open)hud()}catch(e){}}
window.__mzTea={keyRefresh:keyRefresh,hudRe:function(){if(open){hud();var b=$('teaShopBalance');if(b)b.textContent=kcTxt(W())}},
 helpRefresh:function(){var h=$('teaHelp');if(h&&open&&!(NET&&NET.note&&NET.note()))h.textContent=helpTxt()},
 kcGain:function(w,n,id,why,done){kcGain(w,n,id,why,done)},   /* ★ T1218an 倉庫賣出用 */
 hide:teaHide,_W:function(){return W()},_meal:function(){mealFloat()},isLinked:()=>!!NET,tutOn:function(){return !!tutOn},mailNew:function(){return mailNew()},_mailSync:function(){var n=mailSync();mailBadge();return n},
 /* 自己角色頭頂在畫面上的位置(表情泡泡用) */
 emoteCenter:function(){var c=open&&chars[0];if(!c||!c.el)return null;var r=c.el.getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.55}},
 headPos:function(who){if(!open)return null;var c=chars[0];if(who!=null&&who!=='me'){c=PEER[String(who).replace(/^s/,'')];if(!c||!c.el)return null}if(!c)return null;var r=c.el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height*.2}},
 open:function(cb){A=window.__mzTeaApi;if(!A){if(cb)cb();return}if(!el)build();try{window.MZSocial&&window.MZSocial.boot()}catch(e){}done=cb;open=true;el.style.display='flex';setTimeout(function(){try{accPaint()}catch(er){}},1500);fit();var hr=new Date().getHours();night=hr>=18||hr<6;var r=Math.random();weather=r<.6?'sun':r<.85?'rain':'fog';
   if(window.__mzTeaForce){if(window.__mzTeaForce.night!=null)night=!!window.__mzTeaForce.night;if(window.__mzTeaForce.weather)weather=window.__mzTeaForce.weather}
   teaElapsed=teaNext=HOP=0;P={x:50,y:91,dir:1,face:1,mv:0,sit:null};outSt=false;teamT=0;teamH='';if($('teaTeam')){$('teaTeam').style.display='none';$('teaTeam').innerHTML=''}trail=[];tgt=null;pend=null;near=null;keys={};bgOk=false;$('teaBg').style.display='none';try{mailSync()}catch(e){}paint();try{var mn=mailNew();if(mn&&W().teaTut)setTimeout(function(){if(open&&!tutOn)A.toast('📮 信箱有 '+mn+' 封新信，到門口的紅色信箱看看',2600)},900)}catch(e){}$('teaBg').src=night?CFG.bg.night:CFG.bg.day;roomOff();alignRoom();roomMode(true)
   last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);nmPaint();var tour=function(){if(A.resting||!NET&&A.sv?.()?.quick)return;if(!NET&&annPop(tour))return;if(!W().teaTut&&!NET)setTimeout(function(){if(open&&!NET)tutStep(0)},500);else angTry(700)};
   /* ★ 12-14 老師：「首次進入茶館時老伯會問玩家怎麼稱呼，只能從兩組形容詞+名詞組合」——還沒取過稱呼就先問(取名視窗貼在畫面下方，不蓋住老伯的臉)，取完才接導覽 */
   var NM=window.__mzName;if(NM&&(!NM.get()||NM.welcome?.()))setTimeout(function(){if(!open)return;NM.ask(function(){nmPaint();teamDraw();if(open)A.toast('🍵 歡迎你，'+NM.get()+'！',2200);tour()})},450);else tour()},
 /* 連線大廳接口(mp.js 用)：net(o) 開關大廳模式，o={hero,go(走出門口?),roster(),note()}；peer(座位,英雄,暱稱,封包) 更新別人的位置，封包給 null＝這個人不在茶館了 */
 net:function(o){NET=o||null;if(!NET){for(var s in PEER)peerDel(s);teamDraw();LT=null;nearP=null}else if(NET.actOn){try{NET.actOn(ltOnAct);ltOnAct(NET.act(),[])}catch(e){}}},
 peer:function(seat,k,name,d){seat=String(seat);if(d==null){peerDel(seat);return}var a=String(d).split(','),x=+a[0]/10,y=+a[1]/10;if(!(x>=0&&x<=100&&y>=0&&y<=100))return;var p=PEER[seat];if(!p)p=PEER[seat]={x:x,y:y,el:null,seat:seat};p.k=k;p.name=name;p.tx=x;p.ty=y;p.dir=+a[2]|0;p.a8=p.dir>=10?(p.dir-10)&7:null;if(p.dir>=10)p.dir=0;p.face=+a[3]?1:-1;p.mv=+a[4]?1:0;var si=+a[5]|0;p.sit=si>=1&&si<=CFG.chairs.length?si:0;p.zz=si===99?1:0;if(si===98){if(!p.hopOn)p.hopT=HOP_T;p.hopOn=1}else p.hopOn=0},
 pkt:function(){var si=P.sit?(P.sit.floor?99:(+String(P.sit.id).slice(5)+1)):HOP>0?98:0;return Math.round(P.x*10)+','+Math.round(P.y*10)+','+(P.sit?(P.sit.floor?10+(P.sit.a8&7):0):P.dir)+','+(P.face>0?1:0)+','+(P.mv?1:0)+','+si},
 out:function(){return outSt},netOn:function(){return !!NET},exit:function(){if(open)leave()},
 /* 從編組畫面回茶館：站回門內 */
 comeIn:function(){P.x=50;P.y=89;P.dir=1;P.sit=null;tgt=null;pend=null;outSt=false;trail=[]},
 isOpen:function(){return open},leave:leave,
 syncLeader:function(){
  if(!open||NET||A.resting||!chars[0])return;
  var c=chars[0],k=soloTeam()[0];
  if(k===c.k)return;
  c.k=k;c.el.style.backgroundImage='url('+A.img(k,'walk')+')';c.el.style.backgroundSize='';c._sh=null;c._bk=null;sitOk(k);teamDraw();hud()
 },refresh:function(){if(open){paint();alignRoom();hud()}},
 /* 探險開始：吃過料理的話，把祝福交給迷宮(回傳 {bl,q,n,dish} 或 null，並從存檔拿掉) */
 takePre:function(){var a=window.__mzTeaApi;if(!a)return null;var w=a.wh(),p=w.pre||null;if(p){w.pre=null;a.whStore()}return p},
 /* 探險結束：累計成就用的統計 */
 stat:function(o){var a=window.__mzTeaApi;if(!a)return;var w=a.wh(),s=w.st=w.st||{};['runs','clears','kills','chests','qOk','perfect','kcAll','elites','hardWins','studyRuns'].forEach(function(k){s[k]=(s[k]|0)+(o[k]|0)})},
 _cw:function(x,y){return canWalk(x,y)},_nch:function(){return chars.length},
 _gmPub:function(){return gmAllowed()},
 _acc:function(){var u=accUser(),b=$('teaAcc'),g=$('teaGm');return {user:!!u,gm:ACC.gm,flag:accFlag(),net:!!window.MZNet,acc:b&&b.style.display!=='none'?b.textContent:null,gmBtn:!!g&&g.style.display!=='none'}},
 _dbg:function(){return {q:A?A.q:null,dyn:$('teaDyn')?$('teaDyn').children.length:0,npcY:CFG.npc.y,vid:vid?{shown:vid.classList.contains('on'),src:vid.getAttribute('src'),t:vid.currentTime,paused:vid.paused,w:vid.videoWidth,drop:(vid.getVideoPlaybackQuality?vid.getVideoPlaybackQuality().droppedVideoFrames:-1),tot:(vid.getVideoPlaybackQuality?vid.getVideoPlaybackQuality().totalVideoFrames:-1)}:null,vidOk:open?vidOk():null,bgm:{st:BG.st,on:!!BG.src,v:Math.round(bgmV*100)/100,a:BG.a,b:BG.b,len:BG.buf?BG.buf.duration:0},P:P,near:near&&near.id,out:outSt,net:!!NET,peers:Object.keys(PEER).map(function(s){var p=PEER[s];return {seat:+s,k:p.k,name:p.name,x:Math.round(p.x*10)/10,y:Math.round(p.y*10)/10,sit:p.sit,el:!!(p.el&&p.el.isConnected)}}),team:[].map.call(document.querySelectorAll('#teaTeam .tr'),function(e){return e.textContent}),open:open,night:night,weather:weather,tut:tutOn,bgOk:bgOk,chars:chars.length,animals:animals.map(function(a){return [a.x,a.y]}),CFG:CFG}},
 _lay:function(){layLabels();var R=function(e){var r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]},sh=function(r,d){return [r[0]+d,r[1]+d,r[2]-d,r[3]-d]},L=[].slice.call(stage.querySelectorAll('.teaT')).filter(function(b){return b.style.display!=='none'}),bad=[],k=stage._k||1;
   var cs=chars.map(function(c){var r=R(c.el);return [r[0]+20*k,r[1]+10*k,r[2]-20*k,r[3]-4*k]}),np=R($('teaNpc'));np=[np[0]+18*k,np[1]+4*k,np[2]-18*k,np[1]+(np[3]-np[1])*.66];var hud=[].slice.call($('teaHud').children).filter(function(e){return e.style.display!=='none'}).map(R),sr=R(stage);
   L.forEach(function(b,i){var r=sh(R(b),1);if(cs.some(function(q){return hit(r,q)}))bad.push(b.dataset.id+'蓋到小人');if(hit(r,np))bad.push(b.dataset.id+'蓋到茶老伯');if(hud.some(function(q){return hit(r,q)}))bad.push(b.dataset.id+'蓋到上方資訊');if(r[0]<sr[0]-1||r[2]>sr[2]+1||r[1]<sr[1]-1||r[3]>sr[3]+1)bad.push(b.dataset.id+'超出畫面');L.forEach(function(c,j){if(j>i&&hit(r,sh(R(c),1)))bad.push(b.dataset.id+'壓到'+c.dataset.id)})});
   return {bad:bad,n:L.length,far:L.filter(function(b){return b.classList.contains('far')}).map(function(b){return [b.offsetWidth,getComputedStyle(b.querySelector('span')).display]}),on:L.filter(function(b){return b.classList.contains('on')}).map(function(b){return b.dataset.id+':'+b.offsetWidth+'x'+b.offsetHeight})}},
 _go:function(id){var s=spotById(id);if(s){P.x=s.x;P.y=s.y+(s.chair?0:1);act(s)}},_tp:function(x,y){P.x=x;P.y=y;tgt=null},_chair:function(v){CHAIR_ON=!!v},_sit:function(){return {ok:SITOK,a8:P.a8,sit:P.sit?{floor:!!P.sit.floor,a8:sitA8(P.sit,P.face)}:null,sh:chars[0]&&chars[0]._sh,bp:chars[0]&&chars[0].el.style.backgroundPosition,cls:chars[0]&&chars[0].el.className}},_ws:function(){return {n:document.querySelectorAll('.teaWs').length,st:WS.st,v:+WS.v.toFixed(3),w:+WS.w.toFixed(3),near:wsNear(),on:!!WS.src}},_tap:function(x,y){tgt={x:x,y:y}},_canWalk:canWalk,_hole:function(){var h=$('teaHole'),t=$('teaTalk'),d=$('teaHand'),R=function(e){var q=e.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom]};return {i:tutI,hole:R(h),talk:R(t),hand:d.style.display==='none'?null:R(d)}},_tutEnd:function(){if($('teaMask').classList.contains('ang'))return;tutStep(99)},_ang:function(){var m=$('teaMask');return m&&m.style.display==='block'&&m.classList.contains('ang')?$('teaTx').textContent:null},_angEnd:angEnd,_angAsk:angAsk,_angSeen:angSeen
};
})();
