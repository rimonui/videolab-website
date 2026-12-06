import json, sys, subprocess, bisect, os
from PIL import Image
from states import *

SRC = sys.argv[1]           # recorded frames dir
OUT = sys.argv[2]           # output mp4
times = json.load(open(f'{SRC}/times.json'))
LAST = len(times) - 1
SX, SY, SW = 100, 116, 1400  # screen rect in the mockup

base = Image.open('base.png').convert('RGB')
cur = Image.open('cursor.png').convert('RGBA')
cache = {}

def content(idx):
    if idx not in cache:
        if len(cache) > 8: cache.clear()
        im = Image.open(f'{SRC}/f{idx:05d}.jpg').convert('RGB')
        h = round(im.height * SW / im.width)
        cache[idx] = im.resize((SW, h), Image.LANCZOS)
    return cache[idx]

def rec_index(r):
    i = bisect.bisect_right(times, r) - 1
    return max(0, min(LAST, i))

white_idx = rec_index(REC_START + 0.001)

ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
    '-s', '1600x1200', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)

for n in range(N):
    v = n / FPS
    fr = base.copy()
    if v < CUT:
        scr = content(LAST)
    elif v < CUT + FADE:
        scr = Image.blend(content(LAST), content(white_idx), (v - CUT) / FADE)
    else:
        r = REC_START + (v - CUT - FADE)
        scr = content(LAST) if r >= times[LAST] else content(rec_index(r))
    fr.paste(scr, (SX, SY))
    if toolbar_active(v):
        fr.paste(Image.open(f'tb/{n:04d}.png').convert('RGB'), (100, 64))
    c = cursor(v)
    if c:
        x, y, op, s = c
        cw, ch = round(cur.width / 2 * s), round(cur.height / 2 * s)
        ci = cur.resize((cw, ch), Image.LANCZOS)
        if op < 1:
            a = ci.getchannel('A').point(lambda p: int(p * op)); ci.putalpha(a)
        # tip of arrow sits at (6,4) in the 40x48 svg
        fr.paste(ci, (round(x - 6 * s), round(y - 4 * s)), ci)
    ff.stdin.write(fr.tobytes())
    if n == 0: fr.save(OUT.replace('.mp4', '_frame0.png'))
ff.stdin.close(); ff.wait()
print('done', N, 'frames')
