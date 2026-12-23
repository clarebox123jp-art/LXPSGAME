/* fx1223_scene.js：幻境試玩版「場景機關與環境特效」共用畫法(12-23)。
   只畫圖：沒有計時器、不改遊戲狀態、不做任何玩法判定。
   效能：柔光圈／光環／光柱都是「依顏色預先畫好一次」的小貼圖，之後每格只貼圖；每格不新建 canvas、不新建漸層、不用 shadowBlur。
   畫質 q：0＝全特效、1＝省電、2＝最省電(粒子最少)。 */
window.SC23=(function(){
'use strict'
const TAU=Math.PI*2,PI=Math.PI,SPR=new Map()
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const cl=v=>v<0?0:v>1?1:v
const h2=a=>{const n=Math.round(cl(a)*255);return (n<16?'0':'')+n.toString(16)}
function spr(key,w,h,make){let s=SPR.get(key);if(s)return s;if(SPR.size>=72)SPR.delete(SPR.keys().next().value);s=document.createElement('canvas');s.width=w;s.height=h;make(s.getContext('2d'),w,h);SPR.set(key,s);return s}
/* 柔光圈：中心亮、邊緣漸漸透明(顏色 c 一律 '#rrggbb') */
function glowS(c){return spr('g'+c,96,96,q=>{const g=q.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,c+'ff');g.addColorStop(.3,c+'a6');g.addColorStop(.65,c+'38');g.addColorStop(1,c+'00');q.fillStyle=g;q.fillRect(0,0,96,96)})}
/* 白芯柔光：中間偏白，像燈火 */
function coreS(c){return spr('c'+c,96,96,q=>{const g=q.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#ffffff');g.addColorStop(.16,c+'f0');g.addColorStop(.5,c+'5c');g.addColorStop(1,c+'00');q.fillStyle=g;q.fillRect(0,0,96,96)})}
/* 柔邊光環 */
function ringS(c){return spr('r'+c,128,128,q=>{const g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c+'00');g.addColorStop(.55,c+'14');g.addColorStop(.8,c+'c8');g.addColorStop(.86,'#ffffffe0');g.addColorStop(.92,c+'a8');g.addColorStop(1,c+'00');q.fillStyle=g;q.fillRect(0,0,128,128)})}
/* 光柱：下亮上淡、左右柔邊 */
function beamS(c){return spr('b'+c,48,192,(q,w,h)=>{for(let x=0;x<w;x++){const u=1-Math.abs(x+.5-w/2)/(w/2),a=u*u*(3-2*u),g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,c+'00');g.addColorStop(.5,c+h2(a*.42));g.addColorStop(1,c+h2(a*.95));q.fillStyle=g;q.fillRect(x,0,1,h)}})}
/* 現成圖檔：第一次用到才載入，還沒載好回傳 null(呼叫端要能沒有圖也照畫) */
const IM={};function img(u){let m=IM[u];if(!m){m=IM[u]=new Image();m.decoding='async';m.onerror=()=>{m._bad=1};m.src=u}return m.complete&&m.naturalWidth&&!m._bad?m:null}
function blit(g,s,x,y,w,h,a,add){if(!(a>0)||!(w>0)||!(h>0))return;const ga=g.globalAlpha,op=g.globalCompositeOperation;g.globalAlpha=ga*cl(a);if(add)g.globalCompositeOperation='lighter';g.drawImage(s,x,y,w,h);g.globalAlpha=ga;if(add)g.globalCompositeOperation=op}
function glow(g,x,y,rx,ry,c,a,add){blit(g,glowS(c),x-rx,y-ry,rx*2,ry*2,a==null?1:a,add)}
function core(g,x,y,rx,ry,c,a,add){blit(g,coreS(c),x-rx,y-ry,rx*2,ry*2,a==null?1:a,add)}
function ring(g,x,y,rx,ry,c,a,add){blit(g,ringS(c),x-rx,y-ry,rx*2,ry*2,a==null?1:a,add)}
function beam(g,x,y,w,h,c,a){blit(g,beamS(c),x-w/2,y-h,w,h,a==null?1:a,true)}
/* 往上飄的小光點(n 顆) */
function motes(g,x,y,w,h,c,t,n,seed){const s=coreS(c);for(let i=0;i<n;i++){const u=(t*.45+rnd(i+seed))%1,px=x+(rnd(i*3.1+seed)-.5)*w+Math.sin(t*2+i)*3,py=y-u*h,r=2+3*rnd(i*7.7+seed);blit(g,s,px-r,py-r,r*2,r*2,Math.sin(u*PI),true)}}
/* 統一進度條：和戰鬥中怪物血條同一個畫法(深色外框＋色條＋上緣一條亮線)。x 是中心、y 是上緣 */
function bar(g,x,y,w,h,p,c){p=cl(p);g.fillStyle='rgba(0,0,0,.7)';g.fillRect(x-w/2-1.5,y-1.5,w+3,h+3);if(p>0){g.fillStyle=c;g.fillRect(x-w/2,y,w*p,h);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-w/2,y,w*p,1)}}
/* 把地磚圖(t_magic：石板上的魔法陣)的魔法陣線條取出來、染成指定顏色，快取成貼圖；之後當地面光陣用 */
function sigil(im,c){if(!im||!im.naturalWidth)return null;return spr('s'+c+im.src.length,192,192,(q,w,h)=>{try{q.drawImage(im,0,0,w,h);const d=q.getImageData(0,0,w,h),p=d.data,R=parseInt(c.slice(1,3),16),G=parseInt(c.slice(3,5),16),B=parseInt(c.slice(5,7),16);
  for(let i=0;i<p.length;i+=4){const x=(i/4)%w,y=Math.floor(i/4/w),dd=Math.hypot(x-w/2,y-h/2)/(w/2),k=Math.max(0,(p[i]*.3+p[i+1]*.59+p[i+2]*.11)-146)*7,e=dd>.97?0:dd>.87?(.97-dd)/.1:1;   /* 魔法陣線條比石板亮：用亮度取線 */p[i]=Math.min(255,R+70);p[i+1]=Math.min(255,G+70);p[i+2]=Math.min(255,B+70);p[i+3]=Math.min(255,k)*e}
  q.putImageData(d,0,0)}catch(e){q.clearRect(0,0,w,h)}})}
/* 地面光陣：轉動的魔法陣＋柔光。rx 是水平半徑，垂直壓扁 .42 */
function circle(g,im,x,y,rx,c,a,t){const s=sigil(im,c),ry=rx*.42;glow(g,x,y,rx*1.15,ry*1.15,c,.55*a,false);if(s){g.save();g.translate(x,y);g.scale(1,.42);g.rotate(t*.35);blit(g,s,-rx,-rx,rx*2,rx*2,a,true);g.restore()}ring(g,x,y,rx*1.02,ry*1.02,c,.75*a,true)}

/* ===== 下雨(畫布像素座標)：斜雨絲兩層＋地面小水花。任何時間長度都正確循環；q 越大越省 ===== */
function rain(g,W,H,t,q){
 const u=H/740,n1=[180,105,50][q],n2=[70,40,0][q],sp=[30,14,0][q]
 g.fillStyle='rgba(40,70,120,.13)';g.fillRect(0,0,W,H)
 g.lineCap='round'
 /* 遠景：細、淡、慢 */
 if(n2){g.strokeStyle='rgba(190,215,250,.3)';g.lineWidth=1.1*u;g.beginPath();for(let i=0;i<n2;i++){const y=((rnd(i+500)*(H+80)+t*640*u)%(H+80))-40,x0=rnd(i+900)*W-t*90*u-y*.16,x=((x0%W)+W)%W;g.moveTo(x,y);g.lineTo(x-4*u,y+15*u)}g.stroke()}
 /* 近景：亮、快 */
 g.strokeStyle='rgba(215,232,255,.55)';g.lineWidth=1.7*u;g.beginPath();for(let i=0;i<n1;i++){const y=((rnd(i)*(H+80)+t*(860+rnd(i+77)*200)*u)%(H+80))-40,x0=rnd(i+300)*W-t*130*u-y*.2,x=((x0%W)+W)%W;g.moveTo(x,y);g.lineTo(x-6.5*u,y+24*u)}g.stroke()
 /* 地面水花：小橢圓圈一圈圈散開 */
 if(sp){g.lineWidth=1.2*u;for(let i=0;i<sp;i++){const ph=t*1.9+rnd(i+40)*7,k=ph-Math.floor(ph),cyc=Math.floor(ph),x=rnd(i*5.3+cyc*1.7)*W,y=rnd(i*2.9+cyc*3.1)*H,r=(2+9*k)*u;g.strokeStyle='rgba(220,238,255,'+(.65*(1-k)).toFixed(3)+')';g.beginPath();g.ellipse(x,y,r,r*.4,0,0,TAU);g.stroke()}}
}

/* ===== 九尾貓「焰尾九連擊」狐火落下(世界座標)：九顆火球(現成 pj_fire 圖)依序從斜上方砸下，落地燒出火堆(現成 fx_firefloor 三格圖)＋柔光＋火星 =====
   f：{x,y,w,h,t}(全場警戒框左上角與寬高、已過秒數)；fire＝火球圖、floor＝火堆影格圖(3 格橫排)；沒有圖時只畫柔光，不會出錯 */
const FF_FALL=.2,FF_BURN=.62
function ffPt(f,B,i,seed){
 if(!B||!(B.r>0))return [f.x+f.w*(.1+.8*rnd(i*7.13+seed)),f.y+f.h*(.12+.76*rnd(i*3.71+seed+9))]
 const R=Math.max(40,B.r-34),gp=f.gp||1,sf=f.safe||[];let x=B.x,y=B.y
 for(let k=0;k<5;k++){const a=rnd(i*7.13+seed+k*31)*TAU+i*.7,d=Math.sqrt(.08+.92*rnd(i*3.71+seed+9+k*17))*R;x=B.x+Math.cos(a)*d;y=B.y+Math.sin(a)*d*gp;let ok=1;for(const s of sf)if(Math.hypot(x-s.x,y-s.y)<s.r+34){ok=0;break}if(ok)break}
 return [x,y]}
function firefall(g,f,q,fire,floor,B){
 const seed=Math.round((f.x||0)*.37+(f.y||0)*.11),n=9,sp=[5,3,0][q]
 for(let i=0;i<n;i++){
  const u=f.t-i*.09;if(u<0||u>FF_FALL+FF_BURN)continue
  const [px,py]=ffPt(f,B,i,seed)
  if(u<FF_FALL){
   /* 落下：斜著砸下來，後面拖一條火尾 */
   const k=1-u/FF_FALL,hh=k*300,bx=px+hh*.36,by=py-hh
   glow(g,px,py,34*(1-k)+10,(34*(1-k)+10)*.42,'#ff7a2a',.5*(1-k),true)
   for(let j=1;j<=3;j++)core(g,bx+j*9*.36,by-j*9,13-j*2.5,13-j*2.5,'#ff8a2a',.5-j*.12,true)
   if(fire){g.save();g.translate(bx,by);g.rotate(1.92);const w=46,h=w*fire.naturalHeight/fire.naturalWidth;g.drawImage(fire,-w*.78,-h/2,w,h);g.restore()}
   else core(g,bx,by,14,14,'#ffb04a',1,true)
  }else{
   /* 落地：先一閃、火堆燒起來再淡掉 */
   const v=(u-FF_FALL)/FF_BURN,a=v<.12?1:1-(v-.12)/.88
   ring(g,px,py,26+70*v,(26+70*v)*.42,'#ff9a3a',.9*(1-v),true)
   glow(g,px,py-6,58,30,'#ff6a1e',.6*a,true)
   if(v<.22)core(g,px,py-10,46*(1-v*2),46*(1-v*2),'#ffe9a8',1-v*4.5,true)
   if(floor&&floor.naturalWidth){const fw=floor.naturalWidth/3,fh=floor.naturalHeight,fr=Math.min(2,Math.floor(v*3.4)),w=92,h=w*fh/fw;const ga=g.globalAlpha;g.globalAlpha=ga*cl(a);g.drawImage(floor,fr*fw,0,fw,fh,px-w/2,py-h*.62,w,h);g.globalAlpha=ga}
   for(let j=0;j<sp;j++){const aa=j*2.4+i,d=(12+30*v)*(.6+.4*rnd(j+i*9)),r=3.5*(1-v)+1;core(g,px+Math.cos(aa)*d,py-8-52*v*(.5+.5*rnd(j*3+i))+Math.sin(aa)*d*.3,r,r,'#ffc45a',a,true)}
  }
 }
}

/* ===== 「知識就是力量」八種效果：各自的顏色與在角色／敵人身上的光效 =====
   ic＝沿用遊戲裡現成的技能圖示檔名(muzha-test/img/sk_*.webp)；who：a＝我方、e＝敵方、w＝衝擊波 */
const KP=[
 {c:'#ffd54a',ic:'sk_priest_bu',who:'w'},   /* 智慧衝擊：金色衝擊波 */
 {c:'#ffb02e',ic:'sk_paladin_s1',who:'e'},  /* 當頭棒喝：橘黃 */
 {c:'#6ec8ff',ic:'sk_nerd_bu',who:'a'},     /* 知識護盾：藍色護罩 */
 {c:'#9fb6ff',ic:'sk_timemage_s1',who:'e'}, /* 慢慢想：淡紫藍 */
 {c:'#8dff7a',ic:'sk_timemage_s2',who:'a'}, /* 靈光一閃：亮綠 */
 {c:'#ff8fb8',ic:'sk_priest_s2',who:'a'},   /* 重新振作：粉紅 */
 {c:'#8ff0e0',ic:'sk_scholar_s2',who:'a'},  /* 溫故知新：青白 */
 {c:'#ff7a4a',ic:'sk_scholar_s1',who:'a'}   /* 學以致用：橘紅 */
]
/* 畫在單一目標腳下(x,y＝腳底、hh＝身高)。p＝0～1 進度 */
function kpOn(g,i,x,y,hh,p,q,t){
 const K=KP[i]||KP[0],c=K.c,a=p<.15?p/.15:1-(p-.15)/.85,n=[6,3,0][q]
 if(K.who==='w'){ring(g,x,y,40+300*p,(40+300*p)*.42,c,(1-p)*.95,true);ring(g,x,y,20+200*p,(20+200*p)*.42,'#fff3b0',(1-p)*.7,true);glow(g,x,y-hh*.5,50*(1-p)+20,50*(1-p)+20,c,.3*(1-p),true);return}
 if(K.who==='a'){
  ring(g,x,y,30+10*p,(30+10*p)*.42,c,a,true)
  if(i===2){/* 護罩：半球形柔光罩住全身 */core(g,x,y-hh*.5,hh*.62,hh*.72,c,.5*a,true);ring(g,x,y-hh*.5,hh*.6,hh*.7,c,.8*a,true)}
  else{beam(g,x,y+4,34+12*Math.sin(p*PI),hh*1.9*(.4+.6*Math.min(1,p*3)),c,.85*a);glow(g,x,y-hh*.5,hh*.5,hh*.6,c,.4*a,true)}
  if(n)motes(g,x,y,40,hh*1.5,c,t+i,n,i*11)
 }else{
  /* 敵方：頭上壓下來一圈光＋腳下光圈 */
  const drop=1-Math.min(1,p*4)
  ring(g,x,y,34,34*.42,c,a,true);glow(g,x,y-hh-6-drop*40,30,16,c,.9*a,true);ring(g,x,y-hh-6-drop*40,22,9,c,a,true)
  if(i===3)glow(g,x,y-hh*.5,hh*.55,hh*.65,c,.35*a,false)
 }
}
/* 小天使復活光：金白光柱＋腳下光環＋羽毛(現成 ic_feather 圖)慢慢飄落 */
function revive(g,x,y,hh,p,q,t,feather,seed){
 const a=p<.12?p/.12:1-(p-.12)/.88,c='#fff0a8'
 ring(g,x,y,26+26*Math.min(1,p*2.5),(26+26*Math.min(1,p*2.5))*.42,c,a,true)
 beam(g,x,y+4,44,hh*2.6*(.3+.7*Math.min(1,p*4)),c,.9*a);glow(g,x,y-hh*.5,hh*.55,hh*.7,'#ffffff',.42*a,true)
 if(q<2)motes(g,x,y,44,hh*1.7,c,t,q?3:6,seed)
 if(feather&&feather.naturalWidth){const n=[4,2,1][q];for(let i=0;i<n;i++){const u=cl(p*1.15-rnd(i+seed)*.25),fx=x+(rnd(i*5+seed)-.5)*56+Math.sin(u*7+i)*9,fy=y-hh*1.9+u*hh*1.75,w=13;g.save();g.translate(fx,fy);g.rotate(Math.sin(u*6+i)*.7);g.globalAlpha*=Math.sin(cl(u)*PI);g.drawImage(feather,-w/2,-w/2,w,w*feather.naturalHeight/feather.naturalWidth);g.restore()}}
}
return {img,glow,core,ring,beam,motes,bar,circle,sigil,rain,firefall,KP,kpOn,revive,rnd}
})()
