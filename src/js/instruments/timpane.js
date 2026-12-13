/* SPDX-License-Identifier: Apache-2.0 */
/* Timpane (set de 4, acordabile prin pedală). Modul de sine stătător. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date ---------- */
  // Ambitusuri ORIENTATIVE (variază după producător): fiecare timpan acoperă aprox. o cvintă (7 semitonuri).
  const DRUMS = [
    { d: 32, lo: 38, r: 96 }, // Re2–La2
    { d: 29, lo: 41, r: 86 }, // Fa2–Do3
    { d: 26, lo: 46, r: 77 }, // Si♭2–Fa3
    { d: 23, lo: 50, r: 68 }, // Re3–La3
  ];
  const DEFAULT_TUN = [43, 48, 50, 55]; // exemplu didactic: Sol2, Do3, Re3, Sol3
  const SOL = 43, DO = 48; // Sol2 (dominantă) și Do3 (tonică)
  const RO = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const LETF = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
  const oct = (m) => Math.floor(m / 12) - 1;
  const nm = (m) => RO[((m % 12) + 12) % 12] + oct(m);
  const en = (m) => EN[((m % 12) + 12) % 12] + oct(m);
  const full = (m) => nm(m) + ' (' + en(m) + ')';
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const rng = (i) => full(DRUMS[i].lo) + '–' + full(DRUMS[i].lo + 7);
  const DYN = [
    { k: 'pp', v: 0.14, n: 'pianissimo (foarte încet)' }, { k: 'p', v: 0.3, n: 'piano (încet)' },
    { k: 'mf', v: 0.52, n: 'mezzoforte (mediu)' }, { k: 'f', v: 0.76, n: 'forte (tare)' }, { k: 'ff', v: 1, n: 'fortissimo (foarte tare)' },
  ];
  const cents = (m) => { const n = Math.round(m), c = Math.round((m - n) * 100); return { n, c }; };
  const cent = (c) => (c === 0 ? '±0' : (c > 0 ? '+' : '−') + Math.abs(c)) + ' cenți';
  const st = (k, f) => S.store.get('timpane.' + k, f), sv = (k, v) => S.store.set('timpane.' + k, v);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- CSS ---------- */
  if (!document.getElementById('timpane-css')) {
    const css = document.createElement('style'); css.id = 'timpane-css';
    css.textContent = `
.timpane-svg{width:100%;height:auto;display:block;max-width:760px;margin:0 auto;user-select:none;-webkit-user-select:none}
.timpane-drum{cursor:pointer;touch-action:none}
.timpane-drum:focus-visible .timpane-head{stroke:#e0a443;stroke-width:3}
.timpane-ring{fill:none;stroke:#e0a443;stroke-width:3;opacity:0;transform-box:fill-box;transform-origin:center}
.timpane-ring.go{animation:timpane-ring .45s ease-out}
@keyframes timpane-ring{0%{opacity:.9;transform:scale(.9)}100%{opacity:0;transform:scale(1.18)}}
.timpane-lbl{fill:#3a2a14;font:700 15px var(--font-body);text-anchor:middle;pointer-events:none}
.timpane-lbl2{fill:#d9e2dd;font:600 13px var(--font-body);text-anchor:middle;pointer-events:none}
.timpane-ctl{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.timpane-ctl .card{padding:12px;gap:8px}
.timpane-ctl input[type=range],.timpane-wide{width:100%;min-height:36px}
.timpane-btns{display:flex;flex-wrap:wrap;gap:8px}
.timpane-btns .btn{min-height:40px}
.timpane-cells{display:flex;gap:6px;padding:4px 2px}
.timpane-cell{flex:0 0 auto;min-width:46px;border:1px solid var(--line);border-radius:10px;padding:6px 4px;text-align:center;background:var(--surface);font-size:.85rem}
.timpane-cell b{display:block;font-size:1rem}
.timpane-cell.f{border-color:var(--brass);background:var(--brass-soft)}
.timpane-cell.p{opacity:.8}
.timpane-cell.z{opacity:.45}
.timpane-cell.cur{outline:3px solid var(--spruce);outline-offset:1px}
.timpane-meter{position:relative;height:34px;border:1px solid var(--line);border-radius:8px;background:var(--surface);overflow:hidden}
.timpane-meter i{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:var(--brass);transition:left .08s}
.timpane-meter u{position:absolute;left:50%;top:0;bottom:0;width:2px;background:var(--good);text-decoration:none}
.timpane-big{min-height:72px;font-size:1.1rem;width:100%}
.timpane-staff{width:100%;max-width:620px;height:auto;display:block}
.timpane-staff .on{fill:#c8791a;stroke:#c8791a}
.timpane-part[aria-pressed=true]{background:var(--brass-soft);border-color:var(--brass)}
.timpane-res td,.timpane-res th{padding:3px 8px;text-align:left}
`;
    document.head.append(css);
  }

  /* ---------- motor de sunet ---------- */
  // Sinus cu glide la lovitură (pitch drop mic), parțiale ~1; ~1,5; ~2 (nearmonic ușor), zgomot scurt de atac, decay lung (~2 s).
  function strike(m, vel, o) {
    o = o || {};
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), spot = o.spot == null ? 0.68 : o.spot;
    const sweet = Math.max(0, 1 - Math.abs(spot - 0.68) / 0.68), bright = Math.min(1, spot * 1.15);
    const amp = 0.5 * Math.pow(vel, 1.25), ts = o.tauScale || 1, f = hz(m);
    const g = c.createGain(); g.gain.value = 1; g.connect(A.out);
    const parts = [
      { r: 1, a: 0.5 + 0.5 * sweet, tau: 0.55 }, { r: 1.503, a: 0.3 * (0.35 + 0.65 * bright), tau: 0.33 }, { r: 2.006, a: 0.14 * bright, tau: 0.2 },
    ];
    const oscs = parts.map((p) => {
      const osc = c.createOscillator(), e = c.createGain(), tau = p.tau * ts;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * p.r * (1.012 + 0.03 * vel), t);
      osc.frequency.exponentialRampToValueAtTime(f * p.r, t + 0.12);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(p.a * amp, t + 0.004); e.gain.setTargetAtTime(0, t + 0.004, tau);
      osc.connect(e); e.connect(g); osc.start(t); osc.stop(t + Math.min(6, tau * 9 + 0.2));
      osc.ratio = p.r; return osc;
    });
    A.noise({ when: t, dur: 0.05, gain: 0.2 * vel * (0.4 + 0.6 * bright), filter: 'bandpass', freq: 500 + 2600 * bright, q: 0.9 });
    let dead = false;
    const v = {
      damp() {
        if (dead) return; dead = true; const n = c.currentTime;
        g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.setTargetAtTime(0, n, 0.025);
      },
      setMidi(mm) { if (dead) return; const n = c.currentTime; oscs.forEach((os) => os.frequency.setTargetAtTime(hz(mm) * os.ratio, n, 0.03)); },
    };
    setTimeout(() => { dead = true; }, 6000);
    return v;
  }
  function ref(m, dur) { return A.tone(hz(m), { type: 'sine', dur: dur || 1.2, attack: 0.03, release: 0.25, gain: 0.2 }); }
  function click(t, acc) { A.tone(acc ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.1, release: 0.03 }); }

  /* ---------- SVG ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  let gid = 0;
  function sx(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    kids.forEach((c) => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  }
  function kit(ids, o) {
    o = o || {};
    const uid = 'tp' + (++gid), gap = 14, pad = 18; let x = pad;
    const pos = ids.map((i) => { const r = DRUMS[i].r, cx = x + r; x += 2 * r + gap; return { i, cx, r }; });
    const W = x - gap + pad, H = 330, cy = 112;
    const svg = sx('svg', { viewBox: `0 0 ${W} ${H}`, class: 'timpane-svg', role: 'group', 'aria-label': 'Timpane' });
    svg.append(sx('defs', null,
      sx('linearGradient', { id: uid + 'b', x1: 0, x2: 1, y1: 0, y2: 0 }, sx('stop', { offset: 0, 'stop-color': '#7a4318' }), sx('stop', { offset: 0.35, 'stop-color': '#d08a4b' }), sx('stop', { offset: 1, 'stop-color': '#6a3813' })),
      sx('radialGradient', { id: uid + 'h', cx: '50%', cy: '45%', r: '60%' }, sx('stop', { offset: 0, 'stop-color': '#f1e8d2' }), sx('stop', { offset: 1, 'stop-color': '#d6c8a4' }))));
    const api = { svg, drums: {} };
    pos.forEach(({ i, cx, r }) => {
      const ry = r * 0.38, g = sx('g', { class: 'timpane-drum', tabindex: 0, role: 'button', 'aria-label': 'Timpan de ' + DRUMS[i].d + ' inci' });
      const bowl = sx('path', { d: `M${cx - r},${cy} C${cx - r},${cy + r * 1.0} ${cx - r * 0.4},${cy + r * 1.15} ${cx},${cy + r * 1.15} C${cx + r * 0.4},${cy + r * 1.15} ${cx + r},${cy + r * 1.0} ${cx + r},${cy} Z`, fill: `url(#${uid}b)`, stroke: '#4a2a10', 'stroke-width': 2 });
      const rim = sx('ellipse', { cx, cy, rx: r + 3, ry: ry + 3, fill: '#a9a9a0', stroke: '#6d6d66', 'stroke-width': 2 });
      const head = sx('ellipse', { class: 'timpane-head', cx, cy, rx: r - 4, ry: ry - 3, fill: `url(#${uid}h)`, stroke: '#9c8c68', 'stroke-width': 1.5 });
      const ring = sx('ellipse', { class: 'timpane-ring', cx, cy, rx: r, ry });
      g.append(bowl, rim, head);
      if (o.guide) g.append(sx('ellipse', { cx, cy, rx: (r - 4) * 0.68, ry: (ry - 3) * 0.68, fill: 'none', stroke: '#8a7a56', 'stroke-width': 1.2, 'stroke-dasharray': '5 5', opacity: 0.6, 'pointer-events': 'none' }));
      const lbl = sx('text', { class: 'timpane-lbl', x: cx, y: cy + 5 }, '');
      g.append(ring, lbl, sx('text', { class: 'timpane-lbl2', x: cx, y: cy + r * 0.78 + 18, fill: '#fff' }, DRUMS[i].d + '″'));
      svg.append(g);
      const by = cy + r * 1.15, py = H - 38;
      svg.append(sx('line', { x1: cx, y1: by - 4, x2: cx, y2: py - 22, stroke: '#8a9a94', 'stroke-width': 5 }),
        sx('rect', { x: cx - 36, y: py - 22, width: 72, height: 18, rx: 5, fill: '#2a3a36', stroke: '#5d716a' }));
      const mk = sx('rect', { x: cx - 8, y: py - 26, width: 16, height: 26, rx: 4, fill: '#e0a443' });
      svg.append(mk, sx('text', { class: 'timpane-lbl2', x: cx - 36, y: py + 18, 'text-anchor': 'start' }, 'grav'), sx('text', { class: 'timpane-lbl2', x: cx + 36, y: py + 18, 'text-anchor': 'end' }, 'acut'));
      const place = (ev) => {
        const b = head.getBoundingClientRect(), dx = (ev.clientX - (b.left + b.width / 2)) / (b.width / 2), dy = (ev.clientY - (b.top + b.height / 2)) / (b.height / 2);
        return Math.min(1, Math.hypot(dx, dy));
      };
      g.addEventListener('pointerdown', (ev) => { ev.preventDefault(); try { g.setPointerCapture(ev.pointerId); } catch (e) { /* */ } o.onHit && o.onHit(i, place(ev), ev); });
      const up = (ev) => { o.onRelease && o.onRelease(i, ev); };
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (!ev.repeat) o.onHit && o.onHit(i, 0.68, ev); } });
      g.addEventListener('keyup', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') up(ev); });
      api.drums[i] = {
        label(a, b) { lbl.textContent = a; },
        ring() { ring.classList.remove('go'); void ring.getBoundingClientRect(); ring.classList.add('go'); },
        pedal(fr) { mk.setAttribute('x', cx - 36 + 4 + fr * (72 - 8 - 16)); },
      };
    });
    return api;
  }

  /* ---------- player generic (set de timpane cu controale) ---------- */
  function player(root, cfg) {
    const ids = cfg.ids || [0, 1, 2, 3];
    const tun = (cfg.tun || (cfg.persist ? st('tun', null) : null) || DEFAULT_TUN).slice();
    DRUMS.forEach((d, i) => { tun[i] = clamp(tun[i] == null ? DEFAULT_TUN[i] : tun[i], d.lo, d.lo + 7); });
    const state = { dyn: cfg.dyn === false ? 2 : st('dyn', 2), tun };
    const ringing = [[], [], [], []], rolls = {};
    const sliders = {}, reads = {};
    const k = kit(ids, {
      guide: cfg.guide,
      onHit(i, spot) { A.ctx(); hit(i, DYN[state.dyn].v, spot); startRoll(i, spot); },
      onRelease(i) { stopRoll(i); },
    });
    function hit(i, vel, spot, o) {
      const v = strike(state.tun[i], vel, Object.assign({ spot }, o));
      ringing[i] = ringing[i].filter((x) => x.t > Date.now() - 5500); ringing[i].push({ v, t: Date.now() });
      k.drums[i] && k.drums[i].ring();
      cfg.onHit && cfg.onHit(i, vel, spot);
      return v;
    }
    function startRoll(i, spot) {
      stopRoll(i);
      const t0 = setTimeout(() => {
        let n = 0;
        rolls[i] = setInterval(() => { n++; hit(i, DYN[state.dyn].v * (0.5 + 0.12 * Math.sin(n)), spot == null ? 0.68 : spot, { tauScale: 0.4 }); }, 62);
      }, 380);
      rolls[i] = { timeout: t0 };
    }
    function stopRoll(i) { const r = rolls[i]; if (!r) return; if (r.timeout) clearTimeout(r.timeout); else clearInterval(r); delete rolls[i]; }
    function damp(i) { (i == null ? [0, 1, 2, 3] : [i]).forEach((j) => { ringing[j].forEach((x) => x.v.damp()); ringing[j] = []; }); }
    function refresh(i) {
      const m = state.tun[i], cc = cents(m), d = k.drums[i]; if (!d) return;
      d.label(nm(Math.round(m)));
      d.pedal((m - DRUMS[i].lo) / 7);
      if (sliders[i]) { sliders[i].value = Math.round((m - DRUMS[i].lo) * 100); reads[i].textContent = full(cc.n) + (cc.c ? ' ' + cent(cc.c) : ''); }
    }
    function setTun(i, m) {
      state.tun[i] = clamp(m, DRUMS[i].lo, DRUMS[i].lo + 7);
      ringing[i].forEach((x) => x.v.setMidi(state.tun[i])); refresh(i);
      if (cfg.persist) sv('tun', state.tun);
      cfg.onTune && cfg.onTune(i, state.tun[i]);
    }
    root.append(h('div.stage', k.svg,
      cfg.hint && h('p.muted.small', { style: { textAlign: 'center', margin: 0 } }, cfg.hint)));
    const bar = h('div.timpane-btns');
    if (cfg.dyn !== false) {
      DYN.forEach((d, j) => { const b = h('button.btn', { type: 'button', 'aria-pressed': String(state.dyn === j), title: d.n, onclick: () => { state.dyn = j; sv('dyn', j); bar.querySelectorAll('[data-dyn]').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.dyn === j))); } }, d.k); b.dataset.dyn = j; bar.append(b); });
    }
    if (cfg.damp !== false) bar.append(h('button.btn', { type: 'button', onclick: () => damp() }, 'Amortizează tot'));
    if (cfg.reset) bar.append(h('button.btn', { type: 'button', onclick: () => { ids.forEach((i) => setTun(i, DEFAULT_TUN[i])); } }, 'Acordaj Do–Sol (exemplu)'));
    if (bar.children.length) root.append(h('div.row', { style: { marginTop: '10px' } }, bar));
    if (cfg.sliders) {
      const ctl = h('div.timpane-ctl');
      ids.forEach((i) => {
        const d = DRUMS[i], rd = h('b.num', ''); reads[i] = rd;
        const sl = h('input', { type: 'range', min: 0, max: 700, step: 1, 'aria-label': 'Pedala timpanului de ' + d.d + ' inci', oninput: () => setTun(i, d.lo + sl.value / 100) });
        sliders[i] = sl;
        ctl.append(h('div.card',
          h('div.row', { style: { justifyContent: 'space-between' } }, h('span', d.d + '″'), rd),
          h('div.muted.small', 'Ambitus orientativ: ' + rng(i)), sl,
          h('div.timpane-btns',
            h('button.btn', { type: 'button', onclick: () => setTun(i, Math.round(state.tun[i]) - 1) }, '−1 semiton'),
            h('button.btn', { type: 'button', onclick: () => setTun(i, Math.round(state.tun[i]) + 1) }, '+1 semiton'),
            h('button.btn', { type: 'button', onclick: () => setTun(i, Math.round(state.tun[i])) }, 'Nota exactă'))));
      });
      root.append(ctl);
    }
    ids.forEach(refresh);
    if (cfg.keys) {
      const kd = (e) => {
        if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
        const n = '1234'.indexOf(e.key);
        if (n >= 0 && n < ids.length && !e.repeat) { A.ctx(); hit(ids[n], DYN[state.dyn].v, 0.68); }
        else if (e.key === 'x' || e.key === 'X') damp();
      };
      window.addEventListener('keydown', kd); S.onLeave(() => window.removeEventListener('keydown', kd));
    }
    S.onLeave(() => { Object.keys(rolls).forEach(stopRoll); damp(); });
    return { hit, setTun, damp, state, kit: k };
  }

  /* ---------- portativ în cheia Fa ---------- */
  function staff(bars, beats, opt) {
    // bars: [[{m, dur, roll}]]; 2 măsuri pe sistem
    opt = opt || {};
    const barW = beats * 52 + 30, per = opt.per || 2, sysH = 130, yb0 = 88;
    const W = 84 + per * barW + 10, n = Math.ceil(bars.length / per), H = n * sysH;
    const svg = sx('svg', { class: 'timpane-staff', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': opt.label || 'Portativ în cheia Fa' });
    const heads = [];
    const posOf = (m) => { const ln = LETF[((m % 12) + 12) % 12] + oct(m) * 7; return ln - 18; };
    for (let s = 0; s < n; s++) {
      const yb = yb0 + s * sysH, x0 = 8, x1 = 84 + per * barW;
      for (let l = 0; l < 5; l++) svg.append(sx('line', { x1: x0, x2: x1, y1: yb - l * 12, y2: yb - l * 12, stroke: 'currentColor', 'stroke-width': 1.2 }));
      svg.append(sx('line', { x1: x0, x2: x0, y1: yb, y2: yb - 48, stroke: 'currentColor', 'stroke-width': 1.5 }));
      // cheia Fa (desen simplificat)
      const fy = yb - 36;
      svg.append(sx('path', { d: `M${x0 + 16},${fy} m-5,0 a5,5 0 1 1 10,0 C${x0 + 32},${fy - 2} ${x0 + 30},${fy + 22} ${x0 + 8},${fy + 38}`, fill: 'none', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linecap': 'round' }),
        sx('circle', { cx: x0 + 16, cy: fy, r: 5, fill: 'currentColor' }),
        sx('circle', { cx: x0 + 38, cy: fy - 6, r: 2.4, fill: 'currentColor' }), sx('circle', { cx: x0 + 38, cy: fy + 6, r: 2.4, fill: 'currentColor' }));
      if (s === 0 && opt.time) {
        svg.append(sx('text', { x: 68, y: yb - 26, 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle', fill: 'currentColor', 'font-family': 'serif' }, opt.time[0]),
          sx('text', { x: 68, y: yb - 2, 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle', fill: 'currentColor', 'font-family': 'serif' }, opt.time[1]));
      }
      for (let b = 0; b < per; b++) {
        const bi = s * per + b, bx = 84 + b * barW; if (bi >= bars.length) break;
        const xr = bx + barW;
        svg.append(sx('line', { x1: xr, x2: xr, y1: yb, y2: yb - 48, stroke: 'currentColor', 'stroke-width': bi === bars.length - 1 ? 3 : 1.5 }));
        let t = 0;
        bars[bi].forEach((nt) => {
          const x = bx + 20 + (t / beats) * (barW - 36), p = posOf(nt.m), y = yb - p * 6;
          for (let q = -2; q >= p - 0; q -= 2) if (q >= p) svg.append(sx('line', { x1: x - 11, x2: x + 11, y1: yb - q * 6, y2: yb - q * 6, stroke: 'currentColor', 'stroke-width': 1.2 }));
          for (let q = 10; q <= p; q += 2) svg.append(sx('line', { x1: x - 11, x2: x + 11, y1: yb - q * 6, y2: yb - q * 6, stroke: 'currentColor', 'stroke-width': 1.2 }));
          const open = nt.dur >= 2, grp = sx('g', { class: 'timpane-note', fill: 'currentColor', stroke: 'currentColor' });
          const head = sx('ellipse', { cx: x, cy: y, rx: 6.6, ry: 4.8, transform: `rotate(-20 ${x} ${y})`, fill: open ? 'var(--paper)' : 'currentColor', 'stroke-width': 1.8 });
          grp.append(head);
          const up = p < 4;
          if (nt.dur < 4) {
            const sxp = up ? x + 6 : x - 6, ey = up ? y - 34 : y + 34;
            grp.append(sx('line', { x1: sxp, x2: sxp, y1: y, y2: ey, 'stroke-width': 1.6 }));
            if (nt.dur < 1) grp.append(sx('path', { d: up ? `M${sxp},${ey} q10,8 6,18` : `M${sxp},${ey} q10,-8 6,-18`, fill: 'none', 'stroke-width': 1.8 }));
            if (nt.roll) for (let z = 0; z < 3; z++) { const yy = up ? ey + 8 + z * 6 : ey - 8 - z * 6; grp.append(sx('line', { x1: sxp - 5, x2: sxp + 5, y1: yy + 4, y2: yy - 4, 'stroke-width': 2 })); }
          } else if (nt.roll) for (let z = 0; z < 3; z++) grp.append(sx('line', { x1: x - 5, x2: x + 5, y1: y - 12 - z * 5 + 4, y2: y - 12 - z * 5 - 4, 'stroke-width': 2 }));
          svg.append(grp); heads.push(grp);
          t += nt.dur;
        });
      }
    }
    return { svg, heads };
  }

  /* ---------- piese originale ---------- */
  function parse(str) {
    return str.split('|').map((b) => b.trim().split(/\s+/).map((tk) => { const mm = /^([CG])([\d.]+)(r?)$/.exec(tk); return { m: mm[1] === 'C' ? DO : SOL, dur: +mm[2], roll: !!mm[3] }; }));
  }
  const PIECES = [
    { id: 'mars', title: 'Marș mic', beats: 4, bpm: 92, str: 'C1 C1 G1 G1|C1 G1 C2|C.5 C.5 C1 G.5 G.5 G1|C4r',
      desc: 'Tonică (Do) și dominantă (Sol) în pătrimi și optimi. Ultima măsură este un tremolo lung pe Do.' },
    { id: 'vals', title: 'Vals în Do', beats: 3, bpm: 126, str: 'C1 G1 G1|C1 G1 G1|G1 G1 C1|C2r C1',
      desc: 'În 3/4: Do pe prima parte, Sol pe celelalte. Cântă prima parte mai apăsat și celelalte mai ușor.' },
    { id: 'fanfara', title: 'Fanfară și cadență', beats: 4, bpm: 100, str: 'C1 C.5 C.5 G1 G1|C.5 C.5 C.5 C.5 G2|G1 G1 C1 C1|C4r',
      desc: 'Un mic semnal de fanfară, apoi o cadență de la Sol la Do și un tremolo final.' },
  ];
  PIECES.forEach((p) => { p.bars = parse(p.str); });

  /* ---------- ritmuri ---------- */
  // Jetoane: T/t tonică (forte/piano), D/d dominantă, '.' pauză, ~T / ~D tremolo pe durata unui pas.
  const PATS = [
    { n: 'Marș în patru', b: 4, spb: 1, bpm: 100, s: 'T . D .', d: 'Cel mai simplu marș: tonica pe 1, dominanta pe 3.' },
    { n: 'Marș cu optimi', b: 4, spb: 2, bpm: 96, s: 'T . t . D . t .', d: 'Optimi: lovitură puternică pe 1 și 3, mai ușoare pe celelalte pe jumătate de timp.' },
    { n: 'Marș în doi', b: 2, spb: 2, bpm: 84, s: 'T t D t', d: 'Măsura 2/4, în optimi. Tonică–dominantă, cu aceleași accente.' },
    { n: 'Fanfară', b: 4, spb: 2, bpm: 104, s: 'T t D t T t D D', d: 'Fanfară de patru timpi cu o mică „întrebare” și „răspuns”.' },
    { n: 'Fanfară cu tremolo', b: 4, spb: 2, bpm: 92, s: 'T t T t D d ~T ~D', d: 'Ultimele două optimi sunt tremolo: tonică, apoi dominantă.' },
    { n: 'Vals', b: 3, spb: 1, bpm: 132, s: 'T d d', d: 'În 3/4: prima parte apăsată, celelalte două ușoare.' },
    { n: 'Vals cu dominantă', b: 6, spb: 1, bpm: 126, s: 'T d d D d d', d: 'Două măsuri de vals: prima pe tonică, a doua pe dominantă.' },
    { n: 'Galop în 6/8', b: 2, spb: 3, bpm: 68, s: 'T . t D . d', d: 'Doi timpi, fiecare cu trei optimi: un pas „săltat”.' },
    { n: 'Sincopă', b: 4, spb: 2, bpm: 92, s: 'T . . t D . . d', d: 'Accente care „sar” peste timp. Numără optimile: 1 și 2 și 3 și 4 și.' },
    { n: 'Tremolo crescendo', b: 4, spb: 1, bpm: 80, s: '~T ~T ~D ~D', d: 'Fiecare timp este un tremolo; ia-l din ce în ce mai tare.' },
  ];
  PATS.forEach((p) => { p.t = p.s.split(' '); if (p.t.length !== p.b * p.spb) throw new Error('tipar ' + p.n); });
  function patNote(tk) { const k = tk.replace('~', ''); if (k === '.') return null; return { m: k.toUpperCase() === 'T' ? DO : SOL, vel: k === k.toUpperCase() ? 0.8 : 0.4, roll: tk[0] === '~' }; }

  function rhythms(el, idxs) {
    idxs = idxs || PATS.map((_, i) => i);
    let cur = idxs[0], m = null;
    const cells = h('div.timpane-cells'), desc = h('p.muted'), info = h('p.small.muted');
    const bpmIn = h('input.timpane-wide', { type: 'range', min: 50, max: 160, step: 1, 'aria-label': 'Tempo' });
    const bpmOut = h('b.num');
    const btn = h('button.btn.primary', { type: 'button', style: { minHeight: '44px' }, onclick: () => (m && m.running ? m.stop() : play()) }, 'Pornește');
    const clickOn = h('input', { type: 'checkbox', checked: true, 'aria-label': 'Click de metronom' });
    function cellsFor(p) {
      cells.replaceChildren();
      let hand = 0;
      p.t.forEach((tk, j) => {
        const nt = patNote(tk);
        const lab = !nt ? '·' : (nt.m === DO ? 'Do' : 'Sol') + (nt.roll ? '~' : '');
        const hd = !nt ? '' : nt.roll ? 'D+S' : (hand++ % 2 === 0 ? 'D' : 'S');
        const beatStart = j % p.spb === 0;
        cells.append(h('div.timpane-cell' + (!nt ? '.z' : nt.vel > 0.6 ? '.f' : '.p'), { 'data-j': j }, h('span.muted.small', beatStart ? String(j / p.spb + 1) : '&'), h('b', lab), h('span.small', hd)));
      });
    }
    function select(i) {
      if (m) m.stop(); cur = i; const p = PATS[i];
      bpmIn.value = p.bpm; bpmOut.textContent = p.bpm; desc.textContent = p.d;
      info.textContent = p.b + ' timpi · ' + (p.spb === 1 ? 'pătrimi' : p.spb === 2 ? 'optimi' : 'trei optimi pe timp') + ' · Do = tonică (Do3), Sol = dominantă (Sol2). Mâinile (D/S) alternează în fiecare măsură, începând cu dreapta.';
      cellsFor(p);
      sel.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    }
    function play() {
      const p = PATS[cur];
      m = S.metronome({
        bpm: +bpmIn.value, steps: p.t.length, stepsPerBeat: p.spb,
        click: clickOn.checked,
        onSchedule(step, time) {
          const nt = patNote(p.t[step]); if (!nt) return;
          const sd = 60 / m.bpm / p.spb;
          if (nt.roll) for (let k = 0; k < 6; k++) strike(nt.m, 0.25 + 0.1 * k / 5 + 0.06 * (step % 4 === 3 ? 1 : 0), { when: time + (k * sd) / 6, tauScale: 0.35 });
          else strike(nt.m, nt.vel, { when: time, tauScale: 0.6 });
        },
        onStep(step) { cells.querySelectorAll('.cur').forEach((x) => x.classList.remove('cur')); const c = cells.children[step]; if (c) { c.classList.add('cur'); c.scrollIntoView && c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } },
        onStop() { btn.textContent = 'Pornește'; cells.querySelectorAll('.cur').forEach((x) => x.classList.remove('cur')); },
      });
      m.click = clickOn.checked; clickOn.onchange = () => { if (m) m.click = clickOn.checked; };
      m.start(); btn.textContent = 'Oprește';
    }
    bpmIn.addEventListener('input', () => { bpmOut.textContent = bpmIn.value; if (m) m.bpm = +bpmIn.value; });
    const sel = h('div.timpane-btns', { role: 'group', 'aria-label': 'Alege tiparul' });
    idxs.forEach((i) => { const b = h('button.btn', { type: 'button', onclick: () => select(i) }, (i + 1) + '. ' + PATS[i].n); b.dataset.i = i; sel.append(b); });
    el.append(h('div.card', sel, desc, h('div.scroll-x', cells), info,
      h('div.row', { style: { alignItems: 'center' } }, btn, h('label.row', { style: { gap: '6px', alignItems: 'center' } }, clickOn, 'click'), h('span.muted.small', 'Tempo:'), bpmOut, h('span.muted.small', 'bătăi/min'))),
      h('div.card', h('label.field', 'Tempo', bpmIn)));
    S.onLeave(() => { if (m) m.stop(); });
    select(cur);
  }

  /* ---------- piesele (taburi/lecții) ---------- */
  function pieceCard(el, p, showKit) {
    const sb = staff(p.bars, p.beats, { time: [p.beats, 4], label: p.title });
    let timers = [], voices = [], playing = false;
    const bpmIn = h('input.timpane-wide', { type: 'range', min: 50, max: 150, value: p.bpm, 'aria-label': 'Tempo ' + p.title });
    const bpmOut = h('b.num', String(p.bpm)); bpmIn.addEventListener('input', () => { bpmOut.textContent = bpmIn.value; });
    const count = h('input', { type: 'checkbox', checked: true, 'aria-label': 'Numărătoare' });
    const btn = h('button.btn.primary', { type: 'button', style: { minHeight: '44px' }, onclick: () => (playing ? stop() : go()) }, 'Ascultă');
    const done = h('button.btn', { type: 'button', 'aria-pressed': String(!!st('piesa.' + p.id, false)), onclick: () => { const v = !st('piesa.' + p.id, false); sv('piesa.' + p.id, v); done.setAttribute('aria-pressed', String(v)); done.textContent = v ? 'Am cântat-o ✓' : 'Marchează: am cântat-o'; } }, st('piesa.' + p.id, false) ? 'Am cântat-o ✓' : 'Marchează: am cântat-o');
    function stop() { timers.forEach(clearTimeout); timers = []; voices.forEach((v) => v.damp()); voices = []; sb.heads.forEach((x) => x.classList.remove('on')); playing = false; btn.textContent = 'Ascultă'; }
    function go() {
      A.ctx(); stop(); playing = true; btn.textContent = 'Oprește';
      const bt = 60 / +bpmIn.value, c = A.ctx(); let t = c.currentTime + 0.15;
      if (count.checked) for (let k = 0; k < p.beats; k++) click(t + k * bt, k === 0);
      if (count.checked) t += p.beats * bt;
      const t0 = t; let idx = 0;
      p.bars.forEach((bar, bi) => { let bs = 0; bar.forEach((nt) => {
        const when = t0 + (bi * p.beats + bs) * bt, i = idx++;
        const accent = bs === 0 ? 0.78 : 0.6;
        if (nt.roll) { const n = Math.max(3, Math.round((nt.dur * bt) / 0.065)); for (let k = 0; k < n; k++) strike(nt.m, (0.3 + 0.35 * (k / n)), { when: when + k * ((nt.dur * bt) / n), tauScale: 0.4 }); }
        else voices.push(strike(nt.m, accent, { when, tauScale: 0.8 }));
        timers.push(setTimeout(() => { sb.heads.forEach((x) => x.classList.remove('on')); sb.heads[i].classList.add('on'); }, Math.max(0, (when - c.currentTime) * 1000)));
        bs += nt.dur; }); });
      const total = t0 + p.bars.length * p.beats * bt;
      timers.push(setTimeout(stop, Math.max(0, (total - c.currentTime) * 1000) + 500));
    }
    S.onLeave(stop);
    el.append(h('div.card', h('h3', p.title + ' (original)'), h('p.muted.small', p.desc + ' Piesă ORIGINALĂ, compusă pentru această școală. Do = Do3 (timpanul de 29″), Sol = Sol2 (32″). Semnul de trei liniuțe pe notă înseamnă tremolo.'),
      sb.svg,
      h('div.row', { style: { alignItems: 'center' } }, btn, h('label.row', { style: { gap: '6px', alignItems: 'center' } }, count, 'numărătoare'), h('span.muted.small', 'Tempo'), bpmOut, done),
      h('label.field', 'Tempo', bpmIn)));
    if (showKit) { const box = h('div'); el.append(h('h4', 'Cântă și tu peste ea'), box); player(box, { ids: [0, 1], tun: DEFAULT_TUN, damp: true, hint: 'Sol (32″) stânga, Do (29″) dreapta. Ține apăsat pentru tremolo.', keys: true }); }
  }

  /* ---------- acordaj: joc ---------- */
  function tuneGame(el) {
    const ROUNDS = 8; let round = 0, total = 0, target = null, di = 0, checked = false, listening = !!st('tuneEar', false);
    const log = [];
    const holder = h('div'), msg = h('p'), tgtLine = h('h3'), roundLine = h('p.muted.small'), best = h('p.small.muted');
    const meter = h('div.timpane-meter', { 'aria-hidden': 'true' }, h('u'), h('i'));
    const needle = meter.querySelector('i');
    let pl = null, ctl = null;
    const mk = (txt, cls, fn, dis) => h('button.btn' + (cls || ''), { type: 'button', onclick: fn, style: { minHeight: '44px' } }, txt);
    const bRef = mk('Ascultă ținta', '', () => { A.ctx(); ref(target, 1.4); });
    const bHit = mk('Lovește timpanul', '', () => { A.ctx(); pl.hit(di, 0.6, 0.68); });
    const bChk = mk('Verifică', '.primary', check);
    const bNext = mk('Următoarea', '', next); bNext.disabled = true;
    const bEar = h('button.btn', { type: 'button', 'aria-pressed': String(listening), style: { minHeight: '44px' }, onclick: () => { listening = !listening; sv('tuneEar', listening); bEar.setAttribute('aria-pressed', String(listening)); upd(); } }, 'Doar cu urechea (fără indicator)');
    function upd() {
      const cur = pl ? pl.state.tun[di] : DRUMS[di].lo; const dev = Math.round((cur - target) * 100);
      tgtLine.textContent = listening && !checked ? 'Ținta: ascunsă (auzi-o cu „Ascultă ținta”)' : 'Ținta: ' + full(target) + ' pe timpanul de ' + DRUMS[di].d + '″';
      meter.style.visibility = listening && !checked ? 'hidden' : 'visible';
      needle.style.left = clamp(50 + dev / 6, 0, 100) + '%';
      roundLine.textContent = 'Runda ' + (round + 1) + ' din ' + ROUNDS + ' · puncte: ' + total + ' · ' + (listening && !checked ? '' : 'abatere: ' + cent(dev));
    }
    function newRound() {
      checked = false; di = Math.floor(Math.random() * 4);
      const d = DRUMS[di]; target = d.lo + 1 + Math.floor(Math.random() * 6);
      let start; do { start = d.lo + Math.random() * 7; } while (Math.abs(start - target) < 1.5);
      holder.replaceChildren(); ctl = h('div');
      pl = player(holder, { ids: [di], tun: DEFAULT_TUN.map((x, i) => (i === di ? start : x)), sliders: true, dyn: false, damp: false, onTune: () => upd() });
      msg.textContent = 'Lovește timpanul, ascultă ținta și mișcă pedala până când cele două note sună la fel. Apoi apasă „Verifică”.'; msg.className = 'muted';
      bChk.disabled = false; bNext.disabled = true; upd();
    }
    function check() {
      if (checked) return; checked = true;
      const dev = Math.round((pl.state.tun[di] - target) * 100), a = Math.abs(dev);
      const pts = a <= 5 ? 3 : a <= 15 ? 2 : a <= 30 ? 1 : 0; total += pts;
      msg.className = pts >= 2 ? 'good' : pts ? '' : 'bad';
      msg.textContent = 'Abatere: ' + cent(dev) + ' → ' + pts + (pts === 1 ? ' punct' : ' puncte') + (pts === 3 ? ' (foarte bine, sub 5 cenți)' : pts === 2 ? ' (bine, sub 15 cenți)' : pts === 1 ? ' (acceptabil, sub 30 cenți)' : ' (încă departe; ascultă bătăile dintre note)') + '. Ținta era ' + full(target) + '.';
      bChk.disabled = true; bNext.disabled = false; round++; upd();
      if (round >= ROUNDS) { const b = Math.max(st('best.tune', 0), total); sv('best.tune', b); bNext.textContent = 'Joc nou'; msg.textContent += ' Joc încheiat: ' + total + ' din ' + ROUNDS * 3 + '. Record: ' + b + '.'; best.textContent = 'Record personal: ' + b + ' din ' + ROUNDS * 3; }
    }
    function next() { if (round >= ROUNDS) { round = 0; total = 0; bNext.textContent = 'Următoarea'; } newRound(); }
    best.textContent = st('best.tune', 0) ? 'Record personal: ' + st('best.tune', 0) + ' din ' + ROUNDS * 3 : 'Fără record încă.';
    el.append(h('div.card', h('p', 'Jocul de acordaj: o notă-țintă și un timpan dezacordat. Cu pedala (sliderul) aduci timpanul la notă. Punctaj: sub 5 cenți = 3 puncte, sub 15 = 2, sub 30 = 1. 100 de cenți = un semiton.'),
      tgtLine, roundLine, meter, h('div.timpane-btns', bRef, bHit, bChk, bNext, bEar), msg, best), holder);
    newRound();
  }

  /* ---------- antrenament ---------- */
  function training(el) {
    const modes = [['prec', 'Precizie ritmică'], ['mani', 'Alternarea mâinilor'], ['dyn', 'Dinamica']];
    const body = h('div'), bar = h('div.timpane-btns', { role: 'group' });
    let cleanup = null;
    function show(k) {
      if (cleanup) cleanup(); cleanup = null; body.replaceChildren();
      bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
      sv('trMode', k);
      cleanup = { prec, mani, dyn }[k](body);
    }
    modes.forEach(([k, l]) => { const b = h('button.btn', { type: 'button', onclick: () => show(k) }, l); b.dataset.k = k; bar.append(b); });
    el.append(bar, body);
    S.onLeave(() => { if (cleanup) cleanup(); });
    show(st('trMode', 'prec'));
  }

  function prec(el) {
    const N = 16; let m = null, taps = [], sched = [], beat = 0, armedFrom = Infinity, bt = 0;
    const bpmIn = h('input.timpane-wide', { type: 'range', min: 60, max: 120, value: st('precBpm', 80), 'aria-label': 'Tempo' });
    const bpmOut = h('b.num', String(bpmIn.value)), status = h('p.muted'), res = h('div'), best = h('p.small.muted');
    const start = h('button.btn.primary', { type: 'button', style: { minHeight: '44px' }, onclick: () => (m && m.running ? finish(true) : begin()) }, 'Începe');
    const tap = h('button.btn.timpane-big', { type: 'button', 'aria-label': 'Lovește' }, 'Lovește aici (sau apasă Spațiu)');
    const showBest = () => { const b = st('best.prec', null); best.textContent = b == null ? 'Fără record încă.' : 'Cea mai bună precizie medie: ' + b + ' ms'; };
    bpmIn.addEventListener('input', () => { bpmOut.textContent = bpmIn.value; sv('precBpm', +bpmIn.value); });
    function begin() {
      A.ctx(); taps = []; sched = []; beat = 0; armedFrom = Infinity; res.replaceChildren(); bt = 60 / +bpmIn.value;
      m = S.metronome({ bpm: +bpmIn.value, steps: 4, stepsPerBeat: 1, onSchedule(step, time) { sched.push(time); beat++; if (beat === 5) armedFrom = time - 0.4 * bt; }, onStop() { start.textContent = 'Începe'; } });
      m.start(); start.textContent = 'Oprește'; status.textContent = 'Numărătoare: 4 timpi. Apoi lovește pe fiecare click (' + N + ' lovituri).';
    }
    function doTap() {
      const c = A.ctx(), t = c.currentTime; strike(DO, 0.6, { tauScale: 0.5 });
      if (!m || !m.running || t < armedFrom) return;
      let nb = sched[0], d = Infinity; sched.forEach((s) => { if (Math.abs(s - t) < d) { d = Math.abs(s - t); nb = s; } });
      if (d > bt * 0.5) return;
      taps.push((t - nb) * 1000); status.textContent = 'Lovituri: ' + taps.length + ' din ' + N;
      if (taps.length >= N) finish(false);
    }
    function finish(aborted) {
      if (m) m.stop();
      if (aborted || !taps.length) { status.textContent = 'Oprit.'; return; }
      const abs = taps.map(Math.abs), mean = Math.round(abs.reduce((a, b) => a + b, 0) / abs.length), bias = Math.round(taps.reduce((a, b) => a + b, 0) / taps.length);
      const b = st('best.prec', null); if (b == null || mean < b) sv('best.prec', mean); showBest();
      status.textContent = '';
      res.replaceChildren(h('div.card', h('h3', 'Rezultat: abatere medie ' + mean + ' ms'),
        h('p', mean <= 30 ? 'Foarte precis.' : mean <= 60 ? 'Bine, încă ai loc de îmbunătățire.' : 'Exersează încet cu metronomul și ascultă clickul înainte să lovești.'),
        h('p', bias > 8 ? 'Tinzi să lovești puțin în urma clickului (în medie ' + bias + ' ms).' : bias < -8 ? 'Tinzi să lovești puțin înaintea clickului (în medie ' + Math.abs(bias) + ' ms).' : 'Nu ai o tendință clară de a grăbi sau a întârzia.'),
        h('p.muted.small', 'Lovituri (ms, − = înainte, + = în urmă): ' + taps.map((x) => Math.round(x)).join(', ') + '. Latența dispozitivului poate adăuga câteva zeci de ms la toate loviturile.')));
    }
    tap.addEventListener('pointerdown', (e) => { e.preventDefault(); doTap(); });
    const kd = (e) => { if (e.code === 'Space' && !e.repeat && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); doTap(); } };
    window.addEventListener('keydown', kd);
    showBest();
    el.append(h('div.card', h('p', 'Precizie ritmică: metronomul bate; după 4 timpi de numărătoare lovești pe fiecare click. Aplicația măsoară abaterea în milisecunde.'),
      h('div.row', { style: { alignItems: 'center' } }, start, h('span.muted.small', 'Tempo'), bpmOut, h('span.muted.small', 'bpm')), h('label.field', 'Tempo', bpmIn), status, tap, best), res);
    return () => { window.removeEventListener('keydown', kd); if (m) m.stop(); };
  }

  function mani(el) {
    const LEN = 8, ROUNDS = 5; let seq = [], pos = 0, round = 0, ok = 0, bad = 0;
    const show = h('div', { style: { fontSize: '1.7rem', letterSpacing: '.35em', fontWeight: 700 }, 'aria-live': 'polite' }), msg = h('p.muted'), best = h('p.small.muted');
    const mkb = (lbl, which) => h('button.btn.timpane-big', { type: 'button', onclick: () => press(which) }, lbl);
    const L = mkb('S (stânga) · F', 'S'), R = mkb('D (dreapta) · J', 'D');
    function gen() {
      seq = []; for (let i = 0; i < LEN; i++) seq.push(i && Math.random() < 0.3 ? seq[i - 1] : (i ? (seq[i - 1] === 'D' ? 'S' : 'D') : Math.random() < 0.5 ? 'D' : 'S'));
      pos = 0; draw();
    }
    function draw() {
      show.replaceChildren(...seq.map((c, i) => h('span', { style: { color: i < pos ? 'var(--good)' : i === pos ? 'var(--brass)' : 'var(--muted)', textDecoration: i === pos ? 'underline' : 'none', padding: '0 2px' } }, c)));
      const bestV = st('best.mani', 0); best.textContent = 'Runda ' + (round + 1) + ' din ' + ROUNDS + ' · corecte: ' + ok + ', greșite: ' + bad + (bestV ? ' · record: ' + bestV + ' corecte' : '');
    }
    function press(w) {
      const c = A.ctx(); strike(w === 'D' ? DO : SOL, w === 'D' ? 0.65 : 0.5, { tauScale: 0.5 });
      if (round >= ROUNDS) return;
      if (w === seq[pos]) { ok++; pos++; msg.textContent = ''; msg.className = 'muted'; } else { bad++; msg.textContent = 'Era ' + (seq[pos] === 'D' ? 'dreapta' : 'stânga') + '.'; msg.className = 'bad'; pos++; }
      if (pos >= LEN) { round++; if (round >= ROUNDS) { const b = Math.max(st('best.mani', 0), ok); sv('best.mani', b); msg.className = 'good'; msg.textContent = 'Gata: ' + ok + ' din ' + LEN * ROUNDS + ' corecte.'; draw(); show.append(' ', h('button.btn', { type: 'button', onclick: () => { round = 0; ok = 0; bad = 0; msg.textContent = ''; gen(); } }, 'Din nou')); return; } gen(); return; }
      draw();
    }
    const kd = (e) => { if (e.repeat) return; const k = e.key.toLowerCase(); if (k === 'f') press('S'); else if (k === 'j') press('D'); };
    window.addEventListener('keydown', kd);
    el.append(h('div.card', h('p', 'Alternarea mâinilor: lovește în ordinea literelor. D = mâna dreaptă (sunet mai înalt, Do), S = stânga (mai jos, Sol). Pe tastatură: J și F.'),
      show, h('div.grid', { style: { gridTemplateColumns: '1fr 1fr', gap: '10px' } }, L, R), msg, best));
    gen();
    return () => window.removeEventListener('keydown', kd);
  }

  function dyn(el) {
    const ROUNDS = 10; let round = 0, ok = 0, near = 0, ans = null, answered = true, finished = false;
    const msg = h('p'), score = h('p.small.muted');
    const hear = h('button.btn.primary', { type: 'button', style: { minHeight: '44px' }, onclick: () => { A.ctx(); if (finished) { round = 0; ok = 0; near = 0; finished = false; hear.textContent = 'Ascultă lovitura'; upd(); } if (answered && round < ROUNDS) { ans = Math.floor(Math.random() * 5); answered = false; } if (!answered) strike(DO, DYN[ans].v, { tauScale: 0.6 }); msg.textContent = 'Care este dinamica?'; msg.className = 'muted'; } }, 'Ascultă lovitura');
    const refs = h('div.timpane-btns', h('span.muted.small', { style: { alignSelf: 'center' } }, 'Referințe:'), ...[0, 2, 4].map((i) => h('button.btn', { type: 'button', onclick: () => { A.ctx(); strike(DO, DYN[i].v, { tauScale: 0.6 }); } }, DYN[i].k)));
    const opts = h('div.timpane-btns', ...DYN.map((d, i) => h('button.btn', { type: 'button', title: d.n, onclick: () => pick(i) }, d.k)));
    function pick(i) {
      if (answered) { msg.textContent = 'Apasă întâi „Ascultă lovitura”.'; return; }
      answered = true;
      if (i === ans) { ok++; msg.className = 'good'; msg.textContent = 'Corect: ' + DYN[ans].k + ' – ' + DYN[ans].n + '.'; }
      else if (Math.abs(i - ans) === 1) { near++; msg.className = ''; msg.textContent = 'Aproape: era ' + DYN[ans].k + ' (' + DYN[ans].n + ').'; }
      else { msg.className = 'bad'; msg.textContent = 'Era ' + DYN[ans].k + ' (' + DYN[ans].n + ').'; }
      round++;
      if (round >= ROUNDS) { const b = Math.max(st('best.dyn', 0), ok); sv('best.dyn', b); msg.textContent += ' Joc încheiat: ' + ok + ' exacte și ' + near + ' aproape din ' + ROUNDS + '. Record: ' + b + ' exacte.'; hear.textContent = 'Joc nou'; finished = true; }
      upd();
    }
    function upd() { score.textContent = 'Întrebarea ' + Math.min(round + 1, ROUNDS) + ' din ' + ROUNDS + ' · exacte: ' + ok + ' · aproape: ' + near + (st('best.dyn', 0) ? ' · record: ' + st('best.dyn', 0) : ''); }
    upd();
    el.append(h('div.card', h('p', 'Recunoașterea dinamicii: auzi o singură lovitură pe Do și alegi nivelul de la pp la ff. Ascultă referințele pp, mf și ff ca să-ți calibrezi urechea. Volumul difuzorului trebuie lăsat neschimbat în timpul jocului.'),
      h('div.timpane-btns', hear), refs, opts, msg, score));
    return null;
  }

  /* ---------- lecții: demo-uri ---------- */
  function demoParts(el) {
    const P = [
      ['Pielea (membrana)', 'Pielea este membrana întinsă peste gura cazanului. Vibrează când e lovită; tensiunea ei decide nota. Se folosesc piei din material sintetic sau din piele naturală, după producător și preferință.'],
      ['Bolul (cazanul)', 'Bolul este cazanul mare, de obicei din cupru sau alt material, care dă sunetului corp și rezonanță. Mărimea lui (32″, 29″, 26″, 23″) alege zona de note a timpanului.'],
      ['Cercul și șuruburile', 'Un cerc de metal ține pielea pe cazan. Șuruburile (cheile) pot regla tensiunea manual; pedala schimbă tensiunea ansamblului dintr-o mișcare. Profesorul îți arată cum se fac reglajele de bază.'],
      ['Pedala', 'Pedala se acționează cu piciorul și schimbă tensiunea pielii, deci nota, chiar între sau în timpul unor pasaje. Ea permite și glissando. Indicatorul pedalei ajută, dar nota se verifică întotdeauna cu urechea.'],
      ['Ciocănele (bețele)', 'Ciocănelele au cap de fetru sau un material asemănător. Capetele mai moi dau un sunet rotund, cele mai dure un atac mai clar. Alegerea o faci cu profesorul, după sală și piesă.'],
    ];
    const box = h('div.card'), txt = h('p', 'Alege o parte ca să citești despre ea. Atinge pielea desenată ca să auzi un timpan.');
    const bar = h('div.timpane-btns', ...P.map((p, i) => { const b = h('button.btn.timpane-part', { type: 'button', 'aria-pressed': 'false', onclick: () => { txt.textContent = p[1]; bar.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(i === j))); } }, p[0]); return b; }));
    player(el, { ids: [1], tun: DEFAULT_TUN, dyn: false, damp: false, hint: 'Atinge timpanul.' });
    box.append(bar, txt); el.append(box);
  }
  function demoRange(el) {
    const wrap = h('div.timpane-ctl');
    DRUMS.forEach((d, i) => {
      wrap.append(h('div.card', h('h4', d.d + '″'), h('p.muted.small', 'orientativ: ' + rng(i)),
        h('div.timpane-btns',
          h('button.btn', { type: 'button', onclick: () => { A.ctx(); strike(d.lo, 0.6); } }, 'Cel mai grav: ' + nm(d.lo)),
          h('button.btn', { type: 'button', onclick: () => { A.ctx(); strike(d.lo + 7, 0.6); } }, 'Cel mai acut: ' + nm(d.lo + 7)))));
    });
    el.append(wrap, h('p.note', 'Ambitusurile sunt orientative și variază după producător. Setul întreg acoperă aproximativ Re2–La3.'));
  }
  function demoGrip(el) {
    const txt = h('p'), G = {
      g: ['Priza germană', 'Palmele privesc în jos, aproape paralele cu pielea; degetul mare stă pe latura bețului, iar mișcarea vine în principal din încheietură. Se spune adesea că dă control și forță.'],
      f: ['Priza franceză', 'Palmele sunt înclinate spre interior, cu degetele mari în sus; mișcarea folosește mult degetele. Se spune adesea că dă finețe la dinamici mici și tremolo.'],
    };
    const bar = h('div.timpane-btns', ...Object.keys(G).map((k) => h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { txt.textContent = G[k][1]; bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, G[k][0])));
    el.append(h('div.card', bar, txt, h('p.muted.small', 'Descriere generică: detaliile mâinii (unghiuri, degete, lungimea mișcării) se învață cu profesorul, în fața oglinzii.')));
    txt.textContent = 'Alege o priză ca să citești o descriere generică.';
  }
  function demoSpot(el) {
    const info = h('p', 'Lovește în trei locuri: aproape de centru (surd, „tocit”), la aproximativ două treimi din drumul spre margine (sunet plin) și chiar lângă margine (subțire, ascuțit). Cercul punctat marchează zona recomandată orientativ.'), out = h('p.note', 'Ține apăsat mai mult de o jumătate de secundă pentru ricoșeu repetat (tremolo).');
    player(el, { ids: [1], tun: DEFAULT_TUN, damp: true, guide: true, dyn: true, hint: 'Atinge diferite puncte ale pielii.', onHit(i, vel, spot) { out.textContent = spot < 0.35 ? 'Aproape de centru: sunet surd, fără rezonanță.' : spot < 0.82 ? 'Zona bună (aprox. 2/3 spre margine): sunet plin, cu înălțime clară.' : 'Prea aproape de margine: sunet subțire, cu mai puține armonice grave.'; out.className = spot < 0.35 || spot >= 0.82 ? 'note bad' : 'note good'; } });
    el.prepend(info); el.append(out);
  }
  function demoSticking(el) {
    let m = null; const seq = ['D', 'S', 'D', 'S', 'D', 'S', 'D', 'S'];
    const cells = h('div.timpane-cells', ...seq.map((c) => h('div.timpane-cell', h('b', c))));
    const bpm = h('input.timpane-wide', { type: 'range', min: 50, max: 140, value: 80, 'aria-label': 'Tempo' });
    const btn = h('button.btn.primary', { type: 'button', style: { minHeight: '44px' }, onclick: () => { if (m && m.running) { m.stop(); return; } m = S.metronome({ bpm: +bpm.value, steps: 8, stepsPerBeat: 2, onSchedule(s, t) { strike(seq[s] === 'D' ? DO : SOL, s % 2 ? 0.45 : 0.6, { when: t, tauScale: 0.5 }); }, onStep(s) { [...cells.children].forEach((c, j) => c.classList.toggle('cur', j === s)); }, onStop() { btn.textContent = 'Pornește'; [...cells.children].forEach((c) => c.classList.remove('cur')); } }); m.start(); btn.textContent = 'Oprește'; } }, 'Pornește');
    bpm.addEventListener('input', () => { if (m) m.bpm = +bpm.value; });
    S.onLeave(() => { if (m) m.stop(); });
    el.append(h('div.card', h('div.scroll-x', cells), h('div.row', btn), h('label.field', 'Tempo', bpm), h('p.muted.small', 'Dreapta (D) lovește Do, stânga (S) lovește Sol, doar ca să auzi alternarea. Ambele mâini trebuie să sune la fel de egal; mâna slabă are nevoie de mai multă exersare.')));
  }
  function demoDyn(el) {
    const out = h('p.muted', 'Apasă un nivel sau ascultă crescendo-ul.');
    const bar = h('div.timpane-btns', ...DYN.map((d) => h('button.btn', { type: 'button', title: d.n, onclick: () => { A.ctx(); strike(DO, d.v, { tauScale: 0.7 }); out.textContent = d.k + ': ' + d.n; } }, d.k)),
      h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); const t = A.ctx().currentTime; DYN.forEach((d, i) => strike(DO, d.v, { when: t + i * 0.5, tauScale: 0.5 })); out.textContent = 'Crescendo: pp, p, mf, f, ff.'; } }, 'Crescendo'));
    el.append(h('div.card', bar, out));
  }
  function demoTune(el) {
    player(el, { ids: [1], tun: DEFAULT_TUN.map((x, i) => (i === 1 ? 46.4 : x)), sliders: true, dyn: false, damp: true, hint: 'Lovește, apoi mișcă pedala (sliderul) până ajungi la Do3.' });
    el.append(h('div.row', { style: { marginTop: '10px' } }, h('button.btn', { type: 'button', onclick: () => { A.ctx(); ref(DO, 1.4); } }, 'Ascultă Do3 (referință)')));
  }
  function demoRoll(el) {
    player(el, { ids: [0, 1], tun: DEFAULT_TUN, damp: true, hint: 'Ține apăsat pe un timpan: se aude tremolo.' });
    el.append(h('p.note', 'Rolul se face cu lovituri foarte rapide și egale, alternând mâinile. Loviturile se leagă ca un sunet continuu; dinamica se schimbă din forța loviturilor, nu din viteză.'));
  }
  function demoDamp(el) {
    const pl = player(el, { ids: [1], tun: DEFAULT_TUN, dyn: false, damp: false });
    el.append(h('div.timpane-btns', { style: { marginTop: '10px' } },
      h('button.btn', { type: 'button', onclick: () => { A.ctx(); pl.hit(1, 0.6, 0.68); } }, 'Lasă să sune'),
      h('button.btn', { type: 'button', onclick: () => { A.ctx(); pl.hit(1, 0.6, 0.68); setTimeout(() => pl.damp(1), 500); } }, 'Lovește și amortizează după 0,5 s'),
      h('button.btn.primary', { type: 'button', onclick: () => pl.damp(1) }, 'Amortizează acum')));
  }
  function demoClef(el) {
    const NOTES = [38, 41, 43, 45, 48, 50, 53, 55, 57], out = h('p', 'Alege o notă: vezi unde stă pe portativ și o auzi.');
    const holder = h('div');
    function draw(m) { holder.replaceChildren(staff([[{ m, dur: 4 }]], 4, { per: 1, label: nm(m) + ' în cheia Fa' }).svg); out.textContent = full(m) + (m === 43 ? ' – prima linie a portativului.' : m === 48 ? ' – al doilea spațiu.' : ''); }
    el.append(h('div.card', holder, h('div.timpane-btns', ...NOTES.map((m) => h('button.btn', { type: 'button', onclick: () => { A.ctx(); strike(m, 0.6); draw(m); } }, nm(m)))), out));
    draw(SOL);
  }
  function demoTD(el) {
    const msg = h('p.muted', 'Cadența: dominanta (Sol) conduce spre tonică (Do).');
    el.append(h('div.card', h('div.timpane-btns',
      h('button.btn', { type: 'button', onclick: () => { A.ctx(); strike(DO, 0.6); } }, 'Tonica Do'),
      h('button.btn', { type: 'button', onclick: () => { A.ctx(); strike(SOL, 0.6); } }, 'Dominanta Sol'),
      h('button.btn.primary', { type: 'button', onclick: () => { const t = A.ctx().currentTime; [SOL, SOL, DO, DO].forEach((m, i) => strike(m, i % 2 ? 0.45 : 0.65, { when: t + i * 0.5, tauScale: 0.6 })); msg.textContent = 'Sol – Sol – Do – Do: tensiune, apoi „acasă”.'; } }, 'Ascultă Sol → Do')), msg));
  }
  function demoListen(el) {
    let seq = [], ok = 0, n = 0;
    const msg = h('p.muted', 'Apasă „Ascultă” și spune care sunt loviturile, în ordine.'), disp = h('div', { style: { fontSize: '1.4rem', letterSpacing: '.3em' } }), score = h('p.small.muted');
    let guess = [];
    const hear = () => { const t = A.ctx().currentTime; seq.forEach((m, i) => strike(m, 0.6, { when: t + i * 0.55, tauScale: 0.6 })); };
    const newq = () => { seq = Array.from({ length: 4 }, () => (Math.random() < 0.5 ? DO : SOL)); guess = []; disp.textContent = ''; hear(); msg.className = 'muted'; msg.textContent = 'Ce ai auzit? Do (mai acut) sau Sol (mai grav)?'; };
    const pick = (m) => {
      if (!seq.length || guess.length >= 4) return; A.ctx(); strike(m, 0.5); guess.push(m); disp.textContent = guess.map((x) => (x === DO ? 'Do' : 'Sol')).join(' ');
      if (guess.length === 4) { n++; const good = guess.every((x, i) => x === seq[i]); if (good) ok++; msg.className = good ? 'good' : 'bad'; msg.textContent = good ? 'Corect!' : 'Era: ' + seq.map((x) => (x === DO ? 'Do' : 'Sol')).join(' ') + '.'; score.textContent = ok + ' corecte din ' + n; }
    };
    el.append(h('div.card', h('div.timpane-btns',
      h('button.btn.primary', { type: 'button', onclick: newq }, 'Ascultă o secvență nouă'),
      h('button.btn', { type: 'button', onclick: () => seq.length && (A.ctx(), hear()) }, 'Repetă')),
      h('div.timpane-btns', h('button.btn', { type: 'button', onclick: () => pick(DO) }, 'Do (tonica)'), h('button.btn', { type: 'button', onclick: () => pick(SOL) }, 'Sol (dominanta)')), disp, msg, score));
  }

  /* ---------- înregistrare ---------- */
  S.register({
    id: 'timpane', name: 'Timpane', family: 'Percuție',
    tagline: 'Patru cazane acordate prin pedală: tonica, dominanta și tremolo.',
    intro: 'Timpanele sunt instrumente de percuție cu înălțime precisă. Înveți loviturile, acordajul cu pedala, tremolo-ul și ritmurile de marș și de fanfară.',
    lessons: [
      { id: 'instrumentul', title: 'Instrumentul și părțile lui', level: 1, minutes: 6,
        html: '<p>Un timpan este un cazan acoperit cu o piele întinsă. Spre deosebire de multe percuții, el cântă o <b>notă anume</b>, pe care o schimbi cu pedala. Într-un set orchestral stau de obicei patru timpane de mărimi diferite.</p><p>Apasă pe părți ca să le descoperi, apoi lovește timpanul desenat.</p>', demo: demoParts },
      { id: 'setul', title: 'Setul de patru timpane și ambitusul', level: 1, minutes: 6,
        html: '<p>Setul tipic: aproximativ <b>32″, 29″, 26″ și 23″</b>. Cu cât cazanul e mai mare, cu atât notele sunt mai grave. Fiecare timpan acoperă cam o <b>cvintă</b> (șapte semitonuri) prin pedală.</p><p>Ambitusurile din demo sunt <b>orientative</b>: <i>variază după producător</i>. Pe ansamblu, setul acoperă aproximativ Re2–La3.</p>', demo: demoRange },
      { id: 'pozitia', title: 'Poziția și priza ciocănelelor', level: 1, minutes: 7,
        html: '<p>Stai (sau stai în picioare, după instrument) în așa fel încât brațele să cadă relaxate, iar ciocănelele să ajungă la piele fără încordare. Piciorul se sprijină ușor pe pedală. Ținem umerii jos și respirăm normal.</p><p>Ciocănelele se țin lejer între deget mare și arătător, ca un „pivot”. Există două familii de prize, descrise mai jos generic; alege cu profesorul.</p>', demo: demoGrip },
      { id: 'lovitura', title: 'Lovitura și ricoșeul', level: 1, minutes: 8,
        html: '<p>Lovește la aproximativ <b>două treimi din drumul dintre centru și margine</b> (zonă orientativă; profesorul îți arată punctul exact pe fiecare timpan). Centrul sună surd, marginea subțire.</p><p><b>Ricoșeul:</b> ciocănelul cade, atinge pielea și se ridică imediat, ca o minge; nu apeși pe piele. Mâna rămâne relaxată.</p>', demo: demoSpot },
      { id: 'mainile', title: 'Alternarea mâinilor', level: 1, minutes: 7,
        html: '<p>Alternarea dreapta–stânga (D–S) face ritmurile rapide mai ușoare și mai egale. Exersează încet, cu metronom; ascultă dacă ambele mâini au același sunet.</p>', demo: demoSticking },
      { id: 'dinamica', title: 'Dinamica de la pp la ff', level: 1, minutes: 6,
        html: '<p>Dinamica se controlează prin <b>înălțimea ridicării</b> ciocănelului, nu prin apăsare. De la pp (foarte încet) la ff (foarte tare), loviturile trebuie să rămână curate și egale. Un timpan tare nu înseamnă forțat: sunetul se închide dacă lovești prea apăsat.</p>', demo: demoDyn },
      { id: 'acordaj', title: 'Acordajul prin pedală, cu urechea', level: 2, minutes: 10,
        html: '<p>Pedala schimbă tensiunea pielii. Pași uzuali: (1) iei nota-țintă dintr-o sursă (diapazon sau altă notă dată), (2) o cânți în gând sau o fredonezi, (3) lovești ușor timpanul, aproape de margine, și asculți înălțimea, (4) corectezi cu pedala. Mulți timpaniști ajung la notă dinspre jos. Acordajul se verifică de mai multe ori în timpul unei piese.</p><p>În joc, 100 de cenți = un semiton. Un acordaj bun, în practică, este de obicei în câțiva cenți.</p>', demo: demoTune },
      { id: 'amortizare', title: 'Sunete amortizate', level: 2, minutes: 6,
        html: '<p>Timpanele sună mult timp (în demo, aproape 2 secunde). Pentru a opri sunetul, <b>atingi pielea</b> cu mâna liberă (de obicei cu degetele sau cu palma) exact la momentul pauzei. Dacă mâna pierde timp, sunetul se amestecă cu nota următoare.</p>', demo: demoDamp },
      { id: 'tremolo', title: 'Tremolo (roll)', level: 2, minutes: 8,
        html: '<p>Tremolo-ul (roll) este un șir de lovituri rapide, alternate, care sună ca un sunet lung. Se notează cu trei liniuțe pe notă. Loviturile trebuie să fie egale, iar ciocănelele aproape de pielea timpanului, nu foarte sus.</p>', demo: demoRoll },
      { id: 'cheia-fa', title: 'Citirea în cheia Fa', level: 2, minutes: 8,
        html: '<p>Timpanele se scriu de obicei în <b>cheia Fa</b>. Liniile (de jos în sus): Sol, Si, Re, Fa, La. Spațiile: La, Do, Mi, Sol. Deci <b>Sol2 stă pe prima linie</b>, iar <b>Do3 în al doilea spațiu</b>. În partituri vezi uneori și indicații ale acordajului, de pildă „timp. în Do–Sol”.</p>', demo: demoClef },
      { id: 'ritmuri', title: 'Ritmuri de marș și de fanfară', level: 2, minutes: 10,
        html: '<p>Marșurile și fanfarele folosesc tonica și dominanta. Aici ai trei tipare originale; în tabul „Ritmuri” sunt zece.</p>', demo: (el) => rhythms(el, [0, 3, 5]) },
      { id: 'tonica-dominanta', title: 'Tonica și dominanta', level: 3, minutes: 8,
        html: '<p>Pentru piese în Do major, timpanele se acordă de obicei pe <b>tonică (Do)</b> și <b>dominantă (Sol)</b>. În exemplele noastre didactice: Sol2 pe timpanul de 32″ și Do3 pe cel de 29″. Alegerea timpanelor și a octavei depinde de orchestră, de piesă și de profesor.</p>', demo: demoTD },
      { id: 'solo', title: 'Un solo scurt (original)', level: 3, minutes: 10,
        html: '<p>Cântă un fragment ORIGINAL pe Do și Sol, cu portativul în față. Ascultă-l mai întâi, apoi cântă-l peste el.</p>', demo: (el) => pieceCard(el, PIECES[0], false) },
      { id: 'ascultare', title: 'Ascultarea timpanelor în orchestră', level: 3, minutes: 8,
        html: '<p>În multe lucrări orchestrale, mai ales din perioada clasică, timpanele cântă mai ales <b>tonica și dominanta</b>. Ascultă înregistrări cu profesorul, urmărește partitura și încearcă să recunoști momentul în care apar. Cere profesorului recomandări de înregistrări; aici nu numim piese anume, ca să nu afirmăm ceva neverificat.</p>', demo: demoListen },
    ],
    tabs: [
      { id: 'canta', label: 'Cântă', render(el) {
        el.append(h('div.note', 'Atinge un timpan ca să-l lovești; ține apăsat pentru tremolo. Taste 1–4 pentru timpane, X pentru amortizare. Sliderele sunt pedalele: acordajul rămâne salvat.'));
        const box = h('div'); el.append(box);
        player(box, { persist: true, sliders: true, keys: true, reset: true, guide: true, hint: 'Ambitus total orientativ Re2–La3; variază după producător. Exemplu didactic: Do–Sol.' });
      } },
      { id: 'acordaj', label: 'Acordaj', render: tuneGame },
      { id: 'ritmuri', label: 'Ritmuri', render(el) { rhythms(el); } },
      { id: 'antrenament', label: 'Antrenament', render: training },
      { id: 'piese', label: 'Piese', render(el) {
        el.append(h('p.muted', 'Trei pasaje scurte, ORIGINALE, doar cu tonică (Do) și dominantă (Sol). Portativul e în cheia Fa.'));
        PIECES.forEach((p, i) => { const b = h('div'); el.append(b); pieceCard(b, p, i === 0); });
      } },
    ],
  });
})();
