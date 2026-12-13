/* SPDX-License-Identifier: Apache-2.0 */
/* Shamisen (lăută japoneză cu 3 coarde) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date ---------- */
  const STRINGS = ['Ichi no ito (groasă)', 'Ni no ito (mijlocie)', 'San no ito (subțire)'];
  const SHORT = ['I', 'II', 'III'];
  // decalaje în semitonuri față de coarda I
  const TUNINGS = {
    honchoshi: { name: 'Honchōshi', off: [0, 5, 12], desc: 'coarda a II-a la cvartă perfectă peste prima, a III-a la cvintă perfectă peste a II-a (deci octavă peste prima)' },
    niagari: { name: 'Niagari', off: [0, 7, 12], desc: 'coarda a II-a urcată un ton față de honchōshi: cvintă peste prima, apoi cvartă până la octavă' },
    sansagari: { name: 'Sansagari', off: [0, 7, 10], desc: 'ca niagari, dar coarda a III-a coborâtă un ton: cvintă, apoi septimă mică peste prima' },
  };
  const TKEYS = Object.keys(TUNINGS);
  // Înălțimea reală variază după cântăreț sau după piesă; aici alegem o bază comodă.
  const ROOTS = [{ m: 43, l: 'Sol' }, { m: 45, l: 'La' }, { m: 47, l: 'Si' }, { m: 48, l: 'Do' }, { m: 50, l: 'Re' }, { m: 52, l: 'Mi' }];
  const NPOS = 13; // poziții 0..12 (0 = coardă liberă)
  const full = (m) => M.ro(m) + ' (' + M.name(m, false).replace('#', '♯') + ')';
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  let rootI = Math.min(ROOTS.length - 1, Math.max(0, S.store.get('shamisen.root', 2)));
  let tuning = TUNINGS[S.store.get('shamisen.tuning', 'honchoshi')] ? S.store.get('shamisen.tuning', 'honchoshi') : 'honchoshi';
  let sawari = S.store.get('shamisen.sawari', true);
  let tech = 'bachi';
  const openMidi = (i, t) => ROOTS[rootI].m + TUNINGS[t || tuning].off[i];
  const midiAt = (i, p, t) => openMidi(i, t) + p;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('shamisen-css')) return;
    document.head.append(h('style', { id: 'shamisen-css' }, `
.shamisen-neck{display:grid;gap:3px;width:max-content;padding:2px}
.shamisen-row{display:flex;gap:3px;align-items:center}
.shamisen-lab{width:34px;flex:none;color:#e0a443;font-family:var(--font-display);font-size:.95rem;text-align:center}
.shamisen-c{width:44px;height:44px;flex:none;border:0;border-radius:6px;background:#1d2b28;color:#d9e2dd;font:inherit;font-size:.7rem;cursor:pointer;position:relative;touch-action:manipulation;padding:0;line-height:1.1}
.shamisen-c::after{content:"";position:absolute;left:3px;right:3px;top:50%;border-top:2px solid #8f9a8f;opacity:.7}
.shamisen-c span{position:relative;z-index:1;background:#1d2b28;padding:0 2px;border-radius:3px}
.shamisen-c.o{background:#2a3a35}.shamisen-c.o span{background:#2a3a35;color:#e0a443}
.shamisen-c.on{background:#e0a443}.shamisen-c.on span{background:#e0a443;color:#14201e}
.shamisen-c.ok{background:#5aa982}.shamisen-c.ok span{background:#5aa982;color:#14201e}
.shamisen-c.no{background:#b8503f}.shamisen-c.no span{background:#b8503f}
.shamisen-c:focus-visible{outline:2px solid #e0a443}
.shamisen-hd{display:flex;gap:3px;padding-left:37px}
.shamisen-hd i{width:44px;flex:none;text-align:center;font-style:normal;font-size:.7rem;color:#9db0aa}
.shamisen-big{font-family:var(--font-display);font-size:1.5rem}
.shamisen-tab td,.shamisen-tab th{padding:4px 8px;border-bottom:1px solid var(--line);text-align:left;font-size:.9rem}
.shamisen-tab{border-collapse:collapse;width:100%}
.shamisen-seq{display:flex;flex-wrap:wrap;gap:4px}
.shamisen-seq span{border:1px solid var(--line);border-radius:6px;padding:4px 8px;font-size:.85rem;min-width:40px;text-align:center}
.shamisen-seq span.on{background:var(--brass-soft);border-color:var(--brass)}
`));
  }

  /* ---------- sunet ---------- */
  const live = new Set(); let armed = false;
  function cleanup() { live.forEach((x) => { if (x.t) clearTimeout(x.t); }); live.clear(); }
  function later(fn, ms) { if (!armed) { armed = true; S.onLeave(cleanup); } const o = { t: 0 }; o.t = setTimeout(() => { live.delete(o); fn(); }, ms); live.add(o); return o; }

  // mode: bachi (lovitură cu plectrul + pielea), hajiki (cu degetul stâng), sukui (în sus, fără bătaie în piele)
  function sound(m, mode, o) {
    o = o || {}; const f = hz(m), when = o.when || 0, g = o.gain == null ? 0.55 : o.gain;
    mode = mode || 'bachi';
    A.pluck(f, { when, dur: mode === 'hajiki' ? 0.9 : 1.3, gain: g * (mode === 'hajiki' ? 0.6 : 1), bright: mode === 'bachi' ? 0.85 : 0.55 });
    if (mode === 'bachi') {
      A.noise({ when, dur: 0.07, gain: 0.35 * g, filter: 'lowpass', freq: 260, q: 0.7 });           // lovitura în piele
      A.noise({ when, dur: 0.025, gain: 0.12 * g, filter: 'bandpass', freq: 3200, q: 1.2 });        // clic de plectru
    } else if (mode === 'sukui') {
      A.noise({ when, dur: 0.02, gain: 0.08 * g, filter: 'bandpass', freq: 3600, q: 1.2 });
    }
    if (sawari && mode !== 'hajiki') A.noise({ when, dur: 0.35, gain: 0.04 * g, filter: 'bandpass', freq: 4800, q: 4 }); // bâzâit (sawari)
  }
  function suri(m, from) {
    A.tone(hz(m), { glideFrom: hz(from), partials: [1, 0.5, 0.3, 0.15], attack: 0.003, decay: 0.8, sustain: 0.02, dur: 0.9, gain: 0.3, cutoff: 3500 });
  }

  /* ---------- gâtul (fără lunete) ---------- */
  // opts: onPick(i,p,cell), tuningId, labels
  function neck(opts) {
    opts = opts || {};
    const cells = [];
    const hd = h('div.shamisen-hd');
    for (let p = 0; p < NPOS; p++) hd.append(h('i', p === 0 ? 'liber' : String(p)));
    const box = h('div.shamisen-neck', hd);
    for (let i = 0; i < 3; i++) {
      const row = h('div.shamisen-row', h('span.shamisen-lab', SHORT[i]));
      cells[i] = [];
      for (let p = 0; p < NPOS; p++) {
        const c = h('button.shamisen-c' + (p === 0 ? '.o' : ''), { type: 'button', 'aria-label': STRINGS[i] + ', poziția ' + p }, h('span'));
        c.addEventListener('pointerdown', (e) => { e.preventDefault(); if (opts.onPick) opts.onPick(i, p, c); });
        c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (opts.onPick) opts.onPick(i, p, c); } });
        cells[i][p] = c; row.append(c);
      }
      box.append(row);
    }
    const api = {
      el: h('div.scroll-x', box), cells,
      refresh() { for (let i = 0; i < 3; i++) for (let p = 0; p < NPOS; p++) { const m = midiAt(i, p, opts.tuning && opts.tuning()); cells[i][p].firstChild.textContent = opts.hide ? '' : M.ro(m); cells[i][p].setAttribute('aria-label', STRINGS[i] + ', poziția ' + p + ', ' + full(m)); } },
      flash(i, p, cls, ms) { const c = cells[i][p]; c.classList.add(cls || 'on'); later(() => c.classList.remove(cls || 'on'), ms || 300); },
      clear() { cells.forEach((r) => r.forEach((c) => c.classList.remove('on', 'ok', 'no'))); },
    };
    api.refresh();
    return api;
  }

  // controale comune: bază + acordaj + sawari
  function controls(onChange, nk) {
    const rootSel = h('select.input', { 'aria-label': 'Nota coardei I', onchange: (e) => { rootI = +e.target.value; S.store.set('shamisen.root', rootI); onChange(); } },
      ROOTS.map((r, i) => h('option', { value: i, selected: i === rootI }, r.l + ' (' + M.name(r.m, false).replace('#', '♯') + ')')));
    const tunSel = h('select.input', { 'aria-label': 'Acordaj', onchange: (e) => { tuning = e.target.value; S.store.set('shamisen.tuning', tuning); onChange(); } },
      TKEYS.map((k) => h('option', { value: k, selected: k === tuning }, TUNINGS[k].name)));
    const saw = h('button.btn', { type: 'button', 'aria-pressed': String(sawari), onclick: (e) => { sawari = !sawari; S.store.set('shamisen.sawari', sawari); e.currentTarget.setAttribute('aria-pressed', String(sawari)); } }, 'Sawari (bâzâit)');
    return h('div.row', { style: { flexWrap: 'wrap', gap: '10px', alignItems: 'end' } },
      h('label.field', 'Coarda I', rootSel), h('label.field', 'Acordaj', tunSel), saw);
  }

  function chooseCell(d) { // alege coarda/poziția pentru nota d (semitonuri față de coarda I), acordaj honchoshi
    const off = TUNINGS.honchoshi.off;
    for (let i = 2; i >= 0; i--) if (d >= off[i] && d - off[i] <= 12) return [i, d - off[i]];
    return [0, Math.max(0, Math.min(12, d))];
  }

  /* ---------- tab: Cântă ---------- */
  function playTab(el) {
    css();
    const info = h('div.small.muted', { style: { minHeight: '1.4em' } }, 'Atinge o poziție de pe gât. Nu există lunete: pozițiile sunt doar repere.');
    const techRow = h('div.row', { role: 'group', 'aria-label': 'Tehnică', style: { gap: '6px', flexWrap: 'wrap' } });
    const TECH = [['bachi', 'Bachi (lovitură)'], ['hajiki', 'Hajiki (deget)'], ['sukui', 'Sukui (în sus)']];
    const tb = {};
    TECH.forEach(([k, t]) => { tb[k] = h('button.btn', { type: 'button', 'aria-pressed': String(tech === k), onclick: () => { tech = k; Object.keys(tb).forEach((x) => tb[x].setAttribute('aria-pressed', String(x === tech))); } }, t); techRow.append(tb[k]); });
    const nk = neck({ tuning: () => tuning, onPick(i, p) {
      const m = midiAt(i, p); sound(m, tech); nk.flash(i, p);
      info.textContent = STRINGS[i] + ', poziția ' + (p || 'liber') + ': ' + full(m);
    } });
    const ctl = controls(() => { nk.refresh(); desc.textContent = TUNINGS[tuning].name + ': ' + TUNINGS[tuning].desc + '.'; });
    const desc = h('p.small.muted', TUNINGS[tuning].name + ': ' + TUNINGS[tuning].desc + '.');
    const open = h('button.btn.primary', { type: 'button', onclick: () => { for (let i = 0; i < 3; i++) { later(() => { sound(openMidi(i), 'bachi'); nk.flash(i, 0); }, i * 450); } } }, 'Ascultă coardele libere');
    const arp = h('button.btn', { type: 'button', onclick: () => { for (let i = 0; i < 3; i++) later(() => { sound(openMidi(i), 'bachi', {}); nk.flash(i, 0); }, 0); } }, 'Toate odată');
    el.append(h('div.stage', ctl, techRow, nk.el, info, h('div.row', open, arp)), desc,
      h('p.small.muted', 'Tastatură: Tab până la o celulă, apoi Enter. Sunetul este o simulare simplificată: shamisenul real are corpul acoperit cu piele și un sunet mult mai bogat.'));
  }

  /* ---------- tab: Antrenament ---------- */
  function trainTab(el) {
    css();
    const wrap = h('div.col', { style: { gap: '16px' } });
    el.append(wrap);

    // joc 1: găsește nota
    const best1 = S.store.get('shamisen.best1', 0);
    let sc1 = 0, tgt = null, lock = false;
    const q1 = h('div.shamisen-big'), fb1 = h('div.small', { 'aria-live': 'polite' }), scoreEl = h('span.chip.num');
    const nk = neck({ tuning: () => tuning, onPick(i, p) {
      const m = midiAt(i, p); sound(m, 'bachi');
      if (lock || tgt == null) return;
      if (m === tgt) { sc1++; nk.flash(i, p, 'ok', 500); fb1.textContent = 'Corect.'; fb1.className = 'small good'; if (sc1 > S.store.get('shamisen.best1', 0)) S.store.set('shamisen.best1', sc1); lock = true; later(next1, 700); }
      else { nk.flash(i, p, 'no', 500); fb1.textContent = 'Nu: aceea este ' + full(m) + '. Mai încearcă.'; fb1.className = 'small bad'; sc1 = 0; }
      upd();
    } });
    function upd() { scoreEl.textContent = 'Serie ' + sc1 + ' · record ' + S.store.get('shamisen.best1', 0); }
    function next1() {
      lock = false; const cands = [];
      for (let i = 0; i < 3; i++) for (let p = 0; p < NPOS; p++) cands.push(midiAt(i, p));
      tgt = rnd(cands); q1.textContent = 'Găsește: ' + full(tgt); fb1.textContent = 'Poți folosi orice coardă care dă această notă.'; fb1.className = 'small muted'; upd();
    }
    const hear1 = h('button.btn', { type: 'button', onclick: () => { if (tgt != null) sound(tgt, 'bachi'); } }, 'Ascultă ținta');
    const hide = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); nk.refresh(); if (on) for (let i = 0; i < 3; i++) for (let p = 0; p < NPOS; p++) nk.cells[i][p].firstChild.textContent = ''; } }, 'Ascunde numele notelor');
    next1();
    wrap.append(h('div.card', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Găsește nota pe gât'), scoreEl),
      h('p.muted.small', 'Se folosește acordajul ales în tabul „Cântă”. Greșeala îți întrerupe seria.'),
      h('div.stage', q1, nk.el, fb1, h('div.row', hear1, hide))));

    // joc 2: ce acordaj?
    const best2 = S.store.get('shamisen.best2', 0);
    let sc2 = 0, ans = null, played = false, pend = [];
    const fb2 = h('div.small', { 'aria-live': 'polite' }), sc2El = h('span.chip.num');
    const upd2 = () => { sc2El.textContent = 'Serie ' + sc2 + ' · record ' + S.store.get('shamisen.best2', 0); };
    function play2() {
      if (!ans) return; played = true;
      for (let i = 0; i < 3; i++) later(() => sound(ROOTS[rootI].m + TUNINGS[ans].off[i], 'bachi'), i * 500);
    }
    function new2() { ans = rnd(TKEYS); fb2.textContent = 'Apasă „Ascultă”, apoi alege acordajul.'; fb2.className = 'small muted'; upd2(); }
    const opts2 = h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } });
    TKEYS.forEach((k) => opts2.append(h('button.btn', { type: 'button', style: { minHeight: '44px' }, onclick: () => {
      if (!played) { fb2.textContent = 'Ascultă mai întâi.'; return; }
      if (k === ans) { sc2++; if (sc2 > S.store.get('shamisen.best2', 0)) S.store.set('shamisen.best2', sc2); fb2.textContent = 'Corect: ' + TUNINGS[k].name + '.'; fb2.className = 'small good'; }
      else { sc2 = 0; fb2.textContent = 'Era ' + TUNINGS[ans].name + '. Indiciu: ' + TUNINGS[ans].desc + '.'; fb2.className = 'small bad'; }
      played = false; upd2(); later(new2, 1800);
    } }, TUNINGS[k].name)));
    new2();
    wrap.append(h('div.card', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Ce acordaj aud?'), sc2El),
      h('p.muted.small', 'Se cântă cele trei coarde libere, de la I la III. Ascultă mai ales intervalul dintre coardele II și III: cvintă (honchōshi), cvartă (niagari) sau terță mică (sansagari). Verifică în tabul „Acordaje”.'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: play2 }, 'Ascultă'), opts2), fb2));
  }

  /* ---------- tab: Piese ---------- */
  // note: [semitonuri față de coarda I (honchoshi), bătăi]; null = pauză
  const PIECES = [
    { id: 'miyako', title: 'Motiv original în scara miyako-bushi', note: 'Motiv original scris pentru această școală, nu o piesă tradițională. Scara: tonica = coarda a II-a liberă, apoi ♭2, 4, 5, ♭6.', bpm: 80,
      n: [[5, 1], [6, 1], [5, 1], [10, 1], [12, 2], [10, 1], [6, 1], [5, 3], [null, 1]] },
    { id: 'ritm', title: 'Ostinato pe coardele libere', note: 'Motiv original: bate ritmul cu bachi pe coardele libere, ca la acompaniament.', bpm: 100,
      n: [[0, 1], [5, 0.5], [5, 0.5], [12, 1], [5, 1], [0, 1], [5, 0.5], [5, 0.5], [12, 1], [5, 1]] },
    { id: 'sakura', title: 'Sakura Sakura (începutul, simplificat)', note: 'Melodie tradițională japoneză, domeniu public. Aici doar începutul, cu ritm simplificat și în scara miyako-bushi: cere profesorului versiunea completă.', bpm: 70,
      n: [[10, 1], [10, 1], [12, 2], [10, 1], [10, 1], [12, 2], [10, 1], [12, 1], [13, 1], [12, 1], [10, 1], [12, 1], [10, 2]] },
  ];
  function piecesTab(el) {
    css();
    const box = h('div.col', { style: { gap: '16px' } }); el.append(box);
    box.append(h('p.muted.small', 'Notele sunt plasate în acordajul honchōshi, cu coarda I după setarea din tabul „Cântă”. Numerele arată coarda și poziția (semitonuri de la capătul gâtului).'));
    PIECES.forEach((pc) => {
      const seq = h('div.shamisen-seq'), spans = [];
      pc.n.forEach((x) => {
        let t; if (x[0] == null) t = 'pauză'; else { const [i, p] = chooseCell(x[0]); t = SHORT[i] + '·' + p; }
        const s = h('span', { title: x[0] == null ? 'pauză' : full(ROOTS[rootI].m + x[0]) }, t); spans.push(s); seq.append(s);
      });
      const nk = neck({ tuning: () => 'honchoshi' });
      let bpm = pc.bpm, running = [];
      const stopAll = () => { running.forEach((o) => clearTimeout(o.t)); running = []; spans.forEach((s) => s.classList.remove('on')); nk.clear(); };
      const sl = h('input', { type: 'range', min: 40, max: 140, value: pc.bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; bl.textContent = bpm + ' bpm'; } });
      const bl = h('span.small.num', bpm + ' bpm');
      const go = h('button.btn.primary', { type: 'button', onclick: () => {
        stopAll(); let t = 0;
        pc.n.forEach((x, k) => {
          const o = later(() => {
            spans.forEach((s, j) => s.classList.toggle('on', j === k)); nk.clear();
            if (x[0] != null) { const [i, p] = chooseCell(x[0]); sound(ROOTS[rootI].m + x[0], 'bachi'); nk.cells[i][p].classList.add('on'); }
          }, t);
          running.push(o); t += x[1] * 60000 / bpm;
        });
        running.push(later(stopAll, t + 300));
      } }, 'Ascultă');
      const st = h('button.btn', { type: 'button', onclick: stopAll }, 'Oprește');
      S.onLeave(stopAll);
      box.append(h('div.card', h('h3', pc.title), h('p.small.muted', pc.note), seq, h('div.stage', nk.el), h('div.row', { style: { gap: '10px' } }, go, st, sl, bl)));
    });
  }

  /* ---------- tab: Acordaje ---------- */
  function tuningsTab(el) {
    css();
    const box = h('div.col', { style: { gap: '16px' } }); el.append(box);
    box.append(h('p.muted', 'Shamisenul nu are o înălțime fixă: se acordează după vocea cântărețului sau după piesă. Contează intervalele dintre coarde, nu numele exact al notelor.'));
    const tbl = h('table.shamisen-tab', h('tr', h('th', 'Acordaj'), h('th', 'I'), h('th', 'II'), h('th', 'III'), h('th', 'Intervale')));
    const rowEls = {};
    TKEYS.forEach((k) => {
      const t = TUNINGS[k], tr = h('tr', h('td', t.name)); rowEls[k] = tr; tbl.append(tr);
    });
    function fill() { TKEYS.forEach((k) => { const tr = rowEls[k]; while (tr.children.length > 1) tr.lastChild.remove(); for (let i = 0; i < 3; i++) tr.append(h('td', full(openMidi(i, k)))); tr.append(h('td.small', k === 'honchoshi' ? 'I–II cvartă, II–III cvintă' : k === 'niagari' ? 'I–II cvintă, II–III cvartă' : 'I–II cvintă, II–III terță mică')); }); }
    // sansagari: II (7) -> III (10) = 3 semitonuri = terță mică
    const ctl = controls(fill);
    fill();
    box.append(h('div.stage', ctl, h('div.scroll-x', tbl)));
    TKEYS.forEach((k) => {
      const t = TUNINGS[k];
      const btns = h('div.row', { style: { gap: '6px', flexWrap: 'wrap' } });
      for (let i = 0; i < 3; i++) btns.append(h('button.btn', { type: 'button', style: { minHeight: '44px' }, onclick: () => sound(openMidi(i, k), 'bachi') }, SHORT[i]));
      btns.append(h('button.btn.primary', { type: 'button', style: { minHeight: '44px' }, onclick: () => { for (let i = 0; i < 3; i++) later(() => sound(openMidi(i, k), 'bachi'), i * 450); } }, 'Toate trei'));
      box.append(h('div.card', h('h3', t.name), h('p.small', t.desc + '.'), btns));
    });
    box.append(h('p.small.muted', 'Acordurile de mai sus sunt cele trei acordaje de bază. Mulți shamisenși folosesc și alte acordaje în funcție de gen, dar aici le omitem.'));
  }

  /* ---------- lecții ---------- */
  function mini(fn) { return (el) => { css(); fn(el); }; }
  function btnRow(el, items) { el.append(h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, items.map(([t, f, p]) => h('button.btn' + (p ? '.primary' : ''), { type: 'button', style: { minHeight: '44px' }, onclick: f }, t)))); }

  const lessons = [
    { id: 'instrument', title: 'Ce este shamisenul', level: 1, minutes: 5,
      html: '<p>Shamisenul este o lăută japoneză cu <b>trei coarde</b> (de aici numele: „trei coarde”), cu un gât lung și subțire, <b>fără lunete</b>, și o cutie de rezonanță mică, acoperită pe față și pe spate cu piele. Se cântă cu un plectru mare, numit <b>bachi</b>.</p><p>Coardele se numără de la cea mai groasă: <b>ichi no ito</b> (I), <b>ni no ito</b> (II), <b>san no ito</b> (III). Sunetul este percutant: plectrul lovește și coarda, și pielea.</p>',
      demo: mini((el) => { const st = h('div.small.muted', 'Atinge o coardă.'); const nk = neck({ tuning: () => 'honchoshi', onPick(i, p) { if (p === 0) { sound(openMidi(i, 'honchoshi'), 'bachi'); st.textContent = STRINGS[i] + ': ' + full(openMidi(i, 'honchoshi')); } else sound(midiAt(i, p, 'honchoshi'), 'bachi'); nk.flash(i, p); } }); el.append(h('div.stage', nk.el, st)); }) },
    { id: 'tinere', title: 'Cum îl ții și bachi', level: 1, minutes: 6,
      html: '<p>Cânți așezat, cu corpul instrumentului sprijinit pe coapsa dreaptă și gâtul spre stânga. Mâna dreaptă ține bachi, mâna stângă apasă coardele pe gât (fără lunete, deci poziția degetului decide înălțimea).</p><p>Detaliile exacte ale posturii depind de școală: o <b>simplificare</b> aici, un profesor îți va corecta mâinile. Reține ideea: lovești cu încheietura relaxată, nu cu brațul încordat.</p>',
      demo: mini((el) => { el.append(h('p.small.muted', 'Exercițiu: lovitură egală pe coarda a II-a liberă, la ritm constant. Pornește metronomul și ascultă că loviturile sunt egale.'));
        const mt = S.ui.metronome({ bpm: 70, beats: 4 }); el.append(mt); btnRow(el, [['Lovește coarda II', () => sound(openMidi(1, 'honchoshi'), 'bachi'), true]]); }) },
    { id: 'honchoshi', title: 'Acordajul honchōshi', level: 1, minutes: 7,
      html: '<p>Honchōshi este acordajul de bază. Între coarda I și a II-a este o <b>cvartă perfectă</b>, între a II-a și a III-a o <b>cvintă perfectă</b>, deci coarda a III-a este la octavă peste prima. Exemplu: Si – Mi – Si.</p><p>Înălțimea absolută se alege după voce; important este ca intervalele să sune curat. Compară coardele II și III: dacă sună „goale” și stabile împreună, cvinta e bună.</p>',
      demo: mini((el) => { const sel = { v: 'honchoshi' }; btnRow(el, [['Coarda I', () => sound(openMidi(0, 'honchoshi'))], ['Coarda II', () => sound(openMidi(1, 'honchoshi'))], ['Coarda III', () => sound(openMidi(2, 'honchoshi'))], ['Toate trei', () => { for (let i = 0; i < 3; i++) later(() => sound(openMidi(i, 'honchoshi')), i * 450); }, true]]); }) },
    { id: 'pozitii', title: 'Poziții pe gât fără lunete', level: 1, minutes: 8,
      html: '<p>Fiecare poziție înălțată cu un semiton față de coarda liberă. Pe gâtul real nu există repere fixe: urechea și memoria mâinii te conduc. În modul de mai jos, numerele sunt repere (0 = liber).</p><p>Pe coarda I, pozițiile 0-2-4-5 dau o scară majoră începând cu coarda liberă, pozițiile 0-2-3-5 un început de minor.</p>',
      demo: mini((el) => { const info = h('div.small.muted', 'Atinge pozițiile 0 → 5 pe o coardă.'); const nk = neck({ tuning: () => tuning, onPick(i, p) { const m = midiAt(i, p); sound(m); nk.flash(i, p); info.textContent = STRINGS[i] + ', poziția ' + p + ': ' + full(m); } }); el.append(h('div.stage', nk.el, info)); }) },
    { id: 'alte', title: 'Niagari și sansagari', level: 2, minutes: 8,
      html: '<p><b>Niagari</b> are coarda a II-a urcată cu un ton față de honchōshi; exemplu:  Si – Fa♯ – Si (o cvintă, apoi o cvartă). <b>Sansagari</b> coboară coarda a III-a cu un ton față de niagari: Si – Fa♯ – La.</p><p>Trecerea între acordaje se face reacordând o singură coardă. Cântă același motiv în cele trei acordaje și ascultă cum se schimbă culoarea.</p>',
      demo: mini((el) => { btnRow(el, TKEYS.map((k) => [TUNINGS[k].name, () => { for (let i = 0; i < 3; i++) later(() => sound(openMidi(i, k)), i * 450); }])); }) },
    { id: 'hajiki', title: 'Hajiki, sukui, suri', level: 2, minutes: 10,
      html: '<ul><li><b>Hajiki</b>: coarda este trasă de degetul stâng (ca un pull-off), fără bachi, sunet mai moale.</li><li><b>Sukui</b>: bachi lovește coarda în sus, pe mișcarea de întoarcere.</li><li><b>Suri</b>: alunecarea degetului stâng pe coardă, cu înălțime continuă.</li></ul><p>Ascultă diferența între o lovitură, un hajiki și o alunecare.</p>',
      demo: mini((el) => { const m = openMidi(1, 'honchoshi') + 2, f = m - 2; btnRow(el, [['Bachi', () => sound(m, 'bachi')], ['Hajiki', () => { sound(m, 'bachi', { gain: 0.5 }); sound(f, 'hajiki', { when: 0.35 }); }], ['Sukui', () => sound(m, 'sukui')], ['Suri', () => suri(m, f)]]); }) },
    { id: 'sawari', title: 'Sawari: bâzâitul specific', level: 2, minutes: 6,
      html: '<p>Shamisenul are un bâzâit caracteristic, numit <b>sawari</b>, produs de coarda I liberă, care atinge ușor un reper special de la capătul gâtului. Dă sunetului asprime și durată. Compară cu și fără.</p><p>Simularea de aici adaugă doar un zgomot ușor: efectul real e mai complex.</p>',
      demo: mini((el) => { const run = (on) => { const s = sawari; sawari = on; sound(openMidi(0, 'honchoshi'), 'bachi'); sawari = s; }; btnRow(el, [['Fără sawari', () => run(false)], ['Cu sawari', () => run(true), true]]); }) },
    { id: 'scara', title: 'Scara miyako-bushi', level: 2, minutes: 9,
      html: '<p>Multe melodii japoneze tradiționale folosesc scara <b>miyako-bushi</b> (cinci note): tonică, ♭2, 4, 5, ♭6. În honchōshi, tonica poate fi coarda a II-a liberă.</p><p>Cântă-o în sus și în jos și cântă apoi motivul original din tabul „Piese”.</p>',
      demo: mini((el) => { const base = openMidi(1, 'honchoshi'), sc = [0, 1, 5, 7, 8, 12]; const sp = h('div.shamisen-seq', sc.map((d) => h('span', M.ro(base + d)))); el.append(sp); btnRow(el, [['Ascultă scara', () => { sc.forEach((d, k) => later(() => { sound(base + d, 'bachi'); [...sp.children].forEach((c, j) => c.classList.toggle('on', j === k)); }, k * 450)); }, true]]); }) },
    { id: 'ritm', title: 'Ritm percutant', level: 2, minutes: 8,
      html: '<p>Shamisenul este și instrument ritmic: loviturile de bachi pe piele dau puls. Cântă bătăi egale pe coardele libere, apoi accentuează prima bătaie dintr-un grup de patru.</p>',
      demo: mini((el) => { const mt = S.ui.metronome({ bpm: 80, beats: 4 }); el.append(mt); btnRow(el, [['Lovește I', () => sound(openMidi(0, 'honchoshi'))], ['Lovește II', () => sound(openMidi(1, 'honchoshi'))], ['Lovește III', () => sound(openMidi(2, 'honchoshi'))]]); }) },
    { id: 'prima', title: 'Prima melodie: Sakura (început)', level: 3, minutes: 12,
      html: '<p>Ajunge la tabul „Piese”: începe cu motivul original, apoi cu începutul din <i>Sakura Sakura</i> (simplificat). Cântă încet, privește numărul coardei și al poziției și cântă după ureche.</p>',
      demo: mini((el) => { btnRow(el, [['Mergi la Piese', () => S.go('shamisen', 'piese'), true]]); }) },
  ];

  S.register({
    id: 'shamisen', name: 'Shamisen', family: 'Coarde',
    tagline: 'Lăuta japoneză cu trei coarde: plectru, bâzâit și sunet percutant.',
    intro: 'Trei coarde, fără lunete, un plectru mare (bachi) care lovește și pielea corpului: începi cu acordajul honchōshi și cu pozițiile de bază.',
    lessons,
    tabs: [
      { id: 'cant', label: 'Cântă', render: playTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: piecesTab },
      { id: 'acordaje', label: 'Acordaje', render: tuningsTab },
    ],
  });
})();
