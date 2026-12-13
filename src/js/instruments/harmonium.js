/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul HARMONIUM (harmoniumul indian portabil, cu burduf pompat cu mâna stângă). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'harmonium';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ================= nume de note ================= */
  const RO_S = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const RO_F = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const IN_S = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const IN_F = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const TONICS = [ // numele tonicii în meniuri (ortografie uzuală)
    { pc: 0, ro: 'Do', int: 'C' }, { pc: 1, ro: 'Do♯', int: 'C♯' }, { pc: 2, ro: 'Re', int: 'D' }, { pc: 3, ro: 'Mi♭', int: 'E♭' },
    { pc: 4, ro: 'Mi', int: 'E' }, { pc: 5, ro: 'Fa', int: 'F' }, { pc: 6, ro: 'Fa♯', int: 'F♯' }, { pc: 7, ro: 'Sol', int: 'G' },
    { pc: 8, ro: 'La♭', int: 'A♭' }, { pc: 9, ro: 'La', int: 'A' }, { pc: 10, ro: 'Si♭', int: 'B♭' }, { pc: 11, ro: 'Si', int: 'B' },
  ];
  const pcOf = (m) => ((m % 12) + 12) % 12;
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(pcOf(m));
  const oct = (m) => Math.floor(m / 12) - 1;
  // Solfegiu indian pe treptele albe față de Sa = Do
  const SARGAM = { 0: 'Sa', 2: 'Re', 4: 'Ga', 5: 'Ma', 7: 'Pa', 9: 'Dha', 11: 'Ni' };
  const SA7 = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'];
  const WHITE_RO = { 0: 'Do', 2: 'Re', 4: 'Mi', 5: 'Fa', 7: 'Sol', 9: 'La', 11: 'Si' };
  const WHITE_IN = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'B' };
  const roFull = (m) => (isBlack(m) ? RO_S[pcOf(m)] + ' / ' + RO_F[pcOf(m)] : WHITE_RO[pcOf(m)]);
  const FLAT_MAJ = [5, 10, 3, 8, 1], FLAT_MIN = [0, 2, 3, 5, 7, 10];
  // numele unei clase de înălțime într-o tonalitate (major/minor), cu bemoli sau diezi după caz
  const pcName = (pc, tonic, minor) => ((minor ? FLAT_MIN : FLAT_MAJ).includes(tonic) ? RO_F : RO_S)[pc];

  /* ================= motor sonor: ancii libere + burduf ================= */
  const eng = { p: 0.5, bus: null, filt: null, last: 0, count: 0, drone: null, droneMidi: 48, coupler: false, vf: new Set() };
  function ensureBus() {
    const c = A.ctx();
    if (!eng.bus || eng.ctx !== c) {
      eng.ctx = c; eng.bus = c.createGain(); eng.filt = c.createBiquadFilter();
      eng.filt.type = 'lowpass'; eng.filt.frequency.value = 2400; eng.filt.Q.value = 0.5;
      eng.bus.gain.value = 0; eng.bus.connect(eng.filt); eng.filt.connect(A.out);
    }
    return c;
  }
  // volumul în funcție de presiune: sub ~45% scade, sub 3% dispare
  const vol = (p) => (p < 0.03 ? 0 : p < 0.45 ? Math.pow(p / 0.45, 1.5) : 1 + Math.max(0, p - 0.85) * 1.2);
  const ZONE = [0.45, 0.85];
  eng.pump = () => { eng.p = Math.min(1, eng.p + 0.15); };
  eng.fill = (v) => { eng.p = Math.max(eng.p, v || 0.7); };
  eng.step = () => {
    const t = performance.now(), dt = Math.min(0.1, Math.max(0, (t - eng.last) / 1000)); eng.last = t;
    eng.p = Math.max(0, eng.p - (0.01 + 0.025 * Math.min(4, eng.count)) * dt);
    if (eng.bus) {
      const c = eng.ctx;
      eng.bus.gain.setTargetAtTime(vol(eng.p) * 0.9, c.currentTime, 0.05);
      eng.filt.frequency.setTargetAtTime(1300 + 1500 * Math.min(1, eng.p), c.currentTime, 0.08);
    }
    return dt;
  };
  // Voce de ancie: sawtooth + square ușor dezacordate -> lowpass ~2 kHz -> atac moale, fără decay.
  function voice(midi, o = {}) {
    const c = ensureBus(), t = Math.max(o.when || 0, c.currentTime), f = M.freq(midi);
    const o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain(), lp = c.createBiquadFilter(), env = c.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f;
    o1.detune.value = -4; o2.detune.value = 5; g2.gain.value = 0.4;
    lp.type = 'lowpass'; lp.frequency.value = o.cut || 2000; lp.Q.value = 0.6;
    const g = o.gain == null ? 0.11 : o.gain;
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(g, t + 0.05);
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(env); env.connect(eng.bus);
    o1.start(t); o2.start(t);
    const live = o.dur == null;
    if (live) eng.count++;
    let done = false;
    const v = {
      stop(at) {
        if (done) return; done = true; if (live) eng.count = Math.max(0, eng.count - 1);
        const now = c.currentTime, e = Math.max(at || 0, now);
        if (e <= now + 0.01) { env.gain.cancelScheduledValues(now); env.gain.setValueAtTime(env.gain.value, now); }
        env.gain.setTargetAtTime(0, e, 0.045);
        try { o1.stop(e + 0.4); o2.stop(e + 0.4); } catch (x) { /* deja oprit */ }
        eng.vf.delete(v);
      },
    };
    eng.vf.add(v);
    if (!live) v.stop(t + o.dur);
    return v;
  }
  function setDrone(on, midi) {
    if (eng.drone) { eng.drone.forEach((v) => v.stop()); eng.drone = null; }
    if (on) { eng.droneMidi = midi; eng.drone = [voice(midi, { gain: 0.08, cut: 900 }), voice(midi + 12, { gain: 0.05, cut: 900 })]; }
  }
  function stopAll() { setDrone(false); [...eng.vf].forEach((v) => v.stop()); eng.count = 0; }

  /* ================= CSS ================= */
  function css() {
    if (document.getElementById('harm-css')) return;
    document.head.append(h('style', { id: 'harm-css' }, `
.harm-ctl { display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
.harm-pump { min-height:52px; padding:8px 22px; font-size:1.05rem; touch-action:manipulation; user-select:none; -webkit-user-select:none; }
.harm-pump.hit { transform:scale(.95); }
.harm-bel { display:flex; flex-direction:column; gap:4px; flex:1 1 220px; min-width:180px; }
.harm-meter { position:relative; height:22px; border-radius:6px; background:#1d2b28; border:1px solid var(--stage-line); overflow:hidden; }
.harm-zone { position:absolute; top:0; bottom:0; left:45%; width:40%; background:rgba(95,195,145,.22); border-left:1px dashed #5fc391; border-right:1px dashed #5fc391; }
.harm-fill { position:absolute; left:0; top:0; bottom:0; width:0; background:#e0a443; opacity:.9; transition:background .15s; }
.harm-fill.ok { background:#5fc391; } .harm-fill.hi { background:#ef7d70; }
.harm-bel-t { display:flex; justify-content:space-between; font-size:.82rem; color:#9db0aa; gap:8px; }
.harm-pleats { height:16px; border-radius:3px; background:repeating-linear-gradient(90deg,#6b3f26 0 6px,#8a5736 6px 12px); transition:width .15s; min-width:30px; max-width:100%; }
.harm-kbwrap { padding-bottom:6px; }
.harm-kb { position:relative; height:150px; user-select:none; -webkit-user-select:none; margin:0 auto; }
.harm-w, .harm-b { position:absolute; top:0; display:flex; align-items:flex-end; justify-content:center; cursor:pointer; transition:background .08s, box-shadow .12s; }
.harm-w { height:150px; background:#f4efe3; border:1px solid #6d6a60; border-radius:0 0 7px 7px; color:#2a2a2a; font-size:.74rem; font-weight:700; padding-bottom:6px; text-align:center; line-height:1.15; }
.harm-b { height:92px; background:#1b1b1b; border:1px solid #000; border-radius:0 0 5px 5px; z-index:2; color:#ddd; font-size:.6rem; }
.harm-w.sa { background:#fbe9c0; }
.harm-w.hint { background:#cfe9dc; } .harm-b.hint { background:#2f6d58; }
.harm-w.root { background:#f0cf8a; } .harm-b.root { background:#8a5a12; }
.harm-w.target, .harm-b.target { box-shadow:0 0 0 3px #e0a443, 0 0 16px 4px rgba(224,164,67,.85); z-index:3; }
.harm-w.down { background:#e0a443; transform:translateY(2px); } .harm-b.down { background:#a9690a; }
.harm-w.good { background:#8fd6b0; } .harm-w.bad, .harm-b.bad { background:#ef7d70; }
.harm-stops { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.harm-read { min-height:1.5em; font-weight:700; }
.harm-big { font-family:var(--font-display); font-size:1.5rem; font-weight:800; }
.harm-seq { display:flex; flex-wrap:wrap; gap:4px; }
.harm-seq span { padding:2px 7px; border-radius:6px; border:1px solid var(--line); font-size:.85rem; font-weight:600; min-width:2.2em; text-align:center; }
.harm-seq span.done { background:var(--good); color:var(--surface); border-color:var(--good); }
.harm-seq span.cur { border-color:var(--brass); background:var(--brass-soft); }
.harm-anat { width:100%; max-width:560px; height:auto; }
.harm-anat .p { fill:var(--surface); stroke:var(--ink); stroke-width:1.5; }
.harm-anat .p.on { fill:var(--brass-soft); stroke:var(--brass); stroke-width:3; }
.harm-anat text { fill:var(--ink); font:600 12px var(--font-body); }
.harm-chk { display:flex; gap:10px; align-items:flex-start; padding:6px 0; }
.harm-chk input { width:20px; height:20px; margin-top:2px; }
.harm-tbl { border-collapse:collapse; font-size:.9rem; }
.harm-tbl th, .harm-tbl td { border-bottom:1px solid var(--line); padding:5px 10px 5px 0; text-align:left; }
`));
  }

  /* ================= claviatură ================= */
  function keyboard(lo, hi, handlers) {
    let W = 38; const BW = 24, whites = [];
    for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
    const el = h('div.harm-kb', { style: { width: whites.length * W + 'px' } }), keys = new Map();
    let labels = 'ro';
    const wIndex = (m) => whites.indexOf(m);
    for (let m = lo; m <= hi; m++) {
      let k;
      if (!isBlack(m)) k = h('div.harm-w', { 'data-m': m, style: { left: wIndex(m) * W + 'px', width: W + 'px' }, role: 'button', 'aria-label': roFull(m) + ' ' + oct(m) });
      else { const left = (wIndex(m - 1) + 1) * W - BW / 2; k = h('div.harm-b', { 'data-m': m, style: { left: left + 'px', width: BW + 'px' }, role: 'button', 'aria-label': roFull(m) + ' ' + oct(m), title: roFull(m) }); }
      keys.set(m, k); el.append(k);
    }
    function setLabels(mode) {
      labels = mode;
      keys.forEach((k, m) => {
        if (isBlack(m)) return;
        const p = pcOf(m), c = p === 0;
        let t = '';
        if (mode === 'ro') t = WHITE_RO[p] + (c ? oct(m) : '');
        else if (mode === 'in') t = SARGAM[p];
        else if (mode === 'int') t = WHITE_IN[p] + (c ? oct(m) : '');
        k.textContent = t; k.classList.toggle('sa', p === 0 && mode !== 'none');
      });
    }
    const dn = (e) => {
      const k = e.target.closest('[data-m]'); if (!k) return;
      e.preventDefault(); const m = +k.dataset.m, id = 'p' + e.pointerId;
      handlers.down(m, id);
      const up = () => { handlers.up(id); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      kb.cleanups.push(() => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); });
    };
    el.addEventListener('pointerdown', dn);
    const kb = { el, keys, setLabels, cleanups: [], mark(m, cls, on) { const k = keys.get(m); if (k) k.classList.toggle(cls, !!on); }, clear(cls) { keys.forEach((k) => k.classList.remove(cls)); }, get labels() { return labels; } };
    setLabels(st.get('labels', 'ro'));
    return kb;
  }

  const CKEYS = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75, ';': 76 };

  /* ================= „scena”: claviatură + burduf + opriri ================= */
  // opțiuni: lo, hi, stops (dronă+coupler), tonic (alege Sa), autoToggle, auto, onDown(m, heldBefore, held), onUp(m), onFrame(dt, p)
  function stage(o) {
    css();
    o = Object.assign({ lo: 60, hi: 72, stops: false, tonic: false, autoToggle: false, auto: false, bellows: true }, o);
    const sg = { trans: o.tonic ? st.get('trans', 0) : 0, coupler: false, auto: o.auto, held: new Map(), timers: [], dead: false, droneOn: false };
    const kb = keyboard(o.lo, o.hi, { down: noteOn, up: noteOff });
    if (o.labels) kb.setLabels(o.labels);
    const fill = h('div.harm-fill'), zone = h('div.harm-zone'), meter = h('div.harm-meter', { role: 'img', 'aria-label': 'Presiunea burdufului' }, zone, fill);
    const pct = h('span.num', '0%'), msg = h('span', '');
    const pleats = h('div.harm-pleats');
    const pump = h('button.btn.primary.harm-pump', { type: 'button', 'aria-label': 'Pompează burduful (Spațiu)' }, 'Pompează burduful (Spațiu)');
    pump.addEventListener('pointerdown', (e) => { e.preventDefault(); doPump(); });
    pump.addEventListener('click', (e) => { if (e.detail === 0) doPump(); });
    function doPump() { A.ctx(); ensureBus(); eng.pump(); pump.classList.add('hit'); setTimeout(() => pump.classList.remove('hit'), 110); if (o.onPump) o.onPump(); }
    const bel = h('div.harm-bel', h('div.harm-bel-t', h('span', 'Burduf: presiune'), pct, msg), meter, pleats);
    const ctl = h('div.harm-ctl', o.bellows ? [pump, bel] : null);
    const stops = h('div.harm-stops');
    const readout = h('div.harm-read.muted', 'Apasă o clapă.');
    sg.readout = readout;
    let droneBtn, coupBtn, autoBtn, tonicSel;
    if (o.stops) {
      droneBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { A.ctx(); ensureBus(); sg.setDrone(!sg.droneOn); } }, 'Dronă (Sa)');
      coupBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { sg.coupler = !sg.coupler; coupBtn.setAttribute('aria-pressed', sg.coupler); } }, 'Coupler (octavă dublă)');
      stops.append(h('span.muted.small', 'Opriri:'), droneBtn, coupBtn);
    }
    if (o.tonic) {
      tonicSel = h('select.input', { 'aria-label': 'Tonica Sa (transpunere)', onchange: () => { sg.setTrans(+tonicSel.value); } },
        [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((t) => { const T = TONICS[pcOf(t)]; return h('option', { value: t, selected: t === sg.trans }, T.ro + ' (' + T.int + ')'); }));
      stops.append(h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Sa =', tonicSel));
    }
    if (o.autoToggle) {
      autoBtn = h('button.btn', { type: 'button', 'aria-pressed': String(sg.auto), onclick: () => { sg.auto = !sg.auto; autoBtn.setAttribute('aria-pressed', sg.auto); } }, 'Burduf automat');
      stops.append(autoBtn);
    }
    const lblSel = h('select.input', { 'aria-label': 'Etichetele clapelor', onchange: () => { kb.setLabels(lblSel.value); st.set('labels', lblSel.value); } },
      [['ro', 'Do Re Mi'], ['in', 'Sa Re Ga'], ['int', 'C D E'], ['none', 'fără etichete']].map(([v, t]) => h('option', { value: v, selected: v === kb.labels }, t)));
    if (o.labelSel !== false) stops.append(h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Etichete', lblSel));
    const wrap = h('div.scroll-x.harm-kbwrap', kb.el);
    sg.el = h('div.col', { style: { gap: '12px' } }, ctl, stops.children.length ? stops : null, wrap, readout);
    sg.kb = kb;
    const midiOut = (m) => m + sg.trans;
    sg.setTrans = (t) => { sg.trans = t; st.set('trans', t); if (sg.droneOn) sg.setDrone(true); updRead(); };
    function updRead() { const T = TONICS[pcOf(sg.trans)]; sg.tonicTxt = 'Sa = ' + T.ro + ' (' + T.int + ')'; }
    updRead();
    sg.setDrone = (on) => {
      sg.droneOn = on; if (droneBtn) droneBtn.setAttribute('aria-pressed', on);
      if (on) { ensureBus(); setDrone(true, 48 + sg.trans); } else setDrone(false);
    };
    // pornește o notă ținută
    function noteOn(m, id) {
      if (sg.dead || sg.held.has(id)) return;
      A.ctx(); ensureBus();
      if (sg.auto) eng.fill(0.7);
      const before = sg.held.size, vs = [voice(midiOut(m))];
      if (sg.coupler) vs.push(voice(midiOut(m) + 12, { gain: 0.07 }));
      sg.held.set(id, { m, vs }); kb.mark(m, 'down', true);
      readout.textContent = roFull(m) + ' ' + oct(m) + (WHITE_IN[pcOf(m)] || IN_S[pcOf(m)] ? '  (' + (isBlack(m) ? IN_S[pcOf(m)] + '/' + IN_F[pcOf(m)] : WHITE_IN[pcOf(m)]) + oct(m) + ')' : '') + (SARGAM[pcOf(m)] ? '  —  ' + SARGAM[pcOf(m)] : '');
      if (o.onDown) o.onDown(m, before, new Set([...sg.held.values()].map((x) => x.m)));
    }
    function noteOff(id) {
      const n = sg.held.get(id); if (!n) return;
      n.vs.forEach((v) => v.stop()); sg.held.delete(id);
      if (![...sg.held.values()].some((x) => x.m === n.m)) kb.mark(n.m, 'down', false);
      if (o.onUp) o.onUp(n.m);
    }
    sg.noteOn = noteOn; sg.noteOff = noteOff;
    // redare programată (ascultare); aerul e „pompat automat”
    sg.sound = (ms, p = {}) => {
      const c = A.ctx(); ensureBus(); eng.fill(0.7);
      const t = p.when || c.currentTime;
      ms.forEach((m) => {
        voice(midiOut(m), { when: t, dur: p.dur || 0.6, gain: p.gain });
        if (sg.coupler) voice(midiOut(m) + 12, { when: t, dur: p.dur || 0.6, gain: 0.06 });
      });
    };
    sg.after = (ms, fn) => { const id = setTimeout(fn, ms); sg.timers.push(id); return id; };
    // secvență: [{m:[...], b: bătăi}] ; m gol = pauză
    sg.seq = (events, bpm, hl, done) => {
      sg.stopSeq(); const spb = 60 / bpm; let t = 0;
      events.forEach((ev) => {
        const at = t * spb * 1000, d = ev.b * spb;
        sg.after(at, () => { if (ev.m && ev.m.length) { sg.sound(ev.m, { dur: Math.max(0.12, d * 0.92) }); } if (hl) hl(ev, true); ev.m && ev.m.forEach((m) => kb.mark(m, 'down', true)); });
        sg.after(at + d * 0.92 * 1000, () => { ev.m && ev.m.forEach((m) => kb.mark(m, 'down', false)); if (hl) hl(ev, false); });
        t += ev.b;
      });
      sg.after(t * spb * 1000 + 50, () => done && done());
    };
    sg.stopSeq = () => { sg.timers.forEach(clearTimeout); sg.timers = []; kb.keys.forEach((k, m) => { if (![...sg.held.values()].some((x) => x.m === m)) k.classList.remove('down'); }); };
    // tastatura calculatorului
    const kd = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target, tn = tg && tg.tagName;
      if (tn === 'INPUT' || tn === 'SELECT' || tn === 'TEXTAREA') return;
      if (e.code === 'Space') { if (tn === 'BUTTON') return; e.preventDefault(); if (!e.repeat && o.bellows) doPump(); return; }
      const m = CKEYS[e.key.toLowerCase()];
      if (m == null || e.repeat || m < o.lo || m > o.hi || tn === 'BUTTON' && e.key === ' ') return;
      noteOn(m, 'k' + m);
    };
    const ku = (e) => { const m = CKEYS[e.key.toLowerCase()]; if (m != null) noteOff('k' + m); };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    // cadrul de animație
    let raf = 0;
    const frame = () => {
      if (sg.dead) return;
      const dt = eng.step(), p = eng.p;
      fill.style.width = Math.round(p * 100) + '%'; fill.classList.toggle('ok', p >= ZONE[0] && p <= ZONE[1]); fill.classList.toggle('hi', p > ZONE[1]);
      pct.textContent = Math.round(p * 100) + '%';
      pleats.style.width = 30 + Math.round(p * 70) + '%';
      msg.textContent = p < 0.03 ? 'burduf gol' : p < ZONE[0] ? 'prea puțin aer' : p <= ZONE[1] ? 'presiune bună' : 'prea multă presiune';
      if (o.onFrame) o.onFrame(dt, p);
      raf = requestAnimationFrame(frame);
    };
    sg.destroy = () => {
      if (sg.dead) return; sg.dead = true; cancelAnimationFrame(raf); sg.stopSeq();
      document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku);
      kb.cleanups.forEach((f) => f()); stopAll();
    };
    S.onLeave(sg.destroy);
    eng.last = performance.now(); raf = requestAnimationFrame(frame);
    return sg;
  }

  /* ================= piese (note, durate în bătăi) ================= */
  const N = (s) => s.split(' ').map((x) => { const [m, b] = x.split(':'); return [+m, b ? +b : 1]; });
  const PIECES = [
    { id: 'oda', title: 'Odă bucuriei (Beethoven)', note: 'Melodie din domeniul public, în Do major, doar linia melodică.', bpm: 84,
      notes: N('64 64 65 67 67 65 64 62 60 60 62 64 64:1.5 62:.5 62:2 64 64 65 67 67 65 64 62 60 60 62 64 62:1.5 60:.5 60:2'), lo: 60, hi: 72 },
    { id: 'jacques', title: 'Frère Jacques (tradițional francez)', note: 'Cântec tradițional (domeniul public), în Do major. Ultima frază coboară la Sol grav.', bpm: 84,
      notes: N('60 62 64 60 60 62 64 60 64 65 67:2 64 65 67:2 67:.5 69:.5 67:.5 65:.5 64 60 67:.5 69:.5 67:.5 65:.5 64 60 60 55 60:2 60 55 60:2'), lo: 55, hi: 72 },
    { id: 'twinkle', title: 'Ah! vous dirai-je, maman (melodie tradițională)', note: 'Melodie tradițională franceză, cunoscută în multe limbi (domeniul public). În Do major.', bpm: 88,
      notes: N('60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2 67 67 65 65 64 64 62:2 67 67 65 65 64 64 62:2 60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2'), lo: 60, hi: 72 },
    { id: 'original', title: 'Cântec la dronă (motiv ORIGINAL)', note: 'Motiv original compus pentru această școală: arpegii pe acordurile Do și Re minor. Pornește dronă și cântă peste ea.', bpm: 76,
      notes: N('60 64 67 64 62 65 69 65 64 67 72 67 64 62 60:2 72 67 64 67 69 65 62 65 67 64 60 64 62:1 67:1 60:3'), lo: 60, hi: 72, drone: true },
  ];
  const noteTxt = (m) => (SARGAM[pcOf(m)] ? WHITE_RO[pcOf(m)] + ' (' + SARGAM[pcOf(m)] + ')' : roFull(m));

  // widget „urmează lumina”: asculți melodia sau o cânți nota cu nota
  function pieceWidget(box, piece, o = {}) {
    const stg = stage({ lo: piece.lo || 60, hi: Math.max(piece.hi || 72, 72), autoToggle: true, stops: !!piece.drone, labels: o.labels, onDown: onKey });
    const seq = h('div.harm-seq'), info = h('div.harm-read', ''), best = h('span.muted.small', '');
    let idx = 0, mistakes = 0, legato = 0, playing = false, runMode = false;
    const chips = piece.notes.map((n, i) => h('span', { title: roFull(n[0]) }, WHITE_RO[pcOf(n[0])] || roFull(n[0])));
    chips.forEach((c) => seq.append(c));
    const bestKey = 'best.' + piece.id;
    const showBest = () => { const b = st.get(bestKey, null); best.textContent = b == null ? 'Încă fără record.' : 'Cel mai bun rezultat: ' + b + (b === 1 ? ' greșeală' : ' greșeli'); };
    const redraw = () => {
      chips.forEach((c, i) => { c.classList.toggle('done', i < idx); c.classList.toggle('cur', runMode && i === idx); });
      stg.kb.clear('target');
      if (runMode && idx < piece.notes.length) stg.kb.mark(piece.notes[idx][0], 'target', true);
    };
    function onKey(m, before) {
      if (!runMode) return;
      if (o.trackLegato && before > 0 && idx > 0) legato++;
      if (m === piece.notes[idx][0]) {
        idx++;
        if (idx >= piece.notes.length) {
          runMode = false; redraw();
          const b = st.get(bestKey, null); if (b == null || mistakes < b) st.set(bestKey, mistakes); showBest();
          info.className = 'harm-read good';
          info.textContent = 'Gata! Greșeli: ' + mistakes + (o.trackLegato ? '. Legato: ' + legato + ' din ' + (piece.notes.length - 1) + ' treceri.' : '.');
          startBtn.textContent = 'Din nou'; return;
        }
        info.className = 'harm-read'; info.textContent = 'Bine! Urmează: ' + noteTxt(piece.notes[idx][0]);
      } else {
        mistakes++; info.className = 'harm-read bad'; info.textContent = 'Nu e aceea. Caută clapa luminată: ' + noteTxt(piece.notes[idx][0]);
      }
      redraw();
    }
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { stg.stopSeq(); playing = false; idx = 0; mistakes = 0; legato = 0; runMode = true; info.className = 'harm-read'; info.textContent = 'Începe cu: ' + noteTxt(piece.notes[0][0]) + '. Pompează din când în când.'; startBtn.textContent = 'Reia de la început'; redraw(); } }, 'Urmează lumina');
    const listenBtn = h('button.btn', { type: 'button', onclick: () => {
      if (playing) { stg.stopSeq(); playing = false; listenBtn.textContent = 'Ascultă melodia'; return; }
      runMode = false; redraw(); playing = true; listenBtn.textContent = 'Oprește';
      if (piece.drone) stg.setDrone(true);
      stg.seq(piece.notes.map((n) => ({ m: [n[0]], b: n[1] })), piece.bpm, null, () => { playing = false; listenBtn.textContent = 'Ascultă melodia'; });
    } }, 'Ascultă melodia');
    showBest();
    box.append(h('div.stage', h('div.row', startBtn, listenBtn, best), seq, info, stg.el),
      h('p.muted.small', piece.note + ' Tastatura calculatorului: a s d f g h j k (Do–Do), w e t y u pentru clapele negre; Spațiu pompează. Poți bifa „Burduf automat” ca să te concentrezi doar pe notă.'));
    return stg;
  }

  /* ================= game și acorduri (teorie) ================= */
  const SCALES = [
    { id: 'maj', name: 'Majoră (Bilawal)', iv: [0, 2, 4, 5, 7, 9, 11, 12], minor: false },
    { id: 'min', name: 'Minoră naturală', iv: [0, 2, 3, 5, 7, 8, 10, 12], minor: true },
    { id: 'pmaj', name: 'Pentatonică majoră', iv: [0, 2, 4, 7, 9, 12], minor: false },
    { id: 'pmin', name: 'Pentatonică minoră', iv: [0, 3, 5, 7, 10, 12], minor: true },
  ];
  const DIA = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10] };
  const ROMAN = { maj: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'], min: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'] };
  // acorduri diatonice (triade) ale unei tonalități; întoarce {name, roman, ms}
  function triads(tonic, minor, hi) {
    const s = DIA[minor ? 'min' : 'maj'], base = 60 + tonic, out = [];
    for (let i = 0; i < 7; i++) {
      let ms = [base + s[i], base + s[(i + 2) % 7] + (i + 2 >= 7 ? 12 : 0), base + s[(i + 4) % 7] + (i + 4 >= 7 ? 12 : 0)];
      while (ms[2] > hi) ms = ms.map((x) => x - 12);
      const a = ms[1] - ms[0], b = ms[2] - ms[1], q = a === 4 && b === 3 ? '' : a === 3 && b === 4 ? ' minor' : ' dim';
      out.push({ name: pcName((tonic + s[i]) % 12, tonic, minor) + q, roman: ROMAN[minor ? 'min' : 'maj'][i], ms });
    }
    return out;
  }
  const triadOf = (rootMidi, minor) => [rootMidi, rootMidi + (minor ? 3 : 4), rootMidi + 7];

  function scaleEvents(tonic, iv) {
    const base = 60 + tonic, up = iv.map((x) => ({ m: [base + x], b: 1 }));
    return up.concat(up.slice(0, -1).reverse());
  }

  function chordsTab(el) {
    let tonic = st.get('ctonic', 0), type = st.get('ctype', 'maj');
    const stg = stage({ lo: 60, hi: 84, autoToggle: true, auto: true });
    const names = h('div.harm-seq'), sarg = h('div.muted.small'), chordRow = h('div.row'), info = h('div.harm-read', '');
    const tonSel = h('select.input', { 'aria-label': 'Tonica', onchange: () => { tonic = +tonSel.value; st.set('ctonic', tonic); refresh(); } },
      TONICS.map((t) => h('option', { value: t.pc, selected: t.pc === tonic }, t.ro + ' (' + t.int + ')')));
    const typeSel = h('select.input', { 'aria-label': 'Tipul gamei', onchange: () => { type = typeSel.value; st.set('ctype', type); refresh(); } },
      SCALES.map((s) => h('option', { value: s.id, selected: s.id === type }, s.name)));
    const listen = h('button.btn.primary', { type: 'button', onclick: () => { const sc = SCALES.find((x) => x.id === type); stg.seq(scaleEvents(tonic, sc.iv), 120); } }, 'Ascultă gama (urcă și coboară)');
    function refresh() {
      const sc = SCALES.find((x) => x.id === type), pcs = sc.iv.slice(0, -1).map((x) => (tonic + x) % 12);
      stg.stopSeq(); stg.kb.clear('hint'); stg.kb.clear('root'); stg.kb.clear('target');
      stg.kb.keys.forEach((k, m) => { if (pcs.includes(pcOf(m))) stg.kb.mark(m, pcOf(m) === tonic ? 'root' : 'hint', true); });
      names.replaceChildren(...sc.iv.slice(0, -1).map((x) => h('span', pcName((tonic + x) % 12, tonic, sc.minor))));
      sarg.textContent = type === 'maj' ? 'Prin solfegiul indian (cu Sa = ' + pcName(tonic, tonic, false) + '): ' + SA7.join(' ') + ' — toate treptele naturale (shuddha), ca în thaat-ul Bilawal.' : (sc.minor ? 'Minorul natural nu coincide cu un thaat „natural” (shuddha) pe Sa; aici îl privim doar ca gamă occidentală.' : '');
      chordRow.replaceChildren(...triads(tonic, sc.minor, 84).map((c) => h('button.btn', { type: 'button', title: c.name, onclick: () => {
        stg.kb.clear('target'); c.ms.forEach((m) => stg.kb.mark(m, 'target', true)); stg.sound(c.ms, { dur: 1.4 });
        info.textContent = c.roman + ' — ' + c.name + ': ' + c.ms.map((m) => pcName(pcOf(m), tonic, sc.minor)).join(' – ');
      } }, c.roman + '  ' + c.name)));
    }
    el.append(h('div.stage',
      h('div.row', h('label.field', 'Tonica', tonSel), h('label.field', 'Gama', typeSel), listen),
      h('div.muted.small', 'Clapele verzi = notele gamei; cele aurii = tonica. Notele gamei:'), names, sarg,
      h('div.muted.small', 'Acordurile gamei (triade pe fiecare treaptă) — apasă ca să le auzi și să le vezi pe claviatură:'), chordRow, info, stg.el),
      h('div.note', 'Pentru acompaniament simplu în Do major folosești mai ales Do, Fa, Sol și La minor (treptele I, IV, V, vi). În tab-ul „Cântă” poți ține dronă pe Sa și cânta aceste acorduri cu mâna dreaptă.'));
    refresh();
  }

  /* ================= tab Cântă ================= */
  function playTab(el) {
    const stg = stage({ lo: 48, hi: 84, stops: true, tonic: true, onDown: null });
    el.append(h('div.stage', stg.el),
      h('div.grid',
        h('div.card', h('h3', 'Cum cânți'), h('p.small', 'Mai întâi pompează burduful (butonul sau Spațiu): bara de presiune trebuie să stea în zona verde. Apoi apasă clapele cu mâna dreaptă. Dacă nu mai pompezi, notele se estompează.')),
        h('div.card', h('h3', 'Tastatură'), h('p.small', { html: '<kbd>a</kbd> <kbd>s</kbd> <kbd>d</kbd> <kbd>f</kbd> <kbd>g</kbd> <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> = Do4–Do5; <kbd>w</kbd> <kbd>e</kbd> <kbd>t</kbd> <kbd>y</kbd> <kbd>u</kbd> = clapele negre; <kbd>Spațiu</kbd> = pompează.' })),
        h('div.card', h('h3', 'Opriri'), h('p.small', 'Dronă ține Sa continuu (consumă aer). Coupler dublează fiecare notă cu octava ei de sus. „Sa =” mută întreaga claviatură (ca mecanismul de transpunere): clapa Do devine Sa în tonica aleasă.'))));
  }

  /* ================= tab Antrenament ================= */
  function trainTab(el) {
    const modes = [['presiune', 'Presiune constantă'], ['nota', 'Găsește nota'], ['chords', 'Acorduri cu dronă']];
    const area = h('div.col'), bar = h('div.row');
    let cur = null;
    function open(id) {
      if (cur) { cur.destroy(); cur = null; }
      stopAll(); area.replaceChildren();
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
      st.set('trainmode', id);
      cur = id === 'presiune' ? gPressure(area) : id === 'nota' ? gFind(area) : gChords(area);
    }
    modes.forEach(([id, t]) => bar.append(h('button.btn', { type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => open(id) }, t)));
    el.append(bar, area);
    open(st.get('trainmode', 'presiune'));
  }

  function gPressure(box) {
    const D = 30; let run = false, t = 0, inz = 0;
    const out = h('div.harm-big.num', 'Gata de start'), best = h('span.muted.small', '');
    const showBest = () => { const b = st.get('best.pressure', null); best.textContent = b == null ? 'Încă fără record.' : 'Record: ' + b + '% din timp în zona verde.'; };
    const stg = stage({ lo: 60, hi: 72, onFrame(dt, p) {
      if (!run) return;
      t += dt; if (p >= ZONE[0] && p <= ZONE[1]) inz += dt;
      out.textContent = Math.max(0, Math.ceil(D - t)) + ' s  ·  în zonă: ' + Math.round(inz / t * 100) + '%';
      if (t >= D) finish();
    } });
    function finish() {
      run = false; stg.setDrone(false); const pc = Math.round(inz / D * 100), b = st.get('best.pressure', 0);
      if (pc > b) st.set('best.pressure', pc); showBest();
      out.textContent = 'Rezultat: ' + pc + '% în zona verde' + (pc > b ? ' — record nou!' : '.'); startBtn.textContent = 'Din nou';
    }
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); ensureBus(); eng.p = 0.55; t = 0; inz = 0; run = true; stg.setDrone(true); startBtn.textContent = 'Reia'; out.textContent = D + ' s'; } }, 'Pornește (30 s)');
    showBest();
    box.append(h('div.stage', h('div.row', startBtn, best), out,
      h('p.muted.small', 'Ține presiunea între 45% și 85% timp de 30 de secunde, cu drona pe Sa pornită. Pompează mic și des, nu rar și mult. Poți cânta și note pe claviatură.'), stg.el));
    return stg;
  }

  function gFind(box) {
    const PCS = [0, 2, 4, 5, 7, 9, 11]; const Q = 10;
    let q = 0, score = 0, wrong = false, run = false, target = null;
    const prompt = h('div.harm-big', 'Apasă „Start”'), info = h('div.harm-read', ''), best = h('span.muted.small', '');
    const showBest = () => { const b = st.get('best.nota', null); best.textContent = b == null ? 'Încă fără record.' : 'Record: ' + b + ' din ' + Q; };
    function ask() {
      let pc; do { pc = PCS[Math.floor(Math.random() * 7)]; } while (target && pc === target.pc);
      const octs = Math.random() < 0.5 ? 'ro' : 'in';
      target = { pc, txt: octs === 'ro' ? WHITE_RO[pc] + ' (' + SARGAM[pc] + ')' : SARGAM[pc] + ' (' + WHITE_RO[pc] + ')' };
      prompt.textContent = (q + 1) + '/' + Q + ' — găsește: ' + target.txt; wrong = false;
    }
    const stg = stage({ lo: 60, hi: 83, auto: true, labels: 'none', onDown(m) {
      if (!run) return;
      if (pcOf(m) === target.pc) {
        if (!wrong) score++;
        stg.kb.mark(m, 'good', true); setTimeout(() => stg.kb.mark(m, 'good', false), 350);
        q++; if (q >= Q) return end(); info.className = 'harm-read good'; info.textContent = 'Corect!'; ask();
      } else { wrong = true; stg.kb.mark(m, 'bad', true); setTimeout(() => stg.kb.mark(m, 'bad', false), 350); info.className = 'harm-read bad'; info.textContent = 'Nu, aceea e ' + roFull(m) + (SARGAM[pcOf(m)] ? ' (' + SARGAM[pcOf(m)] + ')' : '') + '. Mai încearcă.'; }
    } });
    function end() {
      run = false; const b = st.get('best.nota', 0); if (score > b) st.set('best.nota', score); showBest();
      prompt.textContent = 'Scor: ' + score + ' din ' + Q + ' (din prima încercare)'; info.className = 'harm-read'; info.textContent = score > b ? 'Record nou!' : ''; startBtn.textContent = 'Din nou';
    }
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { q = 0; score = 0; target = null; run = true; info.textContent = ''; startBtn.textContent = 'Reia'; ask(); } }, 'Start');
    showBest();
    box.append(h('div.stage', h('div.row', startBtn, best), prompt, info,
      h('p.muted.small', 'Sa = Do (clapa albă din stânga celor două clape negre). Etichetele sunt ascunse; le poți afișa din meniul „Etichete”. Contează orice octavă. Aerul e pompat automat aici.'), stg.el));
    return stg;
  }

  function gChords(box) {
    const CH = [{ n: 'Do', pcs: [0, 4, 7] }, { n: 'Fa', pcs: [5, 9, 0] }, { n: 'Sol', pcs: [7, 11, 2] }, { n: 'La minor', pcs: [9, 0, 4] }];
    const R = 8; let run = false, q = 0, t = 0, ch = null, hint = false;
    const prompt = h('div.harm-big', 'Apasă „Start”'), info = h('div.harm-read', ''), best = h('span.muted.small', '');
    const showBest = () => { const b = st.get('best.acorduri', null); best.textContent = b == null ? 'Încă fără record.' : 'Cel mai bun timp: ' + b.toFixed(1) + ' s'; };
    function ask() {
      let c; do { c = CH[Math.floor(Math.random() * 4)]; } while (c === ch); ch = c;
      prompt.textContent = (q + 1) + '/' + R + ' — cântă acordul ' + c.n; showHint();
    }
    function showHint() { stg.kb.clear('target'); if (hint && ch) stg.kb.keys.forEach((k, m) => { if (ch.pcs.includes(pcOf(m)) && m >= 60 && m < 72) stg.kb.mark(m, 'target', true); }); }
    const stg = stage({ lo: 60, hi: 79, onFrame(dt) { if (run) t += dt; }, onDown(m, before, held) {
      if (!run) return;
      if (eng.p < 0.12) { info.className = 'harm-read bad'; info.textContent = 'Burduf aproape gol — pompează!'; return; }
      const pcs = new Set([...held].map(pcOf));
      if (ch.pcs.every((p) => pcs.has(p))) {
        q++; info.className = 'harm-read good'; info.textContent = 'Corect!';
        if (q >= R) return end(); ask();
      } else { info.className = 'harm-read'; info.textContent = 'Ține apăsate toate cele trei note ale acordului în același timp.'; }
    } });
    function end() {
      run = false; stg.setDrone(false); stg.kb.clear('target'); const b = st.get('best.acorduri', null);
      prompt.textContent = 'Gata în ' + t.toFixed(1) + ' s'; if (b == null || t < b) { st.set('best.acorduri', t); info.textContent = 'Record nou!'; } showBest(); startBtn.textContent = 'Din nou';
    }
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); ensureBus(); eng.p = 0.6; q = 0; t = 0; ch = null; run = true; stg.setDrone(true); info.textContent = ''; startBtn.textContent = 'Reia'; ask(); } }, 'Start');
    const hintBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hint = !hint; hintBtn.setAttribute('aria-pressed', hint); showHint(); } }, 'Arată clapele (ajutor)');
    showBest();
    box.append(h('div.stage', h('div.row', startBtn, hintBtn, best), prompt, info,
      h('p.muted.small', 'Drona pe Sa sună singură; tu pompezi și cânți cu mâna dreaptă acordul cerut (Do = Do–Mi–Sol, Fa = Fa–La–Do, Sol = Sol–Si–Re, La minor = La–Do–Mi). Cronometrul rulează până la ultimul acord.'), stg.el));
    return stg;
  }

  /* ================= tab Piese ================= */
  function songsTab(el) {
    const area = h('div.col'), bar = h('div.row'); let cur = null;
    function open(id) {
      if (cur) { cur.destroy(); cur = null; }
      stopAll(); area.replaceChildren(); st.set('piece', id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
      cur = pieceWidget(area, PIECES.find((p) => p.id === id));
    }
    PIECES.forEach((p) => bar.append(h('button.btn', { type: 'button', 'data-id': p.id, 'aria-pressed': 'false', onclick: () => open(p.id) }, p.title.replace(/ \(.*\)/, ''))));
    el.append(h('p.muted', 'Alege o melodie. „Ascultă” o redă (cu burduf automat); „Urmează lumina” aprinde clapa următoare — apasă-o ca să avansezi. Scorul = numărul de greșeli (mai puține e mai bine).'), bar, area);
    open(st.get('piece', 'oda'));
  }

  /* ================= lecții ================= */
  const darkBox = (...k) => h('div.stage', ...k);
  const mini = (box, o) => { const g = stage(o); box.append(darkBox(g.el)); return g; };

  function demoIntro(box) { mini(box, { lo: 60, hi: 72, stops: true, labelSel: false }); box.append(h('p.muted.small', 'Pompează (Spațiu sau buton), apoi apasă clapele. Încearcă și butonul „Dronă”.')); }

  function demoAnat(box) {
    css();
    const parts = {
      opriri: ['Opriri (stops)', 'Butoane sau pârghii pe față/lateral. Fiecare opritor activează sau oprește un set de ancii ori o funcție (de ex. dronă sau coupler). Setul exact diferă de la model la model.'],
      ancii: ['Ancii libere', 'Lamele metalice subțiri, fixate la un capăt într-un cadru cu fantă. Aerul care trece le face să vibreze: așa se formează sunetul. Fiecare notă are propria ancie; lama mai lungă/grea dă un sunet mai grav.'],
      clape: ['Clape', 'Fiecare clapă deschide o supapă (clapetă) care lasă aerul să ajungă la ancia notei. Fără aer, clapa apăsată nu sună.'],
      burduf: ['Burduf', 'Rezervorul de aer, în spatele instrumentului. Cu mâna stângă îl pompezi; presiunea din el determină volumul și stabilitatea sunetului.'],
    };
    const info = h('div.note', 'Apasă pe o piesă ca să afli ce face.');
    const svg = h('div', { html: '<svg class="harm-anat" viewBox="0 0 560 190" role="img" aria-label="Schemă simplificată a harmoniumului portabil">' +
      '<rect class="p" data-k="opriri" x="30" y="10" width="300" height="30" rx="5"/><text x="40" y="30">Opriri</text>' +
      '<rect class="p" data-k="ancii" x="30" y="48" width="300" height="52" rx="5"/><text x="40" y="78">Cutia cu ancii libere</text>' +
      '<rect class="p" data-k="clape" x="30" y="108" width="300" height="52" rx="5"/><text x="40" y="138">Clape (mâna dreaptă)</text>' +
      '<rect class="p" data-k="burduf" x="345" y="10" width="190" height="150" rx="5"/><text x="365" y="90">Burduf (mâna stângă)</text>' +
      '<text x="30" y="182" style="font-weight:400">Schemă foarte simplificată, nu la scară.</text></svg>' });
    const sel = (k) => { svg.querySelectorAll('.p').forEach((r) => r.classList.toggle('on', r.dataset.k === k)); info.replaceChildren(h('b', parts[k][0] + ': '), parts[k][1]); };
    svg.querySelectorAll('.p').forEach((r) => { r.style.cursor = 'pointer'; r.addEventListener('click', () => sel(r.dataset.k)); });
    const row = h('div.row', Object.keys(parts).map((k) => h('button.btn', { type: 'button', onclick: () => sel(k) }, parts[k][0])));
    const hear = h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); ensureBus(); eng.fill(0.7); const v = voice(69, { dur: 1.5 }); hear.textContent = 'Auzi o ancie (La) — vibrația lamei'; setTimeout(() => (hear.textContent = 'Ascultă o ancie (La)'), 1600); } }, 'Ascultă o ancie (La)');
    box.append(svg, row, info, hear);
    S.onLeave(stopAll);
  }

  function demoPosture(box) {
    const items = ['Stau comod, cu spatele drept (pe podea, cu picioarele încrucișate, sau pe scaun), instrumentul stabil în față.', 'Umerii sunt relaxați, coatele nu sunt lipite de corp.', 'Mâna dreaptă ajunge la clape cu încheietura relaxată, degetele ușor curbate.', 'Mâna stângă ține burduful într-un loc de unde îl poate pompa fără să mut umărul.', 'Instrumentul nu alunecă — l-am sprijinit sau l-am așezat pe un covoraș/masă joasă.', 'Respir calm, fără să țin respirația când pompez.'];
    const cnt = h('b', '0 din ' + items.length);
    const boxes = items.map((t) => { const c = h('input', { type: 'checkbox', onchange: () => { cnt.textContent = boxes.filter((b) => b.checked).length + ' din ' + items.length; } }); return c; });
    box.append(h('div.card', h('h3', 'Verifică-ți poziția'), items.map((t, i) => h('label.harm-chk', boxes[i], h('span', t))), h('div', 'Bifate: ', cnt)));
  }

  function demoBellows(box) {
    let inz = 0, tot = 0, run = false;
    const out = h('div.harm-big.num', 'Timp în zona verde: 0%');
    const g = stage({ lo: 60, hi: 72, stops: true, labelSel: false, onFrame(dt, p) { if (!run) return; tot += dt; if (p >= ZONE[0] && p <= ZONE[1]) inz += dt; out.textContent = 'Timp în zona verde: ' + Math.round(inz / tot * 100) + '% (din ' + Math.round(tot) + ' s)'; } });
    const b = h('button.btn.primary', { type: 'button', onclick: () => { run = !run; if (run) { inz = 0; tot = 0; A.ctx(); g.setDrone(true); } b.textContent = run ? 'Oprește măsurarea' : 'Măsoară presiunea'; } }, 'Măsoară presiunea');
    box.append(darkBox(h('div.row', b, out), g.el), h('p.muted.small', 'Pornește măsurarea și ține bara în zona verde cu pompări mici, regulate. Observă cum drona consumă aer.'));
  }

  function demoOrient(box) {
    const g = mini(box, { lo: 60, hi: 72, labels: st.get('labels', 'ro') === 'none' ? 'ro' : undefined, auto: true, autoToggle: false });
    box.append(h('div.card', h('h3', 'Sa Re Ga Ma Pa Dha Ni'), h('table.harm-tbl', h('tr', ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'].map((x) => h('th', x))), h('tr', ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'].map((x) => h('td', x))), h('tr', ['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((x) => h('td', x))))),
      h('p.muted.small', 'Schimbă din „Etichete” între Do Re Mi, Sa Re Ga și C D E. Clapa Do (Sa) este colorată.'));
  }

  function demoScale(box) {
    const g = mini(box, { lo: 60, hi: 72, labels: 'in', auto: true });
    const info = h('div.harm-read', 'Apasă un buton.');
    const names = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sa'];
    const run = (rev) => { const ev = [0, 2, 4, 5, 7, 9, 11, 12].map((x, i) => ({ m: [60 + x], b: 1, n: names[i] })); if (rev) ev.reverse(); g.seq(ev, 100, (e, on) => { if (on) info.textContent = e.n + ' — ' + (WHITE_RO[pcOf(e.m[0])] || 'Do'); }); };
    box.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: () => run(false) }, 'Aroha (urcare)'), h('button.btn', { type: 'button', onclick: () => run(true) }, 'Avaroha (coborâre)')), info);
  }

  function demoDrone(box) {
    const g = mini(box, { lo: 60, hi: 72, labels: 'in', stops: true, auto: true });
    const info = h('div.harm-read', 'Pornește drona (butonul „Dronă”), apoi ascultă fiecare notă deasupra ei.');
    const pick = [[0, 'Sa — notă-casă: se contopește cu drona'], [7, 'Pa — foarte stabil, consonant cu Sa'], [4, 'Ga — apropiat, „dulce”'], [2, 'Re — mai deschis, cere să se rezolve pe Sa'], [11, 'Ni — tensionat, trage spre Sa de sus']];
    box.append(h('div.row', pick.map(([x, t]) => h('button.btn', { type: 'button', onclick: () => { A.ctx(); g.sound([60 + x], { dur: 2 }); g.kb.mark(60 + x, 'down', true); setTimeout(() => g.kb.mark(60 + x, 'down', false), 1900); info.textContent = t; } }, SARGAM[x] + ' (' + WHITE_RO[x] + ')'))), info);
  }

  function demoChords(box) {
    const g = mini(box, { lo: 60, hi: 76, labels: 'ro', stops: true, autoToggle: true, auto: true });
    const CH = [['Do', 60, false, '1-3-5'], ['Fa', 65, false, '1-3-5'], ['Sol', 67, false, '1-3-5'], ['La minor', 69, true, '1-3-5']];
    const info = h('div.harm-read', 'Apasă un acord.');
    box.append(h('div.row', CH.map(([n, r, mn, f]) => h('button.btn', { type: 'button', onclick: () => { const ms = triadOf(r, mn); g.kb.clear('target'); ms.forEach((m) => g.kb.mark(m, 'target', true)); g.sound(ms, { dur: 1.6 }); info.textContent = n + ': ' + ms.map((m) => WHITE_RO[pcOf(m)]).join(' – ') + ' (degete mâna dreaptă: ' + f + ')'; } }, n))), info);
  }

  function demoAccomp(box) {
    const g = mini(box, { lo: 60, hi: 76, labels: 'ro', stops: true, autoToggle: true, auto: true });
    const PROG = [['Do', 60, false], ['La minor', 69, true], ['Fa', 65, false], ['Sol', 67, false]];
    const lab = h('div.harm-big', 'Pornește acompaniamentul'); let on = false;
    const m = S.metronome({ bpm: 80, steps: 16, stepsPerBeat: 1, click: false,
      onSchedule(step, time) { if (step % 4 === 0) { const [, r, mn] = PROG[step / 4]; g.sound(triadOf(r, mn).map((x) => x - 12), { when: time, dur: 60 / m.bpm * 3.7, gain: 0.07 }); } },
      onStep(step) { if (step % 4 === 0) { lab.textContent = PROG[step / 4][0] + '  (' + (step / 4 + 1) + '/4)'; g.kb.clear('target'); } },
      onStop() { on = false; btn.textContent = 'Pornește acompaniamentul'; lab.textContent = 'Pornește acompaniamentul'; g.setDrone(false); } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (m.running) m.stop(); else { g.setDrone(true); m.start(); on = true; btn.textContent = 'Oprește'; } } }, 'Pornește acompaniamentul');
    const tempo = h('input', { type: 'range', min: 50, max: 120, value: 80, 'aria-label': 'Tempo', oninput: () => { m.bpm = +tempo.value; tv.textContent = tempo.value + ' BPM'; } }), tv = h('span.num', '80 BPM');
    box.append(h('div.row', btn, tempo, tv), lab, h('p.muted.small', 'Model ORIGINAL de acompaniament: dronă pe Sa + Do – La minor – Fa – Sol, câte 4 bătăi pe acord. Cântă peste el pe clape sau improvizează cu notele Do Re Mi Sol La.'));
  }

  function demoLegato(box) {
    const piece = { id: 'legato', title: 'Legato', note: 'Exercițiu original: gamă pe cinci note, urcare și coborâre. Apasă clapa următoare ÎNAINTE să o ridici pe cea de dinainte.', bpm: 70, notes: N('60 62 64 65 67 65 64 62 60'), lo: 60, hi: 72 };
    pieceWidget(box, piece, { trackLegato: true });
  }
  const demoPiece = (id, o) => (box) => pieceWidget(box, PIECES.find((p) => p.id === id), o);

  function demoCoupler(box) {
    const g = mini(box, { lo: 48, hi: 72, labels: 'ro', stops: true, autoToggle: true, auto: true });
    box.append(h('p.muted.small', 'Apasă „Coupler” și cântă aceeași notă: se aude și octava de deasupra. Compară cu și fără dronă.'));
  }

  function demoTrans(box) {
    const g = mini(box, { lo: 48, hi: 84, labels: 'in', stops: true, tonic: true, autoToggle: true, auto: true });
    const info = h('div.harm-read.muted', '');
    const play = () => { g.seq([0, 2, 4, 5, 7].map((x) => ({ m: [60 + x], b: 1 })), 100); info.textContent = 'Sa Re Ga Ma Pa — pe aceleași clape, cu ' + g.tonicTxt + '.'; };
    box.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: play }, 'Ascultă Sa Re Ga Ma Pa')), info);
  }

  /* ================= înregistrare ================= */
  const L = (id, title, level, minutes, html, demo) => ({ id, title, level, minutes, html, demo });
  S.register({
    id: ID, name: 'Harmonium', family: 'Clape',
    tagline: 'Orgă cu ancii libere și burduf pompat cu mâna: dronă, acorduri și melodii.',
    intro: 'Harmoniumul portabil se cântă cu dreapta pe clape, în timp ce stânga pompează burduful. Aici înveți să menții presiunea, să ții drona pe Sa și să acompaniezi un cântec simplu.',
    lessons: [
      L('instrument', 'Harmoniumul: două forme', 1, 6, '<p>Harmoniumul este o <b>orgă cu ancii libere</b>: sunetul vine din lamele metalice subțiri (ancii) care vibrează când aerul trece pe lângă ele, ca la acordeon sau la muzicuță. Aerul vine dintr-un <b>burduf</b>.</p><h3>Cele două forme</h3><ul><li><b>Harmoniumul european clasic</b> (apărut în Europa în secolul al XIX-lea): instrument mai mare, cu burduf acționat cu <b>picioarele</b> prin pedale, deci ambele mâini sunt libere pe claviatură; are mai multe opriri (registre).</li><li><b>Harmoniumul indian portabil</b>: o cutie de lemn așezată pe podea sau pe o masă joasă; burduful din spate se pompează cu <b>mâna stângă</b>, iar clapele se cântă cu <b>mâna dreaptă</b>. Se folosește frecvent în muzica devoțională și în muzica hindustani, mai ales pentru a susține vocea.</li></ul><p>În acest modul modelăm forma portabilă: o claviatură de trei octave, un burduf cu indicator de presiune, opriri pentru dronă și coupler.</p><div class="note">Cântă acum: pompează, apoi apasă clape. Ce se întâmplă dacă nu mai pompezi?</div>', demoIntro),
      L('anatomie', 'Anatomia: ancii, burduf, clape, opriri', 1, 7, '<p>Patru părți contează pentru felul în care cânți:</p><ul><li><b>Ancia liberă</b> — lama care vibrează și dă sunetul.</li><li><b>Burduful</b> — rezervorul de aer; presiunea lui = volumul.</li><li><b>Clapele</b> — deschid drumul aerului spre ancia notei.</li><li><b>Opririle (stops)</b> — activează funcții sau seturi de ancii. Pe harmoniumul portabil le întâlnești des ca <i>dronă</i> și <i>coupler</i> (dublare la octavă); alegerea exactă diferă de la model la model.</li></ul><p>Sunetul ancilor libere este cald, „nazal”, fără decay: nota ține la același volum cât timp ai aer. Nu poți face note mai tari lovind mai apăsat clapa; <b>volumul îl controlezi cu aerul</b>.</p>', demoAnat),
      L('pozitie', 'Poziția șezut', 1, 5, '<p>Harmoniumul portabil se cântă de obicei <b>șezut</b>. Mulți muzicieni stau pe podea cu instrumentul în față; poți sta și pe scaun, cu instrumentul pe o masă la înălțimea potrivită. Alege varianta în care spatele rămâne drept și umerii liberi.</p><ul><li>Instrumentul stă stabil — nu trebuie să-l ții cu mâna dreaptă.</li><li>Mâna dreaptă cade natural pe clape, încheietura relaxată.</li><li>Mâna stângă ajunge la burduf fără să ridice umărul.</li></ul><p>Detaliile (cum se așază instrumentul, înălțimea) variază după școală și după modelul instrumentului; întreabă un profesor dacă ai ocazia.</p>', demoPosture),
      L('burduf', 'Burduful: pompare și presiune constantă', 1, 10, '<p>Prima abilitate a harmoniumistului nu e la clape, ci la burduf. Cu mâna stângă pompezi aer; sunetul e <b>constant</b> doar dacă presiunea e constantă.</p><ul><li>Pompează <b>mic și des</b>, în loc de mișcări rare și mari — presiunea rămâne în zona verde.</li><li>Pompează și când ții o notă lungă: sunetul se stinge treptat dacă lași burduful să se golească.</li><li>Nu opri pomparea când schimbi nota; ritmul pompării e independent de ritmul melodiei.</li><li>Prea multă presiune = sunet forțat și mai strident; prea puțină = sunet slab și instabil.</li></ul><p>Mișcarea exactă a mâinii diferă puțin între modele; important e rezultatul: aer egal.</p>', demoBellows),
      L('orientare', 'Orientarea pe clape: Sa = Do', 1, 8, '<p>În muzica indiană, <b>Sa</b> este tonica aleasă de cântăreț — nu o notă fixă. Pe claviatură o citim aici ca <b>Do</b> (clapa albă din stânga grupului de două clape negre). Solfegiul indian (sargam) se potrivește cu notele naturale astfel:</p><table class="harm-tbl"><tr><th>Sa</th><th>Re</th><th>Ga</th><th>Ma</th><th>Pa</th><th>Dha</th><th>Ni</th></tr><tr><td>Do</td><td>Re</td><td>Mi</td><td>Fa</td><td>Sol</td><td>La</td><td>Si</td></tr></table><p>Notele <i>komal</i> sunt coborâte cu un semiton (Re, Ga, Dha, Ni), iar <i>tivra</i> Ma este Ma ridicat cu un semiton. Sa și Pa nu se modifică. Pe clapele negre: Do♯ = Re komal, Mi♭ = Ga komal, Fa♯ = Ma tivra, La♭ = Dha komal, Si♭ = Ni komal.</p><p>Înainte să continui, apasă fiecare clapă și citește eticheta ei.</p>', demoOrient),
      L('gama', 'Gama majoră și thaat-ul Bilawal', 1, 9, '<p>Gama majoră are tiparul de tonuri și semitonuri <b>T T S T T T S</b>: Do Re Mi Fa Sol La Si Do. Toate notele sunt „albe”.</p><p>În muzica hindustani, grupul de note natural (shuddha) pe Sa se numește <b>thaat Bilawal</b>, iar notele lui coincid cu cele ale gamei majore. Ragele reale au reguli în plus (ce note se accentuează, cum se urcă și se coboară, fraze caracteristice) — le înveți cu un profesor; aici folosim doar gama.</p><ul><li><b>Aroha</b> = urcarea: Sa Re Ga Ma Pa Dha Ni Sa.</li><li><b>Avaroha</b> = coborârea.</li></ul>', demoScale),
      L('drona', 'Drona pe Sa și tonica', 2, 7, '<p>Drona este o notă ținută continuu, ca reper de înălțime. Aici ține <b>Sa</b>. Peste ea, fiecare notă capătă un caracter: Pa (cvinta) sună foarte stabil, Ga și Dha sună „dulce”, iar Re și Ni cer să se rezolve spre Sa.</p><p>Pe harmoniumul real poți ține apăsată clapa Sa; unele modele au un opritor de dronă care face acest lucru. Aici butonul „Dronă” îl simulează. Atenție: drona consumă aer, deci pompezi mai des.</p>', demoDrone),
      L('acorduri', 'Acorduri simple pe mâna dreaptă', 2, 10, '<p>Harmoniumul poate acompania și cu acorduri. Cu mâna dreaptă, cu degetele 1-3-5 (1 = degetul mare):</p><ul><li><b>Do</b>: Do – Mi – Sol</li><li><b>Fa</b>: Fa – La – Do</li><li><b>Sol</b>: Sol – Si – Re</li><li><b>La minor</b>: La – Do – Mi</li></ul><p>Ține acordurile apăsate cât durează fraza și păstrează aerul constant. În muzica tradițională indiană accentul cade pe melodie și dronă; acordurile sunt o adaptare folosită în unele stiluri și în acompaniamentul de cântece simple.</p>', demoChords),
      L('acompaniament', 'Acompaniament de cântec simplu', 2, 12, '<p>Un acompaniament simplu pentru un cântec devoțional sau de grup (în stilul generic bhajan/kirtan, în care adesea un solist cheamă și grupul răspunde):</p><ol><li>Pornește drona pe Sa.</li><li>Cântă acorduri lungi, câte patru bătăi: Do – La minor – Fa – Sol.</li><li>Pompează constant, fără să grăbești sau să încetinești tempoul.</li><li>Dacă îți cântă cineva melodia, nu o acoperi: ține volumul (aerul) moderat.</li></ol><p>Progresia de mai jos este un model original, nu un cântec anume.</p>', demoAccomp),
      L('legato', 'Două mâini: legato și respirația burdufului', 2, 10, '<p>Cu două mâini ai două sarcini independente: dreapta cântă, stânga pompează. Antrenează-le separat, apoi împreună.</p><ul><li><b>Legato</b> = notele curg una în alta. La harmonium faci legato apăsând clapa următoare chiar înainte să o ridici pe cea veche (scurtă suprapunere).</li><li><b>Respirația burdufului</b>: gândește pomparea ca pe o respirație. Pompează în momentele de odihnă ale melodiei, nu doar când ai rămas fără aer.</li><li>Pompează cu același ritm indiferent de ce cântă dreapta.</li></ul>', demoLegato),
      L('oda', 'Prima piesă: Odă bucuriei', 2, 10, '<p>O melodie din domeniul public (Beethoven), în Do major, doar cu mâna dreaptă. Mai întâi o asculți, apoi o cânți urmând lumina. Notele: Mi Mi Fa Sol – Sol Fa Mi Re – Do Do Re Mi – Mi. Re Re…</p><p>Ținta: o trecere fără greșeli, cu burduful în zona verde.</p>', demoPiece('oda')),
      L('registre', 'Opriri: coupler și dronă', 3, 6, '<p><b>Coupler</b> (cuplaj de octavă) dublează fiecare notă cu octava de deasupra; sunetul devine mai plin, dar consumă mai mult aer. Combină-l cu drona doar când ai o presiune bună.</p><p>La modelele reale, opririle pot diferi (unele au și registre cu ancii suplimentare). Citește instrucțiunile instrumentului tău.</p>', demoCoupler),
      L('transpunere', 'Schimbarea tonicii Sa (transpunere)', 3, 8, '<p>Cântăreții își aleg Sa după vocea lor. Unele harmoniumuri au un <b>mecanism de transpunere</b> (scale changer) care mută întreaga claviatură: apeși aceleași clape (Do = Sa), dar sunetul real este mai sus sau mai jos. Altfel, transpui mutând mâna pe alte clape.</p><p>Aici meniul „Sa =” simulează mecanismul: clapele rămân aceleași, dar și drona se mută. Notația rămâne în termeni relativi (Sa Re Ga…).</p>', demoTrans),
      L('exercitiu', 'Exercițiu original: Cântec la dronă', 3, 10, '<p>Un motiv ORIGINAL pentru această școală, scris în Do major, cu arpegii. Pornește drona, ține burduful în zona verde, urmează lumina. Apoi cântă-l fără lumină, doar cu etichetele ascunse.</p>', demoPiece('original')),
    ],
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'acorduri', label: 'Acorduri și game', render: chordsTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: songsTab },
    ],
  });
})();
