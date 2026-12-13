/* SPDX-License-Identifier: Apache-2.0 */
/* Lăută renascentistă — modul de instrument pentru „Școala de instrumente”. De sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Lăuta renascentistă cu 6 cursuri, acordaj „în Sol”. Index 0 = cursul 1 (cel mai subțire/acut), 5 = cursul 6 (cel mai grav).
  const OPEN = [67, 62, 57, 53, 48, 43];            // Sol4 Re4 La3 Fa3 Do3 Sol2
  const CNAME = ['Sol', 'Re', 'La', 'Fa', 'Do', 'Sol'];
  const COCT = [4, 4, 3, 3, 3, 2];
  const MAXF = 8;                                   // tastele afișate: 0–8
  const ro = (m) => M.ro(m);
  const full = (m) => ro(m) + ' (' + M.name(m) + ')';
  const natural = (m) => [0, 2, 4, 5, 7, 9, 11].includes(((m % 12) + 12) % 12);
  const courseLabel = (i) => 'cursul ' + (i + 1);

  // Poziția cea mai comodă (tasta cea mai mică) pentru o notă, în limitele 0–7.
  function pos(midi) {
    let best = null;
    for (let i = 0; i < 6; i++) { const f = midi - OPEN[i]; if (f >= 0 && f <= 7 && (!best || f < best.f)) best = { i, f }; }
    return best;
  }
  // „G3:2” → notă + durată în bătăi
  function seq(src) {
    let t = 0;
    return src.trim().split(/\s+/).map((tok) => {
      const m = /^([A-G][#b]?\d)(?::([\d.]+))?$/.exec(tok), midi = M.midi(m[1]), d = m[2] ? +m[2] : 1, p = pos(midi);
      if (!p) throw new Error('Nota nu se află pe lăută: ' + tok);
      const n = { i: p.i, f: p.f, midi, t, d }; t += d; return n;
    });
  }

  const PIECES = [
    { id: 'scara', title: 'Scara Sol major, pe un singur cors (exercițiu original)', by: 'exercițiu original pentru această școală', bpm: 80,
      src: 'G3 A3 B3 C4 D4 E4 F#4 G4 F#4 E4 D4 C4 B3 A3 G3:2' },
    { id: 'frere', title: 'Frère Jacques (Frate Ioane)', by: 'cântec tradițional francez, în Sol major', bpm: 92,
      src: 'G3 A3 B3 G3 G3 A3 B3 G3 B3 C4 D4:2 B3 C4 D4:2 D4:.5 E4:.5 D4:.5 C4:.5 B3 G3 D4:.5 E4:.5 D4:.5 C4:.5 B3 G3 G3 D3 G3:2 G3 D3 G3:2' },
    { id: 'oda', title: 'Odă bucuriei (temă)', by: 'L. van Beethoven, Simfonia a IX-a (1824), transpusă în Sol major', bpm: 84,
      src: 'B3 B3 C4 D4 D4 C4 B3 A3 G3 G3 A3 B3 B3:1.5 A3:.5 A3:2 B3 B3 C4 D4 D4 C4 B3 A3 G3 G3 A3 B3 A3:1.5 G3:.5 G3:2' },
    { id: 'arpegiu', title: 'Arpegiu pe acordul Sol major (motiv original)', by: 'motiv original pentru această școală', bpm: 76,
      src: 'G2 D3 G3 B3 D4 B3 G3 D3 G2 D3 G3 B3 D4 B3 G3 D3 C3 G3 C4 E4 G4 E4 C4 G3 D3 A3 D4 F#4 A3 F#4 D4 A3 G2:4' },
  ];
  PIECES.forEach((p) => { p.notes = seq(p.src); });
  const piece = (id) => PIECES.find((p) => p.id === id);

  // Acorduri simple, cursurile 1→6; null = nu se cântă. Verificate prin calcul (notele rezultate sunt listate în interfață).
  const CHORDS = [
    { id: 'G', name: 'Sol major', pcs: [7, 11, 2], frets: [0, 0, 2, null, 2, 0] },
    { id: 'C', name: 'Do major', pcs: [0, 4, 7], frets: [0, 2, 3, 2, 0, null] },
    { id: 'D', name: 'Re major', pcs: [2, 6, 9], frets: [null, 0, 0, 1, null, null] },
    { id: 'F', name: 'Fa major', pcs: [5, 9, 0], frets: [null, 3, 0, 0, 0, null] },
    { id: 'Dm', name: 'Re minor', pcs: [2, 5, 9], frets: [2, 0, 0, 0, null, null] },
    { id: 'Am', name: 'La minor', pcs: [9, 0, 4], frets: [2, 2, 0, null, 0, null] },
    { id: 'Em', name: 'Mi minor', pcs: [4, 7, 11], frets: [0, 2, 2, null, 4, null] },
  ];
  const chordNotes = (c) => c.frets.map((f, i) => (f == null ? null : OPEN[i] + f));

  /* ================= sunet ================= */
  const live = [];
  const timers = new Set();
  function stopAll() { live.splice(0).forEach((v) => { try { v.stop(); } catch (e) { /* ignorat */ } }); timers.forEach(clearTimeout); timers.clear(); }
  // Un cors: coarde în unison (2 pentru cursurile 2–3), în octavă la cursurile 4–6 (de obicei așa), cursul 1 simplu.
  function course(i, midi, o = {}) {
    S.onLeave(stopAll);
    const f = M.freq(midi), g = o.gain == null ? 0.42 : o.gain, when = o.when || 0, dur = o.dur || 2.6;
    const mk = (hz, gg) => live.push(A.pluck(hz, { when, dur, gain: gg, bright: 0.55 }));
    if (live.length > 60) live.splice(0, 30);
    if (o.single) { mk(f, g); return; }
    if (i === 0) mk(f, g);
    else if (i < 3) { mk(f * 0.9992, g * 0.62); mk(f * 1.0008, g * 0.62); }
    else { mk(f, g * 0.7); mk(f * 2, g * 0.38); }
  }
  function later(fn, ms) { S.onLeave(stopAll); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); }
  // Cântă o secvență; onStep(k) la fiecare notă; returnează {stop}.
  function play(notes, bpm, onStep, onDone) {
    stopAll();
    const c = A.ctx(), t0 = c.currentTime + 0.1, sp = 60 / bpm;
    notes.forEach((n, k) => {
      course(n.i, n.midi, { when: t0 + n.t * sp, dur: Math.max(1.4, n.d * sp + 1.2) });
      if (onStep) later(() => onStep(k), (n.t * sp + 0.1) * 1000);
    });
    const end = notes[notes.length - 1]; later(() => { if (onDone) onDone(); }, (end.t + end.d) * sp * 1000 + 300);
  }
  function strum(frets, arp) {
    const c = A.ctx(), t0 = c.currentTime + 0.03, gap = arp ? 0.26 : 0.05;
    let k = 0;
    for (let i = 5; i >= 0; i--) if (frets[i] != null) { course(i, OPEN[i] + frets[i], { when: t0 + k * gap, dur: 3 }); k++; }
  }

  /* ================= stil ================= */
  function css() {
    if (document.getElementById('lauta-css')) return;
    document.head.append(h('style', { id: 'lauta-css' }, `
.lauta-board { display: grid; grid-template-columns: 76px repeat(${MAXF + 1}, minmax(44px, 1fr)); gap: 0; min-width: 560px; }
.lauta-board .lauta-lab { font-size: .74rem; color: #9db0aa; display: flex; align-items: center; padding-right: 6px; line-height: 1.15; }
.lauta-board .lauta-fn { font-size: .72rem; color: #9db0aa; text-align: center; padding-bottom: 2px; }
.lauta-cell { position: relative; min-height: 42px; min-width: 40px; background: transparent; border: 0; border-right: 2px solid #3d544e; color: #d9e2dd; font: inherit; font-size: .8rem; cursor: pointer; padding: 0; touch-action: manipulation; }
.lauta-cell::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: ${'1.5'}px; background: #b9a888; opacity: .75; pointer-events: none; }
.lauta-cell.n0 { border-right: 5px solid #e0a443; }
.lauta-cell span { position: relative; z-index: 1; display: inline-block; min-width: 28px; line-height: 24px; border-radius: 12px; background: #1d2b28; }
.lauta-cell:hover span { background: #34493f; }
.lauta-cell.on span { background: #e0a443; color: #14201e; font-weight: 700; }
.lauta-cell.ok span { background: #5bb381; color: #0d1b15; font-weight: 700; }
.lauta-cell.no span { background: #d4604f; color: #fff; font-weight: 700; }
.lauta-cell.hint span { background: #3a2e17; outline: 2px solid #e0a443; }
.lauta-cell:focus-visible { outline: 2px solid #e0a443; outline-offset: -2px; }
.lauta-tabbox { overflow-x: auto; max-width: 100%; padding: 4px 0 8px; }
.lauta-tab { display: inline-flex; align-items: flex-start; gap: 0; min-width: 100%; }
.lauta-tabl { display: flex; flex-direction: column; font-size: .72rem; color: var(--muted); padding-right: 6px; }
.lauta-tabl b, .lauta-tabc div { height: 24px; line-height: 24px; font-weight: 400; }
.lauta-tabc { display: flex; flex-direction: column; min-width: 30px; text-align: center; border-radius: 4px; }
.lauta-tabc div { position: relative; font-variant-numeric: tabular-nums; font-weight: 700; }
.lauta-tabc div::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: var(--muted); opacity: .6; z-index: 0; }
.lauta-tabc div span { position: relative; z-index: 1; background: var(--surface); padding: 0 3px; }
.lauta-tabl .lauta-r { height: 18px; }
.lauta-tabc .lauta-r { height: 18px; line-height: 18px; font-size: .62rem; color: var(--muted); font-weight: 400; }
.lauta-tabc .lauta-r::before { display: none; }
.lauta-tabc.cur { background: var(--brass-soft); }
.lauta-tabc.cur div span { background: var(--brass-soft); }
.lauta-pick { display: flex; flex-wrap: wrap; gap: 8px; }
.lauta-big { font-family: var(--font-display); font-size: 1.6rem; }
.lauta-opts { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 8px; }
.lauta-opts .btn { min-height: 46px; }
.lauta-parts { display: flex; flex-wrap: wrap; gap: 8px; }
.lauta-stat { display: flex; gap: 18px; flex-wrap: wrap; }
.lauta-tbl { border-collapse: collapse; width: 100%; font-size: .92rem; }
.lauta-tbl th, .lauta-tbl td { border-bottom: 1px solid var(--line); padding: 6px 8px; text-align: left; }
.lauta-chordgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }
.lauta-mono { font-family: ui-monospace, Menlo, Consolas, monospace; white-space: pre; line-height: 1.25; font-size: .85rem; }
`));
  }

  /* ================= componente ================= */
  // Grif cu 6 cursuri × tastele 0–8. opts: onpick(i,f,btn), labels: 'note'|'fret'
  function board(opts = {}) {
    css();
    const el = h('div.lauta-board', { role: 'group', 'aria-label': 'Grifa lăutei: cursurile 1–6, tastele 0–8' });
    const cells = [];
    el.append(h('div'));
    for (let f = 0; f <= MAXF; f++) el.append(h('div.lauta-fn', f === 0 ? 'liber' : 'tasta ' + f));
    for (let i = 0; i < 6; i++) {
      el.append(h('div.lauta-lab', ' ' + (i + 1) + ' · ' + CNAME[i]));
      cells[i] = [];
      for (let f = 0; f <= MAXF; f++) {
        const midi = OPEN[i] + f;
        const b = h('button.lauta-cell' + (f === 0 ? '.n0' : ''), { type: 'button', 'aria-label': courseLabel(i) + ', tasta ' + f + ': ' + full(midi) },
          h('span', opts.labels === 'fret' ? String(f) : ro(midi)));
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.focus({ preventScroll: true }); if (opts.onpick) opts.onpick(i, f, b); });
        b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (opts.onpick) opts.onpick(i, f, b); } });
        cells[i][f] = b; el.append(b);
      }
    }
    const api = {
      el: h('div.scroll-x', el), cells,
      clear() { cells.forEach((r) => r.forEach((b) => b.classList.remove('on', 'ok', 'no', 'hint'))); },
      mark(i, f, c) { cells[i][f].classList.add(c); },
      flash(i, f, c, ms) { const b = cells[i][f]; b.classList.add(c); later(() => b.classList.remove(c), ms || 500); },
    };
    return api;
  }

  // Tabulatură: 6 linii (cursul 1 sus). notes = [{i,f,d}] în ordine.
  function dur(d) { return d === 0.5 ? '1/8' : d === 1 ? '1/4' : d === 1.5 ? '1/4.' : d === 2 ? '1/2' : d === 4 ? '1' : String(d); }
  function tabView(notes, opts = {}) {
    css();
    const root = h('div.lauta-tab'), cols = [];
    const lab = h('div.lauta-tabl', h('div.lauta-r', ' '));
    for (let i = 0; i < 6; i++) lab.append(h('b', String(i + 1)));
    root.append(lab);
    notes.forEach((n, k) => {
      const c = h('div.lauta-tabc', { 'aria-label': ro(n.midi) + ', cursul ' + (n.i + 1) + ', tasta ' + n.f }, opts.rhythm === false ? h('div.lauta-r', ' ') : h('div.lauta-r', dur(n.d)));
      for (let i = 0; i < 6; i++) c.append(h('div', i === n.i ? h('span', String(n.f)) : ''));
      if (opts.onclick) { c.style.cursor = 'pointer'; c.addEventListener('click', () => opts.onclick(k)); }
      cols.push(c); root.append(c);
    });
    const box = h('div.lauta-tabbox', root);
    return { el: box, cur(k) { cols.forEach((c, j) => c.classList.toggle('cur', j === k)); if (k >= 0 && cols[k]) { const r = cols[k].offsetLeft, w = box.clientWidth; if (r < box.scrollLeft + 20 || r > box.scrollLeft + w - 50) box.scrollLeft = Math.max(0, r - 40); } } };
  }

  // Player de piesă: selector (opțional), tempo, Ascultă/Stop, tabulatură cu urmărire.
  function piecePlayer(el, ids, startId) {
    css();
    let cur = piece(startId || ids[0]), tv, bpm = S.store.get('bpm.' + cur.id, cur.bpm), playing = false;
    const holder = h('div'), info = h('p.muted.small');
    const btn = h('button.btn.primary', { type: 'button' }, 'Ascultă');
    const bpmOut = h('span.num', String(bpm));
    const bpmIn = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +bpmIn.value; bpmOut.textContent = bpm; S.store.set('bpm.' + cur.id, bpm); } });
    function stop() { stopAll(); playing = false; btn.textContent = 'Ascultă'; if (tv) tv.cur(-1); }
    function load(p) {
      stop(); cur = p; bpm = S.store.get('bpm.' + p.id, p.bpm); bpmIn.value = bpm; bpmOut.textContent = bpm;
      tv = tabView(p.notes, { onclick: (k) => { stop(); const n = p.notes[k]; course(n.i, n.midi); tv.cur(k); } });
      holder.replaceChildren(tv.el); info.textContent = p.by + ' · ' + p.notes.length + ' note';
    }
    btn.onclick = () => {
      if (playing) { stop(); return; }
      playing = true; btn.textContent = 'Oprește';
      play(cur.notes, bpm, (k) => tv.cur(k), () => stop());
    };
    S.onLeave(stop);
    const sel = ids.length > 1 && h('select.input', { 'aria-label': 'Alege piesa', onchange: () => load(piece(sel.value)) }, ...ids.map((id) => h('option', { value: id }, piece(id).title)));
    if (sel) sel.value = cur.id;
    load(cur);
    el.append(h('div.col', { style: { gap: '10px' } }, sel || h('strong', cur.title), h('div.row', btn, h('label.field', { style: { flex: '1', minWidth: '160px' } }, h('span', 'Tempo: ', bpmOut, ' bătăi/min'), bpmIn)), holder, info,
      h('p.muted.small', 'Atinge o coloană din tabulatură ca să auzi nota. Cifrele sunt tastele; liniile sunt cursurile (1 sus).')));
  }

  /* ================= lecții ================= */
  const PARTS = [
    ['Corpul (cutia)', 'Cutia de rezonanță are forma unei jumătăți de pară, construită din multe „coaste” subțiri de lemn lipite una de alta. Din ea vine sunetul cald și delicat al lăutei.'],
    ['Fața și rozeta', 'Fața este o placă subțire de lemn. În ea este tăiată rozeta, un orificiu decorativ lucrat ca o dantelă, prin care sunetul iese din cutie.'],
    ['Puntea', 'Puntea, lipită pe față, ține coardele la capătul dinspre corp. Pe ea se leagă coardele; nu există un „cui” care să le țină, ca la chitară.'],
    ['Gâtul și tastele', 'Tastele sunt bucăți de coardă de intestin legate în jurul gâtului. Pot fi mutate pentru a corecta acordajul. Se apasă cu degetul chiar înaintea tastei, ca la chitară.'],
    ['Cuierarul', 'Cuierarul (locul cheilor) este îndoit aproape în unghi drept spre spate. Cheile sunt de lemn, introduse din părțile laterale.'],
    ['Cursurile', 'Lăuta are cursuri: perechi de coarde acordate împreună și cântate ca una singură. Cursul cel mai acut, cântarea, este adesea o singură coardă.'],
  ];

  const LESSONS = [
    { id: 'intro', title: 'Cunoaște lăuta', level: 1, minutes: 6,
      html: '<p>Lăuta este un instrument cu coarde ciupite, cu corp bombat și gât scurt cu cuierarul îndoit spre spate. A fost foarte răspândită în Europa în perioada Renașterii, pentru muzică solistică, acompaniament de cântec și muzică în grup.</p><p>Sunetul ei este discret, dulce și se stinge repede: se cântă mai ales în încăperi mici, în liniște. De aceea contează mult curățenia fiecărei note.</p><p>Atinge părțile instrumentului ca să afli la ce folosește fiecare:</p>',
      demo(el) {
        css();
        const out = h('div.note', PARTS[0][1]);
        const row = h('div.lauta-parts');
        PARTS.forEach(([t, d], k) => { const b = h('button.btn', { type: 'button', 'aria-pressed': k === 0, onclick: () => { [...row.children].forEach((x, j) => x.setAttribute('aria-pressed', j === k)); out.textContent = d; } }, t); row.append(b); });
        el.append(h('div.col', { style: { gap: '10px' } }, row, out));
      } },
    { id: 'acordaj', title: 'Acordajul în Sol', level: 1, minutes: 8,
      html: '<p>Lăuta renascentistă cu 6 cursuri se acordă adesea „în Sol”. De la cursul cel mai grav la cel mai acut: <b>Sol – Do – Fa – La – Re – Sol</b> (G2 C3 F3 A3 D4 G4).</p><p>Între cursurile vecine sunt cvarte (patru trepte), cu o singură excepție: între cursul 4 (Fa) și cursul 3 (La) este o <b>terță mare</b>. Aceeași schemă o are și vihuela; chitara are o schemă asemănătoare (cvarte și o singură terță mare, dar între alte coarde).</p><p>Înălțimea absolută nu era fixă în epocă; Sol este doar un punct de pornire comod. Verifică acordajul prin tastă: pe cursurile de jos, tasta 5 sună ca și cursul liber următor, iar între cursul 4 și 3 tasta 4 sună ca și La-ul liber.</p>',
      demo(el) {
        const rows = h('div.col', { style: { gap: '8px' } });
        for (let i = 5; i >= 0; i--) {
          const b = h('button.btn', { type: 'button', onclick: () => course(i, OPEN[i], { dur: 3 }) }, 'Cursul ' + (i + 1) + ': ' + CNAME[i] + ' (' + M.name(OPEN[i]) + ')');
          let chk = null;
          if (i > 0) { const fr = i === 3 ? 4 : 5; chk = h('button.btn', { type: 'button', onclick: () => { course(i, OPEN[i] + fr, { dur: 2.2 }); course(i - 1, OPEN[i - 1], { when: A.now() + 1.1, dur: 2.2 }); } }, 'Verifică: tasta ' + fr + ' → cursul ' + i + ' liber'); }
          rows.append(h('div.row', { style: { flexWrap: 'wrap' } }, b, chk));
        }
        el.append(h('div.stage', rows, h('p.muted.small', 'Pentru verificare se aud întâi nota de pe tastă și apoi cursul liber de deasupra: trebuie să sune la fel.')));
      } },
    { id: 'cursuri', title: 'Cursuri duble: unison și octavă', level: 1, minutes: 6,
      html: '<p>Un <b>curs</b> este o pereche de coarde cântate împreună. La lăuta cu 6 cursuri, de obicei cursul 1 este o singură coardă, cursurile 2 și 3 sunt perechi în <b>unison</b> (aceeași notă), iar cursurile grave 4–6 sunt perechi în <b>octavă</b> (una din coarde sună cu o octavă mai sus), pentru claritate în registrul grav.</p><p>Pentru tine, în practică, un curs se apasă și se ciupește ca și cum ar fi o singură coardă. Compară mai jos sunetul unui singur fir cu cel al cursului întreg.</p>',
      demo(el) {
        let c = 3;
        const sel = h('select.input', { 'aria-label': 'Alege cursul', onchange: () => (c = +sel.value) }, ...OPEN.map((m, i) => h('option', { value: i }, 'Cursul ' + (i + 1) + ' — ' + full(m))));
        sel.value = String(c);
        el.append(h('div.col', { style: { gap: '10px' } }, sel, h('div.row', { style: { flexWrap: 'wrap' } },
          h('button.btn', { type: 'button', onclick: () => course(c, OPEN[c], { single: true, dur: 3 }) }, 'Un singur fir'),
          h('button.btn.primary', { type: 'button', onclick: () => course(c, OPEN[c], { dur: 3 }) }, 'Cursul întreg'),
          h('button.btn', { type: 'button', onclick: () => { course(c, OPEN[c], { single: true, dur: 3 }); course(c, OPEN[c], { single: true, dur: 3, when: A.now() + 1.2 }); course(c, OPEN[c], { when: A.now() + 1.2, dur: 3 }); } }, 'Compară ambele')),
          h('p.muted.small', 'Atenție: aici sunetul este sintetizat; la lăuta reală bătăile fine dintre coarde sunt mult mai bogate.')));
      } },
    { id: 'tabulatura', title: 'Citirea tabulaturii', level: 1, minutes: 8,
      html: '<p>Muzica pentru lăută se scria în epocă în <b>tabulatură</b>: nu notează sunetele, ci locul unde pui degetul. Au existat mai multe sisteme istorice (unele cu litere, altele cu cifre); aici folosim un sistem simplu, cu cifre.</p><ul><li>Cele 6 linii sunt cele 6 cursuri; <b>cursul 1</b> (cel mai acut) este linia de sus.</li><li>Cifra de pe linie este tasta: <b>0</b> = curs liber, <b>1</b> = prima tastă etc.</li><li>Semnele mici de deasupra arată durata (1/4 = o bătaie, 1/2 = două bătăi, 1/8 = jumătate de bătaie).</li></ul><p>Atinge o coloană pentru a auzi nota, sau apasă „Ascultă”. Observă că aceeași notă poate fi cântată pe cursuri diferite; noi alegem poziția cea mai comodă.</p>',
      demo(el) { piecePlayer(el, ['scara']); } },
    { id: 'dreapta', title: 'Mâna dreaptă: degetul mare și alternarea', level: 1, minutes: 8,
      html: '<p>Coardele se ciupesc cu degetele mâinii drepte, fără pană. În mare: <b>degetul mare</b> cântă de obicei cursurile grave, iar <b>arătătorul și mijlociul</b> cântă cursurile acute, alternând (p = mare, i = arătător, m = mijlociu).</p><p>Ciupește cu vârful degetului, cu mișcare mică, și lasă mâna să stea liniștită deasupra coardelor. Există mai multe școli de poziție a mâinii (de pildă unde se sprijină degetul mic sau cum stă degetul mare față de celelalte); alege împreună cu un profesor, iar aici reține principiul: mișcări mici, relaxate, alternare i–m.</p><p>Exercițiul de mai jos folosește degetele p–i–m–i pe cursurile 3, 2 și 1; încearcă să cânți și tu odată cu el, apoi singur.</p>',
      demo(el) {
        const notes = [], pat = [[2, 0, "p"], [1, 0, "i"], [0, 0, "m"], [1, 0, "i"]];
        let t = 0;
        for (let r = 0; r < 4; r++) pat.forEach(([i, f]) => { notes.push({ i, f, midi: OPEN[i] + f, t, d: 1 }); t += 1; });
        const lab = h('div.lauta-mono', 'Degete:  ' + [...Array(4)].map(() => 'p i m i').join('  '));
        const holder = h('div'); let tv = tabView(notes, { rhythm: false });
        holder.append(tv.el);
        let on = false;
        const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (on) { stopAll(); on = false; btn.textContent = 'Ascultă'; tv.cur(-1); return; } on = true; btn.textContent = 'Oprește'; play(notes, 90, (k) => tv.cur(k), () => { on = false; btn.textContent = 'Ascultă'; tv.cur(-1); }); } }, 'Ascultă');
        el.append(h('div.col', { style: { gap: '10px' } }, btn, holder, lab, h('p.muted.small', 'Cursurile folosite: 3 (La), 2 (Re), 1 (Sol), 2 (Re), în mod repetat.')));
      } },
    { id: 'stanga', title: 'Mâna stângă și tastele', level: 1, minutes: 8,
      html: '<p>Mâna stângă apasă coardele pe tastele din intestin. Reguli de bază:</p><ul><li>un deget pentru fiecare tastă într-o poziție (arătătorul pe tasta 1, mijlociul pe 2, inelarul pe 3, degetul mic pe 4);</li><li>apasă cu vârful degetului, <b>puțin înaintea tastei</b>, nu pe ea;</li><li>degetul mare stă în spatele gâtului, fără a strânge;</li><li>ridică degetele doar cât e nevoie și ține-le aproape de coarde.</li></ul><p>Pe grif, fiecare cifră de tabulatură este un loc unde apeși. Încearcă: apasă butoanele și vezi numele notei și cifra de tabulatură.</p>',
      demo(el) {
        const info = h('p', { style: { margin: 0 } }, 'Atinge un loc de pe grif.');
        const b = board({ onpick: (i, f) => { const m = OPEN[i] + f; b.clear(); b.mark(i, f, 'on'); course(i, m); info.textContent = full(m) + ' · ' + courseLabel(i) + ', tasta ' + f + (f ? ' · degetul ' + Math.min(f, 4) + ' dacă ești în prima poziție' : ' · curs liber'); } });
        el.append(h('div.stage', b.el, info));
      } },
    { id: 'prima', title: 'Prima melodie: Frère Jacques', level: 1, minutes: 10,
      html: '<p>Prima melodie este un cântec tradițional francez, în Sol major, în domeniul public. Se cântă pe cursurile 3, 2 și 4, cu o coborâre finală pe cursul 5. Citește tabulatura, ascultă, apoi cântă încet, cu degetele alternând (i–m) pe cursurile acute.</p><p>Lucrează pe fraze scurte: câte două măsuri, de cinci ori fără greșeală, apoi mărește tempoul cu 4–5 bătăi pe minut.</p>',
      demo(el) { piecePlayer(el, ['frere']); } },
    { id: 'acorduri', title: 'Primele acorduri și arpegii', level: 2, minutes: 10,
      html: '<p>Un acord se cântă ciupind mai multe cursuri odată (cu degetele) sau pe rând (arpegiu). Pe lăută se evită, de obicei, lovirea tuturor cursurilor cu mâna ca la chitară; se ciupesc doar cele necesare.</p><p>Alege un acord și compară: „Împreună” și „Arpegiu”. Cifrele arată tastele, de la cursul 1 la cursul 6; x înseamnă că cursul nu se cântă.</p>',
      demo(el) {
        let cur = CHORDS[0];
        const out = h('div'), pick = h('div.lauta-pick');
        const draw = () => {
          [...pick.children].forEach((b, k) => b.setAttribute('aria-pressed', CHORDS[k] === cur));
          const tab = [0, 1, 2, 3, 4, 5].map((i) => (i + 1) + '  ' + (cur.frets[i] == null ? 'x' : cur.frets[i])).join('\n');
          out.replaceChildren(h('div.row', { style: { alignItems: 'flex-start', gap: '20px', flexWrap: 'wrap' } },
            h('div', h('div.eyebrow', 'Curs  tastă'), h('div.lauta-mono', tab)),
            h('div.col', { style: { gap: '8px' } }, h('strong.lauta-big', cur.name),
              h('div.muted.small', 'Note: ' + chordNotes(cur).filter((m) => m != null).reverse().map(ro).join(' – ')),
              h('div.row', h('button.btn.primary', { type: 'button', onclick: () => strum(cur.frets, false) }, 'Împreună'), h('button.btn', { type: 'button', onclick: () => strum(cur.frets, true) }, 'Arpegiu')))));
        };
        CHORDS.forEach((c) => pick.append(h('button.btn', { type: 'button', onclick: () => { cur = c; draw(); } }, c.id)));
        el.append(h('div.col', { style: { gap: '12px' } }, pick, out)); draw();
      } },
    { id: 'oda', title: 'Odă bucuriei și ritmul', level: 2, minutes: 12,
      html: '<p>Tema din finalul Simfoniei a IX-a de Beethoven (1824), în domeniul public, mutată în Sol major. Se cântă între Sol3 și Re4, deci în cursurile 4, 3 și 2. Atenție la ritmul „punctat” de la sfârșitul frazelor (o bătaie și jumătate + o jumătate), iar apoi la cele două încheieri diferite: prima lasă fraza „deschisă” (pe La), a doua o „închide” (pe Sol).</p>',
      demo(el) { piecePlayer(el, ['oda']); } },
    { id: 'arpegiu', title: 'Arpegii pe mai multe cursuri', level: 3, minutes: 12,
      html: '<p>Trecerea de la o notă la alta între cursuri depărtate este baza muzicii pentru lăută. În motivul de mai jos (original, scris pentru această școală) bați primul sunet pe cursul grav cu degetul mare, iar restul le cânți cu i și m. Fiecare acord (Sol, Do, Re) se ține apăsat în timpul întregii măsuri.</p><p>Ascultă mai întâi, apoi încetinește și cântă măsură cu măsură.</p>',
      demo(el) { piecePlayer(el, ['arpegiu']); } },
    { id: 'rutina', title: 'Rutina zilnică și îngrijirea instrumentului', level: 2, minutes: 6,
      html: '<p>Coardele de intestin sunt sensibile la căldură și umiditate și își pierd acordajul repede, așa că <b>reacordează lăuta înainte de fiecare sesiune</b> și din când în când pe parcurs. Ferește instrumentul de soare direct și de calorifer; păstrează-l în husă.</p><p>O rutină de 15–20 de minute: acordaj (3 min), exercițiu de mâna dreaptă (3), scara (3), piesa curentă pe fraze (7), o repriză în care cânți piesa întreagă fără oprire (2). Bifează ce ai făcut azi:</p>',
      demo(el) {
        const items = ['Acordaj', 'Mâna dreaptă p–i–m–i', 'Scara Sol major', 'Piesa curentă, pe fraze', 'Piesa întreagă, fără oprire'];
        const day = new Date().toISOString().slice(0, 10), saved = S.store.get('rutina', { day, v: [] });
        const v = new Set(saved.day === day ? saved.v : []);
        el.append(h('div.col', { style: { gap: '6px' } }, ...items.map((t, k) => h('label', { style: { display: 'flex', gap: '10px', minHeight: '40px', alignItems: 'center' } },
          h('input', { type: 'checkbox', checked: v.has(k), onchange: (e) => { e.target.checked ? v.add(k) : v.delete(k); S.store.set('rutina', { day, v: [...v] }); } }), t))));
      } },
  ];

  /* ================= taburi ================= */
  function tabPlay(el) {
    css();
    let mode = S.store.get('labels', 'note');
    const info = h('div', { 'aria-live': 'polite', style: { minHeight: '2.4em' } }, h('span.muted', 'Atinge o poziție de pe grif. Tastatura: Tab pentru a naviga, Enter pentru a cânta.'));
    let b;
    const mk = () => board({ labels: mode, onpick: (i, f) => { const m = OPEN[i] + f; b.flash(i, f, 'on', 450); course(i, m); info.replaceChildren(h('strong.lauta-big', ro(m)), h('span.muted', '  ' + M.name(m) + ' · ' + courseLabel(i) + ', tasta ' + f)); } });
    const holder = h('div');
    const set = (m) => { mode = m; S.store.set('labels', m); b = mk(); holder.replaceChildren(b.el); lab.forEach((x, k) => x.setAttribute('aria-pressed', ['note', 'fret'][k] === m)); };
    const lab = [h('button.btn', { type: 'button', onclick: () => set('note') }, 'Arată notele'), h('button.btn', { type: 'button', onclick: () => set('fret') }, 'Arată tastele')];
    const strumRow = h('div.row', { style: { flexWrap: 'wrap' } },
      h('button.btn', { type: 'button', onclick: () => strum([0, 0, 0, 0, 0, 0], true) }, 'Cursurile libere, în arpegiu'),
      h('button.btn', { type: 'button', onclick: () => strum([0, 0, 0, 0, 0, 0], false) }, 'Toate odată'));
    el.append(h('div.stage', h('div.row', { style: { flexWrap: 'wrap' } }, ...lab), holder, info, strumRow));
    set(mode);
  }

  function tabTrain(el) {
    css();
    const rec = () => S.store.get('rec', { name: 0, find: 0, ear: 0 });
    let mode = 'name', score = 0, tot = 0, streak = 0, q = null, answered = false;
    const stat = h('div.lauta-stat'), area = h('div.col', { style: { gap: '12px' } }), fb = h('div', { 'aria-live': 'polite', style: { minHeight: '1.6em', fontWeight: '600' } });
    const modes = [['name', 'Ce notă este?'], ['find', 'Găsește nota'], ['ear', 'După ureche']];
    const bar = h('div.row', { style: { flexWrap: 'wrap' } });
    function pickNote() { let i, f, m; do { i = Math.floor(Math.random() * 6); f = Math.floor(Math.random() * 8); m = OPEN[i] + f; } while (!natural(m) || (q && q.midi === m)); return { i, f, midi: m }; }
    function statUpd() { stat.replaceChildren(h('span', 'Scor: ', h('b.num', score + '/' + tot)), h('span', 'Serie: ', h('b.num', String(streak))), h('span', 'Record serie: ', h('b.num', String(rec()[mode])))); }
    function result(ok, msg) {
      if (answered) return; answered = true; tot++; if (ok) { score++; streak++; } else streak = 0;
      const r = rec(); if (streak > r[mode]) { r[mode] = streak; S.store.set('rec', r); }
      fb.className = ok ? 'good' : 'bad'; fb.textContent = msg; statUpd();
      nextBtn.disabled = false;
    }
    const nextBtn = h('button.btn.primary', { type: 'button', onclick: () => ask() }, 'Următoarea');
    function ask() {
      stopAll(); q = pickNote(); answered = false; fb.textContent = ''; fb.className = ''; nextBtn.disabled = true; statUpd();
      area.replaceChildren();
      if (mode === 'name') {
        const t = tabView([{ i: q.i, f: q.f, midi: q.midi, d: 1 }], { rhythm: false }); t.cur(0);
        const opts = h('div.lauta-opts');
        ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'].forEach((n) => opts.append(h('button.btn', { type: 'button', onclick: () => result(n === ro(q.midi), n === ro(q.midi) ? 'Corect: ' + full(q.midi) : 'Nu: este ' + full(q.midi) + '.') }, n)));
        area.append(h('p', { style: { margin: 0 } }, courseLabel(q.i) + ', tasta ' + q.f + ' (la lăuta în Sol). Ce notă este?'), t.el, opts, h('button.btn', { type: 'button', onclick: () => course(q.i, q.midi) }, 'Ascultă'));
        course(q.i, q.midi);
      } else {
        const bd = board({ labels: 'fret', onpick: (i, f) => {
          if (answered) return; course(i, OPEN[i] + f);
          const ok = OPEN[i] + f === q.midi;
          if (ok) bd.mark(i, f, 'ok'); else bd.mark(i, f, 'no');
          if (!ok) for (let j = 0; j < 6; j++) for (let k = 0; k <= MAXF; k++) if (OPEN[j] + k === q.midi) bd.mark(j, k, 'hint');
          result(ok, ok ? 'Corect: ' + full(q.midi) : 'Nu. Ai ales ' + full(OPEN[i] + f) + '; locurile corecte sunt marcate.');
        } });
        if (mode === 'find') area.append(h('p', { style: { margin: 0 } }, 'Găsește pe grif: ', h('strong.lauta-big', full(q.midi)), '. Orice poziție cu această înălțime este corectă.'));
        else { area.append(h('p', { style: { margin: 0 } }, 'Ascultă nota și găsește-o pe grif (orice poziție cu aceeași înălțime).'), h('button.btn', { type: 'button', onclick: () => course(q.i, q.midi) }, 'Repetă sunetul')); course(q.i, q.midi); }
        area.append(h('div.stage', bd.el));
      }
    }
    function setMode(m) { mode = m; score = tot = streak = 0; q = null; [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m)); ask(); }
    modes.forEach(([m, t]) => bar.append(h('button.btn', { type: 'button', 'data-m': m, onclick: () => setMode(m) }, t)));
    el.append(h('div.col', { style: { gap: '12px' } }, bar, stat, area, fb, nextBtn));
    setMode('name');
  }

  function tabPieces(el) { piecePlayer(el, PIECES.map((p) => p.id), 'frere'); }

  function tabRef(el) {
    css();
    const tuning = h('table.lauta-tbl', h('thead', h('tr', ...['Cursul', 'Nota', 'Înălțime', 'Coarde'].map((t) => h('th', t)))),
      h('tbody', ...OPEN.map((m, i) => h('tr', h('td', String(i + 1)), h('td', ro(m)), h('td.num', M.name(m)), h('td', i === 0 ? 'una (de obicei)' : i < 3 ? 'două, în unison' : 'două, în octavă')))));
    const grid = h('div.lauta-chordgrid');
    CHORDS.forEach((c) => {
      const tab = [0, 1, 2, 3, 4, 5].map((i) => (i + 1) + '  ' + (c.frets[i] == null ? 'x' : c.frets[i])).join('\n');
      grid.append(h('div.card', h('strong', c.name), h('div.lauta-mono', tab), h('div.muted.small', chordNotes(c).filter((m) => m != null).reverse().map(ro).join(' – ')),
        h('div.row', { style: { marginTop: '6px' } }, h('button.btn', { type: 'button', onclick: () => strum(c.frets, false) }, 'Împreună'), h('button.btn', { type: 'button', onclick: () => strum(c.frets, true) }, 'Arpegiu'))));
    });
    el.append(h('div.col', { style: { gap: '16px' } },
      h('div', h('h3', 'Acordajul în Sol'), h('div.scroll-x', tuning), h('p.note', 'Intervale de la cursul 6 la cursul 1: cvartă, cvartă, cvartă, terță mare, cvartă. Terța mare este între cursul 4 (Fa) și cursul 3 (La). Înălțimea absolută a variat în epocă; aici, cursul 1 este Sol4, Sol-ul de deasupra lui Do central (Do4).')),
      h('div', h('h3', 'Acorduri simple'), h('p.muted.small', 'Cursul 1 este în stânga numărătorii; x = cursul nu se cântă. Digitațiile sunt cele mai simple posibile, nu singurele.'), grid),
      h('div', h('h3', 'Glosar'), h('ul', h('li', h('b', 'Curs: '), 'pereche de coarde cântate ca una.'), h('li', h('b', 'Tabulatură: '), 'notație care arată unde pui degetul, nu ce notă sună.'), h('li', h('b', 'Cuierar: '), 'partea gâtului unde sunt cheile.'), h('li', h('b', 'Rozetă: '), 'orificiul decorativ din față.'), h('li', h('b', 'Cântarea: '), 'cursul cel mai acut.')))));
  }

  S.register({
    id: 'lauta', name: 'Lăută', family: 'Coarde',
    tagline: 'Cursuri duble, tabulatură și sunet de Renaștere.',
    intro: 'Lăuta renascentistă cu 6 cursuri, acordată în Sol. Înveți acordajul, citești tabulatura și cânți primele melodii cu degetele.',
    lessons: LESSONS,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPieces },
      { id: 'referinte', label: 'Referințe', render: tabRef },
    ],
  });
})();
