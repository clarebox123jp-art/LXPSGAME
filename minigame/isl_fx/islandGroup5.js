(function(root){
'use strict'
const plants={"ruins":[[189,125,7,4],[54,312,6,4],[545,309,6,3],[389,388,7,4],[393,126,4,3],[588,157,7,4]],"jungle_canopy":[[342,192,9,5],[156,179,14,6],[190,181,9,5],[579,175,6,3],[269,258,13,9],[413,254,11,6],[349,357,14,9],[441,321,8,4],[447,384,13,8],[96,70,15,10]],"jungle_floor":[[181,199,9,4],[193,171,7,4],[271,147,9,5],[248,137,7,4],[390,165,9,5],[344,270,11,5],[135,310,13,6],[262,339,14,7],[497,320,12,7],[328.5,72,4,20,1],[353,72,4,20,1]],"jungle_giant":[[210,182,8,4],[245,164,8,5],[404,179,8,4],[425,184,8,5],[111,303,11,6],[310,330,7,4],[357,346,11,6],[562,156,11,7],[321.4,103,4,23,1],[344,109,4,25,1]],"jungle_mangrove":[[118,178,10,4],[149,194,7,3],[196,156,6,3],[251,167,6,3],[373,140,8,4],[444,204,7,3],[528,163,11,6],[109,263,7,4],[292,278,7,4],[496,329,8,4]],"jungle_swamp":[[177,183,10,4],[303,138,7,5],[487,163,9,6],[528,172,6,5],[131,247,12,5],[260,266,8,4],[390,295,9,4],[450,289,9,4],[6,154,6,6],[313,66,11,6]]},water={"jungle_mangrove":[[140,66,11,18],[167,99,14,6],[210,132,13,5],[250,149,12,4],[417,132,17,6],[486,119,9,6],[530,88,9,6],[129,332,11,7],[108,361,14,7],[138,393,17,7],[481,375,8,5],[559,288,12,4]],"jungle_swamp":[[72,161,12,5],[32,116,6,4],[227,82,6,4],[266,105,9,8],[334,116,16,7],[446,99,18,6],[469,53,8,4],[112,351,7,10],[204,395,19,10],[258,328,10,14],[315,356,9,8],[372,372,8,5]]}
plants.ruins_night=plants.ruins
const S=2048/600
function mount(canvas,img,key,opt={}){
 if(!Object.hasOwn(plants,key)||img.naturalWidth!==2048||img.naturalHeight!==1536)throw Error('IslandGroup5: check decoded map and key')
 canvas.width=2048;canvas.height=1536;canvas.style.pointerEvents='none'
 const g=canvas.getContext('2d'),low=!!opt.low,rm=root.matchMedia('(prefers-reduced-motion: reduce)')
 const make=([cx,cy,w,h,vine],i)=>{let x=Math.round(cx*S),y=Math.round(cy*S),a=Math.round(w*S),b=Math.round(h*S)
 const path=new Path2D();path.ellipse(x,y,a,b,0,0,Math.PI*2)
 return {x,y,a,b,vine,path,phase:i*1.27+x*.004,push:0,stamp:-Infinity}}
 const patches=plants[key].map(make),pools=(water[key]||[]).map(make),all=patches.concat(pools)
 let dead=false,last=-Infinity
 function clear(){for(const p of all)g.clearRect(p.x-p.a-1,p.y-p.b-1,2*p.a+2,2*p.b+2)}
 function paint(t,actors=[]){
 if(dead)return
 clear()
 if(opt.still||rm.matches){last=-Infinity;return}
 if(t<last)for(const p of patches)p.stamp=-Infinity
 last=t
 for(const p of patches){
 const {x,y,a,b,vine,path,phase}=p
 let pressure=0
 for(const actor of actors||[]){
 if(!actor||actor.jump||actor.fly)continue
 const dx=x-actor.x,dy=y+(vine?b+24:b)-actor.y
 const force=1-Math.hypot(dx/(a+54),dy/(b+58))
 if(force>Math.abs(pressure))pressure=dx<0?-force:force
 }
 if(pressure){p.push=pressure;p.stamp=t}
 const dt=t-p.stamp
 const spring=dt<.92?p.push*Math.exp(-4.5*dt)*Math.cos(dt*10):0
 const sway=(Math.sin(1.82*t+phase)+.39*Math.sin(3.09*t-phase))*1.95
 const shift=sway+spring*Math.min(10,a*.54)
 g.save();g.clip(path)
 const step=low?5:3
 for(let j=1;j<2*b-1;j+=step){
 let h=Math.min(step,2*b-1-j),q=(j+h*.5)/(2*b),lift=vine?q:1-q
 let half=Math.floor(a*Math.sqrt(4*q*(1-q))),dx=shift*lift*(vine?1.2:1.6)
 if(half<2)continue
 g.globalAlpha=Math.min(1,lift*3,(1-lift)*5)
 g.drawImage(img,x-half-dx,y-b+j,half*2,h,x-half,y-b+j,half*2,h)
 }
 g.restore()
 }
 for(const {x,y,a,b,path,phase} of pools){
 g.save();g.clip(path)
 for(let j=0;j<2*b;j+=5){
 let q=(j+2.5)/(2*b),k=Math.sin(q*Math.PI)
 if(k<=0)continue
 let dy=Math.sin(j*.19-t*2.1+phase)*k*1.45
 g.globalAlpha=.69*k;g.drawImage(img,x-a,y-b+j+dy,a*2,5,x-a,y-b+j,a*2,5)
 }
 const u=(t*.39+phase)%1
 g.globalAlpha=Math.sin(u*Math.PI)**2*.5
 g.strokeStyle=key==='jungle_swamp'?'#ffe4a1':'#cffdff';g.lineWidth=1.8
 g.beginPath();g.ellipse(x,y,.68*a*u+2,b*.54*u+1,0,.31,2.63);g.stroke()
 g.restore()
 }
 }
 function destroy(){clear();dead=true}
 return {paint,destroy}
}
root.IslandGroup5=Object.freeze({mount,keys:Object.freeze(Object.keys(plants))})
})(window)
