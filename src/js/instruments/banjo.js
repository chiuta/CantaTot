/* SPDX-License-Identifier: Apache-2.0 */
/* Banjo cu 5 corzi (acordaj Sol deschis, gDGBD) — modul pentru Școala de instrumente. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('banjo-style')) {
    const st = document.createElement('style');
    st.id = 'banjo-style';
    st.textContent = `
.banjo-fb { display: grid; grid-template-columns: 58px repeat(12, minmax(46px, 1fr)); min-width: 620px; user-select: none; }
.banjo-fb > * { min-width: 0; }
.banjo-fnum { text-align: center; font-size: .74rem; color: #9db0aa; padding: 2px 0 4px; font-variant-numeric: tabular-nums; }
.banjo-fnum.mark { color: #e0a443; font-weight: 700; }
.banjo-cell { position: relative; height: 44px; border: 0; border-right: 3px solid #8d979a; background: #2a1d14; color: #14201e; cursor: pointer; padding: 0; font: 700 .72rem var(--font-body); }
.banjo-cell::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: #d9e2dd; opacity: .85; pointer-events: none; }
.banjo-cell.wound::before { height: 3px; background: #e0a443; }
.banjo-cell span { position: relative; z-index: 1; display: none; min-width: 30px; height: 26px; line-height: 26px; border-radius: 13px; padding: 0 5px; background: #d9e2dd; }
.banjo-fb.names .banjo-cell span { display: inline-block; opacity: .5; }
.banjo-cell.sel span, .banjo-fb.names .banjo-cell.sel span { display: inline-block; opacity: 1; background: #e0a443; }
.banjo-cell.ask span { display: inline-block; opacity: 1; background: #e0a443; box-shadow: 0 0 0 4px rgba(224,164,67,.3); }
.banjo-cell.hit span { display: inline-block; opacity: 1; background: #7fd6a8; }
.banjo-cell:hover { background: #38271b; }
.banjo-cell.open { background: #14201e; border-right: 6px solid #efe9da; color: #14201e; }
.banjo-cell.open span { display: inline-block; opacity: 1; background: #33443f; color: #e9efe9; }
.banjo-cell.open.sel span { background: #e0a443; color: #14201e; }
.banjo-cell.peg { border-radius: 14px 0 0 14px; border-right: 6px solid #efe9da; }
.banjo-void { height: 44px; }
.banjo-slabel { display: flex; align-items: center; justify-content: flex-end; padding-right: 8px; font-size: .78rem; color: #9db0aa; grid-column: 1; }
.banjo-pads { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.banjo-pad { min-height: 76px; border-radius: 12px; border: 1px solid #33443f; background: #1d2b28; color: #e9efe9; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 6px 2px; touch-action: manipulation; font-family: var(--font-body); }
.banjo-pad b { font: 800 1.5rem var(--font-display); color: #e0a443; line-height: 1; }
.banjo-pad small { font-size: .72rem; color: #9db0aa; line-height: 1.2; text-align: center; }
.banjo-pad em { font-style: normal; font-size: .85rem; font-weight: 700; }
.banjo-pad.flash, .banjo-pad:active { background: #3a2e17; border-color: #e0a443; }
.banjo-pad.next { border-color: #e0a443; box-shadow: inset 0 0 0 2px #e0a443; }
.banjo-pad.wrong { background: #5a221c; border-color: #ef7d70; }
.banjo-tab { display: flex; flex-direction: column; gap: 6px; }
.banjo-tab svg { display: block; max-width: 100%; height: auto; font-family: var(--font-body); }
.banjo-tab .hl { fill: #e0a443; opacity: 0; }
.banjo-tab .hl.on { opacity: .28; }
.banjo-tab .bg { fill: var(--stage); }
.banjo-diag { color: var(--ink); width: 112px; height: 138px; flex: none; }
.banjo-chord { cursor: pointer; text-align: left; font: inherit; color: inherit; flex-direction: row; align-items: center; gap: 12px; }
.banjo-chord:hover, .banjo-chord.on { border-color: var(--brass); }
.banjo-chords { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
.banjo-part { transition: opacity .15s; }
.banjo-parts.pick .banjo-part { opacity: .3; }
.banjo-parts.pick .banjo-part.on { opacity: 1; }
.banjo-parts svg { display: block; width: 100%; max-width: 620px; height: auto; margin: 0 auto; }
.banjo-big { font: 800 2rem var(--font-display); line-height: 1.1; }
.banjo-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.banjo-opts .btn { min-height: 48px; }
.banjo-opts .btn.right { background: #1f5d50; border-color: #7fd6a8; }
.banjo-opts .btn.miss { background: #5a221c; border-color: #ef7d70; }
.banjo-meter { height: 10px; border-radius: 5px; background: #1d2b28; position: relative; overflow: hidden; }
.banjo-meter i { position: absolute; top: 0; bottom: 0; width: 4px; margin-left: -2px; background: #e0a443; border-radius: 2px; }
.banjo-meter::after { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: #7fd6a8; }
@media (max-width: 520px) {
  .banjo-pads { gap: 5px; }
  .banjo-pad { min-height: 68px; }
  .banjo-pad small { font-size: .64rem; }
  .banjo-chords { grid-template-columns: minmax(0, 1fr); }
}`;
    document.head.appendChild(st);
  }

  /* ---------- date muzicale ---------- */
  // Acordaj Sol deschis: coarda 5 (scurtă) Sol4, apoi 4 = Re3, 3 = Sol3, 2 = Si3, 1 = Re4.
  const OPEN = { 5: 67, 4: 50, 3: 55, 2: 59, 1: 62 };
  const FINGER = { 5: 'T', 4: 'T', 3: 'T', 2: 'I', 1: 'M' };
  const KEYS = { a: 5, s: 4, d: 3, j: 2, k: 1 };
  const KEYOF = { 5: 'A', 4: 'S', 3: 'D', 2: 'J', 1: 'K' };
  // Coarda a 5-a începe la tasta 5: liberă = 0 (sau 5), apăsată la tasta f (>5) urcă f-5 semitonuri.
  const midiAt = (s, f) => (s === 5 ? OPEN[5] + (f > 5 ? f - 5 : 0) : OPEN[s] + f);
  const ro = (m) => M.ro(m);
  const roL = (m) => M.ro(m) + ' (' + M.name(m, false) + ')';

  // frets/fingers: corzile 4-3-2-1. tones = clasele de înălțimi ale acordului (verificate la încărcare).
  const CHORDS = [
    { id: 'G', name: 'Sol', letter: 'G', frets: [0, 0, 0, 0], fingers: [0, 0, 0, 0], tones: [7, 11, 2], tip: 'Toate corzile libere. Nu apeși nimic!' },
    { id: 'C', name: 'Do', letter: 'C', frets: [2, 0, 1, 2], fingers: [2, 0, 1, 3], tones: [0, 4, 7], tip: 'Arătător pe coarda 2, mijlociu pe 4, inelar pe 1.' },
    { id: 'D7', name: 'Re7', letter: 'D7', frets: [0, 2, 1, 0], fingers: [0, 2, 1, 0], tones: [2, 6, 9, 0], tip: 'Două degete: arătător pe coarda 2, mijlociu pe 3. Forma simplă, fără Fa♯.' },
    { id: 'D', name: 'Re', letter: 'D', frets: [0, 2, 3, 4], fingers: [0, 1, 2, 3], tones: [2, 6, 9], tip: 'Coarda 4 rămâne liberă (Re).' },
    { id: 'Em', name: 'Mi minor', letter: 'Em', frets: [2, 0, 0, 2], fingers: [1, 0, 0, 2], tones: [4, 7, 11], tip: 'Corzile 4 și 1 la tasta 2.' },
    { id: 'Am', name: 'La minor', letter: 'Am', frets: [2, 2, 1, 2], fingers: [2, 3, 1, 4], tones: [9, 0, 4], tip: 'Ca Do, plus degetul 3 pe coarda 3.' },
    { id: 'F', name: 'Fa', letter: 'F', frets: [3, 2, 1, 3], fingers: [3, 2, 1, 4], tones: [5, 9, 0], tip: 'Forma „F”: se poate muta pe tot griful.' },
    { id: 'A', name: 'La', letter: 'A', frets: [2, 2, 2, 2], fingers: [1, 1, 1, 1], tones: [9, 1, 4], tip: 'Bareu cu arătătorul la tasta 2.' },
    { id: 'A7', name: 'La7', letter: 'A7', frets: [2, 2, 2, 5], fingers: [1, 1, 1, 4], tones: [9, 1, 4, 7], tip: 'Bareu la tasta 2 și degetul mic la tasta 5.' },
    { id: 'E', name: 'Mi', letter: 'E', frets: [2, 1, 0, 2], fingers: [2, 1, 0, 3], tones: [4, 8, 11], tip: 'Coarda 2 rămâne liberă (Si).' },
    { id: 'E7', name: 'Mi7', letter: 'E7', frets: [2, 1, 0, 0], fingers: [2, 1, 0, 0], tones: [4, 8, 11, 2], tip: 'Ca Mi, dar coarda 1 liberă (Re).' },
    { id: 'Dm', name: 'Re minor', letter: 'Dm', frets: [0, 2, 3, 3], fingers: [0, 1, 2, 3], tones: [2, 5, 9], tip: 'Ca Re, cu coarda 1 la tasta 3.' },
    { id: 'Bm', name: 'Si minor', letter: 'Bm', frets: [4, 4, 3, 4], fingers: [2, 3, 1, 4], tones: [11, 2, 6], tip: 'Forma lui La minor, mutată două taste mai sus.' },
    { id: 'G7', name: 'Sol7', letter: 'G7', frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3], tones: [7, 11, 2, 5], tip: 'Un singur deget: coarda 1, tasta 3 (Fa).' },
    { id: 'C7', name: 'Do7', letter: 'C7', frets: [2, 3, 1, 2], fingers: [2, 4, 1, 3], tones: [0, 4, 7, 10], tip: 'Ca Do, plus coarda 3 la tasta 3 (Si♭).' },
    { id: 'Bb', name: 'Si♭', letter: 'B♭', frets: [3, 3, 3, 3], fingers: [1, 1, 1, 1], tones: [10, 2, 5], tip: 'Bareu la tasta 3.' },
  ];
  const chord = (id) => CHORDS.find((c) => c.id === id);
  const chordFret = (c, s) => (s === 5 ? 0 : c.frets[4 - s]);
  CHORDS.forEach((c) => { c.drone = c.tones.includes(7); });

  // Rulouri: 8 optimi. strings[i] = coarda (sau [5,1] pentru ciupit simultan, null = pauză).
  const ROLLS = [
    { id: 'forward', name: 'Forward roll (înainte)', strings: [3, 2, 1, 5, 2, 1, 5, 1], fingers: 'TIMTIMTM' },
    { id: 'backward', name: 'Backward roll (înapoi)', strings: [1, 2, 5, 1, 2, 5, 1, 2], fingers: 'MITMITMI' },
    { id: 'alt', name: 'Alternating thumb (policele alternează)', strings: [3, 2, 5, 1, 4, 2, 5, 1], fingers: 'TITMTITM' },
    { id: 'fr', name: 'Forward-reverse (dus-întors)', strings: [3, 2, 1, 5, 1, 2, 3, 1], fingers: 'TIMTMITM' },
    { id: 'forward2', name: 'Forward roll pornit cu arătătorul', strings: [2, 1, 5, 2, 1, 5, 2, 1], fingers: 'IMTIMTIM' },
    { id: 'foggy', name: 'Rulou „Foggy Mountain”', strings: [2, 1, 2, 1, 5, 2, 1, 5], fingers: 'IMTMTIMT' },
    { id: 'pinch', name: 'Bas – ciupit (pinch)', strings: [3, null, [5, 1], null, 4, null, [5, 1], null], fingers: ['T', '', 'T+M', '', 'T', '', 'T+M', ''] },
  ];
  const roll = (id) => ROLLS.find((r) => r.id === id);
  const PROGS = [
    { id: 'G', name: 'Sol (corzi libere)', seq: ['G', 'G'] },
    { id: 'C', name: 'Do', seq: ['C', 'C'] },
    { id: 'D7', name: 'Re7', seq: ['D7', 'D7'] },
    { id: 'Em', name: 'Mi minor', seq: ['Em', 'Em'] },
    { id: 'GCGD', name: 'Sol – Do – Sol – Re7', seq: ['G', 'C', 'G', 'D7'] },
    { id: 'GGCD', name: 'Sol – Sol – Do – Re7', seq: ['G', 'G', 'C', 'D7'] },
    { id: 'GECD', name: 'Sol – Mi minor – Do – Re7', seq: ['G', 'Em', 'C', 'D7'] },
  ];
  function rollEvents(r, seq) {
    const out = [];
    seq.forEach((cid) => {
      const c = chord(cid);
      r.strings.forEach((s, j) => {
        if (s == null) { out.push(null); return; }
        const arr = Array.isArray(s) ? s : [s];
        const ev = { s: arr[0], f: chordFret(c, arr[0]), fin: r.fingers[j] };
        if (arr.length > 1) ev.extra = arr.slice(1).map((x) => ({ s: x, f: chordFret(c, x) }));
        if (j === 0) ev.ch = c.name;
        out.push(ev);
      });
    });
    return out;
  }

  /* ---------- sunet ---------- */
  const voices = {};
  function pluck(s, f, o) {
    o = o || {};
    const when = o.when || 0;
    if (voices[s]) { try { voices[s].stop(when || undefined); } catch (e) {} }
    const hz = M.freq(midiAt(s, f));
    // banjo: atac tare, foarte luminos, stingere rapidă
    voices[s] = A.pluck(hz, { when, dur: 1.1, bright: 0.96, gain: o.gain == null ? 0.5 : o.gain });
    if (!o.soft) A.noise({ when, dur: 0.025, gain: 0.05, filter: 'highpass', freq: 3500 });
    return voices[s];
  }
  function playEv(ev, t, stepDur) {
    if (!ev) return;
    pluck(ev.s, ev.f, { when: t });
    (ev.extra || []).forEach((x) => pluck(x.s, x.f, { when: t }));
    if (ev.to != null) pluck(ev.s, ev.to, { when: t + stepDur / 2, gain: 0.34, soft: true });
  }
  function playSeq(evs, bpm) {
    const sd = 30 / bpm;
    return S.ui.schedule(evs.map((ev, i) => ({ t: i / 2, fn: (t) => playEv(ev, t, sd) })), bpm);
  }
  function strum(c, withDrone) {
    const t = A.now() + 0.03;
    [4, 3, 2, 1].forEach((s, i) => pluck(s, chordFret(c, s), { when: t + i * 0.035, gain: 0.42 }));
    if (withDrone) pluck(5, 0, { when: t + 0.16, gain: 0.36 });
  }
  function tap(el, fn) {
    el.addEventListener('pointerdown', (e) => { if (e.button) return; fn(e); });
    el.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
    return el;
  }
  function bindKeys(fn) {
    const on = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target && e.target.tagName;
      if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      const s = KEYS[(e.key || '').toLowerCase()];
      if (s) { e.preventDefault(); fn(s); }
    };
    document.addEventListener('keydown', on);
    S.onLeave(() => document.removeEventListener('keydown', on));
  }
  const timers = new Set();
  function later(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
    S.onLeave(clearTimers);
    return id;
  }
  function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }

  /* ---------- componente ---------- */
  // Tabulatură pe 5 linii (coarda 1 sus, coarda 5 jos). evs: [{s,f,fin,ch,mel,to,tech,extra}|null], 8 pași pe măsură.
  function tabView(evs, o) {
    o = o || {};
    const small = window.innerWidth < 700;
    const per = (small ? Math.min(2, o.perRow || 2) : o.perRow || 2) * 8;
    const SW = small ? 21 : 26, L = 30, TOP = 26, GAP = 14;
    const el = h('div.banjo-tab', { role: 'img', 'aria-label': o.label || 'Tabulatură pentru banjo' });
    for (let a = 0; a < evs.length; a += per) {
      const part = evs.slice(a, a + per), W = L + part.length * SW + 6, H = TOP + 4 * GAP + 34;
      const y = (s) => TOP + (s - 1) * GAP;
      let g = '';
      part.forEach((ev, i) => { g += `<rect class="hl" data-i="${a + i}" x="${L + i * SW}" y="${TOP - 10}" width="${SW}" height="${4 * GAP + 20}" rx="5"/>`; });
      for (let s = 1; s <= 5; s++) {
        g += `<line x1="${L}" x2="${W - 6}" y1="${y(s)}" y2="${y(s)}" stroke="#5a6d67" stroke-width="1"/>`;
        g += `<text x="${L - 12}" y="${y(s) + 4}" font-size="10" fill="#7d908a" text-anchor="middle">${s}</text>`;
      }
      for (let b = 0; b <= part.length; b += 8) g += `<line x1="${L + b * SW}" x2="${L + b * SW}" y1="${y(1)}" y2="${y(5)}" stroke="#8fa39c" stroke-width="${b === part.length && a + b >= evs.length ? 3 : 1.2}"/>`;
      part.forEach((ev, i) => {
        if (!ev) return;
        const x = L + (i + 0.5) * SW;
        const num = (s, txt, mel) => {
          const w = String(txt).length * 7 + 5;
          g += `<rect class="bg" x="${x - w / 2}" y="${y(s) - 7}" width="${w}" height="14"/>`;
          g += `<text x="${x}" y="${y(s) + 4.5}" font-size="${String(txt).length > 2 ? 11.5 : 13}" font-weight="700" fill="${mel ? '#e0a443' : '#e9efe9'}" text-anchor="middle">${txt}</text>`;
        };
        num(ev.s, ev.to != null ? ev.f + ev.tech + ev.to : ev.f, ev.mel || ev.to != null);
        (ev.extra || []).forEach((x2) => num(x2.s, x2.f, false));
        if (ev.fin) g += `<text x="${x}" y="${y(5) + 22}" font-size="${ev.fin.length > 1 ? 9 : 11}" font-weight="600" fill="#9db0aa" text-anchor="middle">${ev.fin}</text>`;
        if (ev.ch) g += `<text x="${x - SW / 2 + 3}" y="${TOP - 13}" font-size="12" font-weight="700" fill="#e0a443">${ev.ch}</text>`;
      });
      const box = h('div', { html: `<svg viewBox="0 0 ${W} ${H}" width="${W * 1.25}" xmlns="http://www.w3.org/2000/svg">${g}</svg>` });
      el.append(box.firstChild);
    }
    const hl = [...el.querySelectorAll('.hl')];
    let last = -1;
    el.highlight = (i) => { if (hl[last]) hl[last].classList.remove('on'); last = i; if (hl[i]) hl[i].classList.add('on'); };
    return el;
  }

  // Redare în buclă a unei liste de evenimente, cu tempo și tabulatură sincronizată.
  let activeLoop = null;
  function looper(o) {
    let m = null;
    const L = {
      get running() { return !!(m && m.running); },
      start() {
        if (activeLoop && activeLoop !== L) activeLoop.stop();
        L.stop(); activeLoop = L;
        const evs = o.events();
        m = S.metronome({
          bpm: o.bpm(), steps: evs.length, stepsPerBeat: 2, click: o.click ? o.click() : false,
          onSchedule: (i, t) => playEv(evs[i], t, 30 / m.bpm),
          onStep: (i) => o.onStep && o.onStep(i),
          onStop: () => { if (o.onStep) o.onStep(-1); if (o.onStop) o.onStop(); },
        });
        m.start();
      },
      stop() { if (m && m.running) m.stop(); },
      setBpm(b) { if (m) m.bpm = b; },
      setClick(c) { if (m) m.click = c; },
    };
    return L;
  }

  // Antrenor de rulouri. cfg: {rolls:[id], progs:[id], bpm, events (fixe), title, note}
  function trainer(root, cfg) {
    const rolls = (cfg.rolls || ROLLS.map((r) => r.id)).map(roll);
    const progs = (cfg.progs || PROGS.map((p) => p.id)).map((id) => PROGS.find((p) => p.id === id));
    let r = rolls[0], p = progs[0], bpm = cfg.bpm || 80, click = cfg.click !== false, tab = null;
    const tabBox = h('div.scroll-x');
    const events = () => cfg.events || rollEvents(r, p.seq);
    const lp = looper({
      events, bpm: () => bpm, click: () => click,
      onStep: (i) => tab && tab.highlight(i),
      onStop: () => { btn.textContent = 'Pornește bucla'; btn.setAttribute('aria-pressed', 'false'); btn.classList.add('primary'); },
    });
    const redraw = () => {
      const was = lp.running; lp.stop();
      tab = tabView(events(), { perRow: cfg.perRow });
      tabBox.replaceChildren(tab);
      if (was) go();
    };
    const go = () => { lp.start(); btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); btn.classList.remove('primary'); };
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => (lp.running ? lp.stop() : go()) }, 'Pornește bucla');
    const lab = h('span.num', { style: { minWidth: '64px' } }, bpm + ' BPM');
    const range = h('input', { type: 'range', min: 40, max: 200, step: 2, value: bpm, 'aria-label': 'Tempo', style: { flex: '1 1 120px', minWidth: '100px', maxWidth: '260px' }, oninput: () => { bpm = +range.value; lab.textContent = bpm + ' BPM'; lp.setBpm(bpm); } });
    const clk = h('button.btn', { type: 'button', 'aria-pressed': String(click), onclick: () => { click = !click; clk.setAttribute('aria-pressed', String(click)); lp.setClick(click); } }, 'Metronom');
    const sels = h('div.row');
    if (!cfg.events && rolls.length > 1) {
      const sel = h('select', { onchange: () => { r = roll(sel.value); redraw(); } }, rolls.map((x) => h('option', { value: x.id }, x.name)));
      sels.append(h('label.field', { style: { flex: '1 1 200px' } }, 'Rulou', sel));
    }
    if (!cfg.events && progs.length > 1) {
      const sel = h('select', { onchange: () => { p = PROGS.find((x) => x.id === sel.value); redraw(); } }, progs.map((x) => h('option', { value: x.id }, x.name)));
      sels.append(h('label.field', { style: { flex: '1 1 200px' } }, 'Acord / progresie', sel));
    }
    const stage = h('div.stage',
      cfg.title && h('h3', cfg.title),
      sels.children.length ? sels : null,
      tabBox,
      h('div.row', btn, clk, range, lab),
      h('p.muted.small', cfg.note || 'Cifrele arată tasta apăsată (0 = coardă liberă), literele de dedesubt arată degetul mâinii drepte: T = police, I = arătător, M = mijlociu. Tempo în pătrimi; rulourile sunt optimi (două note pe bătaie).'));
    root.append(stage);
    redraw();
    return { stage, lp };
  }

  // Pad-uri pentru mâna dreaptă: 5 corzi, etichetate cu degetul care le ciupește.
  function padRow(o) {
    o = o || {};
    const el = h('div.banjo-pads');
    const pads = {};
    [5, 4, 3, 2, 1].forEach((s) => {
      const note = h('em');
      const b = h('button.banjo-pad', { type: 'button', 'aria-label': 'Coarda ' + s + ', degetul ' + FINGER[s] },
        h('b', FINGER[s]), note, h('small', 'coarda ' + s), h('small', { 'aria-hidden': 'true' }, 'tasta ' + KEYOF[s]));
      tap(b, () => fire(s));
      pads[s] = { b, note };
      el.append(b);
    });
    function fire(s) {
      const b = pads[s].b;
      if (o.onHit && o.onHit(s) === false) { b.classList.add('wrong'); later(() => b.classList.remove('wrong'), 220); return; }
      pluck(s, o.fret ? o.fret(s) : 0);
      b.classList.add('flash'); later(() => b.classList.remove('flash'), 130);
    }
    el.refresh = () => [5, 4, 3, 2, 1].forEach((s) => { pads[s].note.textContent = ro(midiAt(s, o.fret ? o.fret(s) : 0)); });
    el.fire = fire;
    el.mark = (s) => [5, 4, 3, 2, 1].forEach((x) => pads[x].b.classList.toggle('next', x === s));
    el.refresh();
    if (o.keys !== false) bindKeys(fire);
    return el;
  }

  // Grif cu 5 corzi (coarda 1 sus, ca în tabulatură). Coarda 5 începe la tasta 5.
  function fretboard(o) {
    o = o || {};
    const grid = h('div.banjo-fb' + (o.names ? '.names' : ''));
    const cells = {};
    const dots = [3, 5, 7, 10, 12];
    grid.append(h('div.banjo-fnum', { style: { gridColumn: '1' } }, 'liberă'));
    for (let f = 1; f <= 12; f++) grid.append(h('div.banjo-fnum' + (dots.includes(f) ? '.mark' : ''), String(f)));
    const mk = (s, f, cls) => {
      const m = midiAt(s, f);
      const b = h('button.banjo-cell' + (cls || '') + (s === 4 ? '.wound' : ''), { type: 'button', 'aria-label': 'Coarda ' + s + (f && !(s === 5 && f === 5) ? ', tasta ' + f : ' liberă') + ': ' + ro(m), onclick: () => o.onCell && o.onCell(s, f, m) }, h('span', ro(m)));
      cells[s + ':' + f] = b;
      return b;
    };
    for (let s = 1; s <= 5; s++) {
      if (s < 5) {
        grid.append(mk(s, 0, '.open'));
        for (let f = 1; f <= 12; f++) grid.append(mk(s, f));
      } else {
        grid.append(h('div.banjo-slabel', { style: { gridColumn: '1 / span 5' } }, 'coarda 5 pornește de la tasta 5 →'));
        grid.append(mk(5, 0, '.open.peg'));
        cells['5:5'] = cells['5:0'];
        for (let f = 6; f <= 12; f++) grid.append(mk(5, f));
      }
    }
    const el = h('div.scroll-x', grid);
    el.cell = (s, f) => cells[s + ':' + f];
    el.clear = (cls) => Object.values(cells).forEach((c) => c.classList.remove(cls));
    el.names = (on) => grid.classList.toggle('names', on);
    return el;
  }

  // Diagramă de acord: 4 corzi lungi (4-3-2-1 de la stânga), 5 taste.
  function diagram(c) {
    const X = (i) => 22 + i * 23, Y = (f) => 26 + f * 21;
    let g = `<rect x="${X(0) - 1}" y="${Y(0) - 3}" width="${X(3) - X(0) + 2}" height="4" fill="currentColor"/>`;
    for (let f = 1; f <= 5; f++) g += `<line x1="${X(0)}" x2="${X(3)}" y1="${Y(f)}" y2="${Y(f)}" stroke="currentColor" stroke-width="1" opacity=".45"/>`;
    for (let i = 0; i < 4; i++) g += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(0)}" y2="${Y(5)}" stroke="currentColor" stroke-width="${i === 0 ? 2 : 1.3}"/>`;
    const barre = c.fingers.every((x) => x === 1) || (c.fingers.filter((x) => x === 1).length >= 3);
    if (barre) {
      const idx = c.fingers.map((x, i) => (x === 1 ? i : -1)).filter((i) => i >= 0), f = c.frets[idx[0]];
      g += `<rect x="${X(idx[0]) - 8}" y="${Y(f) - 18.5}" width="${X(idx[idx.length - 1]) - X(idx[0]) + 16}" height="16" rx="8" fill="var(--brass)"/>`;
    }
    c.frets.forEach((f, i) => {
      if (f === 0) { g += `<circle cx="${X(i)}" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/>`; return; }
      if (!(barre && c.fingers[i] === 1)) g += `<circle cx="${X(i)}" cy="${Y(f) - 10.5}" r="8.5" fill="var(--brass)"/>`;
      g += `<text x="${X(i)}" y="${Y(f) - 6.5}" font-size="11" font-weight="700" text-anchor="middle" fill="var(--surface)">${c.fingers[i]}</text>`;
    });
    for (let f = 1; f <= 5; f++) g += `<text x="${X(3) + 12}" y="${Y(f) - 7}" font-size="9" fill="currentColor" opacity=".55">${f}</text>`;
    [4, 3, 2, 1].forEach((s, i) => { g += `<text x="${X(i)}" y="${Y(5) + 13}" font-size="9" fill="currentColor" opacity=".55" text-anchor="middle">${s}</text>`; });
    const box = h('div', { html: `<svg class="banjo-diag" viewBox="0 0 112 148" role="img" aria-label="Diagrama acordului ${c.name}: tastele ${c.frets.join('-')} pe corzile 4-3-2-1">${g}</svg>` });
    return box.firstChild;
  }
  function chordCard(c, o) {
    o = o || {};
    const notes = [4, 3, 2, 1].map((s) => ro(midiAt(s, chordFret(c, s))).replace('La♯', 'Si♭')).join(' · ');
    const card = h('button.card.banjo-chord', { type: 'button', onclick: () => { strum(c, c.drone); if (o.onPick) o.onPick(c, card); } },
      diagram(c),
      h('div.col', { style: { gap: '4px', minWidth: 0 } },
        h('h3', c.name + ' ', h('span.muted.small', '(' + c.letter + ')')),
        h('span.num.small', c.frets.join(' – ')),
        h('span.muted.small', notes),
        h('span.small', c.tip),
        !c.drone && h('span.muted.small', 'Sol (coarda 5) nu e notă a acordului.')));
    return card;
  }

  /* ---------- demo-uri pentru lecții ---------- */
  function demoParts(el) {
    const PARTS = [
      ['membrana', 'Membrana', 'Pielea întinsă (azi din plastic) peste corpul rotund. Ea vibrează și dă sunetul sec, strălucitor al banjoului – de fapt, banjoul este o tobă cu gât și corzi.'],
      ['cerc', 'Cercul și cârligele', 'Cercul metalic de tensionare apasă membrana, iar cârligele dimprejur o întind. O membrană bine întinsă sună clar și puternic.'],
      ['rezonator', 'Rezonatorul', '„Farfuria” de lemn din spate, care trimite sunetul spre public. Banjourile de bluegrass îl au; cele „open-back” (pentru stilul clawhammer) nu.'],
      ['calus', 'Călușul', 'Piesa mică de lemn pe care se sprijină corzile. Nu e lipită: o țin doar corzile. Trebuie să stea la aceeași distanță de tasta 12 ca și tasta 12 de prag.'],
      ['cordar', 'Cordarul', 'Piesa metalică de la marginea corpului în care se prind capetele corzilor.'],
      ['gat', 'Gâtul și tastele', 'Griful are de obicei 22 de taste. Apeși coarda imediat în spatele barei metalice, nu pe ea.'],
      ['coarda5', 'Coarda a 5-a', 'Coarda scurtă, cu cheia ei pe marginea gâtului, în dreptul tastei 5. Este cea mai înaltă (Sol) și sună aproape mereu liberă, ca un ison care revine printre celelalte note.'],
      ['cap', 'Capul și cheile', 'Aici se acordează cele patru corzi lungi (4, 3, 2, 1).'],
    ];
    const fretX = (n) => 440 - 346 * (1 - Math.pow(2, -n / 12));
    let frets = '';
    for (let n = 1; n <= 22; n++) frets += `<line x1="${fretX(n).toFixed(1)}" x2="${fretX(n).toFixed(1)}" y1="${n < 6 ? 100 : 95}" y2="125" stroke="#c9ced1" stroke-width="1.2"/>`;
    const x5 = fretX(5);
    let hooks = '';
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2 + 0.16; hooks += `<line x1="${(120 + 80 * Math.cos(a)).toFixed(1)}" y1="${(110 + 80 * Math.sin(a)).toFixed(1)}" x2="${(120 + 89 * Math.cos(a)).toFixed(1)}" y2="${(110 + 89 * Math.sin(a)).toFixed(1)}" stroke="#c9ced1" stroke-width="3"/>`; }
    const svg = `<svg viewBox="0 0 520 220" role="img" aria-label="Schema unui banjo cu 5 corzi">
<g class="banjo-part" data-p="rezonator"><circle cx="120" cy="110" r="98" fill="#7a4a22" stroke="#4a2b12" stroke-width="3"/></g>
<g class="banjo-part" data-p="cerc"><circle cx="120" cy="110" r="80" fill="none" stroke="#c9ced1" stroke-width="7"/>${hooks}</g>
<g class="banjo-part" data-p="membrana"><circle cx="120" cy="110" r="76" fill="#efe9da"/></g>
<g class="banjo-part" data-p="gat"><polygon points="196,95 ${x5.toFixed(1)},95 ${(x5 + 8).toFixed(1)},100 440,100 440,125 196,125" fill="#3b2a1c"/>${frets}</g>
<g class="banjo-part" data-p="cap"><polygon points="440,98 462,90 506,94 512,112 506,131 462,135 440,127" fill="#2a1d14" stroke="#5c4330" stroke-width="1.5"/><rect x="438" y="99" width="4" height="27" fill="#efe9da"/>
<circle cx="468" cy="86" r="6" fill="#c9ced1"/><circle cx="494" cy="89" r="6" fill="#c9ced1"/><circle cx="468" cy="139" r="6" fill="#c9ced1"/><circle cx="494" cy="136" r="6" fill="#c9ced1"/></g>
<g class="banjo-part" data-p="cordar"><rect x="26" y="96" width="18" height="28" rx="4" fill="#c9ced1"/></g>
<g class="banjo-part" data-p="corzi"><line x1="44" y1="104" x2="440" y2="104" stroke="#e0a443" stroke-width="1.6"/><line x1="44" y1="109.5" x2="440" y2="109.5" stroke="#d9e2dd" stroke-width="1.2"/><line x1="44" y1="115" x2="440" y2="115" stroke="#d9e2dd" stroke-width="1"/><line x1="44" y1="120.500" x2="440" y2="120.500" stroke="#d9e2dd" stroke-width=".9"/></g>
<g class="banjo-part" data-p="coarda5"><line x1="44" y1="98.500" x2="${x5.toFixed(1)}" y2="98.500" stroke="#fff" stroke-width="1.3"/><circle cx="${x5.toFixed(1)}" cy="91" r="6.500" fill="#e0a443" stroke="#14201e" stroke-width="1.5"/><rect x="${(x5 - 1.5).toFixed(1)}" y="94" width="3" height="7" fill="#e0a443"/></g>
<g class="banjo-part" data-p="calus"><rect x="92" y="93" width="5" height="33" rx="1.5" fill="#8a5a2b" stroke="#14201e" stroke-width="1"/></g>
</svg>`;
    const fig = h('div.banjo-parts', { html: svg });
    const title = h('h3', 'Atinge o parte ca s-o vezi pe desen');
    const desc = h('p.muted', 'Corpul rotund e în stânga, gâtul în dreapta. Coarda a 5-a este cea de sus – cea mai apropiată de fața ta când ții instrumentul.');
    const chips = h('div.row');
    PARTS.forEach(([id, name, text]) => {
      const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
        [...chips.children].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        fig.classList.add('pick');
        fig.querySelectorAll('.banjo-part').forEach((g) => g.classList.toggle('on', g.dataset.p === id || (id === 'gat' && g.dataset.p === 'corzi')));
        title.textContent = name; desc.textContent = text;
        if (id === 'coarda5') pluck(5, 0);
        if (id === 'membrana') A.noise({ dur: 0.12, gain: 0.25, filter: 'bandpass', freq: 420, q: 3 });
      } }, name);
      chips.append(b);
    });
    el.append(h('div.stage', fig, chips, title, desc));
  }

  function demoHold(el) {
    const pads = padRow();
    el.append(h('div.stage', h('h3', 'Cine ciupește ce'),
      h('p.muted.small', 'Policele (T) ciupește în jos corzile 5, 4 și 3. Arătătorul (I) ciupește în sus coarda 2 (uneori 3), iar mijlociul (M) coarda 1. Încearcă pad-urile sau tastele A S D (police), J (arătător), K (mijlociu).'),
      pads));
  }

  function demoTune(el) {
    const ref = h('div.row');
    [5, 4, 3, 2, 1].forEach((s) => ref.append(h('button.btn', { type: 'button', onclick: () => pluck(s, 0) }, 'Coarda ' + s + ' · ' + roL(OPEN[s]))));
    let s = 3, off = 0;
    const needle = h('i'), meter = h('div.banjo-meter', { style: { display: 'none' } }, needle);
    const msg = h('p', { 'aria-live': 'polite' }, 'Ascultă referința, apoi coarda. Învârte cheia până când cele două sunete se contopesc.');
    const sel = h('select', { onchange: () => { s = +sel.value; reset(); } }, [5, 4, 3, 2, 1].map((x) => h('option', { value: x, selected: x === 3 }, 'Coarda ' + x + ' (' + ro(OPEN[x]) + ')')));
    const hz = () => M.freq(OPEN[s]) * Math.pow(2, off / 1200);
    const playStr = (when) => A.pluck(hz(), { when, dur: 1.6, bright: 0.96, gain: 0.45 });
    const playRef = (when) => A.tone(M.freq(OPEN[s]), { when, dur: 1.2, type: 'triangle', gain: 0.16, release: 0.3 });
    function reset() {
      off = (Math.random() < 0.5 ? -1 : 1) * (15 + 5 * Math.floor(Math.random() * 6));
      meter.style.display = 'none';
      msg.className = ''; msg.textContent = 'Coarda ' + s + ' este dezacordată. Ascultă referința, apoi coarda, și adu-o la ' + roL(OPEN[s]) + '.';
    }
    const turn = (d) => { off += d; meter.style.display = 'none'; playStr(); };
    reset();
    el.append(h('div.stage',
      h('h3', 'Notele de referință'), ref,
      h('h3', { style: { marginTop: '8px' } }, 'Exercițiu: acordează după ureche'),
      h('div.row', h('label.field', 'Coarda', sel),
        h('button.btn', { type: 'button', onclick: () => playRef() }, 'Referință'),
        h('button.btn', { type: 'button', onclick: () => playStr() }, 'Ciupește coarda'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.03; playRef(t); playStr(t); } }, 'Amândouă')),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => turn(-5) }, '− Slăbește'),
        h('button.btn', { type: 'button', onclick: () => turn(5) }, '+ Strânge'),
        h('button.btn.primary', { type: 'button', onclick: () => {
          meter.style.display = ''; needle.style.left = Math.max(2, Math.min(98, 50 + off)) + '%';
          if (Math.abs(off) < 5) { msg.className = 'good'; msg.textContent = 'Perfect acordat! Alege altă coardă sau apasă „Dezacordează din nou”.'; }
          else { msg.className = ''; msg.textContent = (off > 0 ? 'Prea sus cu ' : 'Prea jos cu ') + Math.abs(off) + ' cenți. ' + (off > 0 ? 'Slăbește coarda.' : 'Strânge coarda.'); }
        } }, 'Verifică'),
        h('button.btn', { type: 'button', onclick: reset }, 'Dezacordează din nou')),
      meter, msg,
      h('p.muted.small', 'Când două sunete sunt aproape, auzi „bătăi” (un vuiet care pulsează). Cu cât ești mai aproape, cu atât bătăile se răresc, până dispar.')));
  }

  function demoOpenG(el) {
    const pads = padRow();
    const G = chord('G');
    el.append(h('div.stage', h('h3', 'Acordul de Sol, fără mâna stângă'),
      pads,
      h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => strum(G, true) }, 'Toate corzile (Sol)'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.03; pluck(5, 0, { when: t }); pluck(1, 0, { when: t }); } }, 'Ciupit T + M (corzile 5 și 1)'),
        h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.03; pluck(5, 0, { when: t }); pluck(2, 0, { when: t }); pluck(1, 0, { when: t }); } }, 'Ciupit T + I + M')),
      h('p.muted.small', 'Corzile libere dau Re – Sol – Si – Re și un Sol înalt pe coarda 5: exact notele acordului Sol major (Sol, Si, Re).')));
    trainer(el, { rolls: ['pinch'], progs: ['G'], bpm: 72, title: 'Primul tău ritm: bas – ciupit', note: 'Policele cântă singur corzile 3 și 4 pe bătăile 1 și 3. Pe bătăile 2 și 4, policele (coarda 5) și mijlociul (coarda 1) ciupesc în același timp.' });
  }

  function demoTab(el) {
    const evs = [
      { s: 3, f: 0, fin: 'T' }, { s: 2, f: 0, fin: 'I' }, { s: 1, f: 0, fin: 'M' }, { s: 5, f: 0, fin: 'T' },
      { s: 3, f: 2, fin: 'T' }, { s: 2, f: 1, fin: 'I' }, { s: 1, f: 0, fin: 'M' }, null,
      { s: 4, f: 0, fin: 'T' }, null, { s: 5, f: 0, fin: 'T+M', extra: [{ s: 1, f: 0 }] }, null, { s: 3, f: 0, fin: 'T' }, null, null, null,
    ];
    const tr = trainer(el, { events: evs, bpm: 66, perRow: 2, title: 'Citește și ascultă', note: 'Linia de sus este coarda 1 (cea mai subțire), linia de jos este coarda 5 (cea scurtă). Două cifre una sub alta se ciupesc în același timp. Unde nu e nimic scris, lași nota să sune.' });
    const q = h('p', { 'aria-live': 'polite' }, 'Întrebare: pe ce coardă și la ce tastă este a cincea notă din prima măsură?');
    const row = h('div.row');
    [['Coarda 3, tasta 2', true], ['Coarda 2, tasta 3', false], ['Coarda 5, tasta 2', false]].forEach(([t, ok]) => row.append(h('button.btn', { type: 'button', onclick: () => {
      q.className = ok ? 'good' : 'bad';
      q.textContent = ok ? 'Corect: cifra 2 stă pe a treia linie de sus, deci coarda 3, tasta 2 – nota La.' : 'Nu chiar. Numără liniile de sus în jos: 1, 2, 3… cifra spune tasta, linia spune coarda.';
      if (ok) pluck(3, 2);
    } }, t)));
    tr.stage.append(q, row);
  }

  function demoChords(el) {
    const grid = h('div.banjo-chords');
    ['G', 'C', 'D7'].forEach((id) => grid.append(chordCard(chord(id))));
    el.append(grid);
    trainer(el, { rolls: ['pinch'], progs: ['GCGD', 'GGCD', 'C', 'D7'], bpm: 66, title: 'Schimbă acordul pe bătaia 1', note: 'Apasă acordul scris deasupra măsurii. Începe rar: mâna stângă trebuie să ajungă la timp, mâna dreaptă nu se oprește niciodată.' });
  }

  function demoOrn(el) {
    const LICKS = [
      { name: 'Slide 2→4 pe coarda 3', evs: [{ s: 3, f: 2, to: 4, tech: '/', fin: 'T', ch: 'Sol' }, { s: 2, f: 0, fin: 'I' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: 0, fin: 'M' }, { s: 3, f: 2, to: 4, tech: '/', fin: 'T' }, { s: 2, f: 0, fin: 'I' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: 0, fin: 'M' }] },
      { name: 'Hammer-on 0→2 pe coarda 4', evs: [{ s: 4, f: 0, to: 2, tech: 'h', fin: 'T', ch: 'Sol' }, { s: 2, f: 0, fin: 'I' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: 0, fin: 'M' }, { s: 4, f: 0, to: 2, tech: 'h', fin: 'T' }, { s: 2, f: 0, fin: 'I' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: 0, fin: 'M' }] },
      { name: 'Pull-off 2→0 pe coarda 3', evs: [{ s: 3, f: 2, to: 0, tech: 'p', fin: 'T', ch: 'Sol' }, { s: 1, f: 0, fin: 'M' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: 0, fin: 'M' }, { s: 3, f: 2, to: 0, tech: 'p', fin: 'T' }, { s: 1, f: 0, fin: 'M' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: 0, fin: 'M' }] },
    ];
    const single = h('div.row');
    [['Slide: La → Si', 3, 2, 4], ['Hammer-on: Re → Mi', 4, 0, 2], ['Pull-off: La → Sol', 3, 2, 0]].forEach(([t, s, a, b]) =>
      single.append(h('button.btn', { type: 'button', onclick: () => playEv({ s, f: a, to: b }, A.now() + 0.03, 0.5) }, t)));
    el.append(h('div.stage', h('h3', 'Ascultă ornamentele, rar'), single,
      h('p.muted.small', 'Mâna dreaptă ciupește o singură dată; a doua notă o face mâna stângă.')));
    LICKS.forEach((L, i) => trainer(el, { events: L.evs.concat(L.evs.map((e) => Object.assign({}, e, { ch: undefined }))), bpm: 70, perRow: 2, title: L.name, note: i ? 'Ține ruloul egal: ornamentul nu are voie să încetinească mâna dreaptă.' : 'În tabulatură: „/” = slide (aluneci), „h” = hammer-on (lovești cu degetul), „p” = pull-off (tragi degetul de pe coardă).' }));
  }

  // „Boil Them Cabbage Down” (tradițional american): Sol | Do | Sol | Re7 | Sol | Do | Sol Re7 | Sol
  function pieceEvents() {
    const half = (cid, melS, melF, label) => {
      const c = chord(cid);
      const a = melS === 2
        ? [{ s: 2, f: melF, fin: 'I', mel: true }, { s: 1, f: chordFret(c, 1), fin: 'M' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: chordFret(c, 1), fin: 'M' }]
        : [{ s: 3, f: melF, fin: 'T', mel: true }, { s: 2, f: chordFret(c, 2), fin: 'I' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: chordFret(c, 1), fin: 'M' }];
      if (label) a[0].ch = c.name;
      return a;
    };
    const G = (l) => half('G', 2, 0, l), C = (l) => half('C', 2, 1, l), D = (l) => half('D7', 3, 2, l);
    const end = [{ s: 3, f: 0, fin: 'T', mel: true, ch: 'Sol' }, { s: 2, f: 0, fin: 'I' }, { s: 5, f: 0, fin: 'T' }, { s: 1, f: 0, fin: 'M' }, { s: 3, f: 0, fin: 'T+M', mel: true, extra: [{ s: 1, f: 0 }] }, null, null, null];
    return [].concat(G(1), G(), C(1), C(), G(1), G(), D(1), D(), G(1), G(), C(1), C(), G(1), D(1), end);
  }
  function demoPiece(el) {
    const mel = [[2, 0], [2, 0], [2, 1], [2, 1], [2, 0], [2, 0], [3, 2], [3, 2], [2, 0], [2, 0], [2, 1], [2, 1], [2, 0], [3, 2], [3, 0]];
    el.append(h('div.stage', h('h3', 'Mai întâi doar melodia'),
      h('p.muted.small', 'Si Si · Do Do · Si Si · La La · Si Si · Do Do · Si La · Sol. Notele melodiei stau pe corzile 2 și 3.'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => S.ui.schedule(mel.map(([s, f], i) => ({ t: i * 2, fn: (t) => pluck(s, f, { when: t }) })), 150) }, 'Ascultă melodia'))));
    trainer(el, { events: pieceEvents(), bpm: 70, title: 'Boil Them Cabbage Down – aranjament cu rulouri', note: 'Notele galbene sunt melodia: ciupește-le puțin mai apăsat. Când melodia e pe coarda 2 o cântă arătătorul (I–M–T–M); când e pe coarda 3 o cântă policele (T–I–T–M). Acordul scris deasupra se ține toată măsura.' });
  }

  /* ---------- lecții ---------- */
  const lessons = [
    {
      id: 'parti', title: 'Fă cunoștință cu banjoul', level: 1, minutes: 5,
      html: `<p>Banjoul cu 5 corzi este instrumentul muzicii bluegrass și old-time din America. Sunetul lui sec și strălucitor vine dintr-un lucru simplu: corzile nu stau pe o cutie de lemn, ca la chitară, ci pe o <strong>membrană</strong> întinsă ca la tobă.</p>
<ul><li><strong>Membrana</strong> vibrează sub <strong>căluș</strong> și dă sunetul scurt, „pocnit”.</li>
<li><strong>Rezonatorul</strong> (spatele de lemn) împinge sunetul înainte. Banjourile fără rezonator se numesc <em>open-back</em> și sună mai moale.</li>
<li><strong>Coarda a 5-a</strong> este mai scurtă decât celelalte: pornește de la o cheie aflată pe marginea gâtului, în dreptul tastei 5. Deși stă lângă cea mai groasă coardă, ea este cea mai <em>înaltă</em>.</li></ul>
<p class="note">Corzile se numără de jos în sus când ții instrumentul: coarda 1 este cea mai apropiată de podea, coarda 5 (cea scurtă) este cea mai apropiată de fața ta.</p>`,
      demo: demoParts,
    },
    {
      id: 'tinere', title: 'Ținerea banjoului și degetarele', level: 1, minutes: 7,
      html: `<p><strong>Poziția.</strong> Stai pe un scaun fără brațe, cu spatele drept. Corpul rotund se sprijină pe coapsa dreaptă, iar gâtul urcă spre stânga, cam ca limba unui ceas care arată ora 2. Banjoul e greu: folosește o curea, chiar și când stai jos, ca mâna stângă să nu fie nevoită să susțină gâtul.</p>
<p><strong>Mâna dreaptă.</strong> Antebrațul stă pe marginea corpului. Sprijină vârful inelarului și/sau al degetului mic pe membrană, lângă căluș – această „ancoră” ține mâna stabilă. Ciupești cu trei degete:</p>
<table><tr><th>Deget</th><th>Literă</th><th>Direcție</th><th>Corzi</th></tr>
<tr><td>Police</td><td>T</td><td>în jos</td><td>5, 4, 3 (uneori 2)</td></tr>
<tr><td>Arătător</td><td>I</td><td>în sus</td><td>2 (uneori 3)</td></tr>
<tr><td>Mijlociu</td><td>M</td><td>în sus</td><td>1</td></tr></table>
<p><strong>Degetarele (picks).</strong> În stilul Scruggs se cântă cu un degetar de plastic pe police și două degetare de metal pe arătător și mijlociu. Lama degetarului de metal acoperă <em>pernuța</em> degetului (nu unghia) și îi urmează curbura. Strânge-le cât să nu alunece, dar să nu te jeneze. La început sunt incomode – e normal; poți face primele exerciții și fără ele.</p>
<p><strong>Mâna stângă.</strong> Policele stă în spatele gâtului, degetele cad rotunjit pe corzi, cu vârful, chiar în spatele tastei.</p>`,
      demo: demoHold,
    },
    {
      id: 'acordare', title: 'Acordarea în Sol deschis', level: 1, minutes: 8,
      html: `<p>Acordajul standard se numește <strong>Sol deschis</strong> (open G), pentru că toate corzile libere sună împreună un acord de Sol major. De la coarda 5 la coarda 1:</p>
<table><tr><th>Coarda</th><th>Nota</th><th>Observație</th></tr>
<tr><td>5 (scurtă)</td><td>Sol (G4)</td><td>cea mai înaltă</td></tr>
<tr><td>4</td><td>Re (D3)</td><td>cea mai joasă</td></tr>
<tr><td>3</td><td>Sol (G3)</td><td></td></tr>
<tr><td>2</td><td>Si (B3)</td><td></td></tr>
<tr><td>1</td><td>Re (D4)</td><td>cu o octavă peste coarda 4</td></tr></table>
<p>Se scrie pe scurt <strong>gDGBD</strong> (g mic = coarda scurtă). Cel mai simplu este să folosești un acordor cu clemă. Fără acordor, acordează coarda 4 după o referință, apoi:</p>
<ul><li>coarda 4 la tasta 5 = coarda 3 liberă (Sol)</li>
<li>coarda 3 la tasta 4 = coarda 2 liberă (Si)</li>
<li>coarda 2 la tasta 3 = coarda 1 liberă (Re)</li>
<li>coarda 1 la tasta 5 = coarda 5 liberă (Sol)</li></ul>
<p class="note">Urcă întotdeauna spre notă: dacă ai trecut de ea, slăbește puțin coarda și strânge din nou. Așa cheia rămâne fixă și acordajul ține mai mult.</p>`,
      demo: demoTune,
    },
    {
      id: 'sol', title: 'Corzile libere: acordul de Sol', level: 1, minutes: 7,
      html: `<p>Vestea bună: primul acord îl știi deja. Corzile libere ale banjoului dau <strong>Re – Sol – Si – Re</strong> plus un Sol înalt, adică acordul <strong>Sol major</strong> (Sol, Si, Re). Poți lăsa mâna stângă să se odihnească.</p>
<p>Două gesturi de bază pentru mâna dreaptă:</p>
<ul><li><strong>Nota de bas</strong>: policele ciupește în jos coarda 3 sau 4.</li>
<li><strong>Ciupitul (pinch)</strong>: policele pe coarda 5 și mijlociul pe coarda 1, exact în același timp, ca și cum ai strânge ceva între degete. Poți adăuga și arătătorul pe coarda 2.</li></ul>
<p>Pune-le cap la cap și ai primul acompaniament: <em>bas – ciupit – bas – ciupit</em>, numărând „1, 2, 3, 4”. Cântă-l până merge fără să te uiți la mâna dreaptă.</p>`,
      demo: demoOpenG,
    },
    {
      id: 'tab', title: 'Tabulatura pe 5 linii', level: 1, minutes: 6,
      html: `<p>Muzica pentru banjo se scrie aproape întotdeauna în <strong>tabulatură</strong>. Nu arată notele, ci <em>unde pui degetele</em>:</p>
<ul><li>Cinci linii = cinci corzi. <strong>Linia de sus este coarda 1</strong>, linia de jos este coarda 5 (cea scurtă).</li>
<li>Cifra de pe linie = tasta pe care o apeși. <strong>0</strong> înseamnă coardă liberă.</li>
<li>Se citește de la stânga la dreapta. Cifrele aflate una sub alta se cântă deodată.</li>
<li>Sub portativ sunt scrise deseori degetele mâinii drepte: <strong>T</strong>, <strong>I</strong>, <strong>M</strong>.</li>
<li>O măsură de 4/4 are de obicei 8 optimi, numărate „1 și 2 și 3 și 4 și”.</li></ul>
<p class="note">Atenție la coarda 5: în tabulatură, tastele ei se numără ca pe restul grifului. „0” înseamnă liberă, iar prima tastă pe care o poți apăsa este 6.</p>`,
      demo: demoTab,
    },
    {
      id: 'acorduri', title: 'Acordurile Do și Re7', level: 1, minutes: 10,
      html: `<p>Cu Sol, Do și Re7 poți acompania sute de cântece în tonalitatea Sol major. Diagramele arată cele patru corzi lungi (4, 3, 2, 1 de la stânga la dreapta); cifrele din buline sunt degetele mâinii stângi: 1 = arătător, 2 = mijlociu, 3 = inelar, 4 = degetul mic.</p>
<ul><li><strong>Do (C)</strong>: tastele 2 – 0 – 1 – 2 pe corzile 4 – 3 – 2 – 1. Arătătorul pe coarda 2 (tasta 1), mijlociul pe coarda 4 (tasta 2), inelarul pe coarda 1 (tasta 2). Sună Mi – Sol – Do – Mi.</li>
<li><strong>Re7 (D7)</strong>: tastele 0 – 2 – 1 – 0. Arătătorul rămâne pe coarda 2 (tasta 1), mijlociul sare pe coarda 3 (tasta 2). Sună Re – La – Do – Re.</li></ul>
<p>Observă că <strong>arătătorul nu se mișcă</strong> între Do și Re7: este „degetul-pivot”. Ține-l jos și mută doar celelalte degete. Coarda 5 rămâne liberă în toate cele trei acorduri.</p>
<p>Atinge o diagramă ca să auzi acordul, apoi exersează schimbările cu ritmul bas – ciupit.</p>`,
      demo: demoChords,
    },
    {
      id: 'forward', title: 'Primul rulou: forward roll', level: 2, minutes: 10,
      html: `<p><strong>Rulourile</strong> sunt inima stilului Scruggs (după Earl Scruggs, care l-a făcut celebru în anii 1940): tipare de opt optimi cântate cu T, I și M, care curg fără oprire. Regula de aur: <strong>niciun deget nu ciupește de două ori la rând</strong>.</p>
<p>În <em>forward roll</em> („ruloul înainte”) degetele merg mereu în ordinea police → arătător → mijlociu, adică dinspre coarda 5 spre coarda 1:</p>
<table><tr><th>Numărătoare</th><td>1</td><td>și</td><td>2</td><td>și</td><td>3</td><td>și</td><td>4</td><td>și</td></tr>
<tr><th>Deget</th><td>T</td><td>I</td><td>M</td><td>T</td><td>I</td><td>M</td><td>T</td><td>M</td></tr>
<tr><th>Coarda</th><td>3</td><td>2</td><td>1</td><td>5</td><td>2</td><td>1</td><td>5</td><td>1</td></tr></table>
<p>Grupurile T-I-M au câte trei note, dar măsura are opt optimi: de aceea ruloul se încheie cu un grup scurt, T-M (3 + 3 + 2). Tocmai accentele acestea „3 + 3 + 2” dau legănarea tipică de banjo.</p>
<p class="note">Exersează la 60 BPM până când toate notele sunt egale ca tărie și ca durată. Viteza vine singură; egalitatea, nu.</p>`,
      demo(el) { trainer(el, { rolls: ['forward', 'forward2'], progs: ['G'], bpm: 60 }); },
    },
    {
      id: 'inapoi', title: 'Backward roll și alternating thumb', level: 2, minutes: 12,
      html: `<p><strong>Backward roll</strong> („ruloul înapoi”) inversează ordinea: mijlociu → arătător → police.</p>
<table><tr><th>Deget</th><td>M</td><td>I</td><td>T</td><td>M</td><td>I</td><td>T</td><td>M</td><td>I</td></tr>
<tr><th>Coarda</th><td>1</td><td>2</td><td>5</td><td>1</td><td>2</td><td>5</td><td>1</td><td>2</td></tr></table>
<p><strong>Alternating thumb</strong> (numit și <em>thumb in-and-out</em> sau ruloul „pătrat”): policele cântă din două în două note și se plimbă între corzile joase și coarda 5, iar arătătorul și mijlociul umplu golurile.</p>
<table><tr><th>Deget</th><td>T</td><td>I</td><td>T</td><td>M</td><td>T</td><td>I</td><td>T</td><td>M</td></tr>
<tr><th>Coarda</th><td>3</td><td>2</td><td>5</td><td>1</td><td>4</td><td>2</td><td>5</td><td>1</td></tr></table>
<p>La acest rulou policele cade pe fiecare bătaie (1, 2, 3, 4), așa că e cel mai ușor de numărat și cel mai bun pentru a scoate în evidență o melodie cântată cu policele.</p>
<p>Alege ruloul din listă și cântă-le pe rând, apoi câte două măsuri din fiecare, fără pauză între ele.</p>`,
      demo(el) { trainer(el, { rolls: ['backward', 'alt', 'forward'], progs: ['G'], bpm: 60 }); },
    },
    {
      id: 'schimbari', title: 'Rulouri peste schimbări de acord', level: 2, minutes: 12,
      html: `<p>Acum mâinile lucrează împreună: dreapta rulează fără oprire, stânga schimbă acordul <strong>exact pe prima notă a măsurii</strong>.</p>
<ul><li>Mâna dreaptă nu așteaptă niciodată mâna stângă. Dacă stânga întârzie, lasă corzile libere să sune o notă-două și prinde acordul din mers – sună mult mai bine decât o pauză.</li>
<li>Pune mai întâi degetul de care e nevoie primul. La alternating thumb peste Re7, prima notă e pe coarda 3 (tasta 2): acolo ajunge întâi mijlociul.</li>
<li>Folosește pivotul: arătătorul rămâne pe coarda 2, tasta 1, între Do și Re7.</li>
<li>Coarda 5 e mereu liberă, deci policele are oricând o notă „sigură”.</li></ul>
<p>Începe cu progresia <strong>Sol – Do – Sol – Re7</strong>, câte o măsură pe acord. Când merge de patru ori la rând fără greșeală, urcă tempoul cu 4–6 BPM.</p>`,
      demo(el) { trainer(el, { rolls: ['alt', 'forward', 'backward', 'fr'], progs: ['GCGD', 'GGCD', 'GECD', 'C', 'D7'], bpm: 60 }); },
    },
    {
      id: 'ornamente', title: 'Slide, hammer-on și pull-off', level: 2, minutes: 10,
      html: `<p>Mâna stângă poate cânta și ea note, fără ca dreapta să mai ciupească. Aceste trei ornamente dau banjoului graiul lui „vorbit”:</p>
<ul><li><strong>Slide</strong> (alunecare): apeși o tastă, ciupești, apoi aluneci cu degetul apăsat până la altă tastă. Clasic: coarda 3, de la tasta 2 la tasta 4 (La → Si), cu mijlociul.</li>
<li><strong>Hammer-on</strong> (lovitură): ciupești o notă, apoi „bați” ferm cu un deget pe o tastă mai sus, pe aceeași coardă. Clasic: coarda 4 liberă → tasta 2 (Re → Mi).</li>
<li><strong>Pull-off</strong> (tragere): pornești cu degetul pe tastă, ciupești, apoi tragi degetul în lateral de pe coardă, ca și cum ai ciupi-o cu mâna stângă. Clasic: coarda 3, tasta 2 → liberă (La → Sol).</li></ul>
<p>Toate trei duc spre note din acordul de Sol (Si, Sol) sau le înfrumusețează, așa că se potrivesc oriunde cânți Sol. În exercițiile de mai jos ornamentul ține loc de prima notă a ruloului, iar a doua notă a lui trebuie să sune înainte de următoarea ciupitură.</p>`,
      demo: demoOrn,
    },
    {
      id: 'piesa', title: 'Prima piesă: „Boil Them Cabbage Down”', level: 3, minutes: 15,
      html: `<p>„Boil Them Cabbage Down” este un cântec tradițional american, o piesă simplă, des întâlnită printre primele învățate la banjo și vioară în stilul bluegrass și old-time. Are opt măsuri și doar cele trei acorduri pe care le știi:</p>
<table><tr><td>Sol</td><td>Do</td><td>Sol</td><td>Re7</td></tr><tr><td>Sol</td><td>Do</td><td>Sol · Re7</td><td>Sol</td></tr></table>
<p>În stilul Scruggs, melodia nu se cântă separat: este <strong>ascunsă în rulou</strong>. Nota melodiei cade pe bătăile 1 și 3, iar restul optimilor sunt umplutură din acord și coarda 5.</p>
<ol><li>Ascultă și fredonează melodia: Si Si · Do Do · Si Si · La La…</li>
<li>Cântă doar acordurile, cu bas – ciupit, până când schimbările vin la timp.</li>
<li>Cântă aranjamentul la 60–70 BPM. Notele melodiei (galbene în tabulatură) se ciupesc mai apăsat.</li>
<li>Urcă treptat spre 100–120 BPM.</li></ol>
<p class="note">În măsura a 7-a acordul se schimbă la jumătate: Sol pe bătăile 1–2, Re7 pe bătăile 3–4.</p>`,
      demo: demoPiece,
    },
    {
      id: 'departe', title: 'Mai departe: rulouri noi și plan de exersare', level: 3, minutes: 10,
      html: `<p>Două rulouri care completează trusa oricărui banjoist:</p>
<ul><li><strong>Forward-reverse</strong> (dus-întors): T I M T · M I T M pe corzile 3 2 1 5 · 1 2 3 1. Urcă, apoi se întoarce – foarte folosit la acompaniament.</li>
<li><strong>Ruloul „Foggy Mountain”</strong>: I M T M · T I M T pe corzile 2 1 2 1 · 5 2 1 5. Atenție: a treia notă e pe coarda 2, dar o cântă <em>policele</em>, ca arătătorul să nu ciupească de două ori la rând.</li></ul>
<p><strong>Un plan de 15 minute pe zi</strong> valorează mai mult decât două ore o dată pe săptămână:</p>
<ol><li>2 minute – acordează și cântă bas – ciupit pe Sol, Do, Re7.</li>
<li>5 minute – un rulou, cu metronomul, la un tempo la care nu greșești.</li>
<li>4 minute – același rulou peste Sol – Do – Sol – Re7.</li>
<li>4 minute – piesa, de la cap la coadă, fără să te oprești la greșeli.</li></ol>
<p>Când ești stăpân pe ele, adaugă un slide pe coarda 3 (2→4) la începutul măsurilor de Sol din piesă și ascultă cum prinde viață.</p>`,
      demo(el) { trainer(el, { rolls: ['fr', 'foggy', 'forward', 'backward', 'alt'], bpm: 72 }); },
    },
  ];

  /* ---------- tab: Cântă ---------- */
  function renderPlay(el) {
    const fret = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let names = S.store.get('banjo.names', true);
    const fb = fretboard({ names, onCell: (s, f) => {
      const v = s === 5 && f === 5 ? 0 : f;
      fret[s] = fret[s] === v ? 0 : v;
      sync(); pluck(s, fret[s]); status.textContent = 'Coarda ' + s + ': ' + roL(midiAt(s, fret[s])) + (fret[s] ? ', tasta ' + fret[s] : ', liberă');
      setChordBtn(null);
    } });
    const pads = padRow({ fret: (s) => fret[s] });
    const status = h('p.muted.small', { 'aria-live': 'polite' }, 'Atinge griful ca să apeși o tastă, apoi ciupește corzile cu pad-urile T / I / M.');
    function sync() {
      fb.clear('sel');
      for (let s = 1; s <= 5; s++) { const c = fb.cell(s, fret[s]); if (c) c.classList.add('sel'); }
      pads.refresh();
    }
    const chordRow = h('div.row');
    const setChordBtn = (id) => [...chordRow.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
    ['G', 'C', 'D7', 'D', 'Em', 'Am', 'F', 'G7'].forEach((id) => {
      const c = chord(id);
      chordRow.append(h('button.btn', { type: 'button', 'data-id': id, 'aria-pressed': String(id === 'G'), onclick: () => {
        [4, 3, 2, 1].forEach((s) => { fret[s] = chordFret(c, s); }); fret[5] = 0;
        sync(); setChordBtn(id); strum(c, false);
        status.textContent = 'Acordul ' + c.name + ' (' + c.letter + '): ' + c.frets.join(' – ') + ' pe corzile 4 – 3 – 2 – 1.';
      } }, c.name));
    });
    const namesBtn = h('button.btn', { type: 'button', 'aria-pressed': String(names), onclick: () => { names = !names; S.store.set('banjo.names', names); fb.names(names); namesBtn.setAttribute('aria-pressed', String(names)); } }, 'Numele notelor');
    const all = () => { const t = A.now() + 0.03; [4, 3, 2, 1].forEach((s, i) => pluck(s, fret[s], { when: t + i * 0.035, gain: 0.42 })); };
    const pinch = () => { const t = A.now() + 0.03; pluck(5, fret[5], { when: t }); pluck(1, fret[1], { when: t }); };
    const rollBtn = h('button.btn', { type: 'button', onclick: () => {
      const r = roll('forward');
      playSeq(r.strings.map((s) => ({ s, f: fret[s] })), 100);
    } }, 'Un forward roll');
    sync();
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Banjo cu 5 corzi · Sol deschis (gDGBD)'), namesBtn),
      h('p.muted.small', 'Mâna stângă – griful. Coarda 1 e sus, ca în tabulatură; coarda 5 (scurtă) e jos și începe la tasta 5.'),
      fb, h('div.row', h('span.small.muted', 'Acorduri:'), chordRow),
      h('p.muted.small', { style: { marginTop: '6px' } }, 'Mâna dreaptă – ciupește:'),
      pads,
      h('div.row', h('button.btn', { type: 'button', onclick: all }, 'Toate corzile'), h('button.btn', { type: 'button', onclick: pinch }, 'Ciupit T + M'), rollBtn,
        h('button.btn', { type: 'button', onclick: () => { for (let s = 1; s <= 5; s++) fret[s] = 0; sync(); setChordBtn('G'); } }, 'Eliberează corzile')),
      status));
    el.append(h('div.card', h('h3', 'Cum cânți aici'),
      h('p.small', { html: 'Pe tastatură: <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> = policele pe corzile 5, 4, 3 · <kbd>J</kbd> = arătătorul pe coarda 2 · <kbd>K</kbd> = mijlociul pe coarda 1. Un forward roll este <kbd>D</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>A</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>A</kbd> <kbd>K</kbd>.' }),
      h('p.small.muted', 'Alege un acord, apoi rulează cu mâna dreaptă. Atinge din nou o tastă apăsată ca să eliberezi coarda.')));
  }

  /* ---------- tab: Rulouri ---------- */
  function renderRolls(el) {
    trainer(el, { bpm: 80, title: 'Antrenor de rulouri', perRow: window.innerWidth >= 1100 ? 4 : 2 });
    const grid = h('div.grid');
    ROLLS.filter((r) => r.id !== 'pinch').forEach((r) => grid.append(h('div.card',
      h('h3', r.name),
      h('span.num', 'Degete: ' + r.fingers.split('').join(' ')),
      h('span.num', 'Corzi: ' + r.strings.join(' ')),
      h('button.btn', { type: 'button', onclick: () => playSeq(rollEvents(r, ['G']), 96) }, 'Ascultă o dată'))));
    el.append(h('h3', 'Rulourile pe scurt'), grid,
      h('p.note.small', 'Cum exersezi: pornește la 60 BPM, cu metronom. Urcă tempoul doar când ruloul iese de patru ori la rând curat și egal. Bluegrass-ul se cântă pe la 100–140 BPM (în pătrimi), dar acolo se ajunge în luni, nu în zile.'));
  }

  /* ---------- tab: Acorduri ---------- */
  function renderChords(el) {
    let cur = null;
    const grid = h('div.banjo-chords');
    CHORDS.forEach((c) => grid.append(chordCard(c, { onPick: (cc, card) => { if (cur) cur.classList.remove('on'); cur = card; card.classList.add('on'); } })));
    el.append(
      h('p.prose', 'Atinge un acord ca să-l auzi. Diagramele arată corzile 4 – 3 – 2 – 1 (de la stânga la dreapta) și primele cinci taste; cercul gol înseamnă coardă liberă, cifra din bulină este degetul mâinii stângi (1 = arătător … 4 = degetul mic). Cifrele de sub nume sunt tastele, în aceeași ordine.'),
      grid,
      h('div.card', h('h3', 'Trei forme care se mută pe tot griful'),
        h('p.small', 'Bareul (toate corzile la aceeași tastă) dă un acord major: liber = Sol, tasta 2 = La, tasta 3 = Si♭, tasta 5 = Do, tasta 7 = Re, tasta 12 = Sol din nou. La fel, forma lui Fa (3-2-1-3) și forma lui Re (cu coarda 4 apăsată: 4-2-3-4) urcă pe grif și dau alte acorduri majore: forma Fa mutată două taste mai sus (5-4-3-5) este tot un Sol.'),
        h('p.small.muted', 'Coarda 5 (Sol) sună bine liberă peste Sol, Do, Mi minor sau La7, iar peste Re7 se lasă de obicei tot liberă. La acordurile care nu conțin nota Sol (La, Mi, Si minor, Fa…) fie n-o ciupești, fie o accepți ca pe o culoare aparte – așa sună banjoul.')));
  }

  /* ---------- tab: Antrenament ---------- */
  function renderTrain(el) {
    const box = h('div.col');
    const modes = [
      ['note', 'Note pe grif', gameNotes],
      ['rulou', 'Rulou pe pad-uri', gameRoll],
      ['ureche', 'Ghicește ruloul', gameEar],
    ];
    const bar = h('div.row');
    let cur = null;
    const show = (id) => {
      if (cur === id) return; cur = id;
      clearTimers(); S.store.set('banjo.game', id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      box.replaceChildren();
      modes.find((m) => m[0] === id)[2](box);
    };
    modes.forEach(([id, label]) => bar.append(h('button.btn', { type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => show(id) }, label)));
    el.append(bar, box);
    const saved = S.store.get('banjo.game', 'note');
    show(modes.some((m) => m[0] === saved) ? saved : 'note');
  }

  function scoreLine(key) {
    let ok = 0, total = 0, streak = 0, best = S.store.get(key, 0);
    const el = h('p.num', { 'aria-live': 'polite' });
    const draw = () => { el.textContent = 'Scor: ' + ok + ' din ' + total + ' · Serie: ' + streak + ' · Record serie: ' + best; };
    el.add = (good) => { total++; if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set(key, best); } } else streak = 0; draw(); };
    draw();
    return el;
  }

  function gameNotes(el) {
    let q = null, locked = false, maxFret = 5;
    const score = scoreLine('banjo.bestNote');
    const fb = fretboard({ onCell: (s, f) => pluck(s, f) });
    const ask = h('div.banjo-big', '');
    const opts = h('div.banjo-opts');
    const fb2 = h('p.muted.small', { 'aria-live': 'polite' }, 'Ce notă este marcată pe grif? Alege răspunsul.');
    const lvl = h('select', { onchange: () => { maxFret = +lvl.value; next(); } },
      h('option', { value: 5 }, 'Tastele 0–5'), h('option', { value: 7 }, 'Tastele 0–7'), h('option', { value: 12 }, 'Tastele 0–12'));
    function next() {
      locked = false; fb.clear('ask'); fb.clear('hit');
      let s, f;
      do {
        s = 1 + Math.floor(Math.random() * 5);
        f = Math.floor(Math.random() * (maxFret + 1));
        if (s === 5) f = Math.random() < 0.5 || maxFret < 7 ? 0 : 6 + Math.floor(Math.random() * (maxFret - 5));
      } while (q && q.s === s && q.f === f);
      const m = midiAt(s, f);
      q = { s, f, m };
      const c = fb.cell(s, f); c.classList.add('ask'); c.firstChild.textContent = '?';
      ask.textContent = 'Coarda ' + s + (f ? ', tasta ' + f : ', liberă');
      const pcs = new Set([((m % 12) + 12) % 12]);
      while (pcs.size < 4) pcs.add(Math.floor(Math.random() * 12));
      const arr = [...pcs].sort(() => Math.random() - 0.5);
      opts.replaceChildren(...arr.map((pc) => h('button.btn', { type: 'button', onclick: (e) => answer(pc, e.currentTarget) }, M.RO[pc] + ' (' + M.SHARP[pc] + ')')));
      if (c.scrollIntoView && fb.scrollWidth > fb.clientWidth) fb.scrollLeft = Math.max(0, c.offsetLeft - fb.clientWidth / 2);
    }
    function answer(pc, btn) {
      if (locked) return; locked = true;
      const good = pc === ((q.m % 12) + 12) % 12;
      const c = fb.cell(q.s, q.f);
      c.firstChild.textContent = ro(q.m); c.classList.remove('ask'); c.classList.add('hit');
      pluck(q.s, q.f);
      btn.classList.add(good ? 'right' : 'miss');
      if (!good) [...opts.children].forEach((b) => { if (b.textContent.startsWith(ro(q.m) + ' ')) b.classList.add('right'); });
      fb2.className = 'small ' + (good ? '' : '');
      fb2.textContent = good ? 'Corect! ' + roL(q.m) + '.' : 'Era ' + roL(q.m) + '. Coarda ' + q.s + ' liberă este ' + ro(OPEN[q.s]) + (q.s === 5 ? ' (la tasta 5)' : '') + '; fiecare tastă urcă un semiton.';
      score.add(good);
      later(next, good ? 900 : 2200);
    }
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Ce notă este?'), h('label.field', 'Dificultate', lvl)),
      fb, ask, opts, fb2, score));
    next();
  }

  function gameRoll(el) {
    let r = roll('forward'), evs = [], pos = 0, errs = 0, t0 = 0, tab = null;
    const tabBox = h('div.scroll-x');
    const msg = h('p', { 'aria-live': 'polite' });
    const best = () => S.store.get('banjo.bestRoll.' + r.id, 0);
    const pads = padRow({ onHit: (s) => {
      if (pos >= evs.length) return true;
      if (evs[pos].s !== s) { errs++; msg.className = 'small'; msg.textContent = 'Acum vine coarda ' + evs[pos].s + ' (' + evs[pos].fin + '). Greșeli: ' + errs; return false; }
      if (pos === 0) t0 = performance.now();
      pos++;
      if (pos >= evs.length) finish(); else { tab.highlight(pos); pads.mark(evs[pos].s); }
      return true;
    } });
    function finish() {
      tab.highlight(-1); pads.mark(0);
      const sec = (performance.now() - t0) / 1000, npm = Math.round(((evs.length - 1) / sec) * 60), bpm = Math.round(npm / 2);
      const acc = Math.round((evs.length / (evs.length + errs)) * 100);
      let rec = '';
      if (errs === 0 && bpm > best()) { S.store.set('banjo.bestRoll.' + r.id, bpm); rec = ' Record nou!'; }
      msg.className = errs === 0 ? 'good' : '';
      msg.textContent = 'Gata: ' + evs.length + ' note, precizie ' + acc + '%, viteză medie ≈ ' + bpm + ' BPM.' + rec + (errs ? ' Recordul se salvează doar la o tură fără greșeli.' : '') + ' Record: ' + best() + ' BPM.';
      later(reset, 3500);
    }
    function reset() {
      evs = rollEvents(r, ['G', 'G']); pos = 0; errs = 0;
      tab = tabView(evs, { perRow: 2 }); tabBox.replaceChildren(tab);
      tab.highlight(0); pads.mark(evs[0].s);
      if (!msg.textContent || msg.className !== 'good') { msg.className = 'muted small'; msg.textContent = 'Cântă ruloul de două ori, notă cu notă. Cronometrul pornește la prima notă. Record: ' + best() + ' BPM.'; }
    }
    const sel = h('select', { onchange: () => { r = roll(sel.value); clearTimers(); msg.textContent = ''; reset(); } }, ROLLS.filter((x) => x.id !== 'pinch').map((x) => h('option', { value: x.id }, x.name)));
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Rulou pe pad-uri'), h('label.field', 'Rulou', sel)),
      h('p.muted.small', 'Atinge pad-urile (sau tastele A S D J K) în ordinea din tabulatură. Pad-ul încercuit este următorul. Țintește întâi zero greșeli, apoi viteza.'),
      tabBox, pads, msg,
      h('div.row', h('button.btn', { type: 'button', onclick: () => { clearTimers(); msg.textContent = ''; reset(); } }, 'Ia-o de la capăt'))));
    reset();
  }

  function gameEar(el) {
    const pool = ['forward', 'backward', 'alt', 'fr'].map(roll);
    let q = null, locked = true;
    const score = scoreLine('banjo.bestEar');
    const msg = h('p.muted.small', { 'aria-live': 'polite' }, 'Apasă „Rulou nou”, ascultă (se cântă de două ori) și alege ruloul pe care l-ai auzit.');
    const opts = h('div.banjo-opts');
    const play = () => { if (q) playSeq(rollEvents(q, ['G', 'G']), 92); };
    pool.forEach((r) => opts.append(h('button.btn', { type: 'button', 'data-id': r.id, onclick: (e) => {
      if (locked || !q) return; locked = true;
      const good = r.id === q.id;
      e.currentTarget.classList.add(good ? 'right' : 'miss');
      if (!good) opts.querySelector('[data-id="' + q.id + '"]').classList.add('right');
      msg.textContent = (good ? 'Corect! ' : 'Era: ') + q.name + ' — corzile ' + q.strings.join(' ') + ', degetele ' + q.fingers.split('').join(' ') + '.';
      score.add(good);
    } }, r.name)));
    const fresh = () => {
      let n; do { n = pool[Math.floor(Math.random() * pool.length)]; } while (q && n === q && Math.random() < 0.7);
      q = n; locked = false;
      [...opts.children].forEach((b) => b.classList.remove('right', 'miss'));
      msg.textContent = 'Ascultă cu atenție prima notă: joasă (coarda 3) sau înaltă (coarda 1)? Apoi urmărește unde apare coarda 5, cea mai înaltă.';
      play();
    };
    el.append(h('div.stage', h('h3', 'Ghicește ruloul după ureche'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: fresh }, 'Rulou nou'), h('button.btn', { type: 'button', onclick: play }, 'Mai ascultă o dată')),
      opts, msg, score));
  }

  S.register({
    id: 'banjo',
    name: 'Banjo',
    family: 'Coarde',
    tagline: 'Cinci corzi, trei degete și rulouri Scruggs care nu se mai opresc.',
    intro: 'Banjo cu 5 corzi în acordaj Sol deschis: de la părțile instrumentului și primele acorduri până la rulouri în stil Scruggs și o primă piesă de bluegrass.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'rulouri', label: 'Rulouri', render: renderRolls },
      { id: 'acorduri', label: 'Acorduri', render: renderChords },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
    ],
  });
})();
