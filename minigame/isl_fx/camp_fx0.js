(function(){
'use strict';
const ids='lamp lights hangplant chime copperbell koinobori curtain cocohammock hammock swing rocker r_banner'.split(' ');
const cache=new WeakMap(),sin=Math.sin,pi=Math.PI;
// Coordinates in a 256 square. Each mask is a separate moving layer.
function plan(id,front){
 const parts=[];
 const add=(mode,path,x,y,amp,phase=0)=>parts.push({mode,path,x,y,amp,phase});
 const box=(x,y,r,b)=>[x,y,r,y,r,b,x,b];
 switch(id){
 case 'lamp':add('pend',[140,56,202,54,221,215,142,222,115,141,116,94,134,79,151,77],154,56,.069);break;
 case 'lights':
  [[51,84],[88,99],[129,107],[169,103],[205,87]].forEach(([a,b],i)=>{if(front){a-=1;b-=i>1?4:1}add('pend',box(a-17,b,a+17,b+41),a,b,.089,.45*i)});break;
 case 'hangplant':add('pend',box(4,32,252,255),128,32,.049);break;
 case 'chime':
  [[44,87,89,74],[89,111,97,100],[111,146,102,128],[146,172,104,158],[172,211,100,184]].forEach(([l,r,y,x],i)=>add('pend',box(l,y,r,255),x,y,.064,i*.49));break;
 case 'copperbell':
  add('pend',[110,83,137,83,137,160,109,160],128,83,.036,1);
  add('pend',box(137,83,184,217),159,83,.048);
  add('pend',box(184,55,225,182),198,55,.055,1.9);break;
 case 'koinobori':
  add('flag',[87,35,172,44,237,70,236,132,190,119,135,108,88,87],89,0,6);
  add('flag',[91,92,136,106,187,125,237,135,237,205,93,173],94,0,8,1.1);break;
 case 'r_banner':add('flag',box(107,20,246,175),107,0,8);break;
 case 'curtain':
  add('hem',box(1,46,124,255),0,front?123:132,front?6:8);
  add('hem',box(132,46,255,255),0,front?123:132,6,1.25);break;
 case 'cocohammock':add('net',[60,88,92,107,173,125,198,100,198,148,164,197,107,199,77,161,60,116],74,190,6);break;
 case 'hammock':
  add('net',front?[49,74,206,74,210,133,183,174,160,194,84,194,48,149]:[58,67,103,78,148,114,208,93,207,145,165,189,96,189,54,141,54,108],front?57:60,front?201:204,6.5);break;
 case 'swing':
  add('pend',front?[153,130,169,130,169,174,188,174,188,129,204,129,204,174,217,174,217,211,145,211,145,176,153,176]:[147,131,161,131,161,173,184,173,184,126,199,126,199,169,215,169,215,209,138,209,138,179,147,179],front?177:172,123,.125);break;

 }
 return parts;
}
function canvas(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
function prepare(img,id,front,w,h){
 const fixed=canvas(w,h),g=fixed.getContext('2d'),parts=plan(id,front);
 g.drawImage(img,0,0,w,h);if(id==='r_banner')g.clearRect(0,0,w*.09,h);
 const s=w/256;
 for(const p of parts){
  const mask=new Path2D();
  for(let i=0;i<p.path.length;i+=2)mask[i?'lineTo':'moveTo'](p.path[i]*s,p.path[i+1]*s);
  mask.closePath();
  const layer=canvas(w,h),c=layer.getContext('2d');
  c.save();c.clip(mask);c.drawImage(img,0,0,w,h);c.restore();
  g.globalCompositeOperation='destination-out';g.fill(mask);
  p.layer=layer;
 }
 return {id,front,w,h,fixed,parts,out:canvas(w,h)}
}
// Feather displacement to zero on all four edges of each leaf cluster.
const leaves={
 cocohammock:[[6,225,76,388,8],[76,340,148,390,4],[148,368,184,407,4],[294,366,392,447,7],[439,298,507,425,6],[396,410,438,448,3]],
 swing:[[104,1,369,96,9],[14,48,104,169,6],[4,169,110,244,5],[155,177,243,218,5],[369,93,508,177,5],[448,202,507,266,3]]
};
function flutter(c,a,t,gust,low){
 const regions=leaves[a.id];
 if(!regions||a.w!==512)return;
 regions.forEach(([l,top,r,b,amp],i)=>{
  const q=Math.floor((r-l)*.32),step=low?8:3;
  let start=top,last=0;
  for(let y=top;y<=b;y=Math.min(b,y+step)){
   const u=(y-top)/(b-top),dx=y===b?0:Math.round(amp*gust*sin(pi*u)*sin(2.55*t+i*.87-u*.85));
   if(dx!==last){
    const h=y-start;
    if(last){
     c.clearRect(l,start,r-l,h);
     const strip=(x,w,d,v)=>c.drawImage(a.fixed,x,start,w,h,d,start,v,h);
     strip(l,q,l,q+last);
     strip(l+q,r-l-2*q,l+q+last,r-l-2*q);
     strip(r-q,q,r-q+last,q-last)
    }
    start=y;last=dx
   }
   if(y===b)break
  }
 })
}
function render(a,time,wind,low){
 const {w,h,out,parts,fixed}=a,s=w/256,c=out.getContext('2d');
 c.globalCompositeOperation='copy';c.drawImage(fixed,0,0);c.globalCompositeOperation='source-over';
 const gust=(.8+.2*sin(time*.91))*wind;
 flutter(c,a,time,gust,low);
 for(const p of parts){
  const {layer,mode,x,y,phase}=p,A=p.amp*gust;
  if(mode==='pend'){
   c.save();c.translate(x*s,y*s);
   const swing=a.id==='swing';
   c.rotate(A*sin(time*(swing?1.85:2.55+.09*phase)+phase));
   c.drawImage(layer,-x*s,-y*s);c.restore();continue
  }
  const vertical=mode!=='hem',step=low?10:4;
  for(let i=0;i<w;i+=step){
   const u=(i+step/2)/s,n=Math.min(w-i,step);
   let shift;
   if(mode==='net'){
    const f=Math.max(0,Math.min(1,(u-x)/(y-x)));
    shift=A*sin(pi*f)**2*sin(time*1.78+.4*f)
   }else if(mode==='flag'){
    const f=Math.max(0,Math.min(1,(u-x)/125));
    shift=A*f*sin(time*3.8-5*f+phase)
   }else{
    const f=(u-y)/130;
    shift=A*(f>0?f*f:Math.sin(pi*(u-46)/(y-46))*.22)*sin(time*2.24+phase-f)
   }
   const d=Math.round(shift*s);
   if(vertical)c.drawImage(layer,i,0,n,h,i,d,n,h);
   else c.drawImage(layer,0,i,w,n,d,i,w,n);
  }
 }
}
function draw(ctx,id,img,t,opt={}){
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 if(!w||!h)return;
 const wind=Number.isFinite(opt.wind)?Math.min(1.5,Math.max(0,opt.wind)):1;
 if(opt.still||!wind||!ids.includes(id)||w!==h){ctx.drawImage(img,0,0,w,h);return}
 const front=opt.front??/_front(?:\.|$)/.test(img.currentSrc||img.src||'');
 const fps=opt.low?8:24,stamp=Math.floor(t*fps)/fps;
 if(id==='rocker'){
  const x=(front?256:302)*w/512,y=(front?481:502)*h/512;
  ctx.save();ctx.translate(x,y);ctx.rotate((front ? .027 : .038)*wind*sin(stamp*pi*2/3));
  ctx.drawImage(img,-x,-y,w,h);ctx.restore();return
 }
 let a=cache.get(img);
 if(!a||a.id!==id||a.front!==front||a.w!==w||a.url!==(img.currentSrc||img.src)){
  a=prepare(img,id,front,w,h);a.url=img.currentSrc||img.src;cache.set(img,a)
 }

 if(stamp!==a.stamp||wind!==a.wind||!!opt.low!==a.low){
  render(a,stamp,wind,!!opt.low);a.stamp=stamp;a.wind=wind;a.low=!!opt.low
 }
 ctx.drawImage(a.out,0,0,w,h)
}
window.CampFx0={ids,draw};
})();




