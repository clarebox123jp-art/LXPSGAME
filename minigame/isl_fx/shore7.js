/* Island shore · local 760 x 570 art coordinates, not collision geometry */
window.IslandShore=(()=>{
const normal=[[0,344],[28,349],[71,334],[116,350],[155,338],[186,346],[215,340],[269,348],[305,336],[351,349],[380,339],[420,355],[448,347],[478,355],[515,342],[547,350],[581,336],[626,350],[658,345],[686,350],[711,340],[740,352],[760,363]]
const flood=[[0,213],[57,210],[103,187],[151,199],[184,189],[216,211],[259,192],[306,184],[338,166],[401,187],[432,211],[478,189],[507,212],[548,223],[580,235],[618,206],[670,196],[707,216],[760,245]]
const rocks=[[27,365,20,14],[137,381,27,18],[175,396,10,7],[562,395,8,6],[604,382,23,22],[633,392,23,16],[677,390,11,6],[729,386,18,12],[61,491,21,16],[122,506,22,17],[649,511,26,16]]
const masks=[
[[0,452],[35,464],[48,493],[97,505],[124,529],[150,535],[182,570],[0,570]],
[[591,570],[612,540],[647,523],[676,507],[683,478],[703,463],[733,463],[760,446],[760,570]],
[[0,0],[58,0],[55,282],[58,314],[43,334],[0,342]],
[[690,0],[760,0],[760,361],[738,353],[718,327],[701,314],[699,267],[710,236],[691,214]]
]
const palms=[[[190,114],[268,137],[279,175],[268,204],[263,220],[217,211],[190,194]],[[520,117],[623,134],[627,181],[597,211],[575,234],[546,223],[526,184]]]
const {sin,cos,floor,min,max,abs}=Math,clamp=v=>min(1,max(0,v))
function prep(img,variant,low){
 const wet=variant==='flood',night=variant==='night',base=wet?126:294,W=low?760:wet?950:1140,k=W/760,H=Math.round((570-base)*k),points=wet?flood:normal
 const off=document.createElement('canvas');off.width=W;off.height=H
 const g=off.getContext('2d',{willReadFrequently:true})
 g.drawImage(img,0,-base*k,W,570*k)
 const src=g.getImageData(0,0,W,H).data
 g.clearRect(0,0,W,H);g.setTransform(k,0,0,k,0,-base*k)
 g.fillStyle='black';g.strokeStyle='black';g.lineWidth=3;g.lineJoin='round'
 for(const poly of [...masks,...(wet?palms:[])]){g.beginPath();for(let p of poly)g.lineTo(...p);g.closePath();g.fill();g.stroke()}
 for(let [a,b,w,h] of [...rocks,...(wet?[[84,268,14,12],[87,305,11,9],[646,272,24,19],[675,278,14,11],[627,206,16,10]]:[[636,319,12,12]])]){
 g.beginPath();g.ellipse(a,b,w,h,0,0,7);g.fill();g.stroke()}
 const mask=g.getImageData(0,0,W,H).data
 const shore=new Float32Array(W),depth=new Float32Array(W*H),alpha=new Uint8Array(W*H)
 let seg=1
 for(let i=0;i<W;i++){
 const X=i/k;while(points[seg][0]<X)seg++
 let [a,b]=points[seg-1],[c,d]=points[seg],h=b+(d-b)*(X-a)/(c-a)
 shore[i]=h
 }
 // feather impermeable objects; leave protected pixels transparent
 for(let y=0;y<H;y++)for(let i=0;i<W;i++){
 let n=y*W+i,D=depth[n]=base+y/k-shore[i]
 if(D< -32||mask[n*4+3])continue
 let w=1
 for(let r=2;r<=10;r+=2){
 let a=Math.round(r*k)
 if(mask[4*(n+a)+3]||mask[4*(n-a)+3]||mask[4*(n+a*W)+3]||mask[4*(n-a*W)+3]){w=(r-2)/10;break}}
 alpha[n]=255*w*clamp((D+32)/12)
 }
 return {cols:new Float32Array(3*W),src,alpha,depth,W,H,k,base,night,wet}
}
let seed=91
const noise=Float32Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
function sample(x,y){
 const a=floor(x),b=floor(y),u=x-a,v=y-b,p=(b&255)<<8,q=((b+1)&255)<<8,l=a&255,r=(a+1)&255
 return (noise[p+l]*(1-u)+noise[p+r]*u)*(1-v)+(noise[q+l]*(1-u)+noise[q+r]*u)*v
}
const wave=Float32Array.from({length:4096},(_,i)=>sin(i*Math.PI/2048))
function s(a){return wave[(a*651.899)&4095]}
function render(data,out,t,strength,low){
 const {cols,W,H,k,src,alpha,depth,night,wet}=data,dst=out.data
 for(let i=0;i<W;i++){
 let X=i/k,phi=X*.013+sin(X*.032)*.44
 let run=strength*(10*sin(t*1.54+phi)+4.7*sin(t*2.39-X*.029)+2.5*sin(t*.97+X*.077)-2.8)
 let a=sin(X*.068+t*1.4),b=cos(X*.049-t*1.81)
 cols[i]=run;cols[i+W]=a;cols[i+2*W]=b}
 for(let y=0;y<H;y++)for(let i=0;i<W;i++){
 let n=y*W+i,o=n*4,A=alpha[n];if(!A)continue
 let X=i/k,run=cols[i],a=cols[i+W],b=cols[i+2*W]
 let Y=y/k,D=depth[n],w=A/255
 let rip=s(X*.115+Y*.35-t*2.9+1.3*a)+.58*s(X*.27-Y*.49+t*2.2+b)
 let swell=s(Y*.157+X*.022+t*2.12+1.65*a)+.64*s(Y*.077-X*.048+t*1.37+b)
 let f=clamp((52-D)/39),power=w*strength
 let dx=power*(rip*1.15+swell*.9)*(1-f*.86)
 let edge=run*w+power*(1.35*rip+.9*swell)
 let dy=-edge*f*clamp((D+32)/17)+power*(1-f)*(1.65*swell+.84*rip)
 let xx=min(W-1.01,max(0,i+k*dx)),yy=min(H-1.01,max(0,y+k*dy))
 let x0=xx|0,y0=yy|0,u=xx-x0,v=yy-y0,j=4*(x0+y0*W),z=j+4*W
 let front=D-edge,foam=0,reflection=0,shade=1
 if(front> -6){
 let pattern=sample(X*.29+t*.46,Y*.54+t*2.35+rip*.27)
 let crest=s(Y*.162+X*.019+2.15*t+1.5*a+.47*rip)
 let sun=max(0,rip*.52+swell*.19+.6*pattern-.53)
 reflection=power*(sun*sun*(night?44:64)+max(0,pattern+.33*crest-.95)*62)
 shade+=power*(.038*rip+.046*swell)
 if(front<42){
 let grit=noise[((y*299+i*7)&65535)]
 let fray=sample(X*.13-t*.6,Y*.27+t*1.72)
 let curl=front+(fray-.5)*6+(pattern-.5)*3
 let lip=clamp(1-abs(curl)/4.8),lace=clamp(1-abs(curl-8)/12)
 foam=clamp((lip*.86+lace*.34+pattern*.60+grit*.29-.65)*1.5)*clamp((front+6)/5)*clamp((38-front)/19)
 shade-=.10*clamp(1-abs(front-7)/7)*power
 }
 let breaker=clamp(1-abs(front-22-6*s(X*.04+t*2)-5*s(t*2.3-X*.06))/5);foam+=breaker*clamp((pattern-.36)*2)*.56;foam=max(foam,clamp((crest*.56+pattern*.65-.98)*3.6)*.66*clamp(front/25))*power
 }else if(D> -21){shade-=.11*clamp((D+21)/10)*power}
 let fixed=clamp((-front-3)/5)*clamp((-D-2)/5)
 for(let c=0;c<3;c++){
 let col=(src[j+c]*(1-u)+src[j+4+c]*u)*(1-v)+(src[z+c]*(1-u)+src[z+4+c]*u)*v
 let white=night?163+46*c:c===0?246:255
 let val=col*shade+reflection
 dst[o+c]=fixed*src[o+c]+(1-fixed)*(val+(white-val)*foam)
 }
 dst[o+3]=A*(1-clamp((-front-6)/6)*clamp((-D-4)/5))
 }
}
function mount(img,{variant='day',low=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,strength=1,speed=1}={}){
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d')
 cv.style.cssText='position:absolute;pointer-events:none;left:0;bottom:0;width:100%;display:block'
 cv.setAttribute('aria-hidden','true')
 let data,out,last=0,t=0,id,paused=false,original=false,dead=false
 function build(){data=prep(img,variant,low);cv.width=data.W;cv.height=data.H;cv.style.height=(570-data.base)/5.7+'%';out=ctx.createImageData(cv.width,cv.height)}
 function paint(){
 cv.style.visibility=original||strength===0?'hidden':'visible'
 if(original||strength===0)return
 render(data,out,t,reduced?strength*.25:strength,low);ctx.putImageData(out,0,0)}
 function tick(now){id=0;if(dead||paused||original||document.hidden||!strength)return
 if(now-last>=1000/(low?18:30)){t+=min(.1,(now-last)*.001)*speed;last=now;paint()}
 wake()}
 function wake(){if(!dead&&!id&&!paused&&!original&&!reduced&&strength&&!document.hidden)id=requestAnimationFrame(tick)}
 build();img.after(cv);paint();wake();document.addEventListener('visibilitychange',wake)
 return {canvas:cv,get time(){return t},set(p){
 if(p.low!=null&&low!==p.low){low=p.low;build()}
 reduced=p.reduced??reduced;original=p.original??original;paused=p.paused??paused
 strength=min(1.25,max(0,p.strength??strength));speed=p.speed??speed;t=p.time??t
 cancelAnimationFrame(id);id=0;paint();last=performance.now();wake()
 },destroy(){dead=true;cancelAnimationFrame(id);document.removeEventListener('visibilitychange',wake);cv.remove()}}
}
return {mount}
})()
