/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul HARPĂ CELTICĂ (harpă de mână cu pârghii de semiton). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil propriu ---------- */
  if (!document.getElementById('harpaceltica-style')) {
    const st = document.createElement('style');
    st.id = 'harpaceltica-style';
    st.textContent = `
.hc-harp { position: relative; user-select: none; -webkit-user-select: none; min-width: 0; }
.hc-strings { display: flex; align-items: flex-end; gap: 2px; height: 270px; touch-action: none; cursor: pointer; padding: 0 2px; background: linear-gradient(90deg, rgba(224,164,67,.07), rgba(224,164,67,0) 40%); border-bottom: 6px solid #6b4a24; border-radius: 4px 4px 0 0; }
.hc-s { flex: 1 1 0; min-width: 30px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; position: relative; }
.hc-line { flex: 1; width: 3px; border-radius: 2px; background: #e9e4d3; display: block; transition: background .15s; }
.hc-s.c .hc-line { background: #d2453d; }
.hc-s.f .hc-line { background: #0e1413; box-shadow: 0 0 0 1px #9db0aa; }
.hc-s.vib .hc-line { animation: hc-vib .07s linear 6; }
@keyframes hc-vib { 0%,100% { transform: translateX(0); } 25% { transform: translateX(2px); } 75% { transform: translateX(-2px); } }
.hc-s.tg .hc-line { box-shadow: 0 0 0 3px rgba(224,164,67,.85); animation: hc-pulse 1s ease-in-out infinite; }
@keyframes hc-pulse { 0%,100% { opacity: 1; } 50% { opacity: .55; } }
.hc-s.on .hc-line { box-shadow: 0 0 0 3px #7fd1a0; }
.hc-s.bad .hc-line { box-shadow: 0 0 0 3px #e0645a; }
.hc-lbl { font: 700 .74rem var(--font-body); color: #d9e2dd; text-align: center; padding-top: 6px; min-height: 38px; line-height: 1.15; pointer-events: none; }
.hc-lbl small { display: block; font-weight: 500; font-size: .62rem; color: #9db0aa; }
.hc-s.up .hc-lbl { color: #e0a443; }
.hc-harp.hc-nolbl .hc-lbl { visibility: hidden; }
.hc-nav { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 8px; }
.hc-nav span { font-size: .8rem; color: #9db0aa; text-align: center; }
.hc-info { min-height: 2.6em; }
.hc-lev { display: flex; flex-wrap: wrap; gap: 6px; }
.hc-lev .btn { min-width: 46px; padding: 6px 8px; display: flex; flex-direction: column; line-height: 1.1; align-items: center; }
.hc-lev .btn small { font-weight: 500; font-size: .66rem; opacity: .8; }
.hc-chords { display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 8px; }
.hc-chord { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 4px; }
.hc-chord b { font-size: 1.05rem; }
.hc-chord small { color: var(--muted); }
.hc-chord.cur { background: var(--brass-soft); border-color: var(--brass); }
.hc-notes { display: flex; flex-wrap: wrap; gap: 4px; }
.hc-notes span { padding: 3px 8px; border-radius: 6px; border: 1px solid var(--line); font-size: .85rem; }
.hc-notes span.cur { background: var(--brass-soft); border-color: var(--brass); font-weight: 700; }
.hc-notes span.done { opacity: .5; }
.hc-q { font-size: 1.15rem; font-weight: 700; min-height: 1.6em; }
.hc-ans { display: flex; flex-wrap: wrap; gap: 8px; }
.hc-ans .btn { min-width: 64px; }
.hc-dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; vertical-align: -1px; margin-right: 4px; }
.hc-tbl { width: 100%; border-collapse: collapse; font-size: .92rem; }
.hc-tbl th, .hc-tbl td { border-bottom: 1px solid var(--line); padding: 6px 8px; text-align: left; vertical-align: top; }
`;
    document.head.appendChild(st);
  }

  /* ---------- date ---------- */
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const RO = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const SEMI = [0, 2, 4, 5, 7, 9, 11];
  const NS = 26;                         // C3 … G6 (3 octave + 5 strune)
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const lev = { C: 0, D: 0, E: 0, F: 0, G: 0, A: 0, B: 0 };
  const saved = S.store.get('harpaceltica.lev', null);
  if (saved) LET.forEach((l) => { lev[l] = saved[l] ? 1 : 0; });
  let keyIdx = S.store.get('harpaceltica.key', 0);
  const KEYS = [
    { n: 'Do major', lev: [], ton: 0 },
    { n: 'Sol major', lev: ['F'], ton: 4 },
    { n: 'Re major', lev: ['F', 'C'], ton: 1 },
    { n: 'La major', lev: ['F', 'C', 'G'], ton: 5 },
    { n: 'Mi major', lev: ['F', 'C', 'G', 'D'], ton: 2 },
  ];
  if (!KEYS[keyIdx]) keyIdx = 0;
  const midiOf = (i, nolev) => 48 + 12 * Math.floor(i / 7) + SEMI[i % 7] + (nolev ? 0 : lev[LET[i % 7]]);
  const octOf = (i) => 3 + Math.floor(i / 7);
  const nameOf = (i, nolev) => M.ro(midiOf(i, nolev));
  const fullName = (i, nolev) => M.ro(midiOf(i, nolev)) + ' (' + M.name(midiOf(i, nolev)) + ')';
  const colorOf = (i) => (i % 7 === 0 ? 'roșie (Do)' : i % 7 === 3 ? 'neagră (Fa)' : 'albă');
  const refreshers = [];
  function saveLev() { S.store.set('harpaceltica.lev', lev); S.store.set('harpaceltica.key', keyIdx); refreshers.forEach((f) => f()); }
  function setKey(k) {
    keyIdx = k; LET.forEach((l) => { lev[l] = KEYS[k].lev.includes(l) ? 1 : 0; }); saveLev();
  }
  function clearLev() { keyIdx = 0; LET.forEach((l) => { lev[l] = 0; }); saveLev(); }

  /* ---------- utilitare ---------- */
  function bag() {
    const ts = new Set();
    const b = {
      after(ms, fn) { const id = setTimeout(() => { ts.delete(id); fn(); }, ms); ts.add(id); return id; },
      clear() { ts.forEach((id) => clearTimeout(id)); ts.clear(); },
    };
    S.onLeave(b.clear);
    return b;
  }
  const ring = [];
  function damp() { ring.forEach((r) => { try { r.stop(); } catch (e) {} }); ring.length = 0; }
  S.onLeave && S.onLeave(damp);
  function pluckMidi(m, when, gain) {
    const r = A.pluck(M.freq(m), { when, gain: gain == null ? 0.55 : gain, bright: 0.62, dur: 3.4 });
    ring.push(r); if (ring.length > 60) ring.shift();
    return r;
  }
  function leverClick() { A.noise({ dur: 0.03, gain: 0.07, filter: 'bandpass', freq: 2400, q: 2 }); }

  /* ---------- harpa virtuală ---------- */
  function makeHarp(o) {
    o = o || {};
    const nolev = !!o.nolever;
    let start = o.start == null ? 7 : o.start, count = o.count || 8, tg = -1, down = false, last = -1;
    const strings = h('div.hc-strings', { role: 'group', 'aria-label': 'Corzile harpei' });
    const info = o.noinfo ? null : h('div.hc-info', { 'aria-live': 'polite' });
    const nav = h('div.hc-nav');
    const root = h('div.hc-harp' + (o.hideLabels ? '.hc-nolbl' : ''), strings, nav, info);
    const api = { el: root, nolever: nolev, onPluck: null, info };
    const cells = {};
    const clampStart = () => { start = Math.max(0, Math.min(NS - count, start)); };
    function render() {
      clampStart(); strings.replaceChildren(); Object.keys(cells).forEach((k) => delete cells[k]);
      for (let i = start; i < start + count; i++) {
        const up = !nolev && lev[LET[i % 7]] === 1;
        const cell = h('div.hc-s' + (i % 7 === 0 ? '.c' : i % 7 === 3 ? '.f' : '') + (up ? '.up' : '') + (i === tg ? '.tg' : ''),
          { 'data-i': i, style: { height: Math.max(120, 262 - i * 5.6) + 'px' } },
          h('i.hc-line', { style: { width: Math.max(2, 4.2 - i * 0.09) + 'px' } }),
          h('span.hc-lbl', nameOf(i, nolev), h('small', String(octOf(i)))));
        cells[i] = cell; strings.append(cell);
      }
      const prev = h('button.btn', { type: 'button', 'aria-label': 'Corzi mai grave', disabled: start === 0, onclick: () => { start = Math.max(0, start - 7); render(); } }, '◀ Grave');
      const next = h('button.btn', { type: 'button', 'aria-label': 'Corzi mai înalte', disabled: start + count >= NS, onclick: () => { start = Math.min(NS - count, start + 7); render(); } }, 'Înalte ▶');
      nav.replaceChildren(prev, h('span', nameOf(start, nolev) + octOf(start) + ' – ' + nameOf(start + count - 1, nolev) + octOf(start + count - 1) + ' · ' + NS + ' corzi în total'), next);
    }
    api.render = render;
    api.show = (i) => { if (i < start || i >= start + count) { start = Math.max(0, Math.min(NS - count, i - Math.floor(count / 2))); render(); } };
    api.mark = (i, cls, ms) => {
      const c = cells[i]; if (!c) return; c.classList.add(cls);
      setTimeout(() => c.classList.remove(cls), ms || 300);
    };
    api.vib = (i) => { const c = cells[i]; if (!c) return; c.classList.remove('vib'); void c.offsetWidth; c.classList.add('vib'); setTimeout(() => c.classList.remove('vib'), 520); };
    api.target = (i) => { tg = i; if (i >= 0) api.show(i); Object.values(cells).forEach((c) => c.classList.remove('tg')); if (cells[i]) cells[i].classList.add('tg'); };
    api.midi = (i) => midiOf(i, nolev);
    api.play = (i, p) => {
      p = p || {};
      pluckMidi(midiOf(i, nolev), p.when, p.gain);
      if (!p.silent) { const d = p.when ? Math.max(0, (p.when - A.now()) * 1000) : 0; setTimeout(() => { api.vib(i); api.mark(i, p.cls || 'on', 220); }, d); }
    };
    api.say = (txt) => { if (info) info.textContent = txt; };
    api.setCount = (n) => { count = n; render(); };
    function user(i) {
      api.play(i, { cls: 'on' });
      if (info) {
        const up = !nolev && lev[LET[i % 7]] === 1;
        info.textContent = fullName(i, nolev) + ' · coardă ' + colorOf(i) + (up ? ' · pârghie ridicată (+1 semiton)' : '');
      }
      if (api.onPluck) api.onPluck(i);
    }
    api.user = user;
    const under = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); const c = el && el.closest && el.closest('.hc-s'); return c && strings.contains(c) ? +c.getAttribute('data-i') : -1; };
    strings.addEventListener('pointerdown', (e) => {
      const i = under(e); if (i < 0) return; down = true; last = i; try { strings.setPointerCapture(e.pointerId); } catch (x) {}
      A.ctx(); user(i); e.preventDefault();
    });
    strings.addEventListener('pointermove', (e) => { if (!down) return; const i = under(e); if (i >= 0 && i !== last) { last = i; user(i); } });
    const up = () => { down = false; last = -1; };
    strings.addEventListener('pointerup', up); strings.addEventListener('pointercancel', up);
    if (o.keys) {
      const MAP = 'zxcvbnmasdfghjqwertyu12345';
      const kd = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
        const t = e.target; if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
        const i = MAP.indexOf((e.key || '').toLowerCase()); if (i < 0 || (e.key || '').length !== 1) return;
        api.show(i); user(i); e.preventDefault();
      };
      window.addEventListener('keydown', kd); S.onLeave(() => window.removeEventListener('keydown', kd));
    }
    const fit = () => { const w = root.clientWidth; if (!w) return; const n = Math.max(5, Math.min(NS, Math.floor(w / 40))); if (!o.count && n !== count) { count = n; render(); } };
    if (!o.count) {
      count = 9;
      if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(root); S.onLeave(() => ro.disconnect()); }
      setTimeout(fit, 0);
    }
    refreshers.push(() => { if (root.isConnected) render(); });
    render();
    return api;
  }

  // Secvență: items [{i, b (început în bătăi), d}], bpm. Sunet precis + vizual cu timere.
  function runSeq(harp, items, bpm, bg, onEnd, onNote) {
    const c = A.ctx(), t0 = c.currentTime + 0.08, sp = 60 / bpm; let end = 0;
    items.forEach((it, k) => {
      const t = t0 + it.b * sp; end = Math.max(end, it.b + (it.d || 1));
      harp.play(it.i, { when: t });
      if (onNote) bg.after(Math.max(0, (t - c.currentTime) * 1000), () => onNote(it, k));
    });
    const tm = bg.after((t0 - c.currentTime) * 1000 + end * sp * 1000 + 200, () => { if (onEnd) onEnd(); });
    return tm;
  }

  function gliss(harp, from, to, ms, bg) {
    const c = A.ctx(), step = from <= to ? 1 : -1, n = Math.abs(to - from) + 1; let t = c.currentTime + 0.04;
    for (let k = 0; k < n; k++, t += ms / 1000) {
      const i = from + step * k;
      if (i < 0 || i >= NS) continue;
      harp.play(i, { when: t, gain: 0.42 });
      bg.after(Math.max(0, (t - c.currentTime) * 1000), () => { harp.show(i); });
    }
  }

  /* ---------- panou pârghii ---------- */
  function leverPanel(opts) {
    opts = opts || {};
    const row = h('div.hc-lev'), sel = h('select.input', { 'aria-label': 'Tonalitate', onchange: () => { setKey(+sel.value); leverClick(); } },
      KEYS.map((k, i) => h('option', { value: i }, k.n + (k.lev.length ? ' (' + k.lev.map((l) => RO[LET.indexOf(l)] + '♯').join(', ') + ')' : ''))));
    function draw() {
      sel.value = keyIdx;
      row.replaceChildren(...LET.map((l, j) => h('button.btn' + (lev[l] ? '.on' : ''), {
        type: 'button', 'aria-pressed': lev[l] ? 'true' : 'false', 'aria-label': 'Pârghia ' + RO[j],
        onclick: () => { lev[l] = lev[l] ? 0 : 1; keyIdx = KEYS.findIndex((k) => k.lev.length === LET.filter((x) => lev[x]).length && k.lev.every((x) => lev[x])); if (keyIdx < 0) keyIdx = 0; saveLev(); leverClick(); A.ctx(); },
      }, RO[j], h('small', lev[l] ? RO[j] + '♯' : RO[j] + '♮'))));
    }
    const el = h('div.col', { style: { gap: '8px' } },
      h('div.row', h('span.small.muted', 'Pârghii:'), h('label.field', { style: { flex: '1 1 200px' } }, 'Tonalitate (presetare)', sel),
        h('button.btn', { type: 'button', onclick: () => { clearLev(); leverClick(); } }, 'Coboară toate')),
      row);
    refreshers.push(() => { if (el.isConnected) draw(); });
    draw();
    return el;
  }

  /* ---------- acorduri ---------- */
  const DEG = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const rootIdx = (d) => { let r = 7 + KEYS[keyIdx].ton + d; while (r >= 14) r -= 7; return r; };
  function chordName(r) {
    const a = midiOf(r), b = midiOf(r + 2), c = midiOf(r + 4), i1 = b - a, i2 = c - b;
    const suf = i1 === 4 && i2 === 3 ? '' : i1 === 3 && i2 === 4 ? 'm' : i1 === 3 && i2 === 3 ? ' dim' : i1 === 4 && i2 === 4 ? ' aug' : '?';
    return M.ro(a) + suf;
  }
  const PATTERNS = [
    { n: 'Arpegiu urcător și coborâtor', st: [[-7], [2], [4], [7], [9], [7], [4], [2]] },
    { n: 'Valuri (bas + 7 note)', st: [[-7], [0], [2], [4], [7], [9], [7], [4]] },
    { n: 'Alberti pe harpă', st: [[-7, 0], [4], [2], [4], [0], [4], [2], [4]] },
    { n: 'Acord spart: bas și acord', st: [[-7], null, [2, 4, 7], null, [-3], null, [2, 4, 7], null] },
    { n: 'Acord rulat (bas, apoi acord sus)', st: [[-7, 0, 2, 4, 7], null, null, null, [-3, 2, 4, 7], null, null, null] },
  ];
  const PROGS = [
    { n: 'I – IV – V – I', d: [0, 3, 4, 0] },
    { n: 'I – V – vi – IV', d: [0, 4, 5, 3] },
    { n: 'vi – IV – I – V', d: [5, 3, 0, 4] },
    { n: 'I – vi – IV – V', d: [0, 5, 3, 4] },
    { n: 'I – ii – V – I', d: [0, 1, 4, 0] },
  ];
  function playOffsets(harp, r, offs, when, roll) {
    offs.forEach((o, k) => { const i = Math.max(0, Math.min(NS - 1, r + o)); harp.play(i, { when: when + k * (roll || 0.03), gain: 0.5 }); });
  }

  /* ---------- piese ---------- */
  // [indice coardă (7 = Do4), durata în bătăi]. Do4=7 Re4=8 Mi4=9 Fa4=10 Sol4=11 La4=12 Si4=13 Do5=14
  const PIECES = [
    { id: 'oda', title: 'Odă bucuriei (Beethoven, tema, domeniu public)', bpm: 88, notes: [[9, 1], [9, 1], [10, 1], [11, 1], [11, 1], [10, 1], [9, 1], [8, 1], [7, 1], [7, 1], [8, 1], [9, 1], [9, 1.5], [8, 0.5], [8, 2],
      [9, 1], [9, 1], [10, 1], [11, 1], [11, 1], [10, 1], [9, 1], [8, 1], [7, 1], [7, 1], [8, 1], [9, 1], [8, 1.5], [7, 0.5], [7, 2]] },
    { id: 'clar', title: 'Au clair de la lune (cântec francez tradițional)', bpm: 84, notes: [[7, 1], [7, 1], [7, 1], [8, 1], [9, 2], [8, 2], [7, 1], [9, 1], [8, 1], [8, 1], [7, 4]] },
    { id: 'iacob', title: 'Frère Jacques / Fratele Iacob (tradițional)', bpm: 96, notes: [[7, 1], [8, 1], [9, 1], [7, 1], [7, 1], [8, 1], [9, 1], [7, 1], [9, 1], [10, 1], [11, 2], [9, 1], [10, 1], [11, 2],
      [11, 0.5], [12, 0.5], [11, 0.5], [10, 0.5], [9, 1], [7, 1], [11, 0.5], [12, 0.5], [11, 0.5], [10, 0.5], [9, 1], [7, 1], [7, 1], [4, 1], [7, 2], [7, 1], [4, 1], [7, 2]] },
    { id: 'twinkle', title: 'Ah! vous dirai-je, maman / Twinkle Twinkle (tradițional)', bpm: 92, notes: [[7, 1], [7, 1], [11, 1], [11, 1], [12, 1], [12, 1], [11, 2], [10, 1], [10, 1], [9, 1], [9, 1], [8, 1], [8, 1], [7, 2],
      [11, 1], [11, 1], [10, 1], [10, 1], [9, 1], [9, 1], [8, 2], [11, 1], [11, 1], [10, 1], [10, 1], [9, 1], [9, 1], [8, 2],
      [7, 1], [7, 1], [11, 1], [11, 1], [12, 1], [12, 1], [11, 2], [10, 1], [10, 1], [9, 1], [9, 1], [8, 1], [8, 1], [7, 2]] },
    { id: 'orig', title: 'Pârâu (motiv ORIGINAL cu arpegii: La minor – Fa – Do – Sol)', bpm: 100, notes: [
      [5, 0.5], [7, 0.5], [9, 0.5], [12, 0.5], [9, 0.5], [7, 0.5], [3, 0.5], [5, 0.5], [7, 0.5], [10, 0.5], [7, 0.5], [5, 0.5],
      [0, 0.5], [2, 0.5], [4, 0.5], [7, 0.5], [4, 0.5], [2, 0.5], [4, 0.5], [6, 0.5], [8, 0.5], [11, 0.5], [8, 0.5], [6, 0.5],
      [5, 0.5], [7, 0.5], [9, 0.5], [12, 2.5]] },
  ];
  const seqOf = (p) => { let b = 0; return p.notes.map((n) => { const it = { i: n[0], b, d: n[1] }; b += n[1]; return it; }); };

  /* ---------- construcții comune pentru lecții ---------- */
  const stage = (...k) => h('div.stage', ...k);
  function demoHarp(el, o) {
    const hp = makeHarp(Object.assign({ nolever: true, keys: false }, o || {}));
    el.append(stage(hp.el)); return hp;
  }
  const btn = (txt, fn, cls) => h('button.btn' + (cls ? '.' + cls : ''), { type: 'button', onclick: fn }, txt);
  const noteList = (idxs, nolev) => idxs.map((i) => nameOf(i, nolev !== false)).join(' – ');

  /* ---------- LECȚII ---------- */
  const lessons = [
    {
      id: 'ce-este', title: 'Ce este harpa celtică', level: 1, minutes: 6,
      html: `<p>Harpa celtică (harpa de mână, <em>lever harp</em>) este o harpă mică, de obicei cu aproximativ 22–38 de corzi, așezată pe genunchi sau între picioare. Corzile sunt <strong>diatonice</strong>: fiecare coardă are o singură notă a gamei (Do, Re, Mi, Fa, Sol, La, Si, apoi iar Do…), fără corzi separate pentru diezi sau bemoli.</p>
<p>Pe lângă corpul de rezonanță, harpa are o <strong>coloană</strong> și o <strong>consolă</strong> (partea curbată de sus) care ține cuiele de acordaj. Aproape fiecare coardă are în partea de sus o <strong>pârghie de semiton</strong>: o clapetă mică ce scurtează coarda și ridică sunetul cu un semiton, deci o schimbare de tonalitate se face dintr-o mișcare a degetului, nu cu pedale.</p>
<p>În tradiția irlandeză și scoțiană, strămoșii acestor harpe, cu corzi de metal, se numeau <em>cláirseach</em> (irlandeză) și <em>clàrsach</em> (gaelică scoțiană). Harpa de astăzi poate cânta muzică tradițională, medievală, folk și compoziții moderne.</p>
<p>Diferența față de harpa cu pedale (orchestrală): ea are 7 pedale și poate schimba rapid notele în timpul cântării; harpa celtică este mai mică, mai ușoară, mai ieftină, iar tonalitatea se alege <em>înainte</em> de piesă din pârghii. Încearcă mai jos: atinge sau glisează degetul peste corzi.</p>`,
      demo(el) { const hp = makeHarp({ nolever: true }); el.append(stage(hp.el)); },
    },
    {
      id: 'postura', title: 'Poziția la harpă și mâinile', level: 1, minutes: 8,
      html: `<p>Stai pe un scaun stabil, fără brațe, la marginea scaunului, cu spatele drept și relaxat. Harpa se înclină ușor spre umărul <strong>drept</strong>; corpul ei se sprijină pe genunchi (harpe mici) sau pe podea între genunchi (harpe mari). Partea de sus a resonatorului atinge umărul sau pieptul, ca vibrațiile să se simtă.</p>
<ul><li><strong>Mâna stângă</strong> cântă corzile grave (la stânga mijlocului), <strong>mâna dreaptă</strong> cele înalte; ambele palme sunt orientate unul spre celălalt, ca și cum ai ține o minge mică.</li>
<li>Degetele sunt numerotate: <strong>1 = degetul mare</strong>, <strong>2 = arătătorul</strong>, <strong>3 = mijlociul</strong>, <strong>4 = inelarul</strong>. Degetul mic nu se folosește la harpă.</li>
<li>Coarda se ciupește cu <strong>pulpa</strong> degetului (nu cu unghia), prin închiderea degetului spre palmă; degetele sunt curbate, încheieturile moi, încheietura mâinii dreaptă.</li>
<li>Umerii jos, respirație liberă. Dacă simți tensiune în gât sau în încheieturi, oprește-te și scutură mâinile.</li></ul>
<p class="muted small">Detaliile de postură variază după tipul harpei; la început lucrează cu un profesor care să-ți corecteze mâinile.</p>
<p>Exercițiu: ciupește fiecare coardă lentă cu un deget, ascultă până se stinge sunetul, apoi „amortizează” cu palma.</p>`,
      demo(el) {
        const hp = demoHarp(el, { keys: false });
        let f = 0; const info = h('div.note', 'Apasă „Următorul deget” și ciupește coarda aprinsă cu degetul indicat.');
        const fingers = [['1 (degetul mare)', 9], ['2 (arătătorul)', 10], ['3 (mijlociul)', 11], ['4 (inelarul)', 12]];
        const go = () => { const [t, i] = fingers[f % 4]; hp.target(i); info.textContent = 'Ciupește coarda ' + nameOf(i, true) + ' cu degetul ' + t + '.'; f++; };
        hp.onPluck = (i) => { if (hp.el.querySelector('.hc-s.tg') && +hp.el.querySelector('.hc-s.tg').getAttribute('data-i') === i) hp.say('Bine!'); };
        el.append(info, h('div.row', btn('Următorul deget', go, 'primary'), btn('Amortizează', damp)));
      },
    },
    {
      id: 'culori', title: 'Corzile colorate: Do roșu, Fa negru', level: 1, minutes: 6,
      html: `<p>Ca să nu te rătăcești printre zeci de corzi identice, fabricanții colorează corzile <strong>Do</strong> în <strong>roșu</strong> și corzile <strong>Fa</strong> în <strong>negru</strong> (uneori albastru sau alt contrast; verifică harpa ta). Restul corzilor sunt albe sau naturale.</p>
<p>Gama pornește de la roșu: <strong>Do</strong> (roșu) – Re – Mi – <strong>Fa</strong> (negru) – Sol – La – Si – Do (roșu). Între două corzi roșii e o octavă (șapte corzi). Un truc: caută cu privirea cea mai apropiată coardă roșie sau neagră și numără de acolo.</p>
<p>Ordinea culorilor repetată: roșu, alb, alb, negru, alb, alb, alb, roșu… Joacă „Găsește coarda” mai jos: numele sunt ascunse, doar culorile te ajută.</p>`,
      demo(el) {
        const hp = demoHarp(el, { hideLabels: true });
        const q = h('div.hc-q'), res = h('div.muted.small');
        let want = 0, ok = 0, tries = 0;
        const next = () => { want = Math.floor(Math.random() * 7); q.textContent = 'Atinge o coardă ' + RO[want] + (want === 0 ? ' (roșie)' : want === 3 ? ' (neagră)' : ''); };
        hp.onPluck = (i) => { tries++; if (i % 7 === want) { ok++; hp.mark(i, 'on', 500); next(); } else hp.mark(i, 'bad', 500); res.textContent = 'Corecte: ' + ok + ' din ' + tries + ' încercări'; };
        next(); el.append(q, res, h('label.row', h('input', { type: 'checkbox', onchange: (e) => hp.el.classList.toggle('hc-nolbl', !e.target.checked) }), ' Arată numele corzilor'));
      },
    },
    {
      id: 'gama', title: 'Prima gamă: Do major cu degetele 1–2–3–4', level: 1, minutes: 8,
      html: `<p>Gama Do major pe harpă se cântă pe corzile consecutive de la un Do roșu la următorul. Cu mâna dreaptă, o digitație practică este: <strong>1 2 3 1 2 3 4 …</strong>. Mutarea policelui sub deget se face pregătit, după ce coarda anterioară a sunat.</p>
<p>Reguli de aur: ciupește „în palmă”, lasă degetul să cadă pe coarda următoare, nu plesni coarda, păstrează degetele aproape de corzi. Studiază lent (♩ = 60) apoi accelerează.</p>
<p>Pornește gama de mai jos: vezi digitația scrisă sub numele notei și ascultă ritmul egal.</p>`,
      demo(el) {
        const hp = demoHarp(el, { start: 7, count: 9 });
        const bg = bag(); const row = h('div.hc-notes');
        const FING = [1, 2, 3, 1, 2, 3, 4, 1];
        const idxs = [7, 8, 9, 10, 11, 12, 13, 14];
        idxs.forEach((i, k) => row.append(h('span', RO[(i) % 7] + ' · ' + FING[k])));
        const bpm = h('input', { type: 'range', min: 40, max: 140, value: 70, 'aria-label': 'Tempo' }), lb = h('span.num.small', '70 BPM');
        bpm.oninput = () => { lb.textContent = bpm.value + ' BPM'; };
        const run = () => { bg.clear(); const spans = [...row.children]; runSeq(hp, idxs.map((i, k) => ({ i, b: k, d: 1 })), +bpm.value, bg, () => spans.forEach((s) => s.classList.remove('cur')), (it, k) => { spans.forEach((s, j) => { s.classList.toggle('cur', j === k); s.classList.toggle('done', j < k); }); }); };
        const down = () => { bg.clear(); const r = idxs.slice().reverse(); runSeq(hp, r.map((i, k) => ({ i, b: k, d: 1 })), +bpm.value, bg); };
        el.append(row, h('div.row', btn('Ascultă gama urcând', run, 'primary'), btn('Coborând', down), bpm, lb));
      },
    },
    {
      id: 'acordaj', title: 'Acordajul și grija pentru corzi', level: 1, minutes: 7,
      html: `<p>O harpă celtică se acordează în mod obișnuit într-o gamă majoră (des Do major sau Mi♭ major), cu <strong>pârghiile coborâte</strong>, folosind un acordor electronic sau o aplicație. Referința: La central (A4) = 440 Hz. Pentru ușurință: acordă întâi corzile roșii (Do) și negre (Fa), apoi restul gamei între ele.</p>
<ul><li>Cheia de acordaj (cheia „tuning wrench”) se potrivește pe cuiul de la consolă; se rotește foarte puțin, mereu urcând spre notă (ajungi la sunet dinspre jos, ca să țină acordajul).</li>
<li>Corzile noi se întind și se dezacordează des în primele zile; este normal.</li>
<li>Schimbările de temperatură și umiditate dezacordează harpa; nu o lăsa lângă calorifer sau la soare.</li>
<li>Nu acorda cu pârghiile ridicate. Dacă o coardă se rupe, cere ajutor la înlocuire: tensiunea și tipul corzii (intestin, nailon, fluorocarbon) contează.</li></ul>
<p class="muted small">Aici harpa virtuală este mereu acordată perfect, în Do major, cu pârghiile coborâte. Acordajul real, cu mâna și cu urechea, se învață mai bine cu un profesor.</p>
<p>Ascultă notele de referință mai jos.</p>`,
      demo(el) {
        const hp = demoHarp(el);
        const bg = bag(); const info = h('div.note', 'La (A4) = 440 Hz. Apasă „Referință La” pentru a asculta un ton pur.');
        let cur = null;
        el.append(info, h('div.row', btn('Referință La4 (440 Hz)', () => { if (cur) { try { cur.stop(); } catch (e) {} } cur = A.tone(440, { dur: 3, gain: 0.18, release: 0.2 }); }, 'primary'),
          btn('Aceeași notă pe harpă', () => { hp.show(12); hp.play(12); }), btn('Octava Do (3–6)', () => { [0, 7, 14, 21].forEach((i, k) => { hp.show(i); hp.play(i, { when: A.now() + 0.05 + k * 0.7 }); }); })));
        S.onLeave(() => { if (cur) { try { cur.stop(); } catch (e) {} } });
      },
    },
    {
      id: 'parghii', title: 'Pârghiile de semiton și tonalitățile', level: 2, minutes: 10,
      html: `<p>Fiecare pârghie ridică o coardă cu <strong>un semiton</strong> (Fa → Fa♯). Pe majoritatea harpelor pârghiile se mută cu degetul mare sau arătătorul, într-o mică pauză; ele se activează <em>înainte</em> de coardă, nu în timpul unei note care sună.</p>
<p>Dacă harpa e acordată în Do major, poți ajunge doar la tonalități cu diezi, ridicând pârghiile în ordinea diezilor: <strong>Fa♯</strong> (Sol major), apoi <strong>Do♯</strong> (Re major), <strong>Sol♯</strong> (La major), <strong>Re♯</strong> (Mi major) etc. Harpele acordate în Mi♭ au mai multe tonalități cu bemoli sub Mi♭.</p>
<p>Atenție: într-o piesă cu schimbări de tonalitate trebuie să ai timp pentru a muta pârghiile. Varianta „simplificată” din acest instrument: o pârghie controlează toate corzile cu același nume (toate Fa). Pe harpă fiecare coardă are propria pârghie, dar când schimbi tonalitatea le ridici pe toate corzile Fa.</p>
<p>Apasă pe pârghii și compară gama.</p>`,
      demo(el) {
        const hp = makeHarp({ start: 7, count: 9, noinfo: true });
        const bg = bag(); const lp = leverPanel(); const say = h('div.note');
        const upd = () => { say.textContent = 'Pârghii ridicate: ' + (LET.filter((l) => lev[l]).map((l) => RO[LET.indexOf(l)] + '♯').join(', ') || 'niciuna') + '. Gama de la tonică: ' + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => nameOf(7 + KEYS[keyIdx].ton + k)).join(' – '); };
        refreshers.push(() => { if (say.isConnected) upd(); });
        const scale = () => { bg.clear(); const t = 7 + KEYS[keyIdx].ton; hp.show(t); runSeq(hp, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ i: t + k, b: k, d: 1 })), 80, bg); };
        upd(); el.append(stage(hp.el), lp, say, h('div.row', btn('Ascultă gama tonalității', scale, 'primary')));
      },
    },
    {
      id: 'arpegii', title: 'Arpegii: acordul cântat pe rând', level: 2, minutes: 9,
      html: `<p>Un <strong>arpegiu</strong> înseamnă notele unui acord cântate una după alta. Pe harpă acordurile se formează din corzi la distanță de una: <strong>1–3–5</strong> (de la Do: Do–Mi–Sol), fiecare sărind o coardă. Prin urmare, un acord se vede ca o „scară” de corzi alternate.</p>
<p>Modelele clasice: <strong>urcător</strong> (1–3–5–8), <strong>în valuri</strong> (1–3–5–8–10–8–5–3), <strong>Alberti</strong> (1–5–3–5). Folosește digitația 1 2 3 4 pe corzile succesive, încheie cu o octavă, lasă notele să sune împreună (corzile nu se amortizează între ele).</p>
<p>Ascultă cele trei modele pe acordurile Do, Fa și Sol.</p>`,
      demo(el) {
        const hp = demoHarp(el, { start: 4, count: 10 });
        const bg = bag(); let root = 7, pat = 0;
        const roots = h('div.row', [['Do', 7], ['Fa', 10], ['Sol', 11], ['La minor', 12]].map(([n, r]) => btn(n, () => { root = r; [...roots.children].forEach((b) => b.classList.toggle('on', b.textContent === n)); }, n === 'Do' ? 'on' : '')));
        const PAT = [['Urcător', [0, 2, 4, 7]], ['În valuri', [0, 2, 4, 7, 9, 7, 4, 2]], ['Alberti', [0, 4, 2, 4, 0, 4, 2, 4]]];
        const pr = h('div.row', PAT.map(([n], k) => btn(n, () => { pat = k; [...pr.children].forEach((b, j) => b.classList.toggle('on', j === k)); }, k === 0 ? 'on' : '')));
        const play = () => { bg.clear(); const offs = PAT[pat][1]; hp.show(root); runSeq(hp, offs.map((o, k) => ({ i: Math.min(NS - 1, root + o), b: k * 0.5, d: 0.5 })), 90, bg); };
        el.append(h('div.muted.small', 'Acord (tonică):'), roots, h('div.muted.small', 'Model:'), pr, btn('Cântă arpegiul', play, 'primary'));
      },
    },
    {
      id: 'glissando', title: 'Glissando și rezonanța corzilor', level: 2, minutes: 8,
      html: `<p><strong>Glissando</strong> (sau <em>glis</em>) este alunecarea degetului peste corzile succesive, care sună ca o cascadă. Pe harpă e efectul cel mai recunoscut. Se face lent și moale, cu pulpa degetelor sau cu degetul mare, mișcând mâna pe toată lungimea gamei, fără apăsare dură.</p>
<ul><li>Pe o harpă cu pârghii, glissando-ul sună în gama tonalității alese. Alege din pârghii ce vrei să fie „culoarea” cascadei înainte să glisezi.</li>
<li>Termină glissando-ul pe o notă importantă (tonica), apoi amortizează cu palma pentru o frază curată.</li>
<li>Rezonanța: corzile vecine vibrează „în simpatie”, de aceea harpa sună plin; a opri sunetul înseamnă a atinge corzile cu palma sau cu degetele.</li></ul>
<p>În harpa de mai jos poți glisa cu degetul (sau mouse-ul) peste corzi. Butoanele fac glissando automat.</p>`,
      demo(el) {
        const hp = makeHarp({ start: 7, count: 10, noinfo: true }); const bg = bag();
        const sp = h('input', { type: 'range', min: 25, max: 160, value: 60, 'aria-label': 'Viteză glissando' });
        const go = (up) => { hp.show(up ? 7 : 20); gliss(hp, up ? 7 : 20, up ? 20 : 7, +sp.value, bg); };
        el.append(stage(hp.el, leverPanel()), h('div.row', btn('Glissando în sus', () => go(true), 'primary'), btn('Glissando în jos', () => go(false), 'primary'), btn('Amortizează', damp), h('label.small.muted', 'Mai încet ', sp, ' mai încet/rapid')));
      },
    },
    {
      id: 'acorduri-sparte', title: 'Acorduri sparte și acompaniament', level: 2, minutes: 12,
      html: `<p>Acordurile sparte (broken chords) sunt baza acompaniamentului la harpă: <strong>mâna stângă</strong> cântă basul (rădăcina acordului, apoi cvinta), <strong>mâna dreaptă</strong> cântă notele acordului ca arpegiu sau ca valuri. Cu pârghiile pe tonalitatea piesei, aceleași cinci corzi dau toate acordurile treptelor.</p>
<p>Progresii simple pe care se cântă sute de melodii: <strong>I – IV – V – I</strong> și <strong>I – V – vi – IV</strong>. Cântă fiecare acord o măsură (4 bătăi) și schimbă fără pauză: treci cu privirea deja pe acordul următor.</p>
<p>Alege un model și pornește progresia mai jos. Poți schimba tonalitatea din pârghii.</p>`,
      demo(el) { el.append(chordPlayer({ compact: true })); },
    },
    {
      id: 'dinamica', title: 'Dinamică, amortizare și frază', level: 3, minutes: 10,
      html: `<p>Harpa nu are pedală de sustain: fiecare notă sună până se stinge sau până o atingi. Frazele curate cer să <strong>amortizezi</strong> notele care nu mai trebuie auzite, cu palma sau cu degetul care a cântat-o.</p>
<ul><li><strong>Dinamica</strong>: forța cu care „închizi” degetul; mai aproape de mijlocul corzii sunetul e mai plin, spre vârf mai subțire.</li>
<li><strong>Legato</strong>: lași notele să se suprapună (cântare legată). <strong>Staccato</strong>: amortizezi imediat.</li>
<li><strong>Melodie sus, însoțire jos</strong>: mâna dreaptă cântă ușor mai tare și mai ferm.</li></ul>
<p>Compară mai jos aceeași frază cu notele lăsate să sune, apoi amortizate.</p>`,
      demo(el) {
        const hp = demoHarp(el, { start: 5, count: 10 }); const bg = bag();
        const items = [7, 9, 11, 14, 11, 9, 7].map((i, k) => ({ i, b: k * 0.75, d: 0.75 }));
        const leg = () => { bg.clear(); damp(); runSeq(hp, items, 90, bg); };
        const stac = () => { bg.clear(); damp(); const c = A.ctx(); runSeq(hp, items, 90, bg); items.forEach((it) => { setTimeout(() => damp(), (0.08 + it.b * 60 / 90 + 0.3) * 1000); }); };
        el.append(h('div.row', btn('Legato (lăsat să sune)', leg, 'primary'), btn('Staccato (amortizat)', stac, 'primary'), btn('Amortizează', damp)));
      },
    },
    {
      id: 'prima-piesa', title: 'Prima piesă: Odă bucuriei', level: 2, minutes: 12,
      html: `<p>Melodia „Odă bucuriei” (tema finalului Simfoniei a 9-a de Beethoven, domeniu public) se cântă în Do major, în mâna dreaptă, pe corzile Mi–Fa–Sol–Re–Do. Cântă lent, ritm egal, digitație 1–2–3. Piesa completă este în fila „Piese”, cu mod ascultare și mod ghidat.</p>
<p>Mai jos corzile necesare luminează pe rând: ciupește coarda aprinsă.</p>`,
      demo(el) { el.append(pieceTrainer(['oda'])); },
    },
  ];

  /* ---------- player de acorduri / progresii ---------- */
  function chordPlayer(o) {
    o = o || {};
    const hp = makeHarp({ start: 0, count: o.compact ? 12 : 12, noinfo: true });
    const bg = bag(); let pat = S.store.get('harpaceltica.pat', 3), prog = S.store.get('harpaceltica.prog', 1), bpm = 80, curBar = -1;
    pat = Math.min(pat, PATTERNS.length - 1); prog = Math.min(prog, PROGS.length - 1);
    const grid = h('div.hc-chords');
    function drawGrid() {
      grid.replaceChildren(...DEG.map((dg, d) => {
        const r = rootIdx(d);
        return h('button.btn.hc-chord' + (d === curBar ? '.cur' : ''), { type: 'button', 'aria-label': 'Acord ' + chordName(r), onclick: () => { A.ctx(); hp.show(r); playOffsets(hp, r, [0, 2, 4, 7], A.now() + 0.02, 0.05); } },
          h('b', chordName(r)), h('small', dg), h('small', [r, r + 2, r + 4].map((i) => nameOf(i)).join(' ')));
      }));
    }
    refreshers.push(() => { if (grid.isConnected) drawGrid(); });
    const mkSel = (opts, val, fn, label) => h('label.field', { style: { flex: '1 1 160px' } }, label, h('select.input', { onchange: (e) => fn(+e.target.value) }, opts.map((x, k) => h('option', { value: k, selected: k === val }, x.n))));
    const sp = h('input', { type: 'range', min: 50, max: 130, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; lb.textContent = bpm + ' BPM'; if (m) m.bpm = bpm; } }), lb = h('span.num.small', bpm + ' BPM');
    const queue = []; let count = 0, m = null;
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => { if (m && m.running) { m.stop(); return; } A.ctx(); m.start(); } }, 'Pornește progresia');
    m = S.metronome({
      bpm, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, time) {
        const bar = Math.floor(count / 8) % 4; count++;
        const d = PROGS[prog].d[bar], r = rootIdx(d), offs = PATTERNS[pat].st[step];
        queue.push({ bar, d, r, offs });
        if (offs) offs.forEach((of, k) => hp.play(Math.max(0, Math.min(NS - 1, r + of)), { when: time + k * 0.03, gain: 0.5, silent: true }));
      },
      onStep() {
        const e = queue.shift(); if (!e) return;
        if (e.d !== curBar) { curBar = e.d; drawGrid(); hp.show(e.r); }
        if (e.offs) e.offs.forEach((of) => { const i = Math.max(0, Math.min(NS - 1, e.r + of)); hp.vib(i); hp.mark(i, 'on', 200); });
      },
      onStop() { count = 0; queue.length = 0; curBar = -1; drawGrid(); playBtn.textContent = 'Pornește progresia'; },
    });
    const origStart = m.start; m.start = () => { origStart(); playBtn.textContent = 'Oprește'; };
    S.onLeave(() => m.stop());
    drawGrid();
    return h('div.col',
      stage(hp.el, leverPanel()),
      h('div.row', mkSel(PROGS, prog, (v) => { prog = v; S.store.set('harpaceltica.prog', v); }, 'Progresie'), mkSel(PATTERNS, pat, (v) => { pat = v; S.store.set('harpaceltica.pat', v); }, 'Model de acompaniament')),
      h('div.row', playBtn, sp, lb, h('button.btn', { type: 'button', onclick: damp }, 'Amortizează')),
      h('div.muted.small', 'Acordurile treptelor în tonalitatea aleasă (apasă pentru a asculta):'), grid);
  }

  /* ---------- pieseler (ascultă / ghidat) ---------- */
  function pieceTrainer(ids) {
    const list = ids ? PIECES.filter((p) => ids.includes(p.id)) : PIECES;
    const hp = makeHarp({ nolever: true, start: 0, count: 12 }); const bg = bag();
    let pi = 0, mode = 'idle', pos = 0, ok = 0, bad = 0, items = seqOf(list[0]);
    const notes = h('div.hc-notes'), status = h('div.note', 'Alege ascultă sau cântă ghidat. Pârghiile sunt coborâte pentru piese în Do major.');
    const sel = ids && ids.length === 1 ? null : h('label.field', 'Piesa', h('select.input', { onchange: (e) => { pi = +e.target.value; load(); } }, list.map((p, k) => h('option', { value: k }, p.title))));
    const bpm = h('input', { type: 'range', min: 40, max: 150, value: list[0].bpm, 'aria-label': 'Tempo' }), lb = h('span.num.small', list[0].bpm + ' BPM');
    bpm.oninput = () => { lb.textContent = bpm.value + ' BPM'; };
    function load() {
      stop(); items = seqOf(list[pi]); bpm.value = list[pi].bpm; lb.textContent = bpm.value + ' BPM';
      notes.replaceChildren(...items.map((it) => h('span', nameOf(it.i, true)))); hp.show(Math.max(0, Math.min(...items.map((x) => x.i)) - 1));
      const best = S.store.get('harpaceltica.best.' + list[pi].id, null);
      status.textContent = 'Piesa are ' + items.length + ' note.' + (best != null ? ' Cel mai bun scor ghidat: ' + best + '%.' : '');
    }
    function mark(k) { [...notes.children].forEach((s, j) => { s.classList.toggle('cur', j === k); s.classList.toggle('done', j < k); }); }
    function stop() { bg.clear(); mode = 'idle'; hp.target(-1); hp.onPluck = null; mark(-1); }
    function listen() { stop(); mode = 'listen'; runSeq(hp, items, +bpm.value, bg, () => { mark(-1); mode = 'idle'; }, (it, k) => { hp.show(it.i); mark(k); }); }
    function guided() {
      stop(); mode = 'guided'; pos = 0; ok = 0; bad = 0; A.ctx(); mark(0); hp.target(items[0].i);
      status.textContent = 'Ciupește coarda aprinsă, în ordine.';
      hp.onPluck = (i) => {
        if (mode !== 'guided') return;
        if (i === items[pos].i) { ok++; pos++; mark(pos); if (pos >= items.length) { const pct = Math.round(100 * ok / (ok + bad)); const id = 'harpaceltica.best.' + list[pi].id; const b = S.store.get(id, null); if (b == null || pct > b) S.store.set(id, pct); status.textContent = 'Gata! Precizie ' + pct + '% (' + bad + ' greșeli).'; stop(); mark(items.length); } else hp.target(items[pos].i); }
        else { bad++; hp.mark(i, 'bad', 400); }
      };
    }
    load();
    return h('div.col', sel, stage(hp.el), notes, status,
      h('div.row', btn('Ascultă', listen, 'primary'), btn('Cântă ghidat', guided, 'primary'), btn('Stop', () => { stop(); damp(); }), bpm, lb));
  }

  /* ---------- tab ANTRENAMENT ---------- */
  function trainTab(el) {
    const bg = bag(); let mode = 'find';
    const modes = [['find', 'Găsește coarda'], ['ear', 'Urechea'], ['lever', 'Pârghia potrivită']];
    const head = h('div.row'), body = h('div.col');
    const draw = () => { head.replaceChildren(...modes.map(([k, n]) => h('button.btn' + (k === mode ? '.on' : ''), { type: 'button', 'aria-pressed': k === mode ? 'true' : 'false', onclick: () => { mode = k; bg.clear(); draw(); } }, n))); body.replaceChildren(); ({ find: gFind, ear: gEar, lever: gLever })[mode](body); };
    function shell(box, key, ask) {
      const R = 10; let round = 0, score = 0, active = false;
      const best = () => S.store.get('harpaceltica.rec.' + key, 0);
      const stat = h('div.row.small', h('span.chip.num', 'Rundă 0/' + R), h('span.chip.num', 'Scor 0'), h('span.muted', 'Record: ' + best() + '/' + R));
      const msg = h('div.hc-q', 'Apasă Start.'), area = h('div.col');
      const upd = () => { stat.children[0].textContent = 'Rundă ' + round + '/' + R; stat.children[1].textContent = 'Scor ' + score; stat.children[2].textContent = 'Record: ' + best() + '/' + R; };
      const next = () => { if (round >= R) { active = false; if (score > best()) S.store.set('harpaceltica.rec.' + key, score); msg.textContent = 'Final: ' + score + ' din ' + R + '. Apasă Start pentru încă o rundă.'; area.replaceChildren(); upd(); return; } round++; upd(); ask(area, msg, (good, text) => { if (!active) return; if (good) score++; msg.textContent = (good ? 'Corect. ' : 'Nu chiar. ') + text; msg.className = 'hc-q ' + (good ? 'good' : 'bad'); upd(); bg.after(1100, () => { msg.className = 'hc-q'; next(); }); }); };
      const start = h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); round = 0; score = 0; active = true; next(); } }, 'Start');
      box.append(stat, msg, area, h('div.row', start));
      return { area, msg };
    }
    function gFind(box) {
      const hp = makeHarp({ nolever: true, hideLabels: true, start: 7, count: 10, noinfo: true });
      box.append(h('p.muted', 'Numele corzilor sunt ascunse; folosește culorile (Do roșu, Fa negru) și numără.'));
      box.append(stage(hp.el), h('label.row', h('input', { type: 'checkbox', onchange: (e) => hp.el.classList.toggle('hc-nolbl', !e.target.checked) }), ' Arată numele'));
      let want = 0, answer = null, last = -1;
      shell(box, 'find', (area, msg, report) => {
        do { want = Math.floor(Math.random() * 7); } while (want === last); last = want;
        msg.textContent = 'Atinge o coardă ' + RO[want];
        answer = report; hp.onPluck = (i) => { if (!answer) return; const a = answer; answer = null; a(i % 7 === want, 'ai atins ' + nameOf(i, true) + '.'); };
      });
    }
    function gEar(box) {
      const hp = makeHarp({ nolever: true, start: 7, count: 8, noinfo: true });
      box.append(h('p.muted', 'Ascultă o coardă și alege numele ei (octava nu contează).'), stage(hp.el));
      let cur = 0, answer = null;
      const play = () => { A.ctx(); hp.play(cur, { silent: true, gain: 0.7 }); };
      const sh = shell(box, 'ear', (area, msg, report) => {
        cur = 7 + Math.floor(Math.random() * 14); msg.textContent = 'Ce notă este?'; answer = report;
        area.replaceChildren(h('div.hc-ans', RO.map((n, k) => h('button.btn', { type: 'button', onclick: () => { if (!answer) return; const a = answer; answer = null; hp.show(cur); hp.vib(cur); a(k === cur % 7, 'era ' + RO[cur % 7] + '.'); } }, n)), btn('Ascultă iar', play)));
        setTimeout(play, 150);
      });
    }
    function gLever(box) {
      box.append(h('p.muted', 'Care pârghie trebuie ridicată ca să obții nota cerută dintr-o harpă acordată în Do major?'));
      const T = [['Fa♯', 3], ['Do♯', 0], ['Sol♯', 4], ['Re♯', 1], ['La♯', 5]];
      let want = 0, answer = null;
      shell(box, 'lever', (area, msg, report) => {
        want = Math.floor(Math.random() * T.length); msg.textContent = 'Vrei ' + T[want][0] + '. Ce pârghie ridici?'; answer = report;
        area.replaceChildren(h('div.hc-ans', RO.map((n, k) => h('button.btn', { type: 'button', onclick: () => { if (!answer) return; const a = answer; answer = null; leverClick(); a(k === T[want][1], 'pentru ' + T[want][0] + ' ridici pârghia ' + RO[T[want][1]] + '.'); } }, n))));
      });
    }
    draw(); el.append(head, body);
  }

  /* ---------- tab REFERINȚĂ ---------- */
  function refTab(el) {
    const rows = KEYS.map((k, i) => h('tr', h('td', k.n), h('td', k.lev.length ? k.lev.map((l) => RO[LET.indexOf(l)] + '♯').join(', ') : 'nicio pârghie'),
      h('td', [0, 1, 2, 3, 4, 5, 6, 7].map((j) => M.ro(midiOf(7 + k.ton + j, true) + (k.lev.includes(LET[(k.ton + j) % 7]) ? 1 : 0))).join(' ')),
      h('td', btn('Aplică', () => { setKey(i); leverClick(); }))));
    el.append(
      h('div.card', h('h3', 'Tonalități prin pârghii (harpă acordată în Do)'), h('div.scroll-x', h('table.hc-tbl', h('thead', h('tr', ['Tonalitate', 'Pârghii ridicate', 'Gama', ''].map((t) => h('th', t)))), h('tbody', rows))),
        h('p.small.muted', 'Harpele acordate în Mi♭ au bemoli în „starea de repaus”; pârghiile ridicate acolo dau Mi♭ → Mi etc. Verifică acordajul de bază al harpei tale.')),
      h('div.card', h('h3', 'Culoarea corzilor'), h('p', h('span.hc-dot', { style: { background: '#d2453d' } }), 'Do = roșu'), h('p', h('span.hc-dot', { style: { background: '#111', boxShadow: '0 0 0 1px #888' } }), 'Fa = negru (uneori albastru)'), h('p', h('span.hc-dot', { style: { background: '#e9e4d3', border: '1px solid #aaa' } }), 'Restul = albe sau naturale')),
      h('div.card', h('h3', 'Digitația'), h('p', '1 = degetul mare, 2 = arătătorul, 3 = mijlociul, 4 = inelarul. Degetul mic nu se folosește.')),
      h('div.card', h('h3', 'Acordurile gamei Do major'), h('p', 'I Do major (Do–Mi–Sol), ii Re minor (Re–Fa–La), iii Mi minor (Mi–Sol–Si), IV Fa major (Fa–La–Do), V Sol major (Sol–Si–Re), vi La minor (La–Do–Mi), vii° Si diminuat (Si–Re–Fa). Pe harpă fiecare acord = trei corzi alternate (1–3–5).')),
      h('div.card', h('h3', 'Dicționar'), h('p', h('strong', 'Glissando'), ': alunecarea degetului peste corzi. ', h('strong', 'Arpegiu'), ': notele acordului una după alta. ', h('strong', 'Pârghie'), ': mecanism care ridică o coardă un semiton. ', h('strong', 'Amortizare'), ': oprirea sunetului cu palma. ', h('strong', 'Consolă'), ': partea de sus a harpei cu cuiele.')));
  }

  /* ---------- tab CÂNTĂ ---------- */
  function playTab(el) {
    const hp = makeHarp({ keys: true, start: 7 }); const bg = bag();
    const sp = h('input', { type: 'range', min: 25, max: 160, value: 55, 'aria-label': 'Viteză glissando' });
    const lastCnt = () => 0;
    const arp = () => { const t = 7 + KEYS[keyIdx].ton; hp.show(t); runSeq(hp, [0, 2, 4, 7, 9, 7, 4, 2, 0].map((o, k) => ({ i: Math.min(NS - 1, t + o), b: k * 0.5, d: 0.5 })), 100, bg); };
    const gl = (up) => { const a = up ? 0 : NS - 1, b = up ? NS - 1 : 0; hp.show(up ? 0 : NS - 1); gliss(hp, a, b, +sp.value, bg); };
    el.append(stage(hp.el, leverPanel(),
      h('div.row', btn('Glissando ↑', () => gl(true), 'primary'), btn('Glissando ↓', () => gl(false), 'primary'), btn('Arpegiu în tonalitate', arp), btn('Amortizează', damp), h('label.small.muted', 'Viteză ', sp)),
      h('p.muted.small', 'Ciupește corzile cu degetul sau mouse-ul; trage degetul peste ele pentru glissando. Tastatură: rândul de jos z x c v b n m = Do3…Si3, rândul asdfghj = Do4…Si4, qwertyu = Do5…Si5, 1–5 = Do6…Sol6. Corzile roșii sunt Do, cele negre Fa.')));
  }

  S.register({
    id: 'harpaceltica', name: 'Harpă celtică', family: 'Coarde',
    tagline: 'Harpa de mână cu pârghii de semiton: arpegii, glissando și acorduri sparte.',
    intro: 'Corzi diatonice colorate (Do roșu, Fa negru), pârghii care schimbă tonalitatea și un sunet limpede, care curge prin arpegii și glissando.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: playTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render(el) { el.append(pieceTrainer()); } },
      { id: 'acorduri', label: 'Acorduri și arpegii', render(el) { el.append(chordPlayer()); } },
      { id: 'referinta', label: 'Referință', render: refTab },
    ],
  });
})();
