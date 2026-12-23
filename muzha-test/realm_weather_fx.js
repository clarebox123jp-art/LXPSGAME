/* 秘境天候只讀取戰場狀態，不參與命中判斷。座標使用實際畫布像素。 */
window.RealmWeatherFX=(()=>{
 'use strict'
 const TAU=Math.PI*2
 const palettes={
  desert:['沙暴','#ffda85','#e67d28'],glacier:['寒氣','#97eeff','#66b6ff'],
  jungle:['毒霧','#deff80','#8ee32c'],cave:['落石','#ffde9e','#e99956'],
  volcano:['火泉','#ffcd79','#ff5c22'],ocean:['渦流','#86fcff','#3486ff'],
  castle:['咒印','#efbcff','#bf66ff']
 }
 const frac=v=>v-Math.floor(v)
 const unit=v=>Math.max(0,Math.min(1,v))
 function path(c,xy,close=false){
  c.beginPath();c.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
  if(close)c.closePath()
 }
 function oval(c,x,y,a,b,rot=0){
  c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU)
 }
 const feet=new WeakMap()
 function steps(c,tracks,project){
  const prevOf={}   // ★ 12-20 每個角色自己的左右腳交替、方向
  for(const f of tracks||[]){
   const [x,y]=project(f.x,f.y)
   const scale=.27*Math.abs(project(f.x+1,f.y)[0]-x)   // ★ T1218ai 老師 12-19：腳印縮小到原本 20%
   if(!(scale>0&&f.t>0))continue
   const pv=prevOf[f.id||'me']
   if(!feet.has(f))feet.set(f,{turn:pv&&Math.hypot(x-pv.x,y-pv.y)>1&&Math.hypot(x-pv.x,y-pv.y)<60?Math.atan2(y-pv.y,x-pv.x)+Math.PI/2:(f.face<0?-1:1)*Math.PI/2,side:pv?-pv.side:1})
   const {turn,side}=feet.get(f)
   prevOf[f.id||'me']={x,y,side}
   c.save();c.translate(x,y);c.rotate(turn);c.scale(scale,scale);c.translate(4*side,0)
   c.globalAlpha=.94*unit(f.t/5)
   for(let layer=1;layer>=0;layer--){
    c.fillStyle=layer?'#ffde94':'#542d16'
    oval(c,0,-2+layer,3.6,4.4,.15*side);c.fill()
    oval(c,-.4*side,4+layer,2.75,2.2);c.fill()
   }
   c.restore()
  }
 }
 // 沿邊緣逐層長出冰枝，不向戰場中央覆蓋整片白霧。
 function frost(c,w,h,amount,frozen,low,u){
  if(amount<.015)return
  for(let edge=0;edge<4;edge++){
   c.save()
   c.translate(edge===1||edge===2?w:0,edge>=2?h:0);c.rotate(edge*Math.PI/2)
   const span=edge%2?h:w,n=Math.floor(span/(u*(low?78:44)))+1
   const deep=h*(.018+amount*.125)
   const ice=c.createLinearGradient(0,0,0,deep)
   ice.addColorStop(0,'#ddffff');ice.addColorStop(.27,'#75cdff99');ice.addColorStop(1,'#90caff00')
   c.globalAlpha=.86*amount;c.fillStyle=ice;c.fillRect(0,0,span,deep)
   c.lineWidth=u*1.4;c.strokeStyle='#efffff';c.lineCap='round'
   c.fillStyle='#6accff77'
   for(let i=0;i<n;i++){
    const len=deep*(.42+.79*frac((i+edge)*.763))
    const x=span*(i+.27)/n,bend=Math.sin(i*2.31+edge)*.32*len
    path(c,[x-len*.22,0,x+bend,len,x+len*.21,0]);c.fill()
    path(c,[x,0,x+bend,len])
    for(let j=1;j<=3;j++){
     const y=len*j*.22,dx=x+bend*y/len,k=len*(.27-j*.049)
     c.moveTo(dx-k,y+k*.9);c.lineTo(dx,y);c.lineTo(dx+k,y+k*.9)
    }
    c.stroke()
   }
   c.restore()
  }
  if(frozen){
   c.globalAlpha=.09;c.fillStyle='#b0edff';c.fillRect(0,0,w,h);c.globalAlpha=1
  }
 }
 /* ★ T1218at 老師「沙塵暴要做成黃沙煙霧波浪狀一陣一陣」：換 Codex desertFX 黃沙波浪(三道波錯開 0.65 秒、6 秒一輪含平息空檔)；保留原致盲漸層 */
 let sandFog=null
 function sandPlume(){
  const cv=document.createElement('canvas');cv.width=384;cv.height=160;const c=cv.getContext('2d');let seed=719;const r=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<220;i++){const x=57+r()*270,y=86+Math.sin(x*.039)*14+(r()-.5)*45,R=10+39*r(),m=c.createRadialGradient(x,y,0,x,y,R);m.addColorStop(0,i%3?'#ffe09643':'#b5752349');m.addColorStop(1,'#ecab4200');c.fillStyle=m;c.fillRect(x-R,y-R,R*2,R*2)}
  return cv
 }
 function sand(c,w,h,t,state,low,u,player){
  const blind=unit(state.blind*3)
  if(!blind&&!(state.active>0||state.warn>0))return
  c.save()
  const [x,y]=player
  if(blind){
   const r=h*.165
   const mist=c.createRadialGradient(x,y,r*.28,x,y,r*2.35)
   mist.addColorStop(0,'#ffecae00');mist.addColorStop(.44,'#df944b66');mist.addColorStop(1,'#573621ed')
   c.globalAlpha=blind;c.fillStyle=mist;c.fillRect(0,0,w,h)
  }
  sandFog=sandFog||sandPlume()
  const power=blind?.85:state.active>0?.67:.3,still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),tt=still?2.55:t
  if(state.warn>0&&!blind){   /* ★ 12-23 沙暴預告不再只有上方小字：畫面左緣先飄進一陣黃沙，越接近越濃 */
   const k=1-Math.min(1,state.warn/2.6),n=low?3:6
   for(let i=0;i<n;i++){const yy=h*(.08+.84*frac(i*.618+.13)),ww=w*(.5+.25*k),hh=h*.32;c.globalAlpha=(.22+.5*k)*(low?.85:.62);c.drawImage(sandFog,-ww*.6+k*w*.14+Math.sin(tt*1.4+i*2)*w*.025,yy-hh/2+Math.sin(tt*.9+i)*h*.02,ww,hh)}
  }
  for(let j=0;j<3;j++){
   const p=((tt+12-j*.65)%6)/4.55;if(p>=1)continue
   const gain=Math.sin(Math.PI*p)**1.5*power,front=(p*2.28-.37)*w,base=(.2+j*.3)*h,count=low?5:10
   for(let i=0;i<count;i++){
    const a=i/count,fx=front-w*.68*a,fy=base+h*(.077*Math.sin(11*fx/w-tt*1.9+j)+.034*Math.cos(21*fx/w+tt*2.6)+.032*Math.sin(19*a+j))
    const ww=w*(.46+.12*Math.cos(a*5+tt)),hh=h*(.35+.10*Math.sin(a*5+j+tt))
    c.globalAlpha=gain*(1-.7*a)*(low?.68:.41);c.drawImage(sandFog,fx-ww/2,fy-hh/2,ww,hh)
   }
   if(!still){c.fillStyle='#ffdd8a';c.globalAlpha=gain*.92
    for(let i=0;i<(low?35:112);i++){const gx=front-w*((i*.618)%1)*.67+w*.05*Math.sin(tt*2+i),gy=base+h*(.077*Math.sin(11*gx/w-tt*1.9+j)+.11*Math.sin(i*13.7+tt*2));c.fillRect(gx,gy,(1+i%3)*u,1.2*u)}}
  }
  c.restore()
 }
 function hazard(c,s,project,t,u,low,p){
  const z=s.zone
  if(!z||!(s.warn>0||s.active>0)||!(z.r>0))return
  const [x,y]=project(z.x,z.y),[rx]=project(z.x+z.r,z.y),[,ry]=project(z.x,z.y+z.r)
  const r=Math.abs(rx-x),b=Math.abs(ry-y)
  if(!(r>0&&b>0))return
  const wait=s.warn>0,phase=unit(wait?1-s.warn/2.6:s.active/3)
  c.save();c.translate(x,y);c.scale(1,b/r);c.lineCap='round'
  const fade=s.once&&!wait?phase:.99;c.globalAlpha=fade
  /* ★ 12-23 場景特效總檢查：平塗色圓盤＋基本圖形改成柔光圈／柔邊光環(SC23 預先畫好的貼圖，不再每格新建漸層)，
     圈內改用現成素材：咒印＝魔法陣圖(t_magic 取線染色)、落石＝石頭圖(t_rock0)、毒霧／火泉／渦流＝柔光球與柔邊光環。警戒圈的線與倒數弧照舊(判定不變) */
  const S=window.SC23,pulse=.5+.5*Math.sin(t*5)
  if(S){S.glow(c,0,0,r*1.05,r*1.05,p[2],(wait?.26:.36)*fade,false);S.ring(c,0,0,r*1.1,r*1.1,p[2],(wait?.22+.16*pulse:.42)*fade,false);oval(c,0,0,r,r)}
  else{const wash=c.createRadialGradient(0,0,0,0,0,r)
  wash.addColorStop(0,p[2]+'18');wash.addColorStop(.8,p[2]+'35');wash.addColorStop(1,p[2]+'a8')
  c.fillStyle=wash;oval(c,0,0,r,r);c.fill()
  c.strokeStyle='#24131bc4';c.lineWidth=6*u;c.stroke()}
  c.strokeStyle=wait?'#ffce49':p[1];c.lineWidth=(S?2.2:3.2)*u
  if(wait)c.setLineDash([9*u,5*u]);c.stroke();c.setLineDash([])
  c.beginPath();c.arc(0,0,r*.92,-Math.PI*.5,TAU*phase-Math.PI*.5);c.stroke()
  c.globalAlpha=wait?.62:.94*fade
  c.fillStyle=p[2];c.strokeStyle=p[1];c.lineWidth=1.6*u
  const count=low?8:15
  if(S){
   const A=wait?.55:.95*fade,rock=typeof oImg==='function'?oImg('t_rock0'):null,magic=typeof oImg==='function'?oImg('t_magic'):null
   if(s.key==='castle'){
    const sg=S.sigil(magic,p[2]);c.save();c.rotate(t*.42);if(sg){c.globalAlpha=A;c.globalCompositeOperation='lighter';c.drawImage(sg,-r*.92,-r*.92,r*1.84,r*1.84)}c.restore()
    S.core(c,0,0,r*.3,r*.3,p[2],A*(.4+.3*pulse),true)
   }else if(s.key==='ocean'){
    for(let i=0;i<3;i++){const v=frac(t*.55+i/3),d=r*(1-.85*v);S.ring(c,0,0,d,d,i%2?p[1]:p[2],A*.5*Math.sin(v*Math.PI),false)}
    for(let i=0;i<(low?5:9);i++){const v=frac(i*.618+t*.5),a=t*2.2+i*2.4+v*5,d=r*.88*(1-v);S.core(c,d*Math.cos(a),d*Math.sin(a),(3+4*v)*u,(3+4*v)*u,'#e8ffff',A*Math.sin(v*Math.PI),true)}
   }else for(let i=0;i<count;i++){
    const a=i*2.4,v=frac(i*.618+t*(s.key==='jungle'?.56:1.3)),dx=r*.72*Math.cos(a),dy=r*.72*Math.sin(a),al=A*Math.sin(v*Math.PI)
    if(s.key==='jungle'){const z=(7+v*13)*u;S.glow(c,dx,dy-v*r*.3,z*1.6,z*1.6,p[2],al*.7,false);S.core(c,dx-z*.2,dy-v*r*.3-z*.2,z*.45,z*.45,p[1],al,true)}
    else if(s.key==='volcano'){const py=dy-v*r*.6;S.glow(c,dx,dy,13*u,6*u,p[2],al*.8,true);S.core(c,dx,py-9*u,6*u,17*u,p[2],al,true);S.core(c,dx,py-6*u,3*u,9*u,p[1],al,true)}
    else{const py=dy-(1-v)*(1-v)*r*.9,z=(9+5*((i*7)%3))*u;c.globalAlpha=al*.5;c.fillStyle='#1b1016';oval(c,dx,dy,z*.8*(.4+.6*v),z*.3*(.4+.6*v));c.fill();c.globalAlpha=al
     if(rock){c.save();c.translate(dx,py-z*.5);c.rotate(i+v*2.5);c.drawImage(rock,-z,-z,z*2,z*2);c.restore()}else S.core(c,dx,py-z*.5,z*.7,z*.7,p[2],al,false)
     if(v>.9)S.glow(c,dx,dy,z*1.8,z*.7,p[1],(v-.9)*8*al,true)}
   }
  }else if(s.key==='ocean'){
   for(let i=0;i<4;i++){
    c.beginPath()
    for(let j=0;j<=24;j++){
     const a=t*2.2+i*TAU/4+j*.123,d=r*(.13+j*.028)
     c.lineTo(d*Math.cos(a),d*Math.sin(a))
    }
    c.stroke()
   }
  }else if(s.key==='castle'){
   c.rotate(t*.42)
   for(let i=0;i<2;i++){
    const h=r*.55
    path(c,[-h,-h,h,-h,h,h,-h,h],true);c.stroke();c.rotate(Math.PI/4)
   }
   for(let i=0;i<8;i++){
    c.rotate(Math.PI/4)
    path(c,[0,r*.26,u*4,r*.38,0,r*.50,-u*4,r*.38],true);c.fill();c.stroke()
   }
  }else for(let i=0;i<count;i++){
   const a=i*2.4,v=frac(i*.618+t*(s.key==='jungle'?.56:1.3))
   const dx=r*.72*Math.cos(a),dy=r*.72*Math.sin(a)
   c.globalAlpha=(wait?.54:.95*fade)*Math.sin(v*Math.PI)
   if(s.key==='jungle'){
    oval(c,dx,dy-v*r*.21,(4+v*9)*u,(4+v*9)*u);c.fill();c.stroke()
   }else if(s.key==='volcano'){
    const py=dy-v*r*.57
    path(c,[dx-6*u,py,dx+3*u,py-20*u,dx+6*u,py,dx,py+4*u],true);c.fill();c.stroke()
   }else{
    const py=dy-(1-v)*r*.74
    oval(c,dx,dy,7*u,3*u);c.fill()
    path(c,[dx-7*u,py,dx-3*u,py-8*u,dx+5*u,py-5*u,dx+7*u,py+4*u,dx-4*u,py+5*u],true);c.fill();c.stroke()
   }
  }
  c.restore()
 }
 function crystal(c,x,y,u,time){
  c.save();c.translate(x,y)
  c.strokeStyle='#eaffff';c.lineWidth=1.4*u;c.fillStyle='#4dbaff55'
  for(let i=-1;i<=1;i++){
   const h=(i===0?55:38)*u
   path(c,[i*19*u-13*u,0,i*19*u-13*u,-h*.7,i*27*u,-h,i*19*u+13*u,-h*.7,i*19*u+13*u,0],true)
   c.fill();c.stroke()
   c.globalAlpha=.65+.25*Math.sin(time*6)
   path(c,[i*27*u,-h,i*19*u+5*u,-h*.4,i*19*u-5*u,0]);c.stroke()
  }
  c.restore()
 }
 function hud(c,s,p,w,h,u,run){
  const freeze=s.freeze>0,blind=s.blind>0,ice=s.key==='glacier',warn=s.warn>0,active=s.active>0
  if(!ice&&!warn&&!active&&!blind&&!s.status)return
  let label='',value='',fill=1,color=p[1]
  const seconds=n=>Math.max(.1,Math.ceil(n*10)/10).toFixed(1)+'秒'
  if(freeze){label='冰封！連點攻擊掙脫';value=seconds(s.freeze);fill=s.freeze/3}
  else if(blind){label='沙暴失明';value=seconds(s.blind);fill=s.blind/3}
  else if(ice){
   label=s.warm>0?'暖身 · 寒氣已消':s.meter>=65?'積寒 · 用火技驅寒':s.slow>0?'寒冷緩速':'積寒'
   value=s.warm>0?seconds(s.warm):Math.min(99,Math.floor(s.meter||0))+'%';fill=s.warm>0?s.warm/6:(s.meter||0)/100
  }else if(warn||active){
   if(active&&s.once)label=s.status==='暈眩'||s.status==='緩速'?p[0]+' · '+s.status:p[0]+'消散中'
   else if(s.key==='desert')label=run.guard?'沙暴 · 防禦中':'沙暴 · 按住防禦'
   else if(warn)label=p[0]+({cave:' · 離圈或防禦',castle:' · 離圈或防禦',volcano:' · 離圈或跳起',ocean:' · 離圈或跳起'}[s.key]||' · 離開警戒圈')
   else label=p[0]+' · 避開危險區'
   value=seconds(warn?s.warn:s.active);fill=warn?s.warn/2.6:s.active/3
   if(warn)color='#ffdd74'
  }else label=s.status
  const fs=17*u,margin=12*u
  c.font='900 '+fs+'px "Huninn",system-ui,sans-serif'
  const vw=value?Math.max(42*u,c.measureText(value).width+8*u):0
  const width=Math.min(w*.53,c.measureText(label).width+vw+margin*2.4)
  const height=36*u,x=(w-width)/2
  let y=Math.max(7*u,h*.025)
  if(run.bt?.boss||run.boss){
   // 首領血條佔據中上方，縮小螢幕時往血條下緣避開。
   const el=document.getElementById('boss')
   if(el?.style.display==='block')y=Math.max(y,el.getBoundingClientRect().bottom*h/innerHeight+5*u)
   const trial=document.getElementById('twTrial')
   if(trial&&!trial.hidden)y=Math.max(y,trial.getBoundingClientRect().bottom*h/innerHeight+5*u)
  }
  if(y+height>h*.39)y=h*.39-height
  c.save();c.translate(x,y);c.lineWidth=1.6*u
  const panel=c.createLinearGradient(0,0,0,height)
  panel.addColorStop(0,'#263551f7');panel.addColorStop(1,'#0c1325f5')
  c.fillStyle=panel;c.strokeStyle=color;c.beginPath()
  if(c.roundRect)c.roundRect(0,0,width,height,11*u);else c.rect(0,0,width,height)
  c.fill();c.stroke()
  c.textAlign='left';c.textBaseline='middle';c.fillStyle='#fff'
  c.fillText(label,margin,15.5*u,width-vw-margin*2)
  if(value){
   c.font='1000 '+(18*u)+'px system-ui,sans-serif';c.textAlign='right';c.fillStyle=color
   c.fillText(value,width-margin,15*u,vw)
   c.lineCap='round';c.lineWidth=3.5*u
   path(c,[margin,29*u,width-margin,29*u]);c.strokeStyle='#455773';c.stroke()
   if(fill>0){path(c,[margin,29*u,margin+(width-margin*2)*unit(fill),29*u]);c.strokeStyle=color;c.stroke()}
  }
  c.restore()
 }
 function draw(c,run,time,opt){
  const s=window.RealmWeather?.state()
  if(!run||!s||!opt||s.key!==run.tree||!palettes[s.key]||run.tut||run.dead||run.won||run.ended)return
  const w=c.canvas.width,h=c.canvas.height
  if(!(w&&h))return
  const u=Math.min(w/485,Math.max(h/810,.83*h/(innerHeight||h)))
  const {low,project}=opt
  const t=Number.isFinite(time)?time:s.now
  c.save()
  try{
   c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
   const p=palettes[s.key]
   if(s.key==='desert'){
    sand(c,w,h,t,s,low,u,project(run.x,run.y-25))
   }else if(s.key==='glacier'){
    frost(c,w,h,s.freeze>0?1:unit((s.meter||0)/100),s.freeze>0,low,u)
    if(s.freeze>0){
     const [x,y]=project(run.x,run.y)
     crystal(c,x,y,u,t)
    }
   }else hazard(c,s,project,t,u,low,p)
   hud(c,s,p,w,h,u,run)
  }finally{c.restore()}
 }
 // ★ T1218ai 地面層：在角色排序前、以世界座標畫腳印，角色會畫在腳印上面
 function ground(c,run){
  const s=window.RealmWeather?.state()
  if(!run||!s||s.key!=='desert'||s.key!==run.tree||run.tut||run.dead||run.won||run.ended||!s.tracks?.length)return
  c.save();try{steps(c,s.tracks,(x,y)=>[x,y])}finally{c.restore()}
 }
 return {draw,ground}
})()
