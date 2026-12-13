/* SPDX-License-Identifier: Apache-2.0 */
/* Cobză — modul pentru „Școala de instrumente”. Acordaj folosit: Re–La–Re–Sol (d–a–d–g). */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'cobza';

  /* ---------- stil ---------- */
  if (!document.getElementById('cobza-style')) {
    const st = document.createElement('style'); st.id = 'cobza-style';
    st.textContent = `
.cobza-board { display:block; width:100%; min-width:600px; height:auto; touch-action:manipulation; cursor:pointer; user-select:none; -webkit-user-select:none; }
.cobza-board text { font-family: var(--font-body); }
.cobza-readout { min-height:1.6em; font-weight:600; }
.cobza-cells { display:grid; gap:4px; grid-auto-flow:column; grid-auto-columns:minmax(30px,1fr); }
.cobza-cell { border:1px solid var(--stage-line); border-radius:8px; min-height:52px; display:flex; flex-direction:column; align-items:center; justify-content:center; font-weight:700; color:#d9e2dd; font-size:1.05rem; line-height:1.1; }
.cobza-cell small { font-size:.62rem; font-weight:600; color:#9db0aa; }
.cobza-cell.beat { border-color:#5d726b; }
.cobza-cell.rest { color:#55665f; }
.cobza-cell.on { background:#e0a443; border-color:#e0a443; color:#14201e; }
.cobza-cell.on small { color:#14201e; }
.cobza-cell.hit { box-shadow: inset 0 0 0 2px #6fd3a0; }
.cobza-cell.miss { box-shadow: inset 0 0 0 2px #ef7d70; }
.cobza-prog { display:flex; flex-wrap:wrap; gap:6px; }
.cobza-prog span { padding:4px 12px; border-radius:999px; border:1px solid var(--stage-line); font-weight:700; color:#d9e2dd; }
.cobza-prog span.on { background:#e0a443; border-color:#e0a443; color:#14201e; }
.cobza-chords { display:grid; gap:12px; grid-template-columns:repeat(auto-fill,minmax(158px,1fr)); }
.cobza-chord { background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); padding:12px; display:flex; flex-direction:column; gap:6px; min-width:0; }
.cobza-chord svg { width:100%; height:auto; display:block; }
.cobza-chord h4 { display:flex; justify-content:space-between; align-items:baseline; gap:6px; }
.cobza-chord .row { flex-wrap:nowrap; gap:6px; }
.cobza-chord .row .btn { flex:1 1 0; padding:8px 6px; min-width:0; }
.cobza-chord h4 span { font:500 .8rem var(--font-body); color:var(--muted); }
.cobza-tap { min-height:84px; font-size:1.15rem; width:100%; touch-action:manipulation; }
.cobza-big { font:800 1.6rem var(--font-display); }
.cobza-open { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
.cobza-open .btn { min-height:64px; padding:6px 4px; }
.cobza-open .btn b { display:block; font-size:1.1rem; }
.cobza-open .btn span { font-size:.75rem; color:#9db0aa; font-weight:500; }
.cobza-open .btn.lit { background:#e0a443; border-color:#e0a443; color:#14201e; }
.cobza-open .btn.lit span { color:#14201e; }
.cobza-map { border-collapse:collapse; font-size:.9rem; min-width:520px; width:100%; }
.cobza-map th, .cobza-map td { border-bottom:1px solid var(--line); padding:7px 8px; text-align:center; white-space:nowrap; }
.cobza-map th:first-child, .cobza-map td:first-child { text-align:left; font-weight:700; }
.cobza-map td.o { color:var(--brass); font-weight:700; }
.cobza-two { display:grid; gap:16px; grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)); align-items:start; }
.cobza-range { width:100%; min-height:40px; }
.cobza-ctl { display:flex; flex-wrap:wrap; gap:10px 14px; align-items:end; }
.cobza-ctl .field { min-width:0; }
.cobza-ctl select { max-width:100%; }
.cobza-ctl .cobza-tempo { flex:1 1 180px; }
`;
    document.head.appendChild(st);
  }

  /* ---------- acordaj și sunet ---------- */
  // Indexul 0 = corul 4 (cel gros, cel mai aproape de fața cobzarului) … indexul 3 = corul 1 (cel subțire).
  const COURSES = [
    { nr: 4, midi: M.midi('D3'), oct: true, desc: 'gros, dublat la octavă' },
    { nr: 3, midi: M.midi('A3'), oct: false, desc: 'la unison' },
    { nr: 2, midi: M.midi('D4'), oct: false, desc: 'la unison' },
    { nr: 1, midi: M.midi('G4'), oct: false, desc: 'la unison, subțire' },
  ];
  const OPEN = COURSES.map((c) => c.midi);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const noteLabel = (m) => M.ro(m) + ' (' + M.name(m) + ')';
  const courseName = (ci) => 'corul ' + COURSES[ci].nr + ' (' + M.ro(OPEN[ci]) + ')';

  // Un cor = două corzi ciupite aproape simultan; a doua e ușor dezacordată (sau la octavă).
  function playCourse(ci, semis, o) {
    o = o || {};
    const f = Math.round(hz(OPEN[ci] + (semis || 0)) * 50) / 50, g = o.gain == null ? 0.34 : o.gain, t = o.when || 0;
    const dur = o.dur || 1.3, bright = o.bright || 0.3;
    A.pluck(f, { when: t, dur, gain: g, bright });
    if (!o.single) A.pluck(Math.round(f * (COURSES[ci].oct ? 2 : 1) * 1.003 * 50) / 50, { when: t ? t + 0.011 : A.now() + 0.011, dur, gain: g * (COURSES[ci].oct ? 0.6 : 0.85), bright: bright + 0.05 });
  }
  function strum(shape, o) {
    o = o || {};
    const t0 = o.when || A.now() + 0.01, sp = o.spread == null ? 0.02 : o.spread;
    let order = [0, 1, 2, 3].filter((i) => shape[i] != null && (!o.only || o.only.includes(i)));
    if (o.dir === 'U') order = order.reverse();
    order.forEach((ci, k) => playCourse(ci, shape[ci], { when: t0 + k * sp, gain: (o.gain || 0.26) * (o.dir === 'U' ? 0.8 : 1) }));
  }

  /* ---------- acorduri calculate din acordaj ---------- */
  const PC = { Do: 0, Re: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 };
  const INTL = { Do: 'C', Re: 'D', Mi: 'E', Fa: 'F', Sol: 'G', La: 'A', Si: 'B' };
  const TYPES = { '': { ints: [0, 4, 7], sfx: '', intl: '', group: 'Majore' }, m: { ints: [0, 3, 7], sfx: ' m', intl: 'm', group: 'Minore' }, 7: { ints: [0, 4, 7, 10], req: [0, 4, 10], sfx: '7', intl: '7', group: 'De septimă' } };
  function findShapes(root, type) {
    const pcs = type.ints.map((i) => (root + i) % 12), need = (type.req || type.ints).map((i) => (root + i) % 12), res = [];
    for (let a = 0; a <= 5; a++) for (let b = 0; b <= 5; b++) for (let c = 0; c <= 5; c++) for (let d = 0; d <= 5; d++) {
      const f = [a, b, c, d], n = f.map((x, i) => (OPEN[i] + x) % 12);
      if (!n.every((x) => pcs.includes(x)) || !need.every((x) => n.includes(x))) continue;
      const fr = f.filter((x) => x > 0), mx = fr.length ? Math.max.apply(null, fr) : 0, mn = fr.length ? Math.min.apply(null, fr) : 0;
      if (mx - mn > 3) continue;
      res.push({ f, score: a + b + c + d + mx * 0.4 + (n[0] !== root ? 1.2 : 0) + (n[0] !== root && n[1] !== root ? 0.6 : 0) });
    }
    return res.sort((x, y) => x.score - y.score).map((r) => r.f);
  }
  const CH = {}, FLAT = ['Sol m', 'Re m', 'Fa', 'Sol7'];
  const nm = (m, c) => { const x = M.ro(m); return c && c.flat ? ({ 'La♯': 'Si♭', 'Re♯': 'Mi♭' }[x] || x) : x; };
  [['Re', ''], ['Sol', ''], ['La', ''], ['Do', ''], ['Fa', ''], ['Mi', ''], ['Re', 'm'], ['La', 'm'], ['Mi', 'm'], ['Si', 'm'], ['Sol', 'm'], ['La', '7'], ['Re', '7'], ['Mi', '7'], ['Sol', '7'], ['Si', '7']].forEach(([r, t]) => {
    const T = TYPES[t], shapes = findShapes(PC[r], T);
    if (!shapes.length) return;
    const name = r + T.sfx;
    CH[name] = { name, intl: INTL[r] + T.intl, root: PC[r], group: T.group, shape: shapes[0], alt: shapes[1], flat: FLAT.includes(name) };
    CH[name].tones = T.ints.map((i) => nm(PC[r] + i, CH[name]));
  });
  const OPEN_SHAPE = { name: 'Corzi libere', shape: [0, 0, 0, 0], root: 2 };
  const chordOf = (n) => CH[n] || OPEN_SHAPE;
  function bassCourse(ch) { return (OPEN[0] + ch.shape[0]) % 12 === ch.root ? 0 : (OPEN[1] + ch.shape[1]) % 12 === ch.root ? 1 : 0; }

  function chordSvg(shape) {
    const W = 220, H = 118, nx = 34, cw = 34, y0 = 16, rh = 24;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagramă de acord: pozițiile ' + shape.join(', ') + ' de la corul 4 la corul 1">';
    for (let p = 1; p <= 5; p++) s += '<line x1="' + (nx + p * cw) + '" y1="' + (y0 - 6) + '" x2="' + (nx + p * cw) + '" y2="' + (y0 + 3 * rh + 6) + '" stroke="var(--line)" stroke-dasharray="3 3"/><text x="' + (nx + p * cw - cw / 2) + '" y="' + (H - 4) + '" font-size="10" text-anchor="middle" fill="var(--muted)">' + p + '</text>';
    s += '<line x1="' + nx + '" y1="' + (y0 - 8) + '" x2="' + nx + '" y2="' + (y0 + 3 * rh + 8) + '" stroke="var(--ink)" stroke-width="4"/>';
    shape.forEach((f, i) => {
      const y = y0 + i * rh;
      s += '<line x1="' + nx + '" y1="' + (y - 2) + '" x2="' + (W - 14) + '" y2="' + (y - 2) + '" stroke="var(--muted)" stroke-width="' + (i === 0 ? 1.8 : 1.2) + '"/><line x1="' + nx + '" y1="' + (y + 2) + '" x2="' + (W - 14) + '" y2="' + (y + 2) + '" stroke="var(--muted)" stroke-width="' + (i === 0 ? 1 : 1.2) + '"/>';
      if (f === 0) s += '<circle cx="' + (nx - 13) + '" cy="' + y + '" r="6" fill="none" stroke="var(--brass)" stroke-width="2"/>';
      else s += '<circle cx="' + (nx + f * cw - cw / 2) + '" cy="' + y + '" r="9" fill="var(--brass)"/><text x="' + (nx + f * cw - cw / 2) + '" y="' + (y + 3.5) + '" font-size="10" font-weight="700" text-anchor="middle" fill="var(--surface)">' + f + '</text>';
      s += '<text x="3" y="' + (y + 4) + '" font-size="10" fill="var(--muted)">' + COURSES[i].nr + '</text>';
    });
    return s + '</svg>';
  }
  function chordCard(name, opts) {
    const c = CH[name], notes = c.shape.map((f, i) => nm(OPEN[i] + f, c)).join(' · ');
    return h('div.cobza-chord',
      h('h4', c.name, h('span', c.intl + ' · ' + c.tones.join('–'))),
      h('div', { html: chordSvg(c.shape) }),
      h('div.small.muted', 'Sună: ' + notes),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => strum(c.shape, { spread: 0.03 }) }, 'Ciupește'),
        h('button.btn', { type: 'button', 'aria-label': 'Notă cu notă, acordul ' + c.name, onclick: () => strum(c.shape, { spread: 0.32, gain: 0.32 }) }, 'Rar')),
      opts && opts.alt && c.alt ? h('div.small.muted', 'Altă formă: ' + c.alt.join(' – ')) : null);
  }

  /* ---------- griful fără taste ---------- */
  const MAXP = 7.6, BW = 680, NUT = 78, BL = 580, RY = 44, RH = 46;
  const posX = (n) => NUT + BL * (1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -MAXP / 12));
  const xPos = (x) => x <= NUT ? 0 : Math.min(MAXP, -12 * Math.log2(1 - ((x - NUT) / BL) * (1 - Math.pow(2, -MAXP / 12))));
  function board(opts) {
    opts = opts || {};
    const BH = RY + 3 * RH + 52;
    let s = '<svg class="cobza-board" viewBox="0 0 ' + BW + ' ' + BH + '" role="img" aria-label="Griful cobzei, fără taste, cu patru coruri și ghidaje de poziție">';
    s += '<rect x="' + NUT + '" y="' + (RY - 26) + '" width="' + (BW - NUT) + '" height="' + (3 * RH + 52) + '" rx="6" fill="#2a1d14"/>';
    for (let p = 1; p <= 7; p++) {
      const x = posX(p), strong = p === 2 || p === 4 || p === 5 || p === 7;
      s += '<line class="g" x1="' + x + '" y1="' + (RY - 26) + '" x2="' + x + '" y2="' + (RY + 3 * RH + 26) + '" stroke="' + (strong ? '#e0a443' : '#8a7a66') + '" stroke-opacity="' + (strong ? 0.75 : 0.5) + '" stroke-dasharray="4 5"/>';
      s += '<text class="g" x="' + x + '" y="' + (BH - 6) + '" font-size="13" font-weight="600" text-anchor="middle" fill="#9db0aa">' + p + '</text>';
    }
    s += '<text x="' + (NUT - 4) + '" y="' + (BH - 6) + '" font-size="12" text-anchor="end" fill="#9db0aa">liber · poziția</text>';
    s += '<rect x="' + (NUT - 5) + '" y="' + (RY - 28) + '" width="6" height="' + (3 * RH + 56) + '" fill="#e9efe9"/>';
    COURSES.forEach((c, i) => {
      const y = RY + i * RH;
      s += '<line x1="0" y1="' + (y - 3) + '" x2="' + BW + '" y2="' + (y - 3) + '" stroke="#d9c9a0" stroke-width="' + (i === 0 ? 2.6 : 2 - i * 0.25) + '"/><line x1="0" y1="' + (y + 3) + '" x2="' + BW + '" y2="' + (y + 3) + '" stroke="#d9c9a0" stroke-width="' + (i === 0 ? 1.2 : 2 - i * 0.25) + '"/>';
      s += '<rect x="2" y="' + (y - 13) + '" width="62" height="26" rx="13" fill="#14201e" stroke="#33443f"/><text x="33" y="' + (y + 5) + '" font-size="13" font-weight="700" text-anchor="middle" fill="#e9efe9">' + c.nr + ' · ' + M.ro(c.midi) + '</text>';
    });
    s += '<g class="marks"></g><circle class="cur" r="13" fill="#e0a443" opacity="0"/></svg>';
    const wrap = h('div.scroll-x', { html: s }), svg = wrap.firstChild, cur = svg.querySelector('.cur'), marks = svg.querySelector('.marks');
    const readout = h('div.cobza-readout', { 'aria-live': 'polite' }, opts.hint || 'Atinge un cor: în stânga pragului sună coarda liberă, pe grif sună nota de sub deget.');
    let fade = 0;
    S.onLeave(() => clearTimeout(fade));
    function play(ci, semis) {
      playCourse(ci, semis, { gain: 0.4 });
      cur.setAttribute('cx', semis === 0 ? NUT - 14 : posX(semis)); cur.setAttribute('cy', RY + ci * RH); cur.setAttribute('opacity', 0.95);
      clearTimeout(fade); fade = setTimeout(() => cur.setAttribute('opacity', 0.35), 350);
      const near = Math.round(semis), cents = Math.round((semis - near) * 100), m = OPEN[ci] + near;
      readout.textContent = 'C' + courseName(ci).slice(1) + ', ' + (near === 0 && cents === 0 ? 'liber' : 'poziția ' + near) + ' → ' + noteLabel(m) +
        (cents === 0 ? '' : ' · ' + (cents > 0 ? '+' : '−') + Math.abs(cents) + ' cenți (' + (Math.abs(cents) <= 8 ? 'aproape curat' : cents > 0 ? 'prea sus' : 'prea jos') + ')');
      if (opts.onPlay) opts.onPlay(ci, semis);
    }
    svg.addEventListener('pointerdown', (e) => {
      const r = svg.getBoundingClientRect(), k = BW / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      const ci = Math.max(0, Math.min(3, Math.round((y - RY) / RH)));
      let p = xPos(x);
      if (!opts.snap || opts.snap()) p = Math.round(Math.min(7, p)); else if (p < 0.12) p = 0;
      e.preventDefault(); play(ci, p);
    });
    return {
      el: wrap, readout, play,
      setGuides(on) { svg.querySelectorAll('.g').forEach((g) => (g.style.display = on ? '' : 'none')); },
      setShape(shape) {
        marks.innerHTML = shape ? shape.map((f, i) => f === 0
          ? '<circle cx="' + (NUT - 14) + '" cy="' + (RY + i * RH) + '" r="9" fill="none" stroke="#6fd3a0" stroke-width="3"/>'
          : '<circle cx="' + posX(f) + '" cy="' + (RY + i * RH) + '" r="15" fill="#1f5d50" stroke="#6fd3a0" stroke-width="2"/><text x="' + posX(f) + '" y="' + (RY + i * RH + 4.5) + '" font-size="12" font-weight="700" text-anchor="middle" fill="#e9efe9">' + M.ro(OPEN[i] + f) + '</text>').join('') : '';
      },
    };
  }

  /* ---------- țiituri ---------- */
  // cells: B = bas (un cor), D = pană în jos (acord), U = pană în sus, R = acord rulat rar, T = tremolo, . = pauză
  const PATTERNS = [
    { id: 'contra', name: 'Contratimp simplu (2/4)', meter: '2/4', steps: 4, spb: 2, bpm: 84, cells: '.D.D', desc: 'Primul pas: taci pe timp și dai acordul scurt între bătăi. Basul îl cântă altcineva (contrabasul) sau îl numeri în gând.' },
    { id: 'sarba', name: 'Sârbă (2/4)', meter: '2/4', steps: 4, spb: 2, bpm: 104, cells: 'BDBD', desc: 'Bas pe timp, acord pe contratimp, în optimi egale și sprintene. Sârbele se cântă repede; urcă tempoul treptat.' },
    { id: 'sarba3', name: 'Sârbă în triolete (2/4)', meter: '2/4', steps: 6, spb: 3, bpm: 100, cells: 'B.DB.D', desc: 'Multe sârbe au pulsație de triolet: fiecare timp se împarte în trei, basul cade pe prima, acordul pe a treia.' },
    { id: 'hora', name: 'Horă (2/4, așezat)', meter: '2/4', steps: 8, spb: 4, bpm: 76, cells: 'B.D.B.DU', desc: 'Același „bas–acord”, dar mai rar și mai așezat; la sfârșitul măsurii o pană în sus leagă spre măsura următoare.' },
    { id: 'hora68', name: 'Horă (6/8)', meter: '6/8', steps: 6, spb: 3, bpm: 60, cells: 'B.DB.D', desc: 'Două bătăi mari pe măsură, fiecare împărțită în trei optimi: lung–scurt, lung–scurt, legănat.' },
    { id: 'doina', name: 'Doină (liber)', meter: 'liber', steps: 8, spb: 2, bpm: 46, cells: 'R...T.R.', free: true, desc: 'Fără metronom: acorduri rulate rar și tremolo pe care stă solistul. Bucla e doar un reper – în doină îl urmărești pe cel care cântă melodia.' },
  ];
  const PAT = {}; PATTERNS.forEach((p) => (PAT[p.id] = p));
  const PROGS = [
    { name: 'Re – Re – Sol – La7', ch: ['Re', 'Re', 'Sol', 'La7'] },
    { name: 'Re – Sol – La7 – Re', ch: ['Re', 'Sol', 'La7', 'Re'] },
    { name: 'La m – Re m – Mi – La m', ch: ['La m', 'Re m', 'Mi', 'La m'] },
    { name: 'Sol – Do – Re7 – Sol', ch: ['Sol', 'Do', 'Re7', 'Sol'] },
    { name: 'Re m – Re m – La7 – Re m', ch: ['Re m', 'Re m', 'La7', 'Re m'] },
    { name: 'Doar Re', ch: ['Re'] },
    { name: 'Corzi libere', ch: ['Corzi libere'] },
  ];
  const SYM = { B: ['B', 'bas'], D: ['↓', 'jos'], U: ['↑', 'sus'], R: ['↓', 'rulat'], T: ['≈', 'tremolo'], '.': ['·', ''] };
  function playEv(ev, ch, t, stepDur) {
    if (ev === 'B') playCourse(bassCourse(ch), ch.shape[bassCourse(ch)], { when: t, gain: 0.46 });
    else if (ev === 'D') strum(ch.shape, { when: t, dir: 'D', gain: 0.24, spread: 0.012 });
    else if (ev === 'U') strum(ch.shape, { when: t, dir: 'U', gain: 0.2, spread: 0.012, only: [1, 2, 3] });
    else if (ev === 'R') strum(ch.shape, { when: t, dir: 'D', gain: 0.3, spread: 0.11 });
    else if (ev === 'T') { const n = Math.max(4, Math.floor((stepDur * 2) / 0.085)); for (let k = 0; k < n; k++) strum(ch.shape, { when: t + k * 0.085, dir: k % 2 ? 'U' : 'D', gain: 0.1 + 0.06 * Math.sin((k / n) * Math.PI), spread: 0.004, only: [2, 3] }); }
  }
  function cellRow(pat) {
    const el = h('div.cobza-cells', { role: 'img', 'aria-label': 'Tiparul ritmic pe o măsură: ' + pat.cells.split('').map((c) => SYM[c][1] || 'pauză').join(', ') });
    pat.cells.split('').forEach((c, i) => el.append(h('div.cobza-cell' + (i % pat.spb === 0 ? '.beat' : '') + (c === '.' ? '.rest' : ''), SYM[c][0], h('small', SYM[c][1] || (i % pat.spb === 0 ? String(i / pat.spb + 1) : '')))));
    return { el, light(i) { [...el.children].forEach((d, k) => d.classList.toggle('on', k === i)); }, cell: (i) => el.children[i] };
  }
  function clickAt(t, strong) { A.tone(strong ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: strong ? 0.09 : 0.06, release: 0.03 }); }

  function loopWidget(o) {
    o = o || {};
    const pats = (o.patterns || PATTERNS.map((p) => p.id)).map((id) => PAT[id]);
    let pat = pats[0], prog = PROGS.find((p) => p.name === o.prog) || PROGS[0], bpm = o.bpm || pat.bpm, click = true, m = null, cells;
    const cellBox = h('div'), progBox = h('div.cobza-prog'), desc = h('p.muted.small');
    const bpmLab = h('span.num', ''), range = h('input.cobza-range', { type: 'range', min: 36, max: 180, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; if (m) m.bpm = bpm; lab(); } });
    const lab = () => { bpmLab.textContent = (pat.meter === '6/8' ? 'pătrime cu punct' : 'pătrime') + ' = ' + bpm; };
    const btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Pornește bucla');
    const clickBtn = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { click = !click; clickBtn.setAttribute('aria-pressed', String(click)); } }, 'Metronom');
    function draw() {
      cells = cellRow(pat); cellBox.replaceChildren(cells.el); desc.textContent = pat.desc;
      progBox.replaceChildren(...prog.ch.map((c) => h('span', c)));
      clickBtn.style.display = pat.free ? 'none' : ''; lab();
    }
    function stop() { if (m) m.stop(); }
    function toggle() {
      if (m && m.running) return stop();
      const P = pat, G = prog;
      m = S.metronome({
        bpm, steps: P.steps * G.ch.length, stepsPerBeat: P.spb, click: false,
        onSchedule(step, t) {
          const s = step % P.steps, ch = chordOf(G.ch[Math.floor(step / P.steps)]);
          if (click && !P.free && s % P.spb === 0) clickAt(t, s === 0);
          playEv(P.cells[s], ch, t, 60 / m.bpm / P.spb);
        },
        onStep(step) { cells.light(step % P.steps); [...progBox.children].forEach((c, i) => c.classList.toggle('on', i === Math.floor(step / P.steps))); },
        onStop() { cells.light(-1); [...progBox.children].forEach((c) => c.classList.remove('on')); btn.textContent = 'Pornește bucla'; },
      });
      m.start(); btn.textContent = 'Oprește';
    }
    const ctl = h('div.cobza-ctl');
    if (pats.length > 1) {
      const sel = h('select', { onchange: () => { stop(); pat = PAT[sel.value]; bpm = pat.bpm; range.value = bpm; draw(); } }, pats.map((p) => h('option', { value: p.id }, p.name)));
      ctl.append(h('label.field', 'Țiitură', sel));
    }
    if (o.showProg !== false) {
      const ps = h('select', { onchange: () => { stop(); prog = PROGS[+ps.value]; draw(); } }, PROGS.map((p, i) => h('option', { value: i, selected: p === prog }, p.name)));
      ctl.append(h('label.field', 'Acorduri (câte o măsură)', ps));
    }
    ctl.append(h('label.field.cobza-tempo', h('span', 'Tempo: ', bpmLab), range));
    draw();
    return h('div.stage', pats.length === 1 ? h('h3', pat.name) : null, cellBox, progBox, ctl, h('div.row', btn, clickBtn), desc);
  }

  /* ---------- melodia de exercițiu (compusă pentru lecție, nu e culegere de folclor) ---------- */
  const TUNE_CH = ['Re', 'Re', 'Sol', 'Re', 'Re', 'Sol', 'La7', 'Re'];
  const TUNE = ['D5:2 A4:1 B4:1 A4:2 F#4:2', 'A4:1 B4:1 A4:1 F#4:1 D4:2 F#4:2', 'G4:2 B4:1 D5:1 B4:2 G4:2', 'A4:1 F#4:1 A4:1 D5:1 A4:4',
    'D5:2 A4:1 B4:1 A4:2 F#4:2', 'B4:1 D5:1 B4:1 G4:1 E4:2 G4:2', 'A4:1 C#5:1 E5:1 C#5:1 G4:2 E4:2', 'F#4:1 E4:1 D4:2 D4:4'];
  const TUNE_MAP = {};
  TUNE.forEach((bar, b) => { let s = b * 8; bar.split(' ').forEach((x) => { const [n, l] = x.split(':'); TUNE_MAP[s] = { n, l: +l }; s += +l; }); });
  function tuneWidget() {
    let mel = true, cob = true, bpm = 76, m = null;
    const progBox = h('div.cobza-prog', TUNE_CH.map((c) => h('span', c)));
    const cells = cellRow({ cells: 'B.D.B.D.', spb: 4 });
    const lab = h('span.num', String(bpm)), range = h('input.cobza-range', { type: 'range', min: 50, max: 132, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; if (m) m.bpm = bpm; lab.textContent = bpm; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (m && m.running) return m.stop();
      m = S.metronome({
        bpm, steps: 64, stepsPerBeat: 4, click: false,
        onSchedule(step, t) {
          const sd = 60 / m.bpm / 4, s = step % 8;
          if (mel && TUNE_MAP[step]) A.tone(TUNE_MAP[step].n, { when: t, dur: TUNE_MAP[step].l * sd * 0.88, type: 'sawtooth', cutoff: 2300, gain: 0.11, attack: 0.025, release: 0.08, vibrato: { rate: 5.5, depth: 10, delay: 0.12 } });
          if (cob) playEv('B.D.B.D.'[s], CH[TUNE_CH[step >> 3]], t, sd);
          else if (s % 4 === 0) clickAt(t, s === 0);
        },
        onStep(step) { cells.light(step % 8); [...progBox.children].forEach((c, i) => c.classList.toggle('on', i === step >> 3)); },
        onStop() { cells.light(-1); [...progBox.children].forEach((c) => c.classList.remove('on')); btn.textContent = 'Pornește'; },
      });
      m.start(); btn.textContent = 'Oprește';
    } }, 'Pornește');
    const tg = (label, get, set) => { const b = h('button.btn', { type: 'button', 'aria-pressed': String(get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(get())); } }, label); return b; };
    return h('div.stage', h('h3', 'Sârbă de exercițiu în Re'), progBox, cells.el,
      h('div.cobza-ctl', h('label.field.cobza-tempo', h('span', 'Tempo: pătrime = ', lab), range)),
      h('div.row', btn, tg('Melodia', () => mel, (v) => (mel = v)), tg('Cobza', () => cob, (v) => (cob = v))),
      h('p.muted.small', 'Oprește „Cobza” și ține tu țiitura (pe instrument sau bătând în masă) peste melodie; apoi oprește „Melodia” și verifică dacă acordurile curg singure. Melodia e redată cu un timbru sintetic de vioară.'));
  }

  /* ---------- widgeturi pentru lecții ---------- */
  function openButtons(onPlay) {
    const el = h('div.cobza-open');
    COURSES.forEach((c, i) => el.append(h('button.btn', { type: 'button', onclick: () => { playCourse(i, 0, { gain: 0.42 }); if (onPlay) onPlay(i); } }, h('b', M.ro(c.midi)), h('span', 'corul ' + c.nr))));
    return el;
  }
  function flash(el, i, ms) { const b = el.children[i]; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), ms || 260); }
  function seqButton(label, el, seq, bpm) {
    return h('button.btn', { type: 'button', onclick: () => { const t0 = A.now() + 0.08, d = 60 / bpm; seq.forEach((ci, k) => { playCourse(ci, 0, { when: t0 + k * d, gain: 0.42 }); const id = setTimeout(() => flash(el, ci, d * 600), (0.08 + k * d) * 1000); S.onLeave(() => clearTimeout(id)); }); } }, label);
  }

  function demoIntro(el) {
    el.append(h('div.stage', h('h3', 'Cum sună'),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => playCourse(1, 0, { single: true, gain: 0.45 }) }, 'O singură coardă'),
        h('button.btn', { type: 'button', onclick: () => playCourse(1, 0, { gain: 0.4 }) }, 'Un cor la unison'),
        h('button.btn', { type: 'button', onclick: () => playCourse(0, 0, { gain: 0.4 }) }, 'Un cor cu octavă'),
        h('button.btn.primary', { type: 'button', onclick: () => { const t = A.now() + 0.08, d = 0.29; ['Re', 'Re', 'Sol', 'La7'].forEach((c, b) => 'BDBD'.split('').forEach((ev, s) => playEv(ev, CH[c], t + (b * 4 + s) * d, d))); playEv('R', CH.Re, t + 16 * d, d); } }, 'O țiitură scurtă')),
      h('p.muted.small', 'Corul (două corzi ciupite împreună) sună mai plin și ușor „tremurat” față de o singură coardă. Sunetul din aplicație este sintetizat: aproximează timbrul surd și cald al cobzei, nu îl reproduce.')));
  }
  function demoPana(el) {
    const ob = openButtons();
    el.append(h('div.stage', h('h3', 'Pană în jos, pană în sus'),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => strum([0, 0, 0, 0], { dir: 'D', spread: 0.03 }) }, '↓ În jos (spre podea)'),
        h('button.btn', { type: 'button', onclick: () => strum([0, 0, 0, 0], { dir: 'U', spread: 0.03 }) }, '↑ În sus')),
      h('p.muted.small', 'În jos pana atinge întâi corul gros; în sus, întâi pe cel subțire. Ascultă diferența, apoi ciupește câte un cor:'), ob),
      loopWidget({ patterns: ['contra'], prog: 'Corzi libere', showProg: false, bpm: 66 }));
  }
  function demoTuning(el) {
    let ci = 1, off = 0, knob = 0;
    const res = h('div.cobza-readout', { 'aria-live': 'polite' }, 'Ascultă cele două corzi împreună: dacă sunetul „bate” (pulsează), nu sunt la unison.');
    const range = h('input.cobza-range', { type: 'range', min: -60, max: 60, step: 1, value: 0, 'aria-label': 'Cheia de acordare a corzii a doua', oninput: () => { knob = +range.value; } });
    const both = () => { const f = hz(OPEN[ci]); A.pluck(f, { dur: 2.6, gain: 0.34, bright: 0.4 }); A.pluck(f * Math.pow(2, (off + knob) / 1200), { dur: 2.6, gain: 0.34, bright: 0.4, when: A.now() + 0.01 }); };
    const fresh = () => { off = (Math.random() < 0.5 ? -1 : 1) * (14 + Math.floor(Math.random() * 30)); knob = 0; range.value = 0; res.textContent = 'Coarda a doua a fost dezacordată. Rotește cheia până dispar bătăile.'; res.className = 'cobza-readout'; };
    const sel = h('select', { onchange: () => { ci = +sel.value; fresh(); } }, COURSES.map((c, i) => h('option', { value: i, selected: i === ci }, 'Corul ' + c.nr + ' – ' + noteLabel(c.midi))));
    fresh();
    el.append(h('div.stage', h('h3', 'Acordează un cor la unison'),
      h('div.cobza-ctl', h('label.field', 'Corul', sel),
        h('button.btn', { type: 'button', onclick: () => A.tone(hz(OPEN[ci]), { type: 'triangle', dur: 1.6, gain: 0.2, attack: 0.03, release: 0.3 }) }, 'Ton de referință')),
      h('label.field', 'Cheia corzii a doua (stânga = mai jos, dreapta = mai sus)', range),
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: both }, 'Ciupește ambele corzi'),
        h('button.btn', { type: 'button', onclick: () => { const d = off + knob; res.textContent = Math.abs(d) <= 4 ? 'Unison curat (abatere ' + Math.abs(d) + ' cenți). Bătăile au dispărut.' : 'Încă ' + Math.abs(d) + ' cenți prea ' + (d > 0 ? 'sus' : 'jos') + '. Bătăile se răresc pe măsură ce te apropii.'; res.style.color = Math.abs(d) <= 4 ? '#6fd3a0' : '#f0b9a8'; } }, 'Verifică'),
        h('button.btn', { type: 'button', onclick: () => { fresh(); res.style.color = ''; } }, 'Alt exercițiu')),
      res));
  }
  function demoOpen(el) {
    const ob = openButtons();
    el.append(h('div.stage', h('h3', 'Cele patru coruri libere'), ob,
      h('div.row', seqButton('De la gros la subțire', ob, [0, 1, 2, 3], 80), seqButton('Re – La – Re – La', ob, [0, 1, 2, 1, 0, 1, 2, 1], 120), seqButton('Sol – Re – La – Re', ob, [3, 2, 1, 0, 3, 2, 1, 0], 120)),
      h('p.muted.small', 'Spune cu voce tare numele notei înainte să o ciupești. Corul 4 și corul 2 sunt amândouă Re, la o octavă distanță.')));
  }
  function demoFretless(el) {
    let snap = false, guides = true;
    const b = board({ snap: () => snap, hint: 'Caută Mi pe corul 2 (Re): poziția 2. Apasă puțin mai la stânga și mai la dreapta și ascultă cum se schimbă înălțimea.' });
    const sb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { snap = !snap; sb.setAttribute('aria-pressed', String(snap)); } }, 'Lipește pe ghidaje');
    const gb = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { guides = !guides; gb.setAttribute('aria-pressed', String(guides)); b.setGuides(guides); } }, 'Arată ghidajele');
    el.append(h('div.stage', h('h3', 'Grif fără taste'), b.el, b.readout, h('div.row', sb, gb,
      h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.08; [0, 2, 4, 5].forEach((p, k) => playCourse(2, p, { when: t + k * 0.5, gain: 0.4 })); [0, 2].forEach((p, k) => playCourse(3, p, { when: t + (4 + k) * 0.5, gain: 0.4 })); } }, 'Ascultă Re–Mi–Fa♯–Sol–Sol–La')),
      h('p.muted.small', 'Liniile punctate sunt doar ghidaje desenate – pe cobză nu există. Citirea în cenți îți arată cât de departe ești de nota curată (100 de cenți = un semiton).')));
  }
  function demoChords(names) {
    return (el) => el.append(h('div.cobza-chords', names.map((n) => chordCard(n))));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrument', title: 'Cobza și locul ei în taraf', level: 1, minutes: 6, demo: demoIntro, html: `
<p>Cobza este o lăută cu <strong>gât scurt și fără taste</strong>, cu cutia de rezonanță adânc bombată, construită din doage subțiri de lemn. Cuierul este frânt spre spate, iar corzile sunt grupate în <strong>patru coruri</strong> – perechi sau grupuri de trei corzi care se ciupesc împreună, unele dublate la octavă.</p>
<p>În taraf, cobza nu cântă de obicei melodia. Rolul ei este <strong>acompaniamentul ritmico-armonic</strong>, numit de lăutari <em>țiitură</em>: ține ritmul dansului și dă acordurile pe care se sprijină vioara, naiul sau vocea.</p>
<ul>
<li><strong>Sunetul</strong> este scurt, surd și cald – de aceea cobza „bate” ritmul mai degrabă decât îl lasă să sune lung.</li>
<li><strong>Corzile</strong> se ciupesc cu o pană, tradițional tăiată din pană de gâscă.</li>
<li><strong>Fără taste</strong> înseamnă că nota curată o găsești cu urechea, nu cu ochii.</li>
</ul>
<p class="note">Cobzele diferă mult între ele: numărul de corzi, dublările și acordajul se schimbă de la o zonă la alta și de la un cobzar la altul. În acest curs folosim un singur acordaj, des întâlnit, ca să ai un punct de pornire.</p>` },
    { id: 'tinere', title: 'Cum ții cobza și pana', level: 1, minutes: 7, demo: demoPana, html: `
<p>Stai pe un scaun fără brațe, cu spatele drept. Cutia bombată se sprijină pe piept și pe abdomen, iar antebrațul drept o apasă ușor ca să nu alunece. Gâtul stă spre stânga, puțin ridicat. O curea trecută peste umăr ajută mult când cânți în picioare.</p>
<ul>
<li><strong>Mâna stângă</strong> cuprinde gâtul scurt fără să-l strângă; degetul mare stă în spatele gâtului, celelalte cad rotunjit pe coruri.</li>
<li><strong>Pana</strong> se ține lejer între degetul mare și arătător, cu vârful ieșind puțin. Dacă nu ai pană de gâscă, un plectru moale și lung este un înlocuitor obișnuit.</li>
<li><strong>Mișcarea</strong> vine din încheietură, nu din cot: scurtă, relaxată, aproape de corzi.</li>
</ul>
<p>Există două lovituri: <strong>în jos</strong> (↓, spre podea) și <strong>în sus</strong> (↑). Țiiturile se construiesc din alternarea lor, așa că merită exersate de la început pe corzile libere.</p>
<p class="note">Ține pana atât de lejer încât cineva să ți-o poată trage dintre degete. Pana strânsă dă un sunet aspru și obosește mâna.</p>` },
    { id: 'acordare', title: 'Corurile și acordarea', level: 1, minutes: 9, demo: demoTuning, html: `
<p>Acordajul folosit în acest curs este <strong>Re – La – Re – Sol</strong> (d–a–d–g), numit de la corul cel mai gros spre cel mai subțire:</p>
<table><thead><tr><th>Corul</th><th>Nota</th><th>În aplicație</th></tr></thead><tbody>
<tr><td>4 (cel gros, sus)</td><td>Re (D3)</td><td>dublat cu o coardă la octavă</td></tr>
<tr><td>3</td><td>La (A3)</td><td>la unison</td></tr>
<tr><td>2</td><td>Re (D4)</td><td>la unison</td></tr>
<tr><td>1 (cel subțire, jos)</td><td>Sol (G4)</td><td>la unison</td></tr></tbody></table>
<p class="note"><strong>Există variante regionale.</strong> Alți cobzari acordează altfel (alte note, alte octave, alt cor dublat la octavă), iar la multe cobze corurile nu urcă în ordine de la gros la subțire. Octavele din tabel sunt alegerea acestei aplicații; dacă înveți de la un cobzar, ia acordajul lui.</p>
<p>Ordinea de lucru: acordezi întâi <strong>o coardă</strong> din fiecare cor după un ton de referință, apoi aduci <strong>a doua coardă</strong> la unison (sau la octavă) cu prima. Când două corzi sunt aproape la unison, auzi <em>bătăi</em> – o pulsație a sunetului. Cu cât ești mai aproape, cu atât bătăile se răresc; la unison dispar.</p>
<p>Între coruri: La este la o cvintă peste Re, Re următor la o cvartă peste La, iar Sol la o cvartă peste Re.</p>` },
    { id: 'libere', title: 'Corzile libere', level: 1, minutes: 6, demo: demoOpen, html: `
<p>Înainte de a pune degetele pe grif, învață să nimerești fiecare cor cu pana, fără să te uiți. Ciupește cu o lovitură în jos, lăsând pana să treacă prin <strong>ambele corzi</strong> ale corului ca și cum ar fi una singură.</p>
<ol>
<li>Ciupește de patru ori fiecare cor, de la cel gros la cel subțire, numărând „1, 2, 3, 4”.</li>
<li>Sari peste un cor: 4 – 2 (Re – Re, octavă), apoi 3 – 1 (La – Sol).</li>
<li>Alternează corul 4 cu corul 3 (Re – La): este basul pe care îl vei folosi la acordul Re.</li>
</ol>
<p>Corzile libere Re–La–Re sună deja ca un acord gol (fără terță), bun de pus sub o melodie în Re. Din acest motiv multe forme de acord pe cobză păstrează una sau două coruri libere.</p>` },
    { id: 'pozitii', title: 'Mâna stângă pe griful fără taste', level: 2, minutes: 12, demo: demoFretless, html: `
<p>Pe cobză nu există taste care să „taie” coarda în locul potrivit: înălțimea notei depinde exact de locul în care apeși. Un milimetru spre cuier coboară nota, un milimetru spre cutie o urcă. De aceea intonația se învață <strong>după auz</strong>.</p>
<p>În curs numim <strong>poziție</strong> numărul de semitonuri față de coarda liberă: poziția 1 este cu un semiton mai sus, poziția 2 cu un ton și așa mai departe. Pe corul Re:</p>
<table><thead><tr><th>Poziția</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody>
<tr><td>Nota</td><td>Re</td><td>Re♯</td><td>Mi</td><td>Fa</td><td>Fa♯</td><td>Sol</td></tr></tbody></table>
<ul>
<li>Apasă cu <strong>vârful degetului</strong>, ferm, pe ambele corzi ale corului – altfel una dintre ele zbârnâie.</li>
<li>Pozițiile se îndesesc spre cutie: distanța dintre 4 și 5 este mai mică decât cea dintre 0 și 1.</li>
<li>Verifică-te cu o coardă liberă: poziția 5 pe corul 2 dă Sol și trebuie să sune la fel ca corul 1 liber, iar poziția 2 pe corul 1 dă La, cu o octavă peste corul 3 liber.</li>
</ul>
<p class="note">Cântă nota cu vocea înainte să o cauți cu degetul. Dacă o auzi în minte, mâna o găsește mult mai repede.</p>` },
    { id: 'acorduri', title: 'Primele acorduri: Re, Sol, La7', level: 2, minutes: 12, demo: demoChords(['Re', 'Sol', 'La7']), html: `
<p>Cu trei acorduri poți acompania foarte multe melodii de joc în Re major: <strong>Re</strong> (treapta I), <strong>Sol</strong> (treapta a IV-a) și <strong>La7</strong> (treapta a V-a, cu septimă).</p>
<p>În diagrame, corul 4 (cel gros) este sus, cifrele de jos sunt pozițiile, cercul gol înseamnă cor liber, iar punctul plin arată unde apeși. Formele sunt calculate din acordajul Re–La–Re–Sol; sub fiecare vezi notele care sună efectiv.</p>
<ul>
<li><strong>Re</strong> = Re–Fa♯–La: două coruri libere, două apăsate.</li>
<li><strong>Sol</strong> = Sol–Si–Re: un singur deget, pe corul La.</li>
<li><strong>La7</strong> = La–Do♯–Mi–Sol: toate corurile apăsate; ia-l încet, deget cu deget.</li>
</ul>
<p>Unele forme nu au fundamentala în bas (de exemplu Sol are Re pe corul gros). În taraf nu e o problemă: basul îl dă contrabasul, iar cobza umple armonia.</p>
<p class="note">Apasă „Rar” și ascultă fiecare cor pe rând. Dacă o notă sună fals, mută degetul foarte puțin până când acordul se „limpezește”.</p>` },
    { id: 'sarba', title: 'Țiitura de sârbă', level: 2, minutes: 10, demo: (el) => el.append(loopWidget({ patterns: ['contra', 'sarba', 'sarba3'], prog: 'Doar Re' })), html: `
<p>Sârba este un joc vioi, notat de obicei în <strong>2/4</strong>. Formula de bază a țiiturii este <strong>bas – acord</strong>: pe timp ciupești un singur cor gros (basul), pe contratimp dai acordul scurt, cu pana în jos.</p>
<ol>
<li><strong>Contratimp simplu</strong>: taci pe timp și lovești acordul doar între bătăi. Numără „unu-<strong>ȘI</strong> doi-<strong>ȘI</strong>”.</li>
<li><strong>Sârbă</strong>: adaugi basul pe timp: „<strong>bas</strong>-acord, <strong>bas</strong>-acord”.</li>
<li><strong>Sârbă în triolete</strong>: multe sârbe au pulsație ternară (fiecare timp împărțit în trei). Basul cade pe prima notă a trioletului, acordul pe a treia.</li>
</ol>
<p>După fiecare acord, slăbește puțin apăsarea mâinii stângi: sunetul se stinge imediat și țiitura devine săltată, nu „lăbărțată”.</p>
<p class="note">Tiparele de aici sunt formule de bază, pentru învățat. Cobzarii le variază tot timpul – cu lovituri în sus, accente mutate sau note de trecere în bas.</p>` },
    { id: 'hora', title: 'Țiitura de horă', level: 2, minutes: 10, demo: (el) => el.append(loopWidget({ patterns: ['hora', 'hora68'], prog: 'Doar Re' })), html: `
<p>Hora se joacă mai rar și mai așezat decât sârba. O întâlnești notată în <strong>2/4</strong>, dar și în <strong>6/8</strong>, cu pulsație legănată.</p>
<ul>
<li><strong>Horă în 2/4</strong>: același „bas – acord”, în tempo liniștit. La sfârșitul măsurii, o lovitură ușoară în sus (↑) leagă spre măsura următoare.</li>
<li><strong>Horă în 6/8</strong>: două bătăi mari pe măsură, fiecare formată din trei optimi. Basul ține primele două optimi, acordul cade pe a treia: <em>lung–scurt, lung–scurt</em>. Numără „<strong>1</strong>-2-<strong>3</strong> <strong>4</strong>-5-<strong>6</strong>”.</li>
</ul>
<p>Diferența față de sârbă nu stă doar în tempo: la horă lași acordul să sune o clipă mai mult și accentuezi mai puțin contratimpul.</p>
<p class="note">Exersează întâi cu metronomul pornit, apoi oprește-l și încearcă să păstrezi singur pulsația timp de opt măsuri.</p>` },
    { id: 'schimbare', title: 'Schimbarea acordurilor', level: 2, minutes: 12, demo: (el) => el.append(loopWidget({ patterns: ['contra', 'sarba', 'hora'], prog: 'Re – Re – Sol – La7', bpm: 60 }), h('div.cobza-chords', ['Re', 'Sol', 'La7'].map((n) => chordCard(n)))), html: `
<p>Greul nu este acordul în sine, ci <strong>drumul dintre două acorduri</strong> fără să pierzi ritmul. Mâna dreaptă nu se oprește niciodată; mâna stângă trebuie să ajungă la timp.</p>
<ol>
<li><strong>Caută degetele comune și corurile libere.</strong> Între Re și Sol, corul 4 rămâne liber: ridici cele două degete de pe corurile subțiri și pui unul singur pe corul La.</li>
<li><strong>Mută degetele în aer, împreună</strong>, nu unul câte unul.</li>
<li><strong>Schimbă pe ultimul contratimp</strong> al măsurii: e voie ca ultima lovitură să prindă corzile pe jumătate libere – la tempo de joc nu se aude.</li>
<li><strong>Încet, cu metronom.</strong> Pornește de la 60 și urcă doar când patru treceri la rând ies curate.</li>
</ol>
<p>Succesiunea <strong>Re – Re – Sol – La7</strong> (câte o măsură) conține cele trei schimbări importante din Re major: I→IV, IV→V și V→I.</p>
<p class="note">Pe griful fără taste, fiecare schimbare este și un exercițiu de intonație: ascultă prima lovitură după schimbare și corectează imediat degetul care sună fals.</p>` },
    { id: 'doina', title: 'Doina: acompaniament liber', level: 3, minutes: 9, demo: (el) => el.append(loopWidget({ patterns: ['doina'], prog: 'Re m – Re m – La7 – Re m' }), h('div.cobza-chords', ['Re m', 'La7', 'La m', 'Mi'].map((n) => chordCard(n)))), html: `
<p>Doina este o cântare lirică în <strong>ritm liber</strong> (rubato): nu are măsură fixă, iar solistul lungește și scurtează frazele după cum simte. Aici metronomul nu te mai ajută – îl urmărești pe cel care cântă.</p>
<p>Două mijloace simple de acompaniament:</p>
<ul>
<li><strong>Acordul rulat</strong>: tragi pana rar peste coruri, de la gros la subțire, la începutul frazei, și îl lași să se stingă.</li>
<li><strong>Tremolo</strong>: lovituri foarte dese și ușoare, jos–sus, pe unul sau două coruri, ca să ții sunetul sub o notă lungă a solistului. Crești și scazi tăria odată cu el.</li>
</ul>
<p>Schimbi acordul doar când melodia o cere, de obicei la capăt de frază. Între fraze, mai bine taci decât să umpli.</p>
<p class="note">Bucla de mai jos are un puls doar ca reper de exersare. Într-o doină adevărată, duratele nu sunt egale.</p>` },
    { id: 'melodie', title: 'Acompaniază o melodie', level: 3, minutes: 15, demo: (el) => el.append(tuneWidget()), html: `
<p>Acum pui totul laolaltă: țiitură de sârbă, trei acorduri și schimbări la timp, sub o melodie de opt măsuri.</p>
<p class="note">Melodia de mai jos este un <strong>exercițiu scris pentru această lecție</strong>, în stilul unei sârbe simple în Re major – nu este o piesă culeasă din folclor. Aceeași schemă de acorduri se potrivește însă multor melodii de joc în Re.</p>
<table><thead><tr><th>Măsura</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr></thead><tbody>
<tr><td>Acord</td><td>Re</td><td>Re</td><td>Sol</td><td>Re</td><td>Re</td><td>Sol</td><td>La7</td><td>Re</td></tr></tbody></table>
<ol>
<li>Ascultă de câteva ori melodia cu acompaniament și urmărește unde se schimbă acordul.</li>
<li>Oprește „Cobza” și ține tu țiitura. Începe la un tempo mic.</li>
<li>Oprește „Melodia” și cânt-o în gând (sau fredoneaz-o) în timp ce acompaniezi.</li>
</ol>
<p>Cum găsești acordurile pentru o melodie nouă: află nota pe care se termină (de obicei tonica), încearcă treptele I, IV și V ale acelei tonalități și ascultă care „stă bine” sub fiecare măsură. La sfârșit de frază apare aproape mereu V → I.</p>` },
  ];

  /* ---------- tab „Cântă” ---------- */
  function tabPlay(el) {
    let snap = true, cur = 'Re';
    const b = board({ snap: () => snap });
    const names = ['Re', 'Sol', 'La7', 'La', 'Do', 'Mi m', 'La m', 'Re m', 'Si m', 'Mi'].filter((n) => CH[n]);
    const info = h('p.muted.small');
    const chordRow = h('div.row');
    const pick = (n, play) => {
      cur = n; b.setShape(CH[n].shape);
      [...chordRow.children].forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.n === n)));
      info.textContent = 'Acordul ' + n + ' (' + CH[n].intl + '): pozițiile ' + CH[n].shape.join(' – ') + ' de la corul 4 la corul 1; sună ' + CH[n].shape.map((f, i) => nm(OPEN[i] + f, CH[n])).join(', ') + '.';
      if (play) strum(CH[n].shape, { spread: 0.03 });
    };
    names.forEach((n) => chordRow.append(h('button.btn', { type: 'button', 'data-n': n, 'aria-pressed': 'false', onclick: () => pick(n, true) }, n)));
    const sb = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { snap = !snap; sb.setAttribute('aria-pressed', String(snap)); } }, 'Lipește pe ghidaje');
    const down = () => strum(CH[cur].shape, { dir: 'D', spread: 0.022 }), up = () => strum(CH[cur].shape, { dir: 'U', spread: 0.022 });
    const key = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k >= '1' && k <= '4') b.play(4 - +k, 0);
      else if (k === 'j') down(); else if (k === 'k') up();
      else if (k === 'b') playCourse(bassCourse(CH[cur]), CH[cur].shape[bassCourse(CH[cur])], { gain: 0.46 });
    };
    document.addEventListener('keydown', key); S.onLeave(() => document.removeEventListener('keydown', key));
    el.append(
      h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Griful cobzei'), sb), b.el, b.readout,
        h('p.muted.small', 'Corul 4 (gros) este sus, ca atunci când privești în jos spre instrument. Cu „Lipește pe ghidaje” oprit, griful se poartă ca unul adevărat: sună exact unde apeși, curat sau fals.')),
      h('div.stage', h('h3', 'Acorduri și pană'), chordRow, info,
        h('div.row',
          h('button.btn', { type: 'button', onclick: () => playCourse(bassCourse(CH[cur]), CH[cur].shape[bassCourse(CH[cur])], { gain: 0.46 }) }, 'Bas'),
          h('button.btn.primary', { type: 'button', onclick: down }, '↓ Pană în jos'),
          h('button.btn', { type: 'button', onclick: up }, '↑ Pană în sus')),
        h('p.muted.small', { html: 'Tastatură: <kbd>1</kbd>–<kbd>4</kbd> corurile libere (1 = cel subțire), <kbd>B</kbd> bas, <kbd>J</kbd> pană în jos, <kbd>K</kbd> pană în sus. Încearcă „bas – jos – bas – jos” pe un acord.' })));
    pick('Re', false);
  }

  /* ---------- tab „Țiituri” ---------- */
  function tabTiituri(el) {
    el.append(loopWidget({}),
      h('div.card', h('h3', 'Cum citești tiparul'),
        h('div.prose', { html: '<ul><li><strong>B</strong> – bas: un singur cor gros, ciupit pe timp.</li><li><strong>↓</strong> – acord scurt cu pana în jos; <strong>↑</strong> – lovitură ușoară în sus pe corurile subțiri.</li><li><strong>↓ rulat</strong> – acord tras rar peste coruri; <strong>≈</strong> – tremolo.</li><li>Căsuțele cu margine mai deschisă sunt timpii măsurii. Fiecare acord din șirul ales ține o măsură.</li></ul><p class="muted small">Tiparele sunt formule de bază pentru învățat; în practică fiecare cobzar le variază, iar tempourile de joc sunt de obicei mai mari decât cele de pornire de aici.</p>' })));
  }

  /* ---------- tab „Acorduri” ---------- */
  function tabChords(el) {
    el.append(h('div.card', h('h3', 'Forme de acord pentru acordajul Re – La – Re – Sol'),
      h('p.muted.small', 'Corul 4 (gros) este rândul de sus; cifrele sunt poziții în semitonuri față de coarda liberă, cercul gol înseamnă cor liber. Formele sunt calculate din acordaj și sunt alese cele mai comode (poziții joase, întindere mică); pe alt acordaj regional formele se schimbă. Fără taste, pozițiile sunt repere – nota curată o confirmi cu urechea.')));
    ['Majore', 'Minore', 'De septimă'].forEach((g) => {
      el.append(h('div.col', h('h3', g), h('div.cobza-chords', Object.keys(CH).filter((n) => CH[n].group === g).map((n) => chordCard(n, { alt: true })))));
    });
    const tbl = h('table.cobza-map', h('thead', h('tr', h('th', 'Cor'), [0, 1, 2, 3, 4, 5, 6, 7].map((p) => h('th', p === 0 ? 'liber' : String(p))))),
      h('tbody', COURSES.map((c, i) => h('tr', h('td', c.nr + ' · ' + M.ro(c.midi)), [0, 1, 2, 3, 4, 5, 6, 7].map((p) => h('td' + (p === 0 ? '.o' : ''), M.ro(c.midi + p)))))));
    el.append(h('div.card', h('h3', 'Harta notelor pe grif'), h('p.muted.small', 'Nota de pe fiecare cor, la fiecare poziție (semiton). Le poți auzi pe griful din tabul „Cântă”.'), h('div.scroll-x', tbl)),
      h('div.card', h('h3', 'Acordurile pe tonalități'),
        h('div.prose', { html: '<table><thead><tr><th>Tonalitate</th><th>I</th><th>IV</th><th>V</th></tr></thead><tbody><tr><td>Re major</td><td>Re</td><td>Sol</td><td>La sau La7</td></tr><tr><td>Sol major</td><td>Sol</td><td>Do</td><td>Re sau Re7</td></tr><tr><td>La minor</td><td>La m</td><td>Re m</td><td>Mi sau Mi7</td></tr><tr><td>Re minor</td><td>Re m</td><td>Sol m</td><td>La sau La7</td></tr><tr><td>Mi minor</td><td>Mi m</td><td>La m</td><td>Si7</td></tr></tbody></table>' })));
  }

  /* ---------- tab „Antrenament” ---------- */
  function rhythmGame() {
    const pats = ['contra', 'sarba', 'hora68', 'hora'].map((id) => PAT[id]);
    let pat = pats[0], bpm = 72, m = null, exp = [], results = [], extra = 0, cells = cellRow(pat), over = 0;
    const BARS = 4, best = () => S.store.get(ID + '.ritm.' + pat.id, 0);
    const cellBox = h('div', cells.el), status = h('div.cobza-readout', { 'aria-live': 'polite' }, 'Alege tiparul, pornește și bate fiecare căsuță plină (B, ↓, ↑). Prima măsură e doar de numărat.');
    const scoreEl = h('div.cobza-big.num', '—'), bestEl = h('span.muted.small.num', '');
    const showBest = () => { bestEl.textContent = 'Cel mai bun scor la acest tipar: ' + best() + '%'; };
    const lab = h('span.num', String(bpm)), range = h('input.cobza-range', { type: 'range', min: 50, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; lab.textContent = bpm; } });
    const sel = h('select', { onchange: () => { stop(); pat = PAT[sel.value]; cells = cellRow(pat); cellBox.replaceChildren(cells.el); showBest(); } }, pats.map((p) => h('option', { value: p.id }, p.name)));
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => (m && m.running ? stop() : start()) }, 'Pornește');
    function stop() { clearTimeout(over); if (m && m.running) m.stop(); }
    function start() {
      exp = []; results = []; extra = 0; scoreEl.textContent = '—'; range.disabled = true;
      [...cells.el.children].forEach((c) => c.classList.remove('hit', 'miss'));
      const P = pat, total = P.steps * (BARS + 1); let sched = 0, finished = false;
      status.textContent = 'Numără o măsură…';
      m = S.metronome({
        bpm, steps: total, stepsPerBeat: P.spb, click: false,
        onSchedule(step, t) {
          if (sched++ >= total) return;
          const s = step % P.steps;
          if (s % P.spb === 0) clickAt(t, s === 0);
          if (step >= P.steps && P.cells[s] !== '.') exp.push({ t, s, done: false });
        },
        onStep(step) {
          if (finished) return;
          cells.light(step % P.steps);
          if (step === P.steps) status.textContent = 'Acum! Bate pe căsuțele pline.';
          if (step === total - 1) { finished = true; over = setTimeout(() => { m.stop(); finish(); }, (60 / bpm / P.spb) * 1000 + 160); }
        },
        onStop() { cells.light(-1); startBtn.textContent = 'Pornește'; range.disabled = false; },
      });
      m.start(); startBtn.textContent = 'Oprește'; tapBtn.focus({ preventScroll: true });
    }
    function tap() {
      if (!m || !m.running) { strum(CH.Re.shape, { gain: 0.2, spread: 0.01 }); return; }
      const c = A.ctx(), now = c.currentTime - (c.outputLatency || c.baseLatency || 0), win = Math.min(0.16, (60 / bpm / pat.spb) * 0.48);
      strum(CH.Re.shape, { gain: 0.2, spread: 0.008 });
      let bestE = null;
      exp.forEach((e) => { if (!e.done && Math.abs(e.t - now) <= win && (!bestE || Math.abs(e.t - now) < Math.abs(bestE.t - now))) bestE = e; });
      if (!bestE) { if (exp.length) extra++; status.textContent = 'În afara tiparului'; return; }
      bestE.done = true; const d = (now - bestE.t) * 1000; results.push(d);
      const cell = cells.cell(bestE.s); cell.classList.remove('hit', 'miss'); cell.classList.add(Math.abs(d) < 90 ? 'hit' : 'miss');
      status.textContent = Math.abs(d) < 45 ? 'La fix' : (d < 0 ? 'Puțin devreme' : 'Puțin târziu') + ' (' + Math.round(Math.abs(d)) + ' ms)';
    }
    function finish() {
      const n = exp.length || 1, pts = results.reduce((a, d) => a + (Math.abs(d) < 45 ? 100 : Math.abs(d) < 90 ? 70 : 40), 0);
      const score = Math.max(0, Math.round((pts - extra * 10 * 1) / n)), avg = results.length ? results.reduce((a, d) => a + d, 0) / results.length : 0;
      scoreEl.textContent = score + '%';
      status.textContent = 'Ai nimerit ' + results.length + ' din ' + exp.length + ' lovituri' + (extra ? ', cu ' + extra + ' în plus' : '') + '. ' +
        (results.length ? (Math.abs(avg) < 20 ? 'În medie ești pe bătaie.' : 'În medie lovești cu ' + Math.round(Math.abs(avg)) + ' ms prea ' + (avg < 0 ? 'devreme.' : 'târziu.')) : 'Bate pe butonul mare sau cu tasta Spațiu.');
      if (score > best()) { S.store.set(ID + '.ritm.' + pat.id, score); showBest(); }
    }
    const key = (e) => { if (e.code !== 'Space' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const run = m && m.running; if (!run && e.target.tagName === 'BUTTON' && e.target !== tapBtn) return; e.preventDefault(); if (!e.repeat) tap(); };
    document.addEventListener('keydown', key); S.onLeave(() => { document.removeEventListener('keydown', key); clearTimeout(over); });
    const tapBtn = h('button.btn.cobza-tap', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'Bate aici (sau Spațiu)');
    showBest();
    return h('div.stage', h('h3', 'Ritm: ține țiitura'), cellBox,
      h('div.cobza-ctl', h('label.field', 'Tipar', sel), h('label.field.cobza-tempo', h('span', 'Tempo: ', lab), range)),
      tapBtn,
      h('div.row', startBtn, scoreEl), status, bestEl,
      h('p.muted.small', 'Patru măsuri după măsura de numărat. Sub 45 ms abatere = „la fix”. Pe căști Bluetooth sunetul întârzie și scorul iese mai mic.'));
  }
  function matchGame() {
    let ci = 2, target = 2, rounds = 0, sum = 0, checked = false;
    const range = h('input.cobza-range', { type: 'range', min: 0, max: 7.5, step: 0.01, value: 1, 'aria-label': 'Poziția degetului pe cor' });
    const task = h('div', { style: { fontWeight: 600 } }), res = h('div.cobza-readout', { 'aria-live': 'polite' }), stat = h('span.muted.small.num', 'Nicio rundă încă.');
    const playT = () => playCourse(ci, target, { gain: 0.42, dur: 1.8 }), playM = () => playCourse(ci, +range.value, { gain: 0.42, dur: 1.8 });
    function next() {
      ci = Math.floor(Math.random() * 4); target = 1 + Math.floor(Math.random() * 7); checked = false;
      let v; do { v = Math.round(Math.random() * 700) / 100; } while (Math.abs(v - target) < 0.6);
      range.value = v; res.textContent = ''; res.style.color = '';
      task.textContent = 'Găsește pe ' + courseName(ci) + ' nota-țintă. Griful nu are niciun reper: doar urechea.';
    }
    range.addEventListener('change', playM);
    next();
    return h('div.stage', h('h3', 'Intonație: găsește nota cu degetul'), task,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: playT }, 'Ascultă ținta'), h('button.btn', { type: 'button', onclick: playM }, 'Ascultă poziția mea')),
      h('label.field', 'Degetul pe cor (stânga = spre cuier, dreapta = spre cutie)', range),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => {
          const c = Math.round((+range.value - target) * 100), a = Math.abs(c);
          res.textContent = (a <= 10 ? 'Curat! ' : a <= 25 ? 'Aproape. ' : 'Fals. ') + (c === 0 ? 'Exact pe notă.' : 'Ești cu ' + a + ' cenți prea ' + (c > 0 ? 'sus.' : 'jos.')) + ' Ținta era poziția ' + target + ': ' + noteLabel(OPEN[ci] + target) + '.';
          res.style.color = a <= 10 ? '#6fd3a0' : a <= 25 ? '#e0a443' : '#f0b9a8';
          if (!checked) { checked = true; rounds++; sum += Math.min(a, 100); stat.textContent = 'Runde: ' + rounds + ' · abatere medie: ' + Math.round(sum / rounds) + ' cenți'; }
        } }, 'Verifică'),
        h('button.btn', { type: 'button', onclick: () => { next(); playT(); } }, 'Altă notă')),
      res, stat);
  }
  function tuneGame() {
    let ci = 2, pos = 2, off = 0, size = 35, ok = 0, total = 0, answered = true;
    const res = h('div.cobza-readout', { 'aria-live': 'polite' }, 'Auzi întâi nota curată, apoi aceeași notă pusă de „elev”. Cum a pus degetul?'), stat = h('span.muted.small.num', '');
    const play = () => { const t = A.now() + 0.06; playCourse(ci, pos, { when: t, single: true, gain: 0.45, dur: 1.5 }); playCourse(ci, pos + off / 100, { when: t + 1.0, single: true, gain: 0.45, dur: 1.5 }); };
    const fresh = () => { ci = Math.floor(Math.random() * 4); pos = 1 + Math.floor(Math.random() * 5); off = [-1, 0, 1][Math.floor(Math.random() * 3)] * size; answered = false; res.textContent = 'Ascultă și alege.'; res.style.color = ''; play(); };
    const ans = (v) => {
      if (answered) { res.textContent = 'Apasă „Pereche nouă”.'; return; }
      answered = true; total++; const good = Math.sign(off) === v; if (good) ok++;
      res.textContent = (good ? 'Corect. ' : 'Nu. ') + (off === 0 ? 'Era curat.' : 'Era cu ' + Math.abs(off) + ' cenți prea ' + (off > 0 ? 'sus.' : 'jos.'));
      res.style.color = good ? '#6fd3a0' : '#f0b9a8';
      if (good && size > 12) size -= 4; else if (!good && size < 45) size += 5;
      stat.textContent = ok + ' din ' + total + ' corecte · diferența de acum: ' + size + ' cenți';
    };
    return h('div.stage', h('h3', 'Intonație: prea jos, curat sau prea sus?'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: fresh }, 'Pereche nouă'), h('button.btn', { type: 'button', onclick: () => { if (!answered || total) play(); } }, 'Mai ascultă o dată')),
      h('div.row', h('button.btn', { type: 'button', onclick: () => ans(-1) }, 'Prea jos'), h('button.btn', { type: 'button', onclick: () => ans(0) }, 'Curat'), h('button.btn', { type: 'button', onclick: () => ans(1) }, 'Prea sus')),
      res, stat, h('p.muted.small', 'Diferența scade când răspunzi corect și crește când greșești.'));
  }
  function tabTrain(el) {
    el.append(rhythmGame(), h('div.cobza-two', matchGame(), tuneGame()));
  }

  S.register({
    id: ID, name: 'Cobză', family: 'Coarde',
    tagline: 'Lăuta fără taste a tarafului: țiituri de sârbă, horă și doină.',
    intro: 'Cobza ține ritmul și armonia tarafului. Înveți corurile, acordurile pe un grif fără taste și țiiturile de bază, în acordajul Re–La–Re–Sol (unul dintre mai multe folosite).',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'tiituri', label: 'Țiituri', render: tabTiituri },
      { id: 'acorduri', label: 'Acorduri', render: tabChords },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
    ],
  });
})();
