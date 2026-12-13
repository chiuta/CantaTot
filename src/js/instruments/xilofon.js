/* SPDX-License-Identifier: Apache-2.0 */
/* Xilofon (și marimba, vibrafon, glockenspiel) — modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'xilofon';
  const store = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ------------------------------------------------------------------ CSS */
  if (!document.getElementById('xilofon-style')) {
    const st = document.createElement('style'); st.id = 'xilofon-style';
    st.textContent = `
.xilofon-scroll{padding-bottom:6px}
.xilofon-frame{position:relative;margin:0 auto;border-radius:10px;background:linear-gradient(#1c2b28,#0f1917);border:1px solid #33443f;user-select:none;-webkit-user-select:none;touch-action:pan-x}
.xilofon-bar{position:absolute;border-radius:5px;cursor:pointer;touch-action:none;box-shadow:0 3px 0 rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.28);transition:filter .12s,box-shadow .12s;font:700 12px/1.15 var(--font-body);-webkit-tap-highlight-color:transparent}
.xilofon-bar::before,.xilofon-bar::after{content:"";position:absolute;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:rgba(0,0,0,.42)}
.xilofon-bar::before{top:20%}.xilofon-bar::after{bottom:20%}
.xilofon-frame[data-inst="xilofon"] .xilofon-bar{background:linear-gradient(90deg,#8a4d2c,#b56f40 40%,#a05f35 60%,#7a4325);color:#fff1de}
.xilofon-frame[data-inst="marimba"] .xilofon-bar{background:linear-gradient(90deg,#55291a,#7e4129 40%,#6b3521 60%,#4a2316);color:#f6e0cf}
.xilofon-frame[data-inst="vibrafon"] .xilofon-bar{background:linear-gradient(90deg,#9facb1,#e4eaec 45%,#c3cdd1 60%,#98a5aa);color:#14201e}
.xilofon-frame[data-inst="glock"] .xilofon-bar{background:linear-gradient(90deg,#b9c0c5,#fafbfb 45%,#dde1e4 60%,#aeb6bb);color:#14201e;border-radius:3px}
.xilofon-lab{position:absolute;left:0;right:0;bottom:25%;text-align:center;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:1px}
.xilofon-lab small{font-size:10px;font-weight:600;opacity:.8}
.xilofon-lab i{font-style:normal;font-size:10px;font-weight:700;opacity:.75;border:1px solid currentColor;border-radius:3px;padding:0 3px;margin-top:2px;display:none}
@media (hover:hover) and (pointer:fine){.xilofon-lab i{display:inline-block}}
.xilofon-badge{position:absolute;top:24%;left:50%;width:22px;height:22px;margin-left:-11px;border-radius:50%;display:none;place-items:center;font:800 12px var(--font-body);color:#14201e;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,.5)}
.xilofon-bar.hit{filter:brightness(1.3)}
.xilofon-bar.lit-d{box-shadow:0 0 0 3px #e0a443,0 0 18px rgba(224,164,67,.8)}
.xilofon-bar.lit-s{box-shadow:0 0 0 3px #6fc3ac,0 0 18px rgba(111,195,172,.8)}
.xilofon-bar.lit-d .xilofon-badge{display:grid;background:#e0a443}
.xilofon-bar.lit-s .xilofon-badge{display:grid;background:#6fc3ac}
.xilofon-bar.target{box-shadow:0 0 0 3px #fff,0 0 20px rgba(255,255,255,.75);filter:brightness(1.18)}
.xilofon-bar.mark{box-shadow:0 0 0 3px #e0a443}
.xilofon-bar.ok{box-shadow:0 0 0 3px #5fc391,0 0 16px rgba(95,195,145,.8)}
.xilofon-bar.wrong{box-shadow:0 0 0 3px #ef7d70,0 0 16px rgba(239,125,112,.8)}
.xilofon-grip{position:absolute;left:8px;right:8px;bottom:5px;height:16px;border-radius:8px;background:radial-gradient(circle,#4a5f59 1.5px,transparent 2px) 0 50%/12px 12px repeat-x,#16231f;touch-action:pan-x}
.xilofon-bar[data-acc] .xilofon-lab{bottom:29%}
.xilofon-hint{font-size:.8rem;color:#9db0aa}
.xilofon-seq{display:flex;flex-wrap:wrap;gap:4px}
.xilofon-step{min-width:36px;padding:4px 3px;border-radius:6px;border:1px solid #33443f;text-align:center;font-size:11px;line-height:1.2;color:#9db0aa}
.xilofon-step b{display:block;font-size:14px}
.xilofon-step.d b{color:#e0a443}.xilofon-step.s b{color:#6fc3ac}
.xilofon-step.cur{background:#26403a;border-color:#e9efe9;color:#e9efe9}
.xilofon-step.done{opacity:.45}
.xilofon-step.long{min-width:58px}
.xilofon-d{color:#e0a443;font-weight:800}.xilofon-s{color:#6fc3ac;font-weight:800}
.xilofon-big{font:800 clamp(1.8rem,7vw,2.6rem)/1.1 var(--font-display)}
.xilofon-staff{width:230px;max-width:100%;display:block}
.xilofon-staffbox{background:#f4f1e8;color:#16211f;border-radius:10px;padding:6px 10px;display:inline-block}
.xilofon-zone{position:relative;height:96px;border-radius:8px;cursor:pointer;touch-action:manipulation;background:linear-gradient(#8a4d2c,#b56f40 40%,#a05f35 60%,#7a4325);box-shadow:0 4px 0 rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.3)}
.xilofon-zone .n{position:absolute;top:0;bottom:0;width:0;border-left:2px dashed rgba(255,255,255,.55)}
.xilofon-zone .hole{position:absolute;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:rgba(0,0,0,.5)}
.xilofon-zone .t{position:absolute;bottom:6px;font-size:11px;font-weight:700;color:#fff1de;transform:translateX(-50%);white-space:nowrap;pointer-events:none}
.xilofon-zone .dot{position:absolute;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#e0a443;box-shadow:0 2px 6px rgba(0,0,0,.6);pointer-events:none;opacity:0;transition:opacity .5s}
.xilofon-zone .dot.on{opacity:1;transition:none}
.xilofon-svg{width:100%;max-width:520px;display:block}
.xilofon-opts{display:flex;flex-wrap:wrap;gap:6px}
.xilofon-check{display:inline-flex;align-items:center;gap:8px;min-height:40px;font-weight:600;font-size:.92rem;cursor:pointer}
.xilofon-check input{width:18px;height:18px;accent-color:#e0a443}
.xilofon-range{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:.92rem;font-weight:600}
.xilofon-range input{width:150px;max-width:44vw}
.xilofon-score{display:flex;gap:18px;flex-wrap:wrap;font-size:.92rem}
.xilofon-score b{font-size:1.2rem;font-variant-numeric:tabular-nums}
.xilofon-table{border-collapse:collapse;font-size:.9rem;width:100%}
.xilofon-table th,.xilofon-table td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;vertical-align:top}
`;
    document.head.append(st);
  }

  /* ------------------------------------------------------------ instrumente */
  const INST = {
    xilofon: {
      name: 'Xilofon', lo: 'C4', hi: 'C7', shift: 12,
      info: 'Lame din lemn de palisandru (sau material sintetic), sunet scurt și sec. Se scrie în cheia Sol și sună cu o octavă mai sus decât e scris. Aici: Do4–Do7 scris (instrumentul real: 3½ octave, de la Fa).',
      partials(m, hd) { const d = clamp(0.75 * Math.pow(2, -(m - 72) / 30), 0.2, 0.9); return [[1, 1, d], [3, 0.3 + 0.32 * hd, d * 0.42], [6.2, 0.06 + 0.2 * hd, d * 0.18], [9.6, 0.1 * hd, d * 0.1]]; },
      click: (f, hd) => ({ filter: 'bandpass', freq: Math.min(7000, Math.max(1800, f * 3)), q: 1.2, gain: 0.1 + 0.22 * hd, dur: 0.022 }),
    },
    marimba: {
      name: 'Marimba', lo: 'C3', hi: 'C6', shift: 0,
      info: 'Lame late și subțiri din palisandru, cu rezonatori lungi: sunet cald, rotund, cu fundamentală puternică. Sună cum e scris. Aici: cele trei octave centrale, Do3–Do6 (o marimba de concert are 4⅓–5 octave).',
      partials(m, hd) { const d = clamp(1.5 * Math.pow(2, -(m - 48) / 24), 0.45, 1.8); return [[1, 1, d], [4, 0.1 + 0.22 * hd, d * 0.3], [9.2, 0.02 + 0.08 * hd, d * 0.12]]; },
      click: (f, hd) => ({ filter: 'lowpass', freq: 700 + 1400 * hd, q: 0.7, gain: 0.08 + 0.14 * hd, dur: 0.03 }),
    },
    vibrafon: {
      name: 'Vibrafon', lo: 'F3', hi: 'F6', shift: 0,
      info: 'Lame din aliaj de aluminiu, 3 octave (Fa3–Fa6), sună cum e scris. Fără pedală, o bară de pâslă oprește lamele; cu pedala apăsată, sunetul durează multe secunde. Discurile rotite de motor în rezonatori dau tremoloul caracteristic.',
      partials(m, hd) { const d = clamp(7 * Math.pow(2, -(m - 53) / 30), 2.6, 7); return [[1, 1, d], [4, 0.09 + 0.18 * hd, d * 0.3], [10, 0.015 + 0.06 * hd, d * 0.1]]; },
      click: (f, hd) => ({ filter: 'lowpass', freq: 1200 + 2500 * hd, q: 0.7, gain: 0.04 + 0.08 * hd, dur: 0.02 }),
    },
    glock: {
      name: 'Glockenspiel', lo: 'G3', hi: 'C6', shift: 24,
      info: 'Lame mici de oțel, sunet foarte acut și strălucitor, care răsună lung. 2½ octave, scris Sol3–Do6; sună cu două octave mai sus decât e scris. Se cântă cu baghete tari (alamă, plastic).',
      partials(m, hd) { const d = clamp(3.2 * Math.pow(2, -(m - 79) / 30), 1.3, 3.2); return [[1, 1, d], [2.756, 0.28 + 0.2 * hd, d * 0.55], [5.404, 0.1 + 0.2 * hd, d * 0.3], [8.933, 0.03 + 0.1 * hd, d * 0.15]]; },
      click: (f, hd) => ({ filter: 'highpass', freq: 5000, q: 0.7, gain: 0.03 + 0.07 * hd, dur: 0.012 }),
    },
  };
  const INST_IDS = ['xilofon', 'marimba', 'vibrafon', 'glock'];
  const state = { inst: store.get('inst', 'xilofon'), pedal: false, motor: true, hard: 0.6, rollMs: 82 };
  if (!INST[state.inst]) state.inst = 'xilofon';

  /* ------------------------------------------------------------------ sinteză */
  let voices = [];
  // Lovește o lamă. `written` = nota scrisă (MIDI); sunetul real e transpus după instrument.
  // o: when, gain, inst, hard (0..1), pos ('center'|'edge'|'node'), len (s, pentru vibrafon fără pedală), pedal
  function strike(written, o = {}) {
    const instId = o.inst || state.inst, I = INST[instId];
    const c = A.ctx(), out = A.out, t = Math.max(o.when || 0, c.currentTime);
    const m = written + I.shift, f = M.freq(m);
    const hd = o.hard == null ? state.hard : o.hard, pos = o.pos || 'center';
    let g = (o.gain == null ? 0.5 : o.gain) * clamp(1 - (m - 72) * 0.009, 0.5, 1.15);
    const parts = I.partials(m, hd).map((p) => p.slice());
    if (pos === 'node') { parts[0][1] *= 0.1; parts.forEach((p) => (p[2] *= 0.35)); }
    else if (pos === 'edge') { parts[0][1] *= 0.7; for (let i = 1; i < parts.length; i++) parts[i][1] *= 1.5; }
    voices = voices.filter((v) => v.end > c.currentTime);
    voices.forEach((v) => { if (v.m === m && v.inst === instId && v.t <= t) v.damp(t, 0.015); });
    const vg = c.createGain(); vg.gain.value = 1;
    let lfo = null, end = t;
    if (instId === 'vibrafon' && state.motor) {
      const trem = c.createGain(), lg = c.createGain(); trem.gain.value = 0.7; lg.gain.value = 0.3;
      lfo = c.createOscillator(); lfo.frequency.value = 5.2; lfo.connect(lg); lg.connect(trem.gain);
      vg.connect(trem); trem.connect(out); lfo.start(t);
    } else vg.connect(out);
    const oscs = [];
    parts.forEach(([ratio, amp, T]) => {
      const pf = f * ratio; if (pf > 17000 || amp <= 0) return;
      const osc = c.createOscillator(), e = c.createGain();
      osc.frequency.value = pf;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(amp * g, t + (instId === 'marimba' ? 0.004 : 0.002));
      e.gain.exponentialRampToValueAtTime(0.0001, t + T);
      osc.connect(e); e.connect(vg); osc.start(t); osc.stop(t + T + 0.05); oscs.push(osc);
      end = Math.max(end, t + T + 0.05);
    });
    if (lfo) lfo.stop(end);
    const ck = I.click(f, hd);
    A.noise({ when: t, dur: ck.dur, gain: ck.gain * g * (pos === 'node' ? 2.4 : 1.3), filter: ck.filter, freq: ck.freq, q: ck.q, attack: 0.001 });
    if (pos === 'node') A.noise({ when: t, dur: 0.05, gain: 0.16 * g, filter: 'bandpass', freq: 900, q: 1.5, attack: 0.001 });
    const v = {
      m, inst: instId, t, end,
      damp(at, tau) {
        const s = Math.max(at || c.currentTime, c.currentTime), k = tau || 0.05;
        try { vg.gain.cancelScheduledValues(s); vg.gain.setTargetAtTime(0, s, k); oscs.forEach((x) => x.stop(s + k * 8)); if (lfo) lfo.stop(s + k * 8); } catch (e) {}
        v.end = Math.min(v.end, s + k * 8);
      },
    };
    if (instId === 'vibrafon' && !(o.pedal == null ? state.pedal : o.pedal)) v.damp(t + Math.max(0.12, o.len || 0.14), 0.07);
    voices.push(v);
    return v;
  }
  function dampAll(tau) { voices.forEach((v) => v.damp(0, tau || 0.06)); voices = []; }
  function setPedal(on) { if (state.pedal === on) return; state.pedal = on; if (!on) { voices.filter((v) => v.inst === 'vibrafon').forEach((v) => v.damp(0, 0.09)); } }

  /* ------------------------------------------------------------------ nume note */
  const ACC = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0], LETTER = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const isAcc = (m) => !!ACC[((m % 12) + 12) % 12];
  const ro = (m, flat) => (flat ? RO_FLAT[((m % 12) + 12) % 12] : M.ro(m));
  const octave = (m) => Math.floor(m / 12) - 1;

  /* ------------------------------------------------------------------ setul de lame */
  const KEYMAP = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16 };
  const KEYCHAR = { KeyA: 'A', KeyW: 'W', KeyS: 'S', KeyE: 'E', KeyD: 'D', KeyF: 'F', KeyT: 'T', KeyG: 'G', KeyY: 'Y', KeyH: 'H', KeyU: 'U', KeyJ: 'J', KeyK: 'K', KeyO: 'O', KeyL: 'L', KeyP: 'P', Semicolon: ';' };

  // o: lo, hi, sz, w0, w1, labels ('all'|'c'|'none'), keys (bool), roll (fn → bool), silent, onHit(m, {roll}) → 'D'|'S'|'ok'|'wrong'|undefined
  function makeBars(o = {}) {
    const lo = M.midi(o.lo || 'C4'), hi = M.midi(o.hi || 'C6'), sz = o.sz || 1;
    const nat = [], acc = [];
    for (let m = lo; m <= hi; m++) (isAcc(m) ? acc : nat).push(m);
    const n = nat.length, w0 = o.w0 || 48, w1 = o.w1 || 40, gap = 3, pad = 8;
    const U0 = 118 * sz, U1 = 86 * sz, L0 = 150 * sz, L1 = 108 * sz;
    const geo = {}, els = {}, timers = {};
    let x = pad;
    nat.forEach((m, i) => { const t = n > 1 ? i / (n - 1) : 0, w = w0 + (w1 - w0) * t; geo[m] = { x, w, len: L0 + (L1 - L0) * t, top: pad + U0 + 10, t }; x += w + gap; });
    const total = x - gap + pad;
    acc.forEach((m) => { const g = geo[m - 1], w = g.w * 0.84, len = U0 + (U1 - U0) * g.t; geo[m] = { x: g.x + g.w + gap / 2 - w / 2, w, len, top: pad + U0 - len }; });
    const frame = h('div.xilofon-frame', { 'data-inst': state.inst, style: { width: total + 'px', height: pad * 2 + U0 + 10 + L0 + 20 + 'px' } }, h('div.xilofon-grip', { 'aria-hidden': 'true' }));
    let labels = o.labels || 'all';
    function labelHTML(m) {
      if (labels === 'none' || (labels === 'c' && m % 12 !== 0)) return '';
      if (isAcc(m)) return '<span>' + ro(m) + '</span><small>' + ro(m, true) + '</small>';
      return '<span>' + ro(m) + (m % 12 === 0 ? '<small style="display:inline;margin-left:1px">' + octave(m) + '</small>' : '') + '</span>';
    }
    for (let m = lo; m <= hi; m++) {
      const g = geo[m];
      const lab = h('div.xilofon-lab'), badge = h('span.xilofon-badge');
      const b = h('div.xilofon-bar', { 'data-m': m, 'data-acc': isAcc(m) ? '1' : null, role: 'button', 'aria-label': ro(m) + ' ' + octave(m), style: { left: g.x + 'px', top: g.top + 'px', width: g.w + 'px', height: g.len + 'px' } }, badge, lab);
      els[m] = { b, lab, badge }; frame.append(b);
    }
    let keyOct = 0;
    const keyBase = () => Math.ceil(lo / 12) * 12 + keyOct * 12;
    function renderLabels() {
      const hints = {};
      if (o.keys) Object.keys(KEYMAP).forEach((code) => { hints[keyBase() + KEYMAP[code]] = KEYCHAR[code]; });
      for (let m = lo; m <= hi; m++) els[m].lab.innerHTML = labelHTML(m) + (hints[m] ? '<i>' + hints[m] + '</i>' : '');
    }
    renderLabels();
    const scroller = h('div.scroll-x.xilofon-scroll', frame);

    const CLS = { D: 'lit-d', S: 'lit-s', ok: 'ok', wrong: 'wrong' };
    function flash(m, kind, ms, text) {
      const e = els[m]; if (!e) return;
      clearTimeout(timers[m]); e.b.classList.remove('lit-d', 'lit-s', 'ok', 'wrong');
      const cls = CLS[kind] || 'lit-d';
      e.badge.textContent = text != null ? text : (kind === 'D' || kind === 'S' ? kind : '');
      e.b.classList.add(cls, 'hit');
      timers[m] = setTimeout(() => e.b.classList.remove(cls, 'hit'), ms || 190);
    }
    function light(m, cls, text) { const e = els[m]; if (!e) return; e.b.classList.add(cls); if (text != null) e.badge.textContent = text; }
    function clear(cls) { for (const m in els) els[m].b.classList.remove(...(cls ? [cls] : ['target', 'mark', 'ok', 'wrong', 'lit-d', 'lit-s', 'hit'])); }
    function scrollTo(m, instant) {
      const g = geo[m]; if (!g) return;
      const vw = scroller.clientWidth, left = frame.offsetLeft + g.x - scroller.scrollLeft;
      if (scroller.scrollWidth <= vw + 2) return;
      if (left < vw * 0.12 || left + g.w > vw * 0.88) scroller.scrollTo({ left: Math.max(0, g.x + g.w / 2 - vw / 2), behavior: instant ? 'auto' : 'smooth' });
    }

    let hand = 'S';
    function hit(m, isRoll) {
      if (!els[m]) return;
      if (!o.silent) strike(m, { gain: isRoll ? 0.36 : 0.5 });
      hand = hand === 'D' ? 'S' : 'D';
      const r = o.onHit ? o.onHit(m, { roll: !!isRoll }) : undefined;
      if (r === false) return;
      flash(m, r || hand, isRoll ? 90 : 190);
    }
    // apăsări active (pointer sau tastă) → roll la ținere
    const held = new Map();
    function press(id, m) {
      release(id); const rec = { m, t1: 0, t2: 0 }; held.set(id, rec); hit(m, false);
      if (o.roll && o.roll()) rec.t1 = setTimeout(() => { rec.t2 = setInterval(() => hit(m, true), state.rollMs); }, 240);
    }
    function release(id) { const rec = held.get(id); if (!rec) return; clearTimeout(rec.t1); clearInterval(rec.t2); held.delete(id); }
    const barAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.xilofon-bar'); return b && frame.contains(b) ? +b.dataset.m : null; };
    frame.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.xilofon-bar'); if (!b) return;
      e.preventDefault(); try { frame.setPointerCapture(e.pointerId); } catch (err) {}
      press('p' + e.pointerId, +b.dataset.m);
    });
    frame.addEventListener('pointermove', (e) => {
      const rec = held.get('p' + e.pointerId); if (!rec) return;
      const m = barAt(e); if (m != null && m !== rec.m) press('p' + e.pointerId, m);
    });
    const up = (e) => release('p' + e.pointerId);
    frame.addEventListener('pointerup', up); frame.addEventListener('pointercancel', up);
    frame.addEventListener('contextmenu', (e) => e.preventDefault());

    let kd = null, ku = null;
    if (o.keys) {
      const typing = (e) => { const t = e.target, tag = t && t.tagName; return tag === 'SELECT' || tag === 'TEXTAREA' || (tag === 'INPUT' && !/range|checkbox|radio|button/.test(t.type)); };
      kd = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
        if (e.code === 'Space' && o.onPedal) { e.preventDefault(); if (!e.repeat) o.onPedal(true); return; }
        if (e.repeat) return;
        if (e.code === 'KeyZ' || e.code === 'KeyX') {
          const nk = keyOct + (e.code === 'KeyZ' ? -1 : 1), base = Math.ceil(lo / 12) * 12 + nk * 12;
          if (base >= lo - 11 && base <= hi - 4) { keyOct = nk; renderLabels(); scrollTo(Math.max(lo, base)); }
          return;
        }
        if (!(e.code in KEYMAP)) return;
        const m = keyBase() + KEYMAP[e.code]; if (!els[m]) return;
        e.preventDefault(); press('k' + e.code, m); scrollTo(m);
      };
      ku = (e) => { if (e.code === 'Space' && o.onPedal) { e.preventDefault(); o.onPedal(false); return; } release('k' + e.code); };
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    }
    const destroy = () => {
      [...held.keys()].forEach(release); for (const m in timers) clearTimeout(timers[m]);
      if (kd) { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); kd = null; }
      dampAll(0.05);
    };
    S.onLeave(destroy);
    return {
      el: scroller, frame, flash, light, clear, scrollTo, lo, hi, destroy,
      setInst() { frame.dataset.inst = state.inst; },
      setLabels(l) { labels = l; renderLabels(); },
    };
  }

  /* ------------------------------------------------------------------ mici componente UI */
  function instPicker(onChange) {
    const row = h('div.xilofon-opts', { role: 'group', 'aria-label': 'Instrument' });
    const sync = () => [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === state.inst)));
    INST_IDS.forEach((id) => row.append(h('button.btn', { type: 'button', 'data-id': id, onclick: () => { dampAll(); state.inst = id; state.pedal = false; store.set('inst', id); sync(); if (onChange) onChange(id); } }, INST[id].name)));
    sync(); return row;
  }
  function slider(label, min, max, val, fmt, fn, step) {
    const out = h('span.num', fmt(val));
    const inp = h('input', { type: 'range', min, max, step: step || 1, value: val, 'aria-label': label, oninput: () => { out.textContent = fmt(+inp.value); fn(+inp.value); } });
    return h('label.xilofon-range', h('span', label), inp, out);
  }
  function check(label, val, fn) {
    const inp = h('input', { type: 'checkbox', checked: !!val, onchange: () => fn(inp.checked) });
    return h('label.xilofon-check', inp, label);
  }
  function seg(items, cur, fn) {
    const row = h('div.xilofon-opts');
    items.forEach(([id, label]) => row.append(h('button.btn', { type: 'button', 'aria-pressed': String(id === cur), onclick: (e) => { [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); fn(id); } }, label)));
    return row;
  }
  const handSpan = (hd) => '<span class="xilofon-' + (hd === 'D' ? 'd' : 's') + '">' + hd + '</span>';

  /* ------------------------------------------------------------------ secvențe */
  function parseNotes(str) { return str.trim().split(/\s+/).map((tok) => { const p = tok.split(':'); return { m: p[0] === '-' ? null : M.midi(p[0]), len: p[1] ? +p[1] : 1 }; }); }
  function toEvents(str, hands, lead, rollLen) {
    let s = 0, i = 0; const events = [];
    parseNotes(str).forEach((x) => {
      if (x.m != null) { let hd = hands[i % hands.length]; if (lead === 'S') hd = hd === 'D' ? 'S' : 'D'; events.push({ s, m: x.m, len: x.len, hand: hd, i: i++, roll: !!rollLen && x.len >= rollLen }); }
      s += x.len;
    });
    return { events, total: s };
  }
  function playEv(ev, time, sd) {
    const len = ev.len * sd;
    if (ev.roll && (state.inst === 'xilofon' || state.inst === 'marimba')) { for (let t = 0; t < len - 0.07; t += 0.085) strike(ev.m, { when: time + t, gain: t ? 0.34 : 0.5 }); }
    else strike(ev.m, { when: time, len: len * 0.92, gain: 0.5 });
  }
  // Rulează o listă de evenimente pe ceasul S.metronome. cfg: spb, loop, bpm(), click(), sound(), onNote(ev, sd), onStop()
  function runner(cfg) {
    let met = null, token = 0, endTimer = 0;
    const api = {
      running: false,
      start(events, total) {
        api.stop(); const my = ++token; let n = 0, vn = 0;
        const by = {}; events.forEach((ev) => (by[ev.s] = by[ev.s] || []).push(ev));
        const m = (met = S.metronome({
          bpm: cfg.bpm(), steps: total, stepsPerBeat: cfg.spb, click: cfg.click(),
          onSchedule(step, time) {
            if (!cfg.loop && n >= total) return; n++;
            if (!cfg.loop && n >= total) m.click = false;
            if (cfg.sound()) { const sd = 60 / m.bpm / cfg.spb; (by[step] || []).forEach((ev) => playEv(ev, time, sd)); }
          },
          onStep(step) {
            if (my !== token || (!cfg.loop && vn >= total)) return; vn++;
            const sd = 60 / m.bpm / cfg.spb;
            (by[step] || []).forEach((ev) => cfg.onNote(ev, sd));
            if (!cfg.loop && vn >= total) endTimer = setTimeout(() => { if (my === token) api.stop(); }, sd * 1000);
          },
          onStop() { if (my === token) { api.running = false; if (cfg.onStop) cfg.onStop(); } },
        }));
        api.running = true; m.start(); S.onLeave(() => clearTimeout(endTimer));
      },
      stop() { clearTimeout(endTimer); const m = met; met = null; if (m) m.stop(); api.running = false; },
      setBpm(b) { if (met) met.bpm = b; },
      setClick(on) { if (met) met.click = on; },
    };
    return api;
  }

  /* ------------------------------------------------------------------ exerciții de sticking */
  const EX = [
    { id: 'alt1', name: 'Alternare pe o lamă', notes: 'G4 G4 G4 G4 G4 G4 G4 G4', hands: 'DS', bpm: 70, desc: 'Opt lovituri egale pe Sol: D S D S. Ambele baghete se ridică la aceeași înălțime și sună la fel de tare.' },
    { id: 'alt2', name: 'Alternare pe două lame', notes: 'C4 G4 C4 G4 C4 G4 C4 G4', hands: 'SD', bpm: 70, desc: 'Stânga rămâne pe Do, dreapta pe Sol. Fiecare mână stă deasupra lamei ei.' },
    { id: 'alt4', name: 'Câte patru pe fiecare lamă', notes: 'C4 C4 C4 C4 D4 D4 D4 D4 E4 E4 E4 E4 D4 D4 D4 D4', hands: 'DS', bpm: 76, desc: 'Patru lovituri alternate pe o lamă, apoi ambele mâini se mută împreună pe următoarea.' },
    { id: 'do', name: 'Gama Do major (o octavă)', notes: 'C4 D4 E4 F4 G4 A4 B4 C5 C5 B4 A4 G4 F4 E4 D4 C4', hands: 'DS', bpm: 72, desc: 'Urcă Do–Do cu D S D S…, repetă Do de sus și coboară. Mâinile alternează fără excepție.' },
    { id: 'do2', name: 'Gama Do major (două octave)', notes: 'C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6 B5 A5 G5 F5 E5 D5 C5 B4 A4 G4 F4 E4 D4', hands: 'DS', bpm: 80, desc: 'Două octave în sus și înapoi, fără să repeți vârful. Corpul se deplasează lateral odată cu mâinile.' },
    { id: 'sol', name: 'Gama Sol major (Fa♯)', notes: 'G4 A4 B4 C5 D5 E5 F#5 G5 G5 F#5 E5 D5 C5 B4 A4 G4', hands: 'DS', bpm: 72, desc: 'O singură alterație: Fa♯, pe rândul de sus – prima lamă din grupul de trei. Lovește-o la capătul dinspre tine.' },
    { id: 'fa', name: 'Gama Fa major (Si♭)', notes: 'F4 G4 A4 A#4 C5 D5 E5 F5 F5 E5 D5 C5 A#4 A4 G4 F4', hands: 'DS', flat: true, bpm: 72, desc: 'O singură alterație: Si♭, ultima lamă din grupul de trei (aceeași lamă cu La♯).' },
    { id: 'lam', name: 'Gama La minor natural', notes: 'A4 B4 C5 D5 E5 F5 G5 A5 A5 G5 F5 E5 D5 C5 B4 A4', hands: 'DS', bpm: 72, desc: 'Relativa minoră a lui Do major: aceleași lame naturale, pornind de pe La.' },
    { id: 'crom', name: 'Gama cromatică', notes: 'C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5 B4 A#4 A4 G#4 G4 F#4 F4 E4 D#4 D4 C#4', hands: 'DS', bpm: 66, desc: 'Toate cele 12 lame la rând, pe ambele rânduri. Antrenează drumul dintre rândul de jos și cel de sus.' },
    { id: 'arp', name: 'Arpegiu Do major', notes: 'C4 E4 G4 C5 E5 C5 G4 E4', hands: 'DS', bpm: 66, desc: 'Do–Mi–Sol: sari peste câte o lamă. Privește lama următoare înainte să lovești.' },
    { id: 'arpm', name: 'Arpegiu La minor', notes: 'A4 C5 E5 A5 C6 A5 E5 C5', hands: 'DS', bpm: 66, desc: 'La–Do–Mi, până la Do de sus și înapoi.' },
    { id: 'arp3', name: 'Arpegii Do – Fa – Sol – Do', notes: 'C4 E4 G4 C5 F4 A4 C5 F5 G4 B4 D5 G5 C5 G4 E4 C4', hands: 'DS', bpm: 66, desc: 'Treptele I, IV și V din Do major, câte patru note pe timp de două bătăi.' },
    { id: 'tert', name: 'Terțe frânte', notes: 'C4 E4 D4 F4 E4 G4 F4 A4 G4 B4 A4 C5 B4 D5 C5 E5', hands: 'SD', bpm: 66, desc: 'Stânga ia nota de jos, dreapta terța de deasupra; perechea urcă treaptă cu treaptă.' },
    { id: 'dub', name: 'Lovituri duble (D D S S)', notes: 'C4 C4 D4 D4 E4 E4 F4 F4 G4 G4 F4 F4 E4 E4 D4 D4', hands: 'DDSS', bpm: 66, desc: 'Două lovituri cu aceeași mână pe fiecare lamă. A doua lovitură trebuie să sune la fel de plin ca prima.' },
    { id: 'para', name: 'Paradiddle (D S D D  S D S S)', notes: 'G4 C4 G4 G4 C4 G4 C4 C4', hands: 'DSDDSDSS', bpm: 66, desc: 'Dreapta pe Sol, stânga pe Do. Dubla de la sfârșitul fiecărui grup schimbă mâna care conduce.' },
  ];

  function stickingPlayer(root, ids, opt = {}) {
    const list = ids.map((id) => EX.find((e) => e.id === id));
    let ex = list[0], lead = null, data = null, sound = true, click = true, bpm = ex.bpm;
    const bars = makeBars({ lo: 'C4', hi: 'C6', sz: opt.sz || 0.86, keys: !!opt.keys, roll: () => false });
    const strip = h('div.xilofon-seq'), desc = h('p.muted.small');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (run.running ? run.stop() : start()) }, 'Pornește');
    const run = runner({
      spb: 2, loop: true, bpm: () => bpm, click: () => click, sound: () => sound,
      onNote(ev, sd) {
        bars.flash(ev.m, ev.hand, Math.max(120, sd * 850)); bars.scrollTo(ev.m);
        [...strip.children].forEach((c, i) => c.classList.toggle('cur', i === ev.i));
      },
      onStop() { btn.textContent = 'Pornește'; [...strip.children].forEach((c) => c.classList.remove('cur')); },
    });
    function load() {
      run.stop();
      data = toEvents(ex.notes, ex.hands, lead);
      desc.textContent = ex.desc;
      strip.replaceChildren(...data.events.map((ev) => h('div.xilofon-step.' + (ev.hand === 'D' ? 'd' : 's'), h('b', ev.hand), ro(ev.m, ex.flat))));
      bars.clear(); data.events.forEach((ev) => bars.light(ev.m, 'mark')); bars.scrollTo(data.events[0].m, true);
    }
    function start() { data = toEvents(ex.notes, ex.hands, lead); run.start(data.events, data.total); btn.textContent = 'Oprește'; }
    const tempo = slider('Tempo', 40, 180, bpm, (v) => v + ' BPM', (v) => { bpm = v; run.setBpm(v); });
    const sel = list.length > 1 ? h('label.field', 'Exercițiu', h('select', { onchange: (e) => { ex = list[e.target.selectedIndex]; load(); } }, list.map((e) => h('option', e.name)))) : h('h3', ex.name);
    root.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, sel, opt.picker ? instPicker(() => bars.setInst()) : null),
      desc, strip, bars.el,
      h('div.row', btn, tempo),
      h('div.row',
        check('Clic de metronom', click, (v) => { click = v; run.setClick(v); }),
        check('Aud notele', sound, (v) => { sound = v; }),
        check('Începe cu stânga', false, (v) => { lead = v ? 'S' : null; const was = run.running; load(); if (was) start(); })),
      h('p.xilofon-hint', { html: 'Lama luminată arată mâna: ' + handSpan('D') + ' = dreapta (auriu), ' + handSpan('S') + ' = stânga (verde). Notele sunt optimi: două pe bătaie. Cântă odată cu lumina, pe lame' + (opt.keys ? ' sau de la taste.' : '.') })));
    load();
    requestAnimationFrame(() => bars.scrollTo(data.events[0].m, true));
  }

  /* ------------------------------------------------------------------ piese */
  const PIECES = [
    { id: 'ioane', name: 'Frate Ioane (Frère Jacques)', by: 'cântec tradițional francez', bpm: 100, flat: true,
      notes: 'F4:2 G4:2 A4:2 F4:2 F4:2 G4:2 A4:2 F4:2 A4:2 A#4:2 C5:4 A4:2 A#4:2 C5:4 C5 D5 C5 A#4 A4:2 F4:2 C5 D5 C5 A#4 A4:2 F4:2 F4:2 C4:2 F4:4 F4:2 C4:2 F4:4',
      tip: 'În Fa major, cu Si♭ pe rândul de sus. Notele lungi (două bătăi) se cântă cu tremolo la xilofon și marimba.' },
    { id: 'oda', name: 'Oda bucuriei', by: 'Ludwig van Beethoven, Simfonia a IX-a (1824)', bpm: 96,
      notes: 'E4:2 E4:2 F4:2 G4:2 G4:2 F4:2 E4:2 D4:2 C4:2 C4:2 D4:2 E4:2 E4:3 D4:1 D4:4 E4:2 E4:2 F4:2 G4:2 G4:2 F4:2 E4:2 D4:2 C4:2 C4:2 D4:2 E4:2 D4:3 C4:1 C4:4',
      tip: 'Numai lame naturale, între Do și Sol. Mers treptat: mâinile alternează D S fără excepție.' },
    { id: 'cancan', name: 'Can-Can (Galop infernal)', by: 'Jacques Offenbach, „Orfeu în infern” (1858)', bpm: 132,
      notes: 'C4:4 D4:2 F4:2 E4:2 D4:2 G4:4 G4:4 G4:2 A4:2 E4:2 F4:2 D4:4 D4:4 D4:2 F4:2 E4:2 D4:2 C4:2 C5:2 B4:2 A4:2 G4:2 F4:2 E4:2 D4:2 C4:4',
      tip: 'Piesă clasică de xilofon. Începe rar; saltul de octavă Do–Do se ia cu mâna dreaptă.' },
  ];

  function pieceWidget(root, pieces, opt = {}) {
    let piece = pieces[0], data = null, mode = 'idle', idx = 0, errs = 0, bpm = piece.bpm, click = false;
    const bars = makeBars({
      lo: 'C4', hi: 'C6', sz: 0.86, keys: !!opt.keys, roll: () => mode !== 'follow',
      onHit(m, info) {
        if (mode !== 'follow' || info.roll) return undefined;
        const ev = data.events[idx];
        if (m !== ev.m) { errs++; status(); return 'wrong'; }
        idx++; target(); return ev.hand;
      },
    });
    const strip = h('div.xilofon-seq'), msg = h('p.small', { 'aria-live': 'polite' }), tip = h('p.muted.small'), by = h('span.muted.small');
    const bPlay = h('button.btn.primary', { type: 'button', onclick: () => (run.running ? stop() : play()) }, 'Ascultă');
    const bFollow = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => (mode === 'follow' ? stop() : follow()) }, 'Urmează lumina');
    const cur = (i) => [...strip.children].forEach((c, k) => { c.classList.toggle('cur', k === i); c.classList.toggle('done', mode === 'follow' && k < i); });
    const run = runner({
      spb: 2, loop: false, bpm: () => bpm, click: () => click, sound: () => true,
      onNote(ev, sd) { bars.flash(ev.m, ev.hand, Math.max(140, ev.len * sd * 800)); bars.scrollTo(ev.m); cur(ev.i); },
      onStop() { bPlay.textContent = 'Ascultă'; if (mode === 'play') { mode = 'idle'; cur(-1); msg.textContent = 'Gata. Ascult-o din nou sau încearcă «Urmează lumina».'; } },
    });
    function status() { if (mode === 'follow') msg.textContent = 'Nota ' + Math.min(idx + 1, data.events.length) + ' din ' + data.events.length + ' · greșeli: ' + errs; }
    function target() {
      bars.clear('target');
      if (idx >= data.events.length) {
        mode = 'idle'; bFollow.setAttribute('aria-pressed', 'false'); cur(-1);
        msg.innerHTML = '<b class="good" style="color:#5fc391">Bravo, ai cântat toată piesa!</b> Greșeli: ' + errs + '. ' + (errs ? 'Mai încearcă o dată pentru zero greșeli.' : 'Acum cântă împreună cu redarea, în tempo.');
        const best = store.get('piesa.' + piece.id, null); if (best == null || errs < best) store.set('piesa.' + piece.id, errs);
        return;
      }
      const ev = data.events[idx]; bars.light(ev.m, 'target'); bars.scrollTo(ev.m); cur(idx); status();
    }
    function stop() { run.stop(); mode = 'idle'; bars.clear(); cur(-1); bFollow.setAttribute('aria-pressed', 'false'); bPlay.textContent = 'Ascultă'; msg.textContent = 'Oprit.'; }
    function play() { stop(); mode = 'play'; bPlay.textContent = 'Oprește'; msg.textContent = 'Redare… urmărește mâinile pe lame.'; run.start(data.events, data.total); }
    function follow() { stop(); mode = 'follow'; idx = 0; errs = 0; bFollow.setAttribute('aria-pressed', 'true'); target(); }
    function load() {
      run.stop(); mode = 'idle'; bpm = piece.bpm;
      data = toEvents(piece.notes, 'DS', null, 4);
      by.textContent = piece.by; tip.textContent = piece.tip;
      strip.replaceChildren(...data.events.map((ev) => h('div.xilofon-step.' + (ev.hand === 'D' ? 'd' : 's') + (ev.len >= 4 ? '.long' : ''), h('b', ev.hand), ro(ev.m, piece.flat) + (ev.len >= 4 ? ' —' : ''))));
      bars.clear(); bars.scrollTo(data.events[0].m, true);
      tempoBox.replaceChildren(slider('Tempo', 50, 180, bpm, (v) => v + ' BPM', (v) => { bpm = v; run.setBpm(v); }));
      const best = store.get('piesa.' + piece.id, null);
      msg.textContent = best == null ? 'Ascultă întâi piesa, apoi apasă «Urmează lumina» și lovește lama care se aprinde.' : 'Cel mai bun rezultat al tău la această piesă: ' + best + ' greșeli.';
    }
    const tempoBox = h('div');
    const sel = pieces.length > 1 ? h('label.field', 'Piesă', h('select', { onchange: (e) => { piece = pieces[e.target.selectedIndex]; load(); } }, pieces.map((p) => h('option', p.name)))) : h('h3', piece.name);
    root.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, h('div.col', { style: { gap: '4px' } }, sel, by), instPicker(() => bars.setInst())),
      tip, h('div.row', bPlay, bFollow, tempoBox, check('Metronom', click, (v) => { click = v; run.setClick(v); })),
      msg, bars.el, strip,
      h('p.xilofon-hint', { html: 'Sub fiecare notă e mâna recomandată: ' + handSpan('D') + ' dreapta, ' + handSpan('S') + ' stânga. Liniuța (—) înseamnă notă lungă de două bătăi.' })));
    load();
  }

  /* ------------------------------------------------------------------ portativ */
  const CLEF = 'M34 66c-4 2-9-1-9-6 0-5 5-9 10-7 6 2 8 9 5 14-4 6-13 7-18 1-6-7-2-16 5-23 7-7 11-15 7-24-6 4-8 11-7 19l7 43c1 7-5 11-10 7';
  function staffSVG(m, flat) {
    let s = '<svg viewBox="0 0 200 125" class="xilofon-staff" role="img" aria-label="Portativ în cheia Sol' + (m != null ? ' cu o notă' : '') + '" fill="none" stroke="currentColor">';
    for (let i = 0; i < 5; i++) s += '<line x1="8" x2="192" y1="' + (45 + i * 10) + '" y2="' + (45 + i * 10) + '" stroke-width="1.2"/>';
    s += '<g transform="translate(0,5)"><path d="' + CLEF + '" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="101" r="3" fill="currentColor" stroke="none"/></g>';
    if (m != null) {
      const pc = m % 12, useFlat = flat && ACC[pc];
      const di = (octave(m) - 4) * 7 + LETTER[pc] + (useFlat ? 1 : 0), y = 95 - 5 * di, x = 125;
      for (let d = 0; d >= di; d -= 2) s += '<line x1="' + (x - 13) + '" x2="' + (x + 13) + '" y1="' + (95 - 5 * d) + '" y2="' + (95 - 5 * d) + '" stroke-width="1.4"/>';
      for (let d = 12; d <= di; d += 2) s += '<line x1="' + (x - 13) + '" x2="' + (x + 13) + '" y1="' + (95 - 5 * d) + '" y2="' + (95 - 5 * d) + '" stroke-width="1.4"/>';
      if (ACC[pc]) s += '<text x="' + (x - 25) + '" y="' + (y + 6) + '" font-size="18" fill="currentColor" stroke="none" font-family="serif">' + (useFlat ? '♭' : '♯') + '</text>';
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="6.6" ry="4.7" transform="rotate(-20 ' + x + ' ' + y + ')" fill="currentColor" stroke="none"/>';
      s += di < 6 ? '<line x1="' + (x + 6) + '" x2="' + (x + 6) + '" y1="' + (y - 1) + '" y2="' + (y - 32) + '" stroke-width="1.6"/>' : '<line x1="' + (x - 6) + '" x2="' + (x - 6) + '" y1="' + (y + 1) + '" y2="' + (y + 32) + '" stroke-width="1.6"/>';
    }
    return s + '</svg>';
  }

  /* ------------------------------------------------------------------ demo-uri pentru lecții */
  function demoFamily(el) {
    const bars = makeBars({ lo: 'C4', hi: 'C6', sz: 0.86, roll: () => true });
    const info = h('p.muted.small');
    const phrase = () => { const t = A.now() + 0.05; ['C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4'].forEach((n, i) => strike(M.midi(n), { when: t + i * 0.28, pedal: true, len: 0.3 })); if (state.inst === 'vibrafon') setTimeout(() => !state.pedal && voices.forEach((v) => v.damp(0, 0.2)), 3600); };
    const sync = () => { bars.setInst(); info.textContent = INST[state.inst].info; };
    el.append(h('div.stage', h('h3', 'Aceeași frază, patru instrumente'),
      instPicker(() => { sync(); phrase(); }),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: phrase }, 'Ascultă fraza Do–Mi–Sol–Do')),
      info, bars.el, h('p.xilofon-hint', 'Lamele arată la fel la toate patru, dar fraza sună în registre diferite: xilofonul cu o octavă mai sus decât marimba și vibrafonul, glockenspielul cu două.')));
    sync();
  }

  function demoPosture(el) {
    const svg = h('div'), fb = h('p', { 'aria-live': 'polite' });
    function draw(v) { // v = cm, înălțimea lamelor față de podea, pentru un om cu cotul la ~105 cm
      const y = (cm) => 230 - cm * 1.25, elbow = 105, by = y(v), ey = y(elbow);
      const hx = 150, hy = by - 4, ex = 96;
      svg.innerHTML = '<svg viewBox="0 0 320 240" class="xilofon-svg" role="img" aria-label="Schemă laterală: cântăreț în fața instrumentului" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
        '<line x1="20" x2="300" y1="230" y2="230" stroke-width="1.5" opacity=".5"/>' +
        '<circle cx="90" cy="' + (y(165)) + '" r="13"/>' +
        '<path d="M90 ' + (y(165) + 13) + ' L90 ' + y(88) + ' M90 ' + y(88) + ' L80 230 M90 ' + y(88) + ' L100 230"/>' +
        '<path d="M90 ' + y(142) + ' L' + ex + ' ' + ey + ' L' + hx + ' ' + hy + '" stroke="var(--brass)"/>' +
        '<line x1="' + hx + '" y1="' + hy + '" x2="205" y2="' + (by - 9) + '" stroke-width="2"/><circle cx="208" cy="' + (by - 9) + '" r="5" fill="var(--brass)" stroke="none"/>' +
        '<rect x="160" y="' + by + '" width="110" height="7" rx="2" fill="currentColor" stroke="none"/>' +
        '<path d="M170 ' + (by + 7) + ' L166 230 M260 ' + (by + 7) + ' L264 230" stroke-width="2"/>' +
        '<text x="215" y="' + (by - 22) + '" font-size="12" fill="currentColor" stroke="none" text-anchor="middle" font-family="sans-serif">lame: ' + v + ' cm</text></svg>';
      const d = elbow - v;
      fb.innerHTML = d < 6 ? '<b class="bad">Prea sus.</b> Ridici umerii și încheieturile se blochează; baghetele lovesc pieziș.'
        : d > 24 ? '<b class="bad">Prea jos.</b> Te apleci din spate și obosești repede; loviturile devin grele.'
          : '<b class="good">Bine.</b> Lamele sunt cu 10–20 cm sub cot: brațele atârnă relaxat, iar antebrațele coboară ușor spre instrument.';
    }
    el.append(h('div.card', h('h3', 'Potrivește înălțimea'), h('p.muted.small', 'Mută cursorul până când antebrațul (auriu) coboară ușor spre lame. Persoana din desen are cotul la 105 cm.'),
      svg, slider('Înălțimea lamelor', 70, 110, 92, (v) => v + ' cm', draw), fb));
    draw(92);
  }

  function demoGrip(el) {
    const bars = makeBars({ lo: 'C4', hi: 'C5', sz: 0.8, roll: () => false });
    const svg = '<svg viewBox="0 0 420 120" class="xilofon-svg" role="img" aria-label="Baghetă cu punctul de pivot la o treime de capăt" fill="none" stroke="currentColor">' +
      '<line x1="30" y1="62" x2="360" y2="62" stroke-width="5" stroke-linecap="round"/><circle cx="372" cy="62" r="17" fill="var(--brass)" stroke="none"/>' +
      '<circle cx="140" cy="62" r="9" stroke="var(--brass)" stroke-width="3"/><path d="M140 40 v-14 M140 84 v14" stroke-width="2"/>' +
      '<g font-size="12" fill="currentColor" stroke="none" font-family="sans-serif"><text x="140" y="20" text-anchor="middle">degetul mare (deasupra/lateral)</text><text x="140" y="112" text-anchor="middle">prima falangă a arătătorului = pivot</text>' +
      '<text x="372" y="20" text-anchor="middle">cap</text><text x="50" y="50" text-anchor="middle">capăt</text></g>' +
      '<path d="M30 76 h110" stroke-width="1.5" stroke-dasharray="4 4"/><text x="85" y="92" font-size="11" fill="currentColor" stroke="none" text-anchor="middle" font-family="sans-serif">≈ o treime</text></svg>';
    el.append(h('div.card', h('h3', 'Unde ții bagheta'), h('div', { html: svg }),
      h('p.muted.small', 'Celelalte trei degete înconjoară coada lejer, fără să strângă: ele doar însoțesc mișcarea.')),
    h('div.stage', h('h3', 'Baghete moi, medii, tari'),
      h('p.muted.small', 'Capul baghetei schimbă timbrul: cu cât e mai tare, cu atât se aud mai mult parțialele acute și atacul.'),
      seg([[0.15, 'Moi (lână, cauciuc moale)'], [0.6, 'Medii'], [1, 'Tari (plastic, lemn)']], state.hard, (v) => { state.hard = v; }),
      instPicker(() => bars.setInst()), bars.el));
    S.onLeave(() => { state.hard = 0.6; });
  }

  function demoStroke(el) {
    const zone = h('div.xilofon-zone', { role: 'button', 'aria-label': 'Lamă mare: apasă în diferite locuri' });
    const dot = h('span.dot'); const fb = h('p', { 'aria-live': 'polite' }, 'Apasă pe lamă în mai multe locuri și ascultă diferența.');
    [22.4, 77.6].forEach((p) => zone.append(h('span.n', { style: { left: p + '%' } }), h('span.hole', { style: { left: p + '%' } })));
    [[22.4, 'nod'], [50, 'centru'], [77.6, 'nod'], [5, 'margine'], [95, 'margine']].forEach(([p, t]) => zone.append(h('span.t', { style: { left: clamp(p, 9, 91) + '%' } }, t)));
    zone.append(dot);
    let tm = 0;
    zone.addEventListener('pointerdown', (e) => {
      const r = zone.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      const dn = Math.min(Math.abs(x - 0.224), Math.abs(x - 0.776));
      const pos = dn < 0.055 ? 'node' : (x < 0.1 || x > 0.9) ? 'edge' : 'center';
      strike(M.midi('C4'), { pos, inst: 'xilofon', gain: 0.55 });
      dot.style.left = x * 100 + '%'; dot.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => dot.classList.remove('on'), 120);
      fb.innerHTML = pos === 'node' ? '<b style="color:#ef7d70">Pe nod: sunet mort.</b> Aici lama stă pe șnur și nu vibrează – se aude mai mult lovitura decât nota.'
        : pos === 'edge' ? '<b style="color:#e0a443">La margine: sună, dar mai subțire.</b> Capătul lamei vibrează liber; e locul obișnuit pentru lamele de pe rândul de sus.'
          : (Math.abs(x - 0.5) < 0.12 ? '<b style="color:#5fc391">În centru: sunetul cel mai plin.</b> Aici vibrația e cea mai amplă.' : '<b style="color:#5fc391">Aproape de centru: sunet bun.</b> Cu cât te apropii de nod, cu atât nota se stinge.');
    });
    S.onLeave(() => clearTimeout(tm));
    const mode = '<svg viewBox="0 0 400 46" style="width:100%;display:block" preserveAspectRatio="none" role="img" aria-label="Forma de vibrație a lamei: nodurile rămân pe loc" fill="none"><path d="M0 8 Q 45 18 89.6 23 Q 200 60 310.4 23 Q 355 18 400 8" stroke="#e0a443" stroke-width="2"/><path d="M0 38 Q 45 28 89.6 23 Q 200 -14 310.4 23 Q 355 28 400 38" stroke="#e0a443" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/><circle cx="89.6" cy="23" r="4" fill="#fff"/><circle cx="310.4" cy="23" r="4" fill="#fff"/></svg>';
    el.append(h('div.stage', h('h3', 'Unde lovești lama'),
      h('p.muted.small', 'Linia aurie arată cum se îndoaie lama când vibrează. Cele două puncte albe (nodurile, la 22% de capete) nu se mișcă: pe acolo trece șnurul.'),
      h('div', { html: mode }), zone, fb));
  }

  function demoLayout(el) {
    const bars = makeBars({ lo: 'C4', hi: 'C6', sz: 0.86, labels: 'none', roll: () => false });
    const fb = h('p.muted.small', 'Lamele nu au nume scrise. Alege ce vrei să vezi, apoi lovește lamele ca să verifici.');
    const show = (fn, text, lab) => { bars.clear(); bars.setLabels(lab || 'none'); for (let m = bars.lo; m <= bars.hi; m++) if (fn(m)) bars.light(m, 'mark'); fb.textContent = text; };
    el.append(h('div.stage', h('h3', 'Harta lamelor'),
      h('div.xilofon-opts',
        h('button.btn', { type: 'button', onclick: () => show((m) => [1, 3].includes(m % 12), 'Grupele de două lame de pe rândul de sus: Do♯ și Re♯.') }, 'Grupele de 2'),
        h('button.btn', { type: 'button', onclick: () => show((m) => [6, 8, 10].includes(m % 12), 'Grupele de trei lame de pe rândul de sus: Fa♯, Sol♯, La♯.') }, 'Grupele de 3'),
        h('button.btn', { type: 'button', onclick: () => show((m) => m % 12 === 0, 'Do este lama de jos aflată imediat în stânga unui grup de două.', 'c') }, 'Toți Do'),
        h('button.btn', { type: 'button', onclick: () => show((m) => m % 12 === 5, 'Fa este lama de jos aflată imediat în stânga unui grup de trei.') }, 'Toți Fa'),
        h('button.btn', { type: 'button', onclick: () => show(() => false, 'Toate numele: jos naturalele Do Re Mi Fa Sol La Si, sus alterațiile (fiecare are două nume, ex. Do♯ = Re♭).', 'all') }, 'Arată numele')),
      fb, bars.el));
  }

  function demoRoll(el) {
    const bars = makeBars({ lo: 'C4', hi: 'C6', sz: 0.86, roll: () => true });
    const single = () => strike(M.midi('G4'), { len: 2 });
    const roll = () => { const t = A.now() + 0.05, step = state.rollMs / 1000; for (let k = 0; k * step < 2; k++) { strike(M.midi('G4'), { when: t + k * step, gain: k ? 0.36 : 0.5 }); const hd = k % 2 ? 'S' : 'D'; setTimeout(() => bars.flash(M.midi('G4'), hd, 70), 50 + k * state.rollMs); } };
    el.append(h('div.stage', h('h3', 'Notă lungă: o lovitură sau tremolo?'),
      instPicker(() => bars.setInst()),
      h('div.row', h('button.btn', { type: 'button', onclick: single }, 'O singură lovitură'), h('button.btn.primary', { type: 'button', onclick: roll }, 'Tremolo de 2 secunde')),
      slider('Viteza tremoloului', 7, 16, Math.round(1000 / state.rollMs), (v) => v + ' lovituri/s', (v) => { state.rollMs = Math.round(1000 / v); }),
      bars.el, h('p.xilofon-hint', 'Ține apăsată o lamă (sau o tastă) ca să faci tremolo: mâinile alternează D S foarte repede. Încearcă Do de jos cu 8–9 lovituri/s și Do de sus cu 13–14.')));
    S.onLeave(() => { state.rollMs = 82; });
  }

  function demoReading(el) {
    const box = h('div.xilofon-staffbox', { html: staffSVG(M.midi('G4')) });
    const fb = h('p', { html: '<b>Sol</b> – pe linia a doua, în jurul căreia se încolăcește cheia Sol.' });
    const POS = { 0: 'pe o linie suplimentară, sub portativ', 1: 'sub prima linie', 2: 'pe linia 1', 3: 'în spațiul 1', 4: 'pe linia 2', 5: 'în spațiul 2', 6: 'pe linia 3', 7: 'în spațiul 3', 8: 'pe linia 4', 9: 'în spațiul 4', 10: 'pe linia 5', 11: 'deasupra liniei 5', 12: 'pe prima linie suplimentară de sus', 13: 'deasupra primei linii suplimentare', 14: 'pe a doua linie suplimentară de sus' };
    const bars = makeBars({
      lo: 'C4', hi: 'C6', sz: 0.86, roll: () => false,
      onHit(m) {
        box.innerHTML = staffSVG(m);
        const di = (octave(m) - 4) * 7 + LETTER[m % 12];
        fb.innerHTML = '<b>' + ro(m) + '</b> (' + M.name(m) + ') – ' + POS[di] + (isAcc(m) ? ', cu diez. Aceeași lamă se poate scrie și ca ' + ro(m, true) + ', pe poziția următoare, cu bemol.' : '.');
      },
    });
    el.append(h('div.stage', h('h3', 'De la lamă la portativ'), h('div.row', { style: { alignItems: 'center' } }, box, h('div.col', { style: { flex: '1 1 180px' } }, fb)), bars.el,
      h('p.xilofon-hint', 'Lovește orice lamă și vezi unde se scrie nota. Do4 (Do central) stă pe o linie suplimentară sub portativ.')));
  }

  function demoFour(el) {
    const CH = [['Do major', ['C4', 'G4', 'C5', 'E5']], ['Fa major', ['C4', 'A4', 'C5', 'F5']], ['Sol major', ['D4', 'G4', 'B4', 'G5']], ['La minor', ['C4', 'A4', 'C5', 'E5']]];
    let ch = CH[0]; const timers = [];
    const bars = makeBars({ lo: 'C4', hi: 'C6', sz: 0.86, roll: () => true });
    const show = () => { bars.clear(); ch[1].forEach((n, i) => bars.light(M.midi(n), i < 2 ? 'lit-s' : 'lit-d', String(i + 1))); bars.scrollTo(M.midi('C5'), true); };
    const play = (order, gapS) => { const t = A.now() + 0.05; order.forEach((k, i) => { const m = M.midi(ch[1][k]); strike(m, { when: t + i * gapS, pedal: true, len: 1.2 }); timers.push(setTimeout(() => { const e = bars.frame.querySelector('[data-m="' + m + '"]'); if (e) { e.classList.add('hit'); timers.push(setTimeout(() => e.classList.remove('hit'), 160)); } }, 50 + i * gapS * 1000)); }); };
    S.onLeave(() => timers.forEach(clearTimeout));
    el.append(h('div.stage', h('h3', 'Patru baghete, patru lame'),
      h('p.muted.small', { html: 'Baghetele se numerotează de la stânga la dreapta: ' + handSpan('S').replace('>S<', '>1 2<') + ' în mâna stângă, ' + handSpan('D').replace('>D<', '>3 4<') + ' în mâna dreaptă.' }),
      seg(CH.map((c) => [c[0], c[0]]), ch[0], (id) => { ch = CH.find((c) => c[0] === id); show(); play([0, 1, 2, 3], 0); }),
      h('div.xilofon-opts',
        h('button.btn.primary', { type: 'button', onclick: () => play([0, 1, 2, 3], 0) }, 'Acord (toate odată)'),
        h('button.btn', { type: 'button', onclick: () => play([0, 1, 2, 3], 0.22) }, 'Arpegiat 1-2-3-4'),
        h('button.btn', { type: 'button', onclick: () => play([0, 2, 1, 3, 0, 2, 1, 3], 0.2) }, 'Alternat 1-3-2-4')),
      instPicker(() => bars.setInst()), bars.el,
      h('p.xilofon-hint', 'Marimba și vibrafonul sunt instrumentele pe care se cântă cel mai des cu patru baghete – alege-le mai sus ca să auzi acordurile cum trebuie.')));
    show();
  }

  /* ------------------------------------------------------------------ lecții */
  const lessons = [
    { id: 'familia', title: 'Familia instrumentelor cu lame', level: 1, minutes: 6, demo: demoFamily, html: `
<p>Xilofonul face parte din <b>percuția melodică</b> (idiofoane cu lame): șiruri de lame acordate, așezate ca o claviatură de pian și lovite cu <b>baghete</b> (ciocănele). Sub fiecare lamă stă de obicei un tub rezonator care amplifică sunetul.</p>
<table><thead><tr><th>Instrument</th><th>Lame</th><th>Sunet</th><th>Cum sună față de notă</th></tr></thead><tbody>
<tr><td><b>Xilofon</b></td><td>lemn de palisandru</td><td>scurt, sec, pătrunzător</td><td>o octavă mai sus</td></tr>
<tr><td><b>Marimba</b></td><td>palisandru, late și subțiri</td><td>cald, rotund, grav</td><td>cum e scris</td></tr>
<tr><td><b>Vibrafon</b></td><td>aliaj de aluminiu</td><td>lung, cu tremolo de motor; are pedală</td><td>cum e scris</td></tr>
<tr><td><b>Glockenspiel</b></td><td>oțel</td><td>foarte acut, strălucitor</td><td>două octave mai sus</td></tr></tbody></table>
<p>Diferența de timbru vine din <b>parțiale</b>. Lama de xilofon e șlefuită pe dedesubt astfel încât a doua ei parțială să sune la duodecimă (de 3 ori frecvența fundamentalei); la marimba și vibrafon ea e acordată la două octave (de 4 ori). Lamele de glockenspiel sunt bare simple, cu parțiale nearmonice (≈2,76× și 5,4×) – de aici sunetul de clopoțel.</p>
<p class="note">Tot ce înveți aici – priză, lovitură, orientare pe lame, game – se aplică la toate patru. Alege instrumentul și ascultă aceeași frază.</p>` },
    { id: 'pozitie', title: 'Poziția și înălțimea instrumentului', level: 1, minutes: 4, demo: demoPosture, html: `
<p>La instrumentele cu lame se cântă <b>în picioare</b>. Poziția corectă te lasă să ajungi la toate lamele fără efort.</p>
<ul>
<li><b>Înălțime:</b> lamele stau cam la nivelul șoldului, cu 10–20 cm sub cot. Cu brațele relaxate pe lângă corp și coatele ușor îndoite, antebrațele coboară puțin spre instrument.</li>
<li><b>Distanță:</b> stai la o palmă de rama instrumentului, cu fața spre mijlocul zonei în care cânți. Capetele baghetelor cad firesc pe centrul lamelor de jos.</li>
<li><b>Picioare:</b> depărtate la lățimea umerilor, greutatea egal pe amândouă. Când urci spre acut (dreapta) sau cobori spre grav (stânga), <b>te muți cu pași laterali</b>, nu te întinzi din talie.</li>
<li><b>Umeri și coate:</b> umerii lăsați, coatele puțin depărtate de corp. Mișcarea vine din încheietura mâinii, nu din braț.</li>
<li><b>Pupitrul:</b> la mijlocul instrumentului, cât mai jos, ca să vezi cu aceeași privire și notele, și lamele.</li></ul>
<p class="note">Notele grave sunt în stânga (lame lungi și late), cele acute în dreapta (lame scurte și înguste).</p>` },
    { id: 'priza', title: 'Priza baghetelor', level: 1, minutes: 6, demo: demoGrip, html: `
<p>Bagheta nu se strânge în pumn. Ea se sprijină într-un <b>punct de pivot</b> și oscilează liber în jurul lui.</p>
<ol>
<li>Lasă mâna să atârne relaxat, apoi întoarce <b>palma în jos</b>.</li>
<li>Așază bagheta între <b>pernuța degetului mare</b> și <b>prima falangă a arătătorului</b>, cam la o treime de capătul cozii. Acesta este pivotul.</li>
<li>Celelalte trei degete se închid ușor în jurul cozii, fără presiune. Capătul baghetei iese puțin din palmă, în dreptul încheieturii.</li>
<li>Degetul mare stă pe lateralul cozii, orientat spre cap, nu deasupra ei și nu ridicat în aer.</li>
<li>Ține ambele baghete la fel. Privite de sus, ele formează un <b>„V” deschis</b> (aproximativ un unghi drept), cu capetele aproape unul de altul.</li></ol>
<p><b>Greșeli frecvente:</b> arătătorul întins de-a lungul cozii (blochează ricoșeul), priză prea aproape de cap (sunet mic) sau chiar la capăt (fără control), mână încleștată.</p>
<p>Alegerea baghetelor: <b>tari</b> (plastic, lemn, cauciuc dur) pentru xilofon și glockenspiel; <b>înfășurate în fir</b> (lână, șnur) pentru marimba și vibrafon. Nu folosi baghete tari pe lame de marimba – le pot crăpa.</p>` },
    { id: 'lovitura', title: 'Lovitura de bază și locul de lovire', level: 1, minutes: 7, demo: demoStroke, html: `
<p>Lovitura de bază este un <b>ricoșeu</b>: bagheta cade, atinge lama o clipă și se întoarce singură de unde a plecat.</p>
<ol>
<li>Pornește cu capul baghetei la 10–15 cm deasupra lamei.</li>
<li>Coboară din <b>încheietură</b>, ca și cum ai bate la ușă cu palma în jos.</li>
<li>În clipa atingerii, lasă bagheta să <b>sară</b>. Nu o apăsa în lamă: dacă rămâne pe lemn, îi oprește vibrația și sunetul iese înfundat.</li>
<li>Bagheta se întoarce la înălțimea de plecare, pregătită pentru lovitura următoare.</li></ol>
<p><b>Unde lovești?</b> O lamă liberă vibrează cel mai mult la mijloc și la capete și deloc în două puncte numite <b>noduri</b>, aflate la aproximativ 22% din lungime de fiecare capăt – acolo trece șnurul care o susține.</p>
<ul><li><b>În centru</b> (sau foarte puțin lângă centru): sunetul cel mai plin. Locul obișnuit pentru lamele naturale.</li>
<li><b>La margine</b>, la capătul dinspre tine: sunet bun, ceva mai subțire. Așa se lovesc de obicei lamele de pe rândul de sus, ca mâna să nu facă drum lung.</li>
<li><b>Pe nod</b> (deasupra șnurului): sunet mort. De evitat.</li></ul>
<p class="note">Intensitatea se reglează din <b>înălțimea</b> de la care cade bagheta, nu din forță: de jos pentru piano, de sus pentru forte.</p>` },
    { id: 'alternare', title: 'Alternarea mâinilor: D S D S', level: 1, minutes: 6, demo: (el) => stickingPlayer(el, ['alt1', 'alt2', 'alt4']), html: `
<p>Regula de bază la lame: <b>mâinile alternează</b>. Scriem <b>D</b> pentru dreapta și <b>S</b> pentru stânga; ordinea mâinilor se numește <i>sticking</i>.</p>
<ul><li>Cele două baghete lovesc din aceeași înălțime și trebuie să sune <b>identic</b>. Ascultă: dacă una e mai tare, coboar-o.</li>
<li>Când dreapta lovește, stânga e deja sus, pregătită. Nu aștepta să termine o mână ca s-o ridici pe cealaltă.</li>
<li>Pe aceeași lamă, baghetele lovesc una lângă alta (una puțin mai sus pe lamă, cealaltă puțin mai jos), ca să nu se ciocnească.</li>
<li>Exersează și pornind cu stânga: în piese vei avea nevoie de ambele variante.</li></ul>
<p>Pornește exercițiul și cântă odată cu lumina, mai întâi rar (60–70 BPM). Numără cu voce tare: „unu-și-doi-și…”.</p>` },
    { id: 'orientare', title: 'Orientarea pe lame', level: 1, minutes: 6, demo: demoLayout, html: `
<p>Lamele sunt așezate exact ca tastele pianului, pe două rânduri:</p>
<ul><li><b>Rândul de jos</b> (dinspre tine): notele naturale Do Re Mi Fa Sol La Si – „clapele albe”.</li>
<li><b>Rândul de sus</b>: notele alterate (diezi și bemoli), grupate câte <b>două</b> și câte <b>trei</b> – „clapele negre”.</li></ul>
<p>Grupele de pe rândul de sus sunt reperele tale:</p>
<ul><li><b>Do</b> este lama de jos din stânga oricărui grup de două.</li>
<li><b>Fa</b> este lama de jos din stânga oricărui grup de trei.</li>
<li>De la un Do la următorul sunt 8 lame naturale: o <b>octavă</b>.</li></ul>
<p>Pe multe instrumente numele notelor nu sunt scrise pe lame (sau sunt scrise cu litere: C D E F G A B = Do Re Mi Fa Sol La Si). De aceea te orientezi după grupe și, cu timpul, după <b>vederea periferică</b>: ochii stau pe note, iar lamele se văd „cu coada ochiului”.</p>` },
    { id: 'gama-do', title: 'Gama Do major cu sticking alternat', level: 1, minutes: 8, demo: (el) => stickingPlayer(el, ['do', 'do2', 'tert']), html: `
<p>Gama Do major folosește numai lamele de jos: <b>Do Re Mi Fa Sol La Si Do</b>. E primul traseu pe care mâinile îl învață pe de rost.</p>
<table><tbody><tr><th>Nota</th><td>Do</td><td>Re</td><td>Mi</td><td>Fa</td><td>Sol</td><td>La</td><td>Si</td><td>Do</td></tr>
<tr><th>Mâna</th><td>D</td><td>S</td><td>D</td><td>S</td><td>D</td><td>S</td><td>D</td><td>S</td></tr></tbody></table>
<ul><li>La urcare pornești de obicei cu <b>dreapta</b>; la coborâre, mâna care urmează la rând. Stickingul rămâne strict alternat.</li>
<li>Mâinile merg una după alta ca doi pași: nu se încrucișează niciodată.</li>
<li>Lovește toate lamele în același loc (centru) și la aceeași intensitate.</li>
<li>Pe măsură ce urci, lamele se îngustează: pașii mâinilor se micșorează puțin.</li></ul>
<p class="note">Exersează 5 minute pe zi: o octavă la 70 BPM, apoi două octave, apoi terțele frânte. Mărește tempoul cu câte 4–6 BPM doar când iese curat de trei ori la rând.</p>` },
    { id: 'duble', title: 'Lovituri duble și paradiddle', level: 2, minutes: 7, demo: (el) => stickingPlayer(el, ['dub', 'para', 'alt4']), html: `
<p>Uneori alternarea strictă încurcă: mâinile s-ar încrucișa sau ar trebui să facă un salt mare. Atunci aceeași mână lovește <b>de două ori la rând</b> – o lovitură dublă (<b>D D</b> sau <b>S S</b>).</p>
<ul><li>Ambele lovituri ale dublei vin din încheietură și au aceeași înălțime. La lame, dubla <b>nu</b> e un ricoșeu lăsat să cadă singur, ca la toba mică: lamele nu aruncă bagheta înapoi la fel de tare, deci a doua lovitură o faci tu.</li>
<li>Folosește dubla când: o notă se repetă, melodia își schimbă direcția, sau urmează un salt pe care cealaltă mână îl pregătește deja.</li></ul>
<p><b>Paradiddle</b> este formula care amestecă simple și duble: <b>D S D D &nbsp; S D S S</b>. După fiecare grup de patru, mâna care conduce se schimbă.</p>
<p class="note">Regulă practică de sticking: alternează cât poți; pune o dublă acolo unde te scapă de o încrucișare. Scrie-ți D și S cu creionul deasupra notelor.</p>` },
    { id: 'tremolo', title: 'Tremolo (roll) pentru note lungi', level: 2, minutes: 8, demo: demoRoll, html: `
<p>O lamă de lemn sună foarte puțin: la xilofon, sub o secundă. Ca să ții o <b>notă lungă</b>, o lovești repetat și foarte des, alternând mâinile: acesta este <b>tremoloul</b> (în engleză <i>roll</i>). În partitură se notează cu trei liniuțe oblice pe codița notei sau cu „tr”.</p>
<ul><li>Este un șir de <b>lovituri simple alternate</b> D S D S, egale și relaxate – nu lovituri duble.</li>
<li>Baghetele stau una lângă alta pe aceeași lamă, la 2–3 cm distanță, cu ridicare mică.</li>
<li><b>Viteza depinde de registru:</b> lamele grave răsună mai mult, deci tremoloul e mai rar; lamele acute se sting repede și cer un tremolo mai des.</li>
<li>Scopul este un sunet <b>continuu</b>, nu cât mai multe lovituri. Dacă se aud loviturile separate, relaxează mâinile, nu forța viteza.</li>
<li>Nota lungă începe cu o lovitură clară și se termină curat, de obicei pe nota următoare.</li></ul>
<p>La vibrafon și glockenspiel tremoloul e rar: metalul sună singur multe secunde (la vibrafon, cu pedala apăsată).</p>` },
    { id: 'arpegii', title: 'Arpegii', level: 2, minutes: 8, demo: (el) => stickingPlayer(el, ['arp', 'arp3', 'arpm']), html: `
<p>Un <b>arpegiu</b> este un acord cântat notă cu notă. În loc să mergi din lamă în lamă, sari peste una sau două.</p>
<table><tbody><tr><th>Do major</th><td>Do – Mi – Sol</td></tr><tr><th>Fa major</th><td>Fa – La – Do</td></tr><tr><th>Sol major</th><td>Sol – Si – Re</td></tr><tr><th>La minor</th><td>La – Do – Mi</td></tr></tbody></table>
<ul><li>Stickingul rămâne alternat: <b>D S D S</b>. Distanțele sunt însă mai mari, așa că mâinile se deschid.</li>
<li><b>Privirea merge înaintea baghetei:</b> uită-te la lama următoare înainte s-o lovești.</li>
<li>Mișcă bagheta pe drumul cel mai scurt, aproape de lame, nu în arc înalt.</li>
<li>La arpegii pe două octave, deplasează-ți și corpul, nu doar brațele.</li></ul>
<p class="note">Exercițiul „Do – Fa – Sol – Do” trece prin cele trei acorduri principale din Do major (treptele I, IV, V). Cu ele se acompaniază sute de cântece.</p>` },
    { id: 'alteratii', title: 'Game cu alterații: Sol major și Fa major', level: 2, minutes: 9, demo: (el) => stickingPlayer(el, ['sol', 'fa', 'crom']), html: `
<p>Gamele care nu pornesc de pe Do au nevoie de lame de pe <b>rândul de sus</b>, ca să păstreze ordinea de tonuri și semitonuri a gamei majore (T T S T T T S).</p>
<table><tbody><tr><th>Sol major</th><td>Sol La Si Do Re Mi <b>Fa♯</b> Sol</td><td>un diez la cheie</td></tr>
<tr><th>Fa major</th><td>Fa Sol La <b>Si♭</b> Do Re Mi Fa</td><td>un bemol la cheie</td></tr></tbody></table>
<ul><li><b>Fa♯</b> este prima lamă din grupul de trei; <b>Si♭</b> este ultima lamă din grupul de trei (aceeași lamă cu La♯).</li>
<li>Lamele de sus se lovesc de obicei <b>la capătul dinspre tine</b>: mâna face un drum scurt înainte și înapoi. La tempo rar le poți lovi și în centru.</li>
<li>Stickingul rămâne alternat. Mâna care urcă pe rândul de sus pleacă puțin mai devreme.</li>
<li>Nu ridica umărul când treci pe rândul de sus: se întinde doar antebrațul.</li></ul>
<p class="note">Gama cromatică (toate cele 12 lame la rând) este cel mai bun exercițiu pentru drumul dintre cele două rânduri.</p>` },
    { id: 'citire', title: 'Citirea notelor în cheia Sol', level: 2, minutes: 8, demo: demoReading, html: `
<p>Partiturile pentru xilofon, vibrafon și glockenspiel se scriu în <b>cheia Sol</b> (marimba folosește și cheia Fa pentru registrul grav). Cheia se încolăcește în jurul liniei a doua: acolo este <b>Sol</b>.</p>
<ul><li><b>Pe linii</b>, de jos în sus: Mi – Sol – Si – Re – Fa.</li>
<li><b>În spații</b>, de jos în sus: Fa – La – Do – Mi.</li>
<li><b>Do central</b> (Do4) stă pe o linie suplimentară, sub portativ; Re, imediat sub prima linie.</li>
<li>Diezul (♯) urcă nota cu un semiton, bemolul (♭) o coboară: nota se mută pe lama vecină de pe rândul de sus.</li></ul>
<p><b>Transpoziție:</b> xilofonul sună cu o octavă mai sus decât e scris, glockenspielul cu două octave mai sus. Tu citești și lovești lama cu numele notei scrise – instrumentul face restul.</p>
<p class="note">Pas pe treaptă vecină pe portativ (linie → spațiu) = lama alăturată. Salt de la o linie la linia următoare = sari peste o lamă (o terță).</p>` },
    { id: 'patru', title: 'Introducere în tehnica cu patru baghete', level: 3, minutes: 8, demo: demoFour, html: `
<p>Cu câte <b>două baghete în fiecare mână</b> poți cânta acorduri și te poți acompania singur. Tehnica se învață de obicei la marimba sau vibrafon, după ce stăpânești bine două baghete. Lecția aceasta îți arată doar ideile de bază; priza se învață cel mai sigur cu un profesor.</p>
<p><b>Numerotare:</b> de la stânga la dreapta, 1 și 2 în mâna stângă, 3 și 4 în mâna dreaptă. Baghetele 2 și 3 (din interior) cântă de obicei melodia.</p>
<p><b>Prize:</b></p>
<ul><li><b>Încrucișată tradițională</b> – cozile se încrucișează în palmă; simplă și robustă.</li>
<li><b>Burton</b> – tot încrucișată, cu bagheta exterioară deasupra; foarte folosită la vibrafon.</li>
<li><b>Stevens</b> – cozile nu se ating; fiecare baghetă se mișcă independent; standard la marimba.</li></ul>
<p><b>Tipuri de lovituri</b> (după Leigh Howard Stevens):</p>
<ul><li><b>dublă verticală</b> – ambele baghete ale unei mâini lovesc deodată (acorduri);</li>
<li><b>simplă independentă</b> – o singură baghetă, mâna se rotește ca la răsucirea unei chei;</li>
<li><b>simplă alternată</b> – cele două baghete ale mâinii, pe rând;</li>
<li><b>dublă laterală</b> – cele două baghete pe rând, foarte repede, dintr-o singură mișcare.</li></ul>
<p>Distanța dintre baghetele unei mâini (<b>intervalul</b>) se schimbă din degete: de la o secundă la o octavă.</p>` },
    { id: 'piesa', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 12, demo: (el) => pieceWidget(el, [PIECES[1]]), html: `
<p>Tema din finalul Simfoniei a IX-a de <b>Beethoven</b> folosește doar cinci lame vecine – Do, Re, Mi, Fa, Sol – și merge aproape numai treptat. E piesa ideală pentru sticking alternat.</p>
<ol><li><b>Ascultă</b> piesa o dată și urmărește lamele care se aprind.</li>
<li>Apasă <b>„Urmează lumina”</b> și cântă fără tempo, lovind lama luminată. Respectă mâna indicată (D/S).</li>
<li>Fii atent la ritmul de la sfârșitul rândurilor: <b>pătrime cu punct + optime + doime</b> („Mi—  re | Re——”). Doimea se poate cânta cu tremolo.</li>
<li>Cântă împreună cu redarea, la 70 BPM, apoi urcă spre 96–110 BPM.</li></ol>
<p class="note">Cele două rânduri sunt aproape identice: diferă doar ultima măsură (primul se oprește pe Re, al doilea se încheie pe Do). În tabul „Piese” găsești și alte melodii.</p>` },
  ];

  /* ------------------------------------------------------------------ tab: Cântă */
  function renderPlay(el) {
    const holder = h('div'), info = h('p.muted.small'), vib = h('div.row');
    let roll = store.get('roll', true), bars = null;
    const pedalBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => pedal(!state.pedal) }, 'Pedală');
    function pedal(on) { setPedal(on); pedalBtn.setAttribute('aria-pressed', String(on)); pedalBtn.textContent = on ? 'Pedală apăsată' : 'Pedală'; }
    vib.append(pedalBtn, check('Motor (tremolo)', state.motor, (v) => { state.motor = v; }), h('span.xilofon-hint', { html: 'Fără pedală, lamele sunt amortizate. Apasă butonul sau ține <kbd style="color:#14201e">Space</kbd>.' }));
    function build() {
      const I = INST[state.inst];
      pedal(false);
      bars = makeBars({ lo: I.lo, hi: I.hi, keys: true, roll: () => roll, w0: 48, w1: 38, onPedal: (on) => { if (state.inst === 'vibrafon') pedal(on); } });
      holder.replaceChildren(bars.el);
      info.textContent = I.info; vib.style.display = state.inst === 'vibrafon' ? '' : 'none';
      requestAnimationFrame(() => bars.scrollTo(Math.ceil(M.midi(I.lo) / 12) * 12 + 4, true));
    }
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, instPicker(() => { if (bars) bars.destroy(); build(); }),
        h('label.field', 'Baghete', h('select', { onchange: (e) => { state.hard = [0.15, 0.6, 1][e.target.selectedIndex]; } }, h('option', 'moi'), h('option', { selected: true }, 'medii'), h('option', 'tari')))),
      info, vib, holder,
      h('div.row', check('Tremolo (roll) la ținere', roll, (v) => { roll = v; store.set('roll', v); }),
        h('span.xilofon-hint', 'Pe telefon: lovește cu mai multe degete; derulează trăgând de banda punctată de sub lame.')),
      h('p.xilofon-hint', { html: 'Taste: <kbd style="color:#14201e">A S D F G H J K L</kbd> = lamele de jos (de la Do), <kbd style="color:#14201e">W E</kbd> <kbd style="color:#14201e">T Y U</kbd> <kbd style="color:#14201e">O P</kbd> = lamele de sus, <kbd style="color:#14201e">Z</kbd>/<kbd style="color:#14201e">X</kbd> = mută octava. Ține apăsat pentru tremolo.' })),
    h('div.grid',
      h('div.card', h('h3', 'Ce să încerci'), h('ul', { style: { margin: 0, paddingLeft: '1.2em' } },
        h('li', 'Cântă Do–Mi–Sol–Do pe fiecare instrument și compară cât durează sunetul.'),
        h('li', 'La vibrafon: apasă pedala, cântă un acord, apoi ridică pedala și ascultă cum se stinge.'),
        h('li', 'Ține o lamă apăsată la xilofon pentru o notă lungă cu tremolo.'))),
      h('div.card', h('h3', 'Scris și real'), h('p.small', 'Numele de pe lame sunt notele scrise. Xilofonul sună cu o octavă mai sus, glockenspielul cu două; marimba și vibrafonul sună exact cum e scris. De aceea „Do4” sună altfel pe fiecare.'))));
    build();
  }

  /* ------------------------------------------------------------------ tab: Sticking */
  function renderSticking(el) {
    el.append(h('div.prose', h('p', { html: 'Alege un exercițiu, pornește-l și cântă odată cu lumina. Fiecare lamă se aprinde în culoarea mâinii care o lovește: <b>D</b> = dreapta, <b>S</b> = stânga.' })));
    stickingPlayer(el, EX.map((e) => e.id), { picker: true, keys: true });
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cum exersezi'), h('ol', { style: { margin: 0, paddingLeft: '1.2em' } },
        h('li', 'Rar și egal (60–72 BPM), cu metronomul.'), h('li', 'Trei repetări curate la rând, apoi +4–6 BPM.'), h('li', 'Reia totul pornind cu mâna stângă.'), h('li', 'Oprește sunetul notelor și cântă tu peste clic.'))),
      h('div.card', h('h3', 'Reguli de sticking'), h('ul', { style: { margin: 0, paddingLeft: '1.2em' } },
        h('li', 'Alternează mâinile ori de câte ori se poate.'), h('li', 'La urcare începe de obicei dreapta, la coborâre stânga.'), h('li', 'Pune o dublă ca să eviți încrucișarea mâinilor.'), h('li', 'Mâna care are de făcut un salt pleacă prima.')))));
  }

  /* ------------------------------------------------------------------ tab: Antrenament */
  function renderTrain(el) {
    let mode = store.get('joc', 'find'), withAcc = false, target = null, first = true, tries = 0, score = 0, total = 0, streak = 0, tm = 0;
    const NAT = [0, 2, 4, 5, 7, 9, 11];
    const prompt = h('div.col', { style: { gap: '6px', minHeight: '150px', justifyContent: 'center' } }), fb = h('p', { 'aria-live': 'polite', style: { minHeight: '1.6em' } });
    const sc = h('div.xilofon-score');
    const bars = makeBars({ lo: 'C4', hi: 'C6', sz: 0.86, labels: 'none', keys: true, roll: () => false, onHit: (m) => answer(m) });
    const best = () => store.get('record.' + mode, 0);
    function showScore() { sc.innerHTML = '<span>Din prima: <b>' + score + '</b> / <b>' + total + '</b></span><span>Serie: <b>' + streak + '</b></span><span>Record serie: <b>' + best() + '</b></span>'; }
    const rnd = (a) => a[Math.floor(Math.random() * a.length)];
    function next() {
      clearTimeout(tm); bars.clear(); first = true; tries = 0; fb.textContent = '';
      const prev = target;
      if (mode === 'find') {
        const pool = (withAcc ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : NAT).filter((p) => p !== prev);
        target = rnd(pool);
        prompt.replaceChildren(h('span.muted.small', 'Lovește orice lamă cu nota'), h('div.xilofon-big', M.ro(target) + (ACC[target] ? ' / ' + RO_FLAT[target] : '')), h('span.muted.small', 'Lamele nu au nume: orientează-te după grupele de 2 și de 3.'));
      } else if (mode === 'read') {
        const pool = []; for (let m = 60; m <= 81; m++) if ((withAcc || !isAcc(m)) && m !== prev) pool.push(m);
        target = rnd(pool);
        prompt.replaceChildren(h('span.muted.small', 'Lovește lama notei de pe portativ (octava contează)'), h('div.xilofon-staffbox', { html: staffSVG(target) }));
      } else {
        const pool = []; for (let m = 60; m <= 72; m++) if ((withAcc || !isAcc(m)) && m !== prev) pool.push(m);
        target = rnd(pool);
        prompt.replaceChildren(h('span.muted.small', 'Ascultă nota și lovește lama ei (între Do4 și Do5)'),
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => strike(target, { len: 0.8, pedal: true }) }, 'Ascultă nota'),
            h('button.btn', { type: 'button', onclick: () => { strike(60, { len: 0.6 }); bars.flash(60, 'ok', 400); } }, 'Do de referință')),
          h('span.muted.small', 'Compară cu Do: cu cât nota e mai sus, cu atât lama e mai la dreapta.'));
      }
    }
    const isRight = (m) => (mode === 'find' ? m % 12 === target : m === target);
    function answer(m) {
      if (target == null) return undefined;
      if (tries < 0) return undefined; // rundă deja rezolvată
      if (isRight(m)) {
        total++; if (first) { score++; streak++; if (streak > best()) store.set('record.' + mode, streak); } else streak = 0;
        fb.innerHTML = '<b style="color:#5fc391">Corect: ' + ro(m) + (mode === 'find' ? '' : ' ' + octave(m)) + '.</b>';
        tries = -1; showScore();
        const auto = mode === 'ear';
        tm = setTimeout(() => { next(); if (auto) strike(target, { len: 0.8, pedal: true }); }, 900);
        return 'ok';
      }
      first = false; tries++; streak = 0; showScore();
      fb.innerHTML = '<b style="color:#ef7d70">Aceea e ' + ro(m) + '.</b> ' + (tries >= 2 ? 'Lama corectă e marcată cu auriu.' : 'Mai încearcă.');
      if (tries >= 2) for (let k = bars.lo; k <= bars.hi; k++) if (isRight(k)) bars.light(k, 'mark');
      return 'wrong';
    }
    function setMode(m) { mode = m; store.set('joc', m); score = total = streak = 0; target = null; bars.setLabels(m === 'find' ? 'none' : 'c'); showScore(); next(); }
    S.onLeave(() => clearTimeout(tm));
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } },
        seg([['find', 'Găsește lama'], ['read', 'Citește nota'], ['ear', 'După auz']], mode, setMode),
        check('Cu alterații (♯/♭)', withAcc, (v) => { withAcc = v; next(); })),
      prompt, fb, bars.el, sc,
      h('div.row', h('button.btn', { type: 'button', onclick: () => { streak = 0; showScore(); next(); } }, 'Sari peste'), instPicker(() => bars.setInst()))),
    h('div.grid',
      h('div.card', h('h3', 'Găsește lama'), h('p.small', 'Învață harta: Do e în stânga grupului de două, Fa în stânga grupului de trei. Ținta: 20 la rând fără greșeală.')),
      h('div.card', h('h3', 'Citește nota'), h('p.small', 'Linii: Mi Sol Si Re Fa. Spații: Fa La Do Mi. Do4 e pe linia suplimentară de jos. Doar lamele Do sunt etichetate.')),
      h('div.card', h('h3', 'După auz'), h('p.small', 'Cântă în gând de la Do până la nota auzită. Dacă greșești, ascultă lama lovită și compară: mai sus sau mai jos?'))));
    setMode(mode);
  }

  /* ------------------------------------------------------------------ tab: Piese */
  function renderPieces(el) {
    el.append(h('div.prose', h('p', { html: 'Trei melodii din domeniul public. <b>Ascultă</b> redarea la tempoul dorit, apoi apasă <b>Urmează lumina</b>: piesa te așteaptă până lovești lama aprinsă.' })));
    pieceWidget(el, PIECES, { keys: true });
    el.append(h('div.grid', PIECES.map((p) => h('div.card', h('h3', p.name), h('p.muted.small', p.by), h('p.small', p.tip)))));
  }

  /* ------------------------------------------------------------------ tab: Referințe */
  function renderRef(el) {
    const SC = [
      ['Do major', 'C4 D4 E4 F4 G4 A4 B4 C5', 'fără alterații', false], ['Sol major', 'G4 A4 B4 C5 D5 E5 F#5 G5', 'Fa♯', false], ['Re major', 'D4 E4 F#4 G4 A4 B4 C#5 D5', 'Fa♯, Do♯', false],
      ['Fa major', 'F4 G4 A4 A#4 C5 D5 E5 F5', 'Si♭', true], ['Si♭ major', 'A#4 C5 D5 D#5 F5 G5 A5 A#5', 'Si♭, Mi♭', true], ['La minor natural', 'A4 B4 C5 D5 E5 F5 G5 A5', 'fără alterații', false],
      ['Mi minor natural', 'E4 F#4 G4 A4 B4 C5 D5 E5', 'Fa♯', false], ['Re minor natural', 'D4 E4 F4 G4 A4 A#4 C5 D5', 'Si♭', true],
    ];
    const play = (str) => { dampAll(); const t = A.now() + 0.05; parseNotes(str).forEach((x, i) => strike(x.m, { when: t + i * 0.26, len: 0.25 })); };
    const rows = SC.map(([name, notes, alt, flat]) => h('tr', h('th', name), h('td', parseNotes(notes).map((x) => ro(x.m, flat)).join(' ')), h('td', alt),
      h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + name, onclick: () => play(notes) }, 'Ascultă'))));
    el.append(
      h('div.card', h('h3', 'Game uzuale și alterațiile lor'), h('p.muted.small', 'Sticking: alternat (D S D S…), pornind cu dreapta la urcare. Sunetul folosește instrumentul ales în tabul „Cântă”.'),
        h('div.scroll-x', h('table.xilofon-table', h('thead', h('tr', h('th', 'Gama'), h('th', 'Note'), h('th', 'Lame de sus'), h('th', ''))), h('tbody', rows)))),
      h('div.card', h('h3', 'Cele patru instrumente'),
        h('div.scroll-x', h('table.xilofon-table', { html: `<thead><tr><th>Instrument</th><th>Lame</th><th>Ambitus scris (uzual)</th><th>Sună</th><th>Parțiale acordate</th><th>Baghete</th></tr></thead><tbody>
<tr><th>Xilofon</th><td>palisandru / sintetic</td><td>Fa3–Do7 (3½ octave)</td><td>+1 octavă</td><td>1 : 3 (duodecimă)</td><td>plastic, cauciuc dur, lemn</td></tr>
<tr><th>Marimba</th><td>palisandru</td><td>La2–Do7 (4⅓) sau Do2–Do7 (5)</td><td>cum e scris</td><td>1 : 4 (două octave)</td><td>înfășurate în lână</td></tr>
<tr><th>Vibrafon</th><td>aliaj de aluminiu</td><td>Fa3–Fa6 (3 octave)</td><td>cum e scris</td><td>1 : 4 (două octave)</td><td>înfășurate în șnur</td></tr>
<tr><th>Glockenspiel</th><td>oțel</td><td>Sol3–Do6 (2½ octave)</td><td>+2 octave</td><td>neacordate (≈2,76×; 5,4×)</td><td>alamă, plastic dur</td></tr></tbody>` }))),
      h('div.grid',
        h('div.card', h('h3', 'Formule de sticking'), h('table.xilofon-table', { html: `<tbody>
<tr><th>Simple</th><td>D S D S D S D S</td></tr><tr><th>Duble</th><td>D D S S D D S S</td></tr><tr><th>Paradiddle</th><td>D S D D &nbsp;S D S S</td></tr>
<tr><th>Paradiddle dublu</th><td>D S D S D D &nbsp;S D S D S S</td></tr><tr><th>Tremolo</th><td>D S D S… (simple, foarte dese)</td></tr></tbody>` })),
        h('div.card', h('h3', 'Arpegii de bază'), h('table.xilofon-table', { html: `<tbody>
<tr><th>Do major</th><td>Do Mi Sol</td></tr><tr><th>Fa major</th><td>Fa La Do</td></tr><tr><th>Sol major</th><td>Sol Si Re</td></tr>
<tr><th>La minor</th><td>La Do Mi</td></tr><tr><th>Re minor</th><td>Re Fa La</td></tr><tr><th>Mi minor</th><td>Mi Sol Si</td></tr></tbody>` })),
        h('div.card', h('h3', 'Unde lovești'), h('ul', { style: { margin: 0, paddingLeft: '1.2em' } },
          h('li', 'Lame naturale: în centru sau imediat lângă centru.'), h('li', 'Lame de sus: la capătul dinspre tine (sau în centru, la tempo rar).'), h('li', 'Niciodată pe nod, deasupra șnurului: sunetul moare.'), h('li', 'Nuanța vine din înălțimea baghetei, nu din forță.')))));
    S.onLeave(() => dampAll());
  }

  /* ------------------------------------------------------------------ înregistrare */
  S.register({
    id: ID, name: 'Xilofon', family: 'Percuție',
    tagline: 'Lame lovite cu două baghete: xilofon, marimba, vibrafon și glockenspiel într-un singur curs.',
    intro: 'Învață priza baghetelor, lovitura cu ricoșeu, alternarea mâinilor, gamele și tremoloul – apoi cântă primele piese pe xilofon, marimba, vibrafon sau glockenspiel.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'sticking', label: 'Sticking', render: renderSticking },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderPieces },
      { id: 'referinte', label: 'Referințe', render: renderRef },
    ],
  });
})();
