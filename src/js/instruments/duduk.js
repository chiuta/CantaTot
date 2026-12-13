/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul DUDUK (oboi armean cu trestie dublă). Model didactic simplificat în La. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'duduk';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };

  /* ===== model didactic (SIMPLIFICAT) =====
     Duduk „în La”: cu toate cele 9 găuri acoperite sună La3 (aprox.); ridicând degetele de jos în sus
     obținem o scară diatonică (La major) pe 9 trepte. Digitațiile reale diferă ușor între meșteri și
     acordaje; cere-le profesorului. */
  const NOTES = [
    { m: 57, ro: 'La', en: 'A3' }, { m: 59, ro: 'Si', en: 'B3' }, { m: 61, ro: 'Do♯', en: 'C♯4' },
    { m: 62, ro: 'Re', en: 'D4' }, { m: 64, ro: 'Mi', en: 'E4' }, { m: 66, ro: 'Fa♯', en: 'F♯4' },
    { m: 68, ro: 'Sol♯', en: 'G♯4' }, { m: 69, ro: 'La', en: 'A4' }, { m: 71, ro: 'Si', en: 'B4' },
  ];
  // holes: 10 = degetul/ gaura; vector de 9: 8 pe față (sus→jos) + degetul mare (index 8). 1 = acoperită.
  function holesFor(i) {
    // i = 0..7: se ridică i degete de jos în sus pe față; i = 8: față deschisă + police deschis
    const front = []; for (let k = 0; k < 8; k++) front.push(k < 8 - Math.min(i, 8) ? 1 : 0);
    return front.concat([i >= 8 ? 0 : 1]);
  }
  const label = (i) => NOTES[i].ro + ' (' + NOTES[i].en + ')';

  /* ===== sunet ===== */
  const live = new Set(), cleanups = [];
  function hush() { live.forEach((v) => { try { v.stop(); } catch (e) {} }); live.clear(); }
  function leave() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { console.error(e); } } hush(); }
  function onLeave(fn) { if (fn) cleanups.push(fn); S.onLeave(leave); }
  function later(fn, ms) { const id = setTimeout(fn, ms); onLeave(() => clearTimeout(id)); return id; }
  // Timbru nazal: parțiale bogate, accent pe armonicele medii, filtru, vibrato lent.
  const NASAL = [1, 0.55, 0.9, 0.35, 0.6, 0.22, 0.3, 0.12, 0.14];
  function voice(m, o = {}) {
    const v = A.tone(m, { partials: NASAL, when: o.when, dur: o.dur == null ? null : o.dur, gain: o.gain == null ? 0.16 : o.gain, attack: 0.06, release: 0.18, sustain: 0.9, cutoff: 2300, q: 2.2, vibrato: o.vib === false ? undefined : { rate: 4.8, depth: 6, delay: 0.35 } });
    live.add(v); onLeave(); return v;
  }
  function drone(i) {
    // dam: notă lungă, mai joasă (două octave sub, aprox.) — fără vibrato, mai blândă
    const v = A.tone(NOTES[i].m - 12, { partials: [1, 0.5, 0.7, 0.2, 0.3, 0.1], dur: null, gain: 0.11, attack: 0.5, release: 0.5, cutoff: 1400, q: 1 });
    live.add(v); onLeave(); return v;
  }
  const play = (i, dur) => voice(NOTES[i].m, { when: A.now() + 0.02, dur: dur || 1.2 });

  /* ===== CSS ===== */
  if (!document.getElementById('duduk-css')) {
    const css = document.createElement('style'); css.id = 'duduk-css';
    css.textContent = `
.duduk-body{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}
.duduk-pipe{display:flex;flex-direction:column;align-items:center;gap:6px;background:#3b2a1a;border-radius:30px 30px 12px 12px;padding:14px 14px 12px;border:2px solid #7b5a3a;min-width:84px}
.duduk-reed{width:26px;height:22px;background:#c9a96a;border-radius:4px 4px 0 0;margin-top:-4px}
.duduk-hole{width:38px;height:38px;border-radius:50%;border:2px solid #1d1209;background:#0d0804;display:flex;align-items:center;justify-content:center;font-size:.72rem;color:#d9e2dd;font-weight:700}
.duduk-hole.on{background:#e0a443;color:#14201e;border-color:#f0c97c}
.duduk-hole.thumb{border-radius:8px;margin-top:6px}
.duduk-hole.s{width:26px;height:26px;font-size:.6rem;border-width:1.5px}
.duduk-hole.s.thumb{margin-top:3px}
.duduk-keys{display:flex;flex-direction:column;gap:6px;flex:1;min-width:210px}
.duduk-key{min-height:42px;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left}
.duduk-key[aria-pressed="true"]{background:#3a2e17!important;border-color:#e0a443!important}
.duduk-fingers{display:flex;gap:14px;flex-wrap:wrap}
.duduk-mini{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--surface);min-width:76px}
.duduk-mini .duduk-pipe{padding:6px 6px 6px;gap:3px;border-radius:14px 14px 8px 8px;min-width:0}
.duduk-mini b{font-size:.82rem}
.duduk-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.duduk-choice{min-height:44px}
.duduk-seq{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}
.duduk-seq span{padding:4px 8px;border-radius:6px;border:1px solid var(--line);font-size:.85rem;background:var(--surface)}
.duduk-seq span.cur{background:var(--brass);color:#14201e;border-color:var(--brass)}
.duduk-wrap{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
`;
    document.head.append(css);
  }

  /* ===== componente ===== */
  function pipe(i, small) {
    const hs = holesFor(i), box = h('div.duduk-pipe', { 'aria-label': 'Digitație pentru ' + label(i) }, h('div.duduk-reed'));
    for (let k = 0; k < 8; k++) box.append(h('div.duduk-hole' + (small ? '.s' : '') + (hs[k] ? '.on' : ''), String(k + 1)));
    box.append(h('div.duduk-hole.thumb' + (small ? '.s' : '') + (hs[8] ? '.on' : ''), 'P'));
    return box;
  }
  function holeDemo(el) {
    const out = h('p.num', ''), wrap = h('div.duduk-wrap'); let cur = 0;
    const show = (i) => { cur = i; wrap.replaceChildren(pipe(i), h('div', h('div.eyebrow', 'Nota'), h('h3', label(i)), h('p.small.muted', 'Galben = acoperită. 1–8 pe față (de sus în jos), P = police pe spate. Degete ridicate: ' + Math.min(i, 8) + '.'))); play(i); };
    const row = h('div.row', { style: { flexWrap: 'wrap' } }, NOTES.map((n, i) => h('button.btn', { type: 'button', style: { minHeight: '40px' }, onclick: () => show(i) }, n.ro)));
    el.append(h('div.stage', row, wrap, out)); show(0);
  }
  function scaleDemo(el) {
    const seq = h('div.duduk-seq', NOTES.map((n) => h('span', n.ro))); let busy = false;
    const go = (dir) => {
      if (busy) return; busy = true;
      const order = dir > 0 ? NOTES.map((_, i) => i) : NOTES.map((_, i) => 8 - i), t0 = A.now() + 0.05;
      order.forEach((i, k) => { voice(NOTES[i].m, { when: t0 + k * 0.6, dur: 0.55 }); later(() => { [...seq.children].forEach((c, j) => c.classList.toggle('cur', j === i)); }, 60 + k * 600); });
      later(() => { busy = false; [...seq.children].forEach((c) => c.classList.remove('cur')); }, 60 + order.length * 600);
    };
    el.append(h('div.card', seq, h('div.row', h('button.btn.primary', { type: 'button', onclick: () => go(1) }, 'Scara în sus'), h('button.btn', { type: 'button', onclick: () => go(-1) }, 'Scara în jos'))));
  }
  function droneDemo(el) {
    let d = null, di = 0; const info = h('p.small.muted', 'Dam oprit.');
    const sel = h('select.input', { 'aria-label': 'Nota damului', onchange: () => { di = +sel.value; if (d) { d.stop(); d = drone(di); } } }, [0, 3, 4, 7].map((i) => h('option', { value: i }, NOTES[i].ro + ' (dam, o octavă sau două mai jos)')));
    const b = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (d) { d.stop(); d = null; b.setAttribute('aria-pressed', 'false'); b.textContent = 'Pornește damul'; info.textContent = 'Dam oprit.'; }
      else { d = drone(di); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Oprește damul'; info.textContent = 'Cântă acum scara peste dam. Observă notele care „se așază” și cele care freamătă.'; }
    } }, 'Pornește damul');
    onLeave(() => { if (d) { d.stop(); d = null; } });
    const keys = h('div.row', { style: { flexWrap: 'wrap' } }, NOTES.map((n, i) => h('button.btn', { type: 'button', style: { minHeight: '40px' }, onclick: () => play(i, 1.1) }, n.ro)));
    el.append(h('div.stage', h('div.row', { style: { flexWrap: 'wrap' } }, sel, b), keys, info));
  }
  function breathDemo(el) {
    let on = false, v = null;
    const info = h('p.small.muted', 'Apasă și ține: o notă continuă. Eliberează pentru a opri.');
    const b = h('button.btn.primary', { type: 'button', style: { minHeight: '56px', touchAction: 'none' }, 'aria-label': 'Ține apăsat pentru nota lungă' }, 'Ține apăsat: notă lungă (Mi)');
    const down = (e) => { e.preventDefault(); if (v) return; v = voice(NOTES[4].m, {}); on = true; };
    const up = () => { if (v) { v.stop(); v = null; } };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
    onLeave(up);
    el.append(h('div.stage', b, info));
  }
  function ornDemo(el) {
    const mk = (txt, fn) => h('button.btn', { type: 'button', style: { minHeight: '44px' }, onclick: fn }, txt);
    const t = () => A.now() + 0.03;
    el.append(h('div.stage', h('div.row', { style: { flexWrap: 'wrap' } },
      mk('Notă simplă', () => voice(NOTES[4].m, { when: t(), dur: 1.6, vib: false })),
      mk('Cu vibrato lent', () => voice(NOTES[4].m, { when: t(), dur: 2.2 })),
      mk('Apogiatură (Fa♯→Mi)', () => { const w = t(); voice(NOTES[5].m, { when: w, dur: 0.1, vib: false }); voice(NOTES[4].m, { when: w + 0.09, dur: 1.5 }); }),
      mk('Alunecare (Re→Mi)', () => { const w = t(), v = A.tone(NOTES[4].m, { partials: NASAL, when: w, dur: 1.6, gain: 0.16, attack: 0.05, cutoff: 2300, q: 2.2, glideFrom: M.freq(NOTES[3].m), vibrato: { rate: 4.8, depth: 6, delay: 0.5 } }); live.add(v); onLeave(); })),
      h('p.small.muted', 'Sunetul real al unui duduk e mai cald și mai bogat; aici e o simulare simplă.')));
  }

  /* ===== melodii ===== */
  const TUNES = [
    { id: 'oda', title: 'Odă bucuriei (Beethoven, domeniu public)', bpm: 84, note: 'Aceeași melodie, în La major, pe primele 5 trepte (La–Mi). Cântă-o legat, cu un singur suflu pe frază.',
      seq: [[2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 1], [1, 1], [2, 1], [2, 1.5], [1, 0.5], [1, 2],
        [2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 1], [1, 1], [2, 1], [1, 1.5], [0, 0.5], [0, 2]] },
    { id: 'scanteie', title: 'Ah, vous dirai-je, maman (melodie populară franceză, domeniu public)', bpm: 88, note: 'Cunoscută la noi ca „Twinkle, twinkle”. Treptele 1–6 ale scării (La–Fa♯).',
      seq: [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2],
        [4, 1], [4, 1], [3, 1], [3, 1], [2, 1], [2, 1], [1, 2], [4, 1], [4, 1], [3, 1], [3, 1], [2, 1], [2, 1], [1, 2],
        [0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]] },
    { id: 'motiv', title: 'Motiv lent peste dam (ORIGINAL)', bpm: 60, drone: 0, note: 'Motiv ORIGINAL scris pentru lecție, în spiritul liniștit al repertoriului cu dam; nu e o melodie tradițională. Pornește damul pe La și cântă încet.',
      seq: [[0, 2], [2, 1], [4, 1], [3, 2], [2, 2], [1, 1], [2, 1], [0, 4], [4, 2], [5, 1], [4, 1], [3, 2], [2, 2], [4, 1], [3, 1], [1, 2], [0, 4]] },
  ];
  function tuneCard(T) {
    const seq = h('div.duduk-seq', T.seq.map((s) => h('span', NOTES[s[0]].ro))); let busy = false, d = null;
    const stopAll = () => { if (d) { d.stop(); d = null; } busy = false; };
    onLeave(stopAll);
    const withDrone = T.drone != null;
    const b = h('button.btn.primary', { type: 'button', onclick: () => {
      if (busy) return; busy = true; const sp = 60 / T.bpm, t0 = A.now() + 0.1; let t = 0;
      if (withDrone) d = drone(T.drone);
      T.seq.forEach((s, k) => { const w = t * sp; voice(NOTES[s[0]].m, { when: t0 + w, dur: s[1] * sp * 0.95 }); later(() => { [...seq.children].forEach((c, j) => c.classList.toggle('cur', j === k)); }, 100 + w * 1000); t += s[1]; });
      later(() => { [...seq.children].forEach((c) => c.classList.remove('cur')); stopAll(); }, 200 + t * sp * 1000);
    } }, 'Ascultă');
    const best = st.get('best.' + T.id, 0);
    return h('div.card', h('h3', T.title), h('p.small.muted', T.note), seq, h('div.row', b, h('button.btn', { type: 'button', onclick: () => { stopAll(); hush(); [...seq.children].forEach((c) => c.classList.remove('cur')); } }, 'Oprește')),
      h('p.small.muted', 'Tempo: ' + T.bpm + ' bătăi/min. ' + (best ? 'Recordul tău: ' + best + ' note din 10.' : '')));
  }

  /* ===== taburi ===== */
  function tabPlay(el) {
    let held = null, heldI = -1, drn = null, vis = st.get('vis', 0);
    const view = h('div'), keys = h('div.duduk-keys'), status = h('p.small.muted', 'Atinge o notă (sau apasă tastele 1–9). Notele sună cât ții apăsat.');
    const showPipe = (i) => view.replaceChildren(pipe(i), h('div.eyebrow', { style: { textAlign: 'center' } }, label(i)));
    const stop = () => { if (held) { held.stop(); held = null; } if (heldI >= 0) keys.children[heldI].setAttribute('aria-pressed', 'false'); heldI = -1; };
    const start = (i) => { if (held && heldI === i) return; if (held) { held.stop(); keys.children[heldI].setAttribute('aria-pressed', 'false'); } heldI = i; held = voice(NOTES[i].m, {}); keys.children[i].setAttribute('aria-pressed', 'true'); showPipe(i); };
    NOTES.forEach((n, i) => {
      const k = h('button.btn.duduk-key', { type: 'button', 'aria-pressed': 'false', 'aria-label': label(i) }, h('span', h('kbd', String(i + 1)), ' ' + n.ro), h('span.small.muted', n.en));
      k.addEventListener('pointerdown', (e) => { e.preventDefault(); k.setPointerCapture && k.setPointerCapture(e.pointerId); start(i); });
      k.addEventListener('pointerup', stop); k.addEventListener('pointercancel', stop);
      keys.append(k);
    });
    const kd = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const n = +e.key; if (n >= 1 && n <= 9) start(n - 1); };
    const ku = (e) => { const n = +e.key; if (n >= 1 && n <= 9 && heldI === n - 1) stop(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); if (drn) { drn.stop(); drn = null; } stop(); });
    const db = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (drn) { drn.stop(); drn = null; db.setAttribute('aria-pressed', 'false'); db.textContent = 'Dam (La) oprit'; }
      else { drn = drone(0); db.setAttribute('aria-pressed', 'true'); db.textContent = 'Dam (La) pornit'; }
    } }, 'Dam (La) oprit');
    showPipe(0);
    el.append(h('div.stage', h('div.duduk-body', h('div.scroll-x', view), keys), h('div.row', db, status)),
      h('p.note', 'Duduk-ul real se cântă cu doar două mâini, cu trestia (ghamîș) în gură; aici apeși direct nota dorită. Digitațiile sunt un model simplificat.'));
  }
  function tabTrain(el) {
    let mode = st.get('mode', 'ear'), cur = -1, score = 0, tot = 0, ans = false;
    const body = h('div'), scoreEl = h('p.num', ''), fb = h('p', '');
    const upd = () => { scoreEl.textContent = 'Scor: ' + score + ' / ' + tot + ' · Record: ' + st.get('rec', 0); };
    const next = () => {
      ans = false; fb.textContent = ''; cur = Math.floor(Math.random() * 9); body.replaceChildren();
      if (mode === 'ear') { play(cur); body.append(h('p', 'Ascultă și alege nota.'), h('button.btn', { type: 'button', onclick: () => play(cur) }, 'Mai ascult o dată')); }
      else body.append(h('p', 'Ce notă corespunde acestei digitații?'), h('div.scroll-x', pipe(cur)));
      const opts = h('div.duduk-opts'), seen = new Set();
      NOTES.forEach((n, i) => { if (seen.has(n.ro + n.en)) return; opts.append(h('button.btn.duduk-choice', { type: 'button', onclick: () => pick(i) }, n.ro + ' (' + n.en + ')')); });
      body.append(opts);
    };
    const pick = (i) => {
      if (ans) return; ans = true; tot++;
      if (i === cur) { score++; fb.className = 'good'; fb.textContent = 'Corect: ' + label(cur) + '.'; } else { fb.className = 'bad'; fb.textContent = 'Era ' + label(cur) + '.'; }
      if (score > st.get('rec', 0)) st.set('rec', score);
      upd(); play(cur); later(next, 1300);
    };
    const mb = (id, t) => h('button.btn', { type: 'button', 'aria-pressed': String(mode === id), onclick: () => { mode = id; st.set('mode', id); [...mbar.children].forEach((c, j) => c.setAttribute('aria-pressed', String(['ear', 'fing'][j] === id))); next(); } }, t);
    const mbar = h('div.row', mb('ear', 'După ureche'), mb('fing', 'După digitație'));
    el.append(h('div.card', mbar, body, fb, scoreEl)); upd(); next();
  }
  function tabTunes(el) { el.append(h('div.grid', TUNES.map(tuneCard))); }
  function tabFing(el) {
    el.append(h('p.prose', 'Digitațiile modelului didactic (La): galben = gaură acoperită. 1–8 pe față, P = police pe spate. Pe un instrument real consultă și profesorul.'),
      h('div.duduk-fingers', NOTES.map((n, i) => h('div.duduk-mini', pipe(i, true), h('b', n.ro), h('span.small.muted', n.en)))),
      h('p.note', 'Ambitus aproximativ: o nonă (nouă trepte), cam La3–Si4 la duduk-ul în La. Duduk-urile există în mai multe acordaje (de exemplu La, Si♭, Do); transpunerea e simplă: aceeași digitație, alt sunet absolut.'));
  }

  /* ===== lecții ===== */
  const L = (id, title, level, minutes, html, demo) => ({ id, title, level, minutes, html, demo });
  const lessons = [
    L('instrument', 'Cunoaște duduk-ul', 1, 6,
      '<p>Duduk-ul este un instrument armean de suflat, din lemn (tradițional de caisă), cu <b>trestie dublă</b> (ghamîș): două lamele subțiri de trestie se apropie și vibrează între ele, ca la oboi. Tubul are, în varianta clasică, <b>8 găuri pe față</b> și <b>una pe spate</b>, pentru police.</p><p>Timbrul este cald și nazal. UNESCO a proclamat „Duduk-ul și muzica lui” capodoperă a patrimoniului oral și imaterial al umanității în 2005 (înscris pe Lista reprezentativă în 2008).</p><p>Apasă notele de mai jos și urmărește cum se schimbă digitația.</p>', holeDemo),
    L('pozitia', 'Poziția și prinderea', 1, 6,
      '<p>Ține duduk-ul în fața ta, ușor înclinat în jos. Mâna stângă acoperă găurile de sus, cea dreaptă pe cele de jos; policele sprijină și acoperă gaura de pe spate. Folosește <b>pulpa</b> degetelor, nu vârfurile, ca să acoperi complet găurile.</p><p>Umerii relaxați, spatele drept. Ghamîșul se ia în gură ușor, cu buzele moi peste dinți, fără să strângi. Exersează apăsarea notelor de mai jos și fii atent că toate găurile acoperite sunt etanșe.</p>', holeDemo),
    L('trestia', 'Trestia și suflul', 1, 8,
      '<p>Trestia trebuie umezită înainte de cântat (se ține scurt în apă sau în gură). Suflă calm, constant, ca și cum ai încălzi o oglindă. Prea mult aer face sunetul strident, prea puțin îl face să se piardă.</p><p>Apasă și ține butonul mai jos: ascultă cât de stabilă e nota. Încearcă să-ți imaginezi un suflu lung și egal, fără tremur.</p>', breathDemo),
    L('prima', 'Prima notă și notele lungi', 1, 8,
      '<p>Începe cu toate găurile acoperite: aceasta e cea mai joasă notă (La în modelul nostru). Exersează note lungi de 8 secunde, apoi ridică câte un deget, de jos în sus, și ascultă cum urcă sunetul.</p><p>Obiectiv: sunet drept, fără oscilații, cu atac moale.</p>', holeDemo),
    L('scara', 'Scara diatonică', 1, 8,
      '<p>Ridică pe rând câte un deget, de jos în sus: obții o scară diatonică (La major în modelul nostru) pe nouă trepte. Cântă în sus și în jos, legat, fără să reîncepi suflul la fiecare notă.</p><p>Repetă lent, cu metronom, câte o notă pe bătaie.</p>', scaleDemo),
    L('dam', 'Dam-ul: nota de acompaniament', 2, 10,
      '<p>În muzica armeană duduk-ul este însoțit de obicei de un al doilea instrumentist care ține <b>dam-ul</b> (drona): o notă lungă, joasă, pe care se sprijină melodia. Dam-ul dă „podeaua” modală a piesei.</p><p>Pornește dam-ul pe La, apoi cântă scara. Observă cum fiecare treaptă sună diferit față de el: unele se „așază”, altele creează tensiune.</p>', droneDemo),
    L('respiratie', 'Respirația și frazarea', 2, 10,
      '<p>Frazele se leagă cu respirații discrete. Interpreții avansați folosesc <b>respirația circulară</b> (se inspiră pe nas în timp ce obrajii împing aerul), dar este o tehnică dificilă; învață-o doar cu un profesor, ca să nu-ți încordezi gâtul și obrajii.</p><p>La început alege locurile de respirat la capătul unei fraze și păstrează nota următoare fără pauză bruscă.</p>', breathDemo),
    L('ornamente', 'Vibrato, apogiatură, alunecare', 2, 10,
      '<p>Expresivitatea vine din detalii mici: un <b>vibrato lent</b> pe notele lungi, o <b>apogiatură</b> scurtă înaintea notei principale, o <b>alunecare</b> (slide) dintr-o notă vecină. Dozează cu gust: ornamentele sunt condiment, nu fundament.</p>', ornDemo),
    L('piesa1', 'Prima melodie: Odă bucuriei', 2, 10,
      '<p>Cântă prima melodie din domeniul public. Ascult-o, apoi cântă-o încet, în gând și apoi cu duduk-ul. Folosește treptele La–Mi.</p><p>Mergi în tabul „Melodii” pentru toate piesele.</p>', (el) => el.append(tuneCard(TUNES[0]))),
    L('dampiesa', 'Melodie peste dam', 3, 12,
      '<p>Motivul original din tabul „Melodii” e gândit peste dam. Cântă-l încet, ascultând permanent nota joasă: dacă te îndepărtezi de ea, simți imediat.</p>', (el) => el.append(tuneCard(TUNES[2]))),
  ];

  S.register({
    id: ID, name: 'Duduk', family: 'Suflători',
    tagline: 'Oboiul armean cu trestie dublă: sunet cald, nazal, însoțit de dam.',
    intro: 'Duduk-ul este un instrument armean cu trestie dublă, 8 găuri pe față și una pentru police. Învață poziția, suflul, scara, dam-ul și primele melodii.',
    lessons,
    tabs: [
      { id: 'cant', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'melodii', label: 'Melodii', render: tabTunes },
      { id: 'digitatii', label: 'Digitații', render: tabFing },
    ],
  });
})();
