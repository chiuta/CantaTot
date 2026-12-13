/* SPDX-License-Identifier: Apache-2.0 */
/* Țambal — modul pentru „Școala de instrumente”. Vezi MODULE_API.md.
   Dispunerea notelor este una didactică, simplificată (rânduri cromatice), NU harta reală a corzilor. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil ---------- */
  if (!document.getElementById('tambal-style')) {
    const st = document.createElement('style'); st.id = 'tambal-style';
    st.textContent = `
.tambal-board{display:flex;flex-direction:column;gap:6px;touch-action:none;user-select:none;-webkit-user-select:none;padding:10px;border:1px solid var(--stage-line);border-radius:12px;background:#101a18}
.tambal-oct{display:flex;gap:6px}
.tambal-half{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;flex:1;min-width:0}
.tambal-cell{position:relative;height:46px;min-width:0;padding:0;border:1px solid var(--stage-line);border-radius:6px;background:#1d2b28;color:#e9efe9;font:600 .8rem var(--font-body);cursor:pointer;overflow:hidden;-webkit-tap-highlight-color:transparent}
.tambal-cell::before,.tambal-cell::after{content:"";position:absolute;left:0;right:0;height:3px;border-top:1px solid #b9a36b;border-bottom:1px solid #b9a36b;opacity:.45;pointer-events:none}
.tambal-cell::before{top:6px}.tambal-cell::after{bottom:6px}
.tambal-cell.tambal-acc{background:#16211f;color:#9db0aa;font-weight:500;font-size:.74rem}
.tambal-cell.tambal-do{box-shadow:inset 3px 0 0 #e0a443}
.tambal-cell sub{font-size:.68em;opacity:.75;margin-left:1px;vertical-align:baseline}
.tambal-cell.tambal-mark{background:#3a2e17;border-color:#e0a443;color:#f6dfae}
.tambal-cell.tambal-hit-D{background:#e0a443;border-color:#e0a443;color:#14201e}
.tambal-cell.tambal-hit-S{background:#8fd0c0;border-color:#8fd0c0;color:#14201e}
.tambal-cell.tambal-wrong{background:#b3372c;border-color:#ef7d70;color:#fff}
.tambal-cell.tambal-hit-D::before,.tambal-cell.tambal-hit-D::after,.tambal-cell.tambal-hit-S::before,.tambal-cell.tambal-hit-S::after{border-color:#14201e;opacity:.7}
.tambal-nolabels .tambal-cell:not(.tambal-do) span{visibility:hidden}
.tambal-hands{display:inline-flex;gap:8px;align-items:center}
.tambal-hand{width:40px;height:40px;border-radius:50%;border:2px solid var(--stage-line);display:grid;place-items:center;font:800 1rem var(--font-display);color:#9db0aa}
.tambal-hand.on-D{background:#e0a443;border-color:#e0a443;color:#14201e}
.tambal-hand.on-S{background:#8fd0c0;border-color:#8fd0c0;color:#14201e}
.tambal-legend{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:.84rem;color:#9db0aa}
.tambal-badge{display:inline-block;border:1px dashed #e0a443;color:#f6dfae;border-radius:999px;padding:2px 10px;font-size:.78rem;font-weight:600}
.tambal-steps{display:grid;gap:4px;grid-template-columns:repeat(var(--n,8),minmax(0,1fr))}
.tambal-step{border:1px solid var(--stage-line);border-radius:6px;padding:5px 2px;text-align:center;font-size:.74rem;line-height:1.25;min-width:0;overflow:hidden;color:#d9e2dd}
.tambal-step b{display:block;font:800 .8rem var(--font-display);color:#9db0aa}
.tambal-step.on{background:#e0a443;border-color:#e0a443;color:#14201e}
.tambal-step.on b{color:#14201e}
.tambal-chords{display:flex;flex-wrap:wrap;gap:6px}
.tambal-chord{border:1px solid var(--stage-line);border-radius:8px;padding:6px 12px;font-weight:700;font-size:.9rem;color:#d9e2dd}
.tambal-chord.on{background:#3a2e17;border-color:#e0a443;color:#f6dfae}
.tambal-pads{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tambal-pad{height:96px;border-radius:12px;border:2px solid var(--stage-line);background:#1d2b28;color:#e9efe9;font:800 1.5rem var(--font-display);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.tambal-pad small{font:500 .78rem var(--font-body);color:#9db0aa}
.tambal-pad.on-D{background:#e0a443;border-color:#e0a443;color:#14201e}
.tambal-pad.on-S{background:#8fd0c0;border-color:#8fd0c0;color:#14201e}
.tambal-pad.on-D small,.tambal-pad.on-S small{color:#14201e}
.tambal-dots{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}
.tambal-dots i{font:800 .85rem var(--font-display);font-style:normal;text-align:center;padding:6px 0;border-radius:6px;border:1px solid var(--stage-line);color:#9db0aa}
.tambal-dots i.on{background:#f6dfae;color:#14201e;border-color:#f6dfae}
.tambal-big{font:800 1.5rem var(--font-display)}
.tambal-seq{display:flex;gap:4px;flex-wrap:wrap}
.tambal-seq span{border:1px solid var(--stage-line);border-radius:6px;padding:3px 7px;font-size:.8rem;color:#d9e2dd;white-space:nowrap}
.tambal-seq span.bar{border:0;padding:3px 0;color:#5f746e}
.tambal-seq span.on{background:#e0a443;border-color:#e0a443;color:#14201e}
.tambal-hold{min-height:64px;font-size:1.05rem;touch-action:none;user-select:none;-webkit-user-select:none}
.tambal-fig{width:100%;max-width:520px;height:auto;display:block}
.tambal-stage-good{color:#8fd0c0}.tambal-stage-bad{color:#ef9d92}
.tambal-keys{display:grid;gap:6px 16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
@media (max-width:700px){
  .tambal-oct{flex-direction:column-reverse;gap:4px}
  .tambal-board{padding:6px;gap:8px}
  .tambal-cell{height:44px}
  .tambal-step{font-size:.66rem}
}`;
    document.head.append(st);
  }

  /* ---------- stare comună, curățenie ---------- */
  const st = { damp: false, bright: 0.9 };
  const timers = new Set(), intervals = new Set(), listeners = [];
  let voices = [];
  function leave() {
    timers.forEach(clearTimeout); timers.clear();
    intervals.forEach(clearInterval); intervals.clear();
    listeners.forEach(([t, f]) => window.removeEventListener(t, f)); listeners.length = 0;
    releaseAll();
  }
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); S.onLeave(leave); return id; }
  function every(fn, ms) { const id = setInterval(fn, ms); intervals.add(id); S.onLeave(leave); return id; }
  function unEvery(id) { clearInterval(id); intervals.delete(id); }
  function unLater(id) { clearTimeout(id); timers.delete(id); }
  function listen(type, fn) { window.addEventListener(type, fn); listeners.push([type, fn]); S.onLeave(leave); }

  /* ---------- sunet: cor de trei corzi ușor dezacordate, lovite ---------- */
  const DET = [-4, 0, 5]; // cenți
  function strike(m, o = {}) {
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), f = M.freq(m);
    const g = (o.gain == null ? 1 : o.gain) * 0.2, damp = o.damp == null ? st.damp : o.damp;
    const bright = o.bright == null ? st.bright : o.bright, n = o.single ? 1 : 3;
    voices = voices.filter((v) => v.until > c.currentTime);
    for (let i = 0; i < n; i++) {
      const v = A.pluck(f * Math.pow(2, (n === 1 ? 0 : DET[i]) / 1200), { when: t, dur: 3.2, gain: n === 1 ? g * 2 : g, bright });
      if (damp) v.stop(t + 0.14); else voices.push({ h: v, until: t + 3.4 });
    }
    A.noise({ when: t, dur: 0.025, gain: 0.05 * (o.gain == null ? 1 : o.gain), filter: 'bandpass', freq: 2600, q: 0.7 });
  }
  function releaseAll(at) { if (!voices.length) return; voices.forEach((v) => { try { v.h.stop(at); } catch (e) {} }); voices = []; }

  let lastHand = 'S';
  const nextHand = () => (lastHand = lastHand === 'D' ? 'S' : 'D');

  /* ---------- denumiri ---------- */
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const isNat = (m) => NAT.includes(((m % 12) + 12) % 12);
  const oct = (m) => Math.floor(m / 12) - 1;
  const LET = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  // scriere corectă (cu ♯/♭) a unei note aflate la `k` trepte de literă peste tonică
  function spell(root, semis, k) {
    const li = (root.li + k) % 7, pc = (root.pc + semis) % 12;
    const acc = ((pc - NAT[li] + 18) % 12) - 6;
    return LET[li] + (acc === 1 ? '♯' : acc === -1 ? '♭' : acc === 2 ? '𝄪' : acc === -2 ? '𝄫' : '');
  }

  /* ---------- tabla de joc (dispunere simplificată) ---------- */
  function makeBoard(o) {
    o = Object.assign({ lo: 36, hi: 83, tremolo: () => false }, o);
    const cells = {}, el = h('div.tambal-board', { role: 'group', 'aria-label': 'Tablă de joc cu note, dispunere simplificată pentru învățare' });
    for (let base = o.hi - 11; base >= o.lo; base -= 12) {
      const row = h('div.tambal-oct');
      for (let half = 0; half < 2; half++) {
        const hf = h('div.tambal-half');
        for (let i = 0; i < 6; i++) {
          const m = base + half * 6 + i, pc = m % 12;
          const c = h('button.tambal-cell' + (isNat(m) ? '' : '.tambal-acc') + (pc === 0 ? '.tambal-do' : ''), { type: 'button', 'data-m': m, 'aria-label': M.ro(m) + ' ' + oct(m) },
            h('span', M.ro(m), pc === 0 ? h('sub', String(oct(m))) : null));
          cells[m] = c; hf.append(c);
        }
        row.append(hf);
      }
      el.append(row);
    }
    const B = {
      el, cells, hands: null,
      flash(m, hand, cls) {
        const c = cells[m]; cls = cls || 'tambal-hit-' + (hand || 'D');
        if (c) { c.classList.add(cls); later(() => c.classList.remove(cls), cls === 'tambal-wrong' ? 420 : 150); }
        if (B.hands && hand) B.hands.blink(hand);
      },
      mark(list) { Object.values(cells).forEach((c) => c.classList.remove('tambal-mark')); (list || []).forEach((m) => cells[m] && cells[m].classList.add('tambal-mark')); },
      // lovitură a utilizatorului
      user(m, quiet) {
        const hand = nextHand();
        if (o.onUser && o.onUser(m, hand) === false) return;
        strike(m, { gain: quiet ? 0.7 : 1 }); B.flash(m, hand);
      },
    };
    const ptrs = new Map();
    const cellAt = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); const c = t && t.closest && t.closest('.tambal-cell'); return c && el.contains(c) ? +c.dataset.m : null; };
    const stopPtr = (p) => { if (p.to) unLater(p.to); if (p.iv) unEvery(p.iv); p.to = p.iv = null; };
    const arm = (p) => {
      stopPtr(p);
      if (!o.tremolo()) return;
      p.to = later(() => { p.to = null; p.iv = every(() => B.user(p.m, true), 88); }, 230);
    };
    el.addEventListener('pointerdown', (e) => {
      const m = cellAt(e); if (m == null) return;
      e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (err) {}
      const p = { m }; ptrs.set(e.pointerId, p); B.user(m); arm(p);
    });
    el.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      const m = cellAt(e); if (m == null || m === p.m) return;
      p.m = m; B.user(m); arm(p);
    });
    const up = (e) => { const p = ptrs.get(e.pointerId); if (p) { stopPtr(p); ptrs.delete(e.pointerId); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.m && !e.repeat) B.user(+e.target.dataset.m); });
    S.onLeave(leave);
    return B;
  }
  function makeHands() {
    const s = h('span.tambal-hand', { title: 'Ciocănelul stâng' }, 'S'), d = h('span.tambal-hand', { title: 'Ciocănelul drept' }, 'D');
    const el = h('span.tambal-hands', { 'aria-hidden': 'true' }, s, d);
    el.blink = (hand) => { const x = hand === 'D' ? d : s, c = 'on-' + hand; x.classList.add(c); later(() => x.classList.remove(c), 110); };
    return el;
  }
  const simplNote = () => h('span.tambal-badge', 'dispunere simplificată pentru învățare');
  const legend = () => h('div.tambal-legend', simplNote(), h('span', 'Rândul de sus = sunete înalte, cel de jos = grave. Do4 este Do central. Țambalul adevărat are altă așezare a corzilor.'));

  function toggle(label, get, set, title) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!get()), title: title || null, onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(!!get())); } }, label);
    b.sync = () => b.setAttribute('aria-pressed', String(!!get()));
    return b;
  }
  const dampBtn = (label) => toggle(label || 'Surdină', () => st.damp, (v) => { st.damp = v; if (v) releaseAll(); }, 'Pe țambalul mare: pedala eliberată, amortizoarele stau pe corzi');
  function tempo(label, min, max, val, on) {
    const out = h('span.num', val + ' BPM');
    const r = h('input', { type: 'range', min, max, value: val, 'aria-label': label, oninput: () => { out.textContent = r.value + ' BPM'; on(+r.value); } });
    const el = h('label.field', label, h('span.row', r, out)); el.range = r; el.set = (v) => { r.value = v; out.textContent = v + ' BPM'; };
    return el;
  }
  function select(label, opts, val, on) {
    const s = h('select', { 'aria-label': label, onchange: () => on(s.value) });
    opts.forEach(([v, t]) => s.append(h('option', { value: v }, t))); s.value = val;
    const el = h('label.field', label, s); el.sel = s; return el;
  }

  /* ---------- țiituri (tipare de acompaniament) ---------- */
  const CH = (pc, min) => ({ pc, min, name: M.ro(pc) + (min ? ' minor' : ' major') });
  const PROGS = [
    { id: 'lam1', name: 'La minor – La minor – Mi major – La minor', ch: [CH(9, 1), CH(9, 1), CH(4, 0), CH(9, 1)] },
    { id: 'lam2', name: 'La minor – Re minor – Mi major – La minor', ch: [CH(9, 1), CH(2, 1), CH(4, 0), CH(9, 1)] },
    { id: 'mim', name: 'Mi minor – La minor – Si major – Mi minor', ch: [CH(4, 1), CH(9, 1), CH(11, 0), CH(4, 1)] },
    { id: 'do', name: 'Do major – Fa major – Sol major – Do major', ch: [CH(0, 0), CH(5, 0), CH(7, 0), CH(0, 0)] },
    { id: 'sol', name: 'Sol major – Do major – Re major – Sol major', ch: [CH(7, 0), CH(0, 0), CH(2, 0), CH(7, 0)] },
  ];
  // indici în sunetele acordului: 0 fundamentala (bas), 1 terța, 2 cvinta, 3 octava, 4 terța de sus, 5 cvinta de sus
  const PATS = {
    hora1: { name: 'Horă: bas – acord', spb: 2, bpm: 96, steps: [[0], [4, 5], [2], [4, 5]], hands: ['S', 'D+S', 'S', 'D+S'],
      text: 'Pe timp se aude basul (fundamentala, apoi cvinta acordului), iar pe contratimp două sunete lovite deodată, câte unul cu fiecare ciocănel. Este scheletul unei țiituri de horă în 2/4.' },
    hora2: { name: 'Horă: arpegiu în șaisprezecimi', spb: 4, bpm: 84, steps: [[0], [2], [3], [4], [5], [4], [3], [2]], hands: ['S', 'D', 'S', 'D', 'S', 'D', 'S', 'D'],
      text: 'Acordul este desfăcut în opt lovituri egale pe măsură: urci până la cvinta de sus și cobori înapoi. Mâinile alternează strict.' },
    sarba: { name: 'Sârbă: triolete', spb: 3, bpm: 126, steps: [[0], [3], [4], [2], [3], [4]], hands: ['S', 'D', 'S', 'D', 'S', 'D'],
      text: 'Sârba are pulsație de triolet: trei lovituri egale pe fiecare timp. Basul cade pe timp (fundamentala, apoi cvinta), urmat de două sunete din registrul de sus.' },
    lent: { name: 'Acord frânt rar (cu pedală)', spb: 2, bpm: 66, steps: [[0], [2], [4], [2]], hands: ['S', 'D', 'S', 'D'],
      text: 'Fundamentală – cvintă – terța de sus – cvintă, lăsate să sune. Potrivit pentru melodii lente; schimbă pedala la fiecare acord nou.' },
  };
  function chordTones(c) {
    const r = (c.pc >= 4 ? 36 : 48) + c.pc, t = c.min ? 3 : 4;
    return [r, r + t, r + 7, r + 12, r + 12 + t, r + 19];
  }
  const stepNotes = (pat, c, i) => { const T = chordTones(c); return pat.steps[i].map((k) => T[k]); };

  function tiituraWidget(el, o) {
    o = Object.assign({ pats: Object.keys(PATS), progs: PROGS.map((p) => p.id), board: true }, o);
    let pat = PATS[o.pats[0]], patId = o.pats[0], prog = PROGS.find((p) => p.id === o.progs[0]);
    const hands = makeHands();
    const board = o.board ? makeBoard({ lo: 36, hi: 83, tremolo: () => true }) : null;
    if (board) board.hands = hands;
    const chordsEl = h('div.tambal-chords'), stepsEl = h('div.tambal-steps'), info = h('p.muted.small');
    const draw = (ci) => {
      const c = prog.ch[ci];
      chordsEl.replaceChildren(...prog.ch.map((x, i) => h('span.tambal-chord' + (i === ci ? '.on' : ''), x.name)));
      stepsEl.style.setProperty('--n', pat.steps.length);
      stepsEl.replaceChildren(...pat.steps.map((s, i) => h('div.tambal-step', h('b', pat.hands[i]), stepNotes(pat, c, i).map((m) => M.ro(m)).join('+'))));
      if (board) board.mark(chordTones(c));
      info.textContent = pat.text;
    };
    const n = () => pat.steps.length;
    const m = S.metronome({
      bpm: pat.bpm, steps: n() * prog.ch.length, stepsPerBeat: pat.spb, click: false,
      onSchedule(step, t) {
        const ci = Math.floor(step / n()), i = step % n();
        if (i === 0 && !st.damp && pedalChange) releaseAll(t);
        stepNotes(pat, prog.ch[ci], i).forEach((x) => strike(x, { when: t, gain: pat.steps[i].length > 1 ? 0.7 : i === 0 ? 1 : 0.8 }));
      },
      onStep(step) {
        const ci = Math.floor(step / n()), i = step % n();
        if (i === 0) draw(ci);
        [...stepsEl.children].forEach((d, k) => d.classList.toggle('on', k === i));
        const hd = pat.hands[i];
        stepNotes(pat, prog.ch[ci], i).forEach((x, k) => board ? board.flash(x, hd === 'D+S' ? (k ? 'D' : 'S') : hd) : hands.blink(hd === 'D+S' ? (k ? 'D' : 'S') : hd));
      },
      onStop() { btn.textContent = 'Pornește țiitura'; btn.classList.add('primary'); [...stepsEl.children].forEach((d) => d.classList.remove('on')); },
    });
    let pedalChange = true;
    const reset = () => { const was = m.running; m.stop(); m.steps = n() * prog.ch.length; m.stepsPerBeat = pat.spb; draw(0); if (was) later(start, 60); };
    const start = () => { A.ctx(); m.start(); btn.textContent = 'Oprește'; btn.classList.remove('primary'); };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (m.running ? m.stop() : start()) }, 'Pornește țiitura');
    const tp = tempo('Tempo', 50, 160, pat.bpm, (v) => (m.bpm = v));
    const ctr = h('div.row', { style: { alignItems: 'flex-end' } },
      o.pats.length > 1 && select('Tipar', o.pats.map((id) => [id, PATS[id].name]), patId, (v) => { patId = v; pat = PATS[v]; m.bpm = pat.bpm; tp.set(pat.bpm); reset(); }),
      o.progs.length > 1 && select('Progresie de acorduri', o.progs.map((id) => [id, PROGS.find((p) => p.id === id).name]), prog.id, (v) => { prog = PROGS.find((p) => p.id === v); reset(); }),
      tp);
    el.append(h('div.stage', ctr,
      h('div.row', btn, dampBtn(), toggle('Metronom', () => m.click, (v) => (m.click = v)), toggle('Schimbă pedala la fiecare acord', () => pedalChange, (v) => (pedalChange = v), 'Oprește rezonanța acordului vechi când începe cel nou'), hands),
      chordsEl, stepsEl, info,
      board && board.el, board && legend(),
      board && h('p.muted.small', 'Sunetele acordului curent sunt conturate pe tablă. Poți cânta o melodie peste țiitură, lovind notele cu degetul sau cu mouse-ul.')));
    draw(0);
  }

  /* ---------- game și acorduri ---------- */
  const ROOTS = [['Do', 0, 0], ['Re', 1, 2], ['Mi♭', 2, 3], ['Mi', 2, 4], ['Fa', 3, 5], ['Sol', 4, 7], ['La', 5, 9], ['Si♭', 6, 10], ['Si', 6, 11]].map(([name, li, pc]) => ({ name, li, pc }));
  const KINDS = {
    maj: { g: 'game', name: 'Gamă majoră', iv: [0, 2, 4, 5, 7, 9, 11, 12], k: [0, 1, 2, 3, 4, 5, 6, 7], suf: ' major' },
    min: { g: 'game', name: 'Gamă minoră naturală', iv: [0, 2, 3, 5, 7, 8, 10, 12], k: [0, 1, 2, 3, 4, 5, 6, 7], suf: ' minor natural' },
    arm: { g: 'game', name: 'Gamă minoră armonică', iv: [0, 2, 3, 5, 7, 8, 11, 12], k: [0, 1, 2, 3, 4, 5, 6, 7], suf: ' minor armonic' },
    cM: { g: 'acorduri', name: 'Acord major frânt', iv: [0, 4, 7, 12, 16, 19, 24], k: [0, 2, 4, 7, 9, 11, 14], suf: ' major (arpegiu)' },
    cm: { g: 'acorduri', name: 'Acord minor frânt', iv: [0, 3, 7, 12, 15, 19, 24], k: [0, 2, 4, 7, 9, 11, 14], suf: ' minor (arpegiu)' },
    c7: { g: 'acorduri', name: 'Acord de septimă de dominantă, frânt', iv: [0, 4, 7, 10, 12, 16, 19, 22, 24], k: [0, 2, 4, 6, 7, 9, 11, 13, 14], suf: '7 (arpegiu)' },
  };
  function refWidget(el, o) {
    o = Object.assign({ groups: ['game', 'acorduri'], kind: null, root: 'La' }, o);
    const kinds = Object.keys(KINDS).filter((k) => o.groups.includes(KINDS[k].g));
    let kind = o.kind || kinds[0], root = ROOTS.find((r) => r.name === o.root), gen = 0;
    const hands = makeHands(), board = makeBoard({ lo: 36, hi: 83, tremolo: () => false }); board.hands = hands;
    const title = h('div.tambal-big'), seq = h('div.tambal-seq');
    const notes = () => {
      const K = KINDS[kind], base = (K.g === 'game' ? (root.pc >= 9 ? 48 : 60) : (root.pc >= 4 ? 36 : 48)) + root.pc;
      return K.iv.map((iv, i) => ({ m: base + iv, name: spell(root, iv, K.k[i]) }));
    };
    const draw = () => {
      const N = notes(); gen++;
      title.textContent = root.name + KINDS[kind].suf;
      board.mark(N.map((x) => x.m));
      seq.replaceChildren(...N.map((x, i) => h('span', { html: '<b>' + (i % 2 ? 'S' : 'D') + '</b> ' + x.name })));
    };
    const play = (down) => {
      const N = notes(), my = ++gen, d = KINDS[kind].g === 'game' ? 0.3 : 0.24, t0 = A.now() + 0.06;
      releaseAll();
      const order = N.map((x, i) => i).concat(down ? N.map((x, i) => i).reverse().slice(1) : []);
      order.forEach((ni, i) => {
        strike(N[ni].m, { when: t0 + i * d, gain: 0.9 });
        later(() => { if (my !== gen) return; board.flash(N[ni].m, i % 2 ? 'S' : 'D'); [...seq.children].forEach((c, k) => c.classList.toggle('on', k === ni)); }, i * d * 1000 + 60);
      });
      later(() => { if (my === gen) [...seq.children].forEach((c) => c.classList.remove('on')); }, order.length * d * 1000 + 300);
    };
    el.append(h('div.stage',
      h('div.row', { style: { alignItems: 'flex-end' } },
        select('Tonica', ROOTS.map((r) => [r.name, r.name]), root.name, (v) => { root = ROOTS.find((r) => r.name === v); draw(); }),
        kinds.length > 1 && select('Tip', kinds.map((k) => [k, KINDS[k].name]), kind, (v) => { kind = v; draw(); }),
        h('button.btn.primary', { type: 'button', onclick: () => play(false) }, 'Ascultă urcând'),
        h('button.btn', { type: 'button', onclick: () => play(true) }, 'Urcă și coboară'), dampBtn(), hands),
      title, seq, board.el, legend(),
      h('p.muted.small', 'D = ciocănelul drept, S = cel stâng, alternate strict. Pe tablă, notele cu bemol apar cu numele lor enarmonic cu diez (Mi♭ = Re♯, Si♭ = La♯).')));
    draw();
  }

  /* ---------- piese ---------- */
  const AM = CH(9, 1), EM = CH(4, 0), DM = CH(2, 1), C = CH(0, 0), G = CH(7, 0);
  const SONGS = {
    hora: {
      name: 'Motiv original în stil de horă', sub: 'La minor, 2/4 – compus pentru această lecție, nu este o melodie tradițională', bpm: 92, spb: 4, trem: 1, pat: 'hora1',
      bars: [['A4 .5 C5 .5 E5 .5 C5 .5', AM], ['E5 .5 D5 .5 B4 1', EM], ['G#4 .5 B4 .5 D5 .5 B4 .5', EM], ['C5 .5 B4 .5 A4 1', AM],
        ['A4 .5 C5 .5 E5 .5 A5 .5', AM], ['A5 .5 F5 .5 D5 1', DM], ['E5 .5 D5 .5 B4 .5 G#4 .5', EM], ['A4 2', AM]],
    },
    sarba: {
      name: 'Motiv original în stil de sârbă', sub: 'La minor, 2/4 în triolete – compus pentru această lecție, nu este o melodie tradițională', bpm: 112, spb: 3, trem: 1, pat: 'sarba',
      bars: [['A4 t C5 t E5 t A5 t E5 t C5 t', AM], ['B4 t C5 t D5 t E5 1', AM], ['G#4 t B4 t D5 t E5 t D5 t B4 t', EM], ['C5 t B4 t A4 t A4 1', AM],
        ['D5 t F5 t A5 t F5 t D5 t F5 t', DM], ['E5 t C5 t A4 t C5 t E5 u', AM], ['D5 t C5 t B4 t G#4 t B4 t D5 t', EM], ['C5 t B4 t A4 t A4 1', AM]],
    },
    oda: {
      name: 'Oda bucuriei – L. van Beethoven', sub: 'Tema din Simfonia a IX-a (1824), domeniu public; Do major, 4/4', bpm: 104, spb: 4, trem: 2, pat: 'lent',
      bars: (() => {
        const a = [['E4 1 E4 1', C], ['F4 1 G4 1', C], ['G4 1 F4 1', G], ['E4 1 D4 1', G], ['C4 1 C4 1', C], ['D4 1 E4 1', C]];
        const e1 = [['E4 1.5 D4 .5', C], ['D4 2', G]], e2 = [['D4 1.5 C4 .5', G], ['C4 2', C]];
        const b = [['D4 1 D4 1', G], ['E4 1 C4 1', C], ['D4 1 E4 .5 F4 .5', G], ['E4 1 C4 1', C], ['D4 1 E4 .5 F4 .5', G], ['E4 1 D4 1', G], ['C4 1 D4 1', C], ['G3 2', G]];
        return [].concat(a, e1, a, e2, b, a, e2);
      })(),
    },
  };
  function buildSong(s) {
    const pat = PATS[s.pat], mel = [], acc = [], list = []; let step = 0;
    const perBar = 2 * s.spb, k = s.spb / pat.spb;
    s.bars.forEach(([txt, ch], bi) => {
      const tk = txt.split(' '); let pos = bi * perBar;
      for (let i = 0; i < tk.length; i += 2) {
        const beats = tk[i + 1] === 't' ? 1 / 3 : tk[i + 1] === 'u' ? 2 / 3 : +tk[i + 1], len = Math.round(beats * s.spb), m = M.midi(tk[i]);
        const idx = list.length; list.push({ m, bar: bi, beats });
        mel[pos] = { m, idx };
        if (beats >= s.trem) for (let j = 1; j < len; j++) mel[pos + j] = { m, idx, re: true };
        pos += len;
      }
      pat.steps.forEach((x, i) => { acc[bi * perBar + i * k] = stepNotes(pat, ch, i); });
      step = (bi + 1) * perBar;
    });
    return { mel, acc, list, total: step };
  }
  function songWidget(el, ids) {
    let id = ids[0], song = SONGS[id], data = buildSong(song), useAcc = true, useTrem = true, ended = false, endedVis = false;
    const hands = makeHands(), board = makeBoard({ lo: 36, hi: 83, tremolo: () => true }); board.hands = hands;
    const seq = h('div.tambal-seq'), title = h('div.tambal-big'), sub = h('p.muted.small');
    const draw = () => {
      title.textContent = song.name; sub.textContent = song.sub;
      const kids = []; data.list.forEach((n, i) => { if (i && n.bar !== data.list[i - 1].bar) kids.push(h('span.bar', '|')); kids.push(h('span', { 'data-i': i }, M.ro(n.m) + (n.beats >= 2 ? ' –' : ''))); });
      seq.replaceChildren(...kids);
      board.mark([...new Set(data.list.map((n) => n.m))]);
    };
    const light = (i) => seq.querySelectorAll('span[data-i]').forEach((c) => c.classList.toggle('on', +c.dataset.i === i));
    let clickOn = false;
    const m = S.metronome({
      bpm: song.bpm, steps: data.total, stepsPerBeat: song.spb, click: false,
      onSchedule(step, t) {
        if (ended) return;
        const n = data.mel[step];
        if (n && (!n.re || useTrem)) strike(n.m, { when: t, gain: n.re ? 0.6 : 1 });
        if (useAcc && data.acc[step]) data.acc[step].forEach((x) => strike(x, { when: t, gain: 0.45 }));
        if (step === data.total - 1) { ended = true; m.click = false; }
      },
      onStep(step) {
        if (endedVis) return;
        const n = data.mel[step];
        if (n && (!n.re || useTrem)) { board.flash(n.m, nextHand()); light(n.idx); }
        if (step === data.total - 1) { endedVis = true; later(() => m.stop(), 900); }
      },
      onStop() { btn.textContent = 'Redă piesa'; btn.classList.add('primary'); light(-1); },
    });
    const start = () => { A.ctx(); releaseAll(); ended = endedVis = false; m.click = clickOn; m.steps = data.total; m.stepsPerBeat = song.spb; m.start(); btn.textContent = 'Oprește'; btn.classList.remove('primary'); };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (m.running ? m.stop() : start()) }, 'Redă piesa');
    const tp = tempo('Tempo', 40, 160, song.bpm, (v) => (m.bpm = v));
    const pick = (v) => { m.stop(); id = v; song = SONGS[v]; data = buildSong(song); m.bpm = song.bpm; tp.set(song.bpm); draw(); };
    el.append(h('div.stage',
      h('div.row', { style: { alignItems: 'flex-end' } }, ids.length > 1 && select('Piesa', ids.map((i) => [i, SONGS[i].name]), id, pick), tp),
      h('div.row', btn, toggle('Acompaniament', () => useAcc, (v) => (useAcc = v)), toggle('Tremolo pe notele lungi', () => useTrem, (v) => (useTrem = v)),
        dampBtn(), toggle('Metronom', () => clickOn, (v) => { clickOn = v; if (m.running && !ended) m.click = v; }), hands),
      h('div', title, sub), seq, board.el, legend(),
      h('p.muted.small', 'Notele piesei sunt conturate pe tablă; nota care sună se aprinde. Încetinește tempoul, apoi cântă odată cu redarea. Bara verticală | desparte măsurile, liniuța – arată o notă lungă.')));
    draw();
  }

  /* ---------- antrenament: alternare D/S ---------- */
  function alternTrainer(el) {
    const TOTAL = 32, LEAD = 8;
    let bpm = S.store.get('tambal.altBpm', 80), t0 = null, sd = 0, nSched = 0, vi = 0, hits = {}, running = false;
    const dots = h('div.tambal-dots'); for (let i = 0; i < 8; i++) dots.append(h('i', i % 2 ? 'S' : 'D'));
    const status = h('div.tambal-big', 'Apasă „Începe” și lovește D S D S pe optimi'), fb = h('p.muted', { 'aria-live': 'polite' }, 'Prima măsură doar asculți metronomul, apoi urmează 32 de lovituri (4 măsuri).');
    const best = h('span.muted.small.num');
    const showBest = () => { const b = S.store.get('tambal.altBest', null); best.textContent = b == null ? 'Niciun rezultat salvat încă.' : 'Cel mai bun rezultat: ' + b + '%'; };
    const padS = h('button.tambal-pad', { type: 'button', 'aria-label': 'Ciocănelul stâng' }, 'S', h('small', 'stânga · tasta F')),
      padD = h('button.tambal-pad', { type: 'button', 'aria-label': 'Ciocănelul drept' }, 'D', h('small', 'dreapta · tasta J'));
    const m = S.metronome({
      bpm, steps: 8, stepsPerBeat: 2,
      onSchedule(step, t) { if (nSched === 0) t0 = t; nSched++; },
      onStep(step) {
        [...dots.children].forEach((d, i) => d.classList.toggle('on', i === step));
        if (vi === 0) status.textContent = 'Ascultă o măsură…';
        if (vi === LEAD) status.textContent = 'Lovește: D S D S…';
        if (vi >= LEAD + TOTAL) finish();
        vi++;
      },
      onStop() { running = false; btn.textContent = 'Începe'; btn.classList.add('primary'); tp.range.disabled = false; [...dots.children].forEach((d) => d.classList.remove('on')); },
    });
    function finish() {
      m.stop();
      const arr = Object.values(hits), precise = arr.filter((x) => x.ok && Math.abs(x.err) <= 70).length, wrong = arr.filter((x) => !x.ok).length;
      const avg = arr.length ? Math.round(arr.reduce((a, x) => a + Math.abs(x.err), 0) / arr.length) : 0, score = Math.round((precise / TOTAL) * 100);
      status.textContent = 'Precizie: ' + score + '%';
      fb.className = 'muted';
      fb.textContent = precise + ' din ' + TOTAL + ' lovituri la timp (±70 ms) și cu mâna corectă · abatere medie ' + avg + ' ms · ' + wrong + ' cu mâna greșită · ' + (TOTAL - arr.length) + ' ratate.';
      const b = S.store.get('tambal.altBest', null); if (b == null || score > b) S.store.set('tambal.altBest', score); showBest();
    }
    function tap(hand) {
      strike(69, { gain: 0.9, damp: true });
      const pad = hand === 'D' ? padD : padS; pad.classList.add('on-' + hand); later(() => pad.classList.remove('on-' + hand), 100);
      if (!running || t0 == null) return;
      const t = A.now(), idx = Math.round((t - t0) / sd);
      if (idx < LEAD || idx >= LEAD + TOTAL || hits[idx]) return;
      const err = (t - (t0 + idx * sd)) * 1000, ok = hand === (idx % 2 ? 'S' : 'D');
      hits[idx] = { err, ok };
      fb.className = ok && Math.abs(err) <= 70 ? 'tambal-stage-good' : 'tambal-stage-bad';
      fb.textContent = !ok ? 'Mâna greșită – aici venea ' + (idx % 2 ? 'S (stânga)' : 'D (dreapta)') : Math.abs(err) <= 70 ? 'La timp (' + (err >= 0 ? '+' : '−') + Math.abs(Math.round(err)) + ' ms)' : err < 0 ? 'Prea devreme cu ' + Math.round(-err) + ' ms' : 'Prea târziu cu ' + Math.round(err) + ' ms';
    }
    const start = () => { A.ctx(); hits = {}; nSched = 0; vi = 0; t0 = null; m.bpm = bpm; sd = 60 / bpm / 2; running = true; tp.range.disabled = true; fb.className = 'muted'; fb.textContent = 'Începe cu dreapta (D) pe primul timp.'; m.start(); btn.textContent = 'Oprește'; btn.classList.remove('primary'); };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (m.running ? (m.stop(), (status.textContent = 'Oprit')) : start()) }, 'Începe');
    const tp = tempo('Tempo (pătrimi)', 50, 140, bpm, (v) => { bpm = v; S.store.set('tambal.altBpm', v); });
    padS.addEventListener('pointerdown', (e) => { e.preventDefault(); tap('S'); });
    padD.addEventListener('pointerdown', (e) => { e.preventDefault(); tap('D'); });
    [[padS, 'S'], [padD, 'D']].forEach(([p, hd]) => p.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); tap(hd); } }));
    listen('keydown', (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.code === 'KeyF') tap('S'); else if (e.code === 'KeyJ') tap('D');
    });
    el.append(h('div.stage', h('div.row', { style: { alignItems: 'flex-end' } }, btn, tp), status, dots, h('div.tambal-pads', padS, padD), fb, best));
    showBest();
  }

  /* ---------- antrenament: găsește nota ---------- */
  function findNote(el, o) {
    o = Object.assign({ lo: 48, hi: 83 }, o);
    let natOnly = true, hide = false, target = null, ok = 0, total = 0, streak = 0, locked = false;
    const prompt = h('div.tambal-big'), fb = h('p.muted', { 'aria-live': 'polite' }, 'Lovește nota cerută, în oricare octavă.'), score = h('span.num.muted');
    const board = makeBoard({ lo: o.lo, hi: o.hi, tremolo: () => false, onUser(m, hand) {
      if (locked) return;
      total++;
      if (m % 12 === target) {
        ok++; streak++; fb.className = 'tambal-stage-good'; fb.textContent = 'Corect: ' + M.ro(m) + ' ' + oct(m) + '.';
        locked = true; later(() => { locked = false; next(); }, 650);
      } else { streak = 0; fb.className = 'tambal-stage-bad'; fb.textContent = 'Ai lovit ' + M.ro(m) + '. Mai caută ' + M.RO[target] + '.'; strike(m, { gain: 0.8 }); board.flash(m, null, 'tambal-wrong'); upd(); return false; }
      upd();
    } });
    const upd = () => { score.textContent = 'Corecte: ' + ok + ' din ' + total + ' · serie: ' + streak; };
    const next = () => { let t; do { t = Math.floor(Math.random() * 12); } while (t === target || (natOnly && !NAT.includes(t))); target = t; prompt.textContent = 'Găsește: ' + M.RO[t]; };
    el.append(h('div.stage',
      h('div.row', prompt, h('button.btn', { type: 'button', onclick: () => { strike(60 + target, { gain: 0.9 }); } }, 'Ascultă nota')),
      h('div.row', toggle('Doar note naturale', () => natOnly, (v) => { natOnly = v; next(); }), toggle('Ascunde numele (rămâne doar Do)', () => hide, (v) => { hide = v; board.el.classList.toggle('tambal-nolabels', v); }), score),
      board.el, fb, legend()));
    next(); upd();
  }

  /* ---------- taburi ---------- */
  const KEY_ROWS = [
    [['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash'], 48],
    [['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'], 60],
    [['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU'], 72],
  ];
  const KEYMAP = {};
  KEY_ROWS.forEach(([codes, base]) => codes.forEach((c, i) => (KEYMAP[c] = base + Math.floor(i / 7) * 12 + NAT[i % 7])));

  function tabPlay(el) {
    let trem = S.store.get('tambal.trem', true), soft = false;
    const hands = makeHands();
    const board = makeBoard({ lo: 36, hi: 83, tremolo: () => trem }); board.hands = hands;
    const damp = dampBtn('Surdină (Spațiu)');
    const held = {};
    listen('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur(); if (!e.repeat) damp.click(); return; }
      const base = KEYMAP[e.code]; if (base == null) return;
      e.preventDefault(); if (e.repeat || held[e.code]) return;
      const m = Math.min(83, base + (e.shiftKey ? 1 : 0)), p = (held[e.code] = {});
      board.user(m);
      if (trem) p.to = later(() => { p.to = null; p.iv = every(() => board.user(m, true), 88); }, 230);
    });
    listen('keyup', (e) => { const p = held[e.code]; if (!p) return; if (p.to) unLater(p.to); if (p.iv) unEvery(p.iv); delete held[e.code]; });
    el.append(
      h('div.stage',
        h('div.row', hands, damp,
          toggle('Tremolo la ținere', () => trem, (v) => { trem = v; S.store.set('tambal.trem', v); }),
          toggle('Ciocănele moi', () => soft, (v) => { soft = v; st.bright = v ? 0.45 : 0.9; }, 'Vată mai groasă pe ciocănele: sunet mai rotund'),
          h('button.btn', { type: 'button', onclick: () => releaseAll() }, 'Oprește rezonanța')),
        board.el, legend(),
        h('p.muted.small', 'Atinge o notă pentru o lovitură; ține apăsat pentru tremolo. Loviturile alternează automat între ciocănelul drept (D, galben) și cel stâng (S, verzui). Cu două degete poți lovi două note deodată, ca la un acord pe contratimp.')),
      h('div.card',
        h('h3', 'Cum cânți aici'),
        h('div.tambal-keys.small',
          h('div', { html: '<kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd> <kbd>B</kbd> <kbd>N</kbd> <kbd>M</kbd> <kbd>,</kbd> <kbd>.</kbd> <kbd>/</kbd> — Do3 … Mi4' }),
          h('div', { html: '<kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> <kbd>;</kbd> — Do4 … Mi5' }),
          h('div', { html: '<kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> — Do5 … Si5' }),
          h('div', { html: '<kbd>Shift</kbd> + tastă — nota cu diez · <kbd>Spațiu</kbd> — surdină · tastă ținută — tremolo' })),
        h('p.note.small', { html: '<b>Dispunere simplificată pentru învățare.</b> Aici notele sunt așezate în ordine, pe rânduri de câte o octavă (Do2–Si5). Pe un țambal adevărat corzile sunt împărțite de călușuri, iar notele vecine nu vin în ordinea gamei; așezarea reală se învață la instrument, cu un profesor. Ce exersezi aici se păstrează: auzul, alternarea mâinilor, ritmul, tremoloul și tiparele de acompaniament.' }),
        h('p.small.muted', 'Butonul „Surdină” imită pedala eliberată a țambalului mare: amortizoarele stau pe corzi și sunetul se stinge repede. Fără surdină, corzile rezonează lung, ca atunci când pedala este apăsată.')));
  }

  function tabTiituri(el) {
    tiituraWidget(el);
    el.append(h('div.card', h('h3', 'Ce este țiitura'),
      h('p', 'În taraf, țiitura este acompaniamentul ritmico-armonic: un tipar scurt, repetat, care desface acordul în bas și sunete de sus. Țambalistul are doar două ciocănele, deci poate lovi cel mult două note în același moment – de aceea acordurile se cântă frânte (arpegiate).'),
      h('p.muted.small', 'Tiparele de aici sunt modele didactice de bază. Lăutarii le variază necontenit și fiecare zonă are formulele ei; pe acestea le prinzi ascultând înregistrări și lucrând cu un profesor.')));
  }

  function tabTrain(el) {
    el.append(h('div.col', h('h3', 'Alternarea mâinilor în ritm'), h('p.muted', 'Metronomul bate pătrimile; tu lovești optimi: D pe timp, S pe contratimp. La final primești un scor de precizie.')));
    alternTrainer(el);
    el.append(h('div.col', h('h3', 'Găsește nota'), h('p.muted', 'Învață locul notelor pe tabla simplificată. Când merge ușor, ascunde numele.')));
    findNote(el);
  }

  function tabSongs(el) {
    songWidget(el, ['hora', 'sarba', 'oda']);
    el.append(h('div.card', h('h3', 'Despre aceste piese'),
      h('p', { html: 'Cele două motive „în stil de horă” și „în stil de sârbă” sunt <b>compoziții originale</b> scrise pentru acest curs, în La minor armonic (cu Sol♯), ca să exersezi ritmul și alternarea mâinilor. Nu sunt melodii populare culese. „Oda bucuriei” de Beethoven este în domeniul public.' }),
      h('p.muted.small', 'Sfat de studiu: întâi doar melodia, rar, cu mâinile alternate; apoi adaugă tremolo pe notele lungi; la urmă pornește acompaniamentul.')));
  }

  function tabRef(el) {
    refWidget(el, { groups: ['game', 'acorduri'], kind: 'arm', root: 'La' });
    el.append(h('div.card', h('h3', 'De ținut minte'),
      h('div.prose', { html: `<ul>
<li><b>Gama majoră</b>: ton – ton – semiton – ton – ton – ton – semiton.</li>
<li><b>Minora naturală</b>: ton – semiton – ton – ton – semiton – ton – ton.</li>
<li><b>Minora armonică</b> are treapta a VII-a urcată (în La minor: Sol♯). Din ea vine acordul major de pe treapta a V-a (Mi – Sol♯ – Si), atât de des întâlnit în acompaniamentul de horă și sârbă.</li>
<li><b>Acord frânt</b>: sunetele acordului lovite pe rând, cu mâinile alternate. Acordul major = terță mare + terță mică; cel minor = terță mică + terță mare.</li>
</ul>` })));
  }

  /* ---------- demonstrații pentru lecții ---------- */
  function demoIntro(el) {
    const btn = (label, o) => h('button.btn', { type: 'button', onclick: () => { releaseAll(); strike(69, o); } }, label);
    el.append(h('div.stage', h('p', 'Ascultă nota La4 (440 Hz) în trei feluri:'),
      h('div.row', btn('O singură coardă', { single: true, damp: false }), btn('Cor de trei corzi, ca la țambal', { damp: false }), btn('Același cor, cu surdină', { damp: true })),
      h('p.muted.small', 'Corzile unui cor nu sunt niciodată acordate absolut identic; micile diferențe dau sunetului acea „strălucire” tremurată, tipică țambalului. (Sunet sintetizat – o aproximare, nu o înregistrare.)')));
  }
  function demoHammers(el) {
    const motif = [57, 60, 64, 69, 64, 60, 57];
    const play = (bright, gain) => { releaseAll(); const t0 = A.now() + 0.05; motif.forEach((m, i) => strike(m, { when: t0 + i * 0.22, bright, gain, damp: false })); };
    el.append(h('div.stage',
      h('div', { html: `<svg class="tambal-fig" viewBox="0 0 520 120" role="img" aria-label="Schiță: un ciocănel de țambal, cu capătul de priză, tija subțire și capul învelit în vată">
<path d="M40 78 C60 60 90 60 120 66 L400 54 C430 50 455 40 470 30" fill="none" stroke="#c9a66b" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="474" cy="30" rx="22" ry="13" fill="#e9efe9" transform="rotate(-28 474 30)"/>
<path d="M36 80 C30 66 44 56 58 62" fill="none" stroke="#c9a66b" stroke-width="7" stroke-linecap="round"/>
<g fill="#9db0aa" font-size="13" font-family="sans-serif"><text x="20" y="108">capătul de priză</text><text x="215" y="88">tijă subțire, elastică</text><text x="395" y="78">cap învelit în vată</text></g></svg>` }),
      h('div.row', h('button.btn', { type: 'button', onclick: () => play(0.4, 0.9) }, 'Vată groasă: sunet moale'), h('button.btn', { type: 'button', onclick: () => play(0.95, 1) }, 'Vată subțire: sunet strălucitor'), h('button.btn', { type: 'button', onclick: () => play(0.9, 0.35) }, 'Lovitură ușoară (piano)')),
      h('p.muted.small', 'Schița este orientativă; forma ciocănelelor diferă de la un constructor la altul.')));
  }
  function demoLayout(el) {
    const found = new Set(), msg = h('p', { 'aria-live': 'polite' }, 'Exercițiu: lovește toate notele Do de pe tablă (sunt 4).');
    const board = makeBoard({ lo: 36, hi: 83, tremolo: () => false, onUser(m) {
      if (m % 12 === 0) { found.add(m); board.mark([...found]); msg.textContent = found.size >= 4 ? 'Le-ai găsit pe toate: Do2, Do3, Do4 (Do central) și Do5.' : 'Bine! Ai găsit ' + found.size + ' din 4.'; }
    } });
    el.append(h('div.stage', msg, board.el, legend()));
  }
  function demoTremolo(el) {
    let rate = 11, iv = null, note = 69;
    const hands = makeHands(), out = h('span.num', rate + ' lovituri/s');
    const stop = () => { if (iv) { unEvery(iv); iv = null; } hold.classList.remove('on'); };
    const go = () => { stop(); hold.classList.add('on'); const hit = () => { const hd = nextHand(); strike(note, { gain: 0.75, damp: false }); hands.blink(hd); }; hit(); iv = every(hit, 1000 / rate); };
    const hold = h('button.btn.tambal-hold', { type: 'button' }, 'Ține apăsat pentru tremolo');
    hold.addEventListener('pointerdown', (e) => { e.preventDefault(); try { hold.setPointerCapture(e.pointerId); } catch (err) {} go(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => hold.addEventListener(t, () => { stop(); }));
    hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } });
    hold.addEventListener('keyup', stop);
    const r = h('input', { type: 'range', min: 5, max: 15, value: rate, 'aria-label': 'Viteza tremoloului', oninput: () => { rate = +r.value; out.textContent = rate + ' lovituri/s'; if (iv) go(); } });
    el.append(h('div.stage',
      h('div.row', { style: { alignItems: 'flex-end' } }, select('Nota', [[57, 'La3'], [64, 'Mi4'], [69, 'La4'], [76, 'Mi5'], [81, 'La5']], '69', (v) => (note = +v)), h('label.field', 'Viteză', h('span.row', r, out)), hands),
      hold,
      h('p.muted.small', 'Începe rar (5–6 lovituri pe secundă), cu lovituri perfect egale, și crește treptat. Un tremolo egal și liniștit sună mai bine decât unul rapid și inegal.')));
  }
  function demoPedal(el) {
    const seq = [[45, 52, 57, 60, 64, 60, 57, 52], [40, 47, 52, 56, 59, 56, 52, 47], [45, 52, 57, 60, 64, 60, 57, 52]];
    const msg = h('p.muted.small', 'Trei acorduri frânte: La minor – Mi major – La minor.');
    const play = (mode) => {
      releaseAll(); const t0 = A.now() + 0.06, d = 0.2;
      seq.forEach((bar, b) => { if (mode === 'change' && b) later(() => releaseAll(), (b * 8 * d) * 1000 + 40); bar.forEach((m, i) => strike(m, { when: t0 + (b * 8 + i) * d, damp: mode === 'dry', gain: 0.85 })); });
      msg.textContent = mode === 'hold' ? 'Pedala ținută tot timpul: acordurile se amestecă și armonia devine tulbure.' : mode === 'dry' ? 'Fără pedală: fiecare sunet este scurt și clar, dar sec.' : 'Pedala schimbată la fiecare acord: sunet plin, armonie curată.';
    };
    el.append(h('div.stage', h('div.row',
      h('button.btn', { type: 'button', onclick: () => play('dry') }, 'Fără pedală (surdină)'),
      h('button.btn', { type: 'button', onclick: () => play('hold') }, 'Pedala ținută continuu'),
      h('button.btn.primary', { type: 'button', onclick: () => play('change') }, 'Pedala schimbată la fiecare acord')), msg));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrumentul', title: 'Țambalul: mic, mare și locul lui în muzică', level: 1, minutes: 6,
      html: `<p>Țambalul este un instrument cu corzi <b>lovite</b>: o cutie de rezonanță în formă de trapez, peste care sunt întinse corzi metalice, lovite cu două ciocănele ținute în mâini. Corzile sunt grupate în <b>coruri</b> – mai multe corzi acordate la același sunet, lovite împreună – ceea ce dă timbrul plin și strălucitor al instrumentului.</p>
<ul>
<li><b>Țambalul mic</b> este portabil: se poartă atârnat de gât cu o curea, astfel că lăutarul poate cânta în picioare și din mers, sau se așază pe o masă. Este mai ușor, are o întindere mai mică și nu are pedală; sunetul se oprește cu mâna sau cu antebrațul.</li>
<li><b>Țambalul mare, de concert</b>, stă pe picioare, este complet cromatic, acoperă peste patru octave și are o <b>pedală</b> care comandă amortizoarele. Acest tip a fost pus la punct la Budapesta de constructorul V. József Schunda, în anii 1870.</li>
</ul>
<p><b>În taraf</b>, țambalul ține de obicei acompaniamentul: <i>țiitura</i>, adică formulele ritmice care desfac acordurile și dau pulsul dansului. Tot el poate prelua melodia, în pasaje de virtuozitate. Un nume de referință al țambalului românesc este Toni Iordache.</p>
<p><b>În muzica cultă</b>, țambalul de concert apare, de pildă, în suita „Háry János” de Zoltán Kodály și în „Renard” și „Ragtime” de Igor Stravinski.</p>
<p class="note">În acest curs înveți noțiunile de bază – ritm, alternarea mâinilor, tremolo, game, țiituri – pe o tablă simplificată. Pentru instrumentul real ai nevoie de un profesor: așezarea corzilor, acordajul și priza se învață direct la țambal.</p>`,
      demo: demoIntro },
    { id: 'ciocanele', title: 'Ciocănelele și priza', level: 1, minutes: 6,
      html: `<p>Ciocănelele sunt două bețe subțiri de lemn, ușoare și elastice, cu capătul care lovește coarda curbat și învelit în <b>vată</b> (uneori în piele sau lăsat din lemn gol, pentru un sunet mai aspru). Cu cât stratul de vată este mai gros, cu atât sunetul este mai moale și mai rotund; vata subțire și strânsă dă un sunet mai clar, mai metalic.</p>
<p><b>Priza</b>, în linii mari:</p>
<ul>
<li>Ciocănelul se ține ușor, între degetul arătător și cel mijlociu, cu degetul mare sprijinindu-l de deasupra. Nu se strânge în pumn.</li>
<li>Mișcarea pornește din <b>încheietura mâinii</b>, nu din umăr. Brațele stau relaxate, coatele puțin depărtate de corp.</li>
<li>Ciocănelul <b>cade și sare</b> de pe coardă: lovești și lași capul să ricoșeze imediat. Dacă îl apeși pe coardă, o înăbuși.</li>
<li>Coarda se lovește în zona ei bună de sunet, nu chiar lângă căluș; profesorul îți arată locul exact pe instrument.</li>
</ul>
<p class="note">Detaliile prizei diferă de la o școală la alta și se corectează cel mai bine de către un profesor, care îți vede mâna. Regula comună tuturor: mână relaxată, lovitură scurtă, care sare.</p>
<p>Ascultă cum se schimbă timbrul cu grosimea vatei și cu tăria loviturii:</p>`,
      demo: demoHammers },
    { id: 'dispunere', title: 'Tabla de joc: dispunerea simplificată și cea reală', level: 1, minutes: 5,
      html: `<p>Pe un țambal adevărat notele <b>nu</b> sunt așezate în ordine, ca la pian. Corzile trec peste niște praguri numite <b>călușuri</b>; unele coruri sunt împărțite de căluș în două porțiuni care dau sunete diferite, de o parte și de alta. Rezultatul este o hartă a notelor neliniară, în care sunete vecine în gamă pot sta departe unul de altul, iar așezarea diferă între țambalul mic și cel mare și chiar între modele.</p>
<p>De aceea, în această aplicație folosim o <b>dispunere simplificată pentru învățare</b>:</p>
<ul>
<li>fiecare rând este o octavă, de la Do la Si, cu toate cele 12 sunete în ordine (pe telefon octava este ruptă în două jumătăți, una peste alta);</li>
<li>rândul de jos este cel mai grav (Do2), cel de sus cel mai acut (până la Si5); Do4 este Do central;</li>
<li>notele naturale sunt mai luminoase, cele cu diez mai închise; fiecare Do are o dungă galbenă și numărul octavei.</li>
</ul>
<p class="note">Nu încerca să „traduci” pozițiile de aici pe instrumentul real. Ce se transferă este tot restul: auzul, numele notelor, ritmul, alternarea mâinilor și tiparele de acompaniament. Harta reală a corzilor o înveți cu profesorul, pe instrumentul tău.</p>`,
      demo: demoLayout },
    { id: 'alternare', title: 'Lovitura de bază și alternarea mâinilor (D S)', level: 1, minutes: 8,
      html: `<p>Notăm ciocănelul din mâna dreaptă cu <b>D</b> și pe cel din stânga cu <b>S</b>. Regula de pornire este <b>alternarea</b>: D S D S… Astfel fiecare mână are timp să se pregătească, iar loviturile ies egale.</p>
<ul>
<li>Ridică ciocănelul puțin (câțiva centimetri), lasă-l să cadă din încheietură și să sară înapoi.</li>
<li>Cele două mâini trebuie să sune <b>la fel de tare</b>. Mâna mai slabă (de obicei stânga) se exersează separat.</li>
<li>Numără cu voce tare: „<b>unu</b>-și-<b>doi</b>-și”. În exercițiul de mai jos D cade pe timp, S pe „și”.</li>
<li>Mai târziu vei întâlni și lovituri duble (D D sau S S) acolo unde melodia o cere, dar temelia rămâne alternarea.</li>
</ul>
<p>Exercițiu: metronomul bate pătrimile, tu lovești optimi. Pe telefon folosește cele două degete mari pe butoanele S și D; la calculator, tastele <kbd>F</kbd> (stânga) și <kbd>J</kbd> (dreapta). Începe la 60–80 BPM și urcă tempoul abia când treci de 80% precizie.</p>`,
      demo(el) { alternTrainer(el); } },
    { id: 'tremolo', title: 'Tremolo: cum ții o notă lungă', level: 2, minutes: 8,
      html: `<p>O coardă lovită se stinge treptat; nu o poți „ține” ca la vioară. Ca să obții o notă lungă și cântată, o lovești foarte repede, alternând mâinile: acesta este <b>tremoloul</b>, cel mai recognoscibil efect al țambalului.</p>
<ul>
<li>Tremoloul este tot alternare D S D S, doar mai rapidă și cu mișcări foarte mici, din încheietură și degete.</li>
<li>Loviturile trebuie să fie <b>egale</b> ca tărie și ca distanță în timp. Egalitatea contează mai mult decât viteza.</li>
<li>Nuanța se face din înălțimea de la care cad ciocănelele: aproape de coardă – încet; mai de sus – tare. Exersează crescendo și descrescendo pe o singură notă.</li>
<li>Tremoloul se poate cânta și pe <b>două note</b> (câte un ciocănel pe fiecare), de exemplu o terță sau o octavă.</li>
</ul>
<p>Studiu: 4 timpi tremolo pe La, 4 timpi pauză, apoi pe altă notă. În tabul „Cântă”, ține apăsată orice notă ca să auzi tremoloul.</p>`,
      demo: demoTremolo },
    { id: 'game', title: 'Game: Do major și La minor', level: 2, minutes: 10,
      html: `<p>Gamele îți obișnuiesc mâinile cu alternarea pe note care se schimbă și urechea cu tonalitatea.</p>
<ul>
<li><b>Do major</b>: Do Re Mi Fa Sol La Si Do – numai note naturale.</li>
<li><b>La minor natural</b>: La Si Do Re Mi Fa Sol La – aceleași note, pornind de pe La.</li>
<li><b>La minor armonic</b>: La Si Do Re Mi Fa <b>Sol♯</b> La. Treapta a VII-a urcată creează între Fa și Sol♯ un salt de secundă mărită, cu o culoare pe care o vei recunoaște imediat din muzica lăutărească.</li>
</ul>
<p>Cum studiezi: urcă și coboară rar, cu D S strict alternate, o notă pe bătaie de metronom; apoi două note pe bătaie. Pornește o dată cu dreapta și o dată cu stânga, ca ambele mâini să ajungă pe timp tare.</p>
<p class="note">Pe țambalul real, digitația (ce mână ia fiecare notă) depinde de locul corzilor și nu este mereu o alternare simplă. Alternarea strictă de aici este exercițiul de bază, nu o regulă fără excepții.</p>`,
      demo(el) { refWidget(el, { groups: ['game'], kind: 'maj', root: 'Do' }); } },
    { id: 'acorduri', title: 'Acorduri frânte (arpegii)', level: 2, minutes: 8,
      html: `<p>Cu două ciocănele poți lovi cel mult <b>două sunete deodată</b>. Un acord de trei sau patru sunete se cântă deci <b>frânt</b>: sunetele lui, pe rând, de jos în sus și înapoi. Lăsate să rezoneze, ele se adună în ureche într-un acord întreg.</p>
<ul>
<li><b>La minor</b>: La – Do – Mi.</li>
<li><b>Mi major</b>: Mi – Sol♯ – Si (acordul treptei a V-a din La minor armonic).</li>
<li><b>Re minor</b>: Re – Fa – La (treapta a IV-a).</li>
</ul>
<p>Aceste trei acorduri – treptele I, IV și V – ajung pentru a acompania foarte multe melodii în La minor. Exersează fiecare arpegiu pe două octave, cu mâinile alternate, apoi leagă-le: La minor → Re minor → Mi major → La minor.</p>
<p>Alege mai jos tonica și tipul acordului; notele lui se conturează pe tablă.</p>`,
      demo(el) { refWidget(el, { groups: ['acorduri'], kind: 'cm', root: 'La' }); } },
    { id: 'tiitura-hora', title: 'Țiitura de horă', level: 2, minutes: 10,
      html: `<p><b>Țiitura</b> este formula de acompaniament pe care țambalul (alături de contrabas, cobză sau acordeon) o repetă sub melodie. <b>Hora</b> se notează de regulă în 2/4, într-un tempo așezat.</p>
<p>Două modele de pornire:</p>
<ol>
<li><b>Bas – acord</b>: pe timp un sunet de bas (întâi fundamentala acordului, apoi cvinta), pe contratimp două sunete din acord lovite deodată. Patru optimi pe măsură: <i>bas – acord – bas – acord</i>.</li>
<li><b>Arpegiu în șaisprezecimi</b>: acordul desfăcut în opt lovituri egale, urcând și coborând, cu mâinile alternate.</li>
</ol>
<p>Ascultă-le peste progresia La minor – La minor – Mi major – La minor, apoi bate ritmul odată cu redarea. Urmărește rândul de căsuțe: sus scrie mâna (D, S sau amândouă), jos nota.</p>
<p class="note">Acestea sunt tipare didactice. Țiiturile lăutărești adevărate au nenumărate variante, sincope și ornamente, diferite de la o zonă la alta; le deprinzi ascultând și lucrând cu un profesor.</p>`,
      demo(el) { tiituraWidget(el, { pats: ['hora1', 'hora2'], progs: ['lam1', 'lam2'], board: true }); } },
    { id: 'tiitura-sarba', title: 'Țiitura de sârbă', level: 3, minutes: 10,
      html: `<p><b>Sârba</b> este un dans vioi, cu pulsație de <b>triolet</b>: fiecare timp se împarte în trei lovituri egale (o găsești notată în 2/4 cu triolete sau în 6/8). Senzația este de rostogolire continuă.</p>
<ul>
<li>Numără „<b>1</b>-la-li <b>2</b>-la-li”. Basul cade pe 1 și pe 2.</li>
<li>Tiparul de mai jos: <i>bas – sus – sus</i>, de două ori pe măsură; primul bas este fundamentala, al doilea cvinta.</li>
<li>Fiind șase lovituri pe măsură, alternarea S D S D S D se potrivește perfect: fiecare măsură începe mereu cu stânga, primul bas cade pe S, iar al doilea pe D.</li>
<li>Dificultatea este tempoul. Pornește la 80–90 BPM și urcă treptat spre 120–130, fără să pierzi egalitatea trioletelor.</li>
</ul>
<p>Încearcă și progresia cu Re minor și, când ești sigur pe tine, cântă notele acordului peste țiitură, direct pe tablă.</p>`,
      demo(el) { tiituraWidget(el, { pats: ['sarba'], progs: ['lam1', 'lam2', 'mim'], board: true }); } },
    { id: 'pedala', title: 'Pedala și surdina', level: 2, minutes: 6,
      html: `<p>Corzile țambalului rezonează mult după lovitură. Fără control, sunetele unui acord se suprapun peste cele ale acordului următor și armonia se tulbură.</p>
<ul>
<li>La <b>țambalul mare</b>, amortizoarele (bare îmbrăcate în pâslă) stau pe corzi. Când <b>apeși pedala</b>, ele se ridică și corzile sună liber; când o eliberezi, sunetul se oprește. Funcționează asemănător pedalei drepte a pianului.</li>
<li><b>Schimbarea pedalei</b>: la fiecare acord nou ridici scurt piciorul și apeși din nou, ca rezonanța acordului vechi să dispară.</li>
<li>La <b>țambalul mic</b> nu există pedală: sunetul se oprește atingând corzile cu palma, cu degetele sau cu antebrațul.</li>
</ul>
<p>În aplicație, butonul <b>Surdină</b> corespunde pedalei eliberate (sunet scurt), iar „Oprește rezonanța” unei schimbări rapide de pedală. Compară cele trei variante:</p>`,
      demo: demoPedal },
    { id: 'melodie', title: 'Prima melodie: motiv în stil de horă', level: 3, minutes: 12,
      html: `<p>Pui laolaltă tot ce ai învățat. Piesa de mai jos este un <b>motiv original în stil de horă</b>, în La minor armonic, scris pentru acest curs (nu este o melodie populară culeasă). Are opt măsuri de 2/4.</p>
<ol>
<li><b>Ascultă</b> de două-trei ori la tempo mic și urmărește notele care se aprind.</li>
<li><b>Cântă melodia</b> rar, cu mâinile alternate. Măsurile 1, 3, 5 și 7 sunt arpegii pe care le știi deja (La minor și Mi major).</li>
<li>Pe notele lungi (sfârșitul măsurilor 2, 4, 6 și măsura 8) adaugă <b>tremolo</b>.</li>
<li>Pornește <b>acompaniamentul</b> – țiitura „bas – acord” – și cântă peste el.</li>
<li>Schimbă pedala (sau folosește „Oprește rezonanța”) la schimbarea acordului.</li>
</ol>
<p>Armonia: La minor | Mi | Mi | La minor | La minor | Re minor | Mi | La minor.</p>
<p>După ce îți iese, treci la tabul „Piese”, unde găsești și un motiv în stil de sârbă și „Oda bucuriei”.</p>`,
      demo(el) { songWidget(el, ['hora']); } },
  ];

  S.register({
    id: 'tambal',
    name: 'Țambal',
    family: 'Coarde',
    tagline: 'Corzi lovite cu două ciocănele: tremolo, țiituri de horă și sârbă.',
    intro: 'Instrumentul care ține ritmul și armonia tarafului. Înveți alternarea mâinilor, tremoloul și acompaniamentul arpegiat, pe o tablă de joc simplificată pentru învățare.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'tiituri', label: 'Țiituri', render: tabTiituri },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
      { id: 'game', label: 'Game și acorduri', render: tabRef },
    ],
  });
})();
