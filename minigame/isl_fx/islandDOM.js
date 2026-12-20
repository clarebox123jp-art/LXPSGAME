(function(root){
'use strict'
const states=new Map(), selectors='.isl-coop-peer,.isl-live-peer,.isl-petwait,.isl-npc,.isl-mon,.isl-helper,#isl-seven-follow,[data-grass-actor]'
function clear(slot){
 const v=states.get(slot);if(!v)return
 for(let el of v.paused||[])el.classList.add("sway");v.e.clear();for(let c of v.pool)c.remove();states.delete(slot)
}
function paint(o){
 const {camp,map,img,key,state:S,order,actors,mask,w,h,t}=o,slot=camp?'camp':'zone'
 if(!img?.complete||!img.naturalWidth||!map||!key||S.screen!==slot||camp&&S.cabin||!root.GrassStep||root._islGrassStepOff){clear(slot);return false}
 const box=img.getBoundingClientRect()
 if(!box.width||!box.height){clear(slot);return false}
 let v=states.get(slot)
 if(!v||v.img!==img||v.src!==img.src||v.map!==map||v.mask!==mask||v.key!==key){
 clear(slot)
 v={w,h,map,img,src:img.src,mask,key,pool:[],used:0}
 v.nodes=[];v.plants=[];v.e=IslandStep.create({plants:v.plants,nodes:v.nodes,img,key,w,h,mask,scale:camp?Math.min(3,Math.max(1.35,(S.campCharK||1.4)*1.48)):2.35,
 deny(x,y){return (!camp&&(S.fgEls||[]).some(p=>x>p.x&&x<p.x+p.w&&y>p.y&&y<p.by+6))||v.block?.(x,y)||root.islGrassBlocked?.(key,x,y)}})
 states.set(slot,v)
 }
 v.block=o.block
 const patches=[],plants=[],paused=new Set()
 if(!camp)for(let el of map.querySelectorAll('.isl-node:not(.taken) img')){
 const kind=el.src.match(/island_node_(dunegrass|seedgrass|reed|bush|bigleaf|fibergrass|bromeliad|grain)\./)?.[1]
 if(!kind||!el.naturalWidth)continue
 const node=el.parentElement;if(node.classList.contains("sway")||v.paused?.has(node)){node.classList.remove("sway");paused.add(node)}
 if(/^(bush|bigleaf|fibergrass|bromeliad)$/.test(kind)){plants.push([parseFloat(node.style.left)*480/w,(parseFloat(node.style.top)-5)*360/h,42*480/w,15*360/h,45*360/h,kind!=='bush']);continue}
 patches.push([parseFloat(node.style.left)*480/w,(parseFloat(node.style.top)-4)*360/h,34*480/w,9*360/h,kind==='seedgrass'?1:2])
 }
 for(let el of v.paused||[])if(!paused.has(el))el.classList.add("sway");v.paused=paused
 v.plants.splice(0,v.plants.length,...plants)
 let sig=JSON.stringify(patches)
 if(sig!==v.sig){v.nodes.splice(0,v.nodes.length,...patches);v.sig=sig;v.e.clear()}
 const list=[],seen=new Set(),peers=new Set()
 function add(el,data){
 if(!el||seen.has(el)||!el.isConnected||el.hidden||!el.getClientRects().length)return
 const cl=el.classList,style=getComputedStyle(el)
 if(style.visibility==='hidden'||+style.opacity===0)return
 const a={el,id:el,...data,...el._grassPose};if(el.dataset.pose==='sit'||el.dataset.pose==='lie')a.hidden=true
 a.jump=!!(a.jump||cl.contains('jump')||cl.contains('hop')||el.dataset.pose==='jump')
 a.fly=!!(a.fly||cl.contains('fly')||cl.contains('perch')||el.dataset.air==='1')
 a.water=!!(a.water||cl.contains('wet19c')||el.dataset.wet==='1')
 a.bridge=!!(a.bridge||el.dataset.bridge==='1');a.stone=!!(a.stone||el.dataset.stone==='1')
 a.surface=el.dataset.surface||a.surface
 if(!Number.isFinite(a.x)||!Number.isFinite(a.y)){
 const b=el.getBoundingClientRect()
 let off=camp?.04:cl.contains('isl-npc')?Math.min(.125,12/b.height):cl.contains('isl-live-peer')||cl.contains('isl-coop-peer')?8/b.height:.06
 a.x=(b.left+b.width/2-box.left)*w/box.width
 a.y=(b.bottom-off*b.height-box.top)*h/box.height
 }
 if((el.classList.contains('isl-live-peer')||el.classList.contains('isl-coop-peer'))&&S.coopPeers?.[el.dataset.u]?.air)a.air=true;if(!camp&&mask){let k=mask[Math.floor((a.y-12)/64)]?.[Math.floor(a.x/64)];if(k==='~'||k==='#')a.water=true}
 const bounds=el.getBoundingClientRect()
 a.height??=bounds.height*h/box.height*.78
 a.halfWidth??=bounds.width*w/box.width*.5
 a.waist??=a.height*(data.pet||cl.contains('isl-mon')||cl.contains('isl-petwait')?.20:cl.contains('isl-npc')?.27:.34)
 seen.add(el);list.push(a)
 }
 if(camp){
 const ch=map.querySelector('#isl-camp-char')
 add(ch,{...o.hero,hidden:!!S.campAct,jump:!!S.campWalk?.hop})
 for(let p of S.campPets||[])add(p.el,{pet:true,jump:p.hop,fly:p.fly||p.el?.classList.contains('mv-fly'),perch:p.perch,h:p.h})
 }else{
 add(map.querySelector('#isl-char'),{x:S.cx,y:S.cy,jump:!!S.jumpHop,water:S.wet,fly:S.fly})
 for(let p of S.fpets||[])add(p.el,{pet:true,x:p.x,y:p.y,h:p.h,fly:p.fly||p.h>3,perch:p.perch,jump:p.hop||p.jump})
 }
 for(let el of map.querySelectorAll(selectors)){
 if(el.dataset.u){if(peers.has(el.dataset.u))continue;peers.add(el.dataset.u)}
 add(el,{fly:el.classList.contains('mv-fly')||el.dataset.fly==='1'})
 }
 for(let p of o.extra||[])add(p.el,p)
 const {items,ids,scale,leaves}=v.e.update(t,list,{low:o.low,still:o.still})
 const buckets=new Map()
 for(let p of items.concat(leaves)){
 let y=p.y*scale,x=p.x*scale,owner=null,dist=Infinity
 for(let a of list){let q=Math.abs(a.y-y)*2+Math.abs(a.x-x)
 if(q<dist&&q<37*scale&&IslandStep.landed(a)){dist=q;owner=a}}
 let id=owner||Math.floor(y/40)*1000+Math.floor(x/120)
 if(!buckets.has(id))buckets.set(id,{owner,arr:[],x,y,X:x,Y:y})
 let b=buckets.get(id);b.arr.push(p);b.x=Math.min(b.x,x-(p.rx||0)*scale*1.4);b.X=Math.max(b.X,x+(p.rx||0)*scale*1.4);b.y=Math.min(b.y,y);b.Y=Math.max(b.Y,y)
 }
 let n=0
 for(let b of buckets.values()){
 let c=v.pool[n]
 if(!c){c=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.className='isl-grass-step';c.style.cssText='position:absolute;pointer-events:none';v.pool.push(c)}
 if(c.parentNode!==map)map.appendChild(c)
 const x=Math.floor(b.x-13*scale),y=Math.floor(b.y-24*scale),cw=Math.ceil(b.X-x+13*scale),ch=Math.ceil(b.Y-y+3*scale)
 const dx=img.naturalWidth/w,dy=img.naturalHeight/h
 const X=Math.floor(x*dx),Y=Math.floor(y*dy),W=Math.ceil((x+cw)*dx)-X,H=Math.ceil((y+ch)*dy)-Y
 if(c.width<W||c.height<H||!c.dataset.init){c.width=Math.ceil(W/32)*32;c.height=Math.ceil(H/16)*16;c.dataset.init=1}
 Object.assign(c.style,{display:'block',imageRendering:getComputedStyle(img).imageRendering,left:100*X/img.naturalWidth+'%',top:100*Y/img.naturalHeight+'%',width:100*c.width/img.naturalWidth+'%',height:100*c.height/img.naturalHeight+'%'})
 const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=true;g.setTransform(dx,0,0,dy,-X,-Y);v.e.draw(g,b.arr)
 const base=b.owner?.y??b.Y
 if(!camp)order.push({el:c,base:base+.25})
 else c.style.zIndex=String(b.owner?(parseInt(getComputedStyle(b.owner.el).zIndex)||Math.round(base*1000/h)):Math.round(base*1000/h))
 n++
 }
 for(let i=n;i<v.used;i++)v.pool[i].style.display='none'
 v.used=n
 if(!camp)for(let a of list)if(!actors.some(b=>a.el===b.el)&&a.el.parentNode===map){
 const z={el:a.el,x:a.x,y:a.y,size:a.el.offsetWidth||64,lift:a.jump||a.fly?Infinity:0}
 actors.push(z);order.push({el:z.el,base:z.y})}
 v.stats={actors:list.length,feet:ids.length,roots:items.length,canvases:n}
 return true
}
root.IslandGrassDOM={paint,clear,covered(u,v){let a=states.get("zone");return a?.e.overlap(u*a.w,v*a.h)},stats:k=>states.get(k)?.stats}
})(window)

