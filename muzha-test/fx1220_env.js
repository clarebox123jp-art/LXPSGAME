/* Codex 1220 06_env 地面掉落物光束(light.js beam／dropColor／rainbow＋fx.js halo/shaft/volume/tail/orbit)原樣抽出。
   改動只有：beam 不再讀預覽頁的 L.gi／QI(由遊戲端決定要不要畫)，靠近主角減光改用傳入的 hx,hy；
   另加 06B 草尖分層撥動(bush，取自 plants)與淺灘泡沫碎光(water，取自 waterFx/buildShore，座標換成房間畫面)。 */
(()=>{
const sn=Math.sin,co=Math.cos,rand=i=>Math.abs(sn(123.41*i+22)*19745)%1
const lightCache=new Map()
function halo(g,x,y,w,h,c,a){g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha*=a;let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,c);f.addColorStop(.44,c+'88');f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()}
function volume(c){
if(lightCache.has(c))return lightCache.get(c)
let b=document.createElement('canvas');b.width=128;b.height=384
let q=b.getContext('2d'),v=q.createLinearGradient(0,0,128,0)
for(let [p,a] of [[0,'00'],[.12,'19'],[.37,'70'],[.48,'a8'],[.57,'f2'],[.65,'9e'],[.82,'39'],[1,'00']])v.addColorStop(p,c+a)
q.fillStyle=v;q.fillRect(0,0,128,384);q.globalCompositeOperation='destination-in'
let l=q.createLinearGradient(0,0,0,384)
for(let i=0;i<=32;i++)l.addColorStop(i/32,'rgba(255,255,255,'+Math.pow(sn(i*Math.PI/32),1.2)+')')
q.fillStyle=l;q.fillRect(0,0,128,384);lightCache.set(c,b);return b}
function shaft(g,x,y,w,h,s,c,a){g.save();g.translate(x,y);g.transform(1,0,s,1,0,0);g.globalAlpha*=a;g.drawImage(volume(c),-w,-h,2*w,h);g.restore()}
function tail(g,c,point,w,a,n){
const [x,y]=point(0),[u,v]=point(1),grad=g.createLinearGradient(x,y,u,v)
grad.addColorStop(0,c+'00');grad.addColorStop(.48,c+'50');grad.addColorStop(1,c+'ff')
g.save();g.globalAlpha*=a;g.fillStyle=grad;g.beginPath()
let rev=[]
for(let i=0;i<=n;i++){
 const p=i/n,[X,Y]=point(p),[A,B]=point(p+.001),m=w*p**1.28/(Math.hypot(A-X,B-Y)||1),dx=m*(B-Y),dy=m*(X-A)
 g.lineTo(X+dx,Y+dy);rev.push([X-dx,Y-dy])
}
for(let i=n;i>=0;i--)g.lineTo(...rev[i])
g.closePath();g.fill();g.restore()}
function orbit(g,t,c,s){
for(let j=0;j<2;j++){
const point=p=>[(14+s*2)*co(t+j*Math.PI+1.76*p),-1+4*sn(t+j*Math.PI+1.76*p)]
const [x,y]=point(1);tail(g,c,point,.61,.74*s,18);halo(g,x,y,1.75,1.06,c,.68*s)
}}
const palette={rare:['稀有藍','#5399ff'],epic:['史詩紫','#aa66ff'],legend:['傳說橙','#ff9339'],mythic:['神話七彩','rainbow']}
const spectrum=['#ff5269','#ff9b39','#ffe85b','#58f493','#50dcff','#6084ff','#d873ff']
const prism=document.createElement('canvas');prism.width=64;prism.height=320
function dropColor(r){return Object.hasOwn(palette,r)?palette[r][1]:'#ffffff'}
function hue(v){return spectrum[(Math.floor(v)%7+7)%7]}
function rainbow(g,t,s){
const p=prism.getContext('2d'),grad=p.createLinearGradient(0,320,0,0),phase=t*.39%1
for(let j=-8;j<16;j++){let u=j/7-phase;if(u>0&&u<1)grad.addColorStop(u,hue(j))}
function blend(x){let a=hue(x),b=hue(x+1),w=x%1;return 'rgb('+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-w)+parseInt(b.slice(i,i+2),16)*w)).join(',')+')'}
grad.addColorStop(0,blend(phase*7));grad.addColorStop(1,blend(phase*7))
p.globalCompositeOperation='source-over';p.fillStyle=grad;p.fillRect(0,0,64,320)
p.globalCompositeOperation='destination-in';p.drawImage(volume('#ffffff'),0,0,64,320)
g.save();g.globalCompositeOperation='source-over';g.globalAlpha=s;g.drawImage(prism,-4,-91,8,65);g.restore()}
function nightMask(g,d,w,h){if(!d)return;g.save();g.globalCompositeOperation='source-over';const tint=g.createLinearGradient(0,0,w*.33,h);tint.addColorStop(0,'#0816399c');tint.addColorStop(.53,'#11295779');tint.addColorStop(1,'#0711329a');g.fillStyle=tint;g.fillRect(0,0,w,h);g.restore()}
function beam(g,o,t,low,d,still=false,hx=0,hy=0){
if(still)t=0
const multi=dropColor(o.r)==='rainbow',c=multi?hue(t*2.73):dropColor(o.r),s=.84+.12*sn(t*3+o.x)
g.save();g.translate(o.x,o.y);const edge=Math.max(0,Math.min(1,(Math.hypot(o.x-hx,(o.y-hy)*.65)-17)/18));g.globalAlpha*=edge;g.globalCompositeOperation='lighter'
halo(g,0,-2,23,6,c,.29*s);halo(g,0,-30,9,3,c,.21*s);shaft(g,0,-24,10,65,0,c,.19*s);g.globalCompositeOperation="source-over";if(multi)rainbow(g,t,s*edge);else shaft(g,0,-27,3,63,0,c,.91*s);g.globalCompositeOperation="lighter"
if(!low)orbit(g,t,c,s)
for(let j=0;j<(low?3:10);j++){let p=(rand(j+o.x)+t*(.24+.13*rand(j+1)))%1,x=sn(j+p*6)*(5+5*p),y=-26-p*49,a=sn(Math.PI*p)**2,z=multi?hue(j+t*2.73):c;if(!low)tail(g,z,u=>{const h=Math.max(0,p-.13*(1-u));return [sn(j+h*6)*(5+5*h),-26-h*49]},.47,.56*a,6);halo(g,x,y,2.6,3.5,z,.32*a);halo(g,x,y,multi?1.12:.81,1.55,z,.78*a)}
g.restore()}
function relief(img,cols=1,rows=1){
if(litCache.has(img))return litCache.get(img)
const canvas=document.createElement('canvas'),w=canvas.width=img.width,h=canvas.height=img.height,g=canvas.getContext('2d')
g.drawImage(img,0,0)
const layer=g.getImageData(0,0,w,h),b=layer.data,W=w/cols,H=h/rows,r=Math.max(1,Math.round(Math.min(W,H)*.025))
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const p=4*(y*w+x);if(!b[p+3])continue
 const u=x%W,v=y%H
 const top=(v<r||u>=W-r?0:b[p+3-4*r*(w-1)])/255,btm=(v>=H-r||u<r?0:b[p+3+4*r*(w-1)])/255
 const a=(u/W-v/H),shine=.29*(1-top)+.13*Math.max(0,a),dim=.33*(1-btm)+.21*Math.max(0,-a)
 for(let j=0;j<3;j++)b[p+j]=b[p+j]*(1-shine-dim)+shine*[255,245,207][j]+dim*[14,21,40][j]
}
g.putImageData(layer,0,0);litCache.set(img,canvas);return canvas
}
const litCache=new WeakMap()
function contact(g,x,y,w,a){halo(g,x-w*.27,y,w*.82,w*.21,'#101b24',.43*a);halo(g,x,y,w*.46,w*.105,'#08121a',.82*a)}
function buildShore(m){
const {w,h,mask}=m,c=document.createElement('canvas');c.width=w;c.height=h
let g=c.getContext('2d'),a=g.createImageData(w,h),d=new Uint16Array(w*h),list=[],glints=[]
for(let p=0;p<d.length;p++)if(mask[p]===1)d[p]=Math.min(d[p-1],d[p-w])+1
for(let p=d.length-1;p>=0;p--)if(d[p]){
d[p]=Math.min(d[p],d[p+1]+1,d[p+w]+1)
let x=p%w,y=p/w|0
if(d[p]<20)list.push([p*4,d[p],x*.081+y*.13+sn(y*.23)*.9+sn(x*.12)*.72])
if(d[p]>6&&rand(p)<.006)glints.push([x*700/w,y*592/h,rand(p+4)*7])}
return {c,g,a,list,glints,d}}
/* 06B 草尖分層撥動：照 fx.js plants() 的 bush 分支(16 層，省電 5 層；減動不擺；靠近主角時被撥開)。img 為遊戲已像素化的草叢圖 */
function bush(g,img,x,y,w,h,t,near,vel,l,r){const i=relief(img),layers=l?5:16
 halo(g,x,y-1,w*.54,w*.15,'#0c1b0b',.61)
 for(let j=0;j<layers;j++){let u=j/layers,v=(j+1)/layers
  function sway(z){return r?0:z*z*(1.7*sn(t*1.86+x)+.85*sn(t*3+z*2)+near*(vel*8+sn(t*8)*2.4))}
  let dx=sway(u),dy=sway(v)
  g.save();g.translate(x+dx,y-u*h);g.transform(1,0,(dx-dy)*layers/h,1,0,0)
  g.drawImage(i,0,(1-v)*i.height,i.width,i.height/layers,-w/2,-h/layers,w,h/layers+.21);g.restore()}}
