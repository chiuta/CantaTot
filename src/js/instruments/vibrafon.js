/* SPDX-License-Identifier: Apache-2.0 */
/* Vibrafon (F3–F6) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date ---------- */
  const LO = 53, HI = 89;                                   // F3 … F6, 37 lamele
  const pc = (m) => ((m % 12) + 12) % 12, octv = (m) => Math.floor(m / 12) - 1;
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(pc(m));
  const RO_F = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN_S = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const EN_F = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const nm = (m, flat, oct) => (flat ? RO_F : M.RO)[pc(m)] + (oct ? octv(m) : '');
  const full = (m, flat, oct) => nm(m, flat, oct) + ' (' + (flat ? EN_F : EN_S)[pc(m)] + (oct ? octv(m) : '') + ')';
  const flatFor = (p, minor) => (minor ? [0, 3, 5, 7, 10] : [1, 3, 5, 8, 10]).includes(p);
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const clampN = (n) => { while (n > HI) n -= 12; while (n < LO) n += 12; return n; };
  const mid = (n) => (typeof n === 'number' ? n : M.midi(n));

  const CT = {   // tipuri de acord: [id, nume, intervale, minor?]
    maj: ['Major', [0, 4, 7], false, ''], min: ['minor', [0, 3, 7], true, 'm'], dom7: ['Septimă dominantă (7)', [0, 4, 7, 10], false, '7'],
    maj7: ['Major septimă mare (maj7)', [0, 4, 7, 11], false, 'maj7'], m7: ['minor septimă (m7)', [0, 3, 7, 10], true, 'm7'],
    m7b5: ['Semidiminuat (m7♭5)', [0, 3, 6, 10], true, 'm7♭5'], dim: ['Diminuat (trei note)', [0, 3, 6], true, 'dim'],
  };
  const SC = {   // game: [nume, intervale, minor?]
    major: ['Major (ionic)', [0, 2, 4, 5, 7, 9, 11], false], minor: ['minor natural (eolic)', [0, 2, 3, 5, 7, 8, 10], true],
    dorian: ['Dorian', [0, 2, 3, 5, 7, 9, 10], true], mixo: ['Mixolidian', [0, 2, 4, 5, 7, 9, 10], false],
    pentM: ['Pentatonică majoră', [0, 2, 4, 7, 9], false], pentm: ['Pentatonică minoră', [0, 3, 5, 7, 10], true],
    blues: ['Game de blues', [0, 3, 5, 6, 7, 10], true], crom: ['Cromatică', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], false],
  };
  const PLAYCH = {  // mod acord la lovire (simulează 2 / 4 ciocane)
    none: ['Notă simplă (1 ciocan)', [0]], ter: ['Terță mare (2 ciocane)', [0, 4]], maj: ['Acord major (3 note)', [0, 4, 7]], min: ['Acord minor (3 note)', [0, 3, 7]],
    dom7: ['Acord 7 (4 ciocane)', [0, 4, 7, 10]], maj7: ['Acord maj7 (4 ciocane)', [0, 4, 7, 11]], m7: ['Acord m7 (4 ciocane)', [0, 3, 7, 10]],
  };
  const MAL = { moi: ['Moi (lână)', { h: 0.35, g: 0.95, n: 0.3, nf: 1400 }], medii: ['Medii', { h: 1, g: 1, n: 1, nf: 2600 }], dure: ['Dure (cauciuc tare)', { h: 2.3, g: 0.85, n: 2.2, nf: 4800 }] };

  /* ---------- stare comună, motor, pedală ---------- */
  const ST = { pedal: false, motor: false, rate: 4, mal: 'medii', force: 0.8, chord: 'none', subs: [] };
  const sync = () => ST.subs.forEach((f) => f());
  let bus = null; const voices = [];
  function getBus() {
    const c = A.ctx();
    if (bus && bus.c === c) return bus;
    const inp = c.createGain(), trem = c.createGain(), lfo = c.createOscillator(), dep = c.createGain();
    trem.gain.value = 1; lfo.frequency.value = ST.rate; dep.gain.value = 0;
    lfo.connect(dep); dep.connect(trem.gain); inp.connect(trem); trem.connect(A.out); lfo.start();
    bus = { c, inp, trem, lfo, dep }; voices.length = 0; applyMotor();
    return bus;
  }
  function applyMotor() {
    if (!bus) return; const t = bus.c.currentTime;
    bus.lfo.frequency.setTargetAtTime(ST.rate, t, 0.05);
    bus.dep.gain.setTargetAtTime(ST.motor ? 0.33 : 0, t, 0.05);
    bus.trem.gain.setTargetAtTime(ST.motor ? 0.67 : 1, t, 0.05);
  }
  function setMotor(on) { ST.motor = !!on; applyMotor(); sync(); }
  function setRate(r) { ST.rate = r; applyMotor(); sync(); }
  function setPedal(on) {
    on = !!on; const was = ST.pedal; ST.pedal = on;
    if (bus) {
      const now = bus.c.currentTime;
      voices.forEach((v) => {
        if (on && now - v.t0 < 0.5) { v.dmp.gain.cancelScheduledValues(now); v.dmp.gain.setValueAtTime(1, now); }
        else if (!on && was) v.dmp.gain.setTargetAtTime(0, now, 0.09);
      });
    }
    sync();
  }
  function reset() { setPedal(false); setMotor(false); ST.subs.length = 0; }

  // Lamela lovită: fundamentala + parțiala a 4-a (acordaj 1 : 4 : 10) + clinchetul ciocanului
  function strike(midi, o = {}) {
    const b = getBus(), c = b.c, t = Math.max(o.when || 0, c.currentTime + 0.001);
    const f = M.freq(midi), force = o.force == null ? ST.force : o.force, mal = MAL[ST.mal][1];
    const edge = o.edge ? 1 : 0, tau = Math.max(1.0, 3.0 * Math.pow(261.63 / f, 0.45)) * (edge ? 0.6 : 1);
    const dmp = c.createGain(); dmp.connect(b.inp);
    const part = (k, peak, tc, att) => {
      const o2 = c.createOscillator(), e = c.createGain();
      o2.type = 'sine'; o2.frequency.value = f * k;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(peak, t + att); e.gain.setTargetAtTime(0, t + att, tc);
      o2.connect(e); e.connect(dmp); o2.start(t); o2.stop(t + att + Math.min(tc * 6, 14));
    };
    const amp = 0.34 * force * mal.g;
    part(1, amp * (edge ? 0.35 : 1), tau, 0.003);
    part(4, amp * 0.2 * mal.h * (edge ? 2.2 : 1), tau * 0.3, 0.002);
    part(10, amp * 0.06 * mal.h * (edge ? 2.5 : 1), tau * 0.1, 0.001);
    A.noise({ when: t, dur: 0.03, gain: 0.05 * force * mal.n, filter: 'bandpass', freq: mal.nf, q: 1 });
    if (!ST.pedal) dmp.gain.setTargetAtTime(0, t + 0.5, 0.11);
    const now = c.currentTime;
    for (let i = voices.length - 1; i >= 0; i--) if (now - voices[i].t0 > 20) voices.splice(i, 1);
    voices.push({ dmp, t0: t });
  }
  const strikeAll = (arr, o) => arr.forEach((n) => strike(n, o));

  /* ---------- utilitare ---------- */
  function mkBag() {
    const ts = new Set();
    return {
      after(ms, fn) { const id = setTimeout(() => { ts.delete(id); fn(); }, ms); ts.add(id); return id; },
      clear() { ts.forEach(clearTimeout); ts.clear(); },
    };
  }
  function css() {
    if (document.getElementById('vibrafon-css')) return;
    const st = document.createElement('style'); st.id = 'vibrafon-css';
    st.textContent = `
.vibrafon-wrap { padding-bottom: 6px; touch-action: pan-x; }
.vibrafon-board { position: relative; height: 262px; user-select: none; -webkit-user-select: none; }
.vibrafon-bar { position: absolute; border: 0; border-radius: 4px; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 0 0 4px; font: 600 11px/1.1 var(--font-body); color: #14201e; touch-action: pan-x; transition: transform .08s, box-shadow .12s, filter .12s; }
.vibrafon-bar.nat { background: linear-gradient(90deg, #aeb9bd, #e4eaec 30%, #f3f6f7 50%, #d3dadd 78%, #9aa6ab); box-shadow: inset 0 -3px 0 rgba(0,0,0,.18), 0 2px 0 #5d6c71; }
.vibrafon-bar.acc { background: linear-gradient(90deg, #8d9aa0, #c2ccd0 40%, #dbe2e5 55%, #a9b5ba); box-shadow: inset 0 -3px 0 rgba(0,0,0,.22), 0 2px 0 #44525a; font-size: 9.5px; z-index: 2; }
.vibrafon-bar b { font-size: 12px; } .vibrafon-bar small { font-size: 9px; opacity: .75; font-weight: 600; }
.vibrafon-bar:hover { filter: brightness(1.06); }
.vibrafon-bar.hit { transform: translateY(2px); box-shadow: inset 0 0 0 2px #e0a443, 0 0 14px #e0a443aa; }
.vibrafon-bar.tgt { box-shadow: inset 0 0 0 3px #e0a443, 0 0 10px #e0a44388; }
.vibrafon-bar.good { box-shadow: inset 0 0 0 3px #5fc391, 0 0 12px #5fc39199; }
.vibrafon-bar.bad { box-shadow: inset 0 0 0 3px #ef7d70, 0 0 12px #ef7d7099; }
.vibrafon-bar:focus-visible { outline: 2px solid #e0a443; outline-offset: 1px; }
.vibrafon-tube { position: absolute; bottom: 0; width: 18px; border-radius: 0 0 9px 9px; background: linear-gradient(90deg, #4c5b60, #8d9ca1 45%, #3d4a4f); opacity: .85; pointer-events: none; }
.vibrafon-ctl { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; }
.vibrafon-ctl .field { min-width: 120px; flex: 1 1 130px; }
.vibrafon-ctl input[type=range] { min-height: 30px; width: 100%; }
.vibrafon-hint { font-size: .8rem; }
.vibrafon-notes { display: flex; flex-wrap: wrap; gap: 5px; }
.vibrafon-n { display: inline-flex; flex-direction: column; align-items: center; min-width: 42px; padding: 3px 6px; border: 1px solid var(--stage-line); border-radius: 6px; font-size: .85rem; font-weight: 600; }
.vibrafon-n small { font-size: .68rem; opacity: .7; font-weight: 500; }
.vibrafon-n.cur { background: #3a2e17; border-color: #e0a443; }
.vibrafon-steps { display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; max-width: 420px; }
.vibrafon-steps i { height: 34px; border-radius: 6px; border: 1px solid var(--stage-line); display: block; }
.vibrafon-steps i.on { background: #e0a443; border-color: #e0a443; }
.vibrafon-steps i.cur { box-shadow: 0 0 0 2px #d9e2dd; }
.vibrafon-big { font-family: var(--font-display); font-size: 1.5rem; }
.vibrafon-score { display: flex; gap: 14px; flex-wrap: wrap; }
.vibrafon-pick { display: flex; flex-wrap: wrap; gap: 8px; }
.vibrafon-pick .btn { min-width: 52px; }
.vibrafon-card { border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; background: var(--surface); }
`;
    document.head.append(st);
  }

  /* ---------- claviatura vibrafonului ---------- */
  const W = 42, AW = 28, PAD = 12;
  const KEYS = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16 };
  function makeVibe(o = {}) {
    css();
    const bars = {}, tubes = [], board = h('div.vibrafon-board', { role: 'group', 'aria-label': 'Lamelele vibrafonului, de la Fa3 la Fa6' });
    let nat = 0, total = 0; for (let m = LO; m <= HI; m++) if (!isBlack(m)) total++;
    const bag = mkBag(); let octShift = 0;
    for (let m = LO; m <= HI; m++) {
      const black = isBlack(m);
      let btn;
      if (!black) {
        const k = nat / (total - 1), hh = Math.round(124 - 38 * k);
        btn = h('button.vibrafon-bar.nat', { type: 'button', 'data-m': m, 'aria-label': full(m, false, true), style: { left: PAD + nat * W + 'px', top: '88px', width: W - 3 + 'px', height: hh + 'px' } }, h('small', M.name(m)), h('b', M.ro(m)));
        board.append(h('div.vibrafon-tube', { 'aria-hidden': 'true', style: { left: PAD + nat * W + (W - 21) / 2 + 'px', height: Math.round(52 - 30 * k) + 'px', top: 88 + hh + 6 + 'px', bottom: 'auto' } }));
        nat++;
      } else {
        const k = nat / (total - 1), hh = Math.round(80 - 22 * k);
        btn = h('button.vibrafon-bar.acc', { type: 'button', 'data-m': m, 'aria-label': full(m, false, true), style: { left: PAD + nat * W - AW / 2 - 1 + 'px', top: '4px', width: AW + 'px', height: hh + 'px' } }, h('b', M.ro(m).slice(0, -1) + '♯'));
        btn.querySelector('b').style.fontSize = '10px';
      }
      bars[m] = btn; board.append(btn);
    }
    board.style.width = PAD * 2 + total * W + 'px';
    const wrap = h('div.vibrafon-wrap.scroll-x', board);
    const v = { el: wrap, bars };
    v.flash = (m, ms) => { const b = bars[m]; if (!b) return; b.classList.add('hit'); bag.after(ms || 220, () => b.classList.remove('hit')); };
    v.light = (arr, cls, ms) => { (Array.isArray(arr) ? arr : [arr]).forEach((m) => { const b = bars[m]; if (!b) return; b.classList.add(cls); if (ms) bag.after(ms, () => b.classList.remove(cls)); }); };
    v.clear = () => Object.values(bars).forEach((b) => b.classList.remove('tgt', 'good', 'bad', 'hit'));
    v.scrollTo = (m) => { const b = bars[clampN(m)]; if (b) wrap.scrollLeft = Math.max(0, b.offsetLeft - wrap.clientWidth / 2 + b.offsetWidth / 2); };
    v.hit = (m, fromUser) => {
      const iv = PLAYCH[ST.chord][1], arr = iv.map((i) => clampN(m + i)).filter((x, i, a) => a.indexOf(x) === i);
      if (ST.chord !== 'none') arr[0] = m;
      strikeAll(arr); arr.forEach((x) => v.flash(x));
      if (o.onHit) o.onHit(m, arr, fromUser);
    };
    let down = false, last = null;
    const target = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest ? t.closest('.vibrafon-bar') : null; };
    board.addEventListener('pointerdown', (e) => { const b = e.target.closest('.vibrafon-bar'); if (!b) return; down = e.pointerType === 'mouse'; last = b; v.hit(+b.dataset.m, true); });
    board.addEventListener('pointermove', (e) => { if (!down || e.pointerType !== 'mouse') return; const b = target(e); if (b && b !== last) { last = b; v.hit(+b.dataset.m, true); } });
    const up = () => { down = false; last = null; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    board.addEventListener('keydown', (e) => { if ((e.key === 'Enter') && e.target.classList.contains('vibrafon-bar')) { e.preventDefault(); v.hit(+e.target.dataset.m, true); } });
    let held = false;
    const kd = (e) => {
      const tg = e.target, tag = tg && tg.tagName;
      if (e.ctrlKey || e.metaKey || e.altKey || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') { if (tag === 'BUTTON') return; e.preventDefault(); if (!held) { held = true; setPedal(true); } return; }
      if (e.repeat) return;
      if (e.code === 'KeyZ') { octShift = Math.max(-1, octShift - 1); v.sync && v.sync(); return; }
      if (e.code === 'KeyX') { octShift = Math.min(1, octShift + 1); v.sync && v.sync(); return; }
      if (e.code in KEYS) { const m = 60 + 12 * octShift + KEYS[e.code]; if (bars[m]) { v.hit(m, true); v.scrollTo(m); } }
    };
    const ku = (e) => { if (e.code === 'Space' && held) { held = false; setPedal(false); } };
    if (o.keys !== false) {
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    }
    S.onLeave(() => { bag.clear(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); reset(); });
    v.octLabel = () => 'octava de pornire: ' + (4 + octShift);
    [30, 200, 600].forEach((d) => setTimeout(() => { if (wrap.isConnected && !wrap.dataset.moved) v.scrollTo(60 + 12 * (o.center || 0)); }, d));
    wrap.addEventListener('pointerdown', () => { wrap.dataset.moved = 1; });
    return v;
  }

  /* ---------- comenzi ---------- */
  function controls(opts = {}) {
    const row = h('div.vibrafon-ctl');
    const upd = [];
    if (opts.pedal !== false) {
      const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => setPedal(!ST.pedal) });
      upd.push(() => { b.setAttribute('aria-pressed', String(ST.pedal)); b.textContent = 'Pedală: ' + (ST.pedal ? 'apăsată (sună)' : 'ridicată (amortizat)'); });
      row.append(b);
    }
    if (opts.motor !== false) {
      const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => setMotor(!ST.motor) });
      const lab = h('span.small.num'), r = h('input', { type: 'range', min: 1, max: 10, step: 0.5, value: ST.rate, 'aria-label': 'Viteza motorului', oninput: () => setRate(+r.value) });
      upd.push(() => { b.setAttribute('aria-pressed', String(ST.motor)); b.textContent = 'Motor vibrato: ' + (ST.motor ? 'pornit' : 'oprit'); lab.textContent = ST.rate + ' pulsații/s'; r.value = ST.rate; });
      row.append(b, h('label.field', 'Viteza motorului ', lab, r));
    }
    if (opts.mal !== false) {
      const sel = h('select.input', { 'aria-label': 'Duritatea ciocănelelor', onchange: () => { ST.mal = sel.value; sync(); } }, Object.keys(MAL).map((k) => h('option', { value: k }, MAL[k][0])));
      upd.push(() => { sel.value = ST.mal; });
      row.append(h('label.field', 'Ciocănele', sel));
    }
    if (opts.force !== false) {
      const r = h('input', { type: 'range', min: 0.25, max: 1, step: 0.05, value: ST.force, 'aria-label': 'Forța loviturii', oninput: () => { ST.force = +r.value; } });
      row.append(h('label.field', 'Forța loviturii (p … f)', r));
    }
    if (opts.chord) {
      const sel = h('select.input', { 'aria-label': 'Câte ciocane', onchange: () => { ST.chord = sel.value; sync(); } }, Object.keys(PLAYCH).map((k) => h('option', { value: k }, PLAYCH[k][0])));
      upd.push(() => { sel.value = ST.chord; });
      row.append(h('label.field', 'La lovire cântă…', sel));
    }
    const run = () => upd.forEach((f) => f());
    ST.subs.push(run); run();
    return row;
  }
  const kbdHint = () => h('p.vibrafon-hint.muted', { html: 'Tastatură: <kbd>A S D F G H J K L ;</kbd> = Do…Mi (octava de mijloc), <kbd>W E T Y U O P</kbd> = lamelele de sus, <kbd>Z</kbd>/<kbd>X</kbd> schimbă octava, <kbd>Spațiu</kbd> ține pedala. Cu mouse-ul poți trage peste lamele (glissando).' });

  function playground(el, o = {}) {
    const v = makeVibe({ onHit: o.onHit, keys: true });
    ST.chord = o.chord || 'none';
    const box = h('div.stage', o.intro && h('p.muted.small', o.intro), v.el, controls({ chord: o.chord !== null, motor: true }), o.hint !== false && kbdHint());
    el.append(box); return v;
  }

  /* ---------- redare secvențe ---------- */
  // note: [midi sau [midi,…], durată în bătăi, mână?]
  function songWidget(el, songs, o = {}) {
    const bag = mkBag(); S.onLeave(bag.clear);
    let cur = songs[0], playing = false;
    const v = makeVibe({ keys: true });
    const chips = h('div.vibrafon-notes'), tip = h('p.muted.small');
    const bpmR = h('input', { type: 'range', min: 40, max: 140, value: cur.bpm || 80, 'aria-label': 'Tempo' }), bpmL = h('span.num.small', (cur.bpm || 80) + ' BPM');
    bpmR.oninput = () => { bpmL.textContent = bpmR.value + ' BPM'; };
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, 'Ascultă');
    const sel = songs.length > 1 ? h('select.input', { 'aria-label': 'Alege melodia', onchange: () => { stop(); cur = songs.find((s) => s.id === sel.value); bpmR.value = cur.bpm || 80; bpmL.textContent = bpmR.value + ' BPM'; draw(); } }, songs.map((s) => h('option', { value: s.id }, s.title))) : null;
    const first = (n) => (Array.isArray(n) ? n[0] : n);
    function draw() {
      chips.replaceChildren(...cur.notes.map((n, i) => h('span.vibrafon-n', { 'data-i': i }, Array.isArray(n[0]) ? n[0].map((x) => nm(x, cur.flat)).join('+') : nm(n[0], cur.flat), h('small', n[1] + (n[1] === 1 ? ' bătaie' : ' bătăi') + (n[2] && o.hands !== false ? ' · ' + n[2] : '')))));
      tip.textContent = cur.tip || '';
      v.clear(); v.scrollTo(first(cur.notes[0][0]));
    }
    function stop() {
      bag.clear(); playing = false; playBtn.textContent = 'Ascultă'; playBtn.classList.add('primary');
      chips.querySelectorAll('.cur').forEach((c) => c.classList.remove('cur'));
    }
    function play() {
      stop(); playing = true; playBtn.textContent = 'Oprește'; playBtn.classList.remove('primary');
      const spb = 60000 / +bpmR.value; let t = 80;
      cur.notes.forEach((n, i) => {
        const ms = t, notes = Array.isArray(n[0]) ? n[0] : [n[0]];
        bag.after(ms, () => {
          strikeAll(notes); notes.forEach((x) => v.flash(x, Math.min(500, n[1] * spb)));
          chips.querySelectorAll('.cur').forEach((c) => c.classList.remove('cur'));
          const c = chips.children[i]; if (c) c.classList.add('cur');
        });
        t += n[1] * spb;
      });
      bag.after(t + 100, () => { stop(); });
    }
    draw();
    el.append(h('div.stage', sel && h('label.field', 'Melodia', sel), v.el, controls({ chord: false, force: false }),
      h('div.row', playBtn, h('label.field', 'Tempo ', bpmL, bpmR)), chips, tip));
    return v;
  }

  /* ---------- acorduri și game ---------- */
  const ROOTS = ['Do (C)', 'Do♯ / Re♭', 'Re (D)', 'Mi♭ / Re♯', 'Mi (E)', 'Fa (F)', 'Fa♯ / Sol♭', 'Sol (G)', 'La♭ / Sol♯', 'La (A)', 'Si♭ / La♯', 'Si (B)'];
  const rootSel = (get, set) => { const s = h('select.input', { 'aria-label': 'Rădăcina', onchange: () => set(+s.value) }, ROOTS.map((r, i) => h('option', { value: i }, r))); s.value = get(); return h('label.field', 'Rădăcina', s); };
  const chipRow = (names, extra) => h('div.vibrafon-notes', names.map((x, i) => h('span.vibrafon-n', x[0], h('small', x[1] || (extra && extra[i]) || ''))));

  function chordPanel(el, init = {}) {
    const bag = mkBag(); S.onLeave(bag.clear);
    let root = init.root == null ? 0 : init.root, type = init.type || 'maj7';
    const v = makeVibe({ keys: true }), info = h('div.col', { style: { gap: '8px' } });
    const tsel = h('select.input', { 'aria-label': 'Tipul acordului', onchange: () => { type = tsel.value; draw(); } }, Object.keys(CT).map((k) => h('option', { value: k }, CT[k][0])));
    tsel.value = type;
    const notes = () => CT[type][1].map((i) => 60 + root + i);
    function draw() {
      const ns = notes(), fl = flatFor(root, CT[type][2]);
      v.clear(); v.light(ns, 'tgt');
      const label = nm(60 + root, fl) + ' ' + CT[type][0].split(' (')[0];
      const eng = EN_F[root] === EN_S[root] || !fl ? EN_S[root] : EN_F[root];
      const sym = (fl ? EN_F : EN_S)[root] + CT[type][3];
      info.replaceChildren(
        h('p', h('b.vibrafon-big', sym), '  ', h('span.muted', label)),
        chipRow(ns.map((n) => [nm(n, fl), (fl ? EN_F : EN_S)[pc(n)]])),
        h('p.small.muted', ns.length === 4 ? 'Patru note = patru ciocane: numerotate de la stânga la dreapta, 1–2 în mâna stângă și 3–4 în dreapta.' : 'Trei note: o mână ia două ciocane, cealaltă unul.'),
        chipRow(ns.map((n, i) => ['Ciocan ' + (ns.length === 4 ? i + 1 : [1, 2, 3][i]), nm(n, fl)])),
        h('p.small.muted', 'Atribuirea ciocanelor este orientativă: în practică depinde de distanța dintre note și de ce urmează; o arăți cu profesorul.'));
      void eng; v.scrollTo(60 + root);
    }
    const blockBtn = h('button.btn.primary', { type: 'button', onclick: () => { const ns = notes(); strikeAll(ns); ns.forEach((n) => v.flash(n, 500)); } }, 'Ascultă acordul');
    const arpBtn = h('button.btn', { type: 'button', onclick: () => { notes().concat(notes().slice(1, -1).reverse()).forEach((n, i) => bag.after(i * 260, () => { strike(n); v.flash(n, 300); })); } }, 'Arpegiu');
    el.append(h('div.stage', h('div.row', rootSel(() => root, (r) => { root = r; draw(); }), h('label.field', 'Tipul', tsel), blockBtn, arpBtn), v.el, controls({ chord: false, force: false }), info));
    draw(); return v;
  }

  function scalePanel(el, init = {}) {
    const bag = mkBag(); S.onLeave(bag.clear);
    let root = init.root == null ? 0 : init.root, type = init.type || 'major';
    const v = makeVibe({ keys: true }), info = h('div.col', { style: { gap: '8px' } });
    const tsel = h('select.input', { 'aria-label': 'Tipul gamei', onchange: () => { type = tsel.value; draw(); } }, Object.keys(SC).map((k) => h('option', { value: k }, SC[k][0])));
    tsel.value = type;
    const notes = () => { const iv = SC[type][1], r = 60 + root; return iv.map((i) => r + i).concat(r + 12); };
    function draw() {
      const ns = notes(), fl = flatFor(root, SC[type][2]);
      v.clear(); v.light(ns, 'tgt');
      const iv = SC[type][1], steps = iv.map((x, i) => (i ? x - iv[i - 1] : 0)).slice(1).concat(12 - iv[iv.length - 1]).map((d) => (d === 1 ? '½' : d === 2 ? 'T' : d === 3 ? 'T½' : d + ' semitonuri'));
      info.replaceChildren(chipRow(ns.map((n) => [nm(n, fl), (fl ? EN_F : EN_S)[pc(n)]])),
        h('p.small.muted', 'Structura (T = ton, ½ = semiton): ' + steps.join(' – ') + '. Ortografierea notelor (diez sau bemol) este simplificată.'));
      v.scrollTo(60 + root);
    }
    const go = (arr) => { arr.forEach((n, i) => bag.after(i * 230, () => { strike(n); v.flash(n, 280); })); };
    el.append(h('div.stage', h('div.row', rootSel(() => root, (r) => { root = r; draw(); }), h('label.field', 'Gama', tsel),
      h('button.btn.primary', { type: 'button', onclick: () => go(notes()) }, 'Urcă'), h('button.btn', { type: 'button', onclick: () => go(notes().concat(notes().slice(0, -1).reverse())) }, 'Urcă și coboară')),
      v.el, controls({ chord: false, force: false }), info));
    draw(); return v;
  }

  /* ---------- antrenament ---------- */
  function trainer(el, modes) {
    const bag = mkBag(); S.onLeave(bag.clear);
    modes = modes || ['nota', 'cauta', 'acord', 'ritm'];
    const NAMES = { nota: 'Ascultă și numește', cauta: 'Caută lamela', acord: 'Major sau minor?', ritm: 'Ecou ritmic' };
    let hitHook = null;
    const v = makeVibe({ keys: true, onHit: (m, arr, user) => { if (hitHook && user) hitHook(m); } });
    const area = h('div.col', { style: { gap: '12px' } }), tabs = h('div.row', { role: 'group', 'aria-label': 'Exercițiu' });
    let mode = null, stopMode = null;
    const best = (k) => S.store.get('vibrafon.best.' + k, 0);
    const setBest = (k, n) => { if (n > best(k)) S.store.set('vibrafon.best.' + k, n); };
    function scoreBox(key, label) {
      const st = { ok: 0, tot: 0, streak: 0 }, a = h('span.num'), b = h('span.num'), c = h('span.num');
      const upd = () => { a.textContent = 'Corecte: ' + st.ok + '/' + st.tot; b.textContent = 'Serie: ' + st.streak; c.textContent = 'Record serie: ' + best(key); };
      st.mark = (good) => { st.tot++; if (good) { st.ok++; st.streak++; setBest(key, st.streak); } else st.streak = 0; upd(); };
      upd(); st.el = h('div.vibrafon-score.small', h('b', label), a, b, c); return st;
    }
    function open(id) {
      if (stopMode) stopMode(); bag.clear(); v.clear(); hitHook = null; stopMode = null; mode = id;
      [...tabs.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      area.replaceChildren(); MODES[id](area);
    }
    const MODES = {
      nota(box) {
        const sc = scoreBox('nota', 'Notă'), fb = h('p', { 'aria-live': 'polite' }, 'Apasă „Ascultă”, apoi alege numele notei.');
        let target = null, answered = true;
        const play = () => { if (target == null) next(); else strike(target); };
        const next = () => { v.clear(); const pool = []; for (let m = 60; m <= 83; m++) if (!isBlack(m)) pool.push(m); target = rnd(pool.filter((x) => x !== target)); answered = false; fb.textContent = 'Care este nota?'; strike(target); };
        const pick = h('div.vibrafon-pick', ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'].map((n, i) => h('button.btn', { type: 'button', onclick: () => {
          if (answered || target == null) return; answered = true; const ok = pc(target) === [0, 2, 4, 5, 7, 9, 11][i]; sc.mark(ok);
          v.light(target, ok ? 'good' : 'bad'); fb.innerHTML = ok ? '<b class="good">Corect!</b> ' + full(target, false, true) : '<b class="bad">Nu.</b> Era ' + full(target, false, true) + '.';
          v.scrollTo(target); bag.after(900, next);
        } }, n)));
        box.append(sc.el, h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { if (answered && target == null) next(); else play(); } }, 'Ascultă'), h('button.btn', { type: 'button', onclick: next }, 'Altă notă')), pick, fb,
          h('p.muted.small', 'Sunt doar notele naturale din octavele de mijloc (Do4–Si5). Aceeași notă apare pe lamelă după răspuns.'));
      },
      cauta(box) {
        const sc = scoreBox('cauta', 'Lamelă'), q = h('p.vibrafon-big', { 'aria-live': 'polite' }), fb = h('p', { 'aria-live': 'polite' });
        let target = null, locked = false;
        const next = () => { v.clear(); locked = false; let m; do { m = LO + Math.floor(Math.random() * (HI - LO + 1)); } while (m === target); target = m; q.textContent = 'Găsește: ' + full(m, false, true); fb.textContent = ''; };
        hitHook = (m) => {
          if (locked || target == null) return; const ok = m === target; locked = true; sc.mark(ok);
          v.light(m, ok ? 'good' : 'bad'); if (!ok) v.light(target, 'tgt');
          fb.innerHTML = ok ? '<b class="good">Corect!</b>' : '<b class="bad">Nu.</b> Ai lovit ' + full(m, false, true) + '; lamela căutată e marcată.';
          if (ok) v.scrollTo(m); bag.after(1100, next);
        };
        next(); box.append(sc.el, q, fb, h('p.muted.small', 'Reper: Do central (Do4, C4) are litera „C” și numărul 4 sub numele lui. Lamelele de sus (♯) sunt cele alterate.'));
      },
      acord(box) {
        const sc = scoreBox('acord', 'Acord'), fb = h('p', { 'aria-live': 'polite' }, 'Ascultă acordul și spune ce fel de acord e.');
        let notes = null, minor = false, answered = true;
        const next = () => { v.clear(); const r = 55 + Math.floor(Math.random() * 12); minor = Math.random() < 0.5; notes = [r, r + (minor ? 3 : 4), r + 7]; answered = false; fb.textContent = 'Major sau minor?'; strikeAll(notes); };
        const ans = (isMin) => { if (answered || !notes) return; answered = true; const ok = isMin === minor; sc.mark(ok); v.light(notes, ok ? 'good' : 'bad'); fb.innerHTML = (ok ? '<b class="good">Corect!</b> ' : '<b class="bad">Nu.</b> ') + 'Era acord ' + (minor ? 'minor' : 'major') + ' pe ' + nm(notes[0], flatFor(pc(notes[0]), minor)) + '. Terța e ' + (minor ? 'mică (3 semitonuri)' : 'mare (4 semitonuri)') + '.'; bag.after(1500, next); };
        box.append(sc.el, h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { if (!notes || answered) next(); else strikeAll(notes); } }, 'Ascultă'), h('button.btn', { type: 'button', onclick: () => ans(false) }, 'Major'), h('button.btn', { type: 'button', onclick: () => ans(true) }, 'minor')), fb,
          h('p.muted.small', 'Sfat: majorul sună „luminos”, minorul mai „întunecat”. Distinge-le după treapta a treia a acordului.'));
      },
      ritm(box) {
        const PAT = [[1, 0, 1, 0, 1, 1, 1, 0], [1, 0, 0, 1, 1, 0, 1, 0], [1, 0, 1, 1, 0, 1, 0, 0], [1, 1, 1, 0, 1, 0, 1, 0], [1, 0, 0, 0, 1, 0, 1, 1], [1, 0, 1, 0, 0, 1, 1, 0]];
        let pat = rnd(PAT), taps = [], bar = -1, start2 = 0, listening = false, played = 0;
        const stepsEl = h('div.vibrafon-steps', { 'aria-label': 'Tiparul ritmic, opt optimi' });
        const drawPat = () => stepsEl.replaceChildren(...pat.map((x) => h('i' + (x ? '.on' : ''))));
        const status = h('p.vibrafon-big', { 'aria-live': 'polite' }, 'Gata?'), res = h('p', { 'aria-live': 'polite' }), best2 = h('span.num.small');
        const upBest = () => { best2.textContent = 'Cel mai bun scor: ' + best('ritm') + '%'; }; upBest();
        const bpmSel = h('select.input', { 'aria-label': 'Tempo' }, [60, 70, 80, 95].map((b) => h('option', { value: b }, b + ' BPM'))); bpmSel.value = 70;
        const mt = S.metronome({
          bpm: 70, steps: 8, stepsPerBeat: 2, click: true,
          onSchedule(step, time) {
            if (step === 0) bar++;
            if (bar === 1 && pat[step]) strike(76, { when: time, force: 0.8 });
            if (bar === 2 && step === 0) { start2 = time; taps = []; listening = true; }
            if (bar === 3 && step === 0) { listening = false; evaluate(); mt.stop(); }
          },
          onStep(step) {
            [...stepsEl.children].forEach((c, i) => c.classList.toggle('cur', i === step));
            status.textContent = bar === 0 ? 'Numără…' : bar === 1 ? 'Ascultă' : bar === 2 ? 'Acum tu!' : '';
          },
          onStop() { btn.textContent = 'Pornește'; [...stepsEl.children].forEach((c) => c.classList.remove('cur')); },
        });
        function evaluate() {
          const sd = 60 / mt.bpm / 2, tol = Math.min(0.18, sd * 0.45), exp = []; pat.forEach((x, i) => { if (x) exp.push(start2 + i * sd); });
          const used = new Set(); let hit = 0, off = 0;
          exp.forEach((e) => { let bi = -1, bd = 9; taps.forEach((t, i) => { const d = Math.abs(t - e); if (!used.has(i) && d < bd) { bd = d; bi = i; } }); if (bi >= 0 && bd <= tol) { used.add(bi); hit++; off += taps[bi] - e; } });
          const extra = taps.length - hit, pct = Math.max(0, Math.round(((hit - extra * 0.5) / exp.length) * 100));
          setBest('ritm', pct); upBest();
          res.innerHTML = 'Ai nimerit <b>' + hit + ' din ' + exp.length + '</b> lovituri' + (extra > 0 ? ', ' + extra + ' în plus' : '') + '. Scor ' + pct + '%.' + (hit ? ' Abatere medie: ' + (off / hit >= 0 ? '+' : '') + Math.round((off / hit) * 1000) + ' ms.' : '');
          status.textContent = pct >= 80 ? 'Foarte bine!' : 'Mai încearcă';
        }
        hitHook = () => { if (listening) taps.push(A.now()); };
        const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (mt.running) { mt.stop(); return; } mt.bpm = +bpmSel.value; bar = -1; res.textContent = ''; btn.textContent = 'Oprește'; mt.start(); } }, 'Pornește');
        const newBtn = h('button.btn', { type: 'button', onclick: () => { pat = rnd(PAT.filter((p) => p !== pat)); drawPat(); } }, 'Alt tipar');
        const tapBtn = h('button.btn', { type: 'button', style: { minHeight: '56px', minWidth: '150px' }, onpointerdown: (e) => { e.preventDefault(); strike(76); if (listening) taps.push(A.now()); } }, 'Lovește aici');
        drawPat(); stopMode = () => mt.stop();
        box.append(h('p.muted.small', 'Un fel de „ecou”: o măsură de numărat, una în care auzi tiparul (pătratele colorate = lovituri) și una în care îl repeți tu, pe orice lamelă sau pe buton.'),
          h('div.row', btn, h('label.field', 'Tempo', bpmSel), newBtn, best2), stepsEl, status, tapBtn, res);
      },
    };
    modes.forEach((id) => tabs.append(h('button.btn', { type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => open(id) }, NAMES[id])));
    el.append(h('div.stage', modes.length > 1 && tabs, area, v.el, controls({ chord: false, motor: false, force: false }), kbdHint()));
    open(modes[0]);
  }

  /* ---------- melodii ---------- */
  const N = (s) => M.midi(s);
  const SONGS = {
    scale: { id: 'scale', title: 'Gama Do major, cu două ciocane', bpm: 70, flat: false, tip: 'D = ciocanul din mâna dreaptă, S = cel din stânga. Alternezi mâinile pe fiecare notă, începând cu dreapta. Poți porni de la mâna stângă, ca să vezi care e mai comodă pentru tine.',
      notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4'].map((n, i) => [N(n), 1, i % 2 ? 'S' : 'D']) },
    oda: { id: 'oda', title: 'Oda bucuriei (L. van Beethoven, tema)', bpm: 80, flat: false, tip: 'Temă din Simfonia a IX-a, domeniu public. Mers pe trepte, cu mâinile alternând ușor; încearcă și cu pedala ridicată.',
      notes: [['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1.5], ['D4', 0.5], ['D4', 2],
        ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1.5], ['C4', 0.5], ['C4', 2]].map((x) => [N(x[0]), x[1]]) },
    twinkle: { id: 'twinkle', title: 'Ah! vous dirai-je, maman („Twinkle, twinkle”)', bpm: 90, flat: false, tip: 'Melodie tradițională franceză, domeniu public. Sărituri de cvintă și de secundă: bun pentru precizia loviturii.',
      notes: [['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2],
        ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2], ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2],
        ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2]].map((x) => [N(x[0]), x[1]]) },
    jacques: { id: 'jacques', title: 'Frère Jacques (melodie tradițională)', bpm: 90, flat: false, tip: 'Domeniu public. Ultima frază coboară sub Do: privește lamela Sol3 de lângă Do central.',
      notes: [['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1], ['E4', 1], ['F4', 1], ['G4', 2], ['E4', 1], ['F4', 1], ['G4', 2],
        ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 1], ['C4', 1], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 1], ['C4', 1], ['C4', 1], ['G3', 1], ['C4', 2], ['C4', 1], ['G3', 1], ['C4', 2]].map((x) => [N(x[0]), x[1]]) },
    blues: { id: 'blues', title: 'Mic blues în Fa (motiv original)', bpm: 76, flat: true, tip: 'Motiv ORIGINAL pentru acest curs, pe pentatonica minoră de Fa. Încearcă-l cu motorul pornit, lent, și cu pedala schimbată la fiecare măsură.',
      notes: [['F4', 1], ['A♭4', 1], ['B♭4', 1.5], ['C5', 0.5], ['E♭5', 2], ['C5', 1], ['B♭4', 1], ['A♭4', 1], ['F4', 1], ['A♭4', 1], ['B♭4', 1], ['F4', 4]].map((x) => [x[0] === 'A♭4' ? 68 : x[0] === 'B♭4' ? 70 : x[0] === 'E♭5' ? 75 : N(x[0]), x[1]]) },
  };
  const songBy = (id) => SONGS[id];

  /* ---------- lecții ---------- */
  const n = (m, fl) => '<b>' + full(m, fl, true) + '</b>';
  const lessons = [
    {
      id: 'instrument', title: 'Cunoaște vibrafonul', level: 1, minutes: 6,
      html: `<p>Vibrafonul este un instrument cu <b>lamele metalice acordate</b>, lovite cu ciocănele. Lamelele sunt așezate pe două rânduri, ca tastele albe și negre ale pianului: rândul din față are notele naturale (Do, Re, Mi…), rândul din spate are notele alterate (Do♯, Mi♭…).</p>
<p>Sub fiecare lamelă atârnă un <b>tub rezonator</b>, care întărește sunetul. În partea de sus a tuburilor stau niște <b>discuri rotative</b>, pornite de un <b>motor electric</b>: ele deschid și închid periodic tuburile și dau sunetului acel „tremur” caracteristic, numit și vibrato de motor (de fapt, o variație a intensității).</p>
<ul><li><b>Ambitus:</b> cel mai des întâlnit vibrafon are <b>trei octave, de la Fa3 la Fa6</b> (37 de lamele). Există și modele mai mici sau mai mari.</li>
<li><b>Pedala</b> (ca la pian) ține lamelele să sune; fără ea, o pernă de fetru le amortizează.</li>
<li>Se notează la înălțimea reală, fără transpoziție.</li></ul>
<p class="note">Încearcă lamelele de mai jos. Lamela din centrul imaginii e Do central (Do4, C4). Apasă „Pedală” ca să lași sunetul să curgă și pornește „Motor” ca să auzi vibrato-ul.</p>`,
      demo(el) { playground(el, { intro: 'Lamelele metalice sună lung când pedala e apăsată și se sting repede când e ridicată.' }); },
    },
    {
      id: 'ciocane', title: 'Ciocănelele și prinderea lor', level: 1, minutes: 7,
      html: `<p>Ciocănelele au un <b>cap rotund</b> (din lână sau fire împletite, uneori cauciuc) și un <b>mâner subțire</b> din lemn, rotang sau fibră. Cu cât capul e mai moale, cu atât sunetul e mai rotund și mai cald; cu cât e mai tare, cu atât sunetul e mai clar, cu mai multe armonice înalte.</p>
<ol><li>Ține fiecare ciocănel între <b>degetul mare și arătător</b>, puțin înaintea capătului mânerului: acolo e <b>punctul de sprijin</b>.</li>
<li>Celelalte degete se închid larg în jurul mânerului, fără să-l strângă. Mâna rămâne relaxată, cu palma în jos.</li>
<li>Lovește din <b>încheietură</b>, nu din umăr. Ciocănelul sare singur înapoi după lovitură, ca o minge.</li>
<li>Capetele ciocănelelor stau aproape de lamele, la 2–3 cm deasupra, între lovituri.</li></ol>
<p class="note">Alege mai jos o duritate și lovește aceeași notă: auzi cum se schimbă timbrul. Majoritatea pieselor se cântă cu ciocănele de duritate medie.</p>`,
      demo(el) {
        const v = playground(el, { chord: null, intro: 'Aceeași lamelă (La, A4) lovită cu cele trei tipuri de capete.' }), row = h('div.row');
        Object.keys(MAL).forEach((k) => row.append(h('button.btn', { type: 'button', onclick: () => { ST.mal = k; sync(); strike(69); v.flash(69); } }, MAL[k][0] + ' – ascultă')));
        el.querySelector('.stage').insertBefore(row, v.el); v.scrollTo(69);
      },
    },
    {
      id: 'lovire', title: 'Unde și cum lovești lamela', level: 1, minutes: 6,
      html: `<p>Lamelele stau pe un cordon, sprijinite în două puncte (numite <b>noduri</b>) aflate la aproximativ o cincime din lungime de fiecare capăt. Acolo lamela aproape nu vibrează.</p>
<ul><li>Lovește <b>în mijlocul lamelei</b>, în linia ei centrală: sunetul e plin, cu fundamentala puternică și lungă.</li>
<li>Lovitura aproape de <b>capăt</b>, dinspre noduri, dă un sunet subțire, slab și mai scurt, cu armonicele în față.</li>
<li>Lamelele de sus (alterațiile) se lovesc tot în mijlocul părții libere de deasupra lamelelor din față; nu le lovi pe margine.</li>
<li>Ridică ciocanul imediat după lovitură, ca să nu atingi lamela și să n-o amortizezi.</li></ul>
<p class="note">Compară mai jos lovitura în centru cu cea la margine, pe aceeași lamelă (Do5).</p>`,
      demo(el) {
        const v = playground(el, { chord: null, intro: 'Aceeași lamelă (Do5, C5): în mijloc vs. la capăt.' });
        const row = h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { strike(72); v.flash(72); } }, 'Lovitură în mijloc'), h('button.btn', { type: 'button', onclick: () => { strike(72, { edge: true }); v.flash(72); } }, 'Lovitură la margine'));
        el.querySelector('.stage').insertBefore(row, v.el); v.scrollTo(72);
      },
    },
    {
      id: 'gama', title: 'Gama Do major cu două ciocane', level: 1, minutes: 8,
      html: `<p>Cu <b>două ciocănele</b> (unul în fiecare mână) cântă melodia de obicei. Pentru început, alternezi mâinile pe fiecare notă: <b>dreapta, stânga, dreapta, stânga…</b></p>
<p>Gama Do major: ${n(60)}, Re, Mi, Fa, Sol, La, Si, ${n(72)}. Pe vibrafon, ca la pian, notele naturale sunt toate pe rândul din față, deci gama Do major nu atinge rândul de sus.</p>
<ul><li>Mâinile stau la distanța unei octave sau mai puțin, ca să nu te împiedici de rândul de sus.</li><li>Corpul rămâne în fața notelor cântate: te deplasezi cu pași mici lateral, nu întinzi brațele.</li><li>Ascultă ca lovituri să fie egale ca volum și ca timp.</li></ul>`,
      demo(el) { songWidget(el, [songBy('scale')]); },
    },
    {
      id: 'pedala', title: 'Pedala de sustain', level: 1, minutes: 8,
      html: `<p>Pedala controlează <b>amortizoarele</b>: cât timp e <b>ridicată</b> (piciorul nu apasă), o bară de fetru stă pe lamele și sunetul se stinge repede. Când <b>apeși</b> pedala, bara se ridică și lamelele sună lung, cu multe secunde de rezonanță, mai ales în registrele grave.</p>
<ul><li>Pentru note legate, <b>schimbă pedala</b> odată cu schimbarea acordului sau a armoniei: ridic-o, apoi o apeși din nou imediat după lovitura nouă.</li><li>Dacă o ții apăsată prea mult, notele vechi se amestecă cu cele noi și sună „murdar”.</li><li>În melodiile rapide pedala de obicei rămâne sus.</li></ul>
<p class="note">Ascultă mai jos două acorduri Do – Fa: o dată cu pedala ținută tot timpul (se amestecă), apoi cu pedala schimbată corect.</p>`,
      demo(el) {
        const bag = mkBag(); S.onLeave(bag.clear);
        const v = playground(el, { chord: null, intro: 'Folosește butonul „Pedală” sau tasta Spațiu. Notele lovite cu pedala ridicată se sting repede.' });
        const ch1 = [48 + 12, 64, 67], ch2 = [65, 69, 72];
        const run = (clean) => {
          bag.clear(); setPedal(true);
          bag.after(40, () => { strikeAll(ch1); ch1.forEach((x) => v.flash(x, 500)); });
          if (clean) { bag.after(1800, () => setPedal(false)); bag.after(1900, () => { strikeAll(ch2); ch2.forEach((x) => v.flash(x, 500)); }); bag.after(1930, () => setPedal(true)); }
          else bag.after(1900, () => { strikeAll(ch2); ch2.forEach((x) => v.flash(x, 500)); });
          bag.after(4600, () => setPedal(false));
        };
        const row = h('div.row', h('button.btn', { type: 'button', onclick: () => run(false) }, 'Pedala nu se schimbă (murdar)'), h('button.btn.primary', { type: 'button', onclick: () => run(true) }, 'Pedala se schimbă (curat)'));
        el.querySelector('.stage').insertBefore(row, v.el); v.scrollTo(64);
      },
    },
    {
      id: 'motor', title: 'Motorul și vibrato-ul', level: 1, minutes: 6,
      html: `<p>Motorul face să se rotească discurile din tuburile rezonatoare. Viteza se reglează de obicei cu un buton sau un potențiometru: de la o <b>pulsare lentă</b>, caldă, până la una rapidă, agitată.</p>
<ul><li><b>Motor oprit:</b> sunet curat, drept, bun pentru piese rapide sau cu acorduri de jazz în stil „cool”.</li>
<li><b>Motor lent (aprox. 3–5 pulsații pe secundă):</b> sunet cald, cântat, folosit mult în balade.</li>
<li><b>Motor rapid:</b> efect dramatic, mai rar folosit.</li></ul>
<p>Valorile din aplicație sunt aproximative: modelele reale diferă. Pornește motorul înainte de a cânta, nu în mijlocul unei fraze lungi (pornirea se aude).</p>`,
      demo(el) {
        const v = playground(el, { chord: null, intro: 'Ascultă același acord Do major cu motorul oprit, lent și rapid.' });
        const ch = [60, 64, 67, 72];
        const t = (on, rate) => () => { setPedal(true); setMotor(on); if (rate) setRate(rate); strikeAll(ch); ch.forEach((x) => v.flash(x, 500)); };
        const row = h('div.row', h('button.btn', { type: 'button', onclick: t(false) }, 'Fără motor'), h('button.btn', { type: 'button', onclick: t(true, 3.5) }, 'Motor lent'), h('button.btn', { type: 'button', onclick: t(true, 8) }, 'Motor rapid'));
        el.querySelector('.stage').insertBefore(row, v.el);
      },
    },
    {
      id: 'citire', title: 'Citirea notelor pe lamele', level: 1, minutes: 8,
      html: `<p>Dacă ai cântat la pian, ai avantaj: <b>lamelele sunt așezate exact ca tastele</b>. Rândul din față = tastele albe, rândul de sus = cele negre.</p>
<ul><li>Cele mai grave lamele sunt la <b>stânga</b>, cele mai acute la <b>dreapta</b>.</li>
<li>Reperul este <b>Do central (Do4, C4)</b>: pe lamelă are numele „Do” și, dedesubt, litera și octava.</li>
<li>Vibrafonul se scrie pe portativ, în cheia Sol (ca xilofonul, dar la înălțimea reală), iar pentru acorduri și partea grea a mâinii stângi se mai folosește și cheia Fa.</li></ul>
<p class="note">Joacă „Caută lamela”: ți se dă un nume, iar tu lovești lamela potrivită. Încearcă și lamelele de sus.</p>`,
      demo(el) { trainer(el, ['cauta', 'nota']); },
    },
    {
      id: 'terte', title: 'Intervale și acorduri cu două ciocane', level: 2, minutes: 8,
      html: `<p>Cu un ciocănel în fiecare mână poți lovi <b>două note deodată</b>. Cel mai des: <b>terțe</b> (Do–Mi), cvinte (Do–Sol) și sexte (Do–La), care sună bogat.</p>
<ul><li>Terța <b>mare</b> are 4 semitonuri (Do–Mi), cea <b>mică</b> 3 (Re–Fa).</li>
<li>Ciocănelele se țin la distanța potrivită, apropiate de centrul lamelelor.</li>
<li>Ambele lovituri trebuie să fie <b>simultane și egale</b>; dacă una e mai tare, intervalul sună dezechilibrat.</li></ul>
<p class="note">Alege la „La lovire cântă…” „Terță mare” sau „Acord major (3 note)”. O lamelă apăsată aduce automat vecinii potriviți.</p>`,
      demo(el) { playground(el, { chord: 'ter', intro: 'Fiecare lovitură cântă și lamelele potrivite deasupra ei. Schimbă tipul din listă.' }); },
    },
    {
      id: 'patru', title: 'Tehnica cu patru ciocane', level: 2, minutes: 10,
      html: `<p>Cu <b>patru ciocane</b> (două în fiecare mână) poți cânta acorduri de patru note, de exemplu <b>Do major septimă mare</b> (Do–Mi–Sol–Si) sau <b>Re minor 7</b> (Re–Fa–La–Do). Ciocanele se numerotează de la <b>stânga la dreapta</b>: 1–2 în mâna stângă, 3–4 în dreapta.</p>
<ul><li>Cele două ciocane dintr-o mână se țin <b>în unghi</b>, unul mai sus, unul mai jos; unghiul se schimbă cu degetele, ca să cânți terțe, cvarte sau cvinte.</li>
<li>Există mai multe tehnici de prindere, ale căror nume le vei auzi: de exemplu <b>Burton</b> și <b>Stevens</b>. Diferă prin poziția ciocanelor în palmă și prin felul în care se mișcă degetele.</li>
<li>Învață-o <b>cu un profesor</b>: poziția mâinii se învață mai ușor privind decât din text.</li></ul>
<p class="note">Mai jos poți vedea cum se împart notele unui acord pe cele patru ciocane (orientativ) și îl auzi.</p>`,
      demo(el) { chordPanel(el, { root: 0, type: 'maj7' }); },
    },
    {
      id: 'ritm', title: 'Ritm, swing și acompaniament', level: 2, minutes: 10,
      html: `<p>Vibrafonul este foarte folosit în <b>jazz</b>. Când acompaniezi, ai rolul unui pian: cânți acorduri scurte, pe ritm sincopat, în loc să cânți o melodie.</p>
<ul><li>În <b>swing</b>, optimile nu sunt egale: prima e mai lungă, a doua mai scurtă, apropiat de un triolet (lung–scurt). Se simte ca un legănat.</li>
<li>O progresie foarte frecventă este <b>ii–V–I</b>: în Do major, Re minor 7 – Sol 7 – Do major 7.</li>
<li>Tipar de bază: acordul se lovește pe prima bătaie și apoi pe „și-ul” bătăii a treia.</li></ul>
<p class="note">Acompaniamentul de mai jos este un exemplu original, cu acordurile Dm7 – G7 – Cmaj7 – Cmaj7. Pornește-l, apoi încearcă să cânți la unison pe lamele cu gama Do major.</p>`,
      demo(el) {
        const bag = mkBag(); S.onLeave(bag.clear);
        const CH = [[62, 65, 69, 72], [62, 65, 67, 71], [64, 67, 71, 72], [64, 67, 71, 72]], NAMES = ['Dm7', 'G7', 'Cmaj7', 'Cmaj7'];
        const v = makeVibe({ keys: true }), lab = h('p.vibrafon-big', 'Dm7 – G7 – Cmaj7'), swing = h('input', { type: 'checkbox', checked: true, 'aria-label': 'Swing' });
        const mt = S.metronome({
          bpm: 90, steps: 32, stepsPerBeat: 2, click: true,
          onSchedule(step, time) {
            const bar = Math.floor(step / 8), s = step % 8, sd = 60 / mt.bpm / 2, ch = CH[bar];
            if (s === 0 || s === 5) { const d = swing.checked && s % 2 ? sd * 0.33 : 0; ch.forEach((x) => strike(x, { when: time + d, force: s === 0 ? 0.75 : 0.55 })); }
            if (s === 0) bag.after(Math.max(0, (time - A.now()) * 1000), () => { lab.textContent = NAMES[bar]; v.clear(); v.light(ch, 'tgt'); });
          },
          onStop() { lab.textContent = 'Dm7 – G7 – Cmaj7'; v.clear(); btn.textContent = 'Pornește acompaniamentul'; },
        });
        const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (mt.running) mt.stop(); else { ST.chord = 'none'; setPedal(true); btn.textContent = 'Oprește'; mt.start(); } } }, 'Pornește acompaniamentul');
        const r = h('input', { type: 'range', min: 60, max: 130, value: 90, 'aria-label': 'Tempo', oninput: () => { mt.bpm = +r.value; bl.textContent = r.value + ' BPM'; } }), bl = h('span.num.small', '90 BPM');
        S.onLeave(mt.stop);
        el.append(h('div.stage', lab, v.el, controls({ chord: false, force: false }), h('div.row', btn, h('label.field', 'Tempo ', bl, r), h('label.row', swing, h('span', 'Swing'))), kbdHint()));
      },
    },
    {
      id: 'piesa', title: 'Prima piesă: „Oda bucuriei”', level: 2, minutes: 10,
      html: `<p>Tema „Odei bucuriei” (Beethoven, Simfonia a IX-a) merge în mare parte pe trepte. O cânți cu două ciocane, mâinile alternând, în ambitusul Do4–Sol4.</p>
<ol><li>Învață fraza întâi la tempo mic (60–70 BPM).</li><li>Cântă cu <b>pedala ridicată</b>: fiecare notă trebuie să se stingă înainte de următoarea.</li><li>Apoi încearcă cu pedala schimbată la fiecare măsură, ca să leagi frazele.</li><li>Pornește motorul lent; auzi cum melodia capătă căldură.</li></ol>
<p class="note">Mai multe melodii găsești în tabul „Piese”.</p>`,
      demo(el) { songWidget(el, [songBy('oda')], { hands: false }); },
    },
    {
      id: 'improv', title: 'Pentatonică și blues', level: 3, minutes: 10,
      html: `<p>Pentru improvizație, cea mai ușoară cale este <b>gama pentatonică</b>: cinci note care sună bine peste mai toate acordurile unei tonalități.</p>
<ul><li><b>Pentatonica minoră de Fa</b>: Fa – La♭ – Si♭ – Do – Mi♭. Adaugă „nota de blues” (cvinta micșorată, Do♭, care pe lamele e lamela Si) și obții <b>gama de blues</b>: Fa – La♭ – Si♭ – Do♭ – Do – Mi♭.</li>
<li>Începe cu note lungi, apoi adaugă optimi. Repetă un motiv scurt, apoi schimbă-l.</li>
<li>Lasă pauze: pe vibrafon, sunetul rămâne în aer, iar tăcerea face muzică.</li></ul>
<p class="note">Alege gama și rădăcina; lamelele notelor sunt marcate. Cântă liber pe ele.</p>`,
      demo(el) { scalePanel(el, { root: 5, type: 'pentm' }); },
    },
  ];

  /* ---------- taburi ---------- */
  function renderPlay(el) {
    playground(el, { chord: 'none', intro: 'Vibrafon cu 37 de lamele, Fa3–Fa6. Lovește lamelele, trage degetul/mouse-ul peste ele pentru glissando, apasă pedala și pornește motorul.' });
    el.append(h('div.card', h('h3', 'Sfaturi'), h('ul', { style: { margin: 0, paddingLeft: '1.2em' } },
      h('li', 'Alege „Acord major / maj7” la „La lovire cântă…” ca să simulezi tehnica cu 2 sau 4 ciocane.'),
      h('li', 'Pedala ridicată = sunet scurt; apăsată = sunet lung. Schimb-o odată cu schimbarea acordului.'),
      h('li', 'Motorul lent dă căldură, cel rapid dă agitație. Pornește-l înainte de frază.'))));
  }
  function renderTrain(el) { trainer(el); }
  function renderChords(el) {
    el.append(h('h3', 'Acorduri pentru patru ciocane'), h('p.muted.small', 'Alege rădăcina și tipul: vezi notele, ciocanele și auzi acordul. Lamelele sunt marcate.'));
    chordPanel(el, { root: 0, type: 'maj7' });
  }
  function renderScales(el) {
    el.append(h('h3', 'Game'), h('p.muted.small', 'Alege rădăcina și gama; urcă sau urcă și coboară. Structura se vede în tonuri și semitonuri.'));
    scalePanel(el, { root: 0, type: 'major' });
  }
  function renderSongs(el) {
    el.append(h('p.muted', 'Melodii din domeniul public și un motiv original. Ascultă, urmărește lamelele și apoi cântă tu.'));
    songWidget(el, ['oda', 'twinkle', 'jacques', 'blues', 'scale'].map(songBy));
  }

  S.register({
    id: 'vibrafon',
    name: 'Vibrafon',
    family: 'Percuție',
    tagline: 'Lamele metalice, rezonatoare cu vibrato și pedală: sunetul cald al jazzului.',
    intro: 'Vibrafonul are 37 de lamele din aluminiu (Fa3–Fa6), tuburi rezonatoare cu motor și pedală de sustain. Înveți prinderea ciocănelelor, pedala, vibrato-ul, acordurile cu două și patru ciocane, gamele și primele piese.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'acorduri', label: 'Acorduri', render: renderChords },
      { id: 'game', label: 'Game', render: renderScales },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
