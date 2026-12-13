/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul CORNET (în Si♭, 3 piston-uri).
   Aplicația afișează nota SCRISĂ; sunetul real este cu un ton (2 semitonuri) mai jos. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'cornet';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ================= model: tubul și piston-urile ================= */
  // Note scrise, MIDI (Do4 = 60). Armonicele folosite ale tubului liber (2,3,4,5,6,8).
  const PART = [60, 67, 72, 76, 79, 84];
  const PART_N = [2, 3, 4, 5, 6, 8];
  const PART_NAME = ['Do4', 'Sol4', 'Do5', 'Mi5', 'Sol5', 'Do6'];
  const DROP_V = { 0: [0, 0, 0], 1: [0, 1, 0], 2: [1, 0, 0], 3: [1, 1, 0], 4: [0, 1, 1], 5: [1, 0, 1], 6: [1, 1, 1] };
  const VAL_DROP = [2, 1, 3]; // piston 1 = 2 semitonuri, 2 = 1, 3 = 3
  const LOW = 54, HIGH = 84; // Fa♯3 – Do6 scris
  const dropOf = (v) => v.reduce((s, x, i) => s + (x ? VAL_DROP[i] : 0), 0);
  const vLabel = (v) => { const p = v.map((x, i) => (x ? i + 1 : 0)).filter(Boolean); return p.length ? p.join('-') : '0'; };
  // Toate (armonică, descreștere) care dau nota m; prima = țeava cea mai scurtă.
  function fingerings(m) {
    const r = [];
    PART.forEach((p, pi) => { const d = p - m; if (d >= 0 && d <= 6) r.push({ pi, drop: d, v: DROP_V[d] }); });
    return r.sort((a, b) => a.drop - b.drop);
  }
  const primary = (m) => fingerings(m)[0];

  const pc = (m) => ((m % 12) + 12) % 12;
  const RO_W = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const IN_W = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const RO_F = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const IN_F = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const oct = (m) => Math.floor(m / 12) - 1;
  const wFull = (m) => RO_W[pc(m)] + ' (' + IN_W[pc(m)] + oct(m) + ')';
  const wShort = (m) => RO_W[pc(m)] + oct(m);
  const sFull = (m) => RO_F[pc(m - 2)] + ' (' + IN_F[pc(m - 2)] + oct(m - 2) + ')';

  /* ================= sunet ================= */
  let real = st.get('real', true);
  let timbre = st.get('timbre', 'cornet');
  const pm = (m) => (real ? m - 2 : m);
  const live = new Set();
  // Alamă: dinte de fierăstrău -> trece-jos. Cornetul: tăiere mai joasă + strat sinusoidal (mai rotund).
  function brass(midi, o = {}) {
    const c = A.ctx(), out = A.out, f = M.freq(midi), t = Math.max(o.when || 0, c.currentTime);
    const tb = o.timbre || timbre, cor = tb === 'cornet';
    const att = o.attack == null ? (cor ? 0.05 : 0.032) : o.attack;
    const g = (o.gain == null ? 0.2 : o.gain) * Math.min(1.25, Math.pow(330 / f, 0.35));
    const osc = c.createOscillator(), flt = c.createBiquadFilter(), env = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f * 0.985, t);
    osc.frequency.exponentialRampToValueAtTime(f, t + 0.045);
    const mul = cor ? 2.7 : 4.6, top = cor ? 3200 : 5600;
    const cut = (hz) => Math.min(hz * mul, top);
    flt.type = 'lowpass'; flt.Q.value = cor ? 0.7 : 1.4;
    flt.frequency.setValueAtTime(Math.min(f * 1.3, 1100), t);
    flt.frequency.linearRampToValueAtTime(Math.min(f * (cor ? 4.5 : 7.5), 6500), t + att * 1.6);
    flt.frequency.setTargetAtTime(cut(f), t + att * 1.6, 0.14);
    const peak = (o.accent ? 1.5 : 1.15);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(g * peak, t + att);
    env.gain.setTargetAtTime(g, t + att, 0.09);
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.setTargetAtTime(cor ? 6 : 4, t + 0.7, 0.4);
    lfo.connect(lg); lg.connect(osc.detune);
    osc.connect(flt); flt.connect(env); env.connect(out);
    let sine = null;
    if (cor) {
      sine = c.createOscillator(); const sg = c.createGain(); sine.type = 'sine'; sine.frequency.setValueAtTime(f, t); sg.gain.value = 0.55;
      sine.connect(sg); sg.connect(env); sine.start(t);
    }
    osc.start(t); lfo.start(t);
    if (o.tongue !== false) A.noise({ when: t, dur: 0.04, gain: cor ? 0.015 : 0.035, filter: 'bandpass', freq: cor ? 1400 : 2100, q: 0.7 });
    let stopped = false;
    const voice = {
      stop(at) {
        if (stopped) return; stopped = true;
        const s = Math.max(at || 0, c.currentTime);
        env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, o.rel || 0.035);
        try { osc.stop(s + 0.35); lfo.stop(s + 0.35); if (sine) sine.stop(s + 0.35); } catch (e) {}
      },
      freqAt(m2, when) { // legato: schimbă înălțimea fără atac nou
        if (stopped) return;
        const w = Math.max(when || 0, c.currentTime), f2 = M.freq(m2);
        osc.frequency.cancelScheduledValues(w); osc.frequency.setTargetAtTime(f2, w, 0.011);
        if (sine) { sine.frequency.cancelScheduledValues(w); sine.frequency.setTargetAtTime(f2, w, 0.011); }
        flt.frequency.cancelScheduledValues(w); flt.frequency.setTargetAtTime(cut(f2), w, 0.03);
        env.gain.setTargetAtTime(g * 0.6, w, 0.008); env.gain.setTargetAtTime(g, w + 0.028, 0.03);
      },
    };
    live.add(voice);
    osc.onended = () => { live.delete(voice); try { env.disconnect(); lfo.disconnect(); } catch (e) {} };
    return voice;
  }
  function hush() { live.forEach((v) => v.stop()); }
  // notă scurtă programată; m = nota scrisă
  function note(m, when, dur, o) { const v = brass(pm(m), Object.assign({ when }, o)); v.stop(Math.max(when || 0, A.ctx().currentTime) + dur); return v; }
  const piano = (m, o = {}) => A.tone(M.freq(m), Object.assign({ partials: [1, 0.5, 0.28, 0.14], attack: 0.006, decay: 0.8, sustain: 0.1, dur: 0.9, release: 0.3, gain: 0.28 }, o));

  const cleanups = [];
  const timers = new Set();
  function runCleanups() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { console.error(e); } } timers.forEach((t) => clearTimeout(t)); timers.clear(); hush(); }
  function cleanup(fn) { cleanups.push(fn); S.onLeave(runCleanups); }
  function later(fn, ms) { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); S.onLeave(runCleanups); return t; }
  function every(fn, ms) { const t = setInterval(fn, ms); cleanup(() => clearInterval(t)); return () => clearInterval(t); }

  /* ================= stil ================= */
  if (!document.getElementById('cornet-style')) {
    document.head.append(h('style', { id: 'cornet-style' }, `
.cornet-seg{display:inline-flex;align-self:flex-start;max-width:100%;border:1px solid var(--line);border-radius:9px;overflow:hidden;flex-wrap:wrap}
.cornet-seg button{border:0;background:var(--surface);color:var(--ink);padding:8px 12px;min-height:40px;font-weight:600;cursor:pointer;font-size:.9rem}
.cornet-seg button+button{border-left:1px solid var(--line)}
.cornet-seg button[aria-pressed="true"]{background:var(--brass-soft);box-shadow:inset 0 -3px 0 var(--brass)}
.stage .cornet-seg{border-color:var(--stage-line)}
.stage .cornet-seg button{background:transparent;color:var(--stage-ink)}
.stage .cornet-seg button+button{border-color:var(--stage-line)}
.stage .cornet-seg button[aria-pressed="true"]{background:#3a2e17;box-shadow:inset 0 -3px 0 #e0a443}
.cornet-vd{display:inline-flex;gap:3px;vertical-align:middle}
.cornet-vd i{width:11px;height:11px;border-radius:50%;border:1.5px solid var(--muted);display:inline-block}
.cornet-vd i.on{background:var(--brass);border-color:var(--brass)}
.stage .cornet-vd i{border-color:#7f948d}.stage .cornet-vd i.on{background:#e0a443;border-color:#e0a443}
.cornet-valves{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
.cornet-valve{width:64px;height:92px;border-radius:12px;border:2px solid #7f948d;background:transparent;color:var(--stage-ink);font:700 1.3rem var(--font-body);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:8px;position:relative;touch-action:manipulation}
.cornet-valve:before{content:"";position:absolute;top:8px;width:26px;height:26px;border-radius:50%;background:#d9e2dd;transition:transform .08s}
.cornet-valve[aria-pressed="true"]{border-color:#e0a443;background:#3a2e17}
.cornet-valve[aria-pressed="true"]:before{background:#e0a443;transform:translateY(22px)}
.cornet-blow{min-width:150px;min-height:54px;border-radius:27px;border:2px solid #e0a443;background:#3a2e17;color:#f8dfa0;font:700 1rem var(--font-body);cursor:pointer;touch-action:none;user-select:none}
.cornet-blow.on{background:#e0a443;color:#14201e}
.cornet-big{font:700 1.7rem var(--font-display);color:#f8dfa0;text-align:center}
.cornet-sub{color:var(--stage-ink);text-align:center;font-size:.92rem}
.cornet-kb{display:flex;gap:4px;padding:6px 2px}
.cornet-key{flex:0 0 auto;width:46px;min-height:78px;border-radius:8px;border:1px solid #cdd6d1;background:#eef1ee;color:#14201e;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 0;font-size:.72rem;font-weight:700;cursor:pointer;touch-action:pan-x;user-select:none}
.cornet-key.acc{background:#33413e;color:#e8efe9;border-color:#4b5b57}
.cornet-key.on{background:#e0a443;color:#14201e}
.cornet-key .cornet-vd i{border-color:#7f948d}
.cornet-key.acc .cornet-vd i.on,.cornet-key .cornet-vd i.on{background:#b9812b;border-color:#b9812b}
.cornet-tbl{width:100%;border-collapse:collapse;font-size:.92rem}
.cornet-tbl th,.cornet-tbl td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:left}
.cornet-tbl tr.clk{cursor:pointer}.cornet-tbl tr.clk:hover{background:var(--brass-soft)}
.cornet-notes{display:flex;flex-wrap:wrap;gap:6px}
.cornet-n{min-width:46px;padding:5px 6px;border:1px solid var(--line);border-radius:8px;text-align:center;font-size:.8rem;background:var(--surface);color:var(--ink)}
.cornet-n b{display:block;font-size:.95rem}
.cornet-n.cur{background:var(--brass);color:#14201e;border-color:var(--brass)}
.cornet-bar{height:10px;border-radius:5px;background:var(--line);overflow:hidden}
.cornet-bar>div{height:100%;background:var(--brass);width:0}
.cornet-chk{display:flex;gap:10px;align-items:center;min-height:40px}
.cornet-chk input{width:22px;height:22px}
.cornet-opt{min-height:44px}
`));
  }

  /* ================= unelte UI ================= */
  const vd = (v) => h('span.cornet-vd', { 'aria-label': 'piston-uri ' + vLabel(v) }, v.map((x) => h('i' + (x ? '.on' : ''))));
  function seg(label, items, cur, onpick) {
    const box = h('div.cornet-seg', { role: 'group', 'aria-label': label });
    const draw = () => { box.innerHTML = ''; items.forEach(([v, t]) => box.append(h('button', { type: 'button', 'aria-pressed': String(v === cur), onclick: () => { cur = v; onpick(v); draw(); } }, t))); };
    draw(); return box;
  }
  function hold(btn, down, up) {
    let on = false;
    const end = () => { if (!on) return; on = false; btn.classList.remove('on'); up(); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (on) return; on = true; btn.classList.add('on'); try { btn.setPointerCapture(e.pointerId); } catch (x) {} down(); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave'].forEach((n) => btn.addEventListener(n, end));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!on) { on = true; btn.classList.add('on'); down(); } } });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') end(); });
    cleanup(end);
  }
  function soundToggle() {
    return h('div.row', { style: { gap: '10px' } },
      seg('Timbru', [['cornet', 'Timbru cornet'], ['trompeta', 'Timbru trompetă']], timbre, (v) => { timbre = v; st.set('timbre', v); }),
      seg('Înălțime redată', [[true, 'Sunet real (−1 ton)'], [false, 'Ca scrisă']], real, (v) => { real = v; st.set('real', v); }));
  }
  const nameChip = (m) => h('span.chip', wFull(m));

  /* ================= TAB: Cântă ================= */
  function tabPlay(el) {
    const state = { v: [0, 0, 0], pi: 0 };
    let voice = null, held = new Set();
    const cur = () => PART[state.pi] - dropOf(state.v);
    const big = h('div.cornet-big'), sub = h('div.cornet-sub'), fing = h('div.cornet-sub');
    const valveBtns = [0, 1, 2].map((i) => h('button.cornet-valve', { type: 'button', 'aria-label': 'Piston ' + (i + 1), 'aria-pressed': 'false', onclick: () => { state.v[i] = state.v[i] ? 0 : 1; refresh(); } }, String(i + 1)));
    const partSeg = h('div.cornet-seg', { role: 'group', 'aria-label': 'Armonica (poziția buzelor)' });
    const keys = [];
    function refresh() {
      const m = cur();
      big.textContent = wFull(m);
      sub.textContent = 'sună ' + sFull(m) + (m < LOW || m > HIGH ? ' (în afara ambitusului obișnuit)' : '');
      fing.innerHTML = ''; fing.append('Piston-uri: ' + vLabel(state.v) + '  ·  armonica ' + PART_N[state.pi] + ' (' + PART_NAME[state.pi] + ' cu piston-uri libere)');
      valveBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(!!state.v[i])));
      partSeg.innerHTML = '';
      PART_N.forEach((n, i) => partSeg.append(h('button', { type: 'button', 'aria-pressed': String(i === state.pi), onclick: () => { state.pi = i; refresh(); } }, 'Arm. ' + n)));
      keys.forEach((k) => k.el.classList.toggle('on', k.m === m));
      if (voice) voice.freqAt(pm(m));
    }
    const start = () => { if (!voice) voice = brass(pm(cur())); };
    const stop = () => { if (voice) { voice.stop(); voice = null; } };
    const blow = h('button.cornet-blow', { type: 'button', 'aria-label': 'Suflă (ține apăsat)' }, 'Suflă (ține apăsat)');
    hold(blow, start, stop);
    // claviatură de note scrise
    const kb = h('div.cornet-kb');
    for (let m = LOW; m <= HIGH; m++) {
      const p = primary(m); if (!p) continue;
      const k = h('div.cornet-key' + ([1, 3, 6, 8, 10].includes(pc(m)) ? '.acc' : ''), { role: 'button', tabindex: 0, 'aria-label': wFull(m) + ', piston-uri ' + vLabel(p.v) }, h('span', RO_W[pc(m)]), h('span', { style: { fontWeight: 400 } }, IN_W[pc(m)] + oct(m)), vd(p.v));
      keys.push({ m, el: k });
      hold(k, () => { const q = primary(m); state.v = q.v.slice(); state.pi = q.pi; refresh(); start(); }, stop);
      kb.append(k);
    }
    const stage = h('div.stage', { style: { padding: '18px 12px', display: 'flex', flexDirection: 'column', gap: '14px' } },
      big, sub, h('div.cornet-valves', valveBtns), h('div.row', { style: { justifyContent: 'center' } }, partSeg), h('div.row', { style: { justifyContent: 'center' } }, blow), fing);
    const onKey = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key >= '1' && e.key <= '3') { state.v[+e.key - 1] ^= 1; refresh(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); state.pi = Math.max(0, Math.min(5, state.pi + (e.key === 'ArrowUp' ? 1 : -1))); refresh(); }
      else if (e.key.toLowerCase() === 'b' && !e.repeat) { start(); blow.classList.add('on'); }
    };
    const onUp = (e) => { if (e.key.toLowerCase() === 'b') { stop(); blow.classList.remove('on'); } };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onUp);
    cleanup(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onUp); });
    el.append(h('div.col', { style: { gap: '14px' } }, stage, soundToggle(),
      h('p.muted.small', 'Cum se cântă: alege armonica (cât de „strânse” sunt buzele), apasă piston-urile (butoane care se țin apăsate pe ecran) și ține apăsat „Suflă”. Tastatură: 1, 2, 3 = piston-uri, săgeți sus/jos = armonica, B = suflă. Mai jos: atinge o notă scrisă și ține apăsat; piston-urile și armonica se aleg automat.'),
      h('div.scroll-x', kb)));
    refresh();
  }

  /* ================= TAB: Digitații ================= */
  const SCALES = [
    { n: 'Do major', c: 'Si♭ major', root: 60, nm: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'] },
    { n: 'Sol major', c: 'Fa major', root: 67, nm: ['Sol', 'La', 'Si', 'Do', 'Re', 'Mi', 'Fa♯', 'Sol'] },
    { n: 'Re major', c: 'Do major', root: 62, nm: ['Re', 'Mi', 'Fa♯', 'Sol', 'La', 'Si', 'Do♯', 'Re'] },
    { n: 'La major', c: 'Sol major', root: 69, nm: ['La', 'Si', 'Do♯', 'Re', 'Mi', 'Fa♯', 'Sol♯', 'La'] },
    { n: 'Fa major', c: 'Mi♭ major', root: 65, nm: ['Fa', 'Sol', 'La', 'Si♭', 'Do', 'Re', 'Mi', 'Fa'] },
    { n: 'Si♭ major', c: 'La♭ major', root: 70, nm: ['Si♭', 'Do', 'Re', 'Mi♭', 'Fa', 'Sol', 'La', 'Si♭'] },
    { n: 'Mi♭ major', c: 'Re♭ major', root: 63, nm: ['Mi♭', 'Fa', 'Sol', 'La♭', 'Si♭', 'Do', 'Re', 'Mi♭'] },
  ];
  const MAJ = [0, 2, 4, 5, 7, 9, 11, 12];
  function playSeq(ms, bpm, cb) {
    const c = A.ctx(), spb = 60 / bpm; let t = c.currentTime + 0.08;
    const seq = ms.concat(ms.slice(0, -1).reverse());
    seq.forEach((m, i) => { const last = i === seq.length - 1; note(m, t, spb * (last ? 1.5 : 0.9)); const tt = t; later(() => cb && cb(i, m), Math.max(0, (tt - c.currentTime) * 1000)); t += spb; });
    return seq.length;
  }
  function tabChart(el) {
    const tbody = h('tbody');
    for (let m = HIGH; m >= LOW; m--) {
      const p = primary(m); if (!p) continue;
      const alt = p.drop === 3 ? ' (sau 3)' : '';
      const tr = h('tr.clk', { tabindex: 0, onclick: () => note(m, 0, 0.9), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); note(m, 0, 0.9); } } },
        h('td', wFull(m)), h('td.muted', sFull(m)), h('td', vd(p.v), ' ', h('span.num', vLabel(p.v) + alt)), h('td.muted', 'arm. ' + PART_N[p.pi]));
      tbody.append(tr);
    }
    const scaleBox = h('div.col', { style: { gap: '12px' } });
    SCALES.forEach((sc) => {
      const ms = MAJ.map((i) => sc.root + i);
      const chips = h('div.cornet-notes'), cells = [];
      ms.forEach((m, i) => { const p = primary(m); const d = h('div.cornet-n', h('b', sc.nm[i]), p ? vLabel(p.v) : '–'); cells.push(d); chips.append(d); });
      scaleBox.append(h('div.card', h('div.row', { style: { justifyContent: 'space-between' } }, h('h4', sc.n + ' scrisă'), h('span.muted.small', 'sună ' + sc.c)),
        h('div.scroll-x', chips),
        h('div.row', h('button.btn', { type: 'button', onclick: () => playSeq(ms, 96, (i) => { const k = i < 8 ? i : 14 - i; cells.forEach((c, j) => c.classList.toggle('cur', j === k)); if (i === 14) later(() => cells.forEach((c) => c.classList.remove('cur')), 500); }) }, 'Ascultă gama'))));
    });
    const ser = PART.map((m, i) => h('div.cornet-n', h('b', PART_NAME[i]), 'arm. ' + PART_N[i], h('div', { style: { fontSize: '.7rem' } }, sFull(m))));
    el.append(h('div.col', { style: { gap: '16px' } },
      h('div.card', h('h3', 'Digitații pe întreg ambitusul'), h('p.muted.small', 'Atinge un rând ca să auzi nota. Notele sunt cele scrise; coloana a doua arată sunetul real. Cerculețele pline = piston apăsat. Pentru „sau 3”: piston-ul 3 singur coboară tot 3 semitonuri, ca 1-2, dar e folosit mai rar (de obicei pentru intonație sau pasaje rapide, cu profesorul).'),
        h('div.scroll-x', h('table.cornet-tbl', h('thead', h('tr', ['Notă scrisă', 'Sună', 'Piston-uri', 'Armonica'].map((t) => h('th', t)))), tbody))),
      h('div.card', h('h3', 'Armonicele cu piston-uri libere'), h('p.muted.small', 'Fără piston-uri, tubul dă șase note utile. Armonica 7 (Si♭ scris) nu se folosește, pentru că e prea joasă ca intonație. Armonica 5 (Mi) tinde să fie ușor joasă: se corectează cu ambușura.'), h('div.cornet-notes', ser)),
      h('h3', 'Game majore (scrise ↔ sunet real)'), scaleBox));
  }

  /* ================= TAB: Antrenament ================= */
  function tabTrain(el) {
    let mode = st.get('trainMode', 'fing');
    const area = h('div.card', { style: { gap: '14px' } });
    const modes = [['fing', 'Digitații'], ['ear', 'Ureche'], ['trans', 'Transpoziție']];
    const bestOf = (m) => st.get('best.' + m, 0);
    const head = h('div.col', { style: { gap: '10px' } });
    el.append(h('div.col', { style: { gap: '14px' } }, head, area));
    function drawHead() { head.innerHTML = ''; head.append(seg('Exercițiu', modes, mode, (v) => { mode = v; st.set('trainMode', v); run(); }), h('p.muted.small', 'Runde de 10 întrebări. Cel mai bun scor la acest exercițiu: ', h('b.num', bestOf(mode) + '/10'))); }
    function run() {
      drawHead(); area.innerHTML = '';
      let n = 0, score = 0;
      const next = () => {
        if (n >= 10) {
          const b = bestOf(mode), rec = score > b; if (rec) st.set('best.' + mode, score); drawHead();
          area.innerHTML = ''; area.append(h('h3', 'Rezultat: ' + score + '/10'), h('p', rec ? 'Record nou!' : 'Recordul tău: ' + Math.max(b, score) + '/10.'), h('div.row', h('button.btn.primary', { type: 'button', onclick: run }, 'Încă o rundă')));
          if (score >= 8) S.plan.logToday(); return;
        }
        n++; area.innerHTML = '';
        const prog = h('p.muted.small.num', 'Întrebarea ' + n + ' din 10 · scor ' + score);
        const fb = h('p', { 'aria-live': 'polite', style: { minHeight: '1.5em' } });
        const done = (ok, msg) => { if (ok) score++; fb.className = ok ? 'good' : 'bad'; fb.textContent = msg; area.querySelectorAll('button').forEach((b) => { b.disabled = true; }); area.append(h('button.btn.primary', { type: 'button', onclick: next }, n >= 10 ? 'Vezi rezultatul' : 'Următoarea')); };
        if (mode === 'fing') {
          const m = 55 + Math.floor(Math.random() * 25), p = primary(m), v = [0, 0, 0];
          const vb = [0, 1, 2].map((i) => h('button.btn.cornet-opt', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Piston ' + (i + 1), style: { minWidth: '56px' }, onclick: () => { v[i] ^= 1; vb[i].setAttribute('aria-pressed', String(!!v[i])); } }, String(i + 1)));
          area.append(prog, h('h3', 'Ce piston-uri apeși pentru ' + wFull(m) + '?'), h('p.muted.small', 'Armonica potrivită se presupune aleasă. Marchează piston-urile și verifică.'), h('div.row', vb),
            h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { const ok = dropOf(v) === p.drop; done(ok, ok ? 'Corect: ' + vLabel(p.v) + '.' : 'Corect era ' + vLabel(p.v) + ' (tubul se lungește cu ' + p.drop + ' semitonuri).'); } }, 'Verifică'), h('button.btn', { type: 'button', onclick: () => note(m, 0, 0.9) }, 'Ascultă nota')), fb);
        } else if (mode === 'ear') {
          const m = 60 + Math.floor(Math.random() * 20), opts = new Set([pc(m)]);
          while (opts.size < 4) opts.add(pc(m + [-3, -2, -1, 1, 2, 3][Math.floor(Math.random() * 6)] || 0));
          const arr = [...opts].sort(() => Math.random() - 0.5);
          const ob = arr.map((q) => h('button.btn.cornet-opt', { type: 'button', onclick: () => done(q === pc(m), q === pc(m) ? 'Corect.' : 'Era ' + RO_W[pc(m)] + ' (scris).') }, RO_W[pc(m)]));
          later(() => note(m, 0, 1), 150);
          area.append(prog, h('h3', 'Ce notă (scrisă) auzi?'), h('div.row', h('button.btn', { type: 'button', onclick: () => note(m, 0, 1) }, 'Ascultă din nou')), h('div.row', ob), fb);
        } else {
          const m = 60 + Math.floor(Math.random() * 20), right = pc(m - 2), opts = new Set([right]);
          while (opts.size < 4) opts.add(pc(m + Math.floor(Math.random() * 7) - 3));
          const arr = [...opts].sort(() => Math.random() - 0.5);
          const ob = arr.map((q) => h('button.btn.cornet-opt', { type: 'button', onclick: () => done(q === right, q === right ? 'Corect.' : 'Corect era ' + RO_F[right] + ': cornetul în Si♭ sună cu un ton mai jos decât e scris.') }, RO_F[q]));
          area.append(prog, h('h3', 'Citești ' + wFull(m) + '. Ce notă sună de fapt (concert)?'), h('div.row', ob), fb);
        }
      };
      next();
    }
    run();
  }

  /* ================= melodii ================= */
  // note scrise; "C4:2" = Do4 de 2 timpi; "R:1" = pauză.
  function parse(s) {
    return s.replace(/\|/g, ' ').trim().split(/\s+/).map((t) => {
      const [a, d] = t.split(':'); const dur = d ? parseFloat(d) : 1;
      return a === 'R' ? { r: true, d: dur } : { m: M.midi(a), d: dur };
    });
  }
  const SONGS = [
    { id: 'hot', title: 'Hot Cross Buns (cântec popular englez)', amb: 'Mi4–Do4', bpm: 80, tip: 'Trei note: 1-2, 1-3 și 0. Perfect pentru primele schimbări de piston.',
      s: 'E4 D4 C4:2 | E4 D4 C4:2 | C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 | E4 D4 C4:2' },
    { id: 'stea', title: 'Stea, steluță (melodie franceză, sec. XVIII)', amb: 'Do4–La4', bpm: 92, tip: 'Salturi de cvintă (Do–Sol) pe armonicele 2 și 3, apoi La cu 1-2.',
      s: 'C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | G4 G4 F4 F4 | E4 E4 D4:2 | C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2' },
    { id: 'jacques', title: 'Frère Jacques (cântec popular francez)', amb: 'Sol3–Sol4', bpm: 92, tip: 'Începe cu Do, urcă la Sol. Fiecare frază se repetă: bun pentru legătura dintre note.',
      s: 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | C4 G3 C4:2 | C4 G3 C4:2' },
    { id: 'oda', title: 'Odă bucuriei (L. van Beethoven, Simfonia a IX-a, 1824)', amb: 'Do4–Sol4', bpm: 96, tip: 'Pași apropiați Do–Re–Mi–Fa–Sol. Ritm punctat în măsurile 4 și 8.',
      s: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2' },
    { id: 'fanfara', title: 'Fanfară originală pe armonice (compusă pentru această școală)', amb: 'Do4–Sol5', bpm: 88, tip: 'Doar piston-uri libere: Do–Sol–Do–Mi–Sol. Schimbi doar poziția buzelor, ca într-un semnal de fanfară.',
      s: 'C4 C4 G4:2 | C5 C5 G4:2 | C4 G4 C5 E5 | G5:2 E5:2 | C5 G4 C4:4' },
  ];
  SONGS.forEach((x) => { x.notes = parse(x.s); });
  function songPlayer(el, song) {
    let bpm = song.bpm, playing = false;
    const cells = h('div.cornet-notes');
    const idx = []; song.notes.forEach((n) => { const c = n.r ? h('div.cornet-n', h('b', '–'), 'pauză') : (() => { const p = primary(n.m); return h('div.cornet-n', h('b', RO_W[pc(n.m)]), p ? vLabel(p.v) : ''); })(); idx.push(c); cells.append(c); });
    const play = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false' }, 'Ascultă');
    const info = h('span.muted.small.num', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; info.textContent = bpm + ' BPM'; } });
    function stopAll() { playing = false; hush(); timers.forEach((t) => clearTimeout(t)); timers.clear(); idx.forEach((c) => c.classList.remove('cur')); play.textContent = 'Ascultă'; play.setAttribute('aria-pressed', 'false'); }
    play.onclick = () => {
      if (playing) { stopAll(); return; }
      playing = true; play.textContent = 'Oprește'; play.setAttribute('aria-pressed', 'true');
      const c = A.ctx(), spb = 60 / bpm; let t = c.currentTime + 0.12;
      song.notes.forEach((n, i) => {
        const tt = t;
        if (!n.r) { note(n.m, tt, Math.max(0.1, n.d * spb * 0.9)); }
        later(() => { if (!playing) return; idx.forEach((x, j) => x.classList.toggle('cur', j === i)); }, Math.max(0, (tt - c.currentTime) * 1000));
        t += n.d * spb;
      });
      later(stopAll, (t - c.currentTime) * 1000 + 200);
    };
    cleanup(stopAll);
    el.append(h('div.card', { style: { gap: '10px' } }, h('div.scroll-x', cells),
      h('div.row', play, h('label.row.small', { style: { gap: '8px' } }, 'Tempo', range, info)),
      h('p.muted.small', 'Sub fiecare notă: piston-urile (0 = libere). Piesa e notată în Do major scris; cu timbrul și înălțimea setate mai jos.'), soundToggle()));
  }
  function tabSongs(el) {
    const box = h('div.col', { style: { gap: '14px' } });
    SONGS.forEach((s) => { const d = h('div.col', { style: { gap: '6px' } }); songPlayer(d, s); box.append(h('div.col', { style: { gap: '6px' } }, h('h3', s.title), h('p.muted.small', 'Ambitus: ' + s.amb + ' · ' + s.tip), d)); });
    el.append(box);
  }

  /* ================= demo-uri pentru lecții ================= */
  function demoTimbre(el) {
    const mk = (tb, t) => { const b = h('button.btn', { type: 'button' }, 'Ascultă: ' + t); b.onclick = () => { const c = A.ctx(), w = c.currentTime + 0.05; [64, 67, 72, 67, 64].forEach((m, i) => note(m, w + i * 0.5, 0.45, { timbre: tb })); }; return b; };
    el.append(h('div.card', h('p.muted.small', 'Aceeași melodie scurtă (Mi–Sol–Do–Sol–Mi) cu două timbre simulate. Diferența reală dintre instrumente este mai subtilă și depinde de interpret; aici e doar o aproximare.'), h('div.row', mk('cornet', 'cornet (rotund)'), mk('trompeta', 'trompetă (strălucitor)'))));
  }
  function demoChecklist(el, items, key) {
    const saved = st.get(key, {}); const out = h('p.small.muted');
    const upd = () => { const n = items.filter((_, i) => saved[i]).length; out.textContent = n + ' din ' + items.length + ' verificate.'; };
    const box = h('div.card', items.map((t, i) => h('label.cornet-chk', h('input', { type: 'checkbox', checked: !!saved[i], onchange: (e) => { saved[i] = e.target.checked; st.set(key, saved); upd(); } }), t)), out);
    upd(); el.append(box);
  }
  function demoBreath(el) {
    const label = h('h3', 'Apasă „Start”'), bar = h('div.cornet-bar', { role: 'progressbar', 'aria-label': 'Faza respirației' }, h('div')), fill = bar.firstChild;
    let stop = null;
    const phases = [['Inspiră pe nas și gură (4 timpi)', 4], ['Ține aerul relaxat (2 timpi)', 2], ['Expiră lent, ca o ceață pe geam (8 timpi)', 8]];
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (stop) { stop(); stop = null; btn.textContent = 'Start'; label.textContent = 'Apasă „Start”'; fill.style.width = '0'; return; }
      btn.textContent = 'Stop'; let p = 0, sec = 0;
      const step = () => { const [t, n] = phases[p]; label.textContent = t + ' · ' + (n - sec); fill.style.width = (p === 0 ? (sec + 1) / n : p === 1 ? 1 : 1 - (sec + 1) / n) * 100 + '%'; sec++; if (sec >= n) { sec = 0; p = (p + 1) % 3; } };
      step(); stop = every(step, 600);
    } }, 'Start');
    cleanup(() => { if (stop) stop(); });
    el.append(h('div.card', label, bar, h('div.row', btn), h('p.muted.small', 'Ritm aici accelerat (aprox. 0,6 s pe „timp”). Fă 4–5 cicluri.')));
  }
  function demoBuzz(el) {
    let tone = null; const hz = h('span.num', '300 Hz');
    const slider = h('input', { type: 'range', min: 150, max: 700, value: 300, 'aria-label': 'Înălțimea bâzâitului', oninput: (e) => { hz.textContent = e.target.value + ' Hz'; if (tone) tone.setFreq(+e.target.value, 0.05); } });
    const b = h('button.cornet-blow', { type: 'button' }, 'Bâzâie (ține apăsat)');
    hold(b, () => { tone = A.tone(+slider.value, { type: 'sawtooth', dur: null, cutoff: 1400, q: 1, attack: 0.04, gain: 0.16, release: 0.08 }); }, () => { if (tone) { tone.stop(); tone = null; } });
    el.append(h('div.stage', { style: { padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' } }, h('div.cornet-sub', 'Bâzâit simulat al buzelor (doar muștiuc). Mută cursorul în timp ce ții apăsat: ca pe glissando-ul tău real.'), slider, hz, b));
    el.append(h('p.muted.small', 'La muștiucul de cornet, bâzâitul de prindere se face în aer sau pe muștiuc scos; nota de pornire e aproximativ un La sau Sol la mijloc. Valorile de aici sunt orientative, nu o măsurătoare.'));
  }
  function demoNotes(el, ms) {
    const row = h('div.row', { style: { gap: '10px' } });
    ms.forEach((m) => { const p = primary(m); const b = h('button.cornet-blow', { type: 'button', style: { minWidth: '130px' } }, wShort(m) + ' · ' + vLabel(p.v)); hold(b, () => { b._v = brass(pm(m)); }, () => { if (b._v) { b._v.stop(); b._v = null; } }); row.append(b); });
    el.append(h('div.stage', { style: { padding: '16px' } }, row), soundToggle());
  }
  function demoValves(el) {
    const v = [0, 0, 0]; const out = h('p'), vb = [0, 1, 2].map((i) => h('button.cornet-valve', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Piston ' + (i + 1), onclick: () => { v[i] ^= 1; vb[i].setAttribute('aria-pressed', String(!!v[i])); upd(); } }, String(i + 1)));
    const upd = () => { const d = dropOf(v); out.innerHTML = 'Combinația <b>' + vLabel(v) + '</b>: tubul se lungește, nota coboară <b>' + d + '</b> ' + (d === 1 ? 'semiton' : 'semitonuri') + '. Din Sol scris: ' + wFull(67 - d) + (d === 6 ? '.' : '.'); };
    const go = h('button.btn.primary', { type: 'button', onclick: () => { const m = 67 - dropOf(v); note(m, 0, 1); } }, 'Ascultă Sol cu această digitație');
    upd();
    el.append(h('div.stage', { style: { padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' } }, h('div.cornet-valves', vb), h('div.cornet-sub', { style: { color: 'var(--stage-ink)' } }, 'Apasă piston-urile (poți apăsa mai multe).')), h('div.card', out, go));
  }
  function demoPartials(el) {
    let leg = false;
    const row = h('div.row'); let voice = null;
    PART.forEach((m, i) => { const b = h('button.cornet-blow', { type: 'button', style: { minWidth: '110px' } }, 'Arm. ' + PART_N[i] + ' · ' + PART_NAME[i]); hold(b, () => { if (leg && voice) voice.freqAt(pm(m)); else voice = brass(pm(m)); }, () => { if (!leg && voice) { voice.stop(); voice = null; } }); row.append(b); });
    const lg = h('label.cornet-chk', h('input', { type: 'checkbox', onchange: (e) => { leg = e.target.checked; if (voice) { voice.stop(); voice = null; } } }), 'Legato: păstrează suflul între armonici (lip slur)');
    const stopLeg = h('button.btn', { type: 'button', onclick: () => { if (voice) { voice.stop(); voice = null; } } }, 'Oprește sunetul');
    el.append(h('div.stage', { style: { padding: '16px' } }, row), h('div.card', lg, stopLeg, h('p.muted.small', 'Fără piston-uri. Pentru legato bifează caseta, apasă o armonică, apoi apasă alta fără să oprești: sunetul trece între ele fără atac nou.')), soundToggle());
  }
  const ARTIC = [
    ['legato', 'Legato (du, du; sunet legat)', { att: 0.07, len: 1.0, acc: false, tongue: false }],
    ['tenuto', 'Tenuto (ta, cu notă plină)', { att: 0.035, len: 0.95, acc: false }],
    ['stacc', 'Staccato (ta scurt, ca „t”)', { att: 0.02, len: 0.35, acc: false }],
    ['acc', 'Accent (ta cu forță, > )', { att: 0.015, len: 0.7, acc: true }],
  ];
  function demoArtic(el) {
    const row = h('div.row');
    ARTIC.forEach(([id, t, o]) => row.append(h('button.btn', { type: 'button', onclick: () => { const c = A.ctx(), w = c.currentTime + 0.05; [60, 62, 64, 65].forEach((m, i) => note(m, w + i * 0.5, 0.5 * o.len, { attack: o.att, accent: o.acc, tongue: o.tongue, rel: o.len > 0.9 ? 0.06 : 0.02 })); } }, t)));
    el.append(h('div.card', row, h('p.muted.small', 'Patru note ascendente (Do–Re–Mi–Fa), cu aceeași înălțime a notei, dar altă articulație. Sunt simulări: ascultă mai ales lungimea și atacul.')), soundToggle());
  }
  function demoScale(el) {
    const sc = SCALES[0]; const ms = MAJ.map((i) => sc.root + i);
    const chips = h('div.cornet-notes'), cells = ms.map((m, i) => { const p = primary(m); const d = h('div.cornet-n', h('b', sc.nm[i]), vLabel(p.v)); chips.append(d); return d; });
    el.append(h('div.card', h('div.scroll-x', chips), h('div.row', h('button.btn.primary', { type: 'button', onclick: () => playSeq(ms, 88, (i) => { const k = i < 8 ? i : 14 - i; cells.forEach((c, j) => c.classList.toggle('cur', j === k)); }) }, 'Ascultă gama Do major (urcă și coboară)')), h('p.muted.small', 'Sub fiecare notă: piston-urile. Sunetul real este Si♭ major, deoarece cornetul e transpozitor.')), soundToggle());
  }
  function demoTranspose(el) {
    let m = 60; const out = h('div', { style: { fontSize: '1.05rem' } });
    const sel = h('select.field', { 'aria-label': 'Nota scrisă', onchange: (e) => { m = +e.target.value; upd(); } }, ...Array.from({ length: 25 }, (_, i) => 60 + i).map((x) => h('option', { value: x, selected: x === m }, wFull(x))));
    const upd = () => { out.innerHTML = 'Citești <b>' + wFull(m) + '</b> → sună <b>' + sFull(m) + '</b>. Dacă vrei să sune ' + RO_F[pc(m)] + ' (concert), scrii pentru cornet ' + wFull(m + 2) + '.'; };
    upd();
    el.append(h('div.card', h('label.col', h('span.small.muted', 'Nota din partitura de cornet'), sel), out, h('div.row', h('button.btn', { type: 'button', onclick: () => note(m, 0, 0.9) }, 'Ascultă sunetul real (cornet)'), h('button.btn', { type: 'button', onclick: () => piano(m - 2) }, 'Ascultă la pian (concert)'))), soundToggle());
  }
  function demoBeats(el) {
    let a = null, b = null; const cents = h('span.num', '+10 cenți');
    const sl = h('input', { type: 'range', min: 0, max: 40, value: 10, 'aria-label': 'Diferența în cenți', oninput: (e) => { cents.textContent = '+' + e.target.value + ' cenți'; if (b) b.setFreq(M.freq(69) * Math.pow(2, e.target.value / 1200), 0.02); } });
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false' }, 'Pornește / oprește');
    const stop = () => { if (a) { a.stop(); b.stop(); a = b = null; } btn.setAttribute('aria-pressed', 'false'); };
    btn.onclick = () => { if (a) { stop(); return; } a = A.tone(M.freq(69), { type: 'sawtooth', dur: null, cutoff: 1500, gain: 0.09, attack: 0.05 }); b = A.tone(M.freq(69) * Math.pow(2, sl.value / 1200), { type: 'sawtooth', dur: null, cutoff: 1500, gain: 0.09, attack: 0.05 }); btn.setAttribute('aria-pressed', 'true'); };
    cleanup(stop);
    el.append(h('div.card', h('p.muted.small', 'Două sunete La (440 Hz) și La puțin mai sus. Auzi „pulsații” (bătăi) care se răresc pe măsură ce intonația se potrivește. Mută cursorul spre 0 și ascultă cum dispar.'), h('div.row', btn, sl, cents)));
  }
  const songDemo = (id) => (el) => songPlayer(el, SONGS.find((x) => x.id === id));

  /* ================= lecții ================= */
  const LESSONS = [
    { id: 'cornetul', title: 'Ce este cornetul în Si♭', level: 1, minutes: 6,
      html: `<p>Cornetul cu piston-uri este un instrument de alamă, înrudit foarte aproape cu trompeta. Are aceeași lungime de țeavă (aproximativ 1,4–1,5 m desfăcută, în Si♭), aceleași trei piston-uri și aceleași digitații. Ce îl deosebește este forma: tubul are mai mult din parcurs conic (se lărgește treptat) și e răsucit mai compact, iar muștiucul are cupa mai adâncă, în formă de V.</p>
<h4>Părțile instrumentului</h4><ul><li><b>Muștiucul</b>: aici bâzâie buzele.</li><li><b>Tubul de ghidare (țeava principală)</b> și tuburile cu <b>glisiere</b> de acordaj.</li><li><b>Cele trei piston-uri</b> (1, 2, 3), numerotate dinspre tine spre clopot; fiecare adaugă o buclă de țeavă.</li><li><b>Glisiera principală de acordaj</b> (mută-o cu grijă) și, la multe instrumente, <b>inelul / declicul</b> de la glisiera a 3-a.</li><li><b>Clopotul</b>, unde iese sunetul.</li></ul>
<p>În fanfare, în brass band-urile engleze și în repertoriul de școală, cornetul este instrumentul de început foarte frecvent. Aici îl cântăm în <b>Si♭</b>: nota scrisă Do sună Si♭.</p>
<p class="muted">Simplificare: lungimile și proporțiile exacte diferă de la un producător la altul; reține doar ideea generală.</p>` },
    { id: 'postura', title: 'Postura și ținerea cornetului', level: 1, minutes: 5,
      html: `<p>Poziția corectă lasă aerul liber și scutește mâinile și buzele de efort inutil.</p><ul><li><b>Spate drept</b>, umeri relaxați, picioare la lățimea umerilor (în picioare sau pe marginea scaunului).</li><li><b>Mâna stângă</b> susține instrumentul: degetul mare în inelul sau pe suportul tubului, degetele ținând grosimea corpului; <b>nu strânge</b>.</li><li><b>Mâna dreaptă</b>: degetul mare sub tubul dintre muștiuc și piston-uri; degetele <b>arcuite</b> pe capacele piston-urilor, pe <b>vârfuri</b> (nu pe încheieturi).</li><li><b>Instrumentul vine la tine</b>: nu îți apleca capul. Clopotul ușor în jos față de orizontală.</li><li>Muștiucul se sprijină pe buze fără apăsare mare. Presiunea mare strică ambușura.</li></ul>
<p>Bifează pe rând punctele, după ce le-ai verificat în oglindă.</p>`,
      demo(el) { demoChecklist(el, ['Spatele drept, umerii jos și relaxați', 'Degetele drepte curbate, pe vârful piston-urilor', 'Stânga susține fără să strângă', 'Capul drept; cornetul vine la mine', 'Respir adânc, cu abdomenul liber'], 'chk.postura'); } },
    { id: 'respiratia', title: 'Respirația', level: 1, minutes: 6,
      html: `<p>Sunetul de alamă este făcut din <b>aer rapid, susținut și relaxat</b>. Inspiră adânc și <b>jos</b> (abdomen și coaste laterale se extind, umerii rămân jos), fără tensiune în gât. Expirația nu este împinsă ci „suflată” constant, ca atunci când încălzești o mână rece.</p><p>Exercițiu simplu: inspiră 4 timpi, ține 2, expiră 8. Apoi, același aer printr-un instrument imaginar. Aerul fără tensiune e punctul de pornire al oricărei note.</p>`,
      demo: demoBreath },
    { id: 'ambusura', title: 'Ambușura și bâzâitul buzelor', level: 1, minutes: 8,
      html: `<p><b>Ambușura</b> este modul în care buzele, obrajii și maxilarul se așază pentru a produce sunetul. Pe cornet sunetul pornește din <b>bâzâitul buzelor</b> în muștiuc.</p><ul><li>Spune „m” cu buzele închise relaxate, apoi lasă aerul să treacă printre ele; vor vibra.</li><li>Colțurile gurii sunt <b>ferme</b>, nu trase ca într-un zâmbet; bărbia rămâne plată.</li><li>Pune muștiucul <b>centrat</b>, aproximativ jumătate pe buza de sus, jumătate pe cea de jos (variază de la persoană la persoană; profesorul te ajută).</li><li>Începe cu bâzâit pe muștiuc singur: o notă de mijloc, apoi mai sus (buze mai strânse, aer mai rapid) și mai jos (mai relaxat).</li></ul><p>Nu există o regulă unică pentru fiecare față; acestea sunt ghiduri generale, de verificat cu un profesor.</p>`,
      demo: demoBuzz },
    { id: 'prima-nota', title: 'Prima notă: Do și Sol, fără piston-uri', level: 1, minutes: 7,
      html: `<p>Cu piston-urile libere, cornetul dă prima dată <b>Do4 (Do mijlociu scris)</b> și <b>Sol4</b>. Aici nu apeși nimic: schimbi doar poziția buzelor și viteza aerului.</p><p>Pași: respiră, pune muștiucul, șoptește „ta” sau „du” ca să pornești aerul, ține nota 4 timpi. Rezultatul trebuie să fie plin și liniștit. Dacă nota „scârțâie” sau se agață, relaxează și suflă mai drept.</p><p>În aplicație, nota scrisă Do sună la tine Si♭: așa e cornetul.</p>`,
      demo(el) { demoNotes(el, [60, 67, 72]); } },
    { id: 'pistoane', title: 'Cele trei piston-uri și combinațiile lor', level: 1, minutes: 8,
      html: `<p>Fiecare piston adaugă o buclă de țeavă și <b>coboară</b> nota:</p><ul><li>piston 2: <b>1 semiton</b></li><li>piston 1: <b>2 semitonuri</b> (un ton)</li><li>piston 3: <b>3 semitonuri</b> (ton și jumătate)</li></ul><p>Combinații (din nota Sol scris): <b>0</b> = Sol, <b>2</b> = Fa♯, <b>1</b> = Fa, <b>1-2</b> (sau 3) = Mi, <b>2-3</b> = Mi♭, <b>1-3</b> = Re, <b>1-2-3</b> = Do♯ (Re♭). Sunt șapte combinații în total, de la țeava cea mai scurtă la cea mai lungă.</p><p>Piston-urile se apasă <b>complet</b> și <b>rapid</b>, cu degetul de sus, fără a lovi.</p>`,
      demo: demoValves },
    { id: 'armonice', title: 'Armonicele: aceeași digitație, note diferite', level: 2, minutes: 9,
      html: `<p>Un tub de alamă produce o serie de note: <b>armonicele</b>. Cu piston-urile libere, cele utile sunt (scrise): <b>Do4, Sol4, Do5, Mi5, Sol5, Do6</b>. Pentru a trece de la una la alta schimbi viteza aerului și deschiderea buzelor, nu digitația.</p><p>Fiecare combinație de piston-uri are propria serie, mutată în jos. De aceea aceeași digitație 1-2 dă (în funcție de buze) Mi4, La4, Mi5 sau altă notă. Armonica 5 (Mi) este puțin joasă ca intonație: corecția se face cu buzele (ușor mai sus).</p>`,
      demo: demoPartials },
    { id: 'articulatii', title: 'Atacul cu limba și articulațiile', level: 2, minutes: 9,
      html: `<p>Pentru a începe o notă pronunți o silabă în aer: limba lovește ușor în spatele dinților de sus, ca într-un <b>„ta”</b> sau <b>„da”</b>. Aerul curge continuu; limba doar „taie” sunetul.</p><ul><li><b>Legato</b> (legat): atac foarte moale, „du”; sau mai multe note legate sub o liniuță, atacate o singură dată.</li><li><b>Tenuto</b> (liniuță deasupra): notă plină, ușor separată.</li><li><b>Staccato</b> (punct): notă scurtă, cam jumătate din valoare, cu atac clar.</li><li><b>Accent</b> (&gt;): atac puternic, apoi scădere.</li></ul><p>Pentru note repetate rapide se folosește <b>„tu-ku”</b> (dublă articulație), ulterior, cu profesorul.</p>`,
      demo: demoArtic },
    { id: 'cinci-note', title: 'Primele trei note: Hot Cross Buns', level: 2, minutes: 8,
      html: `<p>Trei note, Mi–Re–Do, coboară pe trepte (1-2, 1-3 și 0), apoi ritmuri de optimi. Cântă încet, cu sunet plin.</p><p>Respiră la sfârșitul fiecărei fraze. Atacă clar cu „ta”.</p>`,
      demo: songDemo('hot') },
    { id: 'gama', title: 'Gama Do major pe o octavă', level: 2, minutes: 9,
      html: `<p>Gama Do major scrisă: Do–Re–Mi–Fa–Sol–La–Si–Do. Digitații: <b>0 – 1-3 – 1-2 – 1 – 0 – 1-2 – 2 – 0</b>. Observă că Do-ul de jos și cel de sus sunt pe armonici diferite (2 și 4).</p><p>Cântă gama în valori egale, cu metronomul, pe un singur aer în sus și în jos. La sunetul real, aceasta este gama de Si♭ major.</p>`,
      demo: demoScale },
    { id: 'lip-slur', title: 'Legato de buze (lip slurs)', level: 2, minutes: 8,
      html: `<p>Un <b>lip slur</b> trece de la o armonică la alta (Do–Sol–Do) fără a mișca piston-urile și fără atac nou: se schimbă doar tensiunea buzelor și viteza aerului.</p><p>Exercițiu: Do4–Sol4–Do5–Sol4–Do4, câte 2 timpi. Mai întâi cu „ta” la fiecare notă, apoi legat cu „du-ee-oo”. Nu tensiona buzele în sus; gândește aerul „în sus” și spațiul din gură „mai mic”.</p>`,
      demo: demoPartials },
    { id: 'timbru', title: 'Timbrul cornetului față de trompetă', level: 2, minutes: 7,
      html: `<p>Cornetul și trompeta au aceeași înălțime, aceleași digitații și același ambitus (aproximativ Fa♯3–Do6 scris, mai sus pentru instrumentiști avansați). Diferența e în sunet:</p><ul><li><b>Cornetul</b>: mai <b>rotund, cald, moale</b>, se amestecă ușor în fanfară. Cauza principală: țeava mai conică și cupa muștiucului mai adâncă.</li><li><b>Trompeta</b>: mai <b>strălucitoare, tăioasă</b>, cu mai multe armonice înalte; țeava e mai cilindrică.</li></ul><p>Mulți trompetiști trec ușor de la unul la altul, dar ambușura și muștiucul diferă și cer câteva zile de obișnuire. Unele ansambluri (de exemplu brass band-urile engleze) folosesc un cornet soprano în Mi♭ pe lângă cornetele în Si♭.</p><p class="muted">Simplificare: descrierea e generală; sunetul depinde mult de instrument, muștiuc și interpret.</p>`,
      demo: demoTimbre },
    { id: 'transpozitie', title: 'Transpoziția: scris și sunet real', level: 2, minutes: 9,
      html: `<p>Cornetul în Si♭ este un instrument <b>transpozitor</b>: nota <b>scrisă</b> Do sună <b>Si♭</b>, adică <b>o secundă mare (un ton) mai jos</b>. Pentru a cânta împreună cu un pian sau cu un instrument în Do, sunetul tău trebuie citit așa:</p><ul><li>pentru a suna Do (concert) citești <b>Re</b>;</li><li>pentru a suna Fa citești <b>Sol</b>;</li><li>armura: adaugă <b>doi diezi</b> (sau scade doi bemoli) față de armura concert (ex. concert Si♭ major = 2 bemoli → cornet Do major = fără alterații).</li></ul><p>Regula: <b>cornetul scrie cu un ton mai sus decât sună</b>.</p>`,
      demo: demoTranspose },
    { id: 'intonatie', title: 'Intonația și acordajul', level: 3, minutes: 8,
      html: `<p>Combinațiile cu mai multe piston-uri (mai ales <b>1-3</b> și <b>1-2-3</b>) tind să sune <b>ușor sus</b>, pentru că buclele nu sunt lungi exact cât ar cere nota. Soluția: la multe cornete există un <b>inel / declic</b> pe glisiera a 3-a (și uneori a 1-a) cu care o extinzi puțin în timp ce cânți aceste note. Acordajul general se face cu glisiera principală, după un La de 440 Hz.</p><p>Armonica a 5-a (Mi5) tinde să sune ușor jos; ascultă mereu și corectează cu buzele sau glisiera. La început stabilește „urechea” cu un acordor și cu un pian, apoi lucrează cu profesorul.</p>`,
      demo: demoBeats },
    { id: 'oda', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 12,
      html: `<p>Melodia din finalul Simfoniei a IX-a de Beethoven (1824), în Do major scris. Ambitus: Do4–Sol4. Începe încet (60–70 BPM), vorbește sub aer „ta, ta-ta, ta…” și apoi urcă tempoul. Fraza se desparte în patru: respiră la fiecare final de măsură a 4-a.</p><p>Provocare: cântă din memorie, apoi transpune-o cu un ton în sus.</p>`,
      demo: songDemo('oda') },
  ];

  /* ================= înregistrare ================= */
  S.register({
    id: 'cornet', name: 'Cornet', family: 'Suflători',
    tagline: 'Alama caldă și rotundă a fanfarei, cu aceleași trei piston-uri ca trompeta.',
    intro: 'Cornetul în Si♭ are trei piston-uri, un sunet mai moale decât trompeta și este un instrument transpozitor: nota scrisă Do sună Si♭. Începi de la ambușură și respirație și ajungi la game și prima melodie.',
    lessons: LESSONS,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
    ],
  });
})();
