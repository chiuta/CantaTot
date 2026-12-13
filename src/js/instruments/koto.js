/* SPDX-License-Identifier: Apache-2.0 */
/* Koto (citeră japoneză cu 13 coarde) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ---------- teorie: tonică, hirajoshi, pentatonică majoră ---------- */
  // Tonici cu ortografie curată în bemoli/naturale (hirajoshi: 2-1-4-1-4 semitonuri).
  const TONICS = [
    { id: 'do', pc: 0, base: 48, ro: 'Do', en: 'C' },
    { id: 're', pc: 2, base: 50, ro: 'Re', en: 'D' },
    { id: 'fa', pc: 5, base: 53, ro: 'Fa', en: 'F' },
    { id: 'sol', pc: 7, base: 55, ro: 'Sol', en: 'G' },
    { id: 'la', pc: 9, base: 57, ro: 'La', en: 'A' },
    { id: 'sib', pc: 10, base: 46, ro: 'Si♭', en: 'B♭' },
  ];
  const HIRA = [2, 1, 4, 1, 4], MAJP = [2, 2, 3, 2, 3];
  const RO_FL = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN_FL = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const N = 13;
  function offsets(steps) { const o = [0]; for (let i = 1; i < N; i++) o.push(o[i - 1] + steps[(i - 1) % 5]); return o; }
  const OFF = offsets(HIRA);        // [0,2,3,7,8,12,14,15,19,20,24,26,27]
  const OFF_MAJ = offsets(MAJP);
  let tonicIdx = Math.max(0, Math.min(TONICS.length - 1, S.store.get('koto.tonic', 1)));
  const T = () => TONICS[tonicIdx];
  const midiOf = (i, off) => T().base + (off || OFF)[i];
  const freqOf = (i, cents, off) => 440 * Math.pow(2, (midiOf(i, off) - 69 + (cents || 0) / 100) / 12);
  const roName = (m) => RO_FL[((m % 12) + 12) % 12];
  const enName = (m) => EN_FL[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
  const full = (i) => roName(midiOf(i)) + ' (' + enName(midiOf(i)) + ')';
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const ri = (n) => Math.floor(Math.random() * n);

  /* ---------- sunet ---------- */
  const live = new Set(), timers = new Set(), intervals = new Set();
  function cleanup() {
    timers.forEach(clearTimeout); timers.clear();
    intervals.forEach(clearInterval); intervals.clear();
    live.forEach((v) => { try { v.stop(); } catch (e) {} }); live.clear();
  }
  function arm() { S.onLeave(cleanup); }
  function later(fn, ms) { arm(); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }

  function pluckAt(i, o) {
    o = o || {};
    const f = freqOf(i, o.cents), g = o.gain == null ? 0.5 : o.gain, when = o.when || 0;
    A.pluck(f, { when, dur: 3.4, gain: g, bright: 0.5 });
    A.pluck(f * 2, { when: when + 0.012, dur: 1.6, gain: g * 0.1, bright: 0.3 });   // rezonanță ușoară
    A.noise({ when, dur: 0.02, gain: 0.03 * g * 2, filter: 'bandpass', freq: 2800, q: 1 });    // unghia (tsume)
  }
  // coardă împinsă (oshide): voce cu înălțime variabilă
  function oshideVoice(i, o) {
    o = o || {};
    arm();
    const v = A.tone(freqOf(i, 0), { partials: [1, 0.55, 0.32, 0.2, 0.12, 0.07, 0.04], attack: 0.004, sustain: 0.04, decay: 2.4, dur: null, release: 0.35, cutoff: 4200, gain: o.gain == null ? 0.3 : o.gain });
    live.add(v);
    let to = later(() => v.stop(), 4200);
    return {
      setCents(c) { v.setFreq(freqOf(i, c), 0.025); },
      stop() { v.stop(); live.delete(v); clearTimeout(to); },
    };
  }
  function oshidePlay(i, cents, hold) {
    const v = oshideVoice(i);
    later(() => v.setCents(cents), 160);
    later(() => v.stop(), 160 + (hold || 1500));
  }
  // secvență de note [{i, b (bătăi), c (cenți oshide)}] la bpm; cb(i, k) la fiecare notă
  function playSeq(seq, bpm, cb, done) {
    let t = 0;
    seq.forEach((n, k) => {
      later(() => {
        if (n.rest) return;
        if (n.c) { const v = oshideVoice(n.i); later(() => v.setCents(n.c), 120); later(() => v.stop(), (n.b * 60000) / bpm); }
        else pluckAt(n.i, { gain: 0.5 });
        if (cb) cb(n.i, k);
      }, t);
      t += (n.b * 60000) / bpm;
    });
    if (done) later(done, t + 200);
    return t;
  }

  /* ---------- stil ---------- */
  function css() {
    if (document.getElementById('koto-style')) return;
    const st = document.createElement('style'); st.id = 'koto-style';
    st.textContent = `
.koto-board{position:relative;border:1px solid var(--stage-line);border-radius:10px;background:linear-gradient(#1b2a26,#14201e);touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;overflow:hidden}
.koto-row{display:flex;align-items:center;height:40px;position:relative}
.koto-board.compact .koto-row{height:27px}
.koto-lab{width:78px;flex:none;padding-left:8px;font-size:.78rem;color:#9db0aa;display:flex;gap:6px;align-items:baseline;white-space:nowrap}
.koto-lab b{color:#e0a443;font-variant-numeric:tabular-nums;min-width:1.4em}
.koto-board.compact .koto-lab{width:44px;font-size:.7rem}
.koto-board.compact .koto-lab span{display:none}
.koto-board.hidenotes .koto-lab span{visibility:hidden}
.koto-line{position:absolute;left:78px;right:10px;top:50%;border-radius:2px;background:linear-gradient(#e9efe9,#a9bab3);opacity:.85;transition:transform .08s}
.koto-board.compact .koto-line{left:44px}
.koto-bridge{position:absolute;top:50%;width:11px;height:22px;margin:-11px 0 0 -5px;border-radius:3px;background:#e0a443;box-shadow:0 1px 3px #0008;pointer-events:none}
.koto-board.compact .koto-bridge{height:16px;margin-top:-8px}
.koto-row.hit .koto-line{background:#e0a443;transform:scaleY(1.7)}
.koto-row.target .koto-line{background:#5fc391}
.koto-row.target .koto-lab b{color:#5fc391}
.koto-row.wrong .koto-line{background:#ef7d70}
.koto-tag{position:absolute;top:2px;right:12px;font-size:.78rem;color:#e0a443;background:#14201ecc;padding:1px 6px;border-radius:6px;pointer-events:none;font-variant-numeric:tabular-nums}
.koto-mode{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.koto-mode .btn{min-height:40px}
.koto-read{font-variant-numeric:tabular-nums;font-weight:700}
.koto-seq{display:flex;flex-wrap:wrap;gap:6px}
.koto-seq span{min-width:34px;text-align:center;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);font-variant-numeric:tabular-nums}
.koto-seq span.on{background:var(--brass);color:#14201e;border-color:var(--brass)}
.koto-seq small{display:block;font-size:.65rem;opacity:.7}
.koto-scale{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.koto-scale span{padding:4px 9px;border-radius:8px;background:var(--surface);border:1px solid var(--line);font-variant-numeric:tabular-nums}
.koto-scale i{font-style:normal;color:var(--muted);font-size:.8rem}
.koto-tab{width:100%;border-collapse:collapse;font-size:.9rem}
.koto-tab th,.koto-tab td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;font-variant-numeric:tabular-nums}
.koto-tab button{min-height:36px}
.koto-pad{height:56px;border:1px solid var(--stage-line);border-radius:10px;background:#1b2a26;position:relative;touch-action:none;cursor:ew-resize;user-select:none;-webkit-user-select:none;overflow:hidden}
.koto-pad .koto-line{left:12px;right:12px}
.koto-pad .koto-fill{position:absolute;left:12px;top:0;bottom:0;background:#e0a44333;pointer-events:none}
.koto-pad .koto-mark{position:absolute;top:0;bottom:0;width:2px;background:#9db0aa;pointer-events:none}
.koto-pad .koto-mark em{position:absolute;top:2px;left:4px;font-style:normal;font-size:.7rem;color:#9db0aa}
.koto-score{display:flex;gap:16px;flex-wrap:wrap}
`;
    document.head.append(st);
  }

  /* ---------- tablă cu 13 coarde ---------- */
  // opts: compact, hideNotes, mode() -> 'pluck'|'oshide'|'tremolo', onPlay(i), snap()
  function Board(opts) {
    opts = opts || {};
    const rows = [], board = h('div.koto-board' + (opts.compact ? '.compact' : '') + (opts.hideNotes ? '.hidenotes' : ''), { role: 'group', 'aria-label': 'Cele 13 coarde ale koto-ului' });
    const tag = h('div.koto-tag'); tag.style.display = 'none';
    for (let i = 0; i < N; i++) {
      const lab = h('div.koto-lab', h('b', String(i + 1)), h('span'));
      const line = h('div.koto-line'); line.style.height = (3.2 - i * 0.15).toFixed(1) + 'px';
      const br = h('div.koto-bridge'); br.style.left = (58 + i * 2.3) + '%';
      const row = h('div.koto-row', lab, line, br);
      rows.push({ row, lab: lab.querySelector('span'), line });
      board.append(row);
    }
    board.append(tag);
    function relabel() { rows.forEach((r, i) => (r.lab.textContent = roName(midiOf(i)))); }
    relabel();
    const idxAt = (y) => { const r = board.getBoundingClientRect(); return Math.max(0, Math.min(N - 1, Math.floor(((y - r.top) / r.height) * N))); };
    function flash(i, cls, ms) { const r = rows[i].row; r.classList.add(cls || 'hit'); later(() => r.classList.remove(cls || 'hit'), ms || 200); }
    let cur = null;
    const stopCur = () => {
      if (!cur) return;
      if (cur.iv) { clearInterval(cur.iv); intervals.delete(cur.iv); }
      if (cur.voice) cur.voice.stop();
      tag.style.display = 'none'; cur = null;
    };
    board.addEventListener('pointerdown', (e) => {
      e.preventDefault(); stopCur();
      try { board.setPointerCapture(e.pointerId); } catch (x) {}
      arm();
      const i = idxAt(e.clientY), mode = e.shiftKey ? 'oshide' : (opts.mode ? opts.mode() : 'pluck');
      cur = { i, mode, x0: e.clientX, cents: 0 };
      if (opts.onPlay) opts.onPlay(i);
      if (mode === 'oshide') cur.voice = oshideVoice(i);
      else {
        pluckAt(i); flash(i);
        if (mode === 'tremolo') {
          cur.iv = setInterval(() => { pluckAt(cur.i, { gain: 0.34 }); flash(cur.i, 'hit', 60); }, 85);
          intervals.add(cur.iv);
        }
      }
    });
    board.addEventListener('pointermove', (e) => {
      if (!cur) return;
      if (cur.mode === 'oshide') {
        let c = Math.max(0, Math.min(200, ((e.clientX - cur.x0) * 200) / 150));
        if (!opts.snap || opts.snap()) { if (Math.abs(c - 100) < 14) c = 100; else if (c > 186) c = 200; else if (c < 14) c = 0; }
        cur.cents = c; cur.voice.setCents(c);
        tag.textContent = 'oshide +' + Math.round(c) + ' cenți'; tag.style.display = '';
        rows[cur.i].line.style.transform = 'scaleY(' + (1.4 + c / 200) + ')';
        return;
      }
      const j = idxAt(e.clientY);
      if (j !== cur.i) {                            // alunecare peste coarde
        const dir = j > cur.i ? 1 : -1;
        for (let k = cur.i + dir; dir > 0 ? k <= j : k >= j; k += dir) { pluckAt(k, { gain: 0.38 }); flash(k); if (opts.onPlay) opts.onPlay(k); }
        cur.i = j;
      }
    });
    const up = () => { if (cur && cur.mode === 'oshide') rows[cur.i].line.style.transform = ''; if (cur && cur.mode === 'oshide' && opts.onRelease) opts.onRelease(cur.i, cur.cents); stopCur(); };
    board.addEventListener('pointerup', up); board.addEventListener('pointercancel', up);
    S.onLeave(stopCur);
    return {
      el: board, relabel, flash,
      mark(i, cls) { rows.forEach((r) => r.row.classList.remove('target', 'wrong')); if (i != null) rows[i].row.classList.add(cls || 'target'); },
      clear() { rows.forEach((r) => r.row.classList.remove('target', 'wrong', 'hit')); },
    };
  }

  /* ---------- mici utilitare UI ---------- */
  function tonicPicker(onChange) {
    const box = h('div.row', { style: { gap: '6px', flexWrap: 'wrap', alignItems: 'center' } });
    const draw = () => {
      box.replaceChildren(h('span.muted.small', 'Tonica:'), ...TONICS.map((t, k) => h('button.btn' + (k === tonicIdx ? '.on' : ''), { type: 'button', 'aria-pressed': k === tonicIdx, style: { minHeight: '40px' }, onclick: () => { tonicIdx = k; S.store.set('koto.tonic', k); draw(); onChange && onChange(); } }, t.ro)));
    };
    draw(); return box;
  }
  function scaleStrip(steps, off, labelFn) {
    const els = [];
    for (let k = 0; k < 6; k++) {
      els.push(h('span', labelFn(k)));
      if (k < 5) els.push(h('i', '+' + steps[k]));
    }
    return h('div.koto-scale', els);
  }
  function playScale(off, from, cnt, cb, bpm) {
    const seq = []; for (let k = 0; k < cnt; k++) seq.push({ i: from + k, b: 1 });
    return playSeq(seq, bpm || 150, cb);
  }
  function scaleNotes5(off, base) { const n = []; for (let k = 0; k < 6; k++) n.push(base + off[k]); return n; }   // 5 note + octava
  function playScaleMidis(offs5, base, bpm, desc) {
    arm();
    const ms = offs5.map((o) => base + o); if (desc) ms.push(...ms.slice(0, -1).reverse());
    ms.forEach((m, k) => later(() => { const f = 440 * Math.pow(2, (m - 69) / 12); A.pluck(f, { dur: 3, gain: 0.5, bright: 0.5 }); }, k * (60000 / (bpm || 130))));
    return ms.length * (60000 / (bpm || 130));
  }

  /* ---------- widget: reglarea unei punți ---------- */
  function bridgeWidget(el) {
    css();
    let si = 5, cents = 0, voice = null;
    const read = h('span.koto-read', '0 cenți');
    const slider = h('input', { type: 'range', min: -60, max: 60, step: 1, value: 0, 'aria-label': 'Poziția punții (cenți față de înălțimea corectă)', style: { width: '100%' } });
    const sel = h('select.input', { 'aria-label': 'Coarda', onchange: () => { si = +sel.value; stop(); } }, ...Array.from({ length: N }, (_, i) => h('option', { value: i, selected: i === 5 }, 'Coarda ' + (i + 1) + ' – ' + full(i))));
    const verdict = h('div.small');
    function stop() { if (voice) { voice.stop(); voice = null; } }
    function upd() {
      cents = +slider.value; read.textContent = (cents > 0 ? '+' : '') + cents + ' cenți';
      const ok = Math.abs(cents) <= 4;
      verdict.textContent = ok ? 'Acordată: puntea e la locul ei.' : cents > 0 ? 'Prea sus (ascuțit): mută puntea ușor spre capătul pe care l-ai împins.' : 'Prea jos (grav): mută puntea în sens invers.';
      verdict.className = 'small ' + (ok ? 'good' : 'muted');
      if (voice) voice.setCents(cents);
    }
    slider.addEventListener('input', upd);
    const play = () => { stop(); voice = oshideVoice(si); voice.setCents(cents); later(() => { if (voice) { voice.stop(); voice = null; } }, 3800); };
    const ref = () => pluckAt(si);
    // porniți cu abatere aleatoare
    const shuffle = () => { slider.value = (ri(2) ? 1 : -1) * (15 + ri(40)); upd(); };
    shuffle();
    el.append(h('div.stage', { style: { gap: '10px' } },
      h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, sel, h('button.btn.primary', { type: 'button', onclick: play }, 'Ascultă coarda ta'), h('button.btn', { type: 'button', onclick: ref }, 'Ascultă nota corectă'), h('button.btn', { type: 'button', onclick: () => { stop(); shuffle(); } }, 'Dereglează')),
      h('label.field', 'Mută puntea (înălțimea se schimbă)', slider), read, verdict,
      h('p.muted.small', 'Regula: aduci coarda la înălțimea notei de referință mutând puntea până când bătăile dintre cele două sunete dispar. Aici, cursorul simulează mutarea punții.')));
  }

  /* ---------- tab: Cântă ---------- */
  let playMode = 'pluck';
  function renderPlay(el) {
    css();
    const modes = [['pluck', 'Ciupește / alunecă'], ['oshide', 'Oshide (împinge)'], ['tremolo', 'Tremolo']];
    const bar = h('div.koto-mode');
    let snap = true;
    const info = h('p.muted.small');
    const texts = {
      pluck: 'Atinge o coardă ca s-o ciupești. Trage degetul peste mai multe coarde (în sus sau în jos) pentru un glissando: alunecare peste coarde.',
      oshide: 'Apasă o coardă și trage orizontal spre dreapta: înălțimea crește până la +200 cenți (un ton întreg). 100 cenți = un semiton. Poți ține Shift ca să folosești oshide din orice mod.',
      tremolo: 'Ține apăsat pe o coardă: se repetă rapid ciupirea (tremolo). Poți muta degetul pe alte coarde.',
    };
    const board = Board({ mode: () => playMode, snap: () => snap });
    const draw = () => {
      bar.replaceChildren(...modes.map(([id, l]) => h('button.btn' + (id === playMode ? '.on' : ''), { type: 'button', 'aria-pressed': id === playMode, onclick: () => { playMode = id; draw(); } }, l)),
        h('label.row', { style: { gap: '6px', alignItems: 'center', fontSize: '.85rem' } }, h('input', { type: 'checkbox', checked: snap, onchange: (e) => { snap = e.target.checked; } }), 'oshide: lipire la semiton/ton'));
      info.textContent = texts[playMode];
    };
    draw();
    const keys = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'KeyA', 'KeyS', 'KeyD'];
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = keys.indexOf(e.code); if (i < 0) return;
      const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      if (e.shiftKey) oshidePlay(i, 100, 1400); else pluckAt(i);
      board.flash(i);
    };
    window.addEventListener('keydown', onKey); S.onLeave(() => window.removeEventListener('keydown', onKey));
    const stage = h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', alignItems: 'center' } },
        h('div', h('div.eyebrow', 'Koto – 13 coarde, hirajoshi'), h('div.muted.small', 'Coarda 1 (sus) = cea mai îndepărtată și cea mai gravă; coarda 13 (jos) = cea mai apropiată.')),
        tonicPicker(() => { board.relabel(); })),
      bar, board.el, info,
      h('p.muted.small', 'Tastatură: Q W E R T Y U I O P A S D = coardele 1–13; Shift + tastă = oshide de un semiton.'));
    el.append(stage);
  }

  /* ---------- tab: Acordaj ---------- */
  function renderTuning(el) {
    css();
    let scaleKind = 'hira';
    const out = h('div.col', { style: { gap: '12px' } });
    const draw = () => {
      const steps = scaleKind === 'hira' ? HIRA : MAJP, off = scaleKind === 'hira' ? OFF : OFF_MAJ;
      const t = T();
      const five = [0, 1, 2, 3, 4].map((k) => steps.slice(0, k).reduce((a, b) => a + b, 0));
      out.replaceChildren(
        h('div.card', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
          h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
            h('button.btn' + (scaleKind === 'hira' ? '.on' : ''), { type: 'button', 'aria-pressed': scaleKind === 'hira', onclick: () => { scaleKind = 'hira'; draw(); } }, 'Hirajoshi (2-1-4-1-4)'),
            h('button.btn' + (scaleKind === 'maj' ? '.on' : ''), { type: 'button', 'aria-pressed': scaleKind === 'maj', onclick: () => { scaleKind = 'maj'; draw(); } }, 'Pentatonică majoră (2-2-3-2-3), comparație')),
          h('p.small', 'Scara pe ', h('b', t.ro + ' (' + t.en + ')'), ': ' + steps.join(' – ') + ' semitonuri (suma = 12, o octavă).'),
          scaleStrip(steps, five, (k) => roName(t.base + five[k % 5] + (k === 5 ? 12 : 0))),
          h('div.row', { style: { gap: '8px' } }, h('button.btn.primary', { type: 'button', onclick: () => { cleanup(); playScaleMidis(five.concat([12]), 60 - 60 + t.base + 12, 130, true); } }, 'Ascultă scara (sus și jos)'),
            h('button.btn', { type: 'button', onclick: () => { cleanup(); const tot = 13; for (let k = 0; k < tot; k++) later(() => pluckAt2(k, off), k * 330); } }, 'Ascultă cele 13 coarde'))),
        h('div.card.scroll-x', h('table.koto-tab', h('thead', h('tr', ['Coarda', 'Notă', 'Semitonuri de la tonică', 'Frecvență', ''].map((x) => h('th', x)))),
          h('tbody', Array.from({ length: N }, (_, i) => {
            const m = midiOf(i, off);
            return h('tr', h('td', String(i + 1)), h('td', roName(m) + ' (' + enName(m) + ')'), h('td', '+' + off[i]), h('td', Math.round(freqOf(i, 0, off) * 10) / 10 + ' Hz'),
              h('td', h('button.btn', { type: 'button', onclick: () => pluckAt2(i, off) }, 'Ascultă')));
          })))),
        h('p.muted.small', 'Aranjament didactic simplificat: aici coardele urcă treptat pe gamă. Un koto real are un aranjament tradițional propriu al notelor pe cele 13 coarde, pe care îl primești de la profesor.'));
    };
    function pluckAt2(i, off) { A.pluck(freqOf(i, 0, off), { dur: 3.2, gain: 0.5, bright: 0.5 }); }
    const picker = tonicPicker(draw);
    el.append(h('div.col', { style: { gap: '12px' } }, picker, out, h('div.card', h('h3', 'Reglează o punte'), h('div', { id: 'koto-bridge-host' }))));
    bridgeWidget(el.querySelector('#koto-bridge-host'));
    draw();
  }

  /* ---------- tab: Antrenament ---------- */
  function bestKey(k) { return 'koto.best.' + k; }
  function renderTrain(el) {
    css();
    const tabs = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }), body = h('div');
    let cur = 'find';
    const games = [['find', 'Găsește coarda'], ['oshide', 'Oshide la țintă'], ['kind', 'Hirajoshi sau majoră?']];
    const show = (id) => { cleanup(); cur = id; draw(); body.replaceChildren(); ({ find: gFind, oshide: gOshide, kind: gKind })[id](body); };
    const draw = () => tabs.replaceChildren(...games.map(([id, l]) => h('button.btn' + (id === cur ? '.on' : ''), { type: 'button', 'aria-pressed': id === cur, onclick: () => show(id) }, l)));
    el.append(h('div.col', { style: { gap: '12px' } }, tabs, body));
    show('find');
  }
  function scoreBox(key) {
    const best = h('b.num', String(S.store.get(bestKey(key), 0))), sc = h('b.num', '0'), st = h('b.num', '0');
    let score = 0, streak = 0;
    return {
      el: h('div.koto-score', h('span', 'Scor: ', sc), h('span', 'Serie: ', st), h('span', 'Record: ', best)),
      ok() { score++; streak++; sc.textContent = score; st.textContent = streak; if (score > S.store.get(bestKey(key), 0)) { S.store.set(bestKey(key), score); best.textContent = score; } },
      bad() { streak = 0; st.textContent = 0; },
    };
  }
  function gFind(el) {
    const sb = scoreBox('find'); let target = 0, locked = false;
    const msg = h('p.small', 'Apasă „Ascultă”, apoi atinge coarda pe care ai auzit-o. Coardele au doar numere, fără nume de note.');
    const board = Board({ compact: false, hideNotes: true, onPlay: (i) => { if (locked || !asked) return; guess(i); } });
    let asked = false;
    const newQ = () => { target = ri(N); asked = true; locked = false; board.clear(); msg.textContent = 'Ascultă și alege coarda.'; msg.className = 'small'; later(() => pluckAt(target), 80); };
    function guess(i) {
      if (i === target) { sb.ok(); msg.textContent = 'Corect: coarda ' + (target + 1) + ' (' + full(target) + ').'; msg.className = 'small good'; board.mark(target, 'target'); locked = true; asked = false; later(newQ, 1100); }
      else { sb.bad(); msg.textContent = 'Nu e coarda ' + (i + 1) + (i < target ? ': mai sus pe scală (număr mai mare).' : ': mai jos pe scală (număr mai mic).') + ' Încearcă din nou.'; msg.className = 'small bad'; }
    }
    el.append(h('div.stage', sb.el, h('div.row', { style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, h('button.btn.primary', { type: 'button', onclick: () => { if (!asked) newQ(); else pluckAt(target); } }, 'Ascultă'), tonicPicker(() => { cleanup(); asked = false; board.clear(); })), board.el, msg));
  }
  function gOshide(el) {
    const sb = scoreBox('oshide');
    let si = 5, target = 100, voice = null, x0 = 0, cents = 0, done = false;
    const msg = h('p.small', 'Ascultă ținta, apoi apasă în zona de mai jos și trage spre dreapta până auzi aceeași înălțime. Ridică degetul ca să trimiți.');
    const read = h('span.koto-read', '+0 cenți');
    const fill = h('div.koto-fill'), marks = [100, 200].map((c) => h('div.koto-mark', h('em', '+' + c))), line = h('div.koto-line'); line.style.height = '3px'; line.style.top = '50%';
    const pad = h('div.koto-pad', { role: 'slider', 'aria-label': 'Oshide: trage orizontal', 'aria-valuemin': 0, 'aria-valuemax': 200 }, line, fill, ...marks);
    const W = () => pad.getBoundingClientRect().width - 24;
    const place = () => { marks.forEach((m, k) => (m.style.left = (12 + (W() * (k + 1)) / 2) + 'px')); };
    later(place, 30); const ro = new ResizeObserver(place); ro.observe(pad); S.onLeave(() => ro.disconnect());
    const setFill = (c) => { fill.style.width = (W() * c) / 200 + 'px'; read.textContent = '+' + Math.round(c) + ' cenți'; };
    const newQ = () => { si = ri(N); target = rnd([100, 200, 100, 200, 150]); cents = 0; done = false; setFill(0); msg.className = 'small'; msg.textContent = 'Țintă: ridică coarda ' + (si + 1) + ' cu ' + (target === 150 ? '150 de cenți (un semiton și jumătate)' : target === 100 ? '100 de cenți (un semiton)' : '200 de cenți (un ton)') + '. Toleranță ±25 cenți.'; hear(); };
    const hear = () => oshidePlay(si, target, 1300);
    pad.addEventListener('pointerdown', (e) => { if (done) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) {} x0 = e.clientX - (cents / 200) * W() * 0 ; voice = oshideVoice(si); });
    pad.addEventListener('pointermove', (e) => { if (!voice) return; cents = Math.max(0, Math.min(200, ((e.clientX - x0) * 200) / 150)); voice.setCents(cents); setFill(cents); });
    const up = () => {
      if (!voice) return; voice.stop(); voice = null;
      const err = cents - target; done = true;
      if (Math.abs(err) <= 25) { sb.ok(); msg.className = 'small good'; msg.textContent = 'Bine: ai ajuns la +' + Math.round(cents) + ' cenți (eroare ' + Math.round(Math.abs(err)) + ').'; later(newQ, 1400); }
      else { sb.bad(); msg.className = 'small bad'; msg.textContent = 'Ai ajuns la +' + Math.round(cents) + ' cenți, ținta era +' + target + ' (' + (err > 0 ? 'prea mult' : 'prea puțin') + '). Reia.'; later(() => { done = false; cents = 0; setFill(0); }, 900); }
    };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    el.append(h('div.stage', sb.el, h('div.row', { style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, h('button.btn.primary', { type: 'button', onclick: newQ }, 'Întrebare nouă'), h('button.btn', { type: 'button', onclick: hear }, 'Ascultă ținta')), msg, pad, read));
    newQ2();
    function newQ2() { msg.textContent = 'Apasă „Întrebare nouă” ca să începi.'; setFill(0); }
  }
  function gKind(el) {
    const sb = scoreBox('kind'); let kind = null, asked = false;
    const msg = h('p.small', 'Vei auzi o scară de cinci note. Este pentatonica japoneză (hirajoshi) sau pentatonica majoră? Indiciu: în hirajoshi apare un semiton între gradele 2 și 3 și un salt mare de 4 semitonuri.');
    const ask = (k) => { if (!asked) return; asked = false; if (k === kind) { sb.ok(); msg.className = 'small good'; msg.textContent = 'Corect: era ' + (kind === 'hira' ? 'hirajoshi (2-1-4-1-4).' : 'pentatonica majoră (2-2-3-2-3).'); } else { sb.bad(); msg.className = 'small bad'; msg.textContent = 'Nu: era ' + (kind === 'hira' ? 'hirajoshi (2-1-4-1-4).' : 'pentatonica majoră (2-2-3-2-3).'); } };
    const newQ = () => { cleanup(); kind = rnd(['hira', 'maj']); asked = true; msg.className = 'small'; msg.textContent = 'Ascultă…'; const base = 55 + ri(8), st = kind === 'hira' ? HIRA : MAJP, o = [0]; for (let k = 0; k < 4; k++) o.push(o[k] + st[k]); o.push(12); playScaleMidis(o, base, 150, false); };
    el.append(h('div.stage', sb.el, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
      h('button.btn.primary', { type: 'button', onclick: newQ }, 'Ascultă o scară'), h('button.btn', { type: 'button', onclick: () => { if (kind) { cleanup(); const b = 55; } newQ(); } }, 'Alta nouă')),
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, h('button.btn', { type: 'button', style: { minHeight: '46px' }, onclick: () => ask('hira') }, 'Hirajoshi'), h('button.btn', { type: 'button', style: { minHeight: '46px' }, onclick: () => ask('maj') }, 'Pentatonică majoră')), msg));
  }

  /* ---------- tab: Piese (fraze originale) ---------- */
  // note: 1-based coarde; b = bătăi; c = oshide în cenți
  const q = (s, b, c) => ({ i: s - 1, b: b || 1, c });
  const PIECES = [
    { id: 'p1', title: 'Exercițiul 1 – „Apă lină” (frază originală)', bpm: 84,
      text: 'Frază originală de exercițiu, nu o piesă tradițională. Doar ciupiri cu degetul mare și arătătorul, mers treptat pe scara hirajoshi; se încheie pe tonică (coarda 6).',
      seq: [q(6, 1), q(7, 1), q(8, 1), q(9, 1), q(8, 1), q(7, 1), q(6, 2), q(5, 1), q(4, 1), q(5, 1), q(6, 1), q(7, 2), q(9, 1), q(10, 1), q(9, 2), q(8, 1), q(7, 1), q(6, 4)] },
    { id: 'p2', title: 'Exercițiul 2 – „Rază printre stuf” (frază originală cu oshide)', bpm: 72,
      text: 'Frază originală de exercițiu. Notele marcate cu „oshide” se împing cu +100 cenți după ciupire (nota nouă nu face parte din scara de bază: e ornament). Arpegii pe trei corzi, apoi încheiere pe coarda 6.',
      seq: [q(4, 1), q(6, 1), q(8, 1), q(6, 1), q(5, 1), q(7, 1), q(9, 1), q(7, 1), q(8, 2, 100), q(7, 1), q(6, 1), q(4, 1), q(6, 1), q(9, 1), q(11, 2), q(10, 1), q(9, 1), q(8, 1), q(6, 4)] },
  ];
  function renderPieces(el) {
    css();
    const wrap = h('div.col', { style: { gap: '14px' } });
    wrap.append(h('div.note', 'Ambele piese sunt exerciții originale compuse pentru acest curs, nu repertoriu tradițional. Numerele sunt coardele (1–13); numărul mic de sub ele = durata în bătăi.'), h('div', tonicPicker(() => { render(); })));
    const holder = h('div.col', { style: { gap: '14px' } });
    wrap.append(holder);
    function render() {
      cleanup();
      holder.replaceChildren(...PIECES.map((p) => {
        const board = Board({ compact: true, mode: () => 'pluck' });
        const chips = p.seq.map((n) => h('span', String(n.i + 1), h('small', n.c ? 'oshide ' + n.b : String(n.b))));
        let bpm = p.bpm, playing = false;
        const sl = h('input', { type: 'range', min: 40, max: 130, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +sl.value; lab.textContent = bpm + ' bpm'; } }), lab = h('span.num.small', bpm + ' bpm');
        const btn = h('button.btn.primary', { type: 'button', onclick: () => {
          if (playing) { cleanup(); playing = false; btn.textContent = 'Ascultă'; chips.forEach((c) => c.classList.remove('on')); return; }
          playing = true; btn.textContent = 'Oprește';
          playSeq(p.seq, bpm, (i, k) => { chips.forEach((c) => c.classList.remove('on')); chips[k].classList.add('on'); board.flash(i); }, () => { playing = false; btn.textContent = 'Ascultă'; chips.forEach((c) => c.classList.remove('on')); });
        } }, 'Ascultă');
        return h('div.card', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, h('h3', p.title), h('p.small', p.text),
          h('div.koto-seq', chips), h('div.row', { style: { gap: '12px', flexWrap: 'wrap', alignItems: 'center' } }, btn, sl, lab),
          h('div.stage', { style: { padding: '10px' } }, board.el));
      }));
    }
    render(); el.append(wrap);
  }

  /* ---------- demo-uri pentru lecții ---------- */
  function miniDemo(el, o) {
    css(); o = o || {};
    const board = Board({ compact: true, mode: () => 'pluck' });
    el.append(h('div.stage', { style: { padding: '10px', gap: '8px' } }, o.picker ? tonicPicker(() => board.relabel()) : null, board.el, h('p.muted.small', o.hint || 'Atinge coardele ca să le asculți.')));
    return board;
  }
  function demoThreeFingers(el) {
    css();
    const items = [['Degetul mare', 5, 'tsume pe degetul mare: coardele grave și melodia de bază'], ['Arătătorul', 7, 'tsume pe arătător: notele de legătură'], ['Degetul mijlociu', 8, 'tsume pe degetul mijlociu: notele mai înalte']];
    const msg = h('p.small', 'Apasă un deget ca să auzi o ciupire.');
    el.append(h('div.stage', { style: { padding: '12px' } }, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, items.map(([n, s, t]) => h('button.btn', { type: 'button', style: { minHeight: '46px' }, onclick: () => { pluckAt(s - 1); msg.textContent = n + ' → coarda ' + s + '. ' + t[0].toUpperCase() + t.slice(1) + '. (Alocare orientativă, pentru exercițiu.)'; } }, n))), msg));
  }
  function demoScale(el) {
    css();
    const board = Board({ compact: true, mode: () => 'pluck' });
    const note = h('p.small');
    const draw = () => { const t = T(); note.textContent = 'Pe ' + t.ro + ': ' + [0, 1, 2, 3, 4].map((k) => roName(t.base + HIRA.slice(0, k).reduce((a, b) => a + b, 0))).join(' – ') + ' – ' + roName(t.base) + '. Trepte: 2 – 1 – 4 – 1 – 4 semitonuri.'; };
    draw();
    const play = (dir) => { cleanup(); const seq = []; const idx = [5, 6, 7, 8, 9, 10]; (dir > 0 ? idx : idx.slice().reverse()).forEach((i) => seq.push({ i, b: 1 })); playSeq(seq, 130, (i) => board.flash(i)); };
    el.append(h('div.stage', { style: { padding: '10px', gap: '8px' } }, tonicPicker(() => { board.relabel(); draw(); }), board.el,
      h('div.row', { style: { gap: '8px' } }, h('button.btn.primary', { type: 'button', onclick: () => play(1) }, 'Scara în sus'), h('button.btn', { type: 'button', onclick: () => play(-1) }, 'Scara în jos')), note));
  }
  function demoGliss(el) {
    css();
    const board = Board({ compact: true, mode: () => 'pluck' });
    const sp = h('input', { type: 'range', min: 40, max: 160, value: 90, 'aria-label': 'Viteza alunecării' });
    const go = (dir, from, to) => { cleanup(); const seq = []; if (dir > 0) for (let i = from; i <= to; i++) seq.push({ i, b: 1 }); else for (let i = to; i >= from; i--) seq.push({ i, b: 1 }); playSeq(seq, +sp.value * 4, (i) => board.flash(i)); };
    el.append(h('div.stage', { style: { padding: '10px', gap: '8px' } }, board.el,
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, h('button.btn.primary', { type: 'button', onclick: () => go(1, 5, 12) }, 'Glissando în sus'), h('button.btn', { type: 'button', onclick: () => go(-1, 5, 12) }, 'Glissando în jos'), h('label.field', { style: { flex: 1, minWidth: '140px' } }, 'Viteză', sp)),
      h('p.muted.small', 'Poți și tu: trage degetul peste coarde în tabul „Cântă”.')));
  }
  function demoOshide(el) {
    css();
    let si = 6;
    const sel = h('select.input', { 'aria-label': 'Coarda', onchange: () => (si = +sel.value) }, ...Array.from({ length: N }, (_, i) => h('option', { value: i, selected: i === si }, 'Coarda ' + (i + 1) + ' – ' + full(i))));
    const sl = h('input', { type: 'range', min: 0, max: 200, value: 100, step: 1, 'aria-label': 'Cenți', oninput: () => { read.textContent = '+' + sl.value + ' cenți'; } }), read = h('b.num', '+100 cenți');
    el.append(h('div.stage', { style: { gap: '10px' } }, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, sel,
      h('button.btn.primary', { type: 'button', onclick: () => oshidePlay(si, +sl.value, 1500) }, 'Ciupește și împinge'),
      h('button.btn', { type: 'button', onclick: () => oshidePlay(si, 100, 1500) }, '+100 (semiton)'), h('button.btn', { type: 'button', onclick: () => oshidePlay(si, 200, 1500) }, '+200 (ton)')),
      h('label.field', 'Cât împingi coarda', sl), read));
  }
  function demoTremolo(el) {
    css();
    let si = 7, iv = null;
    const sp = h('input', { type: 'range', min: 5, max: 16, value: 11, 'aria-label': 'Viteza tremolo-ului (ciupiri pe secundă)', oninput: () => { lab.textContent = sp.value + ' ciupiri/s'; if (iv) { start(); } } }), lab = h('b.num', '11 ciupiri/s');
    const stop = () => { if (iv) { clearInterval(iv); intervals.delete(iv); iv = null; } btn.textContent = 'Pornește tremolo'; };
    const start = () => { if (iv) { clearInterval(iv); intervals.delete(iv); } arm(); iv = setInterval(() => pluckAt(si, { gain: 0.34 }), 1000 / +sp.value); intervals.add(iv); btn.textContent = 'Oprește'; };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (iv ? stop() : (pluckAt(si), start())) }, 'Pornește tremolo');
    el.append(h('div.stage', { style: { gap: '10px' } }, h('div.row', { style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, btn, h('label.field', { style: { flex: 1, minWidth: '160px' } }, 'Viteză', sp), lab), h('p.muted.small', 'Coarda 9 (' + full(8) + ').')));
    si = 8;
  }
  function demoArp(el) {
    css();
    const board = Board({ compact: true, mode: () => 'pluck' });
    const pats = [
      ['Sus: 4 – 6 – 8', [4, 6, 8]], ['Jos: 8 – 6 – 4', [8, 6, 4]], ['Sus-jos: 4 – 6 – 8 – 6', [4, 6, 8, 6]], ['Acord: 6 – 9 – 11 (împreună)', null, [6, 9, 11]],
    ];
    el.append(h('div.stage', { style: { padding: '10px', gap: '8px' } }, board.el,
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, pats.map(([l, a, ch]) => h('button.btn', { type: 'button', onclick: () => { cleanup(); if (ch) { ch.forEach((s, k) => { pluckAt(s - 1, { when: A.now() + k * 0.012, gain: 0.4 }); board.flash(s - 1); }); } else { const seq = []; for (let r = 0; r < 2; r++) a.forEach((s) => seq.push({ i: s - 1, b: 1 })); playSeq(seq, 150, (i) => board.flash(i)); } } }, l))),
      h('p.muted.small', 'Numerele sunt coardele (1–13). Pe orice tonică, aceste trei coarde formează o structură stabilă din notele scării.')));
  }
  function demoPhrase(el) {
    css();
    const p = PIECES[0], board = Board({ compact: true, mode: () => 'pluck' });
    el.append(h('div.stage', { style: { padding: '10px', gap: '8px' } }, tonicPicker(() => board.relabel()), board.el,
      h('div.row', { style: { gap: '8px' } }, h('button.btn.primary', { type: 'button', onclick: () => { cleanup(); playSeq(p.seq, p.bpm, (i) => board.flash(i)); } }, 'Ascultă fraza'), h('button.btn', { type: 'button', onclick: cleanup }, 'Oprește')),
      h('p.muted.small', 'Frază originală: coardele ' + p.seq.map((n) => n.i + 1).join(' – ') + '.')));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrumentul', title: 'Instrumentul: o citeră lungă cu 13 coarde', level: 1, minutes: 6,
      html: '<p>Koto-ul este o citeră lungă, de aproximativ 180 cm, așezată pe podea, cu <b>13 coarde</b> de mătase sau poliester întinse peste o cutie de rezonanță din lemn. Fiecare coardă are propria <b>punte mobilă</b> (în limba japoneză, <i>kotoji</i>); poziția punții hotărăște înălțimea coardei.</p><p>Instrumentul vine din Asia de Est (cu strămoși în citerele chineze) și s-a păstrat în muzica japoneză de secole. Nu are taste: nota este fixată de punte, iar mâna stângă poate modifica înălțimea doar cât coarda e în vibrație.</p><div class="note">Atinge coardele de mai jos. Numerotarea merge de la 1 (cea mai îndepărtată, cea mai gravă) la 13.</div>',
      demo: (el) => miniDemo(el, { picker: true, hint: 'Coardele 1–13 pe scara hirajoshi. Schimbă tonica ca să auzi alt acordaj.' }) },
    { id: 'tsume-seiza', title: 'Tsume și poziția șezut (seiza)', level: 1, minutes: 6,
      html: '<p>Cânți șezând pe călcâie (seiza) sau pe un scăunel, cu instrumentul în fața ta, paralel cu corpul. Spatele rămâne drept, umerii relaxați; mâna dreaptă ajunge la dreapta punților, mâna stângă la stânga lor.</p><p>Mâna dreaptă poartă trei „unghii” false (<b>tsume</b>) pe <b>degetul mare, arătător și mijlociu</b>. Ciupești coarda cu partea unghiei, nu cu pulpa degetului. Mâna stângă nu ciupește: apasă coarda la stânga punții pentru ornamente (oshide).</p><p class="muted small">Detalii de poziție, înălțimea exactă a instrumentului și forma unghiilor: cu profesorul. Pe ecran încercăm doar mișcările.</p>',
      demo: demoThreeFingers },
    { id: 'numerotare', title: 'Numerotarea coardelor', level: 1, minutes: 5,
      html: '<p>Coardele se numără de la <b>1 la 13</b>. Coarda 1 este cea mai îndepărtată de tine (cea mai groasă și mai gravă), coarda 13 este cea mai apropiată. În notație, o piesă se scrie adesea ca o înșiruire de numere de coarde, deci numărul coardei este „numele” notei în acordajul curent.</p><p>Aici, pe ecran, coarda 1 este sus și coarda 13 jos, ca și cum ai privi instrumentul din locul tău: ce e mai departe e mai sus.</p>',
      demo: (el) => miniDemo(el, { hint: 'Găsește coarda 1 (cea mai gravă) și coarda 13 (cea mai înaltă).' }) },
    { id: 'acordaj-punti', title: 'Acordajul prin punți', level: 1, minutes: 8,
      html: '<p>La koto nu strângi cheițe ca la chitară în timpul cântatului: strângerea de bază a coardelor se face rar, iar acordajul de fiecare zi se face <b>mutând puntea</b> sub fiecare coardă. Puntea mai spre dreapta sau stânga modifică lungimea părții vibrante și deci înălțimea.</p><p>Compari coarda cu o notă de referință (diapazon sau acordor) și muți puntea puțin câte puțin până nu mai auzi bătăi între cele două sunete. Mută puntea cu degetele, nu cu forța, și reverifică: puntea se poate deplasa la atingeri.</p><div class="note">Cursorul de mai jos simulează mutarea punții. Direcția reală (stânga/dreapta) depinde de instrumentul tău: verifică întotdeauna după sunet.</div>',
      demo: bridgeWidget },
    { id: 'prima-nota', title: 'Prima notă', level: 1, minutes: 5,
      html: '<p>Începe cu coarda 6 (tonica, în prima octavă de cântat). Pune degetul mare drept pe coardă, ciupește spre tine și lasă degetul să se odihnească pe coarda de lângă (în direcția ciupirii). Sunetul trebuie să fie rotund, fără zgomot de unghie.</p><p>Ciupește de 10 ori, ascultând cum se stinge sunetul. Apoi ciupește coarda 7 cu arătătorul.</p>',
      demo: (el) => miniDemo(el, { hint: 'Ciupește coarda 6 (tonica) de câteva ori. Observă cât durează sunetul.' }) },
    { id: 'hirajoshi', title: 'Scara hirajoshi', level: 1, minutes: 8,
      html: '<p>Scara de bază este <b>hirajoshi</b>, o scară pentatonică (cinci note pe octavă) cu treptele <b>2 – 1 – 4 – 1 – 4</b> semitonuri. Pe Re: <b>Re – Mi – Fa – La – Si♭ – Re</b>. Pe Do: Do – Re – Mi♭ – Sol – La♭ – Do.</p><p>Spre deosebire de pentatonica majoră (2-2-3-2-3), hirajoshi are un semiton și un salt de 4 semitonuri, de aceea sună „japonez” și mai întunecat. Cele 13 coarde urcă prin aceste cinci note pe mai mult de două octave.</p>',
      demo: demoScale },
    { id: 'glissando', title: 'Glissando: alunecarea peste coarde', level: 2, minutes: 7,
      html: '<p>Cu unghia degetului mare (sau mijlociu) aluneci peste mai multe coarde vecine într-o singură mișcare, de la grav spre acut sau invers. Fiindcă toate coardele sunt în scara hirajoshi, orice alunecare sună „în ton”.</p><p>Mișcarea pleacă din încheietură, nu din deget; viteza o hotărăsc emoția și tempoul. Începe lent și ascultă ca fiecare notă să fie uniformă.</p>',
      demo: demoGliss },
    { id: 'oshide', title: 'Oshide: împingerea coardei', level: 2, minutes: 10,
      html: '<p>După ce ciupești coarda cu mâna dreaptă, cu mâna stângă o <b>apeși, în stânga punții</b>. Apăsarea mărește tensiunea și deci ridică nota. Cu o apăsare mică urci un <b>semiton</b> (aprox. 100 de cenți), cu una mai mare un <b>ton</b> (aprox. 200 de cenți). Ritmul și viteza apăsării dau expresivitate: poți urca repede sau încet.</p><p>Exercițiu: ciupește coarda 7 și împinge-o la +100, apoi la +200. Apoi ciupește fără împingere și compară. În tabul „Cântă”, alege modul Oshide (sau ține Shift) și trage orizontal.</p>',
      demo: demoOshide },
    { id: 'tremolo', title: 'Tremolo: ciupire repetată', level: 2, minutes: 8,
      html: '<p>Tremolo înseamnă repetarea rapidă și uniformă a aceleiași coarde, pentru a prelungi optic sunetul și a crea tensiune. La koto se face în general cu o mișcare mică și rapidă a degetului cu tsume pe aceeași coardă.</p><p>Începe cu 5–6 ciupiri pe secundă și crește treptat. Cheia este uniformitatea: aceleași pauze, aceeași forță.</p>',
      demo: demoTremolo },
    { id: 'arpegii', title: 'Acorduri și arpegii pe 3 coarde', level: 2, minutes: 10,
      html: '<p>Poți cânta trei coarde în același timp (cu mare, arătător și mijlociu) sau pe rând, în arpegiu. Pe coardele 4, 6, 8 (pe Re hirajoshi: La, Re, Fa) sau 6, 9, 11 obții structuri stabile, fără tensiuni ascuțite, ceea ce e un avantaj al scărilor pentatonice.</p><p>Fiecare deget are coarda lui: nu schimbi degetele între coarde. Ascultă că cele trei sunete se aud egal.</p>',
      demo: demoArp },
    { id: 'fraza', title: 'O frază originală', level: 3, minutes: 12,
      html: '<p>Combină ce ai învățat: ciupiri, mers treptat în scara hirajoshi și încheiere pe tonică. Fraza „Apă lină” (tabul „Piese”) este un exercițiu original compus pentru acest curs. Învață-o în trei pași: (1) ascult-o, (2) cântă coardele pe rând după numere, (3) repet-o în tempo lent.</p><p>Adaugă la final un tremolo scurt pe coarda 6 sau un oshide de un semiton pe penultima notă, după ureche.</p>',
      demo: demoPhrase },
  ];

  S.register({
    id: 'koto', name: 'Koto', family: 'Coarde',
    tagline: 'Citera japoneză cu 13 coarde, punți mobile și scara hirajoshi.',
    intro: 'Koto-ul se cântă cu trei unghii (tsume) pe mâna dreaptă, iar mâna stângă împinge coardele pentru oshide. Aici cânți pe 13 coarde în scara hirajoshi și exersezi alunecarea, tremolo-ul și împingerea.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'acordaj', label: 'Acordaj', render: renderTuning },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderPieces },
    ],
  });
})();
