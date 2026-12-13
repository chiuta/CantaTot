/* SPDX-License-Identifier: Apache-2.0 */
/* Charango — modul de instrument pentru „Școala de instrumente”. De sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Acordaj natural, în ordinea perechilor: Sol4 Do5 Mi5 La4 Mi5 (reentrant: La4 e mai jos decât Mi5)
  const OPEN = [67, 72, 76, 69, 76];
  const CN = ['Sol', 'Do', 'Mi', 'La', 'Mi'];
  const ro = (m) => M.ro(m);
  const full = (m) => ro(m) + ' (' + M.name(m) + ')';
  const at = (c, f) => OPEN[c] + f;
  const MAXF = 12;

  // frets în ordinea perechilor Sol-Do-Mi-La-Mi
  const CHORDS = [
    { id: 'C', short: 'Do', ro: 'Do major', type: 'maj', frets: [0, 0, 0, 3, 0] },
    { id: 'G', short: 'Sol', ro: 'Sol major', type: 'maj', frets: [0, 2, 3, 2, 3] },
    { id: 'D', short: 'Re', ro: 'Re major', type: 'maj', frets: [2, 2, 2, 0, 2] },
    { id: 'A', short: 'La', ro: 'La major', type: 'maj', frets: [2, 1, 0, 0, 0] },
    { id: 'E', short: 'Mi', ro: 'Mi major', type: 'maj', frets: [1, 4, 0, 2, 0] },
    { id: 'F', short: 'Fa', ro: 'Fa major', type: 'maj', frets: [2, 0, 1, 0, 1] },
    { id: 'Am', short: 'La m', ro: 'La minor', type: 'min', frets: [2, 0, 0, 0, 0] },
    { id: 'Dm', short: 'Re m', ro: 'Re minor', type: 'min', frets: [2, 2, 1, 0, 1] },
    { id: 'Em', short: 'Mi m', ro: 'Mi minor', type: 'min', frets: [0, 4, 3, 2, 0] },
    { id: 'G7', short: 'Sol7', ro: 'Sol septimă', type: '7', frets: [0, 2, 1, 2, 1] },
    { id: 'C7', short: 'Do7', ro: 'Do septimă', type: '7', frets: [0, 0, 0, 1, 0] },
    { id: 'E7', short: 'Mi7', ro: 'Mi septimă', type: '7', frets: [1, 2, 0, 2, 0] },
  ];
  const chord = (id) => CHORDS.find((c) => c.id === id);
  const TYPE = { maj: 'Majore', min: 'Minore', 7: 'De septimă' };
  const chordNotes = (c) => c.frets.map((f, i) => ro(at(i, f))).join(' · ');

  const SCALES = {
    maj: { n: 'Major', iv: [0, 2, 4, 5, 7, 9, 11] },
    min: { n: 'Minor natural', iv: [0, 2, 3, 5, 7, 8, 10] },
    pmin: { n: 'Pentatonică minoră', iv: [0, 3, 5, 7, 10] },
    pmaj: { n: 'Pentatonică majoră', iv: [0, 2, 4, 7, 9] },
  };

  // Jetoane „<pereche 1-5>.<tastă>[:bătăi]”
  const SONGS = [
    { id: 'oda', title: 'Odă bucuriei', by: 'L. van Beethoven, Simfonia a IX-a (1824), transpusă în Do major', bpm: 92, beats: 4,
      src: '3.0 3.0 3.1 3.3 3.3 3.1 3.0 2.2 2.0 2.0 2.2 3.0 3.0:1.5 2.2:.5 2.2:2 ' +
           '3.0 3.0 3.1 3.3 3.3 3.1 3.0 2.2 2.0 2.0 2.2 3.0 2.2:1.5 2.0:.5 2.0:2' },
    { id: 'frere', title: 'Frère Jacques (Frate Ioane)', by: 'canon tradițional francez, în Do major', bpm: 100, beats: 4,
      src: '2.0 2.2 3.0 2.0 2.0 2.2 3.0 2.0 3.0 3.1 3.3:2 3.0 3.1 3.3:2 ' +
           '3.3:.5 3.5:.5 3.3:.5 3.1:.5 3.0 2.0 3.3:.5 3.5:.5 3.3:.5 3.1:.5 3.0 2.0 2.0 1.0 2.0:2 2.0 1.0 2.0:2' },
    { id: 'clair', title: 'Au clair de la lune', by: 'cântec tradițional francez, în Do major (primele două fraze)', bpm: 96, beats: 4,
      src: '2.0 2.0 2.0 2.2 3.0:2 2.2:2 2.0 3.0 2.2 2.2 2.0:4 2.0 2.0 2.0 2.2 3.0:2 2.2:2 2.0 3.0 2.2 2.2 2.0:4' },
    { id: 'motiv', title: 'Motiv în La minor (original)', by: 'motiv ORIGINAL pentru exercițiu, în spirit andin, simplificat; nu e o piesă tradițională', bpm: 84, beats: 4,
      src: '4.0 4.3 3.0 4.3 3.3:2 3.0 4.3 4.3 3.0 2.2 4.3 4.0:4 ' +
           '4.0 4.3 3.0 3.3 3.5:2 3.3 3.0 3.0 3.3 3.0 4.3 4.0:4' },
  ];
  const song = (id) => SONGS.find((s) => s.id === id);
  function parseSong(src) {
    let t = 0;
    return src.trim().split(/\s+/).map((tok) => {
      const m = /^(\d)\.(\d+)(?::([\d.]+))?$/.exec(tok), c = +m[1] - 1, f = +m[2], d = m[3] ? parseFloat(m[3]) : 1;
      const n = { t, d, c, f, midi: at(c, f) }; t += d; return n;
    });
  }

  /* ================= stil ================= */
  if (!document.getElementById('charango-style')) {
    const st = document.createElement('style'); st.id = 'charango-style';
    st.textContent = `
.charango-board { display: grid; gap: 3px; min-width: 760px; padding: 6px 2px; }
.charango-board .r { display: grid; grid-template-columns: 58px repeat(13, minmax(44px, 1fr)); gap: 3px; align-items: center; }
.charango-board .lab { font-size: .8rem; color: var(--stage-ink); opacity: .85; padding-left: 4px; white-space: nowrap; }
.charango-board .fn { text-align: center; font-size: .78rem; color: var(--stage-ink); opacity: .7; }
.charango-board .fn.mk { color: #e0a443; opacity: 1; font-weight: 700; }
.charango-cell { position: relative; height: 40px; min-height: 40px; border: 0; padding: 0; border-radius: 4px; cursor: pointer; background: rgba(255,255,255,.04); color: #d9e2dd; font: 600 .74rem var(--font-body); touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.charango-cell::before, .charango-cell::after { content: ""; position: absolute; left: 0; right: 0; height: 1.5px; background: #b9c6bf; opacity: .85; }
.charango-cell::before { top: calc(50% - 3px); } .charango-cell::after { top: calc(50% + 2px); }
.charango-cell span { position: relative; z-index: 1; background: rgba(10,16,15,.78); border-radius: 8px; padding: 0 4px; }
.charango-cell[data-f="0"] { background: rgba(224,164,67,.12); }
.charango-cell:hover { background: rgba(224,164,67,.25); }
.charango-cell.on { background: #e0a443; color: #14201e; }
.charango-cell.sc { background: rgba(111,195,172,.28); }
.charango-cell.rt { background: rgba(224,164,67,.55); }
.charango-cell.q { background: #e0a443; outline: 2px solid #fff; }
.charango-cell:disabled { cursor: default; }
.charango-cell:focus-visible { outline: 3px solid #e0a443; outline-offset: 1px; z-index: 2; }
.charango-stagebar { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; margin: 8px 0; color: var(--stage-ink); }
.charango-stagebar .btn { background: #1d2c29; color: #e9efe9; border-color: #3a4d48; }
.charango-stagebar .btn[aria-pressed="true"], .charango-stagebar .btn.on { background: #e0a443; color: #14201e; border-color: #e0a443; }
.charango-stagebar .field { color: #c9d6d0; }
.charango-info { color: var(--stage-ink); min-height: 1.5em; margin: 4px 0 0; }
.charango-chordrow { display: flex; flex-wrap: wrap; gap: 6px; }
.charango-chordrow .btn { min-width: 52px; }
.charango-ch { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.charango-ch svg { width: 104px; height: 128px; }
.charango-ch .ln { stroke: var(--ink); stroke-width: 1.4; } .charango-ch .nut { stroke: var(--ink); stroke-width: 4; }
.charango-ch .fr { stroke: var(--muted); stroke-width: 1; } .charango-ch .dot { fill: var(--brass); stroke: var(--ink); stroke-width: 1; }
.charango-ch .op { fill: none; stroke: var(--ink); stroke-width: 1.4; } .charango-ch text { fill: var(--muted); font: 10px var(--font-body); }
.stage .charango-ch .ln, .stage .charango-ch .nut, .stage .charango-ch .op { stroke: #d9e2dd; } .stage .charango-ch .fr { stroke: #5d706a; } .stage .charango-ch text { fill: #b9c6bf; } .stage .charango-ch .dot { fill: #e0a443; stroke: #14201e; }
.charango-mini { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.charango-mini > div { border: 1px solid var(--line); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
.charango-mini > div.active { border-color: var(--brass); background: var(--brass-soft); }
.charango-big { font: 800 1.8rem var(--font-display); min-width: 130px; }
.charango-beats { display: inline-flex; gap: 6px; } .charango-beats i { width: 14px; height: 14px; border-radius: 50%; background: var(--line); display: inline-block; } .charango-beats i.on { background: var(--brass); }
.charango-tab svg { display: block; } .charango-tab .ln { stroke: #5b6a66; stroke-width: 1; } .charango-tab .bar { stroke: var(--ink); stroke-width: 1.2; }
.charango-tab .sl { fill: var(--muted); font: 9px var(--font-body); } .charango-tab .nm { fill: var(--muted); font: 8.5px var(--font-body); }
.charango-tab .nt rect { fill: var(--surface); stroke: var(--line); } .charango-tab .nt text { fill: var(--ink); font: 700 11px var(--font-body); cursor: pointer; }
.charango-tab .nt { cursor: pointer; } .charango-tab .nt.on rect { fill: var(--brass); stroke: var(--brass); } .charango-tab .tr { stroke: var(--spruce); stroke-width: 1.4; fill: none; }
.charango-q { font: 700 1.25rem var(--font-display); }
.charango-ans { display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 6px; }
.charango-ans .btn.ok { background: var(--good); color: #fff; border-color: var(--good); } .charango-ans .btn.no { background: var(--bad); color: #fff; border-color: var(--bad); }
.charango-score { display: flex; gap: 16px; flex-wrap: wrap; }
.charango-hold.on { background: var(--brass-soft); border-color: var(--brass); }
.charango-pitch { display: flex; align-items: flex-end; gap: 10px; height: 120px; }
.charango-pitch div { width: 48px; background: var(--brass); border-radius: 4px 4px 0 0; display: flex; align-items: flex-start; justify-content: center; color: #14201e; font-weight: 700; font-size: .8rem; padding-top: 3px; transition: opacity .1s; opacity: .55; }
.charango-pitch div.on { opacity: 1; outline: 2px solid var(--ink); }
.charango-check li { margin: 6px 0; list-style: none; } .charango-check { padding-left: 0; }
`;
    document.head.append(st);
  }

  /* ================= sunet ================= */
  let live = [];
  function keep(hd) { live.push(hd); if (live.length > 120) live.shift(); return hd; }
  function stopAll() { live.forEach((x) => { try { x.stop(); } catch (e) {} }); live = []; }
  // o pereche = două corzi la unison, ușor dezacordate (efectul de „cor” al charango-ului)
  function playMidi(midi, o = {}) {
    const f = M.freq(midi), w = o.when || 0;
    keep(A.pluck(f, { when: w, gain: o.gain == null ? 0.45 : o.gain, dur: o.dur || 2.2, bright: o.bright == null ? 0.7 : o.bright }));
    if (!o.single) keep(A.pluck(f * 1.0016, { when: w + 0.004, gain: (o.gain == null ? 0.45 : o.gain) * 0.8, dur: o.dur || 2.2, bright: o.bright == null ? 0.7 : o.bright }));
  }
  const playNote = (c, f, o) => playMidi(at(c, f), o);
  function strum(frets, up, o = {}) {
    const sp = o.spread == null ? 0.022 : o.spread, w = o.when || A.now();
    const order = [0, 1, 2, 3, 4]; if (up) order.reverse();
    order.forEach((c, i) => { if (frets[c] != null) playNote(c, frets[c], { when: w + i * sp, gain: (o.gain == null ? 0.55 : o.gain) * (up ? 0.85 : 1) }); });
  }
  function tremoloFor(c, f, when, dur, rate) {
    const n = Math.max(1, Math.floor(dur * rate));
    for (let i = 0; i < n; i++) playNote(c, f, { when: when + i / rate, gain: 0.34, dur: 0.7 });
  }

  /* ================= UI mărunt ================= */
  function toggleBtn(label, on, fn) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(on), onclick: () => { on = !on; b.setAttribute('aria-pressed', String(on)); fn(on); } }, label);
    return b;
  }
  function choice(items, cur, fn) {
    const row = h('div.row', { role: 'group' });
    items.forEach(([val, label]) => row.append(h('button.btn', { type: 'button', 'aria-pressed': String(val === cur), 'data-v': String(val), onclick: () => { [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(val)))); fn(val); } }, label)));
    return row;
  }
  function range(label, min, max, val, fmt, fn, step) {
    const out = h('span.num', fmt(val));
    const inp = h('input', { type: 'range', min, max, step: step || 1, value: val, 'aria-label': label, oninput: () => { out.textContent = fmt(+inp.value); fn(+inp.value); } });
    return h('label.field', { style: { minWidth: '150px', flex: '1 1 150px', maxWidth: '260px' } }, h('span', label + ': ', out), inp);
  }
  function holdBtn(label, start, stop) {
    let on = false;
    const dn = () => { if (on) return; on = true; b.classList.add('on'); start(); };
    const up = () => { if (!on) return; on = false; b.classList.remove('on'); stop(); };
    const b = h('button.btn.charango-hold', {
      type: 'button',
      onpointerdown: (e) => { if (e.button > 0) return; try { b.setPointerCapture(e.pointerId); } catch (err) {} dn(); },
      onpointerup: up, onpointercancel: up, onlostpointercapture: up, onblur: up,
      onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); dn(); } },
      onkeyup: (e) => { if (e.key === ' ' || e.key === 'Enter') up(); },
      oncontextmenu: (e) => e.preventDefault(),
    }, label);
    return b;
  }

  /* ================= grif ================= */
  // opțiuni: max (ultima tastă), labels, readonly, onplay(c,f), tremolo() -> bool
  function fretboard(o = {}) {
    const max = o.max == null ? MAXF : o.max, cols = max + 1;
    let labels = o.labels !== false;
    const root = h('div.charango-board');
    const hdr = h('div.r', h('span'));
    for (let f = 0; f <= max; f++) hdr.append(h('span.fn' + ([3, 5, 7, 9, 12].includes(f) ? '.mk' : ''), f === 0 ? 'liber' : String(f)));
    root.append(hdr);
    const cells = [];
    for (let c = 0; c < 5; c++) {
      const row = h('div.r', h('span.lab', (c + 1) + ' · ' + CN[c]));
      cells[c] = [];
      for (let f = 0; f <= max; f++) {
        const m = at(c, f);
        const b = h('button.charango-cell', { type: 'button', 'data-c': c, 'data-f': f, disabled: !!o.readonly, 'aria-label': 'Perechea ' + (c + 1) + ' ' + CN[c] + ', ' + (f ? 'tasta ' + f : 'liberă') + ': ' + full(m) }, h('span', ro(m)));
        cells[c][f] = b; row.append(b);
      }
      root.append(row);
    }
    root.style.minWidth = (58 + cols * 50) + 'px';
    root.querySelectorAll('.r').forEach((r) => { r.style.gridTemplateColumns = '58px repeat(' + cols + ', minmax(44px, 1fr))'; });
    const setLabels = (v) => { labels = v; cells.forEach((r) => r.forEach((b) => { b.firstChild.style.display = labels ? '' : 'none'; })); };
    setLabels(labels);
    const pids = new Map();
    function down(e) {
      const b = e.target.closest && e.target.closest('.charango-cell'); if (!b || o.readonly || (e.button > 0)) return;
      const c = +b.dataset.c, f = +b.dataset.f; try { b.setPointerCapture(e.pointerId); } catch (err) {}
      const trem = o.tremolo && o.tremolo();
      const hit = () => { playNote(c, f, trem ? { gain: 0.34, dur: 0.7 } : {}); flash(b); };
      hit(); if (o.onplay) o.onplay(c, f);
      if (trem) pids.set(e.pointerId, setInterval(hit, 1000 / (o.rate ? o.rate() : 12)));
      S.onLeave(stopAll); S.onLeave(clearAll);
    }
    function up(e) { const t = pids.get(e.pointerId); if (t) { clearInterval(t); pids.delete(e.pointerId); } }
    function clearAll() { pids.forEach((t) => clearInterval(t)); pids.clear(); }
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up); root.addEventListener('lostpointercapture', up);
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    root.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && e.target.classList.contains('charango-cell') && !o.readonly) { e.preventDefault(); const c = +e.target.dataset.c, f = +e.target.dataset.f; playNote(c, f); flash(e.target); if (o.onplay) o.onplay(c, f); S.onLeave(stopAll); } });
    const fl = new Map();
    function flash(b) { b.classList.add('on'); clearTimeout(fl.get(b)); fl.set(b, setTimeout(() => b.classList.remove('on'), 160)); S.onLeave(() => fl.forEach((t) => clearTimeout(t))); }
    const wrap = h('div.scroll-x', root);
    wrap.cells = cells; wrap.setLabels = setLabels; wrap.flash = flash;
    wrap.mark = (c, f) => { wrap.clear(); if (c != null) cells[c][f].classList.add('q'); };
    wrap.clear = () => cells.forEach((r) => r.forEach((b) => b.classList.remove('q', 'sc', 'rt')));
    wrap.scale = (pcs, rootPc) => { wrap.clear(); cells.forEach((r, c) => r.forEach((b, f) => { const pc = at(c, f) % 12; if (pcs.includes(pc)) b.classList.add(pc === rootPc ? 'rt' : 'sc'); })); };
    return wrap;
  }

  /* ================= diagrame de acord ================= */
  function chordSvg(c) {
    const x0 = 14, dx = 19, y0 = 24, dy = 20;
    let g = `<line class="nut" x1="${x0 - 2}" x2="${x0 + 4 * dx + 2}" y1="${y0}" y2="${y0}"/>`;
    for (let r = 1; r <= 5; r++) g += `<line class="fr" x1="${x0}" x2="${x0 + 4 * dx}" y1="${y0 + r * dy}" y2="${y0 + r * dy}"/>`;
    c.frets.forEach((f, i) => {
      const x = x0 + i * dx;
      g += `<line class="ln" x1="${x}" x2="${x}" y1="${y0}" y2="${y0 + 5 * dy}"/>`;
      if (f === 0) g += `<circle class="op" cx="${x}" cy="${y0 - 9}" r="4"/>`;
      else g += `<circle class="dot" cx="${x}" cy="${y0 + (f - 0.5) * dy}" r="6.5"/>`;
      g += `<text x="${x}" y="${y0 + 5 * dy + 13}" text-anchor="middle">${CN[i]}</text>`;
    });
    return `<svg viewBox="0 0 104 148" role="img" aria-label="${c.ro}: ${chordNotes(c)}">${g}</svg>`;
  }
  function chordCard(c, o = {}) {
    return h('div.charango-ch', { 'data-id': c.id }, h('strong', c.ro + ' (' + c.id + ')'), h('div', { html: chordSvg(c) }),
      h('span.small.muted', chordNotes(c)),
      h('div.row',
        h('button.btn', { type: 'button', 'aria-label': 'Rasgueado în jos ' + c.ro, onclick: () => { strum(c.frets, false); S.onLeave(stopAll); if (o.onPick) o.onPick(c.id); } }, '↓ Jos'),
        h('button.btn', { type: 'button', 'aria-label': 'Arpegiu ' + c.ro, onclick: () => { strum(c.frets, false, { spread: 0.26, gain: 0.8 }); S.onLeave(stopAll); } }, 'Arpegiu')));
  }
  function miniChords(ids) {
    const box = h('div.charango-mini');
    ids.forEach((id) => box.append(chordCard(chord(id))));
    box.active = (id) => [...box.children].forEach((d) => d.classList.toggle('active', d.dataset.id === id));
    return box;
  }

  const PATTERNS = {
    q: { n: 'Pătrimi ↓ ↓ ↓ ↓', s: 'D-D-D-D-' },
    r: { n: 'Ritm ↓ ↓↑ ↑↓↑', s: 'D-DU-UDU' },
    o: { n: 'Optimi ↓↑ ↓↑ ↓↑ ↓↑', s: 'DUDUDUDU' },
  };
  // progresie: câte o măsură (4 bătăi) pentru fiecare acord; mod: 'rasg' sau 'arp'
  function progression(ids, bpm0, box, mode) {
    const beatsEl = h('div.charango-beats', h('i'), h('i'), h('i'), h('i')), nowEl = h('span.charango-big', chord(ids[0]).ro);
    let pat = 'q';
    const ARP = [0, 1, 2, 3, 4, 3, 2, 1];
    const m = S.metronome({
      bpm: bpm0 || 76, steps: ids.length * 8, stepsPerBeat: 2,
      onSchedule(step, time) {
        const c = chord(ids[Math.floor(step / 8)]), k = step % 8;
        if (mode === 'arp') { const ci = ARP[k]; playNote(ci, c.frets[ci], { when: time, gain: k === 0 ? 0.6 : 0.45 }); return; }
        const ch = PATTERNS[pat].s[k]; if (ch === '-') return;
        strum(c.frets, ch === 'U', { when: time, gain: k === 0 ? 0.7 : 0.5, spread: 0.015 });
      },
      onStep(step) { const id = ids[Math.floor(step / 8)]; nowEl.textContent = chord(id).ro; if (box) box.active(id); [...beatsEl.children].forEach((d, i) => d.classList.toggle('on', i === Math.floor((step % 8) / 2))); },
      onStop() { stopAll(); btn.textContent = '▶ Pornește progresia'; btn.setAttribute('aria-pressed', 'false'); if (box) box.active(null); [...beatsEl.children].forEach((d) => d.classList.remove('on')); },
    });
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (m.toggle()) { btn.textContent = '■ Oprește'; btn.setAttribute('aria-pressed', 'true'); S.onLeave(stopAll); } } }, '▶ Pornește progresia');
    return h('div.col',
      h('p.muted.small', 'Progresie: ' + ids.map((i) => chord(i).short).join(' → ') + ' (câte 4 bătăi fiecare, apoi de la capăt)'),
      h('div.row', btn, nowEl, beatsEl),
      h('div.row', range('Tempo', 50, 130, m.bpm, (v) => v + ' BPM', (v) => { m.bpm = v; }, 2),
        mode === 'arp' ? null : choice(Object.keys(PATTERNS).map((k) => [k, PATTERNS[k].n]), 'q', (v) => { pat = v; })));
  }

  /* ================= tabulatură redabilă ================= */
  function tabPlayer(sg) {
    const notes = sg.notes || (sg.notes = parseSong(sg.src)), beats = sg.beats || 4;
    const total = notes.reduce((m, n) => Math.max(m, n.t + n.d), 0), bars = Math.ceil(total / beats - 1e-6);
    const bw = 30, mw = beats * bw + 14;
    let bpm = S.store.get('charango.bpm.' + sg.id, sg.bpm), trem = true, timers = [], playing = false, perRow = 0, els = [];
    const wrap = h('div.charango-tab'), info = h('p.small.muted', 'Apasă pe orice cifră ca să auzi nota. Rândurile sunt perechile 1–5 (de jos în sus).');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, '▶ Redă');
    function render() {
      const w = wrap.clientWidth || 600, pr = Math.max(1, Math.min(4, Math.floor((w - 30) / mw)));
      if (pr === perRow) return; perRow = pr;
      let out = '';
      for (let r = 0; r * pr < bars; r++) {
        const nb = Math.min(pr, bars - r * pr), W = 28 + nb * mw + 2;
        let g = '';
        for (let s = 0; s < 5; s++) { const y = 24 + (4 - s) * 14; g += `<line class="ln" x1="26" x2="${W - 2}" y1="${y}" y2="${y}"/><text class="sl" x="0" y="${y + 3.5}">${s + 1} ${CN[s]}</text>`; }
        for (let b = 0; b <= nb; b++) g += `<line class="bar" x1="${27 + b * mw}" x2="${27 + b * mw}" y1="24" y2="80"/>`;
        notes.forEach((n, i) => {
          const bar = Math.floor(n.t / beats + 1e-6);
          if (bar < r * pr || bar >= r * pr + nb) return;
          const x = 27 + (bar - r * pr) * mw + 15 + (n.t - bar * beats) * bw, y = 24 + (4 - n.c) * 14;
          if (trem && n.d >= 2) g += `<path class="tr" d="M${x - 5} 14l10 -3M${x - 5} 10l10 -3M${x - 5} 6l10 -3"/>`;
          g += `<g class="nt" data-i="${i}"><rect x="${x - 8}" y="${y - 7.5}" width="16" height="15" rx="3"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${n.f}</text></g>`;
          g += `<text class="nm" x="${x}" y="96" text-anchor="middle">${ro(n.midi)}</text>`;
        });
        out += `<svg viewBox="0 0 ${W} 102" width="${W}" height="102" role="img" aria-label="Tabulatură, rândul ${r + 1}">${g}</svg>`;
      }
      wrap.innerHTML = out; els = [];
      wrap.querySelectorAll('.nt').forEach((el) => { els[+el.dataset.i] = el; });
    }
    const durName = (d) => (d === 1 ? 'o bătaie' : d === 0.5 ? 'jumătate de bătaie' : d === 1.5 ? 'o bătaie și jumătate' : d + ' bătăi');
    wrap.addEventListener('click', (e) => {
      const el = e.target.closest && e.target.closest('.nt'); if (!el) return;
      const n = notes[+el.dataset.i]; playNote(n.c, n.f); S.onLeave(stopAll); hl(+el.dataset.i);
      info.textContent = 'Perechea ' + (n.c + 1) + ' (' + CN[n.c] + '), ' + (n.f ? 'tasta ' + n.f : 'liberă') + ' = ' + full(n.midi) + ', ' + durName(n.d) + '.';
    });
    function hl(i) { els.forEach((e, k) => e && e.classList.toggle('on', k === i)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function stop() { clearTimers(); if (playing) stopAll(); playing = false; btn.textContent = '▶ Redă'; hl(-1); }
    function play() {
      stop(); playing = true; btn.textContent = '■ Oprește'; S.onLeave(stop);
      const t0 = A.now() + 0.15, spb = 60 / bpm;
      notes.forEach((n, i) => {
        const when = t0 + n.t * spb;
        if (trem && n.d >= 2) tremoloFor(n.c, n.f, when, n.d * spb * 0.97, 11); else playNote(n.c, n.f, { when, gain: 0.5 });
        timers.push(setTimeout(() => hl(i), Math.max(0, (when - A.now()) * 1000)));
      });
      timers.push(setTimeout(stop, (t0 + total * spb - A.now()) * 1000 + 500));
    }
    const el = h('div.col',
      h('div.row', btn,
        range('Tempo', 50, 140, bpm, (v) => v + ' BPM', (v) => { bpm = v; S.store.set('charango.bpm.' + sg.id, v); }, 2),
        toggleBtn('Tremolo pe notele lungi', trem, (v) => { trem = v; perRow = 0; const was = playing; stop(); render(); if (was) play(); })),
      h('div.scroll-x', wrap), info);
    requestAnimationFrame(render);
    if (window.ResizeObserver) { const ro_ = new ResizeObserver(() => render()); ro_.observe(wrap); S.onLeave(() => ro_.disconnect()); }
    S.onLeave(stop);
    return el;
  }
  function songBlock(id) {
    const sg = song(id);
    return h('div.col', h('h3', sg.title), h('p.muted.small', sg.by + ' · ' + sg.bpm + ' BPM'), tabPlayer(sg));
  }

  /* ================= tab „Cântă” ================= */
  function renderPlay(el) {
    let tremOn = false, rate = 12, cur = S.store.get('charango.chord', 'Am');
    const info = h('p.charango-info', 'Atinge o tastă ca să auzi nota. Fiecare căsuță sună o pereche de două corzi.');
    const board = fretboard({
      max: MAXF, tremolo: () => tremOn, rate: () => rate,
      onplay: (c, f) => { info.textContent = 'Perechea ' + (c + 1) + ' (' + CN[c] + '), ' + (f ? 'tasta ' + f : 'liberă') + ' → ' + full(at(c, f)); },
    });
    const cd = h('div.charango-ch');
    const row = h('div.charango-chordrow', { role: 'group', 'aria-label': 'Alege acordul' });
    function showChord() {
      const c = chord(cur); S.store.set('charango.chord', cur);
      [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === cur)));
      cd2.replaceWith(cd2 = h('div.charango-ch', h('div', { html: chordSvg(c) }), h('span.small', { style: { color: '#c9d6d0' } }, chordNotes(c))));
    }
    let cd2 = cd;
    CHORDS.forEach((c) => row.append(h('button.btn', { type: 'button', 'data-id': c.id, 'aria-pressed': 'false', onclick: () => { cur = c.id; showChord(); strum(c.frets, false); S.onLeave(stopAll); } }, c.id)));
    const cur0 = () => chord(cur);
    const down = h('button.btn.primary', { type: 'button', onclick: () => { strum(cur0().frets, false); S.onLeave(stopAll); } }, '↓ Rasgueado jos');
    const upb = h('button.btn', { type: 'button', onclick: () => { strum(cur0().frets, true); S.onLeave(stopAll); } }, '↑ Sus');
    const arp = h('button.btn', { type: 'button', onclick: () => { strum(cur0().frets, false, { spread: 0.26, gain: 0.8 }); S.onLeave(stopAll); } }, 'Arpegiu');
    const trm = holdBtn('Tremolo pe acord (ține apăsat)', () => { const c = cur0(); const w = A.now(); for (let i = 0; i < 400; i++) { if (i > 0 && i * 0.09 > 4) break; strum(c.frets, i % 2 === 1, { when: w + i * 0.09, gain: 0.38, spread: 0.01 }); } S.onLeave(stopAll); }, stopAll);
    const stage = h('div.stage',
      h('div.charango-stagebar',
        toggleBtn('Tremolo pe note', false, (v) => { tremOn = v; info.textContent = v ? 'Tremolo: ține degetul pe o căsuță, nota se repetă rapid.' : 'Ciupit simplu.'; }),
        toggleBtn('Nume note', true, (v) => board.setLabels(v)),
        h('label.field', h('span', 'Viteza tremolo'), h('input', { type: 'range', min: 6, max: 18, value: rate, 'aria-label': 'Viteza tremolo', oninput: (e) => { rate = +e.target.value; } }))),
      board, info);
    const stage2 = h('div.stage', { style: { marginTop: '12px' } },
      h('div.charango-stagebar', h('strong', 'Acorduri:')), row, h('div.charango-stagebar', down, upb, arp, trm), cd);
    el.append(stage, stage2, h('p.muted.small', 'Tastatură: tastele ', h('kbd', '1'), '–', h('kbd', '5'), ' ciupesc perechile libere; ', h('kbd', 'J'), ' rasgueado jos, ', h('kbd', 'K'), ' sus.'));
    showChord();
    const key = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || '')) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-5]$/.test(e.key)) { const c = +e.key - 1; playNote(c, 0); board.flash(board.cells[c][0]); info.textContent = 'Perechea ' + e.key + ' liberă: ' + full(OPEN[c]); }
      else if (e.key === 'j' || e.key === 'J') strum(cur0().frets, false);
      else if (e.key === 'k' || e.key === 'K') strum(cur0().frets, true);
    };
    window.addEventListener('keydown', key);
    S.onLeave(() => { window.removeEventListener('keydown', key); stopAll(); });
  }

  /* ================= tab „Antrenament” ================= */
  function scoreBox(key, label) {
    let best = S.store.get('charango.rec.' + key, 0), streak = 0, ok = 0, tot = 0;
    const a = h('strong.num', '0'), b = h('strong.num', '0 / 0'), c = h('strong.num', String(best));
    const el = h('div.charango-score', h('span', 'Serie: ', a), h('span', 'Corecte: ', b), h('span', label + ': ', c));
    el.add = (good) => { tot++; if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set('charango.rec.' + key, best); } } else streak = 0; a.textContent = streak; b.textContent = ok + ' / ' + tot; c.textContent = best; };
    return el;
  }
  const rnd = (n) => Math.floor(Math.random() * n);

  function noteGame(el) {
    const sc = scoreBox('nota', 'Record serie'), board = fretboard({ max: 7, readonly: true, labels: false });
    const q = h('p.charango-q'), fb = h('p', { 'aria-live': 'polite' }, 'Alege nota.'), ans = h('div.charango-ans');
    let cur = null, locked = false;
    const next = () => {
      cur = { c: rnd(5), f: rnd(8) }; locked = false; board.mark(cur.c, cur.f);
      q.textContent = 'Ce notă este pe perechea ' + (cur.c + 1) + ' (' + CN[cur.c] + '), ' + (cur.f ? 'tasta ' + cur.f : 'liberă') + '?';
      fb.textContent = 'Alege nota.'; fb.className = ''; ans.querySelectorAll('.btn').forEach((b) => b.classList.remove('ok', 'no'));
    };
    M.RO.forEach((n, pc) => ans.append(h('button.btn', { type: 'button', 'data-pc': pc, onclick: (e) => {
      if (locked) return; locked = true; const m = at(cur.c, cur.f), good = pc === m % 12; sc.add(good);
      e.currentTarget.classList.add(good ? 'ok' : 'no'); if (!good) ans.querySelector('[data-pc="' + (m % 12) + '"]').classList.add('ok');
      fb.textContent = good ? 'Corect! ' + full(m) : 'Nu: este ' + full(m) + '.'; fb.className = good ? 'good' : 'bad';
      playMidi(m); S.onLeave(stopAll);
    } }, n)));
    el.append(h('div.col', h('p.muted', 'Reține: tasta N adaugă N semitonuri la nota liberă a perechii. Pe grif, căsuța marcată este cea întrebată.'), sc, board, q, ans, fb,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: next }, 'Următoarea întrebare'))));
    next();
  }

  function chordGame(el) {
    const sc = scoreBox('acord', 'Record serie'); let pool = ['C', 'Am', 'G', 'F'], target = null, locked = false;
    const fb = h('p', { 'aria-live': 'polite' }, 'Apasă „Ascultă”.'), ans = h('div.charango-chordrow');
    const pick = h('div');
    const draw = () => { ans.replaceChildren(); pool.forEach((id) => ans.append(h('button.btn', { type: 'button', 'data-id': id, onclick: (e) => {
      if (!target || locked) return; locked = true; const good = id === target; sc.add(good); e.currentTarget.classList.add(good ? 'on' : 'bad');
      fb.textContent = good ? 'Corect: ' + chord(target).ro + '.' : 'Nu: era ' + chord(target).ro + ' (ai ales ' + chord(id).ro + ').'; fb.className = good ? 'good' : 'bad';
      const ca = ans.querySelector('[data-id="' + target + '"]'); if (ca) ca.classList.add('on');
    } }, chord(id).ro))); };
    const listen = () => { if (!target || locked) { target = pool[rnd(pool.length)]; locked = false; fb.textContent = 'Care acord este?'; fb.className = ''; draw(); } strum(chord(target).frets, false); S.onLeave(stopAll); };
    pick.append(choice([['a', 'Do · La m · Sol · Fa'], ['b', 'Majore: Do Sol Re La Mi Fa'], ['c', 'Major și minor'], ['d', 'Toate (și septime)']], 'a', (v) => {
      pool = { a: ['C', 'Am', 'G', 'F'], b: ['C', 'G', 'D', 'A', 'E', 'F'], c: ['C', 'G', 'Am', 'Dm', 'Em', 'F'], d: CHORDS.map((c) => c.id) }[v]; target = null; locked = false; draw(); fb.textContent = 'Apasă „Ascultă”.'; fb.className = '';
    }));
    el.append(h('div.col', h('p.muted', 'Ascultă un acord și alege-l. Majorul sună „luminos”, minorul „întunecat”, septima cere să se rezolve.'), pick, sc,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { if (locked) { target = null; } listen(); } }, 'Ascultă (acord nou)'), h('button.btn', { type: 'button', onclick: () => { if (target) { strum(chord(target).frets, false); S.onLeave(stopAll); } } }, 'Mai o dată')),
      ans, fb));
    draw();
  }

  function rhythmGame(el) {
    const bpm = 80, per = 60000 / bpm; let phase = 'idle', beatT = 0, count = 0, taps = [], best = S.store.get('charango.rec.ritm', 0);
    const out = h('p', { 'aria-live': 'polite' }, 'Apasă „Start”: 4 bătăi de numărare, apoi bate cu metronomul 8 bătăi.'), rec = h('strong.num', best ? best + ' ms' : '–');
    const dots = h('div.charango-beats', ...Array.from({ length: 4 }, () => h('i')));
    const m = S.metronome({ bpm, steps: 4, onStep(s) {
      beatT = performance.now(); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === s));
      if (phase === 'count') { count++; if (count > 4) phase = 'tap'; }
      else if (phase === 'tap' && taps.length >= 8) finish();
    }, onStop() { [...dots.children].forEach((d) => d.classList.remove('on')); } });
    function finish() {
      phase = 'idle'; m.stop(); btn.textContent = 'Start';
      if (taps.length < 4) { out.textContent = 'Prea puține bătăi. Încearcă din nou.'; return; }
      const avg = Math.round(taps.reduce((s, x) => s + Math.abs(x), 0) / taps.length), bias = Math.round(taps.reduce((s, x) => s + x, 0) / taps.length);
      out.textContent = 'Abatere medie: ' + avg + ' ms. ' + (Math.abs(bias) < 15 ? 'Ești pe pulsație.' : bias < 0 ? 'Bați puțin înainte de pulsație.' : 'Bați puțin în urma pulsației.') + (avg <= 40 ? ' Foarte bine!' : avg <= 80 ? ' Bine, mai exersează.' : ' Ascultă clicul și încearcă din nou.');
      if (!best || avg < best) { best = avg; S.store.set('charango.rec.ritm', best); rec.textContent = best + ' ms'; }
    }
    const tap = () => {
      if (phase === 'idle') return; playNote(2, 0, { gain: 0.35 }); S.onLeave(stopAll);
      if (phase !== 'tap') return; let d = performance.now() - beatT; if (d > per / 2) d -= per; taps.push(d); out.textContent = 'Bătaia ' + taps.length + ' / 8: ' + Math.round(d) + ' ms.';
    };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (phase !== 'idle') { phase = 'idle'; m.stop(); btn.textContent = 'Start'; return; } phase = 'count'; count = 0; taps = []; btn.textContent = 'Oprește'; out.textContent = 'Numără 1-2-3-4…'; m.start(); } }, 'Start');
    const pad = h('button.btn', { type: 'button', style: { minHeight: '64px', minWidth: '180px', fontSize: '1.1rem' }, onpointerdown: (e) => { e.preventDefault(); tap(); }, onkeydown: (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) tap(); } } }, 'Bate aici (sau Spațiu)');
    el.append(h('div.col', h('p.muted', 'Exercițiu de pulsație: bate cu degetul pe buton exact pe clicurile metronomului (80 BPM). Recordul este abaterea medie cea mai mică.'),
      h('div.row', btn, dots, h('span', 'Record: ', rec)), pad, out));
  }

  function renderTrain(el) {
    const games = [['nota', 'Nota de pe grif', noteGame], ['acord', 'Ce acord aud?', chordGame], ['ritm', 'Pulsație', rhythmGame]];
    const box = h('div'); let curG = null;
    const bar = h('div.row', { role: 'group' });
    const show = (id) => {
      S.store.set('charango.game', id); S.onLeave(stopAll);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      box.replaceChildren(); curG = games.find((g) => g[0] === id) || games[0]; curG[2](box);
    };
    games.forEach((g) => bar.append(h('button.btn', { type: 'button', 'data-id': g[0], 'aria-pressed': 'false', onclick: () => show(g[0]) }, g[1])));
    el.append(h('div.card', bar, box)); show(S.store.get('charango.game', 'nota'));
  }

  /* ================= tab „Piese” ================= */
  function renderSongs(el) {
    el.append(h('div.note', 'Tabulatura arată perechea (rândul) și tasta. Notele lungi se cântă cu tremolo, ca la charango. Piesele sunt în Do major, ca să stea comod pe primele trei perechi; motivul din La minor este original.'));
    SONGS.forEach((sg) => el.append(h('div.card', songBlock(sg.id))));
  }

  /* ================= tab „Acorduri” ================= */
  function renderChords(el) {
    let type = S.store.get('charango.ctype', 'maj');
    const grid = h('div.charango-mini');
    const draw = () => { grid.replaceChildren(); CHORDS.filter((c) => c.type === type).forEach((c) => grid.append(chordCard(c))); };
    el.append(h('div.card',
      choice([['maj', 'Majore'], ['min', 'Minore'], ['7', 'De septimă']], type, (v) => { type = v; S.store.set('charango.ctype', v); draw(); }),
      h('p.muted.small', 'Cifra din diagramă arată tasta; cerculețul gol înseamnă perechea liberă. Se apasă tasta pe ambele corzi ale perechii. Familii: ' + Object.values(TYPE).join(', ') + '.'),
      grid));
    draw();
    el.append(h('div.card', h('h3', 'Acordajul de referință'), h('p.muted', 'Ține apăsat un buton ca să auzi nota perechii (sunet continuu) și acordează perechea la ea. Ambele corzi ale unei perechi trebuie să sune la unison.'), refTones()));
  }
  function refTones() {
    const row = h('div.row');
    CN.forEach((n, i) => {
      let t = null;
      row.append(holdBtn((i + 1) + ' · ' + n + ' (' + M.name(OPEN[i]) + ')', () => { t = A.tone(M.freq(OPEN[i]), { dur: null, type: 'triangle', gain: 0.18, attack: 0.02 }); S.onLeave(() => t && t.stop()); }, () => { if (t) t.stop(); t = null; }));
    });
    return row;
  }

  /* ================= tab „Game” ================= */
  function renderScales(el) {
    let root = S.store.get('charango.root', 9), kind = S.store.get('charango.skind', 'pmin');
    const board = fretboard({ max: MAXF }), title = h('h3'), txt = h('p.muted');
    const pcsOf = () => SCALES[kind].iv.map((i) => (root + i) % 12);
    const startMidi = () => 67 + ((root - 67) % 12 + 12) % 12;
    function seq(up) {
      const r = startMidi(), iv = SCALES[kind].iv, ms = iv.map((i) => r + i).concat([r + 12]);
      if (!up) ms.reverse(); const w = A.now() + 0.05;
      ms.forEach((m, i) => playMidi(m, { when: w + i * 0.3, gain: 0.5 })); S.onLeave(stopAll);
    }
    function show() {
      S.store.set('charango.root', root); S.store.set('charango.skind', kind);
      board.scale(pcsOf(), root); title.textContent = ro(root) + ' – ' + SCALES[kind].n;
      txt.textContent = 'Note: ' + pcsOf().map((p) => M.RO[p]).join(' · ') + '. Brun = tonica, verde = celelalte note ale gamei.';
    }
    const rootSel = h('select.input', { 'aria-label': 'Tonica', onchange: (e) => { root = +e.target.value; show(); } }, M.RO.map((n, i) => h('option', { value: i, selected: i === root }, n)));
    const kindSel = choice(Object.keys(SCALES).map((k) => [k, SCALES[k].n]), kind, (v) => { kind = v; show(); });
    el.append(h('div.card', h('div.row', h('label.field', h('span', 'Tonica'), rootSel), kindSel), title, txt,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => seq(true) }, '▶ Urcă'), h('button.btn', { type: 'button', onclick: () => seq(false) }, '▶ Coboară')),
      h('div.stage', board),
      h('p.muted.small', 'Pentatonica minoră din La (La Do Re Mi Sol) este baza multor melodii în stil andin; pe grif se vede că aceleași note apar pe mai multe perechi (de aceea acordajul reentrant e atât de „bogat”). Apasă orice căsuță ca s-o auzi.')));
    show();
  }

  /* ================= lecții ================= */
  function lessonPluckPairs(el) {
    let single = false;
    const row = h('div.row');
    CN.forEach((n, i) => row.append(h('button.btn', { type: 'button', 'aria-label': 'Perechea ' + (i + 1) + ' ' + n, onclick: () => { playNote(i, 0, { single }); S.onLeave(stopAll); } }, (i + 1) + ' · ' + n)));
    el.append(h('div.col', h('p.muted', 'Ciupește fiecare pereche liberă. Apoi trece pe „o singură coardă” și compară: perechea sună mai plin și mai strălucitor.'), row,
      toggleBtn('O singură coardă din pereche', false, (v) => { single = v; })));
  }
  function lessonPosture(el) {
    const items = ['Charango-ul stă aproape de piept, cu spatele pe corp sau pe brațul drept, fără să-l strângi.', 'Gâtul e ușor ridicat, încheietura mâinii stângi dreaptă, nu îndoită.', 'Mâna dreaptă cade relaxat deasupra gurii de rezonanță (nu pe punte).', 'Umerii jos, respirația liniștită, spatele drept.', 'Degetul mare stâng în spatele gâtului, ca un sprijin ușor.'];
    const saved = S.store.get('charango.posture', []);
    el.append(h('ul.charango-check', items.map((t, i) => h('li', h('label', h('input', { type: 'checkbox', checked: !!saved[i], onchange: (e) => { const s = S.store.get('charango.posture', []); s[i] = e.target.checked; S.store.set('charango.posture', s); } }), ' ' + t)))));
  }
  function lessonTuning(el) {
    const bars = h('div.charango-pitch'), els = [];
    const lo = 67, hi = 76;
    OPEN.forEach((m, i) => { const d = h('div', { style: { height: (30 + (m - lo) / (hi - lo) * 80) + 'px' } }, CN[i]); els.push(d); bars.append(d); });
    const tm = [];
    const playAll = () => { const w = A.now() + 0.05; OPEN.forEach((m, i) => { playMidi(m, { when: w + i * 0.55 }); tm.push(setTimeout(() => els.forEach((d, k) => d.classList.toggle('on', k === i)), i * 550)); }); tm.push(setTimeout(() => els.forEach((d) => d.classList.remove('on')), 5 * 550)); S.onLeave(stopAll); S.onLeave(() => tm.forEach(clearTimeout)); };
    el.append(h('div.col', h('p.muted', 'Înălțimea fiecărei perechi (bară mai înaltă = sunet mai acut). Observă: perechea 4 (La) e mai joasă decât perechile 2, 3 și 5.'), bars,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: playAll }, '▶ Ascultă acordajul în ordine')),
      h('h4', 'Sunete de referință'), refTones()));
  }
  function lessonBoard(el) {
    const info = h('p.charango-info', { style: { color: 'var(--ink)' } }, 'Apasă o căsuță: vezi nota și tasta.');
    const board = fretboard({ max: MAXF, onplay: (c, f) => { info.textContent = CN[c] + ' + ' + f + (f === 1 ? ' semiton' : ' semitonuri') + ' = ' + full(at(c, f)); } });
    el.append(h('div.col', h('div.stage', board), info));
  }
  function lessonSimpleChords(el) { el.append(h('div.col', miniChords(['C', 'Am', 'F', 'G']))); }
  function lessonRasg(el) {
    const box = miniChords(['Am', 'G', 'F', 'E']);
    el.append(h('div.col', box, progression(['Am', 'G', 'F', 'E'], 76, box, 'rasg')));
  }
  function lessonTremolo(el) {
    let c = 2, f = 0, rate = 11, dur = 3;
    const info = h('p.muted.small', 'Pe o notă liberă. Mișcarea vine din încheietură, rapidă și egală; în tab, notele lungi au trei liniuțe.');
    const sel = h('select.input', { 'aria-label': 'Nota', onchange: (e) => { c = +e.target.value; } }, CN.map((n, i) => h('option', { value: i, selected: i === c }, (i + 1) + ' · ' + n + ' (liberă)')));
    el.append(h('div.col', h('div.row', h('label.field', h('span', 'Nota'), sel), range('Viteză (lovituri/secundă)', 6, 18, rate, (v) => v, (v) => { rate = v; })),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => { playNote(c, f, { dur: 2.5 }); S.onLeave(stopAll); } }, 'Notă simplă'),
        h('button.btn.primary', { type: 'button', onclick: () => { tremoloFor(c, f, A.now() + 0.05, dur, rate); S.onLeave(stopAll); } }, 'Tremolo 3 secunde'),
        holdBtn('Tremolo cât ții apăsat', () => { tremoloFor(c, f, A.now() + 0.02, 12, rate); S.onLeave(stopAll); }, stopAll)), info));
  }
  function lessonProg(el) {
    const P = { a: ['Am', 'G', 'F', 'E'], b: ['C', 'G', 'Am', 'F'], c: ['Am', 'Dm', 'E', 'Am'], d: ['C', 'F', 'G', 'C'] };
    const wrap = h('div.col'); let k = 'a';
    const draw = () => { wrap.replaceChildren(); const box = miniChords(P[k]); wrap.append(box, progression(P[k], 76, box, 'rasg')); S.onLeave(stopAll); };
    el.append(h('div.col', choice([['a', 'Am G F E'], ['b', 'C G Am F'], ['c', 'Am Dm E Am'], ['d', 'C F G C']], 'a', (v) => { k = v; draw(); }), wrap));
    draw();
  }
  function lessonArp(el) {
    const ids = ['Am', 'G', 'F', 'E'], box = miniChords(ids);
    el.append(h('div.col', box, progression(ids, 64, box, 'arp'), h('p.muted.small', 'Ordinea perechilor: 1-2-3-4-5-4-3-2, câte o optime. Degetele ciupesc pe rând, ca la o harpă mică.')));
  }

  const LESSONS = [
    { id: 'cunoaste', title: 'Cunoaște charango-ul', level: 1, minutes: 6,
      html: '<p>Charango-ul este un instrument andin cu <strong>10 coarde grupate în 5 perechi</strong> (coruri). Cele două corzi ale unei perechi se ciupesc împreună și sunt acordate la unison, de aceea sunetul e luminos și „vibrant”.</p><p>Este mic, aproximativ cât un ukulele mare, și se cântă ciupit (melodii) sau lovit cu degetul (rasgueado). Se spune că a apărut în Anzi, în epoca colonială, pornind de la instrumente cu coarde aduse de spanioli; detaliile istoriei sunt discutate, așa că le punem „cu profesorul”. Corpul se făcea tradițional din carapace de tatu, azi se folosește frecvent lemnul.</p><p>În această lecție asculți perechile libere, în ordinea Sol – Do – Mi – La – Mi.</p>', demo: lessonPluckPairs },
    { id: 'postura', title: 'Cum ții charango-ul', level: 1, minutes: 5,
      html: '<p>Instrumentul se ține <strong>aproape de piept</strong>, cu corpul sprijinit ușor de brațul drept, gâtul înclinat în sus. Nu strânge: sunetul se închide dacă acoperi corpul de rezonanță.</p><p>Mâna dreaptă lucrează deasupra gurii de rezonanță, cu antebrațul liber. Mâna stângă apasă coarda <em>ambele corzi ale perechii deodată</em>, aproape de tastă, cu vârful degetului.</p><p>Bifează lista de mai jos pe măsură ce verifici fiecare punct (rămâne salvată).</p>', demo: lessonPosture },
    { id: 'acordaj', title: 'Acordajul reentrant', level: 1, minutes: 8,
      html: '<p>Acordajul natural este <strong>Sol – Do – Mi – La – Mi</strong> (G4 C5 E5 A4 E5), perechea 1 fiind cea de Sol. Se numește <em>reentrant</em> pentru că șirul nu urcă regulat: după Mi (perechea 3) vine La, mai jos, și apoi iar Mi. Nu există o coardă gravă, tot instrumentul sună în registrul înalt.</p><p>Fiecare pereche se acordează la unison; dacă două corzi bat („ondulează”), una e ușor dezacordată. Există și variante regionale în care unele corzi sunt dublate la octavă; ele merită învățate cu un profesor.</p><p>Folosește sunetele de referință de mai jos pentru a-ți acorda instrumentul real.</p>', demo: lessonTuning },
    { id: 'grif', title: 'Notele pe grif', level: 1, minutes: 8,
      html: '<p>Fiecare tastă înseamnă un <strong>semiton</strong> mai sus decât tasta dinainte. Perechea liberă are nota de la acordaj; tasta 12 sună octava ei.</p><p>Exemple: pe perechea Mi (3), tasta 1 = Fa, tasta 3 = Sol, tasta 5 = La. Pe perechea Do (2), tasta 2 = Re, tasta 4 = Mi, tasta 5 = Fa.</p><p>Observă cum aceeași notă apare pe mai multe perechi: Mi liber la perechile 3 și 5 și Mi la tasta 4 pe perechea Do.</p>', demo: lessonBoard },
    { id: 'acorduri1', title: 'Primele acorduri: Do, La minor, Fa, Sol', level: 1, minutes: 10,
      html: '<p>Cu acordajul Sol–Do–Mi–La–Mi, <strong>Do major</strong> se cântă aproape liber: doar tasta 3 pe perechea La. <strong>La minor</strong> cere doar tasta 2 pe perechea Sol. <strong>Fa</strong> are tastele 2, 1, 1 pe perechile 1, 3, 5, iar <strong>Sol</strong> este mai ocupat.</p><p>Apasă fiecare tastă cu vârful degetului, lângă fretă, pe ambele corzi ale perechii. Schimbă acordurile încet, în ordinea de mai jos.</p>', demo: lessonSimpleChords },
    { id: 'rasgueado', title: 'Rasgueado: mâna dreaptă', level: 2, minutes: 10,
      html: '<p><strong>Rasgueado</strong> (rasg) înseamnă lovirea tuturor perechilor cu unghia sau cu o mișcare liberă a degetelor. În jos (↓) lovești cu unghia degetului arătător sau cu degetul mare spre podea, în sus (↑) cu degetul revenind.</p><p>Începe cu pătrimi, apoi trece pe tiparul ↓ ↓↑ ↑↓↑ și pe optimi. Păstrează încheietura moale și mișcarea egală. Progresia Am – G – F – E (de tip „cadență andaluză”) merge cu orice tipar.</p>', demo: lessonRasg },
    { id: 'tremolo', title: 'Tremolo: nota care „curge”', level: 2, minutes: 10,
      html: '<p>Notele lungi nu se țin ca la chitară: se <strong>repetă rapid</strong> (tremolo), deoarece coardele se sting repede. Se face cu degetul arătător, într-o mișcare mică de încheietură, de ordinul a 10–14 lovituri pe secundă.</p><p>Ținta e un tremolo <em>uniform</em>: loviturile egale ca forță și ritm. Exersează întâi lent, apoi accelerează.</p>', demo: lessonTremolo },
    { id: 'progresii', title: 'Progresii cu patru acorduri', level: 2, minutes: 10,
      html: '<p>Multe cântece se pot acompania cu patru acorduri care se repetă. Alege o progresie și cântă cu metronomul: un acord pe măsură (4 bătăi).</p><p>Gândește schimbarea înainte de bătaia 1: mâna stângă se mută în ultima bătaie a măsurii, mâna dreaptă nu se oprește.</p>', demo: lessonProg },
    { id: 'oda', title: 'Prima melodie: Odă bucuriei', level: 2, minutes: 10,
      html: '<p>Tema din Simfonia a IX-a de Beethoven, în Do major, pe perechile 2 și 3. Cifrele din tabulatură sunt tastele; rândul este perechea (1 Sol, 2 Do, 3 Mi). Mai întâi cântă încet, nota cu nota, apoi pune metronomul.</p>', demo: (el) => el.append(songBlock('oda')) },
    { id: 'melodii2', title: 'Alte melodii în Do major', level: 2, minutes: 10,
      html: '<p>Două cântece tradiționale franceze, perfecte pentru degete: <strong>Frère Jacques</strong> (coboară până la Sol pe perechea 1) și <strong>Au clair de la lune</strong>. Încearcă tremolo pe notele lungi.</p>', demo: (el) => el.append(songBlock('frere'), songBlock('clair')) },
    { id: 'arpegiu', title: 'Arpegiu și acompaniament', level: 3, minutes: 12,
      html: '<p>În loc să lovești toate perechile deodată, le poți ciupi pe rând: un <strong>arpegiu</strong>. Rezultatul se aseamănă cu o mică harpă. Aici ordinea e 1-2-3-4-5-4-3-2 pe câte o optime, peste progresia Am – G – F – E.</p><p>Cântă cu degetul mare pe perechile 1–2 și cu arătătorul și mijlociul pe celelalte, sau cu un singur deget; alege ce e comod.</p>', demo: lessonArp },
    { id: 'motiv', title: 'Motiv în La minor cu tremolo', level: 3, minutes: 12,
      html: '<p>Un motiv <strong>original</strong> (nu o piesă tradițională), construit pe pentatonica La minor și pe perechea La (4). Notele lungi, cu trei liniuțe în tab, se cântă cu tremolo. Cântă-l apoi peste acordurile Am – G – F – E.</p><p>Pentru adevăratul repertoriu andin, alături de un profesor sau de înregistrări, vei învăța ritmuri și tehnici specifice pe care aici le-am simplificat.</p>', demo: (el) => el.append(songBlock('motiv')) },
  ];

  S.register({
    id: 'charango', name: 'Charango', family: 'Coarde',
    tagline: 'Zece corzi în cinci perechi, un sunet mic și strălucitor din Anzi.',
    intro: 'Charango-ul andin are acordaj reentrant (Sol–Do–Mi–La–Mi), se cântă lovit sau ciupit, cu tremolo pe notele lungi. Începi cu perechile libere, apoi acorduri și melodii.',
    lessons: LESSONS,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderSongs },
      { id: 'acorduri', label: 'Acorduri', render: renderChords },
      { id: 'game', label: 'Game', render: renderScales },
    ],
  });
})();
