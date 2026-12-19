// Load after fx_elements.js. Canvas coordinates remain in world space.
(()=>{
const F=window.FXE;if(!F||F.fx1219f)return;
let Q=0;const set=F.setQ;
F.setQ=function(q){Q=Math.max(0,Math.min(2,q|0));return set?.call(this,q)};
const colors=window.EL9?Object.fromEntries(EL9.K.map(k=>[k,EL9.C[k].main])):{fire:'#ff5721',water:'#249fff',ice:'#78ebff',thunder:'#ffd925',wind:'#33eac4',grass:'#87ed30',light:'#ffe799',earth:'#e9984d',dark:'#ac58ff'};   // Claude 12-19：改用老師定稿的九元素主色(雷改紫色)
const tau=Math.PI*2,{sin,cos}=Math,cl=x=>Math.max(0,Math.min(1,x)),ease=p=>1-(1-p)**3;
const count=n=>Math.ceil(n*[1,.62,.34][Q]),white='#fffde9';
function local(c,x,y,a,fn){c.save();try{c.translate(x,y);c.globalAlpha*=cl(a);fn()}finally{c.restore()}}
function line(c,color,w,...xy){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...xy.slice(0,2));for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.stroke()}
function oval(c,x,y,r,h,color,w=0){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}else{c.fillStyle=color;c.fill()}}
/* ★ Claude 12-19 效能：光暈改成每種顏色只畫一次 64px 小圖，之後縮放貼上(外觀相同，不再每顆粒子每幀建立漸層) */
const GLOW=new Map();function glowImg(k){let b=GLOW.get(k);if(b)return b;b=document.createElement('canvas');b.width=b.height=64;const g=b.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,k);r.addColorStop(1,'transparent');g.fillStyle=r;g.fillRect(0,0,64,64);if(GLOW.size>40)GLOW.clear();GLOW.set(k,b);return b}
function glow(c,x,y,r,k){if(r<=0)return;c.drawImage(glowImg(k),x-r,y-r,2*r,2*r)}
function gem(c,k,x,y,r,a=0){local(c,x,y,1,()=>{c.rotate(a);c.fillStyle=k;c.beginPath();c.moveTo(0,-r);for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,r,0);c.rotate(Math.PI/2)}c.fill()})}
function bolt(c,x,y,X,Y,t,k){
 let pts=[x,y];for(let i=1;i<7;i++){let j=sin(i*19+t)*.12;pts.push(x+(X-x)*i/7+j*(Y-y),y+(Y-y)*i/7-j*(X-x))}
 pts.push(X,Y);line(c,k,3,...pts);line(c,white,.95,...pts)
}
function part(c,e,x,y,r,a,t){
 const k=colors[e];local(c,x,y,1,()=>{
 c.rotate(a);c.scale(r/10,r/10);
 if(e==='thunder'){bolt(c,-9,0,10,0,t*8,k);return}
 if(e==='light'){glow(c,0,0,14,k);gem(c,white,0,0,10);return}
 if(e==='dark'){glow(c,0,0,14,k);oval(c,0,0,6,5,'#290948');gem(c,'#edaeff',2,-3,4);return}
 if(e==='water'){oval(c,0,0,7,4,k);oval(c,2,-1,3,1.4,white);return}
 c.fillStyle=k;c.beginPath();c.moveTo(-10,0);
 if(e==='grass'||e==='wind'){c.bezierCurveTo(-4,-7,6,-5,12,-3);c.quadraticCurveTo(4,e==='wind'?0:9,-10,0)}
 if(e==='fire'){c.bezierCurveTo(-2,5,7,10,9,0);c.bezierCurveTo(8,-9,-5,-1,-14,-8);c.lineTo(-5,0)}
 if(e==='earth'){c.lineTo(-3,-7);c.lineTo(8,-4);c.lineTo(6,6);c.lineTo(-5,5)}
 if(e==='ice'){c.lineTo(1,-5);c.lineTo(13,0);c.lineTo(2,5)}
 c.closePath();c.fill();line(c,e==='earth'?'#914622':white,1.35,-7,0,1,-1,7,e==='grass'?-3:0)
 })}
