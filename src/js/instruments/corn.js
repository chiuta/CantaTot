/* SPDX-License-Identifier: Apache-2.0 */
/* Corn (corn francez în Fa, simplu) — modul pentru Școala de instrumente. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'corn';

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('corn-style')) {
    const st = document.createElement('style'); st.id = 'corn-style';
    st.textContent = `
.corn-play{display:grid;grid-template-columns:minmax(118px,210px) minmax(0,1fr);gap:16px;align-items:start}
.corn-ladder{display:flex;flex-direction:column;gap:4px;touch-action:none;user-select:none;-webkit-user-select:none}
.corn-rung{display:flex;justify-content:space-between;align-items:center;gap:6px;min-height:40px;padding:4px 10px;border:1px solid var(--stage-line);border-radius:8px;background:#1d2b28;color:#e9efe9;cursor:pointer;font-weight:700;text-align:left}
.corn-rung small{font-weight:500;color:#9db0aa;white-space:nowrap}
.corn-rung.sel{border-color:#e0a443;background:#3a2e17}
.corn-rung.blow{background:#e0a443;color:#14201e;border-color:#e0a443}
.corn-rung.blow small{color:#14201e}
.corn-rung.off{border-style:dashed}
.corn-rung.off span{opacity:.7}
.corn-side{display:flex;flex-direction:column;gap:14px;position:sticky;top:64px;min-width:0}
.corn-read{display:flex;flex-direction:column;gap:2px;min-height:118px}
.corn-big{font:800 2.5rem/1 var(--font-display);color:#e0a443}
.corn-big small{font:600 1rem var(--font-body);color:#d9e2dd;margin-left:6px}
.corn-valves{display:flex;gap:10px;align-items:flex-start}
.corn-valve{width:60px;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;padding:0;color:#e9efe9;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.corn-valves.ro .corn-valve{pointer-events:none;width:46px}
.corn-rotor{width:42px;height:42px;border-radius:50%;border:3px solid #e0a443;background:#1d2b28;position:relative;transition:transform .12s}
.corn-rotor::after{content:"";position:absolute;left:50%;top:4px;width:4px;height:14px;margin-left:-2px;background:#e0a443;border-radius:2px}
.corn-valves.ro .corn-rotor{width:30px;height:30px}
.corn-valves.ro .corn-rotor::after{height:9px;top:3px}
.corn-paddle{width:100%;height:40px;border-radius:8px 8px 20px 20px;background:#d9e2dd;color:#14201e;display:grid;place-items:center;font-weight:800;transition:transform .08s}
.corn-valves.ro .corn-paddle{height:28px;font-size:.85rem}
.corn-valve[aria-pressed="true"] .corn-rotor{transform:rotate(90deg);background:#e0a443}
.corn-valve[aria-pressed="true"] .corn-rotor::after{background:#14201e}
.corn-valve[aria-pressed="true"] .corn-paddle{transform:translateY(5px);background:#e0a443}
.corn-valve kbd{background:transparent;color:#9db0aa;border-color:var(--stage-line)}
.corn-blow{min-height:64px;font-size:1.05rem;touch-action:none;user-select:none;-webkit-user-select:none}
.corn-blow.live{background:#fff3d6!important;border-color:#fff3d6!important;color:#14201e!important}
.corn-dots{display:inline-flex;gap:3px;vertical-align:middle}
.corn-dots i{width:10px;height:10px;border-radius:50%;border:1.5px solid currentColor;display:block}
.corn-dots i.on{background:currentColor}
.corn-seq{display:flex;flex-wrap:wrap;gap:6px;align-items:stretch}
.corn-chip{min-width:50px;min-height:58px;padding:6px 6px;border-radius:8px;border:1px solid var(--stage-line);background:#1d2b28;color:#e9efe9;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;font-weight:700;line-height:1.1}
.corn-chip small{font-weight:500;opacity:.75;font-size:.72rem}
.corn-chip.long{min-width:72px}
.corn-chip.cur{background:#e0a443;color:#14201e;border-color:#e0a443}
.corn-chip.rest{border-style:dashed;cursor:default;opacity:.6}
.corn-bar{width:2px;background:var(--stage-line);margin:0 2px;border-radius:1px}
.corn-opts{display:flex;flex-wrap:wrap;gap:8px}
.corn-opts .btn{min-width:64px}
.corn-fb{min-height:3em}
.corn-fb .ok{color:#7fd6a6;font-weight:700}
.corn-fb .no{color:#f19a8e;font-weight:700}
.corn-score{font:800 1.5rem var(--font-display);color:#e0a443}
.corn-target{font:800 2.2rem/1.1 var(--font-display);color:#e0a443}
.corn-meter{height:16px;border-radius:8px;background:#1d2b28;border:1px solid var(--stage-line);overflow:hidden;position:relative}
.corn-meter i{display:block;height:100%;width:0;background:#e0a443}
.corn-meter.done i{background:#7fd6a6}
.corn-meter b{position:absolute;top:0;bottom:0;width:2px;background:#e9efe9}
.corn-breath{width:120px;height:120px;border-radius:50%;border:3px solid #e0a443;display:grid;place-items:center;margin:8px auto;font:800 1.6rem var(--font-display);transform:scale(.6);transition:transform 4s linear;color:#e9efe9}
.corn-table{border-collapse:separate;border-spacing:4px;font-size:.9rem}
.corn-table th{font-weight:700;color:var(--muted);padding:4px 6px;white-space:nowrap;text-align:center}
.corn-table th.rowh{text-align:left;color:var(--ink);position:sticky;left:0;background:var(--surface);z-index:1}
.corn-cell{min-width:58px;min-height:40px;width:100%;border:1px solid var(--line);border-radius:7px;background:var(--paper);color:var(--ink);font-weight:700;cursor:pointer;padding:2px 4px}
.corn-cell:hover{border-color:var(--ink)}
.corn-cell.off{border-style:dashed;color:var(--muted);font-weight:500}
.corn-cell.hit{background:var(--brass-soft);border-color:var(--brass)}
.corn-fgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px}
.corn-fing{border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);padding:8px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;min-height:86px}
.corn-fing:hover{border-color:var(--ink)}
.corn-fing b{font:800 1.05rem var(--font-display)}
.corn-fing small{color:var(--muted);font-size:.74rem;text-align:center}
.corn-fing .corn-dots{color:var(--brass)}
.corn-check{display:flex;gap:10px;align-items:flex-start;min-height:40px;cursor:pointer}
.corn-check input{width:20px;height:20px;margin-top:2px;accent-color:#e0a443;flex:0 0 auto}
.corn-svg{display:block;min-width:540px;width:100%;height:auto}
@media (max-width:520px){
  .corn-play{gap:10px;grid-template-columns:minmax(112px,128px) minmax(0,1fr)}
  .corn-valve{width:50px}.corn-valves{gap:6px}
  .corn-big{font-size:2rem}
  .corn-rung{padding:4px 8px;font-size:.92rem}
}`;
    document.head.append(st);
  }

  /* ---------- modelul fizic ---------- */
  // Cornul în Fa: fundamentala scrisă a tubului deschis este Do2 (C2, midi 36); armonica n = 36 + 12·log2(n).
  const FUND = 36, TRANSP = 7; // sună cu o cvintă perfectă (7 semitonuri) mai jos decât e scris
  const H = { 2: 12, 3: 19, 4: 24, 5: 28, 6: 31, 7: 34, 8: 36, 9: 38, 10: 40, 11: 42, 12: 43 };
  const HN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const GOOD = [2, 3, 4, 5, 6, 8, 9, 10, 12]; // 7 și 11 sunt false față de gama temperată
  const MASKS = [0, 2, 1, 3, 6, 5, 7]; // în ordinea coborârii: 0, 2, 1, 1-2, 2-3, 1-3, 1-2-3
  const semis = (mask) => (mask & 1 ? 2 : 0) + (mask & 2 ? 1 : 0) + (mask & 4 ? 3 : 0);
  const vlabel = (mask) => (mask ? [1, 2, 3].filter((v) => mask & (1 << (v - 1))).join('-') : '0');
  const vtext = (mask) => (mask ? (mask === 1 || mask === 2 || mask === 4 ? 'valva ' : 'valvele ') + vlabel(mask) : 'fără valve (0)');
  const written = (mask, n) => FUND + H[n] - semis(mask);
  const RO = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const LET = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const ro = (m) => RO[((m % 12) + 12) % 12];
  const letter = (m) => LET[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
  const full = (m) => ro(m) + ' (' + letter(m) + ')';
  const etFreq = (w) => M.freq(w - TRANSP);                               // nota scrisă, temperat
  const natFreq = (mask, n) => M.freq(FUND - TRANSP - semis(mask)) * n;   // armonica naturală a tubului
  const tube = (mask) => 3.7 * Math.pow(2, semis(mask) / 12);
  const fmt = (x, d) => x.toFixed(d == null ? 2 : d).replace('.', ',');
  // toate digitațiile posibile (din model) pentru o notă scrisă
  function fingerings(w) {
    const out = [];
    MASKS.forEach((mask) => GOOD.forEach((n) => { if (written(mask, n) === w) out.push({ mask, n }); }));
    return out;
  }
  // digitația uzuală pe cornul în Fa: armonica cea mai apropiată de deasupra; excepții notate explicit
  const USUAL_FIX = { 74: 1, 73: 3 }; // Re5 = 1 (sau 0), Do♯5 = 1-2 (sau 2)
  function usual(w) {
    if (USUAL_FIX[w] != null) return USUAL_FIX[w];
    const f = fingerings(w);
    if (!f.length) return 0;
    return f.reduce((a, b) => (semis(b.mask) < semis(a.mask) ? b : a)).mask;
  }
  const validMask = (w, mask) => { const m = mask === 4 ? 3 : mask; return fingerings(w).some((f) => f.mask === m); };

  /* ---------- sunetul de corn ---------- */
  let wave = null; const live = new Set(), timers = new Set(), extra = new Set();
  function voice(freq, o = {}) {
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime);
    if (!wave || wave.c !== c) {
      const amps = [1, 0.62, 0.48, 0.34, 0.24, 0.17, 0.12, 0.085, 0.06, 0.04, 0.028, 0.02, 0.014, 0.01];
      const re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1);
      amps.forEach((a, i) => (im[i + 1] = a));
      wave = { c, w: c.createPeriodicWave(re, im) };
    }
    const hand = o.hand || 'normal', dyn = o.dyn == null ? 0.5 : o.dyn, att = o.attack == null ? 0.07 : o.attack;
    const f = hand === 'stop' ? freq * Math.pow(2, 1 / 12) : freq; // cornul înfundat sună cu un semiton mai sus
    const osc = c.createOscillator(); osc.setPeriodicWave(wave.w); osc.frequency.setValueAtTime(f, t);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.6;
    const hm = hand === 'open' ? 1.9 : hand === 'stop' ? 4 : 1;
    const cut = (d) => Math.min(9000, (900 + 2700 * d * d + f * 0.5) * hm);
    const peak = (d) => (0.09 + 0.3 * d) * (hand === 'stop' ? 1.5 : 1);
    lp.frequency.setValueAtTime(cut(dyn) * 0.45, t); lp.frequency.linearRampToValueAtTime(cut(dyn), t + att * 1.8);
    const env = c.createGain(); env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak(dyn), t + att);
    if (o.dynTo != null && o.dur) {
      env.gain.linearRampToValueAtTime(peak(o.dynTo), t + o.dur * 0.9);
      lp.frequency.linearRampToValueAtTime(cut(o.dynTo), t + o.dur * 0.9);
    }
    osc.connect(lp); let last = lp;
    if (hand === 'stop') { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 1.1; lp.connect(bp); last = bp; }
    last.connect(env); env.connect(A.out); osc.start(t);
    const v = {
      stop(at) {
        const s = Math.max(at || c.currentTime, c.currentTime);
        try { env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, 0.045); osc.stop(s + 0.4); } catch (e) {}
        if (s <= c.currentTime + 0.01) live.delete(v);
      },
      setFreq(hz, glide) { osc.frequency.setTargetAtTime(hand === 'stop' ? hz * Math.pow(2, 1 / 12) : hz, c.currentTime, glide || 0.012); },
      freqAt(hz, when) { osc.frequency.setTargetAtTime(hz, when, 0.014); },
      setDyn(d) { env.gain.setTargetAtTime(peak(d), c.currentTime, 0.05); lp.frequency.setTargetAtTime(cut(d), c.currentTime, 0.05); },
    };
    live.add(v); osc.onended = () => live.delete(v);
    if (o.dur != null) v.stop(t + Math.max(o.dur, att));
    return v;
  }
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); S.onLeave(leaveAll); return id; }
  let currentStop = null;
  function leaveAll() {
    timers.forEach(clearTimeout); timers.clear();
    if (currentStop) { const s = currentStop; currentStop = null; s(); }
    [...live].forEach((v) => v.stop()); live.clear();
    [...extra].forEach((fn) => { try { fn(); } catch (e) {} }); extra.clear();
  }
  const guard = (fn) => { extra.add(fn); S.onLeave(leaveAll); };
  const hear = (w, o = {}) => { S.onLeave(leaveAll); return voice(etFreq(w), Object.assign({ dur: 0.9, dyn: 0.5 }, o)); };

  // Redă o secvență de note scrise. notes: [{m (null = pauză), d (bătăi), hz?}]
  function playSeq(notes, bpm, o = {}) {
    if (currentStop) currentStop();
    const c = A.ctx(), t0 = c.currentTime + 0.12, spb = 60 / bpm; let t = 0, done = false; const vs = [], ids = [];
    let leg = null;
    notes.forEach((nt, i) => {
      const when = t0 + t * spb, dur = nt.d * spb;
      if (nt.m != null) {
        const hz = nt.hz || etFreq(nt.m);
        if (o.legato) { if (!leg) { leg = voice(hz, { when, dyn: o.dyn == null ? 0.5 : o.dyn, hand: o.hand }); vs.push(leg); } else leg.freqAt(hz, when); }
        else vs.push(voice(hz, { when, dur: dur * (o.staccato ? 0.4 : 0.9), dyn: o.dyn == null ? 0.52 : o.dyn, attack: o.attack == null ? 0.05 : o.attack, hand: o.hand }));
      }
      ids.push(later(() => o.onNote && o.onNote(i, nt), Math.max(0, (when - c.currentTime) * 1000)));
      t += nt.d;
    });
    if (leg) leg.stop(t0 + t * spb - 0.05);
    const fin = () => { if (done) return; done = true; if (currentStop === stop) currentStop = null; if (o.onEnd) o.onEnd(); };
    ids.push(later(fin, (t0 + t * spb - c.currentTime) * 1000 + 120));
    const stop = () => { if (done) return; ids.forEach((id) => { clearTimeout(id); timers.delete(id); }); vs.forEach((v) => v.stop()); fin(); };
    currentStop = stop; S.onLeave(leaveAll);
    return stop;
  }

  /* ---------- componente comune ---------- */
  const dots = (mask) => h('span.corn-dots', { 'aria-label': 'valve: ' + vlabel(mask) }, [1, 2, 4].map((b) => h('i' + (mask & b ? '.on' : ''))));
  const KEYS = ['F', 'D', 'S'];
  // Cele trei valve rotative. opts: {mask, onChange(mask), readonly, keys}
  function valveSet(opts = {}) {
    let mask = opts.mask || 0;
    const el = h('div.corn-valves' + (opts.readonly ? '.ro' : ''), { role: 'group', 'aria-label': 'Valvele cornului (mâna stângă)' });
    const btns = [0, 1, 2].map((i) => {
      const b = h('button.corn-valve', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Valva ' + (i + 1), tabindex: opts.readonly ? -1 : 0 },
        h('span.corn-rotor'), h('span.corn-paddle', String(i + 1)), opts.keys && h('kbd', KEYS[i]));
      if (!opts.readonly) b.addEventListener('click', () => { api.set(mask ^ (1 << i)); if (opts.onChange) opts.onChange(mask); });
      el.append(b); return b;
    });
    const api = { el, get: () => mask, set(m) { mask = m; btns.forEach((b, i) => b.setAttribute('aria-pressed', mask & (1 << i) ? 'true' : 'false')); } };
    api.set(mask); return api;
  }
  // "E4 E4 F4:2 | R:1 D5:1@0" -> note; @mască = digitație impusă
  function parse(str, open) {
    return str.trim().split(/\s+/).map((tk) => {
      if (tk === '|') return { bar: true };
      const m = /^([A-GR][#b]?\d?)(?::([\d.]+))?(?:@(\d))?$/.exec(tk);
      const d = m[2] ? +m[2] : 1;
      if (m[1] === 'R') return { m: null, d };
      const w = M.midi(m[1]);
      const mask = open ? 0 : m[3] != null ? +m[3] : usual(w);
      const nt = { m: w, d, mask };
      if (open) { const f = fingerings(w).find((x) => x.mask === 0); if (f) nt.hz = natFreq(0, f.n); }
      return nt;
    });
  }
  // Player de melodie cu note pe care se aprind valvele
  function seqPlayer(parent, o) {
    const all = typeof o.notes === 'string' ? parse(o.notes, o.open) : o.notes;
    const notes = all.filter((n) => !n.bar);
    const row = h('div.corn-seq'), chips = [];
    const vs = valveSet({ readonly: true });
    const now = h('div.col', { style: { gap: '2px', minWidth: '0' } }, h('b', 'Apasă pe o notă sau pornește redarea'), h('span.muted.small', 'Valvele de alături arată digitația notei curente.'));
    const show = (nt) => {
      vs.set(nt.mask || 0);
      now.replaceChildren(h('b', nt.m == null ? 'Pauză – respiră' : 'Scris: ' + full(nt.m) + ' · ' + vtext(nt.mask)), h('span.muted.small', nt.m == null ? '' : 'Sună real: ' + full(nt.m - TRANSP)));
    };
    const mark = (i) => chips.forEach((c, j) => c.classList.toggle('cur', i === j));
    all.forEach((nt) => {
      if (nt.bar) { row.append(h('span.corn-bar')); return; }
      const i = chips.length; let c;
      if (nt.m == null) c = h('span.corn-chip.rest', { 'aria-label': 'pauză' }, '–', h('small', 'pauză'));
      else c = h('button.corn-chip' + (nt.d >= 2 ? '.long' : ''), { type: 'button', title: full(nt.m) + ', ' + vtext(nt.mask), onclick: () => { if (currentStop) currentStop(); mark(i); show(nt); S.onLeave(leaveAll); voice(nt.hz || etFreq(nt.m), { dur: 0.8, dyn: 0.5, hand: o.hand }); } },
        ro(nt.m), dots(nt.mask), h('small', vlabel(nt.mask)));
      chips.push(c); row.append(c);
    });
    let stop = null;
    const bpmLabel = h('span.num.small.muted', (o.bpm || 80) + ' BPM');
    const range = h('input', { type: 'range', min: 40, max: 160, value: o.bpm || 80, 'aria-label': 'Tempo', oninput: () => { bpmLabel.textContent = range.value + ' BPM'; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (stop) { stop(); return; }
      btn.textContent = 'Oprește';
      stop = playSeq(notes, +range.value, { legato: o.legato, staccato: o.staccato, attack: o.attack, hand: o.hand, dyn: o.dyn,
        onNote: (i, nt) => { mark(i); show(nt); }, onEnd: () => { stop = null; btn.textContent = o.playLabel || 'Ascultă și urmărește'; mark(-1); } });
    } }, o.playLabel || 'Ascultă și urmărește');
    parent.append(h('div.col', { style: { gap: '12px' } },
      o.title && h('h3', o.title), o.sub && h('p.muted.small', o.sub),
      h('div.row', { style: { gap: '16px' } }, vs.el, now),
      row, h('div.row', btn, range, bpmLabel)));
  }
  // Buton care se ține apăsat (pointer sau Spațiu/Enter)
  function holdButton(label, onDown, onUp, cls) {
    let down = false;
    const b = h('button.btn.primary.corn-blow' + (cls || ''), { type: 'button' }, label);
    const dn = (e) => { if (down) return; down = true; b.classList.add('live'); if (e && e.pointerId != null) { try { b.setPointerCapture(e.pointerId); } catch (x) {} } onDown(); };
    const up = () => { if (!down) return; down = false; b.classList.remove('live'); onUp(); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); dn(e); });
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); dn(); } });
    b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); up(); } });
    b.addEventListener('blur', up);
    b.release = up; b.isDown = () => down;
    return b;
  }
  const stage = (...kids) => h('div.stage', ...kids);

  /* ---------- diagrama seriei armonice ---------- */
  function harmDiagram() {
    const x = (n) => 30 + (H[n] - 12) / 31 * 500;
    let s = '<svg class="corn-svg" viewBox="0 0 560 120" role="img" aria-label="Armonicele cornului deschis pe o axă a înălțimii: în registrul de lucru sunt foarte apropiate">';
    s += `<rect x="${x(4)}" y="34" width="${x(8) - x(4)}" height="40" rx="6" fill="#3a2e17"/>`;
    s += `<text x="${(x(4) + x(8)) / 2}" y="112" fill="#e0a443" font-size="12" text-anchor="middle" font-weight="700">registrul începătorului</text>`;
    s += '<line x1="20" y1="54" x2="545" y2="54" stroke="#33443f" stroke-width="2"/>';
    HN.forEach((n) => {
      const off = n === 7 || n === 11, col = off ? '#9db0aa' : '#e0a443';
      s += `<line x1="${x(n)}" y1="38" x2="${x(n)}" y2="70" stroke="${col}" stroke-width="${off ? 2 : 4}" ${off ? 'stroke-dasharray="4 3"' : ''} stroke-linecap="round"/>`;
      s += `<text x="${x(n)}" y="26" fill="#e9efe9" font-size="13" text-anchor="middle" font-weight="700">${n}</text>`;
      s += `<text x="${x(n)}" y="90" fill="${off ? '#9db0aa' : '#e9efe9'}" font-size="12" text-anchor="middle">${ro(written(0, n))}</text>`;
    });
    return h('div.scroll-x', { html: s + '</svg>' });
  }

  /* =====================================================================
     TAB „Cântă”
     ===================================================================== */
  function renderPlay(el) {
    let n = S.store.get('corn.n', 4), dyn = 0.55, v = null, latchMask = 0, keyMask = 0;
    if (!H[n]) n = 4;
    const mask = () => latchMask | keyMask;
    const read = h('div.corn-read', { 'aria-live': 'polite' });
    const ladder = h('div.corn-ladder', { role: 'group', 'aria-label': 'Armonice (treapta de buze)' });
    const rungs = {};
    [...HN].reverse().forEach((k) => { rungs[k] = h('button.corn-rung' + (k === 7 || k === 11 ? '.off' : ''), { type: 'button', 'data-n': k }, h('span'), h('small', 'arm. ' + k)); ladder.append(rungs[k]); });
    const valves = valveSet({ keys: true, onChange: (m) => { latchMask = m; update(); } });
    function update() {
      const mk = mask(), w = written(mk, n);
      valves.set(mk);
      HN.forEach((k) => { rungs[k].firstChild.textContent = ro(written(mk, k)); rungs[k].classList.toggle('sel', k === n); rungs[k].classList.toggle('blow', k === n && !!v); });
      read.replaceChildren(
        h('span.eyebrow', { style: { color: '#9db0aa' } }, 'Notă scrisă'),
        h('div.corn-big', ro(w), h('small', letter(w))),
        h('span', 'Sună real: ', h('b', full(w - TRANSP)), ' – o cvintă mai jos'),
        h('span.muted.small', 'Armonica ' + n + ' · ' + vtext(mk) + ' · tub ≈ ' + fmt(tube(mk)) + ' m'),
        h('span.small', { style: { color: '#f0c987' } }, n === 7 || n === 11 ? 'Armonică naturală „falsă” (prea joasă față de notă) – de obicei se evită.' : ''));
      if (v) v.setFreq(natFreq(mk, n), 0.014);
    }
    const start = () => { if (v) return; S.onLeave(leaveAll); v = voice(natFreq(mask(), n), { dyn, attack: 0.07 }); update(); };
    const stop = () => { if (!v) return; v.stop(); v = null; update(); };
    const setN = (k) => { if (!H[k] || k === n) return; n = k; S.store.set('corn.n', n); update(); };
    // scara: apasă = suflă pe armonica aceea; glisează = legato de buze
    let lad = false;
    const pick = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); const r = t && t.closest && t.closest('.corn-rung'); if (r && ladder.contains(r)) setN(+r.dataset.n); };
    ladder.addEventListener('pointerdown', (e) => { const r = e.target.closest('.corn-rung'); if (!r) return; e.preventDefault(); lad = true; try { ladder.setPointerCapture(e.pointerId); } catch (x) {} setN(+r.dataset.n); start(); });
    ladder.addEventListener('pointermove', (e) => { if (lad) pick(e); });
    const ladUp = () => { if (!lad) return; lad = false; stop(); };
    ladder.addEventListener('pointerup', ladUp); ladder.addEventListener('pointercancel', ladUp); ladder.addEventListener('lostpointercapture', ladUp);
    ladder.addEventListener('keydown', (e) => { const r = e.target.closest('.corn-rung'); if (r && (e.key === 'Enter') && !e.repeat) { setN(+r.dataset.n); start(); } });
    ladder.addEventListener('keyup', (e) => { if (e.key === 'Enter') stop(); });
    const blow = holdButton('Suflă (ține apăsat)', start, stop);
    const dynLabel = h('span.small.muted', 'mezzoforte');
    const dynNames = ['pianissimo', 'piano', 'mezzopiano', 'mezzoforte', 'forte', 'fortissimo'];
    const dynRange = h('input', { type: 'range', min: 5, max: 100, value: 55, 'aria-label': 'Cât de tare sufli', oninput: () => { dyn = dynRange.value / 100; dynLabel.textContent = dynNames[Math.min(5, Math.floor(dyn * 6))]; if (v) v.setDyn(dyn); } });
    // tastatură: F/D/S = valvele 1/2/3 (mâna stângă), ↑/↓ = buze, Spațiu = suflă
    const kd = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const i = KEYS.indexOf(e.key.toUpperCase());
      if (i >= 0) { if (!e.repeat) { keyMask |= 1 << i; update(); } return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setN(Math.min(12, n + 1)); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setN(Math.max(2, n - 1)); }
      else if (e.key === ' ' && !blow.contains(e.target)) { e.preventDefault(); if (!e.repeat) { blow.classList.add('live'); start(); } }
    };
    const ku = (e) => {
      const i = KEYS.indexOf((e.key || '').toUpperCase());
      if (i >= 0) { keyMask &= ~(1 << i); update(); }
      else if (e.key === ' ' && !blow.contains(e.target)) { e.preventDefault(); blow.classList.remove('live'); if (!lad && !blow.isDown()) stop(); }
    };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    guard(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); });
    update();
    el.append(
      stage(
        h('div.corn-play',
          h('div.col', { style: { gap: '6px' } }, h('span.eyebrow', { style: { color: '#9db0aa' } }, 'Buzele: armonica'), ladder),
          h('div.corn-side', read,
            h('div.col', { style: { gap: '6px' } }, h('span.eyebrow', { style: { color: '#9db0aa' } }, 'Mâna stângă: valvele'), valves.el),
            blow,
            h('label.field', 'Cât de tare sufli', dynRange, dynLabel))),
        h('p.muted.small', 'Atinge o treaptă din scară ca să sufli pe armonica aceea și glisează în sus sau în jos pentru legato de buze. Valvele rămân apăsate până le atingi din nou. La tastatură: ', h('kbd', 'F'), ' ', h('kbd', 'D'), ' ', h('kbd', 'S'), ' = valvele 1, 2, 3 (cât le ții apăsate), ', h('kbd', '↑'), ' ', h('kbd', '↓'), ' = buzele, ', h('kbd', 'Spațiu'), ' = suflă.')),
      h('div.grid',
        h('div.card', h('h3', 'Cum citești ecranul'), h('p.small', 'Nota mare este cea SCRISĂ în știma de corn. Cornul în Fa sună cu o cvintă perfectă mai jos: Do scris se aude Fa. Aceeași poziție a valvelor dă multe note – buzele aleg care.')),
        h('div.card', h('h3', 'Încearcă'), h('p.small', 'Fără valve, urcă de la armonica 4 la 8: Do – Mi – Sol – (Si♭) – Do. Apoi cântă Do, Re, Mi, Fa, Sol: 0, 1, 0, 1, 0, schimbând armonica între 4, 5 și 6.')),
        h('div.card', h('h3', 'De ce e greu de nimerit'), h('p.small', 'De la armonica 8 în sus treptele sunt la un ton sau mai puțin una de alta. O mică schimbare a buzelor și nota „sare” pe vecina ei – de aceea corniștii aud nota în minte înainte să o cânte.'))));
  }

  /* =====================================================================
     TAB „Digitații”
     ===================================================================== */
  function renderRef(el) {
    let real = false;
    const tbl = h('table.corn-table');
    const info = h('p.small', { 'aria-live': 'polite' }, 'Apasă pe orice notă ca să o auzi. Liniile punctate (armonicele 7 și 11) sunt false față de gama temperată.');
    function build() {
      tbl.replaceChildren(h('thead', h('tr', h('th.rowh', 'Valve'), HN.map((n) => h('th', 'arm. ' + n)))));
      const tb = h('tbody');
      MASKS.forEach((mask) => {
        const tr = h('tr', h('th.rowh', h('span.row', { style: { gap: '8px', flexWrap: 'nowrap' } }, dots(mask), h('span', vlabel(mask) + (mask === 3 ? ' (sau 3)' : '')), h('span.muted.small.num', '−' + semis(mask)))));
        HN.forEach((n) => {
          const w = written(mask, n), shown = real ? w - TRANSP : w, off = n === 7 || n === 11;
          const b = h('button.corn-cell' + (off ? '.off' : ''), { type: 'button', 'aria-label': full(shown) + ', armonica ' + n + ', valve ' + vlabel(mask), onclick: () => {
            tbl.querySelectorAll('.hit').forEach((x) => x.classList.remove('hit')); b.classList.add('hit');
            S.onLeave(leaveAll); voice(natFreq(mask, n), { dur: 0.9, dyn: 0.5 });
            info.textContent = 'Scris ' + full(w) + ' → sună ' + full(w - TRANSP) + ' · armonica ' + n + ' · ' + vtext(mask) + ' · tub ≈ ' + fmt(tube(mask)) + ' m' + (off ? ' · armonică falsă, se evită' : '');
          } }, ro(shown), h('span.muted.small.num', { style: { fontWeight: 500 } }, ' ' + (Math.floor(shown / 12) - 1)));
          tr.append(h('td', b));
        });
        tb.append(tr);
      });
      tbl.append(tb);
    }
    build();
    const tgl = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { real = !real; tgl.setAttribute('aria-pressed', String(real)); tgl.textContent = real ? 'Afișez sunetul real (apasă pentru note scrise)' : 'Afișez notele scrise (apasă pentru sunetul real)'; build(); } }, 'Afișez notele scrise (apasă pentru sunetul real)');
    const grid = h('div.corn-fgrid');
    const finfo = h('p.small.muted', 'Digitația uzuală e desenată cu puncte (valvele 1, 2, 3 de la stânga la dreapta); dedesubt, alternativele care ies din model.');
    for (let w = 48; w <= 79; w++) {
      const u = usual(w), alts = fingerings(w).filter((f) => f.mask !== u).map((f) => vlabel(f.mask));
      grid.append(h('button.corn-fing', { type: 'button', 'aria-label': full(w) + ': ' + vtext(u), onclick: () => { hear(w); finfo.textContent = full(w) + ' scris – ' + vtext(u) + (alts.length ? ' (alternativ: ' + alts.join(', ') + ')' : '') + '. Sună real ' + full(w - TRANSP) + '.'; } },
        h('b', ro(w)), h('small.num', letter(w)), dots(u), h('span.small.num', { style: { fontWeight: 700 } }, vlabel(u)), h('small', alts.length ? 'sau ' + alts.join(', ') : ' ')));
    }
    el.append(
      h('div.card', h('h3', 'Seriile armonice ale celor șapte lungimi de tub'),
        h('p.small.muted', 'Fiecare combinație de valve lungește tubul și coboară TOATĂ seria cu un număr de semitonuri: valva 2 = −1, valva 1 = −2, valva 3 = −3. Pe fiecare rând, buzele aleg coloana.'),
        h('div.row', tgl), h('div.scroll-x', tbl), info),
      h('div.card', h('h3', 'Digitații cromatice, corn simplu în Fa (note scrise, Do3 – Sol5)'), finfo, grid),
      h('div.grid',
        h('div.card', h('h3', 'Reguli de ținut minte'), h('div.prose.small', { html: '<ul><li>Do, Mi, Sol (C, E, G) se cântă fără valve în orice octavă de lucru.</li><li>Re și Fa din octava întâi (D4, F4): valva 1. La (A4): 1-2. Si (B4): 2.</li><li>Valva 3 singură coboară cât 1-2; se folosește rar, ca alternativă.</li><li>Combinațiile 1-3 și 1-2-3 sună puțin prea sus – se corectează din buze și din mâna dreaptă.</li></ul>' })),
        h('div.card', h('h3', 'Cornul dublu Fa/Si♭'), h('p.small', 'Cele mai multe cornuri de orchestră sunt duble: o a patra valvă, acționată de degetul mare al mâinii stângi, comută aerul pe un set de tuburi mai scurt (corn în Si♭, cam 2,7 m). Notele înalte devin mai sigure, dar digitațiile de pe partea de Si♭ sunt altele. Tabelele de aici sunt pentru cornul simplu în Fa, respectiv partea de Fa a cornului dublu.')),
        h('div.card', h('h3', 'Transpoziția pe scurt'), h('p.small', 'Scris → real: coboară o cvintă perfectă (7 semitonuri). Do → Fa, Sol → Do, Mi → La. Real → scris: urcă o cvintă perfectă. O piesă care sună în Fa major se scrie pentru corn în Do major.'))));
  }

  /* =====================================================================
     TAB „Antrenament”
     ===================================================================== */
  function renderTrain(el) {
    const box = h('div.col', { style: { gap: '16px' } });
    const modes = [
      { id: 'arm', label: 'Nimerește armonica', fn: gameHarm },
      { id: 'valve', label: 'Ce valve pentru…?', fn: gameValves },
      { id: 'lungi', label: 'Note lungi', fn: longTones },
    ];
    const bar = h('div.row');
    const show = (id) => {
      leaveAll(); S.store.set('corn.train', id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      box.replaceChildren(); modes.find((m) => m.id === id).fn(box);
    };
    modes.forEach((m) => bar.append(h('button.btn', { type: 'button', 'data-id': m.id, 'aria-pressed': 'false', onclick: () => show(m.id) }, m.label)));
    el.append(bar, box);
    const saved = S.store.get('corn.train', 'arm');
    show(modes.some((m) => m.id === saved) ? saved : 'arm');
  }
  function scoreBox(key) {
    let ok = 0, total = 0, streak = 0, best = S.store.get('corn.best.' + key, 0);
    const el = h('div.row', { style: { gap: '18px' } });
    const draw = () => el.replaceChildren(h('span', h('span.corn-score.num', ok + ' / ' + total), h('span.muted.small', ' corecte')), h('span.muted.small.num', 'Serie: ' + streak + ' · record: ' + best));
    draw();
    return { el, add(good) { total++; if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set('corn.best.' + key, best); } } else streak = 0; draw(); } };
  }

  function gameHarm(box) {
    let lvl = S.store.get('corn.arm.lvl', 0), target = 0, mask = 0, answered = true, started = false;
    const sc = scoreBox('arm');
    const fb = h('div.corn-fb', { 'aria-live': 'polite' }, h('p.muted', 'Apasă „Ascultă nota” și apoi alege treapta de buze pe care crezi că se află.'));
    const opts = h('div.corn-opts');
    const pool = () => (lvl === 0 ? [3, 4, 5, 6, 8] : [3, 4, 5, 6, 8, 9, 10]);
    const shown = () => (lvl === 0 ? [2, 3, 4, 5, 6, 8] : [2, 3, 4, 5, 6, 8, 9, 10, 12]);
    const vs = valveSet({ readonly: true });
    const vtxt = h('span.small');
    function drawOpts(reveal) {
      opts.replaceChildren(...shown().map((n) => h('button.btn' + (reveal && n === target ? '.on' : ''), { type: 'button', disabled: answered && !reveal ? true : false, onclick: () => answer(n) },
        h('div', 'arm. ' + n), h('div.small.muted', ro(written(mask, n))))));
    }
    function next() {
      const p = pool(); let t; do { t = p[Math.floor(Math.random() * p.length)]; } while (t === target && p.length > 1);
      target = t; mask = lvl === 2 ? [0, 2, 1, 3][Math.floor(Math.random() * 4)] : 0; answered = false; started = true;
      vs.set(mask); vtxt.textContent = 'Tub: ' + vtext(mask);
      drawOpts(false);
      fb.replaceChildren(h('p', 'Ascultă nota și alege armonica. Poți asculta reperul (armonica 4) oricând.'));
      listen();
    }
    const listen = () => { S.onLeave(leaveAll); [...live].forEach((v) => v.stop()); voice(natFreq(mask, target), { dur: 1.1, dyn: 0.5 }); };
    function answer(n) {
      if (answered) { S.onLeave(leaveAll); voice(natFreq(mask, n), { dur: 0.8 }); return; }
      answered = true; const good = n === target; sc.add(good);
      S.onLeave(leaveAll); [...live].forEach((v) => v.stop()); voice(natFreq(mask, n), { dur: 0.9, dyn: 0.5 });
      if (!good) later(() => voice(natFreq(mask, target), { dur: 0.9, dyn: 0.5 }), 1050);
      fb.replaceChildren(good
        ? h('p', h('span.ok', 'Ai nimerit! '), 'Armonica ' + n + ' – scris ' + full(written(mask, n)) + ', sună ' + full(written(mask, n) - TRANSP) + '.')
        : h('p', h('span.no', n > target ? 'Prea sus. ' : 'Prea jos. '), 'Ai „cântat” armonica ' + n + ' (' + letter(written(mask, n)) + '); ținta era armonica ' + target + ' (' + full(written(mask, target)) + '). Asculți acum ținta. Exact așa „crapă” o notă pe corn.'));
      drawOpts(true); mainBtn.textContent = 'Următoarea notă';
    }
    const mainBtn = h('button.btn.primary', { type: 'button', onclick: () => { if (answered) { next(); mainBtn.textContent = 'Ascultă din nou'; } else listen(); } }, 'Ascultă nota');
    const refBtn = h('button.btn', { type: 'button', onclick: () => { S.onLeave(leaveAll); voice(natFreq(mask, 4), { dur: 0.9, dyn: 0.45 }); } }, 'Reper: armonica 4');
    const sel = h('select', { onchange: () => { lvl = +sel.value; S.store.set('corn.arm.lvl', lvl); answered = true; target = 0; mask = 0; vs.set(0); vtxt.textContent = 'Tub: fără valve (0)'; mainBtn.textContent = 'Ascultă nota'; drawOpts(false); } },
      h('option', { value: 0 }, 'Ușor: corn deschis, armonicele 3–8'), h('option', { value: 1 }, 'Mediu: corn deschis, armonicele 3–10'), h('option', { value: 2 }, 'Greu: cu valve, armonicele 3–10'));
    sel.value = String(lvl); vtxt.textContent = 'Tub: fără valve (0)';
    drawOpts(false);
    box.append(stage(
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Nimerește armonica'), sc.el),
      h('p.muted.small', 'Pe corn, aceeași digitație dă multe note. Auzi o notă: pe ce treaptă a buzelor se află? Primul răspuns contează; după aceea poți apăsa treptele ca să le compari.'),
      h('div.row', { style: { gap: '16px' } }, h('label.field', 'Nivel', sel), h('div.row', vs.el, vtxt)),
      h('div.row', mainBtn, refBtn), opts, fb));
  }

  function gameValves(box) {
    let lvl = S.store.get('corn.valve.lvl', 0), target = 60, answered = false;
    const NAT = [55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
    const sc = scoreBox('valve');
    const tg = h('div.corn-target', { 'aria-live': 'polite' });
    const sub = h('p.muted.small');
    const fb = h('div.corn-fb', { 'aria-live': 'polite' });
    const vs = valveSet({ keys: false });
    function next() {
      let t; do { t = lvl === 0 ? NAT[Math.floor(Math.random() * NAT.length)] : 48 + Math.floor(Math.random() * 32); } while (t === target);
      target = t; answered = false; vs.set(0);
      tg.textContent = full(target); sub.textContent = 'notă scrisă · sună real ' + full(target - TRANSP);
      fb.replaceChildren(h('p.muted', 'Apasă valvele necesare (sau niciuna) și verifică.'));
      chk.textContent = 'Verifică';
    }
    function check() {
      if (answered) { next(); return; }
      answered = true; const m = vs.get(), u = usual(target), good = validMask(target, m), isU = m === u;
      sc.add(good); hear(target);
      const alts = fingerings(target).filter((f) => f.mask !== u).map((f) => vlabel(f.mask));
      const f = fingerings(target).find((x) => x.mask === u);
      const why = ' ' + ro(target) + ' este armonica ' + f.n + ' (' + ro(written(0, f.n)) + ' pe cornul deschis)' + (semis(u) ? ' coborâtă cu ' + semis(u) + (semis(u) === 1 ? ' semiton.' : ' semitonuri.') : '.');
      fb.replaceChildren(good
        ? h('p', h('span.ok', 'Corect! '), isU ? 'Digitația uzuală: ' + vlabel(u) + '.' + why : 'Merge și așa, dar digitația uzuală este ' + vlabel(u) + '.' + why)
        : h('p', h('span.no', 'Nu chiar. '), 'Digitația uzuală: ' + vlabel(u) + (alts.length ? ' (alternativ ' + alts.join(', ') + ')' : '') + '.' + why));
      vs.set(u); chk.textContent = 'Următoarea notă';
    }
    const chk = h('button.btn.primary', { type: 'button', onclick: check }, 'Verifică');
    const sel = h('select', { onchange: () => { lvl = +sel.value; S.store.set('corn.valve.lvl', lvl); next(); } }, h('option', { value: 0 }, 'Note naturale, Sol3 – Mi5'), h('option', { value: 1 }, 'Cromatic, Do3 – Sol5'));
    sel.value = String(lvl);
    next();
    box.append(stage(
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Ce valve pentru…?'), sc.el),
      h('label.field', { style: { maxWidth: '260px' } }, 'Nivel', sel),
      h('div.col', { style: { gap: '2px' } }, tg, sub),
      vs.el, h('div.row', chk, h('button.btn', { type: 'button', onclick: () => hear(target) }, 'Ascultă nota')), fb));
  }

  function longTones(box) {
    let w = 60, goal = 8, v = null, t0 = 0, raf = 0, best = S.store.get('corn.lungi.best', 0);
    const meter = h('div.corn-meter', h('i'), h('b'));
    const time = h('div.corn-target.num', '0,0 s');
    const fb = h('p.corn-fb', { 'aria-live': 'polite' }, 'Inspiră adânc, apoi ține butonul apăsat cât ai ține nota pe instrument.');
    const rec = h('span.muted.small.num', 'Record: ' + fmt(best, 1) + ' s');
    const MAXT = 30;
    const draw = (sec) => {
      time.textContent = fmt(sec, 1) + ' s';
      meter.firstChild.style.width = Math.min(100, sec / (goal * 1.5) * 100) + '%';
      meter.lastChild.style.left = (100 / 1.5) + '%';
      meter.classList.toggle('done', sec >= goal);
    };
    const tick = () => { const sec = (performance.now() - t0) / 1000; draw(sec); if (sec >= MAXT) { btn.release(); return; } raf = requestAnimationFrame(tick); };
    const down = () => { S.onLeave(leaveAll); guard(() => cancelAnimationFrame(raf)); v = voice(etFreq(w), { dyn: 0.45, attack: 0.09 }); t0 = performance.now(); fb.textContent = 'Sunet drept, fără să tremure sau să crească. Coloana de aer rămâne constantă.'; raf = requestAnimationFrame(tick); };
    const up = () => {
      cancelAnimationFrame(raf); if (!v) return; v.stop(); v = null;
      const sec = (performance.now() - t0) / 1000; draw(sec);
      if (sec > best) { best = sec; S.store.set('corn.lungi.best', Math.round(best * 10) / 10); rec.textContent = 'Record: ' + fmt(best, 1) + ' s'; }
      fb.textContent = sec >= goal ? 'Bravo – ' + fmt(sec, 1) + ' s, peste ținta de ' + goal + ' s. Odihnește buzele la fel de mult cât ai cântat.' : 'Ai ținut ' + fmt(sec, 1) + ' s din ' + goal + ' s. Respiră mai adânc și dozează aerul mai încet la început.';
    };
    const btn = holdButton('Suflă și ține nota', down, up);
    const selN = h('select', { onchange: () => { w = +selN.value; } }, [55, 60, 64, 67, 72].map((m) => h('option', { value: m }, full(m) + ' – ' + vtext(usual(m)))));
    selN.value = '60';
    const selG = h('select', { onchange: () => { goal = +selG.value; draw(0); } }, [6, 8, 12, 16, 20].map((g) => h('option', { value: g }, g + ' secunde')));
    selG.value = '8';
    draw(0);
    box.append(stage(
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Note lungi cu cronometru'), rec),
      h('p.muted.small', 'Exercițiul de bază al oricărui cornist: o notă, un singur suflu, cât mai egal. Linia albă marchează ținta.'),
      h('div.row', h('label.field', 'Nota (scrisă)', selN), h('label.field', 'Ținta', selG)),
      time, meter, btn, fb));
    box.append(h('div.card', h('h3', 'Cum exersezi pe instrumentul adevărat'), h('div.prose.small', { html: '<ul><li>Începe cu Do (C4) și Sol (G4), 4 timpi de notă – 4 timpi de pauză, la 60 BPM.</li><li>Atac moale cu „du”, sunet drept, final rotunjit (nu tăiat cu limba).</li><li>Crește treptat la 8, apoi la 12 timpi. Odihna e parte din exercițiu: buzele obosesc repede.</li></ul>' })));
  }

  /* =====================================================================
     TAB „Piese”
     ===================================================================== */
  const ODA = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2';
  const FRERE = 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | C4 G3 C4:2 | C4 G3 C4:2';
  const SEMNAL1 = 'G3:1 C4:.5 | E4:1 C4:.5 E4:1 G4:.5 | G4:1.5 E4:1.5 | C4:1 E4:.5 G4:1 E4:.5 | C4:3';
  const SEMNAL2 = 'G4:.5 G4:.5 G4:.5 C5:1.5 | G4:.5 G4:.5 G4:.5 E4:1.5 | G4:1 C5:.5 D5:1 C5:.5 | E5:1.5 C5:1.5 | G4:1 E4:.5 C4:1.5';
  function renderPieces(el) {
    const s1 = stage(); seqPlayer(s1, { title: 'Odă bucuriei', sub: 'Ludwig van Beethoven, tema din Simfonia a IX-a (domeniu public). Scrisă aici în Do major: sună în Fa major. Doar cinci note: Do, Re, Mi, Fa, Sol.', notes: ODA, bpm: 96 });
    const s2 = stage(); seqPlayer(s2, { title: 'Frère Jacques', sub: 'Cântec tradițional francez (domeniu public). Apar La (1-2) și Sol de jos (fără valve, armonica 3).', notes: FRERE, bpm: 104 });
    const s3 = stage(); seqPlayer(s3, { title: 'Semnal: „Adunarea”', sub: 'Compoziție originală pentru această școală, în stilul semnalelor de vânătoare. Numai armonice naturale – nicio valvă, totul din buze.', notes: SEMNAL1, bpm: 120, open: true });
    const s4 = stage(); seqPlayer(s4, { title: 'Semnal: „Plecarea la drum”', sub: 'Compoziție originală. Urcă până la armonicele 8, 9 și 10 (Do, Re, Mi de sus), unde treptele sunt foarte apropiate. Re se cântă aici deschis, ca armonica 9.', notes: SEMNAL2, bpm: 126, open: true });
    el.append(h('p.muted', 'Notele sunt cele SCRISE pentru cornul în Fa; sub fiecare vezi valvele (puncte pline = valvă apăsată). Pornește redarea și urmărește valvele, apoi cântă odată cu ea.'), s1, s2, s3, s4);
  }

  /* =====================================================================
     LECȚII
     ===================================================================== */
  const lessons = [
    {
      id: 'instrumentul', title: 'Fă cunoștință cu cornul', level: 1, minutes: 6,
      html: `<p>Cornul (numit și <em>corn francez</em>) este un instrument de suflat din alamă: un tub conic, lung și subțire, încolăcit în cerc și terminat cu un <strong>pavilion</strong> larg. Cornul simplu în Fa are în jur de <strong>3,7 m</strong> de tub – cam cât o tubă mică, dar cu un muștiuc minuscul. De aici vin și frumusețea, și dificultatea lui.</p>
<ul><li><strong>Muștiucul</strong>: mic, cu cupa adâncă, în formă de pâlnie. Dă sunetul rotund și catifelat.</li>
<li><strong>Valvele rotative</strong>: trei, acționate prin clape de mâna <strong>stângă</strong>. Fiecare deschide un ocol de tub și coboară sunetul.</li>
<li><strong>Pavilionul</strong>: privește înapoi, spre dreapta ta. Mâna <strong>dreaptă</strong> stă înăuntru și modelează sunetul.</li>
<li><strong>Pompițele</strong>: culisele de acord (generală și ale fiecărei valve), prin care se și golește apa de condens.</li></ul>
<p>Cornul este un instrument <strong>transpozitor</strong>: notele scrise sună cu o cvintă mai jos. Vom lucra peste tot cu notele scrise, cum le vei citi din partitură.</p>
<p class="note">Mai târziu vei întâlni <strong>cornul dublu Fa/Si♭</strong>, cu o a patra valvă pentru degetul mare. Tot ce înveți aici pe cornul în Fa rămâne valabil pe partea lui de Fa.</p>`,
      demo(el) {
        const st = stage(h('h3', 'Ascultă timbrul cornului'), h('p.muted.small', 'Moale și rotund când cânți încet; la forte, sunetul se „deschide” și capătă strălucire de alamă.'));
        const row = h('div.row');
        [['Registru grav', 55], ['Registru mediu', 64], ['Registru acut', 76]].forEach(([l, w]) => row.append(h('button.btn', { type: 'button', onclick: () => hear(w, { dur: 1.3 }) }, l)));
        row.append(h('button.btn.primary', { type: 'button', onclick: () => { S.onLeave(leaveAll); voice(etFreq(67), { dur: 3.2, dyn: 0.1, dynTo: 1, attack: 0.12 }); } }, 'Crescendo: piano → forte'));
        st.append(row); el.append(st);
      },
    },
    {
      id: 'postura', title: 'Postura și ținerea cornului', level: 1, minutes: 6,
      html: `<p>Cornul se ține altfel decât orice alt instrument de alamă: valvele sunt la stânga, pavilionul la dreapta.</p>
<ul><li><strong>Șezi</strong> pe marginea scaunului, cu spatele drept și tălpile pe podea. Poți cânta și în picioare.</li>
<li><strong>Mâna stângă</strong>: arătătorul, mijlociul și inelarul pe cele trei clape (1, 2, 3); degetul mic în cârligul de sprijin; degetul mare în inelul lui (sau pe a patra clapă, la cornul dublu).</li>
<li><strong>Mâna dreaptă</strong>: ușor făcută căuș, cu degetele lipite, intră în pavilion și se sprijină de peretele îndepărtat de corp. Ea susține o parte din greutate.</li>
<li><strong>Pavilionul</strong> se poate rezema pe coapsa dreaptă sau se ține liber. Nu îl îndrepta spre corp – sunetul trebuie să aibă loc să iasă.</li>
<li><strong>Adu instrumentul la gură</strong>, nu gura la instrument. Țeava muștiucului coboară puțin; capul rămâne drept.</li></ul>
<p>Umerii stau jos și relaxați. Dacă simți încordare în gât sau în brațul stâng, lasă cornul jos, scutură mâinile și ia-o de la capăt.</p>`,
      demo(el) {
        const st = stage(h('h3', 'Lista de verificare înainte de prima notă'));
        ['Spatele drept, tălpile pe podea', 'Degetele 2–3–4 ale mâinii stângi pe clape, degetul mic în cârlig', 'Mâna dreaptă căuș în pavilion, cu degetele lipite', 'Pavilionul orientat spre dreapta-spate, liber de corp', 'Umerii jos, capul drept, muștiucul vine spre buze'].forEach((t) => st.append(h('label.corn-check', h('input', { type: 'checkbox' }), h('span', t))));
        el.append(st);
      },
    },
    {
      id: 'respiratia', title: 'Respirația', level: 1, minutes: 7,
      html: `<p>Sunetul cornului este aer pus în vibrație. Un sunet frumos începe cu o respirație adâncă și liniștită.</p>
<ul><li><strong>Inspiră pe gură</strong>, pe colțurile ei, ca și cum ai spune un „ho” mut. Simți cum se lărgesc abdomenul și coastele de jos; umerii nu urcă.</li>
<li><strong>Expiră constant</strong>, ca și cum ai aburi un geam îndepărtat: aer cald, lent și continuu. Abdomenul susține, gâtul rămâne deschis.</li>
<li>Cornul are nevoie de aer <em>mult și calm</em>, nu de aer forțat. Presiunea vine din coloana de aer, nu din apăsarea muștiucului pe buze.</li></ul>
<p>Exersează întâi fără instrument, cu ghidul de mai jos: inspiri pe 4 timpi, expiri pe 8, apoi pe 12 și 16.</p>`,
      demo(el) {
        let out = 8, timer = 0, running = false;
        const circle = h('div.corn-breath', '–');
        const lab = h('p', { style: { textAlign: 'center' }, 'aria-live': 'polite' }, 'Apasă „Pornește” și respiră odată cu cercul.');
        const stop = () => { running = false; clearInterval(timer); circle.style.transitionDuration = '.3s'; circle.style.transform = 'scale(.6)'; circle.textContent = '–'; btn.textContent = 'Pornește'; };
        const run = () => {
          let phase = 'in', left = 4;
          const set = () => {
            lab.textContent = phase === 'in' ? 'Inspiră adânc, pe gură…' : 'Expiră încet și egal…';
            circle.style.transitionDuration = (phase === 'in' ? 4 : out) + 's'; circle.style.transform = phase === 'in' ? 'scale(1)' : 'scale(.6)'; circle.textContent = left;
          };
          set();
          timer = setInterval(() => { left--; if (left <= 0) { phase = phase === 'in' ? 'out' : 'in'; left = phase === 'in' ? 4 : out; set(); } else circle.textContent = left; }, 1000);
        };
        const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (running) { stop(); return; } running = true; btn.textContent = 'Oprește'; guard(stop); run(); } }, 'Pornește');
        const sel = h('select', { onchange: () => { out = +sel.value; if (running) { stop(); } } }, [8, 12, 16].map((n) => h('option', { value: n }, 'expir pe ' + n + ' secunde')));
        el.append(stage(h('h3', 'Ghid de respirație: 4 secunde inspir'), circle, lab, h('div.row', { style: { justifyContent: 'center' } }, btn, h('label.field', 'Durata expirului', sel))));
      },
    },
    {
      id: 'buzz', title: 'Buzz-ul și muștiucul', level: 1, minutes: 8,
      html: `<p>Pe corn, sunetul îl fac <strong>buzele care vibrează</strong> („buzz”) în muștiuc. Instrumentul doar îl amplifică și îi dă culoare.</p>
<ol><li>Spune „mmm”, apoi trage ușor colțurile gurii spre înăuntru, ferm. Mijlocul buzelor rămâne moale.</li>
<li>Suflă aer printre buze până încep să bâzâie, ca o albină. Fără obraji umflați.</li>
<li>Pune muștiucul: tradițional, cam <strong>două treimi pe buza de sus</strong> și o treime pe cea de jos, centrat. Apasă doar cât să nu scape aerul.</li>
<li>Bâzâie în muștiuc o notă lungă, apoi „sirene”: aluneci în sus și în jos.</li></ol>
<p>Muștiucul de corn e mic și adânc, <strong>ca o pâlnie</strong> – foarte diferit de cupa lată a trompetei. De aceea buzele au puțin loc și fiecare mică schimbare se aude. Notele înalte vin din aer mai rapid și o deschizătură mai mică a buzelor, nu din apăsare.</p>
<p class="note">Două–trei minute de buzz pe zi ajung. Dacă buzele amorțesc, ia o pauză.</p>`,
      demo(el) {
        const buzz = (seq) => {
          S.onLeave(leaveAll);
          const t = A.now() + 0.05, o = A.tone(seq[0][0], { type: 'sawtooth', cutoff: 1500, q: 2.5, gain: 0.13, attack: 0.05, dur: null, when: t });
          live.add(o); let acc = 0;
          seq.forEach(([hz, d], i) => { if (i) later(() => o.setFreq(hz, d / 3.5), acc * 1000); acc += d; });
          later(() => { o.stop(); live.delete(o); }, acc * 1000);
        };
        el.append(stage(h('h3', 'Cum sună buzz-ul pe muștiuc'), h('p.muted.small', 'Un bâzâit subțire, deloc frumos – e normal. Important e să fie continuu și să poată aluneca.'),
          h('div.row',
            h('button.btn', { type: 'button', onclick: () => buzz([[175, 2]]) }, 'Notă lungă'),
            h('button.btn', { type: 'button', onclick: () => buzz([[150, 0.4], [300, 1.3], [150, 1.3]]) }, 'Sirenă sus–jos'),
            h('button.btn', { type: 'button', onclick: () => buzz([[175, 0.7], [220, 0.7], [262, 0.7], [220, 0.7], [175, 0.9]]) }, 'Trei trepte'))));
      },
    },
    {
      id: 'prima-nota', title: 'Prima notă: găsește armonica după auz', level: 1, minutes: 10,
      html: `<p>Suflă în corn fără nicio valvă. Nu iese „o” notă, ci <strong>una dintr-o serie</strong>: armonicele naturale ale tubului. Scrise pentru cornul în Fa, ele sunt: Do3, Sol3, <strong>Do4, Mi4, Sol4</strong>, (Si♭4), Do5, Re5, Mi5…</p>
<p>Fiindcă tubul e foarte lung, în registrul în care cânți armonicele sunt <strong>înghesuite</strong>: între Do4 și Do5 sunt cinci, iar mai sus stau la un ton una de alta. Buzele și aerul aleg una dintre ele – și e ușor să nimerești vecina. De aceea cornul are faima de instrument greu de „nimerit”.</p>
<ul><li>Prima ta țintă: <strong>Do (C4)</strong>, armonica 4, sau <strong>Sol (G4)</strong>, armonica 6 – care iese mai ușor.</li>
<li><strong>Cântă nota cu vocea</strong> înainte. Ce auzi în minte, aceea iese.</li>
<li>Dacă sună prea jos: aer mai rapid, colțurile gurii mai ferme. Prea sus: relaxează, gândește „o” în loc de „i”.</li></ul>`,
      demo(el) {
        const st = stage(h('h3', 'Armonicele cornului deschis'), h('p.muted.small', 'Distanțele sunt desenate la scară: cu cât urci, cu atât treptele se apropie. Liniile punctate (7 și 11) sunt false și se evită.'), harmDiagram());
        const row = h('div.row');
        [3, 4, 5, 6, 8].forEach((n) => row.append(h('button.btn', { type: 'button', onclick: () => { S.onLeave(leaveAll); voice(natFreq(0, n), { dur: 0.9 }); } }, 'arm. ' + n + ' – ' + ro(written(0, n)))));
        st.append(row); el.append(st);
        // mini-joc: ai nimerit Do?
        let attempt = 0, ok = 0, total = 0;
        const fb = h('p.corn-fb', { 'aria-live': 'polite' }, 'Auzi întâi ținta (Do), apoi o „încercare”. A ieșit Do, vecina de jos sau vecina de sus?');
        const ans = h('div.row');
        const sc = h('span.corn-score.num', '0 / 0');
        const names = { 3: 'prea jos (a ieșit Sol de jos, armonica 3)', 4: 'chiar Do (armonica 4)', 5: 'prea sus (a ieșit Mi, armonica 5)' };
        const go = () => { attempt = [3, 4, 5][Math.floor(Math.random() * 3)]; S.onLeave(leaveAll); voice(natFreq(0, 4), { dur: 0.9 }); later(() => voice(natFreq(0, attempt), { dur: 1 }), 1300); fb.textContent = 'Ținta… apoi încercarea. Ce a ieșit?'; };
        [['Prea jos', 3], ['Corect', 4], ['Prea sus', 5]].forEach(([l, n]) => ans.append(h('button.btn', { type: 'button', onclick: () => {
          if (!attempt) { fb.textContent = 'Apasă întâi „Ascultă o încercare”.'; return; }
          total++; const good = n === attempt; if (good) ok++; sc.textContent = ok + ' / ' + total;
          fb.replaceChildren(h('span.' + (good ? 'ok' : 'no'), good ? 'Da! ' : 'Nu. '), 'Încercarea a fost ' + names[attempt] + '.'); attempt = 0;
        } }, l)));
        el.append(stage(h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Am nimerit Do?'), sc), h('div.row', h('button.btn.primary', { type: 'button', onclick: go }, 'Ascultă o încercare')), ans, fb));
      },
    },
    {
      id: 'valvele', title: 'Valvele: cum coboară sunetul', level: 1, minutes: 8,
      html: `<p>Fiecare valvă rotativă trimite aerul printr-un ocol de tub. Tub mai lung = sunet mai grav. Se apasă cu mâna stângă, ferm și până la capăt:</p>
<table><tr><th>Valvă</th><th>Deget (stânga)</th><th>Coboară cu</th></tr>
<tr><td>2</td><td>mijlociu</td><td>1 semiton</td></tr>
<tr><td>1</td><td>arătător</td><td>2 semitonuri (un ton)</td></tr>
<tr><td>3</td><td>inelar</td><td>3 semitonuri</td></tr></table>
<p>Combinate, dau șapte lungimi de tub: <strong>0, 2, 1, 1-2, 2-3, 1-3, 1-2-3</strong> – adică de la 0 la 6 semitonuri mai jos. Fiecare lungime are propria serie de armonice. Așa se umplu golurile dintre notele naturale.</p>
<p>Valva 3 singură coboară cât 1-2 la un loc; în practică se preferă 1-2.</p>
<p class="note">La <strong>cornul dublu</strong>, o a patra valvă (la degetul mare) schimbă întregul instrument din Fa în Si♭. Rămânem deocamdată pe cornul în Fa.</p>`,
      demo(el) {
        const out = h('div.col', { style: { gap: '2px' }, 'aria-live': 'polite' });
        const show = (m) => {
          const w = written(m === 4 ? 3 : m, 6), s = semis(m), add = (tube(m) - 3.7) * 100;
          out.replaceChildren(h('div.corn-big', ro(w), h('small', letter(w))),
            h('span', s ? 'Sol coborât cu ' + s + (s === 1 ? ' semiton' : ' semitonuri') : 'Sol, armonica 6 a cornului deschis'),
            h('span.muted.small', 'Tub adăugat ≈ ' + Math.round(add) + ' cm · lungime totală ≈ ' + fmt(tube(m)) + ' m'));
        };
        const vs = valveSet({ onChange: (m) => { show(m); S.onLeave(leaveAll); [...live].forEach((v) => v.stop()); voice(natFreq(m, 6), { dur: 0.8 }); } });
        show(0);
        let stop = null;
        const btn = h('button.btn.primary', { type: 'button', onclick: () => {
          if (stop) { stop(); return; } btn.textContent = 'Oprește';
          stop = playSeq(MASKS.map((m) => ({ m: written(m, 6), d: 1, mask: m })), 72, { onNote: (i, nt) => { vs.set(nt.mask); show(nt.mask); }, onEnd: () => { stop = null; btn.textContent = 'Coboară cromatic: 0, 2, 1, 1-2, 2-3, 1-3, 1-2-3'; } });
        } }, 'Coboară cromatic: 0, 2, 1, 1-2, 2-3, 1-3, 1-2-3');
        el.append(stage(h('h3', 'Apasă valvele și ascultă'), h('p.muted.small', 'Buzele rămân pe aceeași treaptă (armonica 6, Sol). Numai valvele schimbă nota.'), h('div.row', { style: { gap: '20px' } }, vs.el, out), h('div.row', btn)));
      },
    },
    {
      id: 'cinci-note', title: 'Primele cinci note: Do, Re, Mi, Fa, Sol', level: 1, minutes: 10,
      html: `<p>Cu valva 1 și trei trepte de buze cânți deja cinci note (scrise):</p>
<table><tr><th>Notă</th><th>Valve</th><th>De unde vine</th></tr>
<tr><td>Do (C4)</td><td>0</td><td>armonica 4</td></tr>
<tr><td>Re (D4)</td><td>1</td><td>armonica 5 (Mi) coborâtă un ton</td></tr>
<tr><td>Mi (E4)</td><td>0</td><td>armonica 5</td></tr>
<tr><td>Fa (F4)</td><td>1</td><td>armonica 6 (Sol) coborâtă un ton</td></tr>
<tr><td>Sol (G4)</td><td>0</td><td>armonica 6</td></tr></table>
<p>Observă capcana: <strong>Re și Fa au aceeași digitație</strong>, la fel Do, Mi și Sol. Diferența o fac doar buzele și urechea. Cântă fiecare notă cu vocea, apoi pe corn.</p>
<ul><li>Note lungi, de 4 timpi, cu pauză între ele.</li><li>Apoi câte două legate: Do–Re, Re–Mi, Mi–Fa, Fa–Sol.</li><li>La urmă, toate cinci în sus și în jos.</li></ul>`,
      demo(el) {
        const st = stage(); seqPlayer(st, { title: 'Cinci note, în sus și în jos', notes: 'C4:2 D4:2 E4:2 F4:2 G4:4 | G4:2 F4:2 E4:2 D4:2 C4:4', bpm: 80 }); el.append(st);
        const st2 = stage(); seqPlayer(st2, { title: 'Exercițiu în pași', sub: 'Original, pentru această lecție.', notes: 'C4 D4 E4:2 | D4 E4 F4:2 | E4 F4 G4:2 | F4 E4 D4:2 | C4 E4 G4 E4 | C4:4', bpm: 84 }); el.append(st2);
      },
    },
    {
      id: 'limba', title: 'Atacul cu limba', level: 2, minutes: 8,
      html: `<p>Fiecare notă începe curat cu ajutorul limbii, care eliberează aerul – ca atunci când spui o silabă.</p>
<ul><li><strong>„Tu”</strong> (sau „to”): vârful limbii atinge scurt locul din spatele dinților de sus și se retrage. Atac clar.</li>
<li><strong>„Du”</strong>: aceeași mișcare, mai moale. Potrivită pentru cornul cantabil.</li>
<li>Aerul <strong>nu se oprește</strong> între note: limba doar îl întrerupe o clipă. Gândește un furtun cu apă pe care îl atingi cu degetul.</li>
<li>Nota se termină prin oprirea aerului, nu cu limba („tut” sună tăiat).</li></ul>
<p><strong>Staccato</strong> = note scurte, despărțite. <strong>Tenuto/legato de limbă</strong> = note pline, abia atinse cu „du”. Pe corn, atacul bate cu o clipă înainte ca sunetul să „înflorească”: nu forța începutul.</p>`,
      demo(el) {
        const st = stage(h('h3', 'Trei feluri de a articula aceeași notă'), h('p.muted.small', 'Sol (G4), patru pătrimi la 84 BPM.'));
        const nts = [0, 1, 2, 3].map(() => ({ m: 67, d: 1 })).concat([{ m: 67, d: 2 }]);
        const row = h('div.row');
        [['„Tu” – atac clar', { attack: 0.03 }], ['„Du” – atac moale, note pline', { attack: 0.09 }], ['Staccato – scurt', { attack: 0.03, staccato: true }], ['Fără limbă (o singură suflare)', { legato: true }]].forEach(([l, o]) => row.append(h('button.btn', { type: 'button', onclick: () => playSeq(nts, 84, o) }, l)));
        st.append(row); el.append(st);
        const st2 = stage(); seqPlayer(st2, { title: 'Exercițiu de limbă', sub: 'Original. Spune întâi ritmul pe „tu”: tu tu tu-tu tu.', notes: 'C4 C4 C4:.5 C4:.5 C4 | E4 E4 E4:.5 E4:.5 E4 | G4 G4 G4:.5 G4:.5 G4 | E4 E4 C4:2', bpm: 88, attack: 0.03 }); el.append(st2);
      },
    },
    {
      id: 'legato-buze', title: 'Legato de buze', level: 2, minutes: 10,
      html: `<p>La <strong>legato de buze</strong> treci de la o armonică la alta <em>fără să schimbi valvele și fără limbă</em>: doar aerul și buzele. Este exercițiul care construiește cu adevărat un cornist.</p>
<ul><li>În sus: aerul se accelerează, limba urcă în gură ca de la „o” la „i”, colțurile se întăresc puțin.</li>
<li>În jos: invers – „i” spre „o”, fără să lași sunetul să cadă.</li>
<li>Aerul curge neîntrerupt; nota de sus nu se „împinge” cu muștiucul în buze.</li></ul>
<p>Începe pe cornul deschis: Do–Mi–Sol–Mi–Do. Apoi același desen pe fiecare combinație: 2, 1, 1-2, 2-3… Fiecare sună cu un semiton mai jos.</p>
<p class="note">Zilnic, 5 minute. Lent și curat bate rapid și murdar.</p>`,
      demo(el) {
        let mask = 0, stop = null;
        const vs = valveSet({ readonly: true });
        const lab = h('span', { 'aria-live': 'polite' });
        const pat = h('div.corn-seq');
        const order = [4, 5, 6, 5, 4];
        const draw = (cur) => { lab.textContent = vtext(mask) + ' – armonicele 4, 5, 6'; pat.replaceChildren(...order.map((n, i) => h('span.corn-chip' + (i === cur ? '.cur' : ''), { style: { cursor: 'default' } }, ro(written(mask, n)), h('small', 'arm. ' + n)))); };
        const play = (wide) => {
          if (stop) stop();
          const ord = wide ? [4, 5, 6, 8, 6, 5, 4] : order;
          const nts = ord.map((n, i) => ({ m: written(mask, n), hz: natFreq(mask, n), d: i === ord.length - 1 ? 2 : 1 }));
          if (wide) pat.replaceChildren(...ord.map((n) => h('span.corn-chip', { style: { cursor: 'default' } }, ro(written(mask, n)), h('small', 'arm. ' + n))));
          else draw(-1);
          stop = playSeq(nts, 66, { legato: true, onNote: (i) => [...pat.children].forEach((c, j) => c.classList.toggle('cur', i === j)), onEnd: () => { stop = null; [...pat.children].forEach((c) => c.classList.remove('cur')); } });
        };
        const row = h('div.row');
        MASKS.slice(0, 5).forEach((m) => row.append(h('button.btn', { type: 'button', 'aria-pressed': String(m === 0), onclick: (e) => { mask = m; vs.set(m); [...row.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); play(false); } }, vlabel(m))));
        draw(-1);
        el.append(stage(h('h3', 'Aceleași valve, trei note'), h('p.muted.small', 'Alege o combinație de valve: auzi legato-ul pe armonicele ei.'), h('div.row', { style: { gap: '16px' } }, vs.el, lab), row, pat,
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => play(false) }, 'Ascultă din nou'), h('button.btn', { type: 'button', onclick: () => play(true) }, 'Varianta lungă, până la armonica 8'))));
      },
    },
    {
      id: 'gama', title: 'Gama Do major (scrisă)', level: 2, minutes: 10,
      html: `<p>Adaugi trei note deasupra lui Sol și ai o octavă întreagă:</p>
<table><tr><th>Notă</th><th>Do</th><th>Re</th><th>Mi</th><th>Fa</th><th>Sol</th><th>La</th><th>Si</th><th>Do</th></tr>
<tr><td>Valve</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td><td>1-2</td><td>2</td><td>0</td></tr></table>
<p><strong>La (A4) = 1-2</strong> și <strong>Si (B4) = 2</strong>: amândouă sunt armonica 8 (Do de sus) coborâtă cu trei, respectiv un semiton. Do de sus (C5) este din nou fără valve.</p>
<ul><li>Sub Do4 mergi la fel: <strong>Si3 = 2, La3 = 1-2, Sol3 = 0</strong> (armonica 4 coborâtă, apoi armonica 3).</li>
<li>Mai sus: Re5 = 1 (merge și deschis, ca armonica 9), Mi5 = 0.</li>
<li>Cu cât urci, cu atât ascultă mai atent: de la La în sus armonicele vecine sunt la un ton distanță.</li></ul>
<p>Fiindcă instrumentul transpune, gama aceasta <em>sună</em> Fa major.</p>`,
      demo(el) {
        const st = stage(); seqPlayer(st, { title: 'Do major, urcând și coborând', notes: 'C4 D4 E4 F4 | G4 A4 B4 C5:2 | C5 B4 A4 G4 | F4 E4 D4 C4:2', bpm: 80 }); el.append(st);
        const st2 = stage(); seqPlayer(st2, { title: 'Arpegiu și capetele gamei', sub: 'Include Sol, La, Si de sub Do și Re, Mi de sus.', notes: 'G3 A3 B3 C4:2 | C4 E4 G4 C5:2 | C5 D5 E5:2 | E5 D5 C5 G4 | E4 C4:2', bpm: 76 }); el.append(st2);
      },
    },
    {
      id: 'transpozitia', title: 'Transpoziția în Fa', level: 2, minutes: 8,
      html: `<p>Cornul în Fa este <strong>instrument transpozitor</strong>: când citești și digitezi Do, se aude <strong>Fa</strong>, cu o cvintă perfectă (7 semitonuri) mai jos. Numele vine tocmai de aici – „în Fa” = Do-ul scris sună Fa.</p>
<ul><li><strong>Scris → real</strong>: cobori o cvintă perfectă. Do → Fa, Re → Sol, Mi → La, Sol → Do.</li>
<li><strong>Real → scris</strong>: urci o cvintă perfectă. Vrei să sune La de la pian (acordaj)? Cânți Mi.</li>
<li><strong>Armura</strong>: știma de corn are cu un diez mai mult (sau un bemol mai puțin) decât piesa. Sună Fa major (un bemol) → scris Do major. Sună Do major → scris Sol major (Fa♯).</li></ul>
<p>De ce se scrie așa? Din tradiția cornului natural: cornistul citea mereu „în Do”, iar instrumentul (sau tonul de schimb) dădea tonalitatea. Avantajul tău: digitațiile rămân legate de notele scrise.</p>
<p class="note">Când cânți cu un pian sau cu un coleg la flaut, ei trebuie să cânte cu o cvintă mai jos decât scrie la tine – sau primești tu o știmă transpusă.</p>`,
      demo(el) {
        let w = 60;
        const out = h('div.col', { style: { gap: '4px' }, 'aria-live': 'polite' });
        const draw = () => out.replaceChildren(
          h('div.corn-big', ro(w), h('small', '→ ' + ro(w - TRANSP))),
          h('span', 'Scrii și digitezi ', h('b', full(w)), ' (' + vtext(usual(w)) + ') – se aude ', h('b', full(w - TRANSP)), '.'),
          h('span.muted.small', 'Invers: ca să sune ' + ro(w) + ', scrii ' + ro(w + TRANSP) + '.'));
        const row = h('div.row');
        [60, 62, 64, 65, 67, 69, 71, 72].forEach((m) => row.append(h('button.btn', { type: 'button', 'aria-pressed': String(m === w), onclick: (e) => { w = m; [...row.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); draw(); hear(w); } }, ro(m))));
        draw();
        const piano = (m) => A.tone(M.freq(m), { type: 'triangle', dur: 1.1, gain: 0.3, attack: 0.005, sustain: 0.25, decay: 0.5, release: 0.3 });
        el.append(stage(h('h3', 'Alege nota scrisă'), row, out,
          h('div.row',
            h('button.btn.primary', { type: 'button', onclick: () => hear(w) }, 'Cornul cântă nota scrisă'),
            h('button.btn', { type: 'button', onclick: () => piano(w) }, 'Pianul cântă aceeași notă scrisă'),
            h('button.btn', { type: 'button', onclick: () => { piano(w - TRANSP); later(() => hear(w), 1200); } }, 'Pianul cu o cvintă mai jos, apoi cornul')),
          h('p.muted.small', 'Ultimul buton arată că cele două se potrivesc abia când pianul coboară o cvintă.')));
      },
    },
    {
      id: 'mana-dreapta', title: 'Mâna dreaptă din pavilion', level: 2, minutes: 7,
      html: `<p>Cornul este singurul instrument de alamă la care o mână stă <strong>în pavilion</strong>. Nu e doar sprijin: mâna face parte din instrument.</p>
<ul><li><strong>Poziția normală</strong>: mâna căuș, cu dosul degetelor pe peretele îndepărtat. Rotunjește sunetul și stabilizează notele înalte.</li>
<li><strong>Culoare și intonație</strong>: închizi puțin palma → sunet mai întunecat și puțin mai jos; deschizi → mai luminos și puțin mai sus. Corniștii corectează astfel din mers.</li>
<li><strong>Sunete înfundate</strong> (<em>bouché</em>, <em>gestopft</em>, notate cu „+”): mâna astupă pavilionul aproape complet. Sunetul devine nazal și metalic, iar pe cornul în Fa nota urcă cu circa un semiton – de aceea se digitează cu un semiton mai jos.</li></ul>
<p>Istoric, înainte de valve (inventate în jurul anului 1815), corniștii obțineau notele dintre armonice numai cu mâna: aceasta e <em>tehnica de mână</em> a cornului natural, pentru care au scris Mozart și Beethoven.</p>
<p class="note">Deocamdată reține doar poziția normală și păstreaz-o mereu la fel. Sunetele înfundate se învață mai târziu, cu profesorul.</p>`,
      demo(el) {
        const st = stage(h('h3', 'Aceeași frază, trei poziții ale mâinii'), h('p.muted.small', 'Simulare aproximativă a culorii. La varianta înfundată auzi nota cu un semiton mai sus, exact cum se întâmplă pe cornul în Fa dacă nu compensezi din digitație.'));
        const nts = parse('G4 E4 C4 E4 G4:2');
        const row = h('div.row');
        [['Mâna scoasă (deschis, mai strident)', 'open'], ['Poziția normală', 'normal'], ['Înfundat (+)', 'stop']].forEach(([l, hd]) => row.append(h('button.btn' + (hd === 'normal' ? '.primary' : ''), { type: 'button', onclick: () => playSeq(nts, 80, { hand: hd, attack: 0.05 }) }, l)));
        st.append(row); el.append(st);
      },
    },
    {
      id: 'rutina', title: 'Note lungi și rutina zilnică', level: 2, minutes: 6,
      html: `<p>Buzele sunt un mușchi mic: progresul vine din <strong>puțin și des</strong>. Un început bun: 15–20 de minute pe zi, cu pauze.</p>
<ol><li><strong>Respirație și buzz</strong> – 2 minute.</li>
<li><strong>Note lungi</strong> – 4 minute: Do, Mi, Sol, câte 8 timpi, sunet drept. Ascultă începutul, mijlocul și sfârșitul.</li>
<li><strong>Legato de buze</strong> – 4 minute, pe 0, 2, 1, 1-2.</li>
<li><strong>Limbă</strong> – 3 minute: pătrimi și optimi pe o singură notă, apoi pe gamă.</li>
<li><strong>O piesă</strong> – restul timpului. La sfârșit, câteva note grave, moi, de relaxare.</li></ol>
<p>Regula de aur: <em>odihnește-te cât ai cântat</em>. Când sunetul se strică sau apeși muștiucul ca să iasă notele, te-ai oprit prea târziu.</p>
<p>După cântat, golește apa de condens (rotind cornul și scoțând pompițele) și șterge muștiucul.</p>`,
      demo(el) {
        const st = stage(); seqPlayer(st, { title: 'Model de note lungi', sub: '8 timpi de sunet, 4 de pauză. Tabul „Antrenament” are și un cronometru pentru note lungi.', notes: 'C4:8 R:4 E4:8 R:4 G4:8', bpm: 72, attack: 0.1 }); el.append(st);
      },
    },
    {
      id: 'vanatoare', title: 'Semnale de vânătoare pe armonice naturale', level: 3, minutes: 10,
      html: `<p>Strămoșul cornului este <strong>cornul de vânătoare</strong>: un tub încolăcit, fără valve, purtat pe umăr. Putea cânta numai armonicele naturale, așa că semnalele vânătorilor sunt construite din Do, Mi, Sol și treptele de deasupra – arpegii și repetiții în ritm săltat de 6/8.</p>
<p>Sunetul acesta a rămas în muzica de orchestră: ori de câte ori compozitorii vor să evoce pădurea sau vânătoarea, scriu pentru corni astfel de motive.</p>
<ul><li>Cântă semnalele <strong>fără nicio valvă</strong>. Toată munca e a buzelor și a aerului.</li>
<li>Ritmul tipic: pătrime + optime („lung–scurt”), ca un galop.</li>
<li>Atac clar cu „tu”, sunet deschis și vesel, cu pavilionul liber.</li>
<li>În al doilea semnal urci la Do–Re–Mi de sus (armonicele 8, 9, 10), unde treptele sunt la un ton una de alta: aici se vede precizia.</li></ul>
<p class="note">Armonicele naturale nu se potrivesc perfect cu pianul: armonica 5 (Mi) e puțin mai joasă, iar 7 și 11 sunt de-a dreptul false. În demonstrații auzi acordajul natural al tubului.</p>`,
      demo(el) {
        const s1 = stage(); seqPlayer(s1, { title: 'Semnal: „Adunarea”', sub: 'Compoziție originală în stil de semnal. Armonicele 3–6.', notes: SEMNAL1, bpm: 120, open: true, attack: 0.03 }); el.append(s1);
        const s2 = stage(); seqPlayer(s2, { title: 'Semnal: „Plecarea la drum”', sub: 'Compoziție originală. Armonicele 4–10.', notes: SEMNAL2, bpm: 126, open: true, attack: 0.03 }); el.append(s2);
      },
    },
    {
      id: 'piesa', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 12,
      html: `<p>Tema din finalul Simfoniei a IX-a de <strong>Ludwig van Beethoven</strong> (1824, domeniu public) încape în cele cinci note pe care le știi: Do, Re, Mi, Fa, Sol. O scriem în Do major; pe cornul în Fa va suna în Fa major.</p>
<ol><li><strong>Cântă melodia cu vocea</strong>, pe nume de note.</li>
<li>Digitează „în gol” pe valve, spunând notele: 0 0 1 0 | 0 1 0 1 | 0 0 1 0 | 0 1 1.</li>
<li>Cântă pe rând câte o frază de patru măsuri, rar (60–70 BPM).</li>
<li>Respiră după măsura a 4-a și la sfârșit; nu rupe fraza la mijloc.</li>
<li>Leagă cele două fraze și crește tempo-ul treptat spre 100 BPM.</li></ol>
<p>Atenție la <strong>pătrimea cu punct + optime</strong> din măsurile 4 și 8 („Mi–i Re Re–e”), și la schimbările 0 ↔ 1, care trebuie să cadă exact odată cu limba.</p>
<p class="note">În tabul „Piese” găsești și „Frère Jacques” și două semnale de vânătoare.</p>`,
      demo(el) { const st = stage(); seqPlayer(st, { title: 'Odă bucuriei – note scrise pentru corn în Fa', notes: ODA, bpm: 88 }); el.append(st); },
    },
  ];

  S.register({
    id: ID, name: 'Corn', family: 'Suflători',
    tagline: 'Cornul în Fa: trei valve rotative, mâna în pavilion și arta de a nimeri armonica potrivită.',
    intro: 'Corn francez în Fa, instrument transpozitor: sună cu o cvintă mai jos decât e scris. Înveți buzz-ul, armonicele, valvele mâinii stângi și primele melodii.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'digitatii', label: 'Digitații', render: renderRef },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderPieces },
    ],
  });
})();
