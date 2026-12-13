/* SPDX-License-Identifier: Apache-2.0 */
/* Djembe — modul pentru „Școala de instrumente”. De sine stătător; vezi MODULE_API.md. */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('djembe-style')) {
    const st = document.createElement('style');
    st.id = 'djembe-style';
    st.textContent = `
.djembe-drumwrap { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.djembe-drum { width: min(100%, 340px); aspect-ratio: 1; touch-action: none; user-select: none; -webkit-user-select: none; cursor: pointer; display: block; }
.djembe-drum.small { width: min(100%, 260px); }
.djembe-drum text { font: 700 12px var(--font-body); fill: #4a3a22; pointer-events: none; letter-spacing: .06em; }
.djembe-drum text.sub { font-weight: 600; font-size: 10px; fill: #7a6644; letter-spacing: 0; }
.djembe-drum .z { transition: fill-opacity .25s; fill-opacity: 0; }
.djembe-drum .z.hit { fill-opacity: .55; transition: none; }
.djembe-ripple { fill: none; stroke: #14201e; stroke-width: 3; opacity: .7; animation: djembe-rip .35s ease-out forwards; pointer-events: none; }
@keyframes djembe-rip { to { r: 46px; opacity: 0; stroke-width: 1; } }
.djembe-log { display: flex; gap: 4px; min-height: 28px; flex-wrap: wrap; justify-content: center; }
.djembe-log span { width: 26px; height: 26px; border-radius: 6px; display: grid; place-items: center; font: 700 .8rem var(--font-body); color: #14201e; }
.djembe-cB { background: #e0a443; } .djembe-cT { background: #7fd1b9; } .djembe-cS { background: #f08a6c; }
.djembe-grid { display: flex; flex-direction: column; gap: 6px; }
.djembe-lane { display: grid; gap: 2px; }
.djembe-head { position: sticky; left: 0; align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; font-size: .8rem; font-weight: 700; color: #9db0aa; margin-top: 4px; }
.djembe-head button { min-height: 32px; padding: 3px 10px; font-size: .8rem; }
.djembe-cell { height: 40px; border-radius: 5px; background: #1d2b28; display: flex; flex-direction: column; align-items: center; justify-content: center; font: 700 .86rem/1 var(--font-body); color: #14201e; border: 0; padding: 0; min-width: 0; position: relative; }
button.djembe-cell { cursor: pointer; }
.djembe-cell.beat { box-shadow: inset 2px 0 0 #55695f; }
.djembe-cell small { font-size: .6rem; font-weight: 700; opacity: .75; margin-top: 2px; }
.djembe-cell.vB { background: #e0a443; } .djembe-cell.vT, .djembe-cell.vF { background: #7fd1b9; } .djembe-cell.vS { background: #f08a6c; }
.djembe-cell.vD { background: #c98a5a; } .djembe-cell.vG { background: #d9b48a; } .djembe-cell.vK { background: #efdcc0; }
.djembe-cell.vx { background: #d9e2dd; }
.djembe-lane.off .djembe-cell { opacity: .3; }
.djembe-cell.now { outline: 2px solid #fff; outline-offset: -2px; }
.djembe-cell.ok { outline: 3px solid #5fc391; outline-offset: -3px; } .djembe-cell.ko { outline: 3px solid #ef7d70; outline-offset: -3px; }
.djembe-count { height: 18px; display: grid; place-items: center; font-size: .68rem; font-weight: 600; color: #9db0aa; }
.djembe-count.beat { color: #e9efe9; font-weight: 800; font-size: .8rem; }
.djembe-count.now { color: #e0a443; }
.djembe-status { min-height: 1.5em; font-weight: 600; }
.djembe-legend { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: .82rem; color: #9db0aa; }
.djembe-legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
.djembe-pat { font: 700 1rem/1.6 ui-monospace, "SF Mono", Menlo, Consolas, monospace; letter-spacing: .12em; white-space: pre; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; display: block; overflow-x: auto; max-width: 100%; }
.djembe-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 300px); gap: 18px; align-items: center; }
.djembe-play { display: grid; grid-template-columns: minmax(0, 360px) minmax(0, 1fr); gap: 24px; align-items: center; }
@media (max-width: 800px) { .djembe-two, .djembe-play { grid-template-columns: minmax(0, 1fr); } }
.djembe-bar { position: relative; height: 54px; border-radius: 8px; background: #1d2b28; overflow: hidden; }
.djembe-bar::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: #e0a443; }
.djembe-bar::after { content: ""; position: absolute; left: calc(50% - 8.33%); width: 16.66%; top: 0; bottom: 0; background: rgba(95,195,145,.16); }
.djembe-bar i { position: absolute; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: #e9efe9; opacity: .35; z-index: 1; }
.djembe-bar i.last { opacity: 1; background: #e0a443; width: 16px; height: 16px; margin: -8px 0 0 -8px; }
.djembe-barlab { display: flex; justify-content: space-between; font-size: .75rem; color: #9db0aa; }
.stage kbd.djembe-k, .djembe-keys kbd { background: #1d2b28; border-color: #55695f; color: #e9efe9; }
.djembe-big { font: 800 2rem/1 var(--font-display); }
.djembe-kv { display: grid; grid-template-columns: auto 1fr; gap: 4px 14px; font-size: .92rem; }
.djembe-kv dt { font-weight: 700; } .djembe-kv dd { margin: 0; color: var(--muted); }
.djembe-ref table { border-collapse: collapse; font-size: .9rem; width: 100%; }
.djembe-ref th, .djembe-ref td { border-bottom: 1px solid var(--line); padding: 6px 10px 6px 0; text-align: left; vertical-align: top; }
`;
    document.head.append(st);
  }

  /* ---------------------------------------------------------------- sunete */
  function osc(c, t, f0, f1, peak, dec, glide) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (glide || 0.1));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
    o.connect(g); g.connect(A.out);
    o.start(t); o.stop(t + dec + 0.05);
  }
  // kind: B bas, T ton, S slap, F ton cu apogiatură (flam); D dundunba, G sangban, K kenkeni; x clopot
  function strike(kind, o) {
    o = o || {};
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), g = o.gain == null ? 1 : o.gain, p = o.pitch || 1;
    switch (kind) {
      case 'B':
        osc(c, t, 90 * p, 65 * p, 0.9 * g, 0.32, 0.14);
        osc(c, t, 180 * p, 125 * p, 0.14 * g, 0.09, 0.06);
        A.noise({ when: t, dur: 0.03, gain: 0.14 * g, filter: 'lowpass', freq: 320 });
        break;
      case 'T':
        osc(c, t, 392 * p, 372 * p, 0.55 * g, 0.16, 0.08);
        osc(c, t, 392 * 1.6 * p, 380 * 1.6 * p, 0.2 * g, 0.09, 0.05);
        A.noise({ when: t, dur: 0.025, gain: 0.12 * g, filter: 'bandpass', freq: 900, q: 1 });
        break;
      case 'S':
        osc(c, t, 830 * p, 780 * p, 0.3 * g, 0.06, 0.04);
        osc(c, t, 830 * 1.6 * p, 800 * 1.6 * p, 0.14 * g, 0.045, 0.03);
        A.noise({ when: t, dur: 0.07, gain: 0.5 * g, filter: 'bandpass', freq: 2600, q: 1.2 });
        A.noise({ when: t, dur: 0.018, gain: 0.12 * g, filter: 'highpass', freq: 5000 });
        break;
      case 'F':
        strike('T', { when: t, gain: g * 0.55, pitch: p * 0.97 });
        strike('T', { when: t + 0.035, gain: g, pitch: p });
        break;
      case 'D':
        osc(c, t, 80, 62, 0.85 * g, 0.45, 0.12);
        A.noise({ when: t, dur: 0.012, gain: 0.1 * g, filter: 'bandpass', freq: 1800, q: 1 });
        break;
      case 'G':
        osc(c, t, 120, 104, 0.7 * g, 0.3, 0.1);
        A.noise({ when: t, dur: 0.012, gain: 0.1 * g, filter: 'bandpass', freq: 2000, q: 1 });
        break;
      case 'K':
        osc(c, t, 176, 160, 0.55 * g, 0.2, 0.08);
        A.noise({ when: t, dur: 0.012, gain: 0.1 * g, filter: 'bandpass', freq: 2200, q: 1 });
        break;
      case 'x':
        osc(c, t, 1050, 1050, 0.11 * g, 0.13);
        osc(c, t, 1585, 1585, 0.08 * g, 0.1);
        osc(c, t, 2640, 2640, 0.04 * g, 0.06);
        break;
    }
  }
  const NAME = { B: 'Bas', T: 'Ton', S: 'Slap' };

  /* ---------------------------------------------- curățenie locală (scope) */
  function scope() {
    const fns = [];
    const run = () => { while (fns.length) { try { fns.pop()(); } catch (e) { console.error(e); } } };
    return { add(fn) { fns.push(fn); S.onLeave(run); }, run };
  }

  /* ------------------------------------------------ toba văzută de sus (SVG) */
  const KEYS = { KeyF: ['T', 'S'], KeyJ: ['T', 'D'], KeyD: ['S', 'S'], KeyK: ['S', 'D'], KeyG: ['B', 'S'], KeyH: ['B', 'D'], Space: ['B', 'D'] };
  const ZPOS = { BS: [128, 150], BD: [172, 150], TS: [80, 215], TD: [220, 215], SS: [80, 85], SD: [220, 85] };
  // opts: {onHit(stroke, hand, audioTime), small, silent, log}
  function makeDrum(sc, opts) {
    opts = opts || {};
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 300 300');
    svg.setAttribute('class', 'djembe-drum' + (opts.small ? ' small' : ''));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Pielea tobei văzută de sus. Centru: bas. Marginea de jos: ton. Marginea de sus: slap. Stânga și dreapta corespund celor două mâini.');
    let ropes = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, x1 = 150 + Math.cos(a) * 134, y1 = 150 + Math.sin(a) * 134, x2 = 150 + Math.cos(a + 0.09) * 147, y2 = 150 + Math.sin(a + 0.09) * 147;
      ropes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d9c7a0" stroke-width="3" stroke-linecap="round"/>`;
    }
    svg.innerHTML = `
<defs><radialGradient id="djembe-skin" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#f4e6c8"/><stop offset=".7" stop-color="#e6d0a4"/><stop offset="1" stop-color="#c9ab78"/></radialGradient></defs>
<circle cx="150" cy="150" r="148" fill="#5a3b22"/>
<circle cx="150" cy="150" r="141" fill="none" stroke="#3a2616" stroke-width="5"/>
${ropes}
<circle cx="150" cy="150" r="132" fill="url(#djembe-skin)"/>
<path class="z" data-z="SS" fill="#f08a6c" d="M18 150 A132 132 0 0 1 150 18 L150 88 A62 62 0 0 0 88 150 Z"/>
<path class="z" data-z="SD" fill="#f08a6c" d="M150 18 A132 132 0 0 1 282 150 L212 150 A62 62 0 0 0 150 88 Z"/>
<path class="z" data-z="TS" fill="#7fd1b9" d="M18 150 A132 132 0 0 0 150 282 L150 212 A62 62 0 0 1 88 150 Z"/>
<path class="z" data-z="TD" fill="#7fd1b9" d="M150 282 A132 132 0 0 0 282 150 L212 150 A62 62 0 0 1 150 212 Z"/>
<path class="z" data-z="BS" fill="#e0a443" d="M150 88 A62 62 0 0 0 150 212 Z"/>
<path class="z" data-z="BD" fill="#e0a443" d="M150 88 A62 62 0 0 1 150 212 Z"/>
<circle cx="150" cy="150" r="62" fill="none" stroke="#a88c5c" stroke-width="1.5" stroke-dasharray="4 5"/>
<line x1="18" y1="150" x2="88" y2="150" stroke="#a88c5c" stroke-width="1.5" stroke-dasharray="4 5"/>
<line x1="212" y1="150" x2="282" y2="150" stroke="#a88c5c" stroke-width="1.5" stroke-dasharray="4 5"/>
<line x1="150" y1="18" x2="150" y2="282" stroke="#a88c5c" stroke-width="1" stroke-dasharray="2 7"/>
<text x="150" y="146" text-anchor="middle">BAS</text><text class="sub" x="150" y="161" text-anchor="middle">G · H</text>
<text x="80" y="82" text-anchor="middle">SLAP</text><text class="sub" x="80" y="97" text-anchor="middle">stânga · D</text>
<text x="220" y="82" text-anchor="middle">SLAP</text><text class="sub" x="220" y="97" text-anchor="middle">dreapta · K</text>
<text x="80" y="218" text-anchor="middle">TON</text><text class="sub" x="80" y="233" text-anchor="middle">stânga · F</text>
<text x="220" y="218" text-anchor="middle">TON</text><text class="sub" x="220" y="233" text-anchor="middle">dreapta · J</text>`;
    const log = opts.log ? h('div.djembe-log', { 'aria-live': 'off' }) : null;
    function fire(stroke, hand, x, y) {
      const t = A.now();
      if (!opts.silent) strike(stroke, { pitch: hand === 'S' ? 0.97 : 1 });
      const z = svg.querySelector('[data-z="' + stroke + hand + '"]');
      if (z) { z.classList.add('hit'); requestAnimationFrame(() => requestAnimationFrame(() => z.classList.remove('hit'))); }
      const r = document.createElementNS(NS, 'circle');
      r.setAttribute('cx', x); r.setAttribute('cy', y); r.setAttribute('r', 8); r.setAttribute('class', 'djembe-ripple');
      r.addEventListener('animationend', () => r.remove());
      svg.append(r);
      while (svg.querySelectorAll('.djembe-ripple').length > 8) svg.querySelector('.djembe-ripple').remove();
      if (log) { log.append(h('span.djembe-c' + stroke, { title: NAME[stroke] }, stroke)); while (log.children.length > 12) log.firstChild.remove(); }
      if (opts.onHit) opts.onHit(stroke, hand, t);
    }
    svg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 300, y = ((e.clientY - r.top) / r.height) * 300;
      const d = Math.hypot(x - 150, y - 150);
      if (d > 140) return;
      const hand = x < 150 ? 'S' : 'D';
      fire(d < 62 ? 'B' : y < 150 ? 'S' : 'T', hand, x.toFixed(1), y.toFixed(1));
    });
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = KEYS[e.code]; if (!k) return;
      const tag = (e.target && e.target.tagName) || '';
      if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
      if (e.code === 'Space') { if (tag === 'BUTTON' || tag === 'A') return; e.preventDefault(); }
      const p = ZPOS[k[0] + k[1]];
      fire(k[0], k[1], p[0], p[1]);
    };
    document.addEventListener('keydown', onKey);
    sc.add(() => document.removeEventListener('keydown', onKey));
    const el = h('div.djembe-drumwrap', svg, log);
    return el;
  }
  const keysHelp = () => h('p.muted.small.djembe-keys', { html: 'Taste: <kbd>G</kbd> <kbd>H</kbd> sau <kbd>Spațiu</kbd> = bas · <kbd>F</kbd> <kbd>J</kbd> = ton · <kbd>D</kbd> <kbd>K</kbd> = slap (stânga / dreapta).' });
  const legend = (dun) => h('div.djembe-legend', { html: '<span><i style="background:#e0a443"></i>B = bas</span><span><i style="background:#7fd1b9"></i>T = ton</span><span><i style="background:#f08a6c"></i>S = slap</span>' + (dun ? '<span><i style="background:#c98a5a"></i>Du = dundunba</span><span><i style="background:#d9b48a"></i>Sa = sangban</span><span><i style="background:#efdcc0"></i>Ke = kenkeni</span><span><i style="background:#d9e2dd"></i>× = clopot</span>' : '') + '<span>d / s = mâna dreaptă / stângă</span>' });

  /* ------------------------------------------------------ grila de ritm */
  const COUNT = { 16: ['1', 'e', 'și', 'a', '2', 'e', 'și', 'a', '3', 'e', 'și', 'a', '4', 'e', 'și', 'a'], 12: ['1', 'și', 'a', '2', 'și', 'a', '3', 'și', 'a', '4', 'și', 'a'], 8: ['1', 'și', '2', 'și', '3', 'și', '4', 'și'] };
  const CYCLE = { dj: '.BTS', dun: '.DGK', bell: '.x' };
  const DUNLAB = { D: 'Du', G: 'Sa', K: 'Ke' };
  const expand = (pat, n) => { let s = pat.replace(/\s|\|/g, ''); while (s.length < n) s += s; return s.slice(0, n).split(''); };
  function paintCell(cell, kind, ch, step, hands) {
    cell.className = 'djembe-cell' + (cell.dataset.beat ? ' beat' : '') + (ch !== '.' ? ' v' + ch : '');
    cell.replaceChildren();
    if (ch === '.') return;
    cell.append(kind === 'dun' ? DUNLAB[ch] : kind === 'bell' ? '×' : ch === 'F' ? 'fT' : ch);
    if (hands && kind === 'dj') cell.append(h('small', ch === 'F' ? 'sd' : step % 2 ? 's' : 'd'));
  }
  function laneEl(n, spb, min) { return h('div.djembe-lane', { style: { gridTemplateColumns: 'repeat(' + n + ', minmax(' + min + 'px, 1fr))' } }); }
  function countLane(n, spb, min) {
    const lane = laneEl(n, spb, min);
    COUNT[n].forEach((c, i) => lane.append(h('div.djembe-count' + (i % spb === 0 ? '.beat' : ''), c)));
    return lane;
  }

  /* opts: {sig:'4/4'|'12/8', bpm, layers:[{kind:'dj'|'dun'|'bell', label, pat, on, voice}], call, callLabel, editable, hands, click}
     Returnează {el, destroy} */
  function groove(sc, opts) {
    const N = opts.sig === '12/8' ? 12 : 16, spb = N / 4, min = opts.editable ? 32 : 17;
    const layers = opts.layers.map((l) => Object.assign({ on: true, voice: 1 }, l, { pat: expand(l.pat, N) }));
    const call = opts.call ? expand(opts.call, N) : null;
    let phase = 'groove', bars = 0, pendingOut = false, phq = [];
    const cols = Array.from({ length: N }, () => []);
    const grid = h('div.djembe-grid', { style: { minWidth: N * min + 'px' } });
    const cl = countLane(N, spb, min); [...cl.children].forEach((c, i) => cols[i].push(c)); grid.append(cl);
    let callLane = null;
    if (call) {
      callLane = laneEl(N, spb, min); callLane.classList.add('off');
      call.forEach((ch, i) => { const c = h('div.djembe-cell', { 'data-beat': i % spb === 0 ? '1' : null }); paintCell(c, 'dj', ch, i, opts.hands); callLane.append(c); cols[i].push(c); });
      grid.append(h('div.djembe-head', opts.callLabel || 'Chemarea'), callLane);
    }
    layers.forEach((L) => {
      const lane = laneEl(N, spb, min); L.lane = lane; lane.classList.toggle('off', !L.on);
      L.pat.forEach((ch, i) => {
        const c = h(opts.editable ? 'button.djembe-cell' : 'div.djembe-cell', { 'data-beat': i % spb === 0 ? '1' : null, type: opts.editable ? 'button' : null, 'aria-label': opts.editable ? L.label + ', pasul ' + (i + 1) : null });
        paintCell(c, L.kind, ch, i, opts.hands);
        if (opts.editable) c.addEventListener('click', () => {
          const cy = CYCLE[L.kind], cur = L.pat[i] === 'F' ? 'T' : L.pat[i];
          L.pat[i] = cy[(cy.indexOf(cur) + 1) % cy.length];
          const now = c.classList.contains('now'); paintCell(c, L.kind, L.pat[i], i, opts.hands); if (now) c.classList.add('now');
          if (L.pat[i] !== '.') play(L, L.pat[i], i, 0);
        });
        lane.append(c); cols[i].push(c);
      });
      const multi = layers.length > 1 || opts.editable;
      if (multi) {
        const b = h('button.btn', { type: 'button', 'aria-pressed': String(L.on), onclick: () => { L.on = !L.on; b.setAttribute('aria-pressed', String(L.on)); b.textContent = L.on ? 'activ' : 'oprit'; lane.classList.toggle('off', !L.on); } }, L.on ? 'activ' : 'oprit');
        grid.append(h('div.djembe-head', h('span', L.label), b));
      } else if (call) grid.append(h('div.djembe-head', L.label));
      grid.append(lane);
    });
    function play(L, ch, step, t) {
      if (L.kind === 'dj') strike(ch, { when: t, gain: L.voice === 2 ? 0.55 : 0.8, pitch: (L.voice === 2 ? 0.9 : 1) * (step % 2 ? 0.97 : 1) });
      else if (L.kind === 'dun') strike(ch, { when: t, gain: 0.75 });
      else strike('x', { when: t, gain: 0.9 });
    }
    const status = h('div.djembe-status.small', { 'aria-live': 'polite' }, ' ');
    const m = S.metronome({
      bpm: opts.bpm || 90, steps: N, stepsPerBeat: spb, click: !!opts.click,
      onSchedule(step, t) {
        if (step === 0) {
          if (phase === 'callin' && bars > 0) phase = 'groove';
          else if (phase === 'callout') phase = 'end';
          else if (pendingOut && phase === 'groove') { phase = 'callout'; pendingOut = false; }
          bars++;
        }
        if (phase === 'end') { strike('B', { when: t, gain: 0.9 }); strike('S', { when: t, gain: 0.7 }); if (layers.some((L) => L.kind === 'dun' && L.on)) strike('D', { when: t, gain: 0.7 }); m.stop(); status.textContent = 'Final împreună, pe timpul 1.'; return; }
        phq.push(phase);
        if (phase !== 'groove' && call[step] !== '.') strike(call[step], { when: t, gain: 0.95, pitch: 1.04 });
        if (phase === 'callin') return;
        layers.forEach((L) => { if (L.on && L.pat[step] !== '.' && !(phase === 'callout' && L.kind === 'dj' && L.voice === 1)) play(L, L.pat[step], step, t); });
      },
      onStep(step) {
        const ph = phq.shift();
        cols.forEach((col, i) => col.forEach((c) => c.classList.toggle('now', i === step)));
        if (callLane) callLane.classList.toggle('off', ph === 'groove');
        if (step === 0) status.textContent = ph === 'callin' ? 'Chemarea: ascultă, intri pe următorul „1”.' : ph === 'callout' ? 'Chemarea de final: ne oprim toți pe următorul „1”.' : pendingOut ? 'Chemarea vine la începutul măsurii următoare…' : 'Ritmul merge. Cântă peste el.';
      },
      onStop() {
        phq = []; cols.forEach((col) => col.forEach((c) => c.classList.remove('now')));
        if (callLane) callLane.classList.add('off');
        refresh();
      },
    });
    const bPlay = h('button.btn.primary', { type: 'button', onclick: () => { if (m.running) { m.stop(); status.textContent = ' '; } else start(false); } });
    const bCall = call && h('button.btn', { type: 'button', onclick: () => { if (!m.running) start(true); else if (phase === 'groove') { pendingOut = true; status.textContent = 'Chemarea vine la începutul măsurii următoare…'; } } });
    const bClick = h('button.btn', { type: 'button', 'aria-pressed': String(!!opts.click), onclick: () => { m.click = !m.click; bClick.setAttribute('aria-pressed', String(m.click)); } }, 'Clic pe timpi');
    const lab = h('span.num.small', m.bpm + ' BPM');
    const range = h('input', { type: 'range', min: 45, max: opts.sig === '12/8' ? 130 : 150, value: m.bpm, 'aria-label': 'Tempo', style: { flex: '1 1 110px', minWidth: '90px', maxWidth: '220px' }, oninput: () => { m.bpm = +range.value; lab.textContent = m.bpm + ' BPM'; } });
    function start(withCall) { phase = withCall ? 'callin' : 'groove'; bars = 0; pendingOut = false; phq = []; m.start(); refresh(); }
    function refresh() { bPlay.textContent = m.running ? 'Oprește' : 'Pornește'; if (bCall) bCall.textContent = m.running ? 'Oprește cu chemare' : 'Pornește cu chemare'; }
    refresh();
    sc.add(() => m.stop());
    const el = h('div.col', h('div.scroll-x', grid), h('div.row', bPlay, bCall, bClick, range, lab), status);
    return { el, destroy: () => m.stop(), metronome: m };
  }

  /* demo de lecție: grilă + (opțional) toba pe care cânți peste */
  function lessonGroove(el, opts, caption) {
    const sc = scope();
    const g = groove(sc, Object.assign({ hands: true, click: true }, opts));
    const stage = h('div.stage', caption && h('p.muted.small', caption), opts.drum === false ? g.el : h('div.djembe-two', g.el, makeDrum(sc, { small: true })), legend(opts.layers.some((l) => l.kind !== 'dj')), opts.drum !== false && keysHelp());
    el.append(stage);
  }

  /* --------------------------------------------------- joc: auzul */
  function earGame(sc, box, onlyTS) {
    let set = onlyTS ? 'TS' : 'BTS', cur = null, vary = 1, ok = 0, total = 0, answered = true;
    const key = 'djembe.auz.' + (onlyTS ? 'ts' : 'toate');
    let best = S.store.get(key, 0), streak = 0;
    const msg = h('div.djembe-status', { 'aria-live': 'polite' }, 'Apasă „Redă sunetul” și alege ce ai auzit.');
    const score = h('span.num.small.muted');
    const upd = () => { score.textContent = 'Corecte: ' + ok + ' din ' + total + ' · serie: ' + streak + ' · cea mai bună serie: ' + best; };
    const playCur = () => strike(cur, { pitch: vary, gain: 0.9 });
    const bPlay = h('button.btn.primary', { type: 'button', onclick: () => {
      if (answered) { cur = set[Math.floor(Math.random() * set.length)]; vary = 0.95 + Math.random() * 0.1; answered = false; msg.textContent = 'Ce ai auzit?'; msg.className = 'djembe-status'; bPlay.textContent = 'Mai redă o dată'; }
      playCur();
    } }, 'Redă sunetul');
    const answers = h('div.row');
    set.split('').forEach((k) => answers.append(h('button.btn', { type: 'button', style: { minWidth: '84px' }, onclick: () => {
      if (answered || !cur) { strike(k); return; }
      answered = true; total++;
      if (k === cur) { ok++; streak++; if (streak > best) { best = streak; S.store.set(key, best); } msg.textContent = 'Corect: ' + NAME[cur].toLowerCase() + '.'; msg.className = 'djembe-status good'; }
      else { streak = 0; msg.textContent = 'Era ' + NAME[cur].toLowerCase() + ', nu ' + NAME[k].toLowerCase() + '. Ascultă-le pe amândouă: apasă butoanele ca să compari.'; msg.className = 'djembe-status bad'; }
      bPlay.textContent = 'Următorul sunet'; upd();
    } }, NAME[k])));
    upd();
    box.append(h('div.row', bPlay), answers, msg, score, h('p.muted.small', 'După ce răspunzi, butoanele redau sunetul lor, ca să poți compara.'));
  }

  /* ------------------------------------------------------------- lecții */
  const pat = (s) => '<code class="djembe-pat">' + s + '</code>';
  const lessons = [
    {
      id: 'instrumentul', title: 'Djembe-ul și lumea lui', level: 1, minutes: 6,
      html: `
<p>Djembe-ul este o tobă în formă de cupă din Africa de Vest. Tradiția lui este legată de popoarele mandinka (malinke) și de regiunea vechiului Imperiu Mali – astăzi Mali, Guineea și țările vecine (Coasta de Fildeș, Burkina Faso, Senegal).</p>
<ul>
<li><strong>Corpul</strong> este sculptat dintr-o singură bucată de lemn tare: o cupă largă sus și un picior îngust, ca un tub, jos. Cupa dă basul, piciorul îl lasă să iasă.</li>
<li><strong>Pielea</strong> este, în mod tradițional, de capră, întinsă foarte tare cu un sistem de inele și frânghii împletite vertical. Strângând frânghiile, toba se acordează mai sus.</li>
<li>Se cântă <strong>cu mâinile goale</strong>, fără bețe.</li>
</ul>
<p>În satele mandinka, djembe-ul nu este un instrument de concert, ci unul de comunitate: însoțește dansul, nunțile, botezurile, munca la câmp, sărbătorile recoltei. Fiecare ritm tradițional are numele lui, ocazia lui și dansul lui. Cel care cântă se numește <strong>djembefola</strong> – „cel care face djembe-ul să vorbească”.</p>
<p>O explicație populară a numelui pornește de la îndemnul în limba bambara „Anke djé, anke bé” – aproximativ „să ne adunăm cu toții în pace”. Este o poveste des spusă, nu o etimologie dovedită, dar descrie bine rostul instrumentului.</p>
<p>Toba are <strong>trei sunete de bază</strong>, pe care le vei învăța pe rând. Ascultă-le mai jos:</p>
<table><tr><th>Sunet</th><th>Literă</th><th>Silabă cântată</th><th>Cum sună</th></tr>
<tr><td>Bas</td><td>B</td><td>„gun” / „dun”</td><td>grav, plin</td></tr>
<tr><td>Ton</td><td>T</td><td>„go” / „do”</td><td>rotund, cu înălțime clară</td></tr>
<tr><td>Slap</td><td>S</td><td>„pa” / „ta”</td><td>acut, pocnit</td></tr></table>
<p class="note">Sunetele din aplicație sunt sintetizate: te ajută să înveți tiparele, numărătoarea și auzul, dar tehnica mâinii se formează numai pe o tobă adevărată.</p>`,
      demo(el) {
        const row = h('div.row');
        'BTS'.split('').forEach((k) => row.append(h('button.btn', { type: 'button', style: { minWidth: '90px' }, onclick: () => strike(k) }, NAME[k] + ' (' + k + ')')));
        row.append(h('button.btn.primary', { type: 'button', onclick: () => S.ui.schedule([['B', 0], ['T', 1], ['S', 2], ['B', 3], ['T', 3.5], ['T', 4], ['S', 5]].map(([k, t]) => ({ t, fn: (w) => strike(k, { when: w }) })), 100) }, 'Ascultă-le pe rând'));
        el.append(h('div.stage', h('p.muted.small', 'Cele trei voci ale tobei'), row));
      },
    },
    {
      id: 'pozitia', title: 'Poziția: toba, corpul, mâinile', level: 1, minutes: 5,
      html: `
<p>Sunetul bun începe cu o poziție relaxată.</p>
<ol>
<li><strong>Așază-te pe marginea unui scaun</strong> fără brațe, cu spatele drept și umerii lăsați.</li>
<li><strong>Ține toba între genunchi</strong>, cu piciorul ei sprijinit pe podea, și <strong>înclin-o puțin în față</strong>, departe de tine. Gura de jos a tobei trebuie să rămână parțial liberă: dacă stă lipită de podea, basul se înăbușă.</li>
<li>Pielea ajunge cam la înălțimea coapselor sau puțin mai sus. <strong>Antebrațele</strong> coboară ușor spre tobă și formează împreună un „V” deschis; coatele stau depărtate de corp, nelipite.</li>
<li>Mâinile se odihnesc pe margine: dacă le lași să cadă firesc, degetele arată spre centrul pielii, iar degetele mari stau ridicate, <strong>în afara marginii</strong> – altfel le lovești de cerc.</li>
</ol>
<p>Se poate cânta și în picioare, cu toba atârnată de o curea peste umeri – așa cântă de obicei solistul la dans.</p>
<ul>
<li>Scoate inelele, ceasul și brățările: rănesc mâna și pielea tobei.</li>
<li>Lovitura pornește din antebraț și încheietură, nu din umăr. Mâna <strong>ricoșează</strong> de pe piele ca de pe o trambulină; nu rămâne apăsată.</li>
<li>Dacă te dor mâinile, lovești prea tare sau prea încordat. Sunetul vine din relaxare și din locul loviturii, nu din forță.</li>
</ul>
<p>Mai jos este pielea văzută de sus, din locul tău. <strong>Centrul</strong> este zona basului. <strong>Marginea</strong> este zona tonului și a slap-ului.</p>
<p class="note">Atenție la o convenție a aplicației: pe toba reală, tonul și slap-ul se cântă în <em>același loc</em>, la margine – diferă doar forma mâinii. Aici, ca să le poți alege cu degetul, tonul este jumătatea de jos a marginii, iar slap-ul jumătatea de sus.</p>`,
      demo(el) { const sc = scope(); el.append(h('div.stage', makeDrum(sc, { log: true }), keysHelp())); },
    },
    {
      id: 'basul', title: 'Basul', level: 1, minutes: 6,
      html: `
<p><strong>Basul (B, „gun”)</strong> este sunetul cel mai grav și cel mai ușor de obținut.</p>
<ol>
<li>Ține mâna plată, cu degetele lipite relaxat și degetul mare ușor depărtat.</li>
<li>Lovește cu <strong>toată palma în zona centrală</strong> a pielii. Nu trebuie chiar în mijlocul geometric: palma cade firesc puțin mai aproape de tine.</li>
<li>Lasă mâna să <strong>ricoșeze imediat</strong>. Dacă rămâne pe piele, sunetul iese mort, scurt.</li>
</ol>
<p>Greșeli frecvente: toba lipită cu gura de podea (basul nu are pe unde ieși), mâna făcută căuș (pocnet în loc de bas), mâna încordată.</p>
<p>Exercițiu: bas pe fiecare timp, alternând mâinile – dreapta, stânga, dreapta, stânga. Numără cu voce tare „1, 2, 3, 4”. (Dacă ești stângaci, inversează peste tot mâinile.)</p>
${pat('B . . . B . . . B . . . B . . .\nd       s       d       s')}
<p>Pornește grila și lovește centrul tobei odată cu fiecare căsuță colorată.</p>`,
      demo(el) { lessonGroove(el, { bpm: 80, layers: [{ kind: 'dj', label: 'Bas pe timpi', pat: 'B...' }], hands: false }, 'Bas pe fiecare timp, mâini alternate'); },
    },
    {
      id: 'tonul', title: 'Tonul', level: 1, minutes: 8,
      html: `
<p><strong>Tonul (T, „go” / „do”)</strong> este sunetul rotund, „cântat”, al tobei – cel cu înălțimea cea mai clară.</p>
<ol>
<li>Lipește cele patru degete între ele și ține-le <strong>drepte și ferme</strong> (nu țepene). Degetul mare stă ridicat, în lateral.</li>
<li>Lovește <strong>la margine</strong>: marginea tobei ajunge cam la baza degetelor, în dreptul articulațiilor mari, astfel încât degetele cad întregi, plat, pe piele.</li>
<li>Degetele ating pielea <strong>toate deodată</strong>, pe toată lungimea lor, și ricoșează.</li>
</ol>
<p>Verificare: tonul bun este plin și „rotund”, fără pocnet metalic. Dacă auzi un clinchet ascuțit, degetele s-au desfăcut sau ai lovit cu vârfurile. Dacă sună înfundat, mâna a intrat prea mult spre centru sau a rămas pe piele.</p>
<p>Exercițiul 1 – tonuri alternate, egale între ele. Scopul: stânga să sune la fel ca dreapta.</p>
${pat('T . T . T . T . T . T . T . T .\nd   s   d   s   d   s   d   s')}
<p>Exercițiul 2 – bas și două tonuri (este grila de mai jos):</p>
${pat('B . T T B . T T B . T T B . T T\nd   d s d   d s d   d s d   d s')}`,
      demo(el) { lessonGroove(el, { bpm: 76, layers: [{ kind: 'dj', label: 'Bas – ton – ton', pat: 'B.TT' }] }, 'Bas pe timp, apoi două tonuri'); },
    },
    {
      id: 'slapul', title: 'Slap-ul și diferența ton / slap', level: 2, minutes: 12,
      html: `
<p><strong>Slap-ul (S, „pa” / „ta”)</strong> este sunetul acut și pocnit, cel care se aude peste toată formația. Este lovitura cea mai grea: aproape toți începătorii au nevoie de săptămâni până când tonul și slap-ul sună clar diferit. E normal.</p>
<p>Se cântă <strong>în același loc ca tonul</strong>, la margine. Ce se schimbă este mâna:</p>
<table><tr><th></th><th>Ton</th><th>Slap</th></tr>
<tr><td>Degetele</td><td>lipite, drepte, ferme</td><td>relaxate, ușor desfăcute și ușor curbate</td></tr>
<tr><td>Ce atinge pielea</td><td>degetele întregi, plat</td><td>mai ales pernițele din vârful degetelor, ca un bici</td></tr>
<tr><td>Mișcarea</td><td>mâna cade „ca o scândură”</td><td>podul palmei atinge marginea, iar degetele sunt aruncate spre piele și sar înapoi</td></tr>
<tr><td>Sunetul</td><td>rotund, cu notă clară</td><td>sec, înalt, cu armonice ascuțite</td></tr></table>
<p>Sfaturi care ajută:</p>
<ul>
<li><strong>Nu lovi mai tare.</strong> Slap-ul nu este un ton mai puternic. Un slap bun se poate cânta încet.</li>
<li>Gândește-te că mâna e udă și vrei să scuturi apa de pe degete pe piele.</li>
<li>Exersează foarte rar perechi <em>ton – slap</em> cu aceeași mână și ascultă dacă se schimbă <em>culoarea</em> sunetului, nu volumul.</li>
<li>Dacă nu iese, nu forța: zece minute pe zi fac mai mult decât o oră o dată pe săptămână.</li>
</ul>
<p>Exercițiu – două tonuri, două slap-uri:</p>
${pat('T . T . S . S . T . T . S . S .\nd   s   d   s   d   s   d   s')}
<p>Mai jos: compară cele două sunete, apoi antrenează-ți auzul. Dacă urechea le desparte sigur, mâna are după ce să se ghideze.</p>`,
      demo(el) {
        const sc = scope();
        const row = h('div.row',
          h('button.btn', { type: 'button', onclick: () => strike('T') }, 'Ton'),
          h('button.btn', { type: 'button', onclick: () => strike('S') }, 'Slap'),
          h('button.btn', { type: 'button', onclick: () => S.ui.schedule(['T', 'S', 'T', 'S', 'T', 'T', 'S', 'S'].map((k, i) => ({ t: i, fn: (w) => strike(k, { when: w, pitch: i % 2 ? 0.97 : 1 }) })), 110) }, 'Ton și slap, alternat'));
        const quiz = h('div.col');
        earGame(sc, quiz, true);
        el.append(h('div.stage', h('p.muted.small', 'Compară'), row, h('p.muted.small', 'Ton sau slap? Test de auz'), quiz));
        lessonGroove(el, { bpm: 72, layers: [{ kind: 'dj', label: 'Ton – ton – slap – slap', pat: 'T.T.S.S.' }] }, 'Cântă peste: două tonuri, două slap-uri');
      },
    },
    {
      id: 'maini', title: 'Alternarea mâinilor și „mâna care urmează”', level: 2, minutes: 8,
      html: `
<p>Notăm mâinile cu <strong>D</strong> (dreapta) și <strong>S</strong> (stânga) – în grile, cu litere mici <strong>d / s</strong>, ca să nu se confunde cu S de la slap.</p>
<p>Imaginează-ți că mâinile bat fără oprire toate subdiviziunile, alternat: d s d s d s d s… Într-un ritm real, unele dintre aceste bătăi sunt lovituri adevărate, iar celelalte sunt „tăcute” – mâna doar se mișcă în aer sau atinge abia simțit pielea. Aceasta este <strong>„mâna care urmează”</strong>: fiecare lovitură este cântată de mâna căreia i-ar fi venit oricum rândul.</p>
<p>Într-o măsură de 4/4 împărțită în 16 pași, regula dă:</p>
<ul>
<li>pe timp și pe jumătatea timpului („1” și „și”) – <strong>mâna dominantă</strong> (d);</li>
<li>pe pașii dintre ele („e” și „a”) – <strong>cealaltă mână</strong> (s).</li>
</ul>
${pat('1 e și a 2 e și a\nd s d  s d s d  s')}
<p>De ce merită: mâinile devin un metronom interior, pauzele capătă exact lungimea lor, iar tiparele noi se învață mai repede, pentru că mâna „știe” singură unde îi este locul.</p>
<p>Exemplu: tiparul de mai jos are lovituri pe 1, pe „a”-ul lui 1, pe 2, pe „și” și pe „a”-ul lui 2. Regula dă mâinile d · · s d · d s.</p>
<p class="note">Este un principiu de învățare, nu o lege. Profesorii și tradițiile locale folosesc și alte digitații, iar soliștii le schimbă după frază. Învață întâi regula, apoi excepțiile.</p>`,
      demo(el) { lessonGroove(el, { bpm: 70, layers: [{ kind: 'dj', label: 'Urmărește literele mici: d / s', pat: 'S..SS.TT' }] }, 'Mâinile „merg” tot timpul; lovesc doar unde e căsuță colorată'); },
    },
    {
      id: 'numaratoarea', title: 'Numărătoarea: 4/4 și 12/8', level: 1, minutes: 7,
      html: `
<p>Ritmurile de djembe se sprijină pe un puls de <strong>patru timpi</strong> – cei pe care bați din picior sau pe care calcă dansatorii. Diferă felul în care se împarte fiecare timp.</p>
<ul>
<li><strong>Binar – 4/4:</strong> fiecare timp are 4 pași egali. Numărăm „1 e și a, 2 e și a, 3 e și a, 4 e și a” – în total <strong>16 pași</strong>.</li>
<li><strong>Ternar – 12/8:</strong> fiecare timp are 3 pași egali. Numărăm „1 și a, 2 și a, 3 și a, 4 și a” – în total <strong>12 pași</strong>. Se simte legănat, rotund.</li>
</ul>
<p>În grilele din aplicație, fiecare căsuță este un pas, iar linia mai groasă marchează începutul unui timp. Un punct înseamnă pauză.</p>
<p>În tradiție, ritmurile nu se învață din grile, ci <strong>cântându-le cu vocea</strong>: „gun” pentru bas, „go do” pentru tonuri, „pa ta” pentru slap-uri. Fă la fel: dacă poți spune un tipar, îl poți și cânta.</p>
<p>Exercițiu: pornește grila, numără cu voce tare toți pașii și bate basul doar pe timpi. Apoi schimbă pe 12/8 și simte diferența.</p>`,
      demo(el) {
        const sc = scope(), box = h('div.col');
        let g = null, sig = '4/4';
        const b4 = h('button.btn', { type: 'button', onclick: () => set('4/4') }, '4/4 · 16 pași');
        const b12 = h('button.btn', { type: 'button', onclick: () => set('12/8') }, '12/8 · 12 pași');
        function set(s) {
          sig = s; if (g) g.destroy();
          b4.setAttribute('aria-pressed', String(s === '4/4')); b12.setAttribute('aria-pressed', String(s === '12/8'));
          g = groove(sc, { sig: s, bpm: 66, click: true, layers: [{ kind: 'dj', label: 'Bas pe timpi', pat: s === '4/4' ? 'B...' : 'B..' }] });
          box.replaceChildren(g.el);
        }
        set(sig);
        el.append(h('div.stage', h('div.row', b4, b12), h('div.djembe-two', box, makeDrum(sc, { small: true })), keysHelp()));
      },
    },
    {
      id: 'acompaniament', title: 'Primul ritm de acompaniament', level: 2, minutes: 10,
      html: `
<p>Într-un ansamblu, cele mai multe djembe-uri nu cântă solo, ci <strong>acompaniamente</strong>: tipare scurte, repetate neschimbat, care împreună formează ritmul. Primul pe care îl învață aproape oricine este acesta:</p>
${pat('1 e și a 2 e și a\nS .  . S S .  T T\nd      s d    d s')}
<p>Spus cu vocea: <em>„pa · · ta pa · go do”</em>. Durează doi timpi și se repetă de două ori într-o măsură. Este un acompaniament standard, predat peste tot și folosit, cu mici variații, în multe ritmuri binare – de aceea i se spune uneori, în glumă, „pașaportul”.</p>
<p>Cum îl înveți:</p>
<ol>
<li>Spune-l cu vocea până merge singur.</li>
<li>Cântă-l foarte rar (60 BPM), cu mâinile „mergând” continuu (lecția precedentă).</li>
<li>Ascultă golul dintre primul și al doilea slap: sunt două pauze, nu una. Acolo grăbesc toți începătorii.</li>
<li>Urcă tempoul treptat, câte 5–10 BPM, numai când tiparul iese curat de opt ori la rând.</li>
</ol>
<p class="note">Versiune de învățare simplificată. În tradiție, fiecare ritm are acompaniamentele lui, cu nuanțe care diferă de la sat la sat și de la un maestru la altul.</p>`,
      demo(el) { lessonGroove(el, { bpm: 72, layers: [{ kind: 'dj', label: 'Acompaniament 1', pat: 'S..SS.TT' }] }, 'Acompaniamentul 1 – ascultă două măsuri, apoi intră și tu'); },
    },
    {
      id: 'chemarea', title: 'Chemarea: cum pornește și cum se oprește ritmul', level: 2, minutes: 8,
      html: `
<p>Într-un cerc de tobe nu numără nimeni „trei, patru”. Ritmul este pornit și oprit de o frază-semnal cântată de solist, numită <strong>chemare</strong> (în engleză <em>call</em> sau <em>break</em>, în franceză <em>appel</em>).</p>
<ul>
<li><strong>La început:</strong> solistul cântă chemarea singur; ea arată tempoul și locul timpului 1. Toți intră pe primul timp de după chemare.</li>
<li><strong>La final:</strong> solistul cântă aceeași chemare peste ritm. Toți ceilalți continuă până la capătul ei și se opresc împreună, cu o singură lovitură pe timpul 1 următor.</li>
<li><strong>În mijloc:</strong> chemarea poate anunța și o schimbare – alt pas de dans, o pauză comună, o parte nouă.</li>
</ul>
<p>O formă de chemare în 4/4, des predată începătorilor:</p>
${pat('1 e și a 2 e și a 3 e și a 4 e și a\nfT . T T . T  . T T .  . . . .  . . .')}
<p><strong>fT</strong> înseamnă ton cu apogiatură (<em>flam</em>): cele două mâini lovesc aproape în același timp, una cu o clipă înaintea celeilalte – „tra”. Restul măsurii este liniște: în ea respiri și te pregătești să intri.</p>
<p>În demonstrație: „Pornește cu chemare” cântă chemarea, apoi intră acompaniamentul. Cât merge ritmul, „Oprește cu chemare” o cântă din nou la începutul măsurii următoare, iar ritmul se încheie pe timpul 1.</p>
<p class="note">Versiune de învățare simplificată: chemarea diferă de la ritm la ritm și de la un profesor la altul. Important este mecanismul – asculți semnalul și reacționezi la el fără să te oprești din numărat.</p>`,
      demo(el) { lessonGroove(el, { bpm: 84, call: 'F.TT.T.TT.......', layers: [{ kind: 'dj', label: 'Acompaniament 1', pat: 'S..SS.TT' }] }, 'Chemare – ritm – chemare – final'); },
    },
    {
      id: 'doua-voci', title: 'Al doilea acompaniament: două djembe-uri împreună', level: 2, minutes: 10,
      html: `
<p>Farmecul muzicii de djembe vine din <strong>suprapunere</strong>: două tipare simple, cântate deodată, dau o melodie pe care niciunul nu o cântă singur.</p>
<p>Al doilea acompaniament de învățat:</p>
${pat('1 e și a 2 e și a\nT .  T T S .  . S\nd    d s d      s')}
<p>Cu vocea: <em>„go · go do pa · · ta”</em>. Observă că este rudă cu primul: celule asemănătoare (slap – pauză – pauză – slap și o grupare de tonuri), în ordine inversă.</p>
<p>Puse unul peste altul:</p>
${pat('Djembe 1   S . . S S . T T\nDjembe 2   T . T T S . . S')}
<p>Tonurile unuia cad în golurile celuilalt, iar slap-urile se întâlnesc pe timpul 2. Ascultă „melodia” de tonuri care trece de la o tobă la alta.</p>
<p>Exercițiu în trei pași, cu grila de mai jos:</p>
<ol>
<li>Lasă ambele voci active și doar ascultă. Cântă cu vocea când una, când cealaltă.</li>
<li>Oprește djembe 1 și cântă-l tu peste djembe 2.</li>
<li>Invers. Greul nu este tiparul tău, ci să nu fii „furat” de celălalt.</li>
</ol>
<p class="note">Tipare de învățare simplificate, în spiritul acompaniamentelor standard din ritmurile binare.</p>`,
      demo(el) { lessonGroove(el, { bpm: 80, call: 'F.TT.T.TT.......', click: false, layers: [{ kind: 'dj', label: 'Djembe 1', pat: 'S..SS.TT' }, { kind: 'dj', label: 'Djembe 2', pat: 'T.TTS..S', voice: 2 }] }, 'Oprește vocea pe care vrei s-o cânți tu'); },
    },
    {
      id: 'dunun', title: 'Polifonia: tobele dunun și clopotul', level: 2, minutes: 10,
      html: `
<p>Djembe-ul nu cântă singur. Temelia ansamblului tradițional sunt cele trei tobe <strong>dunun</strong> (scris și <em>dundun</em>): cilindrice, cu piele de vacă la ambele capete, lovite cu bățul.</p>
<table><tr><th>Toba</th><th>Mărime și sunet</th><th>Rol obișnuit</th></tr>
<tr><td><strong>Dundunba</strong></td><td>cea mai mare, cea mai gravă</td><td>accente rare și grele, „vocea de bas”</td></tr>
<tr><td><strong>Sangban</strong></td><td>mijlocie</td><td>de multe ori poartă tiparul după care se recunoaște ritmul</td></tr>
<tr><td><strong>Kenkeni</strong></td><td>cea mai mică, cea mai înaltă</td><td>tipar scurt, constant, care ține pulsul</td></tr></table>
<p>În stilul tradițional din Guineea, fiecare dunun stă culcat și are prins deasupra un <strong>clopot</strong> de fier (<em>kenken</em>): cu o mână se lovește pielea cu bățul, cu cealaltă clopotul. În formațiile de scenă („stil balet”), un singur om cântă adesea toate cele trei tobe, așezate în picioare.</p>
<p>Împreună, cele trei dunun cântă o adevărată <strong>melodie de bas</strong>. Peste ea vin acompaniamentele de djembe, iar deasupra tuturor, solistul. Dansatorii ascultă mai ales dunun-urile – la fel trebuie să faci și tu.</p>
<p>Exercițiu de ascultare activă:</p>
<ol>
<li>Pornește doar dunun-urile și clopotul. Bate timpii din picior și cântă melodia cu vocea.</li>
<li>Găsește unde cade dundunba față de timpul 1.</li>
<li>Abia apoi cântă acompaniamentul 1 pe tobă, peste ele. Dacă te pierzi, taci, ascultă clopotul și intră din nou pe „1”.</li>
</ol>
<p class="note">Linia de dunun și clopot de mai jos este un <strong>ritm de exersare</strong> compus pentru aplicație, nu un ritm tradițional anume.</p>`,
      demo(el) {
        lessonGroove(el, { bpm: 84, click: false, hands: true, call: 'F.TT.T.TT.......', layers: [
          { kind: 'dj', label: 'Djembe (tu)', pat: 'S..SS.TT', on: false },
          { kind: 'dun', label: 'Dunun', pat: 'D..G..G.D..G.KK.' },
          { kind: 'bell', label: 'Clopot', pat: 'x.xx.xx.x.xx.xx.' }] }, 'Ascultă stratul de dunun și clopot, apoi cântă peste el');
      },
    },
    {
      id: 'ternar', title: 'Ritmul ternar: 12/8', level: 3, minutes: 12,
      html: `
<p>O mare parte din repertoriul mandinka este <strong>ternar</strong>: fiecare dintre cei patru timpi se împarte în trei. Senzația este legănată, ca un galop rotund.</p>
${pat('1 și a 2 și a 3 și a 4 și a')}
<p><strong>Mâinile în ternar.</strong> Dacă alternezi continuu (d s d s d s…), timpul 1 cade pe dreapta, timpul 2 pe stânga, timpul 3 iar pe dreapta: mâna care „conduce” se schimbă la fiecare timp. La început pare ciudat, dar tocmai asta dă legănarea. Un tipar de doi timpi (6 pași) revine mereu pe aceeași mână.</p>
<p>Două acompaniamente ternare de exersare:</p>
${pat('1 și a 2 și a\nS  . . S  T T      „pa · · ta go do”\nd      s  d s')}
${pat('1 și a 2 și a\nS  . T S  . B      „pa · go ta · gun”\nd    d s    s')}
<p><strong>Clopotul.</strong> În demonstrație auzi un tipar de șapte lovituri pe 12 pași, foarte răspândit în muzica vest-africană ca reper de orientare:</p>
${pat('1 și a 2 și a 3 și a 4 și a\n×  . × .  × × .  × . ×  . ×')}
<p>Bate timpii din picior în timp ce asculți clopotul: ai să simți cum el „trage” spre trei, iar piciorul spre patru. Această tensiune între 3 și 4 este inima ritmurilor ternare.</p>
<p>Cursa clasică: să cânți ternarul „drept”, ca pe un 4/4 șchiopătat. Numără mereu „1 și a” cu voce tare și ține pașii egali.</p>
<p class="note">Tiparele de djembe și dunun de aici sunt <strong>ritmuri de exersare</strong> în formele obișnuite ale acompaniamentelor ternare; ritmurile tradiționale în 12/8 se învață cel mai bine direct de la un profesor.</p>`,
      demo(el) {
        lessonGroove(el, { sig: '12/8', bpm: 72, click: true, call: 'F.TT.TT.T...', callLabel: 'Chemare (de exersare)', layers: [
          { kind: 'dj', label: 'Djembe 1', pat: 'S..STT' },
          { kind: 'dj', label: 'Djembe 2', pat: 'S.TS.B', voice: 2, on: false },
          { kind: 'dun', label: 'Dunun', pat: 'D.D.GG.G.K.K', on: false },
          { kind: 'bell', label: 'Clopot', pat: 'x.x.xx.x.x.x' }] }, 'Începe cu djembe 1 și clopotul; adaugă apoi celelalte straturi');
      },
    },
    {
      id: 'improvizatie', title: 'Improvizație: întrebări și răspunsuri', level: 3, minutes: 12,
      html: `
<p>Solistul nu cântă „orice, repede”. Un solo bun este o <strong>conversație</strong>: fraze scurte, cu pauze, care răspund dansatorului, dunun-urilor sau unui alt toboșar. Cel mai simplu mod de a începe este jocul <strong>întrebare – răspuns</strong>.</p>
<p>Reguli pentru primele tale răspunsuri:</p>
<ol>
<li><strong>Puține note.</strong> Trei–cinci lovituri într-o măsură ajung. Pauza face parte din frază.</li>
<li><strong>Imită, apoi schimbă un singur lucru:</strong> același ritm cu alte sunete (tonuri în loc de slap-uri) sau aceleași sunete cu un final diferit.</li>
<li><strong>Termină clar</strong> – de exemplu cu un slap sau un bas pe timpul 3 sau 4 – și lasă loc întrebării următoare.</li>
<li><strong>Nu pierde pulsul.</strong> O frază simplă, pusă la locul ei, sună mai bine decât una complicată și alunecată. Bate timpii din picior.</li>
<li>Folosește contrastul dintre cele trei sunete: grav / rotund / ascuțit. Este toată „gama” ta.</li>
</ol>
<p>În exercițiul de mai jos, dunun-ul ține ritmul. Într-o măsură, aplicația cântă o întrebare; în măsura următoare e liniște pentru răspunsul tău. Nu există răspuns greșit dacă rămâi în tempo.</p>
<p>Idei: răspunde întâi exact la fel (ecou). Apoi răspunde doar cu basuri și tonuri. Apoi începe răspunsul tău acolo unde întrebarea a avut pauză.</p>`,
      demo(el) {
        const sc = scope();
        const Q = ['T.TTS...T.TTS...', 'B..TT.S.B..TT.S.', 'S.S.TTTTS.......', 'TT..SS..TT..S...', 'B.B.TTS...TTS...', 'S..S..S.TTTTS...'].map((p) => p.split(''));
        const DUN = 'D...G...D.G.G...'.split('');
        let bar = 0, q = Q[0], phq = [];
        const lane = laneEl(16, 4, 17), cells = [];
        for (let i = 0; i < 16; i++) { const c = h('div.djembe-cell', { 'data-beat': i % 4 === 0 ? '1' : null }); lane.append(c); cells.push(c); }
        const showQ = (p) => cells.forEach((c, i) => paintCell(c, 'dj', p ? p[i] : '.', i, false));
        const status = h('div.djembe-big', { 'aria-live': 'polite' }, 'Întrebare – răspuns');
        const m = S.metronome({
          bpm: 84, steps: 16, stepsPerBeat: 4, click: false,
          onSchedule(step, t) {
            if (step === 0) { bar++; if (bar % 2 === 1) q = Q[Math.floor(Math.random() * Q.length)]; }
            const ask = bar % 2 === 1; phq.push([ask, q]);
            if (DUN[step] !== '.') strike(DUN[step], { when: t, gain: 0.5 });
            if (ask && q[step] !== '.') strike(q[step], { when: t, gain: 0.8, pitch: 1.04 });
          },
          onStep(step) {
            const [ask, p] = phq.shift();
            if (step === 0) { showQ(ask ? p : null); status.textContent = ask ? 'Întrebare – ascultă' : 'Răspunsul tău'; status.style.color = ask ? '' : '#e0a443'; }
            cells.forEach((c, i) => c.classList.toggle('now', i === step));
          },
          onStop() { phq = []; bar = 0; cells.forEach((c) => c.classList.remove('now')); status.textContent = 'Întrebare – răspuns'; status.style.color = ''; btn.textContent = 'Pornește'; },
        });
        const btn = h('button.btn.primary', { type: 'button', onclick: () => { btn.textContent = m.toggle() ? 'Oprește' : 'Pornește'; } }, 'Pornește');
        const lab = h('span.num.small', '84 BPM');
        const range = h('input', { type: 'range', min: 60, max: 120, value: 84, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; lab.textContent = m.bpm + ' BPM'; } });
        showQ(null);
        const grid = h('div.djembe-grid', { style: { minWidth: '272px' } }, countLane(16, 4, 17), lane);
        el.append(h('div.stage', status, h('div.djembe-two', h('div.col', h('div.scroll-x', grid), h('div.row', btn, range, lab)), makeDrum(sc, { small: true, log: true })), keysHelp()));
      },
    },
    {
      id: 'cercul', title: 'Cântatul în cerc', level: 3, minutes: 8,
      html: `
<p>Djembe-ul se învață singur acasă, dar se cântă împreună cu alții. Câteva lucruri fac diferența dintre gălăgie și muzică:</p>
<ul>
<li><strong>Ascultă mai mult decât cânți.</strong> Reperul este stratul de dunun și clopotul. Dacă nu le mai auzi, cânți prea tare.</li>
<li><strong>Ține-ți partea.</strong> Acompaniamentul nu este „partea plictisitoare”: fără el, solistul nu are pe ce sta. Un acompaniament egal și curat este cel mai apreciat lucru într-un cerc.</li>
<li><strong>Nu grăbi.</strong> Grupurile accelerează aproape întotdeauna. Respiră, lasă umerii jos și sprijină-te pe dundunba.</li>
<li><strong>Urmărește solistul</strong> și chemările lui: el pornește, schimbă și oprește ritmul.</li>
<li><strong>Dacă te pierzi, oprește-te.</strong> Ascultă o măsură-două, găsește timpul 1 și intră din nou. Nimeni nu se supără pe o pauză; toată lumea aude o tobă rătăcită.</li>
<li><strong>Un singur solist pe rând.</strong> Restul îl susțin.</li>
</ul>
<p>Respectă tradiția din care vine instrumentul: ritmurile au nume, povești și ocazii. Când înveți un ritm tradițional de la un profesor, întreabă de unde vine, cine îl cântă și când se dansează – face parte din ritm.</p>
<p><strong>Un plan de exersare de 15 minute:</strong></p>
<ol>
<li>3 minute – sunete: bas, ton, slap, rar, cu fiecare mână; ascultă dacă stânga sună ca dreapta.</li>
<li>4 minute – un acompaniament cu metronomul, la un tempo la care iese curat.</li>
<li>4 minute – același acompaniament peste dunun și clopot (tabul „Ritmuri”).</li>
<li>2 minute – chemare, intrare, chemare, final.</li>
<li>2 minute – joacă liberă: întrebări și răspunsuri.</li>
</ol>
<p>Mai jos ai ansamblul întreg. Pornește-l cu chemarea, alege-ți un strat, oprește-l din grilă și cântă-l tu.</p>`,
      demo(el) {
        lessonGroove(el, { bpm: 92, click: false, call: 'F.TT.T.TT.......', layers: [
          { kind: 'dj', label: 'Djembe 1', pat: 'S..SS.TT' },
          { kind: 'dj', label: 'Djembe 2', pat: 'T.TTS..S', voice: 2 },
          { kind: 'dun', label: 'Dunun', pat: 'D..G..G.D..G.KK.' },
          { kind: 'bell', label: 'Clopot', pat: 'x.xx.xx.x.xx.xx.' }] }, 'Ansamblul complet (ritm de exersare)');
      },
    },
  ];

  /* ---------------------------------------------------------- tab: Cântă */
  function renderPlay(el) {
    const sc = scope();
    const metro = S.ui.metronome({ bpm: 90, beats: 4 });
    const drum = makeDrum(sc, { log: true });
    const side = h('div.col',
      h('h3', 'Toba ta'),
      h('p.muted.small', 'Atinge centrul pentru bas, jumătatea de jos a marginii pentru ton și jumătatea de sus pentru slap. Partea stângă și cea dreaptă sunt cele două mâini; poți atinge cu mai multe degete deodată.'),
      keysHelp(),
      h('p.muted.small', 'Pe toba reală, tonul și slap-ul se cântă în același loc – diferă forma mâinii.'),
      metro,
      h('p.muted.small', 'Sub tobă apar ultimele lovituri.'));
    el.append(h('div.stage', h('div.djembe-play', drum, side)));
    const ideas = [['Încălzire', 'B . T T B . T T', 'bas – ton ton'], ['Acompaniament 1', 'S . . S S . T T', 'pa · · ta pa · go do'], ['Acompaniament 2', 'T . T T S . . S', 'go · go do pa · · ta'], ['Ternar (12/8)', 'S . . S T T', 'pa · · ta go do']];
    const grid = h('div.grid');
    ideas.forEach(([t, p, v]) => grid.append(h('div.card', h('h4', t), h('code.djembe-pat', p), h('span.muted.small', '„' + v + '”'))));
    el.append(h('div.col', h('h3', 'Ce să cânți'), grid));
  }

  /* -------------------------------------------------------- tab: Ritmuri */
  const CALL4 = 'F.TT.T.TT.......', CALL12 = 'F.TT.TT.T...';
  const PRESETS = [
    { id: 'std', name: 'Acompaniamente standard · 4/4', sig: '4/4', bpm: 92, call: CALL4,
      note: 'Cele două acompaniamente de djembe sunt tipare standard, predate pe scară largă și folosite în multe ritmuri binare (versiune de învățare simplificată). Linia de dunun și clopot este un ritm de exersare compus pentru aplicație.',
      layers: [['dj', 'Djembe 1', 'S..SS.TT'], ['dj', 'Djembe 2', 'T.TTS..S'], ['dun', 'Dunun', 'D..G..G.D..G.KK.'], ['bell', 'Clopot', 'x.xx.xx.x.xx.xx.']] },
    { id: 'incep', name: 'Ritm de exersare „Primii pași” · 4/4', sig: '4/4', bpm: 76, call: CALL4,
      note: 'Ritm de exersare original, pentru începători: bas și tonuri la djembe 1, acompaniamentul standard la djembe 2, dunun rar.',
      layers: [['dj', 'Djembe 1', 'B.TTB.S.'], ['dj', 'Djembe 2', 'S..SS.TT'], ['dun', 'Dunun', 'D...G...D...G.G.'], ['bell', 'Clopot', 'x.x.x.x.x.x.x.x.']] },
    { id: 'vioi', name: 'Ritm de exersare „Sărbătoare” · 4/4', sig: '4/4', bpm: 108, call: CALL4,
      note: 'Ritm de exersare original, vioi. Nu este un ritm tradițional; folosește-l ca să exersezi ascultarea unei linii de dunun mai dense.',
      layers: [['dj', 'Djembe 1', 'S.TTS..B'], ['dj', 'Djembe 2', 'S..SS.TT'], ['dun', 'Dunun', 'D.D..G.GD....GKK'], ['bell', 'Clopot', 'x.x.xx.xx.x.xxxx']] },
    { id: 'tern1', name: 'Ritm de exersare ternar 1 · 12/8', sig: '12/8', bpm: 76, call: CALL12,
      note: 'Ritm de exersare în 12/8. Clopotul cântă tiparul de șapte lovituri, foarte răspândit în muzica vest-africană; djembe-urile și dunun-ul sunt tipare de exersare.',
      layers: [['dj', 'Djembe 1', 'S..STT'], ['dj', 'Djembe 2', 'S.TS.B'], ['dun', 'Dunun', 'D.D.GG.G.K.K'], ['bell', 'Clopot', 'x.x.xx.x.x.x']] },
    { id: 'tern2', name: 'Ritm de exersare ternar 2 · 12/8', sig: '12/8', bpm: 96, call: CALL12,
      note: 'Ritm de exersare original în 12/8, mai rapid: tonuri legănate la djembe 1, dunun pe timpi.',
      layers: [['dj', 'Djembe 1', 'B.TT.S'], ['dj', 'Djembe 2', 'S..STT'], ['dun', 'Dunun', 'D..G.GD..K.K'], ['bell', 'Clopot', 'x.xx.xx.xx.x']] },
  ];
  function renderRhythms(el) {
    const sc = scope();
    let g = null;
    const box = h('div.col'), note = h('p.muted.small');
    const sel = h('select', { 'aria-label': 'Ritm', onchange: () => load(sel.value) }, PRESETS.map((p) => h('option', { value: p.id }, p.name)));
    function load(id) {
      const P = PRESETS.find((p) => p.id === id) || PRESETS[0];
      S.store.set('djembe.ritm', P.id); sel.value = P.id;
      if (g) g.destroy();
      g = groove(sc, { sig: P.sig, bpm: P.bpm, call: P.call, callLabel: 'Chemarea (versiune de învățare)', editable: true, hands: true,
        layers: P.layers.map(([kind, label, p], i) => ({ kind, label, pat: p, voice: kind === 'dj' && i === 1 ? 2 : 1 })) });
      box.replaceChildren(g.el); note.textContent = P.note;
    }
    el.append(h('div.stage',
      h('div.row', h('label.field', { style: { flex: '1 1 240px', maxWidth: '420px' } }, 'Ritm', sel), h('button.btn', { type: 'button', onclick: () => load(sel.value) }, 'Reface tiparul')),
      note, box, legend(true),
      h('p.muted.small', 'Apasă „activ / oprit” ca să scoți un strat și să-l cânți tu. Apasă o căsuță ca să schimbi lovitura (pauză → B → T → S; la dunun: pauză → Du → Sa → Ke). Pe ecrane înguste, grila se derulează lateral.')));
    load(S.store.get('djembe.ritm', 'std'));
    el.append(h('div.grid',
      h('div.card', h('h4', 'Cum citești grila'), h('p.small.muted', 'Fiecare rând este un instrument, fiecare căsuță un pas. În 4/4 sunt 16 pași (4 pe timp), în 12/8 sunt 12 (3 pe timp). Linia groasă din stânga unei căsuțe marchează începutul timpului.')),
      h('div.card', h('h4', 'Cum exersezi'), h('p.small.muted', 'Întâi ascultă doar dunun-ul și clopotul. Adaugă un djembe, cântă-l cu vocea, apoi oprește-l și cântă-l tu. Pornește și oprește cu chemarea.')),
      h('div.card', h('h4', 'Despre aceste ritmuri'), h('p.small.muted', 'Sunt versiuni de învățare și ritmuri de exersare, nu transcrieri ale unor ritmuri tradiționale. Ritmurile cu nume (Kuku, Djolé, Soli…) se învață cel mai bine de la un profesor, cu povestea și dansul lor.'))));
  }

  /* ----------------------------------------------------- tab: Antrenament */
  function gamePrecision(sc, box) {
    const ROUND = 16;
    let beats = [], hits = [], period = 0.75, bpm = S.store.get('djembe.prec.bpm', 80), best = S.store.get('djembe.prec.best', 0);
    const bar = h('div.djembe-bar'), big = h('div.djembe-big.num', '—');
    const msg = h('div.djembe-status', { 'aria-live': 'polite' }, 'Pornește, ascultă patru clicuri, apoi lovește toba exact pe fiecare clic.');
    const stat = h('span.num.small.muted', 'Cel mai bun scor: ' + best + ' din 100');
    const dots = h('div.metro-dots'); for (let i = 0; i < 4; i++) dots.append(h('i'));
    const m = S.metronome({
      bpm, steps: 4, click: true,
      onSchedule(step, t) { beats.push(t); if (beats.length > 12) beats.shift(); period = 60 / m.bpm; },
      onStep(step) { [...dots.children].forEach((d, i) => d.classList.toggle('on', i === step)); },
      onStop() { [...dots.children].forEach((d) => d.classList.remove('on')); btn.textContent = 'Pornește runda'; },
    });
    const pts = (ms) => { const a = Math.abs(ms); return a <= 25 ? 100 : Math.max(0, Math.round(100 - ((a - 25) * 100) / 125)); };
    function onHit(stroke, hand, t) {
      if (!m.running || !beats.length) return;
      const c = A.ctx(), lat = c.outputLatency || c.baseLatency || 0, tt = t - lat;
      const cand = beats.concat([beats[beats.length - 1] + period]);
      let bestD = 9; cand.forEach((b) => { if (Math.abs(tt - b) < Math.abs(bestD)) bestD = tt - b; });
      const ms = Math.round(bestD * 1000);
      hits.push(ms);
      bar.querySelectorAll('i').forEach((d) => d.classList.remove('last'));
      bar.append(h('i.last', { style: { left: Math.max(2, Math.min(98, 50 + (ms / 150) * 50)) + '%' } }));
      big.textContent = (ms > 0 ? '+' : '') + ms + ' ms';
      const a = Math.abs(ms);
      msg.className = 'djembe-status'; msg.style.color = a <= 25 ? '#5fc391' : a <= 70 ? '#e0a443' : '#ef7d70';
      msg.textContent = (a <= 25 ? 'Exact pe timp' : ms < 0 ? 'Prea devreme' : 'Prea târziu') + ' · lovitura ' + hits.length + ' din ' + ROUND;
      if (hits.length >= ROUND) finish();
    }
    function finish() {
      m.stop();
      const score = Math.round(hits.reduce((s, v) => s + pts(v), 0) / hits.length), mean = Math.round(hits.reduce((s, v) => s + v, 0) / hits.length), abs = Math.round(hits.reduce((s, v) => s + Math.abs(v), 0) / hits.length);
      if (score > best) { best = score; S.store.set('djembe.prec.best', best); }
      big.textContent = score + ' / 100';
      msg.style.color = '';
      msg.textContent = 'Abatere medie: ' + abs + ' ms. ' + (Math.abs(mean) <= 12 ? 'Ești centrat pe timp.' : mean < 0 ? 'În medie cânți cu ' + -mean + ' ms înaintea clicului: ai tendința să grăbești.' : 'În medie cânți cu ' + mean + ' ms după clic: ai tendința să întârzii.');
      stat.textContent = 'Cel mai bun scor: ' + best + ' din 100';
    }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (m.running) { m.stop(); return; }
      hits = []; beats = []; bar.replaceChildren(); big.textContent = '—'; msg.style.color = ''; msg.textContent = 'Lovește pe fiecare clic. Orice sunet e bun.';
      m.start(); btn.textContent = 'Oprește';
    } }, 'Pornește runda');
    const lab = h('span.num.small', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; lab.textContent = m.bpm + ' BPM'; S.store.set('djembe.prec.bpm', m.bpm); } });
    sc.add(() => m.stop());
    box.append(h('div.djembe-two',
      h('div.col', h('div.row', btn, range, lab, dots), big, h('div.col', { style: { gap: '4px' } }, bar, h('div.djembe-barlab', h('span', '−150 ms · devreme'), h('span', 'pe timp'), h('span', 'târziu · +150 ms'))), msg, stat,
        h('p.muted.small', '16 lovituri pe rundă. Sub 25 ms abatere înseamnă punctaj maxim. Cu boxe sau căști Bluetooth, întârzierea lor se adaugă la măsurătoare – folosește căști cu fir sau difuzorul dispozitivului.')),
      makeDrum(sc, { small: true, onHit })), keysHelp());
  }

  function gameEcho(sc, box) {
    const LV = [
      { name: 'Ușor', bpm: 80, set: 'BT', p: [1, 0, 0.75, 0, 0.75, 0, 0.6, 0] },
      { name: 'Mediu', bpm: 84, set: 'BTS', p: [1, 0.3, 0.7, 0.4, 0.7, 0.3, 0.5, 0.15] },
      { name: 'Greu', bpm: 96, set: 'BTS', p: [0.9, 0.55, 0.7, 0.6, 0.7, 0.55, 0.6, 0.3] },
    ];
    let lv = S.store.get('djembe.ecou.nivel', 0); if (!LV[lv]) lv = 0;
    let q = null, n = 0, ansStart = 0, stepDur = 0.3, hits = [], phq = [], rounds = 0, sum = 0, best = S.store.get('djembe.ecou.best', 0);
    const mk = (label) => { const lane = laneEl(8, 2, 26), cells = []; for (let i = 0; i < 8; i++) { const c = h('div.djembe-cell', { 'data-beat': i % 2 === 0 ? '1' : null }); c.className = 'djembe-cell' + (i % 2 === 0 ? ' beat' : ''); lane.append(c); cells.push(c); } return { lane, cells, head: h('div.djembe-head', label) }; };
    const LQ = mk('Întrebarea'), LA = mk('Răspunsul tău');
    const paint = (L, arr, marks) => L.cells.forEach((c, i) => { paintCell(c, 'dj', arr ? arr[i] : '.', i, false); if (marks && marks[i]) c.classList.add(marks[i]); });
    const big = h('div.djembe-big', { 'aria-live': 'polite' }, 'Ascultă, apoi reprodu');
    const msg = h('div.djembe-status', 'Apasă „Întrebare nouă”: o măsură de pregătire, o măsură asculți, o măsură răspunzi.');
    const stat = h('span.num.small.muted');
    const upd = () => { stat.textContent = 'Runde: ' + rounds + ' · media: ' + (rounds ? Math.round(sum / rounds) : 0) + '% · cel mai bun rezultat: ' + best + '%'; };
    function gen() {
      const L = LV[lv]; let a;
      do { a = L.p.map((p) => (Math.random() < p ? L.set[Math.floor(Math.random() * L.set.length)] : '.')); } while (a.filter((x) => x !== '.').length < 3);
      return a;
    }
    const m = S.metronome({
      bpm: LV[lv].bpm, steps: 8, stepsPerBeat: 2, click: true,
      onSchedule(step, t) {
        const barI = Math.floor(n / 8); n++;
        if (barI === 3) { m.stop(); return; }
        phq.push(barI);
        if (barI === 1 && q[step] !== '.') strike(q[step], { when: t, gain: 0.9, pitch: 1.04 });
        if (barI === 2 && step === 0) { ansStart = t; stepDur = 60 / m.bpm / 2; }
      },
      onStep(step) {
        const barI = phq.shift();
        if (step === 0) { big.textContent = ['Pregătește-te…', 'Ascultă', 'Rândul tău!'][barI]; big.style.color = barI === 2 ? '#e0a443' : ''; }
        LQ.cells.forEach((c, i) => c.classList.toggle('now', barI === 1 && i === step));
        LA.cells.forEach((c, i) => c.classList.toggle('now', barI === 2 && i === step));
      },
      onStop() { phq = []; [...LQ.cells, ...LA.cells].forEach((c) => c.classList.remove('now')); btn.disabled = false; if (q && n > 16) evaluate(); else { big.textContent = 'Ascultă, apoi reprodu'; big.style.color = ''; } },
    });
    function evaluate() {
      const c = A.ctx(), lat = c.outputLatency || c.baseLatency || 0, ans = Array(8).fill('.');
      hits.forEach(([k, t]) => { const i = Math.round((t - lat - ansStart) / stepDur); if (i >= 0 && i < 8) ans[i] = k; });
      let okN = 0, tot = 0; const mq = [], ma = [];
      for (let i = 0; i < 8; i++) {
        if (q[i] === '.' && ans[i] === '.') continue;
        tot++; if (q[i] === ans[i]) { okN++; ma[i] = 'ok'; } else { if (ans[i] !== '.') ma[i] = 'ko'; else mq[i] = 'ko'; }
      }
      const sc100 = Math.round((okN / tot) * 100);
      rounds++; sum += sc100; if (sc100 > best) { best = sc100; S.store.set('djembe.ecou.best', best); }
      paint(LQ, q, mq); paint(LA, ans, ma);
      big.textContent = sc100 + '%'; big.style.color = '';
      msg.textContent = sc100 === 100 ? 'Perfect: aceleași sunete, în aceleași locuri.' : hits.length === 0 ? 'Nu am înregistrat nicio lovitură. Răspunde în măsura de după întrebare, pe clic.' : 'Verde = corect; roșu = sunet greșit, lovitură în plus sau lovitură lipsă. Apasă „Aceeași întrebare” ca să mai încerci.';
      btnRe.disabled = false; upd();
    }
    function run(newQ) {
      if (m.running) return;
      if (newQ || !q) q = gen();
      n = 0; hits = []; phq = []; m.bpm = LV[lv].bpm;
      paint(LQ, null); paint(LA, null);
      msg.textContent = 'Întrebarea are doar ' + (LV[lv].set === 'BT' ? 'basuri și tonuri' : 'basuri, tonuri și slap-uri') + '. Numără „1 și 2 și 3 și 4 și”.';
      btn.disabled = true; btnRe.disabled = true; m.start();
    }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => run(true) }, 'Întrebare nouă');
    const btnRe = h('button.btn', { type: 'button', disabled: true, onclick: () => run(false) }, 'Aceeași întrebare');
    const lvRow = h('div.row');
    LV.forEach((L, i) => lvRow.append(h('button.btn', { type: 'button', 'aria-pressed': String(i === lv), onclick: () => { if (m.running) return; lv = i; S.store.set('djembe.ecou.nivel', i); [...lvRow.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); q = null; btnRe.disabled = true; } }, L.name)));
    sc.add(() => { n = 0; m.stop(); });
    paint(LQ, null); paint(LA, null); upd();
    const grid = h('div.djembe-grid', countLane(8, 2, 26), LQ.head, LQ.lane, LA.head, LA.lane);
    box.append(h('div.djembe-two',
      h('div.col', lvRow, h('div.row', btn, btnRe), big, h('div.scroll-x', grid), msg, stat),
      makeDrum(sc, { small: true, onHit: (k, hand, t) => { if (m.running) hits.push([k, t]); } })), keysHelp());
  }

  function renderTraining(el) {
    const sc = scope();
    const GAMES = [
      ['precizie', 'Precizie ritmică', 'Cât de aproape de clic lovești, în milisecunde.', gamePrecision],
      ['ecou', 'Întrebare – răspuns', 'Asculți o măsură și o reproduci în măsura următoare.', gameEcho],
      ['auz', 'Bas, ton sau slap?', 'Recunoaște sunetul după ureche.', (s, b) => earGame(s, b, false)],
    ];
    const box = h('div.col'), row = h('div.row'), desc = h('p.muted.small');
    function open(id) {
      const G = GAMES.find((g) => g[0] === id) || GAMES[0];
      sc.run(); S.store.set('djembe.joc', G[0]);
      [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === G[0])));
      desc.textContent = G[2]; box.replaceChildren(); G[3](sc, box);
    }
    GAMES.forEach((G) => row.append(h('button.btn', { type: 'button', 'data-id': G[0], onclick: () => open(G[0]) }, G[1])));
    el.append(h('div.stage', row, desc, box));
    open(S.store.get('djembe.joc', 'precizie'));
  }

  /* ------------------------------------------------------- tab: Referințe */
  function renderRef(el) {
    const tbl = (html) => h('div.scroll-x', { html: '<table>' + html + '</table>' });
    const sounds = h('div.card.djembe-ref', h('h3', 'Cele trei sunete'),
      tbl('<tr><th>Sunet</th><th>Silabă</th><th>Unde</th><th>Mâna</th></tr>' +
        '<tr><td><strong>B</strong> · bas</td><td>gun / dun</td><td>centrul pielii</td><td>palma plină, plată; ricoșează imediat</td></tr>' +
        '<tr><td><strong>T</strong> · ton</td><td>go / do</td><td>marginea</td><td>degete lipite, drepte; cad întregi pe piele</td></tr>' +
        '<tr><td><strong>S</strong> · slap</td><td>pa / ta</td><td>marginea</td><td>degete relaxate, ușor desfăcute; vârfurile biciuiesc pielea</td></tr>' +
        '<tr><td><strong>fT</strong> · flam</td><td>tra</td><td>marginea</td><td>ambele mâini, aproape deodată</td></tr>'),
      h('div.row', 'BTS'.split('').map((k) => h('button.btn', { type: 'button', onclick: () => strike(k) }, 'Ascultă: ' + NAME[k].toLowerCase())), h('button.btn', { type: 'button', onclick: () => strike('F') }, 'Ascultă: flam')));
    const pats = h('div.card.djembe-ref', h('h3', 'Tipare de învățare'),
      tbl('<tr><th>Nume</th><th>Tipar</th><th>Mâini</th></tr>' +
        '<tr><td>Acompaniament 1 (4/4)</td><td><code>S . . S S . T T</code></td><td><code>d . . s d . d s</code></td></tr>' +
        '<tr><td>Acompaniament 2 (4/4)</td><td><code>T . T T S . . S</code></td><td><code>d . d s d . . s</code></td></tr>' +
        '<tr><td>Bas și tonuri (4/4)</td><td><code>B . T T B . S .</code></td><td><code>d . d s d . d .</code></td></tr>' +
        '<tr><td>Ternar 1 (12/8)</td><td><code>S . . S T T</code></td><td><code>d . . s d s</code></td></tr>' +
        '<tr><td>Ternar 2 (12/8)</td><td><code>S . T S . B</code></td><td><code>d . d s . s</code></td></tr>' +
        '<tr><td>Chemare (4/4)</td><td><code>fT . T T . T . T T · · ·</code></td><td>apoi liniște până la „1”</td></tr>' +
        '<tr><td>Clopot 12/8</td><td><code>× . × . × × . × . × . ×</code></td><td>șapte lovituri pe 12 pași</td></tr>'),
      h('p.muted.small', 'Versiuni de învățare simplificate și ritmuri de exersare. Mâinile urmează principiul „mâna care urmează”: pașii impari pe mâna dominantă.'));
    const count = h('div.card', h('h3', 'Numărătoare'),
      h('dl.djembe-kv', h('dt', '4/4'), h('dd', '4 timpi × 4 pași = 16: „1 e și a, 2 e și a…”'), h('dt', '12/8'), h('dd', '4 timpi × 3 pași = 12: „1 și a, 2 și a…”'), h('dt', 'd / s'), h('dd', 'mâna dreaptă / stângă (stângacii inversează)'), h('dt', '.'), h('dd', 'pauză – mâna „merge” fără să lovească')));
    const ens = h('div.card', h('h3', 'Ansamblul'),
      h('dl.djembe-kv',
        h('dt', 'Djembe solo'), h('dd', 'conduce: chemări, fraze pentru dansatori'),
        h('dt', 'Djembe acompaniament'), h('dd', 'unul sau două tipare fixe, repetate'),
        h('dt', 'Dundunba'), h('dd', 'dunun-ul cel mare, grav'),
        h('dt', 'Sangban'), h('dd', 'dunun-ul mijlociu; adesea „semnătura” ritmului'),
        h('dt', 'Kenkeni'), h('dd', 'dunun-ul mic; puls constant'),
        h('dt', 'Clopot (kenken)'), h('dd', 'fier lovit cu o tijă, prins pe dunun')),
      h('div.row', [['D', 'Dundunba'], ['G', 'Sangban'], ['K', 'Kenkeni'], ['x', 'Clopot']].map(([k, n]) => h('button.btn', { type: 'button', onclick: () => strike(k) }, n))));
    const glos = h('div.card', h('h3', 'Mic glosar'),
      h('dl.djembe-kv',
        h('dt', 'Djembefola'), h('dd', 'cel care cântă la djembe'),
        h('dt', 'Chemare'), h('dd', 'fraza-semnal care pornește, schimbă sau oprește ritmul (call, break, appel)'),
        h('dt', 'Acompaniament'), h('dd', 'tipar scurt, repetat, care susține ritmul'),
        h('dt', 'Flam'), h('dd', 'două lovituri aproape simultane, una cu o clipă înainte'),
        h('dt', 'Binar / ternar'), h('dd', 'timpul împărțit în 4, respectiv în 3'),
        h('dt', 'Kessing (sege-sege)'), h('dd', 'plăcuțe de metal cu inele, prinse de tobă; zornăie la fiecare lovitură')));
    const care = h('div.card', h('h3', 'Îngrijirea tobei'),
      h('ul.small', { style: { margin: 0, paddingLeft: '1.2em', display: 'flex', flexDirection: 'column', gap: '4px' } },
        h('li', 'Pielea naturală simte vremea: la umezeală se lasă și sună mai jos, la căldură uscată se întinde.'),
        h('li', 'Nu lăsa toba lângă calorifer, în soare puternic sau în mașina încinsă – pielea poate crăpa.'),
        h('li', 'Acordajul se face strângând frânghiile verticale și împletind rânduri orizontale; cere ajutor prima dată.'),
        h('li', 'Cântă fără inele și ceasuri; transport-o într-o husă.')));
    el.append(sounds, pats, h('div.grid', { style: { gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' } }, count, ens, glos, care));
  }

  S.register({
    id: 'djembe',
    name: 'Djembe',
    family: 'Percuție',
    tagline: 'Toba vest-africană cântată cu mâinile: bas, ton, slap și ritmuri în cerc.',
    intro: 'Toba în formă de cupă a tradiției mandinka. Înveți cele trei sunete, acompaniamentele de bază, chemarea și cum să cânți peste dunun și clopot.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'ritmuri', label: 'Ritmuri', render: renderRhythms },
      { id: 'antrenament', label: 'Antrenament', render: renderTraining },
      { id: 'referinte', label: 'Referințe', render: renderRef },
    ],
  });
})();
