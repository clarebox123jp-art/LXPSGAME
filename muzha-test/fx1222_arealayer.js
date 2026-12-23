/* ★ Codex 12-22 fxArea 幻境範圍演出層(280 項：占星師 7、英雄招式 70、英雄配方 180、敵方與場景 23)。
   來源 E:/LXPS_codex/fxArea 的 astro.js/heroes.js/recipes.js/enemies.js 原樣合併(包在沙盒裡，不汙染 window.heroes/enemies 等全域名)。
   每筆 draw(ctx, 進度0～1, 半徑, 低效能)，原點＝施法範圍中心。遊戲端(game.html fxaDraw)只換 area 的畫面，判定、數值都不動。
   對外：window.FXA1222 = {has(id), draw(ctx,id,t,r,low), fallback(id)} */
(function(){
const SB={};
(function(window){
;/* ---- astro.js(Codex fxArea 原樣) ---- */
(()=>{
const {sin,cos,PI}=Math,T=2*PI,cache=new Map()
function glow(c,x,y,r,color,a,h=r){
 if(!(a>0&&r>0&&h>0))return
 let s=cache.get(color)
 if(!s){s=document.createElement('canvas');s.width=s.height=96;let q=s.getContext('2d'),g=q.createRadialGradient(48,48,0,48,48,48);for(let [i,v] of [[0,1],[.18,.63],[.53,.15],[1,0]])g.addColorStop(i,color+Math.round(v*255).toString(16).padStart(2,'0'));q.fillStyle=g;q.fillRect(0,0,96,96);if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(color,s)}
 c.save();c.globalAlpha*=Math.min(a,1);c.drawImage(s,x-r,y-h,2*r,2*h);c.restore()
}
function star(c,x,y,r,color,a){if(!(r>0&&a>0))return;glow(c,x,y,r*3,color,.68*a);c.save();c.translate(x,y);c.scale(r,r*1.42);c.globalAlpha*=Math.min(a,1);c.fillStyle=color;c.beginPath();c.moveTo(0,-1);for(let i=0;i<4;i++){c.quadraticCurveTo(.08,-.09,1,0);c.rotate(PI/2)}c.fill();c.restore()}
function ribbon(c,p,w,color,a){if(p.length<2||!(a>0))return;let A=[],B=[]
 p.forEach(([x,y],i)=>{let [u,v]=p[i-1]||p[i],[l,m]=p[i+1]||p[i],f=(p.length===2?(i?0:1):sin(i*PI/(p.length-1))**.74)*w*.5/(Math.hypot(l-u,m-v)||1);A.push([x-(m-v)*f,y+(l-u)*f]);B.push([x+(m-v)*f,y-(l-u)*f])});c.save();c.globalAlpha*=Math.min(a,1);c.fillStyle=color;c.beginPath();for(let pt of A.concat(B.reverse()))c.lineTo(...pt);c.fill();c.restore()}
window.V={glow,ribbon,star}
const sets=[
['太陽 · 回血','#ffb736','#fff6ad'],['星星 · 護盾','#95aaff','#a0faff'],['高塔 · 範圍傷害','#be87ff','#ffe7a5'],['命運之輪 · 能量 +3','#52cfff','#ffdc87'],['魔術師 · 道具','#e480ff','#ffdc82'],['轉禍為福','#ff5578','#76e9ff'],['星空祝福','#876dff','#75faff']]
window.astro=sets.map(([name,C,H],k)=>({id:'astro.'+(k<5?'s1.'+k:k===5?'s2':'bu'),name:'占星師・'+(k<5?'命運塔羅牌 · ':'')+name,line:[5375,5376,5377,5378,5379,5381,5382][k],draw(c,t,r,low){
 const a=sin(PI*t)**.72,b=1-(1-t)**3,N=low?20:48,W='#fffcea',arc=(f,w,col,alpha)=>ribbon(c,Array.from({length:N+1},(_,i)=>f(i/N)),w,col,alpha)
 c.save();c.scale(r/135,r/135);c.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){let u=t*(k===3?6:2.2)+j*T/3;glow(c,54*cos(u),22*sin(u),72,C,a*.46,24)
 arc(f=>{let x=u+3.6*f,d=26+f*78*b;return [d*cos(x),d*.43*sin(x)-9*sin(f*6+t*4)]},4-j,H,.53*a)}
 for(let j=0;j<(low?18:49);j++){let u=j*2.4+t*(.45+j%4*.21),d=(20+j*29%108)*(.5+.5*b),q=(t+j*.637)%1;star(c,d*cos(u),d*.42*sin(u)-q*47,1+j%5*.6,j%2?H:W,a*sin(q*PI))}
 let Y=-91-13*b; c.translate(0,Y)
 glow(c,0,0,66,C,a*.5)
 if(k===0){glow(c,0,0,20,H,a);for(let i=0;i<12;i++){c.rotate(T/12);arc(f=>[2*sin(f*PI),10+f*(i%2?14:24)*b],3,H,a)}star(c,0,0,9,W,a)}
 if(k===1||k===6){let p=k===1?[[-64,33],[-39,2],[-12,10],[8,-9],[30,1],[55,-16]]:[[-95,41],[-61,9],[-28,17],[-2,-14],[32,11],[61,1],[94,39]]
 p.forEach(([x,y],i)=>{let fade=a*Math.min(1,Math.max(0,t*15-i));if(i){let [u,v]=p[i-1];ribbon(c,[[u,v],[(u+x)/2,(v+y)/2],[x,y]],1.65,H,fade)}star(c,x,y,4+i%3*2,W,fade)})
 if(k===1)for(let j of [-1,1])arc(f=>[j*48*sin(f*PI)**.64,13+99*f],3.3,H,.73*a)
 else for(let i=0;i<6;i++)arc(f=>[i*35-91+14*sin(f*4+t*6),f*126-29],9,C,.25*a)}
 if(k===2){for(let i=0;i<5;i++){let q=Math.min(1,Math.max(0,(t-i*.075)*2)),x=99*cos(i*2.4),y=32*sin(i*2.4)-Y;arc(f=>[x+23*(1-f)+sin(f*16+i)*sin(f*PI)*8,y-145*(1-f)],4,H,sin(q*PI));glow(c,x,y,39,H,sin(q*PI)**3,17)}}
 if(k===3){for(let i=0;i<3;i++){let u=i*T/3+5*t;arc(f=>[26*cos(u+f*1.9),26*sin(u+f*1.9)],3,H,a);star(c,26*cos(u),26*sin(u),6,W,a)}}
 if(k===4){for(let i=-1;i<2;i++){c.save();c.translate(i*b*25,Math.abs(i)*7);c.rotate(i*.5+t*.2);glow(c,0,0,16,H,.5*a);arc(f=>[11*sin(f*T)**3,17*cos(f*T)**3],2,H,a);star(c,0,0,5,W,a);c.restore()}}
 if(k===5)for(let i of [-1,1]){let u=i*PI/2+t*5;arc(f=>[29*cos(u+f*3),95*(1-f)],4,i===1?C:H,a);star(c,29*cos(u+3),0,7,W,a)}
 c.restore()
}}))
})();

/* ---- heroes.js(Codex fxArea 原樣) ---- */
(()=>{const specs=[["sword.s1","劍士・迅雷連斬",5122,"#8fd6ff"],["sword.s2","劍士・刀背擊",5124,"#8fd6ff"],["bball.s2","籃球隊員・運球",5127,"#ffb15c"],["bball.bu","籃球隊員・絕殺灌籃",5128,"#ff8a1c"],["flute.s1","直笛團員・不熟練習曲",5129,"#9fe8ff"],["flute.s2","直笛團員・餘音繞樑",5130,"#a8ff9f"],["flute.bu","直笛團員・天籟之音",5131,"#fff3a8"],["track.bu","田徑隊員・極速閃燃",5135,"#ff7a3c"],["cg.s2","電腦繪圖師・色彩噴濺",5138,"#ff9be0"],["cg.bu","電腦繪圖師・萬物創生",5139,"#c79bff"],["violin.s2","弦樂團員・雙小提琴協奏曲",5141,"#a8ff9f"],["violin.bu","弦樂團員・流浪者之歌",5142,"#ffe08a"],["coder.s2","程式設計師・邏輯優化",5144,"#9fe8ff"],["coder.bu","程式設計師・BUG修復",5145,"#9fe8ff"],["twin.s1","雙星姊妹・星手保護",5147,"#c9a8ff"],["twin.s2","雙星姊妹・流星降雨",5148,"#fff3a8"],["twin.bu","雙星姊妹・同生共死",5149,"#fff3a8"],["twin.bu.dark","雙星姊妹・同生共死（暗）",5150,"#c9a8ff"],["drama.bu","小劇團員・謝幕掌聲",5153,"#ffd54a"],["nerd.s2","學霸（轉學生）・下課時光",5155,"#a8ff9f"],["nerd.bu","學霸（轉學生）・壓力轉移",5156,"#ffd54a"],["zoo.s2","動物學家・動物守護",5158,"#c8a060"],["zoo.bu","動物學家・動物大軍",5159,"#c8a060"],["mjj.bu","魔劍姬‧伊莉雅・魔尊覺醒",5162,"#cc3333"],["miko.s1","巫女・神籤",5197,"#ffb0c8"],["miko.bu","巫女・神樂舞",5199,"#ffb0c8"],["tengu.bu","大天狗・神威風獵",5203,"#bff7e8"],["fmage.bu","火法師・烈焰爆發",5206,"#ff7a3c"],["priest.s1","祭司・救贖神光",5207,"#fff6b0"],["priest.s2","祭司・治癒之風",5208,"#c8ffd8"],["priest.bu","祭司・璀璨聖光",5209,"#fff6b0"],["guard.s2","守衛・仁王挺立",5211,"#ffe680"],["guard.bu","守衛・最後之盾",5212,"#ffe680"],["angel.s1","藝天使．克雷爾・七彩天使神光",5216,"#ffd6f6"],["angel.s2","藝天使．克雷爾・聖潔彩繪",5217,"#ffd6f6"],["angel.bu","藝天使．克雷爾・天界彩繪．毀滅與重生",5218,"#ffd6f6"],["ugod.bu","究極神兵・究極神兵・天穹裂光",5221,"#7fd8ff"],["odin.s2","主神奧汀・英靈殿的守望者",5223,"#ffe27a"],["odin.bu","主神奧汀・諸神的黃昏",5224,"#ffe27a"],["mazu.s1","媽祖・平浪",5225,"#9fe8ff"],["mazu.s2","媽祖・順風令",5226,"#9fe8ff"],["mazu.bu","媽祖・聖母護世",5228,"#9fe8ff"],["zcg.bu","鄭成功・鹿耳門大捷",5231,"#ff9a3c"],["ama.s1","天照大神・日暮",5233,"#ffd27a"],["ama.bu","天照大神・永晝",5235,"#ffd27a"],["tsuk.bu","月讀大神・永夜",5238,"#b9a8ff"],["onmyo.bu","陰陽師・四聖降臨",5354,"#ffcf6a"],["onmyo.bu.wave","陰陽師・四聖降臨（四波）",5355,"#66ccff"],["xue.s1","暗魔將·血・血劍·防",5356,"#cc3333"],["xue.bu","暗魔將·血・血劍·爆破",5358,"#cc3333"],["tamamo.bu","玉藻前・禍世邪魅",5361,"#ff8ad8"],["hellg.s2","地獄將軍・將軍的守護",5363,"#ff9a3c"],["hellg.bu","地獄將軍・死亡怒火",5364,"#ff5030"],["redp.s2","紅色玩家・反域",5366,"#ff3a3a"],["redp.bu","紅色玩家・超頻爆發",5367,"#ff3a3a"],["vamp.bu","吸血鬼・鮮血契約",5370,"#d02050"],["shuten.s2","酒吞童子・乾杯",5384,"#ffb050"],["dmage.bu","暗法師・毀滅禁咒",5388,"#9a7cff"],["qiongqi.bu","窮奇・召喚上古四凶獸",5391,"#e8c070"],["archer.bu","神射手・流星箭雨",5432,"#c8ffb0"],["wood.s1","木靈使・神之賜福",5434,"#8fe07a"],["wood.bu","木靈使・神樹恩澤",5436,"#8fe07a"],["wood.fall","木靈使・獻祭的餘暉",5445,"#ffe08a"],["steam.vent","蒸氣龐克未來機械人・過熱排氣",5462,"#ffb060"],["steam.bu","蒸氣龐克未來機械人・機械神形態",5474,"#ffb060"],["slimeman.bu","史萊姆人・大刀揮砍",5480,"#7ee06a"],["crimson.s2","血紅戰甲・血祭波動",5491,"#d0102a"],["crimson.bu","血紅戰甲・血雨風暴",5493,"#d0102a"],["nail.bu","釘子手・超大鐵鎚",5499,"#c8a060"],["sci.research","科展小組・研究進度",5515,"#fff3a8"]];
const types='slash3 impact1 bounce3 dunk1 note3 note5 choir7 speed6 paint6 bloom8 note2 choir5 logic4 logic8 star2 meteor7 sun2 moon2 spotlight5 bell1 inward8 paw3 paw8 wing2 petal5 fan7 gust5 flame9 cross1 gust3 cross5 guard3 guard6 wing6 paint5 bloom10 laser3 guard2 meteor6 tide3 gust4 tide6 cannon5 sun1 sun8 moon1 beast4 beast8 guard4 slash6 heart9 guard5 flame6 logic6 speed8 inward6 brew8 moon6 beast12 arrow8 leaf4 tree9 leaf7 smoke7 gear8 slash1 inward4 rain11 impact5 prism3'.split(' ')
window.heroes=specs.map(([id,name,line,col],idx)=>({id,name,line,draw(c,t,r,low){
const {glow,star,ribbon}=window.V,[,type,num]=types[idx].match(/([a-z]+)(\d+)/),N=+num,S=Math.sin,C=Math.cos,T=2*Math.PI,P=Math.PI,F=Math.min(1,t*7,(1-t)*5),q=1-(1-t)**3,white='#fffcec',pal=['#ff6999','#ffc061','#fcf898','#73ffc5','#86eafa','#afa2ff','#f183ff'],rainbow=/angel|cg|prism|sci/.test(id),clr=j=>rainbow?pal[j%7]:col
c.save();c.scale(r/135,r/135);c.globalAlpha*=F;c.globalCompositeOperation='lighter'
function path(fn,w,b=col,a=.75){let k=low?10:22;ribbon(c,Array.from({length:k+1},(_,j)=>fn(j/k)),w,b,a)}
function arc(x,y,R,l,d,w,b=col,a=.72,h=.48){path(v=>[x+R*C(l+d*v),y+R*h*S(l+d*v)],w,b,a)}
function dot(x,y,R,b=col,a=.85){c.fillStyle=b;c.save();c.globalAlpha*=a;c.beginPath();c.arc(x,y,R,0,T);c.fill();c.restore()}
function petal(x,y,l,size,b){let X=x+C(l)*size,Y=y+S(l)*size;c.save();c.translate(x,y);c.rotate(l);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(size*.12,-size*.28,size*.74,-size*.3,size,0);c.bezierCurveTo(size*.67,size*.3,size*.2,size*.2,0,0);c.globalAlpha*=.62;c.fillStyle=b;c.fill();c.restore();path(v=>[x+(X-x)*v,y+(Y-y)*v],1.3,white)}
function paw(x,y,k){dot(x,y,7*k);for(let j=-1;j<=1;j++)dot(x+j*8*k,y-(12-Math.abs(j)*3)*k,3.2*k)}
glow(c,0,0,135*q,col,.28,67*q)
for(let j=0;j<3;j++)arc(0,0,131*q,j*T/3+idx+t*1.3,1.98,2.2,clr(j),.5)
if(type==='tree'){path(v=>[9*S(v*T),-108*v*q],15,col);glow(c,0,-84*q,66,col,.36)}
if(type==='moon'){let l=t*2;arc(0,-46,43,l,4.8,14,col,.9,1);glow(c,0,-46,55,col,.32)}
if(type==='sun'||type==='bell'){glow(c,0,-47,52,col,.78);arc(0,-47,33,t*2,T,7,col,.8,1)}
if(type==='dunk'){let y=-155*(1-Math.min(1,t*2.2))**2;glow(c,0,y,38,col,.94);arc(0,y,19,t*9,T,5,col,.95,1);arc(0,y,19,t*9,T,3,white,.7,.38)}
for(let j=0;j<N;j++){
let l=j*T/N+idx*.7,z=l+t*(type==='gust'?5:1.8),a=(t+j*.618)%1,b=clr(j),R=92*q,x=C(z)*R,y=S(z)*R*.45-12-24*a,k=S(a*P),side=j%2?1:-1
switch(type){
case 'note':case 'choir':dot(x,y,5,b);path(v=>[x+4+6*v*v,y-23*v],3,b);path(v=>[x+10+7*v,y-23+10*v+S(v*P)*3],4,b);arc(0,-16-j*3,R,z-1.8,1.8,2,b,.65);break
case 'slash':case 'speed':case 'gust':case 'tide':case 'wing':case 'fan':{
let drift=type==='speed'?8:4,angle=type==='wing'||type==='fan'?side*(.4+j*.12):l+t*drift
let fn=v=>{let h=angle+(v-1)*2.6,u=(46+78*v)*q
if(type==='wing'||type==='fan')return[side*(9+108*v*q),-8-76*S(v*1.8)*q+j*7]
if(type==='speed')return[-144+280*v,38*C(l)-75*S(P*v)*S(l)+t*30-18]
if(type==='slash')return[124*C(h),70*S(h+l*.2)-25]
return[u*C(h),u*.47*S(h)-(type==='tide'?48*S(P*v):64*v)]}
path(fn,type==='tide'?18:10,b,.58);path(fn,2.6,white,.94);glow(c,...fn(.88),19,b,.65);break}
case 'paw':paw(x,y,k);break
case 'leaf':case 'tree':case 'petal':case 'bloom':case 'paint':{
let h=type==='tree'?-q*(40+j*6):0,u=type==='tree'?side*(40+7*j):x;path(v=>[u*v+S(v*T)*8,h*v+y*v*.48-36*S(v*P)],4,b);petal(u,h+y*.48,z,21*k+6,b);if(type==='paint')dot(u+4,h+y*.48-7,7*k,b);break}
case 'guard':case 'logic':case 'gear':case 'prism':{
let h=type==='logic'?-88*a:y-12;path(v=>[x+19*S(v*T),h-25*C(v*T)],4,b,.84);star(c,x,h,11,b,.91);if(type==='gear')arc(0,-20,71,z,.66,13,b);if(type==='guard')path(v=>[x+20*C(v*P),h+26*S(v*P)],8,b);break}
case 'flame':case 'smoke':case 'brew':case 'bounce':{
let X=106*C(l),Y=43*S(l);if(type==='bounce'){let h=Y-54*Math.abs(S(t*P*3+l));glow(c,X,h,24,b,.83);arc(X,h,9,l,T,4,b,.9,1);arc(X,Y,22*k,l,T,3,b);break}
if(type==='brew'){arc(x,y-33*a,11*k,z,5.7,3,b,.8,1);break}
for(let n=0;n<(low?3:7);n++){let f=(n/7+a)%1;glow(c,X+S(l+f*7)*f*18,Y-91*f,29-f*12,type==='smoke'?'#f1faff':f<.3?'#ffcd44':'#ff4216',(1-f)*(type==='smoke'?.21:.53))}break}
case 'meteor':case 'arrow':case 'rain':case 'cannon':case 'laser':case 'spotlight':{
let X=109*C(l),Y=47*S(l),v=type==='laser'||type==='spotlight'?1:Math.min(1,a*1.4),D=type==='laser'?0:type==='spotlight'?-X:73
let fn=h=>[X+D*(1-v*h),Y-154*(1-v*h)];path(fn,type==='spotlight'?29:type==='laser'?17:6,b,.57);path(fn,2,white);star(c,...fn(1),11*k,b,.9);if(v===1)arc(X,Y,28*(a-.7)*3,l,T,4,b);break}
case 'sun':path(v=>[C(z)*(26+v*76),-47+S(z)*(26+v*76)],12,b,.8);star(c,96*C(z),-47+96*S(z),10,b,.94);break;case 'moon':star(c,64*C(z),-46+64*S(z),9,b,.94);break;case 'cross':path(v=>[x,y+17-44*v],8,b);path(v=>[x+16-32*v,y-11],6,b);glow(c,x,y,29,b,.57);break
case 'heart':path(v=>{let u=T*v;return[x+12*S(u)**3,y-9*C(u)+4*C(2*u)+2*C(3*u)]},4,b);break
case 'beast':{let color=['#80dbff','#ff813e','#89ffd2','#ffd074'][j%4];arc(0,-23,116,z-1.27,1.28,13,color);paw(112*C(z),-23+51*S(z),.85);break}
case 'inward':path(v=>[(1-v)*124*C(z+v*2),(1-v)*58*S(z+v*2)],9,b);glow(c,0,0,30,b,.16);break
case 'impact':if(j>0)break;if(N===5){let Y=-136*(1-Math.min(1,t*2.6))**2;glow(c,0,Y,54,b,.91);for(let m=0;m<5;m++)path(v=>[-56+110*v,Y+10*S(v*P)+m*4],8,b,.85)}for(let m=0;m<5;m++)arc(0,0,q*(46+15*m),z+m,3.5,7,b,1-q*.76);star(c,0,-18,25,b,.9);break
default:star(c,x,y,14,b,.95);arc(0,-10,99,z-1.4,1.4,4,b)
}}
for(let j=0;j<(low?9:24);j++){let a=(t+j*.614)%1,l=j*2.4+t,R=29+a*104;star(c,R*C(l),.48*R*S(l)-42*a,1+j%4,clr(j),S(a*P)*.86)}
c.restore()
}}))})();

/* ---- recipes.js(Codex fxArea 原樣) ---- */
(()=>{
const rows=[["cg.s1", "電腦繪圖師・圖層隱藏", 5137, "a", "light"],
["violin.s1", "弦樂團員・小星星變奏曲", 5140, "a", "light"],
["tengu.s2", "大天狗・風捲殘雲", 5201, "a", "wind"],
["fmage.s2", "火法師・地獄之火", 5205, "a", "fire"],
["ama.s2", "天照大神・烈日", 5234, "a", "light"],
["tsuk.s2", "月讀大神・滿月", 5237, "a", "dark"],
["onmyo.s1", "陰陽師・朱雀召喚", 5352, "a", "light"],
["onmyo.s2", "陰陽師・青龍召喚", 5353, "a", "light"],
["xue.s2", "暗魔將·血・血劍·攻", 5357, "a", "dark"],
["tamamo.s2", "玉藻前・妖狐幻惑", 5360, "a", "fire"],
["shuten.s1", "酒吞童子・鬼力橫掃", 5383, "a", "fire"],
["dmage.s2", "暗法師・黑暗封印", 5387, "a", "dark"],
["qiongqi.s2", "窮奇・死亡之吼", 5390, "a", "wind"],
["archer.s2", "神射手・天羅地網", 5431, "a", "wind"],
["sci.s1", "科展小組・彩虹花計", 5482, "a", "light"],
["dragcall.s2", "喚龍使‧蜜鶴林・杳杳香魂", 5688, "a", "wind"],
["lava.s2", "熔岩巨人・烈焰力場", 5695, "B", "fire"],
["flamegirl.bu", "炎火超少女・火神附體", 5688, "a", "fire"],
["ghostfox.bu", "幽魂暗狐・靈魂交換", 5695, "B", "dark"],
["nico.s2", "麻吉喵‧Nico・Nico保護你", 5695, "B", "earth"],
["catchief.s2", "貓人族長・冰精靈守護", 5695, "B", "thunder"],
["catchief.bu", "貓人族長・上級元素精靈‧引爆", 5688, "a", "fire"],
["detainer.bu", "拘留者・時空罰罪‧天手力", 5688, "a", "dark"],
["cloud.s1", "御雲使‧沐雲雪・浮雲入夢", 5695, "B", "wind"],
["cloud.bu", "御雲使‧沐雲雪・霞蔚雲蒸", 5695, "B", "wind"],
["inventor.s1", "科學發明家・即刻發明", 5695, "B", "light"],
["inventor.bu", "科學發明家・醫學界的發明奇蹟", 5695, "B", "light"],
["itteach.bu", "電腦老師・系統還原", 5688, "a", "thunder"],
["smith.s1", "鐵匠・武器精煉強化", 5695, "B", "fire"],
["smith.s2", "鐵匠・防具精煉強化", 5695, "B", "fire"],
["alchboy.bu", "煉丹小藥童・神農百寶囊", 5695, "B", "grass"],
["magician.s1", "魔術師・魔術閃光", 5695, "B", "light"],
["holynec.s2", "聖冥法師・生與死的洗禮", 5688, "a", "dark"],
["holynec.bu", "聖冥法師・聖光與暗影的調停", 5688, "a", "light"],
["paladin.s2", "聖騎士・聖殿領域", 5695, "B", "light"],
["paladin.bu", "聖騎士・最終殿堂", 5695, "B", "light"],
["image.s2", "冰法師・暴風雪", 5688, "a", "ice"],
["image.bu", "冰法師・冰封末日", 5688, "a", "ice"],
["lmage.s1", "光法師・日月同輝", 5688, "a", "light"],
["lmage.bu", "光法師・審判光束", 5688, "a", "light"],
["thief.s1", "神偷・盜取", 5695, "B", "dark"],
["thief.s2", "神偷・急速閃躲", 5695, "B", "dark"],
["thief.bu", "神偷・俠盜飛梭", 5695, "B", "dark"],
["bard.bu", "吟遊詩人・無盡長眠", 5695, "B", "wind"],
["dancer.s1", "舞者・熱情之舞", 5695, "B", "wind"],
["dancer.bu", "舞者・激戰之舞", 5695, "B", "wind"],
["sheriff.bu", "警長・正義制裁", 5695, "B", "earth"],
["alchem.s2", "煉金術師・賢者之石", 5695, "B", "earth"],
["alchem.bu", "煉金術師・真理之門", 5695, "B", "earth"],
["monk.s1", "武鬥家・金鐘罩", 5695, "B", "earth"],
["monk.bu", "武鬥家・明鏡止水", 5695, "B", "earth"],
["strat.s1", "軍師・出奇制勝", 5695, "B", "wind"],
["strat.s2", "軍師・兵貴神速之計", 5695, "B", "wind"],
["strat.bu", "軍師・逆轉神計", 5695, "B", "wind"],
["strong.s2", "大力士・不動如山", 5695, "B", "earth"],
["mech.s1", "機械師・定時炸彈", 5688, "a", "thunder"],
["mech.bu", "機械師・負荷超載", 5688, "a", "thunder"],
["scholar.s1", "學者・鑑往知來", 5695, "B", "light"],
["scholar.s2", "學者・歷史的教訓", 5688, "a", "light"],
["xiaoli.s1", "小力・忠犬守護", 5695, "B", "earth"],
["xiaoli.s2", "小力・愛護校犬", 5695, "B", "earth"],
["kinder.s1", "幼兒園小孩・大聲啼哭", 5688, "a", "light"],
["kinder.s2", "幼兒園小孩・午睡時間", 5695, "B", "light"],
["kinder.bu", "幼兒園小孩・夢境時光", 5688, "a", "light"],
["cyborg.s2", "科技生化人・科技能量", 5695, "B", "thunder"],
["cyborg.bu", "科技生化人・輻射核砲", 5688, "a", "thunder"],
["trex.bu", "鋁合金暴龍・死神龍王登場", 5688, "a", "earth"],
["oniking.s1", "超鬼神王・暗黑洞", 5688, "a", "dark"],
["oniking.bu", "超鬼神王・大嘴吸入", 5688, "a", "dark"],
["necro.s1", "死靈法師・冥佑", 5695, "B", "dark"],
["necro.s2", "死靈法師・死者轉生", 5695, "B", "dark"],
["necro.bu", "死靈法師・亡靈怨念一擊", 5688, "a", "dark"],
["bunai.s1", "布奶鳥獸・拆家", 5688, "a", "grass"],
["bomber.bu", "炸彈客・超級大爆炸", 5688, "a", "fire"],
["hadesch.s2", "地府酋長・血色風暴", 5688, "a", "dark"],
["hadesch.bu", "地府酋長・刀山火海", 5688, "a", "dark"],
["medhorse.s1", "救醫馬・馬上救你一命", 5695, "B", "light"],
["medhorse.bu", "救醫馬・救救昏倒夥", 5695, "B", "light"],
["wfox.s2", "水狐・蛟龍出海", 5688, "a", "water"],
["wfox.bu", "水狐・萬流歸宗·神龍降臨", 5688, "a", "water"],
["milin.bu", "米鈴・夢幻的茶會", 5695, "B", "light"],
["viking.bu", "維京海盜船長・海盜威能", 5695, "B", "fire"],
["zeus.s2", "天神宙斯・雷鳴", 5688, "a", "thunder"],
["wspirit.bu", "武器精靈・銀齒迴力鏢旋風", 5688, "a", "earth"],
["match.s2", "火柴人・保持正能量", 5695, "B", "fire"],
["bluedragon.s1", "青炎龍王・青炎爆破", 5688, "a", "fire"],
["bluedragon.bu", "青炎龍王・青炎之舞", 5688, "a", "fire"],
["phoenix.s2", "鳳凰・焚風淨滅", 5688, "a", "fire"],
["puppet.bu", "操偶師・魁儡城牆", 5695, "B", "earth"],
["shroomgirl.s1", "菇女・滿血菇", 5695, "B", "grass"],
["shroomgirl.s2", "菇女・極限菇", 5695, "B", "grass"],
["clown.s2", "小丑・魔術大槌", 5695, "B", "fire"],
["mermaid.s2", "美人魚‧角角・水箭之雨", 5688, "a", "water"],
["mermaid.bu", "美人魚‧角角・百萬水箭共鳴曲", 5695, "B", "water"],
["hotgirl.s2", "火爆女・超級射線", 5688, "a", "water"],
["hotgirl.bu", "火爆女・三刀射擊", 5695, "B", "fire"],
["youyou.s2", "幽幽・暗行", 5695, "B", "dark"],
["youyou.bu", "幽幽・惡夢遊魂", 5695, "B", "dark"],
["windmage.s1", "風術士・風恆之星", 5695, "B", "wind"],
["windmage.s2", "風術士・蝴蝶效應", 5695, "B", "wind"],
["windmage.bu", "風術士・風之脈動", 5695, "B", "wind"],
["robo2.s1", "機關王雙人組・機關連結", 5695, "B", "earth"],
["robo2.bu", "機關王雙人組・霸王投石機", 5695, "B", "earth"],
["athena.s2", "雅典娜・新生的誕生", 5695, "B", "light"],
["athena.bu", "雅典娜・戰爭女神的權威", 5695, "B", "light"],
["aso.s1", "阿蘇火山龍王・龍神分身術", 5695, "B", "fire"],
["reaper.bu", "死神・死亡審判", 5688, "a", "dark"],
["zhuyue.s1", "魔界花使‧朱玥・四季輪轉", 5695, "B", "grass"],
["zhuyue.bu", "魔界花使‧朱玥・百花盛開", 5695, "B", "grass"],
["nezha.s2", "哪吒・乾坤圈", 5688, "a", "fire"],
["nezha.bu", "哪吒・三頭六臂‧蓮華滅世", 5695, "B", "fire"],
["wukong.bu", "孫悟空・大鬧天宮", 5688, "a", "earth"],
["guanyu.bu", "關羽・青龍偃月‧武聖降臨", 5695, "B", "earth"],
["jiang.s2", "姜子牙・封神符詔", 5695, "B", "light"],
["jiang.bu", "姜子牙・封神台‧眾神歸位", 5688, "a", "light"],
["zhuge.s1", "諸葛亮・八陣圖", 5688, "a", "fire"],
["zhuge.bu", "諸葛亮・借東風・火燒赤壁", 5688, "a", "fire"],
["aries.bu", "牡羊星神・牡羊終焉斬", 5695, "B", "fire"],
["taurus.s2", "金牛星神・仁王不動", 5695, "B", "earth"],
["taurus.bu", "金牛星神・大地審判", 5695, "B", "earth"],
["gemini.s2", "雙子星神・命運轉輪", 5695, "B", "wind"],
["cancer.bu", "巨蟹星神・深海母巢", 5695, "B", "water"],
["leo.bu", "獅子星神・太陽王座", 5695, "B", "fire"],
["virgo.s1", "處女星神・豐收神光", 5695, "B", "grass"],
["scorpio.s2", "天蠍星神・暗影潛遁", 5695, "B", "dark"],
["capri.s2", "摩羯星神・龍岩逆鱗", 5695, "B", "earth"],
["capri.bu", "摩羯星神・千仞崩岩", 5688, "a", "earth"],
["aquar.bu", "水瓶星神・星海覆滅・時代革新", 5688, "a", "water"],
["pisces.bu", "雙魚星神・雙生幻滅・鏡海沉淪", 5688, "a", "water"],
["yangjian.bu", "楊戩・劈山救母・開天神斧", 5695, "B", "light"],
["liubei.bu", "劉備・桃園結義・三英同心", 5695, "B", "earth"],
["zhangfei.s2", "張飛・斷橋怒吼", 5695, "B", "earth"],
["zhangfei.bu", "張飛・喝斷長坂橋", 5688, "a", "earth"],
["zhaoyun.s2", "趙雲・七進七出", 5695, "B", "light"],
["zhaoyun.bu", "趙雲・單騎救主・長坂龍吟", 5695, "B", "light"],
["tangseng.bu", "唐三藏・西天取經・萬佛朝宗", 5688, "a", "light"],
["bajie.s2", "豬八戒・天蓬吃飽飽", 5695, "B", "water"],
["bajie.bu", "豬八戒・天蓬元帥・銀河翻浪", 5688, "a", "water"],
["wujing.s2", "沙悟淨・流沙捲浪", 5688, "a", "earth"],
["wujing.bu", "沙悟淨・流沙河・降妖九珠", 5688, "a", "earth"],
["watan.s2", "射日勇士・瓦旦・長征之路", 5695, "B", "fire"],
["watan.bu", "射日勇士・瓦旦・射日・一箭化月", 5688, "a", "fire"],
["biyung.s1", "玉山取火獵人・比勇・銜火歸來", 5695, "B", "fire"],
["biyung.bu", "玉山取火獵人・比勇・聖火回家", 5688, "a", "fire"],
["biyung.tal", "玉山取火獵人・比勇・紅嘴黑鵯", 5695, "B", "fire"],
["mayaw.s1", "海岸守護勇士・馬耀・浪潮圍網", 5688, "a", "water"],
["mayaw.bu", "海岸守護勇士・馬耀・全部落出擊", 5695, "B", "water"],
["lavas.s2", "五年祭刺球手・拉瓦斯・竹竿高舉", 5695, "B", "wind"],
["lavas.bu", "五年祭刺球手・拉瓦斯・福球高飛", 5688, "a", "wind"],
["baleng.s1", "鬼湖百合公主・巴冷・鬼湖之霧", 5695, "B", "water"],
["baleng.bu", "鬼湖百合公主・巴冷・鬼湖婚約", 5695, "B", "water"],
["simalao.s1", "拼板舟飛魚勇士・希瑪拉歐・拼板舟衝浪", 5695, "B", "water"],
["simalao.bu", "拼板舟飛魚勇士・希瑪拉歐・飛魚神之約", 5688, "a", "water"],
["mgirl.s2", "魔法少女・星之願", 5695, "B", "light"],
["mgirl.bu", "魔法少女・奇蹟・閃耀星光砲", 5695, "B", "light"],
["idol.s1", "偶像歌手・元氣應援歌", 5695, "B", "light"],
["idol.s2", "偶像歌手・雙人合聲", 5695, "B", "light"],
["idol.bu", "偶像歌手・巔峰演唱會", 5695, "B", "light"],
["idol.tal", "偶像歌手・粉絲應援團", 5695, "B", "light"],
["pastry.s1", "點心師傅・現烤馬卡龍", 5695, "B", "light"],
["pastry.s2", "點心師傅・甜點融合", 5695, "B", "light"],
["pastry.bu", "點心師傅・夢幻甜點塔", 5695, "B", "light"],
["manga.bu", "漫畫家・完結篇・跨頁大格", 5688, "a", "dark"],
["beauty.s2", "美容師・色彩診斷", 5695, "B", "light"],
["beauty.bu", "美容師・閃耀改造秀", 5695, "B", "light"],
["chef.s1", "主廚・中華鐵鍋", 5695, "B", "fire"],
["chef.s2", "主廚・三道式套餐", 5695, "B", "fire"],
["astron.s2", "太空人・重力反轉", 5695, "B", "wind"],
["pharaoh.s2", "法老王・黃沙風暴", 5688, "a", "light"],
["pharaoh.bu", "法老王・太陽神的審判", 5688, "a", "light"],
["cleo.s2", "埃及豔后・蛇與蜜", 5695, "B", "dark"],
["cleo.bu", "埃及豔后・尼羅河的詛咒", 5688, "a", "water"],
["bullking.s2", "牛魔王・牛魔真身", 5695, "B", "fire"],
["bullking.bu", "牛魔王・牛魔真火・焚天蹄", 5688, "a", "fire"],
["chiyou.s1", "蚩尤・八十一神兵", 5688, "a", "earth"],
["chiyou.s2", "蚩尤・風伯雨師", 5688, "a", "wind"],
["chiyou.bu", "蚩尤・涿鹿風暴", 5688, "a", "earth"],
["protag.s2", "主角・變臉戲法", 5695, "B", "light"],
["protag.bu", "主角・異界之力", 5695, "B", "light"],
["_aid.s1", "小天使・急救術", 6577, "B", "light"]];
const styles=`
prism note gust blaze sun moon phoenix serpent blade charm
blade seal roar net bloom mist blaze phoenix spirit paw
snow prism gate mist cloud gear heal gear blade shield
leaf prism spirit eclipse shield gate snow frost eclipse ray
gem gust blade moon bloom ribbon gavel gem gate bell
pool hex gust fan stone bomb arc hour scroll paw
heart roar cloud moon gear ray wing vortex vortex spirit
wing spirit stone bomb blood blaze heal heal serpent wave
cup skull arc gust sun blaze phoenix gust wall fungus
fungus gavel rain rain ray blade mist spirit orbit butterfly
gust gear stone leaf shield serpent gavel season bloom orbit
lotus roar blade scroll gate hex blaze blade wall stone
orbit wave sun wheat mist stone stone gear pool blade
heart roar roar blade serpent lotus cup wave sand pearl
scroll moon phoenix blaze wing net roar leaf gem mist
heart wave wing orbit ray note note note heart cake
cake cake prism bloom prism cup cup vortex sand sun
serpent wave roar blaze blade rain gust butterfly gate heal
`.trim().split(/\s+/);
const colors={light:'#ffe492',fire:'#ff7339',dark:'#aa75fc',wind:'#78fce1',earth:'#ecb471',ice:'#9eeaff',water:'#57bfff',thunder:'#b09aff',grass:'#82e775'};
const accents={0:'#c78fff',6:'#ff743b',7:'#42e4ba',8:'#ff314b',9:'#ff7bc5',20:'#9fefff',26:'#71ffbf',45:'#ff787a',74:'#fa3158',85:'#43bfff',86:'#30cfff',89:'#ff738d',99:'#8ff9f7',110:'#ff8085',112:'#38f8bd',116:'#ff6f27',138:'#efbc48',139:'#ffd378',149:'#72f2ff',159:'#ffa9cb',160:'#ffbcdb',161:'#ff79cb',168:'#ffc340',179:'#ff99bb'};
const rainbow=['#ff6982','#ffbc42','#fff493','#59ffc1','#4cccff','#ca96ff'];
const {sin:S,cos:C,PI:P}=Math,T=P*2,W='#fffefa';
window.recipes=rows.map(([id,name,line,op,element],k)=>{
 const motif=styles[k],buff=op==='B',color=accents[k]||colors[element],count=({95:3,130:3,133:7,139:9,156:2,166:3,174:9})[k]||4+k%4;
 return {id,name,line,element,motif,color,draw(c,t,r,low){
 if(!(t>0&&t<1&&r>0))return;
 const {glow:g,star:z,ribbon:b}=window.V,A=S(P*t)**.62,e=1-(1-t)**3,phase=k*2.4,dir=k%2?-1:1,spin=dir*t*(2+k%4)+phase;
 const curve=(f,w,h,a,n=low?12:22)=>b(c,Array.from({length:n+1},(_,i)=>f(i/n)),w,h,a);
 const oval=(x,y,u,v,h,a,q=0)=>{c.save();c.globalAlpha*=a;c.fillStyle=h;c.beginPath();c.ellipse(x,y,u,v,q,0,T);c.fill();c.restore()};
 const at=(x,y,q,d,fn)=>{c.save();c.translate(x,y);c.rotate(q);c.scale(d,d);fn();c.restore()};
 const band=(u,v,q,len,w,h,a,dy=0)=>curve(f=>[u*C(q+len*f),dy+v*S(q+len*f)],w,h,a);
 const tint=i=>[0,14,21,107,163,164].includes(k)?rainbow[i%6]:k===175?(i%2?'#69ffca':'#39bdff'):k===33?(i%2?'#ffd966':'#9b77ff'):color;
 c.save();c.scale(r/135,r/135);c.globalAlpha*=A;
 const radius=buff?96+14*e:127*e;
 g(c,0,0,153,color,.36,76);
 for(let j=0;j<3;j++){
 const q=spin+j*T/3;
 g(c,radius*.68*C(q),radius*.34*S(q),51,tint(j),.42,24);
 curve(f=>{const a=q+f*1.83,u=radius*(.8+.22*f);return [C(a)*u,S(a)*u*.5-6*S(P*f)]},j===0?4:2,tint(j),.78);
 }
 const petal=(h,d=1)=>{curve(f=>[S(f*P)*6,-f*26*d],11*d,h,.86);curve(f=>[S(f*P)*5,-f*24*d],1.6,W,.86)};
 const crest=['seal','gear','hex','gate','shield','bell','hour','sun','moon','eclipse','gem','fungus','cake','cup','gavel','bomb','skull','scroll','wall','heal','heart'];
 if(crest.includes(motif))at(0,-16-18*e+3*S(t*T),0,.62+.38*e,()=>{
 g(c,0,0,65,color,.62);const ring=(R,q=spin)=>{for(let j=0;j<3;j++)band(R,R,q+j*T/3,2.15,2.3,color,.95)};
 if(['gear','hex','seal','hour','gate','wall','shield'].includes(motif)){
 ring(34);ring(28,-spin);
 const n=motif==='hex'?8:motif==='gear'?12:6;
 for(let i=0;i<n;i++)at(0,0,spin+T*i/n,1,()=>{
 b(c,[[0,-34],[29*S(T/n)*.5,-32],[34*S(T/n),-34*C(T/n)]],3,W,.8);
 z(c,0,-34,i%2?2:4,W,.92);
 if(motif==='gear')oval(0,-36,3,6,color,.95)});
 if(motif==='hour')for(let j of [-1,1])curve(f=>[j*17*C(P*f),42*f-21],4,W,.94);
 else if(motif==='shield'||motif==='wall')for(let j of [-1,1])b(c,[[0,-18],[j*18,-12],[j*14,7],[0,22]],5,W,.95);
 else if(motif==='gate'){oval(0,0,16,25,'#31215c',.68);g(c,0,0,9,W,.94,31)}
 else z(c,0,0,13,W,.95)
 }else if(motif==='bell'){
 for(let j of [-1,1])curve(f=>[j*(22*Math.sqrt(f)+15*f**6),-39+61*f],6,W,.86);
 g(c,0,0,32,color,.33,45);band(38,8,0,T,4,color,.9,21);oval(0,25,6,6,W,.85)
 }else if(motif==='sun'||motif==='moon'||motif==='eclipse'){
 g(c,0,0,44,W,.5);oval(0,0,24,24,color,.94);g(c,-7,-7,17,W,.55);ring(31);   /* ★ 12-23 日／月不再是一塊平塗圓盤：外面加一圈月暈、球面加高光，缺角改半透明 */
 if(motif!=='sun'){oval(6+5*S(P*t),-4,21,21,'#372260',.6);g(c,8+5*S(P*t),-3,24,'#372260',.5)}
 for(let j=0;j<12;j++)at(0,0,spin+j*T/12,1,()=>z(c,0,38,j%2?3:6,W,.92))
 }else if(motif==='heart'||motif==='heal'){
 if(motif==='heart')curve(f=>[29*S(f*T)**3,-1.7*(13*C(f*T)-5*C(2*f*T)-2*C(3*f*T)-C(4*f*T))],5,color,.99,36);
 else for(let i=0;i<4;i++)at(0,0,i*P/2,1,()=>b(c,[[0,-2],[0,-13],[0,-26]],12,W,.93));
 z(c,0,0,9,W,.97)
 }else if(motif==='gem'||motif==='scroll'){
 for(let j of [-1,1]){b(c,[[0,-32],[j*21,-8],[0,31]],8,color,.99);b(c,[[0,-32],[j*9,-8],[0,31]],3,W,.95)}z(c,-8,-9,8,W,.97)
 }else if(motif==='fungus'||motif==='cup'||motif==='cake'){
 if(motif==='fungus'){oval(0,10,9,16,W,.88);oval(0,-8,26,16,color,.95);for(let j=-1;j<2;j++)oval(j*14,-15+7*j*j,4,3,W,.97)}
 else if(motif==='cup'){band(26,27,0,P,13,color,.94,-10);band(27,7,0,T,4,W,.96,-10);for(let i=-1;i<2;i++)curve(f=>[i*10+4*S(T*f+spin),-11-29*f],3,W,.6)}
 else for(let j=0;j<3;j++){oval(0,16-j*14,28-j*6,10,rainbow[j],.93);band(28-j*6,9,0,P,3,W,.95,10-j*14)}z(c,0,-22,6,W,.95)
 }else if(motif==='gavel')at(0,0,-1.6+1.93*e,1,()=>{b(c,[[0,39],[0,7],[0,-21]],9,W,.9);oval(0,-20,28,11,color,.98);z(c,21,-21,8,W,.9)})
 else if(motif==='skull'){oval(0,0,23,21,color,.92);for(let j of [-1,1])oval(j*9,1,6,5,'#381c46',.99,j*.3)}
 else{oval(0,0,23,23,'#56293c',.78);ring(24);z(c,16,-21,10,W,.96);g(c,0,0,60*e,'#ff893b',.95)}
 });
 const swirl=['gust','mist','cloud','vortex','sand','blood','wave','pool','serpent','snow','frost','roar','spirit'];
 if(swirl.includes(motif)){
 const fog=['mist','cloud','sand','snow'].includes(motif),pull=motif==='vortex';
 for(let i=0;i<(low?4:8);i++){
 let q=spin+i*2.4,v=(t*1.3+i*.37)%1,u=(pull?1-v:v)*113+12,h=tint(i);
 if(fog)g(c,C(q)*u*.72,S(q)*u*.36-50*v,34+32*v,h,.62*S(v*P),26);
 let path=f=>{let a=q+dir*f*2.4,D=u*(.65+.34*f);return [D*C(a),.49*D*S(a)-(motif==='roar'?0:40*v+9*S(f*T+q))]};
 curve(path,motif==='serpent'?12:6,h,.68*S(v*P));curve(path,1.8,W,.8*S(v*P));
 if(motif==='serpent'){let [x,y]=path(.8);z(c,x,y,5,W,.85)}
 }
 if(pull){g(c,0,-14,46,'#190d34',.95,23);g(c,0,-14,22,'#190d34',.9,11)}   /* ★ 12-23 漩渦中心不再是一塊平塗深色橢圓，改成邊緣柔化的暗影 */
 if(motif==='pool'||motif==='wave')g(c,0,0,133,'#5bc4ff',.62,68);
 }
 const N=motif==='snow'?low?17:35:count;
 for(let i=0;i<N;i++){
 let h=tint(i),q=phase+T*i/N+dir*t*(buff?1.1:2.1),v=(t+i*.37)%1,u=radius*(.64+.22*C(2.4*i)),x=u*C(q),y=.5*u*S(q)-16*e;
 if(motif==='snow'||motif==='frost'){q+=t*5;u=122*Math.sqrt((i+.5)/N);x=C(q)*u;y=S(q)*u*.5-64*(1-v)}
 at(x,y,0,.78+.23*S(i*3+t*T),()=>{
 if(motif==='snow'||motif==='frost'){
 const R=motif==='snow'?3+i%5:14;
 for(let j=0;j<3;j++)at(0,0,j*P/3+spin,1,()=>b(c,[[0,-R],[0,0],[0,R]],2.8,W,.92));g(c,0,0,2*R,h,.6)
 }else if(['blaze','phoenix','charm'].includes(motif)){
 g(c,0,-15,32,h,.8);
 for(let j=-1;j<2;j++){let H=(j?32:54)*(1+.2*S(i+t*21));curve(f=>[j*7+f*8*S(5*f+t*16+i+j),-H*f],j?11:19,h,.79);curve(f=>[j*6+f*6*S(4*f+t*16+i+j),-H*f*.73],7,k===85||k===86?'#bbf7ff':'#ffe190',.94)}
 }else if(motif==='paw'){oval(0,0,8,6,h,.95);for(let j=-1;j<=1;j++)oval(j*6,-11+j*j*3,2.5,4,W,.93,j*.4)}
 else if(motif==='note'){oval(0,0,7,4,h,.99,-.45);b(c,[[4,1],[5,-12],[5,-24],[13,-18]],3,W,.98)}
 else if(['leaf','season','bloom','lotus','wheat','fan'].includes(motif)){
 curve(f=>[5*S(P*f+t*5+i),10-32*e*f],3,h,.93);
 at(5*S(P+t*5+i),10-32*e,spin*.25,.48+.44*e,()=>{
 let n=motif==='leaf'?2:motif==='lotus'?8:5;
 for(let j=0;j<n;j++)at(0,0,(j-n/2)*(motif==='fan'?.43:T/n),.72,()=>petal(tint(i+j)));z(c,0,0,5,W,.97)})
 }else if(motif==='wing'||motif==='butterfly'){for(let j of [-1,1])at(0,0,j*(.8+.4*S(17*t+i)),1,()=>{petal(h);at(0,0,j*.6,.72,()=>petal(W))})}
 else if(motif==='blade'||motif==='ribbon'){at(0,0,q,1,()=>{band(48,31,-1.15,2.6,11,h,.89);band(50,33,-1.15,2.6,2,W,.96)})}
 else if(motif==='stone'){at(0,-47*S(t*P)*(i%3+1)/3,spin,1,()=>{
 const pts=[[-16,-4],[-7,-16],[11,-12],[17,5],[4,15],[-12,10]];
 pts.forEach(([a,b],j)=>{c.beginPath();c.moveTo(-4,1);c.lineTo(a,b);c.lineTo(...pts[(j+1)%6]);c.fillStyle=[h,W,'#dda875','#754941','#905d49','#be8460'][j];c.fill()})})}
 else if(motif==='ray'||motif==='rain'||motif==='arc'){
 let path=f=>[motif==='arc'?9*S(f*20+i)*S(f*P):f*(motif==='rain'?35:4),-f*(95+36*C(q))];
 curve(path,11,h,.69);curve(path,3,W,.99);z(c,0,0,9,W,.98)
 }else if(motif==='net'){for(let j of [-1,1])curve(f=>[f*(u*C(q+j*T*2/N)-x),f*(u*.5*S(q+j*T*2/N)-y)-13*S(P*f)],2.8,h,.92);z(c,0,0,5,W,.96)}
 else if(['orbit','pearl','prism'].includes(motif)){g(c,0,0,19,h,.79);oval(0,0,7,7,h,.92);z(c,-2,-2,4,W,.99)}
 else z(c,0,0,3+i%4,W,.84);
 });
 }
 for(let i=0;i<(low?13:33);i++){
 const f=(t+i*.618)%1,q=phase+i*2.4+dir*t,u=radius*(.24+.77*((i*.38)%1));
 z(c,u*C(q),u*.5*S(q)-56*f,1+i%3,i%3?tint(i):W,.96*S(f*P))
 }
 c.restore()
 }};
});
})();;

/* ---- enemies.js(Codex fxArea 原樣) ---- */
;(()=>{
const rows=[
['sky.spell','飛行敵人・落雷',2058,'bolt','#9673ff','#ebe7ff'],
['tutorial.dodge','教學怪・翻滾練習',7476,'dust','#cc8658','#fff2b9'],
['blessing.rollSpike','祝福・翻滾竹刺',7483,'bamboo','#51bb76','#e8ff92'],
['rm_cobra.s1','流沙眼鏡蛇・陷足流沙',10155,'sand','#e49930','#fff4ad'],
['rm_poisonfrog.s1','箭毒蛙精・毒泡彈',10155,'poison','#83dc3e','#eaffb7'],
['rm_cavespider.s1','盲眼穴蛛・洞底蛛網',10155,'web','#ac84df','#fff3ff'],
['rm_ember.s1','火精・熾焰星火',10155,'ember','#ff5416','#fff196'],
['rm_ventember.s1','熱泉噴發精・硫磺泉湧',10155,'spring','#42b8da','#fff9a2'],
['rm_jelly.s1','僧帽水母靈・電流浮泡',10155,'jelly','#8650fd','#cdffff'],
['rm_icewisp.s1','冰晶精・冰晶之牢',10155,'crystal','#61c0fe','#efffff'],
['rm_wraith.s1','古代遊魂・幽靈燭火',10155,'ghost','#994bfa','#b8fffa'],
['goblin.s1','偷竹筍的哥布林・渾身一擊',10160,'smash','#eb7d32','#fff0aa'],
['goblin.s2','偷竹筍的哥布林・土坑陷阱',10161,'pit','#b16b37','#ffdaa3'],
['fairy.s2','偷摘花的頑皮妖精・花粉迷眼',10167,'pollen','#ffc836','#fffbc3'],
['mole.s1','鼴鼠土匪・鑽地突襲',10183,'burrow','#bb773d','#ffcf73'],
['xing.blossom','杏花妖・普攻',10201,'flower','#f362a6','#fff3f9'],
['xing.rain','杏花妖・花瓣雨',10272,'rain','#ff94be','#fff6fc'],
['tree.roots','絞殺巨木靈・根鬚突刺',10285,'roots','#956136','#d6ec79'],
['tree.bindOne','絞殺巨木靈・藤蔓纏繞',10293,'bindOne','#56933c','#deff83'],
['tree.bind','絞殺巨木靈・巨木之怒',10293,'bind','#377b42','#aaff83'],
['tree.strangle','絞殺巨木靈・萬根絞殺',10532,'strangle','#84502d','#ffbe59'],
['cat.firefall','九尾空貓怪・焰尾九連擊（每擊）',10559,'tail','#fb4115','#fff399'],
['env.rocks','環境・落石',10658,'rock','#92664c','#ffd49b']
]
const {sin,cos,PI}=Math,T=2*PI,cl=x=>Math.max(0,Math.min(1,x))
window.enemies=rows.map(([id,name,line,k,h,l])=>({id,name,line,fallback:line>=10201&&line<=10559,draw(c,t,r,low){
 const {glow,star,ribbon}=window.V
 if(t<=0||t>=1)return
 c.save();c.scale(r/135,r/135);c.globalAlpha*=cl(t*14)*cl((1-t)*3.8)
 const grow=1-(1-t)**4, pulse=sin(t*PI),path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),N=low?12:24
 const paint=(x,y,a,s,sy,f)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);f();c.restore()}
 const grad=(y,z,a,b)=>{const g=c.createLinearGradient(0,y,0,z);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function face(p,color,alpha=1){c.save();c.globalAlpha*=alpha;c.fillStyle=color;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill();c.restore()}
 function arc(x,y,d,a,b,w,col,op,f=.5){ribbon(c,path(N,u=>[x+d*cos(a+u*b),y+f*d*sin(a+u*b)]),w,col,op)}
 function petal(x,y,a,s,leaf=false){paint(x,y,a,s,s,()=>{
   c.fillStyle=grad(-28,0,l,h);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-8,-5,-17,-22,leaf?0:-4,-28)
   if(!leaf){c.quadraticCurveTo(0,-20,4,-28)}
   c.bezierCurveTo(16,-22,8,-5,0,0);c.fill();ribbon(c,[[0,0],[2,-10],[0,-24]],1.8,'#ffffff',.55)
 })}
 function gem(x,y,a,s,ice=false){paint(x,y,a,s,s,()=>{
   const p=ice?[[-9,-39],[5,-45],[14,-33],[12,2],[1,9],[-13,3],[-15,-31]]:[[-9,-14],[7,-17],[17,-4],[12,12],[-3,16],[-17,6],[-18,-6]]
   face(p,grad(-30,9,l,h),ice?.64:1)
   face([p[0],p[1],p[2],[0,ice?-28:-3],p[6]],l,.8)
   face([[0,ice?-28:-3],p[2],p[3],p[4]],'#182338',ice?.22:.54)
   face([p[4],p[5],p[6],[0,ice?-28:-3]],h,.64)
   ribbon(c,[p[6],[0,ice?-28:-3],p[4]],2,l,1)
 })}
 function zap(x,y,X,Y,i){
   const p=path(10,u=>[x+(X-x)*u+sin(PI*u)*sin(43*u+i+t*48)*12,y+(Y-y)*u+sin(PI*u)*cos(17*u+i+t*41)*9])
   ribbon(c,p,10,h,.34);ribbon(c,p,3,l,.99)
   if(!low)ribbon(c,[p[4],[p[4][0]+14,p[4][1]-9],[p[4][0]+18,p[4][1]],[p[4][0]+33,p[4][1]-13]],2,l,.78)
 }
 function flame(x,y,s,i){glow(c,x,y-12*s,32*s,h,.65,42*s)
   for(let j=0;j<4;j++)ribbon(c,path(17,u=>[x+s*((j-1.5)*6*(1-u)+sin(7*u-13*t+i+j*.5)*u*13),y+s*(7-u*(60-j*6))]),s*(32-6*j),j<2?h:l,.66)
 }
 glow(c,0,0,165*grow,h,.49,83*grow)
 if(['pit','sand','burrow'].includes(k)){
  glow(c,0,0,112*grow,k==='sand'?'#965116':'#1d100a',.96,53*grow)
  if(k!=='sand'){for(let j=0;j<12;j++){const a=j*T/12;arc(0,0,(91+6*sin(7*j))*grow,a,.64,18,h,.88);arc(0,0,84*grow,a,.58,7,l,.56)}if(k==='burrow')for(let j=0;j<4;j++){let y=22-j*16-37*pulse;arc(0,y,70-j*8,t*6+j,4,9,l,.76,.34);glow(c,0,y,61,h,.43,25)}}else for(let j=0;j<6;j++)ribbon(c,path(32,u=>{let d=(10+106*u)*grow,a=j*T/6+u*4-t*(k==='sand'?6:1);return [d*cos(a),d*sin(a)*.49]}),j%2?5:13,j%2?l:h,.52)
 }
 if(['rock','burrow','pit','smash','dust','sand'].includes(k)){
  const q=k==='rock'?cl((t-.24)/.76):t
  if(k==='rock'&&t<.28){const z=cl(t/.24);gem(32*(1-z),-122*(1-z*z),z*1.9,2.2)}
  if(k==='smash')for(let i=-1;i<=1;i++)ribbon(c,path(20,u=>[(1-u)*80+17*i,-115*(1-u*u)+15*i]),15*(1-t),l,.76)
  for(let i=0;i<3;i++)arc(0,0,148*Math.sqrt(q),i*T/3+t,1.95,13*(1-q),l,.87)
  for(let i=0;i<N;i++){
   const a=i*2.4,d=k==='pit'?110*(1-t*t):k==='sand'?115*(1-t):q*(90+i%7*11),x=d*cos(a+t),y=d*.5*sin(a+t)-sin(PI*q)*(i%5*9+9)
   if(k==='dust'||k==='sand')glow(c,x,y,25,h,.42)
   else if(q>0)gem(x,y,i+t*6,(.18+i%4*.12)*(1-q*.65))
  }
 }else if(k==='bolt'){
  for(let i=0;i<6;i++){const a=i*T/6;zap(0,0,119*grow*cos(a),56*grow*sin(a),i)}
  zap(12,-132,0,0,1);glow(c,0,0,68,l,.85)
 }else if(k==='web'){
  for(let i=0;i<10;i++){
   const a=i*T/10,p=(u,d)=>[d*grow*cos(a+u*T/10),d*grow*sin(a+u*T/10)*.5]
   ribbon(c,[p(0,0),p(0,74),p(0,140)],3,l,.96)
   for(let j=1;j<=4;j++)ribbon(c,path(10,u=>p(u,32*j*(1-.17*sin(u*PI)))),2.7,l,.84)
   if(i%2===0)star(c,...p(0,96),5,l,.98)
  }
 }else if(k==='poison'||k==='jelly'||k==='spring'){
  let prev
  for(let i=0;i<(low?6:11);i++){
   const a=i*2.4,d=42+i%5*19,x=d*grow*cos(a+t),y=d*grow*.5*sin(a+t)-pulse*(12+i%4*12),s=6+i%4*5
   if(k==='spring'){
    const f=path(18,u=>[x*u,y*u-40*sin(PI*u)])
    ribbon(c,f,13,h,.66);ribbon(c,f,4,l,.7);glow(c,x,y-24,46,l,.33)
   }
   if(k==='jelly'&&prev&&i<7)zap(...prev,x,y,i)
   prev=[x,y];glow(c,x,y,s*1.5,h,.84);arc(x,y,s,0,T,2.5,l,.85,1);arc(x,y,s*.77,3.4,1.36,4,l,1,1)
  }
 }else if(k==='crystal'){
  for(let i=0;i<9;i++){const a=i*T/9,x=98*cos(a),y=48*sin(a),z=grow*(1.1+.52*cos(3*a))
   gem(x,y,.23*cos(a),z,true);star(c,x-7*z,y-38*z,7,l,.95)}
 }else if(['tail','ember','ghost'].includes(k)){
  if(k==='tail')for(let i=0;i<3;i++){
    let f=u=>[-139+280*u,39-i*16-66*sin(u*PI)+20*t]
    const p=path(30,u=>f(u*grow));ribbon(c,p,24-i*4,h,.86);ribbon(c,p,8,l,.9);flame(...f(grow),.62,i)
  }else for(let i=0;i<7;i++){
   const a=i*T/7+t*(k==='ghost'?3:1),d=k==='ghost'?100-45*t:(65+44*cos(i*4))*grow
   flame(d*cos(a),d*sin(a)*.5-18*t,.59+.25*sin(i+8*t),i)
  }
 }else if(['flower','rain','pollen'].includes(k)){
  for(let i=0;i<(k==='flower'?10:N);i++){
   const a=i*2.4+t,x=(68+45*cos(i*7))*cos(a),y=(34+24*sin(i*3))*sin(a)
   if(k==='flower'){let b=i*PI/5+t;petal(8*cos(b),5*sin(b),b+PI/2,grow*(i%2?1.55:2.77))}
   if(k==='rain')petal(x+16*sin(t*7+i),y-94+125*t,a*3,.55+.2*sin(i))
   if(k==='pollen'){glow(c,x*grow,y*grow-t*40,35,h,.37);star(c,x*grow,y*grow-t*40,4+i%5,l,.94)}
  }
  glow(c,0,0,40,l,.95)
 }else{
  const n=k==='strangle'?8:k==='bindOne'?4:k==='bamboo'?9:6
  for(let i=0;i<n;i++){
   const a=i*T/n,x=101*cos(a),y=51*sin(a)
   const p=path(24,u=>{let v=u*grow,w=a+v*(k==='strangle'?3.5:k==='bind'?3:1.5)
    if(k==='bamboo')return [x*(.73+.3*v),y-44*v]
    if(k==='roots')return [x*v+8*sin(v*7),y*v-56*v*v]
    return [cos(w)*100*(1-.76*v),sin(w)*50*(1-.76*v)-v*(k==='bindOne'?36:67)+v*13*sin(i+v*8+t*7)]})
   ribbon(c,p,16,h,.99);ribbon(c,p.map(([X,Y])=>[X-2,Y-2]),4,l,.77)
   petal(...p[17],a,grow*.68,true);petal(...p[22],-a,grow*.53,true)
  }
 }
 for(let i=0;i<N;i++){const a=i*2.4+t,d=(43+i%8*13)*grow
  star(c,d*cos(a),d*sin(a)*.5-(i%6)*pulse*11,1.8+i%4,l,.95*pulse)}
 c.restore()
}}))
})();
})(SB);
const M=new Map();for(const g of [SB.astro,SB.heroes,SB.recipes,SB.enemies])for(const s of (g||[]))if(s&&s.id&&typeof s.draw==='function'&&!M.has(s.id))M.set(s.id,s);
window.FXA1222={size:M.size,has:id=>M.has(id),fallback:id=>!!(M.get(id)||{}).fallback,draw(c,id,t,r,low){const s=M.get(id);if(!s)return false;s.draw(c,t,r,!!low);return true}};
})();
