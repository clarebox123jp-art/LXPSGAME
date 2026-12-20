/* Codex 1220 06_env 地面掉落物光束(light.js beam／dropColor／rainbow＋fx.js halo/shaft/volume/tail/orbit)原樣抽出。
   改動只有：beam 不再讀預覽頁的 L.gi／QI(由遊戲端決定要不要畫)，靠近主角減光改用傳入的 hx,hy。 */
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
window.Env1220={beam,nightMask,dropColor}
})();
