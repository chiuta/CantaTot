/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul DARBUKA (doumbek). Un singur fișier, de sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('darbuka-style')) {
    const st = document.createElement('style');
    st.id = 'darbuka-style';
    st.textContent = `
.darbuka-play { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 20px; align-items: center; }
.darbuka-head { position: relative; width: min(100%, 300px); aspect-ratio: 1; margin: 0 auto; border-radius: 50%; border: 8px solid #b8873b;
  background: radial-gradient(circle at 50% 40%, #f1e3c4, #d9c294 70%, #c3a56f); box-shadow: 0 0 0 4px #6b4a1c, inset 0 0 18px rgba(60,36,8,.35); touch-action: none; user-select: none; -webkit-user-select: none; }
.darbuka-zone { position: absolute; border: 2px dashed rgba(40,24,8,.55); background: rgba(255,248,235,.2); color: #2a1a0b; font: 800 .9rem var(--font-body);
  display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; touch-action: none; padding: 0; line-height: 1.15; }
.darbuka-zone small { font-weight: 600; font-size: .68rem; opacity: .8; }
.darbuka-zone.hit { background: #fff6dc; border-style: solid; border-color: #14201e; transform: scale(.96); }
.darbuka-zone.z-D { left: 27%; top: 27%; width: 46%; height: 46%; border-radius: 50%; }
.darbuka-zone.z-T { left: 3%; top: 28%; width: 20%; height: 44%; border-radius: 40px 8px 8px 40px; }
.darbuka-zone.z-K { right: 3%; top: 28%; width: 20%; height: 44%; border-radius: 8px 40px 40px 8px; }
.darbuka-log { display: flex; flex-wrap: wrap; gap: 4px; min-height: 36px; }
.darbuka-log span { min-width: 34px; height: 34px; padding: 0 4px; border-radius: 6px; display: grid; place-items: center; font: 800 .85rem var(--font-body); color: #14201e; }
.k-D, .darbuka-cell.k-D { background: #e0a443; } .k-T, .darbuka-cell.k-T { background: #8fc7b8; } .k-K, .darbuka-cell.k-K { background: #ef8d6b; } .k-R, .darbuka-cell.k-R { background: #c9b6e8; }
.darbuka-grid { display: grid; gap: 3px; align-items: center; }
.darbuka-cnt { text-align: center; font: 600 .72rem var(--font-body); color: #7f948d; }
.darbuka-cnt.beat { color: #e9efe9; font-weight: 800; }
.darbuka-cell { height: 40px; min-width: 0; border-radius: 6px; border: 1px solid #33443f; background: #1a2725; display: grid; place-items: center; font: 800 .85rem var(--font-body); color: #14201e; }
.darbuka-cell.now { box-shadow: 0 0 0 2px #f4f7f3; }
.darbuka-cell.ok { box-shadow: inset 0 0 0 2px #5fc391; } .darbuka-cell.ko { box-shadow: inset 0 0 0 3px #ff5a48; }
.darbuka-ctl { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; }
.darbuka-ctl input[type=range] { flex: 1 1 120px; min-width: 100px; max-width: 260px; min-height: 40px; }
.darbuka-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.darbuka-chips .btn { min-height: 40px; padding: 6px 12px; font-size: .9rem; }
.darbuka-pads { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; touch-action: none; user-select: none; -webkit-user-select: none; }
.darbuka-pad { border: 0; border-radius: 10px; min-height: 64px; font: 800 1rem var(--font-body); color: #14201e; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; touch-action: none; }
.darbuka-pad small { font-weight: 600; font-size: .72rem; opacity: .8; }
.darbuka-pad.hit { filter: brightness(1.25); transform: scale(.97); }
.darbuka-status { min-height: 1.5em; font-weight: 700; }
.darbuka-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; }
.darbuka-stats div { border: 1px solid #33443f; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 2px; }
.darbuka-stats b { font: 800 1.25rem var(--font-display); }
.darbuka-stats span { font-size: .78rem; color: #9db0aa; }
.darbuka-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: start; }
@media (max-width: 800px) { .darbuka-play, .darbuka-two { grid-template-columns: minmax(0, 1fr); } }`;
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------- sunete */
  // D = Dum (centru, grav), T = Tek (margine, sec și acut), K = Ka (margine, mai ușor și mai moale)
  const NAME = { D: 'Dum', T: 'Tek', K: 'Ka' };
  function hit(kind, when, vel) {
    const t = when || 0, v = vel == null ? 1 : vel;
    if (kind === 'D') {
      A.tone(95, { when: t, glideFrom: 190, type: 'sine', dur: 0.12, gain: 0.8 * v, attack: 0.002, release: 0.28 });
      A.tone(190, { when: t, glideFrom: 280, type: 'triangle', dur: 0.04, gain: 0.12 * v, attack: 0.002, release: 0.1, cutoff: 600 });
      A.noise({ when: t, dur: 0.05, gain: 0.25 * v, filter: 'lowpass', freq: 400, q: 0.7 });
    } else if (kind === 'T') {
      A.noise({ when: t, dur: 0.07, gain: 0.5 * v, filter: 'bandpass', freq: 3600, q: 1.1 });
      A.tone(1900, { when: t, type: 'sine', dur: 0.04, gain: 0.2 * v, attack: 0.001, release: 0.1 });
      A.tone(2750, { when: t, type: 'sine', dur: 0.02, gain: 0.08 * v, attack: 0.001, release: 0.07 });
    } else if (kind === 'K') {
      A.noise({ when: t, dur: 0.045, gain: 0.3 * v, filter: 'bandpass', freq: 2300, q: 1.2 });
      A.tone(1250, { when: t, type: 'sine', dur: 0.025, gain: 0.14 * v, attack: 0.001, release: 0.06 });
    }
  }
  function click(time, strong) { A.tone(strong ? 1568 : 1046, { when: time, dur: 0.03, type: 'square', gain: strong ? 0.1 : 0.07, release: 0.03 }); }
  // rulare: patru lovituri rapide T K T K în durata unui pas
  function roll(when, stepDur) { ['T', 'K', 'T', 'K'].forEach((k, i) => hit(k, when + i * stepDur / 4, i === 0 ? 0.9 : 0.6)); }
  const KEYS = { KeyJ: 'D', KeyF: 'T', KeyK: 'K' };
  function bindKeys(fn) {
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target;
      if (tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName) && tg.type !== 'range') return;
      const k = KEYS[e.code]; if (!k) return;
      e.preventDefault(); fn(k);
    };
    document.addEventListener('keydown', kd);
    S.onLeave(() => document.removeEventListener('keydown', kd));
  }
  function flash(el) { if (!el) return; el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 110); }

  /* --------------------------------------------------------------- tipare */
  // Tipar: 8 optimi (spb = 2 pași pe timp, 4 timpi). Litere: D, T, K, R (rulare), . (pauză)
  const L8 = ['1', 'și', '2', 'și', '3', 'și', '4', 'și'];
  function P(id, name, seq, o) {
    o = o || {}; seq = seq.replace(/\s/g, '');
    return { id, name, seq, steps: seq.length, bpm: o.bpm || 80, desc: o.desc || '',
      labels: Array.from({ length: seq.length }, (_, i) => L8[i % 8]) };
  }
  const LIB = [
    P('maqsum', 'Maqsum', 'DT.TD.T.', { bpm: 84, desc: 'Cel mai răspândit ritm: Dum Tek – Tek Dum – Tek –. Forma de bază, fără ornamente; este temelia pentru multe alte ritmuri.' }),
    P('maqsum-ka', 'Maqsum cu Ka (variație)', 'DTKTDKTK', { bpm: 80, desc: 'Același schelet, cu pauzele umplute de Ka-uri ușoare. Una dintre numeroasele variații folosite în practică; Ka-urile se cântă mult mai încet decât Tek-urile.' }),
    P('baladi', 'Baladi', 'DD.TD.T.', { bpm: 84, desc: 'Ca Maqsum, dar cu un al doilea Dum pe „și” de la 1: Dum Dum – Tek Dum – Tek –. Forma de bază.' }),
    P('saidi', 'Saidi', 'DT..DDT.', { bpm: 88, desc: 'Dum Tek – – Dum Dum Tek –. Forma de bază; ritmul seamănă cu Baladi, iar diferența stă în așezarea celor doi Dum.' }),
    P('dum-tek', 'Exercițiu: Dum–Tek alternat', 'DTDTDTDT', { bpm: 70, desc: 'Alternează centrul (Dum) și marginea (Tek) pe fiecare optime. Util pentru a învăța schimbarea poziției mâinilor.' }),
    P('tk-roll', 'Exercițiu: Tek–Ka alternat', 'TKTKTKTK', { bpm: 70, desc: 'Lovituri alternate Tek și Ka, mână stângă și dreaptă, apropiate ca sunet, dar cu Ka vizibil mai ușor.' }),
    P('rulare', 'Maqsum cu rulare la final (simplificare)', 'DT.TD.TR', { bpm: 72, desc: 'Ultima optime a măsurii este umplută cu o rulare rapidă (T K T K în durata unei optimi). Ornament simplificat: în practică rularea are multe forme.' }),
  ];
  const byId = (id) => LIB.find((p) => p.id === id);

  function grid(p) {
    const el = h('div.darbuka-grid'); el.style.gridTemplateColumns = 'repeat(' + p.steps + ', minmax(0, 1fr))';
    const cells = [];
    for (let i = 0; i < p.steps; i++) el.append(h('span.darbuka-cnt' + (i % 2 === 0 ? '.beat' : ''), p.labels[i]));
    for (let i = 0; i < p.steps; i++) {
      const c = h('div.darbuka-cell' + (p.seq[i] !== '.' ? '.k-' + p.seq[i] : ''), p.seq[i] === '.' ? '' : p.seq[i] === 'R' ? 'R' : NAME[p.seq[i]][0]);
      cells.push(c); el.append(c);
    }
    el.cells = cells; return el;
  }

  // Player cu buclă pentru o listă de tipare
  function player(list, opt) {
    opt = opt || {};
    const box = h('div.col', { style: { gap: '12px' } });
    let cur = list[0], g = null, m = null;
    const gridBox = h('div.scroll-x'), desc = h('p.small', { style: { color: '#9db0aa', margin: 0 } });
    const bpmLab = h('span.num', ''), bpm = h('input', { type: 'range', min: 40, max: 140, value: cur.bpm, 'aria-label': 'Tempo', oninput: () => { if (m) m.bpm = +bpm.value; bpmLab.textContent = bpm.value + ' BPM'; } });
    let clickOn = true;
    const play = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { m.running ? m.stop() : (m.bpm = +bpm.value, m.click = clickOn, m.start()); } }, 'Pornește');
    function stop() { if (m) m.stop(); }
    function pick(p) {
      stop(); cur = p; bpm.value = p.bpm; bpmLab.textContent = p.bpm + ' BPM';
      g = grid(p); gridBox.replaceChildren(g); desc.textContent = p.desc;
      [...chips.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === p.id));
      m = S.metronome({ bpm: p.bpm, steps: p.steps, stepsPerBeat: 2, click: clickOn,
        onSchedule(step, time) { const k = p.seq[step]; if (k === 'R') roll(time, 30 / m.bpm); else if (k !== '.') hit(k, time, step % 2 === 0 ? 1 : 0.85); },
        onStep(step) { g.cells.forEach((c, i) => c.classList.toggle('now', i === step)); },
        onStop() { g.cells.forEach((c) => c.classList.remove('now')); play.textContent = 'Pornește'; play.setAttribute('aria-pressed', 'false'); } });
      const orig = m.start; m.start = function () { orig(); play.textContent = 'Oprește'; play.setAttribute('aria-pressed', 'true'); };
    }
    const chips = h('div.darbuka-chips');
    list.forEach((p) => chips.append(h('button.btn', { type: 'button', 'data-id': p.id, 'aria-pressed': 'false', onclick: () => pick(p) }, p.name)));
    const clk = h('label.row.small', { style: { gap: '6px' } }, h('input', { type: 'checkbox', checked: true, onchange: (e) => { clickOn = e.target.checked; if (m) m.click = clickOn; } }), 'Click pe timpi');
    box.append(opt.title ? h('div.eyebrow', opt.title) : null, list.length > 1 ? chips : null, gridBox, desc,
      h('div.darbuka-ctl', play, bpm, bpmLab, clk),
      h('div.small', { style: { color: '#9db0aa' } }, 'D = Dum (grav, centru) · T = Tek (acut, margine) · K = Ka (ușor, margine) · R = rulare'));
    pick(list[0]); S.onLeave(stop);
    return box;
  }
  const stageOf = (...c) => h('div.stage', { style: { padding: '14px' } }, ...c);
  const demoPat = (list, o) => (el) => el.append(stageOf(player(list, o)));

  /* ------------------------------------------------------------ pad-uri */
  function pads(onHit) {
    const wrap = h('div.darbuka-pads');
    const defs = [['D', 'Dum', 'J'], ['T', 'Tek', 'F'], ['K', 'Ka', 'K']], els = {};
    defs.forEach(([k, n, key]) => {
      const b = h('button.darbuka-pad.k-' + k, { type: 'button', 'aria-label': n, onpointerdown: (e) => { e.preventDefault(); flash(b); onHit(k); } }, n, h('small', 'tasta ' + key));
      els[k] = b; wrap.append(b);
    });
    wrap.els = els; return wrap;
  }

  /* ------------------------------------------------------------- tab Cântă */
  function playTab(el) {
    const log = h('div.darbuka-log'), seq = [], zones = {};
    const status = h('div.darbuka-status', { 'aria-live': 'polite' }, 'Atinge zonele toboșarului sau folosește tastele J (Dum), F (Tek), K (Ka).');
    function play(k) {
      hit(k, A.now()); flash(zones[k]); seq.push(k); if (seq.length > 24) seq.shift();
      log.replaceChildren(...seq.map((x) => h('span.k-' + x, NAME[x][0])));
      status.textContent = NAME[k] + (k === 'D' ? ' – centrul pielii, sunet grav' : k === 'T' ? ' – marginea, sunet sec și acut' : ' – marginea, mai ușor și mai moale');
    }
    const head = h('div.darbuka-head', { 'aria-label': 'Pielea darbukăi' });
    [['D', 'Dum', 'centru'], ['T', 'Tek', 'margine'], ['K', 'Ka', 'margine']].forEach(([k, n, sub]) => {
      const z = h('button.darbuka-zone.z-' + k, { type: 'button', 'aria-label': n, onpointerdown: (e) => { e.preventDefault(); play(k); } }, n, h('small', sub));
      zones[k] = z; head.append(z);
    });
    bindKeys(play);
    el.append(stageOf(
      h('div.darbuka-play', head, h('div.col', { style: { gap: '12px' } }, status,
        h('div.eyebrow', 'Ultimele lovituri'), log,
        h('p.small', { style: { color: '#9db0aa', margin: 0 } }, 'Dum: centrul pielii, de obicei cu mâna dominantă. Tek și Ka: marginea; Tek de obicei cu mâna cealaltă, Ka cu cea dominantă (unii profesori inversează). Ia mâna repede de pe piele, ca sunetul să rămână curat.'))),
      h('div', { style: { marginTop: '14px' } }, player([byId('maqsum'), byId('baladi'), byId('saidi')], { title: 'Cântă împreună cu un ritm' }))));
  }

  /* ---------------------------------------------------------- tab Ritmuri */
  function rhythmsTab(el) {
    el.append(stageOf(player(LIB, { title: 'Bibliotecă de ritmuri' })),
      h('div.note', 'Ritmurile de bază Maqsum, Baladi și Saidi sunt prezentate în forma lor cea mai simplă; în practică au numeroase variante regionale și ornamente. Pentru stilul exact al unei regiuni, învață cu un profesor.'));
  }

  /* ------------------------------------------------------- tab Antrenament */
  function trainTab(el) {
    const best1 = S.store.get('darbuka.best.ear', 0), best2 = S.store.get('darbuka.best.rep', 0);
    /* Joc 1: ce lovitură auzi */
    const st1 = { n: 0, ok: 0, cur: null, streak: 0 };
    const out1 = h('div.darbuka-stats'), msg1 = h('div.darbuka-status', { 'aria-live': 'polite' }, 'Apasă „Ascultă”, apoi alege lovitura.');
    const upd1 = () => { out1.replaceChildren(...[['Corecte', st1.ok + '/' + st1.n], ['Serie', st1.streak], ['Record serie', S.store.get('darbuka.best.ear', 0)]].map(([a, b]) => h('div', h('b', String(b)), h('span', a)))); };
    const hear = () => { if (!st1.cur) st1.cur = ['D', 'T', 'K'][Math.floor(Math.random() * 3)]; hit(st1.cur, A.now()); };
    const p1 = pads((k) => {
      hit(k, A.now()); if (!st1.cur) { msg1.textContent = 'Apasă întâi „Ascultă”.'; return; }
      st1.n++;
      if (k === st1.cur) { st1.ok++; st1.streak++; msg1.className = 'darbuka-status good'; msg1.textContent = 'Corect: ' + NAME[k] + '.'; if (st1.streak > S.store.get('darbuka.best.ear', 0)) S.store.set('darbuka.best.ear', st1.streak); }
      else { st1.streak = 0; msg1.className = 'darbuka-status bad'; msg1.textContent = 'Era ' + NAME[st1.cur] + '.'; }
      st1.cur = null; upd1();
    });
    upd1();
    const g1 = stageOf(h('div.eyebrow', 'Joc 1 · Ce lovitură auzi?'), msg1,
      h('div.darbuka-ctl', h('button.btn.primary', { type: 'button', onclick: hear }, 'Ascultă'), h('span.small', { style: { color: '#9db0aa' } }, 'Dum e grav; Tek e cel mai acut și sec; Ka e mai ușor și mai mat.')), p1, out1);

    /* Joc 2: repetă ritmul */
    const BANK = ['DT.T', 'DD.T', 'DTKT', 'D.TT', 'TKTK', 'DTDT', 'DKTD', 'KTDD'];
    const st2 = { round: 0, ok: 0, target: null, idx: 0, playing: false, answering: false, streak: 0 };
    const out2 = h('div.darbuka-stats'), msg2 = h('div.darbuka-status', { 'aria-live': 'polite' }, 'Ascultă un ritm de 4 lovituri, apoi repetă-l în aceeași ordine (ordinea contează, nu timpul exact).');
    const upd2 = () => { out2.replaceChildren(...[['Runde corecte', st2.ok + '/' + st2.round], ['Serie', st2.streak], ['Record serie', S.store.get('darbuka.best.rep', 0)]].map(([a, b]) => h('div', h('b', String(b)), h('span', a)))); };
    const ans = h('div.darbuka-log'); let tm = [];
    S.onLeave(() => tm.forEach(clearTimeout));
    const next = h('button.btn.primary', { type: 'button', onclick: () => {
      tm.forEach(clearTimeout); tm = [];
      st2.target = BANK[Math.floor(Math.random() * BANK.length)].replace(/\./g, '').split(''); st2.idx = 0; st2.answering = false; ans.replaceChildren();
      msg2.className = 'darbuka-status'; msg2.textContent = 'Ascultă…';
      const t0 = A.now() + 0.1;
      st2.target.forEach((k, i) => hit(k, t0 + i * 0.45));
      tm.push(setTimeout(() => { st2.answering = true; msg2.textContent = 'Acum tu: repetă cele ' + st2.target.length + ' lovituri.'; }, 450 * st2.target.length + 150));
    } }, 'Ritm nou');
    const replay = h('button.btn', { type: 'button', onclick: () => { if (st2.target) st2.target.forEach((k, i) => hit(k, A.now() + 0.05 + i * 0.45)); } }, 'Ascultă din nou');
    const p2 = pads((k) => {
      hit(k, A.now()); if (!st2.answering) return;
      ans.append(h('span.k-' + k, NAME[k][0]));
      if (k !== st2.target[st2.idx]) {
        st2.round++; st2.streak = 0; st2.answering = false; msg2.className = 'darbuka-status bad'; msg2.textContent = 'Nu chiar. Ritmul era: ' + st2.target.map((x) => NAME[x]).join(' ') + '.'; upd2(); return;
      }
      st2.idx++;
      if (st2.idx === st2.target.length) {
        st2.round++; st2.ok++; st2.streak++; st2.answering = false; msg2.className = 'darbuka-status good'; msg2.textContent = 'Corect!';
        if (st2.streak > S.store.get('darbuka.best.rep', 0)) S.store.set('darbuka.best.rep', st2.streak); upd2();
      }
    });
    upd2();
    const g2 = stageOf(h('div.eyebrow', 'Joc 2 · Repetă ritmul'), msg2, h('div.darbuka-ctl', next, replay), p2, ans, out2);
    bindKeys((k) => { hit(k, A.now()); flash(p2.els[k]); });
    el.append(h('div.darbuka-two', g1, g2));
    void best1; void best2;
  }

  /* --------------------------------------------------------- tab Lovituri */
  function refTab(el) {
    const rows = [
      ['Dum (D)', 'Centrul pielii, palma cu degetele ușor strânse, mâna ridicată imediat.', 'Grav, plin, rotund'],
      ['Tek (T)', 'Marginea pielii, vârfurile degetelor (mai multe degete împreună), ricoșează repede.', 'Acut, sec, strălucitor'],
      ['Ka (K)', 'Tot marginea, cu degetele mâinii cealalte (sau cu mai puține degete); mai ușor decât Tek.', 'Mai ușor și mai mat decât Tek'],
      ['Rulare (R)', 'Lovituri rapide alternate (de ex. T K T K), în durata unei singure note.', 'Un „foșnet” de lovituri'],
    ];
    el.append(h('div.card', h('h3', 'Lovituri de bază'),
      h('div.scroll-x', h('table', h('thead', h('tr', h('th', 'Lovitură'), h('th', 'Cum se cântă'), h('th', 'Sunet'))),
        h('tbody', rows.map((r) => h('tr', r.map((c) => h('td', c))))))),
      h('p.small.muted', 'Denumirile și atribuirea mâinilor variază între școli (araba, turcă, persană). Descrierea de aici este o formă generală, simplificată.')),
    h('div.card', h('h3', 'Ritmurile de bază, pe scurt'),
      h('div.scroll-x', h('table', h('thead', h('tr', h('th', 'Ritm'), h('th', 'Tipar (8 optimi)'))),
        h('tbody', ['maqsum', 'baladi', 'saidi'].map((id) => { const p = byId(id); return h('tr', h('td', p.name), h('td', p.seq.split('').map((c) => c === '.' ? '–' : NAME[c]).join(' '))); })))),
      h('p.small.muted', 'Numărătoare: 1 și 2 și 3 și 4 și. „–” înseamnă pauză. Formele de bază; fiecare ritm are multe variante.')));
  }

  /* --------------------------------------------------------------- lecții */
  const lessons = [
    { id: 'instrument', title: 'Darbuka: ce este și cum o ții', level: 1, minutes: 6, html: `
<p><strong>Darbuka</strong> (numită și <em>doumbek</em> sau <em>tombak</em>, după regiune) este o tobă în formă de pocal, cu o piele întinsă pe o gură largă și un corp care se îngustează spre un capăt deschis. Se întâlnește în muzica din Orientul Mijlociu, Africa de Nord și Balcani. Corpul poate fi din metal sau ceramică, iar pielea din sintetic sau naturală.</p>
<p>Poziții obișnuite:</p>
<ul>
<li><strong>Pe coapsă</strong> (stând): corpul sub braț stâng, pielea orientată în sus și puțin spre tine, capătul îngust spre exterior.</li>
<li><strong>Pe genunchi</strong>, pe coapsa piciorului stâng, ca o chitară așezată orizontal.</li>
<li><strong>Cu cureaua</strong> (în picioare), pentru dans sau scenă.</li>
</ul>
<p>Nu strânge toba cu brațul: ea trebuie să vibreze liber. Capătul deschis nu se acoperă, altfel sunetul grav se pierde. Umerii relaxați, mâinile deasupra pielii, aproape de margine.</p>`,
      demo: (el) => el.append(stageOf(player([byId('dum-tek')], { title: 'Ascultă cele două sunete de bază' }))) },
    { id: 'dum', title: 'Dum: sunetul grav din centru', level: 1, minutes: 7, html: `
<p><strong>Dum</strong> este lovitura gravă. Lovește aproape de <strong>centrul pielii</strong> cu palma și cu degetele ușor strânse, apoi ridică mâna imediat, ca pe o minge care ricoșează. Dacă îți lași mâna pe piele, sunetul se înăbușă.</p>
<ul>
<li>Cântă lent: o lovitură Dum pe fiecare pas al metronomului.</li>
<li>Încearcă poziții diferite: mai aproape de margine, sunetul devine mai subțire.</li>
<li>Caută locul în care Dum sună cel mai plin.</li>
</ul>
<p>Dum este de obicei cântat cu mâna dominantă.</p>`,
      demo: (el) => el.append(stageOf(h('div.eyebrow', 'Exersează Dum'), (function () { const log = h('div.darbuka-log'); const p = pads((k) => { hit(k, A.now()); log.append(h('span.k-' + k, NAME[k][0])); if (log.children.length > 24) log.firstChild.remove(); }); return h('div.col', { style: { gap: '10px' } }, p, log); })())) },
    { id: 'tek', title: 'Tek: sunetul sec de la margine', level: 1, minutes: 8, html: `
<p><strong>Tek</strong> este lovitura acută, tăioasă. Lovește <strong>marginea</strong> pielii cu vârfurile degetelor strânse, apoi ridică mâna. Marginea pielii trebuie lovită, nu lemnul sau metalul din jur.</p>
<p>Sunetul trebuie să fie scurt și curat. Dacă „zdrăngăne”, mâna stă prea mult pe piele sau lovești prea departe de margine.</p>
<ul>
<li>Alternează Dum și Tek: grav, acut, grav, acut.</li>
<li>Mâna care cântă Tek este de obicei cea nedominantă; aici trebuie să o antrenezi.</li>
</ul>`,
      demo: demoPat([byId('dum-tek')], { title: 'Dum și Tek alternate' }) },
    { id: 'ka', title: 'Ka: lovitura de ghost', level: 1, minutes: 8, html: `
<p><strong>Ka</strong> arată ca Tek, dar este mai <strong>ușoară</strong> și mai moale. O cânți tot la margine, cu mâna dominantă (de obicei) și cu mai puține degete. Ka-urile umplu golurile dintre loviturile principale și dau ritmului un aer curgător.</p>
<p>Provocarea este <strong>contrastul</strong>: Tek-ul se aude clar, Ka rămâne în fundal. Alternează Tek (stânga) și Ka (dreapta) lent, apoi tot mai repede.</p>`,
      demo: demoPat([byId('tk-roll'), byId('dum-tek')], { title: 'Tek și Ka' }) },
    { id: 'maqsum', title: 'Primul ritm: Maqsum', level: 1, minutes: 10, html: `
<p><strong>Maqsum</strong> este ritmul pe care îl învață aproape toți începătorii. Are 8 optimi și se numără „1 și 2 și 3 și 4 și”.</p>
<p>Tiparul de bază: <strong>Dum Tek – Tek Dum – Tek –</strong> (D T . T D . T .).</p>
<ol>
<li>Învață întâi tiparul rar, numărând cu voce tare.</li>
<li>Cântă fără Ka mai întâi, apoi umple pauzele cu Ka-uri ușoare.</li>
<li>Urcă tempoul doar când rămâne relaxat.</li>
</ol>
<div class="note">Aici apare forma de bază. Există multe variante cu ornamente și Ka-uri; ele se învață prin ascultare și cu un profesor.</div>`,
      demo: demoPat([byId('maqsum'), byId('maqsum-ka')], { title: 'Maqsum' }) },
    { id: 'baladi', title: 'Baladi', level: 2, minutes: 8, html: `
<p><strong>Baladi</strong> pornește de la Maqsum, dar cu un al doilea Dum pe „și” de la 1: <strong>Dum Dum – Tek Dum – Tek –</strong> (D D . T D . T .). Este tot un ritm de 8 optimi.</p>
<p>Atenție la schimbarea Dum–Dum: a doua lovitură cade pe „și”, deci vine imediat, fără pauză lungă. Mâinile trebuie să fie pregătite pentru trecerea la Tek.</p>
<p>Compară cu Maqsum și remarcă diferența: aceeași structură, dar începutul este mai „greu”, cu două sunete grave.</p>
<div class="note">Simplificare: forma prezentată este tiparul de bază. În practică sunt variante regionale.</div>`,
      demo: demoPat([byId('baladi'), byId('maqsum')], { title: 'Baladi și Maqsum' }) },
    { id: 'saidi', title: 'Saidi', level: 2, minutes: 8, html: `
<p><strong>Saidi</strong> (de la numele regiunii Sa'id din Egipt) are tiparul de bază <strong>Dum Tek – – Dum Dum Tek –</strong> (D T . . D D T .).</p>
<p>Prima jumătate are două pauze pe 2, a doua este plină: Dum Dum Tek. Încearcă să simți cele două jumătăți ca pe o întrebare și un răspuns.</p>
<div class="note">Simplificare: forma de bază, fără ornamente. Cu ornamente și variante, Saidi sună mult mai bogat.</div>`,
      demo: demoPat([byId('saidi'), byId('baladi'), byId('maqsum')], { title: 'Saidi, Baladi, Maqsum' }) },
    { id: 'ka-umplere', title: 'Ka-uri între lovituri', level: 2, minutes: 10, html: `
<p>Un truc al percuționiștilor este să nu lase mâinile să se oprească: în pauze se cântă Ka-uri ușoare, ca „motor” al ritmului, iar accentele (Dum și Tek) se aud peste ele.</p>
<p>Ia Maqsum: D T K T D K T K. Mâinile alternează constant; accentele cad pe aceleași locuri ca înainte, dar în pauze pui Ka-uri foarte încet.</p>
<p>Exercițiu: cântă același tipar de trei ori, de fiecare dată cu Ka-urile tot mai ușoare, până când abia se aud.</p>`,
      demo: demoPat([byId('maqsum'), byId('maqsum-ka')], { title: 'Fără și cu Ka' }) },
    { id: 'rulare', title: 'Rularea', level: 3, minutes: 10, html: `
<p>O <strong>rulare</strong> este o serie rapidă de lovituri alternate (de exemplu Tek–Ka–Tek–Ka), cântată în locul unei singure note. Se folosește la finalul unei fraze sau ca ornament.</p>
<p>Începe rar: patru lovituri alternate pe o optime la 60 BPM. Când ți se par ușoare, accelerează treptat. Mâinile rămân relaxate, aproape de piele, loviturile pornesc din încheietură.</p>
<p>Demo-ul de mai jos înlocuiește ultima optime din Maqsum cu o rulare de patru lovituri.</p>
<div class="note">Simplificare: rularea are forme diferite (cu degete, cu o singură mână). Aici ai doar versiunea alternată, în patru lovituri.</div>`,
      demo: demoPat([byId('rulare'), byId('maqsum')], { title: 'Maqsum cu rulare' }) },
    { id: 'frază', title: 'Un mic acompaniament', level: 3, minutes: 12, html: `
<p>Pentru a susține o melodie, alternează ritmurile pe fraze. Un plan simplu: patru măsuri de Maqsum, o măsură de Baladi, apoi iar Maqsum, cu o rulare la capătul fiecărei fraze.</p>
<ol>
<li>Pornește metronomul la tempo mic.</li>
<li>Numără măsurile: 1-2-3-4, 2-2-3-4 …</li>
<li>Schimbă tiparul exact pe timpul 1, hotărât.</li>
</ol>
<p>Această secvență este un exercițiu original, nu un ritm tradițional. Deschide tabul <strong>Ritmuri</strong> pentru bibliotecă.</p>`,
      demo: demoPat([byId('maqsum'), byId('baladi'), byId('rulare')], { title: 'Alternează ritmurile' }) },
  ];

  S.register({
    id: 'darbuka',
    name: 'Darbuka',
    family: 'Percuție',
    tagline: 'Toba în formă de pocal: Dum, Tek, Ka și ritmurile de bază Maqsum, Baladi, Saidi.',
    intro: 'Darbuka (doumbek) se cântă cu mâinile, cu un sunet grav la centru și unul acut la margine. Înveți cele trei lovituri, rularea și primele ritmuri.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'ritmuri', label: 'Ritmuri', render: rhythmsTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'lovituri', label: 'Lovituri', render: refTab },
    ],
  });
})();
