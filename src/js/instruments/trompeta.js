/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul TROMPETĂ (în Si♭).
   Aplicația afișează nota SCRISĂ; sunetul real este cu un ton (2 semitonuri) mai jos. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'trompeta';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ================= model fizic ================= */
  // Parțialele folosite ale tubului fără pistoane (note scrise). Parțiala 7 (Si♭ prea jos) nu se folosește.
  const PARTIALS = [
    { n: 2, m: 60, nick: 'Do grav' }, { n: 3, m: 67, nick: 'Sol' }, { n: 4, m: 72, nick: 'Do' },
    { n: 5, m: 76, nick: 'Mi' }, { n: 6, m: 79, nick: 'Sol înalt' }, { n: 8, m: 84, nick: 'Do înalt' },
  ];
  const VALVE_DROP = [2, 1, 3]; // pistonul 1 = −2 semitonuri, 2 = −1, 3 = −3
  // Cele 7 combinații, de la cea mai scurtă țeavă la cea mai lungă.
  const COMBOS = [
    { key: '0', v: [0, 0, 0], drop: 0 }, { key: '2', v: [0, 1, 0], drop: 1 }, { key: '1', v: [1, 0, 0], drop: 2 },
    { key: '1-2', v: [1, 1, 0], drop: 3 }, { key: '2-3', v: [0, 1, 1], drop: 4 }, { key: '1-3', v: [1, 0, 1], drop: 5 },
    { key: '1-2-3', v: [1, 1, 1], drop: 6 },
  ];
  const LOW = 54, HIGH = 84; // Fa♯3 – Do6 scris
  const TUBE_CM = 148;
  const dropOf = (v) => v.reduce((s, x, i) => s + (x ? VALVE_DROP[i] : 0), 0);
  const vLabel = (v) => { const p = v.map((x, i) => (x ? i + 1 : 0)).filter(Boolean); return p.length ? p.join('-') : '0'; };
  const vSpoken = (v) => (vLabel(v) === '0' ? 'niciun piston' : 'pistoanele ' + vLabel(v));
  // Toate digitațiile posibile pentru o notă scrisă; prima este cea standard (țeava cea mai scurtă).
  function fingerings(m) {
    const r = [];
    COMBOS.forEach((c) => PARTIALS.forEach((p, pi) => { if (p.m - c.drop === m) r.push({ c, pi }); }));
    return r.sort((a, b) => a.c.drop - b.c.drop);
  }
  const primary = (m) => fingerings(m)[0];

  /* ================= nume de note ================= */
  const RO_F = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const IN_F = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const pc = (m) => ((m % 12) + 12) % 12;
  const isAcc = (m) => [1, 3, 6, 8, 10].includes(pc(m));
  // Note scrise: ortografia obișnuită la trompetă (Do♯, Mi♭, Fa♯, Sol♯, Si♭).
  const RO_W = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const IN_W = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const W_FLAT = (m) => pc(m) === 3 || pc(m) === 10;
  const roS = (m) => RO_W[pc(m)], roF = (m) => RO_F[pc(m)];
  const both = (m) => (isAcc(m) ? M.RO[pc(m)] + ' / ' + roF(m) : roS(m));
  const intl = (m) => IN_W[pc(m)] + (Math.floor(m / 12) - 1);
  const intlF = (m) => IN_F[pc(m)] + (Math.floor(m / 12) - 1);
  const wFull = (m) => roS(m) + ' (' + intl(m) + ')';
  const sFull = (m) => roF(m - 2) + ' (' + intlF(m - 2) + ')'; // sunetul real al notei scrise m

  /* ================= sunet ================= */
  let real = st.get('real', true);
  const pm = (m) => (real ? m - 2 : m); // nota scrisă -> nota redată
  const live = new Set();
  // Voce de alamă: dinte de fierăstrău -> trece-jos al cărui cutoff urmează atacul -> anvelopă.
  function brass(midi, o = {}) {
    const c = A.ctx(), out = A.out, f = M.freq(midi), t = Math.max(o.when || 0, c.currentTime);
    const osc = c.createOscillator(), flt = c.createBiquadFilter(), env = c.createGain();
    const att = o.attack == null ? 0.035 : o.attack;
    const g = (o.gain == null ? 0.2 : o.gain) * Math.min(1.25, Math.pow(330 / f, 0.35));
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f * (o.scoop ? 0.94 : 0.985), t);
    osc.frequency.exponentialRampToValueAtTime(f, t + (o.scoop ? 0.16 : 0.045));
    const cut = (hz) => Math.min(hz * 4.2, 4600);
    flt.type = 'lowpass'; flt.Q.value = 1.1;
    flt.frequency.setValueAtTime(Math.min(f * 1.4, 1200), t);
    flt.frequency.linearRampToValueAtTime(Math.min(f * 7, 6800), t + att * 1.6);
    flt.frequency.setTargetAtTime(cut(f), t + att * 1.6, 0.14);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(g * 1.15, t + att);
    env.gain.setTargetAtTime(g, t + att, 0.09);
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(5, t + 0.7, 0.4);
    lfo.connect(lg); lg.connect(osc.detune);
    osc.connect(flt); flt.connect(env); env.connect(out);
    osc.start(t); lfo.start(t);
    if (o.tongue !== false) A.noise({ when: t, dur: 0.045, gain: 0.03, filter: 'bandpass', freq: 1900, q: 0.7 });
    let stopped = false;
    const voice = {
      stop(at) {
        if (stopped) return; stopped = true;
        const s = Math.max(at || 0, c.currentTime);
        env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, 0.035);
        try { osc.stop(s + 0.3); lfo.stop(s + 0.3); } catch (e) {}
      },
      // legato: schimbă înălțimea fără atac nou (lip slur / piston apăsat în timpul suflului)
      freqAt(m2, when) {
        if (stopped) return;
        const w = Math.max(when || 0, c.currentTime), f2 = M.freq(m2);
        osc.frequency.cancelScheduledValues(w); osc.frequency.setTargetAtTime(f2, w, 0.011);
        flt.frequency.cancelScheduledValues(w); flt.frequency.setTargetAtTime(cut(f2), w, 0.03);
        env.gain.setTargetAtTime(g * 0.6, w, 0.008); env.gain.setTargetAtTime(g, w + 0.028, 0.03);
      },
    };
    live.add(voice);
    osc.onended = () => { live.delete(voice); try { env.disconnect(); lfo.disconnect(); } catch (e) {} };
    return voice;
  }
  function hush() { live.forEach((v) => v.stop()); }
  const piano = (m, o = {}) => A.tone(M.freq(m), Object.assign({ partials: [1, 0.5, 0.28, 0.14, 0.07], attack: 0.006, decay: 0.9, sustain: 0.12, dur: 1.1, release: 0.3, gain: 0.3 }, o));

  /* curățenie: timere, listeneri, sunete ținute */
  const cleanups = [];
  function runCleanups() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { console.error(e); } } hush(); }
  function cleanup(fn) { if (fn !== hush && !cleanups.includes(fn)) cleanups.push(fn); S.onLeave(runCleanups); }
  function raf(fn) { let id = 0, on = true; const step = (ts) => { if (!on) return; fn(ts); if (on) id = requestAnimationFrame(step); }; id = requestAnimationFrame(step); const stop = () => { on = false; cancelAnimationFrame(id); }; cleanup(stop); return stop; }

  /* ================= stil ================= */
  if (!document.getElementById('trompeta-style')) {
    const css = `
.trompeta-seg{display:inline-flex;align-self:flex-start;max-width:100%;border:1px solid var(--line);border-radius:9px;overflow:hidden;flex-wrap:wrap}
.trompeta-seg button{border:0;background:var(--surface);color:var(--ink);padding:8px 12px;min-height:40px;font-weight:600;cursor:pointer;font-size:.9rem}
.trompeta-seg button+button{border-left:1px solid var(--line)}
.trompeta-seg button[aria-pressed="true"]{background:var(--brass-soft);box-shadow:inset 0 -3px 0 var(--brass)}
.stage .trompeta-seg{border-color:var(--stage-line)}
.stage .trompeta-seg button{background:transparent;color:var(--stage-ink)}
.stage .trompeta-seg button+button{border-color:var(--stage-line)}
.stage .trompeta-seg button[aria-pressed="true"]{background:#3a2e17;box-shadow:inset 0 -3px 0 #e0a443}
.trompeta-vd{display:inline-flex;gap:4px;vertical-align:middle}
.trompeta-vd i{width:22px;height:22px;border-radius:50%;border:2px solid var(--muted);display:grid;place-items:center;font:700 .7rem var(--font-body);font-style:normal;color:var(--muted)}
.trompeta-vd i.on{background:var(--brass);border-color:var(--brass);color:var(--surface)}
.trompeta-vd.mini i{width:9px;height:9px;border-width:1.5px;font-size:0}
.trompeta-vd.big i{width:44px;height:44px;border-width:3px;font-size:1.05rem}
.stage .trompeta-vd i{border-color:#7f948d;color:#9db0aa}
.stage .trompeta-vd i.on{background:#e0a443;border-color:#e0a443;color:#14201e}
.trompeta-svg svg{display:block;width:100%;height:auto;max-width:720px;margin:0 auto;touch-action:manipulation}
.trompeta-tube{fill:none;stroke:#e0a443;stroke-width:9;stroke-linecap:round}
.trompeta-shine{fill:none;stroke:#f8dfa0;stroke-width:2;stroke-linecap:round;opacity:.75}
.trompeta-slide{fill:none;stroke:#d2983c;stroke-width:6;stroke-linecap:round}
.trompeta-thin{fill:none;stroke:#b9812b;stroke-width:3;stroke-linecap:round}
.trompeta-bell{fill:#e0a443}.trompeta-rim{fill:#f8dfa0;stroke:#b9812b;stroke-width:1.5}
.trompeta-case{fill:#c58f35;stroke:#8a6220;stroke-width:1.5}.trompeta-cap{fill:#e9be6a;stroke:#8a6220;stroke-width:1.2}
.trompeta-stem{fill:#d9e2dd}.trompeta-btn{fill:#f3ead7;stroke:#8a6220;stroke-width:1.2}
.trompeta-vnum{fill:#14201e;font:700 15px var(--font-body);text-anchor:middle}
.trompeta-mp{fill:#d9e2dd;stroke:#7f948d;stroke-width:1}
.trompeta-piston{transition:transform .07s}
.trompeta-valve.down .trompeta-piston{transform:translateY(15px)}
.trompeta-valve.down .trompeta-btn{fill:#e0a443}
.trompeta-valve.down .trompeta-case{fill:#e9be6a}
.trompeta-valve[data-live]{cursor:pointer}
.trompeta-waves path{fill:none;stroke:#f8dfa0;stroke-width:3;stroke-linecap:round;opacity:0;transition:opacity .1s}
.trompeta-svg.blow .trompeta-waves path{opacity:.9;animation:trompeta-wave .7s linear infinite}
.trompeta-svg.blow .trompeta-waves path:nth-child(2){animation-delay:.2s}
.trompeta-svg.blow .trompeta-waves path:nth-child(3){animation-delay:.4s}
@keyframes trompeta-wave{0%{opacity:.15}40%{opacity:1}100%{opacity:.15}}
.trompeta-svg.dim [data-part]{opacity:.28;transition:opacity .15s}
.trompeta-svg.dim [data-part].hl{opacity:1;filter:drop-shadow(0 0 6px #f8dfa0)}
.trompeta-svg [data-part]{cursor:pointer}
.trompeta-readout{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center}
.trompeta-big{font:800 clamp(2.2rem,9vw,3.4rem)/1 var(--font-display);color:#f8dfa0}
.trompeta-big small{font:600 1rem var(--font-body);color:#9db0aa;margin-left:8px}
.trompeta-staff{display:block;color:inherit;flex:none}
.trompeta-staff .hl{fill:var(--brass);stroke:var(--brass)}
.stage .trompeta-staff .hl{fill:#e0a443;stroke:#e0a443}
.trompeta-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(118px,190px);gap:14px;align-items:stretch;max-width:720px;width:100%;margin:0 auto}
.trompeta-valves{display:flex;gap:10px;justify-content:center}
.trompeta-valves button{width:68px;height:68px;border-radius:50%;border:3px solid #b9812b;background:#f3ead7;color:#14201e;font:800 1.4rem var(--font-display);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;display:grid;place-items:center;line-height:1;transition:transform .06s}
.trompeta-valves button small{font:600 .68rem var(--font-body);color:#5b6a66;display:block}
.trompeta-valves button.down{background:#e0a443;transform:translateY(5px) scale(.96);box-shadow:inset 0 3px 8px rgba(0,0,0,.35)}
.trompeta-blow{min-height:64px;border-radius:12px;border:2px solid #e0a443;background:#2a2212;color:#f8dfa0;font:800 1.15rem var(--font-display);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;width:100%}
.trompeta-blow.on{background:#e0a443;color:#14201e}
.trompeta-ladder{display:flex;flex-direction:column;gap:5px}
.trompeta-ladder button{flex:1;min-height:42px;border-radius:8px;border:1px solid var(--stage-line);background:#1d2b28;color:var(--stage-ink);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 10px;font-weight:700;text-align:left}
.trompeta-ladder button small{font-weight:500;color:#9db0aa;font-size:.74rem;white-space:nowrap}
.trompeta-ladder button.sel{border-color:#e0a443;background:#3a2e17}
.trompeta-ladder button.sound{background:#e0a443;color:#14201e}
.trompeta-ladder button.sound small{color:#3a2e17}
.trompeta-hold{touch-action:none;user-select:none;-webkit-user-select:none}
.trompeta-table{border-collapse:collapse;width:100%;font-size:.93rem}
.trompeta-table th{font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);text-align:left;padding:6px 8px 6px 0;border-bottom:1px solid var(--line);white-space:nowrap}
.trompeta-table td{padding:5px 8px 5px 0;border-bottom:1px solid var(--line);vertical-align:middle}
.trompeta-table tr.nat td:first-child{font-weight:700}
.trompeta-table tr.oct td{border-top:2px solid var(--brass)}
.trompeta-play{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--surface);cursor:pointer;display:grid;place-items:center;color:var(--ink);padding:0}
.trompeta-play:hover{border-color:var(--ink)}
.trompeta-play svg{width:14px;height:14px;fill:currentColor}
.trompeta-matrix{border-collapse:separate;border-spacing:4px;font-size:.9rem}
.trompeta-matrix th{font-size:.74rem;color:var(--muted);font-weight:700;text-align:center;padding:2px 4px;white-space:nowrap}
.trompeta-matrix th.rowh{text-align:left}
.trompeta-matrix td button{min-width:58px;min-height:40px;width:100%;border-radius:7px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:600;cursor:pointer;padding:2px 4px}
.trompeta-matrix td button.std{background:var(--brass-soft);border-color:var(--brass)}
.trompeta-matrix tr.sel th.rowh{color:var(--ink)}
.trompeta-matrix tr.sel td button{box-shadow:inset 0 -3px 0 var(--brass)}
.trompeta-bars{display:flex;flex-wrap:wrap;gap:8px 10px}
.trompeta-bar{display:flex;flex-wrap:wrap;max-width:100%;gap:3px;padding-left:8px;border-left:2px solid var(--stage-line);position:relative}
.trompeta-bar[data-cap]{padding-top:16px}
.trompeta-bar[data-cap]::before{content:attr(data-cap);position:absolute;top:-2px;left:8px;font-size:.7rem;font-weight:700;color:#9db0aa;white-space:nowrap}
.trompeta-nchip{min-height:50px;border-radius:7px;border:1px solid var(--stage-line);background:#1d2b28;color:var(--stage-ink);cursor:pointer;padding:4px 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:700;font-size:.82rem;line-height:1}
.trompeta-nchip.rest{opacity:.45;cursor:default}
.trompeta-nchip.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.trompeta-nchip.cur .trompeta-vd i{border-color:#14201e}
.trompeta-nchip.cur .trompeta-vd i.on{background:#14201e}
.trompeta-nchip.slur{border-top-left-radius:0;border-bottom-left-radius:0;margin-left:-3px;border-left-style:dashed}
.trompeta-ring{width:150px;height:150px;border-radius:50%;border:3px solid #e0a443;display:grid;place-items:center;margin:8px auto;transform:scale(.5);background:rgba(224,164,67,.12);will-change:transform}
.trompeta-ring span{font:800 1.5rem var(--font-display)}
.trompeta-meter{height:14px;border-radius:7px;background:#1d2b28;border:1px solid var(--stage-line);overflow:hidden}
.trompeta-meter i{display:block;height:100%;width:0;background:#e0a443}
.trompeta-score{display:flex;gap:18px;flex-wrap:wrap}
.trompeta-score b{font:800 1.5rem var(--font-display);display:block}
.trompeta-fb{min-height:1.6em;font-weight:600}
.stage .trompeta-fb.good{color:#7fd6a6}.stage .trompeta-fb.bad{color:#f39a8e}
.trompeta-toggles{display:flex;gap:10px}
.trompeta-toggles button{width:64px;height:64px;border-radius:50%;border:3px solid #7f948d;background:transparent;color:var(--stage-ink);font:800 1.3rem var(--font-display);cursor:pointer}
.trompeta-toggles button[aria-pressed="true"]{background:#e0a443;border-color:#e0a443;color:#14201e}
.trompeta-check{display:flex;gap:10px;align-items:flex-start;padding:6px 0;cursor:pointer}
.trompeta-check input{width:20px;height:20px;margin-top:2px;accent-color:var(--brass);flex:none}
.trompeta-parts{display:flex;flex-wrap:wrap;gap:6px}
.trompeta-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px}
.trompeta-two>div{display:flex;flex-direction:column;gap:4px;align-items:flex-start}
.trompeta-keys{display:flex;flex-wrap:wrap;gap:6px 16px}
@media (max-width:520px){
 .trompeta-readout{grid-template-columns:auto minmax(0,1fr)}
 .trompeta-readout .trompeta-rvd{grid-column:1/-1}
 .trompeta-valves{gap:6px}.trompeta-valves button{width:58px;height:58px}
 .trompeta-controls{grid-template-columns:minmax(0,1fr) 118px;gap:10px}
 .trompeta-ladder button{padding:4px 7px}
 .trompeta-vd.big i{width:36px;height:36px}
}`;
    document.head.append(h('style', { id: 'trompeta-style' }, css));
  }

  /* ================= componente mici ================= */
  function vd(v, cls) {
    const el = h('span.trompeta-vd' + (cls ? '.' + cls : ''), { role: 'img', 'aria-label': 'Digitație: ' + vSpoken(v) });
    v.forEach((x, i) => el.append(h('i' + (x ? '.on' : ''), String(i + 1))));
    return el;
  }
  function seg(options, value, onChange, label) {
    const el = h('div.trompeta-seg', { role: 'group', 'aria-label': label || null });
    options.forEach(([val, text]) => el.append(h('button', { type: 'button', 'aria-pressed': String(val === value), onclick: () => { [...el.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); el.children[options.findIndex((o) => o[0] === val)].setAttribute('aria-pressed', 'true'); onChange(val); } }, text)));
    return el;
  }
  function pitchToggle(onChange) {
    return seg([[true, 'Sunet real (în Si♭)'], [false, 'Ca scris (în Do)']], real, (v) => { real = v; st.set('real', v); if (onChange) onChange(v); }, 'Ce se aude');
  }
  // Buton ținut apăsat: pointer + Enter/Spațiu.
  function hold(el, down, up, keys) {
    let on = false;
    const d = (e) => { if (on) return; on = true; down(e); }, u = (e) => { if (!on) return; on = false; up(e); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} d(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, u));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    if (keys !== false) {
      el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); d(e); } });
      el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); u(e); } });
      el.addEventListener('blur', u);
    }
    cleanup(() => { on = false; });
    return el;
  }
  // Buton care ține o notă cât e apăsat.
  function holdNote(label, getMidi, opts, onState) {
    let voice = null;
    const b = h('button.btn.trompeta-hold', { type: 'button' }, label);
    hold(b, () => { voice = brass(pm(getMidi()), Object.assign({ dur: null }, opts || {})); b.classList.add('on'); if (onState) onState(true); },
      () => { if (voice) voice.stop(); voice = null; b.classList.remove('on'); if (onState) onState(false); });
    return b;
  }

  /* portativ (cheia Sol). notes: [midi | {m, hl}] ; o.flat = scrie cu bemoli; o.labels = nume sub note */
  function staffSvg(notes, o = {}) {
    const top = 36, dx = o.dx || 34, x0 = 46, W = x0 + notes.length * dx + 4, H = top + 32 + 34 + (o.labels ? 16 : 0);
    const SH = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], FL = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
    let s = '';
    for (let i = 0; i < 5; i++) s += `<line x1="2" x2="${W - 2}" y1="${top + i * 8}" y2="${top + i * 8}" stroke="currentColor" stroke-width="1" opacity=".55"/>`;
    s += `<g transform="translate(6 ${top})" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M13.5 40 L12 -2 C11.5 -9 17 -13 18 -7 C19 0 6 8 6 20 C6 28 12 31 16 30 C21 29 22 21 17 19.5 C12 18.5 9.5 23 12 26"/><path d="M13.5 40 C13 45 7 45 7.5 40.5"/></g>`;
    notes.forEach((nn, i) => {
      const N = typeof nn === 'number' ? { m: nn } : nn, m = N.m, x = x0 + i * dx + dx / 2 - 4;
      const p = pc(m), oct = Math.floor(m / 12) - 1, fl = o.flat || W_FLAT(m), ds = oct * 7 + (fl ? FL[p] : SH[p]), y = top + 32 - (ds - 30) * 4;
      const cls = N.hl ? ' class="hl"' : '';
      for (let d = 28; d >= ds; d -= 2) s += `<line x1="${x - 9}" x2="${x + 9}" y1="${top + 32 - (d - 30) * 4}" y2="${top + 32 - (d - 30) * 4}" stroke="currentColor" stroke-width="1.2"/>`;
      for (let d = 40; d <= ds; d += 2) s += `<line x1="${x - 9}" x2="${x + 9}" y1="${top + 32 - (d - 30) * 4}" y2="${top + 32 - (d - 30) * 4}" stroke="currentColor" stroke-width="1.2"/>`;
      if (isAcc(m)) s += `<text x="${x - 15}" y="${y + (fl ? 3.5 : 4.5)}" font-size="14" fill="currentColor"${cls}>${fl ? '♭' : '♯'}</text>`;
      s += `<ellipse cx="${x}" cy="${y}" rx="5.3" ry="3.9" transform="rotate(-20 ${x} ${y})" fill="currentColor" stroke="currentColor"${cls}/>`;
      s += ds < 34 ? `<line x1="${x + 4.8}" x2="${x + 4.8}" y1="${y - 1}" y2="${y - 27}" stroke="currentColor" stroke-width="1.4"${cls}/>` : `<line x1="${x - 4.8}" x2="${x - 4.8}" y1="${y + 1}" y2="${y + 27}" stroke="currentColor" stroke-width="1.4"${cls}/>`;
      if (o.labels) s += `<text x="${x}" y="${H - 3}" font-size="10.5" font-weight="600" text-anchor="middle" fill="currentColor">${o.flat ? roF(m) : roS(m)}</text>`;
    });
    return `<svg class="trompeta-staff" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${o.aria || 'Portativ'}">${s}</svg>`;
  }
  const staffEl = (notes, o) => h('div', { html: staffSvg(notes, o), style: { lineHeight: 0 } });

  /* trompeta desenată */
  function trumpet(o = {}) {
    const tube = (d) => `<path class="trompeta-tube" d="${d}"/><path class="trompeta-shine" d="${d}" transform="translate(0 -2.2)"/>`;
    let valves = '';
    [0, 1, 2].forEach((i) => {
      const x = 280 + i * 42;
      valves += `<g class="trompeta-valve" data-valve="${i}"${o.live ? ' data-live="1"' : ''}>
        <g class="trompeta-piston"><rect class="trompeta-stem" x="${x - 3}" y="66" width="6" height="40"/><ellipse class="trompeta-btn" cx="${x}" cy="64" rx="15" ry="6.5"/></g>
        <rect class="trompeta-case" x="${x - 14}" y="104" width="28" height="118" rx="5"/><rect class="trompeta-cap" x="${x - 16}" y="99" width="32" height="10" rx="3"/><rect class="trompeta-cap" x="${x - 16}" y="217" width="32" height="9" rx="3"/>
        <text class="trompeta-vnum" x="${x}" y="140">${i + 1}</text><rect x="${x - 21}" y="50" width="42" height="180" fill="transparent"/></g>`;
    });
    const wrap = h('div.trompeta-svg', { html: `<svg viewBox="0 46 664 206" role="img" aria-label="Trompetă în Si bemol văzută din lateral: muștiucul în stânga, cele trei pistoane la mijloc, pavilionul în dreapta">
      <g class="trompeta-waves"><path d="M628 168 q9 22 0 44"/><path d="M640 156 q14 34 0 68"/><path d="M652 144 q19 46 0 92"/></g>
      <g data-part="pavilion">${tube('M266 150 H130 A20 20 0 0 0 130 190 H474')}<path class="trompeta-bell" d="M468 185.5 C545 184 585 170 612 136 L612 244 C585 210 545 196 468 194.5 Z"/><ellipse class="trompeta-rim" cx="612" cy="190" rx="6" ry="54"/></g>
      <path class="trompeta-thin" d="M180 123 V186 M470 123 V185"/>
      <g data-part="teava">${tube('M54 118 H500')}</g>
      <g data-part="acord">${tube('M500 118 H520 A16 16 0 0 1 520 150 H380')}</g>
      <g data-part="apa"><path class="trompeta-thin" d="M512 156 l22 7"/><circle cx="537" cy="164" r="4" fill="#d9e2dd"/></g>
      <g data-part="culise"><path class="trompeta-slide" d="M266 165 H214 A6 6 0 0 0 214 177 H266"/><path class="trompeta-slide" d="M378 165 H436 A6 6 0 0 1 436 177 H378"/><path class="trompeta-thin" d="M226 159 a6 6 0 0 1 12 0"/><circle cx="422" cy="157" r="6" fill="none" stroke="#b9812b" stroke-width="3"/></g>
      <g data-part="carlig"><path class="trompeta-thin" d="M392 113 q8 -17 22 -6"/></g>
      <g data-part="pistoane">${valves}</g>
      <g data-part="mustiuc"><path class="trompeta-mp" d="M14 104 L14 132 L26 124 L56 121 L56 115 L26 112 Z"/></g>
    </svg>` });
    const vEls = [...wrap.querySelectorAll('.trompeta-valve')];
    return {
      el: wrap, valveEls: vEls,
      setValves(v) { vEls.forEach((e, i) => e.classList.toggle('down', !!v[i])); },
      setBlow(on) { wrap.classList.toggle('blow', !!on); },
      highlight(part) { wrap.classList.toggle('dim', !!part); wrap.querySelectorAll('[data-part]').forEach((g) => g.classList.toggle('hl', g.dataset.part === part)); },
    };
  }

  /* ================= instrumentul cântabil ================= */
  function player(el, o = {}) {
    let v = [0, 0, 0], lip = o.lip == null ? 1 : o.lip, latch = o.latch == null ? st.get('latch', false) : o.latch, voice = null;
    const src = new Set();
    const tp = trumpet({ live: true });
    const big = h('div.trompeta-big'), realLine = h('div'), fingLine = h('div.row', { style: { gap: '8px' } }), stat = h('div.muted.small'), staffBox = h('div', { style: { lineHeight: 0 } });
    const vBtns = [0, 1, 2].map((i) => h('button', { type: 'button', 'aria-label': 'Pistonul ' + (i + 1), 'aria-pressed': 'false' }, h('span', String(i + 1), h('small', ['J', 'K', 'L'][i]))));
    const blowBtn = h('button.trompeta-blow', { type: 'button' }, 'Suflă (ține apăsat)');
    const ladder = h('div.trompeta-ladder', { role: 'group', 'aria-label': 'Tensiunea buzelor: alege armonica' });
    const lBtns = [];
    const written = () => PARTIALS[lip].m - dropOf(v);

    function refresh() {
      const m = written(), d = dropOf(v), fs = fingerings(m), std = fs[0];
      big.replaceChildren(roS(m), h('small', intl(m)));
      realLine.replaceChildren('Sună real: ', h('b', sFull(m)));
      fingLine.replaceChildren('Digitație:', vd(v), h('b', vLabel(v)));
      let msg;
      if (v[2] && !v[0] && !v[1]) msg = 'Pistonul 3 singur coboară cât 1-2; se folosește rar, ca digitație alternativă.';
      else if (std.c.drop === d) msg = 'Digitația standard pentru ' + roS(m) + '.';
      else msg = 'Digitație alternativă. De obicei ' + roS(m) + ' se cântă cu ' + std.c.key + '.';
      if (m < LOW) msg = 'Sub registrul obișnuit.';
      stat.textContent = msg + ' Treapta de buze ' + (lip + 1) + ' din 6 (parțiala ' + PARTIALS[lip].n + ').';
      staffBox.innerHTML = staffSvg([{ m, hl: true }], { aria: 'Nota scrisă ' + wFull(m) });
      tp.setValves(v);
      vBtns.forEach((b, i) => { b.classList.toggle('down', !!v[i]); b.setAttribute('aria-pressed', String(!!v[i])); });
      lBtns.forEach((b, i) => { const mm = PARTIALS[i].m - d; b.firstChild.textContent = roS(mm); b.lastChild.textContent = intl(mm) + ' · p.' + PARTIALS[i].n; b.classList.toggle('sel', i === lip); b.classList.toggle('sound', i === lip && src.size > 0); });
      if (voice) voice.freqAt(pm(m));
    }
    function setValve(i, on) { on = on ? 1 : 0; if (v[i] === on) return; v[i] = on; refresh(); }
    function blow(id, on) {
      const was = src.size > 0; if (on) src.add(id); else src.delete(id);
      const is = src.size > 0;
      if (is && !was) voice = brass(pm(written()), { dur: null });
      else if (!is && was) { if (voice) voice.stop(); voice = null; }
      tp.setBlow(is); blowBtn.classList.toggle('on', is); refresh();
    }
    function setLip(i) { lip = Math.max(0, Math.min(PARTIALS.length - 1, i)); refresh(); }
    const valveHold = (node, i) => {
      node.addEventListener('pointerdown', (e) => { e.preventDefault(); if (latch) { setValve(i, !v[i]); return; } try { node.setPointerCapture(e.pointerId); } catch (x) {} setValve(i, 1); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => node.addEventListener(n, () => { if (!latch) setValve(i, 0); }));
      node.addEventListener('contextmenu', (e) => e.preventDefault());
    };
    vBtns.forEach((b, i) => { valveHold(b, i); b.addEventListener('click', (e) => { if (e.detail === 0) setValve(i, !v[i]); }); });
    tp.valveEls.forEach((g, i) => valveHold(g, i));
    hold(blowBtn, () => blow('btn', true), () => blow('btn', false), false);
    blowBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.repeat) blow('enter', true); });
    blowBtn.addEventListener('keyup', (e) => { if (e.key === 'Enter') blow('enter', false); });
    for (let i = PARTIALS.length - 1; i >= 0; i--) {
      const b = h('button', { type: 'button' }, h('span'), h('small'));
      hold(b, () => { lip = i; blow('lad', true); }, () => blow('lad', false), false);
      b.addEventListener('click', (e) => { if (e.detail === 0) setLip(i); });
      lBtns[i] = b; ladder.append(b);
    }
    // tastatură
    const KV = { j: 0, k: 1, l: 2, 1: 0, 2: 1, 3: 2 };
    const skip = (e) => e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || !el.isConnected;
    const kd = (e) => {
      if (skip(e)) return; const k = e.key.toLowerCase();
      if (k in KV) { if (e.repeat) return; if (latch) setValve(KV[k], !v[KV[k]]); else setValve(KV[k], 1); }
      else if (k === 'arrowup') { e.preventDefault(); setLip(lip + 1); }
      else if (k === 'arrowdown') { e.preventDefault(); setLip(lip - 1); }
      else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) blow('space', true); }
    };
    const ku = (e) => {
      const k = e.key.toLowerCase();
      if (k in KV) { if (!latch) setValve(KV[k], 0); } else if (e.key === ' ') { if (src.has('space')) e.preventDefault(); blow('space', false); }
    };
    const blur = () => { src.clear(); if (voice) voice.stop(); voice = null; if (!latch) v = [0, 0, 0]; tp.setBlow(false); blowBtn.classList.remove('on'); refresh(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur);
    cleanup(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); if (voice) voice.stop(); voice = null; src.clear(); });

    const latchBox = h('label.small', { style: { display: 'flex', gap: '8px', cursor: 'pointer', alignItems: 'flex-start', flex: '1 1 220px' } }, h('input', { type: 'checkbox', style: { flex: 'none', marginTop: '3px' }, checked: !!latch, onchange: (e) => { latch = e.target.checked; if (o.latch == null) st.set('latch', latch); if (!latch) { v = [0, 0, 0]; refresh(); } } }), 'Pistoanele rămân apăsate la atingere (util cu mouse-ul)');
    el.append(h('div.stage',
      h('div.trompeta-readout', staffBox, h('div.col', { style: { gap: '4px' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Nota scrisă'), big, realLine), h('div.col.trompeta-rvd', { style: { gap: '6px' } }, fingLine)),
      stat, tp.el,
      h('div.trompeta-controls',
        h('div.col', { style: { justifyContent: 'space-between', gap: '14px' } },
          h('div.col', { style: { gap: '6px' } }, h('span.muted.small', { style: { textAlign: 'center' } }, 'Pistoane'), h('div.trompeta-valves', vBtns)),
          blowBtn),
        h('div.col', { style: { gap: '6px' } }, h('span.muted.small', 'Buze: mai strâns ↑ / mai relaxat ↓'), ladder)),
      h('div.row', { style: { justifyContent: 'space-between' } }, latchBox, pitchToggle(() => refresh()))));
    refresh();
  }

  /* ================= redare de melodii / exerciții ================= */
  function parse(str) {
    const out = []; let bar = 0;
    str.trim().split(/\s+/).forEach((tok) => {
      if (tok === '|') { bar++; return; }
      let slur = false; if (tok[0] === '~') { slur = true; tok = tok.slice(1); }
      const [n, d] = tok.split(':');
      out.push({ m: n === 'R' ? null : M.midi(n), d: d ? +d : 1, slur, bar });
    });
    return out;
  }
  // song: {notes:[{m,d,slur,bar,v?}], bpm, caps?: [etichete de măsură]} ; o: {trumpet, minBpm, maxBpm}
  function songView(el, song, o = {}) {
    const notes = song.notes, n = notes.length;
    let bpm = st.get('bpm.' + (song.id || 'x'), song.bpm || 90), idx = 0, playing = false, timer = null, touts = [], voices = [], cur = null, shown = -1;
    const tp = o.trumpet ? trumpet() : null;
    const fingOf = (N) => (N.v ? { c: COMBOS.find((c) => c.key === N.v), pi: PARTIALS.findIndex((p) => p.m - COMBOS.find((c) => c.key === N.v).drop === N.m) } : primary(N.m));
    const big = h('div.trompeta-big'), info = h('div.small'), bigVd = h('div.trompeta-rvd'), staffBox = h('div', { style: { lineHeight: 0 } });
    const chips = [], bars = h('div.trompeta-bars');
    let barEl = null, lastBar = -1;
    notes.forEach((N, i) => {
      if (N.bar !== lastBar) { lastBar = N.bar; barEl = h('div.trompeta-bar', song.caps && song.caps[N.bar] != null ? { 'data-cap': song.caps[N.bar] } : null); bars.append(barEl); }
      let c;
      if (N.m == null) c = h('span.trompeta-nchip.rest', { title: 'pauză – respiră' }, 'pauză');
      else c = h('button.trompeta-nchip' + (N.slur ? '.slur' : ''), { type: 'button', 'aria-label': wFull(N.m) + ', ' + vSpoken(fingOf(N).c.v), onclick: () => { stop(); idx = i; step(); } }, h('span', roS(N.m)), vd(fingOf(N).c.v, 'mini'));
      c.style.minWidth = (N.m == null ? 46 : N.d < 1 ? 32 : Math.round(38 + (N.d - 1) * 16)) + 'px';
      chips.push(c); barEl.append(c);
    });
    function show(i) {
      shown = i; chips.forEach((c, k) => c.classList.toggle('cur', k === i));
      const N = notes[i];
      if (!N || N.m == null) { if (N) info.textContent = 'Pauză – respiră adânc.'; if (tp) tp.setBlow(false); return; }
      const f = fingOf(N);
      big.replaceChildren(roS(N.m), h('small', intl(N.m)));
      info.replaceChildren('Sună real: ', h('b', sFull(N.m)), ' · pistoane: ', h('b', f.c.key), ' · treapta de buze ' + (f.pi + 1));
      bigVd.replaceChildren(vd(f.c.v, 'big'));
      staffBox.innerHTML = staffSvg([{ m: N.m, hl: true }], { aria: 'Nota scrisă ' + wFull(N.m) });
      if (tp) { tp.setValves(f.c.v); tp.setBlow(playing); }
    }
    function clear() { if (timer) clearInterval(timer); timer = null; touts.forEach(clearTimeout); touts = []; voices.forEach((x) => x.stop()); voices = []; cur = null; }
    function stop() { if (!playing && !voices.length) return; playing = false; clear(); playBtn.textContent = 'Redă'; playBtn.classList.remove('on'); if (tp) tp.setBlow(false); }
    function play(from) {
      clear(); playing = true; playBtn.textContent = 'Oprește'; playBtn.classList.add('on');
      let i = from, t = A.now() + 0.12;
      const tick = () => {
        const now = A.now();
        while (playing && i < n && t < now + 0.2) {
          const N = notes[i], len = N.d * 60 / bpm, next = notes[i + 1];
          if (N.m != null) {
            if (N.slur && cur) cur.freqAt(pm(N.m), t); else { cur = brass(pm(N.m), { when: t, dur: null }); voices.push(cur); }
            if (!(next && next.slur && next.m != null)) { cur.stop(t + len * (N.d >= 1.5 ? 0.93 : 0.86)); cur = null; }
          }
          const k = i; touts.push(setTimeout(() => { idx = k; show(k); }, Math.max(0, (t - now) * 1000)));
          t += len; i++;
        }
        if (i >= n && playing) { clearInterval(timer); timer = null; touts.push(setTimeout(() => { stop(); idx = 0; chips.forEach((c) => c.classList.remove('cur')); }, Math.max(0, (t - A.now()) * 1000))); }
      };
      timer = setInterval(tick, 40); tick(); cleanup(stop);
    }
    function step(dir) {
      stop();
      if (dir === -1) { idx = shown > 0 ? shown - 1 : 0; while (idx > 0 && notes[idx].m == null) idx--; }
      while (notes[idx] && notes[idx].m == null) idx = (idx + 1) % n;
      const N = notes[idx]; show(idx);
      const x = brass(pm(N.m), { dur: null }); x.stop(A.now() + Math.max(0.35, N.d * 60 / bpm * 0.9)); voices.push(x); cleanup(stop);
      idx = (idx + 1) % n;
    }
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play(shown >= 0 && shown < n - 1 && idx > 0 ? idx : 0)) }, 'Redă');
    const bpmLab = h('span.num.small', bpm + ' BPM');
    const range = h('input', { type: 'range', min: o.minBpm || 40, max: o.maxBpm || 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; bpmLab.textContent = bpm + ' BPM'; st.set('bpm.' + (song.id || 'x'), bpm); } });
    el.append(h('div.stage',
      h('div.trompeta-readout', staffBox, h('div.col', { style: { gap: '4px' } }, big, info), bigVd),
      tp && tp.el,
      h('div.row', playBtn, h('button.btn', { type: 'button', onclick: () => step(-1) }, '← Pas'), h('button.btn', { type: 'button', onclick: () => step() }, 'Pas →'),
        h('button.btn', { type: 'button', onclick: () => { stop(); idx = 0; show(0); } }, 'De la început'), h('label.row.small', { style: { gap: '8px' } }, 'Tempo', range, bpmLab)),
      h('div.trompeta-bars-wrap', bars),
      h('div.row', { style: { justifyContent: 'space-between' } }, h('span.muted.small', 'Atinge orice notă ca s-o auzi. Bulinele pline = pistoane apăsate.'), pitchToggle())));
    show(0); idx = 0;
  }

  /* ================= melodii ================= */
  const ODA = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 | D4 D4 E4 C4 | D4 E4:.5 F4:.5 E4 C4 | D4 E4:.5 F4:.5 E4 D4 | C4 D4 G3:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2';
  const SONGS = [
    { id: 'stea', title: 'Stea, steluță', src: '„Ah! vous dirai-je, maman”, melodie franceză din secolul al XVIII-lea', amb: 'Do4–La4', bpm: 96, tip: 'Șase note, toate pătrimi și doimi. Respiră după fiecare doime.',
      s: 'C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2' },
    { id: 'clopotei', title: 'Clopoței (Jingle Bells) – refrenul', src: 'James Pierpont, 1857', amb: 'Do4–Sol4', bpm: 112, tip: 'Multe note repetate: exersează atacul cu limba, „ta-ta-taa”.',
      s: 'E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | E4 D4 D4 E4 | D4:2 G4:2 | E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | G4 G4 F4 D4 | C4:4' },
    { id: 'bucurie', title: 'Bucurie lumii (Joy to the World)', src: 'melodie tipărită de Lowell Mason în 1836, pe motive atribuite lui G. F. Händel', amb: 'Do4–Do5', bpm: 72, tip: 'Începe pe Do de sus și coboară toată gama Do major. Ritmuri punctate: începe rar.',
      s: 'C5 B4:.75 A4:.25 | G4:1.5 F4:.5 | E4 D4 | C4:1.5 G4:.5 | A4:1.5 A4:.5 | B4:1.5 B4:.5 | C5:1.5 C5:.5 | C5:.5 B4:.5 A4:.5 G4:.5 | G4:.75 F4:.25 E4:.5 C5:.5 | C5:.5 B4:.5 A4:.5 G4:.5 | G4:.75 F4:.25 E4:.5 E4:.5 | E4:.5 E4:.5 E4:.5 E4:.25 F4:.25 | G4:1.5 F4:.25 E4:.25 | D4:.5 D4:.5 D4:.5 D4:.25 E4:.25 | F4:1.5 E4:.25 D4:.25 | C4:.5 C5 A4:.5 | G4:.75 F4:.25 E4:.5 F4:.5 | E4 D4 | C4:2' },
    { id: 'oda', title: 'Odă bucuriei (bonus)', src: 'Ludwig van Beethoven, Simfonia a IX-a, 1824', amb: 'Sol3–Sol4', bpm: 100, tip: 'Singura piesă care coboară o dată sub Do: Sol grav se cântă cu 1-3.', s: ODA },
  ];
  SONGS.forEach((s) => { s.notes = parse(s.s); });

  /* legato de buze: tipare pe trepte (indici în PARTIALS) */
  const SLURS = [
    { id: 'a', name: 'Do–Sol–Do (treptele 1–2)', steps: [0, 1, 0], d: [2, 2, 4] },
    { id: 'b', name: 'Sol–Do–Sol (treptele 2–3)', steps: [1, 2, 1], d: [2, 2, 4] },
    { id: 'c', name: 'Do–Sol–Do–Sol–Do (trei trepte)', steps: [0, 1, 2, 1, 0], d: [2, 2, 2, 2, 4] },
    { id: 'd', name: 'Do–Mi–Sol–Mi–Do (sus, avansat)', steps: [2, 3, 4, 3, 2], d: [1, 1, 2, 1, 3] },
  ];
  function slurSong(pat, combos) {
    const notes = [], caps = [];
    combos.forEach((c, bi) => {
      caps[bi] = 'pistoane ' + c.key;
      pat.steps.forEach((pi, k) => notes.push({ m: PARTIALS[pi].m - c.drop, d: pat.d[k], slur: k > 0, bar: bi, v: c.key }));
      if (bi < combos.length - 1) notes.push({ m: null, d: 2, bar: bi });
    });
    return { id: 'slur', notes, caps, bpm: 72 };
  }

  /* ================= LECȚII ================= */
  const PARTS = [
    ['mustiuc', 'Muștiucul', 'Piesa în formă de cupă pe care îți sprijini buzele. Buzele vibrează în el, iar trompeta doar amplifică. Se scoate după fiecare cântat și se spală săptămânal cu apă călduță și o perie mică.'],
    ['teava', 'Țeava de suflu', 'Prima porțiune de tub, de la muștiuc până la culisa de acord. Aici se adună cea mai multă murdărie, așa că o cureți o dată pe lună cu peria flexibilă.'],
    ['acord', 'Culisa de acord', 'Tubul în „U” din față. Tras în afară, lungește trompeta și coboară tot acordajul; împins, îl urcă. De obicei stă scos cam 1 cm. Se unge cu vaselină pentru culise, nu cu ulei de pistoane.'],
    ['pistoane', 'Pistoanele 1, 2, 3', 'Numerotate dinspre muștiuc. Apăsat, fiecare piston trimite aerul printr-o buclă suplimentară: 1 coboară un ton, 2 un semiton, 3 un ton și jumătate. Se ung cu ulei de pistoane.'],
    ['culise', 'Culisele pistoanelor', 'Buclele mici ale pistoanelor. Culisa 1 (cu șa pentru degetul mare stâng) și culisa 3 (cu inel pentru inelarul stâng) se împing ușor în afară ca să corectezi notele prea înalte, mai ales Re și Do♯ grave.'],
    ['apa', 'Cheia de apă', 'Clapeta prin care golești condensul. Apeși cheia și sufli aer fără sunet. Nu e salivă, e în mare parte apă din respirație, dar tot trebuie scoasă.'],
    ['carlig', 'Cârligul pentru degetul mic', 'Degetul mic drept stă pe cârlig, nu în el: dacă îl încleștezi, apeși trompeta pe buze și obosești repede.'],
    ['pavilion', 'Pavilionul', 'Tubul lung care se lărgește în pâlnie. El proiectează sunetul și îi dă strălucirea. Ferește-l de lovituri: orice îndoitură schimbă timbrul și acordajul.'],
  ];
  const lessons = [
    { id: 'parti', title: 'Părțile trompetei și îngrijirea', level: 1, minutes: 7,
      html: `<p>Trompeta este un tub de alamă lung de aproape un metru și jumătate, înfășurat ca să încapă în mâini. Tu produci sunetul cu buzele; instrumentul îl amplifică și îi fixează înălțimea. Trompeta obișnuită de studiu este <b>în Si♭</b> – vei afla ce înseamnă asta la lecția despre transpoziție.</p>
<p>Atinge fiecare parte din desenul de mai jos ca să vezi la ce folosește.</p>
<h3>Uleiul de pistoane</h3>
<ol><li>Deșurubează capacul de sus al unui piston și trage pistonul afară pe jumătate, fără să-l scoți complet.</li>
<li>Pune 2–3 picături de ulei de pistoane pe partea lucioasă, lată.</li>
<li>Împinge-l înapoi și rotește-l ușor până simți că ghidajul „prinde”. Cifra gravată pe piston privește spre muștiuc.</li>
<li>Strânge capacul și apasă de câteva ori. Dacă sufli și aerul nu trece, pistonul e răsucit greșit.</li></ol>
<p>Unge pistoanele de fiecare dată când se mișcă greu – la început, cam de două ori pe săptămână. Lucrează un piston pe rând, ca să nu le încurci între ele.</p>
<h3>Rutina de îngrijire</h3>
<ul><li><b>După fiecare cântat:</b> golește apa, șterge amprentele cu o cârpă moale, pune trompeta în cutie.</li>
<li><b>Săptămânal:</b> spală muștiucul cu perie și apă călduță.</li>
<li><b>Lunar:</b> baie în apă călduță (niciodată fierbinte – strică lacul) cu puțin săpun lichid, perie flexibilă prin tuburi, apoi ulei pe pistoane și vaselină pe culise.</li></ul>
<p class="note">Dacă muștiucul s-a înțepenit, nu trage de el cu cleștele: se rupe țeava. Orice atelier sau profesor are un extractor special.</p>`,
      demo(el) {
        const tp = trumpet(), title = h('h3', PARTS[0][1]), text = h('p', PARTS[0][2]), chips = h('div.trompeta-parts');
        const pick = (id) => { const p = PARTS.find((x) => x[0] === id); if (!p) return; tp.highlight(id); title.textContent = p[1]; text.textContent = p[2]; [...chips.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); };
        PARTS.forEach((p) => chips.append(h('button.btn', { type: 'button', 'data-id': p[0], 'aria-pressed': 'false', onclick: () => pick(p[0]) }, p[1])));
        tp.el.addEventListener('click', (e) => { const g = e.target.closest('[data-part]'); if (g) pick(g.dataset.part); });
        el.append(h('div.stage', tp.el, chips, h('div.col', { style: { gap: '6px', minHeight: '7.5em' } }, title, text)));
        pick('mustiuc');
      } },
    { id: 'postura', title: 'Postura și ținerea trompetei', level: 1, minutes: 5,
      html: `<p>O poziție bună lasă aerul să curgă liber și ține presiunea departe de buze. Poți cânta în picioare sau pe marginea scaunului, cu spatele drept și umerii lăsați.</p>
<h3>Mâna stângă ține</h3>
<ul><li>Cuprinde cu palma casetele pistoanelor. Toată greutatea trompetei stă în mâna stângă.</li>
<li>Degetul mare intră în șaua culisei 1, iar inelarul în inelul culisei 3.</li></ul>
<h3>Mâna dreaptă apasă</h3>
<ul><li>Degetul mare se sprijină sub țeava de suflu, între primul și al doilea piston.</li>
<li>Arătătorul, mijlociul și inelarul stau rotunjite, cu <b>pernuțele</b> (nu cu falangele) pe butoanele 1, 2, 3 – ca și cum ai ține o minge mică.</li>
<li>Degetul mic stă relaxat <b>pe</b> cârlig.</li></ul>
<h3>Unghiul</h3>
<p>Trompeta stă aproape orizontal, puțin aplecată în jos, după forma danturii tale. Adu instrumentul la gură, nu capul la instrument. Coatele stau ușor depărtate de corp.</p>
<p class="note">Greșeala clasică: împingi trompeta în buze ca să iasă notele înalte. Funcționează cinci minute și apoi buzele nu mai vibrează. Notele înalte vin din aer mai rapid, nu din presiune.</p>`,
      demo(el) {
        const items = ['Spatele drept, umerii jos, picioarele pe podea', 'Stânga ține toată greutatea; degetul mare și inelarul sunt în șa și în inel', 'Degetele drepte sunt rotunjite, cu pernuțele pe butoane', 'Degetul mic drept stă pe cârlig, nu în el', 'Trompeta e aproape orizontală, coatele sunt libere', 'Muștiucul atinge buzele, dar nu le strivește'];
        const saved = st.get('postura', []), count = h('b.num');
        const upd = () => { count.textContent = saved.filter(Boolean).length + ' din ' + items.length; };
        const box = h('div.card', h('h3', 'Verificare în oglindă'), h('p.muted.small', 'Ia trompeta (sau imaginează-ți-o), stai în fața unei oglinzi și bifează pe rând.'));
        items.forEach((t, i) => box.append(h('label.trompeta-check', h('input', { type: 'checkbox', checked: !!saved[i], onchange: (e) => { saved[i] = e.target.checked; st.set('postura', saved); upd(); } }), h('span', t))));
        box.append(h('p.small', 'Bifate: ', count)); upd(); el.append(box);
      } },
    { id: 'respiratia', title: 'Respirația', level: 1, minutes: 6,
      html: `<p>La trompetă, aerul este arcușul. Un sunet plin și stabil vine dintr-o inspirație adâncă și dintr-un suflu continuu, nu din forța buzelor.</p>
<ul><li><b>Inspiră pe gură</b>, prin colțurile buzelor, fără să iei muștiucul de pe buze. Gândește silaba „ho”: gâtul rămâne deschis și inspirația e aproape fără zgomot.</li>
<li><b>Umple de jos în sus:</b> întâi se lărgesc burta și coastele de jos, abia apoi pieptul. Umerii nu urcă.</li>
<li><b>Expiră fără pauză</b> între inspirație și suflu – ca un pendul, nu ca o ușă trântită.</li>
<li><b>Suflul e egal</b> de la început până la sfârșit, ca atunci când aburești un geam, dar cu aer mai rapid.</li></ul>
<p>Exercițiul de mai jos se face fără instrument. Începe cu 4–4 și lungește treptat expirația. Dacă amețești, oprește-te și respiră normal: e doar prea mult oxigen.</p>`,
      demo(el) {
        const pats = [[4, 4], [4, 8], [4, 12], [2, 16]];
        let pat = pats[0], stopFn = null, t0 = 0;
        const ring = h('div.trompeta-ring', h('span', '4–4')), label = h('p', { style: { textAlign: 'center', fontWeight: 700 } }, 'Alege un tipar și pornește.');
        const btn = h('button.btn.primary', { type: 'button', onclick: () => (stopFn ? halt() : start()) }, 'Pornește');
        function halt() { if (stopFn) stopFn(); stopFn = null; btn.textContent = 'Pornește'; ring.style.transform = 'scale(.5)'; ring.firstChild.textContent = pat.join('–'); label.textContent = 'Alege un tipar și pornește.'; }
        function start() {
          btn.textContent = 'Oprește'; t0 = performance.now(); let lastPhase = -1; A.ctx();
          stopFn = raf((ts) => {
            const cyc = pat[0] + pat[1], t = ((ts - t0) / 1000) % cyc, inh = t < pat[0];
            const k = inh ? t / pat[0] : 1 - (t - pat[0]) / pat[1];
            ring.style.transform = 'scale(' + (0.5 + 0.5 * k).toFixed(3) + ')';
            ring.firstChild.textContent = String(Math.ceil(inh ? pat[0] - t : cyc - t));
            const ph = Math.floor((ts - t0) / 1000 / cyc) * 2 + (inh ? 0 : 1);
            if (ph !== lastPhase) { lastPhase = ph; label.textContent = inh ? 'Inspiră adânc, pe gură…' : 'Expiră egal, cu „tuuu”…'; if (!inh) A.noise({ dur: pat[1], gain: 0.05, filter: 'bandpass', freq: 1100, q: 0.6, attack: 0.3 }); else A.tone(880, { dur: 0.05, gain: 0.08, type: 'sine' }); }
          });
        }
        el.append(h('div.stage', h('div.row', h('span.muted.small', 'Inspiri – expiri (secunde):'), seg(pats.map((p) => [p, p.join('–')]), pat, (p) => { pat = p; halt(); }, 'Tipar de respirație'), btn), ring, label));
      } },
    { id: 'buzz', title: 'Ambușura: buzz-ul buzelor și al muștiucului', level: 1, minutes: 8,
      html: `<p><b>Ambușura</b> este felul în care îți așezi buzele și mușchii feței. Sunetul trompetei pornește din <b>buzz</b>: bâzâitul buzelor care vibrează în curentul de aer.</p>
<h3>1. Buzz liber</h3>
<ol><li>Spune „mmm”: buzele se ating ușor, dinții rămân puțin depărtați.</li>
<li>Întărește colțurile gurii, ca la un zâmbet abia schițat – fără să întinzi buzele și fără să umfli obrajii.</li>
<li>Suflă un fir de aer prin mijlocul buzelor până încep să bâzâie, ca un țânțar. Nu merge din prima; încearcă zilnic câte două minute.</li></ol>
<h3>2. Buzz pe muștiuc</h3>
<ol><li>Ține muștiucul cu două degete, de coadă. Așază-l pe centrul buzelor, cam jumătate pe buza de sus, jumătate pe cea de jos (fiecare gură își găsește locul ei).</li>
<li>Suflă același bâzâit. Ar trebui să iasă un sunet ca de rață – cu cât e mai plin, cu atât va suna mai bine trompeta.</li>
<li>Fă <b>sirena</b>: urcă și coboară lin sunetul, fără trepte. Înălțimea crește când aerul e mai rapid și deschiderea buzelor mai mică.</li></ol>
<p class="note">Buzele umede vibrează mai ușor. Linge-le înainte de a pune muștiucul.</p>
<p>Mai jos poți auzi cum sună un buzz pe muștiuc și cum arată o sirenă. Ține butonul apăsat și mișcă cursorul.</p>`,
      demo(el) {
        let tone = null;
        const range = h('input', { type: 'range', min: 46, max: 70, step: 0.1, value: 58, 'aria-label': 'Înălțimea buzz-ului', style: { width: '100%' }, oninput: () => { if (tone) tone.setFreq(M.freq(+range.value), 0.03); } });
        const btn = h('button.trompeta-blow.trompeta-hold', { type: 'button' }, 'Buzz pe muștiuc (ține apăsat)');
        hold(btn, () => { tone = A.tone(M.freq(+range.value), { type: 'sawtooth', dur: null, gain: 0.13, cutoff: 900, q: 3, attack: 0.05, vibrato: { rate: 23, depth: 18, delay: 0 } }); A.noise({ dur: 0.25, gain: 0.03, filter: 'highpass', freq: 3000 }); btn.classList.add('on'); cleanup(() => { if (tone) tone.stop(); tone = null; }); },
          () => { if (tone) tone.stop(); tone = null; btn.classList.remove('on'); });
        let sir = null;
        const siren = h('button.btn', { type: 'button', onclick: () => { if (sir) return; const t0 = performance.now(); const tn = A.tone(M.freq(50), { type: 'sawtooth', dur: null, gain: 0.13, cutoff: 900, q: 3, attack: 0.05, vibrato: { rate: 23, depth: 18, delay: 0 } }); sir = raf((ts) => { const k = (ts - t0) / 4000; if (k >= 1) { tn.stop(); sir(); sir = null; return; } const mm = 50 + 16 * Math.sin(k * Math.PI); range.value = mm; tn.setFreq(M.freq(mm), 0.02); }); cleanup(() => tn.stop()); } }, 'Ascultă o sirenă');
        el.append(h('div.stage', btn, h('label.field', 'Mai jos ← înălțimea → mai sus', range), h('div.row', siren, h('span.muted.small', 'Apoi imit-o tu, pe muștiucul adevărat.'))));
      } },
    { id: 'prima-nota', title: 'Prima notă: Sol sau Do', level: 1, minutes: 7,
      html: `<p>Pune muștiucul în trompetă (o răsucire ușoară, fără să-l bați cu palma), nu apăsa niciun piston și fă exact ce ai făcut la buzz: inspiră adânc și suflă „tuuu”.</p>
<p>Va ieși una dintre două note, și <b>amândouă sunt corecte</b>:</p>
<ul><li><b>Sol (G4)</b> – pe a doua linie a portativului. Iese când aerul e ceva mai rapid.</li>
<li><b>Do grav (C4)</b> – sub portativ, pe o linie suplimentară. Iese când buzele sunt mai relaxate.</li></ul>
<p>Ascultă-le mai jos și află care este a ta. Apoi încearc-o pe cealaltă: pentru Sol gândește „tii” și suflă mai repede; pentru Do gândește „too” și lasă falca puțin în jos.</p>
<p>Dacă iese ceva mult mai sus (Do de sus), strângi prea tare – relaxează colțurile. Dacă iese doar aer, apropie buzele și umezește-le.</p>
<p class="note">Notele de aici sunt cele <b>scrise</b> pentru trompetă. Un pian care vrea să cânte aceeași înălțime apasă cu un ton mai jos: Sol-ul tău sună Fa. Lasă deocamdată comutatorul pe „sunet real”, ca să te potrivești cu trompeta adevărată.</p>`,
      demo(el) {
        const msg = h('p', { style: { minHeight: '3em' } }, 'Ține apăsat un buton și compară cu ce îți iese ție.');
        const tp = trumpet();
        const mk = (m, lab, txt) => holdNote(lab, () => m, null, (on) => { tp.setBlow(on); msg.textContent = on ? txt : msg.textContent; });
        el.append(h('div.stage', h('div.row', { style: { gap: '18px' } }, staffEl([60, 67, 72], { labels: true, dx: 40, aria: 'Do grav, Sol și Do de sus pe portativ' }),
          h('div.col', { style: { flex: '1 1 200px' } }, h('div.row', mk(60, 'Do grav (C4)', 'Do grav: buze relaxate, aer cald și lent. Sună real Si♭.'), mk(67, 'Sol (G4)', 'Sol: aer mai rapid, colțurile ferme. Sună real Fa.'), mk(72, 'Do de sus (C5)', 'Do de sus: aceeași digitație, dar e prea sus pentru prima zi. Coboară spre Sol.')), msg)),
          tp.el, h('div.row', { style: { justifyContent: 'space-between' } }, h('span.muted.small', 'Toate trei se cântă fără niciun piston apăsat.'), pitchToggle())));
      } },
    { id: 'pistoane', title: 'Pistoanele și cele 7 combinații', level: 1, minutes: 8,
      html: `<p>Fiecare piston apăsat adaugă o bucată de tub. Țeavă mai lungă înseamnă sunet mai grav:</p>
<div class="scroll-x"><table><tr><th>Piston</th><th>Coboară cu</th><th>Tub adăugat (aprox.)</th></tr>
<tr><td>2 (mijlocul)</td><td>1 semiton</td><td>9 cm</td></tr>
<tr><td>1 (arătătorul)</td><td>2 semitonuri (un ton)</td><td>18 cm</td></tr>
<tr><td>3 (inelarul)</td><td>3 semitonuri (un ton și jumătate)</td><td>28 cm</td></tr></table></div>
<p>Combinându-le obții <b>șapte lungimi de tub</b>, fiecare cu un semiton mai jos decât precedenta:</p>
<p><b>0 → 2 → 1 → 1-2 → 2-3 → 1-3 → 1-2-3</b></p>
<p>Pistonul 3 singur coboară tot trei semitonuri, ca 1-2, de aceea nu apare în listă: combinația 1-2 e mai comodă și mai bine acordată.</p>
<p>Pornind de la Sol (fără pistoane) și ținând buzele la fel, cele șapte combinații dau Sol, Fa♯, Fa, Mi, Mi♭, Re, Do♯. Apasă-le mai jos, în ordine.</p>
<p class="note">Apasă pistoanele <b>repede și până la capăt</b>. Un piston pe jumătate apăsat înfundă sunetul. Combinațiile 1-3 și 1-2-3 ies puțin prea sus; mai târziu le vei corecta împingând culisa 3 cu inelarul stâng.</p>`,
      demo(el) {
        const tp = trumpet(), out = h('p', { style: { minHeight: '3em' } }, 'Atinge o combinație ca s-o auzi pornind de la Sol.'), rowB = h('div.row');
        const pick = (c, when, quiet) => {
          tp.setValves(c.v); [...rowB.children].forEach((b, i) => b.setAttribute('aria-pressed', String(COMBOS[i] === c)));
          const add = TUBE_CM * (Math.pow(2, c.drop / 12) - 1);
          out.replaceChildren(h('b', vLabel(c.v) === '0' ? 'Fără pistoane' : 'Pistoane ' + c.key), ': coboară ' + c.drop + (c.drop === 1 ? ' semiton' : ' semitonuri') + ', țeava e mai lungă cu ≈ ' + Math.round(add) + ' cm. Sol devine ', h('b', both(67 - c.drop)), '.');
          if (!quiet) { brass(pm(67 - c.drop), { when: when || 0, dur: null }).stop((when || A.now()) + 0.7); cleanup(hush); }
        };
        COMBOS.forEach((c) => rowB.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(c) }, vd(c.v), ' ', c.key)));
        let touts = [];
        const all = h('button.btn.primary', { type: 'button', onclick: () => { touts.forEach(clearTimeout); hush(); const t0 = A.now() + 0.1; touts = COMBOS.map((c, i) => setTimeout(() => pick(c, 0, true), i * 800 + 100)); COMBOS.forEach((c, i) => brass(pm(67 - c.drop), { when: t0 + i * 0.8, dur: null }).stop(t0 + i * 0.8 + 0.7)); cleanup(() => touts.forEach(clearTimeout)); } }, 'Coboară cromatic prin toate cele 7');
        el.append(h('div.stage', tp.el, rowB, out, h('div.row', { style: { justifyContent: 'space-between' } }, all, pitchToggle())));
        pick(COMBOS[0], 0, true);
      } },
    { id: 'armonice', title: 'Seria armonicelor: aceeași digitație, note diferite', level: 2, minutes: 9,
      html: `<p>Ai văzut deja că, fără niciun piston, poți cânta și Do, și Sol. Nu e o întâmplare: un tub de o lungime dată poate vibra doar pe anumite note, numite <b>armonice</b> sau <b>parțiale</b>. Buzele aleg pe care dintre ele „prinde” tubul.</p>
<p>Fără pistoane, treptele folosite sunt (note scrise):</p>
<p><b>Do grav (C4) – Sol (G4) – Do (C5) – Mi (E5) – Sol (G5) – Do înalt (C6)</b></p>
<p>Observă că treptele se îndesesc pe măsură ce urci: jos sunt la o cvintă distanță, sus la o terță. De aceea notele înalte sunt mai greu de nimerit – buzele trebuie să fie tot mai precise.</p>
<p>Fiecare combinație de pistoane mută <b>toată scara</b> mai jos cu același număr de semitonuri. Cu pistonul 1, treptele devin Si♭ – Fa – Si♭ – Re – Fa – Si♭. Așa se umplu golurile dintre armonice și obții toate notele cromatice.</p>
<p>Cum urci pe o treaptă mai înaltă: aer mai rapid, limba mai sus în gură (ca la „ii”), colțurile mai ferme. Cum cobori: aer mai lent și mai cald, limba jos („aa”).</p>
<p>În demonstrația de mai jos, fixează pistoanele și apasă treptele de buze. Încearcă să cânți doar cu treptele „0”: așa sună semnalele de goarnă, care nu au pistoane deloc.</p>
<p class="note">Între Sol înalt și Do înalt mai există o treaptă, parțiala a 7-a (un Si♭ prea jos). E falsă și se evită, de aceea lipsește din scară.</p>`,
      demo(el) { player(el, { latch: true, lip: 1 }); el.append(h('p.muted.small', 'Tastatură: J K L (sau 1 2 3) pentru pistoane, săgețile sus/jos pentru buze, spațiu pentru suflu.')); } },
    { id: 'atac', title: 'Atacul cu limba', level: 2, minutes: 7,
      html: `<p>Fiecare notă începe cu limba, nu cu un „hu” din piept. Limba funcționează ca o supapă: aerul stă pregătit în spatele ei, iar ea îi dă drumul.</p>
<ol><li>Vârful limbii atinge locul unde dinții de sus întâlnesc gingia.</li>
<li>Spui <b>„ta”</b> sau <b>„tu”</b>: limba se retrage scurt și aerul pornește instantaneu.</li>
<li>Limba <b>nu oprește</b> nota. Sunetul se termină când se oprește aerul, cu gura deschisă: „taa”, nu „tat”.</li></ol>
<p>Pentru note legate între ele, dar totuși articulate, folosește <b>„da”</b>: aceeași mișcare, mai moale, pe un suflu care nu se întrerupe.</p>
<p>Ascultă diferența dintre cele trei feluri de a începe o notă, apoi exersează tiparele ritmice pe Sol. Bate ritmul cu piciorul și păstrează suflul continuu sub limbă.</p>`,
      demo(el) {
        const msg = h('p.muted.small', { style: { minHeight: '2.6em' } }, 'Apasă pe rând cele trei atacuri.');
        const att = (lab, opts, txt) => h('button.btn', { type: 'button', onclick: () => { hush(); brass(pm(67), Object.assign({ dur: null }, opts)).stop(A.now() + 0.9); msg.textContent = txt; cleanup(hush); } }, lab);
        const pat = (lab, durs) => h('button.btn', { type: 'button', onclick: () => { hush(); let t = A.now() + 0.1; const spb = 60 / 84; durs.forEach((d) => { brass(pm(67), { when: t, dur: null }).stop(t + d * spb * 0.8); t += d * spb; }); cleanup(hush); } }, lab);
        el.append(h('div.stage', h('h3', 'Trei feluri de a începe nota'),
          h('div.row', att('„Ta” – atac clar', { attack: 0.02 }, '„Ta”: început precis, ca un mic „t”. Acesta este atacul de bază.'), att('„Da” – atac moale', { attack: 0.07, tongue: false }, '„Da”: început rotunjit, pentru fraze cantabile.'), att('„Ha” – fără limbă', { attack: 0.2, tongue: false, scoop: true }, '„Ha”: nota apare târziu și alunecă spre înălțime. De evitat.')), msg,
          h('h3', 'Tipare pe Sol, în 4 timpi (84 BPM)'),
          h('div.row', pat('Patru pătrimi: ta ta ta ta', [1, 1, 1, 1]), pat('Opt optimi: ta-ta ta-ta…', [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]), pat('Pătrime și două optimi', [1, 0.5, 0.5, 1, 0.5, 0.5]), pat('Doime și două pătrimi', [2, 1, 1])),
          S.ui.metronome({ bpm: 84, beats: 4 })));
      } },
    { id: 'cinci-note', title: 'Primele cinci note: Do–Re–Mi–Fa–Sol', level: 2, minutes: 9,
      html: `<p>Cu Do grav și Sol deja în buze, umpli spațiul dintre ele cu trei note noi:</p>
<div class="scroll-x"><table><tr><th>Nota scrisă</th><th>Pistoane</th><th>Unde e pe portativ</th></tr>
<tr><td>Do (C4)</td><td>0</td><td>linia suplimentară de jos</td></tr>
<tr><td>Re (D4)</td><td>1-3</td><td>sub prima linie</td></tr>
<tr><td>Mi (E4)</td><td>1-2</td><td>prima linie</td></tr>
<tr><td>Fa (F4)</td><td>1</td><td>primul spațiu</td></tr>
<tr><td>Sol (G4)</td><td>0</td><td>a doua linie</td></tr></table></div>
<p>De ce atât de multe pistoane pentru Re? Do și Re stau pe trepte de buze diferite: Do este treapta de jos a tubului liber, iar Re, Mi și Fa sunt treapta lui Sol coborâtă cu 5, 3 și 2 semitonuri. La trecerea Do → Re schimbi deci și pistoanele, și buzele.</p>
<p>Exersează rar, cu limba pe fiecare notă („ta”), urcând și coborând. Mișcă degetele exact odată cu limba.</p>`,
      demo(el) { songView(el, { id: 'cinci', bpm: 72, notes: parse('C4 D4 E4 F4 | G4:2 R:2 | G4 F4 E4 D4 | C4:2 R:2 | C4 E4 D4 F4 | E4 G4 E4:2 | D4 F4 E4 D4 | C4:4') }, { trumpet: true }); } },
    { id: 'gama', title: 'Gama Do major pe o octavă', level: 2, minutes: 9,
      html: `<p>Adaugi trei note deasupra lui Sol și ai o gamă întreagă, de la Do grav la Do de sus:</p>
<div class="scroll-x"><table><tr><th>Do</th><th>Re</th><th>Mi</th><th>Fa</th><th>Sol</th><th>La</th><th>Si</th><th>Do</th></tr>
<tr><td>0</td><td>1-3</td><td>1-2</td><td>1</td><td>0</td><td>1-2</td><td>2</td><td>0</td></tr></table></div>
<p>La, Si și Do de sus stau pe treapta următoare de buze (cea a lui Do de sus): La este Do coborât cu 1-2, Si este Do coborât cu pistonul 2. Mi și La au aceeași digitație, 1-2 – le deosebește doar tensiunea buzelor.</p>
<p>Pe măsură ce urci, <b>accelerează aerul</b> în loc să apeși muștiucul. Gândește gama ca pe o singură frază, cu un crescendo mic spre vârf.</p>
<p>Fiind instrument în Si♭, gama pe care o citești ca Do major sună de fapt <b>Si♭ major</b>.</p>
<ol><li>Cântă gama în doimi, la 60 BPM, cu o respirație la mijloc.</li><li>Apoi în pătrimi, urcând și coborând dintr-o singură respirație.</li><li>La final, în optimi – doar dacă toate notele sună curat.</li></ol>`,
      demo(el) { songView(el, { id: 'gama', bpm: 80, notes: parse('C4 D4 E4 F4 | G4 A4 B4 C5 | C5 B4 A4 G4 | F4 E4 D4 C4:1 | R:2 C4:.5 D4:.5 E4:.5 F4:.5 | G4:.5 A4:.5 B4:.5 C5:.5 C5:.5 B4:.5 A4:.5 G4:.5 | F4:.5 E4:.5 D4:.5 C4:2.5') }, { trumpet: true }); } },
    { id: 'lip-slurs', title: 'Legato de buze (lip slurs)', level: 2, minutes: 8,
      html: `<p>Un <b>lip slur</b> este trecerea de la o armonică la alta <b>fără limbă și fără să schimbi pistoanele</b>. Este cel mai bun exercițiu pentru flexibilitate și rezistență, iar trompetiștii îl fac zilnic, toată viața.</p>
<ul><li>Atacă doar prima notă. Restul curg pe același suflu.</li>
<li>Ca să urci: aer mai rapid și limba se arcuiește, de la „aa” spre „ii”. Ca să cobori: invers, „ii” spre „aa”.</li>
<li>Presiunea muștiucului rămâne aceeași. Dacă nota de sus iese doar când împingi, încetinește și caută mișcarea în aer.</li>
<li>Ține aerul în mișcare exact în momentul trecerii – acolo apare tentația să-l oprești.</li></ul>
<p>Tiparul clasic se cântă pe toate cele șapte combinații, coborând: 0, 2, 1, 1-2, 2-3, 1-3, 1-2-3. Cu cât țeava e mai lungă, cu atât trecerea e mai lină, dar cere mai mult aer.</p>
<p>Mai jos ai primele trei poziții. Notele legate apar lipite între ele. În tabul „Antrenament” găsești exercițiul complet, cu mai multe tipare.</p>`,
      demo(el) { songView(el, slurSong(SLURS[0], COMBOS.slice(0, 3)), { trumpet: true, maxBpm: 120 }); } },
    { id: 'citire', title: 'Citirea notelor și transpoziția', level: 2, minutes: 9,
      html: `<p>Muzica pentru trompetă se scrie în <b>cheia Sol</b>. Pe linii, de jos în sus: Mi – Sol – Si – Re – Fa. În spații: Fa – La – Do – Mi. Do grav stă pe o linie suplimentară sub portativ.</p>
<h3>Instrument transpozitor</h3>
<p>Trompeta în Si♭ este construită cu un ton mai jos decât pianul. Când citești și digiți <b>Do</b>, sunetul care iese este <b>Si♭</b>. Orice notă scrisă sună cu <b>un ton (2 semitonuri) mai jos</b>.</p>
<div class="scroll-x"><table><tr><th>Citești</th><th>Do</th><th>Re</th><th>Mi</th><th>Fa</th><th>Sol</th><th>La</th><th>Si</th></tr>
<tr><th>Sună</th><td>Si♭</td><td>Do</td><td>Re</td><td>Mi♭</td><td>Fa</td><td>Sol</td><td>La</td></tr></table></div>
<p>De ce se scrie așa? Ca digitațiile să rămână aceleași pe toate trompetele (în Si♭, în Do, în Mi♭): citești Do, nu apeși nimic, indiferent de instrument.</p>
<h3>Ce înseamnă în practică</h3>
<ul><li>Partiturile „pentru trompetă în Si♭” sunt deja transpuse. Citești și cânți, fără calcule.</li>
<li>Dacă vrei să cânți <b>după o partitură de pian, voce sau flaut</b>, urci totul cu un ton: unde scrie Do, tu cânți Re. Armura primește doi diezi în plus (Do major devine Re major).</li>
<li>Când dirijorul cere „Si♭ de acord”, tu cânți Do (fără pistoane).</li></ul>
<p>Această aplicație afișează mereu nota <b>scrisă</b>. Comutatorul „sunet real / ca scris” schimbă doar ce auzi. Demonstrația de mai jos pune alături nota citită și nota reală.</p>`,
      demo(el) {
        const pool = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79]; let i = 4;
        const a = h('div'), b = h('div'), la = h('b'), lb = h('b'), fing = h('span');
        const upd = () => { const m = pool[i]; a.innerHTML = staffSvg([{ m, hl: true }], { aria: 'Nota scrisă' }); b.innerHTML = staffSvg([m - 2], { flat: true, aria: 'Nota reală' }); la.textContent = wFull(m); lb.textContent = sFull(m); fing.replaceChildren(vd(primary(m).c.v), ' ' + primary(m).c.key); };
        const go = (d) => { i = Math.max(0, Math.min(pool.length - 1, i + d)); upd(); };
        const tr = () => { hush(); brass(pool[i] - 2, { dur: null }).stop(A.now() + 1); cleanup(hush); };
        el.append(h('div.stage',
          h('div.trompeta-two', h('div', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Citești și digiți'), a, la, fing), h('div', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Se aude (ca la pian)'), b, lb, h('span.muted.small', 'cu un ton mai jos'))),
          h('div.row', h('button.btn', { type: 'button', onclick: () => go(-1) }, '← Nota de jos'), h('button.btn', { type: 'button', onclick: () => go(1) }, 'Nota de sus →')),
          h('div.row', h('button.btn.primary', { type: 'button', onclick: tr }, 'Trompeta cântă nota'),
            h('button.btn', { type: 'button', onclick: () => { tr(); piano(pool[i] - 2, { when: A.now() + 0.02 }); } }, 'Cu pianul pe nota reală'),
            h('button.btn', { type: 'button', onclick: () => { tr(); piano(pool[i], { when: A.now() + 0.02 }); } }, 'Cu pianul pe nota scrisă')),
          h('p.muted.small', 'Când pianul cântă nota reală, cele două se contopesc. Când cântă nota scrisă, auzi o disonanță de un ton: de aceea pianistul și trompetistul nu pot citi de pe aceeași foaie.')));
        upd();
      } },
    { id: 'piesa', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 12,
      html: `<p>Tema din finalul Simfoniei a IX-a de Beethoven (1824) folosește exact cele cinci note pe care le știi, plus o singură notă nouă: <b>Sol grav (G3)</b>, cu pistoanele <b>1-3</b>, pe treapta de jos a buzelor – aceeași digitație ca Re, dar cu buzele relaxate ca la Do grav.</p>
<h3>Cum o înveți</h3>
<ol><li><b>Ascultă</b> piesa o dată, urmărind pistoanele.</li>
<li><b>Digitează în tăcere</b> pe trompetă în timp ce rulează redarea, spunând numele notelor.</li>
<li><b>Pas cu pas:</b> cântă fiecare notă cu butonul „Pas →”, fără ritm.</li>
<li><b>Pe fraze:</b> piesa are patru rânduri de câte patru măsuri. Rândurile 1, 2 și 4 sunt aproape identice; doar al treilea e nou.</li>
<li><b>Cu tempo:</b> începe la 60–70 BPM și urcă abia când iese curat de trei ori la rând.</li></ol>
<p>Respiră la sfârșitul fiecărui rând (după doime). Atacă fiecare notă cu „ta”, iar cele două optimi din rândul al treilea leagă-le ușor, cu „ta-da”.</p>
<p class="note">Ai terminat cursul de bază. De aici, continuă zilnic cu note lungi, lip slurs și piesele din tabul „Piese”.</p>`,
      demo(el) { songView(el, { id: 'oda', bpm: 92, notes: parse(ODA) }, { trumpet: true }); } },
  ];

  /* ================= TAB: Cântă ================= */
  function tabPlay(el) {
    player(el);
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cum se cântă'),
        h('div.trompeta-keys.small', h('span', h('kbd', 'J'), ' ', h('kbd', 'K'), ' ', h('kbd', 'L'), ' sau ', h('kbd', '1'), ' ', h('kbd', '2'), ' ', h('kbd', '3'), ' – pistoanele'), h('span', h('kbd', '↑'), ' ', h('kbd', '↓'), ' – tensiunea buzelor'), h('span', h('kbd', 'Spațiu'), ' – suflă')),
        h('p.small', 'Pe telefon: ține pistoanele cu o mână și atinge cu cealaltă treptele de buze – fiecare treaptă sună cât o ții apăsată. Poți schimba pistoanele și treapta în timpul suflului, ca la un legato adevărat.')),
      h('div.card', h('h3', 'Trompeta este în Si♭'),
        h('p.small', 'Nota mare de pe ecran este cea scrisă în partitură. Sunetul real este cu un ton mai jos: Do scris sună Si♭. Cu „ca scris (în Do)” auzi înălțimea de pe hârtie, utilă dacă verifici la pian.')),
      h('div.card', h('h3', 'Încearcă'),
        h('p.small', 'Gama Do major: Do (0, treapta 1) – Re (1-3) – Mi (1-2) – Fa (1), apoi urcă pe treapta 2 pentru Sol (0); La (1-2) și Si (2) se cântă pe treapta 3, la fel ca Do de sus (0).'),
        h('p.small', 'Semnal de goarnă: fără pistoane, doar treptele Sol – Do – Mi – Sol.'))));
  }

  /* ================= TAB: Digitații ================= */
  const PLAY_ICON = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z"/></svg>';
  function tabChart(el) {
    const one = (m, dur) => { hush(); brass(pm(m), { dur: null }).stop(A.now() + (dur || 0.9)); cleanup(hush); };
    const tb = h('tbody');
    for (let m = LOW; m <= HIGH; m++) {
      const fs = fingerings(m), alts = fs.slice(1);
      tb.append(h('tr' + (isAcc(m) ? '' : '.nat') + (pc(m) === 0 && m > LOW ? '.oct' : ''),
        h('td', both(m), ' ', h('span.muted.small', intl(m))),
        h('td', roF(m - 2), ' ', h('span.muted.small', intlF(m - 2))),
        h('td', h('span.row', { style: { gap: '8px', flexWrap: 'nowrap', whiteSpace: 'nowrap' } }, vd(fs[0].c.v), h('b', fs[0].c.key)), alts.length ? h('div.muted.small', 'sau ' + alts.map((f) => f.c.key).join(', ')) : null),
        h('td', h('button.trompeta-play', { type: 'button', 'aria-label': 'Ascultă ' + wFull(m), html: PLAY_ICON, onclick: () => one(m) }))));
    }
    const table = h('table.trompeta-table', h('thead', h('tr', h('th', 'Nota scrisă'), h('th', 'Sună'), h('th', 'Pistoane (și alternativ)'), h('th', ''))), tb);

    // matricea armonicelor
    let sel = 0;
    const mBody = h('tbody'), detail = h('div.col');
    const stdKey = (m) => primary(m).c.key;
    COMBOS.forEach((c, ci) => {
      const tr = h('tr', h('th.rowh', { scope: 'row' }, h('button.btn', { type: 'button', style: { width: '100%', display: 'flex', gap: '8px', alignItems: 'center', minWidth: '118px' }, onclick: () => pick(ci) }, vd(c.v), c.key)));
      PARTIALS.forEach((p) => { const m = p.m - c.drop; tr.append(h('td', h('button' + (stdKey(m) === c.key ? '.std' : ''), { type: 'button', 'aria-label': wFull(m) + ' cu ' + vSpoken(c.v), onclick: () => { pick(ci); one(m); } }, roS(m)))); });
      mBody.append(tr);
    });
    function pick(ci) {
      sel = ci; const c = COMBOS[ci]; [...mBody.children].forEach((r, i) => r.classList.toggle('sel', i === ci));
      const ms = PARTIALS.map((p) => p.m - c.drop);
      detail.replaceChildren(
        h('div.row', h('h4', c.key === '0' ? 'Fără pistoane' : 'Pistoanele ' + c.key), h('span.chip', c.drop ? '−' + c.drop + (c.drop === 1 ? ' semiton' : ' semitonuri') : 'tubul de bază'), h('span.muted.small', 'țeavă ≈ ' + Math.round(TUBE_CM * Math.pow(2, c.drop / 12)) + ' cm')),
        h('div.scroll-x', staffEl(ms, { labels: true, dx: 42, aria: 'Seria armonicelor pentru ' + vSpoken(c.v) })),
        h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { hush(); const t0 = A.now() + 0.08; ms.forEach((m, i) => brass(pm(m), { when: t0 + i * 0.5, dur: null }).stop(t0 + i * 0.5 + 0.44)); cleanup(hush); } }, 'Ascultă seria'),
          h('span.muted.small', 'Sună real: ' + ms.map((m) => roF(m - 2)).join(' – '))));
    }
    el.append(
      h('div.row', { style: { justifyContent: 'space-between' } }, h('p.muted', { style: { maxWidth: '60ch' } }, 'Toate notele sunt cele scrise pentru trompeta în Si♭. Coloana „Sună” arată înălțimea reală, cu un ton mai jos.'), pitchToggle()),
      h('div.card', h('h3', 'Tabel cromatic: Fa♯ grav (F♯3) – Do înalt (C6)'),
        h('p.muted.small', 'Digitația standard este cea cu țeava cea mai scurtă. Alternativele sună la fel, dar puțin diferit ca acordaj; se folosesc la triluri și pasaje rapide.'),
        h('div.scroll-x', table),
        h('p.small', h('b', 'De ținut minte: '), 'Re grav și Do♯ grav (1-3, 1-2-3) ies prea sus – împinge culisa 3. Mi de sus (0) și Re de sus (1) tind să fie puțin jos. Pistonul 3 singur poate înlocui 1-2.')),
      h('div.card', h('h3', 'Seria armonicelor pentru fiecare combinație'),
        h('p.muted.small', 'Fiecare rând este o lungime de tub; fiecare coloană, o treaptă de buze. Celulele colorate sunt digitațiile standard. Atinge o notă ca s-o auzi.'),
        h('div.scroll-x', h('table.trompeta-matrix', h('thead', h('tr', h('th.rowh', 'Pistoane'), PARTIALS.map((p) => h('th', 'parțiala ' + p.n)))), mBody)),
        detail));
    pick(0);
  }

  /* ================= TAB: Antrenament ================= */
  function scoreBox(key) {
    const s = { ok: 0, n: 0, streak: 0, best: st.get('best.' + key, 0) };
    const a = h('b.num', '0 / 0'), b = h('b.num', '0'), c = h('b.num', String(s.best));
    const el = h('div.trompeta-score', h('div', a, h('span.muted.small', 'corecte')), h('div', b, h('span.muted.small', 'serie')), h('div', c, h('span.muted.small', 'record')));
    return { el, add(good) { s.n++; if (good) { s.ok++; s.streak++; if (s.streak > s.best) { s.best = s.streak; st.set('best.' + key, s.best); } } else s.streak = 0; a.textContent = s.ok + ' / ' + s.n; b.textContent = String(s.streak); c.textContent = String(s.best); } };
  }
  function gameValves(el) {
    const POOLS = { usor: [60, 62, 64, 65, 67, 69, 71, 72], mediu: Array.from({ length: 20 }, (_, i) => 60 + i), tot: Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i) };
    let pool = st.get('quiz.pool', 'usor'), target = 0, v = [0, 0, 0], done = false;
    const sc = scoreBox('pistoane'), name = h('div.trompeta-big'), staffBox = h('div', { style: { lineHeight: 0 } }), fb = h('p.trompeta-fb', { 'aria-live': 'polite' });
    const tg = [0, 1, 2].map((i) => h('button', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Pistonul ' + (i + 1), onclick: () => { if (done) return; v[i] = v[i] ? 0 : 1; tg[i].setAttribute('aria-pressed', String(!!v[i])); } }, String(i + 1)));
    const check = h('button.btn.primary', { type: 'button', onclick: () => (done ? next() : verify()) }, 'Verifică');
    function next() {
      let m; do { m = POOLS[pool][Math.floor(Math.random() * POOLS[pool].length)]; } while (m === target);
      target = m; v = [0, 0, 0]; done = false; tg.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      name.replaceChildren(roS(m), h('small', intl(m))); staffBox.innerHTML = staffSvg([{ m, hl: true }], { aria: 'Nota ' + wFull(m) });
      fb.className = 'trompeta-fb'; fb.textContent = 'Apasă pistoanele potrivite (sau niciunul), apoi „Verifică”.'; check.textContent = 'Verifică';
    }
    function verify() {
      const fs = fingerings(target), d = dropOf(v), std = fs[0], ok = fs.some((f) => f.c.drop === d), isStd = std.c.drop === d && !(v[2] && !v[0] && !v[1]);
      done = true; sc.add(ok); check.textContent = 'Următoarea notă';
      fb.className = 'trompeta-fb ' + (ok ? 'good' : 'bad');
      fb.textContent = ok ? (isStd ? 'Corect! ' + roS(target) + ' = ' + std.c.key + '.' : 'Merge, dar e digitație alternativă. Standard: ' + std.c.key + '.') : 'Nu chiar. ' + roS(target) + ' se cântă cu ' + std.c.key + (vLabel(v) === '0' ? '' : '; ' + vLabel(v) + ' nu dă această notă') + '.';
      hush(); brass(pm(target), { dur: null }).stop(A.now() + 0.8); cleanup(hush);
    }
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Ce pistoane pentru nota…?'), sc.el),
      h('div.row', { style: { gap: '16px' } }, staffBox, name),
      h('div.row', { style: { gap: '16px' } }, h('div.trompeta-toggles', tg), check), fb,
      h('div.row', h('span.muted.small', 'Note:'), seg([['usor', 'Do4–Do5, naturale'], ['mediu', 'Do4–Sol5, cromatic'], ['tot', 'Tot registrul']], pool, (p) => { pool = p; st.set('quiz.pool', p); next(); }, 'Dificultate'))));
    next();
  }
  function gameEar(el) {
    let hard = st.get('ear.hard', false), target = -1, done = true;
    const sc = scoreBox('auz'), fb = h('p.trompeta-fb', { 'aria-live': 'polite' }, 'Apasă „Întrebare nouă”. Auzi întâi Do grav (reperul), apoi treapta misterioasă.'), opts = h('div.row');
    const playQ = () => { hush(); const t = A.now() + 0.08; brass(pm(60), { when: t, dur: null }).stop(t + 0.7); brass(pm(PARTIALS[target].m), { when: t + 1, dur: null }).stop(t + 2); cleanup(hush); };
    const again = h('button.btn', { type: 'button', disabled: true, onclick: playQ }, 'Ascultă din nou');
    const nextB = h('button.btn.primary', { type: 'button', onclick: () => { const n = hard ? 6 : 4; let t; do { t = Math.floor(Math.random() * n); } while (t === target); target = t; done = false; again.disabled = false; fb.className = 'trompeta-fb'; fb.textContent = 'Care treaptă s-a auzit a doua?'; draw(); playQ(); } }, 'Întrebare nouă');
    function draw() {
      opts.replaceChildren();
      PARTIALS.slice(0, hard ? 6 : 4).forEach((p, i) => opts.append(h('button.btn', { type: 'button', disabled: done && target < 0, onclick: () => {
        if (target < 0) return;
        if (done) { hush(); brass(pm(p.m), { dur: null }).stop(A.now() + 0.8); cleanup(hush); return; }
        done = true; const ok = i === target; sc.add(ok); fb.className = 'trompeta-fb ' + (ok ? 'good' : 'bad');
        fb.textContent = (ok ? 'Corect: ' : 'Era ') + PARTIALS[target].nick + ' (' + intl(PARTIALS[target].m) + '), parțiala ' + PARTIALS[target].n + '. Acum poți atinge treptele ca să le compari.';
        [...opts.children].forEach((b, k) => b.classList.toggle('on', k === target));
      } }, p.nick + ' · p.' + p.n)));
    }
    draw();
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Care armonică se aude?'), sc.el),
      h('p.muted.small', 'Toate sunetele sunt fără pistoane. Învață să recunoști treapta după distanța față de Do grav: cvintă, octavă, octavă plus terță…'),
      h('div.row', nextB, again), opts, fb,
      h('div.row', h('span.muted.small', 'Trepte:'), seg([[false, 'primele 4'], [true, 'toate 6']], hard, (x) => { hard = x; st.set('ear.hard', x); target = -1; done = true; again.disabled = true; draw(); fb.className = 'trompeta-fb'; fb.textContent = 'Apasă „Întrebare nouă”.'; }, 'Număr de trepte'), pitchToggle())));
  }
  function gameLong(el) {
    const NOTES = [67, 60, 64, 65, 62, 69, 72, 55]; let m = 67, secs = st.get('long.secs', 8), stopFn = null, touts = [];
    const total = st.get('long.total', 0), tot = h('b.num', String(total));
    const big = h('div.trompeta-big', { style: { textAlign: 'center' } }, '0,0 s'), phase = h('p', { style: { textAlign: 'center', fontWeight: 700 } }, 'Alege nota și durata, apoi pornește. Cântă odată cu sunetul.'), bar = h('i'), info = h('div.row');
    const upd = () => info.replaceChildren(h('b', wFull(m)), vd(primary(m).c.v), h('span', primary(m).c.key), h('span.muted.small', 'sună ' + sFull(m)));
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (stopFn ? halt('Oprit. Încearcă din nou, cu o inspirație mai adâncă.') : start()) }, 'Pornește');
    function halt(msg) { if (stopFn) stopFn(); stopFn = null; touts.forEach(clearTimeout); touts = []; hush(); btn.textContent = 'Pornește'; if (msg) phase.textContent = msg; }
    function start() {
      btn.textContent = 'Oprește'; bar.style.width = '0'; big.textContent = '0,0 s';
      const c = A.ctx(), t0 = c.currentTime + 0.1;
      for (let i = 0; i < 4; i++) { A.tone(i === 3 ? 1320 : 990, { when: t0 + i, dur: 0.04, gain: 0.1, type: 'square' }); touts.push(setTimeout(() => { phase.textContent = i < 2 ? 'Pregătește-te… ' + (i + 1) : 'Inspiră adânc… ' + (i + 1); }, i * 1000 + 100)); }
      const ts = t0 + 4, voice = brass(pm(m), { when: ts, dur: null, gain: 0.18 }); voice.stop(ts + secs);
      stopFn = raf(() => {
        const t = c.currentTime - ts; if (t < 0) return;
        phase.textContent = 'Suflă egal: același volum, aceeași înălțime.';
        big.textContent = Math.min(secs, t).toFixed(1).replace('.', ',') + ' s'; bar.style.width = Math.min(100, (t / secs) * 100) + '%';
        if (t >= secs) { const n = st.get('long.total', 0) + 1; st.set('long.total', n); tot.textContent = String(n); halt('Bravo! ' + secs + ' secunde pe ' + roS(m) + '. Odihnește buzele la fel de mult cât ai cântat.'); }
      });
      cleanup(() => touts.forEach(clearTimeout));
    }
    upd();
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Note lungi cu cronometru'), h('span.small', 'Note lungi reușite: ', tot)),
      h('p.muted.small', 'Nota lungă este exercițiul de bază pentru sunet. Patru bătăi de pregătire (inspiri pe ultimele două), apoi ții nota fără să tremure și fără să scadă.'),
      h('div.row', h('label.field', 'Nota', h('select', { onchange: (e) => { m = +e.target.value; upd(); halt(); } }, NOTES.map((x) => h('option', { value: x }, wFull(x) + ' – ' + primary(x).c.key)))), h('div.col', { style: { gap: '4px' } }, h('span.muted.small', { style: { fontWeight: 600 } }, 'Durata'), seg([[4, '4 s'], [8, '8 s'], [12, '12 s'], [16, '16 s']], secs, (s) => { secs = s; st.set('long.secs', s); halt(); }, 'Durata notei'))),
      info, big, h('div.trompeta-meter', bar), phase, h('div.row', { style: { justifyContent: 'space-between' } }, btn, pitchToggle())));
  }
  function gameSlur(el) {
    let pat = SLURS[0], all = true; const box = h('div.col');
    const draw = () => { runCleanups(); box.replaceChildren(); songView(box, slurSong(pat, all ? COMBOS : COMBOS.slice(0, 3)), { trumpet: true, maxBpm: 132 }); };
    el.append(h('div.card', h('h3', 'Lip slurs ghidate'),
      h('p.muted.small', 'Atacă doar prima notă din fiecare grup, restul se leagă din buze și aer. Pistoanele rămân nemișcate până la pauză; în pauză respiri și treci la combinația următoare.'),
      h('div.row', h('label.field', 'Tipar', h('select', { onchange: (e) => { pat = SLURS.find((s) => s.id === e.target.value); draw(); } }, SLURS.map((s) => h('option', { value: s.id }, s.name)))),
        h('div.col', { style: { gap: '4px' } }, h('span.muted.small', { style: { fontWeight: 600 } }, 'Poziții'), seg([[true, 'toate 7'], [false, 'primele 3']], all, (x) => { all = x; draw(); }, 'Număr de poziții')))), box);
    draw();
  }
  function tabTrain(el) {
    const GAMES = [['pistoane', 'Pistoane', gameValves], ['auz', 'Auz: armonice', gameEar], ['lungi', 'Note lungi', gameLong], ['slurs', 'Lip slurs', gameSlur]];
    let cur = st.get('train', 'pistoane'); if (!GAMES.some((g) => g[0] === cur)) cur = 'pistoane';
    const box = h('div.col', { style: { gap: '16px' } });
    const show = (id) => { cur = id; st.set('train', id); runCleanups(); box.replaceChildren(); GAMES.find((g) => g[0] === id)[2](box); };
    el.append(seg(GAMES.map((g) => [g[0], g[1]]), cur, show, 'Alege exercițiul'), box);
    show(cur);
  }

  /* ================= TAB: Piese ================= */
  function tabSongs(el) {
    let cur = st.get('song', 'stea'); if (!SONGS.some((s) => s.id === cur)) cur = 'stea';
    const box = h('div.col', { style: { gap: '14px' } });
    const show = (id) => {
      cur = id; st.set('song', id); runCleanups(); const s = SONGS.find((x) => x.id === id);
      box.replaceChildren(h('div.col', { style: { gap: '4px' } }, h('h2', s.title), h('p.muted.small', s.src + ' · domeniu public · ambitus scris ' + s.amb), h('p', s.tip)));
      songView(box, s, { trumpet: true });
    };
    el.append(seg(SONGS.map((s) => [s.id, s.title.replace(/ \(.*/, '').replace(/ – .*/, '')]), cur, show, 'Alege piesa'), box,
      h('p.muted.small', 'Sfat: redă piesa și digitează în tăcere pe trompetă; apoi cântă pas cu pas; abia la urmă împreună cu redarea, la un tempo mic.'));
    show(cur);
  }

  S.register({
    id: ID, name: 'Trompetă', family: 'Suflători',
    tagline: 'Trei pistoane, șapte combinații și buzele care aleg nota: de la primul buzz la „Odă bucuriei”.',
    intro: 'Trompetă în Si♭: afișăm nota scrisă în partitură, iar sunetul real este cu un ton mai jos. Apeși pistoanele, alegi tensiunea buzelor și sufli.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
    ],
  });
})();
