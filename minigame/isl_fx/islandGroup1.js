(function(root){'use strict';
// Guide coordinates 560 x 420. [centre x, fixed bottom, half width, height].
const hedge=[[183,149,13,26],[208,149,13,26],[232,149,13,26],[366,274,13,25],[391,274,13,25],[417,274,13,25]];
const shrubs=[[145,40,13,22],[170,40,13,22],[315,39,14,22],[340,39,13,22],...[145,170].flatMap(y=>[317,348,379].map(x=>[x,y,14,17]))];
const grass=[[198,204,17,15],[222,231,16,16],[158,111,17,17],[118,149,13,13],[264,100,15,13],[359,84,14,16],[406,125,15,15],[496,207,14,16],[462,203,11,15],[438,261,13,19],[312,311,12,20],[262,346,13,14],[288,374,13,13],[465,359,14,16],[439,349,10,15],[517,323,13,18],[51,331,11,17],[68,357,13,15],[73,241,11,16],[138,188,12,14],[207,132,13,14],[388,285,13,14],[53,60,11,16],[46,117,11,15],[219,55,10,13],[299,241,8,11],[494,60,10,13],[106,59,10,12],[415,235,12,16],[430,53,12,13],[229,357,10,11],[157,351,9,12],[345,351,8,10],[80,97,10,14],[499,142,10,13],[170,191,6,8],[467,316,12,13],[495,255,10,12],[134,269,7,21],[195,282,7,17],[136,326,9,15]];
const edge=[[8,45,13,24],[10,118,13,26],[551,50,13,34],[551,143,11,25],[9,224,12,22],[9,260,12,23],[552,230,11,25],[11,299,11,23],[553,331,11,26],[69,381,16,24],[148,401,15,23],[194,402,16,19],[255,399,17,19],[324,403,17,22],[413,395,16,21],[501,394,14,21],[122,16,15,18],[288,15,13,17],[372,20,14,18],[435,16,15,18]];
const reeds=[[57,106,27,48],[101,106,14,19],[112,65,14,26],[175,95,18,29],[211,60,21,33],[253,71,15,32],[280,79,24,37],[376,95,26,25],[441,55,23,33],[512,80,23,29],[411,115,26,39],[489,128,14,17],[236,114,15,20],[256,140,19,21],[212,158,15,23],[102,153,19,31],[44,168,14,24],[99,205,25,36],[141,211,13,16],[222,186,17,22],[289,224,19,36],[437,194,25,44],[513,218,17,24],[482,250,21,21],[363,286,30,49],[233,259,24,31],[204,243,19,33],[72,242,18,23],[62,325,16,32],[205,370,22,35],[278,332,16,23],[377,366,18,27],[452,369,17,27],[518,292,6,21],[236,305,9,15],[312,321,13,18],[62,355,14,15],[147,40,10,12],[94,43,10,18],[76,133,10,11],[316,107,10,12],[294,48,8,15],[461,141,4,10]];
const floor=[[203,242,12,16],[109,276,12,21],[211,343,16,28],[331,299,12,20],[341,104,12,17],[440,205,10,15],[52,180,12,17],[77,304,11,16],[313,365,10,16],[372,340,9,15],[185,339,9,15],[215,86,8,14],[132,133,8,10],[409,157,7,13],[164,176,6,8],[265,122,7,9],[77,172,7,11],[65,311,7,11],[112,75,7,11],[111,241,5,9],[347,211,8,9],[367,197,7,9],[231,160,8,8],[145,289,7,8],[422,75,7,10],[152,63,7,10]];
const crowns=[[18,35,20,36],[45,65,18,26],[88,57,19,33],[150,26,20,26],[190,16,16,17],[239,18,17,18],[314,14,15,16],[355,30,20,29],[399,19,18,19],[453,20,20,26],[501,37,18,31],[532,61,19,29],[25,102,19,29],[28,150,19,37],[545,145,19,33],[539,99,17,23],[50,226,15,25],[26,256,18,35],[22,290,17,28],[535,247,16,28],[545,288,14,22],[38,345,18,32],[75,380,16,33],[116,367,15,31],[149,403,18,33],[198,399,20,34],[248,381,18,33],[323,403,17,31],[367,382,18,30],[393,348,15,25],[409,396,16,29],[461,333,18,34],[495,365,19,32],[518,329,16,30],[540,385,19,37]];
const fire=[[31,94,11,18],[97,21,14,21],[148,15,15,16],[370,21,16,19],[533,59,14,20],[26,237,12,19],[37,350,16,21],[116,394,13,17],[174,371,13,19],[326,405,14,20],[472,327,14,21],[507,300,14,17],[536,226,13,17]];
const glow=[[50,81],[14,144],[57,242],[82,380],[141,383],[196,382],[228,16],[342,32],[390,40],[465,52],[501,26],[532,38],[545,163],[531,299],[459,350],[545,368],[53,293]];
const pond=[[156,292,15,12],[146,306,10,5],[174,302,11,5],[128,280,10,4],[104,300,5,2]];
const stream=[[119,100,9,3],[205,81,7,3],[178,130,17,5],[238,151,10,6],[268,170,13,9],[300,117,6,3],[344,126,18,4],[432,133,15,8],[403,139,12,4],[461,91,11,7],[504,102,13,5],[409,51,10,6],[499,192,10,9],[467,219,14,6],[414,235,12,9],[416,252,7,6],[450,260,10,9],[442,292,10,7],[319,243,12,5],[257,228,8,5],[302,258,15,4],[172,200,12,7],[206,205,14,5],[313,353,13,6],[287,359,11,5],[398,132,6,4],[410,309,10,4]];
const keys=['grass','grass_night','grass_wetland','forest','forest_night','forest_lush','forest_fire'];

function plan(k){
 let wet=k==='grass_wetland',burn=k==='forest_fire',field=k.startsWith('grass');
 return {plants:field?[...(wet?reeds:grass),...shrubs,...edge]:[...hedge,...(burn?fire:[...floor,...crowns])], water:field?[...pond,...(wet?stream:[])]:[],burn};
}
function mount(canvas,img,key,opt={}){
 if(!keys.includes(key))throw Error('IslandGroup1 unknown scene '+key);
 const W=canvas.width=img.naturalWidth||img.width,H=canvas.height=img.naturalHeight||img.height,S=W/560,T=H/420;
 if(canvas.style)canvas.style.pointerEvents='none';
 const g=canvas.getContext('2d'),low=!!opt.low,still=!!opt.still,scene=plan(key);
 let dead=false,prev=null;
 const patches=[],ponds=[],flares=[];
 function add([x,b,w,h],type){
 let water=type===1,light=type===2,rx=Math.round(w*S),ry=Math.round(h*T*(water||light?1:.5)),cx=Math.round(x*S),cy=Math.round(b*T)-(water||light?0:ry);
 const el=document.createElement('canvas');el.width=2*rx;el.height=2*ry;
 let m=el.getContext('2d');m.translate(rx,ry);m.scale(rx,ry);
 let gr=m.createRadialGradient(0,0,0,0,0,1);
 gr.addColorStop(0,light?'#fff3a2':'#fff');gr.addColorStop(light?.26:.69,light?'#ff901689':'#fffffff0');gr.addColorStop(1,light?'#ff450000':'#ffffff00');m.fillStyle=gr;m.fillRect(-1,-1,2,2);
 let item={shortGrass:[...grass,...floor].some(q=>q[0]===x&&q[1]===b),cx,cy,rx,ry,x:cx-rx,y:cy-ry,w:2*rx,h:2*ry,phase:x*.041+b*.018,mask:el,v:0,bend:0,canopy:!key.startsWith('grass')&&[...crowns,...fire].some(q=>q[0]===x&&q[1]===b)};
 (water?ponds:light?flares:patches).push(item);
 }
 if(!still){scene.plants.forEach(p=>add(p,0));scene.water.forEach(p=>add(p,1));if(scene.burn)glow.forEach(([x,y])=>add([x,y,4,6],2))}
 let temp=document.createElement('canvas');temp.width=Math.max(1,...patches.concat(ponds).map(p=>p.w));temp.height=Math.max(1,...patches.concat(ponds).map(p=>p.h));let c=temp.getContext('2d');
 function blit(p,amp,t,water){
 const {x,y,w,h,phase}=p,step=Math.max(2,Math.ceil(h/(low?5:11)));
 c.clearRect(0,0,w,h);c.globalCompositeOperation='source-over';
 for(let i=0;i<h;i+=step){
 let n=Math.min(h-i,step),f=1-(i+n/2)/h;
 let shift=water?Math.sin(t*2.5+phase+i*.27)*S*.53:amp*f*(.55+.45*f);
 let dx=Math.round(shift);
 if(!dx&&!water)continue;
 c.drawImage(img,x+dx,y+i,w,n,0,i,w,n)
 }
 if(water){
 let u=.5+.28*Math.sin(phase+t*1.13),v=.5+.19*Math.cos(t*1.3+phase);
 c.fillStyle='rgba(205,246,255,'+((key==='grass_night'?.13:.23)*(.65+.35*Math.sin(t*3+phase)))+')';
 c.fillRect(w*u-w*.15,h*v,w*.30,1.6);c.fillRect(w*u,h*v+4,w*.13,1)
 }
 c.globalCompositeOperation='destination-in';c.drawImage(p.mask,0,0);g.drawImage(temp,0,0,w,h,x,y,w,h)
 }
 function paint(t,actors=[]){
 if(dead||still||!Number.isFinite(t))return;
 let dt=prev===null?1/30:Math.min(1.6,Math.max(0,t-prev));prev=t;
 g.clearRect(0,0,W,H);
 const a=(actors||[]).filter(o=>o&&!o.jump&&!o.fly&&Number.isFinite(o.x)&&Number.isFinite(o.y));
 for(let p of patches){
 let target=0;
 if(!p.canopy&&window.IslandGrassDOM?.covered(p.cx/W,(p.cy+p.ry)/H))continue;
 if(!p.canopy&&!(p.shortGrass&&window.IslandGrassDOM?.stats("zone")))for(let o of a){
 let dx=p.cx-o.x,dy=p.cy+p.ry*.55-o.y,r=Math.hypot(dx/(p.rx+12*S),dy/(p.ry+12*T));
 if(r<1){let f=(dx<0?-1:1)*(1-r*r)*Math.min(4.8*S,p.rx*.52);if(Math.abs(f)>Math.abs(target))target=f}
 }
 let n=(target||p.bend||p.v)?Math.ceil(dt*90):0,h=dt/(n||1);
 for(let j=0;j<n;j++){p.v+=((target-p.bend)*208-p.v*18)*h;p.bend+=p.v*h}
 if(!target&&Math.abs(p.bend)+Math.abs(p.v)<.014)p.bend=p.v=0;
 let wind=(Math.sin(1.72*t+p.phase)+.4*Math.sin(3.15*t+p.phase*.47))*(.87+.22*Math.cos(.73*t-p.phase*.3));
 let amp=wind*Math.min(S*1.65,p.rx*.18)*(scene.burn?.57:1)+p.bend;
 if(Math.abs(amp)>.5)blit(p,amp,t,false);
 }
 for(let p of ponds)blit(p,0,t,true);
 for(let p of flares){g.globalAlpha=.22+.13*Math.sin(t*8+p.phase)+.08*Math.sin(t*13+p.cx);g.drawImage(p.mask,p.x,p.y)}g.globalAlpha=1
 }
 function destroy(){if(dead)return;dead=true;g.clearRect(0,0,W,H);patches.length=ponds.length=flares.length=0;temp.width=temp.height=1;img=null}
 return {paint,destroy}
}
root.IslandGroup1={keys,mount};
})(window);
