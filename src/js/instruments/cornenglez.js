/* SPDX-License-Identifier: Apache-2.0 */
/* Corn englez — modul pentru „Școala de instrumente”. Un singur fișier, de sine stătător. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('cornenglez-style')) {
    const st = document.createElement('style'); st.id = 'cornenglez-style';
    st.textContent = `
.cornenglez-play { display: grid; grid-template-columns: minmax(0, 190px) minmax(0, 1fr); gap: 20px; align-items: start; }
.cornenglez-read { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.cornenglez-big { font: 800 clamp(2rem, 7vw, 3rem)/1 var(--font-display); color: #e0a443; }
.cornenglez-staff { width: 170px; max-width: 100%; color: var(--stage-ink); }
.cornenglez-staff.lt { color: var(--ink); }
.cornenglez-staff svg { display: block; width: 100%; height: auto; }
.cornenglez-keys { display: grid; grid-template-columns: repeat(auto-fill, minmax(58px, 1fr)); gap: 6px; }
.cornenglez-key { min-height: 52px; padding: 4px 2px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.15; touch-action: none; user-select: none; -webkit-user-select: none; }
.cornenglez-key small { font-weight: 500; opacity: .65; font-size: .7rem; }
.cornenglez-key.sharp { background: #0e1715; }
.cornenglez-key.on { background: #e0a443 !important; border-color: #e0a443 !important; color: #14201e !important; }
.cornenglez-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.cornenglez-chip { border: 1px solid var(--stage-line); border-radius: 7px; min-width: 40px; min-height: 40px; padding: 2px 6px; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: .85rem; }
.cornenglez-chip.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.cornenglez-chip.long { min-width: 64px; }
.cornenglez-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.cornenglez-opts .btn { min-height: 48px; }
.cornenglez-opts .btn.ok { background: #1f4a37; border-color: #5fc391; }
.cornenglez-opts .btn.no { background: #4a2420; border-color: #ef7d70; }
.cornenglez-bar { height: 14px; border-radius: 7px; background: #1d2b28; overflow: hidden; }
.cornenglez-bar > i { display: block; height: 100%; width: 0; background: #e0a443; }
.cornenglez-phase { font: 800 1.5rem var(--font-display); }
.cornenglez-count { font: 800 3rem/1 var(--font-display); font-variant-numeric: tabular-nums; color: #e0a443; }
.cornenglez-wrap { display: flex; gap: 20px; flex-wrap: wrap; align-items: center; }
.cornenglez-wrap > .col { flex: 1 1 240px; min-width: 0; }
.cornenglez-check { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.cornenglez-check label { display: flex; gap: 10px; align-items: flex-start; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); cursor: pointer; min-height: 40px; }
.cornenglez-check input { margin-top: 4px; accent-color: var(--brass); width: 18px; height: 18px; flex: 0 0 auto; }
.cornenglez-tbl { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.cornenglez-tbl .card { align-items: center; text-align: center; padding: 12px 8px; }
.cornenglez-range { position: relative; height: 54px; background: #1d2b28; border-radius: 8px; }
.cornenglez-range i { position: absolute; top: 8px; height: 14px; border-radius: 7px; }
.cornenglez-range i.w { background: #6fc3ac; } .cornenglez-range i.s { top: 30px; background: #e0a443; }
.cornenglez-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px; }
@media (max-width: 700px) { .cornenglez-play { grid-template-columns: minmax(0, 1fr); } }
`;
    document.head.append(st);
  }

  /* ---------- muzică: corn englez în Fa, sună o cvintă perfectă (7 semitonuri) mai jos decât nota scrisă ---------- */
  const SHIFT = 7;
  const LETTER = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'];
  const LIDX = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  const ISSHARP = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  const FLATRO = { 10: 'Si♭' };
  const ro = (m) => FLATRO[((m % 12) + 12) % 12] || M.ro(m);
  const oct = (m) => Math.floor(m / 12) - 1;
  const intl = (m) => { const pc = ((m % 12) + 12) % 12; return (pc === 10 ? 'B♭' : M.name(m, false).replace('#', '♯')) + oct(m); };
  const lab = (m) => ro(m) + oct(m);
  const LOW = M.midi('B3'), HIGH = M.midi('G6'); // ambitus scris uzual (simplificat)
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const rand = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const PART = [1, 0.5, 0.78, 0.38, 0.5, 0.24, 0.3, 0.15, 0.12, 0.07];
  let transposed = S.store.get('cornenglez.transp', true); // true = auzi sunetul real (Fa)
  let vibrato = S.store.get('cornenglez.vib', true);
  const held = new Set();
  const stopAll = () => { held.forEach((n) => n.stop()); held.clear(); };

  // w = nota SCRISĂ (midi). Sunetul real = w - 7, în afară de cazul când o auzi „ca scrisă” (cum ar suna un oboi).
  function voice(w, o = {}) {
    const real = o.written || !transposed ? w : w - SHIFT, f = M.freq(real);
    const cut = Math.min(4200, Math.max(1100, f * 5.5 * (o.bright == null ? 1 : o.bright)));
    const vib = o.vib == null ? vibrato : o.vib;
    return A.tone(f, { partials: PART, cutoff: cut, q: 1.2, gain: o.gain == null ? 0.2 : o.gain, attack: o.attack == null ? 0.06 : o.attack,
      release: 0.15, dur: o.dur === undefined ? 0.6 : o.dur, when: o.when,
      vibrato: vib ? { rate: o.rate || 5.2, depth: o.depth == null ? 16 : o.depth, delay: 0.35 } : null });
  }
  function holdNote(w, o) { S.onLeave(stopAll); const n = voice(w, Object.assign({ dur: null }, o)); held.add(n); return { stop() { n.stop(); held.delete(n); } }; }

  /* ---------- portativ (cheia Sol, notă scrisă) ---------- */
  function staff(light) {
    const box = h('div.cornenglez-staff' + (light ? '.lt' : ''), { 'aria-hidden': 'true' });
    const set = (w) => {
      let s = '<svg viewBox="0 0 170 150" role="img">';
      for (let i = 0; i < 5; i++) s += `<line x1="22" x2="160" y1="${114 - 12 * i}" y2="${114 - 12 * i}" stroke="currentColor" stroke-width="1.2" opacity=".7"/>`;
      s += '<text x="4" y="12" font-size="9" fill="currentColor" opacity=".65" font-family="sans-serif">cheia Sol</text>';
      if (w != null) {
        const pc = ((w % 12) + 12) % 12, step = oct(w) * 7 + LIDX[LETTER[pc]], y = 114 - (step - 30) * 6, x = 92;
        for (let st = 28; st >= step; st -= 2) s += `<line x1="${x - 16}" x2="${x + 16}" y1="${114 - (st - 30) * 6}" y2="${114 - (st - 30) * 6}" stroke="currentColor" stroke-width="1.2"/>`;
        for (let st = 40; st <= step; st += 2) s += `<line x1="${x - 16}" x2="${x + 16}" y1="${114 - (st - 30) * 6}" y2="${114 - (st - 30) * 6}" stroke="currentColor" stroke-width="1.2"/>`;
        if (ISSHARP[pc]) s += `<text x="${x - 24}" y="${y}" font-size="20" fill="currentColor" text-anchor="middle" dominant-baseline="central">♯</text>`;
        s += `<ellipse cx="${x}" cy="${y}" rx="8.5" ry="6" fill="currentColor" transform="rotate(-18 ${x} ${y})"/>`;
      }
      box.innerHTML = s + '</svg>';
    };
    set(null);
    return { el: box, set };
  }

  /* ---------- buton ținut apăsat ---------- */
  function holdBtn(w, kids, o) {
    let n = null;
    const b = h('button.btn', { type: 'button' }, kids);
    const on = () => { if (n) return; n = holdNote(w, o && o.opts); b.classList.add('on'); if (o && o.onDown) o.onDown(w); };
    const off = () => { if (!n) return; n.stop(); n = null; b.classList.remove('on'); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); on(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => b.addEventListener(ev, off));
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); on(); } });
    b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') off(); });
    b.addEventListener('blur', off);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    return b;
  }
  const playOnce = (w, o) => voice(w, Object.assign({ dur: 0.9 }, o));

  /* ---------- comutatoare comune ---------- */
  function toggles() {
    const t1 = h('button.btn', { type: 'button', 'aria-pressed': String(transposed) }), t2 = h('button.btn', { type: 'button', 'aria-pressed': String(vibrato) });
    const paint = () => {
      t1.textContent = transposed ? 'Aud: corn englez (în Fa)' : 'Aud: nota scrisă (ca la oboi)';
      t1.setAttribute('aria-pressed', String(transposed)); t2.textContent = vibrato ? 'Vibrato: pornit' : 'Vibrato: oprit'; t2.setAttribute('aria-pressed', String(vibrato));
    };
    t1.onclick = () => { transposed = !transposed; S.store.set('cornenglez.transp', transposed); paint(); };
    t2.onclick = () => { vibrato = !vibrato; S.store.set('cornenglez.vib', vibrato); paint(); };
    paint();
    return h('div.row', t1, t2);
  }

  /* ---------- tab „Cântă” ---------- */
  const KEYMAP = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75, ';': 76 };
  function renderPlay(el) {
    S.onLeave(stopAll);
    const st = staff(), big = h('div.cornenglez-big', '—'), real = h('div', { style: { fontWeight: 700 } }, 'Apasă o notă'), sub = h('div.muted.small', 'Nota scrisă / nota care sună');
    let gain = 0.2, shift = 0;
    const show = (w) => { big.textContent = ro(w); sub.textContent = 'Scris: ' + lab(w) + ' (' + intl(w) + ')'; real.textContent = 'Sună: ' + lab(w - SHIFT) + ' (' + intl(w - SHIFT) + ')'; st.set(w); };
    const grid = h('div.cornenglez-keys', { role: 'group', 'aria-label': 'Note scrise, de la Si3 la Sol6' });
    const btns = {};
    for (let w = LOW; w <= HIGH; w++) {
      const pc = w % 12, b = holdBtn(w, [h('span', ro(w)), h('small', intl(w))], { opts: { get gain() { return gain; } }, onDown: show });
      b.className = 'btn cornenglez-key' + (ISSHARP[pc] ? ' sharp' : ''); btns[w] = b; grid.append(b);
    }
    // gain dinamic: reconstruiește opts la fiecare apăsare
    const vol = h('input', { type: 'range', min: 8, max: 35, value: 20, 'aria-label': 'Intensitate', class: 'cornenglez-vol', oninput: (e) => { gain = e.target.value / 100; } });
    Object.keys(btns).forEach((w) => { /* gain citit la apăsare prin getter */ });
    const down = new Map();
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || '')) return;
      const base = KEYMAP[e.key.toLowerCase()]; if (base == null || down.has(e.key)) return;
      const w = Math.min(HIGH, Math.max(LOW, base + 12 + shift)); const n = holdNote(w, { gain }); down.set(e.key, n); show(w); btns[w] && btns[w].classList.add('on');
    };
    const ku = (e) => { const n = down.get(e.key); if (!n) return; n.stop(); down.delete(e.key); Object.values(btns).forEach((b) => b.classList.remove('on')); };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); stopAll(); });
    const octRow = h('div.row', h('span.muted.small', 'Octava tastaturii:'),
      h('button.btn', { type: 'button', onclick: () => { shift = Math.max(-12, shift - 12); lb.textContent = shift / 12; } }, '−'), lb_(), h('button.btn', { type: 'button', onclick: () => { shift = Math.min(12, shift + 12); lb.textContent = shift / 12; } }, '+'));
    let lb; function lb_() { lb = h('span.num', '0'); return lb; }
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Corn englez virtual'), toggles()),
      h('div.cornenglez-play', h('div.cornenglez-read', st.el, big, sub, real,
        h('label.field', 'Intensitate', vol)),
      h('div.col', grid, h('p.muted.small', 'Ține apăsat o notă ca să sune (ca un sunet susținut). Tastatură: rândul a s d f g h j k l ; = Do–Mi, w e t y u o p = diezi. Notele sunt cele SCRISE în partitură (ambitus uzual simplificat: Si3–Sol6); sunetul real este cu o cvintă perfectă mai jos.'), octRow))),
      h('div.note', 'Aceasta nu este o simulare a digitațiilor: nu apeși „degete”, ci alegi nota pe care o citești în partitură. Digitațiile se învață cu profesorul și cu tabelul instrumentului tău.'));
  }

  /* ---------- player de piese ---------- */
  function piecePlayer(notes, opts) {
    opts = opts || {};
    let bpm = opts.bpm || 80, timers = [], playing = false;
    const chips = notes.map(([n, b]) => h('span.cornenglez-chip' + (b >= 2 ? '.long' : ''), { title: n }, ro(M.midi(n)) + (b >= 2 ? ' ' + b : '')));
    const btn = h('button.btn.primary', { type: 'button' }, 'Ascultă');
    const clear = () => { timers.forEach(clearTimeout); timers = []; chips.forEach((c) => c.classList.remove('on')); playing = false; btn.textContent = 'Ascultă'; stopAll(); };
    const play = () => {
      if (playing) { clear(); return; }
      S.onLeave(clear); playing = true; btn.textContent = 'Oprește';
      const t0 = A.now() + 0.1, spb = 60 / bpm; let t = 0;
      notes.forEach(([n, b], i) => {
        const w = M.midi(n), at = t0 + t * spb;
        voice(w, { when: at, dur: b * spb * 0.9, attack: 0.05, gain: 0.2 });
        timers.push(setTimeout(() => { chips.forEach((c) => c.classList.remove('on')); chips[i].classList.add('on'); }, (at - A.now()) * 1000));
        t += b;
      });
      timers.push(setTimeout(clear, (t0 + t * spb - A.now()) * 1000 + 250));
    };
    btn.onclick = play;
    const sl = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; tv.textContent = bpm + ' bpm'; } });
    const tv = h('span.num.small', bpm + ' bpm');
    S.onLeave(clear);
    return h('div.stage', h('div.cornenglez-chips', chips),
      h('div.row', btn, h('label.field', { style: { flexDirection: 'row', alignItems: 'center', gap: '8px' } }, 'Tempo', sl, tv)),
      h('p.muted.small', 'Notele afișate sunt cele SCRISE (Do major). ' + (opts.hint || '')), toggles());
  }

  /* ---------- ton lung (respirație) ---------- */
  function longTone(el) {
    let tm = null, tone = null, running = false, rounds = S.store.get('cornenglez.rounds', 0);
    const phase = h('div.cornenglez-phase', 'Gata de pornire'), count = h('div.cornenglez-count', '0'), bar = h('div.cornenglez-bar', h('i'));
    const done = h('div.muted.small'), tsel = h('select.input', { 'aria-label': 'Durata tonului' }, [6, 10, 15, 20].map((s) => h('option', { value: s, selected: s === 10 }, s + ' secunde')));
    const ref = h('input', { type: 'checkbox', id: 'cornenglez-ref', checked: true });
    const btn = h('button.btn.primary', { type: 'button' }, 'Pornește runda');
    const paintDone = () => { done.textContent = 'Runde complete în total: ' + rounds; };
    paintDone();
    const stop = () => { clearInterval(tm); tm = null; if (tone) { tone.stop(); tone = null; } running = false; btn.textContent = 'Pornește runda'; phase.textContent = 'Gata de pornire'; count.textContent = '0'; bar.firstChild.style.width = '0'; };
    btn.onclick = () => {
      if (running) { stop(); return; }
      S.onLeave(stop); running = true; btn.textContent = 'Oprește';
      const target = +tsel.value, ph = [['Inspiră pe nas, adânc și calm', 3], ['Suflă: ton lung, egal și stabil', target], ['Odihnă: respiră normal', 3]]; let i = 0, t0 = performance.now();
      const enter = () => { phase.textContent = ph[i][0]; t0 = performance.now(); if (i === 1 && ref.checked) tone = voice(M.midi('G4'), { dur: null, gain: 0.14 }); if (i !== 1 && tone) { tone.stop(); tone = null; } };
      enter();
      tm = setInterval(() => {
        const el_ = (performance.now() - t0) / 1000, left = Math.max(0, ph[i][1] - el_);
        count.textContent = Math.ceil(left); bar.firstChild.style.width = Math.min(100, (el_ / ph[i][1]) * 100) + '%';
        if (left <= 0) { if (i === 1) { rounds++; S.store.set('cornenglez.rounds', rounds); paintDone(); } i = (i + 1) % 3; enter(); }
      }, 80);
    };
    el.append(h('div.stage', h('div.cornenglez-wrap', h('div.col', phase, count, bar), h('div.col',
      h('label.field', 'Durata tonului', tsel), h('label.row', ref, h('span', 'Sună o notă de referință (Sol scris) în timpul tonului')), btn, done))));
  }

  /* ---------- tab „Antrenament” ---------- */
  function renderTrain(el) {
    S.onLeave(stopAll);
    const MODES = [['trans', 'Transpunere'], ['citire', 'Citirea notelor'], ['ton', 'Ton lung']];
    let mode = S.store.get('cornenglez.mode', 'trans'); if (!MODES.some((m) => m[0] === mode)) mode = 'trans';
    const body = h('div.col'), tabs = h('div.row', { role: 'group', 'aria-label': 'Exerciții' });
    const draw = () => {
      tabs.innerHTML = ''; MODES.forEach(([k, t]) => tabs.append(h('button.btn', { type: 'button', 'aria-pressed': String(k === mode), onclick: () => { mode = k; S.store.set('cornenglez.mode', k); draw(); } }, t)));
      body.innerHTML = ''; stopAll();
      if (mode === 'ton') { body.append(h('p.muted', 'Fără microfon: aplicația îți dă ritmul respirației, iar tu cânți la instrumentul real. Un ton lung egal este baza controlului trestiei duble.')); longTone(body); } else quiz(body, mode);
    };
    el.append(tabs, body); draw();
  }
  function quiz(box, mode) {
    const key = 'cornenglez.rec.' + mode; let best = S.store.get(key, 0), score = 0, tot = 0, streak = 0, q = null, locked = false;
    const info = h('div.row', { style: { justifyContent: 'space-between' } }), st = staff(), prompt = h('h3'), opts = h('div.cornenglez-opts'), fb = h('div', { style: { minHeight: '1.5em', fontWeight: 700 } });
    const next = h('button.btn.primary', { type: 'button', disabled: true }, 'Următoarea');
    const hear = h('button.btn', { type: 'button' }, 'Ascultă nota');
    const paint = () => { info.textContent = ''; info.append(h('span.num', 'Corecte: ' + score + ' / ' + tot), h('span.num', 'Serie: ' + streak), h('span.num', 'Record serie: ' + best)); };
    const ask = () => {
      locked = false; fb.textContent = ''; fb.className = ''; next.disabled = true;
      const pool = []; for (let w = LOW; w <= M.midi('G5'); w++) if (NAT.includes(w % 12)) pool.push(w);
      let w; do { w = pool[rand(pool.length)]; } while (q && w === q.w && pool.length > 1);
      const ans = mode === 'trans' ? ((w - SHIFT) % 12 + 12) % 12 : w % 12;
      const universe = mode === 'trans' ? [...new Set(pool.map((x) => (x - SHIFT) % 12))] : NAT;
      const choices = shuffle([ans, ...shuffle(universe.filter((x) => x !== ans)).slice(0, 3)]);
      q = { w, ans }; st.set(w);
      prompt.textContent = mode === 'trans' ? 'Nota scrisă este ' + ro(w) + ' (' + intl(w) + '). Ce notă aude publicul?' : 'Ce notă este pe portativ (cheia Sol)?';
      opts.innerHTML = '';
      choices.forEach((c) => opts.append(h('button.btn', { type: 'button', onclick: (e) => answer(c, e.currentTarget) }, c === 10 ? 'Si♭ (B♭)' : M.ro(c) + ' (' + M.name(c, false).replace('#', '♯') + ')')));
    };
    const answer = (c, b) => {
      if (locked) return; locked = true; tot++;
      if (c === q.ans) { score++; streak++; b.classList.add('ok'); fb.textContent = 'Corect!'; fb.className = 'good'; if (streak > best) { best = streak; S.store.set(key, best); } }
      else { streak = 0; b.classList.add('no'); fb.textContent = 'Nu chiar. Răspuns: ' + (q.ans === 10 ? 'Si♭' : M.ro(q.ans)) + (mode === 'trans' ? ' (scris ' + ro(q.w) + ' − cvintă perfectă)' : ''); fb.className = 'bad'; [...opts.children].forEach((x) => { if (x.textContent.indexOf(q.ans === 10 ? 'Si♭' : M.ro(q.ans) + ' (') === 0) x.classList.add('ok'); }); }
      playOnce(q.w); next.disabled = false; paint();
    };
    hear.onclick = () => playOnce(q.w); next.onclick = ask;
    box.append(h('div.stage', info, h('div.cornenglez-wrap', st.el, h('div.col', prompt, opts, fb, h('div.row', hear, next))), toggles()));
    paint(); ask();
  }

  /* ---------- tab „Melodii” ---------- */
  const PIECES = [
    { id: 'oda', t: 'Oda bucuriei (Beethoven), tema', bpm: 84, s: 'Tema din finalul Simfoniei a IX-a, domeniu public. Scrisă în Do major pentru corn englez; sună în Fa major.',
      n: 'E4 1,E4 1,F4 1,G4 1,G4 1,F4 1,E4 1,D4 1,C4 1,C4 1,D4 1,E4 1,E4 1.5,D4 .5,D4 2,E4 1,E4 1,F4 1,G4 1,G4 1,F4 1,E4 1,D4 1,C4 1,C4 1,D4 1,E4 1,D4 1.5,C4 .5,C4 2' },
    { id: 'ah', t: 'Ah! vous dirai-je, maman', bpm: 92, s: 'Melodie populară franceză veche (domeniu public); la noi se știe ca „Steluță”-tip cântec de leagăn. Notă cu notă, simplă.',
      n: 'C4 1,C4 1,G4 1,G4 1,A4 1,A4 1,G4 2,F4 1,F4 1,E4 1,E4 1,D4 1,D4 1,C4 2,G4 1,G4 1,F4 1,F4 1,E4 1,E4 1,D4 2,G4 1,G4 1,F4 1,F4 1,E4 1,E4 1,D4 2,C4 1,C4 1,G4 1,G4 1,A4 1,A4 1,G4 2,F4 1,F4 1,E4 1,E4 1,D4 1,D4 1,C4 2' },
    { id: 'seara', t: 'Cântec de seară (motiv original)', bpm: 60, s: 'Motiv ORIGINAL scris pentru această școală, lent și cantabil, în la minor; exersează legato și frazarea pe o singură respirație pe măsură.',
      n: 'A4 2,C5 1,B4 1,A4 2,G4 1,E4 1,F4 1,E4 1,D4 2,E4 4,A4 2,C5 1,D5 1,E5 2,D5 1,C5 1,B4 1,A4 1,G4 2,A4 4' },
  ];
  const parse = (s) => s.split(',').map((x) => { const [n, b] = x.trim().split(' '); return [n, +b]; });
  function renderPieces(el) {
    el.append(h('p.muted', 'Trei melodii. Prima respirație o iei la semnul de virgulă al frazei: nu cânta pe sufletul rămas.'));
    PIECES.forEach((p) => el.append(h('div.card', h('div.eyebrow', 'Melodie'), h('h3', p.t), h('p.muted.small', p.s), piecePlayer(parse(p.n), { bpm: p.bpm }))));
  }

  /* ---------- tab „Transpunere” (referință) ---------- */
  function renderRef(el) {
    S.onLeave(stopAll);
    const tbl = h('div.cornenglez-tbl');
    for (let pc = 0; pc < 12; pc++) {
      const w = 60 + pc, snd = w - SHIFT;
      tbl.append(h('div.card', h('h3', ro(w)), h('div.muted.small', 'scris ' + intl(w)), h('div', { style: { fontWeight: 700 } }, 'sună ' + ro(snd) + ' (' + intl(snd) + ')'),
        h('div.row', { style: { justifyContent: 'center' } },
          holdBtn(w, 'Corn englez', { opts: { written: false } }), holdBtn(w, 'Ca scris', { opts: { written: true } }))));
    }
    const pct = (m) => ((m - 45) / (96 - 45)) * 100;
    const keys = [['Fa', 'Do'], ['Do', 'Sol'], ['Sol', 'Re'], ['Si♭', 'Fa'], ['Mi♭', 'Si♭'], ['Re', 'La'], ['La', 'Mi']];
    el.append(
      h('div.card', h('h3', 'Regula de aur'), h('p', 'Corn englez în Fa: ce vezi scris, sună cu o cvintă perfectă (7 semitonuri) mai jos. Scrii „în sus” o cvintă ca să obții nota scrisă din cea care trebuie să sune.'),
        h('div.cornenglez-range', { 'aria-label': 'Ambitus scris și ambitus real' },
          h('i.w', { style: { left: pct(LOW) + '%', width: pct(HIGH) - pct(LOW) + '%' }, title: 'Scris' }), h('i.s', { style: { left: pct(LOW - SHIFT) + '%', width: pct(HIGH) - pct(LOW) + '%' }, title: 'Sună' })),
        h('p.muted.small', 'Sus (verde): ambitus scris, aproximativ Si3–Sol6. Jos (auriu): sunetul real, aproximativ Mi3–Do5. Limitele exacte diferă după instrument și interpret (unele modele coboară până la Si♭ scris); simplificare didactică.')),
      h('div.card', h('h3', 'Cele 12 note'), tbl),
      h('div.card', h('h3', 'Tonalitatea'), h('p', 'Partea scrisă pentru corn englez are cu o cvintă mai sus decât tonalitatea reală, adică cu un diez în plus sau cu un bemol în minus în armură.'),
        h('table.prose', h('tr', h('th', 'Tonalitate reală (sună)'), h('th', 'Tonalitate scrisă')), keys.map(([a, b]) => h('tr', h('td', a + ' major'), h('td', b + ' major'))))),
      h('div.card', h('h3', 'Familia oboiului'), h('table.prose', h('tr', h('th', 'Instrument'), h('th', 'Armură / sunet')),
        h('tr', h('td', 'Oboi'), h('td', 'în Do: sună ca scrisul')), h('tr', h('td', 'Oboi d’amore'), h('td', 'în La: sună o terță mică mai jos')), h('tr', h('td', 'Corn englez'), h('td', 'în Fa: sună o cvintă perfectă mai jos'))),
        h('p.muted.small', 'Digitațiile cornului englez sunt foarte asemănătoare cu ale oboiului, dar diagrama exactă a instrumentului tău (clape, trile, alternative) o iei de la profesor sau din tabelul producătorului: nu o inventăm aici.')),
      toggles());
  }

  /* ---------- demo-uri pentru lecții ---------- */
  const checklist = (key, items) => (el) => {
    const saved = S.store.get(key, {});
    el.append(h('ul.cornenglez-check', items.map((t, i) => h('li', h('label', h('input', { type: 'checkbox', checked: !!saved[i], onchange: (e) => { saved[i] = e.target.checked; S.store.set(key, saved); } }), h('span', t))))));
  };
  const pieceDemo = (notes, bpm, hint) => (el) => el.append(piecePlayer(parse(notes), { bpm, hint }));

  function demoCompare(el) {
    S.onLeave(stopAll);
    el.append(h('div.stage', h('p', 'Aceeași notă scrisă: Do (C5). Ascultă diferența dintre un instrument în Do și unul în Fa.'),
      h('div.row', holdBtn(M.midi('C5'), 'Oboi: sună Do5', { opts: { written: true } }), holdBtn(M.midi('C5'), 'Corn englez: sună Fa4', { opts: { written: false } })),
      h('p.muted.small', 'Sună cu 7 semitonuri mai jos; Fa4 este o cvintă perfectă sub Do5.')));
  }
  function demoTimbre(el) {
    S.onLeave(stopAll); let br = 1;
    const sl = h('input', { type: 'range', min: 40, max: 160, value: 100, 'aria-label': 'Luminozitate', oninput: (e) => { br = e.target.value / 100; } });
    el.append(h('div.stage', h('p', 'Sunetul real este mai „întunecat” și mai nazal decât al oboiului. Joacă-te cu luminozitatea.'),
      h('label.field', 'Luminozitate (sintetic)', sl),
      h('div.row', [M.midi('E4'), M.midi('A4'), M.midi('D5')].map((w) => holdBtn(w, ro(w) + ' scris', { opts: { get bright() { return br; } } }))),
      h('p.muted.small', 'Aceasta este o aproximare sintetică, nu o înregistrare a trestiei duble.')));
  }
  function demoBreath(el) { longTone(el); }
  function demoTranspose(el) {
    S.onLeave(stopAll);
    const st = staff(), out = h('div', { style: { fontWeight: 700 } });
    const sel = h('select.input', { 'aria-label': 'Nota scrisă', onchange: () => upd() }, (() => { const o = []; for (let w = LOW; w <= M.midi('G5'); w++) if (NAT.includes(w % 12)) o.push(h('option', { value: w, selected: w === 67 }, lab(w) + ' (' + intl(w) + ')')); return o; })());
    const upd = () => { const w = +sel.value; st.set(w); out.textContent = 'Scris ' + lab(w) + '  →  sună ' + lab(w - SHIFT) + ' (' + intl(w - SHIFT) + ')'; };
    el.append(h('div.stage', h('div.cornenglez-wrap', st.el, h('div.col', h('label.field', 'Nota scrisă', sel), out,
      h('div.row', holdBtn(0, 'x'))))));
    // înlocuiește butonul fals cu butoane dinamice
    const row = el.querySelector('.stage .col .row'); row.innerHTML = '';
    row.append(h('button.btn', { type: 'button', onclick: () => playOnce(+sel.value, { written: true }) }, 'Ca scris'), h('button.btn.primary', { type: 'button', onclick: () => playOnce(+sel.value, { written: false }) }, 'Corn englez (sună real)'));
    upd();
  }
  function demoArt(el) {
    S.onLeave(stopAll);
    const seq = ['C4', 'D4', 'E4', 'F4', 'G4'].map((n) => M.midi(n));
    const go = (name, ratio, att) => h('button.btn', { type: 'button', onclick: () => { const t0 = A.now() + 0.05; seq.forEach((w, i) => voice(w, { when: t0 + i * 0.5, dur: 0.5 * ratio, attack: att, vib: false })); } }, name);
    el.append(h('div.stage', h('p', 'Aceleași cinci note, trei atacuri.'), h('div.row', go('Legato (legat)', 1.02, 0.07), go('Tenuto', 0.85, 0.04), go('Staccato (scurt)', 0.3, 0.02)),
      h('p.muted.small', 'La instrumentele cu trestie dublă, silaba „tu” sau „du” atinge vârful trestiei cu vârful limbii, pe scurt.')));
  }
  function demoVib(el) {
    S.onLeave(stopAll); let rate = 5, depth = 18;
    const r = h('input', { type: 'range', min: 30, max: 80, value: 50, 'aria-label': 'Viteză', oninput: (e) => { rate = e.target.value / 10; } });
    const d = h('input', { type: 'range', min: 0, max: 40, value: 18, 'aria-label': 'Adâncime', oninput: (e) => { depth = +e.target.value; } });
    el.append(h('div.stage', h('div.row', h('label.field', 'Viteză (Hz)', r), h('label.field', 'Adâncime (cenți)', d)),
      h('div.row', holdBtn(M.midi('A4'), 'Ține o notă', { opts: { vib: true, get rate() { return rate; }, get depth() { return depth; } } })),
      h('p.muted.small', 'Un vibrato natural are în jur de 4–7 pulsații pe secundă și este mic. Mai întâi sunet drept, apoi vibrato.')));
  }
  function demoRegisters(el) {
    S.onLeave(stopAll);
    el.append(h('div.stage', h('p', 'Culoarea se schimbă pe ambitus. Note scrise:'),
      h('div.row', ['B3', 'E4', 'C5', 'G5', 'G6'].map((n) => holdBtn(M.midi(n), intl(M.midi(n))))), h('p.muted.small', 'Grav: întunecat, „fumuriu”; mediu: sunetul caracteristic, cald; acut: mai subțire și mai tensionat.')));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'ce-este', title: 'Ce este cornul englez', level: 1, minutes: 6, demo: demoCompare, html:
      `<div class="prose"><p>Cornul englez (în franceză <em>cor anglais</em>, în italiană <em>corno inglese</em>) este un instrument de suflat din lemn cu <strong>trestie dublă</strong>, din familia oboiului. Nu este nici din alamă, nici „corn” în sens de trompă, și nu are legătură clară cu Anglia: originea numelui este discutată, iar explicațiile des repetate rămân incerte.</p>
<p>Seamănă cu un oboi mai mare: tub conic, <strong>bocal</strong> (un tub metalic curbat în care se fixează trestia) și un <strong>clopot în formă de bulb</strong> care rotunjește și întunecă sunetul. Este un instrument <em>transpozitor în Fa</em>: ce citești scris sună cu o cvintă perfectă mai jos.</p>
<p>Are un sunet cald, melancolic, nazal, folosit des pentru melodii lente în orchestră.</p></div>` },
    { id: 'postura', title: 'Postura și ținerea instrumentului', level: 1, minutes: 5, demo: checklist('cornenglez.chk.postura', ['Stai pe scaun cu spatele drept, tălpile pe podea, umerii relaxați.', 'Instrumentul stă în față și ușor în lateral, în unghi, susținut de o curea de gât sau de o coardă, nu de degetul mare singur.', 'Degetele curbate natural, pe centrul orificiilor, mâna stângă sus și dreapta jos.', 'Bocalul ajunge la gură fără să ridici sau să lași capul.', 'Respirația coboară în abdomen, gâtul și falca rămân libere.']), html:
      `<div class="prose"><p>Aliniază capul, coloana și bazinul: instrumentul trebuie să vină la tine, nu tu la el. Greutatea lui o preia în mare parte cureaua, ca să poți mișca degetele liber.</p>
<p>Bifează lista de mai jos după ce ai verificat fiecare punct în oglindă. Poziția exactă a mâinilor și a curelei diferă de la un profesor la altul: urmează indicațiile lui.</p></div>` },
    { id: 'trestia', title: 'Trestia dublă și ambușura', level: 1, minutes: 8, demo: demoTimbre, html:
      `<div class="prose"><p>Sunetul se naște din două lame subțiri de trestie care vibrează una spre alta. Trestia se leagă pe bocal. Ambușura (poziția buzelor) se face cu buzele rulate puțin peste dinți, ca un inel moale în jurul trestiei, ca și cum ai spune „u”.</p>
<ul><li>Trestia se umezește scurt înainte de cântat, ca să vibreze.</li><li>Presiunea buzelor este moale: prea mult strânge sunetul, prea puțin îl face difuz.</li><li>Mai întâi încearcă doar trestia (sau trestia pe bocal) și produci un „ciripit” egal.</li></ul>
<p>Alegerea și ajustarea trestiei sunt aproape o artă: începe cu trestii gata făcute, recomandate de profesor.</p></div>` },
    { id: 'suflul', title: 'Suflul și tonul lung', level: 1, minutes: 8, demo: demoBreath, html:
      `<div class="prose"><p>La cornul englez deschiderea trestiei este foarte mică, deci aerul iese încet și o respirație durează mult. De aceea contează să expiri lent și egal, nu să forțezi.</p>
<ol><li>Inspiră calm, pe nas, 3 secunde.</li><li>Expiră constant pe un ton lung, începând cu 6 secunde și crescând treptat.</li><li>Odihnește-te înainte de runda următoare.</li></ol>
<p>Dacă te amețești, oprește-te și respiră normal. Pe parcurs, aerul rămas în plămâni se „golește”: poți scoate aerul vechi înainte de următoarea inspirație.</p></div>` },
    { id: 'transpunere', title: 'Notă scrisă și notă reală', level: 1, minutes: 10, demo: demoTranspose, html:
      `<div class="prose"><p>Partitura pentru corn englez este scrisă în cheia Sol, la o altă înălțime decât cea reală: un <strong>Do scris sună Fa</strong>, un Sol scris sună Do, un La scris sună Re. Regula: nota care sună este cu o cvintă perfectă (7 semitonuri) mai jos.</p>
<p>Avantajul este că degetele sunt aceleași ca la oboi: citești ca la oboi, dar sună mai grav. Interpretul învață digitația după nota scrisă și lasă calculul compozitorului.</p></div>` },
    { id: 'prima-gama', title: 'Prima gamă: Do major scris', level: 1, minutes: 10, demo: pieceDemo('C4 1,D4 1,E4 1,F4 1,G4 1,A4 1,B4 1,C5 2,B4 1,A4 1,G4 1,F4 1,E4 1,D4 1,C4 2', 80, 'Cântă pe un suflu constant, fără să schimbi presiunea la schimbarea degetelor.'), html:
      `<div class="prose"><p>Gama de Do major scrisă (Do4 până la Do5) sună în Fa major. Începe lent, cu note lungi și degete precise.</p>
<p>Principiul de bază al digitației este cel al oboiului: cu cât acoperi mai multe orificii (cu degetele și cu clapele), cu atât nota este mai gravă. Diagramele exacte, inclusiv clapele de octavă, le iei din tabelul profesorului; aici nu inventăm digitații, doar exersăm gama.</p>
<p>Fii atent la octave: la oboi și la corn englez octava se schimbă prin clape speciale, nu prin suflu mai puternic.</p></div>` },
    { id: 'articulatie', title: 'Articulația: legato și staccato', level: 2, minutes: 8, demo: demoArt, html:
      `<div class="prose"><p>Atacul notei se face cu vârful limbii pe vârful trestiei, ca și cum ai rosti un „tu” scurt. Suflul nu se oprește între note: limba doar „taie” sunetul, aerul curge mai departe.</p>
<ul><li><strong>Legato</strong>: notele sunt legate, fără limbă între ele.</li><li><strong>Tenuto</strong>: ușor separate, cu valoarea plină.</li><li><strong>Staccato</strong>: scurte, cu liniște între ele.</li></ul>
<p>Exersează cu gama de la lecția anterioară în fiecare dintre cele trei stiluri.</p></div>` },
    { id: 'vibrato', title: 'Vibrato și frazare', level: 2, minutes: 8, demo: demoVib, html:
      `<div class="prose"><p>Vibrato-ul este o ușoară ondulare a înălțimii, de obicei produsă din pulsații ale suflului (abdomen/gât, după școala profesorului). Nu se adaugă din prima zi: întâi sunet drept, stabil.</p>
<p>Frazarea înseamnă să conduci o melodie ca pe o propoziție: o direcție, un punct de sosire, o respirație așezată acolo unde ar respira un cântăreț. Cântecul de seară din tabul „Melodii” este bun pentru asta.</p></div>` },
    { id: 'oda', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 10, demo: pieceDemo(PIECES[0].n, 84, 'Rămâi pe aceeași respirație până la sfârșitul fiecărei jumătăți de frază.'), html:
      `<div class="prose"><p>Tema din finalul Simfoniei a IX-a de Beethoven (domeniu public) are note apropiate, perfecte pentru primele frazări. Se scrie în Do major pentru corn englez și sună în Fa major.</p>
<p>Pași: 1) citește numele notelor; 2) fredonează fraza; 3) cântă lent, cu tempo-ul de jos; 4) crește treptat viteza.</p></div>` },
    { id: 'registre', title: 'Registrele cornului englez', level: 2, minutes: 8, demo: demoRegisters, html:
      `<div class="prose"><p>Ambitusul scris uzual merge de la Si3 aproximativ până la Sol6 (variază după instrument și interpret). În registrul grav sunetul este plin și întunecat; în cel mediu este cel mai caracteristic; în cel acut devine mai subțire și cere control.</p>
<p>La trecerea între registre nu schimbi brusc suflul: ajustezi ușor ambușura și aerul, cu ajutorul clapelor de octavă.</p></div>` },
    { id: 'orchestra', title: 'Cornul englez în orchestră', level: 3, minutes: 8, html:
      `<div class="prose"><p>Cornul englez apare des în orchestră pentru momente lirice, cu solo-uri celebre. Poți căuta la ascultare, de exemplu, părți din Simfonia a IX-a „Din Lumea Nouă” de Dvořák (Largo), „Lebăda din Tuonela” de Sibelius, Simfonia în re minor de Franck sau uvertura la opera „Wilhelm Tell” de Rossini. Verifică-le în înregistrări: aici nu reproducem melodiile lor.</p>
<p>Obiceiul bun: ascultă o înregistrare, apoi încearcă să cânți o frază cu aceeași lungime a respirației și același caracter.</p></div>` },
    { id: 'trestie-ingrijire', title: 'Grija pentru trestie și instrument', level: 2, minutes: 6, demo: checklist('cornenglez.chk.grija', ['Atinge trestia doar la bază: vârful este fragil.', 'După cântat, scutură ușor apa din trestie și lasă-o să se usuce, într-o cutie ventilată.', 'Șterge interiorul instrumentului și al clopotului cu o lavetă potrivită.', 'Nu ține instrumentul într-un loc foarte cald sau rece.', 'Cere profesorului să-ți arate cum se ajustează sau se schimbă trestia.']), html:
      `<div class="prose"><p>Trestia este partea cea mai delicată și cea mai consumabilă a instrumentului. Ține la îndemână mai multe trestii, ca să le poți schimba când una obosește.</p><p>Lista de mai jos este generală; detaliile depind de profesor și de producător.</p></div>` },
  ];

  S.register({
    id: 'cornenglez', name: 'Corn englez', family: 'Suflători',
    tagline: 'Oboiul cel grav: sunet cald și melancolic, în Fa.',
    intro: 'Corn englez în Fa: instrument cu trestie dublă și clopot bulbos, scris cu o cvintă perfectă mai sus decât sună. Aici exersezi citirea transpusă, suflul și frazarea.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'melodii', label: 'Melodii', render: renderPieces },
      { id: 'transpunere', label: 'Transpunere', render: renderRef },
    ],
  });
})();
