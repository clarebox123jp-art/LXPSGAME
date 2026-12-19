/* IslandGroup6 • authored at 640 x 480. All public coordinates are image pixels. */
(function(){
'use strict';
const maps={
ice_taiga:{
 trees:[[243,148,9,26],[267,191,8,24],[307,212,7,18],[358,130,8,22],[400,152,7,19],[479,84,10,26],[533,118,9,29],[573,148,9,29],[168,219,6,13],[108,256,6,14],[158,282,7,18],[202,302,8,22],[276,327,9,26],[391,291,7,17],[462,331,8,21],[497,346,8,24],[591,237,8,23],[540,366,9,28],[227,343,6,15],[338,366,8,18],[305,340,7,20],[375,368,9,24],[444,247,6,16],[368,290,6,14],[132,102,7,19],[181,136,7,18],[312,48,9,24],[421,35,10,28],[633,210,6,18],[466,28,10,24],[42,31,10,26],[126,10,9,20],[88,65,10,23],[611,41,9,30],[47,357,10,26],[128,364,9,24],[167,366,10,29],[271,401,10,29],[409,387,10,24],[550,427,9,25]],
 snow:[[267,284,46,7],[437,222,24,5],[386,341,27,5],[114,238,21,5],[330,261,21,6]]},
ice_tundra:{
 shrubs:[[116,278,18,10],[134,291,12,7],[239,341,18,10],[257,331,12,8],[468,346,14,10],[575,302,16,10],[594,287,13,9],[484,148,19,11],[503,137,14,9],[374,216,15,10],[311,312,11,9],[274,300,10,6],[221,383,12,9],[89,306,10,7],[234,175,12,7],[423,193,12,8],[341,202,10,6],[76,165,14,8],[113,136,11,8],[541,236,12,7],[554,204,10,6],[403,291,8,8],[150,195,9,6],[343,110,14,8],[397,106,14,8],[452,68,11,7],[129,12,11,7],[205,11,11,7],[288,405,10,7],[381,435,15,8],[483,449,18,10],[134,456,14,9],[101,444,14,8],[591,384,12,8],[66,396,11,6],[514,93,10,6],[576,107,13,6],[251,137,11,7],[40,281,9,7],[160,298,10,6]],
 water:[[200,48,29,15],[190,69,17,8],[147,92,36,9],[525,64,15,6],[496,88,14,5],[81,353,16,6],[123,347,19,7],[130,369,17,6],[159,391,21,9],[136,402,15,6],[213,410,10,5],[374,347,9,4],[515,404,24,10],[490,408,11,5]],
 snow:[[322,253,38,8],[433,245,25,6],[64,235,19,6],[349,283,21,5]]},
ice_peak:{snow:[[306,232,45,9],[156,182,34,7],[438,195,33,7],[240,301,37,7],[488,318,36,8],[143,318,29,8],[383,382,30,6],[337,152,24,6],[529,227,23,6],[87,260,25,6]],sky:[[130,13,44,10],[340,12,36,11],[492,17,49,15],[248,30,26,9]]},
ice_glacier:{snow:[[319,263,39,9],[146,187,26,6],[398,192,32,7],[200,261,31,8],[452,306,32,6],[508,188,30,7],[352,360,25,6],[130,275,24,6]],ice:[[294,191,23,7],[316,201,18,5],[127,229,19,6],[300,315,21,6],[501,262,22,6],[527,244,12,5],[513,168,14,5]]},
ice_coast:{snow:[[297,233,43,10],[172,212,31,7],[363,263,40,7],[497,253,32,7],[286,167,22,7],[368,110,21,6],[553,206,19,6],[216,239,25,7],[314,301,22,6],[411,230,26,6]]}
};
function mount(canvas,img,key,opt={}){
 const W=canvas.width=img.naturalWidth||img.width,H=canvas.height=img.naturalHeight||img.height;
 if(!maps[key]||!W||!H)throw Error('IslandGroup6 needs decoded image and ice key');
 canvas.style.pointerEvents='none';
 const g=canvas.getContext('2d'),sx=W/640,sy=H/480,low=!!opt.low,patches=[];
 let dead=false,last=-Infinity;
 function patch(kind,x,y,w,h){
  x=Math.round(x*sx)/sx;y=Math.round(y*sy)/sy;w=Math.round(w*sx)/sx;h=Math.round(h*sy)/sy;const v=document.createElement('canvas'),a=v.getContext('2d');
  v.width=Math.round(w*2*sx);v.height=Math.round(h*2*sy);
  a.scale(v.width/2,v.height/2);a.translate(1,1);
  let mask=a.createRadialGradient(0,0,0,0,0,1);mask.addColorStop(0,'white');mask.addColorStop(.53,'#ffffffee');mask.addColorStop(1,'#ffffff00');a.fillStyle=mask;a.fillRect(-1,-1,2,2);
  patches.push({kind,x,y,w,h,v,a,mask,phase:x*.31+y*.57,d:0,s:0});
 }
 for(let [type,list] of Object.entries(maps[key]))for(let [x,y,w,h] of list){
   if(type==='trees'){for(let side of [-1,1])patch(type,x+side*w*.72,y+h*.52,w*.41,h*.45)}
   else patch(type,x,y,w,h)
 }
 g.setTransform(sx,0,0,sy,0,0);
 function paint(t,actors=[]){
  if(dead||opt.still||!Number.isFinite(t))return;
  if(t>=last&&t-last<(low?.098:.032))return;
  let dt=t-last;last=t;const reset=dt<0||dt>.6;if(reset)dt=1/30;
  for(let p of patches){
   const {kind,x,y,w,h,v,a,mask,phase}=p;
   let target=0;
   if(kind!=='sky')for(let q of actors){
    if(!q||q.fly||q.jump||!Number.isFinite(q.x)||!Number.isFinite(q.y))continue;
    let dx=x-q.x/sx,dy=y-q.y/sy;
    let push=Math.max(0,1-Math.hypot(dx/(w+16),dy/(h+19)));
    if(push>Math.abs(target))target=(dx<0?-1:1)*push;
   }
   if(reset){p.d=0;p.s=0}
   for(let left=dt;left>0;left-=1/90){
    let step=Math.min(left,1/90);p.s+=((target-p.d)*187-p.s*17)*step;p.d+=p.s*step;
   }
   if(!target&&Math.abs(p.d)+Math.abs(p.s)<.002)p.d=p.s=0;
   let d=p.d,wind=Math.sin(t*2.1+x*.035)+.42*Math.sin(t*3.55+phase);
   g.clearRect(x-w,y-h,w*2,h*2);
   a.save();const light=kind==='snow'||kind==='sky'||kind==='ice';if(light){a.clearRect(-1,-1,2,2)}else{a.globalCompositeOperation='source-atop';
   a.fillStyle='#fff';a.fillRect(-1,-1,2,2);
   a.drawImage(img,(x-w)*sx,(y-h)*sy,2*w*sx,2*h*sy,-1,-1,2,2);}
   if(kind==='trees'||kind==='shrubs'||kind==='water'){
    let water=kind==='water',n=low?5:10;
    for(let i=0;i<n;i++){
     let f=(i+.5)/n,dx=water?Math.sin(t*2.6+phase+f*8)*.69+d*1.4:(wind*.64+d*2.55)*(1-f*f);
     dx=Math.max(-w*.43,Math.min(w*.43,dx));
     let dy=water?.39*Math.cos(t*2+phase+f*6):0;
     a.drawImage(img,(x-w-dx)*sx,(y-h+2*h*i/n+dy)*sy,2*w*sx,2*h*sy/n,-1,-1+2*i/n,2,2/n+.004)
    }
   }
   if(kind==='snow'){
    for(let i=0;i<(low?5:10);i++){
     let u=((t*(.46+i*.012)+i*.618+phase)%1+1)%1;
     let z=Math.sin(i*31+phase)*.68+.09*Math.sin(t*3+i);
     a.fillStyle='rgba(255,255,255,'+(.46+Math.abs(d)*.36)+')';
     a.fillRect(u*2-1+d*.43,z-Math.abs(d)*.18,.06+i*.011,.052);
    }
   }else if(kind!=='trees'&&kind!=='shrubs'){
    let u=Math.sin(phase+t*(kind==='sky'?.48:1.25))*.8+d*.2;
    let grad=a.createLinearGradient(u-.48,0,u+.48,.14);
    grad.addColorStop(0,'#ffffff00');grad.addColorStop(.5,kind==='sky'?'#4ef8ce38':'#efffff48');grad.addColorStop(1,'#ffffff00');
    a.fillStyle=grad;a.fillRect(-1,-1,2,2)
   }
   if(light){a.globalCompositeOperation="destination-in";a.fillStyle=mask;a.fillRect(-1,-1,2,2)}a.restore();g.drawImage(v,x-w,y-h,2*w,2*h);
  }
 }
 return {paint,destroy(){dead=true;g.clearRect(0,0,640,480);patches.length=0}}
}
window.IslandGroup6={mount};
})();


