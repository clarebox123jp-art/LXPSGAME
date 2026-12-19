(function(){
'use strict';
// x,y,radius x/y at 560x420, optional distance from crown to soil.
const rim=[[22,11,17,11,27],[176,10,16,10],[248,10,17,10],[288,12,19,12],[387,9,13,9],[449,14,17,11],[493,10,16,10],[543,17,16,11],[15,66,16,13],[14,106,14,12],[14,143,14,10],[14,199,16,13],[539,59,17,11],[546,90,13,10],[542,143,15,11],[538,182,18,14,30]];
const beach=rim.concat([[143,149,15,11,26],[165,157,11,9,18],[409,144,17,12,32],[437,153,14,10,24]]);
const flood=rim.concat([[157,113,16,12,27],[181,122,12,10,18],[409,121,17,12,30],[435,131,12,10,21]]);
const rock=[[43,49,10,11],[81,7,8,6],[115,17,7,6],[65,112,7,6],[41,145,6,6],[127,174,9,8],[234,72,9,8],[370,28,9,6],[464,38,10,10],[537,90,8,8],[537,155,7,6]];
const cliff=[[243,12,12,8,17],[376,28,11,8,15],[192,121,10,8],[250,135,12,9],[233,140,8,6],[379,142,11,9],[397,143,9,7],[444,144,11,8],[157,269,14,10,19],[68,281,12,9],[84,332,14,10],[16,297,14,9],[433,277,11,8],[309,148,7,6],[274,74,8,6]];
const sites={beach,beach_night:beach,beach_flood:flood,rock,rock_night:rock,cliff,cliff_night:cliff};
function mount(canvas,img,key,opt={}){
 const W=canvas.width=img.naturalWidth||img.width,H=canvas.height=img.naturalHeight||img.height;
 if(canvas.style)canvas.style.pointerEvents='none';
 const g=canvas.getContext('2d'),s=W/560,f=H/420,night=key.endsWith('_night');
 const tiles=opt.still?[]:(sites[key]||[]).map(([cx,cy,rx,ry,foot],i)=>{
  let x=Math.max(0,Math.floor((cx-rx)*s)),y=Math.max(0,Math.floor((cy-ry)*f)),w=Math.min(W-x,Math.floor(2*rx*s)),h=Math.min(H-y,Math.floor(2*ry*f));
  g.drawImage(img,x,y,w,h,x,y,w,h);
  const src=g.getImageData(x,y,w,h).data,out=g.createImageData(w,h),points=[],gain=[];
  g.clearRect(x,y,w,h);
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
   const k=(v*w+u)*4,r=src[k],b=src[k+2],green=src[k+1],a=u*2/w-1,d=v*2/h-1;
   const weight=1-a*a-d*d;
   if(weight<=0||green-r<(night?4:2)||(!night&&green-b<9)||(night&&green<b*.58))continue;
   points.push(k);gain.push(weight*(1-.38*d))
  }
  return {x,y,w,h,src,out,points,gain,cx:cx*s,fy:(cy+(foot||ry))*f,p:i*2.39,bend:0,vel:0}
 });
 let last=null,dead=false;
 function paint(t,actors=[]){
  if(dead||!tiles.length)return;
  const dt=last==null?1/30:t-last;
  if(last!==null&&dt>=0&&dt<1/(opt.low?8:24)-1e-6)return;
  last=t;
  for(const a of tiles){
   const {x,y,w,h,src,out,points,gain,cx,fy,p}=a;
   let target=0;
   for(const u of actors||[]){
    if(!u||u.jump||u.fly||!Number.isFinite(u.x)||!Number.isFinite(u.y))continue;
    const dx=cx-u.x,near=1-Math.hypot(dx,(fy-u.y)*.85)/(s*24);
    if(near>0)target+=(dx<0?-1:1)*near
   }
   target=Math.max(-1,Math.min(1,target));
   if(dt<0||dt>1){a.bend=0;a.vel=0}
   for(let left=Math.min(.45,Math.abs(dt));left>0;left-=1/100){
    const step=Math.min(.01,left);
    a.vel+=(220*(target-a.bend)-19*a.vel)*step;a.bend+=a.vel*step
   }
   if(!target&&Math.abs(a.bend)+Math.abs(a.vel)<.001)a.bend=a.vel=0;
   const wind=(.7*Math.sin(t*2.2+p)+.3*Math.sin(3.6*t+p*.4))*(.85+.15*Math.sin(t*1.4));
   const shift=w*(.048*wind+.135*a.bend),d=out.data;
   for(let i=0;i<points.length;i++){
    const k=points[i],dx=Math.round(shift*gain[i]),u=k-dx*4;
    if(!dx){d[k+3]=0;continue}
    d[k]=src[u];d[k+1]=src[u+1];d[k+2]=src[u+2];d[k+3]=255
   }
   g.putImageData(out,x,y)
  }
 }
 return {paint,destroy(){dead=true;tiles.length=0;g.clearRect(0,0,W,H)}}
}
window.IslandGroup0={mount,sites}
})();

