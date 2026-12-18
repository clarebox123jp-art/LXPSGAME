;(()=>{'use strict';const defs={"grass":[[406,1058,35,21,10],[458,1081,35,21,9]],"grass_night":[[406,1058,35,21,10],[458,1081,35,21,9]],"grass_wetland":[[406,1058,35,21,10],[458,1081,35,21,9],[996,337,36,20,4],[1058,375,35,20,4],[1042,441,36,21,4],[1081,458,36,21,4],[1041,472,30,18,4],[1240,807,39,22,4],[1276,825,33,19,4],[1222,840,34,19,4],[1180,850,35,20,4],[1505,975,35,19,4],[1663,1010,38,22,4],[1712,1026,39,21,4]],"jungle_swamp":[[729,180,136,73,8],[1870,204,132,70,8],[1426,450,113,62,8],[190,1270,170,93,8],[1458,1344,183,99,8],[487,1388,113,63,8],[1671,1450,98,55,8]]};function create(key,atlas){if(!Object.hasOwn(defs,key)||!atlas) return null;const w=defs[key].reduce((n,o)=>n+2*o[2]+4,0),h=Math.max(...defs[key].map(o=>4*o[3]+8));if((atlas.naturalWidth??atlas.width)!==w||(atlas.naturalHeight??atlas.height)!==h)return null;
let off=0,items=defs[key].map(([x,y,a,b,d])=>{let o={x,y,a,b,d,u:0,v:0,X:0,Y:0,off};off+=2*a+4;return o})
function step(actors=[],dt=.033,still=false){
let active=false;dt=Math.min(.04,Math.max(0,dt))
for(let o of items){let tx=0,ty=0;
for(let p of actors){if(p.air||p.bridge||p.flying||p.jump||p.grounded===false)continue;
let x=(o.x-p.x)/(o.a+24),y=(o.y-p.y)/(o.b+18),r=Math.hypot(x,y);if(r>=1)continue;
let f=o.d*Math.min(1,(1-r)*2);tx+=f*(r?x/r:1);ty+=f*(r?y/r:0)*.67}
for(let [k,v,T] of [['X','u',tx],['Y','v',ty]]){let target=Math.max(-o.d,Math.min(o.d,T));o[v]+=(200*(target-o[k])-18*o[v])*dt;o[k]+=o[v]*dt;if(still||(!target&&Math.abs(o[k])+Math.abs(o[v])<.18))o[k]=o[v]=0;active ||= !!(o[k]||o[v])}}
return active}
function draw(g,waterOnly=false){for(let layer=0;layer<(waterOnly?1:2);layer++)for(let o of items){let dx=Math.round(o.X),dy=Math.round(o.Y);if(!waterOnly&&!dx&&!dy)continue;let w=2*o.a+1,h=2*o.b+1;g.drawImage(atlas,o.off,layer*h/2,w,h,o.x-o.a+layer*dx,o.y-o.b+layer*dy,w,h)}}
return {items,step,draw}}
;globalThis.IslandPads6=Object.freeze({create,keys:Object.freeze(Object.keys(defs))});})();
