/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul FLAUT DE PAN (model didactic: 15 tuburi închise, gama Do major, Do4 … Do6). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date muzicale ---------- */
  const TUBES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'].map((n) => M.midi(n));
  const N = TUBES.length;
  const KEYS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU'];
  const KEY_LABELS = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U'];
  const fq = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const intl = (m) => M.name(m).replace('#', '♯');
  const roN = (m) => M.ro(m);
  const full = (m) => roN(m) + ' (' + intl(m) + ')';
  const lenCm = (m) => 8575 / fq(m); // L = v / (4f), v = 343 m/s, fără corecția de capăt
  const idxOf = (m) => TUBES.indexOf(m);
  const rnd = (n) => Math.floor(Math.random() * n);

  const cfg = Object.assign({ attack: 'tu', air: 1, labels: 'ro' }, S.store.get('flautpan.cfg', {}));
  const saveCfg = () => S.store.set('flautpan.cfg', cfg);

  /* ---------- stil ---------- */
  if (!document.getElementById('flautpan-style')) {
    const st = document.createElement('style'); st.id = 'flautpan-style';
    st.textContent = `
.flautpan-wrap{display:flex;flex-direction:column;gap:6px;min-width:0}
.flautpan-scroll{overflow-x:auto;max-width:100%;padding:4px 2px 8px}
.flautpan-row{display:flex;align-items:flex-start;gap:3px;width:max-content;margin:0 auto;padding:0 4px;touch-action:pan-x;user-select:none;-webkit-user-select:none}
.flautpan-tube{width:40px;flex:0 0 40px;box-sizing:border-box;border-radius:3px 3px 12px 12px;background:linear-gradient(90deg,#b98a3e,#e3c27a 45%,#b98a3e);border:1px solid #6b4a1c;border-top:6px solid #2a1c08;display:flex;flex-direction:column;align-items:center;padding-top:5px;cursor:pointer;color:#2b1d07;font-family:var(--font-body);position:relative}
.flautpan-static .flautpan-tube{cursor:default}
.flautpan-tube b{font-size:.78rem;line-height:1.1;font-weight:700}
.flautpan-tube small{font-size:.62rem;line-height:1.2;font-weight:600;color:#5d4415}
.flautpan-tube.c{background:linear-gradient(90deg,#a9742a,#d9a95a 45%,#a9742a)}
.flautpan-tube.on{background:#fff3cf;border-color:#fff;box-shadow:0 0 10px #e0a443}
.flautpan-tube.good{background:#8fe0b0;border-color:#fff}
.flautpan-tube.bad{background:#f0a094;border-color:#fff}
.flautpan-tube.hint{box-shadow:0 0 0 3px #e0a443}
.flautpan-tube.dim{opacity:.35}
.flautpan-band{height:10px;border-radius:5px;background:#6b4a1c;border:1px solid #3f2a0c;margin:-2px 2px 0;width:calc(100% - 4px)}
.flautpan-big{font-family:var(--font-display);font-weight:800;font-size:clamp(1.6rem,6vw,2.3rem);line-height:1.1;min-height:1.1em}
.flautpan-now{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;min-height:2.6rem}
.flautpan-bar{height:10px;border-radius:5px;background:var(--stage-line);overflow:hidden}
.flautpan-bar>i{display:block;height:100%;width:0;background:#e0a443}
.flautpan-score{display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:600}
.flautpan-score b{font-family:var(--font-display);font-size:1.3rem}
.flautpan-msg{min-height:1.6em;font-weight:600}
.flautpan-msg.ok{color:#8fe0b0}.flautpan-msg.no{color:#f0a094}
.flautpan-chips{display:flex;flex-wrap:wrap;gap:5px}
.flautpan-chip{border:1px solid var(--stage-line);border-radius:6px;padding:2px 7px;font-size:.84rem;font-weight:600;color:var(--stage-ink);min-width:28px;text-align:center}
.flautpan-chip.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.flautpan-chip.done{opacity:.45}
.flautpan-tbl{border-collapse:collapse;font-size:.92rem;width:100%}
.flautpan-tbl th,.flautpan-tbl td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;vertical-align:top}
.flautpan-range{width:100%;min-height:40px}
.flautpan-hold{min-height:64px;font-size:1.05rem;touch-action:none;user-select:none;-webkit-user-select:none}
.flautpan-btnrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.flautpan-btnrow .btn{min-height:40px}
`;
    document.head.append(st);
  }

  /* ---------- timere și sunete cu curățare ---------- */
  const timers = new Set(), held = new Set();
  function clearAll() { timers.forEach(clearTimeout); timers.clear(); held.forEach((v) => v.stop()); held.clear(); }
  function later(fn, ms) { S.onLeave(clearAll); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function hold(v) { S.onLeave(clearAll); held.add(v); return v; }
  function freeV(v) { if (v) { v.stop(); held.delete(v); } }

  /* ---------- sunetul: ton aproape pur (tub închis, armonice impare) + suflu de aer peste muchia tubului ---------- */
  let nbuf = null;
  function noiseBuffer(c) {
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    return nbuf;
  }
  const ATT = { tu: { a: 0.025, chiff: 1 }, du: { a: 0.07, chiff: 0.4 }, hu: { a: 0.17, chiff: 0 } };
  /* blow(midi, {when, dur (null = ținut), gain, attack, air, tone}) */
  function blow(midi, o = {}) {
    const c = A.ctx(), f = fq(midi), t = Math.max(o.when || 0, c.currentTime);
    const at = ATT[o.attack || cfg.attack] || ATT.tu;
    const air = o.air == null ? cfg.air : o.air;
    const g = (o.gain == null ? 1 : o.gain) * Math.min(1.2, Math.pow(520 / f, 0.3));
    const tone = A.tone(f, { partials: [1, 0, 0.18, 0, 0.06, 0, 0.02], when: t, dur: null, gain: 0.34 * g * (o.tone == null ? 1 : Math.max(o.tone, 0.0001)), attack: at.a, release: 0.12, glideFrom: at.chiff ? f * 0.985 : null });
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
    src.buffer = noiseBuffer(c); src.loop = true;
    bp.type = 'bandpass'; bp.frequency.value = f * 1.5; bp.Q.value = 2.2;
    const lvl = 0.32 * g * air;
    ng.gain.setValueAtTime(0, t);
    ng.gain.linearRampToValueAtTime(lvl * (1 + 1.2 * at.chiff), t + Math.max(0.012, at.a * 0.6));
    ng.gain.setTargetAtTime(lvl, t + Math.max(0.012, at.a * 0.6), 0.05);
    src.connect(bp); bp.connect(ng); ng.connect(A.out);
    src.start(t, Math.random());
    let stopped = false;
    const v = {
      stop(when) {
        if (stopped) return; stopped = true;
        const s = Math.max(when || c.currentTime, t + 0.03);
        tone.stop(s); ng.gain.cancelScheduledValues(s); ng.gain.setTargetAtTime(0, s, 0.04); src.stop(s + 0.4);
      },
      setMix(toneMix, airMix) { tone.setGain(0.34 * g * Math.max(toneMix, 0.0001)); ng.gain.cancelScheduledValues(c.currentTime); ng.gain.setTargetAtTime(0.32 * g * airMix, c.currentTime, 0.04); },
    };
    if (o.dur != null) v.stop(t + o.dur);
    return v;
  }

  /* ---------- flautul desenat ---------- */
  /* opts: {from, to, interactive, labels ('ro'|'intl'|'none'), onNote(i, midi), keys} */
  function makeFlute(opts = {}) {
    const from = opts.from || 0, to = opts.to == null ? N - 1 : opts.to;
    const interactive = opts.interactive !== false;
    const labelMode = () => (opts.labels || cfg.labels);
    const wrap = h('div.flautpan-wrap' + (interactive ? '' : '.flautpan-static'));
    const scroll = h('div.flautpan-scroll');
    const row = h('div.flautpan-row', { role: 'group', 'aria-label': 'Tuburile flautului de pan' });
    const els = {}, voices = new Map(), kv = {};
    const pxPerCm = 5.2;
    for (let i = from; i <= to; i++) {
      const m = TUBES[i];
      const e = h('div.flautpan-tube' + (M.name(m, false) === 'C' ? '.c' : ''), { role: 'button', 'aria-label': full(m), 'data-i': i, style: { height: Math.round(lenCm(m) * pxPerCm) + 'px' } });
      els[i] = e; row.append(e);
    }
    function relabel() {
      const lm = labelMode();
      for (const i in els) {
        const m = TUBES[i], e = els[i];
        e.textContent = '';
        if (lm === 'none') continue;
        e.append(h('b', lm === 'intl' ? intl(m) : roN(m)));
        if (lm === 'ro') e.append(h('small', M.name(m)));
        if (opts.keys && i < KEY_LABELS.length) e.append(h('small', { style: { marginTop: 'auto', marginBottom: '6px', opacity: 0.8 } }, KEY_LABELS[i]));
      }
    }
    relabel();
    scroll.append(row);
    wrap.append(scroll);
    const api = { el: wrap, relabel, els };
    function on(i, v) { if (els[i]) els[i].classList.toggle('on', v); }
    function start(i) {
      const v = hold(blow(TUBES[i]));
      on(i, true);
      if (opts.onNote) opts.onNote(i, TUBES[i]);
      return v;
    }
    function tubeAt(x, y) { const e = document.elementFromPoint(x, y); const t = e && e.closest && e.closest('.flautpan-tube'); return t && els[t.dataset.i] === t ? +t.dataset.i : null; }
    function relPtr(pid) { const p = voices.get(pid); if (p) { freeV(p.v); on(p.i, false); voices.delete(pid); } }
    if (interactive) {
      row.addEventListener('pointerdown', (ev) => {
        const i = tubeAt(ev.clientX, ev.clientY); if (i == null) return;
        if (ev.pointerType === 'mouse') { try { row.setPointerCapture(ev.pointerId); } catch (e) {} }
        relPtr(ev.pointerId);
        voices.set(ev.pointerId, { i, v: start(i) });
      });
      row.addEventListener('pointermove', (ev) => {
        const p = voices.get(ev.pointerId); if (!p) return;
        const i = tubeAt(ev.clientX, ev.clientY);
        if (i != null && i !== p.i) { relPtr(ev.pointerId); voices.set(ev.pointerId, { i, v: start(i) }); }
      });
      const up = (ev) => relPtr(ev.pointerId);
      row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up); row.addEventListener('lostpointercapture', up);
    }
    api.play = (i, dur) => { // sună o notă programatic cu evidențiere
      blow(TUBES[i], { dur: (dur || 0.5) / 1000 * 1 });
      on(i, true); later(() => on(i, false), dur || 500);
    };
    api.keyDown = (i) => { if (kv[i] || !els[i]) return; kv[i] = start(i); };
    api.keyUp = (i) => { if (kv[i]) { freeV(kv[i]); on(i, false); delete kv[i]; } };
    api.mark = (i, cls, ms) => { const e = els[i]; if (!e) return; e.classList.add(cls); if (ms) later(() => e.classList.remove(cls), ms); };
    api.clear = () => { for (const i in els) els[i].classList.remove('good', 'bad', 'hint', 'dim'); };
    api.release = () => { voices.forEach((p, pid) => relPtr(pid)); Object.keys(kv).forEach((i) => api.keyUp(+i)); };
    return api;
  }
  const stage = (...kids) => h('div.stage', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, ...kids);

  /* ---------- melodii (notă octavă/durată în timpi) ---------- */
  const parse = (s) => s.trim().split(/\s+/).map((t) => { const [n, d] = t.split('/'); return { m: M.midi(n), d: +d }; });
  const SONGS = [
    { id: 'ode', title: 'Oda bucuriei (Beethoven, fragment)', bpm: 84, note: 'Domeniu public. Tema principală din Simfonia a 9-a.', notes: parse('E4/1 E4/1 F4/1 G4/1 G4/1 F4/1 E4/1 D4/1 C4/1 C4/1 D4/1 E4/1 E4/1.5 D4/.5 D4/2 E4/1 E4/1 F4/1 G4/1 G4/1 F4/1 E4/1 D4/1 C4/1 C4/1 D4/1 E4/1 D4/1.5 C4/.5 C4/2') },
    { id: 'clair', title: 'Au clair de la lune (cântec francez)', bpm: 84, note: 'Cântec tradițional, domeniu public.', notes: parse('C4/1 C4/1 C4/1 D4/1 E4/2 D4/2 C4/1 E4/1 D4/1 D4/1 C4/4') },
    { id: 'mary', title: 'Mary Had a Little Lamb', bpm: 96, note: 'Cântec pentru copii, domeniu public.', notes: parse('E4/1 D4/1 C4/1 D4/1 E4/1 E4/1 E4/2 D4/1 D4/1 D4/2 E4/1 G4/1 G4/2 E4/1 D4/1 C4/1 D4/1 E4/1 E4/1 E4/1 E4/1 D4/1 D4/1 E4/1 D4/1 C4/4') },
    { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', bpm: 92, note: 'Melodie tradițională, domeniu public.', notes: parse('C4/1 C4/1 G4/1 G4/1 A4/1 A4/1 G4/2 F4/1 F4/1 E4/1 E4/1 D4/1 D4/1 C4/2 G4/1 G4/1 F4/1 F4/1 E4/1 E4/1 D4/2 G4/1 G4/1 F4/1 F4/1 E4/1 E4/1 D4/2 C4/1 C4/1 G4/1 G4/1 A4/1 A4/1 G4/2 F4/1 F4/1 E4/1 E4/1 D4/1 D4/1 C4/2') },
    { id: 'motiv', title: 'Motiv original: arpegii pe Do', bpm: 80, note: 'Motiv ORIGINAL scris pentru această școală: arpegii (note de acord) și un salt de octavă.', notes: parse('C4/1 E4/1 G4/1 E4/1 D4/1 F4/1 A4/1 F4/1 E4/1 G4/1 C5/1 G4/1 C5/4') },
  ];

  /* ---------- player de melodie ---------- */
  function songPlayer(song, fl, opts = {}) {
    let bpm = opts.bpm || song.bpm, pos = 0, playing = false, learn = !!opts.learn, errs = 0, tids = [];
    const chips = h('div.flautpan-chips');
    const chipEls = song.notes.map((n, k) => { const c = h('span.flautpan-chip', roN(n.m)); chips.append(c); return c; });
    const msg = h('div.flautpan-msg');
    const bar = h('div.flautpan-bar', h('i'));
    const setPos = (p) => { pos = p; chipEls.forEach((c, k) => { c.classList.toggle('cur', k === p); c.classList.toggle('done', k < p); }); bar.firstChild.style.width = Math.round(100 * p / song.notes.length) + '%'; };
    const showHint = () => { fl.clear(); if (learn && pos < song.notes.length) fl.mark(idxOf(song.notes[pos].m), 'hint'); };
    function stop() { playing = false; tids.forEach(clearTimeout); tids = []; fl.clear(); }
    function playAll() {
      stop(); learn = false; playing = true; msg.textContent = ''; setPos(-1);
      const beat = 60000 / bpm; let t = 80;
      song.notes.forEach((n, k) => {
        const i = idxOf(n.m);
        tids.push(setTimeout(() => { if (!playing) return; setPos(k); blow(n.m, { dur: Math.max(0.15, n.d * beat / 1000 * 0.92) }); fl.mark(i, 'good', Math.max(120, n.d * beat * 0.9)); }, t));
        t += n.d * beat;
      });
      tids.push(setTimeout(() => { playing = false; setPos(song.notes.length); msg.textContent = 'Gata. Acum încearcă tu, în modul „Învață”.'; msg.className = 'flautpan-msg'; }, t + 100));
      S.onLeave(stop);
    }
    function startLearn() { stop(); learn = true; errs = 0; setPos(0); msg.className = 'flautpan-msg'; msg.textContent = 'Apasă tubul marcat cu galben.'; showHint(); S.onLeave(stop); }
    function onNote(i) {
      if (!learn || pos >= song.notes.length) return;
      if (TUBES[i] === song.notes[pos].m) {
        setPos(pos + 1); showHint();
        if (pos >= song.notes.length) { learn = false; fl.clear(); msg.className = 'flautpan-msg ok'; msg.textContent = errs ? 'Terminat, cu ' + errs + (errs === 1 ? ' greșeală.' : ' greșeli.') + ' Mai încearcă pentru zero greșeli.' : 'Terminat fără nicio greșeală!'; if (opts.onDone) opts.onDone(errs); }
      } else { errs++; msg.className = 'flautpan-msg no'; msg.textContent = 'Nu e acela. Caută tubul marcat.'; }
    }
    setPos(-1);
    const el = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
      chips, bar,
      h('div.flautpan-btnrow',
        h('button.btn.primary', { type: 'button', onclick: playAll }, 'Ascultă'),
        h('button.btn', { type: 'button', onclick: startLearn }, 'Învață (apasă tu)'),
        h('button.btn', { type: 'button', onclick: () => { stop(); setPos(-1); msg.textContent = ''; } }, 'Oprește'),
        h('label.small', { style: { display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--stage-ink)' } }, 'Tempo',
          h('input.flautpan-range', { type: 'range', min: 50, max: 130, value: bpm, 'aria-label': 'Tempo', style: { width: '130px' }, oninput: (e) => { bpm = +e.target.value; tempoL.textContent = bpm; } }), h('span.num', { style: { minWidth: '2ch' } }, '')),
      ), msg);
    const tempoL = el.querySelector('.flautpan-btnrow label span'); tempoL.textContent = bpm;
    return { el, onNote, stop };
  }

  /* ---------- joc: antrenament cu număr de runde ---------- */
  const ROUNDS = 10;
  function recKey(k) { return 'flautpan.rec.' + k; }

  /* ================== TAB: CÂNTĂ ================== */
  function tabCanta(el) {
    const now = h('div.flautpan-big', '—'), sub = h('span.muted.small', { style: { color: 'var(--stage-ink)', opacity: 0.8 } }, 'Apasă un tub sau o tastă.');
    const fl = makeFlute({ keys: true, onNote(i, m) { now.textContent = full(m); sub.textContent = Math.round(fq(m)) + ' Hz · tub de ~' + lenCm(m).toFixed(1).replace('.', ',') + ' cm'; } });
    const mk = (label, key, val) => h('button.btn', { type: 'button', 'aria-pressed': String(cfg[key] === val), onclick: (e) => { cfg[key] = val; saveCfg(); [...e.target.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.target))); fl.relabel(); } }, label);
    const airRange = h('input.flautpan-range', { type: 'range', min: 0, max: 2, step: 0.05, value: cfg.air, 'aria-label': 'Cantitatea de aer', oninput: (e) => { cfg.air = +e.target.value; saveCfg(); } });
    el.append(
      h('div.stage', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
        h('div.flautpan-now', now, sub),
        fl.el,
        h('p.small', { style: { color: 'var(--stage-ink)', opacity: 0.8, margin: 0 } }, 'Tuburile cele mai lungi (stânga) dau sunetele grave. Trage degetul sau mouse-ul peste tuburi pentru glissando. Tastatura: rândul A S D F G H J K = Do4 … Do5, rândul Q W E R T Y U = Re5 … Do6.')),
      h('div.card', { style: { marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' } },
        h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, h('span.small.muted', { style: { fontWeight: 600 } }, 'Atac (cum începi nota):'),
          mk('Tu (tare)', 'attack', 'tu'), mk('Du (moale)', 'attack', 'du'), mk('Hu (foarte lin)', 'attack', 'hu')),
        h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, h('span.small.muted', { style: { fontWeight: 600 } }, 'Nume pe tuburi:'),
          mk('Do Re Mi', 'labels', 'ro'), mk('C D E', 'labels', 'intl'), mk('Ascunse', 'labels', 'none')),
        h('label.field', h('span.small.muted', { style: { fontWeight: 600 } }, 'Aer în sunet (0 = ton curat, mai mult = suflat, ca la începători)'), airRange)));
    const down = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const i = KEYS.indexOf(e.code); if (i >= 0) { e.preventDefault(); fl.keyDown(i); } };
    const up = (e) => { const i = KEYS.indexOf(e.code); if (i >= 0) fl.keyUp(i); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    S.onLeave(() => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); fl.release(); });
  }

  /* ================== TAB: ANTRENAMENT ================== */
  function tabAntrenament(el) {
    // --- joc 1: găsește tubul ---
    const g1 = { mode: 'nume', round: 0, score: 0, target: -1, answered: true, last: -1 };
    const fl1 = makeFlute({ labels: 'none', onNote: (i) => answer1(i) });
    const msg1 = h('div.flautpan-msg'), ask1 = h('div.flautpan-big', 'Apasă „Începe”'), sc1 = h('div.flautpan-score');
    const rec1 = () => S.store.get(recKey('g1.' + g1.mode), 0);
    const upd1 = () => { sc1.textContent = ''; sc1.append(h('span', 'Rundă ', h('b.num', Math.min(g1.round, ROUNDS) + '/' + ROUNDS)), h('span', 'Scor ', h('b.num', g1.score)), h('span', 'Record ', h('b.num', rec1()))); };
    function next1() {
      fl1.clear();
      if (g1.round >= ROUNDS) {
        const best = rec1(); if (g1.score > best) { S.store.set(recKey('g1.' + g1.mode), g1.score); msg1.textContent = 'Record nou: ' + g1.score + ' din ' + ROUNDS + '!'; } else msg1.textContent = 'Rezultat: ' + g1.score + ' din ' + ROUNDS + '.';
        msg1.className = 'flautpan-msg ok'; ask1.textContent = 'Gata'; g1.answered = true; g1.target = -1; upd1(); return;
      }
      let t; do { t = rnd(N); } while (t === g1.last); g1.last = t; g1.target = t; g1.answered = false; g1.round++;
      ask1.textContent = g1.mode === 'nume' ? 'Găsește: ' + full(TUBES[t]) : 'Ascultă și găsește tubul';
      msg1.className = 'flautpan-msg'; msg1.textContent = '';
      if (g1.mode === 'sunet') blow(TUBES[t], { dur: 0.9 });
      upd1();
    }
    function answer1(i) {
      if (g1.answered || g1.target < 0) return;
      g1.answered = true;
      if (i === g1.target) { g1.score++; fl1.mark(i, 'good'); msg1.className = 'flautpan-msg ok'; msg1.textContent = 'Corect!'; later(next1, 700); }
      else { fl1.mark(i, 'bad'); fl1.mark(g1.target, 'hint'); msg1.className = 'flautpan-msg no'; msg1.textContent = 'Era ' + full(TUBES[g1.target]) + '.'; later(next1, 1500); }
      upd1();
    }
    const start1 = () => { clearAll(); g1.round = 0; g1.score = 0; g1.last = -1; g1.answered = true; next1(); };
    const modeBtn = (label, v) => h('button.btn', { type: 'button', 'aria-pressed': String(g1.mode === v), onclick: (e) => { g1.mode = v; [...e.target.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.target))); g1.round = 0; g1.score = 0; g1.target = -1; ask1.textContent = 'Apasă „Începe”'; msg1.textContent = ''; fl1.clear(); upd1(); } }, label);
    upd1();

    // --- joc 2: mai sus sau mai jos ---
    const g2 = { hard: false, round: 0, score: 0, a: 0, b: 0, ok: false };
    const msg2 = h('div.flautpan-msg'), ask2 = h('div.flautpan-big', 'Apasă „Începe”'), sc2 = h('div.flautpan-score');
    const rec2 = () => S.store.get(recKey('g2.' + (g2.hard ? 'greu' : 'usor')), 0);
    const upd2 = () => { sc2.textContent = ''; sc2.append(h('span', 'Rundă ', h('b.num', Math.min(g2.round, ROUNDS) + '/' + ROUNDS)), h('span', 'Scor ', h('b.num', g2.score)), h('span', 'Record ', h('b.num', rec2()))); };
    const up = h('button.btn.primary', { type: 'button', disabled: true, onclick: () => ans2(true) }, 'Al doilea e mai sus');
    const dn = h('button.btn.primary', { type: 'button', disabled: true, onclick: () => ans2(false) }, 'Al doilea e mai jos');
    const again = h('button.btn', { type: 'button', disabled: true, onclick: () => playPair() }, 'Ascultă din nou');
    function playPair() { blow(TUBES[g2.a], { dur: 0.7 }); later(() => blow(TUBES[g2.b], { dur: 0.7 }), 850); }
    function next2() {
      if (g2.round >= ROUNDS) {
        const best = rec2(); if (g2.score > best) { S.store.set(recKey('g2.' + (g2.hard ? 'greu' : 'usor')), g2.score); msg2.textContent = 'Record nou: ' + g2.score + ' din ' + ROUNDS + '!'; } else msg2.textContent = 'Rezultat: ' + g2.score + ' din ' + ROUNDS + '.';
        msg2.className = 'flautpan-msg ok'; ask2.textContent = 'Gata'; up.disabled = dn.disabled = again.disabled = true; upd2(); return;
      }
      const maxGap = g2.hard ? 2 : 7, minGap = g2.hard ? 1 : 3;
      let a, b; do { a = rnd(N); const gap = minGap + rnd(maxGap - minGap + 1) * (Math.random() < 0.5 ? 1 : -1); b = a + gap; } while (b < 0 || b >= N || a === b);
      g2.a = a; g2.b = b; g2.round++; g2.ok = true; up.disabled = dn.disabled = again.disabled = false;
      ask2.textContent = 'Ascultă două sunete'; msg2.className = 'flautpan-msg'; msg2.textContent = ''; upd2(); playPair();
    }
    function ans2(isUp) {
      if (!g2.ok) return; g2.ok = false; up.disabled = dn.disabled = true;
      const right = (g2.b > g2.a) === isUp;
      if (right) { g2.score++; msg2.className = 'flautpan-msg ok'; msg2.textContent = 'Corect: ' + roN(TUBES[g2.a]) + ' → ' + roN(TUBES[g2.b]) + '.'; }
      else { msg2.className = 'flautpan-msg no'; msg2.textContent = 'Nu. Era ' + roN(TUBES[g2.a]) + ' → ' + roN(TUBES[g2.b]) + '.'; }
      upd2(); later(next2, 1400);
    }
    const start2 = () => { clearAll(); g2.round = 0; g2.score = 0; next2(); };
    const lvlBtn = (label, hard) => h('button.btn', { type: 'button', 'aria-pressed': String(g2.hard === hard), onclick: (e) => { g2.hard = hard; [...e.target.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.target))); upd2(); } }, label);
    upd2();

    el.append(
      h('div.card', h('h3', 'Joc 1: Găsește tubul'), h('p.muted.small', 'Tuburile nu au nume. Fie ți se dă numele notei, fie auzi sunetul; apasă tubul potrivit. Tuburile mai lungi sună mai grav.'),
        h('div.flautpan-btnrow', modeBtn('Citesc numele', 'nume'), modeBtn('Aud sunetul', 'sunet'), h('button.btn.primary', { type: 'button', onclick: start1 }, 'Începe'))),
      stage(ask1, fl1.el, msg1, sc1),
      h('div.card', { style: { marginTop: '16px' } }, h('h3', 'Joc 2: Mai sus sau mai jos?'), h('p.muted.small', 'Auzi două sunete la rând. Spune dacă al doilea e mai sus sau mai jos decât primul. Pe „Greu” sunetele sunt aproape unul de altul.'),
        h('div.flautpan-btnrow', lvlBtn('Ușor', false), lvlBtn('Greu', true), h('button.btn.primary', { type: 'button', onclick: start2 }, 'Începe'))),
      stage(ask2, h('div.flautpan-btnrow', up, dn, again), msg2, sc2));
    S.onLeave(() => fl1.release());
  }

  /* ================== TAB: MELODII ================== */
  function tabMelodii(el) {
    let cur = S.store.get('flautpan.song', SONGS[0].id);
    if (!SONGS.some((s) => s.id === cur)) cur = SONGS[0].id;
    const body = h('div');
    const done = () => S.store.get('flautpan.songs', {});
    function show() {
      body.textContent = '';
      const song = SONGS.find((s) => s.id === cur);
      let pl;
      const fl = makeFlute({ onNote: (i) => pl && pl.onNote(i) });
      pl = songPlayer(song, fl, { onDone(err) { const d = done(); if (d[song.id] == null || err < d[song.id]) { d[song.id] = err; S.store.set('flautpan.songs', d); } list(); } });
      S.onLeave(() => { pl.stop(); fl.release(); });
      body.append(h('div.card', h('h3', song.title), h('p.muted.small', song.note + ' Notele sunt pe tuburile unui flaut în Do major, Do4 … Do6. Notele lungi au două sau patru timpi.')),
        stage(pl.el, fl.el));
    }
    const listBox = h('div.flautpan-btnrow', { style: { marginBottom: '12px' } });
    function list() {
      listBox.textContent = '';
      const d = done();
      SONGS.forEach((s) => listBox.append(h('button.btn', { type: 'button', 'aria-pressed': String(s.id === cur), onclick: () => { cur = s.id; S.store.set('flautpan.song', cur); list(); show(); } }, s.title.split(' (')[0].split(':')[0] + (d[s.id] === 0 ? ' ✓' : ''))));
    }
    list(); show();
    el.append(h('p.muted', 'Ascultă melodia, apoi apasă „Învață”: tubul următor se aprinde, tu îl cânți. Semnul ✓ apare când ai terminat o melodie fără greșeli.'), listBox, body);
  }

  /* ================== TAB: REFERINȚE ================== */
  function tabReferinte(el) {
    const rows = TUBES.map((m, i) => h('tr', h('td.num', String(i + 1)), h('td', h('b', roN(m)), ' (' + intl(m) + ')'), h('td.num', fq(m).toFixed(1).replace('.', ',') + ' Hz'), h('td.num', lenCm(m).toFixed(1).replace('.', ',') + ' cm')));
    const fl = makeFlute({ labels: 'ro' });
    el.append(
      h('div.card', h('h3', 'Tuburile modelului din aplicație'),
        h('p.muted.small', 'Model didactic: 15 tuburi, gama Do major (fără diezi), de la Do4 la Do6. Flautul de pan real există în multe formate (de la 8 la peste 25 de tuburi, în game diferite): verifică ce ai în mână. Lungimile de mai jos sunt teoretice, calculate cu viteza sunetului de 343 m/s; un instrument real are tuburile puțin mai scurte din cauza „corecției de capăt” (depinde de diametru) și se acordă la final.'),
        h('div.scroll-x', h('table.flautpan-tbl', h('thead', h('tr', h('th', '#'), h('th', 'Nota'), h('th', 'Frecvență'), h('th', 'Lungime teoretică'))), h('tbody', rows)))),
      h('div.card', { style: { marginTop: '12px' } }, h('h3', 'Fizica tubului închis'),
        h('p', 'Tubul are un capăt închis (jos) și unul deschis (sus, unde sufli). Un astfel de tub rezonează la frecvența f = v / (4·L), unde v ≈ 343 m/s (aer la ~20 °C) și L e lungimea. Dublezi lungimea: sunetul coboară o octavă. Reducând-o la jumătate: urcă o octavă.'),
        h('p', 'Un tub închis produce doar armonicele impare (1, 3, 5…), de aceea sunetul e curat, aproape ca de „fluier”, cu o notă de suflu. Pentru nota următoare din gamă ai nevoie de alt tub, nu de alte degete: de aceea flautul de pan nu are găuri.'),
        h('p.muted.small', 'Temperatura aerului schimbă puțin înălțimea (mai cald = mai sus). Detaliu de acordaj fin: întreabă un profesor.')),
      h('div.card', { style: { marginTop: '12px' } }, h('h3', 'Game pe acest flaut'),
        h('p', h('b', 'Do major: '), 'Do – Re – Mi – Fa – Sol – La – Si – Do. Pe model: tuburile 1 … 8 (Do4 … Do5), apoi 8 … 15 (Do5 … Do6).'),
        h('p', h('b', 'La minor natural (relativa): '), 'La – Si – Do – Re – Mi – Fa – Sol – La, aceleași tuburi, începând de la La4 (tubul 6) sau La5 (tubul 13).'),
        h('p', h('b', 'Alte game (Sol major, Re major…): '), 'cer sunete cu diez (de ex. Fa♯), pe care un flaut diatonic în Do nu le are. Se folosește un flaut acordat în gama respectivă. Cu tuburile cromatice (două rânduri) se pot cânta toate, dar acela e alt instrument, mai avansat.'),
        h('div.stage', { style: { marginTop: '8px' } }, fl.el)),
      h('div.card', { style: { marginTop: '12px' } }, h('h3', 'Probleme frecvente la ambușură'),
        h('ul', h('li', h('b', 'Aud doar aer, fără ton: '), 'jetul de aer nu lovește muchia tubului. Schimbă puțin unghiul buzei inferioare, apropie buzele de tub și sufli mai concentrat.'),
          h('li', h('b', 'Sunet slab și „găunos”: '), 'sufli prea slab sau prea mult peste tub. Apropie jetul și sufli mai ferm, nu mai tare.'),
          h('li', h('b', 'Sună și tubul vecin: '), 'jetul e prea larg sau flautul e prea apropiat de buze. Țintește un singur tub, cu un jet îngust.'),
          h('li', h('b', 'Amețeală: '), 'sufli prea mult la început. Fă pauze și respiră normal între fraze.'),
          h('li', h('b', 'Notele de sus nu ies: '), 'tuburile scurte cer un jet mai îngust și mai rapid; schimbă ușor unghiul, nu apăsa buzele pe tub.'))),
      h('div.card', { style: { marginTop: '12px' } }, h('h3', 'Îngrijire'),
        h('p.muted.small', 'Ferește flautul de umezeală îndelungată și de loviri; șterge-l uscat după cântat. Pentru dopurile de jos și acordaj urmează indicațiile producătorului sau ale profesorului, nu forța dopurile.')));
  }

  /* ================== LECȚII ================== */
  const miniFlute = (el, from, to, extra) => { const f = makeFlute(Object.assign({ from, to }, extra || {})); el.append(h('div.stage', f.el)); S.onLeave(() => f.release()); return f; };
  const lessons = [
    { id: 'ce-este', title: 'Ce este flautul de pan', level: 1, minutes: 5,
      html: '<p>Flautul de pan este un șir de tuburi de lungimi diferite, <b>închise la un capăt</b> și legate între ele (în forma clasică, în rând). Fiecare tub dă o singură notă: nu ai degete de coordonat, ci o <b>poziție</b> în care sufli.</p><p>Tuburile se fac din stuf (trestie), bambus, lemn sau plastic. Instrumentul există, în forme apropiate, în multe culturi, inclusiv în tradiția românească (nai). Aici folosim un model didactic cu 15 tuburi în Do major. Încearcă-l: tuburile lungi sună grav, cele scurte sună acut.</p>',
      demo(el) { miniFlute(el, 0, N - 1); } },
    { id: 'postura', title: 'Poziția corpului și ținerea', level: 1, minutes: 5,
      html: '<p>Stai drept, cu umerii relaxați și bărbia nici ridicată, nici lăsată. Ține flautul cu ambele mâini, <b>tuburile cele mai lungi spre stânga</b>, cu gura tuburilor în fața buzelor, aproape orizontal.</p><ul><li>Mâinile susțin flautul sub tuburi, fără să strângă.</li><li>Capul și gâtul rămân relaxate; mutarea dintr-un tub în altul se face din <b>mișcarea ușoară a capului sau a instrumentului</b>, nu a gâtului.</li><li>Cotul stâng și cel drept stau liber, nu lipite de corp.</li></ul><p class="muted small">Unii cântăreți țin flautul puțin înclinat; găsește poziția comodă, ideal cu un profesor.</p>' },
    { id: 'ambusura', title: 'Ambușura: aerul peste tub', level: 1, minutes: 8,
      html: '<p>Sunetul apare când un <b>jet subțire de aer</b> trece peste muchia tubului, ca atunci când sufli peste gura unei sticle. Aerul nu trebuie suflat în tub, ci <b>peste</b> marginea lui, spre peretele opus.</p><ol><li>Buzele ușor întinse, ca într-un „fu” mic, cu un orificiu îngust.</li><li>Buza inferioară atinge marginea tubului; țintește aerul spre muchia opusă.</li><li>Sufli calm și constant, nu forțat.</li></ol><p>Mai jos ai simulat „dozajul” de aer: la zero, auzi un ton curat; în dreapta, un sunet tot mai suflat (ca la începători).</p>',
      demo(el) {
        const f = makeFlute({ from: 4, to: 4 });
        let v = null;
        const range = h('input.flautpan-range', { type: 'range', min: 0, max: 2.4, step: 0.05, value: 0.4, 'aria-label': 'Aer', oninput: (e) => { if (v) v.setMix(Math.max(0.05, 1.6 - +e.target.value * 0.6), +e.target.value); } });
        const btn = h('button.btn.primary.flautpan-hold', { type: 'button', 'aria-label': 'Ține apăsat ca să sufli' }, 'Ține apăsat și mută cursorul');
        const go = (e) => { e.preventDefault(); if (v) return; const a = +range.value; v = hold(blow(TUBES[4], { air: a, tone: Math.max(0.05, 1.6 - a * 0.6) })); btn.classList.add('on'); f.els[4].classList.add('on'); };
        const stop = () => { if (v) { freeV(v); v = null; btn.classList.remove('on'); f.els[4].classList.remove('on'); } };
        btn.addEventListener('pointerdown', go); btn.addEventListener('pointerup', stop); btn.addEventListener('pointercancel', stop); btn.addEventListener('pointerleave', stop);
        el.append(h('div.stage', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, f.el, h('label.field', h('span.small', { style: { color: 'var(--stage-ink)' } }, 'Aer'), range), btn));
        S.onLeave(stop);
      } },
    { id: 'prima-nota', title: 'Prima notă și susținerea ei', level: 1, minutes: 6,
      html: '<p>Începe cu un tub mijlociu (de ex. Sol4). Sufli încet un „du” și <b>ții nota</b> cât poți, cu aerul constant. Scopul nu e volumul, ci să fie liniștită și egală.</p><p>Ține apăsat butonul de mai jos: bara arată cât timp ai susținut nota. Încearcă să ajungi la 8 secunde, fără să obosești.</p>',
      demo(el) {
        const f = makeFlute({ from: 4, to: 4 });
        const bar = h('div.flautpan-bar', h('i')), t = h('div.flautpan-big', '0,0 s');
        let v = null, t0 = 0, raf = 0;
        const tick = () => { const s = (performance.now() - t0) / 1000; t.textContent = s.toFixed(1).replace('.', ',') + ' s'; bar.firstChild.style.width = Math.min(100, s / 8 * 100) + '%'; raf = requestAnimationFrame(tick); };
        const btn = h('button.btn.primary.flautpan-hold', { type: 'button' }, 'Ține apăsat: Sol (G4)');
        const stop = () => { if (v) { freeV(v); v = null; cancelAnimationFrame(raf); f.els[4].classList.remove('on'); } };
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (v) return; v = hold(blow(TUBES[4], { attack: 'du' })); t0 = performance.now(); f.els[4].classList.add('on'); tick(); });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => btn.addEventListener(n, stop));
        el.append(h('div.stage', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, f.el, t, bar, btn));
        S.onLeave(() => { stop(); });
      } },
    { id: 'lungime', title: 'Lungimea tubului și înălțimea', level: 1, minutes: 6,
      html: '<p>Tubul închis rezonează la f = v / (4L). Deci <b>tubul de două ori mai scurt sună cu o octavă mai sus</b>. Pe modelul nostru, Do4 are un tub teoretic de ~32,8 cm, iar Do5 ~16,4 cm.</p><p>Compară în demo: apasă pe cele două tuburi Do și apoi pe Sol, care e între ele.</p>',
      demo(el) {
        const f = makeFlute({ from: 0, to: 7 });
        el.append(h('div.stage', f.el, h('p.small', { style: { color: 'var(--stage-ink)', margin: '8px 0 0' } }, 'Do4 ≈ 32,8 cm · Do5 ≈ 16,4 cm (jumătate: octavă mai sus).')));
        S.onLeave(() => f.release());
      } },
    { id: 'gama-do', title: 'Gama Do major pe tuburi', level: 1, minutes: 8,
      html: '<p>Gama Do major are pași de tonuri și semitonuri: Do-Re-Mi-Fa-Sol-La-Si-Do. Pe flautul nostru toate sunt tuburi alăturate. Cântă încet, cu „du”, fiecare notă egal de lungă, pe o singură respirație pentru patru note.</p><p>Apasă „Ascultă gama”, apoi cântă-o tu.</p>',
      demo(el) {
        const f = makeFlute({ from: 0, to: 7 });
        const go = h('button.btn.primary', { type: 'button', onclick: () => { for (let k = 0; k < 8; k++) later(() => f.play(k, 380), 120 + k * 450); for (let k = 6; k >= 0; k--) later(() => f.play(k, 380), 120 + (14 - k) * 450); } }, 'Ascultă gama (urcă și coboară)');
        el.append(h('div.stage', f.el, go)); S.onLeave(() => f.release());
      } },
    { id: 'salturi', title: 'Salturi, note repetate, glissando', level: 2, minutes: 8,
      html: '<p>Pe flautul de pan treci de la un tub la altul <b>mutând instrumentul (sau capul) în lateral</b>, fără să oprești aerul dacă vrei legato. La salturi (de ex. Do → Sol) țintește de dinainte tubul, cu privirea.</p><ul><li>Note repetate: pornește fiecare cu „tu” scurt.</li><li>Glissando: poți trage degetul peste tuburi în demo ca să auzi scara completă.</li></ul><p>Cântă exercițiul Do-Mi-Sol-Mi-Do (arpegiu de Do major) de 5 ori, în tempo lent.</p>',
      demo(el) { const f = miniFlute(el, 0, 7); el.append(h('button.btn', { type: 'button', style: { marginTop: '8px' }, onclick: () => [0, 2, 4, 2, 0, 4, 7].forEach((k, n) => later(() => f.play(k, 400), 100 + n * 520)) }, 'Ascultă arpegiul')); } },
    { id: 'articulare', title: 'Articulare și respirație', level: 2, minutes: 8,
      html: '<p>Articularea se face cu limba, ca pronunțând silabe: <b>tu</b> (clar, cu un mic „pocnet” de aer), <b>du</b> (mai moale), <b>hu</b> (fără atac, foarte lin). Respirația: inspiri pe nas și gură, jos, în abdomen, la sfârșitul unei fraze muzicale, nu în mijloc.</p><p>Alege atacul și cântă aceeași notă de câteva ori.</p>',
      demo(el) {
        const f = makeFlute({ from: 4, to: 4 });
        const row = h('div.flautpan-btnrow');
        ['tu', 'du', 'hu'].forEach((a) => row.append(h('button.btn', { type: 'button', onclick: () => { cfg.attack = a; saveCfg(); blow(TUBES[4], { dur: 0.45, attack: a }); f.mark(4, 'on', 450); } }, 'Atac „' + a + '”')));
        el.append(h('div.stage', f.el, row));
      } },
    { id: 'prima-piesa', title: 'Prima melodie: Au clair de la lune', level: 2, minutes: 10,
      html: '<p>Melodia are doar note de la Do la Mi și are ritm simplu. Ascultă, apoi învață-o pe bucăți: Do-Do-Do-Re / Mi-Re / Do-Mi-Re-Re / Do. Notele lungi țin două sau patru timpi.</p>',
      demo(el) { const song = SONGS[1]; let pl; const f = makeFlute({ onNote: (i) => pl && pl.onNote(i) }); pl = songPlayer(song, f); el.append(h('div.stage', pl.el, f.el)); S.onLeave(() => { pl.stop(); f.release(); }); } },
    { id: 'oda', title: 'Oda bucuriei', level: 2, minutes: 10,
      html: '<p>Tema din Simfonia a 9-a de Beethoven e construită din pași apropiați, perfectă pentru flaut de pan. Atenție la ritmul punctat din frază: „Mi (1,5 timpi) Re (jumătate) Re (2 timpi)”. Învață-o pe jumătăți, apoi lipește fraza.</p>',
      demo(el) { const song = SONGS[0]; let pl; const f = makeFlute({ onNote: (i) => pl && pl.onNote(i) }); pl = songPlayer(song, f); el.append(h('div.stage', pl.el, f.el)); S.onLeave(() => { pl.stop(); f.release(); }); } },
    { id: 'exersare', title: 'Cum exersezi eficient', level: 3, minutes: 6,
      html: '<p>Plan scurt, de 15 minute: 3 min note lungi (susținere), 4 min gama Do major lent, 6 min o melodie din tabul „Melodii” (învățată pe fraze), 2 min joc de recunoaștere în „Antrenament”.</p><ul><li>Exersează puțin în fiecare zi, mai bine decât mult într-o singură zi.</li><li>Oprește-te când obosești sau amețești.</li><li>La dureri de buze sau gât: pauză și, dacă persistă, cere sfatul unui profesor.</li></ul><p class="muted small">Pentru ambușură, acordaj și repertoriu avansat (în special alte game) lucrează cu un profesor: aici avem un model simplificat.</p>' },
  ];

  S.register({
    id: 'flautpan', name: 'Flaut de pan', family: 'Suflători',
    tagline: 'Tuburi închise, aer peste muchie: o notă pe tub.',
    intro: 'Flautul de pan are câte un tub pentru fiecare notă; înveți ambușura, gama Do major și primele melodii pe un model cu 15 tuburi.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabCanta },
      { id: 'antrenament', label: 'Antrenament', render: tabAntrenament },
      { id: 'melodii', label: 'Melodii', render: tabMelodii },
      { id: 'game', label: 'Tuburi și game', render: tabReferinte },
    ],
  });
})();
