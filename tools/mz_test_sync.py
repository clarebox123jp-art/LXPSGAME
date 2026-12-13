# -*- coding: utf-8 -*-
"""木柵秘林迷宮：試玩版 ↔ 正式版 同步小工具（2026-12-13 老師裁定「迷宮新東西都先做在試玩版，最後才套用到正式版」）

兩份遊戲檔：
  正式版  muzha/index.html        （學生登入後玩的；平常不要直接改）
  試玩版  muzha-test/game.html    （新功能先改這一份；圖片、音效、題庫等素材仍讀共用的 muzha/，沒有複製）

試玩版那一份 ＝ 正式版的程式 ＋ 檔頭一小段「試玩版專用區塊」（<!--MZTEST-BEGIN--> 到 <!--MZTEST-END-->）。
專用區塊只做三件事：① <base href="../muzha/"> 讓素材路徑照舊 ② 設 window.MZ_TEST_VER（試玩版版本）
③ 把這一頁的 localStorage 鍵全部加上 mzT_ 前綴（試玩版存檔跟正式版分開）。
其餘程式兩邊「寫法相同」：試玩版限定的行為一律用 MZTEST 這個旗標判斷，所以整檔搬回正式版也不會影響正式玩家。

用法（在 repo 最上層執行）：
  python tools/mz_test_sync.py status            看試玩版比正式版多改了什麼（行數；加 -v 印出差異）
  python tools/mz_test_sync.py check             檢查兩份檔：單獨 LF 個數、最大內嵌 script 語法（node --check）
  python tools/mz_test_sync.py merge <commit> [上次併過的提交]   把某個分支的 muzha/index.html 改動併進試玩版（例：迷宮主管的 sup/maze-fix4b）；
                                                 同一個分支第二次以後請附上「上次併過的提交」當底稿，才不會重複衝突
  python tools/mz_test_sync.py pull              正式版 muzha/index.html 被別人改了 → 把那些改動併進試玩版
  python tools/mz_test_sync.py promote           老師說可以上正式版時：把試玩版程式（去掉專用區塊）寫回 muzha/index.html
promote 之後還要人工做：muzha/mz_ready_test.js 的試玩限定英雄搬進 mz_ready.js、版號由總部配（MZ_PAGE_VER、version.json 等不在這裡改）。

兩份檔都是 CRLF 夾少數單獨 LF，一律用二進位讀寫；合併用 git merge-file（三方合併，衝突會留 <<<<<<< 記號並回報）。
"""
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FORMAL = os.path.join(ROOT, 'muzha', 'index.html')
TEST = os.path.join(ROOT, 'muzha-test', 'game.html')
BLOCK_RE = re.compile(rb'<!--MZTEST-BEGIN.*?<!--MZTEST-END-->\r?\n', re.S)
BASE_RE = re.compile(rb'base-blob:([0-9a-f]{40})')
ANCHOR = b'<meta charset="utf-8">\r\n'


def rd(p):
    with open(p, 'rb') as f:
        return f.read()


def wr(p, d):
    with open(p, 'wb') as f:
        f.write(d)


def git(*a, **k):
    return subprocess.run(['git', '-C', ROOT] + list(a), capture_output=True, **k)


def blob_of(data):
    r = subprocess.run(['git', '-C', ROOT, 'hash-object', '-w', '--stdin'], input=data, capture_output=True)
    return r.stdout.strip()


def split(test):
    """回傳 (專用區塊 bytes, 去掉專用區塊後的程式 bytes)"""
    m = BLOCK_RE.search(test)
    if not m:
        sys.exit('試玩版檔裡找不到 MZTEST 專用區塊')
    return m.group(0), test[:m.start()] + test[m.end():]


def join(block, core, base_blob=None):
    if base_blob:
        block = BASE_RE.sub(b'base-blob:' + base_blob, block)
    i = core.find(ANCHOR)
    if i < 0:
        sys.exit('找不到 <meta charset> 這一行，無法放回專用區塊')
    i += len(ANCHOR)
    return core[:i] + block + core[i:]


def lone_lf(d):
    return d.count(b'\n') - d.count(b'\r\n')


def check_one(name, d):
    ok = True
    scripts = re.findall(rb'<script>(.*?)</script>', d, re.S)
    big = max(scripts, key=len) if scripts else b''
    fd, tmp = tempfile.mkstemp(suffix='.js')
    os.write(fd, big)
    os.close(fd)
    r = subprocess.run(['node', '--check', tmp], capture_output=True)
    os.unlink(tmp)
    if r.returncode != 0:
        ok = False
    conflict = len(re.findall(rb'^(<<<<<<<|>>>>>>>) ', d, re.M))
    print('%s：%d bytes，單獨 LF %d 個，最大內嵌 script %d bytes 語法%s%s' % (
        name, len(d), lone_lf(d), len(big), '正常' if r.returncode == 0 else '有錯：' + r.stderr.decode('utf-8', 'replace')[:300],
        ('，★ 還有 %d 個合併衝突記號' % conflict) if conflict else ''))
    return ok and not conflict


