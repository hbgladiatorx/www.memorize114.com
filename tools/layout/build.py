"""Give every word of the Qurʾān its line on the Madīnah muṣḥaf page (KFGQPC 1441 AH print, 604 pages × 15 lines).

Source: the page files of the `quran-qcf4` package (Mohamad Hajj Rabee, MIT licence for the
JSON data; https://github.com/MohamadHajjRabee/quran-qcf4), which follow the King Fahd
Complex 1441 AH print — the same layout as QUL "KFGQPC V4 layout" (resource 19). Only the
page/line positions are used; the QCF4 glyph fonts are not.

Run:  python3 tools/layout/build.py path/to/quran-qcf4/package/pages
Adds to each verse in web/public/data/s###.json:  wl = [line of each word]
and checks it against the verse's existing page (p) and first/last lines (ls, le).

The layout file counts a few things differently from the app's words:
  * the sajdah sign ۩ is its own entry (text "#…"): skipped;
  * a few words are split in two (e.g. لَّوْ مَا 15:7): matched by their letters.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, 'web', 'public', 'data')
PAGES = sys.argv[1]

LET = re.compile(r'[ء-غف-يٱ]')
NORM = str.maketrans({'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي'})
def skel(w): return ''.join(LET.findall(w)).translate(NORM).replace('ا', '').replace('ء', '').replace('و', '').replace('ي', '')

lay = {}          # (s, a) -> [(line, text)]
for p in range(1, 605):
    for ln in json.load(open(os.path.join(PAGES, f'{p:03d}.json')))['lines']:
        for w in ln['words']:
            if w['type'] != 'word' or w['text'].startswith('#'): continue
            s, a = map(int, w['verse_key'].split(':'))
            lay.setdefault((s, a), []).append((p, ln['line'], w['text']))

fixed = 0
for n in range(1, 115):
    path = os.path.join(DATA, f's{n:03d}.json')
    d = json.load(open(path))
    for v in d['v']:
        L = lay[(n, v['a'])]
        assert all(x[0] == v['p'] for x in L) or L[0][0] == v['p'], (n, v['a'])
        if len(L) == len(v['w']):
            wl = [x[1] for x in L]
        else:      # merge split layout words back onto the app's words by their letters
            wl, j = [], 0
            for w in v['w']:
                target, got, line = skel(w), '', L[j][1]
                while len(got) < len(target) and j < len(L):
                    got += skel(L[j][2]); j += 1
                if not target: j += 1
                wl.append(line)
            assert j == len(L), (n, v['a'], j, len(L))
            fixed += 1
        assert wl[0] == v['ls'] and wl[-1] == v['le'] and wl == sorted(wl), (n, v['a'], wl, v['ls'], v['le'])
        v['wl'] = wl
    json.dump(d, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'line for every word written; {fixed} verses with split words merged')
