/* SPDX-License-Identifier: Apache-2.0 */
/* Flaut traversier (Boehm, în Do) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= stil ================= */
  if (!document.getElementById('traversier-style')) {
    const st = document.createElement('style');
    st.id = 'traversier-style';
    st.textContent = `
.traversier-dia svg{display:block;width:100%;height:auto}
.traversier-dia .tube{fill:currentColor;fill-opacity:.07;stroke:currentColor;stroke-opacity:.4}
.traversier-dia .ln{stroke:currentColor;stroke-opacity:.35;fill:none}
.traversier-dia .k{fill:var(--surface);stroke:currentColor;stroke-width:1.6}
.stage .traversier-dia .k{fill:#14201e}
.traversier-dia .k.on{fill:var(--brass);stroke:var(--brass)}
.stage .traversier-dia .k.on{fill:#e0a443;stroke:#e0a443}
.traversier-dia text{fill:currentColor;font:600 9px var(--font-body);opacity:.8;text-anchor:middle}
.traversier-dia.click .k{cursor:pointer}
.traversier-dia.big{max-width:620px;width:100%}
.traversier-pad{display:flex;flex-wrap:wrap;gap:14px 30px}
.traversier-hand{display:flex;flex-direction:column;gap:6px;min-width:0}
.traversier-hand>div{display:flex;flex-wrap:wrap;gap:6px}
.traversier-keybtn{width:46px;height:46px;border-radius:50%;border:2px solid #9db0aa;background:transparent;color:#e9efe9;font-weight:700;font-size:.8rem;cursor:pointer;touch-action:manipulation;padding:0}
.traversier-keybtn.lever{border-radius:14px}
.traversier-keybtn[aria-pressed="true"]{background:#e0a443;border-color:#e0a443;color:#14201e}
.traversier-big{font:800 2.6rem/1 var(--font-display)}
.traversier-readout{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;min-height:3.2rem}
.traversier-status{min-height:2.8em}
.traversier-blow{min-width:150px;min-height:52px;font-size:1.05rem;touch-action:none;user-select:none;-webkit-user-select:none}
.traversier-notes{display:flex;flex-wrap:wrap;gap:6px}
.traversier-notes .btn{min-width:56px;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;flex-direction:column;align-items:center;line-height:1.15;padding:5px 8px}
.traversier-notes .btn small{font-weight:500;opacity:.65;font-size:.7rem}
.traversier-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:10px}
.traversier-fc{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;text-align:left;cursor:pointer;color:var(--ink);min-width:0}
.traversier-fc:hover{border-color:var(--ink)}
.traversier-fc.play{border-color:var(--brass);background:var(--brass-soft)}
.traversier-fc b{font:800 1.15rem var(--font-display)}
.traversier-fc .code{font-size:.74rem;color:var(--muted);font-variant-numeric:tabular-nums}
.traversier-chips{display:flex;flex-wrap:wrap;gap:5px}
.traversier-chip{min-width:44px;min-height:40px;border-radius:8px;border:1px solid #33443f;background:transparent;color:#e9efe9;font-weight:700;cursor:pointer;padding:2px 6px}
.traversier-chip small{font-weight:500;opacity:.7;font-size:.68rem}
.traversier-chip.long{min-width:64px}
.traversier-chip.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.traversier-chip.bar{margin-left:10px}
.traversier-seg{display:flex;flex-wrap:wrap;gap:6px}
.traversier-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
@media (max-width:800px){.traversier-two{grid-template-columns:minmax(0,1fr)}}
.traversier-score{display:flex;flex-wrap:wrap;gap:8px 20px;font-weight:600}
.traversier-timer{font:800 3rem/1 var(--font-display);font-variant-numeric:tabular-nums}
.traversier-bar{height:10px;border-radius:5px;background:#33443f;overflow:hidden}
.traversier-bar i{display:block;height:100%;width:0;background:#e0a443}
.traversier-breath{width:150px;height:150px;border-radius:50%;border:2px solid #9db0aa;display:grid;place-items:center;margin:4px auto}
.traversier-breath i{display:block;width:30%;height:30%;border-radius:50%;background:#e0a443;transition:width .1s linear,height .1s linear}
.traversier-parts g{cursor:pointer}
.traversier-parts .p{fill:currentColor;fill-opacity:.1;stroke:currentColor;stroke-width:1.4}
.traversier-parts .sel .p{fill:#e0a443;fill-opacity:.55;stroke:#e0a443}
.traversier-parts .d{fill:none;stroke:currentColor;stroke-opacity:.7}
.traversier-check label{display:flex;gap:10px;align-items:flex-start;padding:6px 0;cursor:pointer}
.traversier-check input{width:20px;height:20px;margin-top:2px;accent-color:var(--brass)}
.traversier-opt{min-width:96px}
.stage .btn.traversier-pb[aria-pressed="true"],.stage .btn.traversier-pb.on{background:#c98f2f;border-color:#e0a443;color:#14201e}
`;
    document.head.append(st);
  }

  /* ================= date: digitații =================
     Cod pe 10 caractere: [deget mare: T = clapa Si, B = pârghia Si♭, -][1][2][3][G = Sol♯] | [1][2][3][deget mic: E = Mi♭, S = Do♯ grav, C = Do grav, -] */
  const FING = {
    60: ['T123-|123C'], 61: ['T123-|123S'], 62: ['T123-|123-'], 63: ['T123-|123E'],
    64: ['T123-|12-E'], 65: ['T123-|1--E'], 66: ['T123-|--3E'], 67: ['T123-|---E'],
    68: ['T123G|---E'], 69: ['T12--|---E'], 70: ['T1---|1--E', 'B1---|---E'], 71: ['T1---|---E'],
    72: ['-1---|---E'], 73: ['-----|---E'], 74: ['T-23-|123-'], 75: ['T-23-|123E'],
    86: ['T-23-|---E'], 87: ['T123G|123E'], 88: ['T12--|12-E'], 89: ['T1-3-|1--E'],
    90: ['T1-3-|--3E'], 91: ['-123-|---E'], 92: ['--23G|---E'], 93: ['T-2--|1--E'],
  };
  for (let m = 76; m <= 85; m++) FING[m] = FING[m - 12];
  const REG = { 1: [60, 73], 2: [74, 85], 3: [86, 93] };
  const REG_NAME = { 1: 'aer lent · octava 1', 2: 'aer rapid · octava 2', 3: 'aer foarte rapid · octava 3' };
  const regOf = (m) => (m <= 73 ? 1 : m <= 85 ? 2 : 3);
  const FLAT = { 1: 'Do♯', 3: 'Mi♭', 6: 'Fa♯', 8: 'Sol♯', 10: 'Si♭' };
  const BOTH = { 1: 'Do♯ / Re♭', 3: 'Re♯ / Mi♭', 6: 'Fa♯ / Sol♭', 8: 'Sol♯ / La♭', 10: 'La♯ / Si♭' };
  const INTL = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const oct = (m) => Math.floor(m / 12) - 1;
  const nm = (m) => FLAT[m % 12] || M.ro(m);
  const nmo = (m) => nm(m) + oct(m);
  const intl = (m) => INTL[m % 12] + oct(m);
  const full = (m) => nmo(m) + ' (' + intl(m) + ')';

  const has = (s, k) => {
    switch (k) {
      case 'T': return s[0] === 'T'; case 'B': return s[0] === 'B';
      case 'L1': return s[1] === '1'; case 'L2': return s[2] === '2'; case 'L3': return s[3] === '3'; case 'G': return s[4] === 'G';
      case 'R1': return s[6] === '1'; case 'R2': return s[7] === '2'; case 'R3': return s[8] === '3';
      case 'E': return s[9] === 'E'; case 'S': return s[9] === 'S' || s[9] === 'C'; case 'C': return s[9] === 'C';
    }
    return false;
  };
  function toggle(s, k) {
    const a = s.split('');
    const fl = (i, ch) => { a[i] = a[i] === ch ? '-' : ch; };
    if (k === 'T' || k === 'B') fl(0, k);
    else if (k === 'L1') fl(1, '1'); else if (k === 'L2') fl(2, '2'); else if (k === 'L3') fl(3, '3'); else if (k === 'G') fl(4, 'G');
    else if (k === 'R1') fl(6, '1'); else if (k === 'R2') fl(7, '2'); else if (k === 'R3') fl(8, '3');
    else fl(9, k);
    return a.join('');
  }
  function lookup(s, reg) {
    const order = [reg].concat([1, 2, 3].filter((r) => r !== reg));
    for (const r of order) for (let m = REG[r][0]; m <= REG[r][1]; m++) if (FING[m].includes(s)) return { midi: m, reg: r };
    return null;
  }
  /* Recunoaște digitația. Întoarce {midi, reg, hint} sau null. */
  function recognize(s, reg) {
    let r = lookup(s, reg);
    if (r) return r;
    if (s[0] === 'B') { // pârghia Si♭ poate rămâne apăsată la aproape toate notele
      r = lookup('T' + s.slice(1), reg);
      if (r && r.midi % 12 !== 11 && r.midi !== 90) return r;
      if (r && r.midi % 12 === 11) return null;
    }
    if (s[9] === 'E' || s[9] === '-') {
      const alt = s.slice(0, 9) + (s[9] === 'E' ? '-' : 'E');
      r = lookup(alt, reg) || (s[0] === 'B' ? lookup('T' + alt.slice(1), reg) : null);
      if (r) { r.hint = s[9] === 'E' ? 'fara' : 'cu'; return r; }
    }
    return null;
  }
  function describe(s) {
    const L = [], R = [];
    if (s[0] === 'T') L.push('deget mare'); if (s[0] === 'B') L.push('deget mare pe Si♭');
    '123'.split('').forEach((d, i) => { if (s[1 + i] === d) L.push(d); if (s[6 + i] === d) R.push(d); });
    if (s[4] === 'G') L.push('Sol♯');
    if (s[9] === 'E') R.push('Mi♭'); if (s[9] === 'S') R.push('Do♯ grav'); if (s[9] === 'C') R.push('Do grav');
    return 'St.: ' + (L.join(' ') || '—') + ' · Dr.: ' + (R.join(' ') || '—');
  }

  /* ================= diagramă SVG (din date) ================= */
  function diagram(code, opt) {
    opt = opt || {};
    const on = (k) => (has(code, k) ? ' on' : '');
    const c = (k, x, y, r) => `<circle class="k${on(k)}" data-k="${k}" cx="${x}" cy="${y}" r="${r}"/>`;
    const e = (k, x, y, rx, ry) => `<ellipse class="k${on(k)}" data-k="${k}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
    const r = (k, x, y, w, hh) => `<rect class="k${on(k)}" data-k="${k}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="4"/>`;
    const lab = opt.labels;
    const t = (x, y, s) => (lab ? `<text x="${x}" y="${y}">${s}</text>` : '');
    const svg = `<svg viewBox="0 ${lab ? 0 : 14} 330 ${lab ? 98 : 70}" role="img" aria-label="${opt.aria || 'Digitație: ' + describe(code)}">
<rect class="tube" x="5" y="30" width="320" height="14" rx="7"/>
<path class="ln" d="M150 27V47M258 27V47M34 44V63M60 44V62M146 44V58M270 44V57"/>
${t(86, 10, 'mâna stângă')}${t(210, 10, 'mâna dreaptă')}
${c('L1', 52, 37, 12)}${c('L2', 86, 37, 12)}${c('L3', 120, 37, 12)}
${c('R1', 176, 37, 12)}${c('R2', 210, 37, 12)}${c('R3', 244, 37, 12)}
${e('B', 34, 70, 9, 7)}${e('T', 60, 70, 13, 8)}${e('G', 146, 65, 10, 6.5)}
${e('E', 270, 65, 11, 7)}${r('S', 272, 28, 17, 18)}${r('C', 294, 28, 19, 18)}
${t(52, 22, '1')}${t(86, 22, '2')}${t(120, 22, '3')}${t(176, 22, '1')}${t(210, 22, '2')}${t(244, 22, '3')}
${t(280, 22, 'Do♯')}${t(304, 22, 'Do')}
${t(30, 90, 'Si♭')}${t(62, 90, 'Si')}${t(100, 90, '(deget mare)')}${t(150, 84, 'Sol♯')}${t(270, 84, 'Mi♭')}
</svg>`;
    const el = h('div.traversier-dia' + (opt.big ? '.big' : '') + (opt.onKey ? '.click' : ''), { html: svg });
    if (opt.onKey) el.addEventListener('click', (ev) => { const k = ev.target.getAttribute && ev.target.getAttribute('data-k'); if (k) opt.onKey(k); });
    el.set = (s) => { code = s; el.querySelectorAll('.k').forEach((n) => n.classList.toggle('on', has(s, n.getAttribute('data-k')))); el.querySelector('svg').setAttribute('aria-label', 'Digitație: ' + describe(s)); };
    return el;
  }

  /* ================= sunet: sinus + câteva parțiale + suflu ================= */
  let nbuf = null; const waves = {};
  function wave(i) {
    const c = A.ctx();
    if (!waves[i]) { const p = [[1, 0.42, 0.16, 0.07, 0.03], [1, 0.22, 0.07, 0.02], [1, 0.1, 0.02]][i]; const re = new Float32Array(p.length + 1), im = new Float32Array(p.length + 1); p.forEach((a, k) => (im[k + 1] = a)); waves[i] = c.createPeriodicWave(re, im); }
    return waves[i];
  }
  function flute(midi, o) {
    o = o || {};
    const c = A.ctx(), now = c.currentTime, t = Math.max(o.when || 0, now);
    const f = typeof midi === 'number' && midi < 128 ? M.freq(midi) : midi;
    const mm = 69 + 12 * Math.log2(f / 440);
    const peak = o.gain == null ? 0.2 : o.gain;
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const out = c.createGain(); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(peak, t + (o.attack || 0.05));
    const osc = c.createOscillator(); osc.setPeriodicWave(wave(mm < 72 ? 0 : mm < 86 ? 1 : 2)); osc.frequency.setValueAtTime(f, t);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5;
    lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + 0.3); lg.gain.linearRampToValueAtTime(o.vib == null ? 7 : o.vib, t + 0.75);
    lfo.connect(lg); lg.connect(osc.detune);
    const ns = c.createBufferSource(); ns.buffer = nbuf; ns.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(Math.min(f * 2, 6000), t); bp.Q.value = 1.4;
    const ng = c.createGain(); ng.gain.setValueAtTime(o.breath == null ? 0.9 : o.breath * 4, t); ng.gain.setTargetAtTime(o.breath == null ? 0.2 : o.breath, t + 0.02, 0.05);
    ns.connect(bp); bp.connect(ng); ng.connect(out); osc.connect(out); out.connect(A.out);
    osc.start(t); lfo.start(t); ns.start(t, Math.random());
    (o.slur || []).forEach((p) => { const ff = M.freq(p[0]); osc.frequency.setTargetAtTime(ff, t + p[1], 0.012); bp.frequency.setTargetAtTime(Math.min(ff * 2, 6000), t + p[1], 0.012); });
    let done = false;
    const end = (s) => { [osc, lfo, ns].forEach((n) => { try { n.stop(s); } catch (e) {} }); };
    const v = {
      stop(at) { if (done) return; done = true; const s = Math.max(at || c.currentTime, t + 0.03); out.gain.cancelScheduledValues(s); out.gain.setTargetAtTime(0, s, 0.035); end(s + 0.3); },
      kill() { done = true; const s = c.currentTime; out.gain.cancelScheduledValues(s); out.gain.setTargetAtTime(0, s, 0.02); end(s + 0.15); },
      setMidi(m) { const ff = M.freq(m), s = c.currentTime; osc.frequency.setTargetAtTime(ff, s, 0.012); bp.frequency.setTargetAtTime(Math.min(ff * 2, 6000), s, 0.012); },
    };
    if (o.dur != null) v.stop(t + o.dur);
    return v;
  }

  /* ================= utilitare UI ================= */
  // ține apăsat: start la pointerdown / Space / Enter, stop la eliberare
  function hold(btn, start, stop) {
    let down = false;
    const go = (e) => { if (down) return; down = true; btn.classList.add('on'); start(e); };
    const end = () => { if (!down) return; down = false; btn.classList.remove('on'); stop(); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (err) {} go(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((n) => btn.addEventListener(n, end));
    btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(e); } });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') end(); });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    return end;
  }
  const stage = (...k) => h('div.stage', ...k);

  // carduri de digitație: apasă ca să asculți
  function fingerCards(el, midis, opt) {
    opt = opt || {};
    const box = h('div.traversier-cards');
    let v = null, tm = 0;
    const off = () => { if (v) v.kill(); v = null; clearTimeout(tm); box.querySelectorAll('.play').forEach((n) => n.classList.remove('play')); };
    midis.forEach((item) => {
      const m = typeof item === 'number' ? item : item[0], code = typeof item === 'number' ? FING[m][0] : item[1], extra = typeof item === 'number' ? '' : item[2] || '';
      const card = h('button.traversier-fc', { type: 'button', 'aria-label': 'Ascultă ' + full(m), onclick: () => { off(); S.onLeave(off); v = flute(m, { dur: 1.1 }); card.classList.add('play'); tm = setTimeout(off, 1300); } },
        h('span', h('b', (opt.both && BOTH[m % 12]) || nm(m)), h('span.muted.small', ' ' + intl(m))),
        diagram(code), h('span.code', describe(code)), extra && h('span.small.muted', extra));
      box.append(card);
    });
    el.append(box);
    return box;
  }

  // pad de clape apăsabile (diagramă + butoane mari)
  function pad(initial, onChange) {
    let code = initial;
    const dia = diagram(code, { labels: true, big: true, onKey: (k) => press(k) });
    const btns = {};
    const mk = (k, label, aria, lever) => (btns[k] = h('button.traversier-keybtn' + (lever ? '.lever' : ''), { type: 'button', 'aria-pressed': 'false', 'aria-label': aria, onclick: () => press(k) }, label));
    const el = h('div.col', dia, h('div.traversier-pad',
      h('div.traversier-hand', h('span.small.muted', 'Mâna stângă'), h('div', mk('B', 'Si♭', 'Deget mare stâng pe pârghia Si♭', 1), mk('T', 'Si', 'Deget mare stâng pe clapa Si', 1), mk('L1', '1', 'Degetul 1 stâng'), mk('L2', '2', 'Degetul 2 stâng'), mk('L3', '3', 'Degetul 3 stâng'), mk('G', 'Sol♯', 'Deget mic stâng pe clapa Sol♯', 1))),
      h('div.traversier-hand', h('span.small.muted', 'Mâna dreaptă'), h('div', mk('R1', '1', 'Degetul 1 drept'), mk('R2', '2', 'Degetul 2 drept'), mk('R3', '3', 'Degetul 3 drept'), mk('E', 'Mi♭', 'Deget mic drept pe clapa Mi♭', 1), mk('S', 'Do♯', 'Deget mic drept pe clapa Do♯ grav', 1), mk('C', 'Do', 'Deget mic drept pe clapa Do grav', 1)))));
    function paint() { dia.set(code); for (const k in btns) btns[k].setAttribute('aria-pressed', String(k === 'S' ? code[9] === 'S' : has(code, k))); }
    function press(k) { code = toggle(code, k); paint(); onChange && onChange(code); }
    paint();
    return { el, get: () => code, set(s) { code = s; paint(); } };
  }

  // redare pas cu pas a unei melodii; song = {title, bpm, notes: [[midi|null, bătăi], ...], about}
  function player(el, song) {
    let idx = 0, timers = [], voices = [], playing = false, bpm = song.bpm;
    const notes = song.notes;
    const dia = diagram(FING[notes[0][0]][0], { labels: true, big: true });
    const big = h('span.traversier-big'), sub = h('span.muted');
    const chips = h('div.traversier-chips');
    let beat = 0;
    notes.forEach((n, i) => {
      const bar = song.meter && i > 0 && Math.abs(beat / song.meter - Math.round(beat / song.meter)) < 1e-6;
      beat += n[1];
      chips.append(h('button.traversier-chip' + (n[1] >= 2 ? '.long' : '') + (bar ? '.bar' : ''), { type: 'button', 'aria-label': n[0] == null ? 'pauză' : full(n[0]), onclick: () => { stop(); show(i); sound(i); } }, n[0] == null ? '𝄽' : [nm(n[0]), h('small', oct(n[0]))]));
    });
    function show(i) {
      idx = i; const m = notes[i][0];
      [...chips.children].forEach((c, k) => c.classList.toggle('cur', k === i));
      if (m != null) { dia.set(FING[m][0]); big.textContent = nmo(m); sub.textContent = intl(m) + ' · ' + describe(FING[m][0]); }
    }
    function sound(i) { const m = notes[i][0]; if (m != null) { voices.push(flute(m, { dur: Math.min(1.2, notes[i][1] * 60 / bpm * 0.9) })); S.onLeave(stop); } }
    function stop() { timers.forEach(clearTimeout); timers = []; voices.forEach((v) => v.kill()); voices = []; playing = false; playBtn.textContent = 'Redă'; playBtn.setAttribute('aria-pressed', 'false'); }
    function play() {
      stop(); playing = true; playBtn.textContent = 'Oprește'; playBtn.setAttribute('aria-pressed', 'true'); S.onLeave(stop);
      const start = idx >= notes.length - 1 ? 0 : idx, spb = 60 / bpm, t0 = A.now() + 0.12; let t = 0;
      for (let i = start; i < notes.length; i++) {
        const n = notes[i], at = t;
        if (n[0] != null) voices.push(flute(n[0], { when: t0 + at, dur: n[1] * spb * 0.9 }));
        timers.push(setTimeout(() => show(i), (at + 0.12) * 1000));
        t += n[1] * spb;
      }
      timers.push(setTimeout(() => { stop(); }, (t + 0.3) * 1000));
    }
    const playBtn = h('button.btn.primary.traversier-pb', { type: 'button', 'aria-pressed': 'false', onclick: () => (playing ? stop() : play()) }, 'Redă');
    const tl = h('span.num.small', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; tl.textContent = bpm + ' BPM'; if (playing) stop(); } });
    el.append(stage(
      song.title && h('h3', song.title), song.about && h('p.muted.small', song.about),
      h('div.traversier-readout', big, sub), dia, chips,
      h('div.row', playBtn,
        h('button.btn', { type: 'button', onclick: () => { stop(); show(Math.max(0, idx - 1)); sound(idx); } }, '← Pas'),
        h('button.btn', { type: 'button', onclick: () => { stop(); show(Math.min(notes.length - 1, idx + 1)); sound(idx); } }, 'Pas →'),
        h('button.btn', { type: 'button', onclick: () => { stop(); show(0); } }, 'De la început'), range, tl)));
    show(0);
  }

  /* ================= melodii (domeniu public) ================= */
  const G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, D4 = 62, F4 = 65, Bb4 = 70;
  const SONGS = {
    buns: { title: 'Chifle calde (Hot Cross Buns) — cântec tradițional englez', bpm: 84, meter: 4, about: 'Doar Si, La și Sol. Fiecare notă începe cu „tu”.',
      notes: [[B4, 1], [A4, 1], [G4, 2], [B4, 1], [A4, 1], [G4, 2], [G4, .5], [G4, .5], [G4, .5], [G4, .5], [A4, .5], [A4, .5], [A4, .5], [A4, .5], [B4, 1], [A4, 1], [G4, 2]] },
    lune: { title: 'Au clair de la lune — cântec tradițional francez (prima frază)', bpm: 88, meter: 4, about: 'Sol, La, Si în pătrimi și doimi.',
      notes: [[G4, 1], [G4, 1], [G4, 1], [A4, 1], [B4, 2], [A4, 2], [G4, 1], [B4, 1], [A4, 1], [A4, 1], [G4, 4]] },
    ioane: { title: 'Frate Ioane (Frère Jacques) — canon tradițional francez', bpm: 96, meter: 4, about: 'Sol major fără Fa♯: de la Re4 la Mi5. Atenție la Do5 (doar degetul 1) și la Re5 (fără degetul 1).',
      notes: [[G4, 1], [A4, 1], [B4, 1], [G4, 1], [G4, 1], [A4, 1], [B4, 1], [G4, 1], [B4, 1], [C5, 1], [D5, 2], [B4, 1], [C5, 1], [D5, 2],
        [D5, .5], [E5, .5], [D5, .5], [C5, .5], [B4, 1], [G4, 1], [D5, .5], [E5, .5], [D5, .5], [C5, .5], [B4, 1], [G4, 1], [G4, 1], [D4, 1], [G4, 2], [G4, 1], [D4, 1], [G4, 2]] },
    oda: { title: 'Odă bucuriei — Ludwig van Beethoven (Simfonia a IX-a, 1824)', bpm: 100, meter: 4, about: 'În Sol major. Schimbarea Do5 ↔ Re5 mișcă aproape toate degetele: exerseaz-o separat, lent.',
      notes: [[B4, 1], [B4, 1], [C5, 1], [D5, 1], [D5, 1], [C5, 1], [B4, 1], [A4, 1], [G4, 1], [G4, 1], [A4, 1], [B4, 1], [B4, 1.5], [A4, .5], [A4, 2],
        [B4, 1], [B4, 1], [C5, 1], [D5, 1], [D5, 1], [C5, 1], [B4, 1], [A4, 1], [G4, 1], [G4, 1], [A4, 1], [B4, 1], [A4, 1.5], [G4, .5], [G4, 2],
        [A4, 1], [A4, 1], [B4, 1], [G4, 1], [A4, 1], [B4, .5], [C5, .5], [B4, 1], [G4, 1], [A4, 1], [B4, .5], [C5, .5], [B4, 1], [A4, 1], [G4, 1], [A4, 1], [D4, 2],
        [B4, 1], [B4, 1], [C5, 1], [D5, 1], [D5, 1], [C5, 1], [B4, 1], [A4, 1], [G4, 1], [G4, 1], [A4, 1], [B4, 1], [A4, 1.5], [G4, .5], [G4, 2]] },
    maman: { title: 'Ah! vous dirai-je, maman — melodie franceză din sec. XVIII („Twinkle, Twinkle”)', bpm: 96, meter: 4, about: 'În Fa major: folosește Si♭ (deget mare + 1 stâng + 1 drept) și Re5.',
      notes: (() => { const a = [[F4, 1], [F4, 1], [C5, 1], [C5, 1], [D5, 1], [D5, 1], [C5, 2], [Bb4, 1], [Bb4, 1], [A4, 1], [A4, 1], [G4, 1], [G4, 1], [F4, 2]], b = [[C5, 1], [C5, 1], [Bb4, 1], [Bb4, 1], [A4, 1], [A4, 1], [G4, 2]]; return a.concat(b, b, a); })() },
  };
  const scale = (arr, title, about) => ({ title, about, bpm: 72, notes: arr.concat(arr.slice(0, -1).reverse()).map((m, i, all) => [m, i === all.length - 1 || i === arr.length - 1 ? 2 : 1]) });

  /* ================= lecții ================= */
  const lessons = [
    {
      id: 'parti', title: 'Părțile flautului și montarea', level: 1, minutes: 8,
      html: `<p>Flautul traversier modern (sistemul Boehm, 1847) este un tub de aproximativ 67 cm, acordat în Do: nota scrisă este nota care se aude (instrument <b>netranspozitor</b>). Întinderea lui este de trei octave, de la Do4 la Do7. Stă în cutie desfăcut în trei părți.</p>
<ul><li><b>Capul</b> – are placa pentru buze cu orificiul de suflat (ambușura). La capăt se află coroana și, în interior, un dop care fixează acordajul: <b>nu răsuci coroana</b>.</li>
<li><b>Corpul</b> – partea lungă, cu majoritatea clapelor.</li>
<li><b>Piciorul</b> – partea scurtă, cu clapele pentru degetul mic drept: Mi♭, Do♯ și Do grav.</li></ul>
<p><b>Montarea, pas cu pas</b></p>
<ol><li>Ține corpul de porțiunea netedă de sus, unde nu sunt clape. Nu strânge niciodată mecanismul în palmă.</li>
<li>Introdu capul cu o mișcare ușoară de răsucire. Orificiul de suflat se aliniază cu șirul principal de clape.</li>
<li>Ține piciorul de capătul fără clape și răsucește-l pe corp. Tija piciorului vine cam în dreptul centrului ultimei clape a corpului, ca degetul mic drept să ajungă lejer la clapa Mi♭.</li>
<li>Dacă îmbinările merg greu, șterge-le cu o cârpă curată. Nu le unge cu nimic.</li></ol>
<p class="note">Pentru acordaj, capul se trage de obicei 3–5 mm în afară. Tras mai mult – sunetul coboară; împins – urcă.</p>`,
      demo(el) {
        const info = {
          cap: ['Capul', 'Placa pentru buze cu orificiul de suflat; coroana și dopul de acordaj în capătul închis. Aici se naște sunetul: aerul se despică pe marginea opusă a orificiului.'],
          corp: ['Corpul', 'Clapele pentru degetul mare și degetele 1, 2, 3 ale mâinii stângi, clapa Sol♯ (degetul mic stâng) și clapele 1, 2, 3 ale mâinii drepte. Mai are două clape mici de tril, folosite mai târziu.'],
          picior: ['Piciorul', 'Clapa Mi♭ (apăsată la aproape toate notele), plus clapele Do♯ și Do grav, toate pentru degetul mic drept.'],
        };
        const txt = h('p'), ttl = h('h3');
        const svg = h('div.traversier-parts.traversier-dia.big', { html: `<svg viewBox="0 0 330 56" role="img" aria-label="Flautul desfăcut în cap, corp și picior">
<g data-p="cap"><rect class="p" x="4" y="20" width="104" height="16" rx="8"/><ellipse class="d" cx="62" cy="28" rx="15" ry="10"/><ellipse class="d" cx="62" cy="28" rx="5" ry="3.5"/><path class="d" d="M14 20V36"/><text x="56" y="52">cap</text></g>
<g data-p="corp"><rect class="p" x="114" y="20" width="140" height="16" rx="4"/>${[128, 146, 164, 190, 208, 226, 242].map((x) => `<circle class="d" cx="${x}" cy="28" r="6.5"/>`).join('')}<text x="184" y="52">corp</text></g>
<g data-p="picior"><rect class="p" x="260" y="20" width="66" height="16" rx="4"/><ellipse class="d" cx="276" cy="28" rx="8" ry="6"/><rect class="d" x="290" y="22" width="12" height="12" rx="3"/><rect class="d" x="306" y="22" width="13" height="12" rx="3"/><text x="293" y="52">picior</text></g></svg>` });
        const btns = {};
        const pick = (k) => { ttl.textContent = info[k][0]; txt.textContent = info[k][1]; svg.querySelectorAll('g').forEach((g) => g.classList.toggle('sel', g.getAttribute('data-p') === k)); for (const b in btns) btns[b].setAttribute('aria-pressed', String(b === k)); };
        svg.addEventListener('click', (e) => { const g = e.target.closest('g'); if (g) pick(g.getAttribute('data-p')); });
        el.append(stage(h('p.muted.small', 'Atinge o parte a flautului ca să vezi ce face.'), svg,
          h('div.row', Object.keys(info).map((k) => (btns[k] = h('button.btn', { type: 'button', onclick: () => pick(k) }, info[k][0])))), ttl, txt));
        pick('cap');
      },
    },
    {
      id: 'ingrijire', title: 'Îngrijirea instrumentului', level: 1, minutes: 5,
      html: `<p>Un flaut bine îngrijit sună ușor; unul cu tampoane umede sau lovite pierde aer și nu mai „răspunde”, oricât de bine ai sufla.</p>
<ul><li><b>După fiecare cântat</b>: trece o cârpă subțire (bumbac sau mătase) prin urechea bețișorului de curățat, înfășoar-o pe el și usucă interiorul fiecărei părți.</li>
<li>Șterge exteriorul de amprente cu o lavetă din microfibră. Fără soluții de lustruit argintul: ajung în mecanism și pe tampoane.</li>
<li>Nu lăsa flautul pe scaun, pe pat sau pe pupitru. Ori e în mână, ori pe un suport, ori în cutie.</li>
<li>Nu păstra cârpa umedă în cutie, peste flaut.</li>
<li>Ferește-l de calorifer, soare și mașina încinsă: tampoanele și dopul din cap se deformează.</li>
<li>O clapă lipicioasă se curăță cu o foiță subțire de hârtie pusă sub tampon: apeși ușor clapa și ridici, fără să tragi foița cu clapa închisă.</li>
<li>Nu îndoi și nu „regla” singur clapele. O revizie la un reparator, cam o dată pe an, ajunge.</li></ul>
<p class="note">Bețișorul de curățat are un semn la un capăt: introdus în cap, semnul trebuie să apară în mijlocul orificiului de suflat. Dacă nu e centrat, dopul s-a mișcat – arată-l profesorului sau reparatorului.</p>`,
      demo(el) {
        const items = ['Am uscat interiorul capului, corpului și piciorului', 'Am șters amprentele de pe exterior', 'Am pus părțile în cutie fără să apăs pe clape', 'Cârpa umedă stă în afara cutiei'];
        const out = h('p.small.muted', 'Bifează rutina de după studiu.');
        const box = h('div.card.traversier-check', h('h3', 'Rutina de 2 minute'), items.map((t) => h('label', h('input', { type: 'checkbox', onchange: () => { const n = box.querySelectorAll('input:checked').length; out.textContent = n === items.length ? 'Gata – flautul e pregătit pentru data viitoare.' : n + ' din ' + items.length + ' pași'; out.className = 'small ' + (n === items.length ? 'good' : 'muted'); } }), h('span', t))), out);
        el.append(box);
      },
    },
    {
      id: 'primul-sunet', title: 'Primul sunet: doar capul flautului', level: 1, minutes: 10,
      html: `<p>Primele zile se lucrează numai cu capul flautului. Sunetul se formează ca atunci când sufli peste gura unei sticle: aerul nu intră în tub, ci trece <b>peste</b> orificiu și se despică pe marginea opusă.</p>
<ol><li>Așază placa în adâncitura de sub buza de jos. Buza de jos acoperă cam un sfert până la o treime din orificiu.</li>
<li>Buzele sunt moi, cu colțurile liniștite (nu zâmbi întins). Rostește „<b>pu</b>”: se deschide o fantă mică, ovală, în mijlocul buzelor.</li>
<li>Trimite un fir de aer subțire și constant spre marginea opusă a orificiului. Uită-te în oglindă: aburul de pe placă trebuie să formeze un triunghi mic, centrat.</li>
<li>Dacă auzi doar aer: rotește puțin capul spre tine sau în afară, micșorează fanta, coboară ori ridică firul de aer cu buza de jos și maxilarul. Schimbă câte un singur lucru.</li></ol>
<p><b>Trei sunete pe cap</b></p>
<ul><li>Capătul <b>deschis</b>: un sunet apropiat de La5.</li>
<li>Capătul <b>astupat cu palma dreaptă</b>: cu aer lent, cam o octavă mai jos (aproape de La4).</li>
<li>Astupat, cu aer mai rapid și fantă mai mică: sunetul sare mult mai sus. Este primul tău exercițiu de „octavă” – aceeași poziție, altă viteză a aerului.</li></ul>
<p class="note">Dacă amețești, oprește-te și respiră normal un minut. E semn că folosești mult aer cu fanta prea mare; trece repede.</p>`,
      demo(el) {
        let v = null; const off = () => { if (v) v.stop(); v = null; };
        const mk = (label, sub, f) => { const b = h('button.btn.traversier-blow', { type: 'button' }, h('div', label), h('div.small.muted', sub)); hold(b, () => { S.onLeave(off); v = flute(f, { breath: 0.3, vib: 3 }); }, off); return b; };
        el.append(stage(h('h3', 'Cum ar trebui să sune'), h('p.muted.small', 'Ține apăsat și compară cu sunetul tău. Înălțimea exactă diferă puțin de la un flaut la altul.'),
          h('div.row', mk('Capăt deschis', '≈ La5', M.freq(81)), mk('Astupat, aer lent', '≈ La4', M.freq(69)), mk('Astupat, aer rapid', 'sare în sus', M.freq(88) * 0.98))));
      },
    },
    {
      id: 'postura', title: 'Postura și echilibrul în trei puncte', level: 1, minutes: 8,
      html: `<p>Flautul nu se ține strâns, ci se <b>echilibrează</b> în trei puncte. Dacă ele sunt bune, poți ridica toate degetele (ca la Do♯) fără ca instrumentul să se rostogolească.</p>
<ol><li><b>Bărbia / buza de jos</b> – placa se sprijină ușor sub buză.</li>
<li><b>Baza degetului arătător stâng</b> – tubul se reazemă pe falanga de lângă palmă, iar încheietura stângă stă sub flaut. Acest punct împinge ușor flautul spre bărbie.</li>
<li><b>Vârful degetului mare drept</b> – sub tub, cam sub degetele 1–2 ale mâinii drepte; împinge ușor în față.</li></ol>
<p>Degetul mic drept pe clapa Mi♭ adaugă stabilitate, dar nu ține el flautul.</p>
<ul><li>Stai drept, cu umerii lăsați. Întoarce corpul puțin spre dreapta față de pupitru și capul spre stânga, ca brațele să nu fie trase în spate.</li>
<li>Flautul poate coborî ușor spre dreapta; linia buzelor rămâne paralelă cu el.</li>
<li>Degetele sunt rotunjite, ca și cum ai ține o minge mică, și rămân aproape de clape când se ridică.</li>
<li>Încheieturile nu se frâng; coatele stau departe de corp, fără să fie ridicate.</li></ul>
<p><b>Unde stă fiecare deget</b>: mâna stângă – degetul mare pe clapa Si (lângă ea este pârghia Si♭), degetele 1, 2, 3 pe clapele lor, degetul mic deasupra clapei Sol♯. Mâna dreaptă – degetele 1, 2, 3 pe clape, degetul mic pe Mi♭.</p>`,
      demo(el) {
        el.append(h('div.card', h('h3', 'Harta degetelor'), h('p.small.muted', 'Schema folosită în toată aplicația: capul flautului este în stânga, piciorul în dreapta. Clapele pline sunt cele apăsate. Aici: poziția de bază, cu toate degetele așezate (nota Mi♭4).'),
          diagram('T123-|123E', { labels: true, big: true })));
      },
    },
    {
      id: 'si-la-sol', title: 'Primele note: Si, La, Sol', level: 1, minutes: 12,
      html: `<p>Montează tot flautul. Primele trei note folosesc numai mâna stângă; mâna dreaptă doar sprijină, cu degetul mare sub tub și <b>degetul mic pe clapa Mi♭</b>.</p>
<table><tr><th>Nota</th><th>Mâna stângă</th><th>Mâna dreaptă</th></tr>
<tr><td>Si4 (B4)</td><td>deget mare + 1</td><td>Mi♭</td></tr>
<tr><td>La4 (A4)</td><td>deget mare + 1, 2</td><td>Mi♭</td></tr>
<tr><td>Sol4 (G4)</td><td>deget mare + 1, 2, 3</td><td>Mi♭</td></tr></table>
<p>Pe portativ, în cheia Sol: Sol4 stă pe linia a doua, La4 în spațiul al doilea, Si4 pe linia a treia.</p>
<ul><li>Cântă fiecare notă lung, 4 timpi, cu aer cald și constant.</li>
<li>Treci de la Si la La și la Sol adăugând câte un deget, fără să oprești aerul.</li>
<li>Degetele apasă clapele ușor, cu perna degetului pe mijlocul clapei.</li></ul>`,
      demo(el) {
        fingerCards(el, [71, 69, 67]);
        player(el, SONGS.buns);
        player(el, SONGS.lune);
      },
    },
    {
      id: 'limba', title: 'Atacul cu limba', level: 1, minutes: 8,
      html: `<p>Notele nu încep cu un „hu” din gât, ci cu limba. Vârful limbii atinge scurt gingia din spatele dinților de sus și se retrage, ca la silaba „<b>tu</b>” (sau „du” pentru un început mai moale). Limba doar eliberează aerul; aerul face sunetul.</p>
<ul><li><b>Detașat</b>: fiecare notă primește un „tu”, iar aerul curge neîntrerupt între ele: tu–tu–tu–tu.</li>
<li><b>Legato</b>: doar prima notă are „tu”; celelalte se schimbă numai din degete. În partitură apare un arc deasupra notelor.</li>
<li><b>Staccato</b>: note scurte, cu punct deasupra. Tot limba le pornește; oprirea o face aerul, nu limba înfiptă între buze.</li></ul>
<p class="note">Exersează întâi fără flaut: „tu-tu-tu-tu” pe un singur expir, simțind aerul în palmă ca un jet continuu, nu ca patru pufăituri.</p>`,
      demo(el) {
        let vs = [];
        const off = () => { vs.forEach((v) => v.kill()); vs = []; };
        const seq = [67, 69, 71, 69, 67], spb = 0.5;
        const run = (kind) => {
          off(); S.onLeave(off); const t0 = A.now() + 0.08;
          if (kind === 'legato') vs.push(flute(seq[0], { when: t0, dur: seq.length * spb + 0.3, slur: seq.slice(1).map((m, i) => [m, (i + 1) * spb]) }));
          else seq.forEach((m, i) => vs.push(flute(m, { when: t0 + i * spb, dur: kind === 'staccato' ? 0.14 : i === seq.length - 1 ? 0.8 : spb * 0.88 })));
        };
        const metro = S.metronome({ bpm: 72, steps: 8, stepsPerBeat: 2, onSchedule: (step, time) => { if (mode === 8 || step % 2 === 0) { const v = flute(67, { when: time, dur: mode === 8 ? 0.3 : 0.62, gain: 0.17 }); vs.push(v); if (vs.length > 24) vs.shift(); } }, onStop: () => { off(); mb.textContent = 'Pornește exercițiul'; mb.setAttribute('aria-pressed', 'false'); } });
        let mode = 4;
        const mb = h('button.btn.primary.traversier-pb', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (metro.toggle()) { mb.textContent = 'Oprește'; mb.setAttribute('aria-pressed', 'true'); } } }, 'Pornește exercițiul');
        const sel = h('select', { onchange: () => { mode = +sel.value; } }, h('option', { value: 4 }, 'pătrimi: tu – tu – tu – tu'), h('option', { value: 8 }, 'optimi: tu-tu tu-tu tu-tu tu-tu'));
        const bl = h('span.num', '72 BPM');
        const br = h('input', { type: 'range', min: 50, max: 120, value: 72, 'aria-label': 'Tempo', oninput: () => { metro.bpm = +br.value; bl.textContent = br.value + ' BPM'; } });
        el.append(stage(h('h3', 'Ascultă diferența'), h('p.muted.small', 'Aceleași note, Sol–La–Si–La–Sol, în trei feluri.'),
          h('div.row', h('button.btn', { type: 'button', onclick: () => run('detasat') }, 'Detașat (tu-tu-tu)'), h('button.btn', { type: 'button', onclick: () => run('legato') }, 'Legato (un singur tu)'), h('button.btn', { type: 'button', onclick: () => run('staccato') }, 'Staccato')),
          h('h3', 'Cântă odată cu flautul'), h('p.muted.small', 'Sol4 repetat cu metronom. Cântă împreună cu el, apoi schimbă nota: La, Si.'),
          h('div.row', mb, h('label.field', 'Ritm', sel), br, bl)));
      },
    },
    {
      id: 'fa-mi-re', title: 'Fa, Mi, Re: intră mâna dreaptă', level: 1, minutes: 12,
      html: `<p>De la Sol în jos, mâna stângă rămâne complet apăsată (deget mare + 1, 2, 3), iar mâna dreaptă adaugă pe rând câte un deget.</p>
<table><tr><th>Nota</th><th>Mâna dreaptă</th><th>Degetul mic drept</th></tr>
<tr><td>Fa4 (F4)</td><td>1</td><td>pe Mi♭</td></tr>
<tr><td>Mi4 (E4)</td><td>1, 2</td><td>pe Mi♭</td></tr>
<tr><td>Re4 (D4)</td><td>1, 2, 3</td><td><b>ridicat</b></td></tr></table>
<p><b>Re este excepția</b>: la Re4 degetul mic se ridică de pe clapa Mi♭. Dacă îl uiți apăsat, cânți Mi♭/Re♯.</p>
<ul><li>Notele grave cer aer <b>mai lent și mai cald</b>, cu fanta buzelor ceva mai mare și jetul îndreptat puțin mai în jos. Dacă Re sare la octavă, sufli prea repede.</li>
<li>Dacă Fa, Mi sau Re nu ies deloc, de obicei un deget al mâinii stângi nu acoperă bine clapa.</li>
<li>Exercițiu: Sol–Fa–Sol, Sol–Fa–Mi–Fa–Sol, apoi toată coborârea Si–La–Sol–Fa–Mi–Re, legato și detașat.</li></ul>`,
      demo(el) {
        fingerCards(el, [65, 64, 62]);
        player(el, { title: 'Coborâre și urcare: Si – Re – Si', bpm: 76, meter: 4, about: 'Urmărește cum se adaugă degetele unul câte unul și cum se ridică degetul mic la Re.', notes: [[71, 1], [69, 1], [67, 1], [65, 1], [64, 1], [62, 1], [62, 2], [62, 1], [64, 1], [65, 1], [67, 1], [69, 1], [71, 1], [71, 2]] });
      },
    },
    {
      id: 'do-dodiez', title: 'Do, Do♯ și Re din octava a doua', level: 2, minutes: 12,
      html: `<p>Deasupra lui Si urmează notele cu cele mai puține degete. Aici se vede dacă echilibrul în trei puncte funcționează.</p>
<table><tr><th>Nota</th><th>Mâna stângă</th><th>Mâna dreaptă</th></tr>
<tr><td>Do5 (C5)</td><td>doar degetul 1 (degetul mare ridicat)</td><td>Mi♭</td></tr>
<tr><td>Do♯5 (C♯5)</td><td>nimic</td><td>Mi♭</td></tr>
<tr><td>Re5 (D5)</td><td>deget mare + 2, 3 (<b>fără</b> degetul 1)</td><td>1, 2, 3, fără Mi♭</td></tr></table>
<ul><li><b>Si → Do</b>: se ridică numai degetul mare stâng. Nu-l îndepărta: stă la un centimetru de clapă.</li>
<li><b>Do♯5</b> are tubul aproape complet deschis: sună ușor subțire și tinde să fie prea sus. Suflă cald, cu jetul puțin mai în jos, și ascultă.</li>
<li><b>Do → Re</b> este cea mai mare schimbare de până acum: degetul 1 se ridică, iar aproape toate celelalte coboară în același moment. Lucreaz-o rar, în oglindă.</li>
<li>La Re5 și Mi♭5 degetul 1 stâng ridicat deschide un orificiu care ajută nota să vorbească curat în octava a doua.</li></ul>
<p class="note">Nu „prinde” flautul cu mâna dreaptă când ridici degetele stângi. Sprijinul rămâne: bărbie, baza arătătorului stâng, degetul mare drept.</p>`,
      demo(el) {
        fingerCards(el, [71, 72, 73, 74]);
        player(el, { title: 'Si – Do – Re și înapoi', bpm: 72, meter: 4, notes: [[71, 1], [72, 1], [71, 1], [72, 1], [74, 2], [72, 2], [71, 1], [72, 1], [73, 1], [74, 1], [73, 1], [72, 1], [71, 2]], about: 'Include și Do♯5, cu toate degetele ridicate în afară de Mi♭.' });
      },
    },
    {
      id: 'octava-2', title: 'Octava a doua: direcția și viteza aerului', level: 2, minutes: 12,
      html: `<p>De la Mi5 la Do♯6 digitațiile sunt <b>exact aceleași</b> ca o octavă mai jos (Mi4–Do♯5). Flautul nu are clapă de octavă: registrul îl alegi din buze și din aer.</p>
<ul><li><b>Viteza</b>: aerul trebuie să fie mai rapid. Nu sufla mai mult, ci micșorează fanta buzelor – ca atunci când strângi capătul unui furtun și jetul devine mai iute.</li>
<li><b>Direcția</b>: împinge puțin buzele (mai ales pe cea de jos) și maxilarul înainte; jetul devine mai orizontal, mai „peste” orificiu. Pentru notele grave jetul coboară mai mult în orificiu.</li>
<li><b>Sprijinul</b>: abdomenul susține aerul; gâtul și umerii rămân relaxați.</li></ul>
<p>Greșeli frecvente: să sufli doar mai tare (sunet strident și prea sus), să strângi buzele până dispare fanta, să rotești flautul spre tine (sunet înfundat și prea jos).</p>
<p><b>Exercițiu de bază</b>: cântă Sol4 lung, apoi – fără limbă și fără să schimbi degetele – împinge buzele înainte și accelerează aerul până sare la Sol5. Coboară înapoi la fel de lin. Repetă pe La, Si, Fa, Mi.</p>`,
      demo(el) {
        const opts = [64, 65, 67, 69, 71];
        let base = 67, v = null, hi = false;
        const dia = diagram(FING[base][0], { labels: true, big: true });
        const big = h('span.traversier-big', nmo(base)), sub = h('span.muted', 'aer lent, jet mai în jos');
        const range = h('input', { type: 'range', min: 0, max: 100, value: 20, 'aria-label': 'Viteza aerului', style: { flex: '1 1 180px' }, oninput: upd });
        function upd() { hi = +range.value >= 50; const m = base + (hi ? 12 : 0); big.textContent = nmo(m); sub.textContent = hi ? 'aer rapid, buzele înainte, fantă mică' : 'aer lent, jet mai în jos'; if (v) v.setMidi(m); }
        const off = () => { if (v) v.stop(); v = null; };
        const blow = h('button.btn.primary.traversier-pb.traversier-blow', { type: 'button' }, 'Suflă (ține apăsat)');
        hold(blow, () => { S.onLeave(off); v = flute(base + (hi ? 12 : 0)); }, off);
        const seg = h('div.traversier-seg', opts.map((m) => h('button.btn', { type: 'button', 'aria-pressed': String(m === base), onclick: (e) => { base = m; [...seg.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); dia.set(FING[m][0]); upd(); } }, nm(m))));
        const auto = h('button.btn', { type: 'button', onclick: () => { off(); S.onLeave(off); v = flute(base, { dur: 3.2, slur: [[base + 12, 1.2], [base, 2.2]] }); const x = v; setTimeout(() => { if (v === x) v = null; }, 3300); } }, 'Ascultă saltul');
        el.append(stage(h('h3', 'Aceeași digitație, două octave'), h('div.traversier-readout', big, sub), dia, h('div.row', h('span.small.muted', 'Digitația:'), seg),
          h('label.field', 'Viteza aerului (trage în timp ce sufli)', h('div.row', h('span.small', 'lent'), range, h('span.small', 'rapid'))), h('div.row', blow, auto)));
      },
    },
    {
      id: 'respiratia', title: 'Respirația și susținerea aerului', level: 2, minutes: 8,
      html: `<p>Flautul consumă mult aer: o parte se pierde peste orificiu. De aceea respirația se învață la fel de atent ca digitațiile.</p>
<ul><li><b>Inspiră jos</b>: pe gură, repede și fără zgomot, lăsând abdomenul și coastele de jos să se lărgească. Umerii nu urcă.</li>
<li><b>Expiră controlat</b>: abdomenul împinge constant, ca și cum ai sufla lung într-o lumânare fără s-o stingi. Sunetul nu trebuie să scadă spre final.</li>
<li><b>Respiră la sfârșit de frază</b>, nu când rămâi fără aer. În partitură, locul de respirație se notează cu o virgulă deasupra portativului.</li>
<li>Scurtează puțin nota dinaintea respirației, nu pe cea de după: următoarea frază începe la timp.</li></ul>
<p><b>Exercițiu fără flaut</b>: inspiră 4 timpi, expiră pe „sss” 8 timpi; apoi 4/12 și 2/12. Urmează cercul de mai jos.</p>
<p><b>Cu flautul</b>: note lungi pe Si, La, Sol – câte un expir întreg pe fiecare, cu sunet egal de la început până la sfârșit. Găsești un cronometru pentru ele în tabul „Antrenament”.</p>`,
      demo(el) {
        let iv = 0, t0 = 0, inh = 4, exh = 8;
        const dot = h('i'), label = h('h3', 'Inspiră 4 · expiră 8'), count = h('span.traversier-big', '–');
        const stop = () => { clearInterval(iv); iv = 0; btn.textContent = 'Pornește'; btn.setAttribute('aria-pressed', 'false'); dot.style.width = dot.style.height = '30%'; count.textContent = '–'; label.textContent = 'Inspiră ' + inh + ' · expiră ' + exh; };
        const tick = () => { const t = ((performance.now() - t0) / 1000) % (inh + exh); const inn = t < inh; const p = inn ? t / inh : 1 - (t - inh) / exh; const s = 30 + p * 70; dot.style.width = dot.style.height = s + '%'; label.textContent = inn ? 'Inspiră' : 'Expiră pe „sss”'; count.textContent = String(Math.floor(inn ? t : t - inh) + 1); };
        const btn = h('button.btn.primary.traversier-pb', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (iv) return stop(); t0 = performance.now(); iv = setInterval(tick, 100); S.onLeave(stop); btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); tick(); } }, 'Pornește');
        const sel = h('select', { onchange: () => { const p = sel.value.split('/'); inh = +p[0]; exh = +p[1]; if (iv) t0 = performance.now(); else stop(); } }, ['4/8', '4/12', '2/12', '2/16'].map((x) => h('option', { value: x }, 'inspiră ' + x.split('/')[0] + ' s, expiră ' + x.split('/')[1] + ' s')));
        el.append(stage(h('div.traversier-breath', dot), h('div.row', { style: { justifyContent: 'center' } }, label, count), h('div.row', { style: { justifyContent: 'center' } }, btn, h('label.field', 'Tipar', sel))));
      },
    },
    {
      id: 'gama-fa', title: 'Si♭ și gama Fa major', level: 2, minutes: 12,
      html: `<p>Fa major are un singur bemol la armură: <b>Si♭</b>. Notele gamei: Fa – Sol – La – Si♭ – Do – Re – Mi – Fa.</p>
<p><b>Două digitații pentru Si♭4</b></p>
<ul><li><b>Cu degetul 1 drept</b>: deget mare + 1 la stânga, 1 la dreapta, Mi♭. Este digitația de bază: funcționează oriunde.</li>
<li><b>Cu pârghia Si♭ a degetului mare</b>: degetul mare stâng alunecă pe pârghia de lângă clapa Si, plus degetul 1 stâng și Mi♭. Comodă în tonalitățile cu bemoli, fiindcă degetul mare poate rămâne acolo la aproape toate notele. Dezavantaj: cât stă pe pârghie nu poți cânta Si natural.</li></ul>
<p>Drumul prin gamă: Fa4, Sol4, La4, Si♭4, apoi Do5 (doar degetul 1), Re5 (fără degetul 1, fără Mi♭), Mi5 și Fa5 – aceleași digitații ca Mi4 și Fa4, cu aer mai rapid.</p>
<p class="note">Locul dificil: La – Si♭ – Do. La Si♭ se ridică degetul 2 stâng și coboară degetul 1 drept în același timp; la Do se ridică degetul mare stâng și degetul 1 drept.</p>`,
      demo(el) {
        fingerCards(el, [[70, FING[70][0], 'de bază'], [70, FING[70][1], 'cu pârghia degetului mare']]);
        player(el, scale([65, 67, 69, 70, 72, 74, 76, 77], 'Gama Fa major, o octavă', 'Fa4 – Fa5, urcare și coborâre. Mărește tempoul abia când schimbările sunt curate.'));
      },
    },
    {
      id: 'gama-sol', title: 'Fa♯ și gama Sol major', level: 2, minutes: 12,
      html: `<p>Sol major are un diez la armură: <b>Fa♯</b>. Notele gamei: Sol – La – Si – Do – Re – Mi – Fa♯ – Sol.</p>
<p><b>Fa♯</b> se cântă cu <b>degetul 3 drept</b> (inelarul): mâna stângă completă, la dreapta doar degetul 3, plus Mi♭. Digitația e aceeași pentru Fa♯4 și Fa♯5.</p>
<ul><li>Nu confunda: Fa natural = degetul 1 drept; Fa♯ = degetul 3 drept. Folosirea degetului 2 pentru Fa♯ este o digitație specială pentru pasaje rapide, nu cea de bază.</li>
<li><b>Mi → Fa♯</b>: degetele 1 și 2 drepte se ridică, iar 3 coboară. Exersează Mi–Fa♯–Mi–Fa♯ lent.</li>
<li>Partea de sus a gamei (Re5, Mi5, Fa♯5, Sol5) e în octava a doua: aer mai rapid, buzele puțin înainte. Sol5 are digitația lui Sol4.</li></ul>
<p>Cântă gama întâi legato, câte patru note pe o respirație, apoi detașat. După aceea, arpegiul: Sol4 – Si4 – Re5 – Sol5.</p>`,
      demo(el) {
        fingerCards(el, [66, 78, 79]);
        player(el, scale([67, 69, 71, 72, 74, 76, 78, 79], 'Gama Sol major, o octavă', 'Sol4 – Sol5. Atenție la Do5 → Re5 și la Mi5 → Fa♯5.'));
        player(el, { title: 'Arpegiul Sol major', bpm: 66, meter: 4, notes: [[67, 1], [71, 1], [74, 1], [79, 1], [74, 1], [71, 1], [67, 2]] });
      },
    },
    {
      id: 'piesa', title: 'Prima piesă: Odă bucuriei', level: 2, minutes: 15,
      html: `<p>Tema din finalul Simfoniei a IX-a de Beethoven (1824) merge aproape numai treaptă cu treaptă și folosește notele pe care le știi: Sol4, La4, Si4, Do5, Re5 și un Re4 grav. O cântăm în Sol major, în măsura de 4/4.</p>
<p><b>Cum o înveți</b></p>
<ol><li>Parcurge melodia cu butonul „Pas →” și formează fiecare digitație pe flaut, fără să sufli.</li>
<li>Cântă primele patru măsuri lent (60–70 BPM), cu „tu” pe fiecare notă.</li>
<li>Izolează locurile grele: Do5 ↔ Re5 și saltul La4 – Re4 de la sfârșitul rândului al treilea (aer mai lent și mai cald pentru Re grav, degetul mic ridicat).</li>
<li>Respiră după fiecare patru măsuri – la doimile de la sfârșit de rând.</li>
<li>Leagă rândurile și urcă tempoul treptat spre 100 BPM.</li></ol>
<p class="note">Nota cu punct (pătrime cu punct + optime) de la sfârșitul rândurilor: numără „unu-și-doi-<b>și</b>”, optimea vine pe ultimul „și”.</p>`,
      demo(el) { player(el, SONGS.oda); },
    },
    {
      id: 'ton', title: 'Sunet frumos: note lungi, armonice, intonație', level: 3, minutes: 15,
      html: `<p>La flaut, calitatea sunetului se construiește zilnic, în primele minute de studiu.</p>
<ul><li><b>Note lungi</b>: pornește de la Si4 și coboară cromatic, legând fiecare notă de următoarea (Si–La♯, La♯–La…). Păstrează aceeași culoare a sunetului la nota de jos.</li>
<li><b>Armonice</b>: cu digitația lui Do4 (toate clapele închise), doar din buze și viteza aerului, poți scoate pe rând Do4, Do5, Sol5, Do6, Mi6, Sol6. Exercițiul învață buzele exact mișcarea necesară pentru registrele de sus.</li>
<li><b>Dinamica și intonația</b>: când cânți mai tare, sunetul tinde să urce; mai încet, să coboare. Corectezi din direcția jetului: mai în jos când crești, mai peste orificiu când scazi. Nu roti flautul din mâini.</li>
<li><b>Note de supravegheat</b>: Do♯5 și Do♯6 tind să fie sus; notele grave cântate încet tind să fie jos. Verifică-te cu un acordor sau cu un sunet de referință.</li>
<li><b>Vibrato</b>: vine din pulsații ale aerului, nu din mișcarea buzelor sau a flautului. Se adaugă abia când sunetul drept este stabil.</li></ul>`,
      demo(el) {
        const hs = [[60, 'fundamentala'], [72, 'armonicul 2'], [79, 'armonicul 3'], [84, 'armonicul 4'], [88, 'armonicul 5'], [91, 'armonicul 6']];
        let v = null; const off = () => { if (v) v.stop(); v = null; };
        const row = h('div.traversier-notes', hs.map((x) => { const b = h('button.btn', { type: 'button' }, h('span', nmo(x[0])), h('small', x[1])); hold(b, () => { S.onLeave(off); v = flute(x[0], { vib: 3 }); }, off); return b; }));
        el.append(stage(h('h3', 'Seria armonicelor pe digitația lui Do4'), h('p.muted.small', 'Degetele nu se mișcă: se schimbă doar aerul. Ține apăsat ca să auzi ținta fiecărui armonic.'), diagram(FING[60][0], { labels: true, big: true }), row));
      },
    },
    {
      id: 'octava-3', title: 'Începutul octavei a treia: Re6 – La6', level: 3, minutes: 15,
      html: `<p>De la Re6 în sus, digitațiile nu mai repetă octavele de jos: fiecare notă are o combinație proprie, care deschide orificii de „aerisire” pentru armonicul potrivit.</p>
<ul><li>Aerul e și mai rapid, dar <b>nu mai mult</b>: fanta buzelor devine foarte mică, iar jetul aproape orizontal.</li>
<li>Gâtul rămâne deschis, ca la un căscat. Dacă strângi buzele și gâtul, sunetul devine ascuțit și prea sus.</li>
<li>Învață câte o notă nouă pornind de la octava de dedesubt: Re5 → Re6, Mi5 → Mi6.</li>
<li><b>Mi6</b> și <b>Fa♯6</b> pornesc mai greu pe multe flaute: atacă-le clar, cu aer bine susținut.</li></ul>
<p>Mai jos sunt digitațiile standard Re6 – La6. Notele de deasupra (până la Do7) folosesc și clapele de tril și se învață cu un profesor.</p>`,
      demo(el) {
        fingerCards(el, [86, 87, 88, 89, 90, 91, 92, 93], { both: true });
        player(el, { title: 'Arpegiul Sol major pe două octave', bpm: 66, meter: 4, notes: [[67, 1], [71, 1], [74, 1], [79, 1], [83, 1], [86, 1], [91, 2], [86, 1], [83, 1], [79, 1], [74, 1], [71, 1], [67, 2]], about: 'Sol4 – Sol6. Ultimele două note de sus (Re6, Sol6) au digitații proprii.' });
      },
    },
  ];

  /* ================= tab: Cântă ================= */
  function renderPlay(el) {
    let reg = 1, v = null, sounding = null, cont = false, blowing = false;
    const big = h('span.traversier-big', '—'), sub = h('span.muted'), status = h('p.small.traversier-status', { 'aria-live': 'polite' });
    const p = pad(FING[67][0], () => refresh());
    const off = () => { if (v) v.stop(); v = null; sounding = null; };
    function setSound(m) {
      if (m == null) return off();
      if (v && sounding != null && regOf(sounding) === regOf(m)) { v.setMidi(m); sounding = m; return; }
      off(); S.onLeave(off); v = flute(m); sounding = m;
    }
    function refresh() {
      const r = recognize(p.get(), reg);
      if (!r) { big.textContent = '—'; sub.textContent = ''; status.textContent = 'Digitație nestandard: nu corespunde unei note din tabel. Schimbă o clapă sau apasă pe un buton de notă.'; if (cont || blowing) off(); paintNotes(null); return; }
      if (r.reg !== reg) { reg = r.reg; paintReg(); status.textContent = 'Această digitație aparține registrului „' + REG_NAME[reg] + '” – am comutat viteza aerului.'; }
      else if (r.hint === 'cu') status.textContent = 'Sună ' + nmo(r.midi) + ', dar apasă și clapa Mi♭ cu degetul mic drept: nota e mai stabilă și mai curată.';
      else if (r.hint === 'fara') status.textContent = 'Sună ' + nmo(r.midi) + ', dar la această notă degetul mic drept se ridică de pe Mi♭.';
      else status.textContent = 'Digitație corectă pentru ' + full(r.midi) + '.';
      big.textContent = nmo(r.midi); sub.textContent = intl(r.midi) + ' · ' + REG_NAME[r.reg];
      paintNotes(r.midi);
      if (cont || blowing) setSound(r.midi);
    }
    // registru
    const regBtns = [1, 2, 3].map((r) => h('button.btn', { type: 'button', onclick: () => { reg = r; paintReg(); refresh(); } }, h('span', ['Aer lent', 'Aer rapid', 'Aer foarte rapid'][r - 1]), h('span.small.muted', ' · octava ' + r)));
    const notesBox = h('div.traversier-notes');
    const KEYS = 'awsedftgyhujko';
    let noteBtns = [];
    function paintReg() {
      regBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === reg)));
      notesBox.replaceChildren(); noteBtns = [];
      for (let m = REG[reg][0]; m <= REG[reg][1]; m++) {
        const b = h('button.btn', { type: 'button', 'data-m': m, 'aria-label': full(m) }, h('span', nmo(m)), h('small', (KEYS[m - REG[reg][0]] || '').toUpperCase()));
        hold(b, () => { p.set(FING[m][0]); blowing = true; refresh(); }, () => { blowing = false; if (!cont) off(); });
        noteBtns.push(b); notesBox.append(b);
      }
    }
    function paintNotes(m) { noteBtns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.m === m))); }
    const blow = h('button.btn.primary.traversier-pb.traversier-blow', { type: 'button' }, 'Suflă (ține apăsat)');
    hold(blow, () => { blowing = true; refresh(); }, () => { blowing = false; if (!cont) off(); });
    const contBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { cont = !cont; contBtn.setAttribute('aria-pressed', String(cont)); if (cont) refresh(); else off(); } }, 'Suflu continuu');
    // tastatură
    const downKeys = new Set();
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName) && e.key === ' ') return;
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === '1' || k === '2' || k === '3') { reg = +k; paintReg(); refresh(); return; }
      if (k === ' ') { e.preventDefault(); downKeys.add(k); blowing = true; refresh(); return; }
      const i = KEYS.indexOf(k); if (i < 0 || k.length !== 1) return;
      const m = REG[reg][0] + i; if (m > REG[reg][1]) return;
      downKeys.add(k); p.set(FING[m][0]); blowing = true; refresh();
    };
    const ku = (e) => { const k = e.key.toLowerCase(); if (downKeys.delete(k) && !downKeys.size) { blowing = false; if (!cont) off(); } };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); off(); });

    el.append(stage(
      h('div.traversier-readout', big, sub), status, p.el,
      h('div.col', h('span.small.muted', 'Viteza aerului (registrul)'), h('div.traversier-seg', regBtns)),
      h('div.row', blow, contBtn),
      h('div.col', h('span.small.muted', 'Sau apasă direct o notă: clapele se așază singure, iar sunetul ține cât apeși.'), notesBox)),
    h('div.card', h('h3', 'Cum folosești flautul virtual'),
      h('div.prose', { html: `<ul><li>Apasă clapele (pe schemă sau pe butoanele rotunde) și apoi <b>Suflă</b>. Aplicația recunoaște digitația și spune ce notă iese.</li>
<li>Degetul mare are două poziții (clapa Si sau pârghia Si♭), iar degetul mic drept trei (Mi♭, Do♯ grav, Do grav) – la fel ca pe instrument, poate sta doar într-una.</li>
<li>Digitațiile Mi–Do♯ sunt comune octavelor 1 și 2: alege octava din <b>viteza aerului</b>.</li>
<li>Cu <b>Suflu continuu</b> pornit, nota se schimbă pe măsură ce miști degetele – bun pentru exersat treceri ca Do–Re.</li>
<li>Tastatură: <kbd>Spațiu</kbd> suflă, <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> aleg registrul, iar <kbd>A</kbd> <kbd>W</kbd> <kbd>S</kbd> <kbd>E</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>T</kbd> <kbd>G</kbd> <kbd>Y</kbd> <kbd>H</kbd> <kbd>U</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>O</kbd> cântă notele registrului, în ordine.</li></ul>` })));
    paintReg(); refresh();
  }

  /* ================= tab: Digitații ================= */
  function renderChart(el) {
    const groups = [
      ['Octava 1: Do4 – Si4', 'Aer lent și cald. Do4 și Do♯4 folosesc clapele piciorului; la Re4 degetul mic drept este ridicat.', [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, [70, FING[70][0], 'de bază'], [70, FING[70][1], 'cu pârghia Si♭'], 71]],
      ['Octava 2: Do5 – Do6', 'De la Mi5 la Do♯6 digitațiile sunt cele din octava 1, cu aer mai rapid. La Re5 și Mi♭5 degetul 1 stâng este ridicat.', [72, 73, 74, 75, 76, 77, 78, 79, 80, 81, [82, FING[70][0], 'de bază'], [82, FING[70][1], 'cu pârghia Si♭'], 83, 84]],
      ['Octava 3, începutul: Do♯6 – La6', 'Digitații proprii, standard. Notele mai înalte, până la Do7, folosesc clapele de tril și nu sunt incluse aici.', [85, 86, 87, 88, 89, 90, 91, 92, 93]],
    ];
    el.append(h('div.card', h('h3', 'Tabel cromatic de digitații'), h('p.muted', 'Apasă pe o notă ca s-o asculți. Capul flautului este în stânga schemei; clapele pline sunt apăsate. Sub fiecare schemă: mâna stângă (St.) și mâna dreaptă (Dr.).'),
      h('div', { style: { maxWidth: '420px' } }, diagram('T123G|123E', { labels: true, aria: 'Legenda clapelor' }))));
    groups.forEach((g) => { const box = h('div.col', h('h3', g[0]), h('p.muted.small', g[1])); fingerCards(box, g[2], { both: true }); el.append(box); });
    el.append(h('div.note', h('b', 'De ținut minte: '), 'degetul mic drept stă pe Mi♭ la toate notele, cu excepția lui Re4, Re5 și a notelor de picior (Do4, Do♯4). Fa♯ se ia cu degetul 3 drept. Do = doar degetul 1 stâng; Do♯ = nicio clapă în afară de Mi♭.'));
  }

  /* ================= tab: Antrenament ================= */
  function renderTrain(el) {
    const POOLS = [['Primele note: Re4 – Si4', [62, 64, 65, 67, 69, 71]], ['Octava 1 cu Fa♯, Si♭, Do5, Do♯5, Re5', [62, 64, 65, 66, 67, 69, 70, 71, 72, 73, 74]], ['Două octave, cromatic (Do4 – Do♯6)', Array.from({ length: 26 }, (_, i) => 60 + i)]];
    let pool = POOLS[0][1], mode = 'name', cur = null, ok = 0, total = 0, streak = 0, best = S.store.get('traversier.best', 0), locked = false, tm = 0, v = null;
    const off = () => { clearTimeout(tm); if (v) v.kill(); v = null; };
    const score = h('div.traversier-score');
    const paintScore = () => score.replaceChildren(h('span.num', 'Corecte: ' + ok + ' din ' + total), h('span.num', 'Serie: ' + streak), h('span.num.muted', 'Cea mai lungă serie: ' + best));
    const body = h('div.col'), fb = h('p.traversier-status', { 'aria-live': 'polite' });
    function answer(good, msg) {
      total++; if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set('traversier.best', best); } } else streak = 0;
      paintScore(); fb.textContent = msg; fb.className = 'traversier-status ' + (good ? 'good' : 'bad');
      off(); S.onLeave(off); v = flute(cur, { dur: 0.9 });
    }
    function next() {
      off(); locked = false; fb.textContent = ''; fb.className = 'traversier-status';
      let m; do { m = pool[Math.floor(Math.random() * pool.length)]; } while (m === cur && pool.length > 1);
      cur = m; body.replaceChildren();
      if (mode === 'name') {
        const others = pool.filter((x) => x !== m).sort(() => Math.random() - 0.5).slice(0, 3);
        const opts = others.concat(m).sort((a, b) => a - b);
        const row = h('div.row', opts.map((x) => h('button.btn.traversier-opt', { type: 'button', onclick: (e) => {
          if (locked) return; locked = true;
          const good = x === m; e.currentTarget.classList.add('on');
          answer(good, good ? 'Corect: ' + full(m) + '.' : 'Nu chiar. Digitația este pentru ' + full(m) + '.');
          tm = setTimeout(next, good ? 1100 : 2200);
        } }, nmo(x))));
        body.append(h('p', 'Ce notă este? ', h('span.chip', REG_NAME[regOf(m)])), diagram(FING[m][Math.floor(Math.random() * FING[m].length)], { labels: true, big: true }), row);
      } else {
        const p = pad('-----|----');
        const sol = h('div');
        const check = h('button.btn.primary.traversier-pb', { type: 'button', onclick: () => {
          if (locked) return next(); locked = true;
          const good = FING[m].includes(p.get());
          answer(good, good ? 'Corect!' : 'Încă nu. Digitația corectă este mai jos' + (FING[m].length > 1 ? ' (există și varianta cu pârghia Si♭)' : '') + '.');
          if (!good) sol.replaceChildren(h('span.small.muted', 'Corect: ' + describe(FING[m][0])), diagram(FING[m][0], { big: true }));
          check.textContent = 'Următoarea';
        } }, 'Verifică');
        body.append(h('p', 'Formează digitația pentru:'), h('div.traversier-readout', h('span.traversier-big', nmo(m)), h('span.muted', intl(m) + ' · ' + REG_NAME[regOf(m)])), p.el, h('div.row', check), sol);
      }
    }
    const modeBtns = [['name', 'Recunoaște nota'], ['build', 'Formează digitația']].map((x) => h('button.btn', { type: 'button', 'aria-pressed': String(x[0] === mode), onclick: () => { mode = x[0]; modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === (mode === 'name' ? 0 : 1)))); next(); } }, x[1]));
    const sel = h('select', { onchange: () => { pool = POOLS[+sel.value][1]; next(); } }, POOLS.map((p, i) => h('option', { value: i }, p[0])));
    el.append(stage(h('h3', 'Jocul digitațiilor'), h('div.row', h('div.traversier-seg', modeBtns), h('label.field', 'Note', sel)), score, body, fb));
    paintScore(); next();

    /* --- note lungi cu cronometru --- */
    let run = false, t0 = 0, iv = 0, drone = null, target = 8, note = 67, ref = true, bestLong = S.store.get('traversier.long', 0);
    const hist = [];
    const time = h('div.traversier-timer', '0,0 s'), bar = h('i'), res = h('p.small.muted', 'Cel mai lung sunet: ' + bestLong.toFixed(1).replace('.', ',') + ' s');
    const histEl = h('p.small.muted.num');
    const fmt = (s) => s.toFixed(1).replace('.', ',') + ' s';
    const tick = () => { const s = (performance.now() - t0) / 1000; time.textContent = fmt(s); bar.style.width = Math.min(100, (s / target) * 100) + '%'; bar.style.background = s >= target ? '#5fc391' : '#e0a443'; };
    function stopLong(silent) {
      if (!run) return; run = false; clearInterval(iv); if (drone) drone.stop(); drone = null;
      go.textContent = 'Începe nota'; go.setAttribute('aria-pressed', 'false');
      if (silent === true) return;
      const s = (performance.now() - t0) / 1000; hist.unshift(s); hist.length = Math.min(hist.length, 5);
      if (s > bestLong) { bestLong = s; S.store.set('traversier.long', Math.round(s * 10) / 10); }
      res.textContent = (s >= target ? 'Țintă atinsă! ' : 'Ai ținut ' + fmt(s) + ' din ' + target + ' s. ') + 'Cel mai lung sunet: ' + fmt(bestLong);
      histEl.textContent = 'Ultimele încercări: ' + hist.map(fmt).join(' · ');
    }
    const leave = () => stopLong(true);
    const go = h('button.btn.primary.traversier-pb.traversier-blow', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (run) return stopLong();
      run = true; t0 = performance.now(); iv = setInterval(tick, 100); S.onLeave(leave);
      if (ref) drone = flute(note, { gain: 0.12, vib: 0 });
      go.textContent = 'Stop (am terminat aerul)'; go.setAttribute('aria-pressed', 'true'); tick();
    } }, 'Începe nota');
    const nsel = h('select', { onchange: () => { note = +nsel.value; ldia.set(FING[note][0]); } }, [71, 69, 67, 65, 64, 62, 72, 76, 79].map((m) => h('option', { value: m, selected: m === note }, full(m))));
    const tsel = h('select', { onchange: () => { target = +tsel.value; } }, [5, 8, 12, 16, 20].map((s) => h('option', { value: s, selected: s === target }, s + ' secunde')));
    const rbtn = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { ref = !ref; rbtn.setAttribute('aria-pressed', String(ref)); if (!ref && drone) { drone.stop(); drone = null; } } }, 'Sunet de referință');
    const ldia = diagram(FING[note][0], { big: true });
    el.append(stage(h('h3', 'Note lungi cu cronometru'),
      h('p.muted.small', 'Ia flautul, inspiră adânc, apasă „Începe nota” și cântă nota cât poți de lung și de egal. Apasă din nou când rămâi fără aer. Sunetul de referință te ajută la intonație.'),
      h('div.traversier-two', h('div.col', h('div.row', h('label.field', 'Nota', nsel), h('label.field', 'Ținta', tsel)), h('div', { style: { maxWidth: '360px' } }, ldia)),
        h('div.col', time, h('div.traversier-bar', bar), h('div.row', go, rbtn), res, histEl))));
  }

  /* ================= tab: Piese ================= */
  function renderSongs(el) {
    const list = [SONGS.ioane, SONGS.maman, SONGS.oda];
    const box = h('div.col');
    const btns = list.map((s, i) => h('button.btn', { type: 'button', onclick: () => open(i) }, s.title.split(' — ')[0]));
    let curIdx = -1;
    function open(i) {
      if (i === curIdx) return;
      // oprește redarea piesei anterioare înainte de a o înlocui
      const stopBtn = box.querySelector('.btn.primary[aria-pressed="true"]'); if (stopBtn) stopBtn.click();
      curIdx = i; btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      box.replaceChildren(); player(box, list[i]);
    }
    el.append(h('div.card', h('h3', 'Trei melodii din domeniul public'), h('p.muted', 'Alege piesa, parcurge-o pas cu pas (fiecare notă își arată digitația), apoi cânt-o împreună cu redarea. Apasă pe orice notă ca să sari la ea.'), h('div.row', btns)), box,
      h('div.note', h('b', 'Sfat de studiu: '), 'întâi degetele fără sunet, apoi lent cu sunet, apoi la tempo. Spațiul mai mare dintre note marchează începutul unei măsuri noi.'));
    open(0);
  }

  S.register({
    id: 'traversier',
    name: 'Flaut traversier',
    family: 'Suflători',
    tagline: 'De la primul sunet pe capul flautului la game și piese, cu digitații Boehm interactive.',
    intro: 'Flautul Boehm în Do, de la ambușură și echilibrul în trei puncte până la octava a doua, gamele Fa și Sol major și primele piese. Clapele din pagină recunosc digitațiile adevărate.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'digitatii', label: 'Digitații', render: renderChart },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
