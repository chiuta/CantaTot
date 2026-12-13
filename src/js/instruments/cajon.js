/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul CAJON. Un singur fișier, de sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('cajon-style')) {
    const st = document.createElement('style');
    st.id = 'cajon-style';
    st.textContent = `
.cajon-play { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 20px; align-items: start; }
.cajon-wrap { display: flex; flex-direction: column; align-items: center; gap: 0; }
.cajon-box { position: relative; width: min(100%, 300px); aspect-ratio: 30 / 42; border-radius: 8px; border: 4px solid #5b3a1d;
  background: repeating-linear-gradient(92deg, rgba(90,55,20,.0) 0 13px, rgba(90,55,20,.16) 13px 15px, rgba(90,55,20,0) 15px 31px, rgba(255,235,200,.10) 31px 33px), linear-gradient(180deg, #d9a968, #c08a4a 55%, #a87238);
  touch-action: none; user-select: none; -webkit-user-select: none; box-shadow: inset 0 0 0 2px rgba(255,240,210,.25); }
.cajon-box.mini { width: min(100%, 230px); }
.cajon-feet { display: flex; justify-content: space-between; width: min(100%, 300px); padding: 0 22px; }
.cajon-feet.mini { width: min(100%, 230px); }
.cajon-feet i { width: 34px; height: 9px; background: #2a1c10; border-radius: 0 0 5px 5px; }
.cajon-zone { position: absolute; border: 2px dashed rgba(40,24,8,.55); background: rgba(255,248,235,.14); color: #2a1a0b; font: 700 .82rem var(--font-body);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; padding: 2px; touch-action: none; line-height: 1.15; text-align: center; }
.cajon-zone small { font-weight: 600; font-size: .7rem; opacity: .8; }
.cajon-zone.dim { opacity: .38; }
.cajon-zone.hi { border-style: solid; border-color: #14201e; background: rgba(255,250,240,.42); }
.cajon-zone.hit { background: #fff6dc; border-color: #14201e; border-style: solid; transform: scale(.975); }
.cajon-zone.zB { top: 25%; height: 36%; width: 40%; }
.cajon-zone.zB.l { left: 10%; border-radius: 999px 0 0 999px; border-right-width: 1px; }
.cajon-zone.zB.r { left: 50%; border-radius: 0 999px 999px 0; border-left-width: 1px; }
.cajon-zone.zS { top: 1.5%; height: 19%; width: 29%; }
.cajon-zone.zS.l { left: 1.5%; border-radius: 4px 4px 18px 4px; }
.cajon-zone.zS.r { right: 1.5%; border-radius: 4px 4px 4px 18px; }
.cajon-zone.zt { top: 1.5%; height: 19%; width: 19%; border-radius: 4px 4px 12px 12px; }
.cajon-zone.zt.l { left: 31.5%; } .cajon-zone.zt.r { right: 31.5%; }
.cajon-low { position: absolute; left: 0; right: 0; bottom: 7%; text-align: center; font-size: .74rem; font-weight: 600; color: rgba(42,26,11,.7); padding: 0 12px; pointer-events: none; }
.cajon-log { display: flex; flex-wrap: wrap; gap: 4px; min-height: 34px; }
.cajon-log span { width: 30px; height: 34px; border-radius: 6px; display: grid; place-items: center; font: 700 .85rem var(--font-body); line-height: 1; color: #14201e; }
.cajon-log span small { font-size: .62rem; display: block; opacity: .75; }
.cajon-kB { background: #e0a443; } .cajon-kS { background: #ef8d6b; } .cajon-kt { background: #8fc7b8; }
.cajon-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; }
.cajon-grid.one { grid-template-columns: minmax(0, 1fr); }
.cajon-blk { display: grid; gap: 3px; align-items: center; }
.cajon-rl { font: 700 .72rem var(--font-body); color: #9db0aa; }
.cajon-cnt { text-align: center; font: 600 .72rem var(--font-body); color: #7f948d; }
.cajon-cnt.beat { color: #e9efe9; font-weight: 800; font-size: .82rem; }
.cajon-c { height: 34px; min-width: 0; border-radius: 6px; border: 1px solid #33443f; background: #1a2725; padding: 0; display: grid; place-items: center;
  font: 800 .78rem var(--font-body); color: #14201e; }
button.cajon-c { cursor: pointer; height: 40px; }
button.cajon-c:hover { border-color: #9db0aa; }
.cajon-c.beat { background: #223330; }
.cajon-c.on.B { background: #e0a443; border-color: #e0a443; }
.cajon-c.on.S { background: #ef8d6b; border-color: #ef8d6b; }
.cajon-c.on.t { background: #1a2725; border-color: #8fc7b8; color: #8fc7b8; }
.cajon-c.on.t.beat { background: #223330; }
.cajon-c.hand { background: none; border-color: transparent; color: #d9e2dd; height: 24px; font-size: .76rem; }
button.cajon-c.hand { height: 30px; }
.cajon-c.now { box-shadow: 0 0 0 2px #f4f7f3; }
.cajon-c.hand.now { box-shadow: none; color: #e0a443; }
.cajon-c.ok { box-shadow: inset 0 0 0 2px #5fc391; } .cajon-c.ko { box-shadow: inset 0 0 0 3px #ff5a48; }
.cajon-ctl { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; }
.cajon-ctl input[type=range] { flex: 1 1 120px; min-width: 100px; max-width: 260px; min-height: 40px; }
.cajon-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.cajon-chips .btn { min-height: 40px; padding: 6px 12px; font-size: .9rem; }
.cajon-pads { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; touch-action: none; user-select: none; -webkit-user-select: none; }
.cajon-pad { border: 0; border-radius: 10px; min-height: 76px; font: 800 1rem var(--font-body); color: #14201e; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; touch-action: none; }
.cajon-pad small { font-weight: 600; font-size: .74rem; opacity: .8; }
.cajon-pad.hit { filter: brightness(1.25); transform: scale(.97); }
.cajon-dev { position: relative; height: 26px; border-radius: 13px; background: #1a2725; border: 1px solid #33443f; overflow: hidden; }
.cajon-dev::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: #9db0aa; }
.cajon-dev::after { content: ""; position: absolute; left: 37.5%; width: 25%; top: 0; bottom: 0; background: rgba(95,195,145,.18); }
.cajon-dev i { position: absolute; top: 4px; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; background: #e0a443; z-index: 1; transition: left .06s; }
.cajon-devlab { display: flex; justify-content: space-between; font-size: .74rem; color: #9db0aa; }
.cajon-big { font: 800 2.4rem var(--font-display); line-height: 1; }
.cajon-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
.cajon-stats div { border: 1px solid #33443f; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 2px; }
.cajon-stats b { font: 800 1.25rem var(--font-display); }
.cajon-stats span { font-size: .78rem; color: #9db0aa; }
.cajon-chords { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.cajon-chord { border: 1px solid #33443f; border-radius: 10px; padding: 10px 4px; text-align: center; display: flex; flex-direction: column; gap: 2px; }
.cajon-chord b { font: 800 1.25rem var(--font-display); }
.cajon-chord span { font-size: .76rem; color: #9db0aa; }
.cajon-chord.now { background: #3a2e17; border-color: #e0a443; }
.cajon-status { min-height: 1.5em; font-weight: 700; }
.cajon-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: start; }
.cajon-leg { display: grid; grid-template-columns: auto 1fr; gap: 8px 12px; align-items: center; font-size: .92rem; }
.cajon-leg i { width: 26px; height: 26px; border-radius: 6px; display: grid; place-items: center; font: 800 .8rem var(--font-body); font-style: normal; color: #14201e; }
@media (max-width: 800px) {
  .cajon-play, .cajon-two { grid-template-columns: minmax(0, 1fr); }
  .cajon-grid { grid-template-columns: minmax(0, 1fr); }
  .cajon-chord b { font-size: 1.05rem; }
}`;
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------- sunete */
  // B = bas, S = slap (ton acut cu sârme), t = tip (notă fantomă)
  function hit(kind, when, vel) {
    const t = when || 0, v = vel == null ? 1 : vel;
    if (kind === 'B') {
      A.tone(55, { when: t, glideFrom: 110, type: 'sine', dur: 0.14, gain: 0.85 * v, attack: 0.002, release: 0.24 });
      A.tone(110, { when: t, glideFrom: 170, type: 'triangle', dur: 0.05, gain: 0.16 * v, attack: 0.002, release: 0.1, cutoff: 500 });
      A.noise({ when: t, dur: 0.07, gain: 0.4 * v, filter: 'lowpass', freq: 260, q: 0.7 });
    } else if (kind === 'S') {
      A.noise({ when: t, dur: 0.06, gain: 0.5 * v, filter: 'bandpass', freq: 2900, q: 0.9 });
      A.noise({ when: t, dur: 0.12, gain: 0.17 * v, filter: 'highpass', freq: 4500, q: 0.7 });
      A.tone(350, { when: t, type: 'triangle', dur: 0.035, gain: 0.24 * v, attack: 0.001, release: 0.07 });
    } else if (kind === 't') {
      A.noise({ when: t, dur: 0.03, gain: 0.13 * v, filter: 'bandpass', freq: 3200, q: 1 });
      A.noise({ when: t, dur: 0.05, gain: 0.035 * v, filter: 'highpass', freq: 5000, q: 0.7 });
      A.tone(380, { when: t, type: 'triangle', dur: 0.015, gain: 0.05 * v, attack: 0.001, release: 0.04 });
    }
  }
  function click(time, strong) { A.tone(strong ? 1568 : 1046, { when: time, dur: 0.03, type: 'square', gain: strong ? 0.11 : 0.08, release: 0.03 }); }
  function patClick(p, s, time) {
    if (p.accents) { click(time, p.accents.includes(s)); return; }
    if (s % p.spb === 0) click(time, s % (p.bar || p.steps) === 0);
  }

  const KEYS = { KeyF: ['B', 'S'], KeyJ: ['B', 'D'], KeyD: ['S', 'S'], KeyK: ['S', 'D'], KeyS: ['t', 'S'], KeyL: ['t', 'D'] };
  const NAME = { B: 'Bas', S: 'Slap', t: 'Tip' };
  function bindKeys(fn) {
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target;
      if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName) && tg.type !== 'range') return;
      const k = KEYS[e.code]; if (!k) return;
      e.preventDefault(); fn(k[0], k[1]);
    };
    document.addEventListener('keydown', kd);
    S.onLeave(() => document.removeEventListener('keydown', kd));
  }
  function flash(el) { if (!el) return; el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 110); }

  /* --------------------------------------------------------------- tipare */
  const C16 = ['1', 'e', 'și', 'a', '2', 'e', 'și', 'a', '3', 'e', 'și', 'a', '4', 'e', 'și', 'a'];
  function autoHands(seq, spb) {
    const a = seq.split('');
    if (spb === 4) {
      const fine = a.some((c, i) => c !== '.' && i % 2 === 1);
      const coarse = a.every((c, i) => c === '.' || i % 4 === 0);
      if (coarse) return a.map((c, i) => (i % 8 < 4 ? 'D' : 'S'));
      return a.map((c, i) => (fine ? (i % 2 ? 'S' : 'D') : (i % 4 === 0 ? 'D' : 'S')));
    }
    return a.map((c, i) => (i % 2 ? 'S' : 'D'));
  }
  // P(id, nume, secvență, opțiuni) – secvența: B / S / t / . pe fiecare pas
  function P(id, name, seq, o) {
    o = o || {}; seq = seq.replace(/\s/g, '');
    const spb = o.spb || 4, steps = seq.length;
    const labels = o.labels || (spb === 4 ? Array.from({ length: steps }, (_, i) => C16[i % 16]) : Array.from({ length: steps }, (_, i) => String((i % 6) + 1)));
    return { id, name, seq, hands: o.hands || autoHands(seq, spb).join(''), spb, steps, block: o.block || (spb === 4 ? 8 : 6), bar: o.bar || (spb === 4 ? 16 : 6),
      bpm: o.bpm || 80, labels, beats: o.beats || null, accents: o.accents || null, desc: o.desc || '', unit: o.unit || 'BPM' };
  }
  function clone(d, saved) {
    const p = Object.assign({}, d);
    p.seq = (saved && saved.seq && saved.seq.length === d.steps ? saved.seq : d.seq).split('');
    p.hands = (saved && saved.hands && saved.hands.length === d.steps ? saved.hands : d.hands).split('');
    return p;
  }
  const isBeat = (p, i) => (p.beats ? p.beats.includes(i) : i % p.spb === 0);

  const LIB = [
    P('rock1', 'Rock de bază', 'B.t.S.t.B.t.S.t.', { bpm: 84, desc: 'Setul de tobe „tradus” pe cajon: bas pe 1 și 3 (toba mare), slap pe 2 și 4 (premierul), tip-uri pe optimile dintre ele (fusul).' }),
    P('rock2', 'Rock cu bas dublu', 'B.t.S.t.B.B.S.t.', { bpm: 84, desc: 'Același ritm, cu un bas în plus pe „3 și”. Este poate cel mai folosit ritm de acompaniament pe cajon.' }),
    P('rock3', 'Rock cu bas anticipat', 'B.t.S.tBB.t.S.t.', { bpm: 80, desc: 'Un bas scurt pe „a”-ul timpului 2 împinge ritmul spre timpul 3.' }),
    P('pop', 'Pop acustic', 'B..tS.tB..B.S.t.', { bpm: 92, desc: 'Basul sincopat („a” de la 2 și „și” de la 3) dă balansul tipic pieselor acustice. Slap-ul rămâne neclintit pe 2 și 4.' }),
    P('sais', 'Șaisprezecimi cu note fantomă', 'BtttStttBtBtSttt', { bpm: 72, desc: 'Mâinile alternează fără oprire D S D S. Doar basul și slap-ul se aud tare; restul sunt tip-uri abia atinse.' }),
    P('balada', 'Baladă (half-time)', 'B.t.t.t.S.t.t.B.', { bpm: 70, desc: 'Un singur slap pe măsură, pe timpul 3. Ritmul pare de două ori mai lent, deși tempoul e același.' }),
    P('funk', 'Groove sincopat', 'B.tBS.tt.BB.S.tB', { bpm: 84, desc: 'Basuri pe șaisprezecimi neaccentuate; slap-ul pe 2 și 4 ține ritmul la locul lui. Exersează întâi rar.' }),
    P('tangos', 'Tangos flamenco (simplificat)', 't.B.S.t.B.B.S.t.', { bpm: 90, desc: 'Compas de 4 timpi în care timpul 1 e slab (aici doar un tip), iar greutatea cade pe 2, 3 și 4. O formă de bază; cajoneros folosesc multe variante.' }),
    P('rumba', 'Rumba flamenca (simplificat)', 'B.tS.tB.B.t.S.t.', { bpm: 96, desc: 'Prima jumătate grupează șaisprezecimile 3 + 3 + 2 (accente pe 1, pe „a”-ul lui 1 și pe „2 și”), ca mâna dreaptă a chitaristului de rumba. O formă de bază, nu singura.' }),
    P('sase', 'Ritm în 6/8', 'BttSttBtBStt', { spb: 3, bpm: 60, unit: 'BPM (pătrime cu punct)', desc: 'Două măsuri de 6/8, câte șase optimi fiecare, simțite în doi timpi mari: bas pe 1, slap pe 4. În a doua măsură apare un bas în plus pe 3.' }),
    P('buleria', 'Bulería – compasul de 12 (concept)', 'SttSttStStSt', { spb: 1, bpm: 170, block: 6, bar: 12, unit: 'numărători/min', labels: ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
      beats: [0, 3, 6, 8, 10], accents: [0, 3, 6, 8, 10], desc: 'Ciclu de 12 numărători cu accente pe 12, 3, 6, 8 și 10. Aici accentele sunt slap-uri și restul tip-uri: un schelet pentru a simți compasul, nu un tipar „oficial” de cajon.' }),
  ];
  const byId = (id) => LIB.find((p) => p.id === id);

  /* ----------------------------------------------------------------- grilă */
  function makeGrid(p, o) {
    o = o || {};
    const root = h('div.cajon-grid' + (p.steps <= p.block ? '.one' : ''));
    const cols = Array.from({ length: p.steps }, () => []);
    const cell = { B: [], S: [], t: [], H: [] };
    const tag = o.editable ? 'button.cajon-c' : 'div.cajon-c';
    for (let b = 0; b < p.steps; b += p.block) {
      const blk = h('div.cajon-blk'); blk.style.gridTemplateColumns = '30px repeat(' + p.block + ', minmax(0, 1fr))';
      blk.append(h('span'));
      for (let i = b; i < b + p.block; i++) blk.append(h('span.cajon-cnt' + (isBeat(p, i) ? '.beat' : ''), p.labels[i]));
      ['B', 'S', 't'].forEach((k) => {
        blk.append(h('span.cajon-rl', NAME[k]));
        for (let i = b; i < b + p.block; i++) {
          const c = h(tag + (isBeat(p, i) ? '.beat' : ''), o.editable ? { type: 'button', 'aria-label': NAME[k] + ', pasul ' + (i + 1), onclick: () => { p.seq[i] = p.seq[i] === k ? '.' : k; if (p.seq[i] !== '.') hit(k); refresh(); if (o.onChange) o.onChange(); } } : null);
          cell[k][i] = c; cols[i].push(c); blk.append(c);
        }
      });
      blk.append(h('span.cajon-rl', 'Mâna'));
      for (let i = b; i < b + p.block; i++) {
        const c = h(tag + '.hand', o.editable ? { type: 'button', 'aria-label': 'Mâna, pasul ' + (i + 1), onclick: () => { if (p.seq[i] === '.') return; p.hands[i] = p.hands[i] === 'D' ? 'S' : 'D'; refresh(); if (o.onChange) o.onChange(); } } : null);
        cell.H[i] = c; cols[i].push(c); blk.append(c);
      }
      root.append(blk);
    }
    function refresh() {
      for (let i = 0; i < p.steps; i++) {
        ['B', 'S', 't'].forEach((k) => { const on = p.seq[i] === k; cell[k][i].classList.toggle('on', on); cell[k][i].classList.toggle(k, on); cell[k][i].textContent = on ? k : ''; if (o.editable) cell[k][i].setAttribute('aria-pressed', on); });
        cell.H[i].textContent = p.seq[i] === '.' ? '' : p.hands[i];
      }
    }
    let last = -1;
    function setStep(s) { if (last >= 0 && cols[last]) cols[last].forEach((c) => c.classList.remove('now')); last = s; if (s >= 0 && cols[s]) cols[s].forEach((c) => c.classList.add('now')); }
    refresh();
    return { el: root, refresh, setStep };
  }

  function tempoCtl(get, set, min, max, unit) {
    const lab = h('span.num.small', get() + ' ' + unit);
    const r = h('input', { type: 'range', min, max, value: get(), 'aria-label': 'Tempo', oninput: () => { set(+r.value); lab.textContent = r.value + ' ' + unit; } });
    return { r, lab, sync(u) { r.value = get(); lab.textContent = get() + ' ' + (u || unit); unit = u || unit; } };
  }
  function toggleBtn(label, get, set) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(!!get())); } }, label);
    return b;
  }

  /* ------------------------------------- widget: tipar(e) redat(e) în buclă */
  function patternWidget(el, defs, o) {
    o = o || {};
    const saved = o.persist ? S.store.get('cajon.edits', {}) : {};
    const pats = defs.map((d) => clone(d, saved[d.id]));
    let cur = pats[0], grid = null, m = null, clickOn = o.click !== false, bpm = cur.bpm;
    const bpms = {};
    const chips = h('div.cajon-chips'), desc = h('p.muted.small'), gridBox = h('div');
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (m && m.running ? stop() : start()) }, 'Pornește');
    const tc = tempoCtl(() => bpm, (v) => { bpm = v; bpms[cur.id] = v; if (m) m.bpm = v; }, 40, 240, cur.unit);
    function stop() { if (m) m.stop(); }
    function start() {
      stop(); const p = cur, g = grid;
      m = S.metronome({ bpm, steps: p.steps, stepsPerBeat: p.spb, click: false,
        onSchedule(s, t) { if (clickOn) patClick(p, s, t); if (p.seq[s] !== '.') hit(p.seq[s], t); },
        onStep(s) { g.setStep(s); },
        onStop() { g.setStep(-1); playBtn.textContent = 'Pornește'; } });
      m.start(); playBtn.textContent = 'Oprește';
    }
    function persist() {
      if (!o.persist) return;
      const all = S.store.get('cajon.edits', {}); const d = defs.find((x) => x.id === cur.id);
      if (cur.seq.join('') === d.seq && cur.hands.join('') === d.hands) delete all[cur.id]; else all[cur.id] = { seq: cur.seq.join(''), hands: cur.hands.join('') };
      S.store.set('cajon.edits', all);
    }
    function select(p) {
      const was = m && m.running; stop(); cur = p; bpm = bpms[p.id] || p.bpm; tc.sync(p.unit);
      [...chips.children].forEach((b, i) => b.setAttribute('aria-pressed', String(pats[i] === p)));
      desc.textContent = p.desc; desc.style.display = p.desc ? '' : 'none';
      grid = makeGrid(p, { editable: o.editable, onChange: persist });
      gridBox.replaceChildren(grid.el);
      if (was) start();
    }
    if (pats.length > 1) pats.forEach((p) => chips.append(h('button.btn', { type: 'button', onclick: () => select(p) }, p.name)));
    const ctl = h('div.cajon-ctl', playBtn, tc.r, tc.lab, toggleBtn('Clic', () => clickOn, (v) => (clickOn = v)));
    if (o.editable) {
      ctl.append(h('button.btn', { type: 'button', onclick: () => { const d = defs.find((x) => x.id === cur.id); cur.seq = d.seq.split(''); cur.hands = d.hands.split(''); persist(); const i = pats.indexOf(cur); select(pats[i]); } }, 'Revino la original'),
        h('button.btn', { type: 'button', onclick: () => { cur.seq = cur.seq.map(() => '.'); persist(); grid.refresh(); } }, 'Golește'));
    }
    const stage = h('div.stage', o.title && h('h3', o.title), pats.length > 1 && chips, desc, gridBox, ctl);
    el.append(stage);
    select(pats[0]);
    return { stage };
  }

  /* --------------------------------------------------- cajonul desenat (față) */
  function makeCajon(o) {
    o = o || {};
    const z = {};
    const mk = (cls, kind, hand, label, key) => {
      const b = h('button.cajon-zone.' + cls + '.' + (hand === 'S' ? 'l' : 'r') + (o.hi ? (o.hi === kind ? '.hi' : '.dim') : ''),
        { type: 'button', 'aria-label': NAME[kind] + ', mâna ' + (hand === 'S' ? 'stângă' : 'dreaptă') + ' (tasta ' + key + ')',
          onpointerdown: (e) => { e.preventDefault(); strike(kind, hand); } }, label, h('small', key));
      z[kind + hand] = b; return b;
    };
    const box = h('div.cajon-box' + (o.mini ? '.mini' : ''),
      mk('zS', 'S', 'S', 'Slap', 'D'), mk('zt', 't', 'S', 'Tip', 'S'), mk('zt', 't', 'D', 'Tip', 'L'), mk('zS', 'S', 'D', 'Slap', 'K'),
      mk('zB', 'B', 'S', 'Bas', 'F'), mk('zB', 'B', 'D', 'Bas', 'J'),
      h('div.cajon-low', 'Jumătatea de jos nu se lovește: sunetul e înfundat și te obligă să te cocoșezi.'));
    box.addEventListener('contextmenu', (e) => e.preventDefault());
    function strike(kind, hand) { hit(kind); flash(z[kind + hand]); if (o.onHit) o.onHit(kind, hand); }
    const el = h('div.cajon-wrap', box, h('div.cajon-feet' + (o.mini ? '.mini' : ''), h('i'), h('i')));
    return { el, strike };
  }
  function makePads(onHit) {
    const z = {};
    const mk = (k, keys) => { const b = h('button.cajon-pad.cajon-k' + k, { type: 'button', onpointerdown: (e) => { e.preventDefault(); strike(k); } }, NAME[k] + ' (' + k + ')', h('small', keys)); z[k] = b; return b; };
    const el = h('div.cajon-pads', mk('B', 'F / J'), mk('S', 'D / K'), mk('t', 'S / L'));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    function strike(k) { hit(k); flash(z[k]); onHit(k); }
    return { el, strike };
  }
  const legend = () => h('div.cajon-leg',
    h('i.cajon-kB', 'B'), h('span', h('b', 'Bas'), ' – palma plină, la 10–15 cm sub marginea de sus. Taste ', h('kbd', 'F'), ' ', h('kbd', 'J')),
    h('i.cajon-kS', 'S'), h('span', h('b', 'Slap'), ' – degetele pe marginea de sus, spre colțuri. Taste ', h('kbd', 'D'), ' ', h('kbd', 'K')),
    h('i.cajon-kt', 't'), h('span', h('b', 'Tip'), ' – vârfurile degetelor, foarte încet (notă fantomă). Taste ', h('kbd', 'S'), ' ', h('kbd', 'L')));

  /* ============================================================ TAB: Cântă */
  function playTab(el) {
    const log = h('div.cajon-log'), cnt = h('span.muted.small.num', 'Nicio lovitură încă. Atinge o zonă sau apasă o tastă.');
    let n = 0;
    const cj = makeCajon({ onHit(k, hd) {
      n++; if (log.children.length >= 16) log.firstChild.remove();
      log.append(h('span.cajon-k' + k, h('span', k, h('small', hd))));
      cnt.textContent = n + (n === 1 ? ' lovitură' : ' lovituri') + ' · ultimele 16, cu mâna folosită (D = dreapta, S = stânga)';
    } });
    bindKeys(cj.strike);
    const metro = S.ui.metronome({ bpm: 80, beats: 4 });
    el.append(h('div.cajon-play',
      h('div.stage', cj.el, h('p.muted.small', { style: { textAlign: 'center' } }, 'Fața cajonului (tapa), văzută de cel care stă pe el. Jumătatea stângă e mâna stângă, cea dreaptă e mâna dreaptă. Poți atinge mai multe zone deodată.')),
      h('div.col',
        h('div.card', h('h3', 'Metronom'), metro, h('p.muted.small', 'Începe la 60–80 BPM și lovește basul pe fiecare clic. Abia apoi adaugă slap-ul pe 2 și 4.')),
        h('div.stage', h('h3', 'Ce ai cântat'), log, cnt, h('div.row', h('button.btn', { type: 'button', onclick: () => { log.replaceChildren(); n = 0; cnt.textContent = 'Nicio lovitură încă. Atinge o zonă sau apasă o tastă.'; } }, 'Șterge'))),
        h('div.card', h('h3', 'Cele trei sunete'), legend(),
          h('p.muted.small', 'Pe tastatură, mâna stângă stă pe ', h('kbd', 'S'), ' ', h('kbd', 'D'), ' ', h('kbd', 'F'), ', iar dreapta pe ', h('kbd', 'J'), ' ', h('kbd', 'K'), ' ', h('kbd', 'L'), '. Arătătoarele cântă basul.')))));
  }

  /* ========================================================== TAB: Ritmuri */
  function rhythmsTab(el) {
    el.append(h('div.prose', h('p', 'Fiecare ritm e scris pe o grilă: un rând pentru bas, unul pentru slap, unul pentru tip, iar dedesubt mâna care lovește (D = dreapta, S = stânga; stângacii le inversează). Apasă pe o căsuță ca să adaugi sau să ștergi o lovitură și pe literă ca să schimbi mâna. Modificările se păstrează pe acest dispozitiv.')));
    patternWidget(el, LIB, { editable: true, persist: true });
    el.append(h('div.cajon-two',
      h('div.card', h('h3', 'Cum citești grila'), h('p.small', 'O măsură de 4/4 are 16 pași (șaisprezecimi), numărați „1 e și a, 2 e și a…”. Coloanele mai deschise sunt timpii. Ritmul în 6/8 are 6 optimi pe măsură, iar bulería are un ciclu de 12 numărători care începe, prin tradiție, de la 12.')),
      h('div.card', h('h3', 'Cum exersezi'), h('p.small', 'Ascultă o dată, apoi oprește redarea și bate ritmul singur, numărând cu voce tare. Coboară tempoul până când iese curat de patru ori la rând; abia apoi urcă-l cu câte 4–8 BPM.'))));
  }

  /* ======================================================= TAB: Antrenament */
  const TRAIN = [
    P('t1', 'Bas și slap pe timpi', 'B...S...B...S...', { bpm: 70 }),
    P('t2', 'Bas dublu', 'B...S...B.B.S...', { bpm: 70 }),
    P('t3', 'Rock de bază', 'B.t.S.t.B.t.S.t.', { bpm: 70 }),
    P('t4', 'Rock cu bas dublu', 'B.t.S.t.B.B.S.t.', { bpm: 72 }),
    P('t5', 'Pop acustic', 'B..tS.tB..B.S.t.', { bpm: 72 }),
    P('t6', 'Șaisprezecimi', 'BtttStttBtBtSttt', { bpm: 60 }),
  ];
  function trainTab(el) {
    let handler = null, stopCur = null;
    const box = h('div.col'), modes = h('div.cajon-chips');
    const pads = makePads((k) => { if (handler) handler(k); });
    bindKeys(pads.strike);
    const defs = [['prec', 'Precizie pe metronom', precision], ['ecou', 'Ecou ritmic', echo]];
    function show(id) {
      if (stopCur) stopCur(); handler = null; box.replaceChildren();
      [...modes.children].forEach((b, i) => b.setAttribute('aria-pressed', String(defs[i][0] === id)));
      const d = defs.find((x) => x[0] === id); d[2](box);
    }
    defs.forEach((d) => modes.append(h('button.btn', { type: 'button', onclick: () => show(d[0]) }, d[1])));
    el.append(modes, box);

    function latency() { const c = A.ctx(); return c.outputLatency || c.baseLatency || 0; }

    /* --- joc de precizie --- */
    function precision(root) {
      const pats = TRAIN.map((d) => clone(d));
      let cur = pats[0], bpm = cur.bpm, grid = null, m = null, run = null, guide = false;
      const BARS = 4, best = S.store.get('cajon.best', {});
      const chips = h('div.cajon-chips'), gridBox = h('div'), status = h('p.cajon-status', 'Alege un model și apasă „Start”.');
      const dot = h('i', { style: { left: '50%', opacity: '0' } }), devTxt = h('span.num.small.muted', 'Abaterea fiecărei lovituri apare aici.');
      const result = h('div.col');
      const startBtn = h('button.btn.primary', { type: 'button', onclick: () => (run && !run.done ? abort() : start()) }, 'Start');
      const tc = tempoCtl(() => bpm, (v) => { bpm = v; }, 50, 120, 'BPM');
      function select(p) {
        abort(); cur = p; bpm = p.bpm; tc.sync();
        [...chips.children].forEach((b, i) => b.setAttribute('aria-pressed', String(pats[i] === p)));
        grid = makeGrid(p); gridBox.replaceChildren(grid.el);
        const b = best[p.id]; status.textContent = b != null ? 'Cel mai bun scor la acest model: ' + b + ' din 100.' : 'Apasă „Start”, ascultă o măsură de numărătoare, apoi bate modelul de ' + BARS + ' ori.';
      }
      function abort() { if (run) { run.done = true; clearTimeout(run.timer); } if (m) m.stop(); }
      function start() {
        abort(); result.replaceChildren(); tc.r.disabled = true;
        const p = cur, g = grid; let vn = 0;
        const r = (run = { t0: null, n: 0, sd: 60 / bpm / 4, total: 16 * (BARS + 1), matched: {}, extras: 0, done: false, fin: false, timer: 0, lat: latency() });
        m = S.metronome({ bpm, steps: 16, stepsPerBeat: 4, click: false,
          onSchedule(s, t) {
            if (r.done || r.fin) return;
            const n = r.n++; if (n === 0) r.t0 = t;
            if (n >= r.total) { r.fin = true; r.timer = setTimeout(() => finish(r), Math.max(0, (t - A.now()) * 1000) + 220); return; }
            if (s % 4 === 0) click(t, s === 0);
            if (guide && n >= 16 && p.seq[s] !== '.') hit(p.seq[s], t, 0.45);
          },
          onStep(s) {
            if (r.done) return; const n = vn++;
            if (n >= r.total) { g.setStep(-1); return; }
            g.setStep(n < 16 ? -1 : s);
            status.textContent = n < 16 ? 'Numărătoare: ' + (Math.floor(s / 4) + 1) + ' …' : 'Cântă! Măsura ' + Math.floor(n / 16) + ' din ' + BARS;
          },
          onStop() { g.setStep(-1); startBtn.textContent = 'Start'; tc.r.disabled = false; } });
        m.start(); startBtn.textContent = 'Oprește';
        S.onLeave(abort);
      }
      handler = (k) => {
        const r = run; if (!r || r.done || r.t0 == null) return;
        const t = A.now() - r.lat, pos = (t - r.t0) / r.sd;
        if (pos < 15.4) return;
        let bestN = -1, bd = 9;
        for (let n = Math.ceil(pos - 2); n <= Math.floor(pos + 2); n++) {
          if (n < 16 || n >= r.total || cur.seq[n % 16] === '.' || r.matched[n]) continue;
          const d = Math.abs(pos - n); if (d < bd) { bd = d; bestN = n; }
        }
        const win = Math.min(0.14, r.sd * 0.95);
        if (bestN < 0 || bd * r.sd > win) { r.extras++; devTxt.textContent = 'Lovitură în plus (nu era nimic de cântat acolo).'; dot.style.opacity = '.3'; return; }
        const dev = (pos - bestN) * r.sd * 1000, ok = cur.seq[bestN % 16] === k;
        r.matched[bestN] = { dev, ok };
        dot.style.opacity = '1'; dot.style.left = Math.max(2, Math.min(98, 50 + (dev / 120) * 50)) + '%';
        dot.style.background = Math.abs(dev) <= 30 ? '#5fc391' : Math.abs(dev) <= 60 ? '#e0a443' : '#ef7d70';
        const a = Math.round(Math.abs(dev));
        devTxt.textContent = (a <= 8 ? 'Exact pe timp' : a + ' ms ' + (dev < 0 ? 'prea devreme' : 'prea târziu')) + (ok ? '' : ' · alt sunet decât cel cerut (' + NAME[cur.seq[bestN % 16]] + ')');
      };
      function finish(r) {
        if (r.done) return; r.done = true; if (m) m.stop();
        let exp = 0, got = 0, pts = 0, sumAbs = 0, sum = 0, wrong = 0;
        for (let n = 16; n < r.total; n++) {
          if (cur.seq[n % 16] === '.') continue; exp++;
          const x = r.matched[n]; if (!x) continue; got++;
          const a = Math.abs(x.dev); sumAbs += a; sum += x.dev; if (!x.ok) wrong++;
          pts += (a <= 30 ? 100 : a <= 60 ? 75 : a <= 100 ? 45 : 20) * (x.ok ? 1 : 0.5);
        }
        const score = Math.max(0, Math.round(pts / exp - r.extras * 2));
        const avg = got ? Math.round(sumAbs / got) : null, bias = got ? Math.round(sum / got) : 0;
        if (got && (best[cur.id] == null || score > best[cur.id])) { best[cur.id] = score; S.store.set('cajon.best', best); }
        status.textContent = got ? 'Gata. Scor: ' + score + ' din 100.' : 'Nu am prins nicio lovitură. Încearcă din nou și lovește pe clic.';
        const verdict = !got ? 'Pornește din nou și bate doar basul pe timpul 1, până prinzi pulsul.'
          : Math.abs(bias) <= 12 ? 'Ești centrat pe timp: nici grăbit, nici întârziat.'
          : bias < 0 ? 'În medie lovești cu ' + (-bias) + ' ms prea devreme: te grăbești. Respiră și lasă clicul să vină la tine.'
          : 'În medie lovești cu ' + bias + ' ms prea târziu. O parte poate fi întârzierea difuzorului sau a căștilor fără fir; dacă nu, anticipează puțin lovitura.';
        result.replaceChildren(
          h('div.cajon-stats',
            h('div', h('b.num', score + ' / 100'), h('span', 'scor')),
            h('div', h('b.num', got + ' / ' + exp), h('span', 'lovituri nimerite')),
            h('div', h('b.num', avg == null ? '–' : avg + ' ms'), h('span', 'abatere medie')),
            h('div', h('b.num', String(wrong)), h('span', 'sunete greșite')),
            h('div', h('b.num', String(r.extras)), h('span', 'lovituri în plus'))),
          h('p.small', verdict));
      }
      pats.forEach((p) => chips.append(h('button.btn', { type: 'button', onclick: () => select(p) }, p.name)));
      root.append(
        h('div.stage', h('h3', 'Bate modelul peste metronom'), chips, gridBox,
          h('div.cajon-ctl', startBtn, tc.r, tc.lab, toggleBtn('Se aude modelul', () => guide, (v) => (guide = v))),
          status,
          h('div.col', { style: { gap: '4px' } }, h('div.cajon-dev', dot), h('div.cajon-devlab', h('span', '−120 ms (devreme)'), h('span', 'pe timp'), h('span', '+120 ms (târziu)'))),
          devTxt, pads.el, result),
        h('p.muted.small', 'Sub 30 ms abatere înseamnă foarte bine; între 30 și 60 ms e acceptabil. Căștile fără fir adaugă întârziere și strică măsurătoarea: folosește difuzorul sau căști cu fir.'));
      select(pats[0]);
      stopCur = abort;
    }

    /* --- ecou ritmic --- */
    function echo(root) {
      let level = S.store.get('cajon.ecoLevel', 1), model = gen(level), user = [], m = null, run = null, bpm = 80, shown = false, streak = 0;
      const L8 = ['1', 'și', '2', 'și', '3', 'și', '4', 'și'];
      const status = h('p.cajon-status', 'Apasă „Ascultă și repetă”.');
      const rowM = h('div.cajon-blk'), rowU = h('div.cajon-blk');
      const lv = h('div.cajon-chips');
      const tc = tempoCtl(() => bpm, (v) => { bpm = v; }, 60, 110, 'BPM');
      const goBtn = h('button.btn.primary', { type: 'button', onclick: () => (run && !run.done ? abort() : start()) }, 'Ascultă și repetă');
      const info = h('p.small.muted', 'Serie de modele reproduse perfect: 0');
      function gen(l) {
        for (;;) {
          const a = []; let n = 0;
          for (let i = 0; i < 8; i++) {
            let c = '.'; const r = Math.random(), on = i % 2 === 0;
            if (i === 0) c = 'B';
            else if (l === 1) c = on ? (r < 0.5 ? 'B' : r < 0.9 ? 'S' : '.') : '.';
            else if (l === 2) c = on ? (r < 0.42 ? 'B' : r < 0.88 ? 'S' : '.') : (r < 0.22 ? 'B' : r < 0.36 ? 'S' : '.');
            else c = on ? (r < 0.42 ? 'B' : r < 0.9 ? 'S' : 't') : (r < 0.25 ? 'B' : r < 0.4 ? 'S' : r < 0.75 ? 't' : '.');
            a.push(c); if (c !== '.') n++;
          }
          if (n >= 3 && a.includes('S')) return a;
        }
      }
      function draw(now) {
        const cols = '46px repeat(8, minmax(0, 1fr))'; rowM.style.gridTemplateColumns = cols; rowU.style.gridTemplateColumns = cols;
        rowM.replaceChildren(h('span')); L8.forEach((l, i) => rowM.append(h('span.cajon-cnt' + (i % 2 ? '' : '.beat'), l)));
        rowM.append(h('span.cajon-rl', 'Model'));
        model.forEach((c, i) => rowM.append(h('div.cajon-c' + (i % 2 ? '' : '.beat') + (shown && c !== '.' ? '.on.' + c : '') + (now === i ? '.now' : ''), shown ? (c === '.' ? '' : c) : '?')));
        rowU.replaceChildren(h('span.cajon-rl', 'Tu'));
        for (let i = 0; i < 8; i++) { const c = user[i]; rowU.append(h('div.cajon-c' + (i % 2 ? '' : '.beat') + (c ? '.on.' + c : '') + (shown ? ((c || '.') === model[i] ? '.ok' : '.ko') : '') + (now === i + 8 ? '.now' : ''), c || '')); }
        [...rowM.querySelectorAll('.cajon-c')].forEach((c) => { if (!shown) c.style.color = '#7f948d'; });
      }
      function abort() { if (run) { run.done = true; clearTimeout(run.timer); } if (m) m.stop(); }
      function start() {
        abort(); user = []; shown = false; draw(-1); tc.r.disabled = true;
        const mdl = model; let vn = 0;
        const r = (run = { t0: null, n: 0, sd: 60 / bpm / 2, done: false, fin: false, timer: 0, lat: latency() });
        m = S.metronome({ bpm, steps: 8, stepsPerBeat: 2, click: false,
          onSchedule(s, t) {
            if (r.done || r.fin) return; const n = r.n++; if (n === 0) r.t0 = t;
            if (n >= 24) { r.fin = true; r.timer = setTimeout(() => finish(r), Math.max(0, (t - A.now()) * 1000) + 200); return; }
            if (s % 2 === 0) click(t, s === 0);
            if (n >= 8 && n < 16 && mdl[s] !== '.') hit(mdl[s], t);
          },
          onStep(s) {
            if (r.done) return; const n = vn++; if (n >= 24) return;
            status.textContent = n < 8 ? 'Numărătoare: ' + (Math.floor(s / 2) + 1) + ' …' : n < 16 ? 'Ascultă modelul…' : 'Rândul tău!';
            draw(n < 8 ? -1 : n - 8);
          },
          onStop() { goBtn.textContent = 'Ascultă și repetă'; tc.r.disabled = false; } });
        m.start(); goBtn.textContent = 'Oprește'; S.onLeave(abort);
      }
      handler = (k) => {
        const r = run; if (!r || r.done || r.t0 == null) return;
        const slot = Math.round((A.now() - r.lat - r.t0) / r.sd) - 16;
        if (slot < 0 || slot > 7) return;
        if (!user[slot]) { user[slot] = k; }
      };
      function finish(r) {
        if (r.done) return; r.done = true; if (m) m.stop(); shown = true; draw(-1);
        let ok = 0; for (let i = 0; i < 8; i++) if ((user[i] || '.') === model[i]) ok++;
        if (ok === 8) streak++; else streak = 0;
        info.textContent = 'Serie de modele reproduse perfect: ' + streak;
        status.textContent = ok === 8 ? 'Perfect: 8 din 8 optimi. Cere un model nou.' : ok + ' din 8 optimi corecte. Căsuțele cu roșu diferă de model – ascultă-l încă o dată.';
      }
      function newModel() { abort(); model = gen(level); user = []; shown = false; draw(-1); status.textContent = 'Model nou. Apasă „Ascultă și repetă”.'; }
      [[1, 'Ușor: pătrimi'], [2, 'Mediu: optimi'], [3, 'Greu: cu tip-uri']].forEach((d) => lv.append(h('button.btn', { type: 'button', 'aria-pressed': String(level === d[0]), onclick: () => { level = d[0]; S.store.set('cajon.ecoLevel', level); [...lv.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === level))); newModel(); } }, d[1])));
      root.append(
        h('div.stage', h('h3', 'Ecou ritmic'), lv,
          h('div.col', { style: { gap: '3px' } }, rowM, rowU),
          h('div.cajon-ctl', goBtn, h('button.btn', { type: 'button', onclick: newModel }, 'Model nou'), tc.r, tc.lab),
          status, pads.el, info),
        h('p.muted.small', 'Auzi o măsură de numărătoare, apoi modelul (o măsură), apoi e rândul tău, fără pauză. Modelul rămâne ascuns până termini; loviturile tale sunt aliniate la cea mai apropiată optime.'));
      draw(-1);
      stopCur = abort;
    }
    show('prec');
  }

  /* ======================================================= TAB: Acompaniază */
  const CH = {
    G: ['G2', 'B2', 'D3', 'G3', 'B3', 'G4'], D: ['D3', 'A3', 'D4', 'F#4'], Em: ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'], C: ['C3', 'E3', 'G3', 'C4', 'E4'],
    Am: ['A2', 'E3', 'A3', 'C4', 'E4'], F: ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], A: ['A2', 'E3', 'A3', 'C#4', 'E4'], Bm: ['B2', 'F#3', 'B3', 'D4', 'F#4'], E: ['E2', 'B2', 'E3', 'G#3', 'B3', 'E4'],
  };
  const CHRO = { G: 'Sol', D: 'Re', Em: 'Mi minor', C: 'Do', Am: 'La minor', F: 'Fa', A: 'La', Bm: 'Si minor', E: 'Mi' };
  const PROGS = [
    { id: 'pop', name: 'Pop acustic', chords: ['G', 'D', 'Em', 'C'], strum: 'D...D.u...u.D.u.', pats: ['pop', 'rock1', 'rock2', 'sais'], bpm: 92, cs: 16, note: 'Patru acorduri pe care se cântă nenumărate piese pop. Chitara bate „jos, jos-sus, sus-jos-sus”.' },
    { id: 'balada', name: 'Baladă', chords: ['C', 'Am', 'F', 'G'], strum: 'D...d.u.D...d.u.', pats: ['rock1', 'balada', 'rock2'], bpm: 74, cs: 16, note: 'Tempo lent: lasă spațiu, cântă încet și păstrează slap-ul egal.' },
    { id: 'rock', name: 'Folk-rock', chords: ['D', 'A', 'Bm', 'G'], strum: 'D.d.D.u.d.u.D.u.', pats: ['rock2', 'rock3', 'funk', 'rock1'], bpm: 104, cs: 16, note: 'Mai alert. Basul dublu pe „3 și” se leagă bine de chitara ritmică.' },
    { id: 'rumba', name: 'Rumba (cadență andaluză)', chords: ['Am', 'G', 'F', 'E'], strum: 'D.uD.uD.D.uD.uD.', pats: ['rumba', 'tangos', 'rock2'], bpm: 98, cs: 16, note: 'La minor – Sol – Fa – Mi: cadența andaluză, coloana vertebrală a multor piese de flamenco și rumba. Chitara accentuează 3 + 3 + 2.' },
    { id: 'sase', name: 'Baladă în 6/8', chords: ['Am', 'C', 'G', 'Em'], arp: true, pats: ['sase'], bpm: 58, cs: 6, note: 'Chitara cântă arpegii, câte șase optimi pe acord. Simte doi timpi mari pe măsură: bas pe 1, slap pe 4.' },
  ];
  function strum(ch, c, time) {
    const notes = CH[ch], down = c === 'D' || c === 'd', loud = c === 'D' || c === 'U';
    const seq = down ? notes : notes.slice(-4).reverse(), g = (loud ? 0.17 : 0.1) * (down ? 1 : 0.85);
    seq.forEach((n, i) => A.pluck(n, { when: time + i * 0.011, dur: 1.4, gain: g, bright: down ? 0.5 : 0.62 }));
  }
  function arp(ch, i, time) {
    const n = CH[ch], k = n.length, order = [0, k - 3, k - 2, k - 1, k - 2, k - 3];
    A.pluck(n[order[i]], { when: time, dur: 1.8, gain: i === 0 ? 0.3 : 0.2, bright: 0.5 });
  }
  function accTab(el) {
    let prog = PROGS[0], pat = clone(byId(prog.pats[0])), bpm = prog.bpm, m = null, grid = null, guide = true, clickOn = true, guitar = true;
    const chips = h('div.cajon-chips'), note = h('p.muted.small'), chords = h('div.cajon-chords'), gridBox = h('div'), patSel = h('select.input', { 'aria-label': 'Ritm propus', onchange: () => setPat(patSel.value) });
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (m && m.running ? stop() : start()) }, 'Pornește chitara');
    const tc = tempoCtl(() => bpm, (v) => { bpm = v; if (m) m.bpm = v; }, 50, 140, 'BPM');
    const pads = makePads(() => {});
    bindKeys(pads.strike);
    function stop() { if (m) m.stop(); }
    function start() {
      stop(); const pr = prog, p = pat, g = grid, total = pr.chords.length * pr.cs;
      m = S.metronome({ bpm, steps: total, stepsPerBeat: p.spb, click: false,
        onSchedule(s, t) {
          const ch = pr.chords[Math.floor(s / pr.cs)];
          if (clickOn && s % p.spb === 0) click(t, s % pr.cs === 0);
          if (guitar) { if (pr.arp) arp(ch, s % 6, t); else { const c = pr.strum[s % 16]; if (c !== '.') strum(ch, c, t); } }
          if (guide && p.seq[s % p.steps] !== '.') hit(p.seq[s % p.steps], t, 0.7);
        },
        onStep(s) { g.setStep(s % p.steps); const ci = Math.floor(s / pr.cs); [...chords.children].forEach((c, i) => c.classList.toggle('now', i === ci)); },
        onStop() { g.setStep(-1); [...chords.children].forEach((c) => c.classList.remove('now')); playBtn.textContent = 'Pornește chitara'; } });
      m.start(); playBtn.textContent = 'Oprește';
    }
    function setPat(id) { const was = m && m.running; stop(); pat = clone(byId(id)); grid = makeGrid(pat); gridBox.replaceChildren(grid.el); if (was) start(); }
    function select(pr) {
      const was = m && m.running; stop(); prog = pr; bpm = pr.bpm; tc.sync(pr.cs === 6 ? 'BPM (pătrime cu punct)' : 'BPM');
      [...chips.children].forEach((b, i) => b.setAttribute('aria-pressed', String(PROGS[i] === pr)));
      note.textContent = pr.note;
      chords.replaceChildren(...pr.chords.map((c) => h('div.cajon-chord', h('b', CHRO[c].replace(' minor', ' m')), h('span', '(' + c + ')'))));
      patSel.replaceChildren(...pr.pats.map((id) => h('option', { value: id }, byId(id).name)));
      setPat(pr.pats[0]);
      if (was) start();
    }
    PROGS.forEach((pr) => chips.append(h('button.btn', { type: 'button', onclick: () => select(pr) }, pr.name)));
    el.append(
      h('div.stage', h('h3', 'O chitară care nu obosește'), chips, note, chords,
        h('div.cajon-ctl', playBtn, tc.r, tc.lab),
        h('div.cajon-ctl', toggleBtn('Chitară', () => guitar, (v) => (guitar = v)), toggleBtn('Cajon-ghid', () => guide, (v) => (guide = v)), toggleBtn('Clic', () => clickOn, (v) => (clickOn = v)),
          h('label.field', { style: { flex: '1 1 180px', maxWidth: '300px' } }, 'Ritm propus', patSel)),
        gridBox, pads.el),
      h('div.cajon-two',
        h('div.card', h('h3', 'Cum folosești pagina'), h('ol.small', { style: { margin: 0, paddingLeft: '1.2em', display: 'flex', flexDirection: 'column', gap: '6px' } },
          h('li', 'Ascultă o tură cu „Cajon-ghid” pornit și urmărește grila.'),
          h('li', 'Cântă odată cu ghidul, pe zonele de mai sus sau pe taste (', h('kbd', 'F'), ' ', h('kbd', 'J'), ' bas, ', h('kbd', 'D'), ' ', h('kbd', 'K'), ' slap, ', h('kbd', 'S'), ' ', h('kbd', 'L'), ' tip).'),
          h('li', 'Oprește ghidul și ține ritmul singur. Apoi oprește și clicul: rămâi doar tu și chitara.'),
          h('li', 'Cântă liber: schimbă ritmul la fiecare a patra măsură sau pune un fill înainte de primul acord.'))),
        h('div.card', h('h3', 'Ce ascultă un acompaniator'), h('p.small', 'Timpul 1 al fiecărui acord trebuie să cadă împreună cu chitara. Dacă te pierzi, nu te opri: cântă doar bas pe 1 și slap pe 3 sau pe 2 și 4, până regăsești măsura. Volumul tău trebuie să lase chitara (și vocea) în față.'))));
    select(PROGS[0]);
  }

  /* ================================================================ LECȚII */
  const demoPat = (defs, o) => (el) => patternWidget(el, defs, o);
  function demoCajon(hi, defs, text) {
    return (el) => {
      const cj = makeCajon({ mini: true, hi }); bindKeys(cj.strike);
      el.append(h('div.stage', h('h3', text), cj.el, h('p.muted.small', { style: { textAlign: 'center' } }, 'Atinge zonele sau folosește tastele scrise pe ele.')));
      if (defs) patternWidget(el, defs, { title: 'Exercițiu' });
    };
  }

  const lessons = [
    { id: 'instrument', title: 'Cajonul și povestea lui', level: 1, minutes: 6, html: `
<p><strong>Cajonul</strong> (în spaniolă <em>cajón</em>, „ladă”, „sertar”; se citește „cahón”) este o cutie de lemn pe care stai așezat și pe care o lovești cu mâinile. Are de obicei în jur de 30 × 30 cm la bază și 45–50 cm înălțime. Cinci dintre fețe sunt groase și rigide; a șasea, cea din față, este o placă subțire de placaj numită <strong>tapa</strong> – ea este „pielea” instrumentului. Pe spate (uneori pe o latură) se află un orificiu rotund prin care iese sunetul grav.</p>
<p>Instrumentul s-a născut pe coasta statului Peru, în comunitățile de origine africană aduse acolo ca sclavi în perioada colonială. Se cântă și astăzi în muzica afro-peruană și în cea <em>criolla</em> (festejo, landó, vals peruan), iar în 2001 Peru l-a declarat patrimoniu cultural al națiunii.</p>
<p>În flamenco a ajuns târziu: în 1977, în timpul unui turneu în Peru, chitaristul <strong>Paco de Lucía</strong> a primit un cajon de la muzicianul peruan Caitro Soto. Percuționistul brazilian <strong>Rubem Dantas</strong>, membru al grupului său, a început să-l folosească, iar sunetul sec și precis s-a potrivit atât de bine cu palmele și cu dansul, încât în câțiva ani cajonul a devenit nelipsit în flamenco.</p>
<p>Cajonul peruan tradițional nu are nimic în interior și sună rotund, lemnos. <strong>Cajonul de flamenco</strong> are corzi de chitară sau sârme de premier întinse pe spatele tapei: ele vibrează la fiecare lovitură de sus și dau acel sfârâit asemănător tobei mici. Majoritatea cajoanelor din magazine sunt de acest al doilea tip.</p>
<div class="note">Cu trei sunete – <strong>bas (B)</strong>, <strong>slap (S)</strong> și <strong>tip (t)</strong> – un cajon poate ține locul unui set de tobe într-o formație acustică. Ascultă-le mai jos.</div>`,
      demo(el) {
        const pads = makePads(() => {}); bindKeys(pads.strike);
        el.append(h('div.stage', h('h3', 'Cele trei sunete'), pads.el, h('p.muted.small', 'Bas: grav, ca toba mare. Slap: sec și acut, cu sârme, ca premierul. Tip: abia auzit, umple spațiile dintre ele.')));
      } },
    { id: 'pozitia', title: 'Cum stai pe cajon', level: 1, minutes: 5, html: `
<p>O poziție bună îți dă sunet fără efort și îți protejează spatele. Verific-o de fiecare dată înainte să cânți.</p>
<ol>
<li><strong>Așază-te spre partea din spate a capacului</strong>, cu tapa între picioare. Orificiul de sunet rămâne liber, în spatele tău.</li>
<li><strong>Tălpile stau pe podea</strong>, genunchii depărtați, astfel încât să nu acopere fața instrumentului.</li>
<li><strong>Spatele e drept și umerii lăsați.</strong> Nu te cocoșa spre tapă: mâinile cad natural pe treimea de sus, exact unde sunt sunetele bune.</li>
<li><strong>Poți înclina puțin cajonul pe spate</strong>, sprijinindu-l pe muchia din spate (ridici 1–2 cm partea din față). Tapa vine spre mâini și nu mai trebuie să te apleci. Mulți cajoneros cântă așa; alții țin cutia dreaptă. Încearcă ambele.</li>
<li><strong>Mâinile sunt relaxate</strong>, cu degetele ușor apropiate. După lovitură mâna sare înapoi, ca de pe o plită fierbinte – nu rămâne lipită de lemn, altfel înăbușă sunetul.</li>
</ol>
<div class="note">Scoate inelele, brățările și ceasul: zgârie tapa și te pot răni. Cajonul nu trebuie lovit tare ca să sune; dacă te dor palmele, lovești prea tare sau prea țeapăn.</div>
<p>Dacă nu ai încă un cajon, poți face toate exercițiile de ritm pe genunchi sau pe marginea unei mese: basul cu palma, slap-ul cu degetele.</p>` },
    { id: 'bas', title: 'Basul (B)', level: 1, minutes: 8, html: `
<p><strong>Basul</strong> este sunetul grav al cajonului și ține locul tobei mari. Îl notăm cu <strong>B</strong>.</p>
<ul>
<li><strong>Unde:</strong> în partea de sus a tapei, pe mijloc, cam la 10–15 cm sub marginea de sus. Nu în centrul geometric al feței – acolo ar trebui să te apleci, iar sunetul nu e mai bun.</li>
<li><strong>Cu ce:</strong> cu toată palma și cu degetele apropiate, mâna plată.</li>
<li><strong>Cum:</strong> mișcarea pornește din antebraț; mâna lovește și se retrage imediat, ca tapa să vibreze liber. Dacă rămâi pe lemn, basul iese scurt și mort.</li>
</ul>
<p>Cântă basul pe rând cu fiecare mână: <strong>D</strong> înseamnă mâna dreaptă, <strong>S</strong> mâna stângă. Cele două mâini trebuie să sune la fel de tare – ascultă și corectează.</p>
<p>În exercițiu, basul cade pe fiecare timp: numără „1, 2, 3, 4” și alternează D S D S. Apoi cântă doar pe 1 și 3.</p>`,
      demo: demoCajon('B', [P('l-bas1', 'Bas pe fiecare timp', 'B...B...B...B...', { bpm: 70 }), P('l-bas2', 'Bas pe 1 și 3', 'B.......B.......', { bpm: 70, hands: 'D.......S.......'.replace(/\./g, 'D') })], 'Zona de bas') },
    { id: 'slap', title: 'Slap-ul, tonul acut (S)', level: 1, minutes: 8, html: `
<p><strong>Slap-ul</strong> (i se mai spune ton acut sau „snare”) este sunetul sec, cu sârme, care ține locul premierului. Îl notăm cu <strong>S</strong>.</p>
<ul>
<li><strong>Unde:</strong> chiar pe marginea de sus a tapei, spre colțuri – mâna dreaptă spre colțul din dreapta, stânga spre cel din stânga. La multe cajoane colțurile tapei sunt lăsate puțin mai libere tocmai pentru acest sunet.</li>
<li><strong>Cu ce:</strong> doar cu degetele (cam de la jumătatea lor în sus); podul palmei rămâne în afara tapei, deasupra muchiei.</li>
<li><strong>Cum:</strong> o mișcare scurtă din încheietură, ca și cum ai scutura apa de pe degete. Degetele sunt relaxate și ricoșează.</li>
</ul>
<p>Diferența dintre bas și slap trebuie să fie mare: unul grav și plin, celălalt scurt și tăios. Dacă seamănă între ele, de obicei basul e lovit prea sus sau slap-ul prea jos.</p>
<p>Primul tău tipar: <strong>B S B S</strong> – bas pe 1 și 3 cu dreapta, slap pe 2 și 4 cu stânga. Apoi schimbă mâinile între ele.</p>`,
      demo: demoCajon('S', [P('l-slap1', 'Bas – slap', 'B...S...B...S...', { bpm: 72 }), P('l-slap2', 'Slap cu ambele mâini', 'S...S...S...S...', { bpm: 72 }), P('l-slap3', 'Bas, bas, slap', 'B...B...S.......', { bpm: 76, hands: 'DDDDSSSSDDDDDDDD' })], 'Zona de slap') },
    { id: 'tip', title: 'Tip-ul și alternarea mâinilor', level: 1, minutes: 9, html: `
<p><strong>Tip-ul</strong> (notă fantomă, „ghost note”) este o atingere foarte ușoară, cu vârfurile degetelor, pe marginea de sus a tapei. Îl notăm cu <strong>t</strong> mic, pentru că trebuie să se audă puțin. Tip-urile nu sunt ritmul propriu-zis: ele umplu golurile, țin mâinile în mișcare și te ajută să nu pierzi tempoul.</p>
<p><strong>Alternarea mâinilor</strong> este regula de bază: dreapta, stânga, dreapta, stânga (D S D S), fără să repeți aceeași mână. Mâna „conducătoare” (dreapta, la dreptaci) cade pe timpi; cealaltă, între ei. Dacă ești stângaci, inversează peste tot literele D și S.</p>
<p>Exerciții:</p>
<ol>
<li>Doar tip-uri pe optimi, D S D S, cât mai egale și mai încet posibil.</li>
<li>Același lucru, dar pe timpul 1 dreapta coboară și cântă un bas. Restul rămân tip-uri.</li>
<li>Adaugă un slap pe timpul 3. Mâinile nu își schimbă ordinea: doar locul și forța loviturii se schimbă.</li>
</ol>
<div class="note">Ține minte ideea: mâinile merg ca un motor care alternează mereu, iar tu alegi doar <em>care</em> lovituri ies în față. Așa se construiesc aproape toate ritmurile de cajon.</div>`,
      demo: demoCajon('t', [P('l-tip1', '1. Doar tip-uri', 't.t.t.t.t.t.t.t.', { bpm: 70 }), P('l-tip2', '2. Bas pe 1', 'B.t.t.t.t.t.t.t.', { bpm: 70 }), P('l-tip3', '3. Bas pe 1, slap pe 3', 'B.t.t.t.S.t.t.t.', { bpm: 70 })], 'Zona de tip') },
    { id: 'numarare', title: 'Numărarea: pătrimi, optimi, șaisprezecimi', level: 1, minutes: 7, html: `
<p>Aproape toată muzica pe care o vei acompania este în <strong>măsura de 4/4</strong>: patru timpi egali, numărați „1, 2, 3, 4”. Fiecare timp durează o <strong>pătrime</strong>.</p>
<table>
<tr><th>Valoare</th><th>Câte încap într-o măsură</th><th>Cum numeri</th></tr>
<tr><td>Pătrimi</td><td>4</td><td>1 – 2 – 3 – 4</td></tr>
<tr><td>Optimi</td><td>8</td><td>1 și 2 și 3 și 4 și</td></tr>
<tr><td>Șaisprezecimi</td><td>16</td><td>1 e și a 2 e și a 3 e și a 4 e și a</td></tr>
</table>
<p>Grila din această aplicație are 16 căsuțe pe măsură, câte una pentru fiecare șaisprezecime. Căsuțele mai deschise și cifrele mari sunt timpii. Un ritm pe optimi folosește doar căsuțele „1, și, 2, și…”, adică din două în două.</p>
<p><strong>Numără cu voce tare</strong> în timp ce cânți. La început pare ciudat, dar este cel mai rapid mod de a ști în orice clipă unde te afli în măsură. Metronomul bate pătrimile; tu împarți spațiul dintre clicuri.</p>`,
      demo: demoPat([P('l-n1', 'Pătrimi', 'S...S...S...S...', { bpm: 72, hands: 'DDDDSSSSDDDDSSSS' }), P('l-n2', 'Optimi', 'S.t.S.t.S.t.S.t.', { bpm: 72 }), P('l-n3', 'Șaisprezecimi', 'StttStttStttSttt', { bpm: 72 })], { title: 'Aceeași măsură, împărțită în 4, 8 și 16' }) },
    { id: 'rock', title: 'Primul ritm: rock, „tradus” de la tobe', level: 1, minutes: 10, html: `
<p>Cel mai cunoscut ritm de tobe are trei straturi. Pe cajon, fiecare are un corespondent:</p>
<table>
<tr><th>La setul de tobe</th><th>Pe cajon</th><th>Când</th></tr>
<tr><td>Toba mare</td><td><strong>B</strong> – bas</td><td>pe 1 și pe 3</td></tr>
<tr><td>Premierul</td><td><strong>S</strong> – slap</td><td>pe 2 și pe 4</td></tr>
<tr><td>Fusul (hi-hat)</td><td><strong>t</strong> – tip</td><td>pe optimile dintre ele („și”)</td></tr>
</table>
<p>Scris pe optimi: <strong>B t S t B t S t</strong>, numărat „1 și 2 și 3 și 4 și”. Mâinile alternează D S D S, deci dreapta cântă toate loviturile tari (bas și slap), iar stânga toate tip-urile.</p>
<ol>
<li>Cântă întâi doar B și S, pe timpi, la 60–70 BPM.</li>
<li>Adaugă tip-urile cu stânga, foarte încet.</li>
<li>Repetă de opt ori fără oprire, numărând cu voce tare. Abia apoi urcă tempoul.</li>
</ol>
<div class="note">Slap-ul de pe 2 și 4 se numește <em>backbeat</em>. Dacă el e egal și la locul lui, ritmul „stă”; restul poate varia.</div>`,
      demo: demoPat([byId('rock1'), P('l-r0', 'Doar scheletul (B și S)', 'B...S...B...S...', { bpm: 84, hands: 'DDDDDDDDDDDDDDDD' })], { title: 'Ritmul rock de bază' }) },
    { id: 'variatii', title: 'Variații de bas', level: 2, minutes: 10, html: `
<p>Păstrează slap-ul pe 2 și 4 și mută sau adaugă basuri: obții zeci de ritmuri noi fără să schimbi nimic altceva. La tobe, exact asta face piciorul de la toba mare.</p>
<ul>
<li><strong>Bas dublu pe „3 și”</strong>: B t S t B <strong>B</strong> S t. Al doilea bas vine cu mâna stângă – un motiv bun să-ți antrenezi basul cu ambele mâini.</li>
<li><strong>Bas anticipat</strong>: un bas scurt pe „a”-ul lui 2, chiar înainte de timpul 3. Dă senzația că ritmul se împinge înainte.</li>
<li><strong>Bas pe „2 și”</strong>: B t S <strong>B</strong> B t S t – două basuri legate în mijlocul măsurii.</li>
<li><strong>Trei basuri</strong>: adaugă unul și pe „4 și”, care te duce înapoi în timpul 1.</li>
</ul>
<p>Lucrează fiecare variație câte patru măsuri, apoi leagă-le: două măsuri din ritmul de bază, două dintr-o variație. Așa sună deja a acompaniament adevărat.</p>`,
      demo: demoPat([byId('rock2'), byId('rock3'), P('l-v3', 'Bas pe „2 și”', 'B.t.S.B.B.t.S.t.', { bpm: 82 }), P('l-v4', 'Trei basuri', 'B.t.S.t.B.B.S.B.', { bpm: 82 })], { title: 'Patru variații de bas' }) },
    { id: 'saisprezecimi', title: 'Șaisprezecimi cu note fantomă', level: 2, minutes: 12, html: `
<p>Acum mâinile alternează pe <strong>șaisprezecimi</strong>: D S D S pe „1 e și a”. Dreapta cade pe cifre și pe „și”, stânga pe „e” și pe „a”. Dintre cele 16 lovituri ale măsurii, doar câteva se aud tare; toate celelalte sunt tip-uri.</p>
<p>Secretul este <strong>contrastul</strong>: accentele (B și S) pleacă de sus, cu mâna ridicată la o palmă deasupra tapei; tip-urile pleacă de la 1–2 cm și abia ating lemnul. Dacă tip-urile sunt prea tari, ritmul devine o mitralieră fără formă.</p>
<ol>
<li>Cântă 16 tip-uri egale, D S D S, la 60 BPM.</li>
<li>Adaugă basul pe 1 și pe 3 (cu dreapta).</li>
<li>Adaugă slap-ul pe 2 și pe 4 (tot cu dreapta).</li>
<li>La final, pune un bas și pe „3 și”.</li>
</ol>
<p>Stai la un tempo la care tip-urile rămân relaxate. Viteza vine singură după câteva zile de exercițiu lent.</p>`,
      demo: demoPat([P('l-s1', '1. Doar tip-uri', 'tttttttttttttttt', { bpm: 60 }), P('l-s2', '2. Cu bas', 'BtttttttBttttttt', { bpm: 60 }), P('l-s3', '3. Bas și slap', 'BtttStttBtttSttt', { bpm: 64 }), byId('sais')], { title: 'Construiește ritmul în patru pași' }) },
    { id: 'pop', title: 'Ritm pop acustic', level: 2, minutes: 10, html: `
<p>În piesele acustice (chitară și voce), cajonul cântă rar ritmul rock „pătrat”. Basul devine <strong>sincopat</strong>: cade între timpi și lasă timpul 3 gol sau abia atins.</p>
<p>Tiparul de aici are basuri pe <strong>1</strong>, pe <strong>„a”-ul lui 2</strong> și pe <strong>„3 și”</strong>, iar slap-ul rămâne pe 2 și 4. Numără rar: „<strong>1</strong> e și a <strong>2</strong> e și <strong>a</strong> 3 e <strong>și</strong> a <strong>4</strong> e și a”.</p>
<ul>
<li>Învață întâi doar basurile și slap-urile, fără tip-uri.</li>
<li>Basul de pe „a”-ul lui 2 vine cu mâna stângă, imediat după un tip al dreptei. Rărește tempoul până când iese fără să te încordezi.</li>
<li>Ritmul de baladă (half-time) mută slap-ul pe timpul 3: aceeași piesă pare dintr-odată mai lentă și mai aerisită – bun pentru strofe.</li>
</ul>
<div class="note">Într-o formație acustică, basul tău trebuie să se potrivească cu ritmul mâinii drepte a chitaristului. Ascultă-i bătaia și pune basurile acolo unde el accentuează.</div>`,
      demo: demoPat([P('l-p0', 'Scheletul (fără tip-uri)', 'B...S..B..B.S...', { bpm: 88 }), byId('pop'), byId('balada')], { title: 'Pop acustic și baladă' }) },
    { id: 'sase-optimi', title: 'Ritmul în 6/8', level: 2, minutes: 10, html: `
<p>Măsura de <strong>6/8</strong> are șase optimi, grupate <strong>câte trei</strong>: „<strong>1</strong> 2 3 <strong>4</strong> 5 6”. Se simt doi timpi mari pe măsură, fiecare împărțit în trei – de aici legănarea specifică baladelor lente și multor cântece populare.</p>
<p>Ritmul de bază: <strong>B t t S t t</strong> – bas pe 1, slap pe 4, tip-uri pe 2, 3, 5 și 6.</p>
<p>Fiind șase lovituri, mâinile alternate (D S D S D S) fac ca basul să cadă pe dreapta, iar slap-ul pe stânga. Este un exercițiu bun: slap-ul mâinii stângi trebuie să sune la fel de limpede ca al dreptei.</p>
<ul>
<li>Numără cu voce tare până la 6 și apasă pe 1 și pe 4.</li>
<li>Variație: în a doua măsură, pune un bas și pe 3 – el „cade” în slap-ul de pe 4.</li>
<li>Metronomul bate aici cei doi timpi mari (pătrimea cu punct), nu fiecare optime.</li>
</ul>`,
      demo: demoPat([P('l-6a', 'De bază', 'BttSttBttStt', { spb: 3, bpm: 56, unit: 'BPM (pătrime cu punct)' }), byId('sase')], { title: 'Două măsuri de 6/8' }) },
    { id: 'fill', title: 'Fill-uri: cum treci de la o parte la alta', level: 2, minutes: 10, html: `
<p>Un <strong>fill</strong> este o scurtă umplutură care anunță că urmează ceva nou: refrenul, o strofă, finalul. De obicei ocupă ultimii doi timpi ai măsurii a patra sau a opta.</p>
<p>Trei reguli care te scapă de aproape toate problemele:</p>
<ol>
<li><strong>Fill-ul nu schimbă tempoul.</strong> Exersează-l cu metronomul; cei mai mulți începători grăbesc tocmai aici.</li>
<li><strong>După fill vine un bas pe timpul 1</strong>, hotărât, împreună cu restul formației. Un fill fără „aterizare” sună ca o greșeală.</li>
<li><strong>Mai puțin e mai bine.</strong> Patru șaisprezecimi de slap înainte de refren sunt de ajuns. Păstrează fill-urile lungi pentru momentele mari.</li>
</ol>
<p>Exemplele de mai jos au câte două măsuri: una de ritm și una care se termină cu fill. Mâinile alternează D S D S pe șaisprezecimi; încearcă să faci fill-ul în crescendo (din ce în ce mai tare).</p>`,
      demo: demoPat([
        P('l-f1', 'Patru slap-uri', 'B.t.S.t.B.B.S.t.B.t.S.t.B.B.SSSS', { bpm: 80 }),
        P('l-f2', 'Doi timpi de slap', 'B.t.S.t.B.B.S.t.B.t.S.t.S.S.SSSS', { bpm: 80 }),
        P('l-f3', 'Slap și bas', 'B.t.S.t.B.B.S.t.B.t.S.t.SSB.SSB.', { bpm: 80 }),
        P('l-f4', 'Tip-uri în crescendo', 'B.t.S.t.B.B.S.t.B.t.S.t.ttttSSSS', { bpm: 80 })], { title: 'O măsură de ritm, una cu fill' }) },
    { id: 'flamenco', title: 'Flamenco în 4 timpi: tangos și rumba', level: 3, minutes: 12, html: `
<p>Flamencoul este organizat în <em>palos</em> (stiluri), fiecare cu ciclul lui ritmic, numit <strong>compás</strong>. Două dintre ele sunt în patru timpi și sunt cele mai accesibile pentru început.</p>
<h3>Tangos</h3>
<p><em>Tangos flamencos</em> (fără legătură cu tangoul argentinian) au un compás de 4 timpi în care <strong>timpul 1 este slab sau tăcut</strong>, iar greutatea cade pe 2, 3 și 4. Palmele bat adesea „(pauză) – 2 – 3 – 4”. În tiparul de aici, pe 1 este doar un tip, basul intră pe „1 și” și pe 3, iar slap-ul pe 2 și 4.</p>
<h3>Rumba flamenca</h3>
<p>Rumba este veselă, dansantă și tot în 4/4. Farmecul ei vine din gruparea <strong>3 + 3 + 2</strong> a celor opt optimi ale măsurii (sau a șaisprezecimilor dintr-o jumătate de măsură), aceeași pe care o bate chitara de rumba. În tiparul nostru accentele cad pe 1, pe „a”-ul lui 1 și pe „2 și”, apoi a doua jumătate e mai simplă: bas pe 3, slap pe 4.</p>
<div class="note">Ambele tipare sunt forme de bază, simplificate. Cajoneros de flamenco le variază continuu și urmăresc chitara, cântul și dansul. Scopul tău acum este să simți unde cad accentele și să le poți bate curat, în buclă.</div>
<p>Exersează fiecare tipar bătând întâi doar accentele din palme, apoi pe cajon. La flamenco slap-ul e scurt și sec, iar tip-urile rămân foarte discrete.</p>`,
      demo: demoPat([byId('tangos'), byId('rumba'), P('l-332', 'Doar accentele 3 + 3 + 2', 'S..S..S.S..S..S.', { bpm: 96 })], { title: 'Tangos și rumba' }) },
    { id: 'buleria', title: 'Bulería: compasul de 12, pe înțeles', level: 3, minutes: 10, html: `
<p><strong>Bulería</strong> este unul dintre cele mai rapide și mai spectaculoase stiluri de flamenco. Nu se numără în 4, ci într-un <strong>ciclu de 12 numărători</strong>, cu accente așezate neregulat:</p>
<p style="font-size:1.1rem"><strong>12</strong> · 1 · 2 · <strong>3</strong> · 4 · 5 · <strong>6</strong> · 7 · <strong>8</strong> · 9 · <strong>10</strong> · 11</p>
<p>Prin tradiție, în bulería numărătoarea pornește de la 12. Accentele pe 12, 3, 6, 8 și 10 împart ciclul în două grupe de câte trei (12-1-2, 3-4-5) urmate de trei grupe de câte două (6-7, 8-9, 10-11). Urechea aude „<em>trei</em>, <em>trei</em>, <em>doi</em>, <em>doi</em>, <em>doi</em>” – ca o măsură de 6/8 lipită de una de 3/4.</p>
<p>În această lecție nu învățăm un acompaniament complet de bulería, ci doar <strong>scheletul</strong>: slap pe accente, tip pe restul numărătorilor, cu mâinile alternate. Metronomul bate toate cele 12 numărători și sună mai sus pe accente.</p>
<ol>
<li>Numără cu voce tare de la 12 la 11 și bate din palme doar pe accente.</li>
<li>Cântă scheletul pe cajon, rar (120–140 numărători pe minut).</li>
<li>Ascultă înregistrări de bulerías și încearcă să găsești accentul de pe 12 și pe cel de pe 10, după care urmează de obicei o scurtă respirație.</li>
</ol>
<div class="note">Bulería adevărată are multe variante de accentuare, contratimpi și semnale între muzicieni; se învață ascultând și cântând cu alții. Ia tiparul de mai jos drept o hartă, nu drept regulă.</div>`,
      demo: demoPat([byId('buleria')], { title: 'Scheletul compasului de 12' }) },
    { id: 'cantec', title: 'Acompaniezi un cântec', level: 3, minutes: 12, html: `
<p>Un cântec nu are același ritm de la început la sfârșit. Rolul tău este să susții forma: să lași loc vocii în strofe, să ridici energia în refren și să marchezi clar trecerile.</p>
<table>
<tr><th>Partea</th><th>Ce cântă cajonul</th></tr>
<tr><td>Introducere</td><td>Nimic sau doar tip-uri pe optimi; intri hotărât la prima strofă.</td></tr>
<tr><td>Strofă</td><td>Ritm aerisit, încet: bas și slap, puține tip-uri.</td></tr>
<tr><td>Înainte de refren</td><td>Un fill scurt pe ultimii doi timpi.</td></tr>
<tr><td>Refren</td><td>Ritmul plin: basuri în plus, tip-uri pe șaisprezecimi, mai tare.</td></tr>
<tr><td>Punte / pauză</td><td>Doar un bas pe 1 sau tăcere – contrastul face refrenul următor să pară mai mare.</td></tr>
<tr><td>Final</td><td>Un ultim bas pe timpul 1, odată cu toți ceilalți.</td></tr>
</table>
<p>Majoritatea pieselor pop sunt construite din fraze de <strong>4 sau 8 măsuri</strong>. Numără măsurile („<strong>1</strong>-2-3-4, <strong>2</strong>-2-3-4, <strong>3</strong>-2-3-4…”) ca să știi când vine schimbarea.</p>
<p>Plan de lucru cu un cântec care îți place:</p>
<ol>
<li>Ascultă-l și bate din palme pe 2 și 4. Află dacă e în 4/4 sau în 6/8.</li>
<li>Notează forma: câte măsuri are strofa, câte refrenul.</li>
<li>Cântă tot cântecul doar cu ritmul de strofă, fără nicio greșeală de tempo.</li>
<li>Adaugă ritmul de refren, apoi fill-urile la treceri.</li>
</ol>
<div class="note">Deschide tabul <strong>Acompaniază</strong>: acolo o chitară cântă în buclă progresii de patru acorduri și poți exersa exact acest lucru – strofă, fill, refren – cât timp vrei.</div>`,
      demo: demoPat([P('l-c1', 'Strofă (aerisit)', 'B...S.t.B.B.S...', { bpm: 88 }), P('l-c2', 'Refren (plin)', 'B.tBS.ttB.BtS.tt', { bpm: 88 }), P('l-c3', 'Punte (doar pulsul)', 'B...t...t...t...', { bpm: 88, hands: 'DDDDSSSSDDDDSSSS' }), P('l-c4', 'Ultima măsură înainte de refren', 'B...S.t.B.B.SSSS', { bpm: 88 })], { title: 'Aceeași piesă, patru momente' }) },
  ];

  S.register({
    id: 'cajon',
    name: 'Cajon',
    family: 'Percuție',
    tagline: 'O cutie de lemn care ține loc de set de tobe: bas, slap și note fantomă, de la rock la rumba.',
    intro: 'Cutia de lemn pe care stai și din care scoți, cu mâinile goale, toba mare și premierul. Înveți cele trei sunete, ritmurile de bază și cum acompaniezi o chitară.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'ritmuri', label: 'Ritmuri', render: rhythmsTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'acompaniaza', label: 'Acompaniază', render: accTab },
    ],
  });
})();
