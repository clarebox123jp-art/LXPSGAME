(function(root){
const zones={
s01:[[36,42,37,40],[163,41,47,39],[64,118,36,35],[133,86,26,31],[184,158,36,31],[29,160,35,45],[86,60,17,14],[153,116,29,15]],
s02:[[29,23,32,24],[176,22,35,20],[49,58,42,31],[165,60,39,35],[49,129,49,54],[165,126,40,48],[194,159,27,43],[69,158,27,15]],
s03:[[46,26,52,29],[165,24,48,28],[13,76,16,42],[169,73,39,29],[82,45,20,19],[52,116,40,25],[183,160,33,45],[16,160,22,35],[144,123,18,16]],
s04:[[36,23,38,25],[176,21,38,22],[16,67,17,20],[40,119,36,24],[174,160,34,37],[90,91,21,16],[174,76,27,21],[86,145,21,14]],
s05:[[32,18,32,19],[174,20,40,22],[40,76,38,17],[141,78,36,18],[162,130,30,20],[32,157,34,30],[114,158,23,17]],
s06:[[40,20,42,22],[176,24,38,26],[8,76,12,29],[44,109,34,22],[143,39,19,15],[178,159,34,40],[73,150,22,15]],
s07:[[47,39,23,12],[142,41,17,13],[61,78,29,16],[148,80,24,16],[80,119,23,22],[128,116,23,21],[40,130,12,12]],
s08:[[42,18,36,17],[153,18,41,18],[50,49,16,15],[87,68,18,17],[176,54,15,12],[59,121,22,21],[145,114,22,13],[18,158,22,22],[179,158,26,20]],
s09:[[22,38,29,42],[188,39,31,43],[24,151,32,49],[192,149,32,52],[56,34,21,22],[144,57,26,21],[52,112,23,18],[136,119,22,15]],
bamboo:[[14,69,16,56],[197,72,15,55],[189,159,26,35],[24,160,33,26],[49,105,25,17],[144,90,24,18],[154,54,24,24]]}
function prepare(key,w,h,src,water){
let parts=[],used=new Uint8Array(w*h)
for(let [cx,base,rx,ht] of zones[key]||[]){
let id=[],wt=[],leaf=ht>=24&&key!=='s02'
for(let y=Math.max(0,Math.floor((base-ht)*h/160));y<(base-.17*ht)*h/160;y++)for(let x=Math.max(0,Math.floor((cx-rx)*w/210));x<Math.min(w,(cx+rx)*w/210);x++){
let q=y*w+x,p=q*4,a=(x*210/w-cx)/rx,v=(base-y*160/h)/ht,f=1-a*a-((v-.55)*2.15)**2
if(f<=0||used[q]||water?.mask[q]||src[p+3]<220)continue
let r=src[p],g=src[p+1],b=src[p+2]
if(!(g>r*1.12&&g>b*1.15&&g>48||key==='s09'&&r>166&&r>g*1.18&&b>83))continue
id.push(q);wt.push(Math.min(1,f*3)*(v-.17));used[q]=1}
if(id.length)parts.push({id:Uint32Array.from(id),wt:Float32Array.from(wt),leaf,cx,base})}
let ids=[],wet=water?.mask||new Uint8Array(w*h)
for(let i=0;i<wet.length;i++)if(wet[i])ids.push(i)
return {w,h,src,parts,used,wet,ids:Uint32Array.from(ids)}}
function frame(m,d,t,opts={}){
const {src,w,h,parts,used,wet,ids}=m,{wind=1,flow=true,still=false,player}=opts
for(let a of parts){
let shift=still?0:wind*Math.sin(t*(a.leaf?1.6:3.1)+a.cx*.1)*(.7+.3*Math.sin(t*1.1+a.base))*(a.leaf?3:4)*w/1021
for(let j=0;j<a.id.length;j++){
let q=a.id[j],x=q%w,y=q/w|0,dx=shift
if(!still&&player&&!player.air&&!player.fly&&!player.jump&&!player.z&&!a.leaf){let u=x/w-player.u,v=y/h-player.v;dx+=Math.sign(u)*w*.027*Math.max(0,1-230*u*u-220*v*v)}
let s=Math.round(dx*a.wt[j]),r=x-s>=0&&x-s<w&&used[q-s]?q-s:q
for(let c=0;c<3;c++)d[q*4+c]=src[r*4+c]}}
for(let q of ids){let x=q%w,y=q/w|0,A=still||!flow?0:Math.sin(t*3-y*.21+Math.sin(x*.05+t)),k=wet[q]===2?Math.round(6*Math.sin(t*5-y*.13)):Math.round(2*A),r=!still&&flow&&wet[q-k*w]===wet[q]?q-k*w:q
for(let c=0;c<3;c++)d[4*q+c]=src[4*r+c]+Math.max(0,A-.6)*34}}
function create(img,key,low=false){
let canvas=document.createElement('canvas'),w=canvas.width=low?512:(img.naturalWidth||img.width),h=canvas.height=Math.round(w*(img.naturalHeight||img.height)/(img.naturalWidth||img.width)),ctx=canvas.getContext('2d')
ctx.drawImage(img,0,0,w,h);let output=ctx.getImageData(0,0,w,h),src=output.data.slice(),water=MzWaterline.build(key,w,h,src),m=prepare(key,w,h,src,water)
return {canvas,water,model:m,update(t,o,texture){frame(m,output.data,t,o);ctx.putImageData(output,0,0);if(texture)texture.needsUpdate=true;return canvas}}}
function bind3D(texture,key,low=false){
const base=texture.image,fx=create(base,key,low)
texture.image=fx.canvas;texture.needsUpdate=true
return {water:fx.water,update(t,options){return fx.update(t,options,texture)},dispose(){texture.image=base;texture.needsUpdate=true}}}
function local(key,x,y,rx,ry,T){return {u:x/(13*T)-rx,v:y/(11*T)-ry}}
root.MzNature={prepare,frame,create,zones,bind3D,local}
})(globalThis)