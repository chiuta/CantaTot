/* SPDX-License-Identifier: Apache-2.0 */
/* Guzheng (citeră chinezească cu punți mobile) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- teorie: 21 de coarde, pentatonică majoră, punți mobile ---------- */
  // Acordaj standard modern: pentatonică majoră în Re (Re Mi Fa♯ La Si), de la Re2 la Re6 = 21 coarde.
  const KEYS = [
    { id: 're', label: 'Re (D) – standard', base: 38 },
    { id: 'do', label: 'Do (C)', base: 36 },
    { id: 'sol', label: 'Sol (G)', base: 31 },
    { id: 'la', label: 'La (A)', base: 33 },
  ];
  const OFF = [0, 2, 4, 7, 9];            // 1 2 3 5 6 (jianpu)
  const JIAN = ['1', '2', '3', '5', '6'];
  const N = 21, MID = 5;                  // coarda 5 = tonica octavei mijlocii (Re3 în acordajul standard)
  let keyIdx = Math.max(0, Math.min(KEYS.length - 1, S.store.get('guzheng.key', 0)));
  const midiOf = (i) => KEYS[keyIdx].base + 12 * Math.floor(i / 5) + OFF[i % 5];
  const freqOf = (i, cents) => 440 * Math.pow(2, (midiOf(i) - 69 + (cents || 0) / 100) / 12);
  const roOf = (i) => M.ro(midiOf(i));
  const enOf = (i) => M.name(midiOf(i));
  const full = (i) => roOf(i) + ' (' + enOf(i) + ')';
  const jian = (i) => JIAN[i % 5];
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const ri = (n) => Math.floor(Math.random() * n);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const best = (k) => S.store.get('guzheng.best.' + k, 0);

  /* ---------- sunet ---------- */
  const live = new Set(), timers = new Set(), intervals = new Set();
  function cleanup() {
    timers.forEach(clearTimeout); timers.clear();
    intervals.forEach(clearInterval); intervals.clear();
    live.forEach((v) => { try { v.stop(); } catch (e) {} }); live.clear();
  }
  const arm = () => S.onLeave(cleanup);
  function later(fn, ms) { arm(); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }

  function pluckAt(i, o) {
    o = o || {};
    const f = freqOf(i, o.cents), g = o.gain == null ? 0.5 : o.gain;
    A.pluck(f, { dur: o.dur || 3.2, gain: g, bright: 0.55 });
    A.pluck(f * 2, { when: A.now() + 0.01, dur: 1.4, gain: g * 0.08, bright: 0.3 });
    A.noise({ dur: 0.018, gain: 0.05 * g * 2, filter: 'bandpass', freq: 3200, q: 1 });   // unghia (yìjiǎ)
  }
  // coardă apăsată cu mâna stângă: voce cu înălțime variabilă
  function bendVoice(i, gain) {
    arm();
    const v = A.tone(freqOf(i, 0), { partials: [1, 0.5, 0.3, 0.18, 0.1, 0.06, 0.03], attack: 0.004, sustain: 0.05, decay: 2.2, dur: null, release: 0.3, cutoff: 4200, gain: gain == null ? 0.3 : gain });
    A.noise({ dur: 0.018, gain: 0.08, filter: 'bandpass', freq: 3200, q: 1 });
    live.add(v);
    const to = later(() => v.stop(), 4200);
    return {
      setCents(c) { v.setFreq(freqOf(i, c), 0.025); },
      stop() { v.stop(); live.delete(v); clearTimeout(to); },
    };
  }
  function sweep(a, b, gap, cb, gain) {
    const dir = b >= a ? 1 : -1; let t = 0;
    for (let k = a; dir > 0 ? k <= b : k >= b; k += dir) {
      const kk = k; later(() => { pluckAt(kk, { gain: gain || 0.38, dur: 2.2 }); if (cb) cb(kk); }, t); t += gap;
    }
    return t;
  }
  // secvență: [{k (treaptă pentatonică, 0 = tonica din mijloc), b (bătăi), c (cenți apăsare), gl (glissando până la treapta), tr (tremolo)}]
  const idxOf = (k) => MID + k;
  function playSeq(seq, bpm, cb, done) {
    let t = 0;
    seq.forEach((n, ix) => {
      const ms = (n.b * 60000) / bpm;
      later(() => {
        if (cb) cb(idxOf(n.k), ix);
        if (n.gl != null) sweep(idxOf(n.k), idxOf(n.gl), 42, (q) => { if (cb) cb(q, -1); });
        else if (n.c) { const v = bendVoice(idxOf(n.k)); later(() => v.setCents(n.c), 140); later(() => v.stop(), ms); }
        else if (n.tr) { for (let q = 0; q * 70 < ms - 40; q++) later(() => pluckAt(idxOf(n.k), { gain: 0.3, dur: 1.2 }), q * 70); }
        else pluckAt(idxOf(n.k));
      }, t);
      t += ms;
    });
    if (done) later(done, t + 250);
    return t;
  }

  /* ---------- stil ---------- */
  function css() {
    if (document.getElementById('guzheng-style')) return;
    const st = document.createElement('style'); st.id = 'guzheng-style';
    st.textContent = `
.guz-wrap{border:1px solid var(--stage-line);border-radius:10px;background:linear-gradient(#1c2b27,#14201e)}
.guz-board{position:relative;height:250px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.guz-col{position:absolute;top:0;bottom:0}
.guz-str{position:absolute;left:50%;top:6px;bottom:44px;width:2px;margin-left:-1px;border-radius:2px;background:linear-gradient(#e9efe9,#a9bab3);opacity:.85;transition:transform .08s}
.guz-col.root .guz-str{background:linear-gradient(#f4d9a0,#e0a443)}
.guz-br{position:absolute;left:50%;width:15px;height:10px;margin:-5px 0 0 -7px;border-radius:4px 4px 2px 2px;background:#e0a443;box-shadow:0 1px 3px #0009;pointer-events:none}
.guz-lab{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:.68rem;line-height:1.15;color:#9db0aa;pointer-events:none}
.guz-lab b{display:block;color:#e0a443;font-size:.8rem}
.guz-col.root .guz-lab{color:#f4d9a0}
.guz-board.hide .guz-lab span{visibility:hidden}
.guz-col.hit .guz-str{background:#e0a443;transform:scaleX(2.2)}
.guz-col.target .guz-str{background:#5fc391;transform:scaleX(2.4)}
.guz-col.target .guz-lab b{color:#5fc391}
.guz-col.wrong .guz-str{background:#ef7d70;transform:scaleX(2.4)}
.guz-zone{position:absolute;left:0;right:0;height:0;border-top:1px dashed #ffffff22;pointer-events:none}
.guz-tag{position:absolute;top:4px;left:6px;font-size:.78rem;color:#e0a443;background:#14201ecc;padding:1px 6px;border-radius:6px;pointer-events:none;font-variant-numeric:tabular-nums;z-index:2}
.guz-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.guz-row .btn{min-height:40px}
.guz-read{font-variant-numeric:tabular-nums;font-weight:700}
.guz-chips{display:flex;flex-wrap:wrap;gap:6px}
.guz-chips span{color:#14201e;min-width:38px;text-align:center;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--surface);font-variant-numeric:tabular-nums}
.guz-chips span.on{background:var(--brass);color:#14201e;border-color:var(--brass)}
.guz-chips small{display:block;font-size:.65rem;opacity:.7}
.guz-tab{width:100%;border-collapse:collapse;font-size:.9rem}
.guz-tab th,.guz-tab td{padding:5px 8px;border-bottom:1px solid var(--line);text-align:left;font-variant-numeric:tabular-nums}
.guz-tab button{min-height:36px}
.guz-pad{height:64px;border:1px solid var(--stage-line);border-radius:10px;background:#1b2a26;position:relative;touch-action:none;cursor:ns-resize;user-select:none;-webkit-user-select:none;overflow:hidden}
.guz-pad i{position:absolute;left:14px;right:14px;top:50%;height:3px;margin-top:-1px;background:linear-gradient(#e9efe9,#a9bab3);border-radius:2px;transition:transform .05s}
.guz-pad em{position:absolute;right:8px;top:4px;font-style:normal;font-size:.75rem;color:#9db0aa}
.guz-ans{display:flex;flex-wrap:wrap;gap:8px}
.guz-ans .btn{min-height:44px;min-width:64px}
.guz-score{display:flex;gap:16px;flex-wrap:wrap;font-variant-numeric:tabular-nums}
.guz-key{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.guz-key .btn{min-height:40px}
`;
    document.head.append(st);
  }

  /* ---------- selector de tonalitate (mută „punțile”) ---------- */
  const boards = [];
  function keyPicker(onChange) {
    const box = h('div.guz-key', h('span.muted.small', 'Acordaj (poziția punților):'));
    const draw = () => {
      [...box.querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', String(i === keyIdx)));
    };
    KEYS.forEach((k, i) => box.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      keyIdx = i; S.store.set('guzheng.key', i); draw();
      boards.forEach((b) => b.el.isConnected && b.relabel());
      if (onChange) onChange();
    } }, k.label)));
    draw();
    return box;
  }

  /* ---------- tabla cu coarde ---------- */
  let TR = 12;                       // ciupiri pe secundă la tremolo
  // opts: from, to, hide, mode() -> 'pluck'|'tremolo', onPlay(i, zone), onPress(i, cents), keys
  function Board(opts) {
    opts = opts || {};
    const from = opts.from == null ? 0 : opts.from, to = opts.to == null ? N - 1 : opts.to, n = to - from + 1, W = 36, H = 250;
    const bridgeY = (k) => 44 + k * (n > 14 ? 2 : 3.2);
    const cols = [];
    const board = h('div.guz-board' + (opts.hide ? '.hide' : ''), { role: 'group', 'aria-label': 'Coardele guzheng-ului', style: { width: n * W + 'px' } });
    const tag = h('div.guz-tag'); tag.style.display = 'none';
    for (let k = 0; k < n; k++) {
      const i = from + k;
      const str = h('div.guz-str'); str.style.width = (3.2 - Math.min(2, i * 0.1)).toFixed(1) + 'px';
      const br = h('div.guz-br'); br.style.top = bridgeY(k) + 'px';
      const lab = h('div.guz-lab', h('span'), h('b'));
      const col = h('div.guz-col' + (i % 5 === 0 ? '.root' : ''), { style: { left: k * W + 'px', width: W + 'px' } }, str, br, lab);
      cols.push({ col, str, lab: lab.querySelector('span'), num: lab.querySelector('b') });
      board.append(col);
    }
    board.append(tag);
    const wrap = h('div.guz-wrap.scroll-x', board);
    function relabel() { cols.forEach((c, k) => { c.lab.textContent = roOf(from + k); c.num.textContent = jian(from + k); c.col.title = full(from + k); }); }
    relabel();
    const geo = (e) => {
      const r = board.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const k = clamp(Math.floor(x / W), 0, n - 1);
      return { k, i: from + k, y, zone: y < bridgeY(k) ? 'press' : 'pluck' };
    };
    function flash(i, cls, ms) { const c = cols[i - from]; if (!c) return; c.col.classList.add(cls || 'hit'); later(() => c.col.classList.remove(cls || 'hit'), ms || 200); }
    let cur = null;
    const stopCur = () => {
      if (!cur) return;
      if (cur.iv) { clearInterval(cur.iv); intervals.delete(cur.iv); }
      if (cur.voice) cur.voice.stop();
      tag.style.display = 'none'; cur = null;
    };
    const pl = (i, gain, zone) => { pluckAt(i, { gain }); flash(i); if (opts.onPlay) opts.onPlay(i, zone || 'pluck'); };
    board.addEventListener('pointerdown', (e) => {
      e.preventDefault(); stopCur();
      try { board.setPointerCapture(e.pointerId); } catch (x) {}
      arm();
      const g = geo(e);
      cur = { i: g.i, zone: g.zone, y0: e.clientY, cents: 0 };
      if (g.zone === 'press') {
        cur.voice = bendVoice(g.i); flash(g.i);
        if (opts.onPlay) opts.onPlay(g.i, 'press');
        tag.textContent = full(g.i) + ' · apăsat'; tag.style.display = '';
      } else {
        pl(g.i, 0.5);
        if (opts.mode && opts.mode() === 'tremolo') {
          cur.iv = setInterval(() => { pluckAt(cur.i, { gain: 0.3, dur: 1.2 }); flash(cur.i, 'hit', 60); }, 1000 / TR);
          intervals.add(cur.iv);
        }
      }
    });
    board.addEventListener('pointermove', (e) => {
      if (!cur) return;
      if (cur.zone === 'press') {
        let c = clamp(((e.clientY - cur.y0) * 200) / 80, 0, 200);
        if (c < 12) c = 0; else if (Math.abs(c - 100) < 12) c = 100; else if (c > 188) c = 200;
        cur.cents = c; cur.voice.setCents(c);
        cols[cur.i - from].str.style.transform = 'scaleX(' + (2 + c / 100) + ')';
        tag.textContent = full(cur.i) + ' · +' + Math.round(c) + ' cenți'; return;
      }
      const g = geo(e);
      if (g.zone === 'pluck' && g.i !== cur.i) {            // glissando peste coarde
        const dir = g.i > cur.i ? 1 : -1;
        for (let k = cur.i + dir; dir > 0 ? k <= g.i : k >= g.i; k += dir) pl(k, 0.36);
        cur.i = g.i;
      }
    });
    const up = () => {
      if (cur && cur.zone === 'press') { cols[cur.i - from].str.style.transform = ''; if (opts.onPress) opts.onPress(cur.i, cur.cents); }
      stopCur();
    };
    board.addEventListener('pointerup', up); board.addEventListener('pointercancel', up);
    const api = {
      el: wrap, relabel, flash, kb: 5,
      setHide(v) { board.classList.toggle('hide', !!v); },
      mark(i, cls) { cols.forEach((c) => c.col.classList.remove('target', 'wrong')); if (i != null && cols[i - from]) cols[i - from].col.classList.add(cls || 'target'); },
      clear() { cols.forEach((c) => c.col.classList.remove('target', 'wrong', 'hit')); },
    };
    if (opts.keys) {
      const KEYS_ROW = 'qwertyuiop';
      const onKey = (e) => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
        const j = KEYS_ROW.indexOf(e.key.toLowerCase());
        if (j < 0) return;
        const i = clamp(api.kb + j, from, to);
        pl(i, 0.5);
      };
      window.addEventListener('keydown', onKey);
      S.onLeave(() => window.removeEventListener('keydown', onKey));
    }
    S.onLeave(stopCur);
    boards.push(api);
    return api;
  }

  /* ---------- widget: exersare ghidată pe o secvență de coarde ---------- */
  function guide(host, strings, o) {
    o = o || {};
    let pos = 0, errs = 0;
    const status = h('div.guz-read', { 'aria-live': 'polite' });
    const b = Board({ from: o.from == null ? 0 : o.from, to: o.to == null ? 14 : o.to, onPlay: (i) => hit(i) });
    function show() {
      if (pos >= strings.length) { b.mark(null); status.textContent = 'Gata! Greșeli: ' + errs + (errs === 0 ? ' – perfect.' : '.'); status.className = 'guz-read ' + (errs === 0 ? 'good' : ''); return; }
      b.mark(strings[pos]); status.className = 'guz-read';
      status.textContent = 'Urmează: ' + full(strings[pos]) + ' · cifra ' + jian(strings[pos]) + ' (' + (pos + 1) + '/' + strings.length + ')';
    }
    function hit(i) {
      if (pos >= strings.length) return;
      if (i === strings[pos]) { pos++; show(); } else { errs++; b.flash(i, 'wrong', 250); }
    }
    const reset = h('button.btn', { type: 'button', onclick: () => { pos = 0; errs = 0; show(); } }, 'Reia');
    const hear = h('button.btn', { type: 'button', onclick: () => { strings.forEach((s, k) => later(() => { pluckAt(s); b.flash(s); }, k * 520)); } }, 'Ascult modelul');
    host.append(h('div.stage', h('div.guz-row', hear, reset), status, b.el));
    show();
    return b;
  }

  /* ---------- widget: piesă cu ascultare + exersare ---------- */
  function pieceWidget(host, P, o) {
    o = o || {};
    let bpm = P.bpm, stage = 'idle', pos = 0, errs = 0;
    const seqTargets = () => P.seq.map((n) => idxOf(n.k));
    const strip = h('div.guz-chips', { 'aria-label': 'Notele piesei' });
    P.seq.forEach((n) => strip.append(h('span', { title: n.gl != null ? 'glissando' : n.c ? 'apăsat' : n.tr ? 'tremolo' : '' }, jian(idxOf(n.k)), h('small', n.gl != null ? 'glis.' : n.c ? 'apăs.' : n.tr ? 'trem.' : String(n.b)))));
    const status = h('div.guz-read', { 'aria-live': 'polite' }, 'Alege: ascultă piesa sau exersează notă cu notă.');
    const lit = (ix) => [...strip.children].forEach((c, k) => c.classList.toggle('on', k === ix));
    const b = Board({ from: 0, to: 14, onPlay: (i) => hit(i) });
    function ask() {
      if (pos >= P.seq.length) { stage = 'idle'; lit(-1); b.mark(null); status.textContent = 'Terminat! Greșeli: ' + errs + (errs === 0 ? ' – fără nicio greșeală.' : '.'); return; }
      const i = seqTargets()[pos]; lit(pos); b.mark(i);
      const n = P.seq[pos];
      status.textContent = 'Cântă ' + full(i) + (n.c ? ' – apasă coarda cu mâna stângă pentru bend' : n.gl != null ? ' – apoi alunecă (glissando) până la ' + full(idxOf(n.gl)) : n.tr ? ' – ține pentru tremolo' : '') + ' (' + (pos + 1) + '/' + P.seq.length + ')';
    }
    function hit(i) {
      if (stage !== 'practice' || pos >= P.seq.length) return;
      const n = P.seq[pos];
      if (i === idxOf(n.k)) {
        // la glissando/tremolo/apăsare acceptăm prima atingere a coardei corecte
        pos++; ask();
      } else if (!(n.gl != null && Math.abs(i - idxOf(n.k)) <= Math.abs(idxOf(n.gl) - idxOf(n.k)))) { errs++; b.flash(i, 'wrong', 250); }
    }
    const stop = () => { cleanup(); stage = 'idle'; lit(-1); b.mark(null); status.textContent = 'Oprit.'; };
    const listen = h('button.btn.primary', { type: 'button', onclick: () => {
      cleanup(); stage = 'listen'; b.mark(null); status.textContent = 'Ascult…';
      playSeq(P.seq, bpm, (i, ix) => { if (ix >= 0) lit(ix); b.flash(i); }, () => { stage = 'idle'; lit(-1); status.textContent = 'Acum încearcă tu.'; });
    } }, 'Ascultă');
    const prac = h('button.btn', { type: 'button', onclick: () => { cleanup(); stage = 'practice'; pos = 0; errs = 0; ask(); } }, 'Exersează (coarda aprinsă)');
    const stopB = h('button.btn', { type: 'button', onclick: stop }, 'Stop');
    const bpmL = h('span.num', bpm + ' BPM');
    const rng = h('input', { type: 'range', min: 40, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; bpmL.textContent = bpm + ' BPM'; } });
    host.append(h('div.stage', h('div.guz-row', listen, prac, stopB, rng, bpmL), strip, status, b.el));
    S.onLeave(() => { stage = 'idle'; });
  }

  /* ---------- piese (motive ORIGINALE, compuse pentru acest curs) ---------- */
  // k: treaptă pentatonică față de tonica din mijloc (0=1, 1=2, 2=3, 3=5, 4=6, 5=1′, -1=6 jos, -2=5 jos)
  const PIECES = [
    { id: 'lac', title: 'Lac liniștit', level: 1, bpm: 66, note: 'Motiv original: doar ciupire, mers pe trepte.',
      seq: [[0, 1], [1, 1], [2, 2], [3, 1], [2, 1], [1, 2], [0, 1], [1, 1], [2, 1], [3, 1], [4, 2], [3, 2], [2, 1], [1, 1], [0, 2]].map(([k, b]) => ({ k, b })) },
    { id: 'pasare', title: 'Pasărea pe ramură', level: 2, bpm: 76, note: 'Motiv original: salturi de terță și un glissando final.',
      seq: [[2, 1], [3, 1], [4, 1], [3, 1], [2, 2], [1, 1], [2, 1], [3, 2], [4, 2], [5, 1], [4, 1], [3, 1], [2, 1], [1, 2], [0, 2]].map(([k, b]) => ({ k, b })).concat([{ k: 0, b: 2, gl: 5 }]) },
    { id: 'roua', title: 'Rouă și vânt', level: 2, bpm: 62, note: 'Motiv original: o notă apăsată (Re spre Mi) și un tremolo scurt.',
      seq: [{ k: 0, b: 1 }, { k: 1, b: 1 }, { k: 0, b: 2, c: 200 }, { k: 3, b: 1 }, { k: 2, b: 1 }, { k: 1, b: 2 }, { k: 3, b: 2, tr: 1 }, { k: 2, b: 1 }, { k: 1, b: 1 }, { k: 0, b: 4 }] },
    { id: 'cascada', title: 'Cascadă de arpegii', level: 3, bpm: 84, note: 'Motiv original: o gamă pentatonică urcătoare și coborâtoare, pe aproape o octavă și jumătate.',
      seq: [[0, .5], [1, .5], [2, .5], [3, .5], [4, .5], [5, .5], [6, .5], [7, .5], [8, 1], [7, .5], [6, .5], [5, .5], [4, .5], [3, .5], [2, .5], [1, .5], [0, 2]].map(([k, b]) => ({ k, b })) },
  ];

  /* ---------- widget: acordare după ureche (lecția despre punți) ---------- */
  function tuneDemo(host) {
    let target = 7, off = 0, done = false;
    const read = h('div.guz-read', { 'aria-live': 'polite' });
    const slider = h('input', { type: 'range', min: -80, max: 80, value: 0, step: 1, 'aria-label': 'Poziția punții', oninput: () => { done = false; read.textContent = ''; } });
    function newRound() {
      target = rnd([2, 3, 6, 7, 8, 11]); off = (Math.random() < 0.5 ? -1 : 1) * (22 + ri(40)); slider.value = 0; done = false;
      read.textContent = 'Coarda ' + (target + 1) + ' este dezacordată. Ascultă referința și mută puntea (slider-ul) până sună la fel.';
    }
    const cur = () => off + (+slider.value);
    host.append(h('div.stage',
      h('div.guz-row',
        h('button.btn', { type: 'button', onclick: () => pluckAt(target) }, 'Referință (acordată)'),
        h('button.btn.primary', { type: 'button', onclick: () => pluckAt(target, { cents: cur() }) }, 'Coarda mea'),
        h('button.btn', { type: 'button', onclick: () => {
          if (Math.abs(cur()) <= 8) { read.textContent = 'Acordat! Diferență rămasă: ' + Math.round(cur()) + ' cenți.'; read.className = 'guz-read good'; }
          else { read.textContent = 'Încă nu: ascultă bătăile (pulsațiile) dintre cele două sunete și încearcă iar.'; read.className = 'guz-read'; }
        } }, 'Verifică'),
        h('button.btn', { type: 'button', onclick: () => { newRound(); read.className = 'guz-read'; } }, 'Altă coardă')),
      h('label.field', 'Poziția punții: sunet mai jos ↔ mai sus', slider),
      read));
    newRound();
  }

  /* ---------- widget: apăsare (bend) cu țintă ---------- */
  function bendDemo(host) {
    const tgts = [0, 1, 3, 5, 6, 8];          // 1→2, 2→3, 5→6 se urcă cu un ton întreg
    let i = rnd(tgts), voice = null, y0 = 0, cents = 0, score = 0, tries = 0;
    const read = h('div.guz-read', { 'aria-live': 'polite' }), info = h('div.guz-read');
    const line = h('i'), tagEl = h('em', 'trage în jos = apeși mai tare');
    const pad = h('div.guz-pad', { role: 'slider', 'aria-label': 'Apăsare cu mâna stângă' }, line, tagEl);
    const goal = () => full(i) + ' → ' + full(i + 1);
    function newT() { i = rnd(tgts); info.textContent = 'Ținta: apasă ' + goal() + ' (aprox. +200 cenți, un ton întreg).'; read.textContent = ''; }
    function stopV() { if (voice) { voice.stop(); voice = null; } line.style.transform = ''; }
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) {}
      stopV(); voice = bendVoice(i); y0 = e.clientY; cents = 0;
    });
    pad.addEventListener('pointermove', (e) => {
      if (!voice) return;
      cents = clamp(((e.clientY - y0) * 200) / 50, 0, 260);
      voice.setCents(cents); line.style.transform = 'translateY(' + Math.round(cents / 12) + 'px)';
      tagEl.textContent = '+' + Math.round(cents) + ' cenți';
    });
    const up = () => {
      if (!voice) return;
      tries++;
      const d = Math.abs(cents - 200);
      if (d <= 25) { score++; read.textContent = 'Bine! +' + Math.round(cents) + ' cenți ≈ ' + roOf(i + 1) + '.'; read.className = 'guz-read good'; }
      else { read.textContent = 'Ai ajuns la +' + Math.round(cents) + ' cenți; ținta e circa +200 (±25).'; read.className = 'guz-read bad'; }
      stopV(); sc.textContent = 'Reușite: ' + score + ' din ' + tries;
    };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    S.onLeave(stopV);
    const sc = h('div.muted.small', 'Reușite: 0 din 0');
    host.append(h('div.stage', info, pad, read, sc, h('div.guz-row', h('button.btn', { type: 'button', onclick: () => { newT(); } }, 'Altă coardă'))));
    newT();
  }

  /* ---------- lecții ---------- */
  const MIDS = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  const lessons = [
    { id: 'instrument', title: 'Instrumentul: coarde, punți, unghii', level: 1, minutes: 6,
      html: `<p>Guzheng-ul (în pinyin <em>gǔzhēng</em>) este o citeră chinezească cu coarde ciupite, dintr-o tradiție veche de aproximativ două milenii. Modelele moderne au de obicei <b>21 de coarde</b> (există și alte numere), întinse peste o lungă cutie de rezonanță, adesea din lemn ușor.</p>
<p>Fiecare coardă are propria <b>punte mobilă</b> (în chineză <em>yànzhù</em>). Poziția punții decide înălțimea sunetului. Ea împarte coarda în două părți: dreapta punții (spre tine, zona de ciupit) și stânga punții (zona de apăsat).</p>
<ul><li><b>Mâna dreaptă</b> ciupește și face glissando, de obicei cu „unghii” artificiale (<em>yìjiǎ</em>) lipite pe degete.</li><li><b>Mâna stângă</b> apasă coardele în stânga punții: ridică sunetul, face vibrato, alunecări și ornamente.</li></ul>
<p>În simulator, <b>zona de jos</b> a coardelor (sub marcajul auriu al punții) se ciupește; <b>zona de sus</b> (deasupra punții) se apasă și se trage în jos pentru bend. Încearcă acum: ciupește, apoi alunecă degetul peste mai multe coarde.</p>`,
      demo(el) { css(); const b = Board({ from: 0, to: 14, keys: true }); el.append(h('div.stage', keyPicker(), h('p.muted.small', 'Taste: Q W E R T Y U I O P ciupesc 10 coarde. Zona de sus a unei coarde = apăsare.'), b.el)); } },
    { id: 'acordaj', title: 'Acordajul pentatonic', level: 1, minutes: 7,
      html: `<p>Acordajul standard este <b>pentatonica majoră în Re</b>: Re (D), Mi (E), Fa♯ (F♯), La (A), Si (B), repetată pe mai multe octave, de la Re2 la Re6 (21 de coarde). În notația chineză pe cifre (<em>jiǎnpǔ</em>) aceste cinci trepte sunt <b>1 2 3 5 6</b>.</p>
<p>Pentatonica nu are semitonuri, deci aproape orice combinație de coarde sună plăcut. Mutând punțile poți acorda aceeași coardă în altă tonalitate: apasă butoanele și observă cum se schimbă numele notelor, dar nu și „forma” (1 2 3 5 6).</p>`,
      demo(el) {
        css();
        const chips = h('div.guz-chips'), draw = () => { chips.replaceChildren(); [0, 1, 2, 3, 4, 5].forEach((q) => chips.append(h('span', { onclick: () => pluckAt(MID + q) }, roOf(MID + q), h('small', enOf(MID + q) + ' · ' + jian(MID + q))))); };
        const kp = keyPicker(draw); draw();
        el.append(h('div.stage', kp, chips, h('div.guz-row', h('button.btn.primary', { type: 'button', onclick: () => sweep(MID, MID + 5, 380, null, 0.45) }, 'Ascultă gama'), h('button.btn', { type: 'button', onclick: () => sweep(MID + 5, MID, 380, null, 0.45) }, 'Coboară')), h('p.muted.small', 'Atinge o treaptă ca s-o auzi.')));
      } },
    { id: 'ciupire', title: 'Ciupirea: pulpa degetului, nu doar unghia', level: 1, minutes: 7,
      html: `<p>Mâna dreaptă stă relaxată deasupra coardelor, cu încheietura ușor curbată. Se folosesc de obicei <b>degetul mare, arătătorul, mijlociul și inelarul</b> (cu unghii artificiale). Degetul mare ciupește de obicei în afară/spre tine, celelalte degete în direcții alternante: <em>tehnica exactă o arată profesorul</em>.</p>
<p>Ideea de bază: o mișcare mică, fără încordare în umăr; sunetul trebuie să fie clar și rotund, nu zgomotos. Exercițiu: ciupește pe rând cele cinci trepte 1-2-3-5-6, urmând coarda aprinsă.</p>`,
      demo(el) { css(); guide(el, [5, 6, 7, 8, 9]); } },
    { id: 'alternare', title: 'Alternarea degetelor și pulsul', level: 1, minutes: 8,
      html: `<p>Un sunet curat vine din degete care alternează egal. Pornește metronomul și ciupește în modelul <b>1-2-3-2</b> (patru ciupituri într-o măsură de patru timpi), începând lent (60 BPM).</p>
<p>Ascultă ca fiecare ciupitură să aibă aceeași forță; egalitatea contează mai mult decât viteza.</p>`,
      demo(el) { css(); el.append(S.ui.metronome({ bpm: 60, beats: 4 })); guide(el, [5, 6, 7, 6, 5, 6, 7, 6]); } },
    { id: 'glissando', title: 'Glissando-ul mâinii drepte', level: 2, minutes: 8,
      html: `<p>Glissando-ul (<em>guāzòu</em>) este „semnătura” guzheng-ului: degetul mare sau arătătorul alunecă peste mai multe coarde într-o singură mișcare, urcând sau coborând gama. Pentru că acordajul e pentatonic, orice glissando sună armonios.</p>
<p>Ascultă trei lungimi, apoi trage tu degetul peste coardele de jos (zona de ciupit) din tabla de mai jos. Începe lent: fiecare coardă trebuie să sune distinct.</p>`,
      demo(el) {
        css(); let gap = 60;
        const b = Board({ from: 0, to: 20 });
        const sp = h('input', { type: 'range', min: 20, max: 160, value: gap, 'aria-label': 'Pauza între coarde', oninput: () => { gap = +sp.value; } });
        const g = (a, z) => () => { cleanup(); sweep(a, z, gap, (i) => b.flash(i), 0.4); };
        el.append(h('div.stage', h('div.guz-row', h('button.btn.primary', { type: 'button', onclick: g(5, 10) }, 'Scurt ↑'), h('button.btn', { type: 'button', onclick: g(10, 5) }, 'Scurt ↓'), h('button.btn', { type: 'button', onclick: g(0, 20) }, 'Tot ↑'), h('button.btn', { type: 'button', onclick: g(20, 0) }, 'Tot ↓')), h('label.field', 'Pauza dintre coarde (ms)', sp), b.el));
      } },
    { id: 'tremolo', title: 'Tremoloul (rulada)', level: 2, minutes: 8,
      html: `<p>Tremoloul (<em>yáozhǐ</em>) face dintr-o coardă ciupită un sunet susținut: degetul mare repetă foarte rapid aceeași ciupitură, de obicei 10-15 ori pe secundă, uniform. Pe un instrument cu sunet scurt este felul prin care se „ține” o notă lungă și melodică.</p>
<p>În simulator: alege <b>Tremolo</b> și ține apăsat pe o coardă. Poți schimba viteza. Pe instrumentul real, egalitatea ciupiturilor se antrenează mult timp, cu încheietura relaxată.</p>`,
      demo(el) {
        css(); let mode = 'tremolo';
        const b = Board({ from: 0, to: 14, mode: () => mode });
        const tb = h('button.btn.on', { type: 'button', 'aria-pressed': 'true', onclick: () => { mode = mode === 'tremolo' ? 'pluck' : 'tremolo'; tb.setAttribute('aria-pressed', String(mode === 'tremolo')); tb.classList.toggle('on', mode === 'tremolo'); tb.textContent = mode === 'tremolo' ? 'Mod: tremolo' : 'Mod: ciupire simplă'; } }, 'Mod: tremolo');
        const lab = h('span.num', TR + ' pe secundă');
        const sp = h('input', { type: 'range', min: 6, max: 18, value: TR, 'aria-label': 'Viteza tremoloului', oninput: () => { TR = +sp.value; lab.textContent = TR + ' pe secundă'; } });
        el.append(h('div.stage', h('div.guz-row', tb, sp, lab), b.el));
      } },
    { id: 'apasare', title: 'Mâna stângă: apăsare și bend', level: 2, minutes: 9,
      html: `<p>Apăsând coarda cu mâna stângă, în stânga punții, o întinzi și sunetul crește. Așa se obțin <b>alunecări, vibrato și note „între” trepte</b>, care dau guzheng-ului expresia lui vocală. O apăsare mică ridică sunetul cu câteva zeci de cenți; una mai mare poate trece de un ton (cât de departe depinde de coardă și de instrument; aici e simplificat la 0–200 cenți).</p>
<p>În pentatonica majoră, treptele <b>1→2</b>, <b>2→3</b> și <b>5→6</b> sunt la un ton întreg (200 cenți) una de alta: bend-ul natural de la o treaptă la următoarea. Încearcă în exercițiul de mai jos să ajungi la țintă (±25 cenți).</p>`,
      demo(el) { css(); bendDemo(el); } },
    { id: 'arpegii', title: 'Arpegii și forme de acompaniament', level: 2, minutes: 9,
      html: `<p>Mâna stângă a unui cântăreț poate ține linia melodică, iar mâna dreaptă poate cânta un arpegiu continuu. Un arpegiu simplu: <b>1-3-5-3</b> (adică Re, Fa♯, La, Fa♯ în acordajul standard), pe care îl poți muta apoi pe treptele următoare și în octava de sus.</p>
<p>Exersează două măsuri cu metronomul la 60 BPM, apoi adaugă octava de sus.</p>`,
      demo(el) { css(); el.append(S.ui.metronome({ bpm: 60, beats: 4 })); guide(el, [5, 7, 8, 7, 6, 8, 10, 8]); } },
    { id: 'prima', title: 'Prima piesă: „Lac liniștit”', level: 2, minutes: 10,
      html: `<p>„Lac liniștit” este un motiv <b>original</b>, compus pentru acest curs (nu o piesă tradițională). Folosește doar ciupire, pe treptele 1 2 3 5 6, într-un tempo calm. Ascultă-l, apoi exersează cu coarda aprinsă, în ritmul tău. La final încearcă să-l cânți fără ajutor, cu etichetele ascunse din tabul Antrenament.</p>`,
      demo(el) { css(); pieceWidget(el, PIECES[0]); } },
    { id: 'acordare', title: 'Acordarea: mutarea punții', level: 3, minutes: 10,
      html: `<p>Guzheng-ul se acordă mutând puntea (înălțimea se schimbă și din cheițe, pentru reglaj fin). O punte care face coarda vibrantă mai scurtă o face mai ascuțită; una mai lungă, mai gravă. Se acordă după un ton de referință sau un acordor, apoi se verifică octavele între ele.</p>
<p><b>Atenție:</b> pe un instrument real mută puntea doar după ce ai văzut cum o face profesorul și nu forța coardele. Aici antrenezi urechea: potrivește coarda dezacordată cu referința; când e aproape, auzi „bătăi” tot mai lente între cele două sunete.</p>`,
      demo(el) { css(); tuneDemo(el); } },
  ];

  /* ---------- taburi ---------- */
  function tabCanta(el) {
    css();
    let mode = 'pluck';
    const b = Board({ keys: true, mode: () => mode });
    const mb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { mode = mode === 'tremolo' ? 'pluck' : 'tremolo'; mb.setAttribute('aria-pressed', String(mode === 'tremolo')); mb.textContent = mode === 'tremolo' ? 'Tremolo: pornit' : 'Tremolo: oprit'; } }, 'Tremolo: oprit');
    const oct = (d) => () => { b.kb = clamp(b.kb + d, 0, 11); kbl.textContent = 'Taste Q–P: coardele ' + (b.kb + 1) + '–' + (b.kb + 10); };
    const kbl = h('span.muted.small', 'Taste Q–P: coardele 6–15');
    const g = (a, z) => () => { cleanup(); sweep(a, z, 55, (i) => b.flash(i), 0.4); };
    el.append(h('div.stage',
      keyPicker(),
      h('div.guz-row', mb, h('button.btn', { type: 'button', onclick: g(0, 20) }, 'Glissando ↑'), h('button.btn', { type: 'button', onclick: g(20, 0) }, 'Glissando ↓'), h('button.btn', { type: 'button', onclick: oct(-5) }, '◀ taste'), h('button.btn', { type: 'button', onclick: oct(5) }, 'taste ▶'), kbl),
      b.el,
      h('p.muted.small', 'Jos (sub marcajele aurii ale punților): ciupești; alunecă degetul peste coarde pentru glissando. Sus (deasupra punții): apeși coarda cu mâna stângă și tragi în jos pentru bend. Coardele cu tonica sunt aurii.')));
  }

  function tabAntrenament(el) {
    css();
    const GAMES = [
      { id: 'gaseste', label: 'Găsește coarda' },
      { id: 'ureche', label: 'Ureche: ce notă?' },
      { id: 'glis', label: 'Glissando: sus sau jos?' },
      { id: 'apasat', label: 'Ciupit sau apăsat?' },
    ];
    const nav = h('div.guz-row'), body = h('div.col');
    let cur = null;
    const go = (id) => { cleanup(); cur = id; [...nav.children].forEach((b, i) => b.setAttribute('aria-pressed', String(GAMES[i].id === id))); body.replaceChildren(); ({ gaseste, ureche, glis, apasat })[id](body); };
    GAMES.forEach((g) => nav.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => go(g.id) }, g.label)));
    el.append(h('div.card', h('div.guz-row', nav), body));
    go(S.store.get('guzheng.game', 'gaseste'));
    function finish(host, key, score, total) {
      const prev = best(key); if (score > prev) S.store.set('guzheng.best.' + key, score);
      host.append(h('div.guz-read.' + (score >= total * 0.8 ? 'good' : ''), 'Scor final: ' + score + ' / ' + total + ' · Record: ' + Math.max(prev, score)));
    }
    function gaseste(host) {
      S.store.set('guzheng.game', 'gaseste');
      let r = 0, ok = 0, tgt = 0, first = true, hideOn = true, done = false;
      const ask = h('div.guz-read'), sc = h('div.guz-score');
      const b = Board({ from: 5, to: 14, hide: true, onPlay: (i, z) => { if (done || z !== 'pluck') return; hit(i); } });
      const hb = h('button.btn.on', { type: 'button', 'aria-pressed': 'true', onclick: () => { hideOn = !hideOn; b.setHide(hideOn); hb.setAttribute('aria-pressed', String(hideOn)); hb.classList.toggle('on', hideOn); hb.textContent = hideOn ? 'Etichete ascunse' : 'Etichete vizibile'; } }, 'Etichete ascunse');
      function next() { if (r >= 10) { done = true; ask.textContent = 'Terminat.'; finish(host, 'gaseste', ok, 10); return; } tgt = 5 + ri(10); first = true; ask.textContent = 'Runda ' + (r + 1) + '/10: ciupește ' + full(tgt) + ' (cifra ' + jian(tgt) + ')'; }
      function hit(i) { if (i === tgt) { if (first) ok++; r++; sc.textContent = 'Corecte din prima: ' + ok + ' · Record: ' + best('gaseste'); b.flash(i, 'hit'); next(); } else { first = false; b.flash(i, 'wrong', 250); } }
      host.append(h('div.stage', keyPicker(next), h('div.guz-row', hb, h('button.btn', { type: 'button', onclick: () => go('gaseste') }, 'Reia')), ask, sc, b.el, h('p.muted.small', 'Tonica (cifra 1) e cu auriu. Fără etichete, numără coardele de la ea.')));
      sc.textContent = 'Corecte din prima: 0 · Record: ' + best('gaseste'); next();
    }
    function ureche(host) {
      S.store.set('guzheng.game', 'ureche');
      let r = 0, ok = 0, tgt = 0, locked = false;
      const ask = h('div.guz-read'), res = h('div.guz-read'), sc = h('div.guz-score'), ans = h('div.guz-ans');
      const draw = () => { ans.replaceChildren(); [0, 1, 2, 3, 4].forEach((d) => ans.append(h('button.btn', { type: 'button', onclick: () => pick(d) }, roOf(MID + d), h('small.muted', ' ' + jian(MID + d))))); };
      function next() { if (r >= 10) { ask.textContent = 'Terminat.'; res.textContent = ''; finish(host, 'ureche', ok, 10); locked = true; return; } tgt = ri(5); locked = false; ask.textContent = 'Runda ' + (r + 1) + '/10: ce treaptă ai auzit?'; res.textContent = ''; pluckAt(MID + tgt); }
      function pick(d) { if (locked) return; locked = true; r++; if (d === tgt) { ok++; res.textContent = 'Corect: ' + full(MID + tgt); res.className = 'guz-read good'; } else { res.textContent = 'Era ' + full(MID + tgt); res.className = 'guz-read bad'; } sc.textContent = 'Scor: ' + ok + ' / ' + r + ' · Record: ' + best('ureche'); later(next, 900); }
      host.append(h('div.stage', keyPicker(draw), ask, h('div.guz-row', h('button.btn', { type: 'button', onclick: () => { if (r < 10) pluckAt(MID + tgt); } }, 'Ascultă iar'), h('button.btn', { type: 'button', onclick: () => go('ureche') }, 'Reia')), ans, res, sc));
      draw(); sc.textContent = 'Scor: 0 / 0 · Record: ' + best('ureche'); next();
    }
    function glis(host) {
      S.store.set('guzheng.game', 'glis');
      let r = 0, ok = 0, up = true, locked = true;
      const ask = h('div.guz-read'), res = h('div.guz-read'), sc = h('div.guz-score');
      function play() { const len = 4 + ri(5), a = 3 + ri(10); if (up) sweep(a, a + len, 70, null, 0.4); else sweep(a + len, a, 70, null, 0.4); }
      function next() { if (r >= 10) { ask.textContent = 'Terminat.'; res.textContent = ''; finish(host, 'glis', ok, 10); locked = true; return; } up = Math.random() < 0.5; locked = false; res.textContent = ''; ask.textContent = 'Runda ' + (r + 1) + '/10: glissando-ul urcă sau coboară?'; play(); }
      function pick(u) { if (locked) return; locked = true; r++; if (u === up) { ok++; res.textContent = 'Corect.'; res.className = 'guz-read good'; } else { res.textContent = 'Era ' + (up ? 'în sus' : 'în jos') + '.'; res.className = 'guz-read bad'; } sc.textContent = 'Scor: ' + ok + ' / ' + r + ' · Record: ' + best('glis'); later(next, 1000); }
      host.append(h('div.stage', ask, h('div.guz-ans', h('button.btn', { type: 'button', onclick: () => pick(true) }, 'Urcă ↑'), h('button.btn', { type: 'button', onclick: () => pick(false) }, 'Coboară ↓'), h('button.btn', { type: 'button', onclick: () => { if (!locked) { cleanup(); play(); } } }, 'Ascultă iar'), h('button.btn', { type: 'button', onclick: () => go('glis') }, 'Reia')), res, sc));
      sc.textContent = 'Scor: 0 / 0 · Record: ' + best('glis'); next();
    }
    function apasat(host) {
      S.store.set('guzheng.game', 'apasat');
      let r = 0, ok = 0, bent = false, i = 0, locked = false;
      const ask = h('div.guz-read'), res = h('div.guz-read'), sc = h('div.guz-score');
      function play() { if (bent) { const v = bendVoice(i); later(() => v.setCents(200), 220); later(() => v.stop(), 1500); } else { pluckAt(i); } }
      function next() { if (r >= 10) { ask.textContent = 'Terminat.'; res.textContent = ''; finish(host, 'apasat', ok, 10); locked = true; return; } bent = Math.random() < 0.5; i = rnd([5, 6, 8, 10, 11, 13]); locked = false; res.textContent = ''; ask.textContent = 'Runda ' + (r + 1) + '/10: nota rămâne pe loc sau urcă (apăsare)?'; play(); }
      function pick(b) { if (locked) return; locked = true; r++; if (b === bent) { ok++; res.textContent = 'Corect.'; res.className = 'guz-read good'; } else { res.textContent = 'Era ' + (bent ? 'apăsat (urcă un ton)' : 'ciupit simplu') + '.'; res.className = 'guz-read bad'; } sc.textContent = 'Scor: ' + ok + ' / ' + r + ' · Record: ' + best('apasat'); later(next, 1000); }
      host.append(h('div.stage', ask, h('div.guz-ans', h('button.btn', { type: 'button', onclick: () => pick(false) }, 'Ciupit simplu'), h('button.btn', { type: 'button', onclick: () => pick(true) }, 'Apăsat (urcă)'), h('button.btn', { type: 'button', onclick: () => { if (!locked) { cleanup(); play(); } } }, 'Ascultă iar'), h('button.btn', { type: 'button', onclick: () => go('apasat') }, 'Reia')), res, sc));
      sc.textContent = 'Scor: 0 / 0 · Record: ' + best('apasat'); next();
    }
  }

  function tabPiese(el) {
    css();
    const box = h('div.col');
    el.append(h('div.card', h('p.muted.small', 'Motive originale compuse pentru acest curs (nu piese tradiționale). Ascultă, apoi exersează cu coarda aprinsă.'), h('div.guz-row', ...PIECES.map((P, k) => h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => open(k) }, P.title))), box));
    function open(k) {
      cleanup(); const P = PIECES[k];
      [...el.querySelectorAll('.guz-row button')].forEach((b, q) => b.setAttribute('aria-pressed', String(q === k)));
      box.replaceChildren(h('h3', P.title), h('p.muted.small', P.note + ' · nivel ' + P.level));
      pieceWidget(box, P);
    }
    open(S.store.get('guzheng.piece', 0) % PIECES.length);
  }

  function tabReferinta(el) {
    css();
    const tbl = h('div.scroll-x'), keys = h('div.col');
    const draw = () => {
      const t = h('table.guz-tab', h('thead', h('tr', h('th', 'Nr.'), h('th', 'Nota'), h('th', 'Cifra'), h('th', 'Hz'), h('th', ''))));
      const tb = h('tbody');
      for (let i = 0; i < N; i++) tb.append(h('tr', h('td', String(i + 1)), h('td', full(i)), h('td', jian(i) + (i < 5 ? ' (jos)' : i >= 15 ? ' (sus)' : '')), h('td', freqOf(i).toFixed(1)), h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + full(i), onclick: () => pluckAt(i) }, 'Ascultă'))));
      t.append(tb); tbl.replaceChildren(t);
    };
    const kp = keyPicker(draw); draw();
    keys.append(
      h('div.card.prose', { html: `<h3>Cele 21 de coarde</h3><p>Acordajul standard: pentatonică majoră în Re, de la Re2 la Re6 (4 octave). În cifre: 1 2 3 5 6, repetat. Alege altă tonalitate pentru a muta punțile.</p>` }),
      h('div.card', kp, tbl),
      h('div.card.prose', { html: `<h3>Tehnici pe scurt</h3>
<ul><li><b>Ciupire</b> (mâna dreaptă): o notă; degetul mare, arătătorul, mijlociul, inelarul.</li>
<li><b>Glissando</b> (<em>guāzòu</em>): alunecare peste mai multe coarde.</li>
<li><b>Tremolo</b> (<em>yáozhǐ</em>): ciupire repetată rapid cu degetul mare.</li>
<li><b>Apăsare/bend</b> (mâna stângă): ridică sunetul, face vibrato și alunecări.</li>
<li><b>Acordare:</b> din mutarea punților, reglaj fin din cheițe. Cu profesorul.</li></ul>
<p class="muted small">Simplificări din acest simulator: bend 0–200 cenți, o singură voce pentru apăsare, fără diferențe de lemn sau de unghii.</p>` }));
    el.append(keys);
  }

  S.register({
    id: 'guzheng', name: 'Guzheng', family: 'Coarde',
    tagline: 'Citera chinezească cu punți mobile și glissando-uri line.',
    intro: 'Un instrument cu 21 de coarde acordate pentatonic: ciupești cu mâna dreaptă, alunecă peste coarde și apasă cu mâna stângă pentru a „îndoi” sunetul.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabCanta },
      { id: 'antrenament', label: 'Antrenament', render: tabAntrenament },
      { id: 'piese', label: 'Piese', render: tabPiese },
      { id: 'referinta', label: 'Acordaj și tehnici', render: tabReferinta },
    ],
  });
})();
