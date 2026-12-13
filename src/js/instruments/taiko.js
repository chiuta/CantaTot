/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul TAIKO. Un singur fișier, de sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('taiko-style')) {
    const st = document.createElement('style');
    st.id = 'taiko-style';
    st.textContent = `
.taiko-play { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.taiko-pads { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 12px; align-items: stretch; }
.taiko-pad { position: relative; border: 0; padding: 0; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; color: #14201e; font: 800 1.05rem var(--font-body); }
.taiko-pad span { display: block; pointer-events: none; }
.taiko-pad small { font-weight: 600; font-size: .74rem; opacity: .8; display: block; }
.taiko-don { aspect-ratio: 1 / 1; max-height: 300px; width: 100%; border-radius: 50%; background: radial-gradient(circle at 50% 50%, #f3e1bd 0 34%, #e4c991 35% 100%); box-shadow: 0 0 0 10px #7a3b1e, 0 0 0 13px #3b1d0e, inset 0 0 0 2px rgba(0,0,0,.25); display: grid; place-items: center; align-content: center; }
.taiko-don .rim { position: absolute; inset: 3%; border-radius: 50%; border: 2px dashed rgba(60,30,10,.35); pointer-events: none; }
.taiko-side { display: grid; gap: 12px; grid-template-rows: 1fr 1fr; }
.taiko-ka { border-radius: 14px; background: #c9553a; box-shadow: inset 0 0 0 3px #7a3b1e; min-height: 64px; color: #fff4e6; }
.taiko-shime { border-radius: 50%; background: radial-gradient(circle, #f3e1bd 0 55%, #e4c991 56%); box-shadow: 0 0 0 6px #7a3b1e; min-height: 64px; max-height: 120px; justify-self: center; aspect-ratio: 1 / 1; width: 100%; max-width: 120px; display: grid; place-items: center; }
.taiko-pad.hit { filter: brightness(1.25); transform: scale(.97); }
.taiko-pad:focus-visible { outline: 3px solid #e0a443; outline-offset: 4px; }
.taiko-log { display: flex; flex-wrap: wrap; gap: 4px; min-height: 34px; }
.taiko-log span { min-width: 34px; height: 30px; padding: 0 6px; border-radius: 6px; display: grid; place-items: center; font: 700 .8rem var(--font-body); color: #14201e; }
.taiko-kD { background: #e0a443; } .taiko-kK { background: #ef8d6b; } .taiko-kS { background: #8fc7b8; }
.taiko-ctl { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; }
.taiko-ctl label { color: var(--stage-ink, #d9e2dd); font: 600 .85rem var(--font-body); display: inline-flex; align-items: center; gap: 8px; }
.taiko-bar { display: grid; gap: 3px; margin: 0 0 8px; min-width: 300px; }
.taiko-row { display: grid; grid-template-columns: 44px repeat(16, minmax(0, 1fr)); gap: 2px; align-items: center; }
.taiko-rl { font: 700 .7rem var(--font-body); color: #9db0aa; }
.taiko-c { height: 30px; min-width: 0; padding: 0; border-radius: 4px; border: 1px solid #33443f; background: #1a2725; color: #14201e; font: 800 .68rem var(--font-body); display: grid; place-items: center; }
button.taiko-c { cursor: pointer; height: 38px; }
.taiko-c.q { border-left: 2px solid #5b706a; }
.taiko-c.v1 { opacity: .6; }
.taiko-c.v1, .taiko-c.v2 { border-color: transparent; }
.taiko-c.rD.v1, .taiko-c.rD.v2 { background: #e0a443; } .taiko-c.rK.v1, .taiko-c.rK.v2 { background: #ef8d6b; } .taiko-c.rS.v1, .taiko-c.rS.v2 { background: #8fc7b8; }
.taiko-c.now { box-shadow: 0 0 0 2px #f4f7f3; }
.taiko-bn { font: 700 .72rem var(--font-body); color: #9db0aa; margin-top: 4px; }
.taiko-pre { display: flex; flex-wrap: wrap; gap: 8px; }
.taiko-big { font: 800 2rem var(--font-display); }
.taiko-stand { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
.taiko-stand label { display: flex; gap: 8px; align-items: center; min-height: 40px; padding: 4px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); cursor: pointer; }
.taiko-opt { display: flex; flex-wrap: wrap; gap: 8px; }
.taiko-opt .btn { min-width: 84px; min-height: 44px; }
@media (max-width: 520px) { .taiko-pads { grid-template-columns: minmax(0, 1fr); } .taiko-side { grid-template-columns: 1fr 1fr; grid-template-rows: none; } .taiko-row { grid-template-columns: 34px repeat(16, minmax(0, 1fr)); } }
`;
    document.head.append(st);
  }

  /* ----------------------------------------------------------------- sunet */
  const KINDS = ['D', 'K', 'S'];
  const KNAME = { D: 'Don', K: 'Ka', S: 'Shime' };
  /* kind: D don (centru, adânc), K ka (margine, sec), S shime-daiko (tobă mică, înaltă). v: 0..1 forță */
  function hit(kind, v, when) {
    const t = when || 0, g = Math.max(0.05, Math.min(1, v == null ? 0.8 : v));
    if (kind === 'D') {
      A.tone(150, { when: t, dur: 0.5, type: 'sine', gain: 0.75 * g, attack: 0.002, sustain: 0.4, decay: 0.2, release: 0.25, glideFrom: 240 });
      A.tone(72, { when: t, dur: 0.7, type: 'sine', gain: 0.55 * g, attack: 0.002, sustain: 0.3, decay: 0.3, release: 0.35 });
      A.noise({ when: t, dur: 0.1, gain: 0.45 * g, filter: 'lowpass', freq: 700, q: 0.8 });
    } else if (kind === 'K') {
      A.noise({ when: t, dur: 0.07, gain: 0.55 * g, filter: 'bandpass', freq: 2400, q: 1.3 });
      A.tone(520, { when: t, dur: 0.06, type: 'triangle', gain: 0.18 * g, attack: 0.001, release: 0.05 });
    } else {
      A.tone(300, { when: t, dur: 0.25, type: 'sine', gain: 0.5 * g, attack: 0.001, sustain: 0.3, decay: 0.1, release: 0.12, glideFrom: 460 });
      A.noise({ when: t, dur: 0.08, gain: 0.4 * g, filter: 'bandpass', freq: 1300, q: 1 });
    }
  }
  const keyOf = (k) => 'taiko.' + k;

  /* ------------------------------------------------------- tobă interactivă */
  /* Returnează {el, flash(kind)}; onHit(kind, forță) la fiecare lovitură. Taste: F/J don, D/K ka, S/L shime. */
  function drum(onHit, getForce, opts = {}) {
    const mk = (cls, kind, label, sub) => {
      const b = h('button.taiko-pad.' + cls, { type: 'button', 'aria-label': label + ' (' + sub + ')' }, h('span', label, h('small', sub)));
      if (kind === 'D') b.append(h('i.rim'));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); strike(kind); });
      b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) strike(kind); } });
      return b;
    };
    const pads = { D: mk('taiko-don', 'D', 'Don', 'centru · F / J'), K: mk('taiko-ka', 'K', 'Ka', 'margine · D / K'), S: mk('taiko-shime', 'S', 'Shime', 'tobă mică · S / L') };
    function flash(kind) { const p = pads[kind]; p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 90); }
    function strike(kind) { const f = getForce(); hit(kind, f); flash(kind); onHit(kind, f); }
    const MAP = { f: 'D', j: 'D', d: 'K', k: 'K', s: 'S', l: 'S' };
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const kd = MAP[(e.key || '').toLowerCase()];
      if (kd && !(opts.keys === false)) strike(kd);
    };
    window.addEventListener('keydown', onKey);
    S.onLeave(() => window.removeEventListener('keydown', onKey));
    const el = h('div.taiko-pads', pads.D, h('div.taiko-side', pads.K, pads.S));
    return { el, flash, strike, pads };
  }

  /* --------------------------------------------- tipare (grilă 3 rânduri × 16) */
  /* char: . pauză, D/K/S accent, d/k/s ușor. layers: șiruri de 16 caractere → bară [don[16], ka[16], shime[16]] cu 0/1/2 */
  function fromLayers(layers) {
    const bar = [Array(16).fill(0), Array(16).fill(0), Array(16).fill(0)];
    layers.forEach((s) => { for (let i = 0; i < 16; i++) { const c = s[i]; if (!c || c === '.') continue; const r = KINDS.indexOf(c.toUpperCase()); if (r >= 0) bar[r][i] = c === c.toUpperCase() ? 2 : 1; } });
    return bar;
  }
  const clone = (bar) => bar.map((r) => r.slice());
  function playStep(bar, step, time, vol) {
    for (let r = 0; r < 3; r++) { const v = bar[r][step]; if (v) hit(KINDS[r], (v === 2 ? 0.95 : 0.45) * vol, time); }
  }
  const SYL = [['', 'd', 'D'], ['', 'k', 'K'], ['', 's', 'S']];
  function barView(bar, editable, onchange, title) {
    const cells = [], el = h('div.taiko-bar');
    if (title) el.append(h('div.taiko-bn', title));
    for (let r = 0; r < 3; r++) {
      const row = h('div.taiko-row', h('span.taiko-rl', KNAME[KINDS[r]]));
      cells[r] = [];
      for (let i = 0; i < 16; i++) {
        const q = i % 4 === 0 ? '.q' : '';
        const c = editable
          ? h('button.taiko-c' + q, { type: 'button', 'aria-label': KNAME[KINDS[r]] + ', pasul ' + (i + 1), onclick: () => { bar[r][i] = (bar[r][i] + 1) % 3; paint(); if (onchange) onchange(); if (bar[r][i]) hit(KINDS[r], bar[r][i] === 2 ? 0.9 : 0.45); } })
          : h('span.taiko-c' + q);
        cells[r][i] = c; row.append(c);
      }
      el.append(row);
    }
    function paint() {
      for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const c = cells[r][i], v = bar[r][i]; c.className = 'taiko-c' + (i % 4 === 0 ? ' q' : '') + ' r' + KINDS[r] + ' v' + v; c.textContent = SYL[r][v]; c.classList.toggle('now', c._now === true); }
    }
    function now(step) { for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const on = i === step; if (cells[r][i]._now !== on) { cells[r][i]._now = on; cells[r][i].classList.toggle('now', on); } } }
    paint();
    return { el, paint, now };
  }
  /* Player: getBars() → listă de bare; vol per bară opțional (bar.vol). Redă în buclă. */
  function player(bars, o = {}) {
    const views = bars.map((b, i) => barView(b, !!o.editable, o.onchange, o.titles ? o.titles[i] : (bars.length > 1 ? 'Măsura ' + (i + 1) : '')));
    const vols = o.vols || bars.map(() => 1);
    const label = h('span.num', (o.bpm || 80) + ' BPM'), btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false' }, 'Redă');
    const m = S.metronome({ bpm: o.bpm || 80, steps: 16 * bars.length, stepsPerBeat: 4, click: false,
      onSchedule: (step, time) => playStep(bars[Math.floor(step / 16)], step % 16, time, vols[Math.floor(step / 16)]),
      onStep: (step) => views.forEach((v, i) => v.now(Math.floor(step / 16) === i ? step % 16 : -1)),
      onStop: () => { views.forEach((v) => v.now(-1)); btn.textContent = 'Redă'; btn.setAttribute('aria-pressed', 'false'); } });
    btn.onclick = () => { const on = m.toggle(); if (on) { btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); } };
    const range = h('input', { type: 'range', min: 50, max: 140, value: m.bpm, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; label.textContent = m.bpm + ' BPM'; } });
    const el = h('div.stage', h('div.scroll-x', ...views.map((v) => v.el)), h('div.taiko-ctl', btn, h('label', 'Tempo', range), label));
    return { el, views, m };
  }

  const PRESETS = [
    { id: 'puls', name: 'Pulsul (don)', bpm: 70, layers: ['D...D...D...D...'], note: 'Un don pe fiecare timp. Baza oricărui ansamblu.' },
    { id: 'donka', name: 'Don – ka', bpm: 70, layers: ['D...D...D...D...', '..K...K...K...K.'], note: 'Don pe timp, ka între timpi. Două culori, un singur puls.' },
    { id: 'doko', name: 'Doko', bpm: 76, layers: ['Dd..Dd..Dd..Dd..'], note: 'Don puternic urmat de o lovitură mai ușoară (simplificare: variază între școli).' },
    { id: 'dokoka', name: 'Doko + ka', bpm: 76, layers: ['Dd..Dd..D...D...', '...........K...K'], note: 'Două doko, apoi două don, cu ka care închide fraza.' },
    { id: 'ostinato', name: 'Ostinato cu shime', bpm: 80, layers: ['D...D...D...D...', '..s...s...s...s.'], note: 'Baza rămâne neschimbată (ostinato); shime-daiko cântă între timpi.' },
    { id: 'strat3', name: 'Trei straturi', bpm: 80, layers: ['D.......D.......', 'K...k...K...k...', 'S.s.S.s.S.s.S.s.'], note: 'Don rar, ka pe timpi, shime în optimi. Ascultă fiecare strat pe rând.' },
    { id: 'rulou', name: 'Cursă (drum roll)', bpm: 66, layers: ['DdDdDdDdDdDdD...'], note: 'Lovituri dese, alternând mâinile. Păstrează sunetul egal.' }
  ];
  /* Piesă originală (compusă pentru acest curs, nu o piesă tradițională). */
  const SONG = {
    titles: ['1. Pulsul', '2. Pulsul', '3. Don – ka', '4. Doko', '5. Ostinato', '6. Ostinato (mai tare)', '7. Trei straturi', '8. Final'],
    layers: [['D...D...D...D...'], ['D...D...D...D...'], ['D...D...D...D...', '..K...K...K...K.'], ['Dd..Dd..Dd..Dd..'], ['D...D...D...D...', '..s...s...s...s.'], ['D...D...D...D...', '..s...s...s...s.', 'K.......K.......'], ['D.......D.......', 'K...k...K...k...', 'S.s.S.s.S.s.S.s.'], ['D...D...D...D...', 'D...D...D...D...'].slice(0, 1).concat(['....K...K...K...']).concat(['S...............'])],
    vols: [0.45, 0.55, 0.65, 0.7, 0.75, 0.85, 0.95, 1]
  };

  /* --------------------------------------------------- lecții: ajutoare demo */
  function pcdemo(el, id, label) {
    const p = PRESETS.find((x) => x.id === id);
    const pl = player([fromLayers(p.layers)], { bpm: p.bpm });
    el.append(h('p.small.muted', label || p.note), pl.el);
  }
  function freeDrum(el, hint) {
    let force = 0.8; const log = h('div.taiko-log', { 'aria-live': 'off' });
    const d = drum((k) => { log.append(h('span.taiko-k' + k, k === 'D' ? 'Don' : k === 'K' ? 'Ka' : 'Sh')); while (log.children.length > 24) log.firstChild.remove(); }, () => force);
    const sel = h('select.input', { 'aria-label': 'Dinamică', onchange: () => { force = +sel.value; } }, h('option', { value: 0.3 }, 'piano (încet)'), h('option', { value: 0.6 }, 'mezzo'), h('option', { value: 0.9, selected: true }, 'forte (tare)'));
    el.append(h('div.stage', h('div.taiko-play', d.el, h('div.taiko-ctl', h('label', 'Dinamică ', sel), h('span.small.muted', hint || 'Atinge sau folosește tastele.')), log)));
  }

  /* ---------------------------------------------------------------- lecții */
  const lessons = [
    { id: 'ce', title: 'Ce este taiko', level: 1, minutes: 6,
      html: '<p><b>Taiko</b> înseamnă în japoneză „tobă mare”, dar și întregul stil de a cânta la tobe japoneze, de multe ori în ansamblu (<i>kumi-daiko</i>). Sunetul vine din piele întinsă pe un corp de lemn, lovită cu bețe groase numite <b>bachi</b>.</p><p>Tipuri des întâlnite:</p><ul><li><b>Nagado-daiko</b> – tobă lungă, cu corp dintr-un singur trunchi scobit, pielea fixată cu cuie sau șuruburi; sunet plin, adânc.</li><li><b>Odaiko</b> – „tobă uriașă”, cea mai mare, cu sunet foarte grav.</li><li><b>Shime-daiko</b> – tobă mai mică, pielea strânsă cu frânghii sau șuruburi; sunet înalt, tăios, ține ritmul.</li><li><b>Okedo-daiko</b> – tobă mai ușoară, în formă de butoi, de obicei purtată sau pe stativ.</li></ul><p>Aici ai trei „tobe” virtuale: <b>Don</b> (tobă mare, centru), <b>Ka</b> (margine) și <b>Shime</b> (tobă mică). Sunetele sunt sintetizate, doar o aproximare.</p>',
      demo(el) { freeDrum(el, 'Compară: Don (adânc), Shime (înalt), Ka (sec, margine).'); } },
    { id: 'postura', title: 'Postura și respirația', level: 1, minutes: 6,
      html: '<p>În taiko, lovitura vine din <b>corp</b>, nu doar din brațe. De aceea postura contează cel mai mult.</p><ul><li>Picioarele <b>mai late decât umerii</b>, genunchii îndoiți, greutatea jos, ca un scaun invizibil.</li><li>Șoldurile stabile, coloana dreaptă, privirea înainte, umerii relaxați.</li><li>Brațele moi, coatele nu blocate.</li><li>Respiră normal; nu ține aerul. Expirația ajută lovitura.</li></ul><p>Lucrează încet. Dacă ceva doare, oprește-te și cere sfatul unui profesor; postura exactă diferă puțin între școli.</p>',
      demo(el) {
        const items = ['Picioare late, mai late decât umerii', 'Genunchii îndoiți, greutatea jos', 'Spate drept, umeri relaxați', 'Brațe moi, coate ușor îndoite', 'Respir liniștit, nu țin aerul'];
        const st = S.store.get(keyOf('postura'), []), box = h('div.taiko-stand');
        items.forEach((t, i) => { const cb = h('input', { type: 'checkbox', checked: st.includes(i), onchange: () => { const cur = items.map((_, j) => box.querySelectorAll('input')[j].checked ? j : -1).filter((j) => j >= 0); S.store.set(keyOf('postura'), cur); sum.textContent = cur.length + ' din ' + items.length + ' bifate'; } }); box.append(h('label', cb, t)); });
        const sum = h('p.small.muted', st.length + ' din ' + items.length + ' bifate');
        el.append(h('div.card', h('strong', 'Listă de verificare înainte de fiecare sesiune'), box, sum));
      } },
    { id: 'bachi', title: 'Bachi: cum îi ții', level: 1, minutes: 6,
      html: '<p>Bachi sunt bețe din lemn, mai groase și mai grele decât bețele de tobă obișnuite. Priza:</p><ul><li>Ține bachi <b>relaxat</b>, ca pe o pasăre: destul de ferm să nu-ți scape, destul de moale ca să se mișce.</li><li>Degetul mare și arătătorul formează punctul de sprijin; celelalte degete se închid doar ușor.</li><li>Capătul bețului iese puțin în spatele palmei, ca să nu se blocheze.</li><li>După lovitură, lasă bachi să <b>revină</b> liber, nu apăsa în piele.</li></ul><p>Fără bachi la îndemână poți exersa mișcarea în aer sau cu bețe ușoare; folosește mai întâi o suprafață moale (o pernă sau un cauciuc de exersat) dacă ești începător.</p><p>Pornește metronomul și balansează lent: sus la „unu”, jos la „doi”.</p>',
      demo(el) { el.append(S.ui.metronome({ bpm: 60, beats: 4 })); } },
    { id: 'lovitura', title: 'Lovitura din corp: don', level: 1, minutes: 8,
      html: '<p><b>Don</b> este lovitura de bază: bachi cade în <b>centrul</b> pielii, sunet adânc și plin. Ciclul mișcării:</p><ol><li><b>Ridică</b> bachi cu un gest mare, din umăr, genunchii se îndoaie ușor.</li><li><b>Lovește</b> printr-o mișcare care pornește din șolduri și spate; brațul urmează.</li><li><b>Lasă să sară</b>: bachi revine singur, nu apăsa.</li></ol><p>Ascultă: don-ul trebuie să sune rotund, nu „sfărâmat”. Un don mai încet este tot o mișcare completă, doar mai mică.</p>',
      demo(el) { freeDrum(el, 'Apasă Don de patru ori egal, apoi schimbă dinamica.'); pcdemo(el, 'puls', 'Acum cu un puls fix. Lovește odată cu el.'); } },
    { id: 'donka', title: 'Don și ka', level: 1, minutes: 8,
      html: '<p>Taiko se citește prin silabe vorbite, numite <b>kuchishōga</b> („cântatul gurii”): le spui cu voce tare ca să simți ritmul înainte să-l lovești.</p><ul><li><b>Don</b> – centrul tobei, sunet adânc.</li><li><b>Ka</b> – marginea pielii sau corpul tobei, sunet sec și înalt.</li></ul><p>Spune „don – ka – don – ka” pe un puls regulat. Silabele exacte și locul loviturii pot diferi de la o școală la alta; profesorul tău are ultimul cuvânt.</p>',
      demo(el) { pcdemo(el, 'donka'); } },
    { id: 'doko', title: 'Doko: două lovituri', level: 2, minutes: 8,
      html: '<p><b>Doko</b> (don-ko) sunt două lovituri apropiate: prima mai puternică, a doua mai ușoară, de obicei alternând mâinile (dreapta – stânga). Ritmul „doko doko doko doko” este foarte folosit ca <b>pas de bază</b>. Simplificare: aici „ko” este o lovitură ușoară pe aceeași tobă; în unele tradiții are un loc sau un sunet diferit.</p><p>Spune cu voce tare „DO-ko, DO-ko” și ține <b>aceeași forță</b> la fiecare „DO”.</p>',
      demo(el) { pcdemo(el, 'doko'); } },
    { id: 'ostinato', title: 'Ostinato: baza care nu se schimbă', level: 2, minutes: 10,
      html: '<p>Un <b>ostinato</b> este un tipar repetat neschimbat, pe care alții construiesc. Într-un ansamblu, un jucător ține „baza” (don pe timp) cât timp altul cântă deasupra.</p><p>Exersează <b>pe rând</b>: mai întâi baza, apoi doar partea de sus, apoi ambele. Dacă te pierzi, revino la bază: ea este ancora.</p>',
      demo(el) { pcdemo(el, 'ostinato'); } },
    { id: 'dinamica', title: 'Dinamica: tare și încet', level: 2, minutes: 8,
      html: '<p>Taiko nu înseamnă doar zgomot. Contrastul <b>piano</b> (încet) – <b>forte</b> (tare) face muzica interesantă. Pentru lovituri tari ridici bachi mai sus; pentru cele încete mișcarea rămâne completă, dar mică și controlată.</p><p>Un <b>crescendo</b> crește treptat. Mișcarea nu trebuie să se grăbească odată cu volumul: păstrează tempo-ul stabil.</p>',
      demo(el) {
        const seq = [0.2, 0.3, 0.45, 0.6, 0.75, 0.9, 1], row = h('div.taiko-opt');
        row.append(h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); const t0 = A.now() + 0.05; seq.forEach((v, i) => hit('D', v, t0 + i * 0.5)); } }, 'Crescendo'),
          h('button.btn', { type: 'button', onclick: () => { A.ctx(); const t0 = A.now() + 0.05; seq.slice().reverse().forEach((v, i) => hit('D', v, t0 + i * 0.5)); } }, 'Decrescendo'),
          h('button.btn', { type: 'button', onclick: () => { A.ctx(); const t0 = A.now() + 0.05; [1, 0.2, 1, 0.2, 1, 0.2, 1, 0.2].forEach((v, i) => hit('D', v, t0 + i * 0.4)); } }, 'Tare – încet'));
        el.append(h('div.card', h('p.small.muted', 'Ascultă cele trei forme, apoi imită-le pe toba de mai jos.'), row)); freeDrum(el);
      } },
    { id: 'pauza', title: 'Pauza și kiai', level: 2, minutes: 8,
      html: '<p>Pauza face parte din muzică: bachi se oprește <b>sus</b>, corpul rămâne gata. Numără în minte și ține postura; a doua lovitură va suna mai sigur.</p><p>În multe ansambluri, interpreții strigă scurt în momentele de forță (<b>kiai</b>), ca semn de energie și de sincronizare. Poate fi un „ho!” sau un „sa!”; nu e obligatoriu la început.</p><p>Exersează tiparul „Don – ka” cu pauze mari între fraze și numără 1-2-3-4.</p>',
      demo(el) { pcdemo(el, 'dokoka'); } },
    { id: 'piesa', title: 'Prima piesă: „Valuri” (originală)', level: 3, minutes: 12,
      html: '<p>Piesa de mai jos este un <b>motiv original</b> compus pentru acest curs (nu o piesă tradițională). Are opt măsuri și crește în volum și în număr de straturi: pulsul, don–ka, doko, ostinato, trei straturi, final.</p><p>Exersează în ordine: citește silabele cu voce tare, bate pe masă, apoi cântă pe toba virtuală cu metronomul. Poți schimba tempo-ul.</p>',
      demo(el) {
        const bars = SONG.layers.map(fromLayers);
        const pl = player(bars, { bpm: 72, titles: SONG.titles, vols: SONG.vols });
        el.append(h('p.small.muted', 'Piesă originală, 8 măsuri în buclă. Culorile arată tobele; rândul luminos este măsura curentă.'), pl.el);
      } }
  ];

  /* ------------------------------------------------------------------ tab Cântă */
  function tabPlay(el) {
    let force = 0.85;
    const log = h('div.taiko-log');
    const d = drum((k) => { log.append(h('span.taiko-k' + k, k === 'D' ? 'Don' : k === 'K' ? 'Ka' : 'Sh')); while (log.children.length > 32) log.firstChild.remove(); }, () => force);
    const sel = h('select.input', { 'aria-label': 'Dinamică', onchange: () => { force = +sel.value; } }, h('option', { value: 0.3 }, 'piano'), h('option', { value: 0.6 }, 'mezzo'), h('option', { value: 0.85, selected: true }, 'forte'), h('option', { value: 1 }, 'fortissimo'));
    const metro = S.ui.metronome({ bpm: 72, beats: 4 });
    el.append(h('div.stage', h('div.taiko-play', d.el,
      h('div.taiko-ctl', h('label', 'Dinamică ', sel), h('span.small', { style: { color: 'var(--stage-ink, #d9e2dd)' } }, 'Taste: F/J don, D/K ka, S/L shime')),
      log, h('button.btn', { type: 'button', onclick: () => log.replaceChildren() }, 'Șterge istoricul'))),
      h('div.card', h('strong', 'Metronom'), metro),
      h('p.note', 'Spune silabele cu voce tare în timp ce lovești: „don, don, ka, doko”. Corpul învață mai repede ce a spus gura.'));
  }

  /* ---------------------------------------------------------------- tab Ritmuri */
  function tabRhythms(el) {
    const saved = S.store.get(keyOf('compose'), null);
    const bar = saved && saved.length === 3 ? saved : fromLayers(PRESETS[1].layers);
    const info = h('p.small.muted', 'Atinge o celulă ca să alegi: gol, ușor, accent.');
    const pl = player([bar], { bpm: 76, editable: true, onchange: () => S.store.set(keyOf('compose'), bar) });
    const load = (p) => { const nb = fromLayers(p.layers); for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) bar[r][i] = nb[r][i]; pl.views[0].paint(); S.store.set(keyOf('compose'), bar); info.textContent = p.name + ': ' + p.note; if (pl.m.bpm !== p.bpm) { pl.m.bpm = p.bpm; } };
    const row = h('div.taiko-pre');
    PRESETS.forEach((p) => row.append(h('button.btn', { type: 'button', onclick: () => load(p) }, p.name)));
    const clear = h('button.btn', { type: 'button', onclick: () => { for (let r = 0; r < 3; r++) bar[r].fill(0); pl.views[0].paint(); S.store.set(keyOf('compose'), bar); info.textContent = 'Tipar gol: compune al tău.'; } }, 'Golește');
    el.append(h('div.card', h('strong', 'Alege un ritm'), row, info), pl.el, h('div.row', clear),
      h('p.note', 'Un pas = o șaisprezecime; patru pași = un timp. Marginea mai groasă arată începutul fiecărui timp. Ritmurile sunt exerciții simple de învățare, nu piese tradiționale.'));
  }

  /* ------------------------------------------------------------- tab Antrenament */
  function recordLine(key, fmt) { const r = S.store.get(keyOf(key), 0); return r ? 'Record: ' + fmt(r) : 'Nicio încercare încă.'; }
  function gameEar(el) {
    let ans = null, score = 0, tries = 0, streak = 0;
    const out = h('p', { 'aria-live': 'polite' }, 'Apasă „Ascultă” și alege ce auzi.'), rec = h('p.small.muted', recordLine('ureche', (v) => v + ' răspunsuri bune la rând'));
    const listen = h('button.btn.primary', { type: 'button', onclick: () => { ans = ans || KINDS[Math.floor(Math.random() * 3)]; hit(ans, 0.5 + Math.random() * 0.45); } }, 'Ascultă');
    const next = () => { ans = KINDS[Math.floor(Math.random() * 3)]; setTimeout(() => hit(ans, 0.8), 350); };
    const opts = h('div.taiko-opt');
    KINDS.forEach((k) => opts.append(h('button.btn', { type: 'button', onclick: () => {
      if (!ans) { out.textContent = 'Apasă mai întâi „Ascultă”.'; return; }
      tries++;
      if (k === ans) { score++; streak++; out.className = 'good'; out.textContent = 'Corect: ' + KNAME[ans] + '. ' + score + ' din ' + tries + '.'; if (streak > S.store.get(keyOf('ureche'), 0)) { S.store.set(keyOf('ureche'), streak); rec.textContent = 'Record: ' + streak + ' răspunsuri bune la rând'; } }
      else { streak = 0; out.className = 'bad'; out.textContent = 'Era ' + KNAME[ans] + ', nu ' + KNAME[k] + '. ' + score + ' din ' + tries + '.'; }
      next();
    } }, KNAME[k])));
    el.append(h('p.small.muted', 'Don este adânc, Ka este sec și scurt, Shime este înalt și rotund.'), listen, opts, out, rec);
  }
  function gameRepeat(el) {
    let seq = [], pos = 0, accept = false, level = 3;
    const out = h('p', { 'aria-live': 'polite' }, 'Ascultă secvența, apoi repet-o.'), rec = h('p.small.muted', recordLine('memorie', (v) => 'secvență de ' + v + ' lovituri'));
    const opts = h('div.taiko-opt');
    const play = () => { accept = false; pos = 0; seq = Array.from({ length: level }, () => KINDS[Math.floor(Math.random() * 3)]); out.className = ''; out.textContent = 'Ascult… (' + level + ' lovituri)'; A.ctx(); const t0 = A.now() + 0.1; seq.forEach((k, i) => hit(k, 0.8, t0 + i * 0.55)); setTimeout(() => { accept = true; out.textContent = 'Acum tu: ' + level + ' lovituri.'; }, 100 + level * 550); };
    KINDS.forEach((k) => opts.append(h('button.btn', { type: 'button', onclick: () => {
      if (!accept) return; hit(k, 0.8);
      if (k !== seq[pos]) { accept = false; out.className = 'bad'; out.textContent = 'Nu e bine; era ' + seq.map((x) => KNAME[x]).join(' – ') + '. Începe din nou cu 3.'; level = 3; return; }
      pos++;
      if (pos === seq.length) { accept = false; out.className = 'good'; out.textContent = 'Bravo! ' + seq.length + ' lovituri corecte.'; if (seq.length > S.store.get(keyOf('memorie'), 0)) { S.store.set(keyOf('memorie'), seq.length); rec.textContent = 'Record: secvență de ' + seq.length + ' lovituri'; } level = Math.min(10, level + 1); }
    } }, KNAME[k])));
    el.append(h('p.small.muted', 'Memorează și repetă. Fiecare reușită adaugă o lovitură.'), h('button.btn.primary', { type: 'button', onclick: play }, 'Redă secvența'), opts, out, rec);
  }
  function gameTiming(el) {
    const BPM = 80, TOTAL = 4 + 8; let beat = 0, times = [], taps = [], running = false;
    const out = h('p', { 'aria-live': 'polite' }, 'Patru timpi de numărătoare, apoi lovește exact pe 8 timpi.'), rec = h('p.small.muted', recordLine('ritm', (v) => v + ' din 8 la țintă'));
    const dots = h('div.taiko-log');
    const tap = h('button.btn.primary', { type: 'button', style: { minHeight: '64px', minWidth: '140px', touchAction: 'none' }, 'aria-label': 'Lovește' }, 'Lovește');
    const m = S.metronome({ bpm: BPM, steps: 4, click: true,
      onSchedule: (s, time) => { if (beat < TOTAL) times.push(time); if (beat === TOTAL) { setTimeout(finish, 350); } beat++; },
      onStep: () => {}, onStop: () => { running = false; startBtn.textContent = 'Începe'; } });
    function finish() {
      m.stop(); const tests = times.slice(4); let ok = 0;
      tests.forEach((t) => { if (taps.some((x) => Math.abs(x - t) < 0.12)) ok++; });
      out.className = ok >= 6 ? 'good' : ''; out.textContent = ok + ' din 8 timpi la țintă (toleranță 120 ms).';
      if (ok > S.store.get(keyOf('ritm'), 0)) { S.store.set(keyOf('ritm'), ok); rec.textContent = 'Record: ' + ok + ' din 8 la țintă'; }
    }
    const doTap = () => { if (!running) return; hit('D', 0.85); taps.push(A.now()); };
    tap.addEventListener('pointerdown', (e) => { e.preventDefault(); doTap(); });
    const onKey = (e) => { if (e.repeat || ['INPUT', 'SELECT'].includes(e.target.tagName)) return; if ((e.key || '').toLowerCase() === 'f' || (e.key || '').toLowerCase() === 'j') doTap(); };
    window.addEventListener('keydown', onKey); S.onLeave(() => window.removeEventListener('keydown', onKey));
    const startBtn = h('button.btn', { type: 'button', onclick: () => { if (running) { m.stop(); return; } beat = 0; times = []; taps = []; running = true; out.className = ''; out.textContent = 'Numără 1-2-3-4, apoi lovește pe fiecare timp.'; startBtn.textContent = 'Oprește'; m.start(); } }, 'Începe');
    el.append(h('p.small.muted', 'Lovește don pe fiecare timp, după numărătoarea de patru. Taste: F sau J.'), h('div.taiko-opt', startBtn, tap), dots, out, rec);
  }
  function tabTrain(el) {
    const games = [{ id: 'ureche', label: 'Ureche', fn: gameEar }, { id: 'memorie', label: 'Repetă', fn: gameRepeat }, { id: 'ritm', label: 'Ritm', fn: gameTiming }];
    const box = h('div.col'), bar = h('div.taiko-opt', { style: { marginBottom: '10px' } });
    const show = (g) => { S.ui; [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === g.id)); box.replaceChildren(); g.fn(box); S.store.set(keyOf('game'), g.id); };
    games.forEach((g) => bar.append(h('button.btn', { type: 'button', 'data-id': g.id, 'aria-pressed': 'false', onclick: () => { S.onLeaveGame && 0; show(g); } }, g.label)));
    el.append(h('h3', 'Antrenament'), bar, box);
    show(games.find((g) => g.id === S.store.get(keyOf('game'), 'ureche')) || games[0]);
  }

  /* ----------------------------------------------------------------- tab Referință */
  function tabRef(el) {
    const rows = [['Don', 'centrul pielii', 'sunet adânc, plin'], ['Ka', 'marginea pielii sau corpul', 'sunet sec, înalt'], ['Doko', 'don + o lovitură mai ușoară', 'alternezi mâinile; „pas” de bază'], ['Su / pauză', 'bachi rămâne sus', 'pauza face parte din ritm']];
    const t = h('table.tbl', { style: { width: '100%', borderCollapse: 'collapse' } }, h('tr', h('th', 'Silabă'), h('th', 'Unde'), h('th', 'Sunet / rol')));
    rows.forEach((r) => t.append(h('tr', ...r.map((c) => h('td', { style: { padding: '6px 8px', borderTop: '1px solid var(--line)' } }, c)))));
    el.append(h('div.card', h('strong', 'Kuchishōga (silabe)'), h('div.scroll-x', t), h('p.small.muted', 'Simplificat: silabele și loviturile variază între școli și ansambluri. Verifică cu profesorul tău.')),
      h('div.card', h('strong', 'Tobele'), h('ul', h('li', h('b', 'Nagado-daiko'), ' – tobă lungă dintr-un trunchi, sunet adânc.'), h('li', h('b', 'Odaiko'), ' – tobă uriașă, foarte gravă.'), h('li', h('b', 'Shime-daiko'), ' – tobă mică, strânsă tare, sunet înalt.'), h('li', h('b', 'Okedo-daiko'), ' – tobă ușoară, în formă de butoi.'), h('li', h('b', 'Bachi'), ' – bețele.'))),
      h('div.card', h('strong', 'Postura pe scurt'), h('ul', h('li', 'Picioare late, genunchi îndoiți, greutate jos.'), h('li', 'Lovitura pornește din șolduri și spate.'), h('li', 'Brațe relaxate, bachi revine liber.'), h('li', 'Respiră, nu ține aerul.'))),
      h('div.card', h('strong', 'Sfaturi de exersare'), h('ul', h('li', 'Spune silabele cu voce tare înainte să le lovești.'), h('li', 'Începe încet; viteza vine după control.'), h('li', 'Folosește metronomul și odihnește-te des.'), h('li', 'Un profesor sau un ansamblu local te ajută mult la postură.'))));
  }

  S.register({
    id: 'taiko', name: 'Taiko', family: 'Percuție',
    tagline: 'Tobe japoneze mari, lovite din tot corpul: don, ka și doko.',
    intro: 'Taiko este arta tobelor japoneze: postură joasă, lovitură din corp și ritmuri spuse cu silabe înainte de a fi bătute.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'ritmuri', label: 'Ritmuri', render: tabRhythms },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'referinta', label: 'Referință', render: tabRef }
    ]
  });
})();
