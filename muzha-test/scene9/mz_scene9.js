// 試玩版 T1218ae：接 Codex 場景第 9 批(nature.js / waterline.js / surface.js；三個檔照 Codex 原檔複製，未改)。
// 只負責「何時建、何時畫、何時丟」：
//  - 風吹草葉／水流：每個場景只建一次(閒置時分段做)，畫面上看不到超過 2 秒就丟掉；隱藏分頁、減少動態、最低畫質一律退回原圖。
//  - 水界：靜態底圖縮成寬 640(約等於遊戲畫面 1:1)判定一次，給涉水用腳底點查詢。沒有 Codex 輪廓的場景回傳 null(沿用舊格子判定)。
(function(root){
'use strict'
const HZ=15,KEEP=2
const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})()
const cfg={q:0,rm:RM}
const fxs=new Map(),wms=new Map(),jobs=[]
let running=false,lastGc=0,lastUpd=-1
const now=()=>performance.now()/1000
const ok=()=>!!(root.MzNature&&root.MzWaterline&&root.MzSurface)
function allowed(){return ok()&&!root._mzS9Off&&!cfg.rm&&cfg.q<2&&!document.hidden}
function config(o){Object.assign(cfg,o||{})}
// 分段工作：一次只做一步，步與步之間讓出主執行緒
function queue(fn){jobs.push(fn);pump()}
function pump(){
 if(running||!jobs.length)return
 running=true
 const go=()=>{
  const fn=jobs[0]
  let more=false
  try{more=fn()===true}catch(e){more=false;try{console.warn('scene9',e)}catch(_){}}
  if(!more)jobs.shift()
  running=false
  if(jobs.length)setTimeout(()=>root.requestIdleCallback?requestIdleCallback(pump,{timeout:400}):pump(),16)
 }
 setTimeout(go,0)
}
function pixels(src,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(src.img,src.sx||0,src.sy||0,src.sw,src.sh,0,0,w,h)
 return {c,g,out:g.getImageData(0,0,w,h)}
}
// ---------- 風吹草葉＋水流 ----------
// 水界統一用寬 WM_W 的判定圖(約等於遊戲畫面 1:1)，動態圖要的水遮罩直接由它放大，不再整張重算(省 30～80ms 卡頓)
const WM_W=640
function buildWater(key,src){
 const w=Math.round(Math.min(WM_W,src.sw)),h=Math.round(w*src.sh/src.sw),P=pixels(src,w,h)
 const m=root.MzWaterline.build(key,w,h,P.out.data);P.c.width=P.c.height=0
 m.wade=wadeMask(m);return m
}
// 涉水專用遮罩：在 Codex 標的「可涉水」輪廓內，把荷葉、浮萍、水草這類小於約 2% 畫面寬的乾縫補成水
// (原遮罩照顏色判定，荷葉會被當成乾地，走過去會一下上岸一下下水、連濺兩次水花)。輪廓外、乾地覆寫區不補；橋石另由 surface 判定。
function wadeMask(m){
 const {w,h,key}=m,W=key.startsWith('desert')?220:key.startsWith('tea')?520:390,H=key.startsWith('desert')?220:key.startsWith('tea')?347:330
 const zone=new Uint8Array(w*h)
 for(const line of root.MzWaterline.outlines[key]||[]){
  const mode=line[0]=='!'?0:line[0]=='~'?2:1,a=line.replace(/^[!~]/,'').split(' ').map((v,i)=>+v*(i%2?h/H:w/W))
  let x0=w,x1=0,y0=h,y1=0;for(let i=0;i<a.length;i+=2){x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);y0=Math.min(y0,a[i+1]);y1=Math.max(y1,a[i+1])}
  for(let y=Math.max(0,Math.floor(y0));y<Math.min(h,Math.ceil(y1));y++)for(let x=Math.max(0,Math.floor(x0));x<Math.min(w,Math.ceil(x1));x++){
   let c=false;for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)if((a[i+1]>y+.5)!=(a[j+1]>y+.5)&&x+.5<(a[j]-a[i])*(y+.5-a[i+1])/(a[j+1]-a[i+1])+a[i])c=!c
   if(c)zone[y*w+x]=mode===1?1:0
  }
 }
 const r=Math.max(2,Math.round(w*.022)),b=new Uint8Array(w*h)
 for(let i=0;i<b.length;i++)b[i]=m.mask[i]===1?1:0
 const pass=(src,dil)=>{   // 方形視窗 max(dil)／min 濾波，先橫後直
  const t=new Uint8Array(w*h),o=new Uint8Array(w*h)
  for(let y=0;y<h;y++){let n=0;const row=y*w;for(let x=-r;x<w;x++){const ad=x+r,rm=x-r-1;if(ad<w)n+=src[row+ad]===dil?1:0;if(rm>=0)n-=src[row+rm]===dil?1:0;if(x>=0)t[row+x]=n>0?dil:1-dil}}
  for(let x=0;x<w;x++){let n=0;for(let y=-r;y<h;y++){const ad=y+r,rm=y-r-1;if(ad<h)n+=t[ad*w+x]===dil?1:0;if(rm>=0)n-=t[rm*w+x]===dil?1:0;if(y>=0)o[y*w+x]=n>0?dil:1-dil}}
  return o}
 const closed=pass(pass(b,1),0)
 const out=new Uint8Array(w*h)
 for(let i=0;i<out.length;i++)out[i]=m.mask[i]===1||closed[i]&&zone[i]?1:m.mask[i]
 return {key,w,h,mask:out}
}
function waterAt(key,src){
 let r=wms.get(key)
 if(r&&r.state==='ok')return r.m
 r={state:'ok',m:buildWater(key,src)};wms.set(key,r);return r.m
}
function resample(m,w,h){
 const mask=new Uint8Array(w*h),xs=new Uint32Array(w)
 for(let x=0;x<w;x++)xs[x]=Math.min(m.w-1,Math.floor((x+.5)*m.w/w))
 for(let y=0;y<h;y++){const row=Math.min(m.h-1,Math.floor((y+.5)*m.h/h))*m.w,o=y*w;for(let x=0;x<w;x++)mask[o+x]=m.mask[row+xs[x]]}
 return {key:m.key,w,h,mask}
}
function makeFx(key,getSrc,low,rec,ov){
 let st=0,P=null,src=null
 return ()=>{
  if(fxs.get(key)!==rec)return false            // 已被丟棄
  if(st===0){
   src=getSrc();if(!src||!src.img||!src.sw){fxs.delete(key);return false}
   if(root.MzWaterline.outlines[key])waterAt(key,src)
   st=1;return true
  }
  if(st===1){
   const w=Math.round(low?Math.min(512,src.sw):src.sw),h=Math.round(w*src.sh/src.sw)
   P=pixels(src,w,h);P.w=w;P.h=h;P.px=P.out.data.slice();st=2;return true
  }
  const wm=root.MzWaterline.outlines[key]&&wms.get(key)?.m
  P.water=wm?resample(wm,P.w,P.h):{key,w:P.w,h:P.h,mask:new Uint8Array(P.w*P.h)}
  const m=root.MzNature.prepare(key,P.w,P.h,P.px,P.water),w=P.w
  if(rec.nw)m.parts=[]   // ★ T1222 風動分層(grove.js)接管草木：這裡只留水流，不再整片像素平移(否則同一叢草會動兩次)
  let x0=w,y0=P.h,x1=-1,y1=-1
  const add=q=>{const x=q%w,y=q/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  for(const a of m.parts)for(let j=0;j<a.id.length;j++)add(a.id[j])
  for(let j=0;j<m.ids.length;j++)add(m.ids[j])
  if(x1<0){rec.state='static';P.c.width=P.c.height=0;return false}
  if(ov){   // 疊加層模式(茶館)：只留會動的像素，其餘透明，蓋在原本的底圖／影片層上
   const keep=new Uint8Array(w*P.h),d=P.out.data
   for(const a of m.parts)for(let j=0;j<a.id.length;j++)keep[a.id[j]]=1
   for(let j=0;j<m.ids.length;j++)keep[m.ids[j]]=1
   for(let q=0;q<keep.length;q++)if(!keep[q])d[q*4+3]=0
   P.g.putImageData(P.out,0,0)
  }
  rec.fx={canvas:P.c,ctx:P.g,out:P.out,m,water:P.water,rect:[x0,y0,x1-x0+1,y1-y0+1],t:-1,low}
  rec.state='ok';return false
 }
}
function destroy(key){const r=fxs.get(key);if(!r)return;fxs.delete(key);if(r.fx){r.fx.canvas.width=r.fx.canvas.height=0;r.fx=null}}
// 每次畫底圖時呼叫：可以用動態圖就回傳畫布，否則回傳 null(呼叫端畫原圖)
function frame(key,getSrc,t,player,o){
 gc()
 if(!allowed())return null
 const low=cfg.q>=1
 const nw=!!(o&&o.nw)
 let r=fxs.get(key)
 if(r&&(r.fx&&r.fx.low!==low||!!r.nw!==nw)){destroy(key);r=null}   // ★ T1222 換成／退回風動分層底圖要重建
 if(!r){r={state:'busy',used:now(),fx:null,nw};fxs.set(key,r);queue(makeFx(key,getSrc,low,r,o&&o.ov))}
 r.used=now()
 if(r.state!=='ok')return null
 const f=r.fx,moved=player&&(!f.p||Math.abs(f.p.u-player.u)+Math.abs(f.p.v-player.v)>.002)
 if(lastUpd!==t&&(f.t<0||t-f.t>=1/HZ||t<f.t||moved&&t-f.t>=1/30)){   // 一個畫面最多更新一張，多房間輪流
  lastUpd=t
  root.MzNature.frame(f.m,f.out.data,t,{wind:1,flow:true,still:false,player})
  f.ctx.putImageData(f.out,0,0,f.rect[0],f.rect[1],f.rect[2],f.rect[3])
  f.t=t;f.p=player?{u:player.u,v:player.v}:null;f.canvas._s9t=t;f.canvas._s9r=f.rect
 }
 return f.canvas
}
function gc(force){
 const n=now()
 if(!force&&n-lastGc<1)return
 lastGc=n
 for(const [k,r] of [...fxs])if(force||document.hidden||n-r.used>KEEP)destroy(k)
}
// ---------- 水界(涉水用，固定解析度、建一次) ----------
function water(key,getSrc){
 if(!ok()||!root.MzWaterline.outlines[key])return null
 const m=wms.get(key)
 if(m)return m.state==='ok'?m.m:undefined
 const rec={state:'busy',m:null};wms.set(key,rec)
 queue(()=>{
  if(wms.get(key)!==rec)return false
  const src=getSrc()
  if(!src||!src.img||!src.sw){wms.delete(key);return false}
  try{rec.m=buildWater(key,src);rec.state='ok'}catch(e){wms.delete(key);throw e}return false   /* ★ T1218du 建水界出錯不再永遠卡在 busy(會退回整格水)，下次重建 */
 })
 return undefined
}
// 腳底點是否泡在水裡：true／false；沒有 Codex 判定或還沒建好回傳 null
function footWet(key,getSrc,u,v,a){
 const m=water(key,getSrc)
 if(!m)return null
 return root.MzWaterline.foot(m.wade||m,u,v,a||{}).wet
}
function surface(key,u,v){return ok()&&root.MzSurface.data[key]?root.MzSurface.surface(key,u,v):null}
function hasSurface(key){return !!(ok()&&root.MzSurface.data[key])}
function deck(x,y,links){return !!(ok()&&links&&links.length&&root.MzWaterline.deck(x,y,links,.55))}
function stats(){return {fx:[...fxs].map(([k,r])=>({k,state:r.state,low:r.fx?.low,w:r.fx?.canvas.width,rect:r.fx?.rect})),water:[...wms].map(([k,r])=>({k,state:r.state})),jobs:jobs.length}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)gc(true)})
root.MzScene9={config,frame,gc,destroy,water,footWet,surface,hasSurface,deck,stats,allowed}
})(globalThis)
