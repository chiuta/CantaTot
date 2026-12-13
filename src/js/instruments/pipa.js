/* SPDX-License-Identifier: Apache-2.0 */
/* Pipa (lăuta chinezească cu 4 coarde) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date ---------- */
  // Coarde de la cea groasă la cea subțire: La2 Re3 Mi3 La3 (acordaj standard, simplificat).
  const STR = [
    { m: 45, nm: 'La grav', en: 'A2' }, { m: 50, nm: 'Re', en: 'D3' },
    { m: 52, nm: 'Mi', en: 'E3' }, { m: 57, nm: 'La acut', en: 'A3' },
  ];
  const NF = 13; // poziții 0..12 (jumătăți de ton) — simplificare: pipa reală are lunete cu spațiere neegală
  const ro = (m) => M.ro(m).replace(/\d+$/, '');
  const full = (m) => ro(m) + ' (' + M.name(m).replace(/\d+$/, '').replace('#', '♯') + ')';
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const hz = (m, c) => 440 * Math.pow(2, (m - 69 + (c || 0) / 100) / 12);

  /* ---------- CSS ---------- */
  if (!document.getElementById('pipa-css')) {
    const st = document.createElement('style'); st.id = 'pipa-css';
    st.textContent = `
.pipa-board{display:flex;flex-direction:column;gap:4px;min-width:600px}
.pipa-row{display:grid;grid-template-columns:62px repeat(${NF},1fr);gap:3px;align-items:center}
.pipa-lab{font-size:.78rem;color:#9db0aa;font-weight:600}
.pipa-cell{position:relative;min-height:44px;border:1px solid var(--stage-line);background:#1d2b28;color:var(--stage-ink);border-radius:6px;font-size:.72rem;cursor:pointer;padding:0;touch-action:none;user-select:none}
.pipa-cell:hover{border-color:#e0a443}
.pipa-cell.open{background:#26372f}
.pipa-cell.pent{box-shadow:inset 0 0 0 1px #6fc3ac}
.pipa-cell.hit{background:#e0a443;color:#14201e}
.pipa-cell.cur{outline:3px solid #e0a443}
.pipa-hdr .pipa-lab{text-align:center}
.pipa-wide{min-width:0}
.pipa-big{font-family:var(--font-display);font-size:1.6rem;font-weight:800}
.pipa-mini{display:flex;gap:8px;flex-wrap:wrap}
.pipa-mini .btn{min-width:64px}
.pipa-tab{font-family:ui-monospace,monospace;font-size:.9rem;white-space:pre;overflow-x:auto}
`;
    document.head.appendChild(st);
  }

  /* ---------- sunet ---------- */
  const live = new Set(), timers = new Set(), ivs = new Set();
  function cleanup() { timers.forEach(clearTimeout); timers.clear(); ivs.forEach(clearInterval); ivs.clear(); live.forEach((v) => { try { v.stop(); } catch (e) {} }); live.clear(); }
  function arm() { S.onLeave(cleanup); }
  function later(fn, ms) { arm(); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function every(fn, ms) { arm(); const id = setInterval(fn, ms); ivs.add(id); return id; }
  function stopEvery(id) { clearInterval(id); ivs.delete(id); }

  function pluck(m, o) {
    o = o || {}; const f = hz(m, o.cents), g = o.gain == null ? 0.5 : o.gain, when = o.when || 0;
    A.pluck(f, { when, dur: o.dur || 1.8, gain: g, bright: 0.75 });
    A.noise({ when, dur: 0.015, gain: 0.03 * g * 2, filter: 'bandpass', freq: 3200, q: 1 }); // atacul plectrului
  }
  function bendVoice(m, g) {
    arm();
    const v = A.tone(hz(m), { partials: [1, 0.5, 0.3, 0.18, 0.1, 0.05], attack: 0.004, sustain: 0.05, decay: 2.2, dur: null, release: 0.3, cutoff: 4500, gain: g || 0.3 });
    live.add(v);
    return { set(c) { v.setFreq(hz(m, c), 0.03); }, stop() { try { v.stop(); } catch (e) {} live.delete(v); } };
  }
  function seqPlay(seq, bpm, cb, done) {
    let t = 0; const beat = 60 / bpm;
    seq.forEach((n, k) => {
      later(() => { if (n.s != null) { pluck(STR[n.s].m + n.f, { gain: 0.5 }); } cb && cb(k, n); }, t * beat * 1000);
      t += n.b;
    });
    later(() => done && done(), t * beat * 1000);
  }
  function flash(el) { el.classList.add('hit'); later(() => el.classList.remove('hit'), 220); }

  /* ---------- gamă pentatonică La minor (La Do Re Mi Sol) ---------- */
  const PENT = new Set([9, 0, 2, 4, 7]);
  const isPent = (m) => PENT.has(m % 12);

  /* ---------- tastatura / panoul principal ---------- */
  function board(opts) {
    opts = opts || {};
    const root = h('div.pipa-board');
    const cells = [];
    root.appendChild(h('div.pipa-row.pipa-hdr', h('div.pipa-lab', 'poziția'), ...Array.from({ length: NF }, (_, i) => h('div.pipa-lab', i === 0 ? 'liber' : String(i)))));
    for (let s = 3; s >= 0; s--) {
      const row = h('div.pipa-row', h('div.pipa-lab', (s + 1) + ' · ' + STR[s].nm));
      for (let f = 0; f < NF; f++) {
        const m = STR[s].m + f;
        const c = h('button.pipa-cell' + (f === 0 ? '.open' : '') + (opts.pent !== false && isPent(m) ? '.pent' : ''), { type: 'button', 'aria-label': STR[s].nm + ' poziția ' + f + ': ' + full(m), title: full(m) }, ro(m));
        c.addEventListener('pointerdown', (e) => { e.preventDefault(); opts.onPress && opts.onPress(s, f, c, e); });
        cells.push({ s, f, el: c });
        row.appendChild(c);
      }
      root.appendChild(row);
    }
    root.cells = cells;
    root.cell = (s, f) => cells.find((x) => x.s === s && x.f === f).el;
    return root;
  }

  // modul de joc: ciupit / rulare / bend
  function playground() {
    let mode = S.store.get('pipa.mode', 'ciupit');
    const info = h('div.muted.small', '');
    const state = { v: null, iv: null, y0: 0 };
    const upd = () => { info.textContent = { ciupit: 'Ciupit: apasă o poziție pentru o notă.', rulare: 'Rulare (lun): ține apăsat, notele se repetă rapid ca un tremolo.', bend: 'Bend: ține apăsat și trage în sus pentru a ridica coarda până la un ton întreg.' }[mode]; };
    const stopAll = () => { if (state.iv) { stopEvery(state.iv); state.iv = null; } if (state.v) { state.v.stop(); state.v = null; } };
    const b = board({
      onPress(s, f, el, e) {
        const m = STR[s].m + f; flash(el); stopAll();
        const release = () => { window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); window.removeEventListener('pointermove', move); stopAll(); };
        const move = (ev) => { if (mode === 'bend' && state.v) { const c = Math.max(0, Math.min(200, (state.y0 - ev.clientY) * 3)); state.v.set(c); } };
        if (mode === 'ciupit') { pluck(m); readout(m); return; }
        if (mode === 'rulare') {
          readout(m); let k = 0; pluck(m, { gain: 0.4, dur: 0.6 });
          state.iv = every(() => { k++; pluck(m, { gain: 0.3 + (k % 2) * 0.05, dur: 0.6 }); }, 70);
        } else { readout(m); state.v = bendVoice(m); state.y0 = e.clientY; }
        window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release); window.addEventListener('pointermove', move);
        S.onLeave(() => { window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); window.removeEventListener('pointermove', move); stopAll(); });
      },
    });
    const out = h('div.pipa-big', '—');
    const readout = (m) => { out.textContent = full(m); };
    const mbtn = ['ciupit', 'rulare', 'bend'].map((k) => h('button.btn', { type: 'button', onclick: () => { mode = k; S.store.set('pipa.mode', k); sync(); } }, { ciupit: 'Ciupit', rulare: 'Rulare', bend: 'Bend' }[k]));
    const sync = () => { mbtn.forEach((x, i) => { const on = ['ciupit', 'rulare', 'bend'][i] === mode; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); upd(); };
    sync();
    return h('div.stage', h('div.row', ...mbtn, out), info, h('div.scroll-x', b),
      h('div.muted.small', 'Contur verde = notele gamei pentatonice La minor (La Do Re Mi Sol). Pozițiile sunt în jumătăți de ton (simplificare).'));
  }

  /* ---------- demo-uri ---------- */
  function demoStrings(el) {
    const st = h('div.stage', h('div.pipa-mini', ...STR.map((s, i) => h('button.btn', { type: 'button', onclick: () => pluck(s.m) }, (i + 1) + '. ' + s.nm))), h('div.muted.small', 'Coarda 1 e cea mai groasă (La grav), coarda 4 cea mai subțire (La acut).'));
    el.appendChild(st);
  }
  function demoTune(el) {
    const out = h('div.pipa-big', 'La–Re–Mi–La');
    el.appendChild(h('div.stage', out, h('div.row',
      h('button.btn.primary', { type: 'button', onclick: () => { STR.forEach((s, i) => later(() => { pluck(s.m); out.textContent = full(s.m); }, i * 700)); } }, 'Ascultă acordajul'),
      h('button.btn', { type: 'button', onclick: () => { pluck(STR[0].m); later(() => pluck(STR[3].m), 700); later(() => { pluck(STR[0].m, { gain: 0.35 }); pluck(STR[3].m, { gain: 0.35 }); }, 1500); out.textContent = 'La grav + La acut (octavă)'; } }, 'Octava La–La')),
      h('div.muted.small', 'Coarda 4 (La3) este cu o octavă mai sus decât coarda 1 (La2).')));
  }
  function demoFrets(el) { el.appendChild(playground()); }
  function demoPent(el) {
    const pos = [[0, 0], [0, 3], [0, 5], [0, 7], [0, 10], [1, 7], [1, 10], [2, 8], [2, 10], [3, 5], [3, 7], [3, 10]];
    // La minor pentatonic urcând: La2 Do3 Re3 Mi3 Sol3 La3 Do4 Re4 Mi4 Sol4 — selecție clară pe coardă 1 și 4
    const seq = [[0, 0], [0, 3], [0, 5], [0, 7], [0, 10], [3, 0], [3, 3], [3, 5], [3, 7], [3, 10]].map(([s, f]) => ({ s, f, b: 0.5 }));
    const b = board({ onPress(s, f, c) { flash(c); pluck(STR[s].m + f); } });
    const play = h('button.btn.primary', { type: 'button', onclick: () => { seqPlay(seq, 120, (k, n) => { b.cells.forEach((x) => x.el.classList.remove('cur')); b.cell(n.s, n.f).classList.add('cur'); }, () => b.cells.forEach((x) => x.el.classList.remove('cur'))); } }, 'Ascultă gama (La Do Re Mi Sol…)');
    el.appendChild(h('div.stage', play, h('div.scroll-x', b)));
  }
  function demoLun(el) {
    let bpm = 8, iv = null; const lab = h('span.num', '14 lovituri/s');
    const sl = h('input', { type: 'range', min: 6, max: 20, value: 14, 'aria-label': 'viteza rulării', oninput: () => { lab.textContent = sl.value + ' lovituri/s'; } });
    const stop = () => { if (iv) { stopEvery(iv); iv = null; } };
    const go = (e) => { e.preventDefault(); stop(); pluck(STR[3].m, { gain: 0.4, dur: 0.6 }); iv = every(() => pluck(STR[3].m, { gain: 0.32, dur: 0.6 }), 1000 / sl.value); };
    const btn = h('button.btn.primary', { type: 'button', style: { touchAction: 'none', minWidth: '180px', minHeight: '48px' } }, 'Ține apăsat: rulare La (A)');
    btn.addEventListener('pointerdown', go);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
    S.onLeave(stop);
    el.appendChild(h('div.stage', h('div.row', btn, h('label.field', 'Viteză', sl), lab), h('div.muted.small', 'Rularea reală se face cu degetele mâinii drepte într-o mișcare rapidă și egală; aici simulăm sunetul.')));
  }
  function demoBend(el) {
    let v = null;
    const sl = h('input', { type: 'range', min: 0, max: 200, value: 0, 'aria-label': 'ridicarea coardei în cenți' });
    const out = h('div.pipa-big', 'Mi (E) · 0 cenți');
    const start = () => { if (v) v.stop(); v = bendVoice(STR[2].m); sl.value = 0; out.textContent = 'Mi (E) · 0 cenți'; };
    sl.addEventListener('input', () => { if (!v) start(); v.set(+sl.value); out.textContent = 'Mi (E) · +' + sl.value + ' cenți' + (+sl.value >= 190 ? ' = Fa♯ (F♯)' : ''); });
    S.onLeave(() => { if (v) v.stop(); });
    el.appendChild(h('div.stage', out, h('div.row', h('button.btn.primary', { type: 'button', onclick: start }, 'Ciupește Mi (coarda 3 liberă)'), h('label.field', 'Împinge coarda', sl)),
      h('div.muted.small', '100 de cenți = o jumătate de ton, 200 = un ton întreg.')));
  }
  function demoPiece(el) { el.appendChild(pieceCard(PIECES[0])); }

  /* ---------- piese (motive ORIGINALE) ---------- */
  const P = (s, f, b) => ({ s, f, b });
  const PIECES = [
    { id: 'p1', title: 'Motiv 1 — Ciupit liber', note: 'Motiv original, doar coarde libere.', bpm: 80, seq: [P(0, 0, 1), P(1, 0, 1), P(2, 0, 1), P(3, 0, 1), P(2, 0, 1), P(1, 0, 1), P(0, 0, 2)] },
    { id: 'p2', title: 'Motiv 2 — Pentatonic', note: 'Motiv original în La minor pentatonic.', bpm: 84, seq: [P(3, 0, 1), P(3, 3, 1), P(3, 5, 1), P(3, 7, 1), P(3, 5, 1), P(3, 3, 1), P(3, 0, 2)] },
    { id: 'p3', title: 'Motiv 3 — Urcare și rulare', note: 'Motiv original; ultima notă se poate face cu rulare (lun).', bpm: 72, seq: [P(1, 0, 1), P(1, 2, 1), P(1, 5, 1), P(1, 7, 1), P(3, 3, 1), P(3, 5, 1), P(3, 7, 2), P(3, 10, 3)] },
  ];
  function tabStr(p) { return p.seq.map((n) => (n.s + 1) + ':' + (n.f === 0 ? 'liber' : n.f) + ' (' + n.b + ')').join('  '); }
  function pieceCard(p) {
    const out = h('div.pipa-big', '—');
    const cur = h('div.pipa-tab', tabStr(p));
    let bpm = p.bpm; const lab = h('span.num', bpm + ' bpm');
    const sl = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'tempo', oninput: () => { bpm = +sl.value; lab.textContent = bpm + ' bpm'; } });
    return h('div.stage', h('h3', p.title), h('div.muted.small', p.note), out, h('div.scroll-x', cur),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => seqPlay(p.seq, bpm, (k, n) => { out.textContent = full(STR[n.s].m + n.f); }, () => {}) }, 'Ascultă'), h('label.field', 'Tempo', sl), lab),
      h('div.muted.small', 'Format: coardă:poziție (durata în timpi).'));
  }
  function pieceTab(el) {
    el.appendChild(h('div.note', 'Toate motivele de aici sunt create pentru această școală (originale), nu piese tradiționale. Repertoriul clasic al pipei (de ex. piese de concert) se învață cu un profesor.'));
    PIECES.forEach((p) => el.appendChild(pieceCard(p)));
  }

  /* ---------- antrenament ---------- */
  function trainer(el) {
    // Joc 1: ce notă? Joc 2: care coardă?
    const NAT = [0, 2, 4, 5, 7, 9, 11], NAMES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
    const sc = S.store.get('pipa.rec', { note: 0, coarda: 0 });
    const save = () => S.store.set('pipa.rec', sc);
    const mk = (title, key, gen, answers, ask) => {
      let cur = null, n = 0, ok = 0;
      const fb = h('div.small', ' '), score = h('div.num', ''), rec = h('div.muted.small', '');
      const upd = () => { score.textContent = ok + ' / ' + n; rec.textContent = 'Record: ' + sc[key] + ' răspunsuri corecte într-o sesiune'; };
      const next = () => { cur = gen(); fb.textContent = ' '; play(); };
      const play = () => { if (cur) pluck(cur.m); };
      const btns = answers.map((a) => h('button.btn', { type: 'button', style: { minWidth: '56px', minHeight: '44px' }, onclick: () => { if (!cur) { next(); return; } n++; if (a.id === cur.id) { ok++; fb.className = 'small good'; fb.textContent = 'Corect!'; if (ok > sc[key]) { sc[key] = ok; save(); } } else { fb.className = 'small bad'; fb.textContent = 'Nu: era ' + cur.label; } upd(); later(next, 900); } }, a.label));
      upd();
      return h('div.stage', h('h3', title), h('div.muted.small', ask), h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { if (!cur) next(); else play(); } }, 'Ascultă / repetă'), score), h('div.row', ...btns), fb, rec);
    };
    const g1 = () => { const s = rnd([0, 1, 2, 3]); const cands = []; for (let f = 0; f < 11; f++) { const pc = (STR[s].m + f) % 12; const i = NAT.indexOf(pc); if (i >= 0) cands.push({ f, i }); } const c = rnd(cands); return { m: STR[s].m + c.f, id: NAMES[c.i], label: NAMES[c.i] }; };
    const g2 = () => { const s = rnd([0, 1, 2, 3]); return { m: STR[s].m, id: s, label: (s + 1) + '. ' + STR[s].nm }; };
    el.appendChild(h('div.grid', mk('Ce notă aud?', 'note', g1, NAMES.map((x) => ({ id: x, label: x })), 'Ascultă o notă (octava nu contează) și alege-i numele. Ține minte coardele libere: La, Re, Mi, La.'),
      mk('Care coardă liberă?', 'coarda', g2, STR.map((s, i) => ({ id: i, label: (i + 1) + '. ' + s.nm })), 'Ascultă o coardă liberă și spune care e.')));
  }

  /* ---------- referințe ---------- */
  function refs(el) {
    el.appendChild(h('div.card.prose', { html: `<h3>Acordajul coardelor libere</h3><table><tr><th>Coarda</th><th>Notă</th><th>Notă (internațional)</th></tr>
<tr><td>1 (cea mai groasă)</td><td>La</td><td>A2</td></tr><tr><td>2</td><td>Re</td><td>D3</td></tr><tr><td>3</td><td>Mi</td><td>E3</td></tr><tr><td>4 (cea mai subțire)</td><td>La</td><td>A3</td></tr></table>
<p class="muted small">Acordaj standard, în La–Re–Mi–La; unii profesori și piese folosesc alte înălțimi de referință.</p>` }));
    el.appendChild(h('div.card.prose', { html: `<h3>Tehnici de bază</h3><ul>
<li><b>Ciupire</b> — alternarea mișcărilor în două sensuri cu degetele mâinii drepte.</li>
<li><b>Rulare (lun)</b> — tremolo rapid pe aceeași notă, pentru note lungi și efect expresiv.</li>
<li><b>Bend</b> — împingerea coardei pe lunetă pentru a ridica înălțimea, ca un glissando scurt.</li>
<li><b>Vibrato</b> — mișcare mică a coardei cu mâna stângă.</li></ul>
<p class="muted small">Denumirile chinezești și detaliile de poziționare a degetelor se învață cel mai bine cu un profesor.</p>` }));
    el.appendChild(h('div.card', h('h3', 'Gama La minor pentatonică pe fiecare coardă'),
      h('div.scroll-x', h('table.prose', { style: { borderCollapse: 'collapse', fontSize: '.9rem' } }, h('tr', h('th', 'Coarda'), h('th', 'Poziții (jumătăți de ton)')),
        ...STR.map((s, i) => { const ps = []; for (let f = 0; f < NF; f++) if (isPent(s.m + f)) ps.push(f + ' ' + ro(s.m + f)); return h('tr', h('td', (i + 1) + '. ' + s.nm), h('td', ps.join(' · '))); })))));
  }

  /* ---------- lecții ---------- */
  const L = (id, title, level, minutes, html, demo) => ({ id, title, level, minutes, html, demo });
  const lessons = [
    L('cum', 'Cum arată pipa', 1, 5, '<div class="prose"><p>Pipa este o lăută chinezească cu <b>patru coarde</b>, cu corp în formă de para și gât scurt cu <b>lunete</b> înalte pe care apeși coarda. Se ține aproape vertical, sprijinită pe picior, cu fața spre ascultător.</p><p>Mâna dreaptă ciupește, mâna stângă apasă coardele între lunete.</p></div>', demoStrings),
    L('acord', 'Acordajul La–Re–Mi–La', 1, 6, '<div class="prose"><p>Standardul: coarda 1 La2, coarda 2 Re3, coarda 3 Mi3, coarda 4 La3. Ascultă-le pe rând, apoi cântă-le de la grav la acut.</p><p>Verifică mereu acordajul cu un acordor înainte de a exersa.</p></div>', demoTune),
    L('ciupire', 'Ciupirea coardelor libere', 1, 8, '<div class="prose"><p>Ciupirea se face cu degetele mâinii drepte (de obicei cu unghii false sau plectre). Ciupește pe rând coardele libere, apoi piesa „Motiv 1”.</p><p class="note">Mișcarea exactă a degetelor (în ce sens ciupește fiecare deget) se învață cu un profesor.</p></div>', demoPiece),
    L('pozitii', 'Pozițiile mâinii stângi', 1, 10, '<div class="prose"><p>Mâna stângă apasă coarda lângă lunetă. În tabloul de mai jos, fiecare poziție ridică nota cu un semiton (simplificare — pe pipa reală pozițiile exacte ale lunetelor diferă de cele din această grilă). Încearcă ciupit, rulare și bend.</p></div>', demoFrets),
    L('penta', 'Gama pentatonică La minor', 2, 10, '<div class="prose"><p>Cinci note: La, Do, Re, Mi, Sol. Muzica tradițională chineză folosește mult scări pentatonice. Pe fiecare coardă notele pentatonice sunt marcate cu verde.</p></div>', demoPent),
    L('lun', 'Rularea (lun)', 2, 10, '<div class="prose"><p>Rularea repetă rapid aceeași notă ca un tremolo. Începe lent, cu mișcări egale, și crește treptat viteza. Calitatea contează mai mult decât viteza.</p></div>', demoLun),
    L('bend', 'Bend: ridicarea coardei', 2, 8, '<div class="prose"><p>Împingând coarda lateral peste lunetă, ridici nota. Aici ți-o arătăm ca glisare continuă: de la Mi către Fa♯.</p></div>', demoBend),
    L('ritm', 'Pulsul și ritmul', 2, 8, '<div class="prose"><p>Cântă motivele cu metronomul. Începe lent (60 bpm) și crește cu 4–6 bpm când ești sigur.</p></div>', (el) => { el.appendChild(S.ui.metronome({ bpm: 70, beats: 4 })); }),
    L('piesa', 'Prima piesă: motive originale', 3, 12, '<div class="prose"><p>Ai trei motive scurte originale. Mergi la tabul „Piese” pentru toate; aici o poți asculta pe prima.</p></div>', demoPiece),
  ];

  S.register({
    id: 'pipa', name: 'Pipa', family: 'Coarde',
    tagline: 'Lăuta chinezească cu patru coarde: ciupit, rulare și bend.',
    intro: 'Pipa are patru coarde, lunete înalte și un sunet strălucitor. Începi cu acordajul La–Re–Mi–La, apoi ciupire, rulare (lun) și bend.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render(el) { el.appendChild(playground()); } },
      { id: 'antrenament', label: 'Antrenament', render: trainer },
      { id: 'piese', label: 'Piese', render: pieceTab },
      { id: 'referinte', label: 'Acordaj și tehnici', render: refs },
    ],
  });
})();
