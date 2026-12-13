/* SPDX-License-Identifier: Apache-2.0 */
/* Cimpoi (sac + cântător cu 7 găuri + burdon) — modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Modelul didactic: cântător cu 7 găuri (6 în față + 1 pe spate, sub degetul mare), scara Sol major, o octavă.
  // Șirul de digitație: 7 caractere, de sus în jos: [deget mare (spate), gaura 1 (sus) … gaura 6 (jos)]. x = acoperită, o = deschisă.
  // Regula modelului: nota e dată de PRIMA gaură deschisă, numărând de sus (ca la un flaut cu digitație „dreaptă”).
  const NOTES = [67, 69, 71, 72, 74, 76, 78, 79]; // Sol4 La4 Si4 Do5 Re5 Mi5 Fa#5 Sol5
  const FING = { 67: 'xxxxxxx', 69: 'xxxxxxo', 71: 'xxxxxoo', 72: 'xxxxooo', 74: 'xxxoooo', 76: 'xxooooo', 78: 'xoooooo', 79: 'ooooooo' };
  const HOLE = ['degetul mare (gaura din spate)', 'gaura 1 (cea mai de sus)', 'gaura 2', 'gaura 3', 'gaura 4', 'gaura 5', 'gaura 6 (cea mai de jos)'];
  const noteOf = (f) => { const i = f.indexOf('o'); return i < 0 ? 67 : NOTES[7 - i]; };
  const idxOf = (m) => NOTES.indexOf(m);
  const upN = (m) => { const i = idxOf(m); return i < 0 ? m + 2 : i < 7 ? NOTES[i + 1] : 81; };
  const dnN = (m) => { const i = idxOf(m); return i > 0 ? NOTES[i - 1] : m - 2; };
  const nm = (m) => M.ro(m) + (m >= 79 ? ' acut' : '');
  const nmL = (m) => nm(m) + ' (' + M.name(m, false) + ')';
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pr = (b) => (b ? 'true' : 'false');
  const GD = 0.04; // durata unei grace note, secunde

  const TUNES = [
    { id: 'oda', title: 'Odă bucuriei (Beethoven, domeniu public) – în Sol', tag: 'melodie cunoscută', bpm: 92,
      note: 'Melodia e transpusă în Sol major; încape între La (A4) și Re (D5), plus Sol jos. Notele repetate sunt despărțite automat cu o grace note scurtă, ca la cimpoi.',
      notes: [['B4', 1], ['B4', 1], ['C5', 1], ['D5', 1], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['B4', 1], ['B4', 1.5], ['A4', 0.5], ['A4', 2],
        ['B4', 1], ['B4', 1], ['C5', 1], ['D5', 1], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['B4', 1], ['A4', 1.5], ['G4', 0.5], ['G4', 2]] },
    { id: 'hora', title: 'Hora Școlii – motiv ORIGINAL, în stil de dans', tag: 'motiv original', bpm: 100,
      note: 'Motiv ORIGINAL, compus pentru acest exercițiu (nu e o melodie tradițională). Ritm în 2/4, săltat, cu optimi; la notele repetate se aude separarea prin grace note.',
      notes: [['B4', 1], ['D5', 0.5], ['B4', 0.5], ['A4', 1], ['G4', 0.5], ['A4', 0.5], ['B4', 0.5], ['D5', 0.5], ['G5', 1], ['D5', 1], ['B4', 1],
        ['B4', 1], ['C5', 0.5], ['B4', 0.5], ['G4', 1], ['A4', 1], ['B4', 0.5], ['A4', 0.5], ['G4', 0.5], ['A4', 0.5], ['G4', 2]] },
    { id: 'gama', title: 'Exercițiu original: gama Sol pe burdon', tag: 'exercițiu original', bpm: 76,
      note: 'Exercițiu ORIGINAL: gama urcă și coboară, apoi arpegiul Sol–Si–Re. Ascultă cum fiecare notă se așază pe burdon (Sol).',
      notes: [['G4', 1], ['A4', 1], ['B4', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['F#5', 1], ['G5', 2], ['F#5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 2],
        ['G4', 1], ['B4', 1], ['D5', 1], ['G5', 2], ['D5', 1], ['B4', 1], ['G4', 2]] },
  ];

  /* ================= motor audio (sac + burdon + cântător) ================= */
  const E = { c: null, on: false, melAct: false, P: 0.85, hold: false, rate: 0.035, dmode: 'GD', m: 67, listeners: new Set(), timers: [], raf: 0, last: 0 };

  function build() {
    if (E.c) return;
    const c = A.ctx(); E.c = c;
    const re = new Float32Array(10), im = new Float32Array(10);
    [1, 0, 0.33, 0, 0.2, 0, 0.14, 0, 0.1].forEach((a, i) => (im[i + 1] = a)); // parțiale impare: sunet de ancie
    E.mel = c.createOscillator(); E.mel.setPeriodicWave(c.createPeriodicWave(re, im)); E.mel.frequency.value = hz(E.m);
    E.mf = c.createBiquadFilter(); E.mf.type = 'lowpass'; E.mf.frequency.value = 1700; E.mf.Q.value = 2.2;
    E.mg = c.createGain(); E.mg.gain.value = 0;
    E.mel.connect(E.mf); E.mf.connect(E.mg); E.mg.connect(A.out);
    E.dg = c.createGain(); E.dg.gain.value = 0; E.df = c.createBiquadFilter(); E.df.type = 'lowpass'; E.df.frequency.value = 650; E.df.Q.value = 1.2;
    E.d2g = c.createGain(); E.d2g.gain.value = 0;
    E.d1 = c.createOscillator(); E.d1.type = 'sawtooth'; E.d1.frequency.value = hz(43); // Sol2
    E.d2 = c.createOscillator(); E.d2.type = 'sawtooth'; E.d2.frequency.value = hz(50); // Re3
    E.d1.connect(E.df); E.d2.connect(E.d2g); E.d2g.connect(E.df); E.df.connect(E.dg); E.dg.connect(A.out);
    [E.mel, E.d1, E.d2].forEach((o) => o.start());
  }
  function level(P) { return P < 0.05 ? 0 : P >= 0.35 ? 1 : Math.pow(P / 0.35, 1.4); }
  function sagCents(P) { return P < 0.35 ? -(1 - P / 0.35) * 150 : P > 0.88 ? ((Math.min(P, 1) - 0.88) / 0.12) * 40 : 0; }
  function apply() {
    const c = E.c; if (!c) return; const t = c.currentTime, lv = level(E.P), cs = sagCents(E.P);
    E.mg.gain.setTargetAtTime(E.on && E.melAct ? 0.17 * lv : 0, t, 0.04);
    E.dg.gain.setTargetAtTime(E.on && E.dmode !== 'off' ? 0.1 * lv : 0, t, 0.05);
    E.d2g.gain.setTargetAtTime(E.dmode === 'GD' ? 0.8 : 0, t, 0.05);
    E.mel.detune.setTargetAtTime(cs, t, 0.05); E.d1.detune.setTargetAtTime(cs * 0.6, t, 0.05); E.d2.detune.setTargetAtTime(cs * 0.6, t, 0.05);
  }
  function tick(now) {
    E.raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - E.last) / 1000); E.last = now;
    if (E.on && !E.hold && E.P > 0) E.P = Math.max(0, E.P - dt * E.rate);
    apply(); E.listeners.forEach((f) => f(E));
  }
  Object.assign(E, {
    start(o) {
      o = o || {}; build();
      if (!E.on) E.P = o.P != null ? o.P : 0.85;
      E.on = true; E.hold = !!o.hold; E.melAct = o.mel !== false; E.rate = o.rate || 0.035;
      if (!E.raf) { E.last = performance.now(); E.raf = requestAnimationFrame(tick); }
      S.onLeave(E.destroy);
    },
    stop() { E.cancelPlay(); E.on = false; apply(); },
    destroy() {
      cancelAnimationFrame(E.raf); E.raf = 0; E.timers.forEach(clearTimeout); E.timers = []; E.listeners.clear();
      if (E.c) { try { [E.mel, E.d1, E.d2].forEach((o) => o.stop()); [E.mg, E.dg, E.mf, E.df, E.d2g].forEach((n) => n.disconnect()); } catch (e) {} }
      E.c = null; E.on = false; E.melAct = false; E.hold = false; E.dmode = 'GD';
    },
    pump(d) { E.P = Math.min(1, E.P + (d || 0.12)); },
    setDrone(m) { E.dmode = m; },
    setNote(m) { E.m = m; if (E.c) { E.mel.frequency.cancelScheduledValues(0); E.mel.frequency.setTargetAtTime(hz(m), E.c.currentTime, 0.004); } },
    cancelPlay() { E.timers.forEach(clearTimeout); E.timers = []; E.melAct = false; if (E.c) E.mel.frequency.cancelScheduledValues(0); },
    // list: [{m, d (s), g (grace?), i (indice pt. evidențiere)}] – legato: fără nicio pauză între note
    playNotes(list, o) {
      o = o || {}; if (!E.c) return 0;
      const c = E.c; E.hold = true; E.melAct = true; E.mel.frequency.cancelScheduledValues(0);
      const now = c.currentTime; let t = now + 0.06; E.mel.frequency.setValueAtTime(hz(list[0].m), now);
      list.forEach((it) => {
        E.mel.frequency.setValueAtTime(hz(it.m), t);
        if (o.onNote && !it.g) E.timers.push(setTimeout(() => o.onNote(it), Math.max(0, (t - now) * 1000)));
        t += it.d;
      });
      E.timers.push(setTimeout(() => { E.melAct = false; if (o.keep !== true) E.mel.frequency.cancelScheduledValues(0); if (o.done) o.done(); }, Math.max(0, (t - now) * 1000)));
      return t - now;
    },
  });
  function tuneList(tune, bpm) {
    const out = []; let prev = -1;
    tune.notes.forEach(([n, b], i) => {
      const m = M.midi(n), d = (b * 60) / bpm;
      if (m === prev) { out.push({ m: upN(m), d: GD, g: true, i }); out.push({ m, d: d - GD, i }); } else out.push({ m, d, i });
      prev = m;
    });
    return out;
  }
  function ornList(kind, m, gd, n) {
    gd = gd || GD;
    if (kind === 'up') return [{ m: upN(m), d: gd, g: true }, { m, d: 0.9 }];
    if (kind === 'down') return [{ m: dnN(m), d: gd, g: true }, { m, d: 0.9 }];
    if (kind === 'trill') return [{ m, d: 0.2 }, { m: upN(m), d: 0.07 }, { m, d: 0.07 }, { m: upN(m), d: 0.07 }, { m, d: 0.07 }, { m: upN(m), d: 0.07 }, { m, d: 0.5 }];
    if (kind === 'count') { const l = [{ m, d: 0.4 }]; for (let k = 1; k < n; k++) { l.push({ m: upN(m), d: gd, g: true }); l.push({ m, d: 0.4 }); } return l; }
    if (kind === 'blur') return [{ m, d: 0.4 * (n || 2) }];
    return [{ m, d: 0.9 }];
  }
  function holeTip(kind, m) {
    if (kind === 'up') { const u = upN(m); if (!FING[u]) return ''; const f = FING[m], g = FING[u]; for (let k = 0; k < 7; k++) if (f[k] === 'x' && g[k] === 'o') return 'Ridici foarte scurt degetul de pe ' + HOLE[k] + ' (cea de deasupra primei găuri deschise).'; }
    if (kind === 'down') { const d = dnN(m); if (!FING[d]) return ''; const f = FING[m], g = FING[d]; for (let k = 0; k < 7; k++) if (f[k] === 'o' && g[k] === 'x') return 'Acoperi foarte scurt ' + HOLE[k] + ' (prima gaură deschisă), apoi o ridici.'; }
    if (kind === 'trill') return 'Alternezi rapid între nota și vecina ei de sus: ridici și pui la loc degetul de deasupra primei găuri deschise.';
    return '';
  }

  /* ================= stil ================= */
  function css() {
    if (document.getElementById('cimpoi-css')) return;
    document.head.append(h('style', { id: 'cimpoi-css', html: `
.cimpoi-stage{gap:12px}
.cimpoi-top{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start}
.cimpoi-chanter{display:flex;flex-direction:column;gap:4px;position:relative;padding:4px 0}
.cimpoi-chanter:before{content:"";position:absolute;left:21px;top:0;bottom:0;width:6px;border-radius:3px;background:#3a2e17}
.cimpoi-hrow{display:flex;align-items:center;gap:10px;position:relative}
.cimpoi-hole{width:44px;height:44px;border-radius:50%;border:2px solid #e0a443;background:#14201e;color:#e0a443;font-weight:700;cursor:pointer;padding:0;position:relative;touch-action:manipulation}
.cimpoi-hole[aria-pressed="true"]{background:#e0a443;color:#14201e}
.cimpoi-hole.thumb{border-style:dashed}
.cimpoi-hlab{font-size:.78rem;color:#9db0aa}
.cimpoi-read{min-width:150px;flex:1}
.cimpoi-big{font-family:var(--font-display);font-size:2rem;line-height:1.1}
.cimpoi-fing{font-family:ui-monospace,monospace;letter-spacing:.1em;font-size:1rem;color:#e0a443}
.cimpoi-side{display:flex;flex-direction:column;gap:10px;flex:1;min-width:200px}
.cimpoi-bag{width:130px;height:84px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b27a42,#6d4623);margin:8px auto 4px;display:flex;align-items:center;justify-content:center;color:#f3e3c6;font-weight:700;letter-spacing:.1em;transition:transform .15s;position:relative}
.cimpoi-bag:before,.cimpoi-bag:after{content:"";position:absolute;width:7px;height:34px;background:#d9c7a0;border-radius:3px;top:-24px}
.cimpoi-bag:before{left:70%}.cimpoi-bag:after{left:82%;height:28px;top:-18px}
.cimpoi-gauge{position:relative;height:18px;border-radius:9px;background:linear-gradient(90deg,#c98a2d 0 35%,#4aa57a 35% 88%,#d0594a 88% 100%);opacity:.9}
.cimpoi-needle{position:absolute;top:-4px;width:4px;height:26px;background:#fff;border-radius:2px;box-shadow:0 0 0 1px #000;transform:translateX(-2px)}
.cimpoi-gl{display:flex;justify-content:space-between;font-size:.72rem;color:#9db0aa}
.cimpoi-status{font-weight:600;min-height:1.3em}
.cimpoi-status.ok{color:#5fc391}.cimpoi-status.warn{color:#e0a443}.cimpoi-status.bad{color:#ef7d70}
.cimpoi-svg{width:100%;max-width:380px;height:auto}
.cimpoi-svg g[data-p] *{stroke:#d9e2dd;fill:none;stroke-width:3;stroke-linecap:round}
.cimpoi-svg g[data-p="sac"] ellipse{fill:#6d4623;stroke:#b27a42}
.cimpoi-svg g[data-p].sel *{stroke:#e0a443}
.cimpoi-svg g[data-p="sac"].sel ellipse{fill:#8a5a2b}
.cimpoi-svg text{fill:#d9e2dd;stroke:none!important;font-size:11px}
.cimpoi-seq{display:flex;gap:4px;padding:4px 0}
.cimpoi-n{flex:0 0 auto;min-width:44px;min-height:44px;border:1px solid #33443f;border-radius:8px;padding:2px 6px;color:#e9efe9;background:transparent;font-size:.8rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center}
.cimpoi-n.on{background:#e0a443;color:#14201e;border-color:#e0a443}
.cimpoi-n.rep{border-bottom:3px solid #5fc391}
.cimpoi-cells{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
.cimpoi-cell{min-height:40px;border:1px solid #33443f;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:.8rem;color:#9db0aa}
.cimpoi-cell.hit{background:#3a2e17;color:#e0a443;border-color:#e0a443}
.cimpoi-cell.now{outline:2px solid #e9efe9}
.cimpoi-tap{min-height:72px;font-size:1.2rem}
.cimpoi-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.cimpoi-opts .btn{min-height:44px}
.cimpoi-parts{display:flex;flex-wrap:wrap;gap:6px}
` }));
  }

  /* ================= componente ================= */
  function gauge() {
    const needle = h('div.cimpoi-needle'), el = h('div', h('div.cimpoi-gauge', needle), h('div.cimpoi-gl', h('span', 'gol'), h('span', 'presiune bună'), h('span', 'prea strâns')));
    return { el, set(P) { needle.style.left = Math.max(0, Math.min(1, P)) * 100 + '%'; } };
  }
  function statusOf() {
    if (!E.on) return ['Sunetul e oprit. Apasă „Pornește sunetul”.', ''];
    if (E.P < 0.05) return ['Sacul s-a golit și sunetul a căzut. Umflă!', 'bad'];
    if (E.P < 0.2) return ['Aproape gol: sunetul coboară și se stinge.', 'bad'];
    if (E.P < 0.35) return ['Presiune slabă: sună prea jos și prea încet.', 'warn'];
    if (E.P > 0.88) return ['Prea strâns: nota urcă, sună ascuțit.', 'warn'];
    return ['Presiune bună: sunet stabil.', 'ok'];
  }

  // Cântător + sac + burdon. o: {holes, bag, drone, scale, auto: sunet cu atac (cu hold)}
  function player(o) {
    o = Object.assign({ holes: true, bag: true, drone: true, scale: true }, o || {});
    const st = { f: o.holes ? 'xxxxxxx' : null };
    const stage = h('div.stage.cimpoi-stage');
    const big = h('div.cimpoi-big'), fing = h('div.cimpoi-fing'), hint = h('div.muted.small');
    const status = h('div.cimpoi-status'), g = gauge(), bag = h('div.cimpoi-bag', 'SAC');
    const holes = [];
    const top = h('div.cimpoi-top');
    const setF = (f) => {
      st.f = f; const m = noteOf(f); holes.forEach((b, i) => b.setAttribute('aria-pressed', f[i] === 'x'));
      big.textContent = nm(m); fing.textContent = f.split('').join(' ');
      hint.textContent = M.name(m, true) + ' · ' + (f.indexOf('o') < 0 ? 'toate găurile acoperite' : 'prima gaură deschisă de sus: ' + (f.indexOf('o') === 0 ? 'cea din spate' : 'gaura ' + f.indexOf('o')));
      E.setNote(m);
    };
    const toggle = (i) => { const a = st.f.split(''); a[i] = a[i] === 'x' ? 'o' : 'x'; setF(a.join('')); };
    if (o.holes) {
      const ch = h('div.cimpoi-chanter');
      for (let i = 0; i < 7; i++) {
        const b = h('button.cimpoi-hole' + (i === 0 ? '.thumb' : ''), { type: 'button', 'aria-pressed': 'true', 'aria-label': HOLE[i] + ' (tasta ' + (i + 1) + ')', onclick: () => toggle(i) }, String(i + 1));
        holes.push(b); ch.append(h('div.cimpoi-hrow', b, h('span.cimpoi-hlab', i === 0 ? 'spate (deget mare)' : 'față ' + i)));
      }
      top.append(ch, h('div.cimpoi-read', h('div.eyebrow.muted', 'Nota care sună'), big, fing, hint, h('div.muted.small', { style: { marginTop: '6px' } }, 'Atinge o gaură ca să o acoperi/ridici (sau tastele 1–7). Nota = prima gaură deschisă de sus.')));
    }
    const side = h('div.cimpoi-side');
    const mainBtn = h('button.btn', { type: 'button', style: { minHeight: '48px' }, onclick: () => { if (E.on) { E.stop(); } else { E.start({ hold: false }); E.setNote(noteOf(st.f || 'xxxxxxx')); } sync(); } }, 'Pornește sunetul');
    const pumpBtn = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => { if (!E.on) { E.start({ hold: false }); E.setNote(noteOf(st.f || 'xxxxxxx')); } E.pump(); sync(); } }, 'Umflă sacul (tasta U)');
    const drBtns = [['GD', 'Sol + Re'], ['G', 'Doar Sol'], ['off', 'Burdon oprit']].map(([k, t]) => h('button.btn', { type: 'button', 'aria-pressed': 'false', 'data-k': k, onclick: () => { E.dmode = k; sync(); } }, t));
    if (o.bag) side.append(bag, g.el, status, h('div.row', mainBtn, pumpBtn));
    else side.append(h('div.row', mainBtn));
    if (o.drone) side.append(h('div.col', { style: { gap: '4px' } }, h('span.muted.small', 'Burdon (sună continuu cât timp sacul e umflat)'), h('div.row', drBtns)));
    top.append(side); stage.append(top);
    if (o.scale && o.holes) {
      stage.append(h('div.muted.small', 'Gama (apasă ca să pui digitația):'), h('div.row', NOTES.map((m) => h('button.btn', { type: 'button', style: { minWidth: '56px' }, onclick: () => { setF(FING[m]); if (!E.on) { E.start({ hold: false }); E.setNote(m); sync(); } } }, nm(m)))));
    }
    function sync() {
      mainBtn.textContent = E.on ? 'Oprește sunetul' : 'Pornește sunetul'; mainBtn.setAttribute('aria-pressed', E.on);
      drBtns.forEach((b) => b.setAttribute('aria-pressed', E.dmode === b.dataset.k));
      const s = statusOf(); status.textContent = s[0]; status.className = 'cimpoi-status ' + s[1];
      g.set(E.P); bag.style.transform = 'scale(' + (0.7 + 0.3 * E.P).toFixed(2) + ')';
    }
    const kd = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (o.holes && e.key >= '1' && e.key <= '7' && !e.repeat) { toggle(+e.key - 1); }
      else if ((e.key === 'u' || e.key === 'U') && !e.repeat) { if (!E.on) { E.start({ hold: false }); E.setNote(noteOf(st.f || 'xxxxxxx')); } E.pump(); sync(); }
    };
    window.addEventListener('keydown', kd); S.onLeave(() => window.removeEventListener('keydown', kd));
    E.listeners.add(sync);
    S.onLeave(() => E.listeners.delete(sync));
    if (o.holes) setF('xxxxxxx'); sync();
    return { el: stage, setF };
  }

  // sunete de comparație (legato/ornamente) cu burdon
  function listenBtns(items, note) {
    const wrap = h('div.stage.cimpoi-stage'), out = h('div.muted.small', note || 'Apasă un buton și ascultă.'), bar = h('div.row');
    items.forEach(([label, list, text]) => bar.append(h('button.btn', { type: 'button', style: { minHeight: '44px' }, onclick: () => {
      E.start({ hold: true, mel: false }); E.dmode = 'GD'; E.cancelPlay(); out.textContent = text || '';
      E.playNotes(list(), { done: () => {} }); sync();
    } }, label)));
    const stopB = h('button.btn', { type: 'button', onclick: () => { E.stop(); sync(); } }, 'Oprește tot');
    const sync = () => stopB.disabled = !E.on;
    sync(); wrap.append(bar, out, h('div.row', stopB)); return wrap;
  }

  function tuneWidget(tune, opt) {
    opt = opt || {};
    const wrap = h('div.stage.cimpoi-stage'), bpmLab = h('span.num'), seq = h('div.cimpoi-seq'), cur = h('div.cimpoi-fing');
    const cells = [], st = { bpm: tune.bpm, playing: false };
    let prev = -1;
    tune.notes.forEach(([n, b], i) => {
      const m = M.midi(n), rep = m === prev; prev = m;
      const c = h('button.cimpoi-n' + (rep ? '.rep' : ''), { type: 'button', title: rep ? 'notă repetată: se desparte cu grace note' : '', 'aria-label': nm(m), onclick: () => { E.start({ hold: true, mel: false }); E.cancelPlay(); stopUI(); showF(m); E.playNotes([{ m, d: 0.7 }]); } }, h('b', nm(m)), h('span.muted', b + ' t'));
      cells.push(c); seq.append(c);
    });
    const showF = (m) => { cur.textContent = nm(m) + '   ' + FING[m].split('').join(' '); };
    const play = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => {
      if (st.playing) { E.stop(); stopUI(); return; }
      E.start({ hold: true, mel: true }); E.dmode = 'GD'; st.playing = true; play.textContent = 'Oprește';
      const list = tuneList(tune, st.bpm), seen = new Map();
      E.playNotes(list, { onNote: (it) => { cells.forEach((c, k) => c.classList.toggle('on', k === it.i)); cells[it.i].scrollIntoView({ block: 'nearest', inline: 'center' }); showF(it.m); }, done: () => { E.stop(); stopUI(); } });
    } }, 'Ascultă melodia');
    function stopUI() { st.playing = false; play.textContent = 'Ascultă melodia'; cells.forEach((c) => c.classList.remove('on')); }
    const rng = h('input', { type: 'range', min: 50, max: 140, value: tune.bpm, 'aria-label': 'Tempo', oninput: () => { st.bpm = +rng.value; bpmLab.textContent = st.bpm + ' BPM'; } });
    bpmLab.textContent = tune.bpm + ' BPM';
    wrap.append(h('div.muted.small', tune.note), h('div.row', play, rng, bpmLab), h('div.scroll-x', seq), h('div.muted.small', 'Nota curentă și digitația (de sus în jos: deget mare, găurile 1–6):'), cur,
      h('div.muted.small', 'Marcajul verde de sub o notă arată că ea repetă nota dinainte: la cimpoi se despart prin grace note, nu prin pauză. Atinge o notă ca să o auzi singură.'));
    S.onLeave(() => stopUI());
    return wrap;
  }

  /* ================= taburi ================= */
  function tabPlay(el) {
    el.append(h('p.muted', 'Cimpoiul sună cât timp sacul are presiune. Pornește sunetul, schimbă digitația și urmărește sacul: dacă nu-l umfli, sunetul coboară și cade.'), player().el,
      h('div.note', 'Model didactic: cântător cu 7 găuri pe scara Sol major (o octavă, Sol–Sol). Scările cimpoaielor reale variază după tip și zonă; la un instrument adevărat, digitațiile se învață de la un profesor sau din metoda acelui tip.'));
  }

  function tabOrn(el) {
    const st = { base: 72, kind: 'up', mode: 'orn', q: null, n: 0, ok: 0, best: S.store.get('cimpoi.best.orn', 0), slow: true };
    const out = h('div');
    const KINDS = [['none', 'Fără ornament'], ['up', 'Grace de sus'], ['down', 'Grace de jos'], ['trill', 'Tril']];
    const hear = (list, keep) => { E.start({ hold: true, mel: false }); E.dmode = 'GD'; E.cancelPlay(); E.playNotes(list); };
    function explore() {
      const tip = h('div.muted.small'), bases = [69, 71, 72, 74, 76];
      const row1 = h('div.row'), row2 = h('div.row');
      const upd = () => {
        [...row1.children].forEach((b) => b.setAttribute('aria-pressed', +b.dataset.m === st.base));
        [...row2.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === st.kind));
        tip.textContent = holeTip(st.kind, st.base) || (st.kind === 'none' ? 'Fără ornament nota începe „moale”, fără nicio separare.' : '');
      };
      bases.forEach((m) => row1.append(h('button.btn', { type: 'button', 'data-m': m, onclick: () => { st.base = m; upd(); } }, nm(m))));
      KINDS.forEach(([k, t]) => row2.append(h('button.btn', { type: 'button', 'data-k': k, onclick: () => { st.kind = k; upd(); } }, t)));
      const slow = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { st.slow = !st.slow; slow.setAttribute('aria-pressed', st.slow); } }, 'Grace lent (60 ms)');
      const go = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => hear(ornList(st.kind, st.base, st.slow ? 0.06 : GD)) }, 'Ascultă');
      upd();
      return h('div.stage.cimpoi-stage', h('div.eyebrow.muted', 'Explorează'), h('div.muted.small', 'Nota de bază:'), row1, h('div.muted.small', 'Ornamentul:'), row2, h('div.row', go, slow), tip,
        h('div.muted.small', 'Grace notes reale sunt de 30–60 ms: „lent” e doar pentru ureche. Notă: pe Sol jos nu există grace de jos, iar pe Sol acut nu există grace de sus (în acest model).'));
    }
    function quiz() {
      const box = h('div.stage.cimpoi-stage'); const draw = () => {
        box.replaceChildren(h('div.eyebrow.muted', 'Test de ureche'));
        const modes = h('div.row', [['orn', 'Ce ornament?'], ['count', 'Câte note?']].map(([k, t]) => h('button.btn', { type: 'button', 'aria-pressed': pr(st.mode === k), onclick: () => { st.mode = k; st.q = null; st.n = 0; st.ok = 0; draw(); } }, t)));
        box.append(modes);
        if (!st.q) { st.q = st.mode === 'orn' ? { kind: pick(['none', 'up', 'down', 'trill']), m: pick([69, 71, 72, 74, 76]) } : { n: pick([1, 2, 3, 4]), m: pick([69, 71, 72, 74, 76]) }; st.ans = null; }
        const q = st.q, listen = () => hear(st.mode === 'orn' ? ornList(q.kind, q.m, 0.06) : (q.n === 1 ? ornList('none', q.m) : ornList('count', q.m, 0.05, q.n)));
        const fb = h('div.cimpoi-status');
        box.append(h('div.muted.small', st.mode === 'orn' ? 'Ascultă și alege ornamentul (grace de 60 ms).' : 'Ascultă și spune câte note ai auzit (notele repetate sunt despărțite prin grace note).'),
          h('div.row', h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: listen }, 'Ascultă (de câte ori vrei)'), h('span.num.muted', 'Runda ' + Math.min(st.n + 1, 8) + ' din 8 · corecte: ' + st.ok)));
        const opts = h('div.cimpoi-opts');
        const options = st.mode === 'orn' ? KINDS : [[1, '1 notă'], [2, '2 note'], [3, '3 note'], [4, '4 note']];
        options.forEach(([k, t]) => opts.append(h('button.btn', { type: 'button', onclick: () => {
          if (st.ans != null) return; st.ans = k; const right = st.mode === 'orn' ? q.kind : q.n, good = k === right;
          st.n++; if (good) st.ok++; fb.className = 'cimpoi-status ' + (good ? 'ok' : 'bad');
          fb.textContent = good ? 'Corect!' : 'Nu chiar. Era: ' + (st.mode === 'orn' ? KINDS.find((x) => x[0] === right)[1] : right + (right === 1 ? ' notă' : ' note')) + '.';
          if (st.n >= 8) { const pc = Math.round((st.ok / 8) * 100); if (pc > st.best) { st.best = pc; S.store.set('cimpoi.best.orn', pc); } fb.textContent += ' Rezultat final: ' + st.ok + '/8 (' + pc + '%). Recordul tău: ' + st.best + '%.'; st.n = 0; st.ok = 0; }
          st.q = null; next.disabled = false;
        } }, t)));
        const next = h('button.btn', { type: 'button', disabled: true, onclick: () => draw() }, 'Următoarea');
        box.append(opts, fb, h('div.row', next), h('div.muted.small', 'Record: ' + st.best + '% la 8 runde.'));
      };
      draw(); return box;
    }
    el.append(h('p.muted', 'Antrenor de ornamente: aici înveți să recunoști și să faci grace notes. Pe cimpoi, ele ajută la a despărți notele fără a opri sunetul.'), explore(), quiz());
  }

  function tabTrain(el) {
    const mode = S.store.get('cimpoi.trainMode', 'pres'), box = h('div'), C = [];
    const bar = h('div.row', [['pres', 'Presiune constantă'], ['nota', 'Recunoaște nota'], ['hora', 'Ritm de horă']].map(([k, t]) => h('button.btn', { type: 'button', 'aria-pressed': pr(mode === k), onclick: () => { S.store.set('cimpoi.trainMode', k); C.forEach((f) => f()); E.destroy(); el.replaceChildren(); tabTrain(el); } }, t)));
    el.append(bar, box);
    ({ pres: gamePres, nota: gameNote, hora: gameHora })[mode](box, C);
  }

  function gamePres(box, C) {
    const best = S.store.get('cimpoi.best.pres', 0), DUR = 30;
    const g = gauge(), status = h('div.cimpoi-status'), info = h('div.num'), bag = h('div.cimpoi-bag', 'SAC');
    const st = { run: false, t: 0, good: 0, total: 0, last: 0 };
    const startB = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => start() }, 'Start (30 s)');
    const pumpB = h('button.btn', { type: 'button', style: { minHeight: '56px', minWidth: '140px' }, onclick: () => { if (st.run) E.pump(0.1); } }, 'Umflă (U)');
    const res = h('div.cimpoi-status');
    function start() {
      E.start({ hold: false, rate: 0.07, P: 0.7 }); E.dmode = 'GD'; E.setNote(67); st.run = true; st.t = 0; st.good = 0; st.total = 0; st.last = performance.now(); startB.disabled = true; res.textContent = '';
    }
    function upd() {
      const s = statusOf(); status.textContent = s[0]; status.className = 'cimpoi-status ' + s[1]; g.set(E.P); bag.style.transform = 'scale(' + (0.7 + 0.3 * E.P).toFixed(2) + ')';
      if (st.run) {
        const now = performance.now(), dt = (now - st.last) / 1000; st.last = now; st.t += dt; st.total += dt; if (E.P >= 0.45 && E.P <= 0.85) st.good += dt;
        info.textContent = 'Timp rămas: ' + Math.max(0, DUR - st.t).toFixed(0) + ' s · în zona bună: ' + Math.round((st.good / Math.max(st.total, 0.001)) * 100) + '%';
        if (st.t >= DUR) {
          const pc = Math.round((st.good / st.total) * 100); st.run = false; E.stop(); startB.disabled = false;
          const b = S.store.get('cimpoi.best.pres', 0); if (pc > b) S.store.set('cimpoi.best.pres', pc);
          res.className = 'cimpoi-status ' + (pc >= 70 ? 'ok' : 'warn'); res.textContent = 'Gata: ' + pc + '% din timp cu presiune bună. Record: ' + Math.max(pc, b) + '%.';
        }
      }
    }
    const kd = (e) => { if ((e.key === 'u' || e.key === 'U') && !e.repeat && st.run) E.pump(0.1); };
    window.addEventListener('keydown', kd); S.onLeave(() => window.removeEventListener('keydown', kd)); C.push(() => window.removeEventListener('keydown', kd));
    E.listeners.add(upd); S.onLeave(() => E.listeners.delete(upd));
    box.append(h('p.muted', 'Ține presiunea în zona verde (45%–85%) timp de 30 de secunde. Sacul se golește singur; apasă „Umflă” sau tasta U la momentul potrivit, fără să exagerezi: prea mult strânge nota în sus. Ascultă cum se schimbă sunetul.'),
      h('div.stage.cimpoi-stage', bag, g.el, status, info, h('div.row', startB, pumpB), res, h('div.muted.small', 'Record: ' + best + '%')));
    upd();
  }

  function gameNote(box, C) {
    const st = { q: null, n: 0, ok: 0, streak: 0, ans: false, best: S.store.get('cimpoi.best.nota', 0) };
    const fb = h('div.cimpoi-status'), info = h('div.num'), fing = h('div.cimpoi-fing'), opts = h('div.cimpoi-opts');
    const ensure = () => { E.start({ hold: true, mel: false }); E.dmode = 'G'; };
    const listen = () => { ensure(); E.cancelPlay(); E.playNotes([{ m: st.q, d: 1.1 }]); };
    const next = () => { st.q = pick(NOTES.filter((m) => m !== st.q)); st.ans = false; fb.textContent = ''; fb.className = 'cimpoi-status'; fing.textContent = ''; nb.disabled = true; if (E.c) listen(); info.textContent = 'Runda ' + (st.n + 1) + ' din 10 · corecte: ' + st.ok + ' · serie: ' + st.streak; };
    NOTES.forEach((m) => opts.append(h('button.btn', { type: 'button', onclick: () => {
      if (st.ans || !st.q) return; st.ans = true; const good = m === st.q; st.n++; if (good) { st.ok++; st.streak++; } else st.streak = 0;
      fb.className = 'cimpoi-status ' + (good ? 'ok' : 'bad'); fb.textContent = good ? 'Corect: ' + nmL(st.q) : 'Nu. Era ' + nmL(st.q) + '.'; fing.textContent = nm(st.q) + '   ' + FING[st.q].split('').join(' ');
      if (st.n >= 10) { const pc = st.ok * 10; if (pc > st.best) { st.best = pc; S.store.set('cimpoi.best.nota', pc); } fb.textContent += ' Rezultat: ' + st.ok + '/10. Record: ' + st.best + '%.'; st.n = 0; st.ok = 0; }
      nb.disabled = false; info.textContent = 'Corecte: ' + st.ok + ' · serie: ' + st.streak;
    } }, nm(m))));
    const nb = h('button.btn', { type: 'button', disabled: true, onclick: next }, 'Următoarea notă');
    const first = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => { ensure(); if (!st.q) next(); else listen(); } }, 'Ascultă nota');
    const tonic = h('button.btn', { type: 'button', onclick: () => { ensure(); E.cancelPlay(); E.playNotes([{ m: 67, d: 1.1 }]); } }, 'Ascultă Sol (tonica)');
    box.append(h('p.muted', 'Burdonul sună pe Sol. Ascultă nota-mister de pe cântător și alege-o. Sub răspuns vezi digitația ei.'), h('div.stage.cimpoi-stage', h('div.row', first, tonic, nb), opts, fb, fing, info, h('div.muted.small', 'Record: ' + st.best + '% la 10 runde. Notele din gamă: Sol La Si Do Re Mi Fa♯ Sol acut.')));
  }

  function gameHora(box, C) {
    const HITS = [0, 2, 3, 4, 6], LISTEN = 2, TOTAL = 6, best0 = S.store.get('cimpoi.best.hora', 0);
    const cells = [], grid = h('div.cimpoi-cells'), info = h('div.num'), res = h('div.cimpoi-status');
    for (let i = 0; i < 8; i++) { const c = h('div.cimpoi-cell' + (HITS.includes(i) ? '.hit' : ''), HITS.includes(i) ? (i % 2 ? '·' : '●') : ''); cells.push(c); grid.append(c); }
    const st = { n: 0, hits: [], matched: 0, extra: 0, done: false };
    let m = null;
    const lamp = (s) => cells.forEach((c, i) => c.classList.toggle('now', i === s));
    const finish = () => {
      if (!m) return; m.stop(); E.stop(); lamp(-1); const tot = HITS.length * (TOTAL - LISTEN), pc = Math.max(0, Math.round(((st.matched - st.extra * 0.5) / tot) * 100));
      const b = S.store.get('cimpoi.best.hora', 0); if (pc > b) S.store.set('cimpoi.best.hora', pc);
      res.className = 'cimpoi-status ' + (pc >= 70 ? 'ok' : 'warn'); res.textContent = 'Ai nimerit ' + st.matched + ' din ' + tot + ' lovituri (în plus: ' + st.extra + '). Scor: ' + pc + '%. Record: ' + Math.max(pc, b) + '%.'; info.textContent = ''; startB.textContent = 'Din nou';
    };
    const startB = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => {
      if (m && m.running) { m.stop(); E.stop(); lamp(-1); return; }
      E.start({ hold: true, mel: false }); E.dmode = 'GD'; st.n = 0; st.hits = []; st.matched = 0; st.extra = 0; res.textContent = ''; st.done = false;
      m = S.metronome({ bpm: 96, steps: 8, stepsPerBeat: 2, click: true,
        onSchedule: (step, t) => {
          if (st.n >= TOTAL * 8) { if (!st.done) { st.done = true; setTimeout(finish, Math.max(0, (t - A.now()) * 1000)); } return; }
          const cyc = Math.floor(st.n / 8); st.n++;
          if (HITS.includes(step)) { if (cyc < LISTEN) A.tone(587, { when: t, dur: 0.1, type: 'triangle', gain: 0.2, release: 0.05 }); else st.hits.push({ t, used: false }); }
        },
        onStep: (s) => { lamp(s); info.textContent = Math.floor((st.n - 1) / 8) < LISTEN ? 'Ascultă modelul…' : 'Acum tu: bate pe punctele marcate.'; },
        onStop: () => { startB.textContent = 'Start'; } });
      m.start(); startB.textContent = 'Oprește';
    } }, 'Start');
    const tap = () => {
      if (!m || !m.running) return; const now = A.now(); A.tone(392, { dur: 0.08, type: 'triangle', gain: 0.2, release: 0.05 });
      if (Math.floor((st.n - 1) / 8) < LISTEN) return;
      let b = null, bd = 1; st.hits.forEach((x) => { const d = Math.abs(x.t - now); if (!x.used && d < 0.16 && d < bd) { b = x; bd = d; } });
      if (b) { b.used = true; st.matched++; } else st.extra++;
    };
    const tapB = h('button.btn.cimpoi-tap', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'BATE (tasta Spațiu)');
    const kd = (e) => { if (e.code === 'Space' && !e.repeat && m && m.running) { e.preventDefault(); tap(); } };
    window.addEventListener('keydown', kd); S.onLeave(() => window.removeEventListener('keydown', kd)); S.onLeave(() => { if (m) m.stop(); }); C.push(() => { window.removeEventListener('keydown', kd); if (m) m.stop(); });
    box.append(h('p.muted', 'Ritm de dans în 2/4 (simplificat, doar pentru exercițiu): ● e lovitura pe timp, · e lovitura pe contratimp. Mai întâi asculți modelul de două ori, apoi îl bați tu de patru ori pe burdon.'),
      h('div.stage.cimpoi-stage', grid, info, h('div.row', startB), tapB, res, h('div.muted.small', 'Record: ' + best0 + '%')));
  }

  function tabTunes(el) {
    const sel = S.store.get('cimpoi.tune', 'oda'), holder = h('div');
    const bar = h('div.row', TUNES.map((t) => h('button.btn', { type: 'button', 'aria-pressed': pr(t.id === sel), onclick: () => { S.store.set('cimpoi.tune', t.id); E.stop(); el.replaceChildren(); tabTunes(el); } }, t.title.split(' – ')[0].split(' (')[0])));
    const t = TUNES.find((x) => x.id === sel) || TUNES[0];
    holder.append(h('div.row', h('h3', { style: { margin: 0 } }, t.title), h('span.chip', t.tag)), tuneWidget(t));
    el.append(bar, holder);
  }

  /* ================= lecții: demo-uri ================= */
  function partsDemo(el) {
    const P = { sac: ['Sacul', 'Rezervorul de aer, de obicei din piele (sau alt material etanș). Ține aerul sub presiune și îl dă constant tuburilor.'],
      suflator: ['Suflătorul', 'Tubul prin care umfli sacul cu gura. Are o supapă: aerul intră în sac, dar nu se mai întoarce. (La instrumentele cu foi, aerul vine dintr-un burduf de sub braț.)'],
      cantator: ['Cântătorul', 'Tubul de melodie, cu găuri pentru degete. Aici cânți melodia; are o ancie care vibrează.'],
      burdon: ['Burdonul', 'Tub fără găuri, care sună o singură notă continuu (aici Sol, eventual și Re). Face „fundalul” pe care cântă melodia.'],
      ancie: ['Ancia', 'Lamelă subțire care vibrează sub fluxul de aer și dă sunetul nazal. Cântătorul și burdonul au fiecare ancia lui (simplă sau dublă, după tipul instrumentului).'] };
    const svg = `<svg class="cimpoi-svg" viewBox="0 0 320 235" role="img" aria-label="Schema simplificată a unui cimpoi">
<g data-p="sac"><ellipse cx="150" cy="125" rx="85" ry="46" transform="rotate(-8 150 125)"/></g>
<g data-p="suflator"><path d="M80 100 L28 62"/><path d="M28 62 L22 56"/></g>
<g data-p="burdon"><path d="M178 88 L200 18"/><path d="M208 96 L248 34"/></g>
<g data-p="cantator"><path d="M150 165 L128 226"/><circle cx="143" cy="188" r="3"/><circle cx="139" cy="199" r="3"/><circle cx="135" cy="210" r="3"/></g>
<g data-p="ancie"><circle cx="152" cy="163" r="6"/><circle cx="178" cy="90" r="5"/></g>
<text x="8" y="50">suflător</text><text x="215" y="22">burdon</text><text x="160" y="212">cântător (găuri)</text><text x="95" y="130" style="fill:#f3e3c6">sac</text></svg>`;
    const info = h('div.small'), btns = h('div.cimpoi-parts'), view = h('div', { html: svg });
    const sel = (k) => { view.querySelectorAll('g[data-p]').forEach((g) => g.classList.toggle('sel', g.dataset.p === k)); [...btns.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); info.innerHTML = '<b>' + P[k][0] + '.</b> ' + P[k][1]; };
    Object.keys(P).forEach((k) => btns.append(h('button.btn', { type: 'button', 'data-k': k, onclick: () => sel(k) }, P[k][0])));
    el.append(h('div.stage.cimpoi-stage', view, btns, info, h('div.muted.small', 'Schemă simplificată, doar pentru orientare: la instrumentele reale forma și numărul tuburilor diferă.')));
    sel('sac');
  }
  function postureDemo(el) {
    const items = ['Spate drept, umeri relaxați, picioarele stabile.', 'Sacul sub braț, sprijinit pe corp, fără să te aplece într-o parte.', 'Cântătorul ține vertical sau ușor înclinat, cu brațele relaxate.', 'Degetele stau drept deasupra găurilor, cu pulpa degetului (nu vârful).', 'Brațul strânge sacul lin și constant, fără smucituri.'];
    const out = h('div.cimpoi-status'), boxes = items.map((t) => h('label.row', { style: { gap: '10px', alignItems: 'center' } }, h('input', { type: 'checkbox', onchange: () => { const n = boxes.filter((b) => b.querySelector('input').checked).length; out.textContent = n + ' din ' + items.length + ' verificate'; out.className = 'cimpoi-status ' + (n === items.length ? 'ok' : ''); } }), t));
    el.append(h('div.card.col', h('b', 'Listă de verificare înainte să cânți'), boxes, out));
  }
  function pressureDemo(el) { el.append(player({ holes: false, drone: true, scale: false }).el, h('div.note', 'Apasă „Pornește sunetul”, apoi urmărește acul. Lasă sacul să se golească și ascultă cum nota coboară; umflă înainte să cadă. La început, sacul e plin (85%).')); }
  function legatoDemo(el) {
    const m = 72;
    el.append(listenBtns([
      ['Fără separare', () => ornList('blur', m, 0, 3), 'Trei note la fel, fără nicio separare: se aude o singură notă lungă.'],
      ['Cu grace note', () => ornList('count', m, 0.05, 3), 'Aceleași trei note, despărțite de câte o grace note scurtă de sus: se aud trei note, iar sunetul nu s-a oprit.'],
    ], 'Ascultă diferența dintre note lipite și note despărțite prin ornament.'));
  }
  function ornDemo(el) {
    const m = 74;
    el.append(listenBtns([
      ['Nota simplă (Re)', () => ornList('none', m), 'Nota fără ornament.'],
      ['Grace de sus', () => ornList('up', m, 0.06), 'O notă foarte scurtă (Mi) înaintea Re-ului. ' + holeTip('up', m)],
      ['Grace de jos', () => ornList('down', m, 0.06), 'O notă foarte scurtă (Do) înaintea Re-ului. ' + holeTip('down', m)],
      ['Grace de sus, 40 ms', () => ornList('up', m, 0.04), 'Aceeași grace, în viteza reală (aprox. 30–60 ms).'],
    ]));
  }
  function trillDemo(el) {
    const m = 71;
    el.append(listenBtns([
      ['Tăietură (2 note la fel)', () => ornList('count', m, 0.04, 2), 'Două note Si despărțite de o tăietură: o grace de sus foarte scurtă (La♯ nu există; folosim Do din gamă).'],
      ['Tril scurt', () => ornList('trill', m), 'Alternare rapidă Si–Do–Si–Do–Si.'],
      ['Trei note la fel', () => ornList('count', m, 0.04, 3), 'Trei note despărțite de câte o tăietură.'],
    ]));
  }
  function toneDemo(el) {
    const wrap = h('div.stage.cimpoi-stage'), row = h('div.row'), out = h('div.muted.small', 'Apasă o notă: ea sună peste burdonul Sol. Ascultă cât de „acasă” e fiecare.');
    const info = { 67: 'Sol: aceeași notă cu burdonul (unison) – cel mai „acasă”.', 69: 'La: o secundă peste tonică, cere să se miște.', 71: 'Si: terța tonicii, dă culoarea de major.', 72: 'Do: a patra treaptă, ușor tensionată peste Sol.', 74: 'Re: cvinta, se potrivește foarte bine cu burdonul Sol+Re.', 76: 'Mi: a șasea treaptă.', 78: 'Fa♯: sensibila, trage spre Sol.', 79: 'Sol acut: tonica o octavă mai sus, foarte stabilă.' };
    NOTES.forEach((m) => row.append(h('button.btn', { type: 'button', style: { minWidth: '56px' }, onclick: () => { E.start({ hold: true, mel: true }); E.dmode = 'GD'; E.cancelPlay(); E.melAct = true; E.setNote(m); out.textContent = nmL(m) + ' – ' + info[m]; } }, nm(m))));
    wrap.append(row, out, h('div.row', h('button.btn', { type: 'button', onclick: () => E.stop() }, 'Oprește')));
    el.append(wrap);
  }
  function horaDemo(el) {
    const st = { bpm: 96 }; const cells = [], grid = h('div.cimpoi-cells');
    const HITS = [0, 2, 3, 4, 6];
    for (let i = 0; i < 8; i++) { const c = h('div.cimpoi-cell' + (HITS.includes(i) ? '.hit' : ''), HITS.includes(i) ? (i % 2 ? '·' : '●') : ''); cells.push(c); grid.append(c); }
    const m = S.metronome({ bpm: st.bpm, steps: 8, stepsPerBeat: 2, click: true, onSchedule: (s, t) => { if (HITS.includes(s)) A.tone(587, { when: t, dur: 0.1, type: 'triangle', gain: 0.2, release: 0.05 }); }, onStep: (s) => cells.forEach((c, i) => c.classList.toggle('now', i === s)), onStop: () => { cells.forEach((c) => c.classList.remove('now')); b.textContent = 'Pornește ritmul'; } });
    const b = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => { if (m.running) m.stop(); else { m.bpm = st.bpm; m.start(); b.textContent = 'Oprește ritmul'; } } }, 'Pornește ritmul');
    const lab = h('span.num', st.bpm + ' BPM'), rng = h('input', { type: 'range', min: 60, max: 140, value: st.bpm, 'aria-label': 'Tempo', oninput: () => { st.bpm = +rng.value; m.bpm = st.bpm; lab.textContent = st.bpm + ' BPM'; } });
    el.append(h('div.stage.cimpoi-stage', grid, h('div.row', b, rng, lab), h('div.muted.small', 'Un model de ritm de dans în 2/4 (simplificare didactică): ● pe timp, · pe contratimp, celulele goale sunt tăcute în acest exercițiu.')));
  }

  /* ================= lecții ================= */
  const lessons = [
    { id: 'ce-este', title: 'Ce este cimpoiul', level: 1, minutes: 6,
      html: '<p>Cimpoiul este un instrument cu <b>sac</b>: sacul se umple cu aer, iar aerul trece prin tuburi cu ancie. Pentru că aerul vine din sac, sunetul poate continua fără oprire, chiar și când cântărețul trage aer în piept.</p><p>Instrumente din familia cimpoaielor există în multe culturi europene (de exemplu Scoția, Irlanda, Bulgaria, Galicia, România), cu forme, scări și nume diferite. Aici folosim un <b>model didactic</b> al cimpoiului, ca să înveți principiile: sacul, presiunea, cântătorul, burdonul și ornamentele. Detaliile unui instrument anume (scară, digitații, numărul de tuburi) trebuie învățate de la un profesor sau din metoda lui.</p><p>Caracteristica de bază: <b>sunet continuu</b>. Nu ai limbă pentru articulare ca la un fluier; notele se separă prin ornamente.</p>',
      demo(el) { el.append(player({ holes: false, scale: false }).el, h('div.note', 'Pornește sunetul: burdonul și melodia sună fără pauze, cât timp sacul are presiune.')); } },
    { id: 'parti', title: 'Părțile cimpoiului', level: 1, minutes: 7,
      html: '<p>Modelul nostru are patru părți principale: <b>sacul</b>, <b>suflătorul</b> (tubul cu care îl umfli), <b>cântătorul</b> (tubul de melodie) și <b>burdonul</b> (unul sau două tuburi care sună o singură notă). Cântătorul și burdonul au <b>ancii</b> care vibrează.</p><p>Atinge părțile din schemă ca să le vezi descrise.</p>',
      demo: partsDemo },
    { id: 'sacul', title: 'Cum ții sacul', level: 1, minutes: 6,
      html: '<p>Sacul se ține <b>sub braț</b>, sprijinit pe corp, cu cântătorul în față și burdonul peste umăr (în modelul nostru). Brațul care strânge sacul este „pompa” ta: o strângere lină și constantă dă presiune stabilă.</p><p>Postura relaxată contează mult: dacă umerii sunt încordați, presiunea fluctuează. Aranjamentul exact (umărul pe care stau burdoanele, brațul care strânge) diferă de la tip la tip: învață-l cu profesorul instrumentului tău.</p>',
      demo: postureDemo },
    { id: 'presiune', title: 'Umflarea sacului și presiunea constantă', level: 1, minutes: 10,
      html: '<p>Sacul se umflă <b>cu gura</b> (prin suflător, cu supapă) sau <b>cu foi</b> (burduf pe sub cot). Apoi brațul strânge sacul și împinge aerul prin ancii.</p><p>Presiunea trebuie să rămână <b>constantă</b>: dacă scade, nota coboară și se stinge; dacă strângi prea tare, nota urcă și sună ascuțit. Cântăreții își reumplu sacul periodic, fără ca publicul să audă o pauză.</p><p>În simulator, sacul se golește singur. Umflă-l din timp, în mici porții.</p>',
      demo: pressureDemo },
    { id: 'gauri', title: 'Găurile și gama', level: 1, minutes: 10,
      html: '<p>Cântătorul din model are <b>7 găuri</b>: șase în față și una pe spate, pentru degetul mare. Nota e dată de <b>prima gaură deschisă, numărând de sus</b>. Toate găurile acoperite = Sol (cea mai joasă notă).</p><p>Scara este Sol major: Sol La Si Do Re Mi Fa♯ Sol. <b>Scările cimpoaielor variază după tipul și zona instrumentului</b>; unele au un Fa natural (scară mixolidică, cu sunet „de dans”), altele altă acordare. Aici folosim Sol major ca model.</p>',
      demo(el) { el.append(player({ bag: true, drone: true }).el); } },
    { id: 'burdon', title: 'Burdonul și tonica', level: 1, minutes: 8,
      html: '<p>Burdonul sună <b>continuu</b> o singură notă, aici <b>Sol (tonica)</b>, eventual și <b>Re</b> (cvinta). Melodia „se sprijină” pe el: când ajungi pe Sol, sună cel mai stabil.</p><p>Ascultă fiecare notă a gamei peste burdon și observă cum unele se simt „acasă”, iar altele cer să se miște.</p>',
      demo: toneDemo },
    { id: 'legato', title: 'Legato și absența pauzelor', level: 2, minutes: 8,
      html: '<p>Cimpoiul nu se oprește: <b>nu există pauză</b> cât timp sacul are presiune. Notele se leagă (legato), iar ritmul se simte din <b>schimbarea notelor</b>, nu din tăcere.</p><p>Problema: două note la fel, una după alta, ar suna ca o singură notă lungă. Soluția este un ornament scurt între ele.</p>',
      demo: legatoDemo },
    { id: 'ornamente', title: 'Ornamente: grace notes', level: 2, minutes: 10,
      html: '<p>O <b>grace note</b> este o notă extrem de scurtă (aprox. 30–60 ms) înaintea unei note principale. Se face ridicând sau coborând rapid un deget.</p><p>În modelul nostru: pentru <b>grace de sus</b> ridici scurt degetul de deasupra primei găuri deschise; pentru <b>grace de jos</b> acoperi scurt prima gaură deschisă. Când ai ritmul în degete, exersează la tabul „Ornamente”.</p>',
      demo: ornDemo },
    { id: 'taieturi', title: 'Tăieturi și triluri simple', level: 2, minutes: 9,
      html: '<p>O <b>tăietură</b> (aici: o grace note între două note la fel) desparte notele repetate fără pauză. Un <b>tril simplu</b> alternează rapid o notă cu vecina ei de sus.</p><p>Începe lent, apoi accelerează fără să tensionezi degetele. Terminologia ornamentelor diferă de la o școală la alta; la tipurile tradiționale de cimpoi, ornamentele concrete se învață de la un profesor.</p>',
      demo: trillDemo },
    { id: 'hora', title: 'Horă și ritm de dans', level: 2, minutes: 10,
      html: '<p>Melodiile de dans sunt adesea scurte, cu ritm regulat și motive care se repetă. Cu cimpoiul, ritmul vine din <b>schimbarea notelor</b> și din ornamente, nu din limbă.</p><p>Exersează un model simplu în 2/4 (simplificare didactică) cu metronom. După ce îl simți, încearcă „Ritm de horă” în tabul Antrenament.</p>',
      demo: horaDemo },
    { id: 'prima-melodie', title: 'Prima melodie: Odă bucuriei', level: 3, minutes: 12,
      html: '<p>Melodia lui Beethoven (domeniu public), transpusă în <b>Sol major</b>, încape pe cântător între La (A4) și Re (D5), plus Sol jos. Ai multe note repetate: exersează separarea lor prin grace note.</p><p>Ascultă-o mai întâi, apoi cântă-o în tabul „Cântă”, urmărind nota după nota din tabul „Melodii”.</p>',
      demo(el) { el.append(tuneWidget(TUNES[0])); } },
    { id: 'aplicatii', title: 'Aplicații și sfaturi de practică', level: 3, minutes: 7,
      html: '<p>Cimpoiul se cântă în ansambluri tradiționale, la dansuri și la evenimente, dar și în stiluri moderne. Pentru practică:</p><ul><li>exersează <b>presiunea constantă</b> cu note lungi, 5 minute pe zi;</li><li>fă <b>ornamente lente</b>, apoi mărește viteza;</li><li>ascultă înregistrări ale unor cimpoieri adevărați și imită fraza;</li><li>cere părerea unui profesor pentru acordaj, ancii și digitațiile instrumentului tău real.</li></ul><p>Acest modul este un model de învățare, nu un înlocuitor al unui profesor.</p>',
      demo(el) { el.append(tuneWidget(TUNES[1])); } },
  ];

  /* ================= înregistrare ================= */
  css();
  S.register({
    id: 'cimpoi', name: 'Cimpoi', family: 'Suflători',
    tagline: 'Sac, cântător și burdon: sunet continuu, fără pauze.',
    intro: 'Cimpoiul sună cât timp sacul are presiune. Înveți să umfli, să ții presiunea constantă și să despărți notele prin ornamente, pe un cântător cu 7 găuri.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'ornamente', label: 'Ornamente', render: tabOrn },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'melodii', label: 'Melodii', render: tabTunes },
    ],
  });
})();