/* 06B 淺灘透色、泡沫和碎光：照 fx.js waterFx()，只把預覽固定的 700×592 換成房間畫面(X,Y,W,H)，岸邊圖層每個場景各存一份 */
const SH=new Map()
function water(g,key,m,t,d,l,X,Y,W,H,upd){let shore=SH.get(key);if(!shore||shore.m!==m){shore=buildShore(m);shore.m=m;SH.set(key,shore);upd=true}
 const {c,g:k,a,list,glints}=shore,b=a.data,w=m.w,h=m.h
 if(upd){let phase=t*1.9
  for(let i=0;i<list.length;i++){
   let [p,z,v]=list[i],u=sn(v+phase),delta=z-(4+2.2*u+1.65*sn(v*2-phase)),wave=Math.max(0,1-Math.abs(delta)*.63),f=wave*wave*(.54+.46*co(v*2+phase))+(z<3?.16:0)
   if(delta>1.4&&delta<4.6){b[p]=12;b[p+1]=49;b[p+2]=69;b[p+3]=8+48*sn((delta-1.4)*Math.PI/3.2)**2;continue}
   b[p]=110+145*f;b[p+1]=186+69*f;b[p+2]=195+60*f;b[p+3]=(1-z/20)*(26+129*f)*(d?.65:1)}
  k.putImageData(a,0,0)}
 g.save();g.imageSmoothingEnabled=false;g.drawImage(c,X,Y,W,H);g.globalCompositeOperation='lighter'
 for(let i=0;i<Math.min(glints.length,l?34:155);i++){
  let [x,y,v]=glints[i],f=Math.max(0,sn(t*(1.6+v*.24)+v*6))**6
  if(f<.03)continue
  x=X+x/700*W;y=Y+y/592*H
  halo(g,x,y,4,1.1,'#c8faff',f);halo(g,x,y,.8,3,'#ffffff',f);halo(g,x,y,3,3,'#62cfff',f*.4)}
 g.restore()}
function prep(key,m){let s=SH.get(key);if(!s||s.m!==m){s=buildShore(m);s.m=m;SH.set(key,s)}return s}
function ready(key,m){const s=SH.get(key);return !!(s&&s.m===m)}
window.Env1220={beam,nightMask,dropColor,bush,water,prep,ready,relief,contact}
})();
