/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul BODHRÁN (tobă irlandeză pe cadru). Un singur fișier, de sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('bodhran-style')) {
    const st = document.createElement('style');
    st.id = 'bodhran-style';
    st.textContent = `
.bodhran-play { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 20px; align-items: start; }
.bodhran-wrap { display: flex; flex-direction: column; align-items: center; gap: 12px; min-width: 0; }
.bodhran-drum { position: relative; width: min(100%, 340px); aspect-ratio: 1; border-radius: 50%; border: 12px solid #6b4423; background: #4a2d14; touch-action: none; user-select: none; -webkit-user-select: none; cursor: pointer; box-shadow: 0 4px 0 #2a1a0b, inset 0 0 0 2px rgba(255,230,190,.25); }
.bodhran-drum.mini { width: min(100%, 250px); }
.bodhran-skin { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 42% 38%, #e6c590, #d2a966 60%, #b98a4a); }
.bodhran-skin.damp { background: radial-gradient(circle at 42% 38%, #d9b27a, #c39758 60%, #a97c3f); }
.bodhran-core { position: absolute; left: 25%; top: 25%; width: 50%; height: 50%; border-radius: 50%; border: 2px dashed rgba(60,36,12,.55); display: grid; place-items: center; color: #3a2410; font: 700 .8rem var(--font-body); text-align: center; pointer-events: none; }
.bodhran-edge { position: absolute; left: 0; right: 0; bottom: 7%; text-align: center; color: #3a2410; font: 700 .8rem var(--font-body); pointer-events: none; }
.bodhran-hand { position: absolute; left: -6%; top: 50%; width: 38%; height: 34%; margin-top: -17%; border-radius: 0 60px 60px 0; background: rgba(40,24,8,.0); border: 2px dashed rgba(60,36,12,0); color: transparent; font: 700 .72rem var(--font-body); display: grid; place-items: center; pointer-events: none; transition: background .12s; }
.bodhran-skin.damp .bodhran-hand { background: rgba(60,36,12,.30); border-color: rgba(60,36,12,.7); color: #2a1a0b; }
.bodhran-rip { position: absolute; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; border: 3px solid #fff6dc; background: rgba(255,246,220,.5); pointer-events: none; animation: bodhran-rip .35s ease-out forwards; }
@keyframes bodhran-rip { to { transform: scale(2.6); opacity: 0; } }
.bodhran-log { display: flex; flex-wrap: wrap; gap: 4px; min-height: 36px; justify-content: center; }
.bodhran-log span { min-width: 32px; height: 34px; padding: 0 4px; border-radius: 6px; display: grid; place-items: center; font: 800 .85rem var(--font-body); color: #14201e; }
.bodhran-ctl { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; }
.bodhran-ctl input[type=range] { flex: 1 1 120px; min-width: 100px; max-width: 260px; min-height: 40px; }
.bodhran-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.bodhran-chips .btn { min-height: 40px; padding: 6px 12px; font-size: .9rem; }
.bodhran-seq { display: grid; gap: 4px; align-items: center; min-width: 0; }
.bodhran-cnt { text-align: center; font: 600 .74rem var(--font-body); color: #7f948d; }
.bodhran-cnt.beat { color: #e9efe9; font-weight: 800; }
.bodhran-c { height: 44px; min-width: 0; border-radius: 6px; border: 1px solid #33443f; background: #1a2725; padding: 0; display: grid; place-items: center; font: 800 .86rem var(--font-body); color: #5d726b; cursor: pointer; }
.bodhran-c.beat { background: #223330; }
.bodhran-c.D { background: #e0a443; border-color: #e0a443; color: #14201e; }
.bodhran-c.U { background: #8fc7b8; border-color: #8fc7b8; color: #14201e; }
.bodhran-c.d, .bodhran-c.u { background: #1a2725; color: #f4f7f3; box-shadow: inset 0 0 0 3px #e0a443; }
.bodhran-c.u { box-shadow: inset 0 0 0 3px #8fc7b8; }
.bodhran-c.now { outline: 3px solid #f4f7f3; outline-offset: -1px; }
.bodhran-c.ok { box-shadow: inset 0 0 0 3px #5fc391; } .bodhran-c.ko { box-shadow: inset 0 0 0 3px #ff5a48; }
.bodhran-bars { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 18px; }
.bodhran-bar { border-radius: 8px; padding: 6px; border: 1px solid transparent; }
.bodhran-bar.cur { border-color: #e0a443; background: rgba(224,164,67,.08); }
.bodhran-bar .bodhran-seq .bodhran-c { height: 36px; cursor: default; }
.bodhran-bar-t { font: 700 .74rem var(--font-body); color: #9db0aa; margin-bottom: 4px; }
.bodhran-pad { border: 0; border-radius: 10px; min-height: 76px; min-width: 120px; font: 800 1rem var(--font-body); color: #14201e; cursor: pointer; background: #e0a443; touch-action: none; }
.bodhran-pad.hit { filter: brightness(1.25); transform: scale(.97); }
.bodhran-big { font: 800 2.2rem var(--font-display); line-height: 1; }
.bodhran-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
.bodhran-stats div { border: 1px solid #33443f; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 2px; }
.bodhran-stats b { font: 800 1.25rem var(--font-display); }
.bodhran-stats span { font-size: .78rem; color: #9db0aa; }
.bodhran-status { min-height: 1.5em; font-weight: 700; }
.bodhran-dots { display: flex; gap: 6px; flex-wrap: wrap; }
.bodhran-dots i { width: 16px; height: 16px; border-radius: 50%; border: 2px solid #9db0aa; opacity: .55; }
.bodhran-dots i.b { width: 20px; height: 20px; opacity: .9; }
.bodhran-dots i.on { background: #e0a443; border-color: #e0a443; opacity: 1; }
.bodhran-leg { display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; align-items: center; font-size: .92rem; }
.bodhran-leg i { width: 34px; height: 28px; border-radius: 6px; display: grid; place-items: center; font: 800 .8rem var(--font-body); font-style: normal; color: #14201e; background: #e0a443; }
.bodhran-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: start; }
.bodhran-check { display: flex; flex-direction: column; gap: 6px; }
.bodhran-check label { display: flex; gap: 10px; align-items: flex-start; min-height: 40px; padding: 8px 10px; border: 1px solid #33443f; border-radius: 8px; cursor: pointer; }
.bodhran-check input { width: 22px; height: 22px; margin: 0; accent-color: #e0a443; flex: 0 0 auto; }
@media (max-width: 800px) {
  .bodhran-play, .bodhran-two, .bodhran-bars { grid-template-columns: minmax(0, 1fr); }
}`;
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------- sunete */
  // Caractere: D = jos (tipper în jos), U = sus, d / u = aceleași cu mâna stângă apăsând pielea, . = pauză
  const VEL = { D: 1, U: 0.5, d: 0.85, u: 0.45 };
  const SYM = { D: 'J', U: 'S', d: 'J+', u: 'S+', '.': '·' };
  const NAMEC = { D: 'Jos', U: 'Sus', d: 'Jos apăsat', u: 'Sus apăsat' };
  function stroke(c, when, o) {
    o = o || {};
    const down = c === 'D' || c === 'd', damp = c === 'd' || c === 'u';
    const zone = o.zone != null ? o.zone : (down ? 0.25 : 0.5);
    const v = VEL[c] * (o.vel || 1), t = when || 0;
    const f = (damp ? 150 : 96) + zone * (damp ? 40 : 38);
    A.tone(f, { when: t, glideFrom: f * 1.55, type: 'sine', dur: damp ? 0.07 : 0.2, gain: 0.7 * v, attack: 0.002, release: damp ? 0.07 : 0.3 });
    A.tone(f * 2.3, { when: t, type: 'triangle', dur: 0.04, gain: 0.12 * v, attack: 0.001, release: damp ? 0.05 : 0.14, cutoff: 900 });
    A.noise({ when: t, dur: damp ? 0.05 : 0.09, gain: (0.32 + zone * 0.18) * v, filter: 'bandpass', freq: 700 + zone * 900 + (damp ? 500 : 0), q: 0.8 });
    A.noise({ when: t, dur: 0.025, gain: 0.18 * v, filter: 'highpass', freq: 3500, q: 0.7 });
  }
  function click(time, strong) { A.tone(strong ? 1568 : 1046, { when: time, dur: 0.03, type: 'square', gain: strong ? 0.1 : 0.07, release: 0.03 }); }

  /* --------------------------------------------------------------- tipare */
  // spb = pași pe pulsație (6/8: 3 optimi pe pulsația cu punct), bpm = pulsații pe minut
  const PATS = {
    'jig-puls': { name: 'Jig · puls', meter: '6/8', steps: 6, spb: 3, bpm: 70, seq: 'D..D..', note: 'Un jos la începutul fiecărui grup de trei optimi. Cel mai simplu acompaniament de jig.' },
    'jig-sus': { name: 'Jig · jos-sus', meter: '6/8', steps: 6, spb: 3, bpm: 70, seq: 'D.UD.U', note: 'Jos pe 1 și 4, sus ușor pe 3 și 6.' },
    'jig-plin': { name: 'Jig · plin', meter: '6/8', steps: 6, spb: 3, bpm: 66, seq: 'DUDDUD', note: 'Mâna ciocănelului merge fără oprire: jos-sus-jos în fiecare grup de trei.' },
    'jig-mana': { name: 'Jig · cu mâna stângă', meter: '6/8', steps: 6, spb: 3, bpm: 64, seq: 'DUdDUd', note: 'Variantă de exercițiu: a treia optime din fiecare grup cade apăsat (J+) ca să exersezi schimbarea timbrului.' },
    'reel-puls': { name: 'Reel · puls', meter: '4/4', steps: 8, spb: 2, bpm: 76, seq: 'D.D.D.D.', note: 'Un jos pe fiecare pulsație (pe sfertul de notă).' },
    'reel-plin': { name: 'Reel · jos-sus', meter: '4/4', steps: 8, spb: 2, bpm: 72, seq: 'DUDUDUDU', note: 'Mișcare continuă jos-sus pe optimi: jos pe pulsație, sus între pulsații.' },
    'reel-mana': { name: 'Reel · cu mâna stângă', meter: '4/4', steps: 8, spb: 2, bpm: 68, seq: 'DUdUDUdU', note: 'Variantă de exercițiu: pulsațiile 2 și 4 cad apăsat (J+).' },
    'slip-puls': { name: 'Slip jig · puls', meter: '9/8', steps: 9, spb: 3, bpm: 66, seq: 'D..D..D..', note: 'Un jos la începutul fiecăruia dintre cele trei grupuri de trei optimi.' },
    'slip-sus': { name: 'Slip jig · jos-sus', meter: '9/8', steps: 9, spb: 3, bpm: 64, seq: 'D.UD.UD.U', note: 'Jos pe 1, 4 și 7, sus ușor pe 3, 6 și 9.' },
    'slip-plin': { name: 'Slip jig · plin', meter: '9/8', steps: 9, spb: 3, bpm: 60, seq: 'DUDDUDDUD', note: 'Jos-sus-jos în fiecare dintre cele trei grupuri.' },
  };
  const PIECES = [
    { id: 'jig', name: 'Studiu în jig (6/8)', steps: 6, spb: 3, bpm: 64, bars: ['D..D..', 'D..D..', 'D.UD.U', 'D.UD.U', 'DUDDUD', 'DUDDUD', 'D.UD.U', 'D.....'] },
    { id: 'reel', name: 'Studiu în reel (4/4)', steps: 8, spb: 2, bpm: 70, bars: ['D.D.D.D.', 'D.D.D.D.', 'DUDUDUDU', 'DUDUDUDU', 'DUdUDUdU', 'DUdUDUdU', 'DUDUDUDU', 'D.......'] },
    { id: 'slip', name: 'Studiu în slip jig (9/8)', steps: 9, spb: 3, bpm: 60, bars: ['D..D..D..', 'D..D..D..', 'D.UD.UD.U', 'D.UD.UD.U', 'DUDDUDDUD', 'DUDDUDDUD', 'D.UD.UD.U', 'D........'] },
  ];
  function countLabels(steps, spb) {
    return Array.from({ length: steps }, (_, i) => (spb === 2 ? (i % 2 === 0 ? String(i / 2 + 1) : 'și') : String(i + 1)));
  }
  function cellFace(c) { return SYM[c] || '·'; }
  function cellClass(c, i, spb) { return 'bodhran-c' + (c !== '.' ? ' ' + c : '') + (i % spb === 0 ? ' beat' : ''); }

  /* ----------------------------------------------------- componente comune */
  function bindKeys(map, fn, up) {
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target;
      if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName) && tg.type !== 'range') return;
      const k = map[e.code]; if (k == null) return;
      e.preventDefault(); fn(k, true);
    };
    const ku = (e) => { const k = map[e.code]; if (k != null && up) up(k); };
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); });
  }

  // Toba virtuală: lovește pielea (centru = sunet adânc, margine = mai ascuțit), mâna stângă apasă pielea.
  function drumPad(el, o) {
    o = o || {};
    const st = { mode: 'alt', damp: false, next: 'D', logN: 0 };
    const skin = h('div.bodhran-skin', h('div.bodhran-core', 'Centru', h('br'), 'adânc'), h('div.bodhran-edge', 'Margine · mai ascuțit'), h('div.bodhran-hand', 'mâna stângă'));
    const drum = h('div.bodhran-drum' + (o.compact ? '.mini' : ''), { role: 'button', tabindex: 0, 'aria-label': 'Pielea tobei. Atinge ca să lovești: centrul sună adânc, marginea mai ascuțit.' }, skin);
    const log = h('div.bodhran-log', { 'aria-live': 'off' });
    const status = h('p.small.muted', { style: { textAlign: 'center' } });
    const dampBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => setDamp(!st.damp) }, 'Mâna stângă apasă pielea');
    const modeBtns = {};
    const setStatus = () => { status.textContent = 'Următoarea lovitură: ' + (st.mode === 'alt' ? (st.next === 'D' ? 'jos (J)' : 'sus (S)') : st.mode === 'D' ? 'jos (J)' : 'sus (S)') + (st.damp ? ', pielea apăsată' : ', piele liberă') + '.'; };
    function setDamp(v) { st.damp = v; dampBtn.setAttribute('aria-pressed', String(v)); skin.classList.toggle('damp', v); setStatus(); }
    function setMode(m) { st.mode = m; Object.keys(modeBtns).forEach((k) => modeBtns[k].setAttribute('aria-pressed', String(k === m))); setStatus(); }
    function hit(zone, px, py) {
      const dir = st.mode === 'alt' ? st.next : st.mode;
      if (st.mode === 'alt') st.next = dir === 'D' ? 'U' : 'D';
      const c = dir === 'D' ? (st.damp ? 'd' : 'D') : (st.damp ? 'u' : 'U');
      stroke(c, 0, { zone });
      const chip = h('span', { style: { background: dir === 'D' ? '#e0a443' : '#8fc7b8', boxShadow: st.damp ? 'inset 0 0 0 2px #14201e' : 'none' }, title: NAMEC[c] }, SYM[c]);
      log.append(chip); if (log.children.length > 14) log.firstChild.remove();
      const rip = h('i.bodhran-rip', { style: { left: px + '%', top: py + '%' } }); skin.append(rip); setTimeout(() => rip.remove(), 400);
      setStatus();
    }
    drum.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const r = drum.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy, rr = Math.min(1, Math.hypot(dx, dy) / (r.width / 2));
      hit(rr, 50 + (dx / r.width) * 100, 50 + (dy / r.height) * 100);
    });
    drum.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(0.2, 50, 50); } });
    const modes = h('div.bodhran-chips', { role: 'group', 'aria-label': 'Direcția loviturii' });
    [['alt', 'Alternează jos-sus'], ['D', 'Doar jos'], ['U', 'Doar sus']].forEach(([k, t]) => { modeBtns[k] = h('button.btn', { type: 'button', 'aria-pressed': String(k === st.mode), onclick: () => setMode(k) }, t); modes.append(modeBtns[k]); });
    bindKeys({ KeyF: 'c', KeyJ: 'e', KeyA: 'damp', ShiftLeft: 'damp', ShiftRight: 'damp' }, (k) => { if (k === 'damp') setDamp(true); else k === 'c' ? hit(0.2, 50, 50) : hit(0.85, 50, 12); }, (k) => { if (k === 'damp') setDamp(false); });
    setStatus();
    const kb = h('p.small.muted', { style: { textAlign: 'center' } }, 'Tastatură: ', h('kbd', 'F'), ' centru, ', h('kbd', 'J'), ' margine, ține ', h('kbd', 'A'), ' sau ', h('kbd', 'Shift'), ' ca să apeși pielea.');
    el.append(h('div.bodhran-wrap', drum, log, status, h('div.bodhran-ctl', { style: { justifyContent: 'center' } }, modes, dampBtn), o.compact ? null : kb));
  }

  // Click-track cu puncte pentru o măsură (6/8, 4/4, 9/8)
  const METERS = { '6/8': { steps: 6, spb: 3, bpm: 70 }, '4/4': { steps: 8, spb: 2, bpm: 76 }, '9/8': { steps: 9, spb: 3, bpm: 66 } };
  function clickTrack(el, startMeter) {
    let meter = startMeter || '6/8', cfg = METERS[meter], bpm = cfg.bpm;
    const dots = h('div.bodhran-dots'), btn = h('button.btn.primary', { type: 'button', onclick: () => { m.bpm = bpm; if (m.toggle()) btn.textContent = 'Oprește'; } }, 'Pornește');
    const label = h('span.num', bpm + ' pulsații/min'), chips = h('div.bodhran-chips', { role: 'group', 'aria-label': 'Măsura' });
    const range = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; m.bpm = bpm; label.textContent = bpm + ' pulsații/min'; } });
    const m = S.metronome({ bpm, steps: cfg.steps, stepsPerBeat: cfg.spb, click: false,
      onSchedule: (s, t) => { if (s % cfg.spb === 0) click(t, s === 0); },
      onStep: (s) => [...dots.children].forEach((d, i) => d.classList.toggle('on', i === s)),
      onStop: () => { [...dots.children].forEach((d) => d.classList.remove('on')); btn.textContent = 'Pornește'; } });
    function build() {
      dots.replaceChildren(); for (let i = 0; i < cfg.steps; i++) dots.append(h('i' + (i % cfg.spb === 0 ? '.b' : '')));
      Object.keys(modesB).forEach((k) => modesB[k].setAttribute('aria-pressed', String(k === meter)));
    }
    const modesB = {};
    Object.keys(METERS).forEach((k) => { modesB[k] = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { m.stop(); meter = k; cfg = METERS[k]; bpm = cfg.bpm; range.value = bpm; label.textContent = bpm + ' pulsații/min'; m.steps = cfg.steps; m.stepsPerBeat = cfg.spb; m.bpm = bpm; build(); } }, k); chips.append(modesB[k]); });
    build();
    el.append(h('div.stage', h('p.small.muted', 'Click-track: punctele mari sunt pulsațiile, punctele mici sunt optimile dintre ele. În 6/8 și 9/8 pulsația este nota cu punct.'),
      chips, dots, h('div.bodhran-ctl', btn, range, label)));
  }

  // Laborator de ritmuri: alege tiparul, ascultă-l, vezi-l pe grilă; opțional editabil.
  function rhythmLab(el, keys, o) {
    o = o || {};
    let key = keys[0], p = PATS[key], seq = p.seq.split(''), bpm = p.bpm, clickOn = true, mod = false;
    const grid = h('div.bodhran-seq'), chips = h('div.bodhran-chips', { role: 'group', 'aria-label': 'Tipar' });
    const info = h('p.small.muted'), tag = h('span.chip', { hidden: true }, 'modificat');
    const label = h('span.num'), cells = [];
    const reset = h('button.btn', { type: 'button', hidden: true, onclick: () => { seq = p.seq.split(''); mod = false; paintAll(); } }, 'Resetează tiparul');
    const range = h('input', { type: 'range', min: 40, max: 150, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; m.bpm = bpm; label.textContent = bpm + ' pulsații/min'; } });
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => { m.bpm = bpm; if (m.toggle()) playBtn.textContent = 'Oprește'; } }, 'Redă');
    const clickBtn = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { clickOn = !clickOn; clickBtn.setAttribute('aria-pressed', String(clickOn)); } }, 'Click pe pulsații');
    const m = S.metronome({ bpm, steps: p.steps, stepsPerBeat: p.spb, click: false,
      onSchedule: (s, t) => { const c = seq[s]; if (c && c !== '.') stroke(c, t); if (clickOn && s % p.spb === 0) click(t, s === 0); },
      onStep: (s) => cells.forEach((c, i) => c.classList.toggle('now', i === s)),
      onStop: () => { cells.forEach((c) => c.classList.remove('now')); playBtn.textContent = 'Redă'; } });
    const NEXT = { '.': 'D', D: 'U', U: 'd', d: 'u', u: '.' };
    function paint(i) { cells[i].className = cellClass(seq[i], i, p.spb); cells[i].textContent = cellFace(seq[i]); }
    function paintAll() { cells.forEach((_, i) => paint(i)); tag.hidden = reset.hidden = !mod; }
    function build() {
      grid.replaceChildren(); cells.length = 0;
      grid.style.gridTemplateColumns = 'repeat(' + p.steps + ', minmax(34px, 1fr))';
      countLabels(p.steps, p.spb).forEach((t, i) => grid.append(h('span.bodhran-cnt' + (i % p.spb === 0 ? '.beat' : ''), t)));
      for (let i = 0; i < p.steps; i++) {
        const c = h('button.bodhran-c', { type: 'button', 'aria-label': 'Pasul ' + (i + 1), onclick: () => {
          if (o.edit) { seq[i] = NEXT[seq[i]]; mod = true; }
          if (seq[i] !== '.') stroke(seq[i], 0);
          paintAll();
        } });
        cells.push(c); grid.append(c);
      }
      paintAll();
      info.textContent = p.meter + ' · ' + p.note + (o.edit ? ' Atinge un pas ca să schimbi lovitura (pauză, J, S, J+, S+).' : '');
      label.textContent = bpm + ' pulsații/min';
    }
    function choose(k) {
      m.stop(); key = k; p = PATS[k]; seq = p.seq.split(''); bpm = p.bpm; mod = false; range.value = bpm;
      m.steps = p.steps; m.stepsPerBeat = p.spb; m.bpm = bpm;
      Object.keys(btns).forEach((x) => btns[x].setAttribute('aria-pressed', String(x === k)));
      build();
    }
    const btns = {};
    keys.forEach((k) => { btns[k] = h('button.btn', { type: 'button', 'aria-pressed': String(k === key), onclick: () => choose(k) }, PATS[k].name); chips.append(btns[k]); });
    build();
    el.append(h('div.stage',
      keys.length > 1 ? chips : null,
      h('div.scroll-x', grid), info,
      h('div.bodhran-ctl', playBtn, clickBtn, range, label, tag, o.edit ? reset : null),
      h('p.small.muted', 'J = jos (↓), S = sus (↑), + = mâna stângă apasă pielea.')));
  }

  // Redă o piesă de studiu (mai multe măsuri) cu evidențierea măsurii curente
  function piecePlayer(el, pieceIds) {
    let pc = PIECES.find((x) => x.id === pieceIds[0]), bpm = pc.bpm;
    const wrap = h('div.bodhran-bars'), chips = h('div.bodhran-chips'), label = h('span.num'), blocks = [];
    const range = h('input', { type: 'range', min: 40, max: 130, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; m.bpm = bpm; label.textContent = bpm + ' pulsații/min'; } });
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => { m.bpm = bpm; if (m.toggle()) playBtn.textContent = 'Oprește'; } }, 'Redă');
    const m = S.metronome({ bpm, steps: pc.steps * pc.bars.length, stepsPerBeat: pc.spb, click: false,
      onSchedule: (s, t) => { const b = Math.floor(s / pc.steps), i = s % pc.steps, c = pc.bars[b][i]; if (c !== '.') stroke(c, t); if (i % pc.spb === 0) click(t, s === 0); },
      onStep: (s) => { const b = Math.floor(s / pc.steps), i = s % pc.steps; blocks.forEach((bl, bi) => { bl.el.classList.toggle('cur', bi === b); bl.cells.forEach((c, ci) => c.classList.toggle('now', bi === b && ci === i)); }); },
      onStop: () => { blocks.forEach((bl) => { bl.el.classList.remove('cur'); bl.cells.forEach((c) => c.classList.remove('now')); }); playBtn.textContent = 'Redă'; } });
    const btns = {};
    function build() {
      wrap.replaceChildren(); blocks.length = 0;
      pc.bars.forEach((bar, bi) => {
        const g = h('div.bodhran-seq', { style: { gridTemplateColumns: 'repeat(' + pc.steps + ', minmax(0, 1fr))' } }), cells = [];
        bar.split('').forEach((c, i) => { const ce = h('span', { class: cellClass(c, i, pc.spb) }, cellFace(c)); cells.push(ce); g.append(ce); });
        const bl = h('div.bodhran-bar', h('div.bodhran-bar-t', 'Măsura ' + (bi + 1)), h('div.scroll-x', g));
        blocks.push({ el: bl, cells }); wrap.append(bl);
      });
      label.textContent = bpm + ' pulsații/min';
    }
    function choose(id) {
      m.stop(); pc = PIECES.find((x) => x.id === id); bpm = pc.bpm; range.value = bpm; m.bpm = bpm; m.steps = pc.steps * pc.bars.length; m.stepsPerBeat = pc.spb;
      Object.keys(btns).forEach((k) => btns[k].setAttribute('aria-pressed', String(k === id))); build();
    }
    pieceIds.forEach((id) => { const x = PIECES.find((q) => q.id === id); btns[id] = h('button.btn', { type: 'button', 'aria-pressed': String(id === pc.id), onclick: () => choose(id) }, x.name); chips.append(btns[id]); });
    build();
    el.append(h('div.stage', pieceIds.length > 1 ? chips : null, wrap, h('div.bodhran-ctl', playBtn, range, label),
      h('p.small.muted', 'Studiu ORIGINAL de exercițiu (nu este o piesă tradițională): tiparele cresc în complexitate și se termină cu o singură lovitură. Repetă-l în buclă.')));
  }

  function soundBoard(el) {
    const defs = [['D', 0.2, 'Jos, centru'], ['D', 0.85, 'Jos, margine'], ['U', 0.5, 'Sus (ușor)'], ['d', 0.2, 'Jos, piele apăsată'], ['u', 0.5, 'Sus, piele apăsată']];
    el.append(h('div.stage', h('p.small.muted', 'Ascultă diferențele: centrul sună mai adânc, marginea mai ascuțit, lovitura în sus este mai ușoară, iar pielea apăsată dă un sunet mai scurt și mai sec.'),
      h('div.bodhran-chips', defs.map(([c, z, t]) => h('button.btn', { type: 'button', onclick: () => stroke(c, 0, { zone: z }) }, t)))));
  }

  /* -------------------------------------------------------------- lecții */
  const lessons = [
    { id: 'ce-este', title: 'Ce este bodhrán-ul', level: 1, minutes: 5,
      html: `<p>Bodhrán-ul este toba irlandeză pe cadru: o piele (de obicei de capră) întinsă pe un cerc de lemn, de regulă cu diametrul de 35–45 cm, fără rezonator dedesubt. Numele este irlandez; pronunția aproximativă pentru urechea românească este «bau-rân», cu accentul pe prima silabă.</p>
<p>Se cântă cu un ciocănel numit <b>tipper</b> (sau «beater»), ținut într-o mână, în timp ce cealaltă mână ține toba și, din spatele pielii, o poate <b>apăsa</b> sau lăsa liberă. Din aceste două gesturi iese toată muzica: unde lovești, în ce sens mișcă mâna ciocănelul și cât apeși pielea.</p>
<p>În muzica irlandeză de dans rolul lui este să sublinieze <b>ritmul și accentele</b> melodiei, nu să o acopere. Mai jos poți asculta cele cinci sunete de bază ale cursului.</p>`,
      demo(el) { soundBoard(el); } },
    { id: 'postura', title: 'Poziția și ținerea tobei', level: 1, minutes: 6,
      html: `<p>Stai pe un scaun fără brațe. Reazemă marginea de jos a cadrului pe coapsa de lângă mâna care ține ciocănelul și sprijină marginea de sus ușor de piept, ca toba să stea aproape verticală și stabilă.</p>
<ul><li>Mâna liberă (stânga, pentru dreptaci) intră în spatele pielii și ține cadrul de la interior; degetele pot atinge pielea din spate.</li>
<li>Ciocănelul se ține la mijloc, relaxat, ca un creion gros; nu strânge pumnul.</li>
<li>Mișcarea pornește din <b>încheietura mâinii</b>, cu antebrațul liber, nu din umăr.</li>
<li>Pentru stângaci, totul se oglindește.</li></ul>
<p>Nu există o singură poziție corectă pentru toți jucătorii; dimensiunea tobei și a mâinilor contează. Dacă te doare încheietura sau umărul, schimbă poziția și cere ajutorul unui profesor. Bifează ce ai verificat.</p>`,
      demo(el) {
        const items = ['Stau relaxat, cu spatele drept', 'Toba stă stabil între coapsă și piept', 'Mâna liberă ține cadrul din spate, fără încordare', 'Ciocănelul este ținut ca un creion, fără pumn', 'Umerii sunt jos, mișcarea vine din încheietura mâinii'];
        const saved = S.store.get('bodhran.check', []), box = h('div.bodhran-check');
        items.forEach((t, i) => { const cb = h('input', { type: 'checkbox', checked: !!saved[i], onchange: () => { const a = items.map((_, j) => box.querySelectorAll('input')[j].checked); S.store.set('bodhran.check', a); } }); box.append(h('label', cb, h('span', t))); });
        el.append(h('div.stage', h('h4', 'Lista de verificare a poziției'), box));
      } },
    { id: 'tipper', title: 'Ciocănelul: sus și jos', level: 1, minutes: 8,
      html: `<p>Ciocănelul lovește în ambele sensuri, ca un pendul: <b>jos</b> (↓) este lovitura principală, mai puternică, iar <b>sus</b> (↑) este lovitura de întoarcere, mai ușoară. În aceste pagini scriem <b>J</b> pentru jos și <b>S</b> pentru sus.</p>
<p>Exercițiu: pornește «Reel · jos-sus» la tempo lent și lasă mâna să se miște continuu, jos-sus-jos-sus. Mâna nu se oprește: când nu lovești, ciocănelul trece pe lângă piele. Cu timpul, mișcarea continuă e ceea ce îți dă ritm constant.</p>
<p>Lovește aproape de centru pentru un sunet adânc și spre margine pentru unul mai ascuțit; rămâi la început într-o zonă constantă.</p>`,
      demo(el) { rhythmLab(el, ['reel-puls', 'reel-plin']); } },
    { id: 'mana-stanga', title: 'Mâna stângă: schimbă timbrul', level: 1, minutes: 8,
      html: `<p>Piele liberă = sunet deschis, adânc, cu răsunet. Dacă apeși pielea din spate cu mâna liberă (degetele sau palma), sunetul devine <b>mai scurt, mai sec și mai ridicat</b>. Cu cât apeși mai aproape de locul loviturii, cu atât efectul e mai mare.</p>
<p>Notăm lovitura cu mâna apăsată cu semnul <b>+</b> (J+ sau S+). Încearcă pe toba de mai jos: ține apăsat butonul «Mâna stângă apasă pielea» sau tasta <kbd>A</kbd> (ori <kbd>Shift</kbd>) și compară cu lovituri libere. Toba virtuală aproximează fenomenul; pe o tobă reală poziția mâinii oferă mult mai multe nuanțe, pe care le descoperi cu urechea și cu profesorul.</p>`,
      demo(el) { drumPad(el, { compact: true }); } },
    { id: 'masuri', title: 'Pulsul și măsurile: 6/8, 4/4, 9/8', level: 1, minutes: 7,
      html: `<p>Muzica de dans irlandeză se bazează pe optimi grupate:</p>
<ul><li><b>Jig</b>: 6/8, două grupuri de trei optimi (1-2-3 4-5-6). Pulsațiile sunt pe 1 și 4.</li>
<li><b>Reel</b>: 4/4 (uneori scris 2/2), opt optimi pe măsură, patru pulsații.</li>
<li><b>Slip jig</b>: 9/8, trei grupuri de trei optimi (1-2-3 4-5-6 7-8-9).</li></ul>
<p>Pornește click-track-ul și numără cu voce tare, accentuând începutul fiecărui grup. Treci apoi la celelalte măsuri și observă cum se schimbă «legănarea».</p>`,
      demo(el) { clickTrack(el, '6/8'); } },
    { id: 'jig', title: 'Primul ritm: jig 6/8', level: 1, minutes: 10,
      html: `<p>Începe cu <b>puls</b>: un jos pe 1 și unul pe 4. Când ești sigur, adaugă <b>sus</b> ușor pe 3 și 6 (jos-pauză-sus). În final încearcă tiparul <b>plin</b>: jos-sus-jos în fiecare grup, cu accent pe 1 și 4.</p>
<p>Tiparele de aici sunt simplificări de lucru, nu «singurul fel» de a acompania un jig; fiecare jucător își construiește variante. Ține mâna în mișcare chiar și în pauze.</p>`,
      demo(el) { rhythmLab(el, ['jig-puls', 'jig-sus', 'jig-plin']); } },
    { id: 'reel', title: 'Reel în 4/4', level: 2, minutes: 10,
      html: `<p>Reel-ul este mai rapid și mai «drept» decât jig-ul: patru pulsații pe măsură. Primul pas este jos pe fiecare pulsație; apoi mâna continuă cu sus între pulsații (jos-sus pe optimi).</p>
<p>La tempo mare mișcarea trebuie să fie mică și relaxată; exersează lent, apoi crește câte 4–6 pulsații/min doar când tiparul e curat. Varianta «cu mâna stângă» apasă pielea pe pulsațiile 2 și 4, ca exercițiu de coordonare.</p>`,
      demo(el) { rhythmLab(el, ['reel-puls', 'reel-plin', 'reel-mana']); } },
    { id: 'slip', title: 'Slip jig în 9/8', level: 2, minutes: 10,
      html: `<p>Slip jig-ul este un jig în 9/8: trei grupuri de trei optimi. Gândește-l ca pe trei jos-uri egale pe măsură, la 1, 4 și 7.</p>
<p>Greșeala frecventă este să-l tratezi ca pe un 6/8 la care s-a adăugat o optime. Numără 1-2-3, 2-2-3, 3-2-3 ca să nu pierzi grupul al treilea, apoi adaugă sus ușor și, în final, tiparul plin.</p>`,
      demo(el) { rhythmLab(el, ['slip-puls', 'slip-sus', 'slip-plin']); } },
    { id: 'variatii', title: 'Accente, pauze și variații', level: 2, minutes: 10,
      html: `<p>Un acompaniament viu variază: scoate o lovitură (pauză), schimbă un jos în sus, apasă pielea pe o lovitură. Principiul este să păstrezi <b>pulsul</b> clar, chiar dacă variezi detaliile.</p>
<p>Mai jos tiparele sunt editabile: atinge un pas ca să treci prin pauză, J, S, J+, S+. Construiește-ți o variație, redă-o și întreabă-te dacă pulsația se aude încă. Folosește «Resetează tiparul» ca să revii.</p>`,
      demo(el) { rhythmLab(el, Object.keys(PATS), { edit: true }); } },
    { id: 'sesiune', title: 'Prima piesă de studiu și cântatul cu alții', level: 3, minutes: 12,
      html: `<p>Piesele de mai jos sunt <b>studii originale</b> de acompaniament pe opt măsuri: încep simplu, cresc în complexitate și se termină cu o singură lovitură. Cântă-le în buclă, cu click-ul pornit, apoi fără.</p>
<p>Când vei cânta cu alți muzicieni, ascultă întâi melodia, rămâi sub nivelul instrumentelor melodice ca volum și lasă loc: uneori cea mai bună lovitură este pauza. Dacă nu cunoști melodia, cântă cel mai simplu tipar (puls) și învață din ce auzi.</p>`,
      demo(el) { piecePlayer(el, ['jig', 'reel', 'slip']); } },
  ];

  /* --------------------------------------------------------------- taburi */
  function playTab(el) {
    const left = h('div'), right = h('div.col');
    right.append(h('div.stage', h('p.small.muted', 'Atinge toba. Implicit lovitura alternează jos-sus, ca la mâna unui jucător; ține apăsat butonul de mâna stângă pentru sunet apăsat.')));
    clickTrack(right, '6/8');
    drumPad(left);
    el.append(h('div.stage', h('div.bodhran-play', left, right)));
  }

  function trainTab(el) {
    const rec = (k, d) => S.store.get('bodhran.rec.' + k, d), setRec = (k, v) => S.store.set('bodhran.rec.' + k, v);
    /* Joc 1: deschis sau apăsat */
    const g1 = (() => {
      let n = 0, ok = 0, cur = null, locked = true;
      const st = h('p.bodhran-status'), best = h('span.muted.small'), btns = h('div.bodhran-ctl');
      const refresh = () => { best.textContent = 'Record: ' + rec('timbru', 0) + ' / 10'; };
      function play() { A.ctx(); stroke(cur.damp ? 'd' : 'D', 0, { zone: Math.random() * 0.8 }); }
      function next() { cur = { damp: Math.random() < 0.5 }; locked = false; play(); st.textContent = 'Runda ' + (n + 1) + ' din 10: deschis sau apăsat?'; st.className = 'bodhran-status'; }
      function answer(damp) {
        if (!cur || locked) return; locked = true;
        const good = damp === cur.damp; if (good) ok++; n++;
        st.textContent = (good ? 'Corect' : 'Greșit, era ' + (cur.damp ? 'apăsat' : 'deschis')) + '. Scor: ' + ok + ' / ' + n; st.className = 'bodhran-status ' + (good ? 'good' : 'bad');
        if (n >= 10) { if (ok > rec('timbru', 0)) setRec('timbru', ok); refresh(); st.textContent += '. Gata! Apasă «Începe» pentru o rundă nouă.'; cur = null; startBtn.textContent = 'Începe'; } else setTimeout(next, 900);
      }
      const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { n = 0; ok = 0; startBtn.textContent = 'Reîncepe'; next(); } }, 'Începe');
      btns.append(startBtn, h('button.btn', { type: 'button', onclick: () => cur && !locked && play() }, 'Ascultă din nou'), h('button.btn', { type: 'button', onclick: () => answer(false) }, 'Deschis'), h('button.btn', { type: 'button', onclick: () => answer(true) }, 'Apăsat'));
      refresh();
      return h('div.stage', h('h3', 'Deschis sau apăsat?'), h('p.small.muted', 'Ascultă o lovitură și spune dacă pielea era liberă (deschis) sau apăsată de mâna stângă. 10 runde.'), btns, st, best);
    })();

    /* Joc 2: ce măsură aud */
    const g2 = (() => {
      let n = 0, ok = 0, cur = null, locked = true, handle = null;
      const st = h('p.bodhran-status'), best = h('span.muted.small'), btns = h('div.bodhran-ctl');
      const refresh = () => { best.textContent = 'Record: ' + rec('masura', 0) + ' / 8'; };
      const GR = { '6/8': [6, 3], '4/4': [8, 2], '9/8': [9, 3] };
      function play() {
        const [steps, g] = GR[cur.m], dt = cur.dt, t0 = A.now() + 0.1;
        for (let b = 0; b < 3; b++) for (let i = 0; i < steps; i++) {
          const t = t0 + (b * steps + i) * dt;
          if (i === 0) stroke('D', t, { vel: 1.25 }); else if (i % g === 0) stroke('D', t, { vel: 0.85 }); else stroke('U', t, { vel: 0.8 });
        }
      }
      function next() { const k = Object.keys(GR); cur = { m: k[Math.floor(Math.random() * k.length)], dt: 0.17 + Math.random() * 0.06 }; locked = false; play(); st.textContent = 'Runda ' + (n + 1) + ' din 8: ce măsură auzi?'; st.className = 'bodhran-status'; }
      function answer(m) {
        if (!cur || locked) return; locked = true;
        const good = m === cur.m; if (good) ok++; n++;
        st.textContent = (good ? 'Corect' : 'Greșit, era ' + cur.m) + '. Scor: ' + ok + ' / ' + n; st.className = 'bodhran-status ' + (good ? 'good' : 'bad');
        if (n >= 8) { if (ok > rec('masura', 0)) setRec('masura', ok); refresh(); st.textContent += '. Gata! Apasă «Începe» pentru o rundă nouă.'; cur = null; } else handle = setTimeout(next, 1100);
      }
      S.onLeave(() => clearTimeout(handle));
      btns.append(h('button.btn.primary', { type: 'button', onclick: () => { clearTimeout(handle); n = 0; ok = 0; next(); } }, 'Începe'), h('button.btn', { type: 'button', onclick: () => cur && !locked && play() }, 'Ascultă din nou'),
        ...Object.keys(GR).map((k) => h('button.btn', { type: 'button', onclick: () => answer(k) }, k)));
      refresh();
      return h('div.stage', h('h3', 'Ce măsură auzi?'), h('p.small.muted', 'Trei măsuri de optimi: lovitura puternică marchează începutul măsurii, cele mai ușoare marchează grupurile. Număr de grupuri: 6/8 are două grupuri de trei, 9/8 are trei grupuri de trei, 4/4 are patru grupuri de două. 8 runde.'), btns, st, best);
    })();

    /* Joc 3: ține pulsul */
    const g3 = (() => {
      const BEATS = 16, COUNT = 4, bpm = 80;
      let beats = [], taps = [], running = false, nb = 0, fin = null;
      const st = h('p.bodhran-status'), best = h('span.muted.small'), stats = h('div.bodhran-stats'), dots = h('div.bodhran-dots');
      for (let i = 0; i < BEATS; i++) dots.append(h('i' + (i < COUNT ? '.b' : '')));
      const refresh = () => { best.textContent = 'Record: ' + rec('puls', 0) + '% pulsații prinse'; };
      const m = S.metronome({ bpm, steps: 4, click: false,
        onSchedule: (s, t) => { if (nb < BEATS) { beats.push(t); click(t, nb % 4 === 0); nb++; if (nb === BEATS) fin = setTimeout(finish, (t - A.now() + 0.5) * 1000); } },
        onStep: () => { const k = Math.min(BEATS - 1, [...dots.children].findIndex((d) => !d.classList.contains('on'))); if (k >= 0) dots.children[k].classList.add('on'); },
        onStop: () => { running = false; startBtn.textContent = 'Începe'; } });
      function finish() {
        m.stop(); const real = beats.slice(COUNT); let hit = 0, sum = 0, nHit = 0;
        real.forEach((b) => { let bd = 1e9, bs = 0; taps.forEach((t) => { const d = t - b; if (Math.abs(d) < Math.abs(bd)) { bd = d; bs = d; } }); if (Math.abs(bd) <= 0.15) { hit++; sum += bs; nHit++; } });
        const pct = Math.round((hit / real.length) * 100), avg = nHit ? Math.round((sum / nHit) * 1000) : 0;
        if (pct > rec('puls', 0)) setRec('puls', pct); refresh();
        st.textContent = 'Gata: ' + hit + ' din ' + real.length + ' pulsații prinse (±150 ms).'; st.className = 'bodhran-status ' + (pct >= 75 ? 'good' : '');
        stats.replaceChildren(h('div', h('b', pct + '%'), h('span', 'pulsații prinse')), h('div', h('b', (avg > 0 ? '+' : '') + avg + ' ms'), h('span', nHit ? (avg > 20 ? 'în medie în urmă' : avg < -20 ? 'în medie înainte' : 'în medie la timp') : 'nicio atingere')));
      }
      const pad = h('button.bodhran-pad', { type: 'button', 'aria-label': 'Lovește toba pe pulsație' }, 'Lovește');
      const tap = () => { stroke('D', 0, { zone: 0.25 }); pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 90); if (running) taps.push(A.now()); };
      pad.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
      pad.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) tap(); } });
      const startBtn = h('button.btn.primary', { type: 'button', onclick: () => {
        if (running) { m.stop(); clearTimeout(fin); st.textContent = 'Oprit.'; return; }
        clearTimeout(fin); beats = []; taps = []; nb = 0; running = true; stats.replaceChildren(); [...dots.children].forEach((d) => d.classList.remove('on'));
        m.bpm = bpm; m.start(); startBtn.textContent = 'Oprește'; st.textContent = 'Primele 4 pulsații sunt numărătoarea; începe să lovești de la a cincea.'; st.className = 'bodhran-status';
      } }, 'Începe');
      S.onLeave(() => clearTimeout(fin));
      refresh();
      return h('div.stage', h('h3', 'Ține pulsul'), h('p.small.muted', 'Lovește pe fiecare pulsație (sfert de notă, 80 pe minut) timp de 12 pulsații, după 4 de numărătoare. Latența dispozitivului poate adăuga o mică întârziere constantă.'), dots, h('div.bodhran-ctl', startBtn, pad), st, stats, best);
    })();
    el.append(g1, g2, g3);
  }

  function rhythmsTab(el) {
    el.append(h('p.muted', 'Toate tiparele cursului. Poți și să le modifici: atinge un pas ca să schimbi lovitura.'));
    rhythmLab(el, Object.keys(PATS), { edit: true });
  }

  function piecesTab(el) {
    el.append(h('p.muted', 'Trei studii originale de acompaniament, câte opt măsuri. Nu sunt piese tradiționale: sunt exerciții compuse pentru acest curs.'));
    piecePlayer(el, PIECES.map((x) => x.id));
  }

  function refTab(el) {
    el.append(h('div.bodhran-two',
      h('div.card', h('h3', 'Cum citești tiparele'),
        h('div.bodhran-leg', h('i', 'J'), h('span', 'jos: ciocănelul lovește în jos, accent'), h('i', { style: { background: '#8fc7b8' } }, 'S'), h('span', 'sus: lovitura de întoarcere, mai ușoară'),
          h('i', { style: { background: '#1a2725', color: '#f4f7f3', boxShadow: 'inset 0 0 0 3px #e0a443' } }, 'J+'), h('span', 'jos cu mâna stângă apăsând pielea'), h('i', { style: { background: '#1a2725', color: '#f4f7f3', boxShadow: 'inset 0 0 0 3px #8fc7b8' } }, 'S+'), h('span', 'sus cu pielea apăsată'),
          h('i', { style: { background: '#1a2725', color: '#7f948d' } }, '·'), h('span', 'pauză (mâna poate continua mișcarea)')),
        h('p.small.muted', 'Tastatură în tabul «Cântă»: F = centru, J = margine, A sau Shift apasă pielea.')),
      h('div.card.prose', h('h3', 'Dansuri și măsuri'),
        h('table', h('thead', h('tr', ['Dans', 'Măsura', 'Grupare'].map((t) => h('th', t)))),
          h('tbody', [['Jig', '6/8', '3 + 3'], ['Reel', '4/4 (sau 2/2)', '4 pulsații, câte 2 optimi'], ['Slip jig', '9/8', '3 + 3 + 3']].map((r) => h('tr', r.map((c) => h('td', c)))))),
        h('p.small.muted', 'Tempourile de dans reale sunt de obicei mult mai rapide decât cele de studiu din acest curs; începe lent.'))));
    el.append(h('div.card.prose', h('h3', 'Mic dicționar'),
      h('ul', h('li', h('b', 'Tipper'), ': ciocănelul cu care se lovește pielea (se numește și «beater»).'),
        h('li', h('b', 'Piele liberă / deschis'), ': mâna stângă nu atinge pielea; sunet adânc, cu răsunet.'),
        h('li', h('b', 'Apăsat'), ': mâna stângă apasă pielea din spate; sunet scurt și sec.'),
        h('li', h('b', 'Puls'), ': bătaia constantă pe care o simți (în 6/8 și 9/8, nota cu punct).'),
        h('li', h('b', 'Grup'), ': cele trei optimi care alcătuiesc o pulsație în jig și slip jig.')),
      h('p.small.muted', 'Îngrijire: ferește pielea de umezeală și de variații bruște de temperatură; unele tobe au sistem de acordaj, iar reglajul se face cu grijă și cu sfatul unui profesor sau constructor.')));
  }

  S.register({
    id: 'bodhran',
    name: 'Bodhrán',
    family: 'Percuție',
    tagline: 'toba irlandeză pe cadru, cu ciocănel: jig, reel și slip jig',
    intro: 'Bodhrán-ul este toba tradițională irlandeză pe cadru. Înveți ciocănelul sus-jos, schimbarea timbrului cu mâna stângă și ritmurile de bază: jig 6/8, reel 4/4 și slip jig 9/8.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'ritmuri', label: 'Ritmuri', render: rhythmsTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese de studiu', render: piecesTab },
      { id: 'referinta', label: 'Referință', render: refTab },
    ],
  });
})();
