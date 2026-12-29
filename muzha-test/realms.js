// 幻境地面與立體紙卡分層。碰撞、繪製、腳底排序共用同一地格。
window.Realms=(()=>{
 const trees={},layouts={}
 const data=[
 ['desert','埃及','海棗','流金沙漠','🌴','#995728','沙丘 綠洲 石碑谷 風蝕道 沙海 驛站'],
 ['jungle','巴西','吉貝木','熱帶叢林','🌿','#24553a','雨林 樹海 古道 石像林 藤谷 林間潭'],
 ['cave','越南','榕樹','鐘乳洞遺跡','🪨','#193750','岩窟 暗河 石筍林 地宮 遺跡 石廊'],
 ['volcano','日本','紅楓','熔岩火山','🍁','#541f28','灰燼谷 黑巖 斷層 熔岩道 玄武岩台 火口'],
 ['ocean','印尼','紅樹','珊瑚海底','🪸','#156379','海溝 潮汐谷 淺灘 珊瑚礁 藍洞 海床'],
 ['glacier','挪威','雲杉','雪地冰山','❄️','#457295','冰脊 雪原 冰河 霜谷 冰壁 峰頂'],
 ['castle','法國','橡樹','歐洲古堡','🏰','#504561','中庭 塔樓 回廊 城牆 花園 鐘樓']]
// 每條線都是實際場景的路心，座標為畫面寬、高百分比。分號代表岔道。
 const trails={
 desert:[
 '日輪天階|50 99.9 47.7 98 46.8 97.2 41.1 95.6 25.8 95 21.5 93.5 21.2 90.6 28.3 84.8 38.2 80.8 59.4 74.6 75 71.2 78 68.7 76.7 65.7 72.2 63.7 59.8 62.9 38.9 59.7 24.2 57.1 20.7 54.4 21 51.8 25.5 48.7 39.1 47.4 61.7 43.4 74.7 41.6 78.8 38.4 78.5 35.7 74.2 32.9 61.1 30.3 47.1 27 44.9 24.2 46.6 21.3 50 16.8 50.1 0;0 50.1 14.1 50 20.9 51.9',
 '黑貓綠洲|65 96 66 78 53 75 37 68 25 56 26 47 31 35 43 28 50 18 76 12 88 24 93 39 96 50 87 59 75 68 66 78;76 12 84 3;53 75 57 60 62 52 62 45.6',
 '赤岩石拱橋|5 88 13 85 16 78 18 68 23 62 36 54 54 44 74 34 79 28 85 19 96 15',
 '沉船斷崖|91 2 72 19 84 34 63 44 79 54 55 66 20 72 9 68 4 55;51 3 51 26 60 42;52 68 52 97',
 '香料水市|43 97 59 76 56 57 32 43 26 25 33 7;56 57 79 40 88 22 96 16',
 '聖甲蟲王陵|61 96 66 85 56 80 24 77 21 63 22 47 35 41 59 39 61 22 70 17 86 17',
 '月白龍骨灣|49 2 48 12 30 25 16 40 4 49;16 40 15 55 20 70 35 79 50 80 49 97;50 80 74 76 84 62 90 52 97 50',
 '玫瑰空中城|17 76 32 71 50 61 57 49 76 39 87 25 93 12 84 4'],
 jungle:[
 '雙神瀑布|8 94 34 74 47 68 54 61 70 56 60 48 72 43 83 33',
 '翠潭岔口|31 96 36 90 58 85 69 75 68 57 75 44 91 28 94 16 84 4;68 57 43 44',
 '古榕地宮|75 88 83 79 78 72 60 66 42 68 32 60 36 53 60 46 63 40 56 36 63 29;36 53 29 43 16 40',
 '大王花溪谷|16 48 22 55 22 70 33 83 52 88 73 83 83 72 86 54 81 28 84 12 93 4',
 '三島浮橋|5 94 10 85 31 68 46 47 61 40 74 20 90 5',
 '金字塔層臺|36 95 64 84 55 78 20 69 16 65 25 57 74 45 72 39 24 32 26 27 76 15 50 10',
 '石面環道|5 73 20 62 10 48 16 29 27 19 34 15;20 62 50 72 80 65 91 51 92 30 76 15 88 4',
 '探險隊吊橋|7 94 24 69 81 22 95 9;65 35 42 32 30 37'],
 cave:[
 '龍宮金廊|5 94 35 81 61 83 78 71 77 45 64 31 36 31 9 37',
 '暗河棧道|94 5 86 15 96 32 76 47 48 25 39 66 64 64 76 47',
 '紫晶蛇道|34 95 37 85 22 72 32 62 78 50 81 43 73 39 30 31 27 25 39 21 78 12 81 4',
 '古鐘靈泉|92 25 77 35 90 53 87 62 60 81 43 84 21 77 8 62 12 45 30 34;60 81 47 62',
 '深淵礦軌|6 96 30 74 41 56 90 21 96 8',
 '琥珀鐘乳橋|94 80 62 65 34 51 53 40 28 28 16 25',
 '夜光菇林|27 96 50 83 49 61 14 38 13 21 4 15;49 61 82 40 91 21',
 '千層石灰池|44 96 48 90 30 82 31 73 61 60 62 50 18 34 34 20 31 13 6 8'],
 volcano:[
 '火鳥祭壇|4 59 16 56 21 36 42 20 65 20 84 36 84 60 68 81 43 83 20 71 16 56;50 82 50 96',
 '熔岩吊橋|6 91 25 77 83 24 87 13 96 6',
 '硫黃石階|6 93 26 74 39 56 56 49 69 26 85 15',
 '灰燼村|14 96 46 74 50 57 18 40 10 23 4 18;50 57 79 38 94 21',
 '黑曜石裂谷|50 96 70 79 27 53 50 27 37 21 4 5',
 '紅楓湯谷|4 50 14 53 27 77 44 84 67 82 79 70 80 34 91 27 96 27',
 '熔爐群島|94 95 65 76 43 70 23 43 70 24',
 '龍骨火口|24 96 43 85 82 78 75 68 30 57 38 50 80 40 56 32 53 25 88 13 66 4'],
 ocean:[
 '海皇三叉戟|50 96 50 60 21 42 14 26 4 21;50 60 80 42 87 23 96 18;29 76 51 83 74 76',
 '海盜藏寶灣|5 93 24 84 32 66 64 57 67 48 58 39 72 29 88 25 95 7',
 '紅珊瑚彎道|48 96 58 84 29 68 20 52 23 35 34 27 66 17 84 22 94 5',
 '巨蚌群島|7 96 27 88 36 76 69 51 48 48 29 32 13 35;69 51 95 38',
 '海神殿遺跡|35 96 24 82 34 75 78 62 84 54 75 47 27 32 22 26 35 19 68 12 75 4',
 '海藻森林|39 96 46 86 17 72 8 56 16 32 39 16 61 15 77 21 89 44 94 62 76 75 46 86',
 '黑煙囪長橋|5 89 24 72 57 49 86 29 96 17',
 '星砂斷階|5 96 22 76 40 61 60 54 48 42 66 35 70 17 86 9'],
 glacier:[
 '極光冰宮|42 96 55 81 48 64 60 46 51 36;48 64 27 49;48 64 77 49',
 '藍冰瀑布|26 96 32 79 75 68 66 60 47 55 58 47 88 40 82 33 52 23 80 11 84 4',
 '長船冰灣|53 96 51 89 23 78 7 49 20 24 50 9 72 9 90 33 93 60 77 78 51 89',
 '松林小屋|6 94 18 77 74 36 91 18 89 5;56 49 44 34 32 35',
 '冰隙礦橋|9 5 18 14 49 21 64 35 52 42 74 54 88 76 68 90 66 96',
 '雪原符石陣|47 96 49 70 18 51 11 35 16 18 23 10;49 70 83 46 95 34 80 11',
 '猛獁遺骸|51 96 57 83 24 72 23 59 41 53 68 56 68 40 83 36 84 28 63 24',
 '雪國車站|57 96 63 90 30 82 15 67 11 48 23 36 48 27 83 17 94 26 84 43 90 64 63 90'],
 castle:[
 '王座長廊|6 95 27 77 44 56 37 37;44 56 86 22 94 6',
 '玫瑰庭院|96 6 75 26 45 27 69 39 52 56 77 73 90 71 86 94;75 26 91 47 77 73',
 '大圖書館|35 96 46 68 26 45 8 39;46 68 79 51 84 26 95 20',
 '彩窗禮拜堂|5 96 32 84 83 67 82 58 66 46 85 29 78 12 96 4',
 '護城河畔|15 96 29 85 66 77 82 62 88 43 83 33 65 28 37 31 5 48',
 '古堡高塔|34 6 14 34 24 56 62 35 81 67 60 76 24 56;81 67 96 73',
 '軍械庫|24 96 9 82 18 69 75 51 81 44 77 39 35 30 50 18 86 8 82 3',
 '占星塔|56 96 63 82 28 74 14 54 16 37 34 22 50 17;63 82 86 64 91 48 83 30 96 23']
 }

 // 景物剪影以圖面百分比標記；末端的基準線決定人物站在景物前方或後方。
 const fronts={
  desert:[
   '27 59 33 55 46 53 58 57 68 65 44 70 27 70',
   '49 47 53 29 60 26 62 17 67 22 71 17 74 34 80 45 74 51 58 54',
   '23 68 34 56 48 50 53 51 45 56 31 65 21 76',
   '36 51 46 48 50 43 58 46 53 58 48 65 34 62',
   '32 29 42 16 54 12 65 16 74 26 68 38 49 43 34 42',
   '15 64 19 53 25 49 31 54 33 63 27 68 18 70',
   '16 43 20 36 25 32 30 32 29 39 24 47 18 51',
   '47 54 50 42 55 40 60 44 61 52 70 55 54 64 42 61'],
  jungle:[
   '19 76 28 65 33 65 34 72 46 75 38 84 23 82',
   '42 60 46 50 58 55 61 63 49 66',
   '28 80 36 73 48 66 55 70 61 65 72 69 66 84 55 92 31 92',
   '7 55 14 53 20 59 23 66 20 73 10 69',
   '39 49 39 42 48 33 57 36 59 48 54 51 46 50',
   '34 66 43 55 76 51 86 54 89 71 79 74 40 68',
   '37 42 40 24 48 13 56 12 65 24 66 39 76 46 77 59 58 63 41 56',
   '23 63 38 51 53 40 55 43 40 55 23 69'],
  cave:[
   '10 38 15 28 21 25 28 31 32 38 29 43 19 43',
   '12 69 21 55 31 54 35 60 44 56 53 65 46 78 22 81',
   '43 47 51 39 59 42 63 36 68 43 59 51',
   '38 58 43 38 51 31 63 38 66 48 65 64 41 64',
   '60 57 70 41 76 51 85 32 89 53 97 73 70 79',
   '24 72 34 53 39 61 46 53 49 71 56 77 29 84',
   '17 42 20 28 29 22 40 28 39 38 32 40 35 52',
   '17 47 30 42 39 37 48 48 43 54 34 58 19 58'],
  volcano:[
   '30 50 40 35 48 23 54 21 60 31 70 45 65 62 44 65',
   '49 67 54 54 63 56 66 68 65 75 46 74',
   '5 87 8 77 20 69 24 73 19 85',
   '5 63 11 48 19 46 33 53 36 61 32 67 15 68',
   '37 74 41 65 45 61 57 66 62 76 34 84',
   '5 81 13 67 21 72 30 83 20 91 3 90',
   '52 76 59 60 69 53 79 55 81 72 67 78',
   '18 59 25 49 30 52 35 62 33 73 19 67'],
  ocean:[
   '40 49 43 36 51 34 59 39 55 45 50 50',
   '34 61 39 50 44 49 53 55 51 63 41 69',
   '8 37 15 32 20 39 24 49 20 56 10 51',
   '21 76 24 66 31 62 38 67 41 75 32 79',
   '8 63 14 48 21 42 27 50 36 58 29 65 16 68',
   '24 20 31 13 36 17 42 24 39 37 27 34',
   '27 57 38 50 53 42 55 46 40 55 28 62',
   '38 66 43 56 48 55 53 62 51 71 37 73'],
  glacier:[
   '43 65 47 58 52 54 56 59 59 68 55 74 45 72',
   '22 48 30 31 41 38 46 48 45 53 32 58',
   '20 53 25 29 38 19 58 20 66 24 69 54 78 69 69 76 35 71 24 63',
   '5 43 13 31 22 17 33 32 36 42 26 50',
   '20 18 25 8 30 15 34 23 33 31 21 33',
   '21 49 25 36 29 36 34 46 34 54 26 57',
   '27 34 45 11 54 13 60 27 58 44 48 53 39 48',
   '31 28 36 18 44 17 53 21 56 27 42 33 35 32'],
  castle:[
   '31 71 48 58 62 46 80 35 83 42 64 53 43 71 32 80',
   '39 32 41 25 46 21 53 24 56 30 51 35 42 36',
   '39 31 45 18 55 16 68 27 71 41 60 53 45 50',
   '38 85 49 73 60 72 66 80 61 89 44 93',
   '6 54 9 42 15 37 21 42 20 53 12 57',
   '13 53 18 45 25 49 32 56 36 65 21 68 13 65',
   '24 59 26 40 41 36 57 39 67 45 54 51 32 56',
   '39 56 45 32 44 18 55 10 61 24 56 44 67 49 58 63 42 63']
 }
 // ★ T1218aj Codex 1219 沙漠九區新圖(1021×864，比照木柵)：前景遮擋多邊形(圖面百分比)|腳底基準線、沙丘範圍；0＝祭壇
 const DZF={"0":["93.3 9.5 94.6 6.9 95.9 9.5 96.5 18.8 97.3 19.4 97.3 21.6 94.6 23.1 92 21.7 92.4 19.2 92.8 18.7|23.1","3.5 74.6 4 65.6 5.2 63.3 6.4 65 7 74.7 7.6 75.5 7.6 77.6 5.1 78.6 2.6 77.6 3.1 75|78.6","11.4 74.8 12.2 73.9 13.8 73.7 14.7 74.4 14.7 85.3 14 86.4 12.2 86.6 11.4 85.9|86.6","77.5 0 84.8 0 88 1.5 88 4.7 86.9 5.5 86.8 6.8 86.6 13.5 85.1 14.6 84 13.7 84.1 6.1 83.6 5.5 81.1 4.5 81 10.5 79.4 11.6 78.2 10.8 78.2 3.6 77.5 3|14.6","83.4 79.5 83.4 77.2 85.7 76 96.4 80.3 96.4 82.6 94.6 84.2 94.5 89.9 92.8 91.3 91 90.6 91 83.9 86.1 81.8 85.7 87.8 83.6 88.1|91.3","4.2 8.7 3.1 7.8 3.1 6.5 11.7 0.9 14.5 2.4 13.6 4.9 13.6 14.2 11 15.7 11 8.9 7.3 11.3 7.3 16.8 4.8 18.3|18.3","86.6 72.1 88 69.7 89.7 68.5 90.5 69.2 92.1 67.8 91.4 66.4 90.8 64.4 93 65.3 93.7 64.5 93.1 63.2 94.9 63.9 96.5 62.7 97.4 63.9 99.2 64.1 98.1 65.3 99.9 66.3 99.2 67.8 100 70.5 97.9 69.1 97 71.5 95.4 69.1 93.9 71.9 93 70.7 94.2 73.5 92.7 72.4 92.1 75.2 90.2 72.7 88.6 75.5 88.3 72.5|75.5","16.1 7.6 17.1 5.5 18.7 4.6 17.2 3.1 19.2 3.1 20.4 4.3 21.3 2.5 20.2 2 22.2 0.9 23 1.4 22.5 0 27.3 0 26.6 1 28.8 1.9 27.7 3.3 28.8 4.8 27.1 4.3 26.3 6.6 25.2 4.2 23.3 6.8 22 6 22.7 8.6 20.5 6.7 19.4 9.3 18.4 6.7|9.3"],"1":["33.8 14.6 33.8 13.1 34.4 12.8 35.7 3 35.4 2.3 35.9 1 43.8 1 43.8 2.4 43.2 3.1 44.6 12.6 45 13.1 45 14.6|14.6","55.1 14.6 55.1 12.8 55.7 12.5 56.5 3 55.9 2.3 55.9 1 63.8 1 64.2 2.2 63.9 3.1 65.3 12.6 65.9 13 66 14.6|14.6","23.6 30.9 23.6 29.6 25.6 28.6 26.2 24.4 27.2 23.7 28.6 24.2 28.6 27.9 30.4 28.6 30.5 30.7 27 32.1|32.1","14.6 45.7 14.6 43.8 16.2 43 16.3 38.2 17.5 37.3 18.9 37.9 18.9 43 20.7 43.6 20.7 45.5 17.9 46.8|46.8","56.8 58.3 56.8 56.9 57.7 56.5 57.7 52.8 58.9 51.9 60.4 52.6 60.4 56.5 63.5 56.4 64 57.8 63 58.8 58.4 59|59","84.9 64 84.9 62.3 86.8 61.5 86.8 56.7 88.3 55.8 89.4 56.4 89.4 61.3 91 62.3 91 64.1 88.3 65.1|65.1","75.8 87.9 75.8 86.5 77.3 85.9 77.3 81.9 78.7 81.4 80.1 81.8 80.1 85.8 81.6 86.5 81.6 88.1 78.9 89.1|89.1"],"2":["57 38 57 32 59 27 60 25 59 22 60.6 20.7 60.8 18.5 62 20 64.3 18.4 64.5 23 65 27 65 35 66.5 38.4 57 38.4|38","48.2 45.2 48.4 37.2 50.3 35.9 73 35.9 74.7 37.2 75.6 45.2 68 45.2 67.6 39 57.8 39 56.2 45.2|45.3","3 4 12 1 17 9 16 16 11 18 4 17|17","24 8 33 5 40 10 41 16 38 22 32 24 26 22|23","34 39 39 35 46 37 46 43 50 46 48 52 39 54 34 49|53","73 29 80 26 86 28 88 35 85 42 79 43 75 39|42","13 76 18 71 22 64 30 63 39 70 40 84 36 90 21 90 15 86|90","0 66 6 65 12 69 12 77 4 79 0 78|78","75 69 82 64 91 66 95 79 93 82 81 85 76 82|83","61 59 63 55 67 52 70 54 71 58 67 61 62 62|61"],"3":["14.7 6.3 16.9 5.4 18.4 5.9 18.4 7.2 19.8 7.8 19.7 9.4 19.4 9.7 19.4 18.5 15 18.6 15.5 17.3 15.5 9.4 15 8.8|18.6","9.8 15.9 10.7 15.3 10.9 14.2 12.5 13.2 14 14 13.7 15.7 13.9 16.4 13.7 22.5 9.9 22.4|22.5","79.2 74.1 81.2 73.1 82.8 73.6 82.8 74.6 84.1 75.4 84.1 77.4 83.6 77.6 83.8 86.9 79.9 87 80.1 77.6 79.5 76.9|87","74.4 82.5 75.6 82.1 75.6 81 77.4 80.1 78.8 80.8 78.8 82.4 78.4 83.2 78.4 89.7 74.5 89.7|89.7","29.5 64.8 33.9 61.8 39.8 59.7 44.2 57.1 45.3 57.7 40.4 61.3 35.5 63.3 30.2 66.6|66.6","53.2 51.3 58.6 49.1 62 47.2 65 47 66.3 48 64.9 49 60.4 50.4 55.1 52.2|52.2"],"4":["21.2 37.7 34.2 30.3 33.5 27.9 34.3 28.2 35 29.4 36.6 24.4 36.9 25.3 35.7 28.8 40.5 27 40.5 27.5 35.7 30.1 38.4 39.1 38 39.4 35.2 31.7 33.8 36.3 34 40.5 33.6 41.1 33.5 36.9 31 47.2 29.2 47.6 31.5 39.4 29.2 42.8 29.4 41.2 27.6 43.4 28.3 40.3 25.5 43.8 27.1 39.8 26.2 40.5 27.4 37.2 23.9 40.9 24.9 38.2 22.2 41.1 23.9 36.8 21.4 38.1|48","17.8 48.8 18 45 19.2 40.7 20.3 40.9 19.7 43.3 19.8 44 27.8 45.7 30.6 45.9 37.1 41.6 42.6 39.1 41.4 40.3 42.8 42.1 45.6 40.6 45.3 42.6 47.7 44.7 45.4 50.8 43.2 51.9 38 52.4 33.8 50.8 27.9 48.7 25.7 49.1 23.2 49.7 20.3 50.6|52.3","40.2 45.6 44.2 43.4 45.9 39.8 43.7 38.8 45.9 38.4 44.3 36.3 46.1 37.3 45.4 35 46.9 36.6 47.4 33.8 47.9 36.2 49.6 34.4 48.8 36.6 50.3 36.2 49.8 37.7 51.5 38.5 52 39.5 52.1 40.7 50.3 40.4 49.7 41.6 49.3 46.4 47.2 50.3 45.3 51 46.1 47.8 44.5 48.3 44.9 47.1 42.9 47.9 43.3 46.6 41.9 46.9 42.2 46.1|50.9","45.1 55.9 47 52.2 47.6 50.8 50.4 51.7 50 54.2 48.8 55.6|55.9","58.8 14.8 60.4 12.3 61.7 10.9 62.9 11 63.8 13 64.8 12.6 66.2 13.8 65.3 15.2 62.8 15.5|15.4","56.2 74.3 57.6 72.5 57.3 69.9 59 68.3 60.2 68.1 61.2 69.6 62 71.2 64.7 72.3 64.9 74.3 66.3 74.4 64 75.1 59.1 74.4|75","90 76.4 90.4 72.1 93.2 70.4 96.2 71.1 97.6 72.6 97.2 75.3 98.1 77 100 78.1 100 85.1 94.9 84.6 91.8 80.9|85.2","0 78.6 2.1 78 2.7 76.9 5.7 77.7 6.8 80 6.1 83.2 7.2 84.5 11.9 82.8 15.1 81.4 17.3 82.3 18 86.9 15.7 88 10.6 89.4 6.2 90.3 0 89.6|90.3","61 30.9 61.7 27.9 63.5 27.4 65.7 28.7 65.9 30.7 64.3 31.7|31.8"],"5":["42.9 22 43 20.9 43.4 20.7 43.7 19.4 44.1 20.5 44 21.3 47 20.4 49.6 18.2 49.9 16.6 50.3 15 51 17.1 54.3 17.8 59.7 16 59.7 14.7 60.4 13.3 61.1 15.2 61 16.1 62.8 17.7 65 19.1 65.5 17.7 66.3 17.8 66.4 19.2 69.1 20.9 69.1 21.5 66.3 20.6 65.9 28.8 67.4 29.1 68.1 32.1 67.5 33.7 65.9 34 65.2 34.7 64.3 34.4 63.4 35.1 60.2 34.7 50.7 36.7 50 37.5 47.8 37.5 47.1 36.1 44.9 36.1 44.2 34.7 42.1 34.6 41.3 33.7 41.6 31.1 42.3 29.9 42 28.1 43.2 27.8 43.4 22.3|37.5","67.7 21.1 68.2 21.1 68.3 22.2 68.8 23.3 69.1 24.1 68.6 25.8 68.1 26.7 67.1 25.2 66.8 23.8 67.6 22.9|26.7","79.8 70.7 80.5 70 80.4 67 81.7 67.1 81.8 65.7 83.8 65.3 92.4 68.4 93.1 69.9 93.2 71.4 94.8 71.9 94.8 73.8 94 74.2 94 77.5 91.9 77.7 91.6 80.6 89.7 80.6 89.7 74.5 90.3 73 84.7 71.9 85 74.3 85.3 85.8 81.3 86.6 80.5 83.8 80.6 74.7 81.4 73.6 81 71.5|86.6","73.3 80.1 73.8 75.1 74.3 70.8 76 68.1 77.6 71.1 78.8 80.1 79.3 80.4 79.2 82.2 80.6 82.5 80.6 86.3 77 87.4 71.3 85.2 71.6 82.6 73 81.8|87.4"],"6":["42.2 50.9 43.3 50.7 43.3 48.7 44.5 46.5 45.6 45.3 50.9 45.3 51.7 44.4 52.8 44 53.9 44.1 55.1 45.3 60.2 45.3 61.6 46.8 62.7 48.6 62.7 50.7 63.5 50.7 63.9 51.4 63.2 53.8 62.2 53.9 62.2 60 63.7 60 63.7 62.3 64.5 63.8 65.1 67.1 64 67.1 64 68.3 57.5 68.3 57.5 69.3 56.5 69.3 56.5 62.3 50 62.3 50 69.3 48.7 69.3 48.7 68.3 42.5 68.3 42.5 67.1 40.8 67.1 40.8 64.5 42 61.8 42.9 61.8 42.9 60 43.3 60 43.3 55 42.6 54.4|69.3","62.3 53.9 63.6 54.3 64.3 54.7 65.1 54.9 66.1 54.3 66.1 53.5 66.6 53.5 66.7 54.3 66.6 63.7 66.1 63.7 66.1 58.2 64.8 58.9 63.9 58.4 62.3 57.1|63.7","38.3 63.1 38.3 60.6 38.7 60 38.7 59 40.1 59 40.2 60.1 40.5 61.2 41.2 61.2 41.5 62.4 41.2 63.1|63.1"],"7":["0.6 77.7 1.7 71.2 7.9 69.9 15.4 72.9 16.6 78.9 14.7 83.8 12.5 86.2 2.7 85.5|86.2","56 10 56.7 4.7 63.2 0 69.1 1.6 69.9 8.9 65.8 10.5 62 11.7 60 14.8|14.8","86.8 10.6 89.5 5.2 93.5 5.1 98.9 9.1 97.9 15.2 95.4 17.4 92.1 17.9|17.9","51.4 47.5 52.3 42.6 56.6 39.5 60.9 41.4 60.3 47.9 57.2 49.1 54.7 50.9|50.9","41.6 27.8 44.8 21.3 49.7 21.1 51.4 25 47.6 27 45.8 30.6|30.6","83.2 9.6 84.7 3.4 86.1 1.7 86.9 3.5 86.1 10.4 85.1 11.1 82.7 10.5|11.1","50.5 19 52 20.1 54.6 25.3 53.1 26.5 52.2 24.9|26.5","59.5 36.2 59.9 33.4 61.1 31.5 63.6 29.7 64.9 26.7 66.7 24.7 68.1 22.9 69.7 22.1 69 23.8 72.4 21.5 74 20.9 72.6 23.1 71.5 24.8 73.9 24.9 76.6 24.2 78.9 22.6 77.6 25.3 74.4 27.2 77 27.1 74.2 30 71.8 30.9 70.2 30.4 68.1 33.2 64.9 35.2 61 36.7|36.7","75.5 15.5 77 15.3 79.1 16.1 80.9 17.8 82 21.3 82.4 22.8 81.8 24.4 80.7 23.4 80.2 20.5 79.3 18.2 77.9 16.7|24.4","81.1 29.5 82.3 28.8 86 30.1 86.1 31.3 85 31.6 82.1 30.6 81.2 30.7|31.6","12.3 90.9 10.9 85.9 14.3 86.7 15.9 84 17.5 87.6 19.8 86.9 18.5 90.5 20.2 91.7 16.2 93.1 13.2 92.7|93.1"],"8":["39 48.3 41.8 47.1 40.8 44.3 42.5 45.1 43.1 43.6 43.7 45.1 45 44.2 45 46.1 44 47 46.7 48.1 46.1 50.5 45.9 54.1 43.1 55.4 39.7 53.6 39.6 50.2|55.4","23.4 59 24.2 50.6 25.1 49.2 25.8 50.9 25.9 59 26.7 59.6 26.4 61.6 24.6 62.3 22.7 61.1 22.7 59.5|62.3","75 52.5 77.1 51.4 76.6 49.5 77.6 48.4 78.7 48.8 78.5 51.5 80.1 52.4 79.6 54.4 79.6 58.9 77.6 60 75.6 59.1 75.4 54.4|60","59.3 67.1 61.9 65.9 61.1 63.4 62.4 64.1 63.2 62.7 63.8 64 64.5 63.1 64.3 65.3 66.9 66.7 66.1 69.4 65.6 73.6 62.7 75.3 59 73.5 59.7 69.2|75.3","10.3 41 11.8 29.3 12.7 27.2 13.7 29.3 14.3 40.3 15.1 41 14.8 42.7 12.5 43.6 10.3 42.7|43.6","58.4 14.8 58.8 7.6 59.5 6.1 60.2 7.6 60.9 15 61.6 15.7 61.3 17.6 58.9 18.1 58 17|18.1"]},DZS={"0":["0 30.3 10.6 28 15.5 23.3 12.5 29.9 9.9 41 0 41","0 55.1 9.9 55.1 13.4 67.9 9 73.1 7.6 73.1 6.4 61.5 3.8 61.5 2 72.8 0 73.1","89.6 55.4 100 55.4 100 61.7 91.9 62.4 89.7 68.1 86.9 67.2","89.4 40.8 85.3 27 100 27.2 100 40.8","19.4 94.1 26.5 88.6 43.1 93.3 43.1 100 19.4 100","56.9 93.6 68.5 89.9 66.4 100 56.9 100","29.7 0 42.8 0 42.8 4.3 33.7 7.2","57.2 0 69.8 0 70.1 6.7 57.2 4.2"],"1":["0 46.9 13.1 48.4 20.9 48.2 17.9 51.8 8.2 51.6 0 53.2","23.6 49.4 26.7 46.4 30.6 46.5 31.4 49.1","35.9 46.5 56.7 42.4 58.3 45.4 37.2 48.7","21.7 55.8 33.6 57.9 33 60.6 24.5 58.5","39.9 58.2 58 61.4 56.8 64.4 38.5 61","64 61.5 73.2 62 76.7 65.9 64.5 64.7","31.6 81 35.8 79.1 37.3 82.1 31.6 84.1 25 87.8 23.4 86.1","41.6 77.6 56.2 73.9 58.3 77 42.4 81.3","23.6 93 43 93.9 49.5 97.3 50.1 99.9 42.3 99.9 37.7 97.5 26.4 96.9","47.2 0.3 52.4 0.1 51.9 15.6 47.6 16.4","50.5 25.4 60.6 27.9 59.4 31.3 48.9 28.3","66.2 29.8 77.2 32.2 82.6 35.7 76.1 35.3 65.9 32.5"],"2":["45 0 56 0 56 10 72 6 82 0 89 0 81 11 89 23 98 38 100 41 100 59 94 64 82 63 75 70 68 81 65 100 42 100 45 83 39 74 31 67 24 60 20 50 24 38 32 30 41 23","23 31 28 28 35 26 42 27 54 18 57 22 52 28 46 35 36 36 34 51 27 56 23 46","44 58 53 48 61 46 67 47 61 53 58 62 66 65 55 77 37 70 27 58","76 42 86 45 89 32 95 39 97 56 84 62 72 67 74 55","29 5 39 0 44 0 43 10 39 7","11 59 22 54 31 66 19 65 14 73 12 69","69 82 78 77 80 84 75 89 71 87"],"3":["0 62 8 60 15 56 18 58 10 65 2 70 0 73","0 74 9 68 14 67 13 76 10 82 0 84","0 94 11 89 17 84 21 72 23 76 21 86 25 94 26 100 0 100","70 0 75 0 71 6 76 9 80 10 76 17 73 25 70 26 73 13 69 9","89 5 100 0 100 10 88 12 81 14 84 10","88 21 100 18 100 29 91 27 86 26","86 33 100 29 100 58 91 61 80 68 78 65 86 55 88 47 93 42 85 42","67 86 71 82 73 84 72 92 77 96 76 100 65 100"],"4":["67.6 10.4 77.6 7.4 87 3.1 97.2 0 100 0 100 25.7 92.3 27.5 85.6 29.2 75 19.3 71 20.8 66.2 16.7","75.6 43.5 85.1 35.8 92.5 42.2 100 42.6 100 67.6 86.9 76.3 78.5 84.8 73 88.7 56.1 92.4 59.4 81 68.4 75.5 71.6 67.1 82.7 56.3 71.6 47"],"5":["46.8 0 53.3 0 53.3 10.6 43.4 20.1 36.6 23.6 30.8 28.7 31.3 38.1 44.2 47.7 54.7 51.9 62.9 49.3 74.3 40.5 85.6 28.8 93.7 16.9 100 16.7 100 26.4 88.9 36.7 80.2 42.1 90 44 100 45.3 100 53.9 70.6 57.4 65.6 60.9 62.6 83.7 54.7 100 38.6 100 38.9 88.8 44.6 82.9 47.1 65.4 40.1 56.6 0 54.3 0 45.7 21.2 39.2 26.8 38.9 21.9 32.9 26.8 20.3 27.8 5.1 43.7 4.2"],"6":["45.3 0 54.5 0 54.5 10.6 57.9 12.2 64.7 8.7 85 8.6 88.9 9 92.4 13.3 90.9 19 92.6 23.1 91 35 92.9 38.2 100 38 100 57.4 92.1 57.6 85.4 60.5 83.2 63.2 81.1 71.6 81.4 78.1 79.5 81.4 75.1 84 73.3 87.8 65.2 91.7 62 94.8 60 100 45.7 100 45.1 95.7 42.5 92.9 31 90.9 28.1 87.6 26.5 83.3 23.7 81.9 17 82.2 14 80.7 13.1 76.9 16.4 70.4 14.2 59.5 12.4 57.3 0 57.3 0 37.6 16.8 37.6 34.6 28.6 51 27.4 53.4 25.3 50.8 20.5 46.5 16.7 45.3 13.3"],"7":["0 7.6 37.8 6.5 47.3 14.5 39.6 25.3 34.8 37.2 25.6 46.1 23.3 57.9 28.7 64.7 71 67.4 79.1 57.3 82.8 45.6 100 45.1 100 55.3 94.5 56.1 94.3 65.7 93.8 81.5 78.6 86.1 76.8 88.1 54.2 89 53.2 100 43.9 100 41.7 88.4 24.9 88.4 17 79.7 16.2 70.5 8.1 69.9 6.5 56 0 53.8","38.7 13.7 44.8 0 54.7 0 55 15.2 42.3 25.6"],"8":["10 75 19 72 32 66 46 59 55 47 65 41 76 35 83 26 88 15 81 5 88 2 97 12 92 26 82 41 70 48 60 56 53 65 41 73 28 79 14 80","46 72 51 71 52 98 46 99","48 2 51 2 58 39 55 42 49 24","1 48 12 48 21 68 18 70 11 55 1 53","82 41 90 48 99 48 99 53 86 53 80 45"]}
 // 赤岩石拱橋：只准走岩橋上的格子(不會掉進峽谷)、四個門固定接到橋頭；沙地扣掉岩橋與王陵建築
 const DZA={"3":{"allow":"11,1 10,2 11,2 8,3 9,3 10,3 6,4 7,4 8,4 4,5 5,5 6,5 2,6 3,6 4,6 2,7 1,8 2,8 1,9","fix":[[6,4],[10,3],[4,6],[2,6]]}},DZX={"3":["19 58 69 29 81 37 25 68"],"6":["36 66.2 36 63.2 38.2 58.9 41.6 58.4 42.5 55.4 41.9 50.8 43.3 48.1 45.3 44.9 50.7 44.8 52.9 43.4 55.6 44.9 60.6 44.9 63.5 48.8 64.3 53.1 67.2 53 67.1 61 68.8 61.1 69.6 66.9 64.8 67.4 64.3 69 57.8 70.1 48.1 70.1 41.8 68.8"]}
 // ★ T1218ci 叢林/洞窟/火山/海底/冰原/古堡 六關換 Codex *_v2 新圖：比照沙漠(新底圖/前景/可走遮罩 rl3d.js)；緊急退回舊圖 window._mzRlOld=1
 const RL6=new Set(['jungle','cave','volcano','ocean','glacier','castle'])
 const dzArt=(k,i,fg)=>k==='desert'?(window.__mzDesertArt?window.__mzDesertArt(i,fg):null):RL6.has(k)&&window.__mzRealmArt?window.__mzRealmArt(k,i,fg):null
 const dzPoly=t=>{const [p,b]=t.split('|'),a=p.split(' ').map(Number);let l=100,r=0,u=100;for(let j=0;j<a.length;j+=2){l=Math.min(l,a[j]);r=Math.max(r,a[j]);u=Math.min(u,a[j+1])}return {a,b:+b,l,r,u}}
 const dzFP={}
 // ★ T1218aj 老師 12-19 隱形 3D：沙漠九區用 Codex 的可走遮罩(256×216)做逐點碰撞、可跳矮障礙、前景遮擋。緊急退回 window._mzDz3dOff=1
 const D3=()=>window._mzDz3dOff?null:window.MZ_DZ3D,DZW=256,DZH=216,dzDec={},dzRM=new WeakMap()
 const D3k=k=>k==='desert'?D3():RL6.has(k)&&!window._mzDz3dOff&&!window._mzRlOld?window.MZ_RL3D?.[k]:null   /* ★ T1218ci 六關遮罩 */
 function dzBase(i,k='desert'){
  const ck=k==='desert'?i:k+i
  if(dzDec[ck])return dzDec[ck]
  const a=new Uint8Array(DZW*DZH);let p=0
  for(const r of D3k(k)[i].w.split(' ')){const v=+r[0],n=r.length>1?parseInt(r.slice(1),16):1;a.fill(v,p,p+n);p+=n}
  return dzDec[ck]=a
 }
 function dzRoom(k,m){
  if(!m?.sc||!D3k(k))return null
  const i=+m.sc.slice(k.length),d=D3k(k)[i];if(!d||(k==='desert'&&window._mzDzOld))return null   /* 不等圖載完：產生關卡時就要用遮罩擺怪物和寶箱 */
  let c=dzRM.get(m);if(c&&c.i===i&&c.o===(m.o||[]).join())return c.a
  const a=dzBase(i,k).slice(),sc=layouts[k][i]
  /* ★ 老師 12-23「沙漠關有看起來能過但卻不能過的」：舊版在關著的門前另外封一段沙地(圖上是空地、走不過去)＝隱形牆，拿掉；
     房間邊界改畫沙岩石牆(dzWalls)。開著的門畫著日輪石橋：橋面蓋住的地方一律可走(原本橋面下的岩石、水仍照遮罩擋，站在橋上卻過不去) */
  if(k==='desert')[0,1,2,3].forEach(e=>{
   if(!m.o?.[e])return
   const [x0,x1,y0,y1]=e===0?[111,145,0,40]:e===2?[111,145,177,DZH-1]:e===1?[217,DZW-1,100,119]:[0,39,100,119]
   for(let y=y0;y<=y1;y++)a.fill(1,y*DZW+x0,y*DZW+x1+1)
  })
  dzRM.set(m,{i,o:(m.o||[]).join(),a});return a
 }
 // 開著的門在遮罩上是否互通(腳底約 5×3 點)
 function dzLinked(a,m){
  const ok=p=>{const x=p%DZW,y=(p/DZW)|0;for(const [u,v] of [[-2,-2],[2,-2],[-2,0],[2,0]]){const q=Math.max(0,Math.min(DZW-1,x+u))+Math.max(0,Math.min(DZH-1,y+v))*DZW;if(a[q]===0||a[q]===3||a[q]===4)return false}return true}
  const G=[[128,3],[252,108],[128,212],[3,108]],near=([gx,gy])=>{for(let r=0;r<14;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=gx+dx,y=gy+dy;if(x<0||y<0||x>=DZW||y>=DZH)continue;const p=y*DZW+x;if(ok(p))return p}return -1}
  const gs=[0,1,2,3].filter(d=>m.o?.[d]).map(d=>near(G[d]));if(gs.length<2)return true;if(gs.includes(-1))return false
  const seen=new Uint8Array(DZW*DZH),q=[gs[0]];seen[gs[0]]=1
  while(q.length){const p=q.pop(),x=p%DZW;for(const n of [x>0?p-1:-1,x<DZW-1?p+1:-1,p-DZW,p+DZW]){if(n<0||n>=DZW*DZH||seen[n]||!ok(n))continue;seen[n]=1;q.push(n)}}
  return gs.every(p=>seen[p])
 }
 /* ★ 老師 12-23「沙漠關的綠洲、水池也要像貓空關一樣能走進去」：遮罩 2＝淺水(可走)。離岸幾個遮罩點一次算好(兩趟距離)，給水深、漣漪用 */
 const dzWD={}
 function dzWater(k,m,x,y,T){
  const a=dzRoom(k,m);if(!a)return null;if(dzV(a,m,x,y,T)!==2)return 0   /* null＝這間沒有遮罩 */
  const i=+m.sc.slice(k.length),ck=k==='desert'?i:k+i,b=dzBase(i,k)
  let d=dzWD[ck]
  if(!d){d=dzWD[ck]=new Uint8Array(DZW*DZH)
   for(let p=0;p<d.length;p++)d[p]=b[p]===2?Math.min(12,1+Math.min(p%DZW?d[p-1]:0,p>=DZW?d[p-DZW]:0)):0
   for(let p=d.length-1;p>=0;p--)if(d[p])d[p]=Math.min(d[p],1+Math.min(p%DZW<DZW-1?d[p+1]:0,p<d.length-DZW?d[p+DZW]:0))}
  const px=Math.max(0,Math.min(DZW-1,Math.floor((x-m.rx*13*T)*DZW/(13*T)))),py=Math.max(0,Math.min(DZH-1,Math.floor((y-m.ry*11*T)*DZH/(11*T))))
  return d[py*DZW+px]||1
 }
 const dzV=(a,m,x,y,T)=>{const px=Math.max(0,Math.min(DZW-1,Math.floor((x-m.rx*13*T)*DZW/(13*T)))),py=Math.max(0,Math.min(DZH-1,Math.floor((y-m.ry*11*T)*DZH/(11*T))));return a[py*DZW+px]}
 // 回傳 null＝這間沒有 3D 資料(照舊格子判定)；true/false＝腳底方框有沒有踩到不可走
 /* ★ 老師 12-27「踩在熔岩上會持續強力燃燒每秒減少10%HP」：遮罩 4＝熔岩。平常照樣算不能走(怪物、隊友 AI、寶箱落點都避開)，只有學生自己操作的英雄 lava=1 才踩得下去 */
 function lavaAt(k,m,x,y,T){const a=dzRoom(k,m);return !!a&&dzV(a,m,x,y,T)===4}
 function maskBlocked(k,m,x,y,T,air,lava){
  const a=dzRoom(k,m);if(!a)return null
  for(const [u,v] of [[-6,-6],[6,-6],[-6,0],[6,0],[0,-3]])   /* 遮罩接橋最窄約 10 點(畫面 24px)，腳底方框用 ±6 */{const q=dzV(a,m,x+u,y+v,T);if(q===0||(q===3&&!air)||(q===4&&!lava))return true}
  return false
 }
 /* ★ 12-20 老師「所有的中程和遠程攻擊都要無視高低差和水域阻擋，但可以被柱子或牆壁阻擋」：遮罩不分牆、懸崖、水(都是 0)，
    所以只有「不可走(0)而且落在前景遮擋多邊形(柱子、牆、大石、樹幹這種會蓋住人的東西)裡」才擋子彈；高低差、水、矮障礙都飛得過去。null＝這間沒有 3D 資料 */
 function shotBlocked(k,m,x,y,T){
  const a=dzRoom(k,m);if(!a)return null
  if(dzV(a,m,x,y,T)!==0)return false
  const i=+m.sc.slice(k.length),w=13*T,h=11*T,px=(x-m.rx*w)*100/w,py=(y-m.ry*h)*100/h
  const d3=D3k(k)?.[i],fk=(k==='desert'?'':k)+(d3?'3':'')+i,L=dzFP[fk]||(dzFP[fk]=((d3&&d3.f)||(k==='desert'&&DZF[i])||[]).map(dzPoly))
  for(const f of L){if(px<f.l||px>f.r||py<f.u||py>f.b+1.5)continue;const A=f.a;let inside=false;for(let j=0,q=A.length-2;j<A.length;q=j,j+=2){const xi=A[j],yi=A[j+1],xj=A[q],yj=A[q+1];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)inside=!inside}if(inside)return true}
  return false
 }
 // 出生點/掉落點踩在不可走處時，挪到最近可走的點
 function maskSnap(k,m,x,y,T,dry){
  const a=dzRoom(k,m);if(!a)return null
  const bad=(u,v)=>maskBlocked(k,m,u,v,T,0)||(dry&&[[0,0],[-9,-3],[9,-3],[0,-8]].some(([p,q])=>dzV(a,m,u+p,v+q,T)===2))
  if(!bad(x,y))return null
  const s=13*T/DZW
  for(let r=1;r<60;r++)for(let j=0;j<r*8;j++){const t=j/(r*8)*6.2832,nx=x+Math.cos(t)*r*s*2,ny=y+Math.sin(t)*r*s*2;if(nx<m.rx*13*T+T||nx>(m.rx+1)*13*T-T||ny<m.ry*11*T+T||ny>(m.ry+1)*11*T-T*.6)continue;if(!bad(nx,ny))return [nx,ny]}
  return null
 }
 /* ★ 老師 12-24「沙漠關有出現不自然的方塊切邊，要改成羽化柔邊」：景物蓋住角色的那一塊，原本是「多邊形直線＋角色四周長方形」硬切，
    而且地圖外圍地面有漸層變黑、蓋上去的景物沒有跟著變黑，所以看得到一塊一塊亮方塊。改成：
    ①每一塊景物先剪好、邊緣往內羽化(約 12 點；細的東西中間保持實心)，存起來重複用(總點數有上限，換區會丟掉舊的)；
    ②只在角色四周蓋，範圍是柔邊；③先套上和地面一樣的外圍暗度/接縫淡化(window.__mzEdgeTone，主程式提供)再貼，沒擋到人的地方看不出有蓋過。 */
 const ocL=[],OCS=5,ocP=[];let ocM=null,ocI=0
 function ocSoft(cv){   // 邊緣往內羽化：縮成 1/5 → 糊兩次 → 半透明的那半圈歸零 → 放大當遮罩
  try{const w=Math.ceil(cv.width/OCS)+4,h=Math.ceil(cv.height/OCS)+4,q=document.createElement('canvas');q.width=w;q.height=h
   const g=q.getContext('2d',{willReadFrequently:true});g.drawImage(cv,2,2,cv.width/OCS,cv.height/OCS)
   const im=g.getImageData(0,0,w,h),d=im.data;let a=new Float32Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]/255
   for(let n=0;n<2;n++){const b=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<w&&Y<h)s+=a[Y*w+X]}b[y*w+x]=s/9}a=b}
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=.3;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<w&&Y<h)m=Math.max(m,a[Y*w+X])}
    const t=Math.max(0,Math.min(1,(a[y*w+x]/m-.5)*2)),i=(y*w+x)*4;d[i]=d[i+1]=d[i+2]=0;d[i+3]=Math.round(255*t*t*(3-2*t))}
   g.putImageData(im,0,0)
   const o=cv.getContext('2d');o.save();o.globalCompositeOperation='destination-in';o.imageSmoothingEnabled=true;o.drawImage(q,-2*OCS,-2*OCS,w*OCS,h*OCS);o.restore()}catch(e){}
  return cv
 }
 function ocPiece(f,fg,m,ox,oy,w,h){   // 一塊景物(圖面原尺寸)，剪好羽化後記住
  const sw=/^(desert|jungle|cave|volcano|ocean)/.test(m.sc)&&window.__mzDzSwayRec?window.__mzDzSwayRec(m.sc):null,mk=m.rx+','+m.ry+(sw?'~':'');if(f.c&&f.cs===fg&&f.cm===m&&f.ck===mk){const i=ocL.indexOf(f);if(i>=0&&i<ocL.length-1){ocL.splice(i,1);ocL.push(f)}return f.c}
  const W=fg.naturalWidth,H=fg.naturalHeight;if(!W)return null
  const x=Math.max(0,Math.floor(f.l*W/100)-1),y=Math.max(0,Math.floor(f.u*H/100)-1);let r=0,b=0;for(let j=0;j<f.a.length;j+=2){r=Math.max(r,f.a[j]);b=Math.max(b,f.a[j+1])}
  const cv=document.createElement('canvas');cv.width=Math.max(1,Math.min(W,Math.ceil(r*W/100)+1)-x);cv.height=Math.max(1,Math.min(H,Math.ceil(b*H/100)+1)-y)
  const g=cv.getContext('2d');g.save();g.beginPath();for(let j=0;j<f.a.length;j+=2)g.lineTo(f.a[j]*W/100-x,f.a[j+1]*H/100-y);g.closePath();g.clip();g.drawImage(fg,-x,-y);g.restore();if(sw){g.save();g.translate(-x,-y);g.scale(W/sw.A.w,H/sw.A.h);window.MzDzSway.punch(g,sw);g.restore()}
  ocSoft(cv);if(window.__mzEdgeTone){const kx=W/w,ky=H/h;g.setTransform(kx,0,0,ky,-x-ox*kx,-y-oy*ky);window.__mzEdgeTone(g,ox+x/kx,oy+y/ky,cv.width/kx,cv.height/ky,1);g.setTransform(1,0,0,1,0,0)}
  cv._x=x;cv._y=y;f.c=cv;f.cs=fg;f.cm=m;f.ck=mk
  const old=ocL.indexOf(f);if(old>=0)ocL.splice(old,1);ocL.push(f)
  let n=0;for(const q of ocL)n+=q.c.width*q.c.height;while(n>2.4e6&&ocL.length>1){const q=ocL.shift();n-=q.c.width*q.c.height;q.c.width=q.c.height=0;q.c=q.cs=null}
  return cv
 }
 function ocDraw(c,actor,ox,oy,w,h,W,H,T,al,paint,pc){   // w,h＝整張圖在世界的大小；W,H＝圖的點數
  const kx=W/w,ky=H/h,sw=Math.ceil(T*2.5*kx),sh=Math.ceil(T*2.35*ky),ix=Math.round((actor.x-ox-T*1.25)*kx/12)*12,iy=Math.round((actor.y-oy-T*2.05)*ky/12)*12
  if(pc&&(ix>=pc._x+pc.width||iy>=pc._y+pc.height||ix+sw<=pc._x||iy+sh<=pc._y))return
  if(ocM&&(ocM.width!==sw||ocM.height!==sh)){ocM=null;ocP.length=0}
  if(!ocM){ocM=document.createElement('canvas');ocM.width=sw;ocM.height=sh;const g=ocM.getContext('2d')
   const ramp=(x1,y1,st)=>{const r=g.createLinearGradient(0,0,x1,y1);for(const [p,v] of st)r.addColorStop(p,'rgba(0,0,0,'+v+')');g.fillStyle=r;g.fillRect(0,0,sw,sh)}
   ramp(sw,0,[[0,0],[.07,.12],[.15,.6],[.22,1],[.78,1],[.85,.6],[.93,.12],[1,0]]);g.globalCompositeOperation='destination-in'
   ramp(0,sh,[[0,0],[.07,.12],[.16,.6],[.24,1],[.89,1],[.95,.5],[1,0]])}
  /* 小畫布輪流用 16 張、範圍每 12 點才換一次(景物本身不動，看不出來)：同一張連續「畫→貼→清掉」會逼瀏覽器每次複製；角色站著不動時整張直接沿用 */
  let S=pc&&ocP.find(q=>q.p===pc&&q.x===ix&&q.y===iy)
  if(!S){if(ocP.length<16){const cv=document.createElement('canvas');cv.width=sw;cv.height=sh;ocP.push(S={cv,g:cv.getContext('2d')})}else S=ocP[ocI=(ocI+1)%16]
  S.p=pc||null;S.x=ix;S.y=iy
  const g=S.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1
  if(pc){g.globalCompositeOperation='copy';g.drawImage(ocM,0,0);g.globalCompositeOperation='source-in';paint(g,ix,iy);g.globalCompositeOperation='source-over'}
  else{g.globalCompositeOperation='source-over';g.clearRect(0,0,sw,sh);paint(g,ix,iy);g.globalCompositeOperation='destination-in';g.drawImage(ocM,0,0)}
  if(!pc&&window.__mzEdgeTone){g.setTransform(kx,0,0,ky,-ix-ox*kx,-iy-oy*ky);window.__mzEdgeTone(g,ox+ix/kx,oy+iy/ky,sw/kx,sh/ky,1);g.setTransform(1,0,0,1,0,0)}}
  c.save();c.globalAlpha*=al;c.drawImage(S.cv,ox+ix/kx,oy+iy/ky,sw/kx,sh/ky);c.restore()
 }
 // 新沙漠圖：去背前景片照多邊形切出，角色腳底在基準線上方(站在景物後面)才蓋上去
 function dzFront(c,m,T,actor,k='desert'){
  const i=+m.sc.slice(k.length),fg=dzArt(k,i,1);if(!fg)return false
  if(actor.fly>0||actor.z>14)return true
  const w=13*T,h=11*T,ox=m.rx*w,oy=m.ry*h,x=(actor.x-ox)*100/w,y=(actor.y-oy)*100/h
  const d3=D3k(k)?.[i],fk=(k==='desert'?'':k)+(d3?'3':'')+i,L=dzFP[fk]||(dzFP[fk]=((d3&&d3.f)||(k==='desert'&&DZF[i])||[]).map(dzPoly))
  for(const f of L){
   if(x<f.l-5||x>f.r+5||y<f.u||y>=f.b)continue
   const p=ocPiece(f,fg,m,ox,oy,w+1,h+1);if(p)ocDraw(c,actor,ox,oy,w+1,h+1,fg.naturalWidth,fg.naturalHeight,T,.62,(g,ix,iy)=>g.drawImage(p,p._x-ix,p._y-iy),p)
  }
  return true
 }
 function foreground(c,k,m,T,actor){
  if((k==='desert'||RL6.has(k))&&dzFront(c,m,T,actor,k))return
  const index=+m.sc.slice(k.length),im=sheets[k]
  if(!index||!im?.naturalWidth||actor.fly>0||actor.z>14)return
  const w=13*T,h=11*T,ox=m.rx*w,oy=m.ry*h
  const x=(actor.x-ox)*100/w,y=(actor.y-oy)*100/h
  const f=layouts[k][index]
  if(!f.front){
   const p=fronts[k][index-1].split(' ').map(Number),path=new Path2D()
   let left=100,right=0,top=100,base=0
   for(let j=0;j<p.length;j+=2){
    const u=p[j],v=p[j+1]
    path.lineTo(u*w/100,v*h/100)
    left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);base=Math.max(base,v)
   }
   path.closePath();f.front={path,left,right,top,base,T}
  }
  const {path,left,right,top,base}=f.front
  if(x<left-6||x>right+6||y<top||y>base)return
  for(const [a,b,u,v] of m.links||[]){
   if(distance(x*.13-.5,y*.11-.5,a,b,u,v)<.64)return
  }
  ocDraw(c,actor,ox,oy,w+1,h+1,w+1,h+1,T,.45,(g,ix,iy)=>{g.save();g.translate(-ix,-iy);g.clip(path);cell(g,im,index-1,0,0,w+1,h+1);g.restore()})
 }
 // ★ T1218ai 老師 12-19「腳印只出現在沙丘地形」：各場景的沙丘範圍(圖面百分比多邊形)。目前只有沉船斷崖右側沙丘；新沙漠圖完成後依新圖重標
 const sandAreas={desert:{4:'70 100 70 55 75 40 66 30 70 0 100 0 100 100'}}
 /* ★ 12-20 老師「判定所有的沙子、沙漠、沙地都要有腳印」：不再只靠人工圈的範圍，改看沙漠圖的顏色(偏黃的沙色＝沙地；紅岩、植物、水、建築的顏色不算)。縮成 104×88 小格記住 */
 const SM={}
 function sandMask(i){if(SM[i]!==undefined)return SM[i];const im=dzArt('desert',i);if(!im||!im.naturalWidth)return null
  try{const c=document.createElement('canvas');c.width=104;c.height=88;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,104,88);const d=g.getImageData(0,0,104,88).data,m=new Uint8Array(104*88)
   for(let j=0;j<104*88;j++){const r=d[j*4],gg=d[j*4+1],b=d[j*4+2];m[j]=r>150&&gg>r*.64&&gg<r*.95&&b<gg*.8&&r-b>45?1:0}
   SM[i]=m}catch(e){SM[i]=0}
  return SM[i]}
 function sandAt(k,l,x,y,T,WW){
  if(k==='desert'&&l?.rooms){const m=l.rooms[Math.floor(y/(11*T))*(WW/13)+Math.floor(x/(13*T))],i=m?.sc?+m.sc.slice(6):-1;if(i>=0&&dzArt(k,i)){const sm=sandMask(i);if(sm){const u=Math.floor((x-m.rx*13*T)/(13*T)*104),v=Math.floor((y-m.ry*11*T)/(11*T)*88);return u>=0&&v>=0&&u<104&&v<88&&!!sm[v*104+u]}const u=(x-m.rx*13*T)*100/(13*T),v=(y-m.ry*11*T)*100/(11*T);const inP=p=>{const a=p.split(' ').map(Number);let inside=false;for(let j=0,q=a.length-2;j<a.length;q=j,j+=2){const xi=a[j],yi=a[j+1],xj=a[q],yj=a[q+1];if((yi>v)!==(yj>v)&&u<(xj-xi)*(v-yi)/(yj-yi)+xi)inside=!inside}return inside};return (DZS[i]||[]).some(inP)&&!(DZX[i]||[]).some(inP)}}
  const z=sandAreas[k];if(!z||!l?.rooms)return false
  const m=l.rooms[Math.floor(y/(11*T))*(WW/13)+Math.floor(x/(13*T))],i=m?.sc?+m.sc.slice(k.length):0,p=z[i]
  if(!p)return false
  const u=(x-m.rx*13*T)*100/(13*T),v=(y-m.ry*11*T)*100/(11*T),a=p.split(' ').map(Number)
  let inside=false
  for(let j=0,q=a.length-2;j<a.length;q=j,j+=2){const xi=a[j],yi=a[j+1],xj=a[q],yj=a[q+1];if((yi>v)!==(yj>v)&&u<(xj-xi)*(v-yi)/(yj-yi)+xi)inside=!inside}
  return inside
 }
 function distance(x,y,a,b,u,v){
  const dx=u-a,dy=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
  return Math.hypot(x-a-dx*t,y-b-dy*t)
 }
 const altars={}
 function altar(k){
  if(!altars[k]){
   for(const key of Object.keys(altars))delete altars[key]
   const im=altars[k]=new Image()
   im.src='../muzha-test/img/altar_'+k+'.png'
  }
  return altars[k]
 }
 // 進出格子仍須通過原有門鎖檢查，額外限制腳底不可踏出棧橋兩側。
 function bridgeBlocked(k,m,x,y,T){
  {const a=dzRoom(k,m);if(a){const q=dzV(a,m,x,y-4,T);return q===0||q===3||q===2||q===4}}
  if(!m?.links?.length||!m.sc)return false
  const a=x/T-m.rx*13-.5,b=(y-4)/T-m.ry*11-.5
  const sc=layouts[k][+m.sc.slice(k.length)]
  if(!sc||/[.s~]/.test(sc.m[Math.round(b)]?.[Math.round(a)])&&a>.5&&a<11.5&&b>.5&&b<9.5)return false
  return !m.links.some(([p,q,r,s])=>distance(a,b,p,q,r,s)<.48)
 }
 const sheets={}
 function load(k){
  if(!sheets[k]){
   if(Object.keys(sheets).length>=3)delete sheets[Object.keys(sheets)[0]]
   const im=new Image()
   im.src='../muzha-test/img/realm_'+k+'.png'
   sheets[k]=im
  }
  return sheets[k]
 }
 const ports=[[6,0],[12,5],[6,10],[0,5]]
 // 平岸可下水區 [起點格 x,y,橫列]。保留原路與接橋候選，橋面由 join 覆寫為乾地。
 const pools={
  desert2:[[2,3,'s'],[1,4,'~s'],[1,5,'s'],[1,6,'s']],
  desert7:[[4,4,'ss'],[3,5,'s~~s'],[3,6,'s~~s'],[4,7,'sss']],
  jungle2:[[2,6,'ss~~ss'],[3,7,'s~~ss']],
  jungle4:[[7,4,'sss'],[6,5,'s~~s'],[5,6,'s~~~s'],[5,7,'ss~~s'],[6,8,'ss']],
  jungle7:[[5,9,'ss~ss']],
  cave1:[[3,6,'ss'],[2,7,'s~~ss']],
  cave8:[[7,8,'ss~ss'],[7,9,'s~~s']],
  volcano6:[[5,4,'ss'],[4,5,'s~~s'],[4,6,'s~~ss'],[5,7,'sss']],
  ocean3:[[4,4,'sss'],[4,5,'s~~s'],[4,6,'s~~s'],[6,7,'ss']],
  glacier8:[[5,5,'sss'],[4,6,'s~~ss'],[4,7,'s~~~s'],[6,8,'ss']],
  castle5:[[6,5,'sss'],[5,6,'s~~s'],[4,7,'s~~s']]
 }
 function mapRoom(k,i,text){
  const [n,route]=text.split('|')
  const points=[]
  for(const line of route.split(';')){
   const a=line.split(' ').map(Number)
   for(let p=2;p<a.length;p+=2)for(let j=0;j<=60;j++){
    const f=j/60
    points.push([(a[p-2]*(1-f)+a[p]*f)*.13-.5,(a[p-1]*(1-f)+a[p+1]*f)*.11-.5])
   }
  }
  const cells=[]
  const m=Array.from({length:11},(_,y)=>Array.from({length:13},(_,x)=>{
   if(!x||!y||x===12||y===10)return ports.some(([a,b])=>x===a&&y===b)?'.':'#'
   if(i===0?Math.hypot((x-6)/5.65,(y-5)/4.75)<=1:points.some(([a,b])=>(a-x)**2+(b-y)**2<=.99)){
    cells.push([x,y]);return '.'
   }
   return '#'
  }).join(''))
  for(const [x,y,row] of ((RL6.has(k)&&window.MZ_RL3D?.[k])||(k==='desert'&&window.MZ_DZ3D&&!window._mzDz3dOff)?null:pools[k+i])   /* ★ T1218du 新沙漠圖也不放舊格子水池 */||[]){   /* ★ T1218ci 六關新圖的水在可走遮罩裡，不再放舊格子水池(否則會在新圖的陸地上出現涉水) */
   for(let j=0;j<row.length;j++){
    const u=x+j
    if(m[y][u]==='#')m[y]=m[y].slice(0,u)+row[j]+m[y].slice(u+1)
   }
  }
  const za=k==='desert'&&DZA[i]
  if(za){const ok=new Set(za.allow.split(' '));for(let y=1;y<10;y++)for(let x=1;x<12;x++)if(m[y][x]==='.'&&!ok.has(x+','+y))m[y]=m[y].slice(0,x)+'#'+m[y].slice(x+1);for(let j=cells.length-1;j>=0;j--)if(!ok.has(cells[j].join(',')))cells.splice(j,1)}
  return {id:k+i,n:trees[k].zone+' · '+n,ex:'NESW',m,cells,i,fix:za?za.fix:null}
 }
 data.forEach(([k,country,n,zone,e,color],id)=>{
  trees[k]={id,country,n,zone,e,color,d:zone+'的幻境之樹',sc:null}
  layouts[k]=['守護者祭壇|50 50',...trails[k]].map((s,i)=>mapRoom(k,i,s))
 })
 function nearest(sc,x,y){
  let best=Infinity,result
  for(const [u,v] of sc.cells){
   const d=(x-u)**2+(y-v)**2
   if(d<best){best=d;result=[u,v]}
  }
  return result
 }
 // 接到圖中最近的路段，只為實際開啟的門架設棧橋。
 function join(m,sc,set){
  m.links=[]
  ports.forEach(([x,y],d)=>{
   if(!m.o[d])return
   // 入口先直進一格，轉向後將整段橋面依角色腳底寬度打通。
   const a=Math.max(1,Math.min(11,x)),b=Math.max(1,Math.min(9,y))
   const [u,v]=sc.fix?.[d]||nearest(sc,a,b)
   set(x,y);set(a,b)
   m.links.push([x,y,a,b])
   if(u===a&&v===b)return
   for(let j=0;j<=100;j++){
    const px=a+(u-a)*j/100,py=b+(v-b)*j/100
    for(const dx of [-.34,.34])for(const dy of [-.34,.34])set(Math.round(px+dx),Math.round(py+dy))
   }
   m.links.push([a,b,u,v])
  })
 }
