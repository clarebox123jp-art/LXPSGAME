import * as T from './three.module.js'
// Landmark coordinates are measured on a 340 x 288 proof of each painting.
// Each stair/bridge follows [top x,y, bottom x,y, width, steps, type].
export const rooms={
 s09:['杏花林',[],[],[]],
 s01:['竹林小徑',[],[[24,51,46,55,64],[269,36,65,54,78],[90,190,48,42,49],[191,142,22,26,35],[298,239,55,44,57],[36,254,61,57,59]],[[57,54,52],[233,126,64],[189,171,47],[88,212,67],[119,234,53],[270,56,48]]],
 s02:['茶園梯田',[[163,101,172,120,16,6],[103,82,101,94,15,4],[253,91,258,103,17,4]],[[96,52,93,62,36],[263,55,72,60,36],[158,83,36,38,25],[65,185,85,74,28],[260,199,76,55,28]],[]],
 s03:['山澗溪谷',[],[[251,87,68,59,49],[56,82,48,21,-10],[155,233,188,19,-11],[47,185,45,38,25]],[[57,112,40]]],
 s04:['霧瀑峽谷',[[130,58,148,93,24,10],[75,185,85,215,19,6],[110,224,132,246,23,6]],[[95,52,69,38,53],[240,52,62,37,58],[84,212,53,26,32],[69,195,26,17,21],[210,188,67,25,-10]],[[56,108,45],[287,105,49]]],
 s05:['古林遺跡',[[268,214,268,244,24,8],[231,76,217,100,19,6]],[[197,91,42,23,44],[287,82,54,34,38],[264,203,47,31,48],[42,69,48,52,43],[70,205,54,29,28]],[[52,105,41]]],
 s06:['土地公廟',[[153,96,145,119,19,6],[258,73,247,96,18,5],[202,114,191,134,19,5],[75,188,85,215,19,6],[110,224,132,246,23,6]],[[169,78,53,39,42],[268,86,55,48,43],[83,212,54,25,35],[68,195,25,17,22],[171,58,22,21,32]],[[271,122,36]]],
 s07:['古樹根洞',[[264,73,244,103,29,8]],[[273,74,57,40,46],[61,55,82,43,83],[42,120,43,30,39],[54,231,68,54,48],[278,240,57,31,-9],[196,9,57,26,38]],[]],
 s08:['蕈菇濕地',[],[[179,96,160,45,-9],[204,173,110,22,-9],[174,235,145,26,-12],[42,55,29,30,49],[290,56,37,32,56],[316,257,34,24,38],[27,256,30,27,44]],[]]
}
const W=624,H=528,U=W/340,ref=.79,sr=Math.sin(ref),cr=Math.cos(ref)
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp
function smooth(a,b,x){const v=clamp((x-a)/(b-a),0,1);return v*v*(3-2*v)}
// Limit terrain slope in BOTH axes so opposite views cannot fold a painted surface over itself.
const fields=new Map()
function relief(id,x,y){
 if(!rooms[id]){
  if(!id?.startsWith('desert'))return 0
  const n=+id.slice(6)
  // 地面以低振幅起伏，邊界和橋接處平順銜接，低角度點選仍可反投影。
  return n ? Math.sin(Math.PI*x/W)*Math.sin(Math.PI*y/H)*(8*Math.sin(x*.017+n)+6*Math.cos(y*.023+n*2)) : 0
 }
 const nx=53,ny=45
 let a=fields.get(id)
 if(!a){
  a=new Float32Array(nx*ny)
  for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++)a[j*nx+i]=rawHeight(id,i*12,j*12)
  for(let n=0;n<9;n++){
   const old=a.slice()
   for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const t=j*nx+i
    a[t]=.28*old[t]+.18*(old[t-1]+old[t+1]+old[t-nx]+old[t+nx])
   }
  }
  for(const dir of [1,-1,1,-1])for(let k=0;k<a.length;k++){
   const t=dir===1?k:a.length-1-k
   if(!(t%nx)||t%nx===nx-1||t<nx||t>=a.length-nx)continue
   const u=a[t-dir],v=a[t-dir*nx]
   a[t]=clamp(a[t],Math.max(u,v)-2.45,Math.min(u,v)+2.45)
  }
  fields.set(id,a)
 }
 const u=clamp(x/12,0,nx-1),v=clamp(y/12,0,ny-1),i=Math.min(nx-2,Math.floor(u)),j=Math.min(ny-2,Math.floor(v)),t=j*nx+i
 return mix(mix(a[t],a[t+1],u-i),mix(a[t+nx],a[t+nx+1],u-i),v-j)
}
function rawHeight(id,x,y){
 const u=x/U,v=y/U,entry=rooms[id]
 if(!entry)return 0
 const fade=smooth(0,34,Math.min(x,W-x,y,H-y))
 let h=2*Math.sin(u*.068)*Math.sin(v*.087)
 for(const [a,b,w,d,z] of entry[2]){
  const r=((u-a)/w)**2+((v-b)/d)**2
  if(r<1.45)h+=z*(1-smooth(.5,1.45,r))
 }
 for(const d of art[id]||[]){
  if(!d.attached||d.name==='竹叢')continue
  const a=(u-d.left-d.w*.5)/(d.w*.65),b=(v-d.top-d.h*.5)/(d.h*.7)
  h+=Math.min(24,d.h*.52)*(1-smooth(.12,1,a*a+b*b))
 }
 if(id==='s04'&&v<110)h+=49*(1-smooth(51,93,v))*smooth(0,33,u)*(1-smooth(274,312,u))
 return h*fade
}
// Painted silhouettes in the original 340 x 288 reference frame.
// Name, logical rise, foot centre, footing radii, polygon, optional clean ground sample.
const art={}
let sceneId
function put(name,rise,x,y,rx,ry,poly,patch){
 const pts=poly.split(' ').map(t=>t.split(',').map(Number))
 const xs=pts.map(t=>t[0]),ys=pts.map(t=>t[1])
 const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top
 ;(art[sceneId]??=[]).push({name,rise,x:x*U,y:y*H/288,rx:rx*U,ry:ry*U,pts,left,top,w,h,patch})
}
function row(x,y,w,s=0){
 const n=Math.max(2,Math.round(w/11))
 for(let i=0;i<n;i++){
  const t=(i+.5)/n
  bush((x+w*t)*3,(y-5+s*t)*3,1.65*w/n,15)
 }
}
function rock(x,y,r){
 const a=[[-1,0],[-.9,-.46],[-.4,-.9],[.29,-.82],[.7,-.42],[1,-.12],[.65,.04],[-.3,.1]]
 put('岩石',1,x,y,r,5,a.map(([u,v])=>[x+u*r,y+v*r]).join(' '))
}
sceneId='s01'
put('石燈籠',2,109,99,7,6,'100,99 101,92 106,89 106,80 102,78 104,74 99,71 106,66 109,61 112,65 119,70 114,74 115,79 111,81 112,89 117,92 117,98')
put('石燈籠',2,166,99,7,6,'158,99 158,93 163,89 163,81 159,79 161,74 157,70 163,66 166,60 169,65 176,70 171,74 173,78 169,81 169,89 174,93 174,99')
put('石柱',1,92,108,6,5,'85,106 85,99 88,97 88,92 84,88 91,82 98,86 96,92 95,100 100,103 98,108')
put('石柱',1,268,162,6,5,'261,161 264,154 262,146 267,141 274,145 272,154 275,162')
rock(196,226,10)
sceneId='s02'
// Each pair is one bush centre on a 1020 x 864 proof. No row shares a pivot.
const terraces=[
[15,12, "292,117 321,117 348,115 376,109 404,105 434,101"],
[16,13, "221,138 249,142 279,146 306,148 329,149 356,144 385,139 412,132 441,129 457,125"],
[17,14,"153,163 181,163 211,166 239,171 269,176 300,181 353,178 381,170 411,162 440,154"],
[18,14,"125,192 156,192 185,196 213,201 245,208 282,214 352,214 381,205"],
[17,14,"101,221 131,221 161,225 188,230 84,252 117,254 148,259 183,269 72,284 100,289 133,295"],
[16,13,"583,87 611,88 640,90 670,90 702,87 607,116 635,114 666,118 693,118 722,116 750,111 777,106"],
[17,14,"631,148 669,148 703,149 733,144 762,141 791,136 817,132 838,128 653,178 685,180 714,182 743,182 769,178 798,171 828,166 855,161 883,158"],
[19,16,"685,212 720,215 753,214 784,210 815,204 845,196 875,192 904,190 933,189 699,250 728,249 803,244 840,235 876,228 906,224 937,224 960,223"],
[17,14,"181,424 211,418 241,416 271,415 301,418 328,425 94,466 130,466 163,463 196,456 225,452 261,450 294,452 328,456 366,461"],
[18,15,"80,501 114,502 147,502 178,498 204,494 235,487 270,486 306,489 340,494 373,497 405,493 100,537 136,536 170,532 201,529 234,523 268,521 302,522 335,526 369,530"],
[20,17,"65,606 99,607 133,612 168,609 202,604 239,598 276,598 312,600 345,606 95,651 130,652 165,651 201,647 235,644 269,642 307,642 101,696 141,696 181,694 220,691 257,686 296,686 152,743 193,741 235,735 276,732 315,731"],
[18,15,"666,474 698,463 729,454 759,448 793,443 825,445 857,451 890,457 927,465 682,505 714,501 744,490 775,481 808,479 838,481 866,487 896,495 927,501 952,504 692,537 729,530 762,523 797,516 833,520 865,525 898,532 929,534"],
[20,17,"681,577 720,570 755,561 797,555 838,555 876,564 912,570 654,613 697,612 738,606 778,598 819,598 859,600 892,602 601,646 646,651 688,653 732,648 772,643 813,639 844,637 550,686 596,693 640,697 687,701 731,702 775,704"]
]
function bush(x,y,rx,ry){
 const pts=[]
 for(let i=0;i<28;i++){
  const a=i*Math.PI/14,r=1+.045*Math.sin(7*a+x)+.036*Math.cos(11*a+y)
  pts.push([(x+rx*Math.cos(a)*r)/3,(y+ry*Math.sin(a)*r)/3])
 }
 put('茶樹',1,x/3,(y+ry*.68)/3,rx*.87/3,ry*.72/3,pts.join(' '))
 const d=art[sceneId].at(-1)
 d.bush=true
 if(sceneId==='s03'&&d.y>=384)d.rise=0
 if(sceneId==='s02'&&x>492&&x<632&&y<265)d.rise=0
 if(x<99||x>921||y+ry*.68<95||y+ry*.68>770)d.rise=0
}
for(const [rx,ry,points] of terraces)for(const p of points.split(' ')){
 const [x,y]=p.split(',').map(Number)
 bush(x,y,rx+1.2,ry+.8)
}
put('茶亭',3,151,83,13,6,'130,64 136,59 150,53 162,48 166,52 174,62 170,65 170,79 165,81 153,84 149,87 143,85 142,87 138,88 134,87 133,85 129,85 127,83 127,76 130,74 135,75 135,65')
sceneId='s03'
rock(69,167,9);rock(138,60,8)
row(55,148,47,12);row(212,55,43,14);row(241,217,40,-14)
sceneId='s04'
rock(70,167,10);rock(82,94,9);rock(251,90,9)
sceneId='s05'
put('古林石拱門',3,85,64,16,6,'69,66 69,52 68,46 72,41 72,34 92,26 101,29 101,41 100,56 92,59 92,44 90,40 87,40 84,43 82,48 82,64 75,68',[133,46])
put('石柱',1,187,51,5,4,'183,51 184,35 189,34 191,51')
put('石柱',1,190,66,5,4,'185,66 186,55 193,55 195,66')
put('斷牆',2,222,68,19,5,'201,70 201,65 208,64 214,56 223,48 233,43 237,45 241,62 232,64 219,66 210,73',[189,40])
put('斷牆',2,271,63,14,4,'253,60 259,55 265,53 267,42 273,36 285,39 280,48 277,63 269,65',[189,40])
put('遺跡拱門',2,65,169,13,5,'51,168 52,145 57,140 69,142 77,149 78,170 73,169 71,152 59,147 58,167')
put('遺跡石牆',2,119,174,19,7,'94,173 97,151 104,144 125,149 139,172 128,178 120,161 107,157 103,172')
put('圍牆',2,51,209,32,6,'14,205 15,189 28,187 44,195 62,204 74,192 83,191 84,211 66,217 48,215 30,207')

