/* fx_elements.js — 元素特效共用模組（老師 12-11「迷宮的攻擊特效，追加各種屬性元素的特色和常見表現」）
 * 不綁任何遊戲變數：只吃畫布 ctx、世界座標、狀態物件、品質等級。迷宮(canvas)直接畫；答題對戰／荒島(DOM)之後疊一張透明 canvas 再呼叫同一套。
 * API
 *   FXE.setQ(q)                       品質 0 全效果／1 省電／2 最省（同迷宮 MZQ）
 *   FXE.hit(el,x,y,opt)               命中特效(一次性粒子)：el = 'thunder'|'fire'|'ice'（第一批）；其他屬性回傳 false 讓呼叫端用原本的火花
 *   FXE.chain(pts,opt)                閃電鏈：pts=[{x,y},...] 依序每段延遲 opt.gap(預設 .08 秒) 畫鋸齒閃電
 *   FXE.status(ctx,st,b,t)            持續狀態畫在身上：st 狀態物件(burn/slow/freeze/para)、b={x,y(腳底),h(身高),w(寬)}、t 秒
 *   FXE.step(dt) / FXE.draw(ctx)      粒子更新／繪製（自己管上限）
 *   FXE.clear()                       清空
 */
(function(){
 const CAP=[240,120,50],CHN=[6,4,3];let Q=0;const P=[],C=[];
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function add(o){if(P.length>=CAP[Q])P.shift();P.push(o)}
 function setQ(q){Q=Math.max(0,Math.min(2,q|0))}
 function hit(el,x,y,opt){opt=opt||{};const k=opt.big?1.5:1;
  if(el==='fire'){const n=Math.round([10,6,3][Q]*k);for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(60,170)*k;add({k:'em',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:-40,t:0,l:rnd(.35,.6),r:rnd(2,3.6),c:Math.random()<.5?'#ffb030':'#ff6a1a'})}
   add({k:'rg',x,y,t:0,l:.32,r0:8,r1:38*k,c:'255,130,40'});return true}
  if(el==='ice'){const n=Math.round([9,6,3][Q]*k);for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(70,160)*k;add({k:'sh',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,g:260,t:0,l:rnd(.35,.55),r:rnd(3,6),a:rnd(0,6.283),va:rnd(-8,8)})}
   add({k:'rg',x,y,t:0,l:.3,r0:6,r1:34*k,c:'190,235,255'});if(Q<2)add({k:'mist',x,y,t:0,l:.5,r:26*k});return true}
  if(el==='thunder'){const n=Math.round([7,5,3][Q]*k);for(let i=0;i<n;i++){const a=rnd(0,6.283),r=rnd(14,32)*k;add({k:'zap',x,y,a,r,t:0,l:rnd(.12,.22)})}
   add({k:'fl',x,y,t:0,l:.14,r:30*k});return true}
  return false}
 function chain(pts,opt){opt=opt||{};const gap=opt.gap==null?.08:opt.gap;for(let i=0;i+1<pts.length;i++){if(C.length>=CHN[Q]*3)C.shift();C.push({a:pts[i],b:pts[i+1],d:i*gap,t:0,l:opt.life||.24,w:Math.max(1.5,(opt.w||5)-i),al:Math.max(.45,1-i*.18),sd:Math.random()*1e4})}}
 function jag(ctx,a,b,sd,amp){const n=7;ctx.beginPath();ctx.moveTo(a.x,a.y);for(let i=1;i<n;i++){const t=i/n,s=Math.sin(sd+i*12.9898)*43758.5453;const j=(s-Math.floor(s)-.5)*2*amp;const nx=-(b.y-a.y),ny=b.x-a.x,L=Math.hypot(nx,ny)||1;ctx.lineTo(a.x+(b.x-a.x)*t+nx/L*j,a.y+(b.y-a.y)*t+ny/L*j)}ctx.lineTo(b.x,b.y);ctx.stroke()}
 function step(dt){for(const p of P){p.t+=dt;if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;p.vx*=Math.pow(.2,dt)}if(p.va)p.a+=p.va*dt}
  for(let i=P.length-1;i>=0;i--)if(P[i].t>=P[i].l)P.splice(i,1);
  for(const c of C)c.t+=dt;for(let i=C.length-1;i>=0;i--)if(C[i].t>=C[i].d+C[i].l)C.splice(i,1)}
 function draw(ctx){if(!P.length&&!C.length)return;ctx.save();
  for(const c of C){if(c.t<c.d)continue;const p=(c.t-c.d)/c.l,al=c.al*(1-p*p);ctx.lineCap='round';ctx.lineJoin='round';const sd=c.sd+Math.floor(c.t*30);
   if(Q===0){ctx.globalAlpha=al*.35;ctx.strokeStyle='#ffe95a';ctx.lineWidth=c.w*3.2;jag(ctx,c.a,c.b,sd,16)}
   ctx.globalAlpha=al;ctx.strokeStyle='#ffe95a';ctx.lineWidth=c.w;jag(ctx,c.a,c.b,sd,16);
   if(Q<2){ctx.strokeStyle='#fffbe0';ctx.lineWidth=Math.max(1,c.w*.4);jag(ctx,c.a,c.b,sd,16)}}
  for(const p of P){const q=p.t/p.l;ctx.globalAlpha=Math.max(0,1-q);
   if(p.k==='em'){ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1-q*.5),0,7);ctx.fill()}
   else if(p.k==='sh'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle='#eaf8ff';ctx.strokeStyle='#8fd0ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-p.r);ctx.lineTo(p.r*.45,0);ctx.lineTo(0,p.r);ctx.lineTo(-p.r*.45,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
   else if(p.k==='rg'){ctx.strokeStyle='rgba('+p.c+','+(1-q)+')';ctx.lineWidth=4*(1-q)+1;ctx.beginPath();ctx.arc(p.x,p.y,p.r0+(p.r1-p.r0)*Math.sqrt(q),0,7);ctx.stroke()}
   else if(p.k==='mist'){ctx.globalAlpha=.35*(1-q);ctx.fillStyle='#e8f6ff';ctx.beginPath();ctx.arc(p.x,p.y-q*10,p.r*(1+q),0,7);ctx.fill()}
   else if(p.k==='zap'){ctx.strokeStyle='#fff6a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y);const m=p.r*.5;ctx.lineTo(p.x+Math.cos(p.a+.5)*m,p.y+Math.sin(p.a+.5)*m);ctx.lineTo(p.x+Math.cos(p.a)*p.r,p.y+Math.sin(p.a)*p.r);ctx.stroke()}
   else if(p.k==='fl'){ctx.globalAlpha=.55*(1-q);ctx.fillStyle='#fffbd0';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}}
  ctx.restore()}
 /* ── 持續狀態：用時間算形狀，不存粒子，數量依品質 ── */
 function flame(ctx,x,y,s,ph){const f=.75+.25*Math.sin(ph*9),h=s*2.2*f;ctx.fillStyle='rgba(255,110,25,.85)';ctx.beginPath();ctx.moveTo(x-s*.6,y);ctx.quadraticCurveTo(x-s*.7,y-h*.5,x+Math.sin(ph*5)*s*.3,y-h);ctx.quadraticCurveTo(x+s*.7,y-h*.5,x+s*.6,y);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,225,110,.95)';ctx.beginPath();ctx.moveTo(x-s*.28,y);ctx.quadraticCurveTo(x-s*.3,y-h*.3,x,y-h*.55);ctx.quadraticCurveTo(x+s*.3,y-h*.3,x+s*.28,y);ctx.closePath();ctx.fill()}
 function status(ctx,st,b,t){if(!st)return;const w=b.w||b.h*.6,h=b.h,x=b.x,y=b.y;ctx.save();
  if(st.burn){const n=Math.min(3,st.burn.n||1),cnt=[4+n*2,2+n,1+n][Q];
   ctx.globalAlpha=.16+.04*n;ctx.fillStyle='#ff6a1a';ctx.beginPath();ctx.ellipse(x,y-h*.45,w*.5,h*.5,0,0,7);ctx.fill();ctx.globalAlpha=1;
   for(let i=0;i<cnt;i++){const u=(i*.618+.13)%1,ph=t+i*1.7,fx=x+(u-.5)*w*.85,fy=y-h*(.12+((i*.37)%1)*.62)+Math.sin(ph*3)*2;flame(ctx,fx,fy,4+n*1.4,ph)}
   if(Q<2)for(let i=0;i<3+n;i++){const ph=(t*.9+i*.31)%1,ex=x+Math.sin(i*7.1+t)*w*.4,ey=y-h*.5-ph*h*.7;ctx.globalAlpha=1-ph;ctx.fillStyle='#ffc040';ctx.beginPath();ctx.arc(ex,ey,1.8,0,7);ctx.fill()}
   ctx.globalAlpha=1}
  if(st.slow||st.freeze){const fr=!!st.freeze;
   const g=ctx.createLinearGradient(0,y-h*.5,0,y);g.addColorStop(0,'rgba(220,240,255,0)');g.addColorStop(1,fr?'rgba(225,245,255,.55)':'rgba(225,245,255,.5)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y-h*.25,w*.46,h*.28,0,0,7);ctx.fill();
   ctx.fillStyle='rgba(235,248,255,.8)';ctx.strokeStyle='rgba(150,210,255,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,w*.62,w*.2,0,0,7);ctx.fill();ctx.stroke();
   const sp=[9,6,4][Q];for(let i=0;i<sp;i++){const u=(i+.5)/sp,sx=x+(u-.5)*w*1.1,sh=(6+((i*5.3)%1)*9)*(fr?1.4:1);ctx.fillStyle='rgba(240,250,255,.95)';ctx.beginPath();ctx.moveTo(sx-3.5,y+1);ctx.lineTo(sx,y-sh);ctx.lineTo(sx+3.5,y+1);ctx.closePath();ctx.fill();ctx.stroke()}
   if(Q<2&&!fr)for(let i=0;i<3;i++){const ph=(t*.6+i*.33)%1;ctx.globalAlpha=(1-ph)*.8;ctx.fillStyle='#dff4ff';const sx=x+Math.sin(i*4.3+t)*w*.35,sy=y-ph*h*.5;ctx.beginPath();ctx.moveTo(sx,sy-3);ctx.lineTo(sx+2,sy);ctx.lineTo(sx,sy+3);ctx.lineTo(sx-2,sy);ctx.closePath();ctx.fill()}
   ctx.globalAlpha=1;
   if(fr){ctx.fillStyle='rgba(170,225,255,.38)';ctx.strokeStyle='rgba(235,250,255,.95)';ctx.lineWidth=2.5;const bw=w*1.05,bh=h*1.05;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-bw/2,y-bh,bw,bh,8);else ctx.rect(x-bw/2,y-bh,bw,bh);ctx.fill();ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-bw*.32,y-bh*.85);ctx.lineTo(x-bw*.12,y-bh*.6);ctx.stroke()}}
  if(st.para){const n=[3,2,1][Q];ctx.strokeStyle='#fff15a';ctx.lineWidth=2;for(let i=0;i<n;i++){const k=Math.floor(t*4)+i*17,a=(Math.sin(k*12.9)*43758.5)%1,bx=x+(a-.5)*w,by=y-h*(.25+Math.abs((Math.sin(k*7.3)*1e3)%1)*.6);ctx.beginPath();ctx.moveTo(bx-6,by-5);ctx.lineTo(bx,by);ctx.lineTo(bx-3,by+2);ctx.lineTo(bx+6,by+7);ctx.stroke()}}
  ctx.restore()}
 function clear(){P.length=0;C.length=0}
 window.FXE={setQ,hit,chain,status,step,draw,clear,get n(){return P.length+C.length}};
})();
