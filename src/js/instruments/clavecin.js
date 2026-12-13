/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul CLAVECIN (coarde ciupite, fără dinamică prin atingere). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil ---------- */
  if (!document.getElementById('clavecin-style')) {
    const st = document.createElement('style');
    st.id = 'clavecin-style';
    st.textContent = `
.clavecin-kb { position: relative; height: 150px; user-select: none; -webkit-user-select: none; touch-action: none; margin: 4px 0; }
.clavecin-w { position: absolute; top: 0; height: 150px; box-sizing: border-box; background: #efe6cf; border: 1px solid #5b4b2e; border-radius: 0 0 6px 6px; cursor: pointer; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 6px; color: #5b4b2e; font: 600 .72rem var(--font-body); }
.clavecin-b { position: absolute; top: 0; height: 92px; width: 26px; box-sizing: border-box; background: #2a2118; border: 1px solid #000; border-radius: 0 0 4px 4px; cursor: pointer; z-index: 2; color: #d9c9a3; font: 600 .62rem var(--font-body); display: flex; align-items: flex-end; justify-content: center; padding-bottom: 4px; }
.clavecin-w.on { background: #e0a443; }
.clavecin-b.on { background: #b9791a; }
.clavecin-w.ok { background: #5fc391; } .clavecin-w.no { background: #ef7d70; }
.clavecin-w.hint { box-shadow: inset 0 0 0 3px #e0a443; }
.clavecin-regs { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.clavecin-regs .btn { min-width: 64px; }
.clavecin-prompt { font: 800 1.8rem/1.15 var(--font-display); }
.clavecin-prompt b { color: #e0a443; }
.clavecin-fb.ok { color: #5fc391; } .clavecin-fb.no { color: #ef7d70; }
.clavecin-score { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: .92rem; }
.clavecin-list { display: flex; flex-direction: column; gap: 12px; }
.clavecin-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.clavecin-tbl { width: 100%; border-collapse: collapse; font-size: .92rem; }
.clavecin-tbl th, .clavecin-tbl td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
.clavecin-check label { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; border-bottom: 1px solid var(--line); cursor: pointer; min-height: 40px; }
.clavecin-check input { width: 20px; height: 20px; margin-top: 2px; accent-color: var(--spruce); flex: 0 0 auto; }
.clavecin-orn { font-size: 1.4rem; font-family: var(--font-display); }
`;
    document.head.append(st);
  }

  /* ---------- registre + sunet ---------- */
  const reg = Object.assign({ e8: true, f4: false, lute: false }, S.store.get('clavecin.reg', {}));
  const saveReg = () => S.store.set('clavecin.reg', reg);
  const RON = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const WHITE_PC = [0, 2, 4, 5, 7, 9, 11];
  const isBlack = (m) => WHITE_PC.indexOf(((m % 12) + 12) % 12) < 0;
  const rn = (m) => M.ro(m) + (m >= 60 && m < 72 ? '' : '');
  const nameRO = (m) => M.ro(m);

  // O notă de clavecin: intensitate FIXĂ (nu depinde de atingere). Returnează {stop(at)}.
  function voice(m, when, regs) {
    let r = regs || reg; const f = M.freq(m), hs = [];
    let n = (r.e8 ? 1 : 0) + (r.f4 ? 1 : 0) + (r.lute ? 1 : 0);
    if (!n) { n = 1; r = { e8: true }; }
    const g = 0.5 / Math.sqrt(n);
    if (r.e8) hs.push(A.pluck(f, { when, gain: g, bright: 0.75, dur: 2.4 }));
    if (r.f4) hs.push(A.pluck(f * 2, { when, gain: g * 0.85, bright: 0.8, dur: 2.4 }));
    if (r.lute) hs.push(A.pluck(f, { when, gain: g * 0.9, bright: 0.3, dur: 1.4 }));
    return { stop(at) { hs.forEach((x) => x.stop(at)); } };
  }

  // ornamente (în Do major: vecini diatonici pentru clapele albe)
  function upper(m) { const pc = ((m % 12) + 12) % 12; return m + (pc === 4 || pc === 11 ? 1 : isBlack(m) ? 1 : 2); }
  function lower(m) { const pc = ((m % 12) + 12) % 12; return m - (pc === 0 || pc === 5 ? 1 : isBlack(m) ? 1 : 2); }
  // întoarce [{m, t, d}] (secunde)
  function expand(m, kind, dur) {
    if (kind === 't' && dur >= 0.4) {
      let n = Math.max(4, Math.floor(dur / 0.085)); if (n % 2) n--;
      const d = dur / n, ev = [];
      for (let i = 0; i < n; i++) ev.push({ m: (n - 1 - i) % 2 === 0 ? m : upper(m), t: i * d, d });
      return ev;
    }
    if (kind === 'm' && dur >= 0.3) return [{ m, t: 0, d: 0.07 }, { m: lower(m), t: 0.07, d: 0.07 }, { m, t: 0.14, d: dur - 0.14 }];
    return [{ m, t: 0, d: dur }];
  }

  /* ---------- claviatură ---------- */
  // lo..hi = MIDI; opts: {onDown(m), onUp(m), labels:'ro'|'none', play:true}
  function keyboard(lo, hi, opts = {}) {
    const W = opts.w || 44, keys = {}, el = h('div.clavecin-kb');
    let wi = 0;
    for (let m = lo; m <= hi; m++) {
      const blk = isBlack(m);
      const k = h('div.' + (blk ? 'clavecin-b' : 'clavecin-w'), { 'data-m': m, role: 'button', 'aria-label': M.name(m) });
      if (blk) k.style.left = (wi * W - 13) + 'px';
      else { k.style.left = wi * W + 'px'; k.style.width = W + 'px'; wi++; if (opts.labels !== 'none') k.textContent = nameRO(m) + (m % 12 === 0 ? ' ' + (m / 12 - 1) : ''); }
      keys[m] = k; el.append(k);
    }
    el.style.width = (wi * W) + 'px';
    const down = new Map();
    el.addEventListener('pointerdown', (e) => {
      const k = e.target.closest('[data-m]'); if (!k) return;
      e.preventDefault();
      const m = Number(k.dataset.m); press(m, e.pointerId);
    });
    const rel = (e) => { const m = down.get(e.pointerId); if (m != null) release(m, e.pointerId); };
    el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel); el.addEventListener('pointerleave', rel);
    function press(m, id) {
      keys[m] && keys[m].classList.add('on');
      const v = opts.play === false ? null : voice(m);
      down.set(id, m);
      keys[m] && (keys[m]._v = v);
      opts.onDown && opts.onDown(m);
    }
    function release(m, id) {
      down.delete(id);
      const k = keys[m]; if (!k) return;
      k.classList.remove('on');
      if (k._v) { k._v.stop(A.now() + 0.01); k._v = null; }   // „săritura” oprește coarda: nu există sustain
      opts.onUp && opts.onUp(m);
    }
    const api = {
      el, keys, wrap: h('div.scroll-x', el),
      press: (m) => press(m, 'k' + m), release: (m) => release(m, 'k' + m),
      mark(m, c) { keys[m] && keys[m].classList.add(c || 'on'); },
      unmark(m, c) { keys[m] && keys[m].classList.remove(c || 'on'); },
      clear() { Object.values(keys).forEach((k) => k.classList.remove('on', 'ok', 'no', 'hint')); },
      flash(m, c, ms) { api.mark(m, c); setTimeout(() => api.unmark(m, c), ms || 400); },
    };
    return api;
  }

  /* ---------- redare secvențe ---------- */
  const players = new Set();
  function stopAll() { players.forEach((p) => p.stop()); players.clear(); }
  // seq: [{n: 'C4' | ['C3','E3'] | null, b: bătăi, o: 't'|'m'}]
  function play(seq, bpm, kb, onEnd) {
    S.onLeave(stopAll);
    const t0 = A.now() + 0.1, spb = 60 / bpm, timers = [], voices = [], snap = Object.assign({}, reg);
    let cur = 0;
    seq.forEach((e) => {
      const dur = e.b * spb;
      if (e.n) (Array.isArray(e.n) ? e.n : [e.n]).forEach((nn) => {
        const m = M.midi(nn);
        expand(m, e.o, dur).forEach((ev) => {
          const at = t0 + cur + ev.t, v = voice(ev.m, at, snap);
          v.stop(at + Math.max(0.05, ev.d * 0.93)); voices.push(v);
          if (kb) {
            timers.push(setTimeout(() => kb.mark(ev.m), (at - A.now()) * 1000));
            timers.push(setTimeout(() => kb.unmark(ev.m), (at - A.now() + ev.d * 0.93) * 1000));
          }
        });
      });
      cur += dur;
    });
    const p = {
      stop() { timers.forEach(clearTimeout); voices.forEach((v) => v.stop()); kb && kb.clear(); players.delete(p); onEnd && onEnd(); onEnd = null; },
    };
    timers.push(setTimeout(() => p.stop(), cur * 1000 + 600));
    players.add(p);
    return p;
  }
  const Q = (list) => list.map(([n, b, o]) => ({ n, b, o }));

  /* ---------- piese ---------- */
  const ODE = Q([
    ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
    ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1.5], ['D4', 0.5], ['D4', 2],
    ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
    ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1.5], ['C4', 0.5], ['C4', 2],
  ]);
  function arp(bass, a, b, c, d, e) { // modelul din Preludiul în Do: 8 note, repetat de două ori
    const g = [bass, a, b, c, d, b, c, d], out = [];
    for (let r = 0; r < 2; r++) g.forEach((n) => out.push([n, 0.5]));
    return out;
  }
  const PRELUDIU = Q([
    ...arp('C4', 'E4', 'G4', 'C5', 'E5'),
    ...arp('C4', 'D4', 'A4', 'D5', 'F5'),
    ...arp('B3', 'D4', 'G4', 'D5', 'F5'),
    ['C4', 4],
  ]);
  const CHORDS = [['C3', ['C4', 'E4', 'G4']], ['G2', ['B3', 'D4', 'G4']], ['A2', ['C4', 'E4', 'A4']], ['E2', ['B3', 'E4', 'G4']],
    ['F2', ['C4', 'F4', 'A4']], ['C3', ['C4', 'E4', 'G4']], ['F2', ['C4', 'F4', 'A4']], ['G2', ['B3', 'D4', 'G4']]];
  const CONTINUO = Q(CHORDS.map(([b, c]) => [[b].concat(c), 4]));
  const BAS_SOLO = Q(CHORDS.map(([b]) => [b, 4]));
  const DANS = Q([ // motiv ORIGINAL pentru acest curs, în Do major, 3/4
    ['E4', 1], ['G4', 1], ['C5', 1], ['B4', 2], ['G4', 1], ['A4', 1], ['F4', 1], ['D5', 1],
    ['E4', 1], ['G4', 1], ['C5', 1], ['D5', 1, 'm'], ['E5', 1], ['C5', 1], ['A4', 1], ['B4', 1], ['G4', 1], ['C5', 3, 't'],
  ]);
  const PIECES = [
    { id: 'ode', title: 'Odă bucuriei (Beethoven, tema, domeniu public)', seq: ODE, bpm: 96, lo: 60, hi: 76, note: 'Doar mâna dreaptă, în Do major, pe pozițiile Mi–Sol. Fiecare notă = o bătaie, în afară de cele marcate cu punct.' },
    { id: 'prel', title: 'Preludiul în Do (J. S. Bach, BWV 846), primele trei măsuri', seq: PRELUDIU, bpm: 84, lo: 59, hi: 77, note: 'Doar tiparul de arpegii din primele măsuri (în partitura completă, mâna stângă ține și bas). Finalul pe Do este adăugat de curs.' },
    { id: 'bas', title: 'Bas și acorduri (progresie de tip „Canon”, domeniu public)', seq: CONTINUO, bpm: 60, lo: 40, hi: 69, note: 'Do – Sol – La minor – Mi minor – Fa – Do – Fa – Sol: o progresie clasică, aici în versiune simplificată de basso continuo (bas + triadă).' },
    { id: 'dans', title: 'Dans mic cu mordent și tril (motiv ORIGINAL)', seq: DANS, bpm: 108, lo: 64, hi: 77, note: 'Compus pentru curs, în 3/4. Mordent pe Re din măsura 3 și tril lung pe ultimul Do.' },
  ];

  /* ---------- widgeturi reutilizabile ---------- */
  function regBar() {
    const bar = h('div.clavecin-regs');
    const defs = [['e8', "8'"], ['f4', "4'"], ['lute', 'Lăută']];
    const btns = defs.map(([k, l]) => {
      const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!reg[k]), 'aria-label': 'Registrul ' + l, onclick() { reg[k] = !reg[k]; saveReg(); sync(); try { voice(72); } catch (e) {} } }, l);
      return b;
    });
    function sync() { btns.forEach((b, i) => b.setAttribute('aria-pressed', String(!!reg[defs[i][0]]))); }
    bar.append(h('span.small.muted', 'Registre:'), ...btns);
    return bar;
  }
  function playBtn(label, getSeq, bpm, kb) {
    let p = null;
    const b = h('button.btn.primary', { type: 'button', onclick() {
      if (p) { p.stop(); return; }
      b.textContent = 'Oprește';
      p = play(getSeq(), typeof bpm === 'function' ? bpm() : bpm, kb, () => { p = null; b.textContent = label; });
    } }, label);
    return b;
  }
  function mini(el, lo, hi, opts) {
    const kb = keyboard(lo, hi, opts || {});
    el.append(h('div.stage', regBar(), kb.wrap));
    return kb;
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'ce-este', title: 'Ce este clavecinul', level: 1, minutes: 5,
      html: `<p>Clavecinul este un instrument cu claviatură în care <b>coardele sunt ciupite</b> de niște pene mici (plectre) fixate în „săritori”. Când apeși o clapă, săritorul urcă și penea ciupește coarda; când ridici degetul, un amortizor oprește coarda.</p>
<p>Consecința esențială: <b>sunetul are mereu aceeași tărie</b>, indiferent cât de tare sau de încet apeși. Pianul (cu ciocănele) reacționează la atingere; clavecinul nu. Expresia vine din <b>durată, articulare, ornamente, tempo</b> și din registre.</p>
<p class="note">Încearcă mai jos: butonul „încet” și butonul „tare” produc exact același sunet.</p>`,
      demo(el) {
        const kb = mini(el, 60, 71, { w: 40, labels: 'ro' });
        el.append(h('div.row', h('button.btn', { type: 'button', onclick() { voice(67); } }, 'Apăs încet (Sol)'), h('button.btn', { type: 'button', onclick() { voice(67); } }, 'Apăs tare (Sol)')));
      } },
    { id: 'postura', title: 'Postura și mâna', level: 1, minutes: 5,
      html: `<p>Stai la mijlocul claviaturii, cu coatele aproximativ la înălțimea clapelor. Încheietura rămâne dreaptă, degetele ușor curbate, ca și cum ai ține o minge mică. Pe clavecin clapele sunt ușoare și mai înguste decât la pian: degetul apasă din vârf, fără greutatea brațului.</p>
<p>Pentru că nu poți „cânta tare cu greutatea brațului”, mâna trebuie să fie relaxată: orice încordare se aude doar ca ritm neregulat.</p>`,
      demo(el) {
        const items = ['Scaunul la înălțimea la care antebrațul e aproape orizontal', 'Umerii relaxați, fără să ridici brațele', 'Degetele curbate, vârful degetului pe clapă', 'Încheietura la nivelul dosului palmei, nici sus, nici jos', 'Apăs doar cât să ciupesc coarda; nu „bat” în clapă'];
        el.append(h('div.card.clavecin-check', h('h3', 'Verificare rapidă'), ...items.map((t, i) => {
          const id = S.store.get('clavecin.post.' + i, false);
          return h('label', h('input', { type: 'checkbox', checked: id ? 'checked' : null, onchange(e) { S.store.set('clavecin.post.' + i, e.target.checked); } }), h('span', t));
        })));
      } },
    { id: 'registre', title: "Registrele 8', 4' și lăută", level: 1, minutes: 7,
      html: `<p>Clavecinurile mari au mai multe rânduri de coarde, activate din manete (registre):</p>
<ul><li><b>8'</b> (se citește „opt picioare”): sunetul la înălțimea scrisă.</li><li><b>4'</b>: sună o octavă mai sus, mai strălucitor.</li><li><b>Lăută</b>: coarde ciupite foarte aproape de capăt, cu un timbru nazal, mai înfundat, evocând lăuta.</li></ul>
<p>Registrele se pot combina; <b>8' + 4'</b> sună plin și luminos. Schimbarea registrelor este modul prin care clavecinistul face contraste „tare/încet” (efect de terasă). Aici lăuta este o aproximare sintetică.</p>`,
      demo(el) {
        const kb = mini(el, 60, 71, { w: 40 });
        el.append(h('div.row', playBtn('Ascultă acordul Do major', () => Q([[['C4', 'E4', 'G4'], 2]]), 60, kb)));
      } },
    { id: 'clapele', title: 'Clapele și numele notelor', level: 1, minutes: 6,
      html: `<p>Clapele albe poartă notele <b>Do Re Mi Fa Sol La Si</b> (C D E F G A B). Clapele negre sunt diezii și bemolii. Găsești <b>Do</b> chiar la stânga grupului de <b>două</b> clape negre. Clavecinurile uzuale au 4–5 octave (de exemplu Fa–Fa).</p>
<p>La acest instrument ai la dispoziție o claviatură virtuală; apasă clapele și citește numele.</p>`,
      demo(el) {
        const out = h('div.small', 'Apasă o clapă.');
        const kb = keyboard(60, 83, { w: 40, onDown(m) { out.textContent = nameRO(m) + (isBlack(m) ? ' (clapă neagră: ' + M.name(m, false) + ')' : ' (' + M.name(m, false) + ')'); } });
        el.append(h('div.stage', regBar(), kb.wrap, out));
      } },
    { id: 'oda', title: 'Prima melodie: Odă bucuriei', level: 1, minutes: 8,
      html: `<p>Pune degetul 3 pe <b>Mi</b> și cântă tema lui Beethoven cu mâna dreaptă. Notele: Mi Mi Fa Sol | Sol Fa Mi Re | Do Do Re Mi | Mi (lung) Re (scurt) Re (lung). Cântă legat, cu lungimi egale: pe clavecin nu poți face crescendo, deci egalitatea ritmului contează.</p>`,
      demo(el) {
        const kb = mini(el, 60, 76, { w: 40 });
        el.append(h('div.row', playBtn('Ascultă tema', () => ODE.slice(0, 15), 90, kb)));
      } },
    { id: 'articulare', title: 'Legato și staccato: expresia fără dinamică', level: 2, minutes: 8,
      html: `<p>Fiindcă tăria e fixă, clavecinistul „vorbește” prin <b>articulare</b>: cât timp ține clapa. <b>Legato</b> = clapa următoare se apasă exact când se ridică cea dinainte. <b>Staccato</b> = note scurte și desprinse. O mică <b>întârziere</b> înainte de nota importantă (agogică) sugerează accentul.</p>`,
      demo(el) {
        const kb = mini(el, 60, 72, { w: 40 });
        const sc = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
        el.append(h('div.row',
          playBtn('Legato', () => Q(sc.map((n) => [n, 1])), 100, kb),
          h('button.btn', { type: 'button', onclick() { play(Q(sc.flatMap((n) => [[n, 0.4], [null, 0.6]])), 100, kb); } }, 'Staccato')));
      } },
    { id: 'trilul', title: 'Trilul', level: 2, minutes: 8,
      html: `<p>Trilul este alternarea rapidă între nota scrisă și vecina ei de sus, notat <span class="clavecin-orn">tr</span> deasupra notei. În stilul baroc se începe de obicei <b>pe nota de sus</b> și se termină pe nota principală. Folosește degetele 1-2-1-2 sau 2-3-2-3, relaxat; viteza vine din ușurință, nu din forță.</p>
<p>Exercițiu: tril pe Re (alternează Re–Mi), apoi pe Do (Do–Re).</p>`,
      demo(el) {
        const kb = mini(el, 60, 72, { w: 40 });
        el.append(h('div.row', ...['C4', 'D4', 'E4', 'G4'].map((n) => h('button.btn', { type: 'button', onclick() { play(Q([[n, 2, 't']]), 90, kb); } }, 'Tril pe ' + M.ro(n)))));
      } },
    { id: 'mordentul', title: 'Mordentul', level: 2, minutes: 7,
      html: `<p>Mordentul (inferior) este o „mușcătură” foarte scurtă: <b>nota principală – vecina de jos – nota principală</b>, rapid, pe începutul notei. Se folosește pentru a accentua o notă pe care nu o poți face mai tare. Aici este o <b>simplificare</b>: în tratatele vechi există variante (mordent superior, tremblement etc.) pe care le vei învăța cu profesorul.</p>`,
      demo(el) {
        const kb = mini(el, 60, 72, { w: 40 });
        el.append(h('div.row', ...['D4', 'E4', 'G4', 'A4'].map((n) => h('button.btn', { type: 'button', onclick() { play(Q([[n, 2, 'm']]), 90, kb); } }, 'Mordent pe ' + M.ro(n)))));
      } },
    { id: 'continuo', title: 'Basso continuo simplificat', level: 2, minutes: 10,
      html: `<p>În muzica barocă, clavecinul însoțea cu <b>basso continuo</b>: mâna stângă cântă linia de bas, mâna dreaptă adaugă acorduri. Fără cifraj complicat, începem cu triade: pe fiecare notă de bas cânți triada acelui acord. Cifrajul real: număr lipsă = triadă în stare directă; „6” = răsturnarea I; „7” = acord de septimă.</p>
<p>Progresia de mai jos (Do Sol La-minor Mi-minor Fa Do Fa Sol) este foarte folosită. Ascultă basul singur, apoi cu acorduri.</p>`,
      demo(el) {
        const kb = mini(el, 36, 72, { w: 36 });
        el.append(h('div.row', playBtn('Doar basul', () => BAS_SOLO, 70, kb), playBtn('Bas + acorduri', () => CONTINUO, 70, kb)));
      } },
    { id: 'prelud', title: 'Prima piesă: Preludiul în Do (început)', level: 3, minutes: 12,
      html: `<p>Preludiul în Do major din „Clavecinul bine temperat” (J. S. Bach) este alcătuit din arpegii. Fiecare măsură repetă același tipar de 8 note de două ori. Învață mai întâi acordul în blocuri (Do-Mi-Sol-Do-Mi), apoi arpegiul. Aici este doar începutul simplificat; pentru piesa întreagă folosește ediția din domeniul public cu profesorul.</p>`,
      demo(el) {
        const kb = mini(el, 59, 77, { w: 38 });
        let bpm = 84;
        el.append(h('div.row', playBtn('Ascultă începutul', () => PRELUDIU, () => bpm, kb),
          h('label.field', 'Tempo', h('input', { type: 'range', min: 50, max: 120, value: 84, oninput(e) { bpm = Number(e.target.value); } }))));
      } },
  ];

  /* ---------- taburi ---------- */
  function tabPlay(root) {
    let last = 60;
    const info = h('div.small.muted', 'Apasă clapele sau folosește tastatura: a s d f g h j k l ; = Do–Mi (octava 4); w e t y u o p = clapele negre.');
    const kb = keyboard(48, 84, { w: 44, onDown(m) { last = m; info.textContent = nameRO(m) + ' (' + M.name(m, false) + ') — tăria este aceeași oricât de tare apeși.'; } });
    const KEY = { a: 60, s: 62, d: 64, f: 65, g: 67, h: 69, j: 71, k: 72, l: 74, ';': 76, w: 61, e: 63, t: 66, y: 68, u: 70, o: 73, p: 75 };
    const held = new Set();
    const onKey = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const m = KEY[e.key.toLowerCase()]; if (m == null || held.has(m)) return; if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; held.add(m); kb.press(m); };
    const onUp = (e) => { const m = KEY[e.key.toLowerCase()]; if (m != null && held.has(m)) { held.delete(m); kb.release(m); } };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onUp);
    S.onLeave(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onUp); stopAll(); });
    const orn = (kind) => () => play([{ n: M.name(last), b: 2, o: kind }], 80, kb);
    root.append(h('div.stage',
      regBar(), kb.wrap, info,
      h('div.row', h('button.btn', { type: 'button', onclick: orn('t') }, 'Tril pe ultima notă'), h('button.btn', { type: 'button', onclick: orn('m') }, 'Mordent pe ultima notă'),
        h('button.btn', { type: 'button', onclick() { stopAll(); } }, 'Oprește'))));
    // numele notei cu octavă pentru play(): M.name(m) = „C4” etc.
  }

  function tabTrain(root) {
    const best = () => S.store.get('clavecin.best', { note: 0, ear: 0 });
    // 1. note
    const prompt = h('div.clavecin-prompt'), fb = h('div.clavecin-fb.small'), score = h('div.clavecin-score');
    const kb = keyboard(60, 71, { w: 42, labels: 'none', play: false, onDown: (m) => answer(m) });
    let target = 60, n = 0, ok = 0, active = false;
    const upd = () => { score.innerHTML = ''; score.append(h('span', 'Întrebarea ', h('b', String(Math.min(n + 1, 10))), '/10'), h('span', 'Corecte ', h('b', String(ok))), h('span', 'Record ', h('b', String(best().note)))); };
    function next() { if (n >= 10) { finish(); return; } do { target = 60 + WHITE_PC[Math.floor(Math.random() * 7)]; } while (false); prompt.innerHTML = ''; prompt.append('Apasă: ', h('b', nameRO(target))); active = true; upd(); }
    function answer(m) {
      if (!active) return; active = false; voice(m);
      const good = m === target; if (good) ok++;
      kb.flash(m, good ? 'ok' : 'no', 500); if (!good) kb.flash(target, 'hint', 800);
      fb.className = 'clavecin-fb small ' + (good ? 'ok' : 'no'); fb.textContent = good ? 'Corect!' : 'Era ' + nameRO(target) + '.';
      n++; setTimeout(next, 800);
    }
    function finish() { prompt.textContent = 'Gata: ' + ok + '/10'; active = false; const b = best(); if (ok > b.note) { b.note = ok; S.store.set('clavecin.best', b); } upd(); }
    const startBtn = h('button.btn.primary', { type: 'button', onclick() { n = 0; ok = 0; fb.textContent = ''; next(); } }, 'Începe / repornește');
    root.append(h('div.stage', h('h3', 'Recunoaște nota'), prompt, kb.wrap, fb, score, startBtn));
    prompt.textContent = 'Apasă „Începe”.'; upd();

    // 2. ureche
    const eprompt = h('div.clavecin-prompt'), efb = h('div.clavecin-fb.small'), escore = h('div.clavecin-score'), opts = h('div.row');
    const MODES = {
      reg: { label: 'Ce registru auzi?', choices: [["8'", { e8: true }], ["4'", { f4: true }], ["8' + 4'", { e8: true, f4: true }]],
        playIt(c) { [60, 64, 67, 72].forEach((m, i) => voice(m, A.now() + 0.05 + i * 0.35, c)); } },
      orn: { label: 'Tril sau mordent?', choices: [['Tril', 't'], ['Mordent', 'm']],
        playIt(c) { const s = play([{ n: 'D4', b: 1.4, o: c }], 70); s.keep = true; } },
    };
    let mode = 'reg', ans = null, en = 0, eok = 0;
    const eupd = () => { escore.innerHTML = ''; escore.append(h('span', 'Întrebarea ', h('b', String(Math.min(en + 1, 10))), '/10'), h('span', 'Corecte ', h('b', String(eok))), h('span', 'Record ', h('b', String(best().ear)))); };
    function enext() {
      if (en >= 10) { eprompt.textContent = 'Gata: ' + eok + '/10'; const b = best(); if (eok > b.ear) { b.ear = eok; S.store.set('clavecin.best', b); } ans = null; eupd(); return; }
      const M2 = MODES[mode]; ans = M2.choices[Math.floor(Math.random() * M2.choices.length)];
      eprompt.textContent = M2.label; M2.playIt(ans[1]); eupd();
    }
    const modeBtns = Object.keys(MODES).map((k) => h('button.btn', { type: 'button', 'aria-pressed': String(k === mode), onclick() { mode = k; modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(MODES)[i] === k))); drawOpts(); en = 0; eok = 0; ans = null; eprompt.textContent = 'Apasă „Ascultă”.'; eupd(); } }, k === 'reg' ? 'Registre' : 'Ornamente'));
    function drawOpts() {
      opts.innerHTML = '';
      MODES[mode].choices.forEach((c) => opts.append(h('button.btn', { type: 'button', onclick() {
        if (!ans) return; const good = c === ans; if (good) eok++; en++;
        efb.className = 'clavecin-fb small ' + (good ? 'ok' : 'no'); efb.textContent = good ? 'Corect!' : 'Era: ' + ans[0] + '.'; ans = null; setTimeout(enext, 900);
      } }, c[0])));
    }
    drawOpts(); eprompt.textContent = 'Apasă „Ascultă”.'; eupd();
    root.append(h('div.stage', h('h3', 'Antrenament de ureche'), h('div.row', ...modeBtns), eprompt, opts, efb, escore,
      h('div.row', h('button.btn.primary', { type: 'button', onclick() { if (en >= 10) { en = 0; eok = 0; } efb.textContent = ''; enext(); } }, 'Ascultă / următoarea'),
        h('button.btn', { type: 'button', onclick() { if (ans) MODES[mode].playIt(ans[1]); } }, 'Repetă'))));
    S.onLeave(stopAll);
  }

  function tabPieces(root) {
    root.append(h('p.muted', 'Ascultă piesa pe claviatură; activează registrele dorite înainte. Melodiile sunt din domeniul public sau motive originale pentru curs.'));
    const list = h('div.clavecin-list');
    PIECES.forEach((p) => {
      const kb = keyboard(p.lo, p.hi, { w: 36, play: false, labels: 'none' });
      let bpm = p.bpm;
      list.append(h('div.card', h('h3', p.title), h('p.small', p.note),
        h('div.stage', regBar(), kb.wrap, h('div.row', playBtn('Ascultă', () => p.seq, () => bpm, kb),
          h('label.field', 'Tempo ' + p.bpm, h('input', { type: 'range', min: Math.round(p.bpm * 0.5), max: Math.round(p.bpm * 1.3), value: p.bpm, 'aria-label': 'Tempo', oninput(e) { bpm = Number(e.target.value); e.target.parentNode.firstChild.textContent = 'Tempo ' + bpm; } }))))));
    });
    root.append(list);
  }

  function tabRef(root) {
    root.append(h('div.clavecin-two',
      h('div.card', h('h3', 'Registre'), h('table.clavecin-tbl', h('tr', h('th', 'Registru'), h('th', 'Efect')),
        h('tr', h('td', "8'"), h('td', 'înălțimea scrisă, sunet de bază')), h('tr', h('td', "4'"), h('td', 'o octavă mai sus, strălucitor')), h('tr', h('td', 'Lăută'), h('td', 'nazal, înfundat (coardă ciupită aproape de capăt)')),
        h('tr', h('td', "8' + 4'"), h('td', 'plin, luminos')))),
      h('div.card', h('h3', 'Ornamente'), h('table.clavecin-tbl', h('tr', h('th', 'Nume'), h('th', 'Cum se execută (simplificat)')),
        h('tr', h('td', 'Tril'), h('td', 'alternare rapidă cu vecina de sus, începând pe sus, terminând pe nota principală')),
        h('tr', h('td', 'Mordent'), h('td', 'nota – vecina de jos – nota, foarte repede, la începutul notei')))),
      h('div.card', h('h3', 'Cifraj (basso continuo)'), h('table.clavecin-tbl', h('tr', h('th', 'Cifru'), h('th', 'Acord')),
        h('tr', h('td', '(nimic)'), h('td', 'triadă în stare directă (bas = fundamentala)')), h('tr', h('td', '6'), h('td', 'răsturnarea I (bas = terța)')),
        h('tr', h('td', '6/4'), h('td', 'răsturnarea a II-a (bas = cvinta)')), h('tr', h('td', '7'), h('td', 'acord de septimă')))),
      h('div.card', h('h3', 'Gama Do major (mâna dreaptă)'), h('p', 'Do Re Mi Fa Sol La Si Do (C D E F G A B C), numai clape albe. Digitație: 1 2 3 1 2 3 4 5.'),
        h('div.row', playBtn('Ascultă gama', () => Q(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'].map((n) => [n, 1])), 100, null))),
      h('div.card', h('h3', 'Termeni'), h('ul.small', h('li', 'Plectru: pana care ciupește coarda.'), h('li', 'Săritor: piesa care poartă plectrul.'), h('li', 'Manual: o claviatură (clavecinurile mari au două).'), h('li', 'Terasă: schimbarea bruscă de registre pentru contrast.')))));
    S.onLeave(stopAll);
  }

  S.register({
    id: 'clavecin', name: 'Clavecin', family: 'Clape',
    tagline: 'coarde ciupite, registre și ornamente baroce',
    intro: 'Clavecinul ciupește coardele în loc să le lovească: sunetul are aceeași tărie la orice atingere, iar expresia vine din articulare, ornamente și registre.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPieces },
      { id: 'referinte', label: 'Referință', render: tabRef },
    ],
  });
})();