put('石柱',2,83,230,6,5,'77,228 76,197 84,197 89,231')
rock(224,224,7)
sceneId='s06'
put('土地公廟屋頂',4,176,76,15,9,'157,56 161,53 165,47 163,38 172,43 185,45 191,42 191,50 197,53 193,56 193,71 182,82 161,77 161,58',[147,89])
function seat(x,y){
 put('石椅',1,x,y,7,4,[[x-8,y-6],[x+4,y-11],[x+8,y-9],[x+7,y-4],[x-4,y+1],[x-8,y-1]].join(' '))
}
seat(102,74);seat(96,84);seat(119,123);seat(192,93)
put('石獅子',1,107,117,6,5,'101,117 102,111 105,106 111,107 112,111 117,112 116,117 109,119')
put('石獅子',2,100,161,6,5,'92,161 94,155 98,152 96,149 100,146 104,150 104,155 107,160 103,164')
put('香爐',1,171,89,5,4,'160,85 160,78 164,76 169,78 169,83 167,88 163,88')
put('圍牆',1,52,84,21,5,'27,71 39,66 56,68 72,73 83,86 79,99 71,102 75,90 70,81 55,75 40,74 29,79')
rock(218,193,8);rock(71,163,8)
sceneId='s07'
put('拱形樹根',3,59,98,10,9,'36,82 49,64 61,51 89,44 111,46 130,57 135,79 122,86 109,84 103,65 89,64 76,75 66,92 61,100 52,92 55,75')
put('樹根右側',3,118,92,10,8,'116,92 118,90 120,92')
rock(136,86,11);rock(49,129,12);rock(229,89,9);rock(106,238,9)
sceneId='s08'
function cap(x,y,r){
 put('巨菇',2,x,y,r*.62,6,[[x-r*.26,y],[x-r*.19,y-r*1.25],[x-r,y-r*1.32],[x-r*.87,y-r*1.83],[x-r*.41,y-r*2.15],[x+r*.3,y-r*2.16],[x+r*.86,y-r*1.8],[x+r,y-r*1.4],[x+r*.28,y-r*1.22],[x+r*.31,y]].join(' '))
}
cap(47,70,20);cap(285,66,20);rock(240,87,10);rock(85,202,9);rock(33,141,13)
// Tall painted silhouettes that are scenery only. Preserve original gates, canopy and water rules.
function decor(id,name,x,y,points,patch){
 sceneId=id;put(name,0,x,y,1,1,points,patch)
 const d=art[id].at(-1);d.rx=d.w*U*.38;d.ry=Math.min(11,d.rx*.33)
}
decor('s01','竹叢',232,132,'211,122 208,109 211,102 205,96 212,89 212,80 224,84 231,76 235,84 248,83 245,88 256,95 251,100 260,108 250,108 252,121 244,135 220,135',[202,119])
decor('s01','竹叢',190,171,'175,165 169,149 174,143 168,139 181,137 179,132 187,133 193,126 197,133 206,134 203,140 211,144 203,150 205,161 198,173 184,175',[162,165])
decor('s01','竹叢',88,215,'55,201 58,177 52,173 63,168 62,157 77,159 85,151 95,158 108,154 105,161 120,162 114,171 131,179 119,184 122,199 108,215 83,220',[165,196])
decor('s01','竹叢',119,237,'100,227 99,209 92,202 100,191 111,192 118,181 123,190 136,187 138,195 146,198 141,207 145,221 131,238 111,241',[167,221])
decor('s02','茶園木桶',147,169,'141,159 148,157 152,160 151,168 143,171')
decor('s03','樹樁',138,64,'126,64 133,58 132,52 136,48 144,50 145,58 152,63 143,67 134,66')
decor('s03','倒木',261,260,'237,255 248,256 264,245 274,245 285,237 279,251 266,254 251,267 249,261')
decor('s04','瀑布上段',172,89,'154,46 180,47 185,55 188,72 196,80 188,88 173,92 157,88 147,80 157,73 161,61',[211,72])
decor('s04','瀑布下段',176,115,'163,91 182,92 184,101 189,109 184,116 167,117 160,111 166,104',[171,120])
decor('s04','倒木',263,240,'242,235 253,237 267,229 279,229 287,220 283,233 270,237 251,248 252,242')
decor('s05','水晶',193,104,'185,102 185,93 189,92 192,85 197,91 199,94 201,99 196,106')
decor('s05','水晶',112,179,'104,177 105,167 110,161 115,165 120,174 115,180')
decor('s05','倒塌石柱',310,173,'298,169 303,154 310,152 313,159 328,167 326,174 313,171 308,174')
decor('s06','廟前樹',136,79,'119,43 109,41 109,34 103,30 108,23 116,22 119,15 131,17 140,10 150,17 156,19 158,30 153,37 143,41 136,53 137,70 145,78 134,80 127,76 132,69 130,51',[111,56])
decor('s06','廟前樹',204,76,'201,73 202,58 196,48 190,41 186,32 191,24 199,23 204,15 213,17 220,23 228,22 235,34 228,42 217,43 207,54 205,68 211,76',[241,48])
decor('s06','神龕石碑',195,108,'190,105 192,100 192,96 196,96 199,101 201,105 196,109')
decor('s06','石碑',89,105,'85,105 86,98 89,96 92,99 92,105')
decor('s07','發光菇',251,48,'241,47 243,41 247,42 248,37 244,37 245,33 251,31 258,36 253,38 255,46')
decor('s07','發光菇',18,72,'10,69 12,63 17,62 14,57 19,54 24,57 22,63 26,67 22,72')
decor('s08','石柱',89,66,'82,66 84,49 81,46 87,42 95,45 92,50 93,66')
decor('s08','石柱',241,80,'235,80 237,55 240,50 245,54 246,78')
decor('s08','巨菇',26,272,'17,271 20,251 6,248 1,241 6,231 17,224 29,221 42,227 49,239 47,247 32,250 33,269',[68,236])
decor('s08','巨菇',310,265,'301,264 304,244 290,240 287,234 294,222 311,215 324,221 335,230 334,237 317,244 318,264',[271,230])
// Wide or connected artwork keeps its original UVs on a continuous raised surface.
const attached=new Set(['圍牆','遺跡石牆','瀑布上段','瀑布下段','倒木','倒塌石柱','廟前樹','神龕石碑','竹叢','發光菇','水晶','遺跡拱門'])
for(const ds of Object.values(art))for(const d of ds)d.attached=attached.has(d.name)||(ds===art.s05&&d.name==='石柱'&&d.y>300)
for(const d of [...art.s06,...art.s07])d.built=['土地公廟屋頂','香爐','拱形樹根','樹根右側'].includes(d.name)||(d.name==='石椅'&&d.x>180*U)
export const cards=art

const artCache=new Map()
function prepare(id,source){
 const data=art[id]
 if(!data)return
 if(artCache.has(id))return
 const cut=[]
 for(const d of data){
  if(d.attached||d.built){cut.push(d);continue}
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=Math.ceil(d.w*4);c.height=Math.ceil(d.h*4)
  g.scale(4,4);g.translate(-d.left,-d.top)
  g.beginPath();for(const [x,y] of d.pts)g.lineTo(x,y);g.closePath();g.clip()
  g.drawImage(source,0,0,340,288)
  cut.push({...d,c})
 }
 artCache.set(id,cut)
}
function underlay(id,source){
 if(!art[id])return source
 prepare(id,source.cardArt||source)
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=source.width;c.height=source.height
 g.scale(c.width/340,c.height/288);g.drawImage(source,0,0,340,288)
 for(const d of art[id]){
  if(d.attached)continue
  if(d.bush){
   const x=d.left+d.w/2,y=d.top+d.h/2
   const shadow=g.createRadialGradient(x,y,0,x,y,d.w*.65)
   shadow.addColorStop(0,'#48531e');shadow.addColorStop(.66,'#63702a');shadow.addColorStop(1,'rgba(99,112,42,0)')
   g.fillStyle=shadow;g.fillRect(x-d.w,y-d.h,d.w*2,d.h*2)
   continue
  }
  if(d.name==='拱形樹根'){
   // Carry the grassy clearing behind the arch without duplicating its painted crest.
   const patch=document.createElement('canvas')
   patch.width=source.width;patch.height=source.height
   const pg=patch.getContext('2d')
   pg.scale(patch.width/340,patch.height/288)
   pg.drawImage(source,source.width*139/340,source.height*19/288,source.width*64/340,source.height*70/288,20,28,132,88)
   pg.globalCompositeOperation='destination-in'
   pg.translate(87,68);pg.scale(66,41)
   const fade=pg.createRadialGradient(0,0,.57,0,0,1)
   fade.addColorStop(0,'#000');fade.addColorStop(1,'transparent')
   pg.fillStyle=fade;pg.fillRect(-1,-1,2,2)
   g.save();g.drawImage(patch,0,0,340,288)
   g.restore()
   continue
  }
  g.save();g.beginPath();for(const [x,y] of d.pts)g.lineTo(x,y);g.closePath();g.clip()
  
  const f=source.width/340,k=source.height/288
  // Use small pieces of clear ground from the same room under each lifted silhouette.
  const safe={s01:[153,183],s02:[164,176],s03:[144,178],s04:[121,167],s05:[158,180],s06:[158,177],s07:[158,160],s08:[151,158],s09:[125,86]}
  const [px,py]=d.built?(id==='s06'?[148,81]:[96,104]):(d.patch||safe[id])
  const tea=d.name==='茶樹'
  const shade=tea?'#52652b':d.name.includes('瀑布')?'#395548':'#748139'
  g.fillStyle=shade;g.fillRect(d.left,d.top,d.w,d.h)
  g.globalAlpha=tea?.38:.83
  for(let yy=0;yy<d.h;yy+=12)for(let xx=0;xx<d.w;xx+=12){
   const nx=px-8+Math.sin(yy+xx*3)*4,ny=py-7+Math.cos(xx+yy*2)*4
   g.drawImage(source,nx*f,ny*k,15*f,14*k,d.left+xx,d.top+yy,12.5,12.5)
  }
  g.globalAlpha=1
    g.restore()
 }
 return c
}


// Only darken exposed edges. Neighboring rooms share one continuous surface.
function frameTexture(source,m,edges){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=source.width;c.height=source.height
 g.drawImage(source,0,0)
 g.scale(c.width/W,c.height/H)
 siteBase(g,m.sc)
 // Bake soft contact shadows into the ground layer only, leaving the painted models untouched.
 const feet={
  s05:[[51,165,13,6,.34],[78,170,10,5,.31],[102,175,14,7,.32],[137,185,12,6,.26]],
  s06:[[176,76,30,13,.44],[171,89,8,3,.51]],
  s07:[[54,99,19,10,.46],[122,93,19,11,.47],[89,96,39,8,.28]]
 }[m.sc]
 if(feet)for(const [x,y,w,h,a] of feet){
  g.save();g.translate(x*U,y*H/288);g.scale(w*U,h*H/288)
  const sh=g.createRadialGradient(0,0,.05,0,0,1)
  sh.addColorStop(0,'rgba(26,21,12,'+a+')');sh.addColorStop(1,'rgba(26,21,12,0)')
  g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore()
 }
 for(const [a,b,size] of rooms[m.sc]?.[3]||[]){
  const x=a*U,y=b*H/288
  g.save();g.translate(x,y);g.scale(size*U*.4,size*U*.18)
  const shadow=g.createRadialGradient(0,0,0,0,0,1)
  shadow.addColorStop(0,'rgba(16,26,10,.64)');shadow.addColorStop(.52,'rgba(24,39,12,.29)');shadow.addColorStop(1,'transparent')
  g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore()
 }
 g.globalCompositeOperation='destination-out'
 const ramps=[[0,0,0,72],[W,0,W-80,0],[0,H,0,H-72],[0,0,80,0]]
 for(let i=0;i<4;i++)if(edges[i]){
  const fade=g.createLinearGradient(...ramps[i])
  for(const t of [0,.05,.15,.25,.4,.55,.7,.85,1])fade.addColorStop(t,'rgba(0,0,0,'+(1-smooth(.04,1,t))+')')
  g.fillStyle=fade;g.fillRect(0,0,W,H)
 }
 return c
}
function edgeAlpha(x,y,edges){
 return (edges[0]?smooth(3,72,y):1)*(edges[1]?smooth(3,80,W-x):1)*(edges[2]?smooth(3,72,H-y):1)*(edges[3]?smooth(3,80,x):1)
}

