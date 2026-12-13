/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul Sintetizator (sinteză subtractivă).
   Oscilator -> filtru low-pass -> amplificator, cu ADSR, LFO și arpegiator; clapier din mouse, touch și tastatură. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const K = (k) => 'sintetizator.' + k;

  /* ------------------------------------------------------------------ utilitare */
  const mod12 = (n) => ((n % 12) + 12) % 12;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const oct = (m) => Math.floor(m / 12) - 1;
  const isWhite = (m) => [0, 2, 4, 5, 7, 9, 11].includes(mod12(m));
  const full = (m) => M.ro(m) + oct(m) + ' (' + M.name(m).replace('#', '♯') + ')';
  const comma = (s) => String(s).replace('.', ',');
  const fmtHz = (v) => (v >= 1000 ? comma((v / 1000).toFixed(1)) + ' kHz' : Math.round(v) + ' Hz');
  const fmtT = (v) => (v < 1 ? Math.round(v * 1000) + ' ms' : comma(v.toFixed(1)) + ' s');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rlog = (a, b) => a * Math.pow(b / a, Math.random());
  const pick = (arr, not) => { let v; do { v = arr[Math.floor(Math.random() * arr.length)]; } while (arr.length > 1 && v === not); return v; };
  const pressed = (b, on) => b.setAttribute('aria-pressed', on ? 'true' : 'false');

  /* ------------------------------------------------------------------ CSS (o singură dată) */
  function injectCss() {
    if (document.getElementById('sint-css')) return;
    const st = document.createElement('style'); st.id = 'sint-css';
    st.textContent = `
.sint-kbwrap { border-radius: 10px; }
.sint-kb { position: relative; display: flex; height: 150px; width: max-content; user-select: none; -webkit-user-select: none; touch-action: pan-x; padding-bottom: 2px; }
.sint-wk { width: 44px; flex: none; box-sizing: border-box; background: #e9efe9; color: #14201e; border: 1px solid #14201e; border-radius: 0 0 7px 7px; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding-bottom: 6px; font-size: .72rem; font-weight: 700; cursor: pointer; line-height: 1.25; }
.sint-wk .sint-cl { font-size: .62rem; color: #5b6b66; font-weight: 600; }
.sint-wk.on { background: #e0a443; }
.sint-wk.target { background: #bfe9d3; box-shadow: inset 0 0 0 3px #3aa874; }
.sint-wk.arp { background: #f0c677; }
.sint-bk { position: absolute; top: 0; width: 28px; height: 92px; box-sizing: border-box; background: #0b1211; color: #9db0aa; border: 1px solid #33443f; border-radius: 0 0 5px 5px; z-index: 2; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding-bottom: 4px; font-size: .6rem; cursor: pointer; }
.sint-bk.on, .sint-bk.arp { background: #e0a443; color: #14201e; }
.sint-bk.target { background: #3aa874; color: #fff; }
.sint-panel { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
.sint-sec { border: 1px solid var(--stage-line); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.sint-sec h4 { margin: 0; font-size: .74rem; letter-spacing: .08em; text-transform: uppercase; color: #e0a443; font-family: var(--font-body); }
.sint-lab { display: flex; justify-content: space-between; gap: 8px; }
.sint-ctl output { color: var(--stage-ink); font-variant-numeric: tabular-nums; font-weight: 600; }
.sint-ctl input[type=range] { width: 100%; min-height: 28px; margin: 0; }
.sint-waves { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.sint-waves .btn { padding: 4px 2px; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: .68rem; min-width: 0; }
.sint-waves svg { width: 34px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
.sint-seg { display: flex; gap: 6px; flex-wrap: wrap; }
.sint-seg .btn { padding: 4px 10px; font-size: .82rem; }
.sint-views { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 10px; }
.sint-view { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sint-view canvas { width: 100%; height: 110px; background: #0e1816; border: 1px solid var(--stage-line); border-radius: 8px; display: block; }
.sint-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.sint-bar .field { min-width: 120px; } .sint-bar .sint-lab { gap: 12px; }
.sint-info { font-variant-numeric: tabular-nums; }
.sint-chain { display: flex; flex-wrap: wrap; gap: 6px; align-items: stretch; }
.sint-blk { border: 1px solid var(--stage-line); border-radius: 8px; padding: 8px 12px; display: flex; flex-direction: column; min-width: 96px; transition: background .25s, border-color .25s; }
.sint-blk b { font-size: .92rem; } .sint-blk span { font-size: .74rem; color: #9db0aa; }
.sint-blk.hot { background: #3a2e17; border-color: #e0a443; }
.sint-arrow { align-self: center; color: #e0a443; font-weight: 700; }
.sint-harm { display: grid; grid-template-columns: repeat(auto-fit, minmax(64px, 1fr)); gap: 6px; }
.sint-harm .field { gap: 2px; font-size: .74rem; }
.sint-harm input[type=range] { width: 100%; min-height: 28px; margin: 0; }
.sint-bars { display: flex; align-items: flex-end; gap: 3px; height: 54px; }
.sint-bars i { display: block; width: 10px; background: var(--brass); border-radius: 2px 2px 0 0; min-height: 1px; }
.sint-tbl { width: 100%; border-collapse: collapse; font-size: .9rem; }
.sint-tbl th, .sint-tbl td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--line); vertical-align: top; }
.sint-tbl th { color: var(--muted); font-size: .78rem; text-transform: uppercase; letter-spacing: .05em; }
.sint-opts { display: flex; flex-wrap: wrap; gap: 8px; }
.sint-opts .btn { flex: 1 1 130px; }
.sint-fb { min-height: 1.6em; }
.sint-recipes { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
@media (max-width: 520px) { .sint-waves .btn { font-size: .62rem; } }
`;
    document.head.append(st);
  }

  /* ------------------------------------------------------------------ motorul de sunet */
  const DEF = { wave: 'sawtooth', parts: [1, 0.5, 0.33, 0.25, 0.2, 0.17, 0.14, 0.12], oct: 0, detune: 0, cutoff: 2400, q: 3, fenv: 0, a: 0.01, d: 0.25, s: 0.65, r: 0.3, lfoRate: 5, lfoDepth: 0, lfoTarget: 'pitch', vol: 0.8 };
  const mkP = (o) => Object.assign({}, DEF, o);

  function Synth(init) {
    const p = Object.assign({}, DEF, init || {});
    let c = null, bus = null, an = null, lfo = null; const lg = {};
    const voices = new Set(), on = new Map(), subs = [], waves = new Map();
    const pw = () => {
      const key = p.parts.join(',');
      if (!waves.has(key)) { const re = new Float32Array(p.parts.length + 1), im = new Float32Array(p.parts.length + 1); p.parts.forEach((a, i) => (im[i + 1] = a)); waves.set(key, c.createPeriodicWave(re, im)); }
      return waves.get(key);
    };
    const setWave = (osc, q) => { if (q.wave === 'custom') osc.setPeriodicWave(pw()); else osc.type = q.wave; };
    function lfoApply() {
      const t = c.currentTime, d = p.lfoDepth, tg = p.lfoTarget;
      lfo.frequency.setTargetAtTime(p.lfoRate, t, 0.02);
      lg.pitch.gain.setTargetAtTime(tg === 'pitch' ? d * 150 : 0, t, 0.02);
      lg.cut.gain.setTargetAtTime(tg === 'cut' ? d * 2400 : 0, t, 0.02);
      lg.amp.gain.setTargetAtTime(tg === 'amp' ? d * 0.5 : 0, t, 0.02);
    }
    function ensure() {
      if (c) return;
      c = A.ctx(); bus = c.createGain(); bus.gain.value = p.vol;
      an = c.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.6; an.minDecibels = -90; an.maxDecibels = -20;
      bus.connect(an); bus.connect(A.out);
      lfo = c.createOscillator(); lfo.frequency.value = p.lfoRate;
      ['pitch', 'cut', 'amp'].forEach((k) => { lg[k] = c.createGain(); lg[k].gain.value = 0; lfo.connect(lg[k]); });
      lfo.start(); lfoApply();
    }
    const trBase = () => (p.lfoTarget === 'amp' ? 1 - p.lfoDepth * 0.5 : 1);
    const api = {
      p,
      onChange(fn) { subs.push(fn); },
      analyser() { return an; },
      sampleRate() { return c ? c.sampleRate : 44100; },
      set(k, v) { p[k] = v; api.apply(); subs.forEach((f) => f(k, v)); },
      setAll(o) { Object.assign(p, o); if (o.parts) p.parts = o.parts.slice(); api.apply(); subs.forEach((f) => f()); },
      apply() {
        if (!c) return;
        bus.gain.setTargetAtTime(p.vol, c.currentTime, 0.02); lfoApply();
        voices.forEach((v) => v.upd());
      },
      noteOn(m, o) {
        o = o || {}; ensure();
        const q = o.p ? Object.assign({}, p, o.p) : p;
        const t = Math.max(o.when || 0, c.currentTime), hold = o.dur == null;
        if (hold && on.has(m)) { on.get(m).rel(0, true); on.delete(m); }
        if (voices.size > 24) { const first = voices.values().next().value; first.rel(0, true); voices.delete(first); }
        const f = hz(m + 12 * q.oct), peak = 0.22 * (o.vel == null ? 1 : o.vel) * (q.detune > 0 ? 0.7 : 1);
        const flt = c.createBiquadFilter(), env = c.createGain(), tr = c.createGain();
        flt.type = 'lowpass'; flt.frequency.value = q.cutoff; flt.Q.value = q.q; tr.gain.value = trBase();
        const oscs = [c.createOscillator()];
        if (q.detune > 0) oscs.push(c.createOscillator());
        oscs.forEach((os, i) => { setWave(os, q); os.frequency.value = f; os.detune.value = q.detune > 0 ? (i ? q.detune : -q.detune) : 0; os.connect(flt); lg.pitch.connect(os.detune); });
        lg.cut.connect(flt.detune); lg.amp.connect(tr.gain);
        flt.connect(env); env.connect(tr); tr.connect(bus);
        const att = Math.max(0.003, q.a), dec = Math.max(0.01, q.d);
        env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak, t + att); env.gain.setTargetAtTime(peak * q.s, t + att, dec / 3);
        if (q.fenv > 0) { flt.detune.setValueAtTime(0, t); flt.detune.linearRampToValueAtTime(q.fenv, t + att); flt.detune.setTargetAtTime(q.fenv * q.s, t + att, dec / 3); }
        let done = false;
        const v = {
          m,
          rel(at, fast) {
            if (done) return; done = true;
            const r = fast ? 0.04 : q.r, a0 = Math.max(at || 0, c.currentTime), g = env.gain;
            if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(a0); else g.cancelScheduledValues(a0);
            g.setTargetAtTime(0, a0, Math.max(0.005, r / 3));
            if (q.fenv > 0) { if (flt.detune.cancelAndHoldAtTime) flt.detune.cancelAndHoldAtTime(a0); else flt.detune.cancelScheduledValues(a0); flt.detune.setTargetAtTime(0, a0, Math.max(0.005, r / 3)); }
            const end = a0 + r * 2 + 0.1; oscs.forEach((os) => { try { os.stop(end); } catch (e) {} });
          },
          upd() {
            if (o.p || done) return; const n = c.currentTime;
            flt.frequency.setTargetAtTime(p.cutoff, n, 0.02); flt.Q.setTargetAtTime(p.q, n, 0.02); tr.gain.setTargetAtTime(trBase(), n, 0.02);
            oscs.forEach((os) => setWave(os, p));
          },
        };
        oscs[0].onended = () => { voices.delete(v); try { oscs.forEach((os) => { os.disconnect(); lg.pitch.disconnect(os.detune); }); lg.cut.disconnect(flt.detune); lg.amp.disconnect(tr.gain); flt.disconnect(); env.disconnect(); tr.disconnect(); } catch (e) {} };
        oscs.forEach((os) => os.start(t));
        voices.add(v);
        if (hold) on.set(m, v); else v.rel(t + o.dur);
        return v;
      },
      noteOff(m) { const v = on.get(m); if (v) { on.delete(m); v.rel(0); } },
      allOff(fast) { on.forEach((v) => v.rel(0, fast)); on.clear(); if (fast) voices.forEach((v) => v.rel(0, true)); },
      dispose() { api.allOff(true); setTimeout(() => { try { if (lfo) lfo.stop(); if (bus) bus.disconnect(); } catch (e) {} }, 700); },
    };
    return api;
  }

  /* ------------------------------------------------------------------ arpegiator */
  function Arp(synth, cb) {
    const st = { on: false, pattern: 'up', bpm: 110, div: 2, oct: 1, gate: 0.6, latch: false };
    let held = [], timer = null, idx = 0, next = 0; const phys = new Set();
    const seq = () => {
      const base = held.slice().sort((a, b) => a - b); let r = [];
      for (let o = 0; o < st.oct; o++) base.forEach((m) => r.push(m + 12 * o));
      if (st.pattern === 'down') r.reverse(); else if (st.pattern === 'updown' && r.length > 2) r = r.concat(r.slice(1, -1).reverse());
      return r;
    };
    function tick() {
      const c = A.ctx(), step = 60 / st.bpm / st.div;
      while (next < c.currentTime + 0.12) {
        const s = seq();
        if (s.length) {
          const m = st.pattern === 'random' ? s[Math.floor(Math.random() * s.length)] : s[idx++ % s.length];
          synth.noteOn(m, { when: next, dur: step * st.gate });
          setTimeout(() => cb.step && cb.step(m, step * 1000 * st.gate), Math.max(0, (next - c.currentTime) * 1000));
        } else { idx = 0; next = Math.max(next, c.currentTime); }
        next += step;
      }
    }
    return {
      st,
      start() { if (timer) return; next = A.ctx().currentTime + 0.03; idx = 0; timer = setInterval(tick, 25); },
      stop() { if (timer) clearInterval(timer); timer = null; held = []; phys.clear(); },
      clear() { held = []; phys.clear(); },
      press(m) { if (st.latch && phys.size === 0) { held = []; idx = 0; } phys.add(m); if (!held.includes(m)) held.push(m); },
      release(m) { phys.delete(m); if (!st.latch) held = held.filter((x) => x !== m); },
      setLatch(v) { st.latch = v; if (!v) held = held.filter((m) => phys.has(m)); },
    };
  }

  /* ------------------------------------------------------------------ animație */
  function animate(node, fn) {
    let id = 0, dead = 0, alive = true;
    const f = () => {
      if (!alive) return;
      if (!node.isConnected) { if (++dead > 30) { alive = false; return; } }
      else { dead = 0; try { fn(); } catch (e) { console.error(e); alive = false; return; } }
      id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f);
    S.onLeave(() => { alive = false; cancelAnimationFrame(id); });
  }
  function fit(cv) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, hh = cv.clientHeight;
    if (!w || !hh) return null;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { g, w, h: hh };
  }
  const BRASS = '#e0a443', GRID = '#33443f', TXT = '#9db0aa';

  /* ------------------------------------------------------------------ clapier */
  const CODES = ['KeyA', 'KeyW', 'KeyS', 'KeyE', 'KeyD', 'KeyF', 'KeyT', 'KeyG', 'KeyY', 'KeyH', 'KeyU', 'KeyJ', 'KeyK', 'KeyO', 'KeyL', 'KeyP', 'Semicolon', 'Quote'];
  const LETTERS = ['A', 'W', 'S', 'E', 'D', 'F', 'T', 'G', 'Y', 'H', 'U', 'J', 'K', 'O', 'L', 'P', ';', "'"];

  function Keyboard(o) {
    const W = 44, BW = 28; let lo = o.lo, hi = o.hi;
    const root = h('div.sint-kbwrap.scroll-x'), kb = h('div.sint-kb', { role: 'group', 'aria-label': 'Clapier de sintetizator' }); root.append(kb);
    const els = new Map(), srcs = new Map(); const base = () => lo - mod12(lo);
    function build() {
      kb.textContent = ''; els.clear(); const widx = new Map(); let wi = 0;
      for (let m = lo; m <= hi; m++) if (isWhite(m)) {
        const li = m - base(), k = h('div.sint-wk', { 'data-m': m, role: 'button', 'aria-label': full(m) }, h('span.sint-cl', li >= 0 && li < 18 ? LETTERS[li] : ''), h('span', M.ro(m) + (mod12(m) === 0 ? oct(m) : '')));
        kb.append(k); els.set(m, k); widx.set(m, wi++);
      }
      for (let m = lo; m <= hi; m++) if (!isWhite(m) && widx.has(m - 1)) {
        const li = m - base(), k = h('div.sint-bk', { 'data-m': m, role: 'button', 'aria-label': full(m), style: { left: (widx.get(m - 1) + 1) * W - BW / 2 + 'px' } }, h('span', li >= 0 && li < 18 ? LETTERS[li] : ''));
        kb.append(k); els.set(m, k);
      }
    }
    build();
    const light = (m, v) => { const k = els.get(m); if (k) k.classList.toggle('on', v); };
    const press = (src, m) => { if (srcs.has(src)) return; srcs.set(src, m); o.down(m); };
    const release = (src) => { if (!srcs.has(src)) return; const m = srcs.get(src); srcs.delete(src); if (![...srcs.values()].includes(m)) o.up(m); };
    const releaseAll = () => [...srcs.keys()].forEach(release);
    const keyAt = (x, y) => { const e = document.elementFromPoint(x, y), k = e && e.closest && e.closest('.sint-wk,.sint-bk'); return k && kb.contains(k) ? Number(k.dataset.m) : null; };
    kb.addEventListener('pointerdown', (e) => {
      const m = keyAt(e.clientX, e.clientY); if (m == null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { kb.setPointerCapture(e.pointerId); } catch (x) {}
      press('p' + e.pointerId, m);
    });
    kb.addEventListener('pointermove', (e) => {
      const s = 'p' + e.pointerId; if (!srcs.has(s)) return;
      const m = keyAt(e.clientX, e.clientY);
      if (m != null && m !== srcs.get(s)) { release(s); press(s, m); }
    });
    const end = (e) => release('p' + e.pointerId);
    kb.addEventListener('pointerup', end); kb.addEventListener('pointercancel', end);
    kb.addEventListener('contextmenu', (e) => e.preventDefault());
    function shift(d) {
      if (lo + 12 * d < 24 || hi + 12 * d > 96) return false;
      releaseAll(); lo += 12 * d; hi += 12 * d; build(); return true;
    }
    const skip = (e) => { const t = e.target, tg = t && t.tagName; return tg === 'TEXTAREA' || tg === 'SELECT' || (tg === 'INPUT' && t.type !== 'range'); };
    const kd = (e) => {
      if (!kb.isConnected || e.repeat || e.ctrlKey || e.metaKey || e.altKey || skip(e)) return;
      const i = CODES.indexOf(e.code);
      if (i >= 0) { const m = base() + i; if (m >= lo && m <= hi) { press('k' + e.code, m); e.preventDefault(); } }
      else if (o.shift && e.code === 'KeyZ') { shift(-1); if (o.onShift) o.onShift(); }
      else if (o.shift && e.code === 'KeyX') { shift(1); if (o.onShift) o.onShift(); }
    };
    const ku = (e) => release('k' + e.code);
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); window.addEventListener('blur', releaseAll);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('blur', releaseAll); });
    return {
      el: root, light, shift, releaseAll,
      range: () => [lo, hi],
      flash(m, ms) { const k = els.get(m); if (!k) return; k.classList.add('arp'); setTimeout(() => k.classList.remove('arp'), ms); },
      target(m) { els.forEach((k) => k.classList.remove('target')); if (m != null && els.has(m)) els.get(m).classList.add('target'); },
    };
  }

  /* ------------------------------------------------------------------ vizualizări */
  function idealY(p, th) {
    const x = th % (2 * Math.PI), t = x / (2 * Math.PI);
    switch (p.wave) {
      case 'sine': return Math.sin(th);
      case 'triangle': return (2 / Math.PI) * Math.asin(Math.sin(th));
      case 'square': return Math.sin(th) >= 0 ? 1 : -1;
      case 'sawtooth': return 2 * t - 1;
      default: { let s = 0; p.parts.forEach((a, i) => (s += a * Math.sin((i + 1) * th))); return s; }
    }
  }
  function drawScope(cv, synth) {
    const f = fit(cv); if (!f) return; const { g, w, h: H } = f, p = synth.p;
    g.clearRect(0, 0, w, H); g.strokeStyle = GRID; g.lineWidth = 1; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(w, H / 2); g.stroke();
    const an = synth.analyser(); let pts = null, live = false;
    if (an) {
      const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d);
      let pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i]));
      if (pk > 0.004) {
        live = true; const cr = [];
        for (let i = 1; i < d.length / 2 + 400 && i < d.length; i++) if (d[i - 1] < 0 && d[i] >= 0) { cr.push(i); if (cr.length > 3) break; }
        let s = 0, len = 700;
        if (cr.length >= 2) { s = cr[0]; len = Math.min(d.length - s - 1, Math.round((cr[1] - cr[0]) * 3)); }
        len = Math.max(64, len); let mx = 0; for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(d[s + i]));
        pts = []; for (let i = 0; i < len; i++) pts.push(d[s + i] / Math.max(mx, 0.02));
      }
    }
    if (!pts) {
      pts = []; let mx = 0; const n = 400;
      for (let i = 0; i < n; i++) { const y = idealY(p, (i / n) * 4 * Math.PI); pts.push(y); mx = Math.max(mx, Math.abs(y)); }
      pts = pts.map((y) => y / (mx || 1));
    }
    g.strokeStyle = BRASS; g.lineWidth = 2; g.beginPath();
    pts.forEach((y, i) => { const X = (i / (pts.length - 1)) * w, Y = H / 2 - y * (H / 2 - 10); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); });
    g.stroke(); g.fillStyle = TXT; g.font = '11px sans-serif'; g.fillText(live ? 'în direct' : 'formă idealizată', 8, 14);
  }
  function drawSpectrum(cv, synth) {
    const f = fit(cv); if (!f) return; const { g, w, h: H } = f; g.clearRect(0, 0, w, H);
    const fmin = 40, fmax = 12000, X = (fr) => (Math.log(fr / fmin) / Math.log(fmax / fmin)) * w;
    g.fillStyle = TXT; g.font = '11px sans-serif'; g.strokeStyle = GRID; g.lineWidth = 1;
    [100, 1000, 10000].forEach((fr) => { g.beginPath(); g.moveTo(X(fr), 0); g.lineTo(X(fr), H); g.stroke(); g.fillText(fmtHz(fr), X(fr) + 3, H - 4); });
    const an = synth.analyser(); if (!an) { g.fillText('Apasă o clapă ca să vezi armonicele', 8, 14); return; }
    const d = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(d);
    const nyq = synth.sampleRate() / 2; g.fillStyle = BRASS;
    for (let x = 0; x < w; x += 3) {
      const f1 = fmin * Math.pow(fmax / fmin, x / w), f2 = fmin * Math.pow(fmax / fmin, (x + 3) / w);
      let b1 = Math.floor((f1 / nyq) * d.length), b2 = Math.max(b1, Math.ceil((f2 / nyq) * d.length)), v = 0;
      for (let b = b1; b <= b2 && b < d.length; b++) v = Math.max(v, d[b]);
      const bh = (v / 255) * (H - 18); g.fillRect(x, H - 14 - bh, 2, bh);
    }
  }
  function drawFilter(cv, synth) {
    const f = fit(cv); if (!f) return; const { g, w, h: H } = f, p = synth.p; g.clearRect(0, 0, w, H);
    const fmin = 20, fmax = 20000, DB0 = 24, DB1 = -48, X = (fr) => (Math.log(fr / fmin) / Math.log(fmax / fmin)) * w, Y = (db) => 8 + ((DB0 - clamp(db, DB1, DB0)) / (DB0 - DB1)) * (H - 24);
    g.strokeStyle = GRID; g.lineWidth = 1; g.fillStyle = TXT; g.font = '11px sans-serif';
    [0, -24].forEach((db) => { g.beginPath(); g.moveTo(0, Y(db)); g.lineTo(w, Y(db)); g.stroke(); g.fillText(db + ' dB', 4, Y(db) - 3); });
    [100, 1000, 10000].forEach((fr) => { g.beginPath(); g.moveTo(X(fr), 0); g.lineTo(X(fr), H - 14); g.stroke(); g.fillText(fmtHz(fr), X(fr) + 3, H - 3); });
    const ql = Math.pow(10, p.q / 20); g.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const fr = fmin * Math.pow(fmax / fmin, x / w), r = fr / p.cutoff, mag = 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(r / ql, 2)), db = 20 * Math.log10(mag);
      if (x) g.lineTo(x, Y(db)); else g.moveTo(x, Y(db));
    }
    g.strokeStyle = BRASS; g.lineWidth = 2; g.stroke(); g.lineTo(w, H - 14); g.lineTo(0, H - 14); g.fillStyle = 'rgba(224,164,67,.15)'; g.fill();
    g.strokeStyle = '#d9e2dd'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(p.cutoff), 0); g.lineTo(X(p.cutoff), H - 14); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#d9e2dd'; const lx = X(p.cutoff); g.fillText('cutoff ' + fmtHz(p.cutoff), lx > w - 100 ? lx - 98 : lx + 5, 20);
  }
  function drawEnv(cv, synth) {
    const f = fit(cv); if (!f) return; const { g, w, h: H } = f, p = synth.p; g.clearRect(0, 0, w, H);
    const ta = Math.sqrt(p.a) + 0.12, td = Math.sqrt(p.d) + 0.12, th = 0.7, tr = Math.sqrt(p.r) + 0.12, tot = ta + td + th + tr, pad = 10, ww = w - 2 * pad;
    const x0 = pad, x1 = x0 + (ta / tot) * ww, x2 = x1 + (td / tot) * ww, x3 = x2 + (th / tot) * ww, x4 = x3 + (tr / tot) * ww, yb = H - 20, yt = 16, ys = yb - (yb - yt) * p.s;
    g.strokeStyle = GRID; g.setLineDash([3, 4]); [x1, x2, x3].forEach((x) => { g.beginPath(); g.moveTo(x, yt - 6); g.lineTo(x, yb); g.stroke(); }); g.setLineDash([]);
    g.beginPath(); g.moveTo(x0, yb); g.lineTo(x1, yt); g.lineTo(x2, ys); g.lineTo(x3, ys); g.lineTo(x4, yb);
    g.strokeStyle = BRASS; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); g.lineTo(x0, yb); g.fillStyle = 'rgba(224,164,67,.15)'; g.fill();
    g.fillStyle = TXT; g.font = '11px sans-serif'; g.textAlign = 'center';
    g.fillText('A ' + fmtT(p.a), (x0 + x1) / 2, H - 5); g.fillText('D ' + fmtT(p.d), (x1 + x2) / 2, H - 5); g.fillText('S ' + Math.round(p.s * 100) + '%', (x2 + x3) / 2, H - 5); g.fillText('R ' + fmtT(p.r), (x3 + x4) / 2, H - 5); g.textAlign = 'left';
  }
  const VIEWS = { scope: ['Oscilograf (forma undei)', drawScope, (s) => 0], spectrum: ['Spectru (armonicele)', drawSpectrum, () => 0], filter: ['Răspunsul filtrului', drawFilter, (s) => s.p.cutoff + '|' + s.p.q], env: ['Anvelopa ADSR', drawEnv, (s) => [s.p.a, s.p.d, s.p.s, s.p.r].join('|')] };
  function viewEl(kind, synth) {
    const [cap, draw, sig] = VIEWS[kind], cv = h('canvas', { role: 'img', 'aria-label': cap }), box = h('div.sint-view', h('span.small.muted', cap), cv);
    let last = null; const dyn = kind === 'scope' || kind === 'spectrum';
    animate(cv, () => { const k = sig(synth) + '|' + cv.clientWidth; if (dyn || k !== last) { last = k; draw(cv, synth); } });
    return box;
  }

  /* ------------------------------------------------------------------ controale */
  const WAVES = [['sine', 'Sinus', 'M1 10 C6 -3 14 -3 20 10 S34 23 39 10'], ['triangle', 'Triunghi', 'M1 10 L10 2 L30 18 L39 10'], ['sawtooth', 'Fierăstrău', 'M1 17 L20 3 L20 17 L39 3'], ['square', 'Pătrat', 'M1 16 L1 4 L20 4 L20 16 L39 16 L39 4']];
  const LFOT = [['pitch', 'Vibrato (înălțime)'], ['cut', 'Wah (filtru)'], ['amp', 'Tremolo (volum)']];

  function panel(synth, sections) {
    const p = synth.p, syncs = [], root = h('div.sint-panel');
    function ctl(key, label, min, max, o) {
      o = o || {}; const inp = h('input', { type: 'range', min: 0, max: 1000, step: 1, 'aria-label': label }), out = h('output');
      const toPos = (v) => (o.log ? Math.log(v / min) / Math.log(max / min) : (v - min) / (max - min)) * 1000;
      const fromPos = (x) => { const v = o.log ? min * Math.pow(max / min, x / 1000) : min + ((max - min) * x) / 1000; return o.step ? Math.round(v / o.step) * o.step : v; };
      const sync = () => { inp.value = Math.round(toPos(p[key])); out.textContent = o.fmt(p[key]); };
      inp.addEventListener('input', () => { synth.set(key, fromPos(Number(inp.value))); out.textContent = o.fmt(p[key]); });
      syncs.push(sync); sync();
      return h('label.field.sint-ctl', h('span.sint-lab', label, out), inp);
    }
    const seg = (key, items, label) => {
      const btns = items.map(([v, t]) => h('button.btn', { type: 'button', onclick: () => { synth.set(key, v); sy(); } }, t));
      const sy = () => btns.forEach((b, i) => pressed(b, p[key] === items[i][0])); syncs.push(sy); sy();
      return h('div.sint-seg', { role: 'group', 'aria-label': label }, btns);
    };
    const S_ = {
      wave() {
        const btns = WAVES.map(([v, t, d]) => h('button.btn', { type: 'button', 'aria-label': t, onclick: () => { synth.set('wave', v); sy(); } }, h('span', { html: '<svg viewBox="0 0 40 20" aria-hidden="true"><path d="' + d + '"/></svg>' }), t));
        const sy = () => btns.forEach((b, i) => pressed(b, p.wave === WAVES[i][0])); syncs.push(sy); sy();
        return h('div.sint-waves', { role: 'group', 'aria-label': 'Forma de undă' }, btns);
      },
      osc() { return h('div.sint-sec', h('h4', 'Oscilator'), S_.wave(), ctl('oct', 'Octavă (transpunere)', -2, 2, { step: 1, fmt: (v) => (v > 0 ? '+' : '') + v }), ctl('detune', 'Dublare (detune)', 0, 40, { step: 1, fmt: (v) => (v ? v + ' cenți' : 'oprită') })); },
      wavesec() { return h('div.sint-sec', h('h4', 'Oscilator'), S_.wave()); },
      filter() { return h('div.sint-sec', h('h4', 'Filtru low-pass'), ctl('cutoff', 'Cutoff (frecvența de tăiere)', 40, 16000, { log: true, fmt: fmtHz }), ctl('q', 'Rezonanță', 0, 18, { fmt: (v) => comma(v.toFixed(1)) + ' dB' })); },
      fenv() { return h('div.sint-sec', h('h4', 'Anvelopa filtrului'), ctl('fenv', 'Cât deschide ADSR filtrul', 0, 4800, { step: 100, fmt: (v) => comma((v / 1200).toFixed(1)) + ' oct' })); },
      env() { return h('div.sint-sec', h('h4', 'Anvelopă ADSR'), ctl('a', 'Atac (A)', 0.003, 4, { log: true, fmt: fmtT }), ctl('d', 'Cădere (D)', 0.01, 4, { log: true, fmt: fmtT }), ctl('s', 'Susținere (S)', 0, 1, { fmt: (v) => Math.round(v * 100) + '%' }), ctl('r', 'Eliberare (R)', 0.02, 5, { log: true, fmt: fmtT })); },
      lfo() { return h('div.sint-sec', h('h4', 'LFO'), seg('lfoTarget', LFOT, 'Ținta LFO'), ctl('lfoRate', 'Viteză', 0.1, 20, { log: true, fmt: (v) => comma(v.toFixed(1)) + ' Hz' }), ctl('lfoDepth', 'Adâncime', 0, 1, { fmt: (v) => Math.round(v * 100) + '%' })); },
      vol() { return h('div.sint-sec', h('h4', 'Ieșire'), ctl('vol', 'Volum', 0, 1, { fmt: (v) => Math.round(v * 100) + '%' })); },
    };
    sections.forEach((n) => root.append(S_[n]()));
    return { el: root, sync() { syncs.forEach((f) => f()); } };
  }

  function arpUI(rig) {
    const a = rig.arp, st = a.st;
    const toggle = () => { st.on = !st.on; rig.synth.allOff(); rig.kb.releaseAll(); a.clear(); if (st.on) a.start(); else a.stop(); pressed(onBtn, st.on); onBtn.textContent = st.on ? 'Arpegiator: pornit' : 'Arpegiator: oprit'; };
    const onBtn = h('button.btn', { type: 'button', onclick: toggle }, 'Arpegiator: oprit');
    pressed(onBtn, false);
    const latch = h('button.btn', { type: 'button', onclick() { a.setLatch(!st.latch); pressed(latch, st.latch); } }, 'Latch (ține acordul)'); pressed(latch, false);
    const sel = (label, key, opts, conv) => { const s = h('select.input', { 'aria-label': label, onchange() { st[key] = conv(s.value); } }, opts.map(([v, t]) => h('option', { value: v }, t))); s.value = String(st[key]); return h('label.field', label, s); };
    const rng = (label, key, min, max, step, fmt) => { const out = h('output', fmt(st[key])), i = h('input', { type: 'range', min, max, step, value: st[key], 'aria-label': label, oninput() { st[key] = Number(i.value); out.textContent = fmt(st[key]); } }); return h('label.field', h('span.sint-lab', label, out), i); };
    rig.arpToggle = toggle;
    return h('div.sint-sec', h('h4', 'Arpegiator'),
      h('div.sint-bar', onBtn, latch,
        sel('Model', 'pattern', [['up', 'Sus'], ['down', 'Jos'], ['updown', 'Sus-jos'], ['random', 'Aleator']], String),
        sel('Ritm', 'div', [['1', 'Pătrimi'], ['2', 'Optimi'], ['4', 'Șaisprezecimi']], Number),
        sel('Octave', 'oct', [['1', '1 octavă'], ['2', '2 octave'], ['3', '3 octave']], Number),
        rng('Tempo', 'bpm', 60, 200, 1, (v) => v + ' BPM'), rng('Lungimea notei (gate)', 'gate', 0.2, 1, 0.05, (v) => Math.round(v * 100) + '%')),
      h('p.small.muted', 'Ține apăsate una sau mai multe clape (un acord): arpegiatorul le cântă pe rând, în ritm.'));
  }

  /* ------------------------------------------------------------------ rig = sintetizator + clapier + arpegiator */
  function makeRig(o) {
    const synth = new Synth(o.p), rig = { synth, listeners: [] };
    rig.arp = new Arp(synth, { step: (m, ms) => rig.kb.flash(m, Math.max(60, ms)) });
    rig.kb = Keyboard({ lo: o.lo, hi: o.hi, shift: o.shift, down: (m) => rig.down(m), up: (m) => rig.up(m), onShift: () => rig.syncOct && rig.syncOct() });
    rig.info = h('span.sint-info.muted', 'Apasă o clapă.');
    rig.down = (m) => {
      if (rig.arp.st.on) rig.arp.press(m); else synth.noteOn(m);
      rig.kb.light(m, true); rig.info.textContent = full(m) + ' · ' + fmtHz(hz(m)) + ' · MIDI ' + m;
      rig.listeners.forEach((f) => f(m));
    };
    rig.up = (m) => { if (rig.arp.st.on) rig.arp.release(m); else synth.noteOff(m); rig.kb.light(m, false); };
    const octLab = h('span.small.muted'), upd = () => { const r = rig.kb.range(); octLab.textContent = 'Clapier: ' + M.ro(r[0]) + oct(r[0]) + ' – ' + M.ro(r[1]) + oct(r[1]); }; rig.syncOct = upd;
    const bar = h('div.row', o.shift && h('button.btn', { type: 'button', 'aria-label': 'Octavă mai jos', onclick() { rig.kb.shift(-1); upd(); } }, 'Octavă −'), o.shift && h('button.btn', { type: 'button', 'aria-label': 'Octavă mai sus', onclick() { rig.kb.shift(1); upd(); } }, 'Octavă +'), o.shift && octLab, rig.info);
    upd();
    rig.block = h('div.col', { style: { gap: '8px' } }, rig.kb.el, bar,
      h('p.small.muted', { style: { margin: 0 } }, 'Mouse sau atingere pe clape; de la tastatură: ', h('kbd', 'A W S E D F T G Y H U J K O L P'), o.shift ? [' (', h('kbd', 'Z'), '/', h('kbd', 'X'), ' schimbă octava).'] : '.'));
    S.onLeave(() => { rig.arp.stop(); synth.dispose(); });
    return rig;
  }

  /* cfg: p, lo, hi, shift, pre(stage, rig), views[], sections[], arp, post(stage, rig) */
  function build(el, cfg) {
    const stage = h('div.stage'); el.append(stage);
    const rig = makeRig({ p: cfg.p, lo: cfg.lo || 60, hi: cfg.hi || 76, shift: cfg.shift });
    rig.stage = stage;
    if (cfg.pre) cfg.pre(stage, rig);
    if (cfg.views && cfg.views.length) stage.append(h('div.sint-views', cfg.views.map((v) => viewEl(v, rig.synth))));
    if (cfg.sections && cfg.sections.length) { rig.panel = panel(rig.synth, cfg.sections); stage.append(rig.panel.el); }
    if (cfg.arp) stage.append(arpUI(rig));
    if (cfg.post) cfg.post(stage, rig);
    stage.append(rig.block);
    return rig;
  }

  /* ------------------------------------------------------------------ presetări */
  const PRESETS = [
    { id: 'lead', name: 'Lead clasic', note: 'Dinte de fierăstrău, filtru semi-deschis și un vibrato discret: sunetul de melodie.', p: mkP({ wave: 'sawtooth', cutoff: 3200, q: 4, fenv: 900, a: 0.01, d: 0.25, s: 0.7, r: 0.25, lfoTarget: 'pitch', lfoRate: 5.5, lfoDepth: 0.12 }) },
    { id: 'bas', name: 'Bas rotund', note: 'O octavă mai jos, cutoff mic, anvelopă de filtru scurtă: „bumm” cu un pic de atac.', p: mkP({ wave: 'sawtooth', oct: -1, cutoff: 420, q: 6, fenv: 2400, a: 0.003, d: 0.22, s: 0.35, r: 0.12 }) },
    { id: 'pad', name: 'Pad lent', note: 'Două oscilatoare ușor dezacordate, atac și eliberare lungi, filtru care respiră încet.', p: mkP({ wave: 'sawtooth', detune: 14, cutoff: 1500, q: 2, a: 0.9, d: 1, s: 0.8, r: 1.8, lfoTarget: 'cut', lfoRate: 0.3, lfoDepth: 0.25 }) },
    { id: 'pluck', name: 'Pluck scurt', note: 'Susținere zero: nota „moare” singură, iar filtrul se închide repede după atac.', p: mkP({ wave: 'sawtooth', cutoff: 700, q: 3, fenv: 3000, a: 0.003, d: 0.28, s: 0, r: 0.25 }) },
    { id: 'orga', name: 'Orgă', note: 'Armonici alese manual (1, 2, 3, 4, 6, 8), fără filtrare, susținere maximă.', p: mkP({ wave: 'custom', parts: [1, 0.8, 0.6, 0.4, 0, 0.3, 0, 0.2], cutoff: 9000, q: 0, a: 0.01, d: 0.05, s: 1, r: 0.08 }) },
    { id: 'clopot', name: 'Clopoței (sinus)', note: 'Sinus pur, o octavă mai sus, cădere lungă: un sunet curat, ca un clopoțel.', p: mkP({ wave: 'sine', oct: 1, cutoff: 12000, q: 0, a: 0.002, d: 1.4, s: 0, r: 1.4 }) },
    { id: 'wah', name: 'Wah automat', note: 'LFO-ul mișcă filtrul de două-trei ori pe secundă, cu rezonanță mare.', p: mkP({ wave: 'sawtooth', cutoff: 900, q: 10, a: 0.01, d: 0.2, s: 0.8, r: 0.2, lfoTarget: 'cut', lfoRate: 2.5, lfoDepth: 0.5 }) },
    { id: 'tremolo', name: 'Pian electric cu tremolo', note: 'Triunghi blând, cădere medie, LFO pe volum.', p: mkP({ wave: 'triangle', cutoff: 6000, q: 0, a: 0.005, d: 0.9, s: 0.25, r: 0.4, lfoTarget: 'amp', lfoRate: 5, lfoDepth: 0.5 }) },
  ];
  const PRE = { clean: mkP({ cutoff: 12000, q: 0, a: 0.01, d: 0.1, s: 0.9, r: 0.15 }) };
  const preset = (id) => PRESETS.find((x) => x.id === id);
  const safeP = (o) => { const p = Object.assign({}, DEF, o || {}); if (!Array.isArray(p.parts) || p.parts.length < 2) p.parts = DEF.parts.slice(); return p; };

  function randomPatch() {
    return mkP({ wave: pick(['sine', 'triangle', 'sawtooth', 'square']), oct: pick([-1, 0, 0, 1]), detune: pick([0, 0, 8, 16]), cutoff: rlog(250, 7000), q: rnd(0, 12), fenv: pick([0, 0, 1200, 2400, 3600]), a: rlog(0.003, 1), d: rlog(0.08, 1.5), s: pick([0, 0.3, 0.6, 1]), r: rlog(0.08, 1.8), lfoTarget: pick(['pitch', 'cut', 'amp']), lfoRate: rlog(0.5, 9), lfoDepth: pick([0, 0, 0.15, 0.4]) });
  }

  function fullSynth(el, o) {
    o = o || {};
    const start = o.persist ? safeP(S.store.get(K('patch'), null) || PRESETS[0].p) : PRESETS[0].p;
    const rig = build(el, {
      p: start, lo: 48, hi: 72, shift: true, views: ['scope', 'spectrum', 'filter', 'env'], sections: ['osc', 'filter', 'fenv', 'env', 'lfo', 'vol'], arp: true,
      pre(stage, r) {
        const sel = h('select.input', { 'aria-label': 'Presetare', onchange() { const pr = preset(sel.value); if (pr) load(pr.p, pr.note); } }, h('option', { value: '' }, 'Alege o presetare…'), PRESETS.map((x) => h('option', { value: x.id }, x.name)));
        const note = h('span.small.muted', 'Modifică orice buton și ascultă diferența.');
        const load = (p, msg) => { r.synth.allOff(); r.synth.setAll(safeP(p)); r.panel.sync(); note.textContent = msg; };
        stage.append(h('div.sint-bar', h('label.field', 'Presetare', sel), h('button.btn', { type: 'button', onclick() { sel.value = ''; load(randomPatch(), 'Sunet aleatoriu: ascultă-l, apoi schimbă câte un buton ca să-i înțelegi construcția.'); } }, 'Sunet aleatoriu'), h('button.btn', { type: 'button', onclick() { sel.value = ''; load(PRE.clean, 'Sunet de pornire: fără filtrare, fără modulație.'); } }, 'Resetează'), note));
      },
    });
    if (o.persist) rig.synth.onChange(() => S.store.set(K('patch'), rig.synth.p));
    return rig;
  }

  /* ------------------------------------------------------------------ melodii și redare */
  const parse = (s) => s.split(/\s+/).map((t) => { const [n, b] = t.split(':'); return { m: M.midi(n), b: Number(b) }; });
  const PIECES = [
    { id: 'oda', title: 'Oda bucuriei (Beethoven, tema)', tag: 'domeniul public', bpm: 100, notes: parse('E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2'), hint: 'Do major, doar clapele albe Do–Sol. Tema începe pe Mi.' },
    { id: 'clair', title: 'Au clair de la lune (cântec popular francez)', tag: 'domeniul public', bpm: 90, notes: parse('C4:1 C4:1 C4:1 D4:1 E4:2 D4:2 C4:1 E4:1 D4:1 D4:1 C4:4'), hint: 'Cinci clape albe consecutive: Do Re Mi.' },
    { id: 'mary', title: 'Mary Had a Little Lamb (cântec pentru copii)', tag: 'domeniul public', bpm: 100, notes: parse('E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:2 D4:1 D4:1 D4:2 E4:1 G4:1 G4:2 E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 E4:1 D4:1 C4:4'), hint: 'Pune degetele pe Do–Sol: câte un deget pe clapă.' },
  ];
  const BASS = (() => { const r = [45, 43, 41, 40], pat = [0, 0, 12, 0, 0, 7, 12, 7], out = []; r.forEach((root) => pat.forEach((o) => out.push({ m: root + o, b: 0.5 }))); return out; })();
  const ARPG = (() => { const ch = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]], pat = [0, 1, 2, 1, 0, 1, 2, 1], out = []; ch.forEach((c) => pat.forEach((i) => out.push({ m: c[i], b: 0.5 }))); return out; })();
  const ORIGINALS = [
    { id: 'bas', title: 'Linie de bas în la minor (motiv original)', tag: 'original', bpm: 100, preset: 'bas', notes: BASS, hint: 'Rădăcinile La–Sol–Fa–Mi, cu octavă și cvintă. Merge cu presetarea „Bas rotund”.' },
    { id: 'arp', title: 'Arpegii pe La minor – Fa – Do – Sol (motiv original)', tag: 'original', bpm: 110, preset: 'pluck', notes: ARPG, hint: 'Fiecare acord e cântat jos–sus–jos, ca un arpegiator. Merge cu „Pluck scurt”.' },
  ];

  function playSeq(rig, notes, bpm, onEnd) {
    const c = A.ctx(), spb = 60 / bpm; let t0 = c.currentTime + 0.12, i = 0, timer = null, stopped = false; const starts = []; let tb = 0;
    notes.forEach((n) => { starts.push(tb); tb += n.b; });
    const total = t0 + tb * spb;
    const stop = (natural) => { if (stopped) return; stopped = true; clearInterval(timer); if (!natural) rig.synth.allOff(); onEnd && onEnd(); };
    timer = setInterval(() => {
      const now = A.ctx().currentTime;
      while (i < notes.length && t0 + starts[i] * spb < now + 0.15) {
        const n = notes[i], when = t0 + starts[i] * spb;
        rig.synth.noteOn(n.m, { when, dur: Math.max(0.08, n.b * spb * 0.85) });
        setTimeout(() => { if (!stopped) rig.kb.flash(n.m, Math.max(80, n.b * spb * 800)); }, Math.max(0, (when - now) * 1000)); i++;
      }
      if (now > total + 0.3) stop(true);
    }, 25);
    S.onLeave(() => stop(false));
    return { stop: () => stop(false) };
  }

  function Tutor(rig, status) {
    let seq = null, i = 0, errs = 0, title = '';
    const show = () => {
      if (!seq) { rig.kb.target(null); return; }
      rig.kb.target(seq[i].m);
      status.textContent = title + ': nota ' + (i + 1) + ' din ' + seq.length + ' → ' + full(seq[i].m) + (errs ? ' · greșeli: ' + errs : '');
    };
    rig.listeners.push((m) => {
      if (!seq) return;
      if (m === seq[i].m) { i++; if (i >= seq.length) { const best = S.store.get(K('best.' + title), null), ok = best == null || errs < best; if (ok) S.store.set(K('best.' + title), errs); status.textContent = 'Bravo! Ai cântat „' + title + '” până la capăt, cu ' + errs + (errs === 1 ? ' greșeală' : ' greșeli') + (ok ? ' (cel mai bun rezultat al tău).' : '.'); seq = null; rig.kb.target(null); } else show(); }
      else { errs++; show(); }
    });
    return { start(notes, t) { seq = notes; title = t; i = 0; errs = 0; show(); }, cancel() { seq = null; rig.kb.target(null); status.textContent = ''; } };
  }

  /* ------------------------------------------------------------------ lecții: demo-uri */
  function chainDemo(el) {
    build(el, {
      p: PRESETS[0].p, lo: 60, hi: 76,
      pre(stage, rig) {
        const blk = (t, s) => h('div.sint-blk', h('b', t), h('span', s)), arrow = () => h('span.sint-arrow', '→');
        const blks = [blk('Oscilator', 'face unda brută'), blk('Filtru', 'taie înaltele'), blk('Amplificator', 'volumul în timp'), blk('Ieșire', 'difuzor')];
        stage.append(h('div.sint-chain', blks.flatMap((b, i) => (i ? [arrow(), b] : [b]))),
          h('p.small.muted', { style: { margin: 0 } }, 'ADSR comandă amplificatorul (și, opțional, filtrul). LFO mișcă lent înălțimea, filtrul sau volumul.'));
        rig.listeners.push(() => blks.forEach((b, i) => setTimeout(() => { b.classList.add('hot'); setTimeout(() => b.classList.remove('hot'), 300); }, i * 90)));
      },
    });
  }
  function findDemo(el) {
    build(el, {
      p: PRE.clean, lo: 60, hi: 76,
      post(stage, rig) {
        const names = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], semis = [0, 2, 4, 5, 7, 9, 11]; let target = 0;
        const fb = h('p.sint-fb', { 'aria-live': 'polite' }, ''), q = h('strong', ''), ok = { n: 0, t: 0 };
        const next = () => { target = Math.floor(Math.random() * 7); q.textContent = 'Găsește clapa ' + names[target] + ' (' + 'CDEFGAB'[target] + ')'; };
        rig.listeners.push((m) => {
          const good = mod12(m) === semis[target]; ok.t++; if (good) ok.n++;
          fb.textContent = good ? 'Corect! ' + full(m) + '. Scor: ' + ok.n + ' din ' + ok.t + '.' : 'Ai apăsat ' + full(m) + '. Caută ' + names[target] + ' — e clapa albă din stânga celor două (sau trei) clape negre, după caz. Scor: ' + ok.n + ' din ' + ok.t + '.';
          if (good) next();
        });
        next(); stage.append(h('div.col', { style: { gap: '4px' } }, q, fb));
      },
    });
  }
  function waveDemo(el) {
    build(el, { p: mkP({ wave: 'sine', cutoff: 12000, q: 0, a: 0.01, d: 0.1, s: 0.9, r: 0.15 }), lo: 48, hi: 72, views: ['scope', 'spectrum'], sections: ['wavesec'] });
  }
  function odaDemo(el) {
    const piece = PIECES[0];
    build(el, {
      p: PRESETS[0].p, lo: 60, hi: 72,
      post(stage, rig) {
        const status = h('p.sint-fb', { 'aria-live': 'polite' }, 'Apasă „Învață” și cântă clapa verde.'), tutor = Tutor(rig, status); let player = null;
        const stopPlay = () => { if (player) { player.stop(); player = null; } };
        stage.append(h('div.sint-bar',
          h('button.btn.primary', { type: 'button', onclick() { stopPlay(); tutor.cancel(); player = playSeq(rig, piece.notes, piece.bpm, () => (player = null)); status.textContent = 'Ascultă melodia, apoi încearcă singur.'; } }, 'Ascultă'),
          h('button.btn', { type: 'button', onclick() { stopPlay(); tutor.start(piece.notes, piece.title); } }, 'Învață (clapele se luminează)'),
          h('button.btn', { type: 'button', onclick() { stopPlay(); tutor.cancel(); status.textContent = 'Oprit.'; } }, 'Oprește')), status);
      },
    });
  }
  function harmDemo(el) {
    build(el, {
      p: mkP({ wave: 'custom', parts: [1, 0, 0, 0, 0, 0, 0, 0], cutoff: 14000, q: 0, a: 0.01, d: 0.1, s: 0.9, r: 0.15 }), lo: 48, hi: 72, views: ['scope', 'spectrum'],
      pre(stage, rig) {
        const sl = [];
        const set = (arr) => { rig.synth.set('wave', 'custom'); rig.synth.set('parts', arr.slice()); sl.forEach((i, k) => (i.value = Math.round(arr[k] * 100))); };
        const harm = h('div.sint-harm', rig.synth.p.parts.map((v, k) => { const i = h('input', { type: 'range', min: 0, max: 100, step: 1, value: Math.round(v * 100), 'aria-label': 'Armonica ' + (k + 1), oninput() { const a = rig.synth.p.parts.slice(); a[k] = Number(i.value) / 100; rig.synth.set('parts', a); } }); sl.push(i); return h('label.field', 'H' + (k + 1) + (k ? ' · ' + (k + 1) + '×f' : ' · f'), i); }));
        const pre = (t, f) => h('button.btn', { type: 'button', onclick: () => set(f) }, t);
        const n8 = (f) => Array.from({ length: 8 }, (_, k) => f(k + 1));
        stage.append(h('div.sint-bar', pre('Sinus', n8((n) => (n === 1 ? 1 : 0))), pre('Dinte de fierăstrău', n8((n) => 1 / n)), pre('Pătrat', n8((n) => (n % 2 ? 1 / n : 0))), pre('Triunghi', n8((n) => (n % 2 ? 1 / (n * n) : 0))), pre('Doar impare egale', n8((n) => (n % 2 ? 0.6 : 0)))), harm);
      },
    });
  }
  function filterDemo(el, res) {
    const base = mkP({ wave: 'sawtooth', cutoff: res ? 900 : 2500, q: res ? 8 : 0, a: 0.01, d: 0.1, s: 1, r: 0.2 });
    build(el, {
      p: base, lo: 36, hi: 60, views: ['filter', 'spectrum'], sections: ['filter'],
      post(stage, rig) {
        let held = false, sweep = null, ph = 0;
        const hold = h('button.btn', { type: 'button', onclick() { held = !held; pressed(hold, held); if (held) rig.down(45); else rig.up(45); hold.textContent = held ? 'Ține nota: pornit (La 110 Hz)' : 'Ține nota (La 110 Hz)'; } }, 'Ține nota (La 110 Hz)'); pressed(hold, false);
        const sw = h('button.btn', { type: 'button', onclick() {
          if (sweep) { clearInterval(sweep); sweep = null; } else sweep = setInterval(() => { ph += 0.04; const v = 200 * Math.pow(30, 0.5 + 0.5 * Math.sin(ph)); rig.synth.set('cutoff', v); rig.panel.sync(); }, 40);
          pressed(sw, !!sweep); sw.textContent = sweep ? 'Baleiere automată: pornită' : 'Baleiere automată a cutoff-ului';
        } }, 'Baleiere automată a cutoff-ului'); pressed(sw, false);
        S.onLeave(() => { if (sweep) clearInterval(sweep); });
        stage.append(h('div.sint-bar', hold, sw));
      },
    });
  }
  function envDemo(el) {
    build(el, {
      p: mkP({ wave: 'sawtooth', cutoff: 2200, q: 1, a: 0.01, d: 0.3, s: 0.6, r: 0.4 }), lo: 48, hi: 72, views: ['env', 'scope'], sections: ['env'],
      pre(stage, rig) {
        const sets = [['Orgă (instant)', { a: 0.01, d: 0.05, s: 1, r: 0.08 }], ['Pluck (percutant)', { a: 0.003, d: 0.25, s: 0, r: 0.2 }], ['Pad (atac lent)', { a: 0.8, d: 0.5, s: 0.8, r: 1.4 }], ['Cădere lentă', { a: 0.005, d: 1.2, s: 0.2, r: 0.5 }], ['Eliberare lungă', { a: 0.02, d: 0.3, s: 0.7, r: 2.5 }]];
        stage.append(h('div.sint-bar', sets.map(([t, v]) => h('button.btn', { type: 'button', onclick() { rig.synth.setAll(v); rig.panel.sync(); } }, t))));
      },
    });
  }
  function lfoDemo(el) {
    build(el, {
      p: mkP({ wave: 'sawtooth', cutoff: 1800, q: 5, a: 0.02, d: 0.2, s: 0.9, r: 0.3, lfoTarget: 'pitch', lfoRate: 5.5, lfoDepth: 0.2 }), lo: 48, hi: 72, views: ['scope'], sections: ['lfo'],
      pre(stage, rig) {
        const sets = [['Vibrato lent', { lfoTarget: 'pitch', lfoRate: 5, lfoDepth: 0.15 }], ['Sirenă (vibrato exagerat)', { lfoTarget: 'pitch', lfoRate: 1, lfoDepth: 1 }], ['Tremolo', { lfoTarget: 'amp', lfoRate: 6, lfoDepth: 0.6 }], ['Wah', { lfoTarget: 'cut', lfoRate: 2, lfoDepth: 0.6, cutoff: 800, q: 10 }], ['Fără LFO', { lfoDepth: 0 }]];
        stage.append(h('div.sint-bar', sets.map(([t, v]) => h('button.btn', { type: 'button', onclick() { rig.synth.setAll(v); rig.panel.sync(); } }, t))));
      },
    });
  }
  function fenvDemo(el) {
    build(el, {
      p: mkP({ wave: 'sawtooth', cutoff: 400, q: 6, fenv: 2400, a: 0.005, d: 0.3, s: 0.2, r: 0.2 }), lo: 36, hi: 60, views: ['filter', 'env'], sections: ['filter', 'fenv', 'env'],
      pre(stage, rig) {
        const sets = [['„Wow” de bas', { cutoff: 300, q: 8, fenv: 3000, a: 0.005, d: 0.35, s: 0.1, r: 0.2 }], ['Pluck', { cutoff: 700, q: 3, fenv: 3000, a: 0.003, d: 0.28, s: 0, r: 0.25 }], ['Deschidere lentă', { cutoff: 300, q: 4, fenv: 3600, a: 1.2, d: 0.5, s: 1, r: 0.6 }], ['Fără anvelopă pe filtru', { fenv: 0 }]];
        stage.append(h('div.sint-bar', sets.map(([t, v]) => h('button.btn', { type: 'button', onclick() { rig.synth.setAll(v); rig.panel.sync(); } }, t))));
      },
    });
  }
  function arpDemo(el) {
    build(el, {
      p: preset('pluck').p, lo: 48, hi: 72, arp: true,
      post(stage, rig) {
        stage.append(h('div.sint-bar', h('button.btn', { type: 'button', onclick() { if (!rig.arp.st.on) rig.arpToggle(); rig.arp.setLatch(true); [60, 64, 67].forEach((m) => rig.arp.press(m)); [60, 64, 67].forEach((m) => rig.arp.release(m)); } }, 'Pornește un acord Do major (Do–Mi–Sol)'), h('span.small.muted', 'Apoi schimbă modelul, ritmul și octavele.')));
      },
    });
  }
  function recipeDemo(el) {
    const rig = fullSynth(el, {});
    const recipes = [
      ['bas', 'Bas', 'Dinte de fierăstrău, o octavă mai jos. Cutoff mic (~400 Hz), rezonanță medie, anvelopa filtrului deschide scurt. Atac aproape zero, susținere mică.'],
      ['lead', 'Lead', 'Dinte de fierăstrău sau pătrat, cutoff mediu, susținere mare. Adaugă vibrato lent din LFO pe înălțime.'],
      ['pad', 'Pad', 'Două oscilatoare dezacordate (detune), atac și eliberare lungi, cutoff moale; un LFO foarte lent pe filtru.'],
      ['pluck', 'Pluck', 'Susținere zero și cădere scurtă; anvelopa filtrului dă „ciupitura” de la început.'],
    ];
    el.append(h('h3', 'Rețete de pornit'), h('div.sint-recipes', recipes.map(([id, t, d]) => h('div.card', h('strong', t), h('p.small', { style: { margin: 0 } }, d), h('button.btn', { type: 'button', onclick() { rig.synth.allOff(); rig.synth.setAll(preset(id).p); rig.panel.sync(); } }, 'Încarcă rețeta')))),
      h('p.note', 'Provocare: pornește de la „Resetează” și construiește singur un bas, apoi un pad. Compară cu rețetele și schimbă pe rând câte un singur buton.'));
    return rig;
  }

  /* ------------------------------------------------------------------ lecții */
  const lessons = [
    { id: 'ce-este', title: 'Ce este un sintetizator subtractiv', level: 1, minutes: 5,
      html: '<p>Un <b>sintetizator</b> este un instrument electronic care <i>produce</i> sunetul în loc să-l înregistreze. În sinteza <b>subtractivă</b> (cea mai răspândită) pornești de la un sunet bogat în armonici și apoi <i>scazi</i> din el, filtrând.</p><p>Drumul semnalului arată mereu la fel:</p><ol><li><b>Oscilatorul</b> generează o undă periodică (sinus, triunghi, dinte de fierăstrău sau pătrat) la înălțimea clapei apăsate.</li><li><b>Filtrul</b> (aici low-pass) taie frecvențele înalte, deci schimbă timbrul.</li><li><b>Amplificatorul</b> comandat de o <b>anvelopă ADSR</b> dă forma în timp a sunetului: percutant, lent sau ținut.</li></ol><p>Peste ele vine <b>LFO</b>-ul: un oscilator lent care mișcă înălțimea (vibrato), filtrul (wah) sau volumul (tremolo).</p><p>Încearcă mai jos: apasă clape și urmărește blocurile care se aprind.</p>',
      demo: chainDemo },
    { id: 'clapier', title: 'Clapierul: note, octave, semitonuri', level: 1, minutes: 6,
      html: '<p>Clapierul are 12 clape într-o octavă: 7 albe (Do Re Mi Fa Sol La Si) și 5 negre (diezi ♯ / bemoli ♭). Între două clape vecine, albe sau negre, e un <b>semiton</b>. Între Mi–Fa și Si–Do nu există clapă neagră.</p><p>Când treci la aceeași notă o <b>octavă</b> mai sus, frecvența se dublează. La (A4) are 440 Hz, deci La de o octavă mai sus are 880 Hz. Do din mijlocul clapierului este Do4 (C4), numărul MIDI 60; La4 este MIDI 69.</p><p>Tastele calculatorului sunt un mic clapier: rândul <kbd>A S D F G H J K</kbd> sunt clapele albe, iar <kbd>W E T Y U</kbd> cele negre.</p>',
      demo: findDemo },
    { id: 'oscilator', title: 'Oscilatorul și cele patru forme de undă', level: 1, minutes: 8,
      html: '<p>Forma undei decide „materia primă” a timbrului:</p><ul><li><b>Sinus</b>: sunet curat, fără armonici deasupra fundamentalei. Blând, „flautat”.</li><li><b>Triunghi</b>: doar armonici impare, foarte slabe (1/n²). Încă blând, puțin mai viu decât sinusul.</li><li><b>Pătrat</b>: doar armonici impare, mai puternice (1/n). Sunet „scobit”, apropiat de registrul grav al clarinetului.</li><li><b>Dinte de fierăstrău</b>: toate armonicele (1/n). Cel mai strălucitor; punctul de plecare pentru bas, lead și pad.</li></ul><p>Observă spectrul: fiecare bară verticală este o armonică (multiplu al frecvenței clapei). Alege rând pe rând fiecare undă și cântă aceeași notă.</p>',
      demo: waveDemo },
    { id: 'prima-melodie', title: 'Prima melodie: Oda bucuriei', level: 1, minutes: 8,
      html: '<p>Tema din <b>Oda bucuriei</b> (Beethoven, Simfonia a IX-a) se cântă numai cu clape albe, între Do4 și Sol4 – ideală pentru prima piesă. Mergi pe pași apropiați: de la Mi urci la Fa și Sol, apoi cobori treptat până la Do.</p><p>Notația: <b>Mi Mi Fa Sol · Sol Fa Mi Re · Do Do Re Mi · Mi. Re Re</b> și apoi <b>Mi Mi Fa Sol · Sol Fa Mi Re · Do Do Re Mi · Re. Do Do</b> („Mi.” = notă punctată, mai lungă).</p><p>Apasă „Învață”: clapa verde arată nota următoare și numără greșelile. Începe încet; ritmul vine după note.</p>',
      demo: odaDemo },
    { id: 'armonici', title: 'Armonici: din ce e făcut un timbru', level: 2, minutes: 9,
      html: '<p>Orice sunet periodic este o sumă de <b>armonici</b>: sinusuri la frecvențele f, 2f, 3f, 4f… Dacă fundamentala (f) este 110 Hz, armonicele sunt 220, 330, 440 Hz etc. Ce diferențiază vocea de o flaut sau o trompetă este în mare parte <i>cât de puternice</i> sunt armonicele.</p><p>Mai jos construiești singur o undă (sinteză aditivă): fiecare cursor este amplitudinea unei armonici. Butoanele de presetare reproduc undele clasice: pătratul are doar armonici impare (1, 3, 5…), dinte de fierăstrău le are pe toate, cu amplitudine 1/n.</p><p>Notă: la presetarea „Triunghi”, fazele alternante ale undei reale nu sunt redate, dar spectrul (și deci timbrul) este practic același.</p>',
      demo: harmDemo },
    { id: 'filtru', title: 'Filtrul low-pass și cutoff-ul', level: 2, minutes: 9,
      html: '<p>Filtrul <b>low-pass</b> lasă să treacă frecvențele joase și atenuează tot ce e deasupra unei frecvențe numite <b>cutoff</b> (frecvența de tăiere). Pe măsură ce închizi filtrul (cutoff mai mic), armonicele înalte dispar și sunetul devine mai întunecat, „înfundat”; deschis, sunetul e strălucitor.</p><p>Aici filtrul scade cu 12 dB pe octavă peste cutoff (un filtru cu doi poli; unele sintetizatoare clasice au 24 dB/octavă, deci taie mai abrupt).</p><p>Apasă „Ține nota”, mișcă cursorul de cutoff și urmărește cum dispar armonicele în spectru. „Baleierea automată” face același lucru pentru tine.</p>',
      demo: (el) => filterDemo(el, false) },
    { id: 'rezonanta', title: 'Rezonanța: accent la cutoff', level: 2, minutes: 7,
      html: '<p><b>Rezonanța</b> (sau Q) amplifică frecvențele din jurul cutoff-ului, creând un „deal” pe curba filtrului. La valori mici filtrul e neutru; la valori medii sunetul capătă caracter „nazal”, vocal; la valori mari apare un fluierat accentuat când cutoff-ul se mișcă.</p><p>Aici rezonanța se măsoară în dB: este aproximativ înălțimea vârfului de la cutoff. Valorile mari pot fi tari: ține volumul moderat.</p><p>Încearcă: pornește baleierea cu rezonanța la 0, apoi la 8, apoi la 15 dB și compară.</p>',
      demo: (el) => filterDemo(el, true) },
    { id: 'adsr', title: 'Anvelopa ADSR', level: 2, minutes: 10,
      html: '<p>Anvelopa spune cum evoluează volumul în timp, de la apăsarea clapei până la ridicarea ei. Are patru parametri:</p><ul><li><b>A – Atac (Attack)</b>: timpul de la apăsare până la volumul maxim.</li><li><b>D – Cădere (Decay)</b>: timpul în care volumul coboară de la maxim la nivelul de susținere.</li><li><b>S – Susținere (Sustain)</b>: un <i>nivel</i> (nu un timp!) la care rămâne sunetul cât timp ții clapa.</li><li><b>R – Eliberare (Release)</b>: timpul în care sunetul se stinge după ce ridici clapa.</li></ul><p>Orga: atac scurt, susținere maximă. Pluck (corzi ciupite, clopote): susținere zero. Pad: atac lung. Alege presetările și apasă clape scurte și lungi ca să auzi diferența.</p>',
      demo: envDemo },
    { id: 'lfo', title: 'LFO: vibrato, tremolo, wah', level: 2, minutes: 9,
      html: '<p><b>LFO</b> (Low Frequency Oscillator) este un oscilator atât de lent (de obicei sub ~20 Hz) încât nu-l auzi ca ton, ci ca <i>mișcare</i>. Îl legi la un parametru:</p><ul><li><b>Pe înălțime</b> → <b>vibrato</b> (în general 4–7 Hz, adâncime mică).</li><li><b>Pe volum</b> → <b>tremolo</b>.</li><li><b>Pe cutoff</b> → <b>wah</b> sau „respirație” a filtrului.</li></ul><p>Doi parametri contează: <b>viteza</b> (cât de repede se mișcă) și <b>adâncimea</b> (cât de mult). Încearcă butoanele rapide, apoi reglează singur viteza și adâncimea.</p>',
      demo: lfoDemo },
    { id: 'anvelopa-filtru', title: 'Anvelopa filtrului: sunetul care „vorbește”', level: 3, minutes: 8,
      html: '<p>Același ADSR poate comanda și <b>filtrul</b>: la fiecare notă, cutoff-ul se deschide în atac și se închide în cădere. Cursorul „Cât deschide ADSR filtrul” spune cu câte octave se deschide.</p><p>Acesta este secretul basurilor care „latră” („wow”) și al sunetelor pluck: sunetul începe strălucitor și se întunecă imediat, ca la un instrument real, la care armonicele înalte se sting primele. Cu un atac lung obții efectul invers: deschidere lentă.</p><p>Încearcă butoanele rapide și compară cu „Fără anvelopă pe filtru”.</p>',
      demo: fenvDemo },
    { id: 'arpegiator', title: 'Arpegiatorul', level: 3, minutes: 9,
      html: '<p>Un <b>arpegiator</b> cântă notele acordului ținut apăsat <i>pe rând</i>, în ritm, în loc să le cânte deodată. Este baza multor linii electronice.</p><ul><li><b>Model</b>: sus, jos, sus-jos sau aleator.</li><li><b>Ritm</b>: pătrimi, optimi sau șaisprezecimi, la tempoul (BPM) ales.</li><li><b>Octave</b>: repetă acordul cu 1, 2 sau 3 octave în sus.</li><li><b>Gate</b>: cât din durata pasului ține fiecare notă (scurt = staccato).</li><li><b>Latch</b>: acordul rămâne activ și după ce ridici degetele.</li></ul><p>Pornește arpegiatorul, apasă Do–Mi–Sol și schimbă pe rând setările.</p>',
      demo: arpDemo },
    { id: 'sunet-de-la-zero', title: 'Construiește un sunet de la zero', level: 3, minutes: 12,
      html: '<p>Acum ai toate blocurile. O metodă de lucru care funcționează:</p><ol><li>Alege <b>unda</b> și octava.</li><li>Reglează <b>cutoff</b> și <b>rezonanța</b> până când timbrul e aproape bun.</li><li>Fă <b>ADSR</b>-ul să se potrivească rolului (bas, lead, pad, pluck).</li><li>Adaugă <b>anvelopa filtrului</b> pentru mișcare la fiecare notă.</li><li>La final, un strop de <b>LFO</b> pentru viață și, la nevoie, un <b>arpegiator</b>.</li></ol><p>Schimbă câte un singur parametru odată: așa înveți ce face fiecare. Mai jos ai sintetizatorul complet și patru rețete de pornit.</p>',
      demo: recipeDemo },
  ];

  /* ------------------------------------------------------------------ tab: Antrenament */
  function gameShell(title, intro, key) {
    const st = { ok: 0, n: 0, streak: 0, best: S.store.get(K('rec.' + key), 0) };
    const out = h('p.small.muted'), fb = h('p.sint-fb', { 'aria-live': 'polite' }, ''), card = h('div.card', h('h3', { style: { margin: 0 } }, title), h('p.muted', { style: { margin: 0 } }, intro));
    const upd = () => (out.textContent = 'Corecte: ' + st.ok + ' din ' + st.n + ' · Serie: ' + st.streak + ' · Cea mai lungă serie: ' + st.best);
    const rec = (ok) => { st.n++; if (ok) { st.ok++; st.streak++; if (st.streak > st.best) { st.best = st.streak; S.store.set(K('rec.' + key), st.best); } } else st.streak = 0; upd(); };
    upd(); return { card, rec, out, fb };
  }
  const NOP = { oct: 0, detune: 0, fenv: 0, q: 0, cutoff: 9000, a: 0.01, d: 0.1, s: 1, r: 0.15 };

  function renderTrain(el) {
    const gs = new Synth(PRE.clean); S.onLeave(() => gs.dispose());
    const cards = h('div.col');

    // 1. forma de undă
    { const g = gameShell('Ce undă aud?', 'Se cântă o notă; spune ce formă de undă a produs-o. Indiciu: triunghiul e mai blând decât pătratul, iar fierăstrăul e cel mai strălucitor.', 'wave');
      let ans = null, m = 48, locked = false; const names = { sine: 'Sinus', triangle: 'Triunghi', sawtooth: 'Dinte de fierăstrău', square: 'Pătrat' };
      const play = () => gs.noteOn(m, { dur: 1.2, p: Object.assign({}, NOP, { wave: ans }) });
      const nextQ = () => { ans = pick(Object.keys(names), ans); m = pick([45, 48, 52, 55, 57]); locked = false; g.fb.textContent = 'Ascultă și alege.'; play(); };
      const opts = Object.keys(names).map((w) => h('button.btn', { type: 'button', onclick() { if (!ans) return; if (locked) return; locked = true; const ok = w === ans; g.rec(ok); g.fb.className = 'sint-fb ' + (ok ? 'good' : 'bad'); g.fb.textContent = ok ? 'Corect: ' + names[ans] + '.' : 'Nu: era ' + names[ans] + '.'; } }, names[w]));
      g.card.append(h('div.sint-opts', opts), h('div.row', h('button.btn.primary', { type: 'button', onclick: nextQ }, 'Sunet nou'), h('button.btn', { type: 'button', onclick() { if (ans) { play(); } else nextQ(); } }, 'Repetă')), g.fb, g.out); cards.append(g.card); }

    // 2. mai deschis / mai închis
    { const g = gameShell('Care sunet e mai strălucitor?', 'Două note identice cu filtre diferite. Spune care are cutoff-ul mai mare (mai deschis).', 'bright');
      let first = true, locked = true, diff = 1;
      const diffSel = h('select.input', { 'aria-label': 'Dificultate', onchange() { diff = Number(diffSel.value); } }, h('option', { value: '2' }, 'Ușor (2 octave diferență)'), h('option', { value: '1', selected: true }, 'Mediu (1 octavă)'), h('option', { value: '0.5' }, 'Greu (jumătate de octavă)'));
      let c1 = 800, c2 = 1600;
      const play = () => { const t = A.ctx().currentTime; [c1, c2].forEach((cf, i) => gs.noteOn(48, { when: t + 0.05 + i * 1.1, dur: 0.85, p: Object.assign({}, NOP, { wave: 'sawtooth', cutoff: cf, q: 3 }) })); };
      const nextQ = () => { c1 = rlog(300, 4000); const dir = Math.random() < 0.5 ? 1 : -1; c2 = c1 * Math.pow(2, dir * diff); if (c2 < 150 || c2 > 9000) c2 = c1 * Math.pow(2, -dir * diff); first = c1 > c2; locked = false; g.fb.className = 'sint-fb'; g.fb.textContent = 'Ascultă cele două note, apoi alege.'; play(); };
      const ans = (isFirst) => { if (locked) return; locked = true; const ok = isFirst === first; g.rec(ok); g.fb.className = 'sint-fb ' + (ok ? 'good' : 'bad'); g.fb.textContent = (ok ? 'Corect. ' : 'Nu. ') + 'Prima nota: ' + fmtHz(c1) + ', a doua: ' + fmtHz(c2) + '.'; };
      g.card.append(h('label.field', 'Dificultate', diffSel), h('div.sint-opts', h('button.btn', { type: 'button', onclick: () => ans(true) }, 'Prima e mai strălucitoare'), h('button.btn', { type: 'button', onclick: () => ans(false) }, 'A doua e mai strălucitoare')), h('div.row', h('button.btn.primary', { type: 'button', onclick: nextQ }, 'Pereche nouă'), h('button.btn', { type: 'button', onclick: play }, 'Repetă')), g.fb, g.out);
      cards.append(g.card); }

    // 3. potrivește cutoff
    { const best0 = S.store.get(K('rec.match'), 0); let best = best0, target = 1000, tries = 0, total = 0, revealed = false;
      const card = h('div.card', h('h3', { style: { margin: 0 } }, 'Potrivește filtrul'), h('p.muted', { style: { margin: 0 } }, 'Ascultă ținta (un cutoff ascuns), apoi reglează cursorul până când sunetul tău se aude la fel. Apoi apasă „Verifică”.'));
      const fb = h('p.sint-fb', { 'aria-live': 'polite' }, ''), out = h('p.small.muted'), my = { v: 1000 };
      const slider = h('input', { type: 'range', min: 0, max: 1000, value: 500, 'aria-label': 'Cutoff-ul tău', oninput() { my.v = 150 * Math.pow(40, Number(slider.value) / 1000); lab.textContent = 'Cutoff-ul tău: ?'; } });
      const lab = h('span', 'Cutoff-ul tău: ?');
      const pl = (cf) => gs.noteOn(48, { dur: 1.1, p: Object.assign({}, NOP, { wave: 'sawtooth', cutoff: cf, q: 4 }) });
      const upd = () => (out.textContent = 'Runde: ' + tries + ' · Punctaj mediu: ' + (tries ? Math.round(total / tries) : 0) + ' din 100 · Cea mai bună rundă: ' + best);
      const nextQ = () => { target = rlog(250, 5000); revealed = false; fb.className = 'sint-fb'; fb.textContent = 'Ținta e ascunsă. Ascult-o și potrivește.'; pl(target); };
      card.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: nextQ }, 'Țintă nouă'), h('button.btn', { type: 'button', onclick: () => pl(target) }, 'Ascultă ținta'), h('button.btn', { type: 'button', onclick: () => pl(my.v) }, 'Ascultă-l pe al meu')),
        h('label.field', lab, slider), h('div.row', h('button.btn', { type: 'button', onclick() { if (revealed) return; revealed = true; const err = Math.abs(Math.log2(my.v / target)), pts = Math.max(0, Math.round(100 - 60 * err)); tries++; total += pts; if (pts > best) { best = pts; S.store.set(K('rec.match'), best); } fb.className = 'sint-fb ' + (pts >= 70 ? 'good' : 'bad'); fb.textContent = 'Ținta: ' + fmtHz(target) + ', al tău: ' + fmtHz(my.v) + ' (diferență ' + comma(err.toFixed(2)) + ' octave) → ' + pts + ' puncte.'; upd(); } }, 'Verifică')), fb, out);
      upd(); cards.append(card); }

    // 4. forma anvelopei
    { const g = gameShell('Ce anvelopă aud?', 'Nota se ține apăsată ~1 secundă și apoi se ridică degetul. Recunoaște tipul de anvelopă.', 'env');
      const T = { pluck: ['Percutant (susținere zero)', { a: 0.003, d: 0.22, s: 0, r: 0.15 }], organ: ['Orgă (ținut, oprire rapidă)', { a: 0.005, d: 0.05, s: 1, r: 0.06 }], pad: ['Pad (atac lent)', { a: 0.7, d: 0.3, s: 1, r: 0.5 }], tail: ['Eliberare lungă', { a: 0.01, d: 0.1, s: 1, r: 1.6 }] };
      let ans = null, locked = false;
      const play = () => gs.noteOn(55, { dur: 1.1, p: Object.assign({}, NOP, { wave: 'sawtooth', cutoff: 2500, q: 1 }, T[ans][1]) });
      const nextQ = () => { ans = pick(Object.keys(T), ans); locked = false; g.fb.className = 'sint-fb'; g.fb.textContent = 'Ascultă și alege.'; play(); };
      g.card.append(h('div.sint-opts', Object.keys(T).map((k) => h('button.btn', { type: 'button', onclick() { if (!ans || locked) return; locked = true; const ok = k === ans; g.rec(ok); g.fb.className = 'sint-fb ' + (ok ? 'good' : 'bad'); g.fb.textContent = ok ? 'Corect: ' + T[ans][0] + '.' : 'Nu: era ' + T[ans][0] + '.'; } }, T[k][0]))), h('div.row', h('button.btn.primary', { type: 'button', onclick: nextQ }, 'Sunet nou'), h('button.btn', { type: 'button', onclick() { if (ans) play(); else nextQ(); } }, 'Repetă')), g.fb, g.out); cards.append(g.card); }

    el.append(h('p.muted', 'Patru jocuri de ureche pentru sinteză. Ascultă cu atenție, nu doar ghici; seriile tale record se păstrează pe acest dispozitiv.'), cards);
  }

  /* ------------------------------------------------------------------ tab: Piese */
  function renderPieces(el) {
    el.append(h('p.muted', 'Melodii din domeniul public și motive originale, cântate cu sintetizatorul. „Învață” aprinde clapa următoare și numără greșelile.'));
    let player = null, tutor = null;
    const status = h('p.sint-fb', { 'aria-live': 'polite' }, 'Alege o piesă.');
    const rig = build(el, {
      p: PRESETS[0].p, lo: 60, hi: 76,
      pre(stage, r) {
        const sel = h('select.input', { 'aria-label': 'Presetare', onchange() { r.synth.allOff(); r.synth.setAll(safeP(preset(sel.value).p)); } }, PRESETS.map((x) => h('option', { value: x.id }, x.name)));
        stage.append(h('div.sint-bar', h('label.field', 'Sunet', sel)));
        r.sel = sel;
      },
      post(stage, r) { tutor = Tutor(r, status); stage.append(status); },
    });
    const stop = () => { if (player) { player.stop(); player = null; } };
    const list = h('div.col');
    const play = (pc, learn) => {
      stop(); tutor.cancel();
      if (pc.preset) { rig.sel.value = pc.preset; rig.synth.allOff(); rig.synth.setAll(safeP(preset(pc.preset).p)); }
      if (learn) { tutor.start(pc.notes, pc.title); return; }
      status.textContent = 'Se cântă: ' + pc.title; player = playSeq(rig, pc.notes, pc.bpm, () => { player = null; status.textContent = 'Gata.'; });
    };
    const row = (pc, learn) => h('div.card', h('div.row', h('strong', pc.title), h('span.chip', pc.tag)), h('p.small.muted', { style: { margin: 0 } }, pc.hint),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => play(pc, false) }, 'Ascultă'), learn && h('button.btn', { type: 'button', onclick: () => play(pc, true) }, 'Învață'), h('button.btn', { type: 'button', onclick() { stop(); tutor.cancel(); rig.synth.allOff(); status.textContent = 'Oprit.'; } }, 'Oprește')));
    list.append(h('h3', 'Melodii pentru învățat'), PIECES.map((p) => row(p, true)), h('h3', 'Motive originale (de ascultat și de imitat)'), ORIGINALS.map((p) => row(p, false)),
      h('p.note', 'Motivele originale sunt scurte buclă-exerciții compuse pentru acest curs; poți urmări clapele care se aprind și le poți reproduce după ureche.'));
    el.append(list);
  }

  /* ------------------------------------------------------------------ tab: Referințe */
  function renderRef(el) {
    const bars = (f) => h('div.sint-bars', Array.from({ length: 8 }, (_, k) => h('i', { style: { height: Math.max(0, f(k + 1)) * 52 + 'px' } })));
    const wt = h('table.sint-tbl', h('thead', h('tr', ['Undă', 'Armonici (1–8)', 'Amplitudini', 'Sunet și întrebuințări'].map((t) => h('th', t)))), h('tbody',
      [['Sinus', (n) => (n === 1 ? 1 : 0), 'doar fundamentala', 'curat, blând; sub-bas, clopote, tonuri de test'],
       ['Triunghi', (n) => (n % 2 ? 1 / (n * n) : 0), 'impare, 1/n²', 'rotund, discret; flaut-synth, pian electric'],
       ['Pătrat', (n) => (n % 2 ? 1 / n : 0), 'impare, 1/n', 'scobit, nazal; clarinet-synth, bas, lead'],
       ['Dinte de fierăstrău', (n) => 1 / n, 'toate, 1/n', 'strălucitor, bogat; pad, bas, lead, coarde-synth']].map(([n, f, a, d]) => h('tr', h('td', h('b', n)), h('td', bars(f)), h('td', a), h('td', d)))));
    const notes = Array.from({ length: 13 }, (_, i) => 60 + i);
    const nt = h('table.sint-tbl', h('thead', h('tr', ['Notă', 'Litera', 'MIDI', 'Frecvență'].map((t) => h('th', t)))), h('tbody', notes.map((m) => h('tr', h('td', M.ro(m) + oct(m)), h('td', M.name(m).replace('#', '♯')), h('td.num', m), h('td.num', comma(hz(m).toFixed(2)) + ' Hz')))));
    const gl = [['Oscilator', 'Sursa tonului; produce unda periodică.'], ['Armonică', 'Component sinusoidal la un multiplu întreg al fundamentalei.'], ['Filtru low-pass', 'Atenuează frecvențele peste cutoff.'], ['Cutoff', 'Frecvența de la care filtrul începe să taie.'], ['Rezonanță (Q)', 'Accentuează frecvențele din jurul cutoff-ului.'], ['ADSR', 'Atac, Cădere (decay), Susținere (nivel), Eliberare: forma în timp a sunetului.'], ['LFO', 'Oscilator lent care modulează un alt parametru.'], ['Detune', 'Dezacordare fină între două oscilatoare (în cenți; 100 cenți = un semiton) pentru un sunet mai gros.'], ['Polifonie', 'Mai multe note deodată; un sintetizator monofonic cântă o singură notă.'], ['Arpegiator', 'Cântă pe rând notele unui acord ținut.'], ['Latch', 'Păstrează acordul activ după ridicarea degetelor.'], ['Gate', 'Cât din durata unui pas ține nota.']];
    const sheet = PRESETS.map((x) => h('tr', h('td', h('b', x.name)), h('td', x.note), h('td', h('button.btn', { type: 'button', onclick() { const t = new Synth(x.p); [48, 55, 60].forEach((m, i) => t.noteOn(m, { when: A.ctx().currentTime + 0.05 + i * 0.4, dur: 0.6 })); setTimeout(() => t.dispose(), 3500); } }, 'Ascultă'))));
    el.append(
      h('div.col', { style: { gap: '22px' } },
        h('section', h('h3', 'Lanțul semnalului'), h('p', 'Oscilator → Filtru low-pass → Amplificator → Ieșire. ADSR comandă amplificatorul (și, opțional, filtrul); LFO modulează înălțimea, filtrul sau volumul.')),
        h('section', h('h3', 'Formele de undă'), h('div.scroll-x', wt)),
        h('section', h('h3', 'Note și frecvențe (octava a patra)'), h('p.muted', 'La4 = 440 Hz; fiecare semiton înmulțește frecvența cu 2^(1/12) ≈ 1,0595; o octavă dublează frecvența.'), h('div.scroll-x', nt)),
        h('section', h('h3', 'Rețete de sunete'), h('div.scroll-x', h('table.sint-tbl', h('thead', h('tr', ['Presetare', 'Cum e făcută', ''].map((t) => h('th', t)))), h('tbody', sheet)))),
        h('section', h('h3', 'Glosar'), h('dl', gl.map(([t, d]) => [h('dt', { style: { fontWeight: 700, marginTop: '8px' } }, t), h('dd', { style: { margin: '0 0 0 0', color: 'var(--muted)' } }, d)]))),
        h('section', h('h3', 'Scurtături de la tastatură'), h('p', h('kbd', 'A'), ' Do · ', h('kbd', 'W'), ' Do♯ · ', h('kbd', 'S'), ' Re · ', h('kbd', 'E'), ' Re♯ · ', h('kbd', 'D'), ' Mi · ', h('kbd', 'F'), ' Fa · ', h('kbd', 'T'), ' Fa♯ · ', h('kbd', 'G'), ' Sol · ', h('kbd', 'Y'), ' Sol♯ · ', h('kbd', 'H'), ' La · ', h('kbd', 'U'), ' La♯ · ', h('kbd', 'J'), ' Si · ', h('kbd', 'K'), ' Do (octava următoare) · ', h('kbd', 'Z'), '/', h('kbd', 'X'), ' octavă mai jos/sus (în tabul „Cântă”).'))));
  }

  /* ------------------------------------------------------------------ înregistrare */
  injectCss();
  S.register({
    id: 'sintetizator', name: 'Sintetizator', family: 'Electronice',
    tagline: 'Construiește sunete de la zero: oscilator, filtru, ADSR, LFO și arpegiator.',
    intro: 'Sinteza subtractivă pornește de la o undă bogată în armonici și o modelează cu un filtru și o anvelopă. Aici fiecare bloc are lecția lui, iar sintetizatorul se cântă din mouse, atingere sau tastatură.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render(el) { fullSynth(el, { persist: true }); } },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderPieces },
      { id: 'referinte', label: 'Referințe', render: renderRef },
    ],
  });
})();
