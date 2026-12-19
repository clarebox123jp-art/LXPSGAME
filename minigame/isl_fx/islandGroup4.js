(function(){
'use strict';
const sites={"deep_abyss":[[[269,97,9,44],[375,103,8,33],[465,66,7,34],[339,138,7,31],[249,98,6,27],[338,291,10,37],[192,346,9,33],[59,294,9,42],[521,270,8,38],[470,410,7,27]],[[152,128],[298,209],[433,138],[154,283],[427,287]]],"deep_kelp":[[[73,140,22,135],[135,106,24,104],[428,110,26,109],[522,105,20,103],[587,174,15,99],[206,142,11,66],[290,126,9,44],[319,366,12,56],[93,285,8,42],[447,289,7,31],[256,446,31,142],[102,448,37,115],[471,446,25,129],[36,408,23,143],[365,79,13,78],[539,155,8,48]],[[124,218],[314,151],[477,213],[314,273]]],"deep_reef":[[[120,97,8,45],[366,100,10,52],[325,102,7,33],[531,155,7,43],[92,340,9,47],[125,347,6,39],[327,317,8,42],[455,384,8,39],[584,43,9,37],[39,410,7,40]],[[172,132],[429,141],[305,218],[181,284],[415,290]]],"deep_vent":[[[100,347,20,74,1],[306,353,18,66,1],[328,318,15,63,1],[350,346,10,63,1],[562,100,15,98,1],[458,54,16,53,1],[263,65,14,64,1],[192,32,14,31,1],[120,48,10,47,1],[545,379,12,73,1]],[[191,145],[395,149],[277,214],[176,284],[412,289]]],"deep_wreck":[[[525,379,10,50],[223,403,9,50],[420,403,8,48],[128,281,7,41],[564,349,7,51],[413,297,7,29],[320,128,9,39],[13,161,7,44],[238,434,9,40],[313,348,8,37],[544,199,8,46],[428,82,7,51]],[[372,162],[219,228],[489,215],[202,306],[451,321]]]};
function mount(canvas,img,key,opt={}){
 const data=sites[key];if(!Array.isArray(data)||!img.naturalWidth)throw Error('Unknown zone or unloaded image');
 const low=!!opt.low,S=low?1.6:3.2,W=img.naturalWidth,H=img.naturalHeight;
 canvas.width=600*S;canvas.height=450*S;canvas.style.pointerEvents='none';
 const g=canvas.getContext('2d');let dead=false,last=null;
 function buffer(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const patches=opt.still?[]:data[0].map(([x,y,r,h,smoke],i)=>{
   const w=Math.round(2*r*S),n=Math.round(h*S),pad=Math.ceil(.28*w),src=buffer(w+2*pad,n),mask=buffer(w,n),tile=buffer(w,n);
   let c=src.getContext('2d');c.drawImage(img,-Math.round(x*S)+Math.floor(w/2)+pad,-Math.round(y*S)+n,canvas.width,canvas.height);
   c=mask.getContext('2d');
   const a=c.createLinearGradient(0,0,w,0),b=c.createLinearGradient(0,0,0,n);
   for(let [u,v] of [[0,0],[.24,1],[.76,1],[1,0]])a.addColorStop(u,'rgba(0,0,0,'+v+')');
   for(let [u,v] of [[0,y-h<=2?1:0],[.16,1],[.65,1],[.94,0],[1,0]])b.addColorStop(u,'rgba(0,0,0,'+v+')');
   c.fillStyle=a;c.fillRect(0,0,w,n);c.globalCompositeOperation='destination-in';c.fillStyle=b;c.fillRect(0,0,w,n);
   return {x,y,r,h,smoke,i,w,n,pad,src,mask,tile,c:tile.getContext('2d'),z:0,v:0}
 });
 function paint(t,actors=[]){
   if(dead||opt.still||!Number.isFinite(t))return;
   const dt=last===null?1/30:Math.max(0,Math.min(.12,t-last));last=t;
   g.clearRect(0,0,canvas.width,canvas.height);
   const feet=[];for(let o of actors||[])if(o&&!o.jump&&!o.fly&&Number.isFinite(o.x)&&Number.isFinite(o.y))feet.push([o.x*600/W,o.y*450/H]);
   for(let p of patches){
    const {x,y,r,h,i,w,n,pad,c,src,mask,tile,smoke}=p;
    let force=0;
    for(let [ax,ay] of feet){
      let dx=x-ax,dy=Math.max(0,ay-y,y-h-ay),f=Math.max(0,1-Math.hypot(dx,dy)/(r+22));
      if(f>Math.abs(force))force=(dx<0?-1:1)*f
    }
    for(let d=dt;d>0;d-=.01){let step=Math.min(.01,d);p.v+=((force-p.z)*105-p.v*13)*step;p.z+=p.v*step}
    if(!force&&Math.abs(p.z)+Math.abs(p.v)<.001)p.z=p.v=0;
    const wave=.12*Math.sin(t*(smoke?1.42:1.05)+x*.033+i)+.043*Math.sin(t*2.1+y*.04);
    let bend=Math.max(-pad,Math.min(pad,r*S*(wave+p.z*.38)));
    c.globalCompositeOperation='source-over';c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,n);
    c.setTransform(1,0,-bend/n,1,bend,0);
    c.drawImage(src,-pad,0);c.resetTransform();c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);
    g.drawImage(tile,Math.round(x*S)-Math.floor(w/2),Math.round(y*S)-n)
   }
   g.save();g.scale(S,S);
   for(let [x,y] of data[1]){
     g.save();g.translate(x,y);g.rotate(-.32);g.scale(1,.48);
     let a=g.createRadialGradient(0,0,0,0,0,36);a.addColorStop(0,'#baffff');a.addColorStop(1,'rgba(150,234,255,0)');
     g.globalAlpha=.085+.05*Math.sin(t*1.26+x);g.fillStyle=a;g.fillRect(-36,-36,72,72);g.restore();
     for(let i=0;i<(low?5:13);i++){
       let f=(i*.618+t*.094+x*.001)%1;
       g.fillStyle='#daffff';g.globalAlpha=(.32+.21*Math.sin(i+t))*Math.sin(f*Math.PI);
       g.beginPath();g.arc(x+23*Math.sin(i*31+x)+4*Math.sin(t+i),y+15-30*f,.52+i%3*.17,0,Math.PI*2);g.fill()
     }
   }
   g.restore()
 }
 return {paint,destroy(){dead=true;patches.length=0;g.clearRect(0,0,canvas.width,canvas.height)}}
}
window.IslandGroup4={mount};
})();