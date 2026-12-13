/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul TOBE (set de tobe). Vezi MODULE_API.md. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;
  const ID = 'tobe';
  const store = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('tobe-style')) {
    const st = document.createElement('style'); st.id = 'tobe-style';
    st.textContent = `
.tobe-kit { width: 100%; max-width: 680px; margin: 0 auto; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.tobe-kit svg { display: block; width: 100%; height: auto; }
.tobe-pad { cursor: pointer; outline: none; }
.tobe-pad .tobe-body { transition: transform .09s, filter .09s; transform-box: fill-box; transform-origin: center; }
.tobe-pad.hit .tobe-body { transform: scale(.94); filter: brightness(1.35); }
.tobe-pad:focus-visible .tobe-body { stroke: #fff; stroke-width: 3; }
.tobe-pad text { pointer-events: none; font-family: var(--font-body); font-weight: 700; text-anchor: middle; }
.tobe-two { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 16px; align-items: start; }
.tobe-grid { display: inline-flex; flex-direction: column; gap: 3px; min-width: max-content; position: relative; padding-bottom: 4px; }
.tobe-row { display: flex; gap: 3px; align-items: center; }
.tobe-lab { position: sticky; left: 0; z-index: 1; flex: none; width: 96px; background: var(--stage); color: #c6d2cd; font-size: .78rem; font-weight: 600; line-height: 1.1; padding: 2px 6px 2px 0; align-self: stretch; display: flex; align-items: center; }
.tobe-cell { flex: none; width: 26px; height: 26px; border-radius: 5px; background: #1d2b28; border: 1px solid #33443f; padding: 0; margin: 0; display: block; }
.tobe-cell.b { margin-left: 5px; }
.tobe-cell.bar { margin-left: 13px; }
.tobe-cell.on { background: #d9e2dd; border-color: #d9e2dd; }
.tobe-cell.on.cym { background: #e0a443; border-color: #e0a443; }
.tobe-cell.on.low { background: #6fc3ac; border-color: #6fc3ac; }
.tobe-cell.on.acc { box-shadow: 0 0 0 2px #fff; }
.tobe-cell.on.ghost { background: radial-gradient(circle, #d9e2dd 0 28%, #1d2b28 32%); border-color: #5d716b; }
.tobe-cell.now { background: #2f423d; border-color: #7d918b; }
.tobe-cell.on.now { filter: brightness(1.25); transform: scale(1.12); }
.tobe-cnt { flex: none; width: 26px; text-align: center; font-size: .68rem; color: #7f928c; font-variant-numeric: tabular-nums; border: 1px solid transparent; }
.tobe-cnt.b { margin-left: 5px; color: #e9efe9; font-weight: 700; font-size: .85rem; }
.tobe-cnt.bar { margin-left: 13px; }
.tobe-cnt.now { color: #e0a443; }
.tobe-edit .tobe-cell { width: 40px; height: 40px; cursor: pointer; }
.tobe-edit .tobe-cnt { width: 40px; }
.tobe-edit .tobe-cell:hover { border-color: #e9efe9; }
.tobe-bpm { min-width: 76px; }
.tobe-transport input[type=range] { flex: 1 1 110px; min-width: 90px; max-width: 220px; }
.tobe-counts { display: flex; flex-wrap: wrap; gap: 6px; }
.tobe-counts span { min-width: 44px; height: 52px; padding: 0 6px; border-radius: 8px; border: 1px solid #33443f; display: grid; place-items: center; font: 700 1.15rem var(--font-display); color: #7f928c; }
.tobe-counts span.b { color: #e9efe9; border-color: #5d716b; }
.tobe-counts span.now { background: #e0a443; border-color: #e0a443; color: #14201e; }
.tobe-hands { display: flex; flex-wrap: wrap; gap: 6px; }
.tobe-hand { width: 46px; height: 62px; border-radius: 8px; border: 1px solid #33443f; display: flex; flex-direction: column; align-items: center; justify-content: center; font: 800 1.5rem var(--font-display); position: relative; }
.tobe-hand small { font: 600 .66rem var(--font-body); color: #7f928c; }
.tobe-hand.D { color: #e0a443; } .tobe-hand.S { color: #8fd3c0; }
.tobe-hand.gs { margin-left: 10px; }
.tobe-hand.acc::before { content: ">"; position: absolute; top: -3px; font: 700 .8rem var(--font-body); color: #e9efe9; }
.tobe-hand.now { background: #e9efe9; border-color: #e9efe9; color: #14201e; transform: translateY(-3px); }
.tobe-hand.now small { color: #14201e; }
.tobe-sticks { display: flex; gap: 10px; }
.tobe-sticks span { width: 64px; height: 64px; border-radius: 50%; border: 2px solid #33443f; display: grid; place-items: center; font: 800 1.4rem var(--font-display); color: #7f928c; }
.tobe-sticks span.now { background: #e0a443; border-color: #e0a443; color: #14201e; }
.tobe-model { display: flex; gap: 2px; }
.tobe-model > div { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 3px; align-items: stretch; }
.tobe-model > div.b { margin-left: 4px; }
.tobe-model small { text-align: center; font-size: .66rem; color: #7f928c; }
.tobe-model div.b small { color: #e9efe9; font-weight: 700; font-size: .8rem; }
.tobe-model i { height: 34px; border-radius: 5px; background: #1d2b28; border: 1px solid #33443f; }
.tobe-model i.on { background: #d9e2dd; border-color: #d9e2dd; }
.tobe-model .now i { border-color: #e0a443; box-shadow: 0 0 0 2px #e0a443; }
.tobe-model i.ok { background: #5fc391; border-color: #5fc391; }
.tobe-model i.mid { background: #e0a443; border-color: #e0a443; }
.tobe-model i.off { background: #ef7d70; border-color: #ef7d70; }
.tobe-meter { position: relative; height: 46px; border-radius: 8px; background: linear-gradient(90deg, #4a2622 0, #3a2e17 30%, #1d3a2e 44%, #1d3a2e 56%, #3a2e17 70%, #4a2622 100%); border: 1px solid #33443f; overflow: hidden; }
.tobe-meter::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: #e9efe9; opacity: .7; }
.tobe-meter b { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #e9efe9; opacity: .35; }
.tobe-meter b.last { opacity: 1; width: 16px; height: 16px; margin: -8px 0 0 -8px; background: #fff; box-shadow: 0 0 0 3px #14201e; }
.tobe-meter-lab { display: flex; justify-content: space-between; font-size: .78rem; color: #9db0aa; }
.tobe-tap { min-height: 96px; width: 100%; font: 800 1.2rem var(--font-display); border-radius: 12px; border: 2px solid #e0a443; background: #3a2e17; color: #e9efe9; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.tobe-tap:active, .tobe-tap.hit { background: #e0a443; color: #14201e; }
.tobe-big { font: 800 1.5rem var(--font-display); min-height: 1.7em; }
.tobe-score { font: 800 3rem/1 var(--font-display); color: #e0a443; }
.tobe-lib { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 500px), 1fr)); }
.tobe-lib .tobe-cell, .tobe-lib .tobe-cnt { width: 22px; } .tobe-lib .tobe-cell { height: 22px; } .tobe-lib .tobe-lab { width: 68px; }
.tobe-staff { min-width: 600px; }
.tobe-staff svg { display: block; width: 100%; height: auto; }
.tobe-staff text { font-family: var(--font-body); fill: #c6d2cd; }
.tobe-staff .n { cursor: pointer; }
.tobe-staff .n:hover text { fill: #e0a443; }
.tobe-desc { min-height: 3.2em; }
.stage .tobe-hint kbd { background: #1d2b28; border-color: #5d716b; color: #e9efe9; }
.tobe-keys { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: .88rem; }
@media (max-width: 800px) {
  .tobe-two { grid-template-columns: minmax(0, 1fr); }
  .tobe-lab { width: 74px; font-size: .72rem; }
  .tobe-hands { gap: 3px; }
  .tobe-hand { width: 32px; height: 56px; font-size: 1.2rem; }
  .tobe-hand.gs { margin-left: 4px; }
  .tobe-counts span { min-width: 34px; height: 44px; font-size: 1rem; padding: 0 3px; }
}`;
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------- sunete */
  const PIECES = {
    crash: { name: 'Crash', key: 'A', cls: 'cym', desc: 'Cinel de accent, cu sunet exploziv și lung. Marchează începutul unei secțiuni sau sfârșitul unui fill, de obicei împreună cu toba mare.' },
    ride: { name: 'Ride', key: 'K', cls: 'cym', desc: 'Cinel mare, cu sunet clar, „ping”. Ține pulsul în locul fusului, mai ales în refrene, jazz și bossa nova.' },
    hho: { name: 'Fus deschis', key: 'J', cls: 'cym', desc: 'Fusul cu pedala ridicată: cele două cinele se ating liber și sună lung, „țșșș”. Se închide apăsând din nou pedala.' },
    hhc: { name: 'Fus închis', key: 'H', cls: 'cym', desc: 'Fusul (hi-hat) cu pedala apăsată: sunet scurt, „ț”. Pe el ții de obicei optimile – pulsul ritmului.' },
    tom1: { name: 'Tom 1', key: 'D', cls: '', desc: 'Tomul înalt, montat pe toba mare, în stânga. Folosit mai ales în fill-uri (treceri).' },
    tom2: { name: 'Tom 2', key: 'F', cls: '', desc: 'Tomul mediu, montat pe toba mare, în dreapta. Sună mai jos decât tomul 1.' },
    tom3: { name: 'Tom de podea', key: 'G', cls: '', desc: 'Cel mai grav tom, așezat pe picioare proprii în dreapta ta. Încheie de obicei fill-urile.' },
    snare: { name: 'Premier', key: 'S', cls: '', desc: 'Toba mică (premierul), între genunchi. Are sub ea o „coardă” metalică ce dă pocnetul specific. Dă accentul pe timpii 2 și 4.' },
    kick: { name: 'Tobă mare', key: 'X', cls: 'low', desc: 'Toba mare, cântată cu piciorul drept pe pedală. Este temelia ritmului: de obicei pe timpii 1 și 3.' },
  };
  const ORDER = ['crash', 'ride', 'hho', 'hhc', 'tom1', 'tom2', 'tom3', 'snare', 'kick'];
  const VEL = { x: 0.8, X: 1, g: 0.28 };
  const RAT = [2, 3, 4.16, 5.43, 6.79, 8.21];
  let nbuf = null, openHat = null;
  const panners = {};

  function noiseSrc(c) {
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(); s.buffer = nbuf; s.loop = true; return s;
  }
  function decay(c, t, peak, dur, dest) {
    const g = c.createGain(); g.gain.setValueAtTime(Math.max(0.0002, peak), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(dest); return g;
  }
  function osc(c, type, t, f0, f1, glide, dur, dest) {
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + glide);
    o.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o;
  }
  function nz(c, t, dur, type, freq, q, peak, dest) {
    const s = noiseSrc(c), f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f); f.connect(decay(c, t, peak, dur, dest)); s.start(t, Math.random() * 0.9); s.stop(t + dur + 0.05);
  }
  function metal(c, t, v, o, out) {
    const env = decay(c, t, o.gain * v, o.dur, out);
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = o.hp; hp.connect(env);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = o.bp; bp.Q.value = 0.5; bp.connect(hp);
    const mix = c.createGain(); mix.gain.value = 0.3; mix.connect(bp);
    RAT.forEach((r) => osc(c, 'square', t, o.base * r, 0, 0, o.dur, mix));
    const s = noiseSrc(c), ng = c.createGain(); ng.gain.value = o.noise; s.connect(ng); ng.connect(hp); s.start(t, Math.random() * 0.9); s.stop(t + o.dur + 0.05);
    return env;
  }
  function tom(c, t, v, f, dur, out) {
    osc(c, 'sine', t, f * 1.7, f, 0.1, dur, decay(c, t, 0.85 * v, dur, out));
    osc(c, 'triangle', t, f * 2.5, f * 1.5, 0.05, 0.08, decay(c, t, 0.18 * v, 0.08, out));
    nz(c, t, 0.035, 'bandpass', f * 5, 0.8, 0.35 * v, out);
  }
  /* hit(piesă, moment audio, intensitate 0..1, destinație opțională) */
  function hit(id, when, vel, dest) {
    const c = A.ctx(), t = Math.max(when || 0, c.currentTime), v = vel == null ? 0.85 : vel, out = dest || A.out;
    switch (id) {
      case 'kick':
        osc(c, 'sine', t, 165, 46, 0.12, 0.42, decay(c, t, 1.0 * v, 0.42, out));
        osc(c, 'triangle', t, 320, 80, 0.03, 0.05, decay(c, t, 0.3 * v, 0.05, out));
        nz(c, t, 0.02, 'lowpass', 3000, 0.5, 0.3 * v, out);
        break;
      case 'snare': case 'snareLo': {
        const k = id === 'snare' ? 1 : 0.84;
        osc(c, 'triangle', t, 260 * k, 185 * k, 0.05, 0.12, decay(c, t, 0.5 * v, 0.12, out));
        osc(c, 'sine', t, 420 * k, 330 * k, 0.04, 0.07, decay(c, t, 0.2 * v, 0.07, out));
        nz(c, t, 0.2, 'highpass', 1900, 0.6, 0.5 * v, out);
        nz(c, t, 0.1, 'bandpass', 1100 * k, 0.9, 0.5 * v, out);
        break;
      }
      case 'hhc':
        if (openHat) { try { openHat.gain.cancelScheduledValues(t); openHat.gain.setTargetAtTime(0.0001, t, 0.012); } catch (e) {} openHat = null; }
        metal(c, t, v, { base: 40, hp: 7000, bp: 10000, dur: 0.07, gain: 0.55, noise: 0.25 }, out);
        break;
      case 'hho':
        if (openHat) { try { openHat.gain.cancelScheduledValues(t); openHat.gain.setTargetAtTime(0.0001, t, 0.012); } catch (e) {} }
        openHat = metal(c, t, v, { base: 40, hp: 6500, bp: 9500, dur: 0.5, gain: 0.5, noise: 0.25 }, out);
        break;
      case 'tom1': tom(c, t, v, 196, 0.32, out); break;
      case 'tom2': tom(c, t, v, 147, 0.4, out); break;
      case 'tom3': tom(c, t, v, 98, 0.55, out); break;
      case 'crash':
        metal(c, t, v, { base: 47, hp: 3200, bp: 6500, dur: 1.7, gain: 0.5, noise: 0.6 }, out);
        nz(c, t, 0.5, 'bandpass', 5000, 0.4, 0.3 * v, out);
        break;
      case 'ride':
        metal(c, t, v, { base: 53.5, hp: 5200, bp: 7500, dur: 0.9, gain: 0.55, noise: 0.08 }, out);
        osc(c, 'sine', t, 3140, 0, 0, 0.45, decay(c, t, 0.045 * v, 0.45, out));
        osc(c, 'sine', t, 4710, 0, 0, 0.3, decay(c, t, 0.03 * v, 0.3, out));
        break;
    }
  }
  function panned(side) {
    if (panners[side]) return panners[side];
    const c = A.ctx(); let n;
    if (c.createStereoPanner) { n = c.createStereoPanner(); n.pan.value = side === 'D' ? 0.55 : -0.55; } else n = c.createGain();
    n.connect(A.out); return (panners[side] = n);
  }

  /* ------------------------------------------------------- setul desenat */
  const KIT = [ // vedere de sus, din perspectiva toboșarului
    { id: 'crash', x: 135, y: 82, r: 65 }, { id: 'ride', x: 512, y: 112, r: 76 },
    { id: 'hho', x: 40, y: 148, r: 34 }, { id: 'hhc', x: 72, y: 238, r: 52 },
    { id: 'tom1', x: 250, y: 122, r: 50 }, { id: 'tom2', x: 366, y: 122, r: 55 },
    { id: 'tom3', x: 472, y: 278, r: 65 }, { id: 'snare', x: 192, y: 268, r: 62 }, { id: 'kick', x: 328, y: 312, r: 76 },
  ];
  function kit(onHit, showKeys) {
    let svg = '<svg viewBox="0 0 600 396" role="group" aria-label="Set de tobe văzut de sus">';
    KIT.forEach((k) => {
      const p = PIECES[k.id], cym = p.cls === 'cym';
      const small = k.r < 40, lines = small ? ['deschis'] : p.name.split(' ').length > 2 ? ['Tom de', 'podea'] : (p.name === 'Tobă mare' || p.name === 'Fus închis') ? p.name.split(' ') : [p.name];
      svg += '<g class="tobe-pad" data-p="' + k.id + '" tabindex="0" role="button" aria-label="' + p.name + '"><g class="tobe-body">';
      if (cym) {
        svg += '<circle cx="' + k.x + '" cy="' + k.y + '" r="' + k.r + '" fill="' + (k.id === 'hho' ? '#b98a3a' : '#e0a443') + '" stroke="#8a6220" stroke-width="2"/>';
        svg += '<circle cx="' + k.x + '" cy="' + k.y + '" r="' + k.r * 0.72 + '" fill="none" stroke="#8a6220" stroke-opacity=".45"/><circle cx="' + k.x + '" cy="' + k.y + '" r="' + k.r * 0.45 + '" fill="none" stroke="#8a6220" stroke-opacity=".45"/>';
        if (!small) svg += '<circle cx="' + k.x + '" cy="' + k.y + '" r="' + k.r * 0.16 + '" fill="#f0c673" stroke="#8a6220"/>';
      } else {
        svg += '<circle cx="' + k.x + '" cy="' + k.y + '" r="' + k.r + '" fill="' + (k.id === 'kick' ? '#6fc3ac' : '#33443f') + '" stroke="#0a100f" stroke-width="2"/>';
        svg += '<circle cx="' + k.x + '" cy="' + k.y + '" r="' + (k.r - 7) + '" fill="' + (k.id === 'kick' ? '#e9efe9' : '#d9e2dd') + '" stroke="#9db0aa"/>';
      }
      svg += '</g>';
      const fs = small ? 11 : 14, ty = k.y - (lines.length - 1) * 8 - (showKeys ? 6 : -5) + (cym && !small ? 26 : 0) - (cym && !small && showKeys ? 6 : 0);
      lines.forEach((ln, i) => { svg += '<text x="' + k.x + '" y="' + (ty + i * 16) + '" font-size="' + fs + '" fill="#14201e">' + ln + '</text>'; });
      if (showKeys) {
        const ky = ty + lines.length * 16 - 10, kw = k.id === 'kick' ? 86 : 24, label = k.id === 'kick' ? 'X / Spațiu' : p.key;
        svg += '<rect x="' + (k.x - kw / 2) + '" y="' + ky + '" width="' + kw + '" height="19" rx="5" fill="#14201e" fill-opacity=".85"/><text x="' + k.x + '" y="' + (ky + 14) + '" font-size="12" fill="#e9efe9">' + label + '</text>';
      }
      svg += '</g>';
    });
    svg += '</svg>';
    const el = h('div.tobe-kit', { html: svg });
    const pads = {};
    const flash = (id) => { const g = pads[id]; if (!g) return; g.classList.add('hit'); setTimeout(() => g.classList.remove('hit'), 110); };
    const strike = (id) => { hit(id, 0, 0.9); flash(id); if (onHit) onHit(id); };
    el.querySelectorAll('[data-p]').forEach((g) => {
      const id = g.getAttribute('data-p'); pads[id] = g;
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); strike(id); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); strike(id); } });
    });
    el.strike = strike; el.flash = flash;
    return el;
  }

  /* --------------------------------------------- grilă de ritm + redare */
  // pattern: { steps, spb (pași pe timp), bpm, swing (0..1), rows: { piesă: 'x...'|[...] } }   x = lovitură, X = accent, g = notă fantomă
  function countsFor(p) {
    const syl = p.spb === 4 ? ['', 'e', 'și', 'a'] : p.spb === 3 ? ['', 'tri', 'plet'] : p.spb === 2 ? ['', 'și'] : [''];
    const bpb = p.beats || (p.steps / p.spb), out = [];
    for (let i = 0; i < p.steps; i++) out.push(i % p.spb === 0 ? String((Math.floor(i / p.spb) % bpb) + 1) : syl[i % p.spb]);
    return out;
  }
  function Grid(getPat, opt) {
    opt = opt || {};
    const el = h('div.tobe-grid' + (opt.editable ? '.tobe-edit' : ''));
    const scroller = h('div.scroll-x', el);
    let cols = [], cells = {}, last = -1;
    function cls(c, id, ch, i, p) {
      const bpb = p.beats || (p.steps / p.spb), barLen = p.spb * bpb;
      c.className = 'tobe-cell' + (i > 0 && i % barLen === 0 ? ' bar' : i % p.spb === 0 ? ' b' : '') + (ch && ch !== '.' ? ' on ' + PIECES[id].cls + (ch === 'X' ? ' acc' : ch === 'g' ? ' ghost' : '') : '');
    }
    function rebuild() {
      const p = getPat(), cnt = countsFor(p), bpb = p.beats || (p.steps / p.spb), barLen = p.spb * bpb;
      el.replaceChildren(); cols = []; cells = {}; last = -1;
      for (let i = 0; i < p.steps; i++) cols.push([]);
      const head = h('div.tobe-row', h('span.tobe-lab', { style: { color: '#7f928c' } }, 'Numără'));
      cnt.forEach((s, i) => { const c = h('span.tobe-cnt' + (i > 0 && i % barLen === 0 ? '.b.bar' : i % p.spb === 0 ? '.b' : ''), s); head.append(c); cols[i].push(c); });
      el.append(head);
      ORDER.filter((id) => opt.all || (p.rows[id] && /[xXg]/.test(Array.isArray(p.rows[id]) ? p.rows[id].join('') : p.rows[id]))).forEach((id) => {
        const row = h('div.tobe-row', h('span.tobe-lab', PIECES[id].name)); cells[id] = [];
        for (let i = 0; i < p.steps; i++) {
          const ch = p.rows[id] ? p.rows[id][i] : '.';
          const c = opt.editable
            ? h('button', { type: 'button', 'aria-label': PIECES[id].name + ', pasul ' + (i + 1), 'aria-pressed': ch && ch !== '.' ? 'true' : 'false', onclick: () => opt.onToggle(id, i) })
            : h('i');
          cls(c, id, ch, i, p); row.append(c); cols[i].push(c); cells[id].push(c);
        }
        el.append(row);
      });
    }
    function setCell(id, i) { const p = getPat(), c = cells[id] && cells[id][i]; if (!c) return; const ch = p.rows[id][i]; cls(c, id, ch, i, p); c.setAttribute('aria-pressed', ch !== '.' ? 'true' : 'false'); }
    function light(step) {
      if (last >= 0 && cols[last]) cols[last].forEach((c) => c.classList.remove('now'));
      last = step;
      if (step < 0 || !cols[step]) return;
      cols[step].forEach((c) => c.classList.add('now'));
      const c = cols[step][0], lab = el.querySelector('.tobe-lab'), lw = lab ? lab.offsetWidth : 0;
      if (scroller.scrollWidth > scroller.clientWidth + 2) {
        if (c.offsetLeft + c.offsetWidth > scroller.scrollLeft + scroller.clientWidth - 4 || c.offsetLeft - lw < scroller.scrollLeft) scroller.scrollLeft = Math.max(0, c.offsetLeft - lw - 12);
      }
    }
    rebuild();
    return { el: scroller, rebuild, light, setCell };
  }
  function swingDelay(p, step, bpm) {
    const sw = p.swing || 0; if (!sw || (p.spb !== 4 && p.spb !== 2)) return 0;
    const pos = (step % p.spb) / p.spb, d = sw / 6;
    const w = pos < 0.5 ? pos * (0.5 + d) / 0.5 : 0.5 + d + (pos - 0.5) * (0.5 - d) / 0.5;
    return (w - pos) * 60 / bpm;
  }
  let active = null;
  function exclusive(m) { if (active && active !== m && active.running) active.stop(); active = m; }
  function Player(getPat, grid, btn) {
    const p0 = getPat();
    const m = S.metronome({
      bpm: p0.bpm || 90, steps: p0.steps, stepsPerBeat: p0.spb, click: false,
      onSchedule(step, t) {
        const p = getPat(), tt = t + swingDelay(p, step, m.bpm);
        for (let k = 0; k < ORDER.length; k++) { const r = p.rows[ORDER[k]], ch = r && r[step]; if (ch && ch !== '.') hit(ORDER[k], tt, VEL[ch] || 0.8); }
      },
      onStep: (s) => grid.light(s),
      onStop() { grid.light(-1); btn.textContent = '▶ Ascultă'; },
    });
    btn.addEventListener('click', () => {
      if (m.running) { m.stop(); return; }
      const p = getPat(); m.steps = p.steps; m.stepsPerBeat = p.spb;
      exclusive(m); m.start(); btn.textContent = '■ Oprește';
    });
    return m;
  }
  function tempoCtl(m, min, max, onChange) {
    const lab = h('span.num.tobe-bpm', m.bpm + ' BPM');
    const r = h('input', { type: 'range', min: min || 50, max: max || 200, value: m.bpm, 'aria-label': 'Tempo', oninput: () => { m.bpm = +r.value; lab.textContent = m.bpm + ' BPM'; if (onChange) onChange(m.bpm); } });
    const set = (v) => { m.bpm = v; r.value = v; lab.textContent = v + ' BPM'; };
    return { range: r, label: lab, set };
  }
  function clickBtn(m) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', title: 'Adaugă clicul metronomului pe fiecare timp', onclick: () => { m.click = !m.click; b.setAttribute('aria-pressed', String(m.click)); } }, 'Metronom');
    return b;
  }
  /* Grilă animată, doar de ascultat */
  function groove(pat, title, note) {
    const p = Object.assign({ steps: 16, spb: 4, bpm: 90 }, pat);
    const grid = Grid(() => p), btn = h('button.btn.primary', { type: 'button' }, '▶ Ascultă');
    const m = Player(() => p, grid, btn), t = tempoCtl(m, 40, 200);
    return h('div.stage', title && h('h4', title), grid.el, h('div.row.tobe-transport', btn, t.range, t.label, clickBtn(m)), note && h('p.muted.small', note));
  }
  const bar = (rows) => rows;
  function cat() { // lipește mai multe măsuri (obiecte cu rânduri de aceeași lungime)
    const parts = [...arguments], len = parts.map((r) => Object.values(r)[0].length), out = {};
    ORDER.forEach((id) => { if (parts.some((r) => r[id])) out[id] = parts.map((r, i) => r[id] || '.'.repeat(len[i])).join(''); });
    return out;
  }

  /* ---------------------------------------------------------- ritmuri */
  const H8 = 'x.x.x.x.x.x.x.x.', BACK = '....x.......x...';
  const ROCK = bar({ hhc: H8, snare: BACK, kick: 'x.......x.......' });
  const ROCKC = bar({ crash: 'x...............', hhc: '..x.x.x.x.x.x.x.', snare: BACK, kick: 'x.......x.x.....' });
  const ROCK2 = bar({ hhc: H8, snare: BACK, kick: 'x.......x.x.....' });
  const FILL_FULL = bar({ snare: 'xxxx............', tom1: '....xxxx........', tom2: '........xxxx....', tom3: '............xxxx' });

  const LIB = [
    { name: 'Rock de bază', style: 'Rock / pop', bpm: 90, range: '70–120', desc: 'Fus pe optimi, tobă mare pe 1 și 3, premier pe 2 și 4. Primul ritm pe care îl învață orice toboșar.', rows: ROCK },
    { name: 'Rock cu două optimi la toba mare', style: 'Rock', bpm: 100, range: '80–130', desc: 'Toba mare pe 1, pe 3 și pe „și”-ul lui 3. Împinge ritmul înainte.', rows: ROCK2 },
    { name: 'Disco (patru pe podea)', style: 'Disco / dance', bpm: 118, range: '110–128', desc: 'Toba mare pe fiecare timp, fus deschis pe contratimpi („și”), închis pe timp.', rows: { hho: '..x...x...x...x.', hhc: 'x...x...x...x...', snare: BACK, kick: 'x...x...x...x...' } },
    { name: 'Half-time', style: 'Rock / baladă', bpm: 80, range: '65–100', desc: 'Premierul cade doar pe timpul 3, așa că ritmul pare de două ori mai lent și mai greu.', rows: { hhc: H8, snare: '........x.......', kick: 'x.....x.........' } },
    { name: 'Funk simplu', style: 'Funk', bpm: 96, range: '85–110', desc: 'Tobă mare sincopată pe șaisprezecimi și note „fantomă” (foarte încet) pe premier. Cântă-l relaxat.', rows: { hhc: H8, snare: '....x..g.g..x...', kick: 'x..x..x...x.....' } },
    { name: 'Baladă cu șaisprezecimi', style: 'Pop', bpm: 70, range: '60–80', desc: 'Fusul cântă toate șaisprezecimile cu o singură mână (tempo lent) sau alternat D S D S.', rows: { hhc: 'xxxxxxxxxxxxxxxx', snare: BACK, kick: 'x.......x.x.....' } },
    { name: 'Motown', style: 'Soul', bpm: 120, range: '105–130', desc: 'Premier pe toți cei patru timpi – un puls care te pune imediat în mișcare.', rows: { hhc: H8, snare: 'x...x...x...x...', kick: 'x.....x.x.......' } },
    { name: 'Punk rapid', style: 'Punk', bpm: 170, range: '150–190', desc: 'Același schelet ca la rock, dar cu două optimi de tobă mare și la tempo mare. Rămâi relaxat din încheieturi.', rows: { hhc: H8, snare: BACK, kick: 'x.x.....x.x.....' } },
    { name: 'Shuffle', style: 'Blues / rock’n’roll', bpm: 100, range: '80–130', steps: 12, spb: 3, desc: 'Fiecare timp e împărțit în trei (triolet); fusul cântă prima și a treia parte: „lung-scurt, lung-scurt”.', rows: { hhc: 'x.xx.xx.xx.x', snare: '...x.....x..', kick: 'x.....x.....' } },
    { name: 'Blues lent în 12/8', style: 'Blues', bpm: 60, range: '50–72', steps: 12, spb: 3, desc: 'Fusul cântă toate cele trei optimi din fiecare timp: 1-tri-plet, 2-tri-plet…', rows: { hhc: 'xxxxxxxxxxxx', snare: '...x.....x..', kick: 'x....xx.....' } },
    { name: 'Vals', style: 'Măsura de 3/4', bpm: 110, range: '90–150', steps: 6, spb: 2, desc: 'Trei timpi pe măsură: tobă mare pe 1, premier (ușor) pe 2 și 3. „Bum-ța-ța”.', rows: { hhc: 'x.x.x.', snare: '..x.x.', kick: 'x.....' } },
    { name: 'Bossa nova simplificată', style: 'Latino', bpm: 70, range: '60–80', desc: 'Fus continuu, toba mare ca o inimă („bum… bu-bum”), iar premierul cântă clave-ul – în original, cu bățul culcat pe ramă (cross-stick).', rows: { hhc: 'xxxxxxxxxxxxxxxx', snare: 'x..x..x...x..x..', kick: 'x..xx..xx..xx..x' } },
    { name: 'Reggae „one drop”', style: 'Reggae', bpm: 75, range: '65–85', desc: 'Nimic pe timpul 1: toba mare și premierul cad împreună pe timpul 3.', rows: { hhc: H8, snare: '........x.......', kick: '........x.......' } },
    { name: 'Train beat', style: 'Country', bpm: 100, range: '90–120', desc: 'Șaisprezecimi alternate (D S D S) foarte încet pe premier, cu accente pe 2 și 4 – ca un tren pe șine.', rows: { snare: 'ggggXgggggggXggg', kick: 'x.......x.......' } },
  ];

  /* ------------------------------------------------------ widget-uri */
  function counter(el) {
    const MODES = [
      { name: 'Pătrimi', spb: 1, txt: 'O lovitură pe fiecare timp: 1 2 3 4.' },
      { name: 'Optimi', spb: 2, txt: 'Două lovituri egale pe timp: 1 și 2 și 3 și 4 și.' },
      { name: 'Triolete', spb: 3, txt: 'Trei lovituri egale pe timp: 1 tri-plet 2 tri-plet…' },
      { name: 'Șaisprezecimi', spb: 4, txt: 'Patru lovituri egale pe timp: 1 e și a 2 e și a…' },
    ];
    let mode = MODES[1];
    const row = h('div.tobe-counts'), info = h('p.muted.small'), modes = h('div.row');
    const btn = h('button.btn.primary', { type: 'button' }, '▶ Pornește');
    const m = S.metronome({
      bpm: 70, steps: 8, stepsPerBeat: 2, click: true,
      onSchedule(step, t) { if (step % m.stepsPerBeat !== 0) hit('hhc', t, 0.6); },
      onStep(s) { [...row.children].forEach((c, i) => c.classList.toggle('now', i === s)); },
      onStop() { [...row.children].forEach((c) => c.classList.remove('now')); btn.textContent = '▶ Pornește'; },
    });
    function draw() {
      const cnt = countsFor({ steps: 4 * mode.spb, spb: mode.spb });
      row.replaceChildren(...cnt.map((s, i) => h('span' + (i % mode.spb === 0 ? '.b' : ''), s)));
      info.textContent = mode.txt + ' Clicul cade pe timpi; fusul umple spațiile dintre ei. Numără cu voce tare!';
      [...modes.children].forEach((b, i) => b.setAttribute('aria-pressed', String(MODES[i] === mode)));
    }
    MODES.forEach((md) => modes.append(h('button.btn', { type: 'button', onclick: () => { const was = m.running; m.stop(); mode = md; m.steps = 4 * md.spb; m.stepsPerBeat = md.spb; draw(); if (was) btn.click(); } }, md.name)));
    btn.addEventListener('click', () => { if (m.running) return m.stop(); exclusive(m); m.start(); btn.textContent = '■ Oprește'; });
    const t = tempoCtl(m, 40, 140);
    draw();
    el.append(h('div.stage', h('h4', 'Numără împreună cu metronomul'), modes, row, h('div.row.tobe-transport', btn, t.range, t.label), info));
  }

  const RUD = [
    { name: 'Lovituri simple', en: 'single stroke', seq: 'DSDSDSDS', spb: 2, grp: 4, bpm: 80, txt: 'Mâinile alternează strict: D S D S. Ambele lovituri trebuie să sune la fel de tare.' },
    { name: 'Lovituri duble', en: 'double stroke', seq: 'DDSSDDSS', spb: 2, grp: 4, bpm: 70, txt: 'Câte două lovituri cu fiecare mână: D D S S. A doua lovitură tinde să iasă mai slab – egalizeaz-o.' },
    { name: 'Paradiddle', en: 'single paradiddle', seq: 'DSDDSDSS', spb: 2, grp: 4, bpm: 70, txt: 'D S D D – S D S S. Două simple, apoi o dublă; accentul cade pe prima notă a fiecărui grup și trece de la o mână la alta.' },
    { name: 'Triolete alternate', en: 'single stroke în triolete', seq: 'DSDSDS', spb: 3, grp: 3, bpm: 70, txt: 'Trei lovituri pe timp. Accentul cade o dată pe dreapta, o dată pe stânga.' },
    { name: 'Paradiddle dublu', en: 'double paradiddle', seq: 'DSDSDDSDSDSS', spb: 3, grp: 6, bpm: 60, txt: 'D S D S D D – S D S D S S. Șase note pe grup, numărate în triolete.' },
  ];
  function rudiments(el, compact) {
    let R = RUD[2];
    const row = h('div.tobe-hands'), info = h('p.muted.small'), sel = h('div.row');
    const sticks = h('div.tobe-sticks', h('span', 'S'), h('span', 'D'));
    const btn = h('button.btn.primary', { type: 'button' }, '▶ Pornește');
    let offT = 0;
    const m = S.metronome({
      bpm: R.bpm, steps: R.seq.length, stepsPerBeat: R.spb, click: true,
      onSchedule(step, t) { const hand = R.seq[step]; hit(hand === 'D' ? 'snare' : 'snareLo', t, step % R.grp === 0 ? 1 : 0.55, panned(hand)); },
      onStep(s) {
        [...row.children].forEach((c, i) => c.classList.toggle('now', i === s));
        const d = R.seq[s] === 'D'; sticks.children[1].classList.toggle('now', d); sticks.children[0].classList.toggle('now', !d);
        clearTimeout(offT); offT = setTimeout(() => { sticks.children[0].classList.remove('now'); sticks.children[1].classList.remove('now'); }, 110);
      },
      onStop() { clearTimeout(offT); [...row.children].forEach((c) => c.classList.remove('now')); sticks.children[0].classList.remove('now'); sticks.children[1].classList.remove('now'); btn.textContent = '▶ Pornește'; },
    });
    const t = tempoCtl(m, 40, 160);
    function draw() {
      const cnt = countsFor({ steps: R.seq.length, spb: R.spb });
      row.replaceChildren(...R.seq.split('').map((c, i) => h('div.tobe-hand.' + c + (i % R.grp === 0 ? '.acc' : '') + (i > 0 && i % R.grp === 0 ? '.gs' : ''), c, h('small', cnt[i]))));
      info.textContent = R.txt;
      [...sel.children].forEach((b, i) => b.setAttribute('aria-pressed', String(RUD[i] === R)));
    }
    RUD.forEach((r) => sel.append(h('button.btn', { type: 'button', title: r.en, onclick: () => { const was = m.running; m.stop(); R = r; m.steps = r.seq.length; m.stepsPerBeat = r.spb; t.set(r.bpm); draw(); if (was) btn.click(); } }, r.name)));
    btn.addEventListener('click', () => { if (m.running) return m.stop(); exclusive(m); m.start(); btn.textContent = '■ Oprește'; });
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase(); if (k !== 'f' && k !== 'j') return;
      const hand = k === 'j' ? 'D' : 'S'; hit(hand === 'D' ? 'snare' : 'snareLo', 0, 0.8, panned(hand));
      const s = sticks.children[hand === 'D' ? 1 : 0]; s.classList.add('now'); setTimeout(() => s.classList.remove('now'), 100);
    };
    window.addEventListener('keydown', onKey); S.onLeave(() => { window.removeEventListener('keydown', onKey); clearTimeout(offT); });
    draw();
    el.append(h('div.stage', h('h4', 'Antrenor de rudimente'), sel, h('div.row', { style: { gap: '18px', alignItems: 'flex-end' } }, row, sticks),
      h('div.row.tobe-transport', btn, t.range, t.label), info,
      h('p.muted.small.tobe-hint', { html: 'D = mâna dreaptă (se aude în dreapta), S = mâna stângă (se aude în stânga), <b>&gt;</b> = accent. Bate pe genunchi sau pe o pernă odată cu literele; la calculator poți folosi tastele <kbd>F</kbd> (stânga) și <kbd>J</kbd> (dreapta).' + (compact ? '' : ' Începe lent și crește tempoul cu câte 5 BPM doar când sună egal și relaxat.') })));
  }

  /* --------------------------------------------------------- notație */
  const NOTE_Y = { crash: 30, hho: 35, hhc: 35, ride: 40, tom1: 45, tom2: 50, snare: 55, tom3: 65, kick: 75 };
  function head(id, x) {
    const y = NOTE_Y[id];
    if (PIECES[id].cls === 'cym') {
      let s = '<path d="M' + (x - 5) + ' ' + (y - 5) + 'l10 10m0-10l-10 10" stroke="#e0a443" stroke-width="2.2" stroke-linecap="round"/>';
      if (id === 'crash') s += '<path d="M' + (x - 10) + ' 30h20" stroke="#9db0aa"/>';
      if (id === 'hho') s += '<circle cx="' + x + '" cy="20" r="3.5" fill="none" stroke="#e0a443" stroke-width="1.5"/>';
      return s;
    }
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="6.3" ry="4.6" transform="rotate(-20 ' + x + ' ' + y + ')" fill="#e9efe9"/>';
  }
  const staffLines = (w) => [40, 50, 60, 70, 80].map((y) => '<path d="M10 ' + y + 'H' + w + '" stroke="#5d716b"/>').join('') + '<path d="M18 50v20M24 50v20" stroke="#e9efe9" stroke-width="3.5"/>';
  function notation(el) {
    const seq = ['kick', 'tom3', 'snare', 'tom2', 'tom1', 'ride', 'hhc', 'hho', 'crash'];
    let s = '<svg viewBox="0 0 620 122" role="img" aria-label="Poziția fiecărei piese pe portativ">' + staffLines(610);
    seq.forEach((id, i) => {
      const x = 70 + i * 62, nm = id === 'tom3' ? 'Tom podea' : PIECES[id].name;
      s += '<g class="n" data-p="' + id + '"><rect x="' + (x - 30) + '" y="8" width="60" height="112" fill="transparent"/>' + head(id, x) + '<text x="' + x + '" y="108" font-size="10.5" text-anchor="middle" font-weight="600">' + nm + '</text></g>';
    });
    s += '</svg>';
    const legend = h('div.tobe-staff', { html: s });
    legend.querySelectorAll('[data-p]').forEach((g) => g.addEventListener('pointerdown', () => hit(g.getAttribute('data-p'), 0, 0.9)));
    // ritmul rock în notație clasică
    let r = '<svg viewBox="0 0 460 122" role="img" aria-label="Ritmul rock de bază scris pe portativ">' + staffLines(450);
    r += '<text x="40" y="58" font-size="19" font-weight="800" text-anchor="middle">4</text><text x="40" y="78" font-size="19" font-weight="800" text-anchor="middle">4</text>';
    const cnt = ['1', 'și', '2', 'și', '3', 'și', '4', 'și'];
    for (let i = 0; i < 8; i++) {
      const x = 78 + i * 47, low = i % 4 === 0 ? 'kick' : i % 4 === 2 ? 'snare' : null;
      r += head('hhc', x) + (low ? head(low, x) : '');
      r += '<path d="M' + (x + 6) + ' ' + (low ? NOTE_Y[low] - 2 : 33) + 'V10" stroke="#e9efe9" stroke-width="1.4"/>';
      r += '<text x="' + x + '" y="108" font-size="11" text-anchor="middle"' + (i % 2 ? '' : ' font-weight="700"') + '>' + cnt[i] + '</text>';
    }
    r += '<path d="M84 10H225M272 10H413" stroke="#e9efe9" stroke-width="4"/><path d="M445 40v40" stroke="#e9efe9" stroke-width="1.5"/><path d="M449 40v40" stroke="#e9efe9" stroke-width="3"/></svg>';
    el.append(
      h('div.stage', h('h4', 'Unde stă fiecare piesă pe portativ'), h('div.scroll-x', legend), h('p.muted.small', 'Apasă pe o notă ca să o auzi. Tobele se scriu cu note rotunde, cinelele cu „×”. Cerculețul de deasupra înseamnă fus deschis.')),
      h('div.stage', h('h4', 'Ritmul rock, scris clasic'), h('div.scroll-x', h('div.tobe-staff', { style: { minWidth: '440px', maxWidth: '620px' }, html: r })), h('p.muted.small', 'Opt optimi pe fus (×, legate câte patru cu o bară), tobă mare pe 1 și 3 (jos), premier pe 2 și 4 (mijloc). Notele aflate una sub alta se cântă în același moment.')),
      groove({ rows: ROCK, bpm: 80 }, 'Același ritm, în grilă', 'În grilă, fiecare coloană e un moment, fiecare rând o piesă. Se citește de la stânga la dreapta, exact ca portativul.')
    );
  }

  /* ----------------------------------------------------------- lecții */
  const lessons = [
    {
      id: 'parti', title: 'Părțile setului de tobe', level: 1, minutes: 6,
      html: `<p>Un set standard are <b>cinci tobe și trei cinele</b>. Toate sunt așezate în jurul tău astfel încât să ajungi la fiecare fără să te întinzi.</p>
<ul>
<li><b>Toba mare</b> – pe podea, în față; o lovești cu piciorul drept, prin pedală. Sunetul cel mai grav.</li>
<li><b>Premierul</b> (toba mică) – între genunchi. Sunet sec, pocnit, dat de coarda metalică de sub el.</li>
<li><b>Fusul</b> (hi-hat) – două cinele pe un stativ cu pedală, în stânga. Piciorul stâng le ține închise („ț”) sau le lasă deschise („țșșș”).</li>
<li><b>Tom 1 și tom 2</b> – montate deasupra tobei mari; <b>tomul de podea</b> – în dreapta, pe picioare proprii. De la stânga la dreapta sună din ce în ce mai grav.</li>
<li><b>Crash</b> – cinel de accent, în stânga-sus. <b>Ride</b> – cinel mare, în dreapta, pe care se ține pulsul.</li>
</ul>
<p class="note">Descrierea e pentru dreptaci. Stângacii își pot așeza setul în oglindă – sau pot cânta pe un set „de dreptaci”, cum fac mulți toboșari cunoscuți.</p>`,
      demo(el) {
        const desc = h('p.tobe-desc', 'Atinge o piesă ca să o auzi și să afli la ce folosește.');
        const k = kit((id) => { desc.replaceChildren(h('b', PIECES[id].name + ': '), PIECES[id].desc); }, false);
        el.append(h('div.stage', h('h4', 'Setul, văzut de sus (tu stai jos, în partea de jos a desenului)'), k, desc));
      },
    },
    {
      id: 'priza', title: 'Cum ții bețele și cum stai', level: 1, minutes: 7,
      html: `<h3>Poziția</h3>
<ul>
<li>Reglează scaunul astfel încât <b>coapsele să fie orizontale sau ușor înclinate în jos</b>, cu tălpile pe pedale și genunchii puțin peste 90°.</li>
<li>Spatele drept, umerii lăsați, coatele relaxate lângă corp.</li>
<li>Premierul vine cam la <b>nivelul taliei</b>: cu antebrațul aproape orizontal, bățul trebuie să ajungă în mijlocul membranei fără să atingă rama sau coapsa.</li>
</ul>
<h3>Priza paralelă (matched grip)</h3>
<ol>
<li>Prinde bățul cam la <b>o treime de capătul gros</b>, între <b>buricul degetului mare și prima articulație a arătătorului</b>. Acesta este pivotul.</li>
<li>Celelalte trei degete învelesc bățul <b>lejer</b>, fără să-l strângă. Trebuie să rămână puțin aer în palmă.</li>
<li>Palmele privesc în jos (sau ușor spre interior), iar bețele formează un „V” de aproximativ 90° deasupra premierului.</li>
<li>Ambele mâini țin bățul <b>la fel</b>.</li>
</ol>
<h3>Lovitura</h3>
<p>Mișcarea pornește din <b>încheietură</b>, nu din umăr. Lasă bățul <b>să sară</b> singur de pe membrană, ca o minge – nu-l apăsa în tobă. Pornește și oprește-te la aceeași înălțime.</p>
<p class="note"><b>Testul săriturii:</b> ține bățul doar în pivot și lasă-l să cadă pe premier (sau pe o pernă tare). Dacă sare de câteva ori singur, priza e suficient de relaxată. Dacă se oprește imediat, îl strângi prea tare.</p>
<p>Durerea sau încordarea în antebraț e semn că strângi prea tare sau lovești prea de sus. Fă o pauză, scutură mâinile și reia mai încet.</p>`,
    },
    {
      id: 'numarare', title: 'Numărarea timpilor', level: 1, minutes: 6,
      html: `<p>Cele mai multe cântece sunt în măsura de <b>4/4</b>: patru timpi egali, numărați <b>1 2 3 4</b>, apoi din nou de la 1. Toboșarul numără mereu – la început cu voce tare.</p>
<table><tr><th>Valoare</th><th>Câte pe timp</th><th>Cum numeri</th></tr>
<tr><td>Pătrimi</td><td>1</td><td>1 &nbsp; 2 &nbsp; 3 &nbsp; 4</td></tr>
<tr><td>Optimi</td><td>2</td><td>1 și 2 și 3 și 4 și</td></tr>
<tr><td>Triolete</td><td>3</td><td>1 tri-plet 2 tri-plet…</td></tr>
<tr><td>Șaisprezecimi</td><td>4</td><td>1 e și a 2 e și a…</td></tr></table>
<p>Tempoul se măsoară în <b>BPM</b> (bătăi pe minut): 60 BPM înseamnă un timp pe secundă. „Și”-ul cade <b>exact la jumătatea</b> distanței dintre doi timpi.</p>
<p class="note">Bate din palme sau pe genunchi odată cu demonstrația de mai jos și numără cu voce tare. Schimbă între pătrimi și optimi fără să pierzi pulsul.</p>`,
      demo: counter,
    },
    {
      id: 'rudimente', title: 'Lovituri alternate și rudimente', level: 1, minutes: 10,
      html: `<p>Rudimentele sunt „gamele” toboșarului: combinații scurte de lovituri cu mâna <b>dreaptă (D)</b> și <b>stângă (S)</b>. Aproape tot ce se cântă la tobe e construit din trei dintre ele:</p>
<table><tr><th>Rudiment</th><th>Digitație</th></tr>
<tr><td>Lovituri simple (single stroke)</td><td class="num">D S D S &nbsp; D S D S</td></tr>
<tr><td>Lovituri duble (double stroke)</td><td class="num">D D S S &nbsp; D D S S</td></tr>
<tr><td>Paradiddle</td><td class="num">D S D D &nbsp; S D S S</td></tr></table>
<ul>
<li>Cântă-le pe premier, pe un pad de exercițiu sau pe o pernă tare.</li>
<li>Scopul este ca <b>toate loviturile să sune egal</b>: aceeași înălțime a bățului, același volum, aceeași distanță în timp.</li>
<li>La paradiddle, accentuează prima notă din fiecare grup de patru: <b>D</b> S D D <b>S</b> D S S. Observă că accentul schimbă mâna.</li>
<li>Mâna mai slabă (de obicei stânga) are nevoie de mai mult exercițiu: începe uneori cu ea (S D S S D S D D).</li>
</ul>`,
      demo(el) { rudiments(el, true); },
    },
    {
      id: 'notatie', title: 'Citirea notației de tobe', level: 1, minutes: 8,
      html: `<p>Tobele se scriu pe același portativ cu cinci linii, dar cu <b>cheia de percuție</b> (două bare verticale). Aici, poziția pe portativ nu arată o înălțime, ci <b>ce piesă lovești</b>:</p>
<ul>
<li><b>Tobele</b> au note rotunde: toba mare în primul spațiu de jos, tomul de podea în al doilea spațiu, premierul în al treilea spațiu, tom 2 pe linia a patra, tom 1 în spațiul de sus.</li>
<li><b>Cinelele</b> au cap în formă de <b>×</b>: ride pe linia de sus, fusul deasupra portativului, crash-ul și mai sus, pe o linie suplimentară.</li>
<li>Un <b>cerculeț (o)</b> deasupra fusului = fus deschis; un <b>+</b> = închis.</li>
<li>Semnul <b>&gt;</b> deasupra unei note = accent (mai tare). O notă între paranteze = notă „fantomă” (foarte încet).</li>
</ul>
<p>Duratele se citesc ca la orice instrument: pătrimea are doar codiță, optimile sunt legate cu o bară, șaisprezecimile cu două bare.</p>
<p>În aceste lecții folosim mai ales <b>grila</b>: fiecare rând e o piesă, fiecare coloană un moment din măsură. O căsuță plină = o lovitură; un punct mic = notă fantomă; contur alb = accent.</p>`,
      demo: notation,
    },
    {
      id: 'rock', title: 'Primul ritm rock', level: 1, minutes: 12,
      html: `<p>Acesta este ritmul din mii de cântece. Are trei straturi; le construim pe rând, <b>lent (60–70 BPM)</b>, numărând „1 și 2 și 3 și 4 și”.</p>
<ol>
<li><b>Mâna dreaptă</b> cântă optimi pe fusul închis: opt lovituri egale pe măsură. Mâna dreaptă trece <i>peste</i> cea stângă.</li>
<li><b>Mâna stângă</b> lovește premierul pe <b>2 și 4</b>, exact odată cu fusul.</li>
<li><b>Piciorul drept</b> lovește toba mare pe <b>1 și 3</b>, tot odată cu fusul.</li>
</ol>
<p>Piciorul stâng ține pedala fusului apăsată tot timpul.</p>
<p class="note">Dacă te încurci, oprește-te pe fiecare optime și spune ce cade acolo: „1 – fus și tobă mare; și – doar fus; 2 – fus și premier; și – doar fus…”. Viteza vine singură după ce mișcarea e corectă.</p>`,
      demo(el) {
        el.append(
          groove({ rows: { hhc: H8 }, bpm: 70 }, 'Pasul 1 – doar fusul, pe optimi'),
          groove({ rows: { hhc: H8, snare: BACK }, bpm: 70 }, 'Pasul 2 – adaugă premierul pe 2 și 4'),
          groove({ rows: ROCK, bpm: 80 }, 'Pasul 3 – ritmul complet', 'Când iese curat de patru ori la rând, urcă tempoul cu 5 BPM. Ținta: 100–120 BPM.')
        );
      },
    },
    {
      id: 'tobamare', title: 'Variații de tobă mare', level: 2, minutes: 10,
      html: `<p>Mâinile rămân neschimbate (fus pe optimi, premier pe 2 și 4). Schimbăm doar <b>piciorul drept</b> – și fiecare variantă sună ca alt cântec.</p>
<ul>
<li>Toate loviturile de tobă mare cad <b>odată cu o lovitură de fus</b>. Urmărește coloanele din grilă.</li>
<li>Învață fiecare variantă separat, apoi cântă două măsuri din una și două din alta, fără pauză.</li>
<li>Ține călcâiul jos sau ușor ridicat – cum îți e comod – și lasă bătătorul <b>să revină</b> de pe membrană după lovitură.</li>
</ul>`,
      demo(el) {
        el.append(
          groove({ rows: ROCK2, bpm: 85 }, 'A – tobă mare pe 1, 3 și „și”-ul lui 3'),
          groove({ rows: { hhc: H8, snare: BACK, kick: 'x.....x.x.......' }, bpm: 85 }, 'B – pe 1, „și”-ul lui 2 și 3'),
          groove({ rows: { hhc: H8, snare: BACK, kick: 'x.x.....x.x.....' }, bpm: 85 }, 'C – două optimi pe 1 și pe 3'),
          groove({ rows: { hhc: H8, snare: BACK, kick: 'x.....x...x.....' }, bpm: 85 }, 'D – pe 1 și pe „și”-urile lui 2 și 3 (sincopat)'),
          groove({ rows: { hhc: H8, snare: BACK, kick: 'x...x...x...x...' }, bpm: 100 }, 'E – pe toți cei patru timpi („patru pe podea”)')
        );
      },
    },
    {
      id: 'filluri', title: 'Fill-uri pe tomuri', level: 2, minutes: 12,
      html: `<p>Un <b>fill</b> (trecere) este o scurtă figură care leagă două părți ale cântecului – de obicei în ultima măsură dintr-un grup de 4 sau 8. Regula de aur: <b>fill-ul nu are voie să schimbe tempoul</b>, iar după el vii <b>exact pe timpul 1</b>, cu crash și tobă mare.</p>
<ul>
<li>Cântă fill-urile cu lovituri alternate, începând cu dreapta: <b>D S D S</b>.</li>
<li>Mergi în jurul setului de la stânga la dreapta: premier → tom 1 → tom 2 → tom de podea, adică de la acut la grav.</li>
<li>Exersează mereu <b>ritm + fill + ritm</b>, nu fill-ul izolat. Greutatea e la intrare și la ieșire.</li>
<li>Numără șaisprezecimile: „1 e și a 2 e și a 3 e și a 4 e și a”.</li>
</ul>
<p class="note">Începe cu fill-ul de un singur timp. Un fill scurt, la timp, sună mai bine decât unul lung și grăbit.</p>`,
      demo(el) {
        const two = (b2) => ({ steps: 32, spb: 4, beats: 4, bpm: 80, rows: cat(ROCKC, b2) });
        el.append(
          groove(two({ hhc: 'x.x.x.x.x.x.....', snare: '....x.......xxxx', kick: 'x.......x.......' }), 'Fill de un timp – patru șaisprezecimi pe premier (timpul 4)'),
          groove(two({ hhc: 'x.x.x.x.........', snare: '....x...xxxx....', tom1: '............xx..', tom3: '..............xx', kick: 'x...............' }), 'Fill de doi timpi – premier, apoi tomuri'),
          groove(two({ snare: 'x.x.............', tom1: '....x.x.........', tom2: '........x.x.....', tom3: '............x.x.', kick: 'x...x...x...x...' }), 'Fill de o măsură, pe optimi (mai ușor)', 'Toba mare pe fiecare timp te ajută să păstrezi pulsul în timpul fill-ului.'),
          groove(two(FILL_FULL), 'Fill de o măsură, pe șaisprezecimi – în jurul setului', 'Câte patru lovituri pe fiecare tobă: D S D S. Măsura 1 reîncepe cu crash pe timpul 1.')
        );
      },
    },
    {
      id: 'saisprezecimi', title: 'Ritmuri cu șaisprezecimi', level: 2, minutes: 10,
      html: `<p>Șaisprezecimile împart timpul în patru: <b>1 e și a</b>. Pe fus se pot cânta în două feluri:</p>
<ul>
<li><b>Cu o singură mână</b> (dreapta), la tempo lent – până pe la 80 BPM. Premierul pe 2 și 4 rămâne la mâna stângă.</li>
<li><b>Cu mâinile alternate</b> (D S D S), la tempo mai mare. Pe 2 și 4, mâna dreaptă <b>coboară de pe fus pe premier</b>, deci în acel moment fusul tace. Mâinile nu se mai încrucișează.</li>
</ul>
<p>Toba mare poate cădea acum și pe „e” sau „a”. Acestea se cântă odată cu mâna <b>stângă</b> (la alternat) – de aceea par ciudate la început. Numără cu voce tare și cântă foarte lent.</p>`,
      demo(el) {
        el.append(
          groove({ rows: { hhc: 'xxxxxxxxxxxxxxxx', snare: BACK, kick: 'x.......x.......' }, bpm: 65 }, 'Cu o singură mână pe fus (lent)'),
          groove({ rows: { hhc: 'xxxx.xxxxxxx.xxx', snare: BACK, kick: 'x.......x.......' }, bpm: 90 }, 'Cu mâinile alternate: D S D S', 'Pe 2 și 4, mâna dreaptă lovește premierul în loc de fus.'),
          groove({ rows: { hhc: 'xxxx.xxxxxxx.xxx', snare: BACK, kick: 'x..x....x..x....' }, bpm: 80 }, 'Tobă mare pe „a”: 1 (e și) a … 3 (e și) a'),
          groove({ rows: { hhc: H8, snare: BACK, kick: 'x......xx.x.....' }, bpm: 85 }, 'Fus pe optimi, tobă mare pe șaisprezecimi', 'Lovitura de pe „a”-ul lui 2 cade între două lovituri de fus.')
        );
      },
    },
    {
      id: 'shuffle', title: 'Shuffle și vals în 3/4', level: 2, minutes: 10,
      html: `<h3>Shuffle</h3>
<p>În blues, rock’n’roll și swing, timpul nu se împarte în două, ci în <b>trei</b> (triolet): „1 tri-plet 2 tri-plet”. La shuffle, fusul cântă <b>prima și a treia</b> notă din fiecare triolet și sare peste cea din mijloc: <b>lung–scurt, lung–scurt</b>. Sună ca un mers săltat.</p>
<p>Premierul rămâne pe 2 și 4, toba mare pe 1 și 3.</p>
<h3>Vals (3/4)</h3>
<p>Valsul are <b>trei timpi</b> pe măsură: <b>1</b> 2 3, <b>1</b> 2 3. Toba mare cade pe 1, iar premierul (încet) sau fusul pe 2 și 3: „bum-ța-ța”. Accentul puternic e doar pe 1.</p>
<p class="note">Greșeala tipică la shuffle: notele devin egale și ritmul se „îndreaptă”. Numără mereu „1-tri-<b>plet</b>-2-tri-<b>plet</b>” și lovește pe cifră și pe „plet”.</p>`,
      demo(el) {
        el.append(
          groove({ steps: 12, spb: 3, bpm: 70, rows: { hhc: 'xxxxxxxxxxxx', snare: '...x.....x..', kick: 'x.....x.....' } }, 'Întâi toate trioletele (blues lent)'),
          groove({ steps: 12, spb: 3, bpm: 95, rows: { hhc: 'x.xx.xx.xx.x', snare: '...x.....x..', kick: 'x.....x.....' } }, 'Shuffle – fără nota din mijloc'),
          groove({ steps: 6, spb: 2, bpm: 110, rows: { hhc: 'x.x.x.', snare: '..x.x.', kick: 'x.....' } }, 'Vals simplu: bum-ța-ța'),
          groove({ steps: 6, spb: 2, bpm: 100, rows: { ride: 'xxxxxx', snare: '..x.x.', kick: 'x.....' } }, 'Vals cu optimi pe ride')
        );
      },
    },
    {
      id: 'metronom', title: 'Cum exersezi cu metronomul', level: 2, minutes: 8,
      html: `<p>Treaba principală a toboșarului este să țină <b>tempoul constant</b>. Metronomul este oglinda ta: îți arată imediat dacă grăbești sau încetinești.</p>
<ol>
<li><b>Începe lent.</b> Alege tempoul la care poți cânta exercițiul de patru ori la rând fără greșeală (adesea 60–70 BPM).</li>
<li><b>„Îngroapă” clicul.</b> Când lovești exact pe clic, aproape că nu-l mai auzi. Dacă îl auzi clar înaintea sau în urma ta, nu ești la timp.</li>
<li><b>Urcă treptat</b>, cu câte 4–5 BPM, doar după ce sună relaxat. Notează-ți tempoul la care ai ajuns.</li>
<li><b>Coboară din nou.</b> Să cânți curat la 50 BPM e mai greu decât la 100 – și te face mult mai precis.</li>
<li><b>Mută clicul.</b> Mai târziu, pune metronomul la jumătate de tempo și consideră că bate doar pe 2 și 4. Vei simți singur timpii 1 și 3.</li>
</ol>
<p>Un program bun de 20 de minute: 5 min rudimente, 10 min ritmuri și fill-uri cu metronom, 5 min cântat liber sau peste un cântec preferat.</p>
<p class="note">Majoritatea oamenilor <b>grăbesc</b> la fill-uri și la pasajele tari și <b>încetinesc</b> la cele încete. Verifică-te în tabul „Antrenament de ritm”, care îți măsoară abaterea în milisecunde.</p>`,
      demo(el) {
        el.append(h('div.stage', h('h4', 'Metronom'), S.ui.metronome({ bpm: 70, beats: 4 }), h('p.muted.small', 'Bate pătrimi, apoi optimi, apoi paradiddle pe genunchi, fără să oprești metronomul.')),
          groove({ rows: ROCK, bpm: 70 }, 'Ritmul rock, cu clic', 'Apasă „Metronom” ca să auzi clicul peste ritm și cântă împreună cu el.'));
      },
    },
    {
      id: 'piesa', title: 'Prima ta piesă: patru măsuri cu fill', level: 2, minutes: 12,
      html: `<p>Muzica se organizează în <b>fraze de câte patru măsuri</b>. Un toboșar marchează sfârșitul frazei cu un fill și începutul următoarei cu un crash. Asta e, de fapt, forma oricărui cântec rock sau pop.</p>
<ol>
<li><b>Măsura 1:</b> crash + tobă mare pe timpul 1, apoi ritmul.</li>
<li><b>Măsurile 2 și 3:</b> ritmul, neschimbat. Numără măsurile: „<b>1</b> 2 3 4, <b>2</b> 2 3 4, <b>3</b> 2 3 4, <b>4</b> 2 3 4”.</li>
<li><b>Măsura 4:</b> jumătate ritm, jumătate fill pe premier și tomuri.</li>
<li>Reiei de la capăt, cu crash pe 1.</li>
</ol>
<p>Ascultă demonstrația, apoi cântă împreună cu ea pe setul din tabul „Cântă” sau pe genunchi. Când îți iese la 80 BPM, pune un cântec simplu în 4/4 (de exemplu „We Will Rock You” sau orice piesă pop lentă) și cântă ritmul peste el.</p>
<p class="note">Felicitări – cu un ritm stabil, o variație de tobă mare și un fill la fiecare patru măsuri poți acompania deja foarte multe cântece.</p>`,
      demo(el) {
        const f = { hhc: 'x.x.x.x.........', snare: '....x...xx......', tom1: '..........xx....', tom3: '............xxxx', kick: 'x.......x.......' };
        el.append(groove({ steps: 64, spb: 4, beats: 4, bpm: 80, rows: cat(ROCKC, ROCK2, ROCK2, f) }, 'Patru măsuri: crash – ritm – ritm – fill', 'Grila derulează singură în timpul redării.'));
      },
    },
  ];

  /* ------------------------------------------------------- tab: Cântă */
  function tabPlay(el) {
    const last = h('span.chip', 'Atinge o piesă');
    const k = kit((id) => { last.textContent = PIECES[id].name; }, true);
    const keymap = { ' ': 'kick', x: 'kick', b: 'kick', s: 'snare', h: 'hhc', j: 'hho', d: 'tom1', f: 'tom2', g: 'tom3', a: 'crash', k: 'ride' };
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target.tagName; if (tag === 'SELECT' || tag === 'TEXTAREA' || (tag === 'INPUT' && e.target.type !== 'range')) return;
      const id = keymap[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!id) return;
      if (e.key === ' ') { e.preventDefault(); if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur(); }
      k.strike(id);
    };
    window.addEventListener('keydown', onKey); S.onLeave(() => window.removeEventListener('keydown', onKey));
    const keys = h('div.tobe-keys');
    ORDER.slice().reverse().forEach((id) => keys.append(h('span', h('kbd', id === 'kick' ? 'X' : PIECES[id].key), id === 'kick' ? [' sau ', h('kbd', 'Spațiu')] : null, ' ' + PIECES[id].name)));
    el.append(h('div.tobe-two',
      h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Setul tău de tobe'), last), k,
        h('p.muted.small', 'Vedere de sus, din scaunul toboșarului. Atinge piesele (merge și cu mai multe degete) sau folosește tastele scrise pe ele.')),
      h('div.col',
        h('div.card', h('h3', 'Metronom'), S.ui.metronome({ bpm: 80, beats: 4 }), h('p.muted.small', 'Pornește-l și cântă peste el: tobă mare pe 1 și 3, premier pe 2 și 4.')),
        h('div.card', h('h3', 'Taste'), keys),
        h('div.card', h('h3', 'Încearcă'), h('div.prose.small', { html: '<ol><li>Ritm rock cu două degete: <kbd>H</kbd> pe optimi, <kbd>X</kbd> pe 1 și 3, <kbd>S</kbd> pe 2 și 4.</li><li>Fill în jurul setului: <kbd>S</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>G</kbd>, apoi <kbd>A</kbd> + <kbd>X</kbd> pe timpul 1.</li><li>Fus deschis <kbd>J</kbd> urmat imediat de fus închis <kbd>H</kbd>: închisul îl „taie” pe cel deschis, ca pedala.</li></ol>' }))
      )));
  }

  /* ------------------------------------------------- tab: Secvențiator */
  const PRESETS = [
    { id: 'rock', name: 'Rock de bază', bpm: 96, swing: 0, steps: 16, rows: ROCK },
    { id: 'disco', name: 'Disco', bpm: 118, swing: 0, steps: 16, rows: LIB[2].rows },
    { id: 'funk', name: 'Funk simplu', bpm: 96, swing: 0, steps: 16, rows: LIB[4].rows },
    { id: 'shuffle', name: 'Shuffle', bpm: 110, swing: 100, steps: 16, rows: { hhc: H8, snare: BACK, kick: 'x.......x.x.....' } },
    { id: 'vals', name: 'Vals (3/4)', bpm: 110, swing: 0, steps: 12, rows: { hhc: 'x...x...x...', snare: '....x...x...', kick: 'x...........' } },
    { id: 'bossa', name: 'Bossa nova', bpm: 70, swing: 0, steps: 16, rows: LIB[11].rows },
  ];
  function tabSeq(el) {
    const blank = (n) => { const r = {}; ORDER.forEach((id) => (r[id] = new Array(n).fill('.'))); return r; };
    const fromPreset = (p) => { const r = blank(p.steps); Object.keys(p.rows).forEach((id) => (r[id] = p.rows[id].split(''))); return { steps: p.steps, spb: 4, beats: p.steps / 4, bpm: p.bpm, swing: p.swing / 100, rows: r, preset: p.id }; };
    let st = store.get('seq', null);
    if (!st || !st.rows || !ORDER.every((id) => Array.isArray(st.rows[id]) && st.rows[id].length === st.steps) || (st.steps !== 16 && st.steps !== 12)) st = fromPreset(PRESETS[0]);
    st.spb = 4; st.beats = st.steps / 4;
    const save = () => store.set('seq', st);
    const grid = Grid(() => st, { editable: true, all: true, onToggle(id, i) { const on = st.rows[id][i] !== '.'; st.rows[id][i] = on ? '.' : 'x'; st.preset = null; grid.setCell(id, i); if (!on && !m.running) hit(id, 0, 0.8); mark(); save(); } });
    const btn = h('button.btn.primary', { type: 'button' }, '▶ Ascultă');
    const m = Player(() => st, grid, btn); m.bpm = st.bpm;
    const t = tempoCtl(m, 50, 200, (v) => { st.bpm = v; save(); });
    const swLab = h('span.num', { style: { minWidth: '44px' } }, Math.round(st.swing * 100) + '%');
    const sw = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(st.swing * 100), 'aria-label': 'Swing', oninput: () => { st.swing = +sw.value / 100; swLab.textContent = sw.value + '%'; save(); } });
    const presets = h('div.row');
    const mark = () => [...presets.children].forEach((b, i) => b.setAttribute('aria-pressed', String(PRESETS[i].id === st.preset)));
    const meas = h('select.input', { 'aria-label': 'Măsură', onchange: () => { apply(Object.assign({}, st, { steps: +meas.value, preset: null, rows: Object.fromEntries(ORDER.map((id) => [id, st.rows[id].slice(0, +meas.value).concat(new Array(Math.max(0, +meas.value - st.steps)).fill('.'))])) })); } },
      h('option', { value: '16' }, '4/4 – 16 pași'), h('option', { value: '12' }, '3/4 – 12 pași'));
    function apply(n) {
      st = n; st.spb = 4; st.beats = st.steps / 4; m.steps = st.steps; m.stepsPerBeat = 4; t.set(st.bpm);
      sw.value = Math.round(st.swing * 100); swLab.textContent = sw.value + '%'; meas.value = String(st.steps);
      grid.rebuild(); mark(); save();
    }
    PRESETS.forEach((p) => presets.append(h('button.btn', { type: 'button', onclick: () => apply(fromPreset(p)) }, p.name)));
    meas.value = String(st.steps); mark();
    const clear = h('button.btn', { type: 'button', onclick: () => apply(Object.assign({}, st, { rows: blank(st.steps), preset: null })) }, 'Șterge tot');
    el.append(
      h('div.stage',
        h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Secvențiator de ritmuri'), h('span.muted.small', 'Apasă pe căsuțe ca să adaugi sau să scoți lovituri')),
        h('div.col', { style: { gap: '6px' } }, h('span.muted.small', 'Pornește de la un ritm gata făcut:'), presets),
        grid.el,
        h('div.row.tobe-transport', btn, t.range, t.label, clickBtn(m), clear),
        h('div.row', h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Swing', sw, swLab), h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Măsură', meas))),
      h('div.grid',
        h('div.card', h('h3', 'Cum citești grila'), h('p.small', { html: 'Cei 16 pași sunt șaisprezecimile unei măsuri de 4/4: <b>1 e și a 2 e și a…</b> Timpii sunt coloanele 1, 5, 9 și 13. Rândurile de sus sunt cinelele, cele de jos tobele.' })),
        h('div.card', h('h3', 'Ce face „Swing”'), h('p.small', { html: 'Întârzie „și”-ul fiecărui timp. La <b>0%</b> optimile sunt egale; la <b>100%</b> „și”-ul ajunge pe a treia notă a trioletului – adică shuffle curat. Valorile de 50–70% dau un balans ușor.' })),
        h('div.card', h('h3', 'Idei'), h('p.small', { html: 'Pornește de la „Rock de bază” și mută doar toba mare. Apoi înlocuiește ultimele patru căsuțe cu un fill pe tomuri. Ritmul tău se salvează automat.' }))));
  }

  /* -------------------------------------------- tab: Antrenament de ritm */
  const GAME = [
    { name: 'Pătrimi', pat: 'x...x...x...x...', hint: '1 2 3 4 – exact pe clic.' },
    { name: 'Optimi', pat: 'x.x.x.x.x.x.x.x.', hint: '1 și 2 și 3 și 4 și.' },
    { name: 'Pătrimi și optimi', pat: 'x...x.x.x...x.x.', hint: '1, 2 și, 3, 4 și.' },
    { name: 'Cu pauză', pat: 'x...x.x.....x...', hint: '1, 2 și, (pauză pe 3), 4.' },
    { name: 'Contratimpi', pat: '..x...x...x...x.', hint: 'Doar pe „și”, între clicuri.' },
    { name: 'Sincopat', pat: 'x..x..x...x.x...', hint: '1, „a”-ul lui 1, „și”-ul lui 2, „și”-ul lui 3, 4.' },
    { name: 'Șaisprezecimi', pat: 'x.x.xxxxx.x.xxxx', hint: '1 și, 2 e și a, 3 și, 4 e și a.' },
  ];
  function tapTime(e) {
    const c = A.ctx(); let t = c.currentTime - (c.outputLatency || 0);
    try {
      const ts = c.getOutputTimestamp && c.getOutputTimestamp();
      if (ts && ts.performanceTime > 0 && e && e.timeStamp > 0) { const v = ts.contextTime + (e.timeStamp - ts.performanceTime) / 1000; if (Math.abs(v - c.currentTime) < 0.5) t = v; }
    } catch (err) {}
    return t;
  }
  function game(el) {
    const BARS = 4;
    let G = GAME[store.get('game.pat', 0)] || GAME[0], guide = false, calib = store.get('calib', 0);
    let expected = [], extras = 0, sbar = -1, vbar = -1, t0 = 0, stepDur = 0, endT = 0, playing = false;
    const model = h('div.tobe-model'), status = h('div.tobe-big', 'Alege un model și apasă Start.'), fb = h('div.num', { style: { minHeight: '1.6em', fontWeight: '700' } }, ' ');
    const meter = h('div.tobe-meter'), result = h('div.col');
    const sel = h('div.row'), hint = h('p.muted.small');
    const start = h('button.btn.primary', { type: 'button' }, 'Start');
    const tap = h('button.tobe-tap', { type: 'button' }, 'Bate aici', h('div.small', { style: { fontFamily: 'var(--font-body)', fontWeight: '600', opacity: '.8' } }, 'sau apasă Spațiu'));
    const cnt = countsFor({ steps: 16, spb: 4 });
    function draw() {
      model.replaceChildren(...G.pat.split('').map((ch, i) => h('div' + (i % 4 === 0 ? '.b' : ''), h('small', cnt[i]), h('i' + (ch === 'x' ? '.on' : '')))));
      hint.textContent = G.hint + ' Bați doar căsuțele pline.';
      [...sel.children].forEach((b, i) => b.setAttribute('aria-pressed', String(GAME[i] === G)));
    }
    const cellAt = (i) => model.children[i] && model.children[i].lastChild;
    const resetCells = () => G.pat.split('').forEach((ch, i) => { cellAt(i).className = ch === 'x' ? 'on' : ''; });
    const m = S.metronome({
      bpm: store.get('game.bpm', 80), steps: 16, stepsPerBeat: 4, click: true,
      onSchedule(step, t) {
        if (step === 0) sbar++;
        if (sbar === 0 && step === 0) {
          t0 = t; stepDur = 60 / m.bpm / 4; expected = [];
          for (let b = 1; b <= BARS; b++) for (let i = 0; i < 16; i++) if (G.pat[i] === 'x') expected.push({ t: t0 + (b * 16 + i) * stepDur, bar: b, step: i, d: null });
        }
        if (guide && sbar >= 0 && sbar <= BARS && G.pat[step] === 'x') hit('hhc', t, 0.7);
        if (sbar === BARS + 1 && step === 0) { clearTimeout(endT); endT = setTimeout(finish, Math.max(0, (t - A.now()) * 1000) + 160); }
      },
      onStep(step) {
        if (step === 0) { vbar++; if (vbar >= 1 && vbar <= BARS) resetCells(); status.textContent = vbar === 0 ? 'Ascultă o măsură: 1 2 3 4…' : vbar <= BARS ? 'Bate! Măsura ' + vbar + ' din ' + BARS : 'Gata!'; }
        [...model.children].forEach((c, i) => c.classList.toggle('now', i === step));
      },
      onStop() { clearTimeout(endT); playing = false; start.textContent = 'Start'; [...model.children].forEach((c) => c.classList.remove('now')); },
    });
    const t = tempoCtl(m, 50, 130, (v) => store.set('game.bpm', v));
    function dot(d) {
      [...meter.children].forEach((b) => b.classList.remove('last'));
      const x = 50 + Math.max(-150, Math.min(150, d)) / 3;
      meter.append(h('b.last', { style: { left: x + '%' } }));
      while (meter.children.length > 40) meter.firstChild.remove();
    }
    function onTap(e) {
      hit('snare', 0, 0.85); tap.classList.add('hit'); setTimeout(() => tap.classList.remove('hit'), 80);
      if (!playing || !expected.length) return;
      const tt = tapTime(e) - calib / 1000, win = Math.min(0.17, stepDur * 0.95);
      let best = null, bd = 1e9;
      expected.forEach((x) => { if (x.d != null) return; const d = Math.abs(x.t - tt); if (d < bd) { bd = d; best = x; } });
      if (!best || bd > win) { if (tt > t0 + 15.5 * stepDur) { extras++; fb.textContent = 'Lovitură în plus'; fb.className = 'num bad'; } return; }
      const d = Math.round((tt - best.t) * 1000); best.d = d; dot(d);
      const a = Math.abs(d), c = cellAt(best.step);
      if (c && best.bar === Math.max(1, vbar)) c.className = 'on ' + (a <= 30 ? 'ok' : a <= 70 ? 'mid' : 'off');
      fb.textContent = a <= 12 ? 'Perfect (' + (d > 0 ? '+' : '') + d + ' ms)' : (d < 0 ? 'Devreme cu ' : 'Târziu cu ') + a + ' ms';
      fb.style.color = a <= 30 ? '#5fc391' : a <= 70 ? '#e0a443' : '#ef7d70'; fb.className = 'num';
    }
    function finish() {
      m.stop();
      const hits = expected.filter((x) => x.d != null), miss = expected.length - hits.length;
      const pts = (a) => (a <= 25 ? 100 : Math.max(0, 100 - (a - 25) * 0.8));
      const score = Math.max(0, Math.round(hits.reduce((s, x) => s + pts(Math.abs(x.d)), 0) / Math.max(1, expected.length) - extras * 2));
      const abs = hits.length ? Math.round(hits.reduce((s, x) => s + Math.abs(x.d), 0) / hits.length) : null;
      const mean = hits.length ? Math.round(hits.reduce((s, x) => s + x.d, 0) / hits.length) : 0;
      const key = 'best.' + GAME.indexOf(G), prev = store.get(key, 0), isBest = score > prev; if (isBest) store.set(key, score);
      status.textContent = hits.length ? (score >= 90 ? 'Excelent – ești ca un ceas!' : score >= 75 ? 'Foarte bine!' : score >= 50 ? 'E bine, mai încearcă o dată.' : 'Mai lent și mai relaxat – încearcă din nou.') : 'Nu am înregistrat nicio lovitură.';
      const tend = !hits.length ? '–' : Math.abs(mean) <= 10 ? 'centrat pe clic' : mean < 0 ? 'tinzi să grăbești (în medie ' + (-mean) + ' ms devreme)' : 'tinzi să întârzii (în medie ' + mean + ' ms târziu)';
      result.replaceChildren(h('div.row', { style: { gap: '20px', alignItems: 'flex-end' } },
        h('div', h('div.muted.small', 'Scor'), h('div.tobe-score.num', String(score))),
        h('div.col', { style: { gap: '2px' } },
          h('div', 'Abatere medie: ', h('b.num', abs == null ? '–' : abs + ' ms')),
          h('div', 'Tendință: ', h('b', tend)),
          h('div.muted.small', 'Lovite: ' + hits.length + ' din ' + expected.length + (miss ? ' · ratate: ' + miss : '') + (extras ? ' · în plus: ' + extras : '') + ' · cel mai bun scor: ' + Math.max(prev, score) + (isBest && prev ? ' (record nou!)' : '')))));
    }
    function begin() {
      if (m.running) { m.stop(); status.textContent = 'Oprit.'; return; }
      exclusive(m); expected = []; extras = 0; sbar = -1; vbar = -1; playing = true; meter.replaceChildren(); result.replaceChildren(); resetCells(); fb.textContent = ' ';
      m.start(); start.textContent = 'Oprește'; status.textContent = 'Pregătește-te…';
    }
    start.addEventListener('click', begin);
    tap.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(e); });
    tap.addEventListener('keydown', (e) => { if (e.key === 'Enter') onTap(e); });
    const onKey = (e) => {
      if (e.key !== ' ' || e.repeat) return;
      const tag = e.target.tagName; if (tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (!playing && e.target !== document.body && e.target !== tap) return;
      e.preventDefault(); if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
      onTap(e);
    };
    window.addEventListener('keydown', onKey); S.onLeave(() => { window.removeEventListener('keydown', onKey); clearTimeout(endT); });
    GAME.forEach((g, i) => sel.append(h('button.btn', { type: 'button', onclick: () => { if (m.running) m.stop(); G = g; store.set('game.pat', i); draw(); result.replaceChildren(); status.textContent = 'Apasă Start.'; } }, g.name)));
    const gbtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { guide = !guide; gbtn.setAttribute('aria-pressed', String(guide)); } }, 'Se aude modelul');
    const calLab = h('span.num', calib + ' ms');
    const cal = h('input', { type: 'range', min: -100, max: 250, step: 5, value: calib, 'aria-label': 'Corecție de latență', oninput: () => { calib = +cal.value; calLab.textContent = calib + ' ms'; store.set('calib', calib); } });
    draw();
    el.append(h('div.stage',
      h('h3', 'Bate ritmul'),
      h('p.muted.small', 'Metronomul numără o măsură, apoi bați modelul de patru ori. Îți arătăm cu câte milisecunde ai lovit prea devreme sau prea târziu.'),
      sel, hint, model,
      h('div.row.tobe-transport', start, t.range, t.label, gbtn),
      status,
      h('div.col', { style: { gap: '4px' } }, h('div.tobe-meter-lab', h('span', '← devreme (−150 ms)'), h('span', 'pe clic'), h('span', 'târziu (+150 ms) →')), meter, fb),
      tap, result,
      h('label.field', { style: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: '8px' } }, 'Corecție de latență', cal, calLab),
      h('p.muted.small', 'Dacă folosești căști Bluetooth sau un ecran tactil lent și toate loviturile apar „târziu” deși bați pe clic, mărește corecția până când punctele se adună în centru.')));
  }
  function tabTrain(el) {
    const a = h('div.col'), b = h('div.col');
    game(a); rudiments(b, false);
    el.append(a, b);
  }

  /* ------------------------------------------------------ tab: Ritmuri */
  function tabLib(el) {
    const list = h('div.tobe-lib');
    LIB.forEach((r) => {
      const p = { steps: r.steps || 16, spb: r.spb || 4, bpm: r.bpm, rows: r.rows };
      const grid = Grid(() => p), btn = h('button.btn.primary', { type: 'button' }, '▶ Ascultă');
      const m = Player(() => p, grid, btn), t = tempoCtl(m, 40, 200);
      list.append(h('div.stage',
        h('div.row', { style: { justifyContent: 'space-between', alignItems: 'baseline' } }, h('h3', r.name), h('span.muted.small', r.style)),
        h('p.small', r.desc), grid.el,
        h('div.row.tobe-transport', btn, t.range, t.label, clickBtn(m)),
        h('p.muted.small.num', 'Tempo recomandat: ' + r.range + ' BPM · măsura ' + (p.spb === 2 ? '3/4' : p.spb === 3 ? '12/8 (4/4 în triolete)' : '4/4'))));
    });
    el.append(
      h('div.card', h('h3', 'Bibliotecă de ritmuri'), h('p.small', { html: 'Fiecare ritm e notat în grilă: rândurile sunt piesele, coloanele sunt momentele din măsură. <b>Căsuță plină</b> = lovitură, <b>punct mic</b> = notă fantomă (foarte încet), <b>contur alb</b> = accent. Ascultă, numără cu voce tare, apoi cântă-l lent și urcă spre tempoul recomandat.' })),
      list);
  }

  S.register({
    id: ID, name: 'Tobe', family: 'Percuție',
    tagline: 'Ține ritmul: de la primele lovituri la ritmuri rock, shuffle și fill-uri.',
    intro: 'Învață setul de tobe pas cu pas: priza, numărarea, rudimentele și primele ritmuri. Cântă pe setul virtual, compune în secvențiator și verifică-ți precizia la milisecundă.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'secventiator', label: 'Secvențiator', render: tabSeq },
      { id: 'antrenament', label: 'Antrenament de ritm', render: tabTrain },
      { id: 'ritmuri', label: 'Ritmuri', render: tabLib },
    ],
  });
})();