def merge3(ours, base, theirs):
    d = tempfile.mkdtemp()
    po, pb, pt = (os.path.join(d, n) for n in ('test.html', 'base.html', 'other.html'))
    wr(po, ours); wr(pb, base); wr(pt, theirs)
    r = subprocess.run(['git', 'merge-file', '-L', 'test', '-L', 'base', '-L', 'other', po, pb, pt], capture_output=True)
    out = rd(po)
    for p in (po, pb, pt):
        os.unlink(p)
    os.rmdir(d)
    return out, r.returncode


def cmd_status(verbose):
    block, core = split(rd(TEST))
    formal = rd(FORMAL)
    m = BASE_RE.search(block)
    print('試玩版專用區塊 %d bytes；記錄的正式版底稿 blob：%s' % (len(block), m.group(1).decode() if m else '(沒有)'))
    if m and blob_of(formal) != m.group(1):
        print('★ 正式版 muzha/index.html 在上次同步後被改過 → 請先跑 pull 把改動併進試玩版')
    if core == formal:
        print('試玩版程式和正式版完全相同（只差專用區塊）。')
        return
    d = tempfile.mkdtemp()
    pa, pb = os.path.join(d, 'formal.html'), os.path.join(d, 'test.html')
    wr(pa, formal); wr(pb, core)
    r = subprocess.run(['git', 'diff', '--no-index', '--stat' if not verbose else '--unified=0', pa, pb], capture_output=True)
    txt = r.stdout.decode('utf-8', 'replace')
    if verbose:
        txt = '\n'.join(l[:300] for l in txt.split('\n'))
    print('試玩版比正式版多出的改動：')
    print(txt)
    os.unlink(pa); os.unlink(pb); os.rmdir(d)


def cmd_check():
    a = check_one('正式版 muzha/index.html', rd(FORMAL))
    b = check_one('試玩版 muzha-test/game.html', rd(TEST))
    sys.exit(0 if a and b else 1)


def cmd_merge(commit, base_commit=None):
    block, core = split(rd(TEST))
    theirs = git('show', commit + ':muzha/index.html').stdout
    if not theirs:
        sys.exit('讀不到 %s:muzha/index.html' % commit)
    mb = base_commit or git('merge-base', 'HEAD', commit).stdout.strip().decode()
    base = git('show', mb + ':muzha/index.html').stdout
    out, rc = merge3(core, base, theirs)
    wr(TEST, join(block, out))
    print('已把 %s 的 muzha/index.html 改動併進試玩版（共同底稿 %s）；衝突 %d 處' % (commit, mb[:8], max(rc, 0)))
    check_one('試玩版 muzha-test/game.html', rd(TEST))


def cmd_pull():
    block, core = split(rd(TEST))
    m = BASE_RE.search(block)
    if not m:
        sys.exit('專用區塊裡沒有 base-blob 記錄')
    base = git('cat-file', '-p', m.group(1).decode()).stdout
    formal = rd(FORMAL)
    if not base:
        sys.exit('找不到記錄的底稿 blob（%s）' % m.group(1).decode())
    if base == formal:
        print('正式版沒有新的改動，不用併。')
        return
    out, rc = merge3(core, base, formal)
    wr(TEST, join(block, out, blob_of(formal)))
    print('已把正式版的新改動併進試玩版；衝突 %d 處' % max(rc, 0))
    check_one('試玩版 muzha-test/game.html', rd(TEST))


def cmd_promote():
    block, core = split(rd(TEST))
    if re.search(rb'^(<<<<<<<|>>>>>>>) ', core, re.M):
        sys.exit('試玩版還有合併衝突記號，先處理完再套回正式版')
    m = BASE_RE.search(block)
    formal = rd(FORMAL)
    if m and blob_of(formal) != m.group(1):
        sys.exit('正式版在上次同步後被改過，請先跑 pull，確認沒問題再 promote')
    wr(FORMAL, core)
    wr(TEST, join(block, core, blob_of(core)))
    print('已把試玩版程式寫回 muzha/index.html（專用區塊沒有帶過去）。')
    print('還要人工做：① mz_ready_test.js 的試玩限定英雄搬進 mz_ready.js ② 版號請總部配 ③ 推送前跑 tools/check_asset_manifest.py')
    check_one('正式版 muzha/index.html', rd(FORMAL))


if __name__ == '__main__':
    a = sys.argv[1:]
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    if not a or a[0] not in ('status', 'check', 'merge', 'pull', 'promote'):
        print(__doc__)
        sys.exit(0)
    if a[0] == 'status':
        cmd_status('-v' in a)
    elif a[0] == 'check':
        cmd_check()
    elif a[0] == 'merge':
        if len(a) < 2:
            sys.exit('用法：merge <commit>')
        cmd_merge(a[1], a[2] if len(a) > 2 else None)
    elif a[0] == 'pull':
        cmd_pull()
    elif a[0] == 'promote':
        cmd_promote()
