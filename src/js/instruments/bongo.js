/* SPDX-License-Identifier: Apache-2.0 */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ---------- date ---------- */
  const DR = {
    macho: { ro: 'Macho', f: 430, sub: 'toba mică, sunet ascuțit' },
    hembra: { ro: 'Hembra', f: 315, sub: 'toba mare, sunet mai plin' },
  };
  const ORDER = ['o', 'c', 's', 'b', 'p'];
  const ST = {
    o: { ro: 'Deschis', ab: 'D', how: 'Degetele (arătător, mijlociu, inelar împreună) lovesc aproape de margine și se ridică imediat, ca de la o plită fierbinte. Pielea vibrează liber: ton clar, care sună.' },
    c: { ro: 'Închis (apăsat)', ab: 'Î', how: 'Lovești și lași mâna sau degetele pe piele. Vibrația este oprită: ton scurt, mat. Este lovitura cea mai folosită în martillo.' },
    s: { ro: 'Slap', ab: 'S', how: 'Degetele relaxate lovesc ca un bici aproape de margine și sar înapoi. Sunet uscat, ascuțit, cu „pocnet”. Se folosește rar, ca accent.' },
    b: { ro: 'Bas', ab: 'B', how: 'Partea cărnoasă a palmei sau pulpele degetelor lovesc spre centrul pielii. Ton mai jos și mai scurt decât cel deschis.' },
    p: { ro: 'Palmă', ab: 'P', how: 'Palma plată lovește și rămâne pe piele: sunet mat, „plesnit”, aproape fără ton. Denumirile acestor lovituri variază de la profesor la profesor.' },
  };

  /* ---------- sunet ---------- */
  function hit(drum, st, when, vel) {
    const f = DR[drum].f, g = vel == null ? 1 : vel, t = when || 0;
    const T = (fr, o) => A.tone(fr, Object.assign({ when: t, sustain: 0 }, o, { gain: o.gain * g }));
    const N = (o) => A.noise(Object.assign({ when: t }, o, { gain: o.gain * g }));
    if (st === 'o') { T(f, { glideFrom: f * 1.3, partials: [1, 0.3, 0.12], dur: 0.5, decay: 0.38, release: 0.06, gain: 0.5 }); N({ filter: 'highpass', freq: 3200, dur: 0.03, gain: 0.16 }); }
    else if (st === 'c') { T(f * 0.96, { glideFrom: f * 1.12, partials: [1, 0.2], dur: 0.09, decay: 0.05, release: 0.03, gain: 0.4 }); N({ filter: 'bandpass', freq: f * 3, q: 0.8, dur: 0.04, gain: 0.14 }); }
    else if (st === 's') { T(f * 1.5, { glideFrom: f * 2, partials: [1, 0.5, 0.4, 0.25], dur: 0.14, decay: 0.08, release: 0.03, gain: 0.38 }); N({ filter: 'bandpass', freq: 4200, q: 1, dur: 0.1, gain: 0.4 }); }
    else if (st === 'b') { T(f * 0.6, { glideFrom: f * 0.9, partials: [1, 0.18], dur: 0.24, decay: 0.15, release: 0.05, gain: 0.55 }); N({ filter: 'lowpass', freq: 900, dur: 0.05, gain: 0.2 }); }
    else if (st === 'p') { T(f * 0.8, { partials: [1], dur: 0.1, decay: 0.05, release: 0.03, gain: 0.25 }); N({ filter: 'lowpass', freq: 1900, dur: 0.11, gain: 0.38 }); }
  }
  function bell(when) {
    const o = { when, type: 'square', dur: 0.14, decay: 0.08, sustain: 0.05, release: 0.05, cutoff: 3500 };
    A.tone(760, Object.assign({ gain: 0.07 }, o)); A.tone(1130, Object.assign({ gain: 0.05 }, o));
  }

  /* ---------- stil ---------- */
  function css() {
    if (document.getElementById('bongo-css')) return;
    document.head.append(h('style', { id: 'bongo-css' }, `
.bongo-svg{width:100%;max-width:560px;height:auto;display:block;margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none}
.bongo-drum{cursor:pointer;outline:none}
.bongo-drum:focus-visible .bongo-rim{stroke:#e0a443}
.bongo-head{fill:#efdcc0;transition:fill .12s}
.bongo-drum.hit .bongo-head{fill:#f6c874}
.bongo-drum.hit .bongo-ring{opacity:1}
.bongo-ring{fill:none;stroke:#b8884a;stroke-width:3;opacity:.35;transition:opacity .15s}
.bongo-log{display:flex;flex-wrap:wrap;gap:6px;min-height:30px}
.bongo-chip{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;background:#1d2b28;border:1px solid var(--stage-line);font-size:.8rem;color:var(--stage-ink)}
.bongo-chip.macho{border-color:#c98a5a}.bongo-chip.hembra{border-color:#efdcc0}
.bongo-chip.ok{background:#1f4a3a;border-color:#5fc391}.bongo-chip.cur{border-color:#e0a443;box-shadow:0 0 0 1px #e0a443}
.bongo-strokes{display:flex;flex-wrap:wrap;gap:8px}
.bongo-strokes .btn{min-width:44px}
.bongo-seq{display:grid;gap:6px;align-items:center;min-width:max-content}
.bongo-seq .lab{font-size:.8rem;color:#9db0aa;font-weight:600}
.bongo-seq .cnt{font-size:.72rem;color:#9db0aa;text-align:center}
.bongo-cell{min-height:40px;min-width:34px;padding:0;border-radius:7px;border:1px solid var(--stage-line);background:#1d2b28;color:var(--stage-ink);font-weight:700;cursor:pointer}
.bongo-cell.on{background:#3a2e17;border-color:#e0a443;color:#f6c874}
.bongo-cell.now{outline:2px solid #7fd1b9;outline-offset:1px}
.bongo-cell.g1:not(.on){border-left:3px solid #4b5f59}
.bongo-score{font-family:var(--font-display);font-size:1.6rem;font-weight:800}
.bongo-cmp{width:100%;border-collapse:collapse;font-size:.92rem}
.bongo-cmp th,.bongo-cmp td{border-bottom:1px solid var(--line);padding:7px 10px 7px 0;text-align:left;vertical-align:top}
.bongo-diag{font-family:var(--font-display);font-size:1.1rem;letter-spacing:.04em}
`));
  }

  /* ---------- SVG ---------- */
  function sv(tag, attrs, ...kids) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    kids.forEach((c) => c && e.append(c));
    return e;
  }

  /* ---------- instrumentul virtual ---------- */
  // o: {onHit(drum, stroke, side), keys, log, flipBtn}
  function instrument(o = {}) {
    let stroke = 'o', flip = S.store.get('bongo.flip', false);
    const log = h('div.bongo-log');
    const svg = sv('svg', { viewBox: '0 0 420 240', class: 'bongo-svg', role: 'group', 'aria-label': 'Bongo: macho și hembra' });
    svg.append(sv('rect', { x: 150, y: 96, width: 120, height: 16, rx: 5, fill: '#6b5a3c' }), sv('rect', { x: 150, y: 96, width: 120, height: 5, rx: 2, fill: '#8a7650' }));
    const drums = {};
    function makeDrum(id, r) {
      const g = sv('g', { class: 'bongo-drum', tabindex: 0, role: 'button', 'aria-label': DR[id].ro + ' – ' + DR[id].sub });
      g.append(sv('path', { d: `M${-r} 6 L${-r * 0.78} 108 Q0 124 ${r * 0.78} 108 L${r} 6 Z`, fill: id === 'macho' ? '#8a5a35' : '#9c6a3f' }));
      for (let i = -2; i <= 2; i++) g.append(sv('rect', { x: i * r * 0.3 - 3, y: 14, width: 6, height: 14, rx: 2, fill: '#a9b3ae' }));
      g.append(sv('circle', { class: 'bongo-rim bongo-rim-c', r: r + 6, fill: '#7d8a85', stroke: '#9aa7a2', 'stroke-width': 3 }));
      g.append(sv('circle', { class: 'bongo-head', r: r - 4 }), sv('circle', { class: 'bongo-ring', r: r * 0.6 }));
      const t = sv('text', { y: r + 28, 'text-anchor': 'middle', fill: '#d9e2dd', 'font-size': 15, 'font-weight': 700 }); t.textContent = DR[id].ro.toUpperCase();
      g.append(t);
      g.addEventListener('pointerdown', (e) => { e.preventDefault(); play(id); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(id); } });
      drums[id] = g; svg.append(g);
    }
    makeDrum('macho', 62); makeDrum('hembra', 76);
    function place() {
      const left = flip ? 'hembra' : 'macho', right = flip ? 'macho' : 'hembra';
      drums[left].setAttribute('transform', 'translate(105,95)'); drums[right].setAttribute('transform', 'translate(315,95)');
    }
    function play(id, st) {
      st = st || stroke; hit(id, st);
      const g = drums[id]; g.classList.add('hit'); setTimeout(() => g.classList.remove('hit'), 130);
      const side = (id === 'macho') !== flip ? 'St' : 'Dr';
      if (o.log !== false) { log.append(h('span.bongo-chip.' + id, DR[id].ro + ' · ' + ST[st].ab + ' · ' + side)); while (log.children.length > 12) log.firstChild.remove(); }
      if (o.onHit) o.onHit(id, st, side);
    }
    const sBtns = ORDER.map((k, i) => h('button.btn', { type: 'button', 'aria-pressed': k === stroke, title: ST[k].how, onclick: () => setStroke(k) }, ST[k].ro + ' ', h('kbd', String(i + 1))));
    function setStroke(k) { stroke = k; sBtns.forEach((b, i) => b.setAttribute('aria-pressed', ORDER[i] === k)); }
    const flipBtn = h('button.btn', { type: 'button', 'aria-pressed': flip, onclick: () => { flip = !flip; S.store.set('bongo.flip', flip); flipBtn.setAttribute('aria-pressed', flip); place(); } }, 'Macho în dreapta (stângaci)');
    if (o.keys) {
      const onKey = (e) => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
        const k = e.key.toLowerCase();
        if (k === 'f') play(flip ? 'hembra' : 'macho'); else if (k === 'j') play(flip ? 'macho' : 'hembra');
        else if (k >= '1' && k <= '5') setStroke(ORDER[+k - 1]);
      };
      window.addEventListener('keydown', onKey); S.onLeave(() => window.removeEventListener('keydown', onKey));
    }
    place();
    const el = h('div.col', svg, h('div.bongo-strokes', { role: 'group', 'aria-label': 'Tehnica de lovire' }, sBtns), o.flipBtn ? h('div.row', flipBtn) : null, o.log === false ? null : log,
      o.keys ? h('p.small.muted', 'Tastatură: ', h('kbd', 'F'), ' mâna stângă, ', h('kbd', 'J'), ' mâna dreaptă, ', h('kbd', '1'), '–', h('kbd', '5'), ' schimbă tehnica.') : null);
    el.api = { setStroke, play, get stroke() { return stroke; }, clearLog() { log.replaceChildren(); } };
    return el;
  }

  function listen(label, fn) { return h('button.btn', { type: 'button', onclick: fn }, label); }

  /* ---------- secvențiator ---------- */
  const rep = (s, n) => s.repeat(n);
  const PRESETS = {
    gol: { label: 'Gol', n: 8, m: '........', h: '........', b: '........' },
    pas: { label: 'Pulsul pe hembra', n: 8, m: '..c...c.', h: 'o...o...', b: '........' },
    martillo: { label: 'Martillo simplificat', n: 8, m: 'c.c.c.c.', h: '.o.o.o.o', b: '........' },
    dialog: { label: 'Dialog macho–hembra', n: 8, m: 'o.o.....', h: '....o.o.', b: '........' },
    respiratie: { label: 'Martillo cu pauză', n: 8, m: 'c.c.c.c.', h: '.o.o...o', b: '........' },
    slap: { label: 'Martillo + slap', n: 8, m: 'c.c.c.c.', h: '.o.o.o.s', b: '........' },
    bas: { label: 'Martillo cu bas', n: 8, m: 'c.c.c.c.', h: '.b.o.o.o', b: '........' },
    clopot: { label: 'Martillo + clopot (ghid)', n: 8, m: 'c.c.c.c.', h: '.o.o.o.o', b: 'x.x.x.x.' },
    s1: { label: 'Studiu 1 · Martillo în două măsuri', n: 16, m: rep('c.', 8), h: rep('.o', 7) + '.s', b: '................' },
    s2: { label: 'Studiu 2 · Întrebare și răspuns', n: 16, m: 'o.o.c.c.........', h: '........o.o.b.b.', b: '................' },
    s3: { label: 'Studiu 3 · Martillo cu clopot', n: 16, m: rep('c.', 8), h: '.o.o.o.o.o.o.p.p', b: rep('x.', 8) },
  };

  function seq(cfg) {
    const N = cfg.steps, ids = cfg.presets;
    const pat = { macho: Array(N).fill('.'), hembra: Array(N).fill('.'), bell: Array(N).fill('.') };
    const cells = { macho: [], hembra: [], bell: [] };
    let clickOn = true, cur = -1;
    const m = S.metronome({
      bpm: cfg.bpm || 80, steps: N, stepsPerBeat: 2, click: false,
      onSchedule(step, t) {
        if (clickOn && step % 2 === 0) A.tone(step === 0 ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.06, release: 0.03 });
        ['macho', 'hembra'].forEach((d) => { const k = pat[d][step]; if (k !== '.') hit(d, k, t); });
        if (pat.bell[step] === 'x') bell(t);
      },
      onStep(step) { mark(step); },
      onStop() { mark(-1); startBtn.textContent = 'Pornește'; startBtn.setAttribute('aria-pressed', 'false'); },
    });
    function mark(step) { cur = step; Object.keys(cells).forEach((r) => cells[r].forEach((c, i) => c.classList.toggle('now', i === step))); }
    function paint(r, i) {
      const c = cells[r][i], v = pat[r][i], on = v !== '.';
      c.classList.toggle('on', on); c.textContent = on ? (r === 'bell' ? '×' : ST[v].ab) : '·';
      c.setAttribute('aria-label', (r === 'bell' ? 'Clopot' : DR[r].ro) + ', pasul ' + (i + 1) + ': ' + (on ? (r === 'bell' ? 'lovit' : ST[v].ro) : 'pauză'));
    }
    function load(id) {
      const p = PRESETS[id]; if (!p) return;
      [['macho', p.m], ['hembra', p.h], ['bell', p.b]].forEach(([r, s]) => { for (let i = 0; i < N; i++) { pat[r][i] = s[i] || '.'; paint(r, i); } });
      pbtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    }
    const grid = h('div.bongo-seq', { style: { gridTemplateColumns: '58px repeat(' + N + ', minmax(34px, 1fr))' } });
    grid.append(h('span'));
    for (let i = 0; i < N; i++) grid.append(h('span.cnt', i % 2 ? '&' : String((i / 2) % 4 + 1)));
    [['macho', 'Macho'], ['hembra', 'Hembra'], ['bell', 'Clopot']].forEach(([r, lab]) => {
      grid.append(h('span.lab', lab));
      for (let i = 0; i < N; i++) {
        const c = h('button.bongo-cell' + (i % 8 === 0 && i ? '.g1' : ''), { type: 'button', onclick: () => {
          if (r === 'bell') { pat.bell[i] = pat.bell[i] === 'x' ? '.' : 'x'; if (pat.bell[i] === 'x') bell(0); }
          else { const cyc = ['.'].concat(ORDER); pat[r][i] = cyc[(cyc.indexOf(pat[r][i]) + 1) % cyc.length]; if (pat[r][i] !== '.') hit(r, pat[r][i]); }
          paint(r, i);
        } }, '·');
        cells[r].push(c); grid.append(c);
      }
    });
    const startBtn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = m.toggle(); if (on) { startBtn.textContent = 'Oprește'; startBtn.setAttribute('aria-pressed', 'true'); } } }, 'Pornește');
    const lab = h('span.num', m.bpm + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 140, value: m.bpm, 'aria-label': 'Tempo (bătăi pe minut)', oninput: () => { m.bpm = +range.value; lab.textContent = m.bpm + ' BPM'; } });
    const click = h('input', { type: 'checkbox', checked: true, onchange: () => { clickOn = click.checked; } });
    const pbtns = ids.map((id) => h('button.btn', { type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => load(id) }, PRESETS[id].label));
    const el = h('div.col', h('div.row', pbtns), h('div.scroll-x', grid),
      h('div.row', startBtn, range, lab, h('label.row.small', { style: { gap: '6px' } }, click, 'Pulsul')),
      h('p.small.muted', 'Atinge o căsuță ca să schimbi lovitura: pauză, D (deschis), Î (închis), S (slap), B (bas), P (palmă). Optimile sunt numărate 1 și 2 și 3 și 4 și.'));
    el.seq = { load, m };
    load(cfg.start || ids[0]);
    return el;
  }

  /* ---------- antrenament ---------- */
  function gameRecun(el) {
    let round = 0, score = 0, cur = null, pd = null, ps = null, done = true;
    const best = () => S.store.get('bongo.best.recun', 0);
    const status = h('div.bongo-score', '—'), msg = h('p', 'Apasă „Începe seria” și ascultă. Alege toba și tehnica.'), info = h('p.small.muted', 'Record: ' + best() + '/10');
    const dB = Object.keys(DR).map((d) => h('button.btn', { type: 'button', onclick: () => { pd = d; pick(); } }, DR[d].ro));
    const sB = ORDER.map((k) => h('button.btn', { type: 'button', onclick: () => { ps = k; pick(); } }, ST[k].ro));
    const again = listen('Ascultă din nou', () => cur && hit(cur.d, cur.s));
    const next = h('button.btn.primary', { type: 'button', onclick: start }, 'Începe seria');
    function show() { dB.forEach((b, i) => b.setAttribute('aria-pressed', pd === Object.keys(DR)[i])); sB.forEach((b, i) => b.setAttribute('aria-pressed', ps === ORDER[i])); }
    function pick() {
      show(); if (done || !pd || !ps) return; done = true;
      const ok = pd === cur.d && ps === cur.s;
      if (ok) score++;
      msg.className = ok ? 'good' : 'bad';
      msg.textContent = ok ? 'Corect!' : 'Era: ' + DR[cur.d].ro + ', ' + ST[cur.s].ro.toLowerCase() + '.';
      status.textContent = score + ' / ' + round;
      if (round >= 10) {
        const b = best(); if (score > b) { S.store.set('bongo.best.recun', score); info.textContent = 'Record nou: ' + score + '/10!'; } else info.textContent = 'Record: ' + b + '/10';
        next.textContent = 'Serie nouă'; round = 0; score = 0; cur = null;
      } else next.textContent = 'Următoarea';
    }
    function start() {
      if (round === 0) score = 0;
      round++; pd = ps = null; done = false; show();
      cur = { d: Math.random() < 0.5 ? 'macho' : 'hembra', s: ORDER[Math.floor(Math.random() * 5)] };
      msg.className = ''; msg.textContent = 'Runda ' + round + ' din 10: ce auzi?'; status.textContent = score + ' / ' + (round - 1);
      hit(cur.d, cur.s); next.textContent = 'Următoarea';
    }
    el.append(h('div.stage', h('div.eyebrow', 'Joc 1'), h('h3', 'Recunoaște lovitura'), status, msg,
      h('div.row', dB), h('div.row', sB), h('div.row', again, next), info));
  }

  function gameSecv(el) {
    let streak = 0, target = [], idx = 0, hidden = false, fails = 0;
    const best = () => S.store.get('bongo.best.secv', 0);
    const chips = h('div.bongo-log'), msg = h('p', 'Apasă „Model nou”, apoi cântă secvența pe bongo.'), score = h('div.bongo-score', '0');
    const info = h('p.small.muted', 'Cea mai lungă serie fără greșeală: ' + best());
    const inst = instrument({ keys: true, log: false, onHit(d, s) {
      if (!target.length) return;
      const t = target[idx];
      if (t.d === d && t.s === s) {
        idx++; draw();
        if (idx >= target.length) { streak++; score.textContent = String(streak); if (streak > best()) { S.store.set('bongo.best.secv', streak); info.textContent = 'Cea mai lungă serie fără greșeală: ' + streak + ' (record nou)'; } msg.className = 'good'; msg.textContent = 'Bravo! Model nou.'; newModel(); }
      } else { fails++; streak = 0; score.textContent = '0'; idx = 0; msg.className = 'bad'; msg.textContent = 'Nu e aceeași lovitură; ia-o de la început.'; draw(); }
    } });
    function draw() {
      chips.replaceChildren(...target.map((t, i) => h('span.bongo-chip.' + t.d + (i < idx ? '.ok' : i === idx ? '.cur' : ''), hidden && i >= idx ? '?' : DR[t.d].ro + ' · ' + ST[t.s].ab)));
    }
    function newModel() {
      const len = Math.min(7, 3 + Math.floor(streak / 2)); idx = 0;
      target = Array.from({ length: len }, () => ({ d: Math.random() < 0.5 ? 'macho' : 'hembra', s: ORDER[Math.floor(Math.random() * 5)] }));
      draw();
    }
    function hear() { if (!target.length) return; const t0 = A.now() + 0.08; target.forEach((t, i) => hit(t.d, t.s, t0 + i * 0.5)); }
    const hideB = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hidden = !hidden; hideB.setAttribute('aria-pressed', hidden); draw(); } }, 'Ascunde modelul (după ureche)');
    el.append(h('div.stage', h('div.eyebrow', 'Joc 2'), h('h3', 'Repetă secvența'), score, msg, chips,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { msg.className = ''; msg.textContent = 'Cântă lovitură după lovitură.'; newModel(); hear(); } }, 'Model nou'), listen('Ascultă modelul', hear), hideB), inst, info));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrument', title: 'Ce este bongo', level: 1, minutes: 6,
      html: `<p>Bongo este o pereche de tobe mici, cu o singură piele, prinse una de alta printr-o bară de lemn. Se cântă cu mâinile și provine din muzica cubaneză (se întâlnește mai ales în <i>son</i>, <i>mambo</i>, <i>salsa</i>).</p>
<ul><li><b>Macho</b> („masculul”) este toba mică și mai ascuțită.</li><li><b>Hembra</b> („femela”) este toba mare, cu sunet mai plin și mai jos.</li></ul>
<p>Diametrele uzuale sunt de ordinul a 18 cm pentru macho și 21 cm pentru hembra (variază între producători). Cele două tobe sunt de obicei acordate la o distanță de aproximativ o cvartă sau o cvintă, dar nu există un acordaj fix, universal.</p>
<p class="note">Diferența față de conga: bongo e mic, ascuțit și pereche; conga sunt tobe înalte, separate, mai grave. Pe bongo mișcările sunt mici și rapide, mai ales din degete.</p>
<p>Ascultă diferența dintre cele două tobe și apoi încearcă să ghicești care e care.</p>`,
      demo(el) {
        let k = null;
        const msg = h('p.muted', 'Apasă „Ghicește”, ascultă o tobă și alege.');
        const guess = (a) => { if (!k) return; const ok = a === k; msg.className = ok ? 'good' : 'bad'; msg.textContent = ok ? 'Corect, era ' + DR[k].ro + '.' : 'Era ' + DR[k].ro + '.'; k = null; };
        el.append(h('div.stage', h('div.row', listen('Macho', () => hit('macho', 'o')), listen('Hembra', () => hit('hembra', 'o'))),
          h('div.row', listen('Ghicește', () => { k = Math.random() < 0.5 ? 'macho' : 'hembra'; hit(k, 'o'); msg.className = 'muted'; msg.textContent = 'Care a fost?'; }), listen('Macho', () => guess('macho')), listen('Hembra', () => guess('hembra'))), msg));
      } },
    { id: 'pozitie', title: 'Poziția și așezarea', level: 1, minutes: 6,
      html: `<ul><li>Stai pe un scaun fără brațe, cu spatele drept și umerii relaxați.</li><li>Prinde bongo între genunchi, cu bara de legătură în față. Pielile sunt aproape orizontale, ușor înclinate spre tine. Nu strânge genunchii prea tare, ca să nu înăbuși rezonanța.</li><li>Convenția pentru dreptaci: <b>macho în stânga, hembra în dreapta</b>. Mulți stângaci inversează tobele.</li><li>Antebrațele cad natural pe piei. Încheieturile sunt libere, nu în tensiune.</li></ul>
<p>Încearcă schimbarea părților în instrumentul de mai jos și lovește cu fiecare mână pe toba ei.</p>`,
      demo(el) { el.append(h('div.stage', instrument({ keys: true, flipBtn: true }))); } },
    { id: 'deschis', title: 'Tonul deschis', level: 1, minutes: 7,
      html: `<p>Tonul deschis este lovitura de bază care „cântă”. Cu degetele unite (arătător, mijlociu, inelar) lovești aproape de margine și ridici imediat mâna, ca să lași pielea să vibreze.</p>
<ul><li>Lasă mâna să cadă din încheietură, nu din umăr.</li><li>Ridică degetele imediat; dacă rămân pe piele, tonul se stinge.</li><li>Urmărește un sunet egal și curat pe ambele tobe, mâna stângă pe macho și cea dreaptă pe hembra.</li></ul>
<p>Exercițiu: patru lovituri deschise pe macho, patru pe hembra, apoi alternat, cu pulsul în fundal.</p>`,
      demo(el) { el.append(h('div.stage', instrument({ keys: true }), S.ui.metronome({ bpm: 70, beats: 4 }))); } },
    { id: 'inchis', title: 'Tonul închis (apăsat)', level: 1, minutes: 7,
      html: `<p>Închiderea înseamnă să oprești vibrația. Lovești, apoi degetele sau palma rămân pe piele. Rezultatul este un sunet scurt, „uscat”, util pentru ritm continuu.</p>
<p>Mai jos poți compara direct lovitura deschisă cu cea închisă pe fiecare tobă. Diferența este mai ales în durata sunetului.</p>
<p class="note">Contrastul deschis/închis, alternat între cele două tobe, face farmecul bongoului.</p>`,
      demo(el) {
        const row = (d) => h('div.row', h('span', { style: { minWidth: '64px' } }, DR[d].ro), listen('Deschis', () => hit(d, 'o')), listen('Închis', () => hit(d, 'c')), listen('Deschis, închis, închis', () => { const t = A.now() + 0.05; hit(d, 'o', t); hit(d, 'c', t + 0.3); hit(d, 'c', t + 0.6); }));
        el.append(h('div.stage', row('macho'), row('hembra')));
      } },
    { id: 'bas-palma', title: 'Bas și palmă', level: 2, minutes: 8,
      html: `<p>Pe lângă loviturile cu degete, bongo are sunete mai grave sau mai mate:</p>
<ul><li><b>Bas</b>: partea cărnoasă a palmei lovește spre centrul pielii; ton mai jos, scurt.</li><li><b>Palmă</b>: palma plată, sunet mat, aproape fără ton. Se folosește ca accent sau culoare.</li></ul>
<p>Denumirile și execuția diferă între școli. Dacă ai un profesor, verifică cu el poziția mâinii. Aici ele sunt simulări simplificate.</p>
<p>Ascultă pe ambele tobe cele cinci lovituri, apoi cântă-le în ordine.</p>`,
      demo(el) {
        const row = (d) => h('div.row', h('span', { style: { minWidth: '64px' } }, DR[d].ro), ORDER.map((k) => listen(ST[k].ro, () => hit(d, k))));
        el.append(h('div.stage', row('macho'), row('hembra'), listen('Toate cinci, în ordine, pe hembra', () => { const t = A.now() + 0.05; ORDER.forEach((k, i) => hit('hembra', k, t + i * 0.45)); })));
      } },
    { id: 'slap', title: 'Slap-ul', level: 2, minutes: 6,
      html: `<p>Slap-ul este lovitura cea mai strălucitoare. Degetele relaxate lovesc aproape de margine, ca un bici, și revin imediat. Sunetul este ascuțit, cu „pocnet”.</p>
<ul><li>Încheietura rămâne moale; forța vine din viteza mâinii, nu din apăsare.</li><li>Folosește-l rar, ca accent, de pildă la finalul unei fraze.</li><li>Dacă te doare mâna, oprește-te: slap-ul corect nu doare.</li></ul>`,
      demo(el) { const i = instrument({ keys: true }); i.api.setStroke('s'); el.append(h('div.stage', i)); } },
    { id: 'alternare', title: 'Alternarea mâinilor', level: 2, minutes: 9,
      html: `<p>Baza ritmului pe bongo este alternarea: stânga, dreapta, stânga, dreapta, în optimi. Cele două mâini au aceeași forță, iar tobele nu schimbă mâna: stânga cântă macho, dreapta cântă hembra.</p>
<p>Pornește pulsul lent și cântă „St Dr St Dr” cu loviturile închise pe macho și deschise pe hembra. Când ți se pare ușor, urcă tempoul cu 5 BPM.</p>
<p class="small muted">Numărătoare: <b>1 și 2 și 3 și 4 și</b>; stânga pe numere, dreapta pe „și”.</p>`,
      demo(el) { const i = instrument({ keys: true }); el.append(h('div.stage', i, S.ui.metronome({ bpm: 60, beats: 4 }), h('p.small.muted', 'Pulsul se aude pe timp; tu cântă două lovituri pe timp (stânga–dreapta).'))); } },
    { id: 'martillo', title: 'Martillo – ciocanul', level: 2, minutes: 10,
      html: `<p><b>Martillo</b> („ciocan”) este ritmul de bază al bongoului în stilul cubanez: optimi continue, cu mâinile alternând între cele două tobe, ca două ciocane.</p>
<p>Varianta de mai jos este <b>simplificată</b>: macho închis pe timp (stânga) și hembra deschis pe „și” (dreapta). Versiunile reale au accente și variații mai bogate, pe care le înveți cel mai bine cu un profesor.</p>
<ul><li>Începe la 60 BPM.</li><li>Ascultă cum macho „bate” și hembra „răspunde”.</li><li>Poți adăuga un slap pe ultimul „și”.</li></ul>`,
      demo(el) { el.append(h('div.stage', seq({ steps: 8, presets: ['martillo', 'slap', 'respiratie', 'gol'], start: 'martillo', bpm: 65 }))); } },
    { id: 'clopot', title: 'Dialog și clopotul', level: 3, minutes: 9,
      html: `<p>Un cântăreț de bongo (<i>bongosero</i>) nu cântă doar martillo. Frazele alternează între macho și hembra ca într-o conversație: o întrebare pe macho, un răspuns pe hembra.</p>
<p>În muzica cubaneză de tip son, în partea de montuno, bongoserul trece de obicei la <i>campana</i> (clopotul de mână). Aici clopotul este doar un ghid de tempo, nu o redare a stilului.</p>
<p>Încearcă „Dialog macho–hembra”, apoi schimbă loviturile după gust și adaugă clopotul în ultimul rând.</p>`,
      demo(el) { el.append(h('div.stage', seq({ steps: 8, presets: ['dialog', 'clopot', 'bas', 'gol'], start: 'dialog', bpm: 70 }))); } },
    { id: 'piesa', title: 'Prima piesă: studii originale', level: 3, minutes: 12,
      html: `<p>Nu există o melodie „de bongo” din domeniul public pe care să o cânți ca pe una de flaut. Ai în schimb trei <b>studii originale</b> de două măsuri, scrise pentru acest curs. Vezi și tabul „Piese”.</p>
<ol><li>Studiul 1: martillo continuu, cu un slap în final.</li><li>Studiul 2: întrebare pe macho, răspuns pe hembra.</li><li>Studiul 3: martillo cu clopot ghid.</li></ol>
<p>Plan: 5 minute încălzire (deschis, închis), 10 minute martillo cu pulsul, apoi un studiu. Urcă tempoul cu 5 BPM doar când îl cânți curat de trei ori la rând.</p>`,
      demo(el) { el.append(h('div.stage', seq({ steps: 16, presets: ['s1', 's2', 's3'], start: 's1', bpm: 70 }))); } },
  ];

  /* ---------- tabs ---------- */
  function tabCanta(el) {
    el.append(h('div.stage', h('div.eyebrow', 'Bongo virtual'), instrument({ keys: true, flipBtn: true })),
      h('p.small.muted', 'Atinge tobele (sau folosește tastele) și alege tehnica. Mâna stângă este pe macho (cea mică), dreapta pe hembra (cea mare), dacă nu inversezi.'));
  }
  function tabAntrenament(el) { gameRecun(el); gameSecv(el); }
  function tabRitmuri(el) {
    el.append(h('div.stage', h('div.eyebrow', 'Ritmuri de bază'), seq({ steps: 8, presets: ['martillo', 'pas', 'dialog', 'respiratie', 'slap', 'bas', 'clopot', 'gol'], start: 'martillo', bpm: 70 })),
      h('p.note', 'Ritmurile sunt simplificate, pentru exersat. Variațiile și accentele reale se învață cu un profesor.'));
  }
  function tabPiese(el) {
    el.append(h('div.stage', h('div.eyebrow', 'Studii originale (2 măsuri)'), seq({ steps: 16, presets: ['s1', 's2', 's3', 'gol'], start: 's1', bpm: 70 })),
      h('p.note', 'Aceste studii sunt compoziții originale pentru curs, nu piese tradiționale. Poți edita orice căsuță și le poți face ale tale.'));
  }
  function tabTehnici(el) {
    const grid = h('div.grid');
    ORDER.forEach((k) => grid.append(h('div.card', h('div.eyebrow', ST[k].ab + ' · ' + ST[k].ro), h('p.small', ST[k].how),
      h('div.row', listen('Macho', () => hit('macho', k)), listen('Hembra', () => hit('hembra', k))))));
    const row = (a, b, c) => h('tr', h('th', a), h('td', b), h('td', c));
    el.append(grid, h('div.card', h('h3', 'Bongo față de conga'),
      h('div.scroll-x', h('table.bongo-cmp', h('tr', h('th', ''), h('th', 'Bongo'), h('th', 'Conga')),
        row('Formă', 'Două tobe mici unite printr-o bară', 'Una–trei tobe înalte, separate'),
        row('Poziție', 'Între genunchi, pe scaun', 'Pe stativ sau pe podea, înclinate'),
        row('Dimensiune', 'Cca 18 și 21 cm diametru', 'Peste 25 cm diametru'),
        row('Sunet', 'Ascuțit, scurt, cu accente de degete', 'Mai grav, cu rezonanță mai lungă'),
        row('Mișcare', 'Mică, rapidă, din degete și încheietură', 'Mai ampla, mână întreagă'),
        row('Rol tipic', 'Martillo, dialog macho–hembra, clopot', 'Tumbao, marcare, solo'))),
      h('p.small.muted', 'Dimensiunile sunt aproximative și variază între producători. Rolurile sunt descrise în linii mari.')),
      h('div.card', h('h3', 'Notația folosită aici'), h('p.bongo-diag', 'D = deschis · Î = închis · S = slap · B = bas · P = palmă · × = clopot'),
        h('p.small.muted', 'St = mâna stângă (macho), Dr = mâna dreaptă (hembra). Optimile se numără „1 și 2 și 3 și 4 și”.')));
  }

  css();
  S.register({
    id: 'bongo', name: 'Bongo', family: 'Percuție',
    tagline: 'Două tobe mici între genunchi: ritmul ascuțit al Cubei.',
    intro: 'Bongo se cântă cu degetele și palma pe două tobe mici, macho (ascuțită) și hembra (plină). Învață loviturile, apoi ritmul martillo și dialogul dintre cele două tobe.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabCanta },
      { id: 'antrenament', label: 'Antrenament', render: tabAntrenament },
      { id: 'ritmuri', label: 'Ritmuri', render: tabRitmuri },
      { id: 'piese', label: 'Piese', render: tabPiese },
      { id: 'tehnici', label: 'Tehnici', render: tabTehnici },
    ],
  });
})();
