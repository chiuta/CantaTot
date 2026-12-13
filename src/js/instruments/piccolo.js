/* SPDX-License-Identifier: Apache-2.0 */
/* Piccolo (flaut mic în Do) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= stil ================= */
  if (!document.getElementById('piccolo-style')) {
    const st = document.createElement('style');
    st.id = 'piccolo-style';
    st.textContent = `
.piccolo-dia svg{display:block;width:100%;height:auto}
.piccolo-dia .tube{fill:currentColor;fill-opacity:.08;stroke:currentColor;stroke-opacity:.4}
.piccolo-dia .k{fill:var(--surface);stroke:currentColor;stroke-width:1.6}
.stage .piccolo-dia .k{fill:#14201e}
.piccolo-dia .k.on{fill:var(--brass);stroke:var(--brass)}
.stage .piccolo-dia .k.on{fill:#e0a443;stroke:#e0a443}
.piccolo-dia text{fill:currentColor;font:600 9px var(--font-body);opacity:.75;text-anchor:middle}
.piccolo-dia.big{max-width:520px;width:100%}
.piccolo-dia.mini{max-width:200px}
.piccolo-big{font:800 2.4rem/1 var(--font-display)}
.piccolo-read{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:baseline;min-height:3rem}
.piccolo-keys{display:flex;gap:5px;padding-bottom:6px}
.piccolo-key{flex:0 0 auto;min-width:54px;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;padding:4px 6px;touch-action:none;user-select:none;-webkit-user-select:none}
.piccolo-key small{font-weight:500;opacity:.65;font-size:.68rem}
.piccolo-key.nofing{border-style:dashed}
.piccolo-key.cur{background:#3a2e17 !important;border-color:#e0a443 !important}
.piccolo-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
.piccolo-card{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:4px;text-align:left;cursor:pointer;color:var(--ink);min-width:0}
.piccolo-card:hover{border-color:var(--ink)}
.piccolo-card b{font:800 1.1rem var(--font-display)}
.piccolo-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
@media (max-width:800px){.piccolo-two{grid-template-columns:minmax(0,1fr)}}
.piccolo-seq{display:flex;flex-wrap:wrap;gap:4px}
.piccolo-seq span{padding:4px 8px;border:1px solid var(--stage-line);border-radius:8px;font-weight:700;min-width:38px;text-align:center}
.piccolo-seq span.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.piccolo-opts{display:flex;flex-wrap:wrap;gap:8px}
.piccolo-opts .btn{min-height:44px;min-width:92px}
.piccolo-meter{position:relative;height:14px;border-radius:7px;background:#33443f}
.piccolo-meter i{position:absolute;top:-3px;width:4px;height:20px;border-radius:2px;background:#e0a443;left:50%;transition:left .08s}
.piccolo-meter b{position:absolute;left:50%;top:0;width:2px;height:14px;background:#d9e2dd}
.piccolo-score{display:flex;flex-wrap:wrap;gap:6px 20px;font-weight:600}
.piccolo-check label{display:flex;gap:10px;align-items:flex-start;padding:6px 0;cursor:pointer}
.piccolo-check input{width:20px;height:20px;margin-top:2px;accent-color:var(--brass)}
`;
    document.head.append(st);
  }

  /* ================= date ================= */
  const NAMES = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const INTL = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const oct = (m) => Math.floor(m / 12) - 1;
  const nm = (m) => NAMES[m % 12];
  const nmo = (m) => nm(m) + oct(m);
  const full = (m) => nmo(m) + ' (' + INTL[m % 12] + oct(m) + ')';
  /* Se notează D4–C7 (scris); sună cu o octavă mai sus. */
  const LO = 62, HI = 96;
  /* Digitații (flaut Boehm, scris): stânga [T=deget mare, 1 2 3, G=Sol♯] | dreapta [1 2 3, E=Mi♭] */
  const FING = {
    62: 'T123|123', 63: 'T123|123E', 64: 'T123|12', 65: 'T123|1', 66: 'T123|3', 67: 'T123|',
    68: 'T123G|', 69: 'T12|', 70: 'T1|1', 71: 'T1|', 72: '1|', 73: '|',
  };
  const fingOf = (w) => FING[w] != null ? FING[w] : (w >= 74 && w <= 83 ? FING[w - 12] : null);
  const regOf = (w) => (w <= 73 ? 1 : w <= 85 ? 2 : w <= 97 ? 3 : 4);
  const REGN = { 1: 'registrul grav (D4–C♯5)', 2: 'registrul mediu (D5–C♯6)', 3: 'registrul acut (D6–C7)' };
  const hz = (w, c) => M.freq(w + 12) * Math.pow(2, (c || 0) / 1200);
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const btn = (label, fn, cls) => h('button.btn' + (cls || ''), { type: 'button', onclick: fn }, label);

  /* ================= sunet ================= */
  const parts = (w) => (w < 84 ? [1, 0.38, 0.2, 0.09, 0.04] : [1, 0.16, 0.04]);
  const gainOf = (w) => (w < 78 ? 0.2 : w < 90 ? 0.16 : 0.11);
  function chiff(w, when) {
    A.noise({ when, dur: 0.07, gain: 0.05, filter: 'bandpass', freq: Math.min(hz(w) * 1.5, 9000), q: 1.2, attack: 0.004 });
  }
  function play(w, when, dur, cents) {
    const t = when || A.now();
    chiff(w, t);
    return A.tone(hz(w, cents), { partials: parts(w), when: t, dur, gain: gainOf(w), attack: 0.035, release: 0.09, cutoff: 7000, vibrato: dur && dur > 0.8 ? { rate: 5, depth: 8, delay: 0.3 } : null });
  }
  function hold(w, cents) {
    chiff(w, A.now());
    const v = A.tone(hz(w, cents), { partials: parts(w), dur: null, gain: gainOf(w), attack: 0.04, release: 0.1, cutoff: 7000 });
    return { stop: () => v.stop(), setCents: (c) => v.setFreq(hz(w, c), 0.02) };
  }

  /* ================= diagramă ================= */
  const KEYPOS = { T: [16, 54, 9], L1: [44, 28, 9], L2: [66, 28, 9], L3: [88, 28, 9], G: [108, 17, 6], R1: [136, 28, 9], R2: [158, 28, 9], R3: [180, 28, 9], E: [204, 42, 7] };
  const SVGNS = 'http://www.w3.org/2000/svg';
  function keysOf(code) {
    const [l, r] = code.split('|'), s = new Set();
    for (const c of l) s.add(c === 'T' || c === 'G' ? c : 'L' + c);
    for (const c of r) s.add(c === 'E' ? 'E' : 'R' + c);
    return s;
  }
  function diagram(w, cls) {
    const code = fingOf(w), on = code != null ? keysOf(code) : new Set();
    const wrap = h('div.piccolo-dia' + (cls ? '.' + cls : ''), { role: 'img', 'aria-label': code != null ? 'Digitație pentru ' + nmo(w) + ': ' + describe(code) : 'Digitație necunoscută în această aplicație pentru ' + nmo(w) });
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 224 76');
    const add = (tag, attrs, text) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text) e.textContent = text; svg.append(e); return e; };
    add('rect', { class: 'tube', x: 4, y: 19, width: 216, height: 18, rx: 9 });
    for (const k in KEYPOS) { const p = KEYPOS[k]; add('circle', { class: 'k' + (on.has(k) ? ' on' : ''), cx: p[0], cy: p[1], r: p[2] }); }
    add('text', { x: 16, y: 72 }, 'deget mare');
    add('text', { x: 76, y: 70 }, 'mâna stângă');
    add('text', { x: 170, y: 70 }, 'mâna dreaptă');
    add('text', { x: 108, y: 9 }, 'Sol♯');
    add('text', { x: 204, y: 62 }, 'Mi♭');
    wrap.append(svg);
    if (code == null) wrap.append(h('p.muted.small', 'Digitația notelor din ultima octavă nu o dăm aici: ea variază și se învață cu profesorul și cu un tabel de digitații.'));
    return wrap;
  }
  function describe(code) {
    const [l, r] = code.split('|'), L = [], R = [];
    for (const c of l) L.push(c === 'T' ? 'deget mare' : c === 'G' ? 'Sol♯' : c);
    for (const c of r) R.push(c === 'E' ? 'degetul mic (Mi♭)' : c);
    return 'stânga: ' + (L.join(' ') || 'nimic') + '; dreapta: ' + (R.join(' ') || 'nimic');
  }

  /* ================= componente reutilizabile ================= */
  /* Rând de note de apăsat (ținere cu pointer). */
  function keyRow(from, to, onDown, onUp) {
    const row = h('div.piccolo-keys'), map = {};
    for (let w = from; w <= to; w++) {
      const b = h('button.btn.piccolo-key' + (fingOf(w) == null ? '.nofing' : ''), { type: 'button', 'aria-label': full(w), title: full(w) }, nm(w), h('small', oct(w) + ''));
      const down = (e) => { e.preventDefault(); onDown(w, b); };
      b.addEventListener('pointerdown', down);
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => onUp && onUp(w, b)));
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) onDown(w, b); } });
      b.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') onUp && onUp(w, b); });
      map[w] = b; row.append(b);
    }
    return { row, map };
  }
  /* Redă o secvență [[w, bătăi], ...] cu evidențiere. */
  function playSeq(seq, bpm, onStep, onEnd) {
    const spb = 60 / bpm, t0 = A.now() + 0.1;
    let t = 0; const timers = [];
    seq.forEach((n, i) => {
      const dur = n[1] * spb;
      if (n[0] != null) play(n[0], t0 + t, Math.max(0.12, dur * 0.92));
      timers.push(setTimeout(() => onStep && onStep(i, n), (0.1 + t) * 1000));
      t += dur;
    });
    timers.push(setTimeout(() => onEnd && onEnd(), (0.1 + t) * 1000 + 150));
    return () => timers.forEach(clearTimeout);
  }
  const scoreStore = (k, v) => { const old = S.store.get('piccolo.' + k, 0); if (v > old) { S.store.set('piccolo.' + k, v); return true; } return false; };

  /* ================= TAB: Cântă ================= */
  function tabPlay(el) {
    let voices = {}, cents = 0, curW = null;
    const stopAll = () => { for (const w in voices) voices[w].stop(); voices = {}; };
    S.onLeave(stopAll);
    const readout = h('div.piccolo-read');
    const diaBox = h('div');
    const meter = h('div.piccolo-meter', h('b'), h('i'));
    const centsLbl = h('span.num', '0 cenți');
    const show = (w) => {
      curW = w;
      readout.replaceChildren(h('span.piccolo-big', nm(w) + oct(w)), h('span', '(' + INTL[w % 12] + oct(w) + ' scris)'), h('b', 'Sună: ' + full(w + 12)), h('span.muted', REGN[regOf(w)] || 'peste ambitusul uzual'));
      diaBox.replaceChildren(diagram(w, 'big'));
    };
    const setCents = (c) => {
      cents = c; centsLbl.textContent = (c > 0 ? '+' : '') + c + ' cenți' + (c > 8 ? ' (sus)' : c < -8 ? ' (jos)' : ' (just)');
      meter.querySelector('i').style.left = 'calc(' + (50 + c / 1.2) + '% - 2px)';
      for (const w in voices) voices[w].setCents(c);
    };
    const kr = keyRow(LO, HI, (w, b) => { if (voices[w]) return; voices[w] = hold(w, cents); b.classList.add('cur'); show(w); }, (w, b) => { if (voices[w]) { voices[w].stop(); delete voices[w]; } b.classList.remove('cur'); });
    const slider = h('input', { type: 'range', min: -60, max: 60, value: 0, 'aria-label': 'Presiunea aerului și rotirea capului (cenți)', oninput: () => setCents(+slider.value) });
    /* tastatură: a s d f g h j k l = Do5 … Re6 (gama Do major) */
    const KM = { a: 72, s: 74, d: 76, f: 77, g: 79, h: 81, j: 83, k: 84, l: 86 };
    const kd = (e) => { if (e.repeat || /INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) return; const w = KM[e.key.toLowerCase()]; if (w && !voices[w]) { voices[w] = hold(w, cents); kr.map[w].classList.add('cur'); show(w); } };
    const ku = (e) => { const w = KM[e.key.toLowerCase()]; if (w && voices[w]) { voices[w].stop(); delete voices[w]; kr.map[w].classList.remove('cur'); } };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); });
    show(76); setCents(0);
    el.append(h('div.stage',
      readout, diaBox,
      h('div.col', h('label.field', h('span', 'Presiunea aerului / rotirea capului: ', centsLbl), slider), meter,
        h('p.muted.small', 'Piccolo-ul este sensibil: mai mult aer repezit ridică sunetul, rotirea capului spre interior îl coboară. Mută cursorul ca să auzi cât de puțin e „just”.')),
      h('div.scroll-x', kr.row),
      h('p.muted.small', 'Ține apăsată o notă. Tastatură: A S D F G H J K L = Do5 Re5 Mi5 Fa5 Sol5 La5 Si5 Do6 Re6. Notele cu margine întreruptă nu au digitație în aplicație (octava a treia: cu profesorul).')));
  }

  /* ================= TAB: Antrenament ================= */
  function tabTrain(el) {
    const modes = [['dig', 'Digitația → nota'], ['int', 'Intonația'], ['oct', 'Octava reală']];
    const box = h('div.col');
    const bar = h('div.piccolo-opts');
    let cleanup = null;
    S.onLeave(() => cleanup && cleanup());
    const go = (id) => {
      if (cleanup) cleanup(); cleanup = null; box.replaceChildren();
      [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', modes[i][0] === id));
      cleanup = ({ dig: gameDig, int: gameInt, oct: gameOct })[id](box) || null;
    };
    modes.forEach((m) => bar.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => go(m[0]) }, m[1])));
    el.append(h('div.stage', bar, box));
    go('dig');
  }
  function gameDig(box) {
    let n = 0, ok = 0, streak = 0, cur = null, locked = false;
    const best = S.store.get('piccolo.digBest', 0);
    const dia = h('div'), opts = h('div.piccolo-opts'), msg = h('p', { 'aria-live': 'polite' }, 'Ce notă (scrisă) arată digitația?');
    const score = h('div.piccolo-score');
    const upd = () => score.replaceChildren(h('span', 'Corecte: ' + ok + ' / ' + n), h('span', 'Serie: ' + streak), h('span', 'Cea mai lungă serie: ' + S.store.get('piccolo.digBest', 0)));
    const next = () => {
      locked = false;
      const w = 62 + rnd(22); cur = w;
      const pcs = new Set([w % 12]); while (pcs.size < 4) pcs.add(pick([62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73]) % 12);
      dia.replaceChildren(diagram(w, 'big'));
      opts.replaceChildren(...shuffle([...pcs]).map((pc) => h('button.btn', { type: 'button', onclick: () => answer(pc) }, nm(pc) + ' (' + INTL[pc] + ')')));
      msg.textContent = 'Ce notă (scrisă) arată digitația?'; msg.className = '';
    };
    const answer = (pc) => {
      if (locked) return; locked = true; n++;
      if (pc === cur % 12) { ok++; streak++; scoreStore('digBest', streak); msg.textContent = 'Corect! ' + full(cur); msg.className = 'good'; }
      else { streak = 0; msg.textContent = 'Nu. Era ' + nm(cur) + ' (' + INTL[cur % 12] + ').'; msg.className = 'bad'; }
      play(cur, null, 0.7); upd(); setTimeout(next, 1100);
    };
    box.append(h('p.muted', 'Digitațiile din octava a doua repetă octava întâi, deci răspunzi doar cu numele notei.'), score, dia, msg, opts);
    upd(); next(); void best;
  }
  function gameInt(box) {
    let round = 0, ok = 0, cur = null, off = 0, locked = true, running = false;
    const ROUNDS = 10;
    const msg = h('p', { 'aria-live': 'polite' }, 'Apasă „Începe”. Auzi nota de referință, apoi aceeași notă, uneori ușor falsă.');
    const score = h('div.piccolo-score'), opts = h('div.piccolo-opts');
    const upd = () => score.replaceChildren(h('span', 'Runda: ' + Math.min(round, ROUNDS) + ' / ' + ROUNDS), h('span', 'Corecte: ' + ok), h('span', 'Record: ' + S.store.get('piccolo.intBest', 0) + ' / ' + ROUNDS));
    const hear = () => { play(cur, null, 0.8, 0); play(cur, A.now() + 1.1, 0.8, off); };
    const next = () => {
      if (round >= ROUNDS) { const nb = scoreStore('intBest', ok); msg.textContent = 'Final: ' + ok + ' din ' + ROUNDS + (nb ? ' (record nou!)' : '') + '.'; running = false; locked = true; opts.replaceChildren(btn('Mai joacă', start, '.primary')); upd(); return; }
      round++; cur = 74 + rnd(20); off = pick([-30, -20, 0, 0, 20, 30]); locked = false; upd();
      msg.textContent = 'A doua notă este…'; msg.className = '';
      opts.replaceChildren(btn('Prea jos', () => ans(-1)), btn('Just', () => ans(0)), btn('Prea sus', () => ans(1)), btn('Ascultă iar', hear));
      hear();
    };
    const ans = (g) => {
      if (locked) return; locked = true;
      const truth = off < -8 ? -1 : off > 8 ? 1 : 0;
      if (g === truth) { ok++; msg.textContent = 'Corect (' + (off > 0 ? '+' : '') + off + ' cenți).'; msg.className = 'good'; } else { msg.textContent = 'Nu: nota era ' + (truth < 0 ? 'prea jos' : truth > 0 ? 'prea sus' : 'justă') + ' (' + (off > 0 ? '+' : '') + off + ' cenți).'; msg.className = 'bad'; }
      upd(); setTimeout(next, 1300);
    };
    const start = () => { round = 0; ok = 0; running = true; next(); };
    box.append(h('p.muted', 'Antrenează urechea pentru intonația din acut: 20–30 de cenți se aud clar la piccolo, o diferență pe care o corectezi cu aerul și cu capul instrumentului.'), score, msg, opts);
    opts.append(btn('Începe', start, '.primary')); upd(); void running;
    return () => { locked = true; };
  }
  function gameOct(box) {
    let ok = 0, n = 0, cur = null, locked = false;
    const msg = h('p', { 'aria-live': 'polite' }, 'Ce notă SUNĂ?'), opts = h('div.piccolo-opts'), q = h('div.piccolo-big'), score = h('div.piccolo-score');
    const upd = () => score.replaceChildren(h('span', 'Corecte: ' + ok + ' / ' + n));
    const next = () => {
      locked = false; cur = 72 + rnd(15);
      q.textContent = 'Scris: ' + nmo(cur);
      const right = oct(cur + 12), alts = shuffle([right - 1, right, right + 1, right + 2]).slice(0, 4);
      if (!alts.includes(right)) alts[0] = right;
      opts.replaceChildren(...shuffle(alts).map((o) => h('button.btn', { type: 'button', onclick: () => ans(o) }, nm(cur) + o)));
      msg.textContent = 'Ce notă sună de fapt? (piccolo sună cu o octavă mai sus)'; msg.className = '';
    };
    const ans = (o) => { if (locked) return; locked = true; n++; if (o === oct(cur + 12)) { ok++; msg.textContent = 'Corect: ' + full(cur + 12); msg.className = 'good'; } else { msg.textContent = 'Nu: sună ' + full(cur + 12) + '.'; msg.className = 'bad'; } play(cur, null, 0.7); upd(); setTimeout(next, 1100); };
    box.append(score, q, msg, opts); upd(); next();
  }

  /* ================= TAB: Piese ================= */
  const PIECES = [
    { id: 'oda', title: 'Oda bucuriei (Beethoven, domeniu public)', bpm: 96, n: [[76, 1], [76, 1], [77, 1], [79, 1], [79, 1], [77, 1], [76, 1], [74, 1], [72, 1], [72, 1], [74, 1], [76, 1], [76, 1.5], [74, 0.5], [74, 2],
      [76, 1], [76, 1], [77, 1], [79, 1], [79, 1], [77, 1], [76, 1], [74, 1], [72, 1], [72, 1], [74, 1], [76, 1], [74, 1.5], [72, 0.5], [72, 2]] },
    { id: 'frere', title: 'Frère Jacques (tradițional)', bpm: 100, n: [[72, 1], [74, 1], [76, 1], [72, 1], [72, 1], [74, 1], [76, 1], [72, 1], [76, 1], [77, 1], [79, 2], [76, 1], [77, 1], [79, 2],
      [79, .5], [81, .5], [79, .5], [77, .5], [76, 1], [72, 1], [79, .5], [81, .5], [79, .5], [77, .5], [76, 1], [72, 1], [72, 1], [67 + 12, 1], [72, 2], [72, 1], [67 + 12, 1], [72, 2]] },
    { id: 'mary', title: 'Mary Had a Little Lamb (tradițional)', bpm: 104, n: [[76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [76, 1], [76, 2], [74, 1], [74, 1], [74, 2], [76, 1], [79, 1], [79, 2],
      [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [76, 1], [76, 1], [76, 1], [74, 1], [74, 1], [76, 1], [74, 1], [72, 4]] },
  ];
  function tabPieces(el) {
    let stopFn = null, p = PIECES[0], bpm = p.bpm;
    const seqBox = h('div.piccolo-seq'), diaBox = h('div'), status = h('p.muted.small', 'Apasă „Ascultă” și urmărește notele. Poți cânta apoi tu, în același timp, cu metronomul.');
    const sel = h('select.input', { 'aria-label': 'Alege piesa', onchange: () => { stop(); p = PIECES.find((x) => x.id === sel.value); bpm = p.bpm; tempo.value = bpm; tl.textContent = bpm + ' BPM'; draw(); } }, PIECES.map((x) => h('option', { value: x.id }, x.title)));
    const tempo = h('input', { type: 'range', min: 50, max: 150, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +tempo.value; tl.textContent = bpm + ' BPM'; } });
    const tl = h('span.num', bpm + ' BPM');
    const draw = () => { seqBox.replaceChildren(...p.n.map((n) => h('span', nm(n[0]) + oct(n[0])))); diaBox.replaceChildren(diagram(p.n[0][0], 'big')); };
    const stop = () => { if (stopFn) stopFn(); stopFn = null; [...seqBox.children].forEach((c) => c.classList.remove('cur')); playBtn.textContent = 'Ascultă'; };
    S.onLeave(stop);
    const playBtn = btn('Ascultă', () => {
      if (stopFn) { stop(); return; }
      playBtn.textContent = 'Oprește';
      stopFn = playSeq(p.n, bpm, (i, n) => { [...seqBox.children].forEach((c, j) => c.classList.toggle('cur', j === i)); diaBox.replaceChildren(diagram(n[0], 'big')); }, stop);
    }, '.primary');
    draw();
    el.append(h('div.stage', h('label.field', h('span', 'Piesa'), sel), h('div.row', playBtn, h('label.field', h('span', 'Tempo: ', tl), tempo)), seqBox, diaBox,
      h('p.muted.small', 'Notele sunt cele SCRISE pe portativ; sună cu o octavă mai sus. Piesele sunt din domeniul public / tradiționale, transcrise simplu în Do major.'), status));
    el.append(S.ui.metronome({ bpm: 90, beats: 4 }));
  }

  /* ================= TAB: Digitații ================= */
  function tabChart(el) {
    const cards = h('div.piccolo-cards');
    for (let w = 62; w <= 83; w++) {
      cards.append(h('button.piccolo-card', { type: 'button', onclick: () => play(w, null, 0.9) }, h('b', nmo(w)), h('span.muted.small', INTL[w % 12] + oct(w) + ' · sună ' + INTL[w % 12] + oct(w + 12)), diagram(w, 'mini'), h('span.small', describe(fingOf(w))), h('span.muted.small', w >= 74 ? 'aceeași digitație ca ' + nmo(w - 12) + ', aer mai rapid' : 'octava întâi')));
    }
    el.append(
      h('div.card', h('h3', 'Ambitus și registre'), h('ul', h('li', 'Scris: Re4 – Do7 (în majoritatea instrumentelor); sună Re5 – Do8.'), h('li', h('b', 'Registrul grav (Re4–Do♯5): '), 'aer mai lent, sunet mai moale, dificil de ținut la intonație încet.'), h('li', h('b', 'Registrul mediu (Re5–Do♯6): '), 'aceleași degete ca în grav, aer mai repede și mai îngust.'), h('li', h('b', 'Registrul acut (Re6–Do7): '), 'aer foarte rapid, buzele foarte aproape; digitațiile includ variante și se învață cu profesorul.'))),
      h('p.muted.small', 'Atinge o carte ca să auzi nota. Cercul plin = deget apăsat / clapă închisă. Digitația pentru Fa♯ este cea de bază; unele flaute au variante, verifică cu profesorul.'), cards);
  }

  /* ================= LECȚII ================= */
  function pitchDemo(el, notes, title) {
    const box = h('div.stage'), dia = h('div'), info = h('p');
    const show = (w) => { dia.replaceChildren(diagram(w, 'big')); info.textContent = 'Scris ' + full(w) + ' → sună ' + full(w + 12); };
    const row = h('div.piccolo-opts');
    notes.forEach((w) => row.append(h('button.btn', { type: 'button', onclick: () => { show(w); play(w, null, 0.9); } }, nm(w) + oct(w))));
    box.append(h('b', title), row, info, dia); show(notes[0]); el.append(box);
  }
  function scaleDemo(el, from, label) {
    const steps = [0, 2, 4, 5, 7, 9, 11, 12], box = h('div.stage'), seqBox = h('div.piccolo-seq'), dia = h('div');
    const seq = steps.map((s) => [from + s, 1]).concat([[from + 12, 0.5]]).slice(0, 8);
    seq.forEach((n) => seqBox.append(h('span', nm(n[0]) + oct(n[0]))));
    dia.append(diagram(seq[0][0], 'big'));
    let stopFn = null;
    const stop = () => { if (stopFn) stopFn(); stopFn = null; [...seqBox.children].forEach((c) => c.classList.remove('cur')); };
    S.onLeave(stop);
    box.append(h('b', label), seqBox, dia, h('div.row', btn('Ascultă gama', () => { stop(); stopFn = playSeq(seq, 90, (i, n) => { [...seqBox.children].forEach((c, j) => c.classList.toggle('cur', j === i)); dia.replaceChildren(diagram(n[0], 'big')); }, stop); }, '.primary'), btn('Oprește', stop)));
    el.append(box);
  }
  function checklist(el, items, key) {
    const saved = S.store.get(key, []), box = h('div.card.piccolo-check');
    items.forEach((t, i) => box.append(h('label', h('input', { type: 'checkbox', checked: !!saved[i], onchange: (e) => { const a = S.store.get(key, []); a[i] = e.target.checked; S.store.set(key, a); } }), h('span', t))));
    el.append(box);
  }
  const lessons = [
    { id: 'ce-este', title: 'Ce este piccolo-ul', level: 1, minutes: 6,
      html: '<p>Piccolo (din italiană „flauto piccolo”, flaut mic) este un flaut traversier de jumătate de mărime, de obicei fără corp de picior și deci mai scurt. Se scrie ca un flaut obișnuit, dar <b>sună cu o octavă mai sus decât este notat</b>. Cea mai cunoscută versiune este cea în Do, cu corp din lemn, material plastic sau metal.</p><p>Ambitusul uzual scris este Re4–Do7, deci sunetul real merge de la Re5 la Do8. Este cel mai acut instrument din orchestră de suflat.</p>',
      demo(el) { pitchDemo(el, [72, 76, 79, 84], 'Atinge o notă: vezi cum este scrisă și cum sună'); } },
    { id: 'postura', title: 'Ținerea instrumentului și postura', level: 1, minutes: 6,
      html: '<p>Piccolo-ul este ușor, dar mic: mâinile stau mai aproape una de alta decât la flaut. Stai drept, umerii relaxați, brațele nu sunt lipite de corp. Instrumentul merge spre dreapta, orizontal, cu capul puțin rotit; barbia nu se coboară spre piept.</p><p>Degetele stau curbate, cu vârful pe clape, nu întinse. Degetul mare stâng ține partea de dedesubt. Evită să strângi instrumentul: tensiunea din mâini ajunge în sunet.</p>',
      demo(el) { checklist(el, ['Stau drept, cu umerii jos și relaxați.', 'Instrumentul este orizontal, paralel cu umerii.', 'Degetele sunt curbate și relaxate.', 'Gâtul și maxilarul nu sunt încordate.', 'Respir adânc, în talie, nu doar în piept.'], 'piccolo.check.postura'); } },
    { id: 'ambusura', title: 'Ambușura: buze mici, aer subțire', level: 1, minutes: 10,
      html: '<p>Ambușura (felul în care formezi sunetul cu buzele) este la piccolo mai mică și mai fermă decât la flaut. Deschizătura dintre buze este o fantă mică, iar jetul de aer este subțire și rapid, ținut spre muchia găurii de suflat. Buzele nu se strâng prea tare: tensiunea strică sunetul.</p><p>Imaginează-ți că sufli ușor pe o lumânare, ca s-o legeni, nu s-o stingi; exersează și doar cu capul instrumentului. Exersează scurt, cu pauze: obrajii și buzele obosesc repede la început.</p>',
      demo(el) {
        const box = h('div.stage'), lab = h('span.num'); let v = null;
        const slider = h('input', { type: 'range', min: 0, max: 100, value: 40, 'aria-label': 'Deschiderea buzelor' });
        const upd = () => { const x = +slider.value; lab.textContent = x < 25 ? 'prea strâns: sunet ascuțit, subțire' : x > 70 ? 'prea larg: aer mult, sunet difuz' : 'fantă potrivită: sunet limpede'; if (v) v.set(x); };
        const stop = () => { if (v) { v.stop(); v = null; } };
        S.onLeave(stop);
        const startBtn = btn('Ține nota', () => { if (v) { stop(); startBtn.textContent = 'Ține nota'; return; } const t = hold(79, 0); const n = A.tone(hz(79) * 1, { type: 'sine', dur: null, gain: 0.0001 }); v = { stop() { t.stop(); n.stop(); }, set(x) { t.setCents(x < 25 ? 18 : x > 70 ? -12 : 0); } }; startBtn.textContent = 'Oprește'; upd(); }, '.primary');
        slider.addEventListener('input', upd);
        box.append(h('p', 'Mută cursorul: fanta prea strânsă ridică și subțiază sunetul, cea prea largă îl coboară și îl face difuz (simulare simplificată).'), h('label.field', h('span', 'Deschiderea buzelor: ', lab), slider), startBtn); el.append(box); upd();
      } },
    { id: 'prime-note', title: 'Primele note: Sol, La, Si', level: 1, minutes: 8,
      html: '<p>Digitațiile sunt cele ale flautului traversier. Începem cu trei note ușoare: <b>Si</b> (deget mare + 1 stâng), <b>La</b> (deget mare + 1 și 2 stâng) și <b>Sol</b> (deget mare + 1, 2, 3 stâng). Sunt scrise în octava 4 și sună în octava 5. Cântă note lungi, cu atac moale, silabă „tu”.</p>',
      demo(el) { pitchDemo(el, [71, 69, 67], 'Si – La – Sol (coboară pe rând)'); } },
    { id: 'gama-do', title: 'Gama Do major (octava a doua)', level: 1, minutes: 8,
      html: '<p>Gama Do major în registrul mediu (Do5–Do6 scris) folosește aceleași degete ca Do4–Do5, dar cu aer mai rapid și buze mai mici. Cântă încet, cu note egale, și ascultă dacă fiecare notă e la locul ei, mai ales Do6 (sfârșit) care tinde să fie sus.</p>',
      demo(el) { scaleDemo(el, 72, 'Do major: Do5 → Do6 (scris)'); } },
    { id: 'registre', title: 'Registrele și viteza aerului', level: 2, minutes: 8,
      html: '<p>La piccolo schimbi registrul în principal cu <b>viteza aerului</b>, nu cu degetele. De la grav la acut, jetul devine tot mai rapid și mai subțire, iar buzele se apropie de gaura de suflat. Octava a doua are, de regulă, aceleași degete ca prima. În octava a treia, digitațiile încep să difere (învață-le cu profesorul și un tabel).</p>',
      demo(el) { pitchDemo(el, [64, 76, 88], 'Aceeași notă, trei registre (Mi4 – Mi5 – Mi6 scris)'); } },
    { id: 'intonatie', title: 'Intonația în registrul acut', level: 2, minutes: 10,
      html: '<p>Piccolo-ul este greu de ținut „just”, mai ales în acut. În general: la dinamică tare notele tind să se ridice, la piano tind să coboare; aerul prea rapid ridică, rotirea ușoară a capului spre interior coboară. Se corectează cu aerul, cu poziția buzelor și cu o ușoară mișcare a capului instrumentului, nu prin forțare.</p><p>Exersează cu o notă de referință lungă și compară-ți sunetul cu ea. Lucrează cu un acordor sau cu un pian/o aplicație, nu doar „după ureche”.</p>',
      demo(el) {
        const box = h('div.stage'), lab = h('span.num', '0 cenți'), refBtn = btn('Referință', () => play(86, null, 1.2, 0), ''), mine = h('input', { type: 'range', min: -40, max: 40, value: 0, 'aria-label': 'Abatere în cenți' });
        mine.addEventListener('input', () => { lab.textContent = (mine.value > 0 ? '+' : '') + mine.value + ' cenți'; });
        const play2 = btn('Sunetul meu', () => play(86, null, 1.2, +mine.value), '.primary');
        const both = btn('Împreună', () => { play(86, null, 2, 0); play(86, null, 2, +mine.value); });
        box.append(h('p', 'Mută cursorul și ascultă bătăile (batimentele) dintre cele două sunete când diferența scade. Referință: Re6 scris (sună Re7).'), h('label.field', h('span', 'Abatere: ', lab), mine), h('div.row', refBtn, play2, both)); el.append(box);
      } },
    { id: 'articulatie', title: 'Articulația și dinamica', level: 2, minutes: 8,
      html: '<p>Atacul se face cu limba, silabele „tu” (moale) sau „ku” (pentru legato subtil). Staccato = „tu” scurt, cu aerul rămas constant. La piccolo atacul trebuie să fie curat și precis, pentru că sunetul acut este foarte „în față”. La piano nu slăbi doar aerul: păstrează jetul subțire, altfel nota coboară sau se rupe.</p>',
      demo(el) {
        const box = h('div.stage'), seq = [[79, .5], [79, .5], [81, .5], [83, .5], [84, 1], [83, .5], [81, .5], [79, 2]];
        let st = null; S.onLeave(() => st && st());
        box.append(h('p', 'Motiv original, de cântat la două tempouri.'), h('div.row', btn('Tempo lent', () => { st && st(); st = playSeq(seq, 70, null, null); }, '.primary'), btn('Tempo mai rapid', () => { st && st(); st = playSeq(seq, 110, null, null); }))); el.append(box);
      } },
    { id: 'prima-piesa', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 12,
      html: '<p>Melodia lui Beethoven din Simfonia a IX-a (domeniu public) folosește doar cinci note în Do major: Do, Re, Mi, Fa, Sol. Cântă-o scris în octava a doua (Mi5 la început) și ascultă intonația la Sol, care este mai sus în registru. În tabul „Piese” ai redarea completă cu tempo reglabil.</p>',
      demo(el) { scaleDemo(el, 72, 'Încălzire: gama Do major'); el.append(h('p.muted.small', 'Redarea piesei este în tabul „Piese”.')); } },
    { id: 'orchestra', title: 'Piccolo în orchestră și auzul tău', level: 3, minutes: 7,
      html: '<p>În orchestră și în fanfare, piccolo-ul dublează de multe ori flautul la octavă și dă strălucire. Fiind foarte acut și penetrant, poate obosi sau chiar afecta urechea celor din apropiere (și a ta). Folosește dopuri de urechi pentru muzicieni dacă exersezi mult sau în grup, și ia pauze dese.</p><p>Obiceiuri sănătoase: exersează câte 10–15 minute, apoi o pauză; nu forța volumul în acut.</p>',
      demo(el) { checklist(el, ['Fac pauză la fiecare 10–15 minute.', 'Folosesc dopuri pentru muzicieni în sală mică.', 'Exersez piano și mezzo-piano în acut.', 'Nu forțez sunetul tare când obosesc.'], 'piccolo.check.auz'); } },
  ];

  S.register({
    id: 'piccolo', name: 'Piccolo', family: 'Suflători',
    tagline: 'Flautul mic: aceleași degete, o octavă mai sus, cu ambușură și intonație fine.',
    intro: 'Piccolo-ul este jumătate din flaut și sună cu o octavă mai sus decât se scrie. Aici înveți ambușura mică, digitațiile ca la flaut și, mai ales, controlul intonației în registrul acut.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPieces },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
    ],
  });
})();
