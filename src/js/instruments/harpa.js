/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul HARPĂ (harpă cu clape, acordată în Do major). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil propriu ---------- */
  if (!document.getElementById('harpa-style')) {
    const st = document.createElement('style');
    st.id = 'harpa-style';
    st.textContent = `
.harpa-harp { position: relative; user-select: none; -webkit-user-select: none; min-width: 0; }
.harpa-harp svg { display: block; width: 100%; touch-action: none; cursor: pointer; }
.harpa-nav { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 8px; }
.harpa-nav span { font-size: .8rem; color: #9db0aa; text-align: center; }
.harpa-str.vib { animation: harpa-vib .08s linear 7; }
@keyframes harpa-vib { 0%,100% { transform: translateX(0); } 25% { transform: translateX(1.7px); } 75% { transform: translateX(-1.7px); } }
.harpa-mark text { font: 700 12px var(--font-body); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.harpa-mark.now circle { animation: harpa-pulse 1s ease-in-out infinite; }
@keyframes harpa-pulse { 0%,100% { stroke-width: 0; } 50% { stroke-width: 5; } }
.harpa-lbl { font: 600 10.5px var(--font-body); text-anchor: middle; pointer-events: none; }
.harpa-chips { display: flex; gap: 4px; padding: 2px 2px 8px; }
.harpa-chip { flex: 0 0 auto; min-width: 42px; min-height: 46px; padding: 4px 6px; border-radius: 8px; border: 1px solid var(--stage-line); background: transparent; color: var(--stage-ink); cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.15; font-weight: 600; font-size: .86rem; }
.harpa-chip small { font-size: .74rem; color: #e0a443; font-weight: 700; }
.harpa-chip.gs { margin-left: 10px; }
.harpa-chip.gs:first-child { margin-left: 0; }
.harpa-chip.cur { background: #e0a443; color: #14201e; border-color: #e0a443; }
.harpa-chip.cur small { color: #14201e; }
.harpa-chip.past { opacity: .55; }
.harpa-info { min-height: 2.9em; }
.harpa-prompt { font: 800 1.7rem/1.15 var(--font-display); }
.harpa-prompt b { color: #e0a443; }
.harpa-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: .85rem; color: #9db0aa; }
.harpa-legend i { display: inline-block; width: 18px; height: 3px; border-radius: 2px; vertical-align: middle; margin-right: 6px; }
.harpa-parts { display: grid; grid-template-columns: minmax(0, 300px) minmax(0, 1fr); gap: 18px; align-items: center; }
.harpa-parts ol { margin: 0; padding-left: 1.3em; display: flex; flex-direction: column; gap: 6px; font-size: .93rem; }
.harpa-parts svg text { font: 700 11px var(--font-body); text-anchor: middle; dominant-baseline: central; }
.harpa-check label { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; border-bottom: 1px solid var(--line); cursor: pointer; min-height: 40px; }
.harpa-check input { width: 20px; height: 20px; margin-top: 2px; accent-color: var(--spruce); flex: 0 0 auto; }
.harpa-ped { display: flex; flex-wrap: wrap; gap: 6px; align-items: stretch; }
.harpa-ped .btn { min-width: 52px; min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4px 6px; line-height: 1.2; }
.harpa-ped .btn small { font-size: .7rem; font-weight: 500; color: #9db0aa; }
.harpa-ped .sep { width: 1px; background: var(--stage-line); margin: 0 6px; }
.harpa-lev .btn { min-width: 48px; }
.harpa-score { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: .92rem; }
.harpa-score b { font-variant-numeric: tabular-nums; }
.harpa-fb.ok { color: #5fc391; } .harpa-fb.no { color: #ef7d70; }
.harpa-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
@media (max-width: 640px) { .harpa-parts { grid-template-columns: minmax(0, 1fr); } .harpa-parts svg { max-width: 260px; margin: 0 auto; } .harpa-prompt { font-size: 1.35rem; } }
`;
    document.head.append(st);
  }

  /* ---------- date muzicale ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const DEG = [0, 2, 4, 5, 7, 9, 11];
  const RON = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const TOTAL = 29;                       // Do2 (C2) … Do6 (C6): patru octave diatonice
  const C_RED = '#e5483b', F_BLUE = '#4c8df0', GUT = '#e8e2d2', WIRE = '#cdb681';
  const SHARP_ORDER = [3, 0, 4, 1, 5, 2, 6];   // Fa Do Sol Re La Mi Si
  const FLAT_ORDER = [6, 2, 5, 1, 4, 0, 3];    // Si Mi La Re Sol Do Fa
  const MAJ_SHARP = ['Do', 'Sol', 'Re', 'La', 'Mi', 'Si', 'Fa♯', 'Do♯'];
  const MIN_SHARP = ['La', 'Mi', 'Si', 'Fa♯', 'Do♯', 'Sol♯', 'Re♯', 'La♯'];
  const MAJ_FLAT = ['Do', 'Fa', 'Si♭', 'Mi♭', 'La♭', 'Re♭', 'Sol♭', 'Do♭'];
  const MIN_FLAT = ['La', 'Re', 'Sol', 'Do', 'Fa', 'Si♭', 'Mi♭', 'La♭'];

  function sv(tag, a, ...kids) {
    const e = document.createElementNS(NS, tag);
    for (const k in a || {}) if (a[k] != null) e.setAttribute(k, a[k]);
    kids.forEach((c) => c != null && e.append(c));
    return e;
  }
  // 'C4' -> indexul corzii (0 = Do2)
  function si(n) { const m = /^([A-G])(\d)$/.exec(n); return (Number(m[2]) - 2) * 7 + LET.indexOf(m[1]); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // acc: vector de 7 valori (-1 bemol, 0 natural, 1 diez) pe Do..Si -> numele tonalității sau null
  function keyName(acc) {
    const up = acc.filter((v) => v > 0).length, dn = acc.filter((v) => v < 0).length;
    if (up && dn) return null;
    if (!dn) { for (let k = 0; k < up; k++) if (acc[SHARP_ORDER[k]] !== 1) return null; return MAJ_SHARP[up] + ' major / ' + MIN_SHARP[up] + ' minor'; }
    for (let k = 0; k < dn; k++) if (acc[FLAT_ORDER[k]] !== -1) return null;
    return MAJ_FLAT[dn] + ' major / ' + MIN_FLAT[dn] + ' minor';
  }

  /* ---------- sunet: coardă caldă, rezonantă ---------- */
  let ringing = [];
  function sound(midi, o) {
    o = o || {};
    const f = M.freq(midi);
    const dur = midi < 48 ? 5 : midi < 72 ? 4 : midi < 84 ? 3 : 2.2;
    const bright = 0.28 + clamp((midi - 36) / 48, 0, 1) * 0.25;
    const g = o.gain == null ? 0.6 : o.gain;
    const p = A.pluck(f, { when: o.when, dur, gain: g, bright });
    const t = A.tone(f, { type: 'sine', when: o.when, gain: g * 0.16, attack: 0.004, decay: 1.0, sustain: 0, dur: 1.5, release: 0.3 });
    const v = { stop() { try { p.stop(); } catch (e) {} try { t.stop(); } catch (e) {} } };
    ringing.push(v); if (ringing.length > 80) ringing.shift();
    return v;
  }
  function damp() { ringing.forEach((v) => v.stop()); ringing = []; }

  /* ---------- harpa desenată (SVG) ---------- */
  function makeHarp(o) {
    o = o || {};
    const lo = o.lo == null ? 0 : o.lo, hi = o.hi == null ? TOTAL - 1 : o.hi, n = hi - lo + 1;
    const H = o.height || 280, PADL = 16, PADR = 6;
    let levers = (o.levers || [0, 0, 0, 0, 0, 0, 0]).slice(), labels = o.labels || 'cf';
    let off = 0, vis = n, sp = 20, W = 0, marks = [], timers = [], strEls = {}, firstBuild = true;
    const svg = sv('svg', { role: 'img', 'aria-label': 'Harpă: corzile Do sunt roșii, corzile Fa sunt albastre. Atinge o coardă ca să o ciupești.', height: H });
    const navLabel = h('span');
    const bDown = h('button.btn', { type: 'button', onclick: () => shift(-7) }, '◀ Grav');
    const bUp = h('button.btn', { type: 'button', onclick: () => shift(7) }, 'Acut ▶');
    const nav = h('div.harpa-nav', bDown, navLabel, bUp);
    const el = h('div.harpa-harp', svg, nav);
    const markLayer = sv('g');

    const midi = (i) => 36 + 12 * Math.floor(i / 7) + DEG[i % 7] + levers[i % 7];
    const name = (i) => RON[i % 7] + (levers[i % 7] ? '♯' : '');
    function geom(i) {
      const u = n > 1 ? (i - lo) / (n - 1) : 0, Hs = H - 24, span = Hs - 70;
      return { x: PADL + (i - lo - off + 0.5) * sp, top: 34 + span * 0.5 * u - 10 * Math.sin(Math.PI * u), bot: Hs - 10 - span * 0.2 * u };
    }
    function shift(d) { off = clamp(off + d, 0, n - vis); build(); }
    function build() {
      W = el.clientWidth || 640;
      const avail = W - PADL - PADR;
      if (avail / n >= 19) { vis = n; off = 0; }
      else {
        vis = Math.max(5, Math.floor(avail / 20));
        if (vis >= 8) vis = Math.floor((vis - 1) / 7) * 7 + 1;
        vis = Math.min(vis, n);
        if (firstBuild && o.start != null) { off = o.start - lo; firstBuild = false; }
        off = clamp(off, 0, n - vis);
      }
      sp = avail / vis;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.replaceChildren(); strEls = {};
      const a = lo + off, b = a + vis - 1;
      let dN = '', dB = '';
      for (let q = a - 0.5; q <= b + 0.5001; q += 0.5) {
        const g = geom(q);
        dN += (dN ? ' L' : 'M') + g.x.toFixed(1) + ' ' + (g.top - 9).toFixed(1);
        dB += (dB ? ' L' : 'M') + g.x.toFixed(1) + ' ' + (g.bot + 8).toFixed(1);
      }
      svg.append(sv('path', { d: dB, fill: 'none', stroke: '#a9773d', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.append(sv('path', { d: dB, fill: 'none', stroke: '#c79a5c', 'stroke-width': 2, 'stroke-linecap': 'round', transform: 'translate(0,-5)' }));
      if (off === 0) {
        const g0 = geom(lo - 0.5);
        svg.append(sv('line', { x1: 7, x2: 7, y1: g0.top - 12, y2: g0.bot + 12, stroke: '#7a4d24', 'stroke-width': 11, 'stroke-linecap': 'round' }));
      }
      svg.append(sv('path', { d: dN, fill: 'none', stroke: '#7a4d24', 'stroke-width': 17, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      for (let i = a; i <= b; i++) {
        const g = geom(i), d = i % 7;
        const col = d === 0 ? C_RED : d === 3 ? F_BLUE : i < 7 ? WIRE : GUT;
        const w = 1.3 + 2.4 * Math.pow(1 - i / (TOTAL - 1), 1.3);
        const line = sv('line', { class: 'harpa-str', x1: g.x, x2: g.x, y1: g.top, y2: g.bot, stroke: col, 'stroke-width': w.toFixed(2), 'stroke-linecap': 'round' });
        strEls[i] = line; svg.append(line);
        svg.append(sv('circle', { cx: g.x, cy: g.top - 10, r: 2.2, fill: '#dccba0' }));
        if (o.showLevers !== false) {
          const upL = levers[d];
          svg.append(sv('rect', { x: g.x - 3.5, y: upL ? g.top - 3 : g.top + 3, width: 7, height: 9, rx: 2, fill: upL ? '#e0a443' : '#5d6e69', stroke: '#14201e', 'stroke-width': 0.8 }));
        }
        if (i === 14) svg.append(sv('circle', { cx: g.x, cy: g.bot + 8, r: 3.4, fill: '#e0a443', stroke: '#14201e', 'stroke-width': 1 }));
        if (labels === 'all' || (labels === 'cf' && (d === 0 || d === 3))) {
          const t = sv('text', { class: 'harpa-lbl', x: g.x, y: H - 7, fill: d === 0 ? '#ff8f83' : d === 3 ? '#8db8ff' : '#9db0aa' });
          t.textContent = name(i); svg.append(t);
        }
      }
      svg.append(markLayer);
      drawMarks();
      const windowed = vis < n;
      nav.style.display = windowed ? '' : 'none';
      if (windowed) {
        bDown.disabled = off === 0; bUp.disabled = off >= n - vis;
        navLabel.textContent = 'Corzile ' + (a - lo + 1) + '–' + (b - lo + 1) + ' din ' + n;
      }
    }
    function drawMarks() {
      markLayer.replaceChildren();
      const a = lo + off, b = a + vis - 1;
      marks.forEach((m) => {
        if (m.i < a || m.i > b) return;
        const g = geom(m.i), y = Math.max(g.top + 17, g.top + (g.bot - g.top) * 0.5);
        const hc = m.hand === 'L' ? '#7fd1c0' : '#e0a443';
        const txt = String(m.text == null ? '' : m.text);
        let fill = hc, stroke = hc, tc = '#14201e';
        if (m.kind === 'placed') { fill = '#14201e'; tc = hc; }
        else if (m.kind === 'ok') { fill = stroke = '#5fc391'; }
        else if (m.kind === 'bad') { fill = stroke = '#ef7d70'; }
        else if (m.kind === 'hint') { fill = stroke = '#e9efe9'; }
        const c = sv('circle', { cx: g.x, cy: y, r: txt.length > 2 ? 14 : Math.min(11.5, sp / 2 - 0.8), fill, stroke, 'stroke-width': m.kind === 'placed' ? 2 : 0, 'stroke-opacity': m.kind === 'placed' ? 1 : 0.35 });
        const t = sv('text', { x: g.x, y: y + 0.5, fill: tc });
        t.textContent = txt;
        if (txt.length > 2) t.setAttribute('style', 'font-size:10px');
        markLayer.append(sv('g', { class: 'harpa-mark ' + (m.kind || 'now') }, c, t));
      });
    }
    function mark(list) {
      marks = list || [];
      if (vis < n && marks.length) {
        const mn = Math.min.apply(null, marks.map((m) => m.i)), mx = Math.max.apply(null, marks.map((m) => m.i));
        if (mn < lo + off || mx > lo + off + vis - 1) {
          let no = Math.floor((mn - lo) / 7) * 7;
          if (mx > lo + no + vis - 1) no = mn - lo;
          off = clamp(no, 0, n - vis); build(); return;
        }
      }
      drawMarks();
    }
    function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }
    function vib(i, delay) {
      later(() => { const l = strEls[i]; if (!l) return; l.classList.remove('vib'); void l.getBoundingClientRect(); l.classList.add('vib'); }, delay || 0);
    }
    function pluck(i, p) {
      p = p || {};
      if (i < lo || i > hi) return null;
      const v = sound(midi(i), { when: p.when, gain: p.gain });
      vib(i, p.when ? Math.max(0, (p.when - A.now()) * 1000) : 0);
      return v;
    }
    function hush() { timers.forEach(clearTimeout); timers = []; }

    let down = false, last = -1;
    function hit(e) {
      const r = svg.getBoundingClientRect();
      return lo + off + clamp(Math.floor((e.clientX - r.left - PADL) / sp), 0, vis - 1);
    }
    function user(i, gl) { pluck(i, { gain: gl ? 0.45 : 0.62 }); if (o.onPluck) o.onPluck(i, gl); }
    svg.addEventListener('pointerdown', (e) => {
      e.preventDefault(); down = true; last = hit(e);
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      user(last, false);
    });
    svg.addEventListener('pointermove', (e) => {
      if (!down) return;
      const j = hit(e);
      if (j === last) return;
      const d = j > last ? 1 : -1;
      for (let k = last + d; k !== j + d; k += d) user(k, true);
      last = j;
    });
    const up = () => { down = false; };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

    build();
    let ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(() => { const w = el.clientWidth; if (w && Math.abs(w - W) > 1) build(); });
      ro.observe(el);
    }
    S.onLeave(() => { hush(); if (ro) ro.disconnect(); });

    return {
      el, lo, hi, midi, name, mark, pluck, vib, later, hush,
      get levers() { return levers.slice(); },
      setLevers(l) { levers = l.slice(); build(); },
      setLabels(m) { labels = m; build(); },
    };
  }

  function legend(extra) {
    return h('div.harpa-legend',
      h('span', h('i', { style: { background: C_RED } }), 'Do – coardă roșie'),
      h('span', h('i', { style: { background: F_BLUE } }), 'Fa – coardă neagră/albastră'),
      h('span', h('i', { style: { background: '#e0a443', width: '8px', height: '8px', borderRadius: '50%' } }), 'Do central'),
      extra || null);
  }

  // redă o listă de corzi una după alta, cu numele notei afișat
  function playIdx(harp, idxs, gap, keep) {
    harp.hush();
    const t0 = A.now() + 0.06, shown = [];
    idxs.forEach((i, k) => {
      harp.pluck(i, { when: t0 + k * gap, gain: 0.55 });
      harp.later(() => { if (!keep) shown.length = 0; shown.push({ i, text: harp.name(i), kind: 'hint' }); harp.mark(shown.slice()); }, 60 + k * gap * 1000);
    });
  }
  function gliss(harp, from, to, gap) {
    harp.hush(); harp.mark([]);
    const t0 = A.now() + 0.05, d = to >= from ? 1 : -1;
    let k = 0;
    for (let i = from; i !== to + d; i += d, k++) harp.pluck(i, { when: t0 + k * (gap || 0.04), gain: 0.4 });
    return k * (gap || 0.04);
  }

  /* ---------- pași cu digitație ---------- */
  // "C4:4 D4:3 E4:2 F4:1 | G4:4 …"  — grupurile (|) sunt plasări; nota:deget[:bătăi]; „^” la început = trecere
  function parse(txt, hand, beats) {
    const steps = [], groups = txt.split('|').map((s) => s.trim()).filter(Boolean);
    groups.forEach((gt) => {
      const cross = gt[0] === '^';
      const items = gt.replace('^', '').trim().split(/\s+/).map((tk) => { const p = tk.split(':'); return { i: si(p[0]), f: Number(p[1]), h: hand || 'R', b: p[2] ? Number(p[2]) : (beats || 1) }; });
      const start = steps.length;
      items.forEach((it, k) => {
        const rest = [];
        items.slice(k + 1).forEach((r) => { if (r.i !== it.i && !rest.some((x) => x.i === r.i)) rest.push(r); });
        steps.push({ notes: [it], placed: rest, beats: it.b, g: k === 0 });
      });
      if (cross && start > 0) {
        const prev = steps[start - 1];
        items.forEach((r) => { if (!prev.notes.some((x) => x.i === r.i) && !prev.placed.some((x) => x.i === r.i)) prev.placed.push(r); });
      }
    });
    return steps;
  }
  function zip(a, b) { return a.map((s, k) => ({ notes: s.notes.concat(b[k].notes), placed: s.placed.concat(b[k].placed), beats: s.beats, g: s.g })); }
  function chordStep(list, hand, beats, roll) { return { notes: list.map((p) => ({ i: si(p[0]), f: p[1], h: hand })), placed: [], beats: beats || 1, g: true, roll: !!roll }; }

  function runSteps(harp, steps, bpm, onStep, onDone, bass) {
    const spb = 60 / bpm, t0 = A.now() + 0.1, ids = [], voices = [];
    let t = 0;
    steps.forEach((s, k) => {
      const sorted = s.notes.slice().sort((x, y) => x.i - y.i);
      sorted.forEach((nn, j) => { voices.push(harp.pluck(nn.i, { when: t0 + t + (s.roll ? j * 0.07 : 0), gain: s.notes.length > 2 ? 0.42 : nn.h === 'L' ? 0.5 : 0.6 })); });
      ids.push(setTimeout(() => onStep(k), (t + 0.1) * 1000));
      t += (s.beats || 1) * spb;
    });
    if (bass) {
      bass.roots.forEach((r, k) => { if (k * bass.every * spb < t) voices.push(harp.pluck(si(r), { when: t0 + k * bass.every * spb, gain: 0.42 })); });
    }
    let dead = false;
    const stop = () => { if (dead) return; dead = true; ids.forEach(clearTimeout); voices.forEach((v) => v && v.stop()); harp.hush(); };
    ids.push(setTimeout(() => { dead = true; if (onDone) onDone(); }, (t + 0.5) * 1000));
    S.onLeave(stop);
    return { stop };
  }

  function seg(options, value, onPick, label) {
    const row = h('div.row', { role: 'group', 'aria-label': label || null });
    const set = (v) => [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(v))));
    options.forEach(([v, t]) => row.append(h('button.btn', { type: 'button', 'data-v': String(v), onclick: () => { set(v); onPick(v); } }, t)));
    set(value); row.set = set;
    return row;
  }
  function select(label, options, value, onPick) {
    const s = h('select', { onchange: () => onPick(s.value) }, options.map(([v, t]) => h('option', { value: String(v) }, t)));
    s.value = String(value);
    return h('label.field', label, s);
  }

  // widget comun: exerciții de digitație și piese (pas cu pas + redare)
  function stepper(el, o) {
    const variants = o.variants;
    let V = variants[0], pos = 0, run = null, bpm = V.bpm || 72, withBass = false, done = false;
    const harp = makeHarp({
      lo: o.lo, hi: o.hi, height: o.height || (window.innerWidth < 600 ? 240 : 270), labels: o.labels || 'cf', showLevers: false,
      onPluck(i, gl) {
        if (run || gl) return;
        const st = V.steps[pos];
        if (st && st.notes.some((x) => x.i === i)) { st.notes.forEach((x) => { if (x.i !== i) harp.pluck(x.i, { gain: 0.5 }); }); advance(); }
      },
    });
    const info = h('p.small.harpa-info'), chips = h('div.harpa-chips'), strip = h('div.scroll-x', chips);
    const twoHands = () => V.steps.some((s) => s.notes.some((x) => x.h === 'L')) && V.steps.some((s) => s.notes.some((x) => x.h !== 'L'));
    function display() {
      const st = V.steps[pos], m = [], seen = {};
      st.notes.forEach((x) => { seen[x.i] = 1; m.push({ i: x.i, text: x.f, kind: 'now', hand: x.h }); });
      st.placed.forEach((x) => { if (!seen[x.i]) { seen[x.i] = 1; m.push({ i: x.i, text: x.f, kind: 'placed', hand: x.h }); } });
      harp.mark(m);
      const th = twoHands();
      const what = st.notes.map((x) => harp.name(x.i) + ' cu degetul ' + x.f + (th ? (x.h === 'L' ? ' (stânga)' : ' (dreapta)') : '')).join(' + ');
      const wait = st.placed.length ? ' Plasate, în așteptare: ' + st.placed.map((x) => harp.name(x.i) + ' (' + x.f + ')').join(', ') + '.' : '';
      info.replaceChildren(h('b', (done && pos === 0 ? 'Gata! De la capăt. ' : '') + 'Pasul ' + (pos + 1) + ' din ' + V.steps.length + ': '), what + '.' + wait);
      [...chips.children].forEach((c, k) => { c.classList.toggle('cur', k === pos); c.classList.toggle('past', k < pos); });
      const cur = chips.children[pos];
      if (cur) strip.scrollLeft = cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2;
    }
    function advance() { pos = (pos + 1) % V.steps.length; done = pos === 0; display(); }
    function buildChips() {
      chips.replaceChildren();
      V.steps.forEach((st, k) => {
        const ns = st.notes.slice().sort((x, y) => x.i - y.i);
        chips.append(h('button.harpa-chip' + (st.g ? '.gs' : ''), { type: 'button', 'aria-label': 'Pasul ' + (k + 1), onclick: () => { if (run) return; pos = k; done = false; display(); } },
          h('span', ns.map((x) => harp.name(x.i)).join('·')), h('small', ns.map((x) => x.f).join('·'))));
      });
    }
    function stop() { if (run) { run.stop(); run = null; } playBtn.textContent = 'Redă'; playBtn.setAttribute('aria-pressed', 'false'); }
    const playBtn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (run) { stop(); display(); return; }
      done = false;
      playBtn.textContent = 'Oprește'; playBtn.setAttribute('aria-pressed', 'true');
      run = runSteps(harp, V.steps, bpm, (k) => { pos = k; display(); }, () => { run = null; pos = 0; done = true; stop(); display(); }, withBass && V.bass);
    } }, 'Redă');
    const stepBtn = h('button.btn', { type: 'button', onclick: () => {
      if (run) return;
      const st = V.steps[pos], srt = st.notes.slice().sort((x, y) => x.i - y.i), t0 = A.now() + 0.02;
      srt.forEach((x, j) => harp.pluck(x.i, { when: t0 + (st.roll ? j * 0.07 : 0), gain: srt.length > 2 ? 0.42 : 0.6 }));
      advance();
    } }, 'Pasul următor');
    const resetBtn = h('button.btn', { type: 'button', onclick: () => { stop(); pos = 0; done = false; display(); } }, 'De la început');
    const tempoLbl = h('span.num.small', bpm + ' BPM');
    const tempo = h('input', { type: 'range', min: 40, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +tempo.value; tempoLbl.textContent = bpm + ' BPM'; } });
    const bassBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { withBass = !withBass; bassBtn.setAttribute('aria-pressed', String(withBass)); } }, 'Cu bas la mâna stângă');
    const desc = h('p.small.muted');
    function pick(idx) {
      stop(); V = variants[idx]; pos = 0; done = false; bpm = V.bpm || 72; tempo.value = bpm; tempoLbl.textContent = bpm + ' BPM';
      bassBtn.style.display = V.bass ? '' : 'none'; desc.textContent = V.note || ''; desc.style.display = V.note ? '' : 'none';
      buildChips(); display();
    }
    const chooser = variants.length > 1
      ? (o.select ? select(o.select, variants.map((v, k) => [k, v.label]), 0, (v) => pick(Number(v))) : seg(variants.map((v, k) => [k, v.label]), 0, (v) => pick(Number(v)), 'Exercițiu'))
      : null;
    el.append(h('div.stage',
      o.title ? h('h3', o.title) : null, chooser, desc,
      harp.el, legend(h('span', 'cerc plin = cânți acum · cerc gol = deget plasat')),
      info, strip,
      h('div.row', playBtn, stepBtn, resetBtn, bassBtn),
      h('div.row', h('span.small.muted', 'Tempo'), tempo, tempoLbl),
      h('p.small.muted', 'Poți și să atingi coarda evidențiată: pasul avansează singur.')));
    pick(0);
  }

  /* ---------- piese (domeniu public) ---------- */
  const PIECES = [
    {
      label: 'Oda bucuriei – L. van Beethoven (1824)', bpm: 96,
      note: 'Tema din Simfonia a IX-a, în Do major. Mâna dreaptă rămâne pe cinci corzi vecine: Do–Sol.',
      steps: parse('E4:3 E4:3 F4:2 G4:1 | G4:1 F4:2 E4:3 D4:4 | C4:3 C4:3 D4:2 E4:1 | E4:1:1.5 D4:2:.5 D4:2:2 | E4:3 E4:3 F4:2 G4:1 | G4:1 F4:2 E4:3 D4:4 | C4:3 C4:3 D4:2 E4:1 | D4:2:1.5 C4:3:.5 C4:3:2'),
      bass: { every: 2, roots: ['C3', 'C3', 'G3', 'G3', 'C3', 'C3', 'G3', 'G3', 'C3', 'C3', 'G3', 'G3', 'C3', 'C3', 'G3', 'C3'] },
    },
    {
      label: '„Ah! vous dirai-je, maman” – melodie franceză (sec. XVIII)', bpm: 100,
      note: 'Cunoscută și ca „Twinkle, Twinkle, Little Star”. Degetul 4 pe Do, 2 pe Sol și 1 pe La se plasează împreună, ca într-un acord.',
      steps: parse('C4:4 C4:4 G4:2 G4:2 A4:1 A4:1 G4:2:2 | F4:1 F4:1 E4:2 E4:2 D4:3 D4:3 C4:4:2 | G4:1 G4:1 F4:2 F4:2 E4:3 E4:3 D4:4:2 | G4:1 G4:1 F4:2 F4:2 E4:3 E4:3 D4:4:2 | C4:4 C4:4 G4:2 G4:2 A4:1 A4:1 G4:2:2 | F4:1 F4:1 E4:2 E4:2 D4:3 D4:3 C4:4:2'),
      bass: { every: 2, roots: ['C3', 'C3', 'F3', 'C3', 'F3', 'C3', 'G3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3', 'F3', 'C3', 'G3', 'C3', 'C3', 'F3', 'C3', 'F3', 'C3', 'G3', 'C3'] },
    },
    {
      label: '„Clopoței” (Jingle Bells) – J. L. Pierpont (1857)', bpm: 116,
      note: 'Refrenul, în Do major. La „Mi–Sol–Do–Re–Mi” toate cele patru degete sunt plasate dinainte: 4 pe Do, 3 pe Re, 2 pe Mi, 1 pe Sol.',
      steps: parse('E4:2 E4:2 E4:2:2 E4:2 E4:2 E4:2:2 E4:2 G4:1 C4:4:1.5 D4:3:.5 E4:2:4 | F4:1 F4:1 F4:1:1.5 F4:1:.5 F4:1 E4:2 E4:2 E4:2:.5 E4:2:.5 E4:2 D4:3 D4:3 E4:2 D4:3:2 | G4:1:2 | E4:2 E4:2 E4:2:2 E4:2 E4:2 E4:2:2 E4:2 G4:1 C4:4:1.5 D4:3:.5 E4:2:4 | F4:1 F4:1 F4:1:1.5 F4:1:.5 F4:1 E4:2 E4:2 E4:2:.5 E4:2:.5 | G4:1 G4:1 F4:2 D4:3 C4:4:4'),
      bass: { every: 2, roots: ['C3', 'C3', 'C3', 'C3', 'C3', 'C3', 'C3', 'C3', 'F3', 'F3', 'C3', 'C3', 'G3', 'G3', 'G3', 'G3', 'C3', 'C3', 'C3', 'C3', 'C3', 'C3', 'C3', 'C3', 'F3', 'F3', 'C3', 'C3', 'G3', 'G3', 'C3', 'C3'] },
    },
  ];

  /* ---------- demonstrații pentru lecții ---------- */
  function partsDemo(el) {
    const svg = sv('svg', { viewBox: '0 0 300 330', role: 'img', 'aria-label': 'Schema unei harpe cu părțile numerotate' });
    const yN = (x) => 46 + 34 * ((x - 50) / 200) + 16 * Math.sin(((x - 50) / 200) * Math.PI * 2 + Math.PI);
    const ySb = (x) => 92 + (252 - x) * (198 / 190);
    let d = '';
    for (let x = 50; x <= 252; x += 6) d += (d ? ' L' : 'M') + x + ' ' + yN(x).toFixed(1);
    svg.append(sv('polygon', { points: '252,80 276,96 84,306 58,292', fill: '#a9773d' }));
    svg.append(sv('line', { x1: 252, y1: 84, x2: 62, y2: 290, stroke: '#d8b27a', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    svg.append(sv('line', { x1: 50, y1: 40, x2: 50, y2: 300, stroke: '#7a4d24', 'stroke-width': 12, 'stroke-linecap': 'round' }));
    svg.append(sv('path', { d, fill: 'none', stroke: '#7a4d24', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    svg.append(sv('rect', { x: 36, y: 298, width: 70, height: 12, rx: 4, fill: '#7a4d24' }));
    for (let k = 0; k < 15; k++) {
      const x = 64 + k * 12.4, dg = k % 7;
      svg.append(sv('line', { x1: x, x2: x, y1: yN(x) + 6, y2: ySb(x) - 2, stroke: dg === 0 ? C_RED : dg === 3 ? F_BLUE : GUT, 'stroke-width': 2.2 - k * 0.08 }));
      svg.append(sv('rect', { x: x - 2.5, y: yN(x) + 8, width: 5, height: 7, rx: 1.5, fill: '#e0a443' }));
    }
    [[1, 28, 170], [2, 150, 22], [3, 118, 62], [4, 150, 140], [5, 196, 190], [6, 232, 150], [7, 70, 322]].forEach(([nr, x, y]) => {
      const t = sv('text', { x, y: y + 0.5, fill: '#14201e' }); t.textContent = nr;
      svg.append(sv('circle', { cx: x, cy: y, r: 10, fill: '#e9efe9' }), t);
    });
    el.append(h('div.stage', h('div.harpa-parts', svg, h('ol',
      h('li', h('b', 'Coloana'), ' – stâlpul din față; ține piept tensiunii corzilor.'),
      h('li', h('b', 'Gâtul (consola)'), ' – arcada de sus, cu cuiele de acordaj.'),
      h('li', h('b', 'Clapele'), ' – câte una la fiecare coardă; ridicată, urcă nota cu un semiton.'),
      h('li', h('b', 'Corzile'), ' – Do roșii, Fa negre sau albastre; cele groase (grave) sunt lângă coloană.'),
      h('li', h('b', 'Tabla de rezonanță'), ' – placa subțire de molid în care sunt prinse corzile.'),
      h('li', h('b', 'Cutia de rezonanță'), ' – corpul care amplifică sunetul; se sprijină pe umărul drept.'),
      h('li', h('b', 'Baza'), ' – tălpile; la harpa de concert aici stau cele 7 pedale.')))));
  }

  function postureDemo(el) {
    const items = [
      'Stau pe marginea din față a scaunului, cu spatele drept și tălpile pe podea.',
      'Harpa e înclinată spre mine și se sprijină ușor pe umărul drept, între genunchi.',
      'Corzile din mijlocul harpei sunt la nivelul ochilor; privesc corzile dinspre stânga.',
      'Coatele sunt ridicate, depărtate de corp; umerii sunt lăsați.',
      'Policele sunt sus, celelalte degete curbate în jos; degetul mic stă relaxat, nu atinge corzile.',
      'Ating corzile la mijlocul lor, cu pernița degetului, nu cu unghia.',
      'Mâna dreaptă e pe corzile acute, mâna stângă pe cele grave.',
    ];
    const count = h('p.small.muted');
    const box = h('div.harpa-check');
    const upd = () => { const c = box.querySelectorAll('input:checked').length; count.textContent = c + ' din ' + items.length + ' verificate' + (c === items.length ? ' – poziția ta e gata de cântat.' : ''); };
    items.forEach((t) => box.append(h('label', h('input', { type: 'checkbox', onchange: upd }), h('span', t))));
    el.append(h('div.card', h('h3', 'Verifică-ți poziția'), box, count));
    upd();
  }

  function orientDemo(el) {
    let lab = 'cf';
    const harp = makeHarp({ height: window.innerWidth < 600 ? 260 : 300, labels: lab, start: 7, showLevers: false });
    const Cs = [0, 7, 14, 21, 28], Fs = [3, 10, 17, 24];
    el.append(h('div.stage', h('h3', 'Reperele harpistului'),
      harp.el, legend(),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => playIdx(harp, Cs, 0.55, true) }, 'Toate corzile Do'),
        h('button.btn', { type: 'button', onclick: () => playIdx(harp, Fs, 0.55, true) }, 'Toate corzile Fa'),
        h('button.btn.primary', { type: 'button', onclick: () => playIdx(harp, [14, 15, 16, 17, 18, 19, 20, 21], 0.5, true) }, 'De la Do central în sus'),
        h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { lab = lab === 'cf' ? 'all' : 'cf'; e.currentTarget.setAttribute('aria-pressed', String(lab === 'all')); harp.setLabels(lab); } }, 'Arată toate numele')),
      h('p.small.muted', 'Atinge orice coardă ca s-o auzi; trage cu degetul peste corzi pentru glissando.')));
  }

  function glissDemo(el) {
    const harp = makeHarp({ height: window.innerWidth < 600 ? 260 : 300, labels: 'cf', showLevers: false });
    el.append(h('div.stage', h('h3', 'Glissando'), harp.el, legend(),
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => gliss(harp, 7, 28, 0.045) }, 'Urcând (degetul 2)'),
        h('button.btn', { type: 'button', onclick: () => gliss(harp, 28, 7, 0.045) }, 'Coborând (degetul 1)'),
        h('button.btn', { type: 'button', onclick: () => { const d = gliss(harp, 7, 28, 0.04); harp.later(() => gliss(harp, 27, 7, 0.04), d * 1000 + 40); } }, 'Dus-întors'),
        h('button.btn', { type: 'button', onclick: () => { harp.hush(); damp(); } }, 'Înăbușă corzile')),
      h('p.small.muted', 'Încearcă și tu: apasă pe o coardă și trage degetul lin peste celelalte, fără să te oprești.')));
  }

  const LEVER_KEYS = [
    { n: 'Do major / La minor', lv: [0, 0, 0, 0, 0, 0, 0], tonic: 0 },
    { n: 'Sol major / Mi minor', lv: [0, 0, 0, 1, 0, 0, 0], tonic: 4 },
    { n: 'Re major / Si minor', lv: [1, 0, 0, 1, 0, 0, 0], tonic: 1 },
    { n: 'La major / Fa♯ minor', lv: [1, 0, 0, 1, 1, 0, 0], tonic: 5 },
    { n: 'Mi major / Do♯ minor', lv: [1, 1, 0, 1, 1, 0, 0], tonic: 2 },
  ];
  // comenzi pentru clape: presetări + câte un buton pe notă
  function leverControls(harp, onChange) {
    const status = h('p.small');
    const btns = h('div.row.harpa-lev', { role: 'group', 'aria-label': 'Clape' });
    const keySel = h('select', { 'aria-label': 'Tonalitate', onchange: () => { if (keySel.value !== '') apply(LEVER_KEYS[+keySel.value].lv); else refresh(); } },
      LEVER_KEYS.map((k, i) => h('option', { value: String(i) }, k.n)), h('option', { value: '' }, 'Combinație liberă'));
    function refresh() {
      const lv = harp.levers;
      [...btns.children].forEach((b, d) => { b.setAttribute('aria-pressed', String(!!lv[d])); b.textContent = RON[d] + (lv[d] ? '♯' : ''); });
      const idx = LEVER_KEYS.findIndex((k) => k.lv.join() === lv.join());
      keySel.value = idx < 0 ? '' : String(idx);
      const upN = lv.map((v, d) => (v ? RON[d] : null)).filter(Boolean);
      const kn = keyName(lv);
      status.replaceChildren(h('b', kn || 'Combinație în afara tonalităților obișnuite'), ' · ' + (upN.length ? 'clape ridicate: ' + upN.join(', ') : 'toate clapele sunt jos'));
      if (onChange) onChange(lv);
    }
    function apply(lv) { harp.setLevers(lv); refresh(); }
    RON.forEach((r, d) => btns.append(h('button.btn', { type: 'button', 'aria-label': 'Clapele ' + r, onclick: () => { const lv = harp.levers; lv[d] = lv[d] ? 0 : 1; apply(lv); } }, r)));
    refresh();
    return { keySel: h('label.field', 'Tonalitate (clape)', keySel), btns, status, tonic() { const k = LEVER_KEYS.find((x) => x.lv.join() === harp.levers.join()); return k ? k.tonic : 0; } };
  }

  function pedalSim(el) {
    const order = [1, 0, 6, null, 2, 3, 4, 5];   // Re Do Si | Mi Fa Sol La
    const acc = [0, 0, 0, 0, 0, 0, 0];
    const SYM = { '-1': '♭', 0: '', 1: '♯' }, POS = { '-1': 'sus', 0: 'mijloc', 1: 'jos' };
    const row = h('div.harpa-ped'), status = h('p.small');
    let ids = [];
    const stopAll = () => { ids.forEach(clearTimeout); ids = []; };
    S.onLeave(stopAll);
    function refresh() {
      [...row.querySelectorAll('button')].forEach((b) => { const d = +b.dataset.d; b.replaceChildren(h('span', RON[d] + SYM[acc[d]]), h('small', POS[acc[d]])); b.setAttribute('aria-pressed', String(acc[d] !== 0)); });
      const kn = keyName(acc);
      status.replaceChildren(h('b', kn || 'Combinație specială'), kn ? '' : ' – nu e o gamă obișnuită; astfel de reglaje se folosesc pentru glissando pe acorduri.');
    }
    order.forEach((d) => {
      if (d == null) { row.append(h('span.sep', { 'aria-hidden': 'true' })); return; }
      row.append(h('button.btn', { type: 'button', 'data-d': String(d), 'aria-label': 'Pedala ' + RON[d], onclick: () => { acc[d] = acc[d] === 1 ? -1 : acc[d] + 1; refresh(); } }));
    });
    const set = (a) => { a.forEach((v, d) => (acc[d] = v)); refresh(); };
    function play(octs, gap, gain) {
      stopAll();
      const t0 = A.now() + 0.05; let k = 0;
      for (let oc = 0; oc < octs; oc++) for (let d = 0; d < 7; d++, k++) sound(60 - (octs > 1 ? 12 : 0) + oc * 12 + DEG[d] + acc[d], { when: t0 + k * gap, gain });
      sound(60 - (octs > 1 ? 12 : 0) + octs * 12 + acc[0], { when: t0 + k * gap, gain });
    }
    el.append(h('div.stage', h('h3', 'Cele 7 pedale ale harpei de concert'),
      h('p.small.muted', 'Piciorul stâng: Re, Do, Si. Piciorul drept: Mi, Fa, Sol, La. Apasă pe o pedală ca să-i schimbi poziția: sus = bemol, mijloc = natural, jos = diez.'),
      row, status,
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => play(1, 0.36, 0.55) }, 'Ascultă gama'),
        h('button.btn', { type: 'button', onclick: () => play(3, 0.045, 0.38) }, 'Glissando')),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => set([-1, -1, -1, -1, -1, -1, -1]) }, 'Toate sus (Do♭ major)'),
        h('button.btn', { type: 'button', onclick: () => set([0, 0, 0, 0, 0, 0, 0]) }, 'Do major'),
        h('button.btn', { type: 'button', onclick: () => set([0, 0, -1, 0, 0, -1, -1]) }, 'Mi♭ major'),
        h('button.btn', { type: 'button', onclick: () => set([0, 0, 0, -1, 0, 0, 1]) }, 'Glissando pentatonic (Si♯ = Do, Fa♭ = Mi)'))));
    refresh();
  }

  function leverDemo(el) {
    const harp = makeHarp({ lo: 7, hi: 21, height: window.innerWidth < 600 ? 240 : 270, labels: 'all' });
    const lc = leverControls(harp);
    el.append(h('div.stage', h('h3', 'Clapele harpei: schimbă tonalitatea'),
      h('p.small.muted', 'Fiecare buton ridică toate clapele notei respective (în toate octavele). Clapa ridicată e desenată aurie.'),
      harp.el, lc.keySel, lc.btns, lc.status,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { const t = 7 + lc.tonic(); playIdx(harp, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => t + k), 0.38, true); } }, 'Ascultă gama tonalității'))));
    pedalSim(el);
  }

  /* ---------- tab: Cântă ---------- */
  function playTab(el) {
    let lab = S.store.get('harpa.labels', 'cf');
    const harp = makeHarp({ height: window.innerWidth < 600 ? 310 : 390, labels: lab, start: 7, levers: S.store.get('harpa.levers', [0, 0, 0, 0, 0, 0, 0]) });
    const lc = leverControls(harp, (lv) => S.store.set('harpa.levers', lv));
    const rows = { zxcvbnm: 7, asdfghjk: 14, qwertyui: 21 };
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); harp.hush(); damp(); return; }
      for (const r in rows) { const x = (r === 'zxcvbnm' ? r + ',' : r).indexOf(k); if (x >= 0 && k.length === 1) { harp.pluck(rows[r] + x, { gain: 0.6 }); return; } }
    };
    document.addEventListener('keydown', onKey);
    S.onLeave(() => document.removeEventListener('keydown', onKey));
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Harpă cu clape – 29 de corzi, Do2–Do6'),
        seg([['cf', 'Doar Do și Fa'], ['all', 'Toate numele'], ['none', 'Fără nume']], lab, (v) => { lab = v; S.store.set('harpa.labels', v); harp.setLabels(v); }, 'Nume de note')),
      harp.el, legend(h('span', 'clapă aurie = ridicată (♯)')),
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => gliss(harp, 0, 28, 0.04) }, 'Glissando ↑'),
        h('button.btn', { type: 'button', onclick: () => gliss(harp, 28, 0, 0.04) }, 'Glissando ↓'),
        h('button.btn', { type: 'button', onclick: () => { harp.hush(); damp(); } }, 'Înăbușă corzile')),
      lc.keySel, lc.btns, lc.status));
    el.append(h('div.harpa-two',
      h('div.card', h('h3', 'Cum cânți aici'),
        h('p.small', 'Atinge o coardă ca s-o ciupești. Ține apăsat și trage peste corzi pentru glissando. Corzile sună lung, ca la harpa adevărată; „Înăbușă corzile” le oprește (tehnica se numește étouffé).'),
        h('p.small.muted', { html: 'Tastatură: <kbd>Z</kbd>…<kbd>,</kbd> = Do3–Do4, <kbd>A</kbd>…<kbd>K</kbd> = Do4–Do5 (Do central pe <kbd>A</kbd>), <kbd>Q</kbd>…<kbd>I</kbd> = Do5–Do6, <kbd>Spațiu</kbd> = înăbușă.' })),
      h('div.card', h('h3', 'De ce acordată în Do major?'),
        h('p.small', 'Cu toate clapele jos, corzile sunt exact clapele albe ale pianului – cel mai simplu de înțeles la început. Clapele pot doar să urce nota cu un semiton, deci de aici ajungi în tonalitățile cu diezi: Sol, Re, La, Mi major.'),
        h('p.small.muted', 'Mulți harpiști acordă în Mi♭ major (Si, Mi, La coborâte) și ridică trei clape pentru Do major: așa au la îndemână și tonalitățile cu bemoli – opt tonalități majore, de la Mi♭ la Mi.'))));
  }

  /* ---------- tab: Arpegii și acorduri ---------- */
  function chordsTab(el, opt) {
    opt = opt || {};
    let deg = 0, type = 'tri', inv = 0, hand = 'R', keyTonic = 0;
    const harp = makeHarp({ height: window.innerWidth < 600 ? 260 : 300, labels: 'cf', start: 7, showLevers: !opt.simple });
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    const title = h('div.harpa-prompt'), detail = h('p.small');
    const degRow = h('div.row', { role: 'group', 'aria-label': 'Acordul' });
    let ids = [];
    function notesFor(base) {
      let offs = type === 'tri' ? [0, 2, 4] : type === 'oct' ? [0, 2, 4, 7] : [0, 2, 4, 6];
      for (let k = 0; k < inv; k++) { offs.push(offs.shift() + 7); }
      let arr = offs.map((x) => base + x);
      while (arr[arr.length - 1] > 28) arr = arr.map((x) => x - 7);
      return arr;
    }
    function quality(r) {
      const a = harp.midi(r + 2) - harp.midi(r), b = harp.midi(r + 4) - harp.midi(r);
      return a === 4 && b === 7 ? 'major' : a === 3 && b === 7 ? 'minor' : a === 3 && b === 6 ? 'diminuat' : a === 4 && b === 8 ? 'mărit' : '';
    }
    function current() {
      const r = (keyTonic + deg) % 7, out = [];
      const fing = (arr, hd) => arr.map((i, k) => ({ i, f: arr.length - k, h: hd }));
      if (hand !== 'R') out.push(...fing(notesFor(7 + r), 'L'));
      if (hand !== 'L') out.push(...fing(notesFor(14 + r), 'R'));
      return out.sort((x, y) => x.i - y.i);
    }
    function show() {
      const r = (keyTonic + deg) % 7, cur = current();
      [...degRow.children].forEach((b, k) => {
        const rr = (keyTonic + k) % 7, q = quality(7 + rr);
        b.textContent = harp.name(rr) + (q === 'minor' ? ' m' : q === 'diminuat' ? ' dim' : '');
        b.setAttribute('aria-pressed', String(k === deg));
      });
      harp.mark(cur.map((x) => ({ i: x.i, text: x.f, kind: 'now', hand: x.h })));
      title.replaceChildren(h('b', harp.name(r) + ' ' + quality(7 + r)), ' · treapta ' + ROMAN[deg]);
      const one = cur.filter((x) => x.h === (hand === 'L' ? 'L' : 'R'));
      detail.textContent = 'Note (de jos în sus): ' + one.map((x) => harp.name(x.i)).join(' – ') + ' · degete: ' + one.map((x) => x.f).join(' – ') +
        (type === 'sev' ? ' · septacord (terțe suprapuse)' : '') + (inv ? ' · răsturnarea ' + (inv === 1 ? 'I' : inv === 2 ? 'a II-a' : 'a III-a') : ' · stare directă') +
        (hand === 'B' ? ' · mâna stângă (verde) cântă aceleași note cu o octavă mai jos' : '');
    }
    function play(mode) {
      ids.forEach(clearTimeout); ids = []; harp.hush();
      const cur = current(), t0 = A.now() + 0.05;
      if (mode === 'block') cur.forEach((x) => harp.pluck(x.i, { when: t0, gain: 0.42 }));
      else if (mode === 'roll') cur.forEach((x, k) => harp.pluck(x.i, { when: t0 + k * 0.085, gain: 0.46 }));
      else cur.concat(cur.slice(0, -1).reverse()).forEach((x, k) => harp.pluck(x.i, { when: t0 + k * 0.3, gain: 0.55 }));
    }
    S.onLeave(() => ids.forEach(clearTimeout));
    for (let k = 0; k < 7; k++) degRow.append(h('button.btn', { type: 'button', onclick: () => { deg = k; show(); play('roll'); } }, ''));
    let lc = null;
    if (!opt.simple) lc = leverControls(harp, () => { if (lc) { keyTonic = lc.tonic(); show(); } });
    const invSel = () => select('Poziție', [[0, 'Stare directă'], [1, 'Răsturnarea I'], [2, 'Răsturnarea a II-a']], inv, (v) => { inv = +v; show(); play('roll'); });
    const stage = h('div.stage',
      h('h3', opt.simple ? 'Acordurile din Do major' : 'Alege acordul'),
      degRow,
      h('div.row',
        select('Tip', [['tri', 'Triadă (3 note): 3-2-1'], ['oct', 'Cu octavă (4 note): 4-3-2-1'], ['sev', 'Septacord (4 note): 4-3-2-1']], type, (v) => { type = v; show(); play('roll'); }),
        invSel(),
        opt.simple ? null : select('Mâna', [['R', 'Dreapta'], ['L', 'Stânga'], ['B', 'Ambele']], hand, (v) => { hand = v; show(); play('roll'); }),
        lc ? lc.keySel : null),
      title, detail, harp.el,
      legend(h('span', 'cifra = degetul plasat pe coardă')),
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => play('roll') }, 'Arpegiat'),
        h('button.btn', { type: 'button', onclick: () => play('block') }, 'Placat'),
        h('button.btn', { type: 'button', onclick: () => play('slow') }, 'Arpegiu lent, dus-întors'),
        h('button.btn', { type: 'button', onclick: () => { harp.hush(); damp(); } }, 'Înăbușă')));
    el.append(stage);
    if (lc) keyTonic = lc.tonic();
    show();
    if (!opt.simple) {
      el.append(h('div.harpa-two',
        h('div.card', h('h3', 'Reguli de digitație'),
          h('div.prose', { html: '<ul><li>Toate degetele acordului se <b>plasează</b> pe corzi înainte de a cânta.</li><li>Triadă: <b>3-2-1</b> (de jos în sus), cu o coardă liberă între degete.</li><li>Patru note: <b>4-3-2-1</b>; la acordul cu octavă, între 2 și 1 rămân două corzi libere.</li><li>Ambele mâini folosesc aceleași cifre: policele (1) e mereu pe nota cea mai de sus.</li><li>La harpă acordurile se cântă de obicei <b>arpegiat</b>, de jos în sus; <b>placat</b> (toate notele deodată) doar când scrie „sec” sau o paranteză dreaptă.</li></ul>' })),
        h('div.card', h('h3', 'Treptele principale în Do major'),
          h('div.prose', { html: '<table><tr><th>Treaptă</th><th>Acord</th><th>Note</th></tr><tr><td>I</td><td>Do major</td><td>Do – Mi – Sol</td></tr><tr><td>IV</td><td>Fa major</td><td>Fa – La – Do</td></tr><tr><td>V</td><td>Sol major</td><td>Sol – Si – Re</td></tr><tr><td>VI</td><td>La minor</td><td>La – Do – Mi</td></tr><tr><td>II</td><td>Re minor</td><td>Re – Fa – La</td></tr></table><p class="small muted">Pe harpă orice triadă în stare directă arată la fel: o coardă da, una nu. Se schimbă doar coarda de pornire.</p>' }))));
    }
  }

  /* ---------- tab: Antrenament ---------- */
  const HINT = [
    'Do este coarda roșie.',
    'Re este prima coardă după cea roșie (spre corzile scurte).',
    'Mi este coarda dinaintea celei albastre.',
    'Fa este coarda albastră (neagră la harpa adevărată).',
    'Sol este prima coardă după cea albastră (spre corzile scurte).',
    'La este a doua coardă după cea albastră, la mijloc între Fa și următorul Do.',
    'Si este coarda dinaintea celei roșii.',
  ];
  function findGame(box) {
    let target = -1, ok = 0, total = 0, streak = 0, best = S.store.get('harpa.findBest', 0), locked = false;
    const prompt = h('div.harpa-prompt'), fb = h('p.harpa-fb', 'Atinge oricare coardă cu această notă, în orice octavă.'), score = h('div.harpa-score');
    const harp = makeHarp({
      height: window.innerWidth < 600 ? 260 : 300, labels: 'none', start: 7, showLevers: false,
      onPluck(i, gl) {
        if (gl || locked) return;
        total++;
        if (i % 7 === target) {
          ok++; streak++; if (streak > best) { best = streak; S.store.set('harpa.findBest', best); }
          harp.mark([{ i, text: RON[target], kind: 'ok' }]); fb.className = 'harpa-fb ok'; fb.textContent = 'Corect! ' + HINT[target];
          locked = true; harp.later(next, 900);
        } else {
          streak = 0; harp.mark([{ i, text: RON[i % 7], kind: 'bad' }]); fb.className = 'harpa-fb no';
          fb.textContent = 'Aceasta este ' + RON[i % 7] + '. Indiciu: ' + HINT[target];
        }
        upd();
      },
    });
    function upd() { score.replaceChildren(h('span', 'Corecte: ', h('b', ok + ' din ' + total)), h('span', 'Serie: ', h('b', String(streak))), h('span', 'Record: ', h('b', String(best)))); }
    function next() {
      let t; do { t = Math.floor(Math.random() * 7); } while (t === target);
      target = t; locked = false; harp.mark([]);
      prompt.replaceChildren('Găsește coarda: ', h('b', RON[target]));
      if (total) { fb.className = 'harpa-fb'; fb.textContent = 'Atinge oricare coardă cu această notă.'; }
    }
    box.append(h('div.stage', prompt, harp.el, legend(), fb, score,
      h('div.row', h('button.btn', { type: 'button', onclick: () => { ok = total = streak = 0; upd(); next(); } }, 'Ia-o de la zero'))));
    next(); upd();
  }
  function earGame(box) {
    let target = -1, answered = true, ok = 0, total = 0, range = 5, ids = [];
    const fb = h('p.harpa-fb', 'Apasă „Ascultă”: auzi întâi Do central (reper), apoi nota-mister. Atinge coarda pe care crezi că ai auzit-o.');
    const score = h('div.harpa-score');
    const harp = makeHarp({
      lo: 14, hi: 21, height: 230, labels: 'all', showLevers: false,
      onPluck(i, gl) {
        if (gl || answered || target < 0) return;
        answered = true; total++;
        if (i === target) { ok++; harp.mark([{ i, text: harp.name(i), kind: 'ok' }]); fb.className = 'harpa-fb ok'; fb.textContent = 'Corect, a fost ' + harp.name(target) + '!'; }
        else { harp.mark([{ i, text: harp.name(i), kind: 'bad' }, { i: target, text: harp.name(target), kind: 'ok' }]); fb.className = 'harpa-fb no'; fb.textContent = 'A fost ' + harp.name(target) + ', nu ' + harp.name(i) + '. Ascultă diferența atingând ambele corzi.'; }
        btn.textContent = 'Nota următoare'; upd();
      },
    });
    function upd() { score.replaceChildren(h('span', 'Corecte: ', h('b', ok + ' din ' + total))); }
    function hear() {
      ids.forEach(clearTimeout); ids = [];
      const t0 = A.now() + 0.05;
      sound(60, { when: t0, gain: 0.5 }); harp.vib(14, 50);
      sound(harp.midi(target), { when: t0 + 1.0, gain: 0.6 });
    }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (answered) {
        let t; do { t = 14 + Math.floor(Math.random() * range); } while (t === target && range > 1);
        target = t; answered = false; harp.mark([]); fb.className = 'harpa-fb'; fb.textContent = 'Care coardă a sunat a doua oară?'; btn.textContent = 'Ascultă din nou';
      }
      hear();
    } }, 'Ascultă');
    S.onLeave(() => ids.forEach(clearTimeout));
    box.append(h('div.stage', h('div.harpa-prompt', 'Ce notă ai auzit?'),
      seg([[5, 'Do–Sol (5 note)'], [8, 'Toată octava (8 note)']], range, (v) => { range = +v; }, 'Dificultate'),
      harp.el, h('div.row', btn), fb, score));
    upd();
  }
  function trainTab(el) {
    let mode = S.store.get('harpa.train', 'find');
    const box = h('div.col');
    const open = (m) => {
      mode = m; S.store.set('harpa.train', m);
      box.replaceChildren();
      if (m === 'find') findGame(box); else earGame(box);
    };
    el.append(seg([['find', 'Găsește coarda'], ['ear', 'Auz: ce notă e?']], mode, open, 'Joc'), box,
      h('p.small.muted', 'La „Găsește coarda” numele notelor sunt ascunse: te orientezi doar după corzile roșii (Do) și albastre (Fa), exact ca harpistul.'));
    open(mode);
  }

  /* ---------- tab: Piese ---------- */
  function piecesTab(el) {
    stepper(el, { lo: 7, hi: 21, variants: PIECES, select: 'Piesa', title: 'Piese pas cu pas' });
    el.append(h('div.card', h('h3', 'Cum exersezi o piesă'),
      h('div.prose', { html: '<ol><li>Parcurge piesa cu „Pasul următor”: uită-te ce degete se plasează împreună (grupurile sunt despărțite printr-un spațiu în șirul de note).</li><li>Cântă fiecare grup de 4 ori, rar, până când plasarea vine fără să te gândești.</li><li>Leagă grupurile două câte două, apoi toată fraza.</li><li>Abia apoi pornește redarea și cântă împreună cu ea, la tempo mic.</li></ol><p class="small muted">Digitațiile sunt propuneri potrivite pentru începători; profesorii folosesc uneori variante. Cifra 1 = degetul mare, 2 = arătător, 3 = mijlociu, 4 = inelar.</p>' })));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    {
      id: 'tipuri', title: 'Tipuri de harpă și părțile ei', level: 1, minutes: 6,
      html: `<p>Harpa este un instrument cu corzi ciupite, întinse într-un cadru triunghiular. Fiecare coardă dă o singură notă – nu apeși nimic cu cealaltă mână, ca la chitară.</p>
<ul><li><b>Harpa cu clape</b> (numită și celtică): 22–38 de corzi, cel mai des 34. Este ușoară, mai ieftină și e instrumentul obișnuit pentru început. Fiecare coardă are sus o <b>clapă</b> mică; ridicată, scurtează coarda și urcă nota cu un semiton.</li>
<li><b>Harpa de concert</b> (cu pedale): 47 de corzi, peste șase octave, aproximativ 1,85 m și 36 kg. În loc de clape are <b>7 pedale</b>, câte una pentru fiecare notă (Do, Re, Mi, Fa, Sol, La, Si), fiecare cu trei poziții: bemol, natural, diez. O pedală schimbă deodată toate corzile cu acel nume.</li></ul>
<p>Corzile sunt acordate <b>diatonic</b>, ca clapele albe ale pianului. În acest curs harpa are 29 de corzi (Do2–Do6) și este acordată în <b>Do major</b>, cu toate clapele jos.</p>
<p class="note">Reperul de aur: toate corzile <b>Do sunt roșii</b>, toate corzile <b>Fa sunt negre sau albastru-închis</b>. Aici Fa este desenat albastru, ca să se vadă pe fundal întunecat.</p>`,
      demo: partsDemo,
    },
    {
      id: 'pozitia', title: 'Poziția la harpă', level: 1, minutes: 5,
      html: `<p>Sunetul frumos începe cu o poziție relaxată. Harpa nu se ține în brațe: stă în echilibru, sprijinită ușor pe tine.</p>
<ol><li>Așază-te pe marginea din față a unui scaun fără brațe, cu tălpile pe podea.</li>
<li>Înclină harpa spre tine până când cutia de rezonanță atinge <b>umărul drept</b>; instrumentul stă între genunchi.</li>
<li><b>Mâna dreaptă</b> cântă corzile acute, <b>mâna stângă</b> pe cele grave (brațul stâng ajunge mai departe, fiindcă harpa e pe umărul drept).</li>
<li>Ridică coatele, lasă umerii jos. Încheietura dreaptă poate atinge ușor marginea tablei de rezonanță; stânga rămâne liberă.</li>
<li>Forma mâinii: <b>policele sus, degetele jos</b>, rotunjite, ca și cum ai ține o minge mică. Corzile se ating la mijlocul lor, cu pernița degetului.</li></ol>
<p>Unghiile se țin scurte. Primele zile exersează câte 5–10 minute: pielea degetelor are nevoie de timp ca să se întărească.</p>`,
      demo: postureDemo,
    },
    {
      id: 'orientare', title: 'Orientarea pe corzi: roșu și negru', level: 1, minutes: 6,
      html: `<p>Cu zeci de corzi care arată la fel, harpistul se orientează după culori. Pornind de la o coardă roșie și mergând spre corzile mai scurte (mai acute), notele se succed mereu la fel:</p>
<p><b>Do</b> (roșu) – Re – Mi – <b>Fa</b> (negru/albastru) – Sol – La – Si – <b>Do</b> (roșu) …</p>
<ul><li>Între roșu și negru sunt <b>două</b> corzi albe: Re și Mi.</li>
<li>Între negru și următorul roșu sunt <b>trei</b> corzi albe: Sol, La și Si.</li>
<li><b>Do central</b> (C4) este coarda roșie din mijlocul harpei, marcată aici cu un punct auriu.</li></ul>
<p>Corzile lungi și groase, de lângă coloană, sunt cele grave; cele scurte, de lângă umărul tău, sunt cele acute.</p>`,
      demo: orientDemo,
    },
    {
      id: 'ciupire', title: 'Prima ciupire: degetul 2, apoi degetul 1', level: 1, minutes: 8,
      html: `<p>La harpă se cântă cu <b>patru degete</b> la fiecare mână, numerotate la fel la ambele: <b>1 = degetul mare</b>, <b>2 = arătător</b>, <b>3 = mijlociu</b>, <b>4 = inelar</b>. Degetul mic nu se folosește: e prea scurt ca să ajungă la corzi fără să strice forma mâinii.</p>
<p><b>Degetul 2:</b> sprijină pernița pe coardă, apasă puțin, apoi <b>închide degetul spre palmă</b>, până atinge palma. Coarda scapă de sub deget și sună. Nu trage coarda spre tine și nu o agăța cu unghia.</p>
<p><b>Degetul 1:</b> policele stă sus, întins. Ciupește împingând coarda înainte și se închide <b>peste arătător</b>, pe latura acestuia.</p>
<p class="note">După fiecare notă mâna se închide moale, ca un pumn relaxat, apoi se deschide pentru următoarea. Această închidere completă dă sunetul plin al harpei.</p>
<p>În exercițiu: patru note cu degetul 2 (Do, Re, Mi, Fa), apoi patru cu degetul 1 (Sol, La, Si, Do).</p>`,
      demo(el) {
        stepper(el, { lo: 7, hi: 21, title: 'Câte un deget, câte o notă', variants: [
          { label: 'Mâna dreaptă', bpm: 60, steps: parse('C4:2 | D4:2 | E4:2 | F4:2 | G4:1 | A4:1 | B4:1 | C5:1', 'R', 2) },
          { label: 'Mâna stângă', bpm: 60, steps: parse('C3:2 | D3:2 | E3:2 | F3:2 | G3:1 | A3:1 | B3:1 | C4:1', 'L', 2) },
        ] });
      },
    },
    {
      id: 'plasare21', title: 'Plasarea: degetele 2 și 1 împreună', level: 1, minutes: 8,
      html: `<p>Secretul tehnicii de harpă este <b>plasarea</b> (în engleză „placing”): pui degetele pe corzi <b>înainte</b> de a cânta, toate cele de care ai nevoie în grupul următor. Așa mâna știe dinainte unde merge și notele se leagă.</p>
<ol><li>Plasează <b>2 pe Do</b> și <b>1 pe Re</b> – amândouă odată.</li>
<li>Cântă 2 (se închide în palmă), în timp ce 1 rămâne pe coarda lui.</li>
<li>Cântă 1. Mâna e acum închisă.</li>
<li>Deschide mâna și plasează din nou ambele degete pe următoarele două corzi.</li></ol>
<p><b>Regulă:</b> când melodia <b>urcă</b>, cifrele <b>scad</b> (2 → 1); când <b>coboară</b>, cifrele <b>cresc</b> (1 → 2). Policele e mereu pe nota cea mai acută a grupului.</p>
<p>În demonstrație, cercul plin arată degetul care cântă, iar cercul gol – degetul deja plasat, care așteaptă.</p>`,
      demo(el) {
        stepper(el, { lo: 7, hi: 21, title: 'Plasare 2-1', variants: [
          { label: 'Urcând', bpm: 66, steps: parse('C4:2 D4:1 | D4:2 E4:1 | E4:2 F4:1 | F4:2 G4:1') },
          { label: 'Coborând', bpm: 66, steps: parse('G4:1 F4:2 | F4:1 E4:2 | E4:1 D4:2 | D4:1 C4:2') },
          { label: 'Mâna stângă', bpm: 66, steps: parse('C3:2 D3:1 | D3:2 E3:1 | E3:2 F3:1 | F3:2 G3:1', 'L') },
        ] });
      },
    },
    {
      id: 'plasare321', title: 'Trei degete plasate: 3-2-1', level: 1, minutes: 10,
      html: `<p>Adaugă degetul mijlociu. Plasezi <b>3, 2 și 1</b> pe trei corzi vecine, apoi le cânți pe rând, de jos în sus: 3 – 2 – 1.</p>
<ul><li>Toate trei ating corzile <b>în același moment</b>; nu le „căuta” unul câte unul.</li>
<li>Degetele care încă n-au cântat <b>rămân pe corzi</b>. Ele țin mâna stabilă.</li>
<li>Coborând, ordinea e 1 – 2 – 3: plasezi tot trei degete, dar începe policele.</li></ul>
<p>Numără rar „un-doi-trei, plasez” și folosește ultimul timp ca să deschizi mâna și să prinzi următoarele trei corzi.</p>`,
      demo(el) {
        stepper(el, { lo: 7, hi: 21, title: 'Plasare 3-2-1', variants: [
          { label: 'Urcând', bpm: 72, steps: parse('C4:3 D4:2 E4:1:2 | D4:3 E4:2 F4:1:2 | E4:3 F4:2 G4:1:2 | F4:3 G4:2 A4:1:2') },
          { label: 'Coborând', bpm: 72, steps: parse('A4:1 G4:2 F4:3:2 | G4:1 F4:2 E4:3:2 | F4:1 E4:2 D4:3:2 | E4:1 D4:2 C4:3:2') },
          { label: 'Mâna stângă', bpm: 72, steps: parse('C3:3 D3:2 E3:1:2 | D3:3 E3:2 F3:1:2 | E3:3 F3:2 G3:1:2 | F3:3 G3:2 A3:1:2', 'L') },
        ] });
      },
    },
    {
      id: 'plasare4321', title: 'Toată mâna: 4-3-2-1', level: 2, minutes: 10,
      html: `<p>Cu inelarul (4) ai mâna completă: patru degete pe patru corzi vecine, plasate deodată. De aici se construiesc gamele, arpegiile și acordurile.</p>
<ul><li>Urcând: <b>4 – 3 – 2 – 1</b>. Coborând: <b>1 – 2 – 3 – 4</b>.</li>
<li>Degetul 4 este cel mai slab: închide-l conștient până în palmă, altfel nota lui sună stins.</li>
<li>Policele rămâne <b>sus</b>, mai sus decât celelalte degete; nu-l lăsa să cadă lângă arătător.</li></ul>
<p>Exersează întâi doar plasarea, fără sunet: pui patru degete, le ridici, le pui pe următoarele patru corzi. Apoi cântă.</p>`,
      demo(el) {
        stepper(el, { lo: 7, hi: 21, title: 'Plasare 4-3-2-1', variants: [
          { label: 'Urcând', bpm: 76, steps: parse('C4:4 D4:3 E4:2 F4:1 | D4:4 E4:3 F4:2 G4:1 | E4:4 F4:3 G4:2 A4:1 | G4:4 A4:3 B4:2 C5:1') },
          { label: 'Coborând', bpm: 76, steps: parse('C5:1 B4:2 A4:3 G4:4 | A4:1 G4:2 F4:3 E4:4 | G4:1 F4:2 E4:3 D4:4 | F4:1 E4:2 D4:3 C4:4') },
          { label: 'Mâna stângă', bpm: 76, steps: parse('C3:4 D3:3 E3:2 F3:1 | D3:4 E3:3 F3:2 G3:1 | E3:4 F3:3 G3:2 A3:1 | G3:4 A3:3 B3:2 C4:1', 'L') },
        ] });
      },
    },
    {
      id: 'gama', title: 'Gama Do major cu trecerea degetelor', level: 2, minutes: 12,
      html: `<p>O gamă are opt note, iar tu ai patru degete. Soluția: două grupuri de câte patru, legate printr-o <b>trecere</b>. Digitația standard, la fel pentru ambele mâini:</p>
<table><tr><th>Urcând</th><td>Do</td><td>Re</td><td>Mi</td><td>Fa</td><td>Sol</td><td>La</td><td>Si</td><td>Do</td></tr>
<tr><th>deget</th><td>4</td><td>3</td><td>2</td><td>1</td><td>4</td><td>3</td><td>2</td><td>1</td></tr>
<tr><th>Coborând</th><td>Do</td><td>Si</td><td>La</td><td>Sol</td><td>Fa</td><td>Mi</td><td>Re</td><td>Do</td></tr>
<tr><th>deget</th><td>1</td><td>2</td><td>3</td><td>4</td><td>1</td><td>2</td><td>3</td><td>4</td></tr></table>
<p class="small muted">Pe fiecare coardă stă același deget la urcare și la coborâre.</p>
<p><b>Trecerea urcând:</b> plasezi 4-3-2-1 pe Do–Fa. Cânți 4, 3, 2. Cât timp <b>policele încă stă pe Fa</b>, degetul 4 trece <b>pe sub</b> police și se așază pe Sol (împreună cu 3 și 2 pe La și Si). Abia apoi cântă policele, care urcă imediat pe Do.</p>
<p><b>Trecerea coborând:</b> cânți 1, 2, 3 pe Do–Si–La. Cât timp <b>4 încă stă pe Sol</b>, policele trece <b>pe deasupra</b> și se plasează pe Fa. Cânți 4, apoi restul degetelor se așază pe Mi–Re–Do.</p>
<p class="note">Niciodată mâna nu rămâne „în aer”: în momentul trecerii există mereu un deget pe coardă. Urmărește în demonstrație cercurile goale la nota Fa (urcând) și Sol (coborând).</p>`,
      demo(el) {
        const up = 'C4:4 D4:3 E4:2 F4:1 | ^ G4:4 A4:3 B4:2 C5:1', dn = 'C5:1 B4:2 A4:3 G4:4 | ^ F4:1 E4:2 D4:3 C4:4';
        const L = (s) => s.replace(/([A-G])(\d)/g, (m, l, oc) => l + (oc - 1));
        stepper(el, { lo: 7, hi: 21, title: 'Gama Do major', variants: [
          { label: 'Urcând', bpm: 72, steps: parse(up) },
          { label: 'Coborând', bpm: 72, steps: parse(dn) },
          { label: 'Dus-întors', bpm: 80, steps: parse(up + ' | ' + dn) },
          { label: 'Mâna stângă', bpm: 72, steps: parse(L(up) + ' | ' + L(dn), 'L') },
        ] });
      },
    },
    {
      id: 'acorduri', title: 'Acorduri plasate și arpegiate', level: 2, minutes: 10,
      html: `<p>Pe harpă un acord se vede imediat: iei o coardă, sari una, iei următoarea. <b>Do – Mi – Sol</b> este acordul de Do major.</p>
<ul><li><b>Triada</b> (3 note) se plasează cu <b>3-2-1</b>, cu câte o coardă liberă între degete.</li>
<li><b>Acordul de patru note</b> (cu octava de sus: Do – Mi – Sol – Do) se plasează cu <b>4-3-2-1</b>; între degetele 2 și 1 rămân două corzi libere, de aceea policele stă mult ridicat.</li>
<li><b>Arpegiat:</b> degetele pleacă pe rând, foarte repede, de jos în sus – sunetul „rulat” tipic harpei (chiar cuvântul „arpegiu” vine de la <i>arpa</i>).</li>
<li><b>Placat:</b> toate degetele se închid în același moment; sună ferm, ca la pian.</li></ul>
<p>În ambele cazuri plasezi întâi <b>toate</b> degetele, verifici că fiecare e pe coarda lui, apoi cânți. Cele trei acorduri de bază din Do major sunt <b>Do</b> (treapta I), <b>Fa</b> (IV) și <b>Sol</b> (V): cu ele acompaniezi majoritatea cântecelor simple.</p>`,
      demo(el) { chordsTab(el, { simple: true }); },
    },
    {
      id: 'glissando', title: 'Glissando', level: 2, minutes: 6,
      html: `<p>Efectul cel mai cunoscut al harpei: degetul alunecă peste multe corzi, într-un val de sunet.</p>
<ul><li><b>Urcând</b> (spre tine, spre corzile scurte): alunecă <b>degetul 2</b>, ușor curbat, cu mâna moale.</li>
<li><b>Coborând</b> (spre coloană): alunecă <b>policele</b> (1).</li>
<li>Atinge corzile <b>superficial</b>, cu vârful perniței; brațul conduce mișcarea, cu viteză egală. Nu apăsa – fiecare coardă trebuie doar „mângâiată”.</li>
<li>Gândește prima și ultima notă: glissando-ul pornește și se oprește pe o coardă anume, de obicei pe timp.</li></ul>
<p>Pe harpa acordată în Do major, glissando-ul sună ca gama Do major. Schimbând clapele (sau pedalele) schimbi „culoarea” glissando-ului – vezi lecția despre clape și pedale.</p>`,
      demo: glissDemo,
    },
    {
      id: 'impreuna', title: 'Mâini împreună', level: 2, minutes: 12,
      html: `<p>La harpă ambele mâini au policele sus, deci folosesc <b>aceleași digitații</b>: ce ai învățat la dreapta este valabil identic la stânga, doar pe corzi mai grave. În demonstrație mâna stângă e desenată cu verde, dreapta cu auriu.</p>
<ol><li><b>Arpegiu trecut între mâini:</b> stânga cântă Do – Mi – Sol (3-2-1), dreapta continuă cu aceleași note o octavă mai sus. Cât cântă o mână, cealaltă se plasează deja.</li>
<li><b>Gama în octave paralele:</b> ambele mâini cântă 4-3-2-1, trec și continuă 4-3-2-1 în același timp.</li>
<li><b>Acord și melodie:</b> stânga pune un acord pe primul timp, dreapta cântă melodia.</li></ol>
<p class="note">Învață întâi fiecare mână separat, apoi împreună de două ori mai rar. Privește mai ales mâna stângă – dreapta e aproape de ochi, stânga e departe.</p>`,
      demo(el) {
        const rUp = 'C4:4 D4:3 E4:2 F4:1 | ^ G4:4 A4:3 B4:2 C5:1', lUp = 'C3:4 D3:3 E3:2 F3:1 | ^ G3:4 A3:3 B3:2 C4:1';
        const chordC = [['C3', 3], ['E3', 2], ['G3', 1]], chordG = [['B2', 3], ['D3', 2], ['G3', 1]];
        const mel = parse('E4:1 D4:2 C4:3 D4:2 | E4:1 E4:1 E4:1:2 | D4:2 D4:2 D4:2:2 | E4:1 D4:2 C4:3:2');
        const withChord = (k, ch) => { mel[k] = { notes: mel[k].notes.concat(chordStep(ch, 'L').notes), placed: mel[k].placed, beats: mel[k].beats, g: true, roll: false }; };
        withChord(0, chordC); withChord(4, chordC); withChord(7, chordG); withChord(10, chordC);
        stepper(el, { lo: 6, hi: 21, title: 'Două mâini', variants: [
          { label: 'Arpegiu trecut între mâini', bpm: 80, steps: parse('C3:3 E3:2 G3:1', 'L').concat(parse('C4:3 E4:2 G4:1:2 | G4:1 E4:2 C4:3', 'R'), parse('G3:1 E3:2 C3:3:2', 'L')) },
          { label: 'Gama în octave', bpm: 66, steps: zip(parse(rUp), parse(lUp, 'L')) },
          { label: 'Acord și melodie', bpm: 84, steps: mel },
        ] });
      },
    },
    {
      id: 'clape-pedale', title: 'Clape și pedale: alte tonalități', level: 3, minutes: 10,
      html: `<p>Harpa are doar șapte corzi pe octavă. Diezii și bemolii se obțin schimbând lungimea corzii cu un mecanism.</p>
<p><b>Harpa cu clape.</b> Ridici clapa → nota urcă un semiton. Pentru <b>Sol major</b> ai nevoie de Fa♯: ridici clapele tuturor corzilor Fa (cele negre – ușor de găsit). Apoi, în ordinea diezilor Fa – Do – Sol – Re:</p>
<table><tr><th>Tonalitate</th><th>Clape ridicate</th></tr>
<tr><td>Do major / La minor</td><td>niciuna</td></tr><tr><td>Sol major / Mi minor</td><td>Fa</td></tr><tr><td>Re major / Si minor</td><td>Fa, Do</td></tr><tr><td>La major / Fa♯ minor</td><td>Fa, Do, Sol</td></tr><tr><td>Mi major / Do♯ minor</td><td>Fa, Do, Sol, Re</td></tr></table>
<p>Clapele se schimbă cu <b>mâna stângă</b>, de obicei într-o pauză. Am ales aici acordajul în Do major pentru că e cel mai ușor de înțeles; dezavantajul e că nu poți obține bemoli. De aceea mulți harpiști acordă în <b>Mi♭ major</b> și cântă Do major cu clapele Si, Mi și La ridicate.</p>
<p><b>Harpa de concert.</b> Corzile libere sunt acordate în <b>Do♭ major</b>. Cele 7 pedale au câte trei trepte: <b>sus = bemol</b>, <b>mijloc = natural</b>, <b>jos = diez</b>. Piciorul stâng acționează <b>Re, Do, Si</b>, cel drept <b>Mi, Fa, Sol, La</b>. Cu toate pedalele la mijloc, harpa sună în Do major. Mecanismul „cu dublă acțiune” a fost brevetat de Sébastien Érard în 1810 și permite cântatul în orice tonalitate.</p>`,
      demo: leverDemo,
    },
    {
      id: 'piesa', title: 'Prima piesă: „Oda bucuriei”', level: 2, minutes: 15,
      html: `<p>Tema lui Beethoven folosește doar cinci corzi vecine, de la Do central la Sol, deci mâna dreaptă aproape că nu se mută. E perfectă pentru a pune în practică plasarea.</p>
<ol><li><b>Găsește poziția:</b> Do central (coarda roșie din mijloc) și Fa (coarda neagră) îți încadrează toată melodia.</li>
<li><b>Citește grupurile:</b> „Mi Mi Fa Sol” se cântă cu 3-3-2-1 – plasezi 3, 2 și 1 pe Mi, Fa, Sol; după primul Mi, degetul 3 revine pe aceeași coardă.</li>
<li><b>La coborâre</b> („Sol Fa Mi Re”) plasezi 1-2-3-4: toate cele patru degete, cu policele pe Sol.</li>
<li><b>Notele repetate</b> se cântă cu același deget, care se așază din nou pe coardă chiar înainte de a cânta.</li></ol>
<p>Când melodia merge sigur, apasă „Cu bas la mâna stângă”: redarea adaugă un Do sau un Sol grav la fiecare jumătate de măsură. Încearcă apoi să cânți tu basul cu degetul 2 al mâinii stângi, pe corzile Do și Sol de sub Do central.</p>
<p class="small muted">Mai multe piese găsești în tabul „Piese”.</p>`,
      demo(el) { stepper(el, { lo: 7, hi: 21, variants: [PIECES[0]], title: 'Oda bucuriei – mâna dreaptă' }); },
    },
  ];

  S.register({
    id: 'harpa',
    name: 'Harpă',
    family: 'Coarde',
    tagline: 'Corzi roșii și negre, patru degete și glissando: harpa cu clape, de la prima ciupire la prima piesă.',
    intro: 'Harpă cu clape de 29 de corzi, acordată în Do major. Înveți să te orientezi după corzile roșii (Do) și negre (Fa), să plasezi degetele și să cânți game, acorduri și glissando.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'acorduri', label: 'Arpegii și acorduri', render: (el) => chordsTab(el) },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: piecesTab },
    ],
  });
})();
