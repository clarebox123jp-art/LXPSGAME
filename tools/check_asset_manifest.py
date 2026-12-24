# -*- coding: utf-8 -*-
"""asset_manifest.json 檢查／重生工具：主遊戲素材總表（files 欄）＋小遊戲清單（minigame 欄）。

★ 主遊戲素材總表 files（v5.758.0 起由本工具產生；之前是手動補，漏了很多）
  用途：首頁「完整下載故事冒險主程式」照這張表抓檔；首頁「還缺 N 個圖片音樂」也照這張表算；
        「邊玩邊下載」用它判斷 repo 有沒有這個檔。表不準 ⇒ 玩家每次開機都看到「缺 N 個」又補不回來。
  規則：
    - 範圍：git 追蹤的檔案裡，repo 根目錄＋ MAIN_DIRS 這些資料夾（含子資料夾）的圖片／音樂／影片／字型。
      不含 minigame/（另有小遊戲清單）、walk/、muzha/（網址帶自己的版本參數，進迷宮/走路時才載）、tools/、exam/。
    - 資料夾或檔名以底線或點開頭的不列（GitHub Pages 不發布，列了必定 404）。
    - 同一張圖（同資料夾、主檔名相同、不分大小寫）有 webp/jpg/png 多種格式時只列一種：webp > jpg/jpeg > png。
      （舊 iPad 用的同名 .png/.jpg 由 sw.js 自動換格式，不必列。）gif、音樂、影片、字型各自照列。
    - totalBytes = 列出的檔案大小總和；count = 個數；依字串排序。
  ★ 新增或刪除素材後一定要重跑 --fix（推送前的交付步驟），並把 --ver 設成這次的主遊戲版號。

★ 小遊戲清單 minigame

用途：「完整下載小遊戲」要靠 asset_manifest.json 的 minigame 清單補齊圖檔與音檔。
新增小遊戲圖後如果忘了更新清單，完整下載就會缺圖（12-10 曾漏掉約 575 張 island_bt_* / island_zic_* / know_* 等）。

規則（與既有清單一致，跟主清單 files 相同）：
  - 範圍：minigame/img 與 minigame/audio 下的所有檔案（相對 minigame/，例如 img/xxx.webp）
  - 同一張圖（主檔名相同、不分大小寫）有多種格式時只列一種：webp > jpg/jpeg > png > gif
  - 音檔全部列出
  - 依字串排序

用法（在 repo 根目錄）：
  python tools/check_asset_manifest.py                      # 只檢查兩張清單；不一致時列出差異並以代碼 1 結束（推送前跑）
  python tools/check_asset_manifest.py --fix --ver v5.758.0 # 依實際檔案重寫 files/count/totalBytes 與 minigame/minigameCount
                                                            # （--ver 省略時 generatedFor 不變；generatedAt 寫今天）
"""
import os
import re
import sys
import json
import datetime
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAN = os.path.join(ROOT, 'asset_manifest.json')
PRI = {'webp': 0, 'jpg': 1, 'jpeg': 1, 'png': 2, 'gif': 3}
AUDIO_EXT = {'mp3', 'm4a', 'wav', 'ogg'}


# ── 主遊戲素材總表 ──
MAIN_DIRS = ['avatar_parts', 'cast', 'cast_expr', 'chibi', 'chibiw', 'fest', 'fx', 'items', 'sfx2', 'ui', 'voice']
MAIN_EXT = re.compile(r'\.(png|jpe?g|gif|webp|svg|mp3|m4a|wav|ogg|mp4|webm|woff2?|ttf|otf)$', re.I)
IMG_PRI = {'webp': 0, 'jpg': 1, 'jpeg': 1, 'png': 2}
MAIN_COMMENT = ('LXPSGAME 完整下載素材總表。由 tools/check_asset_manifest.py --fix 從 repo 自動產生,不可手寫。'
                'files = repo 根目錄＋' + '/、'.join(MAIN_DIRS) + '/(含子資料夾;不含 minigame/、walk/、muzha/;'
                '底線或點開頭的不列),同一張圖有 webp/jpg/png 多種格式時只列一種(webp > jpg > png),totalBytes 為其總大小;'
                'minigame = minigame/img 與 minigame/audio 全部檔名(相對 minigame/),供「完整下載小遊戲」補齊題圖'
                '(網址由小遊戲 mgPicUrl 組)。新增或刪除素材後請重跑 python tools/check_asset_manifest.py --fix --ver 版號,'
                '與程式同一批上傳。')


