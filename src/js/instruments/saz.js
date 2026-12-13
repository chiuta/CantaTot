/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — Saz (bağlama): 3 grupuri de coarde, acordaj bozuk (La–Re–Sol), perdele mobile, mızrap. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const K = (k) => 'saz.' + k;

  /* ------------------------------------------------------------------ date */
  // Indice 0..2 = grupurile de coarde, de la cel grav la cel acut: La2, Re3, Sol3 (acordaj bozuk, simplificat).
  const OPEN = [45, 50, 55];
  const CN = ['La', 'Re', 'Sol'];
  const CL = ['A', 'D', 'G'];
  const CFULL = ['La (A)', 'Re (D)', 'Sol (G)'];
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const rnd = (n) => Math.floor(Math.random() * n);
  const hz = (ci, cents) => 440 * Math.pow(2, (OPEN[ci] - 69 + cents / 100) / 12);
  function label(ci, cents, flat) {
    const sm = Math.round(cents / 100), dev = Math.round(cents - sm * 100), m = OPEN[ci] + sm;
    return (flat ? RO_FLAT[((m % 12) + 12) % 12] : M.ro(m)) + (dev ? ' ' + (dev > 0 ? '+' : '') + dev + '¢' : '');
  }
  const fullName = (m) => M.ro(m) + ' (' + M.name(m, false) + ')';

  const SCALES = [
    { id: 'rast', name: 'Rast (aprox. major)', f: [0, 2, 4, 5, 7, 9, 11, 12], note: 'În 12 trepte egale seamănă cu majorul. În practica turcă, treapta a treia e de obicei puțin sub terța majoră (se redă cu perdeaua mutată).' },
    { id: 'kurdi', name: 'Kürdi (aprox. frigic)', f: [0, 1, 3, 5, 7, 8, 10, 12], note: 'Aproximat prin modul frigic: pornește cu semiton, sunet întunecat.' },
    { id: 'hicaz', name: 'Hicaz (aprox.)', f: [0, 1, 4, 5, 7, 8, 10, 12], note: 'Re Mi♭ Fa♯ Sol La Si♭ Do Re: între Mi♭ și Fa♯ e un pas mărit (3 semitonuri). În practică treptele se ajustează din perdele.' },
    { id: 'mix', name: 'Mixolidic', f: [0, 2, 4, 5, 7, 9, 10, 12], note: 'Ca majorul, dar cu a șaptea coborâtă.' },
  ];

  const INTERVALS = [[1, 'secundă mică'], [2, 'secundă mare'], [3, 'terță mică'], [4, 'terță mare'], [5, 'cvartă perfectă'], [7, 'cvintă perfectă'], [12, 'octavă']];

  /* ------------------------------------------------------------------ sunet */
  // Fiecare grup de coarde are coarde duble; aici: două coarde ușor dezacordate (simplificare).
  function pl(ci, cents, when, gain, dur) {
    const f = hz(ci, cents), g = gain == null ? 0.38 : gain, d = dur || 1.8;
    A.pluck(f * 0.9992, { when: when, dur: d, bright: 0.85, gain: g * 0.6 });
    A.pluck(f * 1.0008, { when: when, dur: d, bright: 0.8, gain: g * 0.6 });
  }
  function strumOpen(dir, when, gain) {
    const t = when || A.now(), g = gain == null ? 0.3 : gain, ord = dir === 'U' ? [2, 1, 0] : [0, 1, 2];
    ord.forEach((ci, j) => pl(ci, 0, t + j * 0.018, dir === 'U' ? g * 0.8 : g, 1.4));
  }
  const timers = [];
  const clearAll = () => { timers.splice(0).forEach(clearTimeout); };
  function later(fn, ms) { S.onLeave(clearAll); const id = setTimeout(fn, ms); timers.push(id); return id; }

  // Rulează o secvență [{c,f,b,d}|{s:'D'|'U'|'_',b}]; f = semitonuri (12 trepte egale).
  function playSeq(seq, bpm, onNote, onEnd) {
    const t0 = A.now() + 0.08, spb = 60 / bpm, ids = [];
    let t = 0, stopped = false;
    seq.forEach((e, i) => {
      const w = t0 + t * spb;
      if (e.s) { if (e.s !== '_') strumOpen(e.s, w, 0.28); }
      else if (e.f != null) { pl(e.c, e.f * 100, w, 0.4); if (e.d) pl(0, 0, w, 0.22, 2.4); }
      ids.push(later(() => { if (!stopped && onNote) onNote(i, e); }, (w - A.now()) * 1000));
      t += e.b || 1;
    });
    ids.push(later(() => { if (!stopped && onEnd) onEnd(); }, (t0 + t * spb - A.now()) * 1000 + 300));
    const stop = () => { stopped = true; ids.forEach(clearTimeout); if (onEnd) onEnd(true); };
    S.onLeave(() => { stopped = true; ids.forEach(clearTimeout); });
    return { stop };
  }

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('saz-style')) {
    document.head.append(h('style', { id: 'saz-style', html: `
.saz-wrap { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.saz-board { position: relative; user-select: none; -webkit-user-select: none; margin: 4px 0; }
.saz-str { position: absolute; left: 0; right: 0; background: #c9b98a; opacity: .8; pointer-events: none; border-radius: 2px; }
.saz-fret { position: absolute; width: 3px; background: #9fb0a8; opacity: .85; pointer-events: none; border-radius: 1px; }
.saz-h { position: absolute; top: 2px; width: 34px; height: 26px; transform: translateX(-50%); border-radius: 13px; background: #3a2e17; border: 1px solid #e0a443; color: #e9efe9; font: 700 11px var(--font-body); display: flex; align-items: center; justify-content: center; cursor: ew-resize; touch-action: none; z-index: 3; }
.saz-h:focus-visible { outline: 2px solid #e0a443; }
.saz-z { position: absolute; border: 0; background: transparent; color: #d9e2dd; font: 600 11px var(--font-body); cursor: pointer; padding: 0; touch-action: manipulation; border-radius: 6px; z-index: 1; }
.saz-z:hover { background: rgba(224,164,67,.14); }
.saz-z.flash { background: rgba(224,164,67,.5); }
.saz-z.ok { background: rgba(95,195,145,.45); }
.saz-z.no { background: rgba(239,125,112,.45); }
.saz-z.mk { background: rgba(224,164,67,.3); outline: 1px solid #e0a443; }
.saz-z.open { color: #e0a443; font-weight: 700; }
.saz-z:focus-visible { outline: 2px solid #e0a443; }
.saz-read { font: 600 1.05rem var(--font-display); color: #e0a443; min-height: 1.5em; }
.saz-cells { display: flex; flex-wrap: wrap; gap: 6px; }
.saz-cell { display: inline-flex; flex-direction: column; align-items: center; min-width: 38px; padding: 4px 6px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); font-variant-numeric: tabular-nums; }
.saz-cell small { color: var(--muted); font-size: .68rem; }
.saz-cell b { font-size: 1.05rem; }
.saz-cell.on { background: var(--brass-soft); border-color: var(--brass); }
.saz-opts { display: flex; flex-wrap: wrap; gap: 8px; }
.saz-big { min-height: 64px; min-width: 120px; font-size: 1.1rem; }
.saz-table { border-collapse: collapse; width: 100%; font-size: .9rem; }
.saz-table th, .saz-table td { border-bottom: 1px solid var(--line); padding: 6px 8px; text-align: left; font-variant-numeric: tabular-nums; }
.saz-table th { color: var(--muted); font-weight: 600; }
.saz-score { color: var(--muted); font-size: .9rem; }
` }));
  }

  /* ------------------------------------------------------------------ grif cu perdele mobile */
  // o: {n (perdele), L (lungime px), edit (perdele trase cu degetul), courses (sus→jos), labels, onPlay(ci,j,cents), onFret(i,cents)}
  function board(o) {
    o = o || {};
    const courses = o.courses || [2, 1, 0], n = o.n || 14, L = o.L || 1300, LW = 58, HH = o.edit ? 32 : 6, RH = 46;
    const def = () => Array.from({ length: n }, (_, i) => (i + 1) * 100);
    const frets = def();
    const X = (c) => LW + L * (1 - Math.pow(2, -c / 1200));
    const el = h('div.saz-board', { style: { height: HH + courses.length * RH + 4 + 'px' } });
    const api = { el, frets, trem: false, zones: {} };
    let trId = null;
    const stopTr = () => { if (trId) { clearInterval(trId); trId = null; } };
    S.onLeave(stopTr);
    courses.forEach((ci, r) => {
      el.append(h('div.saz-str', { style: { top: HH + r * RH + RH / 2 - 1 + 'px', height: [4, 3, 2][ci] + 'px' } }));
    });
    const fretEls = [], handles = [];
    for (let i = 0; i < n; i++) {
      fretEls.push(h('div.saz-fret', { style: { top: HH + 'px', height: courses.length * RH + 'px' } }));
      el.append(fretEls[i]);
    }
    function zoneCents(ci, j) { return j === 0 ? 0 : frets[j - 1]; }
    function flash(ci, j, cls, ms) {
      const z = api.zones[ci] && api.zones[ci][j]; if (!z) return;
      z.classList.add(cls || 'flash'); setTimeout(() => z.classList.remove(cls || 'flash'), ms || 220);
    }
    function play(ci, j, q) {
      const c = zoneCents(ci, j);
      pl(ci, c, A.now(), q ? 0.3 : 0.4);
      if (!q) flash(ci, j);
      if (o.onPlay) o.onPlay(ci, j, c);
    }
    courses.forEach((ci, r) => {
      api.zones[ci] = [];
      for (let j = 0; j <= n; j++) {
        const z = h('button.saz-z' + (j === 0 ? '.open' : ''), { type: 'button', style: { top: HH + r * RH + 'px', height: RH + 'px' }, 'aria-label': (j === 0 ? 'Coarda ' : 'Coarda ' + CFULL[ci] + ', perdeaua ') + (j === 0 ? CFULL[ci] + ', liberă' : j) });
        z.addEventListener('pointerdown', () => {
          play(ci, j);
          if (api.trem) { stopTr(); trId = setInterval(() => play(ci, j, true), 85); }
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => z.addEventListener(ev, stopTr));
        z.addEventListener('click', (e) => { if (e.detail === 0) play(ci, j); });
        api.zones[ci][j] = z; el.append(z);
      }
    });
    for (let i = 0; i < n && o.edit; i++) {
      const hd = h('div.saz-h', { tabindex: 0, role: 'slider', 'aria-label': 'Perdeaua ' + (i + 1) + ', mută cu săgețile', 'aria-valuemin': 0, 'aria-valuemax': 2400 });
      const setC = (c) => {
        const lo = (i ? frets[i - 1] : 0) + 8, hi = (i < n - 1 ? frets[i + 1] : 2400) - 8;
        frets[i] = Math.round(Math.max(lo, Math.min(hi, c))); layout(); if (o.onFret) o.onFret(i, frets[i]);
      };
      hd.addEventListener('pointerdown', (e) => { e.preventDefault(); hd.setPointerCapture(e.pointerId); hd.dataset.drag = 1; });
      hd.addEventListener('pointermove', (e) => {
        if (!hd.dataset.drag) return;
        const x = e.clientX - el.getBoundingClientRect().left, p = Math.min(0.97, Math.max(0.0, (x - LW) / L));
        setC(-1200 * Math.log2(1 - p));
      });
      const end = () => { delete hd.dataset.drag; };
      hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end);
      hd.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setC(frets[i] + (e.key === 'ArrowRight' ? 5 : -5)); }
      });
      handles.push(hd); el.append(hd);
    }
    function layout() {
      for (let i = 0; i < n; i++) {
        const x = X(frets[i]);
        fretEls[i].style.left = x - 1.5 + 'px';
        if (handles[i]) {
          handles[i].style.left = x + 'px'; handles[i].setAttribute('aria-valuenow', frets[i]);
          const dev = frets[i] - (i + 1) * 100;
          handles[i].textContent = i + 1; handles[i].title = 'Perdeaua ' + (i + 1) + ': ' + (dev > 0 ? '+' : '') + dev + '¢ față de egal temperat';
        }
      }
      courses.forEach((ci) => {
        for (let j = 0; j <= n; j++) {
          const z = api.zones[ci][j], left = j === 0 ? 0 : j === 1 ? LW : X(frets[j - 2]), right = j === 0 ? LW : X(frets[j - 1]);
          z.style.left = left + 'px'; z.style.width = Math.max(0, right - left) + 'px';
          z.textContent = o.labels === false ? '' : j === 0 ? CN[ci] : label(ci, frets[j - 1]);
        }
      });
      el.style.width = X(frets[n - 1]) + 50 + 'px';
    }
    api.layout = layout;
    api.flash = flash;
    api.play = play;
    api.reset = () => { def().forEach((c, i) => (frets[i] = c)); layout(); if (o.onFret) o.onFret(-1); };
    api.neutral = () => { api.reset(); frets[2] = 350; frets[9] = 1050; layout(); if (o.onFret) o.onFret(2, 350); };
    api.mark = (ci, j, cls) => { const z = api.zones[ci] && api.zones[ci][j]; if (z) z.classList.add(cls || 'mk'); };
    api.clear = () => courses.forEach((ci) => api.zones[ci].forEach((z) => z.classList.remove('mk', 'ok', 'no')));
    layout();
    return api;
  }

  /* ------------------------------------------------------------------ piese (motive ORIGINALE, scrise pentru această școală) */
  const mk = (c, arr, bs) => arr.map((f, i) => ({ c, f, b: bs ? bs[i] : 1 }));
  const PIECES = [
    { id: 'sol', title: 'Pe coarda Sol', bpm: 80, note: 'Motiv original, doar pe coarda Sol: Sol La Si Do Re și înapoi. Perdelele 0 2 4 5 7.', seq: mk(2, [0, 2, 4, 5, 7, 5, 4, 2, 0, 2, 4, 2, 0], [1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2]) },
    { id: 'hicaz', title: 'Hicaz pe Re', bpm: 76, note: 'Motiv original pe coarda Re, cu pasul mărit Mi♭–Fa♯ (aproximare în 12 trepte egale).', seq: mk(1, [0, 1, 4, 1, 0, 4, 5, 7, 5, 4, 7, 8, 7, 5, 4, 1, 0], [1, 1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 3]) },
    { id: 'bordun', title: 'Melodie cu bordun La', bpm: 70, note: 'Motiv original: melodia pe coarda Sol, iar coarda La liberă sună ca bordun pe timpii marcați.', seq: [0, 2, 4, 2, 0, 2, 4, 5, 4, 2, 0].map((f, i) => ({ c: 2, f, b: i === 10 ? 3 : 1, d: i % 2 === 0 })) },
    { id: 'selpe', title: 'Ritm de strum (original)', bpm: 90, note: 'Tipar original pe cele trei coarde libere: ↓ jos, ↑ sus, · pauză. Pe optimi.', seq: ['D', '_', 'D', 'U', '_', 'U', 'D', 'U', 'D', '_', 'D', 'U', '_', 'U', 'D', 'D'].map((s) => ({ s, b: 0.5 })) },
  ];
  function cellsFor(seq) {
    return seq.map((e) => e.s ? h('span.saz-cell', h('small', 'strum'), h('b', e.s === 'D' ? '↓' : e.s === 'U' ? '↑' : '·'))
      : h('span.saz-cell', h('small', CL[e.c] + (e.d ? '+A' : '')), h('b', e.f)));
  }
  function pieceCard(p, opt) {
    opt = opt || {};
    const cells = h('div.saz-cells', cellsFor(p.seq));
    let run = null, speed = 1;
    const sel = h('select.input', { 'aria-label': 'Tempo', onchange: () => { speed = +sel.value; } },
      h('option', { value: 0.6 }, 'Încet'), h('option', { value: 1, selected: true }, 'Normal'), h('option', { value: 1.25 }, 'Rapid'));
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (run) { run.stop(); return; }
      btn.textContent = 'Oprește';
      run = playSeq(p.seq, p.bpm * speed, (i) => {
        [...cells.children].forEach((c, k) => c.classList.toggle('on', k === i));
        const e = p.seq[i]; if (opt.board && e.c != null) opt.board.flash(e.c, e.f);
      }, () => { run = null; btn.textContent = 'Ascultă'; [...cells.children].forEach((c) => c.classList.remove('on')); });
    } }, 'Ascultă');
    return h('div.col', h('p.muted.small', p.note), cells, h('div.row', btn, h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Tempo ', sel)),
      h('p.small.muted', 'Cifrele sunt perdelele (0 = coarda liberă); litera arată coarda (A = La, D = Re, G = Sol).'));
  }

  /* ------------------------------------------------------------------ demo-uri pentru lecții */
  function playBtn(text, fn) { return h('button.btn', { type: 'button', onclick: fn }, text); }

  function demoParts(el) {
    const info = {
      'Tekne (cutia)': 'Corpul în formă de bol, de obicei din lemn, cu fundul bombat. Sub el este rezonatorul instrumentului.',
      'Sap (gâtul)': 'Gâtul lung și subțire. Pe el stau perdelele (frete) și pe el apeși coardele cu stânga.',
      'Perdele mobile': 'Fire legate în jurul gâtului. Pot fi mutate puțin cu degetul, de aceea saz-ul poate reda trepte între semitonurile pianului.',
      'Burgu (cheile)': 'Cuierele de la capătul gâtului, cu care strângi sau slăbești coardele. Detalii exacte variază după model.',
      'Mızrap (tezene)': 'Pana cu care ciupești sau mături coardele. Cu mâna dreaptă.',
    };
    const out = h('div.note', 'Apasă o parte.');
    el.append(h('div.col', h('div.row', Object.keys(info).map((k) => h('button.btn', { type: 'button', onclick: () => { out.textContent = k + ': ' + info[k]; } }, k))), out,
      h('p.small.muted', 'Numărul de coarde diferă după model (frecvent 7: grupuri de 2 + 2 + 3, dar există și variante cu 6). Verifică la instrumentul tău.')));
  }

  function demoStrum(el) {
    const cells = ['↓', '↑', '↓', '↑'], row = h('div.saz-cells', cells.map((c) => h('span.saz-cell', h('small', 'timp'), h('b', c))));
    let bpm = 70;
    const met = S.metronome({ bpm, steps: 4, click: true,
      onSchedule: (st, t) => strumOpen(st % 2 ? 'U' : 'D', t, 0.22),
      onStep: (st) => [...row.children].forEach((c, k) => c.classList.toggle('on', k === st)),
      onStop: () => { b.textContent = 'Pornește'; [...row.children].forEach((c) => c.classList.remove('on')); } });
    const b = h('button.btn.primary', { type: 'button', onclick: () => { met.bpm = bpm; met.toggle(); if (met.running) b.textContent = 'Oprește'; } }, 'Pornește');
    const r = h('input', { type: 'range', min: 40, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +r.value; met.bpm = bpm; v.textContent = bpm + ' bpm'; } });
    const v = h('span.num', bpm + ' bpm');
    el.append(h('div.col', row, h('div.row', b, r, v), h('p.small.muted', 'Mișcare relaxată din încheietură: jos pe timp, sus între timpi. Sună cele trei coarde libere.')));
  }

  function demoTuning(el) {
    const out = h('div.note', 'Apasă o coardă.');
    const say = (i) => { pl(i, 0, A.now(), 0.45, 2.4); out.textContent = CFULL[i] + ' · ' + hz(i, 0).toFixed(1) + ' Hz'; };
    const t = A.now.bind(A);
    el.append(h('div.col', h('div.row', [0, 1, 2].map((i) => h('button.btn.saz-big', { type: 'button', onclick: () => say(i) }, CFULL[i]))),
      h('div.row', playBtn('La + Re (cvartă)', () => { const w = t(); pl(0, 0, w, 0.4, 2.4); pl(1, 0, w, 0.4, 2.4); out.textContent = 'La–Re: cvartă perfectă (5 semitonuri).'; }),
        playBtn('Re + Sol (cvartă)', () => { const w = t(); pl(1, 0, w, 0.4, 2.4); pl(2, 0, w, 0.4, 2.4); out.textContent = 'Re–Sol: tot o cvartă perfectă.'; }),
        playBtn('Strum liber', () => { strumOpen('D'); out.textContent = 'Cele trei coarde libere împreună.'; })), out));
  }

  function demoBoardFrets(el, o) {
    const rd = h('div.saz-read', 'Apasă o zonă. Cifra de pe pad arată semitonurile de la coarda liberă.');
    const b = board({ n: o.n || 8, L: 900, courses: o.courses, onPlay: (ci, j, c) => { rd.textContent = CFULL[ci] + ', perdeaua ' + j + ': ' + label(ci, c); } });
    const wrap = h('div.stage', h('div.scroll-x', b.el), rd);
    el.append(wrap);
    return b;
  }

  function demoFirstNotes(el) {
    const targets = [0, 2, 4, 5, 7], names = targets.map((j) => M.ro(OPEN[2] + j));
    const b = demoBoardFrets(el, { n: 8, courses: [2] });
    const out = h('div.note', 'Notele coardei Sol pe primele perdele: ' + targets.map((j, i) => j + ' = ' + names[i]).join(', ') + '.');
    const b2 = playBtn('Ascultă Sol–La–Si–Do–Re', () => {
      playSeq(targets.map((f) => ({ c: 2, f, b: 1 })), 90, (i) => b.flash(2, targets[i]));
    });
    el.append(h('div.row', b2), out);
  }

  function demoMicro(el) {
    const rd = h('div.saz-read', 'Trage una dintre perdelele numerotate, apoi apasă zona dinaintea ei.');
    const b = board({ n: 8, L: 900, edit: true, courses: [2, 1], onPlay: (ci, j, c) => { rd.textContent = CFULL[ci] + ', perdeaua ' + j + ': ' + label(ci, c); }, onFret: (i, c) => { if (i >= 0) { const d = c - (i + 1) * 100; rd.textContent = 'Perdeaua ' + (i + 1) + ': ' + (d > 0 ? '+' : '') + d + ' cenți față de pian'; } else rd.textContent = 'Perdele readuse la semitonuri egale.'; } });
    el.append(h('div.stage', h('div.scroll-x', b.el), rd,
      h('div.row', h('button.btn', { type: 'button', onclick: () => b.reset() }, 'Semitonuri egale'), h('button.btn', { type: 'button', onclick: () => b.neutral() }, 'Treaptă neutră (ilustrativ)'))),
      h('p.small.muted', 'Un cent = a suta parte dintr-un semiton. O „koma” din teoria turcă este aproximativ 22,6 cenți (1/53 dintr-o octavă). „Treapta neutră” de aici (350 ¢ pe perdeaua 3, 1050 ¢ pe perdeaua 10) este doar o demonstrație, nu o reprezentare exactă a unui makam.'));
  }

  function demoTremolo(el) {
    const rd = h('div.saz-read', 'Ține apăsat pentru tremolo, sau apasă scurt pentru notă simplă.');
    const b = board({ n: 8, L: 900, courses: [2, 1, 0], onPlay: (ci, j, c) => { rd.textContent = CFULL[ci] + ', ' + label(ci, c); } });
    b.trem = true;
    const sw = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { b.trem = !b.trem; sw.setAttribute('aria-pressed', b.trem); sw.textContent = b.trem ? 'Tremolo pornit' : 'Tremolo oprit'; } }, 'Tremolo pornit');
    el.append(h('div.stage', h('div.row', sw, playBtn('Strum ↓', () => strumOpen('D')), playBtn('Strum ↑', () => strumOpen('U'))), h('div.scroll-x', b.el), rd));
  }

  function demoScale(el, ids) {
    const b = demoBoardFrets(el, { n: 12, courses: [1] });
    const rd = h('div.note', '');
    const show = (s) => {
      b.clear(); s.f.forEach((f) => b.mark(1, f)); rd.textContent = s.name + ': ' + s.f.map((f) => M.ro(OPEN[1] + f)).join(' ') + '. ' + s.note;
    };
    const row = h('div.row');
    SCALES.filter((s) => !ids || ids.includes(s.id)).forEach((s) => row.append(h('button.btn', { type: 'button', onclick: () => {
      show(s); playSeq(s.f.map((f) => ({ c: 1, f, b: 0.8 })), 90, (i) => b.flash(1, s.f[i]));
    } }, s.name)));
    show(SCALES.find((s) => !ids || ids.includes(s.id)));
    el.append(row, rd);
  }

  function demoCompare(el) {
    const rast = SCALES[0], hic = SCALES[2], out = h('div.note', 'Ascultă pe rând, apoi o a doua oară cu atenție la treapta a treia.');
    const go = (s, lbl) => playSeq(s.f.map((f) => ({ c: 1, f, b: 0.7 })), 100, null, null) && (out.textContent = lbl);
    el.append(h('div.col', h('div.row', playBtn('Rast (major aprox.)', () => go(rast, 'Rast: Re Mi Fa♯ Sol La Si Do♯ Re. Sunet luminos.')),
      playBtn('Hicaz (aprox.)', () => go(hic, 'Hicaz: Re Mi♭ Fa♯ Sol La Si♭ Do Re. Observă săritura mărită Mi♭–Fa♯.'))), out));
  }

  function demoPiece(el, id) {
    const p = PIECES.find((x) => x.id === id);
    const b = demoBoardFrets(el, { n: 8, courses: p.seq[0].s ? [2, 1, 0] : [p.seq[0].c] });
    el.append(pieceCard(p, { board: p.seq[0].s ? null : b }));
  }

  /* ------------------------------------------------------------------ tab: Cântă */
  function tabCanta(el) {
    const rd = h('div.saz-read', 'Apasă o zonă de pe grif. Stânga: coardă liberă.');
    let cur = 2;
    const b = board({ n: 14, edit: true, onPlay: (ci, j, c) => { cur = ci; rd.textContent = CFULL[ci] + ' · ' + (j === 0 ? 'liberă' : 'perdeaua ' + j) + ' · ' + label(ci, c) + ' · ' + hz(ci, c).toFixed(1) + ' Hz'; },
      onFret: (i, c) => { if (i >= 0) { const d = c - (i + 1) * 100; rd.textContent = 'Perdeaua ' + (i + 1) + ': ' + (d > 0 ? '+' : '') + d + ' ¢ față de egal temperat'; } else rd.textContent = 'Perdele readuse la semitonuri egale.'; } });
    const sw = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { b.trem = !b.trem; sw.setAttribute('aria-pressed', b.trem); } }, 'Tremolo (ține apăsat)');
    const keys = 'asdfghjkl;\''.split('');
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      if (e.key >= '1' && e.key <= '3') { cur = +e.key - 1; rd.textContent = 'Coarda selectată: ' + CFULL[cur]; return; }
      const j = keys.indexOf(e.key.toLowerCase()); if (j >= 0 && !e.repeat) b.play(cur, j);
    };
    window.addEventListener('keydown', onKey); S.onLeave(() => window.removeEventListener('keydown', onKey));
    el.append(h('div.saz-wrap', h('div.stage',
      h('div.row', sw, playBtn('Strum ↓', () => strumOpen('D')), playBtn('Strum ↑', () => strumOpen('U')),
        playBtn('Perdele egale', () => b.reset()), playBtn('Treaptă neutră', () => b.neutral())),
      h('div.scroll-x', b.el), rd,
      h('p.small.muted', 'Trage perdelele numerotate (sau folosește săgețile când sunt selectate) ca să modifici înălțimea. Tastatură: 1 2 3 aleg coarda (La, Re, Sol), apoi A S D F G H J K L ; \' = coarda liberă și perdelele 1–10.'))));
    b.reset();
  }

  /* ------------------------------------------------------------------ tab: Antrenament */
  function rec(g, v, hi) {
    const old = S.store.get(K('rec.' + g), 0);
    if (hi === false ? (old === 0 || v < old) : v > old) { S.store.set(K('rec.' + g), v); return v; }
    return old;
  }
  function tabTrain(el) {
    const GAMES = [['coarda', 'Care coardă?'], ['nota', 'Găsește nota'], ['interval', 'Intervale'], ['ritm', 'Ritm']];
    const area = h('div.col'), bar = h('div.row');
    const st = { coarda: { ok: 0, n: 0, streak: 0 }, nota: { ok: 0, n: 0, streak: 0 }, interval: { ok: 0, n: 0, streak: 0 } };
    const scoreEl = (g) => h('p.saz-score', 'Scor: ' + st[g].ok + '/' + st[g].n + ' · serie: ' + st[g].streak + ' · record serie: ' + S.store.get(K('rec.' + g), 0));
    function answer(g, good, fb, msg, again) {
      const s = st[g]; s.n++; if (good) { s.ok++; s.streak++; rec(g, s.streak); } else s.streak = 0;
      fb.className = 'note ' + (good ? 'good' : 'bad'); fb.textContent = msg; again();
    }
    const games = {
      coarda(box) {
        let tgt = rnd(3), fb = h('div.note', 'Ascultă o coardă liberă și alege-o.'), sc = h('div');
        const refresh = () => sc.replaceChildren(scoreEl('coarda')), nxt = () => { tgt = rnd(3); };
        const listen = () => pl(tgt, 0, A.now(), 0.45, 2.2);
        box.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: listen }, 'Ascultă'),
          h('button.btn', { type: 'button', onclick: () => { [0, 1, 2].forEach((i) => pl(i, 0, A.now() + i * 0.7, 0.4, 1.6)); } }, 'Referință (La, Re, Sol)')),
          h('div.saz-opts', [0, 1, 2].map((i) => h('button.btn.saz-big', { type: 'button', onclick: () => {
            answer('coarda', i === tgt, fb, i === tgt ? 'Corect: ' + CFULL[i] + '.' : 'A fost ' + CFULL[tgt] + '. Încearcă din nou.', () => { nxt(); refresh(); setTimeout(listen, 700); });
          } }, CFULL[i]))), fb, sc);
        refresh();
      },
      nota(box) {
        let c = 1, j = 5, tried = false;
        const fb = h('div.note', ''), q = h('div.saz-read', ''), sc = h('div'), refresh = () => sc.replaceChildren(scoreEl('nota'));
        const b = board({ n: 12, L: 900, labels: false, courses: [2, 1, 0], onPlay: (ci, jj) => {
          if (tried) return; tried = true;
          const good = ci === c && jj === j;
          if (good) b.flash(ci, jj, 'ok', 900); else { b.flash(ci, jj, 'no', 900); b.flash(c, j, 'ok', 900); }
          answer('nota', good, fb, good ? 'Corect.' : 'Locul corect era perdeaua ' + j + ' pe coarda ' + CN[c] + '.', () => { refresh(); setTimeout(ask, 1100); });
        } });
        function ask() { c = rnd(3); j = 1 + rnd(11); tried = false; fb.className = 'note'; fb.textContent = 'Apasă zona potrivită pe grif (perdelele sunt la semitonuri egale).'; q.textContent = 'Găsește ' + fullName(OPEN[c] + j) + ' pe coarda ' + CN[c]; }
        box.append(h('div.stage', q, h('div.scroll-x', b.el)), fb, sc); ask(); refresh();
      },
      interval(box) {
        let it, base, fr; const fb = h('div.note', 'Ascultă cele două note și alege intervalul.'), sc = h('div'), refresh = () => sc.replaceChildren(scoreEl('interval'));
        const nxt = () => { it = INTERVALS[rnd(INTERVALS.length)]; base = rnd(3); fr = rnd(4); };
        const listen = () => { const t = A.now(); pl(base, fr * 100, t, 0.42, 1.4); pl(base, (fr + it[0]) * 100, t + 0.8, 0.42, 1.6); };
        nxt();
        box.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: listen }, 'Ascultă')),
          h('div.saz-opts', INTERVALS.map((x) => h('button.btn', { type: 'button', onclick: () => {
            answer('interval', x === it, fb, x === it ? 'Corect: ' + x[1] + '.' : 'A fost ' + it[1] + ' (' + it[0] + ' semitonuri).', () => { nxt(); refresh(); setTimeout(listen, 800); });
          } }, x[1]))), fb, sc);
        refresh();
      },
      ritm(box) {
        let bpm = 70, beats = [], taps = 0, hits = 0;
        const fb = h('div.note', 'Pornește metronomul și lovește butonul mare exact pe timpi.'), rep = h('p.saz-score', 'Record: ' + S.store.get(K('rec.ritm'), 0) + '% (minim 8 lovituri)');
        const met = S.metronome({ bpm, steps: 4, click: true, onSchedule: (s, t) => { beats.push(t); if (beats.length > 8) beats.shift(); },
          onStop: () => { go.textContent = 'Pornește'; if (taps >= 8) { const pc = Math.round((hits / taps) * 100); rec('ritm', pc); rep.textContent = 'Rezultat: ' + pc + '% (' + hits + '/' + taps + ') · record: ' + S.store.get(K('rec.ritm'), 0) + '%'; } } });
        const go = h('button.btn.primary', { type: 'button', onclick: () => { beats = []; taps = 0; hits = 0; met.bpm = bpm; met.toggle(); if (met.running) go.textContent = 'Oprește'; } }, 'Pornește');
        const r = h('input', { type: 'range', min: 50, max: 110, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +r.value; met.bpm = bpm; v.textContent = bpm + ' bpm'; } }), v = h('span.num', bpm + ' bpm');
        const tap = h('button.btn.saz-big', { type: 'button', onpointerdown: () => {
          const t = A.now(); pl(2, 0, t, 0.3, 0.8); if (!met.running || !beats.length) return;
          const d = beats.reduce((m, x) => (Math.abs(t - x) < Math.abs(m) ? t - x : m), 9);
          taps++; const ok = Math.abs(d) <= 0.12; if (ok) hits++;
          fb.className = 'note ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? 'La timp' : d < 0 ? 'Prea devreme' : 'Prea târziu') + ' (' + Math.round(d * 1000) + ' ms) · ' + hits + '/' + taps;
        } }, 'Lovește');
        box.append(h('div.row', go, r, v), h('div.row', tap), fb, rep, h('p.small.muted', 'Toleranță ±120 ms; întârzierea sunetului pe dispozitivul tău nu e compensată.'));
      },
    };
    function open(g) {
      S.store.set(K('game'), g); area.replaceChildren(); [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === g));
      timers.splice(0).forEach(clearTimeout); games[g](area);
    }
    GAMES.forEach(([g, t]) => bar.append(h('button.btn', { type: 'button', 'data-g': g, onclick: () => open(g) }, t)));
    el.append(h('div.col', bar, area));
    open(S.store.get(K('game'), 'coarda'));
  }

  /* ------------------------------------------------------------------ tab: Piese */
  function tabPiese(el) {
    const wrap = h('div.col', h('p.muted', 'Motive originale scurte, scrise pentru această școală (nu sunt melodii tradiționale). Pentru repertoriul tradițional, cere un profesor.'));
    PIECES.forEach((p) => wrap.append(h('div.card.col', h('h3', p.title), pieceCard(p))));
    el.append(wrap);
  }

  /* ------------------------------------------------------------------ tab: Referințe */
  function tabRef(el) {
    const tune = h('table.saz-table', h('tr', h('th', 'Grup'), h('th', 'Notă'), h('th', 'Hz (aprox.)'), h('th', '')),
      [0, 1, 2].map((i) => h('tr', h('td', i + 1), h('td', CFULL[i] + ' · ' + M.name(OPEN[i])), h('td', hz(i, 0).toFixed(1)), h('td', playBtn('Ascultă', () => pl(i, 0, A.now(), 0.45, 2.2))))));
    const fr = h('table.saz-table', h('tr', h('th', 'Perdea'), [0, 1, 2].map((i) => h('th', CN[i]))),
      Array.from({ length: 13 }, (_, j) => h('tr', h('td', j === 0 ? 'liberă' : j), [0, 1, 2].map((i) => h('td', M.ro(OPEN[i] + j))))));
    const sc = h('div.col');
    demoScale(sc);
    el.append(h('div.col',
      h('div.card.col', h('h3', 'Acordaj bozuk (simplificat)'), tune,
        h('p.small.muted', 'Două cvarte perfecte: La–Re–Sol. Înălțimea reală („ahenk”) variază de la un instrument la altul, adesea mai joasă; folosește un diapazon sau un acordor și un profesor. Aici: La2 = 110 Hz.')),
      h('div.card.col', h('h3', 'Notele pe perdele (semitonuri egale)'), h('div.scroll-x', fr)),
      h('div.card.col', h('h3', 'Scări (pe coarda Re)'), sc),
      h('div.card.col', h('h3', 'Mic dicționar'),
        h('p.small', h('b', 'Perde: '), 'perdea (fret) mobilă. ', h('b', 'Mızrap / tezene: '), 'pana. ', h('b', 'Tekne: '), 'cutia. ', h('b', 'Düzen: '), 'acordaj. ', h('b', 'Bozuk düzen: '), 'acordajul La–Re–Sol. ', h('b', 'Koma: '), 'unitate mică de înălțime (~22,6 ¢). ', h('b', 'Şelpe: '), 'tehnică de strum cu pana peste mai multe coarde (descriere simplificată).'))));
  }

  /* ------------------------------------------------------------------ lecții */
  const lessons = [
    { id: 'instrument', title: 'Instrumentul și părțile lui', level: 1, minutes: 5,
      html: '<p>Saz-ul (în Turcia, adesea <em>bağlama</em>) este o lăută cu gât lung, din familia coardelor ciupite. Se cântă cu o pană (<em>mızrap</em> sau <em>tezene</em>). Coardele sunt grupate în „coruri”, iar gâtul are perdele (frete) legate cu fir, care pot fi mutate.</p><p>Există saz-uri de mărimi diferite, de la cele mici la cele cu gât foarte lung; aici folosim modelul de mijloc cu acordaj bozuk.</p>', demo: demoParts },
    { id: 'postura', title: 'Postura și mızrap', level: 1, minutes: 7,
      html: '<p>Ține corpul instrumentului pe coapsă, gâtul ușor în sus, spatele drept. Mâna stângă susține gâtul fără să-l strângă. Mâna dreaptă ține pana între degetul mare și arătător, relaxat.</p><p>Exercițiu: mișcare jos–sus din încheietură pe cele trei coarde libere, pe tempo lent. Greutatea mâinii face treaba, nu forța.</p>', demo: demoStrum },
    { id: 'acordaj', title: 'Acordajul bozuk: La–Re–Sol', level: 1, minutes: 7,
      html: '<p>Acordajul <em>bozuk düzen</em> este format din două cvarte perfecte: La, Re, Sol. Este cel mai folosit la începători, dar numele, înălțimea absolută și numărul de coarde pe grup depind de instrument și de școală.</p><p>Simplificare: în aplicație un grup sună ca două coarde în unison, la înălțimi ușor diferite. Acordă mereu cu un diapazon sau un acordor și cu ajutorul profesorului.</p>', demo: demoTuning },
    { id: 'prime', title: 'Primele note pe coarda Sol', level: 1, minutes: 8,
      html: '<p>Pe coarda Sol ai notele Sol (liberă), La (perdeaua 2), Si (4), Do (5) și Re (7), la semitonuri egale. Apasă coarda ușor, imediat înaintea perdelei, cu vârful degetului. Cântă încet, cu pana coborând pe coarda aleasă.</p>', demo: demoFirstNotes },
    { id: 'perdele', title: 'Perdele mobile și microtonuri', level: 2, minutes: 10,
      html: '<p>Perdelele saz-ului pot fi mutate. Asta permite trepte între semitonurile pianului (microtonuri), folosite în muzica turcă. Teoria tradițională împarte tonul în 9 „koma” (1 koma ≈ 22,6 ¢).</p><p>Aici poți trage perdelele și auzi cât se schimbă sunetul. Detalii precise despre fiecare makam, cu profesorul.</p>', demo: demoMicro },
    { id: 'tremolo', title: 'Tremolo și strum', level: 2, minutes: 8,
      html: '<p>Tremolo: ciupești repede aceeași coardă, în sus și în jos, ca să lungești sunetul. Strum: mături mai multe coarde dintr-o mișcare. Alternează ritmul cu note și lasă mâna dreaptă să se mișce continuu.</p>', demo: demoTremolo },
    { id: 'scara', title: 'O scară pe coarda Re', level: 2, minutes: 9,
      html: '<p>Joacă scara <em>Rast (aprox.)</em> pe coarda Re: Re Mi Fa♯ Sol La Si Do♯ Re, perdelele 0 2 4 5 7 9 11 12. Aici perdelele sunt la semitonuri egale; în repertoriul turcesc unele trepte sunt ușor ajustate. Cântă lent, apoi coboară.</p>', demo: (el) => demoScale(el, ['rast', 'mix']) },
    { id: 'hicaz', title: 'Hicaz: pasul mărit', level: 2, minutes: 10,
      html: '<p>Hicaz (aproximat) are între a doua și a treia treaptă un pas mărit: Re Mi♭ Fa♯ Sol La Si♭ Do Re. Sună „oriental”. Compară cu Rast și ascultă diferența dintre Mi♭ și Mi.</p>', demo: (el) => { demoCompare(el); demoScale(el, ['hicaz', 'kurdi']); } },
    { id: 'bordun', title: 'Bordun și melodie', level: 3, minutes: 10,
      html: '<p>Multe melodii pentru saz folosesc o coardă care sună continuu, ca fundal (bordun), în timp ce melodia merge pe altă coardă. Aici coarda La liberă sună pe timpii marcați, iar melodia e pe Sol.</p>', demo: (el) => demoPiece(el, 'bordun') },
    { id: 'prima', title: 'Prima piesă: Pe coarda Sol', level: 3, minutes: 12,
      html: '<p>Motiv original (nu e melodie tradițională): cântă încet notele Sol La Si Do Re, apoi înapoi. Urmărește cifrele, ascultă modelul, apoi cântă la tempoul „Încet”.</p><p>După ce îți iese, încearcă piesa în Hicaz din tabul „Piese”.</p>', demo: (el) => demoPiece(el, 'sol') },
  ];

  S.register({
    id: 'saz',
    name: 'Saz (bağlama)',
    family: 'Coarde',
    tagline: 'lăută turcă cu gât lung și perdele mobile, cântată cu pana',
    intro: 'Saz-ul (bağlama) are coarde grupate în trei coruri și perdele care pot fi mutate. Aici înveți acordajul bozuk, mızrap, scări simple și o primă piesă.',
    lessons: lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabCanta },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPiese },
      { id: 'referinte', label: 'Referințe', render: tabRef },
    ],
  });
})();
