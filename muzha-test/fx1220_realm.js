/* Codex 1220 05_realm 新地圖首領 28 招主體特效(stage.js 的 warn／modern／score／pass／strikeStart 原樣抽出)。
   改動只有：預覽頁的全域(realm、cases、畫面角色)拿掉；離屏層 fxLayer 依 opt.k 放大解析度後再貼回 640×360 預覽座標。
   遊戲端負責把預覽座標(王 124,202／目標 391,202)換成世界座標，並在原判定時間呼叫。 */
(()=>{
const realm=true;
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
function serpentQueen(t,eye){
let ease=u=>cl(u)**2*(3-2*cl(u));fade=cl((1-t)*4);
if(!eye){
for(let n=0;n<(low?9:21);n++){
let seed=n*33+19,A=(n%2?1:-1)*(.04+.758*((n*.618)%1)),u=cl((t+(n===0?.075:-r(seed)*.27))/( .52+.22*r(seed+4))),L=86+55*r(seed+3),dist=(.74+.35*r(seed+1))*390*(1-(1-u)**1.45),S=5.4+r(seed+9)*3.8;
if(!u||u>=1)continue;let alpha=cl(u*10)*cl((1-u)*5);
c.save();c.translate(124,202);c.rotate(A);
let at=(v)=>{let x=dist-L*(1-v);return [x,sin(x*.063-t*19+n*2.4)*(7+7*r(seed+5))*cl(x/50)]},pt=(v,off)=>{let [x,y]=at(v),[x1,y1]=at(v+.01),a=Math.atan2(y1-y,x1-x);return [x-sin(a)*off,y+cos(a)*off]};
let body=(a,b,h,C,val)=>{let H=[],B=[];for(let l=0;l<=30;l++){let v=l/30,w=S*(v**.72)*(.93+.22*sin(v*PI));let P=pt(v,w*a),Q=pt(v,w*b);H.push(P[0],P[1]+h);B.unshift(Q[0],Q[1]+h)}path(H.concat(B));fill(C,alpha*val)};
body(-1.25,1.25,5,'#11121c',.54);body(-1.07,1.07,0,'#14222a',1);body(-.94,.94,0,'#bba659',1);body(-.96,.58,0,n%2?'#237161':'#397141',1);body(-.67,-.17,0,'#8dca51',.91);
for(let m=1;m<18;m++){let v=m/18,w=S*(v**.72);path([...pt(v,-w*.73),...pt(v+.025,0),...pt(v,w*.57),...pt(v-.02,0)]);fill(m%3?'#214734':'#e1d46a',alpha*.92);beam([...pt(v,w*.67),...pt(v+.012,w*.89)],'#3c4428',.9,alpha)}
let [X,Y]=at(1),[B,D]=at(.98);c.translate(X,Y);c.rotate(Math.atan2(Y-D,X-B));c.scale(S/8,S/8);
ellipse(2,5,16,10,ink,.43*alpha);path([-11,-6,-4,-11,7,-8,16,-2,16,3,6,9,-6,11,-11,5]);fill('#183732',alpha);path([-9,-5,-3,-9,9,-6,15,1,9,6,-4,8]);fill('#5a953f',alpha);path([-5,0,2,-6,11,0,2,5]);fill('#b1c34e',alpha);for(let side of [-1,1]){ellipse(5,side*5,3.4,2.2,'#ffca43',alpha);ellipse(6,side*5,1.2,2,ink,alpha)}if(sin(31*t+n)>0)beam([15,0,22,0,26,-3,22,0,26,3],'#fe6d69',1.3,alpha);c.restore()}
return}
let open=ease((t-.15)/.28),power=ease((t-.46)/.12)*cl((.98-t)*3.8),scale=.9+.1*ease(t/.16);
for(let side of [-1,1]){
c.save();c.translate(320+side*124,180);c.scale(scale,scale);let W=111,tilt=side*-14;
function lid(up){c.beginPath();c.moveTo(-W,-tilt);c.bezierCurveTo(-W*.48,26+(up?-107:47)*open,W*.44,26+(up?-107:47)*open,W,tilt)}
glow(0,0,145,'#83db91',.17+.16*open,93);
if(open>.001){lid(true);c.bezierCurveTo(W*.44,26+47*open,-W*.48,26+47*open,-W,-tilt);c.closePath();c.save();c.clip();
let g=c.createRadialGradient(0,-9,2,0,0,115);g.addColorStop(0,'#faffcd');g.addColorStop(.6,'#b0eccb');g.addColorStop(1,'#135d55');fill(g,.59);
let G=c.createRadialGradient(0,0,2,0,0,51);G.addColorStop(0,'#f9fa9f');G.addColorStop(.58,'#b1cb33');G.addColorStop(.85,'#298364');G.addColorStop(1,'#122939');ellipse(0,0,51,51,G,.91);
for(let i=0;i<52;i++){let a=i*tau/52,h=24+17*r(i+19);beam([cos(a)*h,sin(a)*h,cos(a)*47,sin(a)*47],i%3?'#164933':'#fff79b',1+r(i),.52)}
let pupil=16-8*power;path([0,-45,pupil,-9,pupil,9,0,45,-pupil,9,-pupil,-9]);fill('#0f1726',.96);ellipse(-17,-20,10,6,white,.8);ellipse(-29,-10,3,3,white,.95);c.restore()}
lid(false);stroke('#152c37',7,.83);stroke('#81dcb9',2,.9);lid(true);stroke('#142a34',11,.94);stroke('#e3d374',4,.94);stroke(white,1,.92);
for(let m=0;m<3;m++){let a=W*side;beam([a,tilt*side,a+side*(13+m*3),tilt*side-10*m],'#f1cf65',2,.83)}
c.restore()}
if(power>0)for(let side of [-1,1]){let sx=320+124*side,sy=180;glow(sx,sy,106,'#e9fd63',power*.8);star(sx,sy,28,'#fff591',power);for(let i=0;i<(low?6:17);i++){let a=tau*i/17+t*.44,L=(69+74*r(i+3))*power;taper([sx+cos(a)*L,sy+sin(a)*L,sx,sy],'#faffab',4,power*.67)}
let X=sx-side*75*power,Y=180+184*power;taper([X,Y,sx,sy],'#caff4d',44,power*.76);taper([X,Y,sx,sy],white,12,power);for(let m=0;m<14;m++){let f=(t*3+m*.17)%1;star(sx+(X-sx)*f+sin(m)*13,sy+(Y-sy)*f,2+3*r(m),'#deff50',power*(1-f))}}
}
const sandDepth=[[12,64],[14.75,64.75],[17,65.25],[19,65.75],[21,66.25],[22.75,66.75],[24.25,67.5],[25.75,68],[27,68.5],[28.5,69],[29.5,69.5],[30.75,70],[32,70.5],[33,71],[34,71.5],[35,72],[36,72.75],[37,73.25],[38,73.75],[38.75,74.25],[39.75,74.75],[40.5,75.25],[41.5,75.75],[42.25,76.25],[43,76.75],[43.75,77.25],[44.5,77.75],[45.25,78.25],[46,78.75],[46.75,79.25],[47.5,79.75],[48.25,80.25],[49,80.75],[49.75,81.25],[50.25,81.75],[51,82],[51.75,82.5],[52.25,83],[53,83.5],[53.75,84],[54.25,84.5],[55,85],[55.5,85.5],[56.25,86],[56.75,86.5],[57.25,87],[58,87.5],[58.5,88],[59.25,88.5],[59.75,88.75],[60.25,89.25],[61,89.75],[61.5,90.25],[62,90.75],[62.5,91.25],[63.25,91.75],[63.75,92.25],[64.25,92.75],[64.75,93.25],[65.5,93.5],[66,94],[66.5,94.5],[67,95],[67.5,95.5],[68,96],[68.5,96.5],[69.25,97],[69.75,97.5],[70.25,97.75],[70.75,98.25],[71.25,98.75],[71.75,99.25],[72.25,99.75],[72.75,100.25],[73.25,100.75],[73.75,101.25],[74.25,101.75],[74.75,102],[75.25,102.5],[75.75,103],[76.25,103.5],[76.75,104],[77.25,104.5],[77.75,105],[78.25,105.5],[78.75,106],[79.25,106.5],[79.75,106.75],[80.25,107.25],[80.75,107.75],[81.25,108.25],[81.75,108.75],[82.25,109.25],[82.75,109.75],[83.25,110.25],[83.75,110.75],[84.25,111.25],[84.75,111.75],[85.25,112.25],[85.75,112.75],[86,113]];
function reversal(t){
fade=cl((1-t)*5);let phase=cl((t-.12)/.74),u=phase*phase*(3-2*phase),amber='#ffbc40',mint='#76ffea',gold='#ffe6a4';
let index=u*100,n=Math.min(99,Math.floor(index)),[rise,bottom]=sandDepth[n].map((v,j)=>v+(index-n)*(sandDepth[n+1][j]-v));c.save();c.translate(320,176);let zoom=(.84+.16*(1-(1-cl(t*7))**3))*.58;c.scale(zoom,zoom);fade*=.86;   /* ★ 12-23 沙漏原本佔滿整個畫面蓋住角色→縮到約六成、略透明 */
ellipse(0,138,130,16,ink,.58);glow(0,132,185,mint,.4,24);glow(0,0,214,mint,.28,173);
for(let i=0;i<(low?24:93);i++){let a=r(i+3)*tau-t*3.9,b=1-(r(i+19)+t*.74)%1,x=cos(a)*(98+r(i+15)*72),y=(b-.5)*310;star(x,y,1+r(i)*3,i%2?mint:amber,sin(b*PI)*.86)}
let metal=c.createLinearGradient(-98,0,98,0);for(let [p,C] of [[0,'#713123'],[.17,'#ffbd4b'],[.29,'#fffaab'],[.48,'#b56b2c'],[.74,'#ffc54b'],[.96,'#8c4223'],[1,'#fff697']])metal.addColorStop(p,C);
function jewel(x,y,s){path([x,y-s,x+s*.76,y,x,y+s,x-s*.76,y]);fill('#218b93',.98);stroke(gold,1.5,1);path([x,y-s+1,x,y+1,x-s*.76+1,y]);fill('#b4fff5',.93);glow(x,y,s*1.4,mint,.42)}
for(let h of [-1,1]){
let x=h*86;beam([x,-122,x,123],ink,12,.73);beam([x,-122,x,123],metal,8,.9);beam([x-2,-119,x-2,120],gold,1.5,.95);
for(let v of [-1,1]){beam([x,v*106,x,v*82],metal,13,.91);ellipse(x,82*v,9,4,gold,.94);jewel(x,111*v,10)}
jewel(x,0,13);
c.save();c.scale(1,h);
c.beginPath();c.moveTo(-8,0);c.bezierCurveTo(-9,31,-85,52,-70,113);c.quadraticCurveTo(0,126,70,113);c.bezierCurveTo(85,52,9,31,8,0);c.closePath();
let g=c.createLinearGradient(-76,0,76,0);for(let [a,b] of [[0,'#83fff0'],[.09,'#defeff'],[.28,'#278393'],[.55,'#143d68'],[.87,'#539eae'],[1,'#90ffea']])g.addColorStop(a,b);fill(g,.46);stroke('#b6fff5',2,.94);c.save();c.clip();
let top=h<0?rise:bottom,y0=h<0?0:top,y1=h<0?top:120;
let sand=c.createLinearGradient(0,top,0,h<0?0:119);sand.addColorStop(0,'#fff0a0');sand.addColorStop(.17,'#ffca51');sand.addColorStop(.7,'#e88920');sand.addColorStop(1,'#b45213');
path([-82,y0,82,y0,82,y1,-82,y1]);fill(sand,.98);
for(let i=0;i<(low?52:220);i++){let y=y0+1+r(i+17)*Math.max(0,y1-y0-2);ellipse(146*r(i+8)-73,y,.7,.6,i%3?white:'#a14611',.54)}
beam([-82,top,82,top],'#fff8c5',1.5,.94);
c.beginPath();c.moveTo(-59,102);c.quadraticCurveTo(-64,70,-24,40);stroke(white,5,.57);c.beginPath();c.moveTo(58,108);c.quadraticCurveTo(74,73,33,47);stroke(mint,2,.87);c.restore();c.restore()}
for(let i=0;i<(low?53:174);i++){
let f=(r(i+23)+t*(1.8+r(i)*.42))%1,across=r(i+37)-.5,y,x,alpha=1;
if(f<.53){let a=f/.53;y=bottom*(1-a);x=across*(6+y*.3)+sin(13*a+i)*1.5;alpha=cl(a*8)}
else if(f<.77){let a=(f-.53)/.24;y=-rise*a;x=across*5;alpha=.18}
else{let a=(f-.77)/.23,lift=(8+r(i+12)*13)*4*a*(1-a);y=-rise-lift;x=across*(5+(6+rise*.97)*a);alpha=cl((1-a)*10)}
let size=.67+r(i)*1.15;ellipse(x,y,size,size*1.19,i%3?amber:white,alpha);if(i%12===0&&f<.51)taper([x,y+8,x,y],gold,1.25,alpha)}
for(let h of [-1,1]){let y=h*122;ellipse(0,y,103,16,metal,.93);ellipse(0,y-5,100,11,'#0f525c',.9);ellipse(0,y-5,100,11,gold,.94,2);beam([-88,y+4,88,y+4],metal,9,.97);for(let j=-3;j<=3;j++)jewel(j*25,y+5,j===0?13:6);star(-77,y-6,10,mint,.85)}
glow(0,0,37,amber,.75);ellipse(0,0,13,5,gold,.8,2);star(0,0,8,amber,.95);c.restore()}
function desertWind(t){fade=cl((1-t)*4);let wave=cl(t*14);
for(let i=0;i<7;i++){let A=[],B=[];for(let n=0;n<=64;n++){let v=n/64,a=i*tau/7-7.2*t+v*2.6,R=127+v*v*300,w=sin(v*PI)*(4+v*34);A.push(124+cos(a)*(R+w),202+sin(a)*(R+w));B.unshift(124+cos(a)*(R-w),202+sin(a)*(R-w));if(n%3===0)glow(124+cos(a)*R,202+sin(a)*R,24+v*34,n%2?'#e89731':'#f6cf86',.66*wave,20+v*16,true)}path(A.concat(B));fill('#f2b045',.2*wave);beam(A,'#ffe58f',1.8,.7*wave)}
for(let i=0;i<(low?10:22);i++){let a=r(i+41)*tau-7.2*t*(.7+r(i+7)*.5),L=150+r(i+53)*250,x=124+cos(a)*L,y=202+sin(a)*L;glow(x,y,34+r(i+61)*30,i%2?'#eeb45a':'#f7d79a',.62*wave,22+r(i+3)*14,true)}   /* ★ 12-23 沙暴風眼命中幾乎看不到→加一圈翻捲的沙霧、沙帶加深 */
for(let i=0;i<3;i++){let a=i*tau/3-7.2*t;ellipse(124,202,126,126,'#ffeba0',.77,2,a,a+1.27)}
for(let i=0;i<(low?57:227);i++){let a=r(i)*tau-7.2*t,L=126+r(i+11)*348,x=124+cos(a)*L,y=202+sin(a)*L;let b=a+.082;taper([124+cos(b)*L,202+sin(b)*L,x,y],'#ffdc82',1.8+r(i)*2,.87);ellipse(x,y,1+r(i+2)*1.8,1.3,white,.84);if(i%8===0)glow(x,y,41,'#ffc464',.31,26,true)}
for(let i=0;i<3;i++){let a=-7.2*t+i*tau/3;star(124+cos(a)*149,202+sin(a)*149,10,'#ffe295',1)}}
function sigil(z,t,C){
fade=cl((1-t)*4);c.save();c.translate(320,180);let v=.7+.3*cl(t*5);c.scale(v,v);
glow(0,0,158,C,.44,126);ellipse(0,113,113,16,ink,.42);
if(z===6){
let g=c.createLinearGradient(-94,0,94,0);g.addColorStop(0,'#321c2a');g.addColorStop(.27,'#c7522f');g.addColorStop(.52,'#4c1e28');g.addColorStop(.8,'#8d3327');g.addColorStop(1,'#321824');
ellipse(0,0,88,109,g,.88);for(let h of [-1,1]){c.save();c.scale(h,1);
for(let m=0;m<5;m++){let y=-77+m*36,w=54+41*sin(m*PI/4),dx=(1-cl(t*2.6))*34;path([dx+6,y,dx+w*.73,y-21,dx+w,y-9,dx+w*.91,y+19,dx+7,y+33]);fill(g,.94);stroke('#ff8227',2,.8);beam([dx+6,y,dx+w*.73,y-21,dx+w,y-9],'#ffe488',2,.91);beam([dx+9,y+27,dx+w*.75,y+13],ink,6,.56)}
path([21,-78,53,-127,46,-96,36,-76]);fill('#ffbf47',.94);c.restore()}
path([0,-101,17,-28,8,37,0,103,-8,37,-17,-28]);fill('#ff731d',.91);glow(0,0,64,'#ff5c0e',.91,113);star(0,-9,24,'#ff9b11',1);if(t>.46)ring(0,14,62+195*(t-.46),C,.62,.69)}
if(z===0){let g=c.createLinearGradient(-96,-90,86,92);g.addColorStop(0,'#fff8ae');g.addColorStop(.35,C);g.addColorStop(.66,'#6f3228');g.addColorStop(1,C);
path([-89,-69,0,-114,89,-69,78,30,49,79,0,113,-49,79,-78,30]);c.closePath();fill(g,.81);stroke('#ffe18d',4,.9);path([0,-107,81,-65,71,26,42,73,0,104]);fill('#2b1629',.5);
for(let h of [-1,1])for(let n=0;n<3;n++){let y=n*23-39;path([h*12,y,h*69,y-20,h*59,y+3,h*13,y+23]);fill(C,.67);stroke('#ffefbf',1,.91)}
ellipse(0,0,39,48,'#231933',.97);ellipse(0,0,39,48,C,.96,4);motif(0,0,32,PI/2,.98);
if(t>.46)for(let n=0;n<9;n++){let a=n*tau/9+t*.8,L=48+190*cl((t-.46)*4);taper([cos(a)*L,sin(a)*L,cos(a)*37,sin(a)*37],C,11,.91)}}
if(z===12){ellipse(0,0,110,110,'#412748',.65);ellipse(0,0,106,106,'#ffe7ad',.87,3);motif(0,0,92,0,.96);let a=.83*cos(t*tau),x=sin(a)*108,y=cos(a)*108;beam([0,0,x,y],C,5,.95);ellipse(x,y,18,18,C,.96);star(x-5,y-7,10,white,.86)}
if(z===4){for(let i=0;i<3;i++){let a=(t*2.45+i/3)%1;ellipse(0,0,95+126*a,34+72*a,C,.86*(1-a),3)}motif(0,0,96,0,.95);ellipse(0,7,21,29,'#35183a',.92);ellipse(0,-5,16,12,'#b44c96',.81);for(let h of [-1,1]){ellipse(h*12,-4,6,3,'#ffefa1',1);for(let j=0;j<3;j++){let x=h*(78-21*j),y=12+j*12;path([h*94,-46,x,y,h*15,9]);fill(j%2?'#de5397':'#aa2270',.59);beam([h*94,-46,x,y],C,2,.88)}path([h*2,-11,h*18,-33,h*17,-4]);fill('#832566',.96);stroke(C,1,.9)}}
if(z===8){for(let j=0;j<5;j++){let A=[];for(let n=0;n<53;n++){let a=j*tau/5+t*5+n*.065;A.push(cos(a)*n*3.2,sin(a)*n*2.4)}taper(A,ink,28,.83);taper(A,C,14,.76);taper(A,white,2,.85)}ellipse(0,0,31,26,ink,.9)}
c.restore();debris(320,180,161,C,t,36)}
function meteor(X,Y,t,seed){
let u=cl(t/.52),flight=u*(.68+.32*u),post=cl((t-.52)/.48),L=150+18*r(seed+9),angle=.46+.14*r(seed+11),H=205*(1-flight),S=d.j?15:20;
let X0=X+sin(angle)*H,Y0=Y-cos(angle)*H;
ellipse(X,Y,5+u*20,2+u*6,ink,.5*(1-post));glow(X,Y,55,'#ff6926',u*.74*(1-post),14);
c.save();c.translate(X0,Y0);c.rotate(angle);
let tail=1-cl(post*1.85);
if(tail>0){
for(let l=0;l<(low?3:6);l++){
 let w=S*[1.3,.95,.59,.38,.27,.15][l],len=L*[1,.88,.72,.97,.54,.67][l],bend=l<3?0:(l%2?1:-1)*(10+6*sin(t*14+seed+l)),g=c.createLinearGradient(0,0,0,-len);
 g.addColorStop(0,['#fb341a','#ff6814','#ffe87e','#ffaf24','#fff9d3','#ffe079'][l]);g.addColorStop(.42,l===0?'#ff3216aa':l===1?'#ff830dbf':'#ffd644ce');g.addColorStop(.82,'#ff731c45');g.addColorStop(1,'#ff480000');
 c.beginPath();c.moveTo(-w,0);c.bezierCurveTo(-w*.87,-len*.29,bend-w*.22,-len*.54,bend,-len);c.bezierCurveTo(bend+w*.18,-len*.65,w*1.1,-len*.18,w,0);c.closePath();fill(g,tail*(l?.94:.61))}
for(let i=0;i<(low?9:35);i++){let a=r(seed+i*4),v=(a+t*(.7+r(i)*.51))%1,x=(r(i+seed+17)-.5)*(47-29*v)+sin(12*v+i)*4,y=-v*L,k=1.2+2.3*r(i+8),alpha=tail*(1-v)**.65;
glow(x,y,k*3,'#ff6e13',alpha*.92,k*6);taper([x+sin(i+v*7)*2,y-3-12*r(i+5),x,y],i%3?'#ffd05d':'#fffbe2',k*.59,alpha);ellipse(x,y,k*.56,k,white,alpha)}
}
glow(0,-6,S*2.6,'#ff4b12',1-post);glow(0,-14,S*1.48,'#ffbd1c',1-post);
c.save();c.rotate(seed+flight*2);let pts=[];for(let i=0;i<10;i++){let a=tau*i/10,l=S*(.77+r(seed+i)*.28);pts.push([cos(a)*l,sin(a)*l])}
path(pts.flat());c.closePath();fill('#3b1824',1-post);stroke('#ff8a29',2,1-post);
for(let i=0;i<10;i++){let a=pts[i],b=pts[(i+1)%10];path([...a,...b,2,-3]);fill(['#592129','#912e1d','#321a29','#c3441c','#5c2726'][i%5],.95*(1-post));if(i%3===1)beam([...a,a[0]*.64+2,a[1]*.7,a[0]*.35,a[1]*.27],'#ffbc3b',1.6,1-post)}
c.restore();c.restore();
if(t>=.52){ring(X,Y,7+post*64,'#ff7820',1-post);star(X,Y,20*(1-post)**3,'#ff8c18',1-post);glow(X,Y-12-post*32,27+post*36,'#64444b',.62*(1-post),29,true)}
for(let i=0;i<(low?8:32);i++){let a=i*2.4+seed,born=r(seed+i+2)*.49,v=cl((t-born)/(.33+r(i+16)*.35));if(!v||v===1)continue;
let h=205*(1-born/.52*(.68+.32*born/.52)),x=X+sin(angle)*h+cos(a)*(12+v*46),y=Y-cos(angle)*h+v*(sin(a)*38-24)+v*v*36,s=1+r(i+2)*2.3,alpha=(1-v)*cl(v*8);glow(x,y,s*3.1,'#ff641e',alpha);ellipse(x,y,s*.62,s,i%3?'#ffb135':'#fff7b1',alpha)}
}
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
if(K==='arrows'){for(let j=0;j<Math.ceil(12*q);j++){let a=2.4*j,xx=X+cos(a)*Math.sqrt(j)*39,yy=Y+sin(a)*Math.sqrt(j)*19,z=cl((u-.032*j)*4.8),l=cl((u-.032*j-.21)*3);if(!z)continue;let ax=xx+78*(1-z),ay=yy-217*(1-z);if(z<1){for(let w of [12,5,2])taper([ax+33,ay-96,ax,ay],w===2?white:C,w,w===12?.24:.95);path([ax,ay+8,ax-4,ay-13,ax+3,ay-8,ax+12,ay-8]);fill(white,1);path([ax,ay+8,ax+3,ay-8,ax+12,ay-8]);fill('#278b75',.93);ellipse(xx,yy,9,2,ink,.4)}else{ellipse(xx,yy,15,4,ink,.55);ring(xx,yy,4+l*29,C,1-l);star(xx,yy,19*(1-l),C,1-l)}}debris(X,Y,R,C,cl((u-.18)*1.3),30);return}
if(K==='brk'){scar(X,Y,62,C,u);debris(X,Y,81,C,u,34,true);glow(X,Y,62,C,1-u,24);return}if(K==='mdie'){u=cl((u-.27)*1.4);if(!u)return;v=1-(1-u)**3}
if(K==='cut'){ellipse(X,Y,R*v,R*v*.53,C,.21*(1-u));ellipse(X,Y,R*v,R*v*.53,ink,.7,4)}if(hard||K==='burst'||K==='area')scar(X,Y,R,C,u);
if(hard||K==='poof'||K==='mdie'||K==='elReact')for(let j=0;j<Math.ceil(18*q);j++){let a=j*2.4,xx=X+cos(a)*R*v*.83,yy=Y+sin(a)*R*v*.39-u*(16+r(j)*39);glow(xx,yy,18+u*36,hard?'#eab16b':K==='elReact'?'#d3edfa':'#9989bd',.58*sin(u*PI),27,true)}
if(K!=='poof'&&K!=='mdie'){ring(X,Y,R*(.13+.96*v),C,1-u*.64);ring(X,Y,R*(.12+.64*v),C,.57);glow(X,Y,78,C,flash,55);star(X,Y,42*flash,C,flash)}
if(K==='cut'||K==='elReact'||K==='burst'){for(let j=0;j<2;j++){let a=u*7+j*PI,B=j&&K==='elReact'?'#75efff':C;for(let l=0;l<32;l++){let z=l/32,L=R*(.64+.44*v),s=a+z*2.68;ellipse(X,Y-22,L,L*.58,B,z*.36,22*z,s,s+.12);ellipse(X,Y-22,L,L*.58,z>.64?white:B,.9,6*z+.5,s,s+.12)}star(X+cos(a+2.68)*R*v,Y-22+sin(a+2.68)*R*v*.58,10,B,1)}}
if(K==='elAdv'||K==='area')for(let j=0;j<10;j++){let a=j*tau/10,xx=X+cos(a)*R*v,yy=Y+sin(a)*R*v*.46,s=sin(u*PI)*(12+r(j)*31);ellipse(xx+3,yy,10,3,ink,.61);path([xx-7,yy,xx+cos(a)*s*.5,yy-s,xx+8,yy]);fill(C,.85);path([xx,yy+2,xx+cos(a)*s*.5,yy-s,xx+8,yy]);fill('#324284',.65);beam([xx,yy,xx+cos(a)*s*.5,yy-s],white,1.5,.86)}
debris(X,Y,R,C,u,hard?60:42,hard)}
try{if(off){if(p>=0)ellipse(opt.success?124:realm?391:x,y,34+50*p,17+25*p,opt.success?"#68ffd1":color,1-p,2);return}
if(!realm){basic(k,x,y,k==='poof'?71:k==='cut'?145:k==='burst'?151:k==='mdie'?69:112,color,p);return}
let z=d.i,j=d.j,s=opt.success&&j,o=warn(d,cl(1+p*.754)),C=color,U=391,V=202;
function motif(X,Y,R,a,b){ellipse(X+3,Y+R*.87,R*.83,R*.25,ink,b*.37);c.save();c.translate(X,Y);c.rotate(a);
if(z===0||z===6){for(let h of [-1,1]){path([0,0,-R,h*R*.83,R*.25,h*R*.37,R*.65,0]);fill(C,b*.85);beam([0,0,-R,h*R*.83],white,1.6,b)}ellipse(0,0,R*.42,R*.32,white,b)}
if(z===1){beam([-R*.6,-R,R*.6,-R,-R*.6,R,R*.6,R,-R*.6,-R],C,3,b);ellipse(0,0,R*.17,R*.17,white,b)}
if(z===2||z===10){c.beginPath();c.moveTo(-R,R*.32);c.quadraticCurveTo(R*.5,R*.5,R,-R);c.quadraticCurveTo(R,R*.66,-R,R*.71);fill(white,b);stroke(C,2,b);c.beginPath();c.moveTo(-R,R*.4);c.quadraticCurveTo(R*.7,R*.69,R,-R);c.quadraticCurveTo(R,R*.66,-R,R*.71);fill('#877692',b*.85)}
if(z===3){beam([-R,-R,.2*R,-.4*R,-R*.2,0,R,R],C,6,b);beam([-R,-R,.2*R,-.4*R,-R*.2,0,R,R],white,2,b)}
if(z===4){for(let h of [-1,1]){path([0,0,h*R,-R*.5,h*R*.8,R*.2,h*R*.35,R*.1,0,R*.55]);fill('#671653',b);stroke(C,1.5,b)}}
if(z===5){ellipse(0,0,R,R*.55,C,b);ellipse(0,0,R*.15,R*.52,ink,b);star(R*.34,-R*.21,R*.19,white,b)}
if(z===7)rock(0,0,R,b,a);
if(z===8||z===9){let A=[];for(let m=0;m<19;m++){let g=m*.24;A.push(cos(g)*R*m/16,sin(g)*R*m/16)}taper(A,C,R*.34,b);taper(A,white,1.4,b)}
if(z===11){path([0,-R,R*.44,0,0,R,-R*.44,0]);fill(C,b);beam([0,-R,0,R],white,2,b)}
if(z===12){ellipse(0,4,R,R,'#72451d',b*.85,5);ellipse(0,0,R,R,ink,b*.73);ellipse(0,0,R,R,C,b,3);ellipse(0,0,R-2,R-2,white,b*.75,1,-PI,-.5);beam([0,-R*.74,0,0,R*.62,R*.17],white,2,b);for(let m=0;m<12;m++)ellipse(cos(m*PI/6)*R,sin(m*PI/6)*R,1.6,1.6,white,b)}
if(z===13){ellipse(2,4,R,R,'#5c1638',b);for(let m=0;m<5;m++)ellipse(cos(m*1.257)*R*.46,sin(m*1.257)*R*.46,R*.44,R*.43,'#ed2955',b);ellipse(0,0,R*.27,R*.27,'#ffe059',b)}c.restore()}
if(p<0)return
const life=p,beats=score(d),beatIndex=beats.filter(x=>x<=p).length-1,at=beats[beatIndex],len=(beats[beatIndex+1]??1)-at;p=cl((p-at)/len);fade=cl((1-p)*4)*cl((1-life)*5);let u=1-(1-p)**3;
if(s){p=life;u=1-(1-p)**3;fade=cl((1-p)*3);ring(124,202,72+83*u,'#68ffd1',1-p);for(let n=0;n<(low?4:12);n++){let a=n*2.4;motif(124+cos(a)*(65+105*u),136+sin(a)*(55+83*u),16*(1-p),a+p*6,1-p)}debris(124,172,119,'#6dffdc',p,32);return}
c.save();
if(z===5){serpentQueen(life,j);c.restore();return}if(z===1){if(j)reversal(life);else desertWind(life);c.restore();return}
if(j&&[0,4,6,8,12].includes(z)){sigil(z,life,C);c.restore();return}
if(j)ring(U,V,o.sh==='all'?195*u:112*u,C,.71,.62);
if(z===0||z===2||z===6){
 if(!j){let xx=124+490*cl(p*2.8);for(let a of [-1,1]){taper([124,V+a*22,xx,V+a*22],ink,10,.6);taper([124,V+a*22,xx,V+a*22],C,4,.93);motif(xx,V+a*22,24,a*.18,1)}if(z===0){taper([124,V,xx,V],C,28,1-p);taper([124,V,xx,V],white,7,1-p);star(xx,V,33,C,1-p)}if(z===2){for(let i=0;i<6;i++)rock(138+i*72,V+30*sin(i),10,cl((xx-138-i*72)/24),p*7+i)}if(z===6)basic('breath',U,V,110,C,p);else debris(xx,V,69,C,p,31,z===2)}
 else if(z===0){for(let n=0;n<6;n++){let a=n*PI/3+p;taper([U,V,U+cos(a)*240*u,V+sin(a)*160*u],C,8,.55);star(U+cos(a)*240*u,V+sin(a)*160*u,15,C,1)}}
 else basic(z===2?'shield':'burst',U,V,169,C,p)
}
if([1,4,8].includes(z)){let X=j?U:124;for(let n=0;n<4;n++){let A=[];for(let l=0;l<65;l++){let a=l*.05+n*PI/2+beatIndex*.62+(z===4?0:p*5),L=(j?28:119)+l*(j?2.8:5.8)*(.2+u*.8);A.push(X+cos(a)*L,V+sin(a)*L*(j?.62:1))}taper(A,z===8?'#1f153b':C,z===8?25:9,.65);taper(A,C,4,.95);taper(A,white,1,.87)}
for(let n=0;n<Math.ceil(31*q);n++){let a=r(n)*tau+p*2,L=(j?35:122)+r(n+8)*(j?146:364);star(X+cos(a)*L,V+sin(a)*L,2+4*r(n+9),C,.73)}debris(U,V,105,C,p,31)}
if(z===3||z===7||z===11){let ice=[];for(let n=0;n<Math.ceil((z===3||z===7?j?3:1:j?8:5)*q);n++){let a=n*2.4+beatIndex*2.11,xx=U+cos(a)*(j?190:71),yy=V+sin(a)*(j?98:64),b=cl((p-n*.028)*3.1),h=(1-b)*289;if(z===7){meteor(xx,yy,cl((p-n*.055)/(1-n*.055)),17+beatIndex*12+n*23);continue}if(!b)continue;
if(z===3){let A=[xx,yy];for(let m=1;m<9;m++)A.push(xx+47*r(m+n)-23,yy-m*39);beam(A,C,14,1-b*.87);beam(A,white,3,1-b*.87)}
if(z===11&&beatIndex===0){star(xx,yy-95*(1-b),9,C,1-b*.6);continue}if(z===11){let H=b*(64+r(n)*65);ice.push([xx,yy,H,21+6*r(n+17),C])}ring(xx,yy,b*34,C,.7);star(xx,yy,17*sin(PI*b),C,1)}if(z!==7||p>.52){let q=z===7?(p-.52)/.48:p;scar(U,V,92,C,q);debris(U,V,83,C,q,30,z===7)}for(let pillar of ice.sort((a,b)=>a[1]-b[1]))prism(...pillar)}
if(z===5||z===9||z===10||z===13){for(let n=0;n<Math.ceil(11*q);n++){let a=(r(n)-.5)*1.55+(beatIndex%2?.11:-.07),L=(j?444:354)*u,xx=124+cos(a)*L,yy=V+sin(a)*L;taper([124,V,xx,yy],z===13?'#477324':C,6,.64);if(z===13)motif(xx,yy,17,a,.95);else if(z===5||z===10||z===9)star(xx,yy,6,C,.8);if(z===13&&j&&beatIndex===1)motif(U+(xx-U)*(1-u),V+(yy-V)*(1-u),14,a+p*3,.9);if(z===13)for(let m=1;m<5;m++){let t=m/5;path([124+(xx-124)*t,V+(yy-V)*t,136+(xx-124)*t,V+(yy-V)*t-19,134+(xx-124)*t,V+(yy-V)*t]);fill(C,.91);beam([124+(xx-124)*t,V+(yy-V)*t,136+(xx-124)*t,V+(yy-V)*t-19],'#edffb9',1.25,.79)}}
if(z===10){for(let h of [-1,1])motif(117+327*u,V+h*38,39,h*.4,.93)}if(z===10&&j&&beatIndex===1)scar(U,V,181,C,p);if(z===9){let h=beatIndex===0?-1:1;c.save();c.translate(U+h*(123-82*u),V-38);c.scale(h,1);for(let a of [-1,1]){c.save();c.rotate(a*(.62-.57*u));path([0,0,33,-26,76,-14,103,9,57,1,33,15]);fill('#265992',.95);stroke(C,4,.94);beam([3,0,34,-23,71,-13],white,2,.8);c.restore()}c.restore()}basic(['','','','','','brk','','','','cut','elAdv','','','cut'][z],U,V,105,C,p)}
if(z===12){let a=(beatIndex%2?-1:1)*cos(p*3.14)*.82;if(j){beam([U,0,U+sin(a)*177,cos(a)*177],C,5,.98);motif(U+sin(a)*177,cos(a)*177,43,a,1)}else motif(U,V-(1-cl(p*3))*185,64,p*3,1-p*.72);ring(U,V,102*u,C,.87,1);scar(U,V,91,C,p);debris(U,V,112,C,p,36)}
if(j)debris(U,V,159,C,p,28);if(!s){let x0=o.sh==='r'?460:U;glow(x0,V,95,C,.28*(1-p),17);for(let l=0;l<Math.ceil(14*q);l++){let h=r(l+49),xx=x0+(h-.5)*142,yy=V+sin(l*7)*23;glow(xx,yy,12+r(l)*18,ink,.64*(1-p),6,true);ellipse(xx,yy,2+r(l)*6,1.1,white,.8*(1-p))}}c.restore()
}finally{c.restore()}}
const keysFx=['ring','poof','line','area','burst','mdie','elReact','elAdv','brk','breath','arrows','cut','shield'];
const beatsByMove=[
['聚日貫穿','立盾 反光'],['風眼成形 砂旋','收沙 逆轉'],['獠牙突進','踏地 地震'],['落雷一 落雷二 落雷三','雷雲放電 雷暴回響'],['聲波 回聲','聲探 回音 追蹤'],['群蛇前衝','閉眼 睜眼 雙瞳射光'],['火甲衝鋒','聚熱 鍛甲'],['落石一 落石二 落石三','熔核崩裂'],['墨流 漩渦','潮落 潮起'],['左鉗 右鉗','放水 合圍'],['長牙掃擊','冰脈 斷裂'],['起雪 冰柱','暴雪 結界'],['鐘墜','左擺 右擺'],['薔薇橫掃','立刺 藤牆閉合']];
function score(d){if(d.i===5&&d.j)return [0,.15,.46];return [[0],[0,.46],[0,.29,.61]][beatsByMove[d.i][d.j].split(' ').length-1]}
const fxLayer=document.createElement('canvas');fxLayer.width=640;fxLayer.height=360;
/* ★ 效能(外觀不變)：記下這一幀離屏層實際畫到的範圍，只清除與貼回那一塊，不再每幀整張 640×360 清除＋貼回。 */
const BB={m:[1,0,0,1,0,0],st:[],x0:0,y0:0,x1:0,y1:0,lw:0,px:0,py:0,pw:0,ph:0},CP=CanvasRenderingContext2D.prototype;
function bsc(){const m=BB.m;return Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))}
function bump(x,y,r){const m=BB.m,X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5];if(r)r*=bsc();else r=0;if(X-r<BB.x0)BB.x0=X-r;if(X+r>BB.x1)BB.x1=X+r;if(Y-r<BB.y0)BB.y0=Y-r;if(Y+r>BB.y1)BB.y1=Y+r}
function bTrack(L){if(L.__bb)return;L.__bb=1;
 L.save=function(){BB.st.push(BB.m.slice());CP.save.call(this)};L.restore=function(){if(BB.st.length)BB.m=BB.st.pop();CP.restore.call(this)};
 L.translate=function(x,y){const m=BB.m;m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y;CP.translate.call(this,x,y)};
 L.scale=function(x,y){const m=BB.m;m[0]*=x;m[1]*=x;m[2]*=y;m[3]*=y;CP.scale.call(this,x,y)};
 L.rotate=function(a){const m=BB.m,C=Math.cos(a),S=Math.sin(a),a0=m[0],b0=m[1],c0=m[2],d0=m[3];m[0]=a0*C+c0*S;m[1]=b0*C+d0*S;m[2]=c0*C-a0*S;m[3]=d0*C-b0*S;CP.rotate.call(this,a)};
 L.setTransform=function(a,b,c,d,e,f){BB.m=[a,b,c,d,e,f];CP.setTransform.call(this,a,b,c,d,e,f)};
 L.moveTo=function(x,y){bump(x,y);CP.moveTo.call(this,x,y)};L.lineTo=function(x,y){bump(x,y);CP.lineTo.call(this,x,y)};
 L.quadraticCurveTo=function(a,b,x,y){bump(a,b);bump(x,y);CP.quadraticCurveTo.call(this,a,b,x,y)};
 L.bezierCurveTo=function(a,b,c,d,x,y){bump(a,b);bump(c,d);bump(x,y);CP.bezierCurveTo.call(this,a,b,c,d,x,y)};
 L.arc=function(x,y,r,a,b,cc){bump(x,y,Math.abs(r));CP.arc.call(this,x,y,r,a,b,cc)};
 L.ellipse=function(x,y,a,b,r,s,e,cc){bump(x,y,Math.max(Math.abs(a),Math.abs(b)));CP.ellipse.call(this,x,y,a,b,r,s,e,cc)};
 L.fillRect=function(x,y,w,h){bump(x,y);bump(x+w,y);bump(x,y+h);bump(x+w,y+h);CP.fillRect.call(this,x,y,w,h)};
 L.drawImage=function(im){const A=arguments,n=A.length,x=n>5?A[5]:A[1],y=n>5?A[6]:A[2],w=n>5?A[7]:n>3?A[3]:im.width,h=n>5?A[8]:n>3?A[4]:im.height;bump(x,y);bump(x+w,y);bump(x,y+h);bump(x+w,y+h);CP.drawImage.apply(this,A)};
 L.stroke=function(){const w=this.lineWidth*bsc()/2;if(w>BB.lw)BB.lw=w;CP.stroke.apply(this,arguments)}}
