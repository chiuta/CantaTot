/* SPDX-License-Identifier: Apache-2.0 */
/* Oud — modul pentru „Școala de instrumente”. Lăută fără taste; acordaj ales: Do2–Fa2–La2–Re3–Sol3–Do4 (6 coruri, 11 coarde). */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'oud';

  /* ---------- stil ---------- */
  if (!document.getElementById('oud-style')) {
    const st = document.createElement('style'); st.id = 'oud-style';
    st.textContent = `
.oud-neck svg { display:block; width:100%; min-width:620px; height:auto; touch-action:manipulation; cursor:pointer; user-select:none; -webkit-user-select:none; }
.oud-neck text { font-family: var(--font-body); }
.oud-read { min-height:2.6em; font-weight:600; }
.oud-ctl { display:flex; flex-wrap:wrap; gap:10px 14px; align-items:end; }
.oud-ctl .field { min-width:0; }
.oud-chk { display:inline-flex; align-items:center; gap:8px; min-height:40px; font-weight:600; cursor:pointer; }
.oud-chk input { width:20px; height:20px; }
.oud-range { width:100%; min-height:40px; }
.oud-deg { display:flex; flex-wrap:wrap; gap:6px; }
.oud-deg .btn { min-width:56px; padding:6px 8px; line-height:1.15; }
.oud-deg .btn small { display:block; font-size:.68rem; font-weight:500; opacity:.8; }
.oud-deg .btn.hi { background:#e0a443; border-color:#e0a443; color:#14201e; }
.oud-steps { display:flex; flex-wrap:wrap; gap:4px; }
.oud-step { flex:1 1 40px; border:1px solid var(--stage-line); border-radius:8px; padding:6px 2px; text-align:center; color:#d9e2dd; min-width:40px; }
.oud-step b { display:block; font-size:1rem; }
.oud-step small { font-size:.66rem; color:#9db0aa; }
.oud-step.q { background:#1d3a44; border-color:#7ec8e3; }
.oud-step.aug { background:#3a2e17; border-color:#e0a443; }
.oud-cells { display:grid; grid-template-columns:repeat(8,minmax(0,1fr)); gap:4px; }
.oud-cell { border:1px solid var(--stage-line); border-radius:8px; min-height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center; font-weight:800; color:#d9e2dd; line-height:1.1; font-size:.95rem; }
.oud-cell small { font-size:.62rem; font-weight:600; color:#9db0aa; }
.oud-cell.D { border-color:#e0a443; }
.oud-cell.T { border-color:#7ec8e3; }
.oud-cell.rest { color:#55665f; }
.oud-cell.on { background:#e0a443; border-color:#e0a443; color:#14201e; }
.oud-cell.on small { color:#14201e; }
.oud-tap { min-height:84px; font-size:1.15rem; width:100%; touch-action:manipulation; }
.oud-two { display:grid; gap:16px; grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)); align-items:start; }
.oud-big { font:800 1.5rem var(--font-display); }
.oud-opts { display:grid; gap:8px; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); }
.oud-opts .btn { min-height:56px; }
.oud-opts .btn.right { border-color:var(--good); box-shadow:inset 0 0 0 2px var(--good); }
.oud-opts .btn.wrong { border-color:var(--bad); box-shadow:inset 0 0 0 2px var(--bad); }
.oud-notes { display:flex; flex-wrap:wrap; gap:6px; }
.oud-notes span { padding:4px 10px; border-radius:999px; border:1px solid var(--line); font-weight:700; font-size:.9rem; }
.oud-notes span small { font-weight:500; color:var(--muted); }
.oud-notes span.hi { background:var(--brass); border-color:var(--brass); color:var(--paper); }
.oud-parts { display:grid; gap:14px; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); align-items:start; }
.oud-parts svg { width:100%; height:auto; display:block; }
.oud-plist { display:flex; flex-wrap:wrap; gap:6px; }
.oud-plist .btn[aria-pressed="true"] { background:var(--brass); border-color:var(--brass); color:var(--paper); }
.oud-pgroup.hl { fill:#e0a443 !important; stroke:#e0a443 !important; }
.oud-tbl { border-collapse:collapse; width:100%; min-width:420px; font-size:.92rem; }
.oud-tbl th, .oud-tbl td { border-bottom:1px solid var(--line); padding:6px 10px 6px 0; text-align:left; white-space:nowrap; }
.oud-mode { display:flex; flex-wrap:wrap; gap:8px; }
`;
    document.head.appendChild(st);
  }

  /* ---------- utilitare ---------- */
  const active = new Set();
  function stopAll() { active.forEach((f) => { try { f(); } catch (e) {} }); active.clear(); }
  function reg(fn) { active.add(fn); S.onLeave(stopAll); return fn; }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const btn = (label, fn, cls) => h('button.btn' + (cls || ''), { type: 'button', onclick: fn }, label);
  function sel(label, opts, val, onchange) {
    const s = h('select.input', { 'aria-label': label, onchange: () => onchange(s.value) }, opts.map((o) => h('option', { value: o.v, selected: String(o.v) === String(val) }, o.t)));
    return h('label.field', label, s);
  }
  function chk(label, val, onchange) {
    const i = h('input', { type: 'checkbox', checked: !!val, onchange: () => onchange(i.checked) });
    return h('label.oud-chk', i, label);
  }
  const rng = (min, max, val, step, label, oninput) => { const r = h('input.oud-range', { type: 'range', min, max, value: val, step: step || 1, 'aria-label': label, oninput: () => oninput(+r.value) }); return r; };

  /* ---------- coruri și acordaj ---------- */
  // 6 coruri; corul 1 (grav) este simplu, celelalte cinci sunt duble: 1 + 5×2 = 11 coarde.
  const COURSES = [
    { nr: 1, midi: M.midi('C2'), dbl: false }, { nr: 2, midi: M.midi('F2'), dbl: true }, { nr: 3, midi: M.midi('A2'), dbl: true },
    { nr: 4, midi: M.midi('D3'), dbl: true }, { nr: 5, midi: M.midi('G3'), dbl: true }, { nr: 6, midi: M.midi('C4'), dbl: true },
  ];
  const cLabel = (ci) => 'Cor ' + COURSES[ci].nr + ' · ' + M.ro(COURSES[ci].midi) + COURSES[ci].midi_oct;
  COURSES.forEach((c) => { c.midi_oct = Math.floor(c.midi / 12) - 1; });
  const cName = (ci) => M.ro(COURSES[ci].midi) + COURSES[ci].midi_oct + ' (' + M.name(COURSES[ci].midi) + ')';

  // Nume pentru o înălțime cu microtonuri: ↓ = 50 cenți mai jos decât nota naturală, ↑ = 50 cenți mai sus.
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  function nm(m) {
    const q = Math.round(m * 2) / 2, base = Math.floor(q);
    if (q === base) return M.ro(base);
    return NAT.includes((base + 1) % 12) ? M.ro(base + 1) + '↓' : M.ro(base) + '↑';
  }

  // Un cor = două coarde ciupite aproape simultan, a doua ușor dezacordată (cca 4 cenți). Returnează mânerele (pentru oprire).
  function pluckM(m, o) {
    o = o || {};
    const f = hz(m), t = o.when || 0, g = o.gain == null ? 0.4 : o.gain, dur = o.dur || 1.6, b = o.bright == null ? 0.35 : o.bright;
    const hs = [A.pluck(f, { when: t, dur, gain: g, bright: b })];
    if (!o.single) hs.push(A.pluck(f * Math.pow(2, (o.detune == null ? 4 : o.detune) / 1200), { when: (t || A.now()) + 0.012, dur, gain: g * 0.8, bright: Math.min(1, b + 0.05) }));
    return hs;
  }
  // Redă o listă [{t (s), m (midi, poate fracționar), dur, gain, idx}]. onHi(item) la momentul notei.
  function timeline(items, o) {
    o = o || {};
    const t0 = A.now() + 0.08, hs = [], tm = []; let done = false;
    items.forEach((it) => {
      pluckM(it.m, { when: t0 + it.t, dur: it.dur || 1.8, gain: it.gain, single: it.single, bright: it.bright }).forEach((x) => hs.push(x));
      if (o.onHi) tm.push(setTimeout(() => o.onHi(it), Math.max(0, (t0 + it.t - A.now()) * 1000)));
    });
    const last = items.reduce((a, it) => Math.max(a, it.t), 0);
    const fin = () => { if (done) return; done = true; if (o.onEnd) o.onEnd(); };
    tm.push(setTimeout(fin, (last + 0.9) * 1000 + 100));
    const tl = { stop() { if (done) return; done = true; tm.forEach(clearTimeout); hs.forEach((x) => { try { x.stop(); } catch (e) {} }); if (o.onEnd) o.onEnd(); } };
    reg(tl.stop);
    return tl;
  }

  /* ---------- maqamuri (date) ---------- */
  // offs = cenți față de tonică; ↓ = „semibemol” (aprox. 50 cenți mai jos decât nota naturală; intonația exactă variază regional, ~30–60 cenți).
  const MQ = {
    rast: {
      name: 'Rast', offs: [0, 200, 350, 500, 700, 900, 1050, 1200],
      tonics: [
        { id: 'do', label: 'Do (Do3)', midi: 48, names: ['Do', 'Re', 'Mi↓', 'Fa', 'Sol', 'La', 'Si↓', 'Do'] },
        { id: 'sol', label: 'Sol (Sol3)', midi: 55, names: ['Sol', 'La', 'Si↓', 'Do', 'Re', 'Mi', 'Fa♯↓', 'Sol'] },
      ],
      info: 'Maqam-ul de bază. Treptele a 3-a și a 7-a sunt „neutre”: la mijloc între minor și major (aprox. 350 și 1050 cenți față de tonică).',
    },
    hijaz: {
      name: 'Hijaz', offs: [0, 100, 400, 500, 700, 800, 1000, 1200],
      tonics: [
        { id: 're', label: 'Re (Re3, coardă liberă)', midi: 50, names: ['Re', 'Mi♭', 'Fa♯', 'Sol', 'La', 'Si♭', 'Do', 'Re'] },
        { id: 'sol', label: 'Sol (Sol3)', midi: 55, names: ['Sol', 'La♭', 'Si', 'Do', 'Re', 'Mi♭', 'Fa', 'Sol'] },
      ],
      info: 'Se recunoaște după secunda mărită (300 cenți) dintre treptele a 2-a și a 3-a: Mi♭ → Fa♯ pe Re.',
    },
    nahawand: {
      name: 'Nahawand', offs: [0, 200, 300, 500, 700, 800, 1000, 1200],
      tonics: [
        { id: 'do', label: 'Do (Do3)', midi: 48, names: ['Do', 'Re', 'Mi♭', 'Fa', 'Sol', 'La♭', 'Si♭', 'Do'] },
        { id: 're', label: 'Re (Re3, coardă liberă)', midi: 50, names: ['Re', 'Mi', 'Fa', 'Sol', 'La', 'Si♭', 'Do', 'Re'] },
      ],
      info: 'Aproximativ echivalentul gamei minore naturale (aici în forma de bază; există variante la urcare/coborâre, de aflat cu profesorul).',
    },
  };
  const MQKEYS = ['rast', 'hijaz', 'nahawand'];
  function scaleOf(key, ti) {
    const q = MQ[key], t = q.tonics[ti] || q.tonics[0];
    return { key, q, t, items: q.offs.map((o, i) => ({ off: o, midi: t.midi + o / 100, name: t.names[i], idx: i })) };
  }
  // Compară o înălțime cu treptele scării (indiferent de octavă). Returnează {item, dev (cenți)} sau null dacă e departe.
  function nearestDeg(sc, m) {
    let best = null;
    sc.items.slice(0, 7).forEach((it) => {
      let d = ((((m - sc.t.midi) * 100 - it.off) % 1200) + 1800) % 1200 - 600;
      if (!best || Math.abs(d) < Math.abs(best.dev)) best = { item: it, dev: d };
    });
    return best && Math.abs(best.dev) <= 60 ? best : null;
  }
  const devText = (d) => (Math.abs(d) <= 10 ? 'în intonație (±10 cenți)' : (d > 0 ? 'cu ' + Math.round(d) + ' cenți prea sus' : 'cu ' + Math.round(-d) + ' cenți prea jos'));

  /* ---------- gâtul fără taste ---------- */
  const MAXC = 700, FR = 1 - Math.pow(2, -MAXC / 1200);
  const c2f = (c) => (1 - Math.pow(2, -c / 1200)) / FR;
  const f2c = (f) => -1200 * Math.log2(1 - f * FR);

  // opts: {courses:[indici sus→jos], markers(): [{midi,name,tonic}], assist(): bool, onPlay(info)}
  function neck(opts) {
    const W = 920, NUT = 104, END = 900, rowH = 44, top = 26, cs = opts.courses || [5, 4, 3, 2, 1, 0];
    const H = top + cs.length * rowH + 10;
    const wrap = h('div.oud-neck'); let finger = null;
    const X = (c) => NUT + c2f(Math.max(0, c)) * (END - NUT);
    function draw() {
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gâtul fără taste al oud-ului, cu ' + cs.length + ' coruri">';
      s += '<rect x="' + NUT + '" y="' + (top - 6) + '" width="' + (END - NUT) + '" height="' + (cs.length * rowH + 6) + '" rx="6" fill="#22332f" stroke="#3d524c"/>';
      for (let k = 1; k <= 7; k++) s += '<line x1="' + X(k * 100) + '" y1="' + (top - 6) + '" x2="' + X(k * 100) + '" y2="' + (top + cs.length * rowH) + '" stroke="#3d524c" stroke-dasharray="3 5"/><text x="' + X(k * 100) + '" y="' + (top - 10) + '" font-size="11" text-anchor="middle" fill="#7f938c">' + k * 100 + ' ¢</text>';
      s += '<line x1="' + NUT + '" y1="' + (top - 6) + '" x2="' + NUT + '" y2="' + (top + cs.length * rowH) + '" stroke="#d9e2dd" stroke-width="5"/>';
      const mks = (opts.markers && opts.markers()) || [];
      cs.forEach((ci, i) => {
        const y = top + i * rowH + rowH / 2, c = COURSES[ci];
        s += '<text x="6" y="' + (y + 4) + '" font-size="12" font-weight="700" fill="#d9e2dd">Cor ' + c.nr + ' · ' + M.ro(c.midi) + c.midi_oct + '</text>';
        if (c.dbl) s += '<line x1="' + (NUT - 8) + '" y1="' + (y - 2.5) + '" x2="' + END + '" y2="' + (y - 2.5) + '" stroke="#b8c7c1" stroke-width="1.4"/><line x1="' + (NUT - 8) + '" y1="' + (y + 2.5) + '" x2="' + END + '" y2="' + (y + 2.5) + '" stroke="#b8c7c1" stroke-width="1.4"/>';
        else s += '<line x1="' + (NUT - 8) + '" y1="' + y + '" x2="' + END + '" y2="' + y + '" stroke="#b8c7c1" stroke-width="2.4"/>';
        mks.forEach((mk) => {
          const cc = (mk.midi - c.midi) * 100;
          if (cc < -0.5 || cc > MAXC + 0.5) return;
          const micro = Math.abs(mk.midi * 100 % 100) > 1 && Math.abs(mk.midi * 100 % 100) < 99;
          s += '<circle cx="' + X(cc) + '" cy="' + y + '" r="14" fill="' + (mk.tonic ? '#e0a443' : micro ? '#7ec8e3' : '#6fd3a0') + '" fill-opacity="0.92"/><text x="' + X(cc) + '" y="' + (y + 3.5) + '" font-size="10" font-weight="800" text-anchor="middle" fill="#14201e">' + mk.name + '</text>';
        });
        if (finger && finger.i === i) s += '<circle cx="' + X(finger.c) + '" cy="' + y + '" r="18" fill="none" stroke="#fff" stroke-width="2.5"/>';
      });
      wrap.innerHTML = s + '</svg>';
    }
    wrap.addEventListener('pointerdown', (e) => {
      const svg = wrap.querySelector('svg'), r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
      const i = Math.max(0, Math.min(cs.length - 1, Math.floor((y - top) / rowH))), ci = cs[i];
      let c = x <= NUT ? 0 : Math.min(MAXC, Math.max(0, f2c(Math.min(1, (x - NUT) / (END - NUT)))));
      let snapped = false;
      if (opts.assist && opts.assist()) {
        let best = null;
        ((opts.markers && opts.markers()) || []).forEach((mk) => { const cc = (mk.midi - COURSES[ci].midi) * 100; if (cc >= 0 && cc <= MAXC && (!best || Math.abs(cc - c) < Math.abs(best - c))) best = cc; });
        if (best != null && Math.abs(best - c) <= 30) { c = best; snapped = true; }
      }
      finger = { i, c }; draw();
      const midi = COURSES[ci].midi + c / 100;
      pluckM(midi, { gain: 0.45, dur: 1.8 });
      if (opts.onPlay) opts.onPlay({ ci, c, midi, snapped });
    });
    draw();
    return { el: h('div.scroll-x', wrap), draw };
  }

  const nameWithOct = (m) => nm(m);
  function readoutFor(info, sc) {
    const base = cLabel(info.ci) + ': ' + Math.round(info.c) + ' ¢ față de coarda liberă';
    const nd = sc && nearestDeg(sc, info.midi);
    if (nd) return base + ' → ' + nd.item.name + ' (' + devText(nd.dev) + ')';
    return base + ' → ≈ ' + nameWithOct(info.midi) + (sc ? ' (în afara treptelor ' + sc.q.name + ')' : '');
  }

  /* ---------- panou maqam (scară + intervale + ascultare) ---------- */
  function maqamPanel(el, o) {
    o = o || {};
    let key = o.key || S.store.get('oud.mq', 'rast'), ti = 0, drone = null, tl = null;
    if (!MQ[key]) key = 'rast';
    const box = h('div.stage'), body = h('div.col'), degs = h('div.oud-deg'), steps = h('div.oud-steps'), info = h('p.small.muted');
    const dronBtn = btn('Tonica ținută (drone): oprită', () => { toggleDrone(); }), mkBtns = h('div.row');
    function stopDrone() { if (drone) { try { drone.stop(); } catch (e) {} drone = null; dronBtn.textContent = 'Tonica ținută (drone): oprită'; dronBtn.setAttribute('aria-pressed', 'false'); } }
    function toggleDrone() {
      if (drone) { stopDrone(); return; }
      const sc = scaleOf(key, ti), f = hz(sc.t.midi - 12);
      const a = A.tone(f, { type: 'triangle', dur: null, gain: 0.10, attack: 0.15, release: 0.3, cutoff: 1400 }), b = A.tone(f * 2 * 1.0015, { type: 'sine', dur: null, gain: 0.05, attack: 0.2, release: 0.3 });
      drone = { stop() { a.stop(); b.stop(); } }; reg(stopDrone);
      dronBtn.textContent = 'Tonica ținută (drone): pornită'; dronBtn.setAttribute('aria-pressed', 'true');
    }
    function stopTl() { if (tl) { tl.stop(); tl = null; } }
    function play(order, gap, temp) {
      stopTl(); const sc = scaleOf(key, ti);
      tl = timeline(order.map((k, n) => ({ t: n * gap, m: temp ? Math.round(sc.items[k].midi) : sc.items[k].midi, idx: k, dur: gap * 2.2 })), {
        onHi: (it) => [...degs.children].forEach((b, j) => b.classList.toggle('hi', j === it.idx)),
        onEnd: () => [...degs.children].forEach((b) => b.classList.remove('hi')),
      });
    }
    function build() {
      const sc = scaleOf(key, ti), q = sc.q;
      S.store.set('oud.mq', key);
      degs.replaceChildren(...sc.items.map((it, k) => h('button.btn', { type: 'button', 'aria-label': 'Redă ' + it.name, onclick: () => { stopTl(); pluckM(it.midi, { gain: 0.45 }); } }, it.name, h('small', it.off + ' ¢'))));
      steps.replaceChildren(...sc.items.slice(0, 7).map((it, k) => {
        const d = q.offs[k + 1] - q.offs[k];
        return h('div.oud-step' + (d === 150 ? '.q' : d === 300 ? '.aug' : ''), { style: { flexGrow: String(d) } }, h('b', String(d)), h('small', it.name + '–' + sc.items[k + 1].name));
      }));
      info.textContent = q.info;
      const hasMicro = q.offs.some((x) => x % 100 !== 0);
      mkBtns.replaceChildren(...[
        btn('Urcă', () => play([0, 1, 2, 3, 4, 5, 6, 7], 0.55), '.primary'),
        btn('Coboară', () => play([7, 6, 5, 4, 3, 2, 1, 0], 0.55)),
        btn('Urcă și coboară', () => play([0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0], 0.5)),
        hasMicro ? btn('Aceeași scară „temperată” (fără microtonuri)', () => play([0, 1, 2, 3, 4, 5, 6, 7], 0.55, true)) : null,
        dronBtn].filter(Boolean));
    }
    const ctl = h('div.oud-ctl');
    function controls() {
      ctl.replaceChildren(...[
        o.key ? null : sel('Maqam', MQKEYS.map((k) => ({ v: k, t: MQ[k].name })), key, (v) => { key = v; ti = 0; stopTl(); stopDrone(); controls(); build(); }),
        sel('Tonica', MQ[key].tonics.map((t, i) => ({ v: i, t: t.label })), ti, (v) => { ti = +v; stopTl(); stopDrone(); build(); })].filter(Boolean));
    }
    controls(); build();
    body.append(ctl, h('div.small.muted', 'Intervalele dintre trepte, în cenți (100 cenți = un semiton temperat). Albastru = 150 cenți (sfert de ton în plus față de semiton); auriu = secundă mărită (300 cenți).'), steps, degs, mkBtns, info,
      h('p.small.muted', 'Semibemolul (↓) este aproximativ 50 de cenți sub nota naturală; în practică variază regional (cam 30–60 cenți), așa că ascultă și potrivește după ureche.'));
    box.append(body); el.append(box);
    reg(() => { stopTl(); });
  }

  /* ---------- ritm: Maqsum ---------- */
  const PAT = ['D', 'T', '', 'T', 'D', '', 'T', ''];
  const COUNT = ['1', 'și', '2', 'și', '3', 'și', '4', 'și'];
  function dum(t, g) { g = g == null ? 1 : g; A.tone(95, { type: 'sine', when: t, dur: 0.2, gain: 0.7 * g, glideFrom: 170, attack: 0.003, release: 0.1 }); A.noise({ when: t, dur: 0.05, gain: 0.12 * g, filter: 'lowpass', freq: 400 }); }
  function tek(t, g) { g = g == null ? 1 : g; A.noise({ when: t, dur: 0.07, gain: 0.35 * g, filter: 'bandpass', freq: 3200, q: 1.5 }); A.tone(1500, { when: t, dur: 0.05, type: 'triangle', gain: 0.1 * g, release: 0.04 }); }
  function hit(type, t, mode, g) {
    if (mode === 'oud') { if (type === 'D') pluckM(COURSES[0].midi, { when: t, gain: 0.5 * (g || 1), single: true, dur: 1.0 }); else pluckM(COURSES[4].midi, { when: t, gain: 0.3 * (g || 1), bright: 0.7, dur: 0.7 }); }
    else if (type === 'D') dum(t, g); else tek(t, g);
  }

  function rhythmPanel(el) {
    let bpm = S.store.get('oud.bpm', 80), mode = 'perc', muteD = false, muteT = false, click = true;
    const box = h('div.stage'), cells = h('div.oud-cells');
    PAT.forEach((p, i) => cells.append(h('div.oud-cell' + (p ? '.' + p : '.rest'), { 'aria-label': p ? (p === 'D' ? 'dum' : 'tek') : 'pauză' }, p === 'D' ? 'dum' : p === 'T' ? 'tek' : '–', h('small', COUNT[i]))));
    const light = (s) => [...cells.children].forEach((c, i) => c.classList.toggle('on', i === s));
    const m = S.metronome({
      bpm, steps: 8, stepsPerBeat: 2, click: true,
      onSchedule(step, t) { const p = PAT[step]; if (p && !(p === 'D' && muteD) && !(p === 'T' && muteT)) hit(p, t, mode); },
      onStep: light,
      onStop() { light(-1); go.textContent = 'Pornește Maqsum'; go.setAttribute('aria-pressed', 'false'); },
    });
    m.click = true;
    const go = btn('Pornește Maqsum', () => { m.click = click; const on = m.toggle(); if (on) { go.textContent = 'Oprește'; go.setAttribute('aria-pressed', 'true'); } }, '.primary');
    const tl = h('span.num', bpm + ' BPM');
    const r = rng(40, 140, bpm, 1, 'Tempo (bătăi pe minut)', (v) => { bpm = v; m.bpm = v; tl.textContent = v + ' BPM'; S.store.set('oud.bpm', v); });
    reg(() => m.stop());
    box.append(
      h('div.small.muted', 'Maqsum în 4/4: dum tek – tek dum – tek –  (8 pași de optime; „–” = pauză)'), cells,
      h('div.row', go, h('div.col', { style: { flex: '1 1 200px', gap: '4px' } }, h('div.row', 'Tempo ', tl), r)),
      h('div.oud-ctl',
        sel('Sunet', [{ v: 'perc', t: 'Percuție (dum/tek)' }, { v: 'oud', t: 'Pe oud (dum = Do2, tek = Sol3)' }], mode, (v) => { mode = v; }),
        chk('Metronom pe timpi', click, (v) => { click = v; m.click = v; }),
        chk('Fără „dum” (îl cânți tu)', false, (v) => { muteD = v; }),
        chk('Fără „tek” (îl cânți tu)', false, (v) => { muteT = v; })));
    el.append(box);
  }

  /* ---------- fraze originale ---------- */
  // [cenți față de tonică, durată în timpi]. Toate sunt exerciții ORIGINALE, create pentru această școală.
  const PHRASES = [
    { id: 'p1', title: 'Fraza 1 · Rast, „Mică plimbare”', key: 'rast', ti: 0, bpm: 72, tag: 'exercițiu original, maqam Rast pe Do', notes: [[0, 1], [200, 1], [350, 1], [500, 1], [700, 2], [500, 1], [350, 1], [500, 1], [350, 1], [200, 1], [350, 1], [200, 1], [0, 3]] },
    { id: 'p2', title: 'Fraza 2 · Hijaz, „Secunda mărită”', key: 'hijaz', ti: 0, bpm: 68, tag: 'exercițiu original, maqam Hijaz pe Re', notes: [[0, 2], [100, 1], [400, 1], [500, 2], [400, 1], [100, 1], [400, 1], [500, 1], [700, 2], [400, 1], [100, 1], [0, 2]] },
    { id: 'p3', title: 'Fraza 3 · Nahawand, „Seară”', key: 'nahawand', ti: 0, bpm: 70, tag: 'exercițiu original, maqam Nahawand pe Do', notes: [[0, 1], [200, 1], [300, 2], [500, 1], [300, 1], [200, 1], [0, 1], [700, 2], [500, 1], [300, 1], [200, 1], [300, 1], [0, 2]] },
  ];
  function phraseCard(p) {
    const sc = scaleOf(p.key, p.ti), card = h('div.card.col'), chips = h('div.oud-notes');
    let bpm = p.bpm, withR = true, tl = null;
    const nameOf = (c) => { const k = sc.q.offs.indexOf(c); return k >= 0 ? sc.t.names[k] : nm(sc.t.midi + c / 100); };
    p.notes.forEach(([c, d]) => chips.append(h('span', nameOf(c), h('small', ' ' + d))));
    const go = btn('Ascultă', () => { if (tl) { tl.stop(); return; } start(); }, '.primary');
    function start() {
      const spb = 60 / bpm; let t = 0; const items = [];
      p.notes.forEach(([c, d], i) => { items.push({ t: t * spb, m: sc.t.midi + c / 100, dur: d * spb * 1.6 + 0.4, idx: i }); t += d; });
      const bars = Math.ceil(t / 4);
      const t0 = A.now() + 0.08;
      if (withR) for (let b = 0; b < bars; b++) PAT.forEach((x, i) => { if (x) hit(x, t0 + (b * 4 + i / 2) * spb, 'perc', 0.55); });
      go.textContent = 'Oprește';
      tl = timeline(items, {
        onHi: (it) => [...chips.children].forEach((c, j) => c.classList.toggle('hi', j === it.idx)),
        onEnd: () => { tl = null; go.textContent = 'Ascultă'; [...chips.children].forEach((c) => c.classList.remove('hi')); },
      });
    }
    const lab = h('span.num', bpm + ' BPM');
    card.append(h('div.row', h('h3', p.title), h('span.chip', 'ORIGINAL')), h('p.small.muted', p.tag + '. Numărul mic = durata în timpi (4/4). Semibemolul ↓ ≈ 50 cenți sub nota naturală.'), chips,
      h('div.row', go, chk('Cu Maqsum (percuție)', true, (v) => { withR = v; }), h('div.row', { style: { flex: '1 1 180px' } }, rng(50, 110, bpm, 1, 'Tempo', (v) => { bpm = v; lab.textContent = v + ' BPM'; }), lab)));
    return card;
  }

  /* ---------- antrenament ---------- */
  function trainEar(el) {
    const best = S.store.get('oud.best.ureche', 0);
    let sc = { ok: 0, n: 0, streak: 0, best }, cur = null, answered = false, tl = null;
    const stat = h('div.small.muted'), fb = h('div.oud-read'), opts = h('div.oud-opts');
    const stage = h('div.stage');
    const upd = () => { stat.textContent = 'Scor: ' + sc.ok + ' / ' + sc.n + ' · serie: ' + sc.streak + ' · record serie: ' + sc.best; };
    function playQ() {
      if (tl) tl.stop();
      const offs = MQ[cur].offs;
      tl = timeline(offs.map((o, i) => ({ t: i * 0.5, m: 48 + o / 100, dur: 1.2 })).concat([{ t: 8 * 0.5 + 0.5, m: 48 + offs[0] / 100 }]), { onEnd: () => { tl = null; } });
    }
    function next() {
      cur = MQKEYS[Math.floor(Math.random() * 3)]; answered = false; fb.textContent = 'Ascultă scara (toate pornesc de pe Do) și alege maqam-ul.';
      [...opts.children].forEach((b) => b.classList.remove('right', 'wrong'));
      nb.textContent = 'Mai ascult'; playQ();
    }
    MQKEYS.forEach((k) => opts.append(h('button.btn', { type: 'button', onclick: (e) => {
      if (!cur || answered) return; answered = true; sc.n++;
      if (k === cur) { sc.ok++; sc.streak++; if (sc.streak > sc.best) { sc.best = sc.streak; S.store.set('oud.best.ureche', sc.best); } e.currentTarget.classList.add('right'); fb.textContent = 'Corect: ' + MQ[cur].name + '. ' + MQ[cur].info; }
      else { sc.streak = 0; e.currentTarget.classList.add('wrong'); [...opts.children].forEach((b, i) => { if (MQKEYS[i] === cur) b.classList.add('right'); }); fb.textContent = 'A fost ' + MQ[cur].name + '. ' + MQ[cur].info; }
      upd(); nb.textContent = 'Întrebarea următoare';
    } }, MQ[k].name)));
    const nb = btn('Începe: ascultă o scară', () => { if (!cur || answered) next(); else playQ(); }, '.primary');
    const nb2 = btn('Altă întrebare', () => next());
    stage.append(h('div.oud-big', 'Recunoaște maqam-ul după ureche'), h('p.small.muted', 'Indiciu: Hijaz are un salt mare (secunda mărită) la început; Rast are treapta a 3-a „la mijloc”; Nahawand sună ca un minor.'), h('div.row', nb, nb2), opts, fb, stat);
    upd(); el.append(stage);
  }
  function trainMicro(el) {
    const best = S.store.get('oud.best.micro', 0);
    let sc = { ok: 0, n: 0, streak: 0, best }, cur = null, answered = false;
    const stat = h('div.small.muted'), fb = h('div.oud-read'), opts = h('div.oud-opts'), stage = h('div.stage');
    const upd = () => { stat.textContent = 'Scor: ' + sc.ok + ' / ' + sc.n + ' · serie: ' + sc.streak + ' · record serie: ' + sc.best; };
    const Q = [{ deg: 'Mi', base: 52, names: ['Mi♭', 'Mi↓', 'Mi'] }, { deg: 'Si', base: 59, names: ['Si♭', 'Si↓', 'Si'] }];
    const OFFS = [-100, -50, 0];
    function play() { if (!cur) return; const t = A.now() + 0.05; pluckM(48, { when: t, gain: 0.45 }); pluckM(cur.q.base + OFFS[cur.i] / 100, { when: t + 0.9, gain: 0.5, dur: 2 }); }
    function next() {
      cur = { q: Q[Math.floor(Math.random() * 2)], i: Math.floor(Math.random() * 3) }; answered = false;
      opts.replaceChildren(...OFFS.map((o, i) => h('button.btn', { type: 'button', onclick: (e) => {
        if (answered) return; answered = true; sc.n++;
        if (i === cur.i) { sc.ok++; sc.streak++; if (sc.streak > sc.best) { sc.best = sc.streak; S.store.set('oud.best.micro', sc.best); } e.currentTarget.classList.add('right'); fb.textContent = 'Corect: ' + cur.q.names[i] + '.'; }
        else { sc.streak = 0; e.currentTarget.classList.add('wrong'); opts.children[cur.i].classList.add('right'); fb.textContent = 'Era ' + cur.q.names[cur.i] + '. Diferențele dintre variante sunt de 50 cenți: ascultă din nou.'; }
        upd(); pluckM(48, { gain: 0.3 }); // reper
        play();
      } }, cur.q.names[i], h('br'), h('small', o50(i)))));
      fb.textContent = 'Ai auzit Do, apoi o notă. Care variantă a treptei ' + cur.q.deg + ' era?';
      play();
    }
    const o50 = (i) => (i === 0 ? 'bemol (−100 ¢)' : i === 1 ? 'semibemol (−50 ¢)' : 'natural (0 ¢)');
    const nb = btn('Începe / întrebare nouă', () => next(), '.primary'), again = btn('Ascultă din nou', () => play());
    stage.append(h('div.oud-big', 'Intonația microtonului'), h('p.small.muted', 'Se aude Do, apoi treapta a 3-a sau a 7-a în una din cele trei variante. „Semibemol” = aproximativ 50 cenți sub natural; în practică variază regional.'), h('div.row', nb, again), opts, fb, stat);
    upd(); el.append(stage);
  }
  function trainRhythm(el) {
    const best = S.store.get('oud.best.ritm', 0);
    let m = null, n = 0, exp = [], taps = [], testing = false, model = true, tmo = null, bestPct = best;
    const stage = h('div.stage'), fb = h('div.oud-read'), stat = h('div.small.muted'), cells = h('div.oud-cells');
    PAT.forEach((p) => cells.append(h('div.oud-cell' + (p ? '.' + p : '.rest'), p === 'D' ? 'dum' : p === 'T' ? 'tek' : '–')));
    const light = (s) => [...cells.children].forEach((c, i) => c.classList.toggle('on', i === s));
    const upd = () => { stat.textContent = 'Cea mai bună precizie: ' + bestPct + '%'; };
    function tap(type) {
      const t = A.now(); hit(type, t + 0.005, 'perc', 0.9);
      if (testing) taps.push({ t, type });
    }
    function evaluate() {
      testing = false; let hits = 0, sum = 0; const used = new Set();
      exp.forEach((e) => {
        let bi = -1, bd = 0.16;
        taps.forEach((x, i) => { if (!used.has(i) && x.type === e.type && Math.abs(x.t - e.t) < bd) { bd = Math.abs(x.t - e.t); bi = i; } });
        if (bi >= 0) { used.add(bi); hits++; sum += taps[bi].t - e.t; }
      });
      const extra = taps.length - used.size, pct = Math.max(0, Math.round(100 * (hits - 0.5 * extra) / exp.length));
      const avg = hits ? Math.round(1000 * sum / hits) : 0;
      if (pct > bestPct) { bestPct = pct; S.store.set('oud.best.ritm', pct); }
      fb.textContent = 'Lovituri potrivite: ' + hits + ' din ' + exp.length + ', în plus: ' + extra + ' → precizie ' + pct + '%.' + (hits ? ' Abatere medie: ' + (avg > 0 ? '+' : '') + avg + ' ms (orientativ; include întârzierea dispozitivului).' : '');
      upd(); go.textContent = 'Încearcă din nou';
    }
    function startT() {
      if (m && m.running) { m.stop(); return; }
      n = 0; exp = []; taps = []; testing = true; fb.textContent = 'Un fundal de 2 timpi, apoi cântă Maqsum de două ori (dum / tek).';
      m = S.metronome({
        bpm: 72, steps: 8, stepsPerBeat: 2, click: true,
        onSchedule(step, t) {
          const k = n++;
          if (k >= 8 && k < 24 && PAT[step]) { exp.push({ t, type: PAT[step] }); if (model) hit(PAT[step], t, 'perc', 0.5); }
          if (k === 24) { m.stop(); tmo = setTimeout(evaluate, 300); }
        },
        onStep: light, onStop() { light(-1); if (n <= 24 && testing) { testing = false; go.textContent = 'Începe testul'; } },
      });
      go.textContent = 'Oprește'; m.start(); reg(() => { clearTimeout(tmo); tmo = null; if (m) m.stop(); });
    }
    const go = btn('Începe testul', () => { tmo = null; startT(); }, '.primary');
    const kd = (e) => { if (e.repeat) return; if (e.key === 'd' || e.key === 'D') tap('D'); else if (e.key === 'k' || e.key === 'K') tap('T'); };
    document.addEventListener('keydown', kd); reg(() => document.removeEventListener('keydown', kd));
    const bD = h('button.btn.primary.oud-tap', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap('D'); } }, 'DUM (tasta D)');
    const bT = h('button.btn.oud-tap', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap('T'); } }, 'TEK (tasta K)');
    stage.append(h('div.oud-big', 'Ritm: Maqsum'), h('p.small.muted', 'Maqsum: dum tek – tek dum – tek –'), cells, h('div.row', go, chk('Aud modelul în timpul testului', true, (v) => { model = v; })), h('div.oud-two', bD, bT), fb, stat);
    upd(); el.append(stage);
  }
  function trainTab(el) {
    const modes = [{ id: 'ear', t: 'Maqam după ureche', f: trainEar }, { id: 'micro', t: 'Intonația microtonului', f: trainMicro }, { id: 'rhythm', t: 'Ritm Maqsum', f: trainRhythm }];
    let cur = S.store.get('oud.trmode', 'ear');
    const bar = h('div.oud-mode'), area = h('div');
    function show(id) {
      stopAll(); cur = id; S.store.set('oud.trmode', id); area.replaceChildren();
      [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', String(modes[i].id === id)));
      modes.find((x) => x.id === id).f(area);
    }
    modes.forEach((x) => bar.append(h('button.btn', { type: 'button', onclick: () => show(x.id) }, x.t)));
    el.append(h('div.col', bar, area));
    show(modes.some((x) => x.id === cur) ? cur : 'ear');
  }

  /* ---------- taburi ---------- */
  function playTab(el) {
    let key = S.store.get('oud.mq', 'rast'), ti = 0, assist = S.store.get('oud.assist', true);
    if (!MQ[key]) key = 'rast';
    const read = h('div.oud-read', 'Atinge gâtul: poziția pe coardă dă înălțimea. Nu există taste, deci și între semitonuri există note.');
    const cur = () => scaleOf(key, ti);
    const nk = neck({
      markers: () => cur().items.map((it, i) => ({ midi: it.midi, name: it.name, tonic: i === 0 || i === 7 })),
      assist: () => assist,
      onPlay: (info) => { read.textContent = readoutFor(info, cur()) + (info.snapped ? ' · lipită de treaptă' : ''); },
    });
    const ctl = h('div.oud-ctl'), degs = h('div.oud-deg');
    function rebuild() {
      S.store.set('oud.mq', key);
      ctl.replaceChildren(
        sel('Maqam', MQKEYS.map((k) => ({ v: k, t: MQ[k].name })), key, (v) => { key = v; ti = 0; rebuild(); }),
        sel('Tonica', MQ[key].tonics.map((t, i) => ({ v: i, t: t.label })), ti, (v) => { ti = +v; rebuild(); }),
        chk('Intonație ajutată (lipește de trepte)', assist, (v) => { assist = v; S.store.set('oud.assist', v); }));
      degs.replaceChildren(...cur().items.map((it) => h('button.btn', { type: 'button', onclick: () => pluckM(it.midi, { gain: 0.45 }) }, it.name, h('small', it.off + ' ¢'))));
      nk.draw();
    }
    rebuild();
    el.append(h('div.col',
      h('div.stage', ctl, nk.el, read,
        h('div.small.muted', 'Cercuri: auriu = tonica, verde = notă obișnuită, albastru = microton (semibemol, aprox. −50 ¢). Liniile punctate de la 100 la 700 ¢ sunt doar repere de măsurare, nu taste. Fiecare cor sună dublu, ușor dezacordat.')),
      h('div.card.col', h('h3', 'Scara pe butoane'), h('p.small.muted', 'Aceleași trepte, cântate direct (cifra = cenți față de tonică).'), degs)));
  }
  function maqamTab(el) { maqamPanel(el); }
  function rhythmTab(el) {
    rhythmPanel(el);
    el.append(h('div.card.col', { style: { marginTop: '16px' } }, h('h3', 'Cum îl exersezi'),
      h('ol', h('li', 'Pornește cu 60–70 BPM și numără cu voce tare „1 și 2 și 3 și 4 și”.'), h('li', 'Rostește „dum tek – tek dum – tek –” cu ritmul.'), h('li', 'Apoi bifează „Fără dum” sau „Fără tek”: tu lovești partea lipsă.'), h('li', 'La final, cântă ritmul pe o coardă liberă, cu pana (jos-sus alternat), apoi pe notele unui maqam.')),
      h('p.small.muted', 'Saidi și alte ritmuri nu sunt tratate aici; cere-le profesorului.')));
  }
  function pieceTab(el) {
    el.append(h('div.col', h('p.muted', 'Trei fraze scurte, ORIGINALE, create pentru exercițiu (nu sunt melodii tradiționale). Ascultă, apoi cântă-le pe oud, treaptă cu treaptă, cu intonație după ureche.'), PHRASES.map(phraseCard)));
  }

  /* ---------- lecții ---------- */
  const P = (s) => '<p>' + s + '</p>';
  const lessons = [
    {
      id: 'instrument', title: 'Instrumentul și părțile lui', level: 1, minutes: 7,
      html: P('Oud-ul este o lăută cu cutie bombată, cu spatele în formă de pară, cu <b>gât scurt, fără taste</b> și cu capul de coarde îndoit pe spate. Este instrumentul de bază al muzicii arabe și turce, și este considerat un strămoș al lăutei europene.') +
        '<ul><li><b>Cutia de rezonanță</b>: bombată, în formă de pară, din lamele subțiri de lemn.</li><li><b>Fața (tabla)</b> cu una sau mai multe rozete (deschideri decorative).</li><li><b>Podul</b>: lipit pe față; coardele se leagă direct de el.</li><li><b>Gâtul</b>: scurt și neted, fără taste.</li><li><b>Capul de coarde</b>: îndoit spre spate, cu cheile (cuiele) de acordaj.</li><li><b>11 coarde în 6 coruri</b> (un cor grav simplu și cinci coruri duble), în varianta arabă uzuală.</li></ul>' +
        P('Apasă pe numele unei părți ca să o vezi evidențiată. Schema este simplificată.'),
      demo(el) {
        const PARTS = [
          ['cutia', 'Cutia de rezonanță', 'Corpul bombat, în formă de pară. Aerul din interior amplifică vibrația coardelor.'],
          ['fata', 'Fața și rozeta', 'Placa subțire de lemn de pe partea de față. Rozeta (una sau mai multe) este deschiderea decorativă prin care iese sunetul.'],
          ['podul', 'Podul', 'Se lipește pe față; coardele se prind direct de el. Aproape de pod sunetul e mai strălucit.'],
          ['gatul', 'Gâtul fără taste', 'Scurt și neted. Nu sunt repere fizice: intonația o faci după ureche.'],
          ['pragul', 'Pragul de sus', 'Locul unde coardele părăsesc gâtul și intră în capul de coarde; de aici se măsoară lungimea vibrantă.'],
          ['capul', 'Capul de coarde și cheile', 'Îndoit pe spate. Cheile (cuiele) se învârt ca să strângi sau să slăbești coardele.'],
          ['coarde', 'Coardele (11 în 6 coruri)', 'Un cor grav simplu și cinci coruri duble, acordate la unison (sau octavă, în unele variante).'],
        ];
        const svgNS = 'http://www.w3.org/2000/svg';
        const wrap = h('div.oud-parts'), txt = h('div.col'), list = h('div.oud-plist'), say = h('p.note', 'Alege o parte ca să o vezi pe schemă.');
        wrap.innerHTML = '<svg viewBox="0 0 420 260" role="img" aria-label="Schemă simplificată a unui oud">' +
          '<g class="oud-pgroup" data-p="cutia" fill="var(--brass-soft)" stroke="var(--muted)" stroke-width="2"><ellipse cx="130" cy="130" rx="112" ry="100"/></g>' +
          '<g class="oud-pgroup" data-p="fata" fill="var(--surface)" stroke="var(--muted)" stroke-width="1.5"><ellipse cx="130" cy="130" rx="94" ry="82"/><circle cx="150" cy="122" r="16" fill="var(--paper)"/><circle cx="108" cy="150" r="9" fill="var(--paper)"/></g>' +
          '<g class="oud-pgroup" data-p="gatul" fill="var(--brass-soft)" stroke="var(--muted)" stroke-width="2"><rect x="232" y="114" width="110" height="32"/></g>' +
          '<g class="oud-pgroup" data-p="pragul" fill="var(--ink)" stroke="var(--ink)"><rect x="340" y="110" width="7" height="40"/></g>' +
          '<g class="oud-pgroup" data-p="capul" fill="var(--brass-soft)" stroke="var(--muted)" stroke-width="2"><polygon points="347,110 400,140 408,200 358,170 347,150"/></g>' +
          '<g fill="var(--ink)"><circle cx="372" cy="150" r="4"/><circle cx="381" cy="166" r="4"/><circle cx="390" cy="182" r="4"/></g>' +
          '<g class="oud-pgroup" data-p="coarde" stroke="var(--ink)" stroke-width="1.2" fill="none"><line x1="84" y1="120" x2="342" y2="120"/><line x1="84" y1="127" x2="342" y2="127"/><line x1="84" y1="134" x2="342" y2="134"/><line x1="84" y1="141" x2="342" y2="141"/></g>' +
          '<g class="oud-pgroup" data-p="podul" fill="var(--ink)" stroke="var(--ink)"><rect x="76" y="108" width="9" height="46" rx="2"/></g>' +
          '<text x="130" y="236" font-size="11" text-anchor="middle" fill="var(--muted)">cutie bombată (spate în formă de pară)</text></svg>';
        const draw = (id) => wrap.querySelectorAll('.oud-pgroup').forEach((g) => g.classList.toggle('hl', g.dataset.p === id));
        PARTS.forEach(([id, t, d]) => list.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { [...list.children].forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); draw(id); say.textContent = t + ': ' + d; } }, t)));
        txt.append(list, say);
        el.append(h('div.card.col', wrap, txt));
      },
    },
    {
      id: 'pana', title: 'Ținerea oud-ului și pana (risha)', level: 1, minutes: 7,
      html: P('Oud-ul se cântă așezat, cu cutia sprijinită pe coapsa dreaptă și pe antebrațul drept, iar gâtul ușor ridicat; mâna stângă nu susține greutatea, ca să poată aluneca liber pe gât (fără taste, fiecare alunecare contează).') +
        P('Se cântă cu o <b>pană lungă</b>, numită <i>risha</i> (în arabă), <i>mızrap</i>/<i>mizrab</i> (în turcă); tradițional din pană de pasăre, azi adesea din plastic. O ții între degetul mare și arătător, cu vârful ieșit puțin, și lovești coardele din încheietura mâinii, nu din tot brațul.') +
        '<ul><li>La început <b>alternează jos–sus</b> constant, ca să capeți regularitate.</li><li>Poziția penei schimbă timbrul: aproape de pod = sunet strălucit, spre gât = sunet mai cald.</li><li>Nu strânge pana: mâna relaxată sună mai bine. (Detaliile fine de postură: cu profesorul.)</li></ul>',
      demo(el) {
        let b = 0.5;
        const r = rng(0, 100, 50, 1, 'Poziția penei', (v) => { b = v / 100; lab.textContent = v < 33 ? 'spre gât (cald)' : v > 66 ? 'lângă pod (strălucit)' : 'la mijloc'; });
        const lab = h('span.num', 'la mijloc');
        el.append(h('div.stage', h('p.small.muted', 'Mută pana de la gât (stânga) spre pod (dreapta) și ascultă cum se schimbă timbrul coardei Re3.'), h('div.row', { style: { gap: '12px' } }, h('span.small.muted', 'gât'), h('div', { style: { flex: '1 1 200px' } }, r), h('span.small.muted', 'pod')), lab,
          h('div.row', btn('Lovește jos (↓)', () => pluckM(COURSES[3].midi, { bright: 0.1 + b * 0.85, gain: 0.5 }), '.primary'), btn('Lovește sus (↑)', () => pluckM(COURSES[3].midi, { bright: 0.1 + b * 0.85, gain: 0.4 })),
            btn('Jos–sus ×8', () => { const t0 = A.now() + 0.05; for (let i = 0; i < 8; i++) pluckM(COURSES[3].midi, { when: t0 + i * 0.22, bright: 0.1 + b * 0.85, gain: i % 2 ? 0.32 : 0.46, dur: 0.9 }); }))));
      },
    },
    {
      id: 'acordare', title: 'Acordarea corurilor', level: 1, minutes: 9,
      html: P('Alegem aici un acordaj documentat: de la cel mai grav, <b>Do2 – Fa2 – La2 – Re3 – Sol3 – Do4</b>: patru cvarte și o terță mare (Fa–La). Cele șase coruri au 11 coarde: corul grav (Do2) e simplu, celelalte cinci sunt duble, acordate la unison.') +
        P('<b>Atenție: există variante</b> (arab, turc, irakian), cu alt registru sau alte intervale; unele acordaje coboară corul grav (de pildă spre Sol1) sau ridică întreg instrumentul. Folosește acordajul profesorului tău; cel de aici e doar o variantă clară de lucru.') +
        '<table><tr><th>Cor</th><th>Notă</th><th>Interval față de precedentul</th></tr><tr><td>1 (simplu)</td><td>Do2</td><td>–</td></tr><tr><td>2</td><td>Fa2</td><td>cvartă (500 ¢)</td></tr><tr><td>3</td><td>La2</td><td>terță mare (400 ¢)</td></tr><tr><td>4</td><td>Re3</td><td>cvartă</td></tr><tr><td>5</td><td>Sol3</td><td>cvartă</td></tr><tr><td>6</td><td>Do4</td><td>cvartă</td></tr></table>' +
        P('Acordează mai întâi cele două coarde ale unui cor la unison (fără „bătăi”), apoi corul următor față de cel precedent.'),
      demo(el) {
        let det = 0;
        const lab = h('span.num', '0 cenți'), say = h('p.note', 'Apasă un cor ca să-l auzi.');
        const r = rng(0, 25, 0, 1, 'Dezacord între cele două coarde', (v) => { det = v; lab.textContent = v + ' cenți'; });
        const row = h('div.oud-deg');
        COURSES.forEach((c, ci) => row.append(h('button.btn', { type: 'button', onclick: () => { pluckM(c.midi, { detune: det, gain: 0.45, dur: 2.4, single: !c.dbl }); say.textContent = cLabel(ci) + (c.dbl ? ': două coarde la unison' + (det ? ', a doua dezacordată cu ' + det + ' cenți (auzi „bătăi”)' : '') : ': coardă simplă'); } }, 'Cor ' + c.nr, h('small', M.ro(c.midi) + c.midi_oct))));
        const pairs = h('div.row');
        for (let i = 1; i < 6; i++) pairs.append(btn(M.ro(COURSES[i - 1].midi) + '→' + M.ro(COURSES[i].midi), () => { const t = A.now() + 0.05; pluckM(COURSES[i - 1].midi, { when: t, single: !COURSES[i - 1].dbl }); pluckM(COURSES[i].midi, { when: t + 0.8 }); say.textContent = 'Interval între coruri: ' + (COURSES[i].midi - COURSES[i - 1].midi) * 100 + ' cenți.'; }));
        el.append(h('div.stage', h('div.small.muted', 'Corurile (cu dezacordul de mai jos între coardele unui cor):'), row, h('div.small.muted', 'Dezacord între coardele unui cor (0 = acordat curat):'), h('div.row', h('div', { style: { flex: '1 1 220px' } }, r), lab), h('div.small.muted', 'Intervalele dintre coruri vecine:'), pairs, say));
      },
    },
    {
      id: 'grif', title: 'Gâtul fără taste: intonație și repere în cenți', level: 1, minutes: 9,
      html: P('Pe un oud nu există taste: poziția degetului decide cât de înalt sună nota. Distanțele se măsoară în <b>cenți</b>: 100 cenți = un semiton temperat, 200 = un ton, 1200 = o octavă, iar 50 cenți = un sfert de ton.') +
        P('Repere utile: jumătatea lungimii vibrante dă octava. Pe măsură ce urci, distanțele dintre note scad (de aceea pozițiile nu sunt egal depărtate). Tot ce faci aici este „după ureche”: compară mereu cu o coardă liberă sau cu o dronă.') +
        '<ul><li>Pe o coardă, 700 cenți (cvinta) cad cam la o treime din lungimea vibrantă, măsurată de la prag.</li><li>Dacă nota sună prea joasă, mută degetul puțin spre pod; dacă sună prea înaltă, spre prag.</li><li>Un ajutor: ascultă „bătăile” cu coarda liberă vecină când vrei un unison sau o cvartă.</li></ul>',
      demo(el) {
        let ci = 3, c = 0, tone = null;
        const out = h('div.oud-read'), r = rng(0, 700, 0, 1, 'Poziția degetului în cenți', (v) => { c = v; upd(); });
        function upd() {
          const m = COURSES[ci].midi + c / 100, left = Math.pow(2, -c / 1200) * 100;
          out.textContent = cLabel(ci) + ' · ' + c + ' cenți · lungime vibrantă rămasă ' + left.toFixed(0) + '% · ≈ ' + nm(m) + (Math.abs(c % 100) > 10 && Math.abs(c % 100) < 90 ? ' (între semitonuri)' : '');
          if (tone) tone.setFreq(hz(m), 0.03);
        }
        const bt = btn('Pornește sunetul continuu', () => {
          if (tone) { stopT(); return; }
          tone = A.tone(hz(COURSES[ci].midi + c / 100), { type: 'triangle', dur: null, gain: 0.12, attack: 0.05, release: 0.2, cutoff: 2200 }); reg(stopT); bt.textContent = 'Oprește sunetul';
        }, '.primary');
        function stopT() { if (tone) { tone.stop(); tone = null; } bt.textContent = 'Pornește sunetul continuu'; }
        const chs = h('div.row');
        [[0, 'liber'], [50, 'sfert de ton'], [100, 'semiton'], [200, 'ton'], [400, 'terță mare'], [500, 'cvartă'], [700, 'cvintă']].forEach(([v, t]) => chs.append(btn(v + ' ¢ ' + t, () => { r.value = v; c = v; upd(); pluckM(COURSES[ci].midi + v / 100, { gain: 0.45 }); })));
        el.append(h('div.stage', sel('Corul', COURSES.map((x, i) => ({ v: i, t: cLabel(i) })), ci, (v) => { ci = +v; upd(); }), r, out, h('div.row', bt), h('div.small.muted', 'Sau sari direct la un reper (ciupit):'), chs));
        upd();
      },
    },
    {
      id: 'note-cor', title: 'Notele pe corul grav (Do2)', level: 2, minutes: 8,
      html: P('Începem pe primul cor, cel grav (Do2, coardă simplă). Pozițiile (în cenți față de coarda liberă) pentru gama de Do major: Do 0, Re 200, Mi 400, Fa 500, Sol 700.') +
        P('Aceeași „rețetă” se aplică pe fiecare cor: poziția în cenți e aceeași, doar numele notelor se schimbă cu acordajul corului. Atenție: într-un maqam cu semibemol, Mi nu cade la 400 ci mai jos, vezi lecția următoare. Cântă încet, cu pana jos–sus, și ascultă dacă fiecare notă sună „curat” față de coarda liberă.'),
      demo(el) {
        const marks = [[0, 'Do'], [200, 'Re'], [400, 'Mi'], [500, 'Fa'], [700, 'Sol']].map(([c, n]) => ({ midi: COURSES[0].midi + c / 100, name: n, tonic: c === 0 }));
        const read = h('div.oud-read', 'Atinge un punct de pe corul Do2.');
        const nk = neck({ courses: [0], markers: () => marks, assist: () => true, onPlay: (i) => { read.textContent = Math.round(i.c) + ' ¢ → ' + nm(i.midi) + (i.snapped ? ' (lipit de reper)' : ' (între repere)'); } });
        el.append(h('div.stage', nk.el, read, h('div.row', btn('Urcă Do–Sol', () => timeline(marks.map((x, i) => ({ t: i * 0.5, m: x.midi, single: true })), {}), '.primary'), btn('Coboară', () => timeline(marks.slice().reverse().map((x, i) => ({ t: i * 0.5, m: x.midi, single: true })), {})))));
      },
    },
    {
      id: 'rast', title: 'Microtonul și maqam Rast', level: 2, minutes: 10,
      html: P('Muzica arabă folosește și intervale mai mici decât semitonul. <b>Semibemolul</b> (notat aici cu ↓, de ex. Mi↓) coboară o notă naturală cu aproximativ <b>50 de cenți</b>. Intonația exactă variază de la regiune la regiune și de la interpret la interpret (cam 30–60 cenți), așa că aici este doar o aproximare de lucru.') +
        P('<b>Maqam Rast</b> (Do Re Mi↓ Fa Sol La Si↓ Do) este maqam-ul de bază. Treptele a 3-a și a 7-a sunt „neutre”, la mijloc între minor și major.') +
        P('Compară mai jos cele trei variante ale treptei a 3-a, după Do.'),
      demo(el) {
        const say = h('p.note', 'Apasă o variantă (se aude Do, apoi nota).');
        const row = h('div.oud-opts');
        [['Mi♭ (300 ¢)', 300], ['Mi↓ (350 ¢, Rast)', 350], ['Mi (400 ¢)', 400]].forEach(([t, c]) => row.append(h('button.btn', { type: 'button', onclick: () => { const w = A.now() + 0.05; pluckM(48, { when: w }); pluckM(48 + c / 100, { when: w + 0.8, dur: 2 }); say.textContent = 'Treapta a 3-a la ' + c + ' cenți față de Do: ' + t + '.'; } }, t)));
        el.append(h('div.stage', h('div.small.muted', 'Trei variante ale treptei a 3-a'), row, say));
        maqamPanel(el, { key: 'rast' });
      },
    },
    {
      id: 'hijaz', title: 'Maqam Hijaz', level: 2, minutes: 8,
      html: P('<b>Maqam Hijaz</b> pe Re: Re Mi♭ Fa♯ Sol La Si♭ Do Re. Marca lui este <b>secunda mărită</b> (300 cenți) între Mi♭ și Fa♯: un „salt” expresiv, mai mare decât un ton. Ascultă-l și cântă-l încet, apăsând precis pozițiile.') +
        P('Pe corul Re3 (coardă liberă) tonica e chiar coarda goală, de aceea Hijaz pe Re este un bun punct de plecare.'),
      demo(el) { maqamPanel(el, { key: 'hijaz' }); },
    },
    {
      id: 'nahawand', title: 'Maqam Nahawand', level: 2, minutes: 8,
      html: P('<b>Maqam Nahawand</b> seamănă cu gama minoră naturală: pe Do, Do Re Mi♭ Fa Sol La♭ Si♭ Do (intervale 200, 100, 200, 200, 100, 200, 200 cenți). E o aproximare: există variante ale maqam-ului la urcare/coborâre, de aflat cu profesorul.') +
        P('Compară Nahawand cu Rast: la Nahawand treapta a 3-a e un bemol întreg (300 ¢), nu un semibemol (350 ¢).'),
      demo(el) { maqamPanel(el, { key: 'nahawand' }); },
    },
    {
      id: 'tremolo', title: 'Tremolo și ornamente', level: 3, minutes: 10,
      html: P('<b>Tremolo-ul</b> (rishah repetată): lovituri foarte rapide, jos–sus, pe aceeași notă, ca să „întinzi” o notă lungă pe un instrument ale cărui coarde se sting repede. Pornește lent și accelerează treptat, din încheietură.') +
        P('<b>Trilul</b> alternează rapid două note vecine din maqam. Pe un instrument fără taste, intervalul trilului depinde de maqam (de ex. 150 sau 200 cenți): ascultă-l bine.'),
      demo(el) {
        let rate = 10, midi = 55, trillTo = 0;
        const lab = h('span.num', rate + ' lovituri/s');
        const r = rng(4, 16, rate, 1, 'Viteza tremolo', (v) => { rate = v; lab.textContent = v + ' lovituri/s'; });
        const notes = [{ v: 55, t: 'Sol3 (cor 5, liber)' }, { v: 50, t: 'Re3 (cor 4, liber)' }, { v: 48, t: 'Do3' }];
        const tr = [{ v: 150, t: 'Re–Mi↓ (150 ¢)' }, { v: 200, t: 'Do–Re (200 ¢)' }, { v: 300, t: 'Mi♭–Fa♯, Hijaz (300 ¢)' }];
        let trv = 150;
        function run(trill) {
          const n = Math.round(rate * 1.8), t0 = A.now() + 0.05, hs = [];
          for (let i = 0; i < n; i++) { const m = trill && i % 2 ? midi + trv / 100 : midi; hs.push(...pluckM(m, { when: t0 + i / rate, dur: 0.6, gain: 0.3 + (i === 0 ? 0.12 : 0), single: true })); }
          reg(() => hs.forEach((x) => { try { x.stop(); } catch (e) {} }));
        }
        el.append(h('div.stage', h('div.oud-ctl', sel('Nota de bază', notes, midi, (v) => { midi = +v; }), sel('Interval de tril', tr, trv, (v) => { trv = +v; })), h('div.row', h('div', { style: { flex: '1 1 220px' } }, r), lab),
          h('div.row', btn('Tremolo (aceeași notă)', () => run(false), '.primary'), btn('Tril (două note)', () => run(true))),
          h('p.small.muted', 'Sunetul de aici este simulat (două coarde ciupite pe rând); pe oud real se aude mai plin.')));
      },
    },
    {
      id: 'maqsum', title: 'Ritmul Maqsum', level: 3, minutes: 9,
      html: P('<b>Maqsum</b> este unul dintre cele mai răspândite ritmuri din muzica arabă, în 4/4: <b>dum tek – tek dum – tek –</b> (D T – T D – T –). „Dum” e lovitura grea, „tek” cea ușoară, „–” pauză.') +
        P('Numără 1 și 2 și 3 și 4 și. Pe oud, cântă „dum” cu pana pe o coardă gravă, iar „tek” mai ușor. Mai târziu îl vei „spune” cu melodia. Saidi nu este tratat aici.'),
      demo(el) { rhythmPanel(el); },
    },
    {
      id: 'taksim', title: 'Taksim scurt ghidat', level: 3, minutes: 12,
      html: P('<b>Taksim</b> este improvizația liberă, fără ritm fix (rubato), pe un maqam: explorezi treptele, te oprești pe note importante și te întorci pe tonică.') +
        '<ol><li>Pornește pe tonică și lasă nota să sune.</li><li>Explorează primele patru trepte (primul „jins”), urcând și coborând.</li><li>Urcă până la a 5-a treaptă și odihnește-te acolo.</li><li>Coboară încet și încheie lung pe tonică.</li></ol>' +
        P('Mai jos ai un taksim-exemplu ORIGINAL, generat din aceste patru pași; apoi încearcă tu, liber.'),
      demo(el) {
        let key = 'rast', tl = null;
        const sc = () => scaleOf(key, 0), say = h('p.note', 'Alege un maqam și un pas.');
        const STEPS = [
          ['1 · Tonica', [[0, 2.2]]],
          ['2 · Primul jins', [[0, 0.6], [1, 0.45], [2, 0.75], [3, 0.55], [2, 0.4], [1, 0.5], [0, 1.2]]],
          ['3 · Spre a 5-a treaptă', [[0, 0.5], [1, 0.4], [2, 0.5], [3, 0.45], [4, 0.9], [3, 0.35], [4, 1.6]]],
          ['4 · Întoarcerea', [[4, 0.5], [3, 0.45], [2, 0.55], [1, 0.4], [2, 0.35], [1, 0.45], [0, 2.4]]],
        ];
        function play(parts, label) {
          if (tl) tl.stop(); const s = sc(); let t = 0; const items = [];
          parts.forEach(([i, d]) => { items.push({ t, m: s.items[i].midi, dur: d + 1.4 }); t += d; });
          tl = timeline(items, { onEnd: () => { tl = null; } });
          say.textContent = label + ': ' + parts.map(([i]) => s.items[i].name).join(' · ');
        }
        const row = h('div.row');
        const mk = sel('Maqam', MQKEYS.map((k) => ({ v: k, t: MQ[k].name })), key, (v) => { key = v; });
        STEPS.forEach(([t, p]) => row.append(btn(t, () => play(p, t))));
        row.append(btn('Taksim complet', () => play([].concat(...STEPS.map((x) => x[1])), 'Taksim complet'), '.primary'));
        el.append(h('div.stage', mk, row, say, h('p.small.muted', 'Duratele sunt intenționat neregulate (rubato). Tonica este prima treaptă a maqam-ului ales.')));
      },
    },
    {
      id: 'melodie', title: 'O melodie originală', level: 3, minutes: 12,
      html: P('O primă piesă: <b>Fraza 1</b> din tabul „Piese”, în maqam Rast, scrisă original pentru această școală (nu e o melodie tradițională). Învat-o pe bucăți: mai întâi primele patru note, apoi restul.') +
        '<ol><li>Cântă încet, jos–sus, și ascultă fiecare semibemol (Mi↓).</li><li>Pornește Maqsum-ul ca acompaniament și potrivește-te la pulsul lui.</li><li>Apoi încearcă Hijaz și Nahawand din tabul „Piese”.</li></ol>',
      demo(el) { el.append(phraseCard(PHRASES[0])); },
    },
  ];

  S.register({
    id: ID, name: 'Oud', family: 'Coarde',
    tagline: 'Lăuta fără taste a muzicii arabe: maqam-uri, microtonuri și taksim.',
    intro: 'Oud-ul are 11 coarde în 6 coruri și gât fără taste: intonația se face după ureche. Aici înveți acordajul, maqam-urile Rast, Hijaz și Nahawand, ritmul Maqsum și un taksim scurt.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'maqam', label: 'Maqam', render: maqamTab },
      { id: 'ritm', label: 'Ritm', render: rhythmTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: pieceTab },
    ],
  });
})();
