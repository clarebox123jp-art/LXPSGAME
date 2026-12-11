# -*- coding: utf-8 -*-
"""網站瘦身：在「檔名不變」的前提下重新壓縮圖片／音樂／影片（2026-12-12 建立）。

為什麼檔名不變：程式裡很多檔名是拼字串來的，改名一定會漏；而且素材快取是 cache-first、
永不刪，已經下載過的裝置會繼續用舊的(較清楚)檔案，新裝置才拿到壓縮版，不會壞。

規則（只有「真的變小 ≥ MIN_GAIN」才換，不然保留原檔）：
  音樂 .m4a  → AAC-LC {abr}k 44.1kHz 立體聲（原本有些是 Opus，順便換成每台 iPad 都能播的 AAC）
  音樂 .mp3  → MP3 {abr}k 44.1kHz
  影片 .mp4  → H.264 high、CRF {crf}、preset slow、yuv420p、faststart；聲音 AAC 96k；解析度不變
  圖片 .jpg  → 有同名 .webp 而且程式從不直接寫「.jpg」的（只給看不懂 WebP 的舊 iPad 當備援）：品質 {jq_old}
               其餘（程式直接用的 jpg）：品質 {jq}
  圖片 .webp → 靜態圖品質 {wq}（透明度維持無損）；會動的 WebP 不動
  不動：.png（舊 iPad 去背備援，鐵則）、.gif、會動的 .webp、icon-*、尺寸一律不改

用法（在 repo 根目錄）：
  python tools/slim_media.py --out 暫存資料夾 [--abr 80] [--crf 28] [--jq 78] [--jq-old 60] [--wq 78] [--only audio,video,jpg,webp]
      → 只把壓好的檔寫到暫存資料夾（同樣的相對路徑）＋ report.json，不碰 repo
  python tools/slim_media.py --apply 暫存資料夾
      → 依 report.json 把壓好的檔蓋回 repo
"""
import os, sys, io, json, subprocess, argparse, urllib.parse, shutil
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN_GAIN = 0.05   # 至少小 5% 才換


def git_files():
    out = subprocess.run(['git', '-c', 'core.quotepath=off', 'ls-files', '-z'], cwd=ROOT, capture_output=True).stdout
    return [f for f in out.decode('utf8').split('\0') if f and os.path.isfile(os.path.join(ROOT, f))]


def code_corpus(fs):
    skip = {'asset_manifest.json', 'version.json', 'game_changelog.js'}
    parts = []
    for f in fs:
        if f.endswith(('.js', '.html', '.css', '.json')) and f not in skip and not f.startswith('tools/'):
            parts.append(open(os.path.join(ROOT, f), encoding='utf8', errors='ignore').read())
    return '\n'.join(parts)


def plan(fs, only):
    S = set(fs)
    C = code_corpus(fs) if 'jpg' in only else ''
    q = lambda x: urllib.parse.quote(x, safe="()!*'~-_.")
    jobs = []
    for f in fs:
        low = f.lower(); b = os.path.basename(f)
        if b.startswith('icon-'):
            continue
        if low.endswith(('.m4a', '.mp3')) and 'audio' in only:
            jobs.append((f, 'audio'))
        elif low.endswith('.mp4') and 'video' in only:
            jobs.append((f, 'video'))
        elif low.endswith('.jpg') and 'jpg' in only:
            old_only = (f[:-4] + '.webp') in S and b not in C and q(b) not in C
            jobs.append((f, 'jpg_old' if old_only else 'jpg'))
        elif low.endswith('.webp') and 'webp' in only:
            jobs.append((f, 'webp'))
    return jobs


def work(args):
    f, kind, out, o = args
    src = os.path.join(ROOT, f); dst = os.path.join(out, f)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    s0 = os.path.getsize(src)
    try:
        if kind == 'audio':
            if f.lower().endswith('.mp3'):
                cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:a:0', '-c:a', 'libmp3lame', '-b:a', '%dk' % o['abr'], '-ar', '44100', '-f', 'mp3', dst]
            else:
                cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:a:0', '-c:a', 'aac', '-b:a', '%dk' % o['abr'], '-ar', '44100', '-movflags', '+faststart', '-f', 'mp4', dst]
            subprocess.run(cmd, check=True, capture_output=True)
        elif kind == 'video':
            cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'libx264', '-preset', 'slow', '-crf', str(o['crf']),
                   '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-f', 'mp4', dst]
            subprocess.run(cmd, check=True, capture_output=True)
        else:
            from PIL import Image
            im = Image.open(src)
            if kind == 'webp':
                if getattr(im, 'n_frames', 1) > 1:
                    return (f, kind, s0, s0, 'anim')
                im.save(dst, 'WEBP', quality=o['wq'], method=6, alpha_quality=100, exact=False)
            else:
                qq = o['jq_old'] if kind == 'jpg_old' else o['jq']
                im.convert('RGB').save(dst, 'JPEG', quality=qq, optimize=True, progressive=True)
        s1 = os.path.getsize(dst)
        if s1 > s0 * (1 - MIN_GAIN):
            os.remove(dst)
            return (f, kind, s0, s0, 'keep')
        return (f, kind, s0, s1, 'ok')
    except Exception as e:
        if os.path.exists(dst):
            os.remove(dst)
        return (f, kind, s0, s0, 'err:' + str(e)[:200])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out'); ap.add_argument('--apply')
    ap.add_argument('--abr', type=int, default=80); ap.add_argument('--crf', type=int, default=28)
    ap.add_argument('--jq', type=int, default=78); ap.add_argument('--jq-old', type=int, default=60)
    ap.add_argument('--wq', type=int, default=78)
    ap.add_argument('--only', default='audio,video,jpg,webp'); ap.add_argument('--procs', type=int, default=10)
    a = ap.parse_args()
    if a.apply:
        rep = json.load(open(os.path.join(a.apply, 'report.json'), encoding='utf8'))
        n = 0
        for f, kind, s0, s1, st in rep['files']:
            if st == 'ok':
                shutil.copyfile(os.path.join(a.apply, f), os.path.join(ROOT, f)); n += 1
        print('applied', n); return
    o = {'abr': a.abr, 'crf': a.crf, 'jq': a.jq, 'jq_old': a.jq_old, 'wq': a.wq}
    jobs = plan(git_files(), set(a.only.split(',')))
    with ProcessPoolExecutor(a.procs) as ex:
        res = list(ex.map(work, [(f, k, a.out, o) for f, k in jobs], chunksize=4))
    tot = {}
    for f, k, s0, s1, st in res:
        t = tot.setdefault(k, [0, 0, 0]); t[0] += s0; t[1] += s1; t[2] += (st == 'ok')
    json.dump({'opts': o, 'files': res, 'totals': tot}, open(os.path.join(a.out, 'report.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    for k, (x, y, n) in tot.items():
        print('%-8s %4d 個換掉  %7.1f MB -> %7.1f MB  省 %.1f MB' % (k, n, x / 1e6, y / 1e6, (x - y) / 1e6))
    errs = [r for r in res if r[4].startswith('err')]
    print('errors', len(errs)); [print(' ', e) for e in errs[:20]]


if __name__ == '__main__':
    main()
