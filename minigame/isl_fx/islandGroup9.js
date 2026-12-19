(function(){
'use strict';
// Coordinates in 450 x 337.5. First list wind/current, second sea.
const regions={
 map_base:[[[101,128,23,12],[153,147,21,16],[100,189,26,13],[234,207,30,9],[272,226,24,11],[175,221,20,11]],[[33,32,26,8],[326,17,28,7],[425,92,18,10],[219,305,25,14],[130,326,30,7],[353,307,18,9],[266,132,19,4]]],
 seamap_deep:[[[23,57,12,18],[71,82,15,21],[111,88,11,25],[144,86,11,19],[175,101,10,20]],[[138,9,40,8],[210,12,30,10],[274,13,33,10],[225,77,30,11],[214,120,23,20],[99,206,26,10],[382,206,20,10]]],
 seamap_ice:[[[138,181,17,7],[187,211,13,8],[252,173,14,6],[300,207,20,9],[328,224,12,6],[176,244,11,6]],[[43,40,37,11],[31,95,21,8],[32,175,20,8],[405,44,33,10],[416,145,23,10],[405,244,23,10],[113,301,12,5],[283,319,16,5]]],
 seamap_jungle:[[[216,23,28,17],[266,26,21,11],[137,73,25,17],[330,97,24,15],[373,179,21,12],[192,167,16,13],[125,256,14,10],[289,253,18,11]],[[26,16,22,10],[414,13,24,9],[429,67,12,15],[27,271,18,11],[94,312,37,10],[207,329,35,6],[356,311,32,12],[427,244,18,11]]],
 seamap_storm:[[[192,101,14,8],[277,97,18,8],[181,136,18,11],[220,186,20,10],[270,171,14,9],[300,206,19,8]],[[50,100,12,9],[49,209,14,8],[89,239,21,8],[151,287,17,9],[235,303,18,6],[337,279,11,7],[371,245,19,7],[403,222,12,7]]]
};
function mount(canvas,img,key,opt={}){
 // Claude 12-19 效能：大地圖 2048 寬時每次逐點重算約 10ms；水光/樹冠是柔和動態，畫布降到最多 1024 寬(畫面用 CSS 撐滿)，運算量剩 1/4
 const NW=img.naturalWidth||img.width,NH=img.naturalHeight||img.height,K=Math.min(1,1024/NW),W=canvas.width=Math.round(NW*K),H=canvas.height=Math.round(NH*K),g=canvas.getContext('2d',{willReadFrequently:true});
 if(canvas.style)canvas.style.pointerEvents='none';
 const s=W/450,tiles=[];
 if(!opt.still)(regions[key]||[]).forEach((list,sea)=>list.forEach(([X,Y,rx,ry],index)=>{
  const x=Math.floor((X-rx)*s),y=Math.floor((Y-ry)*s),w=Math.floor(rx*s*2),h=Math.floor(ry*s*2);
  g.drawImage(img,x/K,y/K,w/K,h/K,x,y,w,h);
  const a=g.getImageData(x,y,w,h).data,b=g.createImageData(w,h),points=[];
  g.clearRect(x,y,w,h);
  for(let i=0;i<w*h;i++){
   let j=i*4,r=a[j],v=a[j+1],blue=a[j+2],u=i%w/w*2-1,t=(i/w|0)/h*2-1;
   const power=1-u*u-t*t;
   if(power<=0)continue;
   if(sea?blue-r>22&&blue>v*.86:v>r+3&&v>blue*.85)points.push([j,power,u*4+t*19+index,t])
  }
  tiles.push({x,y,w,h,sea,index,a,b,points})
 }));
 let dead=false,last=-Infinity;
 function paint(t){
  if(dead||(t>=last&&t-last<1/(opt.low?8:20)-1e-6))return;
  last=t;
  for(const {x,y,w,h,sea,index,a,b,points} of tiles){
   const d=b.data,drift=Math.sin(t*1.87+index*2.4)*.035*w;
   for(const [j,v,phase,q] of points){
    if(sea){
     const wave=Math.max(0,Math.sin(phase-t*2.1+.6*Math.sin(phase*.23+t)));
     d[j]=179;d[j+1]=236;d[j+2]=255;d[j+3]=Math.round(78*wave**5*v)
    }else{
     const dx=Math.round(drift*v*(1-.48*q)),u=j-4*dx;
     d[j]=a[u];d[j+1]=a[u+1];d[j+2]=a[u+2];d[j+3]=dx?255:0
    }
   }
   g.putImageData(b,x,y)
  }
 }
 return {paint,destroy(){dead=true;tiles.length=0;g.clearRect(0,0,W,H)}}
}
window.IslandGroup9={mount,regions};
})();
