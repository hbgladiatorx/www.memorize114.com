// A miniature Madinah muṣḥaf page: the real words, laid out on the page's 15 lines,
// coloured by verse. Every word sits on its printed line (v.wl, from the KFGQPC
// 1441 AH layout — see tools/layout/build.py).
import { Fragment, useLayoutEffect, useMemo, useRef } from 'react';
import { S } from '../lib/store.js';
import { ts } from '../lib/i18n.jsx';
import { toAr } from '../lib/arabic.js';
import { D } from '../lib/data.js';

// Lay a page's words out on its lines, honouring each verse's first and last line.
export function layoutPage(s, page) {
  const vs = s.v.filter((v) => v.p === page);
  const first = vs[0], last = vs[vs.length - 1];
  const lines = Array.from({ length: 15 }, () => ({ kind: 'other', items: [], chars: 0 }));
  if (first.a === 1) {
    if (s.n === 1 || s.n === 9) { if (first.ls >= 2) lines[first.ls - 2] = { kind: 'title', items: [], chars: 0 }; }
    else {
      if (first.ls >= 3) lines[first.ls - 3] = { kind: 'title', items: [], chars: 0 };
      if (first.ls >= 2) lines[first.ls - 2] = { kind: 'basmala', items: [], chars: 0 };
    }
  }
  for (let L = first.ls; L <= last.le; L++) lines[L - 1].kind = 'text';
  // capacity: average characters per text line on this page
  const tokens = vs.flatMap((v) => [...v.n.map((n) => n.length + 1), 2]);
  const nLines = last.le - first.ls + 1;
  const cap = Math.max(18, tokens.reduce((a, b) => a + b, 0) / nLines);
  vs.forEach((v) => {
    v.w.forEach((w, i) => {
      const L = v.wl ? v.wl[i] : v.ls;
      lines[L - 1].items.push({ a: v.a, w, i });
      lines[L - 1].chars += v.n[i].length + 1;
    });
    lines[v.le - 1].items.push({ a: v.a, num: true });
    lines[v.le - 1].chars += 2;
  });
  // every printed line is justified edge to edge, except the centred opening pages 1–2
  lines.forEach((ln) => { ln.full = ln.kind === 'text' && page > 2; });
  // pages 1–2 of the Madinah muṣḥaf are short ornamental pages: stop after the last line
  if (page <= 2) lines.length = last.le;
  return { lines, first, last, cap, juz: first.j };
}

// mode: 'text' (coloured words) | 'shape' (words as coloured bars) | 'blank' (grey bars, for the drill)
export function MushafPage({ s, page, mode = 'text', focus, reveal, onPick }) {
  const layout = useMemo(() => layoutPage(s, page), [s, page]);
  const box = useRef(null);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => {
      const w = el.clientWidth; if (!w) return;
      let size = Math.min(26, w / (Math.max(layout.cap, 30) * 0.47));
      el.style.setProperty('--mfs', size + 'px');
      let worst = 1;
      el.querySelectorAll('.mline.full, .mline.part').forEach((ln) => { worst = Math.max(worst, ln.scrollWidth / ln.clientWidth); });
      if (worst > 1.001) { size = (size / worst) * 0.985; el.style.setProperty('--mfs', size + 'px'); }
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    // Re-fit once a muṣḥaf font finishes loading (fonts load on first use).
    document.fonts?.ready.then(fit); document.fonts?.addEventListener?.('loadingdone', fit);
    return () => { ro.disconnect(); document.fonts?.removeEventListener?.('loadingdone', fit); };
  }, [layout, s.v[0]?.w]);
  const byA = Object.fromEntries(s.v.map((v) => [v.a, v]));
  return (
    <div className={`mpage mode-${mode}`}>
      <div className="mframe">
        <div className="mhead"><span>{toAr(layout.juz)} الجزء</span><span>{s.ar}</span></div>
        <div className="mbody" ref={box}>
          {layout.lines.map((ln, k) => {
            if (ln.kind === 'title') return <div key={k} className="mline mtitle"><span>سُورَةُ {s.ar}</span></div>;
            if (ln.kind === 'basmala') return <div key={k} className="mline mbasmala">{D.basmala.join(' ')}</div>;
            if (ln.kind === 'other') return <div key={k} className="mline mother" />;
            return (
              <div key={k} className={'mline ' + (ln.full ? 'full' : 'part')}>
                {ln.items.map((it, j) => {
                  const v = byA[it.a];
                  const on = focus === it.a;
                  const shown = mode === 'text' || reveal?.has(it.a);
                  const cls = ['mw', it.num ? 'mnum' : '', on ? 'on' : '', shown ? 'shown' : ''].join(' ');
                  return (
                    <span key={j} className={cls} style={{ '--vc': v.color, '--alt': v.a % 2 ? '1' : '0' }} onClick={onPick ? () => onPick(it.a) : undefined}>
                      {it.num ? ' ' + toAr(it.a) : it.w}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
        <div className="mfoot"><span className="mpno">{toAr(page)}</span></div>
      </div>
    </div>
  );
}

// The sūrah as printed: page by page, each word on its own muṣḥaf line (v.wl). renderPart
// draws one verse's words from..to (inclusive); a line holds the parts of every verse on it.
export function SurahPages({ s, renderPart, refit }) {
  const pages = useMemo(() => {
    const out = [];
    s.v.forEach((v) => {
      let pg = out[out.length - 1];
      if (!pg || pg.p !== v.p) { pg = { p: v.p, a: v.a, lines: [] }; out.push(pg); }
      v.w.forEach((_, i) => {
        const L = v.wl ? v.wl[i] : v.ls;
        let ln = pg.lines[pg.lines.length - 1];
        if (!ln || ln.L !== L) { ln = { L, parts: [] }; pg.lines.push(ln); }
        const pt = ln.parts[ln.parts.length - 1];
        if (pt && pt.v === v) pt.to = i; else ln.parts.push({ v, from: i, to: i });
      });
    });
    return out;
  }, [s]);
  const box = useRef(null);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    // largest size (up to the reader's Arabic size) at which every line fits its width
    const fit = () => {
      if (!el.clientWidth) return;
      let size = S.settings.size || 30;
      el.style.setProperty('--pfs', size + 'px');
      let worst = 1;
      el.querySelectorAll('.pline').forEach((ln) => { worst = Math.max(worst, ln.scrollWidth / ln.clientWidth); });
      if (worst > 1.001) el.style.setProperty('--pfs', (size / worst) * 0.98 + 'px');
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    document.fonts?.ready.then(fit); document.fonts?.addEventListener?.('loadingdone', fit);
    return () => { ro.disconnect(); document.fonts?.removeEventListener?.('loadingdone', fit); };
  }, [pages, refit, S.settings.size]);
  return (
    <div className="spages ayah" ref={box}>
      {pages.map((pg, k) => (
        <div key={pg.p} className={'spage' + (pg.p <= 2 ? ' centred' : '')}>
          {k > 0 && <div className="pagebreak">{ts(`page ${pg.p}`, `الصفحة ${toAr(pg.p)}`)}</div>}
          {pg.lines.map((ln) => (
            <div key={ln.L} className="pline" data-line={ln.L}>
              {ln.parts.map((pt) => <Fragment key={pt.v.a + '-' + pt.from}>{renderPart(pt.v, pt.from, pt.to, pt.to === pt.v.w.length - 1)}</Fragment>)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