def _tracked_files():
    """git 追蹤的檔案（＝會發布到網站的檔）；不是 git 環境就退回掃磁碟。"""
    try:
        out = subprocess.run(['git', '-c', 'core.quotepath=false', 'ls-files', '-z'], cwd=ROOT,
                             capture_output=True, check=True).stdout.decode('utf-8')
        lst = [x for x in out.split('\0') if x]
        if lst:
            return [x for x in lst if os.path.isfile(os.path.join(ROOT, x))]
    except Exception:
        pass
    lst = []
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if not x.startswith(('.', '_'))]
        for f in files:
            lst.append(os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/'))
    return lst


def expected_main():
    best = {}
    for t in _tracked_files():
        if not MAIN_EXT.search(t):
            continue
        top = t.split('/')[0] if '/' in t else ''
        if top and top not in MAIN_DIRS:
            continue
        if re.search(r'(^|/)[_.]', t):
            continue
        stem, ext = t.rsplit('.', 1)
        e = ext.lower()
        key = (stem.lower() + '.@img') if e in IMG_PRI else t.lower()
        if key not in best or (IMG_PRI.get(e, 0), t) < (IMG_PRI.get(best[key].rsplit('.', 1)[1].lower(), 0), best[key]):
            best[key] = t
    files = sorted(best.values())
    total = sum(os.path.getsize(os.path.join(ROOT, f)) for f in files)
    return files, total


def write_all(man, files, total, mg, ver):
    """整份重寫（格式與原檔一致：一個檔名一行、結尾不換行）。"""
    def arr(lst):
        return ',\n'.join(json.dumps(x, ensure_ascii=False) for x in lst)
    out = '{\n'
    out += '"_comment": %s,\n' % json.dumps(MAIN_COMMENT, ensure_ascii=False)
    out += '"generatedFor": %s,\n' % json.dumps(ver or man.get('generatedFor') or '', ensure_ascii=False)
    out += '"generatedAt": "%s",\n' % datetime.date.today().isoformat()
    out += '"count": %d,\n"totalBytes": %d,\n"files": [\n%s\n],\n' % (len(files), total, arr(files))
    out += '"minigameCount": %d,\n"minigame": [\n%s\n]\n}' % (len(mg), arr(mg))
    with open(MAN, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write(out)
    json.load(open(MAN, encoding='utf-8'))  # 確認仍是合法 JSON


def expected_minigame():
    out = []
    img_dir = os.path.join(ROOT, 'minigame', 'img')
    best = {}
    for f in os.listdir(img_dir):
        if not os.path.isfile(os.path.join(img_dir, f)) or '.' not in f:
            continue
        stem, ext = f.rsplit('.', 1)
        ext = ext.lower()
        if ext not in PRI:
            continue
        key = stem.lower()
        if key not in best or (PRI[ext], f) < (PRI[best[key].rsplit('.', 1)[1].lower()], best[key]):
            best[key] = f
    out += ['img/' + f for f in best.values()]
    au_dir = os.path.join(ROOT, 'minigame', 'audio')
    for f in os.listdir(au_dir):
        if os.path.isfile(os.path.join(au_dir, f)) and f.rsplit('.', 1)[-1].lower() in AUDIO_EXT:
            out.append('audio/' + f)
    return sorted(out)


def write_minigame(lst):
    raw = open(MAN, encoding='utf-8').read()
    a = raw.index('\n"minigameCount":')
    head = raw[:a + 1]
    body = '"minigameCount": %d,\n"minigame": [\n' % len(lst)
    body += ',\n'.join(json.dumps(x, ensure_ascii=False) for x in lst)
    body += '\n]\n}'  # 與交付腳本產生的格式一致：結尾不換行
    with open(MAN, 'w', encoding='utf-8', newline='\n') as fo:
        fo.write(head + body)
    json.load(open(MAN, encoding='utf-8'))  # 確認仍是合法 JSON


def _arg(name):
    if name in sys.argv:
        i = sys.argv.index(name)
        if i + 1 < len(sys.argv):
            return sys.argv[i + 1]
    return None


def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    man = json.load(open(MAN, encoding='utf-8'))
    # 小遊戲清單
    cur = man.get('minigame') or []
    exp = expected_minigame()
    miss = sorted(set(exp) - set(cur))
    extra = sorted(set(cur) - set(exp))
    cnt_ok = man.get('minigameCount') == len(cur)
    mg_ok = not miss and not extra and cnt_ok and cur == exp
    # 主遊戲素材總表
    fcur = man.get('files') or []
    fexp, total = expected_main()
    fmiss = sorted(set(fexp) - set(fcur))
    fextra = sorted(set(fcur) - set(fexp))
    meta_ok = man.get('count') == len(fcur) and man.get('totalBytes') == total
    main_ok = not fmiss and not fextra and meta_ok and fcur == fexp
    ver = _arg('--ver')
    stamp_ok = not ('--fix' in sys.argv and ver and ver != man.get('generatedFor'))  # 清單沒變但版號要更新 ⇒ 也重寫
    if mg_ok and main_ok and stamp_ok:
        print('asset_manifest.json OK（主遊戲素材 %d 個、%.0f MB；小遊戲 %d 個；generatedFor %s）'
              % (len(fcur), total / 1048576.0, len(cur), man.get('generatedFor')))
        return 0
    if '--fix' in sys.argv:
        write_all(man, fexp, total, exp, ver)
        print('已更新 asset_manifest.json：主遊戲素材 %d → %d 個（補 %d、移除 %d，共 %.0f MB）；小遊戲 %d → %d 個（補 %d、移除 %d）'
              % (len(fcur), len(fexp), len(fmiss), len(fextra), total / 1048576.0, len(cur), len(exp), len(miss), len(extra)))
        return 0
    if not main_ok:
        print('✗ asset_manifest.json 主遊戲素材總表和實際檔案不一致：清單少 %d 個、多 %d 個%s'
              % (len(fmiss), len(fextra), '' if meta_ok else '、count/totalBytes 不符'))
        for x in fmiss[:30]:
            print('  少列：' + x)
        if len(fmiss) > 30:
            print('  …（另 %d 個）' % (len(fmiss) - 30))
        for x in fextra[:30]:
            print('  多列（檔案不存在、已改用其他格式或不在範圍內）：' + x)
    if not mg_ok:
        print('✗ asset_manifest.json 小遊戲清單和實際檔案不一致：清單少 %d 個、多 %d 個%s'
              % (len(miss), len(extra), '' if cnt_ok else '、minigameCount 不符'))
        for x in miss[:30]:
            print('  少列：' + x)
        if len(miss) > 30:
            print('  …（另 %d 個）' % (len(miss) - 30))
        for x in extra[:30]:
            print('  多列（檔案不存在或已改用其他格式）：' + x)
    print('→ 執行 python tools/check_asset_manifest.py --fix --ver 版號 修正')
    return 1


if __name__ == '__main__':
    sys.exit(main())