// Cross-sections measured in the original paintings at 1020 x 864.
// Each station records both banks of the deck, so adjoining spans share vertices.
const spans={
 s04:[{rows:[[566,461,657,454],[578,516,674,506],[591,566,690,555],[604,641,712,630]]}],
 s03:[{stone:true,rows:[[582,647,654,658],[548,660,621,674],[525,687,599,699],[517,722,580,736]]}],
 s08:[
 {rows:[[220,260,273,240],[267,280,319,260],[311,298,350,279],[331,320,379,301]]},
 {rows:[[480,211,534,199],[508,235,566,222],[536,257,594,245],[550,280,608,265]]},
 {rows:[[164,442,198,484],[233,416,284,456],[293,388,339,428],[324,380,372,411]]},
 {rows:[[746,334,791,316],[789,367,844,347],[827,398,880,375]]},
 {rows:[[567,513,605,472],[613,530,636,480],[671,542,680,489],[718,542,733,488],[767,535,765,482],[807,521,794,472],[860,498,823,461]]},
 {rope:true,rows:[[414,645,493,623],[439,686,520,657],[469,728,559,700],[511,781,606,742]]}
 ]
}
const ruinFootprints=[
 '39,565 119,570 158,609 203,570 260,563 263,700 320,743 253,760 167,747 206,690 238,685 235,635 198,640 155,655 106,630 56,615 52,686 92,687 131,747 31,745',
 '116,450 151,458 155,419 182,421 213,435 236,462 233,518 208,510 173,499 123,493',
 '245,513 287,466 310,433 383,440 421,504 445,555 395,552 372,489 333,480 301,530'
]
const refU=W/1020,refV=H/864
function siteBase(g,id){
 if(id==='s04'||(!spans[id]&&id!=='s05'))return
 g.save();g.scale(refU,refV)
 // Sample the nearby creek or turf underneath the lifted meshes.
 const tile=document.createElement('canvas');tile.width=64;tile.height=64
 const t=tile.getContext('2d'),src=g.canvas
 const [u,v]=id==='s05'?[461,564]:id==='s03'?[459,691]:[660,605]
 t.drawImage(src,u*src.width/1020,v*src.height/864,34*src.width/1020,29*src.height/864,0,0,64,64)
 const pattern=g.createPattern(tile,'repeat')
 function paint(pts){
  g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath()
  g.fillStyle=pattern;g.fill();g.strokeStyle=pattern;g.lineWidth=3;g.stroke()
  g.fillStyle='rgba(22,31,16,.19)';g.fill()
 }
 if(id==='s05'){
  for(const str of ruinFootprints)paint(str.split(' ').map(q=>q.split(',').map(Number)))
  for(const [x,y,w] of [[177,502,69],[343,535,92],[144,620,119],[65,739,51],[219,739,51],[43,682,21],[253,681,21]]){
   g.save();g.translate(x,y);g.scale(w,w===21?78:24)
   const shade=g.createRadialGradient(0,0,0,0,0,1)
   shade.addColorStop(0,'rgba(28,30,15,.63)');shade.addColorStop(1,'rgba(26,35,14,0)')
   g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
  }
 }
 for(const {rows,stone} of spans[id]||[]){
  if(stone)paint([[506,695],[531,650],[579,625],[594,626],[592,653],[640,653],[661,640],[661,690],[603,740],[578,740],[511,725]])
  else paint([...rows.map(a=>a.slice(0,2)),...rows.map(a=>a.slice(2)).reverse()])
 }
 g.restore()
}
function structures(group,id,elevation,paint,solid){
 const rgb=[],pos=[],uv=[],flat=[],picks=[]
 const point=([x,y],rise=0)=>{
  x*=refU;y*=refV;const h=elevation(x,y)
  return [x,h+rise,(y+h*cr)/sr]
 }
 const down=(p,h)=>[p[0],p[1]-h,p[2]]
 const interp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const painted=id==='s06'||id==='s07',grainUV=[]
 // Sample the original illustration in its native pixel coordinates.
 const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
 function face(a,b,c,d,col,coords,skin){
  if(painted&&!coords&&!skin){
   // Modulate small mouldings with the grain of sunlit stone.
   skin=id==='s06'?rect(511,259,19,10):rect(476,391,17,12)
   col=col.map((v,i)=>v*[1.26,1.44,2.3][i])
  }
  const dst=coords?pos:flat
  for(const i of [0,1,2,0,2,3]){
   dst.push(...[a,b,c,d][i])
   if(coords)uv.push(coords[i][0]/1020,1-coords[i][1]/864)
   else {
    rgb.push(...col)
    if(skin)grainUV.push(skin[i][0]/1021,1-skin[i][1]/864)
   }
  }
 }
 const tint=(hex,f=1)=>new T.Color(hex).multiplyScalar(f).toArray()
 function box(a,b,r,h,base,light){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1
  const off=(p,s)=>[p[0]+dz*r*s/l,p[1],p[2]-dx*r*s/l]
  const top=[off(a,1),off(b,1),off(b,-1),off(a,-1)],bot=top.map(q=>down(q,h))
  face(...top,light);face(...bot,base)
  for(let k=0;k<4;k++){
   const j=(k+1)%4
   if(id==='s06'&&h>18&&base[0]>.35){
    face(top[k],top[j],bot[j],bot[k],tint(0xffebda,k===1?.84:1.08),null,[[556,180],[578,164],[578,198],[556,213]])
   }else face(top[k],top[j],bot[j],bot[k],base)
  }
 }
 const timber=tint(0x654227),end=tint(0xad8050),rock=tint(0x777552),cap=tint(0xc1b98c)
 for(const {rows,stone,rope} of spans[id]||[]){
  const n=rows.length-1,N=n*4
  const station=t=>{
   const i=Math.min(n-1,Math.floor(t*n)),r=interp(rows[i],rows[i+1],t*n-i)
   const h=1.1+(stone?13:rope?4:3)*Math.sin(t*Math.PI)
   const a=r.slice(0,2),b=r.slice(2)
   return {a,b,L:point(a,h),R:point(b,h),h}
  }
  const thick=stone?6:3.8
  for(let j=0;j<N;j++){
   const a=station(j/N),b=station((j+1)/N)
   face(a.L,a.R,b.R,b.L,null,[a.a,a.b,b.b,b.a])
   picks.push([a.a,a.b,b.b,a.h,a.h,b.h],[a.a,b.b,b.a,a.h,b.h,b.h])
   const bottom=[a.L,a.R,b.R,b.L].map(q=>down(q,thick))
   face(...bottom,stone?rock:timber)
   for(const k of ['L','R']){
    const s=a[k],e=b[k]
    face(s,e,down(e,thick),down(s,thick),stone?rock:timber)
    if(stone)box(down(s,-7),down(e,-7),2.5,8,tint(0x737557,.86+.1*(j%2)),cap)
    if(j%(stone?N:8)===0||j===N-1){
     const p=j===N-1?e:s,r=stone?3:1.7,top=down(p,stone?-10:rope?-13:-4)
     box([top[0]-r,top[1],top[2]],[top[0]+r,top[1],top[2]],r,rope?28:16,stone?rock:timber,stone?cap:end)
    }
    if(rope)box(down(s,-11),down(e,-11),.62,1.3,timber,end)
   }
   if(!j)face(a.L,a.R,bottom[1],bottom[0],stone?rock:timber)
   if(j===N-1)face(b.L,b.R,bottom[2],bottom[3],stone?rock:timber)
  }
 }
 if(id==='s05'){
  // Preserve the painted masonry as continuous faces. Coordinates below refer
  // to the 1020 px painting, with the sample window starting at y=360.
  const ink=[]
  paint.vertexColors=true
  function panel(vs,tex,light){
   for(const i of [0,1,2,0,2,3]){
    pos.push(...vs[i]);uv.push(tex[i][0]/1020,1-(360+tex[i][1])/864)
    const v=Array.isArray(light)?light[i]:light
    ink.push(v,v,v*.97)
   }
  }
  // Each cross section follows the broken crown and the underside of the arch.
  function facade(profile,baseY,depth=16){
   const sections=profile.map(([x,top,bottom],i)=>{
    const y=baseY(x),cap=top+Math.min(9,(bottom-top)*.19)
    const gap=bottom<y-9
    const make=(z,v)=>point([x,360+z],(y-v)*.78)
    return {A:make(y,cap),B:make(y,gap?bottom:y+6),C:make(y-depth,cap),D:make(y-depth,gap?bottom:y+6),
     uvA:[x,cap],uvB:[x,bottom],uvC:[x,top],gap}
   })
   for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],faceUV=[a.uvA,b.uvA,b.uvB,a.uvB]
    panel([a.A,b.A,b.B,a.B],faceUV,[1.15,1.15,.78,.78])
    panel([a.C,b.C,b.D,a.D],faceUV,.82)
    panel([a.C,b.C,b.A,a.A],[a.uvC,b.uvC,b.uvA,a.uvA],1.06)
    if(a.gap||b.gap)panel([a.B,b.B,b.D,a.D],[[65,218],[94,218],[94,228],[65,228]],.55)
   }
   for(const a of [sections[0],sections.at(-1)])panel([a.C,a.A,a.B,a.D],[[90,217],[109,217],[109,261],[90,261]],.77)
  }
  facade([[120,94,121],[131,88,127],[153,96,136],[155,66,137],[166,60,139],[179,63,140],[180,64,100],[184,65,88],[192,68,84],[202,72,88],[211,79,97],[214,82,109],[215,83,146],[225,90,147],[232,101,148]],x=>134+(x-120)*.15,13)
  facade([[247,140,153],[261,130,155],[273,130,159],[279,112,160],[288,105,161],[290,92,164],[305,89,168],[307,79,168],[324,71,169],[330,72,171],[331,74,145],[334,75,132],[340,77,123],[350,82,120],[360,84,124],[368,83,130],[374,85,146],[376,87,178],[388,89,181],[391,109,184],[405,111,187],[411,134,191],[422,139,194],[431,170,197],[442,181,199]],x=>153+(x-247)*.24,18)
  facade([[42,205,267],[66,204,268],[75,206,268],[90,210,269],[117,209,270],[122,223,270],[135,229,271],[144,245,272],[158,251,274],[174,242,275],[183,231,275],[196,224,274],[201,211,273],[218,205,272],[235,205,271],[254,204,272]],x=>274+2*Math.sin(x/30))
  facade([[33,327,377],[53,326,379],[65,331,378],[86,333,377],[91,346,376],[109,351,377],[116,363,376],[130,374,379]],()=>381)
  facade([[167,376,384],[177,358,384],[195,346,385],[201,335,385],[219,334,385],[225,328,385],[257,327,384]],()=>387)
  function returnWall(x,z,X,Z,width,count){
   for(let i=0;i<count;i++){
    const edge=(j,s,up)=>point([mix(x,X,j/count)+s*width,360+mix(z,Z,j/count)],up?45+Math.sin(j*2.3)*1.8:-4)
    const a=edge(i,0,true),b=edge(i+1,0,true),c=edge(i+1,1,true),d=edge(i,1,true)
    const u=i%2?57:81
    panel([a,b,c,d],[[u,205],[u+21,205],[u+21,217],[u,217]],.97)
    for(const s of [0,1])panel([edge(i,s,true),edge(i+1,s,true),edge(i+1,s,false),edge(i,s,false)],[[u,217],[u+24,217],[u+24,266],[u,266]],s?.7:.92)
   }
  }
  returnWall(40,256,33,378,16,7)
  returnWall(241,256,246,382,16,7)
  returnWall(370,172,332,221,15,4)
  paint.userData.ink=ink
 }
 // Both landmarks use the room's existing vertex-colour batch.
 if(id==='s06'||id==='s07'){
  const shrine=id==='s06'
  const anchor=(x,y,extra=0)=>{
   const h=elevation(x*U,y*H/288)
   return [x*U,h+extra,(y*H/288+h*cr)/sr]
  }
  const origin=shrine?anchor(176,76,28):anchor(89,96)
  // Aim local +Z at the actual stair landing in projected world space.
const landing=shrine?anchor(...approaches.s06[0].at(0,.5)):origin
const yaw=shrine?Math.atan2(landing[0]-origin[0],landing[2]-origin[2]):0
const sn=Math.sin(yaw),cs=Math.cos(yaw)
const at=(x,y,z)=>[origin[0]+cs*x+sn*z,origin[1]+y,origin[2]+cs*z-sn*x]
  const V=p=>new T.Vector3(...p)
  function sweep(points,radii,color,n=9,steps=12,grain=false){
   const curve=new T.CatmullRomCurve3(points.map(V)),frames=curve.computeFrenetFrames(steps,false)
   let prev
   for(let i=0;i<=steps;i++){
    const t=i/steps,p=curve.getPointAt(t),f=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(f))
    const r=mix(radii[j],radii[j+1],f-j),ring=[]
    for(let a=0;a<n;a++){
     const angle=a*2*Math.PI/n+(grain?.13*Math.sin(t*9):0)
     const d=frames.normals[i].clone().multiplyScalar(Math.cos(angle)).addScaledVector(frames.binormals[i],Math.sin(angle))
     ring.push(p.clone().addScaledVector(d,r*(grain?1+.065*Math.cos(a*13+i*.4):1)).toArray())
    }
    for(let a=0;a<n;a++){
     const b=(a+1)%n
     if(prev){
      const light=.75+.4*(ring[a][1]-p.y)/r-.16*(ring[a][0]-p.x)/r
      if(!shrine){
       // Follow the bends in the painted root. Wrap the bark around each
       // branch with mirrored seams on its underside.
       const barkUV=(u,v)=>{
        const f=u*4,j=Math.min(3,Math.floor(f)),l=f-j
        const line=[[187,235],[207,202],[246,179],[290,174],[328,187]]
        const [x,y]=line[j],[X,Y]=line[j+1],len=Math.hypot(X-x,Y-y)
        const depth=(grain?9:5)*Math.cos(v*4*Math.PI)
        return [mix(x,X,l)-(Y-y)*depth/len,mix(y,Y,l)+(X-x)*depth/len]
       }
       const u=(i-1)/steps
       const shade=color===0x452b1d||color===0x543322 ? .49 : color===0x936439 ? 1.46 : 1
       face(prev[a],prev[b],ring[b],ring[a],tint(0xffebdc,(.48+light*1.23)*shade),
        null,[barkUV(u,a/n),barkUV(u,(a+1)/n),barkUV(t,(a+1)/n),barkUV(t,a/n)])
      }else if(color===0xb33523){
       const pole=(u,v)=>[486+6*(.5+.5*Math.cos(v*2*Math.PI)),220-u*38]
       const u=(i-1)/steps
       face(prev[a],prev[b],ring[b],ring[a],tint(0xffeee0,light+.28),null,
        [pole(u,a/n),pole(u,(a+1)/n),pole(t,(a+1)/n),pole(t,a/n)])
      }else face(prev[a],prev[b],ring[b],ring[a],tint(color,light))
     }
     if(!i||i===steps)face(ring[a],ring[b],p.toArray(),p.toArray(),tint(color,.73))
    }
    prev=ring
   }
  }
  function bulb(c,w,h,d,color,n=10){
   const v=(i,j)=>{const a=i*Math.PI*2/n,b=j*Math.PI/6;return [c[0]+w*Math.cos(a)*Math.sin(b),c[1]+h*Math.cos(b),c[2]+d*Math.sin(a)*Math.sin(b)]}
   const moss=!shrine&&h<=4
   const patch=shrine?(color===0xfa4b22?[588,170,12,13]:[486,236,20,16]):
    moss?[241,144,49,12]:[405,207,18,21]
   const skin=(i,j)=>[patch[0]+patch[2]*(.5+.49*Math.cos(i*2*Math.PI/n)),patch[1]+patch[3]*j/6]
   for(let i=0;i<n;i++)for(let j=0;j<6;j++){
    const light=1.27-j*.155-.19*Math.cos(i*6.28/n)
    const tone=shrine?(color===0xfa4b22?0xffe2ba:0xffdf99):moss?0xfaffdd:0xd4d3c3
    face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),tint(tone,light*(shrine?1.47:1)),null,
     [skin(i,j),skin(i+1,j),skin(i+1,j+1),skin(i,j+1)])
   }
  }
  if(shrine){
   const gold=0xd1a354,red=0xb33523,wood=0x623022
   const block=(x,y,z,w,h,d,c)=>box(at(x-w/2,y,z),at(x+w/2,y,z),d/2,h,tint(c,.78),tint(c,1.16))
   block(0,2,0,58,22,43,0x74644c)
   block(0,4,0,59,2,44,0xbaa885)
   block(0,32,-16,48,28,4,wood)
   block(0,29,-13,26,23,1,0x401c18)
   block(0,11,1,25,7,10,red)
   block(0,12,1,28,1,12,gold)
   bulb(at(0,17,-3),6,7,4,0xc87426)
   bulb(at(0,24,-3),4,4,4,gold)
   block(0,27,-3,10,2,8,wood)
   for(const s of [-1,1]){
    block(s*23,31,-3,3,27,28,0xd07a4e)
    for(let j=0;j<5;j++)block(s*24.6,28,-13+5*j,1,20,1,red)
    for(const z of [-15,16]){
     const x=22*s
     sweep([at(x,4,z),at(x,33,z)],[2.4,2],red,12,1)
     for(const y of [6,29])block(x,y,z,5.5,2,5.5,gold)
    }
    const x=s*15
    block(x,30,16,1,11,1,gold)
    bulb(at(x,23,16),3.4,4.5,3.4,0xfa4b22)
    for(const y of [19,27])block(x,y,16,4,1,4,gold)
   }
   block(0,34,0,56,4,39,wood)
   block(0,33,20,20,6,2,gold)
   block(0,32.4,21.2,19,4.9,1,0x25433d)
   for(let i=-1;i<=1;i++)block(i*5,31.5,22,2.5,3,1,gold)
   // Paired concave tiled slopes, sealed fascia and upward curling ridge.
   const roof=(x,t,s)=>at(x,34+15*(1-t)**2+(4+5*t)*(x/34)**6,s*t*26)
   for(const s of [-1,1]){
    for(let x=-34;x<34;x+=2){
     for(let j=0;j<8;j++){
      const t=j/8,u=t+.125,a=roof(x,t,s),b=roof(x+2,t,s),c=roof(x+2,u,s),d=roof(x,u,s)
      const tile=(px,py)=>{
       const f=(px+34)/68
       return [mix(506+50*f,482+56*f,py),mix(135+10*f,169+11*f,py)]
      }
      face(a,b,c,d,tint(0xfff4e6,1.16-.28*t+.08*Math.sin(j*2)),null,
       [tile(x,t),tile(x+2,t),tile(x+2,u),tile(x,u)])
      face(down(a,2),down(b,2),down(c,2),down(d,2),tint(wood))
      if(j===7)face(d,c,down(c,2),down(d,2),tint(wood,.82))
      if(x===-34||x===32){
       const [l,r]=x<0?[a,d]:[b,c]
       const gable=v=>[563+s*v*14,151+v*15]
       face(l,r,[r[0],origin[1]+32,r[2]],[l[0],origin[1]+32,l[2]],tint(0xffead6,.91),null,
        [gable(t),gable(u),[563+s*u*14,173],[563+s*t*14,173]])
      }
     }
     if(x%4===0)sweep(Array.from({length:6},(_,i)=>roof(x,i/5,s)),[.29,.41],0xb95e38,6,8)
    }
    for(const x of [-34,34]){
     const line=Array.from({length:9},(_,j)=>roof(x,j/8,s))
     sweep(line,[1.85,1.35,1.6],0x54402b,9,16)
     sweep(line.map(([x,y,z])=>[x,y+1.2,z]),[.7,.62,.55],0xb29a65,7,16)
    }
    sweep([-34,-25,0,25,34].map(x=>roof(x,1,s)),[1.4,1,1,1,1.4],0x86502a)
   }
   sweep([at(-38,60,0),...[-34,-27,0,27,34].map(x=>roof(x,0,1)),at(38,60,0)],[.45,2.6,2,2,2,2.6,.45],0x887349,10,28)
   const seat=(s,h)=>anchor(192+s*3.5,93-s*2,28+h)
   for(const side of [-1,1])box(seat(side-.21,6),seat(side+.21,6),3.1,13,tint(0x625638),tint(0xa89767))
   box(seat(-1.85,9),seat(1.85,9),4.5,4,tint(0x857849),tint(0xc9bb85))
   const c=anchor(171,89,28),bronze=0xa7783b
   for(const s of [-1,1]){
    sweep([[c[0]+s*4,c[1]-5,c[2]],[c[0]+s*3,c[1]+6,c[2]]],[1.6,1],wood)
    sweep([[c[0]+s*5,c[1]+7,c[2]],[c[0]+s*9,c[1]+10,c[2]],[c[0]+s*7,c[1]+12,c[2]]],[1,1,.6],bronze)
   }
   bulb([c[0],c[1]+7,c[2]],7,5,6,bronze)
   bulb([c[0],c[1]+11,c[2]],7.4,1.3,6.3,gold)
   bulb([c[0],c[1]+12,c[2]],6,1,5,0x553426)
  }else{
   const bark=0x72462b
   const arch=[at(-60,-30,9),at(-53,24,6),at(-38,52,2),at(-5,62,-2),at(30,53,-5),at(47,35,-9),at(56,-26,-12)]
   sweep(arch,[18,14,12,11,13,15,19],bark,20,42,true)
   for(let i=0;i<11;i++){
    const a=i*.56
    sweep(arch.map(([x,y,z],j)=>[x+Math.sin(i+j)*4,y+11*Math.sin(a+j*.76),z+12*Math.cos(a+j*.76)]),[5,2,1.4,2.5,5],i%2?0x452b1d:0x936439,7,30,true)
   }
   for(const s of [-1,1]){
    for(let i=0;i<5;i++){
     const z=i*10-19,x=s*(61+i*3+4*Math.sin(3*i+s))
     if(i<3)sweep([at(s*38,51,5),at(s*51,35,13),at(s*(45+i*5),18,18+i),at(s*(39+i*8),9,27),at(s*(34+i*10),-38,36)],[3,3,2,1.6,.4],i===1?0x543322:0x865637,7,19,true)
     sweep([at(s*43,46,-s*6),at(s*55,24,z*.45),at(x,7,z),at(x+s*17,-34,z+8)],[6,4,3,.4],bark,9,14,true)
     bulb(anchor(89+x/U,96+z*sr/U,1+2*Math.sin(i*5)),6+i,6+i%3,8,i%2?0x78714e:0x605f48,7)
    }
   }
   for(let i=0;i<36;i++){
    const x=i*2.5-44
    bulb(at(x,73-.012*x*x+2*Math.sin(i*7),Math.sin(i*4)*6-x*.18),5+i%4,2+i%3,6,[0x75802c,0x59652b,0x9ba539][i%3],7)
   }
   for(const x of [-32,-28,23,31])sweep([at(x,58,7),at(x+2,45,8),at(x-1,35+x%7,7)],[1,.7,.12],0x534326,5,9)
  }
 }

 for(const [data,material] of [[flat,painted?paint:solid],[pos,paint]])if(data.length){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
  if(data===flat)geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  else geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(material.userData.ink)geo.setAttribute('color',new T.Float32BufferAttribute(material.userData.ink,3))
  if(painted&&data===flat){
   group.userData.landmark=geo.attributes.position
   geo.setAttribute('uv',new T.Float32BufferAttribute(grainUV,2))
   material.vertexColors=true
  }
  group.add(new T.Mesh(geo,material))
 }
 return picks
}


