/* SPDX-License-Identifier: Apache-2.0 */
/* Clarinet în Si♭ (sistem Boehm) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ================= date muzicale ================= */
  const RO = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const INT = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const LO = 52, HI = 84;                    // Mi3 (E3) – Do6 (C6), note scrise
  const TRANS = -2;                          // clarinet în Si♭: sună cu un ton mai jos
  const oct = (m) => Math.floor(m / 12) - 1;
  const ro = (m) => RO[m % 12] + oct(m);
  const intl = (m) => INT[m % 12] + oct(m);
  const full = (m) => ro(m) + ' (' + intl(m) + ')';
  const regOf = (m) => (m >= 71 ? 'clarino' : m >= 67 ? 'gât' : 'chalumeau');
  const REG_LABEL = { chalumeau: 'Chalumeau (grav)', 'gât': 'Note „de gât”', clarino: 'Clarino (cu clapa de registru)' };

  /* Clapele și orificiile. Coordonate în viewBox 240×498 (vedere schematică din față; degetul mare e desenat în stânga). */
  const KEYS = [
    { id: 'R', x: 48, y: 50, rx: 23, ry: 14, lab: 'Reg', name: 'Clapa de registru', finger: 'vârful degetului mare stâng (pe spatele instrumentului)' },
    { id: 'T', x: 48, y: 102, r: 17, lab: 'T', name: 'Orificiul degetului mare', finger: 'degetul mare stâng (pe spatele instrumentului)' },
    { id: 'A', x: 120, y: 50, rx: 18, ry: 12, lab: 'La', name: 'Clapa La', finger: 'arătătorul stâng, cu marginea primei falange (se rostogolește, nu sare)' },
    { id: 'Gs', x: 186, y: 62, rx: 21, ry: 13, lab: 'Sol♯', name: 'Clapa Sol♯', finger: 'arătătorul stâng, cu partea laterală' },
    { id: '1', x: 120, y: 102, r: 17, lab: '1', name: 'Orificiul 1', finger: 'arătătorul stâng' },
    { id: '2', x: 120, y: 148, r: 17, lab: '2', name: 'Orificiul 2', finger: 'mijlociul stâng' },
    { id: '3', x: 120, y: 194, r: 17, lab: '3', name: 'Orificiul 3', finger: 'inelarul stâng' },
    { id: 'Cs', x: 186, y: 214, rx: 22, ry: 13, lab: 'Do♯', name: 'Clapa Do♯/Sol♯', finger: 'degetul mic stâng' },
    { id: 'LFs', x: 48, y: 246, rx: 23, ry: 14, lab: 'Fa♯', name: 'Clapa Fa♯/Do♯ (stânga)', finger: 'degetul mic stâng' },
    { id: 'LE', x: 48, y: 279, rx: 23, ry: 14, lab: 'Mi', name: 'Clapa Mi/Si (stânga)', finger: 'degetul mic stâng' },
    { id: 'LF', x: 48, y: 312, rx: 23, ry: 14, lab: 'Fa', name: 'Clapa Fa/Do (stânga)', finger: 'degetul mic stâng' },
    { id: 'S', x: 188, y: 268, rx: 14, ry: 23, lab: 'Mi♭', name: 'Clapa laterală Mi♭/Si♭', finger: 'arătătorul drept, cu marginea' },
    { id: '4', x: 120, y: 272, r: 17, lab: '1', name: 'Orificiul 1 al mâinii drepte', finger: 'arătătorul drept' },
    { id: '5', x: 120, y: 318, r: 17, lab: '2', name: 'Orificiul 2 al mâinii drepte', finger: 'mijlociul drept' },
    { id: '6', x: 120, y: 364, r: 17, lab: '3', name: 'Orificiul 3 al mâinii drepte', finger: 'inelarul drept' },
    { id: 'RAb', x: 174, y: 394, rx: 20, ry: 14, lab: 'La♭', name: 'Clapa La♭/Mi♭', finger: 'degetul mic drept' },
    { id: 'RF', x: 217, y: 400, rx: 20, ry: 14, lab: 'Fa', name: 'Clapa Fa/Do (dreapta)', finger: 'degetul mic drept' },
    { id: 'RFs', x: 174, y: 427, rx: 20, ry: 14, lab: 'Fa♯', name: 'Clapa Fa♯/Do♯ (dreapta)', finger: 'degetul mic drept' },
    { id: 'RE', x: 217, y: 433, rx: 20, ry: 14, lab: 'Mi', name: 'Clapa Mi/Si (dreapta)', finger: 'degetul mic drept' },
  ];
  const KEY = {}; KEYS.forEach((k) => (KEY[k.id] = k));
  const ORDER = KEYS.map((k) => k.id);

  /* Digitații de bază (note scrise). Registrul clarino = aceeași digitație + clapa de registru, cu o duodecimă mai sus. */
  const BASE = {
    52: 'T 1 2 3 4 5 6 LE', 53: 'T 1 2 3 4 5 6 RF', 54: 'T 1 2 3 4 5 6 LFs', 55: 'T 1 2 3 4 5 6', 56: 'T 1 2 3 4 5 6 RAb',
    57: 'T 1 2 3 4 5', 58: 'T 1 2 3 4', 59: 'T 1 2 3 5', 60: 'T 1 2 3', 61: 'T 1 2 3 Cs', 62: 'T 1 2', 63: 'T 1 2 S',
    64: 'T 1', 65: 'T', 66: '1', 67: '', 68: 'Gs', 69: 'A', 70: 'A R',
  };
  const ALT = { 52: ['T 1 2 3 4 5 6 RE', 'T 1 2 3 4 5 6 LE RF'], 53: ['T 1 2 3 4 5 6 LF'], 54: ['T 1 2 3 4 5 6 RFs'] };
  const toSet = (s) => new Set(s.split(' ').filter(Boolean));
  const keyOf = (set) => ORDER.filter((k) => set.has(k)).join(' ');
  const FING = {}, LOOKUP = {};
  for (let m = LO; m <= HI; m++) {
    const low = m >= 71 ? m - 19 : m;
    const add = m >= 71 ? ' R' : '';
    FING[m] = toSet(BASE[low] + add);
    LOOKUP[keyOf(FING[m])] = m;
    (ALT[low] || []).forEach((a) => (LOOKUP[keyOf(toSet(a + add))] = m));
  }
  const LOWER = ['4', '5', '6', 'LE', 'LFs', 'LF', 'RAb', 'RF', 'RFs', 'RE', 'S'];
  /* Recunoaște digitația. La notele de gât (Sol–Si♭) mâna dreaptă poate rămâne jos – e chiar recomandat. */
  function recognise(set) {
    let s = set;
    if (!['T', '1', '2', '3', 'Cs'].some((k) => set.has(k))) { s = new Set(set); LOWER.forEach((k) => s.delete(k)); }
    const m = LOOKUP[keyOf(s)];
    return m == null ? null : m;
  }
  function describe(set) {
    if (!set.size) return 'deschis (niciun deget)';
    const hand = (ids) => { let last = -1; ids.forEach((k, i) => { if (set.has(k)) last = i; }); return ids.slice(0, last + 1).map((k, i) => (set.has(k) ? i + 1 : '–')).join(' '); };
    const left = [set.has('T') ? 'T' : '', set.has('R') ? 'R' : '', hand(['1', '2', '3'])].filter(Boolean).join(' ');
    const right = hand(['4', '5', '6']);
    const extra = ['A', 'Gs', 'Cs', 'LE', 'LFs', 'LF', 'S', 'RAb', 'RF', 'RFs', 'RE'].filter((k) => set.has(k))
      .map((k) => KEY[k].name.charAt(0).toLowerCase() + KEY[k].name.slice(1) + (/^(L|R|Cs)/.test(k) ? ' (' + KEY[k].finger + ')' : ''));
    let out = left;
    if (right) out += ' | ' + right;
    if (extra.length) out += (out ? ' + ' : '') + extra.join(' + ');
    return out;
  }

  /* ================= sunet ================= */
  const voices = new Set();
  function tone(m, o = {}) {
    const f = S.music.freq(m + (o.asWritten ? 0 : TRANS));
    const v = A.tone(f, {
      partials: m >= 71 ? [1, 0.07, 0.45, 0.09, 0.24, 0.05, 0.1] : [1, 0, 0.5, 0, 0.3, 0, 0.15, 0, 0.06],
      cutoff: Math.max(1500, Math.min(5200, f * 5.5)), q: 0.8,
      gain: o.gain == null ? 0.24 : o.gain, attack: o.attack == null ? 0.03 : o.attack, release: 0.09,
      when: o.when, dur: o.dur === undefined ? null : o.dur,
    });
    if (o.dur === undefined || o.dur === null) voices.add(v);
    return v;
  }
  function stopAll() { voices.forEach((v) => { try { v.stop(); } catch (e) {} }); voices.clear(); }
  function release(v) { if (v) { v.stop(); voices.delete(v); } }
  /* buton „ține apăsat”: start() la apăsare, stop() la eliberare (pointer + tastatură) */
  function hold(el, start, stop) {
    let on = false;
    const down = (e) => { if (on) return; on = true; el.classList.add('on'); start(e); };
    const up = () => { if (!on) return; on = false; el.classList.remove('on'); stop(); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (err) {} down(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((n) => el.addEventListener(n, up));
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(e); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    S.onLeave(up);
    return el;
  }

  /* ================= mod de afișare: scris / real ================= */
  let mode = S.store.get('clarinet.mod', 'scris') === 'real' ? 'real' : 'scris';
  const shown = (m) => (mode === 'real' ? ro(m + TRANS) : ro(m));
  function modeSwitch(onChange) {
    const a = h('button.btn', { type: 'button' }, 'Note scrise'), b = h('button.btn', { type: 'button' }, 'Sunet real');
    const paint = () => { a.setAttribute('aria-pressed', mode === 'scris'); b.setAttribute('aria-pressed', mode === 'real'); };
    const set = (v) => { mode = v; S.store.set('clarinet.mod', v); paint(); onChange(); };
    a.onclick = () => set('scris'); b.onclick = () => set('real'); paint();
    return h('div.row.clarinet-switch', { role: 'group', 'aria-label': 'Afișare note' }, a, b);
  }

  /* ================= stiluri ================= */
  if (!document.getElementById('clarinet-style')) {
    document.head.append(h('style', { id: 'clarinet-style' }, `
.clarinet-dia { --clarinet-on: var(--brass); --clarinet-onink: var(--surface); line-height: 0; color: var(--ink); }
.stage .clarinet-dia { --clarinet-on: #e0a443; --clarinet-onink: #14201e; color: #d9e2dd; }
.clarinet-dia svg { width: 100%; height: auto; display: block; overflow: visible; }
.clarinet-body { fill: currentColor; opacity: .1; }
.clarinet-joint { stroke: currentColor; opacity: .35; stroke-width: 2; }
.clarinet-k .clarinet-shape { fill: transparent; stroke: currentColor; stroke-width: 2.5; }
.clarinet-k.clarinet-key .clarinet-shape { stroke-width: 2; opacity: .55; }
.clarinet-k text { font: 600 12px var(--font-body); fill: currentColor; text-anchor: middle; dominant-baseline: central; pointer-events: none; opacity: .8; }
.clarinet-k.on .clarinet-shape { fill: var(--clarinet-on); stroke: var(--clarinet-on); opacity: 1; }
.clarinet-k.on text { fill: var(--clarinet-onink); opacity: 1; }
.clarinet-k.prep .clarinet-shape { fill: var(--clarinet-on); fill-opacity: .28; stroke-dasharray: 4 3; opacity: 1; }
.clarinet-k.hit .clarinet-shape { stroke: var(--clarinet-on); stroke-width: 4; opacity: 1; }
.clarinet-dia.clarinet-mini .clarinet-k text, .clarinet-dia.clarinet-mini .clarinet-side { display: none; }
.clarinet-dia.clarinet-mini .clarinet-k.clarinet-key:not(.on):not(.prep) .clarinet-shape { opacity: .28; }
.clarinet-dia.clarinet-live .clarinet-k { cursor: pointer; touch-action: manipulation; }
.clarinet-dia.clarinet-live .clarinet-k:focus-visible { outline: none; }
.clarinet-dia.clarinet-live .clarinet-k:focus-visible .clarinet-shape { stroke: #fff; stroke-width: 4; }
.clarinet-side { font: 600 10px var(--font-body); fill: currentColor; opacity: .55; text-anchor: middle; letter-spacing: .06em; text-transform: uppercase; }
.clarinet-play { display: grid; grid-template-columns: 290px minmax(0, 1fr); gap: 24px; align-items: start; }
.clarinet-panel { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.clarinet-big { font: 800 clamp(2.2rem, 8vw, 3.4rem)/1 var(--font-display); color: #e0a443; }
.clarinet-big.clarinet-none { color: #9db0aa; font-size: 1.5rem; line-height: 1.2; }
.clarinet-blow { min-height: 56px; font-size: 1.05rem; flex: 1 1 160px; touch-action: none; user-select: none; -webkit-user-select: none; }
.clarinet-notes { display: flex; gap: 6px; padding-bottom: 6px; }
.clarinet-notes.clarinet-wrap { flex-wrap: wrap; }
.clarinet-nb { min-width: 52px; min-height: 48px; padding: 4px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.15; touch-action: none; user-select: none; -webkit-user-select: none; flex: 0 0 auto; }
.clarinet-nb small { font-weight: 500; opacity: .7; font-size: .72rem; }
.clarinet-nb.clarinet-cl { border-style: dashed; }
.clarinet-nb.cur { background: #e0a443 !important; border-color: #e0a443 !important; color: #14201e !important; }
.clarinet-board { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 18px; align-items: start; }
.clarinet-seq { display: flex; flex-wrap: wrap; gap: 5px; }
.clarinet-seq .clarinet-nb { min-width: 44px; min-height: 42px; }
.clarinet-seq .clarinet-long { min-width: 66px; }
.clarinet-seq .clarinet-short { min-width: 36px; }
.clarinet-bar { width: 1px; background: var(--stage-line); margin: 0 3px; }
.clarinet-cards { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); }
.clarinet-fc { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px; }
.clarinet-fc h4 { font-size: 1.15rem; }
.clarinet-fc .btn { align-self: start; margin-top: 4px; touch-action: none; }
.clarinet-quiz { display: grid; grid-template-columns: 140px minmax(0, 1fr); gap: 20px; align-items: start; }
.clarinet-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.clarinet-opts .btn { min-height: 52px; font-size: 1.05rem; }
.clarinet-opts .btn.clarinet-ok { background: #1f5d50 !important; border-color: #6fc3ac !important; color: #fff !important; }
.clarinet-opts .btn.clarinet-no { background: #5c2620 !important; border-color: #ef7d70 !important; color: #fff !important; }
.clarinet-score { display: flex; gap: 18px; flex-wrap: wrap; font-weight: 600; }
.clarinet-score b { color: #e0a443; font-size: 1.2rem; }
.clarinet-parts svg { width: 100%; height: auto; display: block; min-width: 460px; }
.clarinet-parts .clarinet-part { fill: #2c3d39; stroke: #9db0aa; stroke-width: 1.5; cursor: pointer; }
.clarinet-parts .clarinet-part.on { fill: #e0a443; stroke: #e0a443; }
.clarinet-parts .clarinet-ring { fill: #c9d3ce; pointer-events: none; }
.clarinet-breath { width: 120px; height: 120px; border-radius: 50%; border: 2px solid #e0a443; display: grid; place-items: center; margin: 6px auto; }
.clarinet-breath i { width: 100px; height: 100px; border-radius: 50%; background: #e0a443; opacity: .85; transform: scale(.3); display: block; }
.clarinet-eq { font: 700 1.25rem var(--font-display); }
.clarinet-eq b { color: #e0a443; }
.clarinet-steps { display: flex; flex-direction: column; gap: 8px; }
.clarinet-steps .btn { text-align: left; }
@media (max-width: 720px) {
  .clarinet-play { grid-template-columns: minmax(0, 1fr); }
  .clarinet-play > .clarinet-dia { max-width: 290px; width: 100%; margin: 0 auto; }
  .clarinet-board { grid-template-columns: 96px minmax(0, 1fr); gap: 12px; }
  .clarinet-quiz { grid-template-columns: 104px minmax(0, 1fr); gap: 12px; }
  .clarinet-quiz.clarinet-build { grid-template-columns: minmax(0, 1fr); }
  .clarinet-quiz.clarinet-build > .clarinet-dia { max-width: 280px; width: 100%; margin: 0 auto; }
}
`));
  }

  /* ================= diagrama de digitație (SVG generat din date) ================= */
  function diagram(set, o = {}) {
    let cur = new Set(set || []), prep = new Set(o.prep || []);
    const shape = (k) => (k.r ? `<circle class="clarinet-shape" cx="${k.x}" cy="${k.y}" r="${k.r}"/>` : `<ellipse class="clarinet-shape" cx="${k.x}" cy="${k.y}" rx="${k.rx}" ry="${k.ry}"/>`);
    const svg = `<svg viewBox="0 -2 240 500" role="img" aria-label="Diagramă de digitație">
<rect class="clarinet-body" x="106" y="0" width="28" height="18" rx="5"/>
<rect class="clarinet-body" x="90" y="14" width="60" height="438" rx="12"/>
<path class="clarinet-body" d="M90 448 L150 448 L174 494 L66 494 Z"/>
<line class="clarinet-joint" x1="90" y1="232" x2="150" y2="232"/>
<text class="clarinet-side" x="48" y="24">spate</text>
${KEYS.map((k) => `<g class="clarinet-k${k.r ? '' : ' clarinet-key'}" data-k="${k.id}"${o.live ? ` tabindex="0" role="button" aria-pressed="false" aria-label="${k.name}"` : ''}>${shape(k)}<text x="${k.x}" y="${k.y}">${k.lab}</text></g>`).join('')}
</svg>`;
    const el = h('div.clarinet-dia' + (o.mini ? '.clarinet-mini' : '') + (o.live ? '.clarinet-live' : ''), { html: svg });
    const gs = {}; el.querySelectorAll('[data-k]').forEach((g) => (gs[g.dataset.k] = g));
    const paint = () => ORDER.forEach((k) => {
      gs[k].classList.toggle('on', cur.has(k)); gs[k].classList.toggle('prep', !cur.has(k) && prep.has(k));
      if (o.live) gs[k].setAttribute('aria-pressed', cur.has(k));
    });
    paint();
    const api = {
      el, get: () => cur,
      set(s, p) { cur = new Set(s || []); prep = new Set(p || []); paint(); },
      mark(k) { ORDER.forEach((id) => gs[id].classList.toggle('hit', id === k)); },
    };
    if (o.live) {
      const tog = (g) => { const k = g.dataset.k; if (o.toggle === false) { if (o.onKey) o.onKey(k); return; } cur.has(k) ? cur.delete(k) : cur.add(k); paint(); if (o.onChange) o.onChange(cur, k); };
      el.addEventListener('pointerdown', (e) => { const g = e.target.closest('[data-k]'); if (g) { e.preventDefault(); tog(g); } });
      el.addEventListener('keydown', (e) => { const g = e.target.closest('[data-k]'); if (g && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); tog(g); } });
    }
    return api;
  }

  /* ================= panou: note + exercițiu redat, cu digitația evidențiată ================= */
  // o: {notes:[midi], seq:[{m,d,bar}], bpm, seqTitle, hint, prep:{midi:[keys]}}
  function board(o) {
    S.onLeave(stopAll);
    const start = (o.notes && o.notes[0]) || o.seq[0].m;
    const dia = diagram(FING[start], { mini: true, prep: o.prep && o.prep[start] });
    const big = h('div.clarinet-big'), sub = h('div.small.muted'), desc = h('div.small');
    const btns = {}, chips = [];
    let timers = [], playing = false, idx = -1;
    function show(m) {
      dia.set(FING[m], o.prep && o.prep[m]);
      big.textContent = shown(m);
      sub.textContent = mode === 'real' ? 'scris ' + full(m) : 'sună ' + full(m + TRANS);
      desc.textContent = 'Digitație: ' + describe(FING[m]) + (o.prep && o.prep[m] ? ' (punctat: degete pregătite)' : '');
      Object.keys(btns).forEach((k) => btns[k].classList.toggle('cur', +k === m));
    }
    function relabel() {
      Object.keys(btns).forEach((k) => (btns[k].firstChild.textContent = shown(+k)));
      chips.forEach((c) => (c.el.firstChild.textContent = shown(c.m)));
    }
    const noteRow = h('div.clarinet-notes.clarinet-wrap');
    (o.notes || []).forEach((m) => {
      let v = null;
      const b = h('button.btn.clarinet-nb' + (m >= 71 ? '.clarinet-cl' : ''), { type: 'button', 'aria-label': full(m) + ', ține apăsat' }, h('span', shown(m)), h('small', intl(m)));
      hold(b, () => { stopSeq(); show(m); v = tone(m); }, () => { release(v); v = null; });
      btns[m] = b; noteRow.append(b);
    });
    // secvență
    const seqRow = h('div.clarinet-seq');
    let bpm = o.bpm || 80;
    function mark(i) { idx = i; chips.forEach((c, j) => c.el.classList.toggle('cur', j === i)); if (i >= 0) show(o.seq[i].m); }
    function stopSeq() {
      timers.forEach(clearTimeout); timers = [];
      if (playing) { playing = false; stopAll(); playBtn.textContent = 'Redă'; playBtn.setAttribute('aria-pressed', 'false'); }
    }
    function play() {
      if (playing) { stopSeq(); return; }
      stopAll(); playing = true; playBtn.textContent = 'Oprește'; playBtn.setAttribute('aria-pressed', 'true');
      const spb = 60 / bpm, t0 = A.now() + 0.12; let t = 0;
      o.seq.forEach((n, i) => {
        const d = n.d || 1, v = tone(n.m, { when: t0 + t * spb, dur: d * spb * (o.legato ? 1 : 0.9) });
        voices.add(v);
        timers.push(setTimeout(() => mark(i), (t * spb + 0.12) * 1000));
        t += d;
      });
      timers.push(setTimeout(() => { playing = false; voices.clear(); playBtn.textContent = 'Redă'; playBtn.setAttribute('aria-pressed', 'false'); chips.forEach((c) => c.el.classList.remove('cur')); idx = -1; }, (t * spb + 0.2) * 1000));
    }
    const playBtn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: play }, 'Redă');
    const stepBtn = h('button.btn', { type: 'button', onclick: () => { stopSeq(); const i = (idx + 1) % o.seq.length; mark(i); tone(o.seq[i].m, { dur: 0.55 }); } }, 'Pas cu pas →');
    const bpmLab = h('span.num.small', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 40, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; bpmLab.textContent = bpm + ' BPM'; } });
    (o.seq || []).forEach((n, i) => {
      if (n.bar) seqRow.append(h('span.clarinet-bar'));
      const d = n.d || 1;
      const el = h('button.btn.clarinet-nb' + (d >= 2 ? '.clarinet-long' : d < 1 ? '.clarinet-short' : '') + (n.m >= 71 ? '.clarinet-cl' : ''), { type: 'button', onclick: () => { stopSeq(); mark(i); tone(n.m, { dur: 0.55 }); } }, h('span', shown(n.m)));
      chips.push({ el, m: n.m }); seqRow.append(el);
    });
    S.onLeave(stopSeq);
    const sw = modeSwitch(() => { relabel(); show(idx >= 0 ? o.seq[idx].m : curM()); });
    function curM() { const k = Object.keys(btns).find((k) => btns[k].classList.contains('cur')); return k ? +k : start; }
    const el = h('div.stage',
      h('div.clarinet-board', dia.el, h('div.clarinet-panel', h('div', big, sub), desc, sw)),
      o.notes && h('div.col', h('span.eyebrow', 'Ține apăsat pe o notă'), noteRow),
      o.seq && h('div.col', h('span.eyebrow', o.seqTitle || 'Exercițiu'), seqRow, h('div.row', playBtn, stepBtn, range, bpmLab)),
      o.hint && h('p.muted.small', o.hint));
    show(start);
    return el;
  }
  const seqOf = (str) => { // 'E4 D4:2 | C4' -> [{m,d,bar}]
    const out = []; let bar = false;
    str.split(/\s+/).forEach((tk) => { if (tk === '|') { bar = true; return; } const [n, d] = tk.split(':'); out.push({ m: S.music.midi(n), d: d ? +d : 1, bar }); bar = false; });
    return out;
  };

  /* ================= piese (domeniu public) ================= */
  const SONGS = [
    {
      id: 'oda', title: 'Odă bucuriei', by: 'L. van Beethoven (1824)', level: 'Ușor · Do4–Sol4', bpm: 96,
      about: 'Cinci note, toate cu mâna stângă: Do, Re, Mi, Fa, Sol. Rostește „tu” la fiecare notă și respiră după fiecare rând de patru măsuri.',
      seq: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:0.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:0.5 C4:2',
    },
    {
      id: 'frere', title: 'Frère Jacques (Frate Ioane)', by: 'cântec tradițional francez', level: 'Mediu · Sol3–La4', bpm: 100,
      about: 'Apare nota de gât La4 (arătătorul se rostogolește pe clapa La) și coborârea la Sol3 cu toate cele șase degete. La „ding-dang-dong” pregătește din timp mâna dreaptă.',
      seq: 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 | G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 | G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 | C4 G3 C4:2 | C4 G3 C4:2',
    },
    {
      id: 'clair', title: 'Au clair de la lune', by: 'cântec tradițional francez (sec. XVIII)', level: 'Avansat · peste prag, Sol4–Mi5', bpm: 88,
      about: 'Scrisă în registrul clarino (butoane punctate = cu clapa de registru). În partea a treia melodia coboară Re5–Do5–Si4–La4–Sol4: treci pragul în jos, de la Si4 (totul închis) la La4 (o singură clapă).',
      seq: 'C5 C5 C5 D5 | E5:2 D5:2 | C5 E5 D5 D5 | C5:4 | C5 C5 C5 D5 | E5:2 D5:2 | C5 E5 D5 D5 | C5:4 | D5 D5 D5 D5 | A4:2 A4:2 | D5 C5 B4 A4 | G4:4 | C5 C5 C5 D5 | E5:2 D5:2 | C5 E5 D5 D5 | C5:4',
    },
  ];
  const PREP_RH = ['4', '5', '6', 'LE'];   // mâna dreaptă pregătită la notele de gât

  /* ================= demo-uri pentru lecții ================= */
  function demoParts(el) {
    const PARTS = [
      { id: 'mus', n: 'Muștiuc', d: 'Piesa în care sufli. Pe fața lui plată (masa) se așază ancia. Dinții de sus se sprijină direct pe partea înclinată de deasupra.' },
      { id: 'anc', n: 'Ancie', d: 'Lamă subțire de trestie care vibrează și produce sunetul. Pentru început alege tăria 1½–2. Se umezește în gură 1–2 minute înainte de cântat și se păstrează în suportul ei.' },
      { id: 'lig', n: 'Ligatură', d: 'Colierul (metalic sau din piele) care ține ancia pe muștiuc. Se strânge ferm, dar fără forță: ancia trebuie să poată vibra.' },
      { id: 'but', n: 'Butoiaș', d: 'Tubul scurt dintre muștiuc și corp. Cu el se acordează: tras afară 1–2 mm, clarinetul sună mai jos.' },
      { id: 'sup', n: 'Corp superior', d: 'Partea mâinii STÂNGI: orificiul degetului mare și clapa de registru pe spate, trei orificii cu inele în față, clapele La și Sol♯ sus.' },
      { id: 'inf', n: 'Corp inferior', d: 'Partea mâinii DREPTE: trei orificii cu inele, clapele degetelor mici și suportul pentru degetul mare drept, care susține greutatea instrumentului.' },
      { id: 'pav', n: 'Pavilion', d: 'Pâlnia de la capăt. Rotunjește sunetul notelor celor mai grave (Mi și Fa) și al celor din registrul clarino care folosesc toate degetele.' },
    ];
    const box = h('div.clarinet-parts.scroll-x', { html: `<svg viewBox="0 0 600 96" role="img" aria-label="Părțile clarinetului">
<path class="clarinet-part" data-p="mus" d="M6 52 L80 34 L96 34 L96 62 L6 62 Z"/>
<rect class="clarinet-part" data-p="anc" x="4" y="64" width="78" height="6" rx="2"/>
<rect class="clarinet-part" data-p="lig" x="42" y="30" width="26" height="44" rx="4"/>
<rect class="clarinet-part" data-p="but" x="98" y="28" width="52" height="40" rx="6"/>
<rect class="clarinet-part" data-p="sup" x="152" y="32" width="180" height="32" rx="4"/>
<rect class="clarinet-part" data-p="inf" x="334" y="32" width="190" height="32" rx="4"/>
<path class="clarinet-part" data-p="pav" d="M526 32 L560 30 L596 10 L596 86 L560 66 L526 64 Z"/>
${[190, 230, 270, 372, 412, 452].map((x) => `<circle class="clarinet-ring" cx="${x}" cy="48" r="7"/>`).join('')}
</svg>` });
    const title = h('h3'), text = h('p');
    const chips = h('div.row');
    const pick = (id) => {
      const p = PARTS.find((x) => x.id === id); title.textContent = p.n; text.textContent = p.d;
      box.querySelectorAll('[data-p]').forEach((n) => n.classList.toggle('on', n.dataset.p === id));
      [...chips.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === id));
    };
    PARTS.forEach((p) => chips.append(h('button.btn', { type: 'button', 'data-p': p.id, onclick: () => pick(p.id) }, p.n)));
    box.addEventListener('click', (e) => { const n = e.target.closest('[data-p]'); if (n) pick(n.dataset.p); });
    el.append(h('div.stage', h('span.eyebrow', 'Atinge o parte'), box, chips, h('div.col', { style: { gap: '4px', minHeight: '5.5em' } }, title, text)));
    pick('mus');
  }

  function demoBreath(el) {
    const dot = h('i'), lab = h('div.clarinet-eq', 'Inspiră 4 · suflă 8');
    let timer = null, t = 0;
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false' }, 'Pornește exercițiul');
    const stop = () => { clearInterval(timer); timer = null; dot.style.transition = 'transform .3s'; dot.style.transform = 'scale(.3)'; btn.textContent = 'Pornește exercițiul'; btn.setAttribute('aria-pressed', 'false'); lab.textContent = 'Inspiră 4 · suflă 8'; };
    const tick = () => {
      const p = t % 12;
      if (p === 0) { dot.style.transition = 'transform 4s linear'; dot.style.transform = 'scale(1)'; }
      if (p === 4) { dot.style.transition = 'transform 8s linear'; dot.style.transform = 'scale(.3)'; }
      lab.textContent = p < 4 ? 'Inspiră pe gură… ' + (p + 1) : 'Suflă „tuuu”… ' + (p - 3);
      t++;
    };
    btn.onclick = () => { if (timer) { stop(); return; } t = 0; btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); tick(); timer = setInterval(tick, 1000); };
    S.onLeave(() => { clearInterval(timer); timer = null; });
    el.append(h('div.stage', h('span.eyebrow', 'Respirație: 4 timpi inspiri, 8 timpi sufli'), h('div.clarinet-breath', dot), h('div', { style: { textAlign: 'center' } }, lab), h('div.row', { style: { justifyContent: 'center' } }, btn),
      h('p.muted.small', 'Inspiră adânc, jos, „în burtă” (umerii nu se ridică). La expirație imaginează-ți că aburești un geam îndepărtat cu un fir de aer subțire, rece și constant.')));
  }

  function demoFirst(el) {
    S.onLeave(stopAll);
    let v = null, v2 = null;
    const b1 = hold(h('button.btn.clarinet-blow', { type: 'button' }, 'Ține apăsat: muștiuc + butoiaș'), () => { v = tone(80, { asWritten: false }); }, () => { release(v); v = null; });
    const b2 = hold(h('button.btn.primary.clarinet-blow', { type: 'button' }, 'Ține apăsat: Sol4 deschis'), () => { v2 = tone(67); }, () => { release(v2); v2 = null; });
    const dia = diagram(FING[67], { mini: true });
    el.append(h('div.stage', h('div.clarinet-board', dia.el, h('div.clarinet-panel',
      h('div', h('div.clarinet-big', 'Sol4'), h('div.small.muted', 'scris Sol4 (G4) · sună Fa4 (F4) · niciun deget')),
      h('div.row', b1, b2),
      h('p.muted.small', 'Doar cu muștiucul și butoiașul, o ambușură corectă dă un sunet înalt și stabil, în jur de Fa♯5 real. Dacă sunetul tău e mai jos, strânge puțin colțurile gurii și suflă mai repede. Apoi montează tot clarinetul și cântă Sol deschis: ține-l 4–8 timpi, cât mai drept.')))));
  }

  function demoHands(el) {
    const info = h('p', 'Atinge o clapă sau un orificiu ca să vezi ce deget îl acționează.'), title = h('h3', 'Cine apasă ce?');
    const dia = diagram([], { live: true, toggle: false, onKey: (k) => { dia.mark(k); title.textContent = KEY[k].name; info.textContent = 'Se acționează cu: ' + KEY[k].finger + '.'; } });
    el.append(h('div.stage', h('div.clarinet-play', dia.el, h('div.clarinet-panel', h('span.eyebrow', 'Harta degetelor'), title, info,
      h('p.muted.small', 'Schema e desenată din față, cu muștiucul sus. Degetul mare stâng lucrează pe SPATELE instrumentului (desenat aici în stânga): acoperă orificiul T și, cu vârful, atinge clapa de registru. Degetul mare drept nu apasă nimic – stă sub suport și ține clarinetul.'),
      h('p.muted.small', 'Notația folosită peste tot: T = degetul mare, R = clapa de registru, 1 2 3 = arătător, mijlociu, inelar; bara „|” desparte mâna stângă de cea dreaptă. Exemplu: T 1 2 3 | 1 2 = La3.')))));
  }

  function demoTongue(el) {
    S.onLeave(stopAll);
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; stopAll(); };
    S.onLeave(stop);
    const out = h('p.muted.small', 'Ascultă cele trei variante și compară începutul fiecărei note.');
    const run = (kind) => {
      stop(); const t0 = A.now() + 0.08, spb = 0.6;
      if (kind === 'legato') { voices.add(tone(67, { when: t0, dur: spb * 4 })); out.textContent = 'Un singur suflu lung, fără limbă: o notă de patru timpi.'; }
      if (kind === 'tu') { for (let i = 0; i < 4; i++) { voices.add(tone(67, { when: t0 + i * spb, dur: spb * 0.86, attack: 0.012 })); A.noise({ when: t0 + i * spb, dur: 0.03, gain: 0.05, filter: 'bandpass', freq: 2500 }); } out.textContent = '„tu-tu-tu-tu”: aerul curge continuu, limba doar atinge vârful anciei și întrerupe vibrația o clipă. Început curat, precis.'; }
      if (kind === 'ha') { for (let i = 0; i < 4; i++) voices.add(tone(67, { when: t0 + i * spb, dur: spb * 0.6, attack: 0.16, gain: 0.2 })); out.textContent = '„ha-ha-ha-ha” (greșit): notele sunt pornite din aer, fără limbă. Începutul e moale, întârziat și obosești repede.'; }
      if (kind === 'ex') { [60, 60, 62, 62, 64, 64, 62, 62, 60, 60, 60, 60].forEach((m, i) => voices.add(tone(m, { when: t0 + i * 0.5, dur: i > 7 ? 0.45 : 0.43, attack: 0.012 }))); out.textContent = 'Exercițiu: Do Do | Re Re | Mi Mi | Re Re | Do Do Do Do – fiecare notă cu „tu”, pe un singur suflu.'; }
    };
    el.append(h('div.stage', h('span.eyebrow', 'Compară atacurile pe Sol4'),
      h('div.row', h('button.btn', { type: 'button', onclick: () => run('legato') }, 'Fără limbă (o notă lungă)'), h('button.btn.primary', { type: 'button', onclick: () => run('tu') }, 'Cu limba: „tu-tu-tu-tu”'), h('button.btn', { type: 'button', onclick: () => run('ha') }, 'Din aer: „ha-ha” (greșit)'), h('button.btn', { type: 'button', onclick: () => run('ex') }, 'Exercițiu Do–Re–Mi')),
      out, h('span.eyebrow', 'Exersează cu metronomul: patru „tu” pe măsură'), S.ui.metronome({ bpm: 72, beats: 4 })));
  }

  function demoRegister(el) {
    S.onLeave(stopAll);
    let low = 52, reg = false, v = null, blowing = false;
    const dia = diagram(FING[52], { mini: true });
    const eq = h('div.clarinet-eq'), sub = h('p.muted.small');
    const row = h('div.clarinet-notes');
    const regBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { reg = !reg; paint(); } }, 'Clapa de registru');
    const cur = () => (reg ? low + 19 : low);
    function paint() {
      dia.set(FING[cur()]); regBtn.setAttribute('aria-pressed', reg);
      eq.innerHTML = reg ? ro(low) + ' + clapa de registru = <b>' + ro(low + 19) + '</b>' : '<b>' + ro(low) + '</b> – fără clapa de registru';
      sub.textContent = reg ? 'O duodecimă mai sus (19 semitonuri = octavă + cvintă perfectă). Digitația rămâne aceeași; se adaugă doar vârful degetului mare pe clapă.' : 'Apasă „Clapa de registru” și ascultă saltul. Sună real: ' + ro(low + TRANS) + '.';
      [...row.children].forEach((b) => b.classList.toggle('cur', +b.dataset.m === low));
      if (blowing && v) v.setFreq(S.music.freq(cur() + TRANS), 0.012);
    }
    for (let m = 52; m <= 65; m++) row.append(h('button.btn.clarinet-nb', { type: 'button', 'data-m': m, onclick: () => { low = m; paint(); if (!blowing) tone(cur(), { dur: 0.5 }); } }, h('span', ro(m)), h('small', '→ ' + ro(m + 19))));
    const blow = hold(h('button.btn.primary.clarinet-blow', { type: 'button' }, 'Ține apăsat ca să sufli'), () => { blowing = true; v = tone(cur()); }, () => { blowing = false; release(v); v = null; });
    const both = h('button.btn', { type: 'button', onclick: () => { stopAll(); const t = A.now() + 0.08; voices.add(tone(low, { when: t, dur: 0.8 })); voices.add(tone(low + 19, { when: t + 0.85, dur: 0.9 })); } }, 'Ascultă jos → sus');
    el.append(h('div.stage', h('div.clarinet-board', dia.el, h('div.clarinet-panel', eq, sub, h('div.row', regBtn, both), h('div.row', blow))),
      h('span.eyebrow', 'Alege nota gravă'), h('div.scroll-x', row)));
    paint();
  }

  function demoBreak(el) {
    S.onLeave(stopAll);
    const prep = { 69: PREP_RH, 70: PREP_RH, 67: PREP_RH };
    const steps = [
      { t: '1. Duodecime: Mi3 → Si4, Fa3 → Do5, Sol3 → Re5', s: 'E3:2 B4:2 | F3:2 C5:2 | G3:2 D5:2', h: 'Degetele nu se mișcă deloc: doar vârful degetului mare atinge clapa de registru. Așa afli cum „se simt” Si4 și Do5.' },
      { t: '2. La4 cu mâna dreaptă pregătită → Si4', s: 'A4:2 B4:2 | A4:2 B4:2 | A4 B4 A4 B4 | A4:2 B4:2', h: 'La La4 ține deja jos degetele mâinii drepte și degetul mic (punctat în diagramă) – nota nu se schimbă. Rămân de mișcat doar degetul mare și mâna stângă.' },
      { t: '3. Sol4 – La4 – Si4 – Do5 și înapoi', s: 'G4 A4 B4 C5 | B4 A4 G4:2 | G4 A4 B4 C5 | D5 C5 B4:2', h: 'Aer continuu, ca pentru o singură notă lungă. Dacă Si4 nu iese, verifică inelarele: un orificiu acoperit pe jumătate e cauza cea mai frecventă.' },
      { t: '4. Si♭4 → Si4 (semitonul cel mai greu)', s: 'A#4:2 B4:2 | A#4:2 B4:2 | A4 A#4 B4 C5 | B4:4', h: 'La Si♭4 degetul mare apasă doar clapa de registru; la Si4 se culcă și peste orificiu, fără să părăsească clapa.' },
    ];
    const host = h('div.col'), list = h('div.clarinet-steps');
    const open = (i) => {
      stopAll(); [...list.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
      host.replaceChildren(board({ seq: seqOf(steps[i].s), bpm: 66, legato: true, seqTitle: 'Redă rar, apoi cântă odată cu el', hint: steps[i].h, prep }));
    };
    steps.forEach((s, i) => list.append(h('button.btn', { type: 'button', onclick: () => open(i) }, s.t)));
    el.append(list, host); open(1);
  }

  function demoTranspose(el) {
    S.onLeave(stopAll);
    const sel = h('select.input', { 'aria-label': 'Nota scrisă' });
    for (let m = LO; m <= HI; m++) sel.append(h('option', { value: m, selected: m === 60 }, full(m)));
    const eq = h('div.clarinet-eq'), sub = h('p.muted.small');
    const paint = () => { const m = +sel.value; eq.innerHTML = 'Scris ' + ro(m) + ' → sună <b>' + ro(m + TRANS) + '</b>'; sub.textContent = 'Invers: ca să sune ' + ro(m) + ' (de exemplu, ca să cânți la unison cu un pian care cântă ' + ro(m) + '), citești și digitezi ' + ro(m + 2) + '.'; };
    sel.onchange = paint;
    let v1 = null, v2 = null;
    const b1 = hold(h('button.btn.primary.clarinet-blow', { type: 'button' }, 'Clarinetul (sunet real)'), () => { v1 = tone(+sel.value); }, () => { release(v1); v1 = null; });
    const b2 = hold(h('button.btn.clarinet-blow', { type: 'button' }, 'Aceeași notă scrisă, la pian'), () => { v2 = A.tone(S.music.freq(+sel.value), { type: 'triangle', dur: null, gain: 0.22, attack: 0.005, decay: 0.6, sustain: 0.35, release: 0.2 }); voices.add(v2); }, () => { release(v2); v2 = null; });
    const rows = [['Do major', 'Re major (2 diezi)'], ['Fa major', 'Sol major (1 diez)'], ['Si♭ major', 'Do major (fără alterații)'], ['Mi♭ major', 'Fa major (1 bemol)'], ['Sol major', 'La major (3 diezi)']];
    el.append(h('div.stage', h('span.eyebrow', 'Convertor scris → real'), h('label.field', 'Nota scrisă în partitura de clarinet', sel), eq, sub, h('div.row', b1, b2),
      h('p.muted.small', 'Ține apăsat pe rând cele două butoane: clarinetul sună cu un ton mai jos decât pianul care citește aceeași notă.')),
    h('div.card', h('h3', 'Tonalități: ce citește clarinetistul'), h('div.prose', { html: '<table><tr><th>Orchestra / pianul cântă în</th><th>Clarinetul în Si♭ citește în</th></tr>' + rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</table><p class="small muted">Regula: urci tonalitatea cu un ton – adică adaugi doi diezi (sau scoți doi bemoli).</p>' })));
    paint();
  }

  const songBoard = (id, extra) => { const s = SONGS.find((x) => x.id === id); return board(Object.assign({ seq: seqOf(s.seq), bpm: s.bpm, seqTitle: s.title + ' – ' + s.by, hint: s.about }, extra || {})); };

  /* ================= lecții ================= */
  const lessons = [
    {
      id: 'parti', title: 'Părțile clarinetului și montarea', level: 1, minutes: 10,
      html: `<p>Clarinetul în Si♭ se păstrează demontat în cinci piese: <strong>muștiuc, butoiaș, corp superior, corp inferior și pavilion</strong>. Sunetul îl face <strong>ancia</strong> – o lamă de trestie prinsă pe muștiuc cu <strong>ligatura</strong>.</p>
<ol><li><strong>Unge dopurile de plută</strong> cu puțină vaselină specială dacă îmbinările merg greu. Nu forța niciodată.</li>
<li><strong>Pavilionul pe corpul inferior</strong>, cu o mișcare ușoară de răsucire.</li>
<li><strong>Corpul superior pe cel inferior</strong>: ține corpul superior în mâna stângă și apasă inelul orificiului 2 – așa se ridică pârghia de legătură („podul”) și nu se îndoaie. Aliniază cele două jumătăți ale podului.</li>
<li><strong>Butoiașul</strong>, cu capătul mai larg spre corp, apoi <strong>muștiucul</strong>, cu partea plată în linie cu clapa de registru (spre tine).</li>
<li><strong>Ancia</strong>: umezește-o 1–2 minute în gură. Pune întâi ligatura lejer pe muștiuc, strecoară ancia pe sub ea, cu fața plată pe masa muștiucului. Vârful anciei stă aproape la același nivel cu vârful muștiucului: se vede doar un fir negru cât un fir de păr. Strânge șuruburile ferm, fără forță.</li></ol>
<p class="note">După cântat: scoate ancia și pune-o în suport, trece șomoiogul (cârpa cu șnur) prin tub ca să-l usuci și demontează în ordine inversă. Ancia e fragilă – nu o atinge la vârf.</p>`,
      demo: demoParts,
    },
    {
      id: 'ambusura', title: 'Ambușura și respirația', level: 1, minutes: 8,
      html: `<p><strong>Ambușura</strong> este felul în care buzele și fața țin muștiucul. De ea depinde aproape tot sunetul.</p>
<ul><li><strong>Buza de jos</strong> acoperă ușor dinții de jos, ca o pernuță pe care se sprijină ancia.</li>
<li><strong>Dinții de sus</strong> stau direct pe muștiuc, la aproximativ 1 cm de vârf.</li>
<li><strong>Colțurile gurii</strong> strâng spre muștiuc, ca atunci când spui „iu”. Buzele închid ca un elastic, din toate părțile.</li>
<li><strong>Bărbia</strong> rămâne întinsă și plată, îndreptată în jos. <strong>Obrajii nu se umflă.</strong></li>
<li>Clarinetul face un unghi de 30–40° cu corpul; capul stă drept, instrumentul vine la gură, nu invers.</li></ul>
<p>Prea puțin muștiuc în gură dă un sunet mic și înăbușit; prea mult dă chițăituri. Dacă mușcă buza de jos, strângi prea tare cu falca: strânge cu colțurile gurii, nu cu dinții.</p>
<p>Aerul vine din <strong>respirația adâncă</strong>: inspiri pe la colțurile gurii, fără să ridici umerii, și sufli un fir de aer rapid și constant.</p>`,
      demo: demoBreath,
    },
    {
      id: 'primul-sunet', title: 'Primul sunet', level: 1, minutes: 8,
      html: `<p>Începe doar cu <strong>muștiucul și butoiașul</strong>. Formează ambușura, inspiră și suflă hotărât, ca și cum ai spune „tuuu”. Ar trebui să iasă un sunet înalt, drept și puternic. Ține-l 4 timpi, de mai multe ori.</p>
<ul><li><strong>Iese doar aer?</strong> Ia puțin mai mult muștiuc în gură sau strânge mai puțin.</li>
<li><strong>Chițăie?</strong> Ai prea mult muștiuc în gură, obrajii umflați sau ancia e prea uscată ori ciobită.</li>
<li><strong>Sunetul e jos și tremurat?</strong> Colțurile gurii sunt moi și aerul prea lent.</li></ul>
<p>Apoi montează clarinetul întreg și cântă prima notă: <strong>Sol4 deschis</strong> – niciun deget pe orificii. Mâna dreaptă ține instrumentul cu degetul mare sub suport, mâna stângă îl echilibrează fără să acopere nimic.</p>
<p class="note">Clarinetul în Si♭ este instrument transpozitor: nota scrisă Sol sună, de fapt, Fa. Deocamdată gândește doar în note scrise – despre transpoziție vorbim într-o lecție separată.</p>`,
      demo: demoFirst,
    },
    {
      id: 'maini', title: 'Poziția mâinilor', level: 1, minutes: 6,
      html: `<p><strong>Mâna stângă sus, mâna dreaptă jos</strong> – mereu, inclusiv pentru stângaci.</p>
<ul><li><strong>Degetul mare drept</strong> stă sub suportul de pe spatele corpului inferior, cam în dreptul unghiei. El poartă greutatea.</li>
<li><strong>Degetul mare stâng</strong> acoperă orificiul din spate, așezat oblic (cam ca limba ceasului la ora 2), astfel încât vârful lui să ajungă la clapa de registru doar printr-o mică înclinare.</li>
<li><strong>Arătătorul, mijlociul și inelarul</strong> fiecărei mâini stau deasupra celor trei orificii, <strong>rotunjite</strong>, ca și cum ai ține o minge mică. Orificiul se acoperă cu pernuța degetului, nu cu vârful.</li>
<li><strong>Degetele mici</strong> plutesc deasupra clapelor lor, gata de lucru.</li>
<li>Degetele ridicate rămân aproape, la 1–2 cm deasupra orificiilor. Încheieturile sunt drepte, umerii relaxați.</li></ul>
<p>Un orificiu acoperit pe jumătate dă chițăituri sau nu lasă nota să iasă. După ce apeși ferm, uită-te la pernuțele degetelor: trebuie să vezi un cerc întreg imprimat.</p>`,
      demo: demoHands,
    },
    {
      id: 'mi-re-do', title: 'Primele note: Mi, Re, Do', level: 1, minutes: 10,
      html: `<p>Trei note cu mâna stângă, adăugând câte un deget:</p>
<table><tr><th>Nota scrisă</th><th>Digitație</th></tr>
<tr><td>Mi4 (E4)</td><td>T 1 – degetul mare + arătătorul</td></tr>
<tr><td>Re4 (D4)</td><td>T 1 2 – se adaugă mijlociul</td></tr>
<tr><td>Do4 (C4)</td><td>T 1 2 3 – se adaugă inelarul</td></tr></table>
<p>Cu cât închizi mai multe orificii, cu atât tubul „se lungește” și nota coboară. Ține fiecare notă 4 timpi, apoi leagă-le: Mi–Re–Do, Do–Re–Mi.</p>
<p class="note">Do4 este prima notă care cere inelarul – cel mai leneș deget. Dacă Do sună înăbușit sau sare în sus, inelarul nu acoperă complet orificiul 3.</p>`,
      demo(el) { el.append(board({ notes: [64, 62, 60], seq: seqOf('E4 D4 C4:2 | E4 D4 C4:2 | C4:0.5 C4:0.5 C4:0.5 C4:0.5 D4:0.5 D4:0.5 D4:0.5 D4:0.5 | E4 D4 C4:2'), bpm: 80, seqTitle: 'Cântecel pe trei note (Chifle calde)' })); },
    },
    {
      id: 'fa-sol', title: 'Fa și Sol: cinci note la rând', level: 1, minutes: 8,
      html: `<p>Urcăm de la Mi ridicând degete:</p>
<table><tr><th>Nota scrisă</th><th>Digitație</th></tr>
<tr><td>Fa4 (F4)</td><td>T – doar degetul mare stâng</td></tr>
<tr><td>Sol4 (G4)</td><td>deschis – niciun deget</td></tr></table>
<p>Acum ai cinci note consecutive: <strong>Do – Re – Mi – Fa – Sol</strong>. La Fa și Sol clarinetul e ținut doar de degetul mare drept și de gură, așa că tinde să se clatine: sprijină-l bine pe degetul mare drept și ține degetele stângi aproape de orificiile lor, nu „în aer”.</p>
<p>Când cobori de la Sol la Fa, degetul mare stâng aterizează exact pe orificiu, fără să atingă clapa de registru.</p>`,
      demo(el) { el.append(board({ notes: [60, 62, 64, 65, 67], seq: seqOf('C4 D4 E4 F4 | G4:2 G4:2 | G4 F4 E4 D4 | C4:2 C4:2 | C4 E4 D4 F4 | E4 G4 F4 D4 | C4:4'), bpm: 84, seqTitle: 'Exercițiu pe cinci note' })); },
    },
    {
      id: 'grav', title: 'Registrul grav: de la Si♭3 până la Mi3', level: 1, minutes: 12,
      html: `<p>De la Do4 în jos intră în joc <strong>mâna dreaptă</strong>. Mâna stângă rămâne complet închisă (T 1 2 3):</p>
<table><tr><th>Nota scrisă</th><th>Mâna dreaptă</th></tr>
<tr><td>Si♭3 (B♭3)</td><td>1 – arătătorul</td></tr>
<tr><td>Si3 (B3)</td><td>doar 2 – mijlociul (arătătorul ridicat)</td></tr>
<tr><td>La3 (A3)</td><td>1 2</td></tr>
<tr><td>Sol3 (G3)</td><td>1 2 3</td></tr>
<tr><td>Fa3 (F3)</td><td>1 2 3 + clapa Fa/Do cu degetul mic drept</td></tr>
<tr><td>Mi3 (E3)</td><td>1 2 3 + clapa Mi/Si cu degetul mic stâng</td></tr></table>
<p>Atenție la surpriza clarinetului: T 1 2 3 | 1 dă <strong>Si♭</strong>, nu Si. Si natural se ia „în furculiță”, cu mijlociul drept.</p>
<p>Acesta este registrul <strong>chalumeau</strong>: cald, întunecat, tipic clarinetului. Notele grave cer aer mult și lent și <em>toate</em> orificiile bine închise – o singură scăpare și nota nu mai iese. Clapele Fa și Mi există în dublu exemplar (stânga și dreapta), ca să poți alterna degetele mici; aici învățăm varianta de bază.</p>`,
      demo(el) { el.append(board({ notes: [60, 59, 58, 57, 55, 53, 52], seq: seqOf('C4:2 A3:2 | G3:2 F3:2 | E3:4 | E3 F3 G3 A3 | A#3:2 C4:2 | C4 B3 A3 G3 | F3:2 E3:2'), bpm: 72, seqTitle: 'Coborâre în registrul grav' })); },
    },
    {
      id: 'limba', title: 'Atacul cu limba', level: 1, minutes: 8,
      html: `<p>Notele nu se pornesc cu câte un suflu fiecare, ci cu <strong>limba</strong>. Aerul curge neîntrerupt, iar limba lucrează ca un robinet.</p>
<ul><li>Vârful limbii atinge ușor <strong>vârful anciei</strong> (puțin sub margine) și oprește vibrația.</li>
<li>Când retragi limba – ca la silaba <strong>„tu”</strong> sau, mai moale, „du” – ancia pornește instantaneu.</li>
<li>Presiunea aerului există <em>înainte</em> de atac: întâi sufli „în spatele limbii”, apoi dai drumul.</li>
<li>Falca și buzele nu se mișcă. Dacă bărbia saltă la fiecare notă, limba face un drum prea lung.</li></ul>
<p>Exersează pe Sol deschis: patru „tu” pe un singur suflu, apoi pe Do–Re–Mi. Mai târziu vei întâlni și <strong>legato</strong> (arcul de deasupra notelor): doar prima notă e atacată cu limba, restul se schimbă numai din degete.</p>`,
      demo: demoTongue,
    },
    {
      id: 'prima-piesa', title: 'Prima piesă: Odă bucuriei', level: 1, minutes: 12,
      html: `<p>Cu cele cinci note Do–Sol poți cânta deja tema din finalul Simfoniei a IX-a de <strong>Beethoven</strong> (1824, domeniu public). Începe pe Mi4.</p>
<ol><li>Ascultă melodia și urmărește digitația care se schimbă în diagramă.</li>
<li>Mergi „pas cu pas” și digitează fiecare notă pe clarinet, fără să sufli.</li>
<li>Cântă rar (60–70 BPM), cu „tu” la fiecare notă. Respiră după măsura a patra.</li>
<li>Crește tempoul abia când iese curat de trei ori la rând.</li></ol>
<p class="note">Ritmul de la sfârșitul fiecărui rând: o notă lungă cu punct (un timp și jumătate), una scurtă (jumătate de timp), apoi o notă de doi timpi.</p>`,
      demo(el) { el.append(songBoard('oda')); },
    },
    {
      id: 'gat', title: 'Notele „de gât”: Sol♯, La și Si♭', level: 2, minutes: 10,
      html: `<p>Deasupra lui Sol deschis urmează trei note luate cu clapele mici din partea de sus a instrumentului – „gâtul” clarinetului:</p>
<table><tr><th>Nota scrisă</th><th>Digitație</th></tr>
<tr><td>Sol♯4 (G♯4)</td><td>clapa Sol♯, cu partea laterală a arătătorului stâng</td></tr>
<tr><td>La4 (A4)</td><td>clapa La, cu marginea arătătorului stâng</td></tr>
<tr><td>Si♭4 (B♭4)</td><td>clapa La + clapa de registru (vârful degetului mare, <em>fără</em> să acopere orificiul)</td></tr></table>
<p><strong>Arătătorul se rostogolește</strong> de pe orificiul 1 pe clapa La, fără să se ridice și fără să sară. Exersează Mi4–La4 și Fa4–La4 până când mișcarea e mică și sigură.</p>
<p>Notele de gât folosesc un tub foarte scurt, așa că sună mai palid și mai „aerat” decât restul. Două remedii: aer mai rapid și <strong>mâna dreaptă lăsată jos</strong> pe orificiile ei (în diagramă, punctat). Înălțimea nu se schimbă, dar sunetul se rotunjește – și ești pregătit pentru lecția despre prag.</p>`,
      demo(el) { el.append(board({ notes: [67, 68, 69, 70], seq: seqOf('G4 A4 G4 A4 | E4 A4 E4 A4 | F4 A4 G4 A4 | A#4:2 A4:2 | G4 A4 A#4 A4 | G4:4'), bpm: 72, seqTitle: 'Rostogolirea arătătorului', prep: { 67: PREP_RH, 68: PREP_RH, 69: PREP_RH, 70: PREP_RH } })); },
    },
    {
      id: 'gama-fa', title: 'Gama Fa major (scris)', level: 2, minutes: 10,
      html: `<p>Prima gamă întreagă stă comod în registrul grav: <strong>Fa3 – Sol3 – La3 – Si♭3 – Do4 – Re4 – Mi4 – Fa4</strong>. Are un bemol la cheie: <strong>Si♭</strong>.</p>
<p>Pornești cu toate degetele plus degetul mic drept pe clapa Fa și ridici câte un deget, de jos în sus. Si♭3 este digitația „naturală” T 1 2 3 | 1, deci gama curge fără nicio furculiță.</p>
<ul><li>Cântă gama în note de doi timpi, apoi de un timp, urcând și coborând pe un singur suflu.</li>
<li>Variază articulația: toate cu limba; apoi două legate, două atacate.</li>
<li>Arpegiul Fa – La – Do – Fa te obișnuiește să ridici mai multe degete deodată.</li></ul>
<p class="small muted">Sunet real: fiind scrisă în Fa major, gama sună în Mi♭ major.</p>`,
      demo(el) { el.append(board({ seq: seqOf('F3 G3 A3 A#3 | C4 D4 E4 F4 | F4 E4 D4 C4 | A#3 A3 G3 F3 | F3 A3 C4 F4 | C4 A3 F3:2'), bpm: 76, seqTitle: 'Fa major – urcare, coborâre, arpegiu' })); },
    },
    {
      id: 'gama-sol', title: 'Gama Sol major (scris)', level: 2, minutes: 10,
      html: `<p><strong>Sol3 – La3 – Si3 – Do4 – Re4 – Mi4 – Fa♯4 – Sol4</strong>, cu un diez la cheie: <strong>Fa♯</strong>. Două digitații noi cer atenție:</p>
<ul><li><strong>Si3 natural</strong>: T 1 2 3 | – 2 – (doar mijlociul drept). De la La3 la Si3 ridici arătătorul și inelarul drept și lași mijlociul.</li>
<li><strong>Fa♯4</strong>: doar arătătorul stâng pe orificiul 1, <em>fără degetul mare</em>. De la Mi4 (T 1) ridici degetul mare; apoi, pentru Sol4, ridici și arătătorul.</li></ul>
<p>La Fa♯4 instrumentul e ținut doar de un deget, de degetul mare drept și de gură – ține-l stabil. Degetul mare stâng rămâne la câțiva milimetri de orificiul lui.</p>
<p class="small muted">Sunet real: Fa major.</p>`,
      demo(el) { el.append(board({ notes: [59, 66], seq: seqOf('G3 A3 B3 C4 | D4 E4 F#4 G4 | G4 F#4 E4 D4 | C4 B3 A3 G3 | G3 B3 D4 G4 | D4 B3 G3:2'), bpm: 76, seqTitle: 'Sol major – urcare, coborâre, arpegiu' })); },
    },
    {
      id: 'transpozitia', title: 'Transpoziția: scris și real', level: 2, minutes: 8,
      html: `<p>Clarinetul obișnuit este <strong>în Si♭</strong>: când citești și digitezi <strong>Do</strong>, se aude <strong>Si♭</strong> – cu un ton (o secundă mare) mai jos. Toate notele se mută la fel.</p>
<ul><li>Scris <strong>Do</strong> → sună <strong>Si♭</strong>. Scris <strong>Re</strong> → sună <strong>Do</strong>. Scris <strong>Si</strong> → sună <strong>La</strong> (nota de acord a orchestrei).</li>
<li>Ca să suni la fel ca un pian, un flaut sau o vioară, citești cu <strong>un ton mai sus</strong> decât ei.</li>
<li>Partiturile „pentru clarinet în Si♭” sunt deja transpuse – cânți ce scrie.</li></ul>
<p>De ce atâta complicație? Familia clarinetelor are mai multe mărimi (în La, în Mi♭, clarinet bas…). Datorită transpoziției, <strong>aceeași notă scrisă are aceeași digitație pe toate</strong>; doar sunetul diferă.</p>
<p class="note">Acordarea: cânți Si4 scris (sau Do5) și compari cu La (respectiv Si♭) al acordorului. Prea sus? Tragi butoiașul 1–2 mm. Prea jos? Îl împingi la loc și verifici ambușura.</p>`,
      demo: demoTranspose,
    },
    {
      id: 'registru', title: 'Clapa de registru și duodecima', level: 2, minutes: 10,
      html: `<p>La flaut sau saxofon, clapa de octavă urcă nota cu o octavă. Clarinetul e altfel: <strong>clapa de registru o urcă cu o duodecimă</strong> – o octavă plus o cvintă (19 semitonuri).</p>
<p>Motivul e fizic: tubul cilindric închis la un capăt de ancie favorizează doar <strong>armonicele impare</strong>. Prima treaptă disponibilă după sunetul fundamental este armonica a 3-a, adică duodecima. De aici vine și timbrul „gol”, inconfundabil, al clarinetului.</p>
<table><tr><th>Digitația de…</th><th>+ clapa de registru</th></tr>
<tr><td>Mi3</td><td>Si4</td></tr><tr><td>Fa3</td><td>Do5</td></tr><tr><td>Sol3</td><td>Re5</td></tr><tr><td>La3</td><td>Mi5</td></tr>
<tr><td>Si♭3</td><td>Fa5</td></tr><tr><td>Do4</td><td>Sol5</td></tr><tr><td>Re4</td><td>La5</td></tr><tr><td>Mi4</td><td>Si5</td></tr><tr><td>Fa4</td><td>Do6</td></tr></table>
<p>Registrul de jos (Mi3–Si♭4) se numește <strong>chalumeau</strong>, cel de sus (Si4–Do6) <strong>clarino</strong>. Degetul mare stâng <em>rămâne pe orificiu</em> și doar își înclină vârful pe clapă. Nu strânge buzele ca să „ajuți” nota: aer mai rapid, ambușură neschimbată.</p>`,
      demo: demoRegister,
    },
    {
      id: 'prag', title: 'Trecerea peste prag: La4 → Si4', level: 3, minutes: 15,
      html: `<p>Între <strong>Si♭4</strong> (ultima notă de gât) și <strong>Si4</strong> (prima notă din clarino) se află <strong>pragul</strong> – încercarea clasică a oricărui clarinetist. La La4 apeși o singură clapă și tubul e aproape tot deschis. La Si4, doar un ton mai sus, trebuie închis <em>totul</em>: degetul mare cu clapa de registru, șase orificii și clapa Mi/Si a degetului mic.</p>
<p>Cum se îmblânzește:</p>
<ol><li><strong>Pregătește mâna dreaptă.</strong> Ține jos degetele mâinii drepte (și degetul mic pe clapa lui) încă de la Sol4, La4 sau Si♭4. Nota nu se schimbă, iar la prag rămâne de mișcat doar mâna stângă.</li>
<li><strong>Rostogolește, nu sări.</strong> Arătătorul alunecă de pe clapa La pe orificiul 1; degetul mare se culcă simultan pe orificiu și pe clapa de registru.</li>
<li><strong>Toate degetele aterizează deodată</strong>, ca un singur gest, ferm dar fără să lovească.</li>
<li><strong>Aerul nu se oprește.</strong> Suflă „prin” prag, ca pentru o singură notă lungă. Nu strânge ancia.</li></ol>
<p class="note">Dacă Si4 chițăie sau nu iese: aproape sigur un inelar nu acoperă complet orificiul sau degetul mic a scăpat de pe clapă. Verifică în oglindă.</p>`,
      demo: demoBreak,
    },
    {
      id: 'gama-do', title: 'Gama Do major (scris), peste prag', level: 3, minutes: 12,
      html: `<p><strong>Do4 – Re4 – Mi4 – Fa4 – Sol4 – La4 – Si4 – Do5</strong>: fără alterații la cheie, dar cu pragul chiar înainte de sfârșit. Este gama care leagă cele două registre.</p>
<ul><li>Do–Re–Mi–Fa–Sol: ridici degetele mâinii stângi, unul câte unul.</li>
<li>La4: arătătorul pe clapa La. <strong>Acum</strong> așază mâna dreaptă și degetul mic stâng pe clapa Mi/Si.</li>
<li>Si4: T + R, 1 2 3 | 1 2 3 + clapa Mi/Si. Do5: la fel, dar cu clapa Fa/Do (degetul mic drept).</li></ul>
<p>La coborâre, pragul vine în sens invers (Si4 → La4): ridici mâna stângă și degetul mare, mâna dreaptă poate rămâne jos până la Sol4.</p>
<p>Lucrează întâi separat cele patru note de sus, apoi gama întreagă, legato, la 60 BPM.</p>
<p class="small muted">Sunet real: Si♭ major – „tonalitatea de acasă” a clarinetului.</p>`,
      demo(el) { el.append(board({ seq: seqOf('C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4 | C4 E4 G4 C5 | G4 E4 C4:2'), bpm: 66, legato: true, seqTitle: 'Do major – urcare, coborâre, arpegiu', prep: { 67: PREP_RH, 69: PREP_RH } })); },
    },
    {
      id: 'piesa-clarino', title: 'Piesă în clarino: Au clair de la lune', level: 3, minutes: 15,
      html: `<p>Un cântec francez din secolul al XVIII-lea (domeniu public), scris aici în registrul <strong>clarino</strong>: Do5, Re5 și Mi5 sunt digitațiile de Fa3, Sol3 și La3 cu clapa de registru.</p>
<ul><li><strong>Primele două rânduri</strong> stau în clarino: degetul mare rămâne tot timpul pe orificiu și pe clapă. Do5 ↔ Re5 înseamnă doar degetul mic drept, Re5 ↔ Mi5 doar inelarul drept.</li>
<li><strong>Rândul al treilea</strong> coboară Re5–Do5–Si4–La4–Sol4: treci pragul în jos. De la Do5 la Si4 schimbi degetul mic drept cu cel stâng.</li>
<li>Ultimul rând reia începutul: de la Sol4 deschis sari direct la Do5, cu toată mâna pregătită.</li></ul>
<p>Cântă fiecare rând separat, legato, apoi tot cântecul. Felicitări – stăpânești ambele registre de bază ale clarinetului! Mai multe melodii găsești în tabul „Piese”.</p>`,
      demo(el) { el.append(songBoard('clair', { legato: false, prep: { 67: ['4', '5', '6', 'RF'], 69: PREP_RH } })); },
    },
  ];

  /* ================= tab „Cântă” ================= */
  function renderPlay(el) {
    S.onLeave(stopAll);
    let v = null, blowing = false, latch = false;
    const big = h('div.clarinet-big'), sub = h('div.small.muted'), desc = h('div.small');
    const row = h('div.clarinet-notes');
    const btn = {};
    const sounding = () => blowing || latch;
    function update() {
      const set = dia.get(), m = recognise(set);
      big.classList.toggle('clarinet-none', m == null);
      if (m == null) { big.textContent = 'Digitație nerecunoscută'; sub.textContent = 'Nu corespunde unei note din tabelul de bază. Verifică în tabul „Digitații”.'; }
      else { big.textContent = shown(m); sub.textContent = (mode === 'real' ? 'scris ' + full(m) : 'sună ' + full(m + TRANS)) + ' · ' + REG_LABEL[regOf(m)]; }
      desc.textContent = 'Apăsat: ' + describe(set);
      Object.keys(btn).forEach((k) => btn[k].classList.toggle('cur', +k === m));
      if (sounding()) {
        if (m == null) { release(v); v = null; }
        else if (v) v.setFreq(S.music.freq(m + TRANS), 0.012);
        else v = tone(m);
      } else if (v) { release(v); v = null; }
    }
    const dia = diagram(FING[67], { live: true, onChange: update });
    const blow = hold(h('button.btn.primary.clarinet-blow', { type: 'button' }, 'Suflă (ține apăsat)'), () => { blowing = true; update(); }, () => { blowing = false; update(); });
    const latchBtn = h('button.btn.clarinet-blow', { type: 'button', 'aria-pressed': 'false', onclick: () => { latch = !latch; latchBtn.setAttribute('aria-pressed', latch); update(); } }, 'Sunet continuu');
    const clear = h('button.btn', { type: 'button', onclick: () => { dia.set([]); update(); } }, 'Ridică toate degetele');
    for (let m = LO; m <= HI; m++) {
      const b = h('button.btn.clarinet-nb' + (m >= 71 ? '.clarinet-cl' : ''), { type: 'button', 'aria-label': full(m) }, h('span', shown(m)), h('small', intl(m)));
      hold(b, () => { dia.set(FING[m]); blowing = true; update(); }, () => { blowing = false; update(); });
      btn[m] = b; row.append(b);
    }
    const sw = modeSwitch(() => { for (let m = LO; m <= HI; m++) { btn[m].firstChild.textContent = shown(m); btn[m].lastChild.textContent = mode === 'real' ? intl(m + TRANS) : intl(m); } update(); });
    const onKey = (e) => {
      if (e.code !== 'Space' || e.target.closest('button, input, select, [data-k]')) return;
      e.preventDefault(); if (e.type === 'keydown' && !e.repeat) { blowing = true; update(); } if (e.type === 'keyup') { blowing = false; update(); }
    };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
    S.onLeave(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); latch = false; blowing = false; });
    el.append(h('div.stage',
      h('div.clarinet-play', dia.el,
        h('div.clarinet-panel', h('span.eyebrow', 'Clarinet în Si♭'), h('div', big, sub), desc, sw,
          h('div.row', blow, latchBtn), h('div.row', clear),
          h('p.muted.small', { html: 'Apasă clapele și orificiile din diagramă, apoi suflă – de la tastatură cu <kbd>Spațiu</kbd>. Cu „Sunet continuu” pornit, nota se schimbă pe măsură ce miști degetele: încearcă Mi3 și apoi clapa „Reg” ca să auzi duodecima.' }))),
      h('span.eyebrow', 'Sau ține apăsat pe o notă (Mi3–Do6) ca să-i vezi digitația'),
      h('div.scroll-x', row),
      h('p.muted.small', 'Butoanele cu contur punctat sunt în registrul clarino (cu clapa de registru). Sunetul redat este întotdeauna cel real, cu un ton sub nota scrisă.')));
    update();
  }

  /* ================= tab „Digitații” ================= */
  function renderChart(el) {
    S.onLeave(stopAll);
    let filter = 'toate';
    const host = h('div.col', { style: { gap: '20px' } });
    const chips = h('div.row');
    const F = [['toate', 'Toate (Mi3–Do6)'], ['chalumeau', 'Chalumeau'], ['gât', 'Note de gât'], ['clarino', 'Clarino']];
    function draw() {
      stopAll(); host.replaceChildren();
      [...chips.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === filter));
      ['chalumeau', 'gât', 'clarino'].filter((r) => filter === 'toate' || filter === r).forEach((r) => {
        const grid = h('div.clarinet-cards');
        for (let m = LO; m <= HI; m++) {
          if (regOf(m) !== r) continue;
          let v = null;
          const play = hold(h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + full(m) }, 'Ascultă'), () => { v = tone(m); }, () => { release(v); v = null; });
          grid.append(h('div.card.clarinet-fc', diagram(FING[m], { mini: true }).el,
            h('div.col', { style: { gap: '3px' } }, h('h4', mode === 'real' ? ro(m + TRANS) : ro(m), h('span.muted.small', ' ' + (mode === 'real' ? intl(m + TRANS) : intl(m)))),
              h('span.small.muted', mode === 'real' ? 'scris ' + ro(m) : 'sună ' + ro(m + TRANS)),
              h('span.small', describe(FING[m]).replace(/ \(deget[^)]*\)/g, '')),
              m >= 71 && h('span.small.muted', '= ' + ro(m - 19) + ' + R'),
              play)));
        }
        host.append(h('section.col', h('h3', REG_LABEL[r]), h('p.muted.small', {
          chalumeau: 'De la Mi3 la Fa♯4. Fa3 și Mi3 se pot lua cu oricare dintre degetele mici (clape dublate stânga/dreapta); aici e varianta de bază.',
          'gât': 'Sol4–Si♭4: tub foarte scurt, sunet mai palid. Mâna dreaptă poate rămâne jos fără să schimbe nota.',
          clarino: 'Si4–Do6: digitațiile din chalumeau + clapa de registru (R), cu o duodecimă mai sus.',
        }[r]), grid));
      });
    }
    F.forEach(([id, lab]) => chips.append(h('button.btn', { type: 'button', 'data-f': id, onclick: () => { filter = id; draw(); } }, lab)));
    el.append(h('div.col', h('p', { html: 'Toate digitațiile de bază ale clarinetului în Si♭ (sistem Boehm), de la <strong>Mi3</strong> la <strong>Do6</strong> scris. Plin = apăsat. Notație: T = degetul mare, R = clapa de registru, 1 2 3 | 1 2 3 = mâna stângă | mâna dreaptă.' }),
      h('div.row', chips, modeSwitch(draw))), host,
    h('div.card', h('h3', 'Duodecimele pe scurt'), h('div.scroll-x', h('div.prose', { html: '<table><tr><th>Chalumeau</th>' + [52, 53, 55, 57, 58, 60, 62, 64, 65].map((m) => '<td>' + ro(m) + '</td>').join('') + '</tr><tr><th>+ R → clarino</th>' + [52, 53, 55, 57, 58, 60, 62, 64, 65].map((m) => '<td><strong>' + ro(m + 19) + '</strong></td>').join('') + '</tr></table>' }))));
    draw();
  }

  /* ================= tab „Antrenament” ================= */
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function renderTrain(el) {
    S.onLeave(stopAll);
    const GAMES = [['dig', 'Ce notă e?'], ['duo', 'Duodecime'], ['build', 'Construiește digitația']];
    let game = S.store.get('clarinet.joc', 'dig'); if (!GAMES.some((g) => g[0] === game)) game = 'dig';
    let pool = 'chalumeau', score = 0, total = 0, streak = 0, timer = null, last = -1;
    const host = h('div.stage'), tabs = h('div.row'), poolRow = h('div.row');
    const best = () => S.store.get('clarinet.record.' + game, 0);
    const scoreEl = h('div.clarinet-score');
    const paintScore = () => { scoreEl.replaceChildren(h('span', 'Corecte: ', h('b.num', score + ' / ' + total)), h('span', 'Serie: ', h('b.num', String(streak))), h('span', 'Record serie: ', h('b.num', String(best())))); };
    const result = (ok) => { total++; if (ok) { score++; streak++; if (streak > best()) S.store.set('clarinet.record.' + game, streak); } else streak = 0; paintScore(); };
    const range = () => (pool === 'chalumeau' ? [52, 70] : pool === 'clarino' ? [71, 84] : [52, 84]);
    const pick = (lo, hi) => { let m; do { m = lo + rnd(hi - lo + 1); } while (m === last); last = m; return m; };
    const next = (ms) => { clearTimeout(timer); timer = setTimeout(round, ms); };
    S.onLeave(() => clearTimeout(timer));

    function choice(m, opts, promptEl, msgOk, msgNo) {
      const fb = h('p.small', { style: { minHeight: '3em' } }, ' ');
      const grid = h('div.clarinet-opts');
      let done = false;
      opts.forEach((o) => grid.append(h('button.btn', { type: 'button', onclick: (e) => {
        if (done) return; done = true;
        const ok = o === m; result(ok);
        [...grid.children].forEach((b, i) => { if (opts[i] === m) b.classList.add('clarinet-ok'); });
        if (!ok) e.currentTarget.classList.add('clarinet-no');
        fb.textContent = ok ? msgOk : msgNo; tone(m, { dur: 0.7 });
        grid.after(h('div.row', h('button.btn.primary', { type: 'button', onclick: round }, 'Următoarea →')));
        if (ok) next(1500);
      } }, ro(o), h('small.muted', ' ' + intl(o)))));
      return h('div.clarinet-panel', promptEl, grid, fb);
    }
    function round() {
      clearTimeout(timer); stopAll(); paintScore();
      [...tabs.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === game));
      [...poolRow.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === pool));
      poolRow.style.display = game === 'duo' ? 'none' : '';
      if (game === 'dig') {
        const [lo, hi] = range(), m = pick(lo, hi);
        const cand = shuffle([-4, -3, -2, -1, 1, 2, 3, 4].map((d) => m + d).filter((x) => x >= lo && x <= hi)).slice(0, 3);
        const opts = shuffle([m].concat(cand));
        host.replaceChildren(scoreEl, h('div.clarinet-quiz', diagram(FING[m], { mini: true }).el,
          choice(m, opts, h('div.col', { style: { gap: '4px' } }, h('span.eyebrow', 'Ce notă scrisă dă această digitație?'), h('p.muted.small', 'Plin = apăsat. Atenție la clapa de registru (sus, în stânga, deasupra degetului mare).')), 'Corect! ' + full(m) + ' = ' + describe(FING[m]) + '.', 'Era ' + full(m) + ': ' + describe(FING[m]) + '.')));
      } else if (game === 'duo') {
        const low = pick(52, 65), m = low + 19;
        const opts = shuffle([m, low + 12, low + 7, low + (Math.random() < 0.5 ? 17 : 21)]);
        host.replaceChildren(scoreEl, h('div.clarinet-quiz', diagram(FING[low], { mini: true }).el,
          choice(m, opts, h('div.col', { style: { gap: '4px' } }, h('span.eyebrow', 'Duodecime'), h('div.clarinet-eq', { html: 'Digitezi <b>' + ro(low) + '</b> și adaugi clapa de registru. Ce notă iese?' })),
            'Corect! ' + ro(low) + ' + R = ' + ro(m) + ' (octavă + cvintă).', 'Era ' + ro(m) + ': clapa de registru urcă o duodecimă (octavă + cvintă), nu o octavă.')));
      } else {
        const [lo, hi] = range(), m = pick(lo, hi);
        const fb = h('p.small', { style: { minHeight: '3em' } }, 'Apasă clapele potrivite în diagramă, apoi „Verifică”.');
        const dia = diagram([], { live: true, onChange: () => { if (done) return; } });
        let done = false;
        const check = h('button.btn.primary', { type: 'button', onclick: () => {
          if (done) { round(); return; }
          done = true; const got = recognise(dia.get()), ok = got === m; result(ok);
          if (ok) { fb.textContent = 'Corect! ' + full(m) + ' = ' + describe(FING[m]) + '.'; tone(m, { dur: 0.7 }); }
          else { fb.textContent = (got != null ? 'Ai construit ' + ro(got) + '. ' : 'Digitația ta nu dă o notă de bază. ') + 'Corect pentru ' + ro(m) + ': ' + describe(FING[m]) + ' (afișat acum).'; dia.set(FING[m]); if (got != null) tone(got, { dur: 0.5 }); }
          check.textContent = 'Următoarea →'; if (ok) next(1600);
        } }, 'Verifică');
        const hear = h('button.btn', { type: 'button', onclick: () => tone(m, { dur: 0.8 }) }, 'Ascultă nota');
        host.replaceChildren(scoreEl, h('div.clarinet-quiz.clarinet-build', dia.el,
          h('div.clarinet-panel', h('span.eyebrow', 'Construiește digitația pentru'), h('div.clarinet-big', ro(m)), h('div.small.muted', intl(m) + ' scris · ' + REG_LABEL[regOf(m)]), h('div.row', check, hear, h('button.btn', { type: 'button', onclick: () => { if (!done) dia.set([]); } }, 'Șterge')), fb)));
      }
    }
    GAMES.forEach(([id, lab]) => tabs.append(h('button.btn', { type: 'button', 'data-g': id, onclick: () => { game = id; S.store.set('clarinet.joc', id); score = total = streak = 0; round(); } }, lab)));
    [['chalumeau', 'Chalumeau + gât (Mi3–Si♭4)'], ['clarino', 'Clarino (Si4–Do6)'], ['tot', 'Tot ambitusul']].forEach(([id, lab]) => poolRow.append(h('button.btn', { type: 'button', 'data-p': id, onclick: () => { pool = id; round(); } }, lab)));
    el.append(h('div.col', h('p', 'Trei jocuri: recunoaște nota după digitație, calculează duodecima pe care o dă clapa de registru sau construiește singur digitația cerută.'), tabs, poolRow), host);
    round();
  }

  /* ================= tab „Piese” ================= */
  function renderSongs(el) {
    S.onLeave(stopAll);
    let cur = S.store.get('clarinet.piesa', 'oda'); if (!SONGS.some((s) => s.id === cur)) cur = 'oda';
    const host = h('div.col'), row = h('div.grid');
    const open = (id) => {
      cur = id; S.store.set('clarinet.piesa', id); stopAll();
      [...row.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === id));
      host.replaceChildren(songBoard(id, id === 'clair' ? { prep: { 67: ['4', '5', '6', 'RF'], 69: PREP_RH } } : id === 'frere' ? { prep: { 69: ['4', '5', '6'] } } : null));
    };
    SONGS.forEach((s) => row.append(h('button.btn', { type: 'button', 'data-s': s.id, style: { textAlign: 'left', padding: '12px 14px' }, onclick: () => open(s.id) }, h('strong', s.title), h('br'), h('span.small.muted', s.by), h('br'), h('span.small', s.level))));
    el.append(h('p', 'Trei melodii din domeniul public, în note scrise pentru clarinet în Si♭. Apasă „Redă” și urmărește digitația, sau mergi „pas cu pas” cu instrumentul în mână. Barele verticale despart măsurile; butoanele late sunt note lungi.'), row, host);
    open(cur);
  }

  S.register({
    id: 'clarinet',
    name: 'Clarinet',
    family: 'Suflători',
    tagline: 'Clarinet în Si♭: de la primul sunet la trecerea peste prag, cu digitații interactive.',
    intro: 'Clarinet în Si♭, sistem Boehm. Notele sunt afișate așa cum se scriu în partitură; sunetul redat este cel real, cu un ton mai jos.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'digitatii', label: 'Digitații', render: renderChart },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
