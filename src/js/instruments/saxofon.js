/* SPDX-License-Identifier: Apache-2.0 */
/* Saxofon alto (Mi♭) — modul pentru „Școala de instrumente”. Toate notele din date sunt note SCRISE;
   sunetul real este cu o sextă mare (9 semitonuri) mai jos. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'saxofon';

  /* ---------- stil ---------- */
  if (!document.getElementById('saxofon-style')) {
    const st = document.createElement('style'); st.id = 'saxofon-style';
    st.textContent = `
.saxofon-dg{display:block;flex:none;color:var(--ink);--saxofon-on:var(--brass);--saxofon-off:var(--surface);--saxofon-ontext:var(--surface);user-select:none;-webkit-user-select:none}
.stage .saxofon-dg{color:#d9e2dd;--saxofon-on:#e0a443;--saxofon-off:#14201e;--saxofon-ontext:#14201e}
.saxofon-dg .saxofon-body{fill:none;stroke:currentColor;opacity:.25;stroke-width:1.5}
.saxofon-dg .saxofon-div{stroke:currentColor;opacity:.35;stroke-width:1.5;stroke-dasharray:3 3}
.saxofon-dg .saxofon-s{fill:var(--saxofon-off);stroke:currentColor;stroke-width:1.6}
.saxofon-dg .saxofon-k.on .saxofon-s{fill:var(--saxofon-on);stroke:var(--saxofon-on)}
.saxofon-dg .saxofon-k.hint .saxofon-s{stroke:var(--saxofon-on);stroke-width:3;stroke-dasharray:4 3}
.saxofon-dg text{fill:currentColor;font:600 9px var(--font-body);text-anchor:middle;dominant-baseline:central;pointer-events:none}
.saxofon-dg .saxofon-k.on text{fill:var(--saxofon-ontext)}
.saxofon-dg text.saxofon-tag{font-size:6.5px;font-weight:500;opacity:.7}
.saxofon-dg text.saxofon-kb{font-size:7px;opacity:.75}
.saxofon-dg.saxofon-mini text{display:none}
.saxofon-dg.saxofon-live{touch-action:manipulation}
.saxofon-dg.saxofon-live .saxofon-k{cursor:pointer;outline:none}
.saxofon-dg.saxofon-live .saxofon-k:focus-visible .saxofon-s{stroke:#fff;stroke-width:3}
.saxofon-dg .saxofon-hit{fill:transparent;stroke:none}
.saxofon-play{display:grid;grid-template-columns:auto minmax(0,1fr);gap:24px;align-items:start}
.saxofon-big{font:800 clamp(2rem,7vw,3.2rem)/1 var(--font-display)}
.saxofon-big small{font:600 1rem var(--font-body);opacity:.7;margin-left:8px}
.saxofon-blow{min-height:64px!important;font-size:1.1rem;touch-action:none;user-select:none;-webkit-user-select:none}
.saxofon-nb{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:48px;min-height:46px;padding:4px 8px;line-height:1.15;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.saxofon-nb small{font-weight:500;font-size:.7rem;opacity:.65}
.saxofon-fcard{align-items:center;text-align:center}
.saxofon-fcard .row{justify-content:center}
.saxofon-fgrid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.saxofon-strip{display:flex;flex-wrap:wrap;gap:5px}
.saxofon-strip button{border:1px solid var(--stage-line);background:transparent;color:var(--stage-ink);border-radius:7px;min-height:40px;padding:2px 6px;font-weight:600;cursor:pointer;font-size:.9rem}
.saxofon-strip button.rest{opacity:.45;cursor:default}
.saxofon-strip button.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.saxofon-strip button.past{opacity:.6}
.saxofon-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}
.saxofon-bar{height:14px;border-radius:7px;background:var(--line);overflow:hidden}
.saxofon-bar>i{display:block;height:100%;width:0;background:var(--brass)}
.saxofon-lung{width:120px;height:120px;border-radius:50%;border:2px solid var(--brass);background:var(--brass-soft);display:grid;place-items:center;font:800 1.6rem var(--font-display);transform:scale(.6);transition:transform 1s linear;margin:8px auto}
.saxofon-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.saxofon-check{display:flex;flex-direction:column;gap:6px}
.saxofon-check label{display:flex;gap:10px;align-items:flex-start;min-height:40px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);cursor:pointer}
.saxofon-check input{width:20px;height:20px;margin-top:2px;accent-color:var(--brass);flex:none}
.saxofon-tbl{border-collapse:collapse;font-size:.92rem}
.saxofon-tbl th,.saxofon-tbl td{border-bottom:1px solid var(--line);padding:6px 12px 6px 0;text-align:left;white-space:nowrap}
@media (max-width:640px){.saxofon-play{grid-template-columns:minmax(0,1fr);justify-items:center}.saxofon-play>.col{width:100%}}
`;
    document.head.appendChild(st);
  }

  /* ---------- date: clape și digitații ---------- */
  // Model: 6 clape principale (L1-L3 mâna stângă, R1-R3 mâna dreaptă), clapa de octavă, clapa bis și câteva clape laterale / de deget mic.
  const KEYS = [
    { id: 'oct', sh: 'e', x: 26, y: 34, lab: 'Oct', code: 'KeyV', kb: 'V', name: 'clapa de octavă (degetul mare stâng)' },
    { id: 'L1', sh: 'c', x: 75, y: 36, lab: '1', code: 'KeyF', kb: 'F', name: 'degetul 1 stâng (arătător)' },
    { id: 'bis', sh: 'b', x: 75, y: 62, lab: '', code: 'KeyG', kb: 'G', name: 'clapa bis (tot cu arătătorul stâng)' },
    { id: 'L2', sh: 'c', x: 75, y: 88, lab: '2', code: 'KeyD', kb: 'D', name: 'degetul 2 stâng (mijlociu)' },
    { id: 'L3', sh: 'c', x: 75, y: 122, lab: '3', code: 'KeyS', kb: 'S', name: 'degetul 3 stâng (inelar)' },
    { id: 'Gs', sh: 'r', x: 8, y: 104, lab: 'Sol♯', code: 'KeyA', kb: 'A', name: 'clapa Sol♯ (degetul mic stâng)' },
    { id: 'lowCs', sh: 'r', x: 8, y: 128, lab: 'Do♯', code: 'KeyQ', kb: 'Q', name: 'clapa Do♯ grav (degetul mic stâng)' },
    { id: 'sC', sh: 'r', x: 108, y: 80, lab: 'Do', code: 'KeyI', kb: 'I', name: 'clapa laterală Do (mâna dreaptă)' },
    { id: 'sBb', sh: 'r', x: 108, y: 104, lab: 'Si♭', code: 'KeyU', kb: 'U', name: 'clapa laterală Si♭ (mâna dreaptă)' },
    { id: 'R1', sh: 'c', x: 75, y: 172, lab: '1', code: 'KeyJ', kb: 'J', name: 'degetul 1 drept (arătător)' },
    { id: 'R2', sh: 'c', x: 75, y: 206, lab: '2', code: 'KeyK', kb: 'K', name: 'degetul 2 drept (mijlociu)' },
    { id: 'R3', sh: 'c', x: 75, y: 240, lab: '3', code: 'KeyL', kb: 'L', name: 'degetul 3 drept (inelar)' },
    { id: 'Eb', sh: 'r', x: 108, y: 236, lab: 'Mi♭', code: 'KeyP', kb: 'P', name: 'clapa Mi♭ (degetul mic drept)' },
    { id: 'lowC', sh: 'r', x: 108, y: 260, lab: 'Do', code: 'Semicolon', kb: 'Ș / ;', name: 'clapa Do grav (degetul mic drept)' },
  ];
  const ORDER = KEYS.map((k) => k.id);
  const L = ['L1', 'L2', 'L3'], R = ['R1', 'R2', 'R3'];
  // Digitații pe clasă de înălțime pentru Re…Do♯ (fără clapa de octavă = registrul grav; cu ea = o octavă mai sus).
  const PC = {
    2: [{ k: [...L, ...R] }],
    3: [{ k: [...L, ...R, 'Eb'] }],
    4: [{ k: [...L, 'R1', 'R2'] }],
    5: [{ k: [...L, 'R1'] }],
    6: [{ k: [...L, 'R2'] }],
    7: [{ k: [...L] }],
    8: [{ k: [...L, 'Gs'] }],
    9: [{ k: ['L1', 'L2'] }],
    10: [{ k: ['L1', 'bis'], t: 'cu clapa bis' }, { k: ['L1', 'R1'], t: '„1 și 1”' }, { k: ['L1', 'L2', 'sBb'], t: 'cu clapa laterală' }],
    11: [{ k: ['L1'] }],
    0: [{ k: ['L2'] }, { k: ['L1', 'sC'], t: 'cu clapa laterală' }],
    1: [{ k: [], t: 'nicio clapă' }],
  };
  const LO = 60, HI = 84;
  function fingerings(m) {
    if (m === 60) return [{ k: [...L, ...R, 'lowC'] }];
    if (m === 61) return [{ k: [...L, ...R, 'lowCs'] }];
    const base = PC[m % 12];
    return m >= 74 ? base.map((f) => ({ k: ['oct', ...f.k], t: f.t })) : base;
  }
  const keyOf = (ks) => ORDER.filter((id) => ks.includes ? ks.includes(id) : ks.has(id)).join('+');
  const LOOKUP = {};
  for (let m = LO; m <= 85; m++) fingerings(m).forEach((f) => { LOOKUP[keyOf(f.k)] = m; });
  const recognise = (set) => { const m = LOOKUP[keyOf(set)]; return m == null ? null : m; };

  const RO_W = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const RO_S = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const LT_W = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const LT_S = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const ro = (m) => RO_W[m % 12];
  const letter = (m) => LT_W[m % 12] + (Math.floor(m / 12) - 1);
  const SPECIAL = { 60: 'Do grav', 72: 'Do mediu', 84: 'Do acut' };
  const longName = (m) => (SPECIAL[m] || ro(m)) + ' (' + letter(m) + ')';
  const soundName = (m) => RO_S[(m - 9) % 12] + ' (' + LT_S[(m - 9) % 12] + (Math.floor((m - 9) / 12) - 1) + ')';
  function describe(ks) {
    const l = L.filter((x) => ks.includes(x)).map((x) => x[1]), r = R.filter((x) => ks.includes(x)).map((x) => x[1]);
    const parts = [];
    if (ks.includes('oct')) parts.push('clapa de octavă');
    if (l.length) parts.push('stânga ' + l.join(' '));
    if (ks.includes('bis')) parts.push('+ bis');
    if (ks.includes('Gs')) parts.push('+ clapa Sol♯');
    if (ks.includes('lowCs')) parts.push('+ clapa Do♯ grav');
    if (ks.includes('sC')) parts.push('+ laterală Do');
    if (ks.includes('sBb')) parts.push('+ laterală Si♭');
    if (r.length) parts.push('dreapta ' + r.join(' '));
    if (ks.includes('Eb')) parts.push('+ clapa Mi♭');
    if (ks.includes('lowC')) parts.push('+ clapa Do grav');
    return parts.length ? parts.join(' · ').replace(/ · \+/g, ' +') : 'nicio clapă apăsată';
  }

  /* ---------- sunet ---------- */
  let realMode = S.store.get(ID + '.real', true);
  const PART = [1, 0.72, 0.58, 0.46, 0.34, 0.27, 0.2, 0.16, 0.11, 0.09, 0.06, 0.05, 0.03, 0.02];
  const live = new Set();
  const sounding = (m, transp) => m + (transp != null ? transp : realMode ? -9 : 0);
  // voice(nota scrisă MIDI, {when, dur (null = ținut), gain, transp, tongue})
  function voice(m, o = {}) {
    const f = M.freq(sounding(m, o.transp));
    const dur = o.dur === undefined ? null : o.dur;
    const t = A.tone(f, {
      partials: PART, when: o.when, dur, gain: o.gain || 0.2, attack: o.tongue ? 0.02 : 0.05, release: 0.11,
      cutoff: Math.min(5200, Math.max(1500, f * 6)), q: 1.2, vibrato: { rate: 5.2, depth: 11, delay: 0.5 }, glideFrom: f * 0.982,
    });
    A.noise({ when: o.when, dur: 0.2, gain: 0.03, filter: 'bandpass', freq: 2400, q: 0.7, attack: 0.012 });
    if (dur == null) { live.add(t); const st = t.stop; t.stop = (at) => { live.delete(t); st(at); }; }
    return t;
  }
  const stopAll = () => { [...live].forEach((t) => t.stop()); };
  const retune = (t, m) => t.setFreq(M.freq(sounding(m)), 0.012);

  // Buton care sună cât e ținut apăsat (click scurt = notă scurtă; funcționează și de la tastatură).
  function holdable(btn, getMidi, onStart, optsFn) {
    let t = null, t0 = 0;
    const up = () => { if (!t) return; const tt = t; t = null; tt.stop(Math.max(A.now(), t0 + 0.35)); };
    btn.addEventListener('pointerdown', (e) => {
      if (e.button) return; stopAll(); const m = getMidi(); if (onStart) onStart(m);
      if (m == null) return; t = voice(m, optsFn ? optsFn() : {}); t0 = A.now();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => btn.addEventListener(ev, up));
    btn.addEventListener('click', (e) => { if (e.detail !== 0) return; const m = getMidi(); if (onStart) onStart(m); if (m != null) voice(m, Object.assign({ dur: 0.7 }, optsFn ? optsFn() : {})); });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    S.onLeave(stopAll);
    return btn;
  }
  function noteBtn(m, onStart) {
    const b = h('button.btn.saxofon-nb', { type: 'button', 'aria-label': longName(m) }, ro(m), h('small', letter(m)));
    return holdable(b, () => m, onStart);
  }
  function modeSwitch(onChange) {
    const a = h('button.btn', { type: 'button', onclick: () => set(true) }, 'Sunet real (în Mi♭)');
    const b = h('button.btn', { type: 'button', onclick: () => set(false) }, 'Sunet „ca scris” (ca la pian)');
    function set(v) { realMode = v; S.store.set(ID + '.real', v); paint(); if (onChange) onChange(); }
    function paint() { a.setAttribute('aria-pressed', String(realMode)); b.setAttribute('aria-pressed', String(!realMode)); }
    paint();
    return h('div.row', { role: 'group', 'aria-label': 'Ce sunet se aude' }, a, b);
  }

  /* ---------- diagrama de digitație (SVG generat din date) ---------- */
  // diagram({size: lățime px, live: bool, kb: arată tastele, onKey(id)}) -> {el, set(keys, hintKeys)}
  function diagram(o = {}) {
    const w = o.size || 110, mini = w < 84;
    let s = '<rect class="saxofon-body" x="51" y="6" width="48" height="288" rx="24"/><line class="saxofon-div" x1="57" x2="93" y1="147" y2="147"/>';
    if (w >= 180) s += '<text class="saxofon-tag" x="25" y="97">deget mic st.</text><text class="saxofon-tag" x="125" y="73">laterale</text><text class="saxofon-tag" x="125" y="229">deget mic dr.</text><text class="saxofon-tag" x="26" y="17">deget mare</text><text class="saxofon-tag" x="124" y="36">mâna stângă</text><text class="saxofon-tag" x="26" y="172">mâna dreaptă</text>';
    KEYS.forEach((k) => {
      const a = o.live ? ' tabindex="0" role="button" aria-pressed="false" aria-label="' + k.name + '"' : '';
      s += '<g class="saxofon-k" data-k="' + k.id + '"' + a + '>';
      let tx = k.x, ty = k.y;
      if (k.sh === 'c') s += '<circle class="saxofon-s" cx="' + k.x + '" cy="' + k.y + '" r="15"/>';
      else if (k.sh === 'b') s += '<circle class="saxofon-hit" cx="' + k.x + '" cy="' + k.y + '" r="11"/><circle class="saxofon-s" cx="' + k.x + '" cy="' + k.y + '" r="7.5"/>';
      else if (k.sh === 'e') s += '<ellipse class="saxofon-s" cx="' + k.x + '" cy="' + k.y + '" rx="16" ry="11"/>';
      else { s += '<rect class="saxofon-s" x="' + k.x + '" y="' + k.y + '" width="34" height="20" rx="7"/>'; tx = k.x + 17; ty = k.y + 10; }
      const txt = o.kb ? (k.id === 'lowC' ? ';' : k.kb) : k.lab;
      if (txt) s += '<text' + (o.kb ? ' class="saxofon-kb"' : '') + ' x="' + tx + '" y="' + (ty + 0.5) + '">' + txt + '</text>';
      s += '</g>';
    });
    const box = h('div', { html: '<svg class="saxofon-dg' + (mini ? ' saxofon-mini' : '') + (o.live ? ' saxofon-live' : '') + '" viewBox="0 0 150 300" width="' + w + '" height="' + w * 2 + '" role="' + (o.live ? 'group' : 'img') + '" aria-label="Diagramă de digitație"></svg>' });
    const svg = box.firstChild; svg.innerHTML = s;
    const gs = {}; svg.querySelectorAll('.saxofon-k').forEach((g) => { gs[g.dataset.k] = g; });
    if (o.live) {
      Object.keys(gs).forEach((id) => {
        gs[id].addEventListener('pointerdown', (e) => { e.preventDefault(); o.onKey(id); });
        gs[id].addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); o.onKey(id); } });
      });
    }
    return {
      el: svg,
      set(keys, hint) {
        const has = (id) => (keys.has ? keys.has(id) : keys.includes(id));
        ORDER.forEach((id) => {
          const on = has(id); gs[id].classList.toggle('on', on); gs[id].classList.toggle('hint', !!hint && hint.includes(id) && !on);
          if (o.live) gs[id].setAttribute('aria-pressed', String(on));
        });
        if (!o.live) svg.setAttribute('aria-label', 'Digitație: ' + describe(ORDER.filter(has)));
      },
    };
  }
  function staticDiagram(keys, size) { const d = diagram({ size }); d.set(keys); return d.el; }

  /* ---------- widgeturi comune ---------- */
  // Explorator de note: butoane + diagramă + descriere. Ține apăsat ca să asculți.
  function noteExplorer(el, midis, first) {
    const dg = diagram({ size: 120 });
    const big = h('div.saxofon-big'), sub = h('div.muted.small'), desc = h('div'), alt = h('div.row');
    let cur = null;
    const btns = {};
    function show(m, fi) {
      cur = m; const fs = fingerings(m), f = fs[fi || 0];
      dg.set(f.k); big.replaceChildren(SPECIAL[m] || ro(m), h('small', letter(m) + ' scris'));
      sub.textContent = (realMode ? 'Sună real: ' + soundName(m) : 'Redat ca la pian: ' + longName(m)) + '.';
      desc.textContent = describe(f.k) + (f.t ? ' (' + f.t + ')' : '');
      alt.replaceChildren();
      if (fs.length > 1) fs.forEach((x, i) => alt.append(h('button.btn.small', { type: 'button', 'aria-pressed': String(i === (fi || 0)), onclick: () => show(m, i) }, 'Varianta ' + (i + 1) + (x.t ? ': ' + x.t : ''))));
      Object.keys(btns).forEach((k) => btns[k].setAttribute('aria-pressed', String(+k === m)));
    }
    const row = h('div.row');
    midis.forEach((m) => { btns[m] = noteBtn(m, show); row.append(btns[m]); });
    el.append(h('div.stage',
      h('div.saxofon-play', dg.el, h('div.col', big, desc, sub, alt, row, h('p.muted.small', 'Apasă și ține o notă ca să o auzi cât timp ții apăsat.'), modeSwitch(() => show(cur))))));
    show(first || midis[0]);
  }

  function parseSong(str) { return str.trim().split(/\s+/).map((tok) => { const p = tok.split(':'); return { m: p[0] === 'r' ? null : M.midi(p[0]), b: p[1] ? +p[1] : 1 }; }); }
  const ODA_A = 'B4 B4 C5 D5 D5 C5 B4 A4 G4 G4 A4 B4 ';
  const SONGS = [
    { id: 'stea', title: 'Stea, steluță (Ah! vous dirai-je, maman)', info: 'Melodie franceză din sec. XVIII. Note scrise Do grav–La, fără clapa de octavă.', bpm: 92,
      notes: parseSong('C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2') },
    { id: 'frate', title: 'Frate Ioane (Frère Jacques)', info: 'Canon tradițional francez. Treci pragul Do mediu → Re cu clapa de octavă și cobori la Re grav.', bpm: 100,
      notes: parseSong('G4 A4 B4 G4 G4 A4 B4 G4 B4 C5 D5:2 B4 C5 D5:2 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 D4 G4:2 G4 D4 G4:2') },
    { id: 'oda', title: 'Odă bucuriei (L. van Beethoven)', info: 'Tema din Simfonia a IX-a (1824), scrisă aici în Sol major. La saxofonul alto sună în Si♭ major.', bpm: 100,
      notes: parseSong(ODA_A + 'B4:1.5 A4:.5 A4:2 ' + ODA_A + 'A4:1.5 G4:.5 G4:2 A4 A4 B4 G4 A4 B4:.5 C5:.5 B4 G4 A4 B4:.5 C5:.5 B4 A4 G4 A4 D4:2 ' + ODA_A + 'A4:1.5 G4:.5 G4:2') },
    { id: 'sfinti', title: 'Când sfinții mărșăluiesc (When the Saints)', info: 'Spiritual tradițional american, nelipsit din repertoriul de jazz. Atenție la pauze: respiră pe ele.', bpm: 120,
      notes: parseSong('C4 E4 F4 G4:4 r C4 E4 F4 G4:4 r C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 r E4 E4 D4 C4:3 C4 E4:2 G4:2 G4:2 F4:4 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4') },
  ];
  const SCALES = [
    { id: 'sol', title: 'Gama Sol major (scris) – sună Si♭ major', info: 'Un diez: Fa♯. De la Re în sus ții clapa de octavă.', bpm: 80, notes: parseSong('G4 A4 B4 C5 D5 E5 F#5 G5:2 G5 F#5 E5 D5 C5 B4 A4 G4:2') },
    { id: 'do', title: 'Gama Do major (scris) – sună Mi♭ major', info: 'Fără alterații. Pornește de pe Do grav, cu toate degetele și degetul mic drept.', bpm: 80, notes: parseSong('C4 D4 E4 F4 G4 A4 B4 C5:2 C5 B4 A4 G4 F4 E4 D4 C4:2') },
  ];

  // Player notă cu notă: digitația evidențiată, tempo reglabil, pas cu pas.
  function songPlayer(el, songs) {
    let song = songs[0], i = -1, timer = null, playing = false, bpm = song.bpm;
    const dg = diagram({ size: 120 });
    const big = h('div.saxofon-big'), desc = h('div'), sub = h('div.muted.small'), info = h('p.muted.small');
    const strip = h('div.saxofon-strip');
    const bpmLab = h('span.num', '');
    const range = h('input', { type: 'range', min: 40, max: 160, step: 2, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; bpmLab.textContent = bpm + ' BPM'; } });
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : start()) }, 'Redă');
    function paint() {
      [...strip.children].forEach((c, j) => { c.classList.toggle('cur', j === i); c.classList.toggle('past', j < i); });
      const n = song.notes[i];
      if (!n) { dg.set([]); big.replaceChildren('—'); desc.textContent = 'Apasă „Redă” sau mergi pas cu pas.'; sub.textContent = ''; return; }
      if (n.m == null) { dg.set([]); big.replaceChildren('Pauză'); desc.textContent = 'Respiră.'; sub.textContent = ''; return; }
      const f = fingerings(n.m)[0]; dg.set(f.k);
      big.replaceChildren(SPECIAL[n.m] || ro(n.m), h('small', letter(n.m)));
      desc.textContent = describe(f.k); sub.textContent = realMode ? 'Sună real: ' + soundName(n.m) : '';
    }
    function stop() { playing = false; clearTimeout(timer); timer = null; playBtn.textContent = 'Redă'; }
    function tick() {
      if (!playing) return;
      i++; if (i >= song.notes.length) { i = -1; stop(); paint(); return; }
      const n = song.notes[i], spb = 60 / bpm; paint();
      if (n.m != null) voice(n.m, { dur: Math.max(0.08, n.b * spb - 0.07), tongue: true });
      timer = setTimeout(tick, n.b * spb * 1000);
    }
    function start() { stopAll(); A.ctx(); playing = true; playBtn.textContent = 'Oprește'; if (i >= song.notes.length - 1) i = -1; S.onLeave(stop); tick(); }
    function step(d) {
      stop(); let j = i;
      do { j += d; } while (song.notes[j] && song.notes[j].m == null);
      if (!song.notes[j]) j = d > 0 ? 0 : song.notes.length - 1;
      go(j);
    }
    function go(j) { stop(); i = j; paint(); const n = song.notes[i]; if (n && n.m != null) voice(n.m, { dur: 0.7, tongue: true }); }
    function load(sg) {
      stop(); song = sg; i = -1; bpm = sg.bpm; range.value = bpm; bpmLab.textContent = bpm + ' BPM'; info.textContent = sg.info;
      strip.replaceChildren();
      sg.notes.forEach((n, j) => {
        const b = h('button' + (n.m == null ? '.rest' : ''), { type: 'button', style: { minWidth: Math.round(30 + 14 * n.b) + 'px' }, 'aria-label': n.m == null ? 'pauză' : longName(n.m), onclick: () => { if (n.m != null) go(j); } }, n.m == null ? '–' : ro(n.m));
        strip.append(b);
      });
      paint();
    }
    const head = songs.length > 1
      ? h('label.field', 'Melodia', h('select', { onchange: (e) => load(songs.find((x) => x.id === e.target.value)) }, songs.map((x) => h('option', { value: x.id }, x.title))))
      : h('h3', song.title);
    el.append(h('div.stage', head, info,
      h('div.saxofon-play', dg.el, h('div.col', big, desc, sub,
        h('div.row', playBtn, h('button.btn', { type: 'button', onclick: () => step(-1) }, '← Pas'), h('button.btn', { type: 'button', onclick: () => step(1) }, 'Pas →')),
        h('div.row', h('span.small.muted', 'Tempo'), range, bpmLab), modeSwitch(paint))),
      strip, h('p.muted.small', 'Lățimea fiecărei căsuțe arată durata notei. Apasă pe o notă ca să sari la ea.')));
    load(song);
  }

  // Exercițiu de respirație: inspiră / expiră pe timpi.
  function breathing(el) {
    const lung = h('div.saxofon-lung', '·'), lab = h('div', { style: { textAlign: 'center', fontWeight: '700' } }, 'Inspiră 4 timpi, expiră 8 timpi.'), cyc = h('div.muted.small.num', { style: { textAlign: 'center' } }, '');
    let timer = null, n = 0, cycles = 0, exh = 8;
    const sel = h('select.input', { 'aria-label': 'Durata expirației', onchange: () => { exh = +sel.value; } }, [8, 12, 16].map((v) => h('option', { value: v }, 'expiră ' + v + ' timpi')));
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (timer ? stop() : start()) }, 'Pornește');
    function stop() { clearInterval(timer); timer = null; btn.textContent = 'Pornește'; lung.style.transform = ''; lung.textContent = '·'; lab.textContent = cycles ? 'Bravo! ' + cycles + ' respirații complete.' : 'Inspiră 4 timpi, expiră ' + exh + ' timpi.'; }
    function tick() {
      const total = 4 + exh, p = n % total;
      if (p === 0 && n > 0) { cycles++; cyc.textContent = 'Respirații complete: ' + cycles; if (cycles >= 5) { stop(); return; } }
      if (p < 4) { lab.textContent = 'Inspiră pe gură, adânc, „în burtă”'; lung.textContent = 4 - p; lung.style.transitionDuration = '1s'; lung.style.transform = 'scale(' + (0.6 + 0.4 * (p + 1) / 4) + ')'; }
      else { lab.textContent = 'Expiră încet și egal, pe „sss”'; lung.textContent = total - p; lung.style.transform = 'scale(' + (1 - 0.4 * (p - 3) / exh) + ')'; }
      n++;
    }
    function start() { n = 0; cycles = 0; cyc.textContent = ''; btn.textContent = 'Oprește'; tick(); timer = setInterval(tick, 1000); S.onLeave(stop); }
    el.append(h('div.card', h('h3', 'Respirație pentru suflători'), lung, lab, cyc, h('div.row', btn, sel),
      h('p.muted.small', 'Umerii rămân jos; se umflă abdomenul și coastele de jos. 5 respirații, apoi pauză. Dacă amețești, oprește-te și respiră normal.')));
  }

  /* ---------- tab: Cântă ---------- */
  function renderPlay(el) {
    const latched = new Set(), heldK = new Set();
    let blowing = false, tone = null, toneM = null, auto = S.store.get(ID + '.auto', true);
    const pressed = () => new Set([...latched, ...heldK]);
    const dg = diagram({ size: 290, live: true, onKey: (id) => { latched.has(id) ? latched.delete(id) : latched.add(id); update(true); } });
    const dgKb = { on: false };
    const big = h('div.saxofon-big', { 'aria-live': 'polite' }), desc = h('div'), sub = h('div.muted.small');
    const blow = h('button.btn.primary.saxofon-blow', { type: 'button' }, 'Suflă (ține apăsat)');
    function cut() { if (tone) { tone.stop(); tone = null; toneM = null; } }
    function update(fromClick) {
      const p = pressed(), m = recognise(p); dg.set(p);
      if (m == null) { big.replaceChildren('?'); desc.textContent = describe(ORDER.filter((id) => p.has(id))); sub.textContent = 'Digitație care nu apare în acest curs. Verifică degetele sau alege o notă de mai jos.'; }
      else { big.replaceChildren(SPECIAL[m] || ro(m), h('small', letter(m) + ' scris')); desc.textContent = describe(ORDER.filter((id) => p.has(id))); sub.textContent = realMode ? 'Sună real: ' + soundName(m) + ' – cu o sextă mare mai jos decât e scris.' : 'Redat „ca scris”: ' + longName(m) + ' (un saxofon adevărat ar suna ' + soundName(m) + ').'; }
      [...notes.children].forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.m === m)));
      if (blowing) {
        if (m == null) cut();
        else if (tone && m !== toneM) { retune(tone, m); toneM = m; }
        else if (!tone) { tone = voice(m); toneM = m; }
      } else if (fromClick && auto && m != null) { stopAll(); voice(m, { dur: 0.55 }); }
    }
    function setBlow(v) { if (blowing === v) return; blowing = v; blow.classList.toggle('on', v); if (v) { stopAll(); update(); } else cut(); }
    blow.addEventListener('pointerdown', (e) => { if (e.button) return; try { blow.setPointerCapture(e.pointerId); } catch (err) {} setBlow(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => blow.addEventListener(ev, () => setBlow(false)));
    blow.addEventListener('contextmenu', (e) => e.preventDefault());
    const byCode = {}; KEYS.forEach((k) => { byCode[k.code] = k.id; });
    const typing = (e) => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
    const kd = (e) => {
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) setBlow(true); return; }
      const id = byCode[e.code]; if (!id) return; e.preventDefault();
      if (!e.repeat) { heldK.add(id); update(); }
    };
    const ku = (e) => {
      if (e.code === 'Space') { setBlow(false); return; }
      const id = byCode[e.code]; if (id && heldK.delete(id)) update();
    };
    const blur = () => { heldK.clear(); setBlow(false); update(); };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); window.addEventListener('blur', blur);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); blowing = false; cut(); stopAll(); });

    const notes = h('div.row');
    for (let m = LO; m <= HI; m++) {
      const b = noteBtn(m, (mm) => { latched.clear(); fingerings(mm)[0].k.forEach((k) => latched.add(k)); update(); });
      b.dataset.m = m; notes.append(b);
    }
    const autoBtn = h('button.btn', { type: 'button', 'aria-pressed': String(auto), onclick: () => { auto = !auto; S.store.set(ID + '.auto', auto); autoBtn.setAttribute('aria-pressed', String(auto)); } }, 'Sună la fiecare schimbare de clapă');
    el.append(
      h('div.stage',
        h('div.saxofon-play',
          h('div.col', { style: { alignItems: 'center' } }, dg.el, h('span.muted.small', 'Apasă pe clape: rămân apăsate până le atingi din nou.')),
          h('div.col', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Nota scrisă'), big, desc, sub, blow,
            h('div.row', h('button.btn', { type: 'button', onclick: () => { latched.clear(); update(true); } }, 'Ridică toate degetele'), autoBtn),
            modeSwitch(() => update()),
            h('span.eyebrow', { style: { color: '#e0a443', marginTop: '8px' } }, 'Arată digitația pentru'), notes))),
      h('div.saxofon-two',
        h('div.card', h('h3', 'Cu tastatura'),
          h('p.small', { html: 'Ține tastele ca pe clape și suflă cu <kbd>Spațiu</kbd>. Schimbă degetele în timp ce ții spațiul și notele se leagă (legato).' }),
          h('div.scroll-x', h('table.saxofon-tbl', { html:
            '<tr><th>Mâna stângă</th><td><kbd>F</kbd> 1 · <kbd>D</kbd> 2 · <kbd>S</kbd> 3 · <kbd>V</kbd> octavă · <kbd>G</kbd> bis · <kbd>A</kbd> Sol♯ · <kbd>Q</kbd> Do♯ grav</td></tr>' +
            '<tr><th>Mâna dreaptă</th><td><kbd>J</kbd> 1 · <kbd>K</kbd> 2 · <kbd>L</kbd> 3 · <kbd>;</kbd> (Ș) Do grav · <kbd>P</kbd> Mi♭ · <kbd>U</kbd> lat. Si♭ · <kbd>I</kbd> lat. Do</td></tr>' })),
          h('p.muted.small', 'Unele tastaturi nu înregistrează 7–8 taste ținute deodată. Pentru notele grave poți fixa clapele cu clickul și sufla cu spațiul.')),
        h('div.card', h('h3', 'De ce se aude altă notă?'),
          h('p.small', { html: 'Saxofonul alto este un <strong>instrument transpozitor în Mi♭</strong>: când citești și digitezi <strong>Do</strong>, se aude <strong>Mi♭</strong>, cu o sextă mare mai jos. Aici vezi mereu nota <em>scrisă</em> (cea din partitura de saxofon). Comutatorul „ca scris” îți redă nota exact ca la pian – util când compari cu un manual, dar un saxofon adevărat sună ca în modul „real”.' }))));
    update();
  }

  /* ---------- tab: Digitații ---------- */
  function renderChart(el) {
    const grid = h('div.saxofon-fgrid');
    let filter = 'baza';
    const NAT = [0, 2, 4, 5, 7, 9, 11];
    const FIL = [['baza', 'Note de bază'], ['toate', 'Toate (cromatic)'], ['grav', 'Registrul grav'], ['oct', 'Cu clapa de octavă']];
    const fbtns = FIL.map(([id, lab]) => h('button.btn', { type: 'button', onclick: () => { filter = id; paint(); } }, lab));
    function paint() {
      fbtns.forEach((b, i) => b.setAttribute('aria-pressed', String(FIL[i][0] === filter)));
      grid.replaceChildren();
      for (let m = LO; m <= HI; m++) {
        if (filter === 'baza' && !(NAT.includes(m % 12) || m % 12 === 6 || m % 12 === 10)) continue;
        if (filter === 'grav' && m >= 74) continue;
        if (filter === 'oct' && m < 74) continue;
        const fs = fingerings(m);
        const dgs = h('div.row', { style: { flexWrap: 'nowrap', alignItems: 'flex-start', gap: '6px' } });
        fs.forEach((f) => dgs.append(h('div.col', { style: { alignItems: 'center', gap: '4px' } }, staticDiagram(f.k, fs.length > 2 ? 64 : fs.length > 1 ? 58 : 78), f.t && fs.length > 1 ? h('span.muted', { style: { fontSize: '.72rem', maxWidth: '80px' } }, f.t) : null)));
        const card = h('div.card.saxofon-fcard', h('h3', SPECIAL[m] || ro(m), ' ', h('span.muted.small', letter(m))), dgs,
          h('div.small', describe(fs[0].k)), h('div.muted', { style: { fontSize: '.78rem' } }, 'sună ' + soundName(m)),
          holdable(h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + longName(m) }, 'Ascultă'), () => m));
        if (fs.length > 2) card.style.gridColumn = 'span 2';
        grid.append(card);
      }
    }
    el.append(
      h('div.card', h('h3', 'Tabel de digitații – saxofon alto, note scrise Do grav (C4) – Do acut (C6)'),
        h('p.small.muted', 'Cercurile pline sunt clapele apăsate. Sus e mâna stângă (1 2 3), jos mâna dreaptă (1 2 3). Ovalul din stânga sus este clapa de octavă (degetul mare stâng). Digitațiile sunt aceleași pe sopran, tenor și bariton.'),
        h('div.row', fbtns), modeSwitch()),
      grid,
      h('div.note.small', { html: '<strong>De ținut minte:</strong> de la Re la Do♯, registrul de sus are exact digitațiile celui de jos, plus clapa de octavă. Do mediu (un singur deget, 2 stânga) și Do♯ mediu (nicio clapă) se cântă <em>fără</em> clapa de octavă; „pragul” este între Do♯ și Re.' }));
    paint();
  }

  /* ---------- tab: Antrenament ---------- */
  const POOL = [60, 62, 64, 65, 66, 67, 69, 70, 71, 72, 74, 76, 77, 78, 79, 81, 82, 83, 84];
  const POOL_EASY = [60, 62, 64, 65, 67, 69, 71, 72];
  const pick = (arr, not) => { let x; do { x = arr[Math.floor(Math.random() * arr.length)]; } while (arr.length > 1 && x === not); return x; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function quiz(el) {
    let mode = 'name', level = 'easy', target = null, score = 0, total = 0, streak = 0, best = S.store.get(ID + '.quizBest', 0), timer = null, locked = false;
    const body = h('div.col'), stat = h('div.num.small');
    const mbtn = [['name', 'Ce notă e digitația?'], ['show', 'Arată digitația pentru…']].map(([id, lab]) => h('button.btn', { type: 'button', onclick: () => { mode = id; next(); } }, lab));
    const lbtn = [['easy', 'Note de bază, registrul grav'], ['all', 'Tot: octavă, Fa♯, Si♭']].map(([id, lab]) => h('button.btn', { type: 'button', onclick: () => { level = id; next(); } }, lab));
    const pool = () => (level === 'easy' ? POOL_EASY : POOL);
    function paintStat() { stat.textContent = 'Scor: ' + score + ' din ' + total + ' · serie: ' + streak + ' · cea mai bună serie: ' + best; }
    function result(ok) { total++; if (ok) { score++; streak++; if (streak > best) { best = streak; S.store.set(ID + '.quizBest', best); } } else streak = 0; paintStat(); }
    function later(fn, ms) { clearTimeout(timer); timer = setTimeout(fn, ms); S.onLeave(() => clearTimeout(timer)); }
    function next() {
      clearTimeout(timer); locked = false;
      mbtn.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 0) === (mode === 'name'))));
      lbtn.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 0) === (level === 'easy'))));
      target = pick(pool(), target); body.replaceChildren();
      const msg = h('div', { style: { minHeight: '1.6em', fontWeight: '700' }, 'aria-live': 'polite' });
      if (mode === 'name') {
        const f = fingerings(target)[0];
        const others = shuffle(pool().filter((m) => m !== target)).slice(0, 3);
        const opts = h('div.saxofon-opts');
        shuffle([target, ...others]).forEach((m) => opts.append(h('button.btn', { type: 'button', onclick: (e) => {
          if (locked) return; const ok = m === target;
          if (ok) { locked = true; e.currentTarget.classList.add('on'); msg.className = 'good'; msg.textContent = 'Corect: ' + longName(target) + '.'; stopAll(); voice(target, { dur: 0.7 }); result(true); later(next, 1300); }
          else { e.currentTarget.disabled = true; msg.className = 'bad'; msg.textContent = 'Nu e ' + longName(m) + '. Mai încearcă.'; result(false); }
        } }, longName(m))));
        body.append(h('div.saxofon-play', staticDiagram(f.k, 130), h('div.col', h('h3', 'Ce notă scrisă este această digitație?'), h('div.muted.small', describe(f.k)), opts, msg)));
      } else {
        const p = new Set();
        const dg = diagram({ size: 210, live: true, onKey: (id) => { if (locked) return; p.has(id) ? p.delete(id) : p.add(id); dg.set(p); } });
        dg.set(p);
        const check = h('button.btn.primary', { type: 'button', onclick: () => {
          if (locked) return; const ok = recognise(p) === target;
          if (ok) { locked = true; msg.className = 'good'; msg.textContent = 'Corect!'; stopAll(); voice(target, { dur: 0.7 }); result(true); later(next, 1300); }
          else { msg.className = 'bad'; const got = recognise(p); msg.textContent = (got != null ? 'Asta e ' + longName(got) + '. ' : 'Digitația nu e bună. ') + 'Clapele corecte sunt marcate punctat.'; dg.set(p, fingerings(target)[0].k); result(false); }
        } }, 'Verifică');
        body.append(h('div.saxofon-play', dg.el, h('div.col', h('h3', 'Arată digitația pentru:'), h('div.saxofon-big', SPECIAL[target] || ro(target), h('small', letter(target))),
          h('p.muted.small', 'Apasă clapele pe diagramă, apoi „Verifică”.'), h('div.row', check, h('button.btn', { type: 'button', onclick: next }, 'Altă notă')), msg)));
      }
    }
    el.append(h('div.card', h('h3', 'Jocul digitațiilor'), h('div.row', mbtn), h('div.row', lbtn), stat, body));
    paintStat(); next();
  }

  function longTones(el) {
    let m = 67, goal = 8, t0 = 0, timer = null, tone = null, ref = true, best = S.store.get(ID + '.longBest', 0);
    const bar = h('i'), sec = h('div.saxofon-big.num', '0,0 s'), msg = h('div.small', 'Inspiră adânc, apoi pornește și ține nota la saxofon cât mai egal.'), bestEl = h('div.muted.small.num', '');
    const selN = h('select', { onchange: () => { m = +selN.value; } }, [67, 69, 71, 65, 64, 62, 60, 72, 74, 79].map((x) => h('option', { value: x }, longName(x))));
    const selG = h('select', { onchange: () => { goal = +selG.value; } }, [6, 8, 12, 16, 20].map((x) => h('option', { value: x, selected: x === 8 }, x + ' secunde')));
    const refBtn = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { ref = !ref; refBtn.setAttribute('aria-pressed', String(ref)); } }, 'Cu sunet de referință');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (timer ? stop(true) : start()) }, 'Pornește nota lungă');
    const fmt = (s) => s.toFixed(1).replace('.', ',') + ' s';
    const paintBest = () => { bestEl.textContent = best ? 'Recordul tău: ' + fmt(best) : 'Încă nu ai un record.'; };
    function stop(user) {
      if (!timer) return; clearInterval(timer); timer = null; if (tone) { tone.stop(); tone = null; }
      btn.textContent = 'Pornește nota lungă';
      const s = (performance.now() - t0) / 1000;
      if (user === true) {
        if (s > best) { best = Math.round(s * 10) / 10; S.store.set(ID + '.longBest', best); paintBest(); }
        msg.textContent = s >= goal ? 'Țintă atinsă: ' + fmt(s) + '. Data viitoare încearcă mai încet (piano) sau o țintă mai mare.' : 'Ai ținut ' + fmt(s) + ' din ' + goal + ' s. Inspiră mai adânc și dă aerul mai economic.';
      }
    }
    function start() {
      stopAll(); t0 = performance.now(); btn.textContent = 'Stop (am rămas fără aer)'; msg.textContent = 'Ține ' + longName(m) + ': sunet drept, fără să tremure, aceeași tărie.';
      if (ref) tone = voice(m, { gain: 0.13 });
      timer = setInterval(() => { const s = (performance.now() - t0) / 1000; sec.textContent = fmt(s); bar.style.width = Math.min(100, (s / goal) * 100) + '%'; bar.style.background = s >= goal ? 'var(--good)' : ''; if (s > 60) stop(true); }, 100);
      S.onLeave(stop);
    }
    paintBest();
    el.append(h('div.card', h('h3', 'Note lungi cu cronometru'), h('p.small.muted', 'Cel mai bun exercițiu pentru sunet: o notă, o respirație, cât mai lung și mai egal. Cântă la saxofonul tău odată cu sunetul de referință.'),
      h('div.row', h('label.field', 'Nota (scrisă)', selN), h('label.field', 'Ținta', selG)), h('div.row', btn, refBtn), sec, h('div.saxofon-bar', bar), msg, bestEl));
  }

  function earTraining(el) {
    const SETS = [['Si · La · Sol', [71, 69, 67]], ['Do grav – Sol', [60, 62, 64, 65, 67]], ['Gama Sol major', [67, 69, 71, 72, 74, 76, 78, 79]]];
    let set = SETS[0][1], target = null, score = 0, total = 0, locked = false, timer = null;
    const opts = h('div.row'), msg = h('div', { style: { minHeight: '1.6em', fontWeight: '700' }, 'aria-live': 'polite' }, 'Apasă „Ascultă”: auzi întâi Sol (reper), apoi nota-ghicitoare.'), stat = h('div.num.small', '');
    const sbtn = SETS.map(([lab, arr]) => h('button.btn', { type: 'button', onclick: () => { set = arr; fresh(); } }, lab));
    function play() { stopAll(); const t = A.now() + 0.05; voice(67, { when: t, dur: 0.6, tongue: true }); voice(target, { when: t + 0.95, dur: 1.0, tongue: true }); }
    function fresh() {
      clearTimeout(timer); locked = false; target = pick(set, target);
      sbtn.forEach((b, i) => b.setAttribute('aria-pressed', String(SETS[i][1] === set)));
      opts.replaceChildren();
      set.forEach((m) => opts.append(h('button.btn.saxofon-nb', { type: 'button', onclick: (e) => {
        if (locked) return;
        if (m === target) { locked = true; score++; total++; msg.className = 'good'; msg.textContent = 'Da, a fost ' + longName(m) + '.'; e.currentTarget.classList.add('on'); timer = setTimeout(() => { fresh(); play(); }, 1200); S.onLeave(() => clearTimeout(timer)); }
        else { total++; msg.className = 'bad'; msg.textContent = 'Nu e ' + ro(m) + '. Ascultă din nou.'; e.currentTarget.disabled = true; }
        stat.textContent = 'Scor: ' + score + ' din ' + total;
      } }, ro(m), h('small', letter(m)))));
    }
    el.append(h('div.card', h('h3', 'Antrenament de auz'), h('p.small.muted', 'Recunoaște nota după ureche. Notele sunt cele scrise pentru saxofon; reperul este mereu Sol (G4).'),
      h('div.row', sbtn), h('div.row', h('button.btn.primary', { type: 'button', onclick: play }, 'Ascultă (Sol, apoi nota)'), h('button.btn', { type: 'button', onclick: () => { stopAll(); voice(67, { dur: 0.7 }); } }, 'Doar reperul Sol')),
      opts, msg, stat));
    fresh();
  }

  function renderTrain(el) {
    quiz(el);
    const two = h('div.saxofon-two'); el.append(two);
    longTones(two); earTraining(two); breathing(two);
  }

  /* ---------- tab: Piese ---------- */
  function renderSongs(el) {
    el.append(h('div.prose', h('p', 'Patru melodii din domeniul public, în registrul învățat. Urmărește digitația notă cu notă, apoi cântă odată cu redarea, la un tempo mic.')));
    songPlayer(el, SONGS);
    el.append(h('div.note.small', { html: '<strong>Cum exersezi:</strong> întâi „Pas →” fără să sufli, doar degetele. Apoi cu sunet, la 60 BPM. Urcă tempo-ul abia când iese de trei ori la rând fără greșeală. Respiră la sfârșitul frazelor (după notele lungi), nu în mijlocul lor.' }));
  }

  /* ---------- lecții ---------- */
  const FAMILY = [['Sopranino', 'Mi♭', 3], ['Sopran', 'Si♭', -2], ['Alto', 'Mi♭', -9], ['Tenor', 'Si♭', -14], ['Bariton', 'Mi♭', -21], ['Bas', 'Si♭', -26]];
  const lessons = [
    { id: 'familia', title: 'Familia saxofoanelor și părțile instrumentului', level: 1, minutes: 6,
      html: `<p>Saxofonul a fost inventat de belgianul <strong>Adolphe Sax</strong> și brevetat la Paris în 1846. Deși corpul este din alamă, saxofonul face parte din familia <strong>suflătorilor de lemn</strong>: sunetul este produs de o <em>ancie simplă</em> din trestie, ca la clarinet, nu de buze, ca la trompetă.</p>
<p>Familia are mai multe mărimi. Cele mai cântate sunt <strong>sopranul</strong> (Si♭), <strong>altoul</strong> (Mi♭), <strong>tenorul</strong> (Si♭) și <strong>baritonul</strong> (Mi♭). Toate au <em>aceleași digitații</em>: ce înveți pe alto poți cânta pe oricare. În acest curs folosim <strong>saxofonul alto</strong>, cel mai potrivit pentru început: e ușor, clapele sunt aproape și cere mai puțin aer decât tenorul.</p>
<h3>Părțile saxofonului alto</h3>
<ul>
<li><strong>Muștiucul</strong> (cu <strong>ancia</strong> prinsă de <strong>ligatură</strong>) și capacul lui de protecție.</li>
<li><strong>Gâtul</strong> (bocalul, „S”-ul): tubul curbat cu plută la capăt; pe el stă clapa mică de octavă.</li>
<li><strong>Corpul</strong>: tubul conic cu clapele pentru mâna stângă (sus) și mâna dreaptă (jos).</li>
<li><strong>Cotul</strong> și <strong>pavilionul</strong> (pâlnia) prin care iese sunetul notelor grave.</li>
<li><strong>Suportul pentru degetul mare stâng</strong> (lângă clapa de octavă), <strong>cârligul pentru degetul mare drept</strong> și <strong>inelul</strong> pentru cureaua de gât.</li>
</ul>
<p class="note">Mai jos auzi aceeași notă scrisă, Do mediu (C5), „cântată” de fiecare membru al familiei. Digitația e aceeași, dar sunetul real diferă: cu cât instrumentul e mai mare, cu atât sună mai jos.</p>`,
      demo(el) {
        const info = h('div.small.muted', 'Ține apăsat pe un instrument.');
        const row = h('div.row');
        FAMILY.forEach(([n, key, tr]) => row.append(holdable(h('button.btn.saxofon-nb', { type: 'button' }, n, h('small', 'în ' + key)), () => 72, () => { info.textContent = n + ' (în ' + key + '): Do scris sună ' + RO_S[(72 + tr) % 12] + ' ' + LT_S[(72 + tr) % 12] + (Math.floor((72 + tr) / 12) - 1) + '.'; }, () => ({ transp: tr }))));
        el.append(h('div.stage', h('h3', 'Același Do scris, șase saxofoane'), row, info));
      } },
    { id: 'montare', title: 'Montarea: ancie, ligatură, muștiuc, cureaua de gât', level: 1, minutes: 7,
      html: `<p>Un saxofon montat greșit nu scoate sunet oricât de bine ai sufla. Fă pașii mereu în aceeași ordine și ține instrumentul de corp sau de pavilion, niciodată de clape sau de tijele lungi.</p>
<p>Pentru început alege ancii de tăria <strong>2</strong> (sau 1½–2½, după marcă). O ancie prea tare sună „cu aer” și obosește; una prea moale sună subțire și se închide.</p>
<p><strong>Ancia</strong> se așază cu partea plată pe „masa” muștiucului, perfect centrată. Vârful ei trebuie să fie la același nivel cu vârful muștiucului: când privești din față, se vede cel mult un fir de păr negru deasupra anciei. <strong>Ligatura</strong> se strânge ferm, dar nu cu forță, pe partea groasă (cu scoarță) a anciei, nu pe partea subțiată.</p>
<p>Bifează pașii pe măsură ce îi faci:</p>`,
      demo(el) {
        const steps = ['Pune-ți cureaua la gât înainte de orice altceva.', 'Umezește ancia în gură (partea subțire) 1–2 minute.', 'Unge pluta gâtului cu puțină vaselină pentru plută, dacă muștiucul intră greu.', 'Împinge muștiucul pe plută răsucindu-l ușor, cam până la jumătatea plutei.', 'Pune ligatura pe muștiuc, apoi strecoară ancia pe sub ea (așa nu ciobești vârful).', 'Aliniază ancia: centrată, vârful la nivel cu vârful muștiucului. Strânge șuruburile ligaturii.', 'Scoate dopul din corp, slăbește șurubul și introdu gâtul răsucindu-l ușor; ai grijă la tija clapei de octavă. Strânge șurubul.', 'Agață cârligul curelei de inelul de pe spatele corpului.', 'Reglează cureaua: stând drept, muștiucul trebuie să ajungă singur la gură, fără să apleci capul.', 'Rotește muștiucul astfel încât ancia să fie orizontală, cu fața în jos.'];
        const done = h('div.small.num.muted', '');
        const box = h('div.saxofon-check');
        const upd = () => { const n = box.querySelectorAll('input:checked').length; done.textContent = n + ' din ' + steps.length + ' pași' + (n === steps.length ? ' – saxofonul e gata de cântat.' : ''); };
        steps.forEach((s, i) => box.append(h('label', h('input', { type: 'checkbox', onchange: upd }), h('span', (i + 1) + '. ' + s))));
        el.append(box, done); upd();
      } },
    { id: 'ambusura', title: 'Ambușura și suflul', level: 1, minutes: 7,
      html: `<p><strong>Ambușura</strong> este felul în care gura ține muștiucul. O ambușură bună e relaxată și mereu aceeași:</p>
<ol>
<li>Buza de jos se răsfrânge <em>foarte puțin</em> peste dinții de jos, ca o pernuță pentru ancie.</li>
<li>Dinții de sus se sprijină direct pe muștiuc, la aproximativ 1 cm de vârf.</li>
<li>Colțurile gurii se strâng spre centru, ca atunci când spui „u” sau „o”; buzele închid ca un elastic de jur împrejur, fără să scape aer.</li>
<li>Bărbia rămâne întinsă în jos, obrajii <strong>nu</strong> se umflă.</li>
<li>Nu mușca: falca doar susține. Presiunea prea mare sugrumă ancia și sunetul iese subțire și prea sus.</li>
</ol>
<p><strong>Suflul</strong> vine din abdomen. Inspiră pe la colțurile gurii, repede și adânc, simțind cum se umflă burta și coastele de jos (umerii nu urcă). Expiră cu aer cald și constant, ca atunci când aburești un geam, dar concentrat. Sunetul saxofonului este, de fapt, aerul tău: mult aer egal înseamnă sunet plin.</p>
<p>Fă exercițiul de mai jos fără instrument, de câteva ori pe zi.</p>`,
      demo(el) { breathing(el); } },
    { id: 'primul-sunet', title: 'Primul sunet: doar muștiucul și gâtul', level: 1, minutes: 6,
      html: `<p>Înainte să ții tot instrumentul, exersează numai cu <strong>muștiucul montat pe gât</strong>. Așa te poți concentra doar pe ambușură și pe aer.</p>
<ol>
<li>Ține gâtul cu o mână, cu ancia în jos. Formează ambușura din lecția trecută.</li>
<li>Inspiră adânc și suflă un aer rapid și egal. Țintește un sunet <strong>lung, drept, fără tremur</strong>, de 4–6 secunde.</li>
<li>Dacă iese doar aer: ia puțin mai mult muștiuc în gură sau strânge ușor colțurile. Dacă scârțâie (chițăie): ai prea mult muștiuc în gură sau muști prea tare.</li>
</ol>
<p>Ai și un reper de înălțime. La saxofonul alto, <strong>muștiucul cu gâtul</strong> trebuie să sune aproximativ un <strong>La♭ real</strong>, iar <strong>muștiucul singur</strong> un <strong>La real</strong> cu o octavă mai sus. Dacă sunetul tău e mult mai sus, strângi prea tare; dacă e mai jos și instabil, ambușura e prea moale.</p>`,
      demo(el) {
        const mk = (lab, sub, midi) => holdable(h('button.btn.saxofon-nb', { type: 'button' }, lab, h('small', sub)), () => midi, null, () => ({ transp: 0 }));
        el.append(h('div.stage', h('h3', 'Sunetele-țintă (ține apăsat)'), h('div.row', mk('Muștiuc + gât', 'La♭ real (A♭4)', 68), mk('Doar muștiucul', 'La real (A5)', 81)),
          h('p.muted.small', 'Sunt înălțimi reale (ca la pian). Suflă și compară: încearcă să ții sunetul tău la fel de drept ca reperul.')));
      } },
    { id: 'maini', title: 'Poziția corpului și a mâinilor', level: 1, minutes: 6,
      html: `<p>Stai drept, în picioare sau pe marginea scaunului, cu umerii relaxați. Saxofonul alto atârnă în curea, puțin spre dreapta corpului (sau între genunchi, dacă ești mic de statură). <strong>Greutatea o ține cureaua</strong>, nu mâinile: degetele mari doar echilibrează.</p>
<ul>
<li><strong>Mâna stângă sus.</strong> Degetul mare stă pe butonul rotund de sub clapa de octavă și o apasă doar <em>rostogolindu-se</em> puțin. Arătătorul (1), mijlociul (2) și inelarul (3) stau pe cele trei clape mari cu sidef. Atenție: între clapa 1 și clapa 2 e o clapă mică, <strong>bis</strong> – sari peste ea.</li>
<li><strong>Mâna dreaptă jos.</strong> Degetul mare stă sub cârlig. Arătătorul, mijlociul și inelarul (1, 2, 3) stau pe cele trei clape cu sidef de jos.</li>
<li><strong>Degetele mici</strong> plutesc deasupra clapelor lor: stângul peste clapa Sol♯, dreptul peste clapele Mi♭ și Do grav.</li>
<li>Degetele sunt rotunjite, ca și cum ai ține o minge, și rămân <strong>aproape de clape</strong> chiar și când sunt ridicate.</li>
</ul>
<p>Diagrama de mai jos este „harta” folosită în tot cursul: privești saxofonul din față, de sus în jos. Cerc plin înseamnă clapă apăsată.</p>`,
      demo(el) {
        const d = diagram({ size: 190 }); d.set([]);
        const info = h('div', { style: { minHeight: '3em' } }, 'Atinge un nume din listă ca să vezi clapa pe diagramă.');
        const list = h('div.row');
        KEYS.forEach((k) => list.append(h('button.btn.small', { type: 'button', onclick: () => { d.set([k.id]); info.textContent = k.name.charAt(0).toUpperCase() + k.name.slice(1) + '.'; } }, k.id === 'oct' ? 'Octavă' : k.id === 'bis' ? 'Bis' : (k.id[0] === 'L' && k.id.length === 2 ? 'St. ' + k.lab : k.id[0] === 'R' ? 'Dr. ' + k.lab : k.id === 'lowC' ? 'Do grav' : k.id === 'lowCs' ? 'Do♯ grav' : k.id === 'sC' ? 'Lat. Do' : k.id === 'sBb' ? 'Lat. Si♭' : k.lab))));
        el.append(h('div.stage', h('div.saxofon-play', d.el, h('div.col', h('h3', 'Harta clapelor'), info, list))));
      } },
    { id: 'si-la-sol', title: 'Primele note: Si, La, Sol', level: 1, minutes: 8,
      html: `<p>Primele trei note folosesc doar mâna stângă. Mâna dreaptă stă la locul ei, cu degetul mare sub cârlig, dar nu apasă nimic.</p>
<table><tr><th>Nota scrisă</th><th>Digitație</th></tr>
<tr><td><strong>Si</strong> (B4)</td><td>degetul 1 stâng</td></tr>
<tr><td><strong>La</strong> (A4)</td><td>degetele 1 și 2 stânga</td></tr>
<tr><td><strong>Sol</strong> (G4)</td><td>degetele 1, 2 și 3 stânga</td></tr></table>
<p>De fiecare dată când adaugi un deget, tubul „se lungește” și nota coboară. Apasă clapele ferm, cu pernuța degetului, și ține nota 4 timpi, apoi respiră.</p>
<p><strong>Exercițiu:</strong> Si – La – Sol – La – Si, fiecare câte 4 timpi. Apoi „Hot Cross Buns”: Si La Sol –, Si La Sol –, Sol Sol Sol Sol, La La La La, Si La Sol.</p>
<p class="note">Notele de aici sunt cele <em>scrise</em>. Saxofonul alto sună mai jos decât scrie: Sol scris se aude ca Si♭. Explicăm de ce în lecția despre transpoziție.</p>`,
      demo(el) { noteExplorer(el, [71, 69, 67]); } },
    { id: 'limba', title: 'Atacul cu limba', level: 1, minutes: 6,
      html: `<p>Notele nu se pornesc cu „hu” din piept, ci cu <strong>limba</strong>. Aerul rămâne pornit tot timpul, iar limba doar îl întrerupe pentru o clipă, ca un robinet.</p>
<ol>
<li>Atinge ușor ancia cu limba, aproape de vârful anciei (cu zona din spatele vârfului limbii).</li>
<li>Creează presiune de aer în spatele limbii, apoi retrage limba: spui în gând <strong>„tu”</strong> sau <strong>„du”</strong>.</li>
<li>Pentru nota următoare, limba atinge din nou ancia o clipă, fără să oprești suflul: „tu–tu–tu–tu” pe o singură respirație.</li>
</ol>
<p>Două feluri de a lega notele:</p>
<ul>
<li><strong>Legato</strong> (cu arc de legato în partitură): limba atacă doar prima notă, apoi se mișcă numai degetele.</li>
<li><strong>Articulat</strong> (detașat): fiecare notă începe cu „tu”.</li>
</ul>
<p>Greșeli frecvente: oprești aerul între note (sunetul „pufăie”), lovești ancia prea tare (se aude un „țac”), sau miști falca odată cu limba. Ascultă diferența:</p>`,
      demo(el) {
        const seq = [67, 69, 71, 69, 67, 69, 71, 69];
        let timers = [];
        const clear = () => { timers.forEach(clearTimeout); timers = []; stopAll(); };
        const info = h('div.small.muted', 'Sol – La – Si – La, de două ori.');
        const leg = h('button.btn', { type: 'button', onclick: () => {
          clear(); S.onLeave(clear); info.textContent = 'Legato: un singur „tu” la început, apoi doar degetele.';
          const t = voice(seq[0]); seq.forEach((m, i) => { if (i) timers.push(setTimeout(() => retune(t, m), i * 450)); });
          timers.push(setTimeout(() => t.stop(), seq.length * 450));
        } }, 'Legato');
        const ton = h('button.btn', { type: 'button', onclick: () => {
          clear(); info.textContent = 'Articulat: „tu” pe fiecare notă, aerul nu se oprește.';
          const t0 = A.now() + 0.05; seq.forEach((m, i) => voice(m, { when: t0 + i * 0.45, dur: 0.36, tongue: true }));
        } }, 'Articulat („tu–tu–tu”)');
        el.append(h('div.stage', h('h3', 'Legato sau articulat?'), h('div.row', leg, ton), info));
      } },
    { id: 'fa-mi-re-do', title: 'Fa, Mi, Re și Do grav', level: 1, minutes: 9,
      html: `<p>Acum intră în joc mâna dreaptă. Mâna stângă ține <strong>toate cele trei degete</strong> apăsate (digitația lui Sol), iar dreapta adaugă pe rând:</p>
<table><tr><th>Nota scrisă</th><th>Stânga</th><th>Dreapta</th></tr>
<tr><td><strong>Fa</strong> (F4)</td><td>1 2 3</td><td>1</td></tr>
<tr><td><strong>Mi</strong> (E4)</td><td>1 2 3</td><td>1 2</td></tr>
<tr><td><strong>Re</strong> (D4)</td><td>1 2 3</td><td>1 2 3</td></tr>
<tr><td><strong>Do grav</strong> (C4)</td><td>1 2 3</td><td>1 2 3 + clapa Do grav cu degetul mic</td></tr></table>
<p>Notele grave cer <strong>aer mai mult, mai cald și mai lent</strong>, gâtul deschis (ca la căscat) și ambușură relaxată. Dacă Re sau Do „sar” la octava de sus ori bolborosesc, de obicei un deget nu acoperă bine clapa sau strângi prea tare din buze.</p>
<p>Și o notă nouă în partea opusă: <strong>Do mediu</strong> (C5) se cântă doar cu <strong>degetul 2 stâng</strong>. Trecerea Si → Do e o „foarfecă”: se ridică degetul 1 și coboară 2 în aceeași clipă.</p>
<p><strong>Exercițiu:</strong> Sol – Fa – Mi – Re – Do, coborând legato, apoi înapoi. Apoi Do grav – Re – Mi – Fa – Sol – La – Si – Do mediu: prima ta gamă.</p>`,
      demo(el) { noteExplorer(el, [60, 62, 64, 65, 67, 69, 71, 72], 65); } },
    { id: 'octava', title: 'Clapa de octavă', level: 2, minutes: 8,
      html: `<p><strong>Clapa de octavă</strong> se apasă cu degetul mare stâng, care se rostogolește puțin în sus de pe butonul lui (nu se ridică și nu sare). Cu ea apăsată, aceleași digitații sună cu <strong>o octavă mai sus</strong>:</p>
<table><tr><th>Fără clapa de octavă</th><th>Cu clapa de octavă</th></tr>
<tr><td>Re grav (D4)</td><td>Re (D5)</td></tr><tr><td>Mi (E4)</td><td>Mi (E5)</td></tr><tr><td>Fa (F4)</td><td>Fa (F5)</td></tr>
<tr><td>Sol (G4)</td><td>Sol (G5)</td></tr><tr><td>La (A4)</td><td>La (A5)</td></tr><tr><td>Si (B4)</td><td>Si (B5)</td></tr><tr><td>Do mediu (C5)</td><td>Do acut (C6)</td></tr></table>
<p><strong>Pragul.</strong> Do mediu (C5) se cântă cu un singur deget, iar nota imediat următoare, Re (D5), cu <em>toate</em> cele șase degete plus clapa de octavă. Este cea mai grea trecere pentru începători: toate degetele trebuie să cadă exact deodată. Exersează rar Do – Re – Do – Re, legato.</p>
<p>În registrul de sus <strong>nu strânge buzele</strong> și nu mușca. Ține ambușura la fel și dă aerul puțin mai rapid; gândește vocala „i” în loc de „o”.</p>`,
      demo(el) { noteExplorer(el, [62, 74, 64, 76, 65, 77, 67, 79, 69, 81, 71, 83, 72, 84], 74); } },
    { id: 'fa-diez-si-bemol', title: 'Fa♯ și Si♭', level: 2, minutes: 8,
      html: `<p>Două alterații de care ai nevoie imediat: Fa♯ pentru gama Sol major și Si♭ pentru Fa major.</p>
<h3>Fa♯ (F♯)</h3>
<p>Mâna stângă 1 2 3, iar la dreapta <strong>doar degetul 2</strong> (mijlociul). Arătătorul drept rămâne ridicat. Față de Fa, schimbi degetul 1 cu 2. Cu clapa de octavă obții Fa♯ de sus.</p>
<h3>Si♭ (B♭)</h3>
<p>Există mai multe digitații, toate corecte; alegi după pasaj:</p>
<ul>
<li><strong>Bis:</strong> arătătorul stâng apasă <em>deodată</em> clapa 1 și clapa mică bis de sub ea. Este varianta cea mai folosită în tonalitățile cu bemoli. Nu „aluneca” de pe Si natural pe bis; folosește-o când pasajul nu are Si natural lângă.</li>
<li><strong>„1 și 1”:</strong> degetul 1 stâng + degetul 1 drept. Ușor de găsit, util între Fa și Si♭.</li>
<li><strong>Laterală:</strong> digitația lui La (1 2 stânga) + clapa laterală Si♭, apăsată cu marginea arătătorului drept. Ideală pentru treceri cromatice La – Si♭ – Si.</li>
</ul>
<p class="note">Si♭ și La♯ sunt aceeași clapă și același sunet (note enarmonice); la fel Fa♯ și Sol♭.</p>`,
      demo(el) { noteExplorer(el, [65, 66, 67, 69, 70, 71, 78, 82], 66); } },
    { id: 'game', title: 'Gamele Sol major și Do major', level: 2, minutes: 9,
      html: `<p>Gamele sunt „alfabetul” degetelor. Cântă-le zilnic, rar, legato și apoi articulat, urcând și coborând pe o singură respirație.</p>
<p><strong>Sol major (scris)</strong> are un diez, Fa♯: Sol – La – Si – Do – Re – Mi – Fa♯ – Sol. Treci pragul între Do și Re (intră clapa de octavă și toate degetele). Pe saxofonul alto această gamă <em>sună</em> Si♭ major.</p>
<p><strong>Do major (scris)</strong> nu are alterații: Do grav – Re – Mi – Fa – Sol – La – Si – Do mediu. Stă toată în registrul grav, fără clapa de octavă. Pe alto <em>sună</em> Mi♭ major.</p>
<p>Sfaturi: degetele rămân aproape de clape; nu grăbi coborârea; ascultă ca fiecare notă să fie la fel de tare ca precedenta. Pornește cu metronomul la 60 și cântă câte o notă pe timp.</p>`,
      demo(el) { songPlayer(el, SCALES); el.append(S.ui.metronome({ bpm: 60, beats: 4 })); } },
    { id: 'transpozitie', title: 'Transpoziția, explicată simplu', level: 2, minutes: 7,
      html: `<p>Saxofonul alto este „în Mi♭”. Asta înseamnă un singur lucru: <strong>când citești și digitezi Do, se aude Mi♭</strong> – cu o sextă mare (9 semitonuri) mai jos.</p>
<p>De ce? Pentru ca toate saxofoanele să aibă aceleași digitații. Un saxofonist citește „Sol” și pune trei degete pe orice saxofon; instrumentul „traduce” singur. Prețul: nota ta scrisă nu are același nume cu nota pianului.</p>
<h3>Regula practică</h3>
<ul>
<li><strong>Din scris în real:</strong> cobori o sextă mare. Do → Mi♭, Sol → Si♭, La → Do, Fa♯ → La.</li>
<li><strong>Din real în scris</strong> (ca să cânți cu un pian sau o chitară): urci o sextă mare, adică partitura ta are <strong>trei diezi în plus</strong> (sau trei bemoli în minus). Pianul cântă în Do major → tu cânți în La major. Pianul în Mi♭ major → tu în Do major. Pianul în Si♭ major → tu în Sol major.</li>
<li><strong>Acordajul:</strong> când orchestra dă La (440 Hz), tu cânți <strong>Fa♯</strong> scris.</li>
</ul>
<p>Dacă folosești partituri scrise „pentru saxofon alto” sau „în Mi♭”, transpoziția e deja făcută: citești și cânți pur și simplu.</p>`,
      demo(el) {
        const rows = [60, 62, 64, 65, 67, 69, 71, 72].map((m) => '<tr><td>' + longName(m) + '</td><td>' + soundName(m) + '</td></tr>').join('');
        const mk = (lab, sub, tr) => holdable(h('button.btn.saxofon-nb', { type: 'button' }, lab, h('small', sub)), () => 72, null, () => ({ transp: tr }));
        el.append(h('div.stage', h('h3', 'Același Do scris (C5)'), h('div.row', mk('La saxofonul alto', 'sună Mi♭ (E♭4)', -9), mk('La pian', 'sună Do (C5)', 0)), h('p.muted.small', 'Ține apăsat pe fiecare și ascultă distanța: o sextă mare.')),
          h('div.card', h('h3', 'Gama Do major scrisă și cum sună'), h('div.scroll-x', h('table.saxofon-tbl', { html: '<tr><th>Scris (citești)</th><th>Real (se aude)</th></tr>' + rows }))));
      } },
    { id: 'ingrijire', title: 'Îngrijirea anciei și a instrumentului', level: 1, minutes: 5,
      html: `<p>Ancia este o bucată subțire de trestie: se uzează, se deformează și se ciobește ușor. De ea depinde aproape tot sunetul.</p>
<h3>Ancia</h3>
<ul>
<li>După cântat, <strong>scoate ancia</strong> de pe muștiuc, șterge-o ușor de la partea groasă spre vârf și pune-o într-un <strong>suport de ancii</strong> care o ține plată. Nu o lăsa pe muștiuc: se ondulează și mucegăiește.</li>
<li>Ține în rotație <strong>3–4 ancii</strong> și schimbă-le de la o zi la alta; țin mai mult și ai mereu una bună.</li>
<li>O ancie nouă se „rodează”: câteva minute pe zi în primele zile.</li>
<li>Schimb-o când e ciobită, crăpată, cu vârful ondulat ori când sunetul devine surd sau țiuie. La cântat zilnic, o ancie ține 2–4 săptămâni.</li>
<li>Nu atinge vârful anciei cu degetele și nu o sprijini de dinți când o umezești.</li>
</ul>
<h3>Instrumentul</h3>
<ul>
<li>După fiecare repetiție trage <strong>ștergătorul</strong> (cârpa cu șnur și greutate) prin corp, dinspre pavilion, și unul mic prin gât. Umezeala strică tampoanele clapelor.</li>
<li>Spală muștiucul săptămânal cu apă <strong>călduță</strong> (nu fierbinte) și puțin săpun; pune capacul când nu cânți.</li>
<li>Unge pluta gâtului când muștiucul intră greu. Nu mânca și nu bea dulce chiar înainte de cântat: zahărul lipește tampoanele.</li>
<li>Pune saxofonul în cutie sau pe stativ, niciodată pe scaun ori sprijinit de perete. Dacă o clapă nu mai închide, mergi la un reparator; nu îndoi nimic singur.</li>
</ul>` },
    { id: 'oda', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 12,
      html: `<p>Tema „Odă bucuriei” din Simfonia a IX-a de <strong>Ludwig van Beethoven</strong> (1824) merge aproape numai din notă în notă, deci e perfectă ca primă piesă. O cântăm în <strong>Sol major scris</strong>, cu notele Sol, La, Si, Do mediu, Re (cu clapa de octavă) și un Re grav.</p>
<ul>
<li><strong>Măsura</strong> este de 4/4; aproape toate notele sunt pătrimi (un timp). La sfârșit de frază apare o pătrime cu punct, o optime și o doime.</li>
<li><strong>Pragul Do → Re</strong> apare în fiecare frază: pregătește degetele din timp și pune-le pe toate deodată, cu degetul mare pe clapa de octavă.</li>
<li>În fraza a treia sunt două <strong>optimi legate</strong> (Si – Do) și un salt la <strong>Re grav</strong>: fără clapa de octavă, cu aer cald și gâtul deschis.</li>
<li><strong>Respiră</strong> la sfârșitul fiecărei fraze, după doime (la fiecare 4 măsuri).</li>
</ul>
<p>Învață întâi fraza 1, apoi fraza 2 (diferă doar finalul), apoi fraza 3. Fraza 4 este identică cu a doua. Mergi pas cu pas, apoi redă la 60–70 BPM și cântă odată cu redarea.</p>`,
      demo(el) { songPlayer(el, [SONGS[2]]); } },
  ];

  S.register({
    id: ID, name: 'Saxofon', family: 'Suflători',
    tagline: 'Saxofon alto în Mi♭: de la primul sunet pe muștiuc la „Odă bucuriei”, cu digitații interactive.',
    intro: 'Saxofonul alto, pas cu pas: montare, ambușură, digitații, clapa de octavă și primele piese. Notele afișate sunt cele scrise; sunetul este cel real, în Mi♭.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'digitatii', label: 'Digitații', render: renderChart },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
