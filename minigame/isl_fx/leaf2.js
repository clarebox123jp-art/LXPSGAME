globalThis.IslandLeaves=(()=>{
const palm=[[36,48,8,6],[23,73,10,7],[38,91,8,11],[74,52,8,5],[120,17,9,5],[159,23,10,5],[115,46,12,7],[168,52,11,6],[150,65,6,9]]
const grove=[[26,22,24,18],[52,60,20,12],[111,12,18,10],[159,55,24,14],[139,88,26,16],[92,110,12,10]]
const sites={
beach:[45,12,palm,[70,117]],beach_flood:[45,12,palm,[70,117]],beach_night:[45,12,palm,[70,117]],
forest_fire:[93,50,[[43,58,12,12],[70,54,12,10],[72,94,18,13],[152,65,15,13],[159,102,18,10]],[73,136]],
forest_lush:[0,12,grove,[39,128]],forest_night:[0,12,grove,[39,128]],
grass_night:[166,53,[[76,54,15,8],[99,46,12,8],[178,63,11,10],[111,119,14,8]],[90,97]],
grass_wetland:[31,25,[[23,75,7,21],[41,68,5,18],[53,53,4,17],[72,88,4,11],[93,92,6,14],[112,107,5,11],[158,125,3,6]],[45,139]],
ice_taiga:[35,40,[[16,67,11,8],[29,110,14,9],[76,85,10,7],[141,50,10,7],[178,93,12,8]],[119,119]],
storm_colony:[94,37,[[137,22,5,4]],[69,56]],
storm_eye:[289,27,[[105,82,9,4],[131,75,11,5],[110,104,9,4]],[65,121]],
storm_moor:[194,109,[[96,86,10,5],[136,71,8,4],[169,83,15,6],[160,98,9,4]],[84,125]],
storm_reef:[72,58,[],[115,50]],
storm_wreck:[30,0,[[124,26,8,6],[167,37,12,6],[98,33,12,6],[105,61,12,6],[136,84,7,12],[165,84,6,10]],[129,132]]}
function prepare(id){
const [x,y,areas,pin]=sites[id],ox=Math.round(x*6.4),oy=Math.round(y*1536/180)
const patches=areas.map(([a,b,w,h])=>[ox+a,oy+b,w,h])
const rows=[]
for(let [a,b,w,h] of patches)for(let v=-h+1;v<h;v++){
let r=Math.floor(w*Math.sqrt(1-(v/h)**2));if(r<2)continue
for(let t=-r;t<r;t+=2)rows.push([a+t,b+v,Math.min(2,r-t),Math.min(3.2,w*.36)*(1-(v/h)**2)*(1-((t+.5)/r)**2),a*.018+b*.009])}
const cache=new Map();let lastImage;return {patches,pin:[ox+pin[0],oy+pin[1]],draw(g,img,ms,low=false){
if(!rows.length)return
if(lastImage!==img){cache.clear();lastImage=img} const key=Math.floor(ms/(low?160:83))%(low?24:48)+(low?0:24);if(cache.has(key)){g.drawImage(cache.get(key),ox,oy);return} const tile=document.createElement("canvas");tile.width=196;tile.height=144;const ctx=tile.getContext("2d");let s=(key-(low?0:24))*Math.PI*2/(low?24:48),phase,dx
for(let [x,y,w,f,p] of rows){if(p!==phase){phase=p;dx=Math.sin(s+p)+.24*Math.sin(s*2+p)}
let n=Math.round(f*dx);ctx.drawImage(img,x+n,y,w,1,x-ox,y-oy,w,1)} if(cache.size>=48)cache.delete(cache.keys().next().value);cache.set(key,tile);g.drawImage(tile,ox,oy)
}}
}
return {sites,prepare}
})()

