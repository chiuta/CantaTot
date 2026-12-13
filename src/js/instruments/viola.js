/* SPDX-License-Identifier: Apache-2.0 */
/* Violă — modul pentru „Școala de instrumente”. Acordaj Do–Sol–Re–La (C3 G3 D4 A4), citire în cheia de Do (alto). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil ---------- */
  if (!document.getElementById('viola-style')) {
    const st = document.createElement('style'); st.id = 'viola-style';
    st.textContent = `
.viola-sheet{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:10px 12px;color:var(--ink);display:flex;flex-wrap:wrap;gap:4px 14px;align-items:flex-start;min-width:0}
.viola-sheet svg,.viola-mini svg{display:block;max-width:100%;height:auto;overflow:visible}
.viola-sheet text,.viola-mini text{font-family:var(--font-body);fill:currentColor}
.viola-n .viola-hl{fill:var(--brass-soft);opacity:0}
.viola-n.on .viola-hl{opacity:1}
.viola-n.on{color:var(--brass)}
.viola-n.click{cursor:pointer}
.viola-n.click:hover .viola-hl{opacity:.55}
.viola-mini{color:var(--stage-ink);min-width:0}
.viola-board{position:relative;height:236px;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:10px;background:linear-gradient(90deg,#241812 0,#241812 12%,#0d0a08 12%,#17110d 100%);border:1px solid var(--stage-line);overflow:hidden;cursor:pointer}
.viola-board.ro{cursor:default;height:196px}
.viola-nut{position:absolute;top:0;bottom:0;width:5px;margin-left:-5px;background:#e8dcc0}
.viola-tape{position:absolute;top:22px;bottom:0;width:3px;margin-left:-1.5px;background:#e0a443;opacity:.85}
.viola-tape.minor{background:none;border-left:2px dashed #7d8c87;width:0;margin-left:-1px;opacity:.7}
.viola-tape b{position:absolute;top:-21px;left:50%;transform:translateX(-50%);font:700 12px var(--font-body);color:#e0a443;width:20px;text-align:center}
.viola-str{position:absolute;left:0;right:0;background:linear-gradient(#f2f4f0,#8d9a95);border-radius:2px;pointer-events:none}
.viola-str.vib{box-shadow:0 0 8px 1px #e0a443}
.viola-strlab{position:absolute;left:6px;font:700 12px var(--font-body);color:#d9e2dd;transform:translateY(-50%);pointer-events:none;background:#241812;padding:0 4px;border-radius:4px;z-index:1}
.viola-dot{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#e0a443;color:#14201e;font:800 12px var(--font-body);display:grid;place-items:center;pointer-events:none;z-index:2;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.viola-dot[hidden]{display:none}
.viola-read{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center}
.viola-big{font:800 2rem var(--font-display);line-height:1.1}
.viola-now{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.viola-now div{border:1px solid var(--stage-line);border-radius:8px;padding:6px 8px;min-width:0}
.viola-now span{display:block;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:#9db0aa}
.viola-now b{font:700 1rem var(--font-display);white-space:nowrap}
.viola-ans{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.viola-ans .btn{padding:6px 0;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15}
.viola-ans .btn small{font-weight:500;opacity:.65;font-size:.72rem}
.viola-ans .btn.ok{background:#1f5d50;border-color:#6fc3ac;color:#fff}
.viola-ans .btn.no{background:#7a2a22;border-color:#ef7d70;color:#fff}
.viola-quiz{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:16px;align-items:center}
.viola-quiz .viola-mini{background:#f6f3ea;color:#16211f;border-radius:10px;padding:8px 10px;display:grid;place-items:center}
.viola-score{display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:600}
.viola-score b{font-family:var(--font-display);font-size:1.25rem;color:#e0a443}
.viola-fb{min-height:3em}
.viola-fb .ok{color:#8fd9b3;font-weight:700}.viola-fb .no{color:#f2978b;font-weight:700}
.viola-track{position:relative;height:72px;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:10px;background:linear-gradient(90deg,#241812 0,#241812 12%,#0d0a08 12%,#17110d 100%);border:1px solid var(--stage-line);cursor:ew-resize;overflow:hidden}
.viola-track .viola-tape{top:0}
.viola-track .viola-str{top:34px;height:4px}
.viola-thumb{position:absolute;top:36px;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;background:#e0a443;border:3px solid #14201e;box-shadow:0 2px 8px rgba(0,0,0,.5);pointer-events:none;z-index:2}
.viola-goal{position:absolute;top:6px;bottom:6px;width:4px;margin-left:-2px;background:#6fd3a0;border-radius:2px;z-index:1}
.viola-meter{position:relative;height:26px;border-radius:6px;background:linear-gradient(90deg,#7a2a22 0,#8a6a1c 30%,#1f6d50 44%,#1f6d50 56%,#8a6a1c 70%,#7a2a22 100%)}
.viola-meter i{position:absolute;top:-4px;bottom:-4px;width:4px;margin-left:-2px;background:#fff;border-radius:2px;transition:left .25s}
.viola-meter::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(255,255,255,.6)}
.viola-meterlab{display:flex;justify-content:space-between;font-size:.75rem;color:#9db0aa}
.viola-bowbar{position:relative;height:30px;border-radius:15px;border:1px solid var(--stage-line);background:#1d2b28}
.viola-bowbar i{position:absolute;top:3px;left:0;width:24px;height:24px;border-radius:50%;background:#e0a443}
.viola-bowlab{display:flex;justify-content:space-between;font-size:.78rem;color:#9db0aa}
.viola-cmp{display:grid;grid-template-columns:64px repeat(5,minmax(0,1fr));gap:6px;align-items:center}
.viola-cmp .btn{padding:6px 2px;min-height:46px;line-height:1.15}
.viola-cmp .btn small{display:block;font-weight:500;opacity:.7;font-size:.72rem}
.viola-cmp em{font-style:normal;color:#5d6d68;text-align:center}
.viola-check{display:flex;flex-direction:column;gap:2px}
.viola-check label{display:flex;gap:10px;align-items:flex-start;padding:8px 6px;border-radius:8px;cursor:pointer;min-height:40px}
.viola-check label:hover{background:var(--paper)}
.viola-check input{width:20px;height:20px;margin-top:2px;accent-color:var(--brass);flex:none}
.viola-chart{border-collapse:collapse;min-width:520px;width:100%}
.viola-chart th{font-size:.78rem;color:var(--muted);font-weight:700;padding:4px;text-align:center;white-space:nowrap}
.viola-chart td{padding:3px}
.viola-chart .btn{width:100%;padding:4px 2px;min-width:52px}
.viola-chart .btn.open{background:var(--brass-soft);border-color:var(--brass)}
.viola-diagram{color:var(--ink);width:560px;max-width:none;display:block}
.viola-diagram text{font:600 11px var(--font-body);fill:currentColor}
.viola-range{display:flex;align-items:center;gap:10px}
.viola-range input{flex:1;min-width:0;min-height:40px}
@media (max-width:640px){
 .viola-quiz{grid-template-columns:minmax(0,1fr)}
 .viola-read{grid-template-columns:minmax(0,1fr)}
 .viola-now{grid-template-columns:repeat(2,minmax(0,1fr))}
 .viola-big{font-size:1.6rem}
 .viola-cmp{grid-template-columns:48px repeat(5,minmax(0,1fr));gap:4px}
}`;
    document.head.append(st);
  }

  /* ---------- date muzicale ---------- */
  const LET = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  const RON = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  // corzile, de la cea mai gravă (IV) la cea mai acută (I)
  const STR = [{ name: 'C3', ro: 'Do', rom: 'IV' }, { name: 'G3', ro: 'Sol', rom: 'III' }, { name: 'D4', ro: 'Re', rom: 'II' }, { name: 'A4', ro: 'La', rom: 'I' }]
    .map((s) => Object.assign(s, { midi: M.midi(s.name) }));
  const SPELL = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
  // semitonuri deasupra corzii libere -> deget (poziția I)
  const FING = [
    { f: 0, t: 'coardă liberă', lab: '0' }, { f: 1, t: 'degetul 1 jos', lab: '↓1' }, { f: 1, t: 'degetul 1', lab: '1' },
    { f: 2, t: 'degetul 2 jos', lab: '↓2' }, { f: 2, t: 'degetul 2', lab: '2' }, { f: 3, t: 'degetul 3', lab: '3' },
    { f: 3, t: 'degetul 3 înalt', lab: '↑3' }, { f: 4, t: 'degetul 4', lab: '4' }, { f: 4, t: 'degetul 4 întins', lab: '↑4' }];
  const POSD = { '-7': 'sub prima linie suplimentară de jos', '-6': 'pe prima linie suplimentară de jos', '-5': 'imediat sub portativ', '-4': 'pe linia 1 (cea de jos)', '-3': 'în spațiul 1', '-2': 'pe linia 2', '-1': 'în spațiul 2', 0: 'pe linia 3 (cea din mijloc)', 1: 'în spațiul 3', 2: 'pe linia 4', 3: 'în spațiul 4', 4: 'pe linia 5 (cea de sus)', 5: 'imediat deasupra portativului', 6: 'pe prima linie suplimentară de sus', 7: 'deasupra primei linii suplimentare de sus', 8: 'pe a doua linie suplimentară de sus', 9: 'deasupra celei de-a doua linii suplimentare de sus' };

  function note(name) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(name);
    if (!m) throw new Error('viola: notă invalidă ' + name);
    return { name, midi: M.midi(name), pos: LET[m[1]] + 7 * (+m[3]) - 28, letter: m[1], acc: m[2], ro: RON[m[1]] + (m[2] === '#' ? '♯' : m[2] ? '♭' : '') };
  }
  const spell = (midi) => SPELL[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
  const intl = (n) => n.name.replace('#', '♯').replace('b', '♭');
  function fingering(midi, lower) {
    let s = 0; for (let i = 0; i < 4; i++) if (STR[i].midi <= midi) s = i;
    if (lower && s > 0) s--;
    const n = midi - STR[s].midi;
    return Object.assign({ s, n }, FING[Math.min(n, 8)]);
  }
  /* „B3 C4:2 | ~D4:.5 D4! ,”  — ~ = legat de nota dinainte, ! = degetul 4 pe coarda de dedesubt, | = bară, , = reluare de arcuș */
  function parse(str) {
    const out = []; let dir = 1, prev = null;
    str.trim().split(/\s+/).forEach((tok) => {
      if (tok === '|') { out.push({ bar: true }); return; }
      if (tok === ',') { out.push({ retake: true }); dir = 1; return; }
      const m = /^(~?)([A-G][#b]?\d)(!?)(?::([\d.]+))?$/.exec(tok);
      if (!m) throw new Error('viola: simbol necunoscut ' + tok);
      const it = note(m[2]); it.d = m[4] ? parseFloat(m[4]) : 1; it.slur = !!m[1] && !!prev; it.fg = fingering(it.midi, !!m[3]);
      if (it.slur) it.bow = prev.bow; else { it.bow = dir > 0 ? 'jos' : 'sus'; dir = -dir; }
      out.push(it); prev = it;
    });
    return out;
  }

  /* ---------- sunet ---------- */
  const PART = [1, 0.7, 0.5, 0.36, 0.3, 0.2, 0.16, 0.1, 0.08, 0.05, 0.04, 0.03];
  function bowTone(f, o) {
    return A.tone(f, Object.assign({ partials: PART, cutoff: 1900, q: 0.9, attack: 0.09, release: 0.18, gain: 0.2, dur: null, vibrato: { rate: 5.2, depth: 13, delay: 0.3 } }, o || {}));
  }
  function violinTone(f, o) {
    return A.tone(f, Object.assign({ type: 'sawtooth', cutoff: 4200, q: 1, attack: 0.06, release: 0.15, gain: 0.13, dur: null, vibrato: { rate: 5.8, depth: 12, delay: 0.25 } }, o || {}));
  }
  const pizz = (f, o) => A.pluck(f, Object.assign({ dur: 1.2, bright: 0.32, gain: 0.7 }, o || {}));
  const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  function blip(midi, mode, dur) {
    if (mode === 'pizz') return pizz(hz(midi));
    const t = bowTone(hz(midi)); t.stop(A.now() + (dur || 0.8)); return t;
  }
  /* redă o listă de note; se poate opri oricând */
  function play(items, o) {
    const c = A.ctx(), spb = 60 / (o.bpm || 80), timers = [], live = new Set();
    let t = c.currentTime + 0.15, done = false;
    const wait = (at) => Math.max(0, (at - c.currentTime) * 1000);
    const notes = items.map((n, i) => ({ n, i })).filter((x) => x.n.midi != null);
    notes.forEach((x, k) => {
      const n = x.n, start = t, len = n.d * spb; t += len;
      const nextSlur = notes[k + 1] && notes[k + 1].n.slur;
      timers.push(setTimeout(() => {
        if (o.mode && o.mode() === 'pizz') { pizz(hz(n.midi), { when: start }); return; }
        const hd = bowTone(hz(n.midi), { when: start, attack: n.slur ? 0.03 : 0.07, vibrato: len > 0.55 ? { rate: 5.2, depth: 12, delay: 0.25 } : null });
        live.add(hd);
        timers.push(setTimeout(() => { hd.stop(start + len - (nextSlur ? 0 : 0.06)); live.delete(hd); }, wait(start + len - 0.12)));
      }, wait(start - 0.12)));
      timers.push(setTimeout(() => o.onNote && o.onNote(x.i, n, len), wait(start)));
    });
    const fin = () => { if (done) return; done = true; timers.forEach(clearTimeout); live.forEach((hd) => hd.stop()); if (o.onEnd) o.onEnd(); };
    timers.push(setTimeout(fin, wait(t)));
    S.onLeave(fin);
    return { stop: fin };
  }

  /* ---------- portativ în cheia de Do (SVG) ---------- */
  const CY = 66;
  const CLEF_HALF = '<path d="M.81 0 L1.32-.66 C1.42-.36 1.62-.2 1.88-.2 C2.2-.2 2.32-.55 2.32-1.05 C2.32-1.6 2.18-1.86 1.9-1.86 C1.78-1.86 1.7-1.83 1.62-1.78 L1.5-1.95 C1.65-2.02 1.8-2.04 1.95-2.04 C2.6-2.04 3-1.62 3-1.05 C3-.45 2.6-.03 1.98-.03 C1.72-.03 1.52-.12 1.4-.3 L1.12 0Z"/><circle cx="1.5" cy="-1.52" r=".3"/>';
  const clefSvg = (x) => `<g transform="translate(${x},${CY}) scale(10)" fill="currentColor"><rect x="0" y="-2" width=".42" height="4"/><rect x=".68" y="-2" width=".13" height="4"/>${CLEF_HALF}<g transform="scale(1,-1)">${CLEF_HALF}</g></g>`;
  // armura în cheia alto: [literă, poziție pe portativ]
  const KEYS = { 0: [], 1: [['F', 3]], 2: [['F', 3], ['C', 0]], '-1': [['B', -1]] };
  const availW = () => Math.max(270, Math.min(720, window.innerWidth - 66));

  /* score(src, opts) -> {el, items, hi(i)}
     opts: key, u (lățime/notă), fingers, bows, names, strings, onClick(i, item), maxW, end, wrap (element gazdă) */
  function score(src, o) {
    o = o || {};
    const items = typeof src === 'string' ? parse(src) : src;
    const key = o.key || 0, sig = KEYS[key] || [], sigAcc = key < 0 ? 'b' : '#', u = window.innerWidth < 500 && !o.maxW ? Math.min(o.u || 34, 28) : o.u || 34;
    const rows = []; if (o.fingers) rows.push('f'); if (o.strings) rows.push('s'); if (o.names) rows.push('n');
    const rowY = (r) => CY + 60 + rows.indexOf(r) * 16;
    const H = CY + 48 + rows.length * 16 + (rows.length ? 2 : 0);
    const head = 42 + sig.length * 11 + 8;
    const wOf = (it) => it.bar ? 14 : it.retake ? 0 : Math.round(u * (it.d >= 4 ? 1.5 : it.d >= 2 ? 1.25 : it.d >= 1 ? 1 : 0.8)) + (needAcc(it) ? 8 : 0);
    function needAcc(it) { const inSig = sig.some((k) => k[0] === it.letter); return it.acc ? !(inSig && it.acc === sigAcc) : false; }
    // grupare pe măsuri (sau notă cu notă dacă nu există bare)
    const hasBars = items.some((it) => it.bar), chunks = []; let cur = [];
    items.forEach((it, i) => { cur.push(i); if (!hasBars || it.bar) { if (!it.retake) { chunks.push(cur); cur = []; } } });
    if (cur.length) chunks.push(cur);
    const maxW = o.maxW || availW(), systems = []; let sys = [], w = head;
    chunks.forEach((ch) => { const cw = ch.reduce((a, i) => a + wOf(items[i]), 0); if (sys.length && w + cw > maxW - 8) { systems.push(sys); sys = []; w = head; } sys.push(...ch); w += cw; });
    if (sys.length) systems.push(sys);
    const el = o.wrap || h('div.viola-sheet'), els = {};
    let lastStr = -1;
    systems.forEach((sy, si) => {
      const W = head + sy.reduce((a, i) => a + wOf(items[i]), 0) + 8;
      let g = '';
      for (let k = -2; k <= 2; k++) g += `<line x1="0" x2="${W}" y1="${CY + k * 10}" y2="${CY + k * 10}" stroke="currentColor" stroke-width="1" opacity=".75"/>`;
      g += `<line x1=".5" x2=".5" y1="${CY - 20}" y2="${CY + 20}" stroke="currentColor"/>` + clefSvg(7);
      sig.forEach((k, j) => { g += `<text x="${44 + j * 11}" y="${CY - k[1] * 5 + 7}" font-size="22" text-anchor="middle">${key < 0 ? '♭' : '♯'}</text>`; });
      let x = head; const xs = {};
      sy.forEach((i) => {
        const it = items[i], wi = wOf(it);
        if (it.bar) { g += `<line x1="${x + 7}" x2="${x + 7}" y1="${CY - 20}" y2="${CY + 20}" stroke="currentColor" opacity=".75"/>`; x += wi; return; }
        if (it.retake) { g += `<text x="${x - 2}" y="${CY - 26}" font-size="20" text-anchor="middle" font-weight="700">’</text>`; return; }
        const cx = x + wi / 2 + (needAcc(it) ? 4 : 0), y = CY - it.pos * 5, up = it.pos < 0, len = Math.max(30, Math.abs(it.pos) * 5);
        xs[i] = { cx, top: Math.min(y - 8, up ? y - len - 2 : y - 8) };
        let s = `<g class="viola-n${o.onClick ? ' click' : ''}" data-i="${i}"><rect class="viola-hl" x="${x + 1}" y="1" width="${wi - 2}" height="${H - 2}" rx="6"/>`;
        for (let p = -6; p >= it.pos; p -= 2) s += `<line x1="${cx - 10}" x2="${cx + 10}" y1="${CY - p * 5}" y2="${CY - p * 5}" stroke="currentColor"/>`;
        for (let p = 6; p <= it.pos; p += 2) s += `<line x1="${cx - 10}" x2="${cx + 10}" y1="${CY - p * 5}" y2="${CY - p * 5}" stroke="currentColor"/>`;
        if (needAcc(it)) s += `<text x="${cx - 14}" y="${y + 5.5}" font-size="16" text-anchor="middle">${it.acc === '#' ? '♯' : '♭'}</text>`;
        s += it.d >= 2
          ? `<ellipse cx="${cx}" cy="${y}" rx="5.6" ry="3.8" fill="none" stroke="currentColor" stroke-width="1.7" transform="rotate(-20 ${cx} ${y})"/>`
          : `<ellipse cx="${cx}" cy="${y}" rx="6.2" ry="4.4" fill="currentColor" transform="rotate(-20 ${cx} ${y})"/>`;
        if (it.d < 4) {
          const sx = up ? cx + 5.8 : cx - 5.8, y2 = up ? y - len : y + len;
          s += `<line x1="${sx}" x2="${sx}" y1="${y}" y2="${y2}" stroke="currentColor" stroke-width="1.4"/>`;
          if (it.d < 1) s += up ? `<path d="M${sx} ${y2} c1 8 9 9 6 20" fill="none" stroke="currentColor" stroke-width="1.8"/>` : `<path d="M${sx} ${y2} c1 -8 9 -9 6 -20" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
        }
        if (it.d === 1.5 || it.d === 3 || it.d === 0.75) s += `<circle cx="${cx + 11}" cy="${it.pos % 2 === 0 ? y - 5 : y}" r="1.8" fill="currentColor"/>`;
        if (o.bows && !it.slur) s += it.bow === 'jos'
          ? `<path d="M${cx - 4.5} 13 V4 H${cx + 4.5} V13" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="${cx - 4.5}" x2="${cx + 4.5}" y1="5" y2="5" stroke="currentColor" stroke-width="3"/>`
          : `<path d="M${cx - 4.5} 4 L${cx} 13 L${cx + 4.5} 4" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
        if (o.fingers) s += `<text x="${cx}" y="${rowY('f')}" font-size="13" font-weight="700" text-anchor="middle">${it.fg.lab}</text>`;
        if (o.strings && (it.fg.s !== lastStr || x === head)) s += `<text x="${cx}" y="${rowY('s')}" font-size="10.5" text-anchor="middle" opacity=".75">${STR[it.fg.s].ro}</text>`;
        lastStr = it.fg.s;
        if (o.names) s += `<text x="${cx}" y="${rowY('n')}" font-size="11.5" font-weight="600" text-anchor="middle">${it.ro}</text>`;
        g += s + '</g>'; x += wi;
      });
      // arcuri de legato
      sy.forEach((i, k) => {
        const it = items[i]; if (!xs[i] || it.slur) return;
        let j = k + 1, lastI = null, top = xs[i].top;
        while (j < sy.length && (!xs[sy[j]] || items[sy[j]].slur)) { if (xs[sy[j]]) { lastI = sy[j]; top = Math.min(top, xs[lastI].top); } j++; }
        if (lastI == null) return;
        const a = xs[i], b = xs[lastI], yy = Math.max(20, top - 2);
        g += `<path d="M${a.cx} ${yy} Q${(a.cx + b.cx) / 2} ${yy - 12} ${b.cx} ${yy}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
      });
      if (o.end && si === systems.length - 1) g += `<line x1="${W - 5}" x2="${W - 5}" y1="${CY - 20}" y2="${CY + 20}" stroke="currentColor"/><line x1="${W - 1.5}" x2="${W - 1.5}" y1="${CY - 20}" y2="${CY + 20}" stroke="currentColor" stroke-width="3"/>`;
      const box = h('div', { html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${Math.round(W * (o.scale || 1))}" height="${Math.round(H * (o.scale || 1))}" role="img" aria-label="${o.label || 'Portativ în cheia de Do'}">${g}</svg>` });
      box.style.minWidth = '0';
      box.querySelectorAll('.viola-n').forEach((n) => { els[n.dataset.i] = n; });
      el.append(box);
    });
    if (o.onClick) el.addEventListener('click', (e) => { const n = e.target.closest && e.target.closest('.viola-n'); if (n) o.onClick(+n.dataset.i, items[+n.dataset.i]); });
    let on = null;
    return { el, items, hi(i) { if (on) on.classList.remove('on'); on = i == null ? null : els[i] || null; if (on) on.classList.add('on'); } };
  }

  /* ---------- grif ---------- */
  const NUT = 12, SPAN = 85, KK = 1 - Math.pow(2, -8.5 / 12);
  const xOf = (n) => NUT + SPAN * (1 - Math.pow(2, -n / 12)) / KK;
  const nOf = (pct) => { const f = (pct - NUT) / SPAN * KK; return f <= 0 ? 0 : Math.min(8.5, -12 * Math.log2(1 - Math.min(f, 0.6))); };
  function tapes(host, all) {
    [2, 4, 5, 7].forEach((n, i) => host.append(h('div.viola-tape', { style: { left: xOf(n) + '%' } }, h('b', String(i + 1)))));
    if (all) [1, 3, 6].forEach((n) => host.append(h('div.viola-tape.minor', { style: { left: xOf(n) + '%' } })));
  }
  /* board({interactive, mode(), snap(), onChange(info|null)}) -> {el, mark(s, n, label), clear()} */
  function board(o) {
    o = o || {};
    const el = h('div.viola-board' + (o.interactive ? '' : '.ro'), { role: 'img', 'aria-label': 'Griful violei: patru corzi (La sus, Do jos), prăgușul în stânga și benzile-ghid pentru degetele 1–4.' });
    const rowH = o.interactive ? 52 : 42, top0 = 26;
    el.append(h('div.viola-nut', { style: { left: NUT + '%' } }));
    tapes(el, true);
    const strEls = [];
    for (let r = 0; r < 4; r++) {
      const s = 3 - r, y = top0 + rowH * (r + 0.5), th = [4.5, 3.4, 2.6, 2][s];
      const line = h('div.viola-str', { style: { top: (y - th / 2) + 'px', height: th + 'px' } });
      strEls[s] = line; el.append(line, h('span.viola-strlab', { style: { top: y + 'px' } }, STR[s].ro));
    }
    const dot = h('div.viola-dot', { hidden: true }); el.append(dot);
    const yOf = (s) => top0 + rowH * (3 - s + 0.5);
    function mark(s, n, label) {
      strEls.forEach((e, i) => e.classList.toggle('vib', i === s));
      dot.hidden = false; dot.style.top = yOf(s) + 'px'; dot.style.left = (n < 0.3 ? NUT / 2 + 3 : xOf(n)) + '%'; dot.textContent = label == null ? '' : label;
    }
    function clear() { strEls.forEach((e) => e.classList.remove('vib')); dot.hidden = true; }
    if (o.interactive) {
      let tone = null, curS = -1, active = null;
      const info = (e) => {
        const r = el.getBoundingClientRect();
        const s = 3 - Math.max(0, Math.min(3, Math.floor((e.clientY - r.top - top0) / rowH)));
        let n = nOf((e.clientX - r.left) / r.width * 100);
        if (n < 0.35) n = 0; else if (o.snap && o.snap()) n = Math.max(1, Math.min(8, Math.round(n)));
        return { s, n, midi: STR[s].midi + n };
      };
      const stop = () => { if (tone) { tone.stop(); tone = null; } curS = -1; active = null; clear(); if (o.onChange) o.onChange(null); };
      const apply = (e, fresh) => {
        const i = info(e), f = hz(i.midi), arco = !o.mode || o.mode() !== 'pizz';
        if (fresh || i.s !== curS) {
          if (tone) tone.stop(); tone = null;
          if (arco) tone = bowTone(f); else pizz(f);
        } else if (tone) tone.setFreq(f, 0.015);
        curS = i.s; mark(i.s, i.n, note(spell(Math.round(i.midi))).ro); if (o.onChange) o.onChange(i);
      };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); active = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (err) {} apply(e, true); S.onLeave(stop); });
      el.addEventListener('pointermove', (e) => { if (active === e.pointerId) apply(e, false); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => el.addEventListener(ev, (e) => { if (active === e.pointerId) stop(); }));
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    return { el, mark, clear };
  }

  /* ---------- componente comune ---------- */
  function modeToggle() {
    let mode = S.store.get('viola.mod', 'arco');
    const bA = h('button.btn', { type: 'button', onclick: () => set('arco') }, 'Arco (cu arcușul)');
    const bP = h('button.btn', { type: 'button', onclick: () => set('pizz') }, 'Pizzicato (ciupit)');
    function set(m) { mode = m; S.store.set('viola.mod', m); bA.setAttribute('aria-pressed', m === 'arco'); bP.setAttribute('aria-pressed', m === 'pizz'); }
    set(mode);
    return { el: h('div.row', { role: 'group', 'aria-label': 'Mod de cântat' }, bA, bP), get: () => mode };
  }
  function nowPanel() {
    const v = ['—', '—', '—', '—'].map((t) => h('b', t));
    const el = h('div.viola-now', { 'aria-live': 'off' }, ['Nota', 'Coarda', 'Degetul', 'Arcușul'].map((l, i) => h('div', h('span', l), v[i])));
    return { el, set(n) {
      if (!n) { v.forEach((b) => (b.textContent = '—')); return; }
      v[0].textContent = n.ro + ' (' + intl(n) + ')'; v[1].textContent = STR[n.fg.s].ro + ' (' + STR[n.fg.s].rom + ')';
      v[2].textContent = n.fg.n === 0 ? 'liberă (0)' : n.fg.t.replace('degetul ', ''); v[3].textContent = n.slur ? 'legat, același' : n.bow === 'jos' ? 'în jos ⊓' : 'în sus V';
    } };
  }
  /* partitură + redare + grif cu evidențiere */
  function seqDemo(el, cfg) {
    const mt = modeToggle(), np = nowPanel(), bd = board();
    let bpm = cfg.bpm || 80, pl = null;
    const sc = score(cfg.notes, { key: cfg.key, fingers: true, bows: cfg.bows !== false, strings: cfg.strings !== false, names: cfg.names, end: true, u: cfg.u,
      onClick(i, n) { if (pl) return; show(i, n); blip(n.midi, mt.get(), 0.9); } });
    function show(i, n) { sc.hi(i); np.set(n); bd.mark(n.fg.s, n.fg.n, n.fg.n === 0 ? '0' : String(n.fg.f)); }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (pl) { pl.stop(); return; }
      btn.textContent = 'Oprește';
      pl = play(sc.items, { bpm, mode: mt.get, onNote: show, onEnd() { pl = null; btn.textContent = cfg.playLabel || 'Redă'; sc.hi(null); bd.clear(); np.set(null); } });
    } }, cfg.playLabel || 'Redă');
    const lab = h('span.num.small', bpm + ' BPM');
    const rng = h('input', { type: 'range', min: 40, max: 132, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; lab.textContent = bpm + ' BPM'; } });
    el.append(sc.el,
      h('div.stage', h('div.row', btn, mt.el), h('div.viola-range', h('span.small.muted', 'Tempo'), rng, lab), np.el, bd.el,
        h('p.muted.small', cfg.hint || 'Atinge o notă din partitură ca s-o auzi și s-o vezi pe grif. Sub note: degetul (0 = coardă liberă) și coarda; deasupra: ⊓ arcuș în jos, V arcuș în sus.')));
    return sc;
  }

  /* ---------- jocul „Cheia de Do” ---------- */
  const NAT = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'];
  const LEVELS = [
    { id: 'repere', label: 'Repere', hint: 'Do central și cele patru corzi libere', pool: ['C3', 'G3', 'C4', 'D4', 'A4'] },
    { id: 'portativ', label: 'Pe portativ', hint: 'cele 5 linii și 4 spații (Fa–Sol)', pool: NAT.slice(3, 12) },
    { id: 'pozitia1', label: 'Toată poziția I', hint: 'de la Do grav la Mi acut, cu linii suplimentare', pool: NAT },
  ];
  function clefGame(el, o) {
    o = o || {};
    let level = LEVELS.find((l) => l.id === (o.level || S.store.get('viola.cheie.nivel', 'repere'))) || LEVELS[0];
    let cur = null, right = 0, total = 0, streak = 0, locked = false, timed = false, left = 0, tick = null, next = null;
    const best = () => S.store.get('viola.cheie.serie', 0), bestT = () => S.store.get('viola.cheie.timp.' + level.id, 0);
    const staffBox = h('div.viola-mini'), fb = h('div.viola-fb', { 'aria-live': 'polite' }), sc = h('div.viola-score.num');
    const ans = h('div.viola-ans');
    const btns = Object.keys(RON).map((L, i) => { const b = h('button.btn', { type: 'button', onclick: () => answer(L), 'aria-label': RON[L] }, RON[L], h('small', (i + 1) + ' · ' + L)); ans.append(b); return b; });
    const lvlRow = h('div.row', LEVELS.map((l) => h('button.btn', { type: 'button', title: l.hint, onclick: () => { level = l; if (!o.level) S.store.set('viola.cheie.nivel', l.id); stopTimed(); reset(); } }, l.label)));
    const timeBtn = h('button.btn', { type: 'button', onclick: () => { if (timed) { stopTimed(); reset(); } else startTimed(); } }, 'Contra cronometru (60 s)');
    function clearT() { clearTimeout(next); clearInterval(tick); }
    function stats() {
      sc.replaceChildren();
      if (timed || left === -1) sc.append(h('span', 'Timp ', h('b', Math.max(0, left) + ' s')), h('span', 'Scor ', h('b', String(right))), h('span', 'Record ', h('b', String(bestT()))));
      else sc.append(h('span', 'Corecte ', h('b', right + ' / ' + total)), h('span', 'Serie ', h('b', String(streak))), h('span', 'Record serie ', h('b', String(best()))));
      [...lvlRow.children].forEach((b, i) => b.setAttribute('aria-pressed', LEVELS[i] === level));
      timeBtn.setAttribute('aria-pressed', timed);
    }
    function ask() {
      locked = false; let n;
      do { n = level.pool[Math.floor(Math.random() * level.pool.length)]; } while (cur && n === cur.name);
      cur = note(n); cur.d = 4; cur.fg = fingering(cur.midi);
      staffBox.replaceChildren(); score([cur], { wrap: staffBox, u: 60, scale: 1.45, maxW: 400, label: 'Ce notă este aceasta?' });
      btns.forEach((b) => { b.classList.remove('ok', 'no'); b.disabled = false; });
    }
    function answer(L) {
      if (locked || !cur) return; locked = true;
      const ok = L === cur.letter; total++; if (ok) { right++; streak++; if (streak > best()) S.store.set('viola.cheie.serie', streak); } else streak = 0;
      const keys = Object.keys(RON);
      btns[keys.indexOf(cur.letter)].classList.add('ok'); if (!ok) btns[keys.indexOf(L)].classList.add('no');
      try { blip(cur.midi, 'arco', 0.6); } catch (e) {}
      const where = cur.ro + ' (' + cur.name + ') stă ' + POSD[cur.pos] + '. Pe violă: coarda ' + STR[cur.fg.s].ro + ', ' + cur.fg.t + '.';
      fb.replaceChildren(h('span.' + (ok ? 'ok' : 'no'), ok ? 'Corect! ' : 'Nu chiar. '), where);
      stats();
      next = setTimeout(ask, timed ? (ok ? 450 : 1300) : ok ? 1200 : 3200);
    }
    function reset() { clearT(); right = total = streak = 0; left = 0; fb.replaceChildren(h('span.muted', 'Alege numele notei de pe portativ' + (o.compact ? '.' : ' (sau tastele 1–7).'))); stats(); ask(); }
    function startTimed() {
      clearT(); timed = true; right = total = streak = 0; left = 60; fb.replaceChildren(h('span.muted', 'Câte note recunoști într-un minut? Greșelile costă timp.')); stats(); ask();
      tick = setInterval(() => { left--; if (left <= 0) endTimed(); else stats(); }, 1000);
    }
    function endTimed() {
      clearT(); timed = false; locked = true; btns.forEach((b) => (b.disabled = true));
      const rec = right > bestT(); if (rec) S.store.set('viola.cheie.timp.' + level.id, right);
      left = -1; stats(); left = 0;
      fb.replaceChildren(h('span.ok', 'Timpul a expirat: ' + right + ' corecte din ' + total + '. '), rec ? 'Record nou la nivelul „' + level.label + '”! ' : '', h('button.btn', { type: 'button', style: { marginLeft: '6px' }, onclick: reset }, 'Continuă'));
    }
    function stopTimed() { timed = false; clearT(); }
    const onKey = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const i = '1234567'.indexOf(e.key); if (i >= 0 && e.key.length === 1) answer(Object.keys(RON)[i]); };
    if (!o.compact) { document.addEventListener('keydown', onKey); }
    S.onLeave(() => { clearT(); document.removeEventListener('keydown', onKey); });
    el.append(h('div.stage', !o.level && lvlRow, !o.level && h('p.muted.small', LEVELS.map((l) => l.label + ': ' + l.hint).join(' · ')), sc,
      h('div.viola-quiz', staffBox, h('div.col', ans, fb)), !o.compact && h('div.row', timeBtn, h('button.btn', { type: 'button', onclick: () => { stopTimed(); reset(); } }, 'Scor de la zero'))));
    reset();
  }

  /* ---------- jocul de intonație ---------- */
  function intonGame(el) {
    let showTapes = S.store.get('viola.inton.benzi', true), tgt = null, n = 0, checked = false, mine = null, sum = 0, cnt = 0;
    const held = new Set();
    const track = h('div.viola-track', { role: 'slider', tabindex: 0, 'aria-label': 'Poziția degetului pe coardă', 'aria-valuemin': 0, 'aria-valuemax': 850 });
    const tapeBox = h('div'), thumb = h('div.viola-thumb'), goal = h('div.viola-goal', { hidden: true }), str = h('div.viola-str', { style: { left: 0, right: 0 } });
    track.append(h('div.viola-nut', { style: { left: NUT + '%' } }), tapeBox, str, goal, thumb, h('span.viola-strlab', { style: { top: '14px' } }, ''));
    const strLab = track.querySelector('.viola-strlab');
    const head = h('div.viola-big'), sub = h('p.muted'), res = h('div.viola-fb', { 'aria-live': 'polite' }), needle = h('i', { style: { left: '50%' } });
    const stat = h('div.viola-score.num');
    const freq = (x) => hz(STR[tgt.s].midi + x);
    const quiet = () => { held.forEach((t) => t.stop()); held.clear(); if (mine) { mine.stop(); mine = null; } };
    const plain = (f, dur, g) => { const t = bowTone(f, { vibrato: null, gain: g || 0.17 }); held.add(t); t.stop(A.now() + dur); setTimeout(() => held.delete(t), dur * 1000 + 300); return t; };
    function place() { thumb.style.left = xOf(n) + '%'; track.setAttribute('aria-valuenow', Math.round(n * 100)); if (mine) mine.setFreq(freq(n), 0.015); }
    function drawTapes() { tapeBox.replaceChildren(); if (showTapes) tapes(tapeBox, false); tapeBtn.setAttribute('aria-pressed', showTapes); }
    function stats() { stat.replaceChildren(h('span', 'Note verificate ', h('b', String(cnt))), h('span', 'Abatere medie ', h('b', cnt ? Math.round(sum / cnt) + ' cenți' : '—')), h('span', 'Cea mai bună medie (min. 5 note) ', h('b', S.store.get('viola.inton.record', null) == null ? '—' : S.store.get('viola.inton.record') + ' cenți'))); }
    function fresh() {
      quiet(); checked = false; goal.hidden = true; needle.style.left = '50%';
      const s = Math.floor(Math.random() * 4), t = [2, 4, 5, 7, 2, 4, 5, 3][Math.floor(Math.random() * 8)];
      const nm = note(spell(STR[s].midi + t));
      tgt = { s, n: t, note: nm, fg: FING[t] };
      const off = (0.45 + Math.random() * 0.9) * (Math.random() < 0.5 ? -1 : 1);
      n = Math.max(0.5, Math.min(8.3, t + off));
      strLab.textContent = 'coarda ' + STR[s].ro; str.style.height = [5, 4, 3, 2.4][s] + 'px';
      head.textContent = 'Ținta: ' + nm.ro + ' (' + intl(nm) + ')';
      sub.textContent = 'Coarda ' + STR[s].ro + ', ' + tgt.fg.t + '. Trage cercul de-a lungul corzii până când nota ta sună la fel cu ținta, apoi verifică.';
      res.replaceChildren(h('span.muted', 'Sfat: apasă „Împreună” – dacă auzi bătăi (un „wow-wow”), mai ai de corectat.'));
      place(); checkBtn.disabled = false;
    }
    function check() {
      if (checked) return; checked = true; quiet(); checkBtn.disabled = true;
      const c = Math.round((n - tgt.n) * 100), a = Math.abs(c);
      goal.hidden = false; goal.style.left = xOf(tgt.n) + '%';
      needle.style.left = (50 + Math.max(-50, Math.min(50, c))) + '%';
      cnt++; sum += a;
      if (cnt >= 5) { const avg = Math.round(sum / cnt), r = S.store.get('viola.inton.record', null); if (r == null || avg < r) S.store.set('viola.inton.record', avg); }
      const verdict = a <= 5 ? 'Excelent – practic curat.' : a <= 12 ? 'Bine – aproape curat.' : a <= 25 ? 'Se aude fals; ascultă bătăile cu „Împreună”.' : 'Departe de țintă; compară din nou cu nota-țintă.';
      const dir = c === 0 ? '' : c > 0 ? ' Ești prea sus: degetul trebuie mutat spre prăguș (spre cheițe).' : ' Ești prea jos: degetul trebuie mutat spre căluș.';
      res.replaceChildren(h('span.' + (a <= 12 ? 'ok' : 'no'), (c > 0 ? '+' : c < 0 ? '−' : '') + a + ' cenți. '), verdict + dir);
      stats();
    }
    let drag = null;
    const fromEvent = (e) => { const r = track.getBoundingClientRect(); n = Math.max(0.4, Math.min(8.4, nOf((e.clientX - r.left) / r.width * 100))); place(); };
    track.addEventListener('pointerdown', (e) => { if (checked) return; e.preventDefault(); drag = e.pointerId; try { track.setPointerCapture(drag); } catch (err) {} fromEvent(e); if (!mine) mine = bowTone(freq(n), { vibrato: null, gain: 0.17 }); S.onLeave(quiet); });
    track.addEventListener('pointermove', (e) => { if (drag === e.pointerId) fromEvent(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => track.addEventListener(ev, (e) => { if (drag === e.pointerId) { drag = null; if (mine) { mine.stop(); mine = null; } } }));
    const nudge = (d) => { if (checked) return; n = Math.max(0.4, Math.min(8.4, n + d)); place(); quiet(); plain(freq(n), 0.7); };
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(e.shiftKey ? -0.1 : -0.02); } else if (e.key === 'ArrowRight') { e.preventDefault(); nudge(e.shiftKey ? 0.1 : 0.02); } else if (e.key === 'Enter') check(); });
    const checkBtn = h('button.btn.primary', { type: 'button', onclick: check }, 'Verifică');
    const tapeBtn = h('button.btn', { type: 'button', onclick: () => { showTapes = !showTapes; S.store.set('viola.inton.benzi', showTapes); drawTapes(); } }, 'Benzi-ghid vizibile');
    S.onLeave(quiet);
    el.append(h('div.stage',
      h('div.col', { style: { gap: '4px' } }, head, sub),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => { quiet(); plain(freq(tgt.n), 1.6); } }, 'Ascultă ținta'),
        h('button.btn', { type: 'button', onclick: () => { quiet(); plain(freq(n), 1.6); } }, 'Ascultă nota mea'),
        h('button.btn', { type: 'button', onclick: () => { quiet(); plain(freq(tgt.n), 3, 0.12); plain(freq(n), 3, 0.12); } }, 'Împreună'),
        h('button.btn', { type: 'button', onclick: () => { quiet(); plain(hz(STR[tgt.s].midi), 1.6); } }, 'Coarda liberă')),
      track,
      h('div.row', h('button.btn', { type: 'button', 'aria-label': 'Puțin mai jos', onclick: () => nudge(-0.02) }, '◂ mai jos'), h('button.btn', { type: 'button', 'aria-label': 'Puțin mai sus', onclick: () => nudge(0.02) }, 'mai sus ▸'), tapeBtn, checkBtn,
        h('button.btn', { type: 'button', onclick: fresh }, 'Altă notă')),
      h('div.col', { style: { gap: '4px' } }, h('div.viola-meter', needle), h('div.viola-meterlab', h('span', '−50 cenți (prea jos)'), h('span', '0'), h('span', '+50 cenți (prea sus)'))),
      res, stat));
    drawTapes(); stats(); fresh();
  }

  /* ---------- piese ---------- */
  const PIECES = [
    { id: 'steluta', title: '„Ah! vous dirai-je, maman”', by: 'melodie franceză din sec. al XVIII-lea (cunoscută și ca „Twinkle, Twinkle, Little Star”)', key: 0, bpm: 88, keyName: 'Do major',
      about: 'Stă pe corzile Do și Sol: corzi libere, degetul 1 pe Sol (La) și degetele 3–2–1 coborând pe coarda Do.',
      notes: 'C3 C3 G3 G3 | A3 A3 G3:2 | F3 F3 E3 E3 | D3 D3 C3:2 | G3 G3 F3 F3 | E3 E3 D3:2 | G3 G3 F3 F3 | E3 E3 D3:2 | C3 C3 G3 G3 | A3 A3 G3:2 | F3 F3 E3 E3 | D3 D3 C3:2' },
    { id: 'frere', title: '„Frère Jacques”', by: 'canon tradițional francez', key: 2, bpm: 96, keyName: 'Re major',
      about: 'Pe corzile Re și La, cu o coborâre pe Sol (La cu degetul 1). Degetul 2 e „înalt” (Fa♯), lipit de degetul 3.',
      notes: 'D4 E4 F#4 D4 | D4 E4 F#4 D4 | F#4 G4 A4:2 | F#4 G4 A4:2 | A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4 | A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4 | D4 A3 D4:2 | D4 A3 D4:2' },
    { id: 'oda', title: '„Odă bucuriei”', by: 'Ludwig van Beethoven, Simfonia a IX-a (1824), transpusă în Sol major pentru violă', key: 1, bpm: 96, keyName: 'Sol major',
      about: 'Aproape toată pe coarda Sol; Re se cântă pe coarda liberă Re, iar Re-ul grav din măsura 12 cu degetul 1 pe coarda Do. Două optimi sunt legate pe un singur arcuș; virgula (’) cere reluarea arcușului în jos.',
      notes: 'B3 B3 C4 D4 | D4 C4 B3 A3 | G3 G3 A3 B3 | B3:1.5 A3:.5 A3:2 | , B3 B3 C4 D4 | D4 C4 B3 A3 | G3 G3 A3 B3 | A3:1.5 G3:.5 G3:2 | , A3 A3 B3 G3 | A3 B3:.5 ~C4:.5 B3 G3 | A3 B3:.5 ~C4:.5 B3 A3 | G3 A3 D3:2 | , B3 B3 C4 D4 | D4 C4 B3 A3 | G3 G3 A3 B3 | A3:1.5 G3:.5 G3:2' },
  ];
  const ODA = PIECES[2];

  /* ---------- demo-uri pentru lecții ---------- */
  function demoCompare(el) {
    const cols = ['C3', 'G3', 'D4', 'A4', 'E5'];
    const cell = (nm, fn) => { const n = note(nm); return h('button.btn', { type: 'button', onclick: () => { const t = fn(hz(n.midi)); t.stop(A.now() + 1.3); } }, n.ro, h('small', nm)); };
    const grid = h('div.viola-cmp',
      h('b.small', 'Violă'), cols.map((c, i) => i < 4 ? cell(c, bowTone) : h('em', '—')),
      h('b.small', 'Vioară'), cols.map((c, i) => i > 0 ? cell(c, violinTone) : h('em', '—')));
    el.append(h('div.stage', h('h3', 'Corzile libere: violă și vioară'), grid,
      h('p.muted.small', 'Trei corzi sunt comune (Sol, Re, La). Viola are în plus Do grav și nu are Mi acut. Ascultă aceeași notă pe ambele instrumente: viola sună mai întunecat și mai catifelat.')));
  }
  function demoPosture(el) {
    const bow = `<svg class="viola-diagram" viewBox="0 0 560 150" role="img" aria-label="Schema arcușului: talonul în stânga, vârful în dreapta, cu locul fiecărui deget al mâinii drepte.">
<line x1="30" y1="52" x2="530" y2="40" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
<path d="M530 40 l12 6 l-6 26 l-10 0 z" fill="currentColor"/>
<rect x="34" y="56" width="58" height="20" rx="3" fill="currentColor"/>
<line x1="92" y1="74" x2="528" y2="70" stroke="currentColor" stroke-width="2" opacity=".55"/>
<rect x="14" y="46" width="18" height="10" rx="2" fill="currentColor" opacity=".7"/>
<g fill="var(--brass)"><circle cx="50" cy="44" r="8"/><circle cx="68" cy="43" r="8"/><circle cx="84" cy="43" r="8"/><circle cx="104" cy="42" r="8"/><circle cx="98" cy="66" r="8"/></g>
<g text-anchor="middle"><text x="50" y="26">mic</text><text x="70" y="12">inelar</text><text x="92" y="26">mijlociu</text><text x="130" y="12">arătător</text><text x="112" y="92">degetul mare (îndoit)</text>
<text x="52" y="112">talon</text><text x="300" y="30">baghetă</text><text x="300" y="92">păr</text><text x="520" y="92">vârf</text><text x="22" y="74">șurub</text></g>
<path d="M150 130 H410" stroke="currentColor" stroke-width="1.5" marker-end="none"/><path d="M410 130 l-9 -5 v10 z" fill="currentColor"/><text x="280" y="146" text-anchor="middle">arcuș în jos ⊓: de la talon spre vârf</text></svg>`;
    const items = ['Stau drept, cu greutatea egală pe ambele picioare (sau pe marginea scaunului).', 'Viola stă pe clavicula stângă, sprijinită de umărar; nu o țin cu mâna.', 'Capul se lasă ușor pe bărbie, fără să strâng din falcă; privesc de-a lungul tastierei.', 'Cotul stâng e sub violă, încheietura stângă dreaptă (nu „prăbușită” pe gât).', 'Degetul mare stâng e relaxat, în dreptul degetului 1.', 'Pe arcuș: degetul mare îndoit, la colțul talonului; mijlociul vizavi de el.', 'Degetul mic e rotunjit, cu vârful pe baghetă; arătătorul se sprijină pe a doua falangă.', 'Umerii sunt jos și moi; pot respira liniștit.'];
    el.append(h('div.card', h('h3', 'Unde stau degetele pe arcuș'), h('div.scroll-x', { html: bow })),
      h('div.card', h('h3', 'Verificare în oglindă'), h('p.muted.small', 'Bifează pe rând, cu instrumentul în poziție. Reia lista la începutul fiecărei repetiții din prima săptămână.'),
        h('div.viola-check', items.map((t) => h('label', h('input', { type: 'checkbox' }), h('span', t))))));
  }
  function demoTuning(el) {
    const held = new Set();
    const quiet = () => { held.forEach((t) => t.stop()); held.clear(); if (pair) { pair.forEach((t) => t.stop()); pair = null; listen.textContent = 'Ascultă cele două sunete'; listen.setAttribute('aria-pressed', 'false'); } };
    const ref = (midi, dur, g) => { const t = bowTone(hz(midi), { vibrato: null, gain: g || 0.18 }); held.add(t); t.stop(A.now() + dur); setTimeout(() => held.delete(t), dur * 1000 + 300); };
    let s = 3, off = 0, pair = null;
    const order = [3, 2, 1, 0];
    const refs = h('div.row', order.map((i) => h('button.btn', { type: 'button', onclick: () => { quiet(); ref(STR[i].midi, 2.6); } }, STR[i].ro + ' (' + STR[i].name + ') · ' + hz(STR[i].midi).toFixed(1).replace('.', ',') + ' Hz')));
    const fifths = h('div.row', [[2, 3], [1, 2], [0, 1]].map((p) => h('button.btn', { type: 'button', onclick: () => { quiet(); ref(STR[p[0]].midi, 3, 0.13); ref(STR[p[1]].midi, 3, 0.13); } }, STR[p[0]].ro + ' + ' + STR[p[1]].ro)));
    const title = h('h3'), out = h('div.viola-fb', { 'aria-live': 'polite' });
    const rng = h('input', { type: 'range', min: -60, max: 60, step: 1, 'aria-label': 'Acordorul fin', oninput: () => { off = +rng.value; if (pair) pair[1].setFreq(hz(STR[s].midi) * Math.pow(2, off / 1200), 0.02); } });
    const listen = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (pair) { quiet(); return; } quiet();
      pair = [bowTone(hz(STR[s].midi), { vibrato: null, gain: 0.13 }), bowTone(hz(STR[s].midi) * Math.pow(2, off / 1200), { vibrato: null, gain: 0.13 })];
      listen.textContent = 'Oprește sunetul'; listen.setAttribute('aria-pressed', 'true'); S.onLeave(quiet);
    } }, 'Ascultă cele două sunete');
    function fresh() {
      quiet(); s = order[Math.floor(Math.random() * 4)]; off = Math.round((18 + Math.random() * 38) * (Math.random() < 0.5 ? -1 : 1)); rng.value = off;
      title.textContent = 'Coarda ' + STR[s].ro + ' e dezacordată. Adu-o la loc!';
      out.replaceChildren(h('span.muted', 'Pornește sunetul și mișcă încet cursorul: bătăile se răresc pe măsură ce te apropii și dispar când coarda e acordată.'));
    }
    el.append(h('div.stage', h('h3', 'Sunete de referință'), refs, h('p.muted.small', 'Cvinte perfecte între corzile vecine (așa verifici acordajul cu arcușul pe două corzi):'), fifths),
      h('div.stage', title, h('div.row', listen), h('div.viola-range', h('span.small.muted', 'mai jos'), rng, h('span.small.muted', 'mai sus')),
        h('div.row', h('button.btn', { type: 'button', onclick: () => { quiet(); const a = Math.abs(off); out.replaceChildren(h('span.' + (a <= 4 ? 'ok' : 'no'), (off > 0 ? '+' : off < 0 ? '−' : '') + a + ' cenți. '), a <= 4 ? 'Acordată! O diferență sub 5 cenți abia se mai aude.' : off > 0 ? 'Coarda e încă prea sus – slăbește puțin.' : 'Coarda e încă prea jos – întinde puțin.'); } }, 'Verifică'),
          h('button.btn', { type: 'button', onclick: fresh }, 'Altă coardă')), out));
    S.onLeave(quiet); fresh();
  }
  function demoBowing(el) {
    let s = 2, pat = 0, pl = null;
    const PAT = [{ label: 'Arcuș întreg (note întregi)', d: 4, reps: 4 }, { label: 'Jumătăți de arcuș (doimi)', d: 2, reps: 8 }, { label: 'Arcuș scurt (pătrimi)', d: 1, reps: 16 }];
    const sheet = h('div.viola-sheet'), dotEl = h('i'), np = h('p', { style: { fontWeight: 700, minHeight: '1.5em' } }, 'Arcușul pornește de la talon.');
    let sc = null;
    const sRow = h('div.row', [3, 2, 1, 0].map((i) => h('button.btn', { type: 'button', 'data-s': i, onclick: () => { s = i; draw(); blip(STR[i].midi, 'arco', 0.9); } }, 'Coarda ' + STR[i].ro)));
    const pRow = h('div.row', PAT.map((p, i) => h('button.btn', { type: 'button', onclick: () => { pat = i; draw(); } }, p.label)));
    function draw() {
      if (pl) pl.stop();
      const p = PAT[pat], per = 4 / p.d, toks = [];
      for (let i = 0; i < p.reps; i++) { toks.push(STR[s].name + ':' + p.d); if ((i + 1) % per === 0 && i < p.reps - 1) toks.push('|'); }
      sheet.replaceChildren(); sc = score(toks.join(' '), { wrap: sheet, bows: true, end: true, u: 30 });
      [...sRow.children].forEach((b) => b.setAttribute('aria-pressed', +b.dataset.s === s));
      [...pRow.children].forEach((b, i) => b.setAttribute('aria-pressed', i === pat));
    }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (pl) { pl.stop(); return; }
      btn.textContent = 'Oprește'; dotEl.style.transition = 'none'; dotEl.style.left = '0';
      pl = play(sc.items, { bpm: 66, onNote(i, n, len) {
        sc.hi(i); dotEl.style.transition = 'left ' + len.toFixed(2) + 's linear'; dotEl.style.left = n.bow === 'jos' ? 'calc(100% - 24px)' : '0';
        np.textContent = n.bow === 'jos' ? '⊓ în jos: tragi de la talon spre vârf' : 'V în sus: împingi de la vârf spre talon';
      }, onEnd() { pl = null; btn.textContent = 'Pornește exercițiul'; sc.hi(null); } });
    } }, 'Pornește exercițiul');
    el.append(sheet, h('div.stage', sRow, pRow, h('div.row', btn, h('span.muted.small', '66 BPM – numără „1, 2, 3, 4” pe fiecare măsură')),
      h('div.col', { style: { gap: '4px' } }, h('div.viola-bowbar', dotEl), h('div.viola-bowlab', h('span', 'talon'), h('span', 'mijloc'), h('span', 'vârf'))), np));
    draw();
  }
  function demoClef(el) {
    const sc = score('F3 G3 A3 B3 C4 D4 E4 F4 G4', { names: true, u: 30, onClick(i, n) { sc.hi(i); blip(n.midi, 'arco', 0.8); info.textContent = n.ro + ' (' + n.name + ') – ' + POSD[n.pos] + '.'; } });
    const info = h('p.small.muted', 'Atinge o notă ca s-o auzi. Linia din mijloc, arătată de cheie, este Do central (C4).');
    const open = score('C3:4 G3:4 D4:4 A4:4', { names: true, u: 40, onClick(i, n) { open.hi(i); blip(n.midi, 'arco', 1); } });
    el.append(h('div.card', h('h3', 'Liniile și spațiile portativului'), sc.el, info),
      h('div.card', h('h3', 'Cele patru corzi libere în cheia de Do'), open.el, h('p.small.muted', 'Do – sub prima linie suplimentară de jos; Sol – spațiul 1; Re – spațiul 3; La – imediat deasupra portativului.')),
      h('h3', 'Mini-test: reperele'));
    clefGame(el, { level: 'repere', compact: true });
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'viola-si-vioara', title: 'Viola față de vioară', level: 1, minutes: 6,
      html: `<p>Viola este „altul” familiei viorilor: arată ca o vioară ceva mai mare, dar sună cu o <strong>cvintă perfectă mai jos</strong>. Corpul ei are de obicei 38–43 cm (vioara: circa 35,5 cm), corzile sunt mai groase, iar arcușul puțin mai greu. De aici vine timbrul ei cald, întunecat, ușor nazal.</p>
<table><tr><th></th><th>Coarda IV</th><th>III</th><th>II</th><th>I</th></tr>
<tr><td><strong>Violă</strong></td><td>Do (C3)</td><td>Sol (G3)</td><td>Re (D4)</td><td>La (A4)</td></tr>
<tr><td>Vioară</td><td>Sol (G3)</td><td>Re (D4)</td><td>La (A4)</td><td>Mi (E5)</td></tr></table>
<ul><li>Corzile se numără de la cea mai subțire: <strong>I = La</strong>, II = Re, III = Sol, <strong>IV = Do</strong>. Violoncelul are aceleași patru note, cu o octavă mai jos.</li>
<li>Viola citește în <strong>cheia de Do (cheia alto)</strong>, nu în cheia Sol. Doar pasajele foarte înalte se scriu în cheia Sol.</li>
<li>Distanțele dintre degete sunt mai mari decât la vioară, iar coarda are nevoie de un arcuș mai lent și mai greu ca să „pornească”.</li>
<li>În orchestră și în cvartet viola cântă vocea de mijloc: leagă viorile de violoncel.</li></ul>
<p class="note">Dacă vii de la vioară: digitația din poziția I este aceeași ca tipar, dar fiecare coardă sună cu o cvintă mai jos și notele se citesc altfel.</p>`,
      demo: demoCompare },
    { id: 'tinuta', title: 'Ținerea violei și a arcușului', level: 1, minutes: 10,
      html: `<p><strong>Viola</strong> se sprijină pe clavicula stângă și pe umăr (cu un umărar prins de spatele instrumentului). Capul se așază pe bărbie cu greutatea lui naturală. Instrumentul stă aproape orizontal, îndreptat cam la 45° spre stânga. Mâna stângă <em>nu</em> ține viola – ea trebuie să rămână liberă pentru degete.</p>
<ul><li><strong>Mâna stângă:</strong> gâtul violei stă între degetul mare și baza arătătorului, fără să fie strâns. Încheietura e dreaptă, în prelungirea antebrațului. Degetele cad pe coardă rotunjite, cu vârful. Numerotare: 1 = arătător, 2 = mijlociu, 3 = inelar, 4 = degetul mic (degetul mare nu se numără).</li>
<li><strong>Arcușul:</strong> strânge părul rotind șurubul până când între baghetă și păr, la mijloc, încape cam un creion. Dă cu sacâz. După cântat, slăbește părul.</li>
<li><strong>Mâna dreaptă:</strong> degetul mare, îndoit, se sprijină la colțul talonului; mijlociul stă vizavi de el. Arătătorul atinge bagheta cu a doua falangă, iar degetul mic stă rotunjit, cu vârful deasupra baghetei. Mâna e moale, ca și cum ai ține un pui de pasăre.</li></ul>
<p class="note">Arcușul de violă e mai greu decât cel de vioară. Nu apăsa: lasă greutatea brațului să coboare în coardă.</p>`,
      demo: demoPosture },
    { id: 'acordare', title: 'Acordarea: Do – Sol – Re – La', level: 1, minutes: 8,
      html: `<p>Corzile violei sunt acordate din cvintă în cvintă: <strong>Do (C3) – Sol (G3) – Re (D4) – La (A4)</strong>. Se pornește de la <strong>La = 440 Hz</strong>, apoi se acordă pe rând Re, Sol și Do.</p>
<ol><li>Pentru corecturi mici folosește <strong>acordorii fini</strong> de pe cordar (spre dreapta – sunetul urcă).</li>
<li>Pentru diferențe mari folosește <strong>cheițele (cuiele)</strong>: rotește foarte puțin și împinge ușor cheița în lăcaș, ca să nu alunece. Urcă spre notă de jos în sus, ca să nu rupi coarda.</li>
<li>Verifică în cvinte: cântă cu arcușul două corzi vecine deodată. Când cvinta e curată, sunetul stă nemișcat; când e falsă, se aud <strong>bătăi</strong>.</li></ol>
<p>Abaterea de la nota corectă se măsoară în <strong>cenți</strong>: un semiton are 100 de cenți. Sub 5 cenți, urechea abia mai sesizează diferența.</p>`,
      demo: demoTuning },
    { id: 'corzi-libere', title: 'Corzi libere și trăsături de arcuș', level: 1, minutes: 12,
      html: `<p>Primul sunet se face pe coardă liberă. Așază arcușul la jumătatea distanței dintre căluș și capătul tastierei, <strong>paralel cu călușul</strong>, și trage-l încet.</p>
<ul><li><strong>⊓ arcuș în jos</strong> – tragi de la talon spre vârf. <strong>V arcuș în sus</strong> – împingi de la vârf spre talon.</li>
<li>Sunetul depinde de trei lucruri: <em>viteza</em> arcușului, <em>greutatea</em> brațului și <em>locul de contact</em>. Pe coarda Do, groasă, ai nevoie de arcuș mai lent și mai multă greutate; pe La, de mai puțină.</li>
<li>Schimbi coarda din <strong>cot</strong>: brațul drept urcă pentru coarda Do și coboară pentru coarda La.</li>
<li>Trăsătura de bază, cu o notă pe fiecare arcuș, se numește <strong>détaché</strong>.</li></ul>
<p>Exersează în ordine: arcuș întreg pe 4 timpi, jumătăți de arcuș pe 2 timpi, apoi pătrimi scurte în mijlocul arcușului. Urmărește ca sunetul să fie egal de la talon până la vârf.</p>`,
      demo: demoBowing },
    { id: 'cheia-de-do', title: 'Cheia de Do (cheia alto)', level: 1, minutes: 12,
      html: `<p>Semnul de la începutul portativului violei este <strong>cheia de Do</strong>. Mijlocul ei – locul unde se întâlnesc cele două bucle – arată linia pe care stă <strong>Do central (C4)</strong>. Pentru violă, acesta este pe <strong>linia a treia</strong>, cea din mijloc; de aceea i se spune și <em>cheia alto</em>.</p>
<ul><li><strong>Liniile</strong>, de jos în sus: Fa – La – <strong>Do</strong> – Mi – Sol.</li>
<li><strong>Spațiile</strong>, de jos în sus: Sol – Si – Re – Fa.</li>
<li>Do central se cântă cu degetul 3 pe coarda Sol.</li></ul>
<p>De ce o cheie aparte? Întinderea violei cade exact între cheia Sol și cheia Fa. În cheia de Do, aproape toate notele din poziția I încap pe portativ, cu puține linii suplimentare.</p>
<p class="note"><strong>Truc pentru cine știe cheia Sol:</strong> pentru aceeași poziție pe portativ, numele notei urcă o treaptă, iar sunetul coboară apoi o octavă. Linia a doua: Sol (G4) în cheia Sol, La (A3) în cheia de Do. E bun doar la început – țintește să citești direct, pornind de la repere.</p>
<p>Învață întâi <strong>reperele</strong>: Do central pe linia din mijloc și cele patru corzi libere. Restul notelor se numără din aproape în aproape.</p>`,
      demo: demoClef },
    { id: 'degetul-1', title: 'Poziția I: degetul 1 pe fiecare coardă', level: 2, minutes: 10,
      html: `<p>În <strong>poziția I</strong> mâna stă lângă prăguș, iar degetul 1 (arătătorul) cade la <strong>un ton</strong> deasupra corzii libere – pe prima bandă-ghid.</p>
<table><tr><th>Coarda</th><th>Liberă (0)</th><th>Degetul 1</th></tr>
<tr><td>Do (IV)</td><td>Do (C3)</td><td>Re (D3)</td></tr><tr><td>Sol (III)</td><td>Sol (G3)</td><td>La (A3)</td></tr>
<tr><td>Re (II)</td><td>Re (D4)</td><td>Mi (E4)</td></tr><tr><td>La (I)</td><td>La (A4)</td><td>Si (B4)</td></tr></table>
<ul><li>Apasă cu vârful degetului, ferm, dar fără să strângi gâtul cu degetul mare.</li>
<li><strong>Verificare de intonație:</strong> degetul 1 sună curat (cvartă perfectă) cu coarda liberă de deasupra – Re cu Sol liber, La cu Re liber, Mi cu La liber.</li>
<li>Cântă 0 – 1 – 0 – 1 pe fiecare coardă, cu câte un arcuș pe notă.</li></ul>`,
      demo(el) { seqDemo(el, { notes: 'C3 D3 C3 D3 | G3 A3 G3 A3 | D4 E4 D4 E4 | A4 B4 A4 B4:1', names: true, bpm: 72 }); } },
    { id: 'degetele-2-3', title: 'Degetele 2 și 3: tiparul „2 înalt”', level: 2, minutes: 12,
      html: `<p>Adăugăm degetele 2 și 3. În primul tipar, distanțele sunt <strong>ton – ton – semiton</strong>: 0 → 1 (ton), 1 → 2 (ton), 2 → 3 (semiton). Degetul 2 este „înalt”: stă <strong>lipit de degetul 3</strong>.</p>
<table><tr><th>Coarda</th><th>0</th><th>1</th><th>2</th><th>3</th></tr>
<tr><td>Do</td><td>Do</td><td>Re</td><td>Mi</td><td>Fa</td></tr><tr><td>Sol</td><td>Sol</td><td>La</td><td>Si</td><td>Do</td></tr>
<tr><td>Re</td><td>Re</td><td>Mi</td><td>Fa♯</td><td>Sol</td></tr><tr><td>La</td><td>La</td><td>Si</td><td>Do♯</td><td>Re</td></tr></table>
<ul><li><strong>Verificare de intonație:</strong> degetul 3 sună la octavă cu coarda liberă de dedesubt – Do (3 pe Sol) cu coarda Do, Sol (3 pe Re) cu coarda Sol, Re (3 pe La) cu coarda Re.</li>
<li>Când urci, lasă degetele de dedesubt pe coardă; când cobori, ridică-le pe rând.</li></ul>
<p class="note">La violă, tonul întreg înseamnă o deschidere mai mare a degetelor decât la vioară. Nu întinde mâna din încheietură: deschide palma din baza degetelor.</p>`,
      demo(el) { seqDemo(el, { notes: 'C3 D3 E3 F3 | G3 A3 B3 C4 | D4 E4 F#4 G4 | A4 B4 C#5 D5', names: true, bpm: 72 }); } },
    { id: 'degetul-4', title: 'Degetul 4 și „2 jos”', level: 2, minutes: 12,
      html: `<p><strong>Degetul 4</strong> (cel mic) cade la un ton deasupra degetului 3 și dă <strong>aceeași notă ca următoarea coardă liberă</strong>: Sol pe coarda Do, Re pe coarda Sol, La pe coarda Re. Pe coarda La, degetul 4 este Mi (E5).</p>
<ul><li>Compară mereu degetul 4 cu coarda liberă vecină: trebuie să sune identic.</li>
<li>Se folosește ca să eviți schimbarea de coardă, în legato, sau când vrei vibrato pe notă (coarda liberă nu poate vibra).</li>
<li>Ține degetul mic rotunjit; adu cotul stâng puțin mai mult sub violă ca să ajungă ușor.</li></ul>
<p>Al doilea tipar de bază este <strong>„2 jos”</strong>: degetul 2 se lipește de degetul 1 (ton – semiton – ton). Așa obții Mi♭ pe coarda Do, Si♭ pe Sol, <strong>Fa natural pe Re</strong> și <strong>Do natural pe La</strong>. În partiturile de aici, „↓2” înseamnă 2 jos.</p>
<p>În exercițiu, măsurile 1–3 compară degetul 4 cu coarda liberă; ultima măsură arată tiparul „2 jos” pe coarda Re.</p>`,
      demo(el) { seqDemo(el, { notes: 'C3 F3 G3! G3 | G3 C4 D4! D4 | D4 G4 A4! A4 | D4 E4 F4 G4', names: true, bpm: 66 }); } },
    { id: 'gama-do', title: 'Gama Do major', level: 2, minutes: 12,
      html: `<p>Do major nu are niciun diez sau bemol și pornește chiar de pe coarda cea mai gravă a violei. Prima octavă folosește tiparul „2 înalt” pe corzile Do și Sol:</p>
<p><strong>Coarda Do:</strong> Do (0) – Re (1) – Mi (2) – Fa (3) · <strong>Coarda Sol:</strong> Sol (0) – La (1) – Si (2) – Do (3)</p>
<p>A doua octavă continuă pe Re și La, dar acolo degetul 2 este <strong>jos</strong>, fiindcă semitonurile gamei (Mi–Fa și Si–Do) cad între degetele 1 și 2:</p>
<p><strong>Coarda Re:</strong> Re (0) – Mi (1) – Fa (↓2) – Sol (3) · <strong>Coarda La:</strong> La (0) – Si (1) – Do (↓2)</p>
<ul><li>Cântă rar, cu arcuș întreg, ascultând semitonurile: Mi–Fa și Si–Do.</li>
<li>Verifică Do-ul de sus al primei octave (3 pe Sol) cu coarda liberă Do.</li>
<li>Urcă și coboară; la coborâre pregătește degetele 3–2–1 înainte de a schimba coarda.</li></ul>`,
      demo(el) { seqDemo(el, { notes: 'C3 D3 E3 F3 G3 A3 B3 C4 D4 E4 F4 G4 A4 B4 C5:2', names: true, bpm: 80, u: 32 }); } },
    { id: 'gama-sol', title: 'Gama Sol major și arpegiul', level: 2, minutes: 12,
      html: `<p>Sol major are un singur diez la armură: <strong>Fa♯</strong>. În cheia de Do, diezul se scrie în <strong>spațiul 4</strong> (cel de sus), unde stă Fa.</p>
<p><strong>Coarda Sol:</strong> Sol (0) – La (1) – Si (2) – Do (3) · <strong>Coarda Re:</strong> Re (0) – Mi (1) – Fa♯ (2) – Sol (3)</p>
<p>Ambele corzi folosesc același tipar „2 înalt”, deci mâna păstrează aceeași formă – de aceea Sol major e una dintre cele mai comode game pe violă.</p>
<ul><li><strong>Arpegiul</strong> Sol – Si – Re – Sol: 0 și 2 pe coarda Sol, apoi 0 și 3 pe coarda Re.</li>
<li>Sol-ul de sus (3 pe Re) trebuie să sune la octavă curată cu coarda liberă Sol.</li>
<li>Mai departe poți urca pe coarda La: La (0) – Si (1) – Do (↓2) – Re (3). Atenție: Do e natural, deci 2 jos.</li></ul>`,
      demo(el) { seqDemo(el, { notes: 'G3 A3 B3 C4 | D4 E4 F#4 G4 | G4 F#4 E4 D4 | C4 B3 A3 G3 | G3 B3 D4 G4 | D4 B3 G3:2', key: 1, bpm: 84 }); } },
    { id: 'legato', title: 'Legato: mai multe note pe un arcuș', level: 3, minutes: 12,
      html: `<p><strong>Legato</strong> înseamnă note legate între ele, fără pauză. În partitură apare ca un arc (legato de expresie) peste două sau mai multe note: toate se cântă <strong>pe același arcuș</strong>, iar degetele mâinii stângi schimbă nota.</p>
<ul><li>Împarte arcușul egal: la două note legate, prima primește jumătatea de jos, a doua jumătatea de sus.</li>
<li>Arcușul merge <strong>neîntrerupt</strong>, cu viteză constantă; degetele cad precis, „în ritm”.</li>
<li>La schimbarea de coardă în interiorul unui legato, brațul coboară lin spre noua coardă, fără smucitură.</li>
<li>Pe violă, ține arcușul ceva mai aproape de căluș și mai lent când legi multe note: coarda groasă are nevoie de timp.</li></ul>
<p>În exercițiu: gama Do major cu câte două note pe arcuș, apoi cu câte patru. Compară cu détaché-ul din lecțiile anterioare.</p>`,
      demo(el) { seqDemo(el, { notes: 'C3 ~D3 E3 ~F3 | G3 ~A3 B3 ~C4 | C4 ~B3 A3 ~G3 | F3 ~E3 D3 ~C3 | C3 ~D3 ~E3 ~F3 | G3 ~A3 ~B3 ~C4 | C4 ~B3 ~A3 ~G3 | F3 ~E3 ~D3 ~C3', bpm: 76, u: 30 }); } },
    { id: 'prima-piesa', title: 'Prima piesă: „Odă bucuriei”', level: 3, minutes: 15,
      html: `<p>Tema din finalul Simfoniei a IX-a de <strong>Ludwig van Beethoven</strong> (1824) este în domeniul public și se potrivește perfect cu ce ai învățat. Aici e transpusă în <strong>Sol major</strong>, ca să stea în registrul cald al violei, pe coarda Sol.</p>
<ul><li><strong>Coarda Sol:</strong> Sol (0), La (1), Si (2), Do (3). <strong>Re</strong> se cântă pe coarda liberă Re.</li>
<li>În măsura 12 apare <strong>Re grav</strong>: degetul 1 pe coarda Do – pregătește din timp coborârea cotului drept.</li>
<li>Ritm: măsurile 4, 8 și 16 au pătrime cu punct + optime + doime. Numără „1 – 2 <em>și</em> 3 – 4”.</li>
<li>În măsurile 10 și 11, cele două optimi sunt <strong>legate</strong> pe un arcuș.</li>
<li>Virgula (’) de deasupra portativului cere <strong>reluarea arcușului</strong>: ridici și începi fraza din nou în jos (⊓).</li></ul>
<p class="note">Lucrează pe fraze de câte 4 măsuri, la 60–70 BPM. Întâi pizzicato, numind notele cu voce tare din cheia de Do, apoi cu arcușul.</p>`,
      demo(el) { seqDemo(el, { notes: ODA.notes, key: 1, bpm: 84, playLabel: 'Redă piesa' }); } },
  ];

  /* ---------- taburi ---------- */
  function tabPlay(el) {
    const mt = modeToggle();
    let snap = S.store.get('viola.ajutor', true);
    const snapBtn = h('button.btn', { type: 'button', onclick: () => { snap = !snap; S.store.set('viola.ajutor', snap); snapBtn.setAttribute('aria-pressed', snap); } }, 'Intonație ajutată');
    snapBtn.setAttribute('aria-pressed', snap);
    const big = h('div.viola-big', 'Atinge o coardă'), det = h('p.muted', 'Stânga prăgușului = coardă liberă. Ține apăsat și alunecă de-a lungul corzii.'), mini = h('div.viola-mini');
    let lastKey = '';
    function showStaff(names, whole) { const k = names.join(); if (k === lastKey) return; lastKey = k; mini.replaceChildren(); score(names.map((n) => n + (whole ? ':4' : '')).join(' '), { wrap: mini, u: whole ? 34 : 54, maxW: 400 }); }
    function onChange(i) {
      if (!i) return;
      const m = Math.round(i.midi), nn = note(spell(m)), c = Math.round((i.midi - m) * 100), fg = FING[Math.min(8, Math.round(i.n))];
      big.textContent = nn.ro + ' (' + intl(nn) + ')';
      det.textContent = 'Coarda ' + STR[i.s].ro + ' · ' + fg.t + (c ? ' · ' + (c > 0 ? '+' : '−') + Math.abs(c) + ' cenți' : ' · curat') + ' · ' + hz(i.midi).toFixed(1).replace('.', ',') + ' Hz';
      showStaff([nn.name], false);
    }
    const bd = board({ interactive: true, mode: mt.get, snap: () => snap, onChange });
    showStaff(['C3', 'G3', 'D4', 'A4'], true);
    // tastatură
    const KEYS_ROWS = ['zxcvb', 'asdfg', 'qwert', '12345'], SEMI = [0, 2, 4, 5, 7], down = {};
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase(); let s = -1, j = -1;
      KEYS_ROWS.forEach((r, i) => { const p = r.indexOf(k); if (p >= 0 && k.length === 1) { s = i; j = p; } });
      if (s < 0 || down[k]) return;
      const n = SEMI[j], midi = STR[s].midi + n;
      down[k] = mt.get() === 'pizz' ? pizz(hz(midi)) : bowTone(hz(midi));
      bd.mark(s, n, note(spell(midi)).ro); onChange({ s, n, midi });
    };
    const ku = (e) => { const k = e.key.toLowerCase(); if (down[k]) { down[k].stop(); delete down[k]; if (!Object.keys(down).length) bd.clear(); } };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); Object.keys(down).forEach((k) => { down[k].stop(); delete down[k]; }); });
    el.append(
      h('div.stage', h('div.row', mt.el, snapBtn), bd.el,
        h('p.muted.small', 'Benzile pline 1–4 arată degetele în tiparul „2 înalt” (ton – ton – semiton – ton). Liniile punctate: 1 jos, 2 jos și 3 înalt. Coarda La e sus, coarda Do jos.'),
        h('div.viola-read', h('div.col', { style: { gap: '4px' } }, big, det), mini)),
      h('div.grid',
        h('div.card', h('h3', 'Cum cânți aici'), h('p.small', 'Ține apăsat pe o coardă: sunetul durează cât apeși, ca un arcuș tras. Alunecă în lung pentru glissando sau treci pe altă coardă fără să ridici degetul. Oprește „Intonație ajutată” ca să cauți singur locul exact al notei – abaterea apare în cenți.')),
        h('div.card', h('h3', 'De la tastatură'), h('p.small', 'Fiecare rând de taste e o coardă, de la coarda liberă la degetul 4:'),
          h('p.small', h('kbd', '1'), '–', h('kbd', '5'), ' coarda La · ', h('kbd', 'Q'), '–', h('kbd', 'T'), ' coarda Re · ', h('kbd', 'A'), '–', h('kbd', 'G'), ' coarda Sol · ', h('kbd', 'Z'), '–', h('kbd', 'B'), ' coarda Do')),
        h('div.card', h('h3', 'Arco și pizzicato'), h('p.small', '„Arco” înseamnă cu arcușul: sunet ținut, cu atac lin și vibrato. „Pizzicato” (pizz.) înseamnă coardă ciupită cu arătătorul mâinii drepte: sunet scurt, rotund.'))));
  }

  function tabClef(el) {
    el.append(h('div.col', { style: { gap: '6px' } }, h('h2', 'Citește în cheia de Do'), h('p.muted', 'Apare o notă pe portativul violei; tu îi spui numele. Începe cu reperele, apoi urcă nivelul. Zece minute pe zi fac minuni.')));
    clefGame(el);
    const all = score(NAT.map((n) => n + ':1').join(' '), { names: true, fingers: true, strings: true, u: 36, onClick(i, n) { all.hi(i); blip(n.midi, 'arco', 0.8); } });
    el.append(h('div.card', h('h3', 'Toate notele naturale din poziția I'), all.el,
      h('p.small.muted', 'Atinge o notă ca s-o auzi. Sub fiecare: degetul (↓2 = 2 jos), coarda și numele. Repere: Do central pe linia din mijloc; corzile libere Do, Sol, Re, La.')),
      h('div.card', h('h3', 'Cum să reții'), h('div.prose.small', { html: '<ul><li>Linii, de jos în sus: <strong>Fa – La – Do – Mi – Sol</strong>. Spații: <strong>Sol – Si – Re – Fa</strong>.</li><li>Cheia „îmbrățișează” linia lui Do central. De la Do numeri în sus sau în jos, din treaptă în treaptă.</li><li>Corzile libere Sol și Re stau în spații (1 și 3); La stă lipit deasupra portativului; Do grav atârnă sub prima linie suplimentară.</li></ul>' })));
  }

  function tabInton(el) {
    el.append(h('div.col', { style: { gap: '6px' } }, h('h2', 'Antrenament de intonație'), h('p.muted', 'Viola nu are taste: nota e curată doar dacă degetul cade exact la locul ei. Aici degetul tău e cursorul. Încearcă întâi cu benzile-ghid, apoi ascunde-le și lucrează doar cu urechea.')));
    intonGame(el);
    el.append(h('div.card', h('h3', 'Ce înseamnă cenții'), h('p.small', 'Un semiton are 100 de cenți. O abatere de până la 5 cenți trece drept curată; între 10 și 20 de cenți nota sună „acrișor”; peste 25 se aude limpede fals. Când două sunete apropiate sună împreună apar bătăi – cu cât sunt mai rare, cu atât ești mai aproape.')));
  }

  function tabPieces(el) {
    let cur = PIECES.find((p) => p.id === S.store.get('viola.piesa', 'steluta')) || PIECES[0];
    const host = h('div.col', { style: { gap: '16px' } });
    const pick = h('div.row', PIECES.map((p) => h('button.btn', { type: 'button', onclick: () => { cur = p; S.store.set('viola.piesa', p.id); draw(); } }, p.title.replace(/[„”]/g, ''))));
    let stopPrev = null;
    function draw() {
      if (stopPrev) stopPrev();
      [...pick.children].forEach((b, i) => b.setAttribute('aria-pressed', PIECES[i] === cur));
      host.replaceChildren(h('div.col', { style: { gap: '4px' } }, h('h2', cur.title), h('p.muted', cur.by + '. Tonalitatea: ' + cur.keyName + ', măsura de 4/4.'), h('p', cur.about)));
      seqDemo(host, { notes: cur.notes, key: cur.key, bpm: cur.bpm, playLabel: 'Redă piesa' });
      const btn = host.querySelector('.btn.primary');
      stopPrev = () => { if (btn && btn.textContent === 'Oprește') btn.click(); };
    }
    el.append(h('div.col', { style: { gap: '6px' } }, h('span.eyebrow', 'Melodii din domeniul public'), pick), host);
    draw();
  }

  function tabRef(el) {
    const CHART = [['A4', 'Bb4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'E5'], ['D4', 'Eb4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4'], ['G3', 'Ab3', 'A3', 'Bb3', 'B3', 'C4', 'C#4', 'D4'], ['C3', 'Db3', 'D3', 'Eb3', 'E3', 'F3', 'F#3', 'G3']];
    const mt = modeToggle();
    const table = h('table.viola-chart',
      h('tr', h('th', 'Coarda'), ['0 (liberă)', '1 jos', '1', '2 jos', '2', '3', '3 înalt', '4'].map((t) => h('th', t))),
      CHART.map((row, r) => h('tr', h('th', STR[3 - r].ro + ' (' + STR[3 - r].rom + ')'), row.map((nm, i) => { const n = note(nm); return h('td', h('button.btn' + (i === 0 ? '.open' : ''), { type: 'button', title: intl(n), onclick: () => blip(n.midi, mt.get(), 0.9) }, n.ro)); }))));
    el.append(h('div.card', h('h3', 'Poziția I: toate notele, coardă cu coardă'), mt.el, h('div.scroll-x', table),
      h('p.small.muted', 'Fiecare coloană e cu un semiton mai sus decât cea dinainte. Degetul 4 dă aceeași notă ca următoarea coardă liberă. Atinge o notă ca s-o auzi.')));
    const SC = [
      { id: 'do', label: 'Do major (2 octave)', key: 0, notes: 'C3 D3 E3 F3 G3 A3 B3 C4 D4 E4 F4 G4 A4 B4 C5:2', tip: 'Fără alterații. 2 înalt pe corzile Do și Sol, 2 jos pe Re și La.' },
      { id: 'sol', label: 'Sol major', key: 1, notes: 'G3 A3 B3 C4 D4 E4 F#4 G4:2', tip: 'Un diez: Fa♯. Tiparul 2 înalt pe corzile Sol și Re.' },
      { id: 're', label: 'Re major', key: 2, notes: 'D4 E4 F#4 G4 A4 B4 C#5 D5:2', tip: 'Doi diezi: Fa♯ și Do♯. Tiparul 2 înalt pe corzile Re și La.' },
      { id: 'fa', label: 'Fa major', key: -1, notes: 'F3 G3 A3 Bb3 C4 D4 E4 F4:2', tip: 'Un bemol: Si♭ (2 jos pe coarda Sol). Pornește cu degetul 3 pe coarda Do; Fa de sus e 2 jos pe coarda Re.' },
    ];
    let cur = SC[0];
    const host = h('div.col'), row = h('div.row', SC.map((s) => h('button.btn', { type: 'button', onclick: () => { const b = host.querySelector('.btn.primary'); if (b && b.textContent === 'Oprește') b.click(); cur = s; draw(); } }, s.label)));
    function draw() {
      [...row.children].forEach((b, i) => b.setAttribute('aria-pressed', SC[i] === cur));
      host.replaceChildren(h('p', cur.tip));
      seqDemo(host, { notes: cur.notes, key: cur.key, names: true, bpm: 84, u: 32, playLabel: 'Redă gama' });
    }
    el.append(h('div.col', h('h2', 'Game în poziția I'), row, host),
      h('div.grid',
        h('div.card', h('h3', 'Tiparele degetelor'), h('div.prose.small', { html: '<ul><li><strong>2 înalt:</strong> ton – ton – semiton (0-1-2·3). Ex.: Re – Mi – Fa♯ – Sol.</li><li><strong>2 jos:</strong> ton – semiton – ton (0-1·2-3). Ex.: Re – Mi – Fa – Sol.</li><li><strong>1 jos:</strong> semiton de la prăguș. Ex.: Mi♭ pe coarda Re.</li><li><strong>3 înalt:</strong> la un ton de 2 înalt. Ex.: Sol♯ pe coarda Re.</li></ul>' })),
        h('div.card', h('h3', 'Semne de arcuș'), h('div.prose.small', { html: '<ul><li><strong>⊓</strong> arcuș în jos (de la talon spre vârf).</li><li><strong>V</strong> arcuș în sus (de la vârf spre talon).</li><li><strong>Arc peste note:</strong> legato, pe un singur arcuș.</li><li><strong>’</strong> reluare: ridici arcușul și pornești iar în jos.</li><li><strong>pizz.</strong> ciupit cu degetul; <strong>arco</strong> înapoi cu arcușul.</li></ul>' })),
        h('div.card', h('h3', 'Verificări cu corzile libere'), h('div.prose.small', { html: '<ul><li>Degetul 4 = coarda liberă de deasupra (unison).</li><li>Degetul 3 = coarda liberă de dedesubt, cu o octavă mai sus.</li><li>Degetul 1 = coarda liberă de deasupra, cu o cvartă mai jos (Mi pe Re sună curat cu La liber).</li></ul>' }))));
  }

  S.register({
    id: 'viola',
    name: 'Violă',
    family: 'Coarde',
    tagline: 'Vocea caldă dintre vioară și violoncel – cu cheia de Do învățată temeinic.',
    intro: 'Patru corzi acordate Do – Sol – Re – La, un timbru întunecat și catifelat și o cheie doar a ei: cheia de Do. Înveți ținuta, arcușul, poziția I și cititul în cheia alto.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'cheie', label: 'Cheia de Do', render: tabClef },
      { id: 'intonatie', label: 'Intonație', render: tabInton },
      { id: 'piese', label: 'Piese', render: tabPieces },
      { id: 'referinte', label: 'Digitații și game', render: tabRef },
    ],
  });
})();
