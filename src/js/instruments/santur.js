/* SPDX-License-Identifier: Apache-2.0 */
/* Santur (țambal persan lovit cu ciocănele) — modul pentru „Școala de instrumente”.
   SIMPLIFICARE: un singur rând de 15 „cursuri” (grupuri de coarde) pe o scară aleasă de tine;
   santurul real are punți mobile, două registre (punți stânga/dreapta) și acordaj cu cheia. */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ---------- teorie ---------- */
  // intervale în semitonuri (fracționar: koron = aprox. un sfert de ton mai jos decât tonul întreg)
  const MODES = {
    major: { label: 'Major (natural)', iv: [0, 2, 4, 5, 7, 9, 11] },
    minor: { label: 'Minor natural', iv: [0, 2, 3, 5, 7, 8, 10] },
    shur: { label: 'Șur (aproximativ, cu koron)', iv: [0, 1.5, 3, 5, 7, 8, 10] },
  };
  const TONICS = [
    { id: 'do', ro: 'Do', en: 'C', m: 60 }, { id: 're', ro: 'Re', en: 'D', m: 62 },
    { id: 'sol', ro: 'Sol', en: 'G', m: 55 }, { id: 'la', ro: 'La', en: 'A', m: 57 },
  ];
  const N = 15, LOW = 4;                 // cursul i ↔ treapta d = i − 4 (trepte sub tonică)
  const KEYS = 'zxcvbnmasdfghjk';
  const RO_SH = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const EN_SH = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  let tonicIdx = Math.min(TONICS.length - 1, Math.max(0, S.store.get('santur.tonic', 1)));
  let modeId = MODES[S.store.get('santur.mode', 'major')] ? S.store.get('santur.mode', 'major') : 'major';
  const T = () => TONICS[tonicIdx];
  function midiAt(i, mode, tonic) {
    const d = i - LOW, iv = (mode || MODES[modeId]).iv, o = Math.floor(d / 7), k = ((d % 7) + 7) % 7;
    return (tonic || T()).m + 12 * o + iv[k];
  }
  const freqM = (m, cents) => 440 * Math.pow(2, (m - 69 + (cents || 0) / 100) / 12);
  function nameM(m, en) {
    const fr = Math.abs(m - Math.round(m)) > 0.1, base = fr ? Math.ceil(m) : Math.round(m), p = ((base % 12) + 12) % 12;
    return (en ? EN_SH[p] : RO_SH[p]) + (fr ? '↓' : '');
  }
  const label = (i, mode, tonic) => { const m = midiAt(i, mode, tonic); return nameM(m) + ' (' + nameM(m, true) + ')'; };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- sunet ---------- */
  const timers = new Set(), ints = new Set();
  function cleanup() { timers.forEach(clearTimeout); timers.clear(); ints.forEach(clearInterval); ints.clear(); }
  const arm = () => S.onLeave(cleanup);
  function later(fn, ms) { arm(); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function every(fn, ms) { arm(); const id = setInterval(fn, ms); ints.add(id); return id; }
  // un curs = 4 coarde ușor diferite + clinchetul metalic al ciocănelului
  function hit(m, o) {
    o = o || {}; const g = o.gain == null ? 0.42 : o.gain, when = o.when || 0, dur = o.dur || 2.2;
    A.pluck(freqM(m, -3), { when, dur, gain: g * 0.6, bright: 0.8 });
    A.pluck(freqM(m, 4), { when: when + 0.003, dur, gain: g * 0.5, bright: 0.7 });
    A.noise({ when, dur: 0.018, gain: 0.05 * g * 2, filter: 'bandpass', freq: 3600, q: 1.2 });
  }
  const hitI = (i, o, mode, tonic) => hit(midiAt(i, mode, tonic), o);

  /* ---------- CSS ---------- */
  if (!document.getElementById('santur-css')) {
    const st = document.createElement('style'); st.id = 'santur-css';
    st.textContent = `
.santur-board{display:flex;gap:0;min-width:max-content;padding:6px 4px 4px;touch-action:pan-x;user-select:none;-webkit-user-select:none}
.santur-c{position:relative;width:42px;flex:none;min-height:190px;background:transparent;border:0;border-left:1px solid var(--stage-line);padding:0;cursor:pointer;color:var(--stage-ink);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;font:inherit}
.santur-c:last-child{border-right:1px solid var(--stage-line)}
.santur-c i{position:absolute;top:34px;bottom:50px;left:50%;width:14px;margin-left:-7px;background:repeating-linear-gradient(90deg,#c9d3cf 0 1px,transparent 1px 4.4px);opacity:.85;pointer-events:none;transition:opacity .1s}
.santur-c::before{content:'';position:absolute;top:26px;left:4px;right:4px;height:5px;border-radius:3px;background:#8a6a2b}
.santur-c::after{content:'';position:absolute;bottom:44px;left:4px;right:4px;height:5px;border-radius:3px;background:#8a6a2b}
.santur-c.hi{background:rgba(224,164,67,.22)}
.santur-c.hit{background:rgba(224,164,67,.45)}
.santur-c.hit i{opacity:1;filter:drop-shadow(0 0 3px #e0a443)}
.santur-c.tonic::before,.santur-c.tonic::after{background:#e0a443}
.santur-c.ok{background:rgba(110,200,140,.4)}
.santur-c.no{background:rgba(220,90,90,.4)}
.santur-c b{font-size:.74rem;position:relative;z-index:1;line-height:1.1;padding-bottom:2px;text-align:center}
.santur-c small{font-size:.66rem;color:#9db0aa;position:relative;z-index:1;padding-bottom:4px}
.santur-hands{display:flex;gap:8px;align-items:center}
.santur-hand{padding:2px 12px;border-radius:999px;border:1px solid var(--stage-line);min-width:40px;text-align:center;font-weight:700;transition:background .08s}
.santur-hand.on{background:#e0a443;color:#14201e;border-color:#e0a443}
.santur-pad{min-height:64px;border-radius:12px;border:1px dashed var(--stage-line);background:transparent;color:var(--stage-ink);cursor:pointer;font:inherit;font-weight:700;touch-action:manipulation}
.santur-pad.on{background:#3a2e17;border-color:#e0a443}
.santur-step{min-width:40px;min-height:48px;padding:2px 4px;font-size:.78rem}
.santur-step.cur{outline:2px solid #e0a443}
.santur-pat{display:inline-block;font-family:var(--font-body);letter-spacing:.18em;font-weight:700}
.santur-opt{min-height:44px}
`;
    document.head.append(st);
  }

  /* ---------- instrument reutilizabil ---------- */
  // opts: {names, keys, mode(fix), tonic(fix), onHit(i), range:[a,b]}
  function board(opts) {
    opts = opts || {};
    const el = h('div.santur-board', { role: 'group', 'aria-label': 'Cursurile de coarde ale santurului' });
    let hand = 0, tremolo = false, tremId = null, cur = -1, downI = -1;
    const lr = [h('span.santur-hand', 'S'), h('span.santur-hand', 'D')];
    const cs = [];
    const lo = opts.range ? opts.range[0] : 0, hi = opts.range ? opts.range[1] : N - 1;
    function paint() {
      cs.forEach((c, k) => {
        const i = lo + k, m = midiAt(i, opts.mode, opts.tonic);
        c.querySelector('b').textContent = opts.names === false ? '' : nameM(m);
        c.classList.toggle('tonic', (i - LOW) % 7 === 0);
        c.setAttribute('aria-label', label(i, opts.mode, opts.tonic));
      });
    }
    function strike(i, gain) {
      if (!A.ctx) return; hitI(i, { gain }, opts.mode, opts.tonic);
      lr[hand].classList.add('on'); lr[1 - hand].classList.remove('on'); hand ^= 1;
      const c = cs[i - lo]; if (c) { c.classList.add('hit'); setTimeout(() => c.classList.remove('hit'), 140); }
      if (opts.onHit) opts.onHit(i);
    }
    function stopTrem() { if (tremId) { clearInterval(tremId); ints.delete(tremId); tremId = null; } }
    function press(i) {
      if (i < 0) return; stopTrem(); cur = i; strike(i);
      if (tremolo) tremId = every(() => strike(cur), opts.tremMs || 80);
    }
    function idxAt(e) {
      const t = document.elementFromPoint(e.clientX, e.clientY), c = t && t.closest && t.closest('.santur-c');
      return c && el.contains(c) ? +c.dataset.i : -1;
    }
    for (let i = lo; i <= hi; i++) {
      const c = h('button.santur-c', { type: 'button', 'data-i': i },
        h('i'), h('b'), h('small', opts.keys === false ? '' : KEYS[i].toUpperCase()));
      cs.push(c); el.append(c);
    }
    el.addEventListener('pointerdown', (e) => { downI = idxAt(e); press(downI); e.preventDefault(); });
    el.addEventListener('pointermove', (e) => {
      if (downI < 0 || !(e.buttons || e.pointerType === 'touch')) return;
      const i = idxAt(e); if (i >= 0 && i !== cur) { downI = i; press(i); }
    });
    const up = () => { downI = -1; stopTrem(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /input|select|textarea/i.test((e.target.tagName || ''))) return;
      const k = KEYS.indexOf(e.key.toLowerCase());
      if (k >= lo && k <= hi && e.key.length === 1) { strike(k); }
    };
    window.addEventListener('keydown', onKey); S.onLeave(() => { window.removeEventListener('keydown', onKey); stopTrem(); });
    paint();
    return {
      el, hands: h('div.santur-hands', h('span.muted.small', 'Ciocănele:'), lr[0], lr[1]), paint, strike, press,
      setTremolo(v) { tremolo = v; if (!v) stopTrem(); },
      mark(i, cls) { cs.forEach((c) => c.classList.remove('hi')); if (i != null && cs[i - lo]) cs[i - lo].classList.add('hi'); },
      flash(i, cls) { const c = cs[i - lo]; if (c) { c.classList.add(cls); setTimeout(() => c.classList.remove(cls), 450); } },
    };
  }
  const wrapBoard = (b) => h('div.scroll-x', b.el);

  function pickers(onChange, opts) {
    opts = opts || {};
    const tsel = h('select.input', { 'aria-label': 'Tonica', onchange() { tonicIdx = +tsel.value; S.store.set('santur.tonic', tonicIdx); onChange(); } },
      TONICS.map((t, k) => h('option', { value: k, selected: k === tonicIdx }, t.ro + ' (' + t.en + ')')));
    const msel = h('select.input', { 'aria-label': 'Scara', onchange() { modeId = msel.value; S.store.set('santur.mode', modeId); onChange(); } },
      Object.keys(MODES).map((k) => h('option', { value: k, selected: k === modeId }, MODES[k].label)));
    return [h('label.field', 'Tonica', tsel), opts.noMode ? null : h('label.field', 'Scara', msel)];
  }
  function tremToggle(b) {
    const t = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick() { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', on); t.classList.toggle('on', on); b.setTremolo(on); } }, 'Tremolo (ține apăsat)');
    return t;
  }
  function scaleBtn(b, label_, from, to, bpm) {
    return h('button.btn', { type: 'button', onclick() {
      const seq = []; const up = from <= to; for (let i = from; up ? i <= to : i >= to; i += up ? 1 : -1) seq.push(i);
      seq.forEach((i, k) => later(() => b.strike(i), k * (60000 / (bpm || 150)) / 1));
    } }, label_);
  }

  /* ---------- melodii ---------- */
  // d = treapta (0 = tonica), curs = d + 4
  const SONGS = [
    { id: 'oda', title: 'Oda bucuriei (L. van Beethoven, domeniu public)', mode: 'major', level: 'ușor',
      d: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1, 2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 1, 0, 0] },
    { id: 'frere', title: 'Frère Jacques (tradițional francez)', mode: 'major', level: 'ușor',
      d: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4, 4, 5, 4, 3, 2, 0, 4, 5, 4, 3, 2, 0, 0, -3, 0, 0, -3, 0] },
    { id: 'clar', title: 'Au clair de la lune (tradițional francez)', mode: 'major', level: 'ușor',
      d: [0, 0, 0, 1, 2, 1, 0, 2, 1, 1, 0, 0, 0, 0, 1, 2, 1, 0, 2, 1, 1, 0] },
    { id: 'orig', title: 'Motiv original: „Dimineață în Șur” (compus pentru lecție)', mode: 'shur', level: 'mediu',
      d: [0, 1, 2, 1, 0, -1, 0, 2, 3, 2, 1, 2, 1, 0, -1, 0] },
  ];
  const SONG_I = (s) => s.d.map((d) => d + LOW);
  function playSong(b, s, bpm, onNote, done) {
    const mode = MODES[s.mode], notes = SONG_I(s), ms = 60000 / bpm;
    notes.forEach((i, k) => later(() => { hitI(i, {}, mode); b.flash(i, 'hit'); if (onNote) onNote(k); }, k * ms));
    later(() => done && done(), notes.length * ms);
  }

  /* ---------- widget-uri de lecție ---------- */
  function demoStrings(el, opts) {
    const b = board(Object.assign({ names: true }, opts || {}));
    el.append(h('div.stage', wrapBoard(b), b.hands));
    return b;
  }
  function demoScale(el) {
    const bs = board({ range: [LOW, LOW + 7], mode: MODES.major, tonic: TONICS[0], keys: false });
    el.append(h('div.stage', wrapBoard(bs),
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
        scaleBtn(bs, 'Urcă Do–Do', LOW, LOW + 7, 130), scaleBtn(bs, 'Coboară', LOW + 7, LOW, 130)),
      h('p.muted.small', 'Gama Do major: Do Re Mi Fa Sol La Si Do. Cursul cu bara aurie este tonica.')));
  }
  function demoAlternate(el) {
    const b = board({ range: [LOW, LOW + 4], mode: MODES.major, tonic: TONICS[0], keys: false });
    let n = 0; const cnt = h('span.num', '0 lovituri');
    const orig = b.strike; 
    const pat = h('span.santur-pat', 'S D S D S D S D');
    const m = S.metronome({ bpm: 80, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, t) { hitI(LOW + (step % 4 === 3 ? 2 : 0), { when: t, gain: 0.35 }); },
      onStep(step) { b.flash(LOW + (step % 4 === 3 ? 2 : 0), 'hit'); cnt.textContent = ++n + ' lovituri'; },
      onStop() { btn.textContent = 'Pornește alternarea'; } });
    const btn = h('button.btn.primary', { type: 'button', onclick() { n = 0; m.toggle(); if (m.running) btn.textContent = 'Oprește'; } }, 'Pornește alternarea');
    const sp = h('input', { type: 'range', min: 50, max: 140, value: 80, 'aria-label': 'Tempo', oninput() { m.bpm = +sp.value; sl.textContent = sp.value + ' BPM'; } });
    const sl = h('span.num', '80 BPM');
    el.append(h('div.stage', wrapBoard(b), h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, btn, sp, sl, cnt), pat,
      h('p.muted.small', 'Mâna stângă (S) și dreapta (D) lovesc pe rând, mereu în aceeași ordine. Ascultă cum cade accentul pe fiecare a patra lovitură.')));
  }
  function demoTremolo(el) {
    const bo = { range: [LOW, LOW + 7], mode: MODES.major, tonic: TONICS[0], keys: false, tremMs: 80 };
    const b = board(bo);
    b.setTremolo(true);
    const sp = h('input', { type: 'range', min: 50, max: 200, value: 80, 'aria-label': 'Viteza tremolo (ms între lovituri)' });
    const lab = h('span.num', '80 ms');
    const stage = h('div.stage', wrapBoard(b), b.hands, h('label.field', 'Viteza tremolo (ms între lovituri; mai mic = mai rapid)', sp), lab,
      h('p.muted.small', 'Ține apăsat pe un curs: ciocănelele lovesc rapid, pe rând, iar sunetul pare continuu.'));
    sp.addEventListener('input', () => { lab.textContent = sp.value + ' ms'; bo.tremMs = +sp.value; });
    el.append(stage);
  }
  function demoModes(el) {
    const wrap = h('div'); el.append(wrap);
    let b, mid = 'major';
    function draw() {
      wrap.replaceChildren();
      b = board({ range: [LOW, LOW + 7], mode: MODES[mid], keys: false });
      const sel = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
        Object.keys(MODES).map((k) => h('button.btn' + (k === mid ? '.on' : ''), { type: 'button', 'aria-pressed': k === mid, onclick() { mid = k; draw(); } }, MODES[k].label)),
        scaleBtn(b, 'Ascultă gama', LOW, LOW + 7, 120));
      wrap.append(h('div.stage', sel, wrapBoard(b), h('p.muted.small', 'Mută în minte „punțile”: se schimbă doar câteva trepte (Mi, La, Si). Săgeata ↓ marchează koron, aproximat aici ca ~un sfert de ton mai jos.')));
    }
    draw();
  }
  function demoIntervals(el) {
    const b = board({ range: [LOW, LOW + 7], mode: MODES.major, tonic: TONICS[0], keys: false });
    const pairs = [['Secundă (Do–Re)', 0, 1], ['Terță (Do–Mi)', 0, 2], ['Cvintă (Do–Sol)', 0, 4], ['Octavă (Do–Do)', 0, 7]];
    el.append(h('div.stage', wrapBoard(b), h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
      pairs.map((p) => h('button.btn', { type: 'button', onclick() { b.strike(LOW + p[1]); later(() => b.strike(LOW + p[2]), 600); } }, p[0]))),
      h('p.muted.small', 'Pe santur intervalele sunt distanțe între cursuri: terța sare peste un curs, cvinta peste trei.')));
  }
  function demoRhythm(el) {
    const pats = [
      { n: '4/4: sferturi', steps: 4, spb: 1, p: [1, 1, 1, 1] },
      { n: '4/4: optimi', steps: 8, spb: 2, p: [1, 1, 1, 1, 1, 1, 1, 1] },
      { n: '6/8', steps: 6, spb: 3, p: [1, 0, 0, 1, 0, 0], sub: [1, 1, 1, 1, 1, 1] },
    ];
    let cur = pats[1], b = board({ range: [LOW, LOW + 4], mode: MODES.major, tonic: TONICS[0], keys: false });
    const info = h('p.num', ''); const dots = h('div.santur-pat', '');
    const btns = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
    const mm = S.metronome({ bpm: 90, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, t) { const on = (cur.sub || cur.p)[step % cur.steps]; if (on) hitI(LOW + (step % cur.steps % cur.spb === 0 ? 0 : 4), { when: t, gain: step % cur.spb === 0 ? 0.45 : 0.28 }); },
      onStep(step) { b.flash(LOW + (step % cur.steps % cur.spb === 0 ? 0 : 4), 'hit'); },
      onStop() { go.textContent = 'Pornește'; } });
    pats.forEach((p) => btns.append(h('button.btn', { type: 'button', onclick() { mm.stop(); mm.steps = p.steps; mm.stepsPerBeat = p.spb; cur = p; set2(p); } }, p.n)));
    function set2(p) { info.textContent = 'Model: ' + p.n; dots.textContent = (p.sub || p.p).map((x, k) => (k % p.spb === 0 ? '| ' : '') + (x ? 'X' : '·')).join(' '); [...btns.children].forEach((x, k) => { x.classList.toggle('on', pats[k] === p); x.setAttribute('aria-pressed', pats[k] === p); }); }
    const go = h('button.btn.primary', { type: 'button', onclick() { mm.toggle(); if (mm.running) go.textContent = 'Oprește'; } }, 'Pornește');
    set2(cur); mm.steps = cur.steps; mm.stepsPerBeat = cur.spb;
    el.append(h('div.stage', wrapBoard(b), btns, h('div.row', { style: { gap: '10px', alignItems: 'center' } }, go, info), dots,
      h('p.muted.small', 'Tonica cade pe timpul tare, cvinta pe celelalte lovituri. În 6/8 numeri „1-2-3, 4-5-6” cu accent pe 1 și 4.')));
  }
  function demoSong(el, id) {
    const s = SONGS.find((x) => x.id === id), b = board({ range: [0, N - 1], mode: MODES[s.mode], keys: false });
    let k = 0, to = null; const out = h('p.num', 'Apasă „Ascultă”, apoi cântă tu.');
    const play = h('button.btn.primary', { type: 'button', onclick() { playSong(b, s, 100, null, () => (out.textContent = 'Gata. Acum cântă-o tu, lent.')); } }, 'Ascultă');
    el.append(h('div.stage', wrapBoard(b), h('div.row', { style: { gap: '8px' } }, play), out,
      h('p.muted.small', 'Scara: ' + MODES[s.mode].label + ', tonica ' + T().ro + '.')));
  }
  function demoGlide(el) {
    const b = board({ range: [0, N - 1], keys: false });
    el.append(h('div.stage', wrapBoard(b), h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
      scaleBtn(b, 'Glisando în sus', 0, N - 1, 16), scaleBtn(b, 'Glisando în jos', N - 1, 0, 16), scaleBtn(b, 'Notă de grație + notă', 3, 3, 1)),
      h('p.muted.small', 'Glisando = ciocănelul trece repede peste mai multe cursuri. Cu mouse-ul: ține apăsat și trage peste cursuri.')));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrument', title: 'Cum arată și cum sună santurul', level: 1, minutes: 6,
      html: '<p>Santurul este o cutie trapezoidală plată, peste care sunt întinse coarde metalice. Fiecare notă este de obicei un grup de <b>patru coarde</b> acordate la unison, sprijinite pe <b>punți</b> mobile din lemn. Cântărețul stă în fața instrumentului și lovește coardele cu <b>două ciocănele subțiri</b> (în persană „mezrab”).</p><p class="note small">Simplificare: în aplicație, un „curs” înseamnă un grup de coarde. Numărul exact de coarde și de punți diferă după tipul de santur — întreabă-l pe profesor ce model ai.</p><p>Încearcă mai jos: apasă pe oricare curs. Cursul cu bara aurie este tonica.</p>', demo: (el) => demoStrings(el) },
    { id: 'ciocanele', title: 'Ciocănelele și mâinile', level: 1, minutes: 6,
      html: '<p>Ținem câte un ciocănel în fiecare mână, între degetul mare și arătător, cu ceilalți degeți relaxați. Pumnul nu strânge: ciocănelul „sare” singur de pe coardă. Lovim aproape de punte pentru un sunet mai luminos, mai departe de ea pentru unul mai rotund.</p><ul><li>Pornești din încheietura mâinii, nu din umăr.</li><li>Ciocănelul revine imediat în sus după lovitură, ca să nu înăbușe coarda.</li></ul><p>Indicatorii S și D arată care mână lovește: la început alternează mereu.</p>', demo: (el) => demoStrings(el, { range: [LOW, LOW + 4] }) },
    { id: 'gama', title: 'Prima gamă: Do major', level: 1, minutes: 7,
      html: '<p>Cântă gama <b>Do Re Mi Fa Sol La Si Do</b> urcând, apoi coborând, cu mâinile alternate (stânga, dreapta, stânga…). Ascultă mai întâi gama, apoi cântă tu pe sub ea.</p><p>Notă: pe un santur real, ordinea grupurilor pe punți e mai complicată (două registre). Aici avem o aranjare simplă, de la grav la acut.</p>', demo: demoScale },
    { id: 'alternare', title: 'Alternarea strictă și tempo egal', level: 1, minutes: 8,
      html: '<p>Fundamentul tehnicii: <b>stânga-dreapta-stânga-dreapta</b>, fără excepții, chiar când melodia sare. Numărăm optimi egale. Începe încet (60 BPM) și crește doar când e curat.</p><p>Greșeala frecventă: două lovituri la rând cu aceeași mână când melodia se repetă. Rezistă tentației.</p>', demo: demoAlternate },
    { id: 'tremolo', title: 'Tremolo: sunetul susținut', level: 2, minutes: 8,
      html: '<p>Coardele lovite se sting repede, de aceea santurul susține notele lungi cu <b>tremolo</b>: lovituri foarte rapide, pe rând, pe același curs. Mâinile se mișcă mic, relaxat, din încheietură.</p><ol><li>Începe lent: opt lovituri egale.</li><li>Crește viteza treptat, fără să te încordezi.</li><li>Ține tremolo-ul egal ca volum, fără „pulsuri”.</li></ol>', demo: demoTremolo },
    { id: 'punti', title: 'Punți mobile și scări (simplificat)', level: 2, minutes: 8,
      html: '<p>Punțile sunt mobile: mutându-le, se schimbă înălțimea notei. De aceea santurul poate cânta în moduri diferite (în muzica persană, <i>dastgah</i>-uri). Acordajul se face cu o cheie, coardă cu coardă; e o treabă pe care o înveți cu profesorul.</p><p class="note small">Foarte simplificat: aici alegi doar între major, minor natural și o aproximare a modului „Șur”. În muzica persană tradițională apar intervale microtonale (koron ≈ un sfert de ton mai jos); aproximarea de aici nu înlocuiește urechea formată pe repertoriu.</p>', demo: demoModes },
    { id: 'intervale', title: 'Intervale și sărituri între cursuri', level: 2, minutes: 7,
      html: '<p>Secundă, terță, cvintă, octavă: ascultă-le și simte distanța cu mâna. Un instrument cu atâtea coarde cere ochi „liniștiți”: nu te uita la ciocănele, învață distanțele ca pe un hartă.</p>', demo: demoIntervals },
    { id: 'ritm', title: 'Ritm: 4/4 și 6/8', level: 2, minutes: 9,
      html: '<p>Muzica pentru santur folosește ritmuri precum <b>6/8</b> (două grupuri de trei) alături de 4/4. Numără cu voce tare, apoi cântă tonica pe timpul tare și cvinta pe celelalte lovituri.</p>', demo: demoRhythm },
    { id: 'glisando', title: 'Glisando și note de grație', level: 3, minutes: 8,
      html: '<p>Ornamentele dau culoare melodiei: un <b>glisando</b> (ciocănelul glisează peste mai multe grupuri) sau o <b>notă de grație</b> scurtă înaintea notei principale. Ține-le discrete și la timp.</p>', demo: demoGlide },
    { id: 'oda', title: 'Prima melodie: Oda bucuriei', level: 1, minutes: 10,
      html: '<p>Melodia lui Beethoven (domeniu public) se cântă în Do major cu pași mici. Mai întâi o auzi, apoi o cânți încet, alternând mâinile. Folosește tabul „Piese” pentru modul ghidat.</p>', demo: (el) => demoSong(el, 'oda') },
    { id: 'sur', title: 'Motiv original în Șur', level: 3, minutes: 9,
      html: '<p>Un motiv scurt, compus pentru această lecție (nu o melodie tradițională!), care folosește treapta a doua coborâtă (koron aproximativ). Urmărește cum melodia coboară sub tonică, pe treapta a șaptea (de exemplu Do, când tonica este Re).</p>', demo: (el) => demoSong(el, 'orig') },
  ];

  /* ---------- tab Cântă ---------- */
  function tabPlay(el) {
    const wrap = h('div'); el.append(wrap);
    function draw() {
      wrap.replaceChildren();
      const b = board({});
      const names = h('button.btn.on', { type: 'button', 'aria-pressed': 'true', onclick() { const on = names.getAttribute('aria-pressed') !== 'true'; names.setAttribute('aria-pressed', on); names.classList.toggle('on', on); [...b.el.querySelectorAll('b')].forEach((x) => (x.style.visibility = on ? '' : 'hidden')); } }, 'Nume note');
      wrap.append(h('div.stage',
        h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'end' } }, pickers(draw), tremToggle(b), names),
        wrapBoard(b), b.hands,
        h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, scaleBtn(b, 'Gama în sus', LOW, LOW + 7, 140), scaleBtn(b, 'Glisando în sus', 0, N - 1, 16), scaleBtn(b, 'Glisando în jos', N - 1, 0, 16)),
        h('p.muted.small', 'Taste: z x c v b n m a s d f g h j k (de la grav la acut). Pe telefon: atinge cursurile; trage cu degetul pentru a derula. Instrument simplificat: 15 cursuri pe o scară aleasă.')));
    }
    draw();
  }

  /* ---------- tab Antrenament ---------- */
  function tabTrain(el) {
    const wrap = h('div'); el.append(wrap);
    const best = () => S.store.get('santur.best', { ear: 0, rhy: 0 });
    function draw() {
      wrap.replaceChildren();
      const b = board({ keys: false, names: false });
      let target = -1, score = 0, tries = 0, lock = false;
      const out = h('p.num', 'Apasă „Notă nouă” și găsește cursul auzit.');
      const sc = h('span.num', 'Scor: 0 / 0 · record ' + best().ear);
      function next() { target = 4 + Math.floor(Math.random() * 8); lock = false; hitI(target); out.textContent = 'Care curs a sunat? Apasă-l.'; }
      b.el.addEventListener('pointerdown', (e) => {
        const c = e.target.closest('.santur-c'); if (!c || target < 0 || lock) return;
        const i = +c.dataset.i; if (i === target) { lock = true; score++; tries++; b.flash(i, 'ok'); out.textContent = 'Corect: ' + label(i) + '.'; const bb = best(); if (score > bb.ear) { bb.ear = score; S.store.set('santur.best', bb); } later(next, 900); }
        else { tries++; b.flash(i, 'no'); out.textContent = 'Nu e ' + label(i) + ', mai ascultă.'; later(() => hitI(target), 500); }
        sc.textContent = 'Scor: ' + score + ' / ' + tries + ' · record ' + best().ear;
      });
      const rep = h('button.btn', { type: 'button', onclick() { if (target >= 0) hitI(target); } }, 'Repetă');
      const nw = h('button.btn.primary', { type: 'button', onclick: next }, 'Notă nouă');
      const ear = h('div.stage', h('div.eyebrow', 'Joc 1 — Recunoaște nota'), h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'end' } }, pickers(draw)), wrapBoard(b), h('div.row', { style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, nw, rep, sc), out);
      wrap.append(ear, rhythmGame());
    }
    function rhythmGame() {
      const PATS = ['X·X·X·X·', 'XX·XX·X·', 'X··X··X·', 'XXXX····', 'X·XXX·XX', '·X·X·X·X'];
      let ans = -1, score = 0, tries = 0;
      const out = h('p.num', 'Ascultă modelul și alege-l.'), sc = h('span.num', 'Scor: 0 / 0 · record ' + best().rhy);
      const opts = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
      function play(p) { const t0 = A.now() + 0.05; [...PATS[p]].forEach((c, k) => { if (c === 'X') hitI(k % 2 ? 6 : 4, { when: t0 + k * 0.28, gain: 0.38 }); }); }
      function round() {
        const set = PATS.map((_, k) => k).sort(() => Math.random() - 0.5).slice(0, 3); ans = rnd(set); opts.replaceChildren();
        set.forEach((k) => opts.append(h('button.btn.santur-opt', { type: 'button', onclick() {
          tries++; if (k === ans) { score++; out.textContent = 'Corect!'; const bb = best(); if (score > bb.rhy) { bb.rhy = score; S.store.set('santur.best', bb); } later(() => { round(); play(ans); }, 800); }
          else out.textContent = 'Nu e acesta. Ascultă din nou.';
          sc.textContent = 'Scor: ' + score + ' / ' + tries + ' · record ' + best().rhy;
        } }, h('span.santur-pat', PATS[k].replace(/·/g, '–')))));
        out.textContent = 'Ascultă și alege modelul (X = lovitură, – = pauză).';
      }
      round();
      return h('div.stage', { style: { marginTop: '14px' } }, h('div.eyebrow', 'Joc 2 — Recunoaște ritmul (8 optimi)'), opts,
        h('div.row', { style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, h('button.btn.primary', { type: 'button', onclick() { play(ans); } }, 'Ascultă modelul'), sc), out);
    }
    draw();
  }

  /* ---------- tab Ritm (secvențiator) ---------- */
  function tabSeq(el) {
    const steps = 8, vals = S.store.get('santur.seq', [0, 4, 4, 2, 0, 4, 4, 2]).slice(0, steps);
    const CH = [{ v: -1, t: '–' }, { v: 0, t: 'Do' }, { v: 2, t: 'Mi' }, { v: 4, t: 'Sol' }, { v: 7, t: 'Do↑' }];
    const nameOf = (d) => (d == null || d < 0 && d !== -1 ? '–' : d === -1 ? '–' : nameM(midiAt(d + LOW, MODES.major, TONICS[0])));
    const btns = vals.map((v, k) => h('button.btn.santur-step', { type: 'button', 'aria-label': 'Pasul ' + (k + 1), onclick() {
      const ds = [-1, 0, 2, 4, 7], j = (ds.indexOf(vals[k]) + 1) % ds.length; vals[k] = ds[j]; S.store.set('santur.seq', vals); paint(); } }));
    function paint() { btns.forEach((b, k) => { b.textContent = vals[k] < 0 ? '–' : nameM(midiAt(vals[k] + LOW, MODES.major, TONICS[0])); b.classList.toggle('on', vals[k] >= 0); }); }
    paint();
    const m = S.metronome({ bpm: 90, steps, stepsPerBeat: 2, click: false,
      onSchedule(step, t) { if (vals[step] >= 0) hitI(vals[step] + LOW, { when: t, gain: 0.4 }, MODES.major, TONICS[0]); },
      onStep(step) { btns.forEach((b, k) => b.classList.toggle('cur', k === step)); },
      onStop() { go.textContent = 'Pornește'; btns.forEach((b) => b.classList.remove('cur')); } });
    const go = h('button.btn.primary', { type: 'button', onclick() { m.toggle(); if (m.running) go.textContent = 'Oprește'; } }, 'Pornește');
    const bpm = h('input', { type: 'range', min: 50, max: 160, value: 90, 'aria-label': 'Tempo', oninput() { m.bpm = +bpm.value; lab.textContent = bpm.value + ' BPM'; } }), lab = h('span.num', '90 BPM');
    el.append(h('div.stage', h('div.eyebrow', 'Secvențiator de ritm în Do major'),
      h('p.muted.small', 'Atinge un pas ca să alegi nota (– = pauză, Do, Mi, Sol, Do↑). Pune-ți mâinile pe un ritm S-D-S-D și cântă împreună cu secvența.'),
      h('div.row', { style: { gap: '6px', flexWrap: 'wrap' } }, btns),
      h('div.row', { style: { gap: '10px', alignItems: 'center', flexWrap: 'wrap' } }, go, bpm, lab)));
  }

  /* ---------- tab Piese ---------- */
  function tabSongs(el) {
    const wrap = h('div'); el.append(wrap);
    let sid = SONGS[0].id, bpm = 80;
    function draw() {
      wrap.replaceChildren();
      const s = SONGS.find((x) => x.id === sid), mode = MODES[s.mode], notes = SONG_I(s);
      const b = board({ keys: false, mode });
      let k = 0, guided = false;
      const out = h('p.num', ''), prog = h('span.num', '');
      function show() { b.mark(guided && k < notes.length ? notes[k] : null); prog.textContent = guided ? 'Nota ' + Math.min(k + 1, notes.length) + ' / ' + notes.length : ''; }
      b.el.addEventListener('pointerdown', (e) => {
        const c = e.target.closest('.santur-c'); if (!guided || !c) return; const i = +c.dataset.i;
        if (i === notes[k]) { k++; if (k >= notes.length) { guided = false; out.textContent = 'Bravo, ai terminat piesa!'; } else out.textContent = 'Corect. Urmează ' + label(notes[k], mode) + '.'; }
        else { b.flash(i, 'no'); out.textContent = 'Căutai ' + label(notes[k], mode) + '.'; }
        show();
      });
      const sel = h('select.input', { 'aria-label': 'Piesă', onchange() { sid = sel.value; draw(); } }, SONGS.map((x) => h('option', { value: x.id, selected: x.id === sid }, x.title)));
      const bp = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', oninput() { bpm = +bp.value; bl.textContent = bpm + ' BPM'; } }), bl = h('span.num', bpm + ' BPM');
      wrap.append(h('div.stage', h('label.field', 'Piesă', sel),
        h('p.muted.small', 'Scara: ' + mode.label + ', tonica ' + T().ro + ' · nivel: ' + s.level + (s.id === 'orig' ? ' · motiv original, nu melodie tradițională' : '')),
        wrapBoard(b),
        h('div.row', { style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
          h('button.btn', { type: 'button', onclick() { playSong(b, s, bpm); } }, 'Ascultă'),
          h('button.btn.primary', { type: 'button', onclick() { k = 0; guided = true; out.textContent = 'Începe cu ' + label(notes[0], mode) + '.'; show(); } }, 'Cântă ghidat'), bp, bl, prog), out));
    }
    draw();
  }

  /* ---------- tab Referințe ---------- */
  function tabRef(el) {
    el.append(h('div.card.prose',
      h('h3', 'Părțile santurului'),
      h('ul', h('li', h('b', 'Caseta (rezonatorul): '), 'cutia trapezoidală de lemn.'), h('li', h('b', 'Coardele: '), 'metalice, de obicei în grupuri de patru pe notă.'), h('li', h('b', 'Punțile: '), 'mobile, ridică coardele deasupra lemnului și fixează înălțimea.'), h('li', h('b', 'Cheile de acordaj: '), 'cuiele din lateral, răsucite cu o cheie specială.'), h('li', h('b', 'Ciocănelele (mezrab): '), 'două bețe subțiri, adesea cu vârf lat sau acoperit.')),
      h('h3', 'Scările din aplicație'),
      h('ul', Object.keys(MODES).map((k) => h('li', h('b', MODES[k].label + ': '), MODES[k].iv.join(', ') + ' semitonuri de la tonică'))),
      h('p.note.small', 'Koron (↓) este notat aici cu 1,5 semitonuri deasupra tonicii: o aproximare. Notația persană reală folosește semne dedicate; verifică cu un profesor.'),
      h('h3', 'Tonici disponibile'),
      h('div.scroll-x', h('table', h('thead', h('tr', h('th', 'Tonica'), h('th', 'Cursul tonică'), h('th', 'Octava'))),
        h('tbody', TONICS.map((t) => h('tr', h('td', t.ro + ' (' + t.en + ')'), h('td', nameM(t.m)), h('td', nameM(t.m + 12))))))),
      h('h3', 'Taste de la tastatură'),
      h('p', 'z x c v b n m a s d f g h j k, de la cursul cel mai grav la cel mai acut (15 cursuri). Începe cu mâinile S-D alternate, chiar dacă folosești tastatura.'),
      h('p.muted.small', 'Dacă vrei un acordaj exact al unui santur real (număr de coarde, ordinea pe punți), cere-l profesorului: aici nu este verificat.')));
  }

  S.register({
    id: 'santur', name: 'Santur', family: 'Coarde',
    tagline: 'Țambalul persan: coarde lovite cu două ciocănele, tremolo și ritm.',
    intro: 'Santurul se cântă cu două ciocănele subțiri, alternând mâinile. Aici lucrezi o variantă simplificată, cu 15 cursuri pe o scară la alegere, tremolo, ritm și melodii ușoare.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'ritm', label: 'Ritm', render: tabSeq },
      { id: 'piese', label: 'Piese', render: tabSongs },
      { id: 'referinte', label: 'Referințe', render: tabRef },
    ],
  });
})();
