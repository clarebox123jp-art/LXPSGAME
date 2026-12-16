/* 台灣環島一、二章與部落傳說。第一招標示範圍，第二招可用指定動作化解。 */
window.MZTaiwan=(()=>{
 const rows=[
 ['滷肉飯','火','滷汁沸騰','圈','鍋爐過熱','開洩壓閥','v','slow'],
 ['鳳梨酥','火','糖霜熱浪','扇','焦糖硬殼','敲碎糖衣','hit3','burn'],
 ['臭豆腐','暗','發酵毒氣','環','臭氣逆流','啟動排風','q','poison'],
 ['阿里山神木','草','盤根錯節','線','千年樹陣','離開樹根','far','root'],
 ['蘭嶼','水','深海巨腕','扇','潮池漩渦','躍過觸手','jump','root'],
 ['藍染','暗','靛藍飛墨','線','染缸翻覆','守住雙眼','guard','blind'],
 ['珍奶','水','珍珠彈雨','圈','超長吸管','打斷吸管','hit4','drain'],
 ['日月潭','水','鏡湖反照','環','倒影幻境','翻轉銅鏡','q','blind'],
 ['101大樓','光','跨年煙火','圈','摩天雷光','切斷電源','v','para'],
 ['玉山','土','山崩地裂','線','落石禁咒','躲進山腳','near','slow'],
 ['基隆','暗','水燈迷航','圈','鬼火盛宴','點亮水燈','v','drain'],
 ['淡水','火','夕照河風','線','落日吞噬','避開吸力','far','drain'],
 ['九份','土','礦道飛石','扇','金礦爆破','緊急煞車','q','slow'],
 ['安平','火','古堡砲擊','圈','連環砲陣','靠近砲座','near','burn'],
 ['高雄','土','貨櫃重壓','線','鋼鐵超載','解除磁鎖','v','para'],
 ['墾丁','風','燈塔掃光','扇','逆風暴雨','抵住強風','guard','slow'],
 ['太魯閣','土','峽谷衝撞','線','石蟒環抱','擊裂蛇鱗','hit3','root'],
 ['宜蘭','草','蔥林突刺','圈','神龜縮殼','掀開龜甲','q','heal'],
 ['澎湖','水','雙心潮汐','環','石滬收網','跳出漁網','jump','slow'],
 ['金門','風','鎮風咆哮','扇','風獅結界','轉動風向','v','blind'],
 ['雙日烈焰','火','雙日灼光','線','烈陽合一','熄滅日輪','hit4','burn'],
 ['堵河巨蟒','水','洪峰奔流','線','河道潰決','開啟閘門','q','root'],
 ['阿里嘎蓋','土','巨人重踏','環','巨人變身','遠離震波','far','para'],
 ['厄運藤球','草','荊棘彈射','扇','厄運纏繞','挑開藤球','q','poison'],
 ['鬼湖迷霧','暗','霧中幻影','扇','濃霧迷陣','點起引路燈','v','heal'],
 ['怒海狂浪','水','夜海狂瀾','扇','滔天巨浪','架盾破浪','guard','drain']
 ]
 const names='油膩魔王・滷汁大鍋 酥脆狂魔・熱浪糕師 臭氣魔王・發酵公 山靈古魔・千年怒木 深海惡靈・觸手大蛟 染靈幻魔・藍色憂鬱 珍奶吸魂魔・大波霸 水靈反魔・倒映女 摩天魔將・夜空爆裂者 山岳禁咒・崩天巨人 雨港饕鬼・鼎邊阿飄 河口夕魔・阿給大胃王 山城礦魔・黃金芋圓怪 古堡砲魔・紅毛大砲將 港都鋼魔・貨櫃機甲獸 燈塔光魔・落山風燈靈 峽谷石魔・大理石巨蟒 龜嶼蔥靈・三星神龜 玄武海魔・雙心石滬龍 風獅魔將・鎮風獅爺王 雙日烈焰・烈日雙子 堵河巨蟒・洪水之主 變身巨人・阿里嘎蓋 厄運藤球・災禍球靈 鬼湖迷霧・試煉濃霧 怒海狂浪・夜海試煉'.split(' ')
 const types={火:'fire',水:'water',草:'grass',風:'wind',土:'earth',光:'light',暗:'dark'}
 const action={v:'按 V 或點提示',q:'等亮起再按 V 或點提示',jump:'倒數結束時在空中',near:'結束前靠近至 120 以內',far:'結束前遠離至 180 以外',guard:'倒數結束時防禦',hit3:'命中 3 次',hit4:'命中 4 次'}
 const effect={drain:'吸血',heal:'回血',poison:'中毒',para:'麻痺',root:'定身',blind:'失明',burn:'燃燒',slow:'緩速'}
 const keys=['cat','tree']
 function install(MD,TREES){
  MD.cat.hint='睡著時命中四次，打斷回血。'
  MD.tree.hint='優先清理壞樹苗，躲開根鬚。'
  MD.xing.hint='用淨化解除魅惑，避開花瓣雨。'
  MD.xing.art='../cast/BOSS杏花妖.webp'
  MD.harpy={...MD.fairy,n:'偷鳥蛋的鳥人哈維',art:'../cast/偷鳥蛋的鳥人哈維.webp',el:'wind',label:'風',mv:130,sk:[{n:'飛羽散射',c:2.5,u:'petals'},{n:'振翅揚塵',c:3,u:'pollen'}]}
  MD.teaSpirit={...MD.slime,n:'茶葉精靈',art:'../cast/茶葉精靈.webp',el:'grass',label:'草',hp:80,mv:75,sk:[{n:'茶香回春',c:3,u:'lick'},{n:'苦茶泥沼',c:2.5,u:'goo'}]}
  for(const t of [TREES.bamboo,TREES.banyan]){
   t.mob.push('harpy','teaSpirit')
   t.d=t.d.split('。')[0]+'、鳥人哈維、茶葉精靈。最終 BOSS 隨機出現。'
  }
  rows.forEach(([file,label,first,shape,second,cmd,mode,status],i)=>{
   const k='tw'+String(i+1).padStart(2,'0'),cut=!['阿里山神木','九份','安平','鬼湖迷霧'].includes(file)
   keys.push(k)
   MD[k]={n:names[i],boss:1,cls:'m',hp:500+10*(i%7),atk:11+i%3,sp:18+i%4,spd:12+i%6,mv:82+i%5*7,h:cut?174:140,
    el:types[label],label,art:'../'+(cut?'cast/':'')+file+'BOSS.webp',portrait:!cut,
    tw:{shape,cmd,mode,status},hint:second+'時'+action[mode]+'，成功後 4 秒增傷 35%。',
    sk:[{n:first,c:1.6,u:'twArea',desc:shape+'形攻擊，附加'+effect[status]},{n:second,c:3,u:'twBreak',desc:cmd+'，失敗會受到全場攻擊並附加'+effect[status]}]}
  })
 }
 return {install,keys,action}
})()