// The painted top contours, measured on a 340 × 288 proof. Heights are additive.
const ledges={
 s02:[[18,'36,64 53,37 96,22 151,23 166,50 179,78 181,94 169,102 148,99 124,86 96,82 61,77'],[16,'181,27 229,20 284,28 319,57 312,77 267,86 229,94 214,86 203,58'],[12,'30,159 69,132 111,132 146,155 164,160 156,172 132,181 92,177 42,188 23,182']],
 s03:[[29,'180,107 195,96 216,79 224,60 241,43 280,41 312,58 314,97 296,111 273,123 249,125 225,119 206,109 189,113'],[23,'227,62 244,42 273,41 303,52 311,66 298,80 279,86 260,79 245,75']],
 s04:[[41,'38,33 86,29 109,35 135,32 158,42 156,54 137,60 116,60 93,56 68,53 43,48'],[41,'177,37 209,32 240,42 265,42 291,52 282,62 257,66 231,68 212,58 187,52'],[25,'40,188 67,176 91,188 108,199 130,206 132,217 112,226 89,231 62,230 40,223 35,205'],[17,'43,186 66,178 84,181 87,191 73,199 48,199']],
 s05:[[26,'170,59 193,50 211,54 225,41 251,44 278,46 299,56 313,70 297,80 277,77 254,70 229,74 199,79 177,77'],[32,'226,201 239,184 262,177 285,180 304,191 305,207 294,215 274,217 253,215 233,211']],
 s06:[[28,'122,69 133,54 153,48 182,49 199,55 213,72 205,87 182,101 161,97 141,91 126,84'],[21,'186,102 202,72 218,65 238,54 264,49 291,61 307,77 314,101 293,114 274,113 252,108 225,110 204,115 186,111'],[18,'232,61 249,48 282,45 308,56 305,74 288,79 265,75 246,72'],[25,'40,188 67,176 91,188 108,199 130,206 132,217 112,226 89,231 62,230 40,223 35,205'],[17,'43,186 66,178 84,181 87,191 73,199 48,199']],
 s09:[[10,'140,138 144,127 153,118 164,114 177,114 189,119 197,129 200,140 198,150 190,159 177,164 163,164 150,158 142,149']],
 s07:[[31,'216,74 232,59 244,51 264,53 281,48 310,56 319,76 306,86 280,86 264,75 243,77 230,82']]
}
// Endpoints of both edges at the top and foot, on the 1020x864 proof.
// Winding: upper left, upper right, lower right, lower left. Zero steps = dirt.
const approaches={
 s02:[[473,291,514,282,543,344,490,357,18,0,6],[284,239,336,244,326,281,269,277,18,0,4],[744,265,789,259,801,302,757,313,16,0,4]],
 s03:[[595,309,649,323,600,419,546,400,29,0,0],[770,203,804,215,769,290,721,276,52,29,0]],
 s04:[[365,166,419,161,475,265,418,278,41,0,10],[211,587,249,568,289,627,249,650,42,25,5],[316,677,362,657,412,718,364,750,25,0,6]],
 s05:[[775,632,836,631,845,722,766,725,32,0,8]],
 s06:[[444,275,503,286,472,362,413,349,28,0,7],[764,207,806,223,765,294,721,272,39,21,6],[597,318,638,336,588,407,551,384,21,0,6],[211,587,249,568,289,627,249,650,42,25,5],[316,677,362,657,412,718,364,750,25,0,6]],
 s09:[],
 s07:[[749,205,822,236,773,328,693,291,31,0,7]]
}
for(const [id,rows] of Object.entries(approaches)){
 approaches[id]=rows.map(([ax,ay,bx,by,cx,cy,dx,dy,hi,lo,steps])=>{
  const poly=[[ax,ay],[bx,by],[cx,cy],[dx,dy]].map(([x,y])=>[x/3,y/3])
  const at=(t,s)=>[0,1].map(j=>mix(mix(poly[0][j],poly[3][j],t),mix(poly[1][j],poly[2][j],t),s))
  const planes=poly.map(([x,y],i)=>{
   const [u,v]=poly[(i+1)%4],l=Math.hypot(u-x,v-y)
   return (a,b)=>((u-x)*(b-y)-(v-y)*(a-x))/l
  })
  const z=t=>mix(hi,lo,steps?Math.floor(clamp(t,0,.999999)*steps)/steps:t)
  return {poly,at,planes,z,hi,lo,steps}
 })
}
function onApproach(id,u,v){
 for(const r of approaches[id]){
  if(r.planes.some(fn=>fn(u,v)<-.00001))continue
  let lo=0,hi=1
  for(let k=0;k<11;k++){
   const t=(lo+hi)/2,[x,y]=r.at(t,0),[a,b]=r.at(t,1)
   if((a-x)*(v-y)>(b-y)*(u-x))lo=t;else hi=t
  }
  return r.z((lo+hi)/2)
 }
 return null
}
for(const list of Object.values(ledges))for(const d of list){
 d[1]=d[1].split(' ').map(p=>p.split(',').map(Number))
 d[2]=T.ShapeUtils.triangulateShape(d[1].map(([x,y])=>new T.Vector2(x,y)),[])
}
function inside(poly,x,y){
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}
// Keep the apron's painted UVs, geometry and projected feet on the same slope.
const altarEdges=ledges.s09[0][1].map(([x,y],i,p)=>{
 const [a,b]=p[(i+1)%p.length],d=(b-y)*(x-170)-(a-x)*(y-139)
 return [(b-y)/d,(x-a)/d]
})
function terrace(id,x,y){
 if(!ledges[id])return 0
 const u=x/U,v=y*288/H
 const surface=onApproach(id,u,v)
 if(surface!==null)return surface
 if(id==='s09'){
  let r=1
  for(const edge of altarEdges)r=Math.max(r,(u-170)*edge[0]+(v-139)*edge[1])
  return 10*clamp((1.32-r)/.32,0,1)
 }
 let h=0
 for(const [rise,poly] of ledges[id])if(inside(poly,u,v))h+=rise
 return h
}
// Sample the stream bed in painting space once per landscape. Shore vertices
// move vertically only, so water, bridge abutments and paths keep their plan.
const banks=new Map()
function basin(id,x,y){
 switch(id){
 case 's03':return y>211&&y<260||x<105&&y>55&&y<109
 case 's04':return x>144&&x<222&&y>75&&y<158||x>151&&x<287&&y>=158&&y<217
 case 's07':return x>210&&y>210&&y<273
 case 's08':return x<322&&y>61&&y<187||x>22&&x<316&&y>191&&y<278
 default:return false
 }
}
function bankField(id,source){
 if(!wetRooms.has(id))return null
 if(banks.has(id))return banks.get(id)
 const canvas=document.createElement('canvas')
 canvas.width=340;canvas.height=288
 const g=canvas.getContext('2d',{willReadFrequently:true})
 g.drawImage(source,0,0,340,288)
 const data=g.getImageData(0,0,340,288).data
 let a=new Float32Array(340*288)
 for(let j=0;j<288;j++)for(let i=0;i<340;i++){
  if(!basin(id,i,j))continue
  const index=j*340+i,k=4*index
  const wet=smooth(1,17,Math.min(data[k+1],data[k+2])-data[k])
  a[index]=wet
 }
 // Extend the basin beneath the lifted bridge decks, leaving the banks dry.
 for(const span of spans[id]||[]){
  const p=[...span.rows.map(r=>r.slice(0,2)),...span.rows.map(r=>r.slice(2)).reverse()].map(([x,y])=>[x/3,y/3])
  const xx=p.map(q=>q[0]),yy=p.map(q=>q[1])
  for(let y=Math.floor(Math.min(...yy));y<=Math.max(...yy);y++)for(let x=Math.floor(Math.min(...xx));x<=Math.max(...xx);x++)if((id!=='s04'||y>=180&&y<205)&&inside(p,x,y))a[y*340+x]=1
 }
 for(let pass=0;pass<3;pass++){
  const b=new Float32Array(a.length)
  for(let y=2;y<286;y++)for(let x=2;x<338;x++){
   const i=y*340+x
   let sum=0
   for(let t=-2;t<=2;t++)sum+=a[i+(pass===1?340:1)*t]
   b[i]=sum*.2
  }
  a=b
 }
 const depth=id==='s08'?11:14
 for(let j=0;j<288;j++)for(let i=0;i<340;i++){
  const k=j*340+i
  a[k]=depth*smooth(.1,.64,a[k])*smooth(1,16,Math.min(i,j,339-i,287-j))
 }
 banks.set(id,a);return a
}
function shore(field,x,y){
 if(!field)return 0
 const u=clamp(x/U,0,338.99),v=clamp(y*288/H,0,286.99),i=Math.floor(u),j=Math.floor(v),k=j*340+i
 return mix(mix(field[k],field[k+1],u-i),mix(field[k+340],field[k+341],u-i),v-j)
}

