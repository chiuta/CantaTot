/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul „Chitară bas” (4 corzi, Mi–La–Re–Sol). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date de bază ================= */
  const STR = [28, 33, 38, 43];                 // E1 A1 D2 G2 (index 0 = coarda cea mai groasă)
  const STR_RO = ['Mi', 'La', 'Re', 'Sol'];
  const STR_IDX = { E: 0, A: 1, D: 2, G: 3 };
  const FRETS = 12;
  const RO_SHARP = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const TONICS = ['Do', 'Do♯ / Re♭', 'Re', 'Re♯ / Mi♭', 'Mi', 'Fa', 'Fa♯ / Sol♭', 'Sol', 'Sol♯ / La♭', 'La', 'La♯ / Si♭', 'Si'];
  const NATURAL = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1];
  const pcOf = (m) => ((m % 12) + 12) % 12;

  const SCALES = {
    major: { name: 'Gama majoră', iv: [0, 2, 4, 5, 7, 9, 11], deg: ['1', '2', '3', '4', '5', '6', '7'], win: [-1, 2], flats: [5, 10, 3, 8, 1],
      tip: 'Pornește cu degetul 2 (mijlociu) pe tonică. Tot tiparul încape în patru taste: câte un deget pe fiecare tastă.' },
    minor: { name: 'Gama minoră naturală', iv: [0, 2, 3, 5, 7, 8, 10], deg: ['1', '2', '♭3', '4', '5', '♭6', '♭7'], win: [0, 3], flats: [2, 7, 0, 5, 10, 3],
      tip: 'Pornește cu degetul 1 (arătător) pe tonică. Degetul 4 (mic) ia nota aflată la trei taste distanță.' },
    pentm: { name: 'Pentatonica minoră', iv: [0, 3, 5, 7, 10], deg: ['1', '♭3', '4', '5', '♭7'], win: [0, 3], flats: [2, 7, 0, 5, 10, 3],
      tip: 'Pornește cu degetul 1 pe tonică. Doar două note pe coardă: tiparul preferat pentru rock, funk și blues.' },
    blues: { name: 'Gama de blues', iv: [0, 3, 5, 6, 7, 10], deg: ['1', '♭3', '4', '♭5', '5', '♭7'], win: [0, 3], flats: [2, 7, 0, 5, 10, 3],
      tip: 'Este pentatonica minoră plus „nota albastră” (♭5). Folosește ♭5 în trecere, între 4 și 5, nu te opri pe ea.' },
  };
  function noteName(midi, tonicPc, type) {
    const pc = pcOf(midi);
    if (tonicPc == null) return RO_SHARP[pc];
    const sc = SCALES[type];
    if (type === 'blues' && pcOf(pc - tonicPc) === 6) return RO_FLAT[pc];
    return (sc.flats.includes(tonicPc) ? RO_FLAT : RO_SHARP)[pc];
  }
  // Poziția (fereastra de taste) în care încape tiparul de o octavă, cu tonica pe coarda Mi sau La.
  function boxFor(pc, type) {
    const [a, b] = SCALES[type].win;
    let r = pcOf(pc - 4);
    if (r + a >= 0 && r + b <= FRETS) return { s: 0, r, lo: r + a, hi: r + b };
    r = pcOf(pc - 9);
    return { s: 1, r, lo: r + a, hi: r + b };
  }

  /* ================= sunet ================= */
  // Coardă de bas: Karplus-Strong întunecat + fundamentală triunghiulară + puțină octavă (pentru difuzoare mici).
  function bass(midi, o = {}) {
    const f = M.freq(midi), t = Math.max(o.when || 0, A.now()), dur = o.dur || 1.2, g = o.gain == null ? 0.55 : o.gain;
    const p = A.pluck(f, { when: t, dur: 1.6, gain: g, bright: 0.2 });
    p.stop(t + dur);
    const a = A.tone(f, { type: 'triangle', when: t, dur, gain: g * 0.42, attack: 0.006, decay: 0.6, sustain: 0.3, release: 0.09, cutoff: 700 });
    const b = A.tone(f * 2, { type: 'sine', when: t, dur: Math.min(dur, 0.9), gain: g * 0.14, attack: 0.006, decay: 0.35, sustain: 0.15, release: 0.08 });
    return { stop() { try { p.stop(); a.setGain(0); b.setGain(0); } catch (e) {} } };
  }
  function deadNote(midi, t) {
    A.noise({ when: t, dur: 0.05, gain: 0.3, filter: 'lowpass', freq: 600 });
    A.tone(M.freq(midi), { type: 'triangle', when: t, dur: 0.03, gain: 0.2, attack: 0.003, release: 0.03, cutoff: 500 });
  }
  const DR = {
    kick(t, g = 1) {
      A.tone(50, { when: t, glideFrom: 160, dur: 0.1, gain: 0.75 * g, attack: 0.002, release: 0.12 });
      A.tone(100, { type: 'triangle', when: t, glideFrom: 240, dur: 0.05, gain: 0.25 * g, attack: 0.002, release: 0.06 });
      A.noise({ when: t, dur: 0.02, gain: 0.12 * g, filter: 'lowpass', freq: 1500 });
    },
    snare(t, g = 1) {
      A.noise({ when: t, dur: 0.17, gain: 0.34 * g, filter: 'bandpass', freq: 2300, q: 0.6 });
      A.tone(190, { type: 'triangle', when: t, glideFrom: 260, dur: 0.06, gain: 0.22 * g, attack: 0.002, release: 0.06 });
    },
    rim(t, g = 1) {
      A.tone(830, { type: 'square', when: t, dur: 0.02, gain: 0.12 * g, attack: 0.001, release: 0.03, cutoff: 3000 });
      A.noise({ when: t, dur: 0.03, gain: 0.14 * g, filter: 'bandpass', freq: 1700, q: 2 });
    },
    hat(t, g = 1, open) { A.noise({ when: t, dur: open ? 0.22 : 0.04, gain: 0.11 * g, filter: 'highpass', freq: 7500 }); },
  };
  function drumStep(d, i, t) {
    if (!d) return;
    const on = (row) => row && row[i] && row[i] !== '.';
    if (on(d.k)) DR.kick(t);
    if (on(d.s)) DR.snare(t);
    if (on(d.r)) DR.rim(t);
    if (on(d.h)) DR.hat(t, d.h[i] === 'X' ? 1.5 : 1, d.h[i] === 'o');
  }
  // Acord de acompaniament, dedus din numele românesc („La m”, „Mi7”, „Do maj7”).
  const ROOT_PC = { Do: 0, Re: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 };
  const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };
  function chordNotes(label) {
    const m = /^(Do|Re|Mi|Fa|Sol|La|Si)(♯|♭)?\s*(m7|maj7|m|7)?$/.exec(label || '');
    if (!m) return null;
    let base = 48 + pcOf(ROOT_PC[m[1]] + (m[2] === '♯' ? 1 : m[2] === '♭' ? -1 : 0));
    if (base < 52) base += 12;
    return QUAL[m[3] || ''].map((i) => base + i);
  }
  function pad(notes, t, dur, g) {
    notes.forEach((n) => A.tone(M.freq(n), { partials: [1, 0.35, 0.18, 0.06], when: t, dur, gain: g || 0.045, attack: 0.02, decay: 0.5, sustain: 0.7, release: 0.12, cutoff: 2200 }));
  }

  /* ================= mici ajutoare de UI ================= */
  function toggle(label, on, fn) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!on), onclick() { on = !on; b.setAttribute('aria-pressed', String(on)); fn(on); } }, label);
    return b;
  }
  function choice(opts, cur, fn, aria) {
    const box = h('div.bas-seg', { role: 'group', 'aria-label': aria || null });
    opts.forEach(([v, label]) => box.append(h('button.btn', { type: 'button', 'aria-pressed': String(v === cur), onclick() {
      [...box.children].forEach((c) => c.setAttribute('aria-pressed', 'false')); this.setAttribute('aria-pressed', 'true'); fn(v);
    } }, label)));
    return box;
  }
  function select(label, opts, cur, fn) {
    const s = h('select', { onchange() { fn(s.value); } });
    opts.forEach(([v, t]) => s.append(h('option', { value: String(v), selected: String(v) === String(cur) }, t)));
    return h('label.field', label, s);
  }
  function tempo(bpm, fn, min, max) {
    const lab = h('span.num.bas-bpm', bpm + ' BPM');
    const r = h('input', { type: 'range', min: min || 50, max: max || 190, value: bpm, 'aria-label': 'Tempo', oninput() { lab.textContent = r.value + ' BPM'; fn(+r.value); } });
    return h('label.bas-tempo', h('span', 'Tempo'), r, lab);
  }
  // Un singur lucru cântă la un moment dat.
  let active = null;
  function claim(m) { if (active && active !== m && active.running) active.stop(); active = m; }

  /* ================= grif interactiv ================= */
  function fretboard(o = {}) {
    const grid = h('div.bas-fb'), cells = [], ringing = [null, null, null, null];
    function press(s, f) {
      const midi = STR[s] + f;
      if (ringing[s]) ringing[s].stop();
      ringing[s] = bass(midi, { dur: 1.4 });
      fb.flash(s, f);
      if (o.onPress) o.onPress(s, f, midi);
    }
    for (let s = 3; s >= 0; s--) {
      grid.append(h('span.bas-fb-lab', STR_RO[s]));
      cells[s] = [];
      for (let f = 0; f <= FRETS; f++) {
        const dot = h('span.bas-dot');
        const b = h('button.bas-cell.bas-s' + s + (f === 0 ? '.bas-open' : ''), { type: 'button',
          'aria-label': 'Coarda ' + STR_RO[s] + ', ' + (f === 0 ? 'liberă' : 'tasta ' + f),
          onpointerdown() { press(s, f); }, onclick(e) { if (e.detail === 0) press(s, f); } }, dot);
        cells[s][f] = { b, dot };
        grid.append(b);
      }
    }
    grid.append(h('span.bas-fb-lab'));
    for (let f = 0; f <= FRETS; f++) grid.append(h('span.bas-fb-num.num' + ([3, 5, 7, 9, 12].includes(f) ? '.bas-mk' : ''), String(f)));
    const fb = {
      el: h('div.scroll-x.bas-fb-wrap', grid), press,
      mark(fn) {
        for (let s = 0; s < 4; s++) for (let f = 0; f <= FRETS; f++) {
          const m = fn ? fn(s, f, STR[s] + f) : null, c = cells[s][f];
          c.dot.className = 'bas-dot' + (m ? ' bas-on ' + (m.cls || '') : '');
          c.dot.textContent = m ? m.label : '';
        }
      },
      flash(s, f) {
        const c = cells[s] && cells[s][f]; if (!c || !c.b.animate) return;
        c.b.animate([{ boxShadow: 'inset 0 0 0 40px rgba(224,164,67,.6)' }, { boxShadow: 'inset 0 0 0 40px rgba(224,164,67,0)' }], { duration: 380 });
      },
      reveal(s, f) { const c = cells[s][f].b; if (c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); },
    };
    return fb;
  }

  /* ================= linii de bas: parsare, tabulatură, redare ================= */
  // spec: { sub (pași pe timp), unit (pași pe simbol), bpm, gate, drums:{k,s,h,r}, bars:[[acord, 'E3 - . A5 …']] }
  // simboluri: E3 = coarda Mi tasta 3 · '-' = ține nota · '.' = pauză · Ex = notă înăbușită („moartă”)
  function parse(spec) {
    const sub = spec.sub || 2, unit = spec.unit || 1, barSteps = 4 * sub, at = {}, notes = [], bars = [];
    let last = null;
    spec.bars.forEach((b, bi) => {
      const toks = b[1].trim().split(/\s+/);
      if (toks.length * unit !== barSteps) throw new Error('Măsură greșită: ' + b[1]);
      bars.push({ chord: b[0], pad: chordNotes(b[0]) });
      toks.forEach((tk, i) => {
        const step = bi * barSteps + i * unit;
        if (tk === '-') { if (last) last.len += unit; return; }
        if (tk === '.') { last = null; return; }
        const m = /^([EADG])(\d+|x)$/.exec(tk);
        if (!m) throw new Error('Simbol necunoscut: ' + tk);
        const s = STR_IDX[m[1]], dead = m[2] === 'x', f = dead ? 0 : +m[2];
        last = { step, s, f, dead, len: unit, midi: STR[s] + f };
        notes.push(last); at[step] = last;
      });
    });
    return { spec, sub, barSteps, bars, at, notes, total: bars.length * barSteps };
  }
  function countLabel(sub, i) {
    const beat = Math.floor(i / sub) + 1, k = i % sub;
    if (k === 0) return String(beat);
    if (sub === 2) return 'și';
    if (sub === 4) return ['', 'e', 'și', 'a'][k];
    return '·';
  }
  function tabView(P, o = {}) {
    const el = h('div.bas-tab'), curs = [], n = P.barSteps;
    const cw = (P.spec.unit || 1) > 1 ? 10 : n <= 4 ? 44 : n <= 8 ? 26 : 20, basis = 30 + n * cw;
    const kick = o.showKick && P.spec.drums && P.spec.drums.k;
    let alt = 0;
    P.bars.forEach((bar, bi) => {
      const g = h('div.bas-bar', { style: { gridTemplateColumns: '30px repeat(' + n + ', minmax(0, 1fr))', flexBasis: basis + 'px', maxWidth: Math.round(basis * 1.5) + 'px' } });
      g.append(h('div.bas-chord', bar.chord || ' '));
      for (let s = 3; s >= 0; s--) {
        g.append(h('span.bas-sl', STR_RO[s]));
        for (let i = 0; i < n; i++) {
          const nt = P.at[bi * n + i], c = h('span.bas-c' + (i === n - 1 ? '.bas-end' : ''));
          if (nt && nt.s === s) c.append(h('b', nt.dead ? '×' : String(nt.f)));
          g.append(c);
        }
      }
      if (kick) {
        g.append(h('span.bas-sl.bas-kl', { title: 'Toba mare' }, 'T.m.'));
        for (let i = 0; i < n; i++) g.append(h('span.bas-k', kick[i] !== '.' ? h('i') : null));
      }
      g.append(h('span.bas-sl'));
      for (let i = 0; i < n; i++) g.append(h('span.bas-n' + (i % P.sub === 0 ? '.bas-beat' : ''), countLabel(P.sub, i)));
      if (o.alt) {
        g.append(h('span.bas-sl', { title: 'Mâna dreaptă' }, 'm.d.'));
        for (let i = 0; i < n; i++) { const nt = P.at[bi * n + i]; g.append(h('span.bas-n.bas-fing', nt ? (alt++ % 2 ? 'm' : 'i') : '')); }
      }
      const cur = h('i.bas-cur', { style: { width: 'calc((100% - 30px) / ' + n + ')' } });
      g.append(cur); curs.push(cur); el.append(g);
    });
    let shown = -1;
    return {
      el,
      cursor(step) {
        const bi = step < 0 ? -1 : Math.floor(step / n);
        if (shown >= 0 && shown !== bi) curs[shown].style.display = 'none';
        shown = bi;
        if (bi < 0) return;
        const c = curs[bi]; c.style.display = 'block';
        c.style.left = 'calc(30px + (100% - 30px) * ' + (step % n) + ' / ' + n + ')';
      },
    };
  }
  // Player complet: tabulatură cu cursor + tobe + acorduri, în buclă.
  function playerUI(spec, o = {}) {
    const P = parse(spec);
    const st = { bass: true, drums: true, pad: o.pad !== false, ring: false };
    const tab = tabView(P, o);
    const fb = o.board ? fretboard() : null;
    if (fb) {
      const used = {}; P.notes.forEach((nt) => { if (!nt.dead) used[nt.s + ':' + nt.f] = 1; });
      fb.mark((s, f, midi) => (used[s + ':' + f] ? { label: RO_SHARP[pcOf(midi)], cls: 'bas-scale' } : null));
    }
    const hasPad = P.bars.some((b) => b.pad);
    const btn = h('button.btn.primary', { type: 'button', onclick() { if (!m.running) claim(m); const on = m.toggle(); btn.textContent = on ? 'Oprește' : 'Redă în buclă'; } }, 'Redă în buclă');
    const m = S.metronome({
      bpm: spec.bpm || 100, steps: P.total, stepsPerBeat: P.sub, click: false,
      onSchedule(step, t) {
        const sd = 60 / m.bpm / P.sub, i = step % P.barSteps;
        if (st.drums) drumStep(spec.drums, i, t);
        const bar = P.bars[Math.floor(step / P.barSteps)];
        if (st.pad && bar.pad) {
          if (spec.stab) { if (spec.stab.includes(i)) pad(bar.pad, t, sd * 0.45, 0.06); }
          else if (i === 0) pad(bar.pad, t, P.barSteps * sd * 0.96);
        }
        const nt = P.at[step];
        if (nt && st.bass) {
          if (nt.dead) deadNote(nt.midi, t);
          else bass(nt.midi, { when: t, dur: st.ring ? 2.6 : Math.max(0.08, nt.len * sd * (spec.gate || 0.92)), gain: 0.6 });
        }
      },
      onStep(step) { tab.cursor(step); const nt = P.at[step]; if (fb && nt && !nt.dead && st.bass) fb.flash(nt.s, nt.f); },
      onStop() { tab.cursor(-1); btn.textContent = 'Redă în buclă'; },
    });
    const controls = h('div.row.bas-controls', btn, tempo(m.bpm, (v) => { m.bpm = v; }),
      toggle('Bas', true, (v) => { st.bass = v; }), toggle('Tobe', true, (v) => { st.drums = v; }),
      hasPad && toggle('Acorduri', st.pad, (v) => { st.pad = v; }));
    const el = h('div.stage', o.title && h('h3', o.title), tab.el, fb && fb.el, controls, o.note && h('p.muted.small', o.note));
    return { el, st, controls, metro: m };
  }

  /* ================= biblioteca de linii ================= */
  const rep = (tok, k) => Array(k).fill(tok).join(' ');
  const LINES = [
    { id: 'rock', name: 'Rock pe optimi', key: 'La minor', bpm: 120, sub: 2, gate: 0.88,
      drums: { k: 'x...xx..', s: '..x...x.', h: 'xxxxxxxx' },
      about: 'Opt optimi egale pe fundamentala fiecărui acord. Toată greutatea stă în egalitate: fiecare notă la fel de tare și la fel de lungă. Ultima notă (Sol♯) urcă un semiton spre La și readuce bucla la început.',
      bars: [['La m', rep('E5', 8)], ['Fa', rep('E1', 8)], ['Do', rep('A3', 8)], ['Sol', rep('E3', 7) + ' E4']] },
    { id: 'country', name: 'Country: fundamentală–cvintă', key: 'Sol major', bpm: 104, sub: 2, gate: 0.8,
      drums: { k: 'x...x...', s: '..x...x.', h: 'xxxxxxxx' },
      about: 'Fundamentala pe timpul 1 și cvinta pe timpul 3, cu pauze între ele („bum – cic”). La Do și Re cvinta este luată dedesubt, pe aceeași tastă a corzii Mi. Măsurile 2 și 6 leagă acordurile cu câte un mic mers din treaptă în treaptă.',
      bars: [['Sol', 'E3 - . . A5 - . .'], ['Sol', 'E3 - . . E5 - A2 -'], ['Do', 'A3 - . . E3 - . .'], ['Do', 'A3 - . . E3 - . .'],
        ['Re', 'A5 - . . E5 - . .'], ['Re', 'A5 - . . A2 - E5 -'], ['Sol', 'E3 - . . A5 - . .'], ['Sol', 'E3 - . . A5 - . .']] },
    { id: 'reggae', name: 'Reggae „one drop”', key: 'La minor', bpm: 138, sub: 2, gate: 0.85, stab: [2, 6],
      drums: { k: '....x...', r: '....x...', h: 'xxxxxxxx' },
      about: 'În reggae basul este vocea principală: rotund, greu și cu mult aer. Toba mare cade pe timpul 3 („one drop”), iar acordurile scurte pe 2 și 4. Lasă pauzele să respire: liniștea face parte din linie.',
      bars: [['La m', 'E5 - . E5 A3 . A7 .'], ['Re m', 'A5 - . A5 D3 . D7 .'], ['La m', 'E5 - . E5 A3 . A7 .'], ['Mi m', 'A7 - . A7 D5 . A7 .']] },
    { id: 'funk', name: 'Funk simplu în Mi', key: 'Mi (acord Mi7)', bpm: 96, sub: 4, gate: 0.7,
      drums: { k: 'x..x......x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      about: 'Funk-ul trăiește pe „unu”: prima notă a măsurii, apăsată și sigură. Restul sunt note scurte, pe șaisprezecimi, cu octava (Re, tasta 2) și septima (Re liber). × înseamnă notă înăbușită: mâna stângă doar atinge coarda.',
      bars: [['Mi7', 'E0 - . E0 . . D2 . . D2 . D0 D2 . Ax .'], ['Mi7', 'E0 - . E0 . . D2 . . . E3 . E5 . A2 .']] },
    { id: 'blues', name: 'Blues walking în La', key: 'La (blues în 12 măsuri)', bpm: 104, sub: 3, unit: 3, gate: 0.95,
      drums: { k: 'x.....x.....', s: '...x.....x..', h: 'x.xx.xx.xx.x' },
      about: 'O notă pe fiecare timp, „la plimbare” prin notele acordului: fundamentală, terță, cvintă, sextă. Același tipar se mută de pe coarda La (La7) pe Re (Re7) și pe Mi (Mi7). Ritmul de tobe este shuffle, legănat în triolete.',
      bars: [['La7', 'A0 A4 D2 D4'], ['Re7', 'D0 D4 G2 G4'], ['La7', 'A0 A4 D2 D4'], ['La7', 'G0 D4 D2 A4'],
        ['Re7', 'D0 D4 G2 G4'], ['Re7', 'G5 G4 G2 D4'], ['La7', 'A0 A4 D2 D4'], ['La7', 'G0 D4 D2 A4'],
        ['Mi7', 'E0 E4 A2 A4'], ['Re7', 'D0 D4 G2 D4'], ['La7', 'A0 A4 D2 D4'], ['Mi7', 'E0 E4 A2 E4']] },
    { id: 'disco', name: 'Disco pe octave', key: 'Re minor', bpm: 118, sub: 2, gate: 0.55,
      drums: { k: 'x.x.x.x.', s: '..x...x.', h: '.o.o.o.o' },
      about: 'Fundamentala pe timp, octava pe „și”. Mâna stângă ține forma de octavă (două corzi mai sus, două taste mai sus) și doar o mută de la acord la acord. Notele sunt scurte, săltate, iar toba mare bate pe toți cei patru timpi.',
      bars: [['Re m', rep('A5 G7', 4)], ['Sol', rep('E3 D5', 4)], ['Do', rep('A3 G5', 4)], ['La m', rep('E5 D7', 4)]] },
    { id: 'balada', name: 'Baladă pop', key: 'Do major', bpm: 72, sub: 2, gate: 0.97,
      drums: { k: 'x..xx...', s: '..x...x.', h: 'xxxxxxxx' },
      about: 'Note lungi, ținute până la capăt, pe ritmul tobei mari: 1, „și” de după 2 și 3. Notele de trecere de la sfârșitul măsurilor (Si, Sol) conduc din treaptă în treaptă spre acordul următor.',
      bars: [['Do', 'A3 - - A3 A3 - - A2'], ['Sol', 'E3 - - E3 E3 - - -'], ['La m', 'E5 - - E5 E5 - E3 -'], ['Fa', 'E1 - - E1 E1 - E3 A2']] },
    { id: 'bossa', name: 'Bossa nova', key: 'Do major', bpm: 128, sub: 2, gate: 0.9,
      drums: { k: 'x..xx..x', r: 'x..x..x.', h: 'xxxxxxxx' },
      about: 'Ritmul clasic de bossa: fundamentală lungă, repetată anticipat cu o optime înainte de timpul 3, apoi cvinta, repetată și ea anticipat. La Re m7 și Do maj7 cvinta e luată dedesubt. Cântă moale, aproape de grif, pentru un sunet cald.',
      bars: [['La m7', 'E5 - - E5 A7 - - A7'], ['Re m7', 'A5 - - A5 E5 - - E5'], ['Sol7', 'E3 - - E3 A5 - - A5'], ['Do maj7', 'A3 - - A3 E3 - - E3']] },
  ];
  const lineById = (id) => LINES.find((l) => l.id === id);

  /* linii folosite doar în lecții */
  const L = {
    degete: { bpm: 72, sub: 1, gate: 0.9, drums: { k: 'x.x.', s: '.x.x', h: 'xxxx' },
      bars: [['Coarda Mi', 'E5 E6 E7 E8'], ['Coarda La', 'A5 A6 A7 A8'], ['Coarda Re', 'D5 D6 D7 D8'], ['Coarda Sol', 'G5 G6 G7 G8']] },
    alternare: { bpm: 80, sub: 2, gate: 0.85, drums: { k: 'x...x...', s: '..x...x.', h: 'x.x.x.x.' },
      bars: [['Coarda Mi', rep('E0', 8)], ['Coarda La', rep('A0', 8)], ['Coarda Re', rep('D0', 8)], ['Coarda Sol', rep('G0', 8)]] },
    tab: { bpm: 92, sub: 2, gate: 0.9, drums: { k: 'x...x...', s: '..x...x.', h: 'x.x.x.x.' },
      bars: [['Mi m', 'E0 - E0 E3 A0 - A2 -'], ['Mi m', 'D0 - A2 A0 E3 - E0 -'], ['Mi m', 'E0 - E0 E3 A0 - A2 D0'], ['Mi m', 'D2 - D0 A2 E0 - - -']] },
    fund: { bpm: 84, sub: 1, gate: 0.97, drums: { k: 'x.x.', s: '.x.x', h: 'xxxx' },
      bars: [['Sol', 'E3 - - -'], ['Mi m', 'E0 - - -'], ['Do', 'A3 - - -'], ['Re', 'A5 - - -']] },
    cvinta: { bpm: 92, sub: 1, gate: 0.9, drums: { k: 'x.x.', s: '.x.x', h: 'xxxx' },
      bars: [['Sol', 'E3 - A5 -'], ['Do', 'A3 - D5 -'], ['Re', 'A5 - D7 -'], ['Sol', 'E3 - A5 E3']] },
    octava: { bpm: 96, sub: 1, gate: 0.75, drums: { k: 'xxxx', s: '.x.x', h: 'xxxx' },
      bars: [['La m', 'E5 D7 E5 D7'], ['Fa', 'E1 D3 E1 D3'], ['Do', 'A3 G5 A3 G5'], ['Sol', 'E3 D5 E3 D5']] },
    optimi: { bpm: 88, sub: 2, gate: 0.88, drums: { k: 'x...x...', s: '..x...x.', h: 'xxxxxxxx' },
      bars: [['La', rep('E5', 8)], ['Fa♯ m', rep('E2', 8)], ['Re', rep('A5', 8)], ['Mi', rep('A7', 8)]] },
    mute: { bpm: 92, sub: 2, gate: 0.6, drums: { k: 'x...x...', s: '..x...x.', h: 'xxxxxxxx' },
      bars: [['Sol', 'E3 . A5 . D5 . A5 .'], ['Do', 'A3 . D5 . G5 . D5 .'], ['Sol', 'E3 Ex A5 Ax D5 Dx A5 Ax'], ['Do', 'A3 Ax D5 Dx G5 Gx D5 .']] },
    lock: [
      { name: 'Toba mare pe 1 și 3', bpm: 92, sub: 2, gate: 0.85, drums: { k: 'x...x...', s: '..x...x.', h: 'xxxxxxxx' },
        bars: [['La m', 'E5 - . . E5 - . .'], ['Fa', 'E1 - . . E1 - . .']] },
      { name: '1, „și” după 2, 3', bpm: 92, sub: 2, gate: 0.85, drums: { k: 'x..xx...', s: '..x...x.', h: 'xxxxxxxx' },
        bars: [['La m', 'E5 - . E5 E5 - . .'], ['Fa', 'E1 - . E1 E1 - . .']] },
      { name: '1, 3 și „și” după 3', bpm: 92, sub: 2, gate: 0.85, drums: { k: 'x...xx..', s: '..x...x.', h: 'xxxxxxxx' },
        bars: [['La m', 'E5 - . . E5 E5 . .'], ['Fa', 'E1 - . . E1 E1 . .']] },
    ],
  };

  /* ================= explorator de game ================= */
  function scaleExplorer(el, o = {}) {
    const st = { pc: o.pc == null ? 9 : o.pc, type: o.type || 'pentm', view: 'box', lab: 'note' };
    const types = o.types || ['major', 'minor', 'pentm', 'blues'];
    const info = h('div.col.bas-info');
    const fb = fretboard();
    let seq = [];
    const playBtn = h('button.btn.primary', { type: 'button', onclick() { if (m.running) { m.stop(); return; } claim(m); m.steps = seq.length + 1; m.start(); playBtn.textContent = 'Oprește'; } }, 'Redă gama');
    const m = S.metronome({ bpm: 96, steps: 16, stepsPerBeat: 2, click: false,
      onSchedule(step, t) { const n = seq[step]; if (n) bass(STR[n.s] + n.f, { when: t, dur: 0.42, gain: 0.6 }); },
      onStep(step) { const n = seq[step]; if (n) fb.flash(n.s, n.f); else m.stop(); },
      onStop() { playBtn.textContent = 'Redă gama'; } });
    function update() {
      if (m.running) m.stop();
      const sc = SCALES[st.type], box = boxFor(st.pc, st.type), root = STR[box.s] + box.r;
      const inScale = (midi) => sc.iv.indexOf(pcOf(midi - st.pc));
      fb.mark((s, f, midi) => {
        const d = inScale(midi); if (d < 0) return null;
        const inBox = f >= box.lo && f <= box.hi;
        if (st.view === 'box' && !inBox) return null;
        let label = st.lab === 'deg' ? sc.deg[d] : noteName(midi, st.pc, st.type);
        if (st.lab === 'fing') label = st.view === 'box' ? String(box.lo === 0 ? f : f - box.lo + 1) : sc.deg[d];
        return { label, cls: d === 0 ? 'bas-root' : 'bas-scale' };
      });
      // o octavă în sus și înapoi, în poziție
      const up = [];
      sc.iv.concat(12).forEach((iv) => { const midi = root + iv; for (let s = 0; s < 4; s++) { const f = midi - STR[s]; if (f >= box.lo && f <= box.hi) { up.push({ s, f }); break; } } });
      seq = up.concat(up.slice(0, -1).reverse());
      const names = sc.iv.map((iv) => noteName(st.pc + iv, st.pc, st.type));
      const steps = sc.iv.map((iv, i) => (i + 1 < sc.iv.length ? sc.iv[i + 1] : 12) - iv).map((d) => (d === 1 ? 'S' : d === 2 ? 'T' : 'T+S')).join(' – ');
      info.replaceChildren(
        h('p', h('strong', sc.name + ' de ' + names[0] + ': '), names.join(' – ') + ' – ' + names[0]),
        h('p.muted.small', 'Distanțe: ' + steps + ' (T = ton, două taste; S = semiton, o tastă). Trepte: ' + sc.deg.join(' ') + '.'),
        h('p.muted.small', 'Tiparul are tonica pe coarda ' + STR_RO[box.s] + ', ' + (box.r === 0 ? 'liberă' : 'tasta ' + box.r) + (box.lo === 0 ? ' (poziție deschisă, cu corzi libere)' : ', tastele ' + box.lo + '–' + box.hi) + '. ' + sc.tip));
      fb.reveal(box.s, Math.min(FRETS, box.r + 1));
    }
    el.append(h('div.stage',
      h('div.row',
        select('Tonica', TONICS.map((t, i) => [i, t]), st.pc, (v) => { st.pc = +v; update(); }),
        select('Gama', types.map((t) => [t, SCALES[t].name]), st.type, (v) => { st.type = v; update(); }),
        h('div.field', 'Afișare', choice([['box', 'Tipar într-o poziție'], ['all', 'Tot griful']], st.view, (v) => { st.view = v; update(); }, 'Afișare')),
        h('div.field', 'Pe buline', choice([['note', 'Note'], ['deg', 'Trepte'], ['fing', 'Degete']], st.lab, (v) => { st.lab = v; update(); }, 'Etichete'))),
      fb.el,
      h('div.row', playBtn, h('span.muted.small', 'Bulina aurie este tonica. Apasă orice tastă ca să o auzi.')),
      info));
    update();
  }

  /* ================= tabul „Cântă” ================= */
  const KEY_ROWS = ['zxcvbnm,./', "asdfghjkl;'", 'qwertyuiop[]', '1234567890-='];
  function renderPlay(el) {
    const st = { lab: 'all', pc: 9, type: 'none' };
    const now = h('p.bas-now', { 'aria-live': 'polite' }, 'Apasă o tastă de pe grif.');
    const fb = fretboard({ onPress(s, f, midi) {
      now.replaceChildren(h('strong', noteName(midi, st.type === 'none' ? null : st.pc, st.type) + ' (' + M.name(midi) + ')'), ' — coarda ' + STR_RO[s] + ', ' + (f === 0 ? 'liberă' : 'tasta ' + f) + ' · ' + M.freq(midi).toFixed(1) + ' Hz');
    } });
    function update() {
      const sc = st.type === 'none' ? null : SCALES[st.type];
      fb.mark((s, f, midi) => {
        const d = sc ? sc.iv.indexOf(pcOf(midi - st.pc)) : -1;
        const label = noteName(midi, sc ? st.pc : null, st.type);
        if (d >= 0) return { label, cls: d === 0 ? 'bas-root' : 'bas-scale' };
        if (st.lab === 'none' || (st.lab === 'nat' && !NATURAL[pcOf(midi)])) return null;
        return { label, cls: 'bas-dim' };
      });
    }
    // tobe de acompaniament
    const kit = { k: 'x...xx..', s: '..x...x.', h: 'xxxxxxxx' };
    const jam = S.metronome({ bpm: 96, steps: 8, stepsPerBeat: 2, click: false, onSchedule(step, t) { drumStep(kit, step, t); }, onStop() { jamBtn.textContent = 'Pornește tobele'; jamBtn.setAttribute('aria-pressed', 'false'); } });
    const jamBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick() { if (!jam.running) claim(jam); const on = jam.toggle(); jamBtn.textContent = on ? 'Oprește tobele' : 'Pornește tobele'; jamBtn.setAttribute('aria-pressed', String(on)); } }, 'Pornește tobele');
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      for (let s = 0; s < 4; s++) { const f = KEY_ROWS[s].indexOf(k); if (f >= 0 && k.length === 1) { e.preventDefault(); fb.press(s, f); return; } }
    };
    document.addEventListener('keydown', onKey);
    S.onLeave(() => document.removeEventListener('keydown', onKey));
    el.append(
      h('div.stage',
        h('div.row',
          h('div.field', 'Numele notelor', choice([['all', 'Toate'], ['nat', 'Fără alterații'], ['none', 'Ascunse']], st.lab, (v) => { st.lab = v; update(); }, 'Numele notelor')),
          select('Evidențiază gama', [['none', 'Niciuna']].concat(Object.keys(SCALES).map((k) => [k, SCALES[k].name])), st.type, (v) => { st.type = v; update(); }),
          select('Tonica', TONICS.map((t, i) => [i, t]), st.pc, (v) => { st.pc = +v; update(); })),
        fb.el, now,
        h('div.row', jamBtn, tempo(96, (v) => { jam.bpm = v; }, 60, 160), h('span.muted.small', 'Cântă peste tobe: încearcă să nimerești toba mare.'))),
      h('div.grid',
        h('div.card', h('h3', 'Cum citești griful'),
          h('p.small', 'Coarda Mi, cea mai groasă, este jos, exact ca în tabulatură. Coloana 0 este coarda liberă, iar fiecare tastă urcă nota cu un semiton. La tasta 12 regăsești numele corzii libere, cu o octavă mai sus.'),
          h('p.small.muted', 'Tasta 5 de pe o coardă dă aceeași notă ca următoarea coardă liberă: Mi tasta 5 = La, La tasta 5 = Re, Re tasta 5 = Sol.')),
        h('div.card', h('h3', 'De la tastatură'),
          h('p.small', { html: 'Patru rânduri de taste = patru corzi. <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd>… cântă coarda Mi (liberă, tasta 1, tasta 2…), <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>… coarda La, <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd>… coarda Re, iar <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>… coarda Sol.' })),
        h('div.card', h('h3', 'Încearcă'),
          h('p.small', 'Alege „Pentatonica minoră” cu tonica La, pornește tobele și improvizează doar pe bulinele evidențiate. Întoarce-te des la tonica aurie, mai ales pe timpul 1.'))));
    update();
  }

  /* ================= tabul „Linii de bas” ================= */
  function renderLines(el) {
    const box = h('div.col'), list = h('div.bas-linelist', { role: 'group', 'aria-label': 'Linii de bas' });
    function show(id) {
      if (active && active.running) active.stop();
      S.store.set('bas.linie', id);
      const ln = lineById(id) || LINES[0];
      [...list.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === ln.id)));
      const p = playerUI(ln, { title: ln.name });
      box.replaceChildren(
        h('div.row', h('span.chip', ln.key), h('span.chip.num', ln.bpm + ' BPM'), h('span.chip', ln.bars.length + ' măsuri')),
        h('p.bas-about', ln.about), p.el);
    }
    LINES.forEach((ln) => list.append(h('button.btn', { type: 'button', 'data-id': ln.id, onclick() { show(ln.id); } }, ln.name)));
    el.append(list, box,
      h('p.muted.small', 'Cum exersezi: ascultă linia de câteva ori, apoi coboară tempoul, oprește „Bas” și cântă tu peste tobe și acorduri. Urcă tempoul cu câte 5 BPM abia când iese curat de trei ori la rând. În tabulatură, coarda Mi este jos; cifrele sunt taste, × este o notă înăbușită.'));
    show(S.store.get('bas.linie', 'rock'));
  }

  /* ================= tabul „Antrenament” ================= */
  function findNoteGame(el) {
    const st = { max: 5, nat: true, score: 0, total: 0, streak: 0, best: S.store.get('bas.best', 0), q: null, locked: false };
    const marks = {};
    let timer = 0;
    S.onLeave(() => clearTimeout(timer));
    const prompt = h('p.bas-prompt', { 'aria-live': 'polite' });
    const fbk = h('p.bas-fbk', { 'aria-live': 'polite' }, 'Apasă pe grif locul în care se află nota.');
    const score = h('p.num.bas-score');
    const fb = fretboard({ onPress(s, f, midi) {
      if (st.locked || !st.q) return;
      st.total++;
      if (s === st.q.s && pcOf(midi) === st.q.pc && f <= st.max) {
        st.score++; st.streak++;
        if (st.streak > st.best) { st.best = st.streak; S.store.set('bas.best', st.best); }
        marks[s + ':' + f] = { label: RO_SHARP[pcOf(midi)], cls: 'bas-good' };
        fbk.className = 'bas-fbk good'; fbk.textContent = 'Corect! ' + RO_SHARP[st.q.pc] + ' este pe coarda ' + STR_RO[s] + ', ' + (f === 0 ? 'liberă' : 'la tasta ' + f) + '.';
        st.locked = true; timer = setTimeout(next, 900);
      } else {
        st.streak = 0;
        marks[s + ':' + f] = { label: RO_SHARP[pcOf(midi)], cls: 'bas-bad' };
        fbk.className = 'bas-fbk bad';
        fbk.textContent = s !== st.q.s ? 'Aceea este coarda ' + STR_RO[s] + '. Caută pe coarda ' + STR_RO[st.q.s] + '.' : 'Acolo este ' + RO_SHARP[pcOf(midi)] + '. Mai încearcă.';
      }
      paint();
    } });
    function paint() {
      fb.mark((s, f) => marks[s + ':' + f] || null);
      score.textContent = 'Scor: ' + st.score + ' din ' + st.total + ' · Serie: ' + st.streak + ' · Cea mai bună serie: ' + st.best;
    }
    function next() {
      Object.keys(marks).forEach((k) => delete marks[k]);
      let s, f, pc, guard = 0;
      do { s = Math.floor(Math.random() * 4); f = Math.floor(Math.random() * (st.max + 1)); pc = pcOf(STR[s] + f); guard++; }
      while (guard < 60 && ((st.nat && !NATURAL[pc]) || (st.q && st.q.s === s && st.q.pc === pc)));
      st.q = { s, pc }; st.locked = false;
      if (st.total) { fbk.className = 'bas-fbk muted'; fbk.textContent = 'Următoarea notă.'; }
      prompt.replaceChildren('Găsește nota ', h('strong', RO_SHARP[pc]), ' pe coarda ', h('strong', STR_RO[s]), st.max < 12 ? ' (tastele 0–' + st.max + ')' : '');
      paint();
    }
    el.append(h('div.stage',
      h('div.row', h('h3', 'Găsește nota pe grif'),
        h('div.bas-seg-wrap', choice([[5, 'Tastele 0–5'], [12, 'Tastele 0–12']], st.max, (v) => { st.max = v; next(); }, 'Zona de pe grif')),
        toggle('Cu diezi', false, (v) => { st.nat = !v; next(); })),
      prompt, fb.el, fbk,
      h('div.row', score,
        h('button.btn', { type: 'button', onclick() {
          if (!st.q || st.locked) return;
          st.streak = 0;
          for (let f = 0; f <= st.max; f++) if (pcOf(STR[st.q.s] + f) === st.q.pc) marks[st.q.s + ':' + f] = { label: RO_SHARP[st.q.pc], cls: 'bas-root' };
          fbk.className = 'bas-fbk'; fbk.textContent = 'Uite unde este. Ține minte locul, apoi treci mai departe.';
          paint(); st.locked = true; timer = setTimeout(next, 1800);
        } }, 'Arată-mi'))));
    next();
  }

  const GROOVES = [
    { name: 'Doar pe 1', t: [0], k: 'x...x...' },
    { name: 'Pe 1 și 3, odată cu toba mare', t: [0, 4], k: 'x...x...' },
    { name: 'Pătrimi: 1, 2, 3, 4', t: [0, 2, 4, 6], k: 'x...x...' },
    { name: 'Optimi: 1 și 2 și 3 și 4 și', t: [0, 1, 2, 3, 4, 5, 6, 7], k: 'x...x...' },
    { name: 'Sincopă cu toba mare: 1, „și” după 2, 3', t: [0, 3, 4], k: 'x..xx...' },
  ];
  function grooveTrainer(el) {
    const st = { g: 1, calib: S.store.get('bas.calib', 0), hits: [], lastStep: 0, lastTime: 0, used: {} };
    const lane = h('div.bas-lane'), cells = [];
    const dot = h('i.bas-mdot'), meter = h('div.bas-meter', h('span.bas-mzone'), h('span.bas-mmid'), dot,
      h('span.bas-mlab.bas-ml', 'devreme'), h('span.bas-mlab.bas-mr', 'târziu'));
    const res = h('p.bas-res.num', { 'aria-live': 'polite' }, 'Pornește toba și apasă pe timpii marcați.');
    const stats = h('p.muted.small.num', 'Nicio lovitură încă.');
    function buildLane() {
      lane.replaceChildren(); cells.length = 0;
      for (let i = 0; i < 8; i++) {
        const c = h('div.bas-step' + (GROOVES[st.g].t.includes(i) ? '.bas-target' : ''), h('span.bas-step-n', countLabel(2, i)), h('i'));
        cells.push(c); lane.append(c);
      }
    }
    const m = S.metronome({ bpm: 90, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, t) {
        st.lastStep = step; st.lastTime = t; st.abs = (st.abs || 0) + 1; st.lastAbs = st.abs;
        drumStep({ k: GROOVES[st.g].k, s: '..x...x.', h: 'xxxxxxxx' }, step, t);
      },
      onStep(step) { cells.forEach((c, i) => c.classList.toggle('bas-cur-step', i === step)); },
      onStop() { cells.forEach((c) => c.classList.remove('bas-cur-step')); startBtn.textContent = 'Pornește toba'; } });
    function reset() { st.hits = []; st.used = {}; stats.textContent = 'Nicio lovitură încă.'; dot.style.display = 'none'; }
    function hit() {
      if (!m.running) return;
      const c = A.ctx(), sd = 60 / m.bpm / 2;
      const tNow = c.currentTime - (c.outputLatency || c.baseLatency || 0) - st.calib / 1000;
      bass(33, { dur: 0.3, gain: 0.6 });
      pad.animate && pad.animate([{ transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: 120 });
      let best = null;
      for (let k = -9; k <= 8; k++) {
        const step = (((st.lastStep + k) % 8) + 8) % 8;
        if (!GROOVES[st.g].t.includes(step)) continue;
        const d = tNow - (st.lastTime + k * sd);
        if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, id: st.lastAbs + k, step };
      }
      if (!best) return;
      const ms = Math.round(best.d * 1000);
      if (Math.abs(ms) > Math.min(250, sd * 500 + 60) || st.used[best.id]) {
        res.className = 'bas-res num bad'; res.textContent = 'Lovitură în plus: aici nu era niciun timp marcat.'; return;
      }
      st.used[best.id] = 1; st.hits.push(ms);
      const a = Math.abs(ms);
      res.className = 'bas-res num ' + (a <= 60 ? 'good' : 'bad');
      res.textContent = (ms > 0 ? '+' : ms < 0 ? '−' : '') + a + ' ms · ' + (a <= 25 ? 'la fix' : a <= 60 ? (ms < 0 ? 'bine, puțin devreme' : 'bine, puțin târziu') : ms < 0 ? 'prea devreme' : 'prea târziu');
      dot.style.display = 'block'; dot.style.left = (50 + Math.max(-150, Math.min(150, ms)) / 3) + '%';
      dot.className = 'bas-mdot' + (a <= 25 ? ' bas-ok' : a <= 60 ? '' : ' bas-off');
      const cell = cells[best.step];
      if (cell && cell.animate) cell.animate([{ background: a <= 60 ? 'rgba(95,195,145,.6)' : 'rgba(239,125,112,.6)' }, { background: 'transparent' }], { duration: 400 });
      const n = st.hits.length, avg = Math.round(st.hits.reduce((x, y) => x + Math.abs(y), 0) / n), mean = Math.round(st.hits.reduce((x, y) => x + y, 0) / n);
      const fix = st.hits.filter((x) => Math.abs(x) <= 25).length;
      stats.textContent = 'Lovituri: ' + n + ' · La fix (±25 ms): ' + fix + ' · Abatere medie: ' + avg + ' ms' +
        (n >= 6 ? ' · ' + (mean < -15 ? 'Tinzi să grăbești: respiră și așteaptă toba.' : mean > 15 ? 'Tinzi să rămâi în urmă: anticipează puțin.' : 'Ești centrat pe timp.') : '');
    }
    const startBtn = h('button.btn.primary', { type: 'button', onclick() {
      if (!m.running) { claim(m); reset(); }
      const on = m.toggle(); startBtn.textContent = on ? 'Oprește toba' : 'Pornește toba'; startBtn.blur();
    } }, 'Pornește toba');
    const pad = h('button.bas-pad', { type: 'button', onpointerdown(e) { e.preventDefault(); hit(); } }, h('strong', 'Apasă aici'), h('span', 'sau tasta Spațiu'));
    const onKey = (e) => {
      if (e.code !== 'Space' || !m.running || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      e.preventDefault(); if (e.type === 'keydown' && !e.repeat) hit();
    };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
    S.onLeave(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); });
    const calLab = h('span.num', st.calib + ' ms');
    const cal = h('input', { type: 'range', min: -150, max: 250, step: 5, value: st.calib, 'aria-label': 'Compensare întârziere', oninput() { st.calib = +cal.value; calLab.textContent = st.calib + ' ms'; S.store.set('bas.calib', st.calib); } });
    buildLane();
    el.append(h('div.stage',
      h('div.row', h('h3', 'Antrenor de groove')),
      h('div.row',
        select('Exercițiu', GROOVES.map((g, i) => [i, g.name]), st.g, (v) => { st.g = +v; buildLane(); reset(); }),
        tempo(90, (v) => { m.bpm = v; reset(); }, 60, 140), startBtn),
      lane, pad, meter, res, stats,
      h('label.bas-tempo', h('span', 'Compensare întârziere'), cal, calLab),
      h('p.muted.small', 'Casetele aurii sunt timpii pe care trebuie să apeși. Linia din mijloc este timpul exact; zona verde înseamnă ±25 ms. Dacă folosești căști Bluetooth și toate loviturile ies „târziu” cu aceeași valoare, mută compensarea spre dreapta până când rezultatele se adună în jurul lui zero.')));
  }
  function renderTrain(el) {
    findNoteGame(el);
    grooveTrainer(el);
  }

  /* ================= tabul „Game și tipare” ================= */
  function renderScales(el) {
    scaleExplorer(el, { pc: 9, type: 'pentm' });
    el.append(h('div.grid',
      h('div.card', h('h3', 'Tiparele se mută'),
        h('p.small', 'Pe bas, corzile sunt acordate toate la aceeași distanță (o cvartă). De aceea un tipar învățat o dată arată la fel oriunde: schimbi tonica și tot desenul alunecă pe grif, fără nicio modificare.')),
      h('div.card', h('h3', 'Forme de ținut minte'),
        h('ul.bas-ul.small',
          h('li', h('strong', 'Octava: '), 'două corzi mai sus, două taste mai sus.'),
          h('li', h('strong', 'Cvinta: '), 'o coardă mai sus, două taste mai sus (sau aceeași tastă, o coardă mai jos).'),
          h('li', h('strong', 'Cvarta: '), 'aceeași tastă, o coardă mai sus.'),
          h('li', h('strong', 'Terța mare: '), 'o coardă mai sus, o tastă mai jos. ', h('strong', 'Terța mică: '), 'o coardă mai sus, două taste mai jos.'))),
      h('div.card', h('h3', 'Ce gamă, unde?'),
        h('ul.bas-ul.small',
          h('li', 'Acord major (Do, Sol7): gama majoră sau doar 1–3–5–6.'),
          h('li', 'Acord minor (La m): minora naturală sau pentatonica minoră.'),
          h('li', 'Rock, funk, riffuri: pentatonica minoră.'),
          h('li', 'Blues: gama de blues, cu ♭5 ca notă de trecere.')))));
  }

  /* ================= demo-uri pentru lecții ================= */
  function demoRole(el) {
    const p = playerUI(Object.assign({}, lineById('rock'), { bpm: 110 }), { title: 'Ascultă ce se schimbă când lipsește basul', note: 'Pornește bucla, apoi oprește pe rând „Bas” și „Tobe”. Fără bas, muzica își pierde greutatea și direcția.' });
    const upper = [60, 64, 67];
    const say = h('p.muted.small', { 'aria-live': 'polite' }, 'Notele de sus rămân aceleași: Do – Mi – Sol. Se schimbă doar basul.');
    const opts = [['Bas pe Do', 36, 'Cu Do în bas auzi un acord de Do major, stabil și luminos.'],
      ['Bas pe La', 33, 'Cu La în bas, aceleași note devin La minor cu septimă: mai trist, mai moale.'],
      ['Bas pe Fa', 29, 'Cu Fa în bas, acordul se deschide și plutește (Fa cu septimă mare și nonă, fără terță).']];
    const row = h('div.row');
    opts.forEach(([label, midi, text]) => row.append(h('button.btn', { type: 'button', onclick() {
      if (active && active.running) active.stop();
      const t = A.now() + 0.03; pad(upper, t, 2, 0.07); bass(midi, { when: t, dur: 2, gain: 0.65 }); say.textContent = text;
    } }, label)));
    el.append(p.el, h('div.stage', h('h3', 'Basul decide cum sună acordul'), row, say));
  }
  function demoParts(el) {
    const scale = 455, nut = 550;
    let frets = '';
    for (let n = 1; n <= 20; n++) { const x = (nut - scale * (1 - Math.pow(2, -n / 12))).toFixed(1); frets += '<line x1="' + x + '" y1="97" x2="' + x + '" y2="133" stroke="#9aa39f" stroke-width="1.4"/>'; }
    let inlay = '';
    [3, 5, 7, 9, 12, 15, 17].forEach((n) => { const a = nut - scale * (1 - Math.pow(2, -(n - 1) / 12)), b = nut - scale * (1 - Math.pow(2, -n / 12)); inlay += '<circle cx="' + ((a + b) / 2).toFixed(1) + '" cy="115" r="2.6" fill="#d9e2dd" opacity=".75"/>'; });
    let strings = '';
    [103, 111, 119, 127].forEach((y, i) => { strings += '<line x1="96" y1="' + y + '" x2="550" y2="' + y + '" stroke="#d9e2dd" stroke-width="' + (1.1 + i * 0.5) + '"/><line x1="550" y1="' + y + '" x2="' + (616 - i * 16) + '" y2="90" stroke="#d9e2dd" stroke-width="' + (1 + i * 0.4) + '"/>'; });
    const lab = (n, x, y, tx, ty) => '<line x1="' + x + '" y1="' + y + '" x2="' + tx + '" y2="' + ty + '" stroke="#e0a443" stroke-width="1.2"/><circle cx="' + x + '" cy="' + y + '" r="11" fill="#e0a443"/><text x="' + x + '" y="' + (y + 4.5) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#14201e">' + n + '</text>';
    const svg = '<svg viewBox="0 0 650 230" role="img" aria-label="Schema unei chitare bas cu părțile numerotate" style="width:100%;height:auto;display:block">' +
      '<path d="M38,115 C36,62 86,40 140,52 C170,58 188,48 214,40 C232,36 240,52 232,66 C226,78 236,88 250,92 L250,138 C236,142 226,152 232,164 C240,178 232,194 214,190 C188,182 170,172 140,178 C86,190 40,168 38,115 Z" fill="#6f3a22" stroke="#8d4f2e" stroke-width="2"/>' +
      '<rect x="244" y="97" width="306" height="36" fill="#3a2a22"/>' + frets + inlay +
      '<path d="M550,95 L628,78 C640,77 643,92 636,104 L604,140 L550,135 Z" fill="#c9a26b"/>' +
      '<rect x="547" y="96" width="5" height="38" fill="#f2f2ea"/>' +
      '<rect x="150" y="95" width="14" height="40" rx="2" fill="#101514" stroke="#55635f"/><rect x="196" y="95" width="14" height="40" rx="2" fill="#101514" stroke="#55635f"/>' +
      '<rect x="82" y="95" width="18" height="40" rx="2" fill="#b8bfbb"/>' + strings +
      [616, 600, 584, 568].map((x) => '<circle cx="' + x + '" cy="88" r="4" fill="#b8bfbb"/><rect x="' + (x - 3) + '" y="66" width="6" height="14" rx="3" fill="#b8bfbb"/>').join('') +
      '<circle cx="112" cy="160" r="7" fill="#b8bfbb"/><circle cx="136" cy="166" r="7" fill="#b8bfbb"/><circle cx="160" cy="170" r="4" fill="#101514" stroke="#b8bfbb"/>' +
      lab(1, 600, 30, 596, 68) + lab(2, 536, 168, 549, 134) + lab(3, 400, 60, 400, 97) + lab(4, 60, 60, 80, 90) +
      lab(5, 180, 20, 180, 95) + lab(6, 30, 150, 84, 128) + lab(7, 112, 212, 122, 170) + lab(8, 190, 212, 163, 173) + '</svg>';
    el.append(h('div.stage', h('div', { html: svg }),
      h('ol.bas-parts',
        h('li', h('strong', 'Capul și cheile de acordare'), ' — rotești o cheie ca să întinzi sau să slăbești coarda.'),
        h('li', h('strong', 'Pragul'), ' — bucata albă peste care trec corzile; de aici începe partea care vibrează.'),
        h('li', h('strong', 'Griful și tastele'), ' — apeși coarda imediat în spatele barei metalice, nu pe ea.'),
        h('li', h('strong', 'Corpul'), ' — se sprijină pe coapsă sau atârnă în curea.'),
        h('li', h('strong', 'Dozele'), ' — magneți care transformă vibrația corzii în semnal electric.'),
        h('li', h('strong', 'Puntea'), ' — capătul de jos al corzilor; aici se reglează înălțimea lor.'),
        h('li', h('strong', 'Volum și ton'), ' — potențiometrele basului.'),
        h('li', h('strong', 'Mufa jack'), ' — aici intră cablul spre amplificator.'))));
  }
  function demoTuning(el) {
    // corzi libere + perechi „tasta 5”
    const held = [null, null, null, null];
    const open = h('div.row');
    [0, 1, 2, 3].forEach((s) => open.append(h('button.btn.bas-openbtn', { type: 'button', onclick() { if (held[s]) held[s].stop(); held[s] = bass(STR[s], { dur: 2.4 }); } },
      h('strong', STR_RO[s]), h('span.small.muted', ' ' + M.name(STR[s]) + ' · ' + M.freq(STR[s]).toFixed(1) + ' Hz'))));
    const pairs = h('div.row');
    [0, 1, 2].forEach((s) => pairs.append(h('button.btn', { type: 'button', onclick() {
      const t = A.now() + 0.03; bass(STR[s] + 5, { when: t, dur: 1.3 }); bass(STR[s + 1], { when: t + 1.4, dur: 1.3 }); bass(STR[s] + 5, { when: t + 2.9, dur: 1.8, gain: 0.4 }); bass(STR[s + 1], { when: t + 2.9, dur: 1.8, gain: 0.4 });
    } }, STR_RO[s] + ' tasta 5 = ' + STR_RO[s + 1] + ' liberă')));
    // acordor după ureche
    const st = { s: 1, off: 0, ref: null, mine: null };
    const stopAll = () => { if (st.ref) st.ref.stop(); if (st.mine) st.mine.stop(); st.ref = st.mine = null; goBtn.textContent = 'Pornește sunetele'; };
    S.onLeave(stopAll);
    const out = h('p', { 'aria-live': 'polite' }, 'Rotește „cheia” până când cele două sunete se contopesc și bătăile dispar.');
    const cents = () => +key.value + st.off;
    const freqMine = () => M.freq(STR[st.s] + 12) * Math.pow(2, cents() / 1200);
    const key = h('input', { type: 'range', min: -60, max: 60, step: 1, value: 0, 'aria-label': 'Cheia de acordare', oninput() { if (st.mine) st.mine.setFreq(freqMine(), 0.02); } });
    function shuffle() { st.off = (Math.random() < 0.5 ? -1 : 1) * (15 + Math.round(Math.random() * 25)); key.value = 0; if (st.mine) st.mine.setFreq(freqMine(), 0.02); out.className = ''; out.textContent = 'Coardă nouă, dezacordată. Ascultă bătăile („uau-uau”) și fă-le să încetinească.'; }
    const goBtn = h('button.btn.primary', { type: 'button', onclick() {
      if (st.ref) { stopAll(); return; }
      if (active && active.running) active.stop();
      const o = { partials: [1, 0.5, 0.25, 0.1], dur: null, gain: 0.16, attack: 0.05, cutoff: 1800 };
      st.ref = A.tone(M.freq(STR[st.s] + 12), o); st.mine = A.tone(freqMine(), o);
      goBtn.textContent = 'Oprește sunetele';
    } }, 'Pornește sunetele');
    shuffle();
    el.append(
      h('div.stage', h('h3', 'Corzile libere'), open, h('p.muted.small', 'De la cea mai groasă la cea mai subțire: Mi – La – Re – Sol. Sunt aceleași note ca la cele patru corzi groase ale chitarei, cu o octavă mai jos.'),
        h('h3', 'Verificarea cu tasta 5'), pairs, h('p.muted.small', 'Auzi întâi nota apăsată, apoi coarda liberă, apoi pe amândouă. Dacă sunt acordate, sună ca o singură notă.')),
      h('div.stage', h('h3', 'Acordează după ureche'),
        h('div.row', select('Coarda', STR_RO.map((n, i) => [i, n + ' (' + M.name(STR[i]) + ')']), st.s, (v) => { st.s = +v; const on = !!st.ref; stopAll(); shuffle(); if (on) goBtn.click(); }), goBtn,
          h('button.btn', { type: 'button', onclick: shuffle }, 'Dezacordează din nou')),
        h('label.bas-tempo', h('span', 'Cheia: slăbește'), key, h('span', 'întinde')),
        h('div.row', h('button.btn', { type: 'button', onclick() {
          const c = cents(), a = Math.abs(c);
          out.className = a <= 5 ? 'good' : a <= 12 ? '' : 'bad';
          out.textContent = (a <= 5 ? 'Excelent: ' : a <= 12 ? 'Aproape: ' : 'Încă se aude: ') + 'coarda ta este ' + (c === 0 ? 'exact pe notă.' : 'cu ' + a + ' cenți ' + (c > 0 ? 'prea sus.' : 'prea jos.')) + (a > 5 ? ' Sub 5 cenți bătăile practic dispar.' : '');
        } }, 'Verifică')), out,
        h('p.muted.small', 'Sunetele sunt redate cu o octavă mai sus decât coarda reală, ca bătăile să se audă bine și în difuzoare mici. 100 de cenți = un semiton.')));
  }
  function demoHands(el) {
    const a = playerUI(L.alternare, { title: 'Exercițiul 1 — alternare pe corzi libere', alt: true, pad: false, note: 'Sub fiecare notă: i = arătător, m = mijlociu. Nu cânta niciodată de două ori la rând cu același deget. Când treci pe coarda următoare, degetul mare coboară și el.' });
    const b = playerUI(L.degete, { title: 'Exercițiul 2 — un deget pe tastă (tastele 5–8)', alt: true, pad: false, board: true, note: 'Mâna stângă: degetul 1 pe tasta 5, 2 pe tasta 6, 3 pe tasta 7, 4 pe tasta 8. Lasă degetele jos pe coardă după ce au cântat.' });
    el.append(a.el, b.el);
  }
  function demoTab(el) {
    el.append(playerUI(L.tab, { title: 'Citește și urmărește cursorul', board: true, note: 'Cifra îți spune tasta, linia îți spune coarda. 0 = coardă liberă. Pe griful de dedesubt se aprinde locul fiecărei note.' }).el);
  }
  function shapeBoard(marks, text) {
    const fb = fretboard();
    fb.mark((s, f) => marks[s + ':' + f] || null);
    return h('div.stage', h('h3', 'Forma pe grif'), fb.el, h('p.muted.small', text));
  }
  function demoRoot(el) {
    el.append(playerUI(L.fund, { title: 'Sol – Mi m – Do – Re: o singură notă pe măsură', board: true, note: 'Cântă exact odată cu toba mare de pe timpul 1 și ține nota toată măsura. Oprește „Bas” și încearcă tu.' }).el);
  }
  function demoFifth(el) {
    el.append(
      shapeBoard({ '0:3': { label: '1', cls: 'bas-root' }, '1:5': { label: '5', cls: 'bas-scale' }, '1:3': { label: '1', cls: 'bas-root' }, '2:5': { label: '5', cls: 'bas-scale' } },
        'Cvinta stă mereu o coardă mai sus și două taste mai sus față de fundamentală: Sol (Mi, tasta 3) → Re (La, tasta 5); Do (La, tasta 3) → Sol (Re, tasta 5). Aceeași notă există și dedesubt: aceeași tastă, o coardă mai jos.'),
      playerUI(L.cvinta, { title: 'Fundamentală pe 1, cvintă pe 3', note: 'Degetul 1 pe fundamentală, degetul 3 (sau 4) pe cvintă. Mâna nu se mișcă din poziție.' }).el);
  }
  function demoOctave(el) {
    el.append(
      shapeBoard({ '0:5': { label: '1', cls: 'bas-root' }, '2:7': { label: '8', cls: 'bas-root' }, '1:7': { label: '5', cls: 'bas-scale' } },
        'Octava: sari peste o coardă și urci două taste. La (Mi, tasta 5) → La (Re, tasta 7). Între ele, pe coarda din mijloc, la aceeași tastă cu octava, stă cvinta.'),
      playerUI(L.octava, { title: 'Jos – sus – jos – sus', note: 'Arătătorul (i) cântă nota de jos, mijlociul (m) pe cea de sus. După fiecare notă ridică ușor degetul mâinii stângi, ca octavele să nu se suprapună.' }).el);
  }
  function demoEighths(el) {
    el.append(playerUI(L.optimi, { title: 'La – Fa♯ m – Re – Mi pe optimi', alt: true, note: 'Numără cu voce tare „1 și 2 și 3 și 4 și”. Hi-hat-ul bate și el optimi: fiecare notă a ta trebuie să cadă exact pe o lovitură de hi-hat.' }).el);
  }
  function demoScales(el) { scaleExplorer(el, { pc: 0, type: 'major', types: ['major', 'pentm'] }); }
  function demoMute(el) {
    const p = playerUI(L.mute, { title: 'Aceeași linie, curată sau murdară', note: 'Măsurile 1–2: note scurte cu pauze. Măsurile 3–4: în locul pauzelor apar note înăbușite (×), care dau doar ritm, fără înălțime.' });
    p.controls.append(toggle('Fără înăbușire', false, (v) => { p.st.ring = v; }));
    el.append(p.el, h('p.note.small', 'Apasă „Fără înăbușire” în timp ce bucla merge: corzile rămân să sune una peste alta și linia se transformă într-un nor de sunet. Asta se întâmplă de fiecare dată când o coardă nu este oprită.'));
  }
  function demoLock(el) {
    const box = h('div.col');
    const show = (i) => { if (active && active.running) active.stop(); box.replaceChildren(playerUI(L.lock[i], { showKick: true, note: 'Rândul „T.m.” arată loviturile de tobă mare. Fiecare notă de bas cade exact pe o bulină.' }).el); };
    el.append(h('div.field', 'Ritmul tobei mari', choice(L.lock.map((x, i) => [i, x.name]), 0, show, 'Ritmul tobei mari')), box);
    show(0);
  }
  function demoWalk(el) {
    el.append(playerUI(lineById('blues'), { title: 'Blues în La — 12 măsuri', note: 'Învață întâi măsura 1 pe de rost (La – Do♯ – Mi – Fa♯), apoi mut-o pe coarda Re și pe coarda Mi. Începe la 70 BPM.' }).el);
  }

  /* ================= lecții ================= */
  const lessons = [
    { id: 'rol', title: 'Rolul basului în trupă', level: 1, minutes: 5, demo: demoRole, html: `
      <p>Basul este puntea dintre <strong>ritm</strong> și <strong>armonie</strong>. Cu toboșarul formează secția ritmică și ține tempoul; cu chitara și clapele stabilește ce acord se aude. Cântă de obicei o singură notă odată, dar acea notă este temelia pe care stau toate celelalte.</p>
      <ul>
        <li><strong>Ritm:</strong> basul și toba mare bat împreună. Când cele două se suprapun, trupa sună „legat”.</li>
        <li><strong>Armonie:</strong> nota cea mai gravă hotărăște cum este auzit acordul. Aceleași note de sus sună altfel peste alt bas.</li>
        <li><strong>Formă:</strong> basul anunță schimbările. Când basul trece pe alt acord, toată lumea simte că piesa a mers mai departe.</li>
      </ul>
      <p class="note">Un basist bun nu este cel care cântă multe note, ci cel pe care te poți baza: note puține, la locul lor, cu sunet plin.</p>` },
    { id: 'parti', title: 'Părțile basului și poziția', level: 1, minutes: 6, demo: demoParts, html: `
      <p>Chitara bas are de obicei <strong>patru corzi</strong> groase și un grif lung (în jur de 86 cm de coardă vibrantă). Fiind un instrument electric, are nevoie de cablu și amplificator ca să se audă.</p>
      <p><strong>Poziția:</strong></p>
      <ul>
        <li>Folosește cureaua și când stai jos. Reglează-o astfel încât basul să stea la aceeași înălțime și așezat, și în picioare.</li>
        <li>Griful urcă ușor, cam la 30–45 de grade. Capul basului ajunge aproximativ la nivelul umărului stâng.</li>
        <li>Spatele drept, umerii lăsați. Antebrațul drept se sprijină ușor pe marginea corpului.</li>
        <li>Încheieturile cât mai drepte: o încheietură frântă obosește repede și doare.</li>
      </ul>
      <p class="note">Basul este greu. Dacă apare durere în umăr, încheietură sau degete, oprește-te și scutură mâinile. Zece minute de mai multe ori pe zi fac mai mult decât o oră fără pauză.</p>` },
    { id: 'acordare', title: 'Corzile și acordarea', level: 1, minutes: 7, demo: demoTuning, html: `
      <p>Acordajul standard, de la coarda cea mai groasă la cea mai subțire:</p>
      <table><thead><tr><th>Coarda</th><th>Nota</th><th>Frecvența</th></tr></thead><tbody>
        <tr><td>4 (cea mai groasă)</td><td>Mi (E1)</td><td>41,2 Hz</td></tr>
        <tr><td>3</td><td>La (A1)</td><td>55,0 Hz</td></tr>
        <tr><td>2</td><td>Re (D2)</td><td>73,4 Hz</td></tr>
        <tr><td>1 (cea mai subțire)</td><td>Sol (G2)</td><td>98,0 Hz</td></tr></tbody></table>
      <p>Între două corzi vecine este mereu o <strong>cvartă</strong> (cinci taste). De aici vine verificarea clasică: tasta 5 de pe o coardă trebuie să sune la fel ca următoarea coardă liberă.</p>
      <ul>
        <li>Cel mai simplu este un acordor cu clemă sau o aplicație: ciupești coarda liberă și rotești cheia până când acul stă pe mijloc.</li>
        <li>Acordează <strong>urcând</strong> spre notă. Dacă ai trecut de ea, slăbește coarda și urcă din nou: așa ține mai bine acordajul.</li>
        <li>Când două note aproape egale sună împreună, auzi <strong>bătăi</strong>, un „uau-uau” care încetinește pe măsură ce te apropii și dispare când notele sunt egale.</li>
      </ul>` },
    { id: 'maini', title: 'Tehnica mâinilor', level: 1, minutes: 10, demo: demoHands, html: `
      <p><strong>Mâna dreaptă</strong> scoate sunetul.</p>
      <ul>
        <li><strong>Sprijinul degetului mare:</strong> degetul mare stă pe doză sau pe coarda Mi. Când cânți pe corzile Re și Sol, coboară-l pe coarda Mi sau La: așa oprește și corzile groase să vibreze singure.</li>
        <li><strong>Alternarea arătător–mijlociu (i–m):</strong> cele două degete „merg” pe coardă ca două picioare. Niciodată același deget de două ori la rând.</li>
        <li><strong>Ciupitură cu sprijin:</strong> degetul trage coarda spre corp, nu în sus, și se oprește în coarda de dedesubt. Atinge coarda cu pernuța, nu cu unghia.</li>
      </ul>
      <p><strong>Mâna stângă</strong> alege nota.</p>
      <ul>
        <li><strong>Un deget pe tastă:</strong> patru taste alăturate, patru degete (1 arătător, 2 mijlociu, 3 inelar, 4 mic). Mâna stă pe loc și fiecare deget are tasta lui.</li>
        <li>Apasă imediat <strong>în spatele</strong> barei metalice, cu vârful degetului. Mai departe de bară, nota zbârnâie.</li>
        <li>Degetul mare stă pe spatele grifului, cam în dreptul degetului mijlociu, fără să strângă.</li>
      </ul>
      <p class="note">La tastele 1–4 distanțele sunt mari. Dacă mâna nu ajunge, folosește degetele 1–2–4 pe trei taste (ca la contrabas) și mută mâna. De la tasta 5 în sus, regula „un deget pe tastă” devine comodă.</p>` },
    { id: 'tab', title: 'Tabulatura de bas', level: 1, minutes: 6, demo: demoTab, html: `
      <p>Tabulatura este un desen al grifului: <strong>patru linii = patru corzi</strong>. Linia de jos este coarda Mi (cea groasă), cea de sus este coarda Sol. Cifra arată tasta pe care apeși; 0 înseamnă coardă liberă.</p>
      <pre class="bas-pre">Sol |-----------------|
Re  |-----------0--2--|
La  |--------2--------|
Mi  |--0--3-----------|</pre>
      <p>Aici cânți, pe rând: Mi liber, Mi tasta 3 (Sol), La tasta 2 (Si), Re liber, Re tasta 2 (Mi). Se citește de la stânga la dreapta, ca un text.</p>
      <ul>
        <li>Tabulatura simplă nu arată ritmul. În această școală, sub fiecare măsură este scrisă numărătoarea (1 și 2 și…), iar poziția cifrei îți spune când cade nota.</li>
        <li><strong>×</strong> este o notă înăbușită, fără înălțime clară.</li>
        <li>Deasupra măsurii este scris acordul peste care cânți.</li>
      </ul>
      <p class="small muted">În partituri, basul se scrie în cheia Fa și sună cu o octavă mai jos decât este notat.</p>` },
    { id: 'fundamentala', title: 'Fundamentala și cântatul „pe 1”', level: 1, minutes: 7, demo: demoRoot, html: `
      <p><strong>Fundamentala</strong> este nota care dă numele acordului: Sol pentru Sol major, Mi pentru Mi minor. Prima datorie a basistului este să cânte fundamentala <strong>pe timpul 1</strong> al măsurii, exact când se schimbă acordul.</p>
      <p>Pentru asta ai nevoie de câteva fundamentale pe corzile Mi și La:</p>
      <table><thead><tr><th>Tasta</th><th>0</th><th>1</th><th>3</th><th>5</th><th>7</th></tr></thead><tbody>
        <tr><td>Coarda La</td><td>La</td><td>La♯ / Si♭</td><td>Do</td><td>Re</td><td>Mi</td></tr>
        <tr><td>Coarda Mi</td><td>Mi</td><td>Fa</td><td>Sol</td><td>La</td><td>Si</td></tr></tbody></table>
      <ul>
        <li>Numără „1 – 2 – 3 – 4” și ciupește doar pe 1. Ține nota până la următorul 1.</li>
        <li>Mută mâna stângă spre nota următoare pe timpul 4, ca să ajungi la timp.</li>
        <li>Nu contează dacă acordul este major sau minor: fundamentala este aceeași.</li>
      </ul>
      <p class="note">Dacă te rătăcești într-o piesă, întoarce-te la fundamentală pe 1. Este întotdeauna corect.</p>` },
    { id: 'cvinta', title: 'Fundamentală și cvintă', level: 1, minutes: 7, demo: demoFifth, html: `
      <p><strong>Cvinta</strong> este a cincea notă a gamei, la șapte semitonuri deasupra fundamentalei. Se potrivește peste orice acord major sau minor, de aceea este prima notă pe care o adaugi.</p>
      <ul>
        <li><strong>Cvinta de sus:</strong> o coardă mai sus, două taste mai sus.</li>
        <li><strong>Cvinta de jos:</strong> aceeași tastă, o coardă mai jos (este aceeași notă, cu o octavă mai jos).</li>
      </ul>
      <p>Mersul fundamentală–cvintă, câte una la doi timpi, este baza în country, polcă, muzică populară și multe piese pop. Numără „<strong>1</strong> – 2 – <strong>3</strong> – 4”: fundamentala pe 1, cvinta pe 3.</p>
      <p class="small muted">Exemple: Sol → Re, Do → Sol, Re → La, La → Mi, Mi → Si.</p>` },
    { id: 'octava', title: 'Fundamentală și octavă', level: 2, minutes: 6, demo: demoOctave, html: `
      <p><strong>Octava</strong> este aceeași notă, mai sus: douăsprezece semitonuri deasupra fundamentalei. Pe bas are o formă ușor de ținut minte: <strong>două corzi mai sus, două taste mai sus</strong>.</p>
      <ul>
        <li>Degetul 1 apasă fundamentala, degetul 4 (sau 3) apasă octava. Forma rămâne aceeași oriunde pe grif.</li>
        <li>Mâna dreaptă: arătătorul pe coarda de jos, mijlociul pe cea de sus.</li>
        <li>Coarda din mijloc nu se cântă: atinge-o ușor cu partea moale a degetului 1, ca să nu sune.</li>
      </ul>
      <p>Octavele săltate, pe optimi, sunt semnătura muzicii disco și apar des în funk, pop și rock.</p>` },
    { id: 'optimi', title: 'Optimi egale', level: 2, minutes: 7, demo: demoEighths, html: `
      <p>O <strong>optime</strong> durează jumătate de timp. Într-o măsură de 4/4 încap opt, numărate „<strong>1</strong> și <strong>2</strong> și <strong>3</strong> și <strong>4</strong> și”. Optimile egale pe fundamentală sunt motorul muzicii rock.</p>
      <ul>
        <li><strong>Egale în timp:</strong> „și” cade exact la mijloc între timpi, nu mai devreme.</li>
        <li><strong>Egale în tărie:</strong> mijlociul este mai lung și tinde să lovească mai tare decât arătătorul. Ascultă și egalează.</li>
        <li><strong>Egale în lungime:</strong> fiecare notă ține până la următoarea, fără goluri.</li>
      </ul>
      <p class="note">Exersează întâi rar, la 60–70 BPM. Viteza vine singură; egalitatea, nu.</p>` },
    { id: 'game', title: 'Gama majoră și pentatonica minoră', level: 2, minutes: 9, demo: demoScales, html: `
      <p>O gamă este rezerva de note din care se construiesc liniile de bas. Pe grif, fiecare gamă este un <strong>tipar</strong>, un desen de buline care se poate muta pe orice tonică.</p>
      <p><strong>Gama majoră</strong> (ton – ton – semiton – ton – ton – ton – semiton). Cu degetul 2 pe tonică:</p>
      <pre class="bas-pre">coarda a 3-a de la tonică:  1 . 3 4     (treptele 6, 7, 8)
coarda următoare:           1 2 . 4     (treptele 3, 4, 5)
coarda tonicii:             . 2 . 4     (treptele 1, 2)</pre>
      <p><strong>Pentatonica minoră</strong> are doar cinci note (1, ♭3, 4, 5, ♭7) și câte două pe coardă. Cu degetul 1 pe tonică:</p>
      <pre class="bas-pre">coarda a 3-a de la tonică:  1 . 3 .     (treptele ♭7, 8)
coarda următoare:           1 . 3 .     (treptele 4, 5)
coarda tonicii:             1 . . 4     (treptele 1, ♭3)</pre>
      <p>Cifrele sunt degetele mâinii stângi, punctele sunt taste pe care nu apeși. Mai jos vezi tiparele pe grif: schimbă tonica și desenul alunecă, fără să-și schimbe forma.</p>` },
    { id: 'inabusire', title: 'Înăbușirea corzilor', level: 2, minutes: 7, demo: demoMute, html: `
      <p>Pe bas, <strong>liniștea se cântă</strong>. Corzile groase vibrează mult și pornesc singure, din rezonanță. O linie sună curat numai dacă fiecare coardă care nu trebuie să se audă este oprită.</p>
      <ul>
        <li><strong>Mâna stângă:</strong> ridici ușor degetul, fără să părăsești coarda, și nota se oprește. Degetele întinse plat ating ușor corzile mai subțiri și le țin tăcute.</li>
        <li><strong>Mâna dreaptă:</strong> degetul mare se sprijină pe coarda Mi sau La și o oprește. Degetul care a ciupit se oprește în coarda de dedesubt.</li>
        <li><strong>Lungimea notei:</strong> tu hotărăști când se termină nota. Note scurte dau energie, note lungi dau greutate.</li>
        <li><strong>Nota înăbușită (×):</strong> mâna stângă doar atinge coarda, iar dreapta ciupește normal. Se aude un „toc” scurt, folosit mult în funk.</li>
      </ul>` },
    { id: 'toba', title: 'Împreună cu toba mare', level: 2, minutes: 8, demo: demoLock, html: `
      <p>Basul și <strong>toba mare</strong> sunt un singur instrument cântat de doi oameni. Când nota de bas pornește exact odată cu lovitura de tobă mare, cele două se contopesc într-un singur sunet, plin. Muzicienii numesc asta „lock”.</p>
      <ul>
        <li>Ascultă întâi ritmul tobei mari și bate-l cu palma. Abia apoi pune note pe el.</li>
        <li>Nu trebuie să cânți pe fiecare lovitură, dar notele tale importante cad pe ea.</li>
        <li><strong>Toba mică</strong>, pe timpii 2 și 4, este locul în care notele de bas se termină des: o pauză pe toba mică face ritmul să respire.</li>
        <li><strong>Hi-hat-ul</strong> îți dă optimile: după el îți potrivești „și”-urile.</li>
      </ul>
      <p class="note">După această lecție, mergi în tabul „Antrenament”, la antrenorul de groove: îți măsoară în milisecunde cât de aproape de tobă cazi.</p>` },
    { id: 'walking', title: 'Prima piesă: blues în 12 măsuri cu walking bass', level: 3, minutes: 12, demo: demoWalk, html: `
      <p><strong>Walking bass</strong> înseamnă o notă pe fiecare timp, legate între ele ca pașii unei plimbări. Pe timpul 1 cânți fundamentala, pe ceilalți timpi urci sau cobori prin notele acordului, iar ultima notă a măsurii te duce spre acordul următor.</p>
      <p><strong>Bluesul în 12 măsuri</strong> este cea mai răspândită formă din blues, rock'n'roll și jazz. În La folosește trei acorduri:</p>
      <table><tbody>
        <tr><td>La7</td><td>Re7</td><td>La7</td><td>La7</td></tr>
        <tr><td>Re7</td><td>Re7</td><td>La7</td><td>La7</td></tr>
        <tr><td>Mi7</td><td>Re7</td><td>La7</td><td>Mi7</td></tr></tbody></table>
      <p>Tiparul de bază este <strong>1 – 3 – 5 – 6</strong> (fundamentală, terță mare, cvintă, sextă): coardă liberă, tasta 4, apoi coarda următoare la tastele 2 și 4. Același desen pornește de pe coarda La (La7), Re (Re7) și Mi (Mi7).</p>
      <ul>
        <li>În măsurile 4 și 8 linia coboară (♭7 – 6 – 5 – 3) și ajunge la un semiton sub Re.</li>
        <li>Ultima notă din măsura 12, Sol♯, este o <strong>notă de apropiere</strong>: la un semiton sub La, te trage înapoi la început.</li>
        <li>Notele sunt lungi și egale, iar ritmul este legănat (shuffle).</li>
      </ul>` },
  ];

  /* ================= stiluri ================= */
  if (!document.getElementById('bas-style')) {
    document.head.append(h('style', { id: 'bas-style', html: `
.bas-seg { display: flex; flex-wrap: wrap; gap: 4px; }
.bas-seg .btn { padding: 6px 12px; }
.bas-tempo { display: flex; align-items: center; gap: 8px; font-size: .88rem; font-weight: 600; flex-wrap: wrap; }
.bas-tempo input { width: 130px; max-width: 40vw; min-height: 40px; }
.bas-bpm { min-width: 66px; }
.bas-controls { gap: 8px 10px; }
.bas-fb-wrap { padding-bottom: 6px; }
.bas-fb { display: grid; grid-template-columns: 36px 46px repeat(12, minmax(50px, 1fr)); min-width: 690px; user-select: none; -webkit-user-select: none; }
.bas-fb-lab { display: flex; align-items: center; font-size: .78rem; font-weight: 700; color: #9db0aa; }
.bas-cell { position: relative; height: 46px; border: 0; border-right: 2px solid #8e9793; background: #2b201b; padding: 0; cursor: pointer; display: grid; place-items: center; touch-action: manipulation; }
.bas-cell.bas-open { background: transparent; border-right: 6px solid #e9efe9; }
.bas-cell::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; background: linear-gradient(#f1f4f2, #9aa7a2); transform: translateY(-50%); }
.bas-s0::before { height: 5px; } .bas-s1::before { height: 4px; } .bas-s2::before { height: 3px; } .bas-s3::before { height: 2px; }
.bas-cell:hover { background-color: #3a2c25; } .bas-cell.bas-open:hover { background-color: #1d2b28; }
.bas-cell:focus-visible { outline-offset: -3px; z-index: 2; }
.bas-dot { position: relative; display: none; min-width: 30px; height: 30px; padding: 0 3px; border-radius: 15px; font: 700 .74rem/30px var(--font-body); text-align: center; white-space: nowrap; }
.bas-dot.bas-on { display: block; }
.bas-scale { background: #d9e2dd; color: #14201e; }
.bas-root { background: #e0a443; color: #14201e; }
.bas-dim { background: #14201e; color: #b9c7c1; box-shadow: inset 0 0 0 1px #4a5c56; font-weight: 600; }
.bas-good { background: #5fc391; color: #0a1f15; }
.bas-bad { background: #ef7d70; color: #2a0b07; }
.bas-fb-num { text-align: center; font-size: .75rem; color: #7f928c; padding-top: 4px; }
.bas-fb-num.bas-mk { color: #e0a443; font-weight: 700; }
.bas-now { min-height: 1.5em; }
.bas-tab { display: flex; flex-wrap: wrap; gap: 12px 0; }
.bas-bar { position: relative; display: grid; flex: 1 1 240px; min-width: 0; grid-auto-rows: 20px; border-right: 2px solid #55675f; }
.bas-chord { grid-column: 1 / -1; padding-left: 32px; font: 700 .82rem/20px var(--font-display); color: #e0a443; white-space: nowrap; overflow: hidden; }
.bas-sl { font-size: .66rem; font-weight: 700; color: #8fa39c; line-height: 20px; }
.bas-c { position: relative; display: grid; place-items: center; min-width: 0; }
.bas-c::before { content: ""; position: absolute; left: 0; right: 0; top: 9px; height: 1px; background: #55675f; }
.bas-c b { position: relative; z-index: 1; background: var(--stage); color: #f4e6c4; font: 700 .8rem/16px var(--font-body); font-variant-numeric: tabular-nums; padding: 0 1px; }
.bas-n { text-align: center; font-size: .62rem; line-height: 20px; color: #6f837c; min-width: 0; overflow: hidden; }
.bas-n.bas-beat { color: #b9c7c1; font-weight: 700; font-size: .7rem; }
.bas-n.bas-fing { color: #e0a443; font-weight: 700; font-style: italic; font-size: .72rem; }
.bas-k { display: grid; place-items: center; }
.bas-k i { width: 9px; height: 9px; border-radius: 50%; background: #e0a443; }
.bas-kl { color: #e0a443; }
.bas-cur { display: none; position: absolute; top: 20px; height: 80px; background: rgba(224, 164, 67, .28); border-radius: 4px; pointer-events: none; }
.bas-linelist { display: flex; flex-wrap: wrap; gap: 8px; }
.bas-about { max-width: 70ch; }
.bas-info { gap: 6px; }
.bas-ul { margin: 0; padding-left: 1.2em; display: flex; flex-direction: column; gap: 6px; }
.bas-parts { margin: 0; padding-left: 1.4em; display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 6px 28px; font-size: .9rem; color: #c9d5d0; }
.bas-parts strong { color: #f4e6c4; }
.bas-openbtn { display: flex; flex-direction: column; align-items: flex-start; min-width: 120px; }
.bas-pre { margin: 0; padding: 12px 14px; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; font: .82rem/1.5 ui-monospace, "SF Mono", Menlo, Consolas, monospace; overflow-x: auto; max-width: 100%; }
.bas-prompt { font: 600 1.25rem/1.3 var(--font-display); }
.bas-prompt strong { color: #e0a443; }
.bas-fbk { min-height: 1.5em; }
.stage .good { color: #7fd6a8; } .stage .bad { color: #f49a8f; }
.bas-score { font-weight: 600; margin-right: auto; }
.bas-lane { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; }
.bas-step { border: 1px solid var(--stage-line); border-radius: 8px; height: 58px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #7f928c; font-size: .8rem; font-weight: 700; }
.bas-step i { width: 10px; height: 10px; border-radius: 50%; }
.bas-step.bas-target { border-color: #e0a443; color: #f4e6c4; }
.bas-step.bas-target i { background: #e0a443; }
.bas-step.bas-cur-step { box-shadow: inset 0 0 0 2px #e9efe9; }
.bas-pad { min-height: 92px; border-radius: 12px; border: 2px solid #e0a443; background: #3a2e17; color: #f4e6c4; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.bas-pad strong { font: 800 1.2rem var(--font-display); }
.bas-pad span { font-size: .82rem; color: #c9b78f; }
.bas-meter { position: relative; height: 34px; border-radius: 6px; background: #1d2b28; margin-top: 2px; }
.bas-mzone { position: absolute; top: 0; bottom: 0; left: calc(50% - 8.33%); width: 16.66%; background: rgba(95, 195, 145, .22); }
.bas-mmid { position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; margin-left: -1px; background: #e9efe9; }
.bas-mdot { display: none; position: absolute; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; background: #e0a443; transition: left .08s; }
.bas-mdot.bas-ok { background: #5fc391; } .bas-mdot.bas-off { background: #ef7d70; }
.bas-mlab { position: absolute; bottom: 2px; font-size: .68rem; color: #7f928c; }
.bas-ml { left: 8px; } .bas-mr { right: 8px; }
.bas-res { font: 700 1.15rem var(--font-display); min-height: 1.5em; }
@media (max-width: 560px) {
  .bas-step { height: 50px; font-size: .72rem; }
  .bas-tempo input { width: 110px; }
  .bas-prompt { font-size: 1.1rem; }
}
` }));
  }

  /* ================= înregistrare ================= */
  S.register({
    id: 'bas',
    name: 'Chitară bas',
    family: 'Coarde',
    tagline: 'Patru corzi groase care leagă toba de armonie: groove, fundamentale și walking bass.',
    intro: 'Bas cu patru corzi, acordat Mi–La–Re–Sol. Înveți să ții ritmul împreună cu toba, să găsești notele pe grif și să construiești linii de bas pentru rock, blues, reggae, funk și disco.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'linii', label: 'Linii de bas', render: renderLines },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'game', label: 'Game și tipare', render: renderScales },
    ],
  });
})();
