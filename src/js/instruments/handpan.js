/* SPDX-License-Identifier: Apache-2.0 */
/* Handpan — modul pentru „Școala de instrumente”. Scara-model: Re kurd (Re minor), ding + 8 tonale. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date ---------- */
  // 0 = ding (centru), 1..8 = tonalele, în ordine ascendentă (dispunere schematică; la instrumentele reale ordinea pe cupolă diferă după constructor)
  const NOTES = ['D3', 'A3', 'Bb3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'];
  const RO = ['Re', 'La', 'Si♭', 'Do', 'Re', 'Mi', 'Fa', 'Sol', 'La'];
  const INTL = ['D3', 'A3', 'B♭3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'];
  const FREQ = NOTES.map((n) => M.freq(n));
  const full = (i) => RO[i] + ' (' + INTL[i] + ')';
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const MODES = [
    { id: 'deget', label: 'Deget (plin)', hint: 'Lovitură obișnuită cu pulpa degetelor' },
    { id: 'usor', label: 'Deget ușor', hint: 'Atingere moale, sunet mai scurt' },
    { id: 'palma', label: 'Palmă (mat)', hint: 'Lovitură mată, scurtă, ca un efect percutiv' },
  ];
  const FORCE = [0.4, 0.6, 0.8, 1, 1.25];

  /* ---------- sunet ---------- */
  function strike(i, o) {
    o = o || {};
    const c = A.ctx(), out = A.out, t = Math.max(o.when || 0, c.currentTime + 0.002);
    const g = o.gain == null ? 1 : o.gain, mode = o.mode || 'deget', f = FREQ[i];
    const P = { deget: { tau: 1.6, a: 1, tick: 0.05 }, usor: { tau: 0.8, a: 0.55, tick: 0.02 }, palma: { tau: 0.13, a: 0.9, tick: 0.2 } }[mode] || { tau: 1.6, a: 1, tick: 0.05 };
    const tau0 = P.tau * Math.pow(220 / f, 0.2);
    const parts = [[f, 0.34, 1], [f + 0.9, 0.2, 1], [f * 2, 0.15 * Math.pow(g, 1.5), 0.55], [f * 3, 0.06 * Math.pow(g, 1.6), 0.3]];
    parts.forEach((p) => {
      const osc = c.createOscillator(), env = c.createGain(), tc = tau0 * p[2];
      osc.type = 'sine'; osc.frequency.value = p[0];
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(p[1] * P.a * g * 0.85, t + 0.003);
      env.gain.setTargetAtTime(0, t + 0.003, tc);
      osc.connect(env); env.connect(out); osc.start(t); osc.stop(t + 0.003 + tc * 7);
    });
    A.noise({ when: t, dur: 0.02, gain: P.tick * g, filter: 'bandpass', freq: 2200, q: 1.2 });
    if (mode === 'palma') A.noise({ when: t, dur: 0.07, gain: 0.16 * g, filter: 'lowpass', freq: 700, q: 0.7 });
  }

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

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('handpan-style')) return;
    const st = document.createElement('style'); st.id = 'handpan-style';
    st.textContent = `
.handpan-wrap { container-type: inline-size; width: min(100%, 420px); margin: 0 auto; }
.handpan-body { position: relative; aspect-ratio: 1; border-radius: 50%; touch-action: none; user-select: none; -webkit-user-select: none; background: radial-gradient(circle at 35% 28%, #8d9a9b, #4a5759 55%, #222d2f 100%); box-shadow: inset 0 0 0 5px #1b2425, inset 0 6px 18px rgba(255,255,255,.12), 0 10px 30px rgba(0,0,0,.5); }
.handpan-note { position: absolute; width: 20%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.05; color: #0d1718; cursor: pointer; background: radial-gradient(circle at 42% 34%, #aab6b6, #5f6f73 72%); box-shadow: inset 0 0 0 2px rgba(0,0,0,.4), inset 0 4px 8px rgba(255,255,255,.28), 0 2px 5px rgba(0,0,0,.4); outline-offset: 3px; }
.handpan-note.handpan-ding { width: 30%; left: 50%; top: 50%; background: radial-gradient(circle at 42% 34%, #c0cacb, #6c7c80 75%); }
.handpan-note b { font-size: clamp(11px, 4.6cqw, 19px); font-weight: 800; }
.handpan-note small { font-size: clamp(8px, 3cqw, 12px); font-weight: 600; opacity: .8; }
.handpan-nolab .handpan-note b, .handpan-nolab .handpan-note small { visibility: hidden; }
.handpan-note::after { content: ""; position: absolute; inset: 0; border-radius: 50%; opacity: 0; pointer-events: none; }
.handpan-note.handpan-lit { background: radial-gradient(circle at 42% 34%, #ffe3a3, #e0a443 75%); box-shadow: inset 0 0 0 2px #fff3d6, 0 0 18px 4px rgba(255,200,90,.8); }
.handpan-note.handpan-hit { animation: handpan-pulse .35s ease-out; }
.handpan-note.handpan-ok::after { background: #5fc391; animation: handpan-fade .7s ease-out; }
.handpan-note.handpan-no::after { background: #ef7d70; animation: handpan-fade .7s ease-out; }
@keyframes handpan-pulse { 0% { transform: translate(-50%, -50%) scale(.93); filter: brightness(1.35); } 100% { transform: translate(-50%, -50%) scale(1); } }
@keyframes handpan-fade { 0% { opacity: .85; } 100% { opacity: 0; } }
.handpan-hint { text-align: center; font-size: .82rem; }
.handpan-strip { display: flex; flex-wrap: wrap; gap: 4px; }
.handpan-cell { min-width: 40px; padding: 4px 6px; border-radius: 6px; border: 2px solid var(--stage-line); text-align: center; display: flex; flex-direction: column; line-height: 1.15; }
.handpan-cell.handpan-beat { border-color: #6d7f79; }
.handpan-cell.handpan-cur { background: #3a2e17; border-color: #e0a443; }
.handpan-cell small { font-size: .68rem; color: #9db0aa; }
.handpan-ctl { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; }
.handpan-ctl label { display: inline-flex; align-items: center; gap: 8px; font-size: .9rem; font-weight: 600; min-height: 40px; }
.handpan-ctl input[type=checkbox] { width: 18px; height: 18px; accent-color: #e0a443; }
.handpan-read { min-height: 1.7em; font-weight: 700; font-size: 1.1rem; }
.handpan-answers { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; }
.handpan-answers .btn { min-height: 46px; }
.handpan-score { display: flex; flex-wrap: wrap; gap: 6px 18px; font-weight: 600; }
.handpan-tab { display: flex; flex-wrap: wrap; gap: 6px; }
.handpan-tcell { min-width: 44px; padding: 4px 8px; border-radius: 8px; border: 2px solid var(--line); text-align: center; line-height: 1.2; display: flex; flex-direction: column; }
.handpan-tcell small { font-size: .7rem; color: var(--muted); }
.handpan-tcell.handpan-cur { background: var(--brass-soft); border-color: var(--brass); }
.handpan-tcell.handpan-done { opacity: .45; }
.handpan-tbl { width: 100%; border-collapse: collapse; font-size: .92rem; }
.handpan-tbl th, .handpan-tbl td { border-bottom: 1px solid var(--line); padding: 6px 10px 6px 0; text-align: left; }
`;
    document.head.append(st);
  }

  /* ---------- handpanul desenat ---------- */
  function makePan(o) {
    o = o || {}; css();
    const el = {}, notes = [];
    const body = h('div.handpan-body', { role: 'group', 'aria-label': 'Handpan: ding în centru și 8 note tonale. Atinge o notă sau trage degetul peste ele.' });
    const wrap = h('div.handpan-wrap', body);
    const mk = (i, x, y) => {
      const n = h('div.handpan-note' + (i === 0 ? '.handpan-ding' : ''), {
        role: 'button', tabindex: '0', 'data-i': i, 'aria-label': full(i) + (i === 0 ? ', ding' : ''),
        style: { left: x + '%', top: y + '%' },
        onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); user(i); } },
      }, h('b', RO[i]), h('small', INTL[i]));
      notes[i] = n; body.append(n);
    };
    mk(0, 50, 50);
    for (let k = 0; k < 8; k++) {
      const a = ((-112.5 + 45 * k) * Math.PI) / 180;
      mk(k + 1, 50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a));
    }
    const re = (n, c) => { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); };
    const pan = {
      el: wrap, mode: 'deget', force: 3, locked: false, onHit: null,
      play(i, p) {
        p = p || {};
        const gain = (p.gain == null ? 1 : p.gain) * (p.fixed ? 1 : FORCE[pan.force - 1] / 0.8);
        strike(i, { when: p.when, mode: p.mode || pan.mode, gain });
        if (!p.when) re(notes[i], 'handpan-hit');
      },
      flash(i) { re(notes[i], 'handpan-hit'); },
      light(list) { notes.forEach((n, i) => n.classList.toggle('handpan-lit', !!list && list.indexOf(i) >= 0)); },
      ok(i) { re(notes[i], 'handpan-ok'); },
      no(i) { re(notes[i], 'handpan-no'); },
      labels(on) { wrap.classList.toggle('handpan-nolab', !on); },
    };
    function user(i) { if (pan.locked) return; pan.play(i); if (pan.onHit) pan.onHit(i); }
    const last = new Map();
    const at = (e) => {
      const t = document.elementFromPoint(e.clientX, e.clientY), n = t && t.closest && t.closest('.handpan-note');
      return n && body.contains(n) ? +n.dataset.i : -1;
    };
    body.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const i = at(e); last.set(e.pointerId, i);
      try { body.setPointerCapture(e.pointerId); } catch (err) {}
      if (i >= 0) user(i);
    });
    body.addEventListener('pointermove', (e) => {
      if (!last.has(e.pointerId)) return;
      const i = at(e);
      if (i !== last.get(e.pointerId)) { last.set(e.pointerId, i); if (i >= 0) user(i); }
    });
    const up = (e) => last.delete(e.pointerId);
    body.addEventListener('pointerup', up); body.addEventListener('pointercancel', up);
    if (o.keys !== false) {
      const onKey = (e) => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !wrap.isConnected) return;
        const tg = e.target;
        if (tg && (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(tg.tagName) || (tg.classList && tg.classList.contains('handpan-note')))) return;
        let i = -1;
        if (e.code === 'Space') i = 0; else if (/^Digit[1-8]$/.test(e.code)) i = +e.code.slice(5);
        if (i < 0) return;
        e.preventDefault(); user(i);
      };
      document.addEventListener('keydown', onKey);
      S.onLeave(() => document.removeEventListener('keydown', onKey));
    }
    pan.labels(o.labels !== false);
    return pan;
  }

  function modeBar(pan, withForce) {
    const bs = MODES.map((m) => h('button.btn', { type: 'button', title: m.hint, 'aria-pressed': String(pan.mode === m.id), onclick() { pan.mode = m.id; sync(); } }, m.label));
    const sync = () => bs.forEach((b, k) => b.setAttribute('aria-pressed', String(pan.mode === MODES[k].id)));
    const row = h('div.handpan-ctl', ...bs);
    if (withForce !== false) {
      const lab = h('span.num', 'forța ' + pan.force + '/5');
      row.append(h('label', 'Forță', h('input', { type: 'range', min: 1, max: 5, value: pan.force, 'aria-label': 'Forța loviturii', oninput(e) { pan.force = +e.target.value; lab.textContent = 'forța ' + pan.force + '/5'; } }), lab));
    }
    return row;
  }

  function stagePan(root, o) {
    o = o || {};
    const pan = makePan(o);
    const kids = [pan.el];
    if (o.hint !== false) kids.push(h('p.muted.small.handpan-hint', 'Atinge notele sau trage degetul peste ele. Tastatură: Spațiu = ding, 1–8 = tonale.'));
    if (o.modes !== false) kids.push(modeBar(pan));
    const st = h('div.stage', ...kids);
    root.append(st);
    return pan;
  }

  /* ---------- secvențe și ritmuri ---------- */
  function playSeq(pan, seq, bpm, b, opts) {
    opts = opts || {};
    const t0 = A.now() + 0.08, spb = 60 / bpm; let beat = 0;
    seq.forEach((e) => {
      const when = t0 + beat * spb;
      pan.play(e[0], { when, gain: opts.gain || 1, fixed: true });
      if (opts.flash !== false) b.after(Math.max(0, (when - A.now()) * 1000), () => pan.flash(e[0]));
      beat += e[1];
    });
    return beat * spb;
  }

  const RHYTHMS = [
    { id: 'alt', name: 'Alternare simplă D–S', desc: 'Opt note egale (patru pulsații), mâinile alternează. Baza oricărei improvizații.', steps: [4, 5, 4, 5, 4, 6, 4, 5], spb: 2, bpm: 80 },
    { id: 'baza', name: 'Bătaie de bază 4/4', desc: 'Dingul pe prima pulsație, tonale pe celelalte.', steps: [0, -1, 4, -1, 5, -1, 4, -1], spb: 2, bpm: 76 },
    { id: 'leg', name: 'Legănat în 6/8', desc: 'Două pulsații a câte trei optimi, ca un leagăn.', steps: [0, -1, 4, 6, -1, 5], spb: 3, bpm: 84 },
    { id: 'val', name: 'Val în 3/4', desc: 'Trei timpi, dingul pe primul.', steps: [0, -1, 3, 4, 3, -1], spb: 2, bpm: 84 },
    { id: 'sinc', name: 'Sincopă ușoară', desc: 'Accentul cade și între timpi: numără „1 și 2 și 3 și 4 și”.', steps: [0, -1, -1, 4, -1, 5, -1, 4], spb: 2, bpm: 80 },
    { id: 'arp', name: 'Arpegiu Re minor (Re–Fa–La)', desc: 'Notele acordului Re minor urcă și coboară.', steps: [4, 6, 8, 6, 4, 6, 8, 6], spb: 2, bpm: 88 },
    { id: 'dialog', name: 'Dialog ding–tonale', desc: 'Dingul „întreabă”, tonalele răspund.', steps: [0, -1, 4, 5, 0, -1, 6, 5], spb: 2, bpm: 78 },
  ];

  function patternPlayer(root, pats, o) {
    o = o || {};
    const pan = makePan({}), b = bag();
    let cur = pats[0], m = null, hands = [];
    const strip = h('div.handpan-strip'), info = h('p.muted.small');
    const clk = h('input', { type: 'checkbox', 'aria-label': 'Click de metronom' });
    const sel = pats.length > 1 ? h('select.input', { 'aria-label': 'Alege ritmul', onchange(e) { pick(pats.find((p) => p.id === e.target.value)); } }, ...pats.map((p) => h('option', { value: p.id }, p.name))) : null;
    const lab = h('span.num'), range = h('input', { type: 'range', min: 50, max: 140, value: cur.bpm, 'aria-label': 'Tempo', oninput(e) { if (m) m.bpm = +e.target.value; lab.textContent = e.target.value + ' BPM'; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Pornește');
    function draw() {
      strip.replaceChildren(); hands = []; let k = 0;
      cur.steps.forEach((n, s) => {
        const on = n >= 0, hd = on ? (k++ % 2 ? 'S' : 'D') : '';
        hands[s] = hd;
        strip.append(h('div.handpan-cell' + (s % cur.spb === 0 ? '.handpan-beat' : ''), h('b', on ? (n === 0 ? 'Ding' : RO[n]) : '·'), h('small', hd)));
      });
      info.textContent = cur.desc + ' Mâna sugerată: D = dreapta, S = stânga (doar o sugestie, alternează cum ți se pare natural).';
    }
    function pick(p) {
      stop(); cur = p; range.value = p.bpm; lab.textContent = p.bpm + ' BPM'; draw();
    }
    function stop() { if (m) { const mm = m; m = null; mm.stop(); } btn.textContent = 'Pornește'; [...strip.children].forEach((c) => c.classList.remove('handpan-cur')); }
    function toggle() {
      if (m) { stop(); return; }
      const mm = S.metronome({
        bpm: +range.value, steps: cur.steps.length, stepsPerBeat: cur.spb, click: false,
        onSchedule(st, t) {
          const n = cur.steps[st];
          if (n >= 0) pan.play(n, { when: t, fixed: true });
          if (clk.checked && st % cur.spb === 0) A.tone(st === 0 ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.07, release: 0.03 });
        },
        onStep(st) {
          [...strip.children].forEach((c, k) => c.classList.toggle('handpan-cur', k === st));
          if (cur.steps[st] >= 0) pan.flash(cur.steps[st]);
        },
      });
      m = mm; mm.start(); btn.textContent = 'Oprește';
    }
    S.onLeave(stop);
    draw(); lab.textContent = cur.bpm + ' BPM';
    root.append(h('div.stage', pan.el, strip, h('div.handpan-ctl', sel, btn, range, lab, h('label', clk, 'Click')), h('p.muted.small', 'Poți cânta și tu peste ritm, pe handpanul de mai sus.')), info);
    return pan;
  }

  const BACKINGS = [
    { id: 'ding', name: 'Puls de ding', steps: [0, -1, -1, -1], spb: 1, bpm: 64 },
    { id: 'ost', name: 'Ostinato Re minor', steps: [0, -1, 6, -1, 8, -1, 6, -1], spb: 2, bpm: 76 },
    { id: 'leg', name: 'Ostinato legănat 6/8', steps: [0, -1, -1, 4, -1, -1], spb: 3, bpm: 80 },
  ];

  function backingPanel(root, pan) {
    let m = null;
    const lab = h('span.num'), sel = h('select.input', { 'aria-label': 'Alege fundalul', onchange() { stop(); setBpm(); } }, ...BACKINGS.map((p) => h('option', { value: p.id }, p.name)));
    const cur = () => BACKINGS.find((p) => p.id === sel.value);
    const range = h('input', { type: 'range', min: 50, max: 120, value: 70, 'aria-label': 'Tempo fundal', oninput(e) { if (m) m.bpm = +e.target.value; lab.textContent = e.target.value + ' BPM'; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Pornește fundalul');
    function setBpm() { range.value = cur().bpm; lab.textContent = cur().bpm + ' BPM'; }
    function stop() { if (m) { const mm = m; m = null; mm.stop(); } btn.textContent = 'Pornește fundalul'; }
    function toggle() {
      if (m) { stop(); return; }
      const p = cur();
      m = S.metronome({ bpm: +range.value, steps: p.steps.length, stepsPerBeat: p.spb, click: false, onSchedule(st, t) { const n = p.steps[st]; if (n >= 0) pan.play(n, { when: t, gain: 0.5, fixed: true }); } });
      m.start(); btn.textContent = 'Oprește fundalul';
    }
    S.onLeave(stop); setBpm();
    root.append(h('div.card', h('h3', 'Improvizează peste un fundal'), h('p.muted.small', 'Fundalul cântă încet; tu cânți deasupra, pe handpanul de sus. Rămâi pe notele gamei, nu poți greși: totul sună bine împreună.'), h('div.row', sel, btn, range, lab)));
  }

  function chordPlayer(root, pan, chords) {
    const b = bag();
    const row = h('div.row');
    chords.forEach((c) => row.append(h('button.btn', {
      type: 'button', title: c.desc,
      onclick() { c.n.forEach((n, k) => pan.play(n, { when: A.now() + 0.02 + k * 0.09, fixed: true })); pan.light(c.n); c.n.forEach((n, k) => b.after(20 + k * 90, () => pan.flash(n))); b.after(1400, () => pan.light(null)); },
    }, c.name + ' · ' + c.n.map((n) => RO[n]).join('–'))));
    root.append(row);
  }
  const CHORDS = [
    { name: 'Re minor', n: [4, 6, 8], desc: 'Re–Fa–La' },
    { name: 'Sol minor', n: [2, 4, 7], desc: 'Si♭–Re–Sol' },
    { name: 'La minor', n: [1, 3, 5], desc: 'La–Do–Mi' },
    { name: 'Do major', n: [3, 5, 7], desc: 'Do–Mi–Sol' },
    { name: 'Fa major', n: [3, 6, 8], desc: 'Do–Fa–La' },
    { name: 'Si♭ major', n: [2, 4, 6], desc: 'Si♭–Re–Fa' },
  ];

  /* ---------- melodii ORIGINALE (motive de exercițiu) ---------- */
  const SONGS = [
    { id: 'rasarit', name: 'Răsărit', bpm: 80, note: 'Urcare pe tonale, apoi coborâre lină.', seq: [[4, 1], [5, 1], [6, 1], [8, 1], [7, 1], [6, 1], [5, 1], [4, 1], [5, 1], [3, 1], [4, 2]] },
    { id: 'ceata', name: 'Pași în ceață', bpm: 66, note: 'Lentă, cu note lungi; se încheie pe dingul grav.', seq: [[1, 1], [3, 1], [4, 2], [3, 1], [2, 1], [1, 2], [3, 1], [4, 1], [5, 1], [4, 1], [1, 2], [0, 2]] },
    { id: 'ecou', name: 'Ecou între dealuri', bpm: 72, note: 'Întrebare în sus, răspuns mai jos.', seq: [[8, 1], [7, 0.5], [6, 0.5], [5, 2], [4, 1], [5, 0.5], [6, 0.5], [4, 2], [8, 1], [6, 1], [5, 1], [3, 1], [4, 2], [0, 2]] },
    { id: 'ploaie', name: 'Ploaie (Dm – C – B♭ – Am)', bpm: 100, note: 'Arpegii în optimi peste patru acorduri.', seq: [[4, .5], [6, .5], [8, .5], [6, .5], [4, .5], [6, .5], [8, .5], [6, .5], [3, .5], [5, .5], [7, .5], [5, .5], [3, .5], [5, .5], [7, .5], [5, .5], [2, .5], [4, .5], [6, .5], [4, .5], [2, .5], [4, .5], [6, .5], [4, .5], [1, .5], [3, .5], [5, .5], [3, .5], [1, .5], [3, .5], [5, .5], [3, .5], [4, 2]] },
  ];
  const durTxt = (d) => (d === 0.5 ? '½' : String(d));

  function songPlayer(root, songs, o) {
    o = o || {};
    const pan = makePan({}), b = bag();
    let cur = songs[0], pos = -1, miss = 0, learning = false;
    const tab = h('div.handpan-tab'), msg = h('p.handpan-read'), info = h('p.muted.small');
    const lab = h('span.num'), range = h('input', { type: 'range', min: 50, max: 140, value: cur.bpm, 'aria-label': 'Tempo', oninput(e) { lab.textContent = e.target.value + ' BPM'; } });
    const sel = songs.length > 1 ? h('select.input', { 'aria-label': 'Alege melodia', onchange(e) { pick(songs.find((s) => s.id === e.target.value)); } }, ...songs.map((s) => h('option', { value: s.id }, s.name))) : null;
    const cells = [];
    function draw() {
      tab.replaceChildren(); cells.length = 0;
      cur.seq.forEach((e) => { const c = h('div.handpan-tcell', h('b', e[0] === 0 ? 'Ding' : RO[e[0]]), h('small', INTL[e[0]] + ' · ' + durTxt(e[1]))); cells.push(c); tab.append(c); });
      info.textContent = 'Melodie ORIGINALĂ pentru exercițiu. ' + cur.note + ' Durate în timpi: 1 = un timp, ½ = jumătate.';
    }
    function mark() { cells.forEach((c, k) => { c.classList.toggle('handpan-cur', learning && k === pos); c.classList.toggle('handpan-done', learning && k < pos); }); pan.light(learning && pos >= 0 && pos < cur.seq.length ? [cur.seq[pos][0]] : null); }
    function pick(s) { cur = s; range.value = s.bpm; lab.textContent = s.bpm + ' BPM'; stopAll(); draw(); msg.textContent = ''; }
    function stopAll() { b.clear(); learning = false; pos = -1; mark(); }
    function listen() { stopAll(); const d = playSeq(pan, cur.seq, +range.value, b); msg.textContent = 'Ascultă…'; b.after(d * 1000 + 300, () => { msg.textContent = ''; }); }
    function learn() { stopAll(); learning = true; pos = 0; miss = 0; msg.textContent = 'Cântă nota aprinsă.'; mark(); }
    pan.onHit = (i) => {
      if (!learning) return;
      if (i === cur.seq[pos][0]) {
        pan.ok(i); pos++;
        if (pos >= cur.seq.length) {
          learning = false; pos = -1; mark();
          const k = 'handpan.song.' + cur.id, best = S.store.get(k, null);
          if (best == null || miss < best) S.store.set(k, miss);
          msg.textContent = miss === 0 ? 'Fără nicio greșeală. Bravo!' : 'Terminat, cu ' + miss + ' greșeli. Mai încearcă pentru una curată.';
        } else { mark(); }
      } else { miss++; pan.no(i); msg.textContent = 'Nu e aceea; caută nota aprinsă (' + miss + ' greșeli).'; }
    };
    S.onLeave(() => { learning = false; });
    pick(cur);
    root.append(h('div.stage', pan.el, h('div.handpan-ctl', sel, h('button.btn.primary', { type: 'button', onclick: listen }, 'Ascultă'), h('button.btn', { type: 'button', onclick: learn }, 'Învață pe rând'), h('button.btn', { type: 'button', onclick: () => { stopAll(); msg.textContent = ''; } }, 'Oprește'), range, lab), msg), h('div.card', h('h3', 'Notele melodiei'), tab, info));
    return pan;
  }

  /* ---------- tab: Cântă ---------- */
  function playTab(root) {
    css();
    const pan = stagePan(root, {});
    const b = bag();
    const lab = h('label', h('input', { type: 'checkbox', checked: true, onchange(e) { pan.labels(e.target.checked); } }), 'Arată numele notelor');
    pan.el.parentNode.append(h('div.handpan-ctl', lab));
    // looper
    let rec = null, ev = [], len = 0, loop = false, timer = null;
    const stat = h('p.muted.small', 'Looper: înregistrează o frază, apoi ea se repetă și poți cânta peste ea.');
    const rbtn = h('button.btn', { type: 'button', onclick: toggleRec }, 'Înregistrează');
    const cbtn = h('button.btn', { type: 'button', onclick: clearLoop }, 'Șterge bucla');
    function cycle() {
      if (!loop) return;
      const t0 = A.now() + 0.05;
      ev.forEach((e) => { pan.play(e.i, { when: t0 + e.t, mode: e.mode, gain: 0.8, fixed: true }); b.after(e.t * 1000 + 50, () => pan.flash(e.i)); });
      timer = b.after(len * 1000, cycle);
    }
    function toggleRec() {
      if (rec) {
        const dur = A.now() - rec.t0;
        rec = null; rbtn.textContent = 'Înregistrează'; rbtn.removeAttribute('aria-pressed');
        if (!ev.length) { stat.textContent = 'Nu ai cântat nimic. Încearcă din nou.'; return; }
        len = Math.max(dur, ev[ev.length - 1].t + 0.4, 1.5); loop = true; stat.textContent = 'Bucla rulează (' + len.toFixed(1) + ' s). Cântă peste ea.'; cycle();
      } else {
        b.clear(); loop = false; ev = []; rec = { t0: A.now() }; rbtn.textContent = 'Oprește înregistrarea'; rbtn.setAttribute('aria-pressed', 'true'); stat.textContent = 'Înregistrez… cântă o frază scurtă.';
      }
    }
    function clearLoop() { b.clear(); loop = false; ev = []; rec = null; rbtn.textContent = 'Înregistrează'; rbtn.removeAttribute('aria-pressed'); stat.textContent = 'Bucla a fost ștearsă.'; }
    pan.onHit = (i) => { if (rec) ev.push({ t: A.now() - rec.t0, i, mode: pan.mode }); };
    S.onLeave(() => { loop = false; rec = null; });
    // gama
    const scaleBtn = (label, ord) => h('button.btn', { type: 'button', onclick() { b.clear(); const seq = ord.map((i) => [i, 0.5]); playSeq(pan, seq, 120, b); } }, label);
    const up = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    root.append(
      h('div.card', h('h3', 'Looper și gama'), h('div.row', rbtn, cbtn, scaleBtn('Ascultă gama în sus', up), scaleBtn('Ascultă gama în jos', up.slice().reverse())), stat),
      h('div.note', 'Scara folosită aici este un MODEL: Re kurd (Re minor), cu dingul Re3 și tonalele La3, Si♭3, Do4, Re4, Mi4, Fa4, Sol4, La4. Handpanurile reale vin în multe scări și accordaje; ordinea notelor pe cupolă diferă după constructor.')
    );
    const bk = h('div'); root.append(bk); backingPanel(bk, pan);
  }

  /* ---------- tab: Antrenament ---------- */
  function earGame(root) {
    const POOLS = { usor: { label: 'Ușor (4 note)', p: [0, 1, 4, 8] }, mediu: { label: 'Mediu (6 note)', p: [0, 1, 3, 4, 6, 8] }, greu: { label: 'Greu (toate 9)', p: [0, 1, 2, 3, 4, 5, 6, 7, 8] } };
    let lv = S.store.get('handpan.ear.lv', 'usor'); if (!POOLS[lv]) lv = 'usor';
    let n = 0, ok = 0, target = -1; const b = bag();
    const say = h('p.handpan-read', 'Alege nivelul și apasă „Începe”.'), sc = h('div.handpan-score'), ans = h('div.handpan-answers'), lvRow = h('div.row');
    const best = () => S.store.get('handpan.ear.' + lv, 0);
    function drawScore() { sc.replaceChildren(h('span', 'Runda ' + Math.min(n + 1, 10) + '/10'), h('span.good', 'Corecte: ' + ok), h('span', 'Record (' + POOLS[lv].label + '): ' + best() + '/10')); }
    function drawLv() { lvRow.replaceChildren(...Object.keys(POOLS).map((k) => h('button.btn', { type: 'button', 'aria-pressed': String(k === lv), onclick() { lv = k; S.store.set('handpan.ear.lv', k); target = -1; n = 0; ok = 0; drawLv(); drawAns(); drawScore(); say.textContent = 'Nivel schimbat. Apasă „Începe”.'; } }, POOLS[k].label))); }
    function drawAns() { ans.replaceChildren(...POOLS[lv].p.map((i) => h('button.btn', { type: 'button', onclick: () => answer(i) }, full(i)))); }
    function next() { target = rnd(POOLS[lv].p); strike(target); say.textContent = 'Ce notă ai auzit?'; }
    function answer(i) {
      if (target < 0) { say.textContent = 'Apasă întâi „Începe”.'; return; }
      const good = i === target; if (good) ok++; n++;
      say.className = 'handpan-read ' + (good ? 'good' : 'bad');
      say.textContent = good ? 'Corect: ' + full(target) : 'Era ' + full(target) + ' (ai ales ' + full(i) + ')';
      target = -1;
      if (n >= 10) {
        if (ok > best()) S.store.set('handpan.ear.' + lv, ok);
        b.after(900, () => { say.className = 'handpan-read'; say.textContent = 'Final: ' + ok + '/10. Apasă „Începe” pentru o rundă nouă.'; n = 0; ok = 0; drawScore(); });
      } else b.after(1000, () => { say.className = 'handpan-read'; next(); drawScore(); });
      drawScore();
    }
    root.append(h('div.card', h('h3', 'Ghicește nota'), h('p.muted.small', 'Auzi o notă a handpanului; recunoaște-o. Dingul este cel mai grav. Folosește „Ascultă gama” ca referință.'),
      lvRow, h('div.row', h('button.btn.primary', { type: 'button', onclick() { n = 0; ok = 0; drawScore(); next(); } }, 'Începe'), h('button.btn', { type: 'button', onclick() { if (target >= 0) strike(target); } }, 'Ascultă din nou'),
        h('button.btn', { type: 'button', onclick() { b.clear(); const p = POOLS[lv].p, t0 = A.now() + 0.05; p.forEach((i, k) => strike(i, { when: t0 + k * 0.45 })); } }, 'Ascultă gama nivelului')),
      say, ans, sc));
    drawLv(); drawAns(); drawScore();
  }

  function echoGame(root) {
    const pan = makePan({ keys: true }), b = bag();
    let seq = [], pos = 0, turn = false;
    const say = h('p.handpan-read', 'Apasă „Începe”: ascultă secvența și repet-o.'), best = () => S.store.get('handpan.echo', 0);
    const sc = h('div.handpan-score');
    const drawSc = () => sc.replaceChildren(h('span', 'Lungime: ' + seq.length), h('span', 'Record: ' + best()));
    function show() {
      pan.locked = true; turn = false; say.textContent = 'Ascultă…';
      seq.forEach((i, k) => b.after(500 + k * 650, () => { pan.play(i); pan.light([i]); b.after(300, () => pan.light(null)); }));
      b.after(500 + seq.length * 650, () => { pan.locked = false; turn = true; pos = 0; say.textContent = 'Acum tu (' + seq.length + ' note).'; });
    }
    function add() { seq.push(Math.floor(Math.random() * 9)); drawSc(); show(); }
    pan.onHit = (i) => {
      if (!turn) return;
      if (i === seq[pos]) {
        pos++;
        if (pos >= seq.length) { turn = false; if (seq.length > best()) S.store.set('handpan.echo', seq.length); say.textContent = 'Corect!'; drawSc(); b.after(900, add); }
      } else {
        turn = false; pan.no(i);
        say.textContent = 'Greșit. Era ' + full(seq[pos]) + '. Ai ajuns la lungimea ' + (seq.length - 1) + '.';
        drawSc();
      }
    };
    root.append(h('div.card', h('h3', 'Ecou'), h('p.muted.small', 'Memoria muzicală: secvența crește cu o notă la fiecare rundă. Cântă-o exact pe handpan.'),
      h('div.stage', pan.el, say, h('div.row', h('button.btn.primary', { type: 'button', onclick() { b.clear(); seq = []; add(); } }, 'Începe'), h('button.btn', { type: 'button', onclick() { if (seq.length) { b.clear(); show(); } } }, 'Ascultă din nou'))), sc));
    drawSc();
  }

  function pulseGame(root) {
    const pan = makePan({}), b = bag();
    let m = null, beats = [], taps = [], bpm = 80;
    const say = h('p.handpan-read', 'Pornește metronomul și lovește handpanul exact pe pulsație (16 lovituri).'), sc = h('div.handpan-score');
    const lab = h('span.num', '80 BPM'), range = h('input', { type: 'range', min: 50, max: 120, value: 80, 'aria-label': 'Tempo', oninput(e) { bpm = +e.target.value; lab.textContent = bpm + ' BPM'; if (m) m.bpm = bpm; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Pornește');
    const bestV = () => S.store.get('handpan.pulse', null);
    function drawSc() { sc.replaceChildren(h('span', 'Lovituri: ' + taps.length + '/16'), bestV() != null ? h('span', 'Cea mai bună medie: ±' + bestV() + ' ms') : null); }
    function stop() { if (m) { const mm = m; m = null; mm.stop(); } btn.textContent = 'Pornește'; }
    function toggle() {
      if (m) { stop(); return; }
      beats = []; taps = []; drawSc(); say.textContent = 'Ascultă două măsuri, apoi lovește pe pulsație.';
      m = S.metronome({ bpm, steps: 4, onSchedule(st, t) { beats.push(t); if (beats.length > 12) beats.shift(); } }); m.start(); btn.textContent = 'Oprește';
    }
    pan.onHit = () => {
      if (!m) return;
      const now = A.now(); let d = 1e9;
      beats.forEach((t) => { const x = now - t; if (Math.abs(x) < Math.abs(d)) d = x; });
      if (Math.abs(d) > 60 / bpm / 2) return;
      taps.push(d * 1000); drawSc();
      if (taps.length >= 16) {
        stop();
        const avg = taps.reduce((s, x) => s + Math.abs(x), 0) / taps.length, bias = taps.reduce((s, x) => s + x, 0) / taps.length;
        const r = Math.round(avg); if (bestV() == null || r < bestV()) S.store.set('handpan.pulse', r);
        say.textContent = 'Abatere medie ±' + r + ' ms, ' + (Math.abs(bias) < 15 ? 'fără tendință clară' : bias < 0 ? 'ai tendința să lovești puțin devreme' : 'ai tendința să lovești puțin târziu') + '. ' + (r < 40 ? 'Foarte bine.' : r < 80 ? 'Bine.' : 'Mai exersează cu tempo mai lent.') + ' (Valoare aproximativă: depinde de latența dispozitivului.)';
        drawSc();
      }
    };
    S.onLeave(stop);
    root.append(h('div.card', h('h3', 'Ține pulsul'), h('p.muted.small', 'Un handpan sună cel mai frumos când ritmul e egal. Lovește oricare notă, în pulsul metronomului.'),
      h('div.stage', pan.el, h('div.handpan-ctl', btn, range, lab), say), sc));
    drawSc();
  }

  function trainTab(root) { css(); earGame(root); echoGame(root); pulseGame(root); }

  /* ---------- tab: Ritmuri ---------- */
  function rhythmTab(root) { css(); patternPlayer(root, RHYTHMS); }

  /* ---------- tab: Melodii ---------- */
  function songTab(root) {
    css(); songPlayer(root, SONGS);
    root.append(h('div.note', 'Toate melodiile de aici sunt motive ORIGINALE de exercițiu, nu piese existente. Handpanul se cântă mult prin improvizație: după ce le știi, schimbă ordinea notelor și ritmul.'));
  }

  /* ---------- tab: Gama și acorduri ---------- */
  function scaleTab(root) {
    css();
    const pan = stagePan(root, { modes: false, hint: false });
    const ivs = ['fundamentala (ding)', 'cvintă perfectă', 'sextă mică', 'septimă mică', 'octavă', 'a noua mare (secundă mare + octavă)', 'a zecea mică (terță mică + octavă)', 'a unsprezecea (cvartă + octavă)', 'a douăsprezecea (cvintă + octavă)'];
    const rows = NOTES.map((n, i) => h('tr', h('td', i === 0 ? 'Ding' : 'Tonal ' + i), h('td', h('b', full(i))), h('td.num', FREQ[i].toFixed(1) + ' Hz'), h('td', ivs[i] + ' față de Re3'), h('td', h('button.btn', { type: 'button', onclick() { pan.play(i); } }, 'Ascultă'))));
    root.append(
      h('div.card', h('h3', 'Re kurd: harta notelor (model)'), h('div.scroll-x', h('table.handpan-tbl', h('thead', h('tr', h('th', 'Poziție'), h('th', 'Notă'), h('th', 'Frecvență'), h('th', 'Interval'), h('th', ''))), h('tbody', ...rows))),
        h('p.muted.small', 'Tonalele, de la La3 la La4, conțin toate treptele gamei Re minor natural (Re Mi Fa Sol La Si♭ Do), plus La grav. Cuvântul „kurd” numește acest tip de scară minoră; alte scări există și se găsesc la constructori diferiți, cu număr diferit de note.')),
      h('div.card', h('h3', 'Acorduri pe care le poți „construi” din aceste note'), h('p.muted.small', 'Apasă un acord ca să-l auzi arpegiat și ca să vezi notele pe handpan. Încearcă apoi să le cânți tu simultan, în arpegiu.')),
      h('div.card', h('h3', 'Treptele gamei Re minor natural'), h('p', 'Re – Mi – Fa – Sol – La – Si♭ – Do – Re: tonuri și semitonuri în ordinea T, S, T, T, S, T, T. Terța mică (Re–Fa) dă caracterul „trist”, mai întunecat al scării.'))
    );
    const cards = root.querySelectorAll('.card'); chordPlayer(cards[1], pan, CHORDS);
  }

  /* ---------- lecții ---------- */
  const lessons = [
    {
      id: 'cunoaste', title: 'Cunoaște handpanul', level: 1, minutes: 5,
      html: '<p>Handpanul este un instrument de percuție melodică, de oțel, în formă de două cupole lipite. A apărut în Elveția în jurul anului 2000 (Hang, creat de PANArt); „handpan” este numele generic de azi pentru instrumentele de acest tip, înrudite cu steelpanul din Trinidad.</p><p>Pe fața de sus ai <b>dingul</b>, nota fundamentală, în centru, și 7–8 <b>tonale</b> (câmpuri de note) în jurul lui. Fiecare câmp este acordat pe o notă și sună plin și lung, cu un ecou metalic liniștit. Aici folosim un <b>model</b>: Re kurd (Re minor), 9 note (ding + 8 tonale).</p><p>Încearcă: atinge dingul, apoi tonalele. Observă cât de mult „sună” fiecare notă după lovitură.</p>',
      demo(el) { stagePan(el, { modes: false }); },
    },
    {
      id: 'lovitura', title: 'Lovitura cu degetele', level: 1, minutes: 6,
      html: '<p>Se cântă cu pulpa degetelor (adesea mijlociu și inelar, uneori și arătătorul), cu încheietura relaxată: laști degetul să cadă pe câmp și să sară imediat, ca de la o suprafață fierbinte. Nu apăsa și nu „ține” degetul pe metal, altfel nota se stinge.</p><p>Instrumentul stă de obicei pe coapse, cu dingul în sus, stabil. Locul loviturii pe câmp schimbă timbrul: experimentează lent și, dacă poți, confirmă cu un profesor poziția cea mai bună pentru instrumentul tău.</p><p>În demo compară cele trei feluri de a lovi: deget plin, deget ușor (mai moale și mai scurt), palmă (efect mat). Începem cu degetul plin.</p>',
      demo(el) { stagePan(el, { hint: false }); },
    },
    {
      id: 'ding', title: 'Dingul și pulsul', level: 1, minutes: 6,
      html: '<p>Dingul este nota-casă: sună cel mai grav și funcționează ca „bătaia” ritmului. Multe improvizații pornesc și se termină pe ding.</p><p>Exercițiu: pornește metronomul la 60 BPM și lovește dingul pe fiecare timp, numărând „1 2 3 4”. Lasă notele să sune; nu te grăbi. Apoi lovește dingul doar pe „1”.</p>',
      demo(el) { const pan = stagePan(el, { modes: false }); el.append(S.ui.metronome({ bpm: 60, beats: 4 })); pan.light([0]); },
    },
    {
      id: 'gama', title: 'Gama Re kurd, notă cu notă', level: 1, minutes: 7,
      html: '<p>Cele 9 note, în ordine ascendentă: Re (D3, ding), La (A3), Si♭ (B♭3), Do (C4), Re (D4), Mi (E4), Fa (F4), Sol (G4), La (A4). Pe handpanul de mai jos dispunerea este schematică (în sensul acelor de ceasornic de la stânga-sus). Pe instrumente reale ordinea fizică depinde de constructor, deci învață mai ales <b>sunetul</b> notelor.</p><p>Cântă gama în sus și în jos, lent și egal. Ascultă ce sună „acasă” (Re) și ce sună „în căutare” (Mi, Sol).</p>',
      demo(el) {
        const pan = stagePan(el, { modes: false, hint: false }), b = bag();
        const up = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        el.append(h('div.row', h('button.btn.primary', { type: 'button', onclick() { b.clear(); playSeq(pan, up.map((i) => [i, 1]), 90, b); } }, 'Ascultă în sus'), h('button.btn', { type: 'button', onclick() { b.clear(); playSeq(pan, up.slice().reverse().map((i) => [i, 1]), 90, b); } }, 'Ascultă în jos')));
      },
    },
    {
      id: 'alternare', title: 'Alternarea mâinilor', level: 1, minutes: 7,
      html: '<p>Cheia unui ritm curgător este alternarea: dreapta (D), stânga (S), dreapta… Fiecare mână lovește aproape de nota pe care o ajunge ușor, ca să nu încrucișezi brațele. Mâna dominantă o să preia, de obicei, nota mai importantă.</p><p>Începe cu un pas lent: note egale, alternând mâinile. Sub fiecare notă vezi litera mâinii sugerate.</p>',
      demo(el) { patternPlayer(el, RHYTHMS.slice(0, 1)); },
    },
    {
      id: 'ritmuri', title: 'Primele ritmuri: ding și tonale', level: 2, minutes: 9,
      html: '<p>Combinând dingul cu două-trei tonale obții ritmuri care „merg singure”. Dingul marchează începutul măsurii; tonalele umplu spațiul. Ascultă și cântă împreună cu fiecare model, apoi schimbă-le notele.</p><ul><li><b>4/4</b>: patru timpi egali.</li><li><b>6/8</b>: două pulsații a câte trei optimi, legănat.</li><li><b>3/4</b>: trei timpi, ca într-un vals.</li></ul>',
      demo(el) { patternPlayer(el, RHYTHMS.slice(1, 5)); },
    },
    {
      id: 'dinamica', title: 'Dinamică și sunet frumos', level: 2, minutes: 8,
      html: '<p>La handpan, <b>cât de tare lovești</b> schimbă și culoarea: o lovitură mai puternică scoate mai multe armonice (mai strălucitor), una ușoară sună rotund și mat. Nu lovi forțat; sunetul bun nu vine din putere.</p><p>Exercițiu: cântă aceeași notă de 5 ori, de la foarte încet la tare, apoi înapoi. Mută și mâna între degetul plin și cel ușor.</p>',
      demo(el) {
        const pan = stagePan(el, { hint: false }), b = bag();
        el.append(h('div.row', h('button.btn.primary', { type: 'button', onclick() { b.clear(); const p = pan.force; [1, 2, 3, 4, 5, 4, 3, 2, 1].forEach((f, k) => b.after(k * 520, () => { pan.force = f; pan.play(4); })); b.after(9 * 520, () => { pan.force = p; }); } }, 'Ascultă un crescendo și descrescendo pe Re')));
      },
    },
    {
      id: 'acorduri', title: 'Armonie: acorduri din notele handpanului', level: 2, minutes: 8,
      html: '<p>Notele tonale se pot combina în acorduri. Din modelul nostru Re kurd ies, de exemplu: Re minor (Re–Fa–La), Sol minor (Si♭–Re–Sol), La minor (La–Do–Mi), Do major (Do–Mi–Sol), Fa major (Do–Fa–La), Si♭ major (Si♭–Re–Fa). Câteva din ele sună cu dingul Re ca fundal.</p><p>Apasă un acord ca să-l auzi, apoi cântă notele pe rând (arpegiu), cu un ritm ales de tine.</p>',
      demo(el) { const pan = stagePan(el, { modes: false, hint: false }); chordPlayer(el, pan, CHORDS); },
    },
    {
      id: 'motive', title: 'Motive și dialog întrebare–răspuns', level: 2, minutes: 10,
      html: '<p>O improvizație bună are <b>motive</b>: idei scurte de 3–5 note, pe care le repeți, le transformi (alt ritm, altă notă de start) și le încheii. Gândește-te ca la o conversație: o întrebare (urcă, rămâne „deschisă”) și un răspuns (coboară spre Re).</p><p>Apasă „Întrebare nouă”: se generează un motiv aleatoriu. Apoi cântă tu un răspuns pe handpan; încheie-l pe un Re.</p>',
      demo(el) {
        const pan = stagePan(el, { modes: false, hint: false }), b = bag();
        let q = [];
        const gen = () => { let p = rnd([4, 5, 6, 7, 8]); const o = [p]; for (let k = 0; k < 3; k++) { p = Math.max(1, Math.min(8, p + rnd([-2, -1, 1, 2]))); o.push(p); } return o; };
        const say = h('p.handpan-read');
        el.append(h('div.row', h('button.btn.primary', { type: 'button', onclick() { b.clear(); q = gen(); playSeq(pan, q.map((i) => [i, 1]), 90, b); say.textContent = 'Întrebarea are ' + q.length + ' note. Răspunde pe handpan.'; } }, 'Întrebare nouă'),
          h('button.btn', { type: 'button', onclick() { if (q.length) { b.clear(); playSeq(pan, q.map((i) => [i, 1]), 90, b); } } }, 'Repetă întrebarea'),
          h('button.btn', { type: 'button', onclick() { if (!q.length) return; b.clear(); const a = q.slice().reverse().slice(0, 3).concat([4]); playSeq(pan, a.map((i, k) => [i, k === 3 ? 2 : 1]), 90, b); say.textContent = 'Un răspuns posibil: motivul în oglindă, încheiat pe Re.'; } }, 'Ascultă un răspuns posibil')), say);
      },
    },
    {
      id: 'improvizatie', title: 'Improvizația pas cu pas', level: 3, minutes: 12,
      html: '<p>Reguli simple pentru prima improvizație pe Re kurd:</p><ol><li>Pornește un fundal (ding sau ostinato) și respiră.</li><li>Alege 3 note vecine și joacă-te doar cu ele, 1–2 minute.</li><li>Adaugă o a patra notă; folosește pauze (liniștea e muzică).</li><li>Încheie pe Re (ding sau Re4).</li></ol><p>Toate notele gamei sună bine împreună, deci nu poți „greși”: ascultă ce funcționează și repet-o.</p>',
      demo(el) { const pan = stagePan(el, { hint: false }); backingPanel(el, pan); },
    },
    {
      id: 'forma', title: 'Formă și prima ta piesă', level: 3, minutes: 12,
      html: '<p>Ca o piesă să sune „terminată”, dă-i o <b>formă</b>: A – A – B – A. Prezintă motivul (A), repetă-l, introdu un contrast (B, mai sus sau mai jos, alt ritm), revino la A și închide pe ding.</p><p>Mai jos ai un motiv original. Învață-l pe rând (notele se aprind), apoi folosește-l ca A, iar B inventează-l tu. Mândria începe când piesa e a ta.</p>',
      demo(el) { songPlayer(el, SONGS.slice(0, 1)); },
    },
  ];

  S.register({
    id: 'handpan', name: 'Handpan', family: 'Percuție',
    tagline: 'Note limpezi ca apa, cântate cu degetele: dingul în centru și tonalele în jur.',
    intro: 'Handpanul se cântă cu degetele, aproape fără reguli: o scară frumoasă, un ritm simplu și multă improvizație. Aici înveți pe un model Re kurd (Re minor), pas cu pas.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'ritmuri', label: 'Ritmuri', render: rhythmTab },
      { id: 'melodii', label: 'Melodii', render: songTab },
      { id: 'gama', label: 'Gama și acorduri', render: scaleTab },
    ],
  });
})();
