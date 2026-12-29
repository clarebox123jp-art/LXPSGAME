/* ★ lxfs_refine.js：全螢幕爆發繪製器「九種圖層改畫」共用唯一一份（主遊戲 skill_fx.js 與荒島 minigame_index.html 都套這份）
   來源：Codex fxMerge 12-22（bossViews/sync/transfer.patch 的 refineBurst），老師 12-22 核准套用。
   改畫圖層：spikes、meteor(僅 rock)、glyphs(僅 🔨/📌)、beam、bolt、rocks、rain、smoke(僅 #d8e0ff)、streaks。
   只替換繪圖，不改技能時序、判定與數值；本檔載入失敗或瀏覽器不支援新語法時，自動沿用原本畫法。 */
(function(root){
function refineBurst(engine){
 if(!engine||engine.refined)return;
 const {L,W,H,bell,env,ease,lerp,rgba}=engine,old={...L};
 function glow(g,x,y,r,c,a,core){const prev=g.globalAlpha;engine.glow(g,x,y,r,c,a*prev,core);g.globalAlpha=prev}
 function face(g,color,...p){g.fillStyle=color;g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.closePath();g.fill()}
 function fade(g,x,y,X,Y,...colors){const f=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f}
 L.spikes=(o,R)=>{
 const rain=o.color==='#a00018',n=rain?35:o.n||14;
 const shards=Array.from({length:n},(_,i)=>({x:W*(i+.7*R())/n,h:235+R()*312,w:36+R()*48,tilt:(R()-.5)*.55,delay:(o.t0||0)+R()*(rain?.86:.45),y:H*(.73+.24*R())}))
 return (g,t)=>shards.forEach(({x,h,w,tilt,delay,y},i)=>{
 const u=(t-delay)/(rain?.5:o.life||1.9);if(u<=0||u>=1)return;
 g.save();g.translate(x,y);g.globalAlpha=env(u,.08,.3);
 if(rain){
 g.translate(170*(1-u),-H*(1-u*u));g.rotate(.19);g.globalCompositeOperation='lighter';
 const a=[0,0],b=[0,-h];face(g,fade(g,0,0,0,-h,'#ff3847','#fa00239a','#d4002700'),a,[-w*.32,-42],b,[w*.24,-73]);
 face(g,fade(g,0,0,0,-h*.57,'#fff8ce','#ff224400'),a,[-6,-45],[0,-h*.57],[6,-46]);glow(g,0,-22,67,'#ff1f30',.52)
 }else{
 const z=h*ease(Math.min(1,u/.22));g.rotate(tilt);glow(g,0,-z*.38,w*2.6,'#53dfff',.28);
 const tip=[-.15*w,-z],a=[-.76*w,-.63*z],b=[-.26*w,-.83*z],c=[.53*w,-.73*z],d=[.81*w,-.54*z];
 const glass=(c1,c2)=>fade(g,0,-z,0,0,c1,c2,'#468cf600');
 face(g,glass('#fcffff','#97eaffdb'),a,b,[-w*.21,0],[-w*.62,0]);face(g,glass('#ddffff','#198cdbbd'),b,c,[w*.27,0],[-w*.21,0]);face(g,glass('#6aa6e3','#2845a4ae'),c,d,[w*.62,0],[w*.27,0]);
 face(g,'#e6ffffe6',a,tip,b);face(g,'#adfaffce',b,tip,c);face(g,'#5fc6ffcd',tip,d,c);
 face(g,'#ffffffbc',a,tip,[a[0]+6,a[1]]);face(g,'#ffffffc4',b,[b[0]+5,b[1]],[-w*.24,-.13*z]);
 const v=(u*2+i*.37)%1;glow(g,b[0],-z*(.22+.61*v),26,'#ebfeff',Math.sin(v*Math.PI),true);
 for(let j=0;j<4;j++){const f=(v+j*.215)%1;glow(g,w*Math.sin(j*4+i)*(1+f),-z*f,9,'#c3ffff',Math.sin(f*Math.PI),true)}
 }g.restore()
 })
 }
 function glow(g,x,y,r,c,a,core){const prev=g.globalAlpha;engine.glow(g,x,y,r,c,a*prev,core);g.globalAlpha=prev}
 function facets(g,r,rot,light,dark){
 const pts=Array.from({length:9},(_,i)=>{let a=i*Math.PI*2/9,b=r*(.68+.12*Math.sin(7.7*i+rot));return [b*Math.cos(a),b*Math.sin(a)]});
 const core=[-.17*r,-.24*r];face(g,dark,...pts);
 pts.forEach((p,i)=>{const q=pts[(i+1)%9],a=i*.698+rot,l=.5-.48*Math.sin(a+.7);face(g,fade(g,...core,...p,light,dark),core,p,q);face(g,'rgba(255,204,128,'+l*.58+')',core,p,q);if(l>.66)face(g,'#ffe09dad',p,q,[p[0]*.89,p[1]*.89])});
 face(g,'#41243372',pts[2],pts[4],core,pts[0])
 }
 L.meteor=(o,R)=>{
 if(!o.rock)return old.meteor(o,R);
 const items=Array.from({length:o.n||1},(_,i)=>{const a=o.ang??1,d=o.dist||1500;return {x:Array.isArray(o.tx)?o.tx[i%o.tx.length]:o.tx??W*.5,y:o.ty??H*.75,dx:d*Math.cos(a),dy:d*Math.sin(a),r:lerp(...(o.size||[60,110]),R()),start:(o.t0||0)+(o.gap!=null?i*o.gap:R()*(o.n>1?.45:0))}})
 return (g,t)=>items.forEach(({x,y,dx,dy,r,start})=>{
 const u=(t-start)/(o.fly||.5);if(u<0||u>1)return;
 g.save();g.translate(x-dx*(1-u*u),y-dy*(1-u*u));g.rotate(Math.atan2(dy,dx)-Math.PI/2);g.globalCompositeOperation='lighter';
 for(let i=0;i<19;i++){let v=(i/19+u*1.6)%1,b=Math.sin(i*13)*r*.53*(1-v),z=-v*r*3.2;glow(g,b,z,r*(.52-.41*v),i%2?'#ff5a15':'#ffbb46',.38*(1-v));face(g,'#ffcc72ab',[b,z],[b+5,z+11],[b+Math.sin(i)*18,z-46*(1-v)])}
 glow(g,0,0,r*1.36,o.color,.74);g.globalCompositeOperation='source-over';g.rotate(u*1.75);facets(g,r,u*1.75,...o.rock);g.restore()
 })
 }
 L.glyphs=(o,R)=>{
 if(!['🔨','📌'].includes(o.kinds?.[0]))return old.glyphs(o,R);
 const hammer=o.kinds[0]==='🔨',X=Array.from({length:o.n},()=>[R(),R(),R()]);
 return(g,t)=>X.forEach(([a,b,c])=>{
 const u=(t-(o.t0||0)-(hammer?0:a*.7))/(hammer?1.2-o.t0:.73);if(u<0||u>1.15)return;
 const z=Math.min(1,u);g.save();g.globalAlpha=Math.min(1,(1.15-u)/.15);g.translate(hammer?W*.5:W*(.19+b*.62),hammer?-300+H*1.05*z*z:H*(1.16*z-.12));g.rotate(hammer?-.95*(1-z)+.08:.15*(c-.5));
 if(!hammer){face(g,fade(g,0,0,0,-230,'#ffc666cc','#ffe09500'),[-8,0],[0,-230],[8,0]);face(g,'#fcf3dc',[-6,-40],[6,-40],[0,22]);face(g,'#697397',[6,-40],[0,-40],[0,22]);g.fillStyle='#ffc253';g.fillRect(-12,-44,24,7)}
 else{
 glow(g,0,0,440,'#ffad4d',.35);
 const metal=fade(g,0,-105,0,100,'#ffebbc','#92a7c4','#354560','#1f263d','#b58353'),gold=fade(g,0,-112,0,112,'#fffcd0','#eea847','#8a4218','#fede89');
 g.fillStyle=fade(g,-25,0,25,0,'#452437','#c26d34','#472436');g.fillRect(-25,-560,50,565);
 face(g,metal,[-235,-73],[-195,-104],[194,-104],[235,-73],[235,68],[202,100],[-202,100],[-235,68]);
 face(g,'#fff2caab',[-235,-73],[-195,-104],[194,-104],[235,-73]);
 for(let s of [-1,1]){g.fillStyle=gold;g.fillRect(s*177-16,-111,32,222);g.fillRect(s*68-6,-104,12,204)}
 face(g,gold,[0,-80],[63,0],[0,82],[-63,0]);face(g,'#68281e',[0,-57],[42,0],[0,57],[-42,0]);face(g,'#ffdb78',[0,-50],[14,0],[0,48],[-14,0])
 }g.restore()
 })
 }
const easeIn=u=>u*u;
L.beam = function(o){
  return function(g, t){
    var lt = t - (o.t0 || 0), d = o.dur || 1; if(lt < 0 || lt > d) return;
    var u = lt / d, w = (o.w || 160) * (u < 0.15 ? ease(u / 0.15) : 1) * (1 - easeIn((u - 0.6) / 0.4) * (u > 0.6 ? 1 : 0));
    var x = o.x != null ? o.x : W / 2, top = o.top != null ? o.top : -50, bot = o.bot != null ? o.bot : H + 50;
    var len = (bot - top) * (o.grow ? ease(u / 0.2) : 1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, top); if(o.ang) g.rotate(o.ang);
    var a = o.alpha || 1, flick = 0.85 + 0.15 * Math.sin(lt * 40);
    [[2.4, 0.25, o.color], [1.2, 0.55, o.color], [0.45, 0.95, '#ffffff']].forEach(function(s){
      var gr = g.createLinearGradient(-w * s[0] / 2, 0, w * s[0] / 2, 0);
      gr.addColorStop(0, rgba(s[2], 0)); gr.addColorStop(0.5, rgba(s[2], s[1] * a * flick)); gr.addColorStop(1, rgba(s[2], 0));
      g.fillStyle = gr; const b=w*s[0]*.5;
      g.globalAlpha=.74;
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-b,len*.085,-b,len*.78,0,len);g.bezierCurveTo(b,len*.78,b,len*.085,0,0);g.fill();
    });
    g.restore();
  };
};

L.bolt = function(o, R){
  var bolts = [], i, n = o.n || 6;
  for(i = 0; i < n; i++){
    var x = o.xs ? o.xs[i % o.xs.length] : lerp(o.xr ? o.xr[0] : 200, o.xr ? o.xr[1] : W - 200, R());
    var ty = o.ty != null ? o.ty : lerp(H * 0.55, H * 0.85, R());
    var pts = [[x + (R() - 0.5) * 200, -40]], segs = 14, j;
    for(j = 1; j <= segs; j++){ var yy = lerp(-40, ty, j / segs); pts.push([lerp(pts[0][0], x, j / segs) + (R() - 0.5) * 90, yy]); }
    var br = []; for(j = 3; j < segs - 2; j += 3){ if(R() < 0.6){ var b = [pts[j]], bx = pts[j][0], by = pts[j][1], dirx = R() < 0.5 ? -1 : 1; for(var m = 1; m < 5; m++){ bx += dirx * (20 + R() * 50); by += 30 + R() * 40; b.push([bx, by]); } br.push(b); } }
    bolts.push({ pts:pts, br:br, t0:(o.t0 || 0) + (o.gap != null ? o.gap * i : R() * (o.stagger || 0.6)), x:x, ty:ty });
  }
  function path(g,p){
    const b=g.lineWidth*.6;g.fillStyle=g.strokeStyle;g.beginPath();
    for(let j=0;j<p.length;j++)g.lineTo(p[j][0]-b*(1-j/(p.length-1)),p[j][1]);
    for(let j=p.length-1;j>=0;j--)g.lineTo(p[j][0]+b*(1-j/(p.length-1)),p[j][1]);
    g.closePath();g.fill()
  }
  return function(g, t){
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    for(var i = 0; i < bolts.length; i++){
      var b = bolts[i], lt = t - b.t0, d = o.life || 0.35; if(lt < 0 || lt > d) continue;
      var a = (1 - lt / d) * (Math.floor(lt * 30) % 2 ? 1 : 0.6);
      /* 主幹越往下越細，分岔和再分岔都收成尖點 */
      var T = root.FXE && root.FXE.taper;
      if(T && !b.sh){ b.sh = [34, 14, 5].map(function(w0){ var w = w0 * (o.thick || 1) * 1.35, P = T(b.pts, w * 0.55, 0, T(b.pts, w)); b.br.forEach(function(q, qi){ T(q, w * 0.62, 0, P); for(var z = 1; z < 4; z++){ var c = q[z], dx = q[z + 1][0] - c[0], dy = q[z + 1][1] - c[1], sd = (z + qi) % 2 ? 1 : -1; T([c, [c[0] + dx * 0.5 - sd * dy * 0.7, c[1] + dy * 0.6 + sd * dx * 0.5], [c[0] + dx * 0.7 - sd * dy * 1.5, c[1] + dy * 1.5 + sd * dx * 0.6]], w * 0.34, 0, P); } }); return P; }); }
      if(b.sh) [[0.18, o.color], [0.5, o.color], [1, '#ffffff']].forEach(function(s, k){ g.fillStyle = rgba(s[1], s[0] * a); g.fill(b.sh[k]); });
      else [[34, 0.18, o.color], [14, 0.5, o.color], [5, 1, '#ffffff']].forEach(function(s){ g.strokeStyle = rgba(s[2], s[1] * a); g.lineWidth = s[0] * (o.thick || 1); path(g, b.pts); g.lineWidth = s[0] * 0.5 * (o.thick || 1); b.br.forEach(function(q){ path(g, q); }); });
      glow(g, b.x, b.ty, 220 * (o.thick || 1), o.color, a * 0.46, true);
    }
    g.restore();
  };
};
L.rocks = function(o, R){
  var K = [], i, n = o.n || 20;
  for(i = 0; i < n; i++){
    var pts = [], m = 6 + Math.floor(R() * 4), j, rr = lerp(o.size ? o.size[0] : 20, o.size ? o.size[1] : 70, R());
    for(j = 0; j < m; j++){ var an = j / m * Math.PI * 2, q = rr * lerp(0.65, 1.1, R()); pts.push([Math.cos(an) * q, Math.sin(an) * q]); }
    var ang = (o.dir != null ? o.dir : -Math.PI / 2) + (R() - 0.5) * (o.spread != null ? o.spread : 1.4), sp = lerp(o.speed ? o.speed[0] : 600, o.speed ? o.speed[1] : 1400, R());
    K.push({ pts:pts, r:rr, x0:o.area ? lerp(o.area[0], o.area[2], R()) : (o.x != null ? o.x : W / 2) + (R() - 0.5) * (o.jitter || 300), y0:o.area ? lerp(o.area[1], o.area[3], R()) : (o.y != null ? o.y : H * 0.8),
      vx:Math.cos(ang) * sp, vy:Math.sin(ang) * sp, rot:R() * 6, vr:(R() - 0.5) * 8, t0:(o.t0 || 0) + R() * (o.stagger || 0.3), life:lerp(0.9, 1.6, R()) * (o.lifeK || 1) });
  }
  return function(g, t){
    for(var i = 0; i < K.length; i++){
      var k = K[i], lt = t - k.t0; if(lt < 0 || lt > k.life) continue;
      var x = k.x0 + k.vx * lt, y = k.y0 + k.vy * lt + 0.5 * (o.gravity != null ? o.gravity : 2200) * lt * lt, a = env(lt / k.life, 0.05, 0.25);
      if(o.hot) glow(g, x, y, k.r * 2.6, o.hot, a * 0.6);
      g.save(); g.translate(x, y); g.rotate(k.rot + k.vr * lt); g.globalAlpha = a;
      facets(g,k.r,k.rot,o.light||'#c79664',o.dark||'#362338');
      g.restore()
    }
  }
};
L.rain=(o,R)=>{
 const drops=Array.from({length:o.n||160},()=>[R()*(W+500)-240,R()*H,1800+R()*800,47+R()*73]);
 return(g,t)=>{const lt=t-(o.t0||0),u=lt/(o.dur||2);if(u<=0||u>=1)return;
 g.save();g.fillStyle=rgba(o.color||'#ceeaff',(o.alpha||.5)*env(u,.1,.25));g.beginPath();
 for(const [sx,sy,sp,l] of drops){const y=(sy+sp*lt)%(H+160)-20,x=sx-y*.18;g.moveTo(x-2,y);g.lineTo(x+l*.18,y-l);g.lineTo(x+2,y);g.closePath()}g.fill();g.restore()}
}
L.smoke=(o,R)=>{
 if(o.colors?.[0]!=='#d8e0ff')return old.smoke(o,R);
 const bank=Array.from({length:32},(_,i)=>[R()*W,R()*H,R()*1.28,160+R()*290,o.colors[i%3]]);
 return(g,t)=>{g.save();for(const [x,y,start,size,color] of bank){let u=(t-start)/1.32;if(u<=0||u>=1)continue;
 const r=size*(.44+u),a=env(u,.25,.55),p=3.9*u+x*.03;
 glow(g,x+u*195,y-u*93+Math.cos(p)*50,r,color,a*.17);   /* ★ hq/mainfx 霧團不透明度降四成:32 團疊起來不再把戰場蓋成一片白 */
 glow(g,x+u*195+Math.sin(p)*r*.47,y-u*126+Math.cos(p)*r*.41,r*.61,color,a*.2)
 }g.restore()}
}
L.streaks = function(o, R){
  var n = o.n || 60, S = [], i; for(i = 0; i < n; i++) S.push({ y:R() * H, a:R() * 6.283, l:lerp(200, 700, R()), w:lerp(2, 7, R()), sp:lerp(1500, 3500, R()), t0:(o.t0 || 0) + R() * (o.stagger || 1), c:o.colors[Math.floor(R()*o.colors.length)] });
  return function(g, t){
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for(var i = 0; i < S.length; i++){
      var s = S[i], lt = t - s.t0, d = o.life || 0.45; if(lt < 0 || lt > d) continue;
      var a = (o.alpha || 0.8) * bell(lt / d), x1, y1, x2, y2;
      if(o.radial){ var r = lerp(1300, 120, lt / d); x1 = W / 2 + Math.cos(s.a) * r; y1 = H / 2 + Math.sin(s.a) * r; x2 = W / 2 + Math.cos(s.a) * (r + s.l); y2 = H / 2 + Math.sin(s.a) * (r + s.l); }
      else { var x = (o.rtl ? W + 200 - s.sp * lt : -200 + s.sp * lt); x1 = x; y1 = s.y; x2 = x + (o.rtl ? s.l : -s.l); y2 = s.y; }
      const ang=Math.atan2(y2-y1,x2-x1),dx=Math.sin(ang)*s.w*.63,dy=-Math.cos(ang)*s.w*.63;
      face(g,rgba(s.c,a),[x1,y1],[x1+(x2-x1)*.16+dx,y1+(y2-y1)*.16+dy],[x2,y2],[x1+(x2-x1)*.16-dx,y1+(y2-y1)*.16-dy]);
    }
    g.restore();
  };
};
engine.refined=true
}
root.LXFS_REFINE=refineBurst;
try{if(root.LXFS)refineBurst(root.LXFS)}catch(e){}
})(typeof window!=='undefined'?window:this);
