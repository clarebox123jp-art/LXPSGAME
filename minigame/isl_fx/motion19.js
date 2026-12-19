(function(root){
'use strict';
const groupByKey={"beach":0,"beach_flood":0,"beach_night":0,"rock":0,"rock_night":0,"cliff":0,"cliff_night":0,"grass":1,"grass_night":1,"grass_wetland":1,"forest":1,"forest_night":1,"forest_lush":1,"forest_fire":1,"cave":2,"cave_night":2,"cave_deep":2,"cave_collapse":2,"dg_b1":2,"dg_b2":2,"dg_b3":2,"lake":3,"lake_night":3,"river":3,"river_night":3,"valley":3,"valley_night":3,"deep_abyss":4,"deep_kelp":4,"deep_reef":4,"deep_vent":4,"deep_wreck":4,"ruins":5,"ruins_night":5,"jungle_canopy":5,"jungle_floor":5,"jungle_giant":5,"jungle_mangrove":5,"jungle_swamp":5,"ice_taiga":6,"ice_tundra":6,"ice_peak":6,"ice_glacier":6,"ice_coast":6,"volcano":7,"volcano_calm":7,"volcano_erupt":7,"volcano_night":7,"storm_colony":7,"storm_eye":7,"storm_moor":7,"storm_reef":7,"storm_wreck":7,"camp_day":8,"camp_night":8,"map_base":9,"seamap_deep":9,"seamap_ice":9,"seamap_jungle":9,"seamap_storm":9};
function positions(src,im,w,h){
 const ax=im.naturalWidth/w,ay=im.naturalHeight/h;
 return src.filter(a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&!a.perch&&!a.hidden&&!a.jump&&!a.fly&&!a.hop&&!(a.h>3)).map(a=>({id:a.id,x:a.x*ax,y:a.y*ay,jump:false,fly:false,pet:!!a.pet}))
}
function mount(cv,img,key,opt={}){
 const i=groupByKey[key],api=root['IslandGroup'+i];
 if(!api||!img.naturalWidth||!img.naturalHeight)throw Error('Missing image or renderer: '+key);
 cv.style.pointerEvents='none';cv.setAttribute('aria-hidden','true');
 const fx=api.mount(cv,img,key,{low:!!opt.low,still:!!opt.still,manual:true});
 let killed=false,prev=-Infinity;
 function draw(sec,actors=[],force=false){
  if(killed||!Number.isFinite(sec))return;
  if(!force&&(document.hidden||sec-prev<(opt.low?.15:.067)))return;
  prev=sec;
  fx.paint(opt.still?0:sec,opt.still||i===9?[]:positions(actors,img,opt.w||img.naturalWidth,opt.h||img.naturalHeight));
 }
 function destroy(){if(killed)return;killed=true;try{fx.destroy()}finally{cv.width=cv.height=1}}
 return {draw,destroy};
}
root.IslandMotion19={groupByKey,mount,positions};
})(window)
