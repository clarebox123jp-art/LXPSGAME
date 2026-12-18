(function(root){
const data={}
function add(k,type,z,top,wall,entry=''){
const [w,h]=k.startsWith('tea')?[520,347]:k.startsWith('desert')?[220,220]:[390,330]
const poly=s=>s.split(' ').map((n,i)=>+n/(i%2?h:w))
;(data[k]??=[]).push({type,z,top:poly(top),wall:poly(wall),entry:entry?entry.split('|').map(poly):[]})}
function bridge(k,z,...p){add(k,'bridge',z,...p)}
const spans={"s04":[[[566,461,657,454],[578,516,674,506],[591,566,690,555],[604,641,712,630]]],"s03":[[[582,647,654,658],[548,660,621,674],[525,687,599,699],[517,722,580,736]]],"s08":[[[220,260,273,240],[267,280,319,260],[311,298,350,279],[331,320,379,301]],[[480,211,534,199],[508,235,566,222],[536,257,594,245],[550,280,608,265]],[[164,442,198,484],[233,416,284,456],[293,388,339,428],[324,380,372,411]],[[746,334,791,316],[789,367,844,347],[827,398,880,375]],[[567,513,605,472],[613,530,636,480],[671,542,680,489],[718,542,733,488],[767,535,765,482],[807,521,794,472],[860,498,823,461]],[[414,645,493,623],[439,686,520,657],[469,728,559,700],[511,781,606,742]]]}
for(let [key,sections] of Object.entries(spans))sections.forEach((rows,i)=>{
const norm=points=>points.flatMap(([x,y])=>[x/1021,y/864])
let L=rows.map(r=>r.slice(0,2)),R=rows.map(r=>r.slice(2)),top=norm(L.concat([...R].reverse()))
function offset(a,b,len){let x=a[0]-b[0],y=a[1]-b[1],d=Math.hypot(x,y);return [a[0]+x*len/d,a[1]+y*len/d]}
function side(a,b){return norm(a.concat(a.map((p,j)=>offset(p,b[j],7)).reverse()))}
let entry=[0,L.length-1].map(j=>{let n=j?j-1:1;return norm([offset(L[j],L[n],10),offset(R[j],R[n],10),offset(R[j],R[n],-12),offset(L[j],L[n],-12)])})
;(data[key]??=[]).push({type:'bridge',z:({s03:[.42],s04:[.28],s08:[.24,.26,.25,.22,.31,.32]})[key][i],top,wall:side(L,R),otherWall:side(R,L),entry})
})
bridge('tea_day',.38,'40 274 66 262 89 261 113 269 86 276 66 289','40 274 66 289 86 276 113 269 113 281 87 288 68 298 40 282','37 271 45 269 70 285 65 292|86 259 114 266 114 273 83 265')
bridge('desert3',.95,'50 138 124 87 180 51 191 64 131 103 61 153','61 153 131 103 191 64 189 78 130 115 60 164','46 138 55 133 66 149 60 157|175 54 182 46 196 64 186 69')
bridge('desert5',.42,'0 56 52 32 59 46 0 74','0 74 59 46 57 54 0 83','0 56 6 53 6 71 0 75|46 34 53 29 62 48 53 51')
bridge('desert8',.78,'68 150 95 138 117 117 126 125 101 148 76 160','76 160 101 148 126 125 126 131 102 154 76 166','65 149 74 146 81 158 74 163|113 121 117 114 130 125 124 130')
bridge('desert8',.78,'128 89 151 76 167 56 175 64 157 85 135 98','135 98 157 85 175 64 175 71 159 92 135 104','124 89 131 86 139 97 132 101|163 59 167 53 179 64 172 69')
function rock(k,x,y,w,h,z){let p=a=>a.map((v,i)=>i%2?y+v*h:x+v*w).join(' ');add(k,'rock',z,p([-1,0,-.55,-.71,.24,-1,.9,-.48,1,.07,.45,.39,-.53,.32]),p([-1,0,-.53,.32,.45,.39,1,.07,.84,.72,.21,1,-.62,.84]))}
for(let [k,list] of Object.entries({tea_day:[[77,303,12,7],[89,326,12,8],[128,293,13,7],[145,290,12,7],[207,298,13,8],[215,317,13,6],[198,328,13,6]]}))for(let a of list)rock(k,...a,.36)
// Native artwork coordinates. Main exposed rocks only.
const rocks={s03:[[249,265,22,15],[266,195,19,12],[248,693,29,21],[146,742,18,13],[383,661,15,12],[415,659,16,12],[445,653,12,10],[455,709,17,9],[666,687,13,10],[740,681,20,13],[774,714,15,10],[642,770,21,14]],s04:[[541,302,12,14],[560,367,13,8],[540,420,23,15],[505,545,16,12],[555,534,13,12],[527,628,20,11],[715,525,22,15],[749,513,17,14],[790,495,24,21],[742,620,15,11]],s08:[[435,236,16,9],[658,249,17,14],[94,395,24,32],[493,310,18,17],[632,337,15,10],[401,456,17,12],[375,520,21,14],[604,573,29,21],[637,639,19,11],[699,726,31,20]]}
for(let [k,list] of Object.entries(rocks))for(let [x,y,w,h] of list)rock(k,x*390/1021,y*330/864,w*390/1021,h*330/864,Math.round((.18+h*.012)*100)/100)
for(let [k,x,y,w,h] of [['s03',80,186,10,7],['s03',299,241,9,6],['s04',82,185,10,7],['s08',51,237,14,8],['s08',72,231,12,8],['s08',145,261,10,7]])rock(k,x,y,w,h,.36)
data.tea_night=data.tea_day
function contains(p,u,v){let hit=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>v)!=(p[j+1]>v)&&u<(p[j]-p[i])*(v-p[i+1])/(p[j+1]-p[i+1])+p[i])hit=!hit;return hit}
function surface(key,u,v){for(let s of data[key]||[]){let part=s.entry.some(p=>contains(p,u,v))?'entry':contains(s.top,u,v)?'top':(contains(s.wall,u,v)||s.otherWall&&contains(s.otherWall,u,v))?'wall':'';if(part)return {...s,part}}return null}
function contact(key,u,v,z=0,prev=null){let s=surface(key,u,v);if(!s)return null;let pass=s.part==='entry'||z>=s.z||prev?.top===s.top&&prev.part!=='wall'&&s.part==='top';return {s,blocked:!pass,canLand:s.part!=='wall'&&pass,floor:s.part==='entry'?0:s.z}}
root.MzSurface={data,surface,contact}
})(globalThis)