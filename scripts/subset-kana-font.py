"""Download a Dela Gothic One subset with only the CJK characters the site uses.

Run from the repo root after changing any katakana in components/ or content/:
    python3 scripts/subset-kana-font.py
Writes app/fonts/dela-gothic-kana.woff2 (loaded via next/font/local in app/fonts.ts).
The full Google CSS for this font is ~95 KB of @font-face rules (123 unicode-range slices),
render-blocking on every page; this subset is one small file for a few decorative words.
"""
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CJK = re.compile(r'[　-ヿ一-鿿＀-￯]')
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'

chars = set()
for pattern in ('components/**/*.tsx', 'app/**/*.tsx', 'content/*.json'):
    for f in ROOT.glob(pattern):
        chars.update(CJK.findall(f.read_text(encoding='utf-8')))
text = ''.join(sorted(chars))
print('characters:', text)

url = 'https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=swap&text=' + urllib.parse.quote(text)
css = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA})).read().decode()
src = re.search(r'url\((https://[^)]+)\)', css).group(1)
data = urllib.request.urlopen(urllib.request.Request(src, headers={'User-Agent': UA})).read()
out = ROOT / 'app/fonts/dela-gothic-kana.woff2'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(data)
print(f'wrote {out.relative_to(ROOT)} ({len(data)} bytes)')
