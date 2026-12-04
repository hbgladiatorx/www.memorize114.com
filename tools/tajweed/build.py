"""Tajwīd colours: carry character-level tajwīd annotations onto the app's KFGQPC Hafs v18 words.

Source annotations: cpfair/quran-tajweed, output/tajweed.hafs.uthmani-pause-sajdah.json
(Ḥafṣ ʿan ʿĀṣim; licensed CC BY 4.0, https://github.com/cpfair/quran-tajweed). Their start/end
offsets index the Tanzil Uthmani text; here that text is read from the `quran` npm package's
qurandb (table `ar`), which matches every offset (checked: hamzat al-waṣl always lands on ٱ,
lām shamsiyyah on ل, qalqalah on a qalqalah letter, ghunnah on ن/م).

Each word is cut into letter units — a base character plus the marks that follow it — in the
Tanzil text and in the v18 text; the two verses' units are aligned by their letters, and each
v18 unit takes the rule of the Tanzil unit(s) it matches. Tanzil's tatweel carrier (ـٰ) has no
v18 counterpart, so its rule goes to the letter before it, which carries the dagger alif in v18.

Run:  python3 tools/tajweed/build.py tajweed.hafs.uthmani-pause-sajdah.json path/to/qurandb
Writes web/public/data/tj/s###.json: for each verse, one code string per word, one character
per letter unit ('.' = no rule). The unit split must match splitUnits() in web/src/lib/tajweed.js.
"""
import json, os, re, sqlite3, sys
from difflib import SequenceMatcher

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, 'web', 'public', 'data')

CODE = {'hamzat_wasl': 'h', 'lam_shamsiyyah': 'l', 'silent': 's', 'madd_2': 'n', 'madd_246': 'p',
        'madd_munfasil': 'f', 'madd_muttasil': 'm', 'madd_6': 'x', 'qalqalah': 'q', 'ghunnah': 'g',
        'ikhfa': 'i', 'ikhfa_shafawi': 'j', 'idghaam_ghunnah': 'd', 'idghaam_no_ghunnah': 'w',
        'idghaam_shafawi': 'b', 'iqlab': 'c', 'idghaam_mutajanisayn': 't', 'idghaam_mutaqaribayn': 'r'}
# when two rules touch one letter unit, the more specific one wins
PRIORITY = 'xmfpcdwbtrjigqlhsn'

MARKS = re.compile('[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u08F0-\u08F2]')
NORM = {'ى': 'ي', 'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ۦ': 'ي', 'ۥ': 'و'}

def units(word, offset=0):
    """[(start, end, base)] in `word`; a unit is one base character and its following marks."""
    out = []
    for k, ch in enumerate(word):
        if MARKS.match(ch) and out: out[-1][1] = offset + k + 1
        else: out.append([offset + k, offset + k + 1, ch])
    return out

def best(codes):
    codes = [c for c in codes if c != '.']
    return min(codes, key=PRIORITY.index) if codes else '.'

ann = {(v['surah'], v['ayah']): v['annotations'] for v in json.load(open(sys.argv[1]))}
db = sqlite3.connect(sys.argv[2])
tz = {(s, a): t for s, a, t in db.execute('select chapter, verse, ar from ar')}

stats = {'units': 0, 'coloured': 0, 'lost': 0}
os.makedirs(os.path.join(DATA, 'tj'), exist_ok=True)
for n in range(1, 115):
    verses = json.load(open(os.path.join(DATA, f's{n:03d}.json')))['v']
    out = []
    for v in verses:
        t = tz[(n, v['a'])]
        # Tanzil units with their rule codes
        tu, pos = [], 0
        for w in t.split(' '):
            tu += units(w, pos); pos += len(w) + 1
        tcode = ['.'] * len(tu)
        for an in ann.get((n, v['a']), []):
            for k, (s0, e0, _) in enumerate(tu):
                if s0 < an['end'] and an['start'] < e0:
                    tcode[k] = best([tcode[k], CODE[an['rule']]])
        # basmala prefixed to verse 1 in this text: drop units that align to nothing anyway
        ku = [(wi, u) for wi, w in enumerate(v['w']) for u in units(w)]
        A = [NORM.get(u[2], u[2]) for u in tu]
        B = [NORM.get(u[2], u[2]) for _, u in ku]
        kcode = ['.'] * len(ku)
        sm = SequenceMatcher(None, A, B, autojunk=False)
        last_b = None
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag in ('equal', 'replace') and (i2 - i1) == (j2 - j1):
                for d in range(i2 - i1):
                    kcode[j1 + d] = best([kcode[j1 + d], tcode[i1 + d]]); last_b = j1 + d
            elif tag == 'delete':      # Tanzil-only units (tatweel carrier, basmala): pass rule back
                for i in range(i1, i2):
                    if tcode[i] != '.':
                        if A[i] == 'ـ' and last_b is not None and j1 > 0: kcode[j1 - 1] = best([kcode[j1 - 1], tcode[i]])
                        elif A[i] != 'ـ' and not (n not in (1, 9) and v['a'] == 1 and i < 30): stats['lost'] += 1
            elif tag == 'replace':     # unequal runs: pair them up front to back
                for d in range(min(i2 - i1, j2 - j1)):
                    kcode[j1 + d] = best([kcode[j1 + d], tcode[i1 + d]])
        # one code string per word
        words = [''] * len(v['w'])
        for (wi, _), c in zip(ku, kcode): words[wi] += c
        stats['units'] += len(ku); stats['coloured'] += sum(c != '.' for c in kcode)
        out.append(words)
    json.dump(out, open(os.path.join(DATA, 'tj', f's{n:03d}.json'), 'w'), separators=(',', ':'))
print(stats)
