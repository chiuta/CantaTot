/* SPDX-License-Identifier: Apache-2.0 */
/* Kora vest-africană (21 de coarde) — modul pentru „Școala de instrumente”.
   Acordaj heptatonic SIMPLIFICAT (Do major diatonic, Do3–Si5), așezare simplificată: coarde alternate stânga/dreapta. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date: cele 21 de coarde ---------- */
  const NAMES = [];
  for (let o = 3; o <= 5; o++) ['C', 'D', 'E', 'F', 'G', 'A', 'B'].forEach((n) => NAMES.push(n + o));
  const N = NAMES.length;                                   // 21
  const MID = NAMES.map((n) => M.midi(n));
  const ix = (n) => NAMES.indexOf(n);
  const ro = (i) => M.ro(MID[i]);
  const full = (i) => ro(i) + ' (' + NAMES[i] + ')';
  const isLeft = (i) => i % 2 === 0;                          // stânga: 0,2,..,20 (11 coarde); dreapta: 1,3,..,19 (10)
  const isThumb = (i) => i < 10;                              // simplificare: jumătatea joasă = degete mari
  const handName = (i) => (isLeft(i) ? 'stânga' : 'dreapta');
  const fingerName = (i) => (isThumb(i) ? 'degetul mare' : 'arătătorul');
  const LKEYS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'];
  const RKEYS = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'];
  const KEYLAB = { Semicolon: ';', Quote: '\'' };
  const keyLabel = (c) => KEYLAB[c] || c.replace('Key', '');
  const CODE2I = {}; LKEYS.forEach((c, k) => (CODE2I[c] = 2 * k)); RKEYS.forEach((c, k) => (CODE2I[c] = 2 * k + 1));
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  /* ---------- CSS ---------- */
  if (!document.getElementById('kora-style')) {
    const st = document.createElement('style'); st.id = 'kora-style';
    st.textContent = `
.kora-wrap{display:flex;flex-direction:column;gap:10px;min-width:0}
.kora-rowlab{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.8rem;color:#9db0aa;margin-bottom:4px}
.kora-rowlab b{color:var(--stage-ink);font-weight:600}
.kora-row{display:flex;gap:4px;padding:2px 2px 8px;width:max-content;min-width:100%}
.kora-s{position:relative;flex:1 0 46px;min-width:46px;height:104px;border:1px solid var(--stage-line);border-radius:10px;background:rgba(255,255,255,.03);color:var(--stage-ink);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px;padding:4px 2px 6px;font:inherit;cursor:pointer;touch-action:pan-x;overflow:hidden;user-select:none;-webkit-user-select:none}
.kora-s::before{content:"";position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:#d9e2dd;opacity:.5}
.kora-s.t::before{background:#e0a443;width:3px;margin-left:-1.5px;opacity:.75}
.kora-s>*{position:relative;pointer-events:none;background:var(--stage);border-radius:4px;padding:0 3px;line-height:1.2}
.kora-s b{font-size:.78rem;color:#9db0aa;font-weight:600}
.kora-s span{font-size:.95rem;font-weight:700}
.kora-s small{font-size:.7rem;color:#9db0aa}
.kora-s em{font-style:normal;font-size:.68rem;color:#e0a443;font-weight:700}
.kora-s i{font-style:normal;font-size:.62rem;color:#9db0aa;border:1px solid var(--stage-line);border-radius:3px;padding:0 3px}
.kora-s:hover{border-color:#e0a443}
.kora-s:focus-visible{outline:2px solid #e0a443;outline-offset:1px}
.kora-s.hit{animation:korahit .45s ease-out}
.kora-s.hit::before{background:#fff;opacity:1}
.kora-s.next{border-color:#e0a443;background:rgba(224,164,67,.22);box-shadow:0 0 0 2px #e0a443 inset}
.kora-s.ok{border-color:#5fc391}.kora-s.no{border-color:#ef7d70}
@keyframes korahit{0%{background:rgba(224,164,67,.55);transform:translateY(2px)}100%{background:rgba(255,255,255,.03);transform:none}}
.kora-small .kora-s{height:84px}
.kora-small .kora-s i{display:none}
@media (max-width:700px){.kora-s i{display:none}}
.kora-legend{font-size:.78rem;color:#9db0aa}
.kora-cells{display:grid;gap:4px;margin:6px 0;grid-template-columns:repeat(var(--n,8),minmax(0,1fr))}
.kora-cell{border:1px solid var(--line);border-radius:6px;padding:3px 1px;text-align:center;font-size:.72rem;line-height:1.25;min-height:2.6em;color:var(--ink);background:var(--surface);min-width:0;overflow:hidden}
.kora-cell.on{background:var(--brass);color:#14201e;border-color:var(--brass)}
.kora-cell small{display:block;color:var(--muted)}.kora-cell.on small{color:#14201e}
.kora-tbl{border-collapse:collapse;width:100%;min-width:480px;font-size:.88rem}
.kora-tbl th,.kora-tbl td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left}
.kora-tbl button{min-width:40px;min-height:34px}
.kora-score{display:flex;gap:14px;flex-wrap:wrap;align-items:center}
.kora-ans{display:flex;flex-wrap:wrap;gap:8px}
.kora-ans .btn{min-width:56px;min-height:44px}
.kora-big{font-family:var(--font-display);font-size:1.35rem}
.kora-mode{display:flex;gap:8px;flex-wrap:wrap}
.kora-note{border-left:3px solid var(--brass);padding:6px 12px;background:var(--brass-soft);border-radius:0 8px 8px 0;font-size:.92rem}
`;
    document.head.append(st);
  }

  /* ---------- temporizatoare curățate la plecare ---------- */
  const timers = new Set();
  function clearTimers() { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers.clear(); }
  function later(fn, ms) { S.onLeave(clearTimers); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }

  /* ---------- sunet: coardă de kora ---------- */
  function sound(i, when, gain) {
    const f = M.freq(MID[i]), g = gain == null ? 1 : gain;
    // coardă ciupită + puțină rezonanță de calabasă (mai ales pe coardele joase)
    A.pluck(f, { when: when || 0, dur: 2.8, gain: 0.5 * g, bright: i < 10 ? 0.45 : 0.62 });
    A.tone(f, { when: when || 0, dur: 0.18, gain: 0.05 * g * (i < 10 ? 1 : 0.6), attack: 0.004, release: 0.2, type: 'sine' });
  }

  /* ---------- redare de secvențe cu anticipare ---------- */
  // events: [{t (bătăi), i (coardă), g?}] ; w = widget (pentru clipire)
  function runSeq(events, bpm, w, onEnd) {
    const c = A.ctx(), spb = 60 / bpm, t0 = c.currentTime + 0.12;
    const ev = events.slice().sort((a, b) => a.t - b.t);
    const vis = new Set(); let k = 0, dead = false, id = 0;
    const last = ev.length ? ev[ev.length - 1].t * spb + 1.2 : 0;
    const stop = () => { if (dead) return; dead = true; clearInterval(id); vis.forEach(clearTimeout); vis.clear(); };
    id = setInterval(() => {
      if (dead) return;
      const now = c.currentTime;
      while (k < ev.length && t0 + ev[k].t * spb < now + 0.15) {
        const e = ev[k++], at = t0 + e.t * spb;
        sound(e.i, at, e.g);
        if (w) { const v = setTimeout(() => { vis.delete(v); w.flash(e.i); }, Math.max(0, (at - now) * 1000)); vis.add(v); }
      }
      if (k >= ev.length && now > t0 + last) { stop(); if (onEnd) onEnd(); }
    }, 25);
    S.onLeave(stop);
    return { stop };
  }
  // piesă: [[nota|null, bătăi], ...] -> evenimente
  function songEvents(seq, bass) {
    const ev = []; let t = 0;
    seq.forEach(([n, d]) => { if (n) ev.push({ t, i: ix(n) }); t += d; });
    if (bass) for (let b = 0; b < Math.ceil(t / 4); b++) { ev.push({ t: b * 4, i: 0, g: 0.9 }); if (b * 4 + 2 < t) ev.push({ t: b * 4 + 2, i: 4, g: 0.7 }); }
    return { ev, beats: t };
  }

  /* ---------- instrumentul virtual ---------- */
  function build(parent, o = {}) {
    const w = { btns: [], onPluck: o.onPluck || null, enabled: true };
    const mk = (i) => {
      const b = h('button.kora-s' + (isThumb(i) ? '.t' : '.a'), { type: 'button', 'data-i': i, 'aria-label': 'Coarda ' + (i + 1) + ', ' + full(i) + ', mâna ' + handName(i) },
        h('b', i + 1), h('span', ro(i)), h('small', NAMES[i]), h('em', isThumb(i) ? 'T' : 'A'),
        h('i', keyLabel(isLeft(i) ? LKEYS[i / 2] : RKEYS[(i - 1) / 2])));
      w.btns[i] = b; return b;
    };
    const rowBox = (left) => {
      const ids = []; for (let i = left ? 0 : 1; i < N; i += 2) ids.push(i);
      return h('div', h('div.kora-rowlab', h('b', left ? 'Rândul stâng · mâna stângă · 11 coarde' : 'Rândul drept · mâna dreaptă · 10 coarde'), h('span', 'de la joase la înalte →')),
        h('div.scroll-x', h('div.kora-row', ids.map(mk))));
    };
    const el = h('div.kora-wrap' + (o.small ? '.kora-small' : ''), rowBox(true), rowBox(false),
      h('div.kora-legend', 'T = degetul mare (bas) · A = arătătorul (melodie) · așezare simplificată. Tastatură: rândul A S D F G H J K L ; \' pentru stânga, Q W E R T Y U I O P pentru dreapta.'));
    parent.append(el); w.el = el;
    w.flash = (i) => { const b = w.btns[i]; if (!b) return; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); };
    w.press = (i) => { if (!w.enabled) return; sound(i); w.flash(i); if (w.onPluck) w.onPluck(i); };
    w.mark = (i, cls) => { w.btns.forEach((b) => b.classList.remove('next', 'ok', 'no')); if (i != null && w.btns[i]) w.btns[i].classList.add(cls || 'next'); };
    w.clearMarks = () => w.mark(null);
    // pointer: mouse = imediat (+ glissando), atingere = la ridicare (ca să poți derula rândul)
    let down = false, lastI = -1, sx = 0, sy = 0, sI = -1;
    const at = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest('.kora-s'); return b && el.contains(b) ? +b.dataset.i : -1; };
    el.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.kora-s'); if (!b) return;
      const i = +b.dataset.i; sx = e.clientX; sy = e.clientY; sI = i;
      if (e.pointerType === 'mouse') { down = true; lastI = i; w.press(i); }
    });
    el.addEventListener('pointermove', (e) => {
      if (!down || e.pointerType !== 'mouse') return;
      const i = at(e); if (i >= 0 && i !== lastI) { lastI = i; w.press(i); }
    });
    el.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'mouse' && sI >= 0 && Math.abs(e.clientX - sx) < 10 && Math.abs(e.clientY - sy) < 10) w.press(sI);
      down = false; lastI = -1; sI = -1;
    });
    el.addEventListener('pointerleave', () => { down = false; lastI = -1; });
    el.addEventListener('pointercancel', () => { down = false; lastI = -1; sI = -1; });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });
    el.addEventListener('click', (e) => { // activare din tastatură (Enter/Space dau click cu detail 0)
      if (e.detail === 0) { const b = e.target.closest('.kora-s'); if (b) w.press(+b.dataset.i); }
    });
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target; if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName)) return;
      if (!document.body.contains(el)) return;
      const i = CODE2I[e.code]; if (i != null) { e.preventDefault(); w.press(i); }
    };
    if (o.keys !== false) { window.addEventListener('keydown', onKey); S.onLeave(() => window.removeEventListener('keydown', onKey)); }
    return w;
  }
  function stage(parent, o) { const st = h('div.stage'); parent.append(st); const w = build(st, o); w.stage = st; return w; }

  /* ---------- „urmează-mă”: ghid pas cu pas ---------- */
  function follow(box, names, o = {}) {
    const seq = names.map(ix);
    const info = h('p.kora-big', ''), sub = h('p.muted.small', '');
    const w = stage(box, { small: o.small });
    let pos = 0, miss = 0;
    const show = () => {
      if (pos >= seq.length) {
        w.clearMarks(); info.textContent = 'Gata! ' + (miss === 0 ? 'Fără nicio greșeală.' : miss + (miss === 1 ? ' greșeală' : ' greșeli') + '.');
        sub.textContent = 'Apasă „De la început” ca să mai încerci o dată.'; return;
      }
      w.mark(seq[pos]);
      info.textContent = 'Apasă coarda ' + (seq[pos] + 1) + ': ' + full(seq[pos]);
      sub.textContent = 'Mâna ' + handName(seq[pos]) + ', ' + fingerName(seq[pos]) + ' · pasul ' + (pos + 1) + ' din ' + seq.length;
    };
    w.onPluck = (i) => {
      if (pos >= seq.length) return;
      if (i === seq[pos]) { pos++; show(); } else { miss++; sub.textContent = 'Aceea a fost ' + full(i) + '. Caută ' + full(seq[pos]) + ' (coarda ' + (seq[pos] + 1) + ').'; }
    };
    const reset = h('button.btn', { type: 'button', onclick: () => { pos = 0; miss = 0; show(); } }, 'De la început');
    box.append(h('div.card', info, sub, h('div.row', reset)));
    show();
    return w;
  }

  /* ---------- tipare de ostinato (motive ORIGINALE, cu degete mari + arătător) ---------- */
  // bass = degetele mari (strune 0–9), mel = arătătorul (10–20); cifră = indice coardă (0 = Do3)
  const PAT = [
    { id: 'baza', name: 'Do–Sol în opturi', steps: 8, spb: 2, note: 'Un bas care se învârte pe Do și Sol, cu o melodie rară deasupra.',
      bass: ['C3', 'G3', 'C4', 'G3', 'C3', 'G3', 'C4', 'G3'], mel: ['C5', null, null, 'B4', null, 'A4', null, null] },
    { id: 'doua', name: 'Do – La minor', steps: 16, spb: 2, note: 'Două măsuri: acord de Do, apoi de La minor (Do–Mi–La în bas).',
      bass: ['C3', 'G3', 'C4', 'G3', 'C3', 'G3', 'C4', 'G3', 'A3', 'C4', 'E4', 'C4', 'A3', 'C4', 'E4', 'C4'],
      mel: ['C5', null, 'E5', null, 'G5', null, 'E5', null, 'E5', null, 'C5', null, 'A4', null, 'C5', null] },
    { id: 'trei', name: 'Ritm în trei (12 pulsuri)', steps: 12, spb: 3, note: 'Pulsuri grupate câte trei, ca într-un 12/8 legănat. Bas pe Do apoi pe Fa.',
      bass: ['C3', 'C4', 'G3', 'C3', 'C4', 'G3', 'F3', 'F4', 'C4', 'F3', 'F4', 'C4'], mel: ['C5', null, null, 'E5', null, null, 'F5', null, null, 'E5', null, null] },
  ];
  const patEvents = (p, bassOn, melOn) => {
    const ev = [];
    for (let k = 0; k < p.steps; k++) {
      if (bassOn && p.bass[k]) ev.push({ k, i: ix(p.bass[k]) });
      if (melOn && p.mel[k]) ev.push({ k, i: ix(p.mel[k]) });
    }
    return ev;
  };

  // widget generic de ostinato: afișează pașii, rulează cu metronomul
  function ostinato(box, pat0, o = {}) {
    let pat = PAT.find((p) => p.id === pat0) || PAT[0], bassOn = true, melOn = o.mel !== false;
    const w = stage(box, { small: o.small });
    const cells = h('div.kora-cells'), cellsM = h('div.kora-cells');
    const desc = h('p.muted.small', '');
    let cellEls = [], cellMs = [], m = null;
    const draw = () => {
      cells.replaceChildren(); cellsM.replaceChildren(); cellEls = []; cellMs = [];
      cells.style.setProperty('--n', pat.steps); cellsM.style.setProperty('--n', pat.steps);
      for (let k = 0; k < pat.steps; k++) {
        const b = pat.bass[k], me = pat.mel[k];
        cellEls.push(h('div.kora-cell', h('b', b ? M.ro(b) : '·'), h('small', b ? b : '')));
        cellMs.push(h('div.kora-cell', h('b', me ? M.ro(me) : '·'), h('small', me ? me : '')));
      }
      cells.append(...cellEls); cellsM.append(...cellMs);
      desc.textContent = pat.note + ' ' + pat.steps + ' pulsuri, câte ' + pat.spb + ' pe bătaie.';
    };
    const mkMetro = () => {
      if (m) m.stop();
      m = S.metronome({
        bpm: bpm.value ? +bpm.value : 70, steps: pat.steps, stepsPerBeat: pat.spb, click: metroOn.checked,
        onSchedule(step, t) {
          if (bassOn && pat.bass[step]) sound(ix(pat.bass[step]), t, 0.9);
          if (melOn && pat.mel[step]) sound(ix(pat.mel[step]), t, 1);
        },
        onStep(step) {
          cellEls.forEach((c, k) => c.classList.toggle('on', k === step)); cellMs.forEach((c, k) => c.classList.toggle('on', k === step));
          if (bassOn && pat.bass[step]) w.flash(ix(pat.bass[step]));
          if (melOn && pat.mel[step]) w.flash(ix(pat.mel[step]));
        },
        onStop() { cellEls.concat(cellMs).forEach((c) => c.classList.remove('on')); go.textContent = 'Pornește'; go.setAttribute('aria-pressed', 'false'); },
      });
    };
    const bpm = h('input', { type: 'range', min: 40, max: 120, value: o.bpm || 66, 'aria-label': 'Tempo', oninput: () => { lab.textContent = bpm.value + ' BPM'; if (m) m.bpm = +bpm.value; } });
    const lab = h('span.num', bpm.value + ' BPM');
    const metroOn = h('input', { type: 'checkbox', onchange: () => { if (m) m.click = metroOn.checked; } });
    const go = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (!m) mkMetro(); m.bpm = +bpm.value; m.click = metroOn.checked; if (m.toggle()) { go.textContent = 'Oprește'; go.setAttribute('aria-pressed', 'true'); } } }, 'Pornește');
    const tBass = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { bassOn = !bassOn; tBass.setAttribute('aria-pressed', bassOn); tBass.classList.toggle('on', bassOn); } }, 'Bas (degete mari)');
    const tMel = h('button.btn', { type: 'button', 'aria-pressed': String(melOn), onclick: () => { melOn = !melOn; tMel.setAttribute('aria-pressed', melOn); tMel.classList.toggle('on', melOn); } }, 'Melodie (arătător)');
    tBass.classList.add('on'); tMel.classList.toggle('on', melOn);
    const sel = h('div.kora-mode');
    const pick = (p) => { pat = p; if (m) { m.stop(); m = null; } [...sel.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === p.id))); draw(); };
    if (!o.fixed) PAT.forEach((p) => sel.append(h('button.btn', { type: 'button', 'data-id': p.id, 'aria-pressed': String(p.id === pat.id), onclick: () => pick(p) }, p.name)));
    S.onLeave(() => { if (m) m.stop(); });
    box.append(h('div.card', sel, desc,
      h('p.small.muted', 'Bas (degete mari):'), cells, h('p.small.muted', 'Melodie (arătător):'), cellsM,
      h('div.row', go, tBass, tMel, h('label.row.small', { style: { gap: '6px' } }, metroOn, 'Clic metronom'), bpm, lab)));
    draw();
    return w;
  }

  /* ---------- piese ---------- */
  const SONGS = [
    { id: 'frere', name: 'Frère Jacques (cântec tradițional francez, domeniu public)', bpm: 96, bass: true,
      seq: [['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 1],
        ['E5', 1], ['F5', 1], ['G5', 2], ['E5', 1], ['F5', 1], ['G5', 2],
        ['G5', .5], ['A5', .5], ['G5', .5], ['F5', .5], ['E5', 1], ['C5', 1], ['G5', .5], ['A5', .5], ['G5', .5], ['F5', .5], ['E5', 1], ['C5', 1],
        ['C5', 1], ['G4', 1], ['C5', 2], ['C5', 1], ['G4', 1], ['C5', 2]],
      note: 'Linia melodică stă pe arătătoare. Baza Do–Sol din degetele mari e un acompaniament simplu pe care l-am adăugat noi.' },
    { id: 'oda', name: 'Oda bucuriei (Beethoven, domeniu public) — tema', bpm: 88, bass: true,
      seq: [['E5', 1], ['E5', 1], ['F5', 1], ['G5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['E5', 1.5], ['D5', .5], ['D5', 2],
        ['E5', 1], ['E5', 1], ['F5', 1], ['G5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['D5', 1.5], ['C5', .5], ['C5', 2]],
      note: 'Tema în Do major. Baza Do–Sol din degetele mari este un acompaniament simplificat, adăugat de noi.' },
    { id: 'orig', name: 'Motiv original: „Pași pe nisip”', bpm: 80, bass: true,
      seq: [['E5', 1], ['G5', 1], ['A5', 2], ['G5', 1], ['E5', 1], ['D5', 2], ['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 2], ['D5', 2], ['C5', 4]],
      note: 'Motiv scris pentru această școală (nu este o piesă tradițională). Folosește doar coarde de pe jumătatea de sus.' },
  ];

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrument', title: 'Ce este kora', level: 1, minutes: 5,
      html: '<p>Kora este o lăută-harpă din Africa de Vest, cântată în tradiția jelilor (griots) din zona mandingă. Are o <b>calabasă</b> mare (jumătate de dovleac uscat) acoperită cu piele, un gât lung și <b>21 de coarde</b> care trec peste un cavalet crestat. Coardele se desfac în <b>două rânduri</b> față în față: 11 pe partea mâinii stângi, 10 pe partea mâinii drepte.</p>' +
        '<p>Se cântă așezat, cu instrumentul în fața ta. Cele două mânere laterale se țin cu degetele mijlociu, inelar și mic. Coardele sunt ciupite doar cu <b>degetele mari</b> și cu <b>arătătoarele</b>, de ambele mâini: patru degete pentru 21 de coarde.</p>' +
        '<p class="kora-note">Instrumentul virtual de mai jos folosește un acordaj și o așezare <b>simplificate</b> (Do major, de la Do3 la Si5), ca să poți învăța ușor. O kora reală se acordă în alte moduri tradiționale, iar profesorul tău ți le va arăta. Apasă coardele și ascultă.</p>',
      demo(el) { stage(el); } },
    { id: 'randuri', title: 'Cele două rânduri și cele două mâini', level: 1, minutes: 6,
      html: '<p>Coardele sunt numerotate de la 1 la 21, de la cea mai joasă la cea mai înaltă. În modelul nostru simplificat ele alternează: <b>coarda 1 (Do3) la stânga, coarda 2 (Re3) la dreapta, coarda 3 la stânga</b> și tot așa. Rezultatul: stânga are coardele cu număr impar (1, 3, 5 … 21), dreapta pe cele cu număr par (2, 4 … 20).</p>' +
        '<p>Avantajul: o gamă care urcă treaptă cu treaptă se cântă alternând mâinile stânga–dreapta–stânga–dreapta, ceea ce e comod pentru degete.</p>',
      demo(el) {
        const w = stage(el, { small: true }), row = h('div.row');
        const one = (left) => h('button.btn', { type: 'button', onclick: () => {
          const ev = []; let t = 0; for (let i = left ? 0 : 1; i < N; i += 2) { ev.push({ t, i }); t += 0.5; } runSeq(ev, 120, w);
        } }, left ? 'Ascultă rândul stâng' : 'Ascultă rândul drept');
        const both = h('button.btn.primary', { type: 'button', onclick: () => runSeq(Array.from({ length: N }, (_, i) => ({ t: i * 0.5, i })), 120, w) }, 'Alternat: stânga, dreapta, stânga…');
        row.append(one(true), one(false), both); el.append(h('div.card', row, h('p.muted.small', 'Observă că rândul stâng sare din două în două trepte (Do, Mi, Sol, Si…).')));
      } },
    { id: 'gama', title: 'Gama pe 21 de coarde', level: 1, minutes: 7,
      html: '<p>Cele 21 de coarde formează o gamă de trei octave: <b>Do Re Mi Fa Sol La Si</b>, de trei ori. Sunt doar șapte note diferite, repetate: de aceea se spune că acordajul este <b>heptatonic</b> (hepta = șapte). Aici folosim gama Do major, fără bemoli sau diezi.</p>' +
        '<p>Exercițiul: urcă și coboară gama cu un deget la fiecare coardă, alternând mâinile. Nu te grăbi: contează să ciupești curat, fără să atingi coarda vecină.</p>',
      demo(el) {
        const w = stage(el, { small: true }); const bp = h('input', { type: 'range', min: 60, max: 200, value: 110, 'aria-label': 'Tempo' });
        const lab = h('span.num', '110 BPM'); bp.oninput = () => { lab.textContent = bp.value + ' BPM'; };
        const up = []; for (let i = 0; i < N; i++) up.push(i); const both = up.concat(up.slice(0, -1).reverse());
        let cur = null;
        const b = h('button.btn.primary', { type: 'button', onclick: () => { if (cur) cur.stop(); cur = runSeq(both.map((i, k) => ({ t: k, i })), +bp.value, w); } }, 'Ascultă gama (sus și jos)');
        el.append(h('div.card', h('div.row', b, bp, lab), h('p.muted.small', 'Cântă și tu, în același tempo: începe de la coarda 1 (Do3).')));
      } },
    { id: 'mari', title: 'Degetele mari: basul', level: 1, minutes: 8,
      html: '<p>Degetele mari cântă în general <b>coardele joase</b>: acolo se țin basul și ostinato-ul (o formulă care se repetă). În modelul nostru, degetele mari acoperă coardele 1–10 (Do3 până la Mi4). Mâna stângă ia coardele impare, mâna dreaptă pe cele pare.</p>' +
        '<p>Fă mișcarea mică: ciupești cu vârful degetului mare, în jos spre palmă, apoi te întorci. Încheietura rămâne liberă, nu încordată.</p>',
      demo(el) { follow(el, ['C3', 'G3', 'C4', 'G3', 'C3', 'G3', 'C4', 'G3'], { small: true }); } },
    { id: 'aratator', title: 'Arătătoarele: melodia', level: 1, minutes: 8,
      html: '<p>Arătătoarele cântă melodia, pe <b>coardele înalte</b> (în modelul nostru, coardele 11–21, de la Fa4 în sus). Cum rândurile alternează, o melodie care urcă pe trepte se împarte natural între arătătorul stâng și cel drept.</p>' +
        '<p>Exercițiu: „Do Re Mi Do” din octava a cincea, apoi „Mi Fa Sol”. Urmărește coardele luminate.</p>',
      demo(el) { follow(el, ['C5', 'D5', 'E5', 'C5', 'E5', 'F5', 'G5'], { small: true }); } },
    { id: 'ostinato1', title: 'Primul ostinato', level: 2, minutes: 8,
      html: '<p>Ostinato înseamnă „încăpățânat”: o formulă scurtă care se repetă mereu. În muzica pentru kora, partea de bas repetată creează un „covor” sonor peste care vine melodia.</p>' +
        '<p>Pornește cu tiparul <b>Do–Sol în opturi</b>, doar basul (oprește melodia). Cântă împreună cu el: degetele mari alternează stânga–dreapta–stânga–dreapta pe Do3, Sol3, Do4, Sol3. Folosește clicul de metronom ca să țineți același pas.</p>' +
        '<p class="small muted">Motivele din această școală sunt originale, scrise pentru exersare; nu reproduc piese tradiționale.</p>',
      demo(el) { ostinato(el, 'baza', { mel: false, fixed: true, small: true, bpm: 60 }); } },
    { id: 'doua-voci', title: 'Bas și melodie împreună', level: 2, minutes: 10,
      html: '<p>Marea provocare a kora: <b>două voci în același timp</b>. Degetele mari țin ostinato-ul, iar arătătoarele cântă melodia, uneori între notele basului, uneori odată cu ele.</p>' +
        '<p>Mod de lucru: (1) ascultă tiparul complet; (2) cântă doar basul și lasă aplicația să cânte melodia (oprește „Bas”); (3) inversează: aplicația cântă basul, tu cânți melodia; (4) abia la urmă încearcă amândouă.</p>',
      demo(el) { ostinato(el, 'doua', { small: true, bpm: 60 }); } },
    { id: 'ritm-trei', title: 'Un ritm în trei', level: 2, minutes: 8,
      html: '<p>Multe cântece pentru kora se simt „legănat”, cu pulsurile grupate câte trei (ca într-un 6/8 sau 12/8). Numără <b>1-2-3 2-2-3 3-2-3 4-2-3</b>: la fiecare grup de trei, prima notă e puțin mai apăsată.</p>' +
        '<p>Tiparul de mai jos are 12 pulsuri, adică 4 bătăi a câte trei pulsuri. Începe încet (50–60 BPM) și bate cu piciorul la fiecare bătaie.</p>',
      demo(el) { ostinato(el, 'trei', { fixed: true, small: true, bpm: 54 }); } },
    { id: 'prima-piesa', title: 'Prima piesă: Frère Jacques', level: 2, minutes: 10,
      html: '<p>O melodie cunoscută ca să verifici dacă mâinile te ascultă. Cântăm doar pe arătătoare, în octava a cincea (Do5 = coarda 15). Urmărește coardele luminate, apoi repetă fără ghidaj.</p>' +
        '<p>Notele: Do Re Mi Do, Do Re Mi Do, Mi Fa Sol, Mi Fa Sol, Sol La Sol Fa Mi Do (de două ori), Do Sol Do, Do Sol Do (ultimul Sol este Sol4, coarda 12).</p>',
      demo(el) { follow(el, SONGS[0].seq.filter((s) => s[0]).map((s) => s[0]), { small: true }); } },
    { id: 'oda', title: 'Oda bucuriei cu bas', level: 3, minutes: 12,
      html: '<p>Tema din Simfonia a 9-a de Beethoven (domeniu public) o cânți cu arătătoarele, iar degetele mari țin un bas simplu: Do la prima bătaie, Sol la a treia. În „Piese” o poți asculta cu bas și poți învăța pas cu pas.</p>' +
        '<p>Sfat: învață mai întâi melodia singură, apoi basul singur, apoi unește-le în tempo încet (60–70).</p>',
      demo(el) { follow(el, SONGS[1].seq.map((s) => s[0]).slice(0, 15), { small: true }); } },
    { id: 'acordaj', title: 'Acordaj, simplificare și pașii următori', level: 3, minutes: 7,
      html: '<p>Aici am folosit <b>Do major</b> pe trei octave. La o kora reală, coardele se acordă într-unul din mai multe moduri tradiționale heptatonice, iar fiecare acordaj dă un colorit diferit; de obicei cele două rânduri nu sunt un simplu „Do major” alternat. Detaliile (ce note, ce coardă) variază și nu le dau aici ca să nu te învăț greșit.</p>' +
        '<p>Coardele se țin la înălțime, de obicei, prin <b>inele</b> legate pe gât, pe care le mișți pentru a acorda; unele instrumente moderne au cheițe. Acordarea se face după ureche, cu un instrument sau un diapazon alături.</p>' +
        '<p>Pașii următori: găsește un profesor de kora sau înregistrări cu kora tradițională, ascultă mult și cere-i să-ți arate acordajul și digitațiile reale.</p>',
      demo(el) {
        const w = stage(el, { small: true });
        const ids = [0, 2, 4, 6, 7].map((k) => k); const row = h('div.row');
        ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3'].forEach((n) => row.append(h('button.btn', { type: 'button', onclick: () => { sound(ix(n)); w.flash(ix(n)); } }, M.ro(n) + ' (' + n[0] + ')')));
        el.append(h('div.card', h('p.small.muted', 'Cele șapte note ale acordajului nostru (se repetă în octavele 4 și 5):'), row));
        void ids;
      } },
  ];

  /* ---------- taburi ---------- */
  const store = (k, d) => S.store.get('kora.' + k, d);

  function tabPlay(el) {
    const w = stage(el);
    const row = h('div.row');
    row.append(h('button.btn', { type: 'button', onclick: () => runSeq(Array.from({ length: N }, (_, i) => ({ t: i * 0.25, i })), 120, w) }, 'Gamă rapidă'),
      h('button.btn', { type: 'button', onclick: () => { const ev = []; ['C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'E5', 'C5'].forEach((n, k) => ev.push({ t: k * 0.5, i: ix(n) })); runSeq(ev, 120, w); } }, 'Arpegiu Do'));
    el.append(h('div.card', h('p', 'Cântă liber: apasă coardele, trage cursorul peste ele (glissando, cu mouse-ul) sau folosește tastatura. Rândul de sus e mâna stângă, rândul de jos mâna dreaptă.'), row,
      h('p.muted.small', 'Acordaj simplificat în Do major (Do3–Si5), nu acordajul tradițional.')));
  }
  function tabOstinato(el) { ostinato(el, 'baza'); }

  function tabTrain(el) {
    const modes = [['ear', 'Ascultă nota'], ['find', 'Găsește coarda'], ['echo', 'Ecou']];
    const bar = h('div.kora-mode', { role: 'group', 'aria-label': 'Alege jocul' }), box = h('div.col', { style: { gap: '14px' } });
    el.append(bar, box);
    const go = (id) => { clearTimers(); S.onLeave(clearTimers); [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id))); box.replaceChildren(); ({ ear: gameEar, find: gameFind, echo: gameEcho })[id](box); S.store.set('kora.mode', id); };
    modes.forEach(([id, t]) => bar.append(h('button.btn', { type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => go(id) }, t)));
    go(modes.find((m) => m[0] === S.store.get('kora.mode', 'ear')) ? S.store.get('kora.mode', 'ear') : 'ear');
  }

  function gameEar(box) {
    const ROUNDS = 10; let round = 0, score = 0, cur = -1, answered = true;
    const best = h('span.num', ''), stat = h('span.num', ''), fb = h('p.kora-big', 'Apasă „Ascultă nota” și alege numele ei.'), ans = h('div.kora-ans');
    const showBest = () => { best.textContent = 'Record: ' + store('best.ear', 0) + ' / ' + ROUNDS; };
    const next = () => { round++; cur = ri(3, 20); answered = false; stat.textContent = 'Runda ' + round + ' din ' + ROUNDS + ' · scor ' + score; sound(cur); };
    const listen = h('button.btn.primary', { type: 'button', onclick: () => { if (round >= ROUNDS) { round = 0; score = 0; answered = true; } if (answered) { next(); fb.textContent = 'Ce notă este?'; } else sound(cur); } }, 'Ascultă nota');
    ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'].forEach((n, k) => ans.append(h('button.btn', { type: 'button', onclick: () => {
      if (answered || cur < 0) return; answered = true;
      const right = (cur % 7) === k;
      if (right) { score++; fb.textContent = 'Corect: ' + full(cur) + '.'; } else fb.textContent = 'Nu. Era ' + full(cur) + '.';
      stat.textContent = 'Runda ' + round + ' din ' + ROUNDS + ' · scor ' + score;
      if (round >= ROUNDS) { if (score > store('best.ear', 0)) S.store.set('kora.best.ear', score); showBest(); fb.textContent += ' Final: ' + score + ' din ' + ROUNDS + '. Apasă din nou pentru o rundă nouă.'; listen.textContent = 'Joc nou'; }
      else { listen.textContent = 'Nota următoare'; }
    } }, n)));
    showBest();
    box.append(h('div.card', h('p', 'Ascultă o coardă și spune ce notă este (octava nu contează). Tipic: începe cu Do ca reper.'), h('div.kora-score', stat, best), listen, ans, fb));
    const w = stage(box, { small: true, keys: false }); w.onPluck = null;
  }

  function gameFind(box) {
    const ROUNDS = 10; let round = 0, firstTry = 0, target = -1, t0 = 0, missed = false, run = false, tt = 0;
    const stat = h('span.num', 'Apasă „Start”.'), best = h('span.num', ''), prompt = h('p.kora-big', '—'), fb = h('p.muted.small', '');
    const showBest = () => { const b = store('best.find', null); best.textContent = b ? 'Record: ' + b.s + ' din ' + ROUNDS + ' din prima, ' + b.t + ' s' : 'Încă niciun record'; };
    const w = stage(box, { small: true });
    const next = () => {
      round++; target = ri(0, N - 1); missed = false;
      prompt.textContent = (round % 2 ? 'Coarda numărul ' + (target + 1) : full(target) + ' — mâna ' + handName(target));
      stat.textContent = 'Runda ' + round + ' din ' + ROUNDS + ' · din prima: ' + firstTry;
    };
    w.onPluck = (i) => {
      if (!run) return;
      if (i === target) {
        if (!missed) firstTry++;
        w.mark(i, 'ok'); fb.textContent = 'Da, coarda ' + (i + 1) + ': ' + full(i) + '.';
        if (round >= ROUNDS) {
          run = false; tt = Math.round((performance.now() - t0) / 100) / 10;
          prompt.textContent = 'Gata: ' + firstTry + ' din ' + ROUNDS + ' din prima, în ' + tt + ' s.';
          const b = store('best.find', null);
          if (!b || firstTry > b.s || (firstTry === b.s && tt < b.t)) S.store.set('kora.best.find', { s: firstTry, t: tt });
          showBest(); startBtn.textContent = 'Joc nou'; stat.textContent = 'Terminat.';
        } else later(() => { w.clearMarks(); next(); }, 450);
      } else { missed = true; w.mark(i, 'no'); fb.textContent = 'Aceea e coarda ' + (i + 1) + ' (' + full(i) + '). Caută mai departe.'; }
    };
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { round = 0; firstTry = 0; run = true; t0 = performance.now(); w.clearMarks(); fb.textContent = ''; next(); startBtn.textContent = 'Reia de la capăt'; } }, 'Start');
    showBest();
    box.insertBefore(h('div.card', h('p', 'Găsește repede coarda cerută: uneori după număr, uneori după notă. Numerele și numele sunt scrise pe butoane, deci exersezi harta; ascunde-le mental și încearcă să simți distanțele.'), h('div.kora-score', stat, best), prompt, fb, h('div.row', startBtn)), w.stage);
  }

  function gameEcho(box) {
    let seq = [], pos = 0, busy = false, alive = false, step = 0;
    const stat = h('span.num', 'Lungime: 0'), best = h('span.num', ''), fb = h('p.kora-big', 'Ascultă motivul, apoi repetă-l.');
    const showBest = () => { best.textContent = 'Record: ' + store('best.echo', 0); };
    const w = stage(box, { small: true });
    const grow = () => { const lo = 7, hi = 20; let p = seq.length ? seq[seq.length - 1] : ri(10, 16); p = Math.max(lo, Math.min(hi, p + ri(-3, 3) || 2)); seq.push(p); };
    const play = () => {
      busy = true; pos = 0; w.clearMarks(); fb.textContent = 'Ascultă…'; stat.textContent = 'Lungime: ' + seq.length;
      runSeq(seq.map((i, k) => ({ t: k, i })), 100, w, () => { busy = false; fb.textContent = 'Acum tu (' + seq.length + ' note).'; });
    };
    w.onPluck = (i) => {
      if (!alive || busy) return;
      if (i === seq[pos]) {
        pos++;
        if (pos >= seq.length) { busy = true; fb.textContent = 'Corect!'; if (seq.length > store('best.echo', 0)) { S.store.set('kora.best.echo', seq.length); showBest(); } later(() => { grow(); play(); }, 700); }
      } else {
        alive = false; fb.textContent = 'Greșit: ai apăsat ' + full(i) + ', trebuia ' + full(seq[pos]) + '. Ai ajuns la lungimea ' + (seq.length - 1 >= 0 ? seq.length - 1 : 0) + '.';
        startBtn.textContent = 'Joc nou'; w.mark(seq[pos], 'next');
      }
    };
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => { seq = []; alive = true; grow(); grow(); grow(); play(); startBtn.textContent = 'Reia de la capăt'; } }, 'Start');
    const again = h('button.btn', { type: 'button', onclick: () => { if (alive) play(); } }, 'Ascultă din nou');
    showBest(); void step;
    box.insertBefore(h('div.card', h('p', 'Joc de memorie: aplicația cântă un motiv de 3 note, tu îl repeți pe coarde. La fiecare succes se adaugă o notă.'), h('div.kora-score', stat, best), fb, h('div.row', startBtn, again)), w.stage);
  }

  function tabSongs(el) {
    const bar = h('div.kora-mode'), box = h('div.col', { style: { gap: '14px' } });
    el.append(bar, box);
    let cur = null, wPlayer = null;
    const show = (s) => {
      if (cur) cur.stop(); cur = null; clearTimers(); S.onLeave(clearTimers);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === s.id)));
      box.replaceChildren();
      const w = stage(box, { small: true }); wPlayer = w;
      const names = s.seq.filter((x) => x[0]).map((x) => M.ro(x[0]));
      const bpm = h('input', { type: 'range', min: 50, max: 140, value: s.bpm, 'aria-label': 'Tempo' }), lab = h('span.num', s.bpm + ' BPM'); bpm.oninput = () => { lab.textContent = bpm.value + ' BPM'; };
      const bass = h('input', { type: 'checkbox', checked: s.bass });
      const play = h('button.btn.primary', { type: 'button', onclick: () => { if (cur) cur.stop(); const { ev } = songEvents(s.seq, bass.checked); cur = runSeq(ev, +bpm.value, w); } }, 'Ascultă');
      const stop = h('button.btn', { type: 'button', onclick: () => { if (cur) cur.stop(); } }, 'Oprește');
      const learn = h('div.col');
      box.append(h('div.card', h('h3', s.name), h('p.muted.small', s.note), h('p.small', 'Note: ' + names.join(' ')),
        h('div.row', play, stop, h('label.row.small', { style: { gap: '6px' } }, bass, 'Cu bas'), bpm, lab)),
        h('div.card', h('h3', 'Învață pas cu pas'), h('p.muted.small', 'Apasă coardele luminate, în ordine.'), learn));
      follow(learn, s.seq.filter((x) => x[0]).map((x) => x[0]), { small: true });
      // widget-ul de ghid are propriul instrument; îl ascundem pe cel de sus la nevoie? păstrăm ambele
      void wPlayer;
    };
    SONGS.forEach((s) => bar.append(h('button.btn', { type: 'button', 'data-id': s.id, 'aria-pressed': 'false', onclick: () => show(s) }, s.id === 'orig' ? 'Motiv original' : s.id === 'frere' ? 'Frère Jacques' : 'Oda bucuriei')));
    show(SONGS[0]);
  }

  function tabMap(el) {
    const w = stage(el, { small: true, keys: true });
    const rows = [];
    for (let i = 0; i < N; i++) rows.push(h('tr', h('td.num', i + 1), h('td', isLeft(i) ? 'stâng' : 'drept'), h('td', full(i)), h('td.num', Math.round(M.freq(MID[i])) + ' Hz'), h('td', isThumb(i) ? 'mare (bas)' : 'arătător (melodie)'),
      h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă coarda ' + (i + 1), onclick: () => w.press(i) }, '▶'))));
    el.append(h('div.card', h('h3', 'Harta celor 21 de coarde'), h('p.muted.small', 'Acordaj SIMPLIFICAT: gama Do major pe trei octave. Împărțirea pe degete (mari până la coarda 10, arătătoare de la 11) este și ea o simplificare didactică.'),
      h('div.scroll-x', h('table.kora-tbl', h('thead', h('tr', ['Nr.', 'Rând', 'Notă', 'Frecvență', 'Deget', ''].map((t) => h('th', t)))), h('tbody', rows)))),
      h('div.card', h('h3', 'Fișă rapidă'),
        h('ul', h('li', 'Număr de coarde: 21 (11 la stânga, 10 la dreapta).'), h('li', 'Degete folosite: doar degetele mari și arătătoarele; celelalte țin mânerele.'), h('li', 'Octave în modelul nostru: Do3–Si5, trei grupuri de șapte note.'),
          h('li', 'Ostinato: formulă scurtă de bas repetată; melodia se adaugă peste ea.'), h('li', 'Heptatonic: acordaj cu șapte note diferite pe octavă.'),
          h('li', 'Acordajul tradițional real diferă de cel de aici: cere-l unui profesor.'))));
  }

  S.register({
    id: 'kora', name: 'Kora', family: 'Coarde',
    tagline: '21 de coarde cântate cu degetele mari și arătătoarele, din Africa de Vest.',
    intro: 'Kora este o lăută-harpă vest-africană cu 21 de coarde în două rânduri. Aici înveți tehnica cu degetele mari și arătătoarele, ostinato-ul și melodia peste el, pe un acordaj heptatonic simplificat.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'ostinato', label: 'Ostinato', render: tabOstinato },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
      { id: 'harta', label: 'Harta coardelor', render: tabMap },
    ],
  });
})();
