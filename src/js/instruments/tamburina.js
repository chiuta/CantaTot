/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul TAMBURINĂ. Un singur fișier, de sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('tamburina-style')) {
    const st = document.createElement('style');
    st.id = 'tamburina-style';
    st.textContent = `
.tamb-play { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 20px; align-items: center; }
@media (max-width: 760px) { .tamb-play { grid-template-columns: minmax(0, 1fr); } }
.tamb-padwrap { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.tamb-pad { position: relative; width: min(100%, 290px); aspect-ratio: 1; touch-action: none; user-select: none; -webkit-user-select: none; }
.tamb-rim { position: absolute; inset: 0; border-radius: 50%; border: 12px solid #8a5a2b; background: #6f4620; cursor: pointer; box-shadow: inset 0 0 0 2px rgba(255,230,190,.25), 0 6px 18px rgba(0,0,0,.35); touch-action: none; display: grid; place-items: center; padding: 0; }
.tamb-rim.hit { background: #8a5a2b; }
.tamb-head { position: absolute; left: 17%; top: 17%; width: 66%; height: 66%; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #f2e3c6, #d8c096); border: 2px solid #5b3a1d; cursor: pointer; display: grid; place-items: center; text-align: center; color: #3a2610; font: 700 .9rem var(--font-body); line-height: 1.2; touch-action: none; padding: 0; }
.tamb-head.hit { background: radial-gradient(circle at 40% 35%, #fff7e2, #ead3a6); transform: scale(.97); }
.tamb-head small { display: block; font-weight: 600; font-size: .72rem; opacity: .75; }
.tamb-jing { position: absolute; width: 11%; height: 11%; margin: -5.5% 0 0 -5.5%; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #fff2c2, #e0a443 60%, #a8741f); box-shadow: 0 0 0 1px rgba(60,35,5,.6); pointer-events: none; }
.tamb-jing.j2 { margin-left: -2%; transform: translate(0, 0); filter: brightness(.9); }
.tamb-rim.hit .tamb-jing, .tamb-rim.shake .tamb-jing { animation: tamb-wob .16s linear infinite; }
@keyframes tamb-wob { 0% { transform: translate(0,0); } 25% { transform: translate(2px,-2px); } 50% { transform: translate(-2px,1px); } 75% { transform: translate(1px,2px); } 100% { transform: translate(0,0); } }
@media (prefers-reduced-motion: reduce) { .tamb-rim.hit .tamb-jing, .tamb-rim.shake .tamb-jing { animation: none; } }
.tamb-rimlbl { position: absolute; bottom: 1.5%; left: 0; right: 0; text-align: center; font: 700 .68rem var(--font-body); color: #f2dfbd; pointer-events: none; }
.tamb-ctl { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; justify-content: center; }
.tamb-ctl .btn { min-height: 44px; }
.tamb-log { display: flex; flex-wrap: wrap; gap: 4px; min-height: 30px; justify-content: center; }
.tamb-log span { min-width: 30px; height: 30px; padding: 0 5px; border-radius: 6px; display: grid; place-items: center; font: 700 .76rem var(--font-body); color: #14201e; }
.tamb-bars { display: flex; flex-direction: column; gap: 10px; }
.tamb-bar { display: grid; gap: 3px; }
.tamb-row { display: grid; gap: 3px; }
.tamb-cnt { text-align: center; font: 600 .72rem var(--font-body); color: #7f948d; }
.tamb-cnt.beat { color: #e9efe9; font-weight: 800; font-size: .82rem; }
.tamb-c { height: 42px; min-width: 0; border-radius: 6px; border: 1px solid #33443f; background: #1a2725; padding: 0; display: grid; place-items: center; font: 800 .76rem var(--font-body); color: #14201e; cursor: pointer; }
.tamb-c:hover { border-color: #9db0aa; }
.tamb-c.beat { background: #223330; }
.tamb-c.z { color: #546a63; }
.tamb-c.p { background: #e0a443; border-color: #e0a443; }
.tamb-c.a { background: #f2c26b; border-color: #fff2c2; box-shadow: inset 0 0 0 2px #14201e; }
.tamb-c.d { background: #8fc7b8; border-color: #8fc7b8; }
.tamb-c.u { background: #1a2725; border-color: #8fc7b8; color: #8fc7b8; }
.tamb-c.s { background: #ef8d6b; border-color: #ef8d6b; }
.tamb-c.r { background: #c8a2e0; border-color: #c8a2e0; }
.tamb-c.now { box-shadow: 0 0 0 2px #f4f7f3; }
.tamb-c.ok { box-shadow: inset 0 0 0 3px #5fc391; } .tamb-c.ko { box-shadow: inset 0 0 0 3px #ff5a48; }
.tamb-key { display: flex; flex-wrap: wrap; gap: 6px; font-size: .78rem; }
.tamb-key span { padding: 2px 8px; border-radius: 6px; color: #14201e; font-weight: 700; }
.tamb-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; }
.tamb-opts .btn { min-height: 44px; }
.tamb-stat { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: .9rem; }
.tamb-tech { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.tamb-demo { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.tamb-big { font: 700 1.6rem var(--font-display); }
`;
    document.head.append(st);
  }

  /* --------------------------------------------------------------- sunete */
  const NAMES = { P: 'Palmă', A: 'Accent (palmă tare)', D: 'Deget', u: 'Atingere ușoară', S: 'Scuturat', R: 'Tremolo' };
  const LABEL = { '.': '·', P: 'Pa', A: 'PA', D: 'De', u: 'uș', S: 'Sc', R: 'Tr' };
  const CLS = { '.': 'z', P: 'p', A: 'a', D: 'd', u: 'u', S: 's', R: 'r' };
  const VEL = { P: 0.75, A: 1, D: 0.55, u: 0.28, S: 0.6, R: 0.5 };
  const DYN = [{ n: 'pp', v: 0.3 }, { n: 'p', v: 0.5 }, { n: 'mf', v: 0.7 }, { n: 'f', v: 0.85 }, { n: 'ff', v: 1 }];
  const DYN_TXT = ['pianissimo (foarte încet)', 'piano (încet)', 'mezzoforte (potrivit)', 'forte (tare)', 'fortissimo (foarte tare)'];
  const rnd = (a, b) => a + Math.random() * (b - a);

  function jingle(t, v, dur, full) {
    A.noise({ when: t, dur, gain: 0.16 * v, filter: 'highpass', freq: 6500, q: 0.7, attack: 0.001 });
    A.noise({ when: t, dur: dur * 0.6, gain: 0.06 * v, filter: 'bandpass', freq: rnd(8500, 10500), q: 2, attack: 0.001 });
    const fr = full ? [4200, 5600, 7100, 8700] : [rnd(4200, 5600), rnd(7000, 8800)];
    fr.forEach((f) => A.tone(f * rnd(0.98, 1.02), { when: t, dur: dur * 0.8, gain: 0.011 * v, attack: 0.001, release: 0.1, type: 'sine' }));
  }
  function thump(t, v) {
    A.tone(190, { glideFrom: 330, type: 'sine', when: t, dur: 0.1, gain: 0.34 * v, attack: 0.002, release: 0.09 });
    A.noise({ when: t, dur: 0.07, gain: 0.14 * v, filter: 'bandpass', freq: 1100, q: 0.8 });
  }
  function tick(t, v) {
    A.noise({ when: t, dur: 0.035, gain: 0.1 * v, filter: 'bandpass', freq: 3000, q: 1.2 });
    A.tone(520, { when: t, dur: 0.04, gain: 0.09 * v, attack: 0.001, release: 0.04, type: 'triangle' });
  }
  function burst(t, v, dur, gap, jit) {
    for (let x = 0, k = 0; x < dur - 0.001; x += gap, k++) jingle(t + x, v * (1 - jit * Math.random()) * (k % 2 ? 0.8 : 1), 0.12, false);
  }
  /* k: P A D u S R. v: 0..1. stepDur: durata unui pas, pentru scuturat/tremolo. */
  function playStroke(k, t, v, stepDur) {
    const d = stepDur || 0.45;
    if (k === 'P') { thump(t, v); jingle(t, v * 0.9, 0.25, true); }
    else if (k === 'A') { thump(t, Math.min(1, v * 1.15)); jingle(t, v, 0.35, true); }
    else if (k === 'D') { tick(t, v); jingle(t, v * 0.8, 0.18, true); }
    else if (k === 'u') { jingle(t, v, 0.1, false); }
    else if (k === 'S') { burst(t, v, Math.min(d, 0.6), 0.055, 0.45); }
    else if (k === 'R') { burst(t, v * 0.8, d, 0.032, 0.15); }
  }
  const velOf = (k, dyn) => VEL[k] * DYN[dyn].v;

  /* ------------------------------------------------- grilă de ritm (editor) */
  const CNT = { 8: ['1', '+', '2', '+', '3', '+', '4', '+'], 6: ['1', '+', '2', '+', '3', '+'], 4: ['1', '+', '2', '+'] };
  function grid(pat, spb, cycle, onEdit) {
    const box = h('div.tamb-bars'), cells = [];
    const next = (c) => { const i = cycle.indexOf(c); return cycle[(i + 1) % cycle.length]; };
    function paint(btn, i) { btn.className = 'tamb-c ' + CLS[pat[i]] + (i % 2 === 0 ? ' beat' : ''); btn.textContent = LABEL[pat[i]]; btn.setAttribute('aria-label', 'Pasul ' + (i + 1) + ': ' + (pat[i] === '.' ? 'pauză' : NAMES[pat[i]])); }
    function build() {
      box.replaceChildren(); cells.length = 0;
      const bars = Math.ceil(pat.length / spb), cols = { style: { gridTemplateColumns: 'repeat(' + spb + ', minmax(0, 1fr))' } };
      for (let b = 0; b < bars; b++) {
        const cnt = h('div.tamb-row', cols), row = h('div.tamb-row', cols);
        for (let j = 0; j < spb; j++) {
          const i = b * spb + j;
          cnt.append(h('div.tamb-cnt' + (j % 2 === 0 ? '.beat' : ''), CNT[spb] ? CNT[spb][j] : String(j + 1)));
          const btn = h('button', { type: 'button', onclick: () => { pat[i] = next(pat[i]); paint(btn, i); if (onEdit) onEdit(i); } });
          paint(btn, i); cells.push(btn); row.append(btn);
        }
        box.append(h('div.tamb-bar', cnt, row));
      }
    }
    build();
    return { el: box, cells, rebuild: build, repaint() { cells.forEach((c, i) => paint(c, i)); } };
  }
  const ALL = ['.', 'P', 'A', 'D', 'u', 'S', 'R'];
  function legend() {
    return h('div.tamb-key', ['P', 'A', 'D', 'u', 'S', 'R', '.'].map((k) => h('span', { style: { background: { P: '#e0a443', A: '#f2c26b', D: '#8fc7b8', u: '#8fc7b8', S: '#ef8d6b', R: '#c8a2e0', '.': '#33443f' }[k], color: k === '.' ? '#d9e2dd' : '#14201e' } }, LABEL[k] + ' = ' + (k === '.' ? 'pauză' : NAMES[k].toLowerCase()))));
  }

  /* ------------------------------------------------------- player de ritm */
  const PIECES = [
    { id: 'pop24', name: 'Pop pe 2 și 4 (simplu)', spb: 8, bpm: 96, pat: '..P...P.' },
    { id: 'pop24f', name: 'Pop pe 2 și 4 cu atingeri ușoare', spb: 8, bpm: 96, pat: '.uAu.uAu' },
    { id: 'sferturi', name: 'Sferturi egale (palmă)', spb: 8, bpm: 80, pat: 'P.P.P.P.' },
    { id: 'folk', name: 'Folk liniștit', spb: 8, bpm: 84, pat: 'P.D.P.DD' },
    { id: 'vals', name: 'Vals 3/4', spb: 6, bpm: 90, pat: 'P.D.D.P.D.D.' },
    { id: 'dans24', name: 'Dans săltăreț 2/4', spb: 4, bpm: 100, pat: 'PDPD' },
    { id: 'scuturat', name: 'Cu scuturat înainte de 1', spb: 8, bpm: 88, pat: 'P.D.P.SS' },
    { id: 'tremolo', name: 'Cu tremolo pe ultima bătaie', spb: 8, bpm: 80, pat: 'P.D.P.RR' },
  ];
  const SONGS = [
    { id: 'drumbun', name: 'Drum bun (original, 4 măsuri)', spb: 8, bpm: 92, pat: 'P.D.P.D.' + 'P.D.P.D.' + 'P.DuP.D.' + 'A.D.ASSS' },
    { id: 'popinel', name: 'Pop pe loc (original, 4 măsuri)', spb: 8, bpm: 100, pat: '.uAu.uAu' + '.uAu.uAu' + '.uAu.uAu' + '.uAuPDRR' },
    { id: 'valsulzilei', name: 'Vals ușor (original, 4 măsuri)', spb: 6, bpm: 96, pat: 'P.D.D.' + 'P.D.D.' + 'P.D.D.' + 'P.D.RR' },
  ];

  function player(root, o) {
    let spb = o.spb || 8, pat = o.pattern.split(''), orig = o.pattern, dyn = o.dyn == null ? 2 : o.dyn;
    const presets = o.presets || null;
    const g = grid(pat, spb, ALL);
    const lbl = h('span.num', (o.bpm || 90) + ' BPM');
    const m = S.metronome({
      bpm: o.bpm || 90, steps: pat.length, stepsPerBeat: 2, click: true,
      onSchedule(step, time) { const k = pat[step]; if (k && k !== '.') playStroke(k, time, velOf(k, dyn), 60 / m.bpm / 2); },
      onStep(step) { g.cells.forEach((c, i) => c.classList.toggle('now', i === step)); },
      onStop() { g.cells.forEach((c) => c.classList.remove('now')); play.textContent = 'Pornește'; play.setAttribute('aria-pressed', 'false'); },
    });
    const play = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = m.toggle(); if (on) { play.textContent = 'Oprește'; play.setAttribute('aria-pressed', 'true'); } } }, 'Pornește');
    const tempo = h('input', { type: 'range', min: 50, max: 160, value: m.bpm, 'aria-label': 'Tempo', oninput: () => { m.bpm = +tempo.value; lbl.textContent = m.bpm + ' BPM'; } });
    const dsel = h('select.input', { 'aria-label': 'Dinamică', onchange: () => { dyn = +dsel.value; } }, DYN.map((d, i) => h('option', { value: i, selected: i === dyn }, d.n)));
    const click = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { m.click = !m.click; click.setAttribute('aria-pressed', m.click); click.textContent = m.click ? 'Click: pornit' : 'Click: oprit'; } }, 'Click: pornit');
    const reset = h('button.btn', { type: 'button', onclick: () => { pat.splice(0, pat.length, ...orig.split('')); g.repaint(); } }, 'Resetează');
    const clear = h('button.btn', { type: 'button', onclick: () => { pat.fill('.'); g.repaint(); } }, 'Golește');
    function load(p) {
      spb = p.spb; orig = p.pat; pat.splice(0, pat.length, ...p.pat.split(''));
      g.rebuild(); /* grila își ia lungimea din tabloul pat, spb se schimbă prin reconstrucție */
    }
    let gridHolder = h('div', g.el);
    function swap(p) {
      const wasOn = m.running; if (wasOn) m.stop();
      spb = p.spb; orig = p.pat; pat.splice(0, pat.length, ...p.pat.split(''));
      const ng = grid(pat, spb, ALL); g.el = ng.el; g.cells = ng.cells; g.rebuild = ng.rebuild; g.repaint = ng.repaint;
      gridHolder.replaceChildren(ng.el); m.steps = pat.length; m.bpm = p.bpm; tempo.value = p.bpm; lbl.textContent = p.bpm + ' BPM';
    }
    const sel = presets && h('select.input', { 'aria-label': 'Alege ritmul', onchange: () => swap(presets.find((p) => p.id === sel.value)) }, presets.map((p) => h('option', { value: p.id, selected: p.pat === o.pattern }, p.name)));
    const stage = h('div.stage',
      sel && h('label.field', 'Ritm', sel),
      gridHolder,
      legend(),
      h('div.row', { style: { flexWrap: 'wrap', gap: '10px 14px', alignItems: 'center' } }, play, tempo, lbl,
        h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '6px' } }, 'Dinamică', dsel), click, reset, clear),
      h('p.muted.small', 'Apasă pe o căsuță ca să schimbi lovitura (pauză, palmă, accent, deget, ușor, scuturat, tremolo). Poți edita și în timpul redării.'));
    void load;
    root.append(stage);
    return { m, swap };
  }

  /* ----------------------------------------------------------------- pad */
  function mkPad(root, opt = {}) {
    let dyn = S.store.get('dyn', 2), accent = false;
    const held = new Set(), logEl = h('div.tamb-log');
    const timers = new Set();
    const log = (k) => {
      logEl.append(h('span', { style: { background: { P: '#e0a443', A: '#f2c26b', D: '#8fc7b8', u: '#8fc7b8', S: '#ef8d6b', R: '#c8a2e0' }[k] } }, LABEL[k]));
      while (logEl.children.length > 14) logEl.firstChild.remove();
    };
    const flash = (el, cls) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 130); };
    const jings = [];
    const rim = h('button.tamb-rim', { type: 'button', 'aria-label': 'Marginea: lovitură cu degetul' });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * Math.PI + Math.PI / 8, x = 50 + 44 * Math.cos(a), y = 50 + 44 * Math.sin(a);
      rim.append(h('i.tamb-jing', { style: { left: x + '%', top: y + '%' } }));
    }
    const head = h('button.tamb-head', { type: 'button', 'aria-label': 'Centrul: lovitură cu palma' }, h('span', 'Palmă', h('small', 'în centru')));
    rim.append(h('div.tamb-rimlbl', 'deget'), head);
    void jings;
    const dynLbl = h('span.num', DYN[dyn].n + ' – ' + DYN_TXT[dyn]);
    const vel = (k) => VEL[k] * DYN[dyn].v;
    const hit = (k, el) => { playStroke(k, A.now() + 0.005, vel(k), 0.3); log(k); if (el) flash(el, 'hit'); };
    const palm = () => hit(accent ? 'A' : 'P', head);
    const finger = () => hit('D', rim);
    const shake = () => { playStroke('S', A.now() + 0.005, vel('S'), 0.55); log('S'); flash(rim, 'shake'); setTimeout(() => rim.classList.remove('shake'), 560); rim.classList.add('shake'); };
    function tremStart(src) {
      if (held.has(src)) return; held.add(src); rim.classList.add('shake'); log('R');
      const id = setInterval(() => jingle(A.now() + 0.005, vel('R') * rnd(0.75, 1), 0.1, false), 34);
      timers.add(id); held.add(id); held.set = held.set; held[src] = id;
    }
    function tremStop(src) {
      if (!held.has(src)) return; held.delete(src); clearInterval(held[src]); timers.delete(held[src]); delete held[src];
      if (![...held].some((x) => typeof x === 'string')) rim.classList.remove('shake');
    }
    const stopAll = () => { timers.forEach(clearInterval); timers.clear(); held.clear(); rim.classList.remove('shake'); };
    S.onLeave(stopAll);
    rim.addEventListener('pointerdown', (e) => { e.preventDefault(); finger(); });
    head.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); palm(); });
    rim.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    head.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    const shakeBtn = h('button.btn', { type: 'button', 'aria-label': 'Scuturat', onpointerdown: (e) => { e.preventDefault(); shake(); } }, 'Scuturat (S)');
    const tremBtn = h('button.btn', { type: 'button', 'aria-label': 'Tremolo, ține apăsat', style: { touchAction: 'none' } }, 'Tremolo – ține apăsat (R)');
    tremBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); tremBtn.setPointerCapture && tremBtn.setPointerCapture(e.pointerId); tremStart('btn'); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => tremBtn.addEventListener(ev, () => tremStop('btn')));
    const accBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { accent = !accent; accBtn.setAttribute('aria-pressed', accent); } }, 'Accent pe palmă');
    const range = h('input', { type: 'range', min: 0, max: 4, value: dyn, 'aria-label': 'Dinamică', oninput: () => { dyn = +range.value; S.store.set('dyn', dyn); dynLbl.textContent = DYN[dyn].n + ' – ' + DYN_TXT[dyn]; } });
    const onKey = (e) => {
      const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'f') { if (t !== 'BUTTON' || k === 'f') e.preventDefault(); palm(); }
      else if (k === 'j') finger();
      else if (k === 's') shake();
      else if (k === 'r') tremStart('key');
    };
    const onUp = (e) => { if (e.key.toLowerCase() === 'r') tremStop('key'); };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onUp);
    S.onLeave(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onUp); });
    const wrap = h('div.tamb-padwrap', h('div.tamb-pad', rim),
      h('div.tamb-ctl', shakeBtn, tremBtn, accBtn),
      h('div.tamb-ctl', h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Dinamică', range), dynLbl),
      logEl,
      !opt.compact && h('p.muted.small', { style: { textAlign: 'center' } }, 'Tastatură: Spațiu sau F = palmă, J = deget, S = scuturat, R (ține) = tremolo.'));
    root.append(wrap);
    return { palm, finger, shake, setDyn(i) { dyn = i; range.value = i; dynLbl.textContent = DYN[i].n + ' – ' + DYN_TXT[i]; } };
  }

  /* -------------------------------------------------------------- lecții */
  const demoPad = (el) => { const b = h('div.stage'); mkPad(b, { compact: false }); el.append(b); };
  const demoPlayer = (pat, spb, bpm, presets) => (el) => player(el, { pattern: pat, spb, bpm, presets });

  const lessons = [
    {
      id: 'tinerea', title: 'Cum ții tamburina', level: 1, minutes: 5,
      html: `<p>Tamburina este un cadru rotund (un fel de tobă plată) cu perechi de discuri metalice mici, numite <strong>zurgălăi</strong> sau cinele, montate în deschizături pe margine. Există modele cu piele (membrană) și modele fără, doar cu cadru și zurgălăi.</p>
<ul><li>Ține instrumentul cu <strong>mâna care nu lovește</strong>, de obicei stângă dacă ești dreptaci: degetul mare pe margine sau în orificiul special, celelalte degete pe cadru, nu pe zurgălăi (ca să nu-i oprești din vibrat).</li>
<li>Ține-l la înălțimea pieptului sau a șoldului, ușor înclinat, cu brațul relaxat. Nu strânge cadrul cu forță.</li>
<li>Mâna care lovește rămâne liberă, cu încheietura moale.</li></ul>
<p class="note">Pe pad-ul de mai jos centrul este <strong>palma</strong>, iar marginea este <strong>degetul</strong>. Încearcă ambele și ascultă diferența.</p>`,
      demo: demoPad,
    },
    {
      id: 'palma', title: 'Palma în centru: bătaia de bază', level: 1, minutes: 6,
      html: `<p>Lovitura de bază se face cu <strong>palma sau cu degetele întinse</strong>, într-un loc între centru și margine, cu o mișcare scurtă, care sare imediat de pe piele (ca atunci când atingi o plită fierbinte). Sunetul are două părți: un „bum” surd al pielii și foșnetul zurgălăilor.</p>
<p>Exersează <strong>sferturi egale</strong> cu metronomul: o bătaie la fiecare click. Contează să fie la timp și egale ca tărie, nu să fie tari.</p>`,
      demo(el) {
        const st = h('div.tamb-demo'); el.append(st);
        st.append(S.ui.metronome({ bpm: 70, beats: 4 }));
        demoPad(st);
      },
    },
    {
      id: 'degetul', title: 'Degetul la margine: lovitura ușoară', level: 1, minutes: 6,
      html: `<p>Lângă margine, cu <strong>vârfurile degetelor</strong>, obții o lovitură mai scurtă, mai clară și mai ușoară. În notația de aici se scrie <strong>De</strong>. Alternarea palmă – deget este baza majorității ritmurilor.</p>
<p>Exercițiu: palmă – deget – palmă – deget, tot în optimi, la tempo lent. Ascultă ca degetul să fie mai încet decât palma.</p>`,
      demo: demoPlayer('PDPDPDPD', 8, 60),
    },
    {
      id: 'dinamica', title: 'Dinamica: de la pianissimo la fortissimo', level: 1, minutes: 6,
      html: `<p><strong>Dinamica</strong> este cât de tare cânți. Semnele: <strong>pp</strong> (foarte încet), <strong>p</strong> (încet), <strong>mf</strong> (mijlociu), <strong>f</strong> (tare), <strong>ff</strong> (foarte tare). La tamburină tăria o controlezi prin înălțimea de la care cade mâna și prin viteza loviturii, nu prin forța cu care „apeși”.</p>
<p>Fii atent: o tamburină cântată prea tare acoperă ușor restul formației. Un acompaniament bun stă adesea la <strong>p – mf</strong>, iar <strong>f</strong> se păstrează pentru refren.</p>`,
      demo(el) {
        const st = h('div.stage'), pad = h('div.tamb-demo'); st.append(pad);
        const row = h('div.tamb-opts');
        DYN.forEach((d, i) => row.append(h('button.btn', { type: 'button', onclick: () => playStroke('P', A.now() + 0.01, VEL.P * d.v, 0.3) }, d.n)));
        const cres = h('button.btn.primary', { type: 'button', onclick: () => DYN.concat(DYN.slice(0, 4).reverse()).forEach((d, i) => playStroke('P', A.now() + 0.05 + i * 0.4, VEL.P * d.v, 0.3)) }, 'Crescendo, apoi diminuendo');
        pad.append(h('p.muted.small', 'Apasă pe fiecare nivel și compară. Butonul de jos le cântă pe rând: crește, apoi scade.'), row, cres);
        st.append(h('hr'));
        el.append(st);
      },
    },
    {
      id: 'pop', title: 'Primul ritm pop: pe 2 și 4', level: 1, minutes: 8,
      html: `<p>În multe cântece pop și rock tamburina cântă frecvent pe <strong>timpii 2 și 4</strong> ai măsurii de patru timpi, împreună cu lovitura de caia (tobă mică) a bateriei. Aici sunt notați în optimi: <code>1 + 2 + 3 + 4 +</code>, iar palmele cad pe „2” și „4”.</p>
<p>Numără tare „unu – DOI – trei – PATRU” și bate doar pe cuvintele scrise cu majuscule. Apoi pornește și al doilea ritm din lista de sus: cel cu atingeri ușoare pe contratimpi („+”).</p>`,
      demo: demoPlayer('..P...P.', 8, 90, PIECES),
    },
    {
      id: 'scuturat', title: 'Scuturatul', level: 2, minutes: 7,
      html: `<p><strong>Scuturatul</strong> pune toți zurgălăii în mișcare. Se face din încheietură, mișcând instrumentul scurt înainte și înapoi, ușor înclinat; nu din umăr. Un scuturat scurt, într-un singur timp, se scrie <strong>Sc</strong>.</p>
<ul><li>Începe și oprește mișcarea clar, ca scuturatul să cadă exact în timp.</li>
<li>Oprește zurgălăii cu mâna liberă la sfârșit dacă vrei un final „uscat”.</li>
<li>Scuturatul lung este potrivit la sfârșit de frază, înainte de timpul 1.</li></ul>`,
      demo(el) {
        const st = h('div.stage'), row = h('div.tamb-opts');
        row.append(
          h('button.btn', { type: 'button', onclick: () => playStroke('S', A.now() + 0.01, 0.6, 0.25) }, 'Scuturat scurt'),
          h('button.btn', { type: 'button', onclick: () => playStroke('S', A.now() + 0.01, 0.6, 0.6) }, 'Scuturat lung'),
          h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.02; for (let i = 0; i < 4; i++) playStroke('S', t + i * 0.3, 0.25 + i * 0.2, 0.3); } }, 'Crescendo (4 scuturaturi)'));
        st.append(h('p.muted.small', 'Ascultă cele trei feluri, apoi exersează în ritm:'), row);
        el.append(st);
        player(el, { pattern: 'P.D.P.SS', spb: 8, bpm: 88 });
      },
    },
    {
      id: 'tremolo', title: 'Tremolo cu degetul umed', level: 2, minutes: 8,
      html: `<p><strong>Tremolo-ul</strong> (rularea) este o succesiune foarte rapidă de bătăi mărunte, care sună ca un foșnet continuu. Se poate face scuturând rapid din încheietură, sau, la tamburinele cu piele, <strong>frecând cu degetul mare, ușor umezit, marginea pielii</strong>: degetul „sare” pe piele și face zurgălăii să vibreze neîntrerupt.</p>
<ul><li>Umezește degetul foarte puțin; prea multă apă face degetul să alunece fără să prindă.</li>
<li>Apasă ușor și mișcă degetul pe o linie scurtă, în cerc, aproape de margine.</li>
<li>Tremolo-ul este bun pentru crescendo spre un accent: începe încet, termină cu o palmă.</li></ul>
<p class="note">Aici tremolo-ul este sunat de calculator: ține apăsat butonul „Tremolo” (sau tasta R). Tehnica degetului umed o exersezi cu o tamburină reală, de preferat cu un profesor.</p>`,
      demo(el) {
        demoPad(el);
        player(el, { pattern: 'P.D.RRRA', spb: 8, bpm: 76 });
      },
    },
    {
      id: 'accente', title: 'Accente și atingeri ușoare', level: 2, minutes: 8,
      html: `<p>Un <strong>accent</strong> este o bătaie mai puternică decât cele din jur (semn: <strong>&gt;</strong>). O <strong>atingere ușoară</strong> („fantomă”) este o bătaie foarte discretă, care umple spațiul dintre loviturile principale și face ritmul să „curgă”.</p>
<p>În grilă, <strong>PA</strong> este palma cu accent, <strong>uș</strong> este atingerea ușoară. Exersează: accent – ușor – deget – ușor – palmă – ușor – deget – ușor. Cele ușoare trebuie să se audă abia.</p>`,
      demo: demoPlayer('AuDuPuDu', 8, 80),
    },
    {
      id: 'vals', title: 'Valsul în 3/4', level: 2, minutes: 8,
      html: `<p>Într-o măsură de <strong>3/4</strong> sunt trei timpi: <strong>UNU</strong> – doi – trei. Timpul 1 este mai greu. La tamburină: palmă pe 1, degete pe 2 și 3. Notat în optimi: <code>1 + 2 + 3 +</code>.</p>
<p>Numără „unu-doi-trei, unu-doi-trei” și lasă mâna să facă un arc mic în aer după fiecare palmă. Începe lent, la aproximativ 80–90 BPM.</p>`,
      demo: demoPlayer('P.D.D.P.D.D.', 6, 90, PIECES),
    },
    {
      id: 'sincopa', title: 'Sincopa: accentul pe contratimp', level: 3, minutes: 10,
      html: `<p>O <strong>sincopă</strong> apare când accentul cade pe o parte slabă a măsurii, de exemplu pe „+”, în loc de timp. Creează senzația de balans și este foarte folosită în muzica ușoară și latino.</p>
<p>În ritmul de mai jos, accentul cade pe „+” de după „2”. Numără „unu + doi + trei + patru +” continuu, cu mâna liberă bătând sferturile pe genunchi, apoi adaugă tamburina.</p>`,
      demo: demoPlayer('P.DAP.D.', 8, 76),
    },
    {
      id: 'piesa', title: 'Prima piesă completă: acompaniament în 4 măsuri', level: 3, minutes: 12,
      html: `<p>Piesele din această secțiune sunt <strong>originale</strong>, compuse pentru exercițiu, nu melodii cunoscute. Alege una, pornește metronomul-ritm și cântă împreună cu el, apoi oprește mai întâi sunetul tău (bifează „Click” oprit și ascultă doar ritmul), în fine cântă singur, în tempo.</p>
<ol><li>Mai întâi doar măsurile 1–2, de câteva ori.</li><li>Apoi toate cele 4 măsuri, fără oprire între ele.</li><li>Variază dinamica: măsurile 1–2 la <strong>p</strong>, 3–4 la <strong>f</strong>.</li></ol>`,
      demo: demoPlayer(SONGS[0].pat, 8, 92, SONGS),
    },
  ];

  /* --------------------------------------------------------------- taburi */
  function tabPlay(el) {
    const stage = h('div.stage');
    stage.append(h('div.tamb-play',
      h('div', (() => { const d = h('div'); mkPad(d); return d; })()),
      h('div.tamb-demo',
        h('h3', { style: { margin: 0 } }, 'Cântă liber'),
        h('p.muted', 'Atinge centrul pentru palmă, marginea pentru deget. Butoanele de dedesubt dau scuturat, tremolo și accent. Mărește sau micșorează dinamica din glisor. Încearcă să păstrezi un puls constant.'),
        S.ui.metronome({ bpm: 80, beats: 4 }),
        legend())));
    el.append(stage);
  }

  function tabRitmuri(el) {
    el.append(h('p.muted', 'Alege un ritm, pornește-l și modifică-l după gust. Fiecare căsuță este o optime (jumătate de timp). Clicul sună pe fiecare timp.'));
    player(el, { pattern: PIECES[0].pat, spb: PIECES[0].spb, bpm: PIECES[0].bpm, presets: PIECES });
  }

  function tabPiese(el) {
    el.append(h('div.note', 'Toate piesele de aici sunt ',  h('strong', 'originale'), ', făcute pentru exercițiu. Sunt acompaniamente fără melodie: le poți cânta peste orice cântec în același tempo și metru.'));
    player(el, { pattern: SONGS[0].pat, spb: SONGS[0].spb, bpm: SONGS[0].bpm, presets: SONGS });
  }

  function tabTehnici(el) {
    const T = [
      ['P', 'Palmă (Pa)', 'Palma sau degetele întinse lovesc pielea între centru și margine. Mișcare scurtă, mâna sare imediat. Sunetul de bază, plin.'],
      ['A', 'Accent (PA)', 'Aceeași mișcare, dar de la mai sus și mai rapid. Se folosește pe timpii importanți sau pe sincope.'],
      ['D', 'Deget (De)', 'Vârfurile degetelor aproape de margine. Sunet scurt, clar, mai ușor, bun pentru alternare cu palma.'],
      ['u', 'Atingere ușoară (uș)', 'Atingere mică, abia auzită, între loviturile principale. Umple ritmul fără să îl îngreuneze.'],
      ['S', 'Scuturat (Sc)', 'Mișcare scurtă din încheietură, înainte și înapoi. Toți zurgălăii sună deodată. Bun pentru încheierea frazelor.'],
      ['R', 'Tremolo (Tr)', 'Rulare rapidă: din încheietură sau frecând cu degetul mare umezit marginea pielii. Crește tensiunea spre un accent.'],
    ];
    const cards = h('div.tamb-tech');
    T.forEach(([k, t, d]) => cards.append(h('div.card', h('h3', { style: { margin: '0 0 4px' } }, t), h('p', d),
      h('button.btn', { type: 'button', onclick: () => playStroke(k, A.now() + 0.01, velOf(k, 3), 0.6) }, 'Ascultă'))));
    const dyn = h('table', { style: { borderCollapse: 'collapse', width: '100%' } },
      h('tbody', DYN.map((d, i) => h('tr', h('td', { style: { padding: '4px 8px', fontWeight: 700 } }, d.n), h('td', { style: { padding: '4px 8px' } }, DYN_TXT[i])))));
    el.append(cards,
      h('div.card', h('h3', { style: { margin: '0 0 6px' } }, 'Semnele de dinamică'), h('div.scroll-x', dyn)),
      h('div.card', h('h3', { style: { margin: '0 0 6px' } }, 'Sfaturi'),
        h('ul', h('li', 'Încheietura rămâne moale: o mișcare tensionată obosește repede și sună aspru.'),
          h('li', 'Ține tamburina departe de corpul tău când scuturi, ca să nu înăbuși zurgălăii.'),
          h('li', 'Ritmul stă în mână, nu în volum: exersează lent, cu metronom, până ce loviturile sunt egale.'),
          h('li', 'Tamburina nu are înălțime fixă: nu se acordează, deci nu există note de învățat, doar ritmuri și timbre.'),
          h('li', 'Notația clasică folosește o linie, cu note fără înălțime; aici folosim grila, mai ușor de citit pentru început.'))));
  }

  /* ------------------------------------------------------------ antrenament */
  function tabTrain(el) {
    const modes = { ear: 'Ce lovitură aud?', dict: 'Dictare ritmică', tap: 'Ține tempoul' };
    const body = h('div'), bar = h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } });
    let cur = S.store.get('mode', 'ear');
    const show = (k) => {
      cur = k; S.store.set('mode', k); body.replaceChildren();
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
      ({ ear: earGame, dict: dictGame, tap: tapGame })[k](body);
    };
    Object.keys(modes).forEach((k) => bar.append(h('button.btn', { type: 'button', 'data-k': k, 'aria-pressed': 'false', onclick: () => show(k) }, modes[k])));
    el.append(bar, h('div', { style: { height: '12px' } }), body);
    show(modes[cur] ? cur : 'ear');
  }

  function earGame(root) {
    let adv = S.store.get('ear.adv', false), ans = null, streak = 0, tries = 0, right = 0;
    let best = S.store.get('rec.ear', 0);
    const out = h('div.tamb-stat'), fb = h('p', { 'aria-live': 'polite' }, 'Apasă „Ascultă” și alege lovitura.'), opts = h('div.tamb-opts');
    const upd = () => { out.replaceChildren(h('span', 'Serie: ', h('b.num', streak)), h('span', 'Corecte: ', h('b.num', right + '/' + tries)), h('span', 'Record serie: ', h('b.num', best))); };
    const set = () => (adv ? ['P', 'A', 'D', 'u', 'S', 'R'] : ['P', 'D', 'S', 'R']);
    const hear = () => { if (!ans) next(); playStroke(ans, A.now() + 0.02, ans === 'u' ? 0.7 : ans === 'A' ? 0.95 : 0.7, 0.55); };
    function next() { const s = set(); ans = s[Math.floor(Math.random() * s.length)]; }
    function build() {
      opts.replaceChildren();
      set().forEach((k) => opts.append(h('button.btn', { type: 'button', onclick: () => {
        if (!ans) { fb.textContent = 'Apasă mai întâi „Ascultă”.'; return; }
        tries++;
        if (k === ans) { right++; streak++; if (streak > best) { best = streak; S.store.set('rec.ear', best); } fb.className = 'good'; fb.textContent = 'Corect: ' + NAMES[ans] + '.'; }
        else { streak = 0; fb.className = 'bad'; fb.textContent = 'Nu: era ' + NAMES[ans].toLowerCase() + '.'; }
        ans = null; upd();
      } }, NAMES[k])));
    }
    const mode = h('button.btn', { type: 'button', 'aria-pressed': String(adv), onclick: () => { adv = !adv; S.store.set('ear.adv', adv); mode.setAttribute('aria-pressed', adv); mode.textContent = adv ? 'Avansat (6 lovituri)' : 'Simplu (4 lovituri)'; ans = null; build(); } }, adv ? 'Avansat (6 lovituri)' : 'Simplu (4 lovituri)');
    build(); upd();
    root.append(h('div.stage', h('p.muted', 'Ascultă o lovitură și recunoaște-o. La modul avansat apar accentul și atingerea ușoară, diferențe mai fine, mai ales de tărie.'),
      h('div.row', { style: { gap: '10px', flexWrap: 'wrap' } }, h('button.btn.primary', { type: 'button', onclick: hear }, 'Ascultă'), mode), opts, fb, out));
  }

  function dictGame(root) {
    const spb = 8; let pat = Array(spb).fill('.'), key = null, perfect = 0, best = S.store.get('rec.dict', 0), played = false;
    const g = grid(pat, spb, ['.', 'P', 'D']);
    const fb = h('p', { 'aria-live': 'polite' }, 'Apasă „Ascultă ritmul”, apoi completează grila.'), st = h('div.tamb-stat');
    const upd = () => { st.replaceChildren(h('span', 'Reușite perfecte la rând: ', h('b.num', perfect)), h('span', 'Record: ', h('b.num', best))); };
    function newKey() {
      do { key = Array.from({ length: spb }, (_, i) => { const r = Math.random(); return i === 0 ? 'P' : r < 0.4 ? '.' : r < 0.72 ? 'P' : 'D'; }); } while (key.filter((x) => x !== '.').length < 3);
    }
    const listen = () => {
      if (!key) newKey(); played = true;
      S.ui.schedule(key.map((k, i) => ({ t: i / 2, fn: (t) => { if (k !== '.') playStroke(k, t, velOf(k, 2), 0.3); } })), 80);
    };
    const check = h('button.btn.primary', { type: 'button', onclick: () => {
      if (!key || !played) { fb.className = ''; fb.textContent = 'Ascultă ritmul mai întâi.'; return; }
      let ok = 0; g.cells.forEach((c, i) => { const good = pat[i] === key[i]; if (good) ok++; c.classList.add(good ? 'ok' : 'ko'); });
      if (ok === spb) { perfect++; if (perfect > best) { best = perfect; S.store.set('rec.dict', best); } fb.className = 'good'; fb.textContent = 'Perfect: 8 din 8!'; }
      else { perfect = 0; fb.className = 'bad'; fb.textContent = ok + ' din ' + spb + ' pași corecți. Cele roșii sunt greșite; apasă „Ritm nou” sau încearcă iar.'; }
      upd();
    } }, 'Verifică');
    const fresh = h('button.btn', { type: 'button', onclick: () => { newKey(); played = false; pat.fill('.'); g.repaint(); g.cells.forEach((c) => c.classList.remove('ok', 'ko')); fb.className = ''; fb.textContent = 'Ritm nou. Ascultă-l.'; } }, 'Ritm nou');
    upd();
    root.append(h('div.stage', h('p.muted', 'Se cântă o măsură de 4 timpi în optimi (80 BPM). Pe fiecare pas e pauză, palmă (Pa) sau deget (De). Începe întotdeauna cu o palmă. Poți asculta de câte ori vrei.'),
      g.el, h('div.row', { style: { gap: '10px', flexWrap: 'wrap' } }, h('button.btn', { type: 'button', onclick: listen }, 'Ascultă ritmul'), check, fresh), fb, st));
  }

  function tapGame(root) {
    const BPM = 80, spb = 60 / BPM, N = 8;
    let beats = [], taps = [], running = false, timer = null;
    let best = S.store.get('rec.tap', null);
    const fb = h('p', { 'aria-live': 'polite' }, 'Apasă „Start”: 4 timpi de pregătire, apoi bate cu clicul 8 timpi.'), res = h('div.tamb-stat'), dots = h('div.tamb-log');
    const upd = () => res.replaceChildren(h('span', 'Cea mai mică abatere medie: ', h('b.num', best == null ? '–' : best + ' ms')));
    const finish = () => {
      if (!running) return; running = false; clearTimeout(timer); tapBtn.disabled = true; startBtn.disabled = false;
      const real = beats.slice(4), errs = taps.map((t) => Math.min(...real.map((b) => Math.abs(t - b))) * 1000);
      if (errs.length < 4) { fb.className = 'bad'; fb.textContent = 'Prea puține bătăi (' + errs.length + '). Încearcă din nou.'; return; }
      const avg = Math.round(errs.reduce((a, b) => a + b, 0) / errs.length);
      fb.className = avg < 45 ? 'good' : avg < 90 ? '' : 'bad';
      fb.textContent = 'Abatere medie: ' + avg + ' ms. ' + (avg < 45 ? 'Excelent!' : avg < 90 ? 'Bine, mai exersează.' : 'Mai încet și mai relaxat, ascultă clicul.') + ' (Include și întârzierea dispozitivului.)';
      if (best == null || avg < best) { best = avg; S.store.set('rec.tap', best); }
      upd();
    };
    const tapIt = () => {
      if (!running) return; const now = A.now();
      if (now < beats[4] - spb / 2) return;
      taps.push(now); playStroke('P', now + 0.005, 0.5, 0.3); dots.append(h('span', { style: { background: '#e0a443' } }, taps.length));
      if (taps.length >= N) finish();
    };
    const tapBtn = h('button.btn.primary', { type: 'button', disabled: true, style: { minHeight: '64px', fontSize: '1.1rem' }, onpointerdown: (e) => { e.preventDefault(); tapIt(); } }, 'Bate aici (sau Spațiu)');
    const startBtn = h('button.btn', { type: 'button', onclick: () => {
      taps = []; dots.replaceChildren(); beats = []; running = true; startBtn.disabled = true; tapBtn.disabled = false; fb.className = ''; fb.textContent = 'Ascultă 4 timpi, apoi bate 8.';
      const t0 = A.now() + 0.2;
      for (let i = 0; i < 4 + N; i++) { beats.push(t0 + i * spb); A.tone(i % 4 === 0 ? 1568 : 1046, { when: t0 + i * spb, dur: 0.03, type: 'square', gain: 0.12, release: 0.03 }); }
      timer = setTimeout(finish, (4 + N) * spb * 1000 + 700);
      S.onLeave(() => { running = false; clearTimeout(timer); });
    } }, 'Start');
    const onKey = (e) => { if (e.code === 'Space' && running && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) tapIt(); } };
    window.addEventListener('keydown', onKey); S.onLeave(() => window.removeEventListener('keydown', onKey));
    upd();
    root.append(h('div.stage', h('p.muted', 'Tempo fix, 80 BPM. Bate palma pe fiecare timp, exact pe clic. Scorul este abaterea medie față de clic; cu cât mai mică, cu atât mai bine.'),
      h('div.row', { style: { gap: '10px', flexWrap: 'wrap' } }, startBtn), tapBtn, dots, fb, res));
  }

  /* ------------------------------------------------------------ înregistrare */
  S.register({
    id: 'tamburina',
    name: 'Tamburină',
    family: 'Percuție',
    tagline: 'Zurgălăi și ritm: palmă, deget, scuturat și tremolo, de la pop la folk.',
    intro: 'Tamburina este una dintre cele mai accesibile percuții: o tobă plată cu zurgălăi metalici. Aici înveți loviturile de bază, dinamica, ritmurile simple pop și folk, scuturatul și tremolo-ul.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'ritmuri', label: 'Ritmuri', render: tabRitmuri },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPiese },
      { id: 'tehnici', label: 'Tehnici', render: tabTehnici },
    ],
  });
})();
