#!/usr/bin/env python3
"""Convert final source images into web assets per docs/ASSETS.md.

Usage:  python3 -I scripts/optimize-assets.py <src_dir> <out_dir>
For each entry below it writes <out>/<path>-<w>.webp and .avif for every width,
plus <path>.webp (largest width) as the default src. Transparent sources are
trimmed to their content with a small padding before resizing.
"""
import sys, os
from PIL import Image

SPEC = {
    # name in src_dir      : (public path,               widths,           trim)
    'son-hero':            ('mascot/son-hero',           [480, 800, 1200], True),
    'son-wave':            ('mascot/son-wave',           [400, 800],       True),
    'son-celebrate':       ('mascot/son-celebrate',      [400, 800],       True),
    'son-rush':            ('mascot/son-rush',           [480, 800, 1200], True),
    'bot-idle':            ('mascot/bot-idle',           [256, 512],       True),
    'bot-working':         ('mascot/bot-working',        [256, 512],       True),
    'sheet-turnaround':    ('mascot/sheet-turnaround',   [800, 1200],      False),
    'sheet-expressions':   ('mascot/sheet-expressions',  [800, 1200],      False),
    'svc-mascot':          ('services/mascot',           [640, 1000],      False),
    'svc-room':            ('services/room',             [640, 1000],      False),
    'svc-upscale':         ('services/upscale',          [640, 1000],      False),
    'svc-character':       ('services/character',        [640, 1000],      False),
    'svc-web':             ('services/web',              [640, 1000],      False),
    'room-before':         ('demos/room-before',         [640, 1000],      False),
    'room-after-1':        ('demos/room-after-1',        [640, 1000],      False),
    'room-after-2':        ('demos/room-after-2',        [640, 1000],      False),
    'room-after-3':        ('demos/room-after-3',        [640, 1000],      False),
    'upscale-lo':          ('demos/upscale-lo',          [640, 1000],      False),
    'upscale-hi':          ('demos/upscale-hi',          [640, 1000],      False),
    'mascot-evo-1':        ('demos/mascot-evo-1',        [400, 800],       False),
    'mascot-evo-2':        ('demos/mascot-evo-2',        [400, 800],       False),
    'mascot-evo-3':        ('demos/mascot-evo-3',        [400, 800],       False),
    'oc-1':                ('demos/oc-1',                [640, 1000],      False),
    'oc-2':                ('demos/oc-2',                [640, 1000],      False),
}

def trim(im, pad=0.03):
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if not bb:
        return im
    p = int(max(im.size) * pad)
    return im.crop((max(0, bb[0]-p), max(0, bb[1]-p), min(im.width, bb[2]+p), min(im.height, bb[3]+p)))

def main(src, out):
    done = 0
    for name, (path, widths, do_trim) in SPEC.items():
        f = os.path.join(src, name + '.png')
        if not os.path.exists(f):
            continue
        im = Image.open(f)
        im = im.convert('RGBA') if (im.mode in ('RGBA', 'LA', 'P') and do_trim) else im.convert('RGB')
        if do_trim:
            im = trim(im)
        os.makedirs(os.path.dirname(os.path.join(out, path)), exist_ok=True)
        for w in widths:
            w2 = min(w, im.width)
            r = im.resize((w2, round(im.height * w2 / im.width)), Image.LANCZOS)
            r.save(os.path.join(out, f'{path}-{w}.webp'), 'WEBP', quality=80, method=6)
            r.save(os.path.join(out, f'{path}-{w}.avif'), 'AVIF', quality=55, speed=6)
        r.save(os.path.join(out, f'{path}.webp'), 'WEBP', quality=80, method=6)
        done += 1
        print(f'{name:20s} -> {path}  {im.size}')
    print(done, 'assets written')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