function buildHeights(group,id,mat,base){
 if(!ledges[id])return
 const pos=[],uv=[],colors=[],indices=[],xy=[]
 function vertex(x,y,h,u=x,v=y,light=1){
  xy.push([x,y,h,u,v,light]);const a=x*U,b=y*H/288,f=base(a,b)
  pos.push(a,f+h,(b+cr*f)/sr);uv.push(u/340,1-v/288)
  colors.push(light,light,light*.98)
  return pos.length/3-1
 }
 function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
 function side(a,b,hi,lo,seed,shade){
  const [x,y]=a,[u,v]=b
  
  if(id==='s09'){
   const rim=(a,b)=>vertex(170+(a-170)*1.32,139+(b-139)*1.32,0,undefined,undefined,.84)
   quad(vertex(x,y,hi),vertex(u,v,hi),rim(u,v),rim(x,y));return
  }
  const dark=.45+.12*Math.sin(seed*13)
  // Vertical strips sample the cliff immediately below the painted lip.
  const V=(t,h,l)=>vertex(mix(x,u,t),mix(y,v,t),h,mix(x,u,t),mix(y,v,t)+Math.min(18,(hi-h)*.57),l)
  quad(V(0,hi,.97),V(1,hi,.97),V(1,hi-2,.78),V(0,hi-2,.78))
  quad(V(0,hi-2,shade),V(1,hi-2,shade),V(1,lo,dark),V(0,lo,dark))
 }
 for(const [rise,poly,tris] of ledges[id]){
  const lo=(id==='s03'&&rise===23)?29:rise===17?25:(id==='s06'&&rise===18)?21:0
  const hi=lo+rise
  const top=poly.map(([x,y])=>vertex(x,y,hi))
  for(const [a,b,c] of tris)indices.push(top[a],top[b],top[c])
  poly.forEach((a,i)=>{
   const b=poly[(i+1)%poly.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5)
   const p=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
   for(let j=0;j<n;j++){
     const A=p(j/n),B=p((j+1)/n)
     side(A,B,hi,lo-4,i*7+j,.65+.14*Math.sin(i*5+j))
     // Close the lip between the triangulated top and the contoured side.
     const L=top[i],R=top[(i+1)%top.length]
     const edge=(t,P)=>{
      const ix=vertex(...P,hi)
      for(let k=0;k<3;k++)pos[3*ix+k]=mix(pos[3*L+k],pos[3*R+k],t)
      return ix
     }
     quad(edge(j/n,A),edge((j+1)/n,B),vertex(...B,hi),vertex(...A,hi))
    }
  })
 }
 // Clip the terrace tops AND vertical faces to the exact same openings as the paths.
 const cuts=approaches[id]
 function cross(i,j,t){
  const a=xy[i],b=xy[j]
  return vertex(...a.map((v,n)=>mix(v,b[n],t)))
 }
 function subtract(face,r){
  const out=[]
  for(const test of r.planes){
   if(face.length<3)break
   const keep=[],rest=[]
   for(let k=0;k<face.length;k++){
    const i=face[k],j=face[(k+1)%face.length],a=test(...xy[i]),b=test(...xy[j])
    ;(a<0?keep:rest).push(i)
    if((a<0)!==(b<0)){
     const v=cross(i,j,a/(a-b));keep.push(v);rest.push(v)
    }
   }
   if(keep.length>=3)out.push(keep)
   face=rest
  }
  return out
 }
 const original=indices.splice(0)
 for(let i=0;i<original.length;i+=3){
  let faces=[original.slice(i,i+3)]
  for(const r of cuts){
   if(r.planes.some(fn=>original.slice(i,i+3).every(j=>fn(...xy[j])<0)))continue
   faces=faces.flatMap(f=>subtract(f,r))
  }
  for(const f of faces)for(let j=2;j<f.length;j++)indices.push(f[0],f[j-1],f[j])
 }
 for(const r of cuts){
  const N=r.steps||18
  const V=(p,h,l=1)=>vertex(...p,h,...p,l)
  for(let i=0;i<N;i++){
   const f=i/N,t=(i+1)/N,up=mix(r.hi,r.lo,f)+.26,dn=mix(r.hi,r.lo,t)+.26
   const end=r.steps?up:dn
   for(let j=0;j<5;j++){
    const A=r.at(f,j/5),B=r.at(f,(j+1)/5),C=r.at(t,(j+1)/5),D=r.at(t,j/5)
    const shade=j===0||j===4?.91:1
    quad(V(A,up,shade),V(B,up,shade),V(C,end,shade),V(D,end,shade))
    if(r.steps)quad(V(C,end,.84),V(D,end,.84),V(D,dn,.48),V(C,dn,.48))
   }
   for(const s of [0,1]){
    const a=r.at(f,s),b=r.at(t,s)
    quad(V(a,up,.69),V(b,end,.69),V(b,r.lo-4,.36),V(a,r.lo-4,.36))
    const [mx,my]=r.at((f+t)/2,s===0?-.015:1.015)
    const neighbor=terrace(id,mx*U,my*H/288)
    if(neighbor>up+.5)quad(V(a,neighbor,.79),V(b,neighbor,.79),V(b,end,.44),V(a,up,.44))
   }
  }
  const a=r.at(0,0),b=r.at(0,1)
  quad(V(a,r.hi,.6),V(b,r.hi,.6),V(b,r.lo-3,.4),V(a,r.lo-3,.4))
 }
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(indices)
 const material=mat.clone();material.vertexColors=true
 group.add(new T.Mesh(g,material))
 return material
}

