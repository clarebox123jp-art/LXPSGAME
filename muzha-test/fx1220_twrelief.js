// Points ordered from the transparent end to the moving head.
const Relief=(()=>{
function tail(g,pts,w,c,k=1){
 let a=pts[0],b=pts.at(-1),s=pts.length-1;
 if(Math.hypot(a[0]-b[0],a[1]-b[1])<.02)return;
 g.save();g.globalAlpha*=Math.min(1,k);
 const axis=pts.map((v,i)=>{let p=pts[Math.max(0,i-1)],q=pts[Math.min(s,i+1)],x=q[0]-p[0],y=q[1]-p[1],f=(i/s)**.82/(Math.hypot(x,y)||1);return [-y*f,x*f]});
 for(let [width,color,opacity] of [[w,c,'46'],[w*.43,c,'ee'],[w*.13,'#fff9d9','e4']]){
 let grad=g.createLinearGradient(...a,...b);grad.addColorStop(0,color+'00');grad.addColorStop(.55,color+'62');grad.addColorStop(1,color+opacity);
 g.fillStyle=grad;g.beginPath();g.moveTo(...a);
 for(let i=1;i<=s;i++)g.lineTo(pts[i][0]+axis[i][0]*width,pts[i][1]+axis[i][1]*width);
 for(let i=s;i>=0;i--)g.lineTo(pts[i][0]-axis[i][0]*width,pts[i][1]-axis[i][1]*width);
 g.fill()
 }g.restore()
}
function shadow(g,x,y,r){
 g.save();g.globalCompositeOperation='source-over';g.translate(x,y);g.scale(1,.34);
 let p=g.createRadialGradient(0,0,0,0,0,r);p.addColorStop(0,'#0b091dd9');p.addColorStop(.58,'#110e2849');p.addColorStop(1,'#0b091d00');g.fillStyle=p;g.fillRect(-r,-r,2*r,2*r);g.restore()
}
function face(g,x,y,r,c){
 let a=g.createRadialGradient(x-r*.32,y-r*.44,.01,x,y,r);
 a.addColorStop(0,'#fffbdc');a.addColorStop(.29,c);a.addColorStop(.85,'#291933');a.addColorStop(1,c);return a
}
function sphere(g,x,y,r,c){
 if(r<.1)return;shadow(g,x+r*.14,y+r,r*1.24);g.save();g.globalCompositeOperation='source-over';g.fillStyle=face(g,x,y,r,c);g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#ffffffbb';g.beginPath();g.ellipse(x-r*.35,y-r*.48,.24*r,.12*r,-.55,0,7);g.fill();g.restore()
}
return {tail,shadow,sphere,face}
})();
