/* SPDX-License-Identifier: Apache-2.0 */
/* Clarinet bas în Si♭ — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio;

  /* ================= date muzicale ================= */
  const RO = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const INT = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const TRANS = -14;                         // sună o nonă mare sub nota scrisă (octavă + ton)
  const oct = (m) => Math.floor(m / 12) - 1;
  const ro = (m) => RO[m % 12] + oct(m);
  const intl = (m) => INT[m % 12] + oct(m);
  const full = (m) => ro(m) + ' (' + intl(m) + ')';
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* Digitații verificate (note scrise). Clarino = aceeași digitație + clapa de registru (o duodecimă mai sus). */
  const BASE = {
    55: 'T 1 2 3 4 5 6', 57: 'T 1 2 3 4 5', 59: 'T 1 2 3 5', 60: 'T 1 2 3', 62: 'T 1 2', 64: 'T 1', 65: 'T', 67: '', 69: 'A',
  };
  const NOTES = [55, 57, 59, 60, 62, 64, 65, 67, 69, 74, 76, 79, 81, 83, 84];
  const fingerOf = (m) => (m >= 72 ? (BASE[m - 19] || '') + ' R' : BASE[m]).split(' ').filter(Boolean);
  const regOf = (m) => (m >= 72 ? 'clarino' : m >= 67 ? 'gât' : 'chalumeau');
  const REGN = { chalumeau: 'Chalumeau (grav)', 'gât': 'Note de gât (Sol–La)', clarino: 'Clarino (cu clapa de registru)' };

  /* ---------- sunet: partiale impare, tăiat în frecvențe, puțin suflu ---------- */
  const PART = [1, 0, 0.45, 0, 0.28, 0, 0.14, 0, 0.07, 0, 0.04];
  function voice(m, o = {}) {
    const f = hz(m + TRANS);
    if (o.breath !== false) A.noise({ when: o.when, dur: 0.12, gain: 0.03, filter: 'bandpass', freq: 1400, q: 0.8, attack: 0.02 });
    return A.tone(f, Object.assign({ partials: PART, gain: 0.34, attack: 0.05, release: 0.14, cutoff: 1500 + f * 2, q: 0.6, vibrato: o.vib ? { rate: 5, depth: 8, delay: 0.5 } : null }, o));
  }

  /* ---------- CSS ---------- */
  if (!document.getElementById('clarinetbas-css')) {
    const st = document.createElement('style'); st.id = 'clarinetbas-css';
    st.textContent = `
.clarinetbas-keys{display:flex;gap:6px;padding:4px 2px 8px}
.clarinetbas-key{min-width:56px;min-height:64px;flex:0 0 auto;border-radius:10px;border:1px solid var(--stage-line);background:transparent;color:var(--stage-ink);cursor:pointer;font:600 .86rem var(--font-body);padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:none;user-select:none}
.clarinetbas-key small{font-weight:400;opacity:.7;font-size:.7rem}
.clarinetbas-key.cl{background:#1d2b28}
.clarinetbas-key.on,.clarinetbas-key:active{background:#e0a443;color:#14201e;border-color:#e0a443}
.clarinetbas-body{display:flex;gap:18px;flex-wrap:wrap;align-items:center}
.clarinetbas-readout{display:flex;flex-direction:column;gap:4px;min-width:200px;flex:1}
.clarinetbas-readout b{font:600 1.5rem var(--font-display)}
.clarinetbas-diag{width:120px;height:auto;flex:0 0 auto}
.clarinetbas-staff{width:100%;max-width:340px;height:auto;background:var(--surface);border:1px solid var(--line);border-radius:10px}
.clarinetbas-opts{display:flex;flex-wrap:wrap;gap:8px}
.clarinetbas-opts .btn{min-width:56px;min-height:44px}
.clarinetbas-opts .btn.right{border-color:var(--good);background:var(--surface)}
.clarinetbas-opts .btn.wrong{border-color:var(--bad)}
.clarinetbas-tbl{border-collapse:collapse;font-size:.9rem}
.clarinetbas-tbl th,.clarinetbas-tbl td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;white-space:nowrap}
.clarinetbas-tbl tr.sel td{background:var(--brass-soft)}
.clarinetbas-song{display:flex;flex-wrap:wrap;gap:4px}
.clarinetbas-song span{padding:6px 8px;border:1px solid var(--line);border-radius:8px;min-width:40px;text-align:center;font-weight:600}
.clarinetbas-song span.now{background:var(--brass-soft);border-color:var(--brass)}
.clarinetbas-bar{height:10px;border-radius:5px;background:var(--line);overflow:hidden}
.clarinetbas-bar i{display:block;height:100%;width:0;background:var(--brass)}
`;
    document.head.append(st);
  }

  /* ---------- diagramă de digitație (schematică) ---------- */
  function diagram(m) {
    const f = new Set(m == null ? [] : fingerOf(m));
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 120 286'); svg.setAttribute('class', 'clarinetbas-diag'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', m == null ? 'Digitație' : 'Digitația notei ' + full(m));
    const add = (tag, a) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
    const txt = (x, y, t, fill) => { const e = add('text', { x, y, 'text-anchor': 'middle', 'font-size': 11, fill: fill || 'currentColor', 'font-family': 'sans-serif' }); e.textContent = t; };
    add('rect', { x: 52, y: 4, width: 16, height: 276, rx: 8, fill: 'none', stroke: 'currentColor', 'stroke-opacity': .3 });
    const hole = (id, x, y, lab) => { const on = f.has(id); add('circle', { cx: x, cy: y, r: 13, fill: on ? '#e0a443' : 'none', stroke: 'currentColor', 'stroke-width': 2 }); txt(x, y + 4, lab, on ? '#14201e' : null); };
    const key = (id, x, y, lab) => { const on = f.has(id); add('rect', { x: x - 20, y: y - 9, width: 40, height: 18, rx: 9, fill: on ? '#e0a443' : 'none', stroke: 'currentColor', 'stroke-width': 1.5 }); txt(x, y + 4, lab, on ? '#14201e' : null); };
    key('R', 60, 14, 'Reg'); hole('T', 28, 44, 'T'); key('A', 92, 44, 'La');
    hole('1', 60, 80, '1'); hole('2', 60, 114, '2'); hole('3', 60, 148, '3');
    hole('4', 60, 186, '1'); hole('5', 60, 218, '2'); hole('6', 60, 250, '3');
    txt(100, 188, 'mâna', null); txt(100, 200, 'dreaptă', null);
    return svg;
  }
  function fingerText(m) {
    const f = new Set(fingerOf(m)), left = ['1', '2', '3'].filter((k) => f.has(k)).join(' '), right = ['4', '5', '6'].filter((k) => f.has(k)).map((k) => +k - 3).join(' ');
    const parts = [];
    parts.push(f.has('T') ? 'deget mare stâng pe orificiu' : 'degetul mare liber');
    if (f.has('R')) parts.push('clapa de registru (cu degetul mare)');
    if (f.has('A')) parts.push('clapa La (arătător stâng)');
    parts.push('mâna stângă: ' + (left || 'nimic'));
    parts.push('mâna dreaptă: ' + (right || 'nimic'));
    return parts.join(' · ');
  }

  /* ---------- portativ în cheia Sol (doar note naturale) ---------- */
  const LET = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
  const dia = (m) => oct(m) * 7 + LET[m % 12];
  function staff(m) {
    const ns = 'http://www.w3.org/2000/svg', W = 340, H = 150, bot = 110, step = 7;
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'clarinetbas-staff'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Notă scrisă pe portativ, cheia Sol');
    const add = (tag, a) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
    const y = (d) => bot - (d - 30) * step;
    for (let i = 0; i < 5; i++) add('line', { x1: 20, x2: W - 20, y1: bot - i * 2 * step, y2: bot - i * 2 * step, stroke: 'currentColor' });
    const t = add('text', { x: 28, y: 42, 'font-size': 11, fill: 'currentColor', 'font-family': 'sans-serif' }); t.textContent = 'cheia Sol';
    const d = dia(m), cx = W / 2;
    for (let k = 28; k >= d - 1 && k <= 28; k -= 2) if (k >= d) add('line', { x1: cx - 18, x2: cx + 18, y1: y(k), y2: y(k), stroke: 'currentColor' });
    for (let k = 40; k <= d; k += 2) add('line', { x1: cx - 18, x2: cx + 18, y1: y(k), y2: y(k), stroke: 'currentColor' });
    add('ellipse', { cx, cy: y(d), rx: 9, ry: 6.5, fill: 'currentColor', transform: 'rotate(-20 ' + cx + ' ' + y(d) + ')' });
    const up = d < 34;
    add('line', { x1: up ? cx + 8 : cx - 8, x2: up ? cx + 8 : cx - 8, y1: y(d), y2: y(d) + (up ? -3.5 : 3.5) * step, stroke: 'currentColor', 'stroke-width': 1.6 });
    return svg;
  }

  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const noteBtnLabel = (m) => RO[m % 12] + oct(m);

  /* ================= TAB: Cântă ================= */
  function renderPlay(el) {
    const readout = h('div.clarinetbas-readout');
    const diagBox = h('div');
    const row = h('div.clarinetbas-keys');
    const stage = h('div.stage');
    let held = null, heldBtn = null, vib = false;
    const info = (m) => {
      diagBox.replaceChildren(diagram(m));
      readout.replaceChildren(
        h('span.eyebrow', REGN[regOf(m)]),
        h('b', 'Scris: ' + full(m)),
        h('span', 'Sună: ' + full(m + TRANS) + ' (' + Math.round(hz(m + TRANS)) + ' Hz)'),
        h('span.small.muted', fingerText(m)));
    };
    const stopHeld = () => { if (held) { held.stop(); held = null; } if (heldBtn) { heldBtn.classList.remove('on'); heldBtn = null; } };
    const down = (m, b) => { stopHeld(); held = voice(m, { dur: null, vib }); heldBtn = b; b.classList.add('on'); info(m); };
    const keyMap = 'asdfghjkl;'.split('').concat('qwertyu'.split(''));
    const btns = NOTES.map((m, i) => {
      const b = h('button.clarinetbas-key' + (m >= 72 ? '.cl' : ''), { type: 'button', 'aria-label': full(m), title: keyMap[i] ? 'Tastă: ' + keyMap[i].toUpperCase() : '' },
        noteBtnLabel(m), h('small', intl(m)));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); down(m, b); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stopHeld));
      b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(m, b); } });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stopHeld(); });
      row.append(b); return b;
    });
    const onKd = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const i = keyMap.indexOf(e.key.toLowerCase()); if (i >= 0 && i < NOTES.length && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) down(NOTES[i], btns[i]); };
    const onKu = (e) => { const i = keyMap.indexOf(e.key.toLowerCase()); if (i >= 0 && btns[i] === heldBtn) stopHeld(); };
    window.addEventListener('keydown', onKd); window.addEventListener('keyup', onKu);
    S.onLeave(() => { window.removeEventListener('keydown', onKd); window.removeEventListener('keyup', onKu); stopHeld(); });
    const vibBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { vib = !vib; vibBtn.setAttribute('aria-pressed', String(vib)); } }, 'Vibrato ușor');
    info(60);
    stage.append(
      h('div.row', { style: { justifyContent: 'space-between' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Clarinet bas în Si♭'), vibBtn),
      h('div.clarinetbas-body', diagBox, readout),
      h('div.scroll-x', row),
      h('p.small.muted', 'Ține apăsat o clapă ca să cânți. Tastatură: A S D F G H J K L pentru notele din chalumeau și gât; ; Q W E R T pentru clarino. Notele din clarino au fundal mai deschis.'));
    el.append(stage, h('p.note', 'Notele sunt cele scrise în partitură; sunetul real e o nonă mare mai jos (de pildă, Do scris sună Si♭ mai grav). Aici ai doar notele cu digitații sigure; restul gamei (cu semitonuri) se învață cu profesorul și tabela producătorului.'));
  }

  /* ================= TAB: Digitații ================= */
  function renderChart(el) {
    let sel = 60;
    const view = h('div.clarinetbas-body'), tbl = h('tbody');
    const show = () => {
      view.replaceChildren(h('div', diagram(sel)), h('div.clarinetbas-readout', h('span.eyebrow', REGN[regOf(sel)]), h('b', full(sel)), h('span', 'Sună: ' + full(sel + TRANS)), h('span.small.muted', fingerText(sel)),
        h('button.btn', { type: 'button', onclick: () => voice(sel, { dur: 1.4 }) }, 'Ascultă')));
      [...tbl.children].forEach((tr) => tr.classList.toggle('sel', +tr.dataset.m === sel));
    };
    NOTES.forEach((m) => tbl.append(h('tr', { 'data-m': m, style: { cursor: 'pointer' }, onclick: () => { sel = m; show(); } },
      h('td', ro(m)), h('td', intl(m)), h('td', full(m + TRANS)), h('td', regOf(m) === 'clarino' ? 'clarino' : regOf(m) === 'gât' ? 'gât' : 'chalumeau'))));
    el.append(
      h('div.card', h('h3', 'Digitații de bază'), view),
      h('div.card', h('h3', 'Alege o notă'), h('p.small.muted', 'Apasă un rând din tabel. T = degetul mare stâng pe orificiul din spate; Reg = clapa de registru.'),
        h('div.scroll-x', h('table.clarinetbas-tbl', h('thead', h('tr', h('th', 'Scris'), h('th', 'Internațional'), h('th', 'Sună'), h('th', 'Registru'))), tbl))),
      h('div.card', h('h3', 'Ce nu e în tabel'),
        h('p', 'Notele cu diezi și bemoli, notele de sub Sol3 și cele din registrul acut (peste Do6) folosesc clape suplimentare (în special pentru degetele mici), iar digitațiile diferă între modele. Le înveți cu profesorul, după tabela producătorului instrumentului tău.')));
    show();
  }

  /* ================= TAB: Antrenament ================= */
  function renderTrain(el) {
    const modes = [
      { id: 'cit', label: 'Citește nota' },
      { id: 'sun', label: 'Ce sună?' },
      { id: 'dig', label: 'Digitația' },
    ];
    let mode = 'cit', score = 0, tries = 0, streak = 0, q = null;
    const best = () => S.store.get('clarinetbas.best.' + mode, 0);
    const modeRow = h('div.row'), box = h('div.card'), info = h('p.muted.small');
    const names7 = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
    const pool = NOTES.filter((m) => LET[m % 12] != null && [0, 2, 4, 5, 7, 9, 11].includes(m % 12));
    const next = () => {
      q = rand(pool); box.replaceChildren();
      const opts = h('div.clarinetbas-opts'), fb = h('p.small', { 'aria-live': 'polite' }, ' ');
      let answers, correct, prompt;
      if (mode === 'cit') { answers = names7; correct = RO[q % 12]; prompt = [h('p', 'Ce notă scrisă este aceasta? (numele, fără octavă)'), staff(q)]; }
      else if (mode === 'sun') {
        answers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => RO[i]); correct = RO[(q + TRANS + 120) % 12];
        prompt = [h('p', 'Clarinetul bas citește nota de mai jos. Ce notă se aude de fapt?'), staff(q), h('p.small.muted', 'Nota scrisă: ' + full(q) + '. Sună cu o nonă mare mai jos.')];
      } else { answers = names7; correct = RO[q % 12]; prompt = [h('p', 'Ce notă corespunde digitației?'), h('div', diagram(q)), h('p.small.muted', 'Indiciu: ' + REGN[regOf(q)])]; }
      let done = false;
      answers.forEach((a) => {
        const b = h('button.btn', { type: 'button', onclick: () => {
          if (done) return; tries++;
          if (a === correct) { done = true; score++; streak++; b.classList.add('right'); fb.textContent = 'Corect. ' + full(q) + ' scris, sună ' + full(q + TRANS) + '.'; fb.className = 'small good'; voice(q, { dur: 1 });
            if (streak > best()) S.store.set('clarinetbas.best.' + mode, streak); upd(); setTimeout(() => { if (box.isConnected) next(); }, 1600); }
          else { streak = 0; b.classList.add('wrong'); fb.textContent = 'Încă o încercare.'; fb.className = 'small bad'; upd(); }
        } }, a);
        opts.append(b);
      });
      box.append(...prompt, opts, fb);
    };
    const upd = () => { info.textContent = 'Răspunsuri corecte: ' + score + ' din ' + tries + ' încercări · serie curentă: ' + streak + ' · record serie: ' + best(); };
    modes.forEach((m) => { const b = h('button.btn', { type: 'button', 'aria-pressed': String(m.id === mode), onclick: () => { mode = m.id; score = tries = streak = 0; [...modeRow.children].forEach((x, i) => x.setAttribute('aria-pressed', String(modes[i].id === mode))); upd(); next(); } }, m.label); modeRow.append(b); });
    el.append(modeRow, box, info);
    upd(); next();
  }

  /* ================= TAB: Piese ================= */
  /* note scrise; durata în pulsații */
  const SONGS = [
    { id: 'oda', title: 'Oda bucuriei (Beethoven, fragment)', note: 'Domeniu public. Fragment simplificat în Do major, notat după tema celebră.',
      seq: [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, .5], [62, 2]] },
    { id: 'iacob', title: 'Frère Jacques / Fratele Iacob', note: 'Cântec tradițional francez, domeniu public. Cântă-l în canon cu un prieten.',
      seq: [[60, 1], [62, 1], [64, 1], [60, 1], [60, 1], [62, 1], [64, 1], [60, 1], [64, 1], [65, 1], [67, 2], [64, 1], [65, 1], [67, 2],
        [67, .5], [69, .5], [67, .5], [65, .5], [64, 1], [60, 1], [67, .5], [69, .5], [67, .5], [65, .5], [64, 1], [60, 1], [60, 1], [55, 1], [60, 2], [60, 1], [55, 1], [60, 2]] },
    { id: 'steluta', title: 'Ah! vous dirai-je, maman (Twinkle)', note: 'Melodie tradițională franceză, domeniu public. Bună pentru treceri între chalumeau și gât.',
      seq: [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2], [65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2],
        [67, 1], [67, 1], [65, 1], [65, 1], [64, 1], [64, 1], [62, 2], [67, 1], [67, 1], [65, 1], [65, 1], [64, 1], [64, 1], [62, 2]] },
    { id: 'orig', title: 'Motiv original: Valea adâncă', note: 'Motiv original pentru acest curs, pentru sunetul întunecat din chalumeau.',
      seq: [[55, 2], [57, 1], [59, 1], [60, 2], [59, 1], [57, 1], [55, 2], [62, 2], [60, 1], [59, 1], [57, 2], [55, 1], [57, 1], [55, 4]] },
  ];
  function renderSongs(el) {
    let cur = SONGS[0], bpm = 76, timers = [], voices = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; voices.forEach((v) => v.stop()); voices = []; [...disp.children].forEach((x) => x.classList.remove('now')); };
    S.onLeave(stop);
    const sel = h('select.input', { 'aria-label': 'Alege piesa', onchange: () => { stop(); cur = SONGS.find((s) => s.id === sel.value); draw(); } }, SONGS.map((s) => h('option', { value: s.id }, s.title)));
    const disp = h('div.clarinetbas-song'), desc = h('p.small.muted'), label = h('span.num', bpm + ' BPM');
    const draw = () => {
      desc.textContent = cur.note + ' Note scrise; sună o nonă mare mai jos.';
      disp.replaceChildren(...cur.seq.map(([m]) => h('span', { title: full(m) + ', sună ' + full(m + TRANS) }, RO[m % 12])));
    };
    const play = () => {
      stop(); const c = A.now() + 0.1, beat = 60 / bpm; let t = 0;
      cur.seq.forEach(([m, d], i) => {
        const when = c + t * beat;
        voices.push(voice(m, { when, dur: d * beat * 0.92, breath: false }));
        timers.push(setTimeout(() => { [...disp.children].forEach((x, j) => x.classList.toggle('now', j === i)); }, (when - A.now()) * 1000));
        t += d;
      });
      timers.push(setTimeout(stop, (t * beat + 0.3) * 1000));
    };
    const range = h('input', { type: 'range', min: 40, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; label.textContent = bpm + ' BPM'; } });
    el.append(h('div.card', h('label.field', 'Piesa', sel), desc, disp,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: play }, 'Ascultă'), h('button.btn', { type: 'button', onclick: stop }, 'Stop'), range, label),
      h('p.small.muted', 'Cântă-o și tu, în același tempo. Folosește doar notele din chalumeau și gât; așteaptă la fiecare notă să sune plin.')),
      S.ui.metronome({ bpm: 76, beats: 4 }));
    draw();
  }

  /* ================= LECȚII ================= */
  const tonesDemo = (list) => (el) => {
    const row = h('div.row');
    list.forEach(([m, lab]) => row.append(h('button.btn', { type: 'button', onclick: () => voice(m, { dur: 1.3 }) }, lab || noteBtnLabel(m))));
    el.append(h('div.card', h('p.small.muted', 'Apasă pentru a asculta nota scrisă (sună o nonă mare mai jos).'), row));
  };

  const L = [];
  L.push({ id: 'cunoaste', title: 'Cunoaște clarinetul bas', level: 1, minutes: 6,
    html: '<p>Clarinetul bas în Si♭ este cel mai grav clarinet folosit curent în orchestră și în fanfară. Are aceeași construcție de bază ca clarinetul soprano: ambușură cu o singură trestie, tub cilindric și clape sistem Boehm. Diferă prin dimensiuni: un <b>gât metalic curbat</b> care duce la muștiuc și un <b>clopot metalic îndoit în sus</b>.</p><p>Se citește de obicei în cheia Sol, ca și clarinetul soprano, și <b>sună cu o nonă mare mai jos</b> decât nota scrisă (o octavă plus un ton). Sunetul lui e adânc, catifelat, ușor misterios.</p><ul><li>Gât metalic curbat + clopot îndoit</li><li>Trestie simplă pe un muștiuc mare</li><li>Sprijin pe un cui (picior) sau pe curea de gât</li></ul>',
    demo: tonesDemo([[60, 'Do scris'], [64, 'Mi scris'], [67, 'Sol scris']]) });
  L.push({ id: 'pozitie', title: 'Poziția și susținerea instrumentului', level: 1, minutes: 6,
    html: '<p>Instrumentul este greu și lung, așa că nu îl ții doar cu mâinile. Folosește <b>cureaua de gât</b> (în picioare) sau <b>cuiul</b> fixat pe podea (stând pe scaun); alegerea depinde de model și de profesor.</p><ul><li>Stai drept, umerii relaxați, bărbia ușor în jos.</li><li>Instrumentul stă în fața ta, puțin într-o parte; gâtul curbat aduce muștiucul la gură fără să îți cocoșezi spatele.</li><li>Degetele mari susțin și acționează orificiul din spate și clapa de registru; încheieturile rămân drepte.</li><li>Degetele curbate acoperă orificiile cu pulpa, nu cu vârful.</li></ul><p class="note">Nu pui niciodată instrumentul jos pe clopot sau pe clape: rezemă-l pe suportul lui.</p>',
    demo(el) {
      const items = ['Spate drept, umeri relaxați', 'Curea sau cui reglat la înălțimea potrivită', 'Degete curbate, încheieturi drepte', 'Muștiucul vine spre mine, nu mă aplec eu spre el'];
      const key = 'clarinetbas.poz'; let saved = S.store.get(key, []);
      const box = h('div.card', h('p.small.muted', 'Bifează ce ai verificat înainte să cânți.'));
      items.forEach((t, i) => { const c = h('input', { type: 'checkbox', checked: saved.includes(i), onchange: () => { saved = c.checked ? saved.concat(i) : saved.filter((x) => x !== i); S.store.set(key, saved); } }); box.append(h('label.row', c, t)); });
      el.append(box);
    } });
  L.push({ id: 'ambusura', title: 'Ambușura și trestia', level: 1, minutes: 8,
    html: '<p>Ambușura clarinetului: buza de jos este ușor răsfrântă peste dinții de jos, ca o pernă pentru trestie; dinții de sus se sprijină direct pe muștiuc. Colțurile gurii sunt strânse ca într-un cerc în jurul muștiucului, ca atunci când ții un pai.</p><ul><li>Trestia simplă stă pe fața plată a muștiucului, fixată cu ligatura.</li><li>La început alege o trestie moale-medie (de exemplu 2–2½); profesorul te ajută să alegi.</li><li>Umezește trestia în gură înainte de a o monta.</li><li>Obrajii nu se umflă; aerul vine din diafragmă.</li></ul><p>Exercițiu fără instrument: suflă pe o foaie de hârtie ținută în fața ta, constant, 8 secunde.</p>',
    demo(el) {
      const bar = h('div.clarinetbas-bar', h('i')), out = h('span.num', 'Cel mai lung: ' + S.store.get('clarinetbas.breath', 0) + ' s');
      let t0 = 0, raf = 0, v = null;
      const fin = () => { if (!v) return; v.stop(); v = null; cancelAnimationFrame(raf); const s = (performance.now() - t0) / 1000; if (s > S.store.get('clarinetbas.breath', 0)) { S.store.set('clarinetbas.breath', Math.round(s)); out.textContent = 'Cel mai lung: ' + Math.round(s) + ' s'; } bar.firstChild.style.width = '0'; };
      const tick = () => { bar.firstChild.style.width = Math.min(100, ((performance.now() - t0) / 1000) / 20 * 100) + '%'; raf = requestAnimationFrame(tick); };
      const b = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' } }, 'Ține apăsat și numără (ton lung)');
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (v) return; t0 = performance.now(); v = voice(67, { dur: null }); tick(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, fin));
      S.onLeave(fin);
      el.append(h('div.card', h('p.small.muted', 'Ton lung: apasă cât timp ții aerul constant. Bara se umple în 20 de secunde.'), b, bar, out));
    } });
  L.push({ id: 'sunet', title: 'Primul sunet: Sol (gât) deschis', level: 1, minutes: 8,
    html: '<p>Prima notă se face mai întâi doar cu <b>muștiucul și gâtul</b>, apoi cu instrumentul întreg. Cea mai ușoară notă e <b>Sol scris</b> (Sol4), fără niciun deget apăsat; pentru clarinetul bas, Sol4 scris sună Fa3.</p><ol><li>Pune ambușura, trage aer adânc.</li><li>Pronunță în gând „tu”, cu limba atingând vârful trestiei.</li><li>Ține nota 4 timpi, fără să strângi mușchii feței.</li></ol><p>Dacă sunetul „țipă” sau se aud ciripituri, ai prea multă presiune cu buza sau muștiucul e prea înăuntru.</p>',
    demo: tonesDemo([[67, 'Sol4 scris (Fa3)'], [60, 'Do4 scris (Si♭2)']]) });
  L.push({ id: 'chalumeau', title: 'Registrul chalumeau: Sol–Do', level: 1, minutes: 10,
    html: '<p>Notele grave ale clarinetului se numesc <b>chalumeau</b> (după vechiul instrument cu același nume): grave, pline, calde. Se obțin acoperind orificiile treptat, de jos în sus: de la Sol3 (toate orificiile acoperite) până la Do4.</p><table><tr><th>Scris</th><th>Digitație</th></tr><tr><td>Sol3</td><td>T + 1 2 3 + 1 2 3 (dreapta)</td></tr><tr><td>La3</td><td>T + 1 2 3 + 1 2 (dreapta)</td></tr><tr><td>Si3</td><td>T + 1 2 3 + 2 (dreapta, doar mijlociul)</td></tr><tr><td>Do4</td><td>T + 1 2 3 (stânga)</td></tr></table><p>Pe măsură ce ridici degetele, sunetul urcă. Păstrează aerul constant, nu sufla mai tare la note mai grave.</p>',
    demo: tonesDemo([[55], [57], [59], [60]]) });
  L.push({ id: 'gama', title: 'Gama Do major în chalumeau', level: 2, minutes: 10,
    html: '<p>Continuăm: Do4, Re4, Mi4, Fa4 se obțin ridicând pe rând degetele de la mâna stângă (T 1 2 3 → T 1 2 → T 1 → T), apoi Sol4 este fără niciun deget. Cântă gama încet, cu note egale, apoi coboară.</p><ul><li>Atac moale cu „tu”, apoi legato.</li><li>Degetele merg pe orificii fără să bată tare.</li><li>Respiri după frază, nu în mijlocul gamei.</li></ul><p class="note">Sună o nonă mare mai jos: Do scris sună Si♭.</p>',
    demo(el) {
      const seq = [60, 62, 64, 65, 67, 65, 64, 62, 60], row = h('div.clarinetbas-song'); let ts = [];
      seq.forEach((m) => row.append(h('span', RO[m % 12])));
      const stop = () => { ts.forEach(clearTimeout); ts = []; [...row.children].forEach((x) => x.classList.remove('now')); };
      S.onLeave(stop);
      el.append(h('div.card', row, h('button.btn.primary', { type: 'button', onclick: () => { stop(); seq.forEach((m, i) => { ts.push(setTimeout(() => { voice(m, { dur: 0.6 }); [...row.children].forEach((x, j) => x.classList.toggle('now', j === i)); }, i * 650)); }); ts.push(setTimeout(stop, seq.length * 650 + 300)); } }, 'Ascultă gama')));
    } });
  L.push({ id: 'registru', title: 'Notele de gât și clarino', level: 2, minutes: 10,
    html: '<p>După Sol4 vine <b>La4</b> (clapa La, arătătorul stâng). Mai sus intri în <b>clarino</b>: apeși clapa de registru cu degetul mare stâng și păstrezi digitația unei note din chalumeau. Clarinetul „sare” la o <b>duodecimă</b> (octavă plus cvintă), nu la octavă, fiindcă tubul este cilindric, închis la un capăt, și vibrează cu armonicile impare.</p><ul><li>Sol3 + registru dă Re5.</li><li>La3 + registru dă Mi5.</li><li>Do4 + registru dă Sol5.</li></ul><p>Pentru notele dintre La4 și Re5 sunt necesare digitații speciale pe care le înveți cu profesorul.</p>',
    demo: tonesDemo([[55, 'Sol3'], [74, 'Re5'], [57, 'La3'], [76, 'Mi5'], [60, 'Do4'], [79, 'Sol5']]) });
  L.push({ id: 'transpunere', title: 'Transpunerea: scris și sunet', level: 2, minutes: 8,
    html: '<p>Clarinetul bas în Si♭ sună o <b>nonă mare</b> sub nota scrisă (14 semitonuri): Do4 scris → Si♭2 sunet; Re4 → Do3; Mi4 → Re3; Fa4 → Mi♭3; Sol4 → Fa3; La4 → Sol3; Si4 → La3.</p><p>Trucul: gândește-te la un ton mai jos, apoi la încă o octavă mai jos. Ceilalți instrumentiști cântă ce se aude; partitura ta este deja transpusă de compozitor, tu citești doar notele scrise.</p><p>Partiturile mai vechi, germane sau olandeze, notează uneori clarinetul bas în cheia Fa, cu un alt interval de transpunere; verifică pe partitură.</p>',
    demo(el) {
      const out = h('p.small.muted', 'Alege o notă scrisă.'), row = h('div.row');
      [60, 62, 64, 65, 67, 69].forEach((m) => row.append(h('button.btn', { type: 'button', onclick: () => { out.textContent = full(m) + ' scris → sună ' + full(m + TRANS); voice(m, { dur: 1.2 }); } }, RO[m % 12])));
      el.append(h('div.card', row, out));
    } });
  L.push({ id: 'prima', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 12,
    html: '<p>Cântă tema din „Oda bucuriei” de Beethoven (domeniu public) în Do major. Te ajută să treci între Mi4, Fa4, Sol4, Re4, Do4 cu degetele relaxate.</p><p>Mi Mi Fa Sol | Sol Fa Mi Re | Do Do Re Mi | Mi Re Re.</p><p>Întâi în tempo lent, o notă pe bătaie. Respiri la sfârșitul fiecărei fraze. Mergi la tabul <b>Piese</b> pentru audiție.</p>',
    demo(el) { const b = h('button.btn.primary', { type: 'button', onclick: () => S.go('clarinetbas', 'piese') }, 'Deschide piesele'); el.append(h('div.card', b)); } });
  L.push({ id: 'ingrijire', title: 'Îngrijirea instrumentului și rutina zilnică', level: 3, minutes: 8,
    html: '<p>După fiecare sesiune: scoate trestia și lasă-o să se usuce pe un suport; trage o cârpă curată prin tub (și prin gât), șterge muștiucul, usucă tamponul cât se poate și pune instrumentul în cutie. Nu forța clapele și nu pune ulei fără îndrumarea profesorului.</p><p><b>Rutină de 20 de minute:</b> 3 minute ton lung, 5 minute game în chalumeau, 5 minute notele de gât și clarino, 5 minute o piesă, 2 minute reluare ușoară.</p>',
    demo(el) {
      const steps = ['Ton lung (3 min)', 'Game chalumeau (5 min)', 'Gât și clarino (5 min)', 'Piesă (5 min)', 'Reluare (2 min)'];
      const key = 'clarinetbas.rutina'; let saved = S.store.get(key, []);
      const box = h('div.card');
      steps.forEach((t, i) => { const c = h('input', { type: 'checkbox', checked: saved.includes(i), onchange: () => { saved = c.checked ? saved.concat(i) : saved.filter((x) => x !== i); S.store.set(key, saved); } }); box.append(h('label.row', c, t)); });
      el.append(box);
    } });

  S.register({
    id: 'clarinetbas',
    name: 'Clarinet bas',
    family: 'Suflători',
    tagline: 'Registrul chalumeau, sunet adânc și catifelat, cu gâtul curbat.',
    intro: 'Clarinetul bas în Si♭ sună o nonă mare sub nota scrisă. Începe cu ambușura, notele grave din chalumeau și transpunerea, apoi cântă primele melodii.',
    lessons: L,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'digitatii', label: 'Digitații', render: renderChart },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