// Animated only where the original illustration contains blue-green water.
const bambooGroups=[[[-.17,-.05,.8],[.16,-.04,.86],[0,.08,1]],[[-.21,-.05,.78],[.16,-.09,.91],[0,.02,1.06],[-.11,.09,.6],[.22,.06,.68]]]
const wetRooms=new Set(['s03','s04','s07','s08'])
function animateWater(material,id,clock,low){
 // Painting coordinates, with y increasing downstream at the falls.
 const region={
  s03:'(q.y>211. && q.y<258. && abs(q.x+0.64*(q.y-228.)-193.)>13.) || pool(q,vec2(58.,81.),vec2(40.,19.))>0.',
  s04:'(q.y<154. && q.x>145. && q.x<221.) || (q.y>172. && q.y<212. && q.x>155. && q.x<283. && abs(q.x-.22*(q.y-180.)-212.)>17.)',
  s07:'pool(q,vec2(275.,243.),vec2(53.,22.))>0.',
  s08:'(q.y>61. && q.y<187. && q.x<322.) || (q.y>191. && q.y<278. && q.x>22. && q.x<316.)'
 }[id]
 if(!region)return
 material.customProgramCacheKey=()=>id+'-water3-'+Number(low)
 material.onBeforeCompile=shader=>{
  shader.uniforms.waterTime=clock
  shader.uniforms.waterSky=clock.sky
  const defs=`
   uniform float waterTime;
   uniform float waterSky;
   float pool(vec2 q,vec2 center,vec2 radius){
    vec2 d=(q-center)/radius;
    return 1.-smoothstep(.12,1.,dot(d,d));
   }
   float aqua(vec3 c){
    return smoothstep(.002,.034,min(c.g,c.b)-c.r)*smoothstep(.019,.075,c.g);
   }
  `
  // Leave shared terrain vertices stationary. Both ends of a refracted
  // sample must be water so stones, timber and leaves keep their outlines.
  shader.fragmentShader=defs+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 q=vec2(vMapUv.x*340.,(1.-vMapUv.y)*288.);
   if(waterSky>=0. && (${region})){
    float t=waterTime;
    float wet=aqua(diffuseColor.rgb);
    ${id==='s04'?`
    float drift=sin(t*1.48+q.x*.22);
    float spray=pool(q,vec2(179.+drift,83.+drift),vec2(25.,12.))
               +pool(q,vec2(175.-drift,117.+drift),vec2(16.,7.));
    float curtain=(1.-smoothstep(7.,15.,abs(q.x-174.-.13*(q.y-59.))))*smoothstep(46.,53.,q.y)*(1.-smoothstep(76.,85.,q.y))
                 +(1.-smoothstep(5.,10.,abs(q.x-175.+.22*(q.y-103.))))*smoothstep(96.,101.,q.y)*(1.-smoothstep(110.,117.,q.y));
    wet=max(wet,curtain*smoothstep(.1,.38,diffuseColor.g));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.94,1.),spray*(.18+.07*drift+.05*sin(q.y*.74-t*2.)));
    `:'const float curtain=0.;'}
    if(wet>.001){
     float flow=${id==='s03'?'step(200.,q.y)':id==='s04'?'1.':'0.'};
     float phase=t*${id==='s07'?'.63':id==='s08'?'.84':'(.94+flow*.83)'};
     float swell=sin(.19*q.x+.23*q.y-phase);
     float crossWave=sin(.77*q.y-.13*q.x+phase*.78+swell);
     float wave=.54*sin(.47*q.y+.12*q.x-phase+crossWave*.65)+.31*crossWave+.15*swell;
     ${id==='s04'?`
     float strands=sin(q.x*1.63+.14*q.y+.5*swell);
     float rush=sin(.63*q.y-8.6*t+2.3*strands);
     wave=mix(wave,.65*rush+.35*strands,curtain);
     `:''}
     vec3 waterColor=diffuseColor.rgb;
     ${low?'':`
     vec2 offset=vec2(.43*crossWave-.23*flow*swell,.56*wave+curtain*.44*wave);
     vec3 sampleColor=texture2D(map,vMapUv+wet*offset/vec2(340.,288.)).rgb;
     waterColor=mix(waterColor,sampleColor,.84*aqua(sampleColor));
     `}
     float glint=smoothstep(.56,.93,wave)*(.58+.42*swell);
     // Broken reflections on crests, brightest at a grazing angle.
     float crest=1.-smoothstep(.028,.15,abs(wave-.64+.1*crossWave));
     glint+=crest*smoothstep(.05,.76,swell)*(1.-curtain)*(.23+.53*waterSky);
     vec3 light=vec3(.55,.86,1.)*(glint*${id==='s07'?'.085':id==='s08'?'.115':'.2'}+curtain*(.12+.11*wave));
     diffuseColor.rgb=mix(diffuseColor.rgb,waterColor*(1.+wave*.14)+light,wet);
    }
   }
  `)
 }
}

// Elevation here is measured from a vertical, top-down view.
const skyLimit=Math.PI/12

// Camera-centred cylindrical panorama. The horizontal screen spans a half
// turn. Mirror the ends for the additional 45 degrees of look-around.
function forestPanorama(scene,ready){
 const texture=new T.TextureLoader().load(new URL('./forest180-59b676b36c.webp',import.meta.url).href,ready)
 texture.colorSpace=T.SRGBColorSpace
 texture.wrapS=T.MirroredRepeatWrapping
 const uniforms={land:{value:texture},yaw:{value:0},lift:{value:0},moon:{value:0},shift:{value:0},focus:{value:0}}
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,depthTest:true,
  vertexShader:`varying vec2 screen;
   void main(){screen=uv;gl_Position=vec4(position.xy,.99998,1.);}`,
  fragmentShader:`uniform sampler2D land;
   uniform float yaw,lift,moon,shift,focus;
   varying vec2 screen;
   vec3 paint(vec2 uv){
    vec3 c=texture2D(land,uv).rgb;
    if(focus>.01){
     vec2 delta=vec2(.00085,.0025)*focus;
     c=(c*2.+texture2D(land,uv+delta).rgb+texture2D(land,uv-delta).rgb+
       texture2D(land,uv+vec2(delta.x,-delta.y)).rgb+texture2D(land,uv+vec2(-delta.x,delta.y)).rgb)/6.;
    }
    return c;
   }
   void main(){
    float pi=3.14159265;
    float theta=(screen.x-.5)*pi;
    vec3 ray=normalize(vec3(sin(theta-yaw),(.5-screen.y)*.88,cos(theta-yaw)));
    float lon=atan(ray.x,ray.z)/pi+.5;
    lon=.5+(lon-.5)*.66;
    float arc=1.-cos(theta);
    float row=(1.-screen.y-.168*lift+.25*(1.-lift)+.038*arc)/.53;
    if(row<.085)discard;
    float front=smoothstep(.41,.76,row);
    float v=clamp(row,.0,1.);
    if(row>1.)v=1.-.22*sin(min(1.57,(row-1.)*4.));
    vec3 hills=paint(vec2(lon,1.-v));
    vec3 canopy=paint(vec2(lon-.055*yaw+shift,1.-v));
    vec3 c=mix(hills,canopy,front);
    float sky=smoothstep(.09,.208,row);
    float mist=smoothstep(.11,.32,row)*(1.-smoothstep(.32,.63,row));
    c=mix(c,vec3(.55,.72,.77),.12*mist);
    float luma=dot(c,vec3(.24,.64,.12));
    c=mix(c,vec3(.014,.029,.075)+vec3(.066,.14,.31)*luma,moon);
    c*=1.-.66*smoothstep(.71,1.06,row);
    c*=1.-smoothstep(.87,1.27,row);
    c*=smoothstep(.10,.36,screen.y);
    gl_FragColor=vec4(c,sky*smoothstep(.0,.64,lift));
    #include <colorspace_fragment>
   }`
 })
 const dome=new T.Mesh(new T.PlaneGeometry(2,2),material)
 dome.frustumCulled=false;dome.renderOrder=-10000
 scene.add(dome)
 return (a,amount,night,cx,cy,soft)=>{
  dome.visible=amount>.001&&!!texture.image
  uniforms.yaw.value=a;uniforms.lift.value=amount;uniforms.moon.value=night?1:0
  uniforms.shift.value=.018*Math.sin((cx*Math.cos(a)-cy*Math.sin(a))*.003)
  uniforms.focus.value=soft
 }
}
function skyLayer(canvas){
 const layer=document.createElement('canvas'),g=layer.getContext('2d')
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
 canvas.before(layer)
 const paper=canvas.id==='terrain3'?null:document.querySelector('#paper')
 let last=''
 const random=i=>{const n=Math.sin(i*673.43+5.61)*8271;return n-Math.floor(n)}
 function disc(x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()
 }
 function paint(o,a,p,amount){
  const night=!!o.night,low=o.low,w=o.w,h=o.h
  layer.hidden=amount===0||canvas.hidden
  if(paper)paper.style.filter=night?'brightness(.68) saturate(.8)':'none'
  // The sky is the back layer. Never mask the world or its billboard canvas.
  const backing=amount?'transparent':'#000'
  if(canvas.style.backgroundColor!==backing)canvas.style.backgroundColor=backing
  if(layer.hidden)return
  const t=Math.floor(performance.now()*(low?.012:.024))/(low?12:24)
  const key=[w,h,a,p,night,t,low,o.desert].join()
  if(key===last)return
  last=key
  const dpr=Math.min(o.dpr,low?.8:1.35)
  if(layer.width!==Math.round(w*dpr)||layer.height!==Math.round(h*dpr)){
   layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr)
  }
  g.setTransform(dpr,0,0,dpr,0,0)
  const horizon=h*amount*.365,pan=a*w/Math.PI
  const grad=g.createLinearGradient(0,0,0,horizon*1.26)
  const colors=night?['#080e29','#172854','#39507b','#516489','#050917']:['#4384bd','#72b6e0','#bfe1ea','#ffdfa0','#182f32']
  ;[0,.32,.59,.81,1].forEach((v,i)=>grad.addColorStop(v,colors[i]))
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  if(night)for(let i=0;i<155;i++){
   const x=((random(i)*w+pan+w)%w),y=random(301+i)*h*.29-(1-amount)*h*.21
   g.globalAlpha=.55+.35*Math.sin(t*(.7+random(i))+i)
   disc(x,y,.45+random(420+i)**4*1.15,'#fffce0')
  }
  g.globalAlpha=1
  const x=.71*w+pan,y=h*(.155-(1-amount)*.32),r=Math.min(w,h)*.038
  const glow=g.createRadialGradient(x,y,0,x,y,r*5)
  glow.addColorStop(0,night?'#b2e6ffb0':'#fffcd7');glow.addColorStop(.26,night?'#83ccff50':'#ffde938c');glow.addColorStop(1,'transparent')
  g.fillStyle=glow;g.fillRect(0,0,w,horizon*1.2)
  disc(x,y,r,night?'#edfbff':'#fffde4')
  if(night)for(let i=0;i<6;i++)disc(x+Math.cos(i*4)*r*.58,y+Math.sin(i*4)*r*.55,r*(.05+.14*random(i)),'#94bbd858')
  for(let j=0;j<9;j++){
   const span=w*1.6,cx=((w*random(100+j)*1.6+t*(2+j%4)+pan*(.84+j%3*.12)+span)%span)-w*.3
   const cy=(.04+.22*random(70+j)-(1-amount)*.25)*h,R=(.045+.055*random(32+j))*Math.min(w,h)
   g.save();g.translate(cx,cy);g.scale(1,.52)
   const c=g.createLinearGradient(0,-R,0,R*.7)
   c.addColorStop(0,night?'#7990be':'#fffef6');c.addColorStop(1,night?'#283c61':'#b3d4e9')
   g.globalAlpha=night?.32:.68;g.beginPath()
   for(let k=-5;k<=5;k++){
    const rr=R*(.3+.73*random(j*37+k))*(1-Math.abs(k)*.11)
    g.moveTo(k*.46*R+rr,0);g.arc(k*.46*R,0,rr,0,Math.PI*2)
   }
   g.fillStyle=c;g.fill();g.restore()
  }
  for(let j=0;j<4;j++){
   g.fillStyle=(night?['#34436a','#263453','#14233e','#091425']:o.desert?['#f2c685','#db975e','#b26940','#75402e']:['#91b4bd','#63929a','#38656a','#173839'])[j]
   g.beginPath();g.moveTo(0,h)
   for(let i=0;i<=w+4;i+=3){
    const s=(i-pan*(.64+.22*j))/w
    const ridge=.043*Math.cos(s*11+j*5)+.019*Math.sin(s*29+j)+.012*Math.cos(s*57+j*8)
    g.lineTo(i,horizon*(.77+.1*j+ridge*2.1-random(i+j)*(.01+j*.009)))
   }
   g.lineTo(w,h);g.fill()
  }
  const haze=g.createLinearGradient(0,horizon*.88,0,horizon*2.18)
  haze.addColorStop(0,'rgba(0,0,0,0)');haze.addColorStop(.38,night?'#091425':o.desert?'#75402e':'#173839');haze.addColorStop(1,'#000')
  g.fillStyle=haze;g.fillRect(0,0,w,h)
  if(paper)paper.style.filter=night?'brightness(.68) saturate(.8)':'none'
  if(!night)for(let i=0;i<6;i++){
   const bx=((t*w*.033+w*.5+pan*.9)%(w*.95))+.12*w-i*w*.028
   const by=h*(.205+.009*(i%2?i:-i)-(1-amount)*.3)+Math.sin(t*.86+i)*3
   const s=Math.max(3,Math.min(w,h)*.011)*(1-.05*i),f=s*(.45+.51*Math.sin(t*4.8+i*1.8))
   g.strokeStyle='#253e50';g.lineWidth=Math.max(1,s*.19);g.lineCap='round';g.beginPath()
   g.moveTo(bx-s,by-f);g.quadraticCurveTo(bx-.45*s,by-.55*s,bx,by)
   g.quadraticCurveTo(bx+.4*s,by-.55*s,bx+s,by-f);g.stroke()
  }
 }
 return {paint,layer}
}
function softDistance(renderer,scene,camera){
 const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={viewMap:{value:null},zMap:{value:null},radius:{value:0},range:{value:0},texel:{value:new T.Vector2()}}
 const pass=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D viewMap,zMap;uniform vec2 texel;uniform float radius,range;
  void main(){
   float depth=texture2D(zMap,v).x*15999.5+.5;
   float blur=radius*smoothstep(.035,.39,(depth-6000.)/range);
   vec4 c=texture2D(viewMap,v);
   if(blur>.15&&depth<15999.){
    float weight=2.;vec3 sum=c.rgb*2.;
    for(int i=0;i<12;i++){
     float a=float(i)*2.39996;
     vec2 off=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.)*blur*texel;
     vec4 tap=texture2D(viewMap,v+off);
     sum+=tap.rgb*tap.a;weight+=tap.a;
    }
    c.rgb=sum/weight;
   }
   gl_FragColor=c;
   #include <colorspace_fragment>
  }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),pass))
 let target
 return (w,h,radius,range)=>{
  if(radius<.1){renderer.render(scene,camera);return}
  if(!target){
   target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h)})
   uniforms.viewMap.value=target.texture;uniforms.zMap.value=target.depthTexture
  }
  target.setSize(w,h);uniforms.texel.value.set(1/w,1/h)
  uniforms.radius.value=radius;uniforms.range.value=range
  renderer.setRenderTarget(target)
  try{renderer.render(scene,camera)}finally{renderer.setRenderTarget(null)}
  renderer.render(post,ortho)
 }
}

// The tree line sits in world space, in front of the distant panorama.
// Each room batches its two rows of billboards into a single draw call.
function makeTreeLine(ready){
 const map=new T.TextureLoader().load(new URL('./forest_fringe-359497549f.webp',import.meta.url).href,ready)
 map.colorSpace=T.SRGBColorSpace
 const view=new T.Vector2()
 const material=new T.ShaderMaterial({
  uniforms:{foliage:{value:map},look:{value:view}},
  transparent:true,depthWrite:true,depthTest:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`attribute vec2 offset;attribute vec3 style;
   uniform vec2 look;varying vec2 tex;varying vec2 local;varying float shade;varying float opacity;
   void main(){
    float side=style.y;
    float reveal=side==0.0?1.0:smoothstep(.06,.67,look.y*side);
    float grow=smoothstep(.02,.98,look.x)*reveal;
    vec4 p=modelViewMatrix*vec4(position,1.);
    p.xy+=offset*vec2(.82+.18*grow,.35+.65*grow);
    gl_Position=projectionMatrix*p;
    local=uv;tex=vec2((style.x+.008+.984*uv.x)/3.,uv.y);
    shade=style.z;opacity=smoothstep(.02,.60,grow);
   }`,
  fragmentShader:`uniform sampler2D foliage;varying vec2 tex;varying vec2 local;varying float shade;varying float opacity;
   void main(){
    vec4 leaf=texture2D(foliage,tex);
    leaf.a*=opacity*smoothstep(0.,.088,local.y)*smoothstep(0.,.045,min(local.x,1.-local.x));
    if(leaf.a<.065)discard;
    gl_FragColor=vec4(leaf.rgb*shade,leaf.a);
    #include <colorspace_fragment>
   }`
 })
 const gaps={s01:[145,185],s02:[148,184],s03:[139,183],s04:[139,192],s05:[139,191],s06:[149,192],s07:[139,187],s08:[137,190],s09:[152,188]}
 function add(group,id,elevation){
  if(!gaps[id])return null
  const [left,right]=gaps[id],pos=[],off=[],styles=[],uv=[],idx=[]
  const seed=Number(id.slice(1))
  const rand=n=>{let r=Math.sin(n*39.812+seed*73.9)*4718;return r-Math.floor(r)}
  let j=0
  function plant(u,v,size,side,back){
   const x=u*U,y=v*H/288,h=elevation(x,y),z=(y+cr*h)/sr
   const w=size*(1.13+.19*rand(j+31)),base=pos.length/3
   const tile=(j*7+seed+(back?1:0))%3
   const brightness=(back?.53:.83)+.17*rand(j+51)
   for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
    pos.push(x,h,z);off.push((a-.5)*w,(b-.067)*size)
    styles.push(tile,side,brightness);uv.push(j%2?a:1-a,b)
   }
   idx.push(base,base+1,base+2,base,base+2,base+3);j++
  }
  for(const back of [true,false]){
   for(const [a,b] of [[10,left-15],[right+15,330]]){
    const n=back?5:4
    for(let i=0;i<n;i++){
     const u=mix(a,b,(i+.5)/n)+(rand(j)-.5)*8
     const v=(back?5:18)+rand(j+13)*8
     plant(u,v,(back?71:48)+rand(j+39)*24,0,back)
    }
   }
  }
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const u=side===1?9:331
   plant(u+rand(j)*5,27+21*i+rand(j+18)*5,56+24*rand(j+9),side,i%2===0)
  }
  const geometry=new T.BufferGeometry()
  for(const [attr,arr,n] of [['position',pos,3],['offset',off,2],['style',styles,3],['uv',uv,2]])geometry.setAttribute(attr,new T.Float32BufferAttribute(arr,n))
  geometry.setIndex(idx)
  const trees=new T.Mesh(geometry,material)
  trees.renderOrder=-8000;trees.frustumCulled=false;group.add(trees)
  return trees
 }
 return {add,view}
}

export function create(canvas){
 const clock={value:0,sky:{value:0}}
 const bamboo=new Image()
 bamboo.onload=()=>revision++
 bamboo.src=new URL('./bamboo_card-fcd8294ccd.webp',import.meta.url).href

 const solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// Filter RGB inside the original cutout. A native canvas blur alone would
 // thin leaves and expose the sky behind them.
 const softened=new WeakMap()
 function focusedCard(image,y){
  if(soft<.01||quality||!('filter' in CanvasRenderingContext2D.prototype))return image
  const radius=soft*smooth(.035,.35,(oy-y)/high)
  if(radius<.14)return image
  const tier=Math.ceil(radius*3)
  let copies=softened.get(image)
  if(!copies){copies=[];softened.set(image,copies)}
  if(!copies[tier]){
   const c=document.createElement('canvas'),g=c.getContext('2d')
   c.width=Math.min(384,image.width);c.height=Math.round(image.height*c.width/image.width)
   g.drawImage(image,0,0,c.width,c.height)
   g.globalCompositeOperation='source-atop'
   g.filter='blur('+Math.max(.65,c.width*tier*.006)+'px)'
   g.drawImage(image,0,0,c.width,c.height)
   copies[tier]=c
  }
  return copies[tier]
 }
 // 每種背景只取樣一次，草叢以地圖座標固定在草地上。
 const meadows=new Map()
 function meadow(id,im,field){
  if(!id||id.startsWith('desert'))return []
  if(meadows.has(id))return meadows.get(id)
  const c=document.createElement('canvas');c.width=85;c.height=72
  const g=c.getContext('2d');g.drawImage(im,0,0,85,72)
  const px=g.getImageData(0,0,85,72).data,points=[]
  for(let i=0;i<280&&points.length<46;i++){
   const u=6+(i*37+i*i*11)%73,v=5+(i*23+Math.floor(i/73)*7)%61
   const j=4*(u+85*v),x=(u+.5)*W/85,y=(v+.5)*H/72
   if(px[j+1]<97||px[j+1]<px[j]*.94||px[j+1]<px[j+2]*1.48||px[j+3]<200||shore(field,x,y)>0)continue
   if(art[id]?.some(d=>Math.abs(x-d.x)<d.rx&&Math.abs(y-d.y)<d.ry))continue
   points.push([x,y,i*2.39,relief(id,x,y),terrace(id,x,y)])
  }
  meadows.set(id,points)
  return points
 }
 let nightScene=false,quiet=false,detail={}
 function drawMeadow(ctx,e,focus,t,list){
  const x0=e.m.rx*W,y0=e.m.ry*H
  ctx.save();ctx.setTransform(k,0,0,k,0,0)
  const flowers=e.m.sc==='s09'
  // Static tufts need no per-frame bridge triangle lookup.
  const stride=quality?4:1
  for(let i=0;i<e.grass.length;i+=stride){
   const [u,v,s,h,rise]=e.grass[i],x=x0+u,y=y0+v
   const dx=x-cx,dz=(y-cy+h*cr)/sr
   const a=ox+cos*dx-sin*dz,b=oy+sp*(sin*dx+cos*dz)-cp*(h+rise)
   if(a<-16||a>wide+16||b<-20||b>high+132)continue
   const touch=detail.grass!==false&&focus&&!focus.air&&!focus.fly&&Math.abs(x-focus.x)<32&&Math.abs(y-focus.y)<32?1-Math.min(1,Math.hypot(x-focus.x,y-focus.y)/32):0
   const gust=quiet||detail.wind===false?0:1.8*Math.sin(t*1.65+s)+1.2*Math.sin(t*.9+x*.02)
   const bend=gust+touch*((x-focus.x)*cos-(y-focus.y)*sin/sr>0?7:-7)
   ctx.globalAlpha=.76*edgeAlpha(u,v,e.edges)
   for(let j=-1;j<=1;j++){
    const h=(j?6:9)*(1-.5*touch),ax=a+j*2
    ctx.fillStyle=nightScene?(j?'#35564c':'#7a9862'):(j?'#51732d':'#a6bd49')
    ctx.beginPath();ctx.moveTo(ax-1.4,b);ctx.quadraticCurveTo(ax-1,b-h*.67,ax+bend+j*5,b-h);ctx.lineTo(ax+1.5,b);ctx.fill()
   }
   if(quiet||detail.particles===false||i%3!==0)continue
   if(nightScene&&i%2===0&&(!flowers||i%8===0)){
    const mx=a+8*Math.sin(s+t),my=b-19+6*Math.cos(s+t*.83)
    ctx.globalAlpha*=.6+.39*Math.sin(s+t*2)
    ctx.fillStyle='#ebff7b50';ctx.beginPath();ctx.arc(mx,my,4.5,0,7);ctx.fill()
    ctx.fillStyle='#ffff9e';ctx.beginPath();ctx.arc(mx,my,1.65,0,7);ctx.fill()
   }else if(flowers){
    // Horizontal drift follows the world axes. Height projects with camera pitch.
    const z=(i%5)*.25,phase=(s+t*(.18+z*.11))%1
    const drift=phase*26+gust*3,side=6*Math.sin(s+t*1.6)
    const px=a+cos*drift-sin*side,ground=b+sp*(sin*drift+cos*side)
    const py=ground-(1-phase)*cp*(68+62*z),size=2.5+z*1.7
    const opacity=ctx.globalAlpha*Math.sin(Math.PI*phase)
    const drawPetal=()=>{
     ctx.save();ctx.setTransform(k,0,0,k,px*k,py*k)
     ctx.globalAlpha=opacity
     ctx.rotate(s+t*1.9)
     ctx.fillStyle=nightScene?'#eda2ca':z>.5?'#ffdcdf':'#fa9da9'
     ctx.beginPath();ctx.ellipse(0,0,size,size*(.27+.36*Math.abs(Math.cos(t*3+s))),0,0,7);ctx.fill()
     ctx.restore()
    }
    if(quality)drawPetal()
    else list.push({card:true,x,y,depth:ground,f:drawPetal})
   }else if(i%9===0){
    const f=(s+t*.265)%1
    ctx.globalAlpha*=Math.sin(Math.PI*f)
    ctx.fillStyle='#c6cf62'
    ctx.beginPath();ctx.ellipse(a+gust*4+f*24,b-85+85*f,3.4,1.9,s+t*2,0,7);ctx.fill()
   }
  }
  ctx.restore()
 }
 // Keep each splash at its original footprint, including after the hero steps out.
 const wakes=Array.from({length:6},()=>({born:-Infinity}))
 let wetBefore=false,airBefore=false,nextWake=0,wakeIndex=0,wakeTime=0,stepsWet=false
 function wakeUpdate(o){
  const f=o.focus,t=o.gameTime
  if(!f||!Number.isFinite(t)||level!==o.level||wakeTime>t||o.detail?.water===false||o.reduceMotion){
   if(stepsWet)for(const w of wakes)w.born=-Infinity
   stepsWet=wetBefore=airBefore=false;nextWake=0;wakeTime=0
   return
  }
  wakeTime=t
  const wet=!!o.wading,moving=f.moving||f.roll>0
  if(wet&&(airBefore||!wetBefore||t>=nextWake||moving&&nextWake-t>.3)){
   const w=wakes[wakeIndex++%wakes.length],impact=airBefore||f.roll>0
   w.x=f.x;w.y=f.y;w.born=t;w.size=impact?34:moving?26:17
   w.drops=impact?18:!wetBefore?12:moving?6:0
   w.lift=impact?26:14
   nextWake=t+(moving?(f.moving===2?.15:.23):1.12)
   stepsWet=true
  }
  wetBefore=wet;airBefore=!!f.air||f.z>0
 }
 function drawWakes(ctx){
  if(!stepsWet)return
  stepsWet=false
  ctx.save();ctx.setTransform(k,0,0,k,0,0)
  ctx.strokeStyle='#c6faff';ctx.fillStyle='#dcffff';ctx.lineWidth=1.45
  for(const w of wakes){
   const age=wakeTime-w.born
   if(age<0||age>1)continue
   stepsWet=true
   const [x,y]=project(w.x,w.y)
   for(let i=0;i<(quality?1:2);i++){
    const p=(age-i*.115)/.88
    if(p<0||p>=1)continue
    const r=6+w.size*p
    ctx.globalAlpha=.76*(1-p)**1.35
    ctx.beginPath();ctx.ellipse(x,y,r,r*sp,0,0,7);ctx.stroke()
   }
   if(age>.54||detail.particles===false)continue
   ctx.beginPath();ctx.globalAlpha=.93
   for(let i=0;i<w.drops;i+=quality?2:1){
    const a=i*2.4+w.born*7+angle,p=age/(.3+.06*(i%5))
    if(p>=1)continue
    const radius=5+p*w.size*(.6+(i%4)*.18)
    const u=x+Math.cos(a)*radius,v=y+sp*Math.sin(a)*radius-cp*w.lift*4*p*(1-p)
    ctx.moveTo(u+1,v);ctx.ellipse(u,v,1,1+1.3*(1-p),0,0,7)
   }
   ctx.fill()
  }
  ctx.restore()
 }
 function visibleCards(ctx,list,focus){
 drawWakes(ctx)
 const t=clock.value,foot=focus&&detail.fade!==false?project(focus.x,focus.y):null
 for(const e of cache.values()){
  if(!e.group.visible)continue
  drawMeadow(ctx,e,focus,t,list)
  // The hero is on a second canvas. Punch out only the nearer faces of
  // the landmark, preserving the open space between roots and columns.
  const mesh=e.group.userData.landmark
  if(focus&&mesh&&!focus.fly&&!focus.flyOk&&!(focus.air&&focus.z>45)){
   const hero=list.find(o=>o.main)
   const dx=focus.x-e.m.rx*W,dy=focus.y-e.m.ry*H
   const shrine=e.m.sc==='s06'
   if(hero&&Math.abs(dx-(shrine?176:89)*U)<155&&Math.abs(dy-(shrine?76:96)*U)<150){
    const drawHero=hero.f
    hero.f=()=>{
     drawHero()
     const pos=mesh.array,g=height(focus.x,focus.y),z=(dy+cr*g)/sr
     const [hx,hy]=project(focus.x,focus.y)
     const plane=sin*dx+cos*z
     const p=new Float32Array(6)
     ctx.save();ctx.setTransform(k,0,0,k,0,0)
     ctx.beginPath();ctx.rect(hx-48,hy-104,96,112);ctx.clip()
     ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000'
     ctx.beginPath()
     for(let i=0;i<pos.length;i+=9){
      let depth=0
      for(let j=0;j<3;j++){
       const n=i+3*j,x=pos[n]+e.group.position.x-cx,b=pos[n+2]+e.group.position.z-cy/sr
       depth+=sin*pos[n]+cos*pos[n+2]
       p[j*2]=ox+cos*x-sin*b
       p[j*2+1]=oy+sp*(sin*x+cos*b)-cp*pos[n+1]
      }
      if(depth<=plane*3||Math.min(p[0],p[2],p[4])>hx+48||Math.max(p[0],p[2],p[4])<hx-48)continue
      const a=(p[2]-p[0])*(p[5]-p[1])>(p[4]-p[0])*(p[3]-p[1])?2:4
      ctx.moveTo(p[0],p[1]);ctx.lineTo(p[a],p[a+1]);ctx.lineTo(p[6-a],p[7-a]);ctx.closePath()
     }
     ctx.fill();ctx.restore()
    }
   }
  }
  if(e.m.sc==='s01'&&bamboo.complete&&bamboo.naturalWidth){
    for(const [cx0,cy0,size] of rooms.s01[3]){
     const grove=bambooGroups[+(size>55)]
     for(const [du,dv,factor] of grove){
     const u=cx0+du*size,v=cy0+dv*size
     const x=e.m.rx*W+u*U,y=e.m.ry*H+v*H/288,[a,b]=project(x,y),h=size*U*factor,w=h*.71
     if(a<-.56*w||a>wide+.56*w||b<-.08*h||b>high+1.06*h)continue
     const f=()=>{
      ctx.save();ctx.setTransform(((du<0)!==(cx0%2===0)?-1:1)*k,0,0,k,a*k,b*k)
      if(foot&&Math.abs(foot[0]-a)<w*.42&&foot[1]<=b&&foot[1]>b-h)ctx.globalAlpha=.22
      ctx.globalAlpha*=mix(edgeAlpha(u*U,v*H/288,e.edges),1,skyMix)
      if(!quiet&&detail.wind!==false)ctx.rotate(.016*Math.sin(t*1.55+x*.023)+.009*Math.sin(t*2.5+y*.03))
      ctx.drawImage(focusedCard(bamboo,b),-w*.5,-h*.97,w,h);ctx.restore()
     }
     list.push({card:true,x,y,depth:b,f})
     }
    }
   }
   for(const model of e.models){
   const d=model.userData.source
   if(d.attached||d.built||model.userData.depthSprite)continue
   const x=d.x+e.m.rx*W,y=d.y+e.m.ry*H,q=project(x,y)
   const factor=d.name==='巨菇'&&!d.rise?.86:1
   const w=d.w*U*factor,h=d.h*U*factor
   if(q[0]<-w||q[0]>wide+w||q[1]<0||q[1]>high+h)continue
   const f=()=>{
    const u=(d.left*U-d.x)*factor,v=(d.top*H/288-d.y)*factor
    ctx.save();ctx.setTransform(k,0,0,k,q[0]*k,q[1]*k)
    ctx.fillStyle='rgba(21,28,12,.31)';ctx.beginPath();if(d.name==='古林石拱門'){
     for(const side of [-1,1]){ctx.moveTo(side*10*U+6*U,0);ctx.ellipse(side*10*U,0,6*U,d.ry*sp*.66,0,0,7)}
    }else ctx.ellipse(0,0,d.rx,d.ry*sp,0,0,7)
    ctx.fill()
    if(foot){
     const p=foot
     if(p[1]<q[1]&&p[1]>q[1]+v-12&&p[0]>q[0]+u-9&&p[0]<q[0]+u+w+9)ctx.globalAlpha=(d.name==='茶樹'||d.bush) ? .26 : .37
    }
    if(!quiet&&detail.wind!==false&&(d.bush||d.name==='茶樹'||d.name==='巨菇'))ctx.rotate(.012*Math.sin(t*1.6+x*.04+y*.007))
    const edge=edgeAlpha(d.x,d.y,e.edges)
    ctx.globalAlpha*=d.name==='巨菇'&&!d.rise?Math.sqrt(edge)*mix(edge,1,skyMix):mix(edge,1,skyMix);ctx.drawImage(focusedCard(d.c,q[1]),u,v,w,h)
    ctx.restore()
   }
   list.push({card:true,x,y,depth:q[1],f})
  }
 }
}

 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.5,16000)
 const sky=skyLayer(canvas),renderFocus=softDistance(renderer,scene,camera)
 let soft=0,skyMix=0,sandView=false
 const cache=new Map(),wood=new T.MeshLambertMaterial({color:0x795039}),stone=new T.MeshLambertMaterial({color:0x80786a})
 const sun=new T.DirectionalLight(0xffefcf,1.8);sun.position.set(-150,350,120)
 scene.add(sun,new T.HemisphereLight(0xfff9ea,0x819885,1.9))
 let level,quality,tick=0,angle=0,pitch=.91,cos=1,sin=0,sp=1,cp=0,cx,cy,scale,k,wide,high,ox,oy,last=''
 const geometry=(pos,uv,idx)=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  return g
 }
 let revision=0,previous=''
 const panorama=forestPanorama(scene,()=>revision++)
 const fringe=makeTreeLine(()=>revision++)
 const trees=[0,1,2].map(i=>{
  const map=new T.TextureLoader().load(new URL('../../muzha/img/t_tree'+i+'.webp',import.meta.url).href,()=>revision++)
  map.colorSpace=T.SRGBColorSpace
  return new T.SpriteMaterial({map,alphaTest:.3})
 })
 // 同種場景的地形頂點完全相同。邊界、設施與道路貼圖仍按房間繪製。
 const meshes=new Map()
 function build(m,im,edges){
  revision++
  const {rx,ry,sc:id}=m,group=new T.Group()
  group.position.set(rx*W,0,ry*H/sr)
  const tex=new T.CanvasTexture(frameTexture(underlay(id,im),m,edges));tex.colorSpace=T.SRGBColorSpace
  tex.minFilter=T.LinearMipMapLinearFilter
  const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
  const field=bankField(id,im)
  const elevation=(x,y)=>id?relief(id,x,y):m.height(x,y)
  let terrain=id&&meshes.get(id)
  if(!terrain){
  const shade=[]
  const pos=[],uv=[],idx=[],n=field?(quality?104:208):(quality?52:104),b=field?(quality?88:176):(quality?44:88)
  for(let j=0;j<=b;j++)for(let i=0;i<=n;i++){
   const x=i*W/n,y=j*H/b,h=elevation(x,y),a=j*(n+1)+i
   const drop=shore(field,x,y)
   const rim=field?Math.min(1,Math.hypot(shore(field,x-3,y)-shore(field,x+3,y),shore(field,x,y-3)-shore(field,x,y+3))/10):0
   if(field)shade.push(1-rim*.39,1-rim*.46,1-rim*.51)
   pos.push(x,h-drop,(y+h*cr)/sr);uv.push(i/n,1-j/b)
   if(i&&j)idx.push(a-n-2,a-1,a,a-n-2,a,a-n-1)
  }
  terrain=geometry(pos,uv,idx)
  if(field)terrain.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  if(id)meshes.set(id,terrain)
  }
  if(field)mat.vertexColors=true
  const groundMesh=new T.Mesh(terrain,mat)
  groundMesh.renderOrder=-9000
  group.add(groundMesh)
  // Give each tread its painted top and a closed stone or timber riser.
  const deckMat=(spans[id]||['s05','s06','s07'].includes(id))?new T.MeshBasicMaterial({map:new T.CanvasTexture(im),side:T.DoubleSide}):mat
  if(deckMat!==mat)deckMat.map.colorSpace=T.SRGBColorSpace
  const picks=structures(group,id,elevation,deckMat,solid)
  const cliffMaterial=buildHeights(group,id,mat,elevation)
  mat.transparent=true
  mat.forceSinglePass=true
  if(wetRooms.has(id))animateWater(mat,id,clock,quality)
  const boards=[],sides=[]
  for(const [x0,y0,x1,y1,w,count,kind] of (rooms[id]?.[1]||m.paths||[])){
   if(ledges[id]&&!kind)continue
   const len=Math.hypot(x1-x0,y1-y0),dx=(y1-y0)/len,dz=(x0-x1)/len
   const point=(f,d)=>[(mix(x0,x1,f)+dx*d*w)*U,(mix(y0,y1,f)+dz*d*w)*U]
   const h0=elevation(...point(0,0)),h1=elevation(...point(1,0))
   for(let j=0;j<count;j++){
    const f=(j+.5)/count,pt=point(f,0)
    const h=kind?Math.max(elevation(...pt)+1,mix(h0,h1,f)+5):elevation(...pt)+1
    const corners=[[j/count,-.5],[j/count,.5],[(j+1)/count,.5],[(j+1)/count,-.5]].map(([t,d])=>point(t,d))
    const top=corners.map(([x,y])=>[x,h,(y+cr*h)/sr])
    const floor=top.map(([x,z,y])=>[x,h-(kind?5:3),y])
    boards.push({corners,top})
    for(let t=0;t<4;t++){
     if(!kind&&(t===0||t===2))continue
     const l=(t+1)%4
     sides.push({points:[top[t],top[l],floor[l],floor[t]],wood:kind==='wood'})
    }
   }
  }
  function pack(data,material,top){
   if(!data.length)return
   const p=[],v=[],ix=[]
   for(const cell of data){
    const a=p.length/3
    for(const xy of (top?cell.top:cell.points))p.push(...xy)
    if(top)for(const [x,y] of cell.corners)v.push(x/W,1-y/H)
    ix.push(a,a+1,a+2,a,a+2,a+3)
   }
   const g=geometry(p,v,ix);if(!top)g.computeVertexNormals()
   group.add(new T.Mesh(g,material))
  }
  pack(boards,mat,true);pack(sides.filter(s=>s.wood),wood,false);pack(sides.filter(s=>!s.wood),stone,false)
  const crowns=[]
  for(const [u,v,size] of rooms[id]?.[3]||[]){
   if(id==="s01")continue
   const h=elevation(u*U,v*U),tree=new T.Sprite(trees[(u+v)%3].clone())
   tree.material.transparent=true;tree.material.depthWrite=false;tree.material.alphaTest=.08;crowns.push([tree,u*U,v*U])
   tree.center.set(.5,.04);tree.scale.set(size*U*.81,size*U,1)
   tree.position.set(u*U,h+1,(v*U+cr*h)/sr);group.add(tree)
  }
  // Camera-facing drawing shares a 3D foot point and a top plane with its collision volume.
  const models=[]
  for(const d of artCache.get(id)||[]){
   const bottom=elevation(d.x,d.y),height=d.rise?12*d.rise:d.h*U
   const model=new T.Group()
   model.position.set(d.x,bottom,(d.y+bottom*cr)/sr)
   model.userData.source=d
   const shape=new T.CylinderGeometry(d.rx,d.rx,height,12)
   shape.scale(1,1,d.ry/(sr*d.rx));shape.translate(0,height/2,0)
   shape.computeBoundingBox()
   const volume=new T.Mesh(shape,stone)
   volume.visible=false
   model.add(volume);group.add(model);models.push(model)
   // Render low rocks through the terrain's depth buffer, never over the cliff overlay.
   if(d.name==='岩石'&&d.c){
    const map=new T.CanvasTexture(d.c);map.colorSpace=T.SRGBColorSpace
    const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:true,depthWrite:true,alphaTest:.28,transparent:false}))
    sprite.center.set((d.x/U-d.left)/d.w,1-(d.y*288/H-d.top)/d.h)
    sprite.scale.set(d.w*U,d.h*H/288,1)
    sprite.position.y=terrace(id,d.x,d.y)-shore(field,d.x,d.y)+.45
    model.add(sprite);model.userData.depthSprite=sprite
   }
  }
  const border=fringe.add(group,id,elevation)
  scene.add(group)
  return {group,border,field,picks,edges,grass:meadow(id,im.cardArt||im,field),crowns,models,byShape:new Map(models.map(o=>[o.userData.source.pts,o])),tex,mat,m,dispose(){scene.remove(group);for(const [tree] of crowns)tree.material.dispose();for(const o of models){const s=o.userData.depthSprite;if(s){s.material.map.dispose();s.material.dispose()}}group.traverse(o=>{if(o.isMesh&&(!id||o!==groundMesh))o.geometry.dispose()});cliffMaterial?.dispose();if(deckMat!==mat){deckMat.map.dispose();deckMat.dispose()}tex.dispose();mat.dispose()}}
 }
 function collisionTop(rx,ry,d){
  const e=cache.get(rx+','+ry)
  const obj=e?.byShape.get(d.pts)
  return obj?obj.children[0].geometry.boundingBox.max.y:12*d.rise
 }
 function clear(){artCache.delete("s01");previous="";for(const e of cache.values())e.dispose();cache.clear();for(const geo of meshes.values())geo.dispose();meshes.clear()}
 function height(x,y){
  const rx=Math.floor(x/W),ry=Math.floor(y/H),entry=cache.get(rx+','+ry)
  if(!entry)return 0
  const u=x-rx*W,v=y-ry*H
  return entry.m.sc?relief(entry.m.sc,u,v):entry.m.height(u,v)
 }
 function deckRise(x,y){
  const rx=Math.floor(x/W),ry=Math.floor(y/H),e=cache.get(rx+','+ry)
  if(!e)return 0
  const rise=terrace(e.m.sc,x-rx*W,y-ry*H)
  if(rise)return rise
  const drop=shore(e.field,x-rx*W,y-ry*H)
  if(!e.picks.length)return -drop
  const u=(x-rx*W)/refU,v=(y-ry*H)/refV
  for(const [a,b,c,h,j,k] of e.picks){
   const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex
   if(Math.abs(det)<1e-6)continue
   const s=((u-a[0])*ey-(v-a[1])*ex)/det,t=((v-a[1])*dx-(u-a[0])*dy)/det
   if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)return h+s*(j-h)+t*(k-h)
  }
  return -drop
 }
 function project(x,y,h){
  const extra=h===undefined?deckRise(x,y):0
  if(h===undefined)h=height(x,y)
  const a=x-cx,b=(y-cy+h*cr)/sr
  return [ox+cos*a-sin*b,oy+sp*(sin*a+cos*b)-cp*(h+extra)]
 }
 function raisedPoint(x,y,h){
  const [a,b]=project(x,y)
  return [a,b-cp*h]
 }
 function inverse(x,y){
  const u=x/scale-ox,v=y/scale-oy
  let a,b,h=0,extra=0
  for(let i=0;i<(sandView&&sp<.6?9:3);i++){
   const z=(v+cp*(h+extra))/sp
   a=cx+cos*u+sin*z;b=cy+sr*(cos*z-sin*u)-h*cr;h=height(a,b);extra=deckRise(a,b)
  }
  return {x:a,y:b}
 }
 function ground(ctx){
  ctx.setTransform(k*cos,k*sp*sin,-k*sin/sr,k*sp*cos/sr,k*(ox-cos*cx+sin*cy/sr),k*(oy-sp*(sin*cx+cos*cy/sr)))
 }
 function anchor(ctx,x,y,fn,lift=0){
  const q=project(x,y)
  ctx.save()
  ctx.setTransform(k,0,0,k,(q[0]-x)*k,(q[1]-y+lift)*k)
  try{fn()}finally{ctx.restore()}
 }
 function delta(x,y){
  const a=x*cos+y*sin/sp,b=sr*(-x*sin+y*cos/sp),f=Math.hypot(x,y)/(Math.hypot(a,b)||1)
  return [a*f,b*f]
 }
 function view(a,p){angle=clamp(a,-Math.PI/4,Math.PI/4);pitch=clamp(p,skyLimit,1.36)}
 function draw(o){
  sandView=!!o.desert
  wakeUpdate(o)
  if(level!==o.level||quality!==o.low){clear();level=o.level;quality=o.low}
  scale=o.sc;k=scale*o.dpr;wide=o.w/scale;high=o.h/scale
  cx=o.x+wide/2;cy=o.y+high/2;ox=wide/2+o.sx;oy=high/2+o.sy
  skyMix=1-smooth(skyLimit,.72,pitch)
  fringe.view.set(skyMix,angle)
  oy+=high*.125*skyMix*smooth(.5,.85,o.zoom||1)
  detail=o.detail||{}
  soft=detail.blur===false?0:smooth(1,2,o.zoom||1)
  sky.paint(o,angle,pitch,skyMix)
  panorama(angle,o.desert?0:skyMix,o.night,cx,cy,soft)
  const filter=o.night?'brightness(.69) saturate(.85) hue-rotate(18deg)':'none'
  if(canvas.style.filter!==filter)canvas.style.filter=filter
  cos=Math.cos(angle);sin=Math.sin(angle);sp=Math.sin(pitch);cp=Math.cos(pitch)
  const width=Math.round(o.w*Math.min(o.dpr,quality?.78:1.45)),height=Math.round(o.h*Math.min(o.dpr,quality?.78:1.45))
  if(last!==width+','+height){renderer.setSize(width,height,false);last=width+','+height}
  Object.assign(camera,{left:-ox,right:wide-ox,top:oy,bottom:oy-high})
  camera.position.set(cx+sin*cp*6000,sp*6000,cy/sr+cos*cp*6000)
  camera.lookAt(cx,0,cy/sr);camera.updateProjectionMatrix()
  const mx=.5*(Math.abs(cos)*wide+Math.abs(sin)*high/sp)+100,my=sr*.5*(Math.abs(sin)*wide+Math.abs(cos)*high/sp)+140
  tick++
  let wet=false
  for(const e of cache.values())e.group.visible=false
  for(let j=Math.max(0,Math.floor((cy-my)/H));j<=Math.min(o.rows,Math.floor((cy+my)/H));j++)
   for(let i=Math.max(0,Math.floor((cx-mx)/W));i<=Math.min(o.cols-1,Math.floor((cx+mx)/W));i++){
    const key=i+','+j
    let e=cache.get(key)
    if(!e){
     const m=o.room(i,j)
     if(!m)continue
     const im=o.paint(m)
     if(!im)continue
     const edges=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>{
      const x=i+dx,y=j+dy
      return x<0||x>=o.cols||y<0||y>=o.rows||j===o.rows||!o.room(x,y)
     })
     e=build(m,im,edges);cache.set(key,e)
    }
    if(e.border)e.border.visible=skyMix>.02&&j<=Math.floor(cy/H)
    e.group.visible=true;e.used=tick;if(wetRooms.has(e.m.sc))wet=true
   }
  for(const [key,e] of cache)if(!e.group.visible&&(tick-e.used>150||cache.size>15)){e.dispose();cache.delete(key)}
  const rate=quality?12:24
  nightScene=!!o.night;quiet=!!o.reduceMotion
  clock.sky.value=detail.water===false?-1:cp*(nightScene?.62:1)
  clock.value=Math.floor(performance.now()*.001*rate)/rate

  const wind=quality||quiet||detail.wind===false?0:Math.floor(clock.value*10)/10
  let treesVisible=false,occlusionChanged=false
  const feet=o.focus&&detail.fade!==false?project(o.focus.x,o.focus.y):null
  for(const e of cache.values())if(e.group.visible)for(const [tree,u,v] of e.crowns){
   treesVisible=true
   const [a,b]=project(e.m.rx*W+u,e.m.ry*H+v)
   tree.material.rotation=wind?.015*Math.sin(wind*1.45+u*.08):0
   const opacity=feet&&Math.abs(feet[0]-a)<tree.scale.x*.4&&feet[1]<b&&feet[1]>b-tree.scale.y?.32:1
   if(opacity!==tree.material.opacity){tree.material.opacity=opacity;occlusionChanged=true}
  }
  const key=[last,revision,angle,pitch,cx,cy,scale,ox,oy,soft,o.night,wet&&detail.water!==false?clock.value:-1,treesVisible?wind:0].join('|')
  if(occlusionChanged||previous!==key){renderFocus(width,height,soft*(quality?1.8:3.8)*height/o.h,high);previous=key}
  return [cx-mx,cy-my,cx+mx,cy+my]
 }
 return {hideSky(){sky.layer.hidden=true},draw,deckRise,visibleCards,collisionTop,clear,project,raisedPoint,inverse,anchor,ground,view,delta,get angle(){return angle},get pitch(){return pitch}}
}