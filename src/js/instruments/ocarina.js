/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modul OCARINĂ (transversală, 12 găuri, alto în Do: La4–Fa6). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Găuri: mâna stângă (deget mic, inelar, mijlociu, arătător), mâna dreaptă (arătător … deget mic),
  // degete mari dedesubt, două sub-găuri.
  const HOLES = {
    LP: { x: 40, y: 84, r: 9, n: 'degetul mic stâng' },
    LR: { x: 74, y: 58, r: 11, n: 'inelarul stâng' },
    LM: { x: 110, y: 48, r: 11, n: 'mijlociul stâng' },
    LI: { x: 146, y: 50, r: 11, n: 'arătătorul stâng' },
    RI: { x: 196, y: 56, r: 11, n: 'arătătorul drept' },
    RM: { x: 232, y: 60, r: 11, n: 'mijlociul drept' },
    RR: { x: 268, y: 68, r: 10, n: 'inelarul drept' },
    RP: { x: 302, y: 82, r: 8.5, n: 'degetul mic drept' },
    LT: { x: 90, y: 98, r: 12, n: 'degetul mare stâng (dedesubt)', under: 1 },
    RT: { x: 224, y: 102, r: 12, n: 'degetul mare drept (dedesubt)', under: 1 },
    SL: { x: 128, y: 76, r: 5, n: 'sub-gaura stângă', sub: 1 },
    SR: { x: 251, y: 88, r: 5, n: 'sub-gaura dreaptă', sub: 1 },
  };
  const IDS = Object.keys(HOLES);
  const SHORT = { LI: 'Arătător stâng', LM: 'Mijlociu stâng', LR: 'Inelar stâng', LP: 'Deget mic stâng', LT: 'Deget mare stâng', RI: 'Arătător drept', RM: 'Mijlociu drept', RR: 'Inelar drept', RP: 'Deget mic drept', RT: 'Deget mare drept', SL: 'Sub-gaura stângă', SR: 'Sub-gaura dreaptă' };
  // Ordinea în care se DESCHID găurile, pornind de la La4 (totul acoperit).
  const ORDER = ['SL', 'SR', 'RP', 'RR', 'RM', 'RI', 'LR', 'LM', 'LI', 'LT', 'RT', 'LP'];
  const SEQ = [69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 89]; // La4 … Fa6
  const keyOf = (open) => IDS.filter((id) => open.has(id)).join(',');
  const FING = SEQ.map((m, i) => ({ m, open: ORDER.slice(0, i) }));
  // Digitații încrucișate uzuale
  FING.push({ m: 78, open: ['SL', 'SR', 'RP', 'RR', 'RI'], cross: 'ca Sol5, dar cu mijlociul drept coborât' });
  FING.push({ m: 82, open: ['SL', 'SR', 'RP', 'RR', 'RM', 'RI', 'LM'], cross: 'ca Si5, dar cu inelarul stâng coborât', flat: 1 });
  FING.sort((a, b) => a.m - b.m);
  const BYM = {}, BYKEY = {};
  FING.forEach((f) => { BYM[f.m] = f; BYKEY[keyOf(new Set(f.open))] = f; });
  const NAT = SEQ.slice();

  const ro = (m) => (m === 82 ? 'Si♭' : M.ro(m));
  const oct = (m) => Math.floor(m / 12) - 1;
  const nm = (m) => ro(m) + oct(m);
  const intl = (m) => (m === 82 ? 'B♭5' : M.name(m).replace('#', '♯'));
  const full = (m) => nm(m) + ' (' + intl(m) + ')';

  // Model Helmholtz simplificat: f² crește cu suprafața deschisă. „Suprafața” fiecărei găuri e dedusă din gama standard.
  const f2 = (m) => Math.pow(M.freq(m), 2);
  const AREA = {};
  ORDER.forEach((id, i) => { AREA[id] = f2(SEQ[i + 1]) - f2(SEQ[i]); });
  function estMidi(open) {
    let s = f2(69); open.forEach((id) => { s += AREA[id]; });
    return 69 + 12 * Math.log2(Math.sqrt(s) / 440);
  }
  const hz = (mf) => 440 * Math.pow(2, (mf - 69) / 12);
  // Suflul ideal (0–100) crește treptat spre acut; abaterea: ~1,8 cenți pe unitate de suflu.
  const ideal = (mf) => 22 + (mf - 69) * 2.8;
  const CPU = 1.8;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const gainOf = (b) => 0.07 + clamp(b, 0, 100) / 100 * 0.2;
  const sgn = (c) => (c > 0 ? '+' : c < 0 ? '−' : '±') + Math.abs(Math.round(c));

  /* ================= sunet ================= */
  let wave = null, nbuf = null;
  const voices = new Set();
  function stopAll() { [...voices].forEach((v) => v.stop()); }
  // Timbru aproape sinusoidal + puțin suflu; atac moale. dur: null = ține până la stop().
  function voice(f, o = {}) {
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime);
    if (!wave) { const im = new Float32Array([0, 1, 0.045, 0.02, 0.006]); wave = c.createPeriodicWave(new Float32Array(5), im); }
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const osc = c.createOscillator(), g = c.createGain(), ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
    const peak = o.gain == null ? 0.2 : o.gain, att = o.attack == null ? 0.045 : o.attack;
    osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(f * (o.tongue ? 0.994 : 0.988), t); osc.frequency.setTargetAtTime(f, t, att / 2);
    ns.buffer = nbuf; ns.loop = true; bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, f * 2.2); bp.Q.value = 0.8; ng.gain.value = o.air == null ? 0.09 : o.air;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att);
    osc.connect(g); ns.connect(bp); bp.connect(ng); ng.connect(g); g.connect(A.out);
    osc.start(t); ns.start(t, Math.random() * 0.5);
    if (o.tongue) A.noise({ when: t, dur: 0.035, gain: 0.035, filter: 'bandpass', freq: Math.min(8000, f * 2.5), q: 1 });
    let dead = false;
    const kill = (at) => { try { osc.stop(at); ns.stop(at); } catch (e) {} };
    const v = {
      stop(at) {
        if (dead) return; dead = true; voices.delete(v);
        const now = c.currentTime;
        if (now < t) { g.gain.cancelScheduledValues(0); g.gain.setValueAtTime(0, now); kill(now + 0.01); return; }
        const s = Math.max(at || now, now);
        g.gain.cancelScheduledValues(s); g.gain.setTargetAtTime(0, s, 0.028); kill(s + 0.25);
      },
      setFreq(x, glide) { osc.frequency.cancelScheduledValues(c.currentTime); osc.frequency.setTargetAtTime(x, c.currentTime, glide || 0.012); bp.frequency.setTargetAtTime(Math.min(9000, x * 2.2), c.currentTime, 0.02); },
      setGain(x) { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(x, c.currentTime, 0.03); },
    };
    voices.add(v);
    const dur = o.dur === undefined ? 0.6 : o.dur;
    if (dur != null) { g.gain.setTargetAtTime(0, t + dur, 0.028); kill(t + dur + 0.25); setTimeout(() => voices.delete(v), (t - c.currentTime + dur + 0.4) * 1000); }
    S.onLeave(stopAll);
    return v;
  }
  const playNote = (m, o = {}) => voice(M.freq(m), Object.assign({ tongue: true, gain: gainOf(ideal(m)) }, o));

  // Redă o secvență [{m (sau null = pauză), d (bătăi)}]. Returnează funcția de oprire.
  function playSeq(notes, bpm, onNote, onEnd) {
    const spb = 60 / bpm, t0 = A.now() + 0.1, vs = [], tm = [];
    let t = 0, done = false;
    notes.forEach((n, i) => {
      if (n.m != null) vs.push(playNote(n.m, { when: t0 + t * spb, dur: Math.max(0.08, n.d * spb - 0.05) }));
      tm.push(setTimeout(() => { if (!done && onNote) onNote(i); }, (t * spb + 0.1) * 1000));
      t += n.d;
    });
    const fin = () => { if (done) return; done = true; tm.forEach(clearTimeout); vs.forEach((v) => v.stop()); if (onEnd) onEnd(); };
    tm.push(setTimeout(fin, (t * spb + 0.2) * 1000));
    S.onLeave(fin);
    return fin;
  }

  /* ================= stil ================= */
  function css() {
    if (document.getElementById('ocarina-css')) return;
    const st = document.createElement('style'); st.id = 'ocarina-css';
    st.textContent = `
.ocarina-dia{width:100%;max-width:520px;margin:0 auto;user-select:none;-webkit-user-select:none}
.ocarina-dia.sm{max-width:200px}
.ocarina-dia.md{max-width:360px}
.ocarina-dia svg{display:block;width:100%;height:auto;overflow:visible}
.ocarina-body{fill:var(--brass-soft);stroke:var(--ink);stroke-width:2;stroke-linejoin:round}
.ocarina-slot{stroke:var(--ink);stroke-width:2;stroke-linecap:round;opacity:.55}
.ocarina-hole{fill:var(--surface);stroke:var(--ink);stroke-width:1.7}
.ocarina-hole.on{fill:var(--ink)}
.ocarina-hole.under{stroke-dasharray:3.2 2.6}
.ocarina-hole.hl{stroke:var(--spruce);stroke-width:4}
.ocarina-hit{fill:transparent;cursor:pointer;touch-action:manipulation}
.ocarina-hit:focus-visible{outline:none;stroke:var(--brass);stroke-width:2}
.ocarina-lbl{fill:var(--muted);font:700 9.5px var(--font-body);letter-spacing:.08em;text-anchor:middle}
.ocarina-sup{fill:var(--spruce);stroke:none}
.ocarina-sup.under{fill:none;stroke:var(--spruce);stroke-width:2}
.stage .ocarina-body{fill:#27505f;stroke:#d9e2dd}
.stage .ocarina-slot{stroke:#d9e2dd}
.stage .ocarina-hole{fill:#0a100f;stroke:#d9e2dd}
.stage .ocarina-hole.on{fill:#e0a443}
.stage .ocarina-hole.hl{stroke:#fff}
.stage .ocarina-hit:focus-visible{stroke:#fff}
.stage .ocarina-lbl{fill:#9db0aa}
.stage .ocarina-sup{fill:#7fd6bd}
.stage .ocarina-sup.under{fill:none;stroke:#7fd6bd}
.ocarina-now{font:800 clamp(1.7rem,6vw,2.5rem)/1 var(--font-display);font-variant-numeric:tabular-nums}
.ocarina-head{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;justify-content:space-between}
.ocarina-keys{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px}
.ocarina-keys .btn{padding:6px 2px;min-height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.ocarina-keys .btn small{font-size:.68rem;opacity:.65;font-weight:600}
.ocarina-meter{position:relative;height:30px;border-radius:8px;border:1px solid var(--line);background:linear-gradient(90deg,transparent 0 41.6%,var(--brass-soft) 41.6% 58.4%,transparent 58.4%);min-width:0}
.ocarina-meter::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:currentColor;opacity:.5}
.ocarina-meter i{position:absolute;top:3px;bottom:3px;width:6px;margin-left:-3px;border-radius:3px;background:var(--brass);left:50%;transition:left .08s linear}
.ocarina-meter.ok i{background:var(--good)}
.ocarina-meter.off i{opacity:.25}
.ocarina-meter.hide i{display:none}
.stage .ocarina-meter{border-color:var(--stage-line);background:linear-gradient(90deg,transparent 0 41.6%,#3a2e17 41.6% 58.4%,transparent 58.4%)}
.stage .ocarina-meter i{background:#e0a443}
.stage .ocarina-meter.ok i{background:#7fd6bd}
.ocarina-scale{display:flex;justify-content:space-between;font-size:.74rem;opacity:.75}
.ocarina-breath{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
.ocarina-breath input[type=range]{width:100%;min-height:40px;margin:0}
.ocarina-check{display:inline-flex;gap:8px;align-items:center;min-height:40px;font-weight:600;font-size:.9rem;cursor:pointer}
.ocarina-check input{width:18px;height:18px;accent-color:var(--brass)}
.ocarina-air{height:6px;border-radius:3px;background:var(--line);overflow:hidden}
.ocarina-air i{display:block;height:100%;background:var(--brass)}
.stage .ocarina-air{background:#2a3a36}
.stage .ocarina-air i{background:#e0a443}
.ocarina-fgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:12px}
.ocarina-fcard{padding:12px;gap:6px}
.ocarina-fcard h3{display:flex;justify-content:space-between;align-items:baseline;gap:6px}
.ocarina-fcard h3 span{font:600 .8rem var(--font-body);color:var(--muted)}
.ocarina-table{border-collapse:collapse;font-size:.9rem;width:100%;min-width:520px}
.ocarina-table th,.ocarina-table td{border-bottom:1px solid var(--line);padding:7px 10px 7px 0;text-align:left;vertical-align:top}
.ocarina-strip{display:flex;flex-wrap:wrap;gap:5px}
.ocarina-strip button{border:1px solid var(--stage-line);background:transparent;color:var(--stage-ink);border-radius:7px;min-width:40px;min-height:40px;padding:2px 6px;font-weight:700;font-size:.88rem;cursor:pointer;line-height:1.1}
.ocarina-strip button.long{min-width:58px}
.ocarina-strip button.bar{margin-left:10px}
.ocarina-strip button[aria-current="true"]{background:#e0a443;border-color:#e0a443;color:#14201e}
.ocarina-strip button.past{opacity:.55}
.ocarina-duo{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;align-items:center}
.ocarina-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ocarina-opts .btn{min-height:48px}
.ocarina-opts .btn.ok{border-color:#7fd6bd;background:#173a33}
.ocarina-opts .btn.no{border-color:#ff8f7a;background:#3d1c17}
.ocarina-score{display:flex;gap:18px;flex-wrap:wrap;font-variant-numeric:tabular-nums}
.ocarina-score b{font:800 1.3rem var(--font-display)}
.ocarina-curve{width:100%;max-width:520px;display:block;margin:0 auto}
.ocarina-curve .ax{stroke:var(--stage-line);stroke-width:1}
.ocarina-curve .ln{fill:none;stroke:#e0a443;stroke-width:2}
.ocarina-curve .pt{fill:#0a100f;stroke:#e0a443;stroke-width:1.5}
.ocarina-curve .me{fill:#7fd6bd}
.ocarina-curve text{fill:#9db0aa;font:600 9px var(--font-body);text-anchor:middle}
.ocarina-msg{min-height:1.5em;font-weight:600}
.stage .ocarina-good{color:#7fd6bd}.stage .ocarina-bad{color:#ff9d8a}
@media (max-width:640px){.ocarina-duo{grid-template-columns:minmax(0,1fr)}.ocarina-keys{grid-template-columns:repeat(auto-fill,minmax(52px,1fr))}}
`;
    document.head.append(st);
  }

  /* ================= diagrama SVG ================= */
  const BODY = 'M14 84 C14 40 70 18 140 22 C215 26 300 44 326 70 C340 86 322 108 286 116 C250 124 210 128 178 128 L171 164 C169 177 121 177 119 164 L112 128 C60 126 14 118 14 84 Z';
  const SUPPORT = [
    { x: 322, y: 90, from: 86, t: 'degetul mic drept, sprijinit pe coadă' },
    { x: 163, y: 34, from: 86, t: 'arătătorul stâng, sprijinit lângă gaura lui' },
    { x: 252, y: 110, from: 88, under: 1, t: 'degetul mare drept, rostogolit lângă gaură' },
  ];
  // diagram(openSet, {size:'sm'|'md'|'', labels, onToggle(id), support: midi})
  function diagram(open, o = {}) {
    let s = '<svg viewBox="0 0 344 184" role="img" aria-label="' + (o.onToggle ? 'Ocarină cu găuri acoperibile' : 'Diagramă de digitație') + '">';
    s += '<path class="ocarina-body" d="' + BODY + '"/><line class="ocarina-slot" x1="134" y1="166" x2="156" y2="166"/>';
    if (o.labels) s += '<text class="ocarina-lbl" x="88" y="12">MÂNA STÂNGĂ</text><text class="ocarina-lbl" x="262" y="30">MÂNA DREAPTĂ</text><text class="ocarina-lbl" x="145" y="152">MUȘTIUC</text>';
    IDS.forEach((id) => { const H = HOLES[id]; s += '<circle class="ocarina-hole' + (H.under ? ' under' : '') + '" data-h="' + id + '" cx="' + H.x + '" cy="' + H.y + '" r="' + H.r + '"/>'; });
    s += '<g class="ocarina-sups"></g>';
    if (o.onToggle) IDS.forEach((id) => { const H = HOLES[id]; s += '<circle class="ocarina-hit" tabindex="0" role="button" data-h="' + id + '" cx="' + H.x + '" cy="' + H.y + '" r="' + (H.sub ? 12.5 : 18.5) + '"><title>' + H.n + '</title></circle>'; });
    s += '</svg>';
    const el = h('div.ocarina-dia' + (o.size ? '.' + o.size : ''), { html: s });
    const circ = {}; el.querySelectorAll('.ocarina-hole').forEach((c) => { circ[c.dataset.h] = c; });
    const sups = el.querySelector('.ocarina-sups');
    el.update = (op, hl, support) => {
      IDS.forEach((id) => { circ[id].classList.toggle('on', !op.has(id)); circ[id].classList.toggle('hl', !!(hl && hl.includes(id))); });
      sups.innerHTML = support ? SUPPORT.filter((p) => support >= p.from).map((p) => '<path class="ocarina-sup' + (p.under ? ' under' : '') + '" d="M' + p.x + ' ' + (p.y - 6) + 'l6 6l-6 6l-6-6z"><title>Sprijin: ' + p.t + '</title></path>').join('') : '';
      if (o.onToggle) el.querySelectorAll('.ocarina-hit').forEach((c) => c.setAttribute('aria-label', HOLES[c.dataset.h].n + (op.has(c.dataset.h) ? ' – deschisă' : ' – acoperită')));
    };
    if (o.onToggle) {
      el.querySelectorAll('.ocarina-hit').forEach((c) => {
        c.addEventListener('pointerdown', (e) => { e.preventDefault(); o.onToggle(c.dataset.h); });
        c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); o.onToggle(c.dataset.h); } });
      });
    }
    el.update(open, null, o.support);
    return el;
  }
  const setOf = (m) => new Set(BYM[m].open);
  const diff = (a, b) => IDS.filter((id) => a.has(id) !== b.has(id));
  const legend = (stage) => h('p.muted.small', stage
    ? 'Cerc plin = gaură acoperită, cerc gol = deschisă. Contur întrerupt = găurile degetelor mari, aflate dedesubt. Cercurile mici sunt sub-găurile.'
    : 'Cerc plin = acoperit, gol = deschis; contur întrerupt = degetele mari (dedesubt); cercurile mici = sub-găurile.');

  function meter() {
    const needle = h('i'), bar = h('div.ocarina-meter', { role: 'img' }, needle);
    const el = h('div.col', { style: { gap: '3px' } }, bar, h('div.ocarina-scale', h('span', '−50 cenți (jos)'), h('span', 'acordat'), h('span', '+50 cenți (sus)')));
    el.set = (c, silent, hidden) => {
      needle.style.left = (50 + clamp(c, -60, 60) / 60 * 50) + '%';
      bar.classList.toggle('ok', Math.abs(c) <= 5 && !silent); bar.classList.toggle('off', !!silent); bar.classList.toggle('hide', !!hidden);
      bar.setAttribute('aria-label', hidden ? 'Ac ascuns' : 'Abatere: ' + sgn(c) + ' cenți');
    };
    return el;
  }
  const airBar = (m) => h('div.ocarina-air', { title: 'Suflu necesar', role: 'img', 'aria-label': 'Suflu necesar: ' + Math.round(ideal(m)) + ' din 100' }, h('i', { style: { width: ideal(m) + '%' } }));

  // Buton „ține apăsat”: down()/up() la pointer; la tastatură (Enter/Space) apelează tap().
  function holdBtn(cls, kids, down, up, tap) {
    const b = h('button.' + cls, { type: 'button' }, kids);
    let on = false;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); on = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} down(); });
    const end = () => { if (on) { on = false; up(); } };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
    b.addEventListener('click', (e) => { if (e.detail === 0) tap(); });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    return b;
  }

  /* ================= ocarina cântabilă ================= */
  const KEYMAP = { KeyZ: 69, KeyX: 71, KeyA: 72, KeyS: 74, KeyD: 76, KeyF: 77, KeyG: 79, KeyH: 81, KeyJ: 83, KeyK: 84, KeyL: 86, Semicolon: 88, Quote: 89, KeyR: 78, KeyU: 82 };
  const KEYLBL = { 69: 'Z', 71: 'X', 72: 'A', 74: 'S', 76: 'D', 77: 'F', 79: 'G', 81: 'H', 83: 'J', 84: 'K', 86: 'L', 88: ';', 89: "'", 78: 'R', 82: 'U' };
  function player(root, o = {}) {
    css();
    const notes = o.notes || FING.map((f) => f.m);
    let open = setOf(o.start || 72), auto = true, breath = Math.round(ideal(o.start || 72)), live = null, cont = false, heldKey = null;
    const now = h('div.ocarina-now'), sub = h('div.muted.small'), mt = meter(), cents = h('span.num.small');
    const dia = diagram(open, { labels: true, onToggle: (id) => { open.has(id) ? open.delete(id) : open.add(id); const st = refresh(); if (!live && !st.silent) voice(st.f, { dur: 0.45, gain: gainOf(breath) }); } });
    const range = h('input', { type: 'range', min: 0, max: 100, step: 1, value: breath, 'aria-label': 'Suflu', oninput: () => { breath = +range.value; if (auto) { auto = false; chk.checked = false; } refresh(); } });
    const chk = h('input', { type: 'checkbox', checked: true, onchange: () => { auto = chk.checked; refresh(); } });
    const btns = {};
    function state() {
      const std = BYKEY[keyOf(open)], mf = std ? std.m : estMidi(open);
      if (auto) { breath = Math.round(ideal(mf)); range.value = breath; }
      const c = auto ? 0 : clamp((breath - ideal(mf)) * CPU, -90, 90), silent = breath < 6;
      return { std, mf, c, silent, f: hz(mf) * Math.pow(2, c / 1200) };
    }
    function refresh() {
      const st = state();
      if (st.std) { now.textContent = full(st.std.m); sub.textContent = st.std.cross ? 'Digitație încrucișată: ' + st.std.cross + '.' : 'Digitație standard.'; }
      else { const n = Math.round(st.mf), dv = (st.mf - n) * 100; now.textContent = '≈ ' + nm(n); sub.textContent = 'Digitație nestandard: după suprafața deschisă iese cam ' + nm(n) + ' ' + sgn(dv) + ' cenți (estimare).'; }
      cents.textContent = st.silent ? 'Prea puțin aer: se aude doar un fâșâit.' : 'Suflu ' + breath + ' din 100 · abatere ' + sgn(st.c) + ' cenți';
      mt.set(st.c, st.silent); dia.update(open);
      notes.forEach((m) => btns[m] && btns[m].setAttribute('aria-pressed', !!(st.std && st.std.m === m)));
      if (live) { live.setFreq(st.f); live.setGain(st.silent ? 0.0001 : gainOf(breath)); }
      return st;
    }
    const startLive = () => { const st = refresh(); if (!live) { live = voice(st.f, { dur: null, tongue: true, gain: st.silent ? 0.0001 : gainOf(breath) }); S.onLeave(cleanup); } };
    const stopLive = () => { if (live) { live.stop(); live = null; } };
    const release = () => { if (!cont) stopLive(); };
    const press = (m) => { open = setOf(m); if (live) { live.stop(); live = null; } startLive(); };
    const tap = (m) => { open = setOf(m); const st = refresh(); if (!live) voice(st.f, { dur: 0.6, tongue: true, gain: gainOf(breath) }); };
    const keys = h('div.ocarina-keys');
    notes.forEach((m) => { btns[m] = holdBtn('btn', [h('span', nm(m)), o.keys ? h('small', KEYLBL[m]) : h('small', intl(m))], () => press(m), release, () => tap(m)); btns[m].setAttribute('aria-label', full(m)); keys.append(btns[m]); });
    const blow = holdBtn('btn.primary', 'Suflă (ține apăsat)', startLive, release, () => { const st = refresh(); if (!live) voice(st.f, { dur: 0.8, tongue: true, gain: gainOf(breath) }); });
    const contBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { cont = !cont; contBtn.setAttribute('aria-pressed', cont); cont ? startLive() : stopLive(); } }, 'Suflu continuu');
    function kd(e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target, tag = tg && tg.tagName;
      if (e.code === 'Space') { if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT' || tag === 'A' || (tg.classList && tg.classList.contains('ocarina-hit'))) return; e.preventDefault(); heldKey = 'Space'; startLive(); return; }
      const m = KEYMAP[e.code]; if (m == null || !btns[m] || tag === 'SELECT') return;
      heldKey = e.code; press(m);
    }
    function ku(e) { if (e.code === heldKey) { heldKey = null; release(); } }
    function cleanup() { stopLive(); cont = false; document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); }
    if (o.keys) { document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); }
    S.onLeave(cleanup);
    root.append(h('div.stage',
      h('div.ocarina-head', h('div.col', { style: { gap: '4px' } }, now, sub), h('div.row', blow, contBtn, h('button.btn', { type: 'button', onclick: () => { open = new Set(); auto = chk.checked; refresh(); } }, 'Acoperă tot'))),
      dia, legend(true),
      h('div.ocarina-breath', h('div.row', { style: { justifyContent: 'space-between' } }, h('strong', 'Suflu'), h('label.ocarina-check', chk, 'automat, potrivit notei')), range, mt, cents),
      keys,
      o.keys ? h('p.muted.small', 'Atinge găurile ca să le acoperi sau să le deschizi; butoanele de note așază digitația și sună cât ții apăsat. Tastatură: ', h('kbd', 'Z'), ' ', h('kbd', 'X'), ' = La4, Si4; ', h('kbd', 'A'), '…', h('kbd', "'"), ' = Do5…Fa6; ', h('kbd', 'R'), ' = Fa♯5, ', h('kbd', 'U'), ' = Si♭5; ', h('kbd', 'Spațiu'), ' = suflă.') : null));
    refresh();
  }

  /* ================= explorator de note (lecții) ================= */
  function explorer(root, midis, o = {}) {
    css();
    let cur = o.start || midis[0], prev = null, stopSeq = null;
    const dia = diagram(setOf(cur), { size: 'md', labels: true });
    const now = h('div.ocarina-now'), info = h('div.muted.small'), air = h('div', { style: { maxWidth: '220px' } });
    const btns = {}, keys = h('div.ocarina-keys');
    function show(m, sound) {
      const hl = prev != null && prev !== m ? diff(setOf(prev), setOf(m)) : null;
      cur = m; dia.update(setOf(m), hl, o.support ? m : 0);
      now.textContent = full(m);
      info.textContent = (o.text && o.text[m]) || (BYM[m].cross ? 'Digitație încrucișată: ' + BYM[m].cross + '.' : hl && hl.length ? 'Se schimbă: ' + hl.map((id) => HOLES[id].n).join(', ') + '.' : 'Apasă o notă ca să vezi ce deget se mișcă.');
      air.replaceChildren(h('span.small.muted', 'Suflu necesar'), airBar(m));
      midis.forEach((x) => btns[x].setAttribute('aria-pressed', x === m));
      prev = m; if (sound) playNote(m, { dur: 0.7 });
    }
    midis.forEach((m) => { btns[m] = h('button.btn', { type: 'button', onclick: () => { if (stopSeq) stopSeq(); show(m, true); } }, h('span', nm(m)), h('small', intl(m))); keys.append(btns[m]); });
    const seq = o.seq || midis.concat(midis.slice(0, -1).reverse());
    const pb = h('button.btn.primary', { type: 'button', onclick: () => {
      if (stopSeq) { stopSeq(); return; }
      pb.textContent = 'Oprește';
      stopSeq = playSeq(seq.map((m) => ({ m, d: 1 })), o.bpm || 84, (i) => show(seq[i], false), () => { stopSeq = null; pb.textContent = o.seqLabel || 'Redă pe rând'; });
    } }, o.seqLabel || 'Redă pe rând');
    root.append(h('div.stage', h('div.ocarina-duo', dia, h('div.col', now, info, air, h('div.row', pb))), keys, o.support ? h('p.muted.small', 'Romburile verzi arată punctele de sprijin; cel cu contur este dedesubt.') : legend(true)));
    show(cur, false);
  }

  /* ================= piese ================= */
  const parse = (s) => s.trim().split(/\s+/).map((tk) => { const bar = tk[0] === '|'; if (bar) tk = tk.slice(1); const p = tk.split(':'); return { m: p[0] === 'r' ? null : M.midi(p[0]), d: p[1] ? parseFloat(p[1]) : 1, bar }; });
  const SONGS = [
    { id: 'oda', title: 'Odă bucuriei', by: 'Ludwig van Beethoven, tema din Simfonia a IX-a (1824)', bpm: 100, range: 'Do5–Sol5, numai mâna dreaptă se mișcă',
      notes: parse('E5 E5 F5 G5 |G5 F5 E5 D5 |C5 C5 D5 E5 |E5:1.5 D5:.5 D5:2 |E5 E5 F5 G5 |G5 F5 E5 D5 |C5 C5 D5 E5 |D5:1.5 C5:.5 C5:2') },
    { id: 'frate', title: 'Frate Ioane (Frère Jacques)', by: 'canon tradițional francez, în Sol major', bpm: 104, range: 'Re5–Mi6, cu degetele mari la Re6 și Mi6',
      notes: parse('G5 A5 B5 G5 |G5 A5 B5 G5 |B5 C6 D6:2 |B5 C6 D6:2 |D6:.5 E6:.5 D6:.5 C6:.5 B5 G5 |D6:.5 E6:.5 D6:.5 C6:.5 B5 G5 |G5 D5 G5:2 |G5 D5 G5:2') },
    { id: 'grace', title: 'Amazing Grace', by: 'melodie tradițională („New Britain”, 1829), în Fa major, măsura de 3/4', bpm: 92, range: 'Do5–Do6, fără Si♭',
      notes: parse('C5 |F5:2 A5:.5 F5:.5 |A5:2 G5 |F5:2 D5 |C5:2 C5 |F5:2 A5:.5 F5:.5 |A5:2 G5 |C6:3 |C6:2 A5 |C6:1.5 A5:.5 C6:.5 A5:.5 |F5:2 C5 |D5:1.5 F5:.5 F5:.5 D5:.5 |C5:2 C5 |F5:2 A5:.5 F5:.5 |A5:2 G5 |F5:3') },
  ];
  function songPlayer(root, song) {
    css();
    const N = song.notes;
    let idx = 0, stop = null, bpm = S.store.get('ocarina.bpm.' + song.id, song.bpm);
    const dia = diagram(setOf(N[0].m), { size: 'md', labels: true });
    const now = h('div.ocarina-now'), info = h('div.muted.small'), air = h('div', { style: { maxWidth: '220px' } });
    const strip = h('div.ocarina-strip');
    const chips = N.map((n, i) => h('button' + (n.d >= 2 ? '.long' : '') + (n.bar && i ? '.bar' : ''), { type: 'button', 'aria-label': (n.m == null ? 'pauză' : nm(n.m)) + ', nota ' + (i + 1), onclick: () => { halt(); go(i, true); } }, n.m == null ? '·' : ro(n.m)));
    strip.append(...chips);
    function go(i, sound) {
      idx = clamp(i, 0, N.length - 1); const n = N[idx];
      chips.forEach((c, k) => { c.setAttribute('aria-current', k === idx); c.classList.toggle('past', k < idx); });
      if (n.m != null) {
        let p = idx - 1; while (p >= 0 && N[p].m == null) p--;
        const hl = p >= 0 && N[p].m !== n.m ? diff(setOf(N[p].m), setOf(n.m)) : null;
        dia.update(setOf(n.m), hl, n.m);
        now.textContent = full(n.m);
        info.textContent = 'Nota ' + (idx + 1) + ' din ' + N.length + ' · ' + (n.d === 1 ? 'o bătaie' : String(n.d).replace('.', ',') + ' bătăi') + (hl && hl.length ? ' · se mișcă: ' + hl.map((id) => HOLES[id].n).join(', ') : p >= 0 && N[p].m === n.m ? ' · aceeași notă: desparte-o cu limba („tu”)' : '');
        air.replaceChildren(h('span.small.muted', 'Suflu necesar'), airBar(n.m));
        if (sound) playNote(n.m, { dur: Math.min(1.2, n.d * 60 / bpm) });
      }
      if (chips[idx].scrollIntoView && stop) { const r = chips[idx].getBoundingClientRect(); if (r.top < 60 || r.bottom > window.innerHeight) chips[idx].scrollIntoView({ block: 'nearest' }); }
    }
    function halt() { if (stop) stop(); }
    const pb = h('button.btn.primary', { type: 'button', onclick: () => {
      if (stop) { halt(); return; }
      const from = idx >= N.length - 1 ? 0 : idx;
      pb.textContent = 'Oprește';
      stop = playSeq(N.slice(from), bpm, (i) => go(from + i, false), () => { stop = null; pb.textContent = 'Redă'; });
    } }, 'Redă');
    const lab = h('span.num.small', bpm + ' BPM');
    const tempo = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', style: { flex: '1 1 110px', minWidth: '90px', maxWidth: '220px', minHeight: '40px' }, oninput: () => { bpm = +tempo.value; lab.textContent = bpm + ' BPM'; S.store.set('ocarina.bpm.' + song.id, bpm); halt(); } });
    root.append(h('div.stage',
      h('div.col', { style: { gap: '2px' } }, h('h3', song.title), h('span.muted.small', song.by + ' · ' + song.range)),
      h('div.ocarina-duo', dia, h('div.col', now, info, air)),
      h('div.row', pb, h('button.btn', { type: 'button', 'aria-label': 'Nota anterioară', onclick: () => { halt(); go(idx - 1, true); } }, '◀ Pas'), h('button.btn', { type: 'button', 'aria-label': 'Nota următoare', onclick: () => { halt(); go(idx + 1, true); } }, 'Pas ▶'), h('button.btn', { type: 'button', onclick: () => { halt(); go(0, false); } }, 'De la început'), tempo, lab),
      strip));
    go(0, false);
  }

  /* ================= laborator de suflu ================= */
  function curve(m, breath) {
    const X = (i) => 24 + i * 23.5, Y = (b) => 96 - b * 0.86;
    let s = '<svg class="ocarina-curve" viewBox="0 0 330 118" role="img" aria-label="Curba de suflu: suflul necesar crește de la notele grave spre cele acute"><line class="ax" x1="14" y1="96" x2="322" y2="96"/>';
    s += '<polyline class="ln" points="' + NAT.map((n, i) => X(i) + ',' + Y(ideal(n))).join(' ') + '"/>';
    NAT.forEach((n, i) => { s += '<circle class="pt" cx="' + X(i) + '" cy="' + Y(ideal(n)) + '" r="' + (n === m ? 4.5 : 2.5) + '"/><text x="' + X(i) + '" y="110">' + ro(n) + '</text>'; });
    const i = NAT.indexOf(m);
    if (i >= 0 && breath != null) s += '<circle class="me" cx="' + X(i) + '" cy="' + Y(clamp(breath, 0, 100)) + '" r="5"/>';
    return s + '<text x="40" y="10" style="text-anchor:start">suflu ↑  ·  linia = suflul corect, punctul verde = suflul tău</text></svg>';
  }
  function breathLab(root, o = {}) {
    css();
    const pool = NAT;
    let m = o.game ? pool[Math.floor(Math.random() * pool.length)] : 72, breath = 50, live = null, blind = false, checked = false, score = 0, tries = 0;
    const mt = meter(), now = h('div.ocarina-now'), msg = h('div.ocarina-msg.small'), cv = h('div');
    const range = h('input', { type: 'range', min: 0, max: 100, step: 0.5, value: breath, 'aria-label': 'Suflu', oninput: () => { breath = +range.value; upd(); } });
    const cents = () => (breath - ideal(m)) * CPU;
    function upd() {
      const c = cents(), silent = breath < 6, hide = o.game && blind && !checked;
      mt.set(c, silent, hide);
      now.textContent = full(m);
      if (!o.game) msg.textContent = silent ? 'Prea puțin aer: nota nu pornește.' : Math.abs(c) <= 5 ? 'Acordat (' + sgn(c) + ' cenți).' : c < 0 ? 'Prea jos cu ' + Math.abs(Math.round(c)) + ' cenți: suflă mai mult.' : 'Prea sus cu ' + Math.round(c) + ' cenți: suflă mai puțin.';
      if (!o.game) cv.innerHTML = curve(m, breath);
      if (live) { live.setFreq(M.freq(m) * Math.pow(2, clamp(c, -120, 120) / 1200)); live.setGain(silent ? 0.0001 : gainOf(breath)); }
    }
    const off = () => { if (live) { live.stop(); live = null; } snd.textContent = 'Pornește sunetul'; };
    const snd = h('button.btn.primary', { type: 'button', onclick: () => {
      if (live) { off(); return; }
      live = voice(M.freq(m), { dur: null, tongue: true, gain: 0.0001 }); S.onLeave(off);
      snd.textContent = 'Oprește sunetul'; upd();
    } }, 'Pornește sunetul');
    const ref = h('button.btn', { type: 'button', onclick: () => voice(M.freq(m), { dur: 1.1, air: 0.02, gain: 0.16 }) }, 'Ascultă nota corectă');
    const kids = [h('div.ocarina-head', h('div.col', { style: { gap: '4px' } }, h('span.muted.small', o.game ? 'Adu nota la zero cenți' : 'Nota aleasă'), now), h('div.row', snd, ref))];
    if (o.game) {
      const sc = h('div.ocarina-score');
      const draw = () => sc.replaceChildren(h('span', h('b', String(score)), ' reușite'), h('span', h('b', String(tries)), ' încercări'), h('span.muted', 'record: ' + S.store.get('ocarina.tune', 0)));
      const next = () => { let n; do { n = pool[Math.floor(Math.random() * pool.length)]; } while (n === m); m = n; checked = false; breath = clamp(Math.round(ideal(m) + (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 16)), 8, 100); range.value = breath; msg.textContent = ''; msg.className = 'ocarina-msg small'; ver.disabled = false; upd(); };
      const ver = h('button.btn', { type: 'button', onclick: () => {
        const c = cents(), ok = Math.abs(c) <= (blind ? 10 : 5) && breath >= 6; checked = true; tries++; ver.disabled = true;
        if (ok) { score++; if (score > S.store.get('ocarina.tune', 0)) S.store.set('ocarina.tune', score); }
        msg.textContent = ok ? 'Bine: ' + sgn(c) + ' cenți.' : 'Încă ' + sgn(c) + ' cenți – ' + (c < 0 ? 'trebuia mai mult aer.' : 'trebuia mai puțin aer.');
        msg.className = 'ocarina-msg small ' + (ok ? 'ocarina-good' : 'ocarina-bad'); draw(); upd();
      } }, 'Verifică');
      const bl = h('input', { type: 'checkbox', onchange: () => { blind = bl.checked; upd(); } });
      kids.push(sc, h('div.ocarina-breath', h('strong', 'Suflu'), range, mt), msg,
        h('div.row', ver, h('button.btn', { type: 'button', onclick: next }, 'Altă notă'), h('label.ocarina-check', bl, 'după ureche (ascunde acul)')),
        h('p.muted.small', 'Cu acul vizibil, ținta este ±5 cenți. După ureche: pornește sunetul, compară cu „nota corectă” și verifică atunci când nu mai auzi diferența (ținta: ±10 cenți).'));
      draw(); breath = clamp(Math.round(ideal(m) + 22), 8, 100); range.value = breath;
    } else {
      const keys = h('div.ocarina-keys');
      const bt = {};
      NAT.forEach((n) => { bt[n] = h('button.btn', { type: 'button', onclick: () => { m = n; NAT.forEach((x) => bt[x].setAttribute('aria-pressed', x === m)); upd(); } }, h('span', nm(n)), h('small', intl(n))); keys.append(bt[n]); });
      bt[m].setAttribute('aria-pressed', 'true');
      kids.push(h('div.ocarina-breath', h('strong', 'Suflu'), range, mt), msg, cv, keys,
        h('p.muted.small', 'Lasă cursorul pe loc și schimbă nota: suflul care era bun pentru Do5 lasă Do6 mult prea jos. Linia arată cât aer cere fiecare notă.'));
    }
    root.append(h('div.stage', kids));
    upd();
  }

  /* ================= jocul de digitații ================= */
  function game(root) {
    css();
    let mode = S.store.get('ocarina.gmode', 'citire'), score = 0, streak = 0, target = null, locked = false, open = new Set();
    const box = h('div.col'), sc = h('div.ocarina-score'), msg = h('div.ocarina-msg');
    const draw = () => sc.replaceChildren(h('span', h('b', String(score)), ' puncte'), h('span', h('b', String(streak)), ' la rând'), h('span.muted', 'record: ' + S.store.get('ocarina.best', 0)));
    const pick = () => { let f; do { f = FING[Math.floor(Math.random() * FING.length)]; } while (target && f.m === target.m); return f; };
    function result(ok, text) {
      locked = true;
      if (ok) { score++; streak++; if (score > S.store.get('ocarina.best', 0)) S.store.set('ocarina.best', score); playNote(target.m, { dur: 0.6 }); }
      else { streak = 0; }
      msg.textContent = text; msg.className = 'ocarina-msg ' + (ok ? 'ocarina-good' : 'ocarina-bad'); draw();
    }
    const nextBtn = () => h('button.btn.primary', { type: 'button', onclick: round }, 'Următoarea');
    function round() {
      target = pick(); locked = false; msg.textContent = ''; msg.className = 'ocarina-msg';
      if (mode === 'citire') {
        const opts = [target.m];
        while (opts.length < 4) { const c = FING[clamp(FING.indexOf(target) + Math.floor(Math.random() * 7) - 3, 0, FING.length - 1)].m; if (!opts.includes(c)) opts.push(c); }
        opts.sort(() => Math.random() - 0.5);
        const grid = h('div.ocarina-opts'), foot = h('div.row');
        opts.forEach((m) => { const b = h('button.btn', { type: 'button', onclick: () => {
          if (locked) return;
          const ok = m === target.m; b.classList.add(ok ? 'ok' : 'no');
          if (!ok) [...grid.children].forEach((x, i) => { if (opts[i] === target.m) x.classList.add('ok'); });
          result(ok, ok ? 'Corect: ' + full(target.m) + '.' : 'Era ' + full(target.m) + '.'); foot.replaceChildren(nextBtn());
        } }, full(m)); grid.append(b); });
        box.replaceChildren(h('strong', 'Ce notă este digitația aceasta?'), h('div.ocarina-duo', diagram(new Set(target.open), { size: 'md', labels: true }), h('div.col', grid, foot)));
      } else {
        open = new Set(['SL', 'SR']);
        const dia = diagram(open, { labels: true, onToggle: (id) => { if (locked) return; open.has(id) ? open.delete(id) : open.add(id); dia.update(open); } });
        const foot = h('div.row');
        const ver = h('button.btn.primary', { type: 'button', onclick: () => {
          if (locked) return;
          const ok = keyOf(open) === keyOf(new Set(target.open));
          if (!ok) dia.update(new Set(target.open), diff(open, new Set(target.open)));
          result(ok, ok ? 'Corect!' : 'Nu chiar: găurile cu contur evidențiat erau greșite. Mai sus vezi digitația corectă.');
          foot.replaceChildren(nextBtn());
        } }, 'Verifică');
        foot.append(ver, h('button.btn', { type: 'button', onclick: () => { if (locked) return; open = new Set(); dia.update(open); } }, 'Acoperă tot'));
        box.replaceChildren(h('strong', 'Așază digitația pentru: '), h('div.ocarina-now', full(target.m)), dia, foot, h('p.muted.small', 'Atinge găurile ca să le acoperi (pline) sau să le deschizi (goale). Nu uita de sub-găuri și de degetele mari.'));
      }
    }
    const mb = {};
    const setMode = (md) => { mode = md; S.store.set('ocarina.gmode', md); Object.keys(mb).forEach((k) => mb[k].setAttribute('aria-pressed', k === md)); round(); };
    mb.citire = h('button.btn', { type: 'button', onclick: () => setMode('citire') }, 'Diagramă → notă');
    mb.asezare = h('button.btn', { type: 'button', onclick: () => setMode('asezare') }, 'Notă → digitație');
    root.append(h('div.stage', h('div.ocarina-head', h('div.row', mb.citire, mb.asezare), sc), box, msg));
    draw(); mb[mode] ? setMode(mode) : setMode('citire');
  }

  /* ================= lecții ================= */
  const lessons = [
    { id: 'istorie', title: 'Ce este ocarina și cum sună', level: 1, minutes: 5,
      html: `<p>Ocarina este un <strong>fluier globular</strong>: un vas închis, cu un muștiuc și câteva găuri. Fluiere de acest fel, din lut, os sau fructe uscate, există de mii de ani în multe culturi – în America Centrală și de Sud, în China (xun), în Africa și în Europa.</p>
<p>Ocarina modernă, acordată pe gama cu care suntem obișnuiți, a fost pusă la punct pe la mijlocul secolului al XIX-lea de <strong>Giuseppe Donati</strong>, un tânăr cărămidar din Budrio, lângă Bologna. Numele vine din dialectul local și înseamnă „gâsculiță”, după forma instrumentului. Donati a construit ocarine de mai multe mărimi, iar orășelul Budrio are și azi o tradiție a ansamblurilor de ocarine.</p>
<h3>De ce e altfel decât un fluier</h3>
<p>Un fluier obișnuit este un tub: nota depinde de lungimea coloanei de aer. Ocarina este un <strong>rezonator Helmholtz</strong>, ca o sticlă în care sufli peste gât: aerul din vas se comportă ca un arc, iar înălțimea sunetului depinde de volumul vasului și de <strong>suprafața totală a găurilor deschise</strong> – nu de locul în care se află ele. Cu cât e mai multă suprafață deschisă, cu atât nota e mai înaltă.</p>
<ul><li>Sunetul este rotund, aproape „pur”, cu foarte puține armonice.</li>
<li>Ocarina <strong>nu are registre</strong>: dacă sufli mai tare nu sare la octavă, ci doar urcă puțin nota. De aceea ambitusul este mic – la ocarina alto în Do, de la La4 la Fa6.</li></ul>
<p class="note">Încearcă mai jos: pornește de la Do5 și deschide o singură gaură, pe rând, din locuri diferite. O gaură mare urcă nota mai mult decât una mică, oriunde s-ar afla. Modelul din pagină este o estimare; o ocarină reală se abate puțin de la el.</p>`,
      demo(el) { player(el, { notes: [72, 74, 76, 77, 79, 81, 83, 84], start: 72 }); } },
    { id: 'tipuri', title: 'Tipuri de ocarine și ambitusul lor', level: 1, minutes: 4,
      html: `<p>Sunt două familii mari pe care le vei întâlni:</p>
<table><thead><tr><th>Tip</th><th>Găuri</th><th>Cum se cântă</th></tr></thead><tbody>
<tr><td><strong>Pendant</strong> (rotundă, purtată la gât)</td><td>4–6</td><td>Sistemul „englezesc”: găuri de mărimi diferite, combinate. Patru găuri dau o octavă; cu două găuri pentru degetele mari, ceva mai mult. Mică și ieftină, dar digitațiile nu sunt „în ordine”.</td></tr>
<tr><td><strong>Transversală</strong> (alungită, ținută lateral)</td><td>10–12</td><td>Digitație liniară: ridici degetele pe rând ca să urci gama. Cu 10 găuri ai Do5–Fa6; cele 2 sub-găuri de la modelul cu 12 adaugă Si4 și La4.</td></tr></tbody></table>
<p>Există și ocarine cu mai multe camere (duble, triple), care lipesc două-trei ocarine într-un singur corp pentru un ambitus mai mare. Le lăsăm pentru mai târziu.</p>
<p>Ocarinele se fac în mai multe mărimi: sopran (mică, acută), <strong>alto</strong> și bas. Cursul acesta folosește cea mai răspândită: <strong>transversala alto în Do cu 12 găuri</strong>, cu ambitus La4–Fa6 (A4–F6), adică o octavă și o sextă. Se scrie în cheia Sol și sună exact cum e scris.</p>
<p class="note">Când cumperi: ceramica sună cel mai bine, dar se sparge; plasticul e bun pentru început. Cere întotdeauna <strong>fișa de digitații a producătorului</strong> – câteva note diferă de la un model la altul.</p>`,
      demo(el) {
        css();
        let stop = null;
        const b = h('button.btn.primary', { type: 'button', onclick: () => { if (stop) { stop(); return; } b.textContent = 'Oprește'; stop = playSeq(NAT.map((m) => ({ m, d: 0.5 })), 120, (i) => { lab.textContent = full(NAT[i]); }, () => { stop = null; b.textContent = 'Ascultă tot ambitusul'; }); } }, 'Ascultă tot ambitusul');
        const lab = h('div.ocarina-now', 'La4 – Fa6');
        el.append(h('div.stage', h('div.ocarina-head', lab, h('div.row', b, h('button.btn', { type: 'button', onclick: () => { playNote(69, { dur: 0.9 }); lab.textContent = full(69); } }, 'Cea mai gravă'), h('button.btn', { type: 'button', onclick: () => { playNote(89, { dur: 0.9 }); lab.textContent = full(89); } }, 'Cea mai acută'))), h('p.muted.small', '13 note naturale, de la La4 (A4) la Fa6 (F6). Notele intermediare (diezi și bemoli) se obțin prin digitații încrucișate.')));
      } },
    { id: 'tinuta', title: 'Cum ții ocarina', level: 1, minutes: 6,
      html: `<p>Ocarina transversală se ține orizontal, cu muștiucul spre tine și coada (capătul subțire) spre dreapta.</p>
<ul><li><strong>Mâna stângă</strong> stă lângă muștiuc: arătătorul, mijlociul, inelarul și degetul mic acoperă cele patru găuri de sus; degetul mare acoperă gaura lui de dedesubt.</li>
<li><strong>Mâna dreaptă</strong> stă spre coadă, la fel: patru degete sus, degetul mare dedesubt.</li>
<li>Găurile se acoperă cu <strong>pernuța</strong> degetului (partea moale), nu cu vârful. Degetele stau aproape întinse, relaxate.</li>
<li>Cele două <strong>sub-găuri</strong> mici stau lângă găurile mijlociilor. La notele obișnuite rămân deschise; le acoperi alunecând ușor degetul peste ele.</li></ul>
<p>Muștiucul se sprijină <em>pe</em> buza de jos, cu buzele închise moale în jurul lui – nu îl mușca și nu îl băga adânc în gură. Ține capul drept, umerii lăsați și coatele ușor depărtate de corp. Ocarina stă cam orizontal sau cu coada puțin coborâtă.</p>
<p class="note">Cea mai frecventă problemă la început: o gaură acoperită pe jumătate. Dacă o notă sună aerat sau prea sus, verifică degetele pe rând – de obicei scapă inelarul sau degetul mic drept. Apasă puțin și uită-te la urmele rotunde lăsate pe pernuțe: trebuie să fie cercuri întregi.</p>`,
      demo(el) {
        css();
        const open = new Set(IDS);
        const dia = diagram(open, { labels: true });
        const info = h('div.muted.small', 'Apasă un deget ca să vezi ce gaură acoperă.');
        const keys = h('div.row');
        ['LI', 'LM', 'LR', 'LP', 'LT', 'RI', 'RM', 'RR', 'RP', 'RT', 'SL', 'SR'].forEach((id) => keys.append(h('button.btn', { type: 'button', onclick: (e) => {
          const s = new Set(IDS); s.delete(id); dia.update(s, [id]);
          [...keys.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget));
          info.textContent = HOLES[id].sub ? 'Sub-gaura: o acoperă mijlociul aceleiași mâini, alunecând puțin peste ea, fără să descopere gaura mare.' : HOLES[id].under ? 'Gaura aceasta e dedesubt (contur întrerupt): o acoperă ' + HOLES[id].n.replace(' (dedesubt)', '') + '.' : 'Gaura aceasta o acoperă ' + HOLES[id].n + '.';
        } }, SHORT[id])));
        el.append(h('div.stage', dia, info, keys));
      } },
    { id: 'suflu', title: 'Suflul și atacul cu limba', level: 1, minutes: 6,
      html: `<p>La ocarină nu trebuie să „formezi” sunetul cu buzele: canalul din muștiuc o face pentru tine. Treaba ta este un <strong>jet de aer egal și blând</strong>.</p>
<ul><li>Respiră din abdomen, fără să ridici umerii. Suflă ca și cum ai aburi un geam, nu ca și cum ai stinge o lumânare.</li>
<li>Ține nota dreaptă: orice șovăială a aerului se aude imediat ca o schimbare de înălțime.</li>
<li><strong>Atacul</strong>: fiecare notă începe cu limba, rostind fără voce un „tu” sau „du”. Limba atinge cerul gurii în spatele dinților de sus și eliberează aerul. Nu porni nota cu un „hu” din piept – iese moale și întârziată.</li>
<li>Nota se termină oprind aerul liniștit (sau cu limba, în pasaje rapide), nu strângând gâtul.</li>
<li><strong>Legato</strong>: mai multe note pe același suflu, doar prima atacată cu limba – degetele schimbă nota.</li></ul>
<p>Ascultă diferențele și încearcă să le imiți pe o singură notă (Sol5 e comodă: mâna dreaptă liberă, mâna stângă și degetele mari acoperă).</p>`,
      demo(el) {
        css();
        const msg = h('div.muted.small', 'Trei feluri de a începe aceeași notă.');
        const run = (fn, t) => () => { stopAll(); fn(); msg.textContent = t; };
        const f = M.freq(79), g = gainOf(ideal(79));
        el.append(h('div.stage', h('div.row',
          h('button.btn', { type: 'button', onclick: run(() => { [0, 0.5, 1, 1.5].forEach((d) => voice(f, { when: A.now() + 0.05 + d, dur: 0.38, tongue: true, gain: g })); }, 'Patru note atacate cu „tu”: început clar, toate egale.') }, 'Cu limba: tu-tu-tu-tu'),
          h('button.btn', { type: 'button', onclick: run(() => { [0, 0.5, 1, 1.5].forEach((d) => voice(f, { when: A.now() + 0.05 + d, dur: 0.38, attack: 0.16, gain: g * 0.9, air: 0.2 })); }, 'Fără limbă („hu”): nota se umflă târziu, cu mult aer la început.') }, 'Fără limbă: hu-hu-hu-hu'),
          h('button.btn', { type: 'button', onclick: run(() => { const v = voice(f, { dur: 2, tongue: true, gain: g }); [[81, 0.5], [83, 1], [81, 1.5]].forEach(([m, d]) => setTimeout(() => v.setFreq(M.freq(m), 0.008), (d + 0.05) * 1000)); }, 'Legato: Sol–La–Si–La pe un singur suflu, doar primul sunet e atacat.') }, 'Legato: un singur suflu')),
          msg, h('p.muted.small', 'Exercițiu: patru bătăi notă lungă, patru bătăi pauză, la 60 BPM. Urmărește ca nota să nu coboare spre sfârșit.'), S.ui.metronome({ bpm: 60, beats: 4 })));
      } },
    { id: 'primele-note', title: 'Primele note: Sol, La, Si', level: 1, minutes: 8,
      html: `<p>Începem la mijlocul instrumentului, unde ocarina se ține cel mai ușor și iartă cel mai mult: <strong>Sol5, La5 și Si5</strong>. Mâna dreaptă are toate cele patru găuri de sus deschise (degetele plutesc aproape, deasupra lor), iar degetul mare drept rămâne pe gaura lui.</p>
<ul><li><strong>Sol5</strong>: mâna stângă acoperă toate cele patru găuri + ambele degete mari.</li>
<li><strong>La5</strong>: ridici <em>inelarul stâng</em>. Degetul mic stâng rămâne jos – el se ridică abia la ultima notă, Fa6.</li>
<li><strong>Si5</strong>: ridici și <em>mijlociul stâng</em>.</li></ul>
<p>Ridică degetele puțin (un centimetru ajunge) și pune-le la loc exact pe gaură. Fiecare notă: atac cu „tu”, patru bătăi lungi.</p>
<p class="note">Prima ta melodie, pe trei note: <strong>Si La Sol – Si La Sol – Sol Sol Sol Sol – La La La La – Si La Sol</strong>. Apasă „Redă melodia” și urmărește degetele.</p>`,
      demo(el) { explorer(el, [79, 81, 83], { seq: [83, 81, 79, 79, 83, 81, 79, 79, 79, 79, 79, 79, 81, 81, 81, 81, 83, 81, 79], seqLabel: 'Redă melodia', bpm: 100 }); } },
    { id: 'gama', title: 'Gama Do major', level: 1, minutes: 10,
      html: `<p>Acum întreaga octavă, de la <strong>Do5</strong> la <strong>Do6</strong>. Regula e simplă: pornești cu toate cele zece găuri principale acoperite (sub-găurile deschise) și <strong>ridici câte un deget, de la coadă spre muștiuc</strong>.</p>
<table><thead><tr><th>Notă</th><th>Ce ridici în plus</th></tr></thead><tbody>
<tr><td>Do5 (C5)</td><td>nimic – toate cele 10 găuri acoperite</td></tr>
<tr><td>Re5 (D5)</td><td>degetul mic drept</td></tr>
<tr><td>Mi5 (E5)</td><td>inelarul drept</td></tr>
<tr><td>Fa5 (F5)</td><td>mijlociul drept</td></tr>
<tr><td>Sol5 (G5)</td><td>arătătorul drept</td></tr>
<tr><td>La5 (A5)</td><td>inelarul stâng</td></tr>
<tr><td>Si5 (B5)</td><td>mijlociul stâng</td></tr>
<tr><td>Do6 (C6)</td><td>arătătorul stâng</td></tr></tbody></table>
<p>Notele grave (Do, Re) sunt cele mai pretențioase: toate degetele trebuie să închidă perfect, iar suflul trebuie să fie <strong>foarte blând</strong>. Dacă Do5 sună aerat sau „crapă”, suflă mai puțin și verifică degetul mic drept.</p>
<p>Pe măsură ce urci, crește treptat aerul. Cântă gama rar, urcând și coborând, câte două bătăi pe notă.</p>`,
      demo(el) { explorer(el, [72, 74, 76, 77, 79, 81, 83, 84], { seqLabel: 'Redă gama (urcă și coboară)', bpm: 80 }); } },
    { id: 'sub-gauri', title: 'Sub-găurile: Si și La grave', level: 2, minutes: 6,
      html: `<p>Ocarina cu 12 găuri coboară sub Do5 cu ajutorul celor două <strong>sub-găuri</strong>. Principiul e același ca peste tot: mai puțină suprafață deschisă înseamnă notă mai joasă.</p>
<ul><li><strong>Do5</strong>: cele 10 găuri principale acoperite, ambele sub-găuri <em>deschise</em>.</li>
<li><strong>Si4</strong>: acoperi și <em>o</em> sub-gaură – la digitația uzuală, cea din dreapta, alunecând mijlociul drept peste ea.</li>
<li><strong>La4</strong>: acoperi <em>ambele</em> sub-găuri (alunecă și mijlociul stâng). Acum absolut totul e închis.</li></ul>
<p>Mișcarea este o <strong>alunecare</strong> sau o ușoară turtire a degetului, nu o ridicare: gaura mare trebuie să rămână acoperită tot timpul. Exersează în oglindă Do–Si–Do, apoi Do–Si–La–Si–Do.</p>
<p class="note">Aceste două note cer cel mai puțin aer din tot instrumentul – aproape o șoaptă. Sună mai încet și mai voalat decât restul; e normal. La unele modele Si4 se ia cu sub-gaura din stânga: verifică fișa producătorului.</p>`,
      demo(el) { explorer(el, [69, 71, 72], { start: 72, seq: [72, 71, 72, 71, 69, 71, 72], seqLabel: 'Redă Do–Si–Do–Si–La–Si–Do', bpm: 72, text: { 72: 'Do5: sub-găurile deschise.', 71: 'Si4: mijlociul drept alunecă peste sub-gaura din dreapta.', 69: 'La4: ambele sub-găuri acoperite – totul închis.' } }); } },
    { id: 'acute', title: 'Notele acute și punctele de sprijin', level: 2, minutes: 9,
      html: `<p>Peste Do6 se deschid găurile care până acum țineau ocarina: <strong>degetele mari</strong> și, la urmă, <strong>degetul mic stâng</strong>.</p>
<ul><li><strong>Re6</strong>: ridici (sau rostogolești de pe gaură) degetul mare stâng.</li>
<li><strong>Mi6</strong>: și degetul mare drept.</li>
<li><strong>Fa6</strong>: și degetul mic stâng – toate găurile sunt deschise.</li></ul>
<h3>Cine mai ține instrumentul?</h3>
<p>La Fa6 nicio gaură nu mai e acoperită, deci ocarina trebuie prinsă în <strong>puncte de sprijin</strong> pregătite din timp:</p>
<ol><li><strong>Degetul mic drept</strong> se așază pe coadă, dincolo de gaura lui, imediat ce a devenit liber (practic de la Sol5 în sus).</li>
<li><strong>Arătătorul stâng</strong>, după ce se ridică pentru Do6, se sprijină pe corp, lângă gaura lui.</li>
<li><strong>Degetele mari</strong> nu pleacă în aer: se rostogolesc sau alunecă de pe gaură și rămân lipite de corp, dedesubt.</li>
<li>Muștiucul rămâne rezemat pe buza de jos.</li></ol>
<p>Notele acute cer <strong>mai mult aer</strong>, dar și un aer mai „rapid” și concentrat. Dacă Mi6 și Fa6 sună șuierat, apleacă puțin capul spre piept sau apropie ocarina de corp – la multe instrumente asta curăță notele de sus.</p>`,
      demo(el) { explorer(el, [83, 84, 86, 88, 89], { start: 84, support: true, seq: [84, 86, 88, 89, 88, 86, 84], seqLabel: 'Redă Do6–Fa6 și înapoi', bpm: 72 }); } },
    { id: 'acordaj', title: 'Curba de suflu și acordajul', level: 2, minutes: 9,
      html: `<p>Fiindcă ocarina nu are registre, suflul nu schimbă octava – dar <strong>schimbă acordajul</strong>. Mai mult aer urcă nota, mai puțin aer o coboară, lesne cu un sfert de ton în fiecare direcție.</p>
<p>Fiecare ocarină este acordată de constructor pentru o anumită <strong>curbă de suflu</strong>: notele grave cu aer puțin, iar presiunea crește treptat, notă cu notă, până la cele acute. Consecințele:</p>
<ul><li>Dacă sufli la fel de tare peste tot, notele grave ies prea sus (sau se sparg), iar cele acute prea jos.</li>
<li>Un salt mare (Do5 → Do6) cere și un salt de aer, făcut în aceeași clipă cu degetele.</li>
<li>Nuanțele sunt limitate: nu poți cânta mult mai tare sau mai încet fără să strici acordajul. Expresia vine din articulație, din durata notelor și din vibrato.</li>
<li>Temperatura contează: o ocarină rece sună jos. Încălzește-o în mâini înainte.</li></ul>
<p>Exersează cu un acordor: ține fiecare notă a gamei și caută suflul la care acul stă pe zero. După câteva zile, urechea și plămânii vor ține minte curba instrumentului tău.</p>`,
      demo(el) { breathLab(el); } },
    { id: 'alteratii', title: 'Diezi și bemoli: digitații încrucișate', level: 3, minutes: 7,
      html: `<p>Între notele gamei Do major mai sunt cinci note (clapele negre ale pianului). La ocarină ele se obțin tot din suprafață: îți trebuie <em>ceva mai puțină</em> suprafață deschisă decât la nota de deasupra. Sunt două căi:</p>
<ul><li><strong>Digitația încrucișată</strong>: pornești de la nota de deasupra și <em>cobori un deget mai jos de gaura deschisă</em>, sărind peste ea.</li>
<li><strong>Jumătatea de gaură</strong> sau sub-gaura: acoperi parțial. Merge, dar e mai greu de nimerit curat.</li></ul>
<p>Două exemple pe care le găsești în aproape orice fișă de digitații:</p>
<table><thead><tr><th>Notă</th><th>Digitație</th></tr></thead><tbody>
<tr><td><strong>Fa♯5</strong> (F♯5) = Sol♭5</td><td>ca Sol5, dar cu <em>mijlociul drept</em> pus la loc (arătătorul drept rămâne ridicat)</td></tr>
<tr><td><strong>Si♭5</strong> (B♭5) = La♯5</td><td>ca Si5, dar cu <em>inelarul stâng</em> pus la loc (mijlociul stâng rămâne ridicat)</td></tr></tbody></table>
<p>Cu Fa♯ poți cânta în Sol major și Re major; cu Si♭, în Fa major. Găurile nu au aceeași mărime, așa că o digitație încrucișată nimerește rareori perfect: <strong>corectează din suflu</strong>, cu acordorul în față.</p>
<p class="note">Celelalte alterații (Do♯, Re♯/Mi♭, Sol♯/La♭ și cele din registrul acut) diferă mai mult de la un producător la altul. Pentru ele, ia digitațiile din fișa instrumentului tău.</p>`,
      demo(el) { explorer(el, [77, 78, 79, 81, 82, 83], { start: 79, seq: [79, 78, 79, 78, 77, 78, 79, 83, 82, 83, 82, 81, 82, 83], seqLabel: 'Redă Sol–Fa♯ și Si–Si♭', bpm: 76 }); } },
    { id: 'piesa', title: 'Prima piesă: Odă bucuriei', level: 2, minutes: 12,
      html: `<p>Tema din finalul Simfoniei a IX-a de <strong>Beethoven</strong> este piesa ideală de început: are doar cinci note (Do5–Sol5), merge aproape numai din treaptă în treaptă, iar mâna stângă și degetele mari nu se mișcă deloc.</p>
<ol><li>Parcurge-o întâi <strong>pas cu pas</strong> („Pas ▶”), urmărind ce deget se mișcă la fiecare notă.</li>
<li>Cântă apoi fiecare rând de patru măsuri separat, rar (70–80 BPM).</li>
<li>Notele repetate (Mi–Mi, Sol–Sol, Do–Do) se despart <strong>numai cu limba</strong>: degetele stau pe loc.</li>
<li>Atenție la sfârșitul rândurilor: o notă lungă cu punct, una scurtă, apoi una de două bătăi.</li>
<li>Respiră după fiecare rând de patru măsuri, nu în mijlocul lui.</li></ol>
<p class="note">Do5 de la mijlocul fiecărui rând este nota cea mai delicată: toate cele zece degete închise și aer foarte puțin. Dacă se sparge, sufli prea tare.</p>
<p>După ce o știi, găsești încă două melodii în tabul „Piese”.</p>`,
      demo(el) { songPlayer(el, SONGS[0]); } },
  ];

  /* ================= taburi ================= */
  function tabPlay(el) {
    css();
    player(el, { keys: true, start: 72 });
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cum funcționează'), h('p.small', 'Ocarina recunoaște digitațiile din tabel și îți spune nota. La orice altă combinație, nota este estimată după suprafața totală deschisă, exact cum se întâmplă într-un rezonator Helmholtz.')),
      h('div.card', h('h3', 'Cursorul de suflu'), h('p.small', 'Debifează „automat” și mișcă-l în timp ce sună o notă: mai mult aer urcă nota, mai puțin o coboară. Nu sare niciodată la octavă – ocarina nu are registre.')),
      h('div.card', h('h3', 'Încearcă'), h('p.small', 'Ține „Suflu continuu” pornit și ridică degetele pe rând de la dreapta la stânga: auzi gama Do major. Apoi fixează suflul pe valoarea de la Do5 și cântă Do6: iese vizibil prea jos.'))));
  }
  const CHANGE = { 69: 'totul acoperit, inclusiv ambele sub-găuri', 71: 'se deschide sub-gaura stângă (cea dreaptă rămâne acoperită)', 72: 'ambele sub-găuri deschise; cele 10 găuri principale acoperite', 74: 'ridici degetul mic drept', 76: 'ridici inelarul drept', 77: 'ridici mijlociul drept', 78: 'ca Sol5, cu mijlociul drept coborât', 79: 'ridici arătătorul drept', 81: 'ridici inelarul stâng', 82: 'ca Si5, cu inelarul stâng coborât', 83: 'ridici mijlociul stâng', 84: 'ridici arătătorul stâng', 86: 'ridici degetul mare stâng', 88: 'ridici degetul mare drept', 89: 'ridici degetul mic stâng – totul deschis' };
  function tabChart(el) {
    css();
    const grid = h('div.ocarina-fgrid');
    FING.forEach((f) => grid.append(h('div.card.ocarina-fcard',
      h('h3', nm(f.m), h('span', intl(f.m) + (f.cross ? ' · încrucișată' : ''))),
      diagram(new Set(f.open), { size: 'sm' }),
      h('div.col', { style: { gap: '3px' } }, h('span.small.muted', 'Suflu'), airBar(f.m)),
      h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + nm(f.m), onclick: () => playNote(f.m, { dur: 0.9 }) }, 'Ascultă'))));
    const tb = h('tbody');
    FING.forEach((f) => tb.append(h('tr', h('td', h('strong', nm(f.m))), h('td', intl(f.m)), h('td.num', Math.round(M.freq(f.m)) + ' Hz'), h('td', CHANGE[f.m]))));
    let stop = null;
    const pb = h('button.btn.primary', { type: 'button', onclick: () => { if (stop) { stop(); return; } pb.textContent = 'Oprește'; stop = playSeq(NAT.concat(NAT.slice(0, -1).reverse()).map((m) => ({ m, d: 0.5 })), 110, null, () => { stop = null; pb.textContent = 'Ascultă toate notele naturale'; }); } }, 'Ascultă toate notele naturale');
    el.append(
      h('div.col', h('h2', 'Tabel de digitații'), h('p.muted', { style: { maxWidth: '70ch' } }, 'Ocarină transversală alto în Do, 12 găuri, digitația uzuală (stil asiatic). Vedere de sus: mâna stângă în stânga, lângă muștiuc; mâna dreaptă spre coadă.'), legend(false), h('div.row', pb)),
      grid,
      h('div.note', h('strong', 'Fișa producătorului are prioritate. '), 'Ordinea degetelor mari și a degetului mic stâng la notele acute, sub-gaura folosită pentru Si4 și mai ales digitațiile pentru diezi și bemoli diferă puțin de la un constructor la altul. Tabelul de aici este varianta cea mai răspândită.'),
      h('div.card', h('h3', 'De la o notă la următoarea'), h('div.scroll-x', h('table.ocarina-table', h('thead', h('tr', h('th', 'Notă'), h('th', 'Int.'), h('th', 'Frecvență'), h('th', 'Față de nota naturală de dedesubt'))), tb))),
      h('div.grid',
        h('div.card', h('h3', 'Gama Do major'), h('p.small', 'Do5 Re5 Mi5 Fa5 Sol5 La5 Si5 Do6 – numai note naturale, câte un deget ridicat de la coadă spre muștiuc.')),
        h('div.card', h('h3', 'Gama Sol major'), h('p.small', 'Are un diez: Fa♯. De la Sol5 urci Sol La Si Do Re Mi (Fa♯6 e peste ambitus); în jos cobori Sol5 Fa♯5 Mi5 Re5.')),
        h('div.card', h('h3', 'Gama Fa major'), h('p.small', 'Fa5 Sol5 La5 Si♭5 Do6 Re6 Mi6 Fa6 – încape întreagă în registrul de sus. Are un bemol: Si♭.')),
        h('div.card', h('h3', 'La minor natural'), h('p.small', 'La4 Si4 Do5 Re5 Mi5 Fa5 Sol5 La5 – pornește de pe cele două sub-găuri și nu are alterații.'))));
  }
  function tabTrain(el) {
    css();
    el.append(h('div.col', h('h2', 'Jocul digitațiilor'), h('p.muted', 'Recunoaște nota după diagramă sau așază tu degetele pentru nota cerută.')));
    game(el);
    el.append(h('div.col', h('h2', 'Acordaj prin suflu'), h('p.muted', 'Sunetul pornește prea sus sau prea jos. Mișcă doar cursorul de suflu până când nota este acordată.')));
    breathLab(el, { game: true });
  }
  function tabSongs(el) {
    css();
    let cur = S.store.get('ocarina.song', SONGS[0].id);
    if (!SONGS.find((s) => s.id === cur)) cur = SONGS[0].id;
    const bar = h('div.row'), box = h('div.col');
    const show = (id) => {
      stopAll(); cur = id; S.store.set('ocarina.song', id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
      box.replaceChildren(); songPlayer(box, SONGS.find((s) => s.id === id));
    };
    SONGS.forEach((s) => bar.append(h('button.btn', { type: 'button', 'data-id': s.id, onclick: () => show(s.id) }, s.title)));
    el.append(h('div.col', h('h2', 'Piese'), h('p.muted', { style: { maxWidth: '70ch' } }, 'Trei melodii din domeniul public, în ambitusul ocarinei alto în Do. Apasă o notă din șir ca să-i vezi digitația, mergi pas cu pas sau ascultă piesa întreagă.'), bar), box,
      h('div.note.small', 'Găurile cu contur evidențiat sunt cele care se schimbă față de nota dinainte. Bara „Suflu necesar” îți amintește să crești aerul spre notele acute.'));
    show(cur);
  }

  S.register({
    id: 'ocarina',
    name: 'Ocarină',
    family: 'Suflători',
    tagline: 'Fluierul globular cu sunet rotund: 12 găuri, o octavă și jumătate, zero registre.',
    intro: 'Ocarina transversală alto în Do, cu 12 găuri (La4–Fa6). Înveți digitația liniară, sub-găurile, sprijinul la notele acute și, mai ales, cum acordezi fiecare notă din suflu.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
    ],
  });
})();
