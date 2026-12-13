/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul Theremin.
   Suprafață pointer/touch: axa X = înălțime (continuă, logaritmică), axa Y = volum (sus = mai tare). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const K = (k) => 'theremin.' + k;

  /* ------------------------------------------------------------------ utilitare */
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const LET = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const LET_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const mod12 = (n) => ((n % 12) + 12) % 12;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const oct = (m) => Math.floor(m / 12) - 1;
  const nm = (m, flat) => (flat ? RO_FLAT : M.RO)[mod12(m)] + oct(m);
  const full = (m, flat) => nm(m, flat) + ' (' + (flat ? LET_FLAT : LET)[mod12(m)] + oct(m) + ')';
  const isNat = (m) => NAT.includes(mod12(m));
  const pick = (arr, not) => { let v; do { v = arr[Math.floor(Math.random() * arr.length)]; } while (arr.length > 1 && v === not); return v; };
  const naturals = (a, b) => { const r = []; for (let m = a; m <= b; m++) if (isNat(m)) r.push(m); return r; };
  const fmtCents = (c) => (c > 0.5 ? '+' : c < -0.5 ? '−' : '') + Math.abs(Math.round(c)) + ' cenți';
  const fmtSec = (x) => x.toFixed(1).replace('.', ',');
  const setText = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const volOf = (y) => Math.pow(clamp(((1 - y) - 0.1) / 0.9, 0, 1), 1.4);
  const yOfVol = (v) => 1 - (Math.pow(clamp(v, 0, 1), 1 / 1.4) * 0.9 + 0.1);
  function nearestIn(m, pcs) {
    const r = Math.round(m); let best = r, bd = 1e9;
    for (let s = r - 7; s <= r + 7; s++) if (pcs.includes(mod12(s))) { const d = Math.abs(m - s); if (d < bd) { bd = d; best = s; } }
    return best;
  }

  /* ------------------------------------------------------------------ vocea (sunetul theremin) */
  // Sinus cu puțin armonic: parțiale 1 și 0,15 la a treia armonică. Vibrato = LFO pe detune.
  function Voice() {
    const c = A.ctx();
    const osc = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    osc.setPeriodicWave(c.createPeriodicWave(new Float32Array([0, 0, 0, 0]), new Float32Array([0, 1, 0, 0.15])));
    lfo.frequency.value = 5.6; lg.gain.value = 0; g.gain.value = 0;
    lfo.connect(lg); lg.connect(osc.detune); osc.connect(g); g.connect(A.out);
    osc.start(); lfo.start();
    let init = false, cur = 0, dead = false;
    return {
      set(m, vol, tau, vib) {
        if (dead) return;
        const t = c.currentTime, f = hz(m);
        if (!init) { osc.frequency.setValueAtTime(f, t); init = true; } else osc.frequency.setTargetAtTime(f, t, Math.max(0.005, tau));
        const tgt = vol * 0.3;
        g.gain.setTargetAtTime(tgt, t, tgt > cur ? 0.02 : 0.05); cur = tgt;
        const on = vib && vol > 0.02;
        lg.gain.setTargetAtTime(on ? 22 : 0, t, on ? 0.3 : 0.04);
      },
      destroy() {
        if (dead) return; dead = true;
        const t = c.currentTime;
        try { g.gain.setTargetAtTime(0, t, 0.02); osc.stop(t + 0.2); lfo.stop(t + 0.2); } catch (e) {}
      },
    };
  }

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('theremin-style')) {
    document.head.append(h('style', { id: 'theremin-style', html: `
.theremin-surf { position: relative; border-radius: 12px; overflow: hidden; border: 1px solid var(--stage-line); touch-action: none; user-select: none; -webkit-user-select: none; cursor: crosshair; background: #101b19; }
.theremin-surf canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.theremin-read { display: flex; flex-wrap: wrap; gap: 6px 18px; align-items: center; min-height: 46px; }
.theremin-big { font: 800 1.8rem/1 var(--font-display); min-width: 4.4ch; }
.theremin-sub { color: #9db0aa; font-size: .88rem; }
.theremin-cents { font: 700 1rem var(--font-body); font-variant-numeric: tabular-nums; min-width: 10ch; }
.theremin-vol { width: 90px; height: 8px; border-radius: 4px; background: #1d2b28; overflow: hidden; }
.theremin-vol i { display: block; height: 100%; width: 0; background: #e0a443; }
.theremin-trace { position: relative; border: 1px solid var(--stage-line); border-radius: 8px; background: #0e1816; }
.theremin-trace canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.theremin-gauge { position: relative; height: 30px; border-radius: 15px; background: #1d2b28; overflow: hidden; }
.theremin-gauge .z { position: absolute; top: 0; bottom: 0; background: rgba(95,195,145,.3); }
.theremin-gauge .c { position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: #55675f; }
.theremin-gauge .n { position: absolute; top: 3px; bottom: 3px; width: 4px; margin-left: -2px; border-radius: 2px; background: #fff3d6; left: 50%; opacity: .3; }
.theremin-prog { height: 8px; border-radius: 4px; background: #1d2b28; overflow: hidden; }
.theremin-prog i { display: block; height: 100%; width: 0; background: #e0a443; }
.theremin-status { min-height: 2.9em; }
.theremin-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.theremin-chip { border: 1px solid var(--stage-line); border-radius: 999px; padding: 4px 12px; font-weight: 700; font-size: .9rem; min-width: 52px; text-align: center; }
.theremin-chip.now { border-color: #e0a443; background: #3a2e17; }
.theremin-chip.ok { background: #1f5d50; border-color: #5fc391; }
.theremin-chip.no { background: #5a2a24; border-color: #ef7d70; }
.theremin-seg { display: flex; flex-wrap: wrap; gap: 8px; }
.theremin-ivs { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.theremin-ivs .btn { min-height: 48px; }
.theremin-svg { width: 100%; height: auto; max-height: 260px; display: block; }
.theremin-g { color: #7fe0a8; } .theremin-b { color: #ff9a8c; }
.theremin-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
.theremin-two label { display: flex; flex-direction: column; gap: 6px; font-size: .9rem; color: #9db0aa; }
.theremin-two input[type=range] { width: 100%; min-height: 32px; }
.theremin-steps { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.theremin-steps span { padding: 2px 8px; border-radius: 6px; background: var(--brass-soft); font-weight: 700; font-size: .85rem; }
.theremin-steps span.s { background: var(--ink); color: var(--surface); }
` }));
  }

  /* ------------------------------------------------------------------ suprafața („aerul”) */
  function makeSurface(o) {
    const cfg = Object.assign({ lo: 48, oct: 3, grid: 'maj', pcs: null, tonicPc: 0, snap: false, vib: false, glide: 0.06, h: 320, flat: false }, o);
    const L = { frame: [], down: [], up: [] };
    const st = { down: false, auto: false, used: false, x: 0.5, y: 0.4, raw: 60, midi: 60, vol: 0, sounding: false, note: 60, cents: 0, dev: 0, recent: [] };
    let targets = [], overlay = null, voice = null, raf = 0, dead = false, auto = null, last = performance.now();
    const cv = h('canvas');
    const wrap = h('div.theremin-surf', { tabindex: 0, role: 'application', 'aria-label': 'Suprafața theremin-ului. Stânga–dreapta schimbă înălțimea, sus–jos schimbă volumul. Cu tastatura: săgeți stânga/dreapta pentru înălțime, sus/jos pentru volum, bara de spațiu pornește sau oprește sunetul.', style: { height: cfg.h + 'px' } }, cv);
    const span = () => cfg.oct * 12;
    const curPcs = () => cfg.pcs || (cfg.grid === 'maj' ? NAT : ALL);
    const dispPcs = () => (cfg.grid === 'none' ? ALL : curPcs());
    const xOf = (m) => (m - cfg.lo) / span();
    const emit = (k) => L[k].forEach((f) => f(st));

    function ensureVoice() { if (!voice) voice = Voice(); }
    function cancelAuto() { auto = null; st.auto = false; }
    function pos(e) { const r = cv.getBoundingClientRect(); st.x = clamp((e.clientX - r.left) / r.width, 0, 1); st.y = clamp((e.clientY - r.top) / r.height, 0, 1); }
    wrap.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { wrap.setPointerCapture(e.pointerId); } catch (x) {}
      if (auto) cancelAuto();
      pos(e); st.down = true; st.used = true; st.recent.length = 0; ensureVoice(); compute(0); emit('down');
    });
    wrap.addEventListener('pointermove', (e) => { if (st.down) pos(e); });
    const up = () => { if (!st.down) return; st.down = false; emit('up'); };
    wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
    wrap.addEventListener('keydown', (e) => {
      const k = e.key; let used = true;
      if (k === 'ArrowLeft') st.x = clamp(st.x - (e.shiftKey ? 0.1 : 1) / span(), 0, 1);
      else if (k === 'ArrowRight') st.x = clamp(st.x + (e.shiftKey ? 0.1 : 1) / span(), 0, 1);
      else if (k === 'ArrowUp') st.y = clamp(st.y - 0.04, 0, 1);
      else if (k === 'ArrowDown') st.y = clamp(st.y + 0.04, 0, 1);
      else if (k === ' ' || k === 'Enter') { if (auto) cancelAuto(); st.used = true; if (st.down) up(); else { st.down = true; st.recent.length = 0; ensureVoice(); compute(0); emit('down'); } }
      else used = false;
      if (used) e.preventDefault();
    });

    function compute(dt) {
      let vol = 0, tau = cfg.glide;
      if (st.auto && auto) {
        const now = A.now() - auto.t0;
        if (now >= auto.total) { const f = auto.onEnd; cancelAuto(); if (f) f(); }
        else if (now >= 0) {
          let i = 0; while (i < auto.ev.length - 1 && now >= auto.ev[i + 1].t0) i++;
          const e = auto.ev[i], tin = now - e.t0;
          if (e.m != null) {
            const prev = auto.ev[i - 1], next = auto.ev[i + 1];
            let p = e.m;
            if (e.glide && prev && prev.m != null) { const u = Math.min(1, tin / e.d); p = prev.m + (e.m - prev.m) * (u * u * (3 - 2 * u)); tau = 0.02; }
            else tau = e.leg ? Math.max(cfg.glide, 0.04) : 0.012;
            st.midi = p;
            const dd = e.stac ? e.d * 0.45 : e.d;
            const lv = e.v2 != null ? e.v + (e.v2 - e.v) * (tin / e.d) : e.v;
            const at = e.leg ? 1 : Math.min(1, tin / 0.06), rl = next && next.leg ? 1 : clamp((dd - tin) / 0.07, 0, 1);
            vol = tin > dd ? 0 : lv * at * rl;
          }
        }
      } else if (st.down) {
        st.raw = cfg.lo + st.x * span();
        st.midi = cfg.snap ? nearestIn(st.raw, curPcs()) : st.raw;
        vol = volOf(st.y);
      }
      st.vol = vol; st.sounding = vol > 0.03;
      if (st.sounding) { st.recent.push(st.midi); if (st.recent.length > 5) st.recent.shift(); }
      st.note = nearestIn(st.midi, dispPcs()); st.cents = (st.midi - st.note) * 100;
      st.dev = targets.length ? (st.midi - targets[0].m) * 100 : st.cents;
      if (voice) voice.set(st.midi, st.vol, tau, cfg.vib);
    }

    function draw() {
      const W = wrap.clientWidth, H = wrap.clientHeight; if (W < 2 || H < 2) return;
      const dpr = window.devicePixelRatio || 1;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const lo = cfg.lo, sp = span(), X = (m) => ((m - lo) / sp) * W, silH = H * 0.1;
      g.fillStyle = '#101b19'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#0a1110'; g.fillRect(0, H - silH, W, silH);
      // linii de grilă
      const pcs = curPcs(), show = cfg.grid !== 'none', list = [];
      for (let m = lo; m <= lo + sp; m++) if (pcs.includes(mod12(m))) list.push(m);
      const wide = W / Math.max(1, list.length) >= 30;
      g.font = '600 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      if (show) list.forEach((m) => {
        const x = X(m), tonic = mod12(m) === cfg.tonicPc;
        g.strokeStyle = tonic ? 'rgba(224,164,67,.6)' : isNat(m) ? 'rgba(217,226,221,.22)' : 'rgba(217,226,221,.12)';
        g.lineWidth = tonic ? 1.5 : 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H - silH); g.stroke();
        if (tonic || wide) {
          g.fillStyle = tonic ? '#e0a443' : '#9db0aa';
          const t = tonic ? nm(m, cfg.flat) : (cfg.flat ? RO_FLAT : M.RO)[mod12(m)];
          g.fillText(t, clamp(x, 14, W - 14), H - silH - 6);
        }
      });
      // zona de liniște + indicații de axe
      g.fillStyle = '#6f8580'; g.font = '600 11px system-ui, sans-serif';
      g.textAlign = 'left'; g.fillText('← mai grav', 8, H - 8);
      g.textAlign = 'center'; g.fillText('liniște (aproape de buclă)', W / 2, H - 8);
      g.textAlign = 'right'; g.fillText('mai ascuțit →', W - 10, H - 8);
      g.textAlign = 'left'; g.fillText('↑ mai tare', 8, 15);
      // antena
      g.strokeStyle = '#e0a443'; g.lineWidth = 4; g.beginPath(); g.moveTo(W - 2, 0); g.lineTo(W - 2, H); g.stroke();
      // ținte
      targets.forEach((t) => {
        const w = Math.max(8, (t.tol / 100 / sp) * W * 2), x = X(t.m);
        g.fillStyle = t.color || 'rgba(224,164,67,.3)'; g.fillRect(x - w / 2, 0, w, H - silH);
        g.strokeStyle = t.line || '#e0a443'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H - silH); g.stroke();
        if (t.label) { g.fillStyle = '#fff3d6'; g.font = '700 12px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(t.label, clamp(x, 40, W - 40), 30); }
      });
      if (overlay) overlay(g, { W, H, X, lo, sp });
      // cursor
      if (st.sounding || st.down || st.auto) {
        const xs = X(st.midi), ya = st.auto ? yOfVol(st.vol) : st.y;
        g.strokeStyle = st.auto ? '#7fe0c8' : '#fff3d6'; g.lineWidth = 2; g.beginPath(); g.moveTo(xs, 0); g.lineTo(xs, H - silH); g.stroke();
        const cx = st.auto || cfg.snap === false ? xs : st.x * W;
        g.fillStyle = st.auto ? 'rgba(127,224,200,.35)' : 'rgba(224,164,67,.4)'; g.strokeStyle = st.auto ? '#7fe0c8' : '#e0a443'; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, ya * H, 14, 0, Math.PI * 2); g.fill(); g.stroke();
      } else if (!st.used) {
        g.fillStyle = '#9db0aa'; g.font = '600 14px system-ui, sans-serif'; g.textAlign = 'center';
        g.fillText('Atinge și trage aici: stânga–dreapta = înălțime, sus–jos = volum', W / 2, H / 2);
      }
    }

    function loop() {
      if (dead) return;
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      compute(dt); draw();
      L.frame.forEach((f) => f(st, dt));
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    function destroy() { if (dead) return; dead = true; cancelAnimationFrame(raf); if (voice) voice.destroy(); }
    S.onLeave(destroy);

    return {
      el: wrap, cfg, st,
      on(k, f) { L[k].push(f); },
      set(p) { Object.assign(cfg, p); },
      setTargets(t) { targets = t || []; },
      setOverlay(f) { overlay = f; },
      xOf,
      // events: [{m, d (s), v, v2, glide, leg, stac}] ; m = null pentru pauză
      autoplay(events, onEnd) {
        let t = 0; const ev = events.map((e) => { const x = Object.assign({ v: 0.7 }, e); x.t0 = t; t += x.d; return x; });
        ensureVoice(); st.down = false; st.used = true;
        auto = { ev, t0: A.now() + 0.06, total: t, onEnd }; st.auto = true;
      },
      stop() { cancelAuto(); },
      destroy,
    };
  }

  /* ------------------------------------------------------------------ componente de interfață */
  function toggle(label, get, set) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(!!get())); } }, label);
    b.sync = () => b.setAttribute('aria-pressed', String(!!get()));
    return b;
  }
  function select(label, opts, get, set) {
    const sel = h('select.input', { 'aria-label': label, onchange: () => set(sel.value) }, opts.map((x) => h('option', { value: x[0], selected: String(x[0]) === String(get()) }, x[1])));
    sel.sync = () => { sel.value = String(get()); };
    return sel;
  }
  function controls(s, o) {
    const c = s.cfg, row = h('div.row'), syncs = [];
    const save = () => { if (o.persist) S.store.set(K('cfg'), { grid: c.grid, snap: c.snap, vib: c.vib, glide: c.glide, oct: c.oct }); };
    const add = (el) => { row.append(el); if (el.sync) syncs.push(el); };
    if (o.grid) add(select('Grila de note', [['none', 'Fără grilă'], ['maj', 'Grilă: note naturale (Do major)'], ['chrom', 'Grilă: toate treptele']], () => c.grid, (v) => { s.set({ grid: v }); save(); }));
    if (o.snap) add(toggle('Lipire la notă', () => c.snap, (v) => { s.set({ snap: v }); save(); }));
    if (o.vib) add(toggle('Vibrato automat', () => c.vib, (v) => { s.set({ vib: v }); save(); }));
    if (o.glide) add(select('Portamento', [['0.02', 'Portamento: fin'], ['0.06', 'Portamento: mediu'], ['0.18', 'Portamento: lent']], () => String(c.glide), (v) => { s.set({ glide: +v }); save(); }));
    if (o.oct) add(select('Întinderea', [['3', '3 octave (Do3–Do6)'], ['4', '4 octave (Do3–Do7)']], () => c.oct, (v) => { s.set({ oct: +v }); save(); }));
    row.sync = () => syncs.forEach((x) => x.sync());
    return row;
  }
  function readout(s) {
    const big = h('span.theremin-big', '—'), sub = h('span.theremin-sub', 'liniște'), ce = h('span.theremin-cents', ''), vi = h('i');
    const box = h('div.theremin-read', h('div', big, ' ', sub), ce, h('div.theremin-vol', { 'aria-hidden': 'true' }, vi));
    s.on('frame', (st) => {
      if (!st.sounding) { setText(big, '—'); setText(sub, 'liniște'); setText(ce, ''); vi.style.width = '0%'; return; }
      const fl = s.cfg.flat;
      setText(big, nm(st.note, fl)); setText(sub, '(' + (fl ? LET_FLAT : LET)[mod12(st.note)] + oct(st.note) + ') · ' + Math.round(hz(st.midi)) + ' Hz');
      setText(ce, fmtCents(st.cents)); ce.style.color = Math.abs(st.cents) <= 10 ? '#7fe0a8' : '#e9efe9';
      vi.style.width = Math.round(st.vol * 100) + '%';
    });
    return box;
  }
  // grafic derulant: key 'dev' (abatere în cenți față de țintă/notă) sau 'vol'
  function trace(s, o) {
    const cv = h('canvas'), wrap = h('div.theremin-trace', { 'aria-hidden': 'true', style: { height: (o.h || 90) + 'px' } }, cv), buf = [];
    s.on('frame', (st) => {
      const now = performance.now() / 1000;
      let v = null;
      if (o.key === 'vol') { if (st.down || st.auto) v = st.vol; } else if (st.sounding) v = st.dev;
      buf.push([now, v]); while (buf.length && now - buf[0][0] > o.secs) buf.shift();
      const W = wrap.clientWidth, H = wrap.clientHeight; if (W < 2) return;
      const dpr = window.devicePixelRatio || 1;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const Y = (x) => H - ((clamp(x, o.min, o.max) - o.min) / (o.max - o.min)) * H;
      (o.lines ? o.lines() : []).forEach((l) => { g.strokeStyle = l.c || '#33443f'; g.setLineDash(l.dash ? [4, 4] : []); g.lineWidth = 1; g.beginPath(); g.moveTo(0, Y(l.v)); g.lineTo(W, Y(l.v)); g.stroke(); });
      g.setLineDash([]); g.strokeStyle = '#e0a443'; g.lineWidth = 2; let pen = false; g.beginPath();
      buf.forEach((p) => { if (p[1] == null) { pen = false; return; } const x = W - ((now - p[0]) / o.secs) * W, y = Y(p[1]); if (!pen) { g.moveTo(x, y); pen = true; } else g.lineTo(x, y); });
      g.stroke();
      g.fillStyle = '#9db0aa'; g.font = '600 11px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(o.label, 8, 14);
    });
    return wrap;
  }
  const stage = (...k) => h('div.stage', ...k);
  const intro = (t) => h('p.small.muted', t);

  /* ------------------------------------------------------------------ panouri de exercițiu */
  const NAT_OPTS = () => naturals(48, 84).map((m) => [m, full(m)]);

  // Intonație: țintă + abatere live (tabul „Intonație” și lecția 4)
  function intonationPanel(el, compact) {
    const s = makeSurface({ lo: 48, oct: 3, grid: 'maj', h: compact ? 280 : 340 });
    let target = 60, tol = 15, inT = 0, allT = 0;
    const setT = () => s.setTargets([{ m: target, tol, label: nm(target) }]);
    const sel = select('Nota țintă', NAT_OPTS(), () => target, (v) => { target = +v; setT(); reset(); });
    const tsel = select('Toleranța', [[25, 'Toleranță ±25 cenți'], [15, 'Toleranță ±15 cenți'], [8, 'Toleranță ±8 cenți']], () => tol, (v) => { tol = +v; setT(); reset(); });
    tsel.value = '15';
    const status = h('p.theremin-status', 'Alege o notă țintă, ascult-o și apoi încearcă s-o prinzi cu degetul. Apasă pe suprafață.');
    const stat = h('p.small.muted', 'Timp în țintă: —');
    const zone = h('div.z'), needle = h('div.n'), gauge = h('div.theremin-gauge', { 'aria-hidden': 'true' }, zone, h('div.c'), needle);
    const reset = () => { inT = 0; allT = 0; setText(stat, 'Timp în țintă: —'); };
    const place = () => { zone.style.left = 50 - (tol / 50) * 50 + '%'; zone.style.width = (tol / 50) * 100 + '%'; };
    place(); setT();
    tsel.addEventListener('change', place);
    s.on('frame', (st, dt) => {
      if (st.auto) return;
      if (!st.sounding) { needle.style.opacity = '0.3'; return; }
      needle.style.opacity = '1'; needle.style.left = 50 + clamp(st.dev, -50, 50) + '%';
      allT += dt; if (Math.abs(st.dev) <= tol) inT += dt;
      const d = st.dev;
      setText(status, Math.abs(d) <= tol ? 'În țintă (' + fmtCents(d) + ').' : d > 0 ? 'Prea sus: ' + fmtCents(d) + '. Mută degetul puțin spre stânga.' : 'Prea jos: ' + fmtCents(d) + '. Mută degetul puțin spre dreapta.');
      if (allT > 0.5) setText(stat, 'Timp în țintă: ' + Math.round((inT / allT) * 100) + '% din cât ai cântat');
    });
    const listen = h('button.btn.primary', { type: 'button', onclick: () => s.autoplay([{ m: target, d: 1.8, v: 0.7 }]) }, 'Ascultă ținta');
    el.append(stage(intro('Banda aurie este ținta, iar linia albă este nota ta. Cu cât ești mai aproape de mijlocul benzii, cu atât ești mai bine acordat. 100 de cenți = un semiton.'),
      h('div.row', sel, tsel, listen, h('button.btn', { type: 'button', onclick: reset }, 'Resetează scorul')),
      s.el, readout(s), gauge, status, trace(s, { key: 'dev', secs: 6, min: -60, max: 60, label: 'Abaterea față de țintă (cenți), ultimele 6 secunde', lines: () => [{ v: 0, c: '#55675f' }, { v: tol, dash: true }, { v: -tol, dash: true }] }), stat));
    return s.destroy;
  }

  // Ține nota 5 secunde (Antrenament și lecția 5)
  function holdGame(el, compact) {
    const s = makeSurface({ lo: 48, oct: 3, grid: 'maj', h: compact ? 280 : 340 });
    let target = pick(naturals(52, 76)), phase = 'idle', held = 0, sum = 0, help = true;
    const status = h('p.theremin-status'), prog = h('div.theremin-prog', h('i')), res = h('p'), best = h('p.small.muted');
    const rec = () => S.store.get(K('rec.hold'), null);
    const showBest = () => setText(best, rec() == null ? 'Recordul tău (cea mai mică abatere medie): încă niciunul.' : 'Recordul tău (cea mai mică abatere medie): ' + rec().toFixed(1).replace('.', ',') + ' cenți.');
    function apply() { s.set({ grid: help ? 'maj' : 'none' }); s.setTargets(help ? [{ m: target, tol: 20, label: nm(target) }] : []); }
    function round(newNote) {
      if (newNote) target = pick(naturals(52, 76), target);
      phase = 'idle'; held = 0; sum = 0; prog.firstChild.style.width = '0%'; res.textContent = ''; apply();
      status.textContent = 'Ținta: ' + full(target) + '. Ascult-o, apoi prinde-o și ține-o 5 secunde, cu volum constant.';
    }
    s.on('frame', (st, dt) => {
      if (st.auto) return;
      if (phase === 'idle') { if (st.sounding && Math.abs(st.midi - target) * 100 <= 40) { phase = 'hold'; held = 0; sum = 0; status.textContent = 'Ține nota…'; } }
      else if (phase === 'hold') {
        if (!st.sounding) { phase = 'idle'; held = 0; prog.firstChild.style.width = '0%'; status.textContent = 'Ai pierdut nota (ai ridicat degetul sau ai coborât prea mult volumul). Reia.'; return; }
        held += dt; sum += Math.abs(st.midi - target) * 100 * dt; prog.firstChild.style.width = Math.min(100, (held / 5) * 100) + '%';
        if (held >= 5) {
          const avg = sum / held, r = rec(), nou = r == null || avg < r;
          if (nou) S.store.set(K('rec.hold'), avg);
          phase = 'done'; showBest();
          const verdict = avg <= 8 ? 'Excelent' : avg <= 15 ? 'Foarte bine' : avg <= 30 ? 'Bine, dar se poate mai fin' : 'Mai încearcă, cu mișcări mai mici';
          status.textContent = verdict + '.';
          res.innerHTML = 'Abatere medie: <b class="num">' + avg.toFixed(1).replace('.', ',') + ' cenți</b>' + (nou ? ' — record nou!' : '') + '. Sub 15 cenți se aude ca o notă curată.';
        }
      }
    });
    const help_ = toggle('Ajutor vizual (grilă și țintă)', () => help, (v) => { help = v; apply(); });
    round(false); showBest();
    el.append(stage(intro('Antrenament de stabilitate: nota trebuie ținută 5 secunde. Scorul este abaterea medie față de țintă, în cenți (mai mică = mai bine). Dezactivează ajutorul vizual ca să cânți doar cu urechea.'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => s.autoplay([{ m: target, d: 1.8, v: 0.7 }]) }, 'Ascultă ținta'), h('button.btn', { type: 'button', onclick: () => round(true) }, 'Altă notă'), help_),
      s.el, readout(s), status, prog, res, best));
    return s.destroy;
  }

  // Glissando la țintă (Antrenament)
  function glissGame(el) {
    const s = makeSurface({ lo: 48, oct: 3, grid: 'maj', h: 340 });
    let a = 60, b = 67, downT = 0, ok = 0, n = 0;
    const status = h('p.theremin-status'), res = h('p'), best = h('p.small.muted');
    const rec = () => S.store.get(K('rec.gliss'), null);
    const showBest = () => setText(best, (rec() == null ? 'Cea mai bună medie: încă niciuna.' : 'Cea mai bună medie: ' + rec().toFixed(1).replace('.', ',') + ' cenți.') + ' Încercări bune (sub 30 de cenți): ' + ok + ' din ' + n + '.');
    function newPair() {
      a = pick(naturals(50, 70)); const d = pick([5, 7, 12]); let dir = Math.random() < 0.5 ? 1 : -1;
      if (a + dir * d < 48 || a + dir * d > 84) dir = -dir;
      b = a + dir * d;
      s.setTargets([{ m: a, tol: 30, label: 'Start ' + nm(a), color: 'rgba(111,195,172,.28)', line: '#6fc3ac' }, { m: b, tol: 30, label: 'Țintă ' + nm(b) }]);
      status.textContent = 'Pornește pe ' + nm(a) + ', alunecă continuu și ridică degetul exact pe ' + nm(b) + '.'; res.textContent = '';
    }
    s.on('down', (st) => { downT = performance.now(); });
    s.on('up', (st) => {
      if (performance.now() - downT < 350) { status.textContent = 'Prea scurt. Pornește pe nota de start și glisează încet spre țintă.'; return; }
      const sd = Math.abs((st.recent.length ? st.recent[0] : st.midi) - a) * 100; // folosit doar ca aproximare a startului
      const end = st.recent.length ? st.recent.reduce((x, y) => x + y, 0) / st.recent.length : st.midi, ed = Math.abs(end - b) * 100;
      n++; if (ed <= 30) ok++;
      const prev = rec(); if (prev == null || ed < prev) S.store.set(K('rec.gliss'), ed);
      status.textContent = ed <= 10 ? 'Excelent: ai oprit foarte aproape de țintă.' : ed <= 30 ? 'Bine.' : 'Mai încearcă: ai oprit departe de țintă.';
      res.innerHTML = 'Abatere la oprire: <b class="num">' + Math.round(ed) + ' cenți</b> (' + (end > b ? 'prea sus' : 'prea jos') + ').';
      showBest();
    });
    newPair(); showBest();
    el.append(stage(intro('Începe cu degetul în zona de start (verde), apoi glisează fără să ridici degetul și oprește-te pe țintă. Scorul este distanța în cenți la momentul în care ridici degetul.'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => s.autoplay([{ m: a, d: 0.7, v: 0.7 }, { m: b, d: 1.4, v: 0.7, glide: true }]) }, 'Ascultă exemplul'), h('button.btn', { type: 'button', onclick: newPair }, 'Altă pereche')),
      s.el, readout(s), status, res, best));
    return s.destroy;
  }

  // Recunoaște intervalul (Antrenament)
  function intervalGame(el) {
    const IV = [{ s: 2, n: 'secundă mare' }, { s: 3, n: 'terță mică' }, { s: 4, n: 'terță mare' }, { s: 5, n: 'cvartă perfectă' }, { s: 7, n: 'cvintă perfectă' }, { s: 12, n: 'octavă' }];
    let easy = true, cur = null, answered = true, ok = 0, tot = 0, streak = 0;
    const status = h('p.theremin-status', 'Apasă „Interval nou” și ascultă cele două note, una după alta.'), score = h('p.small.muted'), box = h('div.theremin-ivs');
    const play = () => {
      if (!cur) return; const c = A.ctx(), t = c.currentTime + 0.05;
      [cur.m1, cur.m2].forEach((m, i) => A.tone(hz(m), { partials: [1, 0, 0.15], when: t + i * 1.1, dur: 0.95, gain: 0.22, attack: 0.08, release: 0.15 }));
    };
    const showScore = () => setText(score, 'Corecte: ' + ok + ' din ' + tot + ' · serie curentă: ' + streak + ' · cea mai lungă serie: ' + S.store.get(K('rec.iv'), 0));
    function next() {
      const set = IV.filter((x) => !easy || [4, 7, 12].includes(x.s)); const iv = pick(set, cur && cur.iv);
      const m1 = pick(naturals(48, 62)); cur = { iv, m1, m2: m1 + iv.s }; answered = false;
      status.textContent = 'Ce interval ai auzit? (de la prima notă la a doua, în urcare)'; play();
    }
    function ans(x) {
      if (!cur || answered) return; answered = true; tot++;
      if (x === cur.iv) { ok++; streak++; if (streak > S.store.get(K('rec.iv'), 0)) S.store.set(K('rec.iv'), streak); status.innerHTML = '<span class="theremin-g">Corect:</span> ' + x.n + ', ' + x.s + ' semitonuri (' + nm(cur.m1) + ' → ' + nm(cur.m2) + ').'; }
      else { streak = 0; status.innerHTML = '<span class="theremin-b">Nu chiar.</span> Era ' + cur.iv.n + ', ' + cur.iv.s + ' semitonuri (' + nm(cur.m1) + ' → ' + nm(cur.m2) + '). Tu ai ales ' + x.n + '.'; }
      showScore();
    }
    const draw = () => { box.replaceChildren(...IV.filter((x) => !easy || [4, 7, 12].includes(x.s)).map((x) => h('button.btn', { type: 'button', onclick: () => ans(x) }, x.n))); };
    draw(); showScore();
    el.append(stage(intro('Se aud două note, a doua mai sus decât prima. Recunoaște distanța dintre ele. Ascultă de câteva ori înainte să răspunzi.'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: next }, 'Interval nou'), h('button.btn', { type: 'button', onclick: play }, 'Ascultă din nou'),
        toggle('Doar intervale ușoare (terță mare, cvintă, octavă)', () => easy, (v) => { easy = v; draw(); })), status, box, score));
    return () => {};
  }

  // Game: urcare/coborâre pe o gamă majoră
  const SCALES = [
    { id: 'do', name: 'Do major', tonic: 60, names: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'], flat: false },
    { id: 'sol', name: 'Sol major (un diez: Fa♯)', tonic: 67, names: ['Sol', 'La', 'Si', 'Do', 'Re', 'Mi', 'Fa♯', 'Sol'], flat: false },
    { id: 'fa', name: 'Fa major (un bemol: Si♭)', tonic: 65, names: ['Fa', 'Sol', 'La', 'Si♭', 'Do', 'Re', 'Mi', 'Fa'], flat: true },
    { id: 're', name: 'Re major (doi dieze: Fa♯, Do♯)', tonic: 62, names: ['Re', 'Mi', 'Fa♯', 'Sol', 'La', 'Si', 'Do♯', 'Re'], flat: false },
  ];
  const STEPS = [0, 2, 4, 5, 7, 9, 11, 12];
  function scalePanel(el, compact) {
    let sc = SCALES[0], dir = 'up', run = null;
    const s = makeSurface({ lo: 48, oct: 3, grid: 'maj', pcs: NAT, tonicPc: 0, h: compact ? 280 : 340 });
    const status = h('p.theremin-status'), chips = h('div.theremin-chips'), best = h('p.small.muted'), prog = h('div.theremin-prog', h('i'));
    const seqOf = () => { const a = STEPS.map((x, i) => ({ m: sc.tonic + x, n: sc.names[i] })); return dir === 'up' ? a : a.slice().reverse(); };
    const bestKey = () => K('rec.scale.' + sc.id + '.' + dir);
    const showBest = () => { const b = S.store.get(bestKey(), null); setText(best, b == null ? 'Cel mai bun timp (fără lipire): încă niciunul.' : 'Cel mai bun timp (fără lipire): ' + fmtSec(b) + ' s.'); };
    function applyScale() {
      s.set({ pcs: STEPS.slice(0, 7).map((x) => mod12(sc.tonic + x)), tonicPc: mod12(sc.tonic), flat: sc.flat });
      run = null; s.setTargets([]); drawChips(-1); showBest();
      status.textContent = 'Apasă „Exersează” și condu cursorul prin cele opt note, în ordine. Fiecare notă trebuie ținută o jumătate de secundă, în ±35 de cenți.';
    }
    function drawChips(idx) {
      chips.replaceChildren(...seqOf().map((n, i) => h('span.theremin-chip' + (idx >= 0 && i < idx ? '.ok' : i === idx ? '.now' : ''), n.n)));
    }
    function start() {
      s.stop(); run = { idx: 0, hold: 0, t0: performance.now(), seq: seqOf(), snapUsed: s.cfg.snap }; setTargetsNow(); drawChips(0);
      status.textContent = 'Începe cu ' + run.seq[0].n + '.';
    }
    function setTargetsNow() {
      if (!run) return; const t = run.seq[run.idx], nx = run.seq[run.idx + 1];
      s.setTargets([{ m: t.m, tol: 35, label: t.n }].concat(nx ? [{ m: nx.m, tol: 35, label: nx.n, color: 'rgba(111,195,172,.18)', line: '#6fc3ac' }] : []));
    }
    s.on('frame', (st, dt) => {
      if (!run || st.auto) return;
      const t = run.seq[run.idx];
      if (st.sounding && Math.abs(st.midi - t.m) * 100 <= 35) run.hold += dt; else run.hold = 0;
      prog.firstChild.style.width = Math.min(100, (run.hold / 0.5) * 100) + '%';
      if (run.hold >= 0.5) {
        run.idx++; run.hold = 0;
        if (run.idx >= run.seq.length) {
          const time = (performance.now() - run.t0) / 1000, key = bestKey(), b = S.store.get(key, null);
          let msg = 'Gata în ' + fmtSec(time) + ' s.';
          if (!run.snapUsed) { if (b == null || time < b) { S.store.set(key, time); msg += ' Record nou!'; } } else msg += ' (cu lipire la notă nu se salvează recordul)';
          status.textContent = msg; drawChips(run.seq.length); run = null; s.setTargets([]); prog.firstChild.style.width = '0%'; showBest();
        } else { setTargetsNow(); drawChips(run.idx); status.textContent = 'Acum: ' + run.seq[run.idx].n + '.'; }
      }
    });
    const play = (d) => { const a = STEPS.map((x) => ({ m: sc.tonic + x, d: 0.55, v: 0.7, leg: false })); s.autoplay(d === 'up' ? a : a.reverse()); };
    const scSel = select('Gama', SCALES.map((x) => [x.id, x.name]), () => sc.id, (v) => { sc = SCALES.find((x) => x.id === v); applyScale(); });
    const dirSel = select('Sensul', [['up', 'Urcare'], ['down', 'Coborâre']], () => dir, (v) => { dir = v; applyScale(); });
    const stepsEl = h('div.theremin-steps', { 'aria-label': 'Structura gamei majore: ton, ton, semiton, ton, ton, ton, semiton' });
    ['ton', 'ton', 'semiton', 'ton', 'ton', 'ton', 'semiton'].forEach((x) => stepsEl.append(h('span' + (x === 'semiton' ? '.s' : ''), x)));
    applyScale();
    el.append(stage(intro('Gama majoră are mereu aceeași structură de tonuri și semitonuri. Pe suprafață, un semiton are o lățime, un ton are două: semitonurile Mi–Fa și Si–Do sunt vizibil mai apropiate.'),
      h('div.row', scSel, dirSel, toggle('Lipire la notă', () => s.cfg.snap, (v) => s.set({ snap: v }))),
      h('div.row', h('button.btn', { type: 'button', onclick: () => { run = null; s.setTargets([]); drawChips(-1); play('up'); } }, 'Ascultă urcarea'), h('button.btn', { type: 'button', onclick: () => { run = null; s.setTargets([]); drawChips(-1); play('down'); } }, 'Ascultă coborârea'), h('button.btn.primary', { type: 'button', onclick: start }, 'Exersează')),
      s.el, readout(s), chips, prog, status, best),
      h('div.card', h('h3', 'Structura gamei majore'), stepsEl, h('p.small.muted', 'Mod de calcul: de la tonică urci ton, ton, semiton, ton, ton, ton, semiton. Gama Do major are doar note naturale; celelalte au dieze sau bemoli.')));
    return s.destroy;
  }

  // Melodii cu ghid
  const MELODII = [
    { id: 'oda', title: 'Odă bucuriei (tema, Beethoven)', bpm: 60, src: 'Beethoven, tema din Simfonia a 9-a; domeniu public. Do major, prima parte a temei.',
      notes: [['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1.5], ['D4', 0.5], ['D4', 2],
        ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1.5], ['C4', 0.5], ['C4', 2]] },
    { id: 'frate', title: 'Frate Iacob', bpm: 60, src: 'Cântec tradițional, domeniu public. Do major, intră în canon cu o a doua voce, dar aici o cântăm o singură dată.',
      notes: [['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['C4', 1], ['E4', 1], ['F4', 1], ['G4', 2], ['E4', 1], ['F4', 1], ['G4', 2],
        ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 1], ['C4', 1], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 1], ['C4', 1], ['C4', 1], ['G3', 1], ['C4', 2], ['C4', 1], ['G3', 1], ['C4', 2]] },
    { id: 'seara', title: 'Seară liniștită (motiv original)', bpm: 50, src: 'Motiv ORIGINAL, scris pentru acest exercițiu: o melodie lentă în La minor, cu note lungi, bună pentru legato.',
      notes: [['A3', 2], ['C4', 1], ['E4', 1], ['D4', 2], ['C4', 1], ['B3', 1], ['A3', 4], ['E4', 2], ['D4', 1], ['C4', 1], ['B3', 2], ['C4', 1], ['D4', 1], ['A3', 4]] },
  ].map((m) => { let t = 0; m.n = m.notes.map((x) => { const o = { m: M.midi(x[0]), b: x[1], at: t }; t += x[1]; return o; }); m.total = t; return m; });

  function melodyGame(el, list) {
    let cur = list[0], bpm = cur.bpm, run = null;
    const s = makeSurface({ lo: 53, oct: 2, grid: 'maj', h: 340 });
    const status = h('p.theremin-status'), chips = h('div.theremin-chips'), best = h('p.small.muted'), src = h('p.small.muted'), res = h('p');
    const bestKey = () => K('rec.mel.' + cur.id);
    const showBest = () => { const b = S.store.get(bestKey(), null); setText(best, b == null ? 'Cea mai bună acuratețe: încă niciuna.' : 'Cea mai bună acuratețe: ' + Math.round(b) + '%.'); };
    const drawChips = (cls) => chips.replaceChildren(...cur.n.map((n, i) => h('span.theremin-chip' + (cls ? cls(i) : ''), M.RO[mod12(n.m)])));
    function load(m) {
      run = null; s.stop(); cur = m; bpm = m.bpm; s.setTargets([]); setText(src, m.src); res.textContent = ''; drawChips(); showBest();
      status.textContent = 'Apasă „Ascultă” pentru model, apoi „Cântă cu ghid”. Banda aurie este nota curentă, cea verde este următoarea.';
      tempoSel.value = String(bpm);
    }
    function start() {
      s.stop(); const spb = 60 / bpm, c = A.ctx(), t0 = c.currentTime + 3 * spb + 0.15;
      for (let i = 0; i < 3; i++) A.tone(i === 0 ? 1568 : 1046, { when: t0 - (3 - i) * spb, dur: 0.03, type: 'square', gain: 0.1, release: 0.03 });
      run = { t0, spb, sc: cur.n.map(() => ({ hit: 0, tot: 0 })) }; res.textContent = '';
    }
    function finish() {
      const per = run.sc.map((x) => (x.tot > 0 ? x.hit / x.tot : 0)), H_ = run.sc.reduce((a, x) => a + x.hit, 0), T_ = run.sc.reduce((a, x) => a + x.tot, 0), pct = T_ > 0 ? (H_ / T_) * 100 : 0;
      drawChips((i) => (per[i] >= 0.6 ? '.ok' : '.no')); s.setTargets([]);
      const b = S.store.get(bestKey(), null), nou = b == null || pct > b; if (nou) S.store.set(bestKey(), pct);
      status.textContent = pct >= 85 ? 'Foarte frumos!' : pct >= 60 ? 'Bine. Încearcă încă o dată, mai încet, ca să prinzi notele roșii.' : 'Încearcă mai încet (40 BPM) și ascultă mai întâi modelul.';
      res.innerHTML = 'Acuratețe: <b class="num">' + Math.round(pct) + '%</b> (timpul în care ai fost în ±40 de cenți de nota ghid)' + (nou ? ' — record nou!' : '') + '.';
      run = null; showBest();
    }
    s.on('frame', (st, dt) => {
      if (!run || st.auto) return;
      const now = A.now() - run.t0, spb = run.spb;
      if (now < 0) { const k = Math.ceil(-now / spb); status.textContent = 'Pregătește-te… ' + Math.min(3, k); s.setTargets([{ m: cur.n[0].m, tol: 40, label: nm(cur.n[0].m), color: 'rgba(111,195,172,.25)', line: '#6fc3ac' }]); return; }
      if (now >= cur.total * spb + 0.2) { finish(); return; }
      let i = 0; while (i < cur.n.length - 1 && now >= cur.n[i + 1].at * spb) i++;
      const n = cur.n[i], nx = cur.n[i + 1], tin = now - n.at * spb, d = n.b * spb, grace = Math.min(0.35, d * 0.3);
      s.setTargets([{ m: n.m, tol: 40, label: nm(n.m) }].concat(nx ? [{ m: nx.m, tol: 40, label: nm(nx.m), color: 'rgba(111,195,172,.2)', line: '#6fc3ac' }] : []));
      status.textContent = 'Acum: ' + nm(n.m) + (nx ? ' · urmează: ' + nm(nx.m) : ' · ultima notă');
      drawChips((k) => (k === i ? '.now' : k < i ? '.ok' : ''));
      if (tin >= grace) { const sc = run.sc[i]; sc.tot += dt; if (st.sounding && Math.abs(st.midi - n.m) * 100 <= 40) sc.hit += dt; }
    });
    const tempoSel = select('Tempo', [[40, '40 BPM (foarte lent)'], [50, '50 BPM'], [60, '60 BPM'], [80, '80 BPM']], () => bpm, (v) => { bpm = +v; });
    const tabsRow = h('div.theremin-seg');
    list.forEach((m) => tabsRow.append(h('button.btn', { type: 'button', 'aria-pressed': String(m === cur), onclick: (e) => { [...tabsRow.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); load(m); } }, m.title)));
    el.append(stage(list.length > 1 ? tabsRow : null, src,
      h('div.row', tempoSel, h('button.btn', { type: 'button', onclick: () => { run = null; s.setTargets([]); s.autoplay(cur.n.map((n) => ({ m: n.m, d: n.b * 60 / bpm, v: 0.65, leg: false }))); } }, 'Ascultă'),
        h('button.btn.primary', { type: 'button', onclick: start }, 'Cântă cu ghid'), h('button.btn', { type: 'button', onclick: () => { run = null; s.stop(); s.setTargets([]); status.textContent = 'Oprit.'; } }, 'Oprește'),
        toggle('Lipire la notă', () => s.cfg.snap, (v) => s.set({ snap: v })), toggle('Vibrato automat', () => s.cfg.vib, (v) => s.set({ vib: v }))),
      s.el, readout(s), chips, status, res, best));
    load(list[0]);
    return s.destroy;
  }

  /* ------------------------------------------------------------------ demo-uri pentru lecții */
  function fieldDemo(el) {
    const svg = `<svg class="theremin-svg" viewBox="0 0 600 240" role="img" aria-label="Schemă: antena verticală din dreapta controlează înălțimea, bucla din stânga controlează volumul">
<rect x="80" y="180" width="440" height="50" rx="8" fill="#1d2b28" stroke="#33443f"/>
<line x1="520" y1="205" x2="548" y2="205" stroke="#e0a443" stroke-width="4"/>
<line x1="548" y1="205" x2="548" y2="30" stroke="#e0a443" stroke-width="5" stroke-linecap="round"/>
<line x1="60" y1="205" x2="80" y2="205" stroke="#e0a443" stroke-width="4"/>
<ellipse cx="50" cy="170" rx="30" ry="14" fill="none" stroke="#e0a443" stroke-width="4"/>
<line x1="50" y1="184" x2="55" y2="205" stroke="#e0a443" stroke-width="4"/>
<text x="548" y="22" fill="#9db0aa" font-size="13" text-anchor="end">antenă verticală (înălțime)</text>
<text x="10" y="238" fill="#9db0aa" font-size="13" text-anchor="start">buclă (volum)</text>
<circle id="hr" r="20" cx="400" cy="100" fill="rgba(224,164,67,.35)" stroke="#e0a443" stroke-width="2"/>
<text id="hrt" x="400" y="104" fill="#fff3d6" font-size="12" text-anchor="middle">dreapta</text>
<circle id="hl" r="20" cx="50" cy="100" fill="rgba(127,224,200,.3)" stroke="#7fe0c8" stroke-width="2"/>
<text id="hlt" x="50" y="104" fill="#fff3d6" font-size="12" text-anchor="middle">stânga</text>
</svg>`;
    const box = h('div', { html: svg }), q = (id) => box.querySelector('#' + id);
    let voice = null, on = false, d = 60, v = 70;
    const read = h('p.small', { 'aria-live': 'polite' });
    const midiOf = () => 48 + (1 - d / 100) * 36, volume = () => Math.pow(clamp((v / 100 - 0.05) / 0.95, 0, 1), 1.4);
    function upd() {
      const m = midiOf();
      q('hr').setAttribute('cx', 548 - 30 - (d / 100) * 400); q('hrt').setAttribute('x', 548 - 30 - (d / 100) * 400);
      q('hl').setAttribute('cy', 150 - 26 - (v / 100) * 100); q('hlt').setAttribute('y', 150 - 22 - (v / 100) * 100);
      read.textContent = 'Înălțime: ' + full(Math.round(m)) + ' · ' + Math.round(hz(m)) + ' Hz · volum: ' + Math.round(volume() * 100) + '%' + (on ? '' : ' (sunetul e oprit)');
      if (voice) voice.set(m, on ? volume() : 0, 0.05, false);
    }
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { on = !on; if (on && !voice) { voice = Voice(); S.onLeave(() => voice && voice.destroy()); } btn.textContent = on ? 'Oprește sunetul' : 'Pornește sunetul'; btn.setAttribute('aria-pressed', String(on)); upd(); } }, 'Pornește sunetul');
    const r1 = h('input', { type: 'range', min: 0, max: 100, value: d, 'aria-label': 'Distanța mâinii drepte față de antenă', oninput: () => { d = +r1.value; upd(); } });
    const r2 = h('input', { type: 'range', min: 0, max: 100, value: v, 'aria-label': 'Înălțimea mâinii stângi deasupra buclei', oninput: () => { v = +r2.value; upd(); } });
    upd();
    el.append(stage(intro('Schemă interactivă. Mută cursoarele și ascultă: mâna se apropie de antenă = sunet mai ascuțit; mâna se apropie de buclă = sunet mai încet.'), box,
      h('div.theremin-two', h('label', 'Mâna dreaptă: distanța față de antenă (aproape ↔ departe)', r1), h('label', 'Mâna stângă: înălțimea deasupra buclei (aproape ↔ sus)', r2)), h('div.row', btn), read));
  }

  function surfaceDemo(el, o) {
    o = o || {};
    const s = makeSurface(Object.assign({ lo: 48, oct: 3, grid: 'maj', h: 280 }, o.cfg || {}));
    const kids = [];
    if (o.text) kids.push(intro(o.text));
    if (o.before) kids.push(o.before(s));
    kids.push(s.el, readout(s));
    if (o.trace) kids.push(trace(s, o.trace));
    if (o.after) kids.push(o.after(s));
    el.append(stage(...kids));
    return s;
  }
  const btn = (t, f, p) => h('button.btn' + (p ? '.primary' : ''), { type: 'button', onclick: f }, t);

  function volumeDemo(el) {
    surfaceDemo(el, { cfg: { grid: 'none' }, text: 'Exercițiu: apasă jos (în zona de liniște), urcă încet până la un volum mediu, ține câteva secunde, apoi coboară încet până la liniște. Graficul arată volumul tău.',
      trace: { key: 'vol', secs: 8, min: 0, max: 1, label: 'Volumul tău, ultimele 8 secunde', lines: () => [{ v: 0.5, dash: true }] },
      after: (s) => h('div.row', btn('Ascultă: crescendo și diminuendo', () => s.autoplay([{ m: 67, d: 2, v: 0.04, v2: 0.8, leg: false }, { m: 67, d: 2, v: 0.8, v2: 0.03, leg: true }]), true), btn('Ascultă: notă cu final stins', () => s.autoplay([{ m: 64, d: 2.2, v: 0.75, v2: 0.0 }]))) });
  }
  function intervalDemo(el) {
    let base = 60;
    surfaceDemo(el, { text: 'Același interval are aceeași lățime pe suprafață, oriunde l-ai cânta. Alege nota de pornire, ascultă intervalul și apoi reproduce-l cu degetul.',
      before: (s) => {
        const sel = select('Nota de pornire', [[60, 'Pornește de la Do4'], [62, 'Pornește de la Re4'], [64, 'Pornește de la Mi4'], [55, 'Pornește de la Sol3']], () => base, (v) => { base = +v; });
        const go = (semi, name) => () => { s.setTargets([{ m: base, tol: 20, label: nm(base) }, { m: base + semi, tol: 20, label: nm(base + semi), color: 'rgba(111,195,172,.25)', line: '#6fc3ac' }]); s.autoplay([{ m: base, d: 1, v: 0.7 }, { m: base + semi, d: 1.4, v: 0.7 }]); };
        return h('div.row', sel, btn('Octava (12 semitonuri)', go(12), true), btn('Cvinta perfectă (7 semitonuri)', go(7), true), btn('Terța mare (4 semitonuri)', go(4)));
      } });
  }
  function glideDemo(el) {
    surfaceDemo(el, { text: 'Compară: glissando (alunecare continuă), note separate și portamento. Apoi încearcă tu, cu opțiunile de portamento.',
      before: (s) => { let ctl; const set = (p) => { s.set(p); ctl.sync(); }; ctl = controls(s, { glide: true, snap: true });
        return h('div.col', ctl, h('div.row',
          btn('Glissando Do4 → Do5', () => { set({ glide: 0.06 }); s.autoplay([{ m: 60, d: 0.8, v: 0.7 }, { m: 72, d: 2, v: 0.7, glide: true, leg: true }]); }, true),
          btn('Do–Sol, note separate', () => { set({ glide: 0.02 }); s.autoplay([{ m: 60, d: 0.9, v: 0.7 }, { m: 67, d: 1, v: 0.7 }]); }),
          btn('Do–Sol, cu portamento', () => { set({ glide: 0.18 }); s.autoplay([{ m: 60, d: 0.9, v: 0.7 }, { m: 67, d: 1.2, v: 0.7, leg: true }]); }))); } });
  }
  function vibratoDemo(el) {
    const ring = [], out = h('p.small', { 'aria-live': 'off' }, 'Ține Sol4 și mișcă ușor degetul stânga–dreapta, de câteva ori pe secundă. Aici apare viteza ta.');
    const s = surfaceDemo(el, { text: 'Vibrato manual: o mică oscilație regulată în jurul notei, făcută din încheietura sau din degetele mâinii drepte. Încearcă, apoi compară cu vibrato-ul automat.',
      trace: { key: 'dev', secs: 5, min: -60, max: 60, label: 'Abaterea față de Sol4 (cenți)', lines: () => [{ v: 0, c: '#55675f' }] },
      before: (sf) => { sf.setTargets([{ m: 67, tol: 30, label: 'Sol4' }]); return h('div.row', toggle('Vibrato automat', () => sf.cfg.vib, (v) => sf.set({ vib: v })), btn('Ascultă un vibrato', () => { sf.set({ vib: true }); sf.autoplay([{ m: 67, d: 3, v: 0.7 }], () => {}); }, true)); },
      after: () => out });
    let tick = 0;
    s.on('frame', (st) => {
      if (st.auto || !st.sounding) { ring.length = 0; return; }
      ring.push([performance.now() / 1000, st.dev]); while (ring.length && ring[ring.length - 1][0] - ring[0][0] > 2) ring.shift();
      if (++tick % 15 || ring.length < 40) return;
      const dur = ring[ring.length - 1][0] - ring[0][0]; if (dur < 1.2) return;
      const mean = ring.reduce((a, x) => a + x[1], 0) / ring.length; let cr = 0, below = true, mx = -1e9, mn = 1e9;
      ring.forEach((x) => { const v = x[1] - mean; mx = Math.max(mx, v); mn = Math.min(mn, v); if (below && v > 4) { cr++; below = false; } else if (!below && v < -4) below = true; });
      const depth = (mx - mn) / 2, rate = cr / dur;
      out.textContent = cr >= 2 && depth >= 6 ? 'Vibrato: ~' + rate.toFixed(1).replace('.', ',') + ' ondulații pe secundă, amplitudine ~±' + Math.round(depth) + ' cenți. ' + (rate >= 4.5 && rate <= 7.5 ? 'Se încadrează în zona obișnuită (5–6 pe secundă).' : rate < 4.5 ? 'Puțin lent: încearcă ceva mai repede.' : 'Puțin rapid: încearcă ceva mai lent.') : 'Mișcările sunt prea mici sau prea neregulate pentru a fi măsurate. Încearcă ondulații regulate de ±15–30 de cenți.';
    });
  }
  function phraseDemo(el) {
    const seq = [60, 62, 64, 62, 60];
    surfaceDemo(el, { text: 'Legato = notele curg una în alta, volumul nu cade între ele. Staccato = notele sunt scurte și separate, cu volumul coborât între ele. Urmărește graficul volumului în timp ce asculți.',
      trace: { key: 'vol', secs: 8, min: 0, max: 1, label: 'Volum, ultimele 8 secunde', lines: () => [] },
      after: (s) => h('div.row', btn('Legato', () => s.autoplay(seq.map((m, i) => ({ m, d: 0.7, v: 0.7, leg: i > 0 }))), true), btn('Staccato', () => s.autoplay(seq.map((m) => ({ m, d: 0.6, v: 0.75, stac: true })))), btn('Note separate, obișnuite', () => s.autoplay(seq.map((m) => ({ m, d: 0.7, v: 0.7 }))))) });
  }
  function filmDemo(el) {
    surfaceDemo(el, { grid: 'none', cfg: { grid: 'none' }, text: 'Un motiv ORIGINAL, ilustrativ: note lungi, glissando-uri, vibrato lent și volum care crește și scade. Așa se obține atmosfera „de altă lume”.',
      after: (s) => h('div.row', btn('Ascultă motivul', () => { const was = s.cfg.vib; s.set({ vib: true });
        s.autoplay([{ m: 57, d: 1.4, v: 0.05, v2: 0.7 }, { m: 64, d: 2, v: 0.7, glide: true, leg: true }, { m: 62, d: 1.2, v: 0.7, glide: true, leg: true }, { m: 57, d: 2.6, v: 0.7, v2: 0.04, glide: true, leg: true }], () => s.set({ vib: was })); }, true)) });
  }

  /* ------------------------------------------------------------------ lecții */
  const lessons = [
    { id: 'ce-este', title: 'Ce este un theremin', level: 1, minutes: 6,
      html: '<p>Theremin-ul este un instrument electronic inventat de Lev Termen (cunoscut în Occident ca Leon Theremin) în anii 1920. Este unul dintre puținele instrumente care se cântă <b>fără nicio atingere</b>: muzicianul mișcă mâinile în aer, lângă două antene.</p><ul><li><b>Mâna dreaptă</b>, lângă antena verticală, controlează <b>înălțimea</b>: cu cât mâna e mai aproape de antenă, cu atât sunetul este mai ascuțit.</li><li><b>Mâna stângă</b>, lângă antena în formă de buclă, controlează <b>volumul</b>: cu cât mâna e mai aproape de buclă, cu atât sunetul este mai încet.</li></ul><p>Pe scurt, cum funcționează: corpul tău și o antenă se comportă ca un fel de condensator foarte mic. Când mâna se apropie sau se depărtează, capacitatea lui se schimbă foarte puțin, iar circuitele instrumentului transformă această schimbare în înălțimea sau în volumul sunetului. Nu există clape, corzi sau trepte: nota o găsești cu urechea.</p><p class="note">În această aplicație nu există antene reale: <b>suprafața de pe ecran</b> le înlocuiește. Mai jos este o schemă: mută cele două cursoare și ascultă. Scala din aplicație este aleasă astfel încât aceeași deplasare să însemne același interval muzical (scală logaritmică); pe instrumentul real răspunsul depinde de model și de reglaj.</p>',
      demo: fieldDemo },
    { id: 'pozitia-mainilor', title: 'Poziția mâinilor și suprafața', level: 1, minutes: 5,
      html: '<p>Stai drept, relaxat, cu umerii liberi. La instrumentul real, mâna dreaptă stă lângă antena verticală, cu degetele ușor curbate; mișcările mici ale degetelor dau variații fine, mișcarea întregii mâini dă salturi mari. Mâna stângă stă deasupra buclei, iar ridicarea sau coborârea ei schimbă volumul. Tehnicile diferă de la o școală la alta; un profesor îți poate arăta detaliile.</p><p>În aplicație, „aerul” este o suprafață pe care o atingi sau o tragi cu degetul:</p><ul><li><b>Stânga–dreapta = înălțime.</b> Dreapta e mai ascuțit, ca la antena din dreapta a instrumentului. Distanțele sunt logaritmice: fiecare octavă are aceeași lățime.</li><li><b>Sus–jos = volum.</b> Sus este mai tare, jos este mai încet; în banda de jos nu se aude nimic (mâna lângă buclă). Alegerea aceasta se potrivește cu instrumentul real: mâna care se ridică de la buclă dă volum.</li></ul><p>Cu tastatura: săgeți stânga/dreapta pentru înălțime (Shift = pași mici), sus/jos pentru volum, bara de spațiu pornește sau oprește sunetul. Pe telefon, suprafața nu derulează pagina: derulezi atingând în afara ei.</p>',
      demo: (el) => surfaceDemo(el, { cfg: { grid: 'maj' }, text: 'Atinge și mișcă degetul. Observă cum se schimbă numele notei și volumul.' }) },
    { id: 'volum', title: 'Controlul volumului: atac și final', level: 1, minutes: 6,
      html: '<p>La theremin nu apeși o clapă: sunetul apare și dispare prin volum. De aceea <b>atacul</b> (începutul notei) și <b>finalul</b> sunt la fel de importante ca nota însăși.</p><ul><li><b>Atac lin:</b> începi din liniște și urci volumul încet. Evită „pocnetul” de la începutul notei.</li><li><b>Final stins:</b> coborâi volumul înainte să schimbi sau să oprești nota.</li><li><b>Nuanțe:</b> crescendo (tot mai tare) și diminuendo (tot mai încet) sunt exerciții de bază.</li><li>Pentru a separa două note, volumul scade scurt între ele.</li></ul>',
      demo: volumeDemo },
    { id: 'prima-nota', title: 'Prima notă stabilă', level: 1, minutes: 7,
      html: '<p>Pe un instrument fără trepte, urechea este singurul tău ghid. Procedura:</p><ol><li>Ascultă mai întâi nota țintă.</li><li>Pornește de la volum mic și mișcă degetul <b>încet</b> spre țintă. Mișcările mari trec peste notă.</li><li>Când ești aproape, folosește mișcări foarte mici; auzi „bătăile” sau tremurul care dispar când te apropii.</li><li>Corectează în funcție de cenți: <b>100 de cenți = un semiton</b>. Sub 15 cenți abatere, nota sună aproape curat.</li></ol><p>Folosește grila și banda țintă ca ajutor; mai târziu le poți ascunde.</p>',
      demo: (el) => intonationPanel(el, true) },
    { id: 'tine-nota', title: 'Intonație: ținerea unei note', level: 2, minutes: 8,
      html: '<p>Să ajungi la notă este primul pas; să o <b>ții</b> este al doilea. Mâna se mișcă mereu puțin, iar sunetul se mișcă odată cu ea. Sfaturi: relaxează umărul și brațul, sprijină cotul sau stai într-o poziție stabilă, respiră liniștit.</p><p>În joc, trebuie să ții nota 5 secunde; scorul este <b>abaterea medie</b> față de țintă, în cenți. Încearcă și fără ajutor vizual.</p>',
      demo: (el) => holdGame(el, true) },
    { id: 'glissando', title: 'Glissando și portamento', level: 2, minutes: 7,
      html: '<p>Pe theremin, trecerea de la o notă la alta este, în mod natural, o <b>alunecare</b>. Două cuvinte utile:</p><ul><li><b>Glissando:</b> alunecare continuă și vizibilă între două note îndepărtate.</li><li><b>Portamento:</b> alunecare scurtă și expresivă între două note apropiate, ca o „legătură” între ele.</li></ul><p>În aplicație ai trei grade de portamento (fin, mediu, lent): cu cât e mai lent, cu atât sunetul „urmărește” mai încet degetul. Opțiunea <b>Lipire la notă</b> face exact opusul unui glissando liber: sunetul sare la cea mai apropiată notă, iar portamentul ajută la netezirea saltului.</p><p>Poți antrena glissando-ul în tabul „Antrenament”.</p>',
      demo: glideDemo },
    { id: 'intervale', title: 'Intervale: cvintă și octavă', level: 2, minutes: 8,
      html: '<p>Un interval este distanța dintre două note, măsurată în semitonuri.</p><ul><li><b>Octava</b>: 12 semitonuri; a doua notă are frecvența dublă (de exemplu Do4 → Do5).</li><li><b>Cvinta perfectă</b>: 7 semitonuri (de exemplu Do → Sol).</li><li>Alte intervale utile: terța mare (4 semitonuri), terța mică (3), cvarta perfectă (5), secunda mare (2).</li></ul><p>Fiindcă scala suprafeței este logaritmică, <b>un interval are aceeași lățime oriunde</b>: dacă înveți „cât de mult” înseamnă o cvintă, îți merge de oriunde. Antrenează-ți urechea și în tabul „Antrenament”, unde recunoști intervale.</p>',
      demo: intervalDemo },
    { id: 'vibrato', title: 'Vibrato controlat', level: 3, minutes: 8,
      html: '<p>Vibrato-ul este o mică oscilație regulată a înălțimii, care face nota „vie”. La theremin se face natural, mișcând ușor mâna sau degetele înainte și înapoi. De obicei este în jur de 5–6 ondulații pe secundă, cu o amplitudine de câteva zeci de cenți, dar gustul diferă.</p><ul><li>Începe nota <b>fără</b> vibrato și adaugă-l după o clipă.</li><li>Păstrează centrul oscilației pe notă, nu sub ea.</li><li>Mișcări mici și regulate; evită tremurul nervos.</li></ul><p>Opțiunea „Vibrato automat” adaugă o oscilație regulată, ca să auzi cum sună; apoi încearcă singur.</p>',
      demo: vibratoDemo },
    { id: 'gama', title: 'Gama Do major pe axa continuă', level: 2, minutes: 10,
      html: '<p>Gama Do major are doar note naturale: Do, Re, Mi, Fa, Sol, La, Si, Do. Structura ei este <b>ton, ton, semiton, ton, ton, ton, semiton</b>. Pe suprafață, tonurile sunt două lățimi, semitonurile una; Mi–Fa și Si–Do sunt perechile apropiate.</p><p>Pe un instrument cu clape sau trepte nota „se află” acolo; aici trebuie s-o găsești cu urechea, apoi s-o verifici cu grila. Încearcă urcarea și coborârea, mai întâi cu grila, apoi fără lipire.</p>',
      demo: (el) => scalePanel(el, true) },
    { id: 'oda', title: 'O melodie lentă: Odă bucuriei', level: 2, minutes: 12,
      html: '<p>Odă bucuriei este o temă din Simfonia a 9-a de Beethoven (domeniu public). O cântăm lent, în Do major. Notele sunt aproape toate vecine, deci mișcarea este mică.</p><ul><li>Ascultă mai întâi modelul.</li><li>Cântă cu ghid: banda aurie este nota curentă; cea verde este următoarea. Pregătește-te din timp pentru nota următoare.</li><li>Dacă e prea greu, scade tempoul la 40 BPM sau pornește „Lipirea la notă”.</li></ul>',
      demo: (el) => melodyGame(el, [MELODII[0]]) },
    { id: 'frazare', title: 'Frazare: legato și staccato prin volum', level: 3, minutes: 10,
      html: '<p>Fraza muzicală este ca o propoziție: are început, culme și final. La theremin, frazarea se face în principal prin <b>volum</b>.</p><ul><li><b>Legato:</b> volumul rămâne constant între note; mâna dreaptă alunecă de la o notă la alta, cu portamento fin.</li><li><b>Staccato:</b> notele sunt scurte; volumul scade complet între ele.</li><li><b>Respirația frazei:</b> începi mai încet, crești spre mijloc, închei mai încet.</li></ul>',
      demo: phraseDemo },
    { id: 'film', title: 'Theremin-ul în muzica de film', level: 1, minutes: 5,
      html: '<p>Sunetul theremin-ului, alunecător și „din altă lume”, a fost asociat adesea cu filmele științifico-fantastice și de mister din anii ’50. Aici nu numim piese concrete. Important este ce îl face potrivit pentru astfel de scene: glissando-urile lungi, vibrato-ul lent, volumul care crește și scade, notele ținute.</p><p>Poți încerca singur: ține o notă, adaugă vibrato lent și lasă volumul să respire.</p>',
      demo: filmDemo },
  ];

  /* ------------------------------------------------------------------ taburi */
  function playTab(el) {
    const saved = S.store.get(K('cfg'), {});
    const s = makeSurface({ lo: 48, oct: saved.oct === 4 ? 4 : 3, grid: ['none', 'maj', 'chrom'].includes(saved.grid) ? saved.grid : 'maj', snap: !!saved.snap, vib: !!saved.vib, glide: [0.02, 0.06, 0.18].includes(saved.glide) ? saved.glide : 0.06, h: 380 });
    el.append(stage(intro('Mâna dreaptă = înălțime: stânga–dreapta (dreapta e mai ascuțit). Mâna stângă = volum: sus–jos (sus e mai tare, jos e liniște). Vibrato manual: mișcă degetul ușor stânga–dreapta.'),
      controls(s, { grid: true, snap: true, vib: true, glide: true, oct: true, persist: true }), s.el, readout(s)),
      h('div.card', h('h3', 'Cum se cântă'),
        h('ul.small', h('li', 'Începe din liniște (jos), urcă volumul, apoi caută nota cu urechea.'),
          h('li', 'Grila te ajută să vezi unde sunt notele; „Lipire la notă” face ca sunetul să sară la cea mai apropiată notă.'),
          h('li', 'Afișajul arată cea mai apropiată notă și abaterea în cenți (100 de cenți = un semiton). La La4 sunetul are 440 Hz.'),
          h('li', 'Pe desktop poți folosi și tastatura: săgeți și bara de spațiu.'))));
  }
  function intonationTab(el) { el.append(h('div.col', { style: { gap: '14px' } })); const box = el.lastChild; intonationPanel(box, false); }
  function gameTab(el) { scalePanel(el, false); }
  function trainTab(el) {
    const defs = [['hold', 'Ține nota 5 s', holdGame], ['gliss', 'Glissando la țintă', glissGame], ['iv', 'Recunoaște intervalul', intervalGame]];
    const seg = h('div.theremin-seg', { role: 'group', 'aria-label': 'Alege exercițiul' }), box = h('div.col');
    let cleanup = null;
    const show = (id) => {
      if (cleanup) cleanup(); box.replaceChildren(); S.store.set(K('train'), id);
      [...seg.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      cleanup = defs.find((d) => d[0] === id)[2](box, false);
    };
    defs.forEach((d) => seg.append(h('button.btn', { type: 'button', 'data-id': d[0], onclick: () => show(d[0]) }, d[1])));
    el.append(seg, box);
    const last = S.store.get(K('train'), 'hold'); show(defs.some((d) => d[0] === last) ? last : 'hold');
  }
  function melodiiTab(el) { melodyGame(el, MELODII); }

  S.register({
    id: 'theremin', name: 'Theremin', family: 'Electronice',
    tagline: 'Se cântă fără atingere: o mână pentru înălțime, una pentru volum.',
    intro: 'Un instrument electronic inventat în anii 1920, cântat în aer, fără atingere. Aici îl cântăm pe o suprafață: stânga–dreapta pentru înălțime, sus–jos pentru volum. Cel mai important instrument al theremin-ului este urechea ta.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'intonatie', label: 'Intonație', render: intonationTab },
      { id: 'game', label: 'Game', render: gameTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'melodii', label: 'Melodii', render: melodiiTab },
    ],
  });
})();
