/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul FLICORN (flicorn soprano în Si♭ / flugelhorn).
   Aplicația afișează nota SCRISĂ; sunetul real este cu un ton (2 semitonuri) mai jos. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'flicorn';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ================= model fizic (la fel ca la trompetă) ================= */
  // Parțialele folosite ale tubului fără pistoane (note scrise).
  const PARTIALS = [
    { n: 2, m: 60 }, { n: 3, m: 67 }, { n: 4, m: 72 }, { n: 5, m: 76 }, { n: 6, m: 79 }, { n: 8, m: 84 },
  ];
  const VALVE_DROP = [2, 1, 3]; // pistonul 1 = −2 semitonuri, 2 = −1, 3 = −3
  const COMBOS = [
    { key: '0', v: [0, 0, 0], drop: 0 }, { key: '2', v: [0, 1, 0], drop: 1 }, { key: '1', v: [1, 0, 0], drop: 2 },
    { key: '1-2', v: [1, 1, 0], drop: 3 }, { key: '2-3', v: [0, 1, 1], drop: 4 }, { key: '1-3', v: [1, 0, 1], drop: 5 },
    { key: '1-2-3', v: [1, 1, 1], drop: 6 },
  ];
  const LOW = 54, HIGH = 84; // Fa♯3 – Do6 scris
  const dropOf = (v) => v.reduce((s, x, i) => s + (x ? VALVE_DROP[i] : 0), 0);
  const vLabel = (v) => { const p = v.map((x, i) => (x ? i + 1 : 0)).filter(Boolean); return p.length ? p.join('-') : '0'; };
  const vSame = (a, b) => a.every((x, i) => !!x === !!b[i]);
  function fingerings(m) {
    const r = [];
    COMBOS.forEach((c) => PARTIALS.forEach((p, pi) => { if (p.m - c.drop === m) r.push({ c, pi }); }));
    return r.sort((a, b) => a.c.drop - b.c.drop);
  }
  const primary = (m) => fingerings(m)[0];

  /* ================= nume de note ================= */
  const pc = (m) => ((m % 12) + 12) % 12;
  const RO_W = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const IN_W = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const RO_F = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const IN_F = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const LET = { Do: 'C', Re: 'D', Mi: 'E', Fa: 'F', Sol: 'G', La: 'A', Si: 'B' };
  const roS = (m) => RO_W[pc(m)], roF = (m) => RO_F[pc(m)];
  const oct = (m) => Math.floor(m / 12) - 1;
  const intl = (m) => IN_W[pc(m)] + oct(m);
  const wFull = (m) => roS(m) + ' (' + intl(m) + ')';
  const sFull = (m) => roF(m - 2) + ' (' + IN_F[pc(m - 2)] + oct(m - 2) + ')';
  const letterOf = (ro) => LET[ro.replace(/[♯♭]/g, '')] + (ro.includes('♯') ? '♯' : ro.includes('♭') ? '♭' : '');

  /* ================= sunet ================= */
  let real = st.get('real', true);
  const pm = (m) => (real ? m - 2 : m); // nota scrisă -> nota redată
  const live = new Set();
  const WAVES = {};
  function wave(kind) {
    const c = A.ctx();
    if (!WAVES[kind]) {
      const p = kind === 'trompeta' ? [1, 0.85, 0.75, 0.62, 0.5, 0.38, 0.28, 0.2, 0.14, 0.1] : [1, 0.62, 0.32, 0.15, 0.07, 0.03, 0.015];
      const re = new Float32Array(p.length + 1), im = new Float32Array(p.length + 1);
      p.forEach((a, i) => (im[i + 1] = a));
      WAVES[kind] = c.createPeriodicWave(re, im);
    }
    return WAVES[kind];
  }
  // Voce de flicorn: undă cu armonice care scad repede (țeavă conică) + trece-jos; opțional „trompeta” (comparație).
  function brass(midi, o = {}) {
    const c = A.ctx(), out = A.out, f = M.freq(midi), t = Math.max(o.when || 0, c.currentTime);
    const kind = o.timbre || 'flicorn', fl = kind === 'flicorn';
    const osc = c.createOscillator(), flt = c.createBiquadFilter(), env = c.createGain();
    const att = o.attack == null ? (fl ? 0.05 : 0.03) : o.attack;
    const g = (o.gain == null ? 0.22 : o.gain) * Math.min(1.3, Math.pow(330 / f, 0.35)) * (fl ? 1 : 0.8);
    osc.setPeriodicWave(wave(kind));
    osc.frequency.setValueAtTime(f * 0.988, t);
    osc.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    const cut = (hz) => (fl ? Math.min(hz * 3.4, 2800) : Math.min(hz * 6, 6000));
    flt.type = 'lowpass'; flt.Q.value = 0.7;
    flt.frequency.setValueAtTime(Math.min(f * 1.3, 900), t);
    flt.frequency.linearRampToValueAtTime(cut(f) * 1.3, t + att * 1.6);
    flt.frequency.setTargetAtTime(cut(f), t + att * 1.6, 0.16);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(g * 1.1, t + att);
    env.gain.setTargetAtTime(g, t + att, 0.1);
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 5; lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(fl ? 6 : 4, t + 0.6, 0.4);
    lfo.connect(lg); lg.connect(osc.detune);
    osc.connect(flt); flt.connect(env); env.connect(out);
    osc.start(t); lfo.start(t);
    if (o.tongue !== false) A.noise({ when: t, dur: 0.05, gain: fl ? 0.02 : 0.03, filter: 'bandpass', freq: fl ? 1200 : 1900, q: 0.7 });
    let stopped = false;
    const voice = {
      stop(at) {
        if (stopped) return; stopped = true;
        const s = Math.max(at || 0, c.currentTime);
        env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, 0.04);
        try { osc.stop(s + 0.35); lfo.stop(s + 0.35); } catch (e) {}
      },
      // legato: schimbă înălțimea fără atac nou
      freqAt(m2, when) {
        if (stopped) return;
        const w = Math.max(when || 0, c.currentTime), f2 = M.freq(m2);
        osc.frequency.cancelScheduledValues(w); osc.frequency.setTargetAtTime(f2, w, 0.012);
        flt.frequency.cancelScheduledValues(w); flt.frequency.setTargetAtTime(cut(f2), w, 0.03);
        env.gain.setTargetAtTime(g * 0.65, w, 0.008); env.gain.setTargetAtTime(g, w + 0.03, 0.03);
      },
    };
    live.add(voice);
    osc.onended = () => { live.delete(voice); try { env.disconnect(); lfo.disconnect(); } catch (e) {} };
    return voice;
  }
  function hush() { live.forEach((v) => v.stop()); }
  // notă scurtă (nota SCRISĂ m)
  function blip(m, dur, o = {}) { const v = brass(pm(m), o); v.stop(A.now() + (dur || 0.8)); return v; }

  const cleanups = [];
  function runCleanups() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { console.error(e); } } hush(); }
  function cleanup(fn) { if (!cleanups.includes(fn)) cleanups.push(fn); S.onLeave(runCleanups); }
  function timers() {
    const ids = [];
    const api = { at(ms, fn) { ids.push(setTimeout(fn, Math.max(0, ms))); }, clear() { ids.forEach(clearTimeout); ids.length = 0; } };
    cleanup(api.clear);
    return api;
  }

  /* ================= redare de secvențe ================= */
  // seq: [{m (nota scrisă sau null = pauză), b (bătăi)}]. Returnează {stop()}.
  function playSeq(seq, bpm, legato, onNote, onEnd, timbre) {
    A.ctx();
    const spb = 60 / bpm, t0 = A.now() + 0.1, tm = timers();
    let t = 0, run = null;
    const flush = (end) => { if (run) { run.v.stop(run.end); run = null; } };
    seq.forEach((n, i) => {
      const ts = t0 + t * spb, te = t0 + (t + n.b) * spb;
      if (n.m != null) {
        if (legato) {
          if (!run) run = { v: brass(pm(n.m), { when: ts, timbre }), end: te - 0.04 };
          else { run.v.freqAt(pm(n.m), ts); run.end = te - 0.04; }
        } else {
          const v = brass(pm(n.m), { when: ts, timbre }); v.stop(te - Math.min(0.09, n.b * spb * 0.2));
        }
      } else flush();
      const del = (ts - A.now()) * 1000;
      tm.at(del, () => onNote && onNote(i, n));
      t += n.b;
    });
    flush();
    tm.at((t0 + t * spb - A.now()) * 1000 + 60, () => { onNote && onNote(-1); onEnd && onEnd(); });
    return { stop() { tm.clear(); hush(); onNote && onNote(-1); onEnd && onEnd(); } };
  }

  /* ================= stil ================= */
  if (!document.getElementById('flicorn-style')) {
    const style = document.createElement('style');
    style.id = 'flicorn-style';
    style.textContent = `
.flicorn-seg{display:inline-flex;align-self:flex-start;max-width:100%;border:1px solid var(--line);border-radius:9px;overflow:hidden;flex-wrap:wrap}
.flicorn-seg button{border:0;background:var(--surface);color:var(--ink);padding:8px 12px;min-height:40px;font-weight:600;cursor:pointer;font-size:.9rem}
.flicorn-seg button+button{border-left:1px solid var(--line)}
.flicorn-seg button[aria-pressed="true"]{background:var(--brass-soft);box-shadow:inset 0 -3px 0 var(--brass)}
.stage .flicorn-seg{border-color:var(--stage-line)}
.stage .flicorn-seg button{background:transparent;color:var(--stage-ink)}
.stage .flicorn-seg button+button{border-color:var(--stage-line)}
.stage .flicorn-seg button[aria-pressed="true"]{background:#3a2e17;box-shadow:inset 0 -3px 0 #e0a443}
.flicorn-vd{display:inline-flex;gap:4px;vertical-align:middle}
.flicorn-vd i{width:20px;height:20px;border-radius:50%;border:2px solid var(--muted);display:grid;place-items:center;font:700 .7rem var(--font-body);font-style:normal;color:var(--muted)}
.flicorn-vd i.on{background:var(--brass);border-color:var(--brass);color:var(--surface)}
.flicorn-vd.mini i{width:9px;height:9px;border-width:1.5px;font-size:0}
.stage .flicorn-vd i{border-color:#7f948d;color:#9db0aa}
.stage .flicorn-vd i.on{background:#e0a443;border-color:#e0a443;color:#14201e}
.flicorn-read{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:center}
.flicorn-big{font:700 2.4rem var(--font-display);line-height:1}
.flicorn-valves{display:flex;gap:14px;flex-wrap:wrap}
.flicorn-valve{width:68px;height:84px;border-radius:14px 14px 34px 34px;border:2px solid #7f948d;background:#1d2b28;color:var(--stage-ink);font:700 1.5rem var(--font-display);cursor:pointer;touch-action:none;user-select:none;position:relative}
.flicorn-valve::after{content:"";position:absolute;left:50%;top:-10px;width:18px;height:10px;margin-left:-9px;background:#d9e2dd;border-radius:4px 4px 0 0;transition:transform .07s}
.flicorn-valve[aria-pressed="true"]{background:#e0a443;border-color:#e0a443;color:#14201e;transform:translateY(8px)}
.flicorn-valve:focus-visible,.flicorn-blow:focus-visible{outline:3px solid #f8dfa0;outline-offset:2px}
.flicorn-blow{min-height:64px;min-width:150px;font-size:1.05rem;touch-action:none;user-select:none}
.flicorn-blow.on{background:#e0a443!important;color:#14201e!important;border-color:#e0a443!important}
.flicorn-notes{display:flex;gap:4px;padding-bottom:6px;width:max-content}
.flicorn-notes button{min-width:46px;min-height:44px;border-radius:8px;border:1px solid var(--stage-line);background:transparent;color:var(--stage-ink);font-weight:600;font-size:.78rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:2px 4px}
.flicorn-notes button.acc{background:#13201e}
.flicorn-notes button.cur{background:#3a2e17;border-color:#e0a443}
.flicorn-chips{display:flex;flex-wrap:wrap;gap:6px}
.flicorn-chip{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:44px;padding:6px 6px;border:1px solid var(--line);border-radius:8px;background:var(--surface);font-weight:700;font-size:.82rem;cursor:pointer;color:var(--ink)}
.flicorn-chip small{font-weight:500;color:var(--muted);font-size:.68rem}
.flicorn-chip.cur{background:var(--brass-soft);border-color:var(--brass);box-shadow:0 0 0 2px var(--brass)}
.flicorn-chip.rest{opacity:.5}
.flicorn-table{border-collapse:collapse;width:100%;font-size:.9rem}
.flicorn-table th,.flicorn-table td{padding:6px 10px;border-bottom:1px solid var(--line);text-align:left}
.flicorn-table tr.acc td{background:var(--brass-soft)}
.flicorn-table button{min-height:36px;padding:2px 10px}
.flicorn-bar{height:14px;border-radius:7px;background:var(--line);overflow:hidden}
.flicorn-bar>i{display:block;height:100%;width:0;background:var(--brass)}
.flicorn-q{font:700 1.6rem var(--font-display)}
.flicorn-ans{display:flex;flex-wrap:wrap;gap:8px}
.flicorn-ans .btn{min-width:64px}
`;
    document.head.append(style);
  }

  /* ================= componente ================= */
  const dots = (v, cls) => h('span.flicorn-vd' + (cls ? '.' + cls : ''), { 'aria-label': 'piston ' + vLabel(v) }, v.map((x, i) => h('i' + (x ? '.on' : ''), cls === 'mini' ? '' : String(i + 1))));
  const seg = (opts, cur, on) => {
    const box = h('div.flicorn-seg', { role: 'group' });
    opts.forEach(([id, label]) => box.append(h('button', { type: 'button', 'aria-pressed': String(id === cur), onclick: () => { [...box.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); box.querySelector('[data-id="' + id + '"]').setAttribute('aria-pressed', 'true'); on(id); }, 'data-id': id }, label)));
    return box;
  };
  const realToggle = () => {
    const cb = h('input', { type: 'checkbox', checked: real, onchange: () => { real = cb.checked; st.set('real', real); } });
    return h('label.row.small', { style: { gap: '6px' } }, cb, 'Redă la sunetul real (Si♭, cu un ton mai jos decât nota scrisă)');
  };

  // Instrumentul cântabil: ambușură + 3 pistoane + suflu. o.picker = claviatură cromatică, o.keys = tastatură.
  function rig(el, o = {}) {
    let pi = 1, v = [0, 0, 0], voice = null, mode = 'toggle';
    const note = () => PARTIALS[pi].m - dropOf(v);
    const big = h('div.flicorn-big'), sub = h('div.small.muted'), dotsBox = h('div'), info = h('div.small');
    const valveBtns = [0, 1, 2].map((i) => h('button.flicorn-valve', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Pistonul ' + (i + 1) }, String(i + 1)));
    const partBox = seg(PARTIALS.map((p, i) => [String(i), roS(p.m) + oct(p.m)]), '1', (id) => { pi = +id; upd(); });
    const pick = h('div.flicorn-notes');
    const noteBtns = [];
    for (let m = LOW; m <= HIGH; m++) {
      const b = h('button', { type: 'button', class: [1, 3, 6, 8, 10].includes(pc(m)) ? 'acc' : '', 'aria-label': wFull(m), onclick: () => { const f = primary(m); pi = f.pi; v = f.c.v.slice(); upd(); if (!voice) blip(m, 0.7); } }, h('span', roS(m)), h('span.muted', { style: { fontSize: '.65rem' } }, intl(m)));
      noteBtns.push([m, b]); pick.append(b);
    }
    function upd() {
      const m = note();
      valveBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(!!v[i])));
      [...partBox.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === pi)));
      big.textContent = roS(m) + ' ' + oct(m);
      sub.textContent = 'scris ' + wFull(m) + '  ·  se aude ' + sFull(m);
      dotsBox.replaceChildren(dots(v));
      const fs = fingerings(m);
      info.textContent = 'Pistoane: ' + vLabel(v) + (dropOf(v) ? ' (tubul se lungește cu ' + dropOf(v) + ' semiton' + (dropOf(v) > 1 ? 'uri' : '') + ')' : ' (tub liber)') + ' · parțiala ' + PARTIALS[pi].n + (fs[0] && fs[0].pi === pi && vSame(fs[0].c.v, v) ? ' · digitația standard' : fs.length ? ' · alternativă; standard: ' + vLabel(fs[0].c.v) : '');
      noteBtns.forEach(([mm, b]) => b.classList.toggle('cur', mm === m));
      if (voice) voice.freqAt(pm(m));
      if (o.onChange) o.onChange(m, v.slice(), pi);
    }
    const setV = (i, on) => { v[i] = on ? 1 : 0; upd(); };
    valveBtns.forEach((b, i) => {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (mode === 'hold') setV(i, 1); else setV(i, !v[i]); });
      const rel = () => { if (mode === 'hold' && v[i]) setV(i, 0); };
      b.addEventListener('pointerup', rel); b.addEventListener('pointerleave', rel); b.addEventListener('pointercancel', rel);
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) setV(i, !v[i]); } });
    });
    const start = () => { if (voice) return; voice = brass(pm(note()), { timbre: o.timbre }); blow.classList.add('on'); };
    const stop = () => { if (!voice) return; voice.stop(); voice = null; blow.classList.remove('on'); };
    const blow = h('button.btn.flicorn-blow', { type: 'button', 'aria-pressed': 'false' }, 'Suflă (ține apăsat)');
    blow.addEventListener('pointerdown', (e) => { e.preventDefault(); start(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => blow.addEventListener(ev, stop));
    blow.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); } });
    blow.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    cleanup(() => { voice = null; });
    if (o.keys) {
      const kd = (e) => {
        if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) return;
        const k = e.key;
        if (['1', '2', '3'].includes(k) && !e.repeat) { const i = +k - 1; if (mode === 'hold') setV(i, 1); else setV(i, !v[i]); }
        else if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); pi = Math.max(0, Math.min(5, pi + (k === 'ArrowUp' ? 1 : -1))); upd(); }
        else if (k === ' ' && e.target === document.body) { e.preventDefault(); if (!e.repeat) start(); }
      };
      const ku = (e) => {
        if (mode === 'hold' && ['1', '2', '3'].includes(e.key)) setV(+e.key - 1, 0);
        if (e.key === ' ') stop();
      };
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
      cleanup(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });
    }
    const modeSeg = seg([['toggle', 'Pistoane: comutare'], ['hold', 'Pistoane: ținere']], 'toggle', (id) => { mode = id; v = [0, 0, 0]; upd(); });
    const stage = h('div.stage',
      h('div.flicorn-read', big, h('div.col', { style: { gap: '4px' } }, sub, info), dotsBox),
      h('div.small.muted', 'Ambușura (înălțimea „parțialei”, de la relaxat la strâns) – alege nota liberă pe care o cânți fără pistoane:'),
      partBox,
      h('div.small.muted', 'Pistoanele coboară sunetul: 1 = −2 semitonuri, 2 = −1, 3 = −3.'),
      h('div.row', { style: { gap: '18px', alignItems: 'flex-end' } }, h('div.flicorn-valves', valveBtns), blow),
      o.picker ? h('div.small.muted', 'Sau alege direct o notă (se potrivesc singure pistoanele și ambușura):') : null,
      o.picker ? h('div.scroll-x', pick) : null,
      h('div.row', modeSeg, realToggle()),
      o.keys ? h('div.small.muted', h('kbd', '1'), ' ', h('kbd', '2'), ' ', h('kbd', '3'), ' pistoane · ', h('kbd', '↑'), h('kbd', '↓'), ' ambușura · ', h('kbd', 'Spațiu'), ' suflă') : null);
    el.append(stage);
    upd();
    return { set(m) { const f = primary(m); pi = f.pi; v = f.c.v.slice(); upd(); } };
  }

  // Gamă: tabel + redare
  const SCALES = [
    { id: 'do', label: 'Do major', root: 60, steps: [0, 2, 4, 5, 7, 9, 11, 12], names: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'], sig: 'fără alterații' },
    { id: 'fa', label: 'Fa major', root: 65, steps: [0, 2, 4, 5, 7, 9, 11, 12], names: ['Fa', 'Sol', 'La', 'Si♭', 'Do', 'Re', 'Mi', 'Fa'], sig: '1 bemol (Si♭)' },
    { id: 'sib', label: 'Si♭ major', root: 58, steps: [0, 2, 4, 5, 7, 9, 11, 12], names: ['Si♭', 'Do', 'Re', 'Mi♭', 'Fa', 'Sol', 'La', 'Si♭'], sig: '2 bemoli (Si♭, Mi♭)' },
    { id: 'mib', label: 'Mi♭ major', root: 63, steps: [0, 2, 4, 5, 7, 9, 11, 12], names: ['Mi♭', 'Fa', 'Sol', 'La♭', 'Si♭', 'Do', 'Re', 'Mi♭'], sig: '3 bemoli (Si♭, Mi♭, La♭)' },
    { id: 'sol', label: 'Sol major', root: 67, steps: [0, 2, 4, 5, 7, 9, 11, 12], names: ['Sol', 'La', 'Si', 'Do', 'Re', 'Mi', 'Fa♯', 'Sol'], sig: '1 diez (Fa♯)' },
    { id: 're', label: 'Re major', root: 62, steps: [0, 2, 4, 5, 7, 9, 11, 12], names: ['Re', 'Mi', 'Fa♯', 'Sol', 'La', 'Si', 'Do♯', 'Re'], sig: '2 diezi (Fa♯, Do♯)' },
    { id: 'lam', label: 'La minor (naturală)', root: 57, steps: [0, 2, 3, 5, 7, 8, 10, 12], names: ['La', 'Si', 'Do', 'Re', 'Mi', 'Fa', 'Sol', 'La'], sig: 'fără alterații' },
    { id: 'solm', label: 'Sol minor (naturală)', root: 67, steps: [0, 2, 3, 5, 7, 8, 10, 12], names: ['Sol', 'La', 'Si♭', 'Do', 'Re', 'Mi♭', 'Fa', 'Sol'], sig: '2 bemoli (Si♭, Mi♭)' },
    { id: 'pent', label: 'Pentatonică Do', root: 60, steps: [0, 2, 4, 7, 9, 12], names: ['Do', 'Re', 'Mi', 'Sol', 'La', 'Do'], sig: 'cinci sunete, fără Fa și Si' },
    { id: 'cro', label: 'Cromatică de la Do', root: 60, steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], names: null, sig: 'toate cele 12 semitonuri' },
  ];
  function scaleSeq(sc, down) {
    const up = sc.steps.map((s) => sc.root + s);
    const notes = down ? up.concat(up.slice(0, -1).reverse()) : up;
    return notes;
  }
  function scalePlayer(el, o = {}) {
    let sc = SCALES.find((x) => x.id === (o.id || 'do')), bpm = 80, legato = false, run = null, down = true;
    const chips = h('div.flicorn-chips'), head = h('div.small'), tbl = h('div.scroll-x');
    function nameOf(i) { return sc.names ? sc.names[i] : roS(sc.root + sc.steps[i]); }
    function draw() {
      const notes = scaleSeq(sc, false);
      chips.replaceChildren();
      notes.forEach((m, i) => {
        const f = primary(m);
        const c = h('button.flicorn-chip', { type: 'button', 'aria-label': nameOf(i) + ' ' + intl(m) + ', pistoane ' + vLabel(f.c.v), onclick: () => blip(m, 0.8) }, nameOf(i), h('small', letterOf(nameOf(i))), dots(f.c.v, 'mini'), h('small', vLabel(f.c.v)));
        chips.append(c);
      });
      head.textContent = 'Scris: ' + sc.label + ' (' + sc.sig + '). Se aude: ' + sFull(sc.root).replace(/ \(.*/, '') + (sc.id === 'lam' || sc.id === 'solm' ? ' minor' : sc.id === 'pent' || sc.id === 'cro' ? '' : ' major') + ', cu un ton mai jos.';
    }
    const mark = (i) => { [...chips.children].forEach((c, k) => c.classList.toggle('cur', k === i)); };
    const btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Cântă gama');
    function toggle() {
      if (run) { run.stop(); return; }
      const notes = scaleSeq(sc, down), n0 = sc.steps.length;
      const seq = notes.map((m) => ({ m, b: 1 }));
      btn.textContent = 'Oprește';
      run = playSeq(seq, bpm, legato, (i) => mark(i < 0 ? -1 : i < n0 ? i : 2 * n0 - 2 - i), () => { run = null; btn.textContent = 'Cântă gama'; });
    }
    cleanup(() => { run = null; });
    const sel = h('select.input', { 'aria-label': 'Gama', onchange: () => { if (run) run.stop(); sc = SCALES.find((x) => x.id === sel.value); draw(); } }, SCALES.map((x) => h('option', { value: x.id, selected: x.id === sc.id }, x.label)));
    const tempo = h('input', { type: 'range', min: 40, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +tempo.value; tl.textContent = bpm + ' BPM'; } });
    const tl = h('span.num', bpm + ' BPM');
    const lg = h('input', { type: 'checkbox', onchange: () => { legato = lg.checked; } });
    const dn = h('input', { type: 'checkbox', checked: true, onchange: () => { down = dn.checked; } });
    el.append(h('div.card.col', o.select ? h('label.field', 'Alege gama', sel) : null, head, h('div.scroll-x', chips),
      h('div.row', btn, tempo, tl, h('label.small.row', { style: { gap: '6px' } }, lg, 'legato'), h('label.small.row', { style: { gap: '6px' } }, dn, 'și la coborâre')),
      h('p.small.muted', 'Atinge o notă ca s-o auzi. Sub fiecare notă: pistoanele (0 = niciunul).')));
    draw();
  }

  // Piese
  const q = 1, e8 = 0.5, hf = 2, dq = 1.5, w4 = 4;
  const SONGS = [
    { id: 'oda', title: 'Oda bucuriei (Beethoven, tema, domeniu public)', tempo: 84, legato: true,
      notes: [[64, q], [64, q], [65, q], [67, q], [67, q], [65, q], [64, q], [62, q], [60, q], [60, q], [62, q], [64, q], [64, dq], [62, e8], [62, hf],
        [64, q], [64, q], [65, q], [67, q], [67, q], [65, q], [64, q], [62, q], [60, q], [60, q], [62, q], [64, q], [62, dq], [60, e8], [60, hf]] },
    { id: 'frere', title: 'Frère Jacques (cântec tradițional francez)', tempo: 92, legato: false,
      notes: [[60, q], [62, q], [64, q], [60, q], [60, q], [62, q], [64, q], [60, q], [64, q], [65, q], [67, hf], [64, q], [65, q], [67, hf],
        [67, e8], [69, e8], [67, e8], [65, e8], [64, q], [60, q], [67, e8], [69, e8], [67, e8], [65, e8], [64, q], [60, q], [60, q], [55, q], [60, hf], [60, q], [55, q], [60, hf]] },
    { id: 'miel', title: 'Mary avea un mielușel (Mary Had a Little Lamb, tradițional)', tempo: 96, legato: false,
      notes: [[64, q], [62, q], [60, q], [62, q], [64, q], [64, q], [64, hf], [62, q], [62, q], [62, hf], [64, q], [67, q], [67, hf],
        [64, q], [62, q], [60, q], [62, q], [64, q], [64, q], [64, q], [64, q], [62, q], [62, q], [64, q], [62, q], [60, w4]] },
    { id: 'steluta', title: 'Twinkle, twinkle (melodie tradițională, „Ah! vous dirai-je, maman”)', tempo: 88, legato: true,
      notes: [[60, q], [60, q], [67, q], [67, q], [69, q], [69, q], [67, hf], [65, q], [65, q], [64, q], [64, q], [62, q], [62, q], [60, hf],
        [67, q], [67, q], [65, q], [65, q], [64, q], [64, q], [62, hf], [67, q], [67, q], [65, q], [65, q], [64, q], [64, q], [62, hf],
        [60, q], [60, q], [67, q], [67, q], [69, q], [69, q], [67, hf], [65, q], [65, q], [64, q], [64, q], [62, q], [62, q], [60, hf]] },
    { id: 'original', title: 'Cântec lent pentru ton cald (motiv ORIGINAL, pentru legato)', tempo: 66, legato: true,
      notes: [[60, hf], [64, hf], [67, 3], [null, 1], [65, hf], [64, hf], [62, hf], [60, 4], [67, hf], [69, hf], [67, 3], [null, 1], [64, hf], [62, hf], [64, hf], [60, 4]] },
  ];
  function songPlayer(el, ids) {
    const list = SONGS.filter((s) => !ids || ids.includes(s.id));
    let song = list[0], bpm = song.tempo, legato = song.legato, run = null, stepI = 0;
    const chips = h('div.flicorn-chips'), title = h('h3'), btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Cântă piesa');
    const seq = () => song.notes.map(([m, b]) => ({ m, b }));
    function draw() {
      title.textContent = song.title;
      chips.replaceChildren();
      song.notes.forEach(([m, b], i) => {
        if (m == null) { chips.append(h('span.flicorn-chip.rest', 'pauză', h('small', b + ' b'))); return; }
        const f = primary(m);
        chips.append(h('button.flicorn-chip', { type: 'button', 'aria-label': wFull(m) + ', pistoane ' + vLabel(f.c.v), onclick: () => blip(m, 0.7) }, roS(m), h('small', IN_W[pc(m)] + oct(m) + ' · ' + b + (b === 1 ? ' bătaie' : ' b')), dots(f.c.v, 'mini'), h('small', vLabel(f.c.v))));
      });
    }
    const mark = (i) => { [...chips.children].forEach((c, k) => c.classList.toggle('cur', k === i)); };
    function toggle() {
      if (run) { run.stop(); return; }
      btn.textContent = 'Oprește';
      run = playSeq(seq(), bpm, legato, (i) => mark(i), () => { run = null; btn.textContent = 'Cântă piesa'; });
    }
    cleanup(() => { run = null; });
    const sel = h('select.input', { 'aria-label': 'Piesa', onchange: () => { if (run) run.stop(); song = list.find((s) => s.id === sel.value); bpm = song.tempo; tempo.value = bpm; tl.textContent = bpm + ' BPM'; legato = song.legato; lg.checked = legato; stepI = 0; draw(); } }, list.map((s) => h('option', { value: s.id }, s.title)));
    const tempo = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +tempo.value; tl.textContent = bpm + ' BPM'; } });
    const tl = h('span.num', bpm + ' BPM');
    const lg = h('input', { type: 'checkbox', checked: legato, onchange: () => { legato = lg.checked; } });
    const step = h('button.btn', { type: 'button', onclick: () => {
      const ms = song.notes.map((n, i) => [n, i]).filter(([n]) => n[0] != null);
      if (stepI >= ms.length) stepI = 0;
      const [n, i] = ms[stepI]; mark(i); blip(n[0], n[1] * 60 / bpm); stepI++;
    } }, 'Pas cu pas (notă cu notă)');
    el.append(h('div.card.col', list.length > 1 ? h('label.field', 'Alege piesa', sel) : null, title,
      h('p.small.muted', 'Note SCRISE (Do major, se aud cu un ton mai jos, în Si♭). Sub fiecare notă: pistoanele. Durata în bătăi (b).'),
      h('div.scroll-x', chips),
      h('div.row', btn, step, tempo, tl, h('label.small.row', { style: { gap: '6px' } }, lg, 'legato (suflu continuu)'))));
    draw();
  }

  // Compară timbre: flicorn vs trompetă
  function timbreDemo(el) {
    const notes = [60, 64, 67, 64, 60].map((m) => ({ m, b: 1.5 }));
    const mk = (label, timbre) => h('button.btn', { type: 'button', onclick: () => { hush(); playSeq(notes, 60, true, null, null, timbre); } }, label);
    el.append(h('div.card.col', h('p.small.muted', 'Aceeași melodie (Do–Mi–Sol–Mi–Do), cântată legato cu două timbre simulate. Trompeta e aici doar pentru comparație.'),
      h('div.row', mk('Ascultă flicornul (cald, rotund)', 'flicorn'), mk('Compară cu trompeta (strălucitoare)', 'trompeta'), h('button.btn', { type: 'button', onclick: hush }, 'Oprește')), realToggle()));
  }

  /* ================= LECȚII ================= */
  function partsDemo(el) {
    const PARTS = [
      ['Piesa bucală', 'Pe ea buzele vibrează (bâzâie). La flicorn este adâncă, în formă de pâlnie (conică), ceea ce ajută la sunetul cald.'],
      ['Țeava de acordaj', 'Se trage ușor afară sau se împinge înăuntru ca să ajustezi accordajul general.'],
      ['Pistoanele (1, 2, 3)', 'Trei valve cu piston. Fiecare deschide un tub suplimentar și coboară sunetul: 1 = −2 semitonuri, 2 = −1, 3 = −3.'],
      ['Culisele de acordaj', 'Tuburi în formă de U pentru fiecare piston; se pot ajusta fin de profesor sau de reparator.'],
      ['Pavilionul', 'Evazarea largă din capăt. La flicorn țeava se lărgește treptat pe aproape toată lungimea (țeavă conică), iar pavilionul e orientat în sus sau în față, după model.'],
      ['Valvă de golire (apă)', 'Conține condens; se golește apăsând-o și suflând aer, nu pe scenă sau pe covor.'],
    ];
    const out = h('p.note', PARTS[0][1]);
    el.append(h('div.card.col', h('div.row', PARTS.map(([n, d]) => h('button.btn', { type: 'button', onclick: () => { out.textContent = n + ' — ' + d; } }, n))), out));
  }
  function breathDemo(el) {
    let t0 = 0, run = null, voice = null;
    const bar = h('i'), lab = h('div.num', '0,0 s'), best = h('div.small.muted', 'Cel mai lung sunet ținut: ' + (st.get('long', 0)).toFixed(1).replace('.', ',') + ' s');
    const goal = 8;
    const b = h('button.btn.primary.flicorn-blow', { type: 'button' }, 'Ține o notă (apasă și ține)');
    const start = () => {
      if (voice) return; voice = brass(pm(67), {}); t0 = performance.now(); b.classList.add('on');
      const tick = () => { const s = (performance.now() - t0) / 1000; lab.textContent = s.toFixed(1).replace('.', ',') + ' s'; bar.style.width = Math.min(100, s / goal * 100) + '%'; run = requestAnimationFrame(tick); };
      tick();
    };
    const stop = () => {
      if (!voice) return; voice.stop(); voice = null; cancelAnimationFrame(run); b.classList.remove('on');
      const s = (performance.now() - t0) / 1000;
      if (s > st.get('long', 0)) { st.set('long', s); best.textContent = 'Cel mai lung sunet ținut: ' + s.toFixed(1).replace('.', ',') + ' s (record nou!)'; }
    };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); start(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop));
    b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); } });
    b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    cleanup(() => { cancelAnimationFrame(run); voice = null; });
    el.append(h('div.card.col', h('p.small.muted', 'Obiectiv: Sol scris ținut ' + goal + ' secunde, cu sunet egal. Inspiră adânc, în abdomen, înainte.'), b, h('div.flicorn-bar', bar), lab, best));
  }
  function transpDemo(el) {
    const out = h('p.note', 'Atinge o notă scrisă.');
    const row = h('div.flicorn-chips');
    [60, 62, 64, 65, 67, 69, 71, 72].forEach((m) => row.append(h('button.flicorn-chip', { type: 'button', onclick: () => { blip(m, 0.9); out.textContent = 'Citești ' + wFull(m) + ' → apeși ' + vLabel(primary(m).c.v) + ' → se aude ' + sFull(m) + '.'; } }, roS(m), h('small', intl(m)))));
    el.append(h('div.card.col', row, out, realToggle()));
  }
  function legatoDemo(el) {
    const seq = [60, 62, 64, 62, 60].map((m) => ({ m, b: 1 }));
    el.append(h('div.card.col', h('p.small.muted', 'Aceleași note, două moduri: fiecare notă cu limba („tu-tu-tu”) sau legato (un singur suflu, schimbi doar pistoanele).'),
      h('div.row', h('button.btn', { type: 'button', onclick: () => { hush(); playSeq(seq, 80, false); } }, 'Articulat (cu limba)'), h('button.btn', { type: 'button', onclick: () => { hush(); playSeq(seq, 80, true); } }, 'Legato'), h('button.btn', { type: 'button', onclick: hush }, 'Oprește'))));
  }
  function seriesDemo(el) {
    const b = h('button.btn.primary', { type: 'button', onclick: () => { hush(); const s = PARTIALS.map((p) => ({ m: p.m, b: 1 })); playSeq(s, 70, true); } }, 'Glisează legato prin toată seria liberă');
    const r = h('div.flicorn-chips', PARTIALS.map((p) => h('button.flicorn-chip', { type: 'button', onclick: () => blip(p.m, 1) }, roS(p.m) + oct(p.m), h('small', 'parțiala ' + p.n))));
    el.append(h('div.card.col', r, b));
  }

  const lessons = [
    { id: 'instrument', title: 'Cunoaște flicornul și ține-l corect', level: 1, minutes: 6,
      html: '<p>Flicornul soprano (în engleză <em>flugelhorn</em>) este un instrument din familia alămurilor, ca trompeta, dar cu <strong>țeava conică</strong> (se lărgește treptat) și o piesă bucală mai adâncă. Rezultatul este un sunet mai <strong>cald și mai rotund</strong>. Cel mai des este acordat în <strong>Si♭</strong>, are <strong>trei pistoane</strong> și aceleași digitații ca trompeta.</p><ul><li>Stai drept, cu umerii relaxați, instrumentul la nivelul gurii (nu lași capul să cadă spre el).</li><li>Mâna stângă susține instrumentul; mâna dreaptă stă curbată peste pistoane, cu degetele 1-2-3 pe vârfuri, nu întinse.</li><li>Degetul mic al dreptei stă (dacă există) în cârlig sau liber, fără să strângă.</li></ul><p>Atinge părțile de mai jos.</p>',
      demo: partsDemo },
    { id: 'sunet', title: 'Primul sunet: buzele vibrează, aerul susține', level: 1, minutes: 8,
      html: '<p>Sunetul se naște din <strong>vibrația buzelor</strong> în piesa bucală, nu din „suflat tare”. Pașii:</p><ol><li>Zâmbește puțin, apoi închide buzele ca la litera „m”; colțurile rămân ferme.</li><li>Inspiră pe lângă piesa bucală, apoi suflă aer rapid și cald, ca și cum ai spune „tu”. Buzele bâzâie.</li><li>Pune piesa bucală în centrul buzelor; presiunea e ușoară, nu o lipi de dinți.</li></ol><p>Începe cu <strong>Sol</strong> (fără pistoane, la mijloc). Apasă și ține butonul de mai jos, ca și cum ai sufla. Încearcă apoi timbrul cald al flicornului în loc de cel strălucitor al trompetei, pentru a-l recunoaște.</p>',
      demo(el) { rig(el, { keys: false }); } },
    { id: 'armonice', title: 'Ambușura și seria armonică liberă', level: 1, minutes: 8,
      html: '<p>Fără niciun piston apăsat poți cânta mai multe note, doar schimbând ambușura (tensiunea buzelor și viteza aerului). Sunt <strong>parțiale</strong> ale aceluiași tub. În note scrise, sunt: <strong>Do – Sol – Do – Mi – Sol – Do</strong> (Do grav, Sol, Do, Mi, Sol, Do înalt).</p><p>Pentru o notă mai înaltă strângi puțin buzele și accelerezi aerul; pentru una mai joasă relaxezi. Distanțele nu sunt egale: de la Do la Sol e o cvintă, de la Sol la Do o cvartă, apoi se strâng tot mai mult. Fă mai întâi „lip slurs” lente (Sol–Do–Sol) fără piston.</p>',
      demo: seriesDemo },
    { id: 'pistoane', title: 'Cele trei pistoane și combinațiile lor', level: 1, minutes: 9,
      html: '<p>Fiecare piston trimite aerul printr-un tub în plus și <strong>coboară sunetul</strong>:</p><table class="flicorn-table"><tr><th>Piston</th><th>Coboară cu</th></tr><tr><td>2</td><td>1 semiton</td></tr><tr><td>1</td><td>2 semitonuri (1 ton)</td></tr><tr><td>1-2 sau 3</td><td>3 semitonuri</td></tr><tr><td>2-3</td><td>4 semitonuri</td></tr><tr><td>1-3</td><td>5 semitonuri</td></tr><tr><td>1-2-3</td><td>6 semitonuri</td></tr></table><p>Cu cele 7 combinații (0, 2, 1, 1-2, 2-3, 1-3, 1-2-3) și parțialele seriei obții toate notele cromatice. Combinațiile cu 3 (1-3, 1-2-3) tind să sune puțin prea sus; se corectează cu ambușura sau cu culisele, mai ales în registrul mediu.</p><p>Mai jos: apasă pistoanele și alege parțiala; instrumentul îți arată nota rezultată.</p>',
      demo(el) { rig(el, { picker: true, keys: true }); } },
    { id: 'prima-gama', title: 'Prima gamă: Do major', level: 1, minutes: 9,
      html: '<p>Cu pistoanele combinate pe parțialele 2-3-4 poți cânta o gamă întreagă, de la Do scris până la Do din octava următoare. Digitațiile pentru Do major (scrise):</p><p><strong>Do 0 · Re 1-3 · Mi 1-2 · Fa 1 · Sol 0 · La 1-2 · Si 2 · Do 0</strong></p><p>Ascultă cu atenție ritmul egal și fă tranzițiile curate: degetele coboară și urcă <em>simultan</em>. Cântă gama încet, apoi mărește tempo-ul.</p>',
      demo(el) { scalePlayer(el, { id: 'do' }); } },
    { id: 'transpozitie', title: 'Transpoziția în Si♭: ce scrii și ce se aude', level: 1, minutes: 7,
      html: '<p>Flicornul în Si♭ este un instrument <strong>transpozitor</strong>. Când citești (și cânți) un <strong>Do</strong> scris, apar în aer sunetul <strong>Si♭</strong>, adică cu <strong>un ton (2 semitonuri) mai jos</strong>. De aceea unele partituri sunt scrise special pentru Si♭ (cu 2 semitonuri mai sus decât sunetul real).</p><p>Practic: nu transpui în minte. Citești nota scrisă și îți amintești digitația ei. Dacă cânți cu pianul sau cu alte instrumente în „do”, ele trebuie să cânte cu un ton mai jos față de tine (sau tu cu un ton mai sus față de partitura lor).</p><p>Atinge notele și vezi relația scris–sunet.</p>',
      demo: transpDemo },
    { id: 'legato', title: 'Atac, legato și acoperire de ton', level: 2, minutes: 9,
      html: '<p>Două stiluri de bază:</p><ul><li><strong>Articulat</strong>: începi fiecare notă cu limba, ca și cum ai pronunța „tu” sau „du”.</li><li><strong>Legato</strong>: aerul curge fără oprire; schimbi nota doar prin pistoane sau, pe seria armonică, prin ambușură („lip slur”). Limba nu atinge.</li></ul><p>Flicornul se potrivește bine legato: sunetul lui blând valorifică frazele lungi. Începe fiecare piesă cu atac moale (pronunță „du”), evită „tu” sec.</p>',
      demo: legatoDemo },
    { id: 'respiratie', title: 'Respirația și susținerea sunetului', level: 2, minutes: 8,
      html: '<p>Fraza muzicală se cântă dintr-un singur suflu. Exerciții:</p><ol><li>Inspiră pe 4 timpi, ține sunet 8 timpi, repetă.</li><li>Nu ridica umerii; senzația este de „umplere” a spatelui și abdomenului.</li><li>Păstrează presiunea aerului constantă; sunetul nu trebuie să se clatine sau să scadă la sfârșit.</li></ol><p>Țintă: Sol scris ținut 8 secunde, drept și egal.</p>',
      demo: breathDemo },
    { id: 'game', title: 'Game în mai multe tonalități', level: 2, minutes: 11,
      html: '<p>Gamele te învață digitațiile în toate contextele. După Do major, urmează gamele apropiate: <strong>Fa major</strong> (1 bemol), <strong>Si♭ major</strong> (2 bemoli), <strong>Sol major</strong> (1 diez) și gama minoră <strong>La minor</strong> (natural).</p><p>Notă: cifrele sunt note SCRISE; cu „redare la sunetul real” bifat auzi cu un ton mai jos. Alege o gamă, ascult-o, apoi cântă tu cu același tempo.</p>',
      demo(el) { scalePlayer(el, { id: 'fa', select: true }); } },
    { id: 'piesa1', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 12,
      html: '<p>Tema lui Beethoven este perfectă pentru început: se mișcă în trepte, în Do major (scris), cu note din prima octavă a gamei. Pașii: întâi citește notele și digitațiile, apoi folosește „Pas cu pas”, apoi cântă cu tempo mic, în final legato, fraze de câte patru măsuri.</p><p>Ritm: 4 timpi pe măsură; două fraze, a doua se termină pe Do.</p>',
      demo(el) { songPlayer(el, ['oda']); } },
    { id: 'piese-scurte', title: 'Melodii simple: articulat și legato', level: 2, minutes: 10,
      html: '<p>Trei melodii scurte din folclorul european, cunoscute, pentru a exersa fraza: <em>Frère Jacques</em>, <em>Mary avea un mielușel</em> și <em>Twinkle, twinkle</em>. Alternează articulat cu legato la fiecare repetare.</p><p>Mai jos găsești și un motiv lent <strong>original</strong> pentru exercițiul de sunet cald.</p>',
      demo(el) { songPlayer(el, ['frere', 'miel', 'steluta', 'original']); } },
    { id: 'timbru', title: 'Timbrul flicornului: ton cald și dinamică', level: 3, minutes: 9,
      html: '<p>Țeava conică și piesa bucală adâncă dau flicornului un sunet mai <strong>blând</strong> și mai <strong>rotund</strong> decât trompetei, cu mai puține armonice înalte. Folosește-l pentru melodii lirice, cântate cu aer cald și atac moale.</p><p>Exercițiu: cântă aceeași frază de trei ori, <em>piano</em>, <em>mezzoforte</em>, <em>forte</em>, fără să schimbi culoarea sunetului. Dinamica vine din aer, nu din presiunea piesei pe buze. Reține: pe flicorn, la dinamici mari sunetul poate deveni aspru dacă forțezi.</p>',
      demo: timbreDemo },
  ];

  /* ================= TABURI ================= */
  function tabPlay(el) {
    el.append(h('p.muted', 'Instrumentul virtual: alege ambușura, apasă pistoanele și suflă. Poți cânta și direct note cromatice.'));
    rig(el, { picker: true, keys: true });
  }

  // Antrenament
  function tabTrain(el) {
    const POOLS = [['mid', 'Do4–Do5 (naturale)'], ['chr', 'Do4–Do5 (cromatic)'], ['all', 'Tot registrul']];
    let pool = st.get('pool', 'mid'), game = st.get('game', 'fing');
    const poolList = () => {
      const r = [];
      const lo = pool === 'all' ? LOW : 60, hi = pool === 'all' ? HIGH : 72;
      for (let m = lo; m <= hi; m++) if (pool === 'chr' || pool === 'all' || ![1, 3, 6, 8, 10].includes(pc(m))) r.push(m);
      return r;
    };
    const rand = (a) => a[Math.floor(Math.random() * a.length)];
    const box = h('div.card.col');
    const timer = timers();
    const GAMES = [['fing', 'Digitația notei'], ['ear', 'Ce notă aud?'], ['cmp', 'Mai sus sau mai jos?']];
    function best(g) { return st.get('best.' + g + '.' + pool, 0); }
    function round(g, N, makeQ) {
      let i = 0, score = 0, done = false;
      function next() {
        if (i >= N) {
          const b = best(g), nb = Math.max(b, score); st.set('best.' + g + '.' + pool, nb);
          box.replaceChildren(h('div.flicorn-q', 'Scor: ' + score + ' / ' + N), h('p', score === N ? 'Perfect!' : score >= N * 0.7 ? 'Foarte bine.' : 'Mai exersează: mai ai de lucrat la digitații.'), h('p.small.muted', 'Record pentru acest set: ' + nb + ' / ' + N), h('button.btn.primary', { type: 'button', onclick: () => round(g, N, makeQ) }, 'Joacă din nou'));
          return;
        }
        i++;
        makeQ(box, i, N, (ok) => { if (ok) score++; return score; }, next);
      }
      next();
    }
    function fing(boxEl, i, N, mark, next) {
      const m = rand(poolList());
      const v = [0, 0, 0];
      const vb = [0, 1, 2].map((k) => h('button.btn', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Pistonul ' + (k + 1), style: { minWidth: '56px', minHeight: '56px', fontSize: '1.2rem' }, onclick: () => { v[k] = v[k] ? 0 : 1; vb[k].setAttribute('aria-pressed', String(!!v[k])); } }, String(k + 1)));
      const fb = h('p'), go = h('button.btn.primary', { type: 'button' }, 'Verifică');
      let checked = false;
      go.onclick = () => {
        if (checked) { next(); return; }
        checked = true;
        const ok = fingerings(m).some((f) => vSame(f.c.v, v));
        mark(ok);
        fb.className = ok ? 'good' : 'bad';
        fb.textContent = ok ? 'Corect!' : 'Nu. Digitația standard pentru ' + wFull(m) + ' este: ' + vLabel(primary(m).c.v) + '.';
        go.textContent = i >= N ? 'Vezi scorul' : 'Următoarea';
      };
      boxEl.replaceChildren(h('div.small.muted', 'Întrebarea ' + i + ' din ' + N + ' · record ' + best('fing') + '/' + N), h('div.flicorn-q', 'Cum se cântă ' + wFull(m) + '?'), h('div.row', vb), h('div.row', go, h('button.btn', { type: 'button', onclick: () => blip(m, 0.8) }, 'Ascultă nota')), fb);
    }
    function ear(boxEl, i, N, mark, next) {
      const m = rand(poolList());
      const ans = h('div.flicorn-ans'), fb = h('p'), nxt = h('button.btn.primary', { type: 'button', style: { display: 'none' }, onclick: next }, i >= N ? 'Vezi scorul' : 'Următoarea');
      let answered = false;
      RO_W.forEach((nm, p) => ans.append(h('button.btn', { type: 'button', onclick: () => {
        if (answered) return; answered = true;
        const ok = p === pc(m); mark(ok);
        fb.className = ok ? 'good' : 'bad';
        fb.textContent = ok ? 'Corect, ' + wFull(m) + '.' : 'Era ' + wFull(m) + '.';
        nxt.style.display = '';
      } }, nm)));
      boxEl.replaceChildren(h('div.small.muted', 'Întrebarea ' + i + ' din ' + N + ' · record ' + best('ear') + '/' + N), h('div.flicorn-q', 'Ce notă scrisă aud?'),
        h('div.row', h('button.btn', { type: 'button', onclick: () => blip(m, 1) }, 'Ascultă din nou'), h('button.btn', { type: 'button', onclick: () => blip(60, 1) }, 'Referință: Do scris')), ans, fb, nxt);
      timer.at(150, () => blip(m, 1));
    }
    function cmp(boxEl, i, N, mark, next) {
      const lst = poolList(), a = rand(lst);
      let b = a; while (b === a) b = rand(lst.filter((x) => Math.abs(x - a) <= 7 && x !== a));
      const fb = h('p'), nxt = h('button.btn.primary', { type: 'button', style: { display: 'none' }, onclick: next }, i >= N ? 'Vezi scorul' : 'Următoarea');
      let answered = false;
      const play = () => { hush(); playSeq([{ m: a, b: 1 }, { m: b, b: 1 }], 70, false); };
      const pick = (first) => () => {
        if (answered) return; answered = true;
        const ok = (a > b) === first; mark(ok);
        fb.className = ok ? 'good' : 'bad';
        fb.textContent = (ok ? 'Corect. ' : 'Nu. ') + 'Au fost ' + wFull(a) + ' apoi ' + wFull(b) + '.';
        nxt.style.display = '';
      };
      boxEl.replaceChildren(h('div.small.muted', 'Întrebarea ' + i + ' din ' + N + ' · record ' + best('cmp') + '/' + N), h('div.flicorn-q', 'Care notă este mai înaltă?'),
        h('div.row', h('button.btn', { type: 'button', onclick: play }, 'Ascultă din nou')), h('div.row', h('button.btn', { type: 'button', onclick: pick(true) }, 'Prima'), h('button.btn', { type: 'button', onclick: pick(false) }, 'A doua')), fb, nxt);
      timer.at(150, play);
    }
    const MAP = { fing, ear, cmp };
    function start() { hush(); timer.clear(); round(game, 8, MAP[game]); }
    const gseg = seg(GAMES, game, (id) => { game = id; st.set('game', id); start(); });
    const pseg = seg(POOLS, pool, (id) => { pool = id; st.set('pool', id); start(); });
    el.append(h('div.col', h('div.row', gseg), h('div.row', h('span.small.muted', 'Notele:'), pseg), box, realToggle()));
    start();
  }

  // Digitații
  function tabChart(el) {
    const rows = [];
    for (let m = HIGH; m >= LOW; m--) {
      const fs = fingerings(m), f = fs[0], alt = fs.slice(1).map((x) => vLabel(x.c.v)).join(', ') || '—';
      rows.push(h('tr' + ([1, 3, 6, 8, 10].includes(pc(m)) ? '.acc' : ''), h('td', h('strong', roS(m)), ' ', h('span.muted', intl(m))), h('td', sFull(m)), h('td', dots(f.c.v, 'mini'), ' ', vLabel(f.c.v)), h('td', 'parțiala ' + PARTIALS[f.pi].n), h('td', alt), h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + wFull(m), onclick: () => blip(m, 0.8) }, '▶'))));
    }
    const table = h('table.flicorn-table', h('thead', h('tr', ['Notă scrisă', 'Se aude', 'Pistoane', 'Ambușură', 'Alternativă', ''].map((x) => h('th', x)))), h('tbody', rows));
    const comboRows = COMBOS.map((c) => h('tr', h('td', dots(c.v, 'mini'), ' ', c.key), h('td', c.drop + ' semiton' + (c.drop === 1 ? '' : 'uri')), h('td', PARTIALS.map((p) => roS(p.m - c.drop) + oct(p.m - c.drop)).join(' · '))));
    el.append(h('div.col',
      h('p.muted', 'Digitațiile sunt cele ale trompetei, la flicorn în Si♭. Notele sunt cele SCRISE; coloana „Se aude” arată sunetul real, cu un ton mai jos. Rândurile colorate sunt alterațiile (note cu diez sau bemol).'),
      h('div.scroll-x', table),
      h('h3', 'Fiecare combinație și notele ei'),
      h('p.small.muted', 'Fiecare combinație de pistoane dă o serie de note prin schimbarea ambușurii. Alternativele (digitații pe o altă parțială) se folosesc de regulă în pasaje rapide sau în trilluri; intonația lor poate fi mai puțin sigură, deci verifică întâi cu profesorul.'),
      h('div.scroll-x', h('table.flicorn-table', h('thead', h('tr', ['Pistoane', 'Coboară', 'Notele (de la parțiala 2 la 8, scris)'].map((x) => h('th', x)))), h('tbody', comboRows)))));
  }

  function tabScales(el) {
    el.append(h('p.muted', 'Alege o gamă, vezi digitațiile și ascult-o. Notele sunt scrise; se aud cu un ton mai jos.'));
    scalePlayer(el, { id: 'do', select: true });
  }
  function tabSongs(el) {
    el.append(h('p.muted', 'Piese simple din domeniul public sau tradiționale, plus un motiv original. Urmărește notele și pistoanele pe măsură ce sună.'));
    songPlayer(el);
  }

  S.register({
    id: ID,
    name: 'Flicorn',
    family: 'Suflători',
    tagline: 'Flicornul soprano în Si♭: trompeta cu sunet cald și rotund, aceleași trei pistoane.',
    intro: 'Flicornul (flugelhorn) are țeavă conică și sunet moale, ideal pentru melodii lirice. Digitațiile sunt cele ale trompetei, iar nota scrisă se aude cu un ton mai jos.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'game', label: 'Game', render: tabScales },
      { id: 'piese', label: 'Piese', render: tabSongs },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
    ],
  });
})();
