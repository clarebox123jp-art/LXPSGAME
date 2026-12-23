(()=>{
/* ★ 效能(外觀不變)：柔光改用預先畫好的 256px 漸層貼圖(依顏色快取、所有特效檔共用)，以最近點取樣貼上(柔光沒有細節，與即時漸層看不出差)，
   並依整體透明度把看不到(<1.5/255)的外圈裁掉不畫。 */
const GQ=window.__fx20g||(window.__fx20g={m:new Map()});
function gspr(key,stops){let s=GQ.m.get(key);if(s){if(GQ.m.size>48){GQ.m.delete(key);GQ.m.set(key,s)}return s}
 const cv=document.createElement('canvas');cv.width=cv.height=256;const q=cv.getContext('2d'),g=q.createRadialGradient(128,128,0,128,128,128),st=[];
 for(const [z,col] of stops){g.addColorStop(z,col);st.push([z,col==='transparent'?0:col.length===9?parseInt(col.slice(7),16)/255:1])}
 q.fillStyle=g;q.fillRect(0,0,256,256);s={cv,st};if(GQ.m.size>=80)GQ.m.delete(GQ.m.keys().next().value);GQ.m.set(key,s);return s}
function gdraw(c,s,x,y,rx,ry,a){if(!(a>0)||!(rx>0)||!(ry>0))return;const st=s.st,th=.0059/a;let t=1,i=st.length-1;
 if(st[0][1]<th)return;for(;i>0;i--){const a0=st[i-1][1],a1=st[i][1];if(a0>=th){if(a1<th)t=st[i-1][0]+(st[i][0]-st[i-1][0])*(a0-th)/(a0-a1);else t=st[i][0];break}}
 if(t>1)t=1;if(!(t>0))return;const sm=c.imageSmoothingEnabled,ga=c.globalAlpha,o=128-128*t,w=256*t;c.globalAlpha=a;c.imageSmoothingEnabled=false;
 c.drawImage(s.cv,o,o,w,w,x-rx*t,y-ry*t,2*rx*t,2*ry*t);c.imageSmoothingEnabled=sm;c.globalAlpha=ga}
const clamp=x=>Math.min(1,Math.max(0,x)),sin=Math.sin,cos=Math.cos,R=i=>(sin(i*92.77+7)*4219.3%1+1)%1,cache=new Map
function at(c,x,y,a,fn){c.save();try{c.translate(x,y);c.globalAlpha*=clamp(a);fn()}finally{c.restore()}}
function haze(c,x,y,r,k,a){if(!(r>0))return;const b=gspr(k+'|z',[[0,k],[.44,k+'65'],[1,k+'00']]),o=c.globalCompositeOperation;c.globalCompositeOperation='lighter';gdraw(c,b,x,y,r,r,c.globalAlpha*clamp(a));c.globalCompositeOperation=o}
function facet(c,x,y,w,h,rot,k,a=1){at(c,x,y,a,()=>{c.rotate(rot);c.fillStyle=k;c.beginPath();c.moveTo(0,-h);c.lineTo(w,0);c.lineTo(0,h);c.lineTo(-w,0);c.fill();c.fillStyle='#ffffefaf';c.beginPath();c.moveTo(0,-h);c.lineTo(w,0);c.lineTo(-w,0);c.fill()})}
function dust(c,x,y,p,k,n,reach,up=false){for(let i=0;i<n;i++){let z=(p*(.65+R(i+1)*.8)+R(i))%1,t=R(i+55)*6.283,r=reach*(.15+.85*z),s=1+R(i+27)*2,X=x+cos(t)*r,Y=y+(up?-z*reach:sin(t)*r*.62),a=sin(z*3.14);if(i%3)facet(c,X,Y,s*.5,s*(1+R(i)*2),up?.3*sin(i+p):t+1.57,k,a);else{haze(c,X,Y,s*4,k,a*.45);facet(c,X,Y,s*.65,s,0,'#fffbe4',a)}}}
function path(c,d,k,w){let b=new Path2D(d);if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke(b)}else{c.fillStyle=k;c.fill(b)}}


function shade(c,x,y,w,h,a){
 gdraw(c,gspr('#09172b|d',[[0,'#09172be8'],[1,'#09172b00']]),x,y,Math.abs(w),Math.abs(h),c.globalAlpha*clamp(a))}
function wake(c,xy,p,k,n){
 if(!n||p<=0)return
 let len=Math.min(.33,p),start=xy(p-len),head=xy(p)
 if(Math.hypot(head[0]-start[0],head[1]-start[1])<1)return
 let plus=[],minus=[]
 for(let i=0;i<=n;i++){
 let t=i/n,u=p-len*t,[x,y]=xy(u),[X,Y]=xy(u+.0001),r=5*(1-t)**1.25/Math.max(.00001,Math.hypot(X-x,Y-y))
 plus.push([x+(Y-y)*r,y-(X-x)*r]);minus.push([x-(Y-y)*r,y+(X-x)*r])}
 let g=c.createLinearGradient(...start,...head);g.addColorStop(0,k+'00');g.addColorStop(.52,k+'44');g.addColorStop(1,k+'db')
 c.beginPath();c.moveTo(...plus[0]);for(let v of plus)c.lineTo(...v);for(let v of minus.reverse())c.lineTo(...v);c.closePath();c.fillStyle=g;c.fill()
}
function pearl(c,x,y,k){
 at(c,x,y,1,()=>{let g=c.createRadialGradient(-3,-4,.6,0,0,9)
 for(let [v,s] of [[0,'#ffffff'],[.27,'#fffceb'],[.62,k],[.87,'#423050'],[1,k]])g.addColorStop(v,s)
 c.fillStyle=g;c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill()
 path(c,'M-6 3Q-1 10 6 4',k+'bd',1.4);facet(c,-3,-4,1.6,2.5,.45,'#ffffff')})
}
let tree
function crown(){
 if(tree)return tree
 let b=document.createElement('canvas');b.width=640;b.height=600
 let g=b.getContext('2d');g.scale(4,4);g.translate(80,126);g.lineCap='round'
 function vine(d,w){if(w>1.6)at(g,1,1.4,.74,()=>path(g,d,'#102c38',w+1.5));path(g,d,'#15574d',w+1);path(g,d,'#72dfa0',w);at(g,-.38,-.38,.93,()=>path(g,d,'#e1ffba',w*.31))}
 function spray(x,y,a,l,depth,id){
 let X=x+l*cos(a),Y=y+l*sin(a)
 vine('M'+x+' '+y+' Q'+(x+l*.55*cos(a+.26))+' '+(y+l*.55*sin(a+.26))+' '+X+' '+Y,depth*.75+.38)
 if(depth>0){for(let side of [-1,1])spray(X,Y,Math.max(-2.1,Math.min(.19,a+side*(.38+R(id+side)*.31))),l*.71,depth-1,id*3+side)}
 if(depth<2)for(let j=0;j<5;j++){
 let h=(j+1)*.21,r=R(id*9+j),A=a+(j===4?0:j%2?1:-1)*(.6+.53*r)
 at(g,x+(X-x)*h,y+(Y-y)*h,1,()=>{g.rotate(A);g.scale(.6+r*.48,.7+r*.4)
 let d='M0 0Q3 -3.6 7 0Q3 3.3 0 0';at(g,.5,.72,.62,()=>path(g,d,'#0d4d41'));path(g,d,'#206d54',.8);path(g,d,['#86f6ac','#a5f195','#45cc92','#ccffad'][j%4]);path(g,'M0 0Q3 -2.9 7 0Z','#dcffbbac')})}
 }
 for(let side of [-1,1]){
 g.save();g.scale(side,1)
 for(let j=0;j<6;j++){let X=12+j*6,Y=9-j*2;vine('M2 -22 C'+(j*2)+' -3 '+X+' -17 '+X+' '+Y,2.5-j*.18);vine('M'+(X-4)+' '+(Y-8)+' q9 1 13 8',1)}
 vine('M-7 0 C-19 -21 24 -26 10 -48 Q5 -57 0 -46',5)
 vine('M6 -26 Q15 -46 35 -48',3)
 vine('M11 -46 Q4 -57 3 -68',2.5)
 for(let [j,[x,y,a,l]] of [[29,-47,-.42,13],[16,-48,-.93,16],[4,-61,-1.31,15],[21,-44,-.19,12]].entries())spray(x,y,a,l,2,j+side*19)
 g.restore()
 }
 vine('M-14 -2C17 -12 -19 -23 8 -34',4)
 vine('M15 -3C-15 -10 11 -24 -7 -32',3)
 const heart='M0 -30C-26 -45 -7 -58 0 -46C7 -58 26 -45 0 -30Z'
 vine(heart,2);g.globalCompositeOperation='destination-out';path(g,heart,'#000')
 tree=b;return b
}
function level(q){return window._mzFxOff||window.OP_FXOFF||window.MZ_RM||typeof OP_FXOFF!=='undefined'&&OP_FXOFF?2:Math.max(q||0,window.mzLite===true||typeof mzLite!=='undefined'&&mzLite===true?1:0)}
function sig(c,f,p,q=0){
 if(!['sigOrb','sigBell','sigFlash','sigTree'].includes(f.k))return false
 if(p<0||p>=1||f.t<0)return true
 q=level(q);let n=q>=2?0:q?9:24,t=f.t??p*f.life,k=/^#[a-f0-9]{6}$/i.test(f.c)?f.c:'#ffc14a',end=clamp((1-p)*(f.k==='sigTree'?22:5))
 at(c,f.x,f.y,end*(.56+.44*clamp(p*(f.k==='sigTree'?65:18))),()=>{
 c.lineCap='round';c.lineJoin='round'
 if(f.k==='sigOrb'){
 let xy=u=>[(f.x2-f.x)*u,(f.y2-f.y)*u-sin(u*Math.PI)*45], [x,y]=xy(p)

 wake(c,xy,p,k,n)
 for(let i=n;i>0;i--){let v=i/n,u=p-v*Math.min(.33,p),s=(1-v)**1.3;if(!s||!p)continue;let [X,Y]=xy(u);facet(c,X,Y+sin(i*3+p*19)*10*v,s*(1+R(i)),s*(1+R(i)*4),1.1,i%2?k:'#fff9c9',s*clamp(p*4))}
 haze(c,x,y,23,k,.52);dust(c,x,y,p,k,n,17+52*p**9);if(p>.76)haze(c,x,y,22+50*(p-.76),k,(p-.76)*1.7);pearl(c,x,y,k)
 }else if(f.k==='sigTree'){

 let u=clamp(.035+t*2.6),T=q>=2?0:t
 shade(c,1,2,54*u,13,.63);shade(c,0,1,19*u,6,.86);at(c,0,0,.83,()=>{let scale=1-(1-u)**3;c.scale(.7+scale*.3,scale)
 haze(c,0,-78,64,'#5cfc9a',.29);haze(c,0,-5,33,'#76ff98',.24)
 if(u>.11){c.globalAlpha*=clamp((u-.11)*4);c.drawImage(crown(),-80,-126,160,150)}if(q===0&&u>.35)for(let j=0;j<9;j++){let a=T*1.6+j*2.4;facet(c,(j%2?1:-1)*(12+4*j),-90+j*4,1.2,3.1,.6*sin(a),"#ceffac",.32+.26*sin(a))}})
 if(u<.55)at(c,0,0,1-clamp((u-.16)*3),()=>{haze(c,0,-5,14,"#71ff99",.5);for(let side of [-1,1])facet(c,side*4,-6,3,8,side*.78,"#a5ffaf")});for(let j=0;j<n&&u>.35;j++){let z=(T*(.23+.2*R(j))+R(j+9))%1,x=(j%2?1:-1)*(15+R(j+6)*49)+3*sin(j+T*2),y=6-z*110*u,a=sin(z*Math.PI)*clamp((u-.35)*3),r=1+R(j*4+8)
 haze(c,x,y,5*r,'#53ff8c',a*.55);facet(c,x,y,r*.74,r*1.65,sin(j+T),'#8bff92',a)}
 }else if(f.k==='sigFlash'){
 let w=55*(1-.72*(1-clamp(p*5))**3)
 at(c,0,0,1,()=>{c.rotate(-.65);haze(c,0,0,30,'#6dcaff',.6)
 for(let [r,k,a] of [[6,'#479dfa',.33],[3,'#71ddff',.68],[1.25,'#f2ffff',.97]])at(c,0,0,a,()=>{c.beginPath();c.moveTo(-w,5);c.quadraticCurveTo(0,-5-2*r,w,5);c.quadraticCurveTo(0,-5+2*r,-w,5);let grad=c.createLinearGradient(-w,0,w,0);for(let [pos,col] of [[0,k+"00"],[.35,k],[.65,k],[1,k+"00"]])grad.addColorStop(pos,col);c.fillStyle=grad;c.fill()})
 facet(c,0,0,2.6,15-6*p,0,'#dfffff');for(let side of [-1,1])dust(c,w*side,5,p,'#8adeff',n>>1,15)})
 c.font='900 24px "Microsoft JhengHei",sans-serif';c.textAlign='center';c.strokeStyle='#1c1334';c.lineWidth=5;c.strokeText('再按！',0,-39);c.fillStyle='#fffde9';c.fillText('再按！',0,-39)
 }else{
 let big=f.n>=5,S=big?1:.72,ringStrength=clamp((f.n||1)/5)
 shade(c,54,40,32*S,7,.34);haze(c,54,-1,40+8*ringStrength,"#ffc962",.19+.13*ringStrength);at(c,54,-1,.58,()=>{let s=S*(.55+.45*clamp(p*7)+.1*sin(12*p)*(1-p));c.scale(s,s);c.rotate(q>=2?0:.22*sin(19*p)*(1-p));haze(c,0,0,42,'#ff911d',.32)
 let g=c.createLinearGradient(-23,0,22,0);['#8f3b14','#ffbc28','#fffac3','#ffac12','#a84309','#ffe36c'].forEach((k,i)=>g.addColorStop(i/5,k))
 facet(c,0,-24,5,8,0,'#ffd447');
 let d='M-23 17Q-14 10 -15 -7C-15 -28 15 -28 15 -7Q14 10 23 17Q0 25 -23 17Z';path(c,d,'#562b19',3);path(c,d,g);path(c,'M-17 10Q0 17 17 10L22 16Q0 23 -22 16Z','#8a380c');path(c,'M-18 12Q0 19 18 12','#fff2ab',2);path(c,'M-23 17Q0 25 23 17Q0 32 -23 17Z','#52230e');path(c,'M-22 18Q0 32 22 18','#ffe28e',1.5);path(c,'M-13 -7Q0 -3 13 -7','#843115',2);path(c,'M-12 -8Q0 -4 12 -8','#fff8b6',1);path(c,'M-10 -10Q-8 -16 -4 -16','#fffcd5',2);shade(c,1,1,9,10,.58);facet(c,0,23,4,6,0,'#ffbc32');facet(c,2,-2,5,9,0,'#ae450d');facet(c,2,-2,3,6,0,'#fffbce')
 for(let i of [-1,1])facet(c,34*i,0,2,9,i*1.45,'#fff293')})
 dust(c,54,0,p,'#ffd341',big?n:n>>1,big?54:32)
 for(let i=0;i<(big?n:n>>1);i++){let z=clamp(p*(1.15+R(i+7)*.72)),x=(R(i)-.5)*(big?172:110)*(1-(1-z)**3);facet(c,x,43+R(i+9)*9-9*sin(z*Math.PI),1.1,1+R(i+8)*6,-x*.013,'#ffcb56',sin(z*Math.PI)*.83)}
 }
 });return true}
window.Sig04={sig,level,haze,facet}
})()
;// After fx_elements.js. Cache painted miniatures once; no path drawing per frame.
(()=>{
const fx=window.Sig04;if(!fx)return;
const art={
 regen:['#45ec72','M-19 16Q-24-11 20-20Q23 17-15 18Z','M-19 18L12-13M-5 4L-6-6M-5 4L7 4'],
 shield:['#5bcfff','M0-21L19-11L17 9L0 21L-17 9L-19-11Z','M-11-7L0-13L11-7L0-2Z M0-2V13'],
 invinc:['#ffca27','M0-23L6-7L22-6L10 5L14 21L0 12L-14 21L-10 5L-22-6L-6-7Z','M0-14L-4-3L-12-2M0 0L8 11'],
 haste:['#44f3eb','M-19 18Q-16-16 23-20L15-5L5-2L13 0L5 9L-7 11Z','M-20 19L12-11M-9 7L-6-3'],
 dr:['#838aff','M-19-13L0-20L19-13Q18 12 0 22Q-18 12-19-13Z','M-11-6L0-11L11-6M-9 0L0 7L9 0'],
 atkup:['#ff6121','M-3-23Q13-15 9-3L17-10Q26 17 0 21Q-24 18-16-8L-10-1Q-2-8-3-23Z','M-6 11Q0 6 1-3Q9 6 4 13Z'],
 awaken:['#ff2143','M-15-3L0-23L15-3L0 23Z','M-11-3L0-9L10-3L0 1Z M0 1V13'],
 pure:['#f1faff','M-17 19L-18-4L-11 1L-10-13L-3-7Q0-20 20-21Q19 12-17 19Z','M-12 14L12-13M-3 4L9 3'],
 deathless:['#ff435c','M0 20C-42-5-14-30 0-12C15-30 42-5 0 20Z','M-14-3Q-13-12-7-9'],
 guard:['#ffb629','M-20-14L-8-6L0-21L8-6L20-14L15 8L0 19L-15 8Z','M-12 1H12M0-6V10'],
 flash:['#ff922b','M-21 17L-8 1L-16-6L-2-7L13-22L10-9L22-7L9 3L7 16L0 9Z','M-9 7L8-10'],
 reflect:['#d383ff','M-18 2L-8-16L10-21L19-7L11 14L-8 20Z','M-11 3L3-12M-4 8L11-7'],
 react:['#21edff','M-1-22L4-6L21-4L6 4L1 22L-5 6L-21 3L-6-4Z','M-6 0H6M0-8V8'],
 /* ★ 12-23 原本完全不顯示的四種增益補上小圖示：詠唱護盾、不耗耐力、耐力回復加快、控制免疫 */
 chG:['#b79bff','M0-21L19-11L17 9L0 21L-17 9L-19-11Z','M0-11L3-3L11-3L5 2L7 10L0 5L-7 10L-5 2L-11-3L-3-3Z'],
 staFree:['#57e88a','M1-23Q17-3 13 9Q9 21 0 21Q-9 21-13 9Q-17-3 1-23Z','M-6 6Q-5 14 3 15'],
 staUp:['#b4ec3c','M-18 1L0-19L18 1L10 3L0-8L-10 3Z M-18 18L0-2L18 18L10 20L0 9L-10 20Z','M-9-3L0-13L9-3'],
 ctrlImmune:['#ffd98a','M0-22L18-11V9L0 22L-18 9V-11Z','M-9 0L-2 8L10-7']
};
const alias={spdUp:'haste',start:'haste',blkUp:'dr',sureBlock:'dr',relay:'guard',dribble:'flash'};
const cache=new Map();
function icon(id){
 if(cache.has(id))return cache.get(id);
 const [k,d,h]=art[id],b=document.createElement('canvas');b.width=b.height=72;
 let c=b.getContext('2d');c.translate(36,36);c.lineJoin=c.lineCap='round';
 let g=c.createLinearGradient(-6,-17,7,18);
 g.addColorStop(0,'#ffffff');g.addColorStop(.37,k);g.addColorStop(.65,k);g.addColorStop(1,id==='pure'?'#84b5fa':'#462575');
 let path=new Path2D(d);c.save();c.translate(2,4);c.strokeStyle='#12192bcc';c.lineWidth=7;c.stroke(path);c.fillStyle='#253254';c.fill(path);c.restore();c.shadowBlur=8;c.shadowColor=k;c.strokeStyle='#172039dc';c.lineWidth=7;c.stroke(path);c.shadowBlur=0;c.fillStyle=g;c.fill(path);c.save();c.clip(path);let rim=c.createLinearGradient(-16,-14,12,18);rim.addColorStop(0,'#ffffffbf');rim.addColorStop(.45,'#ffffff00');rim.addColorStop(.52,'#101b4f43');rim.addColorStop(1,'#17073a92');c.fillStyle=rim;c.fillRect(-28,-28,56,56);c.restore();
 c.strokeStyle=k;c.lineWidth=2;c.stroke(path);c.lineWidth=3.5;c.save();c.translate(1,2);c.strokeStyle='#121d4866';c.stroke(new Path2D(h));c.restore();c.strokeStyle=id==='pure'?'#6598dc':'#ffffed';c.stroke(new Path2D(h));
 cache.set(id,b);return b
}
fx.buff=(c,o)=>{ o={...o,q:fx.level(o.q)};
 if(o.front&&o.unsafe)return true;
 let ids=[];for(let key of o.keys){let id=alias[key]||key;if(Object.prototype.hasOwnProperty.call(art,id)&&!ids.includes(id))ids.push(id);if(ids.length===3)break}
 if(!ids.length||!(o.size>0))return true;
 const still=o.reduce||o.q>=2,t=still?0:o.time,sz=o.size,n=still?1:(!o.q&&ids.length===1?3:2),
 water=o.foot-sz*(o.depth||0),w=sz*.183;
 c.save();try{
 if(o.depth>0){c.beginPath();c.rect(o.x-sz,o.foot-sz*1.4,2*sz,Math.max(0,water-o.foot+sz*1.4));c.clip()}
 const alpha=c.globalAlpha;
 for(let j=0;j<ids.length;j++){
 for(let i=0;i<n;i++){
 const a=still?[.36,2.78,1.57][j]:t*1.87+(j/ids.length+i)*2*Math.PI/n+.24,
 z=Math.sin(a);if((z>=0)!==!!o.front)continue;
 const x=o.x+Math.cos(a)*sz*.475,
 y=o.foot-sz*(.24+j*.1-.063*z+.023*Math.sin(t*3+a*2));
 if(o.depth>0&&y-w*.5>=water)continue;
 const width=w*(.93+.09*z);
 c.globalAlpha=alpha*(.86+.14*z);
 let k=art[ids[j]][0]; if(!still){fx.haze(c,x,y,width*.89,k,.19+.055*Math.sin(t*3+j*2+i));for(let h=0;h<(o.q?1:3);h++){let p=(t*(.62+.13*h+.04*j)+.39*h+j*.21+i*.7)%1;fx.facet(c,x+Math.sin(7*h+j*4+p*3)*width*.58,y+width*(.48-p),.8,1.5+h*.6,p,k,Math.sin(p*3.14))}} c.drawImage(icon(ids[j]),x-width/2,y-width/2,width,width)
 }}
 }finally{c.restore()}
 return true
}
})();



