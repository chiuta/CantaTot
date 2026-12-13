/* SPDX-License-Identifier: Apache-2.0 */
/* Oboi d'amore — modul „Școala de instrumente”. Instrument în La: nota scrisă sună o terță mică mai jos. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const SHIFT = 3; // semitonuri: real = scris − 3

  /* ---------- stil ---------- */
  if (!document.getElementById('oboidamore-style')) {
    const st = document.createElement('style'); st.id = 'oboidamore-style';
    st.textContent = `
.oboidamore-dg { flex: 0 0 auto; }
.oboidamore-dg svg { display: block; width: 100%; height: auto; overflow: visible; }
.oboidamore-dg.sm { width: 70px; } .oboidamore-dg.md { width: 120px; } .oboidamore-dg.lg { width: min(100%, 200px); }
.oboidamore-dg text { font: 700 10px var(--font-body); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.oboidamore-dg [data-k] { cursor: pointer; touch-action: manipulation; }
.oboidamore-dg [data-k]:focus-visible { outline: 2px solid #e0a443; outline-offset: 2px; }
.oboidamore-play { display: grid; grid-template-columns: minmax(0, 220px) minmax(0, 1fr); gap: 20px; align-items: start; }
.oboidamore-read { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.oboidamore-big { font: 800 clamp(2rem, 8vw, 3rem)/1 var(--font-display); color: #e0a443; }
.oboidamore-real { font: 700 1.25rem var(--font-display); color: var(--stage-ink); }
.oboidamore-blow { min-height: 56px; font-size: 1.05rem; touch-action: none; user-select: none; -webkit-user-select: none; }
.oboidamore-notes { display: grid; grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 6px; }
.oboidamore-notes .btn { min-height: 44px; padding: 4px; display: flex; flex-direction: column; align-items: center; line-height: 1.15; }
.oboidamore-notes .btn small { font-weight: 500; opacity: .7; font-size: .7rem; }
.oboidamore-tbl { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
.oboidamore-tbl .card { align-items: center; text-align: center; padding: 12px 8px; }
.oboidamore-bar { height: 14px; border-radius: 7px; background: #1d2b28; overflow: hidden; }
.oboidamore-bar > i { display: block; height: 100%; width: 0; background: #e0a443; }
.oboidamore-phase { font: 800 1.4rem var(--font-display); }
.oboidamore-count { font: 800 2.6rem/1 var(--font-display); color: #e0a443; font-variant-numeric: tabular-nums; }
.oboidamore-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.oboidamore-opts .btn { min-height: 48px; }
.oboidamore-opts .btn.ok { background: #1f4a37; border-color: #5fc391; } .oboidamore-opts .btn.no { background: #4a2420; border-color: #ef7d70; }
.oboidamore-seq { display: flex; flex-wrap: wrap; gap: 5px; }
.oboidamore-seq span { min-width: 40px; min-height: 40px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--stage-line); border-radius: 7px; font-weight: 700; color: var(--stage-ink); }
.oboidamore-seq span.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.oboidamore-check { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.oboidamore-check label { display: flex; gap: 10px; align-items: flex-start; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); cursor: pointer; min-height: 40px; }
.oboidamore-check input { margin-top: 4px; accent-color: var(--brass); width: 18px; height: 18px; flex: 0 0 auto; }
.oboidamore-range { width: 100%; min-height: 40px; }
.oboidamore-tt { width: 100%; border-collapse: collapse; }
.oboidamore-tt th, .oboidamore-tt td { padding: 6px 8px; border-bottom: 1px solid var(--line); text-align: left; }
@media (max-width: 700px) { .oboidamore-play { grid-template-columns: minmax(0, 1fr); } .oboidamore-play .oboidamore-dg.lg { margin: 0 auto; } }
`;
    document.head.append(st);
  }

  /* ---------- date: digitații (nota SCRISĂ; digitațiile sunt cele ale oboiului) ---------- */
  // L/R = degetele 1-3 ale fiecărei mâini (1 = acoperit); o1 = clapa de octavă; gs = clapa Sol♯ (deget mic stâng)
  function F(l, r, ...keys) {
    const f = { L: [0, 0, 0], R: [0, 0, 0] };
    for (const c of l) f.L[+c - 1] = 1;
    for (const c of r) f.R[+c - 1] = 1;
    keys.forEach((k) => (f[k] = 1));
    return f;
  }
  const NOTES = [
    { m: 62, f: F('123', '123') },
    { m: 64, f: F('123', '12') },
    { m: 65, f: F('123', '13'), nm: 'furculiță' },
    { m: 66, f: F('123', '1') },
    { m: 67, f: F('123', '') },
    { m: 68, f: F('123', '', 'gs') },
    { m: 69, f: F('12', '') },
    { m: 70, f: F('12', '1'), nm: 'furculiță' },
    { m: 71, f: F('1', '') },
    { m: 76, f: F('123', '12', 'o1'), up: 1 },
    { m: 78, f: F('123', '1', 'o1'), up: 1 },
    { m: 79, f: F('123', '', 'o1'), up: 1 },
  ];
  const BY = {}; NOTES.forEach((n) => (BY[n.m] = n));
  const KEYS = ['o1', 'gs'];
  const fkey = (f) => f.L.join('') + '|' + f.R.join('') + '|' + KEYS.map((k) => (f[k] ? 1 : 0)).join('');
  const LOOK = {}; NOTES.forEach((n) => (LOOK[fkey(n.f)] = n.m));
  const empty = () => F('', '');
  const FLAT = { 3: 'Mi♭', 10: 'Si♭' };
  const ro = (m) => FLAT[m % 12] || M.ro(m);
  const lab = (m) => ro(m) + (Math.floor(m / 12) - 1);
  const INTL = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const intl = (m) => INTL[m % 12] + (Math.floor(m / 12) - 1);
  const full = (m) => lab(m) + ' (' + intl(m) + ')';
  const real = (m) => m - SHIFT;
  function ftext(f) {
    const hd = (a) => a.map((s, i) => (s ? i + 1 : '–')).join(' ');
    return 'St. ' + hd(f.L) + ' | Dr. ' + hd(f.R) + (f.o1 ? ' + clapa de octavă' : '') + (f.gs ? ' + clapa Sol♯' : '');
  }

  /* ---------- diagramă SVG ---------- */
  const HOLES = [['L', 0, 70], ['L', 1, 100], ['L', 2, 130], ['R', 0, 178], ['R', 1, 208], ['R', 2, 238]];
  function svgFor(f, o) {
    const it = o.interactive, tab = it ? ' tabindex="0" role="button"' : '';
    let s = '<svg viewBox="0 0 150 330" role="img" aria-label="Digitație: ' + ftext(f) + '">';
    s += '<path d="M72 28 L73.5 12 L71 2 L79 2 L76.5 12 L78 28 Z" fill="#d9b36a" stroke="#8a6a2c" stroke-width=".8"/>';
    s += '<path d="M68 28 L82 28 L86 282 Q96 296 104 322 L46 322 Q54 296 64 282 Z" fill="#3a2620" stroke="#7a5646" stroke-width="1.2"/>';
    s += '<ellipse cx="75" cy="300" rx="22" ry="12" fill="none" stroke="#7a5646" stroke-width="1" opacity=".7"/>'; // clopot bulbos (schematic)
    HOLES.forEach(([hd, i, y]) => {
      const v = f[hd][i], id = hd + i;
      s += '<g data-k="' + id + '"' + tab + (it ? ' aria-label="' + (hd === 'L' ? 'Stânga' : 'Dreapta') + ' degetul ' + (i + 1) + '" aria-pressed="' + !!v + '"' : '') + '>';
      s += '<circle cx="75" cy="' + y + '" r="12.5" fill="' + (v ? '#e0a443' : '#120d0b') + '" stroke="' + (v ? '#e0a443' : '#d9e2dd') + '" stroke-width="2"/>';
      if (o.labels) s += '<text x="75" y="' + y + '" fill="' + (v ? '#14201e' : '#9db0aa') + '">' + (i + 1) + '</text>';
      s += '</g>';
    });
    [['o1', 24, 52, '8ª'], ['gs', 120, 140, 'Sol♯']].forEach(([k, x, y, t]) => {
      const on = !!f[k];
      s += '<g data-k="' + k + '"' + tab + (it ? ' aria-label="Clapa ' + (k === 'o1' ? 'de octavă' : 'Sol♯') + '" aria-pressed="' + on + '"' : '') + '>';
      s += '<rect x="' + (x - 20) + '" y="' + (y - 12) + '" width="40" height="24" rx="12" fill="' + (on ? '#e0a443' : '#46544f') + '" stroke="' + (on ? '#e0a443' : '#9db0aa') + '" stroke-width="1.5"/>';
      s += '<text x="' + x + '" y="' + y + '" fill="' + (on ? '#14201e' : '#e9efe9') + '">' + t + '</text></g>';
    });
    if (o.labels) s += '<text x="22" y="100" fill="currentColor" opacity=".7" style="font-size:9px">stânga</text><text x="22" y="208" fill="currentColor" opacity=".7" style="font-size:9px">dreapta</text>';
    return s + '</svg>';
  }
  function diagram(f, o = {}) {
    const el = h('div.oboidamore-dg.' + (o.size || 'md'));
    if (o.labels == null) o.labels = o.size !== 'sm';
    el.set = (nf) => { f = nf; el.innerHTML = svgFor(f || empty(), o); };
    el.set(f);
    if (o.interactive) {
      const hit = (e) => {
        const g = e.target.closest('[data-k]'); if (!g) return; e.preventDefault();
        const k = g.getAttribute('data-k'); o.onToggle(k);
        const again = el.querySelector('[data-k="' + k + '"]'); if (e.type === 'keydown' && again) again.focus();
      };
      el.addEventListener('pointerdown', hit);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); hit(e); } });
    }
    return el;
  }

  /* ---------- sunet: ancie dublă, formanți mai joși (clopot bulbos = timbru mai întunecat) ---------- */
  const g2 = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));
  function partials(hz) {
    const n = Math.max(3, Math.min(28, Math.floor(8000 / hz))), p = [];
    for (let k = 1; k <= n; k++) { const fr = k * hz; p.push((0.14 + g2(fr, 950, 340) + 0.4 * g2(fr, 2500, 600)) / Math.pow(k, 0.55)); }
    return p;
  }
  const live = new Set();
  const timers = new Set();
  function stopAll() { [...live].forEach((x) => x.stop()); timers.forEach(clearTimeout); timers.clear(); }
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); S.onLeave(stopAll); return id; }
  // nota SCRISĂ m → sunet real la m−3
  function blow(m, o = {}) {
    const hz = M.freq(m - SHIFT);
    const t = A.tone(hz, { partials: partials(hz), dur: o.dur === undefined ? null : o.dur, when: o.when, gain: o.gain || 0.2, attack: o.attack || 0.05, release: o.release || 0.1, cutoff: 5200, q: 0.7, vibrato: o.vibrato === false ? null : o.vibrato || { rate: 5, depth: 8, delay: 0.5 } });
    if (o.dur === undefined || o.dur === null) {
      const hnd = { stop() { live.delete(hnd); t.stop(); }, raw: t, hz };
      live.add(hnd); S.onLeave(stopAll); return hnd;
    }
    return t;
  }
  function holdBtn(attrs, content, start, end) {
    let cur = null;
    const go = (e) => { e.preventDefault(); if (cur) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } cur = start(); };
    const stop = () => { if (!cur) return; const c = cur; cur = null; if (c.stop) c.stop(); if (end) end(); };
    return h('button', Object.assign({ type: 'button', onpointerdown: go, onpointerup: stop, onpointercancel: stop, onpointerleave: stop, oncontextmenu: (e) => e.preventDefault() }, attrs), content);
  }
  const playChord = (arr, bpm, gain) => { const spb = 60 / bpm; let t = A.now() + 0.08; arr.forEach(([m, b]) => { blow(m, { when: t, dur: b * spb * 0.93, gain: gain || 0.2 }); t += b * spb; }); return t; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const LOW = NOTES.filter((n) => !n.up);

  /* ---------- tab Cântă ---------- */
  function playTab(el) {
    const st = { f: F('123', ''), blowing: null };
    const big = h('div.oboidamore-big'), realEl = h('div.oboidamore-real'), info = h('p.small.muted');
    const dg = diagram(st.f, {
      size: 'lg', interactive: true,
      onToggle(k) {
        if (k === 'o1' || k === 'gs') st.f[k] = st.f[k] ? 0 : 1;
        else { const a = st.f[k[0]]; a[+k[1]] = a[+k[1]] ? 0 : 1; }
        refresh(); retune();
      },
    });
    const cur = () => LOOK[fkey(st.f)];
    function refresh() {
      dg.set(st.f); const m = cur();
      if (m) { big.textContent = lab(m); realEl.textContent = 'Sună: ' + full(real(m)); info.textContent = ftext(st.f) + (BY[m].nm ? ' · ' + BY[m].nm : '') + (BY[m].up ? ' · registrul acut: simplificat, verifică cu profesorul' : ''); }
      else { big.textContent = '—'; realEl.textContent = 'Nicio notă din tabelul nostru'; info.textContent = ftext(st.f); }
    }
    function retune() { const m = cur(); if (st.blowing && m) { const hz = M.freq(real(m)); st.blowing.raw.setFreq(hz, 0.015); } }
    const setNote = (m) => { st.f = JSON.parse(JSON.stringify(BY[m].f)); refresh(); retune(); };
    const blowBtn = holdBtn({ class: 'btn primary oboidamore-blow', 'aria-label': 'Suflă (ține apăsat)' }, 'Suflă (ține apăsat)', () => {
      const m = cur(); if (!m) return null; st.blowing = blow(m); return st.blowing;
    }, () => { st.blowing = null; });
    const chips = h('div.oboidamore-notes', NOTES.map((n) => h('button.btn', { type: 'button', onclick: () => { setNote(n.m); const t = blow(n.m, { dur: 0.9 }); void t; } }, lab(n.m), h('small', '→ ' + lab(real(n.m))))));
    const map = { 1: 'L0', 2: 'L1', 3: 'L2', 4: 'R0', 5: 'R1', 6: 'R2' };
    const onKey = (e) => {
      if (e.repeat || /input|select|textarea/i.test((e.target.tagName || ''))) return;
      if (map[e.key]) { const k = map[e.key]; const a = st.f[k[0]]; a[+k[1]] = a[+k[1]] ? 0 : 1; refresh(); retune(); }
      else if (e.key === 'o') { st.f.o1 = st.f.o1 ? 0 : 1; refresh(); retune(); }
      else if (e.key === 'g') { st.f.gs = st.f.gs ? 0 : 1; refresh(); retune(); }
      else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); if (!st.blowing && cur()) st.blowing = blow(cur()); }
    };
    const onUp = (e) => { if (e.key === ' ' && st.blowing) { st.blowing.stop(); st.blowing = null; } };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onUp);
    S.onLeave(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onUp); stopAll(); });
    refresh();
    el.append(
      h('div.stage', h('div.oboidamore-play', dg, h('div.oboidamore-read',
        h('span.eyebrow', 'Nota scrisă (pe portativ)'), big, realEl, info, blowBtn,
        h('p.small.muted', 'Atinge degetele și clapele din desen. Taste: 1–6 = degete, O = octavă, G = Sol♯, Spațiu = suflă.')))),
      h('div.card', h('h3', 'Note rapide'), h('p.muted.small', 'Fiecare buton arată nota scrisă și, dedesubt, sunetul real (cu o terță mică mai jos). Registrul acut (după Mi5) este simplificat.'), chips));
  }

  /* ---------- tab Digitații (referință) ---------- */
  function tableTab(el) {
    el.append(
      h('div.card', h('h3', 'Cum citești tabelul'),
        h('p', 'Digitațiile sunt cele ale oboiului: același sistem de clape, aceleași degete. Diferă doar sunetul real. Mai jos vezi, pentru fiecare notă scrisă, ce deget acoperă orificiile (cercurile pline) și ce nume are sunetul real.'),
        h('p.muted.small', 'Tabel parțial, doar notele pe care le folosim în lecții (Re4–Si4, Sol♯4 și câteva note acute). Registrul grav (Si♭3–Do♯4) și cel acut (de la La5) cer clape suplimentare: învață-le cu profesorul. Pe unele instrumente digitațiile pot varia ușor.')),
      h('div.oboidamore-tbl', NOTES.map((n) => h('div.card.stage', { style: { padding: '12px 8px' } },
        diagram(n.f, { size: 'sm', labels: false }),
        h('h3', lab(n.m)), h('div.small', 'sună ' + lab(real(n.m))),
        h('div.small.muted', intl(n.m) + ' → ' + intl(real(n.m))),
        n.nm && h('span.chip', n.nm),
        h('button.btn', { type: 'button', onclick: () => blow(n.m, { dur: 1.2 }) }, 'Ascultă')))),
      h('div.card', h('h3', 'Ambitus'),
        h('p', 'Scris: de la Si♭3 la aproximativ Sol6, ca la oboi. Real: de la Sol3 la aproximativ Mi6, adică o terță mică mai jos.'),
        h('p.muted.small', 'Limitele exacte depind de instrument și de interpret; simplificat.')));
  }

  /* ---------- tab Transpunere ---------- */
  function transTab(el) {
    const out = h('div'); let sel = 67;
    const mk = () => {
      out.innerHTML = '';
      out.append(h('div.stage', h('div.oboidamore-play',
        diagram(BY[sel].f, { size: 'lg' }),
        h('div.oboidamore-read', h('span.eyebrow', 'Scris'), h('div.oboidamore-big', full(sel)), h('span.eyebrow', 'Real (aude publicul)'), h('div.oboidamore-big', full(real(sel))),
          h('p.small.muted', 'Real = scris − 3 semitonuri (o terță mică în jos).'),
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => blow(sel, { dur: 1.2 }) }, 'Ascultă sunetul real'))))));
    };
    const keys = h('div.oboidamore-notes', LOW.map((n) => h('button.btn', { type: 'button', onclick: () => { sel = n.m; mk(); blow(n.m, { dur: 0.8 }); } }, lab(n.m))));
    const rows = [['Do', 'La'], ['Sol', 'Mi'], ['Re', 'Si'], ['La', 'Fa♯'], ['Mi', 'Do♯'], ['Fa', 'Re'], ['Si♭', 'Sol']];
    mk();
    el.append(
      h('div.card', h('h3', 'De ce se transpune'),
        h('p', 'Oboiul d\'amore este instrument transpozitor în La: când citește Do scris, sună La. Partitura se scrie cu o terță mică mai sus decât sunetul dorit, așa încât digitația rămâne cea de la oboi.'),
        h('p', 'Reguli simple: pentru a afla ce notă scrii, urcă nota reală cu 3 semitonuri; pentru a afla ce se aude, coboară nota scrisă cu 3 semitonuri.')),
      h('div.card', h('h3', 'Alege o notă scrisă'), keys), out,
      h('div.card', h('h3', 'Tonalități'), h('div.scroll-x', h('table.oboidamore-tt', h('thead', h('tr', h('th', 'Tonalitate scrisă (major)'), h('th', 'Tonalitate reală (major)'))),
        h('tbody', rows.map((r) => h('tr', h('td', r[0]), h('td', r[1])))))),
      h('p.muted.small', 'Exemplu: o piesă în La major (real) se scrie pentru oboiul d\'amore în Do major.')));
  }

  /* ---------- antrenament ---------- */
  function quiz(el, key, title, desc, makeQ) {
    const best = S.store.get('best.' + key, 0);
    const box = h('div.stage'); let n = 0, score = 0;
    const bestEl = h('span.chip', 'Record: ' + best + '/10');
    function next() {
      box.innerHTML = '';
      if (n >= 10) {
        const b = Math.max(S.store.get('best.' + key, 0), score); S.store.set('best.' + key, b); bestEl.textContent = 'Record: ' + b + '/10';
        box.append(h('div.col', h('div.oboidamore-big', score + ' / 10'), h('p', score >= 9 ? 'Excelent!' : score >= 6 ? 'Bine, mai exersează puțin.' : 'Reia tabelul de transpunere și încearcă din nou.'),
          h('button.btn.primary', { type: 'button', onclick: () => { n = 0; score = 0; next(); } }, 'Încă o rundă'))); return;
      }
      const q = makeQ(); let done = false;
      const opts = h('div.oboidamore-opts', q.options.map((o) => {
        const b = h('button.btn', { type: 'button', onclick: () => {
          if (done) return; done = true; const ok = o === q.answer;
          b.classList.add(ok ? 'ok' : 'no'); if (ok) score++;
          [...opts.children].forEach((c) => { if (c.textContent === q.answer) c.classList.add('ok'); });
          n++; fb.textContent = ok ? 'Corect.' : 'Răspuns corect: ' + q.answer; later(next, 1100);
        } }, o); return b;
      }));
      const fb = h('p.small', { 'aria-live': 'polite' });
      box.append(h('div.col', h('span.eyebrow', 'Întrebarea ' + (n + 1) + ' din 10'), q.prompt, q.sound && h('button.btn', { type: 'button', onclick: q.sound }, 'Ascultă'), opts, fb));
    }
    next();
    el.append(h('div.card', h('div.row', h('h3', title), bestEl), h('p.muted.small', desc)), box);
  }
  function trainTab(el) {
    const names = (arr) => arr.map(lab);
    quiz(el, 'transp', 'Transpunere: ce se aude?', 'Ți se dă nota scrisă; alege nota reală (cu o terță mică mai jos).', () => {
      const n = pick(LOW).m, ans = lab(real(n));
      const opts = shuffle([ans, lab(real(n) + 3), lab(real(n) + 1), lab(real(n) - 2), lab(real(n) + 2)].filter((x, i, a) => a.indexOf(x) === i)).slice(0, 4);
      if (!opts.includes(ans)) opts[0] = ans;
      return { prompt: h('div.oboidamore-big', 'Scris: ' + lab(n)), options: shuffle(opts), answer: ans, sound: () => blow(n, { dur: 1 }) };
    });
    quiz(el, 'digit', 'Digitație: ce notă scrisă?', 'Vezi digitația; alege ce notă scrisă corespunde.', () => {
      const n = pick(LOW); const ans = lab(n.m);
      const others = shuffle(LOW.filter((x) => x.m !== n.m)).slice(0, 3).map((x) => lab(x.m));
      return { prompt: h('div.row', diagram(n.f, { size: 'md' })), options: shuffle([ans].concat(others)), answer: ans, sound: () => blow(n.m, { dur: 1 }) };
    });
    quiz(el, 'invers', 'Invers: ce scriu ca să sune…?', 'Ți se dă sunetul dorit; alege nota scrisă (cu o terță mică mai sus).', () => {
      const n = pick(LOW).m, r = real(n), ans = lab(n);
      const cand = LOW.map((x) => lab(x.m)).filter((x) => x !== ans);
      return { prompt: h('div.oboidamore-big', 'Vreau să sune: ' + lab(r)), options: shuffle([ans].concat(shuffle(cand).slice(0, 3))), answer: ans };
    });
    void names;
  }

  /* ---------- piese ---------- */
  // Melodii tradiționale/domeniu public, scrise (note SCRISE) în registrul sigur Re4–Si4
  const PIECES = [
    { id: 'oda', title: 'Oda bucuriei (Beethoven, temă)', bpm: 84, note: 'Scrisă în Re major (sună în Si major). Temă simplificată, prima frază.',
      seq: [[66, 1], [66, 1], [67, 1], [69, 1], [69, 1], [67, 1], [66, 1], [64, 1], [62, 1], [62, 1], [64, 1], [66, 1], [66, 1.5], [64, 0.5], [64, 2]] },
    { id: 'clair', title: 'Au clair de la lune (tradițional francez)', bpm: 80, note: 'Doar trei note: Sol, La, Si (scris). Prima frază.',
      seq: [[67, 1], [67, 1], [67, 1], [69, 1], [71, 2], [69, 2], [67, 1], [71, 1], [69, 1], [69, 1], [67, 4]] },
    { id: 'jacques', title: 'Frère Jacques (tradițional)', bpm: 96, note: 'Scrisă în Re major; finalul adaptat (La4 în loc de La3, sub ambitus).',
      seq: [[62, 1], [64, 1], [66, 1], [62, 1], [62, 1], [64, 1], [66, 1], [62, 1], [66, 1], [67, 1], [69, 2], [66, 1], [67, 1], [69, 2],
        [69, .5], [71, .5], [69, .5], [67, .5], [66, 1], [62, 1], [69, .5], [71, .5], [69, .5], [67, .5], [66, 1], [62, 1], [62, 1], [69, 1], [62, 2], [62, 1], [69, 1], [62, 2]] },
    { id: 'orig', title: 'Motiv original: „Clopotul bulbos”', bpm: 72, note: 'Exercițiu original, lung-legato, Sol–La–Si–La.',
      seq: [[67, 2], [69, 2], [71, 2], [69, 2], [67, 1], [69, 1], [71, 1], [69, 1], [67, 4]] },
  ];
  function piecesTab(el) {
    let p = PIECES[0], spans = [];
    const strip = h('div.oboidamore-seq'), dgEl = diagram(null, { size: 'md' }), noteEl = h('p.small.muted');
    const bpmEl = h('input', { type: 'range', min: 50, max: 140, value: p.bpm, class: 'oboidamore-range', 'aria-label': 'Tempo' });
    const bpmLab = h('span.num', p.bpm + ' BPM');
    bpmEl.oninput = () => { bpmLab.textContent = bpmEl.value + ' BPM'; };
    const sel = h('div.row', { style: { flexWrap: 'wrap' } }, PIECES.map((x) => h('button.btn', { type: 'button', 'aria-pressed': x === p, onclick: () => { stopAll(); p = x; bpmEl.value = x.bpm; bpmLab.textContent = x.bpm + ' BPM'; draw(); } }, x.title.split(' (')[0])));
    function draw() {
      [...sel.children].forEach((b, i) => { b.classList.toggle('on', PIECES[i] === p); b.setAttribute('aria-pressed', PIECES[i] === p); });
      strip.innerHTML = ''; spans = p.seq.map(([m]) => { const s = h('span', lab(m)); strip.append(s); return s; });
      noteEl.textContent = p.title + ' — ' + p.note; dgEl.set(null);
    }
    function play() {
      stopAll(); const bpm = +bpmEl.value, spb = 60 / bpm; let t = A.now() + 0.08, ms = 80;
      p.seq.forEach(([m, b], i) => {
        blow(m, { when: t, dur: b * spb * 0.92, gain: 0.2 });
        later(() => { spans.forEach((s) => s.classList.remove('on')); spans[i].classList.add('on'); dgEl.set(BY[m].f); }, ms);
        t += b * spb; ms += b * spb * 1000;
      });
      later(() => { spans.forEach((s) => s.classList.remove('on')); dgEl.set(null); }, ms);
    }
    draw();
    el.append(h('div.card', h('h3', 'Alege piesa'), sel, h('p.muted.small', 'Notele sunt cele SCRISE; auzi sunetul real, o terță mică mai jos. Melodiile sunt tradiționale sau din domeniul public; motivul „Clopotul bulbos” este original.')),
      h('div.stage', h('div.oboidamore-play', dgEl, h('div.oboidamore-read', strip, noteEl,
        h('div.row', h('button.btn.primary', { type: 'button', onclick: play }, 'Ascultă și urmărește'), h('button.btn', { type: 'button', onclick: stopAll }, 'Stop')),
        h('div.row', h('span.small', 'Tempo'), bpmEl, bpmLab)))));
  }

  /* ---------- lecții ---------- */
  const demoCompare = (el) => {
    const mk = (m, t) => h('button.btn', { type: 'button', onclick: () => { blow(m, { dur: 1.4 }); } }, t);
    el.append(h('div.card', h('h3', 'Aceeași notă scrisă, două instrumente'),
      h('p.small.muted', 'Nota scrisă este Sol4. La oboi sună Sol4; la oboiul d\'amore sună Mi4 (cu o terță mică mai jos).'),
      h('div.row', h('button.btn', { type: 'button', onclick: () => { const hz = M.freq(67); A.tone(hz, { partials: partials(hz), dur: 1.4, gain: 0.2, attack: 0.04, cutoff: 6500, vibrato: { rate: 5, depth: 8, delay: 0.5 } }); } }, 'Oboi: Sol4 scris = Sol4'), mk(67, 'Oboi d\'amore: Sol4 scris = Mi4'))));
  };
  const demoReed = (el) => {
    let t = null; const sl = h('input', { type: 'range', min: 0, max: 100, value: 50, class: 'oboidamore-range', 'aria-label': 'Presiunea buzelor' });
    const out = h('p.small.muted', 'Presiune medie: sunet echilibrat.');
    const base = M.freq(real(69));
    const apply = () => {
      const v = +sl.value; const cents = (v - 50) * 0.8; // ±40 cenți
      if (t) { t.setFreq(base * Math.pow(2, cents / 1200), 0.05); t.setGain(0.08 + v / 100 * 0.2); }
      out.textContent = v < 30 ? 'Prea puțină presiune: sunet slab și scăzut (jos).' : v > 70 ? 'Prea multă presiune: sunet ascuțit, strâns, sus.' : 'Presiune medie: sunet echilibrat.';
    };
    sl.oninput = apply;
    const b = h('button.btn.primary', { type: 'button', 'aria-pressed': false, onclick: () => {
      if (t) { t.stop(); live.delete(t); t = null; b.textContent = 'Pornește sunetul'; b.setAttribute('aria-pressed', false); return; }
      const hz = M.freq(real(69)); const x = A.tone(hz, { partials: partials(hz), dur: null, gain: 0.18, attack: 0.06, cutoff: 5200, vibrato: null });
      t = { stop() { x.stop(); }, setFreq: (f, g) => x.setFreq(f, g), setGain: (g) => x.setGain(g) }; live.add(t); S.onLeave(stopAll); apply();
      b.textContent = 'Oprește'; b.setAttribute('aria-pressed', true);
    } }, 'Pornește sunetul');
    el.append(h('div.card', h('h3', 'Presiunea buzelor pe trestie'), h('p.small.muted', 'Nota scrisă La4 (sună Fa♯4). Mișcă cursorul: simulăm cum ambușura schimbă înălțimea și forța sunetului.'), b, sl, out));
  };
  const demoBreath = (el) => {
    const bar = h('i'), phase = h('div.oboidamore-phase', 'Apasă Start'), cnt = h('div.oboidamore-count', '—');
    let id = null, t0 = 0;
    const PH = [['Inspiră pe nas, jos în abdomen', 4], ['Ține aerul liniștit', 2], ['Expiră lung și constant, ca prin trestie', 8]];
    const total = 14;
    const stop = () => { if (id) clearInterval(id); id = null; btn.textContent = 'Start'; phase.textContent = 'Apasă Start'; cnt.textContent = '—'; bar.style.width = '0'; };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (id) { stop(); return; }
      t0 = Date.now(); btn.textContent = 'Stop';
      id = setInterval(() => {
        let e = ((Date.now() - t0) / 1000) % total, i = 0;
        while (e >= PH[i][1]) { e -= PH[i][1]; i++; }
        phase.textContent = PH[i][0]; cnt.textContent = Math.ceil(PH[i][1] - e); bar.style.width = (e / PH[i][1] * 100) + '%';
      }, 100); S.onLeave(stop);
    } }, 'Start');
    el.append(h('div.stage', h('div.col', phase, cnt, h('div.oboidamore-bar', bar), btn)));
  };
  const demoCheck = (id, items) => (el) => {
    const saved = S.store.get('check.' + id, {});
    el.append(h('ul.oboidamore-check', items.map((t, i) => h('li', h('label', h('input', { type: 'checkbox', checked: !!saved[i], onchange: (e) => { saved[i] = e.target.checked; S.store.set('check.' + id, saved); } }), h('span', t))))));
  };
  const demoFinger = (notes) => (el) => {
    const out = h('div.oboidamore-read'), dgWrap = h('div.oboidamore-play');
    let sel = notes[0];
    const draw = () => { dgWrap.innerHTML = ''; dgWrap.append(diagram(BY[sel].f, { size: 'lg' }), out); out.innerHTML = ''; out.append(h('span.eyebrow', 'Scris'), h('div.oboidamore-big', lab(sel)), h('div.oboidamore-real', 'Sună: ' + full(real(sel))), h('p.small.muted', ftext(BY[sel].f)), h('button.btn.primary', { type: 'button', onclick: () => blow(sel, { dur: 1.3 }) }, 'Ascultă')); };
    draw();
    el.append(h('div.row', { style: { flexWrap: 'wrap' } }, notes.map((m) => h('button.btn', { type: 'button', onclick: () => { sel = m; draw(); blow(m, { dur: 0.8 }); } }, lab(m)))), h('div.stage', dgWrap));
  };
  const demoScale = (el) => {
    const scale = [62, 64, 66, 67, 69, 71], strip = h('div.oboidamore-seq'), spans = scale.map((m) => { const s = h('span', lab(m)); strip.append(s); return s; });
    const real_ = h('div.small.muted', 'Real: ' + scale.map((m) => lab(real(m))).join(' – '));
    el.append(h('div.stage', h('div.col', strip, real_, h('button.btn.primary', { type: 'button', onclick: () => {
      stopAll(); const spb = 0.55; let t = A.now() + 0.08;
      scale.forEach((m, i) => { blow(m, { when: t, dur: spb * 0.9 }); later(() => { spans.forEach((s) => s.classList.remove('on')); spans[i].classList.add('on'); }, 80 + i * spb * 1000); t += spb; });
      later(() => spans.forEach((s) => s.classList.remove('on')), 80 + scale.length * spb * 1000);
    } }, 'Ascultă gama (Re–Si scris)'))));
  };
  const demoArt = (el) => {
    const seq = [67, 69, 71, 69, 67, 69, 71, 67];
    const go = (mode) => { stopAll(); const spb = 0.5; let t = A.now() + 0.08;
      seq.forEach((m) => { if (mode === 'leg') blow(m, { when: t, dur: spb * 1.04, attack: 0.07, release: 0.05, vibrato: false }); else blow(m, { when: t, dur: spb * 0.55, attack: 0.02, release: 0.04, vibrato: false }); t += spb; }); };
    el.append(h('div.row', { style: { flexWrap: 'wrap' } }, h('button.btn.primary', { type: 'button', onclick: () => go('leg') }, 'Legato (legat)'), h('button.btn', { type: 'button', onclick: () => go('stac') }, 'Cu limba (detașat)')));
  };
  const demoVib = (el) => {
    const mk = (t, rate, depth) => h('button.btn', { type: 'button', onclick: () => blow(69, { dur: 3, vibrato: depth ? { rate, depth, delay: 0.1 } : false }) }, t);
    el.append(h('div.row', { style: { flexWrap: 'wrap' } }, mk('Fără vibrato', 0, 0), mk('Lent (4 Hz)', 4, 10), mk('Natural (5,5 Hz)', 5.5, 10), mk('Prea rapid (8 Hz)', 8, 14)),
      h('p.small.muted', 'Ascultă cum vibrato prea rapid sună nervos. La oboi vibratoul vine din sprijinul aerului, nu din maxilar.'));
  };
  const demoPiece = (el) => {
    const p = PIECES[0];
    el.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: () => playChord(p.seq, 84) }, 'Ascultă „Oda bucuriei”'), h('button.btn', { type: 'button', onclick: stopAll }, 'Stop')));
  };

  const lessons = [
    { id: 'ce-este', title: 'Ce este oboiul d\'amore', level: 1, minutes: 6, demo: demoCompare, html: `
<p>Oboiul d'amore este un instrument de suflat din lemn cu <strong>trestie dublă</strong>, din familia oboiului. Este puțin mai mare decât oboiul, are la capăt un <strong>clopot bulbos</strong> (rotunjit, ca o pară), iar timbrul lui este mai blând, mai întunecat și mai cald.</p>
<p>Este un instrument <strong>în La</strong>: sună cu o terță mică mai jos decât oboiul. Când citește nota Do scrisă, se aude La. Digitațiile sunt aceleași ca la oboi, așa că cine cântă oboi trece ușor la el.</p>
<p class="muted small">În orchestră, același interpret schimbă adesea între oboi, oboi d'amore și corn englez, în funcție de piesă.</p>` },
    { id: 'trestia', title: 'Trestia dublă și presiunea buzelor', level: 1, minutes: 7, demo: demoReed, html: `
<p>Sunetul se naște între două lamele subțiri de trestie, legate între ele. Aerul trece prin deschiderea îngustă dintre lamele și le face să vibreze. La oboiul d'amore trestia se fixează pe un tub metalic scurt (bocal), la capătul instrumentului.</p>
<ul><li>Buzele acoperă dinții și încadrează trestia, ca un „O” moale.</li><li>Prea multă presiune: sunet strâns, ascuțit, înălțime prea sus.</li><li>Prea puțină: sunet vag, înălțime prea jos.</li></ul>
<p>Trestia are nevoie de umezeală: o înmoi în apă înainte de a cânta. Alegerea și reglajul trestiei îl faci cu profesorul; ele schimbă mult sunetul.</p>` },
    { id: 'montare', title: 'Montare, îngrijire și pregătire', level: 1, minutes: 6, demo: demoCheck('montare', ['Montează corpul fără a forța clapele; ține piesele de corp, nu de clape.', 'Unge ușor dopurile (parafină/unsoare specială) dacă se montează greu.', 'Înmoaie trestia în apă călduță 1–2 minute.', 'Fixează trestia pe bocal fără a o strânge prea tare.', 'După cântat, scutură apa din trestie și curăță interiorul cu o pensulă moale sau șters special.', 'Depune trestia într-un tub de protecție, nu o atinge cu degetele de vârf.']), html: `
<p>Oboiul d'amore se montează în câteva piese și este delicat: clapele se îndoaie ușor. Lista de mai jos este o rutină bună; fă-o de fiecare dată.</p>` },
    { id: 'postura-aer', title: 'Postura și respirația', level: 1, minutes: 8, demo: demoBreath, html: `
<p>Stai drept, cu umerii relaxați. Instrumentul se ține în față, înclinat în jos, cu clopotul în apropierea genunchiului drept; greutatea o preia degetul mare drept (cu o curea sau un sprijin special, dacă ai).</p>
<p>Oboiul are nevoie de <strong>puțin aer, dar foarte controlat</strong>: trestia îngustă îl lasă să iasă încet. Mulți începători rămân cu aer „vechi” în plămâni. Obiectivul: expirație lungă, constantă, cu sprijin din abdomen.</p>
<p class="muted small">Exercițiul de mai jos: 4 secunde inspir, 2 secunde pauză, 8 secunde expir.</p>` },
    { id: 'prime-note', title: 'Primele note: Sol, La, Si', level: 1, minutes: 8, demo: demoFinger([67, 69, 71]), html: `
<p>Începem cu trei note ușoare, cu degetele din mâna stângă:</p>
<ul><li><strong>Si</strong> (scris Si4): degetul 1 stâng.</li><li><strong>La</strong>: degetele 1–2 stângi.</li><li><strong>Sol</strong>: degetele 1–2–3 stângi.</li></ul>
<p>Pune degetele ușor, acoperind complet orificiile, fără apăsare în exces. Notele sunt <strong>scrise</strong>; la instrument sună o terță mică mai jos, așa cum arată demo-ul.</p>` },
    { id: 'transpunere', title: 'Transpunerea: scris și real', level: 1, minutes: 9, demo: demoScale, html: `
<p>Partitura oboiului d'amore e scrisă o terță mică <strong>mai sus</strong> decât sună. Scrii Do, aude publicul La. Așa nu schimbi digitațiile față de oboi.</p>
<p>Regula: <strong>real = scris − 3 semitonuri</strong>. Re scris sună Si; Sol scris sună Mi; La scris sună Fa♯.</p>
<p>Gama de mai jos e scrisă Re–Si; mai jos ai sunetele reale. Vezi tabul „Transpunere” pentru toate tonalitățile.</p>` },
    { id: 'gama-re', title: 'Gama Re major scrisă (Re–Si)', level: 2, minutes: 9, demo: demoFinger([62, 64, 66, 67, 69, 71]), html: `
<p>Extindem la notele Re4, Mi4, Fa♯4 în plus. Mâna dreaptă intră: Re = toate șase degetele; Mi = cinci (fără degetul 3 drept); Fa♯ = stânga completă + degetul 1 drept.</p>
<p>Exersează gama în ambele sensuri, încet, cu sunet egal. Țintește: aceeași forță, aceeași culoare pe toate notele.</p>` },
    { id: 'articulatie', title: 'Articulație: legato și cu limba', level: 2, minutes: 8, demo: demoArt, html: `
<p>La oboi începi nota cu vârful limbii pe vârful trestiei, ca și cum ai spune „du” sau „tu”, fără pauză în flux de aer. Pentru <strong>legato</strong>, aerul curge continuu și nota se schimbă doar prin degete.</p>
<p>Exersează gama Sol–La–Si cu limba, apoi legato, apoi alternând. Sunetul trebuie să rămână la fel de plin în ambele moduri.</p>` },
    { id: 'sunet-vibrato', title: 'Sunet frumos și vibrato', level: 2, minutes: 8, demo: demoVib, html: `
<p>Sunetul oboiului d'amore este rotund și patetic. Pentru a-l apropia: aer constant, ambușură moale, ascultat atent.</p>
<p>Vibratoul (o pulsare ușoară a aerului) se adaugă <em>după</em> ce sunetul drept este stabil. Ținta obișnuită este în jur de 5–6 pulsări pe secundă, dar gustul diferă între interpreți.</p>
<p class="muted small">Vibratoul se învață cu profesorul; aici auzi doar diferențele.</p>` },
    { id: 'piesa', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 10, demo: demoPiece, html: `
<p>Oda bucuriei (tema lui Beethoven) se potrivește bine: folosește Re–La, notele pe care le știi. În tabul „Piese” o găsești, cu urmărire pe notele scrise și pe digitații.</p>
<p>Atenție la transpunere: o cânți scrisă în Re major, dar publicul aude Si major. Cântă-o întâi încet, apoi în tempo.</p>` },
    { id: 'repertoriu', title: 'Unde se folosește oboiul d\'amore', level: 3, minutes: 6, html: `
<p>Oboiul d'amore este asociat în special cu muzica baroc; Bach l-a folosit în numeroase lucrări vocale și instrumentale. Mai târziu, compozitori precum Richard Strauss și Ravel i-au dat partide în orchestră.</p>
<p class="muted small">Detaliile (ce lucrări, ce date exacte) nu le dăm aici; le poți afla cu profesorul sau dintr-o sursă de încredere. Obiectivul tău: cânți fluent în registrul scris Re4–La5 înainte de a trece la notele grave și acute care cer clape suplimentare.</p>` },
  ];

  S.register({
    id: 'oboidamore', name: "Oboi d'amore", family: 'Suflători',
    tagline: 'Fratele mai blând al oboiului: clopot bulbos, trestie dublă, un sunet cald în La.',
    intro: "Oboiul d'amore sună cu o terță mică mai jos decât oboiul și are un timbru mai întunecat. Înveți trestia, respirația, transpunerea și digitațiile de bază, apoi cânți primele melodii.",
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'digitatii', label: 'Digitații', render: tableTab },
      { id: 'transpunere', label: 'Transpunere', render: transTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: piecesTab },
    ],
  });
})();
