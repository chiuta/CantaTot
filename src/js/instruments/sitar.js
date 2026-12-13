/* SPDX-License-Identifier: Apache-2.0 */
/* Sitar — modul pentru „Școala de instrumente”. Sa = Do (C4) în tot modulul. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'sitar';

  /* ---------- stil ---------- */
  if (!document.getElementById('sitar-style')) {
    const st = document.createElement('style'); st.id = 'sitar-style';
    st.textContent = `
.sitar-board { display:block; max-width:none; touch-action:pan-x; user-select:none; -webkit-user-select:none; cursor:pointer; }
.sitar-board text { font-family: var(--font-body); pointer-events:none; }
.sitar-read { min-height:1.6em; font-weight:600; }
.sitar-two { display:grid; gap:16px; grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)); align-items:start; }
.sitar-ctl { display:flex; flex-wrap:wrap; gap:10px 14px; align-items:end; }
.sitar-ctl .field { min-width:0; }
.sitar-btns { display:flex; flex-wrap:wrap; gap:8px; }
.sitar-btns .btn { min-height:44px; min-width:44px; }
.sitar-sw { display:grid; grid-template-columns:repeat(auto-fit,minmax(78px,1fr)); gap:8px; }
.sitar-sw .btn { min-height:58px; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.15; padding:6px 4px; }
.sitar-sw .btn small { font-weight:500; opacity:.75; font-size:.74rem; }
.sitar-sw .btn.hit { border-color:#6fd3a0; box-shadow:inset 0 0 0 2px #6fd3a0; }
.sitar-sw .btn.miss { border-color:#ef7d70; box-shadow:inset 0 0 0 2px #ef7d70; }
.sitar-cells { display:grid; grid-template-columns:repeat(8,minmax(0,1fr)); gap:5px; }
.sitar-cell { border:1px solid var(--stage-line); border-radius:8px; min-height:58px; display:flex; flex-direction:column; align-items:center; justify-content:center; color:#d9e2dd; font-weight:700; line-height:1.15; padding:3px 2px; text-align:center; }
.sitar-cell small { font-size:.66rem; font-weight:600; color:#9db0aa; }
.sitar-cell i { font-style:normal; font-size:.62rem; color:#e0a443; font-weight:700; text-transform:uppercase; min-height:1em; }
.sitar-cell.sam { border-color:#e0a443; }
.sitar-cell.khali { border-style:dashed; }
.sitar-cell.on { background:#e0a443; border-color:#e0a443; color:#14201e; }
.sitar-cell.on small, .sitar-cell.on i { color:#14201e; }
.sitar-hand { width:112px; height:112px; border-radius:50%; border:3px solid #e0a443; display:flex; align-items:center; justify-content:center; text-align:center; font-weight:800; font-family:var(--font-display); color:#e0a443; font-size:1.05rem; transition:transform .08s, background .08s; flex:none; }
.sitar-hand.clap { background:#e0a443; color:#14201e; transform:scale(1.14); }
.sitar-hand.wave { border-style:dashed; animation:sitar-wave .5s ease-in-out; }
@keyframes sitar-wave { 0%{transform:rotate(-16deg)} 50%{transform:rotate(16deg)} 100%{transform:rotate(-16deg)} }
@media (prefers-reduced-motion: reduce) { .sitar-hand.wave { animation:none; } }
.sitar-pad { position:relative; height:230px; border:1px solid var(--stage-line); border-radius:12px; background:#1d2b28; touch-action:none; user-select:none; -webkit-user-select:none; overflow:hidden; cursor:ns-resize; }
.sitar-pad .l0, .sitar-pad .l1 { position:absolute; left:0; right:0; height:0; border-top:2px dashed #5d726b; display:none; }
.sitar-pad .l1 { border-top:3px solid #e0a443; }
.sitar-pad .hint { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; text-align:center; padding:12px; color:#9db0aa; pointer-events:none; }
.sitar-song { border:1px solid var(--line); border-radius:var(--radius); background:var(--surface); padding:14px; display:flex; flex-direction:column; gap:10px; min-width:0; }
.sitar-toks { display:flex; flex-wrap:wrap; gap:4px; }
.sitar-toks span { padding:3px 7px; border-radius:6px; border:1px solid var(--line); font-weight:600; font-size:.88rem; min-width:34px; text-align:center; }
.sitar-toks span.on { background:var(--brass); color:var(--surface); border-color:var(--brass); }
.sitar-toks span.r { color:var(--muted); }
.sitar-tbl { border-collapse:collapse; width:100%; font-size:.92rem; min-width:420px; }
.sitar-tbl th, .sitar-tbl td { border-bottom:1px solid var(--line); padding:6px 8px; text-align:left; }
.sitar-tbl td.k { color:var(--brass); font-weight:700; }
.sitar-score { font:700 1.1rem var(--font-display); }
.sitar-tap { min-height:96px; font-size:1.2rem; width:100%; touch-action:manipulation; }
`;
    document.head.appendChild(st);
  }

  /* ---------- swara: sistemul de note ---------- */
  const SA = 60; // Sa = Do (C4)
  const SW = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, m: 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
  const KEYS = ['S', 'r', 'R', 'g', 'G', 'M', 'm', 'P', 'd', 'D', 'n', 'N'];
  const BASE_NAME = { S: 'Sa', r: 'Re♭', R: 'Re', g: 'Ga♭', G: 'Ga', M: 'Ma', m: 'Ma♯', P: 'Pa', d: 'Dha♭', D: 'Dha', n: 'Ni♭', N: 'Ni' };
  const FULL = { S: 'Sa', r: 'Re komal', R: 'Re', g: 'Ga komal', G: 'Ga', M: 'Ma', m: 'Ma tivra', P: 'Pa', d: 'Dha komal', D: 'Dha', n: 'Ni komal', N: 'Ni' };
  const WEST = { S: 'Do', r: 'Re♭', R: 'Re', g: 'Mi♭', G: 'Mi', M: 'Fa', m: 'Fa♯', P: 'Sol', d: 'La♭', D: 'La', n: 'Si♭', N: 'Si' };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function parse(t) { const k = t[0]; let o = 0; for (const c of t.slice(1)) { if (c === "'") o++; else if (c === ',') o--; } return { k, o, midi: SA + SW[k] + 12 * o }; }
  const mark = (o) => (o > 0 ? (o === 1 ? '′' : '″') : o < 0 ? ',' : '');
  const lab = (t) => { const p = parse(t); return BASE_NAME[p.k] + mark(p.o); };
  const west = (t) => { const p = parse(t); return WEST[p.k] + mark(p.o); };
  const nameOfMidi = (m) => BASE_NAME[KEYS[(((m - SA) % 12) + 12) % 12]];
  const f1 = (x) => x.toFixed(1).replace('.', ',');

  const RAGAS = {
    bilawal: {
      name: 'Bilawal', scale: ['S', 'R', 'G', 'M', 'P', 'D', 'N'],
      aroha: ['S', 'R', 'G', 'M', 'P', 'D', 'N', "S'"], avaroha: ["S'", 'N', 'D', 'P', 'M', 'G', 'R', 'S'],
      vadi: 'D', samvadi: 'G',
      desc: 'Toate notele sunt naturale (shuddha): Sa Re Ga Ma Pa Dha Ni. Cu Sa = Do este exact gama Do major. Ca vadi (nota cea mai importantă) se citează de obicei Dha, iar ca samvadi Ga; sursele pot diferi.',
      phrases: [['Urcare scurtă', 'S R G M P'], ['Zigzag', 'S R G R S'], ['Treapta Ga–Pa', 'G M P M G'], ['Spre octavă', "P D N S'"], ['Coborâre', "S' N D P M G R S"]],
    },
    yaman: {
      name: 'Yaman', scale: ['S', 'R', 'G', 'm', 'P', 'D', 'N'],
      aroha: ['N,', 'R', 'G', 'm', 'P', 'D', 'N', "S'"], avaroha: ["S'", 'N', 'D', 'P', 'm', 'G', 'R', 'S'],
      vadi: 'G', samvadi: 'N',
      desc: 'Ca Bilawal, dar cu Ma tivra (Fa♯) în loc de Ma natural; restul notelor sunt naturale. Urcarea începe în mod obișnuit de la Ni din octava joasă. Vadi se citează de obicei Ga și samvadi Ni. Tradițional se asociază cu începutul serii.',
      phrases: [['Început de la Ni jos', 'N, R G'], ['Ma tivra', 'G m P m G'], ['Treaptă', 'R G m P'], ['Spre Dha', 'm P D P'], ['Coborâre', "S' N D P m G R S"]],
    },
    bhairav: {
      name: 'Bhairav', scale: ['S', 'r', 'G', 'M', 'P', 'd', 'N'],
      aroha: ['S', 'r', 'G', 'M', 'P', 'd', 'N', "S'"], avaroha: ["S'", 'N', 'd', 'P', 'M', 'G', 'r', 'S'],
      vadi: 'd', samvadi: 'r',
      desc: 'Re komal (Re♭) și Dha komal (La♭); restul sunt naturale: Sa Re♭ Ga Ma Pa Dha♭ Ni. Cu Sa = Do înseamnă Do Re♭ Mi Fa Sol La♭ Si. Vadi se citează de obicei Dha komal și samvadi Re komal. Tradițional se asociază cu dimineața devreme.',
      phrases: [['Urcare', 'S r G M P'], ['Cu Re komal', 'S r G r S'], ['Spre Dha komal', 'G M P d P'], ['Coborâre', "S' N d P M G r S"]],
    },
  };
  const RAGA_KEYS = ['bilawal', 'yaman', 'bhairav'];
  const phraseToks = (s) => s.split(' ');

  /* ---------- sunet ---------- */
  let sympOn = true;
  const PART = [1, 0.75, 0.6, 0.5, 0.38, 0.3, 0.22, 0.16, 0.12, 0.08];
  const tarabMidis = (scale) => scale.map((k) => SA + 12 + SW[k]);
  const tarabListeners = [];
  function extras(m, when, scale, vel) {
    const t = when || A.now(), v = vel == null ? 1 : vel;
    A.noise({ when: t, filter: 'bandpass', freq: 4300, q: 1.6, dur: 0.12, gain: 0.07 * v });
    if (!sympOn) return;
    const sc = scale || RAGAS.bilawal.scale;
    tarabMidis(sc).forEach((tm, i) => {
      const same = (((tm - m) % 12) + 12) % 12 === 0, fifth = (((tm - m) % 12) + 12) % 12 === 7;
      const k = same ? 1 : fifth ? 0.28 : 0;
      if (!k) return;
      A.pluck(hz(tm), { when: t + 0.04, dur: 3.2, gain: 0.1 * k * v, bright: 0.25 });
      A.pluck(hz(tm) * 2, { when: t + 0.05, dur: 4, gain: 0.025 * k * v, bright: 0.9 });
      tarabListeners.forEach((fn) => fn(i, Math.max(0, (t - A.now()) * 1000), k));
    });
  }
  function swara(m, o) {
    o = o || {}; const t = o.when || 0;
    const hnd = A.pluck(hz(m), { when: t, gain: o.gain == null ? 0.5 : o.gain, bright: 0.9, dur: o.dur || 2.6 });
    extras(m, t || A.now(), o.scale, o.vel);
    return hnd;
  }
  // meend: glissando pe o coardă (sintetizat cu glide); începe la `when`, durează `dur` secunde
  function meendPlay(m0, m1, dur, when, scale) {
    const f0 = hz(m0); let tone = null, iv = 0; const timers = [];
    timers.push(setTimeout(() => {
      tone = A.tone(f0, { partials: PART, dur: null, gain: 0.22, attack: 0.008, decay: 1.5, sustain: 0.45, release: 0.2, cutoff: 5200 });
      extras(m0, A.now(), scale);
      const t0 = performance.now();
      iv = setInterval(() => {
        const p = Math.min(1, (performance.now() - t0) / (dur * 1000)), e = p < 0.3 ? 0 : Math.min(1, (p - 0.3) / 0.5);
        tone.setFreq(f0 * Math.pow(2, ((m1 - m0) * e) / 12), 0.03);
        if (p >= 1) clearInterval(iv);
      }, 30);
      timers.push(setTimeout(() => tone && tone.stop(), dur * 1000 * 1.15));
    }, Math.max(0, ((when || A.now()) - A.now()) * 1000)));
    return { stop() { timers.forEach(clearTimeout); clearInterval(iv); if (tone) tone.stop(); } };
  }
  function playTokens(toks, bpm, o) {
    o = o || {}; const spb = 60 / bpm, t0 = A.now() + 0.1, hs = [], timers = [];
    toks.forEach((tk, i) => {
      const t = t0 + i * spb * (o.gap || 1);
      const p = parse(tk); hs.push(swara(p.midi, { when: t, scale: o.scale }));
      timers.push(setTimeout(() => o.onNote && o.onNote(i, tk), Math.max(0, (t - A.now()) * 1000)));
    });
    timers.push(setTimeout(() => o.onEnd && o.onEnd(), Math.max(0, (toks.length * spb * (o.gap || 1)) * 1000 + 300)));
    const stop = () => { timers.forEach(clearTimeout); hs.forEach((x) => x.stop()); };
    S.onLeave(stop); return stop;
  }
  function seqParse(str, beats) { return str.split(/\s+/).map((t) => [t, beats || 1]); }

  /* ---------- tanpura (Pa–Sa–Sa–Sa) ---------- */
  function tanpura(btn) {
    let iv = 0, i = 0;
    const pat = [SA - 5, SA, SA, SA - 12];
    const off = () => { clearInterval(iv); iv = 0; btn.setAttribute('aria-pressed', 'false'); btn.textContent = 'Tanpura (drone)'; };
    btn.addEventListener('click', () => {
      if (iv) { off(); return; }
      A.ctx(); btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Oprește tanpura';
      const go = () => { A.pluck(hz(pat[i % 4]), { dur: 4.5, gain: 0.2, bright: 0.45 }); i++; };
      go(); iv = setInterval(go, 950); S.onLeave(off);
    });
  }

  /* ---------- SVG helper ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  const isTyping = (e) => /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '');

  /* ---------- grif cu 20 de taste (pardas) ---------- */
  function buildBoard(host, o) {
    o = o || {};
    const N = o.frets || 20, FIRST = o.first == null ? -3 : o.first, KEYMAP = o.keys ? 'asdfghjkl' : '';
    let rk = o.raga || 'bilawal', geo = null, down = null;
    const read = h('div.sitar-read', 'Atinge o tastă ca să cânți. Trage în sus după atac pentru meend.');
    const wrap = h('div.scroll-x');
    host.append(wrap, read);
    const midiOf = (scale, deg) => { const oc = Math.floor(deg / 7), ix = ((deg % 7) + 7) % 7; return SA + 12 * oc + SW[scale[ix]]; };
    const tokOf = (scale, deg) => { const oc = Math.floor(deg / 7), ix = ((deg % 7) + 7) % 7; return scale[ix] + (oc > 0 ? "'".repeat(oc) : oc < 0 ? ','.repeat(-oc) : ''); };
    const api = { el: wrap, tokens: [], setRaga, press: null };
    const markers = [];
    function render() {
      const R = RAGAS[rk], scale = R.scale; wrap.replaceChildren(); markers.length = 0;
      const xs = []; let x = 34, ws = [];
      for (let i = 0; i < N; i++) { const w = Math.max(32, 62 - 1.6 * i); ws.push(w); xs.push(x); x += w; }
      const W = Math.round(x + 24), H = 232, MY = 102;
      const svg = sv('svg', { class: 'sitar-board', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': 'Grif de sitar cu ' + N + ' taste, raga ' + R.name });
      sv('rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#1d2b28' }, svg);
      sv('rect', { x: 10, y: 48, width: W - 20, height: 112, rx: 6, fill: '#2d2218' }, svg);
      const toks = [], mid = [];
      for (let i = 0; i < N; i++) {
        const deg = FIRST + i, tk = tokOf(scale, deg), mm = midiOf(scale, deg); toks.push(tk); mid.push(mm);
        const isSa = tk[0] === 'S';
        sv('line', { x1: xs[i], x2: xs[i], y1: 54, y2: 154, stroke: isSa ? '#ffd27d' : '#c58a2a', 'stroke-width': isSa ? 5 : 3.2, 'stroke-linecap': 'round' }, svg);
        const t1 = sv('text', { x: xs[i], y: 28, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': isSa ? 800 : 600, fill: isSa ? '#ffd27d' : '#e9efe9' }, svg); t1.textContent = lab(tk);
        const t2 = sv('text', { x: xs[i], y: 42, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#9db0aa' }, svg); t2.textContent = west(tk);
        if (KEYMAP && i >= 3 && i - 3 < KEYMAP.length) { const k = sv('text', { x: xs[i], y: 172, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#6fd3a0' }, svg); k.textContent = KEYMAP[i - 3].toUpperCase(); }
        markers[i] = sv('circle', { cx: xs[i], cy: MY, r: 8, fill: '#e0a443', opacity: 0 }, svg);
      }
      [70, 86, 118, 134].forEach((y, k) => sv('line', { x1: 20, x2: W - 20, y1: y, y2: y, stroke: '#7d8f89', 'stroke-width': k < 2 ? 1 : 1.4, opacity: 0.8 }, svg));
      const main = sv('line', { x1: 20, x2: W - 20, y1: MY, y2: MY, stroke: '#e9efe9', 'stroke-width': 2.6 }, svg);
      const bent = sv('path', { d: '', fill: 'none', stroke: '#ffe9b5', 'stroke-width': 2.6, opacity: 0 }, svg);
      const cap = sv('text', { x: 14, y: 198, 'font-size': 10.5, fill: '#9db0aa' }, svg); cap.textContent = 'coarde simpatice (tarab) – se aprind când rezonează';
      const tar = tarabMidis(scale).map((tm, i) => sv('line', { x1: 20, x2: W - 20, y1: 206 + i * 3.4, y2: 206 + i * 3.4, stroke: '#6b7f78', 'stroke-width': 1.2 }, svg));
      tarabListeners.length = 0;
      tarabListeners.push((i, delay, k) => setTimeout(() => { if (!tar[i] || !tar[i].isConnected) return; tar[i].setAttribute('stroke', '#ffd27d'); tar[i].setAttribute('stroke-width', 2); setTimeout(() => { tar[i].setAttribute('stroke', '#6b7f78'); tar[i].setAttribute('stroke-width', 1.2); }, 600 + k * 500); }, delay));
      geo = { svg, xs, W, mid, toks, main, bent, MY, scale };
      api.tokens = toks; api.mids = mid;
      svg.addEventListener('pointerdown', onDown); svg.addEventListener('pointermove', onMove);
      svg.addEventListener('pointerup', onUp); svg.addEventListener('pointercancel', onUp);
      wrap.append(svg);
    }
    function nearest(clientX) {
      const r = geo.svg.getBoundingClientRect(), x = ((clientX - r.left) * geo.W) / r.width; let b = 0, bd = 1e9;
      geo.xs.forEach((v, i) => { const d = Math.abs(v - x); if (d < bd) { bd = d; b = i; } }); return b;
    }
    function strike(i, vel) {
      const m = geo.mid[i]; markers[i].setAttribute('opacity', 1);
      const hnd = swara(m, { scale: geo.scale, gain: 0.5 * (vel || 1) });
      read.textContent = lab(geo.toks[i]) + ' (' + west(geo.toks[i]) + ')';
      if (o.onNote) o.onNote(geo.toks[i], i);
      return hnd;
    }
    function onDown(e) {
      if (down) return; const i = nearest(e.clientX);
      down = { i, y0: e.clientY, pl: strike(i), tone: null, bend: 0, id: e.pointerId };
      try { geo.svg.setPointerCapture(e.pointerId); } catch (x) {}
    }
    function onMove(e) {
      if (!down || e.pointerId !== down.id) return;
      const dy = Math.max(0, down.y0 - e.clientY);
      if (!down.tone && dy > 7) {
        down.pl.stop();
        down.tone = A.tone(hz(geo.mid[down.i]), { partials: PART, dur: null, gain: 0.22, attack: 0.01, decay: 2.5, sustain: 0.4, release: 0.3, cutoff: 5200 });
        S.onLeave(() => down && down.tone && down.tone.stop());
      }
      if (down.tone) {
        const c = Math.min(dy, 64); down.bend = c / 16;
        down.tone.setFreq(hz(geo.mid[down.i]) * Math.pow(2, down.bend / 12), 0.04);
        const x = geo.xs[down.i];
        geo.bent.setAttribute('d', 'M20 ' + geo.MY + ' L' + x + ' ' + (geo.MY - c * 0.55) + ' L' + (geo.W - 20) + ' ' + geo.MY); geo.bent.setAttribute('opacity', 1); geo.main.setAttribute('opacity', 0.3);
        read.textContent = 'Meend: ' + lab(geo.toks[down.i]) + ' → ' + nameOfMidi(Math.round(geo.mid[down.i] + down.bend)) + ' (+' + f1(down.bend) + ' semitonuri)';
      }
    }
    function onUp(e) {
      if (!down || e.pointerId !== down.id) return;
      markers[down.i].setAttribute('opacity', 0);
      if (down.tone) down.tone.stop();
      geo.bent.setAttribute('opacity', 0); geo.main.setAttribute('opacity', 1); down = null;
    }
    function setRaga(k) { rk = k; render(); }
    api.flash = (i, on) => markers[i] && markers[i].setAttribute('opacity', on ? 1 : 0);
    api.strike = (i) => { strike(i); setTimeout(() => api.flash(i, false), 280); };
    api.indexOf = (tk) => { const m = parse(tk).midi; return api.mids.indexOf(m); };
    api.raga = () => rk;
    if (KEYMAP) {
      const kd = (e) => { if (e.repeat || isTyping(e) || e.ctrlKey || e.metaKey || e.altKey) return; const ix = KEYMAP.indexOf(e.key.toLowerCase()); if (ix < 0 || !geo) return; A.ctx(); api.strike(ix + 3); };
      window.addEventListener('keydown', kd); S.onLeave(() => window.removeEventListener('keydown', kd));
    }
    S.onLeave(() => { tarabListeners.length = 0; });
    render();
    return api;
  }

  /* ---------- plăcuță de meend (tragere verticală) ---------- */
  function meendPad(host, o) {
    const pad = h('div.sitar-pad', { 'aria-label': 'Zonă de meend: apasă și trage în sus' }, h('div.l0'), h('div.l1'), h('div.hint', o.hint || 'Apasă și ține, apoi trage în sus încet pentru meend'));
    const read = h('div.sitar-read', ' ');
    host.append(pad, read);
    const PX = 16, l0 = pad.querySelector('.l0'), l1 = pad.querySelector('.l1'), hint = pad.querySelector('.hint');
    let st = null;
    const stopAll = () => { if (st && st.tone) st.tone.stop(); st = null; };
    pad.addEventListener('pointerdown', (e) => {
      if (st) return; const m = o.start(); A.ctx();
      const r = pad.getBoundingClientRect(), y0 = e.clientY - r.top;
      st = { m, y0: e.clientY, bend: 0, id: e.pointerId, tone: A.tone(hz(m), { partials: PART, dur: null, gain: 0.22, attack: 0.01, decay: 2.5, sustain: 0.5, release: 0.25, cutoff: 5200 }) };
      extras(m, A.now(), RAGAS.bilawal.scale, 0.6);
      try { pad.setPointerCapture(e.pointerId); } catch (x) {}
      l0.style.display = l1.style.display = 'block'; l0.style.top = y0 + 'px'; l1.style.top = y0 + 'px'; hint.style.display = 'none';
      st.top = y0; read.textContent = nameOfMidi(m) + ' (+0,0 semitonuri)';
      S.onLeave(stopAll);
    });
    pad.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.id) return;
      const dy = Math.max(0, Math.min(PX * 4, st.y0 - e.clientY)); st.bend = dy / PX; st.tone.setFreq(hz(st.m) * Math.pow(2, st.bend / 12), 0.04);
      l1.style.top = (st.top - dy) + 'px'; read.textContent = nameOfMidi(st.m) + ' → ' + nameOfMidi(Math.round(st.m + st.bend)) + ' (+' + f1(st.bend) + ' semitonuri)';
    });
    const up = (e) => {
      if (!st || e.pointerId !== st.id) return; const b = st.bend; stopAll();
      l0.style.display = l1.style.display = 'none'; hint.style.display = 'flex'; if (o.onRelease) o.onRelease(b, read);
    };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    return { pad, read };
  }

  /* ---------- Teental ---------- */
  const THEKA = ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Tin', 'Tin', 'Ta', 'Ta', 'Dhin', 'Dhin', 'Dha'];
  const MARKS = { 0: 'sam', 4: 'tali', 8: 'khali', 12: 'tali' };
  const isClap = (s) => s === 0 || s === 4 || s === 12;
  function bolSound(b, t, g) {
    const low = b === 'Dha' || b === 'Dhin';
    if (low) { A.tone(98, { when: t, dur: 0.22, gain: 0.2 * g, type: 'triangle', release: 0.15, glideFrom: 140 }); A.noise({ when: t, dur: 0.05, filter: 'lowpass', freq: 600, gain: 0.12 * g }); if (b === 'Dhin') A.tone(392, { when: t, dur: 0.1, gain: 0.05 * g, release: 0.1 }); }
    else { A.tone(520, { when: t, dur: 0.07, gain: 0.1 * g, type: 'triangle', release: 0.06 }); A.noise({ when: t, dur: 0.04, filter: 'bandpass', freq: 2600, gain: 0.06 * g }); }
  }
  function clapSound(step, t) {
    if (isClap(step)) A.noise({ when: t, dur: 0.09, filter: 'bandpass', freq: 1700, q: 0.8, gain: 0.4 });
    else if (step === 8) A.noise({ when: t, dur: 0.22, filter: 'highpass', freq: 3200, gain: 0.07 });
  }
  function buildCells(host, o) {
    const grid = h('div.sitar-cells'), cells = [];
    for (let i = 0; i < 16; i++) {
      const c = h('div.sitar-cell' + (i === 0 ? '.sam' : '') + (i === 8 ? '.khali' : ''), h('i', MARKS[i] || ' '), h('span.num', String(i + 1)), o && o.bols === false ? null : h('small', THEKA[i]));
      cells.push(c); grid.append(c);
    }
    host.append(grid);
    return { set(step) { cells.forEach((c, i) => c.classList.toggle('on', i === step)); } };
  }
  function buildTala(host, o) {
    o = o || {};
    const stage = h('div.stage'); host.append(stage);
    const cells = buildCells(stage), hand = h('div.sitar-hand', 'Pornește'), what = h('div.sitar-read', 'Teental: 16 bătăi = 4 + 4 + 4 + 4. Sam pe 1, tali pe 5 și 13, khali pe 9.');
    let thekaOn = true, clapOn = true;
    const m = S.metronome({
      bpm: o.bpm || 70, steps: 16, click: false,
      onSchedule(step, t) { if (clapOn) clapSound(step, t); if (thekaOn) bolSound(THEKA[step], t, step === 0 ? 1.2 : 0.9); },
      onStep(step) {
        cells.set(step);
        const c = isClap(step), w = step === 8;
        hand.className = 'sitar-hand' + (c ? ' clap' : w ? ' wave' : ''); hand.textContent = c ? (step === 0 ? 'SAM · CLAP' : 'CLAP') : w ? 'KHALI · UNDĂ' : '·';
        what.textContent = 'Bătaia ' + (step + 1) + ': ' + THEKA[step] + (step === 0 ? ' (sam, clap)' : c ? ' (tali, clap)' : w ? ' (khali, mișcare de undă cu palma, fără sunet)' : '');
      },
      onStop() { cells.set(-1); hand.className = 'sitar-hand'; hand.textContent = 'Pornește'; go.textContent = 'Pornește tala'; go.setAttribute('aria-pressed', 'false'); },
    });
    const go = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (m.toggle()) { go.textContent = 'Oprește'; go.setAttribute('aria-pressed', 'true'); } } }, 'Pornește tala');
    const lab1 = h('span.num', m.bpm + ' BPM');
    const rg = h('input', { type: 'range', min: 40, max: 180, value: m.bpm, 'aria-label': 'Tempo', style: { minHeight: '40px', flex: '1 1 160px' }, oninput: () => { m.bpm = +rg.value; lab1.textContent = m.bpm + ' BPM'; } });
    const chk = (txt, init, fn) => h('label.row.small', { style: { gap: '6px' } }, h('input', { type: 'checkbox', checked: init, onchange: (e) => fn(e.target.checked) }), txt);
    stage.append(h('div.row', { style: { alignItems: 'center', gap: '16px' } }, hand, h('div.col', { style: { flex: '1 1 220px', minWidth: 0 } }, what,
      h('div.row', go, rg, lab1), h('div.row', chk('Theka (silabe tabla)', true, (v) => (thekaOn = v)), chk('Clap / undă', true, (v) => (clapOn = v))))));
    S.onLeave(m.stop);
    return m;
  }

  /* ---------- player de piese ---------- */
  function songPlayer(song, host) {
    const toks = h('div.sitar-toks'), spans = song.items.map(([t, b, bend]) => { const r = t === '-'; const s = h('span' + (r ? '.r' : ''), r ? '–' : lab(t) + (bend ? '⤴' : '')); toks.append(s); return s; });
    let stop = null, tala = song.tala;
    const btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Ascultă');
    const bpmL = h('span.num', song.bpm + ' BPM'), rg = h('input', { type: 'range', min: 30, max: 120, value: song.bpm, 'aria-label': 'Tempo', style: { minHeight: '40px', flex: '1 1 140px', maxWidth: '260px' }, oninput: () => (bpmL.textContent = rg.value + ' BPM') });
    const withTala = song.tala ? h('label.row.small', { style: { gap: '6px' } }, h('input', { type: 'checkbox', checked: true, onchange: (e) => (tala = e.target.checked) }), 'Cu clic de tala (Teental)') : null;
    function end() { stop = null; btn.textContent = 'Ascultă'; spans.forEach((s) => s.classList.remove('on')); }
    function toggle() {
      if (stop) { stop(); end(); return; }
      A.ctx(); const bpm = +rg.value, spb = 60 / bpm, t0 = A.now() + 0.12, hs = [], tm = []; let b = 0;
      song.items.forEach(([tk, beats, bend], i) => {
        const t = t0 + b * spb;
        if (tk !== '-') { const m = parse(tk).midi; if (bend) hs.push(meendPlay(m, m + bend, beats * spb * 0.9, t, RAGAS[song.raga].scale)); else hs.push(swara(m, { when: t, scale: RAGAS[song.raga].scale })); }
        tm.push(setTimeout(() => spans.forEach((s, k) => s.classList.toggle('on', k === i)), Math.max(0, (t - A.now()) * 1000)));
        b += beats;
      });
      if (tala && song.tala) for (let k = 0; k < Math.ceil(b); k++) { const st = k % 16, t = t0 + k * spb; clapSound(st, t); }
      tm.push(setTimeout(() => end(), (t0 + b * spb - A.now()) * 1000 + 500));
      stop = () => { tm.forEach(clearTimeout); hs.forEach((x) => x.stop()); }; S.onLeave(() => { if (stop) { stop(); end(); } });
      btn.textContent = 'Oprește';
    }
    return h('div.sitar-song', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', song.title), h('span.chip', 'Raga ' + RAGAS[song.raga].name)),
      h('p.small.muted', song.note), toks, h('div.row', btn, rg, bpmL, withTala));
  }
  const SONGS = [
    { title: 'Alap scurt în Bilawal', raga: 'bilawal', bpm: 48, tala: false, note: 'Exercițiu original, fără ritm fix: fiecare notă se ține cât simți. Durate aproximative în „bătăi” lente. Etichetat ca exercițiu, nu piesă tradițională.',
      items: [['S', 3], ['R', 1.5], ['S', 3], ['G', 2], ['R', 1.5], ['S', 3], ['N,', 1.5], ['S', 3], ['R', 1.5], ['G', 3], ['R', 1.5], ['S', 4]] },
    { title: 'Gat simplu în Bilawal (Teental)', raga: 'bilawal', bpm: 66, tala: true, note: 'Exercițiu original, 2 cicluri de 16 bătăi + Sa final pe sam. Câte o notă pe bătaie; „–” este pauză. Pornește cu clic de tala ca să simți sam-ul.',
      items: seqParse('S R G M P M G R G M P D P M G -').concat(seqParse("P D N S' N D P M G M R G R S S -"), [['S', 4]]) },
    { title: 'Alap scurt în Yaman, cu meend', raga: 'yaman', bpm: 48, tala: false, note: 'Exercițiu original. Ga cu meend spre Ma tivra (⤴ = glissando de două semitonuri).',
      items: [['N,', 3], ['R', 1.5], ['G', 2, 2], ['m', 2], ['G', 1.5], ['R', 1.5], ['N,', 2], ['S', 4]] },
    { title: 'Gat simplu în Yaman (Teental)', raga: 'yaman', bpm: 66, tala: true, note: 'Exercițiu original, 2 cicluri de 16 bătăi + Sa final. Atenție la Ma tivra (Fa♯).',
      items: seqParse('N, R G R G m P m G R G m P m G R').concat(seqParse("m P D P N D P m G m R G R N, S -"), [['S', 4]]) },
  ];

  /* ---------- lecții: demonstrații ---------- */
  function demoParts(el) {
    const info = {
      tumba: ['Tumba', 'Rezonatorul mare, de obicei o tărtăcuță (dovleac uscat), care amplifică sunetul.'],
      danda: ['Danda (gâtul)', 'Gâtul lung și gol pe dinăuntru, pe care sunt prinse tastele.'],
      pardas: ['Pardas (tastele)', 'Taste mobile și curbate, din metal, legate de gât cu ață; se mută ca să se potrivească raga.'],
      jawari: ['Jawari (podețul)', 'Podul coardelor, cu suprafața ușor curbată; face coardele să „bâzâie” ușor, sunetul caracteristic.'],
      tarab: ['Tarab (coarde simpatice)', 'Coarde care nu se ciupesc: stau sub taste și vibrează de la sine când se cântă note înrudite.'],
      chikari: ['Chikari', 'Câteva coarde laterale (de obicei acordate la Sa și Pa), ciupite cu degetul mic al mâinii drepte pentru ritm și ca drone.'],
      mizrab: ['Mizrab', 'Plectrul de sârmă purtat pe arătătorul mâinii drepte. Nu e desenat aici.'],
    };
    const svg = sv('svg', { viewBox: '0 0 600 150', width: '100%', role: 'img', 'aria-label': 'Schemă simplificată de sitar' }); svg.style.maxWidth = '720px';
    const parts = {};
    parts.danda = sv('rect', { x: 20, y: 56, width: 410, height: 40, rx: 4, fill: '#6b4a2a', stroke: '#33443f', 'stroke-width': 3 }, svg);
    parts.pardas = sv('g', {}, svg); [60, 105, 145, 180, 212, 240, 265, 288, 308, 327, 344, 360, 375, 389, 402].forEach((x) => sv('line', { x1: x, x2: x, y1: 54, y2: 98, stroke: '#c58a2a', 'stroke-width': 3 }, parts.pardas));
    parts.tumba = sv('ellipse', { cx: 505, cy: 75, rx: 82, ry: 62, fill: '#8a5a2b', stroke: '#33443f', 'stroke-width': 3 }, svg);
    parts.jawari = sv('rect', { x: 437, y: 58, width: 8, height: 36, fill: '#e9efe9', stroke: '#33443f' }, svg);
    parts.chikari = sv('g', {}, svg); [64, 69].forEach((y) => sv('line', { x1: 20, x2: 440, y1: y - 6, y2: y - 6, stroke: '#d9e2dd', 'stroke-width': 1.5 }, parts.chikari));
    sv('line', { x1: 20, x2: 440, y1: 76, y2: 76, stroke: '#e9efe9', 'stroke-width': 2.2 }, svg); sv('line', { x1: 20, x2: 440, y1: 84, y2: 84, stroke: '#e9efe9', 'stroke-width': 1.6 }, svg);
    parts.tarab = sv('g', {}, svg); [0, 1, 2, 3, 4].forEach((i) => sv('line', { x1: 20, x2: 440, y1: 102 + i * 4, y2: 102 + i * 4, stroke: '#9db0aa', 'stroke-width': 1 }, parts.tarab));
    parts.mizrab = sv('circle', { cx: 330, cy: 20, r: 0 }, svg);
    const cap = h('div.small.muted', 'Schemă foarte simplificată (numărul de taste și de coarde diferă de la un sitar la altul).');
    const out = h('div.note', 'Alege o parte ca s-o vezi evidențiată.');
    const btns = h('div.sitar-btns');
    Object.keys(info).forEach((k) => btns.append(h('button.btn', { type: 'button', onclick: () => {
      Object.keys(parts).forEach((p) => { const e = parts[p]; if (e.tagName === 'g') [...e.children].forEach((c) => c.setAttribute('opacity', p === k ? 1 : 0.5)); else e.setAttribute('opacity', p === k ? 1 : 0.6); });
      [...btns.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); out.innerHTML = '<b>' + info[k][0] + '.</b> ' + info[k][1];
    }, 'data-k': k, 'aria-pressed': 'false' }, info[k][0])));
    el.append(h('div.stage', svg, cap), btns, out);
  }
  function demoPosture(el) {
    const steps = ['Șezi pe podea, picioarele încrucișate, spatele drept dar fără încordare.', 'Tumba se sprijină în mod obișnuit de talpa piciorului stâng; gâtul urcă oblic spre umărul stâng.', 'Mâna dreaptă: arătătorul cu mizrab ajunge la coardă aproape de capătul tastelor; încheietura moale.', 'Mâna stângă: degetele (arătător și mijlociu, în mod obișnuit) apasă coarda pe taste, lângă bară; degetul mare susține gâtul.', 'Umeri relaxați, respirație liniștită. Dacă te doare, oprește-te și cere sfatul profesorului.'];
    const list = h('ol'); const done = steps.map((s, i) => { const cb = h('input', { type: 'checkbox', id: 'sitar-pos' + i, style: { marginRight: '8px' }, onchange: upd }); list.append(h('li', { style: { listStyle: 'none', marginBottom: '8px' } }, h('label', { for: 'sitar-pos' + i }, cb, s))); return cb; });
    const out = h('div.sitar-read'); function upd() { const n = done.filter((c) => c.checked).length; out.textContent = n === steps.length ? 'Poziție verificată. Poziția exactă diferă puțin de la școală la școală, așa că tratează-o ca punct de plecare.' : n + ' din ' + steps.length + ' pași bifați.'; } upd();
    el.append(h('div.card', list, out));
  }
  function demoDaRa(el) {
    const read = h('div.sitar-read', 'Alternează Da și Ra.'); let n = 0, tm = 0;
    const hit = (d) => { A.ctx(); const m = SA; A.pluck(hz(m), { gain: d ? 0.55 : 0.34, bright: d ? 0.95 : 0.8, dur: 1.8 }); A.noise({ filter: 'bandpass', freq: 4300, q: 1.6, dur: 0.1, gain: d ? 0.08 : 0.05 }); read.textContent = d ? 'Da: mizrab spre interior (în jos, spre palmă). Mai apăsat.' : 'Ra: mizrab spre exterior (în sus). Puțin mai ușor.'; };
    const mkBtn = (txt, d) => h('button.btn.primary', { type: 'button', style: { minHeight: '64px', minWidth: '120px', fontSize: '1.2rem' }, onclick: () => hit(d) }, txt);
    const seq = h('div.sitar-toks'); const sp = ['Da', 'Ra', 'Da', 'Ra', 'Da', 'Ra', 'Da', 'Ra'].map((x) => { const s = h('span', x); seq.append(s); return s; });
    const bpm = h('input', { type: 'range', min: 40, max: 140, value: 70, 'aria-label': 'Tempo', style: { minHeight: '40px' } }); const bl = h('span.num', '70 BPM'); bpm.oninput = () => (bl.textContent = bpm.value + ' BPM');
    const auto = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (tm) { stop(); return; } A.ctx(); auto.setAttribute('aria-pressed', 'true'); auto.textContent = 'Oprește'; n = 0; const step = () => { hit(n % 2 === 0); sp.forEach((s, i) => s.classList.toggle('on', i === n % 8)); n++; tm = setTimeout(step, 60000 / +bpm.value / 2); }; step(); S.onLeave(stop); } }, 'Redă Da Ra Da Ra');
    function stop() { clearTimeout(tm); tm = 0; auto.setAttribute('aria-pressed', 'false'); auto.textContent = 'Redă Da Ra Da Ra'; sp.forEach((s) => s.classList.remove('on')); }
    el.append(h('div.stage', h('div.row', mkBtn('Da', true), mkBtn('Ra', false)), seq, h('div.row', auto, bpm, bl), read));
  }
  function demoTuning(el) {
    const sa = hz(SA), pa = hz(SA + 7);
    const play = (m, t) => swara(m, { when: t || 0 });
    const seqB = h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); const t = A.now() + 0.05; swara(SA, { when: t }); swara(SA + 7, { when: t + 1.1 }); swara(SA + 12, { when: t + 2.2 }); } }, 'Ascultă Sa – Pa – Sa′');
    const row = h('div.sitar-btns', h('button.btn', { type: 'button', onclick: () => play(SA) }, 'Sa (' + Math.round(sa) + ' Hz)'), h('button.btn', { type: 'button', onclick: () => play(SA + 7) }, 'Pa (' + Math.round(pa) + ' Hz)'), h('button.btn', { type: 'button', onclick: () => play(SA + 12) }, 'Sa′ (' + Math.round(sa * 2) + ' Hz)'), seqB);
    // bătăi
    let t1 = null, t2 = null; const cents = h('input', { type: 'range', min: -40, max: 40, value: 18, 'aria-label': 'Dezacord în cenți', style: { width: '100%', minHeight: '40px' } });
    const info = h('div.sitar-read');
    const fT = () => pa * Math.pow(2, +cents.value / 1200);
    const upd = () => { const d = Math.abs(fT() - pa); info.textContent = 'Dezacord ' + cents.value + ' cenți, adică ~' + f1(d) + ' bătăi pe secundă. ' + (Math.abs(+cents.value) < 2 ? 'Aproape unison: sunetul e stabil, fără pulsații.' : 'Aud pulsații: coarda nu e acordată.'); if (t2) t2.setFreq(fT(), 0.02); };
    cents.oninput = upd;
    const bb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (t1) { off(); return; } A.ctx(); bb.setAttribute('aria-pressed', 'true'); bb.textContent = 'Oprește'; t1 = A.tone(pa, { dur: null, gain: 0.14, type: 'triangle' }); t2 = A.tone(fT(), { dur: null, gain: 0.14, type: 'triangle' }); S.onLeave(off); } }, 'Pornește două Pa deodată');
    function off() { if (t1) t1.stop(); if (t2) t2.stop(); t1 = t2 = null; bb.setAttribute('aria-pressed', 'false'); bb.textContent = 'Pornește două Pa deodată'; } upd();
    el.append(h('div.stage', row), h('div.card', h('h3', 'Antrenează urechea: pulsațiile'), h('p.small.muted', 'Două sunete aproape egale „pulsează”. Când pulsațiile dispar, coarda e acordată. Mută cursorul spre 0.'), bb, cents, info));
  }
  function demoSwaras(el) {
    const out = h('div.sitar-read', 'Atinge o swara.');
    const ks = ['S', 'R', 'G', 'M', 'P', 'D', 'N', "S'"];
    const grid = h('div.sitar-sw'); ks.forEach((k) => grid.append(h('button.btn', { type: 'button', onclick: () => { A.ctx(); swara(parse(k).midi); out.textContent = FULL[k[0]] + (k.length > 1 ? ' (octava următoare)' : '') + ' = ' + west(k); } }, lab(k), h('small', west(k)))));
    const seqB = h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); playTokens(ks, 80); } }, 'Ascultă Sa–Ni–Sa′');
    el.append(h('div.stage', grid, h('div.row', seqB), out));
  }
  function demoBoardScale(el) {
    const stage = h('div.stage'); el.append(stage);
    const b = buildBoard(stage, { raga: 'bilawal', keys: false });
    const row = h('div.sitar-btns', h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); const a = RAGAS.bilawal.aroha; a.forEach((tk, i) => setTimeout(() => { const ix = b.indexOf(tk); if (ix >= 0) b.strike(ix); }, i * 520)); } }, 'Arată urcarea pe taste'),
      h('button.btn', { type: 'button', onclick: () => { A.ctx(); RAGAS.bilawal.avaroha.forEach((tk, i) => setTimeout(() => { const ix = b.indexOf(tk); if (ix >= 0) b.strike(ix); }, i * 520)); } }, 'Arată coborârea'));
    stage.append(row);
  }
  function demoMeend(el) {
    const stage = h('div.stage'); el.append(stage);
    const sel = h('select.input', { 'aria-label': 'Nota de start' }); [['G', 'Ga (Mi)'], ['R', 'Re'], ['P', 'Pa (Sol)'], ['D', 'Dha (La)']].forEach(([k, t]) => sel.append(h('option', { value: k }, t)));
    const target = h('select.input', { 'aria-label': 'Ținta ascultată' }); [[1, '1 semiton'], [2, '2 semitonuri (un ton)'], [3, '3 semitonuri']].forEach(([v, t]) => target.append(h('option', { value: v, selected: v === 2 }, t)));
    const hear = h('button.btn', { type: 'button', onclick: () => { A.ctx(); const m = SA + SW[sel.value]; const x = meendPlay(m, m + +target.value, 1.6, A.now() + 0.05); S.onLeave(x.stop); } }, 'Ascultă un meend model');
    stage.append(h('div.sitar-ctl', h('label.field', 'Începe de la', sel), h('label.field', 'Model', target), hear));
    meendPad(stage, { start: () => SA + SW[sel.value] });
    stage.append(h('p.small.muted', 'Tragerea corzii lateral pe tastă ridică înălțimea. Trage încet și egal; la început 1–2 semitonuri sunt de ajuns.'));
  }
  function demoYaman(el) {
    const stage = h('div.stage'); el.append(stage);
    const sc = { bilawal: ['S', 'R', 'G', 'M', 'P'], yaman: ['S', 'R', 'G', 'm', 'P'] };
    const row = h('div.sitar-btns');
    const play = (k, name) => h('button.btn', { type: 'button', onclick: () => { A.ctx(); playTokens(sc[k], 90, { scale: RAGAS[k].scale }); } }, name);
    row.append(play('bilawal', 'Sa Re Ga Ma Pa (Ma natural = Fa)'), play('yaman', 'Sa Re Ga Ma♯ Pa (Ma tivra = Fa♯)'));
    const row2 = h('div.sitar-btns', h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); playTokens(RAGAS.yaman.aroha, 80, { scale: RAGAS.yaman.scale }); } }, 'Urcarea Yaman'), h('button.btn', { type: 'button', onclick: () => { A.ctx(); playTokens(RAGAS.yaman.avaroha, 80, { scale: RAGAS.yaman.scale }); } }, 'Coborârea Yaman'));
    stage.append(h('p.small.muted', 'Compară cele două „Ma”: Fa natural și Fa diez.'), row, row2);
  }
  function demoTala(el) { buildTala(el, { bpm: 60 }); el.append(h('p.small.muted', 'Urmărește cercul: la CLAP bate din palme, la KHALI desfă mâna cu palma în sus (undă), fără sunet.')); }
  function demoAlap(el) {
    const st = h('div.stage'); el.append(st); buildBoard(st, { raga: 'bilawal', keys: true });
    el.append(songPlayer(SONGS[0], el));
    el.append(h('div.note', 'Pași: 1) cântă Sa și ascultă-l până se stinge; 2) adaugă Re; 3) mergi la Ga și întoarce-te la Sa; 4) abia apoi urcă la Ma sau Pa. Tastatură: A S D F G H J K L = Sa … Re′.'));
  }
  function demoGat(el) { el.append(songPlayer(SONGS[1], el)); }

  const LESSONS = [
    { id: 'instrument', title: 'Sitarul și părțile lui', level: 1, minutes: 6, html: '<p>Sitarul este o lăută cu gât lung din muzica clasică hindustani (nordul Indiei). Are taste mobile și curbate, coarde melodice (în mod uzual 6–7 coarde principale), câteva coarde laterale pentru ritm și drone (chikari) și o serie de coarde simpatice (tarab), care nu se ating, dar rezonează.</p><p>Se cântă cu un plectru de sârmă, <b>mizrab</b>, purtat pe arătătorul mâinii drepte. Mâna stângă apasă coarda pe taste și poate trage coarda lateral pentru <b>meend</b> (bend lung).</p>', demo: demoParts },
    { id: 'pozitie', title: 'Poziția șezut', level: 1, minutes: 5, html: '<p>Sitarul se cântă în mod tradițional șezând pe podea. Poziția depinde de școală și de profesor, de aceea aici găsești doar principiile generale. Bifează pe rând fiecare punct.</p>', demo: demoPosture },
    { id: 'mizrab', title: 'Plectrul: Da și Ra', level: 1, minutes: 7, html: '<p>Mâna dreaptă alternează două lovituri: <b>Da</b> (mizrab trage spre interior, în jos) și <b>Ra</b> (revine în sus, spre exterior). Pe pulsul „Da Ra Da Ra” se construiesc toate ritmurile. Da e în mod obișnuit puțin mai apăsat.</p><p>Exersează lent, cu încheietura relaxată și cu aceeași presiune la fiecare lovitură.</p>', demo: demoDaRa },
    { id: 'acordare', title: 'Acordarea: Sa, Pa, Sa', level: 1, minutes: 8, html: '<p>Acordajul exact variază după școală și instrument. Aici folosim varianta simplificată: coarda principală la <b>Sa</b>, a doua la <b>Pa</b> (cvinta, raport aproape 3:2) și a treia la <b>Sa′</b> (octava). Pe ecran Sa = Do (C4), deci Pa = Sol și Sa′ = Do următor. Un sitar real se acordă „cu profesorul” și cu ajutorul unui drone sau tanpura.</p><p>Ascultă cum două sunete aproape egale pulsează: pulsațiile dispar când sunt la unison.</p>', demo: demoTuning },
    { id: 'swaras', title: 'Notele: Sa Re Ga Ma Pa Dha Ni', level: 1, minutes: 7, html: '<p>Hindustani folosește șapte note de bază (<b>swara</b>): Sa, Re, Ga, Ma, Pa, Dha, Ni. <b>Sa</b> este tonica și se poate muta oriunde. Cu Sa = Do: Re = Re, Ga = Mi, Ma = Fa, Pa = Sol, Dha = La, Ni = Si.</p><p>Re, Ga, Dha, Ni au variante <b>komal</b> (bemol). Ma are varianta <b>tivra</b> (diez, Fa♯). Sa și Pa sunt fixe.</p><div class="scroll-x"><table class="sitar-tbl"><tr><th>Swara</th><th>Sa</th><th>Re♭</th><th>Re</th><th>Ga♭</th><th>Ga</th><th>Ma</th><th>Ma♯</th><th>Pa</th><th>Dha♭</th><th>Dha</th><th>Ni♭</th><th>Ni</th></tr><tr><td>Semitonuri</td><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td><td>11</td></tr><tr><td>Cu Sa = Do</td><td>Do</td><td>Re♭</td><td>Re</td><td>Mi♭</td><td>Mi</td><td>Fa</td><td>Fa♯</td><td>Sol</td><td>La♭</td><td>La</td><td>Si♭</td><td>Si</td></tr></table></div>', demo: demoSwaras },
    { id: 'bilawal', title: 'Gama Bilawal pe taste', level: 1, minutes: 8, html: '<p><b>Raga Bilawal</b> folosește toate cele șapte note naturale: Sa Re Ga Ma Pa Dha Ni, adică, cu Sa = Do, exact gama Do major. Fiecare coardă ciupită cu Da Ra apasă la tasta potrivită. Pe sitar tastele se așază ca să dea această scară.</p><p>Urcarea (<b>aroha</b>): Sa Re Ga Ma Pa Dha Ni Sa′. Coborârea (<b>avaroha</b>): Sa′ Ni Dha Pa Ma Ga Re Sa.</p>', demo: demoBoardScale },
    { id: 'meend', title: 'Meend: bend lung', level: 2, minutes: 9, html: '<p><b>Meend</b> înseamnă să tragi coarda lateral pe tastă, așa că nota alunecă lin în sus, uneori cu mai multe semitonuri. Se cântă după o singură ciupire, apoi se „trage” cu degetul. E ca vocea care alunecă de la o notă la alta.</p><p>Începe cu 1–2 semitonuri și ține tragerea egală. În exemplul de pe ecran, tragerea e în sus pe ecran.</p>', demo: demoMeend },
    { id: 'yaman', title: 'Raga Yaman', level: 2, minutes: 8, html: '<p><b>Raga Yaman</b> seamănă cu Bilawal, dar în loc de Ma natural (Fa) folosește <b>Ma tivra</b> (Fa♯). Restul notelor sunt naturale: Sa Re Ga Ma♯ Pa Dha Ni. Cu Sa = Do: Do Re Mi Fa♯ Sol La Si.</p><p>Aroha: Ni (jos) Re Ga Ma♯ Pa Dha Ni Sa′. Avaroha: Sa′ Ni Dha Pa Ma♯ Ga Re Sa. Vadi se citează de obicei Ga și samvadi Ni. Tradițional se asociază cu începutul serii.</p>', demo: demoYaman },
    { id: 'teental', title: 'Ritmul Teental', level: 2, minutes: 9, html: '<p><b>Tala</b> este ciclul ritmic. <b>Teental</b> are 16 bătăi (matra) împărțite 4 + 4 + 4 + 4. Prima bătaie este <b>sam</b> (clap), a cincea și a treisprezecea sunt <b>tali</b> (clap), iar a noua este <b>khali</b> („gol”, mișcare de undă).</p><p>Silabele tablei (theka): Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha.</p>', demo: demoTala },
    { id: 'alap', title: 'Primul alap și structura unei piese', level: 2, minutes: 10, html: '<p>O interpretare clasică are părți: <b>alap</b> (liber, fără ritm fix), <b>jor</b> (apare pulsul), <b>jhala</b> (rapid, cu lovituri pe chikari), apoi <b>gat</b> (compoziția cu tala și tabla).</p><p>Alap-ul dezvăluie raga încet: începi de la Sa, apoi atingi treptat notele vecine. Mai jos ai un model scurt în Bilawal și grifa ta; exersează fără metronom.</p>', demo: demoAlap },
    { id: 'gat', title: 'Un gat simplu', level: 3, minutes: 12, html: '<p>Un gat se cântă într-o tala, aici Teental. Fraza de mai jos e un exercițiu original, nu o compoziție tradițională: câte o notă pe bătaie, 2 cicluri și Sa final pe sam. Ascultă mai întâi cu clic de tala, apoi cântă-l tu pe grifă în tabul „Cântă”.</p>', demo: demoGat },
  ];

  /* ---------- tab: Cântă ---------- */
  function tabPlay(el) {
    const stage = h('div.stage'); let board = null;
    const selR = h('select.input', { 'aria-label': 'Raga', onchange: () => board.setRaga(selR.value) }); RAGA_KEYS.forEach((k) => selR.append(h('option', { value: k }, 'Raga ' + RAGAS[k].name)));
    const symp = h('button.btn.on', { type: 'button', 'aria-pressed': 'true', onclick: () => { sympOn = !sympOn; symp.setAttribute('aria-pressed', sympOn); symp.classList.toggle('on', sympOn); symp.textContent = 'Coarde simpatice: ' + (sympOn ? 'da' : 'nu'); } }, 'Coarde simpatice: da');
    const chik = h('button.btn', { type: 'button', onclick: () => { A.ctx(); const t = A.now() + 0.02; [SA + 12, SA + 12, SA + 7, SA + 24].forEach((m, i) => A.pluck(hz(m), { when: t + i * 0.14, gain: 0.3, dur: 1.4, bright: 0.6 })); } }, 'Chikari (ritm)');
    const tp = h('button.btn', { type: 'button', 'aria-pressed': 'false' }, 'Tanpura (drone)'); tanpura(tp);
    stage.append(h('div.sitar-ctl', h('label.field', 'Raga (tastele se mută pentru ea)', selR), symp, chik, tp));
    board = buildBoard(stage, { raga: 'bilawal', keys: true });
    stage.append(h('p.small.muted', 'Atinge o tastă pentru a ciupi coarda principală. Apasă și trage în sus după atac pentru meend. Tarab-urile de jos se aprind când nota atinsă le rezonează. Tastatură: A S D F G H J K L pornind de la Sa.'));
    el.append(stage);
  }

  /* ---------- tab: Ragă ---------- */
  function tabRaga(el) {
    const selR = h('select.input', { 'aria-label': 'Alege raga', onchange: draw }); RAGA_KEYS.forEach((k) => selR.append(h('option', { value: k }, 'Raga ' + RAGAS[k].name)));
    const box = h('div.col', { style: { gap: '16px' } }); el.append(h('div.sitar-ctl', h('label.field', 'Raga', selR)), box);
    function draw() {
      const R = RAGAS[selR.value]; box.replaceChildren();
      const chips = (arr) => { const d = h('div.sitar-sw'); arr.forEach((t) => d.append(h('button.btn', { type: 'button', onclick: () => { A.ctx(); swara(parse(t).midi, { scale: R.scale }); } }, lab(t), h('small', west(t))))); return d; };
      const head = h('div.card', h('h3', 'Raga ' + R.name), h('p.small', R.desc),
        h('p.small', h('b', 'Vadi: '), lab(R.vadi) + ' (' + west(R.vadi) + ')', h('b', '   Samvadi: '), lab(R.samvadi) + ' (' + west(R.samvadi) + ')'));
      const ar = h('div.card', h('h4', 'Aroha (urcare)'), chips(R.aroha), h('div.sitar-btns', h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); playTokens(R.aroha, 84, { scale: R.scale }); } }, 'Ascultă aroha')),
        h('h4', 'Avaroha (coborâre)'), chips(R.avaroha), h('div.sitar-btns', h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); playTokens(R.avaroha, 84, { scale: R.scale }); } }, 'Ascultă avaroha')));
      box.append(head, ar, phrases(R));
    }
    function phrases(R) {
      const card = h('div.card', h('h3', 'Fraze de exersat'), h('p.small.muted', 'Fraze-exercițiu originale, simple, folosind notele ragei; nu sunt formule tradiționale oficiale. Ascultă, apoi cântă-le în ordine din butoanele de mai jos.'));
      R.phrases.forEach(([name, str]) => {
        const toks = phraseToks(str); let pos = 0;
        const fb = h('span.small.muted', ''), seq = h('div.sitar-toks'); const sp = toks.map((t) => { const s = h('span', lab(t)); seq.append(s); return s; });
        const pad = h('div.sitar-sw'); [...new Set(toks)].forEach((t) => pad.append(h('button.btn', { type: 'button', onclick: (e) => {
          A.ctx(); swara(parse(t).midi, { scale: R.scale }); const ok = t === toks[pos], b = e.currentTarget;
          b.classList.add(ok ? 'hit' : 'miss'); setTimeout(() => b.classList.remove('hit', 'miss'), 300);
          if (ok) { sp[pos].classList.add('on'); pos++; fb.textContent = pos === toks.length ? 'Bravo, frază completă.' : pos + ' din ' + toks.length; if (pos === toks.length) pos = 0, setTimeout(() => sp.forEach((s) => s.classList.remove('on')), 900); } else { pos = 0; sp.forEach((s) => s.classList.remove('on')); fb.textContent = 'Nu, de la început.'; }
        } }, lab(t), h('small', west(t)))));
        card.append(h('div.sitar-song', { style: { marginTop: '10px' } }, h('div.row', { style: { justifyContent: 'space-between' } }, h('h4', name), h('button.btn', { type: 'button', onclick: () => { A.ctx(); playTokens(toks, 100, { scale: R.scale, onNote: (i) => sp.forEach((s, k) => s.classList.toggle('on', k === i)), onEnd: () => sp.forEach((s) => s.classList.remove('on')) }); } }, 'Ascultă fraza')), seq, pad, fb));
      });
      return card;
    }
    draw();
  }

  /* ---------- tab: Tala ---------- */
  function tabTala(el) {
    buildTala(el, { bpm: 70 });
    el.append(h('div.card', h('h3', 'Teental pe scurt'), h('p.small', 'Ciclu de 16 bătăi, în patru grupe de câte 4. Sam = 1 (clap), tali = 5 și 13 (clap), khali = 9 (undă cu palma, fără sunet). Silabe: Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha.'),
      h('div.scroll-x', h('table.sitar-tbl', h('tr', h('th', 'Grupă'), h('th', 'Bătăi'), h('th', 'Silabe'), h('th', 'Gest')), h('tr', h('td', '1'), h('td', '1–4'), h('td', 'Dha Dhin Dhin Dha'), h('td.k', 'sam, clap pe 1')), h('tr', h('td', '2'), h('td', '5–8'), h('td', 'Dha Dhin Dhin Dha'), h('td.k', 'tali, clap pe 5')), h('tr', h('td', '3'), h('td', '9–12'), h('td', 'Dha Tin Tin Ta'), h('td.k', 'khali, undă pe 9')), h('tr', h('td', '4'), h('td', '13–16'), h('td', 'Ta Dhin Dhin Dha'), h('td.k', 'tali, clap pe 13'))))));
  }

  /* ---------- tab: Antrenament ---------- */
  function tabTrain(el) {
    const tabs = h('div.row'), area = h('div.col', { style: { gap: '14px' } }); const games = { rec: ['Recunoaște swara', gameRec], meend: ['Meend țintă', gameMeend], tala: ['Ritm în Teental', gameTala] };
    Object.keys(games).forEach((k) => tabs.append(h('button.btn', { type: 'button', 'data-k': k, onclick: () => open(k) }, games[k][0])));
    el.append(tabs, area);
    function open(k) { area.replaceChildren(); [...tabs.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); games[k][1](area); }
    open('rec');
  }
  function gameRec(el) {
    const rec = S.store.get('sitar.rec', { best: 0 }); let rk = 'bilawal', cur = null, ok = 0, tot = 0, streak = 0;
    const sel = h('select.input', { 'aria-label': 'Raga', onchange: () => { rk = sel.value; next(); } }); ['bilawal', 'yaman', 'bhairav'].forEach((k) => sel.append(h('option', { value: k }, 'Raga ' + RAGAS[k].name)));
    const sc = h('div.sitar-score'), fb = h('div.sitar-read', 'Ascultă Sa, apoi nota și alege swara.'), grid = h('div.sitar-sw');
    const upd = () => (sc.textContent = 'Corecte: ' + ok + ' din ' + tot + ' · serie: ' + streak + ' · cea mai bună serie: ' + rec.best);
    function next() { const sc2 = RAGAS[rk].scale; let t; do { t = sc2[Math.floor(Math.random() * 7)]; } while (cur && t === cur && Math.random() < 0.8); cur = t; grid.replaceChildren(); sc2.forEach((k) => grid.append(h('button.btn', { type: 'button', onclick: (e) => answer(k, e.currentTarget) }, lab(k), h('small', west(k))))); fb.textContent = 'Ascultă Sa, apoi nota și alege swara.'; hearNote(); upd(); }
    function hearNote() { A.ctx(); swara(SA, { scale: RAGAS[rk].scale }); setTimeout(() => swara(parse(cur).midi, { scale: RAGAS[rk].scale }), 1100); }
    function answer(k, b) {
      A.ctx(); tot++;
      if (k === cur) { ok++; streak++; if (streak > rec.best) { rec.best = streak; S.store.set('sitar.rec', rec); } b.classList.add('hit'); fb.textContent = 'Corect: ' + FULL[cur] + ' (' + west(cur) + ').'; fb.className = 'sitar-read good'; setTimeout(() => { fb.className = 'sitar-read'; next(); }, 900); }
      else { streak = 0; b.classList.add('miss'); fb.textContent = 'Nu, era ' + FULL[cur] + ' (' + west(cur) + ').'; fb.className = 'sitar-read bad'; swara(parse(cur).midi, { scale: RAGAS[rk].scale }); setTimeout(() => { fb.className = 'sitar-read'; next(); }, 1700); }
      upd();
    }
    el.append(h('div.stage', h('div.sitar-ctl', h('label.field', 'Raga', sel), h('button.btn', { type: 'button', onclick: () => { A.ctx(); hearNote(); } }, 'Ascultă din nou (Sa + nota)')), grid, fb, sc));
    next();
  }
  function gameMeend(el) {
    const rec = S.store.get('sitar.meend', { best: 0 }); let ok = 0, tot = 0, streak = 0, q = null;
    const sc = h('div.sitar-score'), prompt = h('div.sitar-read'), stage = h('div.stage');
    const upd = () => (sc.textContent = 'Reușite: ' + ok + ' din ' + tot + ' · serie: ' + streak + ' · cea mai bună serie: ' + rec.best);
    function newQ() { const starts = ['S', 'R', 'G', 'P', 'D']; q = { k: starts[Math.floor(Math.random() * starts.length)], d: [1, 2, 3][Math.floor(Math.random() * 3)] }; prompt.textContent = 'Țintă: meend de la ' + BASE_NAME[q.k] + ' cu ' + q.d + (q.d === 1 ? ' semiton' : ' semitonuri') + ' în sus (până la ' + nameOfMidi(SA + SW[q.k] + q.d) + ').'; upd(); }
    const hear = h('button.btn', { type: 'button', onclick: () => { A.ctx(); const m = SA + SW[q.k]; const x = meendPlay(m, m + q.d, 1.5, A.now() + 0.05); S.onLeave(x.stop); } }, 'Ascultă ținta');
    stage.append(prompt, h('div.row', hear));
    meendPad(stage, { start: () => SA + SW[q.k], hint: 'Apasă, ține, trage în sus până la țintă, apoi ridică degetul', onRelease: (b, read) => {
      if (b < 0.05) { read.textContent = 'Trage în sus după ce apeși.'; return; }
      tot++; const err = Math.abs(b - q.d);
      if (err <= 0.4) { ok++; streak++; if (streak > rec.best) { rec.best = streak; S.store.set('sitar.meend', rec); } read.textContent = 'Corect: ai tras ' + f1(b) + ' semitonuri (ținta ' + q.d + ').'; read.className = 'sitar-read good'; setTimeout(() => { read.className = 'sitar-read'; newQ(); }, 1100); }
      else { streak = 0; read.textContent = 'Ai tras ' + f1(b) + ' semitonuri; ținta era ' + q.d + (b < q.d ? ' (prea puțin)' : ' (prea mult)') + '. Încearcă din nou.'; read.className = 'sitar-read bad'; setTimeout(() => (read.className = 'sitar-read'), 1500); }
      upd();
    } });
    stage.append(sc); el.append(stage); newQ();
  }
  function gameTala(el) {
    const rec = S.store.get('sitar.tala', { best: 0 });
    let times = [], hits = 0, taps = 0, streak = 0; const stage = h('div.stage'); const cells = buildCells(stage, { bols: false });
    const fb = h('div.sitar-read', 'Pornește și bate din palme (atinge butonul mare) pe sam (1), tali (5, 13). Nu bate pe khali (9).'), sc = h('div.sitar-score');
    const upd = () => (sc.textContent = 'Lovituri bune: ' + hits + ' din ' + taps + ' · serie: ' + streak + ' · cea mai bună serie: ' + rec.best);
    const m = S.metronome({ bpm: 64, steps: 16, onSchedule: (s, t) => { if (isClap(s) || s === 8) times.push({ s, t }); if (times.length > 8) times.shift(); }, onStep: (s) => cells.set(s), onStop: () => { cells.set(-1); go.textContent = 'Pornește'; times = []; } });
    const go = h('button.btn.primary', { type: 'button', onclick: () => { if (m.toggle()) go.textContent = 'Oprește'; } }, 'Pornește');
    const tp = h('button.btn.primary.sitar-tap', { type: 'button', onpointerdown: () => {
      if (!m.running) { fb.textContent = 'Pornește mai întâi tala.'; return; }
      const now = A.now(), tol = Math.min(0.17, (60 / m.bpm) * 0.3); let best = null; times.forEach((x) => { const d = Math.abs(x.t - now); if (!best || d < best.d) best = { d, s: x.s }; }); taps++;
      A.noise({ dur: 0.08, filter: 'bandpass', freq: 1700, q: 0.8, gain: 0.35 });
      if (best && best.d <= tol && isClap(best.s)) { hits++; streak++; if (streak > rec.best) { rec.best = streak; S.store.set('sitar.tala', rec); } fb.textContent = (best.s === 0 ? 'Sam' : 'Tali') + ' prins (' + Math.round(best.d * 1000) + ' ms diferență).'; fb.className = 'sitar-read good'; }
      else if (best && best.d <= tol && best.s === 8) { streak = 0; fb.textContent = 'Aceasta e khali: nu se bate, se face undă.'; fb.className = 'sitar-read bad'; }
      else { streak = 0; fb.textContent = 'În afara bătăii clap (' + (best ? Math.round(best.d * 1000) + ' ms de cea mai apropiată' : '–') + ').'; fb.className = 'sitar-read bad'; }
      upd();
    } }, 'CLAP (sam, tali)');
    const rg = h('input', { type: 'range', min: 40, max: 110, value: 64, 'aria-label': 'Tempo', style: { minHeight: '40px', flex: '1 1 160px' }, oninput: () => { m.bpm = +rg.value; bl.textContent = m.bpm + ' BPM'; } }), bl = h('span.num', '64 BPM');
    stage.append(h('div.row', go, rg, bl), tp, fb, sc); upd(); S.onLeave(m.stop); el.append(stage);
  }

  /* ---------- tab: Piese ---------- */
  function tabSongs(el) {
    el.append(h('div.note', 'Toate piesele de aici sunt exerciții originale în Raga Bilawal și Raga Yaman, create pentru acest curs. Nu sunt compoziții tradiționale.'));
    const g = h('div.col', { style: { gap: '14px' } }); SONGS.forEach((s) => g.append(songPlayer(s, g))); el.append(g);
  }

  S.register({
    id: ID, name: 'Sitar', family: 'Coarde',
    tagline: 'Lăuta cu gât lung din muzica hindustani: swara, ragă, meend și tala.',
    intro: 'Învață notele hindustani (Sa Re Ga Ma Pa Dha Ni), două raga, meend și ritmul Teental, cu sitar virtual cu 20 de taste, coarde simpatice și exerciții.',
    lessons: LESSONS,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'raga', label: 'Ragă', render: tabRaga },
      { id: 'tala', label: 'Tala', render: tabTala },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
    ],
  });
})();
