/* SPDX-License-Identifier: Apache-2.0 */
/* Steelpan (steel drum) — modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'steelpan';
  const store = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ------------------------------------------------------------------ CSS */
  if (!document.getElementById('steelpan-style')) {
    const st = document.createElement('style'); st.id = 'steelpan-style';
    st.textContent = `
.steelpan-wrap{display:flex;justify-content:center}
.steelpan-svg{width:100%;max-width:440px;display:block;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.steelpan-g{cursor:pointer}
.steelpan-g circle.f{fill:#c7d1d4;stroke:#4a5a5e;stroke-width:2;transition:fill .12s}
.steelpan-g.sharp circle.f{fill:#8b999e}
.steelpan-g.ring1 circle.f{stroke:#38494d}
.steelpan-g text{pointer-events:none;font-family:var(--font-body);font-weight:700;fill:#14201e;text-anchor:middle}
.steelpan-g text.s2{font-weight:600;opacity:.75}
.steelpan-g.sc circle.f{fill:#e8d9a6}
.steelpan-g.sharp.sc circle.f{fill:#b3a46c}
.steelpan-g.lit circle.f{fill:#e0a443;stroke:#fff3d1}
.steelpan-g.target circle.f{fill:#fff;stroke:#e0a443;stroke-width:4}
.steelpan-g.ok circle.f{fill:#5fc391}
.steelpan-g.wrong circle.f{fill:#ef7d70}
.steelpan-g.hit circle.f{fill:#6fc3ac;transition:none}
.steelpan-badge circle{fill:#14201e;stroke:#e0a443;stroke-width:1.5}
.steelpan-badge text{fill:#e0a443;font:800 10px var(--font-body);text-anchor:middle}
.steelpan-ring{fill:none;stroke:#2b3b3f;stroke-width:1.5;stroke-dasharray:3 5}
.steelpan-center{font:700 11px var(--font-body);fill:#9db0aa;text-anchor:middle}
.steelpan-hint{font-size:.82rem;color:#9db0aa}
.steelpan-opts{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.steelpan-hand{display:inline-flex;gap:6px;align-items:center}
.steelpan-hand b{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;border:2px solid #33443f;color:#9db0aa;font-size:.9rem}
.steelpan-hand b.on{border-color:#e0a443;color:#e0a443;background:rgba(224,164,67,.15)}
.steelpan-big{font:800 clamp(1.8rem,7vw,2.6rem)/1.1 var(--font-display)}
.steelpan-score{display:flex;gap:18px;flex-wrap:wrap;font-size:.92rem}
.steelpan-score b{font-size:1.2rem;font-variant-numeric:tabular-nums}
.steelpan-grid{display:grid;grid-template-columns:70px repeat(16,34px);gap:4px;align-items:center;width:max-content}
.steelpan-grid .rl{font-size:.8rem;font-weight:700}
.steelpan-cell{width:34px;height:40px;border-radius:6px;border:1px solid var(--line);background:var(--surface);cursor:pointer;padding:0;font:inherit;color:var(--ink)}
.steelpan-cell.b4{margin-left:4px}
.steelpan-cell.on{background:var(--brass);border-color:var(--brass);color:#1b1307}
.steelpan-cell.play{outline:3px solid var(--spruce)}
.steelpan-seq{display:flex;flex-wrap:wrap;gap:4px}
.steelpan-nt{min-width:38px;padding:4px 5px;border-radius:6px;border:1px solid var(--line);text-align:center;font-size:.78rem;line-height:1.2;background:var(--surface)}
.steelpan-nt b{display:block;font-size:.95rem}
.steelpan-nt.cur{background:var(--brass-soft);border-color:var(--brass)}
.steelpan-nt.done{opacity:.45}
.steelpan-range{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:.92rem;font-weight:600}
.steelpan-range input{width:160px;max-width:44vw}
.steelpan-table{border-collapse:collapse;font-size:.9rem;width:100%}
.steelpan-table th,.steelpan-table td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;vertical-align:top}
`;
    document.head.append(st);
  }

  /* ------------------------------------------------------------ utilitare */
  const timers = new Set();
  function clearTimers() { timers.forEach((t) => clearTimeout(t)); timers.clear(); }
  function later(fn, ms) { S.onLeave(clearTimers); const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; }
  const rolls = new Map();
  function stopRolls() { rolls.forEach((r) => { clearTimeout(r.to); clearInterval(r.iv); }); rolls.clear(); }
  const letter = (m) => M.name(m, false).replace('#', '♯');
  const nameRo = (m) => M.ro(m) + (Math.floor(m / 12) - 1);
  const btn = (label, onclick, cls) => h('button.btn' + (cls ? '.' + cls : ''), { type: 'button', onclick }, label);
  const NS = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); kids.forEach((c) => c != null && e.append(c)); return e; };

  /* ------------------------------------------------------------ dispunere */
  // DISPUNERE SIMPLIFICATĂ (didactică): două cercuri, câte 12 note în ordinea cercului cvintelor.
  const FIFTHS = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5]; // Do Sol Re La Mi Si Fa♯ Do♯ Sol♯ Re♯ La♯ Fa
  const BLACK = new Set([1, 3, 6, 8, 10]);
  const FIELDS = [];
  [[0, 60, 150, 31], [1, 72, 88, 21]].forEach(([ring, base, R, r]) => {
    FIFTHS.forEach((pc, i) => {
      const a = (-90 + 30 * i) * Math.PI / 180;
      FIELDS.push({ midi: base + pc, ring, idx: i, x: 200 + R * Math.cos(a), y: 200 + R * Math.sin(a), r });
    });
  });
  const FIELD_BY_MIDI = new Map(FIELDS.map((f) => [f.midi, f]));

  /* ------------------------------------------------------------ sinteză */
  // Lovitură: fundamentală + parțiale nearmonice (2, 3, ~4,2), decay ≈ 1,2 s, vibrato foarte slab, atac scurt cu zgomot.
  function strike(midi, o = {}) {
    const f = M.freq(midi), g = o.gain == null ? 0.5 : o.gain, t = o.when || 0, dec = o.dec || 1.2;
    const rnd = 1 + (Math.random() - 0.5) * 0.08;
    const parts = o.light ? [[1, 0.5, 1], [2, 0.2, 0.5]] : [[1, 0.5, 1], [2, 0.26, 0.7], [3, 0.14, 0.5], [4.2, 0.08, 0.32]];
    parts.forEach(([k, a, dm], i) => {
      const d = dec * dm * (o.light ? 0.5 : 1);
      A.tone(f * k, { when: t, type: 'sine', gain: g * a * rnd, attack: 0.003, decay: d, sustain: 0, dur: d * 1.5, release: 0.12, vibrato: i === 0 ? { rate: 5.2, depth: 2.5, delay: 0.1 } : null });
    });
    if (!o.light) A.noise({ when: t, dur: 0.035, gain: 0.07 * g, filter: 'bandpass', freq: Math.min(6000, f * 4), q: 1.2, attack: 0.001 });
  }
  function rollAt(midi, t0, len, rate, gain) { // roll programat: lovituri rapide alternate, cu suprapunere
    const n = Math.max(1, Math.round(len * rate));
    for (let i = 0; i < n; i++) strike(midi, { when: t0 + i / rate, light: true, gain: (gain || 0.4) * (i % 2 ? 0.85 : 1) });
  }

  /* ------------------------------------------------------------ pan interactiv */
  const KEYMAP = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75, ';': 76 };
  function makePan(host, o = {}) {
    S.onLeave(stopRolls);
    let labels = o.labels || store.get('labels', 'ro');
    const svg = NS('svg', { viewBox: '0 0 400 400', class: 'steelpan-svg', role: 'group', 'aria-label': 'Steelpan: câmpurile de note, dispuse pe două cercuri în ordinea cercului cvintelor' });
    svg.append(NS('circle', { cx: 200, cy: 200, r: 196, fill: '#1b2a2e', stroke: '#33443f', 'stroke-width': 3 }),
      NS('circle', { cx: 200, cy: 200, r: 150, class: 'steelpan-ring' }), NS('circle', { cx: 200, cy: 200, r: 88, class: 'steelpan-ring' }));
    const c = NS('text', { x: 200, y: 193, class: 'steelpan-center' }); c.textContent = 'cercul';
    const c2 = NS('text', { x: 200, y: 208, class: 'steelpan-center' }); c2.textContent = 'cvintelor ↻';
    svg.append(c, c2);
    const els = new Map(), badges = new Map();
    FIELDS.forEach((f) => {
      const pc = f.midi % 12;
      const g = NS('g', { class: 'steelpan-g ring' + f.ring + (BLACK.has(pc) ? ' sharp' : ''), 'data-midi': f.midi, role: 'button', tabindex: -1, 'aria-label': nameRo(f.midi) + ' (' + letter(f.midi) + (Math.floor(f.midi / 12) - 1) + ')' });
      const t1 = NS('text', { x: f.x, y: f.y - 1, class: 's1', 'font-size': f.ring ? 11 : 14 });
      const t2 = NS('text', { x: f.x, y: f.y + (f.ring ? 10 : 13), class: 's2', 'font-size': f.ring ? 8 : 9.5 });
      g.append(NS('circle', { class: 'f', cx: f.x, cy: f.y, r: f.r }), t1, t2);
      g._t1 = t1; g._t2 = t2;
      const bg = NS('g', { class: 'steelpan-badge', style: 'display:none', 'pointer-events': 'none' }, NS('circle', { cx: f.x + f.r * 0.7, cy: f.y - f.r * 0.7, r: 9 }));
      const bt = NS('text', { x: f.x + f.r * 0.7, y: f.y - f.r * 0.7 + 3.5 }); bg.append(bt); bg._t = bt;
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); press(f, 'p' + e.pointerId); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => g.addEventListener(ev, (e) => release('p' + e.pointerId)));
      els.set(f.midi, g); badges.set(f.midi, bg); svg.append(g);
    });
    badges.forEach((b) => svg.append(b));
    function setLabels(m) {
      labels = m;
      FIELDS.forEach((f) => {
        const g = els.get(f.midi), oc = Math.floor(f.midi / 12) - 1;
        const ro = M.ro(f.midi), le = letter(f.midi);
        g._t1.textContent = m === 'off' ? '' : m === 'int' ? le : ro;
        g._t2.textContent = m === 'off' ? '' : m === 'ro' ? String(oc) : m === 'int' ? String(oc) : le + oc;
      });
    }
    function flash(midi) { const g = els.get(midi); if (!g) return; g.classList.add('hit'); setTimeout(() => g.classList.remove('hit'), 140); }
    function press(f, id) {
      if (o.enabled && !o.enabled()) return;
      if (o.sound !== false) strike(f.midi, { gain: 0.5 });
      flash(f.midi);
      if (o.onHit) o.onHit(f.midi, id);
      if (o.roll !== false && !rolls.has(id)) {
        const r = { to: setTimeout(() => {
          r.iv = setInterval(() => { strike(f.midi, { light: true, gain: 0.34 }); flash(f.midi); }, 72);
          if (o.onRoll) o.onRoll(f.midi);
        }, 280) };
        rolls.set(id, r);
      }
    }
    function release(id) { const r = rolls.get(id); if (r) { clearTimeout(r.to); clearInterval(r.iv); rolls.delete(id); } }
    if (o.keys) {
      const down = new Set();
      const kd = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
        const m = KEYMAP[e.key.toLowerCase()]; if (m == null || e.repeat || down.has(e.key)) return;
        down.add(e.key); press(FIELD_BY_MIDI.get(m), 'k' + e.key);
      };
      const ku = (e) => { down.delete(e.key); release('k' + e.key); };
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
      S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });
    }
    setLabels(labels);
    host.append(h('div.steelpan-wrap', svg));
    return {
      svg, setLabels, flash,
      mark(midi, cls, on = true) { const g = els.get(midi); if (g) g.classList.toggle(cls, on); },
      markPc(pcs, cls) { FIELDS.forEach((f) => els.get(f.midi).classList.toggle(cls, pcs.includes(f.midi % 12))); },
      clear(...cls) { const l = cls.length ? cls : ['lit', 'sc', 'target', 'ok', 'wrong']; els.forEach((g) => l.forEach((k) => g.classList.remove(k))); },
      badge(midi, txt) { const b = badges.get(midi); if (!b) return; b.style.display = txt == null ? 'none' : ''; if (txt != null) b._t.textContent = txt; },
      clearBadges() { badges.forEach((b) => (b.style.display = 'none')); },
    };
  }
  function labelButtons(pan) {
    const modes = [['ro', 'Do Re Mi'], ['int', 'C D E'], ['both', 'Ambele'], ['off', 'Fără nume']];
    const row = h('div.steelpan-opts');
    const upd = () => { const cur = store.get('labels', 'ro'); [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === cur))); [...row.children].forEach((b) => b.classList.toggle('on', b.dataset.m === cur)); };
    modes.forEach(([m, l]) => { const b = btn(l, () => { store.set('labels', m); pan.setLabels(m); upd(); }); b.dataset.m = m; row.append(b); });
    upd(); return row;
  }

  // Redă o secvență [{t (bătăi), n: midi|[midi], d (bătăi), roll}] pe un pan; returnează stop().
  function playSeq(items, bpm, pan, onDone) {
    const spb = 60 / bpm, t0 = A.now() + 0.1; let stopped = false;
    items.forEach((it) => {
      if (it.n == null) return;
      const ns = [].concat(it.n);
      ns.forEach((m) => { if (it.roll) rollAt(m, t0 + it.t * spb, (it.d || 1) * spb, 14, 0.4); else strike(m, { when: t0 + it.t * spb, gain: it.g || 0.5 }); });
      later(() => { if (stopped) return; ns.forEach((m) => { pan && pan.flash(m); if (pan && it.mark) { pan.clear('target'); pan.mark(m, 'target'); } }); if (it.on) it.on(); }, Math.max(0, it.t * spb * 1000 - 0));
    });
    const end = Math.max(...items.map((i) => i.t + (i.d || 1))) * spb * 1000 + 300;
    later(() => { if (!stopped && onDone) onDone(); }, end);
    return () => { stopped = true; clearTimers(); stopRolls(); if (pan) pan.clear('target'); };
  }

  /* ------------------------------------------------------------ teorie scări */
  const SCALES = { major: { n: 'major', iv: [0, 2, 4, 5, 7, 9, 11, 12] }, minor: { n: 'minor naturală', iv: [0, 2, 3, 5, 7, 8, 10, 12] }, penta: { n: 'pentatonică majoră', iv: [0, 2, 4, 7, 9, 12] } };

  /* ================================================================== TAB: Cântă */
  function renderPlay(el) {
    const stage = h('div.stage');
    const hand = h('div.steelpan-hand', h('b', 'S'), h('b', 'D'));
    let hi = 1, scOn = false;
    const pan = makePan(stage, { keys: true, onHit: () => { hi = 1 - hi; [...hand.children].forEach((b, i) => b.classList.toggle('on', i === 1 - hi)); } });
    // „S/D” arată mâna care tocmai a lovit (alternare)
    const scBtn = btn('Evidențiază gama Do major', () => { scOn = !scOn; pan.markPc(scOn ? [0, 2, 4, 5, 7, 9, 11] : [], 'sc'); scBtn.classList.toggle('on', scOn); scBtn.setAttribute('aria-pressed', String(scOn)); });
    scBtn.setAttribute('aria-pressed', 'false');
    el.append(h('div.col', { style: { gap: '12px' } },
      h('div.note', 'Dispunere simplificată – aranjare după cercul cvintelor: Do–Sol–Re–La–Mi–Si–Fa♯–Do♯–Sol♯–Re♯–La♯–Fa, de la ora 12 în sensul acelor de ceasornic. Cercul exterior = octava 4, cercul interior = octava 5. Un steelpan real are ~29 de note și o dispunere care diferă de la un tip de instrument la altul; aceasta este o hartă didactică, nu dispunerea standard exactă.'),
      stage,
      h('div.row', { style: { flexWrap: 'wrap', gap: '14px', alignItems: 'center' } }, labelButtons(pan), scBtn),
      h('div.row', { style: { gap: '10px', alignItems: 'center' } }, h('span.small.muted', 'Mâna (alternează):'), hand),
      h('p.small.muted', 'Atinge un câmp pentru o lovitură. Ține degetul apăsat (sau tasta ținută) peste ~0,3 s pentru roll. Merge cu mai multe degete deodată. Tastatură: rândul a s d f g h j k = Do4 Re4 Mi4 Fa4 Sol4 La4 Si4 Do5, l ; = Re5 Mi5; w e t y u = diezii (Do♯4 Re♯4 Fa♯4 Sol♯4 La♯4), o p = Do♯5 Re♯5.')));
  }

  /* ================================================================== TAB: Game și acorduri */
  function renderScales(el) {
    const st = { pc: store.get('tonic', 0), sc: 'major' };
    const stage = h('div.stage'), info = h('div.card'), ctl = h('div.col', { style: { gap: '10px' } });
    let stop = null;
    const pan = makePan(stage, { keys: true, labels: store.get('labels', 'ro') });
    const tRow = h('div.steelpan-opts'), sRow = h('div.steelpan-opts');
    const midis = () => SCALES[st.sc].iv.map((i) => 60 + st.pc + i);
    function show() {
      pan.clear(); pan.clearBadges();
      const m = midis(); pan.markPc([...new Set(m.map((x) => x % 12))], 'sc');
      m.forEach((x, i) => { pan.mark(x, 'lit'); pan.badge(x, st.sc === 'penta' ? null : (i === 7 ? '8' : String(i + 1))); });
      const names = m.map((x) => M.ro(x)).join(' – ');
      const tri = [0, st.sc === 'minor' ? 3 : 4, 7].map((i) => 60 + st.pc + i);
      info.replaceChildren(h('b', M.ro(60 + st.pc) + ' ' + SCALES[st.sc].n), h('p.small', names),
        h('p.small.muted', 'Acordul de trei sunete (' + (st.sc === 'minor' ? 'minor' : 'major') + '): ' + tri.map((x) => M.ro(x)).join(' – ') + '. Cu diezi: Do♯ = Re♭, Fa♯ = Sol♭ etc. (aceleași câmpuri). Câmpurile aurii sunt exact notele urcării de la octava 4; cele luminate pal sunt aceleași note în cealaltă octavă.'));
      [...tRow.children].forEach((b) => b.classList.toggle('on', Number(b.dataset.pc) === st.pc));
      [...sRow.children].forEach((b) => b.classList.toggle('on', b.dataset.k === st.sc));
    }
    FIFTHS.forEach((pc) => { const b = btn(M.ro(60 + pc), () => { st.pc = pc; store.set('tonic', pc); show(); }); b.dataset.pc = pc; tRow.append(b); });
    Object.keys(SCALES).forEach((k) => { const b = btn(SCALES[k].n[0].toUpperCase() + SCALES[k].n.slice(1), () => { st.sc = k; show(); }); b.dataset.k = k; sRow.append(b); });
    const halt = () => { if (stop) stop(); stop = null; };
    const seq = (arr, bpm) => arr.map((n, i) => ({ t: i, n, d: 1, mark: true }));
    const run = (items, bpm) => { halt(); stop = playSeq(items, bpm || 110, pan); };
    const tri = () => [0, st.sc === 'minor' ? 3 : 4, 7].map((i) => 60 + st.pc + i);
    ctl.append(
      h('div', h('div.eyebrow', 'Alege tonica (în ordinea cercului cvintelor)'), tRow),
      h('div', h('div.eyebrow', 'Tipul gamei'), sRow),
      h('div.opts.steelpan-opts', btn('Ascultă urcând', () => run(seq(midis())), 'primary'), btn('Coborând', () => run(seq(midis().reverse()))), btn('Urcă și coboară', () => { const m = midis(); run(seq(m.concat(m.slice(0, -1).reverse()))); })),
      h('div', h('div.eyebrow', 'Acorduri și intervale pe aceeași tonică'),
        h('div.steelpan-opts', btn('Arpegiu', () => { const t = tri(); run(seq([t[0], t[1], t[2], t[0] + 12, t[2], t[1], t[0]]), 130); }),
          btn('Acord (împreună)', () => { halt(); const t = tri(); t.forEach((m) => { strike(m, { gain: 0.38 }); pan.flash(m); }); }),
          btn('Terță', () => { halt(); const m = 60 + st.pc, n = m + (st.sc === 'minor' ? 3 : 4); [m, n].forEach((x) => { strike(x, { gain: 0.42 }); pan.flash(x); }); }),
          btn('Cvintă', () => { halt(); const m = 60 + st.pc; [m, m + 7].forEach((x) => { strike(x, { gain: 0.42 }); pan.flash(x); }); }))));
    el.append(h('div.col', { style: { gap: '12px' } }, stage, info, ctl,
      h('p.small.muted', 'Aceste game folosesc dispunerea simplificată din tabul „Cântă”. Numerele din insigne sunt treptele gamei (1 = tonica).')));
    show();
  }

  /* ================================================================== TAB: Antrenament */
  function renderTrain(el) {
    let mode = store.get('mode', 'find');
    const body = h('div'), tabs = h('div.steelpan-opts');
    const modes = [['find', 'Găsește nota'], ['rhythm', 'Ritm'], ['echo', 'Memorie ecou']];
    function go(m) { clearTimers(); stopRolls(); mode = m; store.set('mode', m); [...tabs.children].forEach((b) => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', String(b.dataset.m === m)); }); body.replaceChildren(); ({ find: gameFind, rhythm: gameRhythm, echo: gameEcho })[m](body); }
    modes.forEach(([m, l]) => { const b = btn(l, () => go(m)); b.dataset.m = m; tabs.append(b); });
    el.append(h('div.col', { style: { gap: '12px' } }, tabs, body)); go(mode);
  }
  function scoreBox(items) { return h('div.steelpan-score', ...items.map(([l, v]) => h('div', h('div.small.muted', l), h('b', { 'data-k': l }, String(v))))); }

  function gameFind(body) {
    const stage = h('div.stage'); let n = 0, ok = 0, target = null, locked = false, onlyNat = false;
    const prompt = h('div.steelpan-big', { style: { textAlign: 'center' } }), sub = h('div.small.muted', { style: { textAlign: 'center' } }), msg = h('div.small', { 'aria-live': 'polite' });
    const sc = scoreBox([['Runda', '0/10'], ['Corecte', 0], ['Record', store.get('rec.find', 0)]]);
    const set = (k, v) => { sc.querySelector('[data-k="' + k + '"]').textContent = v; };
    const pan = makePan(stage, { roll: false, onHit: (m) => { if (locked || !target) return; locked = true; n++;
      if (m === target) { ok++; pan.mark(m, 'ok'); msg.textContent = 'Corect!'; msg.className = 'small good'; } else { pan.mark(m, 'wrong'); pan.mark(target, 'target'); msg.textContent = 'Nu chiar: ai lovit ' + nameRo(m) + '. Căutam ' + nameRo(target) + '.'; msg.className = 'small bad'; }
      set('Corecte', ok); set('Runda', n + '/10');
      later(() => { if (n >= 10) end(); else next(); }, 1100); } });
    function next() { pan.clear(); locked = false; msg.textContent = ''; const pool = FIELDS.filter((f) => !onlyNat || !BLACK.has(f.midi % 12)); target = pool[Math.floor(Math.random() * pool.length)].midi;
      prompt.textContent = M.ro(target) + ' (' + letter(target) + ')'; sub.textContent = 'octava ' + (Math.floor(target / 12) - 1) + (target < 72 ? ' – cercul exterior' : ' – cercul interior'); }
    function end() { const rec = Math.max(ok, store.get('rec.find', 0)); store.set('rec.find', rec); set('Record', rec); target = null; prompt.textContent = 'Scor: ' + ok + '/10'; sub.textContent = ok >= 8 ? 'Foarte bine – ai orientarea!' : 'Mai încearcă; folosește cercul cvintelor ca hartă.'; pan.clear(); locked = true; }
    const nat = h('label.small', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center', minHeight: '40px' } }, h('input', { type: 'checkbox', onchange: (e) => { onlyNat = e.target.checked; } }), 'Doar note naturale (fără diezi)');
    body.append(h('div.col', { style: { gap: '10px' } }, h('p.small', 'Atinge câmpul indicat. Zece runde, o singură încercare pe rundă.'), prompt, sub, stage, msg, sc, h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, btn('Începe din nou', () => { n = 0; ok = 0; set('Runda', '0/10'); set('Corecte', 0); next(); }, 'primary'), nat)));
    next();
  }

  function gameRhythm(body) {
    const stage = h('div.stage'); let bpm = 80, m = null, beats = [], taps = [], n = 0, running = false;
    const res = h('div.small', { 'aria-live': 'polite' }), cnt = h('div.steelpan-big', { style: { textAlign: 'center' } }, '—');
    const sc = scoreBox([['În ritm', '0/16'], ['Record', store.get('rec.rhythm', 0)]]);
    const set = (k, v) => { sc.querySelector('[data-k="' + k + '"]').textContent = v; };
    const pan = makePan(stage, { roll: false, onHit: () => { if (!running) return; const t = A.now(); taps.push(t); const nb = beats.filter((b) => b.n >= 4).reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a), { t: 1e9 });
      if (nb.t < 1e9 && Math.abs(nb.t - t) < 0.25) { const dt = Math.round((t - nb.t) * 1000); res.textContent = Math.abs(dt) <= 120 ? 'În ritm (' + (dt > 0 ? '+' : '') + dt + ' ms)' : (dt < 0 ? 'Prea devreme (' + dt + ' ms)' : 'Prea târziu (+' + dt + ' ms)'); } } });
    function finish() { running = false; const ok = new Set(); beats.filter((b) => b.n >= 4).forEach((b) => { if (taps.some((t) => Math.abs(t - b.t) <= 0.12)) ok.add(b.n); }); const sco = ok.size; set('În ritm', sco + '/16');
      const rec = Math.max(sco, store.get('rec.rhythm', 0)); store.set('rec.rhythm', rec); set('Record', rec); cnt.textContent = sco + '/16'; res.textContent = 'Latența dispozitivului poate deplasa puțin rezultatul; ascultă clicul și lovește odată cu el.'; }
    const bpmIn = h('input', { type: 'range', min: 50, max: 120, value: 80, oninput: (e) => { bpm = +e.target.value; bl.textContent = bpm + ' bpm'; } }), bl = h('span.num', '80 bpm');
    const start = btn('Pornește', () => { if (running) return; beats = []; taps = []; n = 0; running = true; res.textContent = ''; set('În ritm', '0/16');
      m = S.metronome({ bpm, steps: 4, onSchedule: (s, t) => { beats.push({ n, t }); n++; }, onStep: () => { const k = n - 1; cnt.textContent = k < 4 ? 'Numără: ' + (k + 1) : (k - 3) + '/16'; if (n >= 20) { m.stop(); later(finish, 500); } }, onStop: () => {} }); m.start(); }, 'primary');
    body.append(h('div.col', { style: { gap: '10px' } }, h('p.small', 'Patru bătăi de numărat, apoi 16 bătăi: lovește orice câmp exact odată cu clicul. Contează lovitura aflată la cel mult ±120 ms de bătaie.'), cnt, stage, res, sc,
      h('div.steelpan-range', 'Tempo', bpmIn, bl), h('div.row', start)));
  }

  function gameEcho(body) {
    const stage = h('div.stage'), SC = [60, 62, 64, 65, 67, 69, 71, 72];
    let seq = [], pos = 0, accept = false, best = store.get('rec.echo', 0);
    const msg = h('div.steelpan-big', { style: { textAlign: 'center' } }, 'Ascultă și repetă'), sub = h('div.small.muted', { style: { textAlign: 'center' } }, 'Sunt folosite notele gamei Do major, octava 4 și Do5.');
    const sc = scoreBox([['Lungime', 0], ['Record', best]]);
    const set = (k, v) => { sc.querySelector('[data-k="' + k + '"]').textContent = v; };
    const pan = makePan(stage, { roll: false, enabled: () => true, onHit: (mm) => { if (!accept) return;
      if (mm === seq[pos]) { pos++; if (pos === seq.length) { accept = false; msg.textContent = 'Corect!'; set('Lungime', seq.length); if (seq.length > best) { best = seq.length; store.set('rec.echo', best); set('Record', best); } later(() => { seq.push(SC[Math.floor(Math.random() * SC.length)]); play(); }, 900); } }
      else { accept = false; pan.mark(mm, 'wrong'); msg.textContent = 'Ai greșit la nota ' + (pos + 1) + '. Lungime atinsă: ' + (seq.length - 1) + '.'; sub.textContent = 'Apasă „Începe” pentru o nouă încercare.'; } } });
    function play() { pan.clear(); pos = 0; accept = false; msg.textContent = 'Ascultă… (' + seq.length + ')';
      const spb = 0.62; seq.forEach((mm, i) => { later(() => { strike(mm, { gain: 0.5 }); pan.flash(mm); }, 500 + i * spb * 1000); });
      later(() => { accept = true; msg.textContent = 'Acum tu!'; }, 500 + seq.length * spb * 1000); }
    body.append(h('div.col', { style: { gap: '10px' } }, h('p.small', 'Aplicația cântă o serie de note; o repeți atingând aceleași câmpuri. După fiecare reușită se adaugă o notă.'), msg, sub, stage, sc,
      h('div.row', btn('Începe', () => { clearTimers(); seq = [SC[Math.floor(Math.random() * SC.length)]]; set('Lungime', 0); sub.textContent = 'Sunt folosite notele gamei Do major, octava 4 și Do5.'; play(); }, 'primary'))));
  }

  /* ================================================================== TAB: Ritmuri */
  const CHORDS = { Do: { root: 60, tri: [64, 67] }, Fa: { root: 65, tri: [69, 72] }, Sol: { root: 67, tri: [71, 74] }, 'La minor': { root: 69, tri: [72, 76] } };
  const PRESETS = [
    { id: 'calypso', name: 'Calypso simplificat', note: 'Tipar ORIGINAL, simplificat: doar sugerează balansul sincopat, fără a reproduce vreun ritm anume.', rows: [[0, 6, 8, 14], [3, 7, 11, 15], [2, 5, 10, 13]] },
    { id: 'puls', name: 'Pulsație simplă', note: 'Tipar original: bas pe fiecare bătaie, acord pe contratimp.', rows: [[0, 4, 8, 12], [2, 6, 10, 14], []] },
    { id: 'balans', name: 'Balans 3+3+2', note: 'Tipar original: grupare 3+3+2 de șaisprezecimi (opt șaisprezecimi = două bătăi), repetată de două ori într-o măsură.', rows: [[0, 3, 6, 8, 11, 14], [4, 12], [0, 3, 6, 8, 11, 14]] },
    { id: 'ecou', name: 'Ecou', note: 'Tipar original: melodia răspunde basului ca un ecou.', rows: [[0, 8], [4, 12], [0, 2, 8, 10]] },
  ];
  function renderRhythm(el) {
    const grid = [[], [], []]; let pre = PRESETS[0], chord = 'Do', prog = false, bpm = 90, m = null, bar = 0;
    const cells = [[], [], []], desc = h('p.small.muted'), cur = h('div.small', { 'aria-live': 'polite' });
    const rows = ['Bas', 'Acord', 'Melodie'], g = h('div.steelpan-grid'); g.append(h('div'));
    for (let i = 0; i < 16; i++) g.append(h('div.small.muted', { style: { textAlign: 'center' } }, i % 4 === 0 ? String(i / 4 + 1) : '·'));
    rows.forEach((r, ri) => { g.append(h('div.rl', r)); for (let i = 0; i < 16; i++) { const c = h('button.steelpan-cell' + (i % 4 === 0 && i ? '.b4' : ''), { type: 'button', 'aria-label': r + ', pasul ' + (i + 1), 'aria-pressed': 'false', onclick: () => { grid[ri][i] = !grid[ri][i]; paint(); if (grid[ri][i]) { const c0 = CHORDS[chord]; strike(ri === 0 ? c0.root : ri === 1 ? c0.tri[0] : c0.root + 12, { gain: 0.45 }); } } }); cells[ri][i] = c; g.append(c); } });
    function paint() { grid.forEach((r, ri) => r.forEach((v, i) => { cells[ri][i].classList.toggle('on', !!v); cells[ri][i].setAttribute('aria-pressed', String(!!v)); })); }
    function load(p) { pre = p; for (let r = 0; r < 3; r++) { grid[r] = []; p.rows[r].forEach((i) => (grid[r][i] = true)); } desc.textContent = p.note; paint(); [...pr.children].forEach((b) => b.classList.toggle('on', b.dataset.id === p.id)); }
    const pr = h('div.steelpan-opts'); PRESETS.forEach((p) => { const b = btn(p.name, () => load(p)); b.dataset.id = p.id; pr.append(b); });
    const cs = h('select.field', { 'aria-label': 'Acord', onchange: (e) => { chord = e.target.value; } }, ...Object.keys(CHORDS).map((k) => h('option', { value: k }, k)));
    const prg = h('label.small', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center', minHeight: '40px' } }, h('input', { type: 'checkbox', onchange: (e) => { prog = e.target.checked; } }), 'Schimbă acordul la fiecare măsură (Do – Fa – Sol – Do)');
    const PROG = ['Do', 'Fa', 'Sol', 'Do'];
    function mk() { return S.metronome({ bpm, steps: 16, stepsPerBeat: 4, click: false,
      onSchedule: (s, t) => { if (s === 0) { bar++; } const cn = prog ? PROG[(bar - 1) % 4] : chord, c0 = CHORDS[cn];
        if (grid[0][s]) strike(c0.root, { when: t, gain: 0.55 }); if (grid[1][s]) c0.tri.forEach((x) => strike(x, { when: t, gain: 0.34 })); if (grid[2][s]) strike(c0.root + 12, { when: t, gain: 0.45 });
        if (s % 4 === 0) A.tone(s === 0 ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.07, release: 0.03 }); },
      onStep: (s) => { cells.forEach((r) => r.forEach((c, i) => c.classList.toggle('play', i === s))); cur.textContent = 'Acord: ' + (prog ? PROG[(bar - 1) % 4] : chord); },
      onStop: () => { cells.forEach((r) => r.forEach((c) => c.classList.remove('play'))); play.textContent = 'Pornește'; } }); }
    const play = btn('Pornește', () => { if (m && m.running) { m.stop(); return; } bar = 0; m = mk(); m.start(); play.textContent = 'Oprește'; }, 'primary');
    const bl = h('span.num', bpm + ' bpm');
    const tempo = h('input', { type: 'range', min: 60, max: 130, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; bl.textContent = bpm + ' bpm'; if (m) m.bpm = bpm; } });
    load(pre);
    el.append(h('div.col', { style: { gap: '12px' } }, h('p.small', 'Grila are 16 pași (patru bătăi × patru subdiviziuni). Alege un tipar sau bifează propriile celule. Ritmurile sunt originale, făcute pentru exercițiu.'), pr, desc, h('div.scroll-x', g), cur,
      h('div.row', { style: { gap: '12px', flexWrap: 'wrap', alignItems: 'center' } }, play, h('label.small', 'Acord: '), cs, h('div.steelpan-range', 'Tempo', tempo, bl)), prg,
      h('p.small.muted', 'Bas = nota-rădăcină a acordului (octava 4). Acord = terța și cvinta (două note simultan). Melodie = rădăcina în octava 5.')));
  }

  /* ================================================================== TAB: Piese */
  const n5 = (x) => M.midi(x);
  const PIECES = {
    oda: {
      title: 'Odă bucuriei (Beethoven – temă, domeniu public)', bassBeats: [0, 2], note: 'Temă în Do major, octava 5 (cercul interior). Acompaniamentul de bas este o armonizare simplificată, în octava 4.',
      mel: [['E5', 1], ['E5', 1], ['F5', 1], ['G5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['E5', 1.5], ['D5', 0.5], ['D5', 2],
        ['E5', 1], ['E5', 1], ['F5', 1], ['G5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['D5', 1.5], ['C5', 0.5], ['C5', 2]],
      bass: ['C4', 'G4', 'C4', 'G4', 'C4', 'G4', 'C4', 'G4'], bass2: [null, null, null, null, null, null, null, 'C4'],
    },
    calypso: {
      title: 'Motiv în stil de calypso (ORIGINAL, compus pentru această școală)', bassBeats: [0, 2.5], note: 'Motiv original de patru măsuri, cu sincope; nu este o piesă existentă. Încearcă-l apoi împreună cu tiparul „Calypso simplificat” din tabul Ritmuri.',
      mel: [['E5', 0.5], ['G5', 1], ['G5', 0.5], ['A5', 1], ['G5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1], ['D5', 1], [null, 1],
        ['E5', 0.5], ['G5', 1], ['G5', 0.5], ['A5', 1], ['B5', 1], ['G5', 0.5], ['E5', 0.5], ['D5', 1], ['C5', 2]],
      bass: ['C4', 'C4', 'F4', 'C4'], bass2: null,
    },
  };
  function renderPieces(el) {
    let key = store.get('piece', 'oda'), bpm = 84, stop = null, follow = false, acc = true, idx = 0;
    const stage = h('div.stage'), seqBox = h('div.steelpan-seq'), info = h('p.small.muted'), msg = h('div.small', { 'aria-live': 'polite' });
    const pan = makePan(stage, { roll: false, onHit: (mm) => { if (!follow) return; const P = PIECES[key], notes = P.mel.filter((x) => x[0]); const exp = n5(notes[idx][0]);
      if (mm === exp) { idx++; chips(idx); pan.clear(); if (idx >= notes.length) { follow = false; msg.textContent = 'Bravo, ai cântat toată piesa!'; fb.classList.remove('on'); } else { pan.mark(n5(notes[idx][0]), 'target'); } } else { pan.mark(mm, 'wrong'); later(() => pan.mark(mm, 'wrong', false), 400); } } });
    function build() { const P = PIECES[key], items = []; let t = 0, nIdx = 0;
      P.mel.forEach(([n, d]) => { if (n) { const k = nIdx++; items.push({ t, n: n5(n), d, mark: true, on: () => chips(k) }); } t += d; });
      const bars = Math.round(t / 4); if (acc) for (let b = 0; b < bars; b++) { P.bassBeats.forEach((bb, j) => { const nm = (P.bass2 && j === 1 && P.bass2[b]) ? P.bass2[b] : P.bass[b % P.bass.length]; if (nm) items.push({ t: b * 4 + bb, n: n5(nm), d: 1, g: 0.4 }); }); }
      return items; }
    function chips(cur) { const notes = PIECES[key].mel.filter((x) => x[0]); [...seqBox.children].forEach((c, i) => { c.classList.toggle('cur', i === cur); c.classList.toggle('done', i < cur); }); }
    function draw() { const P = PIECES[key]; info.textContent = P.note; seqBox.replaceChildren(...P.mel.filter((x) => x[0]).map(([n, d]) => h('div.steelpan-nt', h('b', M.ro(n5(n))), letter(n5(n)) + (Math.floor(n5(n) / 12) - 1) + ' · ' + d + (d === 1 ? ' b' : ' b'))));
      [...ps.children].forEach((b) => b.classList.toggle('on', b.dataset.k === key)); }
    const ps = h('div.steelpan-opts'); Object.keys(PIECES).forEach((k) => { const b = btn(PIECES[k].title, () => { halt(); key = k; store.set('piece', k); draw(); }); b.dataset.k = k; ps.append(b); });
    const halt = () => { if (stop) stop(); stop = null; follow = false; fb.classList.remove('on'); pan.clear(); chips(-1); playB.textContent = 'Ascultă'; msg.textContent = ''; };
    const playB = btn('Ascultă', () => { if (stop) { halt(); return; } follow = false; stop = playSeq(build(), bpm, pan, () => { stop = null; chips(-1); playB.textContent = 'Ascultă'; }); playB.textContent = 'Oprește'; }, 'primary');
    const fb = btn('Urmează tu (următoarea notă e marcată)', () => { halt(); follow = true; idx = 0; fb.classList.add('on'); const notes = PIECES[key].mel.filter((x) => x[0]); pan.mark(n5(notes[0][0]), 'target'); chips(0); msg.textContent = 'Atinge câmpul alb cu margine aurie; urmează următorul.'; });
    const accB = h('label.small', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center', minHeight: '40px' } }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { acc = e.target.checked; } }), 'Cu acompaniament de bas');
    const bl = h('span.num', bpm + ' bpm'), tempo = h('input', { type: 'range', min: 50, max: 130, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; bl.textContent = bpm + ' bpm'; } });
    el.append(h('div.col', { style: { gap: '12px' } }, ps, info, stage, h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, playB, fb, accB, h('div.steelpan-range', 'Tempo', tempo, bl)), msg, h('div.eyebrow', 'Notele piesei (b = bătăi)'), seqBox));
    draw();
  }

  /* ================================================================== TAB: Referințe */
  function renderRef(el) {
    el.append(h('div.col', { style: { gap: '12px' } },
      h('div.card', h('h3', 'Dispunerea didactică (simplificată)'), h('p.small', 'Două cercuri, fiecare cu 12 note în ordinea cercului cvintelor, în sensul acelor de ceasornic de la ora 12:'), h('p', 'Do – Sol – Re – La – Mi – Si – Fa♯ – Do♯ – Sol♯ – Re♯ – La♯ – Fa'), h('p.small.muted', 'Cercul exterior = octava 4 (Do4–Si4), cel interior = octava 5 (Do5–Si5). Un steelpan real are în jur de 29 de note, iar aranjarea lor diferă între tipuri de instrumente și constructori; nu considera această hartă dispunerea standard exactă.')),
      h('div.card', h('h3', 'Game majore, de la tonică (note naturale și cu diez)'), h('div.scroll-x', h('table.steelpan-table', h('tbody', ...[0, 7, 2, 9, 5].map((pc) => { const r = [0, 2, 4, 5, 7, 9, 11].map((i) => M.ro(60 + pc + i)).join(' – '); return h('tr', h('th', M.ro(60 + pc) + ' major'), h('td', r)); }))))),
      h('div.card', h('h3', 'Termeni'), h('ul.small', h('li', 'Roll – lovituri foarte rapide, alternate, pe aceeași notă, ca să pară o notă lungă.'), h('li', 'Ricoșeu – ciocănelul sare imediat din câmp, ca să lase nota să sune.'), h('li', 'Terță / cvintă – intervale (trei, respectiv cinci trepte) care formează un acord major sau minor.'), h('li', 'Arpegiu – notele unui acord cântate pe rând.'))),
      h('div.card', h('h3', 'Taste (tabul Cântă)'), h('p.small', 'a s d f g h j k = Do4–Do5; w e t y u = diezii; l ; = Re5 Mi5; o p = Do♯5 Re♯5.'))));
  }

  /* ================================================================== LECȚII */
  function miniPan(el, setup, opts) {
    const stage = h('div.stage'); const out = h('div.small', { 'aria-live': 'polite', style: { minHeight: '1.4em' } });
    const pan = makePan(stage, Object.assign({ roll: true, labels: 'ro' }, opts || {}));
    const ctl = h('div.steelpan-opts'); let stop = null;
    const run = (items, bpm) => { halt(); stop = playSeq(items, bpm || 100, pan); };
    const halt = () => { if (stop) stop(); stop = null; };
    const api = { pan, ctl, out, run, halt };
    el.append(h('div.col', { style: { gap: '8px' } }, stage, ctl, out)); if (setup) setup(api); return api;
  }
  const seqOf = (arr) => arr.map((n, i) => ({ t: i, n: M.midi(n), d: 1, mark: true }));
  const lessons = [
    { id: 'instrument', title: 'Ce este steelpan-ul', level: 1, minutes: 6,
      html: '<p>Steelpan-ul (în română: „toba de oțel”) este o percuție melodică: o suprafață metalică concavă, împărțită în câmpuri, fiecare câmp dând o notă anume. Se cântă cu două ciocănele cu vârf de cauciuc.</p><p>A apărut în Trinidad și Tobago, în secolul al XX-lea, din reutilizarea unor butoaie metalice, și este considerat un instrument emblematic al țării. Pe parcursul timpului construcția și acordajul s-au rafinat mult; astăzi există tipuri de pan cu registre diferite (de la „lead”, acut, până la cele de bas).</p><p>Tipul cel mai des întâlnit pentru melodie este <b>tenor pan („lead”)</b>, cu aproximativ 29 de note. Dispunerea exactă a notelor variază, așa că aici folosim o <b>dispunere simplificată</b>, didactică.</p><p>Ascultă mai jos: lovitura are un atac scurt, apoi un sunet cu rezonanță metalică, care se stinge în aproximativ o secundă.</p>',
      demo(el) { miniPan(el, (a) => { a.ctl.append(btn('Ascultă Do4', () => { strike(60); a.pan.flash(60); }, 'primary'), btn('Ascultă Sol4', () => { strike(67); a.pan.flash(67); }), btn('Ascultă Do5', () => { strike(72); a.pan.flash(72); })); a.out.textContent = 'Sau atinge direct un câmp.'; }); } },
    { id: 'ciocanele', title: 'Ciocănele și priza', level: 1, minutes: 5,
      html: '<ul><li><b>Ciocănele</b>: două, cu vârf de cauciuc (mărimea și duritatea depind de tipul de pan; la cele acute vârfurile sunt mai mici).</li><li><b>Priza</b>: ține ciocănelul liber între degetul mare și arătător, cu celelalte degete înfășurate relaxat; ca la tobe, forța vine din încheietura mâinii, nu din braț.</li><li>Brațele sunt relaxate, coatele puțin depărtate de corp, privirea pe câmpurile pe care le cânți.</li><li>Instrumentul stă la înălțimea taliei, pe suport, cu suprafața ușor înclinată către tine.</li></ul><p>Aici nu ai ciocănele: folosești degetele sau mouse-ul. Gândește-te la ele ca la cele două ciocănele: <b>S</b> (stânga) și <b>D</b> (dreapta).</p>',
      demo(el) { let i = 0; const hd = h('div.steelpan-hand', h('b', 'S'), h('b', 'D')); miniPan(el, (a) => { a.ctl.append(hd); a.pan.svg.addEventListener('pointerdown', () => { [...hd.children].forEach((b, k) => b.classList.toggle('on', k === i % 2)); i++; }); a.out.textContent = 'Atinge pan-ul de mai multe ori: indicatorul arată mâna care alternează.'; }, {}); } },
    { id: 'lovitura', title: 'Lovitura: centrul câmpului, ricoșeu', level: 1, minutes: 7,
      html: '<p>Fiecare câmp sună cel mai bine <b>în centru</b>; la margine sunetul e mai slab și mai ascuțit. Lovește cu o mișcare scurtă a încheieturii și <b>lasă ciocănelul să ricoșeze</b>.</p><p><b>Nu apăsa</b> pe oțel după lovitură: apăsarea oprește vibrația și sunetul „moare”. Gândește-te la mingea care sare, nu la un cui bătut.</p><p>Exercițiu: lovește un câmp la intensitate medie, ascultă cum sună până la capăt, apoi alt câmp.</p>',
      demo(el) { miniPan(el, (a) => { a.ctl.append(btn('Lovitură cu ricoșeu', () => { strike(64, { gain: 0.5 }); a.pan.flash(64); }, 'primary'), btn('Lovitură apăsată (scurtă)', () => { strike(64, { gain: 0.4, dec: 0.12, light: true }); a.pan.flash(64); })); a.pan.mark(64, 'target'); a.out.textContent = 'Compară cele două sunete pe câmpul Mi4 (marcat).'; }); } },
    { id: 'alternare', title: 'Alternarea mâinilor', level: 1, minutes: 7,
      html: '<p>Alternează stânga și dreapta chiar și când cânți o singură notă: <b>S D S D</b>. Mâna care nu lovește se pregătește deasupra următorului câmp. Pe scări, nu respecta rigid „stânga jos, dreapta sus”: alegi mâna care ajunge mai comod, cu preferință alternând.</p><p>Începe lent (60–70 bpm), cu vârfurile ciocănelelor la aceeași înălțime.</p>',
      demo(el) { miniPan(el, (a) => { const notes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']; a.ctl.append(btn('Ascultă: scara cu S D S D', () => { a.run(notes.map((n, i) => ({ t: i, n: M.midi(n), d: 1, mark: true, on: () => { a.out.textContent = 'Mâna: ' + (i % 2 ? 'D (dreapta)' : 'S (stânga)') + ' – ' + M.ro(n); } })), 80); }, 'primary')); a.out.textContent = 'Urmărește mâna indicată sub pan.'; }); } },
    { id: 'cvinte', title: 'Orientarea prin cercul cvintelor', level: 1, minutes: 8,
      html: '<p>În dispunerea simplificată, câmpurile urmează <b>cercul cvintelor</b>: de la o notă la vecinul din dreapta (sensul acelor de ceasornic) urci o cvintă: <b>Do – Sol – Re – La – Mi – Si – Fa♯ …</b> Notele din aceeași gamă stau aproape una de alta pe cerc, de aceea gama Do major (Do Re Mi Fa Sol La Si) ocupă un arc continuu: Fa – Do – Sol – Re – La – Mi – Si.</p><p>Notă: aceasta este o hartă didactică. La un steelpan real aranjamentul diferă și se învață cu instrumentul în față.</p>',
      demo(el) { miniPan(el, (a) => { const f = FIFTHS.map((pc) => 60 + pc); a.ctl.append(btn('Ascultă cercul cvintelor', () => { a.pan.clearBadges(); a.run(f.map((m, i) => ({ t: i, n: m, d: 1, mark: true, on: () => a.pan.badge(m, String(i + 1)) })), 120); }, 'primary')); a.out.textContent = 'Numerele arată ordinea în care sunt cântate câmpurile.'; }); } },
    { id: 'do-major', title: 'Gama Do major pe dispunere', level: 1, minutes: 8,
      html: '<p>Gama Do major, fără diezi sau bemoli, se cântă pe cercul exterior: Do4 Re4 Mi4 Fa4 Sol4 La4 Si4, apoi Do5 pe cercul interior. Pe pan scările au „forma” lor: o dată învățată, e aceeași pe orice tonică (vezi tabul „Game și acorduri”).</p><p>Încearcă: urcă și coboară, lent, cu mâinile alternate.</p>',
      demo(el) { miniPan(el, (a) => { a.pan.markPc([0, 2, 4, 5, 7, 9, 11], 'sc'); const n = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']; a.ctl.append(btn('Urcă', () => a.run(seqOf(n), 100), 'primary'), btn('Coboară', () => a.run(seqOf(n.slice().reverse()), 100))); a.out.textContent = 'Câmpurile pale sunt notele gamei Do major.'; }); } },
    { id: 'arpegii', title: 'Arpegii', level: 2, minutes: 8,
      html: '<p>Un <b>arpegiu</b> înseamnă notele unui acord cântate pe rând. Acordul de Do major = Do – Mi – Sol. Pe pan, notele acordului se află la distanțe mari pe cerc; învață-le „forma” ca pe un triunghi.</p><p>Cântă Do–Mi–Sol–Do–Sol–Mi–Do, apoi același tipar pe Fa (Fa–La–Do) și Sol (Sol–Si–Re).</p>',
      demo(el) { miniPan(el, (a) => { const sets = { Do: ['C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4'], Fa: ['F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'F4'], Sol: ['G4', 'B4', 'D5', 'G5', 'D5', 'B4', 'G4'] }; Object.keys(sets).forEach((k) => a.ctl.append(btn('Arpegiu de ' + k, () => a.run(seqOf(sets[k]), 130), k === 'Do' ? 'primary' : ''))); a.out.textContent = 'Urmărește câmpurile marcate.'; }); } },
    { id: 'roll', title: 'Roll (tremolo cu ciocănele alternante)', level: 2, minutes: 8,
      html: '<p>Pentru o notă lungă, steelpan-ul folosește <b>rollul</b>: lovituri foarte rapide, alternate S–D, pe același câmp, fără pauză între ele. Sunetul fiecărei lovituri se suprapune cu următoarea și rezultă o notă continuă.</p><p>Sfaturi: pornește încet și accelerează; păstrează încheietura moale; ciocănelele aproape de câmp (înălțime mică). În tabul „Cântă”, ține apăsat pe un câmp pentru roll.</p>',
      demo(el) { miniPan(el, (a) => { a.ctl.append(btn('Ascultă un roll pe Sol4 (2 s)', () => { rollAt(67, A.now() + 0.05, 2, 14, 0.4); a.pan.flash(67); }, 'primary'), btn('Lovituri separate (aceeași durată)', () => { for (let i = 0; i < 4; i++) strike(67, { when: A.now() + 0.05 + i * 0.5 }); })); a.out.textContent = 'Sau ține apăsat degetul pe un câmp.'; }); } },
    { id: 'acorduri', title: 'Acorduri: terță și cvintă', level: 2, minutes: 8,
      html: '<p>Cu ambele ciocănele poți lovi <b>două note deodată</b>. Cele mai folositoare intervale: <b>terța</b> (de ex. Do–Mi = terță majoră; Do–Mi♭ = terță minoră) și <b>cvinta</b> (Do–Sol). Adăugând a treia notă (la cvintă, deasupra terței) obții acordul major sau minor.</p><p>Pe dispunerea simplificată, Do și Sol sunt vecine; Mi e mai departe. Caută pe hartă cum formează notele „triunghiul” acordului.</p>',
      demo(el) { miniPan(el, (a) => { const play = (ns, nm) => { a.pan.clear(); ns.forEach((m) => { strike(m, { gain: 0.4 }); a.pan.mark(m, 'lit'); a.pan.flash(m); }); a.out.textContent = nm; }; a.ctl.append(btn('Terță majoră (Do + Mi)', () => play([60, 64], 'Do + Mi'), 'primary'), btn('Cvintă (Do + Sol)', () => play([60, 67], 'Do + Sol')), btn('Acord Do major', () => play([60, 64, 67], 'Do – Mi – Sol')), btn('Acord Do minor', () => play([60, 63, 67], 'Do – Mi♭ (Re♯) – Sol; în dispunerea didactică: câmpul Re♯'))); }); } },
    { id: 'acompaniament', title: 'Melodie cu acompaniament', level: 2, minutes: 10,
      html: '<p>Cu o mână cânți melodia, cu cealaltă un bas simplu (rădăcina acordului) pe bătaia întâi a fiecărei măsuri. În tabul „Piese”, <i>Odă bucuriei</i> are un acompaniament simplificat în octava 4, sub melodia din octava 5.</p><p>Începe cu melodia singură, apoi adaugă basul. Păstrează tempoul egal.</p>',
      demo(el) { miniPan(el, (a) => { const mel = [['E5', 1], ['E5', 1], ['F5', 1], ['G5', 1]], items = []; mel.forEach(([n, d], i) => items.push({ t: i, n: M.midi(n), d, mark: true })); a.ctl.append(btn('Doar melodia', () => a.run(items.slice(), 90), 'primary'), btn('Melodia + bas Do', () => a.run(items.concat([{ t: 0, n: 60, d: 2, g: 0.4 }, { t: 2, n: 60, d: 2, g: 0.4 }]), 90))); a.out.textContent = 'Începutul din „Odă bucuriei”, cu și fără bas.'; }); } },
    { id: 'calypso', title: 'Ritm calypso simplificat', level: 3, minutes: 10,
      html: '<p>Muzica de pan din Trinidad și Tobago este strâns legată de calypso și de ritmuri sincopate. În tabul „Ritmuri” găsești un tipar <b>original</b>, simplificat, care sugerează acest balans (accente în afara bătăilor). Nu reproduce niciun ritm sau piesă anume.</p><p>Exercițiu: bas pe bătăile 1 și „și-ul” lui 2 (pași 0 și 6), acord pe contratimpi, melodia care „răspunde”.</p>',
      demo(el) { miniPan(el, (a) => { a.ctl.append(btn('Ascultă ritmul', () => { const items = []; for (let bar = 0; bar < 2; bar++) { const o = bar * 4; [0, 6, 8, 14].forEach((s) => items.push({ t: o + s / 4, n: 60, d: 0.5, g: 0.55 })); [3, 7, 11, 15].forEach((s) => [64, 67].forEach((m) => items.push({ t: o + s / 4, n: m, d: 0.5, g: 0.3 }))); [2, 5, 10, 13].forEach((s) => items.push({ t: o + s / 4, n: 72, d: 0.5, g: 0.4 })); } a.run(items, 90); }, 'primary')); a.out.textContent = 'Tipar original etichetat „calypso simplificat”.'; }); } },
  ];

  S.register({
    id: ID, name: 'Steelpan', family: 'Percuție',
    tagline: 'Toba de oțel din Trinidad și Tobago: note rotunde, lovite cu două ciocănele.',
    intro: 'Percuție melodică din oțel, cântată cu două ciocănele cu vârf de cauciuc. Aici înveți cu o dispunere simplificată, aranjată după cercul cvintelor.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'game', label: 'Game și acorduri', render: renderScales },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'ritmuri', label: 'Ritmuri', render: renderRhythm },
      { id: 'piese', label: 'Piese', render: renderPieces },
      { id: 'referinte', label: 'Referințe', render: renderRef },
    ],
  });
})();
