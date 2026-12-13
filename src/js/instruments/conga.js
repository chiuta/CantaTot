/* SPDX-License-Identifier: Apache-2.0 */
/* Conga și bongo — modul pentru „Școala de instrumente”. De sine stătător; vezi MODULE_API.md. */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('conga-style')) {
    const st = document.createElement('style');
    st.id = 'conga-style';
    st.textContent = `
.conga-svg { display: block; width: 100%; height: auto; touch-action: none; user-select: none; -webkit-user-select: none; cursor: pointer; }
.conga-svg text { font: 700 10px var(--font-body); fill: #4a3a22; pointer-events: none; text-anchor: middle; letter-spacing: .05em; }
.conga-svg text.nm { font: 700 14px var(--font-body); fill: #e9efe9; letter-spacing: 0; }
.conga-z { fill-opacity: 0; stroke-opacity: 0; transition: fill-opacity .3s, stroke-opacity .3s; pointer-events: none; }
.conga-z.hit { fill-opacity: .6; stroke-opacity: .6; transition: none; }
.conga-rip { fill: none; stroke: #14201e; stroke-width: 3; opacity: .7; animation: conga-rip .35s ease-out forwards; pointer-events: none; }
@keyframes conga-rip { to { r: 40px; opacity: 0; stroke-width: 1; } }
.conga-one { max-width: 300px; margin: 0 auto; width: 100%; }
.conga-log { display: flex; gap: 4px; min-height: 30px; flex-wrap: wrap; }
.conga-chip { min-width: 34px; height: 28px; padding: 0 6px; border-radius: 6px; display: grid; place-items: center; font: 700 .76rem var(--font-body); color: #14201e; }
.conga-chip.open { background: #e0a443; } .conga-chip.slap { background: #f08a6c; } .conga-chip.bass { background: #7fd1b9; }
.conga-chip.muffled { background: #b9a4e0; } .conga-chip.heel { background: #d9b48a; } .conga-chip.finger { background: #efdcc0; }
.conga-legend { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: .82rem; color: #9db0aa; }
.conga-legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
.conga-grid { display: flex; flex-direction: column; gap: 4px; min-width: 470px; }
.conga-lane { display: grid; grid-template-columns: repeat(16, minmax(28px, 1fr)); gap: 2px; }
.conga-head { position: sticky; left: 0; align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; font-size: .8rem; font-weight: 700; color: #9db0aa; margin-top: 4px; }
.conga-head button { min-height: 30px; padding: 2px 10px; font-size: .78rem; }
.conga-cell { height: 40px; border-radius: 5px; background: #1d2b28; display: flex; flex-direction: column; align-items: center; justify-content: center; font: 700 .72rem/1 var(--font-body); color: #14201e; border: 0; padding: 0; min-width: 0; }
button.conga-cell { cursor: pointer; }
.conga-cell.beat { box-shadow: inset 2px 0 0 #55695f; }
.conga-cell small { font-size: .58rem; opacity: .8; margin-top: 2px; }
.conga-cell.now { outline: 2px solid #fff; outline-offset: -2px; }
.conga-lane.off .conga-cell { opacity: .3; }
.conga-count { height: 18px; display: grid; place-items: center; font-size: .66rem; font-weight: 600; color: #9db0aa; }
.conga-count.beat { color: #e9efe9; font-weight: 800; font-size: .78rem; }
.conga-count.now { color: #e0a443; }
.conga-pat { font: 700 .95rem/1.5 ui-monospace, "SF Mono", Menlo, Consolas, monospace; letter-spacing: .1em; white-space: pre; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 6px 12px; display: block; overflow-x: auto; max-width: 100%; }
.conga-status { min-height: 1.5em; font-weight: 600; }
.conga-bar { position: relative; height: 54px; border-radius: 8px; background: #1d2b28; overflow: hidden; }
.conga-bar::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: #e0a443; }
.conga-bar i { position: absolute; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: #e9efe9; opacity: .35; }
.conga-bar i.last { opacity: 1; background: #e0a443; width: 16px; height: 16px; margin: -8px 0 0 -8px; }
.conga-barlab { display: flex; justify-content: space-between; font-size: .75rem; color: #9db0aa; }
.conga-big { font: 800 1.9rem/1 var(--font-display); }
.conga-tap { min-height: 72px; font-size: 1.1rem; }
.conga-ref table { border-collapse: collapse; font-size: .9rem; width: 100%; }
.conga-ref th, .conga-ref td { border-bottom: 1px solid var(--line); padding: 6px 10px 6px 0; text-align: left; vertical-align: top; }
.conga-ref .scroll-x { max-width: 100%; }
.conga-check { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; cursor: pointer; }
.conga-check input { width: 22px; height: 22px; margin-top: 2px; accent-color: var(--brass); flex: none; }
.stage .btn.primary[aria-pressed="true"] { color: #e9efe9; }
.conga-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; }
@media (max-width: 800px) { .conga-two { grid-template-columns: minmax(0, 1fr); } }
`;
    document.head.append(st);
  }

  /* ---------------------------------------------------------------- sunete */
  const DR = {
    quinto: { n: 'Quinto', f: 330 }, conga: { n: 'Conga', f: 250 }, tumba: { n: 'Tumbadora (tumba)', f: 190 },
    macho: { n: 'Bongo macho', f: 440 }, hembra: { n: 'Bongo hembra', f: 330 },
  };
  const STROKES = {
    open: { ro: 'Ton deschis', en: 'open tone', ab: 'Op' },
    slap: { ro: 'Slap', en: 'slap', ab: 'Sl' },
    bass: { ro: 'Ton grav (bass)', en: 'bass tone', ab: 'Ba' },
    muffled: { ro: 'Ton înfundat', en: 'muffled / closed tone', ab: 'Îf' },
    heel: { ro: 'Palmă-vârf', en: 'heel-toe', ab: 'PV' },
    finger: { ro: 'Vârfuri de degete', en: 'finger', ab: 'Dg' },
  };
  function osc(c, t, f0, f1, peak, dec, glide) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (glide || 0.05));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
    o.connect(g); g.connect(A.out);
    o.start(t); o.stop(t + dec + 0.05);
  }
  function strike(drum, stroke, o) {
    o = o || {};
    const d = DR[drum] || DR.conga, c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), g = o.gain == null ? 1 : o.gain, f = d.f;
    switch (stroke) {
      case 'open':
        osc(c, t, f * 1.08, f, 0.7 * g, 0.42, 0.05);
        osc(c, t, f * 2.2, f * 2.05, 0.12 * g, 0.12, 0.04);
        A.noise({ when: t, dur: 0.025, gain: 0.12 * g, filter: 'bandpass', freq: 1400, q: 1 });
        break;
      case 'slap':
        osc(c, t, f * 1.35, f * 1.2, 0.28 * g, 0.07, 0.03);
        osc(c, t, f * 2.7, f * 2.5, 0.1 * g, 0.05, 0.03);
        A.noise({ when: t, dur: 0.09, gain: 0.55 * g, filter: 'bandpass', freq: 2000, q: 1.1 });
        A.noise({ when: t, dur: 0.02, gain: 0.15 * g, filter: 'highpass', freq: 4500 });
        break;
      case 'bass': {
        const b = 120 * Math.pow(f / 250, 0.6);
        osc(c, t, b * 1.15, b, 0.95 * g, 0.34, 0.07);
        osc(c, t, b * 2, b * 1.9, 0.1 * g, 0.08, 0.05);
        A.noise({ when: t, dur: 0.03, gain: 0.1 * g, filter: 'lowpass', freq: 500 });
        break;
      }
      case 'muffled':
        osc(c, t, f * 1.03, f * 0.97, 0.5 * g, 0.1, 0.03);
        A.noise({ when: t, dur: 0.04, gain: 0.18 * g, filter: 'bandpass', freq: 900, q: 1 });
        break;
      case 'heel':
        osc(c, t, f * 0.62, f * 0.55, 0.45 * g, 0.08, 0.03);
        A.noise({ when: t, dur: 0.03, gain: 0.14 * g, filter: 'lowpass', freq: 400 });
        strike(drum, 'muffled', { when: t + 0.06, gain: 0.7 * g });
        break;
      case 'finger':
        osc(c, t, f * 1.1, f * 1.05, 0.3 * g, 0.14, 0.03);
        A.noise({ when: t, dur: 0.03, gain: 0.1 * g, filter: 'highpass', freq: 3000 });
        break;
    }
  }
  function clave(t, gain) {
    const c = A.ctx(), g = gain == null ? 1 : gain;
    t = Math.max(t || 0, c.currentTime);
    osc(c, t, 2500, 2500, 0.35 * g, 0.07, 0.01);
    osc(c, t, 3300, 3300, 0.14 * g, 0.035, 0.01);
    A.noise({ when: t, dur: 0.01, gain: 0.08 * g, filter: 'highpass', freq: 4000 });
  }
  const tick = (t, strong, gain) => A.tone(strong ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: gain || 0.1, release: 0.03 });

  /* ---------------------------------------------- ajutoare generale */
  function scope() {
    const fns = [];
    const run = () => { while (fns.length) { try { fns.pop()(); } catch (e) { console.error(e); } } };
    return { add(fn) { fns.push(fn); S.onLeave(run); }, run };
  }
  function seg(opts, val, on, label) {
    const box = h('div.row', { role: 'group', 'aria-label': label || null });
    const bs = opts.map(([v, t]) => {
      const b = h('button.btn', { type: 'button', 'aria-pressed': String(v === val), onclick: () => { val = v; bs.forEach((x) => x[1].setAttribute('aria-pressed', String(x[0] === v))); on(v); } }, t);
      return [v, b];
    });
    bs.forEach((x) => box.append(x[1]));
    return box;
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rnd = (n) => Math.floor(Math.random() * n);

  /* ------------------------------------------------ clave (matematic) */
  // 16 pași = o măsură 4/4 în șaisprezecimi; pașii sunt numerotați de la 0.
  const SON32 = [0, 3, 6, 10, 12], RUMBA32 = [0, 3, 7, 10, 12];
  const rot8 = (a) => a.map((i) => (i + 8) % 16).sort((x, y) => x - y);
  const CLAVE = { son32: SON32, son23: rot8(SON32), rumba32: RUMBA32, rumba23: rot8(RUMBA32) };
  const CLAVE_NAME = { son32: 'Clave son 3-2', son23: 'Clave son 2-3', rumba32: 'Clave rumba 3-2', rumba23: 'Clave rumba 2-3' };
  const idx2str = (a) => { const s = Array(16).fill('.'); a.forEach((i) => { s[i] = 'x'; }); return s.join(''); };
  const claveGaps = (a) => a.map((v, i) => (a[(i + 1) % a.length] - v + 16) % 16);
  const grp4 = (s) => s.replace(/(.{4})(?=.)/g, '$1 ');
  function claveInfo(a) {
    a = a.slice().sort((x, y) => x - y);
    if (a.length !== 5) return a.length + ' lovituri în 16 pași. Clava standard are exact 5 lovituri.';
    const first = a.filter((i) => i < 8).length, second = 5 - first;
    const name = Object.keys(CLAVE).find((k) => CLAVE[k].join() === a.join());
    return (name ? CLAVE_NAME[name] + ' · ' : 'Tipar propriu · ') + first + ' + ' + second + ' lovituri în cele două jumătăți (' + first + '-' + second + ') · distanțe în pași: ' + claveGaps(a).join(' + ') + ' = ' + claveGaps(a).reduce((x, y) => x + y, 0);
  }

  /* ------------------------------------------------- toba văzută de sus (SVG) */
  const NS = 'http://www.w3.org/2000/svg';
  const CONGA_Z = [
    { id: 'c', a: 0, b: 0.4, color: '#e0a443', label: 'BAS', ly: 0 },
    { id: 'm', a: 0.4, b: 0.68, color: '#b9a4e0', label: 'ÎNFUNDAT', ly: -0.54 },
    { id: 'e', a: 0.68, b: 1, color: '#f08a6c', label: 'MARGINE', ly: -0.84 },
  ];
  const BONGO_Z = [
    { id: 'm', a: 0, b: 0.55, color: '#b9a4e0', label: 'ÎNFUNDAT', ly: 0 },
    { id: 'e', a: 0.55, b: 1, color: '#f08a6c', label: 'MARGINE', ly: -0.78 },
  ];
  const CONGA_DRUMS = [
    { key: 'quinto', kind: 'conga', cx: 98, cy: 104, r: 76, name: 'Quinto', zones: CONGA_Z },
    { key: 'conga', kind: 'conga', cx: 286, cy: 104, r: 84, name: 'Conga', zones: CONGA_Z },
    { key: 'tumba', kind: 'conga', cx: 490, cy: 104, r: 92, name: 'Tumbadora (tumba)', zones: CONGA_Z },
  ];
  const BONGO_DRUMS = [
    { key: 'macho', kind: 'bongo', cx: 92, cy: 90, r: 60, name: 'Macho (mic)', zones: BONGO_Z },
    { key: 'hembra', kind: 'bongo', cx: 232, cy: 90, r: 74, name: 'Hembra (mare)', zones: BONGO_Z },
  ];
  function one(key) { const d = CONGA_DRUMS.find((x) => x.key === key); return Object.assign({}, d, { cx: 110, cy: 106, r: 92 }); }

  // spec: {vb:[w,h], minW, drums, state:{edge,mid}, onHit, log, aria, bridge}
  function makeKit(sc, spec) {
    const [VW, VH] = spec.vb, st = spec.state;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH);
    svg.setAttribute('class', 'conga-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', spec.aria);
    if (spec.minW) svg.style.minWidth = spec.minW + 'px';
    let html = '<defs><radialGradient id="conga-skin" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#f4e6c8"/><stop offset=".7" stop-color="#e6d0a4"/><stop offset="1" stop-color="#c9ab78"/></radialGradient></defs>';
    if (spec.bridge) html += spec.bridge;
    spec.drums.forEach((d) => {
      const k = d.key;
      html += `<circle cx="${d.cx}" cy="${d.cy}" r="${d.r + 9}" fill="#5a3b22"/><circle cx="${d.cx}" cy="${d.cy}" r="${d.r + 3}" fill="none" stroke="#3a2616" stroke-width="3"/><circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="url(#conga-skin)"/>`;
      d.zones.forEach((z) => {
        html += z.a === 0
          ? `<circle class="conga-z" data-z="${k}-${z.id}" cx="${d.cx}" cy="${d.cy}" r="${z.b * d.r}" fill="${z.color}"/>`
          : `<circle class="conga-z" data-z="${k}-${z.id}" cx="${d.cx}" cy="${d.cy}" r="${(((z.a + z.b) / 2) * d.r).toFixed(1)}" fill="none" stroke="${z.color}" stroke-width="${((z.b - z.a) * d.r).toFixed(1)}"/>`;
      });
      d.zones.slice(0, -1).forEach((z) => { html += `<circle cx="${d.cx}" cy="${d.cy}" r="${z.b * d.r}" fill="none" stroke="#a88c5c" stroke-width="1.5" stroke-dasharray="4 5"/>`; });
      if (!spec.noLabels) d.zones.forEach((z) => { html += `<text x="${d.cx}" y="${(d.cy + z.ly * d.r + 3).toFixed(1)}">${z.label}</text>`; });
      html += `<text class="nm" x="${d.cx}" y="${d.cy + d.r + 28}">${d.name}</text>`;
    });
    svg.innerHTML = html;
    const strokeFor = (d, zid) => (zid === 'c' ? 'bass' : zid === 'm' ? (d.kind === 'bongo' ? 'muffled' : st.mid) : st.edge);
    const zoneFor = (d, stroke) => (stroke === 'bass' && d.kind === 'conga' ? 'c' : stroke === 'muffled' || stroke === 'heel' || stroke === 'bass' ? 'm' : 'e');
    function fire(d, stroke, hand, x, y) {
      const t = A.now();
      strike(d.key, stroke);
      const zid = zoneFor(d, stroke), zone = d.zones.find((z) => z.id === zid) || d.zones[d.zones.length - 1];
      const z = svg.querySelector('[data-z="' + d.key + '-' + zone.id + '"]');
      if (z) { z.classList.add('hit'); requestAnimationFrame(() => requestAnimationFrame(() => z.classList.remove('hit'))); }
      if (x == null) { x = d.cx; y = d.cy + zone.ly * d.r; }
      const r = document.createElementNS(NS, 'circle');
      r.setAttribute('cx', x); r.setAttribute('cy', y); r.setAttribute('r', 8); r.setAttribute('class', 'conga-rip');
      r.addEventListener('animationend', () => r.remove());
      svg.append(r);
      while (svg.querySelectorAll('.conga-rip').length > 8) svg.querySelector('.conga-rip').remove();
      if (spec.log) { spec.log.append(h('span.conga-chip.' + stroke, { title: DR[d.key].n + ' · ' + STROKES[stroke].ro }, STROKES[stroke].ab + (hand ? '·' + hand : ''))); while (spec.log.children.length > 12) spec.log.firstChild.remove(); }
      if (spec.onHit) spec.onHit(d.key, stroke, hand, t);
    }
    svg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * VW, y = ((e.clientY - r.top) / r.height) * VH;
      for (const d of spec.drums) {
        const dist = Math.hypot(x - d.cx, y - d.cy);
        if (dist <= d.r) {
          const f = dist / d.r, z = d.zones.find((q) => f >= q.a && f <= q.b) || d.zones[d.zones.length - 1];
          fire(d, strokeFor(d, z.id), x < d.cx ? 'S' : 'D', x.toFixed(1), y.toFixed(1));
          return;
        }
      }
    });
    return { el: svg, hit(key, stroke, hand) { const d = spec.drums.find((q) => q.key === key); if (d) fire(d, stroke, hand); } };
  }
  const congaKit = (sc, o) => makeKit(sc, Object.assign({ vb: [604, 236], minW: 520, drums: CONGA_DRUMS, aria: 'Trei conga văzute de sus: quinto, conga și tumbadora. Fiecare are trei zone: centru (bas), inel mijlociu (înfundat) și margine (deschis sau slap).' }, o));
  const bongoKit = (sc, o) => makeKit(sc, Object.assign({
    vb: [324, 200], minW: 300, drums: BONGO_DRUMS, aria: 'Bongo văzut de sus: macho (mic) și hembra (mare). Centrul dă ton înfundat, marginea ton deschis sau slap.',
    bridge: '<rect x="146" y="76" width="20" height="28" rx="4" fill="#3a2616"/>',
  }, o));
  const strokeLegend = () => h('div.conga-legend', { html: '<span><i style="background:#e0a443"></i>Op = deschis</span><span><i style="background:#f08a6c"></i>Sl = slap</span><span><i style="background:#7fd1b9"></i>Ba = bass</span><span><i style="background:#b9a4e0"></i>Îf = înfundat</span><span><i style="background:#d9b48a"></i>PV = palmă-vârf</span><span><i style="background:#efdcc0"></i>Dg = degete</span><span>D / S = mâna dreaptă / stângă</span>' });

  /* ---------------------------------------- grila de ritm (16 pași, buclă) */
  const COUNT = ['1', 'e', 'și', 'a', '2', 'e', 'și', 'a', '3', 'e', 'și', 'a', '4', 'e', 'și', 'a'];
  const ROW = {
    clave: { label: 'Clave (ghid)', short: '×', color: '#d9e2dd' },
    open: { label: 'Conga: ton deschis', short: 'Op', color: '#e0a443', st: 'open', cong: true },
    slap: { label: 'Conga: slap', short: 'Sl', color: '#f08a6c', st: 'slap', cong: true },
    bass: { label: 'Conga: bass', short: 'Ba', color: '#7fd1b9', st: 'bass', cong: true },
    muffled: { label: 'Conga: înfundat', short: 'Îf', color: '#b9a4e0', st: 'muffled', cong: true },
    macho: { label: 'Bongo macho (mic)', short: 'Ma', color: '#c98a5a', drum: 'macho', st: 'open' },
    hembra: { label: 'Bongo hembra (mare)', short: 'He', color: '#efdcc0', drum: 'hembra', st: 'open' },
  };
  const ALL_ROWS = ['clave', 'open', 'slap', 'bass', 'muffled', 'macho', 'hembra'];
  const toArr = (s) => (s || '').replace(/\s/g, '').padEnd(16, '.').slice(0, 16).split('').map((ch) => ch !== '.' && ch !== '-');
  const fromIdx = (a) => idx2str(a);
  // o: {rows, pats:{row:'x..x…'}, editable, bpm, drum, hands:[rows], click, onChange}
  function groove(sc, o) {
    const rows = o.rows, mute = {}, sel = { drum: o.drum || 'conga' }, cols = Array.from({ length: 16 }, () => []);
    const pats = {}; rows.forEach((r) => { pats[r] = toArr(o.pats && o.pats[r]); });
    const cells = {}; let clickOn = !!o.click;
    const playRow = (r, t, g) => { const R = ROW[r]; if (r === 'clave') clave(t, g); else strike(R.drum || sel.drum, R.st, { when: t, gain: g }); };
    const setNow = (step) => cols.forEach((col, i) => col.forEach((c) => c.classList.toggle('now', i === step)));
    const m = S.metronome({
      bpm: o.bpm || 90, steps: 16, stepsPerBeat: 4, click: false,
      onSchedule(step, t) {
        rows.forEach((r) => { if (!mute[r] && pats[r][step]) playRow(r, t, 0.9); });
        if (clickOn && step % 4 === 0) tick(t, step === 0, 0.06);
      },
      onStep: setNow,
      onStop() { setNow(-1); btn.textContent = 'Redă bucla'; btn.setAttribute('aria-pressed', 'false'); },
    });
    sc.add(m.stop);
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = m.toggle(); if (on) { btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); } } }, 'Redă bucla');
    const bpmL = h('span.num', m.bpm + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 140, value: m.bpm, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; bpmL.textContent = m.bpm + ' BPM'; } });
    const clickB = h('button.btn', { type: 'button', 'aria-pressed': String(clickOn), onclick: () => { clickOn = !clickOn; clickB.setAttribute('aria-pressed', String(clickOn)); } }, 'Metronom');
    const ctr = h('div.row', btn, range, bpmL, clickB);
    if (rows.some((r) => ROW[r].cong) && !o.compact) {
      const s = h('select.input', { 'aria-label': 'Toba pentru rândurile de conga', onchange: () => { sel.drum = s.value; } }, ['conga', 'quinto', 'tumba'].map((k) => h('option', { value: k }, DR[k].n)));
      ctr.append(h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Toba', s));
    }
    const grid = h('div.conga-grid');
    const cl = h('div.conga-lane');
    COUNT.forEach((c, i) => { const e = h('div.conga-count' + (i % 4 === 0 ? '.beat' : ''), c); cl.append(e); cols[i].push(e); });
    grid.append(cl);
    function paint() {
      let hand = {};
      if (o.hands) {
        const act = []; for (let i = 0; i < 16; i++) o.hands.forEach((r) => { if (pats[r] && pats[r][i]) act.push(i + ':' + r); });
        act.forEach((k, n) => { hand[k] = n % 2 ? 'S' : 'D'; });
      }
      rows.forEach((r) => pats[r].forEach((on, i) => {
        const c = cells[r][i], was = c.classList.contains('now');
        c.className = 'conga-cell' + (i % 4 === 0 ? ' beat' : '') + (was ? ' now' : '');
        c.style.background = on ? ROW[r].color : '';
        c.replaceChildren(); if (on) { c.append(ROW[r].short); if (hand[i + ':' + r]) c.append(h('small', hand[i + ':' + r])); }
        if (o.editable) c.setAttribute('aria-pressed', String(on));
      }));
    }
    rows.forEach((r) => {
      const lane = h('div.conga-lane'); cells[r] = [];
      for (let i = 0; i < 16; i++) {
        const c = h(o.editable ? 'button.conga-cell' : 'div.conga-cell', { type: o.editable ? 'button' : null, 'aria-label': o.editable ? ROW[r].label + ', pasul ' + (i + 1) + ' (' + COUNT[i] + ')' : null });
        if (o.editable) c.addEventListener('click', () => { pats[r][i] = !pats[r][i]; paint(); if (pats[r][i] && !m.running) playRow(r, 0, 0.9); if (o.onChange) o.onChange(api.getPats()); });
        cells[r].push(c); cols[i].push(c); lane.append(c);
      }
      const head = h('div.conga-head', h('span', ROW[r].label));
      if (rows.length > 1) { const b = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { mute[r] = !mute[r]; b.setAttribute('aria-pressed', String(!mute[r])); b.textContent = mute[r] ? 'oprit' : 'activ'; lane.classList.toggle('off', !!mute[r]); } }, 'activ'); head.append(b); }
      grid.append(head, lane);
    });
    paint();
    const api = {
      m,
      getPats() { const out = {}; rows.forEach((r) => { out[r] = pats[r].map((x) => (x ? 'x' : '.')).join(''); }); return out; },
      setPats(p) { rows.forEach((r) => { pats[r] = toArr(p && p[r]); }); paint(); if (o.onChange) o.onChange(api.getPats()); },
      el: h('div.col', { style: { gap: '12px' } }, ctr, h('div.scroll-x', grid)),
    };
    return api;
  }
  // grilă într-un .stage cu legendă scurtă
  function stageGroove(el, sc, o, note) {
    const g = groove(sc, o);
    el.append(h('div.stage', g.el, h('div.conga-legend', { html: 'Pași numărați 1 e și a · linia îngroșată = începutul unei pătrimi' + (o.hands ? ' · D / S = mâna dreaptă / stângă' : '') }), note ? h('p.muted.small', note) : null));
    return g;
  }

  /* --------------------------------------------- pad pentru lecții */
  // o: {drum, strokes:[...], metro, compare, tip}
  function padDemo(el, sc, o) {
    const drum = o.drum || 'conga', st = { edge: 'open', mid: 'muffled' };
    const kit = makeKit(sc, { vb: [220, 224], drums: [one(drum)], state: st, log: null, aria: 'O tobă văzută de sus, cu zonele ei.' });
    const lg = h('div.conga-log');
    const kit2 = makeKit(sc, { vb: [220, 224], drums: [one(drum)], state: st, log: lg, aria: 'O tobă văzută de sus: centru bas, inel mijlociu înfundat, margine deschis sau slap.' });
    const bar = h('div.row');
    const pick = (s) => { if (s === 'open' || s === 'slap' || s === 'finger') st.edge = s; if (s === 'muffled' || s === 'heel') st.mid = s; kit2.hit(drum, s); };
    o.strokes.forEach((s) => bar.append(h('button.btn', { type: 'button', onclick: () => pick(s) }, STROKES[s].ro + ' (' + STROKES[s].en + ')')));
    if (o.compare) bar.append(h('button.btn.primary', { type: 'button', onclick: () => { const t = A.now() + 0.05; [0, 0.7, 1.4, 2.1].forEach((dt, i) => strike(drum, o.compare[i % o.compare.length], { when: t + dt })); } }, 'Ascultă diferența'));
    const stage = h('div.stage', h('div.conga-one', kit2.el), lg, bar, o.metro ? h('div', { style: { color: '#e9efe9' } }, S.ui.metronome({ bpm: 70, beats: 4 })) : null, o.tip ? h('p.muted.small', o.tip) : null);
    el.append(stage);
    return kit2;
  }

  /* ---------------------------------------------------- lecții */
  function checklist(el, items) {
    const out = h('p.small.muted'), boxes = [];
    const upd = () => { const n = boxes.filter((b) => b.checked).length; out.textContent = n + ' din ' + items.length + ' puncte verificate'; };
    const list = h('div.card', items.map((t, i) => { const b = h('input', { type: 'checkbox', id: 'conga-ck' + i, onchange: upd }); boxes.push(b); return h('label.conga-check', { for: 'conga-ck' + i }, b, h('span', t)); }), out);
    upd(); el.append(list);
  }
  function claveDemo(el, sc) {
    const info = h('p.note');
    const pats = (k) => ({ clave: idx2str(CLAVE[k]) });
    const g = stageGroove(el, sc, { rows: ['clave'], pats: pats('son32'), bpm: 80, click: true, compact: true });
    const set = (k) => { g.setPats(pats(k)); info.textContent = claveInfo(CLAVE[k]); pat.textContent = grp4(idx2str(CLAVE[k])); };
    const pat = h('code.conga-pat');
    const s = seg(Object.keys(CLAVE).map((k) => [k, CLAVE_NAME[k]]), 'son32', set, 'Alege clava');
    el.append(s, pat, info); set('son32');
  }

  const PRESETS = [
    { id: 'son32', label: 'Clave son 3-2', tag: null, pats: { clave: idx2str(CLAVE.son32) } },
    { id: 'son23', label: 'Clave son 2-3', tag: null, pats: { clave: idx2str(CLAVE.son23) } },
    { id: 'rumba32', label: 'Clave rumba 3-2', tag: null, pats: { clave: idx2str(CLAVE.rumba32) } },
    { id: 'rumba23', label: 'Clave rumba 2-3', tag: null, pats: { clave: idx2str(CLAVE.rumba23) } },
    { id: 'tumbao', label: 'Tumbao simplificat', tag: 'simplificat', pats: { bass: '....x...........', open: '............x.x.' } },
    { id: 'martillo', label: 'Martillo simplificat', tag: 'simplificat', pats: { hembra: 'x...x...x...x...', macho: '..x...x...x...x.' } },
    { id: 'tumbao-clave', label: 'Tumbao + clave 3-2', tag: 'simplificat', pats: { clave: idx2str(CLAVE.son32), bass: '....x...........', open: '............x.x.' } },
    { id: 'toate', label: 'Clave + tumbao + martillo', tag: 'simplificat', pats: { clave: idx2str(CLAVE.son32), bass: '....x...........', open: '............x.x.', hembra: 'x...x...x...x...', macho: '..x...x...x...x.' } },
    { id: 'gol', label: 'Gol', tag: null, pats: {} },
  ];
  const P = (id) => PRESETS.find((p) => p.id === id).pats;

  const LESSONS = [
    {
      id: 'instrumentul', title: 'Instrumentul: conga și bongo', level: 1, minutes: 6,
      html: `<p>Conga și bongo sunt tobe afro-cubaneze cu corp înalt, cântate direct cu mâinile, fără bețe. Le auzi în multe stiluri latine, de la salsa la jazz latin.</p>
<ul><li><b>Quinto</b> — cea mai mică și cea mai acută dintre cele trei conga.</li><li><b>Conga</b> — mărime medie, sunet mediu.</li><li><b>Tumbadora</b> (pe scurt <b>tumba</b>) — cea mai mare și cea mai gravă.</li><li><b>Bongo</b> — pereche de tobe mici, prinse una de alta: <b>macho</b> (cea mică, mai acută) și <b>hembra</b> (cea mare, mai gravă). În spaniolă, macho și hembra înseamnă „mascul” și „femelă”.</li></ul>
<p>Mâinile se notează <b>D</b> (dreapta) și <b>S</b> (stânga). Ordinea tobelor diferă de la un instrumentist la altul; aici le așezăm de la cea mai acută la cea mai gravă. Apasă pe tobe și ascultă diferențele de înălțime. Frecvențele sunetelor din aplicație sunt aproximative.</p>`,
      demo(el) {
        const sc = scope(), st = { edge: 'open', mid: 'muffled' }, log = h('div.conga-log');
        const k1 = congaKit(sc, { state: st, log }), k2 = bongoKit(sc, { state: st, log });
        el.append(h('div.stage', h('div.scroll-x', k1.el), h('div.scroll-x', { style: { maxWidth: '330px' } }, k2.el), log, strokeLegend(), h('p.muted.small', 'Atinge centrul, inelul din mijloc sau marginea fiecărei tobe.')));
      },
    },
    {
      id: 'pozitia', title: 'Poziția și încălzirea', level: 1, minutes: 6,
      html: `<p>Conga se cântă de obicei așezat, cu toba pe un suport, ușor înclinată, sau ținută între genunchi; bongo se ține între genunchi. Înclinarea lasă sunetul să iasă pe la baza tobei.</p>
<ul><li>Stai drept, pe marginea scaunului, umerii lăsați.</li><li>Încheieturile la nivelul marginii pielii, coatele relaxate, mâinile ușor curbate.</li><li>Unghii scurte. Nu lovi cu forță: sunetul vine din ricoșeu, nu din greutate.</li><li>Încălzește-te cu mișcări lente ale încheieturilor. Dacă te doare, oprește-te.</li></ul>
<p class="note">Detaliile fine de poziție diferă între școli. Dacă ai dureri sau amorțeli la mâini, cere sfatul unui profesor.</p>`,
      demo(el) {
        checklist(el, ['Stau drept, cu umerii relaxați.', 'Toba este stabilă și puțin înclinată.', 'Încheieturile sunt aproximativ la nivelul marginii pielii.', 'Unghiile sunt scurte și mâinile încălzite.', 'Nu strâng mâna: lovesc relaxat și las mâna să ricoșeze.']);
      },
    },
    {
      id: 'deschis', title: 'Tonul deschis (open tone)', level: 1, minutes: 8,
      html: `<p>Tonul deschis este sunetul „rotund” al conga. Degetele lovesc aproape de marginea pielii și sar imediat înapoi, ca pielea să vibreze liber. Palma rămâne pe lângă margine, nu apasă pe piele.</p>
<ol><li>Lovește marginea cu degetele unite, relaxat.</li><li>Ridică mâna imediat: lovitura e scurtă, sunetul curge.</li><li>Cântă pe fiecare pătrime alternând D și S, în tempo lent.</li></ol>
<p>Ascultă dacă toate loviturile au același volum și același sunet.</p>`,
      demo(el) { padDemo(el, scope(), { drum: 'conga', strokes: ['open'], metro: true, tip: 'Atinge marginea (inelul exterior). Pornește metronomul și lovește pe fiecare pătrime.' }); },
    },
    {
      id: 'inchis', title: 'Tonul înfundat (muffled / closed tone)', level: 1, minutes: 7,
      html: `<p>La tonul înfundat mâna rămâne apăsată pe piele după lovitură și oprește vibrația. Rezultă un sunet scurt, sec, fără rezonanță. Contrastul dintre deschis și înfundat dă ritmului lui „respirația”.</p>
<ul><li>Lovește și lasă degetele sau palma pe piele.</li><li>Nu apăsa înainte de lovitură, ci imediat după.</li></ul>`,
      demo(el) { padDemo(el, scope(), { drum: 'conga', strokes: ['muffled', 'open'], compare: ['open', 'muffled'], tip: 'Atinge inelul din mijloc pentru înfundat, marginea pentru deschis.' }); },
    },
    {
      id: 'slap', title: 'Slapul', level: 2, minutes: 9,
      html: `<p>Slapul este lovitura „pocnită”, acută și tare. Mâna se curbează în cupă, iar degetele „biciuiesc” pielea lângă margine și ricoșează. Sunetul are mult zgomot în zona înaltă, cu puțin ton.</p>
<ul><li>Relaxează încheietura: viteza degetelor face pocnetul, nu forța.</li><li>Începe încet și alternează slap și ton deschis.</li><li>Unghiul exact al mâinii variază între profesori. Ia-l de la un profesor, nu doar din text.</li></ul>`,
      demo(el) { padDemo(el, scope(), { drum: 'conga', strokes: ['slap', 'open'], compare: ['slap', 'open'], tip: 'Apasă „Slap” sau atinge marginea după ce l-ai ales. Compară cu tonul deschis.' }); },
    },
    {
      id: 'bass', title: 'Tonul grav (bass tone)', level: 2, minutes: 7,
      html: `<p>Tonul grav se cântă cu palma, spre centrul pielii. Sunetul e adânc, mai jos decât tonul deschis, cu rezonanță scurtă. În tumbao, bass-ul marchează un punct de sprijin al ritmului.</p>
<ul><li>Lasă mâna să cadă relaxat spre centru și ricoșează.</li><li>Nu apăsa pielea după lovitură, altfel sunetul se stinge.</li></ul>
<p>Alternează bass și ton deschis ca să auzi cât de departe sunt ca timbru.</p>`,
      demo(el) { padDemo(el, scope(), { drum: 'conga', strokes: ['bass', 'open'], compare: ['bass', 'open'], tip: 'Atinge cercul din centru pentru bass.' }); },
    },
    {
      id: 'alternare', title: 'Alternarea mâinilor', level: 1, minutes: 8,
      html: `<p>Baza oricărui ritm este alternarea D S D S. Începe cu optimi uniforme, în tempo lent. Mâna care începe se alege conștient, nu la întâmplare: așa ajungi să știi mereu ce mână cântă pe ce timp.</p>
<p>Mai jos vezi opt optimi alternând D și S. Cântă împreună cu bucla, apoi fără ea.</p>`,
      demo(el) { stageGroove(el, scope(), { rows: ['open'], pats: { open: 'x.x.x.x.x.x.x.x.' }, hands: ['open'], bpm: 70, click: true, compact: true }, 'Exercițiu de alternare, nu un ritm tradițional.'); },
    },
    {
      id: 'primul-ritm', title: 'Primul ritm de bază', level: 1, minutes: 9,
      html: `<p>Un exercițiu simplu în 4/4: <b>bass</b> pe timpii 1 și 3, <b>ton deschis</b> pe timpii 2 și 4. Mâinile alternează D S D S, deci mâna dreaptă cântă bass-ul, iar stânga deschisul.</p>
<p class="note">Aceasta este o formulă didactică, <b>nu</b> un tipar tradițional. Scopul ei e să-ți fixezi pulsul și schimbarea de timbru.</p>
<p>Numără „1 2 3 4”. Fă 4 repetări curate, apoi mărește tempoul cu 5 BPM.</p>`,
      demo(el) { stageGroove(el, scope(), { rows: ['bass', 'open'], pats: { bass: 'x.......x.......', open: '....x.......x...' }, hands: ['bass', 'open'], bpm: 70, click: true, compact: true }, 'Exercițiu didactic.'); },
    },
    {
      id: 'clave', title: 'Clave 3-2 și 2-3', level: 2, minutes: 10,
      html: `<p>Clava este un tipar de 5 lovituri pe care se sprijină restul ritmurilor. Se numără pe 16 pași (șaisprezecimi) într-o măsură 4/4, iar cele 5 lovituri se împart în <b>3 + 2</b> între cele două jumătăți ale măsurii. În <b>3-2</b> jumătatea cu trei lovituri vine prima, în <b>2-3</b> vine a doua (măsura rotită cu 8 pași).</p>
<ul><li><b>Son 3-2:</b> pașii 1, 4, 7, 11, 13 (distanțe 3+3+4+2+4 = 16).</li><li><b>Rumba 3-2:</b> pașii 1, 4, 8, 11, 13 (distanțe 3+4+3+2+4 = 16). Diferă de son doar prin a treia lovitură, mutată cu un pas.</li></ul>
<p>Alege o variantă, ascult-o și bate-o din palme sau pe o tobă.</p>`,
      demo(el) { claveDemo(el, scope()); },
    },
    {
      id: 'tumbao', title: 'Tumbao (simplificat)', level: 2, minutes: 10,
      html: `<p>Tumbao este tiparul de bază al conga într-un ansamblu latin. Versiunea completă folosește și tonuri înfundate, slap și lovituri <b>palmă-vârf (heel-toe)</b>, iar forma exactă depinde de stil, de aceea o înveți cu un profesor.</p>
<p>Aici exersezi un schelet <b>simplificat</b>: <b>bass</b> pe timpul 2, <b>ton deschis</b> pe 4 și pe „4 și”. Cântă-l întâi singur, apoi cu clava 3-2.</p>
<p class="note">Simplificat: nu e tumbao-ul complet, ci un exercițiu pentru a fixa locul loviturilor.</p>`,
      demo(el) {
        const sc = scope(), g = stageGroove(el, sc, { rows: ['clave', 'bass', 'open'], pats: Object.assign({}, P('tumbao-clave')), bpm: 80, click: false }, 'Oprește rândul „Clave” ca să auzi doar tumbao-ul simplificat.');
        g.setPats(P('tumbao-clave'));
      },
    },
    {
      id: 'martillo', title: 'Martillo la bongo (simplificat)', level: 2, minutes: 10,
      html: `<p>Martillo înseamnă „ciocan” în spaniolă. Este ritmul de bază al bongo-ului: mâinile alternează uniform pe optimi, trecând între cele două tobe.</p>
<p>Aici varianta <b>simplificată</b>: 8 optimi, D pe hembra, S pe macho, începând cu D. În cântarea reală apar accente și variații, pe care le înveți cu un profesor. În aplicație mâna dreaptă cântă hembra, dar poziția reală a tobelor diferă.</p>`,
      demo(el) {
        const sc = scope(), st = { edge: 'open', mid: 'muffled' }, log = h('div.conga-log');
        const kit = bongoKit(sc, { state: st, log });
        el.append(h('div.stage', h('div.scroll-x', { style: { maxWidth: '330px' } }, kit.el), log));
        stageGroove(el, sc, { rows: ['hembra', 'macho'], pats: P('martillo'), hands: ['hembra', 'macho'], bpm: 70, click: true, compact: true }, 'Martillo simplificat.');
      },
    },
    {
      id: 'combinare', title: 'Combinarea cu clava', level: 3, minutes: 12,
      html: `<p>Pune toate straturile împreună: clava ca ghid, tumbao-ul simplificat la conga și martillo-ul simplificat la bongo. Oprește pe rând câte un strat (butonul „activ”) și încearcă să cânți singur peste restul.</p>
<ul><li>Începe doar cu clava și un strat.</li><li>Verifică dacă loviturile tale coincid sau nu cu cele ale clavei: sunt locuri unde cad împreună, altele unde se completează.</li><li>Dacă te pierzi, oprește și reia de la început.</li></ul>`,
      demo(el) { stageGroove(el, scope(), { rows: ['clave', 'bass', 'open', 'hembra', 'macho'], pats: P('toate'), bpm: 75, click: false }, 'Ansamblu simplificat.'); },
    },
    {
      id: 'improvizatie', title: 'Improvizație simplă', level: 3, minutes: 12,
      html: `<p>Regulile unui joc de început, inventate pentru acest exercițiu:</p>
<ol><li>Păstrează tumbao-ul simplificat ca bază.</li><li>Adaugă un singur slap pe un pas liber.</li><li>Revino la tipar în măsura următoare.</li></ol>
<p>Apasă „Variază” pentru a primi 1–2 pași liberi cu slap. Poți să-i modifici și singur din grilă.</p>`,
      demo(el) {
        const sc = scope(), base = P('tumbao-clave');
        const g = stageGroove(el, sc, { rows: ['clave', 'bass', 'open', 'slap'], pats: base, editable: true, bpm: 80, click: false }, 'Atinge celulele ca să le pornești sau oprești.');
        const free = () => { const p = g.getPats(), f = []; for (let i = 0; i < 16; i++) if (p.bass[i] === '.' && p.open[i] === '.' && p.slap[i] === '.') f.push(i); return f; };
        const go = () => { const p = g.getPats(), f = free(), n = 1 + rnd(2), s = p.slap.split(''); for (let k = 0; k < n && f.length; k++) s[f.splice(rnd(f.length), 1)[0]] = 'x'; g.setPats(Object.assign({}, p, { slap: s.join('') })); };
        el.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: go }, 'Variază'), h('button.btn', { type: 'button', onclick: () => g.setPats(base) }, 'Revino la tipar')));
      },
    },
  ];

  /* ------------------------------------------------------------ tab Cântă */
  const KEYS = {
    KeyQ: ['quinto', 'open'], KeyW: ['quinto', 'slap'], KeyE: ['quinto', 'muffled'], KeyR: ['quinto', 'bass'],
    KeyA: ['conga', 'open'], KeyS: ['conga', 'slap'], KeyD: ['conga', 'muffled'], KeyF: ['conga', 'bass'],
    KeyZ: ['tumba', 'open'], KeyX: ['tumba', 'slap'], KeyC: ['tumba', 'muffled'], KeyV: ['tumba', 'bass'],
    KeyU: ['macho', 'open'], KeyI: ['macho', 'slap'], KeyO: ['macho', 'muffled'],
    KeyJ: ['hembra', 'open'], KeyK: ['hembra', 'slap'], KeyL: ['hembra', 'muffled'],
  };
  function tabPlay(el) {
    const sc = scope(), st = { edge: 'open', mid: 'muffled' }, log = h('div.conga-log');
    const kc = congaKit(sc, { state: st, log }), kb = bongoKit(sc, { state: st, log });
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = KEYS[e.code]; if (!k) return;
      if (/INPUT|SELECT|TEXTAREA|BUTTON/.test((e.target && e.target.tagName) || '')) return;
      (k[0] === 'macho' || k[0] === 'hembra' ? kb : kc).hit(k[0], k[1]);
    };
    document.addEventListener('keydown', onKey);
    sc.add(() => document.removeEventListener('keydown', onKey));
    const modes = h('div.row', { style: { gap: '18px' } },
      h('div.col', { style: { gap: '4px' } }, h('span.small.muted', 'Marginea'), seg([['open', 'Deschis'], ['slap', 'Slap'], ['finger', 'Degete']], 'open', (v) => { st.edge = v; }, 'Lovitura de pe margine')),
      h('div.col', { style: { gap: '4px' } }, h('span.small.muted', 'Inelul mijlociu'), seg([['muffled', 'Înfundat'], ['heel', 'Palmă-vârf']], 'muffled', (v) => { st.mid = v; }, 'Lovitura din inelul mijlociu')));
    el.append(
      h('div.stage', h('h3', 'Conga'), modes, h('div.scroll-x', kc.el), h('h3', 'Bongo'), h('div.scroll-x', { style: { maxWidth: '340px' } }, kb.el), log, strokeLegend(),
        h('p.muted.small', { html: 'Taste: quinto <kbd>Q W E R</kbd> · conga <kbd>A S D F</kbd> · tumba <kbd>Z X C V</kbd> (deschis, slap, înfundat, bass) · macho <kbd>U I O</kbd> · hembra <kbd>J K L</kbd> (deschis, slap, înfundat).' })),
      h('div.card', h('h3', 'Clave ca ghid'), h('p.muted.small', 'Pornește clava 3-2 și cântă peste ea. Versiunea 3-2 are loviturile pe pașii 1, 4, 7, 11, 13.'), (function () { const g = groove(sc, { rows: ['clave'], pats: { clave: idx2str(CLAVE.son32) }, bpm: 80, click: true, compact: true }); return h('div.stage', g.el); })()),
      h('div.card', h('h3', 'Metronom'), S.ui.metronome({ bpm: 80, beats: 4 })));
  }

  /* ------------------------------------------------------- tab Ritmuri */
  function tabRhythms(el) {
    const sc = scope(), info = h('p.note'), desc = h('p.muted.small');
    const saved = S.store.get('conga.pats', null) || P('tumbao-clave');
    const g = groove(sc, { rows: ALL_ROWS, pats: saved, editable: true, bpm: 90, onChange: (p) => { S.store.set('conga.pats', p); info.textContent = (p.clave.indexOf('x') >= 0 ? claveInfo(toIdx(p.clave)) : 'Rândul de clave este gol.'); } });
    function toIdx(s) { const a = []; s.split('').forEach((c, i) => { if (c === 'x') a.push(i); }); return a; }
    const presetRow = h('div.row');
    PRESETS.forEach((p) => presetRow.append(h('button.btn', { type: 'button', onclick: () => { g.setPats(p.pats); desc.textContent = p.label + (p.tag ? ' (' + p.tag + ')' : '') + (p.id.includes('tumbao') || p.id === 'toate' || p.id === 'martillo' ? ': schelet de exercițiu, nu tiparul complet.' : '.'); } }, p.label, p.tag ? h('span.chip', { style: { marginLeft: '6px' } }, p.tag) : null)));
    g.setPats(saved);
    el.append(h('div.card', h('h3', 'Preseturi'), presetRow, desc), h('div.stage', g.el, h('div.conga-legend', { html: '<span>Op = deschis</span><span>Sl = slap</span><span>Ba = bass</span><span>Îf = înfundat</span><span>Ma / He = bongo macho / hembra</span><span>× = clave</span>' })), info,
      h('p.muted.small', 'Atinge celulele ca să adaugi sau să scoți lovituri. Grila ta se păstrează în browser.'));
  }

  /* ---------------------------------------------------- tab Antrenament */
  function trainPrecision(box, sc) {
    let mode = S.store.get('conga.prec.mode', 'metro'), running = false;
    const targets = [], errs = [];
    const claveSet = new Set(CLAVE.son32);
    const bar = h('div.conga-bar'), status = h('div.conga-status'), stats = h('div.col', { style: { gap: '4px' } });
    let bpm = 80;
    const met = S.metronome({
      bpm, steps: 16, stepsPerBeat: 4, click: false,
      onSchedule(step, t) {
        if (mode === 'metro') { if (step % 4 === 0) { tick(t, step === 0); targets.push(t); } }
        else { if (claveSet.has(step)) { clave(t); targets.push(t); } if (step % 4 === 0) tick(t, step === 0, 0.03); }
        if (targets.length > 60) targets.shift();
      },
      onStop() { running = false; startB.textContent = 'Pornește'; startB.setAttribute('aria-pressed', 'false'); range.disabled = false; finalize(); },
    });
    sc.add(met.stop);
    const best = () => S.store.get('conga.prec.best.' + mode, null);
    const showStats = () => {
      const last = errs.slice(-16), n = last.length, mean = n ? last.reduce((a, b) => a + Math.abs(b), 0) / n : 0, bias = n ? last.reduce((a, b) => a + b, 0) / n : 0, b = best();
      stats.replaceChildren(
        h('div.row', h('span.conga-big.num', n ? Math.round(mean) + ' ms' : '— ms'), h('span.muted', 'eroare medie absolută (ultimele ' + Math.min(16, n) + ' lovituri)')),
        h('span.small.muted', n ? 'Tendință: ' + (Math.abs(bias) < 8 ? 'echilibrat' : bias > 0 ? 'în medie ' + Math.round(bias) + ' ms în urmă (târziu)' : 'în medie ' + Math.round(-bias) + ' ms înainte (devreme)') : 'Apasă „Pornește” și lovește odată cu sunetul.'),
        h('span.small.muted', 'Record personal (cel puțin 16 lovituri): ' + (b != null ? Math.round(b) + ' ms' : 'încă nimic')));
    };
    function finalize() { if (errs.length >= 16) { const last = errs.slice(-16), mean = last.reduce((a, b) => a + Math.abs(b), 0) / 16, b = best(); if (b == null || mean < b) S.store.set('conga.prec.best.' + mode, mean); } showStats(); }
    function tap() {
      const c = A.ctx(), tm = c.currentTime;
      strike('conga', 'open', { when: tm });
      if (!running || !targets.length) return;
      const lat = isFinite(c.outputLatency) && c.outputLatency < 0.5 ? c.outputLatency : 0, spb = 60 / met.bpm, win = mode === 'metro' ? spb / 2 : spb / 4;
      let bi = -1, bd = 1e9; targets.forEach((x, i) => { const d = Math.abs(tm - lat - x); if (d < bd) { bd = d; bi = i; } });
      if (bd > win) { status.textContent = 'Prea departe de orice lovitură-țintă.'; status.className = 'conga-status bad'; return; }
      const e = (tm - lat - targets[bi]) * 1000; errs.push(e);
      status.textContent = (e >= 0 ? '+' : '') + Math.round(e) + ' ms ' + (Math.abs(e) < 15 ? '· excelent' : e > 0 ? '· târziu' : '· devreme');
      status.className = 'conga-status ' + (Math.abs(e) < 30 ? 'good' : '');
      const dot = h('i', { class: 'last', style: { left: clamp(50 + (e / 150) * 50, 2, 98) + '%' } });
      [...bar.querySelectorAll('i')].forEach((d) => d.classList.remove('last')); bar.append(dot); while (bar.querySelectorAll('i').length > 12) bar.querySelector('i').remove();
      showStats();
    }
    const startB = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (running) { met.stop(); return; } errs.length = 0; targets.length = 0; bar.querySelectorAll('i').forEach((d) => d.remove()); status.textContent = ''; met.bpm = bpm; running = true; met.start(); startB.textContent = 'Oprește'; startB.setAttribute('aria-pressed', 'true'); range.disabled = true; showStats(); } }, 'Pornește');
    const bpmL = h('span.num', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 60, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; met.bpm = bpm; bpmL.textContent = bpm + ' BPM'; } });
    const tapB = h('button.btn.primary.conga-tap', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'Lovește (sau Spațiu)');
    const onKey = (e) => { if ((e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyF') && !e.repeat && !/INPUT|SELECT|TEXTAREA|BUTTON/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); tap(); } };
    document.addEventListener('keydown', onKey); sc.add(() => document.removeEventListener('keydown', onKey));
    box.append(h('div.stage',
      seg([['metro', 'Metronom (pe pătrimi)'], ['clave', 'Clave son 3-2']], mode, (v) => { if (running) met.stop(); mode = v; S.store.set('conga.prec.mode', v); showStats(); }, 'Ținta'),
      h('div.row', startB, range, bpmL), tapB, bar, h('div.conga-barlab', h('span', '← devreme (−150 ms)'), h('span', 'la țintă'), h('span', 'târziu (+150 ms) →')), status, stats,
      h('p.muted.small', 'Măsoară cât de aproape lovești de metronom sau de loviturile clavei. Navigatorul poate raporta latența audio; erorile sub ~20 ms nu sunt de încredere pe orice dispozitiv. Folosește-l pentru a compara tu cu tine.')));
    showStats();
  }

  function genPattern(level) {
    const slots = level === 1 ? [0, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6, 7], n = level === 1 ? 2 + rnd(2) : 3 + rnd(3), pool = slots.slice(), out = [];
    while (out.length < n && pool.length) out.push(pool.splice(rnd(pool.length), 1)[0]);
    return out.sort((a, b) => a - b);
  }
  function trainEcho(box, sc) {
    let level = S.store.get('conga.eco.lvl', 1), bpm = 80, pat = [], done = true, taps = [], t0 = 0, winS = 0, winE = 0, timer = 0, waiting = false;
    const stat = S.store.get('conga.eco', { runde: 0, perfecte: 0, serie: 0, record: 0 });
    const status = h('div.conga-status'), modelRow = h('div.conga-lane'), youRow = h('div.conga-lane'), stats = h('p.small.muted');
    modelRow.style.gridTemplateColumns = youRow.style.gridTemplateColumns = 'repeat(8, minmax(28px, 1fr))';
    const showStats = () => { stats.textContent = 'Runde: ' + stat.runde + ' · perfecte: ' + stat.perfecte + ' · serie curentă: ' + stat.serie + ' · cea mai bună serie: ' + stat.record; };
    const cellsFor = (row) => { row.replaceChildren(); return Array.from({ length: 8 }, (_, i) => { const c = h('div.conga-cell' + (i % 2 === 0 ? '.beat' : ''), ''); row.append(c); return c; }); };
    let mc = cellsFor(modelRow), yc = cellsFor(youRow);
    const m = S.metronome({
      bpm, steps: 16, stepsPerBeat: 2, click: false,
      onSchedule(step, t) {
        if (done) return;
        const spb = 60 / bpm;
        if (step === 0) { t0 = t; winS = t + 4 * spb - 0.15; winE = t + 8 * spb - 0.1; timer = setTimeout(finish, (winE + 0.35 - A.now()) * 1000); }
        if (step % 2 === 0) tick(t, step % 8 === 0, 0.07);
        if (step < 8 && pat.includes(step)) strike('conga', 'open', { when: t });
        if (step === 15) done = true;
      },
    });
    sc.add(() => { clearTimeout(timer); m.stop(); });
    function start() {
      clearTimeout(timer); m.stop(); pat = genPattern(level); done = false; taps = []; waiting = true; bpm = +speed.value; m.bpm = bpm;
      mc = cellsFor(modelRow); yc = cellsFor(youRow);
      status.textContent = 'Ascultă prima măsură, apoi repetă în a doua.'; status.className = 'conga-status';
      m.start();
    }
    function finish() {
      m.stop(); done = true; waiting = false;
      const spb = 60 / bpm, tol = Math.min(0.14, spb * 0.22), base = t0 + 4 * spb, exp = pat.map((s) => base + s * spb / 2), used = new Set(), res = [];
      exp.forEach((e) => { let bi = -1, bd = 1e9; taps.forEach((x, i) => { const d = Math.abs(x - e); if (!used.has(i) && d < bd) { bd = d; bi = i; } }); if (bi >= 0 && bd <= tol) { used.add(bi); res.push((taps[bi] - e) * 1000); } else res.push(null); });
      const hits = res.filter((x) => x != null).length, extra = taps.length - hits, perfect = hits === pat.length && extra === 0;
      pat.forEach((s, i) => { mc[s].style.background = '#e0a443'; mc[s].textContent = 'Op'; });
      taps.forEach((x, i) => { const s = clamp(Math.round((x - base) / (spb / 2)), 0, 7), ok = used.has(i); yc[s].style.background = ok ? '#5fc391' : '#ef7d70'; yc[s].textContent = ok ? 'Op' : '×'; });
      stat.runde++; if (perfect) { stat.perfecte++; stat.serie++; stat.record = Math.max(stat.record, stat.serie); } else stat.serie = 0;
      S.store.set('conga.eco', stat);
      const mean = res.filter((x) => x != null);
      status.textContent = perfect ? 'Perfect! Toate cele ' + pat.length + ' lovituri au fost la locul lor (abatere medie ' + Math.round(mean.reduce((a, b) => a + Math.abs(b), 0) / mean.length) + ' ms).' : hits + ' din ' + pat.length + ' lovituri la locul lor' + (extra > 0 ? ', ' + extra + ' în plus sau mutate' : '') + '. Încearcă din nou.';
      status.className = 'conga-status ' + (perfect ? 'good' : 'bad'); showStats();
    }
    function tap() {
      const c = A.ctx(), tm = c.currentTime; strike('conga', 'open', { when: tm });
      if (waiting && tm - (isFinite(c.outputLatency) && c.outputLatency < 0.5 ? c.outputLatency : 0) >= winS && tm <= winE) taps.push(tm - (isFinite(c.outputLatency) && c.outputLatency < 0.5 ? c.outputLatency : 0));
    }
    const speed = h('select.input', { 'aria-label': 'Tempo' }, [60, 70, 80, 90].map((b) => h('option', { value: b, selected: b === 80 }, b + ' BPM')));
    const tapB = h('button.btn.primary.conga-tap', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'Lovește (sau Spațiu)');
    const onKey = (e) => { if ((e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyF') && !e.repeat && !/INPUT|SELECT|TEXTAREA|BUTTON/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); tap(); } };
    document.addEventListener('keydown', onKey); sc.add(() => document.removeEventListener('keydown', onKey));
    box.append(h('div.stage',
      h('div.row', seg([[1, 'Ușor (pe timpi)'], [2, 'Mediu (optimi)']], level, (v) => { level = v; S.store.set('conga.eco.lvl', v); }, 'Dificultate'), speed),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: start }, 'Ascultă și repetă')), tapB,
      h('div.conga-head', 'Modelul'), modelRow, h('div.conga-head', 'Tu'), youRow, status, stats,
      h('p.muted.small', 'Prima măsură: modelul cântat de aplicație, cu pulsul marcat. A doua: repetă-l. Toleranța este de circa ±140 ms.')));
    showStats();
  }

  function trainEar(box, sc) {
    let withMuf = S.store.get('conga.auz.muf', false), cur = null, answered = true, curDrum = 'conga';
    const stat = S.store.get('conga.auz', { ok: 0, tot: 0, serie: 0, record: 0 });
    const status = h('div.conga-status'), stats = h('p.small.muted'), answers = h('div.row');
    const showStats = () => { stats.textContent = 'Corecte: ' + stat.ok + ' din ' + stat.tot + ' · serie: ' + stat.serie + ' · cea mai bună serie: ' + stat.record; };
    const strokes = () => (withMuf ? ['open', 'slap', 'bass', 'muffled'] : ['open', 'slap', 'bass']);
    function buildAns() { answers.replaceChildren(); strokes().forEach((s) => answers.append(h('button.btn', { type: 'button', onclick: () => answer(s) }, STROKES[s].ro))); }
    function next() { const pool = strokes(); cur = pool[rnd(pool.length)]; curDrum = ['quinto', 'conga', 'tumba'][rnd(3)]; answered = false; status.textContent = 'Ce lovitură ai auzit?'; status.className = 'conga-status'; strike(curDrum, cur); }
    function answer(s) {
      if (answered || !cur) return; answered = true; stat.tot++;
      const ok = s === cur; if (ok) { stat.ok++; stat.serie++; stat.record = Math.max(stat.record, stat.serie); } else stat.serie = 0;
      S.store.set('conga.auz', stat); showStats();
      status.textContent = ok ? 'Corect: ' + STROKES[cur].ro + ' (' + DR[curDrum].n + ').' : 'Greșit. Era ' + STROKES[cur].ro + ' (' + DR[curDrum].n + ').'; status.className = 'conga-status ' + (ok ? 'good' : 'bad');
    }
    buildAns();
    box.append(h('div.stage',
      seg([[false, 'Deschis · slap · bass'], [true, '+ înfundat']], withMuf, (v) => { withMuf = v; S.store.set('conga.auz.muf', v); cur = null; answered = true; status.textContent = ''; buildAns(); }, 'Alegeri'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: next }, 'Sunet nou'), h('button.btn', { type: 'button', onclick: () => { if (cur) strike(curDrum, cur); } }, 'Repetă sunetul')),
      answers, status, stats, h('p.muted.small', 'Toba se alege aleatoriu (quinto, conga sau tumba), ca să asculți timbrul, nu înălțimea.')));
    showStats();
  }

  function tabTrain(el) {
    const wrap = h('div.col'), body = h('div.col');
    let sc = null;
    const show = (id) => {
      if (sc) sc.run(); sc = scope(); body.replaceChildren();
      ({ prec: trainPrecision, echo: trainEcho, ear: trainEar })[id](body, sc);
    };
    wrap.append(seg([['prec', 'Precizie în ms'], ['echo', 'Ecou ritmic'], ['ear', 'Auz: deschis, slap, bass']], 'prec', show, 'Exercițiu'), body);
    el.append(wrap); show('prec');
  }

  /* --------------------------------------------------- tab Referințe */
  function tabRef(el) {
    const claveRows = Object.keys(CLAVE).map((k) => `<tr><td>${CLAVE_NAME[k]}</td><td><code>${grp4(idx2str(CLAVE[k]))}</code></td><td>${CLAVE[k].map((i) => i + 1).join(', ')}</td><td>${claveGaps(CLAVE[k]).join(' + ')}</td></tr>`).join('');
    el.append(h('div.conga-ref.col', { style: { gap: '22px' } },
      h('div.card', h('h3', 'Instrumentele'), h('div.scroll-x', { html: `<table><tr><th>Instrument</th><th>Rol</th><th>Sunet în aplicație</th></tr>
<tr><td>Quinto</td><td>cea mai acută conga</td><td>~330 Hz</td></tr><tr><td>Conga</td><td>conga medie</td><td>~250 Hz</td></tr><tr><td>Tumbadora (tumba)</td><td>cea mai gravă</td><td>~190 Hz</td></tr>
<tr><td>Bongo macho</td><td>tobă mică, acută</td><td>~440 Hz</td></tr><tr><td>Bongo hembra</td><td>tobă mare, mai gravă</td><td>~330 Hz</td></tr></table>` }), h('p.muted.small', 'Frecvențele sunt valori aproximative folosite de aplicație, nu un acordaj prescris. Acordajul real se alege după ansamblu și după gustul instrumentistului.')),
      h('div.card', h('h3', 'Loviturile'), h('div.scroll-x', { html: `<table><tr><th>Română</th><th>Termen original</th><th>Cum</th></tr>
<tr><td>Ton deschis</td><td>open tone</td><td>degetele lovesc lângă margine și ricoșează; sunet rotund, lung</td></tr>
<tr><td>Ton înfundat</td><td>muffled / closed tone</td><td>mâna rămâne pe piele; sunet scurt, sec</td></tr>
<tr><td>Slap</td><td>slap</td><td>degete în cupă lângă margine; pocnet acut</td></tr>
<tr><td>Ton grav</td><td>bass tone</td><td>palma spre centru; sunet adânc</td></tr>
<tr><td>Palmă-vârf</td><td>heel-toe</td><td>călcâiul palmei apoi vârful degetelor, rapid; apare în tumbao</td></tr>
<tr><td>Vârfuri de degete</td><td>finger</td><td>lovitură ușoară cu vârfurile degetelor</td></tr></table>` }), h('p.muted.small', 'Mâna dreaptă = D, mâna stângă = S. Descrierile sunt simplificate: pentru gest cere un profesor.')),
      h('div.card', h('h3', 'Clave (pași în 16, numărați de la 1)'), h('div.scroll-x', { html: `<table><tr><th>Tipar</th><th>Pași</th><th>Lovituri la pașii</th><th>Distanțe</th></tr>${claveRows}</table>` }),
        h('p.muted.small', 'Fiecare tipar are 5 lovituri, grupate 3+2 (3-2) sau 2+3 (2-3) între cele două jumătăți ale măsurii; suma distanțelor este 16.')),
      h('div.card', h('h3', 'Ritmuri din aplicație (simplificate)'), h('div.scroll-x', { html: `<table><tr><th>Ritm</th><th>Pași (16)</th></tr>
<tr><td>Tumbao simplificat · bass pe 2</td><td><code>${grp4('....x...........')}</code></td></tr>
<tr><td>Tumbao simplificat · deschis pe 4 și 4 și</td><td><code>${grp4('............x.x.')}</code></td></tr>
<tr><td>Martillo simplificat · D (hembra)</td><td><code>${grp4('x...x...x...x...')}</code></td></tr>
<tr><td>Martillo simplificat · S (macho)</td><td><code>${grp4('..x...x...x...x.')}</code></td></tr></table>` }), h('p.muted.small', 'Acestea sunt scheleturi de exercițiu: nu reproduc tiparele complete, care se învață cu un profesor.')),
      h('div.card', h('h3', 'Glosar'), h('ul', { style: { margin: 0, paddingLeft: '1.2em', display: 'flex', flexDirection: 'column', gap: '6px' }, html: '<li><b>Clave</b>: în spaniolă „cheie”; numele ritmului-ghid și al celor două bețe de lemn.</li><li><b>Tumbao</b>: tiparul de bază al conga.</li><li><b>Martillo</b>: „ciocan”; ritmul de bază al bongo-ului.</li><li><b>Macho / hembra</b>: „mascul” / „femelă”: toba mică și cea mare a bongo-ului.</li><li><b>3-2 / 2-3</b>: ordinea jumătăților clavei (cea cu trei lovituri prima sau a doua).</li><li><b>D / S</b>: mâna dreaptă / stângă.</li>' })),
      h('div.card', h('h3', 'Sănătate'), h('p', 'Nu lovi cu forță, nu cânta cu mâinile obosite sau dureroase, ia pauze, încălzește încheieturile și ține unghiile scurte. La dureri persistente, oprește-te și cere sfatul unui specialist.'))));
  }

  S.register({
    id: 'conga', name: 'Conga', family: 'Percuție',
    tagline: 'Tobe cubaneze cântate cu mâinile: conga, bongo, clave.',
    intro: 'Învață sunetele de bază ale conga și bongo, cântă alături de clave și exersează ritmuri simple, pas cu pas.',
    lessons: LESSONS,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'ritmuri', label: 'Ritmuri', render: tabRhythms },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'referinte', label: 'Referințe', render: tabRef },
    ],
  });
})();
