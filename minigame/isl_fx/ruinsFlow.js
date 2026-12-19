(function(root){
'use strict'
const grass=[[[1426,667],[1439,681],[1455,691],[1468,676],[1479,677],[1465,694],[1490,693],[1478,701],[1453,699],[1433,696]],
[[1390,963],[1406,956],[1420,958],[1429,948],[1430,967],[1444,955],[1458,960],[1440,976],[1417,978],[1396,975]],
[[151,1054],[163,1042],[181,1051],[180,1036],[199,1050],[225,1035],[217,1057],[241,1054],[228,1065],[181,1064]],
[[1718,1198],[1749,1193],[1737,1179],[1755,1186],[1766,1167],[1768,1196],[1777,1181],[1774,1203],[1740,1204]],
[[680,1351],[696,1368],[706,1356],[702,1340],[718,1355],[738,1341],[731,1364],[743,1365],[719,1370],[694,1373]]]
const water=[
[[149,54],[194,55],[205,156],[159,168]],
[[130,187],[204,164],[243,159],[240,192],[294,203],[299,221],[258,240],[237,277],[203,291],[142,276],[101,273],[83,239],[130,225]],
[[3,358],[81,320],[141,321],[210,301],[241,287],[294,304],[275,338],[227,358],[223,388],[162,379],[94,441],[5,456]],
[[1,1215],[61,1214],[93,1201],[118,1233],[176,1240],[238,1262],[265,1311],[261,1357],[218,1379],[182,1346],[151,1323],[118,1336],[81,1360],[2,1392]],
[[2,1402],[42,1395],[83,1428],[147,1456],[207,1432],[214,1464],[172,1498],[162,1533],[1,1533]]]
function shape(points){const p=new Path2D();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p}
function mount(cv,img,key,opt={}){
 if(!/^ruins(_night)?$/.test(key)||img.naturalWidth!==2048||img.naturalHeight!==1536)throw Error('ruins: expected decoded 2048 × 1536 background')
 const g=cv.getContext('2d'),night=key==='ruins_night',rm=matchMedia('(prefers-reduced-motion: reduce)')
 cv.width=2048;cv.height=1536;cv.style.pointerEvents='none'
 const leaves=grass.map(pts=>{const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]);return {p:shape(pts),x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}})
 const pools=water.map(shape),clip=(p,draw)=>{g.save();g.clip(p);draw();g.restore()}
 let low=!!opt.low,wind=1,still=false,dead=false,timer=0
 function clear(){g.clearRect(0,0,323,472);g.clearRect(0,1190,285,346);for(const {x,y,w,h} of leaves)g.clearRect(x-1,y-1,w+2,h+2)}
 function paint(t){
 if(dead)return
 clear();if(still||rm.matches)return
 if(wind)leaves.forEach(({p,x,y,w,h},i)=>clip(p,()=>{
 const gust=wind*(1.95*Math.sin(t*1.74-i*.6)+.58*Math.sin(t*3.4+i))
 for(let j=0;j<h-3;j+=3){const a=1-j/h;g.globalAlpha=Math.min(1,3*a)*Math.min(1,(j+2)/6);g.drawImage(img,x+gust*a*a,y+j,w,3,x,y+j,w,3)}
 }))
 pools.forEach((p,i)=>clip(p,()=>{
 if(!i){
 for(let x=146;x<207;x+=5){const dy=3*Math.sin(t*6+x*.31)
 g.globalAlpha=.58;g.drawImage(img,x,51+dy,5,121,x,51,5,121)}
 for(let j=0;j<19;j++){const v=(t*(.69+j%4*.06)+j*.618)%1
 g.fillStyle='rgba(207,250,255,'+(.35*Math.sin(v*Math.PI))+')';g.fillRect(151+j*2.15+v*9,54+v*108,1.6,9+j%4*3)}
 return}
 const y0=[0,159,285,1200,1395][i],y1=[0,293,458,1395,1536][i],w=i<3?305:270
 g.globalAlpha=.72
 for(let y=y0;y<y1;y+=4){const d=Math.sin(y*.093-t*2.3)+.45*Math.cos(y*.19+t*1.7)
 g.drawImage(img,0,y+d,w,4,1.45*d,y,w,4)}
 g.lineCap='round'
 for(let j=0;j<(low?10:21);j++){
 let u=(t*.36+j*.618)%1,x=12+(j*109+i*43)%263+u*14,y=y0+((j*67+13)%(y1-y0))+u*6
 g.globalAlpha=Math.sin(u*Math.PI)**2*(night?.36:.52)
 g.strokeStyle=night?'#8ad8ff':'#ebffff';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+6,y+2,x+9+j%8,y-1);g.stroke()
 }
 if(i===1){for(let j=0;j<3;j++){let v=(t*.51+j/3)%1;g.strokeStyle='#d9faff';g.globalAlpha=.46*Math.sin(v*Math.PI);g.lineWidth=2;g.beginPath();g.ellipse(184,179,26+v*66,8+v*46,-.1,.34,2.77);g.stroke()}}
 }))
 }
 function tick(){clearTimeout(timer);if(dead||document.hidden)return;paint(performance.now()/1000);if(!still&&!rm.matches)timer=setTimeout(tick,low?150:75)}
 function set(o={}){if(dead)return;if('low'in o)low=!!o.low;if('wind'in o)wind=Math.max(0,Math.min(1.5,o.wind));if('still'in o)still=!!o.still;tick()}
 function destroy(){dead=true;clearTimeout(timer);document.removeEventListener('visibilitychange',tick);rm.removeEventListener('change',tick);clear()}
 if(!opt.manual){document.addEventListener('visibilitychange',tick);rm.addEventListener('change',tick);tick()}
 return {paint,set,destroy}
}
root.IslandRuinsFlow=Object.freeze({mount})
})(window)
