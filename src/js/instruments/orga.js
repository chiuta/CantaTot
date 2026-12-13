/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul ORGĂ (orgă cu tuburi + ruda ei electronică, Hammond).
   Sinteză aditivă: fiecare registru/trăgător adaugă o sinusoidă la armonica lui. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ------------------------------------------------------------------ date */
  // Ordinea trăgătoarelor Hammond. r = raportul față de 8', hm = armonica oscilatorului acordat la jumătatea frecvenței (16').
  const BARS = [
    { ft: "16'", r: 0.5, hm: 1, st: -12, col: 'br', name: 'suboctavă', desc: 'o octavă sub clapă' },
    { ft: "5⅓'", r: 1.5, hm: 3, st: 7, col: 'br', name: 'cvintă', desc: 'o cvintă peste clapă' },
    { ft: "8'", r: 1, hm: 2, st: 0, col: 'wh', name: 'unison', desc: 'exact nota clapei' },
    { ft: "4'", r: 2, hm: 4, st: 12, col: 'wh', name: 'octavă', desc: 'o octavă peste clapă' },
    { ft: "2⅔'", r: 3, hm: 6, st: 19, col: 'bk', name: 'duodecimă (nazard)', desc: 'o octavă și o cvintă peste clapă' },
    { ft: "2'", r: 4, hm: 8, st: 24, col: 'wh', name: 'superoctavă', desc: 'două octave peste clapă' },
    { ft: "1⅗'", r: 5, hm: 10, st: 28, col: 'bk', name: 'terță', desc: 'două octave și o terță mare peste clapă' },
    { ft: "1⅓'", r: 6, hm: 12, st: 31, col: 'bk', name: 'larigot', desc: 'două octave și o cvintă peste clapă' },
    { ft: "1'", r: 8, hm: 16, st: 36, col: 'wh', name: 'sifflet', desc: 'trei octave peste clapă' },
  ];
  const BY_PITCH = [0, 2, 1, 3, 4, 5, 6, 7, 8]; // indici ordonați de la grav la acut
  const PRESETS = [
    { id: 'flaut', name: "Flaut 8'", bars: '008000000', info: 'un singur registru de unison, rotund și blând' },
    { id: 'flaute', name: "Flaute 8' + 4'", bars: '008500000', info: 'acompaniament limpede, coral liniștit' },
    { id: 'principal', name: 'Principal', bars: '008643210', info: "sunetul „de orgă”: unison bogat în armonice" },
    { id: 'cornet', name: 'Cornet', bars: '008787600', info: "8' 4' 2⅔' 2' 1⅗' – voce de solo, nazală" },
    { id: 'plenum', name: 'Plenum', bars: '508878056', info: 'organo pleno: piramida principalelor plus acute' },
    { id: 'gospel', name: 'Gospel', bars: '888000008', info: "888000008 – trei fundamentale și 1' strălucitor" },
    { id: 'jazz', name: 'Jazz', bars: '888000000', info: '888000000 – registrația clasică de jazz la Hammond' },
  ];
  const parseBars = (s) => s.split('').map(Number);
  const fmtBars = (b) => { const s = b.join(''); return s.slice(0, 2) + ' ' + s.slice(2, 6) + ' ' + s.slice(6); };
  const roOct = (m) => M.ro(m) + (Math.floor(m / 12) - 1);
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const amp = (d) => (d > 0 ? Math.pow(10, (-3 * (8 - d)) / 20) : 0); // ~3 dB pe treaptă, ca la Hammond

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('orga-style')) {
    const st = document.createElement('style'); st.id = 'orga-style';
    st.textContent = `
.orga-kb{position:relative;display:flex;height:150px;user-select:none;-webkit-user-select:none;touch-action:none;width:100%}
.orga-kb-ro{height:84px;touch-action:auto;pointer-events:none}
.orga-w{flex:1 0 0;min-width:0;background:#f4f1e8;border:1px solid #14201e;border-top:0;border-radius:0 0 5px 5px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding-bottom:6px;color:#3b4a46;font-size:.7rem;font-weight:700;line-height:1.1;cursor:pointer;overflow:hidden}
.orga-b{position:absolute;top:0;height:60%;background:#1b1f1e;border:1px solid #000;border-top:0;border-radius:0 0 4px 4px;z-index:2;transform:translateX(-50%);display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px;color:#b9c4bf;font-size:.62rem;font-weight:700;cursor:pointer}
.orga-kb-ro .orga-w,.orga-kb-ro .orga-b{font-size:.58rem;padding-bottom:3px}
.orga-kh{font-weight:600;opacity:.6;font-size:.66rem;text-transform:uppercase}
@media (pointer:coarse){.orga-kh{display:none}}
.orga-w.on{background:#e0a443;color:#14201e}.orga-b.on{background:#a9690a;color:#fff}
.orga-w.hint{background:#ffe9b0;box-shadow:inset 0 0 0 3px #e0a443}.orga-b.hint{background:#6b4a12;box-shadow:inset 0 0 0 2px #ffd27a;color:#fff}
.orga-w.bad,.orga-b.bad{background:#d9675b;color:#fff}
.orga-kb-ped{height:118px}
.orga-kb-ped .orga-w{background:#c9a36a;border-color:#14201e;border-radius:3px 3px 6px 6px;margin:0 2px;border-top:1px solid #14201e;color:#3a2a12}
.orga-kb-ped .orga-b{height:52%;background:#2a1d12;border-radius:3px 3px 5px 5px}
.orga-kb-ped .orga-w.on{background:#e0a443}.orga-kb-ped .orga-b.on{background:#a9690a}
.orga-kb-ped.orga-kb-ro{height:70px}
.orga-lbl{font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#9db0aa}
.orga-dbs{display:flex;gap:3px;align-items:flex-start;max-width:520px}
.orga-db{flex:1 1 0;min-width:30px;max-width:54px;display:flex;flex-direction:column;align-items:center;gap:4px;border-radius:6px;cursor:ns-resize;touch-action:none;user-select:none;-webkit-user-select:none}
.orga-db-ft{font-size:.74rem;font-weight:700;color:#d9e2dd;white-space:nowrap}
.orga-db-track{width:100%;height:150px;background:#0d1615;border:1px solid #33443f;border-radius:5px;display:flex;justify-content:center;align-items:flex-start;overflow:hidden}
.orga-db-stem{width:74%;display:flex;flex-direction:column;justify-content:flex-end;border-radius:0 0 5px 5px;background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 15px);background-position:bottom}
.orga-db-knob{height:28px;display:grid;place-items:center;font-weight:800;font-size:.95rem;border-radius:0 0 5px 5px;font-variant-numeric:tabular-nums}
.orga-br{background-color:#8a4a2c;color:#fff}.orga-wh{background-color:#efe9da;color:#14201e}.orga-bk{background-color:#30302e;color:#fff;box-shadow:inset 0 0 0 1px #77807c}
.orga-reg{font:800 1.25rem var(--font-display);letter-spacing:.06em;font-variant-numeric:tabular-nums;color:#e0a443}
.orga-stage-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
@media (min-width:900px){.orga-stage-grid{grid-template-columns:minmax(0,520px) minmax(0,1fr);align-items:start}}
.orga-cv{width:100%;height:190px;display:block;background:#0d1615;border:1px solid #33443f;border-radius:8px}
.orga-cvs{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.orga-stops{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
.orga-stop{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;background:none;border:0;padding:0;cursor:pointer;color:#e9efe9;min-width:40px}
.orga-pipe{width:16px;border-radius:3px 3px 0 0;background:linear-gradient(90deg,#77807c,#d9e2dd 45%,#8f9a95);opacity:.35;position:relative}
.orga-pipe::after{content:"";position:absolute;left:3px;right:3px;bottom:8px;height:4px;background:#14201e;border-radius:1px}
.orga-stop[aria-pressed="true"] .orga-pipe{opacity:1;background:linear-gradient(90deg,#a9690a,#ffd27a 45%,#c98a1c)}
.orga-stop-k{width:40px;height:40px;border-radius:50%;border:2px solid #33443f;display:grid;place-items:center;font-weight:800;font-size:.8rem;background:#1d2b28}
.orga-stop[aria-pressed="true"] .orga-stop-k{background:#e0a443;border-color:#e0a443;color:#14201e}
.orga-meter{height:12px;border-radius:6px;background:var(--line);overflow:hidden}
.orga-meter>i{display:block;height:100%;width:0;background:var(--brass)}
.orga-seq{display:flex;flex-direction:column;gap:6px}
.orga-seq-line{display:flex;flex-wrap:wrap;gap:4px}
.orga-seq-n{min-width:34px;text-align:center;padding:3px 5px;border-radius:6px;border:1px solid #33443f;font-size:.8rem;font-weight:700;color:#d9e2dd}
.orga-seq-n.done{background:#24443a;border-color:#24443a}
.orga-seq-n.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.orga-seq-t{align-self:center;font-size:.72rem;font-weight:700;padding:1px 6px;border-radius:999px;background:#1d2b28;color:#9db0aa;white-space:nowrap}
.orga-seq-t.ok{background:#1f5d50;color:#e9efe9}.orga-seq-t.gap{background:#b3372c;color:#fff}.orga-seq-t.over{background:#8a5a0c;color:#fff}
.orga-roll{position:relative;height:96px;background:#0d1615;border:1px solid #33443f;border-radius:8px;overflow:hidden}
.orga-roll i{position:absolute;height:9px;border-radius:3px;background:#e0a443}
.orga-roll i.on{background:#fff}
.orga-feet{display:grid;gap:4px 3px;text-align:center;font-weight:700}
.orga-feet span{padding:4px 0;border-radius:6px;font-size:.86rem}
.orga-feet .n{border:1px solid #33443f;color:#d9e2dd}
.orga-feet .n.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.orga-feet .s{color:#e0a443;font-size:1.05rem;line-height:1}
.orga-feet .l{color:#9db0aa;font-size:.7rem;text-align:left;font-weight:600;align-self:center}
.orga-status{min-height:1.5em}
.orga-score{font:800 1.5rem var(--font-display);font-variant-numeric:tabular-nums}
.orga-tbl{border-collapse:collapse;font-size:.9rem;width:100%}
.orga-tbl th,.orga-tbl td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;white-space:nowrap}
.orga-mini .btn{min-height:40px;padding:6px 10px;font-size:.86rem}
`;
    document.head.append(st);
  }

  /* ------------------------------------------------------------------ motor audio */
  const E = (function () {
    let bus = null, lfo, tremG, vibG, wet;
    const waves = new Map(), live = new Map(), sched = new Set();
    const st = {
      bars: S.store.get('orga.bars', parseBars('008643210')),
      ped: S.store.get('orga.ped', [8, 5]),
      trem: false,
      rev: S.store.get('orga.rev', true),
    };
    if (!Array.isArray(st.bars) || st.bars.length !== 9 || !st.bars.some((v) => v > 0)) st.bars = parseBars('008643210');
    if (!Array.isArray(st.ped) || st.ped.length !== 2) st.ped = [8, 5];
    function ensure() {
      const c = A.ctx();
      if (bus) return c;
      bus = c.createGain(); bus.gain.value = 1; bus.connect(A.out);
      lfo = c.createOscillator(); lfo.frequency.value = 6.3;
      tremG = c.createGain(); vibG = c.createGain();
      lfo.connect(tremG); tremG.connect(bus.gain); lfo.connect(vibG); lfo.start();
      const len = Math.floor(c.sampleRate * 2.3), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-5 * i) / len); }
      const conv = c.createConvolver(); conv.buffer = ir;
      wet = c.createGain(); bus.connect(conv); conv.connect(wet); wet.connect(A.out);
      apply();
      return c;
    }
    function apply() {
      if (!bus) return;
      const t = A.now();
      tremG.gain.setTargetAtTime(st.trem ? 0.16 : 0, t, 0.05);
      vibG.gain.setTargetAtTime(st.trem ? 7 : 0, t, 0.05);
      wet.gain.setTargetAtTime(st.rev ? 0.3 : 0, t, 0.05);
    }
    function harm(bars, ped) {
      const a = new Float32Array(17);
      let sum = 0;
      if (ped) {
        const x = amp(bars[0]), y = amp(bars[1]);
        // 16' ca un subbas acoperit (armonice impare), 8' ceva mai deschis
        a[1] += x; a[3] += 0.3 * x; a[5] += 0.12 * x;
        a[2] += y; a[4] += 0.3 * y; a[6] += 0.12 * y; a[8] += 0.05 * y;
        sum = x + y;
      } else bars.forEach((d, i) => { const v = amp(d); a[BARS[i].hm] += v; sum += v; });
      const k = 1 / (1 + 0.4 * sum);
      for (let i = 0; i < a.length; i++) a[i] *= k;
      return a;
    }
    function wave(bars, ped) {
      const key = (ped ? 'p' : 'm') + bars.join('');
      let w = waves.get(key);
      if (!w) {
        const im = harm(bars, ped);
        w = A.ctx().createPeriodicWave(new Float32Array(17), im, { disableNormalization: true });
        if (waves.size > 400) waves.clear();
        waves.set(key, w);
      }
      return w;
    }
    function voice(m, when, o) {
      o = o || {};
      const c = ensure(), t = Math.max(when || 0, c.currentTime);
      const osc = c.createOscillator(), g = c.createGain();
      osc.frequency.value = M.freq(m) / 2;
      osc.setPeriodicWave(wave(o.bars || (o.ped ? st.ped : st.bars), o.ped));
      vibG.connect(osc.detune);
      const peak = (o.gain == null ? 1 : o.gain) * (o.ped ? 0.24 : 0.13);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + (o.ped ? 0.03 : 0.012));
      osc.connect(g); g.connect(bus); osc.start(t);
      let dead = false;
      const v = {
        osc, ped: !!o.ped, custom: !!o.bars,
        kill() { dead = true; const s = c.currentTime; try { g.gain.cancelScheduledValues(s); g.gain.setTargetAtTime(0, s, 0.015); osc.stop(s + 0.12); } catch (e) {} },
        stop(at) {
          if (dead) return; dead = true;
          const s = Math.max(at || 0, c.currentTime);
          try { g.gain.cancelScheduledValues(s); g.gain.setTargetAtTime(0, s, 0.018); osc.stop(s + 0.2); } catch (e) {}
        },
      };
      osc.onended = () => { sched.delete(v); try { vibG.disconnect(osc.detune); } catch (e) {} };
      return v;
    }
    const api = {
      st,
      on(key, m, o) { if (live.has(key)) return; live.set(key, voice(m, 0, o)); S.onLeave(api.allOff); },
      off(key) { const v = live.get(key); if (v) { v.stop(); live.delete(key); } },
      has(key) { return live.has(key); },
      retune(key, bars) { const v = live.get(key); if (v) v.osc.setPeriodicWave(wave(bars, v.ped)); },
      allOff() { live.forEach((v) => v.stop()); live.clear(); },
      // notă programată: returnează {stop()}
      note(m, when, dur, o) { const v = voice(m, when, o); sched.add(v); v.stop(Math.max(when, A.now()) + dur); return v; },
      refresh() { live.forEach((v) => { if (!v.custom) v.osc.setPeriodicWave(wave(v.ped ? st.ped : st.bars, v.ped)); }); },
      setBars(b) { st.bars = b.slice(); S.store.set('orga.bars', st.bars); api.refresh(); },
      setPed(p) { st.ped = p.slice(); S.store.set('orga.ped', st.ped); api.refresh(); },
      setTrem(on) { st.trem = on; apply(); },
      setRev(on) { st.rev = on; S.store.set('orga.rev', on); apply(); },
      harm,
      // oprește imediat o notă programată (și dacă încă nu a pornit)
      kill(v) { v.kill(); },
    };
    return api;
  })();

  /* ------------------------------------------------------------------ utilitare UI */
  // temporizatoare curățate automat la plecare
  function timers() {
    const ids = new Set();
    const t = {
      later(fn, ms) { const id = setTimeout(() => { ids.delete(id); fn(); }, ms); ids.add(id); S.onLeave(t.clear); return id; },
      clear() { ids.forEach(clearTimeout); ids.clear(); },
    };
    return t;
  }
  function toggle(label, on, fn) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': on ? 'true' : 'false', onclick: () => { on = !on; b.setAttribute('aria-pressed', on ? 'true' : 'false'); fn(on); } }, label);
    b.set = (v) => { on = v; b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    return b;
  }
  function holdBtn(label, onStart, onStop) {
    let d = false;
    const b = h('button.btn', { type: 'button', style: { touchAction: 'none', userSelect: 'none' } }, label);
    const s = () => { if (d) return; d = true; b.classList.add('on'); onStart(); S.onLeave(x); };
    const x = () => { if (!d) return; d = false; b.classList.remove('on'); onStop(); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (err) {} s(); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((ev) => b.addEventListener(ev, x));
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); s(); } });
    b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') x(); });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    return b;
  }

  /* claviatură (manual sau pedalier). o: from,to,minW,ped,ro,names('all'|'c'|''),onDown(m),onUp(m),label */
  function kb(o) {
    const whites = [];
    for (let m = o.from; m <= o.to; m++) if (!isBlack(m)) whites.push(m);
    const n = whites.length, minW = o.minW || 40;
    const el = h('div.orga-kb' + (o.ped ? '.orga-kb-ped' : '') + (o.ro ? '.orga-kb-ro' : ''), { role: 'group', 'aria-label': o.label || (o.ped ? 'Pedalier' : 'Claviatură'), style: { minWidth: n * minW + 'px' } });
    const keys = {};
    let wi = 0;
    for (let m = o.from; m <= o.to; m++) {
      const nm = o.names === 'all' ? M.ro(m) : o.names === 'c' && m % 12 === 0 ? roOct(m) : '';
      if (isBlack(m)) {
        keys[m] = h('div.orga-b', { 'data-m': m, style: { left: (wi / n) * 100 + '%', width: 62 / n + '%' } }, h('span.orga-kh'));
      } else { keys[m] = h('div.orga-w', { 'data-m': m }, h('span.orga-kh'), h('span', nm)); wi++; }
      el.append(keys[m]);
    }
    const K = {
      el, from: o.from, to: o.to, keys,
      mark(m, cls, on) { if (keys[m]) keys[m].classList.toggle(cls, on !== false); },
      clear(cls) { for (const m in keys) keys[m].classList.remove(cls); },
      hints(fn) { for (const m in keys) keys[m].querySelector('.orga-kh').textContent = fn ? fn(+m) || '' : ''; },
      rawDown(m) { if (o.onDown) o.onDown(m); },
      rawUp(m) { if (o.onUp) o.onUp(m); },
    };
    if (!o.ro) {
      const ptr = new Map();
      const keyAt = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); const k = t && t.closest && t.closest('[data-m]'); return k && el.contains(k) ? +k.dataset.m : null; };
      el.addEventListener('pointerdown', (e) => {
        const m = keyAt(e); if (m == null) return;
        e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (err) {}
        ptr.set(e.pointerId, m); K.rawDown(m);
      });
      el.addEventListener('pointermove', (e) => {
        if (!ptr.has(e.pointerId) || o.noGliss) return;
        const m = keyAt(e), old = ptr.get(e.pointerId);
        if (m == null || m === old) return;
        ptr.set(e.pointerId, m); K.rawDown(m); K.rawUp(old); // întâi clapa nouă: glissando legato
      });
      const end = (e) => { if (!ptr.has(e.pointerId)) return; const m = ptr.get(e.pointerId); ptr.delete(e.pointerId); K.rawUp(m); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    return K;
  }

  /* claviatură care sună. o: opțiunile kb + pfx, bars(), latch(), onDown, onUp */
  let uid = 0;
  function playable(o) {
    const pfx = 'k' + ++uid + '_', held = new Map();
    const down = (m) => {
      held.set(m, (held.get(m) || 0) + 1);
      if (held.get(m) > 1) return;
      E.on(pfx + m, m, { ped: o.ped, bars: o.bars ? o.bars() : null });
      K.mark(m, 'on', true);
      if (o.onDown) o.onDown(m);
    };
    const up = (m, force) => {
      if (!held.has(m)) return;
      const c = force ? 0 : held.get(m) - 1;
      if (c > 0) { held.set(m, c); return; }
      held.delete(m); E.off(pfx + m); K.mark(m, 'on', false);
      if (o.onUp) o.onUp(m);
    };
    const K = kb(Object.assign({}, o, {
      noGliss: o.latch ? true : o.noGliss,
      onDown(m) {
        if (o.latch && o.latch()) { const was = held.has(m); K.releaseAll(); if (!was) down(m); return; }
        down(m);
      },
      onUp(m) { if (o.latch && o.latch()) return; up(m); },
    }));
    K.releaseAll = () => { [...held.keys()].forEach((m) => up(m, true)); };
    K.held = held;
    S.onLeave(K.releaseAll);
    return K;
  }

  /* tastatura calculatorului */
  const LOW = ['KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyV', 'KeyG', 'KeyB', 'KeyH', 'KeyN', 'KeyJ', 'KeyM', 'Comma', 'KeyL', 'Period', 'Semicolon', 'Slash'];
  const UPR = ['KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'KeyR', 'Digit5', 'KeyT', 'Digit6', 'KeyY', 'Digit7', 'KeyU', 'KeyI', 'Digit9', 'KeyO', 'Digit0', 'KeyP'];
  const CODE = {};
  UPR.forEach((c, i) => (CODE[c] = 12 + i)); LOW.forEach((c, i) => (CODE[c] = i));
  const codeLabel = (c) => ({ Comma: ',', Period: '.', Semicolon: ';', Slash: '/' }[c] || c.replace(/^Key|^Digit/, ''));
  function typing(K, base, extra) {
    const map = {};
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
      if (extra && extra(e)) return;
      const off = CODE[e.code]; if (off == null || map[e.code] != null) return;
      const m = base() + off; if (m < K.from || m > K.to) return;
      e.preventDefault(); map[e.code] = m; K.rawDown(m);
    };
    const ku = (e) => { const m = map[e.code]; if (m != null) { delete map[e.code]; K.rawUp(m); } };
    const bl = () => { for (const c in map) delete map[c]; if (K.releaseAll) K.releaseAll(); };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); window.addEventListener('blur', bl);
    const off = () => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('blur', bl); };
    S.onLeave(off);
    K.showHints = () => K.hints((m) => { const d = m - base(); let c = LOW.find((x) => CODE[x] === d); if (!c) c = UPR.find((x) => CODE[x] === d); return c ? codeLabel(c) : ''; });
    K.showHints();
    return off;
  }

  /* redare programată. evs: [{t, d (bătăi), m, ped, bars, gate, vis(on)}] */
  function player() {
    const T = timers();
    let voices = [], active = new Set(), playing = false, endCb = null;
    const P = {
      get playing() { return playing; },
      play(evs, bpm, onEnd) {
        P.stop();
        playing = true; endCb = onEnd || null;
        const t0 = A.now() + 0.12, spb = 60 / bpm; // A.now() creează contextul (suntem într-un handler de click)
        let end = 0;
        evs.forEach((e) => {
          const start = t0 + e.t * spb;
          let len = e.d * spb * (e.gate || 1);
          const rep = evs.some((x) => x !== e && x.m === e.m && !!x.ped === !!e.ped && (x.man || 0) === (e.man || 0) && Math.abs(x.t - (e.t + e.d)) < 1e-6);
          if (rep && !(e.gate < 1)) len -= Math.min(0.14, len * 0.35); // nota repetată trebuie ridicată
          else if (!(e.gate < 1)) len -= 0.012;
          voices.push(E.note(e.m, start, len, { ped: e.ped, bars: e.bars, gain: e.gain }));
          if (e.vis) {
            T.later(() => { active.add(e); e.vis(true); }, (start - A.now()) * 1000);
            T.later(() => { active.delete(e); e.vis(false); }, (start + len - A.now()) * 1000);
          }
          end = Math.max(end, e.t + e.d);
        });
        T.later(() => { playing = false; voices = []; const cb = endCb; endCb = null; if (cb) cb(true); }, (t0 + end * spb - A.now()) * 1000 + 250);
        S.onLeave(P.stop);
      },
      stop() {
        T.clear();
        voices.forEach((v) => E.kill(v)); voices = [];
        active.forEach((e) => { try { e.vis(false); } catch (err) {} }); active.clear();
        if (playing) { playing = false; const cb = endCb; endCb = null; if (cb) cb(false); }
      },
    };
    return P;
  }

  /* trăgătoare. get() -> [9], set(i, v), onFocus(i) */
  function drawbars(get, set, onFocus) {
    const wrap = h('div.orga-dbs'), ups = [];
    BARS.forEach((b, i) => {
      const knob = h('div.orga-db-knob'), stem = h('div.orga-db-stem.orga-' + b.col, knob), track = h('div.orga-db-track', stem);
      const d = h('div.orga-db', { role: 'slider', tabindex: '0', 'aria-label': 'Registrul ' + b.ft + ', ' + b.name, 'aria-valuemin': '0', 'aria-valuemax': '8', 'aria-orientation': 'vertical' }, h('span.orga-db-ft', b.ft), track);
      const put = (v) => { v = clamp(Math.round(v), 0, 8); if (v !== get()[i]) set(i, v); if (onFocus) onFocus(i); };
      const fromY = (e) => { const r = track.getBoundingClientRect(); return ((e.clientY - r.top - 14) / (r.height - 28)) * 8; };
      let drag = false;
      d.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; try { d.setPointerCapture(e.pointerId); } catch (err) {} d.focus({ preventScroll: true }); put(fromY(e)); });
      d.addEventListener('pointermove', (e) => { if (drag) put(fromY(e)); });
      ['pointerup', 'pointercancel'].forEach((ev) => d.addEventListener(ev, () => { drag = false; }));
      d.addEventListener('keydown', (e) => {
        const v = get()[i];
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); put(v + 1); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); put(v - 1); }
        else if (/^[0-8]$/.test(e.key)) { e.preventDefault(); put(+e.key); }
      });
      d.addEventListener('focus', () => onFocus && onFocus(i));
      ups.push(() => { const v = get()[i]; stem.style.height = 28 + v * 15 + 'px'; knob.textContent = v; d.setAttribute('aria-valuenow', v); });
      wrap.append(d);
    });
    wrap.update = () => ups.forEach((f) => f());
    wrap.update();
    return wrap;
  }
  const barInfo = (i) => BARS[i].ft + ' – ' + BARS[i].name + ': ' + BARS[i].desc + ' (apeși Do4, auzi ' + roOct(60 + BARS[i].st) + ').';

  /* panoul de registrație (trăgătoare + preseturi), folosit în „Cântă” și „Registre” */
  function regPanel(onChange) {
    const reg = h('span.orga-reg', fmtBars(E.st.bars));
    const info = h('p.muted.small.orga-status', 'Trage un registru în jos (0 = închis, 8 = tare). Merge și cu săgețile sau cu cifrele 0–8.');
    const presetRow = h('div.row.orga-mini');
    const sync = () => {
      reg.textContent = fmtBars(E.st.bars); db.update();
      const cur = E.st.bars.join('');
      [...presetRow.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.bars === cur ? 'true' : 'false'));
      if (onChange) onChange();
    };
    const db = drawbars(() => E.st.bars, (i, v) => { const b = E.st.bars.slice(); b[i] = v; E.setBars(b); sync(); }, (i) => { info.textContent = barInfo(i); });
    PRESETS.forEach((p) => presetRow.append(h('button.btn', { type: 'button', 'data-bars': p.bars, 'aria-pressed': 'false', onclick: () => { E.setBars(parseBars(p.bars)); sync(); info.textContent = p.name + ': ' + p.info + '.'; } }, p.name)));
    presetRow.append(h('button.btn', { type: 'button', onclick: () => { E.setBars(parseBars('000000000')); sync(); info.textContent = 'Toate registrele sunt închise: clapele nu mai sună, exact ca la o orgă fără niciun registru tras.'; } }, 'Închide tot'));
    const el = h('div.col', h('div.row', h('span.orga-lbl', 'Registrație'), reg), presetRow, db, info);
    sync();
    return { el, sync };
  }

  /* ------------------------------------------------------------------ piese */
  function line(notes, t0, lastD) { return notes.map((m, i) => ({ t: t0 + i, d: i === notes.length - 1 ? lastD : 1, m: M.midi(m) })); }
  const ODE = (function () {
    const bars = [['E4', 'E4', 'F4', 'G4'], ['G4', 'F4', 'E4', 'D4'], ['C4', 'C4', 'D4', 'E4'], null, ['E4', 'E4', 'F4', 'G4'], ['G4', 'F4', 'E4', 'D4'], ['C4', 'C4', 'D4', 'E4'], null];
    const mel = [], lines = [];
    bars.forEach((b, i) => {
      const t = i * 4;
      if (i % 2 === 0) lines.push(mel.length);
      if (b) b.forEach((n, k) => mel.push({ t: t + k, d: 1, m: M.midi(n) }));
      else if (i === 3) mel.push({ t, d: 1.5, m: 64 }, { t: t + 1.5, d: 0.5, m: 62 }, { t: t + 2, d: 2, m: 62 });
      else mel.push({ t, d: 1.5, m: 62 }, { t: t + 1.5, d: 0.5, m: 60 }, { t: t + 2, d: 2, m: 60 });
    });
    return {
      id: 'oda', title: 'Odă bucuriei', by: 'Ludwig van Beethoven, Simfonia a IX-a (1824) – domeniu public', bpm: 96, mel, lines,
      ped: [{ t: 0, d: 12, m: 48 }, { t: 12, d: 4, m: 43 }, { t: 16, d: 12, m: 48 }, { t: 28, d: 2, m: 43 }, { t: 30, d: 2, m: 48 }],
      tip: 'Pedalul ține Do aproape tot timpul (pedală de tonică) și coboară pe Sol doar la sfârșit de frază. Ține fiecare notă de pedal până la următoarea.',
    };
  })();
  const OLD100 = (function () {
    const L = [['G4', 'G4', 'F#4', 'E4', 'D4', 'G4', 'A4', 'B4'], ['B4', 'B4', 'B4', 'A4', 'G4', 'C5', 'B4', 'A4'], ['G4', 'A4', 'B4', 'A4', 'G4', 'E4', 'F#4', 'G4'], ['D5', 'B4', 'G4', 'A4', 'C5', 'B4', 'A4', 'G4']];
    const B = [['G2', 'G2', 'D2', 'E2', 'B2', 'E2', 'D2', 'G2'], ['G2', 'E2', 'G2', 'D2', 'B2', 'A2', 'G2', 'D2'], ['G2', 'F#2', 'G2', 'D2', 'E2', 'A2', 'D2', 'G2'], ['G2', 'G2', 'E2', 'C3', 'A2', 'G2', 'D2', 'G2']];
    let mel = [], ped = [];
    const lines = [];
    L.forEach((l, i) => { lines.push(mel.length); mel = mel.concat(line(l, i * 10, 2.5)); ped = ped.concat(line(B[i], i * 10, 2.5)); });
    return {
      id: 'psalm', title: 'Psalmul 100 („Old Hundredth”)', by: 'melodie din Psaltirea de la Geneva (1551), atribuită lui Louis Bourgeois – domeniu public', bpm: 80, mel, lines, ped,
      tip: 'Coral în Sol major (un diez: Fa♯). Fiecare vers are opt note și se termină cu o notă lungă, după care „respiri”: ridici mâna o clipă. Basul din pedal merge notă contra notă.',
    };
  })();
  const SONGS = [ODE, OLD100];

  function songWidget(el, song) {
    const P = player(), T = timers();
    let mode = 'idle', idx = 0, errs = 0, withPed = true, slow = false;
    const pedIdx = song.ped.map((p) => song.mel.findIndex((n) => n.t >= p.t - 1e-6));
    const seq = h('div.orga-seq'), cells = [];
    song.lines.forEach((s, li) => {
      const row = h('div.orga-seq-line');
      const e = li + 1 < song.lines.length ? song.lines[li + 1] : song.mel.length;
      for (let i = s; i < e; i++) { const c = h('span.orga-seq-n', M.ro(song.mel[i].m)); cells.push(c); row.append(c); }
      seq.append(row);
    });
    const status = h('p.orga-status', { 'aria-live': 'polite' }, 'Ascultă piesa sau apasă „Urmează lumina” și cântă clapa luminată.');
    const K = playable({ from: 60, to: 74, minW: 36, names: 'all', label: 'Manual', onDown: (m) => follow(m) });
    const offType = typing(K, () => 60);
    const Pd = kb({ from: 36, to: 48, minW: 30, ped: true, ro: true, names: 'all' });
    const paint = () => {
      cells.forEach((c, i) => { c.classList.toggle('done', mode !== 'idle' && i < idx); c.classList.toggle('cur', mode !== 'idle' && i === idx); });
      K.clear('hint');
      if (mode === 'follow' && idx < song.mel.length) K.mark(song.mel[idx].m, 'hint', true);
    };
    const pedOff = () => { E.off('songped'); Pd.clear('on'); };
    function reset() { P.stop(); T.clear(); pedOff(); mode = 'idle'; idx = 0; K.clear('bad'); paint(); bPlay.textContent = 'Ascultă'; bFollow.set(false); }
    function listen() {
      reset(); mode = 'listen'; bPlay.textContent = 'Oprește';
      const evs = song.mel.map((n, i) => Object.assign({}, n, { vis: (on) => { K.mark(n.m, 'on', on); if (on) { idx = i; paint(); } } }));
      if (withPed) song.ped.forEach((p) => evs.push(Object.assign({}, p, { ped: true, vis: (on) => Pd.mark(p.m, 'on', on) })));
      status.textContent = 'Ascultă și urmărește clapele' + (withPed ? ' și pedalul.' : '.');
      P.play(evs, song.bpm * (slow ? 0.7 : 1), () => { mode = 'idle'; idx = 0; paint(); bPlay.textContent = 'Ascultă'; status.textContent = 'Acum încearcă tu: „Urmează lumina”.'; });
    }
    function startFollow() {
      reset(); mode = 'follow'; errs = 0; bFollow.set(true); paint();
      status.textContent = 'Apasă clapa luminată: ' + M.ro(song.mel[0].m) + '. Ține fiecare notă până o apeși pe următoarea.';
    }
    function follow(m) {
      if (mode !== 'follow') return;
      const want = song.mel[idx].m;
      if (m !== want) { errs++; K.mark(m, 'bad', true); T.later(() => K.mark(m, 'bad', false), 260); status.textContent = 'Nu chiar: caută ' + M.ro(want) + ' (clapa luminată).'; return; }
      if (withPed) pedIdx.forEach((pi, k) => { if (pi === idx) { pedOff(); E.on('songped', song.ped[k].m, { ped: true }); Pd.mark(song.ped[k].m, 'on', true); } });
      idx++;
      if (idx >= song.mel.length) {
        mode = 'idle'; bFollow.set(false); K.clear('hint'); cells.forEach((c) => { c.classList.add('done'); c.classList.remove('cur'); });
        status.textContent = errs === 0 ? 'Bravo! Toată piesa fără nicio greșeală.' : 'Ai ajuns la capăt cu ' + errs + (errs === 1 ? ' greșeală' : ' greșeli') + '. Încă o dată, mai rar?';
        T.later(pedOff, 1600);
        return;
      }
      paint(); status.textContent = 'Urmează: ' + M.ro(song.mel[idx].m) + '.';
    }
    const bPlay = h('button.btn.primary', { type: 'button', onclick: () => (mode === 'listen' ? (reset(), (status.textContent = 'Oprit.')) : listen()) }, 'Ascultă');
    const bFollow = toggle('Urmează lumina', false, (on) => (on ? startFollow() : (reset(), (status.textContent = 'Oprit.'))));
    const bPed = toggle('Cu pedal', true, (on) => { withPed = on; if (!on) pedOff(); });
    const bSlow = toggle('Mai rar', false, (on) => { slow = on; });
    el.append(h('div.stage',
      h('div.col', { style: { gap: '4px' } }, h('h3', song.title), h('p.muted.small', song.by)),
      h('div.row', bPlay, bFollow, bPed, bSlow),
      seq, status,
      h('span.orga-lbl', 'Manual (mâna dreaptă)'), h('div.scroll-x', { style: { maxWidth: '640px' } }, K.el),
      h('span.orga-lbl', 'Pedalier (se cântă singur)'), h('div.scroll-x', { style: { maxWidth: '420px' } }, Pd.el),
      h('p.muted.small', song.tip)));
    return { destroy() { reset(); offType(); K.releaseAll(); } };
  }

  /* ------------------------------------------------------------------ exercițiul de legato */
  function legato(el, seqNames, o) {
    o = o || {};
    const seq = seqNames.map((n) => M.midi(n)), P = player(), T = timers();
    let idx, res, downT, upT, heldIdx, done, wrong;
    const row = h('div.orga-seq-line'), status = h('p.orga-status', { 'aria-live': 'polite' });
    const best = h('span.muted.small');
    const K = playable({ from: 60, to: 72, minW: 40, names: 'all', label: 'Claviatură pentru legato', onDown: dn, onUp: up });
    typing(K, () => 60);
    const cls = (r) => (!r ? '' : r.pending ? '' : r.gap != null ? (r.gap > 40 ? 'gap' : 'ok') : r.over > 280 ? 'over' : 'ok');
    const txt = (r) => (!r ? '·' : r.pending ? '…' : r.gap != null ? (r.gap > 40 ? 'gol ' + Math.round(r.gap) + ' ms' : 'legat') : r.over > 280 ? 'suprapus ' + Math.round(r.over) + ' ms' : 'legat');
    function paint() {
      row.replaceChildren();
      seq.forEach((m, i) => {
        row.append(h('span.orga-seq-n' + (i < idx ? '.done' : '') + (i === idx && !done ? '.cur' : ''), M.ro(m)));
        if (i < seq.length - 1) row.append(h('span.orga-seq-t' + (cls(res[i]) ? '.' + cls(res[i]) : ''), txt(res[i])));
      });
      K.clear('hint'); if (!done) K.mark(seq[idx], 'hint', true);
    }
    function reset(msg) {
      idx = 0; res = []; downT = []; upT = []; heldIdx = {}; done = false; wrong = 0; paint();
      status.textContent = msg || 'Apasă ' + M.ro(seq[0]) + ' și ține-l până apeși nota următoare.';
    }
    function showBest() { if (o.storeKey) { const b = S.store.get(o.storeKey, null); best.textContent = b == null ? '' : 'Cel mai bun rezultat: ' + b + ' din ' + (seq.length - 1) + ' legături curate.'; } }
    function finish() {
      if (!done || res.length < seq.length - 1 || res.some((r) => !r || r.pending)) return;
      const ok = res.filter((r) => cls(r) === 'ok').length, n = seq.length - 1;
      const gaps = res.filter((r) => cls(r) === 'gap').length, overs = res.filter((r) => cls(r) === 'over').length;
      status.textContent = ok + ' din ' + n + ' legături curate' + (gaps ? ' · ' + gaps + (gaps === 1 ? ' gol' : ' goluri') + ' (ridici prea devreme)' : '') + (overs ? ' · ' + overs + (overs === 1 ? ' suprapunere lungă' : ' suprapuneri lungi') + ' (ridici prea târziu)' : '') + (wrong ? ' · ' + wrong + (wrong === 1 ? ' clapă greșită' : ' clape greșite') : '') + (ok === n ? '. Legato perfect!' : '. Apasă din nou ' + M.ro(seq[0]) + ' ca să reiei.');
      if (o.storeKey) { const b = S.store.get(o.storeKey, null); if (b == null || ok > b) S.store.set(o.storeKey, ok); showBest(); }
    }
    function dn(m) {
      const t = performance.now();
      if (P.playing) return;
      if (done) { if (m === seq[0]) reset(); else return; }
      if (m !== seq[idx]) { wrong++; K.mark(m, 'bad', true); T.later(() => K.mark(m, 'bad', false), 250); return; }
      downT[idx] = t; heldIdx[m] = idx;
      if (idx > 0) res[idx - 1] = upT[idx - 1] != null ? { gap: t - upT[idx - 1] } : { pending: true };
      idx++;
      if (idx === seq.length) { done = true; status.textContent = 'Ridică ultima clapă…'; }
      else status.textContent = 'Urmează ' + M.ro(seq[idx]) + ' – nu ridica ' + M.ro(m) + ' înainte!';
      paint(); finish();
    }
    function up(m) {
      const i = heldIdx[m]; if (i == null) return;
      delete heldIdx[m];
      const t = performance.now(); upT[i] = t;
      if (res[i] && res[i].pending) res[i] = { over: t - downT[i + 1] };
      paint(); finish();
    }
    const model = h('button.btn', { type: 'button', onclick: () => { K.releaseAll(); reset('Ascultă modelul: fiecare notă se lipește de următoarea.'); P.play(seq.map((m, i) => ({ t: i, d: 1, m, vis: (on) => K.mark(m, 'on', on) })), 84, () => reset()); } }, 'Ascultă modelul');
    el.append(h('div.stage',
      h('div.row', model, h('button.btn', { type: 'button', onclick: () => { P.stop(); K.releaseAll(); reset(); } }, 'De la capăt'), best),
      h('div.orga-seq', row), status,
      h('div.scroll-x', { style: { maxWidth: '640px' } }, K.el),
      h('p.muted.small', { html: 'Cu tastatura: <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd> <kbd>B</kbd> <kbd>N</kbd> <kbd>M</kbd> <kbd>,</kbd> = Do–Do. Pe ecran tactil folosește două degete. Cu mouse-ul nu poți ține două clape: trage cursorul de pe o clapă pe alta fără să dai drumul butonului.' })));
    reset(); showBest();
  }

  /* ------------------------------------------------------------------ demo-uri de lecție */
  function demoSustain(el) {
    let pv = null;
    const mk = () => { const i = h('i'); return { bar: h('div.orga-meter', i), i }; };
    const a = mk(), b = mk();
    const piano = holdBtn('Ține apăsat: pian', () => {
      pv = A.tone('C4', { type: 'triangle', dur: null, gain: 0.32, attack: 0.004, decay: 2.6, sustain: 0, release: 0.1 });
      a.i.style.transition = 'none'; a.i.style.width = '100%'; void a.i.offsetWidth; a.i.style.transition = 'width 2.6s cubic-bezier(.1,.7,.3,1)'; a.i.style.width = '0%';
    }, () => { if (pv) pv.stop(); pv = null; a.i.style.transition = 'none'; a.i.style.width = '0%'; });
    const organ = holdBtn('Ține apăsat: orgă', () => { E.on('sus', 60, { bars: parseBars('008643210') }); b.i.style.width = '100%'; }, () => { E.off('sus'); b.i.style.width = '0%'; });
    el.append(h('div.card', h('h3', 'Ține clapa și ascultă ce se întâmplă cu sunetul'),
      h('div.grid', h('div.col', piano, a.bar, h('p.muted.small', 'Pianul: ciocănelul lovește coarda, apoi sunetul se stinge singur.')),
        h('div.col', organ, b.bar, h('p.muted.small', 'Orga: aerul curge prin tub cât timp ții clapa. Sunetul rămâne la fel de tare și se taie brusc când ridici degetul.')))));
  }

  function demoStops(el) {
    const stops = [0, 2, 3, 4, 5, 6, 8]; // 16' 8' 4' 2⅔' 2' 1⅗' 1'
    const on = { 2: true };
    const bars = () => BARS.map((b, i) => (on[i] ? (i === 2 ? 8 : 7) : 0));
    const out = h('p.orga-status');
    const say = () => {
      const act = BY_PITCH.filter((i) => on[i]);
      out.textContent = act.length ? 'Apeși Do4 și sună: ' + act.map((i) => roOct(60 + BARS[i].st) + ' (' + BARS[i].ft + ')').join(' + ') : 'Niciun registru tras: orga tace, oricâte clape ai apăsa.';
    };
    const row = h('div.orga-stops');
    stops.forEach((i) => {
      const len = 16 / (BARS[i].r * 2); // lungimea în picioare
      const b = h('button.orga-stop', { type: 'button', 'aria-pressed': on[i] ? 'true' : 'false', 'aria-label': 'Registrul ' + BARS[i].ft + ', ' + BARS[i].name, onclick: () => { on[i] = !on[i]; b.setAttribute('aria-pressed', on[i] ? 'true' : 'false'); E.retune('stops', bars()); say(); } },
        h('span.orga-pipe', { style: { height: 22 + 22 * Math.log2(len) + 'px' } }), h('span.orga-stop-k', BARS[i].ft));
      row.append(b);
    });
    const hold = toggle('Pornește nota Do4', false, (v) => { if (v) { E.on('stops', 60, { bars: bars() }); hold.textContent = 'Oprește nota'; } else { E.off('stops'); hold.textContent = 'Pornește nota Do4'; } });
    el.append(h('div.stage', h('span.orga-lbl', 'Trage registre și ascultă cum se adună'), row, h('div.row', hold), out,
      h('p.muted.small', 'Tubul de două ori mai scurt sună cu o octavă mai sus. Registrele cu fracții (2⅔\', 1⅗\') nu dau Do, ci Sol și Mi: singure sună ciudat, dar peste 8\' se topesc într-o culoare nouă.')));
    say();
  }

  function demoSubst(el) {
    const T = timers();
    const steps = [
      { m: 60, f: '1', t: 'Do cu degetul 1 (policele).' }, { m: 62, f: '2', t: 'Re cu 2. Ridici Do exact când coboară Re.' },
      { m: 64, f: '3', t: 'Mi cu 3.' }, { m: 65, f: '4', t: 'Fa cu 4.' }, { m: 67, f: '5', t: 'Sol cu 5. Ai rămas fără degete, iar gama continuă.' },
      { m: 67, f: '5→1', sub: true, t: 'Substituție: clapa Sol rămâne apăsată; policele alunecă pe ea lângă degetul 5 și îi ia locul, apoi 5 se ridică. Nu se aude nimic.' },
      { m: 69, f: '2', t: 'Mâna e din nou „la început”: La cu 2.' }, { m: 71, f: '3', t: 'Si cu 3.' }, { m: 72, f: '4', t: 'Do cu 4. Opt note legate, fără niciun gol.' },
    ];
    let i = -1;
    const K = kb({ from: 60, to: 72, minW: 40, ro: true, names: 'all' });
    K.el.classList.remove('orga-kb-ro'); K.el.style.height = '130px'; K.el.style.pointerEvents = 'none';
    const out = h('p.orga-status', 'Apasă „Pasul următor” și urmărește cifrele degetelor (1 = police … 5 = degetul mic), mâna dreaptă.');
    const show = () => {
      K.clear('on'); K.hints(null);
      if (i < 0) return;
      const s = steps[i];
      K.mark(s.m, 'on', true); K.keys[s.m].querySelector('.orga-kh').textContent = s.f;
      out.textContent = i + 1 + '/' + steps.length + ' · ' + s.t;
    };
    const go = (n) => {
      const prev = i >= 0 ? steps[i] : null; i = n;
      if (i < 0) { E.off('sub'); show(); return; }
      const s = steps[i];
      if (!prev || prev.m !== s.m || !E.has('sub')) { E.off('sub'); E.on('sub', s.m, { bars: parseBars('008400000') }); }
      show();
    };
    const stop = () => { T.clear(); E.off('sub'); i = -1; show(); out.textContent = 'Gata. Reia pas cu pas și imită mișcarea pe masă.'; };
    const next = h('button.btn.primary', { type: 'button', onclick: () => { T.clear(); if (i >= steps.length - 1) stop(); else go(i + 1); } }, 'Pasul următor');
    const auto = h('button.btn', { type: 'button', onclick: () => { T.clear(); E.off('sub'); i = -1; steps.forEach((s, k) => T.later(() => go(k), k * 800)); T.later(stop, steps.length * 800 + 300); } }, 'Redă tot');
    K.el.querySelectorAll('.orga-kh').forEach((x) => { x.style.display = 'block'; x.style.opacity = '1'; x.style.fontSize = '.95rem'; x.style.fontWeight = '800'; });
    el.append(h('div.stage', h('div.row', next, auto, h('button.btn', { type: 'button', onclick: stop }, 'Oprește')), h('div.scroll-x', K.el), out));
  }

  function demoArtic(el) {
    const P = player();
    const notes = ['C4', 'D4', 'E4', 'F4', 'G4', 'G4', 'A4', 'G4'].map((n) => M.midi(n));
    const kinds = [
      { id: 'legato', label: 'Legato', gate: 1, info: 'Legato: notele se ating. Doar nota repetată (Sol–Sol) trebuie ridicată, altfel a doua nu s-ar auzi.' },
      { id: 'non', label: 'Non-legato', gate: 0.8, info: 'Non-legato: o mică „respirație” între note. Este atingerea obișnuită în muzica barocă.' },
      { id: 'stacc', label: 'Staccato', gate: 0.45, info: 'Staccato: cam jumătate din valoare. Într-o biserică cu ecou, staccato-ul sună aproape legat.' },
      { id: 'accent', label: 'Accent prin durată', gate: 0, info: 'Timpii 1 și 3 sunt ținuți mai lung, ceilalți scurtați: urechea aude accente, deși toate notele au aceeași tărie.' },
    ];
    const roll = h('div.orga-roll'), out = h('p.orga-status', kinds[0].info);
    const gateOf = (k, i) => (k.id === 'accent' ? (i % 2 === 0 ? 0.95 : 0.55) : k.id === 'legato' && notes[i + 1] === notes[i] ? 0.6 : k.gate);
    let cells = [];
    const draw = (k) => {
      roll.replaceChildren(); cells = [];
      notes.forEach((m, i) => { const c = h('i', { style: { left: (i / notes.length) * 100 + '%', width: (gateOf(k, i) / notes.length) * 100 + '%', bottom: 10 + (m - 60) * 7.5 + 'px' } }); cells.push(c); roll.append(c); });
    };
    const btns = h('div.row');
    kinds.forEach((k) => btns.append(h('button.btn', { type: 'button', onclick: () => {
      draw(k); out.textContent = k.info;
      P.play(notes.map((m, i) => ({ t: i, d: 1, m, gate: gateOf(k, i) >= 1 ? 1 : gateOf(k, i), bars: parseBars('008643210'), vis: (on) => cells[i] && cells[i].classList.toggle('on', on) })), 100);
    } }, k.label)));
    draw(kinds[0]);
    el.append(h('div.stage', btns, roll, out, h('p.muted.small', 'Fiecare bară este o notă: lungimea ei arată cât timp ții clapa apăsată din durata scrisă.')));
  }

  function demoManuals(el) {
    const P = player();
    const K2 = kb({ from: 48, to: 67, minW: 22, ro: true, names: 'c' }), K1 = kb({ from: 48, to: 67, minW: 22, ro: true, names: 'c' });
    const mel = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64].map((m, i) => ({ t: i, d: 1, m }));
    mel.push({ t: 12, d: 1.5, m: 64 }, { t: 13.5, d: 0.5, m: 62 }, { t: 14, d: 2, m: 62 });
    const chords = [[0, 4, [48, 52, 55]], [4, 2, [50, 55, 59]], [6, 2, [48, 52, 55]], [8, 4, [48, 52, 55]], [12, 4, [50, 55, 59]]];
    const out = h('p.orga-status', 'Aceeași muzică, trei feluri de a o împărți pe manuale.');
    const build = (solo, acc) => {
      const evs = mel.map((n) => Object.assign({}, n, { bars: parseBars(solo), man: 2, vis: (on) => K2.mark(n.m, 'on', on) }));
      chords.forEach((c) => c[2].forEach((m) => evs.push({ t: c[0], d: c[1], m, bars: parseBars(acc), man: 1, gain: 0.8, vis: (on) => K1.mark(m, 'on', on) })));
      return evs;
    };
    const one = () => {
      const b = parseBars('008400000');
      const evs = mel.map((n) => Object.assign({}, n, { bars: b, man: 1, vis: (on) => K1.mark(n.m, 'on', on) }));
      chords.forEach((c) => c[2].forEach((m) => evs.push({ t: c[0], d: c[1], m, bars: b, man: 0, vis: (on) => K1.mark(m, 'on', on) })));
      return evs;
    };
    const echo = () => {
      const evs = [];
      mel.slice(0, 8).forEach((n) => { evs.push(Object.assign({}, n, { bars: parseBars('508878056'), man: 1, vis: (on) => K1.mark(n.m, 'on', on) })); evs.push({ t: n.t + 8, d: n.d, m: n.m, bars: parseBars('006300000'), man: 2, gain: 0.7, vis: (on) => K2.mark(n.m, 'on', on) }); });
      return evs;
    };
    el.append(h('div.stage',
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => { out.textContent = 'Un singur manual: melodia și acordurile au aceeași culoare și melodia se pierde printre acorduri.'; P.play(one(), 96); } }, 'Un singur manual'),
        h('button.btn.primary', { type: 'button', onclick: () => { out.textContent = 'Două manuale: dreapta cântă solo pe manualul II (Cornet), stânga acompaniază pe manualul I (flaut 8\'). Melodia iese în față fără să apeși mai tare.'; P.play(build('008787600', '006200000'), 96); } }, 'Solo + acompaniament'),
        h('button.btn', { type: 'button', onclick: () => { out.textContent = 'Ecou: fraza tare pe manualul I (Plenum), apoi repetată încet pe manualul II. Așa se face „forte–piano” la orgă.'; P.play(echo(), 96); } }, 'Ecou'),
        h('button.btn', { type: 'button', onclick: () => P.stop() }, 'Oprește')),
      h('span.orga-lbl', 'Manualul II (sus)'), h('div.scroll-x', K2.el),
      h('span.orga-lbl', 'Manualul I (jos)'), h('div.scroll-x', K1.el), out));
  }

  function demoPedal(el) {
    const P = player();
    const Pd = playable({ from: 36, to: 48, minW: 38, ped: true, names: 'all' });
    const exs = [
      { label: 'Vârfuri alternate', notes: ['C2', 'E2', 'D2', 'F2', 'E2', 'G2', 'C2'], feet: 'SDSDSDS', sign: '^^^^^^^', info: 'Stângul și dreptul alternează, numai cu vârful. Stângul rămâne mereu pe nota mai joasă, deci picioarele nu se încrucișează.' },
      { label: 'Vârf și călcâi', notes: ['C2', 'D2', 'E2', 'F2', 'F2', 'E2', 'D2', 'C2'], feet: 'SSDDDDSS', sign: '^oo^^oo^', info: 'Două clape vecine cu același picior: stângul face vârf–călcâi (Do–Re), dreptul călcâi–vârf (Mi–Fa). Glezna pivotează, genunchiul nu se mișcă.' },
    ];
    const grid = h('div.orga-feet'), out = h('p.orga-status', exs[0].info);
    let cells = [];
    const draw = (x) => {
      const n = x.notes.length; cells = [];
      grid.style.gridTemplateColumns = '52px repeat(' + n + ', minmax(0, 1fr))';
      grid.replaceChildren(h('span.l', 'drept'));
      x.notes.forEach((_, i) => grid.append(h('span.s', x.feet[i] === 'D' ? x.sign[i] : '')));
      grid.append(h('span.l', 'nota'));
      x.notes.forEach((nn) => { const c = h('span.n', M.ro(nn)); cells.push(c); grid.append(c); });
      grid.append(h('span.l', 'stâng'));
      x.notes.forEach((_, i) => grid.append(h('span.s', x.feet[i] === 'S' ? x.sign[i] : '')));
    };
    const row = h('div.row');
    exs.forEach((x) => row.append(h('button.btn', { type: 'button', onclick: () => {
      draw(x); out.textContent = x.info; Pd.releaseAll();
      P.play(x.notes.map((nn, i) => ({ t: i, d: 1, m: M.midi(nn), ped: true, vis: (on) => { Pd.mark(M.midi(nn), 'on', on); cells[i] && cells[i].classList.toggle('cur', on); } })), 72);
    } }, x.label)));
    row.append(h('button.btn', { type: 'button', onclick: () => P.stop() }, 'Oprește'));
    draw(exs[0]);
    el.append(h('div.stage', row, grid, out, h('span.orga-lbl', 'Pedalier (Do2–Do3) – apasă și tu'), h('div.scroll-x', { style: { maxWidth: '460px' } }, Pd.el),
      h('p.muted.small', 'Semnul ^ înseamnă vârf, o înseamnă călcâi. Deasupra portativului sunt semnele piciorului drept, dedesubt ale stângului.')));
  }

  const CHORALE = { S: [64, 65, 62, 64], A: [60, 60, 59, 60], T: [55, 57, 55, 55], B: [48, 41, 43, 48] };
  function choraleEvents(voices, bars, pedBars, vis) {
    const evs = [];
    ['S', 'A', 'T', 'B'].forEach((v) => { if (!voices[v]) return; CHORALE[v].forEach((m, i) => evs.push({ t: i * 2, d: i === 3 ? 3 : 2, m, ped: v === 'B', man: v, bars: v === 'B' ? pedBars : bars, vis: vis ? (on) => vis(v, m, on) : null })); });
    return evs;
  }
  function demoChorale(el) {
    const P = player();
    const on = { S: true, A: true, T: true, B: true };
    const K = kb({ from: 48, to: 67, minW: 22, ro: true, names: 'c' }), Pd = kb({ from: 36, to: 48, minW: 30, ped: true, ro: true, names: 'all' });
    const names = { S: 'Sopran', A: 'Alto', T: 'Tenor', B: 'Bas (pedal)' };
    const row = h('div.row');
    Object.keys(names).forEach((v) => row.append(toggle(names[v], true, (x) => { on[v] = x; })));
    const out = h('p.orga-status', 'Alege vocile și apasă „Redă”. Învață întâi basul singur, apoi adaugă câte o voce.');
    const tbl = h('div.scroll-x', h('table.orga-tbl', { style: { color: '#e9efe9' } },
      h('tr', h('th', 'Acord'), h('th', 'I (Do)'), h('th', 'IV (Fa)'), h('th', 'V (Sol)'), h('th', 'I (Do)')),
      ...['S', 'A', 'T', 'B'].map((v) => h('tr', h('td', names[v]), ...CHORALE[v].map((m) => h('td', roOct(m)))))));
    el.append(h('div.stage',
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => {
        if (!Object.keys(on).some((v) => on[v])) { out.textContent = 'Alege cel puțin o voce.'; return; }
        out.textContent = 'Urmărește: vocea comună rămâne pe loc, celelalte merg treaptă cu treaptă, basul sare.';
        P.play(choraleEvents(on, parseBars('008643210'), [8, 5], (v, m, x) => (v === 'B' ? Pd : K).mark(m, 'on', x)), 60);
      } }, 'Redă'), h('button.btn', { type: 'button', onclick: () => P.stop() }, 'Oprește')),
      row, tbl,
      h('span.orga-lbl', 'Manual: sopran + alto în dreapta, tenor în stânga'), h('div.scroll-x', K.el),
      h('span.orga-lbl', 'Pedalier: basul'), h('div.scroll-x', { style: { maxWidth: '420px' } }, Pd.el), out));
  }

  function demoStyles(el) {
    const P = player();
    const all = { S: true, A: true, T: true, B: true };
    const styles = [
      { label: 'Coral liniștit', bars: '008500000', ped: [7, 4], info: "Flaute 8' + 4', pedal 16' + 8' blând. Pentru rugăciune, acompaniament, muzică lentă." },
      { label: 'Plenum baroc', bars: '508878056', ped: [8, 8], info: "Principale 8' 4' 2⅔' 2' plus acute (mixtură), pedal plin. Preludii, fugi, imnuri cântate de toată lumea." },
      { label: 'Solo de Cornet', bars: '008787600', ped: [7, 3], info: "8' 4' 2⅔' 2' 1⅗': terța și cvinta dau culoarea nazală. Bun pentru melodia unui coral ornamentat." },
      { label: 'Romantic', bars: '608620000', ped: [8, 6], info: "Multe fundamentale (16' + 8'), puține acute: sunet cald, „orchestral”, pentru muzica secolului al XIX-lea." },
      { label: 'Gospel', bars: '888000008', ped: [8, 0], trem: true, info: "888000008 la Hammond, cu difuzorul rotativ (Leslie) pornit." },
      { label: 'Jazz', bars: '888000000', ped: [8, 0], info: '888000000: primele trei trăgătoare până la capăt. Sunetul lui Jimmy Smith.' },
    ];
    const out = h('p.orga-status', 'Aceleași patru acorduri (I–IV–V–I), șase registrații.');
    const reg = h('span.orga-reg', '');
    const row = h('div.row');
    styles.forEach((s) => row.append(h('button.btn', { type: 'button', onclick: () => {
      reg.textContent = fmtBars(parseBars(s.bars)); out.textContent = s.info;
      E.setTrem(!!s.trem);
      P.play(choraleEvents(all, parseBars(s.bars), s.ped), 66, () => E.setTrem(false));
    } }, s.label)));
    row.append(h('button.btn', { type: 'button', onclick: () => P.stop() }, 'Oprește'));
    el.append(h('div.stage', row, h('div.row', h('span.orga-lbl', 'Trăgătoare'), reg), out));
    S.onLeave(() => E.setTrem(false));
  }

  /* ------------------------------------------------------------------ lecții */
  const lessons = [
    {
      id: 'cum-functioneaza', title: 'Cum funcționează orga', level: 1, minutes: 6,
      html: `<p>Orga cu tuburi este un instrument de suflat cântat de la clape. Un ventilator electric (pe vremuri foale acționate cu piciorul sau de un ajutor) împinge aer într-un rezervor, iar de acolo în <strong>sumiere</strong>, cutiile pe care stau tuburile. Când apeși o clapă se deschide o supapă și aerul intră în tub; când ridici degetul, supapa se închide și sunetul se oprește pe loc.</p>
<ul><li><strong>Tuburile</strong> sunt de două feluri: <em>labiale</em> (funcționează ca un fluier) și <em>cu ancie</em> (o lamă de metal vibrează, ca la trompetă sau oboi). Fiecare tub dă o singură notă.</li>
<li><strong>Registrul</strong> este un rând întreg de tuburi cu același timbru, câte unul pentru fiecare clapă. Îl pornești trăgând un buton (manubriu) de lângă clape.</li>
<li><strong>Manualele</strong> sunt claviaturile pentru mâini (de obicei 2–3, fiecare cu 56–61 de clape). Fiecare manual are registrele lui.</li>
<li><strong>Pedalierul</strong> este o claviatură mare pentru picioare (30–32 de clape) pe care se cântă basul.</li>
<li><strong>Consola</strong> este locul unde stă organistul: manuale, pedalier, registre.</li></ul>
<p>Cea mai importantă diferență față de pian: <strong>sunetul nu scade</strong>. Nota ține cât ții clapa, la aceeași tărie, și nu contează cât de tare apeși. Tăria și culoarea se aleg din registre, nu din deget.</p>
<p class="note">Rude apropiate: <strong>orga electronică</strong> și <strong>orga Hammond</strong> (1935), care produce sunetul cu roți dințate rotite în fața unor magneți. În loc de registre are nouă <em>trăgătoare</em> (drawbars) – aceeași idee, pe care o vei folosi în tabul „Cântă”.</p>`,
      demo: demoSustain,
    },
    {
      id: 'la-consola', title: 'La consolă: poziția și prima atingere', level: 1, minutes: 5,
      html: `<p>Presupunem că știi deja unde sunt notele pe claviatură (dacă nu, începe cu lecțiile de pian). La orgă se schimbă felul în care stai și apeși.</p>
<ul><li><strong>Banca</strong>: stai la mijlocul ei, destul de în față cât să poți mișca liber picioarele. Înălțimea e bună când vârfurile ating clapele pedalierului fără să le apese, iar coapsele sunt aproape orizontale.</li>
<li><strong>Echilibrul</strong>: picioarele nu te sprijină, pentru că ar cânta. Te ții din spate și din abdomen, cu spatele drept și umerii relaxați.</li>
<li><strong>Mâinile</strong>: degete rotunjite, aproape de clape. Greutatea brațului nu ajută ca la pian: e de ajuns ca degetul să coboare clapa până la capăt.</li>
<li><strong>Încălțămintea</strong>: pantofi cu talpă subțire, netedă și toc mic, ca să simți clapele și să poți folosi și călcâiul.</li></ul>
<p>Clapa de orgă are un „punct” în care se deschide supapa. Tot ce contează sunt două momente: <strong>când</strong> începe nota și <strong>când</strong> se termină. Sfârșitul notei este la fel de important ca începutul, fiindcă se aude limpede.</p>
<p class="note">Exercițiu: în tabul „Cântă”, ține Do, numără rar până la patru și ridică degetul exact pe „patru”. Repetă cu fiecare deget. Ascultă cum se taie sunetul.</p>`,
    },
    {
      id: 'registre', title: 'Registrele și cifrele în picioare', level: 1, minutes: 8,
      html: `<p>Pe fiecare registru scrie un nume și o cifră cu apostrof: 8', 4', 16'. Cifra este lungimea, în <strong>picioare</strong> (un picior ≈ 30 cm), a celui mai lung tub deschis din rând, cel al clapei Do de jos. Ea îți spune la ce înălțime sună registrul:</p>
<table><tr><th>Registru</th><th>Sună</th><th>Apeși Do4, auzi</th></tr>
<tr><td>16'</td><td>cu o octavă mai jos</td><td>Do3</td></tr>
<tr><td>8'</td><td>exact nota scrisă (unison)</td><td>Do4</td></tr>
<tr><td>4'</td><td>cu o octavă mai sus</td><td>Do5</td></tr>
<tr><td>2⅔'</td><td>octavă + cvintă (duodecimă)</td><td>Sol5</td></tr>
<tr><td>2'</td><td>două octave mai sus</td><td>Do6</td></tr>
<tr><td>1⅗'</td><td>două octave + terță mare</td><td>Mi6</td></tr>
<tr><td>1'</td><td>trei octave mai sus</td><td>Do7</td></tr></table>
<p>Regula: <strong>jumătate din lungime = o octavă mai sus</strong>. Registrele cu fracții se numesc <em>alicote</em> (sau mutații): ele întăresc armonicele naturale ale sunetului de 8' – a treia (2⅔'), a cincea (1⅗').</p>
<ul><li><strong>8'</strong> este baza. Aproape orice registrație pe manuale pornește de la un 8'.</li>
<li><strong>4' și 2'</strong> adaugă strălucire; <strong>16'</strong> adaugă greutate (în pedalier este baza).</li>
<li>Alicotele nu se trag singure: fără 8' ai cânta în altă tonalitate.</li></ul>`,
      demo: demoStops,
    },
    {
      id: 'legato', title: 'Atingerea și legato-ul fără pedală de susținere', level: 1, minutes: 8,
      html: `<p>La pian, pedala din dreapta leagă notele în locul tău. Orga nu are așa ceva: pedalele ei sunt clape. O notă se aude <strong>numai cât ții clapa</strong>, deci legato-ul se face în întregime din degete.</p>
<p>Legato la orgă înseamnă: clapa veche se ridică <em>exact în clipa</em> în care cea nouă ajunge jos.</p>
<ul><li>Dacă ridici prea devreme, apare un <strong>gol</strong> – se aude ca o sughițare în melodie.</li>
<li>Dacă ridici prea târziu, cele două note <strong>se suprapun</strong> și sună murdar, ca o disonanță scurtă.</li>
<li>Degetele stau lipite de clape și se mișcă puțin; nu „lovești”, ci schimbi greutatea de pe un deget pe altul.</li></ul>
<p>Exercițiul de mai jos măsoară, în milisecunde, ce se întâmplă între două note. Cântă rar Do–Re–Mi–Fa–Sol cu degetele 1–2–3–4–5 și încearcă să obții „legat” la toate cele patru treceri.</p>
<p class="note">Într-o biserică cu ecou lung, un gol mic se pierde în sală. Într-o cameră fără ecou se aude tot. Învață legato-ul curat și apoi alegi tu cât „aer” lași între note.</p>`,
      demo(el) { legato(el, ['C4', 'D4', 'E4', 'F4', 'G4']); },
    },
    {
      id: 'substitutie', title: 'Substituția de degete', level: 2, minutes: 8,
      html: `<p>Ce faci când melodia continuă, dar ai rămas fără degete și nu ai voie să ridici mâna? Schimbi degetul <strong>pe clapa deja apăsată</strong>, fără ca ea să se ridice. Aceasta este substituția, tehnica de bază a legato-ului la orgă.</p>
<ol><li>Ții nota cu un deget (de exemplu 5).</li>
<li>Aduci alt deget (de exemplu 1) pe aceeași clapă, lângă primul.</li>
<li>Abia când al doilea ține clapa, primul se ridică. Mâna a „mers” mai departe fără niciun sunet.</li></ol>
<p>În partituri se notează cu o liniuță sau un arc între cifre: <strong>5–1</strong>, <strong>4–5</strong>, <strong>3–1</strong>.</p>
<ul><li>Fă schimbul devreme, imediat ce ai apăsat nota, nu în ultima clipă.</li>
<li>La două voci în aceeași mână (terțe, sexte) schimbi pe rând: întâi vocea de sus, apoi cea de jos.</li>
<li>Alte unelte pentru același scop: trecerea policelui pe dedesubt, <em>alunecarea</em> unui deget de pe o clapă neagră pe cea albă vecină și alunecarea policelui de pe o clapă albă pe alta (baza pe una, vârful pe cealaltă).</li></ul>`,
      demo: demoSubst,
    },
    {
      id: 'articulatie', title: 'Articulația: cum „vorbești” fără nuanțe', level: 2, minutes: 7,
      html: `<p>La orgă nu poți cânta o notă mai tare decât alta. Ca muzica să nu sune plat, organistul lucrează cu <strong>durata</strong>: cât de mult ține fiecare notă și cât aer lasă înaintea următoarei.</p>
<ul><li><strong>Legato</strong> – notele se ating. Obișnuit în muzica romantică și în corale lente.</li>
<li><strong>Non-legato</strong> (atingerea „obișnuită” a barocului) – fiecare notă e puțin scurtată, ca silabele rostite limpede. Așa se cântă de regulă Bach și contemporanii lui, dacă nu scrie altceva.</li>
<li><strong>Staccato</strong> – nota ține cam jumătate din valoare.</li>
<li><strong>Nota repetată</strong> trebuie neapărat ridicată înainte de a fi apăsată din nou. O regulă practică, din școala franceză: prima notă pierde cam jumătate din valoare (la valori scurte) sau o pătrime (la valori lungi).</li>
<li><strong>Accentul</strong> se obține ținând nota importantă mai mult și scurtând-o pe cea dinainte: mica pauză face ca nota următoare să pară mai puternică.</li></ul>
<p>Ascultă aceeași frază în patru feluri și urmărește lungimea barelor.</p>`,
      demo: demoArtic,
    },
    {
      id: 'doua-manuale', title: 'Două manuale', level: 2, minutes: 7,
      html: `<p>Fiecare manual comandă un grup propriu de tuburi, cu registrele lui, deci poți pregăti două culori diferite și poți trece de la una la alta într-o clipă. Manualele se numerotează de jos în sus: <strong>I</strong> este de obicei manualul principal (Hauptwerk), <strong>II</strong> un manual mai blând (Pozitiv) sau cel închis într-o cutie cu jaluzele (manual expresiv, Récit), a cărui tărie se reglează cu o pedală de expresie.</p>
<ul><li><strong>Solo + acompaniament</strong>: mâna dreaptă cântă melodia pe un manual cu registrație mai pregnantă, stânga acompaniază pe celălalt, mai încet. Este felul în care orga scoate melodia în față.</li>
<li><strong>Ecou și terase</strong>: aceeași frază tare pe I și încet pe II. Dinamica la orgă merge „în trepte”, nu continuu.</li>
<li><strong>Cuple</strong>: un buton „II/I” face ca manualul I să cânte și registrele manualului II; „I/P” leagă manualul de pedalier.</li>
<li>Mâinile se pot încrucișa sau pot cânta în același registru fără să se încurce, fiindcă sunt pe claviaturi diferite.</li></ul>
<p class="note">Schimbarea de manual se face la sfârșit de frază. Când o mână urcă pe manualul II, palma se ridică puțin și cotul vine în față; privirea rămâne pe partitură.</p>`,
      demo: demoManuals,
    },
    {
      id: 'pedalier', title: 'Pedalierul: vârf și călcâi', level: 2, minutes: 10,
      html: `<p>Pedalierul este o claviatură întreagă, cu clape „albe” lungi și clape „negre” scurte și înălțate, de la Do2 până la Fa4 sau Sol4. În partitură are de obicei portativul lui, al treilea, în cheia Fa. Aproape întotdeauna are tras un registru de <strong>16'</strong>, așa că sună cu o octavă mai jos decât e scris.</p>
<p>Fiecare picior are două „degete”: <strong>vârful</strong>, notat <strong>^</strong>, și <strong>călcâiul</strong>, notat <strong>o</strong> (în unele ediții ∪). Semnele scrise <em>deasupra</em> portativului sunt pentru piciorul drept, cele de <em>dedesubt</em> pentru stângul.</p>
<ul><li>Genunchii stau apropiați, iar mișcarea vine din gleznă, nu din coapsă.</li>
<li>Stângul cântă mai ales jumătatea de jos a pedalierului, dreptul pe cea de sus.</li>
<li>Clapele negre se cântă numai cu vârful.</li>
<li><strong>Vârfuri alternate</strong> (stâng–drept–stâng) este tehnica veche, potrivită pentru Bach și pentru salturi.</li>
<li><strong>Vârf–călcâi</strong> cu același picior leagă două clape vecine: piciorul stâng pune de obicei vârful pe nota de jos și călcâiul pe cea de sus, dreptul invers.</li>
<li>Nu te uita la picioare. Găsești notele pipăind golurile dintre grupurile de clape negre (între Mi–Fa și Si–Do), exact ca la manual.</li></ul>
<p>Și aici se folosește substituția: schimbi vârful cu călcâiul sau un picior cu celălalt pe aceeași clapă ținută.</p>`,
      demo: demoPedal,
    },
    {
      id: 'coral', title: 'Un coral simplu pe patru voci', level: 3, minutes: 12,
      html: `<p>Coralul – imnul cântat de toată biserica – este pâinea zilnică a organistului. Are patru voci: <strong>sopran</strong>, <strong>alto</strong>, <strong>tenor</strong>, <strong>bas</strong>. Împărțirea obișnuită: mâna dreaptă cântă sopranul și alto, stânga tenorul, iar picioarele basul.</p>
<p>Mai jos este cea mai simplă frază posibilă, cadența I–IV–V–I în Do major, cu vocile conduse corect:</p>
<ul><li>nota comună între două acorduri <strong>rămâne pe loc</strong> (alto ține Do de la I la IV; tenorul ține Sol de la V la I) – la orgă chiar o ții legată;</li>
<li>celelalte voci merg la nota cea mai apropiată; de la IV la V toate trei coboară, în timp ce basul urcă (mișcare contrară);</li>
<li>sensibila (Si din alto) urcă la Do.</li></ul>
<p><strong>Cum îl studiezi</strong> (rar, cu metronomul la 60):</p>
<ol><li>basul singur, la pedalier, fără să te uiți;</li>
<li>mâna dreaptă singură (sopran + alto), apoi stânga singură;</li>
<li>perechi: stânga + pedal, dreapta + pedal, cele două mâini;</li>
<li>abia la sfârșit toate patru vocile.</li></ol>
<p class="note">Perechea cea mai grea este stânga + pedal: mâna stângă vrea să facă ce face piciorul. Insistă pe ea.</p>`,
      demo: demoChorale,
    },
    {
      id: 'registratie', title: 'Registrația pentru stiluri diferite', level: 3, minutes: 8,
      html: `<p>Alegerea registrelor este „orchestrația” organistului. Fiecare orgă este altfel, dar câteva principii merg peste tot.</p>
<p><strong>Familiile de registre</strong>: <em>principalele</em> (sunetul tipic de orgă), <em>flautele</em> (rotunde, blânde), <em>coardele</em> (subțiri, de exemplu Gamba, Salicional), <em>anciile</em> (Trompetă, Oboi – pătrunzătoare) și <em>mixturile</em> (mai multe tuburi acute pe o singură clapă, coroana sunetului).</p>
<ul><li>Construiești de jos în sus: 8', apoi 4', apoi 2', apoi mixtura. Aceasta este „piramida” plenului.</li>
<li>Pedalul are aproape mereu 16' + 8' și este cu o treaptă mai plin decât manualul.</li>
<li>Pentru solo: un registru caracteristic (Cornet, Oboi, Trompetă) pe un manual, acompaniament blând (flaut 8') pe celălalt.</li>
<li>16' pe manual îngroașă: evită-l la acorduri dese în registrul grav.</li>
<li>Mai puține registre, bine alese, sună mai clar decât „totul tras”.</li></ul>
<p><strong>La Hammond</strong> registrația se scrie ca un număr de nouă cifre, câte una pentru fiecare trăgător (0–8): <strong>88 8000 000</strong> este sunetul clasic de jazz, <strong>88 8000 008</strong> cel de gospel, iar difuzorul rotativ Leslie adaugă tremolo-ul caracteristic.</p>`,
      demo: demoStyles,
    },
    {
      id: 'piesa', title: 'Prima piesă: „Odă bucuriei” cu pedal ținut', level: 3, minutes: 15,
      html: `<p>Melodia lui Beethoven încape în cinci clape (Do–Sol), deci mâna dreaptă nu se mută deloc: degetele 1–2–3–4–5 stau pe Do–Re–Mi–Fa–Sol. Dedesubt, piciorul stâng ține o <strong>pedală</strong> – o notă lungă de bas peste care se mișcă melodia. Termenul „pedală” din armonie vine chiar de la orgă.</p>
<ol><li><strong>Melodia</strong>: apasă „Urmează lumina” și cântă legato. Atenție la notele repetate (Mi–Mi, Sol–Sol, Do–Do): pe acestea trebuie să le ridici scurt, restul se leagă.</li>
<li><strong>Pedalul</strong>: Do ținut trei măsuri, Sol o măsură; apoi iar Do trei măsuri și, în ultima, Sol doi timpi și Do doi timpi. Schimbă de pe Do pe Sol fără gol: Sol cu piciorul stâng, Do (cel de sus, Do3) cu dreptul – sau invers, cum îți vine mai comod.</li>
<li><strong>Împreună</strong>: numără cu voce tare „1-2-3-4”. Pedalul se schimbă întotdeauna pe „1” (în ultima măsură și pe „3”).</li>
<li><strong>Registrație</strong>: Principal 8' + 4' pe manual, 16' + 8' în pedal. La repetare încearcă Plenum.</li></ol>
<p class="note">În tabul „Cântă” poți cânta cu adevărat ambele părți: pornește „Ține pedala”, apasă Do pe pedalier și cântă melodia deasupra.</p>`,
      demo(el) { songWidget(el, ODE); },
    },
  ];

  /* ------------------------------------------------------------------ tabul „Cântă” */
  function tabPlay(el) {
    let base = 60, latch = S.store.get('orga.latch', true);
    const RP = regPanel();
    const Man = playable({ from: 48, to: 84, minW: 40, names: 'c', label: 'Manual de trei octave' });
    const Ped = playable({ from: 36, to: 48, minW: 38, ped: true, names: 'all', latch: () => latch, label: 'Pedalier de o octavă' });
    const sc = h('div.scroll-x', Man.el);
    const octLbl = h('span.num.small', '');
    const setBase = (b) => {
      base = clamp(b, 48, 72); Man.releaseAll(); Man.showHints();
      octLbl.textContent = 'Z = ' + roOct(base);
      const whitesBefore = ((base - 48) / 12) * 7;
      sc.scrollTo({ left: (whitesBefore / 22) * sc.scrollWidth, behavior: 'auto' });
    };
    typing(Man, () => base, (e) => {
      const t = e.target, slider = t && t.getAttribute && t.getAttribute('role') === 'slider';
      if (!slider && e.key === 'ArrowLeft') { e.preventDefault(); setBase(base - 12); return true; }
      if (!slider && e.key === 'ArrowRight') { e.preventDefault(); setBase(base + 12); return true; }
      return slider && /^[0-8]$/.test(e.key);
    });
    const p16 = toggle("Subbas 16'", E.st.ped[0] > 0, (on) => E.setPed([on ? 8 : 0, E.st.ped[1]]));
    const p8 = toggle("Principal 8'", E.st.ped[1] > 0, (on) => E.setPed([E.st.ped[0], on ? 5 : 0]));
    const bLatch = toggle('Ține pedala', latch, (on) => { latch = on; S.store.set('orga.latch', on); Ped.releaseAll(); });
    const left = h('div.col', RP.el,
      h('div.row', toggle('Tremulant / Leslie', E.st.trem, (on) => E.setTrem(on)), toggle('Ecou de biserică', E.st.rev, (on) => E.setRev(on))));
    const right = h('div.col',
      h('div.row', h('span.orga-lbl', 'Pedalier'), p16, p8, bLatch),
      h('div.scroll-x', { style: { maxWidth: '520px' } }, Ped.el),
      h('p.muted.small', 'Cu „Ține pedala” pornit, o atingere pornește nota de bas și ea rămâne până atingi altă clapă (sau aceeași, ca s-o oprești). Așa îți rămân mâinile libere.'));
    el.append(h('div.stage',
      h('div.orga-stage-grid', left, right),
      h('div.row', h('span.orga-lbl', 'Manual'), h('button.btn', { type: 'button', 'aria-label': 'O octavă mai jos', onclick: () => setBase(base - 12) }, '◀ octavă'), h('button.btn', { type: 'button', 'aria-label': 'O octavă mai sus', onclick: () => setBase(base + 12) }, 'octavă ▶'), octLbl),
      sc));
    setBase(60);
    S.onLeave(() => E.setTrem(false));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cu tastatura'), h('p.small', { html: 'Rândul <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd> <kbd>B</kbd> <kbd>N</kbd> <kbd>M</kbd> sunt clapele albe, <kbd>S</kbd> <kbd>D</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> cele negre. Rândul <kbd>Q</kbd>–<kbd>P</kbd> (cu cifrele deasupra) este octava următoare. <kbd>←</kbd> <kbd>→</kbd> mută octava.' })),
      h('div.card', h('h3', 'Ascultă diferența față de pian'), h('p.small', 'Ține un acord și trage, pe rând, câte un registru: sunetul se schimbă în timp ce clapele rămân apăsate. Glisează degetul peste clape: notele se leagă singure, fără nicio pedală.')),
      h('div.card', h('h3', 'De încercat'), h('p.small', { html: 'Blochează Do în pedal, alege „Flaute 8\' + 4\'” și cântă Mi–Mi–Fa–Sol deasupra. Apoi treci pe „Plenum” fără să ridici mâinile.' }))));
  }

  /* ------------------------------------------------------------------ tabul „Registre” (laborator) */
  function tabLab(el) {
    const cvW = h('canvas.orga-cv', { role: 'img', 'aria-label': 'Forma de undă a registrației curente' });
    const cvS = h('canvas.orga-cv', { role: 'img', 'aria-label': 'Spectrul: tăria fiecărui registru, de la grav la acut' });
    const font = (px, w) => (w || 600) + ' ' + px + 'px ' + (getComputedStyle(document.documentElement).getPropertyValue('--font-body').trim() || 'sans-serif');
    function prep(cv) {
      const w = cv.clientWidth, hh = cv.clientHeight, dpr = window.devicePixelRatio || 1;
      if (!w || !hh) return null;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hh);
      return { g, w, hh };
    }
    function draw() {
      const bars = E.st.bars, amps = bars.map(amp);
      let c = prep(cvW);
      if (c) {
        const { g, w, hh } = c, mid = hh / 2 + 6, N = Math.max(120, Math.floor(w));
        g.strokeStyle = '#33443f'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, mid); g.lineTo(w, mid); g.stroke();
        g.setLineDash([3, 4]); g.beginPath(); g.moveTo(w / 2, 22); g.lineTo(w / 2, hh); g.stroke(); g.setLineDash([]);
        const ys = []; let peak = 0;
        for (let i = 0; i <= N; i++) { const x = (i / N) * 2; let y = 0; for (let k = 0; k < 9; k++) if (amps[k]) y += amps[k] * Math.sin(2 * Math.PI * BARS[k].r * x); ys.push(y); peak = Math.max(peak, Math.abs(y)); }
        const sc = (hh / 2 - 26) / Math.max(1, peak);
        g.strokeStyle = '#e0a443'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
        ys.forEach((y, i) => { const px = (i / N) * w, py = mid - y * sc; i ? g.lineTo(px, py) : g.moveTo(px, py); });
        g.stroke();
        g.fillStyle = '#9db0aa'; g.font = font(11); g.textBaseline = 'top'; g.fillText("Forma de undă · două perioade ale lui 8'", 8, 7);
      }
      c = prep(cvS);
      if (c) {
        const { g, w, hh } = c, top = 26, bot = hh - 34, slot = w / 9, bw = Math.min(26, slot * 0.55);
        g.fillStyle = '#9db0aa'; g.font = font(11); g.textBaseline = 'top'; g.fillText('Spectru · de la grav la acut (apeși Do4)', 8, 7);
        g.strokeStyle = '#33443f'; g.beginPath(); g.moveTo(0, bot + 0.5); g.lineTo(w, bot + 0.5); g.stroke();
        BY_PITCH.forEach((bi, k) => {
          const x = slot * (k + 0.5), v = bars[bi] / 8, bh = v * (bot - top);
          g.fillStyle = '#1d2b28'; g.fillRect(x - bw / 2, top, bw, bot - top);
          g.fillStyle = BARS[bi].col === 'br' ? '#b0683f' : BARS[bi].col === 'bk' ? '#8f9a95' : '#e0a443';
          g.fillRect(x - bw / 2, bot - bh, bw, bh);
          g.textAlign = 'center'; g.fillStyle = '#e9efe9'; g.font = font(11, 700); g.fillText(BARS[bi].ft, x, bot + 4);
          g.fillStyle = '#9db0aa'; g.font = font(10); g.fillText(roOct(60 + BARS[bi].st), x, bot + 18);
          g.textAlign = 'left';
        });
      }
    }
    const RP = regPanel(draw);
    const K = playable({ from: 60, to: 72, minW: 36, names: 'all', label: 'Claviatură de probă' });
    typing(K, () => 60);
    const hold = toggle('Ține Do4', false, (on) => { if (on) E.on('lab', 60); else E.off('lab'); });
    el.append(h('div.stage',
      h('div.orga-stage-grid', h('div.col', RP.el, h('div.row', hold)), h('div.col', cvW, cvS)),
      h('span.orga-lbl', 'Încearcă registrația'), h('div.scroll-x', { style: { maxWidth: '640px' } }, K.el),
      h('p.muted.small', 'Fiecare trăgător adaugă o sinusoidă. Cu un singur registru unda e netedă; cu cât aduni mai multe, cu atât devine mai colțuroasă și sunetul mai strălucitor. Registrația rămâne aceeași și în tabul „Cântă”.')));
    const ro = new ResizeObserver(draw); ro.observe(cvW); ro.observe(cvS);
    S.onLeave(() => ro.disconnect());
    draw();

    const rows = BY_PITCH.map((i) => h('tr', h('td', h('strong', BARS[i].ft)), h('td', BARS[i].name), h('td', '× ' + String(BARS[i].r).replace('.', ',')), h('td', BARS[i].desc), h('td', roOct(60 + BARS[i].st))));
    el.append(h('div.card', h('h3', 'Tabelul registrelor'),
      h('div.scroll-x', h('table.orga-tbl', h('tr', h('th', 'Lungime'), h('th', 'Nume'), h('th', 'Frecvență'), h('th', 'Unde sună'), h('th', 'Do4 devine')), ...rows)),
      h('p.muted.small', "Lungimea unui tub deschis este invers proporțională cu frecvența: 8' împărțit la 3 dă 2⅔', la 5 dă 1⅗'. De aici vin fracțiile.")));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Familiile de tuburi'), h('p.small', { html: '<strong>Principale</strong> – sunetul de bază al orgii (Principal, Octavă, Superoctavă).<br><strong>Flaute</strong> – rotunde, cu puține armonice (Bourdon, Gedackt, Flaut).<br><strong>Coarde</strong> – înguste, cu multe armonice (Gamba, Salicional).<br><strong>Ancii</strong> – Trompetă, Oboi, Fagot, Posaună.<br><strong>Mixturi și alicote</strong> – Mixtură, Nazard 2⅔\', Terță 1⅗\', Cornet.' })),
      h('div.card', h('h3', 'Preseturile, în cifre'), h('table.orga-tbl', ...PRESETS.map((p) => h('tr', h('td', p.name), h('td.num', fmtBars(parseBars(p.bars)))))), h('p.muted.small', "Ordinea cifrelor este cea de la Hammond: 16', 5⅓', 8', 4', 2⅔', 2', 1⅗', 1⅓', 1'.")),
      h('div.card', h('h3', 'Orgă cu tuburi și Hammond'), h('p.small', "La orga cu tuburi un registru este pornit sau oprit și are timbrul lui (un Principal 8' și un Flaut 8' sună diferit la aceeași înălțime). La Hammond fiecare trăgător este un sunet aproape pur, cu nouă trepte de tărie. Aici folosim modelul Hammond, așa că „Principal” și „Flaut” sunt imitații făcute din armonice."))));
  }

  /* ------------------------------------------------------------------ tabul „Antrenament” */
  function tabTrain(el) {
    /* auz: ce registru s-a adăugat? */
    const P = player();
    const SETS = { usor: [0, 3, 4, 5], greu: [0, 1, 3, 4, 5, 6, 7, 8] };
    let level = S.store.get('orga.earLevel', 'usor'); if (!SETS[level]) level = 'usor';
    let q = null, answered = true, ok = 0, total = 0, streak = 0;
    let best = S.store.get('orga.earBest', 0);
    const score = h('span.orga-score', '0 / 0'), info = h('span.muted.small', '');
    const status = h('p.orga-status', { 'aria-live': 'polite' }, "Auzi întâi nota doar cu 8', apoi aceeași notă cu încă un registru. Care s-a adăugat?");
    const answers = h('div.row');
    const baseBars = () => parseBars('008000000');
    const withBars = () => { const b = baseBars(); b[q.i] = 7; return b; };
    const upd = () => { score.textContent = ok + ' / ' + total; info.textContent = 'Serie: ' + streak + ' · Record: ' + best; };
    const playQ = (which) => {
      const evs = [];
      if (which !== 'b') evs.push({ t: 0, d: 1.6, m: q.m, bars: baseBars(), gate: 0.9 });
      if (which !== 'a') evs.push({ t: which === 'b' ? 0 : 2, d: 1.6, m: q.m, bars: withBars(), gate: 0.9 });
      P.play(evs, 96);
    };
    function renderAnswers() {
      answers.replaceChildren();
      SETS[level].forEach((i) => answers.append(h('button.btn', { type: 'button', 'data-i': i, disabled: !q, onclick: () => answer(i) }, BARS[i].ft)));
    }
    function ask() {
      const set = SETS[level];
      let i; do { i = set[Math.floor(Math.random() * set.length)]; } while (q && set.length > 1 && i === q.i);
      q = { i, m: [55, 57, 60, 62, 64][Math.floor(Math.random() * 5)] }; answered = false;
      renderAnswers(); bNew.textContent = 'Ascultă din nou'; bNew.classList.add('primary');
      status.textContent = "Ascultă: întâi 8' singur, apoi 8' plus un registru. Alege răspunsul.";
      playQ('ab');
    }
    function answer(i) {
      if (!q || answered) { if (q) { const b = baseBars(); b[i] = 7; P.play([{ t: 0, d: 1.6, m: q.m, bars: b, gate: 0.9 }], 96); } return; }
      answered = true; total++;
      const good = i === q.i;
      if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set('orga.earBest', best); } } else streak = 0;
      [...answers.children].forEach((b) => { const bi = +b.dataset.i; if (bi === q.i) b.classList.add('on'); });
      status.replaceChildren(h('strong.' + (good ? 'good' : 'bad'), { style: { color: good ? '#7fd6a8' : '#ef8d80' } }, good ? 'Corect! ' : 'Nu chiar. '), 'S-a adăugat ' + BARS[q.i].ft + ' – ' + BARS[q.i].desc + '. Apasă pe butoane ca să compari registrele, apoi „Întrebare nouă”.');
      bNew.textContent = 'Întrebare nouă'; upd();
    }
    const bNew = h('button.btn.primary', { type: 'button', onclick: () => (q && !answered ? playQ('ab') : ask()) }, 'Începe');
    const bA = h('button.btn', { type: 'button', onclick: () => { if (q) playQ('a'); else status.textContent = 'Apasă întâi „Începe”.'; } }, "Doar 8'");
    const bB = h('button.btn', { type: 'button', onclick: () => { if (q) playQ('b'); else status.textContent = 'Apasă întâi „Începe”.'; } }, 'Cu registrul adăugat');
    const lv = h('select.input', { 'aria-label': 'Dificultate', onchange: () => { level = lv.value; S.store.set('orga.earLevel', level); P.stop(); q = null; answered = true; bNew.textContent = 'Începe'; renderAnswers(); status.textContent = level === 'usor' ? "Ușor: 16', 4', 2⅔' sau 2'." : 'Greu: oricare dintre celelalte opt registre.'; } },
      h('option', { value: 'usor' }, 'Ușor (4 registre)'), h('option', { value: 'greu' }, 'Greu (8 registre)'));
    lv.value = level;
    renderAnswers(); upd();
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Auz: ce registru s-a adăugat?'), h('div.row', score, info)),
      h('div.row', bNew, bA, bB, lv), status, answers,
      h('p.muted.small', "Indiciu: 16' coboară și îngroașă; 4' și 2' luminează fără să schimbe nota; 2⅔' și 1⅓' adaugă un Sol „nazal”; 1⅗' adaugă un Mi; 5⅓' face sunetul greu, ca un acord de cvintă.")));

    /* legato */
    const box = h('div.col');
    el.append(h('div.col', h('h3', 'Legato: fără goluri, fără suprapuneri'),
      h('p.muted', 'Cântă șirul de note ținând fiecare clapă până o apeși pe următoarea. Sub 40 ms între note înseamnă legat; peste 280 ms de suprapunere înseamnă că ai ridicat prea târziu.'), box));
    legato(box, ['C4', 'D4', 'E4', 'F4', 'G4', 'F4', 'E4', 'D4', 'C4'], { storeKey: 'orga.legatoBest' });
  }

  /* ------------------------------------------------------------------ tabul „Piese” */
  function tabSongs(el) {
    let cur = null, id = S.store.get('orga.song', SONGS[0].id);
    const box = h('div.col'), row = h('div.row');
    const open = (sid) => {
      const song = SONGS.find((s) => s.id === sid) || SONGS[0];
      id = song.id; S.store.set('orga.song', id);
      if (cur) cur.destroy();
      box.replaceChildren();
      [...row.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'));
      cur = songWidget(box, song);
    };
    SONGS.forEach((s) => row.append(h('button.btn', { type: 'button', 'data-id': s.id, 'aria-pressed': 'false', onclick: () => open(s.id) }, s.title)));
    el.append(row, box);
    open(id);
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cum exersezi'), h('p.small', '1. Ascultă o dată, urmărind clapele. 2. „Urmează lumina” rar, cu grijă la legato. 3. Fără lumină, din memorie, în tabul „Cântă”, cu pedalul blocat pe prima notă de bas.')),
      h('div.card', h('h3', 'Tastatura'), h('p.small', { html: '<kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd> <kbd>B</kbd> <kbd>N</kbd> <kbd>M</kbd> = Do Re Mi Fa Sol La Si, <kbd>,</kbd> = Do de sus, <kbd>.</kbd> = Re de sus. <kbd>G</kbd> = Fa♯ (pentru Psalmul 100).' })),
      h('div.card', h('h3', 'Registrația'), h('p.small', 'Piesele sună cu registrația pe care ai ales-o în „Cântă” sau în „Registre”. Încearcă „Principal” pentru Odă și „Flaute 8\' + 4\'” pentru psalm.'))));
  }

  /* ------------------------------------------------------------------ înregistrare */
  S.register({
    id: 'orga',
    name: 'Orgă',
    family: 'Clape',
    tagline: 'Tuburi, registre și pedalier: sunetul care ține cât ții clapa.',
    intro: 'Orga cu tuburi și ruda ei, orga Hammond. Înveți registrele, legato-ul făcut numai din degete, pedalierul și primul coral, pe o orgă virtuală cu trăgătoare.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'registre', label: 'Registre', render: tabLab },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
    ],
  });
})();
