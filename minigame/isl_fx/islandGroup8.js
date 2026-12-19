(function(){
'use strict';
// x, y, horizontal and vertical radius, fixed hinge, ground contact, strength
const sites=[
[76,124,34,23,109,133,81,239,2.7],[145,144,31,34,110,134,81,239,2.4],
[61,312,47,20,19,332,26,460,3],[58,364,23,26,20,333,26,460,2.4],
[926,141,32,22,988,129,996,272,3],[959,175,15,32,988,129,996,272,2.4],
[911,365,39,14,960,391,987,475,3],[913,419,22,29,960,391,987,475,2.7],
[239,32,37,25,274,63,274,90,1.9],[835,28,38,25,865,64,864,108,1.8],
[110,65,46,16,102,82,102,90,1.7],[711,113,24,19,725,147,725,153,2],
[737,114,21,22,731,151,731,153,2],[417,124,21,15,420,145,420,149,1.8],
[324,144,13,10,330,155,330,156,1.6],[367,136,13,10,365,150,365,151,1.6],
[245,182,19,17,246,202,246,208,2],[211,216,15,9,215,228,215,231,1.8],
[95,277,22,27,102,307,103,310,2.2],[123,392,16,9,129,409,129,412,1.9],
[58,445,27,14,61,469,61,469,2],[40,493,24,15,39,514,39,515,2],
[104,562,11,10,104,579,105,580,1.6],[132,476,10,6,132,482,132,484,1.5],
[209,451,11,9,211,462,211,465,1.4],[342,514,12,7,346,521,346,525,1.4],
[367,555,10,5,370,561,370,564,1.3],[561,622,10,7,561,632,561,632,1.5],
[682,591,17,7,685,600,685,602,1.5],[738,570,11,5,741,576,741,576,1.5],
[806,163,17,11,812,178,812,181,2],[893,252,17,13,895,270,895,273,2],
[937,272,22,22,934,298,934,301,2.3],[852,311,11,8,855,318,855,321,1.5],
[975,302,16,13,980,321,980,321,1.8],[821,530,29,24,823,563,823,568,2.5],
[854,554,18,10,863,567,863,573,1.8],[767,545,14,8,767,556,767,557,1.5],
[47,717,31,19,46,742,46,745,2.1]];
function mount(canvas,img,key,opt={}){
 const W=canvas.width=img.naturalWidth||img.width,H=canvas.height=img.naturalHeight||img.height;
 canvas.style.pointerEvents='none';
 const g=canvas.getContext('2d'),night=key==='camp_night',valid=W===1024&&H===768&&['camp','camp_day','camp_night'].includes(key);
 let dead=false,last=-1;
 const areas=sites.map(([x,y,rx,ry,hx,hy,ax,ay,p],i)=>{
 const path=new Path2D;path.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 return {x,y,rx,ry,hx,hy,ax,ay,p,path,i,at:-99,force:0}
 });
 function paint(t,actors=[]){
 if(dead||!valid)return;
 g.clearRect(0,0,W,H);
 if(t<last||opt.still)for(const z of areas)z.at=-99;
 last=t;if(opt.still)return;
 const u=opt.low?Math.floor(t*10)/10:t;
 for(const z of areas){
 const {x,y,rx,ry,hx,hy,ax,ay,p,path,i}=z;
 let pressure=0;
 for(const a of actors||[]){
 if(!a||a.fly||a.jump||a.air||a.flying)continue;
 const dx=ax-a.x,dy=ay-a.y,r=i<8?69:54;
 const v=1-(dx*dx+dy*dy)/(r*r);
 if(v>Math.abs(pressure))pressure=v*(dx<0?-1:1)
 }
 if(pressure){z.at=t;z.force=pressure}
 const age=t-z.at,hit=age<1?z.force*Math.exp(-5*age)*Math.cos(10*age):0;
 const phase=u*1.96-x*.008+y*.003;
 const wind=opt.existingWind?0:.64*Math.sin(phase)+.26*Math.sin(phase*1.62+i)+.1*Math.sin(u*4.1);
 const amount=(wind+hit*1.75)*p;
 if(Math.abs(amount)<.01)continue;
 // Smoothly taper the resampling field to zero at each edge. Never sample the base of a trunk.
 g.save();g.clip(path);
 const side=i<8,step=opt.low?3:2;
 for(let j=-ry;j<ry;j+=step){
 const f=1-(j/ry)**2,dy=side?amount*.7*f:0,dx=amount*f*(side?.38:1);
 const sw=2*rx,sh=Math.min(step,ry-j);
 g.drawImage(img,x-rx-dx,y+j-dy,sw,sh,x-rx,y+j,sw,sh)
 }
 g.restore()
 }
 if(night)for(const [x,y] of [[23,110],[143,205],[404,63],[918,92],[811,479],[113,297]]){
 const a=.32+.27*Math.sin(u*2+x);
 const r=g.createRadialGradient(x,y,0,x,y,7);
 r.addColorStop(0,'rgba(255,244,105,'+a+')');r.addColorStop(1,'rgba(255,233,90,0)');
 g.fillStyle=r;g.fillRect(x-7,y-7,14,14)
 }
 }
 return {paint,destroy(){dead=true;g.clearRect(0,0,W,H);areas.length=0}}
}
window.IslandGroup8={mount};
})();