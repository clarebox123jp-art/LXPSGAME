/* Codex 1220 04_area 九類範圍效果(擴散環、消散煙、直線衝擊、落地範圍、爆發、倒下、元素反應、元素優勢、破碎)。
   由 Codex 04_area/stage.js 原樣抽出 modern／trail(含 basic、debris、glow 等)；改動只有：半徑與顏色可由遊戲傳入(opt.R、opt.C)。
   遊戲端負責把預覽中心(320,202)／直線起點(98,202)換成世界座標。 */
(()=>{
const realm=false;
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
const tau=Math.PI*2,{sin,cos,PI}=Math,cl=t=>Math.min(1,Math.max(0,t)),rand=i=>{let u=sin(i*131.73+51.1)*41768.4;return u-Math.floor(u)},palette=['#ffc351','#6cffe6','#ff974b','#b587ff','#ffbb61','#9deaff','#ff7740','#91eaff','#ffba45','#ff651d','#61ff96','#ff3454','#ffd968'];
function warn(d,p){let a={x:124,y:202},all={sh:'all',safe:[],x:0,y:0,w:640,h:360},circle={sh:'c',x:391,y:202,r:108},o=d.j?(d.mode==='hourglass'?{...circle,r:150}:d.mode==='flank'?{...a,sh:'f',a:0,r:735,sp:PI/2}:all):d.shape==='圈'?circle:d.shape==='環'?{...all,safe:[{...a,r:115}]}:d.shape==='扇'?{...a,sh:'f',a:0,sp:.82,r:360}:{...a,sh:'r',len:530,w:108,a:0};return {...o,dur:1,t:p,col:d.j?'r':'o',danger:true}}
function modern(c,d,p,opt){
let k=d.k,low=!!(opt.low||window.mzLite),off=!!(opt.off||window.OP_FXOFF||window._mzFxOff),q=off?.14:low?.43:1,r=rand,ink='#241935',white='#fffde2',color=realm?['#ffd34f','#5ee6cf','#ffa449','#ab8aff','#fc5388','#acc451','#ff6a23','#ff482f','#9270fd','#4bcfff','#92e7ff','#64d9ff','#f6b62c','#97e745'][d.i]:palette[keysFx.indexOf(k)],x=320,y=202;
c.save();c.lineCap='round';c.lineJoin='round';
function fill(C,a){c.fillStyle=C;c.globalAlpha=cl(a)*fade;c.fill()}
function stroke(C,w,a){c.strokeStyle=C;c.globalAlpha=cl(a)*fade;c.lineWidth=w;c.stroke()}
function path(A){c.beginPath();for(let j=0;j<A.length;j+=2)c.lineTo(A[j],A[j+1])}
function beam(A,C,w,a=1){path(A);stroke(C,w,a)}
function ellipse(X,Y,R,H,C,a,w=0,s=0,e=tau){c.beginPath();c.ellipse(X,Y,Math.abs(R),Math.abs(H),0,s,e);w?stroke(C,w,a):fill(C,a)}
function glow(X,Y,R,C,a=1,H=R,smoke=false){if(R<.4||a<=0)return;const A=cl(a*(smoke?.88:.64))*fade;if(!(A>0))return;const s=gspr(C+'|g',[[0,C+'bf'],[.3,C+'63'],[.7,C+'16'],[1,C+'00']]),o=c.globalCompositeOperation;if(!smoke)c.globalCompositeOperation='lighter';gdraw(c,s,X,Y,R,Math.abs(H),A);c.globalCompositeOperation=o}
function star(X,Y,S,C,a){glow(X,Y,S*2,C,a*.6);path([X,Y-S*1.6,X+S*.22,Y-S*.19,X+S,Y,X+S*.2,Y+S*.17,X,Y+S*1.6,X-S*.2,Y+S*.2,X-S,Y,X-S*.22,Y-S*.18]);fill(white,a*.81)}
function rock(X,Y,S,a,v){c.save();c.translate(X,Y);c.rotate(v);path([-S,0,-S*.6,-S*.7,S*.55,-S,S,S*.25,S*.4,S,-S*.6,S*.7]);fill('#583331',a);path([-S,0,-S*.6,-S*.7,S*.55,-S,S*.14,0]);fill('#ffe19a',a);path([S*.14,0,S*.55,-S,S,S*.25,S*.4,S]);fill('#b56739',a);c.restore()}
function debris(X,Y,R,C,t,n=46,stone=false){for(let j=0;j<Math.ceil(q*n);j++){let a=r(j+29)*tau,u=cl((t-r(j+13)*.19)/(.49+.47*r(j+5))),l=R*(.3+r(j+3))*(1-(1-u)**2),dx=cos(a)*l,dy=sin(a)*l*.42,h=(26+108*r(j+18))*4*u*(1-u),s=.8+r(j+9)*3.4,b=Math.min(1,u*15)*(1-u**3),xx=X+dx,yy=Y+dy-h;if(!b)continue;if(stone&&j%3===0){ellipse(xx,Y+dy,s*2,s*.6,ink,b*.46);rock(xx,yy,s*2.4,b,j+u*7)}else if(j%4===1)star(xx,yy,s,C,b);else{taper([xx-dx*.09,yy+7-15*u,xx,yy],C,s,b*.7);ellipse(xx,yy,s*.53,s*.53,white,b)}}}
function ring(X,Y,R,C,a=1,h=.49){glow(X,Y,R*1.22,C,a*.17,R*h*1.22);for(let w of [15,6,1.5])ellipse(X,Y,R,R*h,w<2?white:C,a*(w<2?.97:w===6?.36:.105),w)}
function scar(X,Y,R,C,t){for(let j=0;j<9;j++){let a=j*2.4,A=[X,Y];for(let b=1;b<6;b++){let l=R*b*.2*(.5+r(j)*.6)*cl(t*6),v=a+r(j*8+b)*.42;A.push(X+cos(v)*l,Y+sin(v)*l*.5)}beam(A,ink,4,.77);beam(A,C,1.6,.9-t*.8)}}
let fade=cl((1-p)*3.5);if(p<0)fade=1;
function taper(A,C,w,a){
let N=A.length-2,X=A[N],Y=A[N+1],x=A[0],y=A[1];if(Math.hypot(X-x,Y-y)<.2)return;
let g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,'transparent');g.addColorStop(.36,C+'57');g.addColorStop(1,C);let L=[],B=[];
for(let j=0;j<=N;j+=2){let f=Math.max(0,j-2),b=Math.min(N,j+2),r=Math.atan2(A[b+1]-A[f+1],A[b]-A[f]),h=w*.5*(j/N)**.91;L.push(A[j]-sin(r)*h,A[j+1]+cos(r)*h);B.unshift(A[j]+sin(r)*h,A[j+1]-cos(r)*h)}
path(L.concat(B));fill(g,a)}
function prism(X,Y,H,R,T){
if(H<1)return;
let rise=cl(H/34),top=[],base=[];R*=.4+.6*rise;
for(let m=0;m<5;m++){let a=1.57+m*tau/5+.22;top.push([X+cos(a)*R,Y-H+sin(a)*R*.51]);base.push([X+cos(a)*R*.86,Y+sin(a)*R*.38])}
let poly=(A,F,alpha)=>{path(A.flat());c.closePath();fill(F,alpha);stroke('#c4f5ff',.7,alpha*.58)};
ellipse(X+H*.12,Y+4,R*1.56,R*.44,ink,.42);ellipse(X,Y+1,R*1.08,R*.43,ink,.77);glow(X,Y,R*1.7,T,.39,R*.65);
for(let m of [2,3,1,4,0]){let n=(m+1)%5,P=top[m],Q=top[n],B=base[m],D=base[n],g=c.createLinearGradient(X,Y-H,X,Y);g.addColorStop(0,['#bcefff','#d6feff','#4574bf','#4563aa','#3885d9'][m]);g.addColorStop(.4,['#419dc6','#7ddeeb','#265593','#3e69ab','#263987'][m]);g.addColorStop(.77,T);g.addColorStop(1,'#205392');poly([P,Q,D,B],g,m===2||m===3?.29:.78);
if(m===0||m===4){let mid=[P[0]*.67+B[0]*.33,P[1]*.67+B[1]*.33];poly([Q,mid,[D[0],D[1]-H*.16]],'#dbffff',.36);beam([...P,...B],'#dbffff',1.15,.81);beam([B[0],Y-H*.22,Q[0],Y-H*.49],white,1.3,.79)}}
poly(top,'#baf6ff',.95);poly(top.map(([x,y])=>[X+(x-X)*.66,Y-H+(y-Y+H)*.66]),'#5ac5e8',.87);beam([...top[1],...top[2],...top[3]],white,1.7,1);star(...top[1],4,T,.82);for(let m=0;m<4;m++){let x=X+(m-1.5)*R*.65,y=Y+R*.32+sin(m)*3;poly([[x-5,y],[x+1,y-6],[x+6,y+1]],m%2?'#67cfe8':'#dcffff',.71)}}
function basic(K,X,Y,R,C,t){let u=cl(t),v=1-(1-u)**3,flash=cl(1-u*2.9),hard=['shield','brk'].includes(K);
if(K==='breath'||K==='line'){let fire=K==='breath',head=96+435*cl(u*2.65);for(let j=0;j<Math.ceil(49*q);j++){let f=j/Math.ceil(49*q),xx=98+f*431,b=cl((u-f*.36)*9),yy=Y+sin(f*25)*4+r(j)*13;if(!b)continue;glow(xx,yy,38,ink,.67*b,16,true);glow(xx,yy,32,C,.48*b,9);if(fire){yy+=sin(j*6.72)*9;let h=(18+74*r(j+6))*(.39+f*.72)*b*(.69+.3*sin(26*u+j));glow(xx,yy-h,29,'#503844',.45*b,36,true);path([xx-11,yy]);c.bezierCurveTo(xx-24,yy-h*.46,xx+17,yy-h*.56,xx+20*sin(u*22+j),yy-h);c.quadraticCurveTo(xx+24,yy-h*.46,xx+12,yy);fill(j%2?'#ff7317':'#ff3415',.62*b);glow(xx,yy-h*.28,19,'#ffb32a',b*.58,24);star(xx+sin(j)*11,yy-h-34*r(j)*u,2+r(j)*2,'#ffaa15',b)}}let end=cl((.68-u)*6);for(let j=0;j<5;j++){let A=[];for(let l=0;l<22;l++)A.push(96+(head-96)*l/21,Y-15+sin(l*.42+j+u*10)*(j+3)+(fire?(j-2)*l*.48:0));taper(A,j===4&&!fire?white:fire?[C,"#ffb51b",white,"#ffdb59",C][j]:C,fire?j===2?5:10:j===4?4:17,end*(fire?.36:.85))}glow(head,Y-14,56,C,end);debris(head,Y,66,C,u,30);return}
if(K==='arrows'){for(let j=0;j<Math.ceil(12*q);j++){let a=2.4*j,xx=X+cos(a)*Math.sqrt(j)*39,yy=Y+sin(a)*Math.sqrt(j)*19,z=cl((u-.032*j)*4.8),l=cl((u-.032*j-.21)*3);if(!z)continue;let ax=xx+78*(1-z),ay=yy-217*(1-z);if(z<1){for(let w of [12,5,2])taper([ax+33,ay-96,ax,ay],w===2?white:C,w,w===12?.24:.95);path([ax,ay+8,ax-4,ay-13,ax+3,ay-8,ax+12,ay-8]);fill(white,1);path([ax,ay+8,ax+3,ay-8,ax+12,ay-8]);fill('#278b75',.93);ellipse(xx,yy,9,2,ink,.4)}else{ellipse(xx,yy,15,4,ink,.55);beam([xx-10,yy+1,xx,yy,xx+8,yy-4],C,1.4,.67*(1-l));ring(xx,yy,4+l*29,C,1-l);star(xx,yy,19*(1-l),C,1-l)}}debris(X,Y,R,C,cl((u-.18)*1.3),30);return}
if(K==='brk'){scar(X,Y,62,C,u);debris(X,Y,81,C,u,34,true);glow(X,Y,62,C,1-u,24);return}if(K==='mdie'){u=cl((u-.27)*1.4);if(!u)return;v=1-(1-u)**3}
if(K==='cut'){ellipse(X,Y,R*v,R*v*.53,C,.21*(1-u));ellipse(X,Y,R*v,R*v*.53,ink,.7,4)}if(hard||K==='burst'||K==='area')scar(X,Y,R,C,u);
if(hard||K==='poof'||K==='mdie'||K==='elReact')for(let j=0;j<Math.ceil(18*q);j++){let a=j*2.4,xx=X+cos(a)*R*v*.83,yy=Y+sin(a)*R*v*.39-u*(16+r(j)*39);glow(xx,yy,18+u*36,hard?'#eab16b':K==='elReact'?'#d3edfa':'#9989bd',.58*sin(u*PI),27,true)}
if(K!=='poof'&&K!=='mdie'){ring(X,Y,R*(.13+.96*v),C,1-u*.64);ring(X,Y,R*(.12+.64*v),C,.57);glow(X,Y,78,C,flash,55);star(X,Y,42*flash,C,flash)}
if(K==='cut'||K==='elReact'||K==='burst'){for(let j=0;j<2;j++){let a=u*7+j*PI,B=j&&K==='elReact'?'#75efff':C;for(let l=0;l<32;l++){let z=l/32,L=R*(.64+.44*v),s=a+z*2.68;ellipse(X,Y-22,L,L*.58,B,z*.36,22*z,s,s+.12);ellipse(X,Y-22,L,L*.58,z>.64?white:B,.9,6*z+.5,s,s+.12)}star(X+cos(a+2.68)*R*v,Y-22+sin(a+2.68)*R*v*.58,10,B,1)}}
if(K==='elAdv'||K==='area')for(let j=0;j<10;j++){let a=j*tau/10,xx=X+cos(a)*R*v,yy=Y+sin(a)*R*v*.46,s=sin(u*PI)*(12+r(j)*31);ellipse(xx+3,yy,10,3,ink,.61);path([xx-7,yy,xx+cos(a)*s*.5,yy-s,xx+8,yy]);fill(C,.85);path([xx,yy+2,xx+cos(a)*s*.5,yy-s,xx+8,yy]);fill('#324284',.65);beam([xx,yy,xx+cos(a)*s*.5,yy-s],white,1.5,.86)}
debris(X,Y,R,C,u,hard?60:42,hard)}
try{if(off){if(p>=0)ellipse(realm?391:x,y,34+50*p,17+25*p,color,1-p,2);return}
if(!realm){basic(k,x,y,opt.R||(k==='poof'?71:k==='cut'?145:k==='burst'?151:k==='mdie'?69:112),opt.C||color,p);return}

}finally{c.restore()}}
const keysFx=['ring','poof','line','area','burst','mdie','elReact','elAdv','brk','breath','arrows','cut','shield'];
function trail(c,k,t,low){
if(t<=0||t>=1||k==='burn'||k==='arrows'||k==='mdie'&&t<.28)return;
let line=k==='line'||k==='breath',dust=['poof','brk','shield','mdie'].includes(k),z=k==='mdie'?(t-.28)/.72:t,C=palette[keysFx.indexOf(k)];c.save();c.lineCap='round';
for(let i=0;i<(low?5:15);i++){let a=i*2.4,r=rand(i+2),v=cl((z-.14*r)/(.65+r*.42)),f=sin(v*PI);if(f<.001)continue;
let L=(.42+r*.8)*(42+v*84),x=320+cos(a+v*.26)*L,y=202+sin(a+v*.26)*L*.5;
if(line){x=100+cl(z*2.65)*r*430;y=204+sin(a)*15-26*v}
c.globalAlpha=.46*f;c.strokeStyle=i%3?C:'#fff4cb';c.lineWidth=.9+r*1.1;c.beginPath();
if(dust){c.moveTo(x,y);c.quadraticCurveTo(x+5,y-3,x+7,y-10*v)}else if(line){c.moveTo(x,y);c.lineTo(x+6+r*15,y-2)}else c.ellipse(320,202,L,L*.5,0,a+v*.26,a+v*.26+.09+r*.16);
c.stroke()}c.restore()}
window.Area1220={draw(c,k,p,opt){opt=opt||{};modern(c,{k},p,opt);if(!opt.off&&!window.OP_FXOFF&&!window._mzFxOff)trail(c,k,p,opt.low||window.mzLite)},keys:keysFx};
})();
