// Tajwīd colours (ألوان التجويد). Rules per letter come from /data/tj/s###.json
// (built by tools/tajweed/build.py from cpfair/quran-tajweed, CC BY 4.0): for each verse,
// one code string per word, one character per letter unit, '.' = no rule.
// Colours follow the common colour-coded tajwīd muṣḥaf scheme (as on Quran.com).

export const RULES = [
  // group, code, colour, English, Arabic, what to do
  { g: 'madd', c: 'x', col: '#C1121F', en: 'Necessary madd — 6 counts', ar: 'مدّ لازم ٦ حركات', how: 'Stretch 6 counts: a madd letter followed by a shadda or fixed sukūn.', how_ar: 'يُمدّ ست حركات: حرف مدّ بعده سكون أصلي أو شدّة.' },
  { g: 'madd', c: 'm', col: '#E5383B', en: 'Connected madd — 4–5 counts', ar: 'مدّ واجب متّصل ٤–٥', how: 'Madd letter followed by hamza in the same word.', how_ar: 'حرف مدّ بعده همزة في الكلمة نفسها.' },
  { g: 'madd', c: 'f', col: '#F4845F', en: 'Separated madd — 4–5 counts', ar: 'مدّ جائز منفصل ٤–٥', how: 'Madd letter at a word end, hamza starts the next word.', how_ar: 'حرف مدّ في آخر الكلمة والهمزة أول الكلمة التالية.' },
  { g: 'madd', c: 'p', col: '#E9A23B', en: 'Madd when stopping — 2, 4 or 6', ar: 'مدّ عارض للسكون ٢ أو ٤ أو ٦', how: 'Before a letter you stop on (and līn): 2, 4 or 6 counts.', how_ar: 'قبل حرف يُسكَّن للوقف (ومدّ اللين): ٢ أو ٤ أو ٦.' },
  { g: 'madd', c: 'n', col: '#C9A227', en: 'Natural madd — 2 counts', ar: 'مدّ طبيعي حركتان', how: 'Plain long vowel: 2 counts.', how_ar: 'حرف مدّ بلا سبب: حركتان.' },
  { g: 'nun', c: 'g', col: '#2D9A4B', en: 'Ghunnah — 2 counts', ar: 'غنّة حركتان', how: 'Nūn or mīm with shadda: hum through the nose for 2 counts.', how_ar: 'النون والميم المشدّدتان: غنّة بمقدار حركتين.' },
  { g: 'nun', c: 'i', col: '#7B2CBF', en: 'Ikhfāʾ — hidden nūn', ar: 'إخفاء', how: 'Nūn sākinah or tanwīn before 15 letters: hide it with ghunnah.', how_ar: 'النون الساكنة أو التنوين قبل خمسة عشر حرفًا: تُخفى مع الغنّة.' },
  { g: 'nun', c: 'j', col: '#C04BD9', en: 'Ikhfāʾ shafawī — hidden mīm', ar: 'إخفاء شفوي', how: 'Mīm sākinah before bāʾ: lips close lightly, with ghunnah.', how_ar: 'الميم الساكنة قبل الباء: تُخفى مع الغنّة.' },
  { g: 'nun', c: 'd', col: '#0F9D9A', en: 'Idghām with ghunnah', ar: 'إدغام بغنّة', how: 'Nūn sākinah or tanwīn into ي ن م و: merge, with ghunnah.', how_ar: 'النون الساكنة أو التنوين في (ينمو): تُدغم مع الغنّة.' },
  { g: 'nun', c: 'w', col: '#6C757D', en: 'Idghām without ghunnah', ar: 'إدغام بلا غنّة', how: 'Nūn sākinah or tanwīn into ل or ر: merge fully, no ghunnah.', how_ar: 'النون الساكنة أو التنوين في اللام والراء: إدغام كامل بلا غنّة.' },
  { g: 'nun', c: 'b', col: '#52B788', en: 'Idghām shafawī — mīm into mīm', ar: 'إدغام شفوي', how: 'Mīm sākinah into mīm: merge, with ghunnah.', how_ar: 'الميم الساكنة في الميم: تُدغم مع الغنّة.' },
  { g: 'nun', c: 'c', col: '#FF006E', en: 'Iqlāb — nūn becomes mīm', ar: 'إقلاب', how: 'Nūn sākinah or tanwīn before bāʾ: say a hidden mīm, with ghunnah.', how_ar: 'النون الساكنة أو التنوين قبل الباء: تُقلب ميمًا مخفاة مع الغنّة.' },
  { g: 'other', c: 'q', col: '#1565C0', en: 'Qalqalah — echo', ar: 'قلقلة', how: 'ق ط ب ج د with sukūn: a light bounce.', how_ar: 'حروف (قطب جد) الساكنة: نبرة خفيفة.' },
  { g: 'other', c: 't', col: '#8D99AE', en: 'Idghām of close letters', ar: 'إدغام متجانسين / متقاربين', how: 'A sākin letter merged into a similar one (e.g. ت into ط).', how_ar: 'حرف ساكن يُدغم في حرف يقاربه أو يجانسه.' },
  { g: 'silent', c: 'h', col: '#A3A3A3', en: 'Hamzat al-waṣl — silent', ar: 'همزة الوصل', how: 'Not pronounced when you join from the word before.', how_ar: 'لا تُنطق في الوصل.' },
  { g: 'silent', c: 'l', col: '#A3A3A3', en: 'Lām shamsiyyah — silent', ar: 'اللام الشمسية', how: 'The lām of al- merges into the next (doubled) letter.', how_ar: 'لام التعريف تُدغم فيما بعدها.' },
  { g: 'silent', c: 's', col: '#A3A3A3', en: 'Silent letter', ar: 'حرف لا يُنطق', how: 'Written but not read.', how_ar: 'يُكتب ولا يُقرأ.' },
];
RULES.push({ ...RULES.find((r) => r.c === 't'), c: 'r', hide: true });   // mutaqāribayn shares the swatch
export const RULE = Object.fromEntries(RULES.map((r) => [r.c, r]));
export const GROUPS = [['madd', 'Madd — stretching', 'المدود'], ['nun', 'Nūn, mīm and ghunnah', 'النون والميم والغنّة'], ['other', 'Qalqalah and merging', 'القلقلة والإدغام'], ['silent', 'Not pronounced', 'ما لا يُنطق']];

// Same split as tools/tajweed/build.py: a base character plus the marks that follow it.
const MARKS = /[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u08F0-\u08F2\u200F]/;
export function splitUnits(w) {
  const out = [];
  for (const ch of w) { if (out.length && MARKS.test(ch)) out[out.length - 1] += ch; else out.push(ch); }
  return out;
}

const cache = {};
export function loadTajweed(n) {
  if (n > 114) return Promise.resolve(null);
  if (!cache[n]) cache[n] = fetch(`/data/tj/s${String(n).padStart(3, '0')}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return cache[n];
}
