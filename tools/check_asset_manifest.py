# -*- coding: utf-8 -*-
"""asset_manifest.json 小遊戲清單（minigame 欄）檢查／重生工具。

用途：「完整下載小遊戲」要靠 asset_manifest.json 的 minigame 清單補齊圖檔與音檔。
新增小遊戲圖後如果忘了更新清單，完整下載就會缺圖（12-10 曾漏掉約 575 張 island_bt_* / island_zic_* / know_* 等）。

規則（與既有清單一致，跟主清單 files 相同）：
  - 範圍：minigame/img 與 minigame/audio 下的所有檔案（相對 minigame/，例如 img/xxx.webp）
  - 同一張圖（主檔名相同、不分大小寫）有多種格式時只列一種：webp > jpg/jpeg > png > gif
  - 音檔全部列出
  - 依字串排序

用法（在 repo 根目錄）：
  python tools/check_asset_manifest.py          # 只檢查；不一致時列出差異並以代碼 1 結束（推送前跑）
  python tools/check_asset_manifest.py --fix    # 依實際檔案重寫 minigame 與 minigameCount（其他欄位原封不動）
"""
import os
import sys
import json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAN = os.path.join(ROOT, 'asset_manifest.json')
PRI = {'webp': 0, 'jpg': 1, 'jpeg': 1, 'png': 2, 'gif': 3}
AUDIO_EXT = {'mp3', 'm4a', 'wav', 'ogg'}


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


def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    man = json.load(open(MAN, encoding='utf-8'))
    cur = man.get('minigame') or []
    exp = expected_minigame()
    miss = sorted(set(exp) - set(cur))
    extra = sorted(set(cur) - set(exp))
    cnt_ok = man.get('minigameCount') == len(cur)
    if not miss and not extra and cnt_ok and cur == exp:
        print('asset_manifest.json 小遊戲清單 OK（%d 個）' % len(cur))
        return 0
    if '--fix' in sys.argv:
        write_minigame(exp)
        print('已更新 asset_manifest.json 小遊戲清單：%d → %d 個（補 %d、移除 %d）'
              % (len(cur), len(exp), len(miss), len(extra)))
        return 0
    print('✗ asset_manifest.json 小遊戲清單和實際檔案不一致：清單少 %d 個、多 %d 個%s'
          % (len(miss), len(extra), '' if cnt_ok else '、minigameCount 不符'))
    for x in miss[:30]:
        print('  少列：' + x)
    if len(miss) > 30:
        print('  …（另 %d 個）' % (len(miss) - 30))
    for x in extra[:30]:
        print('  多列（檔案不存在或已改用其他格式）：' + x)
    print('→ 執行 python tools/check_asset_manifest.py --fix 修正')
    return 1


if __name__ == '__main__':
    sys.exit(main())
