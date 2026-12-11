# -*- coding: utf-8 -*-
"""共用標題字型 LxTitle 缺字檢查（v5.723.0 介面風格統一 第 0／1／2 批）。

LxTitle 是同一個字型名字底下掛好幾個思源黑體 Black 子集（index.html <style id="lx-ui-kit"> 的 @font-face），
瀏覽器依 unicode-range 自動挑檔。子集只收有限的字：標題／按鈕若出現子集裡沒有的字，那個字會掉到系統字型，
和描邊金字混在一起很明顯。改標題文字時先跑這支：

  python tools/check_title_glyphs.py            # 掃第 1 批用到的標題／按鈕字，列出不在 LxTitle 裡的字（有缺字以代碼 1 結束）
  python tools/check_title_glyphs.py --chars    # 只印出「應該收進 ui/kit/lxtitle.woff2 的字」（給 tools/build_title_font.py 用）
  python tools/check_title_glyphs.py --text "背包 英雄圖鑑"   # 檢查任意一段文字

掃描範圍（第 1、2 批）：
  1. 右上功能鍵列 #ctrl-bar 的按鈕文字、下拉選單標題與選項（index.html 靜態 HTML）＋程式動態換的選單文字（DYN）
  2. 系統提示框 _lxpsDlg 的預設按鈕字＋全專案呼叫時傳入的 title／okText／cancelText 字串
  3. 舊確認框 #custom-confirm-overlay 的按鈕字
  4. 常用 UI 字（COMMON：之後各批的畫面標題、按鈕常用字）
  5. 第 2 批：劇情對白鈕、選題庫/難度面板標題（choiceTitle）、答題獎勵/暫停/爆發/結算的標題與按鈕字（B2）
只收中日韓字與全形標點（emoji、英數由系統字或子集裡的拉丁字處理）。
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCAN_FILES = ['index.html', 'game_adv.js', 'game_battle.js', 'game_cloud.js', 'avatar_db.js', 'mainstory.js',
              'arena.js', 'world-boss.js', 'live_quiz.js', 'muzha_bridge.js', 'admin_panel.js']

# 程式動態改寫的右上選單文字（index.html _paintStyle／_lxpsLitePaintRow／_syncFavLbl，game_battle.js _lxpsFxSyncBtn）
DYN = ['字少可愛風 ⇄ 切換', '字多精緻風 ⇄ 切換', '流暢模式:開', '流暢模式:關', '流暢模式:自動(已開)', '流暢模式:自動(未開)',
       '最愛封面圖(隨機)', '動畫已關閉(點一下開啟)', '動畫開啟中(點一下關閉)']
# _lxpsDlg 內建按鈕字（一般／字少可愛風）＋ #custom-confirm-overlay
DLG = ['確定', '好!', '取消', '複製', '已複製', '複製好了', '提示', '確認', '輸入']
# 第 2 批（劇情對白／選題庫與難度／戰鬥介面）改用 LxTitle 的固定標題與按鈕字
B2 = ['上一句', '下一句', '選擇難度', '返回 BOSS 詳情', '富士山 BOSS 最終試煉', '這一場，你要選哪一種難度？', '這一場要選什麼難度？',
      '答對了！選擇獎勵', '暫停戰鬥', '正在存檔...', '遊戲暫停', '繼續遊戲', '極限爆發', '寵物爆發', '發動', '取消', '跳過',
      'Boss 討伐成功！', '再接再厲！', '回到學校', '重新打一次', '確認', '已領取', '降低難度再戰', '現在難度再戰', '先放過他，回學校休整',
      '降至「沒自信」再戰', '確定', '下一步']
# 常用 UI 字：之後各批畫面標題與按鈕（背包、圖鑑、設定、好友、信箱…）先收進來，避免每批重做字型
COMMON = """
背包 英雄圖鑑 圖鑑 設定 好友 信箱 確定 取消 關閉 返回 上一頁 下一頁 上一句 下一句 開始 繼續 離開 結束 暫停 重新開始 存檔 讀檔
登入 登出 帳號 會員 救援 申請 送出 領取 全部領取 兌換 兌換碼 購買 出售 使用 裝備 卸下 升級 強化 研磨 洗鍊 鍛造 合成
召喚 祈願 命星 命座 星級 稀有度 技能 爆發 被動 攻擊 防禦 速度 生命 血量 能量 特技 屬性 隊伍 整備 出戰 預設陣容 編組 選英雄
英雄 寵物 小屋 魔物 至寶 道具 素材 寶箱 獎勵 獎章 冒險手帳 成就 任務 每日 簽到 免費 抽 十連 一次 十次 商店 不可思議超商
知識王 挑戰 答題 題目 正確 錯誤 答對 答錯 提示 說明 介紹 規則 排行 排行榜 紀錄 歷史 更新日誌 版本 公告 通知 訊息 回報 卡死
問題 老師 學生 班級 座號 名字 名稱 等級 經驗 金幣 水晶 知識幣 券 入場券 召喚卷 自選 隨機 篩選 排序 全部 搜尋 選擇 確認 完成
成功 失敗 勝利 戰鬥 結算 再來一次 下一關 關卡 章節 主線 劇情 對白 跳過 演出 全螢幕 音樂 音效 音量 動畫 開關 封面 片頭
流暢模式 字少 字多 可愛風 精緻風 切換 雲端 同步 下載 載入 更新 重新整理 網路 連線 斷線 等待 處理中 請稍候 系統 注意 警告
危險 確定要 是否 好的 知道了 我知道了 稍後再說 立即 前往 打開 查看 詳情 收合 展開 新增 刪除 修改 編輯 儲存 貼上
鬥技場 世界 龍王 秘林 迷宮 木柵 台灣 臺灣 日本 埃及 中國 九州輿圖 地圖 荒島求生 創藝工坊 美術設計師 小遊戲 首頁 主頁 遊戲
指引 教學 新手 存檔與教學 影音設定 結束遊戲 帳號審查 已經 尚未 開啟 數量 價格 擁有 持有 剩餘 今日 本週 次數 時間 分鐘 秒 天
小時 第 個 位 張 隻 把 件 點 級 星 萬 千 百 零 一 二 三 四 五 六 七 八 九 十 兩 半 多 少 大 小 上 下 左 右 前 後 新 舊
勇者 小英雄大對抗 力行 對戰 對手 隊友 我方 敵方 回合 傷害 治療 復活 倒下 狀態 效果 加成 機率 掉落 獲得 失去 恭喜 太棒了 加油
再試一次 休息 準備 出發 進入 選單 功能 帳號與指引 版面調整 欣賞片頭動畫 最愛封面圖 音樂音量 音效音量 動畫開關
"""
CJK = re.compile(r'[⺀-鿿豈-﫿　-〿＀-￯]')


def cjk(s):
    return set(CJK.findall(s))


def read(f):
    p = os.path.join(ROOT, f)
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''


def strip_html(s):
    s = re.sub(r'<!--[\s\S]*?-->', ' ', s)
    s = re.sub(r'<[^>]+>', ' ', s)   # 只留元素文字（title="" 提示是系統字，不算）
    return s


def collect():
    """回傳 {來源說明: 文字}"""
    src = {}
    h = read('index.html')
    a = h.find('<div id="ctrl-bar">')
    b = h.find('<!-- ====== PAUSE OVERLAY', a)
    if a >= 0 and b > a:
        src['右上功能鍵列 #ctrl-bar'] = strip_html(h[a:b])
    src['右上選單動態文字'] = ' '.join(DYN)
    src['系統提示框／舊確認框按鈕'] = ' '.join(DLG)
    rx_call = re.compile(r'_lxps(?:Alert|Confirm|Prompt)\s*\(|_lxpsDlg\.(?:alert|confirm|prompt)\s*\(')
    rx_kv = re.compile(r'\b(title|okText|cancelText)\s*:\s*([\'"])((?:\\.|(?!\2).)*)\2')
    rx_btn = re.compile(r'\b(okText|cancelText)\s*:\s*([\'"])((?:\\.|(?!\2).)*)\2')
    got = []
    for f in SCAN_FILES:
        s = read(f)
        for m in rx_call.finditer(s):
            for k, q, v in rx_kv.findall(s[m.end():m.end() + 1500]):
                got.append(v)
        for k, q, v in rx_btn.findall(s):
            got.append(v)
    src['提示框呼叫的 title/okText/cancelText'] = ' '.join(got)
    src['第 2 批固定標題/按鈕 B2'] = ' '.join(B2)
    # 冒險過場選擇面板標題 .adv-choice-title（ADV_SCENES 等的 choiceTitle）
    ga = read('game_adv.js')
    src['第 2 批選擇面板標題 choiceTitle'] = ' '.join(m.group(2) for m in re.finditer(r'''choiceTitle\s*:\s*(['"])((?:\\.|(?!\1).)*)\1''', ga))
    src['常用 UI 字 COMMON'] = COMMON
    return src


def needed_chars():
    out = set()
    for t in collect().values():
        out |= cjk(t)
    return out


def lxtitle_cmap():
    """讀 index.html 裡 font-family:LxTitle 的每個 @font-face src，合併字表"""
    from fontTools.ttLib import TTFont
    h = read('index.html')
    have, files = set(), []
    for m in re.finditer(r'@font-face\s*\{[^}]*font-family:\s*[\'"]?LxTitle[\'"]?[^}]*\}', h):
        u = re.search(r'url\(([^)]+)\)', m.group(0))
        if not u:
            continue
        p = u.group(1).strip('\'"').split('?')[0]
        fp = os.path.join(ROOT, p)
        if not os.path.exists(fp):
            print('⚠ 找不到字型檔', p)
            continue
        files.append(p)
        have |= set(chr(c) for c in TTFont(fp).getBestCmap())
    return have, files


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    if '--chars' in sys.argv:
        print(''.join(sorted(needed_chars())))
        return 0
    have, files = lxtitle_cmap()
    print('LxTitle 字型檔：', '、'.join(files) or '(沒有)')
    print('LxTitle 收錄字數：', len(have))
    if '--text' in sys.argv:
        i = sys.argv.index('--text')
        src = {'指定文字': ' '.join(sys.argv[i + 1:])}
    else:
        src = collect()
    bad = 0
    for k, t in src.items():
        miss = sorted(c for c in cjk(t) if c not in have)
        if miss:
            bad += len(miss)
            print('✗ %s 缺 %d 字：%s' % (k, len(miss), ''.join(miss)))
        else:
            print('✓ %s（%d 字）都有' % (k, len(cjk(t))))
    print('結果：' + ('沒有缺字' if not bad else '共缺 %d 字（重跑 python tools/build_title_font.py 補字）' % bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
