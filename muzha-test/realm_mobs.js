/* 迷宮新主題。代號沿用荒島，避免和秘林既有的鳥人、影子等重名。 */
window.RealmMobs=(()=>{
 const rows={
  desert:[
   ['scorpion','沙漠毒蠍','蟲甲','土','沙針穿刺','線','poison'],
   ['scarab','聖甲蟲','蟲甲','光','金甲閃光','扇','blind'],
   ['cobra','流沙眼鏡蛇','獸族','土','陷足流沙','圈','slow'],
   ['mummy','木乃伊貓','獸族','暗','纏身繃帶','線','root'],
   ['pharaoh','日輪聖甲王','蟲甲','光','日輪貫光','線','blind','折射甲盾','反射陽光','reflect'],
   ['queen','沙漏靈后','妖精','風','沙暴風眼','環','slow','流沙倒轉','逆轉沙漏','hourglass']
  ],
  jungle:[
   ['armyant','行軍蟻兵團','蟲甲','土','行軍突刺','線','slow'],
   ['poisonfrog','箭毒蛙精','獸族','草','毒泡彈','圈','poison'],
   ['stranglevine','絞殺藤魔','草木','草','荊藤鞭','線','root'],
   ['caiman','凱門鱷','獸族','水','泥沼甩尾','扇','slow'],
   ['boarking','鐵牙山豬王','獸族','土','獠牙突貫','線','root','踏裂林道','躍過地震','jump'],
   ['thunderbird','雷鳴怪鳥','獸族','雷','落雷群','圈','para','萬雷風暴','打破雷雲','hit4']
  ],
  cave:[
   ['cavespider','盲眼穴蛛','蟲甲','暗','洞底蛛網','圈','root'],
   ['shadow','影魔','魔物','暗','黑影竊光','扇','blind'],
   ['golem','晶石魔像','魔物','土','晶簇地刺','線','slow'],
   ['basilisk','石化蛇','獸族','土','石化凝視','扇','root'],
   ['batqueen','霧湖蝠后','獸族','暗','血色回聲','環','drain','音波追蹤','躲入回音死角','near'],
   ['gorgonqueen','石化蛇后','獸族','土','石林蛇影','扇','root','石化魔眼','架盾避開視線','guard']
  ],
  volcano:[
   ['ember','火精','妖精','火','熾焰星火','圈','burn'],
   ['salamander','熔岩蠑螈','獸族','火','火舌掃尾','扇','burn'],
   ['ashcrow','灰燼鴉','獸族','風','煙灰羽刃','線','blind'],
   ['ventember','熱泉噴發精','妖精','水','硫磺泉湧','圈','poison'],
   ['magmabeetle','熔甲蟲王','蟲甲','火','焰甲衝刺','線','burn','重鑄火甲','敲碎甲殼','hit3'],
   ['lavacolossus','熔岩巨像','魔物','火','落石火雨','圈','burn','熔核炸裂','逃離熔核','far']
  ],
  ocean:[
   ['puffer','刺魨球','獸族','水','膨脹毒刺','扇','poison'],
   ['lionfish','獅子魚','獸族','水','毒鰭連射','線','poison'],
   ['moray','狂暴海鱔','獸族','水','海溝怒咬','扇','root'],
   ['jelly','僧帽水母靈','妖精','雷','電流浮泡','圈','para'],
   ['giantsquid','深淵大王魷','獸族','暗','墨海漩渦','環','blind','深淵黑潮','點亮深海燈','q'],
   ['crabking','巨螯椰子蟹王','蟲甲','水','浪花雙鉗','扇','slow','潮汐陷阱','啟動排水口','v']
  ],
  glacier:[
   ['snowball','雪球怪','魔物','冰','滾動雪團','線','slow'],
   ['frostwolf','霜狼','獸族','冰','霜牙撕咬','扇','slow'],
   ['icewisp','冰晶精','妖精','冰','冰晶之牢','圈','root'],
   ['walrus','海象戰士','獸族','水','碎冰巨牙','線','slow'],
   ['mammothking','冰河猛瑪王','獸族','冰','冰原長牙','扇','slow','冰河斷裂','跳離浮冰','jump'],
   ['yuki','雪女','妖精','冰','雪幕冰柱','圈','root','暴雪結界','點燃火盆','q']
  ],
  castle:[
   ['clockwork','發條守衛','魔物','雷','發條電弧','線','para'],
   ['wraith','古代遊魂','魔物','暗','幽靈燭火','圈','burn'],
   ['harpy','風鳶妖','獸族','風','掠影疾風','扇','blind'],
   ['guardian','守墓石像','魔物','土','墓園石鎖','線','root'],
   ['abyssshadow','鐘樓夜梟','魔物','暗','午夜鐘墜','圈','para','鐘擺鎖魂','敲鐘兩次','chime'],
   ['bull','荊棘獅爵','獸族','草','薔薇橫掃','扇','root','荊棘圍城','繞過盾牆','flank']
  ]
 }
 const actions={reflect:'按住防禦時按 V 或點提示',hourglass:'結束時離開起點 150 以上',flank:'結束時站到獅爵背後',chime:'前後半段各按一次 V 或點提示'}
 const elements={火:'fire',水:'water',草:'grass',風:'wind',土:'earth',光:'light',暗:'dark',雷:'thunder',冰:'ice'}
 const effects={drain:'吸血',poison:'中毒',para:'麻痺',root:'定身',blind:'失明',burn:'燃燒',slow:'緩速'}
 const direction={圈:'腳下出現預警時立刻移動',線:'朝側邊走出預警線',扇:'繞到背面避開扇形區',環:'躲進綠色安全圈'}
 // 保留 TREE_K 的舊種子碼索引。兩種台灣樹共用第一關進度。
 const order=['bamboo','desert','jungle','cave','volcano','ocean','glacier','castle']
 const bases=[1,12,24,36,48,60,75,90]
 function stage(k){return order.indexOf(k==='banyan'?'bamboo':k)}
 function level(k,plus=0,ring=2){
  return Math.max(1,(bases[stage(k)]||1)+3*(ring-2)+plus)
 }
 // 主線第一個房間為 0，首領門前為 10。岔路沿用分岔點進度。
 function depth(start,boss,total){
  if(start===0)return 0
  if(boss<=1)return 10
  if(total<=2)return 0
  return Math.max(0,Math.min(10,Math.round(10*((start-boss+total)/2-1)/(total-2))))
 }
 // 種子編號與歷史進度保持原順序。下一批只調整已開放的關數。
 const releasedCount=2   // ★ T1218ap 沙漠暫不開放；12-20 老師「接上並準備開放」：新圖＋怪物動作表接好，重開沙漠(改回 1 即關閉)
 function released(k){const i=stage(k);return i>=0&&i<releasedCount}
 function unlocked(k,cleared){return released(k)&&stage(k)<=cleared}
 function advance(cleared,k){return released(k)&&stage(k)===cleared?cleared+1:cleared}
 function install(MD,TREES){
  for(const [realm,list] of Object.entries(rows)){
   if(!released(realm))continue
   const t=TREES[realm]
   if(!t)continue
   const mob=[],bosses=[]
   for(const [id,n,race,label,first,shape,status,second,cmd,mode] of list){
    const k='rm_'+id,boss=!!second,ranged=shape!=='扇',fly=id==='ashcrow'||id==='harpy'
    const art=actions[mode]?'../muzha-test/img/'+k+'.png':realm==='desert'||id==='yuki'?'../cast/'+n+'.webp':'../minigame/img/island_bt_m_'+id+'_idle.webp'
    const hint=direction[shape]+'。'
    const d=MD[k]={realm,n,race,label,art,el:elements[label],hint,
      cls:boss?'m':ranged?'r':'m',hp:boss?540:ranged?86:115,atk:boss?12:ranged?8:10,sp:boss?19:ranged?12:10,
      spd:boss?15:fly?14:ranged?9:7,mv:boss?92:fly?120:ranged?82:97,h:boss?176:fly?58:68,
      sk:[{n:first,c:boss?1.6:2.2,u:boss?'twArea':'realmArea',desc:shape+'形攻擊，附加'+effects[status]+'。'+hint}]}
    if(boss){
     d.boss=1;d.tw={shape,cmd,mode,status}
     d.tw.action=actions[mode]||window.MZTaiwan.action[mode]
     d.hint=second+'時'+d.tw.action+'，成功後 4 秒增傷 35%。'
     d.sk.push({n:second,c:3,u:'twBreak',desc:cmd+'，失敗會受到全場攻擊並附加'+effects[status]+'。'})
     bosses.push(k)
    }else{
     d.realmSkill={shape,status};if(fly)d.fly=1;if(ranged)d.rng=1
     mob.push(k)
    }
   }
   Object.assign(t,{mob,el:mob[3],elP:55,boss:bosses[0],bosses})
  }
 }
 return {install,order,stage,level,depth,releasedCount,released,unlocked,advance}
})()