function arc(c,k,r,start,end,w){
 const g=c.createLinearGradient(r*cos(start),r*sin(start),r*cos(end),r*sin(end));
 g.addColorStop(0,'transparent');g.addColorStop(.53,k);g.addColorStop(.93,white);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.beginPath();c.arc(0,0,r,start,end);
 for(let i=16;i>=0;i--){let u=i/16,a=start+(end-start)*u,d=r-w*sin(Math.PI*u);c.lineTo(d*cos(a),d*sin(a))}c.fill()
}
function slash(c,f,p){
 let e=f.el,k=colors[e];if(!k)return false;
 local(c,f.x,f.y,cl((1-p)*2),()=>{
 c.rotate(f.a||0);let R=f.fin?58:46,b=-1.1+2.2*ease(cl(.06+p*1.6)),a=-1.1+1.95*p*p;
 arc(c,k+'65',R+5,a,b,20);arc(c,k,R,a,b,f.fin?14:10);arc(c,white,R-1,a,b,2.3);
 if(f.fin||e==='wind')arc(c,k,R-15,a-.24,b-.1,4);
 if(Q===0){local(c,0,0,.65,()=>{c.globalCompositeOperation='lighter';arc(c,k,R+1,a,b,6)})}let x=R*cos(b),y=R*sin(b);glow(c,x,y,18,k);gem(c,white,x,y,10);
 const n=count(f.fin?18:12);
 for(let i=0;i<n;i++){let u=(i+.35)/n,d=R+(5+14*p)*sin(i*17+2),t=a+(b-a)*u;
 part(c,e,d*cos(t),d*sin(t),(.45+u*.6)*(f.fin?10:7),t+1.3+p*2,p)}
 if(e==='thunder')bolt(c,R*cos(a),R*sin(a),x,y,p*24,k)
 });return true
}
function burst(c,e,p,r){
 let d=ease(p)*r,k=colors[e],n=count(16);
 glow(c,0,0,Math.max(0,36-60*p),k);gem(c,white,0,0,26*(1-p)**3,.4);
 oval(c,0,0,d*.85,d*.85,k,2*(1-p)+.2);
 for(let i=0;i<n;i++){let a=tau*i/n+.35,l=(.85+.23*sin(i*17))*d,x=cos(a)*l,y=sin(a)*l;
 if(i%2===0){line(c,k,1.5,x*.61,y*.61,x,y);if(!Q){glow(c,x,y,9,k);gem(c,white,x,y,4)}}
 part(c,e,x,y,5+4*(1-p),a+p,p)}
}
function adv(c,f,p){if(!colors[f.el])return false;local(c,f.x,f.y,cl(1.5-p*1.6),()=>burst(c,f.el,p,58));return true}
function react(c,f,p){
 let key=f.el+'_'+f.el2;if(key==='ice_water'&&f.chill)key='chill';
 if(!['thunder_water','fire_water','water_fire','fire_ice','fire_wind','ice_water','chill'].includes(key))return false;
 local(c,f.x,f.y,cl((1-p)*4),()=>{
 const u=ease(p),n=count(18),r=14+58*u;
 if(key==='thunder_water'){
 oval(c,0,14,r,r*.42,'#2dbaff60');oval(c,0,14,r,r*.42,'#8fefff',2);
 for(let i=0;i<n;i++){let a=tau*i/n,x=r*cos(a),y=14+r*.42*sin(a);bolt(c,0,6,x,y,p*23+i,'#3edbff');if(i%2===0)bolt(c,x,y,r*cos(a+1),14+r*.42*sin(a+1),i+p*11,'#ffc941');gem(c,white,x,y,5)}return}
 if(key==='fire_water'||key==='water_fire'){
 let quench=key==='water_fire';
 local(c,0,0,1-cl(p*2),()=>burst(c,'fire',p*1.2,35));
 if(quench)local(c,0,0,1-cl((p-.35)*3),()=>{
 let y=Math.min(12,-83+340*p),g=c.createLinearGradient(0,-87,0,14);
 g.addColorStop(0,'#42beff00');g.addColorStop(.65,'#21b3ffa0');g.addColorStop(1,'#ddffff');
 for(let i=-2;i<=2;i++){
 let x=i*8,t=sin(p*21+i)*8;c.beginPath();c.moveTo(x*1.5,-88);
 c.bezierCurveTo(x+t,-59,x*.52-t,y-27,x*1.1,y);
 c.lineWidth=i%2?4:10;c.strokeStyle=g;c.stroke();
 part(c,'water',x*1.1,y,11,1.57,p)}
 if(y>0){oval(c,0,13,r,13,'#8ceaff',2);for(let i=0;i<count(12);i++){
 let j=i%2?1:-1;part(c,'water',j*(13+u*43),12-Math.abs(sin(i*17+p*5))*24,6,j*-1,p)}}});
 for(let i=0;i<n;i++){let t=cl((p-i%4*.06)*(quench?1.35:1.6));if(!t)continue;
 let x=sin(i*14)*t*48,y=10-t*(52+53*(i%5)/5);
 local(c,x,y,(1-t)*.87,()=>glow(c,0,0,17+30*t,quench?'#b7dffe':white));
 part(c,'water',x,quench?14-85*t+95*t*t:y,5,i+p,p)}
 return}
 if(key==='fire_wind'){
 for(let i=0;i<n;i++){let h=i/n,a=h*12+p*10,x=-64+120*p+cos(a)*(10+24*h)+34*h,y=42-46*p-76*h+sin(a)*11;glow(c,x,y,20,'#ff5526');part(c,'fire',x,y,13,a,p);gem(c,'#ffe684',x,y,6)}
 local(c,114*p-46,7-46*p,1,()=>{c.scale(1,.45);for(let j=0;j<3;j++)arc(c,'#78ffe5',48-j*8,p*8+j*2,p*8+j*2+3,5)});return}
 if(key==='fire_ice'){local(c,0,0,1-p,()=>burst(c,'fire',p,46));for(let i=0;i<n;i++){let a=tau*i/n;part(c,p<.32+.04*(i%5)?'ice':'water',cos(a)*r*.7,sin(a)*r*.65+66*p*p-20*p,12-5*p,a+p,p)}return}
 if(key==='chill'){burst(c,'ice',p,84);for(let i=0;i<6;i++){let a=i*tau/6;part(c,'ice',r*cos(a),r*sin(a),22*(1-p),a,p)}return}
 oval(c,0,22,42,12,'#61ceff90');for(let i=-3;i<=3;i++){let h=cl(p*4)*(.75+.25*cos(i*3));local(c,i*10,22,1,()=>{c.rotate(i*.16);c.scale(.85,h);part(c,'ice',0,-30,30,-1.57,p);gem(c,white,0,-66,5+3*sin(p*13+i))})}
 });return true
}
function label(c,s,y,k){c.font='900 24px "Microsoft JhengHei",sans-serif';c.textAlign='center';c.strokeStyle='#1c1334';c.lineWidth=5;c.lineJoin='round';c.strokeText(s,0,y);c.fillStyle=k;c.fillText(s,0,y)}
function sig(c,f,p){
 if(!['sigTree','sigBell','sigFlash','sigOrb'].includes(f.k))return false;
 local(c,f.x,f.y,cl((1-p)*(f.k==='sigTree'?25:4)),()=>{
 if(f.k==='sigOrb'){
 let n=count(15),k=f.c||'#ffdd84';
 for(let i=n;i>=0;i--){let u=i/n,t=Math.max(0,p-u*.3),x=(f.x2-f.x)*t,y=(f.y2-f.y)*t-sin(t*Math.PI)*45;
 local(c,x,y,1-u,()=>{glow(c,0,0,20-u*16,k);if(i===0){oval(c,0,0,7,7,white);gem(c,white,0,0,18,p*4)}else gem(c,white,0,6*sin(u*9),3)})}
 }else if(f.k==='sigFlash'){
 c.rotate(-.65);let r=55*ease(cl(p*5));glow(c,0,0,29,'#6dcaff');gem(c,white,0,0,21);c.scale(1,.11);gem(c,'#82ceff',0,0,r);gem(c,white,0,0,r*.86)
 c.scale(1,1/.11);c.rotate(.65);label(c,'再按！',-39,white)
 }else if(f.k==='sigBell'){
 let big=f.n>=5;oval(c,0,28,(big?108:52)*ease(p),30*ease(p),'#ffd446',big?4:2);
 c.rotate(.12*sin(p*23)*(1-p));let gold=c.createLinearGradient(-36,0,36,0);['#c67315','#ffffae','#f5a825','#fff5a5'].forEach((k,i)=>gold.addColorStop(i/3,k));
 oval(c,0,-39,6,7,gold,3);c.beginPath();c.moveTo(-38,25);c.bezierCurveTo(-21,9,-40,-34,0,-34);c.bezierCurveTo(40,-34,21,9,38,25);c.closePath();c.fillStyle='#ffba202b';c.fill();c.strokeStyle=gold;c.lineWidth=3;c.stroke();
 for(let y of [-18,17,25])oval(c,0,y,y<0?23:y===17?33:38,5,gold,2);gem(c,gold,0,0,13);
 if(big)for(let i=0;i<count(16);i++){let a=i*tau/count(16);gem(c,white,95*ease(p)*cos(a),28+32*ease(p)*sin(a),7)}
 }else{
 let t=p*(f.life||10);oval(c,0,0,30,9,'#11262270');c.scale(1,ease(cl(t*2.5)));line(c,'#663615',13,0,0,-3,-29,3,-54);line(c,'#ce8a43',4,-3,-3,-6,-27,-1,-50);
 for(let i=-1;i<=1;i++){line(c,'#75451c',5,0,-21,i*22,-48);line(c,'#75451c',4,0,-5,i*17,0)}
 local(c,0,-55,1,()=>{c.rotate(.06*sin(4*t));for(let i=0;i<9;i++){let x=23*sin(i*2.4),y=12*cos(i*2.4)-i*2;oval(c,x,y,17,15,'#175c45');oval(c,x,y-4,16,14,i%2?'#6eb939':'#39974b');part(c,'grass',x-4,y-9,8,-.52,t);if(i%3===0)gem(c,'#ffffac',x+5,y,5)}})
 }});return true
}
function ground(c,o){
 let {S,near:b,B3:r=300,time:t=0,sniff:s}=o;
 if(o.k==='bball'&&b)local(c,b.x,b.y,1,()=>{
 let far=Math.hypot(S.x-b.x,S.y-b.y)>=r,k=far?'#ffcd53':'#ffffff85';
 oval(c,0,0,r,r,'#48221560',5);oval(c,0,0,r,r,k,2);c.setLineDash([12,9]);oval(c,0,0,r-6,r-6,k,2);
 if(far)for(let i=0;i<4;i++)arc(c,k,r+3,t+i*1.57,t+i*1.57+1,6)
 });
 if(o.k==='xiaoli'&&s)local(c,S.x,S.y,1,()=>{c.rotate(Math.atan2(s.y-S.y,s.x-S.x));c.translate(51+4*sin(t*6),0);glow(c,0,0,26,'#ffa632');for(let x of [-12,0]){line(c,'#6c420b',8,x,-10,x+10,0,x,10);line(c,'#fff28b',4,x,-10,x+10,0,x,10)}})
 for(let {e,end} of o.doom||[]){if(!e||e.hp<=0||end<=t)continue;let n=Math.ceil(end-t);local(c,e.x,e.y-(e.d?.h||70)-51,1,()=>{oval(c,0,0,39,21,'#200e38eb');oval(c,0,0,39,21,n<3?'#ff586c':'#c991ff',2);label(c,'☠ '+n,8,n<3?'#ffada6':white)})}
 return true
}
Object.assign(F,{elSlash:slash,elAdv:adv,elReact:react,sig,sigG:ground,fx1219f:true})
})();
