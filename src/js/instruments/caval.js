/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul CAVAL (flaut de capăt cu 5 găuri), model didactic în Re.
   Sunet sintetizat: sinus + puține parțiale + suflu (zgomot filtrat pe frecvența notei) + vibrato lent. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'caval';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ================= model didactic ================= */
  // Cele 6 trepte ale scării (Re dorică). holes: 1 = acoperită, de sus (lângă gură) în jos; capătul de jos e deschis.
  const NOTES = [
    { ro: 'Re', en: 'D', m: 62, holes: [1, 1, 1, 1, 1], words: 'toate cele 5 găuri acoperite' },
    { ro: 'Mi', en: 'E', m: 64, holes: [1, 1, 1, 1, 0], words: 'ridici degetul 5 (cel mai de jos)' },
    { ro: 'Fa', en: 'F', m: 65, holes: [1, 1, 1, 0, 0], words: 'acoperi doar 1, 2, 3' },
    { ro: 'Sol', en: 'G', m: 67, holes: [1, 1, 0, 0, 0], words: 'acoperi doar 1 și 2' },
    { ro: 'La', en: 'A', m: 69, holes: [1, 0, 0, 0, 0], words: 'acoperi doar 1' },
    { ro: 'Si', en: 'B', m: 71, holes: [0, 0, 0, 0, 0], words: 'toate găurile deschise' },
  ];
  const midiOf = (i, r) => NOTES[i].m + 12 * r;
  const nm = (i, r) => NOTES[i].ro + ' (' + NOTES[i].en + (4 + r) + ')';
  // Prima gaură deschisă (de sus) hotărăște nota.
  function idxOf(p) { const j = p.indexOf(0); return j < 0 ? 0 : 5 - j; }
  const mdl = (a) => midiOf(a[0], a[1] || 0);

  /* ================= sunet ================= */
  let nbuf = null;
  const live = new Set();
  const cleanups = [];
  function hush() { live.forEach((v) => v.stop()); }
  function leave() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { console.error(e); } } hush(); }
  function onLeave(fn) { if (fn) cleanups.push(fn); S.onLeave(leave); }
  function raf(fn) { let id = 0, on = true; const step = (ts) => { if (!on) return; fn(ts); if (on) id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); const stop = () => { on = false; cancelAnimationFrame(id); }; onLeave(stop); return stop; }

  // Vocea cavalului: parțiale sinus + suflu bandpass centrat pe frecvența notei.
  function voice(m, o = {}) {
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), f = M.freq(m);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const strong = !!o.strong, g = o.gain == null ? 0.2 : o.gain, att = o.attack == null ? 0.07 : o.attack;
    const env = c.createGain(), trem = c.createGain(), toneG = c.createGain(), ng = c.createGain();
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(g, t + att);
    toneG.gain.value = o.ghost ? 0 : 1;
    const parts = [[1, 1], [2, strong ? 0.34 : 0.2], [3, strong ? 0.18 : 0.07], [4, 0.03]];
    const oscs = [];
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = o.vibRate || 4.6;
    const vd = o.vib == null ? 7 : o.vib;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(vd, t + (o.vibDelay == null ? 0.5 : o.vibDelay) + 0.4);
    lfo.connect(lg);
    parts.forEach(([r, a]) => {
      const os = c.createOscillator(), pg = c.createGain();
      os.type = 'sine'; os.frequency.setValueAtTime(f * r, t); pg.gain.value = a;
      os.connect(pg); pg.connect(toneG); lg.connect(os.detune); os.start(t); oscs.push([os, r]);
    });
    lfo.start(t);
    const src = c.createBufferSource(), bp = c.createBiquadFilter();
    src.buffer = nbuf; src.loop = true; bp.type = 'bandpass'; bp.frequency.setValueAtTime(f, t); bp.Q.value = o.ghost ? 5 : 3.2;
    const noiseLevel = (s) => (o.ghost ? 1.5 : s ? 0.62 : 0.34);
    ng.gain.setValueAtTime(noiseLevel(strong), t);
    src.connect(bp); bp.connect(ng); src.start(t, Math.random());
    toneG.connect(trem); ng.connect(trem); trem.connect(env); env.connect(A.out);
    let lfo2 = null;
    if (o.trem) { lfo2 = c.createOscillator(); const tg = c.createGain(); lfo2.frequency.value = 5.4; tg.gain.value = o.trem / 2; lfo2.connect(tg); tg.connect(trem.gain); lfo2.start(t); }
    if (o.chiff) A.noise({ when: t, dur: 0.11, gain: 0.16, filter: 'bandpass', freq: Math.min(f * 2.2, 5000), q: 1.1, attack: 0.004 });
    let cur = m, stopped = false;
    const v = {
      pitch(m2, when, tau) {
        if (stopped) return; const w = Math.max(when || 0, c.currentTime), f2 = M.freq(m2); cur = m2;
        oscs.forEach(([os, r]) => { os.frequency.cancelScheduledValues(w); os.frequency.setTargetAtTime(f2 * r, w, tau || 0.012); });
        bp.frequency.cancelScheduledValues(w); bp.frequency.setTargetAtTime(f2, w, tau || 0.012);
      },
      slide(m2, when, dur) {
        if (stopped) return; const w = Math.max(when || 0, c.currentTime), f1 = M.freq(cur), f2 = M.freq(m2); cur = m2;
        oscs.forEach(([os, r]) => { os.frequency.cancelScheduledValues(w); os.frequency.setValueAtTime(f1 * r, w); os.frequency.exponentialRampToValueAtTime(f2 * r, w + dur); });
        bp.frequency.cancelScheduledValues(w); bp.frequency.setValueAtTime(f1, w); bp.frequency.exponentialRampToValueAtTime(f2, w + dur);
      },
      breath(s) { if (!stopped) ng.gain.setTargetAtTime(noiseLevel(s), c.currentTime, 0.04); },
      mix(tone, noise) { if (stopped) return; toneG.gain.setTargetAtTime(tone, c.currentTime, 0.04); ng.gain.setTargetAtTime(noise, c.currentTime, 0.04); },
      stop(at) {
        if (stopped) return; stopped = true;
        const s = Math.max(at || 0, c.currentTime);
        env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, 0.045);
        const e = s + 0.4;
        try { oscs.forEach(([os]) => os.stop(e)); lfo.stop(e); src.stop(e); if (lfo2) lfo2.stop(e); } catch (x) {}
        setTimeout(() => live.delete(v), Math.max(0, (e - c.currentTime) * 1000) + 50);
      },
    };
    live.add(v); onLeave();
    return v;
  }

  // O notă cu ornament. o: {orn, g (grace midi), to, from, strong, gain, attack}
  function playNote(m, t, dur, o = {}) {
    const b = { when: t, strong: o.strong, gain: o.gain, attack: o.attack };
    let v;
    switch (o.orn) {
      case 'ghost': v = voice(m, Object.assign(b, { ghost: true, attack: 0.12, vib: 0 })); break;
      case 'vib': v = voice(m, Object.assign(b, { vib: 14, vibRate: 5.2, vibDelay: 0.1, trem: 0.4 })); break;
      case 'chiff': v = voice(m, Object.assign(b, { chiff: true, attack: 0.02 })); break;
      case 'grace': v = voice(o.g, Object.assign(b, { attack: 0.025 })); v.pitch(m, t + 0.075, 0.005); break;
      case 'trill': {
        v = voice(m, b); let k = 0;
        for (let x = t + Math.min(0.3, dur * 0.3); x < t + dur - 0.12; x += 0.075, k++) v.pitch(k % 2 ? m : o.to, x, 0.004);
        v.pitch(m, t + dur - 0.12, 0.004); break;
      }
      case 'gliss': v = voice(o.from, b); v.slide(m, t + 0.05, Math.min(0.4, dur * 0.45)); break;
      default: v = voice(m, b);
    }
    v.stop(t + dur);
    return v;
  }
  // Ornament pe nota (i, r) pentru butoane de demonstrație.
  const ORN_LABEL = { grace: 'Apogiatură', trill: 'Trilu', gliss: 'Glissando', vib: 'Vibrato de diafragmă', chiff: 'Atac cu suflu', ghost: 'Sunet fantomă', plain: 'Atac moale' };
  function ornament(kind, i, r) {
    const m = midiOf(i, r), t = A.now() + 0.03;
    const o = { orn: kind === 'plain' ? null : kind };
    o.g = midiOf(Math.min(5, i + 1), i === 5 ? r : r); if (i === 5) o.g = m - 2;
    o.to = i < 5 ? midiOf(i + 1, r) : m - 2;
    o.from = i > 0 ? midiOf(i - 1, r) : m - 2;
    o.strong = r === 1;
    playNote(m, t, kind === 'trill' ? 1.6 : kind === 'ghost' ? 1.8 : kind === 'vib' ? 2.4 : 1.4, o);
  }
  const sample = (i, r) => playNote(midiOf(i, r), A.now() + 0.02, 1.3, { strong: r === 1 });

  /* ================= piese + redare ================= */
  const ev = (i, d, x) => Object.assign({ i, r: 0, d }, x || {});
  const R = (d) => ({ i: -1, r: 0, d });
  const up = (e) => Object.assign({}, e, { r: 1 });
  const ODE = {
    id: 'oda', title: 'Odă bucuriei (adaptare pe ambitus)', kind: 'Temă din domeniul public (Beethoven), adaptată',
    note: 'Melodia e aceeași ca în original, dar mutată pe treptele 1–5 ale scării cavalului (Re–La). Fiindcă scara noastră e dorică/minoră, sună altfel decât în varianta majoră cunoscută; scopul e digitația, nu fidelitatea.',
    bpm: 92, mult: 1,
    events: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2].map((i) => ev(i, 1)).concat([ev(2, 1.5), ev(1, 0.5), ev(1, 2)])
      .concat([2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2].map((i) => ev(i, 1))).concat([ev(1, 1.5), ev(0, 0.5), ev(0, 2, { orn: 'vib' })]),
  };
  const DOINA = {
    id: 'doina', title: 'Motiv în stil de doină (ORIGINAL)', kind: 'Compus pentru lecție, nu e o melodie populară', rubato: true,
    note: 'Motiv ORIGINAL, scris pentru această aplicație, doar ca exemplu de stil: ritm liber (rubato), note lungi cu vibrato, apogiatură, trilu, glissando și salt în registrul II. Nu respectă o melodie tradițională anume. Cântă-l liber, cu respirația ta.',
    events: [ev(4, 2.4, { orn: 'vib' }), ev(5, 0.55), ev(4, 0.45), ev(3, 1.3, { orn: 'grace', g: [4, 0] }), ev(2, 0.55), ev(3, 0.5), ev(2, 1.6, { orn: 'vib' }),
      ev(1, 1.0, { orn: 'gliss', from: [0, 0] }), ev(0, 3.2, { orn: 'vib' }), R(0.7),
      ev(0, 1.6, { r: 1, orn: 'chiff' }), up(ev(1, 0.5)), up(ev(2, 0.5)), up(ev(3, 2.0, { orn: 'vib' })), up(ev(2, 0.5)), up(ev(1, 0.5)),
      up(ev(2, 0.9, { orn: 'trill', to: [3, 1] })), up(ev(0, 1.4)), ev(1, 0.55), ev(0, 3.8, { orn: 'vib' })],
  };
  const HORA = {
    id: 'hora', title: 'Motiv în stil de horă (ORIGINAL)', kind: 'Compus pentru lecție, nu e o melodie populară', bpm: 108, click: true,
    note: 'Motiv ORIGINAL în 2/4, scris pentru exersarea ritmului egal de optimi, cu accent pe prima parte a măsurii. Folosește clickul ca să ții pasul; nu e un cântec tradițional anume.',
    events: [ev(0, 0.5), ev(0, 0.5), ev(2, 0.5), ev(1, 0.5), ev(0, 0.5), ev(2, 0.5), ev(4, 1), ev(3, 0.5), ev(2, 0.5), ev(1, 0.5), ev(2, 0.5), ev(0, 1), R(1),
      ev(4, 0.5), ev(4, 0.5), ev(5, 0.5), ev(4, 0.5), ev(3, 0.5), ev(2, 0.5), ev(3, 1), ev(2, 0.5), ev(1, 0.5), ev(2, 0.5), ev(3, 0.5), ev(0, 2)],
  };
  const SCALE_UP = { id: 's1', bpm: 72, events: [0, 1, 2, 3, 4, 5].map((i) => ev(i, 1)) };
  const SCALE_UP2 = { id: 's2', bpm: 72, events: [0, 1, 2, 3, 4, 5].map((i) => ev(i, 1, { r: 1 })) };
  const SCALE_UD = { id: 's3', bpm: 76, events: [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0].map((i) => ev(i, 1)) };

  let playing = null;
  function stopPiece() { if (playing) { playing.stop(); playing = null; } }
  // Redă o piesă; cb: {step(k), end()}. speed: multiplicator.
  function runPiece(piece, speed, cb) {
    stopPiece();
    const c = A.ctx(); let t = c.currentTime + 0.15; const t0 = t;
    const sec = (x) => (piece.rubato ? x / speed : (x * 60) / (piece.bpm * speed));
    const timers = []; let off = false, totalBeats = 0;
    piece.events.forEach((e, k) => {
      const d = sec(e.d);
      if (e.i >= 0) {
        const o = { orn: e.orn, strong: e.r === 1, attack: piece.rubato ? 0.08 : 0.04 };
        if (e.g) o.g = mdl(e.g); if (e.to) o.to = mdl(e.to); if (e.from) o.from = mdl(e.from);
        if (piece.click && !e.orn && k > 0) o.attack = 0.035;
        playNote(midiOf(e.i, e.r), t, Math.max(0.06, d * (piece.rubato ? 0.97 : 0.9)), o);
      }
      const at = t; timers.push(setTimeout(() => { if (!off && cb && cb.step) cb.step(k); }, Math.max(0, (at - c.currentTime) * 1000)));
      t += d; totalBeats += e.d;
    });
    if (piece.click) {
      for (let b = 0; b < totalBeats - 0.01; b++) A.tone(b % 2 === 0 ? 1568 : 1046, { when: t0 + sec(b), dur: 0.03, type: 'square', gain: 0.07, release: 0.03 });
    }
    timers.push(setTimeout(() => { if (!off) { playing = null; if (cb && cb.end) cb.end(); } }, Math.max(0, (t - c.currentTime) * 1000) + 60));
    const p = { stop() { if (off) return; off = true; timers.forEach(clearTimeout); hush(); if (cb && cb.end) cb.end(); } };
    playing = p; onLeave(stopPiece);
    return p;
  }

  /* ================= stil ================= */
  if (!document.getElementById('caval-style')) {
    const css = `
.caval-wrap{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start;justify-content:center}
.caval-ctl{flex:1 1 260px;min-width:0;display:flex;flex-direction:column;gap:12px}
.caval-svg{display:block;width:var(--w,200px);height:auto;max-width:100%;touch-action:manipulation;flex:none}
@media(max-width:500px){.caval-svg{width:min(var(--w,200px),165px)}}
.caval-tube{fill:#c58f35;stroke:#8a6220;stroke-width:2}
.caval-sheen{fill:#e9be6a;opacity:.55}
.caval-bore{fill:#14201e}
.caval-hole{fill:#0e1715;stroke:#9db0aa;stroke-width:2}
.caval-hole.on{fill:#f3ead7;stroke:#8a6220}
.stage .caval-fn,.stage .caval-txt{fill:#9db0aa}
.caval-hit{fill:transparent;cursor:pointer}
.caval-hit:focus{outline:none}.caval-hit:focus-visible{stroke:#e0a443;stroke-width:3}
.caval-fn{fill:var(--muted);font:700 14px var(--font-body);text-anchor:middle}
.caval-txt{fill:var(--muted);font:12px var(--font-body)}
.caval-air{fill:none;stroke:#e0a443;stroke-width:3;stroke-linecap:round;opacity:0;transition:opacity .1s}
.caval-svg.blow .caval-air{opacity:.9}
.caval-big{font:700 2.4rem var(--font-display);line-height:1.1}
.caval-hold{min-height:64px;font-size:1.05rem;user-select:none;-webkit-user-select:none;touch-action:none;width:100%}
.caval-hold.down{background:#e0a443!important;color:#14201e!important}
.caval-keys{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.caval-keys .btn{min-height:52px;padding:6px 2px;user-select:none;-webkit-user-select:none;touch-action:none;display:flex;flex-direction:column;gap:0;line-height:1.15}
.caval-keys .btn small{font-weight:500;opacity:.7}
.caval-keys .btn.down{background:#e0a443;color:#14201e;border-color:#e0a443}
.caval-orns{display:flex;flex-wrap:wrap;gap:6px}
.caval-gauge{height:10px;border-radius:5px;background:#1d2b28;border:1px solid var(--stage-line);overflow:hidden}
.caval-gauge i{display:block;height:100%;width:0;background:#e0a443;transition:width .08s}
.caval-tbl{border-collapse:collapse;width:100%;font-size:.95rem}
.caval-tbl th,.caval-tbl td{border-bottom:1px solid var(--line);padding:8px 10px 8px 0;text-align:left;vertical-align:middle}
.caval-tbl tr.sel td{background:var(--brass-soft)}
.caval-tbl tbody tr{cursor:pointer}
.caval-md{display:inline-flex;flex-direction:column;gap:3px;vertical-align:middle;margin-right:6px}
.caval-md i{width:13px;height:13px;border-radius:50%;border:2px solid var(--muted);display:block}
.caval-md i.on{background:var(--brass);border-color:var(--brass)}
.caval-seg{display:inline-flex;flex-wrap:wrap;gap:6px}
.caval-strip{display:flex;flex-wrap:wrap;gap:4px}
.caval-strip span{padding:4px 7px;border-radius:7px;border:1px solid var(--line);font-size:.85rem;font-weight:600;min-width:34px;text-align:center;background:var(--surface)}
.caval-strip span.hi{background:var(--brass);color:var(--surface);border-color:var(--brass)}
.caval-strip span.r2{border-bottom:3px solid var(--brass)}
.caval-pace{width:150px;height:150px;border-radius:50%;background:var(--brass-soft);border:3px solid var(--brass);display:grid;place-items:center;margin:0 auto;font-weight:700;text-align:center;transition:transform 0.1s}
.caval-opt{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--surface)}
.stage .caval-opt{background:#1d2b28;border-color:var(--stage-line);color:var(--stage-ink)}
.caval-cmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.caval-timer{font:700 2.2rem var(--font-display)}
.caval-bar{height:14px;border-radius:7px;background:var(--line);overflow:hidden}
.caval-bar i{display:block;height:100%;width:0;background:var(--spruce)}
.caval-bar i.ok{background:var(--good)}
`;
    document.head.append(h('style', { id: 'caval-style' }, css));
  }

  /* ================= elemente comune ================= */
  function svgEl(tag, attrs, ...kids) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    kids.forEach((c) => c && e.append(c));
    return e;
  }
  const HY = [160, 218, 276, 334, 392];
  // Cavalul vertical: gura sus, capătul deschis jos. o: {width, interactive, onToggle(i)}
  function diagram(o = {}) {
    const svg = svgEl('svg', { viewBox: '0 0 200 470', class: 'caval-svg', role: 'img', 'aria-label': 'Caval cu cinci găuri' });
    svg.style.setProperty('--w', (o.width || 200) + 'px');
    svg.append(
      svgEl('path', { class: 'caval-air', d: 'M30 24 Q56 14 80 38' }),
      svgEl('rect', { class: 'caval-tube', x: 72, y: 36, width: 56, height: 410, rx: 6 }),
      svgEl('rect', { class: 'caval-sheen', x: 78, y: 40, width: 7, height: 400, rx: 3 }),
      svgEl('ellipse', { class: 'caval-bore', cx: 100, cy: 446, rx: 24, ry: 6 }),
      svgEl('path', { d: 'M72 36 L128 36 L128 44 Q100 54 72 44 Z', fill: '#e9be6a', stroke: '#8a6220', 'stroke-width': 1.5 }),
      svgEl('text', { class: 'caval-txt', x: 8, y: 30 }, document.createTextNode('buze')),
      svgEl('text', { class: 'caval-txt', x: 100, y: 466, 'text-anchor': 'middle' }, document.createTextNode('capăt deschis')));
    const holes = [], hits = [];
    HY.forEach((y, i) => {
      const hole = svgEl('circle', { class: 'caval-hole', cx: 100, cy: y, r: 17 });
      svg.append(hole, svgEl('text', { class: 'caval-fn', x: 158, y: y + 5 }, document.createTextNode(String(i + 1))));
      holes.push(hole);
      if (o.interactive) {
        const hit = svgEl('circle', { class: 'caval-hit', cx: 100, cy: y, r: 27, tabindex: 0, role: 'button', 'aria-label': 'Gaura ' + (i + 1) });
        hit.addEventListener('pointerdown', (e) => { e.preventDefault(); o.onToggle(i); });
        hit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.onToggle(i); } });
        svg.append(hit); hits.push(hit);
      }
    });
    return {
      el: svg,
      set(p) { holes.forEach((hl, i) => { hl.classList.toggle('on', !!p[i]); if (hits[i]) hits[i].setAttribute('aria-label', 'Gaura ' + (i + 1) + (p[i] ? ', acoperită' : ', deschisă')); }); },
      blow(b) { svg.classList.toggle('blow', !!b); },
    };
  }
  function miniDots(p) { return h('span.caval-md', { 'aria-hidden': 'true' }, p.map((x) => h('i' + (x ? '.on' : '')))); }
  function hold(btn, down, up) {
    let on = false;
    const d = (e) => { if (on) return; on = true; if (e.preventDefault && e.pointerId != null) { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) {} } btn.classList.add('down'); down(e); };
    const u = () => { if (!on) return; on = false; btn.classList.remove('down'); up(); };
    btn.addEventListener('pointerdown', d);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => btn.addEventListener(n, u));
    btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); d(e); } });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); u(); } });
    btn.addEventListener('blur', u);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    onLeave(u);
    return btn;
  }
  const playBtn = (label, fn) => h('button.btn', { type: 'button', onclick: fn }, label);

  /* ================= instrumentul cântabil ================= */
  // o: {orns: bool, keys: bool}
  function player(root, o = {}) {
    let pat = [1, 1, 1, 1, 1], strong = false, vib = false, v = null;
    const cur = () => midiOf(idxOf(pat), strong ? 1 : 0);
    const dia = diagram({ interactive: true, onToggle: (i) => { pat[i] = pat[i] ? 0 : 1; refresh(); if (v) v.pitch(cur(), 0, 0.025); } });
    const big = h('div.caval-big', { 'aria-live': 'polite' }), sub = h('div.muted.small'), gauge = h('div.caval-gauge', h('i'));
    function refresh() {
      dia.set(pat); const i = idxOf(pat);
      big.textContent = NOTES[i].ro + ' (' + NOTES[i].en + (4 + (strong ? 1 : 0)) + ')';
      sub.textContent = (strong ? 'Registrul II, suflu tare' : 'Registrul I, suflu moale') + ' · ' + NOTES[i].words;
      gauge.firstChild.style.width = (v ? (strong ? 92 : 48) : 0) + '%';
      keys.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    }
    function start() {
      if (v) return;
      v = voice(cur(), { strong, vib: vib ? 14 : 7, vibRate: vib ? 5.2 : 4.6, trem: vib ? 0.4 : 0 });
      dia.blow(true); refresh();
    }
    function stop() { if (!v) return; v.stop(); v = null; dia.blow(false); refresh(); }
    onLeave(stop);
    const blowBtn = hold(h('button.btn.primary.caval-hold', { type: 'button', 'aria-label': 'Suflă (ține apăsat)' }, 'Suflă (ține apăsat)'), start, stop);
    const keys = NOTES.map((n, i) => {
      const b = h('button.btn', { type: 'button', 'aria-label': n.ro + ' (' + n.en + ')' }, n.ro, h('small', n.en));
      return hold(b, () => { pat = n.holes.slice(); start(); if (v) v.pitch(cur(), 0, 0.02); refresh(); }, stop);
    });
    const oct = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => setStrong(!strong) }, 'Octava a doua (suflu tare)');
    function setStrong(b) { strong = b; oct.setAttribute('aria-pressed', String(b)); if (v) { v.pitch(cur(), 0, 0.02); v.breath(b); } refresh(); }
    const vibB = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { vib = !vib; vibB.setAttribute('aria-pressed', String(vib)); } }, 'Vibrato de diafragmă');
    const ctl = h('div.caval-ctl', big, sub, gauge, blowBtn,
      h('div.small.muted', 'Note (ține apăsat):'), h('div.caval-keys', keys),
      h('div.row', oct, vibB));
    if (o.orns) {
      ctl.append(h('div.small.muted', 'Ornamente pe nota aleasă:'),
        h('div.caval-orns', ['grace', 'trill', 'gliss', 'chiff', 'ghost', 'vib'].map((k) => playBtn(ORN_LABEL[k], () => ornament(k, idxOf(pat), strong ? 1 : 0)))));
    }
    if (o.keys !== false) {
      ctl.append(h('p.small.muted', 'Tastatură: 1–6 = Re…Si (ține apăsat), Spațiu = suflă pe digitația curentă, O = octava a doua. Atinge găurile din desen ca să le acoperi sau să le deschizi, chiar în timp ce sufli (glissando).'));
      const kd = (e) => {
        const tag = e.target && e.target.tagName; if (/INPUT|SELECT|TEXTAREA/.test(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key >= '1' && e.key <= '6') { if (e.repeat) return; pat = NOTES[+e.key - 1].holes.slice(); start(); if (v) v.pitch(cur(), 0, 0.02); refresh(); e.preventDefault(); }
        else if (e.key === ' ' && tag !== 'BUTTON') { if (!e.repeat) start(); e.preventDefault(); }
        else if ((e.key === 'o' || e.key === 'O') && !e.repeat) setStrong(!strong);
      };
      const ku = (e) => { if ((e.key >= '1' && e.key <= '6') || (e.key === ' ' && e.target.tagName !== 'BUTTON')) stop(); };
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
      onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });
    }
    refresh();
    root.append(h('div.caval-wrap', dia.el, ctl));
  }

  // Vizualizare piesă: bandă de note + digitație evidențiată + play/stop + viteză.
  function pieceView(piece, opts = {}) {
    const dia = diagram({ width: opts.width || 120 }), cur = h('div.caval-big', { style: { fontSize: '1.7rem' } }, '—'), sub = h('div.muted.small', 'Apasă „Redă”.');
    const strip = h('div.caval-strip');
    const spans = piece.events.map((e) => { const s = h('span' + (e.r === 1 ? '.r2' : ''), e.i < 0 ? '·' : NOTES[e.i].ro); strip.append(s); return s; });
    let speed = 1, run = null;
    const sp = h('input', { type: 'range', min: 50, max: 140, value: 100, 'aria-label': 'Viteza', oninput: () => { speed = +sp.value / 100; lab.textContent = sp.value + '%'; } });
    const lab = h('span.num.small', '100%');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (run) { run.stop(); return; } go(); } }, 'Redă');
    function reset() { spans.forEach((s) => s.classList.remove('hi')); }
    function go() {
      reset(); btn.textContent = 'Oprește';
      run = runPiece(piece, speed, {
        step(k) { reset(); spans[k].classList.add('hi'); const e = piece.events[k]; if (e.i < 0) { cur.textContent = 'Pauză'; sub.textContent = 'respiră'; dia.set([1, 1, 1, 1, 1]); dia.blow(false); } else { dia.set(NOTES[e.i].holes); dia.blow(true); cur.textContent = nm(e.i, e.r); sub.textContent = NOTES[e.i].words + (e.r ? ' · suflu tare' : '') + (e.orn ? ' · ' + ORN_LABEL[e.orn].toLowerCase() : ''); } },
        end() { run = null; btn.textContent = 'Redă'; reset(); dia.blow(false); },
      });
    }
    dia.set([1, 1, 1, 1, 1]);
    onLeave(() => { if (run) { run = null; } });
    return h('div.col', { style: { gap: '12px' } },
      h('div.caval-wrap', { style: { justifyContent: 'flex-start' } }, dia.el,
        h('div.caval-ctl', cur, sub, h('div.row', btn, h('label.row.small', 'Viteză ', sp, lab)), strip)));
  }

  /* ================= lecții ================= */
  const stageWrap = (...k) => h('div.stage', ...k);
  const lessons = [
    {
      id: 'ce-este', title: 'Ce este cavalul', level: 1, minutes: 5,
      html: `<p>Cavalul este un <b>flaut de capăt, fără dop</b>: un tub lung (de ordinul a 60 cm la un caval în Re; lungimea variază), de obicei din lemn, deschis la ambele capete, cu <b>cinci găuri pentru degete</b>. Unele variante au și o gaură în plus; aici folosim modelul simplu cu cinci.</p>
<p>Se ține <b>oblic</b> și se suflă <b>peste muchia</b> capătului de sus, ca la un flaut de capăt: jetul de aer se rupe de muchie și pune coloana de aer din tub în vibrație.</p>
<ul><li><b>Fluierul</b> are un dop (canal de aer) care îndreaptă jetul spre muchie; cavalul nu are, așa că tu trebuie să dirijezi aerul cu buzele.</li><li><b>Naiul</b> are mai multe tuburi, închise jos, fiecare cu o singură notă; cavalul are un singur tub deschis, iar notele se schimbă din degete.</li></ul>
<p>Există cavale în multe tonalități. În aplicație folosim un <b>caval în Re</b>: Re este nota cu toate găurile acoperite. Digitațiile sunt un <b>model didactic</b>; la instrumentul tău ele pot diferi, așa că verifică-le cu profesorul sau cu meșterul care l-a făcut. În muzica populară din Balcani cavalul apare mai ales în melodii cântate liber, cu mult ornament.</p>`,
      demo(el) {
        el.append(stageWrap(h('p.muted.small', 'Ascultă cum sună un caval în Re: suflu moale, registrul I, apoi suflu tare, registrul II.'),
          h('div.row', playBtn('Re (D4), registrul I', () => sample(0, 0)), playBtn('Re (D5), registrul II', () => sample(0, 1)), playBtn('Scara în sus și în jos', () => runPiece(SCALE_UD, 1, {})))));
      },
    },
    {
      id: 'tinerea', title: 'Ținerea oblică și poziția buzelor', level: 1, minutes: 6,
      html: `<p>Ține cavalul <b>oblic</b>, în față și ușor într-o parte, cu capătul de sus la buze. Unghiul exact diferă de la om la om; ca reper orientativ, tubul face un unghi de cel mult câteva zeci de grade cu verticala, nu e nici lipit de corp, nici orizontal.</p>
<ul><li>Umerii relaxați, coatele puțin depărtate, spatele drept, pieptul deschis.</li><li>Degetele stau pe găuri cu <b>pulpa</b> (nu vârful), arcuite și relaxate. Mâna de sus acoperă găurile 1–2–3, cea de jos 4–5; mâinile se aleg după obișnuință.</li><li>Buzele sunt apropiate ca pentru un „fu” mic, cu un orificiu îngust și ușor lățit la mijloc, nu un cerc strâns.</li><li>Muchia tubului se sprijină sub buza de jos, aproape de bărbie; buza de sus rămâne liberă să dirijeze aerul.</li></ul>
<p>Joacă-te cu unghiul din desen, apoi alege-ți pozițiile cu oglinda.</p>`,
      demo(el) {
        const g = svgEl('g'), svg = svgEl('svg', { viewBox: '0 0 220 240', style: 'width:220px;max-width:100%;display:block' });
        g.append(svgEl('rect', { x: 100, y: 20, width: 20, height: 190, rx: 5, fill: '#c58f35', stroke: '#8a6220', 'stroke-width': 2 }));
        [90, 115, 140, 165, 190].forEach((y) => g.append(svgEl('circle', { cx: 110, cy: y, r: 5, fill: '#0e1715' })));
        svg.append(svgEl('circle', { cx: 110, cy: 14, r: 6, fill: '#e0a443' }), g);
        const rot = (a) => g.setAttribute('transform', 'rotate(' + a + ' 110 20)');
        const verd = h('div.small'), r = h('input', { type: 'range', min: 0, max: 90, value: 30, 'aria-label': 'Unghiul tubului față de verticală', oninput: upd });
        function upd() { rot(+r.value); verd.textContent = 'Unghi față de verticală: ' + r.value + '° ' + (+r.value < 8 ? '(aproape vertical: aerul nu mai nimerește bine muchia)' : +r.value > 70 ? '(aproape orizontal: obosești brațele)' : '(zonă comodă, orientativă)'); }
        upd();
        el.append(h('div.card', h('div.row', svg, h('div.col', h('label.field', 'Unghiul tubului', r), verd, h('p.muted.small', 'Punctul auriu e gura. Valorile sunt doar repere didactice.')))));
      },
    },
    {
      id: 'primul-sunet', title: 'Primul sunet: muchia tubului', level: 1, minutes: 8,
      html: `<p>Sunetul se naște când jetul de aer lovește <b>muchia</b> capătului de sus. Prima dată e normal să auzi doar suflu.</p>
<ol><li>Fără caval, suflă încet ca să răcorești un deget ținut în fața buzelor, cu buzele ca la „fu”.</li><li>Pune muchia sub buza de jos; buza acoperă o parte din deschiderea tubului (orientativ, între o treime și jumătate), restul rămâne liber.</li><li>Suflă un jet îngust, lent, spre <b>muchia opusă</b>. Mișcă ușor tubul (câțiva milimetri) sau capul până apare un ton.</li><li>Menține tonul cât poți, cu aer egal. Acoperă toate găurile: obții Re.</li></ol>
<div class="note">Dacă auzi doar aer: jetul trece pe lângă muchie sau e prea slab. Dacă sunetul e ascuțit și sare în octava de sus: sufli prea tare pentru registrul I.</div>`,
      demo(el) {
        let v = null;
        const stopv = () => { if (v) { v.stop(); v = null; } };
        const mk = (label, desc, tone, noise, fn) => h('div.caval-opt', h('b', label), h('span.small.muted', desc), hold(h('button.btn.caval-hold', { type: 'button' }, 'Ascultă (ține apăsat)'), () => { v = voice(62, { attack: 0.1 }); v.mix(tone, noise); }, stopv));
        onLeave(stopv);
        el.append(stageWrap(h('p.muted.small', 'Trei sunete posibile pe Re: ce vrei să auzi și ce să eviți.'),
          h('div.caval-cmp', mk('Jet pe lângă muchie', 'Mult aer, aproape niciun ton.', 0.12, 1.6), mk('Jet corect', 'Ton limpede cu puțin suflu în jurul lui.', 1, 0.34), mk('Jet prea gros', 'Zgomot mare peste ton, sunet „murdar”.', 0.9, 1.4))));
      },
    },
    {
      id: 'cinci-gauri', title: 'Cele cinci găuri', level: 1, minutes: 7,
      html: `<p>Găurile se numerotează de sus (lângă gură) în jos: 1, 2, 3, 4, 5. Capătul de jos este mereu deschis. <b>Prima gaură deschisă, numărând de sus, hotărăște nota</b>: cu cât deschizi mai sus, cu atât tubul „sună” mai scurt și nota e mai înaltă.</p>
<ul><li>Toate acoperite: <b>Re</b>, nota de bază a cavalului în Re.</li><li>Ridici degetul 5: Mi; ridici și 4: Fa; și 3: Sol; și 2: La; și 1: Si.</li></ul>
<p>Atinge găurile din desen sau apasă butoanele de note și ține apăsat „Suflă”.</p>`,
      demo(el) { const s = stageWrap(); player(s, { keys: false }); el.append(s); },
    },
    {
      id: 'scara', title: 'Scara în registrul I', level: 1, minutes: 8,
      html: `<p>Ridicând degetele pe rând de jos în sus obții șase note: <b>Re Mi Fa Sol La Si</b>, adică scara de Re cu treapta a șasea mare (mod dorian, cu sunet „minor” ca la Re–Mi–Fa). Intervalele: ton, semiton, ton, ton, ton.</p>
<p>Exersează în ambele sensuri, legat, cu aer egal; schimbă degetele <b>simultan și ferm</b>, ridicând sau punând degetul curat, fără a „târî” gaura (asta face glissando, un ornament, nu un defect, dar la început vrei note curate).</p>
<div class="note">Alte cavale (Mi♭, Fa, Sol…) au aceeași digitație, doar mai sus sau mai jos. Digitațiile exacte depind de instrument.</div>`,
      demo(el) {
        const pv = pieceView(SCALE_UD);
        el.append(h('div.card', h('div.row', playBtn('Doar în sus', () => runPiece(SCALE_UP, 1, {})), playBtn('Sus și jos', () => runPiece(SCALE_UD, 1, {}))), pv));
      },
    },
    {
      id: 'octava', title: 'Octava a doua: aer tare, buze strânse', level: 2, minutes: 8,
      html: `<p>Cu aceleași digitații obții o octavă mai sus dacă sufli <b>mai tare și mai rapid</b>, cu buzele mai strânse și jetul mai îngust și mai ușor îndreptat în jos spre muchie. Registrul II sună mai strălucitor și cere mai mult aer.</p>
<ul><li>Pornește de la Re cu toate găurile acoperite; strânge buzele și crește presiunea până „sare” octava.</li><li>Nu ridica tubul în sus; mai degrabă apropie jetul de muchie.</li><li>Coboară înapoi în registrul I destinzând buzele și slăbind aerul, fără a opri sunetul.</li></ul>`,
      demo(el) {
        const pressure = h('input', { type: 'range', min: 0, max: 100, value: 40, 'aria-label': 'Presiunea aerului' }), lbl = h('div.caval-big', { style: { fontSize: '1.3rem' } }), gauge = h('div.caval-gauge', h('i'));
        let v = null, oct = false;
        const upd = () => {
          const p = +pressure.value, o2 = p >= 62;
          gauge.firstChild.style.width = p + '%';
          const label = p < 18 ? 'Prea puțin aer: sunet slab, ezitant' : o2 ? 'Registrul II (octava a doua), Re (D5)' : 'Registrul I, Re (D4)';
          lbl.textContent = label;
          if (v) { if (o2 !== oct) { oct = o2; v.pitch(62 + (o2 ? 12 : 0), 0, 0.03); } v.breath(o2); v.mix(p < 18 ? 0.35 : 1, p < 18 ? 1.1 : o2 ? 0.62 : 0.34); }
        };
        pressure.oninput = upd; upd();
        const stopv = () => { if (v) { v.stop(); v = null; } };
        onLeave(stopv);
        el.append(stageWrap(h('p.muted.small', 'Ține apăsat „Suflă” și mișcă cursorul: cu presiune mică auzi registrul I, peste un prag sare octava.'), lbl, gauge, h('label.field', 'Presiunea aerului', pressure),
          hold(h('button.btn.primary.caval-hold', { type: 'button' }, 'Suflă (ține apăsat)'), () => { oct = +pressure.value >= 62; v = voice(62 + (oct ? 12 : 0), { strong: oct }); upd(); }, stopv),
          h('p.small.muted', 'Pragul din demonstrație e orientativ; la instrumentul real depinde de tub, de buze și de tine.')));
      },
    },
    {
      id: 'atacul', title: 'Atacul: moale, cu suflu, fantomă', level: 2, minutes: 8,
      html: `<p>Felul în care începi nota îi dă caracter.</p>
<ul><li><b>Atac moale</b>: aerul crește încet, nota apare fără zgomot; bun pentru fraze legate.</li><li><b>Atac cu suflu</b>: un impuls de aer cu zgomot („chiff”) chiar înainte de ton, ca o consoană; punctează începutul unei fraze.</li><li><b>Sunet fantomă</b>: aer fără ton, doar suflu colorat de înălțimea notei, ca un „șoptit” pe digitație.</li></ul>`,
      demo(el) {
        const sel = h('select.input', { 'aria-label': 'Nota' }, NOTES.map((n, i) => h('option', { value: i }, n.ro + ' (' + n.en + ')')));
        el.append(stageWrap(h('label.field', 'Nota', sel), h('div.row', ['plain', 'chiff', 'ghost'].map((k) => playBtn(ORN_LABEL[k], () => ornament(k, +sel.value, 0))))));
      },
    },
    {
      id: 'ornamente', title: 'Ornamente: apogiatură, trilu, glissando, vibrato', level: 2, minutes: 12,
      html: `<p>Ornamentele sunt inima stilului cavalului.</p>
<ul><li><b>Apogiatura</b>: o notă foarte scurtă chiar înaintea notei principale, lovită cu degetul.</li><li><b>Trilul</b>: alternare rapidă între două note vecine, cu un singur deget care „bate” gaura.</li><li><b>Glissando pe găuri</b>: ridici sau cobori degetul lent, acoperind parțial gaura; tonul alunecă.</li><li><b>Vibrato de diafragmă</b>: pulsații lente ale aerului din diafragmă, nu din gât; sunetul „respiră”.</li></ul>
<p>Sunt toate sunete sintetizate; la un instrument real ornamentele variază mult, cu profesorul le vei asculta de la un cântăreț adevărat.</p>`,
      demo(el) { const s = stageWrap(); player(s, { orns: true, keys: false }); el.append(s); },
    },
    {
      id: 'respiratie', title: 'Respirația în fraze lungi', level: 2, minutes: 8,
      html: `<p>Cavalul consumă mult aer, fiindcă o parte din jet trece pe lângă muchie. Planifică respirațiile ca pe niște virgule muzicale.</p>
<ul><li>Inspiră pe lângă colțul gurii, jos, spre abdomen; umerii nu se ridică.</li><li>Expiră lent și egal, ca și cum ai sufla pe o lumânare fără s-o stingi.</li><li>Respiră la pauze, la capăt de frază sau pe o notă scurtă; nu aștepta să rămâi fără aer.</li><li>Exersează „note lungi” cu cronometru în tabul <i>Antrenament</i>.</li></ul>`,
      demo(el) {
        const circ = h('div.caval-pace', 'Pregătit'), txt = h('div.muted.small', { style: { textAlign: 'center' } }, '4 secunde inspiri, 8 secunde expiri lent pe „ssss”.');
        let stop = null, n = 0;
        const btn = h('button.btn.primary', { type: 'button', onclick: () => {
          if (stop) { stop(); stop = null; btn.textContent = 'Pornește exercițiul'; circ.textContent = 'Pregătit'; circ.style.transform = 'scale(1)'; return; }
          const t0 = performance.now(); n = 0; btn.textContent = 'Oprește';
          stop = raf((ts) => {
            const s = ((ts || performance.now()) - t0) / 1000, p = s % 12;
            if (p < 4) { circ.style.transform = 'scale(' + (0.8 + 0.3 * (p / 4)).toFixed(3) + ')'; circ.textContent = 'Inspiră'; }
            else { circ.style.transform = 'scale(' + (1.1 - 0.3 * ((p - 4) / 8)).toFixed(3) + ')'; circ.textContent = 'Expiră'; }
            const c = Math.floor(s / 12) + 1; if (c !== n) { n = c; txt.textContent = 'Ciclul ' + n + ': 4 s inspiri, 8 s expiri.'; }
          });
        } }, 'Pornește exercițiul');
        el.append(h('div.card', circ, txt, h('div.row', { style: { justifyContent: 'center' } }, btn)));
      },
    },
    {
      id: 'doina-hora', title: 'Doină (liber) și horă (ritm)', level: 3, minutes: 10,
      html: `<p>Două moduri de a cânta aceleași note.</p>
<ul><li><b>Doina</b> (ca stil, în muzica populară românească) se cântă <b>liber, rubato</b>: notele lungi se întind, ornamentele sunt dese, nu există un puls fix, iar respirația face frazele.</li><li><b>Hora</b> (ca stil de joc) are <b>puls regulat</b>: cântăm în optimi egale, cu accent pe prima parte, să se poată dansa.</li></ul>
<p>Ascultă cele două motive <b>originale</b> compuse pentru lecție (nu sunt melodii tradiționale anume) și compară cum se simte timpul.</p>`,
      demo(el) { el.append(h('div.caval-cmp', h('div.card', h('h4', 'Doină (liber)'), pieceView(DOINA, { width: 100 })), h('div.card', h('h4', 'Horă (ritm)'), pieceView(HORA, { width: 100 })))); },
    },
    {
      id: 'prima-melodie', title: 'O primă melodie: Odă bucuriei', level: 2, minutes: 10,
      html: `<p>Ca prima piesă folosim tema „Odă bucuriei” (Beethoven, domeniul public), <b>adaptată</b> pe ambitusul cavalului: doar treptele 1–5 (Re–La), deci fără sărituri în registrul II. Fiindcă scara este dorică/minoră, sună altfel decât în versiunea majoră pe care o știi; contează digitația și legatura dintre note.</p>
<p>Cântă încet, notează-ți respirațiile (după fiecare frază de 4 măsuri) și crește viteza treptat.</p>`,
      demo(el) { el.append(h('div.card', pieceView(ODE))); },
    },
  ];

  /* ================= taburi ================= */
  const tabCanta = { id: 'canta', label: 'Cântă', render(el) { const s = stageWrap(h('p.muted.small', 'Caval în Re (model didactic cu 5 găuri). Există cavale în multe tonalități; digitațiile exacte depind de instrument.')); player(s, { orns: true }); el.append(s); } };

  const tabDig = {
    id: 'digitatii', label: 'Digitații',
    render(el) {
      const dia = diagram({ width: 150 }); let sel = 0;
      const rows = NOTES.map((n, i) => {
        const tr = h('tr', { tabindex: 0, onclick: () => pick(i, 0), onkeydown: (e) => { if (e.key === 'Enter') pick(i, 0); } },
          h('td', h('b', n.ro), ' (' + n.en + ')'), h('td', miniDots(n.holes), h('span.small', n.words)),
          h('td', h('button.btn', { type: 'button', onclick: (e) => { e.stopPropagation(); pick(i, 0); } }, n.en + '4')),
          h('td', h('button.btn', { type: 'button', onclick: (e) => { e.stopPropagation(); pick(i, 1); } }, n.en + '5 (tare)')));
        return tr;
      });
      function pick(i, r) { sel = i; rows.forEach((x, k) => x.classList.toggle('sel', k === i)); dia.set(NOTES[i].holes); sample(i, r); }
      dia.set(NOTES[0].holes); rows[0].classList.add('sel');
      el.append(h('div.col',
        h('div.note', 'Model didactic pentru un caval în Re: digitațiile exacte depind de instrument (lungime, poziția și mărimea găurilor). Verifică cu profesorul sau cu meșterul.'),
        h('div.caval-wrap', { style: { justifyContent: 'flex-start' } }, h('div.card', { style: { alignItems: 'center' } }, dia.el, h('span.small.muted', '1–5 de sus în jos; crem = acoperit, negru = deschis')),
          h('div.scroll-x', { style: { flex: '1 1 380px', minWidth: 0 } }, h('table.caval-tbl', h('thead', h('tr', ['Nota', 'Digitația', 'Registrul I', 'Registrul II'].map((t) => h('th', t)))), h('tbody', rows)))),
        h('p.muted.small', 'Registrul II: aceleași digitații, suflu mai tare și buze mai strânse. Prima gaură deschisă (de sus) hotărăște nota; capătul de jos e mereu deschis.')));
    },
  };

  const tabAntr = {
    id: 'antrenament', label: 'Antrenament',
    render(el) {
      const body = h('div.col'), bar = h('div.caval-seg');
      const modes = { dig: ['Digitații', dig], ear: ['Auz', ear], long: ['Note lungi', long] };
      let cur = st.get('mode', 'dig'); if (!modes[cur]) cur = 'dig';
      const btns = Object.keys(modes).map((k) => h('button.btn', { type: 'button', onclick: () => show(k) }, modes[k][0]));
      Object.keys(modes).forEach((k, i) => bar.append(btns[i]));
      function show(k) { cur = k; st.set('mode', k); leave(); btns.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(modes)[i] === k))); body.replaceChildren(); modes[k][1](body); }
      el.append(h('div.col', bar, body)); show(cur);

      function quiz(box, key, title, ask, answerBtns) {
        let ok = 0, tot = 0, streak = 0, best = st.get('best.' + key, 0), q = null, locked = false;
        const score = h('div.small.num'), fb = h('div', { 'aria-live': 'polite', style: { minHeight: '1.4em', fontWeight: 600 } }), area = h('div.col');
        const upd = () => { score.textContent = 'Corecte: ' + ok + ' din ' + tot + ' · serie: ' + streak + ' · cea mai bună serie: ' + best; };
        function next() { locked = false; fb.textContent = ''; fb.className = ''; q = ask(area); upd(); }
        function answer(i) {
          if (locked) return; locked = true; tot++;
          if (i === q.i) { ok++; streak++; if (streak > best) { best = streak; st.set('best.' + key, best); } fb.textContent = 'Corect: ' + nm(q.i, q.r || 0) + '.'; fb.className = 'good'; }
          else { streak = 0; fb.textContent = 'Nu: era ' + nm(q.i, q.r || 0) + ' (' + NOTES[q.i].words + ').'; fb.className = 'bad'; }
          upd(); setTimeout(() => { if (area.isConnected) next(); }, 1300);
        }
        const keys = h('div.caval-keys', NOTES.map((n, i) => h('button.btn', { type: 'button', 'aria-label': n.ro, onclick: () => answer(i) }, n.ro, h('small', n.en))));
        box.append(h('div.card', h('h3', title), area, keys, fb, score)); next();
      }
      function dig(box) {
        quiz(box, 'dig', 'Ce notă dă această digitație?', (area) => {
          const i = Math.floor(Math.random() * 6), d = diagram({ width: 130 }); d.set(NOTES[i].holes);
          area.replaceChildren(h('div.row', { style: { gap: '16px' } }, d.el, h('p.muted.small', 'Crem = degetul acoperă gaura, negru = gaură deschisă. Capătul de jos este deschis. Alege nota din registrul I.')));
          return { i, r: 0 };
        });
      }
      function ear(box) {
        let last = null;
        quiz(box, 'ear', 'Ce notă auzi?', (area) => {
          const i = Math.floor(Math.random() * 6), r = Math.random() < 0.3 ? 1 : 0; last = { i, r };
          area.replaceChildren(h('div.row', playBtn('Ascultă nota', () => sample(last.i, last.r)), h('span.small.muted', 'Uneori nota e în registrul II (mai strălucitor); răspunzi doar cu numele ei.')));
          return { i, r };
        });
      }
      function long(box) {
        let target = st.get('long.target', 8), n = st.get('long.note', 0), v = null, stopRaf = null, t0 = 0;
        const timer = h('div.caval-timer.num', '0,0 s'), bar = h('div.caval-bar', h('i')), msg = h('div', { 'aria-live': 'polite', style: { fontWeight: 600, minHeight: '1.4em' } }), best = h('div.small.muted.num');
        const showBest = () => { best.textContent = 'Cea mai lungă notă ținută (' + NOTES[n].ro + '): ' + (st.get('long.best.' + n, 0)).toFixed(1).replace('.', ',') + ' s'; };
        const nsel = h('select.input', { 'aria-label': 'Nota', onchange: () => { n = +nsel.value; st.set('long.note', n); showBest(); } }, NOTES.map((x, i) => h('option', { value: i, selected: i === n }, x.ro + ' (' + x.en + ')')));
        const tsel = h('select.input', { 'aria-label': 'Ținta', onchange: () => { target = +tsel.value; st.set('long.target', target); } }, [4, 6, 8, 10, 12, 16].map((s) => h('option', { value: s, selected: s === target }, s + ' secunde')));
        const end = () => {
          if (!v) return; v.stop(); v = null; if (stopRaf) { stopRaf(); stopRaf = null; }
          const s = (performance.now() - t0) / 1000, pb = st.get('long.best.' + n, 0);
          if (s > pb) st.set('long.best.' + n, s);
          msg.textContent = s >= target ? 'Ținta atinsă: ' + s.toFixed(1).replace('.', ',') + ' s. Mărește ținta sau încearcă octava de sus!' : 'Ai ținut ' + s.toFixed(1).replace('.', ',') + ' s din ' + target + ' s. Încearcă un aer mai lent și egal.';
          msg.className = s >= target ? 'good' : ''; showBest();
        };
        const btn = hold(h('button.btn.primary.caval-hold', { type: 'button' }, 'Ține apăsat cât sufli'), () => {
          msg.textContent = ''; v = voice(midiOf(n, 0), { attack: 0.1 }); t0 = performance.now();
          stopRaf = raf(() => { const s = (performance.now() - t0) / 1000; timer.textContent = s.toFixed(1).replace('.', ',') + ' s'; const p = Math.min(100, (s / target) * 100); bar.firstChild.style.width = p + '%'; bar.firstChild.classList.toggle('ok', s >= target); });
        }, end);
        onLeave(end); showBest();
        box.append(h('div.card', h('h3', 'Note lungi cu cronometru'), h('p.muted.small', 'Ține nota cât mai egal; sunetul se oprește când ridici degetul de pe buton. Respiră adânc înainte.'),
          h('div.row', h('label.field', 'Nota', nsel), h('label.field', 'Ținta', tsel)), timer, bar, btn, msg, best));
      }
    },
  };

  const tabMel = {
    id: 'melodii', label: 'Melodii',
    render(el) {
      const pieces = [ODE, DOINA, HORA], holder = h('div.card'), bar = h('div.caval-seg');
      const btns = pieces.map((p, i) => h('button.btn', { type: 'button', onclick: () => show(i) }, [ 'Odă bucuriei', 'Stil de doină', 'Stil de horă'][i]));
      btns.forEach((b) => bar.append(b));
      function show(i) {
        leave(); btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
        const p = pieces[i];
        holder.replaceChildren(h('h3', p.title), h('span.chip', p.kind), h('p.muted.small', p.note), pieceView(p, { width: 130 }));
      }
      el.append(h('div.col', bar, holder)); show(0);
    },
  };

  S.register({
    id: ID, name: 'Caval', family: 'Suflători',
    tagline: 'Flaut de capăt cu cinci găuri: aer, buze și ornamente.',
    intro: 'Un tub deschis, ținut oblic, în care sufli peste muchie. Aici înveți pe un caval în Re (model didactic; există cavale în multe tonalități): digitațiile, cele două registre, atacul și ornamentele.',
    lessons, tabs: [tabCanta, tabDig, tabAntr, tabMel],
  });
})();
