(function(root){
'use strict'
const blocked=/^(?:deep_|dg_|ice_|volcano|cave|rock|beach|jungle_canopy|storm_reef|storm_wreck)/
function landed(a){
 return a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&!(a.hidden||a.air||a.jump||a.hop||a.fly||a.perch||a.water||a.wet||a.stone||a.rock||a.bridge||a.deck||a.lift>0||a.h>3||a.z>0||a.grounded===false||a.surface&&a.surface!=='grass')
}
// 根帶座標以 480 × 360 取景
const stands={grass_wetland:[[178,205,19,6,2],[207,225,18,5,2],[178,315,16,5,2],[312,244,17,6,2],[377,161,17,6,2],[53,87,22,5,2],[96,125,13,4,1],[187,50,18,5,1],[229,63,17,4,2],[348,92,14,4,1],[142,77,14,4,1],[335,312,14,4,1],[54,279,10,4,1],[89,175,10,4,1],[381,314,12,4,1],[185,135,10,3,1]],river:[[342,219,14,4,2],[365,111,8,3,1],[228,204,7,3,1]],valley:[[49,204,17,6,1],[66,215,11,4,1],[358,230,19,5,1]]}

const forest=[[156,129,10,6,13],[178,129,10,6,13],[199,129,10,6,13],[314,236,10,6,13],[335,236,10,6,13],[357,236,10,6,13],[173,207,8,5,12,1],[181,291,9,6,14,1],[284,256,7,5,10,1],[378,176,7,5,10,1],[111,111,6,4,9,1]]
const plain=[[274,138,14,7,14],[298,138,14,7,14],[321,138,12,7,14],[139,39,18,6,13],[281,37,17,6,13]]
const camp=[[338,72,12,6,13],[316,77,7,4,10,1],[382,83,10,5,11,1],[120,99,8,5,11,1],[349,258,11,6,12,1]]
const native={forest,forest_lush:forest,grass:plain,grass_wetland:[[274,148,14,7,14],[295,148,13,7,14],[319,148,13,7,14]],camp_day:camp,camp,ruins:[[191,231,7,4,9,1],[321,233,7,4,9,1]]}
function sampler(o){
 const {img,key,w,h,mask,deny}=o,areas=stands[key.replace(/_night$/,'')]||[]

 const c=document.createElement('canvas'),W=c.width=320,H=c.height=240,g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(img,0,0,W,H)
 const b=g.getImageData(0,0,W,H).data,night=key.endsWith('_night'),camp=key.startsWith('camp_'),grid=new Array(W*H)
 o.color=(x,y)=>{let n=4*((y*H/h|0)*W+(x*W/w|0));return Array.from(b.slice(n,n+3))}
 for(let i=0;i<W*H;i++){
 let r=b[i*4],v=b[i*4+1],u=b[i*4+2]
 if(night){if(v<r*1.32||v<u*.81)continue;r*=1.95;v*=1.59;u*=.84}
 if(v>(night?45:56)&&v>u*1.21&&v>r*.89&&r>v*.45&&v-u>13)grid[i]=[Math.round(r*.92),Math.round(v*.94),Math.round(u*.9)]
 }
 // 依現場亮度及黃綠色溫分十二組。顏色只取自該場景。
 const bins=Array.from({length:12},()=>[0,0,0,0])
 const bin=c=>Math.min(5,c[1]>>5)+(c[0]>c[1]*.84?6:0)
 for(let c of grid)if(c){let q=bins[bin(c)];q[3]++;for(let n=0;n<3;n++)q[n]+=c[n]}
 for(let i=0;i<bins.length;i++){let q=bins[i];bins[i]=q[3]?q.slice(0,3).map(v=>Math.round(v/q[3])):null}
 for(let i=0;i<grid.length;i++)if(grid[i])grid[i]=bins[bin(grid[i])]
 const fieldColors=new Map()
 function field(x,y){const k=key.startsWith('valley')?'grain':'reed';if(!fieldColors.has(k))fieldColors.set(k,o.color(k==='grain'?w*49/480:w*228/480,h*204/360));return fieldColors.get(k).slice()}
 return function(x,y){
 if(blocked.test(key)||x<0||y<0||x>=w||y>=h||camp&&y>=h*.735)return null
 if(mask&&mask[Math.floor(y*mask.length/h)]?.[Math.floor(x*mask[0].length/w)]!=='.')return null
 if(key.startsWith('ruins')&&x/w>.39&&x/w<.70&&y/h>.24&&y/h<.645)return null;const a=x*W/w|0,j=y*H/h|0,k=j*W+a,col=grid[k]
 if(deny?.(x,y)||o.excluded?.(x,y))return null
 const X=x*480/w,Y=y*360/h
 if(key.startsWith('river')&&((X-228)/6)**2+((Y-204)/3)**2<=1)return Object.assign(field(x,y),{tall:1})
 if(key.startsWith('valley')&&areas.some(([cx,cy,r,b])=>((X-cx)/r)**2+((Y-cy)/b)**2<=1))return Object.assign(field(x,y),{tall:1})
 if(!col||!grid[k-1]||!grid[k+1]||!grid[k+W])return null
 if(!o.shortOnly){let X=x*480/w,Y=y*360/h;for(let set of [areas,o.nodes||[]])for(let [cx,cy,r,b,tall] of set)if(((X-cx)/r)**2+((Y-cy)/b)**2<=1)return Object.assign(col.slice(),{tall})}
 return col
 }
}
function create(o){
 const scale=o.scale||2,sample=sampler(o),engine=root.GrassStep.create((x,y)=>sample(x*scale,y*scale),21)
 const D=root.GrassStep.density(o.img,o.w/scale,o.h/scale,{...o.crop,smooth:o.smooth??true,quality:o.quality||'low'})
 const shrubs=root.GrassStep.plants(),base=native[o.key.replace(/_night$/,'')]||[]
 let patches=[],sig='',clock=new Map()
 const rebuild=()=>{
 patches=base.concat(o.plants||[]).map(([X,Y,R,B,H,L],id)=>{
 const x=X*o.w/480/scale,y=Y*o.h/360/scale,h=Math.min(21,H*o.h/360/scale)
 return {x,y,id,kind:L?'leaf':'bush',rx:R*o.w/480/scale,ry:B*o.h/360/scale,h,rgb:o.color(x*scale,(y-h*.55)*scale)}
 })
 // 同場同形植株取原景平均色，保留各根點與分枝狀態。
 const groups=new Map()
 for(const p of patches){
 const k=[p.kind,p.rx,p.h].join('/')
 if(!groups.has(k))groups.set(k,[])
 groups.get(k).push(p)
 }
 for(const group of groups.values()){
 const color=[0,1,2].map(i=>Math.round(group.reduce((n,p)=>n+p.rgb[i],0)/group.length))
 for(const p of group)p.rgb=color
 }
 }
 rebuild()
 o.excluded=(x,y)=>patches.some(p=>((x/scale-p.x)/p.rx)**2+((y/scale-p.y)/p.ry)**2<=1)
 function update(t,actors,opt={}){
 let key=JSON.stringify(o.plants||[]);if(key!==sig){sig=key;rebuild();clock.clear();shrubs.clear();engine.clear()}
 let bodies=actors.filter(landed).map(a=>({x:a.x/scale,y:a.y/scale,height:(a.height||42)/scale,waist:(a.waist??12)/scale,halfWidth:(a.halfWidth||22)/scale}))
 let leaves=shrubs.update(t,bodies,patches,opt).filter(p=>{
 if(root.islGroveCovered?.(o.key,p.x*scale,p.y*scale))return false // 風動分層(grove.js)已覆蓋的草木不再疊畫
 if(bodies.some(a=>Math.abs(a.x-p.x)<p.rx+9&&Math.abs(a.y-p.y)<p.ry+3))clock.set(p.id,t)
 let dt=t-(clock.get(p.id)??-Infinity);p.alpha=Math.min(1,(1.25-dt)*3);return p.alpha>0
 })

 const feet=[]
 for(let a of actors)if(landed(a)&&sample(a.x,a.y)){
 let f={x:a.x/scale,y:a.y/scale,id:a.id,height:(a.height||42)/scale,waist:(a.waist??(a.height||42)*.30)/scale,halfWidth:(a.halfWidth||22)/scale}
 if(a.feet)f.feet=a.feet.filter(p=>p.down!==false&&sample(p.x,p.y)).map(p=>({x:p.x/scale,y:p.y/scale}))
 feet.push(f)
 }
 for(let p of leaves)for(let a of actors)if(Math.abs(p.x*scale-a.x)<p.rx*scale*1.4+(a.halfWidth||22)&&Math.abs(p.y*scale-a.y)<24*scale)p.h=Math.min(p.h,Math.max(0,p.y-(a.y-(a.waist??12))/scale-1))
 const items=engine.update(t,feet,opt).filter(p=>!shrubs.contains(p.x,p.y))
 for(let p of items)if(p.tall)for(let a of actors){
 if(Math.abs(p.x*scale-a.x)>(a.halfWidth||22)+11*scale||Math.abs(p.y*scale-a.y)>23*scale)continue
 const ceiling=a.y-(a.waist??(a.height||42)*.30)
 p.cap=Math.min(p.cap??Infinity,Math.max(0,p.y-p.dy-ceiling/scale-.8))
 }
 return {leaves,items,ids:feet.map(p=>p.id),scale}
 }
 function draw(g,items){g.save();g.scale(scale,scale);engine.draw(g,items.filter(p=>!p.kind),D);for(let p of items)if(p.kind){g.save();g.globalAlpha*=p.alpha;shrubs.draw(g,[p],D);g.restore()}g.restore()}
 return {sample,update,draw,scale,density:D,overlap(x,y){return o.excluded(x,y)||!!sample(x,y)?.tall},get patches(){return patches},clear(){engine.clear();shrubs.clear();clock.clear()}}
}
root.IslandStep={create,landed,sampler,stands,native}
})(window)


