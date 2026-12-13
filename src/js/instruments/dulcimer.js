/* SPDX-License-Identifier: Apache-2.0 */
/* Dulcimer de munte (apalașian) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date: acordaj și lunete ---------- */
  // Coarde afișate de sus în jos: melodică, mijlocie, bas.
  const STRN = ['Melodică', 'Mijlocie', 'Bas'];
  const TUN = {
    DAA: { label: 'DAA (Re–La–La)', open: [M.midi('A3'), M.midi('A3'), M.midi('D3')], txt: 'bas Re3, mijloc La3, melodie La3' },
    DAd: { label: 'DAd (Re–La–Re)', open: [M.midi('D4'), M.midi('A3'), M.midi('D3')], txt: 'bas Re3, mijloc La3, melodie Re4' },
  };
  // Lunete diatonice: eticheta clasică și semitonurile față de coarda deschisă (6½ = lunetă adăugată)
  const FRETS = [['0', 0], ['1', 2], ['2', 4], ['3', 5], ['4', 7], ['5', 9], ['6', 10], ['6½', 11], ['7', 12], ['8', 14], ['9', 16], ['10', 17], ['11', 19]].map((f) => ({ lab: f[0], s: f[1] }));
  const NF = FRETS.length;
  const midiAt = (t, si, fi) => TUN[t].open[si] + FRETS[fi].s;
  const fretOf = (t, m) => FRETS.findIndex((f) => TUN[t].open[0] + f.s === m);
  const full = (m) => M.ro(m) + ' (' + M.name(m, false) + ')';
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const DOTS = ['3', '5', '7', '10'];

  /* ---------- sunet ---------- */
  function sound(m, when, gain, bright) {
    A.pluck(M.freq(m), { when: when || 0, dur: 2.4, gain: gain == null ? 0.8 : gain, bright: bright == null ? 0.55 : bright });
  }
  // frets = [melodie, mijloc, bas]; null = coardă nefolosită
  function strumSound(t, frets, dir, when, gain) {
    const base = when || A.now() + 0.01, order = dir === 'U' ? [0, 1, 2] : [2, 1, 0];
    const g = gain == null ? 0.55 : gain;
    order.forEach((si, k) => { if (frets[si] != null) sound(midiAt(t, si, frets[si]), base + k * 0.03, g, 0.5); });
  }
  const dronesSound = (t, when, g) => { sound(TUN[t].open[2], when, g); sound(TUN[t].open[1], when, g); };

  function bag() {
    const ts = new Set();
    const b = {
      after(ms, fn) { const id = setTimeout(() => { ts.delete(id); fn(); }, ms); ts.add(id); return id; },
      clear() { ts.forEach((id) => clearTimeout(id)); ts.clear(); },
    };
    S.onLeave(b.clear);
    return b;
  }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('dulcimer-style')) return;
    const st = document.createElement('style'); st.id = 'dulcimer-style';
    st.textContent = `
.dulcimer-board { padding: 12px 10px 10px; }
.dulcimer-wood { display: inline-block; min-width: 100%; background: linear-gradient(180deg, #a8743a, #8c5a28 60%, #744a20); border-radius: 10px 30px 30px 10px; padding: 8px 12px 8px 6px; box-shadow: inset 0 0 0 2px #5b3815; }
.dulcimer-grid { display: grid; grid-template-columns: 74px repeat(${NF}, 46px); gap: 0; user-select: none; -webkit-user-select: none; }
.dulcimer-fh { text-align: center; font: 700 .78rem var(--font-body); color: #f3dfb8; padding: 2px 0 6px; font-variant-numeric: tabular-nums; }
.dulcimer-fh.dulcimer-dot::after { content: ""; display: block; width: 6px; height: 6px; margin: 3px auto 0; border-radius: 50%; background: #f3dfb8; }
.dulcimer-sl { display: flex; flex-direction: column; justify-content: center; font-size: .72rem; font-weight: 700; color: #f3dfb8; padding-right: 6px; line-height: 1.2; }
.dulcimer-sl small { font-weight: 500; opacity: .85; font-size: .68rem; }
.dulcimer-cell { position: relative; height: 44px; min-width: 0; padding: 0; border: 0; border-left: 3px solid #d7d1c2; background: transparent; color: #fff4dc; font: 600 .7rem var(--font-body); cursor: pointer; display: flex; align-items: center; justify-content: center; letter-spacing: -.02em; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.dulcimer-cell:first-of-type { border-left-color: #f1eee6; }
.dulcimer-cell::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: var(--dw, 2px); margin-top: calc(var(--dw, 2px) / -2); background: linear-gradient(#f4f1e8, #9c9a90); pointer-events: none; }
.dulcimer-cell span { position: relative; z-index: 1; padding: 1px 4px; border-radius: 8px; background: rgba(60,35,10,.55); }
.dulcimer-cell:hover span { background: rgba(60,35,10,.8); }
.dulcimer-cell:focus-visible { outline: 2px solid #ffd27a; outline-offset: -2px; z-index: 2; }
.dulcimer-cell.dulcimer-cur span { background: #e0a443; color: #1d1305; }
.dulcimer-cell.dulcimer-lit span { background: #ffd27a; color: #1d1305; box-shadow: 0 0 0 2px #fff3d6, 0 0 12px 2px rgba(255,200,90,.9); }
.dulcimer-cell.dulcimer-ok span { background: #5fc391; color: #08210f; }
.dulcimer-cell.dulcimer-no span { background: #ef7d70; color: #2a0804; }
.dulcimer-cell.dulcimer-hit::before { animation: dulcimer-vib .35s ease-out; }
@keyframes dulcimer-vib { 0% { transform: translateY(-2px) scaleY(2.2); filter: brightness(1.6); } 40% { transform: translateY(1px); } 100% { transform: none; filter: none; } }
.dulcimer-read { min-height: 1.5em; font-weight: 600; margin: 8px 2px 0; }
.dulcimer-ctl { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; margin-top: 10px; }
.dulcimer-ctl .btn, .dulcimer-btn { min-height: 40px; }
.dulcimer-check { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; font-weight: 600; font-size: .92rem; cursor: pointer; }
.dulcimer-check input { width: 18px; height: 18px; accent-color: #e0a443; }
.dulcimer-tab { display: flex; flex-wrap: wrap; gap: 10px 0; align-items: flex-end; }
.dulcimer-bar { display: flex; gap: 2px; padding: 0 8px; border-right: 2px solid var(--line); }
.dulcimer-bar:last-child { border-right: 4px double var(--line); }
.dulcimer-tn { display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 30px; padding: 4px 3px; border-radius: 6px; border: 2px solid transparent; }
.dulcimer-tn b { font: 800 1.15rem var(--font-display); font-variant-numeric: tabular-nums; }
.dulcimer-tn small { font-size: .62rem; font-weight: 700; color: var(--muted); line-height: 1.2; }
.dulcimer-tn.dulcimer-long { min-width: 46px; }
.dulcimer-tn.dulcimer-long::after { content: "—"; color: var(--muted); font-size: .8rem; line-height: .8; }
.dulcimer-tn.dulcimer-cur { background: var(--brass-soft); border-color: var(--brass); }
.dulcimer-tn.dulcimer-done { opacity: .45; }
.dulcimer-prompt { font: 800 2.2rem var(--font-display); color: #e0a443; min-height: 1.3em; }
.dulcimer-score { display: flex; gap: 18px; flex-wrap: wrap; font-weight: 600; }
.dulcimer-opts { display: flex; flex-wrap: wrap; gap: 8px; }
.dulcimer-opts .btn { min-width: 64px; min-height: 44px; }
.dulcimer-pat { display: flex; gap: 4px; }
.dulcimer-pat i { flex: 1 1 0; min-width: 0; text-align: center; font: 700 1.1rem var(--font-display); font-style: normal; padding: 8px 0; border: 2px solid var(--stage-line, #3a4a45); border-radius: 8px; opacity: .85; }
.dulcimer-pat i.on { background: #e0a443; border-color: #e0a443; color: #1d1305; opacity: 1; }
.dulcimer-ch { display: flex; flex-wrap: wrap; gap: 8px; }
.dulcimer-ch .btn { min-width: 68px; min-height: 44px; }
.dulcimer-range { width: min(260px, 100%); accent-color: #e0a443; }
.dulcimer-tbl td, .dulcimer-tbl th { text-align: center; }
.dulcimer-tbl td:first-child, .dulcimer-tbl th:first-child { text-align: left; }
`;
    document.head.append(st);
  }

  /* ---------- gradul (board) ---------- */
  function makeBoard(o) {
    o = o || {}; css();
    const b = { tuning: o.tuning || 'DAA', noter: o.noter == null ? 3 : o.noter, drone: false, onPick: null, locked: false, el: null };
    const cells = [[], [], []];
    const grid = h('div.dulcimer-grid', { role: 'group', 'aria-label': 'Griful dulcimerului cu trei coarde și lunete diatonice' });
    const nm = [[], [], []];
    grid.append(h('div'));
    FRETS.forEach((f) => grid.append(h('div.dulcimer-fh' + (DOTS.includes(f.lab) ? '.dulcimer-dot' : ''), f.lab)));
    const labs = [];
    STRN.forEach((n, si) => {
      const sl = h('div.dulcimer-sl', n, h('small'));
      labs.push(sl.querySelector('small')); grid.append(sl);
      FRETS.forEach((f, fi) => {
        const span = h('span');
        const c = h('button.dulcimer-cell', { type: 'button', style: { '--dw': [2, 3, 4][si] + 'px' }, onpointerdown: (e) => { e.preventDefault(); c.focus({ preventScroll: true }); b.pick(si, fi); }, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.pick(si, fi); } } }, span);
        cells[si][fi] = c; nm[si][fi] = span; grid.append(c);
      });
    });
    const read = h('div.dulcimer-read', { 'aria-live': 'polite' });
    b.read = read;
    const re = (c, k) => { c.classList.remove(k); void c.offsetWidth; c.classList.add(k); };
    b.refresh = () => {
      STRN.forEach((n, si) => {
        labs[si].textContent = full(TUN[b.tuning].open[si]);
        FRETS.forEach((f, fi) => {
          const m = midiAt(b.tuning, si, fi);
          nm[si][fi].textContent = M.ro(m);
          cells[si][fi].setAttribute('aria-label', 'Coarda ' + n.toLowerCase() + ', lunetă ' + f.lab + ': ' + full(m));
        });
      });
      cells[0].forEach((c, fi) => c.classList.toggle('dulcimer-cur', fi === b.noter));
    };
    b.setTuning = (t) => { b.tuning = t; b.refresh(); };
    b.setNoter = (fi) => { b.noter = fi; cells[0].forEach((c, i) => c.classList.toggle('dulcimer-cur', i === fi)); };
    b.anim = (si, fi) => re(cells[si][fi], 'dulcimer-hit');
    b.light = (list) => cells.forEach((row, si) => row.forEach((c, fi) => c.classList.toggle('dulcimer-lit', !!list && list.some((x) => x[0] === si && x[1] === fi))));
    b.flash = (si, fi, ok) => re(cells[si][fi], ok ? 'dulcimer-ok' : 'dulcimer-no');
    b.say = (txt) => { read.textContent = txt; };
    b.play = (si, fi, when, gain) => { sound(midiAt(b.tuning, si, fi), when, gain); if (!when) b.anim(si, fi); };
    b.strum = (dir, frets, when, gain) => {
      frets = frets || [b.noter, 0, 0];
      strumSound(b.tuning, frets, dir, when, gain);
      if (!when) frets.forEach((f, si) => { if (f != null) b.anim(si, f); });
    };
    b.pick = (si, fi) => {
      if (b.locked) return;
      b.play(si, fi);
      if (si === 0) { b.setNoter(fi); if (b.drone) dronesSound(b.tuning, A.now() + 0.01, 0.22); }
      const m = midiAt(b.tuning, si, fi);
      b.say('Coarda ' + STRN[si].toLowerCase() + ', lunetă ' + FRETS[fi].lab + ' = ' + full(m));
      if (b.onPick) b.onPick(si, fi, m);
    };
    const wood = h('div.dulcimer-wood', grid);
    b.el = h('div.stage.dulcimer-board', h('div.scroll-x', wood), read);
    b.refresh();
    return b;
  }

  // Drone continuu (sunet ținut) — oprit la plecare
  function makeDroneToggle(getT) {
    let hs = null;
    const stop = () => { if (hs) { hs.forEach((x) => x.stop()); hs = null; } btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('on'); };
    const btn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (hs) { stop(); return; }
      const t = getT();
      hs = [TUN[t].open[2], TUN[t].open[1]].map((m, i) => A.tone(M.freq(m), { type: 'triangle', dur: null, gain: i ? 0.05 : 0.08, attack: 0.5, cutoff: 1400 }));
      btn.setAttribute('aria-pressed', 'true'); btn.classList.add('on');
    } }, 'Drone continuu');
    S.onLeave(stop);
    btn.stopDrone = stop;
    return btn;
  }

  const strumBtns = (b) => [
    h('button.btn.primary', { type: 'button', onclick: () => b.strum('D') }, 'Strum jos'),
    h('button.btn', { type: 'button', onclick: () => b.strum('U') }, 'Strum sus'),
  ];

  /* ---------- piese (D major; note reale, durate în bătăi) ---------- */
  const P = (s) => s.split(' ').map((x) => { const [n, d] = x.split('/'); return [n, d ? Number(d) : 1]; });
  const PIECES = [
    { id: 'twinkle', name: 'Ah! vous dirai-je, maman (Twinkle, twinkle)', info: 'Melodie tradițională franceză, domeniu public. Doar coarda melodică.', notes: P('D4 D4 A4 A4 B4 B4 A4/2 G4 G4 F#4 F#4 E4 E4 D4/2 A4 A4 G4 G4 F#4 F#4 E4/2 A4 A4 G4 G4 F#4 F#4 E4/2 D4 D4 A4 A4 B4 B4 A4/2 G4 G4 F#4 F#4 E4 E4 D4/2') },
    { id: 'clair', name: 'Au clair de la lune', info: 'Cântec tradițional francez, domeniu public. Patru măsuri, ritm simplu.', notes: P('D4 D4 D4 E4 F#4/2 E4/2 D4 F#4 E4 E4 D4/4') },
    { id: 'mary', name: 'Mary Had a Little Lamb', info: 'Cântec pentru copii, domeniu public; doar trei-patru lunete diferite.', notes: P('F#4 E4 D4 E4 F#4 F#4 F#4/2 E4 E4 E4/2 F#4 A4 A4/2 F#4 E4 D4 E4 F#4 F#4 F#4 F#4 E4 E4 F#4 E4 D4/4') },
    { id: 'ode', name: 'Oda bucuriei (Beethoven, temă)', info: 'Tema din Simfonia a IX-a, transpusă în Re major. Domeniu public.', notes: P('F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4/1.5 E4/0.5 E4/2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4/1.5 D4/0.5 D4/2') },
    { id: 'drona', name: 'Mică baladă cu drone (motiv original)', info: 'Motiv ORIGINAL scris pentru acest curs, în stil modal: coarda deschisă răsună sub melodie.', notes: P('D4 F#4 A4 F#4 G4 E4 A4/2 B4 A4 F#4 G4 F#4 E4 D4/2 A4 B4 C#5 B4 A4 F#4 E4/2 D4 F#4 E4 D4 D4/4') },
  ];
  const mid = (n) => M.midi(n);

  // Interfață de piesă: ascultă / exersează pas cu pas. o: {list, tuningFixed?, tuningSel?}
  function pieceUI(root, o) {
    css();
    const T = bag();
    const board = makeBoard({ tuning: o.tuning || 'DAA', noter: 3 });
    const st = { piece: o.list[0], bpm: 80, running: false, idx: 0, practice: false };
    const tabEl = h('div.dulcimer-tab', { 'aria-label': 'Tabulatură: numere de lunete pe coarda melodică' });
    const msg = h('p.small.muted', { 'aria-live': 'polite' });
    let tns = [];
    const sel = o.list.length > 1 ? h('select.input', { 'aria-label': 'Alege piesa', onchange: () => { st.piece = o.list.find((p) => p.id === sel.value); stopAll(); build(); } }, ...o.list.map((p) => h('option', { value: p.id }, p.name))) : null;
    const bpmV = h('span.num', '80');
    const rng = h('input.dulcimer-range', { type: 'range', min: 40, max: 140, value: 80, 'aria-label': 'Tempo', oninput: () => { st.bpm = Number(rng.value); bpmV.textContent = rng.value; } });
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (st.running ? stopAll() : listen()) }, 'Ascultă');
    const prBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (st.practice) { stopAll(); } else practice(); } }, 'Exersează pas cu pas');
    function fretFor(n) { return fretOf(board.tuning, mid(n)); }
    function build() {
      tabEl.textContent = ''; tns = [];
      let acc = 0, bar = null;
      st.piece.notes.forEach(([n, d], i) => {
        if (!bar || acc >= 4 - 1e-6) { bar = h('div.dulcimer-bar'); tabEl.append(bar); acc = 0; }
        const f = fretFor(n);
        const c = h('div.dulcimer-tn' + (d >= 2 ? '.dulcimer-long' : ''), h('b', f >= 0 ? FRETS[f].lab : '?'), h('small', M.ro(mid(n))));
        tns[i] = c; bar.append(c); acc += d;
      });
      msg.textContent = st.piece.info;
      board.light(null); board.say('');
    }
    function mark(i) { tns.forEach((c, k) => { c.classList.toggle('dulcimer-cur', k === i); c.classList.toggle('dulcimer-done', i != null && k < i); }); }
    function stopAll() {
      T.clear(); st.running = false; st.practice = false; board.locked = false; board.onPick = null;
      playBtn.textContent = 'Ascultă'; prBtn.setAttribute('aria-pressed', 'false'); prBtn.classList.remove('on');
      mark(null); board.light(null);
    }
    function listen() {
      stopAll(); st.running = true; playBtn.textContent = 'Oprește';
      const spb = 60 / st.bpm, t0 = A.now() + 0.15; let beat = 0;
      st.piece.notes.forEach(([n, d], i) => {
        const t = t0 + beat * spb, f = fretFor(n);
        if (Math.abs(beat % 4) < 1e-6) dronesSound(board.tuning, t, 0.2);
        if (f >= 0) sound(mid(n), t, 0.85);
        T.after(150 + beat * spb * 1000, () => { mark(i); if (f >= 0) { board.setNoter(f); board.anim(0, f); board.light([[0, f]]); } });
        beat += d;
      });
      T.after(150 + beat * spb * 1000, () => { stopAll(); msg.textContent = 'Gata. Încearcă acum pas cu pas, apoi cu tempo mai mare.'; });
    }
    function practice() {
      stopAll(); st.practice = true; st.idx = 0; prBtn.setAttribute('aria-pressed', 'true'); prBtn.classList.add('on');
      const show = () => {
        if (st.idx >= st.piece.notes.length) { stopAll(); msg.textContent = 'Bravo, ai cântat toată piesa! Mărește tempoul la „Ascultă” și cântă împreună cu el.'; return; }
        mark(st.idx); const f = fretFor(st.piece.notes[st.idx][0]); board.light(f >= 0 ? [[0, f]] : null);
        msg.textContent = 'Apasă lumina de pe coarda melodică (nota ' + full(mid(st.piece.notes[st.idx][0])) + '). Pasul ' + (st.idx + 1) + ' din ' + st.piece.notes.length + '.';
      };
      board.onPick = (si, fi, m) => {
        if (!st.practice) return;
        const want = mid(st.piece.notes[st.idx][0]);
        if (si === 0 && m === want) { board.flash(si, fi, true); st.idx++; show(); }
        else board.flash(si, fi, false);
      };
      show();
    }
    S.onLeave(stopAll);
    root.append(h('div.col',
      sel ? h('div.row', h('label.field', 'Piesa', sel)) : h('p', h('b', st.piece.name)),
      msg, h('div.scroll-x', tabEl),
      h('div.row', playBtn, prBtn, h('label.field', 'Tempo: ', bpmV, ' bătăi/min', rng)),
      board.el));
    return { board, rebuild(t) { stopAll(); board.setTuning(t); build(); }, stop: stopAll, build, init() { build(); } , get state() { return st; } };
  }
  function pieceDemo(id, o) {
    return (el) => { const pu = pieceUI(el, Object.assign({ list: PIECES.filter((p) => p.id === id) }, o || {})); pu.init(); };
  }

  /* ---------- demo-uri pentru lecții ---------- */
  function demoStrings(el) {
    const b = makeBoard({ tuning: 'DAA' });
    el.append(h('div.col', b.el,
      h('div.dulcimer-ctl', ...strumBtns(b)),
      h('p.small.muted', 'Atinge o coardă deschisă (coloana 0) ca să o auzi. Rândurile de sus în jos: melodică, mijlocie, bas. Atinge orice lunetă ca să vezi nota.')));
  }
  function demoTuning(el) {
    css();
    let det = 0;
    const lab = h('span.num', '0 cenți');
    const rng = h('input.dulcimer-range', { type: 'range', min: -40, max: 40, value: 0, 'aria-label': 'Dezacordare coardă melodică în cenți', oninput: () => { det = Number(rng.value); lab.textContent = (det > 0 ? '+' : '') + det + ' cenți'; } });
    const open = (si) => h('button.btn', { type: 'button', onclick: () => sound(TUN.DAA.open[si], 0, 0.9) }, STRN[si] + ' ' + M.name(TUN.DAA.open[si], false));
    const hz = (m, c) => M.freq(m) * Math.pow(2, c / 1200);
    el.append(h('div.stage.dulcimer-board.col',
      h('div.dulcimer-ctl', open(2), open(1), open(0),
        h('button.btn.primary', { type: 'button', onclick: () => strumSound('DAA', [0, 0, 0], 'D') }, 'Strum acord deschis')),
      h('p.small.muted', 'Acordul deschis DAA sună ca un acord de cvintă (Re–La). Mai jos auzi „bătaia” dintre două coarde aproape unison.'),
      h('div.dulcimer-ctl',
        h('label.field', 'Coarda melodică dezacordată: ', lab, rng),
        h('button.btn.primary', { type: 'button', onclick: () => {
          const t = A.now() + 0.05;
          A.tone(hz(TUN.DAA.open[1], 0), { type: 'triangle', when: t, dur: 3.2, gain: 0.12, release: 0.3 });
          A.tone(hz(TUN.DAA.open[0], det), { type: 'triangle', when: t, dur: 3.2, gain: 0.12, release: 0.3 });
        } }, 'Ascultă mijlocie + melodică'))));
  }
  function demoFrets(el) {
    const b = makeBoard({ tuning: 'DAA' }), T = bag();
    const seq = [3, 4, 5, 6, 8, 9, 10, 11].map((x) => x); // indici: lunetele 3,4,5,6,7,8,9,10 (fără 6½)
    const idxs = [3, 4, 5, 6, 8, 9, 10, 11];
    el.append(h('div.col', b.el, h('div.dulcimer-ctl',
      h('button.btn.primary', { type: 'button', onclick: () => {
        T.clear(); const t0 = A.now() + 0.05;
        idxs.forEach((fi, k) => { sound(midiAt('DAA', 0, fi), t0 + k * 0.45, 0.85); T.after(50 + k * 450, () => { b.setNoter(fi); b.anim(0, fi); b.say('Lunetă ' + FRETS[fi].lab + ' = ' + full(midiAt('DAA', 0, fi))); }); });
      } }, 'Gama Re major (lunetele 3–10)'),
      h('button.btn', { type: 'button', onclick: () => { T.clear(); const t0 = A.now() + 0.05; FRETS.forEach((f, fi) => { sound(midiAt('DAA', 0, fi), t0 + fi * 0.3, 0.8); T.after(50 + fi * 300, () => { b.setNoter(fi); b.anim(0, fi); b.say('Lunetă ' + f.lab + ' = ' + full(midiAt('DAA', 0, fi))); }); }); } }, 'Toate lunetele, inclusiv 6½')),
      h('p.small.muted', 'Observă că de la 6 la 6½ la 7 sunt semitonuri. Luneta 6½ este cea „adăugată”.')));
    void seq;
  }
  function demoNoter(el) {
    const b = makeBoard({ tuning: 'DAA', noter: 3 });
    const sel = h('select.input', { 'aria-label': 'Alege lunetă', onchange: () => { b.setNoter(Number(sel.value)); b.say('Noterul pe lunetă ' + FRETS[b.noter].lab + ' = ' + full(midiAt('DAA', 0, b.noter))); } },
      ...FRETS.map((f, i) => h('option', { value: i }, 'Lunetă ' + f.lab)));
    sel.value = '3';
    b.drone = true;
    el.append(h('div.col', b.el, h('div.dulcimer-ctl', h('label.field', 'Poziția noterului', sel),
      h('button.btn.primary', { type: 'button', onclick: () => b.pick(0, b.noter) }, 'Ciupește melodia'),
      ...strumBtns(b)),
      h('p.small.muted', 'Drone-urile (mijlocie și bas) sună „deschise” de fiecare dată când ciupești melodia. Noterul apasă DOAR coarda melodică.')));
  }
  function demoRhythm(el) {
    css();
    const PAT = {
      'Jos pe pătrimi': ['D', '-', 'D', '-', 'D', '-', 'D', '-'],
      'Jos–Sus continuu': ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
      'Jos, jos–sus (cântec popular)': ['D', '-', 'D', 'U', 'D', '-', 'D', 'U'],
    };
    let cur = Object.keys(PAT)[2], fret = 3;
    const b = makeBoard({ tuning: 'DAA', noter: 3 });
    const pat = h('div.dulcimer-pat', { 'aria-label': 'Model de strum pe optimi' });
    const draw = () => { pat.textContent = ''; PAT[cur].forEach((x) => pat.append(h('i', x === 'D' ? 'Jos' : x === 'U' ? 'Sus' : '·'))); };
    const sel = h('select.input', { 'aria-label': 'Model de strum', onchange: () => { cur = sel.value; draw(); } }, ...Object.keys(PAT).map((k) => h('option', k)));
    sel.value = cur; draw();
    const fsel = h('select.input', { 'aria-label': 'Lunetă pentru melodie', onchange: () => { fret = Number(fsel.value); b.setNoter(fret); } }, ...[0, 3, 4, 5, 6, 8].map((i) => h('option', { value: i }, 'Lunetă ' + FRETS[i].lab)));
    fsel.value = '3';
    const bpmV = h('span.num', '80');
    const rng = h('input.dulcimer-range', { type: 'range', min: 50, max: 130, value: 80, 'aria-label': 'Tempo', oninput: () => { m.bpm = Number(rng.value); bpmV.textContent = rng.value; } });
    const m = S.metronome({ bpm: 80, steps: 8, stepsPerBeat: 2, click: true,
      onSchedule(step, t) { const x = PAT[cur][step]; if (x === 'D') b.strum('D', [fret, 0, 0], t, 0.6); else if (x === 'U') b.strum('U', [fret, 0, 0], t, 0.4); },
      onStep(step) { [...pat.children].forEach((c, i) => c.classList.toggle('on', i === step)); },
      onStop() { [...pat.children].forEach((c) => c.classList.remove('on')); go.textContent = 'Pornește'; } });
    const go = h('button.btn.primary', { type: 'button', onclick: () => { const on = m.toggle(); go.textContent = on ? 'Oprește' : 'Pornește'; } }, 'Pornește');
    el.append(h('div.stage.dulcimer-board.col', pat,
      h('div.dulcimer-ctl', h('label.field', 'Model', sel), h('label.field', 'Lunetă', fsel), h('label.field', 'Tempo: ', bpmV, ' bătăi/min', rng), go),
      h('p.small.muted', 'Câte două optimi pe bătaie: 1 și 2 și 3 și 4 și. „Jos” trece pana dinspre bas spre melodie, „sus” invers.')));
    void b;
  }
  const MODES = [
    ['Ionic (major)', 'Re', 3, 'luminos, „do major”-ul clasic, de pildă „Oda bucuriei”'],
    ['Dorian', 'Mi', 4, 'minor cu o nuanță deschisă, des întâlnit în baladele vechi'],
    ['Frigic', 'Fa♯', 5, 'întunecat, cu un aer exotic'],
    ['Lidian', 'Sol', 6, 'major „plutitor”'],
    ['Mixolidic', 'La', 0, 'major cu septima mică; chiar coarda deschisă, adică „acasă” pe dulcimer'],
    ['Eolic (minor natural)', 'Si', 1, 'minor natural'],
    ['Locrian', 'Do♯', 2, 'rar folosit; instabil'],
  ];
  function modeFrets(start) {
    // 8 trepte din gama diatonică de Re major pornind de la lunetă (începe de la coarda deschisă La = fretul 0, dar gama e aceeași pe tot griful)
    const dia = [0, 2, 4, 5, 7, 9, 10, 12, 14, 16, 17, 19]; // semitonuri pe coarda La, fără 6½
    const res = [], base = dia.indexOf(FRETS[start].s);
    for (let i = 0; i < 8; i++) res.push(dia[base + i]);
    return res.filter((x) => x != null);
  }
  function demoModes(el) {
    const b = makeBoard({ tuning: 'DAA' }), T = bag();
    const sels = MODES.map((m) => h('button.btn', { type: 'button', onclick: () => {
      T.clear(); const sem = modeFrets(m[2]), t0 = A.now() + 0.05; dronesSound('DAA', t0, 0.25);
      sem.forEach((s, k) => { const fi = FRETS.findIndex((f) => f.s === s); sound(TUN.DAA.open[0] + s, t0 + 0.3 + k * 0.4, 0.8); T.after(300 + k * 400, () => { b.setNoter(fi); b.anim(0, fi); b.say(m[0] + ': lunetă ' + FRETS[fi].lab + ' = ' + full(TUN.DAA.open[0] + s)); }); });
    } }, m[0]));
    el.append(h('div.col', b.el, h('div.dulcimer-ctl', ...sels),
      h('p.small.muted', 'Toate modurile folosesc aceleași note ca Re major (La, Si, Do♯, Re, Mi, Fa♯, Sol), doar începi de pe altă lunetă. Scara afișată de la lunetă la octava ei, pe coarda melodică DAA.')));
  }
  const CHORDS = [
    ['Re5', [0, 0, 0], 'fără terță, sunet gol'], ['Re', [5, 0, 0], ''], ['Sol', [3, 1, 3], ''], ['La', [4, 2, 4], ''],
    ['Si minor', [5, 3, 5], ''], ['Mi minor', [1, 6, 1], ''], ['Fa♯ minor', [2, 0, 2], ''],
  ];
  function chordInfo(c) { return c[1].map((f, si) => midiAt('DAA', si, f)); }
  function demoChords(el) {
    const b = makeBoard({ tuning: 'DAA' });
    const info = h('p.small');
    const btns = CHORDS.map((c) => h('button.btn', { type: 'button', onclick: () => {
      b.strum('D', c[1]); b.light(c[1].map((f, si) => [si, f]));
      info.textContent = c[0] + ': melodică ' + FRETS[c[1][0]].lab + ', mijlocie ' + FRETS[c[1][1]].lab + ', bas ' + FRETS[c[1][2]].lab + ' → ' + chordInfo(c).slice().reverse().map(full).join(' – ') + (c[2] ? ' (' + c[2] + ')' : '');
    } }, c[0]));
    el.append(h('div.col', b.el, h('div.dulcimer-ch', ...btns), info,
      h('p.small.muted', 'Simplificare: pe un dulcimer real aceste forme se apasă cu degetele (sau cu un „barré” mic) pe mai multe coarde. Poți începe însă fără ele, cu stilul drone.')));
  }
  function demoOrn(el) {
    const b = makeBoard({ tuning: 'DAA' });
    const play = (a, c, how) => () => {
      const t = A.now() + 0.03;
      sound(midiAt('DAA', 0, a), t, 0.9);
      if (how === 'hammer') sound(midiAt('DAA', 0, c), t + 0.17, 0.4, 0.3);
      else if (how === 'pull') sound(midiAt('DAA', 0, c), t + 0.17, 0.35, 0.3);
      else { const n = 4; for (let k = 1; k <= n; k++) sound(midiAt('DAA', 0, a) + (FRETS[c].s - FRETS[a].s) * k / n, t + 0.05 * k, 0.2, 0.25); sound(midiAt('DAA', 0, c), t + 0.25, 0.6, 0.3); }
      b.anim(0, a); setTimeout(() => b.anim(0, c), 170); b.setNoter(c);
    };
    el.append(h('div.col', b.el, h('div.dulcimer-ctl',
      h('button.btn.primary', { type: 'button', onclick: play(3, 4, 'hammer') }, 'Ciocănit: 3 → 4'),
      h('button.btn.primary', { type: 'button', onclick: play(4, 3, 'pull') }, 'Tras: 4 → 3'),
      h('button.btn.primary', { type: 'button', onclick: play(3, 8, 'slide') }, 'Alunecare: 3 → 7')),
      h('p.small.muted', 'Demonstrațiile sunt aproximări: a doua notă sună mai încet și mai moale, ca atunci când lovești coarda cu noterul (ciocănit) sau o tragi lateral (tras), fără o nouă ciupitură.')));
  }
  function demoDaily(el) {
    css();
    const steps = [['Acordaj și drone', 1], ['Gama Re major lent', 2], ['Strum pe un model de ritm', 3], ['O piesă', 4]];
    const key = 'dulcimer.daily', done = S.store.get(key, {});
    const boxes = steps.map((s) => { const cb = h('input', { type: 'checkbox', checked: !!done[s[1]], onchange: () => { done[s[1]] = cb.checked; S.store.set(key, done); } }); return h('label.dulcimer-check', cb, s[0]); });
    el.append(h('div.card.col', h('b', 'Rutină de 15 minute'), ...boxes, h('p.small.muted', 'Bifele se salvează pe acest dispozitiv.')));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    {
      id: 'instrument', title: 'Cum arată dulcimerul și cum îl ții', level: 1, minutes: 6, demo: demoStrings,
      html: `<p>Dulcimerul de munte (apalașian) este un instrument cu coarde, alungit, cu o cutie de rezonanță și cu <b>lunete fixe</b> (bare mici) pe grif. Are de obicei <b>trei sau patru coarde</b>, adesea cu coarda melodică dublată, și se cântă de obicei cu instrumentul așezat <b>pe genunchi</b> sau pe o masă, cu mâna dreaptă care ciupește sau strumează și cu mâna stângă care apasă coarda melodică.</p>
<p>Spre deosebire de chitară, lunetele sunt <b>diatonice</b>: ele dau o gamă majoră, nu toate semitonurile. De aceea e greu să „cânți greșit” într-o piesă simplă.</p>
<ul><li><b>Coarda melodică</b> – cea mai apropiată de tine; o apeși cu noterul sau cu degetele.</li><li><b>Coarda mijlocie</b> și <b>coarda bas</b> – coarde <i>drone</i>: rămân deschise și sună continuu sub melodie.</li><li><b>Penă (pană)</b> – cu ea strumezi; <b>noter</b> – o bucată de lemn sau un băț cu care aluneci pe coarda melodică.</li></ul>
<p class="note">Povestea exactă a apariției instrumentului este discutată; ce contează aici este felul în care îl cântăm azi.</p>`,
    },
    {
      id: 'acordaj', title: 'Acordajul DAA (Re–La–La)', level: 1, minutes: 8, demo: demoTuning,
      html: `<p>Cel mai răspândit acordaj pentru început este <b>DAA</b>: coarda bas la <b>Re3 (D)</b>, coarda mijlocie la <b>La3 (A)</b>, coarda melodică la <b>La3 (A)</b>. Dacă melodica e dublată, ambele sunt la La.</p>
<p>Deschis, instrumentul sună ca un acord de cvintă (Re–La). Un alt acordaj des folosit este <b>DAd</b>, unde melodica este Re4, o octavă peste bas.</p>
<ul><li>Acordează întâi coarda bas la Re, apoi mijlocia la La.</li><li>Acordează melodica cu mijlocia: la unison cu ea (DAA) sau cu Re-ul de la bas, o octavă mai sus (DAd).</li><li>Când două coarde nu sunt perfect la unison auzi o „bătaie” lentă: cu cât e mai rapidă, cu atât sunt mai departe.</li></ul>
<p>Folosește un acordor (aplicație sau aparat) sau un diapazon de La 440 Hz. În demo poți auzi cum sună o coardă ușor dezacordată față de cealaltă.</p>`,
    },
    {
      id: 'lunete', title: 'Lunetele diatonice și gama Re major', level: 1, minutes: 8, demo: demoFrets,
      html: `<p>Lunetele sunt numerotate 0 (coarda liberă), 1, 2, 3 … Pe un dulcimer de obicei lipsesc anumite semitonuri: lunetele sunt așezate după o <b>gamă diatonică</b>. Există și o lunetă „în plus” la <b>6½</b>, între 6 și 7.</p>
<p>Pe coarda melodică în acordaj DAA, <b>de la luneta 3</b> găsești Re major: <b>3 = Re, 4 = Mi, 5 = Fa♯, 6 = Sol, 7 = La, 8 = Si, 9 = Do♯, 10 = Re</b>. Luneta 6½ dă Sol♯ și e folosită rar (pentru piese în La major sau cromatisme).</p>
<p>Coarda deschisă (La) plus lunetele 1–2 dau Si și Do♯: toată coarda melodică conține doar note din gama Re major (cu o excepție: 6½).</p>`,
    },
    {
      id: 'noter', title: 'Noterul, penajul și mâna dreaptă', level: 1, minutes: 8, demo: demoNoter,
      html: `<p>Noterul se ține ca un creion, între degetul mare și arătător, și <b>alunecă</b> pe coarda melodică chiar în spatele lunetei (în partea dinspre cap, nu pe lunetă). Atinge ușor coarda, nu o împinge în jos; mișcările sunt mici.</p>
<p>Mâna dreaptă ține pana (sau ciupește cu degetele): <b>jos</b> trece pe toate coardele, <b>sus</b> întoarce. Reazemă încheietura relaxat pe corpul instrumentului.</p>
<ul><li>Coarda melodică este singura pe care o apeși; celelalte rămân deschise.</li><li>Alege o lunetă și ciupește doar melodica, apoi strumează toate coardele.</li><li>Ține umerii relaxați: tensiunea face sunetul aspru.</li></ul>
<p class="note">Poziția mâinii și grosimea penei se aleg cel mai bine împreună cu un profesor sau după modelul din înregistrări.</p>`,
    },
    {
      id: 'prima', title: 'Prima melodie pe coarda melodică', level: 1, minutes: 10, demo: pieceDemo('clair'),
      html: `<p>Cântăm „Au clair de la lune” (tradițional francez, domeniu public) doar pe coarda melodică, cu drone-urile lăsate să sune. În tabulatură, <b>numerele sunt lunetele</b> pe care apeși. Aici melodia este: 3 3 3 4 | 5 (lung) 4 (lung) | 3 5 4 4 | 3 (lung).</p>
<p>Apasă „Ascultă”, apoi „Exersează pas cu pas”: nota următoare luminează pe coarda melodică (rândul de sus). Începe lent; tempo-ul nu contează la început.</p>`,
    },
    {
      id: 'ritm', title: 'Strumming: jos, sus și ritmul', level: 2, minutes: 10, demo: demoRhythm,
      html: `<p>Strumming-ul înseamnă să treci cu pana peste coarde în ritm. <b>Jos</b> = pana merge dinspre bas spre melodică; <b>sus</b> = invers. Numără optimile: „1 și 2 și 3 și 4 și”.</p>
<p>Încearcă pe rând modelele din demo: întâi „jos pe pătrimi”, apoi „jos–sus” continuu, apoi „jos, jos–sus”, care are un balans foarte „folk”. Păstrează mâna mereu în mișcare, chiar și când nu lovești coardele (balans continuu).</p>
<p>Schimbă luneta melodică (0, 3, 4, 5…) fără să te oprești: strum-ul continuă, doar se schimbă nota de sus, deasupra drone-urilor.</p>`,
    },
    {
      id: 'moduri', title: 'Deschis = mixolidic: modurile pe dulcimer', level: 2, minutes: 10, demo: demoModes,
      html: `<p>Pentru că toate lunetele aparțin gamei Re major, poți începe gama de pe orice lunetă și obții altă „culoare” (un <b>mod</b>) folosind aceleași note. Pe coarda melodică DAA:</p>
<table class="prose"><thead><tr><th>Mod</th><th>Început</th><th>Lunetă de start</th></tr></thead><tbody>${MODES.map((m) => '<tr><td>' + m[0] + '</td><td>' + m[1] + '</td><td>' + FRETS[m[2]].lab + '</td></tr>').join('')}</tbody></table>
<p>Cu drone-ul pe Re și La, fiecare mod capătă un sunet distinct. Mixolidicul (coarda deschisă La) este „casa” dulcimerului: multe melodii vechi sună firesc în el. Pentru majoritatea pieselor începătorului folosești însă Re major (de la 3).</p>`,
    },
    {
      id: 'acorduri', title: 'Acorduri și acompaniament', level: 2, minutes: 12, demo: demoChords,
      html: `<p>Pe un dulcimer poți cânta și <b>acorduri</b>, apăsând mai multe coarde. În DAA, câteva forme (melodică–mijlocie–bas): <b>Re</b> = 5–0–0, <b>Sol</b> = 3–1–3, <b>La</b> = 4–2–4, <b>Si minor</b> = 5–3–5, <b>Fa♯ minor</b> = 2–0–2, <b>Mi minor</b> = 1–6–1.</p>
<p>Demoul de mai jos afișează notele fiecărui acord, calculate pe baza lunetelor. Cântă o progresie simplă (Re – Sol – La – Re) cu strum jos–sus ca să acompaniezi un cântec.</p>
<p class="note">Simplificare: aceste forme sunt scheme didactice, nu o tehnică universală; mulți dulcimeriști preferă drone-ul și melodia, fără acorduri complete.</p>`,
    },
    {
      id: 'ornamente', title: 'Ciocănit, tras și alunecare', level: 3, minutes: 10, demo: demoOrn,
      html: `<p>Pentru fraze mai fluide ai trei ornamente. În toate trei, nota a doua nu mai e ciupită din nou:</p>
<ul><li><b>Ciocănit</b> (hammer-on): ciupești nota de jos (3) apoi „ciocănești” rapid noterul pe luneta de sus (4).</li><li><b>Tras</b> (pull-off): ciupești nota de sus (4) și o tragi lateral ca să sune cea de jos (3).</li><li><b>Alunecare</b>: ciupești o notă și aluneci noterul peste lunete până la alta.</li></ul>
<p>Folosește-le rar, la capetele frazelor. Demo-ul simulează efectul cu o notă secundară mai încet: e doar o apropiere; sunetul real depinde de forța mâinii.</p>`,
    },
    {
      id: 'piese', title: 'Piese cu drone: Oda bucuriei', level: 3, minutes: 12, demo: pieceDemo('ode'),
      html: `<p>Temă din Simfonia a IX-a de Beethoven (domeniu public), transpusă în Re major pe coarda melodică. Folosește noterul și lasă drone-urile să sune.</p>
<p>Cântă mai întâi lent, apoi urmărește ritmul punctat din măsura a patra („3 4 4 3 | 3 —”). Repetă cu drone continuu din tabul „Cântă”.</p>
<p>În tabul „Piese” găsești încă patru melodii, inclusiv un motiv original scris pentru curs.</p>`,
    },
    {
      id: 'rutina', title: 'Rutina de exersat', level: 1, minutes: 5, demo: demoDaily,
      html: `<p>Un obicei scurt, zilnic, bate o sesiune lungă ocazională. Un exemplu de 15 minute:</p>
<ol><li>Acordaj și drone (2 minute).</li><li>Gama Re major lent, cu noterul (3 minute).</li><li>Un model de strum, schimbând luneta (4 minute).</li><li>O piesă din tabul „Piese” (6 minute).</li></ol>
<p>Folosește tabul „Antrenament” pentru jocuri de recunoaștere a lunetelor și a notelor.</p>`,
    },
  ];

  /* ---------- tab: Cântă ---------- */
  function tabPlay(el) {
    css();
    let tuning = S.store.get('dulcimer.tuning', 'DAA'); if (!TUN[tuning]) tuning = 'DAA';
    const b = makeBoard({ tuning, noter: tuning === 'DAA' ? 3 : 0 });
    const drn = h('input', { type: 'checkbox', onchange: () => { b.drone = drn.checked; } });
    const dronePlus = h('label.dulcimer-check', drn, 'Drone ciupit cu fiecare notă');
    const cont = makeDroneToggle(() => b.tuning);
    const sel = h('select.input', { 'aria-label': 'Acordaj', onchange: () => { b.setTuning(sel.value); S.store.set('dulcimer.tuning', sel.value); cont.stopDrone(); } },
      ...Object.keys(TUN).map((k) => h('option', { value: k }, TUN[k].label)));
    sel.value = tuning;
    // tastatură: A S D F G H J K L ; Z X C = lunetele melodice; Spațiu = strum
    const CODES = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'KeyZ', 'KeyX', 'KeyC'];
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !b.el.isConnected) return;
      const tg = e.target; if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName)) return;
      if (e.code === 'Space' && !(tg && tg.tagName === 'BUTTON')) { e.preventDefault(); b.strum('D'); return; }
      const i = CODES.indexOf(e.code); if (i < 0) return;
      e.preventDefault(); b.pick(0, i);
    };
    document.addEventListener('keydown', onKey); S.onLeave(() => document.removeEventListener('keydown', onKey));
    el.append(h('div.col',
      h('p.muted', 'Atinge o lunetă de pe oricare coardă. Marcajul auriu arată poziția noterului pe coarda melodică (rândul de sus). Taste: A S D F G H J K L ; Z X C = lunetele 0–11 (cu 6½), Spațiu = strum jos.'),
      b.el,
      h('div.dulcimer-ctl', h('label.field', 'Acordaj', sel), ...strumBtns(b).map((x) => x), cont, dronePlus)));
    const strumRow = el.querySelector('.dulcimer-ctl'); void strumRow;
    b.say('Atinge o coardă.');
  }

  /* ---------- tab: Antrenament ---------- */
  function scoreBar(key) {
    const best = h('b.num', String(S.store.get(key, 0))), score = h('b.num', '0'), round = h('b.num', '0');
    return { best, score, round, el: h('div.dulcimer-score', h('span', 'Runda: ', round), h('span', 'Scor: ', score), h('span', 'Record: ', best)) };
  }
  function gameFrame(title, intro, key, total, el, setup) {
    const sb = scoreBar(key), pr = h('div.dulcimer-prompt', { 'aria-live': 'polite' }), msg = h('p.small', { 'aria-live': 'polite' });
    const st = { n: 0, score: 0, active: false };
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => start() }, 'Începe');
    const done = () => {
      st.active = false; const prev = S.store.get(key, 0);
      if (st.score > prev) { S.store.set(key, st.score); sb.best.textContent = st.score; msg.textContent = 'Terminat! Record nou: ' + st.score + ' / ' + total + '.'; }
      else msg.textContent = 'Terminat! Ai ' + st.score + ' / ' + total + '. Recordul tău: ' + prev + '.';
      startBtn.textContent = 'Din nou'; pr.textContent = '';
    };
    const api = { st, pr, msg, sb, fin: done, total };
    function start() { st.n = 0; st.score = 0; st.active = true; sb.score.textContent = '0'; msg.textContent = ''; startBtn.textContent = 'Reia'; api.next(); }
    api.next = () => { if (st.n >= total) { done(); return; } st.n++; sb.round.textContent = st.n + ' / ' + total; setup(api, 'next'); };
    api.mark = (ok) => { if (ok) { st.score++; sb.score.textContent = st.score; } };
    const card = h('div.stage.dulcimer-board.col', h('h3', { style: { margin: 0 } }, title), h('p.small.muted', intro), sb.el, pr, msg);
    setup(api, 'init', card);
    card.append(h('div.row', startBtn));
    el.append(card);
    return api;
  }

  function tabTrain(el) {
    css();
    const T = bag();
    // Joc 1: găsește nota pe coarda melodică
    const b1 = makeBoard({ tuning: 'DAA', noter: 3 });
    let target = null;
    const g1 = gameFrame('Găsește nota', 'Ți se dă o notă; apasă luneta de pe coarda melodică (primul rând) pe care o găsești. Coarda DAA: 10 runde.', 'dulcimer.best.nota', 10, el, (api, ph, card) => {
      if (ph === 'init') { card.append(b1.el); b1.onPick = (si, fi, m) => {
        if (!api.st.active || target == null) return;
        if (si !== 0) { api.msg.textContent = 'Folosește coarda melodică (primul rând).'; return; }
        const ok = m % 12 === target % 12;
        b1.flash(0, fi, ok); api.mark(ok);
        api.msg.textContent = ok ? 'Corect!' : 'Nu. Era ' + full(target) + '; luneta ' + FRETS[fretOf('DAA', target)].lab + '.';
        target = null; T.after(900, api.next);
      }; }
      else { target = midiAt('DAA', 0, rnd([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11])); api.pr.textContent = full(target).replace(/ \(.*/, '') + ' (' + M.name(target, false) + ')'; api.msg.textContent = ''; }
    });
    void g1;
    // Joc 2: ureche
    let ear = null;
    const NOTES7 = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5'].map(mid);
    el.append(h('div.row'));
    const optsEl = h('div.dulcimer-opts');
    const g2 = gameFrame('Ureche: ce notă auzi?', 'Auzi mai întâi Re (tonica), apoi o notă din gama Re major. Alege numele ei. 10 runde.', 'dulcimer.best.ureche', 10, el, (api, ph, card) => {
      if (ph === 'init') {
        card.append(optsEl); card.append(h('div.row', h('button.btn', { type: 'button', onclick: () => { if (ear != null) hear(); } }, 'Ascultă din nou')));
        NOTES7.forEach((m) => optsEl.append(h('button.btn', { type: 'button', onclick: () => {
          if (!api.st.active || ear == null) return;
          const ok = m === ear; api.mark(ok);
          api.msg.textContent = ok ? 'Corect!' : 'Nu. Era ' + full(ear) + '.';
          sound(m, 0, 0.8); ear = null; T.after(1000, api.next);
        } }, M.ro(m))));
      } else { ear = rnd(NOTES7); api.pr.textContent = 'Ascultă…'; api.msg.textContent = ''; hear(); }
    });
    function hear() { const t = A.now() + 0.05; sound(mid('D4'), t, 0.7); sound(ear, t + 0.9, 0.9); }
    void g2;
    // Joc 3: citește tabulatura
    let seq = [], pos = 0;
    const b3 = makeBoard({ tuning: 'DAA', noter: 3 });
    gameFrame('Citește tabulatura', 'Ți se dau patru numere de lunete; apasă-le pe coarda melodică în ordine. 8 runde.', 'dulcimer.best.tab', 8, el, (api, ph, card) => {
      if (ph === 'init') { card.append(b3.el); b3.onPick = (si, fi) => {
        if (!api.st.active || !seq.length) return;
        if (si !== 0) return;
        if (fi === seq[pos]) { b3.flash(0, fi, true); pos++; if (pos >= seq.length) { api.mark(true); api.msg.textContent = 'Corect!'; seq = []; T.after(800, api.next); } }
        else { b3.flash(0, fi, false); api.msg.textContent = 'Nu: următorul număr e ' + FRETS[seq[pos]].lab + '. Reia de la început.'; pos = 0; }
      }; }
      else { seq = [0, 1, 2, 3].map(() => rnd([0, 1, 2, 3, 4, 5, 6, 8, 9, 10])); pos = 0; api.pr.textContent = seq.map((i) => FRETS[i].lab).join('  '); api.msg.textContent = ''; }
    });
    el.append(h('p.small.muted', 'Recordurile se salvează pe acest dispozitiv.'));
  }

  /* ---------- tab: Piese ---------- */
  function tabPieces(el) {
    css();
    let tuning = S.store.get('dulcimer.tuning', 'DAA'); if (!TUN[tuning]) tuning = 'DAA';
    const holder = h('div');
    const sel = h('select.input', { 'aria-label': 'Acordaj', onchange: () => { S.store.set('dulcimer.tuning', sel.value); pu.rebuild(sel.value); } },
      ...Object.keys(TUN).map((k) => h('option', { value: k }, TUN[k].label)));
    sel.value = tuning;
    el.append(h('p.muted', 'Piese din domeniul public sau originale. Numerele din tabulatură sunt lunetele de pe coarda melodică; drone-urile sună singure în fundal. Tabulatura se recalculează dacă schimbi acordajul.'),
      h('div.row', h('label.field', 'Acordaj', sel)), holder);
    const pu = pieceUI(holder, { list: PIECES, tuning });
    pu.init();
  }

  /* ---------- tab: Acorduri și game ---------- */
  function tabRef(el) {
    css();
    const b = makeBoard({ tuning: 'DAA' });
    const info = h('p.small', 'Apasă un acord ca să-l auzi și să vezi unde se apasă.');
    const btns = CHORDS.map((c) => h('button.btn', { type: 'button', onclick: () => {
      b.strum('D', c[1]); b.light(c[1].map((f, si) => [si, f]));
      info.textContent = c[0] + ' (melodică–mijlocie–bas: ' + c[1].map((f) => FRETS[f].lab).join('–') + '): ' + chordInfo(c).slice().reverse().map(full).join(' – ') + (c[2] ? ' — ' + c[2] : '');
    } }, c[0]));
    const fretRows = FRETS.map((f, i) => '<tr><td>' + f.lab + '</td><td>' + f.s + '</td><td>' + full(midiAt('DAA', 0, i)) + '</td><td>' + full(midiAt('DAd', 0, i)) + '</td></tr>').join('');
    el.append(h('div.col',
      h('div.card.col', h('h3', 'Acorduri în DAA'), h('div.dulcimer-ch', ...btns), info, b.el,
        h('p.small.muted', 'Simplificare didactică: pe instrument formele se pot apăsa diferit; verifică-le cu un profesor.')),
      h('div.card.prose', h('h3', 'Acordaje'),
        h('table.dulcimer-tbl', { html: '<thead><tr><th>Acordaj</th><th>Bas</th><th>Mijloc</th><th>Melodie</th></tr></thead><tbody><tr><td>DAA</td><td>Re3 (D3)</td><td>La3 (A3)</td><td>La3 (A3)</td></tr><tr><td>DAd</td><td>Re3 (D3)</td><td>La3 (A3)</td><td>Re4 (D4)</td></tr></tbody>' }),
        h('p.small.muted', 'Octavele sunt cele din notația științifică (La4 = 440 Hz).')),
      h('div.card.prose', h('h3', 'Lunetele și notele de pe coarda melodică'),
        h('div.scroll-x', h('table.dulcimer-tbl', { html: '<thead><tr><th>Lunetă</th><th>Semitonuri</th><th>DAA</th><th>DAd</th></tr></thead><tbody>' + fretRows + '</tbody>' })),
        h('p.small.muted', 'Lunetele 0–7 nu sunt toate la fel de folosite; 6½ e adăugarea față de gama diatonică simplă.')),
      h('div.card.prose', h('h3', 'Moduri pe coarda melodică (DAA)'),
        h('table.dulcimer-tbl', { html: '<thead><tr><th>Mod</th><th>Pornește de la</th><th>Lunetă</th></tr></thead><tbody>' + MODES.map((m) => '<tr><td>' + m[0] + '</td><td>' + m[1] + '</td><td>' + FRETS[m[2]].lab + '</td></tr>').join('') + '</tbody>' })),
      h('div.card.prose', h('h3', 'Mici dicționar'),
        h('ul', { html: '<li><b>Drone</b> – coardă deschisă care sună continuu.</li><li><b>Noter</b> – bețișor cu care apeși coarda melodică.</li><li><b>Pană</b> – obiect cu care strumezi sau ciupești.</li><li><b>Lunete diatonice</b> – lunete așezate după gama majoră.</li><li><b>Tabulatură</b> – scriere cu numere de lunete în loc de portativ.</li>' }))));
  }

  S.register({
    id: 'dulcimer',
    name: 'Dulcimer de munte',
    family: 'Coarde',
    tagline: 'Cu lunete diatonice și coarde drone, o melodie ușoară de ciupit pe genunchi.',
    intro: 'Dulcimerul apalașian are trei-patru coarde: una melodică și celelalte drone. Lunetele diatonice îl fac prietenos pentru începători.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPieces },
      { id: 'acorduri', label: 'Acorduri și game', render: tabRef },
    ],
  });
})();
