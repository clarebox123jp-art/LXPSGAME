/* 七個秘境共用既有音量、暫停與背景切換；只登錄音檔，不在選關時預載。 */
window.MZRealmAudio=(()=>{
 'use strict'
 const island=k=>'minigame/audio/island_'+k+'.m4a'
 // 探索、首領、環境音、音量、風噪、粒子色
 const themes={
  desert:['埃及關卡冒險BGM.m4a','法老王BOSS戰BGM.mp3',null,0,.085,'#ffdf88'],
  jungle:[island('sea_jungle'),island('sea_boss_jungle'),'森林鳥叫.mp3',.39,.027,'#c4df70'],
  cave:[island('cave'),'地龍王戰BGM.m4a','minigame/audio/洞穴滴水.mp3',.35,.009,'#9bdcff'],
  volcano:[island('volcano'),'維蘇威火山龍王bgm.m4a',null,0,.066,'#ffa042'],
  ocean:[island('sea_deep'),island('sea_boss_deep'),'minigame/audio/海浪聲.mp3',.25,.014,'#c8faff'],
  glacier:[island('sea_ice'),island('sea_boss_ice'),'暴風雪.mp3',.12,.055,'#f2ffff'],
  castle:[island('ruins'),'草龍王BGM.m4a','minigame/audio/草原.mp3',.17,.022,'#ffe296']
 }
 const music={},ambience=[],profiles={}
 for(const [key,[scene,boss,file,volume,wind,color]] of Object.entries(themes)){
  const explore='realm_'+key,battle=explore+'_boss'
  music[explore]=scene;music[battle]=boss
  if(file)ambience.push(file)
  profiles[key]={key,explore,battle,volume,wind,color,track:file?{path:file}:null}
 }
 // 只用遊戲經過時間，不消耗地圖與掉落用的亂數。低畫質時最多 17 顆。
 function draw(c,w,h,p,t,quality,combat,rain){
  if(!w||!h)return
  const k=p.key,scale=Math.max(.65,Math.min(2.4,h/760))
  const density=Math.min(1,w/h*.65)*(combat?.65:1)
  const count=Math.ceil([50,31,17][quality]*density)
  const mod=(n,max)=>((n%max)+max)%max
  c.save();c.setTransform(1,0,0,1,0,0)
  c.fillStyle=c.strokeStyle=p.color;c.lineWidth=scale
  /* ★ 12-23 場景特效總檢查：環境粒子原本是短線／小方塊／圓圈等基本圖形，改貼柔光小貼圖(SC23，依顏色預先畫好)，數量與移動方式不變；沒載到 SC23 時照舊 */
  const S=window.SC23,col=/^#[0-9a-f]{6}$/i.test(p.color)?p.color:null
  for(let i=0;i<count;i++){
   const j=i+1,v=.65+(j*47%80)/100,r=scale*v,a=j*21.5+t*v
   let x=(j*.618034%1)*w,y=(j*.35271%1)*h
   c.globalAlpha=.32+.23*Math.sin(a*2)
   if(S&&col){
    const A=.55+.3*Math.sin(a*2)
    if(k==='desert'){x=mod(x+t*280*r,w+40)-20;y+=Math.sin(a)*12*r;S.glow(c,x,y,13*r,2.2*r,col,A,false);S.core(c,x+9*r,y,2.2*r,1.6*r,col,A,true);continue}
    if(k==='jungle'){x+=Math.sin(a)*30*r;y=mod(y+t*40*r,h+24)-12;c.save();c.translate(x,y);c.rotate(a);S.glow(c,0,0,8*r,3.2*r,col,A,false);S.core(c,0,0,4*r,1.4*r,col,A*.8,false);c.restore();continue}
    if(k==='cave'){y=mod(y+t*270*r,h*2);if(y<h){S.glow(c,x,y,2.2*r,10*r,col,A,false);S.core(c,x,y+7*r,1.8*r,2.6*r,col,A,true)}continue}
    if(k==='volcano'){x+=Math.sin(a*2)*14*r;y=mod(y-t*76*r,h);S.core(c,x,y,3.6*r,4.6*r,col,A*y/h,true);continue}
    if(k==='ocean'){x+=Math.sin(a*1.5)*13*r;y=mod(y-t*54*r,h+24)-12;S.ring(c,x,y,5.5*r,5.5*r,col,A,false);S.core(c,x-1.6*r,y-1.6*r,1.5*r,1.5*r,col,A,true);continue}
    if(k==='glacier'){x=mod(x-t*(rain?110:25)*r+Math.cos(a)*16*r,w);y=mod(y+t*(rain?114:64)*r,h);S.core(c,x,y,3.4*r,3.4*r,col,A,false);continue}
    if(k==='castle'){x+=Math.sin(a)*18*r;y=mod(y-t*13*r,h);S.core(c,x,y,5*r,1.3*r,col,A,true);S.core(c,x,y,1.3*r,5*r,col,A,true);continue}
   }
   switch(k){
    case 'desert':
     x=mod(x+t*280*r,w+40)-20;y+=Math.sin(a)*12*r
     c.fillRect(x,y,12*r,1.4*r);c.fillRect(x-5*r,y+4*r,2*r,r);break
    case 'jungle':
     x+=Math.sin(a)*30*r;y=mod(y+t*40*r,h+24)-12
     c.beginPath();c.ellipse(x,y,6*r,2.3*r,a,0,Math.PI*2);c.fill();break
    case 'cave':
     y=mod(y+t*270*r,h*2)
     if(y<h)c.fillRect(x,y,1.3*r,9*r)
     break
    case 'volcano':
     x+=Math.sin(a*2)*14*r;y=mod(y-t*76*r,h)
     c.globalAlpha*=y/h;c.fillRect(x,y,2.2*r,4*r);break
    case 'ocean':
     x+=Math.sin(a*1.5)*13*r;y=mod(y-t*54*r,h+24)-12
     c.beginPath();c.arc(x,y,4*r,0,Math.PI*2);c.stroke()
     c.fillRect(x-r*2,y-r*2,r,r);break
    case 'glacier':
     x=mod(x-t*(rain?110:25)*r+Math.cos(a)*16*r,w)
     y=mod(y+t*(rain?114:64)*r,h)
     c.beginPath();c.arc(x,y,2*r,0,Math.PI*2);c.fill();break
    case 'castle':
     x+=Math.sin(a)*18*r;y=mod(y-t*13*r,h)
     c.fillRect(x-3*r,y,6*r,r);c.fillRect(x,y-3*r,r,6*r);break
   }
  }
  c.restore()
 }
 music.rm_pharaoh='神聖光龍王BGM.m4a'
 music.rm_abyssshadow='星辰幻龍王BGM.m4a'
 /* ★ 12-22 老師「龍王戰 bgm 從主遊戲接過來」：八龍王用主遊戲龍王戰同一首 */
 Object.assign(music,{bushi_dark_dragon:'邪骨暗龍王BGM.m4a',cuiyu_grass_dragon:'草龍王BGM.m4a',shanyue_earth_dragon:'地龍王戰BGM.m4a',shenhai_water_dragon:'海龍王BGM.m4a',shensheng_light_dragon:'神聖光龍王BGM.m4a',taifeng_wind_dragon:'雷龍王BGM.mp3',vesuvius_fire_dragon:'維蘇威火山龍王bgm.m4a',xingchen_omni_dragon:'星辰幻龍王BGM.m4a'})
 function bossTheme(id,realm){
  return music[id]?id:profiles[realm]?.battle
 }
 function arrival(id,note){
  switch(id){
   case 'rm_pharaoh':
    // 日輪升起，三層明亮和弦
    ;[392,587,784].forEach((hz,i)=>note(hz,.93,.09,'triangle',.08*i))
    break
   case 'rm_queen':
    note(620,.72,.085,'sine',0,155)
    note(290,.78,.065,'triangle',.18,1080)
    break
   case 'rm_bull':
    note(147,.42,.14,'triangle',0,45)
    note(196,.58,.12,'triangle',.12,65)
    note(392,.58,.06,'sine',.28,294)
    break
   case 'rm_abyssshadow':
    ;[980,735,980].forEach((hz,i)=>note(hz,.09,.085,'triangle',i*.16))
    note(330,1.16,.1,'sine',.47,294)
    break
   default:return false
  }
  return true
 }
 return {music,ambience,profiles,draw,bossTheme,arrival}
})()
