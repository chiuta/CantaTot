/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — BANSURI (flaut transversal indian de bambus, 6 găuri).
   Model didactic: digitație simplificată de tip „flaut cu 6 găuri”, Sa mobil (implicit Do). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'bansuri';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ---------- model ---------- */
  const SW = [
    { n: 'Sa', off: 0, w: 'Sa — tonica, „acasă”' }, { n: 'Re', off: 2, w: 'Re (Re bemol în raga Bhairav etc.; aici Re natural)' },
    { n: 'Ga', off: 4, w: 'Ga' }, { n: 'Ma', off: 5, w: 'Ma' }, { n: 'Pa', off: 7, w: 'Pa — cvinta, a doua notă fixă' },
    { n: 'Dha', off: 9, w: 'Dha' }, { n: 'Ni', off: 11, w: 'Ni' },
  ];
  const SA_OPTS = [[55, 'Sol (G3)'], [57, 'La (A3)'], [59, 'Si (B3)'], [60, 'Do (C4)'], [62, 'Re (D4)'], [64, 'Mi (E4)']];
  const saMidi = () => st.get('sa', 60);
  // poziție p: 0..6 = Sa..Ni jos, 7..13 = Sa..Ni sus, 14 = Sa de sus de tot
  const midiOf = (p) => saMidi() + SW[p % 7].off + 12 * Math.floor(p / 7);
  const swName = (p) => SW[p % 7].n + (p >= 7 ? (p >= 14 ? '··' : '·') : '');
  const westOf = (p) => M.ro(midiOf(p));
  // găuri: 0 = cea mai apropiată de gură; true = acoperită. Sa = toate acoperite; Re = se ridică ultima (din capăt) etc.
  const holesOf = (deg) => [0, 1, 2, 3, 4, 5].map((i) => i < 6 - deg);
  const degOf = (cl) => { const j = cl.indexOf(false); return j < 0 ? 0 : 6 - j; };

  /* ---------- sunet ---------- */
  const live = new Set();
  const cleanups = [];
  function hush() { live.forEach((v) => v.stop()); live.clear(); }
  function leave() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { console.error(e); } } hush(); }
  function onLeave(fn) { if (fn) cleanups.push(fn); S.onLeave(leave); }

  function voice(m, o = {}) {
    const f = M.freq(m), up = m >= saMidi() + 12;
    const t = A.tone(f, { partials: up ? [1, 0.5, 0.28, 0.12, 0.05] : [1, 0.28, 0.1, 0.04], dur: o.dur === undefined ? null : o.dur, when: o.when, gain: o.gain == null ? 0.2 : o.gain,
      attack: o.attack == null ? 0.07 : o.attack, release: o.release || 0.16, cutoff: 5200, vibrato: o.vib === false ? null : { rate: 4.8, depth: 7, delay: 0.5 }, glideFrom: o.glideFrom });
    A.noise({ when: o.when, dur: 0.14, gain: 0.05, filter: 'bandpass', freq: f * 2, q: 2.5, attack: 0.03 });
    const hnd = { stop: (at) => { t.stop(at); live.delete(hnd); }, setFreq: t.setFreq, m };
    if (o.dur === undefined) live.add(hnd);
    return hnd;
  }
  function drone(sa, on) {
    const parts = [sa - 12, sa - 5, sa, sa - 12].map((m, i) => A.tone(M.freq(m), { partials: [1, 0.5, 0.35, 0.25, 0.15, 0.08], dur: null, gain: i === 1 ? 0.045 : 0.06, attack: 1.2, release: 0.6, detune: i === 3 ? 4 : 0, cutoff: 2600 }));
    const d = { stop: () => { parts.forEach((p) => p.stop()); live.delete(d); } };
    live.add(d); return d;
  }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('bansuri-css')) return;
    document.head.append(h('style', { id: 'bansuri-css', html: `
.bansuri-flute{display:flex;align-items:center;gap:0;min-width:520px;padding:6px 4px}
.bansuri-tube{flex:1;display:flex;align-items:center;justify-content:space-around;height:54px;border-radius:27px 10px 10px 27px;background:linear-gradient(#e6c283,#b98a47 55%,#8d6429);padding:0 14px;position:relative;box-shadow:inset 0 -4px 8px #0004}
.bansuri-tube:before{content:"";position:absolute;left:34px;top:50%;width:14px;height:8px;margin-top:-4px;border-radius:50%;background:#3a2412}
.bansuri-hole{width:42px;height:42px;border-radius:50%;border:2px solid #3a2412;background:#2a1a0c;color:#fff0d0;font-weight:700;cursor:pointer;display:grid;place-items:center;touch-action:manipulation;padding:0;margin-left:8px}
.bansuri-hole.shut{background:#e0a443;color:#2a1a0c;box-shadow:0 0 0 2px #fff3 inset}
.bansuri-hole:focus-visible,.bansuri-key:focus-visible{outline:3px solid #fff;outline-offset:2px}
.bansuri-keys{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.bansuri-key{min-height:52px;border:1px solid var(--stage-line);background:#1d2b28;color:var(--stage-ink);border-radius:8px;font-weight:700;cursor:pointer;touch-action:manipulation;padding:4px 0;line-height:1.15}
.bansuri-key small{display:block;font-weight:400;color:#9db0aa;font-size:.7rem}
.bansuri-key.on{background:#e0a443;color:#14201e;border-color:#e0a443}.bansuri-key.on small{color:#14201e}
.bansuri-key.hit{background:#3a2e17;border-color:#e0a443}
.bansuri-mini{display:inline-flex;gap:3px;vertical-align:middle}.bansuri-mini i{width:12px;height:12px;border-radius:50%;border:1.5px solid var(--ink);display:inline-block}.bansuri-mini i.s{background:var(--ink)}
.bansuri-seq{display:flex;flex-wrap:wrap;gap:4px}.bansuri-seq span{padding:4px 8px;border-radius:6px;border:1px solid var(--line);font-weight:600;min-width:34px;text-align:center}.bansuri-seq span.cur{background:var(--brass-soft);border-color:var(--brass)}
.bansuri-tbl{border-collapse:collapse;width:100%;min-width:460px}.bansuri-tbl th,.bansuri-tbl td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left}
.bansuri-big{font-family:var(--font-display);font-size:1.8rem}
` }));
  }
  const mini = (deg) => h('span.bansuri-mini', { 'aria-hidden': 'true' }, ...holesOf(deg).map((c) => h('i' + (c ? '.s' : ''))));
  const saSelect = (onchange) => h('label.field', 'Sa (tonica)', h('select.input', { 'aria-label': 'Alege tonica Sa', onchange: (e) => { st.set('sa', +e.target.value); onchange && onchange(); } },
    ...SA_OPTS.map(([m, n]) => h('option', { value: m, selected: m === saMidi() }, n))));

  /* ---------- instrument virtual (pe găuri) ---------- */
  function flute(el, o = {}) {
    css();
    let cl = holesOf(0), hi = false, cur = null, hold = null;
    const holes = [], keys = [];
    const readout = h('div.row', { 'aria-live': 'polite' });
    const pos = () => degOf(cl) + (hi ? 7 : 0);
    const refresh = () => {
      holes.forEach((b, i) => { b.classList.toggle('shut', cl[i]); b.setAttribute('aria-pressed', cl[i]); });
      const p = pos();
      keys.forEach((k, i) => k.classList.toggle('on', i === p % 7));
      readout.replaceChildren(h('span.bansuri-big', swName(p)), h('span.muted', westOf(p) + ' · ' + SW[p % 7].w.split(' — ')[0] + (hi ? ' · octava de sus (suflu mai tare)' : '')));
      if (cur) { cur.setFreq(M.freq(midiOf(p)), 0.02); }
      o.onchange && o.onchange(p);
    };
    const start = () => { if (!cur) cur = voice(midiOf(pos())); };
    const end = () => { if (cur) { cur.stop(); cur = null; } };
    const hole = (i) => { const b = h('button.bansuri-hole', { type: 'button', 'aria-label': 'Gaura ' + (i + 1) + ' (de la gură)', 'aria-pressed': 'true',
      onclick: () => { cl = cl.slice(); cl[i] = !cl[i]; refresh(); if (!cur) { const v = voice(midiOf(pos()), { dur: 0.6 }); } } }, String(i + 1)); holes.push(b); return b; };
    const tube = h('div.bansuri-tube', ...[0, 1, 2, 3, 4, 5].map(hole));
    const keyRow = h('div.bansuri-keys');
    SW.forEach((s, d) => {
      const k = h('button.bansuri-key', { type: 'button', 'aria-label': s.n + ' ' + westOf(d) }, s.n, h('small', westOf(d)));
      const down = (e) => { e.preventDefault(); cl = holesOf(d); refresh(); end(); start(); k.classList.add('hit'); };
      const up = () => { end(); k.classList.remove('hit'); };
      k.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => k.addEventListener(ev, up));
      k.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); });
      k.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
      keys.push(k); keyRow.append(k);
    });
    let dr = null;
    const octBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hi = !hi; octBtn.setAttribute('aria-pressed', hi); refresh(); } }, 'Octava de sus');
    const dBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (dr) { dr.stop(); dr = null; } else dr = drone(saMidi());
      dBtn.setAttribute('aria-pressed', !!dr); dBtn.textContent = dr ? 'Oprește drone-ul' : 'Drone Sa–Pa';
    } }, 'Drone Sa–Pa');
    const kb = (e) => {
      if (e.repeat || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.closest && e.target.closest('.bansuri-key')) return;
      const d = '1234567'.indexOf(e.key); if (d < 0) return; cl = holesOf(d); refresh(); end(); start();
    };
    const kbu = (e) => { if ('1234567'.includes(e.key)) end(); };
    window.addEventListener('keydown', kb); window.addEventListener('keyup', kbu);
    onLeave(() => { window.removeEventListener('keydown', kb); window.removeEventListener('keyup', kbu); if (dr) { dr.stop(); dr = null; } end(); });
    el.append(h('div.stage',
      h('div.row', saSelect(() => { refresh(); if (dr) { dr.stop(); dr = h && drone(saMidi()); } }), octBtn, dBtn),
      readout,
      h('div.scroll-x', h('div.bansuri-flute', h('span.muted.small', { style: { marginRight: '8px' } }, 'gură'), tube)),
      keyRow,
      h('p.muted.small', 'Atinge gaura ca să o acoperi (auriu) sau să o deschizi. Țin apăsat o notă ca să sune; tastele 1–7 cântă Sa…Ni. Sunetul pornește doar după prima atingere.')));
    refresh();
    return { play: (d) => { cl = holesOf(d % 7); hi = d >= 7; octBtn.setAttribute('aria-pressed', hi); refresh(); } };
  }

  /* ---------- player de secvențe ---------- */
  // seq: [[poziție, bătăi]] ; poziție null = pauză
  function player(seq, bpm0, opt = {}) {
    css();
    const cells = seq.map((s) => h('span', s[0] == null ? '–' : swName(s[0])));
    const box = h('div.bansuri-seq', ...cells);
    let timers = [], vs = [], bpm = bpm0 || 70;
    const stopAll = () => { timers.forEach(clearTimeout); timers = []; vs.forEach((v) => v.stop()); vs = []; cells.forEach((c) => c.classList.remove('cur')); btn.textContent = '▶ Ascultă'; };
    onLeave(stopAll);
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (timers.length) { stopAll(); return; }
      btn.textContent = '■ Oprește'; let t = 0; const spb = 60000 / bpm;
      seq.forEach((s, i) => {
        timers.push(setTimeout(() => { cells.forEach((c) => c.classList.remove('cur')); cells[i].classList.add('cur'); if (s[0] != null) vs.push(voice(midiOf(s[0]), { dur: s[1] * spb / 1000 * 0.96, attack: 0.05, release: 0.1 })); }, t));
        t += s[1] * spb;
      });
      timers.push(setTimeout(() => { timers = []; stopAll(); }, t + 100));
    } }, '▶ Ascultă');
    const lab = h('span.num', bpm + ' BPM');
    const r = h('input', { type: 'range', min: 40, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +r.value; lab.textContent = bpm + ' BPM'; } });
    if (opt.drone) { /* fără drone aici */ }
    return h('div.card.col', box, h('div.row', btn, r, lab));
  }
  const seqOf = (str) => str.split(' ').map((x) => { const [a, b] = x.split(':'); return [a === '-' ? null : +a, +(b || 1)]; });

  /* ---------- date: melodii și raga ---------- */
  // Bucuria (Odă bucuriei, Beethoven — domeniu public), în Sa=tonică: Ga Ga Ma Pa Pa Ma Ga Re Sa Sa Re Ga Ga Re Re
  const ODA = '2 2 3 4 4 3 2 1 0 0 1 2 2:1.5 1:.5 1:2';
  // Bhoopali (Sa Re Ga Pa Dha): urcare/coborâre
  const BHOOP_UP = '0 1 2 4 5 7:2';
  const BHOOP_DOWN = '7 5 4 2 1 0:2';
  // Frază ORIGINALĂ în stil bhoopali (exercițiu, nu o compoziție tradițională)
  const BHOOP_PHRASE = '0 1 2 1 2 4 2:.5 4:.5 5:2 4 2 1 0:2';
  const MELO_SRG = '0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2'; // Twinkle (melodie tradițională, domeniu public)

  /* ================= LECȚII ================= */
  const lessons = [
    { id: 'ce-este', title: 'Ce este bansuri', level: 1, minutes: 5,
      html: '<p><b>Bansuri</b> este un flaut transversal din bambus, folosit mai ales în muzica clasică indiană (hindustani). Are, în forma lui des întâlnită, <b>șase găuri pentru degete</b>, o gaură de suflat lateral și capătul de jos deschis. Se cântă ținut orizontal, în dreapta.</p><p>Muzica indiană folosește <b>sargam</b>: <b>Sa Re Ga Ma Pa Dha Ni</b> (ca Do Re Mi Fa Sol La Si). <b>Sa</b> este nota „acasă”, aleasă de interpret; <b>Pa</b> (cvinta) este a doua notă de reper. În aplicație, Sa implicit este Do, dar îl poți schimba.</p><p class="note"><b>Simplificare:</b> bansuri reale vin în mai multe mărimi (lungimi), iar digitațiile diferă între școli. Aici folosim un model didactic cu digitație de „flaut cu 6 găuri”; ca să cânți corect la un bansuri real, verifică digitația cu un profesor.</p>',
      demo(el) { flute(el); } },
    { id: 'pozitia', title: 'Cum ții bansuri-ul', level: 1, minutes: 6,
      html: '<p>Ține flautul <b>orizontal, spre dreapta</b>. Gaura de suflat e lângă buza de jos, nu în fața ei: marginea găurii se sprijină sub buza inferioară, iar aerul se îndreaptă într-un unghi peste margine (ca atunci când sufli peste gura unei sticle).</p><ul><li>Spate drept, umeri relaxați, coatele ușor depărtate de corp.</li><li>Pe fiecare gaură pui <b>pulpa degetului</b> (nu vârful), degetele rotunjite.</li><li>Mâna stângă ține jumătatea de lângă gură, mâna dreaptă jumătatea de la capăt; degetul mare susține dedesubt.</li><li>Nu strânge: flautul se sprijină ușor, iar degetele rămân libere.</li></ul><p>Cele 6 găuri sunt numerotate aici 1–6, de la gură spre capăt. Pentru lecțiile următoare, degetele acoperă găurile de sus în jos.</p>',
      demo(el) { css(); el.append(h('div.card.col', h('p', 'Cele 6 găuri, numerotate de la gură spre capăt. Gol = deschisă, plin = acoperită:'), h('div.row', ...SW.map((s, d) => h('div.col', { style: { alignItems: 'center', gap: '4px' } }, mini(d), h('b', s.n)))))); } },
    { id: 'sufla', title: 'Primul sunet: suflu și Sa', level: 1, minutes: 8,
      html: '<p>La început contează mai mult <b>sunetul curat</b> decât notele. Acoperă toate cele șase găuri (nota <b>Sa</b>), umezește ușor buzele și suflă un curent de aer <b>îngust, constant și calm</b>.</p><ul><li>Dacă auzi doar aer: strânge puțin deschiderea buzelor, mută flautul puțin pe buză.</li><li>Dacă sunetul „scârțâie”: reduci presiunea.</li><li>Obiectiv: Sa ținut 8 secunde, fără tremur.</li></ul><p>Respirația vine din abdomen, nu din umeri. Tu poți exersa mai jos cu un cronometru care te ține în ritm cu expirația.</p>',
      demo(el) {
        css(); const bar = h('div', { style: { height: '14px', borderRadius: '7px', background: 'var(--brass)', width: '0%', transition: 'width .2s linear' } });
        const msg = h('p.muted', 'Apasă „Pornește” și suflă împreună cu Sa până se umple bara (8 secunde).');
        let v = null, tm = null;
        const go = h('button.btn.primary', { type: 'button', onclick: () => {
          if (v) { stop(); return; } v = voice(midiOf(0)); go.textContent = 'Oprește'; bar.style.width = '100%'; bar.style.transitionDuration = '8s'; msg.textContent = 'Suflă calm, aceeași presiune până la capăt…';
          tm = setTimeout(() => { stop(); msg.textContent = 'Bravo! Dacă ai ținut 8 secunde fără să te zbați, treci mai departe.'; }, 8000);
        } }, 'Pornește');
        const stop = () => { clearTimeout(tm); if (v) v.stop(); v = null; go.textContent = 'Pornește'; bar.style.transitionDuration = '.2s'; bar.style.width = '0%'; };
        onLeave(stop);
        el.append(h('div.card.col', h('div', { style: { background: 'var(--line)', borderRadius: '7px' } }, bar), msg, go));
      } },
    { id: 'sa-re-ga', title: 'Sa Re Ga: primele trei note', level: 1, minutes: 8,
      html: '<p>Pornești cu toate găurile acoperite (<b>Sa</b>), apoi ridici degetele <b>din capăt spre gură</b>: ridici gaura 6 → <b>Re</b>, ridici și 5 → <b>Ga</b>. Fiecare notă nouă înseamnă încă un deget ridicat.</p><p>Mișcă degetele <b>curat și simultan cu limba</b> (silabele „tu/du” separă notele). Exersează Sa–Re–Ga–Re–Sa încet.</p>',
      demo(el) { el.append(player(seqOf('0 1 2 1 0:2 0 2 1 0:2'), 60)); flute(el); } },
    { id: 'scara', title: 'Scara completă Sa–Ni', level: 1, minutes: 10,
      html: '<p>Continuă ridicând degetele: gaura 4 → <b>Ma</b>, 3 → <b>Pa</b>, 2 → <b>Dha</b>, 1 → <b>Ni</b>. Cu toate găurile deschise (Ni) sufli puțin mai mult aer. Aici, scara este <b>shuddha</b> (naturală): Sa Re Ga Ma Pa Dha Ni, echivalentul scării majore Do Re Mi Fa Sol La Si.</p><p>Urcă și coboară scara încet, nota ținută 4 timpi.</p>',
      demo(el) { el.append(player(seqOf('0:2 1:2 2:2 3:2 4:2 5:2 6:2 7:4 6:2 5:2 4:2 3:2 2:2 1:2 0:4'), 60)); } },
    { id: 'octava', title: 'Octava de sus (Tar Saptak)', level: 2, minutes: 9,
      html: '<p>La bansuri, aceeași digitație poate da o octavă mai sus dacă <b>sufli mai tare și mai îngust</b>, cu buzele ușor mai strânse și jetul de aer puțin mai spre margine. În notație, octava de sus se scrie de obicei cu un punct deasupra notei; aici o marcăm <b>Sa·</b> (octavă de sus).</p><p>Mai întâi exersează <b>Sa → Sa·</b> pe aceeași digitație, apoi urcă scara până la Sa·. Atenție: octava de sus cere mai mult aer, iar intonația se verifică cu drone-ul.</p>',
      demo(el) { el.append(player(seqOf('0:2 7:2 0:2 7:2 7 8 9 10 11 12 13 14:3'.replace(' 14:3', ' 7:3')), 60)); flute(el); } },
    { id: 'drone', title: 'Drone Sa–Pa și intonația', level: 2, minutes: 8,
      html: '<p>În muzica indiană melodia se cântă peste un <b>drone</b> continuu (tanpura): de obicei <b>Pa – Sa – Sa – Sa</b> (cvinta, apoi tonica). Drone-ul îți arată dacă nota ta e „în bătaia” lui: când ești corect, sunetul se contopește, iar când ești fals apar bătăi neplăcute.</p><p>Pornește drone-ul de mai jos, cântă Sa și apoi Pa lângă el și ascultă cum se potrivesc. Aici drone-ul este sintetizat; un tanpura real sună mai bogat.</p>',
      demo(el) { flute(el); } },
    { id: 'ritm', title: 'Ritm și prima melodie', level: 2, minutes: 10,
      html: '<p>Prima piesă: <b>Oda bucuriei</b> (Beethoven, domeniu public), cu notele ei în sargam: <i>Ga Ga Ma Pa | Pa Ma Ga Re | Sa Sa Re Ga | Ga· Re Re</i>. Cântă încet și numără 1-2-3-4. Melodia e și un exercițiu de legato: aerul curge fără oprire între note.</p><p>Poți încerca și <b>Twinkle</b> (melodie tradițională, domeniu public): Sa Sa Pa Pa Dha Dha Pa, Ma Ma Ga Ga Re Re Sa.</p>',
      demo(el) { el.append(h('h3', 'Oda bucuriei'), player(seqOf(ODA), 80), h('h3', 'Twinkle'), player(seqOf(MELO_SRG), 90), S.ui.metronome({ bpm: 80, beats: 4 })); } },
    { id: 'bhoopali', title: 'Primul raga: Bhoopali', level: 2, minutes: 12,
      html: '<p>Un <b>raga</b> este o schemă melodică, mai mult decât o scară: are note permise, note-cheie și reguli de mișcare. <b>Bhoopali</b> este un raga pentatonic: <b>Sa Re Ga Pa Dha</b> (fără Ma și fără Ni), echivalent cu pentatonica majoră Do Re Mi Sol La. Se asociază de obicei cu seara.</p><p>Urcare: Sa Re Ga Pa Dha Sa·. Coborâre: Sa· Dha Pa Ga Re Sa. În interpretarea reală contează și frazele și ornamentele caracteristice; de aceea, mai jos ai o <b>frază originală de exercițiu</b>, nu o compoziție tradițională.</p>',
      demo(el) { el.append(h('h3', 'Urcare'), player(seqOf(BHOOP_UP), 70), h('h3', 'Coborâre'), player(seqOf(BHOOP_DOWN), 70), h('h3', 'Frază originală de exercițiu'), player(seqOf(BHOOP_PHRASE), 70)); } },
    { id: 'meend', title: 'Meend și gamak (cu prudență)', level: 3, minutes: 10,
      html: '<p><b>Meend</b> este alunecarea legată între două note, făcută prin <b>ridicarea sau coborârea lentă a degetelor</b> (se acoperă/descoperă gaura pe jumătate), cu suflul neîntrerupt. <b>Gamak</b> este o oscilație rapidă, apăsată, pe o notă.</p><p class="note">Ornamentele se învață după ureche, cu profesorul. Demo-ul de mai jos este doar o ilustrare a alunecării Ga → Re → Sa; nu înlocuiește ascultarea unui interpret.</p>',
      demo(el) {
        const b = (label, from, to) => h('button.btn', { type: 'button', onclick: () => { const v = voice(midiOf(from), { dur: undefined }); const f2 = M.freq(midiOf(to)); setTimeout(() => v.setFreq(f2, 0.12), 400); setTimeout(() => v.stop(), 1500); } }, label);
        el.append(h('div.card.row', b('Meend Ga → Re', 2, 1), b('Meend Re → Sa', 1, 0), b('Meend Sa → Pa', 0, 4)));
      } },
  ];

  /* ================= TABURI ================= */
  function tabCanta(el) { flute(el); }

  function tabAntrenament(el) {
    css();
    const sc = () => ({ ear: st.get('rec.ear', 0), fing: st.get('rec.fing', 0) });
    const box = h('div.col'); el.append(box);
    let mode = 'fing';
    const draw = () => {
      box.replaceChildren();
      const tabs = h('div.row', ...[['fing', 'Digitație → nota'], ['ear', 'Ascultă → nota']].map(([k, l]) => h('button.btn', { type: 'button', 'aria-pressed': mode === k, onclick: () => { mode = k; draw(); } }, l)));
      const d = Math.floor(Math.random() * 7); let done = false, tries = 0;
      const fb = h('p', { 'aria-live': 'polite' }, 'Alege nota.');
      const rec = h('span.chip', 'Record: ' + sc()[mode] + ' la rând');
      let run = st.get('run.' + mode, 0);
      const q = mode === 'fing' ? h('div.card.row', mini(d), h('span.muted', 'Ce notă (sargam) se cântă cu această digitație?')) : h('div.card.row', h('button.btn.primary', { type: 'button', onclick: () => voice(midiOf(d), { dur: 1.1 }) }, '▶ Ascultă nota'), h('span.muted', 'Ce notă ai auzit? (Sa = ' + westOf(0) + ')'));
      const ans = h('div.row', ...SW.map((s, i) => h('button.btn', { type: 'button', style: { minWidth: '56px' }, onclick: (e) => {
        if (done) return; tries++;
        if (i === d) { done = true; run = tries === 1 ? run + 1 : 0; st.set('run.' + mode, run); if (run > sc()[mode]) st.set('rec.' + mode, run); fb.className = 'good'; fb.textContent = 'Corect: ' + SW[d].n + ' (' + westOf(d) + '). Serie curentă: ' + run; e.target.classList.add('on'); setTimeout(draw, 1000); }
        else { fb.className = 'bad'; fb.textContent = 'Nu e ' + s.n + '. Mai încearcă.'; run = 0; st.set('run.' + mode, 0); }
      } }, s.n)));
      box.append(tabs, q, ans, fb, rec);
      if (mode === 'ear') { /* sunetul pornește la click */ }
    };
    draw();
    // ritm: întreabă tempo
    el.append(h('div.card.col', h('h3', 'Respirație cu metronomul'), h('p.muted', 'Ține Sa pe 4 timpi, odihnește 2, de zece ori.'), S.ui.metronome({ bpm: 60, beats: 6 })));
  }

  function tabRaga(el) {
    css();
    const out = h('div.col');
    out.append(h('div.card.col', h('h3', 'Raga Bhoopali'), h('p', 'Note: Sa Re Ga Pa Dha (fără Ma și Ni). Nota-cheie principală (vadi): Ga; secundară (samvadi): Dha. De obicei se cântă seara.'), h('p.muted.small', 'Informațiile de context sunt rezumate; ascultă interpreți reali ca să prinzi caracterul ragăi.'),
      h('div.bansuri-seq', ...[0, 1, 2, 4, 5, 7].map((p) => h('span', swName(p)))),
      h('div.row', saSelect()), player(seqOf(BHOOP_UP), 70), player(seqOf(BHOOP_DOWN), 70), player(seqOf(BHOOP_PHRASE), 70)));
    out.append(h('div.card.col', h('h3', 'Scara shuddha (Sa–Ni)'), player(seqOf('0 1 2 3 4 5 6 7'), 90)));
    el.append(out);
  }

  function tabDigitatii(el) {
    css();
    const rows = SW.map((s, d) => h('tr', h('th', s.n), h('td', westOf(d)), h('td', mini(d)), h('td', d === 0 ? 'toate acoperite' : 'se ridică ' + (d === 1 ? 'gaura 6' : 'găurile ' + (7 - d) + '–6'))));
    el.append(h('div.card.col', h('h3', 'Digitații (model didactic)'), h('div.scroll-x', h('table.bansuri-tbl', h('thead', h('tr', h('th', 'Sargam'), h('th', 'Echivalent'), h('th', 'Găuri 1→6 (plin = acoperit)'), h('th', 'Descriere'))), h('tbody', ...rows))),
      h('p.note', 'Simplificare didactică: digitație de flaut cu 6 găuri, cu Sa mobil. Bansuri reale (mărime, școală) pot folosi digitații și poziții ale lui Sa diferite; confirmă cu un profesor. Octava de sus: aceeași digitație, suflu mai ferm.'),
      h('div.scroll-x', h('table.bansuri-tbl', h('thead', h('tr', h('th', 'Note'), h('th', 'Octava de jos'), h('th', 'Octava de sus'))), h('tbody', ...SW.map((s, d) => h('tr', h('th', s.n), h('td', westOf(d)), h('td', westOf(d + 7)))))))));
  }

  S.register({
    id: ID, name: 'Bansuri', family: 'Suflători',
    tagline: 'Flautul de bambus al muzicii indiene: Sa Re Ga Ma Pa Dha Ni, drone și raga.',
    intro: 'Un flaut transversal din bambus cu șase găuri. Învață sargam-ul, suflul calm, drone-ul Sa–Pa și primul raga.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: tabCanta },
      { id: 'antrenament', label: 'Antrenament', render: tabAntrenament },
      { id: 'raga', label: 'Melodii și raga', render: tabRaga },
      { id: 'digitatii', label: 'Digitații', render: tabDigitatii },
    ],
  });
})();
