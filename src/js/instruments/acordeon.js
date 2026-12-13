/* SPDX-License-Identifier: Apache-2.0 */
/* Acordeon — clape la mâna dreaptă, bași Stradella la mâna stângă. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('acordeon-style')) {
    const st = document.createElement('style');
    st.id = 'acordeon-style';
    st.textContent = `
.acordeon-kb { position: relative; height: 150px; flex: none; user-select: none; -webkit-user-select: none; margin: 0 auto; }
.acordeon-k { position: absolute; top: 0; padding: 0; margin: 0; border: 1px solid #5d6b66; cursor: pointer; touch-action: pan-x; font: 600 11px var(--font-body); display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 3px; }
.acordeon-k.w { height: 100%; background: linear-gradient(#fbf8ef, #e6e0d0); color: #3b4744; border-radius: 0 0 6px 6px; padding-bottom: 6px; }
.acordeon-k.b { height: 60%; width: 26px; background: linear-gradient(#34403d, #0c1211); color: #c9d3cf; border-radius: 0 0 5px 5px; z-index: 2; padding-bottom: 5px; border-color: #000; }
.acordeon-k.on, .acordeon-k.hit { background: #e0a443; color: #14201e; }
.acordeon-k.hint { box-shadow: inset 0 -8px 0 #6fc3ac; }
.acordeon-k .acordeon-fing { width: 20px; height: 20px; border-radius: 50%; background: #1f5d50; color: #fff; display: grid; place-items: center; font-size: 11px; }
.acordeon-k .acordeon-key { font-size: 10px; opacity: .65; text-transform: uppercase; }
.acordeon-str { text-align: left; display: inline-flex; flex-direction: column; gap: 6px; padding: 10px 14px 10px 0; user-select: none; -webkit-user-select: none; }
.acordeon-srow { display: flex; gap: 6px; align-items: center; }
.acordeon-rlab { position: sticky; left: 0; z-index: 3; width: 74px; flex: none; align-self: stretch; display: flex; align-items: center; font: 600 11px var(--font-body); color: #9db0aa; background: var(--stage); padding-right: 4px; }
.acordeon-b { width: 44px; height: 44px; border-radius: 50%; flex: none; padding: 0; cursor: pointer; touch-action: pan-x; position: relative; font: 700 11px var(--font-body); letter-spacing: -.02em; border: 1px solid #6c7a75; background: radial-gradient(circle at 35% 28%, #fdfbf4, #cfc8b6); color: #14201e; }
.acordeon-b.ch { background: radial-gradient(circle at 35% 28%, #4a5c57, #1d2a27); color: #e9efe9; border-color: #4d5f59; }
.acordeon-b.ref { box-shadow: inset 0 0 0 3px #e0a443; }
.acordeon-b.ref::after, .acordeon-b.ref2::after { content: ""; position: absolute; left: 50%; bottom: 4px; width: 7px; height: 7px; margin-left: -3.5px; border-radius: 50%; background: #a9690a; }
.acordeon-b.ref2 { box-shadow: inset 0 0 0 2px #8d7a52; }
.acordeon-b.ref2::after { background: #8d7a52; width: 5px; height: 5px; margin-left: -2.5px; }
.acordeon-b.use { outline: 2px solid #6fc3ac; outline-offset: 1px; }
.acordeon-b.on, .acordeon-b.hit { background: #e0a443; color: #14201e; border-color: #e0a443; transform: scale(.94); }
.acordeon-b.ok { background: #5fc391; color: #0a100f; border-color: #5fc391; }
.acordeon-b.no { background: #ef7d70; color: #0a100f; border-color: #ef7d70; }
.acordeon-str.nolabels .acordeon-b span { visibility: hidden; }
.acordeon-cells { display: flex; gap: 6px; flex-wrap: wrap; }
.acordeon-cell { min-width: 46px; padding: 5px 8px; border: 1px solid var(--stage-line); border-radius: 8px; text-align: center; display: flex; flex-direction: column; line-height: 1.25; }
.acordeon-cell b { font: 800 1rem var(--font-display); }
.acordeon-cell i { font-style: normal; font-size: .8rem; color: #9db0aa; min-height: 1em; }
.acordeon-cell.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.acordeon-cell.on i { color: #14201e; }
.acordeon-ch { padding: 4px 12px; border-radius: 999px; border: 1px solid var(--stage-line); font-weight: 700; font-size: .9rem; }
.acordeon-ch.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.acordeon-strip { display: flex; gap: 4px; align-items: center; padding: 4px 0 8px; width: max-content; }
.acordeon-strip span { padding: 4px 8px; border-radius: 6px; background: #1d2b28; font: 600 .85rem var(--font-body); white-space: nowrap; }
.acordeon-strip span.on { background: #e0a443; color: #14201e; }
.acordeon-strip i { width: 1px; height: 22px; background: #4d5f59; margin: 0 3px; }
.acordeon-bel { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.acordeon-bel-box { display: flex; align-items: stretch; height: 46px; }
.acordeon-bel-end { width: 16px; background: #a9690a; border-radius: 4px; }
.acordeon-bel-pl { width: 40px; min-width: 24px; background: repeating-linear-gradient(90deg, #7c1f1f 0 5px, #2b0d0d 5px 7px, #b13a32 7px 12px, #2b0d0d 12px 14px); transition: width linear; }
.acordeon-bel-dir { font: 800 .95rem var(--font-display); min-width: 9.5em; color: #e0a443; }
.acordeon-parts svg { width: 100%; max-width: 420px; height: auto; display: block; margin: 0 auto; }
.acordeon-parts svg g { cursor: pointer; }
.acordeon-parts svg g.sel * { stroke: #e0a443; stroke-width: 3; }
.acordeon-big { min-height: 72px; min-width: 130px; font-size: 1.05rem; touch-action: manipulation; }
.acordeon-score { font: 800 1.5rem var(--font-display); }
.acordeon-check { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
.acordeon-check input { width: 20px; height: 20px; margin-top: 2px; accent-color: var(--brass); flex: none; }
.acordeon-info { min-height: 2.8em; }
.acordeon-table { border-collapse: collapse; font-size: .92rem; width: 100%; }
.acordeon-table th, .acordeon-table td { border-bottom: 1px solid var(--line); padding: 6px 10px 6px 0; text-align: left; vertical-align: top; }
`;
    document.head.append(st);
  }

  /* ---------- teoria Stradella ---------- */
  const LET = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], LPC = [0, 2, 4, 5, 7, 9, 11];
  // coloanele, în cercul cvintelor (de la bemoli spre diezi)
  const COLS = ['La♭', 'Mi♭', 'Si♭', 'Fa', 'Do', 'Sol', 'Re', 'La', 'Mi', 'Si', 'Fa♯', 'Do♯'];
  const CDO = 4;
  const ROWS = [
    { n: 'Contrabas', s: 'Contrabas' }, { n: 'Bas fundamental', s: 'Bas' }, { n: 'Acord major', s: 'Major' },
    { n: 'Acord minor', s: 'Minor' }, { n: 'Acord de septimă', s: 'Septimă' }, { n: 'Acord micșorat', s: 'Micșorat' },
  ];
  const SUF = ['', '', 'M', 'm', '7', '°'];
  // [semitonuri, trepte] față de fundamentală. Septima și micșoratul nu au cvintă pe Stradella.
  const SPELL = { 2: [[4, 2], [7, 4]], 3: [[3, 2], [7, 4]], 4: [[4, 2], [10, 6]], 5: [[3, 2], [9, 5]] };
  function parseName(n) {
    const acc = n.endsWith('♭') ? -1 : n.endsWith('♯') ? 1 : 0, li = LET.indexOf(acc ? n.slice(0, -1) : n);
    return { li, pc: (LPC[li] + acc + 12) % 12 };
  }
  function spell(root, semis, steps) {
    const r = parseName(root), li = (r.li + steps) % 7, pc = (r.pc + semis) % 12, d = ((pc - LPC[li] + 18) % 12) - 6;
    return LET[li] + (d === 0 ? '' : d === 1 ? '♯' : d === -1 ? '♭' : d === 2 ? '♯♯' : '♭♭');
  }
  const colPc = (c) => parseName(COLS[c]).pc;
  const fit = (p) => (p >= 7 ? p + 48 : p + 60); // acordurile sună într-o singură octavă: Sol3–Fa♯4
  function btnMidis(row, col) {
    const pc = colPc(col);
    if (row === 0) { const p = (pc + 4) % 12; return [36 + p, 48 + p]; }
    if (row === 1) return [36 + pc, 48 + pc];
    return [fit(pc)].concat(SPELL[row].map((iv) => fit((pc + iv[0]) % 12)));
  }
  function btnLabel(row, col) { return row === 0 ? spell(COLS[col], 4, 2) : COLS[col] + SUF[row]; }
  function btnNotes(row, col) {
    if (row === 0) return [spell(COLS[col], 4, 2)];
    if (row === 1) return [COLS[col]];
    return [COLS[col]].concat(SPELL[row].map((iv) => spell(COLS[col], iv[0], iv[1])));
  }
  function btnInfo(row, col) {
    const notes = btnNotes(row, col).join(' – ');
    if (row === 0) return 'Contrabas, coloana ' + COLS[col] + ': sună ' + notes + ' (terța mare a lui ' + COLS[col] + ').';
    if (row === 1) return 'Bas fundamental ' + notes + '.';
    return ROWS[row].n + ' ' + COLS[col] + SUF[row] + ': ' + notes + (row >= 4 ? ' (fără cvintă)' : '') + '.';
  }
  function parseCh(s) {
    const m = /^(La♭|Mi♭|Si♭|Fa♯|Do♯|Do|Re|Mi|Fa|Sol|La|Si)(m|7|°)?$/.exec(s);
    if (!m) throw new Error('Acord necunoscut: ' + s);
    return { col: COLS.indexOf(m[1]), row: m[2] === 'm' ? 3 : m[2] === '7' ? 4 : m[2] === '°' ? 5 : 2, name: s };
  }

  /* ---------- sunet: ancii + burduf ---------- */
  const REGS = {
    clarinet: { n: 'Clarinet', d: '8′ – o singură ancie', l: [['sawtooth', 1, 0, 0.9], ['square', 1, 0, 0.3]] },
    musette: { n: 'Musette', d: '8′ + 8′ ușor dezacordate', l: [['sawtooth', 1, -7, 0.7], ['square', 1, 9, 0.5]] },
    bandoneon: { n: 'Bandoneon', d: '16′ + 8′', l: [['sawtooth', 1, 0, 0.65], ['square', 0.5, 0, 0.55]] },
    oboi: { n: 'Oboi', d: '8′ + 4′', l: [['sawtooth', 1, 0, 0.7], ['sawtooth', 2, 0, 0.3]] },
    master: { n: 'Master', d: '16′ + 8′ + 8′ + 4′', l: [['sawtooth', 1, -6, 0.55], ['square', 1, 8, 0.4], ['sawtooth', 0.5, 0, 0.45], ['sawtooth', 2, 0, 0.18]] },
  };
  const LEFT = { bas: [['sawtooth', 1, 0, 0.8], ['square', 2, 5, 0.3]], acord: [['sawtooth', 1, -5, 0.7], ['square', 1, 7, 0.45]] };
  const state = { reg: S.store.get('acordeon.reg', 'musette'), vol: 0.8 };
  if (!REGS[state.reg]) state.reg = 'musette';

  function reed(midi, o) {
    o = o || {};
    const f = M.freq(midi), kind = o.kind || 'mel';
    const base = o.gain || (kind === 'bas' ? 0.17 : kind === 'acord' ? 0.06 : 0.12);
    const layers = kind === 'mel' ? REGS[state.reg].l : LEFT[kind];
    const parts = layers.map((L) => {
      const g = base * L[3];
      return { g, t: A.tone(f * L[1], { type: L[0], detune: L[2], when: o.when, dur: o.dur === undefined ? 0.4 : o.dur, gain: g * state.vol, attack: 0.025, release: 0.09, cutoff: kind === 'bas' ? 1000 : Math.min(5200, 1500 + f * L[1] * 2.5), q: 0.6 }) };
    });
    return { stop(at) { parts.forEach((p) => p.t.stop(at)); }, setVol(v) { parts.forEach((p) => p.t.setGain(p.g * v)); } };
  }
  const held = new Map();
  function holdOn(id, midis, kind) { if (held.has(id)) return; held.set(id, midis.map((m) => reed(m, { dur: null, kind }))); S.onLeave(allOff); }
  function holdOff(id) { const v = held.get(id); if (v) { v.forEach((x) => x.stop()); held.delete(id); } }
  function allOff() { [...held.keys()].forEach(holdOff); }
  function setVol(v) { state.vol = v; held.forEach((vs) => vs.forEach((x) => x.setVol(v))); }
  const kindOf = (row) => (row < 2 ? 'bas' : 'acord');
  function tapBtn(row, col, dur) { btnMidis(row, col).forEach((m) => reed(m, { dur: dur || 0.35, kind: kindOf(row) })); }

  /* ---------- componente ---------- */
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(m % 12);

  function keyboard(o) {
    const W = o.w || 40, keys = {}, down = new Set();
    let nw = 0;
    for (let m = o.lo; m <= o.hi; m++) if (!isBlack(m)) nw++;
    const el = h('div.acordeon-kb', { style: { width: nw * W + 'px' }, role: 'group', 'aria-label': 'Claviatura mâinii drepte' });
    const on = (m) => { if (down.has(m)) return; down.add(m); keys[m].classList.add('on'); (o.onDown || ((x) => holdOn('k' + x, [x], 'mel')))(m); };
    const off = (m) => { if (!down.has(m)) return; down.delete(m); keys[m].classList.remove('on'); (o.onUp || ((x) => holdOff('k' + x)))(m); };
    let wi = 0;
    for (let m = o.lo; m <= o.hi; m++) {
      const b = isBlack(m);
      const k = h('button.acordeon-k.' + (b ? 'b' : 'w'), { type: 'button', 'aria-label': M.ro(m), style: b ? { left: wi * W - 13 + 'px' } : { left: wi * W + 'px', width: W - 1 + 'px' } },
        o.fingers && o.fingers[m] && h('span.acordeon-fing', String(o.fingers[m])),
        o.hints && o.hints[m] && h('span.acordeon-key', o.hints[m]),
        !b && h('span', M.ro(m)));
      k.addEventListener('pointerdown', (e) => { e.preventDefault(); on(m); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => k.addEventListener(ev, () => off(m)));
      k.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); on(m); } });
      k.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') off(m); });
      k.addEventListener('contextmenu', (e) => e.preventDefault());
      keys[m] = k; el.append(k);
      if (!b) wi++;
    }
    return {
      el, on, off,
      mark(m, cls) { if (keys[m]) keys[m].classList.add(cls || 'hit'); },
      clear(cls) { Object.values(keys).forEach((k) => k.classList.remove(cls || 'hit')); },
    };
  }

  // Grila Stradella. o: cols [indici], rows [indici], tap(row,col) (în loc de sunet ținut), onDown(row,col)
  function stradella(o) {
    o = o || {};
    const cols = o.cols || COLS.map((_, i) => i), rows = o.rows || [0, 1, 2, 3, 4, 5], btns = {}, down = new Set();
    const el = h('div.acordeon-str', { role: 'group', 'aria-label': 'Bași Stradella' });
    const press = (r, c) => {
      const id = r + ':' + c; if (down.has(id)) return; down.add(id); btns[id].classList.add('on');
      if (o.tap) o.tap(r, c); else holdOn('s' + id, btnMidis(r, c), kindOf(r));
      if (o.onDown) o.onDown(r, c);
    };
    const release = (r, c) => { const id = r + ':' + c; if (!down.has(id)) return; down.delete(id); btns[id].classList.remove('on'); if (!o.tap) holdOff('s' + id); };
    rows.forEach((r, ri) => {
      const row = h('div.acordeon-srow', h('span.acordeon-rlab', ROWS[r].s), h('span', { style: { width: ri * 11 + 'px', flex: 'none' } }));
      cols.forEach((c) => {
        const b = h('button.acordeon-b' + (r > 1 ? '.ch' : ''), { type: 'button', 'aria-label': ROWS[r].n + ' ' + btnLabel(r, c) }, h('span', btnLabel(r, c)));
        if (r === 1 && c === CDO) b.classList.add('ref');
        if (r === 1 && (c === 0 || c === 8)) b.classList.add('ref2');
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(r, c); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => release(r, c)));
        b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(r, c); } });
        b.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') release(r, c); });
        b.addEventListener('contextmenu', (e) => e.preventDefault());
        btns[r + ':' + c] = b; row.append(b);
      });
      el.append(row);
    });
    const wrap = h('div.scroll-x', { style: { textAlign: 'center' } }, el);
    // adu Do-ul de referință în câmpul vizual pe ecrane înguste
    setTimeout(() => { const d = btns['1:' + CDO] || btns[rows[0] + ':' + CDO]; if (d && wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = d.offsetLeft - wrap.clientWidth / 2 + 10; }, 0);
    return {
      el: wrap, grid: el, press, release,
      has(r, c) { return !!btns[r + ':' + c]; },
      mark(r, c, cls) { const b = btns[r + ':' + c]; if (b) b.classList.add(cls || 'hit'); },
      clear(cls) { Object.values(btns).forEach((b) => b.classList.remove(cls || 'hit')); },
      labels(show) { el.classList.toggle('nolabels', !show); },
    };
  }

  function bellows() {
    const pl = h('div.acordeon-bel-pl'), dir = h('span.acordeon-bel-dir', 'Burduf închis');
    const el = h('div.acordeon-bel', h('div.acordeon-bel-box', { 'aria-hidden': 'true' }, h('div.acordeon-bel-end'), pl, h('div.acordeon-bel-end')), dir);
    return {
      el,
      set(frac, secs) { pl.style.transitionDuration = (secs || 0) + 's'; pl.style.width = 24 + frac * 120 + 'px'; },
      label(t) { dir.textContent = t; },
    };
  }

  function seg(options, value, onPick) {
    const box = h('div.row');
    const btns = options.map((op) => {
      const b = h('button.btn', { type: 'button', 'aria-pressed': String(op[0] === value), onclick: () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onPick(op[0]); } }, op[1]);
      return b;
    });
    btns.forEach((b) => box.append(b));
    return box;
  }

  // Transport în buclă. cfg: {bpm, spb, total, ev: [pas -> evenimente], onStep(step, evs), onStop, hands:{L,R}, min, max, label}
  function transport(cfg) {
    const playLabel = cfg.label || '▶ Ascultă';
    const hands = cfg.hands || { L: true, R: true };
    let m = null;
    const lab = h('span.num.small', cfg.bpm + ' BPM');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (m.running) m.stop(); else { m.start(); btn.textContent = '■ Oprește'; } } }, playLabel);
    const rng = h('input', { type: 'range', min: cfg.min || 40, max: cfg.max || 200, value: cfg.bpm, 'aria-label': 'Tempo', oninput: () => { m.bpm = +rng.value; lab.textContent = m.bpm + ' BPM'; } });
    m = S.metronome({
      bpm: cfg.bpm, steps: cfg.total, stepsPerBeat: cfg.spb, click: false,
      onSchedule(step, time) {
        const sd = 60 / m.bpm / m.stepsPerBeat;
        (cfg.ev[step] || []).forEach((e) => {
          if (e.t === 'R') { if (hands.R && e.midi != null) reed(e.midi, { when: time, dur: e.len * sd * 0.92, kind: 'mel' }); }
          else if (hands.L) { const k = kindOf(e.row); btnMidis(e.row, e.col).forEach((x) => reed(x, { when: time, dur: Math.max(0.09, e.len * sd * (k === 'bas' ? 0.8 : 0.55)), kind: k })); }
        });
      },
      onStep(step) { if (cfg.onStep) cfg.onStep(step, cfg.ev[step] || []); },
      onStop() { btn.textContent = playLabel; if (cfg.onStop) cfg.onStop(); },
    });
    return {
      el: h('div.row', btn, h('label.row.small', { style: { gap: '8px' } }, 'Tempo', rng), lab), m, hands,
      set(ev, total, spb, bpm) { m.stop(); cfg.ev = ev; m.steps = total; m.stepsPerBeat = spb; if (bpm) { m.bpm = bpm; rng.value = bpm; lab.textContent = bpm + ' BPM'; } },
    };
  }
  function showStep(evs, grid, kb) {
    const L = evs.filter((e) => e.t === 'L'), R = evs.filter((e) => e.t === 'R');
    if (L.length && grid) { grid.clear('hit'); L.forEach((e) => grid.mark(e.row, e.col, 'hit')); }
    if (R.length && kb) { kb.clear('hit'); R.forEach((e) => { if (e.midi != null) kb.mark(e.midi, 'hit'); }); }
  }

  /* ---------- tipare de acompaniament ---------- */
  // lovituri: [pas, ce, lungime]. B = bas fundamental, Q = basul cvintei (coloana următoare),
  // A = alternează fundamentală/cvintă de la o măsură la alta, C = acord.
  const PATS = {
    umpa: { n: '„Um-pa” 2/4', spb: 1, steps: 2, bpm: 84, counts: ['1', '2'], hits: [[0, 'A', 1], [1, 'C', 1]] },
    mars: { n: 'Marș 2/4', spb: 2, steps: 4, bpm: 100, counts: ['1', 'și', '2', 'și'], hits: [[0, 'B', 1], [1, 'C', 1], [2, 'Q', 1], [3, 'C', 1]] },
    vals: { n: 'Vals 3/4', spb: 1, steps: 3, bpm: 132, counts: ['1', '2', '3'], hits: [[0, 'A', 1], [1, 'C', 1], [2, 'C', 1]] },
    tango: { n: 'Tango 4/4', spb: 2, steps: 8, bpm: 116, counts: ['1', 'și', '2', 'și', '3', 'și', '4', 'și'], hits: [[0, 'B', 2], [2, 'C', 2], [4, 'C', 2], [6, 'C', 1], [7, 'Q', 1]] },
    hora: { n: 'Horă 6/8', spb: 3, steps: 6, bpm: 66, counts: ['1', '2', '3', '4', '5', '6'], hits: [[0, 'B', 2], [2, 'C', 1], [3, 'Q', 2], [5, 'C', 1]] },
  };
  function accEvents(pat, chords, alt) {
    const ev = [];
    let run = 0;
    chords.forEach((c, mi) => {
      run = mi > 0 && chords[mi - 1].name === c.name ? run + 1 : 0;
      const fifth = c.col + 1 < COLS.length ? c.col + 1 : c.col;
      pat.hits.forEach((hh) => {
        const s = mi * pat.steps + hh[0];
        let e;
        if (hh[1] === 'C') e = { t: 'L', row: c.row, col: c.col, len: hh[2] };
        else { const q = alt && (hh[1] === 'Q' || (hh[1] === 'A' && run % 2 === 1)); e = { t: 'L', row: 1, col: q ? fifth : c.col, len: hh[2] }; }
        (ev[s] = ev[s] || []).push(e);
      });
    });
    return ev;
  }
  const chLabel = (s) => s.replace(/m$/, ' m').replace(/°$/, ' dim');

  // Widget: tipar bas–acord în buclă pe o progresie. o: {pat, prog, alt, cols, rows, bpm, pick}
  function accomp(el, o) {
    let pat = PATS[o.pat], prog = o.prog, alt = o.alt !== false;
    const grid = stradella({ cols: o.cols, rows: o.rows });
    const cells = h('div.acordeon-cells'), chips = h('div.row');
    const tr = transport({ bpm: o.bpm || pat.bpm, spb: pat.spb, total: 1, ev: [], label: '▶ Pornește bucla',
      onStep(step, evs) {
        showStep(evs, grid);
        [...cells.children].forEach((c, i) => c.classList.toggle('on', i === step % pat.steps));
        [...chips.children].forEach((c, i) => c.classList.toggle('on', i === Math.floor(step / pat.steps)));
      },
      onStop() { grid.clear('hit'); [...cells.children].forEach((c) => c.classList.remove('on')); [...chips.children].forEach((c) => c.classList.remove('on')); } });
    function build(bpm) {
      const chords = prog.map(parseCh), ev = accEvents(pat, chords, alt);
      tr.set(ev, chords.length * pat.steps, pat.spb, bpm);
      grid.clear('use'); grid.clear('hit');
      ev.forEach((list) => list.forEach((e) => grid.mark(e.row, e.col, 'use')));
      cells.replaceChildren(...pat.counts.map((c, i) => { const hit = pat.hits.find((x) => x[0] === i); return h('div.acordeon-cell', h('b', c), h('i', hit ? (hit[1] === 'C' ? 'pa' : 'um') : '·')); }));
      chips.replaceChildren(...prog.map((p) => h('span.acordeon-ch', chLabel(p))));
    }
    const box = h('div.stage');
    if (o.pick) {
      const selP = h('select', { onchange: () => { pat = PATS[selP.value]; build(pat.bpm); } }, o.pick.pats.map((id) => h('option', { value: id }, PATS[id].n)));
      selP.value = o.pat;
      const selG = h('select', { onchange: () => { prog = o.pick.progs[+selG.value].ch; build(); } }, o.pick.progs.map((p, i) => h('option', { value: String(i) }, p.n)));
      box.append(h('div.row', h('label.field', 'Tipar', selP), h('label.field', 'Progresie', selG)));
    }
    if (o.altToggle) box.append(seg([[true, 'Bas alternativ (fundamentală–cvintă)'], [false, 'Bas simplu']], alt, (v) => { alt = v; build(); }));
    box.append(h('div.col', { style: { gap: '6px' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'O măsură: „um” = bas, „pa” = acord'), cells),
      h('div.col', { style: { gap: '6px' } }, h('span.small.muted', 'Progresia (câte o măsură pe acord):'), chips),
      grid.el, tr.el,
      h('p.small.muted', 'Butoanele cu contur verde sunt cele folosite; cel galben sună acum. Poți apăsa și tu orice buton.'));
    build();
    el.append(box);
  }

  /* ---------- piese ---------- */
  const PIECES = {
    oda: {
      title: 'Oda bucuriei', by: 'L. van Beethoven (1824), domeniu public', beats: 4, bpm: 96, phrase: 2,
      note: 'Toată melodia stă în poziția de 5 degete pe Do: degetul 1 pe Do, 5 pe Sol. Stânga: bas – acord – bas – acord.',
      mel: [['E4', 1, 3], ['E4', 1, 3], ['F4', 1, 4], ['G4', 1, 5], ['G4', 1, 5], ['F4', 1, 4], ['E4', 1, 3], ['D4', 1, 2], ['C4', 1, 1], ['C4', 1, 1], ['D4', 1, 2], ['E4', 1, 3], ['E4', 1.5, 3], ['D4', 0.5, 2], ['D4', 2, 2],
        ['E4', 1, 3], ['E4', 1, 3], ['F4', 1, 4], ['G4', 1, 5], ['G4', 1, 5], ['F4', 1, 4], ['E4', 1, 3], ['D4', 1, 2], ['C4', 1, 1], ['C4', 1, 1], ['D4', 1, 2], ['E4', 1, 3], ['D4', 1.5, 2], ['C4', 0.5, 1], ['C4', 2, 1]],
      ch: ['Do', 'Sol', 'Do', ['Do', 'Sol'], 'Do', 'Sol', 'Do', ['Sol', 'Do']],
    },
    clementine: {
      title: 'Clementine (vals)', by: 'cântec american, P. Montrose (1884), domeniu public', beats: 3, bpm: 116, phrase: 4,
      note: 'Începe cu anacruză (două note înaintea primei măsuri). Stânga: um-pa-pa cu Do și Sol7; unde acordul se repetă, basul alternează cu cvinta.',
      mel: [[null, 2], ['C5', 0.75], ['C5', 0.25],
        ['C5', 1], ['G4', 1], ['E5', 0.75], ['E5', 0.25],
        ['E5', 1], ['C5', 1], ['C5', 0.75], ['E5', 0.25],
        ['G5', 1], ['G5', 1], ['F5', 0.5], ['E5', 0.5],
        ['D5', 2], ['D5', 0.75], ['E5', 0.25],
        ['F5', 1], ['F5', 1], ['E5', 0.5], ['D5', 0.5],
        ['E5', 1], ['C5', 1], ['C5', 0.75], ['E5', 0.25],
        ['D5', 1], ['G4', 1], ['B4', 0.75], ['D5', 0.25],
        ['C5', 2], [null, 1]],
      ch: [null, 'Do', 'Do', 'Do', 'Sol7', 'Sol7', 'Do', 'Sol7', 'Do'],
    },
    leagan: {
      title: 'Cântec de leagăn', by: 'J. Brahms, op. 49 nr. 4 (1868), domeniu public', beats: 3, bpm: 88, phrase: 4,
      note: 'Vals lent, burduf lin. Trei acorduri: Do, Sol7 și Fa – trei coloane vecine pe bași.',
      mel: [[null, 2], ['E4', 0.5], ['E4', 0.5],
        ['G4', 1.5], ['E4', 0.5], ['E4', 1],
        ['G4', 2], ['E4', 0.5], ['G4', 0.5],
        ['C5', 1], ['B4', 1.5], ['A4', 0.5],
        ['A4', 1], ['G4', 1], ['D4', 0.5], ['E4', 0.5],
        ['F4', 1], ['D4', 1], ['D4', 0.5], ['E4', 0.5],
        ['F4', 2], ['D4', 0.5], ['F4', 0.5],
        ['B4', 1], ['A4', 1], ['G4', 1],
        ['B4', 1], ['C5', 1], ['C4', 0.5], ['C4', 0.5],
        ['C5', 2], ['A4', 0.5], ['F4', 0.5],
        ['G4', 2], ['E4', 0.5], ['C4', 0.5],
        ['F4', 1], ['G4', 1], ['A4', 1],
        ['G4', 2], ['C4', 0.5], ['C4', 0.5],
        ['C5', 2], ['A4', 0.5], ['F4', 0.5],
        ['G4', 2], ['E4', 0.5], ['C4', 0.5],
        ['F4', 1], ['E4', 1], ['D4', 1],
        ['C4', 2], [null, 1]],
      ch: [null, 'Do', 'Do', 'Sol7', 'Do', 'Sol7', 'Sol7', 'Sol7', 'Do', 'Fa', 'Do', 'Sol7', 'Do', 'Fa', 'Do', 'Sol7', 'Do'],
    },
  };
  function compile(p) {
    const spb = 4, per = p.beats * spb, ev = [], strip = [];
    let pos = 0;
    p.mel.forEach((n) => {
      const st = Math.round(pos * spb);
      (ev[st] = ev[st] || []).push({ t: 'R', midi: n[0] ? M.midi(n[0]) : null, len: Math.round(n[1] * spb), finger: n[2], idx: strip.length });
      strip.push({ midi: n[0] ? M.midi(n[0]) : null, st, bar: st % per === 0 && st > 0 });
      pos += n[1];
    });
    const measures = Math.max(Math.ceil(pos / p.beats - 1e-6), (p.ch || []).length);
    const add = (s, row, col, len) => (ev[s] = ev[s] || []).push({ t: 'L', row, col, len });
    let prev = null, alt = false;
    (p.ch || []).forEach((c, mi) => {
      if (!c) { prev = null; return; }
      const base = mi * per, list = (Array.isArray(c) ? c : [c]).map(parseCh);
      if (p.beats === 3) {
        const x = list[0]; alt = prev === x.name ? !alt : false; prev = x.name;
        add(base, 1, alt ? x.col + 1 : x.col, 4); add(base + 4, x.row, x.col, 4); add(base + 8, x.row, x.col, 4);
      } else if (list.length === 2) {
        list.forEach((x, i) => { add(base + i * 8, 1, x.col, 4); add(base + i * 8 + 4, x.row, x.col, 4); }); prev = null;
      } else {
        const x = list[0]; add(base, 1, x.col, 4); add(base + 4, x.row, x.col, 4); add(base + 8, 1, x.col + 1, 4); add(base + 12, x.row, x.col, 4);
      }
    });
    return { ev, total: measures * per, strip, measures, per, spb };
  }

  // Widget: melodie pe clape + acompaniament pe bași. o: {lo, hi, fingers, cols, rows}
  function pieceWidget(el, p, o) {
    o = o || {};
    const c = compile(p), hasL = !!(p.ch && p.ch.length);
    const mids = c.strip.filter((s) => s.midi != null).map((s) => s.midi);
    let lo = o.lo || Math.min.apply(null, mids), hi = o.hi || Math.max.apply(null, mids);
    if (!o.lo) { lo = Math.floor(lo / 12) * 12; hi = Math.max(lo + 12, Math.ceil(hi / 12) * 12); }
    const fingers = {};
    if (o.fingers !== false) p.mel.forEach((n) => { if (n[0] && n[2]) fingers[M.midi(n[0])] = n[2]; });
    const kb = keyboard({ lo, hi, fingers });
    const grid = hasL ? stradella({ cols: o.cols || [2, 3, 4, 5, 6, 7], rows: o.rows || [0, 1, 2, 3, 4] }) : null;
    const stripEl = h('div.acordeon-strip'), stripWrap = h('div.scroll-x', stripEl), chipByIdx = [];
    c.strip.forEach((s) => {
      if (s.bar) stripEl.append(h('i'));
      const sp = h('span', s.midi == null ? '–' : M.ro(s.midi)); chipByIdx.push(sp); stripEl.append(sp);
    });
    const bel = bellows();
    const hands = { L: true, R: true };
    const tr = transport({ bpm: p.bpm, spb: c.spb, total: c.total, ev: c.ev, hands,
      onStep(step, evs) {
        showStep(evs, hands.L ? grid : null, hands.R ? kb : null);
        evs.forEach((e) => {
          if (e.t !== 'R') return;
          chipByIdx.forEach((x) => x.classList.remove('on'));
          const ch = chipByIdx[e.idx]; ch.classList.add('on');
          stripWrap.scrollLeft = ch.offsetLeft - stripWrap.clientWidth / 2 + 20;
        });
        const span = (p.phrase || 4) * c.per;
        if (step % span === 0) {
          const open = Math.floor(step / span) % 2 === 0, secs = (span * 60) / tr.m.bpm / c.spb;
          bel.set(open ? 1 : 0, secs); bel.label(open ? 'Trage (deschide) →' : '← Împinge (închide)');
        }
      },
      onStop() { kb.clear('hit'); if (grid) grid.clear('hit'); chipByIdx.forEach((x) => x.classList.remove('on')); bel.set(0, 0.3); bel.label('Burduf închis'); } });
    if (grid) c.ev.forEach((list) => list.forEach((e) => { if (e.t === 'L') grid.mark(e.row, e.col, 'use'); }));
    const box = h('div.stage',
      h('div.col', { style: { gap: '2px' } }, h('h3', p.title), p.by && h('span.small.muted', p.by)),
      p.note && h('p.small', p.note),
      stripWrap, bel.el,
      h('div.scroll-x', kb.el),
      grid && grid.el,
      hasL && seg([['LR', 'Ambele mâini'], ['R', 'Doar dreapta'], ['L', 'Doar stânga']], 'LR', (v) => { hands.R = v !== 'L'; hands.L = v !== 'R'; if (!hands.R) kb.clear('hit'); if (!hands.L && grid) grid.clear('hit'); }),
      tr.el);
    el.append(box);
    return { stop() { tr.m.stop(); } };
  }

  /* ---------- demo-uri de lecții ---------- */
  function demoParts(el) {
    const PARTS = [
      ['clape', 'Claviatura (mâna dreaptă)', 'Clape ca la pian, dar verticale: notele joase sunt sus, spre bărbie, cele înalte jos. Aici cânți melodia.'],
      ['grila', 'Grila și registrele', 'Sub grilă se află supapele și anciile. Clapetele de registru schimbă timbrul: aleg ce rânduri de ancii sună.'],
      ['burduf', 'Burduful', '„Plămânul” instrumentului. Fără mișcarea lui nu sună nimic; presiunea lui dă volumul și expresia.'],
      ['basi', 'Bașii (mâna stângă)', 'Butoane în sistem Stradella: două rânduri de bași și patru de acorduri gata făcute. Nu le vezi când cânți – te orientezi după Do-ul marcat.'],
      ['aer', 'Supapa de aer', 'Buton lângă cureaua stângă, apăsat cu degetul mare: lasă aerul să treacă fără sunet, ca să închizi sau să deschizi burduful în liniște.'],
      ['curele', 'Curelele de umăr', 'Două curele reglabile care țin instrumentul lipit de piept. Cea stângă se reglează puțin mai scurtă decât cea dreaptă.'],
      ['stanga', 'Cureaua mâinii stângi', 'Mâna stângă intră sub ea, până la încheietură. Trebuie să fie destul de strânsă ca să poți trage și împinge burduful fără joc.'],
      ['inchiz', 'Închizătorile burdufului', 'Două curelușe (sus și jos) care țin burduful închis la transport. Desfă-le înainte să cânți și nu trage niciodată de burduf fără o clapă sau supapa de aer apăsată.'],
    ];
    const info = h('p.acordeon-info');
    const svg = h('div.acordeon-parts', { html:
      '<svg viewBox="0 0 360 230" role="img" aria-label="Schema unui acordeon văzut din față">' +
      '<g data-p="curele" fill="none" stroke="#9db0aa" stroke-width="5" stroke-linecap="round"><path d="M70 34 C60 4 120 0 128 34"/><path d="M92 34 C100 14 150 12 152 34" /></g>' +
      '<g data-p="grila"><rect x="52" y="34" width="84" height="170" rx="8" fill="#243532" stroke="#9db0aa" stroke-width="1.5"/><rect x="62" y="48" width="10" height="24" rx="2" fill="#d9e2dd" stroke="#9db0aa"/><rect x="76" y="48" width="10" height="24" rx="2" fill="#d9e2dd" stroke="#9db0aa"/><rect x="90" y="48" width="10" height="24" rx="2" fill="#d9e2dd" stroke="#9db0aa"/><path d="M64 96h60M64 112h60M64 128h60M64 144h60M64 160h60M64 176h60" stroke="#9db0aa" stroke-width="1.5"/></g>' +
      '<g data-p="clape"><rect x="22" y="44" width="30" height="150" rx="3" fill="#fbf8ef" stroke="#9db0aa" stroke-width="1.5"/><path d="M22 59h30M22 74h30M22 89h30M22 104h30M22 119h30M22 134h30M22 149h30M22 164h30M22 179h30" stroke="#5d6b66" stroke-width="1"/><path d="M22 55h18v8h-18zM22 70h18v8h-18zM22 100h18v8h-18zM22 115h18v8h-18zM22 130h18v8h-18zM22 160h18v8h-18zM22 175h18v8h-18z" fill="#14201e" stroke="#14201e" stroke-width="1"/></g>' +
      '<g data-p="burduf"><rect x="136" y="38" width="100" height="162" fill="#7c1f1f" stroke="#9db0aa" stroke-width="1.5"/><path d="M146 38v162M156 38v162M166 38v162M176 38v162M186 38v162M196 38v162M206 38v162M216 38v162M226 38v162" stroke="#2b0d0d" stroke-width="3"/></g>' +
      '<g data-p="inchiz"><rect x="128" y="30" width="116" height="9" rx="3" fill="#a9690a" stroke="#e9efe9" stroke-width="1"/><rect x="128" y="199" width="116" height="9" rx="3" fill="#a9690a" stroke="#e9efe9" stroke-width="1"/></g>' +
      '<g data-p="basi"><rect x="236" y="34" width="78" height="170" rx="8" fill="#243532" stroke="#9db0aa" stroke-width="1.5"/>' +
      [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => '<circle cx="' + (252 + r * 14) + '" cy="' + (66 + c * 17 + r * 3) + '" r="4.5" fill="' + (r === 1 && c === 4 ? '#e0a443' : '#d9e2dd') + '" stroke="#5d6b66" stroke-width="1"/>').join('')).join('') + '</g>' +
      '<g data-p="aer"><circle cx="304" cy="50" r="6" fill="#e0a443" stroke="#e9efe9" stroke-width="1.5"/></g>' +
      '<g data-p="stanga"><rect x="316" y="48" width="12" height="142" rx="5" fill="#5a4326" stroke="#9db0aa" stroke-width="1.5"/></g>' +
      '</svg>' });
    const btns = h('div.row');
    const pick = (id) => {
      const p = PARTS.find((x) => x[0] === id);
      svg.querySelectorAll('g').forEach((g) => g.classList.toggle('sel', g.getAttribute('data-p') === id));
      [...btns.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === id)));
      info.replaceChildren(h('strong', p[1] + '. '), p[2]);
    };
    PARTS.forEach((p) => btns.append(h('button.btn', { type: 'button', 'data-p': p[0], 'aria-pressed': 'false', onclick: () => pick(p[0]) }, p[1])));
    svg.querySelectorAll('g').forEach((g) => g.addEventListener('click', () => pick(g.getAttribute('data-p'))));
    el.append(h('div.stage', h('span.small.muted', 'Atinge o parte a instrumentului sau un buton de mai jos.'), svg, btns, info));
    pick('burduf');
  }

  function demoChecklist(el) {
    const items = ['Stau pe marginea scaunului, cu spatele drept și tălpile pe podea.', 'Acordeonul se sprijină pe coapsa stângă, iar claviatura ajunge între genunchi, nu peste piciorul drept.',
      'Cureaua stângă e puțin mai scurtă: clapele negre sunt cam în dreptul bărbiei.', 'Instrumentul stă lipit de piept și nu alunecă atunci când mișc burduful.',
      'Mâna stângă e sub cureaua de bași, cu încheietura dreaptă și degetele curbate pe butoane.', 'Cotul drept e liber, ușor depărtat de corp; degetele sunt rotunjite pe clape.', 'Umerii sunt lăsați, fără încordare.'];
    const out = h('p.small.muted', '0 din ' + items.length + ' bifate');
    const box = h('div.card', h('h3', 'Verificare în fața oglinzii'));
    const cbs = items.map((t) => { const cb = h('input', { type: 'checkbox', onchange: upd }); box.append(h('label.acordeon-check', cb, h('span', t))); return cb; });
    function upd() { const n = cbs.filter((c) => c.checked).length; out.textContent = n === items.length ? 'Toate bifate – poziția e bună. Verific-o din nou la începutul fiecărei repetiții.' : n + ' din ' + items.length + ' bifate'; out.className = 'small ' + (n === items.length ? 'good' : 'muted'); }
    box.append(out); el.append(box);
  }

  function demoBellows(el) {
    const bel = bellows();
    const volLab = h('span.num.small', '80%');
    const rng = h('input', { type: 'range', min: 5, max: 100, value: Math.round(state.vol * 100), 'aria-label': 'Presiunea burdufului', oninput: () => { setVol(rng.value / 100); volLab.textContent = rng.value + '%'; } });
    const hold = h('button.btn.acordeon-big', { type: 'button' }, 'Ține apăsat: Sol');
    const on = (e) => { e.preventDefault(); holdOn('bel', [67], 'mel'); hold.classList.add('on'); };
    const off = () => { holdOff('bel'); hold.classList.remove('on'); };
    hold.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach((x) => hold.addEventListener(x, off));
    hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) on(e); }); hold.addEventListener('keyup', off);
    // două fraze de câte 2 măsuri (4/4): prima pe „trage”, a doua pe „împinge”
    const mel = [['C4', 1], ['D4', 1], ['E4', 1], ['F4', 1], ['G4', 4], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 4]];
    const c = compile({ beats: 4, mel });
    const kb = keyboard({ lo: 60, hi: 72 });
    const tr = transport({ bpm: 92, spb: c.spb, total: c.total, ev: c.ev, label: '▶ Ascultă două fraze',
      onStep(step, evs) {
        showStep(evs, null, kb);
        if (step % 32 === 0) { const open = step === 0, secs = (32 * 60) / tr.m.bpm / 4; bel.set(open ? 1 : 0, secs); bel.label(open ? 'Fraza 1: trage →' : '← Fraza 2: împinge'); }
      },
      onStop() { kb.clear('hit'); bel.set(0, 0.3); bel.label('Burduf închis'); } });
    el.append(h('div.stage',
      h('span.eyebrow', { style: { color: '#e0a443' } }, '1. Volumul vine din burduf'),
      h('div.row', hold, h('label.row.small', { style: { gap: '8px' } }, 'Presiune burduf', rng), volLab),
      h('p.small.muted', 'Ține nota și mișcă cursorul: clapa rămâne la fel de apăsată, dar sunetul crește și scade – exact ca la instrumentul real.'),
      h('span.eyebrow', { style: { color: '#e0a443' } }, '2. Direcția se schimbă între fraze'),
      bel.el, h('div.scroll-x', kb.el), tr.el,
      h('p.small.muted', 'Urmărește burduful: se deschide pe toată prima frază și se închide pe a doua. Schimbarea cade pe respirația dintre fraze, nu în mijlocul notei lungi.')));
  }

  function demoFive(el) {
    const EX = [
      { n: 'Urcă și coboară', mel: [['C4', 1, 1], ['D4', 1, 2], ['E4', 1, 3], ['F4', 1, 4], ['G4', 1, 5], ['F4', 1, 4], ['E4', 1, 3], ['D4', 1, 2], ['C4', 4, 1]] },
      { n: 'Pași și sărituri', mel: [['C4', 1, 1], ['E4', 1, 3], ['D4', 1, 2], ['F4', 1, 4], ['E4', 1, 3], ['G4', 1, 5], ['F4', 1, 4], ['D4', 1, 2], ['C4', 4, 1]] },
      { n: 'Do–Mi–Sol (arpegiu)', mel: [['C4', 1, 1], ['E4', 1, 3], ['G4', 2, 5], ['G4', 1, 5], ['E4', 1, 3], ['C4', 2, 1]] },
    ];
    const kb = keyboard({ lo: 60, hi: 72, fingers: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 } });
    const line = h('p.num');
    let c = compile({ beats: 4, mel: EX[0].mel });
    const tr = transport({ bpm: 80, spb: 4, total: c.total, ev: c.ev, onStep(step, evs) { showStep(evs, null, kb); }, onStop() { kb.clear('hit'); } });
    const show = (i) => { c = compile({ beats: 4, mel: EX[i].mel }); tr.set(c.ev, c.total, 4); kb.clear('hit'); line.textContent = EX[i].mel.map((n) => M.ro(n[0]) + ' (' + n[2] + ')').join('  '); };
    el.append(h('div.stage', h('span.small.muted', 'Cifrele verzi sunt degetele: 1 = degetul mare … 5 = degetul mic. Cântă pe clape, apoi ascultă exercițiul și repetă-l.'),
      h('div.scroll-x', kb.el), seg(EX.map((e, i) => [i, e.n]), 0, show), line, tr.el));
    show(0);
  }

  function demoOrient(el) {
    const info = h('p.acordeon-info', 'Apasă un buton ca să afli ce sună.');
    const grid = stradella({ cols: [1, 2, 3, 4, 5, 6, 7, 8], onDown: (r, c) => { info.textContent = btnInfo(r, c); } });
    let lab = true;
    const tog = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { lab = !lab; grid.labels(lab); tog.setAttribute('aria-pressed', String(!lab)); } }, 'Ascunde numele (ca pe instrument)');
    el.append(h('div.stage', h('span.small.muted', 'Rândul de sus e cel de lângă burduf. Butonul cu inel auriu este Do-ul marcat; Pe unele instrumente și Mi (sau La♭, în afara imaginii) au un semn mai mic.'),
      grid.el, info, h('div.row', tog)));
  }

  function demoScale(el) {
    // gama Do major pe bași: fundamentale + contrabași
    const seq = [[1, 4], [1, 6], [0, 4], [1, 3], [1, 5], [0, 3], [0, 5], [1, 4]];
    const ev = [];
    seq.concat(seq.slice(0, 7).reverse()).forEach((b, i) => { ev[i] = [{ t: 'L', row: b[0], col: b[1], len: 1 }]; });
    const grid = stradella({ cols: [2, 3, 4, 5, 6, 7], rows: [0, 1] });
    seq.forEach((b) => grid.mark(b[0], b[1], 'use'));
    const line = h('p.num', 'Do · Re · Mi · Fa · Sol · La · Si · Do');
    const tr = transport({ bpm: 72, spb: 1, total: ev.length + 1, ev, onStep(step, evs) { showStep(evs, grid); }, onStop() { grid.clear('hit'); } });
    el.append(h('div.stage', line, grid.el, tr.el, h('p.small.muted', 'Mi, La și Si se iau de pe rândul de contrabași (coloanele Do, Fa și Sol). Basul are o singură octavă, deci Do-ul „de sus” este același buton.')));
  }

  function demoRegs(el) {
    const kb = keyboard({ lo: 60, hi: 84 });
    const mel = [['E5', 1], ['D5', 0.5], ['C5', 0.5], ['G4', 1], ['C5', 1], ['E5', 1], ['G5', 1], ['E5', 2]];
    const c = compile({ beats: 4, mel });
    const tr = transport({ bpm: 96, spb: 4, total: c.total, ev: c.ev, label: '▶ Ascultă fraza', onStep(step, evs) { showStep(evs, null, kb); }, onStop() { kb.clear('hit'); } });
    el.append(h('div.stage', regPicker(), h('div.scroll-x', kb.el), tr.el, h('p.small.muted', 'Schimbă registrul în timp ce fraza se repetă și ascultă cum se schimbă culoarea, nu notele.')));
  }
  function regPicker() {
    const desc = h('span.small.muted', REGS[state.reg].d);
    return h('div.col', { style: { gap: '6px' } }, h('span.small.muted', 'Registru (mâna dreaptă)'),
      seg(Object.keys(REGS).map((k) => [k, REGS[k].n]), state.reg, (v) => { state.reg = v; S.store.set('acordeon.reg', v); desc.textContent = REGS[v].d; }), desc);
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'parti', title: 'Părțile acordeonului', level: 1, minutes: 6,
      html: '<p>Acordeonul este un instrument cu <strong>ancii libere</strong>: lamele de oțel care vibrează când aerul din burduf trece pe lângă ele. Are trei părți mari: partea dreaptă cu <strong>claviatura</strong>, <strong>burduful</strong> la mijloc și partea stângă cu <strong>bașii</strong>.</p>' +
        '<p>Mărimea se spune după numărul de bași: 48, 72, 96 sau 120. Pentru început ajunge un instrument de 48–72 de bași; principiile sunt aceleași la toate.</p>' +
        '<p class="note">Regula de aur: nu trage și nu împinge burduful fără să apeși o clapă, un bas sau supapa de aer. Aerul forțat strică anciile și supapele.</p>',
      demo: demoParts },
    { id: 'pozitie', title: 'Curelele și poziția', level: 1, minutes: 6,
      html: '<p>Un acordeon bine așezat pare mai ușor și nu se mișcă atunci când lucrează burduful. Începe <strong>șezând</strong>, pe un scaun fără brațe.</p>' +
        '<ol><li><strong>Curelele de umăr.</strong> Trece întâi brațul stâng, apoi pe cel drept. Reglează cureaua stângă puțin mai scurtă decât cea dreaptă: instrumentul se mută ușor spre stânga ta, iar claviatura ajunge în față, cu clapele negre cam sub bărbie.</li>' +
        '<li><strong>Sprijinul.</strong> Partea de jos a acordeonului stă pe coapsa stângă. Burduful se deschide spre stânga, ca un evantai: jos rămâne mai strâns, sus se deschide mai mult.</li>' +
        '<li><strong>Mâna stângă</strong> intră sub cureaua de bași până la încheietură. Strânge cureaua (de la rotița de sus) cât să nu ai joc, dar să poți mișca degetele liber.</li>' +
        '<li><strong>Mâna dreaptă</strong> stă rotunjită pe clape, cu încheietura în prelungirea antebrațului și cotul liber.</li></ol>' +
        '<p>Dacă există și o curelușă de spate care leagă cele două curele, folosește-o: ține instrumentul stabil și îți odihnește umerii.</p>',
      demo: demoChecklist },
    { id: 'burduf', title: 'Burduful: respirația instrumentului', level: 1, minutes: 8,
      html: '<p>La acordeon, <strong>forța cu care apeși clapa nu schimbă volumul</strong>. Tare și încet, accentele și frazarea se fac numai din burduf, cu brațul stâng.</p>' +
        '<ul><li>Pornești cu burduful închis și <strong>tragi</strong> (deschizi) lin, cu antebrațul, nu cu umărul.</li><li>Nu deschide burduful până la capăt: păstrează o rezervă de aer la ambele capete.</li>' +
        '<li><strong>Schimbi direcția la sfârșitul frazei</strong>, de regulă la 2 sau 4 măsuri – acolo unde un cântăreț ar respira. Nu schimba în mijlocul unei note lungi: se aude o întrerupere.</li>' +
        '<li>Schimbarea se face scurt și hotărât, fără smucitură, exact între două note.</li><li>La final închizi burduful în liniște, cu supapa de aer apăsată.</li></ul>' +
        '<p>Exercițiu de burduf: ține un Sol și numără rar până la 4 pe „trage”, apoi până la 4 pe „împinge”, cu sunetul cât mai egal.</p>',
      demo: demoBellows },
    { id: 'dreapta', title: 'Mâna dreaptă: poziția de 5 degete', level: 1, minutes: 10,
      html: '<p>Degetele se numerotează ca la pian: <strong>1</strong> = degetul mare, <strong>2</strong> = arătătorul, <strong>3</strong> = mijlociul, <strong>4</strong> = inelarul, <strong>5</strong> = degetul mic.</p>' +
        '<p>În <strong>poziția de 5 degete pe Do</strong>, fiecare deget are clapa lui: 1 pe Do, 2 pe Re, 3 pe Mi, 4 pe Fa, 5 pe Sol. Mâna nu se mută; se mișcă doar degetele.</p>' +
        '<ul><li>Do se găsește imediat înaintea grupului de <strong>două</strong> clape negre.</li><li>Pe instrument claviatura e verticală și nu o vezi bine: caută grupurile de clape negre cu degetele, nu cu ochii.</li>' +
        '<li>Cântă <em>legato</em>: ridici un deget exact când apeși următorul. Burduful merge lin, într-o singură direcție, pe tot exercițiul.</li></ul>',
      demo: demoFive },
    { id: 'orientare', title: 'Orientarea pe bași: Do-ul marcat', level: 1, minutes: 10,
      html: '<p>Bașii nu se văd când cânți, așa că sistemul <strong>Stradella</strong> este gândit să fie găsit pe pipăite. Două idei îl explică pe tot:</p>' +
        '<ul><li><strong>Coloanele merg din cvintă în cvintă</strong>: … Si♭ – Fa – <strong>Do</strong> – Sol – Re – La – Mi … Urcând pe instrument (spre bărbie) mergi spre Sol, Re, La; coborând, spre Fa, Si♭, Mi♭.</li>' +
        '<li><strong>Fiecare coloană are aceleași rânduri</strong>, numărate de la burduf spre exterior:</li></ul>' +
        '<table><tr><th>Rând</th><th>Ce sună</th><th>Pe coloana Do</th></tr><tr><td>1. Contrabas</td><td>terța mare a fundamentalei</td><td>Mi</td></tr><tr><td>2. Bas fundamental</td><td>nota coloanei</td><td>Do</td></tr><tr><td>3. Major</td><td>acord major</td><td>Do – Mi – Sol</td></tr><tr><td>4. Minor</td><td>acord minor</td><td>Do – Mi♭ – Sol</td></tr><tr><td>5. Septimă</td><td>acord de septimă de dominantă</td><td>Do – Mi – Si♭</td></tr><tr><td>6. Micșorat</td><td>acord micșorat</td><td>Do – Mi♭ – La</td></tr></table>' +
        '<p>Basul fundamental <strong>Do are un semn în relief</strong> (o adâncitură sau o piatră). Pe unele instrumente mai sunt marcate și alte butoane (de exemplu Mi și La♭). Pune degetul <strong>4</strong> pe Do-ul marcat: de aici numeri restul.</p>' +
        '<p class="small muted">Instrumentele mici au mai puține coloane și uneori mai puține rânduri (de exemplu doar primele patru); cele mari le au pe toate șase.</p>',
      demo: demoOrient },
    { id: 'umpa', title: 'Bas–acord: „um-pa” în 2/4', level: 1, minutes: 10,
      html: '<p>Acompaniamentul de bază al acordeonului este <strong>bas – acord</strong>: „um” (basul, pe timpul 1) și „pa” (acordul, pe timpul 2).</p>' +
        '<ul><li>Degetul <strong>4</strong> stă pe basul Do (cel marcat), degetul <strong>3</strong> pe butonul vecin de pe rândul major: acordul Do major.</li>' +
        '<li>Ambele se cântă <strong>scurt</strong>: atingi butonul și îl lași, ca o minge care sare. Acordul e mai scurt și mai ușor decât basul.</li><li>Burduful merge lin și egal; nu „pompa” la fiecare bătaie.</li></ul>' +
        '<p>Numără cu voce tare „<strong>unu</strong>, doi, <strong>unu</strong>, doi” și apasă odată cu bucla de mai jos. Apoi mută tot desenul o coloană mai sus (Sol) și una mai jos (Fa): mâna face exact aceeași mișcare.</p>',
      demo(el) { accomp(el, { pat: 'umpa', prog: ['Do', 'Do', 'Do', 'Do'], alt: false, cols: [2, 3, 4, 5, 6], rows: [0, 1, 2] }); } },
    { id: 'vals', title: '„Um-pa-pa” în 3/4: valsul', level: 1, minutes: 10,
      html: '<p>În măsura de <strong>3/4</strong> basul cade pe timpul 1, iar acordul se repetă pe timpii 2 și 3: <strong>um</strong>-pa-pa.</p>' +
        '<ul><li>Digitația rămâne aceeași: 4 pe bas, 3 pe acordul major.</li><li>Timpul 1 e puțin mai greu, cele două acorduri sunt ușoare și scurte. Așa apare legănarea de vals.</li>' +
        '<li>Schimbă direcția burdufului o dată la 2 sau 4 măsuri, întotdeauna înaintea unui timp 1.</li></ul>' +
        '<p>Bucla de mai jos merge patru măsuri pe Do și patru pe Sol. Mâna doar alunecă o coloană mai sus.</p>',
      demo(el) { accomp(el, { pat: 'vals', prog: ['Do', 'Do', 'Do', 'Do', 'Sol', 'Sol', 'Sol', 'Sol'], alt: false, cols: [2, 3, 4, 5, 6], rows: [0, 1, 2], bpm: 108 }); } },
    { id: 'dosolfa', title: 'Trei coloane vecine: Do, Sol și Fa', level: 2, minutes: 12,
      html: '<p>Cu trei acorduri poți acompania sute de cântece. În Do major ele sunt <strong>Do</strong> (tonica), <strong>Fa</strong> (subdominanta) și <strong>Sol</strong> (dominanta) – iar pe Stradella sunt <strong>trei coloane alăturate</strong>, cu tonica la mijloc.</p>' +
        '<ul><li>De la Do, <strong>Sol este coloana de deasupra</strong> (spre bărbie), <strong>Fa este coloana de dedesubt</strong>.</li><li>Mâna își păstrează forma (4 pe bas, 3 pe acord) și sare cu totul o coloană. Nu privi: simte distanța.</li>' +
        '<li>Regula e valabilă în orice tonalitate: în Sol major acordurile sunt Sol, Do și Re – tot trei coloane vecine.</li></ul>' +
        '<p>Exersează progresia <strong>Do – Fa – Sol – Do</strong> rar, apoi încearcă să schimbi coloana fără nicio pauză între măsuri.</p>',
      demo(el) { accomp(el, { pat: 'umpa', prog: ['Do', 'Do', 'Fa', 'Fa', 'Sol', 'Sol', 'Do', 'Do'], alt: false, cols: [2, 3, 4, 5, 6], rows: [0, 1, 2], pick: { pats: ['umpa', 'vals'], progs: [{ n: 'Do – Fa – Sol – Do', ch: ['Do', 'Do', 'Fa', 'Fa', 'Sol', 'Sol', 'Do', 'Do'] }, { n: 'Do – Sol – Sol – Do', ch: ['Do', 'Do', 'Sol', 'Sol', 'Sol', 'Sol', 'Do', 'Do'] }, { n: 'Sol – Do – Re – Sol', ch: ['Sol', 'Sol', 'Do', 'Do', 'Re', 'Re', 'Sol', 'Sol'] }] } }); } },
    { id: 'alternativ', title: 'Basul alternativ: fundamentală–cvintă', level: 2, minutes: 12,
      html: '<p>Ca basul să nu bată mereu aceeași notă, îl alternăm cu <strong>cvinta</strong> acordului. Pe Stradella, cvinta este basul fundamental din <strong>coloana de deasupra</strong>: pentru Do este Sol, pentru Sol este Re, pentru Fa este Do.</p>' +
        '<table><tr><th>Timp</th><th>Buton</th><th>Deget</th></tr><tr><td>um</td><td>bas fundamental (Do)</td><td>4</td></tr><tr><td>pa</td><td>acord major (Do M)</td><td>3</td></tr><tr><td>um</td><td>basul cvintei (Sol)</td><td>2</td></tr><tr><td>pa</td><td>acord major (Do M)</td><td>3</td></tr></table>' +
        '<p>Degetul 3 rămâne aproape de acord tot timpul; 4 și 2 lucrează pe rând. La vals, alternezi de la o măsură la alta: <em>Do</em>-pa-pa, <em>Sol</em>-pa-pa.</p>',
      demo(el) { accomp(el, { pat: 'umpa', prog: ['Do', 'Do', 'Do', 'Do', 'Sol', 'Sol', 'Sol', 'Sol'], alt: true, altToggle: true, cols: [2, 3, 4, 5, 6, 7], rows: [0, 1, 2], pick: { pats: ['umpa', 'vals', 'mars'], progs: [{ n: 'Do – Sol', ch: ['Do', 'Do', 'Do', 'Do', 'Sol', 'Sol', 'Sol', 'Sol'] }, { n: 'Do – Fa – Sol – Do', ch: ['Do', 'Do', 'Fa', 'Fa', 'Sol', 'Sol', 'Do', 'Do'] }] } }); } },
    { id: 'impreuna', title: 'Mâini împreună', level: 2, minutes: 15,
      html: '<p>Acum melodia din dreapta se așază peste bas–acordul din stânga. Fă-o în pași mici:</p>' +
        '<ol><li><strong>Doar dreapta</strong>, până când melodia merge fără să te gândești la degete.</li><li><strong>Doar stânga</strong>, numărând cu voce tare, până când schimbările Do–Sol vin singure.</li>' +
        '<li><strong>Împreună, foarte rar</strong> (60 BPM). Uită-te ce notă din melodie cade odată cu fiecare „um”.</li><li>Abia apoi crești tempoul, câte puțin.</li></ol>' +
        '<p>Dreapta cântă legat, stânga scurt: este coordonarea tipică acordeonului și la început pare ciudată. Burduful se schimbă la două măsuri, odată cu fraza.</p>' +
        '<p>Piesa: <strong>Oda bucuriei</strong> de Beethoven, în poziția de 5 degete pe Do, cu acordurile Do și Sol.</p>',
      demo(el) { pieceWidget(el, PIECES.oda, { lo: 60, hi: 72, cols: [2, 3, 4, 5, 6, 7], rows: [0, 1, 2] }); } },
    { id: 'registre', title: 'Registrele', level: 2, minutes: 6,
      html: '<p>Clapetele de pe grilă nu schimbă notele, ci <strong>rândurile de ancii</strong> care sună. Simbolul de pe clapetă este un cerc împărțit în trei: punctul de jos înseamnă rândul grav (16′), cele din mijloc rândurile normale (8′), cel de sus rândul acut (4′).</p>' +
        '<table><tr><th>Registru</th><th>Ancii</th><th>Caracter</th></tr><tr><td>Clarinet</td><td>8′</td><td>curat, simplu</td></tr><tr><td>Musette / vioară</td><td>8′ + 8′ ușor dezacordate</td><td>sunetul „tremurat” de vals și muzică populară</td></tr><tr><td>Bandoneon</td><td>16′ + 8′</td><td>plin, de tango</td></tr><tr><td>Oboi</td><td>8′ + 4′</td><td>luminos, pătrunzător</td></tr><tr><td>Fagot</td><td>16′</td><td>grav, cu o octavă mai jos</td></tr><tr><td>Master</td><td>toate rândurile</td><td>cel mai puternic</td></tr></table>' +
        '<p>Ce registre ai depinde de instrument (2, 3 sau 4 rânduri de ancii). Schimbă registrul între fraze, cu un deget liber sau cu palma, nu în mijlocul unei note. Și partea de bași are, la instrumentele mai mari, câteva registre proprii.</p>',
      demo: demoRegs },
    { id: 'minor7', title: 'Rândurile 4 și 5: minor și septimă', level: 2, minutes: 12,
      html: '<p>Rândul al patrulea dă <strong>acordul minor</strong>, al cincilea <strong>acordul de septimă</strong> (de dominantă) al aceleiași coloane.</p>' +
        '<ul><li><strong>Minor:</strong> 4 pe bas, 3 pe acordul minor (unii profesori folosesc 2). Basul alternativ rămâne cvinta: pentru La minor este Mi.</li>' +
        '<li><strong>Septimă:</strong> 4 pe bas, <strong>2</strong> pe acordul de septimă. Sol7 (Sol – Si – Fa) „cere” întoarcerea la Do mult mai tare decât Sol major.</li>' +
        '<li>Pe Stradella, acordul de septimă nu are cvintă: sună fundamentala, terța și septima.</li></ul>' +
        '<p>În <strong>La minor</strong> cele trei coloane vecine sunt Re (Re m), La (La m) și Mi (Mi7). Ascultă bucla și urmărește pe ce rând cade fiecare acord.</p>',
      demo(el) { accomp(el, { pat: 'umpa', prog: ['Lam', 'Lam', 'Rem', 'Rem', 'Mi7', 'Mi7', 'Lam', 'Lam'], alt: true, cols: [4, 5, 6, 7, 8, 9], rows: [0, 1, 2, 3, 4], bpm: 92, pick: { pats: ['umpa', 'vals', 'hora'], progs: [{ n: 'La m – Re m – Mi7 – La m', ch: ['Lam', 'Lam', 'Rem', 'Rem', 'Mi7', 'Mi7', 'Lam', 'Lam'] }, { n: 'Do – Sol7 – Sol7 – Do', ch: ['Do', 'Do', 'Sol7', 'Sol7', 'Sol7', 'Sol7', 'Do', 'Do'] }, { n: 'La m – Mi7', ch: ['Lam', 'Lam', 'Mi7', 'Mi7', 'Mi7', 'Mi7', 'Lam', 'Lam'] }] } }); } },
    { id: 'piesa', title: 'Prima piesă: un vals cu um-pa-pa', level: 2, minutes: 20,
      html: '<p><strong>Clementine</strong> este un vals simplu, numai cu două acorduri: <strong>Do</strong> și <strong>Sol7</strong>. Melodia e scrisă aici în Do major, între Sol și Sol-ul de deasupra.</p>' +
        '<ul><li><strong>Anacruza:</strong> primele două note vin înaintea primei măsuri întregi; stânga intră abia pe timpul 1 următor.</li>' +
        '<li><strong>Dreapta:</strong> pornește cu degetul 2 pe Do, ca degetul 1 să ajungă ușor la Sol-ul de jos, iar 5 la Sol-ul de sus.</li>' +
        '<li><strong>Stânga:</strong> um-pa-pa. Unde același acord ține două măsuri, basul alternează cu cvinta (Do → Sol, Sol → Re).</li>' +
        '<li><strong>Burduful:</strong> schimbi la fiecare 4 măsuri, la capătul versului.</li></ul>' +
        '<p>Învaț-o pe mâini separate, apoi împreună la tempo mic. Când merge curat de trei ori la rând, urcă tempoul.</p>',
      demo(el) { pieceWidget(el, PIECES.clementine, { cols: [2, 3, 4, 5, 6, 7], rows: [0, 1, 2, 3, 4] }); } },
    { id: 'gamabas', title: 'Gama pe bași cu ajutorul contrabașilor', level: 3, minutes: 12,
      html: '<p>Rândul de <strong>contrabași</strong> (cel de lângă burduf) pare ciudat la început, dar el face posibile gamele și pasajele melodice în bas. Fiecare contrabas este <strong>terța mare</strong> a coloanei lui.</p>' +
        '<p>Gama <strong>Do major</strong> în bas se cântă pe doar patru coloane vecine (Fa, Do, Sol, Re):</p>' +
        '<table><tr><th>Nota</th><th>Unde o găsești</th></tr><tr><td>Do</td><td>bas fundamental, coloana Do</td></tr><tr><td>Re</td><td>bas fundamental, coloana Re</td></tr><tr><td>Mi</td><td>contrabas, coloana Do</td></tr><tr><td>Fa</td><td>bas fundamental, coloana Fa</td></tr><tr><td>Sol</td><td>bas fundamental, coloana Sol</td></tr><tr><td>La</td><td>contrabas, coloana Fa</td></tr><tr><td>Si</td><td>contrabas, coloana Sol</td></tr></table>' +
        '<p>Același desen, mutat cu totul pe alte coloane, dă orice altă gamă majoră – acesta este marele avantaj al sistemului Stradella. Contrabasul e util și în acompaniament: Do – Mi (contrabas) – Sol face un mers de bas spre acordul următor.</p>',
      demo: demoScale },
  ];

  /* ---------- tab: Cântă ---------- */
  const KEYMAP = { KeyA: 60, KeyW: 61, KeyS: 62, KeyE: 63, KeyD: 64, KeyF: 65, KeyT: 66, KeyG: 67, KeyY: 68, KeyH: 69, KeyU: 70, KeyJ: 71, KeyK: 72, KeyO: 73, KeyL: 74, KeyP: 75, Semicolon: 76 };
  const LEFTMAP = { KeyZ: [1, 3], KeyX: [1, 4], KeyC: [1, 5], KeyV: [2, 3], KeyB: [2, 4], KeyN: [2, 5], KeyM: [4, 5] };
  function renderPlay(el) {
    const hints = {};
    Object.keys(KEYMAP).forEach((c) => { hints[KEYMAP[c]] = c === 'Semicolon' ? ';' : c.slice(3); });
    const kb = keyboard({ lo: 60, hi: 84, hints });
    const info = h('p.acordeon-info.small', 'Apasă un buton de bas ca să vezi ce note sună.');
    const grid = stradella({ onDown: (r, c) => { info.textContent = btnInfo(r, c); } });
    const bel = bellows();
    let pos = 0.15, dir = 1, last = 0, raf = 0, dipT = 0;
    const volLab = h('span.num.small', Math.round(state.vol * 100) + '%');
    const rng = h('input', { type: 'range', min: 5, max: 100, value: Math.round(state.vol * 100), 'aria-label': 'Presiunea burdufului', oninput: () => { setVol(rng.value / 100); volLab.textContent = rng.value + '%'; } });
    const lab = () => bel.label(dir > 0 ? 'Trage (deschide) →' : '← Împinge (închide)');
    function flip() {
      dir = -dir; lab();
      if (held.size) { const v = state.vol; held.forEach((vs) => vs.forEach((x) => x.setVol(v * 0.15))); clearTimeout(dipT); dipT = setTimeout(() => held.forEach((vs) => vs.forEach((x) => x.setVol(state.vol))), 90); }
    }
    function frame(ts) {
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      if (held.size) { pos += dir * dt * (0.04 + state.vol * 0.1); if (pos >= 1) { pos = 1; flip(); } else if (pos <= 0) { pos = 0; flip(); } bel.set(pos, 0); }
      raf = requestAnimationFrame(frame);
    }
    bel.set(pos, 0); lab();
    raf = requestAnimationFrame(frame);
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      if (KEYMAP[e.code] != null) { e.preventDefault(); kb.on(KEYMAP[e.code]); }
      else if (LEFTMAP[e.code]) { e.preventDefault(); grid.press(LEFTMAP[e.code][0], LEFTMAP[e.code][1]); }
      else if (e.code === 'Space' && tg !== 'BUTTON') { e.preventDefault(); flip(); }
    };
    const ku = (e) => { if (KEYMAP[e.code] != null) kb.off(KEYMAP[e.code]); else if (LEFTMAP[e.code]) grid.release(LEFTMAP[e.code][0], LEFTMAP[e.code][1]); };
    const blur = () => { Object.values(KEYMAP).forEach((m) => kb.off(m)); Object.values(LEFTMAP).forEach((b) => grid.release(b[0], b[1])); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur);
    S.onLeave(() => { cancelAnimationFrame(raf); clearTimeout(dipT); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); allOff(); });

    el.append(h('div.stage',
      regPicker(),
      h('div.col', { style: { gap: '6px' } }, h('span.small.muted', 'Burduf'),
        h('div.row', bel.el, h('button.btn', { type: 'button', onclick: flip }, 'Schimbă direcția'), h('label.row.small', { style: { gap: '8px' } }, 'Presiune', rng), volLab)),
      h('span.eyebrow', { style: { color: '#e0a443' } }, 'Mâna dreaptă – clape (Do4–Do6)'),
      h('div.scroll-x', kb.el),
      h('span.eyebrow', { style: { color: '#e0a443' } }, 'Mâna stângă – bași Stradella (rândul de sus e lângă burduf)'),
      grid.el, info,
      h('p.small.muted', { html: 'Sunetul ține cât apeși, iar burduful se mișcă singur cât timp sună ceva; la capăt își schimbă direcția. Tastatură: <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> = Do…Do (rândul de sus <kbd>W</kbd> <kbd>E</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> = clapele negre); bași <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> = Fa, Do, Sol; acorduri <kbd>V</kbd> <kbd>B</kbd> <kbd>N</kbd> = Fa, Do, Sol major, <kbd>M</kbd> = Sol7; <kbd>Spațiu</kbd> = schimbă direcția burdufului.' })));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Încearcă'), h('p.small', 'Ține basul Do (Z, X, C pe tastatură) și cântă Do–Mi–Sol în dreapta. Apoi încearcă um-pa: X, B, X, B.')),
      h('div.card', h('h3', 'Do-ul marcat'), h('p.small', 'Butonul cu inel auriu este basul fundamental Do. Coloana din dreapta lui este Sol, cea din stânga Fa – pe instrument: deasupra și dedesubt.')),
      h('div.card', h('h3', 'Claviatura reală'), h('p.small', 'Aici clapele sunt desenate orizontal. Pe acordeon stau vertical, cu notele joase sus, spre bărbie.'))));
  }

  /* ---------- tab: Acompaniament ---------- */
  const PROGS = [
    { n: 'Do – Fa – Sol7 – Do', ch: ['Do', 'Fa', 'Sol7', 'Do'] },
    { n: 'Do – La m – Fa – Sol7', ch: ['Do', 'Lam', 'Fa', 'Sol7'] },
    { n: 'Do – Do – Sol7 – Sol7 – Sol7 – Sol7 – Do – Do', ch: ['Do', 'Do', 'Sol7', 'Sol7', 'Sol7', 'Sol7', 'Do', 'Do'] },
    { n: 'La m – Re m – Mi7 – La m', ch: ['Lam', 'Rem', 'Mi7', 'Lam'] },
    { n: 'Sol – Do – Re7 – Sol', ch: ['Sol', 'Do', 'Re7', 'Sol'] },
    { n: 'Re m – Sol7 – Do – La m', ch: ['Rem', 'Sol7', 'Do', 'Lam'] },
    { n: 'Fa – Si♭ – Do7 – Fa', ch: ['Fa', 'Si♭', 'Do7', 'Fa'] },
  ];
  function renderAccomp(el) {
    accomp(el, { pat: 'mars', prog: PROGS[0].ch, alt: true, altToggle: true, cols: [1, 2, 3, 4, 5, 6, 7, 8, 9], rows: [0, 1, 2, 3, 4], pick: { pats: ['mars', 'vals', 'tango', 'hora'], progs: PROGS } });
    el.append(h('div.grid',
      h('div.card', h('h3', 'Marș 2/4'), h('p.small', 'Bas pe timpi, acord pe „și”: bas – acord – cvintă – acord, în optimi egale și scurte.')),
      h('div.card', h('h3', 'Vals 3/4'), h('p.small', 'Um-pa-pa: bas pe 1, acord pe 2 și 3. Basul alternează fundamentală–cvintă de la o măsură la alta.')),
      h('div.card', h('h3', 'Tango 4/4'), h('p.small', 'Patru timpi apăsați, marcato: bas pe 1, acord pe 2, 3 și 4, cu basul cvintei strecurat pe ultimul „și” ca anacruză spre măsura următoare.')),
      h('div.card', h('h3', 'Horă 6/8'), h('p.small', 'Legănat, lung–scurt: bas (două optimi) – acord (o optime), de două ori pe măsură. Tempoul afișat numără pulsul mare (două pe măsură).'))));
  }

  /* ---------- tab: Antrenament ---------- */
  function renderTrain(el) {
    /* găsește basul */
    const LV = {
      usor: { n: 'Ușor: bași fundamentali', cols: [2, 3, 4, 5, 6, 7], rows: [1] },
      mediu: { n: 'Mediu: bași, contrabași, major', cols: [1, 2, 3, 4, 5, 6, 7, 8], rows: [0, 1, 2] },
      greu: { n: 'Greu: toată grila', cols: COLS.map((_, i) => i), rows: [0, 1, 2, 3, 4, 5] },
    };
    let lv = 'usor', target = null, score = 0, tries = 0, streak = 0, miss = 0, grid = null, lab = true, t1 = 0;
    let best = S.store.get('acordeon.best', 0);
    const prompt = h('p', { style: { fontSize: '1.15rem', fontWeight: '700' }, 'aria-live': 'polite' });
    const fb = h('p.small.acordeon-info');
    const sc = h('span.acordeon-score.num', '0 / 0');
    const meta = h('span.small.muted.num');
    const holder = h('div');
    const upd = () => { sc.textContent = score + ' / ' + tries; meta.textContent = 'Serie: ' + streak + ' · Cea mai bună serie: ' + best; };
    function ask() {
      const L = LV[lv]; let r, c;
      do { r = L.rows[Math.floor(Math.random() * L.rows.length)]; c = L.cols[Math.floor(Math.random() * L.cols.length)]; } while (target && target.r === r && target.c === c);
      target = { r, c }; miss = 0;
      grid.clear('ok'); grid.clear('no'); grid.clear('use');
      prompt.textContent = 'Găsește: ' + (r === 0 ? 'contrabasul din coloana ' + COLS[c] + ' (sună ' + spell(COLS[c], 4, 2) + ')' : r === 1 ? 'basul fundamental ' + COLS[c] : ROWS[r].n.toLowerCase() + ' ' + chLabel(COLS[c] + SUF[r]).replace(/M$/, ' major'));
    }
    function tap(r, c) {
      tapBtn(r, c);
      if (!target || t1) return;
      tries++;
      if (r === target.r && c === target.c) {
        score++; streak++; if (streak > best) { best = streak; S.store.set('acordeon.best', best); }
        grid.mark(r, c, 'ok'); fb.textContent = 'Corect! ' + btnInfo(r, c); fb.className = 'small acordeon-info good';
        t1 = setTimeout(() => { t1 = 0; ask(); }, 900);
      } else {
        streak = 0; miss++; grid.clear('no'); grid.mark(r, c, 'no');
        fb.textContent = 'Ai apăsat: ' + btnInfo(r, c) + (miss >= 2 ? ' Butonul căutat are acum contur verde.' : ' Numără coloanele pornind de la Do-ul marcat.'); fb.className = 'small acordeon-info bad';
        if (miss >= 2) grid.mark(target.r, target.c, 'use');
      }
      upd();
    }
    function build() {
      clearTimeout(t1); t1 = 0;
      grid = stradella({ cols: LV[lv].cols, rows: LV[lv].rows, tap });
      grid.labels(lab); holder.replaceChildren(grid.el); target = null; fb.textContent = ''; ask(); upd();
    }
    const tog = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { lab = !lab; grid.labels(lab); tog.setAttribute('aria-pressed', String(!lab)); } }, 'Fără nume pe butoane');
    S.onLeave(() => clearTimeout(t1));
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Găsește basul'), h('div.col', { style: { gap: '0', alignItems: 'flex-end' } }, sc, meta)),
      seg(Object.keys(LV).map((k) => [k, LV[k].n]), lv, (v) => { lv = v; score = tries = streak = 0; build(); }),
      prompt, holder, fb, h('div.row', tog, h('button.btn', { type: 'button', onclick: () => { score = tries = streak = 0; build(); } }, 'De la capăt')),
      h('p.small.muted', 'Când merge ușor, ascunde numele: rămâne doar Do-ul marcat, ca pe instrumentul adevărat.')));
    build();

    /* ritm um-pa */
    let mode = 2, exp = [], hits = 0, total = 0, m = null;
    const cells = h('div.acordeon-cells'), rfb = h('p.acordeon-info', 'Pornește metronomul, apoi apasă BAS pe „um” și ACORD pe „pa”.'), rsc = h('span.acordeon-score.num', '0 / 0');
    const drawCells = () => cells.replaceChildren(...(mode === 2 ? ['um', 'pa'] : ['um', 'pa', 'pa']).map((w, i) => h('div.acordeon-cell', h('b', String(i + 1)), h('i', w))));
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { if (m.running) m.stop(); else { exp = []; hits = total = 0; rsc.textContent = '0 / 0'; m.steps = mode; m.start(); startBtn.textContent = '■ Oprește'; } } }, '▶ Pornește');
    const bpmLab = h('span.num.small', '76 BPM');
    const bpmR = h('input', { type: 'range', min: 50, max: 140, value: 76, 'aria-label': 'Tempo', oninput: () => { m.bpm = +bpmR.value; bpmLab.textContent = m.bpm + ' BPM'; } });
    m = S.metronome({ bpm: 76, steps: 2, click: true,
      onSchedule(step, time) { exp.push({ time, kind: step === 0 ? 'bas' : 'acord', used: false }); if (exp.length > 12) exp.shift(); },
      onStep(step) { [...cells.children].forEach((c, i) => c.classList.toggle('on', i === step)); },
      onStop() { startBtn.textContent = '▶ Pornește'; [...cells.children].forEach((c) => c.classList.remove('on')); } });
    function hit(kind) {
      if (kind === 'bas') tapBtn(1, CDO, 0.22); else tapBtn(2, CDO, 0.16);
      if (!m.running) { rfb.textContent = 'Pornește întâi metronomul.'; rfb.className = 'acordeon-info'; return; }
      const now = A.now(); let bestE = null;
      exp.forEach((e) => { if (!bestE || Math.abs(e.time - now) < Math.abs(bestE.time - now)) bestE = e; });
      if (!bestE) return;
      total++;
      const dt = now - bestE.time, ms = Math.round(Math.abs(dt) * 1000);
      if (bestE.kind !== kind) { rfb.textContent = 'Pe acest timp venea ' + (bestE.kind === 'bas' ? 'basul („um”).' : 'acordul („pa”).'); rfb.className = 'acordeon-info bad'; }
      else if (bestE.used) { rfb.textContent = 'O singură apăsare pe timp.'; rfb.className = 'acordeon-info bad'; }
      else if (Math.abs(dt) <= 0.11) { bestE.used = true; hits++; rfb.textContent = 'Bine! (' + ms + ' ms ' + (dt < 0 ? 'înainte' : 'după') + ')'; rfb.className = 'acordeon-info good'; }
      else { bestE.used = true; rfb.textContent = (dt < 0 ? 'Prea devreme' : 'Prea târziu') + ' cu ' + ms + ' ms.'; rfb.className = 'acordeon-info bad'; }
      rsc.textContent = hits + ' / ' + total;
    }
    const mk = (kind, text) => { const b = h('button.btn.acordeon-big', { type: 'button' }, text); b.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(kind); }); b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); hit(kind); } }); return b; };
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT') return;
      if (e.code === 'KeyF') { e.preventDefault(); hit('bas'); } else if (e.code === 'KeyJ') { e.preventDefault(); hit('acord'); }
    };
    window.addEventListener('keydown', kd);
    S.onLeave(() => window.removeEventListener('keydown', kd));
    drawCells();
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Ritm: um-pa cu metronomul'), rsc),
      seg([[2, '2/4: um-pa'], [3, '3/4: um-pa-pa']], 2, (v) => { mode = v; m.stop(); drawCells(); }),
      cells, h('div.row', mk('bas', 'BAS (F)'), mk('acord', 'ACORD (J)')),
      h('div.row', startBtn, h('label.row.small', { style: { gap: '8px' } }, 'Tempo', bpmR), bpmLab), rfb,
      h('p.small.muted', 'Clicul ascuțit este timpul 1. Apasă exact pe clic: basul pe 1, acordul pe ceilalți timpi. Se punctează apăsările la mai puțin de 110 ms de bătaie.')));
  }

  /* ---------- tab: Piese ---------- */
  function renderPieces(el) {
    const holder = h('div.col');
    let cur = null;
    const show = (id) => { if (cur) cur.stop(); allOff(); holder.replaceChildren(); cur = pieceWidget(holder, PIECES[id], id === 'oda' ? { lo: 60, hi: 72 } : {}); };
    el.append(seg(Object.keys(PIECES).map((k) => [k, PIECES[k].title]), 'clementine', show), holder,
      h('p.small.muted', 'Pe clape se aprinde nota melodiei, pe bași butonul care sună; conturul verde arată toate butoanele de care ai nevoie în piesă. Burduful desenat îți arată unde se schimbă direcția.'));
    show('clementine');
  }

  /* ---------- tab: Referință ---------- */
  function renderRef(el) {
    const info = h('p.acordeon-info', 'Apasă orice buton: afli numele lui și notele care sună.');
    const grid = stradella({ onDown: (r, c) => { info.textContent = btnInfo(r, c); } });
    el.append(h('div.stage', h('h3', 'Grila Stradella: 12 coloane × 6 rânduri'), h('span.small.muted', 'Coloanele urmează cercul cvintelor. Rândul de sus este cel de lângă burduf. Un acordeon de 120 de bași are 20 de coloane (unele note se repetă enarmonic).'), grid.el, info));
    const table = (head, rows) => h('table.acordeon-table', h('thead', h('tr', head.map((x) => h('th', x)))), h('tbody', rows.map((r) => h('tr', r.map((x) => h('td', x))))));
    el.append(h('div.grid', { style: { gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' } },
      h('div.card', h('h3', 'Rândurile, pe coloana Do'), table(['Rând', 'Sună'], ROWS.map((r, i) => [(i + 1) + '. ' + r.n, btnNotes(i, CDO).join(' – ')])), h('p.small.muted', 'Septima nu are cvintă; micșoratul sună ca un acord de septimă micșorată fără cvinta micșorată.')),
      h('div.card', h('h3', 'Digitația mâinii stângi'), table(['Buton', 'Deget'], [['Bas fundamental', '4'], ['Acord major', '3'], ['Acord minor', '3 (sau 2)'], ['Acord de septimă', '2'], ['Basul cvintei (coloana de deasupra)', '2'], ['Contrabas', '3 sau 5, după pasaj']]), h('p.small.muted', 'Degetul mare al stângii nu cântă: stă pe marginea cutiei și apasă supapa de aer.')),
      h('div.card', h('h3', 'Acordurile unei tonalități'), table(['Tonalitate', 'Subdominantă · Tonică · Dominantă'], [['Do major', 'Fa · Do · Sol7'], ['Sol major', 'Do · Sol · Re7'], ['Fa major', 'Si♭ · Fa · Do7'], ['Re major', 'Sol · Re · La7'], ['La minor', 'Re m · La m · Mi7'], ['Re minor', 'Sol m · Re m · La7']]), h('p.small.muted', 'Mereu trei coloane vecine, cu tonica la mijloc.')),
      h('div.card', h('h3', 'Registre uzuale'), table(['Nume', 'Ancii'], [['Fagot', '16′'], ['Clarinet', '8′'], ['Piccolo', '4′'], ['Bandoneon', '16′ + 8′'], ['Vioară / musette', '8′ + 8′ (dezacordate)'], ['Oboi', '8′ + 4′'], ['Orgă', '16′ + 4′'], ['Master', 'toate']]), h('p.small.muted', '16′ sună cu o octavă mai jos decât e scris, 4′ cu o octavă mai sus.')),
      h('div.card', h('h3', 'Tipare bas–acord'), table(['Măsură', 'Tipar'], [['2/4', 'bas · acord'], ['3/4 (vals)', 'bas · acord · acord'], ['4/4', 'bas · acord · cvintă · acord'], ['6/8 (horă)', 'bas – · acord | cvintă – · acord']])),
      h('div.card', h('h3', 'Gama Do major în bas'), table(['Notă', 'Buton'], [['Do', 'bas, coloana Do'], ['Re', 'bas, coloana Re'], ['Mi', 'contrabas, coloana Do'], ['Fa', 'bas, coloana Fa'], ['Sol', 'bas, coloana Sol'], ['La', 'contrabas, coloana Fa'], ['Si', 'contrabas, coloana Sol']]))));
  }

  S.register({
    id: 'acordeon',
    name: 'Acordeon',
    family: 'Clape',
    tagline: 'Clape în dreapta, bași Stradella în stânga și burduful care le dă viață.',
    intro: 'Melodie pe clape, „um-pa” pe bași și un burduf care respiră odată cu fraza. Înveți sistemul Stradella pornind de la Do-ul marcat și ajungi la un vals cu ambele mâini.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'acompaniament', label: 'Acompaniament', render: renderAccomp },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderPieces },
      { id: 'referinta', label: 'Referință', render: renderRef },
    ],
    _test: { compile, PIECES, btnMidis, btnNotes, btnLabel, accEvents, PATS, parseCh, COLS },
  });
})();