function pass(c,d,p,opt){if(p<0)return;
const K=opt.k||1;if(fxLayer.width!==640*K){fxLayer.width=640*K;fxLayer.height=360*K;BB.pw=0}let layer=fxLayer.getContext('2d'),o=warn(d,1),W=fxLayer.width,H=fxLayer.height;bTrack(layer);BB.st.length=0;layer.setTransform(1,0,0,1,0,0);if(BB.pw>0)layer.clearRect(BB.px,BB.py,BB.pw,BB.ph);if(BB.x1>BB.x0){const e=BB.lw+3;layer.clearRect(BB.x0-e,BB.y0-e,BB.x1-BB.x0+2*e,BB.y1-BB.y0+2*e)}BB.x0=BB.y0=1e9;BB.x1=BB.y1=-1e9;BB.lw=0;layer.setTransform(K,0,0,K,0,0);modern(layer,d,p,opt);if(!opt.success&&d.i!==5&&d.i!==1)strikeStart(layer,d,p,opt);

if(p>=0&&d.i!==5&&d.i!==1&&!opt.success&&!opt.off&&!window.OP_FXOFF&&!window._mzFxOff){let C=['#fbb952','#7edcca','#daa267','#bb9aff','#d05697','#abc85a','#ff7539','#fb8034','#9274e6','#73ddff','#b0eaff','#8ae7ff','#ffcd74','#9fce55'][d.i],N=opt.low||window.mzLite?12:34;layer.save();for(let i=0;i<N;i++){let u=cl((p-rand(i)*.29)/(.45+.54*rand(i+45))),a=i*2.4,l=(1-(1-u)**2),x=391,y=202;if(!u||u>=1)continue;
if(o.sh==='r'){x=148+rand(i+6)*400+50*u;y+=((i%2)?1:-1)*(28+l*82)}
else if(o.sh==='f'){a=(rand(i+5)-.5)*o.sp*2.6;let r=Math.min(o.r,364)*(.67+.53*l);x=124+cos(a)*r;y+=sin(a)*r}
else{let R=(o.r||170)*(.62+.88*l);x+=cos(a)*R;y+=sin(a)*R*.89}y-=u*28;
let t=sin(PI*u)*(1-u*.56),r=(i%3===0?32:10)*(1+u*.4),gs=i%3?gspr(C+'|p',[[0,C+'87'],[1,C+'00']]):gspr(C+'|q',[[0,'#bfb3a45c'],[1,C+'00']]);gdraw(layer,gs,x,y,r,r,cl(t*.76));layer.globalAlpha=t*.76;if(i%3){layer.fillStyle=C;layer.beginPath();layer.arc(x,y,.8+rand(i+13)*1.7,0,tau);layer.fill()}}layer.restore()}
if(o.safe?.length){layer.save();layer.globalCompositeOperation='destination-out';for(let h of o.safe){let g=layer.createRadialGradient(h.x,h.y,h.r+1,h.x,h.y,h.r+30),R2=h.r+31;g.addColorStop(0,'#000');g.addColorStop(1,'#0000');layer.fillStyle=g;layer.fillRect(h.x-R2,h.y-R2,R2*2,R2*2)}layer.restore()}
const e=BB.lw+3,bx=Math.max(0,Math.floor(BB.x0-e)),by=Math.max(0,Math.floor(BB.y0-e)),bw=Math.min(W,Math.ceil(BB.x1+e))-bx,bh=Math.min(H,Math.ceil(BB.y1+e))-by;BB.px=bx;BB.py=by;BB.pw=bw;BB.ph=bh;BB.x0=BB.y0=1e9;BB.x1=BB.y1=-1e9;if(bw<=0||bh<=0)return;
c.save();c.globalAlpha=cl((1-p)*3)*.9;c.drawImage(fxLayer,bx,by,bw,bh,bx/K,by/K,bw/K,bh/K);c.restore()}
function strikeStart(g,d,t,opt){
if(t<0||t>=1||opt.off||window.OP_FXOFF||window._mzFxOff)return;
let a=score(d),beat=a.filter(v=>v<=t).length-1,u=(t-a[beat])/((a[beat+1]??1)-a[beat]);if(u>.27)return;
let o=warn(d,1),x=o.sh==='r'?214:o.sh==='f'?238:391,y=202,angle=d.i*.81+beat*.69;
if([3,7].includes(d.i)){x+=71*cos(beat*2.11);y+=64*sin(beat*2.11)}
let C=['#ffe292','#91efce','#ffba72','#d6acff','#f37ea9','#d4f790','#ff9750','#ff8d54','#ac9fff','#98edff','#c7edff','#98eeff','#ffdb84','#d3f475'][d.i];
g.save();g.translate(x,y);g.globalCompositeOperation='lighter';g.lineCap='round';let size=38+u*112,fade=(1-u/.27)**2,gl=gspr(C+'|s',[[0,C+'c5'],[.38,C+'50'],[1,C+'00']]);gdraw(g,gl,0,0,size,size,Math.min(1,.7*fade));
for(let l=0;l<(opt.low?5:11);l++){let A=angle+l*2.4,L=24+rand(l+d.i)*36+u*83;let w=l%3?1.25:2.5,F=window.FXE;g.globalAlpha=fade*(.45+.27*rand(l));if(F&&F.taper){g.fillStyle=l%3?C:'#ffefd0';g.fill(F.taper([[cos(A)*12,sin(A)*7.5],[cos(A)*(10+L*.3),sin(A)*(7+L*.18)],[cos(A)*L*1.12,sin(A)*L*.7]],w*2,1))}else{g.beginPath();g.moveTo(cos(A)*14,sin(A)*9);g.lineTo(cos(A)*L,sin(A)*L*.62);g.lineWidth=w;g.strokeStyle=l%3?C:'#ffefd0';g.stroke()}}g.restore()}
const FRONT=[0,1,4,5,6,8,12];
window.Realm1220={draw(c,d,p,opt){pass(c,d,p,opt||{})},front(d){return !!(d.j&&FRONT.includes(d.i))},score};
})();
