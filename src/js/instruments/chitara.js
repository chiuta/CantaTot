/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul CHITARĂ (clasică / acustică, acordaj standard Mi La Re Sol Si Mi). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'chitara';

  /* ================= date muzicale ================= */
  // index 0 = coarda 6 (cea mai groasă), index 5 = coarda 1 (cea mai subțire)
  const TUNING = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
  const STR_RO = ['Mi', 'La', 'Re', 'Sol', 'Si', 'Mi'];
  const STR_EN = ['E', 'A', 'D', 'G', 'B', 'E'];
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const TYPES = { maj: [0, 4, 7], min: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10] };
  const TYPE_LABEL = { maj: 'Majore', min: 'Minore', 7: 'De septimă (7)', m7: 'Minore cu septimă (m7)' };

  const CH = {};
  // frets / fingers: șiruri de 6 caractere, de la coarda 6 la coarda 1; „x” = coardă înăbușită
  function chord(key, ro, long, type, root, frets, fingers, barre) {
    CH[key] = {
      key, ro, long, type, root,
      frets: frets.split('').map((c) => (c === 'x' ? -1 : parseInt(c, 10))),
      fingers: fingers.split('').map((c) => (c === 'x' ? 0 : parseInt(c, 10))),
      barre: barre || null, // {fret, from, to} – indici de coardă (0 = coarda 6)
    };
  }
  // majore
  chord('C', 'Do', 'Do major', 'maj', 0, 'x32010', 'x32010');
  chord('D', 'Re', 'Re major', 'maj', 2, 'xx0232', 'xx0132');
  chord('E', 'Mi', 'Mi major', 'maj', 4, '022100', '023100');
  chord('F', 'Fa', 'Fa major (barré)', 'maj', 5, '133211', '134211', { fret: 1, from: 0, to: 5 });
  chord('G', 'Sol', 'Sol major', 'maj', 7, '320003', '210003');
  chord('A', 'La', 'La major', 'maj', 9, 'x02220', 'x01230');
  chord('Bb', 'Si♭', 'Si bemol major (barré)', 'maj', 10, 'x13331', 'x12341', { fret: 1, from: 1, to: 5 });
  chord('B', 'Si', 'Si major (barré)', 'maj', 11, 'x24442', 'x12341', { fret: 2, from: 1, to: 5 });
  // minore
  chord('Cm', 'Dom', 'Do minor (barré)', 'min', 0, 'x35543', 'x13421', { fret: 3, from: 1, to: 5 });
  chord('Dm', 'Rem', 'Re minor', 'min', 2, 'xx0231', 'xx0231');
  chord('Em', 'Mim', 'Mi minor', 'min', 4, '022000', '023000');
  chord('Fm', 'Fam', 'Fa minor (barré)', 'min', 5, '133111', '134111', { fret: 1, from: 0, to: 5 });
  chord('F#m', 'Fa♯m', 'Fa diez minor (barré)', 'min', 6, '244222', '134111', { fret: 2, from: 0, to: 5 });
  chord('Gm', 'Solm', 'Sol minor (barré)', 'min', 7, '355333', '134111', { fret: 3, from: 0, to: 5 });
  chord('Am', 'Lam', 'La minor', 'min', 9, 'x02210', 'x02310');
  chord('Bm', 'Sim', 'Si minor (barré)', 'min', 11, 'x24432', 'x13421', { fret: 2, from: 1, to: 5 });
  // de septimă
  chord('C7', 'Do7', 'Do 7', '7', 0, 'x32310', 'x32410');
  chord('D7', 'Re7', 'Re 7', '7', 2, 'xx0212', 'xx0213');
  chord('E7', 'Mi7', 'Mi 7', '7', 4, '020100', '020100');
  chord('F7', 'Fa7', 'Fa 7 (barré)', '7', 5, '131211', '131211', { fret: 1, from: 0, to: 5 });
  chord('G7', 'Sol7', 'Sol 7', '7', 7, '320001', '320001');
  chord('A7', 'La7', 'La 7', '7', 9, 'x02020', 'x02030');
  chord('B7', 'Si7', 'Si 7', '7', 11, 'x21202', 'x21304');
  // minore cu septimă
  chord('Dm7', 'Rem7', 'Re minor 7', 'm7', 2, 'xx0211', 'xx0211', { fret: 1, from: 4, to: 5 });
  chord('Em7', 'Mim7', 'Mi minor 7', 'm7', 4, '020000', '020000');
  chord('Am7', 'Lam7', 'La minor 7', 'm7', 9, 'x02010', 'x02010');

  const BASIC = ['Em', 'Am', 'C', 'G', 'D', 'E', 'A', 'Dm', 'F', 'G7', 'D7', 'E7', 'A7', 'B7'];

  const SCALES = {
    maj: { label: 'Majoră', iv: [0, 2, 4, 5, 7, 9, 11] },
    min: { label: 'Minoră naturală', iv: [0, 2, 3, 5, 7, 8, 10] },
    pmaj: { label: 'Pentatonică majoră', iv: [0, 2, 4, 7, 9] },
    pmin: { label: 'Pentatonică minoră', iv: [0, 3, 5, 7, 10] },
  };

  /* Tabulaturi. Notă = „coardă.tastă” + opțional „*durată” (în bătăi; implicit 1). „|” = bară de măsură (decorativ).
     chords: o intrare pe măsură; două acorduri într-o măsură o împart în jumătăți. */
  const ODE_A = '1.0 1.0 1.1 1.3 | 1.3 1.1 1.0 2.3 | 2.1 2.1 2.3 1.0 | 1.0*1.5 2.3*.5 2.3*2 | ';
  const ODE_B = '1.0 1.0 1.1 1.3 | 1.3 1.1 1.0 2.3 | 2.1 2.1 2.3 1.0 | 2.3*1.5 2.1*.5 2.1*2 | ';
  const ODE_C = '2.3 2.3 1.0 2.1 | 2.3 1.0*.5 1.1*.5 1.0 2.1 | 2.3 1.0*.5 1.1*.5 1.0 2.3 | 2.1 2.3 3.0*2 | ';
  const TW_A = '5.3 5.3 3.0 3.0 | 3.2 3.2 3.0*2 | 4.3 4.3 4.2 4.2 | 4.0 4.0 5.3*2 | ';
  const TW_B = '3.0 3.0 4.3 4.3 | 4.2 4.2 4.0*2 | ';
  const MELC = '1.3 1.0 | 1.3*.5 1.3*.5 1.0 | 1.3*.5 1.3*.5 1.0*.5 1.0*.5 | 1.3*.5 1.3*.5 1.0 | ';
  const SONGS = [
    {
      id: 'oda', title: 'Odă bucuriei', by: 'Ludwig van Beethoven, Simfonia a 9-a (1824)', bpm: 96, bpb: 4,
      info: 'Tonalitatea Do major, în poziția I: fiecare deget apasă tasta cu numărul lui (arătătorul tasta 1, inelarul tasta 3).',
      notes: ODE_A + ODE_B + ODE_C + ODE_B,
      chords: 'C | G | C | C G | C | G | C | G C | G | G C | G | D7 G | C | G | C | G C',
    },
    {
      id: 'frere', title: 'Frère Jacques', by: 'cântec tradițional francez (canon)', bpm: 104, bpb: 4,
      info: 'Se cântă pe corzile 6–3. Toată melodia merge pe un singur acord: Do major.',
      notes: '5.3 4.0 4.2 5.3 | 5.3 4.0 4.2 5.3 | 4.2 4.3 3.0*2 | 4.2 4.3 3.0*2 | 3.0*.5 3.2*.5 3.0*.5 4.3*.5 4.2 5.3 | 3.0*.5 3.2*.5 3.0*.5 4.3*.5 4.2 5.3 | 5.3 6.3 5.3*2 | 5.3 6.3 5.3*2',
      chords: 'C | C | C | C | C | C | C | C',
    },
    {
      id: 'stea', title: 'Ah! vous dirai-je, maman', by: 'melodie franceză din sec. XVIII („Twinkle, Twinkle”, cântecul alfabetului)', bpm: 100, bpb: 4,
      info: 'Trei acorduri de acompaniament: Do, Fa și Sol. Dacă Fa cu barré e încă greu, cântă Fa „mic” (doar corzile 4–1).',
      notes: TW_A + TW_B + TW_B + TW_A,
      chords: 'C | F C | F C | G C | C F | C G | C F | C G | C | F C | F C | G C',
    },
    {
      id: 'melc', title: 'Melc, melc, codobelc', by: 'cântec de copii din folclorul românesc', bpm: 92, bpb: 2,
      info: 'Varianta de bază, pe două note: Sol (tasta 3) și Mi (coarda liberă), ambele pe coarda 1. Versuri: „Melc, melc, codobelc, / Scoate coarne bourești, / Și te du la baltă / Și bea apă caldă, / Și te du la Dunăre / Și bea apă tulbure.”',
      notes: MELC + '1.3*.5 1.3*.5 1.0*.5 1.0*.5 | 1.3 1.0 | 1.3*.5 1.3*.5 1.0*.5 1.0*.5 | 1.3 1.0 | 1.3*.5 1.3*.5 1.0*.5 1.0*.5 | 1.3*.5 1.3*.5 1.0 | 1.3*.5 1.3*.5 1.0*.5 1.0*.5 | 1.3*.5 1.3*.5 1.0',
    },
  ];
  const MINI = {
    ex1: { id: 'ex1', title: 'Exercițiu: Mi – Fa – Sol pe coarda 1', bpm: 72, bpb: 4, notes: '1.0 1.0 1.1 1.1 | 1.3 1.3 1.1*2 | 1.0 1.1 1.3 1.1 | 1.0*4' },
    oda1: { id: 'oda1', title: '„Odă bucuriei” pe o singură coardă (coarda 1)', bpm: 80, bpb: 4, notes: '1.4 1.4 1.5 1.7 | 1.7 1.5 1.4 1.2 | 1.0 1.0 1.2 1.4 | 1.4*1.5 1.2*.5 1.2*2' },
    citire: { id: 'citire', title: 'Exemplu de citire', bpm: 70, bpb: 4, notes: '6.0 6.3 5.0 5.2 | 4.0 4.2 3.0 3.2 | 2.0 2.1 1.0 1.3 | 1.0*4' },
  };

  function parseSong(song) {
    const evs = []; let t = 0;
    song.notes.split(/\s+/).forEach((tok) => {
      if (!tok || tok === '|') return;
      const m = /^(r|(\d)\.(\d+))(?:\*([\d.]+))?$/.exec(tok);
      if (!m) throw new Error('Tabulatură invalidă: ' + tok);
      const d = m[4] ? parseFloat(m[4]) : 1;
      if (m[1] !== 'r') { const s = 6 - parseInt(m[2], 10), f = parseInt(m[3], 10); evs.push({ s, f, d, t, midi: TUNING[s] + f }); }
      t += d;
    });
    const chords = [];
    if (song.chords) song.chords.split('|').forEach((bar, i) => { const ks = bar.trim().split(/\s+/).filter(Boolean); ks.forEach((k, j) => chords.push({ t: i * song.bpb + (j * song.bpb) / ks.length, key: k })); });
    return { evs, total: t, bars: Math.ceil(t / song.bpb - 1e-9), chords };
  }

  /* ================= utilitare ================= */
  const SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, ...kids) {
    const el = document.createElementNS(SVGNS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    kids.forEach((c) => { if (c != null) el.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return el;
  }
  const pc = (midi) => ((midi % 12) + 12) % 12;
  const ro = (midi) => M.ro(midi);
  const en = (midi) => M.name(midi, false);
  const full = (midi) => ro(midi) + ' (' + M.name(midi) + ')';
  const strName = (s) => 'coarda ' + (6 - s) + ' (' + STR_RO[s] + ')';
  const hz = (midi) => M.freq(midi).toFixed(1).replace('.', ',') + ' Hz';

  function pluckString(s, f, o) { return A.pluck(M.freq(TUNING[s] + f), Object.assign({ gain: 0.5 }, o || {})); }
  // strum: dir 'down' = de la coarda 6 spre 1; 'up' = invers (mai ușor, mai puține corzi)
  function strum(frets, o) {
    o = o || {};
    const t = o.when || A.now(), stag = o.stagger == null ? 0.022 : o.stagger;
    let order = []; frets.forEach((f, i) => { if (f >= 0) order.push(i); });
    if (o.dir === 'up') { order.reverse(); if (o.count) order = order.slice(0, o.count); }
    return order.map((i, k) => A.pluck(M.freq(TUNING[i] + frets[i]), { when: t + k * stag, gain: o.gain == null ? 0.3 : o.gain, bright: o.dir === 'up' ? 0.75 : 0.6 }));
  }
  function arpeggio(frets, o) {
    o = o || {};
    const t = o.when || A.now(), step = o.step || 0.24;
    const order = []; frets.forEach((f, i) => { if (f >= 0) order.push(i); });
    return order.map((i, k) => A.pluck(M.freq(TUNING[i] + frets[i]), { when: t + k * step, gain: 0.4 }));
  }
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const FLAT_KEYS = ['Bb', 'Cm', 'Fm', 'Gm', 'C7', 'F7'];
  function chordNotes(c) { const seen = [], flat = FLAT_KEYS.includes(c.key); c.frets.forEach((f, i) => { if (f >= 0) { const n = flat ? RO_FLAT[pc(TUNING[i] + f)] : ro(TUNING[i] + f); if (!seen.includes(n)) seen.push(n); } }); return seen; }
  function bassString(c) { for (let i = 0; i < 6; i++) if (c.frets[i] >= 0 && pc(TUNING[i] + c.frets[i]) === c.root) return i; return c.frets.findIndex((f) => f >= 0); }

  // set de timere curățat automat la părăsirea paginii
  function timers() {
    const ids = new Set();
    const api = {
      after(ms, fn) { const id = setTimeout(() => { ids.delete(id); fn(); }, ms); ids.add(id); S.onLeave(api.clear); return id; },
      clear() { ids.forEach(clearTimeout); ids.clear(); },
    };
    return api;
  }
  function field(label, control) { return h('label.field', label, control); }
  function select(options, value, onchange) {
    const s = h('select');
    options.forEach((o) => s.append(h('option', { value: o[0] }, o[1])));
    s.value = value; s.addEventListener('change', () => onchange(s.value));
    return s;
  }
  function check(label, checked, onchange) {
    const i = h('input', { type: 'checkbox' }); i.checked = !!checked;
    i.addEventListener('change', () => onchange(i.checked));
    return h('label.chitara-check', i, h('span', label));
  }
  function tempo(value, min, max, oninput) {
    const lab = h('span.num.small', value + ' BPM');
    const r = h('input', { type: 'range', min, max, value, 'aria-label': 'Tempo', oninput: () => { lab.textContent = r.value + ' BPM'; oninput(+r.value); } });
    return h('div.row.chitara-tempo', h('span.small', 'Tempo'), r, lab);
  }
  function chipset(keys, isOn, onpick) {
    const row = h('div.row.chitara-chips');
    const btns = {};
    keys.forEach((k) => { row.append((btns[k] = h('button.btn.chitara-chip', { type: 'button', 'aria-pressed': 'false', title: CH[k].long, onclick: () => onpick(k) }, CH[k].ro, h('small', k)))); });
    row.refresh = () => keys.forEach((k) => btns[k].setAttribute('aria-pressed', String(!!isOn(k))));
    row.refresh();
    return row;
  }

  /* ================= stiluri ================= */
  function css() {
    if (document.getElementById('chitara-style')) return;
    const st = document.createElement('style'); st.id = 'chitara-style';
    st.textContent = `
.chitara-check{display:inline-flex;align-items:center;gap:8px;min-height:40px;font-weight:600;font-size:.9rem;cursor:pointer}
.chitara-check input{width:18px;height:18px;accent-color:var(--brass)}
.chitara-tempo input{flex:1 1 120px;min-width:100px;max-width:240px;min-height:40px}
.chitara-chips{gap:6px}
.chitara-chip{display:inline-flex;align-items:baseline;gap:6px;padding:6px 11px}
.chitara-chip small{font-weight:500;opacity:.65;font-size:.72rem}
.chitara-readout{font-family:var(--font-display);font-size:1.25rem;font-weight:600;min-height:1.6em}
.chitara-readout small{font:500 .85rem var(--font-body);opacity:.75}
/* grif */
.chitara-fb{display:grid;width:100%;min-width:max-content;user-select:none;-webkit-user-select:none;padding:4px 2px}
.chitara-fb-name{position:sticky;left:0;z-index:3;background:var(--stage);display:flex;align-items:center;gap:5px;font-size:.78rem;font-weight:600;color:#9db0aa;padding-right:6px;white-space:nowrap}
.chitara-fb-name b{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;border:1px solid #5a6d67;font-size:.68rem;color:#d9e2dd}
.chitara-fb-name.target{color:#e0a443}.chitara-fb-name.target b{background:#e0a443;border-color:#e0a443;color:#14201e}
.chitara-cell{position:relative;display:grid;place-items:center;height:42px;border:0;border-radius:0;border-right:2px solid #8b908a;background:#2c221a;padding:0;margin:0;cursor:pointer;touch-action:manipulation}
.chitara-cell::before{content:"";position:absolute;left:0;right:0;top:50%;height:2px;transform:translateY(-50%);background:#d9e2dd;pointer-events:none}
.chitara-cell.s0::before{height:4px;background:#e0a443}.chitara-cell.s1::before{height:3.5px;background:#e0a443}.chitara-cell.s2::before{height:3px;background:#e0a443}
.chitara-cell.s3::before{height:2.2px}.chitara-cell.s4::before{height:1.7px}.chitara-cell.s5::before{height:1.2px}
.chitara-cell.open{background:transparent;border-right:6px solid #e9efe9}
.chitara-cell:hover{background:#3a2d22}.chitara-cell.open:hover{background:#1d2b28}
.chitara-cell:focus-visible{outline-offset:-3px;z-index:2}
.chitara-cell.off{opacity:.35}
.chitara-lab{position:relative;z-index:1;display:none;width:31px;height:31px;border-radius:50%;align-items:center;justify-content:center;font:700 .7rem var(--font-body);background:#d9e2dd;color:#14201e;pointer-events:none;letter-spacing:-.02em}
.chitara-cell.show .chitara-lab,.chitara-cell.hit .chitara-lab,.chitara-cell.ok .chitara-lab,.chitara-cell.bad .chitara-lab{display:flex}
.chitara-cell.root .chitara-lab{background:#e0a443}
.chitara-cell.hit .chitara-lab{box-shadow:0 0 0 3px #e0a443;background:#fff}
.chitara-cell.ok .chitara-lab{background:#5fc391;box-shadow:0 0 0 3px #5fc391}
.chitara-cell.bad .chitara-lab{background:#ef7d70;box-shadow:0 0 0 3px #ef7d70}
.chitara-fretno{text-align:center;font-size:.72rem;color:#9db0aa;padding-top:5px;font-variant-numeric:tabular-nums}
.chitara-fretno.mark{color:#e9efe9;font-weight:700}
.chitara-fretno.mark::after{content:"";display:block;width:6px;height:6px;border-radius:50%;background:#e0a443;margin:3px auto 0}
.chitara-fretno.mark2::after{width:16px;background:radial-gradient(circle at 3px 3px,#e0a443 3px,transparent 3.5px),radial-gradient(circle at 13px 3px,#e0a443 3px,transparent 3.5px)}
/* diagrame de acord */
.chitara-cd{display:block;width:120px;height:auto;color:var(--ink)}
.chitara-cd .ln{stroke:currentColor;stroke-width:1.2;opacity:.7}
.chitara-cd .nut{fill:currentColor}
.chitara-cd .dot{fill:var(--ink)}
.chitara-cd .fn{fill:var(--surface);font:700 9.5px var(--font-body);text-anchor:middle}
.chitara-cd .mk{fill:none;stroke:currentColor;stroke-width:1.4}
.chitara-cd .pos{fill:currentColor;font:700 10px var(--font-body);text-anchor:end}
.chitara-cd .sn{fill:currentColor;opacity:.6;font:600 7.5px var(--font-body);text-anchor:middle}
.stage .chitara-cd{color:#e9efe9}.stage .chitara-cd .dot{fill:#e0a443}.stage .chitara-cd .fn{fill:#14201e}
.chitara-fig{display:flex;flex-direction:column;align-items:center;gap:2px;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:10px;padding:10px 10px 6px;cursor:pointer;min-width:0}
.chitara-fig:hover{border-color:var(--ink)}
.chitara-fig b{font-family:var(--font-display);font-size:1.05rem}
.chitara-fig span{font-size:.75rem;color:var(--muted)}
.stage .chitara-fig{background:transparent;border-color:var(--stage-line);color:var(--stage-ink)}
.stage .chitara-fig span{color:#9db0aa}
.stage .chitara-fig:hover{border-color:var(--stage-ink)}
.chitara-figs{display:flex;flex-wrap:wrap;gap:12px}
.chitara-lib{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(176px,1fr))}
.chitara-lib .card{align-items:center;padding:14px 10px;gap:6px;text-align:center}
.chitara-lib .card h3{font-size:1.2rem}
.chitara-lib .btn{padding:6px 10px;font-size:.85rem}
/* zona de strumming */
.chitara-strumwrap{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center}
.chitara-strum{position:relative;border:1px solid var(--stage-line);border-radius:10px;background:#1b2925;touch-action:none;cursor:ns-resize;user-select:none;-webkit-user-select:none;overflow:hidden}
.chitara-strum-row{position:relative;height:36px;display:flex;align-items:center;padding-left:10px;font-size:.78rem;font-weight:600;color:#9db0aa;pointer-events:none}
.chitara-strum-row i{position:absolute;left:92px;right:0;top:50%;height:2px;background:#d9e2dd;transform:translateY(-50%)}
.chitara-strum-row.w i{background:#e0a443}
.chitara-strum-row.mute{opacity:.35}
.chitara-strum-row.vib i{animation:chitara-vib .35s linear}
@keyframes chitara-vib{0%,100%{transform:translateY(-50%)}20%{transform:translateY(calc(-50% - 3px))}40%{transform:translateY(calc(-50% + 3px))}60%{transform:translateY(calc(-50% - 2px))}80%{transform:translateY(calc(-50% + 1px))}}
@media (prefers-reduced-motion:reduce){.chitara-strum-row.vib i{animation:none;box-shadow:0 0 0 2px #e0a443}}
.chitara-arrows{display:flex;flex-direction:column;gap:8px}
.chitara-arrows .btn{min-width:64px;min-height:52px;font-size:1.4rem;line-height:1}
/* tabulaturi */
.chitara-tab{display:flex;flex-direction:column;gap:4px}
.chitara-tab svg{display:block;width:100%;height:auto}
.chitara-tab .tl{stroke:var(--line);stroke-width:1}
.chitara-tab .bar{stroke:var(--muted);stroke-width:1.2}
.chitara-tab .tn{cursor:pointer}
.chitara-tab .tn circle{fill:var(--surface)}
.chitara-tab .tn text{fill:var(--ink);font:700 13px var(--font-body);text-anchor:middle;font-variant-numeric:tabular-nums}
.chitara-tab .tn.on circle{fill:var(--brass)}
.chitara-tab .tn.on text{fill:var(--surface)}
.chitara-tab .tc{fill:var(--spruce);font:700 12px var(--font-display)}
.chitara-tab .tc.on{fill:var(--brass)}
.chitara-tab .ts{fill:var(--muted);font:600 9px var(--font-body);text-anchor:middle}
.chitara-tab .cur{stroke:var(--brass);stroke-width:2;opacity:0}
.chitara-tab .cur.on{opacity:.55}
/* ritm / arpegiu */
.chitara-steps{display:grid;gap:4px}
.chitara-step{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;border-radius:8px;border:1px solid var(--stage-line);min-width:0}
.chitara-step b{font-size:1.5rem;line-height:1;height:1.5rem;color:#e9efe9}
.chitara-step small{font-size:.72rem;color:#9db0aa}
.chitara-step.rest b{opacity:.2}
.chitara-step.on{background:#3a2e17;border-color:#e0a443}
.chitara-step.on b{color:#e0a443}
.chitara-big{font-family:var(--font-display);font-weight:800;font-size:clamp(2rem,8vw,3.2rem);line-height:1}
.chitara-now{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.chitara-now>div{display:flex;flex-direction:column;align-items:center;gap:6px;border:1px solid var(--stage-line);border-radius:10px;padding:12px;min-width:0;text-align:center}
.chitara-now>div.cur{border-color:#e0a443}
.chitara-now .eyebrow{color:#e0a443}
.chitara-now>div.next{opacity:.7}
.chitara-now>div.next .chitara-big{font-size:clamp(1.3rem,5vw,1.9rem)}
.chitara-now>div.next .chitara-cd{width:84px}
.chitara-tuner{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.chitara-tuner .btn{display:flex;flex-direction:column;align-items:center;gap:0;padding:8px 2px;min-height:64px;line-height:1.25}
.chitara-tuner .btn b{font-family:var(--font-display);font-size:1.15rem}
.chitara-tuner .btn small{font-size:.68rem;opacity:.75;font-weight:500}
.chitara-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.chitara-stats div{border:1px solid var(--stage-line);border-radius:8px;padding:6px 8px;text-align:center}
.chitara-stats b{display:block;font:800 1.3rem var(--font-display)}
.chitara-stats span{font-size:.72rem;color:#9db0aa}
.chitara-parts{width:100%;max-width:560px;height:auto;display:block}
.chitara-parts .wood{fill:var(--brass-soft);stroke:var(--ink);stroke-width:2.5}
.chitara-parts .woodf{fill:var(--brass-soft)}
.chitara-parts .dark{fill:var(--ink)}
.chitara-parts .neck{fill:var(--muted);stroke:var(--ink);stroke-width:1.5}
.chitara-parts .fr{stroke:var(--surface);stroke-width:1.2}
.chitara-parts .st{stroke:var(--surface);stroke-width:.9}
.chitara-parts .ld{stroke:var(--brass);stroke-width:1.2}
.chitara-parts .cb{fill:var(--brass)}
.chitara-parts .ct{fill:var(--surface);font:700 11px var(--font-body);text-anchor:middle}
.chitara-legend{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 16px;list-style:none;margin:0;padding:0;font-size:.92rem}
.chitara-legend b{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--brass);color:var(--surface);font-size:.72rem;margin-right:8px}
.chitara-pima{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;text-align:center}
.chitara-pima div{border:1px solid var(--stage-line);border-radius:8px;padding:8px 4px}
.chitara-pima b{display:block;font:800 1.5rem var(--font-display)}
.chitara-pima span{font-size:.75rem;color:#9db0aa}
.chitara-pima div.on{background:#3a2e17;border-color:#e0a443}
@media (max-width:520px){
  .chitara-strumwrap{grid-template-columns:minmax(0,1fr)}
  .chitara-arrows{flex-direction:row}.chitara-arrows .btn{flex:1}
  .chitara-tuner{grid-template-columns:repeat(3,minmax(0,1fr))}
  .chitara-lib{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .chitara-step b{font-size:1.2rem}
}`;
    document.head.append(st);
  }

  /* ================= diagramă de acord (SVG din date) ================= */
  function diagram(c) {
    const X0 = 24, DX = 16, Y0 = 34, DY = 24, ROWS = 4;
    const fretted = c.frets.filter((f) => f > 0);
    const maxF = Math.max(0, ...fretted), base = maxF <= ROWS ? 1 : Math.min(...fretted);
    const g = sv('svg', { class: 'chitara-cd', viewBox: '0 0 124 150', role: 'img', 'aria-label': 'Diagrama acordului ' + (c.long || '') + ': ' + c.frets.map((f) => (f < 0 ? 'x' : f)).join(' ') });
    if (base === 1) g.append(sv('rect', { class: 'nut', x: X0 - 1, y: Y0 - 4, width: DX * 5 + 2, height: 4.5 }));
    else g.append(sv('text', { class: 'pos', x: X0 - 8, y: Y0 + DY / 2 + 4 }, ROMAN[base] || base));
    for (let r = 0; r <= ROWS; r++) g.append(sv('line', { class: 'ln', x1: X0, x2: X0 + DX * 5, y1: Y0 + r * DY, y2: Y0 + r * DY }));
    for (let i = 0; i < 6; i++) g.append(sv('line', { class: 'ln', x1: X0 + i * DX, x2: X0 + i * DX, y1: Y0, y2: Y0 + ROWS * DY }));
    const yOf = (f) => Y0 + (f - base + 0.5) * DY;
    if (c.barre) {
      const b = c.barre, y = yOf(b.fret);
      g.append(sv('rect', { class: 'dot', x: X0 + b.from * DX - 7, y: y - 6.5, width: (b.to - b.from) * DX + 14, height: 13, rx: 6.5 }));
      g.append(sv('text', { class: 'fn', x: X0 + b.from * DX, y: y + 3.4 }, '1'));
    }
    c.frets.forEach((f, i) => {
      const x = X0 + i * DX;
      if (f < 0) { g.append(sv('path', { class: 'mk', d: `M${x - 4} ${Y0 - 17}l8 8m0 -8l-8 8` })); }
      else if (f === 0) g.append(sv('circle', { class: 'mk', cx: x, cy: Y0 - 13, r: 4.2 }));
      else if (!(c.barre && c.barre.fret === f && i >= c.barre.from && i <= c.barre.to)) {
        g.append(sv('circle', { class: 'dot', cx: x, cy: yOf(f), r: 7 }));
        if (c.fingers && c.fingers[i]) g.append(sv('text', { class: 'fn', x, y: yOf(f) + 3.4 }, c.fingers[i]));
      }
      g.append(sv('text', { class: 'sn', x, y: Y0 + ROWS * DY + 11 }, 6 - i));
    });
    return g;
  }
  // buton cu diagramă: apasă ca să auzi acordul
  function figure(key, o) {
    const c = typeof key === 'string' ? CH[key] : key;
    return h('button.chitara-fig', { type: 'button', title: 'Apasă ca să auzi acordul', 'aria-label': 'Ascultă acordul ' + c.long, onclick: () => (o && o.arp ? arpeggio(c.frets) : strum(c.frets, { stagger: 0.035 })) },
      h('b', c.long), diagram(c), h('span', (c.key ? c.key + ' · ' : '') + chordNotes(c).join(' – ')));
  }
  function figures(keys) { return h('div.chitara-figs', keys.map((k) => figure(k))); }

  /* ================= grif interactiv ================= */
  function fretboard(o) {
    o = o || {};
    const nf = o.frets || 12, T = timers();
    const grid = h('div.chitara-fb', { style: { gridTemplateColumns: '58px 46px repeat(' + nf + ', minmax(56px, 1fr))' } });
    const cells = [], names = [];
    let naming = 'ro', lastPT = '';
    for (let row = 0; row < 6; row++) {
      const s = 5 - row; cells[s] = [];
      grid.append((names[s] = h('div.chitara-fb-name', h('b', String(6 - s)), STR_RO[s] + ' ' + STR_EN[s])));
      for (let f = 0; f <= nf; f++) {
        const midi = TUNING[s] + f, lab = h('span.chitara-lab', ro(midi));
        const fire = () => { if (!o.silent) pluckString(s, f); if (o.onPlay) o.onPlay(s, f, midi); };
        const b = h('button.chitara-cell.s' + s + (f === 0 ? '.open' : ''), {
          type: 'button', 'aria-label': 'Coarda ' + (6 - s) + ', ' + (f === 0 ? 'liberă' : 'tasta ' + f),
          onpointerdown: (e) => { lastPT = e.pointerType; if (lastPT === 'mouse' && e.button === 0) fire(); },
          onclick: () => { if (lastPT !== 'mouse') fire(); lastPT = ''; },
        }, lab);
        b._lab = lab; cells[s][f] = b; grid.append(b);
      }
    }
    grid.append(h('div.chitara-fb-name'), h('div.chitara-fretno', '0'));
    for (let f = 1; f <= nf; f++) grid.append(h('div.chitara-fretno' + ([3, 5, 7, 9].includes(f) ? '.mark' : f === 12 ? '.mark.mark2' : ''), String(f)));
    const api = {
      el: h('div.scroll-x', grid), cells, names,
      // fn(midi, s, f) -> false | true | 'root'
      setLabels(fn) { for (let s = 0; s < 6; s++) for (let f = 0; f <= nf; f++) { const r = fn ? fn(TUNING[s] + f, s, f) : false; cells[s][f].classList.toggle('show', !!r); cells[s][f].classList.toggle('root', r === 'root'); } },
      setNaming(n) { naming = n; for (let s = 0; s < 6; s++) for (let f = 0; f <= nf; f++) cells[s][f]._lab.textContent = n === 'en' ? en(TUNING[s] + f) : ro(TUNING[s] + f); },
      flash(s, f, cls, ms) { const c = cells[s] && cells[s][f]; if (!c) return; c.classList.add(cls || 'hit'); T.after(ms || 450, () => c.classList.remove(cls || 'hit')); },
      setRange(maxF) { for (let s = 0; s < 6; s++) for (let f = 0; f <= nf; f++) cells[s][f].classList.toggle('off', f > maxF); },
      clearMarks() { T.clear(); for (let s = 0; s < 6; s++) for (let f = 0; f <= nf; f++) cells[s][f].classList.remove('hit', 'ok', 'bad'); },
    };
    return api;
  }

  /* ================= tabulatură redabilă ================= */
  function tabPlayer(song, o) {
    o = o || {};
    const P = parseSong(song), bpb = song.bpb, T = timers();
    const perRow = (window.innerWidth < 640 ? 2 : 4) * (bpb <= 2 ? 2 : 1);
    const BEAT = 44, BW = bpb * BEAT + 14, LEFT = 22, TOP = P.chords.length ? 30 : 16, GAP = 15, H = TOP + GAP * 5 + 16;
    const W = LEFT + perRow * BW + 4;
    const box = h('div.chitara-tab');
    const rows = [], noteEls = [], chordEls = [];
    const nRows = Math.ceil(P.bars / perRow);
    const xOf = (t) => { const bar = Math.floor(t / bpb + 1e-9); return LEFT + (bar % perRow) * BW + 20 + (t - bar * bpb) * BEAT; };
    const rowOf = (t) => Math.floor(Math.floor(t / bpb + 1e-9) / perRow);
    for (let r = 0; r < nRows; r++) {
      const bars = Math.min(perRow, P.bars - r * perRow), x2 = LEFT + bars * BW;
      const g = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Tabulatură, rândul ' + (r + 1) });
      for (let i = 0; i < 6; i++) { g.append(sv('line', { class: 'tl', x1: LEFT, x2, y1: TOP + i * GAP, y2: TOP + i * GAP })); g.append(sv('text', { class: 'ts', x: 9, y: TOP + i * GAP + 3 }, STR_RO[5 - i])); }
      for (let b = 0; b <= bars; b++) g.append(sv('line', { class: 'bar', x1: LEFT + b * BW, x2: LEFT + b * BW, y1: TOP, y2: TOP + 5 * GAP }));
      const cur = sv('line', { class: 'cur', x1: 0, x2: 0, y1: TOP - 8, y2: TOP + 5 * GAP + 8 });
      g.append(cur); rows.push({ g, cur }); box.append(g);
    }
    P.chords.forEach((c) => { const t = sv('text', { class: 'tc', x: xOf(c.t) - 6, y: 13 }, CH[c.key] ? CH[c.key].ro : c.key); chordEls.push(t); rows[rowOf(c.t)].g.append(t); });
    P.evs.forEach((e) => {
      const x = xOf(e.t), y = TOP + (5 - e.s) * GAP;
      const g = sv('g', { class: 'tn' }, sv('circle', { cx: x, cy: y, r: 8.5 }), sv('text', { x, y: y + 4.5 }, e.f));
      g.addEventListener('click', () => { if (!playing) pluckString(e.s, e.f); });
      noteEls.push(g); rows[rowOf(e.t)].g.append(g);
    });

    let bpm = S.store.get(ID + '.bpm.' + song.id, song.bpm), playing = false, handles = [];
    let click = false, comp = !!o.comp, loop = false, melody = true;
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, '▶ Redă');
    function show(i) {
      noteEls.forEach((n, k) => n.classList.toggle('on', k === i));
      rows.forEach((r) => r.cur.classList.remove('on'));
      if (i < 0) return;
      const e = P.evs[i], r = rows[rowOf(e.t)], x = xOf(e.t);
      r.cur.setAttribute('x1', x); r.cur.setAttribute('x2', x); r.cur.classList.add('on');
      if (o.follow !== false) { const rc = r.g.getBoundingClientRect(); if (rc.bottom > window.innerHeight || rc.top < 60) r.g.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    function stop() {
      if (!playing) return; playing = false; T.clear();
      handles.forEach((x) => { try { x.stop(); } catch (e) {} }); handles = [];
      show(-1); chordEls.forEach((c) => c.classList.remove('on')); btn.textContent = '▶ Redă';
    }
    function play() {
      playing = true; btn.textContent = '■ Oprește'; S.onLeave(stop);
      const spb = 60 / bpm, lead = click ? bpb : 0, t0 = A.now() + 0.12, now = A.now();
      const at = (t) => t0 + (t + lead) * spb, ms = (t) => (at(t) - now) * 1000;
      if (click) for (let b = -lead; b < P.total; b++) handles.push(A.tone(b % bpb === 0 ? 1568 : 1046, { when: at(b), dur: 0.03, type: 'square', gain: b < 0 ? 0.12 : 0.07, release: 0.03 }));
      P.evs.forEach((e, i) => { if (melody) handles.push(A.pluck(M.freq(e.midi), { when: at(e.t), gain: 0.55 })); T.after(ms(e.t), () => show(i)); });
      P.chords.forEach((c, i) => {
        if (comp && CH[c.key]) handles.push(...strum(CH[c.key].frets, { when: at(c.t), gain: 0.13, stagger: 0.03 }));
        T.after(ms(c.t), () => chordEls.forEach((el, k) => el.classList.toggle('on', k === i)));
      });
      T.after(ms(P.total) + 150, () => { const again = loop; playing = false; handles = []; show(-1); chordEls.forEach((c) => c.classList.remove('on')); btn.textContent = '▶ Redă'; if (again) play(); });
    }
    const controls = h('div.row', btn,
      tempo(bpm, 40, 180, (v) => { bpm = v; S.store.set(ID + '.bpm.' + song.id, v); if (playing) { stop(); } }),
      check('Metronom', false, (v) => { click = v; }),
      P.chords.length ? check('Acompaniament', comp, (v) => { comp = v; }) : null,
      P.chords.length ? check('Melodie', true, (v) => { melody = v; }) : null,
      check('Repetă', false, (v) => { loop = v; }));
    return h('div.card', h('h3', song.title), song.by && h('p.muted.small', song.by), song.info && h('p.small', song.info), controls, box,
      h('p.muted.small', 'Liniile sunt corzile (sus coarda 1, cea subțire), cifrele sunt tastele; 0 = coardă liberă. Apasă pe o cifră ca să auzi nota.'));
  }

  /* ================= acordor cu tonuri de referință ================= */
  function tuner(el) {
    let active = -1, timer = null, held = null, sustain = false;
    const info = h('p.chitara-readout', 'Alege o coardă.');
    const btns = TUNING.map((m, s) => h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => (active === s ? stop() : start(s)) },
      h('small', 'coarda ' + (6 - s)), h('b', STR_RO[s]), h('small', M.name(m) + ' · ' + hz(m))));
    function sound(s) {
      if (sustain) held = A.tone(M.freq(TUNING[s]), { dur: null, partials: [1, 0.55, 0.35, 0.2, 0.12, 0.06], gain: 0.2, attack: 0.05, release: 0.2 });
      else { pluckString(s, 0, { gain: 0.6 }); timer = setInterval(() => pluckString(s, 0, { gain: 0.6 }), 2400); }
    }
    function silence() { clearInterval(timer); timer = null; if (held) { held.stop(); held = null; } }
    function stop() { silence(); active = -1; btns.forEach((b) => b.setAttribute('aria-pressed', 'false')); info.textContent = 'Alege o coardă.'; }
    function start(s) {
      silence(); active = s; S.onLeave(stop);
      btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s)));
      info.replaceChildren('Coarda ' + (6 - s) + ': ' + full(TUNING[s]) + ' ', h('small', hz(TUNING[s]) + ' — rotește cheia până când coarda ta sună la fel.'));
      sound(s);
    }
    el.append(h('div.stage',
      h('div.chitara-tuner', btns), info,
      h('div.row',
        check('Ton continuu (în loc de ciupit repetat)', false, (v) => { sustain = v; if (active >= 0) start(active); }),
        h('button.btn', { type: 'button', onclick: stop }, 'Oprește'),
        h('button.btn', { type: 'button', onclick: () => { stop(); TUNING.forEach((m, s) => A.pluck(M.freq(m), { when: A.now() + s * 0.7, gain: 0.55 })); } }, 'Toate corzile, pe rând')),
      h('p.muted.small', 'Dacă nota ta sună mai jos decât tonul de referință, strânge coarda; dacă sună mai sus, slăbește-o. Când sunt aproape, auzi o „bătaie” (un vuiet ondulat) care se rărește și dispare când cele două sunete coincid.')));
  }

  /* ================= antrenor de schimbări de acord ================= */
  function changeTrainer(el, preset) {
    let sel = (preset || S.store.get(ID + '.trainer', ['Em', 'Am'])).filter((k) => CH[k]).slice(0, 4);
    if (sel.length < 2) sel = ['Em', 'Am'];
    let sound = true, barsPer = 1, barS = -1, barV = -1;
    const msg = h('p.muted.small', '');
    const curBox = h('div.cur'), nextBox = h('div.next'), dots = h('div.metro-dots', h('i'), h('i'), h('i'), h('i'));
    const idx = (bar) => Math.floor(bar / barsPer) % sel.length;
    function paint(bar) {
      const c = CH[sel[idx(Math.max(0, bar))]], n = CH[sel[(idx(Math.max(0, bar)) + 1) % sel.length]];
      curBox.replaceChildren(h('span.eyebrow', 'Acum'), h('div.chitara-big', c.ro), h('span.small.muted', c.long), diagram(c));
      nextBox.replaceChildren(h('span.eyebrow', 'Urmează'), h('div.chitara-big', n.ro), diagram(n));
    }
    const m = S.metronome({
      bpm: S.store.get(ID + '.trainerBpm', 70), steps: 4,
      onSchedule(step, t) { if (step === 0) { barS++; if (sound) strum(CH[sel[idx(barS)]].frets, { when: t, gain: 0.28 }); } },
      onStep(step) { if (step === 0) { barV++; paint(barV); } [...dots.children].forEach((d, i) => d.classList.toggle('on', i === step)); nextBox.style.opacity = step === 3 && (barV + 1) % barsPer === 0 ? '1' : ''; },
      onStop() { btn.textContent = '▶ Pornește'; [...dots.children].forEach((d) => d.classList.remove('on')); nextBox.style.opacity = ''; },
    });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (m.running) { m.stop(); return; } barS = barV = -1; paint(0); m.start(); btn.textContent = '■ Oprește'; } }, '▶ Pornește');
    const chips = chipset(BASIC, (k) => sel.includes(k), (k) => {
      if (sel.includes(k)) { if (sel.length <= 2) { msg.textContent = 'Ai nevoie de cel puțin două acorduri.'; return; } sel = sel.filter((x) => x !== k); }
      else { if (sel.length >= 4) { msg.textContent = 'Cel mult patru acorduri deodată. Scoate unul ca să adaugi altul.'; return; } sel.push(k); }
      msg.textContent = 'Ordinea: ' + sel.map((x) => CH[x].ro).join(' → ');
      S.store.set(ID + '.trainer', sel); chips.refresh(); if (!m.running) paint(0);
    });
    msg.textContent = 'Ordinea: ' + sel.map((x) => CH[x].ro).join(' → ');
    paint(0);
    el.append(h('div.stage',
      h('div.col', h('span.small.muted', 'Alege 2–4 acorduri (în ordinea în care apeși):'), chips, msg),
      h('div.chitara-now', curBox, nextBox),
      h('div.row', btn, dots, tempo(m.bpm, 40, 160, (v) => { m.bpm = v; S.store.set(ID + '.trainerBpm', v); })),
      h('div.row', check('Redă acordul la începutul măsurii', true, (v) => { sound = v; }),
        field('Măsuri pe acord', select([['1', '1 măsură'], ['2', '2 măsuri']], '1', (v) => { barsPer = +v; })))));
  }

  /* ================= joc: găsește nota pe grif ================= */
  function noteGame(el) {
    const T = timers();
    let maxF = 4, sharps = false, target = null, ok = 0, bad = 0, streak = 0, best = S.store.get(ID + '.gameBest', 0), locked = false;
    const prompt = h('p.chitara-readout', '');
    const fb = fretboard({ silent: true, onPlay: guess });
    const st = { ok: h('b.num', '0'), bad: h('b.num', '0'), streak: h('b.num', '0'), best: h('b.num', String(best)) };
    const NAT = [0, 2, 4, 5, 7, 9, 11];
    function ask() {
      locked = false; fb.clearMarks();
      let s, f, tries = 0;
      do { s = Math.floor(Math.random() * 6); f = Math.floor(Math.random() * (maxF + 1)); tries++; }
      while (tries < 200 && ((!sharps && !NAT.includes(pc(TUNING[s] + f))) || (target && target.s === s && target.pc === pc(TUNING[s] + f))));
      target = { s, pc: pc(TUNING[s] + f) };
      fb.names.forEach((n, i) => n.classList.toggle('target', i === s));
      prompt.replaceChildren('Găsește nota ', h('b', { style: { color: '#e0a443' } }, M.RO[target.pc] + ' (' + M.SHARP[target.pc] + ')'), ' pe ' + strName(s) + '.');
    }
    function stats() { st.ok.textContent = ok; st.bad.textContent = bad; st.streak.textContent = streak; st.best.textContent = best; }
    function guess(s, f, midi) {
      if (locked) return;
      A.pluck(M.freq(midi), { gain: 0.5 });
      if (s === target.s && pc(midi) === target.pc) {
        ok++; streak++; if (streak > best) { best = streak; S.store.set(ID + '.gameBest', best); }
        locked = true; fb.flash(s, f, 'ok', 800); T.after(850, ask);
      } else { bad++; streak = 0; fb.flash(s, f, 'bad', 900); }
      stats();
    }
    fb.setRange(maxF);
    el.append(h('div.stage',
      h('div.row',
        field('Zona de pe grif', select([['4', 'Tastele 0–4 (poziția I)'], ['7', 'Tastele 0–7'], ['12', 'Tot griful (0–12)']], '4', (v) => { maxF = +v; fb.setRange(maxF); ask(); })),
        check('Include și note cu diez (♯)', false, (v) => { sharps = v; ask(); }),
        h('button.btn', { type: 'button', onclick: () => { ok = bad = streak = 0; stats(); ask(); } }, 'Reia de la zero')),
      prompt, fb.el,
      h('div.chitara-stats', h('div', st.ok, h('span', 'corecte')), h('div', st.bad, h('span', 'greșeli')), h('div', st.streak, h('span', 'serie')), h('div', st.best, h('span', 'record serie'))),
      h('p.muted.small', 'Apasă pe grif în locul unde se află nota cerută, pe coarda indicată. Dacă greșești, vezi ce notă ai apăsat de fapt și mai încerci.')));
    ask();
  }

  /* ================= tab „Cântă” ================= */
  function renderPlay(el) {
    css();
    let mode = S.store.get(ID + '.fbMode', 'all'), root = 0, scale = 'maj';
    const read = h('p.chitara-readout', 'Apasă oriunde pe grif.');
    const fb = fretboard({ onPlay(s, f, midi) { fb.flash(s, f, 'hit', 500); read.replaceChildren(full(midi) + ' ', h('small', '— ' + strName(s) + ', ' + (f === 0 ? 'liberă' : 'tasta ' + f) + ' · ' + hz(midi))); } });
    const rootSel = select(M.RO.map((n, i) => [String(i), n + ' (' + M.SHARP[i] + ')']), '0', (v) => { root = +v; apply(); });
    const scaleSel = select(Object.keys(SCALES).map((k) => [k, SCALES[k].label]), 'maj', (v) => { scale = v; apply(); });
    const scaleInfo = h('p.muted.small', '');
    function apply() {
      const set = SCALES[scale].iv.map((i) => (root + i) % 12);
      fb.setLabels(mode === 'none' ? null : mode === 'all' ? (m) => true : (m) => (pc(m) === root ? 'root' : set.includes(pc(m))));
      rootSel.disabled = scaleSel.disabled = mode !== 'scale';
      scaleInfo.textContent = mode === 'scale' ? 'Gama ' + M.RO[root] + ' ' + SCALES[scale].label.toLowerCase() + ': ' + set.map((p) => M.RO[p]).join(' – ') + '. Tonica e marcată cu galben.' : 'Corzile sunt desenate ca în tabulatură: sus coarda 1 (cea subțire), jos coarda 6 (cea groasă). Punctele de sub grif marchează tastele 3, 5, 7, 9 și 12.';
    }
    el.append(h('div.stage',
      h('div.row',
        field('Arată pe grif', select([['none', 'Fără nume'], ['all', 'Toate notele'], ['scale', 'Doar gama aleasă']], mode, (v) => { mode = v; S.store.set(ID + '.fbMode', v); apply(); })),
        field('Tonica', rootSel), field('Gama', scaleSel),
        field('Nume note', select([['ro', 'Do Re Mi'], ['en', 'C D E']], 'ro', (v) => fb.setNaming(v)))),
      read, fb.el, scaleInfo));
    apply();

    /* zona de strumming */
    let cur = S.store.get(ID + '.strumChord', 'Em'); if (!CH[cur]) cur = 'Em';
    const rows = [], side = h('div.col', { style: { alignItems: 'center' } });
    const pad = h('div.chitara-strum', { role: 'group', 'aria-label': 'Corzi: trage cu degetul sau cu mouse-ul peste ele' });
    for (let s = 0; s < 6; s++) { const lab = h('span'); const r = h('div.chitara-strum-row' + (s < 3 ? '.w' : ''), lab, h('i', { style: { height: [4, 3.5, 3, 2.2, 1.7, 1.2][s] + 'px' } })); r._lab = lab; rows.push(r); pad.append(r); }
    function hitString(s, gain) {
      const f = CH[cur].frets[s]; if (f < 0) return;
      pluckString(s, f, { gain: gain || 0.42 });
      const r = rows[s]; r.classList.remove('vib'); void r.offsetWidth; r.classList.add('vib');
    }
    function doStrum(dir) {
      const order = dir === 'up' ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5];
      const frets = CH[cur].frets, live = order.filter((s) => frets[s] >= 0);
      strum(frets, { dir, gain: 0.34 });
      live.forEach((s) => { const r = rows[s]; r.classList.remove('vib'); void r.offsetWidth; r.classList.add('vib'); });
    }
    function setChord(k) {
      cur = k; S.store.set(ID + '.strumChord', k); chips.refresh();
      const c = CH[k];
      rows.forEach((r, s) => { const f = c.frets[s]; r.classList.toggle('mute', f < 0); r._lab.textContent = (6 - s) + ' · ' + (f < 0 ? '× mută' : ro(TUNING[s] + f) + (f ? ' (t. ' + f + ')' : '')); });
      side.replaceChildren(h('b', { style: { fontFamily: 'var(--font-display)', fontSize: '1.2rem' } }, c.long), diagram(c));
    }
    let last = -1, down = false;
    const rowAt = (e) => { const r = pad.getBoundingClientRect(); return Math.min(5, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 6))); };
    function sweep(i) { if (last < 0) hitString(i); else if (i !== last) { const d = i > last ? 1 : -1; for (let k = last + d; k !== i + d; k += d) hitString(k); } last = i; }
    pad.addEventListener('pointerdown', (e) => { down = true; last = -1; try { pad.setPointerCapture(e.pointerId); } catch (err) {} sweep(rowAt(e)); e.preventDefault(); });
    pad.addEventListener('pointermove', (e) => { if (down) sweep(rowAt(e)); });
    const up = () => { down = false; last = -1; };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
      const k = e.key.toLowerCase();
      if (k === 'j') doStrum('down'); else if (k === 's') doStrum('up'); else if (k >= '1' && k <= '6') hitString(6 - +k);
    };
    document.addEventListener('keydown', onKey); S.onLeave(() => document.removeEventListener('keydown', onKey));
    const keys = Object.keys(CH);
    const chips = chipset(BASIC.concat(keys.filter((k) => !BASIC.includes(k))), (k) => k === cur, setChord);
    setChord(cur);
    el.append(h('div.stage',
      h('h3', 'Acompaniament: alege un acord și trage peste corzi'),
      chips,
      h('div.chitara-strumwrap',
        h('div.col', pad, h('div.chitara-arrows', { style: { flexDirection: 'row' } },
          h('button.btn', { type: 'button', 'aria-label': 'Bătaie în jos', onclick: () => doStrum('down') }, '↓'),
          h('button.btn', { type: 'button', 'aria-label': 'Bătaie în sus', onclick: () => doStrum('up') }, '↑'),
          h('button.btn', { type: 'button', style: { fontSize: '.95rem' }, onclick: () => arpeggio(CH[cur].frets) }, 'Arpegiat'))),
        side),
      h('p.muted.small', { html: 'Aici corzile sunt așezate cum le vezi când ții chitara: sus coarda 6 (groasă). Trage în jos peste ele pentru o bătaie „jos” și în sus pentru „sus”. De la tastatură: <kbd>J</kbd> = jos, <kbd>S</kbd> = sus, <kbd>1</kbd>–<kbd>6</kbd> = câte o coardă.' })));
  }

  /* ================= tab „Acorduri” ================= */
  function renderChords(el) {
    css();
    let filter = 'all';
    const lib = h('div.chitara-lib');
    const fbtns = {};
    const bar = h('div.row');
    [['all', 'Toate'], ['maj', 'Majore'], ['min', 'Minore'], ['7', 'Septimă (7)'], ['m7', 'Minore 7']].forEach(([k, t]) => bar.append((fbtns[k] = h('button.btn', { type: 'button', onclick: () => { filter = k; paint(); } }, t))));
    function paint() {
      Object.keys(fbtns).forEach((k) => fbtns[k].setAttribute('aria-pressed', String(k === filter)));
      lib.replaceChildren();
      Object.keys(CH).filter((k) => filter === 'all' || CH[k].type === filter).forEach((k) => {
        const c = CH[k];
        lib.append(h('div.card', h('h3', c.ro + ' ', h('span.muted.small', k)), h('span.small.muted', c.long), diagram(c),
          h('span.small', chordNotes(c).join(' – ')),
          h('div.row', { style: { justifyContent: 'center', gap: '6px' } },
            h('button.btn', { type: 'button', 'aria-label': 'Ascultă acordul ' + c.long, onclick: () => strum(c.frets, { stagger: 0.035 }) }, '▶ Acord'),
            h('button.btn', { type: 'button', 'aria-label': 'Ascultă arpegiat ' + c.long, onclick: () => arpeggio(c.frets) }, 'Arpegiat'))));
      });
    }
    paint();
    el.append(
      h('div.note', { html: '<b>Cum citești diagrama.</b> Liniile verticale sunt corzile: în stânga coarda 6 (Mi gros), în dreapta coarda 1 (Mi subțire). Liniile orizontale sunt tastele; bara groasă de sus este prăgușul. Cifrele din buline sunt degetele mâinii stângi (1 arătător, 2 mijlociu, 3 inelar, 4 mic). <b>○</b> = coardă liberă, <b>×</b> = coardă care nu se cântă, bara lungă = barré (un deget apasă mai multe corzi). O cifră romană în stânga (de ex. III) arată tasta de la care începe diagrama.' }),
      bar, lib,
      h('p.muted.small', Object.keys(CH).length + ' acorduri în poziții uzuale. Fa♯ = Sol♭, Si♭ = La♯ etc. Acordurile cu barré se mută pe grif: aceeași formă, cu o tastă mai sus, dă acordul cu un semiton mai sus.'));
  }

  /* ================= tab „Antrenament” ================= */
  function renderTrain(el) {
    css();
    let cur = S.store.get(ID + '.train', 'joc');
    const body = h('div.col');
    const tabs = [['joc', 'Găsește nota'], ['schimbari', 'Schimbări de acord'], ['acordor', 'Acordor']];
    const bar = h('div.row');
    const btns = {};
    const halt = () => body.querySelectorAll('button').forEach((b) => { if (/^■|^Oprește$/.test(b.textContent)) b.click(); });
    function show(k) {
      halt(); // oprește metronomul / tonul din exercițiul precedent
      cur = tabs.some((t) => t[0] === k) ? k : 'joc'; S.store.set(ID + '.train', cur);
      tabs.forEach(([id]) => btns[id].setAttribute('aria-pressed', String(id === cur)));
      body.replaceChildren();
      if (cur === 'joc') { body.append(h('h3', 'Găsește nota pe grif')); noteGame(body); }
      else if (cur === 'schimbari') { body.append(h('h3', 'Antrenor de schimbări de acord'), h('p.muted', 'Metronomul numără patru bătăi pe măsură și îți arată la fiecare măsură acordul următor. Pornește încet: contează să schimbi la timp, nu repede.')); changeTrainer(body); }
      else { body.append(h('h3', 'Acordor cu tonuri de referință'), h('p.muted', 'Fără microfon: asculți tonul corect și aduci coarda ta la aceeași înălțime.')); tuner(body); }
    }
    tabs.forEach(([id, label]) => bar.append((btns[id] = h('button.btn', { type: 'button', onclick: () => show(id) }, label))));
    el.append(bar, body);
    show(cur);
  }

  /* ================= tab „Tabulaturi” ================= */
  function renderTabs(el) {
    css();
    let cur = S.store.get(ID + '.song', 'oda');
    if (!SONGS.find((s) => s.id === cur)) cur = 'oda';
    const body = h('div.col'), bar = h('div.row'), btns = {};
    function show(id) {
      body.querySelectorAll('button').forEach((b) => { if (/^■/.test(b.textContent)) b.click(); });
      cur = id; S.store.set(ID + '.song', id);
      SONGS.forEach((s) => btns[s.id].setAttribute('aria-pressed', String(s.id === id)));
      const song = SONGS.find((s) => s.id === id);
      body.replaceChildren(tabPlayer(song));
      if (song.chords) {
        const used = []; song.chords.split(/[\s|]+/).forEach((k) => { if (k && !used.includes(k)) used.push(k); });
        body.append(h('div.card', h('h3', 'Acordurile de acompaniament'), h('p.small.muted', 'Numele acordurilor sunt scrise deasupra tabulaturii. Bifează „Acompaniament” ca să le auzi, sau debifează „Melodie” și cântă tu melodia peste acorduri.'), figures(used)));
      }
    }
    SONGS.forEach((s) => bar.append((btns[s.id] = h('button.btn', { type: 'button', onclick: () => show(s.id) }, s.title))));
    el.append(bar, body); show(cur);
  }

  /* ================= demo-uri pentru lecții ================= */
  function demoParts(el) {
    css();
    const parts = [
      [1, 'Cap', 62, 40, 62, 76], [2, 'Chei de acordare', 84, 150, 84, 116], [3, 'Prăguș', 97, 30, 96, 82], [4, 'Grif (gât) cu taste', 175, 40, 175, 82],
      [5, 'Corp (cutie de rezonanță)', 462, 70, 0, 0], [6, 'Rozetă (gura chitarei)', 310, 160, 310, 120], [7, 'Căluș', 440, 150, 418, 114], [8, 'Corzi', 215, 150, 215, 106],
    ];
    let s = '<ellipse class="wood" cx="400" cy="95" rx="88" ry="78"/><ellipse class="wood" cx="300" cy="95" rx="64" ry="58"/><ellipse class="woodf" cx="400" cy="95" rx="87" ry="77"/><ellipse class="woodf" cx="300" cy="95" rx="63" ry="57"/>';
    s += '<circle class="dark" cx="310" cy="95" r="24"/><rect class="dark" x="410" y="74" width="12" height="42" rx="2"/>';
    s += '<rect class="neck" x="95" y="82" width="170" height="26"/><polygon class="neck" points="40,76 95,82 95,108 40,114"/><rect class="dark" x="93" y="81" width="4" height="28"/>';
    for (let i = 0; i < 11; i++) s += '<line class="fr" x1="' + (112 + i * 14) + '" x2="' + (112 + i * 14) + '" y1="83" y2="107"/>';
    for (let i = 0; i < 3; i++) s += '<circle class="dark" cx="' + (52 + i * 16) + '" cy="' + (70 + i) + '" r="5"/><circle class="dark" cx="' + (52 + i * 16) + '" cy="' + (120 - i) + '" r="5"/>';
    for (let i = 0; i < 6; i++) s += '<line class="st" x1="60" x2="416" y1="' + (85 + i * 4) + '" y2="' + (85 + i * 4) + '"/>';
    parts.forEach((p) => { if (p[4]) s += '<line class="ld" x1="' + p[2] + '" y1="' + p[3] + '" x2="' + p[4] + '" y2="' + p[5] + '"/>'; s += '<circle class="cb" cx="' + p[2] + '" cy="' + p[3] + '" r="10"/><text class="ct" x="' + p[2] + '" y="' + (p[3] + 4) + '">' + p[0] + '</text>'; });
    const legend = h('ol.chitara-legend', parts.map((p) => h('li', h('b', String(p[0])), p[1])));
    el.append(h('div.card', h('h3', 'Părțile chitarei'), h('div', { html: '<svg class="chitara-parts" viewBox="0 0 500 180" role="img" aria-label="Schema unei chitare clasice cu părțile numerotate">' + s + '</svg>' }), legend),
      h('div.stage', h('h3', 'Ascultă corzile libere'), h('p.muted.small', 'De la cea mai groasă (6) la cea mai subțire (1): Mi – La – Re – Sol – Si – Mi.'),
        h('div.chitara-tuner', TUNING.map((m, i) => h('button.btn', { type: 'button', onclick: () => pluckString(i, 0, { gain: 0.6 }) }, h('small', 'coarda ' + (6 - i)), h('b', STR_RO[i]), h('small', M.name(m)))))));
  }
  function demoTuner(el) { css(); tuner(el); }
  function demoRead(el) {
    css();
    const out = h('p.chitara-readout', 'Apasă pe grif: îți arăt cum se scrie acel loc în tabulatură.');
    const mini = h('div', { style: { maxWidth: '260px' } });
    function drawMini(s, f) {
      const g = sv('svg', { class: 'chitara-minitab', viewBox: '0 0 200 100', style: 'display:block;width:100%;height:auto' });
      for (let i = 0; i < 6; i++) { g.append(sv('line', { x1: 34, x2: 196, y1: 14 + i * 14, y2: 14 + i * 14, stroke: '#5a6d67', 'stroke-width': 1 })); g.append(sv('text', { x: 16, y: 18 + i * 14, fill: '#9db0aa', 'font-size': 10, 'text-anchor': 'middle', 'font-weight': 600 }, (i + 1) + ' ' + STR_RO[5 - i])); }
      if (s != null) { const y = 14 + (5 - s) * 14; g.append(sv('circle', { cx: 110, cy: y, r: 9, fill: '#e0a443' })); g.append(sv('text', { x: 110, y: y + 4.5, fill: '#14201e', 'font-size': 13, 'font-weight': 700, 'text-anchor': 'middle' }, f)); }
      mini.replaceChildren(g);
    }
    const fb = fretboard({ frets: 5, onPlay(s, f, midi) { fb.flash(s, f, 'hit', 700); out.replaceChildren(full(midi) + ' ', h('small', '— ' + strName(s) + ', ' + (f === 0 ? 'liberă' : 'tasta ' + f + (f <= 4 ? ', degetul ' + f : '')) + '. În tabulatură: cifra ' + f + ' pe linia ' + (6 - s) + ' (numărând de sus).')); drawMini(s, f); } });
    drawMini(null);
    el.append(h('div.stage', h('h3', 'De la grif la tabulatură'), out, fb.el, mini), tabPlayer(MINI.citire, { follow: false }));
  }
  function demoFirstMelody(el) { css(); el.append(tabPlayer(MINI.ex1, { follow: false }), tabPlayer(MINI.oda1, { follow: false })); }
  function demoChords(keys, hint) { return function (el) { css(); el.append(h('div.card', h('h3', 'Apasă pe o diagramă ca să auzi acordul'), figures(keys), hint && h('p.small.muted', hint))); }; }
  function demoChange(el) { css(); changeTrainer(el, ['Em', 'Am']); }

  const PATTERNS = [
    { id: 'p1', label: 'Patru bătăi jos', steps: 'D.D.D.D.' },
    { id: 'p2', label: 'Jos–sus pe optimi', steps: 'DUDUDUDU' },
    { id: 'p3', label: 'Jos, jos–sus', steps: 'D.DUD.DU' },
    { id: 'p4', label: 'Ritmul „de foc de tabără”', steps: 'D.DU.UDU' },
  ];
  function demoStrum(el) {
    css();
    let pat = PATTERNS[0], key = 'Em';
    const COUNT = ['1', 'și', '2', 'și', '3', 'și', '4', 'și'];
    const grid = h('div.chitara-steps', { style: { gridTemplateColumns: 'repeat(8, minmax(0, 1fr))' } });
    function paint() { grid.replaceChildren(); pat.steps.split('').forEach((c, i) => grid.append(h('div.chitara-step' + (c === '.' ? '.rest' : ''), h('b', c === 'D' ? '↓' : c === 'U' ? '↑' : '·'), h('small', COUNT[i])))); }
    const m = S.metronome({
      bpm: 76, steps: 8, stepsPerBeat: 2,
      onSchedule(step, t) { const c = pat.steps[step]; if (c === 'D') strum(CH[key].frets, { when: t, gain: step % 4 === 0 ? 0.32 : 0.24, stagger: 0.016 }); else if (c === 'U') strum(CH[key].frets, { when: t, dir: 'up', count: 4, gain: 0.2, stagger: 0.014 }); },
      onStep(step) { [...grid.children].forEach((d, i) => d.classList.toggle('on', i === step)); },
      onStop() { btn.textContent = '▶ Pornește'; [...grid.children].forEach((d) => d.classList.remove('on')); },
    });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (m.toggle()) btn.textContent = '■ Oprește'; } }, '▶ Pornește');
    const chips = chipset(['Em', 'Am', 'C', 'G', 'D', 'E', 'A', 'Dm'], (k) => k === key, (k) => { key = k; chips.refresh(); });
    paint();
    el.append(h('div.stage', h('h3', 'Ritmuri cu metronom'),
      h('div.row', field('Ritmul', select(PATTERNS.map((p) => [p.id, p.label]), 'p1', (v) => { pat = PATTERNS.find((p) => p.id === v); paint(); })), check('Clic de metronom', true, (v) => { m.click = v; })),
      chips, grid,
      h('div.row', btn, tempo(76, 40, 140, (v) => { m.bpm = v; })),
      h('p.muted.small', '↓ = bătaie în jos (spre podea), ↑ = bătaie în sus, · = mâna trece pe lângă corzi fără să le atingă. Numără cu voce tare: „unu și doi și trei și patru și”.')));
  }

  const PIMA = [
    { id: 'a', label: 'p – i – m – a', steps: 'pima' },
    { id: 'b', label: 'p – i – m – a – m – i', steps: 'pimami' },
    { id: 'c', label: 'p – i – m – i – a – i – m – i', steps: 'pimiaimi' },
    { id: 'd', label: 'p – a – m – i (coborâtor)', steps: 'pami' },
  ];
  function demoPima(el) {
    css();
    let pat = PIMA[0], key = 'Am';
    const NAMES = { p: 'police (degetul mare)', i: 'index (arătător)', m: 'medio (mijlociu)', a: 'anular (inelar)' };
    const boxes = {}, row = h('div.chitara-pima');
    'pima'.split('').forEach((f) => row.append((boxes[f] = h('div', h('b', f), h('span', '')))));
    const seq = h('p.chitara-readout', '');
    const stringOf = (f) => (f === 'p' ? bassString(CH[key]) : f === 'i' ? 3 : f === 'm' ? 4 : 5);
    function paint() {
      'pima'.split('').forEach((f) => { const s = stringOf(f); boxes[f].lastChild.textContent = NAMES[f] + ' → coarda ' + (6 - s); });
      seq.replaceChildren(...pat.steps.split('').map((f, i) => h('span', { 'data-i': i, style: { marginRight: '12px' } }, f)));
    }
    const m = S.metronome({
      bpm: 72, steps: 4, stepsPerBeat: 2, click: false,
      onSchedule(step, t) { const f = pat.steps[step], s = stringOf(f); A.pluck(M.freq(TUNING[s] + CH[key].frets[s]), { when: t, gain: f === 'p' ? 0.5 : 0.4 }); },
      onStep(step) { const f = pat.steps[step]; 'pima'.split('').forEach((x) => boxes[x].classList.toggle('on', x === f)); [...seq.children].forEach((c, i) => { c.style.color = i === step ? '#e0a443' : ''; }); },
      onStop() { btn.textContent = '▶ Pornește'; 'pima'.split('').forEach((x) => boxes[x].classList.remove('on')); [...seq.children].forEach((c) => { c.style.color = ''; }); },
    });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { m.steps = pat.steps.length; if (m.toggle()) btn.textContent = '■ Oprește'; } }, '▶ Pornește');
    const chips = chipset(['Am', 'Em', 'C', 'G', 'Dm', 'E', 'D', 'A'], (k) => k === key, (k) => { key = k; chips.refresh(); paint(); });
    paint();
    el.append(h('div.stage', h('h3', 'Arpegii p-i-m-a'),
      h('div.row', field('Modelul', select(PIMA.map((p) => [p.id, p.label]), 'a', (v) => { const was = m.running; if (was) m.stop(); pat = PIMA.find((p) => p.id === v); paint(); }))),
      chips, row, seq,
      h('div.row', btn, tempo(72, 40, 140, (v) => { m.bpm = v; })),
      h('p.muted.small', 'Degetul mare (p) cântă basul acordului – coarda lui se schimbă odată cu acordul. Arătătorul, mijlociul și inelarul rămân mereu pe corzile 3, 2 și 1.')));
  }

  const SHAPES = {
    do: { label: 'Do major – poziția I (o octavă)', root: 0, pos: [[1, 3], [2, 0], [2, 2], [2, 3], [3, 0], [3, 2], [4, 0], [4, 1]], tip: 'Fiecare deget are tasta lui: arătătorul tasta 1, mijlociul tasta 2, inelarul tasta 3. Note: Do Re Mi Fa Sol La Si Do.' },
    do2: { label: 'Do major – toate notele din poziția I', root: 0, pos: [[0, 0], [0, 1], [0, 3], [1, 0], [1, 2], [1, 3], [2, 0], [2, 2], [2, 3], [3, 0], [3, 2], [4, 0], [4, 1], [4, 3], [5, 0], [5, 1], [5, 3]], tip: 'Toate notele „albe” (fără diezi) de pe primele trei taste, de la Mi gros până la Sol de pe coarda 1.' },
    lap: { label: 'Pentatonica La minor – cu corzi libere', root: 9, pos: [[0, 0], [0, 3], [1, 0], [1, 3], [2, 0], [2, 2], [3, 0], [3, 2], [4, 1], [4, 3], [5, 0], [5, 3]], tip: 'Cinci note: La Do Re Mi Sol. Sună bine peste acordurile La minor, Do, Sol, Mi minor.' },
    lap5: { label: 'Pentatonica La minor – poziția a V-a („cutia”)', root: 9, pos: [[0, 5], [0, 8], [1, 5], [1, 7], [2, 5], [2, 7], [3, 5], [3, 7], [4, 5], [4, 8], [5, 5], [5, 8]], tip: 'Arătătorul stă pe tasta 5 pe toate corzile; inelarul ia tasta 7, degetul mic tasta 8. Aceeași formă mutată pe grif dă pentatonica în orice tonalitate.' },
  };
  function demoScales(el) {
    css();
    const T = timers();
    let cur = 'do', handles = [];
    const fb = fretboard({ frets: 8, onPlay(s, f) { fb.flash(s, f, 'hit', 400); } });
    const tip = h('p.muted.small', '');
    function stop() { T.clear(); handles.forEach((x) => x.stop()); handles = []; fb.clearMarks(); btn.textContent = '▶ Redă gama (urcă și coboară)'; playing = false; }
    let playing = false;
    function paint() { const sh = SHAPES[cur]; fb.setLabels((m, s, f) => (sh.pos.some((p) => p[0] === s && p[1] === f) ? (pc(m) === sh.root ? 'root' : true) : false)); tip.textContent = sh.tip; }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (playing) { stop(); return; }
      playing = true; btn.textContent = '■ Oprește'; S.onLeave(stop);
      const p = SHAPES[cur].pos, seq = p.concat(p.slice(0, -1).reverse()), step = 0.36, t0 = A.now() + 0.1;
      seq.forEach((q, i) => { handles.push(A.pluck(M.freq(TUNING[q[0]] + q[1]), { when: t0 + i * step, gain: 0.5 })); T.after(100 + i * step * 1000, () => fb.flash(q[0], q[1], 'hit', 330)); });
      T.after(100 + seq.length * step * 1000 + 300, stop);
    } }, '▶ Redă gama (urcă și coboară)');
    paint();
    el.append(h('div.stage', h('h3', 'Game pe grif'),
      h('div.row', field('Gama', select(Object.keys(SHAPES).map((k) => [k, SHAPES[k].label]), 'do', (v) => { stop(); cur = v; paint(); })), btn),
      fb.el, tip));
  }
  function demoBarre(el) {
    css();
    let fret = 1, minor = false;
    const box = h('div.col', { style: { alignItems: 'center' } });
    const lab = h('span.num', 'tasta 1');
    function cur() {
      const f = fret, root = pc(40 + f);
      return { long: M.RO[root] + (minor ? ' minor' : ' major'), key: M.SHARP[root] + (minor ? 'm' : ''), frets: [f, f + 2, f + 2, f + (minor ? 0 : 1), f, f], fingers: [1, 3, 4, minor ? 1 : 2, 1, 1], barre: { fret: f, from: 0, to: 5 } };
    }
    function paint() { const c = cur(); box.replaceChildren(h('div.chitara-big', c.long), h('span.muted.small', c.key + ' · ' + chordNotes(c).join(' – ')), diagram(c)); lab.textContent = 'tasta ' + fret; }
    const r = h('input', { type: 'range', min: 1, max: 8, value: 1, 'aria-label': 'Tasta pe care stă barré-ul', style: { flex: '1 1 140px', minHeight: '40px' }, oninput: () => { fret = +r.value; paint(); strum(cur().frets, { stagger: 0.03 }); } });
    paint();
    el.append(h('div.card', h('h3', 'Trei feluri de a cânta Fa'), figures(['F']).appendChild(figure({ long: 'Fa „mic” (fără barré mare)', key: 'F', frets: [-1, -1, 3, 2, 1, 1], fingers: [0, 0, 3, 2, 1, 1], barre: { fret: 1, from: 4, to: 5 } })).parentNode,
        h('p.small.muted', 'Fa „mic” folosește doar corzile 4–1: arătătorul culcat apasă corzile 1 și 2. E o treaptă bună spre barré-ul întreg.')),
      h('div.stage', h('h3', 'Barré mobil: aceeași formă, alt acord'),
        h('div.row', h('span.small', 'Barré pe'), r, lab),
        h('div.row', check('Forma minoră (ridici degetul 2)', false, (v) => { minor = v; paint(); strum(cur().frets, { stagger: 0.03 }); }),
          h('button.btn.primary', { type: 'button', onclick: () => strum(cur().frets, { stagger: 0.035 }) }, '▶ Ascultă'),
          h('button.btn', { type: 'button', onclick: () => arpeggio(cur().frets) }, 'Arpegiat')),
        box,
        h('p.muted.small', 'Numele acordului este nota de pe coarda 6 sub barré: tasta 1 = Fa, 3 = Sol, 5 = La, 7 = Si, 8 = Do.')));
  }
  function demoPiece(el) {
    css();
    el.append(tabPlayer(SONGS[0], { comp: true }),
      h('div.card', h('h3', 'Acordurile piesei'), figures(['C', 'G', 'D7']),
        h('p.small', { html: '<b>Progresia</b> (o căsuță = o măsură de 4 bătăi):<br>| Do | Sol | Do | Do&nbsp;Sol | &nbsp; | Do | Sol | Do | Sol&nbsp;Do |<br>| Sol | Sol&nbsp;Do | Sol | Re7&nbsp;Sol | &nbsp; | Do | Sol | Do | Sol&nbsp;Do |' })));
  }

  /* ================= lecții ================= */
  const lessons = [
    {
      id: 'parti-pozitie', title: 'Chitara și poziția corectă', level: 1, minutes: 6, demo: demoParts,
      html: `<p>Chitara clasică are șase corzi: trei groase, înfășurate în metal (corzile 6, 5, 4) și trei subțiri, din nailon (3, 2, 1). Chitara acustică arată la fel, dar are toate corzile din metal și se cântă adesea cu pana. Tot ce înveți aici se aplică la amândouă.</p>
<h3>Cum stai</h3>
<ul>
<li>Așază-te pe marginea unui scaun fără brațe, cu spatele drept și umerii relaxați.</li>
<li><b>Poziția clasică:</b> chitara se sprijină pe piciorul stâng, ridicat pe un suport de 10–15 cm; gâtul chitarei urcă oblic, cu capul cam la înălțimea umărului.</li>
<li><b>Poziția „folk”:</b> chitara pe piciorul drept, gâtul aproape orizontal. E mai comodă pentru acorduri.</li>
<li>Antebrațul drept se sprijină pe marginea corpului; mâna cade liber deasupra rozetei.</li>
</ul>
<h3>Mâna stângă</h3>
<ul>
<li>Degetul mare stă în spatele gâtului, cam în dreptul degetului mijlociu, fără să strângă.</li>
<li>Degetele apasă cu <b>vârful</b>, rotunjite, <b>imediat lângă bara metalică</b> (spre corp), nu pe ea și nu la mijlocul tastei.</li>
<li>Unghiile mâinii stângi trebuie să fie scurte.</li>
</ul>
<p class="note">La început vârfurile degetelor dor puțin. E normal: 10–15 minute pe zi, în fiecare zi, sunt mai bune decât o oră o dată pe săptămână.</p>`,
    },
    {
      id: 'acordare', title: 'Acordarea chitarei', level: 1, minutes: 7, demo: demoTuner,
      html: `<p>O chitară dezacordată sună fals oricât de corect ai pune degetele, așa că acordezi <b>de fiecare dată</b> înainte să cânți. Acordajul standard, de la coarda cea mai groasă la cea mai subțire:</p>
<table><tr><th>Coarda</th><th>Nota</th><th>Literă</th></tr>
<tr><td>6 (cea mai groasă)</td><td>Mi</td><td>E2</td></tr><tr><td>5</td><td>La</td><td>A2</td></tr><tr><td>4</td><td>Re</td><td>D3</td></tr>
<tr><td>3</td><td>Sol</td><td>G3</td></tr><tr><td>2</td><td>Si</td><td>B3</td></tr><tr><td>1 (cea mai subțire)</td><td>Mi</td><td>E4</td></tr></table>
<h3>Cu tonuri de referință</h3>
<ol><li>Pornește tonul corzii mai jos și ciupește aceeași coardă pe chitara ta.</li>
<li>Dacă nu ești sigur încotro, slăbește întâi coarda (sunetul coboară clar sub ton), apoi strânge încet până ajunge la el. Corzile țin mai bine acordajul când ajungi la notă <b>de jos în sus</b>.</li>
<li>Treci la coarda următoare. La final verifică-le încă o dată pe toate.</li></ol>
<h3>Metoda tastei a 5-a (fără niciun aparat)</h3>
<p>Dacă ai o singură coardă corectă, le poți acorda pe celelalte după ea:</p>
<ul><li>coarda 6 apăsată pe tasta 5 = coarda 5 liberă (La)</li><li>coarda 5 pe tasta 5 = coarda 4 liberă (Re)</li><li>coarda 4 pe tasta 5 = coarda 3 liberă (Sol)</li>
<li>coarda 3 pe <b>tasta 4</b> = coarda 2 liberă (Si) — singura excepție</li><li>coarda 2 pe tasta 5 = coarda 1 liberă (Mi)</li></ul>`,
    },
    {
      id: 'numerotare-tab', title: 'Degete, corzi, taste și tabulatura', level: 1, minutes: 8, demo: demoRead,
      html: `<p>Trei numerotări pe care le vei întâlni peste tot:</p>
<ul>
<li><b>Corzile</b> se numără de la cea subțire: 1 (Mi subțire) … 6 (Mi gros).</li>
<li><b>Tastele</b> se numără de la prăguș spre corp: tasta 1 e cea de lângă cap. „0” înseamnă coardă liberă.</li>
<li><b>Degetele mâinii stângi:</b> 1 arătător, 2 mijlociu, 3 inelar, 4 degetul mic. Degetul mare nu se numerotează.</li>
<li><b>Degetele mâinii drepte</b> au litere, din spaniolă: <b>p</b> (mare), <b>i</b> (arătător), <b>m</b> (mijlociu), <b>a</b> (inelar).</li>
</ul>
<h3>Tabulatura</h3>
<p>Tabulatura (pe scurt „tab”) e un desen al grifului: <b>șase linii = șase corzi</b>. Linia de <b>sus</b> este coarda 1 (cea subțire), linia de <b>jos</b> este coarda 6 — ca și cum ai privi griful de sus, cu chitara în brațe. Cifra scrisă pe o linie îți spune <b>ce tastă apeși</b> pe acea coardă. Se citește de la stânga la dreapta.</p>
<p class="note"><b>Poziția I:</b> când mâna stă la primele taste, regula simplă este „degetul = tasta”: tasta 1 cu degetul 1, tasta 2 cu degetul 2, tasta 3 cu degetul 3.</p>`,
    },
    {
      id: 'prima-melodie', title: 'Prima melodie, pe o singură coardă', level: 1, minutes: 10, demo: demoFirstMelody,
      html: `<p>Începem pe coarda 1, cea mai subțire. Mâna dreaptă ciupește alternând arătătorul și mijlociul (<b>i – m – i – m</b>), ca doi pași; cu pana, lovești în jos.</p>
<h3>Trei note: Mi, Fa, Sol</h3>
<ul><li><b>Mi</b> – coarda liberă (0)</li><li><b>Fa</b> – tasta 1, degetul 1</li><li><b>Sol</b> – tasta 3, degetul 3</li></ul>
<p>Cântă primul exercițiu rar și egal. Ascultă redarea, apoi cântă odată cu ea.</p>
<h3>„Odă bucuriei” pe o coardă</h3>
<p>Prima frază din celebra temă a lui Beethoven se poate cânta pe o singură coardă, cu tastele 0, 2, 4, 5 și 7. Mâna alunecă de-a lungul gâtului: privește tastele și folosește reperele (punctele de la tastele 5 și 7). Cântă totul cu degetul 1 la început, apoi încearcă 4–5–7 cu degetele 1–2–4.</p>
<p class="note">Dacă nota zbârnâie, apasă mai aproape de bara metalică. Dacă sună înfundat, apasă mai ferm, cu vârful degetului.</p>`,
    },
    {
      id: 'acorduri-mim-lam', title: 'Primele acorduri: Mi minor și La minor', level: 1, minutes: 10,
      demo: demoChords(['Em', 'Am'], 'Mi minor: toate cele șase corzi. La minor: de la coarda 5 în jos (coarda 6 nu se cântă).'),
      html: `<p>Un <b>acord</b> înseamnă trei sau mai multe note cântate împreună. Diagrama de acord e griful văzut din față, cu chitara în picioare: liniile verticale sunt corzile (în stânga coarda 6), cele orizontale sunt tastele.</p>
<ul><li>Bulina cu cifră = unde apeși și cu ce deget.</li><li><b>○</b> deasupra = coardă liberă care se cântă.</li><li><b>×</b> deasupra = coardă care <b>nu</b> se cântă.</li></ul>
<h3>Mi minor (Em)</h3>
<p>Degetul 2 pe coarda 5, tasta 2; degetul 3 pe coarda 4, tasta 2. Restul corzilor sunt libere. Tragi cu degetul mare peste toate cele șase corzi.</p>
<h3>La minor (Am)</h3>
<p>Degetul 2 pe coarda 4, tasta 2; degetul 3 pe coarda 3, tasta 2; degetul 1 pe coarda 2, tasta 1. Începi bătaia de la coarda 5.</p>
<p class="note"><b>Verificare:</b> după ce ai pus degetele, ciupește corzile una câte una. Fiecare trebuie să sune curat. Dacă una e mută, de obicei un deget vecin o atinge: arcuiește-l mai mult.</p>`,
    },
    {
      id: 'acorduri-do-sol-re', title: 'Acordurile Do, Sol și Re', level: 1, minutes: 12,
      demo: demoChords(['C', 'G', 'D'], 'Do: fără coarda 6. Re: doar corzile 4–1. Sol: toate cele șase.'),
      html: `<p>Cu Do, Sol și Re (plus Mi minor și La minor) poți acompania sute de cântece.</p>
<h3>Do major (C)</h3>
<p>Degetul 3 pe coarda 5, tasta 3; degetul 2 pe coarda 4, tasta 2; degetul 1 pe coarda 2, tasta 1. Corzile 3 și 1 rămân libere. Degetele stau ca o scară în trepte.</p>
<h3>Sol major (G)</h3>
<p>Degetul 2 pe coarda 6, tasta 3; degetul 1 pe coarda 5, tasta 2; degetul 3 pe coarda 1, tasta 3. Mulți chitariști folosesc și varianta cu degetele 3–2–4, care face mai ușoară trecerea la Do; alege-o pe cea mai comodă.</p>
<h3>Re major (D)</h3>
<p>Un mic triunghi: degetul 1 pe coarda 3, tasta 2; degetul 3 pe coarda 2, tasta 3; degetul 2 pe coarda 1, tasta 2. Se cântă doar corzile 4, 3, 2, 1.</p>
<p class="note">Observă că La minor și Do diferă printr-un singur deget: din La minor muți degetul 3 de pe coarda 3 pe coarda 5, tasta 3.</p>`,
    },
    {
      id: 'acorduri-mi-la-rem', title: 'Acordurile Mi, La și Re minor', level: 1, minutes: 10,
      demo: demoChords(['E', 'A', 'Dm', 'Em', 'Am', 'D'], 'Compară perechile major/minor: Mi – Mi minor, La – La minor, Re – Re minor.'),
      html: `<h3>Mi major (E)</h3>
<p>Pornește de la Mi minor și adaugă degetul 1 pe coarda 3, tasta 1. Aceeași formă ca La minor, mutată cu o coardă mai sus (spre corzile groase).</p>
<h3>La major (A)</h3>
<p>Trei degete la rând pe tasta 2: degetul 1 pe coarda 4, degetul 2 pe coarda 3, degetul 3 pe coarda 2. Coarda 1 trebuie să sune liberă; coarda 6 nu se cântă.</p>
<h3>Re minor (Dm)</h3>
<p>Degetul 2 pe coarda 3, tasta 2; degetul 3 pe coarda 2, tasta 3; degetul 1 pe coarda 1, tasta 1. Doar corzile 4–1.</p>
<h3>Major și minor</h3>
<p>Acordul major sună luminos, cel minor mai trist. Diferența e o singură notă, terța, coborâtă cu o tastă: ascultă Mi și Mi minor unul după altul.</p>`,
    },
    {
      id: 'schimbari', title: 'Schimbarea acordurilor', level: 2, minutes: 12, demo: demoChange,
      html: `<p>Greul la chitară nu e să ții un acord, ci să ajungi la următorul <b>la timp</b>. Câteva reguli care scurtează mult drumul:</p>
<ul>
<li><b>Degetul-pivot:</b> dacă un deget stă pe același loc în ambele acorduri, nu-l ridica. Exemplu: între Do și La minor, degetele 1 și 2 rămân pe loc.</li>
<li><b>Mișcă degetele împreună</b>, ca o ștampilă, nu unul câte unul.</li>
<li><b>Nu te opri din ritm.</b> Mai bine un acord prins pe jumătate, dar la timp, decât unul perfect cu întârziere.</li>
<li><b>Pregătește schimbarea</b> pe ultima bătaie a măsurii: mâna dreaptă continuă, stânga pleacă deja.</li>
</ul>
<h3>Exercițiul de un minut</h3>
<p>Alege două acorduri și numără câte schimbări curate faci într-un minut. Notează numărul și încearcă să-l bați a doua zi. Perechi bune de început: Mi minor ↔ La minor, Do ↔ La minor, Sol ↔ Mi minor, Re ↔ La, Sol ↔ Do.</p>
<p>Mai jos, antrenorul îți arată acordul curent și pe cel care urmează. Începe la 60–70 BPM.</p>`,
    },
    {
      id: 'strumming', title: 'Ritmuri de acompaniament: jos și sus', level: 2, minutes: 12, demo: demoStrum,
      html: `<p>La acompaniament, mâna dreaptă se mișcă precum un pendul: <b>jos</b> pe fiecare bătaie (1, 2, 3, 4) și <b>sus</b> între bătăi (pe „și”). Mâna nu se oprește niciodată; ca să obții un ritm, uneori trece pe lângă corzi fără să le atingă.</p>
<ul>
<li><b>Jos (↓):</b> cu unghia arătătorului sau cu pana, de la corzile groase spre cele subțiri.</li>
<li><b>Sus (↑):</b> mai ușor, atingând doar 3–4 corzi subțiri.</li>
<li>Mișcarea vine din încheietură și antebraț, relaxat, nu din umăr.</li>
</ul>
<h3>Patru ritmuri, în ordine</h3>
<ol><li>Patru bătăi jos, egale.</li><li>Jos–sus pe fiecare bătaie.</li><li>Jos, jos–sus, jos, jos–sus.</li><li>Ritmul clasic „de foc de tabără”: jos, jos–sus, (pauză)–sus, jos–sus.</li></ol>
<p class="note">Învață fiecare ritm întâi pe un singur acord, cu corzile înăbușite dacă vrei (mâna stângă doar le atinge). Abia apoi adaugă schimbările.</p>`,
    },
    {
      id: 'arpegiu', title: 'Arpegiu cu degetele: p-i-m-a', level: 2, minutes: 12, demo: demoPima,
      html: `<p><b>Arpegiu</b> înseamnă să cânți notele unui acord pe rând, nu toate odată. Este felul tipic de a acompania la chitara clasică.</p>
<h3>Poziția mâinii drepte</h3>
<ul>
<li><b>p</b> (degetul mare) are grijă de corzile groase 6, 5 și 4 – cântă basul.</li>
<li><b>i</b> (arătătorul) stă pe coarda 3, <b>m</b> (mijlociul) pe coarda 2, <b>a</b> (inelarul) pe coarda 1.</li>
<li>Încheietura e ușor arcuită, degetele rotunjite; degetul mare stă în fața celorlalte, spre cap, ca să nu se ciocnească.</li>
<li>Degetele ciupesc spre palmă, cu mișcare mică; mâna nu sare.</li>
</ul>
<h3>Ce bas cânți</h3>
<p>Degetul mare cântă de obicei <b>nota care dă numele acordului</b>: coarda 6 pentru Mi și Sol, coarda 5 pentru La și Do, coarda 4 pentru Re.</p>
<p>Ține un acord cu stânga și repetă modelul p-i-m-a până devine egal ca o ploaie. Apoi schimbă acordul fără să oprești mâna dreaptă.</p>`,
    },
    {
      id: 'game', title: 'Gama Do major și pentatonica La minor', level: 2, minutes: 12, demo: demoScales,
      html: `<p>O <b>gamă</b> este un șir de note din care sunt făcute melodiile. Dacă știi gama, știi unde sunt notele „bune”.</p>
<h3>Do major</h3>
<p>Do – Re – Mi – Fa – Sol – La – Si – Do: toate notele fără diezi sau bemoli. În poziția I se cântă cu regula „degetul = tasta”. Pornește de la Do de pe coarda 5, tasta 3:</p>
<ul><li>coarda 5: tasta 3 (Do)</li><li>coarda 4: 0, 2, 3 (Re, Mi, Fa)</li><li>coarda 3: 0, 2 (Sol, La)</li><li>coarda 2: 0, 1 (Si, Do)</li></ul>
<h3>Pentatonica La minor</h3>
<p>Doar cinci note: <b>La – Do – Re – Mi – Sol</b>. Este gama cu care se improvizează în blues, rock și folk, pentru că nicio notă nu sună „greșit” peste acordurile din La minor sau Do major. Are aceleași note ca Do major, fără Fa și Si.</p>
<p>Învaț-o întâi cu corzi libere, apoi în poziția a V-a, unde are forma unei „cutii” pe care o poți muta oriunde pe grif.</p>
<p class="note">Cântă gamele alternând i–m la mâna dreaptă, rar, urcând și coborând, cu metronomul.</p>`,
    },
    {
      id: 'barre-fa', title: 'Acordul Fa și tehnica barré', level: 3, minutes: 12, demo: demoBarre,
      html: `<p><b>Barré</b> înseamnă că arătătorul se culcă peste toate corzile, pe o tastă, ca un prăguș mobil. Fa major e primul acord cu barré pe care îl întâlnești și are faima de „zid” al începătorilor. Se trece cu răbdare, nu cu forță.</p>
<h3>Cum se construiește</h3>
<ol><li>Arătătorul apasă toate cele șase corzi pe tasta 1.</li><li>Degetul 2 pe coarda 3, tasta 2.</li><li>Degetul 3 pe coarda 5, tasta 3; degetul 4 pe coarda 4, tasta 3.</li></ol>
<p>Este de fapt acordul Mi major mutat cu o tastă mai sus, cu arătătorul în locul prăgușului.</p>
<h3>Sfaturi care chiar ajută</h3>
<ul>
<li>Rotește puțin arătătorul spre marginea lui osoasă (dinspre degetul mare), nu apăsa cu partea moale.</li>
<li>Pune-l <b>lipit de bara metalică</b>.</li>
<li>Degetul mare stă jos, la mijlocul gâtului, în dreptul arătătorului.</li>
<li>Cotul aproape de corp; greutatea brațului trage ușor înapoi și ajută apăsarea.</li>
<li>Exersează întâi pe tasta 5 sau 7, unde corzile sunt mai moi, apoi coboară spre tasta 1.</li>
</ul>
<p class="note">Până iese barré-ul, folosește Fa „mic” (corzile 4–1). Sună bine și te lasă să cânți piesele cu Fa de pe acum.</p>`,
    },
    {
      id: 'piesa', title: 'Prima piesă completă: „Odă bucuriei”', level: 3, minutes: 15, demo: demoPiece,
      html: `<p>Tema din finalul Simfoniei a 9-a de Beethoven (1824) are doar cinci note vecine plus un Sol grav, toate în poziția I. O vei cânta în două feluri: <b>melodia</b> și <b>acompaniamentul</b>.</p>
<h3>Melodia</h3>
<ul><li>Coarda 1: Mi (0), Fa (1), Sol (3)</li><li>Coarda 2: Do (1), Re (3)</li><li>Coarda 3: Sol liber (0), la sfârșitul frazei a treia</li></ul>
<p>Piesa are patru fraze de câte patru măsuri: A – A′ – B – A′. Învață câte o frază, apoi leagă-le. Atenție la ritmul de la capătul frazelor: o notă lungă (o bătaie și jumătate), una scurtă, apoi una de două bătăi.</p>
<h3>Acompaniamentul</h3>
<p>Trei acorduri: <b>Do</b>, <b>Sol</b> și <b>Re7</b> (o singură dată, spre finalul frazei a treia). Cântă patru bătăi jos pe măsură; unde sunt două acorduri într-o măsură, fiecare primește două bătăi.</p>
<p>Bifează „Acompaniament” ca să auzi acordurile sub melodie. Apoi debifează „Melodie” și cântă tu melodia peste acorduri — sau invers. Când iese la 96 BPM fără opriri, ai terminat cursul de bază. Felicitări!</p>`,
    },
  ];

  S.register({
    id: ID,
    name: 'Chitară',
    family: 'Coarde',
    tagline: 'De la prima coardă ciupită la acorduri, ritmuri și „Odă bucuriei”.',
    intro: 'Chitară clasică sau acustică, în acordaj standard Mi–La–Re–Sol–Si–Mi. Lecții pas cu pas, grif pe care poți cânta, bibliotecă de acorduri, antrenament și tabulaturi redabile.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'acorduri', label: 'Acorduri', render: renderChords },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'tabulaturi', label: 'Tabulaturi', render: renderTabs },
    ],
    _data: { CH, SONGS, MINI, TYPES, TUNING, SHAPES, parseSong },
  });
})();
