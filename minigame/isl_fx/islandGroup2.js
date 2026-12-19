(function(){
'use strict';
const keys='cave cave_night cave_deep cave_collapse dg_b1 dg_b2 dg_b3'.split(' '), sites=[[[557,348],[73,187],[112,254]],[[557,348],[73,187],[112,254]],[[326,184],[79,202],[385,32],[460,86],[98,83],[467,50]],[[557,348],[73,187],[112,254]],[[31,162],[355,94],[535,129],[152,246]],[[34,152],[264,245],[152,243]],[[156,314],[421,318],[136,131],[104,181]]];
const X=2048/570,Y=1536/428,origin=([x,y])=>[Math.round(x*X)-75,Math.round(y*Y)-70];
sites[2].push(...[[361,146],[411,80],[305,106],[237,182],[369,359],[146,318],[238,306],[245,409],[516,244],[222,117]]);
const pools=[
[[75,208,14,5],[105,222,18,7],[115,244,22,10],[114,263,22,8],[109,277,13,7],[115,292,16,6],[154,291,9,3],[51,226,9,4],[137,253,6,4]],
[[95,105,15,6],[150,115,22,7],[142,160,11,5],[127,173,10,3],[78,169,10,3],[461,86,11,8],[481,86,8,7],[462,164,17,5],[440,185,6,3],[391,209,16,6],[425,250,5,3],[460,284,5,3],[510,354,18,8],[319,326,10,2]],
[[69,207,12,4],[151,246,25,7],[156,264,10,4],[329,183,11,4],[500,193,18,4],[445,309,14,5]],
[[69,203,13,4],[150,242,25,7],[149,260,11,4],[330,179,12,5],[499,186,19,4],[443,302,13,5]],
[[103,180,6,12],[176,232,6,7],[506,231,6,7],[503,175,4,11],[425,351,6,9],[464,379,5,8],[386,300,4,9]]];
const falls=[[[71,177,75,198,3]],[[91,50,91,97,8],[65,132,66,166,4],[464,117,464,160,6],[320,300,320,326,4],[417,235,417,254,2]]];
const caps=[[[72,72,12],[201,69,12],[226,59,8],[249,65,12],[375,58,12]],[[76,63,13],[222,60,14],[247,75,11]],[[78,57,23],[49,86,10],[112,88,13],[228,52,19],[196,76,11],[380,61,14]]];
const fern=[[29,73,37,57,55,55,72,65,54,45,65,42,75,51,78,30,91,23,88,50,107,38,117,39,104,50,91,67,110,58,118,67,97,74,84,81,66,76,45,83,56,73]];
const palm=[[29,75,34,63,50,61,30,52,44,44,54,47,47,33,57,27,68,32,75,44,87,30,101,31,94,48,108,45,118,57,100,60,89,71,74,78,53,72,44,78],[32,68,34,56,47,50,60,52,47,36,54,31,71,35,78,44,87,32,101,29,105,35,94,49,107,48,120,59,103,65,83,80,70,82,55,69],[36,76,48,65,58,67,46,52,55,47,71,53,77,64,87,51,102,53,92,66,110,66,117,75,99,75,80,88,67,87,48,75],[38,60,48,48,61,49,50,31,59,25,74,30,85,52,92,35,109,30,117,34,108,45,126,44,139,65,119,59,100,64,83,73,69,69,57,59]];
palm.push(
 [53,39,64,32,77,42,90,35,101,39,92,51,106,48,117,59,102,56,81,75,73,65,66,48],
 [42,75,49,63,64,62,47,52,58,40,72,46,60,29,73,26,83,37,92,32,98,39,88,57,91,73,65,78],
 [45,77,57,65,69,69,57,53,69,54,76,65,82,47,90,51,85,62,102,54,97,63,81,68,69,77,52,84],
 [53,81,60,72,72,75,62,64,74,60,82,70,80,52,88,49,92,64,101,54,111,62,99,72,112,76,107,87,89,78,77,87],
 [56,51,66,40,78,36,87,45,99,37,111,46,98,44,90,57,108,55,115,67,94,64,84,59,74,61],
 [38,58,46,47,60,47,45,38,58,26,74,33,84,26,99,28,106,39,91,40,86,47,75,42,63,53],
 [42,64,57,52,67,54,59,40,73,37,81,45,89,36,107,45,95,50,86,51,73,49,67,64,55,69],
 [29,69,44,55,60,55,47,39,63,36,75,47,88,38,102,42,98,52,114,50,124,58,100,60,74,76,58,67],
 [43,78,53,65,67,69,55,49,67,44,80,55,91,45,104,52,89,55,82,75,75,84,58,77],
 [39,77,51,66,62,66,47,58,61,46,74,52,87,45,98,52,86,56,73,58,63,74]);
function mount(canvas,img,key,{low=false,still=false,manual=true}={}){
 const n=keys.indexOf(key); if(n<0)throw Error('Unknown island key');
 const g=canvas.getContext('2d'),d=n>=4,deep=n===2;
 canvas.width=2048;canvas.height=1536;canvas.style.pointerEvents='none';
 const spots=[],water=[],flow=[];let last=null,dead=false;
 function point(x,y){return {x,y,b:0,v:0}}
 const leaves=(d?[]:deep?palm:fern).map((poly,i)=>{
 const [u,v]=origin(sites[n][i>=3?i+2:i]),path=new Path2D();
 for(let j=0;j<poly.length;j+=2)path[j?'lineTo':'moveTo'](u+poly[j],v+poly[j+1]);path.closePath();
 const top=v+Math.min(...poly.filter((_,i)=>i%2)),end=v+Math.max(...poly.filter((_,i)=>i%2))+1;
 return {u,top,end,path,p:point(u+75,end-20)}});
 const fungi=(d?caps[n-4]:[]).map(([x,y,r])=>{
 const [u,v]=origin(sites[n][Math.floor(x/150)]);return {...point(u+x%150,v+y),r}});spots.push(...leaves.map(l=>l.p),...fungi);
 for(const [x,y,w,h] of pools[d?n-2:deep?1:0])water.push({...point(x*X,y*Y),w:w*X,h:h*Y});
 spots.push(...water);
 if(!d)for(const [x,y,z,q,r] of falls[deep?1:0])flow.push([x*X,y*Y,z*X,q*Y,r*X]);
 function clear(){for(const l of leaves)g.clearRect(l.u,l.top,150,l.end-l.top+1);
 for(const p of fungi)g.clearRect(p.x-67,p.y-72,134,110);
 for(const p of water)g.clearRect(Math.floor(p.x-p.w)-2,Math.floor(p.y-p.h)-2,2*p.w+6,2*p.h+6);
 for(const [x,y,z,q,r] of flow)g.clearRect(x-r-3,y-2,z-x+2*r+6,q-y+5)}
 function paint(t,actors=[]){
 if(dead||still||!Number.isFinite(t))return;
 if(last!==null&&t>=last&&t-last<(low?.08:.032))return;
 let dt=last===null?1/30:Math.max(.001,Math.min(.15,t-last));last=t;
 clear();
 for(const p of spots){
 let target=0;for(const a of actors||[]){if(!a||a.jump||a.fly)continue;
 let dx=p.x-a.x,dy=p.y-a.y,k=1-Math.hypot(dx,dy)/118;if(k>Math.abs(target))target=dx<0?-k:k}
 for(let s=dt;s>0;s-=.01){let h=Math.min(.01,s);p.v+=((target-p.b)*155-p.v*17)*h;p.b+=h*p.v}
 if(!target&&Math.abs(p.b)+Math.abs(p.v)<.002)p.b=p.v=0;
 }
 for(const {u,top,end,path,p} of leaves){
 const bend=2.8*Math.sin(t*2.1+u)+1.2*Math.sin(3.6*t+top)+p.b*10;
 g.save();g.clip(path);g.imageSmoothingEnabled=true;
 for(let y=top;y<end;y+=low?5:2){let h=Math.min(end-y,low?5:2),a=(end-y)/(end-top);
 let dx=bend*a*a;g.drawImage(img,u-dx,y,148,h,u,y,148,h)}
 g.restore()}
 for(const p of fungi){
 const {x,y,r,b}=p,phase=t*1.7+x;
 g.fillStyle='rgba(125,255,218,'+(.12+.085*Math.sin(phase)+.13*Math.abs(b))+')';
 g.beginPath();g.ellipse(x,y+2,r*.72,r*.27,0,0,7);g.fill();
 for(let j=0;j<(low?2:4);j++){
 let a=(t*.29+j*.25+x*.079)%1;
 g.fillStyle='rgba(163,255,205,'+(.7*Math.sin(a*Math.PI))+')';
 g.beginPath();g.arc(x+Math.sin(phase+j*7)*(6+a*10)+b*32,y-r*.36-43*a,1.1+j%2*.7,0,7);g.fill()}
 }
 for(const {x,y,w,h,b} of water){
 g.save();g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.clip();
 if(n!==6)for(let i=0;i<(low?4:8);i++){let m=low?4:8,sy=Math.floor(y-h+i*2*h/m),hh=Math.ceil(2*h/m);
 let dx=Math.sin(t*3+i*1.7+x)*1.65+2*b;
 g.drawImage(img,x-w+dx,sy,w*2,hh,x-w,sy,w*2,hh)}
 for(let j=0;j<(low?2:4);j++){let f=t*2.4+x+j*5;
 g.strokeStyle='rgba(173,239,255,'+((n===6?.085:.17)*(1+Math.sin(f)))+')';
 g.lineWidth=1.6;let xx=x+w*.56*Math.cos(f*.57),yy=y+h*.6*Math.sin(f*.7);
 g.beginPath();g.moveTo(xx-w*.12,yy);g.lineTo(xx+w*.12,yy);g.stroke()}
 if(b&&n!==6){g.beginPath();g.ellipse(x,y,w*(.2+(t*1.3%1)*.7),h*(.2+(t*1.3%1)*.7),0,0,7);g.strokeStyle='rgba(203,250,255,'+Math.abs(b)*.72+')';g.lineWidth=2;g.stroke()}
 g.restore()}
 for(const [x,y,z,q,r] of flow){
 for(let i=0;i<(low?4:9);i++){
 const a=(t*1.35+i*.317)%1,b=Math.min(1,a+.13),offset=r*.82*Math.sin(i*33);
 g.strokeStyle='rgba(195,248,255,'+(.44*Math.sin(a*Math.PI))+')';g.lineWidth=2.3;
 g.beginPath();g.moveTo(x+(z-x)*a+offset,y+(q-y)*a);g.lineTo(x+(z-x)*b+offset,y+(q-y)*b);g.stroke()}
 }
 }
 return {paint,destroy(){dead=true;g.clearRect(0,0,canvas.width,canvas.height)}}
}
window.IslandGroup2={keys,mount}
})();