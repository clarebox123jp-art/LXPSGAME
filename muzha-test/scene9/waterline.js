(function(root){
// positive polygons = wet candidates, ! = dry overrides, ~ = visual flow only
const outlines={
s03:['27 100 42 81 67 75 93 78 105 88 94 93 81 104 42 110','12 243 48 251 85 266 148 257 204 255 198 274 154 275 105 293 47 281','233 280 252 264 282 264 319 250 314 272 270 286'],
s04:['~174 0 203 0 196 21 210 31 194 44 215 62 218 86 234 100 196 110 186 94 196 85 191 59 173 46 190 32 174 19','~193 111 217 111 211 131 193 133','180 141 194 129 212 132 210 143 232 147 246 173 222 174 214 158 188 153','184 222 196 210 223 207 227 241 198 235','265 209 312 201 329 214 300 230 271 234','!214 175 253 172 274 246 229 249'],
s07:['256 281 277 265 313 254 341 260 365 277 354 292 317 293 301 301 278 292'],
s08:['9 122 59 110 82 106 107 118 126 135 90 148 55 157 28 139','117 98 144 84 187 89 198 102 147 108','219 86 240 78 269 77 251 94 227 100','320 118 352 114 371 130 336 139','237 158 265 142 299 141 311 154 282 181 249 181','91 183 139 164 155 181 132 201 97 199','210 257 246 244 271 219 296 222 360 236 326 260 261 268 230 278','50 264 90 273 160 269 182 294 145 308 68 304','!151 234 192 222 235 281 196 300','!210 180 330 178 330 209 214 211'],
tea_day:['86 309 96 295 115 295 122 301 153 302 167 308 186 315 201 322 188 330 171 332 151 327 136 333 102 327 94 317','~16 271 34 252 46 258 39 277 20 280','~18 217 49 230 55 256 39 258','~79 296 107 287 114 295 89 306','!36 268 87 250 115 264 115 285 79 299 38 284','!109 319 124 312 142 321 134 329 113 325','!153 298 200 303 200 320 180 315'],
/* ★ 12-23 沙漠換了新九區圖(desert_v2)：舊圖的水界對不上，改成新圖 2(黑貓綠洲)、5(香料水市)、7(月白龍骨灣)三個水池的輪廓(由 dz3d.js 可走遮罩的淺水區描出，220×220 座標) */
desert2:['28 151 31 163 38 165 41 173 45 173 52 185 69 186 73 180 82 179 86 171 93 171 89 162 83 162 70 148 62 149 56 136 43 140'],
desert5:['146 30 146 35 154 41 155 49 166 50 168 53 165 61 167 65 180 69 183 64 198 61 194 53 186 44 193 39 193 30 186 32 184 36 182 34 182 23 177 23 174 26 158 23'],
desert7:['218 139 212 139 213 132 211 130 207 130 205 127 191 126 186 133 184 132 175 139 171 138 168 140 157 136 147 141 140 148 138 153 135 154 138 162 143 160 144 166 150 171 155 170 154 176 162 176 167 181 205 180 206 176 203 171 196 168 207 157 214 159 218 156']}
outlines.tea_night=outlines.tea_day
function inside(a,x,y){let yes=false;for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)if((a[i+1]>y)!=(a[j+1]>y)&&x<(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])+a[i])yes=!yes;return yes}
function build(key,w,h,rgba){
let desert=key.startsWith('desert'),tea=key.startsWith('tea'),W=desert?220:tea?520:390,H=desert?220:tea?347:330
let mask=new Uint8Array(w*h)
for(let line of outlines[key]||[]){
let mode=line[0]=='!'?0:line[0]=='~'?2:1,a=line.replace(/^[!~]/,'').split(' ').map((v,i)=>+v*(i%2?h/H:w/W))
let xs=a.filter((_,i)=>!(i%2)),ys=a.filter((_,i)=>i%2)
let end=Math.min(h,Math.ceil(Math.max(...ys))),right=Math.min(w,Math.ceil(Math.max(...xs)))
for(let y=Math.max(0,Math.floor(Math.min(...ys)));y<end;y++)for(let x=Math.max(0,Math.floor(Math.min(...xs)));x<right;x++){
if(!inside(a,x+.5,y+.5))continue
let p=y*w+x,i=p*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2]
mask[p]=mode&&((g>r+3&&b>=r-3&&b>g*.75)||(b>r+10&&b>g*.86)||(mode===2&&b>145&&g>140&&b>=r))?mode:0
}}
if(root.MzSurface?.data[key])for(let p=0;p<mask.length;p++)if(mask[p]&&root.MzSurface.surface(key,(p%w+.5)/w,((p/w|0)+.5)/h))mask[p]=0
return {key,w,h,mask}}
function at(m,u,v){return m&&u>=0&&v>=0&&u<1&&v<1?m.mask[Math.floor(v*m.h)*m.w+Math.floor(u*m.w)]:0}
function foot(m,u,v,a={}){
let wet=!root.MzSurface?.surface(m?.key,u,v)&&!(a.bridge||a.air||a.flying||a.fly>0||a.jump||a.z>0||a.grounded===false||a.blocked)&&at(m,u,v)===1
return {wet,submerge:wet?Math.min(.52,Math.max(.06,a.depth??.22)):0,ripple:wet&&!a.still}}
function deck(x,y,links=[],radius=.55){return links.some(([a,b,c,d])=>{let i=c-a,j=d-b,t=Math.max(0,Math.min(1,((x-a)*i+(y-b)*j)/(i*i+j*j||1)));return Math.hypot(x-a-t*i,y-b-t*j)<=radius})}
root.MzWaterline={build,foot,at,deck,outlines}
})(globalThis)