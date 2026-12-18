// 純視覺，所有腳點以原圖像素表示。
globalThis.CampMotion=function({zones=CampZones,base,atlas}){
 let state=zones.map(z=>({...z,push:0,frame:4,hit:0})),clock=0
 function setBackground(image,sheet,customZones){base=image;atlas=sheet;if(customZones)state.splice(0,state.length,...customZones.map(z=>({...z})));reset()}
 function reset(){for(let z of state){z.push=z.hit=0;z.frame=4}clock=0}
 function update(actors,{time,dt,wind=1,low=false,still=false}){
  if(still){reset();return}
  if(low&&time>=clock&&time-clock<.05)return
  dt=Math.min(.1,low?time-clock:dt);clock=time
  for(let z of state){
   let target=0;z.hit=0
   if(z.type>=2)for(let a of actors){
    if(a.air||a.jump||a.bridge||a.flying)continue
    let dx=z.x+z.w/2-a.x,dy=z.y+.86*z.h-a.y
    let u=Math.max(0,1-(dx/(.47*z.w+(a.radius||25)))**2-(dy/(.36*z.h+17))**2)
    if(u>0){z.hit++;target+=u*(a.power??1)*(Math.abs(a.vx)>2?Math.sign(a.vx):Math.sign(dx)||1)}
   }
   z.push+=(target-z.push)*(1-Math.exp(-dt/(target?.075:.30)))
   let phase=time*[1.48,1.96,2.33,3.6][z.type]-z.x*.009+z.y*.013
   let sway=(Math.sin(phase)+.28*Math.sin(phase*2.2))*.63*wind
   z.frame=4+Math.round(Math.max(-1,Math.min(1,sway+z.push*1.6))*4)
  }
 }
 function patch(g,z){
  if(atlas)g.drawImage(atlas,z.ax+z.w*z.frame,z.ay,z.w,z.h,z.x,z.y,z.w,z.h)
 }
 function background(g){g.drawImage(base,0,0,1024,768);for(let z of state)if(z.frame!==4)patch(g,z)}
 function foreground(g,a){
  if(!atlas||a.air||a.jump||a.flying||a.bridge)return
  g.save();g.beginPath();g.rect(a.x-a.w/2,a.y-a.h*.44,a.w,a.h*.44);g.clip()
  for(let z of state)if(z.type>=2&&z.y+z.h*.9>=a.y&&z.y<a.y&&z.x<a.x+a.w/2&&z.x+z.w>a.x-a.w/2)patch(g,z)
  g.restore()
 }
 return {state,update,reset,setBackground,background,foreground}
}