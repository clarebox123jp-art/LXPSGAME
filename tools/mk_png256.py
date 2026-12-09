# -*- coding: utf-8 -*-
"""
mk_png256.py — 舊 iPad(iOS 13 以下,看不懂 WebP)備用圖產生器(v5.653.0・老師 2026-12-09 裁定)

規則:
  * 有透明的 .webp ⇒ 旁邊放同名 256 色 .png
      PIL quantize(256, FASTOCTREE, Floyd-Steinberg) + optimize(與 E:\\小英雄大對抗\\_預覽256色 同做法)
  * 不透明的 .webp ⇒ 舊機走同名 .jpg;沒有 .jpg 時(加 --jpg)補一張 q85 .jpg
  * icon-*.png、遊戲封面.png 不動;exam/、.git/、.claude/、node_modules/ 不掃;動畫 WebP 略過

用法(在 repo 根目錄):
  python tools/mk_png256.py                 只補缺的 256 色 .png
  python tools/mk_png256.py --jpg           另外補不透明圖缺的 .jpg
  python tools/mk_png256.py --force         已有 .png 也重做(換過 WebP 圖之後用)
  python tools/mk_png256.py path/a.webp ... 只處理指定檔案
  python tools/mk_png256.py --dry           只列出會做什麼

⚠ 以後新增去背 WebP:上傳前跑一次這支,把產生的 .png 一起提交。新圖本身只上傳 WebP,不要上傳原始全彩 PNG。
"""
import io, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

SKIP_DIRS = {'.git', '.claude', 'node_modules', 'exam'}


def has_alpha(im):
    if im.mode in ('RGBA', 'LA', 'PA'):
        return im.getchannel('A').getextrema()[0] < 255
    if im.mode == 'P' and 'transparency' in im.info:
        return im.convert('RGBA').getchannel('A').getextrema()[0] < 255
    return False


def png256_bytes(im):
    q = im.convert('RGBA').quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    b = io.BytesIO()
    q.save(b, 'PNG', optimize=True)
    return b.getvalue()


def work(args):
    path, force, mkjpg, dry = args
    stem = os.path.splitext(path)[0]
    png, jpg = stem + '.png', stem + '.jpg'
    base = os.path.basename(png)
    if base.startswith('icon-') or base == '遊戲封面.png':
        return (path, 'skip', 0)
    try:
        im = Image.open(path)
        if getattr(im, 'n_frames', 1) > 1:
            return (path, 'anim', 0)
        im.load()
    except Exception as e:
        return (path, 'err:' + str(e), 0)
    if has_alpha(im):
        if os.path.exists(png) and not force:
            return (path, 'png-exists', 0)
        if dry:
            return (path, 'would-png', 0)
        data = png256_bytes(im)
        open(png, 'wb').write(data)
        return (path, 'png', len(data))
    if mkjpg and not os.path.exists(jpg):
        if dry:
            return (path, 'would-jpg', 0)
        b = io.BytesIO()
        im.convert('RGB').save(b, 'JPEG', quality=85, optimize=True, progressive=True)
        open(jpg, 'wb').write(b.getvalue())
        return (path, 'jpg', len(b.getvalue()))
    return (path, 'opaque', 0)


def scan(root):
    for dp, dns, fns in os.walk(root):
        rel = os.path.relpath(dp, root).replace('\\', '/')
        dns[:] = [d for d in dns if d not in SKIP_DIRS and not (rel == '.' and d.startswith('.'))]
        for f in fns:
            if f.lower().endswith('.webp'):
                yield os.path.join(dp, f)


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    force, mkjpg, dry = '--force' in sys.argv, '--jpg' in sys.argv, '--dry' in sys.argv
    files = a if a else list(scan('.'))
    stats = {}
    with ProcessPoolExecutor() as ex:
        for p, st, n in ex.map(work, [(f, force, mkjpg, dry) for f in files], chunksize=16):
            k = st.split(':')[0]
            s = stats.setdefault(k, [0, 0]); s[0] += 1; s[1] += n
            if st.startswith('err'):
                print('錯誤', p, st)
    for k, (c, n) in sorted(stats.items()):
        print('%-12s %5d 張  %7.1f MB' % (k, c, n / 1048576))


if __name__ == '__main__':
    main()