const atlas=new Image(),props=new Image()
 atlas.src='../muzha-test/img/realm_ground.png';props.src='../muzha-test/img/realm_props.png'
 const ready=Promise.all([atlas.decode(),props.decode()])
 function cell(c,im,id,x,y,w,h){
  const a=im.naturalWidth/4,b=im.naturalHeight/(im===props?4:2),pad=im===props?2:6
  if(a)c.drawImage(im,id%4*a+pad,(id>>2)*b+pad,a-2*pad,b-2*pad,x,y,w,h)
 }
 function preview(k){
  const t=trees[k],scene=document.querySelector('#scn')
  if(!scene||!t)return
  scene.dataset.realm=k
  const picture=load(k);Promise.all([ready,picture.decode()]).then(()=>{
   if(!scene.isConnected||scene.dataset.realm!==k)return
   const cv=document.createElement('canvas'),c=cv.getContext('2d')
   cv.width=320;cv.height=320;cell(c,props,t.id,0,0,320,320)
   scene.querySelector('.tree').src=cv.toDataURL()
   cv.width=840;cv.height=340;cell(c,picture,1,0,0,840,340)
   scene.querySelector('.bg').src=cv.toDataURL()
  })
 }
 // 沙漠棧橋用半透明接觸陰影、風化木紋與編繩護欄。材質只烘焙一次。
 const timbers=new Map()
 // ★ T1218at Codex desert_v2 像素卡通橋(start/boards/post/end 四片)；新沙漠圖只在區域邊緣門口畫一段接橋，區內不再畫舊木棧道
 // ★ T1218at Codex 1219c 日輪石橋與棕櫚門(desert_bridge_v3)：照地圖 3/4 透視整張畫，ns＝上下通行、ew＝左右通行，不旋轉；原畫一大格 96px，畫時乘 T/96
 const RICH=new Set(['desert','jungle','cave','volcano','ocean'])
 const dzB3={}
 /* ★ 12-26 第三關叢林的牆、路障、門放 img/jungle_fx/ */
 const jgImg={}
 function wallImg(k,n){if(k==='desert')return dzB3Img(n.startsWith('gate')?n:'dz_'+n);const q=k==='cave'?'cv':k==='volcano'?'vc':k==='ocean'?'oc':'jg',id=q+n;let im=jgImg[id];if(!im){im=jgImg[id]=new Image();im.src='../muzha-test/img/'+(q==='jg'?'jungle':k)+'_fx/'+(n.startsWith('gate')?n:q+'_'+n)+'.webp?v='+(q==='jg'?'1226':q==='oc'?'1229':'1227')}return im.complete&&im.naturalWidth?im:null}
 function dzB3Img(n){let im=dzB3[n];if(!im){im=dzB3[n]=new Image();im.src='../muzha-test/img/desert_fx/'+n+'.webp?v=1219c'}return im.complete&&im.naturalWidth?im:null}
 // ns：(X,Y)＝北端邊界中心；ew：(X,Y)＝西端邊界中心；N＝大格數
 function dzBridge3(c,T,ns,X,Y,N){
  const s=T/96,d=ns?'ns':'ew',x=ns?X-112*s:X-8*s,y=ns?Y-28*s:Y-90*s,w=ns?224*s:(96*N+16)*s,h=ns?(96*N+92)*s:224*s
  const whole=N>=1&&N<=4?dzB3Img('bridge_'+d+'_'+N):null
  if(whole){c.drawImage(whole,x,y,w,h);return true}
  const hd=dzB3Img('bridge_'+d+'_head'),md=dzB3Img('bridge_'+d+'_mid'),tl=dzB3Img('bridge_'+d+'_tail');if(!hd||!md||!tl)return false
  const a=ns?[76,96,112]:[56,96,56];let p=0
  const put=(im,len)=>{if(ns)c.drawImage(im,x,y+p*s,w,len*s+.6);else c.drawImage(im,x+p*s,y,len*s+.6,h);p+=len}
  put(hd,a[0]);for(let k=0;k<N-1;k++)put(md,a[1]);put(tl,a[2]);return true
 }
 // 鎖住的出口(柵門格)：vert＝門直放(左右通行 ew)，否則橫放(上下通行 ns)；一格一張，可並排
 function dzGate(c,T,vert,x,y,k='desert'){const im=wallImg(k,vert?'gate_ew_closed':'gate_ns_closed');if(!im)return false;const s=T/96
  if(vert)c.drawImage(im,(x+.5)*T-10*s,y*T,20*s,96*s);else c.drawImage(im,x*T,(y+.5)*T+12*s-31*s,96*s,31*s);return true}
 function desertDeck(c,T,link){
  const [x,y,u,v]=link,len=Math.hypot(u-x,v-y)*T,key=T+':'+len.toFixed(2)
  let image=timbers.get(key)
  if(!image){
   image=document.createElement('canvas')
   const g=image.getContext('2d'),n=Math.ceil((len/T+.68)*4),w=(len+T*.68)/n
   image.width=Math.ceil((len+T)*2);image.height=Math.ceil(T*2.4)
   g.scale(2,2);g.translate(T*.5,T*.6)
   g.fillStyle='#37180883';g.fillRect(-T*.47,-T*.43,len+T*.66,T*.94)
   for(let j=0;j<n;j++){
    const a=j*w-T*.5,r=T*(.437+.018*Math.cos(j*17))
    const wood=g.createLinearGradient(a,-r,a,r)
    wood.addColorStop(0,'#9d5d36');wood.addColorStop(.19,'#dc9d65')
    wood.addColorStop(.57,['#f9d399','#edb57e','#f5bf84'][j%3]);wood.addColorStop(1,'#a56136')
    g.fillStyle=wood;g.fillRect(a,-r,w-.55,r*2)
    g.fillStyle='#ffe4b3c0';g.fillRect(a,-r,.85,r*2)
    for(let i=0;i<4;i++){
     const p=a+w*(.16+i*.2),q=r*Math.sin(i*3+j*9)*.7
     g.strokeStyle=i%2?'#633c2440':'#fff1c371';g.lineWidth=.45;g.beginPath()
     g.moveTo(p,q-r*.25);g.quadraticCurveTo(p+.8,q,p-.3,q+r*.22);g.stroke()
    }
   }
   for(const side of [-1,1]){
    const y=side*T*.395
    g.fillStyle='#623722';g.fillRect(-T*.5,y-1.8,len+T*.6,3.5)
    g.fillStyle='#db9d57';g.fillRect(-T*.5,y-1.6,len+T*.6,1)
    const count=Math.max(1,Math.round(len/T))
    for(let j=0;j<=count;j++){
     const x=len*j/count
     for(const [r,col,dy] of [[3.65,'#593017',1],[3.25,'#bf7841',0],[2.35,'#f7d68d',-.9],[1.2,'#b6753c',-.9]]){
      g.fillStyle=col;g.beginPath();g.arc(x,y+dy,r,0,Math.PI*2);g.fill()
     }
    }
   }
   if(timbers.size>=24)timbers.delete(timbers.keys().next().value)
   timbers.set(key,image)
  }
  c.save();c.translate((x+.5)*T,(y+.5)*T);c.rotate(Math.atan2(v-y,u-x))
  c.drawImage(image,-T*.5,-T*.6,image.width*.5,image.height*.5);c.restore()
 }
 function deck(c,T,[x,y,u,v]){
  const len=Math.hypot(u-x,v-y)*T
  c.save();c.translate((x+.5)*T,(y+.5)*T);c.rotate(Math.atan2(v-y,u-x))
  c.fillStyle='#361f1ad6';c.fillRect(-T*.51,-T*.47,len+T*.72,T*.94)
  for(let a=-T*.5,j=0;a<len+5;a+=T*.23,j++){
   c.fillStyle=['#b77942','#d09353','#be8546'][j%3]
   c.fillRect(a,-T*.45,T*.21,T*.9)
   c.fillStyle='#ffdb93';c.fillRect(a,-T*.45,1.8,T*.9)
   c.fillStyle='#623719'
   for(let b of [-.36,.36])c.fillRect(a+3,T*b,3,3)
  }
  c.restore()
 }
 function render(c,k,l,{T,CW,CH,WW,WH,W,S,D},x0,y0,x1,y1){
  const t=trees[k],w=CW*T,h=CH*T,nw=RL6.has(k)&&!!D3k(k),im=nw?{}:load(k)   /* ★ T1218ci 六關有新圖：不再載舊圖集(試玩資料夾沒有，會 404) */
  for(let j=Math.floor(y0/CH);j<=Math.floor(y1/CH);j++)for(let i=Math.floor(x0/CW);i<=Math.floor(x1/CW);i++){
   const m=l.rooms[j*(WW/CW)+i]
   if(!m||m.rx!==i||!m.sc)continue
   const index=Number(m.sc.slice(k.length))
   c.save();c.translate(i*w,j*h)
   c.fillStyle=t.color;c.fillRect(0,0,w+1,h+1)
   const live=window.__mzRealmCell&&window.__mzRealmCell(k,index,m)   // T1218ae 風吹水流動態圖(只在 2D 即時畫面)
   const art=dzArt(k,index)   // ★ T1218aj 沙漠新圖(比照木柵)：整張畫、不加房間邊緣暗框(接縫/外圍羽化由主程式 drawSeams/mzFeather 處理)
   if(live)c.drawImage(live,0,0,w+1,h+1)
   else if(art)c.drawImage(art,0,0,w+1,h+1)
   else if(index&&im.naturalWidth)cell(c,im,index-1,0,0,w+1,h+1)
   else if(index===0&&!nw&&altar(k).naturalWidth)cell(c,altar(k),0,0,0,w+1,h+1)
   else cell(c,atlas,t.id,0,0,w+1,h+1)
   if(art&&RICH.has(k)&&window.__mzDzSwayBase)window.__mzDzSwayBase(c,m,w+1,h+1)   /* ★ T1218fj 沙漠草木隨風搖曳(scene9/dzsway.js) */
   if(!art)for(const dim of [0,1]){
    const grad=c.createLinearGradient(0,0,dim?0:w,dim?h:0)
    for(const a of [0,.075,.925,1])grad.addColorStop(a,a===0||a===1?'#0b0a1aca':'#0b0a1a00')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
   }
   if(art){}   /* ★ T1218at 沙漠新圖：出口橋在全部房間畫完後統一畫(跨房一整座)；★ T1218ci 六關新圖的路本來就畫到四門，不畫舊木棧道 */
   else for(const link of m.links||[])(k==='desert'?desertDeck:deck)(c,T,link)
   c.restore()
  }
  if(k==='desert'){const RW=WW/CW,done=new Set()
   for(let j=Math.floor(y0/CH)-1;j<=Math.floor(y1/CH)+1;j++)for(let i=Math.floor(x0/CW)-1;i<=Math.floor(x1/CW)+1;i++){
    const m=l.rooms[j*RW+i];if(!m||m.rx!==i||!m.sc||!dzArt(k,Number(m.sc.slice(k.length))))continue
    for(const link of m.links||[]){const [px,py]=link,d=py===0?0:px===12?1:py===10?2:px===0?3:-1;if(d<0)continue
     const ni=i+(d===1?1:d===3?-1:0),nj=j+(d===2?1:d===0?-1:0),nm=l.rooms[nj*RW+ni],op=ports[(d+2)%4]
     const pair=!!(nm&&nm.sc&&nm.rx===ni&&(nm.links||[]).some(q=>q[0]===op[0]&&q[1]===op[1]))
     const ns=d===0||d===2,lo=pair?(d===0||d===3?[ni,nj]:[i,j]):[i,j]   /* ★ 12-23 修正：左右向的整座橋原本畫到東邊隔壁那條邊界上(真正的門口沒橋、沒門的地方反而有橋) */,key=lo.join()+':'+(ns?'v':'h')+(pair?'':':'+d);if(done.has(key))continue;done.add(key)
     let gx,gy,N
     if(ns){gx=i*CW+6;N=pair?4:2;gy=pair?lo[1]*CH+9:(d===0?j*CH:j*CH+9)}else{gy=j*CH+5;N=pair?4:2;gx=pair?lo[0]*CW+11:(d===3?i*CW:i*CW+11)}
     c.save();const ok=ns?dzBridge3(c,T,1,(gx+.5)*T,gy*T,N):dzBridge3(c,T,0,gx*T,(gy+.5)*T,N);c.restore()
     if(!ok){c.save();c.translate(i*w,j*h);desertDeck(c,T,link);c.restore()}
    }
   }
  }
 }
 /* ★ 12-19 老師：「主角走過去時應該要能被地上的花草遮擋，這樣才自然」。
    幻境地面的草是畫在場景圖裡的：每張場景圖先縮成 52×44 色格，腳下那格是草地顏色(綠多於紅藍)時，
    在腳前面長出同色系的一叢草葉(畫在角色之後＝蓋住腳)，會隨風擺、走動時往兩邊撥開。 */
 const greenGrid={}
 function grassGrid(k,index){const id=k+index;if(greenGrid[id]!==undefined)return greenGrid[id];const im=sheets[k];if(!im?.naturalWidth)return null
  try{const cv=document.createElement('canvas');cv.width=52;cv.height=44;const g=cv.getContext('2d',{willReadFrequently:true});cell(g,im,index-1,0,0,52,44);const d=g.getImageData(0,0,52,44).data,out=new Array(52*44)
   for(let i=0;i<52*44;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2];out[i]=gg>55&&gg>=r*.93&&gg>b*1.45?[r,gg,b]:null}
   greenGrid[id]=out}catch(e){greenGrid[id]=0}
  return greenGrid[id]}
 /* ★ 12-20 老師「沙漠植被互動改新版，不要冒出長長的綠色線條草」：沙漠新圖改看新圖的顏色(原本看舊素材，位置對不上)，踩在植物上才從新圖剪一小片蓋住腳(同木柵 footPatch) */
 const dzGreen={}
 function dzGrassGrid(i,k='desert'){const gk=k==='desert'?i:k+i;if(dzGreen[gk]!==undefined)return dzGreen[gk];const im=dzArt(k,i);if(!im?.naturalWidth)return null
  try{const cv=document.createElement('canvas');cv.width=52;cv.height=44;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,52,44);const d=g.getImageData(0,0,52,44).data,out=new Uint8Array(52*44)
   for(let j=0;j<52*44;j++){const r=d[j*4],gg=d[j*4+1],b=d[j*4+2];out[j]=gg>60&&gg>=r*.9&&gg>b*1.35?1:0}
   dzGreen[gk]=out}catch(e){dzGreen[gk]=0}
  return dzGreen[gk]}
 function footGrass(c,k,m,T,a,mv){if(!a||a.fly>0||a.air>0||!m?.sc)return
  if(k==='desert'||RL6.has(k)){const i=+m.sc.slice(k.length),im=dzArt(k,i);if(im){const g=dzGrassGrid(i,k);if(!g)return;const w=13*T,h=11*T,u=Math.floor((a.x-m.rx*w)/w*52),v=Math.floor((a.y-m.ry*h)/h*44);if(u<0||v<0||u>=52||v>=44||!g[v*52+u])return
   if(window.__mzFootPatch)window.__mzFootPatch(m.sc,a.x,a.y,mv,m.rx*w,m.ry*h,im);return}}
  const index=+m.sc.slice(k.length);if(!index)return;const g=grassGrid(k,index);if(!g)return
  const w=13*T,h=11*T,u=Math.floor((a.x-m.rx*w)/w*52),v=Math.floor((a.y-m.ry*h)/h*44);if(u<0||v<0||u>=52||v>=44)return
  const col=g[v*52+u];if(!col)return
  const [r,gg,b]=col,dk='rgb('+(r*.62|0)+','+(gg*.7|0)+','+(b*.6|0)+')',lt='rgb('+Math.min(255,r*1.12+12|0)+','+Math.min(255,gg*1.15+14|0)+','+Math.min(255,b*1.05+6|0)+')',mid='rgb('+(r*.9|0)+','+(gg*.95|0)+','+(b*.85|0)+')'
  const t=performance.now()/1000,x=a.x,y=a.y+2,N=15,S=T/96*1.25
  c.save();c.lineCap='round'
  for(let i=0;i<N;i++){const f=i/(N-1)-.5,bx=x+f*30*S*1.25,hh=(9+((i*7)%5)*2.2)*S*1.15,side=f<0?-1:1,push=mv?side*(5+3*Math.sin(t*14+i))*S:0,sw=Math.sin(t*2.2+i*1.7+x*.01)*2.2*S
   c.strokeStyle=i%3===0?lt:i%3===1?mid:dk;c.lineWidth=(2.4-Math.abs(f)*1.2)*S*1.2
   c.beginPath();c.moveTo(bx,y);c.quadraticCurveTo(bx+push*.4+sw*.5,y-hh*.55,bx+push+sw,y-hh);c.stroke()}
  c.restore()}
 /* ★ 老師 12-23「沙漠關有看起來能過但卻不能過的，應該要畫個阻擋物圖案，例如雕像、牆壁、建築」：
    九區圖的沙地畫到房間邊緣，房間和房間之間(還有地圖最外圈)其實只有門口能過，其他整條邊界是看不見的牆。
    改成沿著擋住的邊界畫沙岩矮牆＋立柱(從 Codex 日輪石橋 desert_bridge_v3 的欄杆、橋基、橋柱取出，同一套畫風、同一個比例 96px/格)，門口(石橋)留缺口。
    邊界兩側本來就是畫出來的岩壁/建築(遮罩不可走)的那幾段不畫牆。牆和立柱跟角色一起照腳底深度排序(站在牆後會被牆擋住腳)。 */
 const dzWallC=new WeakMap()
 function dzWalls(l,T,RW,RH,k='desert'){
  let W=dzWallC.get(l);if(W)return W
  W={h:[],v:[],p:[],b:[]};const J=k!=='desert',DN=J?T*.98:T*1.2,EA=J?T*.78:T*.92,EB=J?T*.86:T*1.2;dzWallC.set(l,W)
  const rm=(i,j)=>{if(i<0||j<0||i>=RW||j>=RH)return null;const m=l.rooms[j*RW+i];return m&&m.sc&&m.rx===i&&m.ry===j&&dzRoom(k,m)?m:null}
  // 這一小段邊界內側(往房間裡 0.8 格)是不是整片畫出來的阻擋物
  const solidSide=(m,side,c)=>{if(!m)return true;const a=dzBase(+m.sc.slice(k.length),k);let n=0,z=0
   const u0=Math.floor(c*DZW/26),u1=Math.floor((c+1)*DZW/26),v0=Math.floor(c*DZH/22),v1=Math.floor((c+1)*DZH/22)
   const [x0,x1,y0,y1]=side===0?[u0,u1,0,16]:side===2?[u0,u1,DZH-16,DZH]:side===3?[0,16,v0,v1]:[DZW-16,DZW,v0,v1]
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){n++;const q=a[y*DZW+x];if(q===0||q===3)z++}
   return z>=n*.82}
  const posts=new Map(),post=(x,y)=>{const key=Math.round(x)+','+Math.round(y);if(!posts.has(key))posts.set(key,[x,y])}
  const runs=(N,free)=>{const out=[];let s=-1;for(let c=0;c<=N;c++){if(c<N&&free[c]){if(s<0)s=c}else if(s>=0){out.push([s,c]);s=-1}}return out}
  const h=T/2
  // 橫向邊界(上下兩間之間)：y＝j*11*T
  for(let j=0;j<=RH;j++)for(let i=0;i<RW;i++){
   const A=rm(i,j-1),B=rm(i,j);if(!A&&!B)continue
   const door=!!(A?.o?.[2]||B?.o?.[0]),X=i*13*T,Y=j*11*T,free=[]
   for(let c=0;c<26;c++)free[c]=!(solidSide(A,2,c)&&solidSide(B,0,c))
   for(const [s,e] of runs(26,free)){
    let a=X+s*h-(s>0?T*.3:0),b=X+e*h+(e<26?T*.3:0)
    const bk=J&&!door&&free[12]&&free[13]&&s<=12&&e>=14   /* 圖上有路、卻沒有鄰區：路中間放看得見的路障 */
    if(bk&&!W.b.some(q=>q[0]===0&&q[1]===X+6.5*T&&q[2]===Y))W.b.push([0,X+6.5*T,Y])
    const dn=bk?T*1.3:DN,segs=door||bk?[[a,Math.min(b,X+6.5*T-dn)],[Math.max(a,X+6.5*T+dn),b]]:[[a,b]]
    for(const [p,q] of segs){if(q-p<T*.2)continue;W.h.push([p,q,Y]);post(p,Y+T*.46);post(q,Y+T*.46)
     const n=Math.floor((q-p)/(T*3.2));for(let r=1;r<=n;r++)post(p+(q-p)*r/(n+1),Y+T*.46)}
   }
  }
  // 直向邊界(左右兩間之間)：x＝i*13*T
  for(let j=0;j<RH;j++)for(let i=0;i<=RW;i++){
   const A=rm(i-1,j),B=rm(i,j);if(!A&&!B)continue
   const door=!!(A?.o?.[1]||B?.o?.[3]),X=i*13*T,Y=j*11*T,free=[]
   for(let c=0;c<22;c++)free[c]=!(solidSide(A,1,c)&&solidSide(B,3,c))
   for(const [s,e] of runs(22,free)){
    let a=Y+s*h-(s>0?T*.3:0),b=Y+e*h+(e<22?T*.3:0)
    const bk=J&&!door&&free[10]&&free[11]&&s<=10&&e>=12
    if(bk&&!W.b.some(q=>q[0]===1&&q[1]===X&&q[2]===Y+5.5*T))W.b.push([1,X,Y+5.5*T])
    const segs=door||bk?[[a,Math.min(b,Y+5.5*T-(bk?T*.7:EA))],[Math.max(a,Y+5.5*T+(bk?T*.7:EB)),b]]   /* 左右向的橋：北段收在上欄杆、南段從橋基下緣開始 */:[[a,b]]
    for(const [p,q] of segs){if(q-p<T*.2)continue;W.v.push([X,p,q]);post(X,p+T*.46);post(X,q+T*.46)
     const n=Math.floor((q-p)/(T*3.2));for(let r=1;r<=n;r++)post(X,p+(q-p)*r/(n+1)+T*.46)}
   }
  }
  W.p=[...posts.values()];return W
 }
 function dzWallPush(list,c,l,T,WW,x0,y0,x1,y1,k='desert'){
  const ph=wallImg(k,'wall_h'),pv=wallImg(k,'wall_v'),pp=wallImg(k,'wall_post');if(!ph||!pv||!pp)return
  const RW=WW/13,RH=Math.ceil(l.rooms.length/RW),W=dzWalls(l,T,RW,RH,k),s=T/96
  const L=(x0-2)*T,R=(x1+3)*T,U=(y0-2)*T,D=(y1+3)*T
  for(const [p,q,Y] of W.h){if(q<L||p>R||Y<U||Y>D)continue
   list.push({x:(p+q)/2,y:Y+T*.46,f:()=>{for(let x=p;x<q;x+=96*s){const w=Math.min(96*s,q-x);c.drawImage(ph,0,0,w/s,76,x,Y+T*.46-76*s,w+.5,76*s)}}})}
  for(const [X,p,q] of W.v){if(X<L||X>R||q<U||p>D)continue
   list.push({x:X,y:p+T*.2,f:()=>{for(let y=p;y<q;y+=96*s){const hh=Math.min(96*s,q-y);c.drawImage(pv,0,0,62,hh/s,X-27.5*s,y,62*s,hh+.5)}}})}
  for(const [x,y] of W.p){if(x<L||x>R||y<U||y>D)continue
   list.push({x,y:y+.5,f:()=>c.drawImage(pp,x-24.5*s,y-102*s,49*s,102*s)})}
  for(const [ew,x,y] of W.b){if(x<L-T||x>R+T||y<U||y>D+T)continue
   const im=wallImg(k,ew?'block_ew':'block_ns');if(!im)continue
   if(ew)list.push({x,y:y+T*.7,f:()=>c.drawImage(im,x-75*s,y+T*.95-260*s,150*s,260*s)})
   else list.push({x,y:y+T*.48,f:()=>c.drawImage(im,x-144*s,y+T*.56-150*s,288*s,150*s)})}
 }
 function push(list,c,k,l,{T,WW,WH,W},x0,y0,x1,y1,hero){
  if(RICH.has(k)&&D3k(k)&&dzArt(k,1))try{dzWallPush(list,c,l,T,WW,x0,y0,x1,y1,k)}catch(e){}
  for(const obj of list){
   if(!obj.actor)continue
   const m=l.rooms[Math.floor(obj.y/(11*T))*(WW/13)+Math.floor(obj.x/(13*T))]
   if(!m?.sc||m===l.boss)continue
   const draw=obj.f
   const who=obj.main?hero:obj
   obj.f=()=>{draw();foreground(c,k,m,T,who)}
  }
  const m=l.boss
  if(!m||!(RL6.has(k)&&D3k(k))&&altar(k).naturalWidth)return
  for(const x of [2,10])for(const y of [1,9]){
   const a=(m.rx*13+x+.5)*T,b=(m.ry*11+y+.85)*T,size=T*2.45
   list.push({x:a,y:b,f:()=>{
    c.save()
    if(hero.y<b&&hero.y>b-size&&Math.abs(hero.x-a)<size*.38)c.globalAlpha=.42
    cell(c,props,trees[k].id+(y===1?8:0),a-size/2,b-size*.94,size,size)
    c.restore()
   }})
  }
 }
 // 椰棗與方尖碑只放在實際不可通行的格子，和角色共用投影後的腳底深度。
 const sites=[
  [[2.3,1.8,2],[10.7,1.8,2]], // 祭壇兩側石台
  [], // 日輪天階的兩側是立壁及瀑布
  [[9.04,6.94,1]], // 黑貓神像右下草岸
  [[2.03,6.65,1]], // 赤岩拱橋西岸小片岩地
  [[5.23,2.56,2]], // 沉船與祭壇間的沙丘
  [[6.45,3.35,1]], // 市集中央岩頂
  [[6.62,6.84,2]], // 王陵藍磚平台
  [], // 龍骨灣不插沙漠植栽
  [] // 空中城的崖壁只保留原畫
 ]
 function sand3(list,c,l,{T,WW,W},x0,y0,x1,y1,hero,view,detail){
  const feet=detail?.fade===false?null:view.project(hero.x,hero.y)
  for(let j=Math.floor(y0/11);j<=Math.floor(y1/11);j++)for(let i=Math.floor(x0/13);i<=Math.floor(x1/13);i++){
   const m=l.rooms[j*(WW/13)+i]
   if(!m?.sc?.startsWith('desert')||m.rx!==i||m.ry!==j)continue
   const arr=sites[+m.sc.slice(6)]
   if(!arr)continue
   for(const [sx,sy,kind] of arr){
    const a=i*13+Math.floor(sx),b=j*11+Math.floor(sy)
    if(l.t[b*WW+a]!==W)continue
    const x=(i*13+sx)*T,y=(j*11+sy)*T,h=T*(kind===1?1.42:1.28)
    list.push({x,y,f:()=>{
     const [u,v]=view.project(x,y)
     c.save()
     const shadow=c.createRadialGradient(0,0,0,0,0,T*.48)
     shadow.addColorStop(0,'rgba(64,31,14,.57)');shadow.addColorStop(1,'rgba(64,31,14,0)')
     c.save();c.translate(x,y);c.scale(1,.37);c.fillStyle=shadow;c.fillRect(-T/2,-T/2,T,T);c.restore()
     if(feet&&Math.abs(feet[0]-u)<(kind===1?h*.48:T*.51)&&feet[1]<=v&&feet[1]>v-h-40)c.globalAlpha*=.32
     if(kind===1){if(props.naturalWidth)cell(c,props,0,x-h/2,y-.95*h,h,h)}
     else{
      // 方尖碑收尖、石座與鍍金頂。每個頂點由世界座標投影，鏡頭旋轉可看見兩側。
      const ring=(r,t)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([dx,dy])=>{
       const [px,py]=view.raisedPoint(x+dx*r,y+dy*r*.71,t)
       return [x+px-u,y+py-v]
      })
      function face(p,color){
       c.fillStyle=color;c.beginPath();for(const q of p)c.lineTo(...q)
       c.closePath();c.fill();c.strokeStyle='rgba(78,38,15,.36)';c.lineWidth=.75;c.stroke()
      }
      function step(bottom,top,r1,r2,lit,shade){
       const low=ring(T*r1,h*bottom),high=ring(T*r2,h*top)
       const side=view.angle>0?1:3
       face([low[side],low[(side+1)%4],high[(side+1)%4],high[side]],shade)
       face([low[2],low[3],high[3],high[2]],lit)
       if(r2)face(high,'#ffe09b')
      }
      step(0,.09,.39,.38,'#c9905d','#87502e')
      step(.09,.16,.33,.29,'#edbb73','#a46740')
      step(.16,.77,.22,.15,'#d9a466','#965734')
      step(.77,.82,.18,.18,'#33797b','#194451')
      step(.82,1,.18,0,'#ffdf68','#ce7f23')
     }
     c.restore()
    }})
   }
  }
 }
 function stepDensity(k,i,w,h,c){
 const art=dzArt(k,i)
 let im=art||((i?sheets[k]:altars[k])?.naturalWidth?(i?sheets[k]:altars[k]):atlas)
 if(!im?.naturalWidth)return
 const sw=art?im.naturalWidth:im.naturalWidth/4-12,sh=art?im.naturalHeight:im.naturalHeight/2-12
 if(sw>0&&sh>0)return GrassStep.density(im,w,h,{sw,sh,smooth:c.imageSmoothingEnabled,quality:c.imageSmoothingQuality})
 }
 return {stepDensity,dryStep:(k,m,x,y,T)=>{const a=dzRoom(k,m);return !!a&&dzV(a,m,x,y,T)===1},dzGrassGrid,footGrass,grassGrid,dzGate,trees,layouts,load,altar,sand3,sandAt,foreground,bridgeBlocked,maskBlocked,lavaAt,shotBlocked,maskSnap,dzWater,dzWalls,nearest,join,preview,render,push,ready,pick:a=>a[Math.floor(Math.random()*a.length)]}
})()
