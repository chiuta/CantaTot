/* SPDX-License-Identifier: Apache-2.0 */
/* Fagot — modul pentru „Școala de instrumente”. Un singur fișier, de sine stătător. */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('fagot-style')) {
    const st = document.createElement('style'); st.id = 'fagot-style';
    st.textContent = `
.fagot-staff { width: 100%; overflow-x: auto; }
.fagot-staff svg { display: block; height: auto; max-width: 100%; margin: 0 auto; }
.fagot-staff text { font-family: var(--font-body); }
.fagot-big { font: 800 clamp(2rem, 7vw, 3rem)/1 var(--font-display); color: #e0a443; }
.fagot-pad { display: grid; grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 6px; }
.fagot-pad .btn { min-height: 52px; padding: 4px 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.15; touch-action: none; user-select: none; -webkit-user-select: none; }
.fagot-pad .btn small { font-weight: 500; opacity: .65; font-size: .7rem; }
.fagot-pad .btn.acc { background: #1d2b28; }
.fagot-pad .btn.next { border-color: #e0a443; box-shadow: 0 0 0 2px #e0a44388; }
.fagot-pad .btn.done { background: #1f4a37; border-color: #5fc391; }
.fagot-hold { min-height: 64px; font-size: 1.05rem; touch-action: none; user-select: none; -webkit-user-select: none; }
.fagot-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.fagot-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 14px; }
.fagot-bar { height: 14px; border-radius: 7px; background: #1d2b28; overflow: hidden; position: relative; }
.fagot-bar > i { display: block; height: 100%; width: 0; background: #e0a443; }
.fagot-bar > b { position: absolute; top: -2px; bottom: -2px; width: 3px; background: #5fc391; }
.fagot-time { font: 800 3rem/1 var(--font-display); font-variant-numeric: tabular-nums; color: #e0a443; }
.fagot-phase { font: 800 1.5rem var(--font-display); }
.fagot-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 8px; }
.fagot-opts .btn { min-height: 48px; }
.fagot-opts .btn.ok { background: #1f4a37; border-color: #5fc391; }
.fagot-opts .btn.no { background: #4a2420; border-color: #ef7d70; }
.fagot-holes { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; padding: 6px 0; }
.fagot-hole { width: 44px; height: 44px; border-radius: 50%; border: 2px solid #e0a443; background: transparent; color: var(--stage-ink); font-weight: 800; cursor: pointer; touch-action: manipulation; }
.fagot-hole[aria-pressed="true"] { background: #e0a443; color: #14201e; }
.fagot-thumb { width: 54px; height: 26px; border-radius: 6px; border: 2px solid #9db0aa; background: transparent; color: var(--stage-ink); font-size: .7rem; cursor: default; }
.fagot-parts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
.fagot-parts .btn { min-height: 48px; }
.fagot-check { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.fagot-check label { display: flex; gap: 10px; align-items: flex-start; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); cursor: pointer; min-height: 40px; }
.fagot-check input { margin-top: 4px; accent-color: var(--brass); width: 18px; height: 18px; flex: 0 0 auto; }
.fagot-range { width: 100%; min-height: 40px; }
.fagot-seq { display: flex; flex-wrap: wrap; gap: 4px; }
.fagot-seq span { min-width: 34px; text-align: center; padding: 6px 4px; border-radius: 6px; border: 1px solid var(--stage-line); font-weight: 700; font-size: .85rem; }
.fagot-seq span.cur { background: #e0a443; border-color: #e0a443; color: #14201e; }
.fagot-seq span.ok { border-color: #5fc391; color: #5fc391; }
.fagot-tbl { width: 100%; border-collapse: collapse; font-size: .92rem; }
.fagot-tbl th, .fagot-tbl td { border-bottom: 1px solid var(--line); padding: 6px 8px; text-align: left; vertical-align: top; }
`;
    document.head.append(st);
  }

  /* ---------- teorie: note, nume, frecvențe ---------- */
  const NAMES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], INTL = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], SEMI = [0, 2, 4, 5, 7, 9, 11];
  const ACC = { '-1': '♭', '0': '', '1': '♯' };
  const midiOf = (l, acc, oct) => 12 * (oct + 1) + SEMI[l] + acc;
  const sp = (l, acc, oct) => ({ l, acc, oct, m: midiOf(l, acc, oct) });
  const nm = (s) => NAMES[s.l] + ACC[s.acc] + s.oct;
  const nmI = (s) => INTL[s.l] + (s.acc < 0 ? 'b' : s.acc > 0 ? '#' : '') + s.oct;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const CHROM_SP = { 0: [0, 0], 1: [1, -1], 2: [1, 0], 3: [2, -1], 4: [2, 0], 5: [3, 0], 6: [3, 1], 7: [4, 0], 8: [5, -1], 9: [5, 0], 10: [6, -1], 11: [6, 0] };
  const fromMidi = (m) => { const c = CHROM_SP[m % 12]; return sp(c[0], c[1], Math.floor(m / 12) - 1); };
  const mn = (m) => nm(fromMidi(m));
  const LO = 34, HI = 76; // Si♭1 – Mi5
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const ST = (k, v) => S.store.get('fagot.' + k, v);
  const SV = (k, v) => S.store.set('fagot.' + k, v);

  /* ---------- sunet: fagot / oboi / clarinet (sintetizate, aproximative) ---------- */
  const TIMBRE = {
    fagot: { partials: [1, 0.9, 0.75, 0.6, 0.5, 0.4, 0.3, 0.22, 0.15, 0.1, 0.07, 0.05], cutoff: (m) => 1500 + Math.max(0, m - 64) * 60, attack: 0.07, vib: { rate: 4.8, depth: 5, delay: 0.45 }, gain: 0.3 },
    oboi: { partials: [0.55, 1, 0.95, 0.8, 0.6, 0.45, 0.3, 0.2, 0.12, 0.08], cutoff: () => 3600, attack: 0.04, vib: { rate: 5.4, depth: 9, delay: 0.3 }, gain: 0.22 },
    clarinet: { partials: [1, 0, 0.55, 0, 0.32, 0, 0.18, 0, 0.1, 0, 0.06], cutoff: () => 2600, attack: 0.05, vib: { rate: 4.5, depth: 2, delay: 0.5 }, gain: 0.26 },
  };
  function timbre(kind, m, o = {}) {
    const T = TIMBRE[kind] || TIMBRE.fagot;
    const f = hz(m) * Math.pow(2, (o.cents || 0) / 1200);
    return A.tone(f, { partials: T.partials, when: o.when, dur: o.dur === undefined ? null : o.dur, gain: (o.gain == null ? 1 : o.gain) * T.gain * (m < 44 ? 1.25 : 1), attack: o.attack == null ? T.attack : o.attack, release: 0.18, cutoff: T.cutoff(m), q: 0.7, vibrato: o.novib ? null : T.vib });
  }

  const holds = new Set(), timers = new Set(), cleaners = new Set();
  function stopAll() {
    holds.forEach((x) => x.stop()); holds.clear();
    timers.forEach((t) => { clearTimeout(t); cancelAnimationFrame(t); }); timers.clear();
    cleaners.forEach((fn) => { try { fn(); } catch (e) { /* nimic */ } }); cleaners.clear();
  }
  function later(fn, ms) { S.onLeave(stopAll); const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; }
  function press(m, kind, o) {
    S.onLeave(stopAll);
    const t = timbre(kind || 'fagot', m, Object.assign({ dur: null }, o));
    const hd = { m, setCents(c) { t.setFreq(hz(m) * Math.pow(2, c / 1200), 0.05); }, stop() { t.stop(); holds.delete(hd); } };
    holds.add(hd); return hd;
  }
  // ține nota cât timp e apăsat butonul (pointer + tastatură)
  function bindHold(btn, getM, cb) {
    let cur = null;
    const down = () => { if (cur) return; cur = press(getM()); btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); if (cb && cb.down) cb.down(cur); };
    const up = () => { if (!cur) return; cur.stop(); cur = null; btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); if (cb && cb.up) cb.up(); };
    btn.addEventListener('pointerdown', (e) => { try { btn.setPointerCapture(e.pointerId); } catch (x) { /* nimic */ } e.preventDefault(); down(); });
    ['pointerup', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, up));
    btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
    btn.addEventListener('blur', up);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    cleaners.add(up);
  }
  // redă o secvență [{m, b}] (b = bătăi); returnează durata în secunde
  function playSeq(notes, bpm, kind, onStep, when0, offsetBeats) {
    const c = A.ctx(), spb = 60 / bpm; let t = (when0 || c.currentTime + 0.1) + (offsetBeats || 0) * spb, i = 0;
    S.onLeave(stopAll);
    const t0 = c.currentTime;
    notes.forEach((n, idx) => {
      const d = n.b * spb;
      if (n.m) timbre(kind || 'fagot', n.m, { when: t, dur: Math.max(0.12, d * 0.9), attack: 0.05 });
      if (onStep) later(() => onStep(idx), Math.max(0, (t - t0) * 1000));
      t += d; i++;
    });
    return t - (when0 || c.currentTime);
  }

  /* ---------- portativ (SVG) ---------- */
  const CLEF = { fa: { bottom: 18, y: 50, lab: 'Fa', full: 'cheia Fa', short: 'Cheia Fa' }, do: { bottom: 22, y: 50, lab: 'Do', full: 'cheia Do pe linia a 4-a (cheia de tenor)', short: 'Cheia Do, linia 4' }, sol: { bottom: 30, y: 70, lab: 'Sol', full: 'cheia Sol', short: 'Cheia Sol' } };
  const dnOf = (s) => s.oct * 7 + s.l;
  function staffSVG(clef, notes, o = {}) {
    const C = CLEF[clef], n = Math.max(notes.length, 1), W = Math.max(190, 78 + n * 40), hl = o.hl, labels = o.labels;
    const ks = notes.map((s) => dnOf(s) - C.bottom), ytop = Math.min(18, 80 - Math.max(8, ...ks) * 5 - 38), ybot = Math.max(98, 80 - Math.min(0, ...ks) * 5 + 38) + (labels ? 26 : 0), ly = ybot - 10;
    let g = `<svg viewBox="0 ${ytop} ${W} ${ybot - ytop}" width="${Math.min(W * 2.2, 640)}" role="img" aria-label="Portativ în ${C.full}">`;
    for (let i = 0; i < 5; i++) g += `<line x1="4" x2="${W - 4}" y1="${40 + i * 10}" y2="${40 + i * 10}" stroke="currentColor" stroke-width="1.2" opacity=".75"/>`;
    g += `<text x="12" y="${C.y + 2}" font-size="34" font-weight="700" font-style="italic" font-family="Georgia,serif" fill="currentColor" dominant-baseline="central">${clef === 'fa' ? 'F' : clef === 'do' ? 'C' : 'G'}</text>`;
    if (clef === 'fa') g += `<circle cx="42" cy="45" r="2.4" fill="currentColor"/><circle cx="42" cy="55" r="2.4" fill="currentColor"/>`;
    notes.forEach((s, i) => {
      const k = dnOf(s) - C.bottom, y = 80 - k * 5, x = 68 + i * 40, on = hl === i, col = on ? '#e0a443' : 'currentColor';
      for (let q = -2; q >= k; q -= 2) g += `<line x1="${x - 11}" x2="${x + 11}" y1="${80 - q * 5}" y2="${80 - q * 5}" stroke="currentColor" stroke-width="1.2"/>`;
      for (let q = 10; q <= k; q += 2) g += `<line x1="${x - 11}" x2="${x + 11}" y1="${80 - q * 5}" y2="${80 - q * 5}" stroke="currentColor" stroke-width="1.2"/>`;
      if (s.acc) g += `<text x="${x - 20}" y="${y + 1}" font-size="18" fill="${col}" dominant-baseline="central">${ACC[s.acc]}</text>`;
      g += `<ellipse cx="${x}" cy="${y}" rx="6.6" ry="4.8" transform="rotate(-18 ${x} ${y})" fill="${col}"/>`;
      g += k < 4 ? `<line x1="${x + 6}" x2="${x + 6}" y1="${y - 1}" y2="${y - 32}" stroke="${col}" stroke-width="1.5"/>` : `<line x1="${x - 6}" x2="${x - 6}" y1="${y + 1}" y2="${y + 32}" stroke="${col}" stroke-width="1.5"/>`;
      if (labels) g += `<text x="${x}" y="${ly}" font-size="11" text-anchor="middle" font-weight="700" fill="${col}">${NAMES[s.l]}${ACC[s.acc]}</text>`;
    });
    g += `<text x="${W - 6}" y="${ytop + 10}" font-size="10" text-anchor="end" fill="currentColor" opacity=".7">${C.short}</text></svg>`;
    return g;
  }
  const staffEl = (clef, notes, o) => h('div.fagot-staff', { html: staffSVG(clef, notes, o) });

  /* ---------- game ---------- */
  const MAJ = [2, 2, 1, 2, 2, 2, 1], MIN = [2, 1, 2, 2, 1, 2, 2];
  const SCALES = [
    { id: 'do', name: 'Do major', t: sp(0, 0, 3), st: MAJ, note: 'fără alterații – punctul de pornire' },
    { id: 'fa', name: 'Fa major', t: sp(3, 0, 2), st: MAJ, note: 'un bemol (Si♭)' },
    { id: 'sol', name: 'Sol major', t: sp(4, 0, 2), st: MAJ, note: 'un diez (Fa♯)' },
    { id: 'sib', name: 'Si♭ major', t: sp(6, -1, 1), st: MAJ, note: 'doi bemoli (Si♭, Mi♭); tonica Si♭1 e cea mai joasă notă a fagotului' },
    { id: 'rem', name: 'Re minor (natural)', t: sp(1, 0, 3), st: MIN, note: 'relativa lui Fa major: un bemol (Si♭)' },
    { id: 'lam', name: 'La minor (natural)', t: sp(5, 0, 2), st: MIN, note: 'relativa lui Do major: fără alterații' },
  ];
  function buildScale(sc) {
    const out = [sc.t]; let m = sc.t.m;
    for (let i = 0; i < 7; i++) {
      m += sc.st[i]; const l = (sc.t.l + i + 1) % 7, oct = sc.t.oct + Math.floor((sc.t.l + i + 1) / 7);
      out.push(sp(l, m - (12 * (oct + 1) + SEMI[l]), oct));
    }
    return out;
  }

  /* ---------- melodii (domeniu public) / motiv original ---------- */
  const N = (l, oct, b) => ({ m: midiOf(l, 0, oct), b });
  const C3 = (b) => N(0, 3, b), D3 = (b) => N(1, 3, b), E3 = (b) => N(2, 3, b), F3 = (b) => N(3, 3, b), G3 = (b) => N(4, 3, b), A3 = (b) => N(5, 3, b), G2 = (b) => N(4, 2, b);
  const PIECES = [
    { id: 'oda', title: 'Odă bucuriei (Beethoven)', note: 'Tema din finalul Simfoniei a 9-a, prima parte, în Do major, registrul mediu (Do3–Sol3). Domeniu public.', bpm: 84,
      notes: [E3(1), E3(1), F3(1), G3(1), G3(1), F3(1), E3(1), D3(1), C3(1), C3(1), D3(1), E3(1), E3(1.5), D3(0.5), D3(2),
        E3(1), E3(1), F3(1), G3(1), G3(1), F3(1), E3(1), D3(1), C3(1), C3(1), D3(1), E3(1), D3(1.5), C3(0.5), C3(2)] },
    { id: 'frere', title: 'Frère Jacques', note: 'Cântec popular francez, domeniu public. Se cântă și în canon (vezi lecția despre rolul fagotului). Do major, Sol2–La3.', bpm: 96,
      notes: [C3(1), D3(1), E3(1), C3(1), C3(1), D3(1), E3(1), C3(1), E3(1), F3(1), G3(2), E3(1), F3(1), G3(2),
        G3(0.5), A3(0.5), G3(0.5), F3(0.5), E3(1), C3(1), G3(0.5), A3(0.5), G3(0.5), F3(0.5), E3(1), C3(1), C3(1), G2(1), C3(2), C3(1), G2(1), C3(2)] },
    { id: 'mers', title: 'Mers de bas (motiv original)', note: 'Motiv ORIGINAL pentru școală, în stil de linie de bas: Fa2–Re3. Fagotul face adesea „fundația” armoniei.', bpm: 88,
      notes: [N(0, 3, 1), N(4, 2, 1), N(0, 3, 1), N(4, 2, 1), N(3, 2, 1), N(0, 3, 1), N(3, 2, 1), N(0, 3, 1), N(4, 2, 1), N(1, 3, 1), N(4, 2, 1), N(1, 3, 1), N(0, 3, 1), N(4, 2, 1), N(0, 3, 2)] },
  ];
  const pName = (n) => mn(n.m);

  /* ---------- componente reutilizabile ---------- */
  function noteBtn(m, kind) {
    const s = fromMidi(m), b = h('button.btn', { type: 'button', 'aria-pressed': 'false', 'aria-label': nm(s) }, nm(s), h('small', nmI(s)));
    if (s.acc) b.classList.add('acc');
    bindHold(b, () => m); return b;
  }

  // Joc de citire
  function readingGame(el, o = {}) {
    const key = 'read.best';
    let clefSel = ST('read.clef', 'fa'), cur = null, streak = 0, right = 0, total = 0, last = -1;
    const range = { fa: [36, 60], do: [48, 72], sol: [64, 76] };
    const nats = (lo, hi) => { const a = []; for (let m = lo; m <= hi; m++) { const c = CHROM_SP[m % 12]; if (!c[1]) a.push(sp(c[0], 0, Math.floor(m / 12) - 1)); } return a; };
    const stage = h('div.stage'), view = h('div'), info = h('div.muted.small'), opts = h('div.fagot-opts');
    const best = h('span.chip', 'Record: ' + ST(key, 0));
    const clefBtns = [['fa', 'Cheia Fa'], ['do', 'Cheia Do (linia 4)'], ['sol', 'Cheia Sol'], ['mix', 'Amestec']].map(([id, lab]) => h('button.btn', { type: 'button', 'aria-pressed': id === clefSel, onclick: () => { clefSel = id; SV('read.clef', id); streak = 0; clefBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id)); next(); } }, lab));
    clefBtns.forEach((b, i) => (b.dataset.id = ['fa', 'do', 'sol', 'mix'][i]));
    const answers = NAMES.map((n, i) => h('button.btn', { type: 'button', onclick: () => answer(i, answers[i]) }, n));
    answers.forEach((b) => opts.append(b));
    function next() {
      answers.forEach((b) => b.classList.remove('ok', 'no'));
      const c = clefSel === 'mix' ? pick(['fa', 'do', 'sol']) : clefSel, r = range[c], pool = nats(r[0], r[1]);
      let s; do { s = pick(pool); } while (s.m === last && pool.length > 1);
      last = s.m; cur = { s, c }; view.replaceChildren(staffEl(c, [s]));
      info.textContent = CLEF[c].full + ' · întrebarea ' + (total + 1);
    }
    function answer(i, btn) {
      if (!cur || cur.done) return; cur.done = true; total++;
      const ok = i === cur.s.l;
      btn.classList.add(ok ? 'ok' : 'no'); answers[cur.s.l].classList.add('ok');
      timbre('fagot', cur.s.m, { dur: 0.7 }); S.onLeave(stopAll);
      if (ok) { right++; streak++; if (streak > ST(key, 0)) { SV(key, streak); best.textContent = 'Record: ' + streak; } } else streak = 0;
      info.textContent = (ok ? 'Corect' : 'Nu: era ' + NAMES[cur.s.l]) + ' (' + nmI(cur.s) + ') · serie ' + streak + ' · ' + right + '/' + total;
      later(next, ok ? 700 : 1500);
    }
    stage.append(h('div.fagot-row', clefBtns, best), view, info, opts);
    el.append(stage); next();
  }

  // Note lungi + cronometru
  function holdTimer(el) {
    const key = 'hold.best', notes = [41, 48, 53, 55, 60].map((m) => ({ m, n: mn(m) }));
    let m = ST('hold.note', 48), goal = ST('hold.goal', 8), t0 = 0, raf = 0, cur = null;
    const stage = h('div.stage'), time = h('div.fagot-time', '0,0 s'), bar = h('div.fagot-bar', h('i'), h('b')), info = h('div.muted.small'), best = h('span.chip', 'Cea mai lungă: ' + ST(key, 0).toFixed(1).replace('.', ',') + ' s');
    const sel = h('select.input', { 'aria-label': 'Nota', onchange: () => { m = +sel.value; SV('hold.note', m); } }, notes.map((x) => h('option', { value: x.m, selected: x.m === m }, x.n)));
    const gsel = h('select.input', { 'aria-label': 'Ținta', onchange: () => { goal = +gsel.value; SV('hold.goal', goal); mark(); } }, [4, 6, 8, 10, 15, 20].map((g) => h('option', { value: g, selected: g === goal }, g + ' s')));
    const mark = () => { bar.querySelector('b').style.left = Math.min(98, (goal / 25) * 100) + '%'; };
    const btn = h('button.btn.primary.fagot-hold', { type: 'button', 'aria-pressed': 'false' }, 'Ține apăsat și suflă');
    const tick = () => { const d = (performance.now() - t0) / 1000; time.textContent = d.toFixed(1).replace('.', ',') + ' s'; bar.firstChild.style.width = Math.min(100, (d / 25) * 100) + '%'; bar.firstChild.style.background = d >= goal ? '#5fc391' : '#e0a443'; raf = requestAnimationFrame(tick); timers.add(raf); };
    bindHold(btn, () => m, {
      down() { t0 = performance.now(); S.onLeave(stopAll); raf = requestAnimationFrame(tick); timers.add(raf); info.textContent = 'Menține sunetul egal, fără să strângi buzele.'; },
      up() { cancelAnimationFrame(raf); const d = (performance.now() - t0) / 1000; if (!t0) return; t0 = 0; time.textContent = d.toFixed(1).replace('.', ',') + ' s';
        if (d > ST(key, 0)) { SV(key, d); best.textContent = 'Cea mai lungă: ' + d.toFixed(1).replace('.', ',') + ' s'; }
        info.textContent = d >= goal ? 'Ținta atinsă. Încearcă una mai mare sau mai egală ca sunet.' : 'Încă ' + (goal - d).toFixed(1).replace('.', ',') + ' s până la țintă. Respiră adânc, din abdomen.'; },
    });
    stage.append(h('div.fagot-row', h('label.field', 'Nota', sel), h('label.field', 'Ținta', gsel), best), time, bar, btn, info,
      h('p.muted.small', 'Sunetul pornește cât ții apăsat și se oprește la ridicare. Cronometrul măsoară cât timp ai ținut. Nu forța: dacă te amețești, oprește-te și respiră normal.'));
    el.append(stage); mark();
  }

  // Ghid de respirație (inspir / expir)
  function breathPacer(el) {
    const stage = h('div.stage'), phase = h('div.fagot-phase', 'Apasă Start'), bar = h('div.fagot-bar', h('i')), cnt = h('div.muted.small', 'Cicluri: 0');
    let inh = 4, exh = 8, run = false, raf = 0, t0 = 0, cycles = 0;
    const sel = h('select.input', { 'aria-label': 'Ritm', onchange: () => { [inh, exh] = sel.value.split('-').map(Number); } }, [['4-8', 'Inspir 4 s, expir 8 s'], ['4-6', 'Inspir 4 s, expir 6 s'], ['5-10', 'Inspir 5 s, expir 10 s']].map(([v, l]) => h('option', { value: v }, l)));
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { run ? stop() : start(); } }, 'Start');
    function stop() { run = false; cancelAnimationFrame(raf); btn.textContent = 'Start'; btn.setAttribute('aria-pressed', 'false'); phase.textContent = 'Oprit'; bar.firstChild.style.width = '0'; }
    function start() { run = true; S.onLeave(stop); t0 = performance.now(); cycles = 0; btn.textContent = 'Stop'; btn.setAttribute('aria-pressed', 'true'); const f = () => { if (!run) return; const t = (performance.now() - t0) / 1000, p = t % (inh + exh); cycles = Math.floor(t / (inh + exh));
      if (p < inh) { phase.textContent = 'Inspiră pe nas/gură, adânc'; bar.firstChild.style.width = (p / inh) * 100 + '%'; } else { phase.textContent = 'Expiră lung, ca pe fagot'; bar.firstChild.style.width = (1 - (p - inh) / exh) * 100 + '%'; }
      cnt.textContent = 'Cicluri: ' + cycles; raf = requestAnimationFrame(f); }; f(); }
    stage.append(h('div.fagot-row', sel, btn), phase, bar, cnt, h('p.muted.small', 'Fagotul consumă mult aer. Inspiră adânc, în jos, spre abdomen, și lasă expirul să fie lent și egal. Exercițiul se face fără instrument.'));
    el.append(stage);
  }

  // Intonație pe bocal (potrivire în cenți)
  function tuningGame(el) {
    const key = 'tune.best';
    let ref = 53, hidden = 0, user = 0, refH = null, usrH = null, round = 0, score = 0, solved = false;
    const stage = h('div.stage'), res = h('div.muted.small', 'Pornește sunetele și mișcă bocalul până dispar bătăile (variațiile de volum) dintre cele două sunete.'), best = h('span.chip', 'Cel mai bun scor: ' + ST(key, 0));
    const lab = h('div.fagot-big', '0 cenți'), rng = h('input.fagot-range', { type: 'range', min: -50, max: 50, step: 1, value: 0, 'aria-label': 'Poziția bocalului în cenți', oninput: () => { user = +rng.value; lab.textContent = (user > 0 ? '+' : '') + user + ' cenți'; if (usrH) usrH.setCents(user + hidden); } });
    const play = h('button.btn.primary.fagot-hold', { type: 'button', 'aria-pressed': 'false' }, 'Ține apăsat: referință + fagot');
    play.addEventListener('pointerdown', () => { S.onLeave(stopAll); refH = A.tone(hz(ref), { type: 'sine', gain: 0.16, dur: null, attack: 0.05 }); holds.add(refH); });
    const stopRef = () => { if (refH) { refH.stop(); holds.delete(refH); refH = null; } };
    ['pointerup', 'pointercancel', 'blur'].forEach((ev) => play.addEventListener(ev, stopRef));
    bindHold(play, () => ref, { down(hd) { usrH = hd; hd.setCents(user + hidden); }, up() { usrH = null; } });
    const chk = h('button.btn', { type: 'button', onclick: () => { if (solved) return; solved = true; round++; const err = Math.abs(user + hidden), pts = err <= 3 ? 3 : err <= 8 ? 2 : err <= 15 ? 1 : 0; score += pts;
      res.textContent = (err <= 3 ? 'Excelent' : err <= 8 ? 'Bine' : err <= 15 ? 'Aproape' : 'Încă departe') + ': diferența rămasă este de ' + err + ' cenți (+' + pts + ' puncte). Fagotul era cu ' + (hidden > 0 ? '+' : '') + hidden + ' cenți față de referință la bocalul tău „0”. Scor: ' + score + ' după ' + round + ' runde.';
      if (score > ST(key, 0)) { SV(key, score); best.textContent = 'Cel mai bun scor: ' + score; } } }, 'Verifică');
    const nxt = h('button.btn', { type: 'button', onclick: () => newRound() }, 'Rundă nouă');
    function newRound() { solved = false; hidden = (rnd(2) ? 1 : -1) * (8 + rnd(33)); ref = pick([48, 50, 53, 55]); user = 0; rng.value = 0; lab.textContent = '0 cenți'; res.textContent = 'Notă nouă: ' + mn(ref) + '. Tragi bocalul afară = mai jos (stânga); îl împingi înăuntru = mai sus (dreapta).'; }
    stage.append(h('div.fagot-row', best), lab, rng, h('div.muted.small', 'Stânga: bocal tras afară (sunet mai jos) · Dreapta: bocal împins (sunet mai sus). Un cent = o sutime de semiton.'), play, h('div.fagot-row', chk, nxt), res);
    el.append(stage); newRound();
  }

  // Ascultă și recunoaște timbrul
  function timbreQuiz(el) {
    const key = 'timbre.best', names = { fagot: 'Fagot', oboi: 'Oboi', clarinet: 'Clarinet' };
    let cur = null, right = 0, total = 0, streak = 0;
    const stage = h('div.stage'), info = h('div.muted.small', 'Apasă „Ascultă” și alege instrumentul. Sunetele sunt sintetizate, aproximative.'), best = h('span.chip', 'Record serie: ' + ST(key, 0));
    const opts = h('div.fagot-opts');
    const btns = Object.keys(names).map((k) => h('button.btn', { type: 'button', onclick: () => ans(k, btns[Object.keys(names).indexOf(k)]) }, names[k]));
    btns.forEach((b) => opts.append(b));
    const listen = h('button.btn.primary', { type: 'button', onclick: () => { if (!cur || cur.done) cur = { k: pick(Object.keys(names)), m: pick([60, 64, 67, 72]) }; S.onLeave(stopAll); timbre(cur.k, cur.m, { dur: 1.4 }); } }, 'Ascultă');
    function ans(k, b) { if (!cur || cur.done) { info.textContent = 'Apasă întâi „Ascultă”.'; return; } cur.done = true; total++; const ok = k === cur.k;
      b.classList.add(ok ? 'ok' : 'no'); btns[Object.keys(names).indexOf(cur.k)].classList.add('ok');
      if (ok) { right++; streak++; if (streak > ST(key, 0)) { SV(key, streak); best.textContent = 'Record serie: ' + streak; } } else streak = 0;
      info.textContent = (ok ? 'Corect' : 'Nu, era ' + names[cur.k]) + ' · ' + right + '/' + total + ' · serie ' + streak;
      later(() => btns.forEach((x) => x.classList.remove('ok', 'no')), 1200); }
    stage.append(h('div.fagot-row', listen, best), opts, info);
    el.append(stage);
  }

  // Compară timbre
  function compareDemo(el) {
    let m = 60;
    const stage = h('div.stage'), sel = h('select.input', { 'aria-label': 'Nota comparată', onchange: () => { m = +sel.value; } }, [[60, 'Do4'], [64, 'Mi4'], [67, 'Sol4'], [72, 'Do5']].map(([v, l]) => h('option', { value: v }, l)));
    const mk = (k, lab, desc) => { const b = h('button.btn.fagot-hold', { type: 'button', 'aria-pressed': 'false' }, lab); bindHold2(b, k); return h('div.col', b, h('p.muted.small', desc)); };
    function bindHold2(b, k) {
      let cur = null; const dn = () => { if (cur) return; S.onLeave(stopAll); const t = timbre(k, m, { dur: null }); cur = { stop() { t.stop(); holds.delete(cur); } }; holds.add(cur); b.classList.add('on'); };
      const up = () => { if (cur) { cur.stop(); cur = null; b.classList.remove('on'); } };
      b.addEventListener('pointerdown', (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) { /* nimic */ } e.preventDefault(); dn(); });
      ['pointerup', 'pointercancel', 'blur'].forEach((ev) => b.addEventListener(ev, up));
      b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); dn(); } });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
      cleaners.add(up);
    }
    stage.append(h('div.fagot-row', h('label.field', 'Aceeași notă', sel)), h('div.fagot-cols',
      mk('fagot', 'Fagot', 'Cald, rotund, „întunecat”: armonice multe, dar înăbușite de tubul conic.'),
      mk('oboi', 'Oboi', 'Nazal, pătrunzător: armonici superioare puternice, ancie dublă mai îngustă.'),
      mk('clarinet', 'Clarinet', 'Gol, „cavernos” în grav: ancia simplă și tubul cilindric dau mai ales armonici impare.')),
      h('p.muted.small', 'Atenție: sunt sunete sintetizate care imită doar caracterul general. Ascultă și instrumente reale (concerte, înregistrări) pentru diferența adevărată.'));
    el.append(stage);
  }

  // Cele șapte orificii (principiul)
  function holesDemo(el) {
    const covered = Array(7).fill(false), stage = h('div.stage'), out = h('div.muted.small', 'Atinge orificiile pentru a le acoperi. Observă cum coboară sunetul.');
    let cur = null;
    const ladder = [67, 65, 64, 62, 60, 59, 57, 55]; // ilustrare: 0..7 orificii → 8 trepte descendente
    const row = h('div.fagot-holes'), btns = [];
    for (let i = 0; i < 7; i++) { const b = h('button.fagot-hole', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Orificiul ' + (i + 1), onclick: () => { covered[i] = !covered[i]; b.setAttribute('aria-pressed', covered[i]); sound(); } }, i + 1); btns.push(b); row.append(b); }
    const thumbs = h('div.fagot-holes', h('button.fagot-thumb', { type: 'button', tabindex: -1, 'aria-hidden': 'true' }, 'deget mare stâng: multe clape'), h('button.fagot-thumb', { type: 'button', tabindex: -1, 'aria-hidden': 'true', style: { width: '110px' } }, 'deget mare drept: clape'));
    function sound() { const c = covered.filter(Boolean).length; S.onLeave(stopAll); if (cur) cur.stop(); cur = press(ladder[c]); later(() => { if (cur) { cur.stop(); cur = null; } }, 700); out.textContent = c + ' orificii acoperite din 7 · ilustrare: cu cât acoperi mai multe, cu atât tubul „sună” mai lung și sunetul e mai grav. Notele nu sunt digitațiile reale.'; }
    stage.append(row, thumbs, out, h('p.muted.small', 'Schemă simplificată, învață digitația completă cu profesorul și o fișă oficială. Clapele degetelor mari nu sunt desenate.'));
    el.append(stage);
  }

  // Cheile: aceeași notă în trei chei
  function clefsDemo(el) {
    let m = 53;
    const stage = h('div.stage'), box = h('div.fagot-cols'), info = h('div.muted.small');
    const sel = h('select.input', { 'aria-label': 'Nota', onchange: () => { m = +sel.value; draw(); } });
    const list = []; for (let x = 36; x <= 76; x++) { const c = CHROM_SP[x % 12]; if (!c[1]) list.push(x); }
    list.forEach((x) => sel.append(h('option', { value: x, selected: x === m }, mn(x))));
    const listen = h('button.btn.primary', { type: 'button', onclick: () => { S.onLeave(stopAll); timbre('fagot', m, { dur: 1.2 }); } }, 'Ascultă');
    function draw() { box.replaceChildren(); const s = fromMidi(m);
      ['fa', 'do', 'sol'].forEach((c) => { const k = dnOf(s) - CLEF[c].bottom; box.append(h('div.col', staffEl(c, [s]), h('div.muted.small', k < -6 || k > 14 ? 'prea multe linii ajutătoare: nu se folosește aici' : 'citibil în ' + CLEF[c].full))); });
      info.textContent = 'Nota ' + nm(s) + ' (' + nmI(s) + ') apare în trei chei diferite. Același sunet, altă poziție pe portativ.'; }
    stage.append(h('div.fagot-row', h('label.field', 'Nota', sel), listen), box, info);
    el.append(stage); draw();
  }

  // Gama pe o octavă cu butoane de note
  function scaleWidget(el) {
    let idx = ST('scale', 0), prog = 0, errors = 0;
    const stage = h('div.stage'), view = h('div'), pad = h('div.fagot-pad'), res = h('div.muted.small'), seqEl = h('div.fagot-seq');
    const sel = h('select.input', { 'aria-label': 'Gama', onchange: () => { idx = +sel.value; SV('scale', idx); prog = 0; errors = 0; build(); } }, SCALES.map((s, i) => h('option', { value: i, selected: i === idx }, s.name)));
    const listen = h('button.btn.primary', { type: 'button', onclick: () => { const nn = buildScale(SCALES[idx]); const up = nn.map((s) => ({ m: s.m, b: 1 })), down = nn.slice(0, 7).reverse().map((s) => ({ m: s.m, b: 1 }));
      playSeq(up.concat(down), 100, 'fagot', (i) => { const k = i < 8 ? i : 14 - i; hl(k); }); } }, 'Ascultă gama (sus și jos)');
    const reset = h('button.btn', { type: 'button', onclick: () => { prog = 0; errors = 0; build(); } }, 'Reîncepe');
    let notes = [];
    function hl(k) { [...pad.children].forEach((b, i) => b.classList.toggle('next', i === k)); view.replaceChildren(staffEl('fa', notes, { hl: k, labels: true })); }
    function build() {
      const sc = SCALES[idx]; notes = buildScale(sc); pad.replaceChildren(); seqEl.replaceChildren();
      notes.forEach((s, i) => { const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', 'aria-label': nm(s) }, nm(s), h('small', nmI(s))); if (s.acc) b.classList.add('acc');
        bindHold(b, () => s.m, { down() { check(i); } }); pad.append(b); seqEl.append(h('span', NAMES[s.l] + ACC[s.acc])); });
      mark(); view.replaceChildren(staffEl('fa', notes, { hl: prog, labels: true })); res.textContent = sc.name + ': ' + sc.note + '. Cântă notele în ordine apăsând butoanele (butoanele sună nota, nu arată digitația).';
    }
    function mark() { [...pad.children].forEach((b, i) => { b.classList.toggle('done', i < prog); b.classList.toggle('next', i === prog && prog < 8); }); [...seqEl.children].forEach((x, i) => { x.className = i < prog ? 'ok' : i === prog ? 'cur' : ''; }); }
    function check(i) { if (prog >= 8) return; if (i === prog) { prog++; if (prog === 8) { const c = ST('scales.done', {}); c[SCALES[idx].id] = (c[SCALES[idx].id] || 0) + 1; SV('scales.done', c); res.textContent = 'Gama ' + SCALES[idx].name + ' terminată cu ' + errors + ' greșeli. Încearcă acum coborând, apoi mai rar și egal.'; } else res.textContent = 'Bine, urmează ' + nm(notes[prog]) + '.'; } else { errors++; res.textContent = 'Acum urmează ' + nm(notes[prog]) + '. Greșeli: ' + errors; } mark(); view.replaceChildren(staffEl('fa', notes, { hl: Math.min(prog, 7), labels: true })); }
    stage.append(h('div.fagot-row', h('label.field', 'Gama', sel), listen, reset), view, h('div.scroll-x', seqEl), pad, res);
    el.append(stage); build();
  }

  // Piese
  function pieceWidget(el, pid) {
    let pi = Math.max(0, PIECES.findIndex((p) => p.id === pid)); if (pi < 0) pi = 0;
    const stage = h('div.stage'), title = h('h3'), note = h('p.muted.small'), seqEl = h('div.fagot-seq'), res = h('div.muted.small'), pad = h('div.fagot-pad');
    let prog = 0, errors = 0, bpm = 84;
    const sel = pid ? null : h('select.input', { 'aria-label': 'Piesa', onchange: () => { pi = +sel.value; load(); } }, PIECES.map((p, i) => h('option', { value: i }, p.title)));
    const tempo = h('input.fagot-range', { type: 'range', min: 50, max: 140, value: 84, 'aria-label': 'Tempo', oninput: () => { bpm = +tempo.value; tl.textContent = bpm + ' bpm'; } }), tl = h('span.chip', '84 bpm');
    const listen = h('button.btn.primary', { type: 'button', onclick: () => { const P = PIECES[pi]; playSeq(P.notes, bpm, 'fagot', (i) => { [...seqEl.children].forEach((x, k) => x.className = k === i ? 'cur' : ''); }); } }, 'Ascultă piesa');
    const reset = h('button.btn', { type: 'button', onclick: () => { prog = 0; errors = 0; load(true); } }, 'Reîncepe „Cântă tu”');
    function load(keep) { const P = PIECES[pi]; title.textContent = P.title; note.textContent = P.note; if (!keep) { bpm = P.bpm; tempo.value = bpm; tl.textContent = bpm + ' bpm'; } prog = 0; errors = 0;
      seqEl.replaceChildren(...P.notes.map((n) => h('span', NAMES[fromMidi(n.m).l]))); pad.replaceChildren();
      const ms = [...new Set(P.notes.map((n) => n.m))].sort((a, b) => a - b);
      ms.forEach((m) => { const b = h('button.btn', { type: 'button', 'aria-pressed': 'false' }, mn(m), h('small', nmI(fromMidi(m)))); bindHold(b, () => m, { down() { hit(m); } }); b.dataset.m = m; pad.append(b); });
      mark(); res.textContent = 'Modul „Cântă tu”: apasă butoanele în ordinea notelor aprinse. Ritmul îl exersezi apoi cu piesa de mai sus.'; }
    function mark() { const P = PIECES[pi]; [...seqEl.children].forEach((x, i) => { x.className = i < prog ? 'ok' : i === prog ? 'cur' : ''; }); [...pad.children].forEach((b) => b.classList.toggle('next', prog < P.notes.length && +b.dataset.m === P.notes[prog].m)); const c = seqEl.children[prog]; if (c && c.scrollIntoView) { /* rămâne în pagină */ } }
    function hit(m) { const P = PIECES[pi]; if (prog >= P.notes.length) return; if (P.notes[prog].m === m) { prog++; if (prog === P.notes.length) { const best = ST('piece.' + P.id, null); if (best == null || errors < best) SV('piece.' + P.id, errors); res.textContent = 'Terminat cu ' + errors + ' greșeli. Mai încearcă mai rar, fără greșeli.'; } else res.textContent = 'Urmează ' + pName(P.notes[prog]) + '. Greșeli: ' + errors; } else { errors++; res.textContent = 'Nu e aceasta. Caută ' + pName(P.notes[prog]) + '. Greșeli: ' + errors; } mark(); }
    stage.append(sel ? h('label.field', 'Piesa', sel) : null, title, note, h('div.fagot-row', listen, tl, tempo), h('div.scroll-x', seqEl), pad, h('div.fagot-row', reset), res);
    el.append(stage); load();
  }

  // Canon: Frère Jacques fagot + clarinet
  function canonDemo(el) {
    const stage = h('div.stage'), info = h('div.muted.small', 'Frère Jacques ca „rond” (canon): fagotul începe, iar a doua voce intră după 4 măsuri.'), P = PIECES[1];
    const go = h('button.btn.primary', { type: 'button', onclick: () => {
      const c = A.ctx(), t = c.currentTime + 0.15, bpm = 100, spb = 60 / bpm; S.onLeave(stopAll);
      let tt = t; P.notes.forEach((n) => { timbre('fagot', n.m, { when: tt, dur: Math.max(0.12, n.b * spb * 0.9), attack: 0.05 }); tt += n.b * spb; });
      tt = t + 16 * spb; P.notes.slice(0, 24).forEach((n) => { timbre('clarinet', n.m + 12, { when: tt, dur: Math.max(0.12, n.b * spb * 0.9), attack: 0.05, gain: 0.8 }); tt += n.b * spb; });
      info.textContent = 'Fagotul (grav) începe; clarinetul (o octavă mai sus) intră după 4 măsuri cu aceeași melodie.'; } }, 'Ascultă canonul (fagot + clarinet)');
    stage.append(go, info); el.append(stage);
  }

  // registre demonstrație
  function registerDemo(el) {
    const stage = h('div.stage'), row = h('div.fagot-pad');
    [[34, 'grav'], [41, 'grav'], [48, 'mediu'], [55, 'mediu'], [60, 'mediu-acut'], [67, 'acut'], [72, 'foarte acut'], [76, 'limita']].forEach(([m, l]) => { const b = noteBtn(m); b.append(h('small', l)); row.append(b); });
    stage.append(row, h('p.muted.small', 'Ține apăsat și observă cum se schimbă culoarea sunetului: grav și întunecat jos, mai subțire și mai încordat sus.'));
    el.append(stage);
  }

  // listă de verificare
  function checklist(el, items, key) {
    const saved = ST('chk.' + key, []), ul = h('ul.fagot-check');
    items.forEach((t, i) => { const cb = h('input', { type: 'checkbox', checked: !!saved[i], onchange: () => { const s = ST('chk.' + key, []); s[i] = cb.checked; SV('chk.' + key, s); } }); ul.append(h('li', h('label', cb, h('span', { html: t })))); });
    el.append(ul);
  }

  // părți ale fagotului
  function partsDemo(el) {
    const P = [
      ['Ancia', 'Două lame subțiri de trestie (Arundo donax) legate una de alta; vibrează una împotriva celeilalte. Se umezește înainte de cântat și se ține cu mare grijă.'],
      ['Bocalul', 'Tubul metalic curbat pe care se montează ancia. Intră în partea de sus a fagotului. Împins mai mult sau tras mai mult, schimbă puțin intonația.'],
      ['Aripa', 'Piesa subțire în care intră bocalul (în engleză „wing joint”).'],
      ['Cizma', 'Piesa de jos, unde tubul se îndoaie în formă de U (în engleză „boot joint”).'],
      ['Tubul lung', 'Piesa lungă, în partea opusă aripii (în engleză „long joint”).'],
      ['Pâlnia', 'Partea finală, îndreptată în sus (în engleză „bell”).'],
    ];
    const stage = h('div.stage'), out = h('div', { style: { minHeight: '4.2em' } }, h('p.muted', 'Alege o parte pentru descriere.')), grid = h('div.fagot-parts');
    P.forEach(([n, d]) => grid.append(h('button.btn', { type: 'button', onclick: () => { out.replaceChildren(h('p', h('b', n + ': '), d)); } }, n)));
    stage.append(grid, out, h('p.muted.small', 'Denumirile românești pot varia între profesori și școli; termenii în engleză apar în multe materiale didactice.')); el.append(stage);
  }

  // cârâit (ancia singură) – simulare
  function crowDemo(el) {
    const stage = h('div.stage'), b = h('button.btn.fagot-hold', { type: 'button', 'aria-pressed': 'false' }, 'Ține apăsat: ancia singură ("cârâit"), simulare');
    let cur = null, ns = null;
    const dn = () => { if (cur) return; S.onLeave(stopAll); const t = A.tone(220, { type: 'sawtooth', dur: null, gain: 0.1, attack: 0.04, cutoff: 2600, q: 1.2 }); cur = { stop() { t.stop(); holds.delete(cur); } }; holds.add(cur); b.classList.add('on'); };
    const up = () => { if (cur) { cur.stop(); cur = null; b.classList.remove('on'); } };
    b.addEventListener('pointerdown', (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) { /* nimic */ } e.preventDefault(); dn(); });
    ['pointerup', 'pointercancel', 'blur'].forEach((ev) => b.addEventListener(ev, up));
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); dn(); } });
    b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); }); cleaners.add(up);
    stage.append(b, h('p.muted.small', 'Ancia singură, fără instrument, scoate un sunet scurt, aspru, des numit „cârâit” (în engleză „crow”). Sunetul de aici este doar o imitație aproximativă. Pe fagot, tubul îl transformă într-o notă caldă.'));
    el.append(stage);
  }

  // postura / ambușura
  const POSTURE = ['Stai pe marginea scaunului sau în picioare, cu spatele drept și umerii relaxați.', 'Fagotul stă în diagonală, în fața ta, spre dreapta; greutatea o preia o curea (la scaun sau la gât/umăr), nu mâinile.', 'Ambele mâini ajung la instrument fără să ridici umerii; încheieturile drepte, degetele rotunjite.', 'Ambele degete mari au rol activ (stâng și drept): le înveți încă de la început.', 'Bocalul se apropie de gură; nu îți apleci capul spre instrument.'];
  const EMB = ['Buzele acoperă dinții și îmbrățișează ancia ca un „O” moale, nu o mușcă.', 'Maxilarul rămâne liber; obrajii nu se umflă.', 'Ancia se umezește înainte de cântat și se manevrează cu mare grijă.', 'Aerul e rapid, cald și susținut: sunetul își începe viața din suflu, nu din strângerea buzelor.', 'Nu ține ancia în gură între exerciții; pune-o la loc în carcasă.'];

  /* ---------- taburi ---------- */
  function playTab(el) {
    let oct = ST('oct', 3), clef = ST('clef', 'fa'), last = 48;
    const stage = h('div.stage'), pad = h('div.fagot-pad'), view = h('div'), big = h('div.fagot-big', 'Alege o notă'), info = h('div.muted.small'), octRow = h('div.fagot-row');
    const clefSel = h('select.input', { 'aria-label': 'Cheia', onchange: () => { clef = clefSel.value; SV('clef', clef); draw(); } }, [['fa', 'Cheia Fa'], ['do', 'Cheia Do pe linia a 4-a'], ['sol', 'Cheia Sol']].map(([v, l]) => h('option', { value: v, selected: v === clef }, l)));
    const octBtns = [1, 2, 3, 4, 5].map((o) => h('button.btn', { type: 'button', 'aria-pressed': o === oct, onclick: () => { oct = o; SV('oct', o); octBtns.forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === o)); build(); } }, 'Octava ' + o));
    octRow.append(...octBtns, h('label.field', clefSel));
    const reg = (m) => (m <= 48 ? 'registrul grav' : m <= 60 ? 'registrul mediu' : m <= 69 ? 'registrul mediu-acut' : 'registrul acut');
    function draw() { const s = fromMidi(last); big.textContent = nm(s); const k = dnOf(s) - CLEF[clef].bottom;
      view.replaceChildren(staffEl(clef, [s])); info.textContent = nmI(s) + ' · ' + Math.round(hz(last) * 10) / 10 + ' Hz · ' + reg(last) + (k < -7 || k > 15 ? ' · în cheia aleasă ar necesita multe linii ajutătoare' : ''); }
    function build() { pad.replaceChildren(); for (let m = oct * 12 + 12; m < oct * 12 + 24; m++) { if (m < LO || m > HI) continue; const b = noteBtn(m); b.addEventListener('pointerdown', () => { last = m; draw(); }); b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { last = m; draw(); } }); pad.append(b); } }
    stage.append(octRow, pad, h('div.fagot-row', big, h('div.col', info)), view,
      h('p.muted.small', 'Ține apăsat o notă ca să sune, ridic degetul ca să se oprească. Butoanele doar sună nota: nu arată digitația. Ambitusul de lucru este Si♭1–Mi5; fagotul nu transpune, nota scrisă este nota care sună.'));
    el.append(stage, h('div.note', 'Notația folosește numerele de octavă științifice: Do4 este Do-ul central al pianului, Do3 este cu o octavă mai jos. Fagotul sună exact cum e scris.'));
    build(); draw();
  }

  function fingerTab(el) {
    el.append(h('div.prose', { html: '<h3>Principiul digitației</h3><p>Fagotul are un tub conic foarte lung, îndoit în două. Notele se schimbă acoperind <b>orificii</b> cu degetele și apăsând <b>clape</b>. Spre deosebire de multe alte instrumente, se folosesc <b>ambele degete mari</b>: degetul mare stâng are multe clape, cel drept are și el clape. Cu cât mai multe orificii sunt acoperite, cu atât sunetul coboară.</p>' }));
    holesDemo(el);
    el.append(h('div.note', { html: '<b>Despre digitațiile reale.</b> Aici nu desenăm clapele, pentru că digitațiile complete ale fagotului sunt numeroase și depind de modelul instrumentului. Folosește o fișă de digitații oficială și un profesor.' }));
    el.append(h('div.prose', { html: '<h3>Note de pornire</h3><p>Mulți profesori încep cu note din registrul mediu-grav, la care sunt acoperite mai multe degete, de exemplu <b>Do3</b> sau <b>Fa3</b>. Metodele diferă: alege nota cu care începe profesorul tău. Notele mai sus și mai jos de ele apar treptat, prin alte combinații de degete și clape, pe care le înveți din fișă, cu instrumentul în mână.</p>' }));
    el.append(h('div.scroll-x', h('table.fagot-tbl', h('thead', h('tr', h('th', 'Registru (orientativ)'), h('th', 'Aproximativ'), h('th', 'Caracter'))),
      h('tbody', h('tr', h('td', 'Grav'), h('td', 'Si♭1 – Do3'), h('td', 'Profund, „bas”; cheia Fa')), h('tr', h('td', 'Mediu'), h('td', 'Do♯3 – Do4'), h('td', 'Cald, cântabil; cheia Fa, apoi cheia Do pe linia 4')), h('tr', h('td', 'Acut'), h('td', 'Do♯4 – Mi5'), h('td', 'Mai subțire, intens, cu efort; cheia Do pe linia 4 sau cheia Sol'))))));
    el.append(h('p.muted.small', 'Limitele registrelor sunt orientative și diferă între metode. Schemă simplificată, învață digitația completă cu profesorul și o fișă oficială.'));
  }

  function trainTab(el) {
    const modes = [['note', 'Note lungi'], ['citire', 'Citire în chei'], ['intonatie', 'Intonație'], ['timbru', 'Timbru']];
    const box = h('div.col'), bar = h('div.fagot-row'); let cur = ST('train', 'note');
    const btns = modes.map(([id, l]) => h('button.btn', { type: 'button', 'aria-pressed': id === cur, onclick: () => { cur = id; SV('train', id); btns.forEach((b, i) => b.setAttribute('aria-pressed', modes[i][0] === id)); stopAll(); show(); } }, l));
    bar.append(...btns);
    function show() { box.replaceChildren(); if (cur === 'note') { holdTimer(box); breathPacer(box); } else if (cur === 'citire') readingGame(box); else if (cur === 'intonatie') tuningGame(box); else { timbreQuiz(box); compareDemo(box); } }
    el.append(bar, box); show();
  }

  function scalesTab(el) { scaleWidget(el); el.append(h('div.note', 'Butoanele sună fiecare notă, dar nu pretind să fie digitația reală. Exersează gama și cu fagotul, după fișa de digitații.')); }
  function piecesTab(el) { pieceWidget(el); }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'ce-este', title: 'Ce este fagotul', level: 1, minutes: 6,
      html: '<p>Fagotul face parte din familia lemnului (suflători), dar sună cu o <b>ancie dublă</b>. Tubul lui este conic și atât de lung (aproximativ 2,5 m, dacă l-am desface) încât a fost îndoit în două. Este netranspozitor, în Do: nota scrisă este nota care sună.</p><p>Este vocea de bas a suflătorilor de lemn: are un sunet cald, expresiv și poate fi și comic. Ambitusul de lucru în acest curs este <b>Si♭1–Mi5</b>.</p>', demo: registerDemo },
    { id: 'parti', title: 'Părțile fagotului', level: 1, minutes: 7,
      html: '<p>Fagotul se montează din mai multe piese. Atinge fiecare parte ca să afli rolul ei. Montarea și întreținerea o înveți de la profesor: piesele sunt fragile și ancia se rupe ușor.</p>', demo: partsDemo },
    { id: 'postura', title: 'Postura și ținerea', level: 1, minutes: 6,
      html: '<p>O postură bună îți dă aer, libertate pentru degete și sunet mai frumos. Bifează ce ai verificat:</p>', demo: (el) => checklist(el, POSTURE, 'postura') },
    { id: 'ancia', title: 'Ancia dublă și ambușura', level: 1, minutes: 8,
      html: '<p><b>Ancia</b> este inima sunetului: două lame de trestie care vibrează una împotriva celeilalte. Ambușura este felul în care buzele o îmbrățișează. Nu o mușca; formează un „O” moale. Ancia nu se improvizează: fă-o sau cumpără-o prin profesor.</p>', demo: (el) => { crowDemo(el); el.append(h('p.muted.small', 'Lista de verificare:')); checklist(el, EMB, 'ambusura'); } },
    { id: 'respiratia', title: 'Respirația', level: 1, minutes: 7,
      html: '<p>Fagotul cere un debit mare de aer și o expirație foarte lungă și lentă. Exersează fără instrument: inspiră adânc, cu abdomenul relaxat, și expiră egal. Dacă simți amețeală, oprește-te.</p>', demo: breathPacer },
    { id: 'note-lungi', title: 'Note lungi cu cronometru', level: 1, minutes: 8,
      html: '<p>Nota lungă este exercițiul de bază: sunet egal, fără tremur. Ține apăsat butonul pentru a auzi nota și cronometrează-ți suflul. Scopul nu e să bați recorduri cu orice preț, ci să ții un sunet egal fără încordare.</p>', demo: holdTimer },
    { id: 'digitatii', title: 'Digitația: principiul', level: 1, minutes: 7,
      html: '<p>Fagotul se cântă acoperind <b>orificii</b> cu degetele și acționând multe <b>clape</b>, folosind ambele degete mari. Iată o ilustrare simplificată a principiului „mai multe orificii acoperite = sunet mai grav”. Este doar o schemă didactică: digitațiile reale se învață din fișa oficială și de la profesor, <b>nu</b> din această ilustrare.</p>', demo: holesDemo },
    { id: 'registre', title: 'Registrele fagotului', level: 2, minutes: 7,
      html: '<p>Fagotul acoperă aproape patru octave (de la Si♭1 la Mi5 sunt trei octave și o cvintă). Registrul <b>grav</b> are un sunet profund, <b>mijlocul</b> este cald și cântabil, iar <b>registrul acut</b> este mai subțire și mai intens. Ascultă diferențele; limitele exacte diferă între metode.</p>', demo: registerDemo },
    { id: 'chei', title: 'Cheia Fa, cheia Do pe linia 4 și cheia Sol', level: 2, minutes: 10,
      html: '<p>Fagotul folosește mai multe chei ca să evite prea multe linii ajutătoare: <b>cheia Fa</b> pentru grav și mediu; <b>cheia Do pe linia a 4-a</b> (cheia de tenor) pentru registrul mediu-acut; <b>cheia Sol</b> pentru registrul acut, mai rar. În portativele din aplicație, cheile sunt stilizate ca litere (F, C, G), de la care provin simbolurile clasice. Culoarea, forma sau poziția lor te ajută să le recunoști: cheia Do arată linia pe care stă Do-ul central.</p><p>Aceeași notă poate fi scrisă diferit în fiecare cheie. Alege una și compară.</p>', demo: clefsDemo },
    { id: 'citire', title: 'Joc de citire în chei', level: 2, minutes: 10,
      html: '<p>Citirea rapidă în cheia Fa și în cheia Do pe linia a 4-a se antrenează zilnic. Joacă 5 minute, fără grabă, și încearcă să-ți bați recordul de serie.</p>', demo: readingGame },
    { id: 'timbru', title: 'Fagot, oboi, clarinet: timbre', level: 2, minutes: 8,
      html: '<p>Trei suflători de lemn, trei culori: <b>oboiul</b> (ancie dublă, nazal), <b>clarinetul</b> (ancie simplă, tub cilindric, gol în grav) și <b>fagotul</b> (ancie dublă, tub conic, cald). Compară-le pe aceeași notă și apoi încearcă să le recunoști cu ochii închiși.</p>', demo: (el) => { compareDemo(el); timbreQuiz(el); } },
    { id: 'intonatie', title: 'Intonația și bocalul', level: 2, minutes: 9,
      html: '<p>Bocalul se poate trage puțin afară sau împinge înăuntru: tubul mai lung coboară sunetul, cel mai scurt îl ridică. Intonația se măsoară în <b>cenți</b> (o sutime de semiton). Ascultă bătăile dintre două sunete aproape egale: cu cât sunt mai rare, cu atât ești mai aproape. Joc: potrivește fagotul cu referința.</p>', demo: tuningGame },
    { id: 'game', title: 'Game pe o octavă', level: 2, minutes: 10,
      html: '<p>Gamele te învață degetele și urechea. Aici folosești butoane de note: ele sună nota fără să arate digitația reală. Cântă gama în ordine, apoi o învață și pe instrument cu fișa de digitații. Începe cu Do major și Fa major.</p>', demo: scaleWidget },
    { id: 'melodii', title: 'Prima melodie: Odă bucuriei', level: 2, minutes: 10,
      html: '<p>Odă bucuriei (Beethoven) este o melodie în trepte alăturate, ideală pentru registrul mediu. Frère Jacques este un cântec popular francez, tot în domeniul public. Ascultă, apoi cântă tu cu butoanele.</p>', demo: (el) => pieceWidget(el, 'oda') },
    { id: 'orchestra', title: 'Rolul în orchestră și în cameră', level: 3, minutes: 9,
      html: '<p>În orchestră, fagotul este vocea de bas a suflătorilor de lemn, de obicei în pereche, cu <b>contrafagotul</b> o octavă mai jos. În muzica de cameră apare în <b>cvintetul de suflători</b> (flaut, oboi, clarinet, corn, fagot), unde dă fundamentul și culoarea caldă. Compozitorii l-au folosit și în rol solistic: în „Petrică și lupul” de Prokofiev, bunicul este reprezentat de fagot; deschiderea baletului „Le sacre du printemps” de Stravinski începe cu un solo de fagot în registrul foarte acut.</p>', demo: canonDemo },
    { id: 'plan', title: 'Plan de exersare și când ceri ajutor', level: 3, minutes: 8,
      html: '<p>Un plan simplu de 20 de minute: 5 min respirație și note lungi, 5 min game, 5 min citire în chei, 5 min melodii. Fagotul se învață cel mai bine cu un profesor: ancia, digitațiile și ambușura se corectează doar cu urechea și ochiul unui om.</p><p>Cere ajutor dacă: sunetul „cârâie” fără să vrei, te doare gura sau gâtul, ancia se rupe des sau nu ești sigur de o digitație.</p>', demo: (el) => checklist(el, ['Respirație 4–8 s, 3 minute.', 'Note lungi: Do3 sau Fa3, țintă 8 s.', 'O gamă pe o octavă, rar.', 'Un set de 10 note de citit în cheia Fa.', 'O melodie, cântată încet.'], 'plan') },
  ];

  S.register({
    id: 'fagot', name: 'Fagot', family: 'Suflători',
    tagline: 'Vocea caldă de bas a suflătorilor de lemn, cu ancie dublă și chei variate.',
    intro: 'Descoperă sunetul fagotului, citirea în cheia Fa și în cheia Do pe linia a 4-a, respirația și intonația. Digitațiile complete se învață cu profesorul.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'digitatii', label: 'Digitații', render: fingerTab },
      { id: 'game', label: 'Game', render: scalesTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'melodii', label: 'Melodii', render: piecesTab },
    ],
  });
})();
