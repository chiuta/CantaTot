/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul Violoncel. Un singur fișier, de sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'violoncel';

  /* ---------- date despre instrument ---------- */
  // Corzile, de la cea mai groasă la cea mai subțire (așa se văd din față, de la stânga la dreapta).
  const STR = [
    { midi: 36, ro: 'Do', en: 'C', rom: 'IV', names: ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯'] },
    { midi: 43, ro: 'Sol', en: 'G', rom: 'III', names: ['Sol', 'La♭', 'La', 'Si♭', 'Si', 'Do', 'Do♯'] },
    { midi: 50, ro: 'Re', en: 'D', rom: 'II', names: ['Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯'] },
    { midi: 57, ro: 'La', en: 'A', rom: 'I', names: ['La', 'Si♭', 'Si', 'Do', 'Do♯', 'Re', 'Re♯'] },
  ];
  // Semitonuri de la coarda liberă -> deget, în poziția I (1 = ton întreg peste coarda liberă, apoi semitonuri).
  const FINGER = ['0', '1', '1', '2', '3', '4', '4'];
  const ROW_LABEL = ['coardă liberă', '1 coborât', 'degetul 1', 'degetul 2', 'degetul 3', 'degetul 4', '4 întins'];

  // Unde se cântă o notă în poziția I: coarda cea mai înaltă care o conține (coarda liberă are prioritate față de degetul 4).
  function place(midi) {
    for (let s = 3; s >= 0; s--) if (midi >= STR[s].midi) { const off = midi - STR[s].midi; return { s, off, finger: FINGER[Math.min(off, 6)] }; }
    return { s: 0, off: 0, finger: '0' };
  }
  function placeText(midi) {
    const p = place(midi), st = STR[p.s];
    return 'coarda ' + st.ro + ' (' + st.rom + '), ' + (p.off === 0 ? 'liberă' : p.off === 1 ? 'degetul 1 coborât' : p.off === 6 ? 'degetul 4 întins' : 'degetul ' + p.finger);
  }

  /* ---------- sunet ---------- */
  const PARTIALS = [1, 0.58, 0.44, 0.31, 0.24, 0.2, 0.13, 0.1, 0.07, 0.06, 0.04, 0.03];
  function bow(note, o) {
    o = o || {};
    const f = o.hz || M.freq(note);
    return A.tone(f, {
      partials: PARTIALS, cutoff: Math.min(3400, 900 + f * 5), q: 0.8,
      when: o.when, dur: o.dur === undefined ? null : o.dur,
      gain: o.gain == null ? 0.22 : o.gain, attack: o.attack == null ? 0.09 : o.attack, release: o.release == null ? 0.16 : o.release,
      vibrato: o.vib ? { rate: o.vib.rate || 5.2, depth: o.vib.depth == null ? 13 : o.vib.depth, delay: o.vib.delay == null ? 0.35 : o.vib.delay } : undefined,
    });
  }
  function pizz(note, o) {
    o = o || {};
    return A.pluck(M.freq(note), { when: o.when, dur: 1.5, gain: o.gain == null ? 0.7 : o.gain, bright: 0.32 });
  }
  function holder() {
    const v = new Map();
    const H = {
      start(key, midi, mode, vib) { H.stop(key); if (mode === 'pizz') { pizz(midi); return; } v.set(key, bow(midi, { vib: vib ? {} : null })); },
      stop(key) { const x = v.get(key); if (x) { x.stop(); v.delete(key); } },
      all() { v.forEach((x) => x.stop()); v.clear(); },
    };
    return H;
  }

  /* ---------- CSS ---------- */
  if (!document.getElementById('violoncel-css')) {
    const st = document.createElement('style'); st.id = 'violoncel-css';
    st.textContent = `
.violoncel-sheet{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:12px 12px 10px;display:flex;flex-direction:column;gap:6px;min-width:0;color:var(--ink);max-width:800px}
.violoncel-sheet h4{margin-bottom:2px}
.violoncel-sys{display:block;width:100%;height:auto}
.violoncel-n{cursor:pointer;color:var(--ink)}
.violoncel-n.on{color:var(--brass)}
.violoncel-n text{font-family:var(--font-body);font-weight:700;fill:currentColor;stroke:none}
.violoncel-under{fill:var(--muted)!important;font-weight:600!important}
.violoncel-n.on .violoncel-under{fill:var(--brass)!important}
.violoncel-ctl{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
.violoncel-ctl label{display:flex;align-items:center;gap:8px;font-size:.88rem;font-weight:600;color:var(--muted)}
.violoncel-ctl input[type=range]{width:120px}
.violoncel-play{display:grid;grid-template-columns:auto minmax(0,1fr);gap:22px;align-items:start}
.violoncel-fb{display:grid;grid-template-columns:auto repeat(var(--n),minmax(54px,74px));user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:#0b0f0e;border:1px solid #33443f;border-radius:10px;padding:6px 8px 10px 0;width:max-content;max-width:100%}
.violoncel-fb .lab{display:flex;align-items:center;justify-content:flex-end;padding:0 10px 0 12px;font-size:.78rem;font-weight:600;color:#9db0aa;white-space:nowrap}
.violoncel-fb .lab.tape{color:#e0a443}
.violoncel-fb .hd{text-align:center;font-size:.78rem;font-weight:700;color:#9db0aa;padding:4px 0 6px;line-height:1.2}
.violoncel-fb .hd b{display:block;color:#e9efe9;font-size:.95rem}
.violoncel-cell{position:relative;height:50px;border:0;background:none;padding:0;cursor:pointer;touch-action:none;display:grid;place-items:center;color:#e9efe9}
.violoncel-cell::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:var(--sw,2px);transform:translateX(-50%);background:linear-gradient(90deg,#8d7a55,#e7dcc2,#8d7a55)}
.violoncel-cell.tape::after{content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);background:rgba(224,164,67,.5)}
.violoncel-cell.nut{border-bottom:5px solid #d9d2bd}
.violoncel-cell.ext span{border-style:dashed;opacity:.8}
.violoncel-cell span{position:relative;z-index:1;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#1d2b28;border:1.5px solid #4a5f59;font-size:.86rem;font-weight:700;transition:transform .06s}
.violoncel-cell.nonames span{font-size:0}
.violoncel-cell:hover span{border-color:#e9efe9}
.violoncel-cell.on span{background:#e0a443;border-color:#e0a443;color:#14201e;transform:scale(1.08);opacity:1}
.violoncel-cell.hint span{box-shadow:0 0 0 3px rgba(224,164,67,.55)}
.violoncel-now{display:flex;flex-direction:column;gap:10px;min-width:0}
.violoncel-nowbox{display:flex;gap:14px;align-items:center;background:#1d2b28;border-radius:10px;padding:10px 14px;min-height:112px}
.violoncel-nowbox svg{width:128px;flex:0 0 auto;background:#f4f1e8;border-radius:8px;color:#16211f}
.violoncel-nowbox .big{font:800 2rem/1 var(--font-display)}
.violoncel-parts{display:grid;grid-template-columns:minmax(150px,210px) minmax(0,1fr);gap:16px;align-items:start}
.violoncel-parts svg{width:100%;height:auto;display:block}
.violoncel-parts .list{display:flex;flex-direction:column;gap:6px}
.violoncel-parts .list .btn{text-align:left;display:flex;gap:10px;align-items:center;min-height:40px;padding:6px 10px}
.violoncel-parts .list .btn i{font-style:normal;flex:0 0 22px;height:22px;border-radius:50%;background:#e0a443;color:#14201e;font-size:.78rem;font-weight:800;display:grid;place-items:center}
.violoncel-hot{cursor:pointer}
.violoncel-hot circle{fill:#e0a443;stroke:#14201e;stroke-width:1.5}
.violoncel-hot.sel circle{fill:#fff;stroke:#e0a443;stroke-width:3}
.violoncel-hot text{font:800 11px var(--font-body);fill:#14201e;text-anchor:middle}
.violoncel-desc{background:#1d2b28;border-radius:10px;padding:10px 14px;min-height:74px}
.violoncel-bowsvg{width:100%;min-width:540px;height:auto;display:block}
.violoncel-check{display:flex;flex-direction:column;gap:4px}
.violoncel-check label{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;min-height:40px;cursor:pointer}
.violoncel-check input{width:20px;height:20px;margin-top:2px;accent-color:#e0a443;flex:0 0 auto}
.violoncel-meter{position:relative;height:34px;border-radius:8px;background:#1d2b28;overflow:hidden}
.violoncel-meter::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:2px;background:#e9efe9;opacity:.7}
.violoncel-meter .zone{position:absolute;top:0;bottom:0;left:45%;width:10%;background:rgba(95,195,145,.28)}
.violoncel-meter .mark{position:absolute;top:4px;bottom:4px;width:8px;margin-left:-4px;border-radius:4px;background:#e0a443;transition:left .3s}
.violoncel-wide{width:100%;min-height:40px}
.violoncel-stats{display:flex;flex-wrap:wrap;gap:8px 18px;font-weight:600}
.violoncel-stats b{font:800 1.3rem var(--font-display);margin-right:4px}
.violoncel-quiz{display:grid;grid-template-columns:minmax(0,230px) minmax(0,1fr);gap:20px;align-items:center}
.violoncel-quiz svg{width:100%;background:#f4f1e8;border-radius:10px;color:#16211f}
.violoncel-answers{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:8px}
.violoncel-answers .btn{min-height:48px;font-size:1.02rem}
.violoncel-answers .btn.ok{background:#23794f;border-color:#5fc391;color:#fff}
.violoncel-answers .btn.no{background:#8f2b22;border-color:#ef7d70;color:#fff}
.violoncel-fb-msg{min-height:1.6em;font-weight:600}
.violoncel-tbl{border-collapse:collapse;width:100%;font-size:.94rem}
.violoncel-tbl th,.violoncel-tbl td{border-bottom:1px solid var(--line);padding:8px 10px 8px 0;text-align:left;white-space:nowrap}
.violoncel-tbl td.t{color:var(--brass);font-weight:700}
.violoncel-legend{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:.88rem;color:var(--muted)}
.violoncel-legend svg{width:16px;height:16px;vertical-align:-3px;color:var(--ink)}
@media (max-width:800px){
  .violoncel-play{grid-template-columns:minmax(0,1fr)}
  .violoncel-now{display:contents}
  .violoncel-nowbox{order:-1}
  .violoncel-quiz{grid-template-columns:minmax(0,1fr)}
  .violoncel-quiz svg{max-width:210px;margin:0 auto;display:block}
  .violoncel-fb{grid-template-columns:auto repeat(var(--n),minmax(50px,1fr))}
  .violoncel-fb .lab{padding:0 8px 0 10px;font-size:.74rem}
}
@media (max-width:520px){
  .violoncel-parts{grid-template-columns:minmax(0,1fr)}
  .violoncel-parts svg{max-width:190px;margin:0 auto}
  .violoncel-nowbox svg{width:104px}
}`;
    document.head.appendChild(st);
  }

  /* ---------- portativ în cheia Fa (SVG) ---------- */
  const TOP = 52, BOT = TOP + 40, SH = 142;
  const stepOf = (name) => { const m = /^([A-G])([#b]?)(\d)$/.exec(name); return 'CDEFGAB'.indexOf(m[1]) + 7 * Number(m[3]); };
  const yOf = (st) => BOT - (st - 18) * 5; // Sol2 (G2) = prima linie de jos
  const KEYS = { C: [], G: [6], D: [6, 1] };
  const NW = (d) => (d <= 0.5 ? 1 : d <= 1 ? 1.3 : d <= 1.5 ? 1.55 : d <= 2 ? 1.75 : d <= 3 ? 2 : 2.3);
  const sharpPath = (x, y) => `<path d="M${x - 2} ${y - 7}v14M${x + 2} ${y - 8}v14" stroke-width="1"/><path d="M${x - 4.5} ${y - 1.2}l9 -3M${x - 4.5} ${y + 4.2}l9 -3" stroke-width="2.2"/>`;
  const flatPath = (x, y) => `<path d="M${x - 3} ${y - 12}v16c7 -4 8 -10 0 -8" stroke-width="1.4" fill="none"/>`;
  // numele „scris” al unei note de pe grif (cu bemol unde e cazul): Si♭ pe coarda Sol -> 'Bb2'
  const spell = (s, r) => { const nm = STR[s].names[r], midi = STR[s].midi + r, L = { Do: 'C', Re: 'D', Mi: 'E', Fa: 'F', Sol: 'G', La: 'A', Si: 'B' }[nm.replace(/[♯♭]/, '')];
    return nm.includes('♭') ? L + 'b' + (Math.floor((midi + 1) / 12) - 1) : nm.includes('♯') ? L + '#' + (Math.floor((midi - 1) / 12) - 1) : L + (Math.floor(midi / 12) - 1); };
  const bowDown = (x, y) => `<path d="M${x - 4} ${y + 4}v-7h8v7" stroke-width="1.3" fill="none"/><path d="M${x - 4.6} ${y - 3.4}h9.2" stroke-width="3"/>`;
  const bowUp = (x, y) => `<path d="M${x - 4} ${y - 4}l4 9l4 -9" stroke-width="1.5" fill="none"/>`;
  const CLEF = (x) => `<g transform="translate(${x},${TOP})" stroke="none" fill="currentColor"><circle cx="6.5" cy="11" r="3.7"/><path d="M3 12.5C1.5 3 10-2.5 16-.6 25 2 27 12 21 21 17 27 11 31 3.5 35l-.6-1C10 29.500 17.500 23 17.500 11.500 17.500 5 15 1.300 11.500 1.300 7.500 1.300 4.800 5 5.200 11Z"/><circle cx="29" cy="5" r="2"/><circle cx="29" cy="15" r="2"/></g>`;

  // Parsează „F#3:1 G3 | (A3 B3) C4:2” -> măsuri de note. Durata implicită = 1 timp.
  function parse(str) {
    let idx = 0, t = 0, down = true, inSlur = false;
    return str.split('|').map((ms) => ms.trim().split(/\s+/).filter(Boolean).map((tok) => {
      const open = tok[0] === '(', close = tok[tok.length - 1] === ')';
      const [name, d] = tok.replace(/[()]/g, '').split(':');
      const n = { name, midi: M.midi(name), dur: d ? Number(d) : 1, idx: idx++, t, slurStart: open, slurEnd: close, cont: inSlur };
      if (!inSlur) { n.bowDir = down ? 'd' : 'u'; down = !down; }
      if (open) inSlur = true; if (close) inSlur = false;
      t += n.dur; return n;
    }));
  }

  function drawSystem(measures, o) {
    const W = o.W, keyPcs = KEYS[o.key || 'C'];
    let s = '', x = 6;
    const lines = (x2) => { let r = ''; for (let i = 0; i < 5; i++) r += `<path d="M2 ${TOP + i * 10}H${x2}" stroke-width="1"/>`; return r; };
    s += CLEF(x); x += 40;
    keyPcs.forEach((pc) => { s += sharpPath(x + 4, pc === 6 ? yOf(24) : yOf(21)); x += 11; });
    if (keyPcs.length) x += 4;
    if (o.meter) { s += `<text x="${x + 6}" y="${TOP + 18}" class="violoncel-ts">${o.meter[0]}</text><text x="${x + 6}" y="${TOP + 38}" class="violoncel-ts">${o.meter[1]}</text>`; x += 20; }
    const PAD = 0.55;
    let total = 0; measures.forEach((m) => { total += PAD; m.forEach((n) => (total += NW(n.dur))); });
    const unit = Math.min((W - x - 6) / total, o.cap || 32);
    const pos = [];
    measures.forEach((m, mi) => {
      x += unit * PAD;
      m.forEach((n) => {
        const w = NW(n.dur) * unit, cx = x + Math.min(w * 0.42, 15), st = stepOf(n.name), y = yOf(st), up = st < 22;
        pos[n.idx] = { x: cx, y, up };
        let g = `<g class="violoncel-n" data-i="${n.idx}"><rect x="${x}" y="0" width="${w}" height="${SH}" fill="transparent" stroke="none"/>`;
        for (let l = 16; l >= st; l -= 2) g += `<path d="M${cx - 9} ${yOf(l)}h18" stroke-width="1.2"/>`;
        for (let l = 28; l <= st; l += 2) g += `<path d="M${cx - 9} ${yOf(l)}h18" stroke-width="1.2"/>`;
        if (n.name.includes('#') && !keyPcs.includes(n.midi % 12)) g += sharpPath(cx - 13, y);
        if (n.name.includes('b')) g += flatPath(cx - 12, y);
        const hollow = n.dur >= 2;
        g += `<ellipse cx="${cx}" cy="${y}" rx="${hollow ? 5.4 : 5.8}" ry="${hollow ? 3.6 : 4.1}" transform="rotate(-20 ${cx} ${y})" ${hollow ? 'fill="none" stroke-width="1.8"' : 'stroke="none" fill="currentColor"'}/>`;
        if (n.dur < 4) {
          const sx = up ? cx + 5.1 : cx - 5.1, sy = up ? y - 29 : y + 29;
          g += `<path d="M${sx} ${y + (up ? -1.5 : 1.5)}V${sy}" stroke-width="1.3"/>`;
          if (n.dur === 0.5) g += up ? `<path d="M${sx} ${sy}c1 7 8 8 6.500 17" stroke-width="1.6" fill="none"/>` : `<path d="M${sx} ${sy}c1 -7 8 -8 6.500 -17" stroke-width="1.6" fill="none"/>`;
        }
        if (n.dur === 1.5 || n.dur === 3) g += `<circle cx="${cx + 10.5}" cy="${st % 2 === 0 ? y - 5 : y}" r="1.7" stroke="none" fill="currentColor"/>`;
        if (o.bows !== false && n.bowDir) g += n.bowDir === 'd' ? bowDown(cx, 10) : bowUp(cx, 10);
        if (o.fingers !== false) g += `<text x="${cx}" y="31" text-anchor="middle" font-size="12">${place(n.midi).finger}</text>`;
        if (o.under === 'name') g += `<text x="${cx}" y="${SH - 6}" text-anchor="middle" font-size="10.5" class="violoncel-under">${M.ro(n.midi)}</text>`;
        else if (o.under !== false) g += `<text x="${cx}" y="${SH - 6}" text-anchor="middle" font-size="10.5" class="violoncel-under">${STR[place(n.midi).s].rom}</text>`;
        s += g + '</g>'; x += w;
      });
      s += `<path d="M${x} ${TOP}V${BOT}" stroke-width="${o.final && mi === measures.length - 1 ? 2.6 : 1}"/>`;
    });
    // legato
    measures.forEach((m) => m.forEach((n) => {
      if (!n.slurStart) return;
      let e = n; const flat = [].concat(...measures); for (let k = flat.indexOf(n); k < flat.length; k++) { e = flat[k]; if (e.slurEnd) break; }
      const a = pos[n.idx], b = pos[e.idx], above = !a.up, dy = above ? -1 : 1;
      const ya = a.y + dy * 9, yb = b.y + dy * 9, my = (above ? Math.min(ya, yb) : Math.max(ya, yb)) + dy * 9;
      s += `<path d="M${a.x} ${ya}Q${(a.x + b.x) / 2} ${my} ${b.x} ${yb}" stroke-width="1.5" fill="none"/>`;
    }));
    return `<svg class="violoncel-sys" viewBox="0 0 ${W} ${SH}" fill="none" stroke="currentColor" stroke-linecap="butt" role="img" aria-label="${o.label || 'Portativ în cheia Fa'}">${lines(x)}${s}</svg>`
      .replace(/class="violoncel-ts"/g, 'text-anchor="middle" font-size="19" font-weight="800" stroke="none" fill="currentColor" style="font-family:var(--font-display)"');
  }
  // Un portativ mic cu o singură notă (sau gol).
  function miniStaff(name) {
    const m = name ? [[{ name, midi: M.midi(name), dur: 4, idx: 0 }]] : [[]];
    return drawSystem(m, { W: 118, bows: false, fingers: false, under: false, cap: 34, label: 'Notă pe portativ în cheia Fa' });
  }

  /* ---------- partitură cu redare ---------- */
  // o: {title, key:'C'|'G'|'D', meter:[4,4], bpm, pizz, toggle (arată arco/pizz), under:'name', bows, fingers}
  function score(el, str, o) {
    o = o || {};
    const measures = parse(str), notes = [].concat(...measures);
    const narrow = window.innerWidth < 700, per = o.per || (narrow ? 2 : 4), W = narrow ? 340 : 740;
    const sheet = h('div.violoncel-sheet');
    if (o.title) sheet.append(h('h4', o.title));
    for (let i = 0; i < measures.length; i += per) {
      const box = h('div', { html: drawSystem(measures.slice(i, i + per), { W, key: o.key, meter: i === 0 ? o.meter : null, bows: o.bows, fingers: o.fingers, under: o.under, final: i + per >= measures.length, cap: narrow ? 30 : 34 }) });
      sheet.append(box.firstChild);
    }
    const gs = []; sheet.querySelectorAll('.violoncel-n').forEach((g) => (gs[Number(g.dataset.i)] = g));
    const st = { bpm: o.bpm || 80, pizz: !!o.pizz, click: false, playing: false };
    let timer = null, touts = [], voices = [];
    const light = (i) => gs.forEach((g, k) => g.classList.toggle('on', k === i));
    function stop() {
      if (timer) clearInterval(timer); timer = null; touts.forEach(clearTimeout); touts = [];
      voices.forEach((v) => { try { v.stop(); } catch (e) {} }); voices = [];
      st.playing = false; light(-1); btn.textContent = '▶ Ascultă';
    }
    function play() {
      stop(); st.playing = true; btn.textContent = '■ Oprește';
      const spb = 60 / st.bpm, lead = st.click ? 4 : 0, t0 = A.now() + 0.12 + lead * spb;
      const total = notes[notes.length - 1].t + notes[notes.length - 1].dur;
      let next = 0, beat = -lead;
      const tick = () => {
        const now = A.now();
        while (st.click && beat < total && t0 + beat * spb < now + 0.2) { A.tone(beat % (o.meter ? o.meter[0] : 4) === 0 ? 1568 : 1046, { when: t0 + beat * spb, dur: 0.03, type: 'square', gain: 0.09, release: 0.03 }); beat++; }
        while (next < notes.length && t0 + notes[next].t * spb < now + 0.2) {
          const n = notes[next], when = t0 + n.t * spb, d = n.dur * spb, i = next;
          const legato = n.cont || n.slurStart;
          voices.push(st.pizz ? pizz(n.midi, { when }) : bow(n.midi, { when, dur: legato && !n.slurEnd ? d + 0.03 : Math.max(0.12, d - 0.09), attack: n.cont ? 0.035 : 0.07, gain: 0.21, vib: n.dur >= 2 ? { depth: 10 } : null }));
          if (voices.length > 12) voices.shift();
          touts.push(setTimeout(() => light(i), Math.max(0, (when - now) * 1000)));
          next++;
        }
        if (next >= notes.length && now > t0 + total * spb + 0.1) stop();
      };
      timer = setInterval(tick, 40); tick(); S.onLeave(stop);
    }
    gs.forEach((g, i) => g.addEventListener('click', () => { if (st.playing) return; light(i); st.pizz ? pizz(notes[i].midi) : bow(notes[i].midi, { dur: 0.7, attack: 0.06 }); }));
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (st.playing ? stop() : play()) }, '▶ Ascultă');
    const lab = h('span.num', st.bpm + ' BPM');
    const rng = h('input', { type: 'range', min: 40, max: 160, step: 2, value: st.bpm, 'aria-label': 'Tempo', oninput: () => { st.bpm = +rng.value; lab.textContent = st.bpm + ' BPM'; } });
    const ctl = h('div.violoncel-ctl', btn, h('label', 'Tempo', rng, lab));
    const clk = h('button.btn', { type: 'button', 'aria-pressed': 'false', title: 'Patru bătăi înainte, apoi metronom pe fiecare timp', onclick: () => { st.click = !st.click; clk.setAttribute('aria-pressed', String(st.click)); } }, 'Metronom');
    ctl.append(clk);
    if (o.toggle !== false) {
      const tg = h('button.btn', { type: 'button', 'aria-pressed': String(st.pizz), onclick: () => { st.pizz = !st.pizz; tg.setAttribute('aria-pressed', String(st.pizz)); tg.textContent = st.pizz ? 'Pizzicato' : 'Arco'; } }, st.pizz ? 'Pizzicato' : 'Arco');
      tg.title = 'Comută între arcuș (arco) și ciupit (pizzicato)';
      ctl.append(tg);
    }
    sheet.append(ctl);
    el.append(sheet);
    return { stop };
  }
  function legend() {
    return h('div.violoncel-legend', {
      html: `<span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor">${bowDown(8, 8)}</svg> arcuș în jos (tras, de la talon spre vârf)</span>
<span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor">${bowUp(8, 8)}</svg> arcuș în sus (împins, de la vârf spre talon)</span>
<span><b>0–4</b> deasupra notei: degetul (0 = coardă liberă)</span><span><b>I–IV</b> dedesubt: coarda (I = La, II = Re, III = Sol, IV = Do)</span>`,
    });
  }

  /* ---------- grif cântabil ---------- */
  // o: {strings:[indici în STR], rows:[semitonuri], mode:()=>'arco'|'pizz', vib:()=>bool, onNote(midi|null), names:()=>bool}
  function fingerboard(o) {
    const strings = o.strings || [0, 1, 2, 3], rows = o.rows || [0, 1, 2, 3, 4, 5, 6];
    const H = holder(), cells = {};
    const fb = h('div.violoncel-fb', { style: '--n:' + strings.length, role: 'group', 'aria-label': 'Griful violoncelului, văzut din față' });
    fb.append(h('div'));
    strings.forEach((s) => fb.append(h('div.hd', h('b', STR[s].ro), STR[s].en + ' · ' + STR[s].rom)));
    const press = (s, r, key) => { const c = cells[s + ':' + r]; if (!c) return; const midi = STR[s].midi + r; H.start(key, midi, o.mode ? o.mode() : 'arco', o.vib ? o.vib() : false); c.classList.add('on'); c._keys = (c._keys || 0) + 1; if (o.onNote) o.onNote(midi, s, r); };
    const release = (s, r, key) => { const c = cells[s + ':' + r]; if (!c) return; H.stop(key); c._keys = Math.max(0, (c._keys || 0) - 1); if (!c._keys) c.classList.remove('on'); };
    rows.forEach((r) => {
      const tape = r >= 2 && r <= 5;
      fb.append(h('div.lab' + (tape ? '.tape' : ''), ROW_LABEL[r]));
      strings.forEach((s) => {
        const c = h('button.violoncel-cell' + (tape ? '.tape' : '') + (r === 0 ? '.nut' : '') + (r === 1 || r === 6 ? '.ext' : ''), {
          type: 'button', style: '--sw:' + [5, 4, 3, 2][s] + 'px',
          'aria-label': STR[s].names[r] + ', coarda ' + STR[s].ro + ', ' + ROW_LABEL[r],
        }, h('span', STR[s].names[r]));
        let downId = null;
        c.addEventListener('pointerdown', (e) => { e.preventDefault(); downId = e.pointerId; press(s, r, 'p' + e.pointerId); });
        const up = (e) => { if (downId !== e.pointerId) return; downId = null; release(s, r, 'p' + e.pointerId); };
        c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', up);
        c.addEventListener('contextmenu', (e) => e.preventDefault());
        c.addEventListener('click', (e) => { if (e.detail !== 0) return; press(s, r, 'kb'); setTimeout(() => release(s, r, 'kb'), 700); });
        cells[s + ':' + r] = c; fb.append(c);
      });
    });
    const all = () => { H.all(); Object.values(cells).forEach((c) => { c.classList.remove('on'); c._keys = 0; }); };
    S.onLeave(all);
    const onBlur = () => all(); window.addEventListener('blur', onBlur); S.onLeave(() => window.removeEventListener('blur', onBlur));
    return { el: fb, press, release, all, cells, setNames(v) { Object.values(cells).forEach((c) => c.classList.toggle('nonames', !v)); }, hint(list) { Object.keys(cells).forEach((k) => cells[k].classList.toggle('hint', !!list && list.includes(k))); } };
  }
  // grif mic pentru lecții, cu comutator arco/pizz
  function lessonBoard(el, o) {
    let mode = o.mode || 'arco';
    const info = h('p.muted.small', o.text || 'Ține apăsat ca să tragi arcușul; ridică degetul ca să oprești.');
    const fb = fingerboard({ strings: o.strings, rows: o.rows, mode: () => mode, onNote: (midi, s, r) => { info.textContent = 'Ai cântat ' + STR[s].names[r] + ' — coarda ' + STR[s].ro + ', ' + ROW_LABEL[r] + '.'; } });
    const tg = h('button.btn', { type: 'button', 'aria-pressed': String(mode === 'pizz'), onclick: () => { mode = mode === 'arco' ? 'pizz' : 'arco'; tg.textContent = mode === 'arco' ? 'Arco (cu arcușul)' : 'Pizzicato (ciupit)'; tg.setAttribute('aria-pressed', String(mode === 'pizz')); } }, mode === 'arco' ? 'Arco (cu arcușul)' : 'Pizzicato (ciupit)');
    if (o.hint) fb.hint(o.hint);
    el.append(h('div.stage', h('div.row', h('span.eyebrow', { style: { color: '#e0a443' } }, o.title || 'Încearcă'), o.fixed ? null : tg), h('div.scroll-x', fb.el), info));
    return fb;
  }
  /* ---------- potrivirea intonației (și acordare) ---------- */
  // o: {pool:[midi], seq:bool (în ordine), tuning:bool, storeKey}
  function matcher(el, o) {
    const st = { i: -1, midi: 57, center: 500, ref: null, mine: null, checked: false, tries: 0, sum: 0, good: 0 };
    const best = () => S.store.get(ID + '.' + o.storeKey, null);
    const cents = () => (Number(sl.value) - st.center) * 0.15;
    const myHz = () => M.freq(st.midi) * Math.pow(2, cents() / 1200);
    const title = h('h3'), sub = h('p.muted.small'), msg = h('p.violoncel-fb-msg', { 'aria-live': 'polite' });
    const mark = h('div.mark', { style: { left: '50%', display: 'none' } });
    const meter = h('div.violoncel-meter', { role: 'img', 'aria-label': 'Abaterea față de nota corectă' }, h('div.zone'), mark);
    const sl = h('input.violoncel-wide', { type: 'range', min: 0, max: 1000, step: 1, value: 500, 'aria-label': o.tuning ? 'Microacordor' : 'Poziția degetului pe coardă', oninput: () => { if (st.mine) st.mine.setFreq(myHz(), 0.02); } });
    const stopAll = () => { if (st.ref) st.ref.stop(); if (st.mine) st.mine.stop(); st.ref = st.mine = null; bRef.setAttribute('aria-pressed', 'false'); bMine.setAttribute('aria-pressed', 'false'); };
    const bRef = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (st.ref) { st.ref.stop(); st.ref = null; } else { st.ref = bow(st.midi, { gain: 0.15 }); S.onLeave(stopAll); } bRef.setAttribute('aria-pressed', String(!!st.ref)); } }, o.tuning ? 'Nota de referință' : 'Nota-țintă');
    const bMine = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (st.mine) { st.mine.stop(); st.mine = null; } else { st.mine = bow(null, { hz: myHz(), gain: 0.15 }); S.onLeave(stopAll); } bMine.setAttribute('aria-pressed', String(!!st.mine)); } }, o.tuning ? 'Coarda ta' : 'Nota ta');
    const nudge = (d) => { sl.value = Math.max(0, Math.min(1000, Number(sl.value) + d)); if (st.mine) st.mine.setFreq(myHz(), 0.02); };
    const stats = h('div.violoncel-stats');
    const drawStats = () => { const b = best(); stats.replaceChildren(h('span', h('b.num', String(st.tries)), 'încercări'), h('span', h('b.num', String(st.good)), 'curate (sub 6 cenți)'), h('span', h('b.num', st.tries ? (st.sum / st.tries).toFixed(1) : '–'), 'cenți abatere medie'), h('span', h('b.num', b == null ? '–' : b.toFixed(1)), 'cea mai bună potrivire (cenți)')); };
    function next() {
      stopAll();
      if (o.seq) st.i = (st.i + 1) % o.pool.length; else { let k; do { k = Math.floor(Math.random() * o.pool.length); } while (o.pool.length > 1 && k === st.i); st.i = k; }
      st.midi = o.pool[st.i]; st.center = 360 + Math.floor(Math.random() * 280);
      const off = (18 + Math.random() * 30) * (Math.random() < 0.5 ? -1 : 1); // 18–48 cenți distanță la pornire
      sl.value = Math.round(st.center + off / 0.15); st.checked = false;
      title.textContent = o.tuning ? 'Coarda ' + M.ro(st.midi) + ' (' + M.name(st.midi) + ') — ' + M.freq(st.midi).toFixed(1) + ' Hz' : M.ro(st.midi) + ' (' + M.name(st.midi) + ')';
      sub.textContent = o.tuning ? 'Coarda ' + STR[place(st.midi).s].rom + '. Pornește ambele sunete și mișcă microacordorul până dispar bătăile.' : 'Se cântă pe ' + placeText(st.midi) + '. Pornește ambele sunete și alunecă „degetul” până când nu mai auzi bătăi.';
      msg.textContent = ''; msg.className = 'violoncel-fb-msg'; mark.style.display = 'none'; bCheck.disabled = false;
    }
    function check() {
      if (st.checked) return; st.checked = true; bCheck.disabled = true;
      const c = cents(), a = Math.abs(c);
      st.tries++; st.sum += a; if (a < 6) st.good++;
      const b = best(); if (b == null || a < b) S.store.set(ID + '.' + o.storeKey, Math.round(a * 10) / 10);
      mark.style.display = ''; mark.style.left = Math.max(2, Math.min(98, 50 + c)) + '%';
      const dir = c > 0 ? 'prea sus' : 'prea jos';
      msg.textContent = a < 3 ? 'Curat! Abatere de doar ' + a.toFixed(1) + ' cenți.' : a < 6 ? 'Foarte bine: ' + a.toFixed(1) + ' cenți ' + dir + ' — aproape imperceptibil.' : a < 15 ? 'Aproape: ' + a.toFixed(1) + ' cenți ' + dir + '. Ascultă bătăile și mai încearcă.' : 'Fals: ' + a.toFixed(1) + ' cenți ' + dir + '. Mișcă lent și oprește-te când sunetele se contopesc.';
      msg.className = 'violoncel-fb-msg'; msg.style.color = a < 6 ? '#5fc391' : a < 15 ? '#e0a443' : '#ef7d70';
      drawStats();
    }
    const bCheck = h('button.btn.primary', { type: 'button', onclick: check }, 'Verifică');
    el.append(h('div.stage',
      h('div.col', { style: { gap: '4px' } }, title, sub),
      h('div.row', bRef, bMine),
      h('div.col', { style: { gap: '6px' } },
        h('span.small.muted', o.tuning ? 'Microacordor (stânga = mai jos, dreapta = mai sus)' : 'Degetul pe coardă (stânga = spre melc, mai jos; dreapta = spre căluș, mai sus)'),
        sl,
        h('div.row', h('button.btn', { type: 'button', onclick: () => nudge(-13), 'aria-label': 'Puțin mai jos' }, '◀ puțin mai jos'), h('button.btn', { type: 'button', onclick: () => nudge(13), 'aria-label': 'Puțin mai sus' }, 'puțin mai sus ▶'))),
      h('div.row', bCheck, h('button.btn', { type: 'button', onclick: next }, o.seq ? 'Coarda următoare' : 'Altă notă')),
      meter, h('div.row.small.muted', { style: { justifyContent: 'space-between' } }, h('span', '−50 cenți (jos)'), h('span', 'curat'), h('span', '+50 cenți (sus)')),
      msg, stats));
    next(); drawStats();
  }

  /* ---------- desene: violoncel și arcuș ---------- */
  const PARTS = [
    { n: 'Melcul și cuiele', x: 100, y: 22, d: 'Capătul sculptat al gâtului. În cutia cuielor stau cele patru cuie de lemn pe care se înfășoară corzile; cu ele faci acordarea „mare”.' },
    { n: 'Gâtul și tastiera (griful)', x: 100, y: 130, d: 'Tastiera este o limbă lungă de abanos, fără taste (praguri). Mâna stângă apasă corzile pe ea; locul exact al degetului hotărăște înălțimea notei.' },
    { n: 'Corzile', x: 100, y: 245, d: 'Patru corzi acordate în cvinte: Do (C2), Sol (G2), Re (D3) și La (A3). Privit din față, Do — cea mai groasă — este în stânga, iar La în dreapta.' },
    { n: 'Efurile', x: 66, y: 352, d: 'Cele două deschideri în formă de „f” prin care iese sunetul. Sub piciorul călușului dinspre coarda La se află popicul (sufletul), un bețișor care leagă fața de spate.' },
    { n: 'Călușul', x: 100, y: 352, d: 'Piesa de paltin care ține corzile ridicate și le transmite vibrația către fața instrumentului. Nu este lipit: îl țin pe loc doar corzile. Arcușul trece între căluș și capătul tastierei.' },
    { n: 'Cordarul și microacordoarele', x: 100, y: 408, d: 'Cordarul prinde corzile jos. Șuruburile mici de pe el (microacordoarele) sunt pentru corecții fine de acordaj — pe ele le folosești zi de zi.' },
    { n: 'Pivotul (spike)', x: 100, y: 490, d: 'Tija metalică reglabilă care sprijină violoncelul de podea. Îi reglezi lungimea după înălțimea ta și o strângi cu șurubul. Vârful e ascuțit: folosește un opritor sau o curea ca să nu alunece și să nu zgârie podeaua.' },
    { n: 'Corpul: fața, spatele, eclisele', x: 150, y: 400, d: 'Cutia de rezonanță. Fața este din molid, spatele și eclisele (pereții laterali) din paltin. Scobiturile laterale în formă de C lasă loc arcușului pe corzile Do și La.' },
  ];
  function celloSVG() {
    let s = `<svg viewBox="0 0 200 520" role="img" aria-label="Schema unui violoncel văzut din față">
<path d="M100 455V508" stroke="#c9d2cd" stroke-width="3"/><path d="M96 508h8l-4 9z" fill="#c9d2cd"/>
<path d="M100 185C60 185 42 205 42 235 42 258 56 268 62 278 54 292 54 312 62 326 40 338 26 365 26 395 26 435 60 455 100 455 140 455 174 435 174 395 174 365 160 338 138 326 146 312 146 292 138 278 144 268 158 258 158 235 158 205 140 185 100 185Z" fill="#9a4f22" stroke="#5c2c10" stroke-width="2.5"/>
<path d="M100 192C64 192 49 209 49 235 49 256 62 264 69 277 60 292 60 312 69 327 46 341 33 366 33 395 33 430 64 448 100 448 136 448 167 430 167 395 167 366 154 341 131 327 140 312 140 292 131 277 138 264 151 256 151 235 151 209 136 192 100 192Z" fill="#b5642c"/>
<path d="M74 332c-7 3-7 12 0 16s5 26-2 30M126 332c7 3 7 12 0 16s-5 26 2 30" stroke="#2a1508" stroke-width="3.2" fill="none" stroke-linecap="round"/>
<rect x="88" y="28" width="24" height="36" rx="4" fill="#6d3716"/>
<path d="M100 8a11 11 0 1 1-.1 0Z" fill="#6d3716"/><circle cx="100" cy="19" r="4.500" fill="#b5642c"/>
<path d="M88 38H70M88 52H70M112 38h18M112 52h18" stroke="#2a1508" stroke-width="5" stroke-linecap="round"/>
<path d="M91 64h18l4 236H87Z" fill="#17120f"/>
<path d="M94 386h12l8-12H86Z M90 374h20l-3 62H93Z" fill="#17120f"/>
<path d="M95 64L93 376M98.500 64L98 376M101.500 64L102 376M105 64L107 376" stroke="#e7dcc2" stroke-width="1.100"/>
<path d="M78 352h44" stroke="#e8d6ac" stroke-width="5" stroke-linecap="round"/>
<circle cx="93.500" cy="382" r="2" fill="#e0a443"/><circle cx="98" cy="382" r="2" fill="#e0a443"/><circle cx="102" cy="382" r="2" fill="#e0a443"/><circle cx="106.500" cy="382" r="2" fill="#e0a443"/>
<path d="M100 436v19" stroke="#17120f" stroke-width="2"/>`;
    const HOT = [[132, 22], [128, 120], [128, 240], [52, 356], [132, 344], [130, 412], [122, 492], [156, 408]];
    const TO = [[112, 26], [110, 120], [106, 240], [70, 356], [120, 351], [110, 408], [102, 492], [150, 408]];
    PARTS.forEach((p, i) => { s += `<path d="M${HOT[i][0]} ${HOT[i][1]}L${TO[i][0]} ${TO[i][1]}" stroke="#e0a443" stroke-width="1.2"/><g class="violoncel-hot" data-i="${i}"><circle cx="${HOT[i][0]}" cy="${HOT[i][1]}" r="10"/><text x="${HOT[i][0]}" y="${HOT[i][1] + 4}">${i + 1}</text></g>`; });
    return s + '</svg>';
  }
  function partsDemo(el) {
    const desc = h('div.violoncel-desc', { 'aria-live': 'polite' });
    const fig = h('div', { html: celloSVG() }), list = h('div.list');
    const sel = (i) => {
      fig.querySelectorAll('.violoncel-hot').forEach((g) => g.classList.toggle('sel', Number(g.dataset.i) === i));
      [...list.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      desc.replaceChildren(h('b', (i + 1) + '. ' + PARTS[i].n), h('p.small', { style: { marginTop: '4px' } }, PARTS[i].d));
    };
    PARTS.forEach((p, i) => list.append(h('button.btn', { type: 'button', onclick: () => sel(i) }, h('i', String(i + 1)), p.n)));
    fig.querySelectorAll('.violoncel-hot').forEach((g) => g.addEventListener('click', () => sel(Number(g.dataset.i))));
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Atinge un număr sau un nume'), h('div.violoncel-parts', fig, h('div.col', list, desc))));
    sel(6);
  }
  function bowSVG() {
    return `<svg class="violoncel-bowsvg" viewBox="0 0 420 118" role="img" aria-label="Arcușul și locul degetelor pe talon">
<path d="M34 40C150 47 290 44 398 30" stroke="#8a4a22" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M398 28l8 2-3 24-8-3z" fill="#8a4a22"/>
<path d="M62 62H398" stroke="#efe9d8" stroke-width="3"/>
<rect x="40" y="42" width="34" height="22" rx="3" fill="#17120f" stroke="#5a4a3a"/><circle cx="57" cy="53" r="4" fill="#d9e2dd"/>
<rect x="14" y="36" width="20" height="9" rx="2" fill="#c9d2cd"/>
<rect x="74" y="36" width="30" height="8" rx="2" fill="#c9d2cd" opacity=".75"/>
<g font-family="var(--font-body)" font-size="11" font-weight="700" fill="#e9efe9" text-anchor="middle">
<text x="24" y="28">șurub</text><text x="57" y="82">talon</text><text x="230" y="80">păr</text><text x="230" y="32">baghetă</text><text x="396" y="20">vârf</text>
</g>
<g font-family="var(--font-body)" font-size="10" font-weight="800" text-anchor="middle">
<circle cx="76" cy="47" r="8" fill="#e0a443"/><text x="76" y="50.500" fill="#14201e">P</text>
<circle cx="100" cy="34" r="8" fill="#e0a443"/><text x="100" y="37.500" fill="#14201e">1</text>
<circle cx="82" cy="30" r="8" fill="#e0a443"/><text x="82" y="33.500" fill="#14201e">2</text>
<circle cx="64" cy="30" r="8" fill="#e0a443"/><text x="64" y="33.500" fill="#14201e">3</text>
<circle cx="46" cy="31" r="8" fill="#e0a443"/><text x="46" y="34.500" fill="#14201e">4</text>
</g>
<text x="210" y="108" font-family="var(--font-body)" font-size="11" fill="#9db0aa" text-anchor="middle">P = policele (dedesubt, îndoit) · 1 arătător · 2 mijlociu · 3 inelar · 4 degetul mic</text>
</svg>`;
  }
  function checklist(el, key, title, items) {
    const saved = S.store.get(ID + '.' + key, {});
    const count = h('span.small.muted.num');
    const upd = () => { const n = items.filter((_, i) => saved[i]).length; count.textContent = n + ' din ' + items.length + ' bifate'; };
    const box = h('div.violoncel-check');
    items.forEach((t, i) => { const cb = h('input', { type: 'checkbox', checked: !!saved[i], onchange: () => { saved[i] = cb.checked ? 1 : 0; S.store.set(ID + '.' + key, saved); upd(); } }); box.append(h('label', cb, h('span', t))); });
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, title), count), box)); upd();
  }

  /* ---------- demonstrație vibrato ---------- */
  function vibratoDemo(el) {
    const st = { midi: 54, rate: 5.2, depth: 16, on: true, v: null };
    const stop = () => { if (st.v) st.v.stop(); st.v = null; btn.textContent = '▶ Ține arcușul pe coardă'; };
    const start = () => { if (st.v) st.v.stop(); st.v = bow(st.midi, { vib: st.on && st.depth > 0 ? { rate: st.rate, depth: st.depth, delay: 0.15 } : null }); btn.textContent = '■ Ridică arcușul'; S.onLeave(stop); };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (st.v ? stop() : start()) }, '▶ Ține arcușul pe coardă');
    const lr = h('span.num', st.rate.toFixed(1) + ' oscilații/s'), ld = h('span.num', '±' + st.depth + ' cenți');
    const sel = h('select.input', { 'aria-label': 'Nota', onchange: () => { st.midi = +sel.value; if (st.v) start(); } },
      [[52, 'Mi (coarda Re, deget 1)'], [54, 'Fa♯ (coarda Re, deget 3)'], [59, 'Si (coarda La, deget 1)'], [47, 'Si (coarda Sol, deget 3)'], [41, 'Fa (coarda Do, deget 4)']].map(([v, t]) => h('option', { value: v, selected: v === st.midi }, t)));
    const r = h('input', { type: 'range', min: 3, max: 8, step: 0.1, value: st.rate, 'aria-label': 'Viteza vibrato-ului', oninput: () => { st.rate = +r.value; lr.textContent = st.rate.toFixed(1) + ' oscilații/s'; }, onchange: () => { if (st.v) start(); } });
    const d = h('input', { type: 'range', min: 0, max: 45, step: 1, value: st.depth, 'aria-label': 'Amplitudinea vibrato-ului', oninput: () => { st.depth = +d.value; ld.textContent = '±' + st.depth + ' cenți'; }, onchange: () => { if (st.v) start(); } });
    const tg = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { st.on = !st.on; tg.setAttribute('aria-pressed', String(st.on)); tg.textContent = st.on ? 'Vibrato pornit' : 'Vibrato oprit (sunet drept)'; if (st.v) start(); } }, 'Vibrato pornit');
    const preset = (t, ra, de) => h('button.btn', { type: 'button', onclick: () => { st.rate = ra; st.depth = de; r.value = ra; d.value = de; lr.textContent = ra.toFixed(1) + ' oscilații/s'; ld.textContent = '±' + de + ' cenți'; st.on = true; tg.setAttribute('aria-pressed', 'true'); tg.textContent = 'Vibrato pornit'; start(); } }, t);
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Ascultă diferența'),
      h('div.row', btn, tg), h('label.field', 'Nota', sel),
      h('div.violoncel-ctl', h('label', { style: { color: '#9db0aa' } }, 'Viteză', r, lr), h('label', { style: { color: '#9db0aa' } }, 'Amplitudine', d, ld)),
      h('div.row', preset('Lent și larg (exercițiu)', 3.5, 30), preset('Cald, obișnuit', 5.2, 16), preset('Rapid și îngust', 7, 8)),
      h('p.muted.small', 'Un vibrato plăcut la violoncel are cam 5–6 oscilații pe secundă. Începe exercițiile mult mai lent, cu metronomul.')));
  }

  /* ---------- lecții ---------- */
  const EX = {
    libere1: 'A3:4 | A3:4 | D3:4 | D3:4 | G2:4 | G2:4 | C2:4 | C2:4',
    libere2: 'A3:2 A3:2 | D3:2 D3:2 | G2:2 G2:2 | C2:2 C2:2 | C2 C2 C2 C2 | G2 G2 G2 G2 | D3 D3 D3 D3 | A3 A3 A3:2',
    pizz: 'C2 G2 D3 A3 | A3 D3 G2 C2 | C2 C2 G2 G2 | D3 D3 A3:2',
    laRe3: 'D3 E3 F#3 G3 | A3 B3 C#4 D4 | D4 C#4 B3 A3 | G3 F#3 E3 D3',
    laRe2: 'D3 E3 F3 G3 | A3 B3 C4 D4 | D4 C4 B3 A3 | G3 F3 E3 D3',
    solDo: 'C2 D2 E2 F2 | G2 A2 B2 C3 | C3 B2 A2 G2 | F2 E2 D2 C2',
    solDo2: 'G2 A2 B2 A2 | G2 A2 B2 C3 | C2 D2 E2 D2 | C2 D2 E2 F2',
    citire: 'C2 D2 E2 F2 | G2 A2 B2 C3 | D3 E3 F3 G3 | A3 B3 C4:2',
    doMajor: 'C2 D2 E2 F2 | G2 A2 B2 C3 | D3 E3 F3 G3 | A3 B3 C4:2 | B3 A3 G3 F3 | E3 D3 C3 B2 | A2 G2 F2 E2 | D2 C2:3',
    doMajor1: 'C2 D2 E2 F2 | G2 A2 B2 C3 | C3 B2 A2 G2 | F2 E2 D2 C2',
    solMajor: 'G2 A2 B2 C3 | D3 E3 F#3 G3 | G3 F#3 E3 D3 | C3 B2 A2 G2',
    reMajor: 'D3 E3 F#3 G3 | A3 B3 C#4 D4 | D4 C#4 B3 A3 | G3 F#3 E3 D3',
    legato1: '(D3 E3) (F#3 G3) | (G3 F#3) (E3 D3) | (D3 E3 F#3 G3) | (G3 F#3 E3 D3)',
    legato2: 'D3:2 A3:2 | D3:2 A3:2 | (D3 A3) (D3 A3) | (G3 A3) (G3 A3) | (G2 D3) (G2 D3) | (C2 G2) C2:2',
    oda: 'F#3 F#3 G3 A3 | A3 G3 F#3 E3 | D3 D3 E3 F#3 | F#3:1.5 E3:.5 E3:2 | F#3 F#3 G3 A3 | A3 G3 F#3 E3 | D3 D3 E3 F#3 | E3:1.5 D3:.5 D3:2',
    stea: 'D3 D3 A3 A3 | B3 B3 A3:2 | G3 G3 F#3 F#3 | E3 E3 D3:2 | A3 A3 G3 G3 | F#3 F#3 E3:2 | A3 A3 G3 G3 | F#3 F#3 E3:2 | D3 D3 A3 A3 | B3 B3 A3:2 | G3 G3 F#3 F#3 | E3 E3 D3:2',
    frate: 'G2 A2 B2 G2 | G2 A2 B2 G2 | B2 C3 D3:2 | B2 C3 D3:2 | D3:.5 E3:.5 D3:.5 C3:.5 B2 G2 | D3:.5 E3:.5 D3:.5 C3:.5 B2 G2 | G2 D2 G2:2 | G2 D2 G2:2',
  };

  const lessons = [
    {
      id: 'parti', title: 'Părțile violoncelului și ale arcușului', level: 1, minutes: 6,
      html: `<p>Violoncelul este basul-bariton al familiei viorii: se cântă șezând, sprijinit de podea pe un <b>pivot</b> (numit și „spike”), iar sunetul se naște când arcușul freacă una dintre cele patru corzi.</p>
<p>Înainte să-l ții în brațe, învață cum se numesc piesele — profesorul, lutierul și orice metodă le folosesc tot timpul.</p>
<ul><li><b>Arcușul</b> are o baghetă de lemn, păr de cal întins între <b>vârf</b> și <b>talon</b> și un <b>șurub</b> cu care întinzi părul înainte să cânți și îl slăbești la final.</li>
<li>Părul se freacă din când în când cu <b>sacâz</b>; fără el, arcușul alunecă pe coardă fără sunet. Nu atinge părul cu degetele.</li></ul>
<p class="note">Călușul nu este lipit, iar popicul din interior stă doar prin presiune. Nu slăbi niciodată toate corzile deodată.</p>`,
      demo: partsDemo,
    },
    {
      id: 'pozitie', title: 'Cum șezi și cum ții violoncelul', level: 1, minutes: 6,
      html: `<p>O poziție bună înseamnă sunet mai bun și nicio durere de spate. Alege un scaun fără brațe, destul de înalt încât coapsele să fie orizontale sau ușor înclinate în jos.</p>
<ol><li>Șezi pe <b>jumătatea din față</b> a scaunului, cu spatele drept și tălpile pe podea, depărtate cât umerii.</li>
<li>Scoate <b>pivotul</b> astfel încât, cu violoncelul sprijinit de tine, cuiul corzii Do să ajungă în spatele urechii stângi, cam la înălțimea ei. Strânge bine șurubul.</li>
<li>Marginea de sus a corpului se sprijină pe <b>stern</b>; genunchii ating ușor lateralele instrumentului, fără să-l strângă.</li>
<li>Gâtul violoncelului trece prin <b>stânga capului</b>, iar instrumentul este puțin rotit spre dreapta ta, ca arcușul să ajungă ușor la coarda La.</li>
<li>Umerii rămân coborâți, coatele „plutesc”, nu se lipesc de corp.</li></ol>
<p><b>Mâna stângă:</b> degetele rotunjite, ca și cum ai ține o minge mică; policele stă relaxat în spatele gâtului, cam în dreptul degetului 2, fără să strângă.</p>`,
      demo(el) {
        checklist(el, 'poz', 'Verifică-te în oglindă', ['Șed pe jumătatea din față a scaunului, cu tălpile pe podea.', 'Pivotul e strâns și nu alunecă (opritor sau curea).', 'Cuiul corzii Do e în spatele urechii stângi.', 'Violoncelul se sprijină pe stern, genunchii doar îl ating.', 'Umerii sunt coborâți, respir liber.', 'Policele stâng e relaxat în spatele gâtului.']);
      },
    },
    {
      id: 'arcus', title: 'Ținerea arcușului', level: 1, minutes: 8,
      html: `<p>Mâna dreaptă nu „apucă” arcușul, ci atârnă pe el. Greutatea brațului, nu forța degetelor, face sunetul.</p>
<ol><li>Întinde părul: între păr și baghetă, la mijloc, trebuie să încapă cam un creion. Bagheta rămâne ușor curbată spre păr.</li>
<li><b>Policele</b> (P), îndoit spre exterior, se sprijină cu vârful în locul unde talonul întâlnește bagheta.</li>
<li><b>Mijlociul</b> (2) stă în fața policelui, peste baghetă, atingând inelul metalic al talonului.</li>
<li><b>Arătătorul</b> (1) se așază pe baghetă puțin mai departe, sprijinit între prima și a doua articulație; prin el transmiți greutatea.</li>
<li><b>Inelarul</b> (3) coboară pe lateralul talonului, iar <b>degetul mic</b> (4) se așază tot peste baghetă, curbat și relaxat — la violoncel nu stă cocoțat deasupra, ca la vioară.</li></ol>
<p class="note">Exersează întâi pe un creion: degete rotunde, police îndoit, încheietură moale. Apoi fă „ștergătorul de parbriz” cu arcușul în aer.</p>`,
      demo(el) {
        el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Unde stau degetele'), h('div.scroll-x', { html: bowSVG() })));
        checklist(el, 'arc', 'Verifică priza', ['Policele e îndoit, nu blocat drept.', 'Toate degetele sunt rotunjite și ușor depărtate.', 'Mijlociul e în dreptul policelui.', 'Pot bate ușor cu degetul mic pe baghetă fără să scap arcușul.', 'Încheietura și umărul sunt moi.']);
      },
    },
    {
      id: 'acordare', title: 'Acordarea: Do – Sol – Re – La', level: 1, minutes: 8,
      html: `<p>Corzile violoncelului sunt acordate în <b>cvinte perfecte</b>. De la cea mai groasă la cea mai subțire:</p>
<table><tr><th>Coarda</th><th>Nota</th><th>Frecvența</th></tr>
<tr><td>IV</td><td>Do (C2)</td><td class="num">65,4 Hz</td></tr><tr><td>III</td><td>Sol (G2)</td><td class="num">98,0 Hz</td></tr>
<tr><td>II</td><td>Re (D3)</td><td class="num">146,8 Hz</td></tr><tr><td>I</td><td>La (A3)</td><td class="num">220,0 Hz</td></tr></table>
<p>Se începe cu <b>La</b>, după un diapazon sau un acordor, apoi Re, Sol și Do. Pentru diferențe mici folosești <b>microacordoarele</b> de pe cordar (în sensul acelor de ceas = mai sus). Cuiele mari se mișcă doar când coarda e departe de notă: puțin câte puțin, împingând cuiul spre interior ca să țină.</p>
<p>Când două sunete sunt aproape, dar nu identice, auzi <b>bătăi</b> — un „uau-uau” care se rărește pe măsură ce te apropii și dispare când coarda e acordată. Exersează mai jos.</p>`,
      demo(el) { matcher(el, { pool: [57, 50, 43, 36], seq: true, tuning: true, storeKey: 'acord' }); },
    },
    {
      id: 'corzi-libere', title: 'Corzi libere și primele trăsături de arcuș', level: 1, minutes: 10,
      html: `<p>Primul sunet se face pe corzi libere, fără mâna stângă. Așază arcușul la jumătatea distanței dintre <b>căluș</b> și capătul tastierei, perpendicular pe coardă.</p>
<ul><li><b>Arcuș în jos</b> (semnul ⊓, „tras”): pornești de la talon și mergi spre vârf — brațul se deschide spre dreapta.</li>
<li><b>Arcuș în sus</b> (semnul V, „împins”): de la vârf înapoi spre talon.</li>
<li>Fiecare coardă are <b>nivelul ei de braț</b>: cotul e cel mai sus pe coarda Do și cel mai jos pe coarda La (invers decât la vioară).</li>
<li>Sunetul plin vine din <b>greutatea brațului</b> și o viteză constantă, nu din apăsare. Corzile groase cer arcuș mai lent și mai greu.</li></ul>
<p>Cântă întâi note de patru timpi cu tot arcușul, apoi de doi timpi, apoi de un timp cu jumătatea de sus a arcușului.</p>`,
      demo(el) {
        lessonBoard(el, { title: 'Cele patru corzi libere', rows: [0], fixed: true, text: 'Ține apăsat pe o coardă ca să tragi arcușul. Ascultă cvintele: Do – Sol – Re – La.' });
        score(el, EX.libere1, { title: 'Exercițiul 1 — note întregi, tot arcușul', meter: [4, 4], bpm: 60, toggle: false });
        score(el, EX.libere2, { title: 'Exercițiul 2 — doimi și pătrimi', meter: [4, 4], bpm: 72, toggle: false });
        el.append(legend());
      },
    },
    {
      id: 'pizzicato', title: 'Pizzicato: coarda ciupită', level: 1, minutes: 5,
      html: `<p><b>Pizzicato</b> (prescurtat <i>pizz.</i>) înseamnă că ciupești coarda cu degetul în loc să folosești arcușul. Revenirea la arcuș se notează <i>arco</i>.</p>
<ol><li>Sprijină <b>policele drept</b> pe marginea tastierei, aproape de capătul ei dinspre căluș.</li>
<li>Ciupește coarda cu pernuța <b>arătătorului</b>, trăgând-o lateral (spre coarda vecină), nu în sus.</li>
<li>Ciupești deasupra tastierei, la câțiva centimetri de capătul ei — acolo sunetul e rotund. Lângă căluș sună sec.</li>
<li>Dacă ai arcușul în mână, îl ții în palmă cu celelalte trei degete.</li></ol>
<p>Pizzicato e excelent pentru început: poți învăța notele mâinii stângi fără să te gândești la arcuș.</p>`,
      demo(el) {
        lessonBoard(el, { title: 'Ciupește corzile libere', rows: [0], mode: 'pizz', fixed: true, text: 'Atinge o coardă ca să o ciupești.' });
        score(el, EX.pizz, { title: 'Exercițiu pizzicato pe corzi libere', meter: [4, 4], bpm: 84, pizz: true, bows: false });
      },
    },
    {
      id: 'pozitia1-la-re', title: 'Poziția I pe corzile La și Re', level: 1, minutes: 12,
      html: `<p>În <b>poziția I</b>, degetul 1 (arătătorul) stă la un <b>ton</b> deasupra corzii libere, iar degetele 2, 3 și 4 urmează la câte un <b>semiton</b> unul de altul. Mâna acoperă deci o terță mică de la degetul 1 la degetul 4.</p>
<table><tr><th>Coarda</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th></tr>
<tr><td>La (I)</td><td>La</td><td>Si</td><td>Do</td><td>Do♯</td><td>Re</td></tr>
<tr><td>Re (II)</td><td>Re</td><td>Mi</td><td>Fa</td><td>Fa♯</td><td>Sol</td></tr></table>
<ul><li>Degetele cad pe coardă cu vârful, rotunjite; când apeși degetul 4, <b>și celelalte rămân jos</b> — mâna lucrează ca un bloc.</li>
<li>Începătorii lipesc adesea benzi-ghid pe tastieră în dreptul degetelor. Ele ajută ochiul, dar <b>urechea</b> decide: violoncelul nu are taste.</li>
<li>Degetul 4 pe coarda Re dă Sol, iar pe coarda La dă Re — cu o octavă peste corzile libere Sol și Re. Verifică-ți așa intonația.</li></ul>
<p>În Re major folosești degetul <b>3</b> (Fa♯, Do♯); în Do major, degetul <b>2</b> (Fa, Do).</p>`,
      demo(el) {
        lessonBoard(el, { title: 'Corzile Re și La, poziția I', strings: [2, 3], rows: [0, 2, 3, 4, 5] });
        score(el, EX.laRe3, { title: 'Cu degetul 3: Re – Mi – Fa♯ – Sol, La – Si – Do♯ – Re', bpm: 72 });
        score(el, EX.laRe2, { title: 'Cu degetul 2: Re – Mi – Fa – Sol, La – Si – Do – Re', bpm: 72 });
        el.append(legend());
      },
    },
    {
      id: 'pozitia1-sol-do', title: 'Poziția I pe corzile Sol și Do', level: 1, minutes: 12,
      html: `<p>Aceeași formă a mâinii, mutată pe corzile groase. Cotul stâng urcă puțin, ca degetele să ajungă rotunjite până la coarda Do.</p>
<table><tr><th>Coarda</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th></tr>
<tr><td>Sol (III)</td><td>Sol</td><td>La</td><td>Si♭</td><td>Si</td><td>Do</td></tr>
<tr><td>Do (IV)</td><td>Do</td><td>Re</td><td>Mi♭</td><td>Mi</td><td>Fa</td></tr></table>
<ul><li>Pe aceste corzi, în Do major și Sol major folosești <b>0 – 1 – 3 – 4</b> (Sol–La–Si–Do și Do–Re–Mi–Fa). Degetul 2 dă Si♭ și Mi♭, de care ai nevoie în tonalitățile cu bemoli.</li>
<li>Corzile groase răspund mai lent: arcuș mai aproape de talon, mai multă greutate, viteză mai mică.</li>
<li>Apasă coarda până la tastieră — pe Do e nevoie de ceva mai multă greutate a brațului stâng.</li></ul>
<p class="note"><b>Extensii.</b> Pentru note din afara acestui cadru, mâna se deschide: degetul 1 coboară cu un semiton (de ex. Si♭ pe coarda La) sau degetele 2 și 4 urcă un semiton (de ex. Fa♯ cu degetul 4 pe coarda Do). Le vezi pe griful din tabul „Cântă”, cu contur punctat.</p>`,
      demo(el) {
        lessonBoard(el, { title: 'Corzile Do și Sol, poziția I', strings: [0, 1], rows: [0, 2, 3, 4, 5] });
        score(el, EX.solDo2, { title: 'Încălzire: 0 – 1 – 3 – 4', bpm: 72 });
        score(el, EX.solDo, { title: 'De la Do la Do, urcând și coborând', bpm: 72 });
      },
    },
    {
      id: 'cheia-fa', title: 'Citirea notelor în cheia Fa', level: 1, minutes: 8,
      html: `<p>Muzica pentru violoncel se scrie mai ales în <b>cheia Fa</b> (cheia de bas). Cele două puncte ale cheii încadrează <b>linia a patra</b>: acolo se află nota <b>Fa</b> (F3) — de aici numele.</p>
<ul><li><b>Pe linii</b>, de jos în sus: Sol – Si – Re – Fa – La.</li>
<li><b>În spații</b>, de jos în sus: La – Do – Mi – Sol.</li>
<li>Corzile libere: <b>Do</b> stă pe a doua linie suplimentară de sub portativ, <b>Sol</b> pe prima linie, <b>Re</b> pe linia din mijloc, <b>La</b> pe linia de sus.</li>
<li><b>Do central</b> (C4) stă pe prima linie suplimentară de deasupra portativului.</li></ul>
<p>Atinge notele de mai jos ca să le auzi; deasupra vezi degetul din poziția I, iar dedesubt numele. Apoi antrenează-te în tabul <b>„Cheia Fa”</b>.</p>
<p class="muted small">Mai târziu, pentru registrul înalt, vei întâlni și cheia de tenor (cheia Do pe linia a patra) și cheia Sol.</p>`,
      demo(el) { score(el, EX.citire, { title: 'Toate notele naturale din poziția I, de la Do (C2) la Do central (C4)', under: 'name', bows: false, bpm: 66 }); },
    },
    {
      id: 'gama-do', title: 'Gama Do major pe două octave', level: 2, minutes: 12,
      html: `<p>Do major este gama „de acasă” a violoncelului: începe pe coarda Do liberă și urcă două octave <b>fără nicio schimbare de poziție</b>, trecând pe rând prin toate cele patru corzi.</p>
<table><tr><th>Coarda</th><th>Note</th><th>Degete</th></tr>
<tr><td>Do (IV)</td><td>Do Re Mi Fa</td><td class="num">0 1 3 4</td></tr><tr><td>Sol (III)</td><td>Sol La Si Do</td><td class="num">0 1 3 4</td></tr>
<tr><td>Re (II)</td><td>Re Mi Fa Sol</td><td class="num">0 1 2 4</td></tr><tr><td>La (I)</td><td>La Si Do</td><td class="num">0 1 2</td></tr></table>
<p>Observă schimbarea: pe corzile de jos semitonul Mi–Fa și Si–Do cade între degetele <b>3 și 4</b>; pe corzile de sus, semitonul Mi–Fa și Si–Do cade între <b>1 și 2</b>.</p>
<ul><li>Cântă întâi pizzicato, rar, ascultând fiecare semiton.</li>
<li>Apoi cu arcușul, câte o notă pe arcuș; pregătește din timp nivelul brațului pentru coarda următoare.</li>
<li>La coborâre, așază degetul 4 împreună cu toate celelalte pe coarda nouă.</li></ul>`,
      demo(el) {
        score(el, EX.doMajor1, { title: 'Încălzire — o octavă', bpm: 72 });
        score(el, EX.doMajor, { title: 'Do major, două octave, urcând și coborând', bpm: 76 });
        el.append(legend());
      },
    },
    {
      id: 'game-sol-re', title: 'Gamele Sol major și Re major', level: 2, minutes: 12,
      html: `<p>Cele două game de o octavă pornesc de pe o coardă liberă și folosesc pe ambele corzi <b>aceeași digitație: 0 – 1 – 3 – 4</b>.</p>
<ul><li><b>Sol major</b> (un diez la cheie: Fa♯) — corzile Sol și Re: Sol La Si Do | Re Mi <b>Fa♯</b> Sol.</li>
<li><b>Re major</b> (doi diezi: Fa♯ și Do♯) — corzile Re și La: Re Mi <b>Fa♯</b> Sol | La Si <b>Do♯</b> Re.</li></ul>
<p>Diezii scriși la începutul portativului (armura) sunt valabili pentru toată piesa: în cheia Fa, Fa♯ se notează pe linia a patra, iar Do♯ în al doilea spațiu.</p>
<p class="note">Greșeala clasică: degetul 3 prea jos, iar Fa♯ și Do♯ sună „triste”. Degetul 3 stă lipit de degetul 4, la un ton întreg de degetul 1. Compară ultima notă (degetul 4) cu coarda liberă de la octava de jos.</p>`,
      demo(el) {
        score(el, EX.solMajor, { title: 'Sol major — o octavă', key: 'G', bpm: 76 });
        score(el, EX.reMajor, { title: 'Re major — o octavă', key: 'D', bpm: 76 });
        el.append(legend());
      },
    },
    {
      id: 'legato', title: 'Legato și schimbările de coardă', level: 2, minutes: 12,
      html: `<p><b>Legato</b> înseamnă mai multe note pe aceeași trăsătură de arcuș, unite de un arc (legato-ul) desenat peste ele. Arcușul nu se oprește; doar degetele mâinii stângi schimbă nota.</p>
<ul><li><b>Împarte arcușul</b>: două note legate = câte o jumătate de arcuș pentru fiecare; patru note = câte un sfert.</li>
<li>Degetele cad ferm și la timp — ele articulează notele, nu arcușul.</li>
<li>Viteza arcușului rămâne egală; nu „umfla” fiecare notă.</li></ul>
<p><b>Schimbarea de coardă</b> o face <b>brațul întreg</b>, printr-o mișcare mică și rotundă: cotul urcă spre corzile groase și coboară spre coarda La. Pregătește mișcarea în timpul notei dinainte, ca trecerea să nu se audă. În legato peste două corzi, arcușul se apropie treptat de coarda nouă până le atinge o clipă pe amândouă.</p>`,
      demo(el) {
        score(el, EX.legato1, { title: 'Legato pe o coardă: câte două, apoi câte patru note pe arcuș', key: 'D', bpm: 66, toggle: false });
        score(el, EX.legato2, { title: 'Schimbări de coardă: separat, apoi legat', bpm: 66, toggle: false });
        el.append(legend());
      },
    },
    {
      id: 'vibrato', title: 'Vibrato', level: 3, minutes: 12,
      html: `<p><b>Vibrato</b> este o legănare mică și regulată a înălțimii sunetului, care îl face cald și „cântat”. Se învață abia după ce intonația în poziția I este sigură și mâna stângă e relaxată.</p>
<ol><li>La violoncel, mișcarea pornește din <b>antebraț</b>: acesta se leagănă de-a lungul tastierei, ca atunci când scuturi ușor o cutie de chibrituri, iar vârful degetului se <b>rostogolește</b> pe coardă fără să alunece.</li>
<li>Policele atinge gâtul foarte ușor; un police încleștat blochează totul.</li>
<li>Începe cu <b>degetul 2</b> pe coarda Re, fără arcuș: patru legănări rare pe o bătaie de metronom la 60. Apoi cu arcuș lung și egal.</li>
<li>Crește treptat: două, trei, patru legănări pe timp. Treci apoi la degetele 1, 3 și, la final, 4.</li></ol>
<p class="note">Vibrato-ul nu repară o notă falsă. Pune întâi nota curat, apoi adaugă vibrato; gamele și exercițiile de intonație se lucrează și fără.</p>`,
      demo: vibratoDemo,
    },
    {
      id: 'piesa', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 15,
      html: `<p>Tema din finalul Simfoniei a IX-a de <b>Ludwig van Beethoven</b> (1824, domeniu public), aici în <b>Re major</b>. Încape toată în poziția I, pe corzile Re și La, și merge aproape numai treaptă cu treaptă.</p>
<ul><li>Armura are doi diezi: toate notele Fa sunt <b>Fa♯</b> — degetul 3 pe coarda Re.</li>
<li>Singura notă pe coarda La este La liberă; pregătește din timp nivelul brațului pentru schimbarea de coardă.</li>
<li>În măsurile 4 și 8 apare ritmul <b>pătrime cu punct + optime</b>: nota lungă ține un timp și jumătate, cea scurtă vine chiar înaintea timpului 3. Folosește mult arcuș pe nota lungă și puțin pe cea scurtă.</li></ul>
<p><b>Cum exersezi:</b> întâi spune numele notelor, apoi cântă pizzicato, apoi cu arcușul la tempo rar (în jur de 70), cu metronomul. Crește tempoul abia când ies curat toate cele opt măsuri.</p>`,
      demo(el) {
        score(el, EX.oda, { title: 'L. van Beethoven — „Odă bucuriei” (temă)', key: 'D', meter: [4, 4], bpm: 88 });
        el.append(legend());
      },
    },
  ];

  /* ---------- tab: Cântă ---------- */
  const KEYROWS = [['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM'], ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ'], ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU'], ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7']];
  function renderPlay(el) {
    const st = { mode: S.store.get(ID + '.mode', 'arco'), vib: S.store.get(ID + '.vib', true), names: true };
    const big = h('div.big', '–'), where = h('div.small.muted', 'Apasă o notă pe grif.'), staff = h('div', { html: miniStaff(null) });
    const fb = fingerboard({
      mode: () => st.mode, vib: () => st.vib,
      onNote(midi, s, r) {
        big.textContent = STR[s].names[r] + ' (' + M.name(midi) + ')';
        where.textContent = 'Coarda ' + STR[s].ro + ' (' + STR[s].rom + ') · ' + ROW_LABEL[r] + ' · ' + M.freq(midi).toFixed(1) + ' Hz';
        staff.innerHTML = miniStaff(spell(s, r));
      },
    });
    const mk = (label, get, set) => { const b = h('button.btn', { type: 'button', 'aria-pressed': String(get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(get())); } }, label); return b; };
    const bArco = h('button.btn', { type: 'button', onclick: () => setMode('arco') }, 'Arco (arcuș)');
    const bPizz = h('button.btn', { type: 'button', onclick: () => setMode('pizz') }, 'Pizzicato');
    const hint = h('p.muted.small');
    function setMode(m) { st.mode = m; S.store.set(ID + '.mode', m); fb.all(); bArco.setAttribute('aria-pressed', String(m === 'arco')); bPizz.setAttribute('aria-pressed', String(m === 'pizz')); hint.textContent = m === 'arco' ? 'Arco: sunetul ține cât timp ții apăsat, ca un arcuș tras pe coardă.' : 'Pizzicato: fiecare atingere ciupește coarda.'; }
    setMode(st.mode);
    const down = new Set();
    const find = (code) => { for (let s = 0; s < 4; s++) { const r = KEYROWS[s].indexOf(code); if (r >= 0) return [s, r]; } return null; };
    const kd = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const k = find(e.code); if (!k || down.has(e.code)) return; e.preventDefault(); down.add(e.code); fb.press(k[0], k[1], e.code); };
    const ku = (e) => { const k = find(e.code); if (!k || !down.has(e.code)) return; down.delete(e.code); fb.release(k[0], k[1], e.code); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); fb.all(); });
    el.append(h('div.stage',
      h('div.row', bArco, bPizz, mk('Vibrato', () => st.vib, (v) => { st.vib = v; S.store.set(ID + '.vib', v); }), mk('Numele notelor', () => st.names, (v) => { st.names = v; fb.setNames(v); })),
      h('div.violoncel-play',
        h('div.scroll-x', fb.el),
        h('div.violoncel-now',
          h('div.violoncel-nowbox', staff, h('div.col', { style: { gap: '6px' } }, big, where)),
          hint,
          h('p.muted.small', 'Griful e văzut din față: coarda Do (cea mai groasă) în stânga, La în dreapta; melcul e sus. Benzile galbene sunt benzile-ghid ale degetelor 1–4 din poziția I. Rândurile cu contur punctat sunt extensii.'),
          h('p.muted.small', { html: 'Tastatură: <kbd>1</kbd>–<kbd>7</kbd> coarda La, <kbd>Q</kbd>–<kbd>U</kbd> coarda Re, <kbd>A</kbd>–<kbd>J</kbd> coarda Sol, <kbd>Z</kbd>–<kbd>M</kbd> coarda Do (prima tastă = coardă liberă). Poți ține mai multe note deodată.' })))));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Încearcă'), h('p.small', 'Cântă cele patru corzi libere de la stânga la dreapta: Do – Sol – Re – La. Între ele sunt cvinte perfecte.')),
      h('div.card', h('h3', 'Verifică-ți octavele'), h('p.small', 'Degetul 4 pe coarda Sol dă Do — cu o octavă peste coarda Do liberă. Ține-le pe amândouă: trebuie să se contopească.')),
      h('div.card', h('h3', 'O gamă'), h('p.small', 'Do major: pe Do și Sol folosești rândurile 0 – 1 – 3 – 4, pe Re și La rândurile 0 – 1 – 2 – 4. Oprește-te pe Do (degetul 2, coarda La).'))));
  }

  /* ---------- tab: Intonație ---------- */
  function renderInton(el) {
    el.append(h('div.prose', h('p', 'Violoncelul nu are taste: o jumătate de milimetru schimbă nota. Aici îți antrenezi urechea — auzi nota corectă și „nota ta”, ușor falsă, și o aduci la loc ascultând bătăile. Un semiton are 100 de cenți; sub 5–6 cenți, diferența aproape nu se mai aude.')));
    const box = h('div.col');
    const pools = { libere: [36, 43, 50, 57], poz: [38, 40, 41, 45, 47, 48, 52, 53, 54, 55, 59, 60, 61, 62] };
    let cur = S.store.get(ID + '.intpool', 'poz'); if (!pools[cur]) cur = 'poz';
    const draw = () => { box.replaceChildren(); matcher(box, { pool: pools[cur], storeKey: 'inton' }); };
    const bs = {};
    const pick = (k) => { if (k !== cur) { cur = k; S.store.set(ID + '.intpool', k); } Object.keys(bs).forEach((x) => bs[x].setAttribute('aria-pressed', String(x === cur))); draw(); };
    bs.libere = h('button.btn', { type: 'button', onclick: () => pick('libere') }, 'Corzi libere');
    bs.poz = h('button.btn', { type: 'button', onclick: () => pick('poz') }, 'Note din poziția I');
    el.append(h('div.row', bs.libere, bs.poz), box);
    pick(cur);
    el.append(h('div.card', h('h3', 'Cum asculți'), h('p.small', 'Pornește ambele sunete. Dacă auzi un „uau-uau” rapid, ești departe; pe măsură ce te apropii, bătăile se răresc, iar când dispar, notele sunt la unison. Pe instrumentul real faci la fel: compari nota apăsată cu o coardă liberă (unison, octavă sau cvintă).')));
  }

  /* ---------- tab: Cheia Fa (joc) ---------- */
  function renderQuiz(el) {
    const NAT = ['C2', 'D2', 'E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4'];
    const POOLS = { libere: ['C2', 'G2', 'D3', 'A3'], portativ: NAT.slice(4, 13), tot: NAT };
    const NAMES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], LET = 'CDEFGAB';
    const st = { pool: S.store.get(ID + '.qpool', 'portativ'), cur: null, ok: 0, total: 0, streak: 0, lock: false, t: null };
    if (!POOLS[st.pool]) st.pool = 'portativ';
    const staff = h('div'), msg = h('p.violoncel-fb-msg', { 'aria-live': 'polite' }, 'Ce notă este? Alege numele ei.');
    const stats = h('div.violoncel-stats');
    const drawStats = () => stats.replaceChildren(h('span', h('b.num', st.ok + '/' + st.total), 'corecte'), h('span', h('b.num', String(st.streak)), 'la rând'), h('span', h('b.num', String(S.store.get(ID + '.qbest', 0))), 'record'));
    const btns = NAMES.map((n, i) => h('button.btn', { type: 'button', onclick: () => answer(i) }, n));
    function next() {
      clearTimeout(st.t); st.lock = false; btns.forEach((b) => b.classList.remove('ok', 'no'));
      const p = POOLS[st.pool]; let n; do { n = p[Math.floor(Math.random() * p.length)]; } while (n === st.cur);
      st.cur = n; staff.innerHTML = miniStaff(n); msg.textContent = 'Ce notă este? Alege numele ei.'; msg.style.color = '';
    }
    function answer(i) {
      if (st.lock) return; st.lock = true;
      const right = LET.indexOf(st.cur[0]), midi = M.midi(st.cur), good = i === right;
      st.total++; btns[right].classList.add('ok');
      if (good) { st.ok++; st.streak++; if (st.streak > S.store.get(ID + '.qbest', 0)) S.store.set(ID + '.qbest', st.streak); msg.textContent = 'Corect! ' + NAMES[right] + ' — ' + placeText(midi) + '.'; msg.style.color = '#5fc391'; }
      else { st.streak = 0; btns[i].classList.add('no'); msg.textContent = 'Era ' + NAMES[right] + ' — ' + placeText(midi) + '.'; msg.style.color = '#ef7d70'; }
      bow(midi, { dur: 0.7, attack: 0.05, gain: 0.2 });
      drawStats(); st.t = setTimeout(next, good ? 1100 : 2400);
    }
    S.onLeave(() => clearTimeout(st.t));
    const kd = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const i = LET.indexOf(e.key.toUpperCase()); if (e.key.length === 1 && i >= 0) answer(i); };
    window.addEventListener('keydown', kd); S.onLeave(() => window.removeEventListener('keydown', kd));
    const pb = {};
    const setPool = (k) => { st.pool = k; S.store.set(ID + '.qpool', k); Object.keys(pb).forEach((x) => pb[x].setAttribute('aria-pressed', String(x === k))); st.cur = null; next(); };
    [['libere', 'Corzi libere'], ['portativ', 'Pe portativ'], ['tot', 'Cu linii suplimentare']].forEach(([k, t]) => (pb[k] = h('button.btn', { type: 'button', onclick: () => setPool(k) }, t)));
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('div.row', pb.libere, pb.portativ, pb.tot), stats),
      h('div.violoncel-quiz', staff, h('div.col', msg, h('div.violoncel-answers', btns),
        h('div.row', h('button.btn', { type: 'button', onclick: () => { if (st.cur) bow(M.midi(st.cur), { dur: 0.8 }); } }, 'Ascultă nota'), h('button.btn', { type: 'button', onclick: () => { st.ok = st.total = st.streak = 0; drawStats(); next(); } }, 'Scor de la zero')),
        h('p.muted.small', { html: 'De la tastatură poți răspunde cu literele notelor: <kbd>C</kbd> Do, <kbd>D</kbd> Re, <kbd>E</kbd> Mi, <kbd>F</kbd> Fa, <kbd>G</kbd> Sol, <kbd>A</kbd> La, <kbd>B</kbd> Si.' })))));
    setPool(st.pool); drawStats();
    el.append(h('div.grid',
      h('div.card', h('h3', 'Liniile'), h('p.small', 'De jos în sus: Sol – Si – Re – Fa – La. Punctele cheii încadrează linia lui Fa.')),
      h('div.card', h('h3', 'Spațiile'), h('p.small', 'De jos în sus: La – Do – Mi – Sol.')),
      h('div.card', h('h3', 'Repere'), h('p.small', 'Corzile libere: Do sub portativ (a doua linie suplimentară), Sol pe prima linie, Re pe linia din mijloc, La pe linia de sus. Do central stă pe prima linie suplimentară de deasupra.'))));
  }

  /* ---------- tab: Piese ---------- */
  const PIECES = [
    { id: 'stea', t: '„Ah! vous dirai-je, maman”', sub: 'melodie populară franceză (sec. XVIII), cunoscută și ca „Twinkle, Twinkle, Little Star” — Re major', key: 'D', bpm: 96, ex: 'stea', tip: 'Numai corzile Re și La. Si se ia cu degetul 1 pe coarda La; Sol, Fa♯ și Mi cu degetele 4, 3 și 1 pe coarda Re. Fiecare pereche de note egale se cântă cu arcuș jos–sus; doimea primește tot arcușul.' },
    { id: 'oda', t: '„Odă bucuriei”', sub: 'Ludwig van Beethoven, tema din Simfonia a IX-a (1824) — Re major', key: 'D', bpm: 88, ex: 'oda', tip: 'Merge treaptă cu treaptă pe coarda Re, cu La liberă ca punct culminant. Atenție la ritmul punctat din măsurile 4 și 8: mult arcuș pe nota lungă, puțin pe optime.' },
    { id: 'frate', t: '„Frère Jacques” („Frate Ioane”)', sub: 'canon popular francez — Sol major', key: 'G', bpm: 96, ex: 'frate', tip: 'Pe trei corzi: începe pe Sol (0 – 1 – 3), urcă pe Re, iar la final coboară la Re grav — degetul 1 pe coarda Do. Optimile din măsurile 5–6 se cântă cu arcuș scurt, la mijloc. Se poate cânta în canon: a doua voce intră după două măsuri.' },
  ];
  function renderPieces(el) {
    let cur = S.store.get(ID + '.piesa', 'stea'); if (!PIECES.find((p) => p.id === cur)) cur = 'stea';
    const box = h('div.col'), bar = h('div.row');
    let sc = null;
    const show = (id) => {
      if (sc) sc.stop(); cur = id; S.store.set(ID + '.piesa', id);
      const p = PIECES.find((x) => x.id === id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      box.replaceChildren(h('div.col', { style: { gap: '4px' } }, h('h2', p.t), h('p.muted', p.sub)));
      sc = score(box, EX[p.ex], { key: p.key, meter: [4, 4], bpm: p.bpm });
      box.append(legend(), h('p.note', p.tip));
    };
    PIECES.forEach((p) => bar.append(h('button.btn', { type: 'button', 'data-id': p.id, onclick: () => show(p.id) }, p.t.replace(/[„”]/g, '').replace(/ \(.*/, ''))));
    el.append(bar, box);
    show(cur);
    el.append(h('p.muted.small', 'Toate melodiile sunt în domeniul public. Atinge o notă ca să o auzi singură; „Metronom” adaugă patru bătăi de pregătire. Arcușele sunt notate „cum vin”: jos și sus, alternativ.'));
  }

  /* ---------- tab: Digitații și game ---------- */
  function renderRef(el) {
    const rows = STR.slice().reverse().map((s) => '<tr><th>' + s.ro + ' (' + s.en + ') · ' + s.rom + '</th>' + [0, 2, 3, 4, 5].map((r) => '<td' + (r ? ' class="t"' : '') + '>' + s.names[r] + '</td>').join('') + '<td class="muted">' + s.names[1] + '</td><td class="muted">' + s.names[6] + '</td></tr>').join('');
    el.append(h('div.card', h('h3', 'Poziția I — toate notele'),
      h('div.scroll-x', { html: '<table class="violoncel-tbl"><tr><th>Coarda</th><th>0 (liberă)</th><th>deget 1</th><th>deget 2</th><th>deget 3</th><th>deget 4</th><th>1 coborât</th><th>4 întins</th></tr>' + rows + '</table>' }),
      h('p.small.muted', 'Degetul 1 stă la un ton de coarda liberă; 2, 3 și 4 urmează din semiton în semiton. Ultimele două coloane sunt extensiile: mâna se deschide cu un semiton în jos (degetul 1) sau în sus (degetele 2 și 4), fără să schimbe poziția.')));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Acordaj'), h('p.small', { html: 'Do (C2) 65,4 Hz · Sol (G2) 98,0 Hz · Re (D3) 146,8 Hz · La (A3) 220 Hz — cvinte perfecte. Violoncelul sună cu o octavă sub violă.' })),
      h('div.card', h('h3', 'Semne de arcuș'), legend()),
      h('div.card', h('h3', 'Termeni'), h('p.small', { html: '<b>arco</b> — cu arcușul · <b>pizz.</b> — ciupit · <b>legato</b> — note legate pe un arcuș · <b>détaché</b> — câte un arcuș pe notă · <b>sul tasto</b> — arcușul deasupra tastierei (sunet moale) · <b>sul ponticello</b> — lângă căluș (sunet sticlos)' }))));
    el.append(h('h3', 'Game în poziția I'));
    score(el, EX.doMajor, { title: 'Do major — două octave (0134 · 0134 · 0124 · 012)', bpm: 80 });
    score(el, EX.solMajor, { title: 'Sol major — o octavă (0134 · 0134)', key: 'G', bpm: 80 });
    score(el, EX.reMajor, { title: 'Re major — o octavă (0134 · 0134)', key: 'D', bpm: 80 });
  }

  S.register({
    id: ID, name: 'Violoncel', family: 'Coarde',
    tagline: 'Vocea caldă a orchestrei: arcuș, patru corzi în cvinte și cheia Fa.',
    intro: 'De la cum șezi și cum ții arcușul până la game, legato, vibrato și primele piese — cu un grif pe care poți cânta arco sau pizzicato direct în pagină.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'intonatie', label: 'Intonație', render: renderInton },
      { id: 'cheia-fa', label: 'Cheia Fa', render: renderQuiz },
      { id: 'piese', label: 'Piese', render: renderPieces },
      { id: 'digitatii', label: 'Digitații', render: renderRef },
    ],
  });
})();
