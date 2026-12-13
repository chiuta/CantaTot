/* SPDX-License-Identifier: Apache-2.0 */
/* Flaut dulce sopran (blockflöte) în Do, digitație barocă. Modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date muzicale ================= */
  // Digitație: [deget mare, 1, 2, 3, 4, 5, 6, 7]; 1 = acoperit, 0 = deschis, 0.5 = pe jumătate.
  // Înălțimile sunt cele REALE (sopranul sună Do5–Sol6); pe portativ se scriu cu o octavă mai jos.
  const NOTES = [
    { id: 'C5', ro: 'Do', L: 'C', acc: 0, f: [1, 1, 1, 1, 1, 1, 1, 1] },
    { id: 'C#5', ro: 'Do♯', alt: 'Re♭', L: 'C', acc: 1, f: [1, 1, 1, 1, 1, 1, 1, 0.5] },
    { id: 'D5', ro: 'Re', L: 'D', acc: 0, f: [1, 1, 1, 1, 1, 1, 1, 0] },
    { id: 'D#5', ro: 'Re♯', alt: 'Mi♭', L: 'D', acc: 1, f: [1, 1, 1, 1, 1, 1, 0.5, 0] },
    { id: 'E5', ro: 'Mi', L: 'E', acc: 0, f: [1, 1, 1, 1, 1, 1, 0, 0] },
    { id: 'F5', ro: 'Fa', L: 'F', acc: 0, f: [1, 1, 1, 1, 1, 0, 1, 1] },
    { id: 'F#5', ro: 'Fa♯', alt: 'Sol♭', L: 'F', acc: 1, f: [1, 1, 1, 1, 0, 1, 1, 0] },
    { id: 'G5', ro: 'Sol', L: 'G', acc: 0, f: [1, 1, 1, 1, 0, 0, 0, 0] },
    { id: 'G#5', ro: 'Sol♯', alt: 'La♭', L: 'G', acc: 1, f: [1, 1, 1, 0, 1, 1, 0.5, 0] },
    { id: 'A5', ro: 'La', L: 'A', acc: 0, f: [1, 1, 1, 0, 0, 0, 0, 0] },
    { id: 'Bb5', ro: 'Si♭', alt: 'La♯', L: 'B', acc: -1, f: [1, 1, 0, 1, 1, 0, 0, 0] },
    { id: 'B5', ro: 'Si', L: 'B', acc: 0, f: [1, 1, 0, 0, 0, 0, 0, 0] },
    { id: 'C6', ro: 'Do', L: 'C', acc: 0, f: [1, 0, 1, 0, 0, 0, 0, 0] },
    { id: 'C#6', ro: 'Do♯', alt: 'Re♭', L: 'C', acc: 1, f: [0, 1, 1, 0, 0, 0, 0, 0] },
    { id: 'D6', ro: 'Re', L: 'D', acc: 0, f: [0, 0, 1, 0, 0, 0, 0, 0] },
    { id: 'D#6', ro: 'Re♯', alt: 'Mi♭', L: 'D', acc: 1, f: [0, 0, 1, 1, 1, 1, 1, 0] },
    { id: 'E6', ro: 'Mi', L: 'E', acc: 0, f: [0.5, 1, 1, 1, 1, 1, 0, 0] },
    { id: 'F6', ro: 'Fa', L: 'F', acc: 0, f: [0.5, 1, 1, 1, 1, 0, 1, 0] },
    { id: 'F#6', ro: 'Fa♯', alt: 'Sol♭', L: 'F', acc: 1, f: [0.5, 1, 1, 1, 0, 1, 0, 0] },
    { id: 'G6', ro: 'Sol', L: 'G', acc: 0, f: [0.5, 1, 1, 1, 0, 0, 0, 0] },
  ];
  const LET = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  const BY = {};
  NOTES.forEach((n) => {
    n.m = M.midi(n.id);
    const oct = Math.floor(n.m / 12) - 1 - (n.L === 'B' && n.acc === 1 ? 1 : 0);
    n.step = (oct - 1 - 4) * 7 + LET[n.L] - 2;           // poziția pe portativ (scris cu o octavă mai jos); 0 = Mi pe prima linie
    n.label = n.ro + (n.m === 72 ? ' grav' : n.m >= 84 ? ' acut' : '');
    n.intl = n.L + (n.acc === 1 ? '♯' : n.acc === -1 ? '♭' : '');
    n.full = n.label + ' (' + n.intl + ')';
    BY[n.id] = n;
  });
  const keyOf = (f) => f.join(',');
  const BYFING = {};
  NOTES.forEach((n) => (BYFING[keyOf(n.f)] = n));

  function fingText(f) {
    const p = (v, s) => (v === 1 ? s : v === 0.5 ? s + '½' : '–');
    return p(f[0], 'DM') + ' · ' + [1, 2, 3].map((i) => p(f[i], i)).join(' ') + ' · ' + [4, 5, 6, 7].map((i) => p(f[i], i)).join(' ');
  }
  function fingWords(f) {
    const parts = [];
    if (f[0] === 1) parts.push('degetul mare'); else if (f[0] === 0.5) parts.push('degetul mare pe jumătate');
    const st = [1, 2, 3].filter((i) => f[i]).join(', '), dr = [4, 5, 6, 7].filter((i) => f[i]).map((i) => i + (f[i] === 0.5 ? ' (pe jumătate)' : '')).join(', ');
    if (st) parts.push('stânga: ' + st);
    if (dr) parts.push('dreapta: ' + dr);
    return parts.length ? parts.join(' · ') : 'toate orificiile deschise';
  }

  /* ================= melodii (domeniu public) ================= */
  const parse = (s) => s.trim().split(/\s+/).map((t) => { const [id, d] = t.split(':'); return { n: BY[id], d: +d }; });
  const SONGS = [
    { id: 'hcb', title: 'Hot Cross Buns', src: 'cântec tradițional englezesc', bpm: 84, note: 'Doar Si, La, Sol.',
      seq: parse('B5:1 A5:1 G5:2 B5:1 A5:1 G5:2 G5:.5 G5:.5 G5:.5 G5:.5 A5:.5 A5:.5 A5:.5 A5:.5 B5:1 A5:1 G5:2') },
    { id: 'mary', title: 'Mary Had a Little Lamb', src: 'cântec tradițional american', bpm: 96, note: 'Si, La, Sol și Re acut.',
      seq: parse('B5:1 A5:1 G5:1 A5:1 B5:1 B5:1 B5:2 A5:1 A5:1 A5:2 B5:1 D6:1 D6:2 B5:1 A5:1 G5:1 A5:1 B5:1 B5:1 B5:1 B5:1 A5:1 A5:1 B5:1 A5:1 G5:4') },
    { id: 'frere', title: 'Frère Jacques', src: 'canon tradițional francez (în Fa major)', bpm: 100, note: 'Folosește Si♭ și Do grav.',
      seq: parse('F5:1 G5:1 A5:1 F5:1 F5:1 G5:1 A5:1 F5:1 A5:1 Bb5:1 C6:2 A5:1 Bb5:1 C6:2 C6:.5 D6:.5 C6:.5 Bb5:.5 A5:1 F5:1 C6:.5 D6:.5 C6:.5 Bb5:.5 A5:1 F5:1 F5:1 C5:1 F5:2 F5:1 C5:1 F5:2') },
    { id: 'oda', title: 'Odă bucuriei', src: 'L. van Beethoven, Simfonia a IX-a (în Sol major)', bpm: 100, note: 'De la Re grav la Re acut.',
      seq: parse('B5:1 B5:1 C6:1 D6:1 D6:1 C6:1 B5:1 A5:1 G5:1 G5:1 A5:1 B5:1 B5:1.5 A5:.5 A5:2 ' +
        'B5:1 B5:1 C6:1 D6:1 D6:1 C6:1 B5:1 A5:1 G5:1 G5:1 A5:1 B5:1 A5:1.5 G5:.5 G5:2 ' +
        'A5:1 A5:1 B5:1 G5:1 A5:1 B5:.5 C6:.5 B5:1 G5:1 A5:1 B5:.5 C6:.5 B5:1 A5:1 G5:1 A5:1 D5:2 ' +
        'B5:1 B5:1 C6:1 D6:1 D6:1 C6:1 B5:1 A5:1 G5:1 G5:1 A5:1 B5:1 A5:1.5 G5:.5 G5:2') },
  ];
  const EXTRA = {
    clair: { id: 'clair', title: 'Au clair de la lune (început)', src: 'cântec tradițional francez', bpm: 92, note: 'Doar Sol, La, Si.',
      seq: parse('G5:1 G5:1 G5:1 A5:1 B5:2 A5:2 G5:1 B5:1 A5:1 A5:1 G5:4') },
    gama: { id: 'gama', title: 'Gama Do major', src: 'urcând și coborând', bpm: 80, note: 'Opt note, de la Do grav la Do acut.',
      seq: parse('C5:1 D5:1 E5:1 F5:1 G5:1 A5:1 B5:1 C6:2 B5:1 A5:1 G5:1 F5:1 E5:1 D5:1 C5:2') },
    grav: { id: 'grav', title: 'Coborâre spre Do grav', src: 'exercițiu', bpm: 66, note: 'Suflă din ce în ce mai blând pe măsură ce cobori.',
      seq: parse('G5:2 E5:2 G5:2 E5:2 G5:1 E5:1 D5:2 E5:1 D5:1 C5:4') },
    fa: { id: 'fa', title: 'Exercițiu cu Fa și Fa♯', src: 'exercițiu', bpm: 72, note: 'Compară Sol–Fa cu Sol–Fa♯.',
      seq: parse('G5:1 F5:1 G5:1 F5:1 E5:1 F5:1 G5:2 G5:1 F#5:1 G5:1 F#5:1 E5:1 F#5:1 G5:2') },
  };

  /* ================= sunet ================= */
  function blow(note, o = {}) {
    const f = M.freq(note.m), dur = o.dur === undefined ? 0.7 : o.dur;
    const t = A.tone(f, { partials: [1, 0.3, 0.09, 0.05, 0.015], gain: o.gain || 0.2, attack: o.attack || 0.045, decay: 0.25, sustain: 0.85, release: 0.09, dur: dur, when: o.when, vibrato: { rate: 5, depth: 5, delay: 0.6 } });
    A.noise({ when: o.when, dur: dur == null ? 0.4 : Math.min(dur, 0.45) + 0.08, gain: 0.03, filter: 'bandpass', freq: Math.min(f * 2, 5500), q: 1.4, attack: 0.015 });
    return t;
  }

  /* ================= stil ================= */
  if (!document.getElementById('flaut-style')) {
    document.head.append(h('style', { id: 'flaut-style', html: `
.flaut-fing{display:block;flex:0 0 auto}
.flaut-staff{overflow-x:auto;max-width:100%;padding-bottom:4px}
.flaut-staff svg{display:block;max-width:none}
.flaut-staff g.n{cursor:pointer}
.flaut-staff g.n.hi{color:var(--brass)}
.stage .flaut-staff g.n.hi{color:#e0a443}
.flaut-chart{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.flaut-nc{align-items:center;text-align:center;padding:14px 10px;gap:6px}
.flaut-nc h4{font-size:1.1rem}
.flaut-nc .flaut-staff{overflow:visible}
.flaut-nc .btn{width:100%}
.flaut-nc.hi{border-color:var(--brass);box-shadow:0 0 0 2px var(--brass-soft)}
.flaut-play{display:grid;grid-template-columns:minmax(200px,260px) minmax(0,1fr);gap:20px;align-items:start}
.flaut-inst{width:100%;max-width:250px;margin:0 auto;display:block;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.flaut-inst.sm{max-width:190px}
.flaut-h{cursor:pointer;outline:none}
.flaut-h .o{fill:#150c05;stroke:#3b2410;stroke-width:1.5}
.flaut-h .pad,.flaut-h .half{fill:#f3e2c6;stroke:#e0a443;stroke-width:2;opacity:0;transition:opacity .08s}
.flaut-h.s1 .pad,.flaut-h.sh .half{opacity:1}
.flaut-h:focus-visible .ring{stroke:#e0a443;stroke-width:2.5}
.flaut-h .ring{fill:transparent;stroke:transparent}
.flaut-read{display:flex;flex-direction:column;gap:14px;min-width:0}
.flaut-big{font:800 clamp(1.8rem,6vw,2.6rem)/1 var(--font-display)}
.flaut-big.none{font-size:1.25rem;font-weight:600;color:#e9b0a6;line-height:1.3}
.flaut-keys{display:flex;flex-wrap:wrap;gap:6px}
.flaut-keys .btn{min-width:52px;padding:6px 8px}

.flaut-blow.flaut-on{filter:brightness(1.15);box-shadow:0 0 0 3px rgba(224,164,67,.35)}
.flaut-blow{min-height:56px;font-size:1.05rem;touch-action:none;user-select:none;-webkit-user-select:none}
.flaut-now{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.flaut-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.flaut-choices .btn{min-height:48px}
.flaut-choices .btn.ok,.stage .flaut-choices .btn.ok{background:#1f6b48;border-color:#5fc391;color:#fff;opacity:1}
.flaut-choices .btn.no,.stage .flaut-choices .btn.no{background:#7c2b23;border-color:#ef7d70;color:#fff;opacity:1}
.flaut-q{display:flex;gap:20px;flex-wrap:wrap;align-items:center;justify-content:center}
.flaut-fb{min-height:1.6em;font-weight:600}
.flaut-fb.ok{color:#7fd9a8}.flaut-fb.no{color:#f39a8e}
.flaut-parts{width:100%;max-width:560px;display:block}
.flaut-seg{display:flex;flex-wrap:wrap;gap:6px}
.flaut-vals{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.flaut-vals .btn{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px}
@media (max-width:640px){.flaut-play{grid-template-columns:minmax(0,1fr)}.flaut-inst{max-width:210px}}
` }));
  }

  /* ================= diagrama de digitație (statică) ================= */
  function fingSVG(f, w) {
    w = w || 54;
    const hole = (v, x, y, r) => {
      if (v === 0.5) return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}Z" fill="currentColor"/>`;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${v ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6"/>`;
    };
    const dbl = (v, x, y) => `<circle cx="${x - 5}" cy="${y}" r="4.3" fill="${v ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.4"/><circle cx="${x + 5}" cy="${y}" r="4.3" fill="${v === 1 ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.4"/>`;
    const ys = [0, 22, 42, 62, 92, 112, 132, 152];
    let s = `<rect x="24" y="5" width="30" height="164" rx="13" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="1.5"/>` +
      `<line x1="27" y1="77" x2="51" y2="77" stroke="currentColor" stroke-opacity=".3" stroke-dasharray="3 3"/>` +
      `<line x1="16" y1="22" x2="24" y2="22" stroke="currentColor" stroke-opacity=".4"/>` + hole(f[0], 9, 22, 6.5);
    for (let i = 1; i <= 5; i++) s += hole(f[i], 39, ys[i], 7);
    s += dbl(f[6], 39, ys[6]) + dbl(f[7], 40.5, ys[7]);
    return `<svg class="flaut-fing" viewBox="0 0 58 174" width="${w}" height="${w * 3}" role="img" aria-label="Digitație: ${fingWords(f)}">${s}</svg>`;
  }

  /* ================= portativ (cheia Sol) ================= */
  const CLEF = 'M14 34C10 34 9 27 14 25C20 23 25 29 23 35C21 42 10 43 6 36C1 27 8 17 14 10C20 3 23 -6 19 -15C17 -19 13 -12 12 -4C11 6 14 30 17 51C18 59 10 61 7 55';
  // seq: [{n: nota, d: bătăi}], o: {names, bar (bătăi/măsură), scale}
  function staff(seq, o = {}) {
    const sc = o.scale || 1.3, y0 = 30;
    let x = o.bar ? 62 : 44, beats = 0, s = '';
    seq.forEach((e, i) => {
      const n = e.n, d = e.d || 1, nx = x + (n.acc ? 16 : 10), y = y0 + 40 - n.step * 5, up = n.step < 4, hollow = d >= 2;
      let g = '';
      for (let st = -2; st >= n.step; st -= 2) g += `<line x1="${nx - 10}" x2="${nx + 10}" y1="${y0 + 40 - st * 5}" y2="${y0 + 40 - st * 5}" stroke="currentColor" stroke-width="1"/>`;
      for (let st = 10; st <= n.step; st += 2) g += `<line x1="${nx - 10}" x2="${nx + 10}" y1="${y0 + 40 - st * 5}" y2="${y0 + 40 - st * 5}" stroke="currentColor" stroke-width="1"/>`;
      if (n.acc) g += `<text x="${nx - 16}" y="${y + 5}" font-size="15" fill="currentColor">${n.acc > 0 ? '♯' : '♭'}</text>`;
      g += `<ellipse cx="${nx}" cy="${y}" rx="6.1" ry="4.3" transform="rotate(-20 ${nx} ${y})" fill="${hollow ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="${hollow ? 1.7 : 1}"/>`;
      if (d < 4) {
        const sx = up ? nx + 5.6 : nx - 5.6, y2 = up ? y - 30 : y + 30;
        g += `<line x1="${sx}" x2="${sx}" y1="${y + (up ? -1.5 : 1.5)}" y2="${y2}" stroke="currentColor" stroke-width="1.4"/>`;
        if (d === 0.5) g += `<path d="M${sx} ${y2}q9 ${up ? 6 : -6} 6 ${up ? 17 : -17}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
      }
      if (d === 1.5 || d === 3) g += `<circle cx="${nx + 11}" cy="${y - (n.step % 2 === 0 ? 2.5 : 0)}" r="1.7" fill="currentColor"/>`;
      if (o.names) g += `<text x="${nx}" y="${y0 + 78}" font-size="9.5" font-weight="600" text-anchor="middle" fill="currentColor">${n.ro}</text>`;
      g += `<rect x="${nx - 13}" y="0" width="26" height="${y0 + 84}" fill="transparent"/>`;
      s += `<g class="n" data-i="${i}">${g}</g>`;
      x = nx + 14 + 13 * Math.sqrt(d);
      beats += d;
      if (o.bar && Math.abs(beats % o.bar) < 0.01 && i < seq.length - 1) { s += `<line x1="${x}" x2="${x}" y1="${y0}" y2="${y0 + 40}" stroke="currentColor" stroke-opacity=".6"/>`; x += 6; }
    });
    const W = x + 6, H = y0 + (o.names ? 86 : 66);
    let base = '';
    for (let i = 0; i < 5; i++) base += `<line x1="2" x2="${W - 2}" y1="${y0 + i * 10}" y2="${y0 + i * 10}" stroke="currentColor" stroke-opacity=".55"/>`;
    base += `<g transform="translate(8 ${y0})"><path d="${CLEF}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><circle cx="8.6" cy="54.5" r="2.8" fill="currentColor"/></g>`;
    if (o.bar) base += `<text x="48" y="${y0 + 19}" font-size="21" font-weight="800" text-anchor="middle" fill="currentColor">${o.bar}</text><text x="48" y="${y0 + 39}" font-size="21" font-weight="800" text-anchor="middle" fill="currentColor">4</text>`;
    base += `<line x1="${W - 2}" x2="${W - 2}" y1="${y0}" y2="${y0 + 40}" stroke="currentColor" stroke-width="${o.bar ? 2.5 : 1}"/>`;
    const el = h('div.flaut-staff', { html: `<svg viewBox="0 0 ${W} ${H}" width="${W * sc}" height="${H * sc}" role="img" aria-label="Portativ în cheia Sol: ${seq.map((e) => e.n.label).join(', ')}">${base}${s}</svg>` });
    const gs = [...el.querySelectorAll('g.n')];
    el.highlight = (i) => {
      gs.forEach((g, k) => g.classList.toggle('hi', k === i));
      const g = gs[i];
      if (g && el.scrollWidth > el.clientWidth) {
        const r = g.getBoundingClientRect(), b = el.getBoundingClientRect();
        if (r.left < b.left + 40 || r.right > b.right - 60) el.scrollLeft += r.left - b.left - 80;
      }
    };
    if (o.onPick) el.addEventListener('click', (ev) => { const g = ev.target.closest && ev.target.closest('g.n'); if (g) o.onPick(+g.dataset.i); });
    return el;
  }

  /* ================= card de notă ================= */
  function noteCard(n) {
    return h('div.card.flaut-nc',
      h('h4', n.label), h('span.muted.small', n.intl + (n.alt ? ' · ' + n.alt : '')),
      staff([{ n: n, d: 4 }], { scale: 1 }),
      h('div', { html: fingSVG(n.f, 50) }),
      h('span.small.num', fingText(n.f)),
      h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + n.label, onclick: () => blow(n, { dur: 1 }) }, 'Ascultă'));
  }
  const cards = (ids) => h('div.flaut-chart', ids.map((id) => noteCard(BY[id])));
  const LEGEND = 'Cerc plin = orificiu acoperit, cerc gol = deschis. Cercul din stânga-sus este degetul mare (pe spatele flautului). Linia punctată desparte mâna stângă (1, 2, 3) de mâna dreaptă (4, 5, 6, 7).';

  /* ================= flaut interactiv ================= */
  function makeFlute(o = {}) {
    const st = [0, 0, 0, 0, 0, 0, 0, 0];
    const HY = [150, 150, 196, 242, 304, 350, 396, 462];
    const single = (i, x, y) => `<g class="flaut-h" data-i="${i}" role="button" tabindex="0"><circle class="ring" cx="${x}" cy="${y}" r="22"/><circle class="o" cx="${x}" cy="${y}" r="15"/><circle class="pad" cx="${x}" cy="${y}" r="15"/>` +
      (i === 0 ? `<path class="half" d="M${x} ${y - 15}A15 15 0 0 0 ${x} ${y + 15}Z"/>` : '') + `</g>`;
    const dbl = (i, x, y) => `<g class="flaut-h" data-i="${i}" role="button" tabindex="0"><rect class="ring" x="${x - 24}" y="${y - 20}" width="48" height="40" rx="14"/>` +
      `<circle class="o" cx="${x - 10}" cy="${y}" r="8.5"/><circle class="o" cx="${x + 10}" cy="${y}" r="8.5"/>` +
      `<circle class="pad" cx="${x - 10}" cy="${y}" r="8.5"/><circle class="pad" cx="${x + 10}" cy="${y}" r="8.5"/><circle class="half" cx="${x - 10}" cy="${y}" r="8.5"/></g>`;
    let s = `<defs><linearGradient id="flaut-wood" x1="0" x2="1"><stop offset="0" stop-color="#5d3719"/><stop offset=".35" stop-color="#9a6332"/><stop offset=".7" stop-color="#7d4d25"/><stop offset="1" stop-color="#4a2a12"/></linearGradient>` +
      `<linearGradient id="flaut-ivory" x1="0" x2="1"><stop offset="0" stop-color="#b9a57f"/><stop offset=".4" stop-color="#efe3c8"/><stop offset="1" stop-color="#a8946f"/></linearGradient></defs>`;
    s += `<path d="M86 10Q100 4 114 10L130 74L70 74Z" fill="url(#flaut-wood)"/><rect x="89" y="46" width="22" height="13" rx="2" fill="#150c05"/><path d="M89 59h22l-3 9h-16z" fill="#3b2410"/>`;
    s += `<rect x="70" y="74" width="60" height="38" fill="url(#flaut-wood)"/><rect x="66" y="110" width="68" height="10" rx="3" fill="url(#flaut-ivory)"/>`;
    s += `<rect x="72" y="120" width="56" height="302" fill="url(#flaut-wood)"/><rect x="67" y="420" width="66" height="10" rx="3" fill="url(#flaut-ivory)"/>`;
    s += `<path d="M72 430L128 430L135 502Q100 512 65 502Z" fill="url(#flaut-wood)"/>`;
    s += `<line x1="44" y1="150" x2="72" y2="150" stroke="#9db0aa" stroke-dasharray="3 4"/>`;
    s += single(0, 28, 150);
    for (let i = 1; i <= 5; i++) s += single(i, 100, HY[i]);
    s += dbl(6, 100, HY[6]) + dbl(7, 103, HY[7]);
    const T = (x, y, t, a) => `<text x="${x}" y="${y}" font-size="13" font-weight="600" fill="#9db0aa" ${a || ''}>${t}</text>`;
    s += T(28, 186, 'deget mare', 'text-anchor="middle"') + T(28, 201, '(pe spate)', 'text-anchor="middle"') + T(28, 124, '0', 'text-anchor="middle" fill="#e0a443"');
    for (let i = 1; i <= 7; i++) s += T(146, HY[i] + 5, i, 'fill="#e0a443"');
    s += `<path d="M168 132h6v128h-6M168 286h6v194h-6" fill="none" stroke="#33443f" stroke-width="1.5"/>` +
      T(192, 196, 'mâna stângă', 'text-anchor="middle" transform="rotate(90 192 196)"') + T(192, 383, 'mâna dreaptă', 'text-anchor="middle" transform="rotate(90 192 383)"');
    const wrap = h('div', { html: `<svg class="flaut-inst${o.small ? ' sm' : ''}" viewBox="-14 0 224 520" aria-label="Flaut dulce cu orificii pe care le poți acoperi">${s}</svg>` });
    const svg = wrap.firstChild, gs = [];
    svg.querySelectorAll('.flaut-h').forEach((g) => (gs[+g.dataset.i] = g));
    const NAME = ['Orificiul degetului mare', 'Orificiul 1', 'Orificiul 2', 'Orificiul 3', 'Orificiul 4', 'Orificiul 5', 'Orificiul 6 (dublu)', 'Orificiul 7 (dublu)'];
    function paint() {
      gs.forEach((g, i) => {
        g.classList.toggle('s1', st[i] === 1); g.classList.toggle('sh', st[i] === 0.5);
        g.setAttribute('aria-label', NAME[i] + ': ' + (st[i] === 1 ? 'acoperit' : st[i] === 0.5 ? 'pe jumătate' : 'deschis'));
      });
    }
    function toggle(i) {
      const canHalf = i === 0 || i >= 6;
      st[i] = st[i] === 0 ? 1 : st[i] === 1 && canHalf ? 0.5 : 0;
      paint(); if (o.onChange) o.onChange(st.slice(), true);
    }
    svg.addEventListener('pointerdown', (ev) => { const g = ev.target.closest('.flaut-h'); if (g) { ev.preventDefault(); toggle(+g.dataset.i); } });
    svg.addEventListener('keydown', (ev) => { const g = ev.target.closest('.flaut-h'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.stopPropagation(); toggle(+g.dataset.i); } });
    paint();
    return {
      el: svg, toggle, get: () => st.slice(),
      set(f, silent) { f.forEach((v, i) => (st[i] = v)); paint(); if (o.onChange && !silent) o.onChange(st.slice(), false); },
    };
  }
  const typing = (ev) => /^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey;

  /* ================= redare de melodii ================= */
  function player(el, song, o = {}) {
    let bpm = S.store.get('flaut.bpm.' + song.id, song.bpm), idx = -1, timer = 0, playing = false, cur = null;
    const seq = song.seq;
    const st = staff(seq, { names: true, bar: 4, onPick: (i) => { stop(); show(i, true); } });
    const fing = h('div'), name = h('div.flaut-big', '—'), txt = h('div.small.muted.num', ' ');
    const count = h('span.small.muted.num');
    function show(i, sound) {
      idx = i; const e = seq[i]; st.highlight(i);
      fing.innerHTML = fingSVG(e.n.f, 56); name.textContent = e.n.label; txt.textContent = fingText(e.n.f);
      count.textContent = 'nota ' + (i + 1) + ' din ' + seq.length;
      if (sound) { if (cur) cur.stop(); cur = blow(e.n, { dur: Math.max(0.12, e.d * (60 / bpm) * 0.9) }); }
    }
    function tick() {
      const i = idx + 1;
      if (!playing || i >= seq.length) { stop(); return; }
      show(i, true);
      timer = setTimeout(tick, seq[i].d * (60 / bpm) * 1000);
    }
    function stop() { playing = false; clearTimeout(timer); btn.textContent = 'Redă melodia'; btn.removeAttribute('data-playing'); }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (playing) { stop(); if (cur) cur.stop(); return; }
      if (idx >= seq.length - 1) idx = -1;
      playing = true; btn.textContent = 'Oprește'; btn.setAttribute('data-playing', '1'); S.onLeave(leave); tick();
    } }, 'Redă melodia');
    const leave = () => { stop(); if (cur) cur.stop(); };
    const lab = h('span.num', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 40, max: 160, step: 2, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; lab.textContent = bpm + ' BPM'; S.store.set('flaut.bpm.' + song.id, bpm); } });
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('div', h('h3', song.title), h('span.muted.small', song.src + (song.note ? ' · ' + song.note : ''))), count),
      st,
      h('div.flaut-now', fing, h('div.col', { style: { gap: '4px', minWidth: '120px' } }, name, txt)),
      h('div.row', btn,
        h('button.btn', { type: 'button', 'aria-label': 'Nota anterioară', onclick: () => { stop(); show(Math.max(0, idx - 1), true); } }, '← Nota'),
        h('button.btn', { type: 'button', 'aria-label': 'Nota următoare', onclick: () => { stop(); show(idx >= seq.length - 1 ? 0 : idx + 1, true); } }, 'Nota →'),
        h('button.btn', { type: 'button', onclick: () => { stop(); if (cur) cur.stop(); show(0, false); } }, 'De la început')),
      h('div.row', h('span.small.muted', 'Tempo'), range, lab),
      !o.quiet && h('p.muted.small', 'Pas cu pas: apasă „Nota →” sau direct pe o notă de pe portativ, pune degetele ca în diagramă și cântă odată cu aplicația. Notele sunt scrise ca în orice metodă de flaut sopran; sunetul real este cu o octavă mai sus.')));
    show(0, false);
  }
  const songDemo = (song, o) => (el) => player(el, song, o);

  /* ================= lecții ================= */
  const PARTS = (function () {
    const L = (x, y, x2, y2, t, a) => `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-opacity=".5"/><text x="${x2}" y="${y2 + (y2 > 60 ? 13 : -5)}" font-size="11.5" font-weight="600" text-anchor="${a || 'middle'}" fill="currentColor">${t}</text>`;
    let s = `<path d="M8 52Q8 44 16 44L60 42L60 78L20 70Q8 66 8 52Z" fill="#9a6332"/><rect x="60" y="40" width="34" height="40" fill="#8a5529"/><rect x="42" y="42" width="12" height="9" fill="#1c1008"/>` +
      `<rect x="92" y="38" width="8" height="44" rx="2" fill="#e3d5b5"/><rect x="100" y="42" width="170" height="36" fill="#9a6332"/><rect x="268" y="38" width="8" height="44" rx="2" fill="#e3d5b5"/>` +
      `<path d="M276 42L322 38L322 82L276 78Z" fill="#8a5529"/>`;
    [122, 144, 166, 196, 218].forEach((x) => (s += `<circle cx="${x}" cy="60" r="5" fill="#1c1008"/>`));
    s += `<circle cx="238" cy="60" r="3.2" fill="#1c1008"/><circle cx="246" cy="60" r="3.2" fill="#1c1008"/><circle cx="292" cy="62" r="3.2" fill="#1c1008"/><circle cx="300" cy="62" r="3.2" fill="#1c1008"/>`;
    s += L(14, 46, 6, 24, 'cioc', 'start') + L(48, 44, 100, 24, 'fereastră cu labium') + L(76, 80, 60, 104, 'cap') + L(207, 52, 225, 24, 'orificii') + L(185, 78, 185, 104, 'corp') + L(298, 80, 322, 104, 'picior (orificiul 7)', 'end');
    return `<svg class="flaut-parts" viewBox="0 0 340 122" role="img" aria-label="Părțile flautului dulce: cioc, fereastră cu labium, cap, corp, picior">${s}</svg>`;
  })();

  const lessons = [
    { id: 'parti', title: 'Părțile flautului și îngrijirea', level: 1, minutes: 5,
      html: `<p>Flautul dulce (blockflöte) sopran este un instrument de suflat din lemn sau plastic, acordat în Do. Cea mai gravă notă a lui este <strong>Do</strong>, iar un începător ajunge repede la două octave. Cursul folosește <strong>digitația barocă</strong> (numită și „englezească”), cea mai răspândită. O recunoști ușor: orificiul 4 este mai mic decât orificiul 5. La flautele cu sistem german e invers și nota Fa se ia altfel.</p>
<p>Flautul are trei părți care se îmbină prin răsucire ușoară:</p>
<ul><li><strong>Capul</strong>, cu <em>ciocul</em> (muștiucul) prin care sufli, <em>canalul de aer</em> și <em>fereastra</em> cu muchia ascuțită numită <em>labium</em>, unde se naște sunetul. Nu atinge labiumul și nu-l acoperi cu degetul când cânți.</li>
<li><strong>Corpul</strong>, cu șase orificii în față și unul în spate, pentru degetul mare.</li>
<li><strong>Piciorul</strong>, cu orificiul 7 (dublu). Rotește-l puțin spre dreapta, ca degetul mic al mâinii drepte să ajungă comod la el.</li></ul>
<p class="note"><strong>Îngrijire.</strong> Încălzește capul în mână un minut înainte să cânți (se adună mai puțină apă). După cântat, desfă flautul și șterge interiorul cu tija și o cârpă moale. Flautul de plastic se poate spăla cu apă călduță și puțin săpun; pe cel de lemn nu îl uda, nu îl lăsa la soare sau pe calorifer și unge-i din când în când interiorul cu ulei special. Dacă sunetul devine răgușit, acoperă fereastra cu palma și suflă scurt și tare ca să scoți apa din canal.</p>`,
      demo(el) { el.append(h('div.card', h('div', { html: PARTS }), h('p.muted.small', 'Flautul văzut din față. Orificiul degetului mare este pe spate, în dreptul primului orificiu.'))); } },

    { id: 'pozitia', title: 'Poziția și ținerea flautului', level: 1, minutes: 5,
      html: `<p>Stai drept, în picioare sau pe marginea scaunului, cu umerii relaxați. Flautul face un unghi de aproximativ 45° față de corp, iar coatele stau ușor depărtate de trunchi.</p>
<p><strong>Mâna stângă stă sus, mâna dreaptă jos</strong>, indiferent dacă ești dreptaci sau stângaci. Este cea mai importantă regulă de la început: dacă înveți invers, nu vei mai ajunge la orificiile duble de jos.</p>
<table><tr><th>Mâna stângă (sus)</th><th>Mâna dreaptă (jos)</th></tr>
<tr><td>degetul mare: orificiul din spate</td><td>degetul mare: sprijină flautul pe spate, în dreptul orificiilor 4–5</td></tr>
<tr><td>arătător: orificiul 1</td><td>arătător: orificiul 4</td></tr>
<tr><td>mijlociu: orificiul 2</td><td>mijlociu: orificiul 5</td></tr>
<tr><td>inelar: orificiul 3</td><td>inelar: orificiul 6</td></tr>
<tr><td>degetul mic: nu se folosește</td><td>degetul mic: orificiul 7</td></tr></table>
<ul><li>Acoperă orificiile cu <strong>pernuța</strong> degetului (partea moale), nu cu vârful. Degetele stau aproape întinse, ușor curbate.</li>
<li>Ciocul se sprijină pe buza de jos și intră foarte puțin în gură, cam un centimetru. Nu îl ții cu dinții.</li>
<li>Flautul se sprijină în trei puncte: buza de jos, degetul mare drept și degetele care acoperă orificii.</li>
<li>Degetele care nu acoperă stau la un centimetru deasupra orificiilor, gata să coboare.</li></ul>`,
      demo(el) {
        const fl = makeFlute({ small: true });
        const info = h('p', { style: { fontWeight: 600 } }, 'Apasă pe un deget ca să vezi ce orificiu acoperă.');
        const F = [['Deget mare stâng', 0], ['Arătător stâng', 1], ['Mijlociu stâng', 2], ['Inelar stâng', 3], ['Arătător drept', 4], ['Mijlociu drept', 5], ['Inelar drept', 6], ['Deget mic drept', 7]];
        el.append(h('div.stage', h('h3', 'Care deget, pe care orificiu?'), h('div.flaut-play',
          h('div', fl.el),
          h('div.flaut-read', info, h('div.flaut-keys', F.map(([t, i]) => h('button.btn', { type: 'button', onclick: () => { fl.set([0, 0, 0, 0, 0, 0, 0, 0].map((v, k) => (k === i ? 1 : 0)), true); info.textContent = t + (i === 0 ? ' → orificiul din spate.' : ' → orificiul ' + i + '.'); } }, t))),
            h('p.muted.small', 'Degetul mic stâng nu acoperă nimic, iar degetul mare drept doar sprijină flautul.')))));
      } },

    { id: 'respiratia', title: 'Respirația și suflul blând', level: 1, minutes: 6,
      html: `<p>Flautul dulce are nevoie de foarte puțin aer. Greșeala cea mai des întâlnită la început este suflul prea puternic: nota „sare” într-un țiuit ascuțit și sună fals.</p>
<ul><li>Inspiră pe gură, liniștit, lăsând abdomenul să se umfle; umerii nu se ridică.</li>
<li>Suflă <strong>cald și egal</strong>, ca atunci când aburești un geam sau faci un balon de săpun mare fără să-l spargi.</li>
<li>Notele grave cer aer și mai puțin și mai lent; notele acute cer aer puțin mai rapid, dar nu mai mult.</li>
<li>Exercițiu fără flaut: ține palma la 20 cm de gură și suflă astfel încât abia să simți aerul, timp de 8 secunde, fără întreruperi.</li></ul>
<p class="note">Ține fiecare notă lungă patru bătăi liniștite și ascultă: sunetul trebuie să rămână drept, fără să urce, să coboare sau să tremure.</p>`,
      demo(el) {
        const n = BY.A5; let held = null;
        const fb = h('p.muted.small', 'Ascultă diferența, apoi încearcă pe flautul tău nota La (deget mare + 1, 2).');
        const stopHeld = () => { if (held) { held.stop(); held = null; } };
        el.append(h('div.stage', h('h3', 'Suflu blând sau prea tare?'),
          h('div.row',
            h('button.btn.primary', { type: 'button', onclick: () => { stopHeld(); blow(n, { dur: 2.4, attack: 0.08 }); fb.textContent = 'Suflu blând și egal: sunet curat, stabil.'; } }, 'Suflu blând'),
            h('button.btn', { type: 'button', onclick: () => {
              stopHeld(); const f = M.freq(n.m);
              A.tone(f * 2.04, { partials: [1, 0.6, 0.4, 0.3], gain: 0.2, attack: 0.01, dur: 1.2, glideFrom: f });
              A.noise({ dur: 1.2, gain: 0.14, filter: 'bandpass', freq: 4200, q: 0.8, attack: 0.01 });
              fb.textContent = 'Prea mult aer: nota sare la octavă, sună ascuțit, fals și cu mult zgomot de suflu.';
            } }, 'Prea tare'),
            h('button.btn', { type: 'button', onclick: () => {
              stopHeld(); const f = M.freq(n.m);
              const t = A.tone(f * 0.985, { partials: [1, 0.2], gain: 0.09, attack: 0.15, dur: 1.8 }); setTimeout(() => t.setFreq(f * 0.965, 0.5), 500);
              A.noise({ dur: 1.6, gain: 0.05, filter: 'bandpass', freq: 1800, q: 0.8, attack: 0.1 });
              fb.textContent = 'Prea puțin aer: sunetul e slab, coboară și se stinge.';
            } }, 'Prea slab')),
          fb, h('h4', 'Notă lungă: ține 4 bătăi'), S.ui.metronome({ bpm: 60, beats: 4 })));
        S.onLeave(stopHeld);
      } },

    { id: 'limba', title: 'Atacul cu limba: „tu”', level: 1, minutes: 6,
      html: `<p>Fiecare notă începe cu o mișcare mică a limbii, ca și cum ai șopti silaba <strong>„tu”</strong> (sau un „du” mai moale). Vârful limbii atinge cerul gurii imediat în spatele dinților de sus și se retrage, eliberând aerul. Nu limba face sunetul, ci aerul; limba doar îl pornește curat.</p>
<ul><li>Nu sufla „hu-hu-hu” din piept pentru fiecare notă: aerul curge continuu, limba îl desparte.</li>
<li>Pentru note legate între ele (legato) spui „tu” doar la prima; pentru note despărțite, câte un „tu” la fiecare.</li>
<li>Nota se termină oprind aerul liniștit sau readucând limba la loc („tut”), nu închizând gura.</li></ul>
<p>Exersează întâi fără flaut: „tu tu tu tuu”, apoi pe nota Si.</p>`,
      demo(el) {
        const n = BY.B5; let held = null;
        const up = () => { if (held) { held.stop(); held = null; } };
        const tu = h('button.btn.primary.flaut-blow', { type: 'button' }, '„tu” (ține apăsat)');
        tu.addEventListener('pointerdown', (e) => { e.preventDefault(); up(); held = blow(n, { dur: null, attack: 0.02 }); S.onLeave(up); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => tu.addEventListener(t, up));
        tu.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); up(); held = blow(n, { dur: null, attack: 0.02 }); S.onLeave(up); } });
        tu.addEventListener('keyup', up);
        const pat = [1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5, 2];
        el.append(h('div.stage', h('h3', 'Cu limbă și fără limbă'),
          h('div.row',
            h('button.btn', { type: 'button', onclick: () => { let t = 0; S.ui.schedule(pat.map((d) => { const e = { t, fn: (time) => blow(n, { when: time, dur: d * 0.75 * 0.8, attack: 0.02 }) }; t += d; return e; }), 80); } }, 'Cu „tu” la fiecare notă'),
            h('button.btn', { type: 'button', onclick: () => blow(n, { dur: 6, attack: 0.25 }) }, 'Fără limbă (un singur „huuu”)')),
          h('p.muted.small', 'Ritmul din primul exemplu: tu – tu – tu – tu – tu-tu-tu-tu – tuuu. În al doilea, nota pornește moale și neclar și nu se mai aude ritmul.'),
          tu, h('p.muted.small', 'Bate tu ritmul pe buton: fiecare apăsare este un „tu” pe nota Si.')));
      } },

    { id: 'si-la-sol', title: 'Primele note: Si, La, Sol', level: 1, minutes: 8,
      html: `<p>Primele trei note se cântă doar cu mâna stângă. Mâna dreaptă ține flautul de jos, cu degetul mare pe spate.</p>
<ul><li><strong>Si (B)</strong>: degetul mare + degetul 1 (arătător).</li>
<li><strong>La (A)</strong>: degetul mare + 1, 2.</li>
<li><strong>Sol (G)</strong>: degetul mare + 1, 2, 3.</li></ul>
<p>De la Si la Sol adaugi câte un deget și sunetul coboară: cu cât tubul „închis” e mai lung, cu atât nota e mai gravă. Dacă o notă țiuie sau fâșâie, de obicei un orificiu nu e acoperit complet; apasă ușor și simți marginea orificiului ca un cerc pe pernuța degetului.</p>
<p class="note">Cântă fiecare notă de patru ori cu „tu”, apoi lung, patru bătăi. Abia apoi treci de la una la alta: Si–La–Si–La, La–Sol–La–Sol.</p>`,
      demo(el) { el.append(cards(['B5', 'A5', 'G5']), h('p.muted.small', LEGEND)); } },

    { id: 'trei-note', title: 'Melodii pe trei note', level: 1, minutes: 8,
      html: `<p>Cu Si, La și Sol poți cânta deja melodii întregi. Începe cu <strong>Hot Cross Buns</strong>: ascultă o dată, apoi mergi pas cu pas și cântă împreună cu aplicația la un tempo mic.</p>
<ul><li>Notele negre (pline, cu codiță) durează o bătaie; cele albe cu codiță (doimile) durează două bătăi.</li>
<li>În măsura a treia sunt optimi, câte două pe o bătaie: „tu-tu tu-tu”.</li>
<li>Respiră după fiecare doime, nu în mijlocul unui grup de note.</li></ul>`,
      demo(el) { player(el, SONGS[0]); player(el, EXTRA.clair, { quiet: true }); } },

    { id: 'do-re-acut', title: 'Do și Re acut', level: 1, minutes: 8,
      html: `<p>Deasupra lui Si urmează două note pentru care degetul 1 se ridică:</p>
<ul><li><strong>Do acut (C)</strong>: degetul mare + degetul 2 (mijlociu). Degetul 1 este ridicat.</li>
<li><strong>Re acut (D)</strong>: doar degetul 2. Și degetul mare se ridică de pe orificiul din spate.</li></ul>
<p>La Re acut flautul pare că „scapă”, pentru că îl mai ține un singur deget de sus. Sprijinul rămâne degetul mare drept, pe spate, și buza de jos. Unii profesori recomandă să lași și inelarul drept pe lemn, între orificii, ca sprijin.</p>
<p class="note">Trecerea Si → Do e grea la început: degetele 1 și 2 se schimbă între ele în același moment. Exersează rar Si–Do–Si–Do, apoi Do–Re–Do–Re (aici se mișcă doar degetul mare).</p>`,
      demo(el) { el.append(cards(['C6', 'D6']), h('p.muted.small', LEGEND)); player(el, SONGS[1], { quiet: true }); } },

    { id: 'note-grave', title: 'Mi, Re, Do grav: acoperirea completă', level: 2, minutes: 10,
      html: `<p>Sub Sol intră în joc mâna dreaptă. Pornind de la Sol (deget mare + 1, 2, 3), adaugi:</p>
<ul><li><strong>Mi (E)</strong>: + degetele 4 și 5.</li>
<li><strong>Re (D)</strong>: + degetele 4, 5 și 6.</li>
<li><strong>Do grav (C)</strong>: toate orificiile acoperite, inclusiv 7 cu degetul mic.</li></ul>
<p>Nota Fa, dintre Mi și Sol, are o digitație „în furculiță” și o înveți în lecția următoare.</p>
<p>Notele grave sunt cele mai sensibile: o singură scăpare de aer pe lângă un deget și nota nu mai iese. Verifică în ordine:</p>
<ol><li>Orificiile 6 și 7 sunt <strong>duble</strong>: pernuța trebuie să le acopere pe amândouă. Rotește piciorul flautului până când degetul mic cade natural pe ele.</li>
<li>Degetele mâinii stângi nu s-au mișcat când ai coborât dreapta.</li>
<li>Suflul e <strong>foarte blând și cald</strong> și atacul moale („du”). Prea mult aer la Do grav dă un sunet răgușit sau o notă cu o octavă mai sus.</li></ol>
<p class="note">Truc: apasă puțin mai tare o secundă, apoi uită-te la degete. Fiecare pernuță trebuie să aibă un cerc complet imprimat.</p>`,
      demo(el) { el.append(cards(['E5', 'D5', 'C5']), h('p.muted.small', LEGEND)); player(el, EXTRA.grav, { quiet: true }); } },

    { id: 'fa', title: 'Fa și Fa♯ (și Si♭)', level: 2, minutes: 8,
      html: `<p>La flautul baroc, Fa și Fa♯ se cântă cu <strong>digitații în furculiță</strong>: un orificiu rămâne deschis între altele acoperite.</p>
<ul><li><strong>Fa (F)</strong>: degetul mare + 1, 2, 3, 4, apoi <em>sari peste 5</em> și acoperi 6 și 7.</li>
<li><strong>Fa♯ (F♯)</strong>: degetul mare + 1, 2, 3, <em>sari peste 4</em>, apoi 5 și 6.</li>
<li><strong>Si♭ (B♭)</strong>: degetul mare + 1, <em>sari peste 2</em>, apoi 3 și 4. Îl folosești în gama Fa major.</li></ul>
<p>Diezul (♯) urcă nota cu un semiton, bemolul (♭) o coboară cu un semiton. Fa♯ apare în gama Sol major, Si♭ în gama Fa major.</p>
<p class="note">Dacă ai un flaut cu sistem german (orificiul 5 mai mic decât 4), Fa se ia simplu, cu degetul mare + 1, 2, 3, 4, dar Fa♯ sună fals. De aceea școlile de muzică preferă sistemul baroc. Diagramele din acest curs sunt pentru sistemul baroc.</p>`,
      demo(el) { el.append(cards(['F5', 'F#5', 'Bb5']), h('p.muted.small', LEGEND)); player(el, EXTRA.fa, { quiet: true }); } },

    { id: 'portativ', title: 'Valori de note și citirea pe portativ', level: 2, minutes: 10,
      html: `<p>Muzica se scrie pe <strong>portativ</strong>: cinci linii și patru spații. La început stă <strong>cheia Sol</strong>, a cărei buclă înconjoară linia a doua de jos: acolo se scrie nota Sol. De la ea numeri în sus și în jos, alternând linie–spațiu.</p>
<ul><li>Pe linii, de jos în sus: <strong>Mi – Sol – Si – Re – Fa</strong>.</li>
<li>În spații, de jos în sus: <strong>Fa – La – Do – Mi</strong>.</li>
<li>Do grav stă sub portativ, pe o <em>linie suplimentară</em>; Re grav stă chiar sub prima linie.</li></ul>
<p>Forma notei arată cât durează (în măsura de 4/4, pătrimea este o bătaie):</p>
<table><tr><th>Valoare</th><th>Aspect</th><th>Durată</th></tr>
<tr><td>notă întreagă</td><td>goală, fără codiță</td><td>4 bătăi</td></tr>
<tr><td>doime</td><td>goală, cu codiță</td><td>2 bătăi</td></tr>
<tr><td>pătrime</td><td>plină, cu codiță</td><td>1 bătaie</td></tr>
<tr><td>optime</td><td>plină, cu codiță și steguleț</td><td>o jumătate de bătaie</td></tr></table>
<p>Un punct după notă îi adaugă jumătate din durată: pătrimea cu punct ține o bătaie și jumătate. Barele verticale împart muzica în <strong>măsuri</strong>; în 4/4 fiecare măsură are patru bătăi.</p>
<p class="note">Flautul sopran sună cu o octavă mai sus decât se scrie. Nu trebuie să faci nimic special: citești nota scrisă și pui digitația ei.</p>`,
      demo(el) {
        const n = BY.A5, bpm = 72;
        const V = [['Notă întreagă', 4, '4 bătăi'], ['Doime', 2, '2 bătăi'], ['Pătrime', 1, '1 bătaie'], ['Optime', 0.5, '½ bătaie']];
        const sc = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6'].map((id) => ({ n: BY[id], d: 1 }));
        const info = h('p', { style: { fontWeight: 600 } }, 'Apasă pe o notă de pe portativ.');
        const fg = h('div');
        const st = staff(sc, { names: true, scale: 1.45, onPick: (i) => { st.highlight(i); const x = sc[i].n; blow(x, { dur: 0.8 }); fg.innerHTML = fingSVG(x.f, 44);
          info.textContent = x.label + ': ' + (x.step === -2 ? 'pe linia suplimentară de sub portativ' : x.step === -1 ? 'sub prima linie' : x.step % 2 === 0 ? 'pe linia ' + (x.step / 2 + 1) : 'în spațiul ' + ((x.step + 1) / 2)) + '.'; } });
        el.append(h('div.stage', h('h3', 'Unde stă fiecare notă'), st, h('div.flaut-now', fg, info),
          h('h3', 'Cât durează'),
          h('div.flaut-vals', V.map(([t, d, s]) => h('button.btn', { type: 'button', onclick: () => {
            const k = Math.round(4 / d); let tt = 0; const seq = [];
            for (let i = 0; i < k; i++) { seq.push({ t: tt, fn: (time) => blow(n, { when: time, dur: d * (60 / bpm) * 0.88, attack: 0.02 }) }); tt += d; }
            S.ui.schedule(seq, bpm);
          } }, staff([{ n: n, d: d }], { scale: 0.9 }), h('strong', t), h('span.small.muted', s)))),
          h('p.muted.small', 'Fiecare buton umple o măsură de 4 bătăi cu valoarea aleasă: o notă întreagă, două doimi, patru pătrimi sau opt optimi.')));
      } },

    { id: 'gama-do', title: 'Gama Do major', level: 2, minutes: 8,
      html: `<p>Acum ai toate notele pentru prima gamă: <strong>Do – Re – Mi – Fa – Sol – La – Si – Do</strong>. Gama Do major nu are niciun diez sau bemol. Între Mi–Fa și Si–Do este câte un semiton, iar între celelalte trepte câte un ton.</p>
<ul><li>Începe de sus (Do acut) și coboară: e mai ușor să adaugi degete decât să le ridici, iar Do grav iese mai sigur când ajungi la el treptat.</li>
<li>Cele mai grele treceri: <strong>Mi ↔ Fa</strong> (se ridică 5, coboară 6 și 7 în același timp) și <strong>Si ↔ Do</strong> (1 și 2 se schimbă între ele).</li>
<li>Pe măsură ce cobori, suflă tot mai blând; pe măsură ce urci, aerul devine puțin mai rapid.</li></ul>
<p class="note">Cântă gama zilnic, la început cu doimi la 60 BPM, apoi cu pătrimi. Când iese curat de trei ori la rând, mărește tempoul cu 8 BPM.</p>`,
      demo(el) { player(el, EXTRA.gama); el.append(cards(['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'])); } },

    { id: 'oda', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 12,
      html: `<p>Tema din finalul Simfoniei a IX-a de Beethoven merge aproape numai din treaptă în treaptă, de aceea e prima piesă „adevărată” din multe metode de flaut. O cântăm în Sol major, de la Si: folosește Sol, La, Si, Do și Re acut, plus un singur <strong>Re grav</strong> în partea a treia.</p>
<ol><li><strong>Rândurile 1, 2 și 4</strong> sunt aproape identice. Diferă doar finalul: primul rând se încheie pe La, celelalte pe Sol.</li>
<li>Atenție la ritmul <em>pătrime cu punct + optime</em> de la sfârșitul fiecărui rând: „tuuu-tu tuuu”.</li>
<li><strong>Rândul 3</strong> are optimi (Si–Do legate într-o bătaie) și saltul La → Re grav: pregătește din timp mâna dreaptă (4, 5, 6) și suflă blând.</li>
<li>Respiră la sfârșitul fiecărui rând de patru măsuri, după doime.</li></ol>
<p class="note">Lucrează pe rânduri, pas cu pas, la 60–70 BPM. Leagă-le abia când fiecare rând iese fără oprire. Apoi urcă treptat spre 100–110 BPM.</p>`,
      demo: songDemo(SONGS[3]) },
  ];

  /* ================= tab: Cântă ================= */
  function renderPlay(el) {
    let held = null, auto = S.store.get('flaut.auto', true), last = null;
    const big = h('div.flaut-big', { 'aria-live': 'polite' }), sub = h('div.small.muted.num'), stBox = h('div');
    const fl = makeFlute({ onChange: (f, user) => { update(f); if (user && auto && last) { stopHeld(); blow(last, { dur: 0.8 }); } } });
    const stopHeld = () => { if (held) { held.stop(); held = null; blowBtn.classList.remove('flaut-on'); } };
    function update(f) {
      const n = BYFING[keyOf(f)]; last = n || null;
      big.classList.toggle('none', !n);
      if (n) { big.textContent = n.full; stBox.replaceChildren(staff([{ n: n, d: 4 }], { scale: 1.15 })); }
      else {
        big.textContent = f.every((v) => v === 0) ? 'Toate orificiile sunt deschise: acoperă câteva ca să formezi o notă.' : 'Aceasta nu este o digitație standard.';
        stBox.replaceChildren();
      }
      sub.textContent = fingText(f);
      [...keys.children].forEach((b) => b.classList.toggle('on', !!n && b.dataset.id === n.id));
      if (held) { if (n) held.setFreq(M.freq(n.m), 0.012); else stopHeld(); }
    }
    function startBlow() {
      if (held) return;
      if (!last) { big.classList.add('none'); return; }
      held = blow(last, { dur: null }); blowBtn.classList.add('flaut-on'); S.onLeave(leave);
    }
    const blowBtn = h('button.btn.primary.flaut-blow', { type: 'button' }, 'Suflă (ține apăsat)');
    blowBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); startBlow(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => blowBtn.addEventListener(t, stopHeld));
    blowBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    const autoBtn = h('button.btn', { type: 'button', 'aria-pressed': String(auto), onclick: () => { auto = !auto; autoBtn.setAttribute('aria-pressed', String(auto)); S.store.set('flaut.auto', auto); } }, 'Sunet la fiecare schimbare');
    const keys = h('div.flaut-keys', NOTES.map((n) => h('button.btn', { type: 'button', 'data-id': n.id, 'aria-label': n.full, onclick: () => { stopHeld(); fl.set(n.f); blow(n, { dur: 0.9 }); } }, n.ro + (n.m >= 84 ? '’' : ''))));
    const onKey = (e) => {
      if (typing(e)) return;
      if (e.key >= '0' && e.key <= '7') { e.preventDefault(); if (!e.repeat) fl.toggle(+e.key); }
      else if (e.key === ' ' && !/^(BUTTON|A)$/.test(e.target.tagName)) { e.preventDefault(); if (!e.repeat) startBlow(); }
    };
    const onKeyUp = (e) => { if (e.key === ' ') stopHeld(); };
    const leave = () => { stopHeld(); };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKeyUp);
    S.onLeave(() => { stopHeld(); document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKeyUp); });

    el.append(h('div.stage',
      h('div.flaut-play',
        h('div.col', fl.el, h('button.btn', { type: 'button', onclick: () => { stopHeld(); fl.set([0, 0, 0, 0, 0, 0, 0, 0]); } }, 'Ridică toate degetele')),
        h('div.flaut-read',
          h('div.col', { style: { gap: '6px' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Digitația ta'), big, sub),
          stBox, blowBtn, h('div.row', autoBtn),
          h('div.col', { style: { gap: '8px' } }, h('h4', 'Sau alege o notă'), keys, h('span.muted.small', 'Apostroful (’) marchează notele din octava acută.')),
          h('p.muted.small', { html: 'Apasă pe orificii ca să le acoperi sau să le descoperi. Degetul mare și orificiile duble 6 și 7 au și starea „pe jumătate” (a treia apăsare). Tastatură: <kbd>0</kbd> degetul mare, <kbd>1</kbd>–<kbd>7</kbd> orificiile, <kbd>Spațiu</kbd> ținut apăsat = sufli.' })))));
    fl.set(BY.B5.f);
  }

  /* ================= tab: Digitații ================= */
  function renderChart(el) {
    const groups = [
      ['Octava de jos: Do – Si', NOTES.filter((n) => n.m < 84)],
      ['Octava acută: Do – Sol', NOTES.filter((n) => n.m >= 84)],
    ];
    el.append(h('div.card', h('h3', 'Tabel de digitații – flaut sopran, sistem baroc'),
      h('p.muted.small', LEGEND + ' „DM” înseamnă degetul mare, „½” înseamnă orificiu acoperit pe jumătate.'),
      h('div.scroll-x', h('table', { style: { borderCollapse: 'collapse', fontSize: '.92rem', minWidth: '420px' } },
        h('thead', h('tr', ['Nota', 'Internațional', 'Digitație', ''].map((t) => h('th', { style: { textAlign: 'left', padding: '6px 14px 6px 0', borderBottom: '1px solid var(--line)' } }, t)))),
        h('tbody', NOTES.map((n) => h('tr', [n.label + (n.alt ? ' / ' + n.alt : ''), n.intl, fingText(n.f)].map((t, i) => h('td' + (i === 2 ? '.num' : ''), { style: { padding: '4px 14px 4px 0', borderBottom: '1px solid var(--line)', whiteSpace: 'nowrap', fontWeight: i ? 400 : 600 } }, t)),
          h('td', { style: { padding: '3px 0', borderBottom: '1px solid var(--line)' } }, h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + n.label, style: { minHeight: '40px', padding: '4px 12px' }, onclick: () => blow(n, { dur: 0.9 }) }, 'Ascultă')))))))));
    groups.forEach(([t, list]) => el.append(h('div.col', h('h3', t), h('div.flaut-chart', list.map(noteCard)))));
    el.append(h('div.note', { html: '<strong>Degetul mare pe jumătate.</strong> De la Mi acut în sus, degetul mare nu se ridică, ci se îndoaie astfel încât unghia să intre puțin în orificiu și să rămână o deschizătură îngustă, cam o treime. Suflul devine puțin mai rapid și mai concentrat, nu mai puternic. Pentru Do♯ și Re♯ din octava de jos acoperi doar unul dintre cele două orificii mici de la 7, respectiv 6.' }));
  }

  /* ================= tab: Antrenament ================= */
  const POOLS = [
    ['Si, La, Sol', ['B5', 'A5', 'G5']],
    ['Do grav – Re acut, fără alterații', ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6']],
    ['Cu Fa♯ și Si♭', ['C5', 'D5', 'E5', 'F5', 'F#5', 'G5', 'A5', 'Bb5', 'B5', 'C6', 'D6']],
    ['Toate notele, până la Sol acut', NOTES.map((n) => n.id)],
  ];
  const MODES = [['dig', 'Ce notă e digitația?'], ['arata', 'Arată digitația'], ['port', 'Note pe portativ']];
  function renderTrain(el) {
    let mode = S.store.get('flaut.tmode', 'dig'), pool = S.store.get('flaut.tpool', 1), q = null, answered = false;
    let ok = 0, total = 0, streak = 0, best = S.store.get('flaut.best', 0);
    if (!MODES.some((m) => m[0] === mode)) mode = 'dig';
    if (!POOLS[pool]) pool = 1;
    const score = h('span.num', { style: { fontWeight: 700 } }), area = h('div.col', { style: { gap: '16px' } });
    const fl = makeFlute({ small: true });
    const onKey = (e) => { if (mode !== 'arata' || answered || typing(e)) return; if (e.key >= '0' && e.key <= '7') { e.preventDefault(); if (!e.repeat) fl.toggle(+e.key); } };
    document.addEventListener('keydown', onKey); S.onLeave(() => document.removeEventListener('keydown', onKey));
    const paintScore = () => { score.textContent = 'Scor: ' + ok + ' din ' + total + ' · serie: ' + streak + ' · cea mai bună serie: ' + best; };
    function result(good) {
      answered = true; total++;
      if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set('flaut.best', best); } } else streak = 0;
      paintScore();
    }
    const nextBtn = () => h('button.btn.primary', { type: 'button', onclick: ask }, 'Următoarea întrebare →');
    function ask() {
      const ids = POOLS[pool][1]; let n;
      do { n = BY[ids[Math.floor(Math.random() * ids.length)]]; } while (q && n === q && ids.length > 1);
      q = n; answered = false; area.replaceChildren();
      const fb = h('div.flaut-fb', { 'aria-live': 'polite' }), foot = h('div.row');
      if (mode === 'arata') {
        fl.set([0, 0, 0, 0, 0, 0, 0, 0], true);
        const sol = h('div');
        area.append(h('div.flaut-q',
          h('div', { style: { width: '190px', maxWidth: '100%' } }, fl.el),
          h('div.col', { style: { flex: '1 1 220px', minWidth: 0 } }, h('span.muted.small', 'Acoperă orificiile pentru nota:'), h('div.flaut-big', n.full), staff([{ n: n, d: 4 }], { scale: 1.1 }),
            h('div.row', h('button.btn.primary', { type: 'button', onclick: (e) => {
              if (answered) return;
              const good = keyOf(fl.get()) === keyOf(n.f); result(good); blow(n, { dur: 0.9 }); e.target.disabled = true;
              fb.className = 'flaut-fb ' + (good ? 'ok' : 'no');
              fb.textContent = good ? 'Corect! ' + n.label + ' = ' + fingText(n.f) : 'Nu chiar. ' + n.label + ' = ' + fingText(n.f) + (BYFING[keyOf(fl.get())] ? ' (ai arătat ' + BYFING[keyOf(fl.get())].label + ')' : '');
              if (!good) sol.innerHTML = fingSVG(n.f, 44);
              foot.append(nextBtn());
            } }, 'Verifică'), h('button.btn', { type: 'button', onclick: () => blow(n, { dur: 0.9 }) }, 'Ascultă nota')),
            fb, sol, foot)));
        return;
      }
      const all = (ids.length >= 4 ? ids : POOLS[1][1]).map((id) => BY[id]).filter((x) => x !== n);
      const opts = [n];
      while (opts.length < 4 && all.length) opts.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
      opts.sort((a, b) => a.m - b.m);
      const choices = h('div.flaut-choices', opts.map((c) => h('button.btn', { type: 'button', onclick: (e) => {
        if (answered) return;
        const good = c === n; result(good); blow(n, { dur: 0.9 });
        [...choices.children].forEach((b, i) => { b.disabled = true; if (opts[i] === n) b.classList.add('ok'); });
        if (!good) e.currentTarget.classList.add('no');
        fb.className = 'flaut-fb ' + (good ? 'ok' : 'no');
        fb.textContent = good ? 'Corect! ' + n.full : 'Era ' + n.full + ' – ' + fingText(n.f);
        foot.append(nextBtn());
      } }, c.full)));
      area.append(h('div.flaut-q',
        mode === 'dig' ? h('div', { html: fingSVG(n.f, 76) }) : staff([{ n: n, d: 4 }], { scale: 1.9 }),
        h('div.col', { style: { flex: '1 1 260px', minWidth: 0 } }, h('h3', mode === 'dig' ? 'Ce notă este această digitație?' : 'Ce notă este pe portativ?'),
          mode === 'dig' && h('span.muted.small.num', fingText(n.f)), choices, fb, foot)));
    }
    const seg = (items, cur, set) => { const box = h('div.flaut-seg'); items.forEach(([v, t]) => box.append(h('button.btn', { type: 'button', 'aria-pressed': String(v === cur()), onclick: () => { set(v); [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', String(items[i][0] === v))); ask(); } }, t))); return box; };
    const sel = h('select', { 'aria-label': 'Notele din joc', onchange: () => { pool = +sel.value; S.store.set('flaut.tpool', pool); ask(); } }, POOLS.map((p, i) => h('option', { value: i, selected: i === pool }, p[0])));
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } },
        h('div.col', { style: { gap: '6px' } }, h('span.small.muted', 'Tipul exercițiului'), seg(MODES, () => mode, (v) => { mode = v; S.store.set('flaut.tmode', v); })),
        h('label.field', 'Notele din joc', sel)),
      score, area,
      h('p.muted.small', { html: 'La „Arată digitația” apeși pe orificii (sau tastele <kbd>0</kbd>–<kbd>7</kbd>) și apoi pe „Verifică”. Începe cu Si, La, Sol și mărește treptat numărul de note.' })));
    paintScore(); ask();
  }

  /* ================= tab: Piese ================= */
  function renderSongs(el) {
    let cur = S.store.get('flaut.song', 'hcb');
    const box = h('div.col');
    const bar = h('div.flaut-seg');
    const open = (id) => {
      const song = SONGS.find((s) => s.id === id) || SONGS[0]; cur = song.id; S.store.set('flaut.song', cur);
      [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', String(SONGS[i].id === cur)));
      box.replaceChildren(); player(box, song);
    };
    SONGS.forEach((s) => bar.append(h('button.btn', { type: 'button', onclick: () => { stopAll(); open(s.id); } }, s.title)));
    // oprește redarea piesei curente când alegi alta (butonul „Oprește” al playerului, dacă e activ)
    const stopAll = () => { const b = box.querySelector('.btn[data-playing]'); if (b) b.click(); };
    el.append(h('div.col', h('p.muted', 'Patru melodii din domeniul public, în ordinea dificultății. Portativul se derulează odată cu melodia, iar diagrama arată digitația notei curente.'), bar), box);
    open(cur);
  }

  S.register({
    id: 'flaut',
    name: 'Flaut dulce',
    family: 'Suflători',
    tagline: 'Blockflöte sopran: de la primul „tu” pe Si, La, Sol până la „Odă bucuriei”.',
    intro: 'Flaut dulce sopran în Do, cu digitație barocă. Înveți suflul, atacul cu limba și notele una câte una, cu diagrame de digitație pe care le poți asculta.',
    lessons: lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'digitatii', label: 'Digitații', render: renderChart },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
