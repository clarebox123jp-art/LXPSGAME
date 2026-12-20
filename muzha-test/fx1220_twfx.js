(()=>{
const tau=2*Math.PI,{sin,cos}=Math;
function draw(g,o,q,e,ok){
const j=o.twj,all=o.sh==='all',line=o.sh==='r',fan=o.sh==='f',ring=o.safe?.[0],a=o.a||0;
if(window.OP_FXOFF||window._mzFxOff||window.mzLite)q=2;
const n=[84,42,12][q],u=Math.min(1,o.t/o.dur),t=e?o.dur+e:o.t,fade=e?Math.min(1,(.90-e)*2.45):Math.min(1,u*6),bang=e?Math.exp(-5*e):0;
if(fade<=0)return;
const color=ok&&e?'#41ffbf':'#'+Motif.P[j][0],white='#fffde6',seed=i=>{let v=sin(i*34.83+j*91.13)*8917;return v-Math.floor(v)};
let path=Motif.clipPath({...o,safe:[]});
g.save();try{
g.clip(path);
for(let z of o.safe||[]){let h=new Path2D;h.rect(o.x,o.y,o.w,o.h);h.moveTo(z.x+z.r,z.y);h.arc(z.x,z.y,z.r,0,tau);g.clip(h,'evenodd')}
function alpha(v){g.globalAlpha=Math.min(1,Math.max(0,v*fade))}
function stroke(p,c,w,v){alpha(v);g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
function halo(x,y,r,c,v){if(r<=0)return;alpha(v);let h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(.35,c+'82');h.addColorStop(1,c+'00');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)}
if(!e){
 g.fillStyle='#ff3643';g.globalAlpha=all?.105:.16;g.fill(path);
 for(let w of [23,11,4])stroke(path,'#ff4b45',w,.08+u*u*(w===4?.82:.24));
 for(let z of o.safe||[]){let p=new Path2D;p.arc(z.x,z.y,z.r,0,tau);stroke(p,'#63ffd6',9,.35);stroke(p,'#eaffff',3,.98)}
}
g.globalAlpha=1;
if(!(ok&&e)){
 if(j<10)TW1220.draw(g,o,q,e,ok);
 else {alpha(e?.58:.85);Motif.draw(g,o,q,e,ok)}
}
let X=all?o.bx:o.x,Y=all?o.by:o.y,R=all?Math.min(o.w,o.h)*.48:line?o.w*.49:fan?o.r*.42:o.r;
g.translate(X,Y);if(line||fan){g.rotate(a);g.translate(line?o.len*.6:o.r*.6,0)}
let r0=ring?ring.r+22:0;
let mode='s m c k m v k l w v s m d v c c f b k d f m l v c k f d k b l d k v l c h v l v f h w w k p l c m m w w'.split(' ')[j];
if(ok&&e)mode='c';

halo(0,0,R*1.35,'#160e28',.28);
g.globalCompositeOperation='lighter';
halo(0,0,R*1.22,color,.13+bang*.24);
halo(0,0,R*.55,white,bang*.31);
for(let k=0;k<(mode==='h'?2:1);k++){
 let cx=mode==='h'?(k?1:-1)*R*.54:0;
 for(let l=0;l<(j>=10?1:3);l++){
 let p=new Path2D,r=r0+(R-r0)*(.12+.85*((t*.53+l/3)%1));
 if(e)r=r0+(R-r0)*Math.min(.99,.15+e*(2.9-l*.8));
 p.ellipse(cx,0,r*(line?3:1),r*(line||ring?1:.81),0,0,tau);
 stroke(p,color,9,.09+bang*.17);stroke(p,white,1.3,e?.35:.14*u)
 }}
if((j===36||j===42||j>=50)&&!(ok&&e)){
 for(let i=0;i<(q===2?1:3);i++){
 let p=new Path2D,f=(t*.67+i/3)%1;
 if(j===36){
 for(let side of [-1,1]){
 let x=side*143,s=45+f*45;
 p.moveTo(x,s);p.bezierCurveTo(x-s*2,-s*.6,x-s*.5,-s*1.32,x,-s*.58);p.bezierCurveTo(x+s*.5,-s*1.32,x+s*2,-s*.6,x,s)
 }
 }else{
 for(let k=0;k<=60;k++){
 let y=(k/60-.5)*(line?o.w:fan?o.r*1.35:o.h),x=(line?-260:fan?-160:-250)+f*(line?460:fan?286:620)+sin(y*.035+t*5)*12+sin(y*.16+t*9)*4;
 p.lineTo(x,y);if(k%4===0)halo(x,y,9,color,.47*sin(f*Math.PI))
 }}
 stroke(p,color,12,.23*sin(f*Math.PI));stroke(p,white,2.3,.78*sin(f*Math.PI))
 }
}
if(j>=10&&j!==36&&!(ok&&e)){
 let count=q===2?3:q===1?6:10;
 for(let i=0;i<count;i++){
 let h=i/count,f=(t*.64+h)%1,p=new Path2D,phase=h*tau,dx=all?201:0,ry=R*(.16+h*.64);
 if(mode==='v'||mode==='m'||mode==='w'){
 let a=t*(mode==='v'?-2:1)+phase;p.ellipse(dx,0,ry,ry*.65,a*.3,a,a+1.9)
 }else if(mode==='b'||mode==='k'||mode==='c'){
 let x=dx,y=0;p.moveTo(x,y);for(let l=1;l<=6;l++){x+=R*.18*cos(phase+sin(l+i));y+=R*.18*sin(phase+sin(l+i));p.lineTo(x,y)}
 }else if(mode==='d'||mode==='p'||mode==='f'){
 let x=dx+R*.72*cos(phase),y=R*.45*sin(phase);p.ellipse(x,y,2+R*.32*f,2+R*.12*f,0,0,tau);halo(x,y,4+R*.18*(1-f),color,(1-f)*.6)
 }else{
 let y=(h-.5)*R*1.6;alpha(.4*sin(Math.PI*f));Relief.tail(g,Array.from({length:17},(_,k)=>[dx-R+2*R*k/16,y+sin(t*5+h)*R*.16*sin(k/16*6.28)]),6,color);continue
 }
 let gain=(.12+.5*bang+.18*u)*sin(Math.PI*f);stroke(p,color,7,gain*.63);stroke(p,white,1.4,gain)
 }
}
for(let i=0;i<n;i++){
 let b=seed(i+1),c=seed(i+200),d=seed(i+400),f=(c+t*(.45+d*.94))%1,ang=b*tau+t*(mode==='v'?-2.4:.42),v=sin(f*Math.PI),rad=r0+(R-r0)*(.12+.85*(mode==='v'?1-f:f)),s=1.2+3*d+bang*3;
 let x=cos(ang)*rad,y=sin(ang)*rad;
 if(line){x=(f-.6)*o.len;y=(b-.5)*o.w*.87;ang=0}
 if(fan){let z=(b-.5)*o.sp*1.76;x=o.r*(.97*f*cos(z)-.6);y=o.r*.97*f*sin(z);ang=z}
 if(all&&i%3===0){x=(b-.5)*o.w;y=(d-.5)*o.h}
 if(mode==='d'||mode==='p'){y=(f-.5)*2*R*(mode==='p'?-1:1);ang=mode==='p'?-1.57:1.67}
 if(i%4===0){g.globalCompositeOperation='source-over';halo(x,y-f*18,s*(mode==='m'?14:7),'#241932',v*.49);g.globalCompositeOperation='lighter';halo(x,y,s*(mode==='m'?11:6),color,v*.46);continue}
 let p=new Path2D;p.moveTo(x,y);
 if(i%2){let L=s*(mode==='d'||mode==='p'?10:mode==='f'?6:2.7);
 alpha(v*.78);Relief.tail(g,[[x-L*cos(ang),y-L*sin(ang)],[x,y]],s*.83,color);continue}
 g.save();g.translate(x,y);g.rotate(ang);p=new Path2D;
 if(mode==='w'||mode==='v'||mode==='s'||mode==='m'){p.arc(0,0,s*2,0,mode==='s'?tau:3.7)}
 else if(mode==='l'){p.moveTo(-s*3,0);p.quadraticCurveTo(0,-s*2,s*3,0);p.quadraticCurveTo(0,s*2,-s*3,0)}
 else if(mode==='k'||mode==='b'){p.moveTo(-5*s,0);p.lineTo(0,s);p.lineTo(-s,-s);p.lineTo(5*s,0)}
 else{p.moveTo(-2*s,0);p.lineTo(0,s);p.lineTo(2*s,0);p.lineTo(0,-s);p.closePath()}
 if('lcf'.includes(mode)){g.save();alpha(v*.85);g.globalCompositeOperation='source-over';g.fillStyle=Relief.face(g,0,0,s*2,color);g.fill(p);g.restore()}stroke(p,color,4,v*.47);stroke(p,white,1.1,v*.65);g.restore()
}
}finally{g.restore()}
}
window.Upgrade={draw}
})();




