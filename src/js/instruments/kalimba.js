/* SPDX-License-Identifier: Apache-2.0 */
/* Kalimba cu 17 lamele în Do major — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date: lamele ---------- */
  // Index = treapta în gamă urcând (0 = Do4 … 16 = Mi6). Poziția fizică alternează: centru, stânga, dreapta, stânga…
  const NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6'];
  const N = NOTES.length, MID = NOTES.map((n) => M.midi(n));
  const posOf = (i) => (i === 0 ? 8 : i % 2 ? 8 - (i + 1) / 2 : 8 + i / 2);
  const ORDER = []; for (let i = 0; i < N; i++) ORDER[posOf(i)] = i;      // stânga → dreapta
  const deg = (i) => (i % 7) + 1, oct = (i) => Math.floor(i / 7);
  const ro = (i) => M.ro(MID[i]);
  const full = (i) => ro(i) + ' (' + NOTES[i] + ')';
  const ix = (name) => NOTES.indexOf(name);
  const sideName = (i) => (i === 0 ? 'centru' : i % 2 ? 'degetul mare stâng' : 'degetul mare drept');
  const sideLetter = (i) => (i === 0 ? '•' : i % 2 ? 'S' : 'D');
  const CODES = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyA', 'KeyS', 'KeyD'];
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  // Cifră cu puncte deasupra (notație cifrată)
  function numHTML(i, extra) {
    return '<span class="kalimba-num"><i>' + '<u></u>'.repeat(oct(i)) + '</i><b>' + deg(i) + (extra || '') + '</b></span>';
  }

  /* ---------- sunet: lamelă metalică ---------- */
  let bus = null;
  function getBus() {
    const c = A.ctx();
    if (bus && bus.c === c) return bus;
    const inp = c.createGain(), flt = c.createBiquadFilter(), amp = c.createGain(), box = c.createBiquadFilter(), bg = c.createGain();
    flt.type = 'lowpass'; flt.frequency.value = 18000; flt.Q.value = 0.7;
    box.type = 'bandpass'; box.frequency.value = 340; box.Q.value = 2.5; bg.gain.value = 0.5;   // rezonanța cutiei
    inp.connect(flt); inp.connect(box); box.connect(bg); bg.connect(flt); flt.connect(amp); amp.connect(A.out);
    bus = { c, inp, flt, amp, lfo: null };
    return bus;
  }
  function ping(i, when, gain, cents) {
    const b = getBus(), c = b.c, t = Math.max(when || 0, c.currentTime + 0.002);
    const f = M.freq(MID[i]) * Math.pow(2, (cents || 0) / 1200), g = gain == null ? 1 : gain;
    const tau = 0.55 * Math.pow(261.63 / f, 0.35);
    const part = (hz, peak, tc, att) => {
      const o = c.createOscillator(), e = c.createGain();
      o.type = 'sine'; o.frequency.value = hz;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(peak, t + att); e.gain.setTargetAtTime(0, t + att, tc);
      o.connect(e); e.connect(b.inp); o.start(t); o.stop(t + att + tc * 7.5);
    };
    part(f, 0.3 * g, tau, 0.004);                    // fundamentala, stingere lungă
    part(f * 5.4, 0.085 * g, 0.03, 0.001);           // clinchetul: parțială nearmonică scurtă
    part(f * 2.0, 0.02 * g, tau * 0.3, 0.003);       // puțină culoare de la cutie
    A.noise({ when: t, dur: 0.018, gain: 0.035 * g, filter: 'bandpass', freq: 3200, q: 1 });   // unghia pe metal
  }
  function wahClearLfo(b) {
    if (!b.lfo) return;
    try { b.lfo.o.stop(); } catch (e) {}
    b.lfo.o.disconnect(); b.lfo.g1.disconnect(); b.lfo.g2.disconnect(); b.lfo = null;
  }
  function wahCover(on) {
    const b = getBus(), t = b.c.currentTime; wahClearLfo(b);
    b.flt.frequency.setTargetAtTime(on ? 700 : 18000, t, 0.025);
    b.flt.Q.setTargetAtTime(on ? 4 : 0.7, t, 0.025);
    b.amp.gain.setTargetAtTime(on ? 0.62 : 1, t, 0.025);
  }
  function wahAuto(on, rate) {
    const b = getBus(), c = b.c, t = c.currentTime; wahClearLfo(b);
    if (!on) { wahCover(false); return; }
    const o = c.createOscillator(), g1 = c.createGain(), g2 = c.createGain();
    o.frequency.value = rate || 4; g1.gain.value = 0.3; g2.gain.value = 1700;
    b.flt.frequency.setTargetAtTime(2400, t, 0.02); b.flt.Q.setTargetAtTime(3, t, 0.02); b.amp.gain.setTargetAtTime(0.68, t, 0.02);
    o.connect(g1); g1.connect(b.amp.gain); o.connect(g2); g2.connect(b.flt.frequency); o.start(t);
    b.lfo = { o, g1, g2 };
  }
  function wahReset() { if (bus) wahCover(false); }

  /* ---------- utilitare ---------- */
  function bag() {
    const ts = new Set();
    const b = {
      after(ms, fn) { const id = setTimeout(() => { ts.delete(id); fn(); }, ms); ts.add(id); return id; },
      every(ms, fn) { const id = setInterval(fn, ms); ts.add(id); return id; },
      drop(id) { clearTimeout(id); clearInterval(id); ts.delete(id); },
      clear() { ts.forEach((id) => { clearTimeout(id); clearInterval(id); }); ts.clear(); },
    };
    S.onLeave(b.clear);
    return b;
  }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('kalimba-style')) return;
    const st = document.createElement('style'); st.id = 'kalimba-style';
    st.textContent = `
.kalimba-wrap { container-type: inline-size; width: 100%; max-width: 620px; margin: 0 auto; }
.kalimba-wrap.kalimba-wide { min-width: 760px; max-width: 760px; }
.kalimba-body { position: relative; background: linear-gradient(175deg, #c79a5c, #a87536 55%, #8a5a26); border-radius: 16px 16px 34px 34px; padding: 10px 12px 8px; box-shadow: inset 0 0 0 2px #6d4519, inset 0 -14px 24px rgba(60,30,5,.35); user-select: none; -webkit-user-select: none; }
.kalimba-tines { position: relative; display: flex; align-items: flex-start; height: clamp(200px, 58cqw, 330px); touch-action: none; cursor: pointer; }
.kalimba-bar1, .kalimba-bar2 { position: absolute; left: -4px; right: -4px; pointer-events: none; z-index: 3; border-radius: 4px; }
.kalimba-bar1 { top: 4%; height: 7px; background: linear-gradient(#f3f6f5, #8e9a9b); box-shadow: 0 2px 3px rgba(0,0,0,.4); }
.kalimba-bar2 { top: 15%; height: 9px; background: linear-gradient(#6d4519, #4a2d0e); }
.kalimba-hole { position: absolute; left: 50%; top: 62%; width: 17%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(circle at 50% 35%, #1b1108, #050302); box-shadow: inset 0 3px 6px #000, 0 0 0 2px #6d4519; z-index: 0; transition: background .08s; }
.kalimba-hole.kalimba-covered { background: #c9a47a; box-shadow: inset 0 0 0 3px #8a5a26, 0 0 0 2px #6d4519; }
.kalimba-tine { position: relative; z-index: 1; flex: 1 1 0; min-width: 0; margin: 0 1px; background: linear-gradient(90deg, #8f9c9e, #f1f5f4 42%, #c4cecf 70%, #8f9c9e); border-radius: 2px 2px 999px 999px; box-shadow: 0 2px 4px rgba(0,0,0,.45); display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding-bottom: clamp(7px, 2cqw, 14px); color: #14201e; pointer-events: none; transform-origin: 50% 12%; overflow: hidden; }
.kalimba-tine::after { content: ""; position: absolute; inset: 0; border-radius: inherit; opacity: 0; pointer-events: none; }
.kalimba-tine.kalimba-lit { background: linear-gradient(90deg, #c98a22, #ffd27a 45%, #e0a443); box-shadow: 0 0 0 2px #fff3d6, 0 0 16px 3px rgba(255,200,90,.85); z-index: 2; }
.kalimba-tine.kalimba-hit { animation: kalimba-wob .32s ease-out; }
.kalimba-tine.kalimba-ok::after { background: #5fc391; animation: kalimba-fade .6s ease-out; }
.kalimba-tine.kalimba-no::after { background: #ef7d70; animation: kalimba-fade .6s ease-out; }
@keyframes kalimba-wob { 0% { transform: scaleY(1.035) translateY(2px); filter: brightness(1.25); } 35% { transform: scaleY(.985); } 70% { transform: scaleY(1.008); } 100% { transform: none; filter: none; } }
@keyframes kalimba-fade { 0% { opacity: .85; } 100% { opacity: 0; } }
.kalimba-lab { display: flex; flex-direction: column; align-items: center; gap: 2px; position: relative; z-index: 1; }
.kalimba-lab .kalimba-num b { font-size: clamp(11px, 3.1cqw, 19px); }
.kalimba-lab .kalimba-num i { height: clamp(7px, 1.9cqw, 10px); }
.kalimba-nm { font-size: clamp(7.5px, 2.15cqw, 12px); font-weight: 600; letter-spacing: -.03em; line-height: 1; opacity: .8; }
.kalimba-nolab .kalimba-lab { visibility: hidden; }
.kalimba-hands { display: flex; justify-content: space-between; gap: 8px; padding: 8px 4px 2px; font-size: .74rem; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: #3b2408; }
.kalimba-num { display: inline-flex; flex-direction: column; align-items: center; line-height: 1; vertical-align: bottom; font-variant-numeric: tabular-nums; }
.kalimba-num i { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 2px; height: 9px; margin-bottom: 2px; }
.kalimba-num u { display: block; width: 3px; height: 3px; border-radius: 50%; background: currentColor; }
.kalimba-num b { font-weight: 700; }
.kalimba-read { min-height: 1.6em; display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap; }
.kalimba-read .kalimba-num b { font-size: 1.5rem; color: #e0a443; }
.kalimba-read .kalimba-num u { background: #e0a443; }
.kalimba-tab { display: flex; flex-wrap: wrap; gap: 14px 0; }
.kalimba-measure { display: flex; align-items: flex-end; gap: 2px; padding: 0 8px; border-right: 2px solid var(--line); position: relative; padding-top: 18px; }
.kalimba-measure:last-child { border-right: 4px double var(--line); }
.kalimba-chordname { position: absolute; top: 0; font-size: .72rem; font-weight: 700; color: var(--brass); white-space: nowrap; }
.kalimba-cell { display: flex; flex-direction: column; align-items: center; min-width: 24px; padding: 4px 3px 2px; border-radius: 6px; border: 2px solid transparent; font-size: 1.05rem; }
.kalimba-cell small { font-size: .62rem; font-weight: 700; color: var(--muted); line-height: 1.3; }
.kalimba-cell.kalimba-short b { text-decoration: underline; text-underline-offset: 3px; }
.kalimba-cell.kalimba-cur { background: var(--brass-soft); border-color: var(--brass); }
.kalimba-cell.kalimba-done { opacity: .45; }
.kalimba-hold { align-self: center; color: var(--muted); padding: 0 3px 12px; font-weight: 700; }
.kalimba-prompt { display: flex; align-items: flex-end; gap: 14px; flex-wrap: wrap; min-height: 58px; }
.kalimba-prompt .kalimba-num b { font-size: 2.4rem; font-family: var(--font-display); color: #e0a443; }
.kalimba-prompt .kalimba-num u { width: 5px; height: 5px; background: #e0a443; }
.kalimba-prompt .kalimba-num i { height: 14px; gap: 3px; }
.kalimba-big { font: 800 1.5rem var(--font-display); }
.kalimba-score { display: flex; gap: 18px; flex-wrap: wrap; font-weight: 600; }
.kalimba-meter { position: relative; height: 34px; border-radius: 8px; background: linear-gradient(90deg, #ef7d70 0, #3a2e17 38%, #23794f 46%, #23794f 54%, #3a2e17 62%, #ef7d70 100%); }
.kalimba-meter i { position: absolute; top: -4px; bottom: -4px; width: 4px; margin-left: -2px; background: #fff; border-radius: 2px; transition: left .25s; box-shadow: 0 0 6px rgba(0,0,0,.6); }
.kalimba-tunetine { height: 16px; border-radius: 0 999px 999px 0; background: linear-gradient(#f1f5f4, #8f9c9e); transition: width .25s; border-left: 10px solid #6d4519; }
.kalimba-check { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; font-weight: 600; font-size: .92rem; cursor: pointer; }
.kalimba-check input { width: 18px; height: 18px; accent-color: #e0a443; }
.kalimba-map { display: flex; gap: 3px; align-items: flex-end; }
.kalimba-map span { flex: 1 1 0; min-width: 0; text-align: center; font-size: .72rem; font-weight: 700; padding: 3px 0; border-radius: 4px; background: var(--brass-soft); }
.kalimba-map span.kalimba-c { background: var(--brass); color: var(--surface); }
`;
    document.head.append(st);
  }

  /* ---------- kalimba desenată ---------- */
  function makeKalimba(o) {
    o = o || {}; css();
    const tines = [];
    const tinesEl = h('div.kalimba-tines', { role: 'group', 'aria-label': 'Kalimba cu 17 lamele. Atinge o lamelă ca să o ciupești sau trage degetul peste mai multe.' });
    tinesEl.append(h('div.kalimba-hole'));
    ORDER.forEach((i) => {
      const t = h('div.kalimba-tine', { style: { height: (100 - i * 3.3).toFixed(1) + '%' } },
        h('span.kalimba-lab', { html: numHTML(i) + '<span class="kalimba-nm">' + ro(i) + '</span>' }));
      tines[i] = t; tinesEl.append(t);
    });
    tinesEl.append(h('div.kalimba-bar1'), h('div.kalimba-bar2'));
    const wrap = h('div.kalimba-wrap', h('div.kalimba-body', tinesEl,
      h('div.kalimba-hands', h('span', '← stânga'), h('span', 'Do în centru'), h('span', 'dreapta →'))));
    const scroller = h('div.scroll-x', wrap);
    const re = (t, c) => { t.classList.remove(c); void t.offsetWidth; t.classList.add(c); };
    const k = {
      el: scroller, wrap, onPluck: null, locked: false,
      hole: tinesEl.querySelector('.kalimba-hole'),
      anim(i) { re(tines[i], 'kalimba-hit'); },
      play(i, when, gain) { ping(i, when, gain); if (!when) k.anim(i); },
      light(list) { tines.forEach((t, i) => t.classList.toggle('kalimba-lit', !!list && list.indexOf(i) >= 0)); },
      ok(i) { re(tines[i], 'kalimba-ok'); },
      no(i) { re(tines[i], 'kalimba-no'); },
      labels(on) { wrap.classList.toggle('kalimba-nolab', !on); },
      wide(on) { wrap.classList.toggle('kalimba-wide', !!on); scroller.scrollLeft = on ? (scroller.scrollWidth - scroller.clientWidth) / 2 : 0; },
    };
    const user = (i) => { if (k.locked) return; k.play(i); if (k.onPluck) k.onPluck(i); };
    const last = new Map();
    const hit = (e) => {
      const r = tinesEl.getBoundingClientRect();
      const p = Math.max(0, Math.min(N - 1, Math.floor(((e.clientX - r.left) / r.width) * N)));
      if (last.get(e.pointerId) === p) return;
      last.set(e.pointerId, p); user(ORDER[p]);
    };
    tinesEl.addEventListener('pointerdown', (e) => { e.preventDefault(); try { tinesEl.setPointerCapture(e.pointerId); } catch (err) {} last.set(e.pointerId, -1); hit(e); });
    tinesEl.addEventListener('pointermove', (e) => { if (last.has(e.pointerId)) hit(e); });
    const up = (e) => last.delete(e.pointerId);
    tinesEl.addEventListener('pointerup', up); tinesEl.addEventListener('pointercancel', up);
    if (o.keys !== false) {
      const onKey = (e) => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !wrap.isConnected) return;
        const tg = e.target;
        if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName) && tg.type !== 'range' && tg.type !== 'checkbox') return;
        const i = CODES.indexOf(e.code);
        if (i < 0) return;
        e.preventDefault(); user(i);
      };
      document.addEventListener('keydown', onKey);
      S.onLeave(() => document.removeEventListener('keydown', onKey));
    }
    return k;
  }

  /* ---------- redare programată (cu oprire) ---------- */
  // events: [{t (bătăi), notes: [idx], roll (s), gain, d, mel, click}]
  function player(k, T, events, bpm, onEnd, onNote) {
    const spb = 60 / bpm, t0 = A.now() + 0.12;
    const total = events.reduce((m, e) => Math.max(m, e.t + (e.d || 1)), 0);
    let i = 0, stopped = false, iv = null;
    const tick = () => {
      if (stopped || i >= events.length) return;
      const now = A.now();
      while (i < events.length && t0 + events[i].t * spb < now + 0.15) {
        const ev = events[i], at = t0 + ev.t * spb, n = i;
        if (ev.click) A.tone(ev.t % ev.click === 0 ? 1568 : 1046, { when: at, dur: 0.03, type: 'square', gain: 0.07, release: 0.03 });
        ev.notes.forEach((x, j) => ping(x, at + j * (ev.roll || 0), ev.gain));
        T.after(Math.max(0, (at - now) * 1000), () => {
          if (stopped) return;
          ev.notes.forEach((x, j) => (ev.roll ? T.after(j * ev.roll * 1000, () => k.anim(x)) : k.anim(x)));
          if (onNote) onNote(ev, n);
        });
        i++;
      }
      if (i >= events.length) {
        if (iv != null) { T.drop(iv); iv = null; }
        T.after(Math.max(0, (t0 + total * spb - now) * 1000), () => { if (!stopped) { stopped = true; if (onEnd) onEnd(); } });
      }
    };
    tick();
    if (i < events.length) iv = T.every(25, tick);
    return { stop() { stopped = true; if (iv != null) { T.drop(iv); iv = null; } } };
  }

  /* ---------- acorduri ---------- */
  const CHORDS = [
    { id: 'C', name: 'Do major', sym: 'Do', intl: 'C', low: ['C4', 'E4', 'G4'], high: ['C5', 'E5', 'G5'] },
    { id: 'F', name: 'Fa major', sym: 'Fa', intl: 'F', low: ['F4', 'A4', 'C5'], high: ['F5', 'A5', 'C6'] },
    { id: 'G', name: 'Sol major', sym: 'Sol', intl: 'G', low: ['G4', 'B4', 'D5'], high: ['G5', 'B5', 'D6'] },
    { id: 'Am', name: 'La minor', sym: 'La m', intl: 'Am', low: ['A4', 'C5', 'E5'], high: ['A5', 'C6', 'E6'] },
    { id: 'Dm', name: 'Re minor', sym: 'Re m', intl: 'Dm', low: ['D4', 'F4', 'A4'], high: ['D5', 'F5', 'A5'] },
    { id: 'Em', name: 'Mi minor', sym: 'Mi m', intl: 'Em', low: ['E4', 'G4', 'B4'], high: ['E5', 'G5', 'B5'] },
  ];
  const chordBy = (id) => CHORDS.find((c) => c.id === id);

  /* ---------- piese și exerciții ---------- */
  const q = (s) => s.trim().split(/\s+/).map((x) => { const p = x.split(':'); return [p[0], p[1] ? +p[1] : 1]; });
  const SONGS = [
    { id: 'twinkle', title: '„Ah! vous dirai-je, maman” (Twinkle, Twinkle)', by: 'Melodie populară franceză, sec. al XVIII-lea', meter: 4, bpm: 96,
      notes: q('C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2'),
      chords: [[0, 'C'], [4, 'F'], [6, 'C'], [8, 'F'], [10, 'C'], [12, 'G'], [14, 'C'], [16, 'C'], [18, 'F'], [20, 'C'], [22, 'G'], [24, 'C'], [26, 'F'], [28, 'C'], [30, 'G'], [32, 'C'], [36, 'F'], [38, 'C'], [40, 'F'], [42, 'C'], [44, 'G'], [46, 'C']] },
    { id: 'jacques', title: '„Frère Jacques”', by: 'Canon tradițional francez', meter: 4, bpm: 104,
      notes: q('C5 D5 E5 C5 C5 D5 E5 C5 E5 F5 G5:2 E5 F5 G5:2 G5:.5 A5:.5 G5:.5 F5:.5 E5 C5 G5:.5 A5:.5 G5:.5 F5:.5 E5 C5 C5 G4 C5:2 C5 G4 C5:2') },
    { id: 'oda', title: '„Odă bucuriei”', by: 'Ludwig van Beethoven, Simfonia a IX-a (1824)', meter: 4, bpm: 100,
      notes: q('E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:.5 D5:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2 D5 D5 E5 C5 D5 E5:.5 F5:.5 E5 C5 D5 E5:.5 F5:.5 E5 D5 C5 D5 G4:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2'),
      chords: [[0, 'C'], [4, 'G'], [8, 'C'], [12, 'G'], [16, 'C'], [20, 'G'], [24, 'C'], [28, 'G'], [30, 'C'], [32, 'G'], [36, 'G'], [40, 'G'], [46, 'G'], [48, 'C'], [52, 'G'], [56, 'C'], [60, 'G'], [62, 'C']] },
    { id: 'lune', title: '„Au clair de la lune”', by: 'Cântec popular francez, sec. al XVIII-lea', meter: 4, bpm: 100,
      notes: q('C5 C5 C5 D5 E5:2 D5:2 C5 E5 D5 D5 C5:4 C5 C5 C5 D5 E5:2 D5:2 C5 E5 D5 D5 C5:4 D5 D5 D5 D5 A4:2 A4:2 D5 C5 B4 A4 G4:4 C5 C5 C5 D5 E5:2 D5:2 C5 E5 D5 D5 C5:4') },
  ];
  const songBy = (id) => SONGS.find((s) => s.id === id);
  const EX = {
    pluck: { title: 'Trei lamele din mijloc', by: 'Do în centru, Re la stânga lui, Mi la dreapta lui.', meter: 4, bpm: 80, notes: q('C4 C4 C4 C4 D4 D4 D4 D4 E4 E4 E4 E4 C4 D4 E4 D4 C4:4') },
    map: { title: 'De la centru spre margini', by: 'Toate cele 17 lamele, în ordinea gamei.', meter: 4, bpm: 132, notes: q(NOTES.slice(0, 16).join(' ') + ' E6:4') },
    read: { title: 'Citire în notație cifrată', by: 'Atenție la puncte: aceeași cifră, altă octavă.', meter: 4, bpm: 84, notes: q('C4 E4 G4 C5 C5 G4 E4 C4 C5 D5 E5:2 C6:4') },
    scale: { title: 'Gama Do major, urcând și coborând', by: 'Stânga, dreapta, stânga, dreapta…', meter: 4, bpm: 88, notes: q('C4 D4 E4 F4 G4 A4 B4 C5 C5 B4 A4 G4 F4 E4 D4 C4') },
    scale2: { title: 'Gama pe două octave', by: 'De la Do central până la Do cu două puncte și înapoi.', meter: 4, bpm: 100, notes: q('C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6:2 C6 B5 A5 G5 F5 E5 D5 C5 B4 A4 G4 F4 E4 D4 C4:2') },
    arp: { title: 'Arpegii: Do – La minor – Fa – Sol', by: 'Fiecare acord, notă cu notă: jos, mijloc, sus, mijloc.', meter: 4, bpm: 100, notes: q('C4 E4 G4 E4 A4 C5 E5 C5 F4 A4 C5 A4 G4 B4 D5 B4 C4 E4 G4 C5:1 C5:4') },
    arp2: { title: 'Arpegiu „valuri” pe Do și Fa', by: 'Optimi legănate; lasă toate lamelele să sune.', meter: 4, bpm: 76, notes: q('C4:.5 E4:.5 G4:.5 C5:.5 E5:.5 C5:.5 G4:.5 E4:.5 F4:.5 A4:.5 C5:.5 F5:.5 A5:.5 F5:.5 C5:.5 A4:.5 C4:.5 E4:.5 G4:.5 C5:.5 E5:2') },
    rhythm: { title: 'Pătrimi, doimi, notă întreagă, optimi', by: 'Numără cu voce tare: 1, 2, 3, 4.', meter: 4, bpm: 80, notes: q('C4 C4 C4 C4 E4:2 E4:2 G4:4 C5:.5 C5:.5 C5:.5 C5:.5 G4 G4 E4:2 C4:2') },
  };
  [].concat(SONGS, Object.keys(EX).map((k) => EX[k])).forEach((s) => { s.mel = s.notes.map((n) => ix(n[0])); });

  function songEvents(song, withChords, click) {
    const ev = []; let t = 0;
    song.notes.forEach((n, j) => { ev.push({ t, notes: [song.mel[j]], d: n[1], mel: j, o: 1 }); t += n[1]; });
    if (withChords && song.chords) song.chords.forEach((c) => ev.push({ t: c[0], notes: chordBy(c[1]).low.map(ix), roll: 0.04, gain: 0.5, o: 0 }));
    if (click) for (let b = 0; b < t; b++) ev.push({ t: b, notes: [], click: song.meter, o: -1 });
    return ev.sort((a, b) => a.t - b.t || a.o - b.o);
  }

  function tabView(song, withChords) {
    const el = h('div.kalimba-tab'), cells = [];
    let t = 0, bar = null;
    const chordAt = {};
    if (withChords && song.chords) song.chords.forEach((c) => { const b = Math.floor(c[0] / song.meter); (chordAt[b] = chordAt[b] || []).push(chordBy(c[1]).sym); });
    song.notes.forEach((n, j) => {
      if (!bar || t % song.meter === 0) {
        bar = h('div.kalimba-measure'); el.append(bar);
        const names = chordAt[Math.floor(t / song.meter)];
        if (names) bar.append(h('span.kalimba-chordname', names.join(' · ')));
      }
      const d = n[1], i = song.mel[j];
      const c = h('div.kalimba-cell' + (d < 1 ? '.kalimba-short' : ''), { title: full(i) + ' – ' + sideName(i), html: numHTML(i, d === 1.5 ? '·' : '') + '<small>' + sideLetter(i) + '</small>' });
      cells.push(c); bar.append(c);
      for (let x = 1; x <= d - 1; x++) bar.append(h('span.kalimba-hold', '–'));
      t += d;
    });
    return { el, mark(n) { cells.forEach((c, j) => { c.classList.toggle('kalimba-cur', j === n); c.classList.toggle('kalimba-done', n >= 0 && j < n); }); } };
  }

  // Widget complet: kalimba + redare + „urmează lumina” + tabulatură. songs: [song, …]
  function songWidget(el, songs, o) {
    o = o || {};
    const T = bag(), k = makeKalimba();
    let song = songs[0], withCh = !!o.chords, pl = null, fol = false, pos = 0, miss = 0, tab = null;
    const status = h('p.muted.small', { 'aria-live': 'polite' });
    const tabBox = h('div.card');
    const bPlay = h('button.btn.primary', { type: 'button', onclick: () => togglePlay() }, 'Redă');
    const bFol = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => toggleFollow() }, 'Urmează lumina');
    const tLab = h('span.num', '');
    const tempo = h('input', { type: 'range', min: 50, max: 180, 'aria-label': 'Tempo', oninput: () => { tLab.textContent = tempo.value + ' BPM'; } });
    const chk = h('input', { type: 'checkbox', checked: withCh, onchange: () => { withCh = chk.checked; stopAll(); drawTab(); } });
    const chkLab = h('label.kalimba-check', chk, 'cu acorduri');
    const picker = h('div.row');
    const idle = () => 'Apasă „Redă” ca să asculți sau „Urmează lumina” ca să cânți tu lamela aprinsă.';
    function stopAll(msg) {
      if (pl) pl.stop(); pl = null; fol = false; k.onPluck = null; k.light(null); if (tab) tab.mark(-1);
      bPlay.textContent = 'Redă'; bFol.textContent = 'Urmează lumina'; bFol.setAttribute('aria-pressed', 'false');
      status.textContent = msg || idle();
    }
    function drawTab() {
      tab = tabView(song, withCh);
      tabBox.replaceChildren(h('div.col', { style: { gap: '2px' } }, h('h3', song.title), h('span.muted.small', song.by)), h('div.scroll-x', tab.el),
        h('p.muted.small', 'Sub fiecare cifră: S = degetul mare stâng, D = drept, • = lamela din centru. Liniuța „–” prelungește nota cu o bătaie; cifra subliniată durează o jumătate de bătaie.'));
    }
    function setSong(s) {
      stopAll(); song = s; tempo.value = s.bpm; tLab.textContent = s.bpm + ' BPM';
      chkLab.style.display = s.chords ? '' : 'none';
      [...picker.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === s.id)));
      drawTab();
    }
    function togglePlay() {
      if (pl) { stopAll(); return; }
      stopAll(); bPlay.textContent = 'Oprește'; status.textContent = 'Ascultă și urmărește lamela aprinsă.';
      pl = player(k, T, songEvents(song, withCh && song.chords, o.click), +tempo.value, () => stopAll(),
        (ev) => { if (ev.mel != null) { k.light(ev.notes); tab.mark(ev.mel); } });
    }
    function toggleFollow() {
      if (fol) { stopAll(); return; }
      stopAll(); fol = true; pos = 0; miss = 0; bFol.textContent = 'Oprește exercițiul'; bFol.setAttribute('aria-pressed', 'true');
      const show = () => { const i = song.mel[pos]; k.light([i]); tab.mark(pos); status.innerHTML = 'Ciupește lamela aprinsă: <b>' + full(i) + '</b> – ' + sideName(i) + '. Nota ' + (pos + 1) + ' din ' + song.mel.length + '.'; };
      show();
      k.onPluck = (i) => {
        if (i === song.mel[pos]) {
          k.ok(i); pos++;
          if (pos >= song.mel.length) stopAll(miss ? 'Ai ajuns la capăt cu ' + miss + (miss === 1 ? ' greșeală' : ' greșeli') + '. Mai încearcă o dată, mai rar.' : 'Bravo! Ai cântat totul fără nicio greșeală.');
          else show();
        } else { k.no(i); miss++; }
      };
    }
    if (songs.length > 1) songs.forEach((s) => picker.append(h('button.btn', { type: 'button', 'data-id': s.id, 'aria-pressed': 'false', onclick: () => setSong(s) }, s.title.replace(/ \(.*/, ''))));
    el.append(h('div.col', { style: { gap: '14px' } },
      songs.length > 1 && picker,
      h('div.stage', k.el, h('div.row', bPlay, bFol, tempo, tLab, chkLab), status),
      tabBox));
    setSong(song);
    S.onLeave(() => { if (pl) pl.stop(); });
    return k;
  }

  /* ---------- widget de acorduri ---------- */
  function chordWidget(el, o) {
    o = o || {};
    const T = bag(), k = makeKalimba();
    let cur = CHORDS[0], voice = 'low', pl = null;
    const info = h('div.kalimba-read');
    const btns = h('div.row');
    const idxs = () => cur[voice].map(ix);
    const show = () => {
      k.light(idxs());
      [...btns.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === cur.id)));
      const side = idxs()[0] === 0 ? 'din centru spre dreapta' : idxs()[0] % 2 ? 'pe partea stângă' : 'pe partea dreaptă';
      info.innerHTML = '<span class="kalimba-big">' + cur.name + ' (' + cur.intl + ')</span><span>' + idxs().map((i) => numHTML(i)).join(' &nbsp; ') + '</span><span class="muted small">' + idxs().map(ro).join(' – ') + ' · trei lamele vecine ' + side + '</span>';
    };
    const stop = () => { if (pl) pl.stop(); pl = null; };
    const play = (roll) => { stop(); const n = idxs(); n.forEach((i, j) => { ping(i, A.now() + 0.02 + j * roll, 0.75); T.after(20 + j * roll * 1000, () => k.anim(i)); }); };
    CHORDS.forEach((c) => btns.append(h('button.btn', { type: 'button', 'data-id': c.id, 'aria-pressed': 'false', onclick: () => { cur = c; show(); play(0.07); } }, c.sym + ' (' + c.intl + ')')));
    const vBtn = (v, label) => h('button.btn', { type: 'button', 'data-v': v, 'aria-pressed': String(v === voice), onclick: (e) => { voice = v; [...e.currentTarget.parentNode.querySelectorAll('[data-v]')].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); show(); play(0.07); } }, label);
    const progs = [['Do – La m – Fa – Sol', ['C', 'Am', 'F', 'G']], ['Do – Fa – Sol – Do', ['C', 'F', 'G', 'C']], ['La m – Re m – Mi m – La m', ['Am', 'Dm', 'Em', 'Am']]];
    const playProg = (ids) => {
      stop();
      const ev = [];
      ids.forEach((id, b) => { const n = chordBy(id)[voice].map(ix); ev.push({ t: b * 4, notes: n, roll: 0.07, gain: 0.75, d: 4, ch: id }); ev.push({ t: b * 4 + 2, notes: n, roll: 0.07, gain: 0.6, d: 2, ch: id }); });
      pl = player(k, T, ev, 96, () => { pl = null; }, (e) => { cur = chordBy(e.ch); show(); });
    };
    el.append(h('div.stage', btns, info, k.el,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => play(0.07) }, 'Glissando'), h('button.btn', { type: 'button', onclick: () => play(0.22) }, 'Rar, notă cu notă'), h('button.btn', { type: 'button', onclick: () => play(0) }, 'Toate odată'),
        vBtn('low', 'Poziția de jos'), vBtn('high', 'Poziția de sus')),
      o.full && h('div.row', h('span.muted.small', 'Înlănțuiri:'), progs.map((p) => h('button.btn', { type: 'button', onclick: () => playProg(p[1]) }, p[0])), h('button.btn', { type: 'button', onclick: stop }, 'Stop')),
      h('p.muted.small', 'Lamelele aurii formează acordul. Trage degetul peste ele dinspre nota gravă (lamela mai lungă) spre cea acută, ca să auzi glissando-ul.')));
    show();
    S.onLeave(stop);
    return k;
  }

  /* ---------- controale wah ---------- */
  function wahControls(k) {
    let auto = false;
    const rate = h('input', { type: 'range', min: 2, max: 9, step: 0.5, value: 4, 'aria-label': 'Viteza efectului wah', oninput: () => { if (auto) wahAuto(true, +rate.value); } });
    const cover = (on) => { if (auto) return; wahCover(on); k.hole.classList.toggle('kalimba-covered', on); hold.setAttribute('aria-pressed', String(on)); };
    const hold = h('button.btn', { type: 'button', 'aria-pressed': 'false',
      onpointerdown: () => cover(true), onpointerup: () => cover(false), onpointerleave: () => cover(false), onpointercancel: () => cover(false),
      onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) cover(true); }, onkeyup: () => cover(false), onblur: () => cover(false) }, 'Ține apăsat: acoperă gaura');
    const tog = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { auto = !auto; wahAuto(auto, +rate.value); tog.setAttribute('aria-pressed', String(auto)); k.hole.classList.remove('kalimba-covered'); } }, 'Wah automat');
    S.onLeave(wahReset);
    return h('div.row', hold, tog, h('label.kalimba-check', 'viteză', rate));
  }

  /* ---------- tab „Cântă” ---------- */
  function renderPlay(el) {
    const k = makeKalimba();
    const read = h('div.kalimba-read', h('span.muted', 'Atinge o lamelă. Trage degetul peste mai multe pentru glissando.'));
    k.onPluck = (i) => { read.innerHTML = numHTML(i) + '<span class="kalimba-big">' + ro(i) + '</span><span class="muted">' + NOTES[i] + ' · ' + sideName(i) + '</span>'; };
    const lab = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { const on = lab.getAttribute('aria-pressed') !== 'true'; lab.setAttribute('aria-pressed', String(on)); k.labels(on); } }, 'Etichete');
    const wide = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = wide.getAttribute('aria-pressed') !== 'true'; wide.setAttribute('aria-pressed', String(on)); k.wide(on); } }, 'Lamele late');
    el.append(
      h('div.stage', read, k.el, h('div.row', lab, wide), wahControls(k),
        h('p.muted.small', 'Cu „Lamele late” lamelele devin mai ușor de nimerit pe telefon; derulezi kalimba trăgând de marginea de lemn de sub lamele.')),
      h('div.grid',
        h('div.card', h('h3', 'De la tastatură'), h('p.small', { html: 'Tastele urmează notația cifrată: <kbd>1</kbd>–<kbd>7</kbd> = Do4–Si4, <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> = octava cu un punct (Do5–Si5), <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> = Do6, Re6, Mi6.' })),
        h('div.card', h('h3', 'Cum e așezată'), h('p.small', 'Do grav stă în centru, pe lamela cea mai lungă. Urcând gama, notele sar pe rând la stânga și la dreapta, tot mai spre margini. Lamelele vecine de pe aceeași parte sună la o terță distanță.')),
        h('div.card', h('h3', 'Încearcă'), h('p.small', 'Trage degetul din centru spre dreapta peste trei lamele: ai cântat acordul Do major (Do – Mi – Sol). Apoi ține apăsat „acoperă gaura” cât sună acordul.'))));
  }

  /* ---------- tab „Antrenament” ---------- */
  function renderTrain(el) {
    const T = bag(), k = makeKalimba();
    const prompt = h('div.kalimba-prompt', { 'aria-live': 'polite' }), ctl = h('div.row'), score = h('div.kalimba-score.num'), tabs = h('div.row');
    const MODES = [['gaseste', 'Găsește lamela'], ['auz', 'După auz'], ['ecou', 'Ecou']];
    let pl = null;
    const stop = () => { if (pl) pl.stop(); pl = null; T.clear(); k.locked = false; k.onPluck = null; k.light(null); };
    const stat = (pairs) => { score.replaceChildren(...pairs.map((p) => h('span', p[0] + ': ', h('b', String(p[1]))))); };
    const rangeSel = (key, opts, onchange) => { const s = h('select.input', { 'aria-label': 'Dificultate', onchange: () => { S.store.set(key, s.value); onchange(); } }, opts.map((o) => h('option', { value: o[0] }, o[1]))); s.value = S.store.get(key, opts[0][0]); if (!s.value) s.value = opts[0][0]; return s; };

    const modes = {
      gaseste() {
        let ok = 0, total = 0, streak = 0, target = -1, best = S.store.get('kalimba.find.best', 0);
        const sel = rangeSel('kalimba.find.range', [['8', 'Octava de jos (Do4–Do5)'], ['17', 'Toate cele 17 lamele']], () => next());
        const chk = h('input', { type: 'checkbox', checked: false, onchange: () => k.labels(chk.checked) });
        k.labels(false);
        ctl.replaceChildren(sel, h('label.kalimba-check', chk, 'arată etichetele (mai ușor)'));
        const upd = () => stat([['Corecte', ok + ' din ' + total], ['Serie', streak], ['Cea mai lungă serie', best]]);
        const next = () => {
          let t; do { t = Math.floor(Math.random() * +sel.value); } while (t === target);
          target = t; k.light(null); k.locked = false;
          prompt.innerHTML = '<span class="muted">Găsește lamela</span>' + numHTML(t) + '<span class="kalimba-big">' + full(t) + '</span>';
        };
        k.onPluck = (i) => {
          total++; k.locked = true;
          if (i === target) { ok++; streak++; if (streak > best) { best = streak; S.store.set('kalimba.find.best', best); } k.ok(i); T.after(650, next); }
          else { streak = 0; k.no(i); k.light([target]); prompt.innerHTML = '<span class="kalimba-big">Era aici</span><span class="muted">' + full(target) + ' – ' + sideName(target) + '. Tu ai ciupit ' + full(i) + '.</span>'; T.after(1700, next); }
          upd();
        };
        upd(); next();
      },
      auz() {
        let ok = 0, total = 0, target = -1, tried = false;
        const sel = rangeSel('kalimba.ear.range', [['5', 'Do – Sol (5 note)'], ['8', 'O octavă (Do4–Do5)'], ['17', 'Toate cele 17 lamele']], () => { target = -1; idle(); });
        const upd = () => stat([['Ghicite din prima', ok + ' din ' + total]]);
        const hear = () => { if (target >= 0) ping(target, 0, 1); };
        const idle = () => { k.light(null); prompt.innerHTML = '<span class="kalimba-big">Ce lamelă sună?</span><span class="muted">Apasă „Notă nouă”, ascultă, apoi ciupește lamela pe care crezi că ai auzit-o.</span>'; };
        const fresh = () => {
          let t; do { t = Math.floor(Math.random() * +sel.value); } while (t === target);
          target = t; tried = false; k.light(null); k.locked = false;
          prompt.innerHTML = '<span class="kalimba-big">Ascultă…</span><span class="muted">Ciupește lamela care sună la fel. Poți reasculta oricând.</span>';
          ping(0, 0, 0.8); ping(target, A.now() + 0.75, 1);
        };
        ctl.replaceChildren(h('button.btn.primary', { type: 'button', onclick: fresh }, 'Notă nouă'), h('button.btn', { type: 'button', onclick: hear }, 'Reascultă'), h('button.btn', { type: 'button', onclick: () => ping(0, 0, 0.9) }, 'Do de referință'), sel);
        k.onPluck = (i) => {
          if (target < 0) return;
          if (i === target) {
            if (!tried) { ok++; total++; }
            k.ok(i); k.light([i]); k.locked = true;
            prompt.innerHTML = '<span class="kalimba-big good" style="color:#5fc391">Corect: ' + full(i) + '</span><span class="muted">Urmează altă notă…</span>';
            upd(); T.after(1300, fresh);
          } else {
            if (!tried) { total++; tried = true; upd(); }
            k.no(i);
            prompt.innerHTML = '<span class="kalimba-big">Nu chiar</span><span class="muted">Ai ciupit ' + ro(i) + '. Nota căutată este mai ' + (target > i ? 'sus (mai acută)' : 'jos (mai gravă)') + '. Mai încearcă.</span>';
          }
        };
        k.labels(true); upd(); idle();
      },
      ecou() {
        const POOL = [0, 1, 2, 4, 5, 7];
        let seq = [], pos = 0, best = S.store.get('kalimba.echo.best', 0), on = false;
        const upd = () => stat([['Lungimea secvenței', seq.length], ['Record', best]]);
        const start = h('button.btn.primary', { type: 'button', onclick: () => { seq = []; on = true; grow(); } }, 'Începe');
        const again = h('button.btn', { type: 'button', onclick: () => { if (on && seq.length) demo(); } }, 'Mai arată o dată');
        ctl.replaceChildren(start, again);
        const demo = () => {
          if (pl) pl.stop();
          k.locked = true; k.light(null); pos = 0; upd();
          prompt.innerHTML = '<span class="kalimba-big">Ascultă…</span><span class="muted">' + seq.length + (seq.length === 1 ? ' notă' : ' note') + '</span>';
          pl = player(k, T, seq.map((i, j) => ({ t: j, notes: [i], d: 1 })), 110, () => { pl = null; k.light(null); k.locked = false; turn(); }, (ev) => k.light(ev.notes));
        };
        const turn = () => { prompt.innerHTML = '<span class="kalimba-big">Rândul tău</span><span class="muted">Repetă secvența: nota ' + (pos + 1) + ' din ' + seq.length + '</span>'; };
        const grow = () => { seq.push(rnd(POOL.filter((x) => x !== seq[seq.length - 1]))); start.textContent = 'Reîncepe'; demo(); };
        k.onPluck = (i) => {
          if (!on) return;
          if (i === seq[pos]) {
            k.ok(i); pos++;
            if (pos >= seq.length) {
              if (seq.length > best) { best = seq.length; S.store.set('kalimba.echo.best', best); }
              k.locked = true; upd();
              prompt.innerHTML = '<span class="kalimba-big" style="color:#5fc391">Exact!</span><span class="muted">Se adaugă încă o notă…</span>';
              T.after(900, grow);
            } else turn();
          } else {
            k.no(i); k.light([seq[pos]]); on = false;
            prompt.innerHTML = '<span class="kalimba-big">Altă lamelă</span><span class="muted">Trebuia ' + full(seq[pos]) + ' (cea aprinsă). Ai ținut minte ' + (seq.length - 1) + (seq.length - 1 === 1 ? ' notă' : ' note') + '. Apasă „Reîncepe”.</span>';
          }
        };
        k.labels(true); upd();
        prompt.innerHTML = '<span class="kalimba-big">Joc de memorie muzicală</span><span class="muted">Kalimba cântă o secvență, tu o repeți. La fiecare rundă se adaugă o notă.</span>';
      },
    };
    const setMode = (m) => {
      stop(); S.store.set('kalimba.train.mode', m);
      [...tabs.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === m)));
      modes[m]();
    };
    MODES.forEach((m) => tabs.append(h('button.btn', { type: 'button', 'data-id': m[0], 'aria-pressed': 'false', onclick: () => setMode(m[0]) }, m[1])));
    el.append(h('div.stage', tabs, prompt, k.el, ctl, score));
    const saved = S.store.get('kalimba.train.mode', 'gaseste');
    setMode(modes[saved] ? saved : 'gaseste');
    S.onLeave(stop);
  }

  /* ---------- tab „Acorduri” ---------- */
  function renderChords(el) {
    chordWidget(el, { full: true });
    const rows = CHORDS.map((c) => '<tr><td><b>' + c.name + '</b> (' + c.intl + ')</td><td>' + c.low.map((n) => M.ro(n)).join(' – ') + '</td><td>' + c.low.map((n) => numHTML(ix(n))).join(' ') + '</td><td>' + c.high.map((n) => numHTML(ix(n))).join(' ') + '</td></tr>').join('');
    el.append(h('div.card', h('h3', 'Cele șase acorduri ale gamei Do major'),
      h('div.scroll-x', h('div.prose', { html: '<table><thead><tr><th>Acord</th><th>Note</th><th>Jos</th><th>Sus</th></tr></thead><tbody>' + rows + '</tbody></table>' })),
      h('p.small.muted', 'Pe kalimba, orice trei lamele vecine de pe aceeași parte formează un acord din gamă: de aceea acordurile se cântă dintr-o singură mișcare a degetului. Do major din poziția de jos pornește chiar de pe lamela din centru și continuă spre dreapta.')));
  }

  /* ---------- tab „Piese” ---------- */
  function renderSongs(el) {
    songWidget(el, SONGS, { chords: false });
  }

  /* ---------- lecții ---------- */
  const n = (name) => numHTML(ix(name));
  const mapHTML = '<div class="kalimba-map" aria-label="Ordinea lamelelor de la stânga la dreapta">' + ORDER.map((i) => '<span' + (i === 0 ? ' class="kalimba-c"' : '') + '>' + ro(i) + '</span>').join('') + '</div>';
  css();

  const lessons = [
    {
      id: 'instrument', title: 'Kalimba și originile ei', level: 1, minutes: 4,
      html: `<p>Kalimba este un <b>lamelofon</b>: sunetul vine de la lamele metalice prinse pe o cutie sau pe o placă de lemn. Ciupești capătul liber al unei lamele, ea vibrează, iar lemnul amplifică sunetul.</p>
<p>Familia lamelofonelor este africană. Cel mai cunoscut strămoș este <b>mbira</b> din Zimbabwe. Kalimba modernă, acordată după gama occidentală, a fost popularizată în secolul al XX-lea de etnomuzicologul <b>Hugh Tracey</b>.</p>
<ul><li><b>Lamelele</b> – 17 la kalimba noastră. Cea mai lungă (și cea mai gravă) stă în centru; spre margini devin tot mai scurte și mai acute.</li>
<li><b>Puntea</b> și bara de presiune – țin lamelele; lungimea părții care vibrează dă înălțimea notei.</li>
<li><b>Cutia de rezonanță</b> – are o gaură în față și, de obicei, două găuri mici în spate.</li></ul>
<p class="note">Kalimba cu 17 lamele este acordată în <b>Do major</b>: are doar „clapele albe”, de la Do4 la Mi6. Aproape orice ai ciupi sună plăcut, de aceea este un prim instrument foarte bun.</p>`,
      demo(el) { const k = makeKalimba(); el.append(h('div.stage', h('p.muted.small', 'Atinge lamelele ca să le auzi. Compară lamela lungă din centru cu cele scurte de la margini.'), k.el)); },
    },
    {
      id: 'tinuta', title: 'Cum ții kalimba', level: 1, minutes: 4,
      html: `<p>Kalimba se ține <b>cu ambele mâini</b>, cu lamelele spre tine și capetele lor libere îndreptate către corp.</p>
<ol><li>Sprijină cutia pe degetele mijlocii, inelare și mici ale ambelor mâini, ca pe o tavă mică.</li>
<li>Arătătoarele stau pe laturile cutiei și o stabilizează.</li>
<li><b>Degetele mari</b> rămân libere deasupra lamelelor: cel stâng cântă jumătatea stângă, cel drept jumătatea dreaptă. Lamela din centru o poți ciupi cu oricare.</li>
<li>Nu acoperi din greșeală găurile din spate și nu strânge cutia: lemnul trebuie să vibreze liber.</li></ol>
<p>Stai drept, cu umerii relaxați și coatele ușor depărtate de corp. Ține kalimba cam la nivelul pieptului sau sprijin-o în poală dacă obosești.</p>
<p class="note">Verificare rapidă: poți ajunge cu fiecare deget mare de la lamela din centru până la lamela de la marginea lui, fără să muți palmele? Dacă nu, coboară puțin mâinile pe laturile cutiei.</p>`,
    },
    {
      id: 'ciupire', title: 'Ciupirea cu unghia', level: 1, minutes: 6,
      html: `<p>Lamela se ciupește cu <b>unghia degetului mare</b>, nu cu pulpa degetului. Unghia dă sunetul limpede, cu un mic clinchet la început.</p>
<ol><li>Așază vârful unghiei pe capătul liber al lamelei.</li>
<li>Apasă ușor <b>în jos și spre tine</b>, apoi lasă lamela să scape de sub unghie. Mișcarea e scurtă, ca atunci când dai un bobârnac mic în jos.</li>
<li>Ridică imediat degetul: dacă rămâne pe lamelă, sunetul se stinge.</li></ol>
<p>Dacă ai unghiile foarte scurte, poți cânta cu vârful degetului (sunet mai moale) sau cu degetare speciale pentru kalimba.</p>
<p class="note">Exercițiu: câte patru ciupituri egale pe Do (centru), apoi pe Re (prima lamelă din stânga) și pe Mi (prima din dreapta). Urmărește ca toate să sune la fel de tare.</p>`,
      demo(el) { songWidget(el, [EX.pluck]); },
    },
    {
      id: 'harta', title: 'Harta lamelelor: de la centru spre margini', level: 1, minutes: 7,
      html: `<p>La pian notele urcă de la stânga la dreapta. La kalimba urcă <b>din centru spre margini</b>, alternând părțile:</p>
<p>Do (centru) → Re (stânga) → Mi (dreapta) → Fa (stânga) → Sol (dreapta) → La (stânga) → Si (dreapta) → Do (stânga)… până la Mi de sus, ultima lamelă din dreapta.</p>
${mapHTML}
<p class="small muted">Așezarea reală, de la stânga la dreapta. Lamela evidențiată este Do din centru.</p>
<ul><li>Pe <b>stânga</b> (din centru spre margine): Re, Fa, La, Do, Mi, Sol, Si, Re.</li>
<li>Pe <b>dreapta</b> (din centru spre margine): Mi, Sol, Si, Re, Fa, La, Do, Mi.</li></ul>
<p class="note">Două urmări importante: notele vecine în gamă sunt pe <b>părți opuse</b>, deci melodiile alternează degetele mari; iar lamelele vecine de pe <b>aceeași parte</b> sunt la o terță distanță, deci sună bine împreună.</p>`,
      demo(el) { songWidget(el, [EX.map]); },
    },
    {
      id: 'notatie', title: 'Notația cifrată', level: 1, minutes: 6,
      html: `<p>Tabulaturile de kalimba se scriu cu <b>cifre de la 1 la 7</b>, aceleași care sunt gravate de obicei pe lamele:</p>
<table><thead><tr><th>Cifră</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr></thead>
<tbody><tr><td>Notă</td><td>Do (C)</td><td>Re (D)</td><td>Mi (E)</td><td>Fa (F)</td><td>Sol (G)</td><td>La (A)</td><td>Si (B)</td></tr></tbody></table>
<p><b>Punctele de deasupra</b> arată octava: fără punct – octava de jos (Do4–Si4); un punct – octava următoare (Do5–Si5); două puncte – cele mai acute trei lamele (Do6, Re6, Mi6).</p>
<p>De exemplu: ${n('C4')} este Do din centru, ${n('C5')} este Do cu o octavă mai sus (pe stânga), iar ${n('C6')} este Do de sus (pe dreapta).</p>
<p>Durate, cum le vei vedea în tabulaturile din această aplicație:</p>
<ul><li>o cifră simplă = o bătaie (pătrime);</li><li>fiecare liniuță „–” după cifră = încă o bătaie (doime, notă întreagă);</li><li>cifra subliniată = jumătate de bătaie (optime);</li><li>punctul de după cifră = o bătaie și jumătate.</li></ul>`,
      demo(el) { songWidget(el, [EX.read]); },
    },
    {
      id: 'gama', title: 'Gama Do major, alternând degetele', level: 1, minutes: 8,
      html: `<p>Gama Do major este primul tău drum pe kalimba. Fiindcă notele alternează părțile, <b>degetele mari cântă pe rând</b>: stâng, drept, stâng, drept.</p>
<p>${n('C4')} ${n('D4')} ${n('E4')} ${n('F4')} ${n('G4')} ${n('A4')} ${n('B4')} ${n('C5')}</p>
<ol><li>Pornește de la Do din centru (cu oricare deget).</li><li>Re – stângul, Mi – dreptul, Fa – stângul… la fiecare notă te muți cu o lamelă mai spre margine.</li><li>La coborâre faci drumul invers, spre centru.</li></ol>
<p>Cântă rar și egal. Nu te uita la fiecare deget: privește kalimba ca întreg și simte cum mâinile se depărtează când urci și se apropie când cobori.</p>
<p class="note">După ce merge o octavă, alege din listă gama pe două octave: același tipar, doar că mergi mai departe spre margini.</p>`,
      demo(el) { songWidget(el, [EX.scale, EX.scale2]); },
    },
    {
      id: 'terte', title: 'Terțe și acorduri prin glissando', level: 2, minutes: 8,
      html: `<p>Două lamele vecine de pe aceeași parte sunt la o <b>terță</b> distanță (de exemplu Mi – Sol sau Fa – La). Ciupite împreună cu același deget, sună plin și armonios.</p>
<p>Trei lamele vecine formează un <b>acord</b>. Nu le ciupești pe rând: <b>tragi unghia peste ele</b> dintr-o mișcare, dinspre lamela mai lungă spre cea mai scurtă. Asta se numește <b>glissando</b>.</p>
<ul><li><b>Do major</b>: Do – Mi – Sol = lamela din centru și primele două din dreapta.</li>
<li><b>Fa major</b>: Fa – La – Do, pe stânga. <b>Sol major</b>: Sol – Si – Re, pe dreapta.</li>
<li><b>La minor</b>, <b>Re minor</b> – pe stânga; <b>Mi minor</b> – pe dreapta.</li></ul>
<p class="note">Glissando-ul iese curat dacă degetul alunecă relaxat, cu aceeași apăsare pe toate lamelele, și se oprește pe ultima notă a acordului, fără s-o atingă pe următoarea.</p>`,
      demo(el) { chordWidget(el); },
    },
    {
      id: 'melodie-acord', title: 'Melodie și acord', level: 2, minutes: 10,
      html: `<p>Acum le punem împreună: <b>melodia</b> rămâne în prim-plan, iar la începutul măsurii adaugi un <b>acord</b> scurt prin glissando.</p>
<ol><li>Învață întâi doar melodia, cu „Urmează lumina”.</li><li>Ascultă varianta cu acorduri (bifa „cu acorduri”). Numele acordului apare deasupra măsurii.</li><li>Cântă acordul <b>puțin mai încet</b> decât melodia și lasă-l să sune; nu opri lamelele.</li></ol>
<p>Când nota melodiei face parte din acord (de exemplu Do peste acordul Do major), glissando-ul poate chiar să se termine pe ea. Când acordul e pe cealaltă parte, un deget cântă acordul, iar celălalt melodia, aproape în același timp.</p>
<p class="note">Pentru început e de ajuns un singur acord pe măsură. Mai simplu: înlocuiește acordul cu o singură terță (două lamele vecine).</p>`,
      demo(el) { songWidget(el, [songBy('twinkle')], { chords: true }); },
    },
    {
      id: 'arpegii', title: 'Arpegii', level: 2, minutes: 8,
      html: `<p>Un <b>arpegiu</b> este un acord cântat notă cu notă. Pe kalimba e foarte la îndemână: notele acordului sunt lamele vecine, iar sunetul lor lung se suprapune într-o armonie care plutește.</p>
<p>Tiparul de bază pentru fiecare acord: <b>jos – mijloc – sus – mijloc</b>. Pentru Do major: ${n('C4')} ${n('E4')} ${n('G4')} ${n('E4')}.</p>
<ul><li>Același deget cântă toate notele unui acord aflat pe partea lui; celălalt se pregătește pentru acordul următor.</li><li>Păstrează un puls egal: arpegiul ține locul unei secțiuni ritmice.</li><li>Înlănțuirea Do – La minor – Fa – Sol stă la baza multor cântece.</li></ul>
<p class="note">Încearcă apoi arpegiul „valuri”, care urcă peste o octavă și coboară înapoi.</p>`,
      demo(el) { songWidget(el, [EX.arp, EX.arp2]); },
    },
    {
      id: 'ritm', title: 'Ritm și note lungi', level: 2, minutes: 8,
      html: `<p>Lamela sună singură aproximativ două secunde, deci nota „lungă” nu se ține apăsată: o ciupești o dată și <b>aștepți</b>, numărând bătăile până la nota următoare.</p>
<ul><li><b>Pătrime</b> – o bătaie: ${n('C4')}</li><li><b>Doime</b> – două bătăi: ${n('C4')} –</li><li><b>Notă întreagă</b> – patru bătăi: ${n('C4')} – – –</li><li><b>Optimi</b> – două pe bătaie, scrise subliniat.</li></ul>
<p>Dacă vrei să oprești o notă (o pauză adevărată), atinge ușor lamela cu pulpa degetului.</p>
<p class="note">Exemplul de mai jos se redă cu clic de metronom. Numără cu voce tare „1, 2, 3, 4” și bate ușor din picior; abia apoi cântă odată cu el.</p>`,
      demo(el) {
        songWidget(el, [EX.rhythm], { click: true });
        el.append(h('div.card', h('h3', 'Metronom liber'), h('p.small.muted', 'Exersează gama sau un arpegiu pe clic, începând de la 60–70 BPM.'), S.ui.metronome({ bpm: 70, beats: 4 })));
      },
    },
    {
      id: 'wah', title: 'Efectul „wah”', level: 2, minutes: 5,
      html: `<p>Kalimba cu cutie de rezonanță are, pe lângă gaura din față, <b>găuri mici în spate</b>. Dacă le acoperi și le descoperi ritmic cu degetele mijlocii cât timp sună o notă, aerul din cutie rezonează altfel și sunetul „respiră”: <b>wah-wah</b>.</p>
<ol><li>Ciupește o notă lungă sau un acord.</li><li>Imediat după, astupă și eliberează gaura din spate de câteva ori, într-un ritm regulat.</li><li>Efectul se aude cel mai bine pe notele grave și pe acorduri.</li></ol>
<p>Un efect asemănător obții acoperind parțial gaura din față cu degetul mare sau legănând ușor instrumentul.</p>
<p class="note">Aici efectul este imitat cu un filtru și un tremolo. Ciupește un acord, apoi ține apăsat butonul „acoperă gaura” sau pornește „Wah automat”.</p>`,
      demo(el) {
        const k = makeKalimba();
        const chord = () => [0, 2, 4, 7].forEach((i, j) => { ping(i, A.now() + 0.02 + j * 0.07, 0.8); });
        el.append(h('div.stage', k.el, h('div.row', h('button.btn.primary', { type: 'button', onclick: chord }, 'Ciupește un acord lung')), wahControls(k)));
      },
    },
    {
      id: 'acordare', title: 'Acordarea cu ciocănelul', level: 3, minutes: 6,
      html: `<p>Lamelele se pot deplasa puțin în timp, iar nota se schimbă. Kalimba vine de obicei cu un <b>ciocănel de acordat</b>. Regula e simplă: <b>partea care vibrează mai scurtă = sunet mai înalt</b>; mai lungă = sunet mai jos.</p>
<ul><li>Nota e <b>prea joasă</b>: bate ușor capătul de jos al lamelei (cel pe care îl ciupești) <b>în sus</b>, spre punte. Lamela se scurtează și nota urcă.</li>
<li>Nota e <b>prea înaltă</b>: bate ușor capătul de sus al lamelei, de dincolo de punte, <b>în jos</b>. Lamela se lungește și nota coboară.</li></ul>
<ol><li>Folosește un acordor (aparat sau aplicație pe telefon) și ciupește lamela.</li><li>Dă lovituri <b>foarte mici</b> și verifică după fiecare: o fracțiune de milimetru contează.</li><li>Ia lamelele pe rând, din centru spre margini.</li></ol>
<p class="note">Mai jos este un simulator: lamela La (A4) este dezacordată. Ascult-o, compar-o cu referința și adu acul pe verde cu lovituri de ciocănel.</p>`,
      demo(el) {
        const I = ix('A4'); let cents = 0;
        const needle = h('i'), meter = h('div.kalimba-meter', { role: 'img' }, needle), tine = h('div.kalimba-tunetine'), msg = h('p', { 'aria-live': 'polite' });
        const upd = () => {
          const c = Math.max(-50, Math.min(50, cents));
          needle.style.left = 50 + c + '%'; tine.style.width = 62 - c * 0.3 + '%';
          const a = Math.abs(Math.round(cents));
          msg.innerHTML = a <= 4 ? '<b style="color:#5fc391">Acordată!</b> Abaterea este de doar ' + a + ' cenți.' : 'Lamela sună cu <b>' + a + ' cenți</b> prea ' + (cents < 0 ? 'jos: trebuie scurtată (bate de jos în sus).' : 'sus: trebuie lungită (bate de sus în jos).');
          meter.setAttribute('aria-label', 'Abatere: ' + Math.round(cents) + ' cenți');
        };
        const fresh = () => { cents = (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 26); upd(); };
        const tap = (dir) => { cents += dir * (5 + Math.random() * 7); upd(); ping(I, 0, 0.9, cents); };
        fresh();
        el.append(h('div.stage',
          h('div.row', { style: { justifyContent: 'space-between' } }, h('span.small.muted', 'prea jos'), h('span.small.muted', 'La (A4) = 440 Hz'), h('span.small.muted', 'prea sus')),
          meter, tine, msg,
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => ping(I, 0, 1, cents) }, 'Ciupește lamela'), h('button.btn', { type: 'button', onclick: () => A.tone('A4', { type: 'sine', dur: 1.1, gain: 0.2, attack: 0.02, release: 0.3 }) }, 'Ascultă referința')),
          h('div.row', h('button.btn', { type: 'button', onclick: () => tap(1) }, 'Bate de jos în sus (scurtează)'), h('button.btn', { type: 'button', onclick: () => tap(-1) }, 'Bate de sus în jos (lungește)'), h('button.btn', { type: 'button', onclick: fresh }, 'Altă lamelă dezacordată'))));
      },
    },
    {
      id: 'piesa', title: 'Prima piesă: „Odă bucuriei”', level: 3, minutes: 12,
      html: `<p>Tema „Odei bucuriei” din Simfonia a IX-a de Beethoven merge aproape numai din treaptă în treaptă, așa că degetele mari alternează ca la gamă. O cântăm în octava cu un punct.</p>
<ol><li><b>Fraza 1 și 2</b> (primele opt măsuri) încep la fel; diferă doar ultimele trei note. Învață-le separat cu „Urmează lumina”.</li>
<li><b>Fraza 3</b> are optimi (${n('E5')} ${n('F5')} subliniate) și coboară la ${n('G4')}, pe partea dreaptă, aproape de centru.</li>
<li><b>Fraza 4</b> repetă fraza 2.</li>
<li>Când melodia curge la tempo mic, bifează „cu acorduri” și adaugă un glissando pe Do sau Sol la începutul măsurilor.</li></ol>
<p class="note">Lucrează la 70–80 BPM și urcă tempoul abia când poți cânta toată piesa fără oprire. În tabul „Piese” găsești încă trei melodii.</p>`,
      demo(el) { songWidget(el, [songBy('oda')], { chords: false }); },
    },
  ];

  S.register({
    id: 'kalimba',
    name: 'Kalimba',
    family: 'Percuție',
    tagline: 'Pianul de buzunar: 17 lamele în Do major, ciupite cu degetele mari.',
    intro: 'Kalimba cu 17 lamele, acordată în Do major. Do stă în centru, iar gama urcă alternând stânga și dreapta – înveți harta lamelelor, notația cifrată, acordurile prin glissando și primele piese.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'acorduri', label: 'Acorduri', render: renderChords },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
