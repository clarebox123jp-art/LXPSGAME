# -*- coding: utf-8 -*-
"""產生共用標題字型子集 ui/kit/lxtitle.woff2（思源黑體 Black = Noto Sans TC wght 900）。

字從 tools/check_title_glyphs.py 的 needed_chars() 來（第 1 批標題／按鈕字＋常用 UI 字），再加英數與常用標點。
字型來源：Windows 內建 C:/Windows/Fonts/NotoSansTC-VF.ttf（可變字型，這裡取 wght=900 那一格），
也可用 --src 指定其他 Noto Sans TC / 思源黑體檔。

用法（repo 根目錄）：
  python tools/build_title_font.py                # 重做 ui/kit/lxtitle.woff2（並印出收錄字的 unicode-range 備查）
  python tools/build_title_font.py --src 路徑.ttf
改完記得：index.html <style id="lx-ui-kit"> 裡 lxtitle.woff2 那條 @font-face 的網址 ?v= 換新（例：?v=5723 → ?v=5730），
asset_manifest.json 的 totalBytes 跟著改，再跑 python tools/check_title_glyphs.py 確認沒有缺字。
（lxtitle.woff2 那條 @font-face 刻意不寫 unicode-range、排在最後 ⇒ 最先被查，重做字型不必改 CSS 的字表。）
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import check_title_glyphs as C  # noqa: E402

OUT = os.path.join(ROOT, 'ui', 'kit', 'lxtitle.woff2')
ASCII = ''.join(chr(c) for c in range(0x20, 0x7f))
# 遊戲字串裡最常出現的 900 個中文字（2026-12-11 從 index.html/game_adv.js/game_battle.js/mainstory.js/arena.js 字串常值統計後凍結），
# 讓之後各批的標題大多不必重做字型
FREQ = '一七三上下不且世並中丹主久之九也亂了事二互五些亡交亮人什今仍他仙代以件任伊伍休伴但位低住何作你使來例依保信修個倍們倒候借值做停偵偶偷備傳傷像價優儲元先光克兌免兒兔入內全兩八公六共兵其具典再冒冰凍凡凰出刀分切列初判別利到制券刺刻則前剛剩劇劍劑力功加勇動勝勵勾包化北十千升半南占卡印即卷原去又及友反取受口古另只叫召可台史右司吃各合同名后向吒吞吧含吸呂告命和咒品員哪商問啟喔喚單嗎器囉四回固國圍園圖團土在地型埃城基報場塔增士外多夜夥大天太失奇套奧奪女奶好如妖妲姊始威子字存孩孫學它守安完定客宮害家容實審寫寵寶封射將專尊對小少尚尤就尾屋展層屬山岐岩島工巨巫己已布希師帳帶常幕幣幫平年幻幼幽幾序底店度座庫延建式引弦弱張強彈彩影往待很後徑得從復心必快怎怒性怪恢息悟情惑惡想意愛感態慢應成我或戰戲房所手才打扣找承技把投抽招拿持指按挑掉排探接控推提換援摩擁擇擊擋操攤支收改攻放故效救敗教散整敵數文料斬斯新斷方於施旁族日早明星是時普景晶暈暗暫暴曲更書替最會月有服望朝期木未本杏材束東板林果染查校核格條械棄極榜槍槽樂標模樣機檔檢欄權次歌歡正此步武歷歸死殘段殺每毒比氣水永汀決沒沙河治法洗活流浪海消淨深清減測源準滅滷滿演潮灣火炎炸為烈無焰然煉照熊熱燃燒爆爾片版牌牙牛牠物特犬狀狂狐狗獅獎獨獲獸率玉王玩珍班現球理環生用田由甲申界留畫異當疫痺療登發白百的目直相盾看真眠眩眼睡知石研破碎確碼磨礎示社祖神祭禁福禮科秒秘移稀程稍種稱積空穿窗立章童端竹笛第等筍答算管箭箱節範籃精系紀紅級素累細終組結絕給統經綠維網線編緩練總繪繼續置羅美群義羽習老考者而耗聖聲聽肖背能腦臨自臭至致與舊舞色花英茶草菇華萬落葉著葛蓋藍藏藝藥藻虎處虛號蚩蛇蟲血行術衛衝表被裂補裝裡製複西要覆見視覺角解觸計記設評詛詞試詩話該詳認誤說課調請諸證識警議護讀變讓豔豚象貓買費資賣賦質購贏赤走起超越跑跟路跳身軍載輪輸轉迴迷追退送這通速造連週進遊運過道達遠選避還邊那部都配酒醒重量金鈕鈴鋒錄錯鍊鎖鏡鐵鑑長門閃閉開間關防阿附降限陣除陰陷陽隊隨險隱隻雄雅集雙離難雨雪雲雷電需霧霸靈青面音響頁頂順預領頭顆題額願類顧顯風飛食飼養餘首香馬馴騎驗骨體高鬥鬼魂魅魔魚鳥鳳鹿麻麼黃黑點齊龍'
EXTRA = '・…—–‧「」『』（）！？：；，。、～＋－＝％＃＆＊／　·•×÷→←↑↓★☆♪'


def urange(cps):
    cps = sorted(set(cps))
    out, i = [], 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and cps[j + 1] == cps[j] + 1:
            j += 1
        out.append('U+%X' % cps[i] if i == j else 'U+%X-%X' % (cps[i], cps[j]))
        i = j + 1
    return ','.join(out)


def main():
    from fontTools.ttLib import TTFont
    from fontTools import subset
    src = 'C:/Windows/Fonts/NotoSansTC-VF.ttf'
    if '--src' in sys.argv:
        src = sys.argv[sys.argv.index('--src') + 1]
    f = TTFont(src)
    if 'fvar' in f:
        from fontTools.varLib import instancer
        f = instancer.instantiateVariableFont(f, {'wght': 900})
    text = ''.join(sorted(C.needed_chars() | set(FREQ))) + ASCII + EXTRA
    opt = subset.Options()
    opt.flavor = 'woff2'
    opt.layout_features = ['kern', 'palt', 'vert', 'locl']
    opt.name_IDs = [0, 1, 2, 3, 4, 5, 6]
    opt.notdef_outline = True
    opt.hinting = False
    opt.desubroutinize = True
    sub = subset.Subsetter(opt)
    sub.populate(text=text)
    sub.subset(f)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    f.flavor = 'woff2'
    f.save(OUT)
    cps = [c for c in TTFont(OUT).getBestCmap() if c > 0x20]
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    print('寫出', os.path.relpath(OUT, ROOT), os.path.getsize(OUT), 'bytes，收錄', len(cps), '字')
    print('unicode-range:', urange(cps))


if __name__ == '__main__':
    main()
