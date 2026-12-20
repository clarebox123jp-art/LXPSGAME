/* Taiwan skills 0..9. Stateless visual pass after the existing warning. */
(function(){
'use strict';
const T=Math.PI*2,{sin,cos,abs,pow}=Math;
const palette=['ff6319 ffc23d','ec3a17 ffaa58','ff8a19 fff9d2','e1760b ffd253','8141bc bdf667','8039d6 65fba5','94602b a5f853','086851 b6ff84','1a4eaa 5deaff','0437a2 51ffea'].map(p=>p.split(' ').map(c=>'#'+c));
function boundary(o){
 let p=new Path2D();
 if(o.sh==='c')p.arc(o.x,o.y,o.r,0,T);
 else if(o.sh==='f'){p.moveTo(o.x,o.y);p.arc(o.x,o.y,o.r,o.a-o.sp,o.a+o.sp);p.closePath()}
 else if(o.sh==='r'){let c=cos(o.a),s=sin(o.a),w=o.w/2,X=o.x+o.len*c,Y=o.y+o.len*s;p.moveTo(o.x+s*w,o.y-c*w);p.lineTo(X+s*w,Y-c*w);p.lineTo(X-s*w,Y+c*w);p.lineTo(o.x-s*w,o.y+c*w);p.closePath()}
 else p.rect(o.x,o.y,o.w,o.h);
 return p
}
function draw(g,o,q=0,e=0,ok=false){
 let j=o.twj;if(!Number.isInteger(j)||j<0||j>9||!['c','r','f','all'].includes(o.sh))return false;
 if(o.hide||e>=.9)return true;
 q=Math.max(0,Math.min(2,q|0));
 let [dark,hot]=ok&&e>0?['#05a898','#81ffde']:palette[j];
 let dur=o.dur||1,t=e?dur+e:Math.min(dur,o.t||0),u=Math.min(1,t/dur),p=e/.9,fade=e?1-p*p*(3-2*p):.42+.47*u,flash=e?Math.exp(-e*9):0;
 let all=o.sh==='all',circle=o.sh==='c',line=o.sh==='r',fan=o.sh==='f',R=all?Math.min(o.w,o.h)*.49:line?o.len:o.r;
 if(!(R>0))return false;
 let ox=all?(o.bx??o.x+o.w/2):o.x,oy=all?(o.by??o.y+o.h/2):o.y;
 let base=g.globalAlpha,n=[44,25,12][q],detail=[22,15,10][q],bright='#fffce4';
 g.save();
 try{
 g.clip(boundary(o));
 // A separate subtraction per safe zone keeps overlapping safe areas clear.
 for(let s of o.safe||[]){let h=new Path2D();h.rect(o.x-10,o.y-10,o.w+20,o.h+20);h.moveTo(s.x+s.r+3,s.y);h.arc(s.x,s.y,s.r+3,0,T);g.clip(h,'evenodd')}
 g.translate(ox,oy);if(line||fan)g.rotate(o.a);g.lineCap='round';g.lineJoin='round';
 function ink(a,c,mode='lighter'){g.globalAlpha=base*fade*Math.min(1,Math.max(0,a));g.globalCompositeOperation=mode;g.fillStyle=c;g.strokeStyle=c}
 function glow(x,y,r,c,a){if(r<=0)return;let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(.38,c+'88');v.addColorStop(1,c+'00');ink(a,v);g.fillRect(x-r,y-r,2*r,2*r)}
 function dot(x,y,r,c,a){ink(a,c);g.beginPath();g.arc(x,y,r,0,T);g.fill()}
 function stroke(path,c,w,a,mode){ink(a,c,mode);g.lineWidth=w;g.stroke(path)}
 function ribbon(pt,w,c=hot,A=1){
 let pts=Array.from({length:detail+1},(_,i)=>pt(i/detail)),end=pts.at(-1);
 ink(.72*A,c);Relief.tail(g,pts,w*.94,c);glow(...end,w*1.38,c,.22*A)
 }
 function arc(r,a,b,w,c,k=1){ribbon(f=>[r*cos(a+(b-a)*f),r*sin(a+(b-a)*f)],w,c,k)}
 function gem(x,y,r,a,m=6){
 Relief.shadow(g,x+2,y+r,r*1.25);g.save();g.translate(x,y);g.rotate(a);let h=new Path2D();for(let i=0;i<m;i++)h.lineTo(r*cos(T*i/m),r*sin(T*i/m));h.closePath();
 let v=g.createLinearGradient(-r,-r,r,r);v.addColorStop(0,bright);v.addColorStop(.28,hot+'c0');v.addColorStop(.75,dark+'9a');v.addColorStop(1,hot);
 g.save();g.translate(1,r*.23);ink(.9,dark,"source-over");g.fill(h);g.restore();ink(.84,v,'source-over');g.fill(h);stroke(h,hot,1.4,.72);let z=new Path2D();z.moveTo(-r*.7,0);z.lineTo(0,-r*.65);z.lineTo(r*.5,-r*.37);stroke(z,bright,1,.78);g.restore()
 }
 const shock=1-Math.exp(-5*p),grow=.14+.83*u;
 if(e&&ok){for(let i=0;i<5;i++)arc(R*(.84-.62*shock),i*T/5+t,i*T/5+t+.93,8,hot)}
 else switch(j){
 case 0: // glossy boiling sauce
 for(let i=0;i<4;i++){let a=t*2+i*1.57,r=R*(.24+.19*i+.08*flash);arc(r,a,a+3.8,7+i,hot,.78)}
 for(let i=0;i<n/2;i++){
 let h=(i*.618+t*.95)%1,a=i*2.4+t*.34,r=R*(.15+.69*((i*.35)%1)),x=r*cos(a),y=r*sin(a)-12*h,b=(3+10*h)*sin(h*3.14);
 if(b<.2)continue;let v=g.createRadialGradient(x-b*.3,y-b*.5,0,x,y,b);v.addColorStop(0,'#fff69e');v.addColorStop(.35,'#fa751b');v.addColorStop(.8,'#922117');v.addColorStop(1,'#fdb13e');ink(.92,v,'source-over');g.beginPath();g.arc(x,y,b,0,T);g.fill();dot(x-b*.3,y-b*.4,b*.16,bright,.85)
 }break;
 case 1: // pressure vents
 for(let i=0;i<8;i++){
 let a=i*T/8+.11*sin(t*2)+.06*sin(i),r=R*(.4+.32*u+.36*shock),X=r*cos(a),Y=r*sin(a);
 for(let k=0;k<(q===2?2:5);k++){let h=(k*.2+t*1.3)%1;glow(X+12*sin(h*6+i),Y-h*R*.54,14+36*h,k%2?hot:'#ffd7b3',.38*(1-h))}
 ribbon(f=>[X+sin(f*7+t*4)*8,Y-R*.46*(1-f)],14,hot);glow(X,Y,32,dark,.8)
 }break;
 case 2: // moving sugar fronts
 for(let i=0;i<3;i++){let r=R*(.18+.8*((t*.53+i/3)%1));for(let k=0;k<2;k++)arc(r,-o.sp+2*o.sp*k,o.sp*(1-2*k),12,hot,.8)}
 for(let i=0;i<n/2;i++){let r=R*(.14+.83*((i*.618+t*.4)%1)),a=o.sp*sin(i*46);gem(r*cos(a),r*sin(a),3+5*abs(sin(i)),i+t*2,4)}break;
 case 3: // amber carapace
 {let x=126,y=-8,r=62+12*shock;glow(x,y,r*1.6,hot,.25);gem(x,y,r,.13+shock*.2,8);
 let facet=new Path2D();facet.moveTo(x-r*.81,y-r*.34);facet.lineTo(x+r*.24,y-r*.47);facet.lineTo(x+r*.65,y+r*.09);facet.lineTo(x,y+r*.76);facet.closePath();stroke(facet,bright,1.6,.8);
 for(let i=0;i<4;i++){let a=i*T/4+.52,p=new Path2D();p.moveTo(x,y);p.lineTo(x+r*.31*cos(a+.28),y+r*.31*sin(a+.28));p.lineTo(x+r*.79*cos(a),y+r*.79*sin(a));stroke(p,dark,2.6,.73,"source-over")}}
 for(let i=0;i<3;i++)arc(R*(.55+.58*shock),t+i*T/3,t+1.84+i*T/3,6,hot);break;
 case 4:case 5: // gas outward vs fan intake
 for(let i=0;i<(q===2?6:12);i++){
 let a=i*2.4+t*(j===4?.32:-.69),l=(i*.618+t*.35)%1,r=R*(circle?.17+.62*l:j===4?.45+1.1*l:1.4-1.14*l+.64*shock);
 for(let k=0;k<3;k++){let x=r*cos(a)+sin(k*4+t)*r*.09,y=r*sin(a)+12*cos(k+t),w=R*(.12+.12*l);
 let mist=g.createRadialGradient(x,y,0,x,y,w);mist.addColorStop(0,dark+'b0');mist.addColorStop(.48,'#50783070');mist.addColorStop(1,'#649b2900');ink(.85,mist,'source-over');g.fillRect(x-w,y-w,2*w,2*w);
 glow(x+8,y-8,w*.65,hot,.21);let b=4+7*abs(sin(i*4+k+t));let ring=new Path2D();ring.arc(x,y,b,0,T);ink(.65,Relief.face(g,x,y,b,hot),'source-over');g.fill(ring);stroke(ring,hot,1.3,.72);dot(x-b*.34,y-b*.46,1.6,bright,.82)}
 ribbon(f=>[r*(.6+.4*f)*cos(a+.38*f),r*(.6+.4*f)*sin(a+.38*f)],9,hot,.47)
 }
 if(j===5)for(let i=0;i<4;i++){let a=t*3+i*T/4;ribbon(f=>[R*(.16+.6*f)*cos(a+f),R*(.16+.6*f)*sin(a+f)],18,hot)}break;
 case 6:case 7: // roots with branching veins and leaves
 for(let i=0;i<(line?3:9);i++){
 let a=line?0:i*T/9+.21,r=R*(grow+.12*shock),amp=line?o.w*.094:18;
 function vine(f){let l=r*f,h=(line?(i-1)*o.w*.26:0)+amp*sin(f*12+i*3+t*.84)*Math.min(1,f*6);return [l*cos(a)-h*sin(a),l*sin(a)+h*cos(a)]}
 for(let k=0;k<detail;k++){
 let f=k/detail,s=vine(f),b=vine((k+1)/detail),v=new Path2D();v.moveTo(...s);v.lineTo(...b);let w=3+15*(1-f);
 g.save();g.translate(2,5);stroke(v,'#0d0d22',w+6,.43,'source-over');g.restore();stroke(v,'#381b13',w+3,.92,'source-over');stroke(v,dark,w,.98,'source-over');stroke(v,'#ffbd62',w*.32,.17)
 }
 ribbon(vine,4,hot,.53);
 for(let k=1;k<=4;k++){
 let [x,y]=vine(k*.2),b=a+(k%2?1:-1)*.96,L=(line?19:39)*grow;
 g.save();g.translate(x,y);g.rotate(b);let leaf=new Path2D();leaf.moveTo(0,0);leaf.quadraticCurveTo(L*.48,-L*.52,L,0);leaf.quadraticCurveTo(L*.53,L*.4,0,0);Relief.shadow(g,L*.48,4,L*.56);ink(.89,Relief.face(g,L*.5,0,L*.55,"#7fca40"),'source-over');g.fill(leaf);stroke(leaf,hot,1.25,.76);g.restore()
 }
 }break;
 case 8: // curling arms with suckers
 for(let i=-1;i<=1;i++){
 let a=i*o.sp*.59,L=R*(.31+u*.51+.14*shock);
 function arm(f){let x=L*f,y=(19+17*f)*sin(f*7+i+t*3)*f;return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]}
 for(let k=0;k<detail;k++){
 let f=k/detail,[x,y]=arm(f),v=new Path2D();v.moveTo(x,y);v.lineTo(...arm((k+1)/detail));let w=6+33*(1-f);
 g.save();g.translate(3,6);stroke(v,'#151733',w+8,.44,'source-over');g.restore();stroke(v,'#10235f',w+3,.87,'source-over');stroke(v,'#286caa',w,.9,'source-over');stroke(v,hot,w*.42,.37)
 }
 for(let k=0;k<8;k++){let f=.16+k*.1,[x,y]=arm(f),r=6-4*f;dot(x,y+r,r,hot,.82);ink(.84,'#174380','source-over');g.beginPath();g.arc(x,y+r,r*.57,0,T);g.fill()}
 ribbon(arm,4,hot)
 }break;
 case 9: // tidal spiral
 for(let i=0;i<6;i++){
 let a=i*T/6-t*2.1;
 for(let k=0;k<(q===2?1:3);k++)ribbon(f=>{let r=R*(1.25-f+shock*.59),b=a+f*2.8+k*.11+.03*sin(t*6+f*14);return [r*cos(b),r*sin(b)]},14-k*4,k===1?'#83bbff':hot,.9-k*.2)
 }break
 }
 if(e){if(!line)for(let i=0;i<3;i++)arc(R*(.14+.83*shock),i*T/3+t,i*T/3+t+1.74,9,hot,1-p);glow(line||fan?R*.6:0,0,line?o.w*.48:R*.38,bright,flash*.57)}
 for(let i=0;i<n;i++){
 let a=i*2.39996+j*.93,f=(i*.618034+t*(.41+.06*(i%4)))%1,r=R*(.12+f*(all?1.35:.8)),x,y;
 if(e)r=R*(.07+shock*(.3+f));
 if(line){x=r;y=sin(a)*o.w*.4}
 else{if(fan)a=sin(a)*o.sp*.95;x=r*cos(a);y=r*sin(a)}
 if(all&&i%3===1){x=o.x-ox+o.w*((i*.754877+t*.022)%1);y=o.y-oy+o.h*((i*.618034+t*.064)%1)}
 let v=sin(f*Math.PI),size=.8+(i%5)*.44+flash*2;
 if(i%3===0)glow(x,y,size*4,hot,v*.55);
 ink(v*.77,hot);Relief.tail(g,[[x,y],[x+cos(a)*(4+flash*17),y+sin(a)*(4+flash*17)]],size,i%3?hot:bright)
 if(i%6===0)dot(x,y,size*.74,bright,v)
 }
 }finally{g.restore()}
 return true
}
window.TW1220={draw};
})();