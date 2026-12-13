/* SPDX-License-Identifier: Apache-2.0 */
/* Glockenspiel — modul pentru „Școala de instrumente”. Lamele de oțel lovite cu ciocănele dure; sună cu două octave mai sus decât se scrie. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- utilitare ---------- */
  const SHIFT = 24;                                   // sună cu două octave (24 semitonuri) mai sus decât se scrie
  const LO = 79, HI = 108;                            // întindere (sunet real): Sol5 … Do8; scris Sol3 … Do6
  const oct = (m) => Math.floor(m / 12) - 1;
  const isBlack = (m) => [1, 3, 6, 8, 10].indexOf(((m % 12) + 12) % 12) >= 0;
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wl = (w) => M.ro(w) + oct(w);                 // etichetă pentru nota SCRISĂ
  const cfg = { mallet: S.store.get('glockenspiel.mallet', 'dur'), label: S.store.get('glockenspiel.label', 'scris') };

  function bag() {
    const ts = new Set();
    const b = {
      after(ms, fn) { const id = setTimeout(() => { ts.delete(id); fn(); }, ms); ts.add(id); return id; },
      clear() { ts.forEach((id) => clearTimeout(id)); ts.clear(); },
    };
    S.onLeave(b.clear);
    return b;
  }

  /* ---------- sunet: lamelă de oțel (parțiale inarmonice de bară liberă) ---------- */
  const RAT = [1, 2.756, 5.404, 8.933];
  const AMP = { dur: [1, 0.6, 0.38, 0.2], moale: [1, 0.22, 0.06, 0] };
  // m = notă REALĂ (midi). opts: when, vel (0..1), mallet
  function strike(m, o) {
    o = o || {};
    const f = M.freq(m), vel = o.vel == null ? 0.8 : o.vel, mal = o.mallet || cfg.mallet, t = o.when || 0;
    const d0 = Math.max(0.9, 3.4 - (m - LO) * 0.06);
    RAT.forEach((r, k) => {
      const fr = f * r, a = AMP[mal][k];
      if (fr > 15000 || a <= 0) return;
      const dec = d0 / (1 + k * 1.3);
      A.tone(fr, { type: 'sine', when: t, gain: 0.22 * vel * a, attack: 0.0012, decay: dec, sustain: 0, dur: dec * 1.5, release: 0.08 });
    });
    if (mal === 'dur') A.noise({ when: t, filter: 'highpass', freq: 5500, dur: 0.02, gain: 0.05 * vel });
  }
  const sw = (w, o) => strike(w + SHIFT, o);          // din nota scrisă

  /* ---------- stil ---------- */
  if (!document.getElementById('glk-style')) {
    const st = document.createElement('style');
    st.id = 'glk-style';
    st.textContent = `
.glk-kb{position:relative;touch-action:pan-x;user-select:none;-webkit-user-select:none;margin:0 auto}
.glk-bar{position:absolute;border:0;border-radius:6px;background:linear-gradient(180deg,#e6edf0 0%,#b9c7cf 45%,#8ea1ac 100%);color:#14201e;font:700 .8rem var(--font-body);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 0 7px;line-height:1.1;box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 2px 0 #46575f;transition:filter .12s,transform .12s;touch-action:pan-x}
.glk-bar.sharp{background:linear-gradient(180deg,#c3cfd6 0%,#8d9fa9 55%,#6c7e89 100%);font-size:.7rem}
.glk-bar::before,.glk-bar::after{content:"";position:absolute;left:50%;margin-left:-3px;width:6px;height:6px;border-radius:50%;background:#56666f;box-shadow:inset 0 1px 1px rgba(0,0,0,.55)}
.glk-bar::before{top:8px}.glk-bar::after{bottom:36px}
.glk-bar.sharp::after{bottom:34px}
.glk-bar small{font-weight:600;opacity:.7;font-size:.68rem}
.glk-bar.hit{filter:brightness(1.3);transform:translateY(2px)}
.glk-bar.target{outline:3px solid #e0a443;outline-offset:1px}
.glk-bar.scale{box-shadow:inset 0 0 0 3px #e0a443,0 2px 0 #46575f}
.glk-bar.root{box-shadow:inset 0 0 0 3px #e0a443,inset 0 -16px 0 rgba(224,164,67,.45),0 2px 0 #46575f}
.glk-bar.good{outline:3px solid #5fc391;outline-offset:1px}
.glk-bar.bad{outline:3px solid #ef7d70;outline-offset:1px}
.glk-notes{display:flex;flex-wrap:wrap;gap:6px}
.glk-chip{min-width:44px;padding:4px 8px;border-radius:8px;border:1px solid var(--stage-line);text-align:center;font-size:.85rem;font-weight:700;line-height:1.2}
.glk-chip small{display:block;font-weight:600;color:#9db0aa;font-size:.7rem}
.glk-chip.cur{background:#3a2e17;border-color:#e0a443}
.glk-chip.ok{border-color:#5fc391}
.glk-cells{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}
.glk-cell{min-height:46px;border-radius:8px;border:1px solid var(--stage-line);background:transparent;color:var(--stage-ink);font-weight:700;cursor:pointer}
.glk-cell[aria-pressed="true"]{background:#e0a443;color:#14201e;border-color:#e0a443}
.glk-cell.now{box-shadow:0 0 0 3px #e9efe9}
.glk-big{min-height:72px;font-size:1.15rem}
.glk-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}
.glk-opts .btn{min-height:46px}
.glk-st{display:flex;flex-wrap:wrap;gap:10px 18px;font-size:.9rem}
.glk-fb{min-height:1.4em;font-weight:600}
`;
    document.head.append(st);
  }

  /* ---------- claviatură de lamele ---------- */
  // o: from, to (note REALE), labels ('scris'|'real'|'none'), onHit(m), w (lățime lamelă)
  function kb(o) {
    const from = o.from == null ? LO : o.from, to = o.to == null ? HI : o.to, W = o.w || 44;
    const nat = [], sh = [];
    for (let m = from; m <= to; m++) (isBlack(m) ? sh : nat).push(m);
    const idx = {}; nat.forEach((m, i) => (idx[m] = i));
    const wrap = h('div.glk-kb', { role: 'group', 'aria-label': 'Lamelele glockenspielului', style: { width: nat.length * W + 'px', height: '190px' } });
    const bars = {};
    let mode = o.labels || cfg.label, last = null;
    const text = (m) => (mode === 'none' ? '' : [h('span', M.ro(m - (mode === 'scris' ? SHIFT : 0))), h('small', String(oct(m - (mode === 'scris' ? SHIFT : 0))))]);
    const full = (m) => M.ro(m - SHIFT) + oct(m - SHIFT) + ' scris, sună ' + M.ro(m) + oct(m);
    const bag0 = bag();
    function hit(m) {
      if (o.onHit) o.onHit(m); else strike(m);
      const b = bars[m]; if (!b) return;
      b.classList.add('hit'); bag0.after(150, () => b.classList.remove('hit'));
    }
    const add = (m, left, top, width, height, cls) => {
      const b = h('button.glk-bar' + cls, {
        type: 'button', 'aria-label': full(m),
        style: { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' },
        onpointerdown: (e) => { if (e.button > 0) return; last = m; hit(m); },
        onclick: (e) => { if (e.detail === 0) hit(m); },
      }, text(m));
      b.dataset.m = m; bars[m] = b; wrap.append(b);
    };
    nat.forEach((m, i) => add(m, i * W + 2, 82, W - 4, Math.round(106 - (m - LO) * 0.9), ''));
    sh.forEach((m) => { const i = idx[m - 1]; if (i == null) return; const sw2 = Math.round(W * 0.78); add(m, (i + 1) * W - sw2 / 2, 0, sw2, Math.round(74 - (m - LO) * 0.5), '.sharp'); });
    wrap.addEventListener('pointermove', (e) => {
      if (!e.buttons || e.pointerType !== 'mouse') return;
      const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.glk-bar');
      if (b && wrap.contains(b) && +b.dataset.m !== last) { last = +b.dataset.m; hit(last); }
    });
    wrap.addEventListener('pointerup', () => { last = null; });
    wrap.addEventListener('pointerleave', () => { last = null; });
    const api = {
      el: h('div.scroll-x', wrap), hit, bars,
      setLabels(md) { mode = md; Object.keys(bars).forEach((m) => bars[m].replaceChildren(...[].concat(text(+m)))); },
      flash(m, ms) { const b = bars[m]; if (!b) return; b.classList.add('hit'); bag0.after(ms || 160, () => b.classList.remove('hit')); },
      target(m) { Object.keys(bars).forEach((k) => bars[k].classList.toggle('target', +k === m)); },
      mark(set, root) { Object.keys(bars).forEach((k) => { bars[k].classList.toggle('scale', set.has(((+k % 12) + 12) % 12)); bars[k].classList.toggle('root', ((+k % 12) + 12) % 12 === root); }); },
      color(m, cls) { const b = bars[m]; if (!b) return; b.classList.add(cls); bag0.after(700, () => b.classList.remove(cls)); },
    };
    return api;
  }

  /* ---------- melodii (note SCRISE, octava 5) ---------- */
  const parse = (s) => s.trim().split(/\s+/).map((t) => { const p = t.split(':'); return { w: M.midi(p[0]), b: p[1] ? +p[1] : 1 }; });
  const MEL = {
    oda: { title: 'Oda bucuriei (Beethoven, Simfonia a 9-a)', bpm: 88, hands: true,
      notes: 'E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:0.5 D5:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:0.5 C5:2' },
    iacob: { title: 'Frate Iacob (melodie populară)', bpm: 96,
      notes: 'C5 D5 E5 C5 C5 D5 E5 C5 E5 F5 G5:2 E5 F5 G5:2 G5:0.5 A5:0.5 G5:0.5 F5:0.5 E5 C5 G5:0.5 A5:0.5 G5:0.5 F5:0.5 E5 C5 C5 G4 C5:2 C5 G4 C5:2' },
    twinkle: { title: 'Twinkle, twinkle (melodie populară franceză, „Ah! vous dirai-je, maman”)', bpm: 92,
      notes: 'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2 G5 G5 F5 F5 E5 E5 D5:2 G5 G5 F5 F5 E5 E5 D5:2 C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2' },
    jingle: { title: 'Jingle Bells (J. Pierpont, 1857)', bpm: 110,
      notes: 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:0.5 E5:4 F5 F5 F5:1.5 F5:0.5 F5 E5 E5 E5:0.5 E5:0.5 E5 D5 D5 E5 D5:2 G5:2' },
    sclipire: { title: 'Sclipire (motiv ORIGINAL pentru acest curs)', bpm: 84,
      notes: 'E5 G5 C6 G5 F5 A5 C6 A5 G5 E5 D5 B4 C5:4' },
    scara: { title: 'Gama Do major, în sus și în jos', bpm: 80, hands: true,
      notes: 'C5 D5 E5 F5 G5 A5 B5 C6 B5 A5 G5 F5 E5 D5 C5:2' },
  };

  /* Player de melodie cu note evidențiate și mod „Exersează pas cu pas”. */
  function melodyWidget(el, key, opt) {
    opt = opt || {};
    const mel = MEL[key], notes = parse(mel.notes), b = bag();
    let bpm = mel.bpm, running = false, runId = 0, idx = 0, prac = null, errors = 0;
    const chips = notes.map((n, i) => h('div.glk-chip', { 'aria-label': M.ro(n.w) }, M.ro(n.w), mel.hands && opt.hands !== false ? h('small', i % 2 ? 'S' : 'D') : h('small', n.b === 1 ? '' : n.b < 1 ? '♪' : n.b + ' timpi')));
    const strip = h('div.glk-notes', chips);
    const msg = h('p.small.glk-fb', { 'aria-live': 'polite' });
    const area = h('div.col');
    const lab = h('span.num', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 40, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; lab.textContent = bpm + ' BPM'; } });
    const mark = (i, cls) => chips.forEach((c, j) => { c.classList.toggle('cur', j === i); });
    const stop = () => { runId++; running = false; b.clear(); mark(-1); play.textContent = 'Ascultă'; };
    const play = h('button.btn.primary', { type: 'button', onclick: () => {
      if (running) { stop(); return; }
      stopPrac(); const id = ++runId; running = true; play.textContent = 'Oprește';
      const t0 = performance.now(); let at = 0;
      notes.forEach((n, i) => {
        const when = at * 60000 / bpm; at += n.b;
        b.after(Math.max(0, t0 + when - performance.now()), () => { if (id !== runId) return; sw(n.w, { vel: i % 4 === 0 ? 0.9 : 0.7 }); mark(i); });
      });
      b.after(at * 60000 / bpm + 200, () => { if (id === runId) stop(); });
    } }, 'Ascultă');
    function stopPrac() { prac = null; area.replaceChildren(); pbtn.setAttribute('aria-pressed', 'false'); msg.textContent = ''; chips.forEach((c) => c.classList.remove('ok')); }
    const pbtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (prac) { stopPrac(); mark(-1); return; }
      stop(); idx = 0; errors = 0; pbtn.setAttribute('aria-pressed', 'true');
      const lo = Math.min(...notes.map((n) => n.w)) + SHIFT, hi = Math.max(...notes.map((n) => n.w)) + SHIFT;
      prac = kb({ from: lo, to: hi, labels: 'scris', onHit: (m) => {
        strike(m); if (idx >= notes.length) return;
        if (m === notes[idx].w + SHIFT) { chips[idx].classList.add('ok'); idx++; errors += 0;
          if (idx >= notes.length) { mark(-1); prac.target(null); msg.textContent = 'Gata! ' + (errors ? errors + (errors === 1 ? ' greșeală' : ' greșeli') : 'Fără nicio greșeală') + '.'; msg.className = 'small glk-fb good'; }
          else { mark(idx); prac.target(notes[idx].w + SHIFT); msg.textContent = ''; }
        } else { errors++; prac.color(m, 'bad'); msg.textContent = 'Nu e aceea. Caută lamela cu conturul auriu.'; msg.className = 'small glk-fb bad'; }
      } });
      area.replaceChildren(prac.el); mark(0); prac.target(notes[0].w + SHIFT);
      msg.textContent = 'Lovește lamela marcată cu auriu; urmează ordinea notelor de mai sus.'; msg.className = 'small glk-fb';
    } }, 'Exersează pas cu pas');
    S.onLeave(() => { runId++; });
    el.append(h('div.stage',
      h('h4', mel.title),
      strip,
      h('div.row', play, opt.practice === false ? null : pbtn, h('label.row.small', { style: { gap: '8px' } }, 'Tempo ', range, lab)),
      msg, area));
    return { stop };
  }

  /* ---------- game și acorduri ---------- */
  const SCALES = [
    { id: 'do', name: 'Do major', root: 'C5', iv: [0, 2, 4, 5, 7, 9, 11, 12], note: 'Fără alterații: numai lamelele din rândul de jos.' },
    { id: 'sol', name: 'Sol major', root: 'G4', iv: [0, 2, 4, 5, 7, 9, 11, 12], note: 'Un diez: Fa♯ (rândul de sus).' },
    { id: 'fa', name: 'Fa major', root: 'F4', iv: [0, 2, 4, 5, 7, 9, 11, 12], note: 'Un bemol: Si♭ (lamela de sus numită și La♯).' },
    { id: 're', name: 'Re major', root: 'D4', iv: [0, 2, 4, 5, 7, 9, 11, 12], note: 'Doi diezi: Fa♯ și Do♯.' },
    { id: 'lam', name: 'La minor (natural)', root: 'A4', iv: [0, 2, 3, 5, 7, 8, 10, 12], note: 'Aceleași note ca Do major, dar pornind de la La.' },
  ];
  const FLAT_SCALE = { fa: 'Fa Sol La Si♭ Do Re Mi Fa' };
  const scaleNames = (sc) => {
    if (FLAT_SCALE[sc.id]) return FLAT_SCALE[sc.id].split(' ');
    return sc.iv.map((i) => M.ro(M.midi(sc.root) + i));
  };
  function scaleWidget(el) {
    const b = bag();
    let cur = S.store.get('glockenspiel.scale', 'do'), bpm = 100, runId = 0;
    const chips = h('div.row'), info = h('p.small.muted'), k = kb({ labels: cfg.label });
    const sel = h('div.row', { role: 'group', 'aria-label': 'Alege gama' });
    const names = h('div.glk-notes');
    function show() {
      const sc = SCALES.find((x) => x.id === cur), r = M.midi(sc.root);
      [...sel.children].forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === cur)));
      k.mark(new Set(sc.iv.map((i) => (r + i) % 12)), r % 12);
      names.replaceChildren(...scaleNames(sc).map((n) => h('div.glk-chip', n)));
      info.textContent = sc.note + ' Tonica (prima notă) are baza colorată.';
    }
    SCALES.forEach((sc) => sel.append(h('button.btn', { type: 'button', 'data-id': sc.id, onclick: () => { cur = sc.id; S.store.set('glockenspiel.scale', cur); show(); } }, sc.name)));
    const seq = (up) => {
      const sc = SCALES.find((x) => x.id === cur), r = M.midi(sc.root) + SHIFT;
      let ms = sc.iv.map((i) => r + i); if (!up) ms = ms.slice().reverse();
      const id = ++runId, t0 = performance.now();
      ms.forEach((m, i) => b.after(Math.max(0, t0 + i * 60000 / bpm - performance.now()), () => { if (id === runId) { strike(m); k.flash(m, 220); } }));
    };
    el.append(h('div.stage', sel, names, k.el, h('div.row', h('button.btn.primary', { type: 'button', onclick: () => seq(true) }, 'Ascultă în sus'), h('button.btn', { type: 'button', onclick: () => seq(false) }, 'Ascultă în jos')), info));
    show();
  }

  const TRIADS = [
    { n: 'Do major (C)', w: ['C5', 'E5', 'G5'] },
    { n: 'Fa major (F)', w: ['F4', 'A4', 'C5'] },
    { n: 'Sol major (G)', w: ['G4', 'B4', 'D5'] },
    { n: 'La minor (Am)', w: ['A4', 'C5', 'E5'] },
    { n: 'Re minor (Dm)', w: ['D5', 'F5', 'A5'] },
  ];
  function playChord(ws, arp) {
    const t = A.now() + 0.03;
    ws.forEach((w, i) => sw(w, { when: t + (arp ? i * 0.16 : i * 0.012), vel: 0.7 }));
  }

  /* ---------- joc: ritm ---------- */
  const PATTERNS = [
    [1, 0, 1, 0, 1, 0, 1, 0],
    [1, 0, 1, 1, 1, 0, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 1, 1, 0, 1, 0],
    [1, 0, 1, 0, 1, 1, 1, 0],
    [1, 1, 1, 0, 1, 0, 1, 1],
  ];
  function rhythmGame(el) {
    const b = bag(), rk = 'glockenspiel.rec.ritm';
    let pat = rnd(PATTERNS), bpm = 70, taps = [], times = [], cnt = 0, active = false, best = S.store.get(rk, 0);
    const cells = Array.from({ length: 8 }, (_, i) => h('div.glk-cell', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center' } }));
    const draw = () => cells.forEach((c, i) => { c.setAttribute('aria-pressed', String(!!pat[i])); c.textContent = pat[i] ? '●' : '·'; c.classList.remove('now'); });
    const phase = h('p.glk-fb', 'Apasă „Pornește”.'), res = h('p.glk-fb'), rec = h('span.small.muted');
    const showRec = () => (rec.textContent = 'Record: ' + best + '%');
    const lab = h('span.num', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 110, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; lab.textContent = bpm + ' BPM'; m.bpm = bpm; } });
    const NOTE = 12 * 6 + 0;                          // Do5 scris (72)
    const m = S.metronome({ bpm, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, time) {
        const n = cnt++; times[n] = time;
        if (n >= 32) { if (n === 32) b.after(450, evaluate); return; }
        if (step % 2 === 0) A.tone(step === 0 ? 1568 : 1046, { when: time, dur: 0.03, type: 'square', gain: 0.1, release: 0.03 });
        if (n < 8 && pat[step]) sw(NOTE, { when: time, vel: 0.8 });
      },
      onStep(step) { cells.forEach((c, i) => c.classList.toggle('now', i === step)); phase.textContent = cnt <= 8 ? 'Ascultă modelul…' : cnt <= 32 ? 'Acum tu: lovește pe punctele pline.' : ''; },
      onStop() { cells.forEach((c) => c.classList.remove('now')); go.textContent = 'Pornește'; active = false; } });
    function tap() {
      if (!active) { sw(NOTE + 7, { vel: 0.7 }); return; }
      taps.push(A.now()); sw(NOTE + 7, { vel: 0.8 });
    }
    function evaluate() {
      m.stop();
      const spStep = 60 / bpm / 2; let hits = 0, total = 0; const used = new Set();
      for (let n = 8; n < 32; n++) {
        if (!pat[n % 8]) continue; total++;
        const tt = times[n]; if (tt == null) continue;
        let bi = -1, bd = 1e9; taps.forEach((x, i) => { if (!used.has(i) && Math.abs(x - tt) < bd) { bd = Math.abs(x - tt); bi = i; } });
        if (bi >= 0 && bd <= Math.min(0.16, spStep * 0.6)) { hits++; used.add(bi); }
      }
      const extra = taps.length - used.size, pct = total ? Math.round(100 * hits / total) : 0;
      res.textContent = 'Ai nimerit ' + hits + ' din ' + total + ' lovituri (' + pct + '%)' + (extra > 2 ? ', plus ' + extra + ' lovituri în plus.' : '.');
      res.className = 'glk-fb ' + (pct >= 75 ? 'good' : '');
      if (pct > best) { best = pct; S.store.set(rk, best); showRec(); }
      phase.textContent = 'Gata. Încearcă alt model.';
    }
    const go = h('button.btn.primary', { type: 'button', onclick: () => {
      if (m.running) { m.stop(); return; }
      pat = rnd(PATTERNS); draw(); taps = []; times = []; cnt = 0; res.textContent = ''; active = true; go.textContent = 'Oprește';
      m.bpm = bpm; m.start();
    } }, 'Pornește');
    const tapBtn = h('button.btn.primary.glk-big', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap(); }, onkeydown: (e) => { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); } }, 'Lovește (sau apasă Spațiu)');
    const onKey = (e) => { if (e.code === 'Space' && !e.repeat && !/INPUT|SELECT|TEXTAREA|BUTTON/.test((e.target || {}).tagName || '')) { e.preventDefault(); tap(); } };
    document.addEventListener('keydown', onKey); S.onLeave(() => document.removeEventListener('keydown', onKey));
    el.append(h('div.stage',
      h('p.small.muted', 'Patru măsuri în 4/4, cu două optimi pe timp. Prima măsură o asculți; în următoarele trei repeți modelul lovind butonul exact pe punctele pline (●).'),
      h('div.glk-cells', cells), phase,
      h('div.row', go, h('label.row.small', { style: { gap: '8px' } }, 'Tempo ', range, lab), rec),
      tapBtn, res));
    draw(); showRec();
  }

  /* ---------- antrenament: shell de test cu runde ---------- */
  function quiz(el, d) {
    const rk = 'glockenspiel.rec.' + d.id, N = d.rounds || 10, b = bag();
    let r = 0, score = 0, best = S.store.get(rk, 0), q = null, done = false;
    const stat = h('div.glk-st'), prompt = h('h3'), area = h('div.col'), fb = h('p.glk-fb', { 'aria-live': 'polite' }), tools = h('div.row');
    const root = h('div.stage', h('p.small.muted', d.intro), stat, prompt, tools, area, fb);
    const upd = () => { stat.replaceChildren(h('span.num', 'Runda ' + Math.min(r + 1, N) + ' / ' + N), h('span.num', 'Scor: ' + score), h('span.num.muted', 'Record: ' + best + ' / ' + N)); };
    function start() { r = 0; score = 0; next(); }
    function next() {
      done = false; fb.textContent = ''; fb.className = 'glk-fb';
      if (r >= N) { finish(); return; }
      upd(); q = d.next(); prompt.textContent = q.prompt; tools.replaceChildren(); area.replaceChildren();
      if (q.play) { tools.append(h('button.btn', { type: 'button', onclick: q.play }, 'Ascultă din nou')); q.play(); }
      q.mount(area, answer);
    }
    function answer(ok, msg) {
      if (done) return; done = true; if (ok) score++; r++;
      fb.textContent = msg; fb.className = 'glk-fb ' + (ok ? 'good' : 'bad'); upd();
      b.after(ok ? 800 : 1700, next);
    }
    function finish() {
      if (score > best) { best = score; S.store.set(rk, best); }
      upd(); prompt.textContent = 'Rezultat: ' + score + ' din ' + N; tools.replaceChildren(); area.replaceChildren(h('button.btn.primary', { type: 'button', onclick: start }, 'Încă o rundă'));
      fb.textContent = score >= N * 0.8 ? 'Foarte bine!' : score >= N * 0.5 ? 'Bine. Mai încearcă pentru un scor mai mare.' : 'Continuă să exersezi; urechea se formează cu timpul.'; fb.className = 'glk-fb ' + (score >= N * 0.5 ? 'good' : '');
    }
    prompt.textContent = d.title; upd();
    area.append(h('button.btn.primary', { type: 'button', onclick: start }, 'Începe'));
    el.append(root);
  }
  const options = (list, ok, okMsg, badMsg) => (area, answer) => {
    const box = h('div.glk-opts');
    list.forEach((o) => box.append(h('button.btn', { type: 'button', onclick: (e) => {
      const good = o === ok; e.currentTarget.classList.add(good ? 'on' : 'bad'); answer(good, good ? okMsg : badMsg);
    } }, o)));
    area.append(box);
  };

  const NAT7 = [0, 2, 4, 5, 7, 9, 11];
  const NAMES7 = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  function gameEar(el) {
    quiz(el, { id: 'ureche', title: 'Ce notă aud?', intro: 'Ascultă lamela lovită și alege numele notei. Folosește „Referință Do” dacă ai nevoie de un punct de sprijin.',
      next() {
        const w = rnd([67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84].filter((x) => NAT7.indexOf(x % 12) >= 0)), name = M.ro(w);
        const play = () => sw(w, { vel: 0.85 });
        return { prompt: 'Ce notă a sunat?', play, mount(area, answer) {
          area.append(h('button.btn', { type: 'button', onclick: () => sw(72, { vel: 0.7 }) }, 'Referință Do (Do5 scris)'));
          options(NAMES7, name, 'Corect: ' + name + '.', 'Era ' + name + '.')(area, answer);
        } };
      } });
  }
  function gameWritten(el) {
    quiz(el, { id: 'scris', title: 'Scris și sunet', intro: 'Glockenspielul sună cu două octave mai sus decât se scrie. Ți se dă nota scrisă; alege cum sună în realitate.',
      next() {
        const w = rnd([60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84].filter((x) => x >= 55 && x <= 84)), ans = wl(w + SHIFT);
        const set = shuffle([wl(w), wl(w + 12), wl(w + SHIFT), wl(w + 36)]);
        return { prompt: 'Scrii ' + wl(w) + '. Cum sună?', play: null, mount(area, answer) {
          options(set, ans, 'Corect: ' + ans + ' (două octave mai sus).', 'Sună ' + ans + ', adică două octave mai sus decât scrii.')(area, answer);
        } };
      } });
  }
  function gameFind(el) {
    quiz(el, { id: 'lamele', title: 'Găsește lamela', intro: 'Ți se spune o notă scrisă; lovește lamela potrivită (etichetele sunt ascunse). Lamelele din rândul de sus sunt cele cu diez sau bemol.',
      next() {
        const w = rnd([60, 62, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84].filter((x) => x >= 60 && x <= 84)), tgt = w + SHIFT;
        const nm = M.ro(w) + oct(w) + (isBlack(w) ? ' (' + M.name(w) + ')' : '');
        return { prompt: 'Găsește ' + nm + ' scris', play: null, mount(area, answer) {
          const k = kb({ labels: 'none', from: 79, to: 108, onHit: (m) => { strike(m); if (m === tgt) { k.color(m, 'good'); answer(true, 'Corect!'); } else { k.color(m, 'bad'); answer(false, 'Aceea era ' + wl(m - SHIFT) + '. Cea cerută e lângă cea cu contur verde.'); k.color(tgt, 'good'); } } });
          area.append(k.el);
        } };
      } });
  }

  /* ---------- tab Cântă ---------- */
  const KEYMAP = { a: 72, w: 73, s: 74, e: 75, d: 76, f: 77, t: 78, g: 79, y: 80, h: 81, u: 82, j: 83, k: 84, z: 60, x: 62, c: 64, v: 65, b: 67, n: 69, m: 71 };
  function tabPlay(el) {
    const k = kb({ labels: cfg.label });
    const seg = (label, opts, get, set) => {
      const box = h('div.row', { role: 'group', 'aria-label': label }, h('span.small.muted', label));
      opts.forEach(([v, t]) => box.append(h('button.btn', { type: 'button', 'aria-pressed': String(get() === v), onclick: () => { set(v); [...box.querySelectorAll('button')].forEach((x, i) => x.setAttribute('aria-pressed', String(opts[i][0] === v))); } }, t)));
      return box;
    };
    const vel = h('input', { type: 'range', min: 30, max: 100, value: 80, 'aria-label': 'Forța loviturii' });
    k.el.querySelectorAll('.glk-bar').forEach(() => {});
    const gliss = h('button.btn', { type: 'button', onclick: () => {
      let i = 0; const ms = []; for (let m = 96; m <= 108; m++) if (NAT7.indexOf(m % 12) >= 0) ms.push(m);
      const t = A.now() + 0.03; ms.forEach((m, j) => { strike(m, { when: t + j * 0.07, vel: 0.65 }); });
      ms.forEach((m, j) => setTimeout(() => k.flash(m, 160), j * 70)); void i;
    } }, 'Glissando în Do major');
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      const w = KEYMAP[e.key.toLowerCase()]; if (w == null) return;
      k.hit(w + SHIFT);
    };
    document.addEventListener('keydown', onKey); S.onLeave(() => document.removeEventListener('keydown', onKey));
    // forța loviturii prin ciocan: folosim o tastă de viteză globală
    el.append(h('div.stage',
      h('p.small.muted', 'Atinge lamelele sau trage degetul/mausul peste ele pentru glissando. Pe tastatură: rândul A–K (Do5–Do6 scris), plus Z–M pentru octava de dedesubt.'),
      k.el,
      h('div.row',
        seg('Ciocănel', [['dur', 'Dur (strălucitor)'], ['moale', 'Moale']], () => cfg.mallet, (v) => { cfg.mallet = v; S.store.set('glockenspiel.mallet', v); }),
        seg('Etichete', [['scris', 'Nota scrisă'], ['real', 'Nota care sună'], ['none', 'Fără']], () => cfg.label, (v) => { cfg.label = v; S.store.set('glockenspiel.label', v); k.setLabels(v); })),
      h('div.row', gliss, h('button.btn', { type: 'button', onclick: () => { sw(72, { vel: 0.8 }); setTimeout(() => sw(72, { vel: 0.5 }), 0); } }, 'Aud Do scris'), h('span.small.muted', 'Etichetele arată implicit nota SCRISĂ; ceea ce auzi e cu două octave mai sus.'))),
      h('div.card', h('h3', 'Metronom'), S.ui.metronome({ bpm: 80, beats: 4 })));
    void vel;
  }

  function tabTrain(el) {
    const games = [['ureche', 'Ce notă aud?', gameEar], ['scris', 'Scris și sunet', gameWritten], ['lamele', 'Găsește lamela', gameFind], ['ritm', 'Ritm', rhythmGame]];
    let cur = S.store.get('glockenspiel.game', 'ureche');
    const sel = h('div.row', { role: 'group', 'aria-label': 'Alege jocul' }), body = h('div.col');
    const show = (id) => {
      cur = id; S.store.set('glockenspiel.game', id);
      [...sel.children].forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === id)));
      body.replaceChildren(); const g = games.find((x) => x[0] === id) || games[0]; g[2](body);
    };
    games.forEach((g) => sel.append(h('button.btn', { type: 'button', 'data-id': g[0], onclick: () => show(g[0]) }, g[1])));
    el.append(sel, body); show(cur);
  }

  function tabPieces(el) {
    const order = ['oda', 'iacob', 'twinkle', 'jingle', 'sclipire'];
    let cur = S.store.get('glockenspiel.piesa', 'oda');
    if (order.indexOf(cur) < 0) cur = 'oda';
    const sel = h('div.row', { role: 'group', 'aria-label': 'Alege piesa' }), body = h('div.col');
    const show = (id) => {
      cur = id; S.store.set('glockenspiel.piesa', id);
      [...sel.children].forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === id)));
      body.replaceChildren(); runLeaveSafe(); melodyWidget(body, id, {});
    };
    order.forEach((id) => sel.append(h('button.btn', { type: 'button', 'data-id': id, onclick: () => show(id) }, MEL[id].title.split(' (')[0])));
    el.append(h('p.small.muted', 'Notele sunt cele SCRISE (octava 5); sună cu două octave mai sus. Mod de lucru: ascultă, apoi exersează pas cu pas, apoi ridică tempoul. Sclipire este un motiv original compus pentru acest curs; celelalte sunt din domeniul public.'), sel, body);
    show(cur);
  }
  function runLeaveSafe() { /* timerele vechi sunt curățate la schimbarea tabului; widgetul vechi e înlocuit în DOM */ }

  function tabRef(el) {
    const tri = h('div.grid');
    TRIADS.forEach((t) => tri.append(h('div.card', h('h4', t.n), h('p.small.muted', 'Note scrise: ' + t.w.map((w) => M.ro(M.midi(w)) + oct(M.midi(w))).join(' – ')),
      h('div.row', h('button.btn', { type: 'button', onclick: () => playChord(t.w.map((w) => M.midi(w)), true) }, 'Arpegiu'), h('button.btn', { type: 'button', onclick: () => playChord(t.w.map((w) => M.midi(w)), false) }, 'Acord')))));
    const fact = h('div.card.prose', { html:
      '<h3>Fișă rapidă</h3><table><tbody>' +
      '<tr><th>Familie</th><td>Percuție cu înălțime determinată (idiofon cu lamele)</td></tr>' +
      '<tr><th>Material</th><td>lamele de oțel acordate, așezate ca pe un pian</td></tr>' +
      '<tr><th>Întindere</th><td>în mod obișnuit Sol5–Do8 (sunet real), aproximativ două octave și jumătate; modelele mici sau școlare pot avea altă întindere</td></tr>' +
      '<tr><th>Notație</th><td>se scrie cu două octave mai jos decât sună (Do5 scris sună Do7)</td></tr>' +
      '<tr><th>Ciocănele</th><td>dure (plastic sau metal) pentru sunet strălucitor; mai moi pentru un sunet mai rotund</td></tr>' +
      '<tr><th>Sunet</th><td>pătrunzător și limpede; se stinge singur, mai repede în registrul acut</td></tr></tbody></table>' });
    el.append(h('div.col', h('h3', 'Game'), h('p.small.muted', 'Alege o gamă ca să vezi lamelele ei pe claviatură și ca să o asculți.')), (() => { const d = h('div'); scaleWidget(d); return d; })(),
      h('h3', 'Acorduri de bază'), h('p.small.muted', 'Pe glockenspiel acordurile se cântă cu două sau patru ciocănele, sau ca arpegii (note una după alta).'), tri, fact);
  }

  /* ---------- demo-uri pentru lecții ---------- */
  const miniKb = (el, from, to, labels, extra) => { const k = kb({ from, to, labels }); el.append(h('div.stage', k.el, extra || null)); return k; };
  const WN = (n) => M.midi(n) + SHIFT;

  function demoIntro(el) { miniKb(el, WN('C5'), WN('C6'), 'scris', h('p.small.muted', 'Încearcă: lovește lamelele. Observă cum cele „negre” (cu diez/bemol) sunt în rândul de sus.')); }
  function demoPitch(el) {
    const note = h('p.glk-fb', 'Alege o lamelă.');
    const k = kb({ from: WN('C5'), to: WN('C6'), labels: 'scris', onHit: (m) => { strike(m); note.textContent = 'Scris: ' + M.ro(m - SHIFT) + oct(m - SHIFT) + ' (' + M.name(m - SHIFT) + ')  →  sună: ' + M.ro(m) + oct(m) + ' (' + M.name(m) + ')'; } });
    el.append(h('div.stage', k.el, note));
  }
  function demoMallet(el) {
    const w = WN('G5');
    el.append(h('div.stage', h('p.small.muted', 'Aceeași lamelă, două tipuri de ciocănele (simulate). Compară strălucirea.'),
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => strike(w, { mallet: 'dur', vel: 0.85 }) }, 'Dur'),
        h('button.btn', { type: 'button', onclick: () => strike(w, { mallet: 'moale', vel: 0.85 }) }, 'Moale'),
        h('span.small.muted', 'O lamelă lovită prea apăsat sună mat.'))));
  }
  function demoPosture(el) { miniKb(el, WN('C5'), WN('C6'), 'scris', h('p.small.muted', 'Rândul de jos (aproape de tine): notele naturale. Rândul de sus: alteratele. Caută Do, apoi Sol.')); }
  function demoScale(el) { melodyWidget(el, 'scara', { hands: true }); }
  function demoRhythm(el) {
    const b = bag();
    let pat = [1, 0, 1, 0, 1, 1, 1, 0], bpm = 90, step = -1;
    const cells = pat.map((v, i) => h('button.glk-cell', { type: 'button', 'aria-pressed': String(!!v), 'aria-label': 'Pasul ' + (i + 1),
      onclick: () => { pat[i] = pat[i] ? 0 : 1; cells[i].setAttribute('aria-pressed', String(!!pat[i])); cells[i].textContent = pat[i] ? '●' : '·'; } }, v ? '●' : '·'));
    const m = S.metronome({ bpm, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(s, time) { if (s % 2 === 0) A.tone(s === 0 ? 1568 : 1046, { when: time, dur: 0.03, type: 'square', gain: 0.08, release: 0.03 }); if (pat[s]) sw(s % 2 ? 72 : 76, { when: time, vel: s % 2 ? 0.55 : 0.8 }); },
      onStep(s) { cells.forEach((c, i) => c.classList.toggle('now', i === s)); },
      onStop() { cells.forEach((c) => c.classList.remove('now')); go.textContent = 'Pornește'; } });
    const lab = h('span.num', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; m.bpm = bpm; lab.textContent = bpm + ' BPM'; } });
    const go = h('button.btn.primary', { type: 'button', onclick: () => { m.bpm = bpm; const on = m.toggle(); go.textContent = on ? 'Oprește' : 'Pornește'; } }, 'Pornește');
    const preset = (name, p) => h('button.btn', { type: 'button', onclick: () => { pat = p.slice(); cells.forEach((c, i) => { c.setAttribute('aria-pressed', String(!!pat[i])); c.textContent = pat[i] ? '●' : '·'; }); } }, name);
    el.append(h('div.stage', h('p.small.muted', 'O măsură în 4/4 cu opt optimi. Apasă pe pătrate ca să pui sau să scoți lovituri. Pașii 1, 3, 5, 7 sunt timpii.'),
      h('div.glk-cells', cells),
      h('div.row', go, h('label.row.small', { style: { gap: '8px' } }, 'Tempo ', range, lab)),
      h('div.row', preset('Pătrimi', [1, 0, 1, 0, 1, 0, 1, 0]), preset('Optimi', [1, 1, 1, 1, 1, 1, 1, 1]), preset('Sincopă', [1, 0, 0, 1, 1, 0, 1, 0]))));
    void b;
  }
  function demoMelody(key) { return (el) => melodyWidget(el, key, {}); }
  function demoDyn(el) {
    let v = 0.6;
    const lab = h('span.num', 'Forță: mijlocie');
    const range = h('input', { type: 'range', min: 15, max: 100, value: 60, 'aria-label': 'Forța loviturii', oninput: () => { v = +range.value / 100; lab.textContent = 'Forță: ' + (v < 0.35 ? 'piano' : v < 0.7 ? 'mijlocie' : 'forte'); } });
    const w = WN('E5');
    el.append(h('div.stage', h('p.small.muted', 'Dinamica vine din înălțimea ciocănelului și din viteza cu care îl cobori. Glockenspielul se aude peste orchestră chiar la piano.'),
      h('div.row', range, lab),
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => strike(w, { vel: v }) }, 'Lovitură'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.03; for (let i = 0; i < 12; i++) strike(w, { when: t + i * 0.075, vel: v * (0.55 + 0.04 * i) }); } }, 'Tremolo (rol)'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.03; [0, 1, 2, 3].forEach((i) => strike(WN('C5') + i * 0, { when: t + i * 0.3, vel: [0.25, 0.4, 0.65, 1][i] })); } }, 'Crescendo'))));
  }
  function demoIntervals(el) {
    const defs = [['Terță (Do–Mi)', 'C5', 'E5'], ['Cvintă (Do–Sol)', 'C5', 'G5'], ['Octavă (Do–Do)', 'C5', 'C6'], ['Sextă (Do–La)', 'C5', 'A5']];
    el.append(h('div.stage', h('p.small.muted', 'Cu un ciocănel în fiecare mână lovești două lamele deodată. Ascultă intervalele.'),
      h('div.row', defs.map((d) => h('button.btn', { type: 'button', onclick: () => { sw(M.midi(d[1]), { vel: 0.75 }); sw(M.midi(d[2]), { vel: 0.75 }); } }, d[0]))),
      h('div.row', defs.map((d) => h('button.btn', { type: 'button', onclick: () => { sw(M.midi(d[1]), { vel: 0.75 }); setTimeout(() => sw(M.midi(d[2]), { vel: 0.75 }), 450); } }, 'Pe rând: ' + d[0].split(' ')[0])))));
  }
  function demoScales(el) { scaleWidget(el); }
  function demoGliss(el) {
    el.append(h('div.stage', h('p.small.muted', 'Glissando: tragi ciocănelul peste lamele într-o singură mișcare. Pe lamele sare de la una la alta, deci sună ca o scară foarte rapidă.'),
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => { const t = A.now() + 0.03; for (let i = 0; i < 13; i++) { const m = M.midi('C5') + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][i]; if (m <= 84) sw(m, { when: t + i * 0.05, vel: 0.6 }); } } }, 'Glissando în sus'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.03; for (let i = 0; i < 8; i++) sw(M.midi('C6') - [0, 1, 3, 5, 7, 8, 10, 12][i], { when: t + i * 0.06, vel: 0.6 }); } }, 'Glissando în jos')),
      h('div.card', { style: { background: 'transparent', borderColor: 'var(--stage-line)' } }, h('p.small.muted', 'Numără pauzele cu metronomul:'), S.ui.metronome({ bpm: 72, beats: 4 }))));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'ce-este', title: 'Ce este glockenspielul', level: 1, minutes: 5, demo: demoIntro, html:
      '<p>Glockenspielul (din germană: <em>Glocken</em> = clopote, <em>Spiel</em> = joc) este un instrument de percuție cu înălțime muzicală: un set de lamele de oțel acordate, așezate pe un cadru ca tastele unui pian. Se cântă lovind lamelele cu două ciocănele (sau, avansat, patru).</p>' +
      '<p>Sunetul este limpede, strălucitor, cu un ton de clopoțel care străbate chiar o orchestră întreagă. Îl auzi în orchestră, în fanfară, în sala de clasă a școlilor de muzică și în multe aranjamente de sărbători.</p>' +
      '<ul><li><b>Lamelele lungi</b> sunt grave, cele scurte sunt acute.</li><li><b>Rândul de jos</b> (aproape de tine): notele naturale Do, Re, Mi, Fa, Sol, La, Si.</li><li><b>Rândul de sus</b>: notele alterate (diezi și bemoli), ca tastele negre ale pianului.</li></ul>' +
      '<p class="note">Ce poți face acum: lovește lamelele din demo și ascultă. Sunetul se stinge singur, nu trebuie să-l oprești.</p>' },
    { id: 'scris-sunet', title: 'Scris și sunet: două octave', level: 1, minutes: 6, demo: demoPitch, html:
      '<p>Glockenspielul este un instrument <b>transpozitor</b>: sună cu <b>două octave mai sus</b> decât este scris. O notă Do5 pe portativ sună Do7. Compozitorii scriu astfel ca să nu umple portativul de linii suplimentare.</p>' +
      '<p>Întinderea obișnuită a glockenspielului de orchestră este de aproximativ două octave și jumătate: sunetul real merge de la Sol5 la Do8 (modelele școlare pot varia), adică scris Sol3–Do6.</p>' +
      '<p>În acest curs, etichetele lamelelor arată implicit <b>nota scrisă</b>, ca să poți citi partituri. Poți comuta oricând pe „Nota care sună” în tabul „Cântă”.</p>' +
      '<div class="note">Reținere: scrii Do5, auzi Do7. Numele notei (Do) rămâne aceeași, doar octava se schimbă.</div>' },
    { id: 'ciocanele', title: 'Ciocănelele și lovitura', level: 1, minutes: 6, demo: demoMallet, html:
      '<p>Pentru sunetul strălucitor al glockenspielului se folosesc ciocănele <b>dure</b>, din plastic sau metal. Ciocănelele mai moi dau un sunet mai rotund și mai puțin ascuțit, dar mai greu de auzit într-un ansamblu.</p>' +
      '<p><b>Cum lovești:</b></p>' +
      '<ul><li>Lovește aproape de <b>mijlocul</b> lamelei, pe axa ei, nu la capete.</li><li>Lasă ciocănelul să <b>ricoșeze</b> imediat: nu-l ține apăsat pe lamelă, altfel sunetul se înăbușă.</li><li>Mișcarea vine din <b>încheietură</b>, relaxată, ca atunci când bați ușor în ușă.</li><li>Fiecare lamelă este susținută în punctele ei de vibrație, de aceea sună liber când e lovită corect.</li></ul>' +
      '<p>Pentru a opri o notă o atingi cu un deget sau cu palma liberă; la glockenspielul obișnuit nu există pedală.</p>' },
    { id: 'pozitie', title: 'Poziția și ținerea ciocănelelor', level: 1, minutes: 6, demo: demoPosture, html:
      '<p>Așază-te sau stai drept în fața instrumentului, cu lamelele la înălțimea taliei sau puțin mai sus, în așa fel încât brațele să formeze un unghi lejer de aproximativ 90° la cot.</p>' +
      '<p><b>Ținerea ciocănelului:</b> între degetul mare și partea laterală a degetului arătător, aproximativ la o treime din lungimea tijei, ca un punct de sprijin. Celelalte degete se închid lejer în jurul mânerului. Palmele privesc în jos.</p>' +
      '<ul><li>Umerii relaxați, fără încordare în încheietură.</li><li>Privește lamelele, nu mâinile; după câteva ore de exersare vei simți distanțele.</li><li>Stânga și dreapta cântă în același plan, cu ciocănelele aproape paralele.</li></ul>' +
      '<p class="note">Încearcă: găsește Do, apoi Sol, cu ochii pe lamele. Repetă fără să te uiți la mâini.</p>' },
    { id: 'gama-do', title: 'Gama Do major și alternarea mâinilor', level: 1, minutes: 8, demo: demoScale, html:
      '<p>Gama Do major folosește numai lamelele din rândul de jos: <b>Do Re Mi Fa Sol La Si Do</b>.</p>' +
      '<p><b>Alternarea mâinilor</b> (sticking): lovești ca la mers, cu mâinile pe rând, dreapta (D) și stânga (S). Începe cu dreapta pe notele de început de măsură, apoi continuă D S D S… Așa cânți egal și rapid, fără să îți încurci brațele.</p>' +
      '<ul><li>În demo, literele D și S arată mâna sugerată.</li><li>Începe lent (60–70 BPM), cu sunet egal pe fiecare notă.</li><li>Crește tempoul abia când nu mai greșești.</li></ul>' },
    { id: 'ritm', title: 'Ritm: pătrimi, optimi, sincope', level: 1, minutes: 8, demo: demoRhythm, html:
      '<p>Un instrument melodic are nevoie de ritm bun. În măsura de 4/4 numărăm patru timpi: <b>1 2 3 4</b>. O pătrime durează un timp; o optime, jumătate (numărăm „1 și 2 și”).</p>' +
      '<ul><li><b>Pătrimi</b>: o lovitură pe fiecare timp.</li><li><b>Optimi</b>: două lovituri pe timp.</li><li><b>Sincopă</b>: accentul cade între timpi (pe „și”).</li></ul>' +
      '<p>În demo, construiește-ți ritmul, apoi cântă tu peste el pe aceeași lamelă. Încearcă să lovești odată cu metronomul, nu înaintea lui.</p>' },
    { id: 'oda', title: 'Prima piesă: Oda bucuriei', level: 1, minutes: 9, demo: demoMelody('oda'), html:
      '<p>Tema din finalul Simfoniei a 9-a de Beethoven e potrivită pentru început: se mișcă pe trepte și are un ritm simplu.</p>' +
      '<p><b>Notele (scrise):</b> Mi Mi Fa Sol | Sol Fa Mi Re | Do Do Re Mi | Mi (pătrime cu punct) Re (optime) Re (două timpi).</p>' +
      '<ul><li>Ascultă mai întâi de la început până la sfârșit.</li><li>Folosește „Exersează pas cu pas”: lovești doar lamela marcată.</li><li>Apoi cântă fără ajutorul ecranului, lent, cu metronomul.</li></ul>' },
    { id: 'iacob', title: 'Frate Iacob: sărituri și cvintă', level: 2, minutes: 8, demo: demoMelody('iacob'), html:
      '<p>„Frate Iacob” este o melodie populară cunoscută în multe limbi. Are câteva sărituri: Mi – Do (în jos) este o <b>terță</b>, iar Do – Sol grav, la final, este o <b>cvartă</b>.</p>' +
      '<p>Ritmul amestecă pătrimi cu optimi (G A G F la mijloc), deci numără „1 și 2 și” în minte.</p>' +
      '<ul><li>Joacă fiecare frază de două măsuri separat, apoi leagă-le cu următoarea.</li><li>Ultima frază coboară în Sol grav (Sol4 scris): privește rândul de jos, la stânga.</li></ul>' },
    { id: 'twinkle', title: 'Twinkle, twinkle: salturi mari și repetiții', level: 2, minutes: 8, demo: demoMelody('twinkle'), html:
      '<p>Melodia „Twinkle, twinkle, little star” provine dintr-un cântec francez („Ah! vous dirai-je, maman”) și a fost folosită de Mozart pentru variațiuni; este din domeniul public.</p>' +
      '<p>Începe cu salt de cvintă (Do – Sol) și se repetă pe perechi de note. Cântă fiecare pereche cu mâini alternate: de exemplu D–S, apoi D–S.</p>' +
      '<p class="note">Atenție la ritm: pe fiecare ultim cuvânt al frazei notele durează două timpi.</p>' },
    { id: 'dinamica', title: 'Dinamica, tremolo și accente', level: 2, minutes: 8, demo: demoDyn, html:
      '<p>Chiar dacă sunetul glockenspielului este mereu strălucitor, poți cânta <b>piano</b> (încet) și <b>forte</b> (tare). Controlezi forța prin înălțimea ciocănelului la pornire și viteza loviturii.</p>' +
      '<ul><li><b>Piano</b>: ciocănelul pornește de la 2–3 cm deasupra lamelei.</li><li><b>Forte</b>: de la 10–15 cm, cu mișcare clară de încheietură.</li><li><b>Accent</b>: o lovitură puțin mai puternică la începutul măsurii.</li><li><b>Tremolo (rol)</b>: lovituri foarte rapide și alternate pe aceeași lamelă, pentru ca nota să pară susținută; pe glockenspiel este eficient, dar nu la fel de lung ca pe vibrafon.</li></ul>' },
    { id: 'game', title: 'Gama cu alterații: Sol, Fa, Re major', level: 2, minutes: 9, demo: demoScales, html:
      '<p>Când trecem la alte game, apar lamele din rândul de sus. Verifică după regula tonurilor și semitonurilor (T T S T T T S):</p>' +
      '<ul><li><b>Sol major</b>: Sol La Si Do Re Mi <b>Fa♯</b> Sol</li><li><b>Fa major</b>: Fa Sol La <b>Si♭</b> Do Re Mi Fa</li><li><b>Re major</b>: Re Mi <b>Fa♯</b> Sol La Si <b>Do♯</b> Re</li></ul>' +
      '<p>Pe instrument, Fa♯ și Sol♭ sunt aceeași lamelă, la fel Si♭ și La♯. Alege gama în demo și ascultă-i sunetul.</p>' },
    { id: 'acorduri', title: 'Intervale și acorduri cu două ciocănele', level: 2, minutes: 9, demo: demoIntervals, html:
      '<p>Cu un ciocănel în fiecare mână poți lovi două lamele deodată. Prin urmare poți cânta intervale: <b>terță</b> (Do–Mi), <b>cvintă</b> (Do–Sol), <b>octavă</b> (Do–Do).</p>' +
      '<p>Cu patru ciocănele (două în fiecare mână, tehnică avansată) se cântă acorduri complete. În tabul „Game și acorduri” poți asculta triadele de bază ca arpegii sau blocuri.</p>' +
      '<p class="note">Începe încet și lovește cu aceeași forță ambele ciocănele: ele trebuie să atingă lamelele în același moment.</p>' },
    { id: 'jingle', title: 'Piesă de sezon: Jingle Bells', level: 2, minutes: 9, demo: demoMelody('jingle'), html:
      '<p>„Jingle Bells” a fost compusă de James Lord Pierpont (1857) și este din domeniul public. Prima frază folosește aceeași notă de multe ori, deci tot ce contează e un ritm egal.</p>' +
      '<ul><li>E E E (Mi Mi Mi: două lovituri de un timp și a treia de două timpi).</li><li>E G C D E: mișcare spre Do și apoi pe Mi.</li><li>Folosește D S alternat și ține tempoul constant.</li></ul>' },
    { id: 'gliss', title: 'Glissando și numărarea pauzelor', level: 3, minutes: 9, demo: demoGliss, html:
      '<p>Glockenspielul apare în orchestră cu accente scurte, luminoase. Rolul tău este adesea ca să <b>numeri pauzele</b> corect și să intri precis.</p>' +
      '<ul><li><b>Glissando</b>: ciocănelul alunecă pe lamele, de jos în sus; sunetul seamănă cu o scară foarte rapidă.</li><li><b>Pauze lungi</b>: numără măsurile cu voce în gând (1 2 3 4, 2 2 3 4…).</li><li><b>Intrarea</b>: pregătește ciocănelele deasupra lamelei cu o măsură înainte.</li></ul>' },
    { id: 'sclipire', title: 'Interpretare: motivul „Sclipire”', level: 3, minutes: 10, demo: demoMelody('sclipire'), html:
      '<p>„Sclipire” este un motiv scurt și <b>original</b>, scris pentru acest curs. Folosește arpegii de Do major, apoi Fa major, apoi o coborâre.</p>' +
      '<ul><li>Gândește frazele: urcă (crescendo), apoi coboară (diminuendo).</li><li>Menține pulsul constant, fără să te grăbești la salturile mari.</li><li>Cântă piano la început și crește forța spre vârf.</li></ul>' +
      '<p>Când ți se pare stabil, încearcă să-l cânți cu metronomul la 60, apoi la 84 BPM.</p>' },
  ];

  S.register({
    id: 'glockenspiel',
    name: 'Glockenspiel',
    family: 'Percuție',
    tagline: 'Lamele de oțel cu sunet strălucitor, ca de clopoței.',
    intro: 'Un set de lamele de oțel acordate, lovite cu ciocănele dure. Sună cu două octave mai sus decât se scrie și se aude limpede peste orice ansamblu.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPieces },
      { id: 'game', label: 'Game și acorduri', render: tabRef },
    ],
  });
})();
