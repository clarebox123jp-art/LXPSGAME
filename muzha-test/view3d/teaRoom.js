import * as THREE from './three.module.js'

// 原畫為正視投影。將每個取樣點沿視線移到相應的高度，維持手繪透視。
const W=1536,H=1024, clamp=n=>Math.min(1,Math.max(0,n))
function band(x,l,r,b){return clamp(Math.min(x-l,r-x)/b)}
const fixtures=[[1294,1516,552,408],[56,254,571,349],[1016,1092,855,733],[492,563,766,622],[976,1045,766,622]]
// 桌椅與地板共用原畫投影。桌面單獨裁切到座位前方，不抬高周圍木板。
// 原畫像素座標，包含桌緣、桌裙與桌腳，椅背仍留在坐姿後面。
function tableFace(z,outline){
 return {z,p:outline.map(([x,y])=>[100*x/W,100*y/H])}
}
function roundFace(x,y,rx,z){
 const outline=[];
 for(let i=0;i<=20;i++){
  const a=Math.PI+i*Math.PI/20;
  outline.push([x+rx*Math.cos(a),y+23*Math.sin(a)])
 }
 for(let i=0;i<=20;i++){
  const a=i*Math.PI/20;
  outline.push([x+rx*Math.cos(a),y+9+23*Math.sin(a)])
 }
 return tableFace(z,outline)
}
const tableFronts=[
 roundFace(397,456,53,49.7),roundFace(914,444,51,48.2),
 tableFace(58.7,[[604,517],[690,517],[695,576],[688,576],[688,620],[679,620],[679,576],[665,576],[665,596],[629,596],[629,576],[615,576],[615,620],[606,620],[606,576],[599,576]]),
 tableFace(61.8,[[1080,535],[1166,515],[1213,545],[1213,556],[1170,569],[1170,599],[1137,604],[1137,579],[1080,544]])
]
function elevation(x,y){
 const stair=band(x,603,968,50)
 const d=Math.max(0,Math.min(5,(y-736)/24))
 const steps=1-(Math.floor(d)+clamp((d%1)*2))/5
 let h=72*(steps*stair+(1-stair)*clamp((826-y)/108))
 // 後牆、兩側木牆、櫃台和爐灶
 const back=344+36*band(x,187,610,60)+30*band(x,1090,1460,40)
 const side=clamp((240-Math.min(x,W-x))/185)
 h+=Math.min(260,Math.max(0,back+198*side-y)*1.15)
 for(const [l,r,b,t] of fixtures){
  if(x>l&&x<r&&y<b)h+=band(x,l,r,24)*clamp((y-t+68)/50)*Math.min(100,(b-y)*.96)
 }
 h+=band(x,98,347,42)*band(y,718,875,39)*47
 h-=band(x,190,613,65)*band(y,858,1015,34)*17
 return h
}
export function createTea(img,host,lost){
 const renderer=new THREE.WebGLRenderer({alpha:false,antialias:false})
 const canvas=renderer.domElement
 canvas.addEventListener('webglcontextlost',lost)
 renderer.setSize(W,H,false)
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 canvas.id='teaMesh'
 const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-768,768,512,-512,1,6000)
 const geo=new THREE.PlaneGeometry(W,H,256,192),pos=geo.attributes.position
 const c=Math.SQRT1_2
 function world(x,y){
  const h=elevation(x,y)-72
  return new THREE.Vector3(x-768,h,(y-512+c*h)/c)
 }
 for(let i=0;i<pos.count;i++){
  const v=world(pos.getX(i)+768,512-pos.getY(i))
  pos.setXYZ(i,v.x,v.y,v.z)
 }
 const tex=new THREE.Texture(img)
 tex.colorSpace=THREE.SRGBColorSpace;tex.needsUpdate=true
 const mat=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide})
 scene.add(new THREE.Mesh(geo,mat))
 host.insertBefore(canvas,host.querySelector('#teaL'))
 function project(x,y){
  const v=world(x*W/100,y*H/100).project(cam)
  return [(v.x+1)*50,(1-v.y)*50]
 }
 function invert(x,y){
  let a=x,b=y
  for(let i=0;i<6;i++){const p=project(a,b);a+=x-p[0];b+=y-p[1]}
  return [a,b]
 }
 // 只在改視角時擷取遮擋面，沿用原本逐段扶手與桌椅的前後排序。
 function paint(turn,objects){
  const yaw=turn*.085, pitch=Math.PI/4
  cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(3000)
  cam.lookAt(0,0,0);cam.zoom=1.095;cam.updateProjectionMatrix()
  renderer.render(scene,cam)
  host.querySelectorAll('.teaSlice').forEach(n=>n.remove())
  const layer=host.querySelector('#teaL')
  for(const o of objects.concat(tableFronts)){
   const points=o.p.map(p=>project(...p)),xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
   const x0=Math.floor(Math.min(...xs)*W/100),x1=Math.ceil(Math.max(...xs)*W/100)
   const lo=Math.min(...ys),hi=Math.max(...ys)
   for(let a=lo;a<hi;a+=o.sl||100){
    const b=Math.min(hi,a+(o.sl||100)),top=Math.floor(a*H/100),bottom=Math.ceil(b*H/100)
    const tile=document.createElement('canvas')
    tile.className='teaSlice';tile.width=x1-x0;tile.height=bottom-top
    const g=tile.getContext('2d')
    for(const [x,y] of points)g.lineTo(x*W/100-x0,y*H/100-top)
    g.clip();g.drawImage(canvas,-x0,-top)
    const z=o.z||Math.min(o.zm||99,invert((x0+x1)*50/W,b)[1]+(o.dz||0))
    tile.style.cssText='position:absolute;pointer-events:none;left:'+x0*100/W+'%;top:'+top*100/H+'%;width:'+tile.width*100/W+'%;height:'+tile.height*100/H+'%;z-index:'+Math.round(z*10)
    layer.appendChild(tile)
   }
  }
 }
 // ★ T1218m 老師 12-18「茶館要改用動態背景圖，晝夜都是」：立體模式也貼動態影片。
 //   每 1/18 秒把「底圖＋影片」畫到一張 1536×1024 的畫布，當作地板/牆面的貼圖重畫一次；box＝影片只蓋底圖中間那段時的 [上緣%,高度%]。
 const comp=document.createElement('canvas');comp.width=W;comp.height=H
 const cg=comp.getContext('2d');let vsrc=null,vbox=null,raf=0,lastT=0
 function loop(t){
  raf=requestAnimationFrame(loop)
  if(!vsrc||t-lastT<55||vsrc.readyState<2||vsrc.paused)return
  lastT=t
  try{
   cg.drawImage(img,0,0,W,H)
   if(vbox)cg.drawImage(vsrc,0,vbox[0]*H/100,W,vbox[1]*H/100);else cg.drawImage(vsrc,0,0,W,H)
   tex.image=comp;tex.needsUpdate=true;renderer.render(scene,cam)
  }catch(_){}
 }
 function setVideo(v,box){
  vsrc=v||null;vbox=box||null
  if(vsrc){if(!raf)raf=requestAnimationFrame(loop);return}
  cancelAnimationFrame(raf);raf=0
  tex.image=img;tex.needsUpdate=true;try{renderer.render(scene,cam)}catch(_){}
 }
 return {paint,project,invert,setVideo,dispose(){
  cancelAnimationFrame(raf);raf=0;vsrc=null
  canvas.removeEventListener('webglcontextlost',lost);canvas.remove()
  host.querySelectorAll('.teaSlice').forEach(n=>n.remove())
  geo.dispose();mat.dispose();tex.dispose();renderer.dispose();renderer.forceContextLoss()
 }}
}