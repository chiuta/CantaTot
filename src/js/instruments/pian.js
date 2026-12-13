/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul PIAN. Vezi MODULE_API.md. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= CSS ================= */
  if (!document.getElementById('pian-style')) {
    const st = document.createElement('style'); st.id = 'pian-style';
    st.textContent = `
.pian-kbwrap { padding-bottom: 8px; scrollbar-color: #53665f transparent; }
.pian-kb { position: relative; margin: 0 auto; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.pian-felt { height: 24px; background: linear-gradient(#7c2a26, #5c1c1a); border-radius: 6px 6px 0 0; position: relative; touch-action: pan-x; cursor: grab; }
.pian-felt span { position: absolute; top: 4px; font: 700 10px/16px var(--font-body); color: #f1d3c8; white-space: nowrap; letter-spacing: .04em; text-transform: uppercase; pointer-events: none; }
.pian-felt span::before { content: ""; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #e0a443; margin-right: 5px; vertical-align: 1px; }
.pian-keys { position: relative; touch-action: none; cursor: pointer; }
.pian-key { position: absolute; top: 0; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; padding-bottom: 7px; box-sizing: border-box; }
.pian-key > * { pointer-events: none; }
.pian-w { height: 100%; background: linear-gradient(#e9e5db, #fbf9f3 14%, #fffefa); border: 1px solid #7d837f; border-top: 0; border-radius: 0 0 6px 6px; color: #26312e; z-index: 1; box-shadow: inset 0 -5px 0 #dcd7cb; }
.pian-b { height: 61%; background: linear-gradient(#323837, #0b0e0d); border-radius: 0 0 4px 4px; color: #eef2ee; z-index: 2; box-shadow: 0 3px 4px rgba(0,0,0,.55), inset 0 -6px 0 #1d2221; padding-bottom: 9px; }
.pian-w.is-down { background: #d5d0c3; box-shadow: inset 0 -2px 0 #c3bdae; }
.pian-b.is-down { background: #414948; box-shadow: 0 1px 2px rgba(0,0,0,.5), inset 0 -3px 0 #2a302f; }
.pian-w.is-lit { background: linear-gradient(#f3cf8a, #eab85a); box-shadow: inset 0 -5px 0 #cf9a37; }
.pian-b.is-lit { background: linear-gradient(#d39a35, #a36a0c); box-shadow: 0 3px 4px rgba(0,0,0,.55), inset 0 -6px 0 #7c4f08; }
.pian-w.is-lh { background: linear-gradient(#b5e6d9, #86cfbc); box-shadow: inset 0 -5px 0 #5aa893; }
.pian-b.is-lh { background: linear-gradient(#4fae98, #25715f); box-shadow: 0 3px 4px rgba(0,0,0,.55), inset 0 -6px 0 #1a5445; }
.pian-w.is-target { background: linear-gradient(#f7dca6, #f0c060); box-shadow: inset 0 -5px 0 #cf9a37, inset 0 0 0 3px #e0a443; animation: pian-pulse 1.1s ease-in-out infinite; }
.pian-b.is-target { background: linear-gradient(#e0a443, #a36a0c); box-shadow: 0 0 0 3px #f3cf8a; animation: pian-pulse 1.1s ease-in-out infinite; }
.pian-w.is-good, .pian-b.is-good { background: #6fcf99; box-shadow: inset 0 -5px 0 #3f9e6a; animation: none; }
.pian-w.is-bad, .pian-b.is-bad { background: #ef8d80; box-shadow: inset 0 -5px 0 #c25446; animation: none; }
@keyframes pian-pulse { 50% { filter: brightness(1.13); } }
.pian-nm { font: 700 11px/1 var(--font-body); }
.pian-b .pian-nm { font-size: 9px; font-weight: 600; }
.pian-kc { font: 600 10px/1 var(--font-body); border: 1px solid currentColor; border-radius: 4px; padding: 2px 4px; opacity: .62; min-width: 16px; text-align: center; }
.pian-bd { width: 22px; height: 22px; border-radius: 50%; background: #14201e; color: #fff; font: 700 12px/22px var(--font-body); text-align: center; }
.pian-bd.lh { background: #1a5445; }
.pian-b .pian-bd { background: #f4f1ea; color: #14201e; width: 20px; height: 20px; line-height: 20px; }
.pian-bd:empty, .pian-nm:empty, .pian-kc:empty { display: none; }
.pian-msg { min-height: 1.6em; font-weight: 600; }
.pian-stage-good { color: #7fdcaa; } .pian-stage-bad { color: #f5a195; }
.pian-big { font: 800 1.7rem/1.1 var(--font-display); }
.pian-staff { color: var(--ink); display: block; width: 100%; height: auto; }
.pian-staffbox { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 8px 12px; min-width: 0; }
.stage .pian-staffbox { background: #f6f4ee; border-color: #f6f4ee; }
.stage .pian-staff { color: #16211f; }
.pian-ribbon { display: flex; gap: 3px; padding: 4px 2px 8px; align-items: stretch; }
.pian-cell { flex: 0 0 auto; border: 1px solid var(--stage-line); border-radius: 6px; padding: 5px 4px; text-align: center; font: 700 12px/1.2 var(--font-body); color: #c9d5d0; display: flex; flex-direction: column; gap: 2px; box-sizing: border-box; }
.pian-cell small { font-size: 11px; font-weight: 600; color: #9db0aa; }
.pian-cell.lh small { color: #86cfbc; }
.pian-cell.done { opacity: .45; }
.pian-cell.cur { background: #e0a443; border-color: #e0a443; color: #14201e; }
.pian-cell.cur small { color: #14201e; }
.pian-bar { flex: 0 0 2px; background: var(--stage-line); border-radius: 1px; margin: 0 3px; }
.pian-seg { display: inline-flex; flex-wrap: wrap; gap: 6px; }
.pian-hands { width: 100%; max-width: 460px; height: auto; display: block; margin: 0 auto; }
.pian-hands .f { cursor: pointer; }
.pian-hands .f rect { fill: #e9d9c3; stroke: #8a7558; stroke-width: 1.5; }
.pian-hands .f circle { fill: #14201e; }
.pian-hands .f text { fill: #fff; font: 700 13px var(--font-body); text-anchor: middle; pointer-events: none; }
.pian-hands .f.on rect { fill: #eab85a; }
.pian-hands .f.on circle { fill: #a9690a; }
.pian-hands .palm { fill: #e9d9c3; stroke: #8a7558; stroke-width: 1.5; }
.pian-hands .cap { fill: var(--muted); font: 600 12px var(--font-body); text-anchor: middle; }
.pian-vals { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 10px; }
.pian-val { border: 1px solid var(--line); background: var(--surface); border-radius: 8px; padding: 8px; text-align: center; font-size: .86rem; display: flex; flex-direction: column; align-items: center; gap: 2px; color: var(--ink); }
.pian-val svg { width: 44px; height: 56px; color: var(--ink); }
.pian-rhy { display: grid; grid-template-columns: repeat(8, 1fr); gap: 3px; }
.pian-rhy i { font-style: normal; text-align: center; font: 600 11px var(--font-body); color: #9db0aa; }
.pian-rhy i.on { color: #e0a443; }
.pian-rhy b { border: 1px solid var(--stage-line); border-radius: 6px; height: 40px; display: grid; place-items: center; font: 700 12px var(--font-body); color: #c9d5d0; }
.pian-rhy b.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.pian-check { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; border-bottom: 1px solid var(--line); cursor: pointer; }
.pian-check input { width: 20px; height: 20px; margin-top: 2px; accent-color: var(--good); flex: 0 0 auto; }
.pian-opts { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.pian-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 300px); gap: 14px; align-items: center; }
@media (max-width: 800px) { .pian-two { grid-template-columns: minmax(0, 1fr); } .pian-two .pian-staffbox { max-width: 300px; } }
.pian-fing { font: 700 1.05rem var(--font-body); letter-spacing: .14em; }
`;
    document.head.append(st);
  }

  /* ================= lifecycle helpers ================= */
  let timers = [], liveKbs = [], currentSeq = null, extraCleanup = [];
  function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); S.onLeave(cleanupAll); return id; }
  function cleanupAll() {
    if (currentSeq) currentSeq.stop();
    timers.forEach(clearTimeout); timers = [];
    liveKbs.slice().forEach((k) => k.destroy()); liveKbs = [];
    extraCleanup.forEach((f) => { try { f(); } catch (e) {} }); extraCleanup = [];
  }

  /* ================= piano voice ================= */
  const waves = new Map();
  let hammerBuf = null;
  function waveFor(c, midi, f) {
    const band = Math.round(midi / 3);
    if (waves.has(band)) return waves.get(band);
    const p = midi < 45 ? 1.05 : midi < 57 ? 1.3 : midi < 69 ? 1.55 : midi < 81 ? 1.9 : 2.4;
    const n = Math.max(3, Math.min(26, Math.floor(9500 / f)));
    const re = new Float32Array(n + 1), im = new Float32Array(n + 1);
    for (let k = 1; k <= n; k++) im[k] = Math.pow(k, -p) * (0.55 + 0.45 * Math.abs(Math.sin(k * Math.PI * 0.117 + 0.4)));
    im[1] = 1;
    const w = c.createPeriodicWave(re, im);
    waves.set(band, w); return w;
  }
  /* voice(midi, {when, dur (s, opțional), vel 0..1}) -> {stop(at), kill()} */
  function voice(midi, o = {}) {
    const c = A.ctx(), out = A.out, f = M.freq(midi), t = Math.max(o.when || 0, c.currentTime), vel = o.vel == null ? 0.75 : o.vel;
    const T = Math.max(1.1, Math.min(9, 9 - (midi - 28) * 0.11));
    const peak = 0.26 * (0.25 + 0.75 * vel) * (midi < 50 ? 1.15 : midi > 84 ? 0.8 : 1);
    const env = c.createGain(), rel = c.createGain(), flt = c.createBiquadFilter();
    flt.type = 'lowpass'; flt.Q.value = 0.5;
    const cut0 = Math.min(13000, f * (5 + 11 * vel) + 600), cut1 = Math.min(9000, f * 2.4 + 300);
    flt.frequency.setValueAtTime(cut0, t); flt.frequency.setTargetAtTime(cut1, t + 0.01, 0.22 + T * 0.05);
    env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(peak, t + 0.004);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, t + 0.3); env.gain.exponentialRampToValueAtTime(0.0004, t + T);
    const w = waveFor(c, midi, f), det = midi < 48 ? 1.2 : 2.6, oscs = [];
    [-det, det].forEach((d) => { const os = c.createOscillator(); os.setPeriodicWave(w); os.frequency.value = f; os.detune.value = d; os.connect(flt); os.start(t); os.stop(t + T + 0.1); oscs.push(os); });
    // lovitura ciocănelului
    if (!hammerBuf) { hammerBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.04), c.sampleRate); const d = hammerBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); }
    const hs = c.createBufferSource(), hf = c.createBiquadFilter(), hg = c.createGain();
    hs.buffer = hammerBuf; hf.type = 'bandpass'; hf.frequency.value = Math.min(5000, 900 + f * 2); hf.Q.value = 0.8; hg.gain.value = 0.10 * vel;
    hs.connect(hf); hf.connect(hg); hg.connect(rel); hs.start(t);
    flt.connect(env); env.connect(rel); rel.connect(out);
    let stopped = false;
    const end = (s, tc) => { if (stopped) return; stopped = true; rel.gain.setTargetAtTime(0, s, tc); oscs.forEach((os) => { try { os.stop(Math.min(t + T + 0.1, s + tc * 8 + 0.05)); } catch (e) {} }); };
    const v = { stop(at) { end(Math.max(at || c.currentTime, t + 0.03), 0.07); }, kill() { stopped = false; rel.gain.cancelScheduledValues(0); end(c.currentTime, 0.012); } };
    if (o.dur != null) v.stop(t + o.dur);
    return v;
  }

  /* ================= sequencer ================= */
  /* evs: [{t, d (bătăi), m: midi | [midi], f: deget, h: 'L'|'R', v}] */
  function playSeq(evs, bpm, o = {}) {
    if (currentSeq) currentSeq.stop();
    const c = A.ctx(), spb = 60 / bpm, t0 = c.currentTime + 0.12, voices = [], my = [];
    let done = false, end = 0;
    evs.forEach((e, i) => {
      const when = t0 + e.t * spb, len = e.d * spb;
      [].concat(e.m).forEach((m) => voices.push(voice(m, { when, dur: len * 0.96 + (o.pedal ? 1.6 : 0.02), vel: e.v || o.vel || 0.72 })));
      my.push(setTimeout(() => o.onNote && o.onNote(e, i), (when - c.currentTime) * 1000));
      my.push(setTimeout(() => o.onOff && o.onOff(e, i), (when + len * 0.88 - c.currentTime) * 1000));
      end = Math.max(end, e.t + e.d);
    });
    function finish(natural) {
      if (done) return; done = true; my.forEach(clearTimeout);
      if (!natural) voices.forEach((v) => v.kill());
      if (currentSeq === p) currentSeq = null;
      if (o.onEnd) o.onEnd(natural);
    }
    my.push(setTimeout(() => finish(true), (t0 + end * spb - c.currentTime) * 1000 + 60));
    const p = { stop() { finish(false); } };
    currentSeq = p; S.onLeave(cleanupAll);
    return p;
  }
  // leagă un sequencer de o claviatură
  function kbHooks(kb, extra = {}) {
    return Object.assign({
      onNote(e, i) { [].concat(e.m).forEach((m) => kb.light(m, e.h === 'L' ? 'lh' : 'lit')); if (extra.note) extra.note(e, i); },
      onOff(e) { [].concat(e.m).forEach((m) => { kb.unlight(m, 'lit'); kb.unlight(m, 'lh'); }); },
    }, extra);
  }

  /* ================= keyboard ================= */
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  const PC_KEYS = [['KeyA', 0, 'A'], ['KeyW', 1, 'W'], ['KeyS', 2, 'S'], ['KeyE', 3, 'E'], ['KeyD', 4, 'D'], ['KeyF', 5, 'F'], ['KeyT', 6, 'T'], ['KeyG', 7, 'G'], ['KeyY', 8, 'Y'], ['KeyH', 9, 'H'], ['KeyU', 10, 'U'], ['KeyJ', 11, 'J'], ['KeyK', 12, 'K'], ['KeyO', 13, 'O'], ['KeyL', 14, 'L'], ['KeyP', 15, 'P'], ['Semicolon', 16, ';'], ['Quote', 17, '\'']];

  /* opts: from, to (midi, clape albe), w (lățime clapă albă), height, names, pcBase (midi pentru tasta A; null = fără tastatură),
     letters (afișează literele), sound, onDown(m), onUp(m), onKey(code, down) */
  function makeKeyboard(o) {
    const W = o.w || 44, H = o.height || 168, BW = Math.round(W * 0.6);
    const keysEl = h('div.pian-keys', { style: { height: H + 'px' } });
    const felt = h('div.pian-felt');
    const map = new Map(), held = new Map(), sustained = [], ptr = new Map(), codeDown = new Map();
    let wi = 0;
    for (let m = o.from; m <= o.to; m++) {
      const black = isBlack(m);
      const nm = h('span.pian-nm'), kc = h('span.pian-kc'), bd = h('span.pian-bd');
      const el = h('div.pian-key.' + (black ? 'pian-b' : 'pian-w'), { 'data-m': m }, bd, kc, nm);
      if (black) { el.style.left = wi * W - BW / 2 + 'px'; el.style.width = BW + 'px'; }
      else { el.style.left = wi * W + 'px'; el.style.width = W + 'px'; if (m === 60) felt.append(h('span', { style: m + 4 > o.to ? { right: '6px' } : { left: wi * W + 6 + 'px' } }, 'Do central')); wi++; }
      map.set(m, { el, nm, kc, bd, x: black ? wi * W : (wi - 1) * W + W / 2 });
      keysEl.append(el);
    }
    const inner = h('div.pian-kb', { style: { width: wi * W + 'px' } }, felt, keysEl);
    const wrap = h('div.scroll-x.pian-kbwrap', { role: 'group', 'aria-label': 'Claviatură de pian' }, inner);
    const kb = { el: wrap, pedal: false, from: o.from, to: o.to, pcBase: o.pcBase == null ? null : o.pcBase };

    function down(m, vel) {
      const k = map.get(m); if (!k) return;
      if (o.sound !== false) { const old = held.get(m); if (old) old.stop(); held.set(m, voice(m, { vel: vel == null ? 0.75 : vel })); }
      k.el.classList.add('is-down');
      if (o.onDown) o.onDown(m);
    }
    function up(m) {
      const k = map.get(m); if (!k) return;
      k.el.classList.remove('is-down');
      const v = held.get(m);
      if (v) { held.delete(m); if (kb.pedal) sustained.push(v); else v.stop(); }
      if (o.onUp) o.onUp(m);
    }
    kb.down = down; kb.up = up;
    kb.setPedal = (b) => { kb.pedal = b; if (!b) { sustained.forEach((v) => v.stop()); sustained.length = 0; } };
    kb.has = (m) => map.has(m);
    kb.light = (m, cls) => { const k = map.get(m); if (k) k.el.classList.add('is-' + cls); };
    kb.unlight = (m, cls) => { const k = map.get(m); if (k) k.el.classList.remove('is-' + cls); };
    kb.flash = (m, cls, ms) => { kb.light(m, cls); later(() => kb.unlight(m, cls), ms || 350); };
    kb.badge = (m, txt, hand) => { const k = map.get(m); if (!k) return; k.bd.textContent = txt == null ? '' : txt; k.bd.classList.toggle('lh', hand === 'L'); };
    kb.clear = () => map.forEach((k) => { k.el.className = k.el.className.replace(/\s*is-(lit|lh|target|good|bad)/g, ''); k.bd.textContent = ''; });
    kb.setNames = (mode) => map.forEach((k, m) => { k.nm.textContent = mode ? M.ro(m) : ''; });
    kb.label = (m, txt) => { const k = map.get(m); if (k) k.nm.textContent = txt; };
    kb.setLetters = (on) => map.forEach((k, m) => { const e = kb.pcBase != null && on && PC_KEYS.find((p) => p[1] === m - kb.pcBase); k.kc.textContent = e ? e[2] : ''; });
    kb.scrollTo = (m) => { const k = map.get(m); if (k) wrap.scrollLeft = Math.max(0, k.x - wrap.clientWidth / 2); };
    kb.reveal = (m) => { const k = map.get(m); if (!k) return; const l = wrap.scrollLeft, cw = wrap.clientWidth; if (k.x < l + 40 || k.x > l + cw - 40) wrap.scrollTo({ left: Math.max(0, k.x - cw / 2), behavior: 'smooth' }); };

    const keyAt = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); const k = t && t.closest && t.closest('.pian-key'); return k && keysEl.contains(k) ? +k.dataset.m : null; };
    const velAt = (e, m) => { const r = map.get(m).el.getBoundingClientRect(); return 0.45 + 0.5 * Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); };
    keysEl.addEventListener('pointerdown', (e) => {
      if (e.button) return; const m = keyAt(e); if (m == null) return;
      e.preventDefault(); try { keysEl.setPointerCapture(e.pointerId); } catch (err) {}
      ptr.set(e.pointerId, m); down(m, velAt(e, m));
    });
    keysEl.addEventListener('pointermove', (e) => {
      if (!ptr.has(e.pointerId)) return;
      const m = keyAt(e), prev = ptr.get(e.pointerId);
      if (m === prev) return;
      if (prev != null) up(prev); ptr.set(e.pointerId, m); if (m != null) down(m, velAt(e, m));
    });
    const pend = (e) => { if (!ptr.has(e.pointerId)) return; const prev = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (prev != null) up(prev); };
    keysEl.addEventListener('pointerup', pend); keysEl.addEventListener('pointercancel', pend);
    keysEl.addEventListener('contextmenu', (e) => e.preventDefault());

    const typing = (t) => t && (t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && !/^(range|checkbox|radio|button)$/.test(t.type)));
    function kd(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
      if (o.onKey && o.onKey(e.code, true, e) === true) { e.preventDefault(); return; }
      if (kb.pcBase == null) return;
      const p = PC_KEYS.find((q) => q[0] === e.code); if (!p) return;
      e.preventDefault(); if (e.repeat || codeDown.has(e.code)) return;
      const m = kb.pcBase + p[1]; if (!map.has(m)) return;
      codeDown.set(e.code, m); down(m, 0.75); kb.reveal(m);
    }
    function ku(e) {
      if (o.onKey && o.onKey(e.code, false, e) === true) { e.preventDefault(); return; }
      if (codeDown.has(e.code)) { up(codeDown.get(e.code)); codeDown.delete(e.code); }
    }
    function blur() { codeDown.forEach((m) => up(m)); codeDown.clear(); }
    if (o.pcBase != null || o.onKey) { window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur); }
    kb.destroy = () => {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur);
      held.forEach((v) => v.stop()); held.clear(); sustained.forEach((v) => v.stop()); sustained.length = 0;
      const i = liveKbs.indexOf(kb); if (i >= 0) liveKbs.splice(i, 1);
    };
    liveKbs.push(kb); S.onLeave(cleanupAll);
    if (o.names) kb.setNames(true);
    if (o.letters) kb.setLetters(true);
    return kb;
  }

  /* ================= small UI helpers ================= */
  function toggle(label, on, fn) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!on), onclick: () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); fn(v); } }, label);
    b.set = (v) => b.setAttribute('aria-pressed', String(!!v));
    return b;
  }
  /* segmented: items [[id, label]], returns el; el.value */
  function seg(items, value, fn, label) {
    const el = h('div.pian-seg', { role: 'group', 'aria-label': label || null });
    const set = (v, fire) => { el.value = v; [...el.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); if (fire) fn(v); };
    items.forEach(([id, lab]) => el.append(h('button.btn', { type: 'button', 'data-v': id, onclick: () => set(id, true) }, lab)));
    set(value, false); el.set = set;
    return el;
  }
  const RO_L = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], LPC = [0, 2, 4, 5, 7, 9, 11];
  const roFull = (m) => M.ro(m) + (m === 60 ? ' central' : '');

  /* ================= staff (SVG) ================= */
  const TREBLE = 'M 1 34 C -4 34 -6.5 28 -1.5 24.5 C 4.5 21 11.5 26.5 10.5 34 C 9.5 41.5 0 44.5 -6.5 39 C -13.5 32.5 -9 21.5 -2 14 C 4 7.5 8.5 0 6.5 -9 C 5.5 -15.5 1.5 -16.5 -0.5 -10 C -2.5 -3 0.5 12 3 30 C 4.8 42 6 50 3.5 55 C 1 59.5 -5 59 -6.5 54';
  const BASS = 'M -7 11 C -8 2 7 -3 10 8 C 12.5 19 1 31 -10 38';
  function dia(m) { const pc = ((m % 12) + 12) % 12, oct = Math.floor(m / 12) - 1; let i = LPC.indexOf(pc), sharp = false; if (i < 0) { i = LPC.indexOf(pc - 1); sharp = true; } return { d: oct * 7 + i, sharp }; }
  /* staffSVG({clef: 'treble'|'bass'|'grand', notes: [{m, clef, color, label, hollow}], width, spacing}) */
  function staffSVG(o) {
    const grand = o.clef === 'grand', notes = o.notes || [], sp = o.spacing || 40;
    const X0 = 72, width = o.width || Math.max(210, X0 + notes.length * sp + 14);
    const T0 = 44, B0 = grand ? 134 : 44, height = (grand ? B0 : T0) + 40 + 52;
    let s = '';
    const line = (x1, y1, x2, y2, w, col) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col || 'currentColor'}" stroke-width="${w || 1.1}" stroke-linecap="round"/>`;
    const staff = (top) => { for (let i = 0; i < 5; i++) s += line(10, top + i * 10, width - 8, top + i * 10); };
    const treble = (top) => { s += `<g transform="translate(34 ${top})"><path d="${TREBLE}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-4.6" cy="53.6" r="2.9" fill="currentColor"/></g>`; };
    const bass = (top) => { s += `<g transform="translate(34 ${top})"><path d="${BASS}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="-6.4" cy="11.5" r="3.4" fill="currentColor"/><circle cx="17" cy="5" r="2" fill="currentColor"/><circle cx="17" cy="15" r="2" fill="currentColor"/></g>`; };
    if (grand || o.clef === 'treble') { staff(T0); treble(T0); }
    if (grand) { staff(B0); bass(B0); s += line(10, T0, 10, B0 + 40, 1.6); }
    if (o.clef === 'bass') { staff(T0); bass(T0); }
    notes.forEach((n, i) => {
      const cl = n.clef || (grand ? (n.m >= 60 ? 'treble' : 'bass') : o.clef), top = grand && cl === 'bass' ? B0 : T0;
      const { d, sharp } = dia(n.m), y = cl === 'treble' ? top + 40 - (d - 30) * 5 : top + 40 - (d - 18) * 5;
      const x = X0 + 16 + i * sp, col = n.color || 'currentColor';
      for (let ly = top + 50; ly <= y; ly += 10) s += line(x - 11, ly, x + 11, ly, 1.3);
      for (let ly = top - 10; ly >= y; ly -= 10) s += line(x - 11, ly, x + 11, ly, 1.3);
      if (sharp) s += `<text x="${x - 19}" y="${y + 5}" font-size="16" fill="${col}" font-family="serif">♯</text>`;
      s += `<ellipse cx="${x}" cy="${y}" rx="6.6" ry="4.7" transform="rotate(-22 ${x} ${y})" fill="${n.hollow ? 'none' : col}" stroke="${col}" stroke-width="1.6"/>`;
      if (!n.whole) s += y > top + 20 ? line(x + 6, y - 1.5, x + 6, y - 31, 1.5, col) : line(x - 6, y + 1.5, x - 6, y + 31, 1.5, col);
      if (n.label) { const ly = grand ? (cl === 'treble' ? T0 - 26 : B0 + 40 + 44) : top + 40 + 44; s += `<text x="${x}" y="${ly}" text-anchor="middle" font-size="12" font-weight="700" fill="${col}" style="font-family:var(--font-body)">${n.label}</text>`; }
    });
    const box = h('div.pian-staffbox', { html: `<svg class="pian-staff" viewBox="0 0 ${width} ${height}" role="img" aria-label="${o.aria || 'Portativ'}" style="max-width:${Math.round(width * (o.zoom || 1.5))}px;margin:0 auto">${s}</svg>` });
    return box;
  }

  /* ================= songs ================= */
  /* fraze: "E4:1:3" = notă:bătăi:deget; prefix L la deget = mâna stângă */
  function parseSong(song) {
    const notes = []; let t = 0;
    song.phrases.forEach((ph, pi) => ph.trim().split(/\s+/).forEach((tok) => {
      const [n, d, f] = tok.split(':'), left = f[0] === 'L';
      notes.push({ m: M.midi(n), d: +d, t, f: left ? f.slice(1) : f, h: left ? 'L' : 'R', p: pi }); t += +d;
    }));
    return notes;
  }
  const ODA_A = 'E4:1:3 E4:1:3 F4:1:4 G4:1:5 G4:1:5 F4:1:4 E4:1:3 D4:1:2 C4:1:1 C4:1:1 D4:1:2 E4:1:3 ';
  const SONGS = [
    { id: 'oda', title: 'Odă bucuriei', by: 'Ludwig van Beethoven, Simfonia a IX-a (1824)', bpm: 96, beats: 4,
      tip: 'Mâna dreaptă stă în poziția Do (degetul 1 pe Do central). Singurul Sol grav, de la sfârșitul frazei a treia, îl cântă policele mâinii stângi.',
      phrases: [ODA_A + 'E4:1.5:3 D4:0.5:2 D4:2:2', ODA_A + 'D4:1.5:2 C4:0.5:1 C4:2:1',
        'D4:1:2 D4:1:2 E4:1:3 C4:1:1 D4:1:2 E4:0.5:3 F4:0.5:4 E4:1:3 C4:1:1 D4:1:2 E4:0.5:3 F4:0.5:4 E4:1:3 D4:1:2 C4:1:1 D4:1:2 G3:2:L1',
        ODA_A + 'D4:1.5:2 C4:0.5:1 C4:2:1'] },
    { id: 'frate', title: 'Frère Jacques (Frate Ioane)', by: 'cântec tradițional francez', bpm: 104, beats: 4,
      tip: 'La „Sol–La–Sol–Fa” mâna se mută cu o clapă spre dreapta (Sol cu degetul 4, La cu 5). Sol-ul grav de la final îl cântă policele mâinii stângi.',
      phrases: ['C4:1:1 D4:1:2 E4:1:3 C4:1:1 C4:1:1 D4:1:2 E4:1:3 C4:1:1', 'E4:1:3 F4:1:4 G4:2:5 E4:1:3 F4:1:4 G4:2:5',
        'G4:0.5:4 A4:0.5:5 G4:0.5:4 F4:0.5:3 E4:1:2 C4:1:1 G4:0.5:4 A4:0.5:5 G4:0.5:4 F4:0.5:3 E4:1:2 C4:1:1', 'C4:1:1 G3:1:L1 C4:2:1 C4:1:1 G3:1:L1 C4:2:1'] },
    { id: 'stea', title: 'Ah! vous dirai-je, maman (Twinkle, Twinkle)', by: 'melodie tradițională franceză, sec. XVIII', bpm: 100, beats: 4,
      tip: 'Saltul Do–Sol se ia cu degetele 1 și 4, ca să rămână degetul 5 pentru La. După Sol-ul lung, mâna revine în poziția Do (Fa cu degetul 4).',
      phrases: ['C4:1:1 C4:1:1 G4:1:4 G4:1:4 A4:1:5 A4:1:5 G4:2:4 F4:1:4 F4:1:4 E4:1:3 E4:1:3 D4:1:2 D4:1:2 C4:2:1',
        'G4:1:5 G4:1:5 F4:1:4 F4:1:4 E4:1:3 E4:1:3 D4:2:2 G4:1:5 G4:1:5 F4:1:4 F4:1:4 E4:1:3 E4:1:3 D4:2:2',
        'C4:1:1 C4:1:1 G4:1:4 G4:1:4 A4:1:5 A4:1:5 G4:2:4 F4:1:4 F4:1:4 E4:1:3 E4:1:3 D4:1:2 D4:1:2 C4:2:1'] },
    { id: 'mary', title: 'Mary avea un mieluț (Mary Had a Little Lamb)', by: 'cântec tradițional american, sec. XIX', bpm: 108, beats: 4,
      tip: 'Toată melodia stă în poziția de cinci degete în Do: nu muți mâna deloc.',
      phrases: ['E4:1:3 D4:1:2 C4:1:1 D4:1:2 E4:1:3 E4:1:3 E4:2:3', 'D4:1:2 D4:1:2 D4:2:2 E4:1:3 G4:1:5 G4:2:5',
        'E4:1:3 D4:1:2 C4:1:1 D4:1:2 E4:1:3 E4:1:3 E4:1:3 E4:1:3', 'D4:1:2 D4:1:2 E4:1:3 D4:1:2 C4:4:1'] },
  ];

  /* „urmează lumina” + ascultare. songs: listă; opts.pick: arată selectorul de piese */
  function songWidget(el, songs, opts = {}) {
    let song = songs.find((s) => s.id === S.store.get('pian.song')) || songs[0];
    if (!opts.pick) song = songs[0];
    let notes = [], range = [], idx = 0, errors = 0, bpm = song.bpm, playing = null, phrase = 'all', cells = [];
    const kb = makeKeyboard({ from: M.midi('F3'), to: M.midi('C5'), pcBase: 60, letters: S.store.get('pian.letters', false), names: S.store.get('pian.names', true), onDown: press });
    const title = h('h3', ''), by = h('p.muted.small', ''), tip = h('p.small', { style: { maxWidth: '70ch' } });
    const ribbon = h('div.pian-ribbon'), ribWrap = h('div.scroll-x', ribbon);
    const msg = h('div.pian-msg', { 'aria-live': 'polite' });
    const prog = h('span.num.muted.small');
    const tempoLab = h('span.num', '');
    const tempo = h('input', { type: 'range', min: 40, max: 160, step: 2, 'aria-label': 'Tempo', oninput: () => { bpm = +tempo.value; tempoLab.textContent = bpm + ' BPM'; }, onchange: () => { if (playing) { stopListen(); listen(); } } });
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stopListen() : listen()) }, 'Ascultă piesa');
    const restartBtn = h('button.btn', { type: 'button', onclick: () => { stopListen(); reset(); } }, 'De la capăt');
    const phraseSel = h('select.input', { 'aria-label': 'Ce exersezi', onchange: () => { phrase = phraseSel.value; stopListen(); reset(); } });

    function load(sg) {
      song = sg; notes = parseSong(sg); bpm = sg.bpm; tempo.value = bpm; tempoLab.textContent = bpm + ' BPM';
      title.textContent = sg.title; by.textContent = sg.by; tip.textContent = sg.tip;
      phraseSel.replaceChildren(h('option', { value: 'all' }, 'Toată piesa'), ...sg.phrases.map((_, i) => h('option', { value: String(i) }, 'Doar fraza ' + (i + 1))));
      phrase = 'all';
      ribbon.replaceChildren(); cells = [];
      notes.forEach((n, i) => {
        if (i && n.t % sg.beats === 0) ribbon.append(h('span.pian-bar'));
        const c = h('span.pian-cell' + (n.h === 'L' ? '.lh' : ''), { style: { width: 22 + n.d * 16 + 'px' } }, M.ro(n.m), h('small', (n.h === 'L' ? 'S' : '') + n.f));
        cells.push(c); ribbon.append(c);
      });
      reset();
    }
    function reset() {
      range = notes.map((_, i) => i).filter((i) => phrase === 'all' || notes[i].p === +phrase);
      idx = 0; errors = 0; msg.textContent = 'Apasă clapa luminată. Cifra de pe clapă îți spune cu ce deget.'; msg.className = 'pian-msg';
      show();
    }
    function show() {
      kb.clear();
      cells.forEach((c, i) => { const pos = range.indexOf(i); c.classList.toggle('cur', pos === idx && !playing); c.classList.toggle('done', pos < 0 || (pos < idx && !playing)); });
      prog.textContent = 'Nota ' + Math.min(idx + 1, range.length) + ' din ' + range.length + (errors ? ' · greșeli: ' + errors : '');
      if (playing || idx >= range.length) return;
      const n = notes[range[idx]];
      kb.light(n.m, 'target'); kb.badge(n.m, n.f, n.h); kb.reveal(n.m); centre(range[idx]);
    }
    function centre(i) { const c = cells[i]; if (c) ribWrap.scrollTo({ left: Math.max(0, c.offsetLeft - ribWrap.clientWidth / 2 + 30), behavior: 'smooth' }); }
    function press(m) {
      if (playing || idx >= range.length) return;
      const n = notes[range[idx]];
      if (m === n.m) {
        idx++;
        if (idx >= range.length) {
          show(); kb.flash(m, 'good', 500);
          msg.textContent = errors ? 'Ai ajuns la capăt cu ' + errors + (errors === 1 ? ' greșeală' : ' greșeli') + '. Mai cântă o dată, mai rar.' : 'Bravo! Ai cântat totul fără greșeală.';
          msg.className = 'pian-msg pian-stage-good';
          if (!errors && phrase === 'all') { const d = S.store.get('pian.songsDone', {}); d[song.id] = 1; S.store.set('pian.songsDone', d); }
          later(() => { if (idx >= range.length) { idx = 0; errors = 0; show(); } }, 2600);
        } else show();
      } else {
        errors++; kb.flash(m, 'bad', 320);
        msg.textContent = 'Aceea a fost ' + M.ro(m) + '. Caută ' + M.ro(n.m) + ', clapa luminată.'; msg.className = 'pian-msg pian-stage-bad';
        prog.textContent = 'Nota ' + (idx + 1) + ' din ' + range.length + ' · greșeli: ' + errors;
      }
    }
    function listen() {
      const t0 = notes[range[0]].t;
      const evs = range.map((i) => Object.assign({}, notes[i], { t: notes[i].t - t0, i }));
      playing = playSeq(evs, bpm, {
        onNote(e) { kb.light(e.m, e.h === 'L' ? 'lh' : 'lit'); kb.badge(e.m, e.f, e.h); kb.reveal(e.m); cells.forEach((c, j) => c.classList.toggle('cur', j === e.i)); centre(e.i); },
        onOff(e) { kb.unlight(e.m, 'lit'); kb.unlight(e.m, 'lh'); kb.badge(e.m, ''); },
        onEnd() { playing = null; playBtn.textContent = 'Ascultă piesa'; playBtn.classList.add('primary'); show(); },
      });
      playBtn.textContent = 'Oprește'; playBtn.classList.remove('primary');
      msg.textContent = 'Ascultă și urmărește clapele. Portocaliu = mâna dreaptă, verde = mâna stângă.'; msg.className = 'pian-msg';
      show();
    }
    function stopListen() { if (playing) playing.stop(); }

    if (opts.pick) {
      const pick = seg(songs.map((s) => [s.id, s.title.replace(/ \(.*/, '')]), song.id, (id) => { stopListen(); S.store.set('pian.song', id); load(songs.find((s) => s.id === id)); }, 'Alege piesa');
      el.append(pick);
    }
    el.append(h('div.stage',
      h('div.col', { style: { gap: '4px' } }, title, by),
      tip,
      h('div.row', playBtn, restartBtn, h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Tempo', tempo, tempoLab)),
      h('div.row', phraseSel,
        toggle('Nume pe clape', S.store.get('pian.names', true), (v) => { S.store.set('pian.names', v); kb.setNames(v); }),
        toggle('Litere tastatură', S.store.get('pian.letters', false), (v) => { S.store.set('pian.letters', v); kb.setLetters(v); }), prog),
      ribWrap, msg, kb.el,
      h('p.muted.small', 'Sub fiecare notă din bandă este degetul (1 = police … 5 = degetul mic); „S” înseamnă mâna stângă. Pe telefon, derulează claviatura trăgând de banda roșie.')));
    load(song);
    kb.scrollTo(64);
  }

  /* ================= LESSON DEMOS ================= */
  const C5POS = [60, 62, 64, 65, 67], LH5POS = [48, 50, 52, 53, 55];

  function demoPostura(el) {
    const items = ['Stau pe jumătatea din față a scaunului, cu spatele drept și umerii relaxați.', 'Buricul meu este în dreptul lui Do central.', 'Coatele sunt puțin depărtate de corp, antebrațele paralele cu podeaua.', 'Încheietura nu atârnă sub nivelul clapelor și nu se ridică mult deasupra lor.', 'Degetele sunt rotunjite, ca și cum aș ține o minge mică; ating clapa cu vârful.', 'Policele stă întins pe lateral, atingând clapa cu colțul de lângă unghie.', 'Tălpile sunt pe podea (sau pe un suport, dacă nu ajung).'];
    const count = h('span.chip', '0 din ' + items.length);
    const box = h('div.card', h('div.row', h('h3', 'Verifică-te înainte de fiecare exercițiu'), count));
    items.forEach((t) => box.append(h('label.pian-check', h('input', { type: 'checkbox', onchange: () => { count.textContent = box.querySelectorAll('input:checked').length + ' din ' + items.length; } }), h('span', t))));
    const kb = makeKeyboard({ from: 60, to: 72, w: 40, height: 140, names: true });
    el.append(box, h('div.stage', h('h3', 'Primul sunet'), h('p.muted.small', 'Apasă o clapă și ține-o apăsată: sunetul pornește tare și se stinge singur. Ridică degetul: sunetul se oprește. Apasă mai jos pe clapă pentru un sunet mai puternic.'), kb.el));
  }

  function demoClaviatura(el) {
    const kb = makeKeyboard({ from: 48, to: 83, w: 40, height: 150, onDown: guess });
    const msg = h('div.pian-msg', 'Apasă orice clapă ca să-i afli numele.');
    let target = null, score = 0;
    const blacks = (set) => { kb.clear(); for (let m = 48; m <= 83; m++) if (set.includes(m % 12)) kb.light(m, 'lit'); };
    const allOf = (pc, lab) => { kb.clear(); for (let m = 48; m <= 83; m++) if (m % 12 === pc) { kb.light(m, 'lit'); kb.label(m, lab); } };
    function guess(m) {
      if (target == null) { msg.textContent = 'Aceasta este ' + roFull(m) + (isBlack(m) ? ' (se mai numește și ' + RO_L[LPC.indexOf((m + 1) % 12)] + '♭).' : '.'); msg.className = 'pian-msg'; return; }
      if (m % 12 === target) { score++; kb.flash(m, 'good', 500); msg.textContent = 'Corect! Scor: ' + score; msg.className = 'pian-msg pian-stage-good'; later(ask, 800); }
      else { kb.flash(m, 'bad', 350); msg.textContent = 'Aceea este ' + M.ro(m) + '. Mai caută ' + RO_L[LPC.indexOf(target)] + '.'; msg.className = 'pian-msg pian-stage-bad'; }
    }
    function ask() { kb.clear(); kb.setNames(false); let t; do { t = LPC[Math.floor(Math.random() * 7)]; } while (t === target); target = t; msg.textContent = 'Găsește un ' + RO_L[LPC.indexOf(t)] + ' (oricare de pe claviatură).'; msg.className = 'pian-msg pian-big'; }
    const free = () => { target = null; kb.setNames(false); msg.className = 'pian-msg'; };
    el.append(h('div.stage',
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => { free(); blacks([1, 3]); msg.textContent = 'Grupurile de 2 clape negre. Do este clapa albă din stânga fiecărui grup.'; } }, 'Grupurile de 2'),
        h('button.btn', { type: 'button', onclick: () => { free(); blacks([6, 8, 10]); msg.textContent = 'Grupurile de 3 clape negre. Fa este clapa albă din stânga fiecărui grup.'; } }, 'Grupurile de 3'),
        h('button.btn', { type: 'button', onclick: () => { free(); allOf(0, 'Do'); msg.textContent = 'Toate clapele Do: mereu în stânga grupului de 2 clape negre.'; } }, 'Toate Do-urile'),
        h('button.btn', { type: 'button', onclick: () => { free(); kb.clear(); kb.light(60, 'lit'); kb.label(60, 'Do'); kb.scrollTo(60); msg.textContent = 'Do central: Do-ul cel mai apropiat de mijlocul pianului.'; } }, 'Do central'),
        h('button.btn', { type: 'button', onclick: () => { free(); kb.clear(); kb.setNames(true); msg.textContent = 'Cele 7 note se repetă: Do Re Mi Fa Sol La Si, apoi din nou Do.'; } }, 'Toate numele'),
        h('button.btn.primary', { type: 'button', onclick: () => { score = 0; ask(); } }, 'Joc: găsește nota')),
      msg, kb.el));
    kb.scrollTo(60);
  }

  function handsSVG(onPick) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 380 196'); svg.setAttribute('class', 'pian-hands');
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Cele două mâini, cu degetele numerotate de la 1 la 5');
    const xs = [-38, -25, 0, 25, 48], tops = [74, 36, 22, 34, 60], els = {};
    let html = '';
    [['L', 95, -1, 'Mâna stângă'], ['R', 285, 1, 'Mâna dreaptă']].forEach(([hand, cx, dir, cap]) => {
      html += `<rect class="palm" x="${cx - 44}" y="104" width="88" height="62" rx="24"/>`;
      for (let i = 0; i < 5; i++) {
        const x = cx + dir * xs[i], rot = i === 0 ? ` transform="rotate(${-32 * dir} ${x} 142)"` : '';
        html += `<g class="f" data-h="${hand}" data-f="${i + 1}" tabindex="0" role="button" aria-label="${cap}, degetul ${i + 1}"><rect x="${x - 11}" y="${tops[i]}" width="22" height="${132 - tops[i]}" rx="11"${rot}/><g${rot}><circle cx="${x}" cy="${tops[i] + 14}" r="10.5"/><text x="${x}" y="${tops[i] + 18.5}"${i === 0 ? ` transform="rotate(${32 * dir} ${x} ${tops[i] + 14})"` : ''}>${i + 1}</text></g></g>`;
      }
      html += `<rect class="palm" x="${cx - 44}" y="118" width="88" height="48" rx="22" style="stroke:none"/><text class="cap" x="${cx}" y="188">${cap}</text>`;
    });
    svg.innerHTML = html;
    svg.querySelectorAll('.f').forEach((g) => {
      els[g.dataset.h + g.dataset.f] = g;
      const go = () => onPick(g.dataset.h, +g.dataset.f);
      g.addEventListener('click', go); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    svg.mark = (key) => Object.keys(els).forEach((k) => els[k].classList.toggle('on', k === key));
    return svg;
  }
  const FINGER = ['', 'degetul mare (policele)', 'arătătorul', 'mijlociul', 'inelarul', 'degetul mic'];
  function demoDegete(el) {
    const kb = makeKeyboard({ from: 48, to: 67, w: 40, height: 140, names: true, onDown: (m) => { const r = C5POS.indexOf(m), l = LH5POS.indexOf(m); if (r >= 0) say('R', r + 1, true); else if (l >= 0) say('L', 5 - l, true); } });
    const msg = h('p', { style: { fontWeight: 600, minHeight: '3em' } }, 'Atinge un deget ca să vezi ce clapă îi revine în poziția Do.');
    C5POS.forEach((m, i) => kb.badge(m, i + 1, 'R')); LH5POS.forEach((m, i) => kb.badge(m, 5 - i, 'L'));
    let lastKey = null;
    function say(hand, f, silent) {
      const m = hand === 'R' ? C5POS[f - 1] : LH5POS[5 - f];
      svg.mark(hand + f);
      if (lastKey != null) { kb.unlight(lastKey, 'lit'); kb.unlight(lastKey, 'lh'); }
      lastKey = m; kb.light(m, hand === 'L' ? 'lh' : 'lit'); kb.reveal(m);
      if (!silent) voice(m, { dur: 1.2 });
      msg.textContent = (hand === 'R' ? 'Mâna dreaptă' : 'Mâna stângă') + ', degetul ' + f + ' – ' + FINGER[f] + '. În poziția Do cântă ' + roFull(m) + '.';
    }
    const svg = handsSVG((hand, f) => say(hand, f));
    el.append(h('div.card', svg, msg), h('div.stage', h('p.muted.small', 'Cifrele de pe clape arată degetele: verde pentru mâna stângă, închis pentru mâna dreaptă. Policele este 1 la ambele mâini.'), kb.el));
    kb.scrollTo(58);
  }

  function demoCinci(el) {
    const kb = makeKeyboard({ from: 48, to: 67, w: 40, height: 150, names: true });
    const msg = h('div.pian-msg', 'Așază ambele mâini ca în imagine, apoi alege un exercițiu.');
    const mark = () => { kb.clear(); C5POS.forEach((m, i) => kb.badge(m, i + 1, 'R')); LH5POS.forEach((m, i) => kb.badge(m, 5 - i, 'L')); };
    mark();
    const EX = {
      'Urcă și coboară (dreapta)': [0, 1, 2, 3, 4, 3, 2, 1, 0].map((i, k) => ({ t: k, d: k === 8 ? 2 : 1, m: C5POS[i], h: 'R' })),
      'Urcă și coboară (stânga)': [0, 1, 2, 3, 4, 3, 2, 1, 0].map((i, k) => ({ t: k, d: k === 8 ? 2 : 1, m: LH5POS[i], h: 'L' })),
      'Pași și sărituri: 1-3-5-3-1': [0, 2, 4, 2, 0, 1, 3, 1, 0].map((i, k) => ({ t: k, d: k === 8 ? 2 : 1, m: C5POS[i], h: 'R' })),
      'Degete vecine: 1-2, 2-3, 3-4, 4-5': [0, 1, 0, 1, 1, 2, 1, 2, 2, 3, 2, 3, 3, 4, 3, 4, 2].map((i, k) => ({ t: k * 0.5, d: k === 16 ? 2 : 0.5, m: C5POS[i], h: 'R' })),
    };
    const row = h('div.row');
    Object.keys(EX).forEach((name) => row.append(h('button.btn', { type: 'button', onclick: () => { mark(); msg.textContent = name + ' – ascultă, apoi cântă la fel, rar și egal.'; playSeq(EX[name], 84, kbHooks(kb, { note: (e) => kb.reveal(e.m) })); } }, name)));
    row.append(h('button.btn', { type: 'button', onclick: () => currentSeq && currentSeq.stop() }, 'Oprește'));
    el.append(h('div.stage', row, msg, kb.el));
    kb.scrollTo(58);
  }

  function noteGlyph(kind) {
    const hollow = kind === 'w' || kind === 'h', stem = kind !== 'w', flag = kind === 'e';
    return `<svg viewBox="0 0 44 56" aria-hidden="true"><ellipse cx="19" cy="44" rx="8" ry="5.6" transform="rotate(-22 19 44)" fill="${hollow ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="2.2"/>${stem ? '<line x1="26.4" y1="42" x2="26.4" y2="8" stroke="currentColor" stroke-width="2"/>' : ''}${flag ? '<path d="M26.4 8 C 28 17 38 18 35 30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' : ''}</svg>`;
  }
  function demoRitm(el) {
    const vals = [['w', 'Notă întreagă', '4 timpi'], ['h', 'Doime', '2 timpi'], ['q', 'Pătrime', '1 timp'], ['e', 'Optime', 'o jumătate de timp']];
    const LEN = { w: 4, h: 2, q: 1, e: 0.5 };
    const grid = h('div.pian-vals');
    vals.forEach(([k, n, d]) => grid.append(h('button.pian-val', { type: 'button', style: { cursor: 'pointer' }, 'aria-label': n + ', ' + d, onclick: () => { voice(67, { dur: LEN[k] * 0.75 }); } }, h('span', { html: noteGlyph(k) }), h('b', n), h('span.muted', d))));
    const PAT = { 'Patru pătrimi': 'qqqq', 'Două doimi': 'hh', 'Notă întreagă': 'w', 'Pătrime, pătrime, doime': 'qqh', 'Opt optimi': 'eeeeeeee', 'Pătrime, două optimi, doime': 'qeeh', 'Doime, patru optimi': 'heeee' };
    const NAME = { w: 'întreagă', h: 'doime', q: 'pătrime', e: 'opt.' };
    let pat = 'qqqq', starts = {};
    const boxes = h('div.pian-rhy'), counts = h('div.pian-rhy');
    ['1', 'și', '2', 'și', '3', 'și', '4', 'și'].forEach((c) => counts.append(h('i', c)));
    function build() {
      boxes.replaceChildren(); starts = {}; let s = 0;
      pat.split('').forEach((k) => { const n = LEN[k] * 2; const b = h('b', { style: { gridColumn: 'span ' + n } }, NAME[k]); starts[s] = { b, len: LEN[k] }; boxes.append(b); s += n; });
    }
    const lab = h('span.num', '72 BPM');
    const met = S.metronome({ bpm: 72, steps: 8, stepsPerBeat: 2,
      onSchedule(step, time) { const st = starts[step]; if (st) voice(67, { when: time, dur: st.len * (60 / met.bpm) * 0.92, vel: 0.7 }); },
      onStep(step) { [...counts.children].forEach((c, i) => c.classList.toggle('on', i === step)); if (starts[step]) [...boxes.children].forEach((b) => b.classList.toggle('on', b === starts[step].b)); },
      onStop() { [...counts.children].forEach((c) => c.classList.remove('on')); [...boxes.children].forEach((b) => b.classList.remove('on')); btn.textContent = 'Pornește'; btn.classList.add('primary'); } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (met.toggle()) { btn.textContent = 'Oprește'; btn.classList.remove('primary'); } } }, 'Pornește');
    const sel = h('select.input', { 'aria-label': 'Ritm', onchange: () => { pat = PAT[sel.value]; build(); } }, Object.keys(PAT).map((n) => h('option', n)));
    const rng = h('input', { type: 'range', min: 50, max: 132, value: 72, 'aria-label': 'Tempo', oninput: () => { met.bpm = +rng.value; lab.textContent = met.bpm + ' BPM'; } });
    build();
    el.append(h('div.col', h('p.muted.small', 'Atinge o valoare ca să auzi cât ține (la 60 de timpi pe minut).'), grid),
      h('div.stage', h('h3', 'O măsură de 4/4, în buclă'), h('p.muted.small', 'Metronomul bate cei 4 timpi; pianul cântă ritmul ales. Numără cu voce tare: „1 și 2 și 3 și 4 și”.'),
        h('div.row', btn, sel, rng, lab), counts, boxes));
  }

  function demoPortativ(el) {
    const holder = h('div');
    const msg = h('div.pian-msg', 'Apasă o clapă: nota apare pe portativ.');
    const draw = (notes) => holder.replaceChildren(staffSVG({ clef: 'grand', notes, width: Math.max(250, 100 + notes.length * 40), zoom: 1.45, aria: 'Portativ dublu: cheia Sol sus, cheia Fa jos' }));
    const kb = makeKeyboard({ from: M.midi('G2'), to: M.midi('G5'), w: 40, height: 140, onDown: (m) => {
      if (currentSeq) currentSeq.stop(); kb.clear();
      draw([{ m, label: M.ro(m), color: 'var(--brass)', whole: true, hollow: true }]);
      msg.textContent = roFull(m) + (isBlack(m) ? ' – clapă neagră, se scrie cu diez (♯) în fața notei.' : m === 60 ? ' – pe o liniuță suplimentară, între cele două portative.' : m > 60 ? ' – în cheia Sol.' : ' – în cheia Fa.');
    } });
    const SETS = [['Liniile cheii Sol', ['E4', 'G4', 'B4', 'D5', 'F5'], 'Mi – Sol – Si – Re – Fa, de jos în sus.'], ['Spațiile cheii Sol', ['F4', 'A4', 'C5', 'E5'], 'Fa – La – Do – Mi, de jos în sus.'],
      ['Liniile cheii Fa', ['G2', 'B2', 'D3', 'F3', 'A3'], 'Sol – Si – Re – Fa – La, de jos în sus.'], ['Spațiile cheii Fa', ['A2', 'C3', 'E3', 'G3'], 'La – Do – Mi – Sol, de jos în sus.'],
      ['De la Do central în sus', ['C4', 'D4', 'E4', 'F4', 'G4'], 'Poziția Do a mâinii drepte: linie suplimentară, sub prima linie, prima linie, primul spațiu, a doua linie.'],
      ['De la Do central în jos', ['C4', 'B3', 'A3', 'G3', 'F3'], 'În cheia Fa, Do central stă pe o liniuță deasupra portativului; apoi Si, La, Sol, Fa coboară.']];
    const row = h('div.row');
    SETS.forEach(([name, ns, text]) => row.append(h('button.btn', { type: 'button', onclick: () => {
      const ms = ns.map(M.midi), cl = name.includes('jos') ? 'bass' : undefined;
      kb.clear(); msg.textContent = text;
      const paint = (cur) => draw(ms.map((m, i) => ({ m, clef: cl, label: M.ro(m), whole: true, hollow: i !== cur, color: i === cur ? 'var(--brass)' : undefined })));
      paint(-1); kb.scrollTo(ms[Math.floor(ms.length / 2)]);
      playSeq(ms.map((m, i) => ({ t: i, d: 1, m })), 80, kbHooks(kb, { note: (e, i) => paint(i), onEnd: () => { paint(-1); ms.forEach((m) => kb.light(m, 'lit')); } }));
    } }, name)));
    draw([{ m: 60, label: 'Do', whole: true, hollow: true, color: 'var(--brass)' }]);
    el.append(h('div.col', row, holder), h('div.stage', msg, kb.el));
    kb.scrollTo(60);
  }

  function demoGama(el) {
    const kb = makeKeyboard({ from: 48, to: 72, w: 40, height: 150, names: true });
    const msg = h('div.pian-msg', '');
    const SC = [0, 2, 4, 5, 7, 9, 11, 12];
    let hand = 'R';
    const fing = () => (hand === 'R' ? [1, 2, 3, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 3, 2, 1]);
    const base = () => (hand === 'R' ? 60 : 48);
    function mark() { kb.clear(); SC.forEach((s, i) => kb.badge(base() + s, fing()[i], hand)); kb.scrollTo(base() + 6); msg.textContent = hand === 'R' ? 'Mâna dreaptă: 1 2 3 – policele trece pe dedesubt – 1 2 3 4 5.' : 'Mâna stângă: 5 4 3 2 1 – degetul 3 trece pe deasupra – 3 2 1.'; }
    function play(bpm) {
      mark(); const f = fing(), b = base(), evs = [];
      SC.forEach((s, i) => evs.push({ t: i, d: 1, m: b + s, h: hand, f: f[i], up: true, i }));
      SC.slice(0, 7).reverse().forEach((s, k) => evs.push({ t: 8 + k, d: k === 6 ? 2 : 1, m: b + s, h: hand, f: f[6 - k], up: false, i: 6 - k }));
      playSeq(evs, bpm, kbHooks(kb, { note(e) {
        let t = M.ro(e.m) + ' – degetul ' + e.f;
        if (hand === 'R' && e.up && e.i === 3) t += '. Policele a trecut pe sub degetul 3.';
        if (hand === 'R' && !e.up && e.i === 2) t += '. Degetul 3 a trecut peste police.';
        if (hand === 'L' && e.up && e.i === 5) t += '. Degetul 3 a trecut peste police.';
        if (hand === 'L' && !e.up && e.i === 4) t += '. Policele a trecut pe sub degetul 3.';
        msg.textContent = t;
      } }));
    }
    const sg = seg([['R', 'Mâna dreaptă'], ['L', 'Mâna stângă']], 'R', (v) => { hand = v; if (currentSeq) currentSeq.stop(); mark(); }, 'Mâna');
    el.append(h('div.stage', h('div.row', sg, h('button.btn.primary', { type: 'button', onclick: () => play(80) }, 'Ascultă rar'), h('button.btn', { type: 'button', onclick: () => play(132) }, 'Ascultă mai repede'), h('button.btn', { type: 'button', onclick: () => currentSeq && currentSeq.stop() }, 'Oprește')), msg, kb.el,
      h('p.muted.small', 'Cântă și tu pe clapele numerotate. Încheietura rămâne liniștită când trece policele: se mișcă degetul, nu cotul.')));
    mark();
  }

  function demoAcorduri(el) {
    const CH = { 'Do major': [60, 64, 67], 'Fa major': [65, 69, 72], 'Sol major': [67, 71, 74], 'La minor': [69, 72, 76] };
    const POS = ['Poziția fundamentală', 'Răsturnarea I', 'Răsturnarea a II-a'], FR = [[1, 3, 5], [1, 2, 5], [1, 3, 5]];
    let name = 'Do major', inv = 0;
    const kb = makeKeyboard({ from: 59, to: 84, w: 40, height: 150, names: true });
    const msg = h('div.pian-msg', '');
    const tones = () => { const t = CH[name].slice(); for (let i = 0; i < inv; i++) t.push(t.shift() + 12); return t; };
    function show(sound) {
      if (currentSeq) currentSeq.stop();
      kb.clear(); const t = tones();
      t.forEach((m, i) => { kb.light(m, 'lit'); kb.badge(m, FR[inv][i], 'R'); });
      msg.textContent = name + ', ' + ['poziția fundamentală', 'răsturnarea I', 'răsturnarea a II-a'][inv] + ': ' + t.map((m) => M.ro(m)).join(' – ') + '. Mâna dreaptă: ' + FR[inv].join('-') + '.';
      kb.scrollTo(t[1]);
      if (sound) { t.forEach((m, i) => voice(m, { when: A.now() + 0.02 + i * 0.28, dur: 0.5 })); t.forEach((m) => voice(m, { when: A.now() + 1.0, dur: 1.6, vel: 0.6 })); }
    }
    const s1 = seg(Object.keys(CH).map((n) => [n, n]), name, (v) => { name = v; show(true); }, 'Acord');
    const s2 = seg(POS.map((p, i) => [String(i), p]), '0', (v) => { inv = +v; show(true); }, 'Poziție');
    const prog = h('button.btn.primary', { type: 'button', onclick: () => {
      kb.clear(); msg.textContent = 'Do – Fa (răst. a II-a) – Sol (răst. I) – Do: mâna aproape că nu se mută.';
      const seq = [[60, 64, 67], [60, 65, 69], [59, 62, 67], [60, 64, 67]];
      playSeq(seq.map((m, i) => ({ t: i * 2, d: i === 3 ? 4 : 2, m, v: 0.6 })), 76, kbHooks(kb));
    } }, 'Ascultă înlănțuirea Do – Fa – Sol – Do');
    el.append(h('div.stage', s1, s2, h('div.row', h('button.btn', { type: 'button', onclick: () => show(true) }, 'Ascultă acordul'), prog), msg, kb.el));
    show(false);
  }

  function demoImpreuna(el) {
    const kb = makeKeyboard({ from: 48, to: 67, w: 40, height: 150, names: true });
    const msg = h('div.pian-msg', 'Alege un exercițiu. Verde = mâna stângă, portocaliu = mâna dreaptă.');
    const mark = () => { kb.clear(); C5POS.forEach((m, i) => kb.badge(m, i + 1, 'R')); LH5POS.forEach((m, i) => kb.badge(m, 5 - i, 'L')); };
    mark();
    const idx = [0, 1, 2, 3, 4, 3, 2, 1, 0];
    const both = (lf) => { const evs = []; idx.forEach((i, k) => { const d = k === 8 ? 2 : 1; evs.push({ t: k, d, m: C5POS[i], h: 'R' }, { t: k, d, m: lf(i), h: 'L' }); }); return evs; };
    const oda = parseSong({ phrases: [SONGS[0].phrases[0]] }).map((n) => ({ t: n.t, d: n.d, m: n.m, h: 'R' }));
    const EX = [
      ['Mișcare paralelă', 'Ambele mâini urcă și coboară împreună. Degetele sunt diferite: când dreapta cântă cu 1, stânga cântă cu 5.', both((i) => LH5POS[i]), 76],
      ['Mișcare contrară', 'Mâinile pleacă de la police și se depărtează ca în oglindă: aceleași degete în același timp (1-1, 2-2 …).', both((i) => LH5POS[4 - i]), 76],
      ['Melodie și bas', 'Dreapta cântă începutul „Odei bucuriei”, stânga ține câte o notă lungă pe măsură: Do, Sol, Do, Sol.', oda.concat([48, 55, 48, 55].map((m, i) => ({ t: i * 4, d: 4, m, h: 'L', v: 0.55 }))), 88],
      ['Melodie și cvinte', 'Stânga cântă două note deodată (Do + Sol, cu degetele 5 și 1), o dată pe măsură.', oda.concat([0, 4, 8, 12].map((t) => ({ t, d: 4, m: [48, 55], h: 'L', v: 0.5 }))), 88],
    ];
    const row = h('div.row');
    EX.forEach(([name, text, evs, bpm]) => row.append(h('button.btn', { type: 'button', onclick: () => { mark(); msg.textContent = text; playSeq(evs, bpm, kbHooks(kb, { note: (e) => e.h === 'R' && kb.reveal([].concat(e.m)[0]) })); } }, name)));
    row.append(h('button.btn', { type: 'button', onclick: () => currentSeq && currentSeq.stop() }, 'Oprește'));
    el.append(h('div.stage', row, msg, kb.el));
    kb.scrollTo(57);
  }

  function demoPedala(el) {
    const kb = makeKeyboard({ from: 48, to: 84, w: 40, height: 140, onKey: (code, down, e) => { if (code !== 'Space' || (e.target && /^(BUTTON|INPUT|SELECT)$/.test(e.target.tagName))) return false; setPed(down); return true; } });
    const msg = h('div.pian-msg', 'Compară aceleași note cântate în feluri diferite.');
    const arp = [48, 55, 60, 64, 67, 72, 76, 79, 84];
    const ped = toggle('Pedală de susținere', false, (v) => kb.setPedal(v));
    function setPed(v) { ped.set(v); kb.setPedal(v); }
    const run = (text, o) => () => { kb.clear(); msg.textContent = text; playSeq(arp.map((m, i) => ({ t: i * 0.5, d: i === 8 ? 2 : 0.5, m, h: i < 2 ? 'L' : 'R' })), 96, Object.assign(kbHooks(kb), o)); };
    el.append(h('div.stage',
      h('div.row',
        h('button.btn', { type: 'button', onclick: run('Fără pedală: fiecare sunet se oprește când ridici degetul.', { vel: 0.7 }) }, 'Fără pedală'),
        h('button.btn', { type: 'button', onclick: run('Cu pedală: amortizoarele sunt ridicate și sunetele se adună într-un acord.', { vel: 0.7, pedal: true }) }, 'Cu pedală'),
        h('button.btn', { type: 'button', onclick: run('Piano (p): încet, cu greutate puțină.', { vel: 0.25 }) }, 'Piano (încet)'),
        h('button.btn', { type: 'button', onclick: run('Forte (f): tare, cu greutatea brațului, nu cu lovitură din deget.', { vel: 1 }) }, 'Forte (tare)'),
        ped),
      msg, kb.el, h('p.muted.small', 'Încearcă singur: apasă butonul de pedală (sau ține apăsat Spațiu), cântă Do – Mi – Sol și ridică degetele. Apoi eliberează pedala.')));
    kb.scrollTo(62);
  }

  /* ================= LESSONS ================= */
  const lessons = [
    { id: 'pozitia', title: 'Poziția la pian și forma mâinii', level: 1, minutes: 6, demo: demoPostura, html: `
<p>Înainte de prima notă, așază-te bine. O poziție bună înseamnă sunet frumos, mâini care nu obosesc și degete care pot alerga mai târziu.</p>
<ul>
<li><b>Scaunul</b> stă în dreptul mijlocului claviaturii, destul de departe încât coatele să fie puțin în fața corpului. Șezi pe jumătatea din față a scaunului.</li>
<li><b>Înălțimea</b> este bună când antebrațul, de la cot la încheietură, este aproximativ orizontal, la nivelul clapelor.</li>
<li><b>Spatele</b> este drept, dar nu țeapăn. Umerii sunt lăsați în jos, nu ridicați spre urechi.</li>
<li><b>Mâna</b> are forma unei cupole: lasă brațul să atârne pe lângă corp, apoi pune mâna pe clape exact așa cum este – degetele sunt deja ușor curbate. Aceasta este forma corectă.</li>
<li><b>Degetele</b> ating clapa cu vârful (pernuța de lângă unghie), nu cu toată falanga. Policele atinge clapa cu marginea laterală.</li>
</ul>
<p class="note">Sunetul nu se face lovind clapa de sus, ci lăsând greutatea brațului să coboare prin deget până la fundul clapei. Unghiile scurte ajută mult.</p>` },
    { id: 'claviatura', title: 'Orientarea pe claviatură', level: 1, minutes: 7, demo: demoClaviatura, html: `
<p>Un pian are 88 de clape, dar nu trebuie să le numeri. Clapele negre sunt harta ta: ele vin în <b>grupuri de două</b> și <b>grupuri de trei</b>, care alternează pe toată lungimea claviaturii.</p>
<ul>
<li><b>Do (C)</b> este clapa albă aflată imediat în <b>stânga grupului de două</b> clape negre.</li>
<li><b>Fa (F)</b> este clapa albă aflată imediat în <b>stânga grupului de trei</b> clape negre.</li>
<li>Clapele albe se numesc, în ordine spre dreapta: <b>Do, Re, Mi, Fa, Sol, La, Si</b>, apoi totul se repetă. Distanța de la un Do la următorul se numește <b>octavă</b>.</li>
<li>Spre dreapta sunetele sunt mai înalte (subțiri), spre stânga mai grave (groase).</li>
<li><b>Do central</b> (C4) este Do-ul cel mai apropiat de mijlocul pianului, de obicei sub numele fabricantului. De aici pornim aproape tot ce învățăm.</li>
</ul>
<p>Clapele negre împrumută numele vecinelor: clapa neagră din dreapta lui Do este <b>Do diez (Do♯)</b>; aceeași clapă, privită dinspre Re, este <b>Re bemol (Re♭)</b>.</p>` },
    { id: 'degete', title: 'Numerotarea degetelor', level: 1, minutes: 5, demo: demoDegete, html: `
<p>În partiturile de pian, cifrele mici scrise deasupra sau dedesubtul notelor nu sunt numărători, ci <b>degete</b>. Sistemul este același pentru ambele mâini:</p>
<table><tr><th>Cifra</th><th>Degetul</th></tr>
<tr><td>1</td><td>degetul mare (policele)</td></tr><tr><td>2</td><td>arătătorul</td></tr><tr><td>3</td><td>mijlociul</td></tr><tr><td>4</td><td>inelarul</td></tr><tr><td>5</td><td>degetul mic</td></tr></table>
<p>Atenție la oglindire: pe claviatură, de la stânga la dreapta, mâna dreaptă se citește <b>1-2-3-4-5</b>, iar mâna stângă <b>5-4-3-2-1</b>. Policele sunt mereu spre interior, unul lângă altul.</p>
<p class="note">Alegerea degetelor se numește <b>digitație</b>. Respect-o de la început: o digitație bună, repetată la fel de fiecare dată, face ca mâna să învețe piesa singură.</p>` },
    { id: 'cinci', title: 'Poziția de cinci degete în Do', level: 1, minutes: 8, demo: demoCinci, html: `
<p>Prima poziție pe care o învață orice pianist: cinci degete pe cinci clape albe vecine, câte un deget pentru fiecare clapă.</p>
<ul>
<li><b>Mâna dreaptă</b>: degetul 1 pe Do central, apoi 2 pe Re, 3 pe Mi, 4 pe Fa, 5 pe Sol.</li>
<li><b>Mâna stângă</b>: cu o octavă mai jos, degetul 5 pe Do, 4 pe Re, 3 pe Mi, 2 pe Fa, 1 pe Sol.</li>
</ul>
<p>Cât timp rămâi în această poziție nu trebuie să te uiți la mâini: fiecare notă are degetul ei. Exersează întâi cu fiecare mână separat:</p>
<ol>
<li>Urcă și coboară pe rând, Do – Re – Mi – Fa – Sol – Fa – Mi – Re – Do, câte o notă pe timp.</li>
<li>Ține fiecare clapă apăsată până în clipa în care apasă următorul deget: sunetele se leagă (<i>legato</i>).</li>
<li>Degetele care nu cântă rămân pe clapele lor, relaxate, fără să se ridice în aer.</li>
</ol>
<p class="note">Degetele 4 și 5 sunt mai slabe. Nu le ajuta împingând cu încheietura: lasă-le să cânte singure, chiar dacă la început sună mai încet.</p>` },
    { id: 'ritm', title: 'Valori de note și măsura', level: 1, minutes: 8, demo: demoRitm, html: `
<p>Muzica are un puls regulat, ca bătăile inimii. Fiecare bătaie se numește <b>timp</b>. Forma unei note îți spune cât durează:</p>
<ul>
<li><b>Nota întreagă</b> (oval gol, fără codiță) ține 4 timpi.</li>
<li><b>Doimea</b> (oval gol, cu codiță) ține 2 timpi.</li>
<li><b>Pătrimea</b> (oval plin, cu codiță) ține 1 timp.</li>
<li><b>Optimea</b> (oval plin, codiță cu stegulet) ține o jumătate de timp; două optimi încap într-un timp.</li>
</ul>
<p>Un <b>punct</b> după notă îi adaugă jumătate din durată: doimea cu punct ține 3 timpi, pătrimea cu punct ține un timp și jumătate.</p>
<p>Timpii sunt grupați în <b>măsuri</b>, despărțite prin bare verticale. La începutul piesei, două cifre arată tipul măsurii: cifra de sus spune <b>câți timpi</b> are o măsură, cea de jos <b>ce valoare</b> primește un timp (4 = pătrime).</p>
<table><tr><th>Măsura</th><th>Cum numeri</th><th>Unde o întâlnești</th></tr>
<tr><td>4/4</td><td>1 – 2 – 3 – 4</td><td>cele mai multe cântece</td></tr><tr><td>3/4</td><td>1 – 2 – 3</td><td>vals</td></tr><tr><td>2/4</td><td>1 – 2</td><td>marș, horă, sârbă</td></tr></table>
<p>Primul timp al fiecărei măsuri este ușor accentuat.</p>` },
    { id: 'portativ', title: 'Citirea notelor: cheia Sol și cheia Fa', level: 2, minutes: 10, demo: demoPortativ, html: `
<p>Notele se scriu pe <b>portativ</b>: cinci linii și patru spații, numărate de jos în sus. Cu cât o notă stă mai sus, cu atât sună mai înalt. Pianul folosește două portative legate între ele:</p>
<ul>
<li><b>Cheia Sol</b> (portativul de sus) – de obicei pentru mâna dreaptă. Bucla ei înconjoară linia a doua, pe care stă nota <b>Sol</b> de deasupra lui Do central.<br>Liniile: <b>Mi – Sol – Si – Re – Fa</b>. Spațiile: <b>Fa – La – Do – Mi</b>.</li>
<li><b>Cheia Fa</b> (portativul de jos) – de obicei pentru mâna stângă. Cele două puncte încadrează linia a patra, pe care stă nota <b>Fa</b> de sub Do central.<br>Liniile: <b>Sol – Si – Re – Fa – La</b>. Spațiile: <b>La – Do – Mi – Sol</b>.</li>
</ul>
<p><b>Do central</b> se află exact între cele două portative, pe o liniuță suplimentară: sub portativul cheii Sol și deasupra portativului cheii Fa. Este aceeași clapă, scrisă în două feluri.</p>
<p class="note">Nu încerca să memorezi toate notele deodată. Învață trei repere – Do central, Sol din cheia Sol, Fa din cheia Fa – și citește restul notelor numărând treptele: linie, spațiu, linie, spațiu.</p>` },
    { id: 'gama', title: 'Gama Do major și trecerea policelui', level: 2, minutes: 10, demo: demoGama, html: `
<p>O gamă are opt note, dar mâna are doar cinci degete. Soluția este <b>trecerea policelui</b> pe sub palmă, care lasă mâna să alunece mai departe fără întrerupere.</p>
<table><tr><th></th><th>Do</th><th>Re</th><th>Mi</th><th>Fa</th><th>Sol</th><th>La</th><th>Si</th><th>Do</th></tr>
<tr><td>Mâna dreaptă</td><td>1</td><td>2</td><td>3</td><td><b>1</b></td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
<tr><td>Mâna stângă</td><td>5</td><td>4</td><td>3</td><td>2</td><td>1</td><td><b>3</b></td><td>2</td><td>1</td></tr></table>
<ul>
<li><b>Dreapta, la urcare</b>: după ce degetul 3 a cântat Mi, policele trece pe sub el și cântă Fa. La coborâre, după ce policele a cântat Fa, degetul 3 trece peste el pe Mi.</li>
<li><b>Stânga, la urcare</b>: după ce policele a cântat Sol, degetul 3 trece peste el și cântă La. La coborâre, după ce degetul 3 a cântat La, policele trece pe dedesubt pe Sol.</li>
</ul>
<p>Gama Do major folosește numai clape albe. Distanțele dintre trepte sunt: ton – ton – semiton – ton – ton – ton – semiton. Semitonurile (clape vecine, fără clapă neagră între ele) sunt Mi–Fa și Si–Do.</p>
<p class="note">Pregătește policele din timp: imediat ce a cântat degetul 2, policele pornește deja pe sub palmă. Cotul nu se ridică.</p>` },
    { id: 'acorduri', title: 'Acorduri: trisonuri și răsturnări', level: 2, minutes: 10, demo: demoAcorduri, html: `
<p>Trei note cântate deodată, luate „din două în două” din gamă, formează un <b>trison</b>: fundamentala, terța și cvinta. Cu mâna dreaptă îl cânți cu degetele <b>1-3-5</b>, cu stânga <b>5-3-1</b>.</p>
<table><tr><th>Acordul</th><th>Notele</th><th>Felul</th></tr>
<tr><td>Do major (C)</td><td>Do – Mi – Sol</td><td>major</td></tr><tr><td>Fa major (F)</td><td>Fa – La – Do</td><td>major</td></tr><tr><td>Sol major (G)</td><td>Sol – Si – Re</td><td>major</td></tr><tr><td>La minor (Am)</td><td>La – Do – Mi</td><td>minor</td></tr></table>
<p>Într-un acord <b>major</b>, de la fundamentală la terță sunt 4 semitonuri (terță mare); într-unul <b>minor</b> sunt 3 (terță mică). De aceea majorul sună luminos, iar minorul mai întunecat.</p>
<p><b>Răsturnările</b> sunt aceleași trei note, în altă ordine:</p>
<ul>
<li><b>Poziția fundamentală</b>: Do – Mi – Sol (degete 1-3-5).</li>
<li><b>Răsturnarea I</b>: fundamentala urcă o octavă – Mi – Sol – Do (degete 1-2-5).</li>
<li><b>Răsturnarea a II-a</b>: urcă și terța – Sol – Do – Mi (degete 1-3-5).</li>
</ul>
<p class="note">Răsturnările te scutesc de sărituri. De la Do major (Do–Mi–Sol) la Fa major ajungi mișcând doar două degete: Do–Fa–La. Do rămâne pe loc.</p>` },
    { id: 'impreuna', title: 'Mâini împreună', level: 2, minutes: 10, demo: demoImpreuna, html: `
<p>Coordonarea celor două mâini este partea care cere cea mai multă răbdare. Regula de aur: <b>întâi separat, apoi împreună, mult mai rar decât crezi că trebuie.</b></p>
<ol>
<li>Cântă fiecare mână singură până merge fără oprire.</li>
<li>Pune mâinile împreună la jumătate din viteză și numără cu voce tare.</li>
<li>Lucrează pe bucăți mici – o măsură sau două – și leagă-le abia apoi.</li>
<li>Dacă te încurci în același loc de două ori, oprește-te și repetă doar acel loc de cinci ori corect.</li>
</ol>
<p>Trei feluri de a cânta cu ambele mâini, de la ușor la greu:</p>
<ul>
<li><b>Mișcare contrară</b>: mâinile se depărtează și se apropie în oglindă. Este cea mai naturală, pentru că lucrează aceleași degete.</li>
<li><b>Mișcare paralelă</b>: ambele mâini merg în aceeași direcție, cu degete diferite.</li>
<li><b>Melodie cu acompaniament</b>: dreapta cântă melodia, stânga ține note lungi sau acorduri. Stânga cântă mai încet decât dreapta.</li>
</ul>` },
    { id: 'pedala', title: 'Nuanțe și pedala de susținere', level: 2, minutes: 6, demo: demoPedala, html: `
<p>Numele complet al instrumentului este <i>pianoforte</i>: „încet-tare”. Spre deosebire de clavecin, pianul răspunde la felul în care apeși clapa.</p>
<ul>
<li><b>p</b> (<i>piano</i>) – încet; <b>mp</b> – destul de încet; <b>mf</b> – destul de tare; <b>f</b> (<i>forte</i>) – tare.</li>
<li><b>crescendo</b> – din ce în ce mai tare; <b>diminuendo</b> – din ce în ce mai încet.</li>
</ul>
<p>Tăria vine din viteza cu care coboară clapa, nu din forța cu care o strivești după aceea.</p>
<p><b>Pedala din dreapta</b> (pedala de susținere) ridică amortizoarele de pe toate corzile: sunetele continuă și după ce ai ridicat degetele. Se apasă cu vârful piciorului drept, cu călcâiul pe podea.</p>
<p class="note">Schimbă pedala la fiecare acord nou: ridici piciorul exact când apeși noul acord și îl cobori imediat după. Altfel armoniile se amestecă și sună tulbure.</p>` },
    { id: 'oda', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 15, demo: (el) => songWidget(el, [SONGS[0]]), html: `
<p>Tema din finalul Simfoniei a IX-a de Beethoven este piesa ideală de început: melodia merge aproape numai din clapă în clapă și stă în poziția de cinci degete în Do.</p>
<ul>
<li>Măsura este 4/4. Aproape toate notele sunt pătrimi; la sfârșitul frazelor 1, 2 și 4 apare ritmul <b>pătrime cu punct – optime – doime</b> (lung – scurt – lung).</li>
<li>Piesa are patru fraze. Prima, a doua și a patra sunt aproape identice; diferă doar ultima măsură.</li>
<li>Începi pe <b>Mi</b>, cu degetul 3 al mâinii drepte.</li>
<li>În fraza a treia apare un singur Sol grav, sub Do central. Îl cântă policele mâinii stângi, care stă pregătit pe clapă.</li>
</ul>
<p><b>Cum lucrezi:</b> ascultă piesa, apoi alege „Doar fraza 1” și urmează lumina până iese fără greșeală. Treci la fraza următoare. La sfârșit cântă toată piesa, întâi rar.</p>
<p class="note">Când poți cânta melodia fără lumină, adaugă mâna stângă: câte o notă lungă pe măsură – Do, Sol, Do, Sol – așa cum ai auzit în lecția „Mâini împreună”.</p>` },
  ];

  /* ================= TAB: Cântă ================= */
  function tabPlay(el) {
    let oct = S.store.get('pian.oct', 3), names = S.store.get('pian.names', true), letters = S.store.get('pian.letters', true), kb = null;
    const holder = h('div'), staffBox = h('div'), last = h('div.pian-big', '–'), lastSub = h('p.muted.small', 'Apasă o clapă.');
    const octLab = h('span.num', '');
    const ped = toggle('Pedală (Spațiu)', false, (v) => kb.setPedal(v));
    function drawStaff(m) { staffBox.replaceChildren(staffSVG({ clef: 'grand', width: 150, zoom: 1.5, notes: m == null ? [] : [{ m, whole: true, color: '#a9690a' }], aria: m == null ? 'Portativ gol' : 'Nota ' + M.ro(m) + ' pe portativ' })); }
    function build() {
      if (kb) kb.destroy();
      const from = 12 * (oct + 1);
      kb = makeKeyboard({ from, to: from + 36, pcBase: from + 12, names, letters,
        onDown: (m) => { last.textContent = roFull(m); lastSub.textContent = 'Notație internațională: ' + M.name(m) + ' · ' + M.freq(m).toFixed(1) + ' Hz'; drawStaff(m); },
        onKey: (code, down, e) => {
          if (code === 'Space') { if (e.repeat) return true; ped.set(down); kb.setPedal(down); return true; }
          if (down && !e.repeat && code === 'KeyZ') { shift(-1); return true; }
          if (down && !e.repeat && code === 'KeyX') { shift(1); return true; }
          return false;
        } });
      holder.replaceChildren(kb.el);
      octLab.textContent = 'De la ' + M.name(from) + ' la ' + M.name(from + 36);
      kb.scrollTo(from + 18); ped.set(false);
    }
    function shift(d) { const n = Math.max(1, Math.min(4, oct + d)); if (n === oct) return; oct = n; S.store.set('pian.oct', oct); build(); }
    el.append(h('div.stage',
      h('div.pian-two',
        h('div.col',
          h('div', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Ultima notă'), last, lastSub),
          h('div.row', h('button.btn', { type: 'button', 'aria-label': 'O octavă mai jos', onclick: () => shift(-1) }, '← Octavă'), h('button.btn', { type: 'button', 'aria-label': 'O octavă mai sus', onclick: () => shift(1) }, 'Octavă →'), octLab),
          h('div.row', ped,
            toggle('Nume de note', names, (v) => { names = v; S.store.set('pian.names', v); kb.setNames(v); }),
            toggle('Litere tastatură', letters, (v) => { letters = v; S.store.set('pian.letters', v); kb.setLetters(v); }))),
        staffBox),
      holder,
      h('p.muted.small', { html: 'Trage degetul peste clape pentru glissando. Apasă mai aproape de marginea de jos a clapei pentru un sunet mai tare. Pe telefon, derulează claviatura trăgând de banda roșie de deasupra clapelor.' })));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Tastatura calculatorului'), h('p.small', { html: 'Clapele albe: <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> <kbd>;</kbd> <kbd>\'</kbd><br>Clapele negre: <kbd>W</kbd> <kbd>E</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> <kbd>O</kbd> <kbd>P</kbd><br>Octavă: <kbd>Z</kbd> jos, <kbd>X</kbd> sus. Pedală: ține <kbd>Spațiu</kbd>.' })),
      h('div.card', h('h3', 'Metronom'), h('p.small.muted', 'Exersează gamele și piesele pe un puls egal.'), S.ui.metronome({ bpm: 72, beats: 4 })),
      h('div.card', h('h3', 'Idei de exersat'), h('p.small', { html: 'Poziția Do: <kbd>K</kbd> <kbd>L</kbd> <kbd>;</kbd> sau <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd>. Acordul Do major: <kbd>A</kbd> + <kbd>D</kbd> + <kbd>G</kbd>. Ține pedala și cântă Do – Mi – Sol pe rând.' }))));
    drawStaff(null); build();
  }

  /* ================= TAB: Învață o piesă ================= */
  function tabLearn(el) {
    el.append(h('p.muted', { style: { maxWidth: '70ch' } }, 'Alege o melodie. Clapa următoare se aprinde și te așteaptă: nu există tempo greșit. Ascultă piesa oricând, la viteza care îți convine.'));
    songWidget(el, SONGS, { pick: true });
  }

  /* ================= TAB: Antrenament ================= */
  function tabTrain(el) {
    const body = h('div.col', { style: { gap: '20px' } });
    const MODES = { citire: trainRead, auz: trainEarNote, interval: trainInterval };
    let mode = S.store.get('pian.train', 'citire'); if (!MODES[mode]) mode = 'citire';
    const go = (m) => { mode = m; S.store.set('pian.train', m); cleanupAll(); body.replaceChildren(); MODES[m](body); };
    el.append(seg([['citire', 'Note pe portativ'], ['auz', 'Auz: ce notă este?'], ['interval', 'Auz: intervale']], mode, go, 'Tipul de antrenament'), body);
    MODES[mode](body);
  }
  function scoreBar(key) {
    let ok = 0, total = 0, streak = 0, best = S.store.get(key, 0);
    const el = h('div.row.num', { 'aria-live': 'polite' });
    const draw = () => el.replaceChildren(h('span.chip', 'Corecte: ' + ok + ' din ' + total), h('span.chip', 'Serie: ' + streak), h('span.muted.small', 'Cea mai lungă serie: ' + best));
    draw();
    return { el, hit(good) { total++; if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set(key, best); } } else streak = 0; draw(); } };
  }
  const NAT = (lo, hi) => { const r = []; for (let m = lo; m <= hi; m++) if (!isBlack(m)) r.push(m); return r; };

  function trainRead(el) {
    let clefMode = S.store.get('pian.readClef', 'treble'), clef = 'treble', target = null, missed = false, kb = null, hint = false, locked = false;
    const sc = scoreBar('pian.bestRead');
    const staffHold = h('div', { style: { maxWidth: '330px', width: '100%' } }), kbHold = h('div');
    const msg = h('div.pian-msg', 'Ce notă este? Apas-o pe claviatură.');
    function buildKb() {
      if (kb) kb.destroy();
      const from = clef === 'treble' ? 60 : 36;
      kb = makeKeyboard({ from, to: from + 24, pcBase: from, names: hint, onDown: answer });
      kbHold.replaceChildren(kb.el); kb.scrollTo(from + 10);
    }
    function draw(color, label) { staffHold.replaceChildren(staffSVG({ clef, width: 170, zoom: 1.9, notes: [{ m: target, whole: true, color, label }], aria: 'O notă pe portativ, în ' + (clef === 'treble' ? 'cheia Sol' : 'cheia Fa') })); }
    function next() {
      const prevClef = clef, prev = target;
      clef = clefMode === 'both' ? (Math.random() < 0.5 ? 'treble' : 'bass') : clefMode;
      const pool = clef === 'treble' ? NAT(60, 81) : NAT(40, 60);
      do { target = pool[Math.floor(Math.random() * pool.length)]; } while (target === prev);
      missed = false; locked = false;
      if (!kb || prevClef !== clef) buildKb(); else kb.clear();
      draw(); msg.textContent = 'Ce notă este? Apas-o pe claviatură.'; msg.className = 'pian-msg';
    }
    function answer(m) {
      if (locked) return;
      if (m === target) {
        locked = true; sc.hit(!missed); kb.light(m, 'good'); draw('var(--good)', M.ro(m));
        msg.textContent = 'Corect: ' + roFull(m) + '.'; msg.className = 'pian-msg pian-stage-good';
        later(next, 900);
      } else {
        kb.flash(m, 'bad', 350);
        if (!missed) { missed = true; sc.hit(false); }
        const same = m % 12 === target % 12;
        msg.textContent = same ? 'Este ' + M.ro(m) + ', dar în altă octavă. Uită-te unde este Do central.' : 'Aceea este ' + M.ro(m) + '. Nota de pe portativ este mai ' + (target > m ? 'sus (spre dreapta).' : 'jos (spre stânga).');
        msg.className = 'pian-msg pian-stage-bad';
      }
    }
    const clefSeg = seg([['treble', 'Cheia Sol'], ['bass', 'Cheia Fa'], ['both', 'Ambele']], clefMode, (v) => { clefMode = v; S.store.set('pian.readClef', v); next(); }, 'Cheia');
    el.append(h('div.card', h('div.row', clefSeg, toggle('Ajutor: nume pe clape', false, (v) => { hint = v; kb.setNames(v); })), sc.el,
      h('div', { style: { display: 'flex', justifyContent: 'center' } }, staffHold),
      h('div.row', h('button.btn', { type: 'button', onclick: () => { if (!locked) { voice(target, { dur: 1.2 }); } } }, 'Ascultă nota'), h('button.btn', { type: 'button', onclick: () => { if (locked) return; if (!missed) sc.hit(false); locked = true; kb.light(target, 'good'); draw('var(--brass)', M.ro(target)); msg.textContent = 'Era ' + roFull(target) + '.'; msg.className = 'pian-msg'; later(next, 1500); } }, 'Arată răspunsul'))),
      h('div.stage', msg, kbHold, h('p.muted.small', 'Punctul auriu de pe banda roșie arată Do central. Poți răspunde și de la tastatură: A este primul Do din stânga.')));
    next();
  }

  function trainEarNote(el) {
    let target = null, locked = true, withBlack = false, missed = false;
    const sc = scoreBar('pian.bestEar');
    const msg = h('div.pian-msg', 'Apasă „Pornește”: auzi întâi Do central, apoi o notă necunoscută.');
    const kb = makeKeyboard({ from: 60, to: 72, w: 44, pcBase: 60, names: true, onDown: answer });
    function playQ() { if (target == null) return; const t = A.now() + 0.05; voice(60, { when: t, dur: 0.7, vel: 0.6 }); voice(target, { when: t + 0.9, dur: 1.3, vel: 0.75 }); kb.light(60, 'lh'); later(() => kb.unlight(60, 'lh'), 800); }
    function next() {
      const pool = []; for (let m = 60; m <= 72; m++) if (withBlack || !isBlack(m)) pool.push(m);
      const prev = target; do { target = pool[Math.floor(Math.random() * pool.length)]; } while (target === prev);
      locked = false; missed = false; kb.clear(); start.textContent = 'Ascultă din nou';
      msg.textContent = 'Do central … și? Apasă clapa pe care crezi că ai auzit-o.'; msg.className = 'pian-msg';
      playQ();
    }
    function answer(m) {
      if (locked) return;
      if (m === target) { locked = true; sc.hit(!missed); kb.light(m, 'good'); msg.textContent = 'Corect: ' + M.ro(m) + '.'; msg.className = 'pian-msg pian-stage-good'; later(next, 1300); }
      else { kb.flash(m, 'bad', 400); if (!missed) { missed = true; sc.hit(false); } msg.textContent = 'Nu. Nota căutată este mai ' + (target > m ? 'sus.' : 'jos.') + ' Compară ce ai apăsat cu ce ai auzit.'; msg.className = 'pian-msg pian-stage-bad'; }
    }
    const start = h('button.btn.primary', { type: 'button', onclick: () => (target == null || locked ? next() : playQ()) }, 'Pornește');
    el.append(h('div.card', h('p', 'Asculți Do central (reper), apoi o notă. Găsește-o pe claviatură. Ai voie să încerci clape: așa se formează auzul.'), sc.el,
      h('div.row', start, toggle('Include clapele negre', false, (v) => { withBlack = v; }))),
      h('div.stage', msg, kb.el));
  }

  const INTERVALS = [[1, 'Secundă mică', '1 semiton'], [2, 'Secundă mare', '2 semitonuri'], [3, 'Terță mică', '3'], [4, 'Terță mare', '4'], [5, 'Cvartă perfectă', '5'], [6, 'Triton', '6'], [7, 'Cvintă perfectă', '7'], [8, 'Sextă mică', '8'], [9, 'Sextă mare', '9'], [10, 'Septimă mică', '10'], [11, 'Septimă mare', '11'], [12, 'Octavă', '12 semitonuri']];
  function trainInterval(el) {
    let level = S.store.get('pian.ivLevel', 'usor'), q = null, locked = true, missed = false;
    const SETS = { usor: [2, 4, 5, 7, 12], mediu: [2, 3, 4, 5, 7, 9, 12], toate: INTERVALS.map((i) => i[0]) };
    const sc = scoreBar('pian.bestIv');
    const msg = h('div.pian-msg', 'Apasă „Pornește”: auzi două note, una după alta, apoi împreună.');
    const kb = makeKeyboard({ from: 60, to: 84, w: 40, height: 130 });
    const opts = h('div.pian-opts');
    function playQ() { if (!q) return; const t = A.now() + 0.05; voice(q.root, { when: t, dur: 0.8 }); voice(q.root + q.iv, { when: t + 0.85, dur: 0.9 }); voice(q.root, { when: t + 1.9, dur: 1.3, vel: 0.6 }); voice(q.root + q.iv, { when: t + 1.9, dur: 1.3, vel: 0.6 }); }
    function drawOpts() {
      opts.replaceChildren(...INTERVALS.filter((i) => SETS[level].includes(i[0])).map(([n, name]) => h('button.btn', { type: 'button', 'data-n': n, onclick: () => answer(n) }, name)));
    }
    function next() {
      const set = SETS[level], prev = q; let iv, root;
      do { iv = set[Math.floor(Math.random() * set.length)]; root = 60 + Math.floor(Math.random() * 12); } while (prev && prev.iv === iv && prev.root === root);
      q = { iv, root }; locked = false; missed = false; kb.clear(); drawOpts(); start.textContent = 'Ascultă din nou';
      msg.textContent = 'Ce interval ai auzit?'; msg.className = 'pian-msg'; playQ();
    }
    function answer(n) {
      if (locked || !q) return;
      const b = opts.querySelector('[data-n="' + n + '"]');
      if (n === q.iv) {
        locked = true; sc.hit(!missed); b.style.borderColor = '#6fcf99'; b.style.background = '#1d3a2b';
        kb.light(q.root, 'good'); kb.light(q.root + q.iv, 'good'); kb.label(q.root, M.ro(q.root)); kb.label(q.root + q.iv, M.ro(q.root + q.iv)); kb.reveal(q.root + q.iv);
        const I = INTERVALS[n - 1]; msg.textContent = 'Corect: ' + I[1].toLowerCase() + ' (' + M.ro(q.root) + ' – ' + M.ro(q.root + q.iv) + ', ' + n + (n === 1 ? ' semiton' : ' semitonuri') + ').'; msg.className = 'pian-msg pian-stage-good';
        later(next, 2200);
      } else { b.disabled = true; if (!missed) { missed = true; sc.hit(false); } msg.textContent = 'Nu este ' + INTERVALS[n - 1][1].toLowerCase() + '. Intervalul căutat este mai ' + (q.iv > n ? 'mare.' : 'mic.'); msg.className = 'pian-msg pian-stage-bad'; playQ(); }
    }
    const start = h('button.btn.primary', { type: 'button', onclick: () => (!q || locked ? next() : playQ()) }, 'Pornește');
    const lv = seg([['usor', 'Ușor (5 intervale)'], ['mediu', 'Mediu (7)'], ['toate', 'Toate (12)']], level, (v) => { level = v; S.store.set('pian.ivLevel', v); if (q) next(); else drawOpts(); }, 'Nivel');
    drawOpts();
    el.append(h('div.card', h('p', 'Un interval este distanța dintre două note. Repere: secunda mare = Do–Re, terța mare = Do–Mi, cvarta = Do–Fa, cvinta = Do–Sol, octava = Do–Do.'), lv, sc.el),
      h('div.stage', h('div.row', start), msg, opts, kb.el, h('p.muted.small', 'După răspunsul corect, cele două note se aprind pe claviatură. Claviatura rămâne liberă: poți încerca intervalele singur.')));
  }

  /* ================= TAB: Acorduri și game ================= */
  const TON_MAJ = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
  const TON_MIN = [[0, 0], [0, 1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [6, -1], [6, 0]];
  const ACC = { '-2': '♭♭', '-1': '♭', 0: '', 1: '♯', 2: '♯♯' };
  const TYPES = {
    maj: { label: 'Acord major', ton: TON_MAJ, semi: [0, 4, 7], deg: [0, 2, 4], chord: true, suffix: ' major' },
    min: { label: 'Acord minor', ton: TON_MIN, semi: [0, 3, 7], deg: [0, 2, 4], chord: true, suffix: ' minor' },
    dom7: { label: 'Acord de septimă (7)', ton: TON_MAJ, semi: [0, 4, 7, 10], deg: [0, 2, 4, 6], chord: true, suffix: '7' },
    gmaj: { label: 'Gamă majoră', ton: TON_MAJ, semi: [0, 2, 4, 5, 7, 9, 11, 12], deg: [0, 1, 2, 3, 4, 5, 6, 7], suffix: ' major' },
    gmin: { label: 'Gamă minoră naturală', ton: TON_MIN, semi: [0, 2, 3, 5, 7, 8, 10, 12], deg: [0, 1, 2, 3, 4, 5, 6, 7], suffix: ' minor' },
  };
  const FING = {
    gmaj: { R: { 0: '12312345', 7: '12312345', 2: '12312345', 9: '12312345', 4: '12312345', 11: '12312345', 5: '12341234', 10: '21231234', 3: '21234123', 8: '23123123', 1: '23123412', 6: '23412312' },
      L: { 0: '54321321', 7: '54321321', 2: '54321321', 9: '54321321', 4: '54321321', 5: '54321321', 11: '43214321', 10: '32143213', 3: '32143213', 8: '32143213', 1: '32143213', 6: '43213212' } },
    gmin: { R: { 9: '12312345', 4: '12312345', 2: '12312345', 7: '12312345', 0: '12312345', 11: '12312345', 5: '12341234', 6: '23123123', 1: '23123123', 8: '23123123', 10: '21231234', 3: '21234123' },
      L: { 9: '54321321', 4: '54321321', 2: '54321321', 7: '54321321', 0: '54321321', 5: '54321321', 11: '43214321', 6: '43213212', 1: '32143213', 8: '32132132', 10: '21321432', 3: '21432132' } },
  };
  const INTERNATIONAL = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  function tabRef(el) {
    let pc = S.store.get('pian.refPc', 0), type = S.store.get('pian.refType', 'maj'), inv = 0;
    if (!TYPES[type]) type = 'maj';
    const kb = makeKeyboard({ from: 48, to: 83, w: 40, height: 150 });
    const title = h('h3', ''), notesLine = h('p.pian-big', { style: { fontSize: '1.25rem' } }), fingLine = h('div.col', { style: { gap: '4px' } }), info = h('p.muted.small', '');
    const invHold = h('div');
    function compute() {
      const T = TYPES[type], [L0, a0] = T.ton[pc];
      let tones = T.semi.map((s, i) => { const L = (L0 + T.deg[i]) % 7; let acc = (((pc + s) - LPC[L]) % 12 + 12) % 12; if (acc > 6) acc -= 12; return { m: 60 + pc + s, name: RO_L[L] + ACC[acc] }; });
      if (T.chord) { for (let i = 0; i < inv; i++) { const t = tones.shift(); t.m += 12; tones.push(t); } }
      if (tones[tones.length - 1].m > 83) tones.forEach((t) => (t.m -= 12));
      return { T, tones, root: RO_L[L0] + ACC[a0], intl: INTERNATIONAL[L0] + (a0 > 0 ? '♯' : a0 < 0 ? '♭' : '') };
    }
    function show() {
      if (currentSeq) currentSeq.stop();
      const { T, tones, root, intl } = compute();
      kb.clear(); kb.setNames(false);
      let fr = null, fl = null;
      if (T.chord) {
        if (tones.length === 3) { fr = [[1, 3, 5], [1, 2, 5], [1, 3, 5]][inv]; fl = [[5, 3, 1], [5, 3, 1], [5, 2, 1]][inv]; }
        else { fr = [1, 2, 3, 5]; fl = [5, 3, 2, 1]; }
      } else { fr = FING[type].R[pc].split(''); fl = FING[type].L[pc].split(''); }
      tones.forEach((t, i) => { kb.light(t.m, i === (T.chord ? (tones.length - inv) % tones.length : 0) || (!T.chord && i === 7) ? 'lh' : 'lit'); kb.label(t.m, t.name); kb.badge(t.m, fr[i], 'R'); });
      const sym = T.chord ? intl + (type === 'min' ? 'm' : type === 'dom7' ? '7' : '') : '';
      title.textContent = (T.chord ? 'Acordul ' : 'Gama ') + root + T.suffix + (sym ? ' (' + sym + ')' : '') + (T.chord && inv ? ' – răsturnarea ' + ['', 'I', 'a II-a', 'a III-a'][inv] : '');
      notesLine.textContent = tones.map((t) => t.name).join(' – ');
      fingLine.replaceChildren(h('div', h('span.muted.small', 'Mâna dreaptă  '), h('span.pian-fing', fr.join(' '))), h('div', h('span.muted.small', 'Mâna stângă  '), h('span.pian-fing', fl.join(' '))));
      info.textContent = T.chord
        ? (type === 'maj' ? 'Trison major: terță mare (4 semitonuri) + terță mică (3).' : type === 'min' ? 'Trison minor: terță mică (3 semitonuri) + terță mare (4).' : 'Acord de septimă de dominantă: trison major + septimă mică (10 semitonuri de la fundamentală).') + ' Clapa verde este fundamentala.'
        : (type === 'gmaj' ? 'Formula gamei majore: ton – ton – semiton – ton – ton – ton – semiton.' : 'Formula gamei minore naturale: ton – semiton – ton – ton – semiton – ton – ton.') + ' Digitația este pentru o octavă, la urcare; la coborâre se citește invers. Policele (1) nu cântă pe clape negre.';
      kb.scrollTo(tones[Math.floor(tones.length / 2)].m);
      const n = T.chord ? T.semi.length : 0;
      invHold.replaceChildren(T.chord ? seg(['Fundamentală', 'Răsturnarea I', 'Răsturnarea a II-a', 'Răsturnarea a III-a'].slice(0, n).map((p, i) => [String(i), p]), String(inv), (v) => { inv = +v; show(); listen(); }, 'Poziție') : '');
    }
    function listen() {
      const { T, tones } = compute(); let evs;
      if (T.chord) { evs = tones.map((t, i) => ({ t: i * 0.5, d: 0.5, m: t.m })); evs.push({ t: tones.length * 0.5 + 0.25, d: 3, m: tones.map((t) => t.m), v: 0.6 }); }
      else { const up = tones.map((t) => t.m), all = up.concat(up.slice(0, 7).reverse()); evs = all.map((m, i) => ({ t: i * 0.5, d: i === all.length - 1 ? 2 : 0.5, m })); }
      tones.forEach((t) => { kb.unlight(t.m, 'lit'); kb.unlight(t.m, 'lh'); });
      playSeq(evs, 100, kbHooks(kb, { onEnd: () => show() }));
    }
    const tonSel = h('select', { onchange: () => { pc = +tonSel.value; S.store.set('pian.refPc', pc); show(); } }, ['Do (C)', 'Do♯ / Re♭', 'Re (D)', 'Re♯ / Mi♭', 'Mi (E)', 'Fa (F)', 'Fa♯ / Sol♭', 'Sol (G)', 'Sol♯ / La♭', 'La (A)', 'La♯ / Si♭', 'Si (B)'].map((n, i) => h('option', { value: String(i) }, n)));
    tonSel.value = String(pc);
    const typeSel = h('select', { onchange: () => { type = typeSel.value; inv = 0; S.store.set('pian.refType', type); show(); } }, Object.keys(TYPES).map((k) => h('option', { value: k }, TYPES[k].label)));
    typeSel.value = type;
    el.append(h('div.stage',
      h('div.row', { style: { alignItems: 'flex-end' } }, h('label.field', 'Tonica', tonSel), h('label.field', 'Tipul', typeSel), h('button.btn.primary', { type: 'button', onclick: listen }, 'Ascultă')),
      invHold, h('div.col', { style: { gap: '6px' } }, title, notesLine, fingLine), kb.el, info));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cele patru acorduri de început'), h('p.small', { html: '<b>Do</b> (Do–Mi–Sol), <b>Fa</b> (Fa–La–Do), <b>Sol</b> (Sol–Si–Re) și <b>La minor</b> (La–Do–Mi) folosesc doar clape albe și ajung pentru sute de cântece în Do major.' })),
      h('div.card', h('h3', 'Game cu aceeași digitație'), h('p.small', { html: 'Do, Sol, Re, La și Mi major se cântă toate cu <b>1 2 3 1 2 3 4 5</b> (dreapta) și <b>5 4 3 2 1 3 2 1</b> (stânga). La fel și gamele minore La, Mi, Re, Sol și Do.' })),
      h('div.card', h('h3', 'Relativa minoră'), h('p.small', { html: 'Fiecare gamă majoră are o gamă minoră cu aceleași clape, care începe pe treapta a VI-a: Do major ↔ La minor, Sol major ↔ Mi minor, Fa major ↔ Re minor.' }))));
    show();
  }

  /* ================= register ================= */
  S.register({
    id: 'pian', name: 'Pian', family: 'Clape',
    tagline: 'De la Do central la prima piesă cu ambele mâini, pe o claviatură pe care o poți cânta chiar aici.',
    intro: 'Învață claviatura, digitația și cititul notelor, apoi cântă „Odă bucuriei” urmărind clapele care se aprind. Merge cu degetul, cu mouse-ul sau cu tastatura calculatorului.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'piese', label: 'Învață o piesă', render: tabLearn },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'acorduri', label: 'Acorduri și game', render: tabRef },
    ],
  });
})();
