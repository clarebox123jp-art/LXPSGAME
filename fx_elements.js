/* fx_elements.js — 元素特效共用模組（老師 12-11「迷宮的攻擊特效，追加各種屬性元素的特色和常見表現」）
 * 不綁任何遊戲變數：只吃畫布 ctx、世界座標、狀態物件、品質等級。迷宮(canvas)直接畫；答題對戰／荒島(DOM)之後疊一張透明 canvas 再呼叫同一套。
 * API
 *   FXE.setQ(q)                       品質 0 全效果／1 省電／2 最省（同迷宮 MZQ）
 *   FXE.hit(el,x,y,opt)               命中特效(一次性粒子)：el = thunder/fire/ice(第一批)、water/grass/earth/wind/light/dark(第二批)；不認得的回傳 false 讓呼叫端用原本的火花
 *   FXE.chain(pts,opt)                閃電鏈：pts=[{x,y},...] 依序每段延遲 opt.gap(預設 .08 秒) 畫鋸齒閃電
 *   FXE.status(ctx,st,b,t)            持續狀態畫在身上：st 狀態物件(burn/slow/freeze/para/wet/poison/root/stun/blind/vuln/magic)、b={x,y(腳底),h(身高),w(寬),top(頭頂離腳底 px) 可省略}、t 秒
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
  /* ── 第二批：水草土風光暗 ── */
  if(el==='water'){const n=Math.round([10,6,3][Q]*k);for(let i=0;i<n;i++){const a=rnd(3.4,6.0),v=rnd(80,170)*k;add({k:'dr',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:420,t:0,l:rnd(.35,.55),r:rnd(2.2,3.8)})}
   add({k:'rg',x,y,t:0,l:.3,r0:6,r1:32*k,c:'110,180,255'});return true}
  if(el==='grass'){const n=Math.round([8,5,3][Q]*k);for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(50,130)*k;add({k:'lf',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,g:60,t:0,l:rnd(.45,.7),r:rnd(4,6.5),a:rnd(0,6.283),va:rnd(-9,9)})}
   add({k:'rg',x,y,t:0,l:.3,r0:6,r1:30*k,c:'120,230,90'});return true}
  if(el==='earth'){const n=Math.round([8,5,3][Q]*k);const gy=y+(opt.foot||24);for(let i=0;i<n;i++){const a=rnd(3.5,5.9),v=rnd(90,180)*k;add({k:'rk',x:x+rnd(-14,14),y:gy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:520,t:0,l:rnd(.4,.6),r:rnd(3,5.5),a:rnd(0,6.283),va:rnd(-6,6)})}
   add({k:'ck',x,y:gy,t:0,l:.55,r:30*k,sd:Math.random()*99});return true}
  if(el==='wind'){const n=[3,2,1][Q];for(let i=0;i<n;i++)add({k:'arc',x,y:y+rnd(-10,10),t:0,l:.32,r:16+i*9,a:rnd(0,6.283),d:opt.dir||1});
   if(Q<2)for(let i=0;i<4;i++)add({k:'ln',x:x-(opt.dir||1)*rnd(10,40),y:y+rnd(-22,18),t:0,l:.25,len:rnd(18,34),d:opt.dir||1});return true}
  if(el==='light'){add({k:'cr',x,y,t:0,l:.34,r:26*k});const n=[6,4,2][Q];for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(40,110);add({k:'st',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:rnd(.35,.55),r:rnd(3,5)})}return true}
  if(el==='dark'){const n=Math.round([10,6,3][Q]*k);for(let i=0;i<n;i++){const a=rnd(0,6.283),r=rnd(26,44)*k;add({k:'in',x,y,a,r,t:0,l:rnd(.28,.4),s:rnd(3,5)})}
   if(Q<2)add({k:'sm',x,y,t:0,l:.45,r:24*k});return true}
  return false}
 function chain(pts,opt){opt=opt||{};const gap=opt.gap==null?.08:opt.gap;for(let i=0;i+1<pts.length;i++){if(C.length>=CHN[Q]*3)C.shift();C.push({a:pts[i],b:pts[i+1],d:i*gap,t:0,l:opt.life||.24,w:Math.max(1.5,(opt.w||5)-i),cl:opt.col==='fire'?['#ff8a2a','#ffe0a0']:['#ffe95a','#fffbe0'],al:Math.max(.45,1-i*.18),sd:Math.random()*1e4})}}
 function jag(ctx,a,b,sd,amp){const n=7;ctx.beginPath();ctx.moveTo(a.x,a.y);for(let i=1;i<n;i++){const t=i/n,s=Math.sin(sd+i*12.9898)*43758.5453;const j=(s-Math.floor(s)-.5)*2*amp;const nx=-(b.y-a.y),ny=b.x-a.x,L=Math.hypot(nx,ny)||1;ctx.lineTo(a.x+(b.x-a.x)*t+nx/L*j,a.y+(b.y-a.y)*t+ny/L*j)}ctx.lineTo(b.x,b.y);ctx.stroke()}
 function step(dt){for(const p of P){p.t+=dt;if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;p.vx*=Math.pow(.2,dt)}if(p.va)p.a+=p.va*dt}
  for(let i=P.length-1;i>=0;i--)if(P[i].t>=P[i].l)P.splice(i,1);
  for(const c of C)c.t+=dt;for(let i=C.length-1;i>=0;i--)if(C[i].t>=C[i].d+C[i].l)C.splice(i,1)}
 function draw(ctx){if(!P.length&&!C.length)return;ctx.save();
  for(const c of C){if(c.t<c.d)continue;const p=(c.t-c.d)/c.l,al=c.al*(1-p*p);ctx.lineCap='round';ctx.lineJoin='round';const sd=c.sd+Math.floor(c.t*30);
   if(Q===0){ctx.globalAlpha=al*.35;ctx.strokeStyle=c.cl[0];ctx.lineWidth=c.w*3.2;jag(ctx,c.a,c.b,sd,16)}
   ctx.globalAlpha=al;ctx.strokeStyle=c.cl[0];ctx.lineWidth=c.w;jag(ctx,c.a,c.b,sd,16);
   if(Q<2){ctx.strokeStyle=c.cl[1];ctx.lineWidth=Math.max(1,c.w*.4);jag(ctx,c.a,c.b,sd,16)}}
  for(const p of P){const q=p.t/p.l;ctx.globalAlpha=Math.max(0,1-q);
   if(p.k==='em'){ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1-q*.5),0,7);ctx.fill()}
   else if(p.k==='sh'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle='#eaf8ff';ctx.strokeStyle='#8fd0ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-p.r);ctx.lineTo(p.r*.45,0);ctx.lineTo(0,p.r);ctx.lineTo(-p.r*.45,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
   else if(p.k==='rg'){ctx.strokeStyle='rgba('+p.c+','+(1-q)+')';ctx.lineWidth=4*(1-q)+1;ctx.beginPath();ctx.arc(p.x,p.y,p.r0+(p.r1-p.r0)*Math.sqrt(q),0,7);ctx.stroke()}
   else if(p.k==='mist'){ctx.globalAlpha=.35*(1-q);ctx.fillStyle='#e8f6ff';ctx.beginPath();ctx.arc(p.x,p.y-q*10,p.r*(1+q),0,7);ctx.fill()}
   else if(p.k==='zap'){ctx.strokeStyle='#fff6a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y);const m=p.r*.5;ctx.lineTo(p.x+Math.cos(p.a+.5)*m,p.y+Math.sin(p.a+.5)*m);ctx.lineTo(p.x+Math.cos(p.a)*p.r,p.y+Math.sin(p.a)*p.r);ctx.stroke()}
   else if(p.k==='fl'){ctx.globalAlpha=.55*(1-q);ctx.fillStyle='#fffbd0';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}
   else if(p.k==='dr'){ctx.fillStyle='#8cc8ff';ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*.7,p.r,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(p.x-p.r*.25,p.y-p.r*.3,p.r*.28,0,7);ctx.fill()}
   else if(p.k==='lf'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=q<.5?'#7fe05a':'#4fb03a';ctx.beginPath();ctx.ellipse(0,0,p.r,p.r*.45,0,0,7);ctx.fill();ctx.strokeStyle='rgba(30,90,20,.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-p.r,0);ctx.lineTo(p.r,0);ctx.stroke();ctx.restore()}
   else if(p.k==='rk'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle='#a07a50';ctx.strokeStyle='#5a4028';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-p.r,p.r*.6);ctx.lineTo(-p.r*.4,-p.r);ctx.lineTo(p.r*.8,-p.r*.5);ctx.lineTo(p.r,p.r*.7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
   else if(p.k==='ck'){ctx.strokeStyle='rgba(70,45,25,'+(1-q)+')';ctx.lineWidth=2.5;for(let i=0;i<5;i++){const a=p.sd+i*1.257;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+Math.cos(a)*p.r*.5,p.y+Math.sin(a)*p.r*.22);ctx.lineTo(p.x+Math.cos(a+.25)*p.r,p.y+Math.sin(a+.25)*p.r*.4);ctx.stroke()}}
   else if(p.k==='arc'){ctx.strokeStyle='rgba(210,255,230,'+(1-q)+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*(1+q),p.r*.5*(1+q),0,p.a+q*8*p.d,p.a+q*8*p.d+3.6);ctx.stroke()}
   else if(p.k==='ln'){ctx.strokeStyle='rgba(225,255,235,.9)';ctx.lineWidth=2;const ox=p.d*q*40;ctx.beginPath();ctx.moveTo(p.x+ox,p.y);ctx.lineTo(p.x+ox-p.d*p.len,p.y);ctx.stroke()}
   else if(p.k==='cr'){const r=p.r*(.6+q*.8);ctx.fillStyle='rgba(255,250,200,'+(1-q)+')';ctx.beginPath();ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x+r*.14,p.y-r*.14);ctx.lineTo(p.x+r,p.y);ctx.lineTo(p.x+r*.14,p.y+r*.14);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-r*.14,p.y+r*.14);ctx.lineTo(p.x-r,p.y);ctx.lineTo(p.x-r*.14,p.y-r*.14);ctx.closePath();ctx.fill()}
   else if(p.k==='st'){ctx.fillStyle='#fff6c0';const r=p.r;ctx.beginPath();ctx.moveTo(p.x,p.y-r);ctx.lineTo(p.x+r*.35,p.y);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-r*.35,p.y);ctx.closePath();ctx.fill()}
   else if(p.k==='in'){const r=p.r*(1-q);ctx.fillStyle='rgba(150,70,230,.9)';ctx.beginPath();ctx.arc(p.x+Math.cos(p.a+q*3)*r,p.y+Math.sin(p.a+q*3)*r*.7,p.s*(1-q*.5),0,7);ctx.fill()}
   else if(p.k==='sm'){ctx.globalAlpha=.45*(1-q);ctx.fillStyle='#3a1260';ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.6+q),0,7);ctx.fill()}}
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
  /* ★ 老師 12-12 九項調整：緩速＝腳下往下流的風線(不再是冰山)；冰凍＝八角冰晶；中毒泡泡縮小；暈眩＝頭上兩顆拖尾星星交叉轉；
     失明＝頭頂墨鏡；易傷＝裂開的盾牌；魔封＝頭頂白色交叉膠布。*/
  const fw=Math.max(7,w*.3),hy=y-(b.top!==undefined?b.top:h*1.1),two=st.blind&&st.magic;   /* ★ 老師 12-12 再改：墨鏡和膠布不對臉了，一律放頭頂上(b.top＝頭頂離腳底的高度 px，可省略)；兩個同時有就左右並排 */
  if(st.slow&&!st.freeze){const n=[7,5,3][Q];ctx.lineCap='round';ctx.strokeStyle='rgba(200,240,255,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,w*.6,w*.18,0,0,7);ctx.stroke();
   for(let i=0;i<n;i++){const u=(i+.5)/n,ph=(t*1.1+((i*.618)%1))%1,sx=x+(u-.5)*w*1.15+Math.sin(ph*6.28+i)*1.5,top=y-h*.46,sy=top+ph*h*.48,len=Math.max(8,h*.2);
    ctx.globalAlpha=Math.sin(ph*Math.PI)*.9;ctx.strokeStyle=i%2?'#ffffff':'#aee4ff';ctx.lineWidth=i%2?2.4:1.8;ctx.beginPath();ctx.moveTo(sx,sy-len);ctx.quadraticCurveTo(sx+2,sy-len*.5,sx,sy);ctx.stroke()}
   ctx.globalAlpha=1}
  if(st.freeze){ctx.fillStyle='rgba(235,248,255,.8)';ctx.strokeStyle='rgba(150,210,255,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,w*.62,w*.2,0,0,7);ctx.fill();ctx.stroke();
   const sp=[9,6,4][Q];for(let i=0;i<sp;i++){const u=(i+.5)/sp,sx=x+(u-.5)*w*1.1,sh=(6+((i*5.3)%1)*9)*1.4;ctx.fillStyle='rgba(240,250,255,.95)';ctx.beginPath();ctx.moveTo(sx-3.5,y+1);ctx.lineTo(sx,y-sh);ctx.lineTo(sx+3.5,y+1);ctx.closePath();ctx.fill();ctx.stroke()}
   const bw=w*1.15,bh=h*1.2,c=Math.min(bw,bh)*.28,x0=x-bw/2,x1=x+bw/2,y0=y-bh,y1=y+2;
   ctx.fillStyle='rgba(170,225,255,.38)';ctx.strokeStyle='rgba(235,250,255,.95)';ctx.lineWidth=2.5;ctx.lineJoin='miter';ctx.beginPath();ctx.moveTo(x0+c,y0);ctx.lineTo(x1-c,y0);ctx.lineTo(x1,y0+c);ctx.lineTo(x1,y1-c);ctx.lineTo(x1-c,y1);ctx.lineTo(x0+c,y1);ctx.lineTo(x0,y1-c);ctx.lineTo(x0,y0+c);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x0+c,y0);ctx.lineTo(x0+c*1.5,y0+c*1.4);ctx.lineTo(x0,y0+c);ctx.moveTo(x0+c*1.5,y0+c*1.4);ctx.lineTo(x0+c*1.2,y1-c*1.3);ctx.lineTo(x0,y1-c);ctx.moveTo(x0+c*1.2,y1-c*1.3);ctx.lineTo(x0+c,y1);ctx.moveTo(x1-c,y0);ctx.lineTo(x1-c*1.3,y0+c*1.2);ctx.lineTo(x1,y0+c);ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-bw*.2,y-bh*.8);ctx.lineTo(x-bw*.05,y-bh*.62);ctx.stroke()}
  if(st.wet){ctx.fillStyle='rgba(90,160,255,.32)';ctx.strokeStyle='rgba(170,215,255,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,w*.6,w*.18,0,0,7);ctx.fill();ctx.stroke();
   const n=[4,3,2][Q];for(let i=0;i<n;i++){const ph=(t*1.1+i/n)%1,dx=x+(((i*.618)%1)-.5)*w*.8,dy=y-h*(.75-ph*.7);ctx.globalAlpha=1-ph*.6;ctx.fillStyle='#8cc8ff';ctx.beginPath();ctx.moveTo(dx,dy-4);ctx.quadraticCurveTo(dx+3,dy,dx,dy+3);ctx.quadraticCurveTo(dx-3,dy,dx,dy-4);ctx.fill()}ctx.globalAlpha=1}
  if(st.poison){const n=[5,3,2][Q];for(let i=0;i<n;i++){const ph=(t*.8+i/n)%1,bx=x+Math.sin(i*5.1+t*1.5)*w*.3,by=y-h*(.55+ph*.6),r=1.4+((i*3.7)%1)*1.6+ph*1;ctx.globalAlpha=ph>.85?(1-ph)*6:1;ctx.strokeStyle='#9dff6a';ctx.lineWidth=1.3;ctx.fillStyle='rgba(90,200,60,.35)';ctx.beginPath();ctx.arc(bx,by,r,0,7);ctx.fill();ctx.stroke()}ctx.globalAlpha=1}
  if(st.root){ctx.strokeStyle='#3f8f2a';ctx.lineWidth=3.5;ctx.lineCap='round';const n=[4,3,2][Q];for(let i=0;i<n;i++){const sx=x+((i+.5)/n-.5)*w*.9,sw=Math.sin(t*2+i)*2;ctx.beginPath();ctx.moveTo(sx,y+2);ctx.quadraticCurveTo(sx+8+sw,y-h*.15,sx-2,y-h*.3);ctx.stroke();ctx.fillStyle='#6fd04a';ctx.beginPath();ctx.ellipse(sx+4,y-h*.17,4,2,-.6,0,7);ctx.fill()}
   ctx.strokeStyle='rgba(90,200,70,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,w*.6,w*.18,0,0,7);ctx.stroke()}
  if(st.stun){const cy=hy-5-((st.blind||st.magic)?10:0),rx=Math.max(9,w*.42),ry=3.2;
   for(let k=0;k<2;k++){const dir=k?-1:1,tilt=k?-.5:.5,ct=Math.cos(tilt),sn=Math.sin(tilt),a0=t*5.2*dir+k*3.14;
    const pt=a=>{const px=Math.cos(a)*rx,py=Math.sin(a)*ry;return [x+px*ct-py*sn,cy+px*sn+py*ct]};
    const m=[7,5,3][Q];for(let j=m;j>=1;j--){const [qx,qy]=pt(a0-dir*j*.2);ctx.globalAlpha=.55*(1-j/(m+1));ctx.fillStyle=k?'#fff3a0':'#ffd84a';ctx.beginPath();ctx.arc(qx,qy,2.6*(1-j/(m+2)),0,7);ctx.fill()}
    const [sx,sy]=pt(a0);ctx.globalAlpha=1;ctx.fillStyle=k?'#fff3a0':'#ffd84a';ctx.strokeStyle='#b8860b';ctx.lineWidth=.8;ctx.beginPath();for(let q=0;q<10;q++){const a=q*.6283-1.5708+t*3*dir,r=q%2?2:4.6;ctx.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke()}
   ctx.globalAlpha=1}
  if(st.blind){const fx0=x-(two?fw*1.1:0),gy=hy,lw=fw*.52,lh=Math.max(3,fw*.36),gp=fw*.5;ctx.fillStyle='#15151c';ctx.strokeStyle='#000';ctx.lineWidth=1;
   for(const sd of [-1,1]){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(fx0+sd*gp-lw,gy-lh,lw*2,lh*2,lh*.7);else ctx.rect(fx0+sd*gp-lw,gy-lh,lw*2,lh*2);ctx.fill();ctx.stroke()}
   ctx.lineWidth=1.6;ctx.strokeStyle='#15151c';ctx.beginPath();ctx.moveTo(fx0-gp+lw,gy-lh*.4);ctx.lineTo(fx0+gp-lw,gy-lh*.4);ctx.moveTo(fx0-gp-lw,gy-lh*.4);ctx.lineTo(fx0-gp-lw-fw*.25,gy-lh*.9);ctx.moveTo(fx0+gp+lw,gy-lh*.4);ctx.lineTo(fx0+gp+lw+fw*.25,gy-lh*.9);ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;for(const sd of [-1,1]){ctx.beginPath();ctx.moveTo(fx0+sd*gp-lw*.6,gy+lh*.3);ctx.lineTo(fx0+sd*gp-lw*.1,gy-lh*.5);ctx.stroke()}}
  if(st.vuln){const sz=Math.max(7,w*.3),cx=x+w*.42,cy=y-h*.42+Math.sin(t*3)*1.2,gap=1.2+Math.abs(Math.sin(t*2.2))*1.6;
   const half=sd=>{ctx.save();ctx.translate(cx+sd*gap,cy);ctx.rotate(sd*.08);ctx.beginPath();ctx.moveTo(0,-sz);ctx.lineTo(sz*.25*sd,-sz*.55);ctx.lineTo(-sz*.2*sd,-sz*.1);ctx.lineTo(sz*.22*sd,sz*.35);ctx.lineTo(0,sz*1.05);ctx.quadraticCurveTo(sd*sz*.95,sz*.5,sd*sz*.9,-sz*.7);ctx.quadraticCurveTo(sd*sz*.45,-sz*.72,0,-sz);ctx.closePath();ctx.fillStyle=sd<0?'#8fa6c4':'#6f86a6';ctx.fill();ctx.strokeStyle='#2c3a50';ctx.lineWidth=1.3;ctx.stroke();ctx.restore()};
   ctx.globalAlpha=.95;half(-1);half(1);ctx.strokeStyle='#ff5a5a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cx,cy-sz);ctx.lineTo(cx+sz*.25,cy-sz*.55);ctx.lineTo(cx-sz*.2,cy-sz*.1);ctx.lineTo(cx+sz*.22,cy+sz*.35);ctx.lineTo(cx,cy+sz*1.05);ctx.stroke();ctx.globalAlpha=1}
  if(st.magic){const fx0=x+(two?fw*1.3:0),my_=hy,L=Math.max(5,fw*.62),tk=Math.max(2.2,fw*.2);ctx.fillStyle='#fdfdfd';ctx.strokeStyle='#8a8f98';ctx.lineWidth=.8;
   for(const a of [.6,-.6]){ctx.save();ctx.translate(fx0,my_);ctx.rotate(a);ctx.beginPath();if(ctx.roundRect)ctx.roundRect(-L,-tk/2,L*2,tk,tk*.3);else ctx.rect(-L,-tk/2,L*2,tk);ctx.fill();ctx.stroke();ctx.restore()}}
  if(st.para){const n=[3,2,1][Q];ctx.strokeStyle='#fff15a';ctx.lineWidth=2;for(let i=0;i<n;i++){const k=Math.floor(t*4)+i*17,a=(Math.sin(k*12.9)*43758.5)%1,bx=x+(a-.5)*w,by=y-h*(.25+Math.abs((Math.sin(k*7.3)*1e3)%1)*.6);ctx.beginPath();ctx.moveTo(bx-6,by-5);ctx.lineTo(bx,by);ctx.lineTo(bx-3,by+2);ctx.lineTo(bx+6,by+7);ctx.stroke()}}
  ctx.restore()}
 function clear(){P.length=0;C.length=0}
 /* ── 環境特效（老師 12-12「迷宮的水池區增加荒島水區的波光視覺特效。空中增加荒島的風吹草視覺特效」）──
  *  畫法照荒島 islAmb(minigame_index.html islAmbTick)：水面十字星光用 sin^6 一閃一閃＋隨風慢慢漂；空中是白色風紋＋細草＋飄葉。
  *  不綁遊戲：glints 只吃「水格清單」，wind 只吃「畫面矩形」與可選的 ok(x,y)(回傳 false 的位置不畫，例如地圖外的黑邊)。
  *  FXE.glints(ctx,cells,S,t,opt)  cells=[[格左上x,格左上y,顆數,亂數種子],...]、S 格子邊長、t 秒；opt.wind 風力倍數(預設 1)、opt.ok(x,y) 回傳 false 的位置不畫
  *  FXE.wind(ctx,dt,t,view,opt)    view={x,y,w,h} 世界座標的畫面範圍；opt.n 顆數、opt.wind 風力、opt.ok(x,y)
  *  FXE.ambClear()                 清空風的粒子(換關卡時) */
 const hs=(a,b)=>{let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)};
 function glints(ctx,cells,S,t,opt){if(!cells.length)return;const wind=(opt&&opt.wind)||1;ctx.save();ctx.strokeStyle='#ffffff';ctx.fillStyle='#ffffff';ctx.lineWidth=1.6;ctx.lineCap='round';
  for(const c of cells){const X=c[0],Y=c[1],n=c[2],sd=c[3]|0;for(let j=0;j<n;j++){const h=hs(sd,j+1),ph=(h%628)/100,sp=1.6+((h>>>10)%14)/10;let a=Math.sin(t*sp+ph);if(a<=.35)continue;a=a*a*a;a=a*a;
    const px=6+((h>>>4)%Math.max(1,S-12)),py=6+((h>>>14)%Math.max(1,S-12)),cx=X+(((px+t*9*wind)%S)+S)%S,cy=Y+py;if(opt&&opt.ok&&!opt.ok(cx,cy))continue;const len=(2.6+((h>>>20)%30)/10)*(.6+a)*(1+.3*(wind-1));
    ctx.globalAlpha=a*.95;ctx.beginPath();ctx.moveTo(cx-len,cy);ctx.lineTo(cx+len,cy);ctx.moveTo(cx,cy-len*.7);ctx.lineTo(cx,cy+len*.7);ctx.stroke();
    ctx.globalAlpha=a*.7;ctx.beginPath();ctx.arc(cx,cy,1.3,0,6.2832);ctx.fill()}}
  ctx.restore()}
 const A=[];
 function ambNew(w,h,first,wind){const r=Math.random(),t=r<.34?'wind':r<.6?'grass':'leaf';
  return {t,x:first?rnd(0,w):rnd(-90,-20),y:rnd(-20,h),vx:rnd(46,96)*wind*(t==='wind'?1.9:1),vy:rnd(6,22)*wind,ph:rnd(0,6.283),rot:rnd(0,6.283),sz:t==='wind'?rnd(34,64):t==='grass'?rnd(7,12):rnd(6,10),life:0,ttl:t==='wind'?rnd(1.1,2):rnd(5,9)}}
 function wind(ctx,dt,t,view,opt){opt=opt||{};const n=Math.max(0,opt.n|0),wd=opt.wind||1,w=view.w,h=view.h;
  while(A.length>n)A.pop();while(A.length<n)A.push(ambNew(w,h,true,wd));if(!n)return;
  ctx.save();ctx.lineCap='round';
  for(let i=0;i<A.length;i++){let p=A[i];p.life+=dt;p.x+=(p.vx+Math.sin(t*1.7+p.ph)*18)*dt;p.y+=(p.vy+Math.cos(t*1.3+p.ph)*14)*dt;p.rot+=dt*(1.5+wd);
   if(p.x>w+80||p.y>h+40||p.life>p.ttl){A[i]=ambNew(w,h,false,wd);continue}
   const X=view.x+p.x,Y=view.y+p.y;if(opt.ok&&!opt.ok(X,Y))continue;
   const a=Math.min(1,p.life*2,(p.ttl-p.life)*2);ctx.globalAlpha=a*(p.t==='wind'?.32:.8);
   if(p.t==='wind'){ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();const c=Math.cos(.15),s=Math.sin(.15),q=(u,v)=>[X+u*c-v*s,Y+u*s+v*c],p0=q(-p.sz/2,0),p1=q(-p.sz/6,-8*wd),p2=q(p.sz/6,8*wd),p3=q(p.sz/2,0);ctx.moveTo(p0[0],p0[1]);ctx.bezierCurveTo(p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]);ctx.stroke()}
   else if(p.t==='grass'){const c=Math.cos(p.rot)*p.sz/2,s=Math.sin(p.rot)*p.sz/2;ctx.strokeStyle='#a9d86e';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(X-c,Y-s);ctx.lineTo(X+c,Y+s);ctx.stroke()}
   else{ctx.fillStyle='#8fcf5a';ctx.beginPath();ctx.ellipse(X,Y,p.sz/2,p.sz/4,p.rot,0,6.2832);ctx.fill()}}
  ctx.restore()}
 function ambClear(){A.length=0}
 window.FXE={setQ,hit,chain,status,step,draw,clear,glints,wind,ambClear,get n(){return P.length+C.length}};
})();
