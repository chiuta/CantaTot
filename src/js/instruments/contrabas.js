/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modul CONTRABAS.
   Convenție internă: notele scrise ca text ('F2', 'Bb2') sunt note SCRISE în cheia Fa;
   contrabasul sună cu o octavă mai jos, deci înălțimea reală = midi scris − 12. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'contrabas';

  /* ---------- date de bază ---------- */
  // corzile, de sus în jos pe desen (Sol = coarda I, cea mai subțire). midi = înălțimea reală.
  const STR = [
    { ro: 'Sol', en: 'G', midi: 43, roman: 'I' },
    { ro: 'Re', en: 'D', midi: 38, roman: 'II' },
    { ro: 'La', en: 'A', midi: 33, roman: 'III' },
    { ro: 'Mi', en: 'E', midi: 28, roman: 'IV' },
  ];
  const PC_RO = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const PC_EN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const L_RO = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  const pc = (m) => ((Math.round(m) % 12) + 12) % 12;
  const roPc = (m) => PC_RO[pc(m)];
  const both = (m) => PC_RO[pc(m)] + ' (' + PC_EN[pc(m)] + ')';
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function parse(n) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    if (!m) throw new Error('Notă invalidă: ' + n);
    return { L: m[1], acc: m[2], step: +m[3] * 7 + 'CDEFGAB'.indexOf(m[1]), midi: M.midi(n) - 12 };
  }
  const accSign = (a) => (a === '#' ? '♯' : a === 'b' ? '♭' : '');
  const ro = (n) => { const p = parse(n); return L_RO[p.L] + accSign(p.acc); };
  const snd = (n) => parse(n).midi;

  // pe ce coardă și la câte semitonuri de prăguș se cântă o notă (cea mai joasă poziție posibilă)
  function locate(midi) {
    for (let s = 0; s < 4; s++) if (midi >= STR[s].midi) return { s, n: midi - STR[s].midi };
    return { s: 3, n: 0 };
  }
  // Digitație Simandl pentru un șir de note. Poziția ½: semitonurile 1-2-3 = degetele 1-2-4.
  // Poziția I: semitonurile 2-3-4 = degetele 1-2-4. Semitonul 1 cere poziția ½, semitonul 4 cere poziția I.
  function fingerings(midis) {
    const loc = midis.map((m) => (m == null ? null : locate(m)));
    const det = (l) => (!l ? null : l.n === 1 ? 'h' : l.n === 4 ? '1' : null);
    let pos = null;
    return loc.map((l, i) => {
      if (!l) return null;
      if (l.n === 0) return { s: l.s, n: 0, f: '0', pos };
      if (l.n > 4) return { s: l.s, n: l.n, f: '', pos: null };
      const d = det(l);
      if (d) pos = d;
      else if (!pos) { pos = 'h'; for (let j = i + 1; j < loc.length; j++) { const dd = det(loc[j]); if (dd) { pos = dd; break; } } }
      const f = pos === 'h' ? [0, 1, 2, 4][l.n] : [0, 0, 1, 2, 4][l.n];
      return { s: l.s, n: l.n, f: String(f), pos };
    });
  }
  const posName = (p) => (p === 'h' ? '½' : 'I');
  function describe(f) {
    if (!f) return '';
    if (f.f === '0') return 'coarda ' + STR[f.s].ro + ' liberă';
    return 'coarda ' + STR[f.s].ro + ', degetul ' + f.f + (f.pos ? ' (poziția ' + posName(f.pos) + ')' : '');
  }

  /* ---------- sunet ---------- */
  // Parțiale bogate: fundamentala de 41–98 Hz nu se aude în difuzoare mici, dar armonicele 2–8 da.
  const ARCO = [1, 0.92, 0.78, 0.62, 0.5, 0.4, 0.32, 0.26, 0.2, 0.15, 0.11, 0.08];
  const PIZZ = [1, 0.85, 0.55, 0.38, 0.24, 0.15, 0.09, 0.05];
  function arco(f, o) {
    o = o || {};
    const when = o.when || 0;
    const t = A.tone(f, { partials: ARCO, when, dur: null, gain: o.gain || 0.3, attack: o.attack || 0.07, release: 0.16, cutoff: 2400, q: 0.5 });
    let timer = null;
    const dur = o.dur === undefined ? 0.9 : o.dur;
    if (dur != null) timer = setTimeout(() => t.stop(), Math.max(0, ((when || A.now()) + dur - A.now()) * 1000));
    return { stop() { clearTimeout(timer); t.stop(); }, setFreq: t.setFreq };
  }
  function pizz(f, o) {
    o = o || {};
    const when = o.when || 0, dur = Math.min(1.8, o.dur || 1.3), g = o.gain || 1;
    const p = A.pluck(f, { when, dur: 1.8, gain: 0.5 * g, bright: 0.4 });
    const t = A.tone(f, { partials: PIZZ, when, dur, gain: 0.34 * g, attack: 0.006, decay: 0.8, sustain: 0.04, release: 0.09, cutoff: 1400, q: 0.6 });
    A.noise({ when, dur: 0.035, gain: 0.05 * g, filter: 'lowpass', freq: 900 });
    p.stop((when || A.now()) + dur);
    return { stop() { p.stop(); t.stop(); }, setFreq: t.setFreq };
  }
  const voice = (mode, f, o) => (mode === 'arco' ? arco(f, o) : pizz(f, o));

  // Redă o secvență [{midi, d (bătăi), mode?, short?}] programând fiecare notă cu puțin înainte de timpul ei.
  function playSeq(items, o) {
    const spb = 60 / o.bpm, t0 = A.now() + 0.12, timers = [], voices = [];
    let t = 0, done = false;
    items.forEach((it, i) => {
      const when = t0 + t * spb, dur = it.d * spb, mode = it.mode || o.mode || 'pizz';
      timers.push(setTimeout(() => {
        if (done) return;
        if (it.midi != null) voices.push(voice(mode, mtof(it.midi), { when, dur: mode === 'arco' ? dur * (it.short ? 0.5 : 0.95) : dur * 1.05 }));
        if (voices.length > 6) voices.shift();
      }, Math.max(0, (when - A.now() - 0.08) * 1000)));
      timers.push(setTimeout(() => { if (!done && o.onNote) o.onNote(i); }, Math.max(0, (when - A.now()) * 1000)));
      t += it.d;
    });
    const finish = () => { if (done) return; done = true; timers.forEach(clearTimeout); if (o.onEnd) o.onEnd(); };
    timers.push(setTimeout(finish, (t0 + t * spb - A.now()) * 1000 + 60));
    const stop = () => { if (done) return; voices.forEach((v) => { try { v.stop(); } catch (e) {} }); finish(); };
    S.onLeave(stop);
    return { stop };
  }

  /* ---------- stil ---------- */
  if (!document.getElementById('contrabas-style')) {
    const st = document.createElement('style');
    st.id = 'contrabas-style';
    st.textContent = `
.contrabas-score{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:6px 8px;color:var(--ink);min-width:0}
.contrabas-score svg{display:block;width:100%;height:auto}
.contrabas-score .ln{stroke:currentColor;stroke-width:1;opacity:.5}
.contrabas-score .clef{stroke:currentColor;fill:none;stroke-width:3.2;stroke-linecap:round}
.contrabas-score .cdot{fill:currentColor}
.contrabas-score .ch{font:700 11px var(--font-body);fill:var(--spruce)}
.contrabas-n{cursor:pointer}
.contrabas-n .hd{fill:currentColor;stroke:currentColor;stroke-width:1.5}
.contrabas-n .hd.open{fill:var(--surface)}
.contrabas-n .stm{stroke:currentColor;stroke-width:1.4;fill:none}
.contrabas-n .lg{stroke:currentColor;stroke-width:1.1}
.contrabas-n .ac{font:400 15px var(--font-body);fill:currentColor;text-anchor:middle}
.contrabas-n .nm{font:600 9.5px var(--font-body);fill:var(--muted);text-anchor:middle}
.contrabas-n .fn{font:700 11px var(--font-body);fill:var(--brass);text-anchor:middle}
.contrabas-n .ps{font:600 8.5px var(--font-body);fill:var(--muted);text-anchor:middle}
.contrabas-n.on .hd,.contrabas-n.on .stm,.contrabas-n.on .lg{fill:var(--brass);stroke:var(--brass)}
.contrabas-n.on .hd.open{fill:var(--brass-soft)}
.contrabas-n.on .nm{fill:var(--ink)}
.contrabas-board svg{display:block}
.contrabas-board text{font-family:var(--font-body);user-select:none}
.contrabas-dot{cursor:pointer;outline:none}
.contrabas-dot circle{fill:#e0a443;stroke:#e0a443;stroke-width:2}
.contrabas-dot.open circle{fill:#14201e}
.contrabas-dot text{font-weight:700;font-size:13px;fill:#14201e;text-anchor:middle}
.contrabas-dot.open text{fill:#e0a443}
.contrabas-dot.ghost circle{fill:#1d2b28;stroke:#33443f}
.contrabas-dot.ghost text{fill:#9db0aa;font-size:10.5px;font-weight:600}
.contrabas-dot.hit circle,.contrabas-dot:focus-visible circle{fill:#fff3d6;stroke:#fff}
.contrabas-dot.hit text{fill:#14201e}
.contrabas-free{touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.contrabas-ruler text{font-size:11px;font-weight:700;fill:#9db0aa;text-anchor:middle}
.contrabas-read{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;min-height:2.4em}
.contrabas-read b{font:800 1.9rem var(--font-display);color:#e0a443;min-width:3.2ch}
.contrabas-meter{position:relative;height:22px;border-radius:11px;background:#1d2b28;border:1px solid var(--stage-line);overflow:hidden}
.contrabas-meter .zone{position:absolute;top:0;bottom:0;left:45%;width:10%;background:rgba(95,195,145,.28)}
.contrabas-meter .mid{position:absolute;top:0;bottom:0;left:50%;width:1px;background:#9db0aa}
.contrabas-meter .ndl{position:absolute;top:2px;bottom:2px;width:4px;margin-left:-2px;border-radius:2px;background:#e0a443;left:50%;transition:left .08s}
.contrabas-chart{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.contrabas-bar{border:1px solid var(--stage-line);border-radius:8px;padding:6px;display:flex;flex-direction:column;gap:5px;min-width:0}
.contrabas-bar .hd{display:flex;gap:6px;align-items:baseline;font-size:.8rem;color:#9db0aa}
.contrabas-bar .hd b{color:#e0a443;font-size:.95rem;white-space:nowrap}
.contrabas-cells{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}
.contrabas-cell{min-height:46px;border:0;border-radius:6px;background:#1d2b28;color:#e9efe9;font-weight:700;font-size:.84rem;padding:2px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;line-height:1.15}
.contrabas-cell i{font-style:normal;font-size:.68rem;font-weight:600;color:#9db0aa}
.contrabas-cell.on{background:#e0a443;color:#14201e}
.contrabas-cell.on i{color:#14201e}
.contrabas-answers{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.contrabas-answers .btn{padding:8px 2px;min-height:46px}
.contrabas-quiz{max-width:260px;width:100%;margin:0 auto}
.contrabas-bowtrack{position:relative;height:64px;border-radius:8px;background:#1d2b28;overflow:hidden}
.contrabas-bowtrack .str{position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#d9e2dd;opacity:.7}
.contrabas-bow{position:absolute;top:50%;left:0;width:62%;height:10px;margin-top:-12px;border-radius:5px;background:linear-gradient(#e0a443 0 45%,#f4eedd 45% 100%);transform:translateX(0)}
.contrabas-check{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}
.contrabas-check input{width:20px;height:20px;margin-top:2px;accent-color:var(--brass);flex:0 0 auto}
.contrabas-range{flex:1 1 140px;min-width:120px;min-height:40px}
.contrabas-wide{width:100%;min-height:44px}
.contrabas-table{border-collapse:collapse;font-size:.92rem;min-width:520px;width:100%}
.contrabas-table th,.contrabas-table td{border-bottom:1px solid var(--line);padding:7px 14px 7px 0;text-align:left;white-space:nowrap}
.contrabas-table th{font-size:.8rem;color:var(--muted)}
@media (max-width:760px){
  .contrabas-chart{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .contrabas-bar{padding:5px}
  .contrabas-cell{font-size:.78rem}
  .contrabas-read b{font-size:1.6rem}
}`;
    document.head.append(st);
  }

  /* ---------- mici ajutoare UI ---------- */
  function seg(options, cur, onChange, label) {
    const box = h('div.row', { role: 'group', 'aria-label': label || null, style: { gap: '6px' } });
    options.forEach(([val, text]) => box.append(h('button.btn', { type: 'button', 'aria-pressed': String(val === cur), 'data-v': val, onclick: () => { [...box.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(val)))); onChange(val); } }, text)));
    return box;
  }
  const modeSeg = (cur, fn) => seg([['pizz', 'Pizzicato'], ['arco', 'Arco']], cur, fn, 'Mod de cântat');
  function tempoCtl(bpm, min, max, onChange) {
    const lab = h('span.num.small', bpm + ' BPM');
    const r = h('input.contrabas-range', { type: 'range', min, max, value: bpm, 'aria-label': 'Tempo', oninput: () => { lab.textContent = r.value + ' BPM'; onChange(+r.value); } });
    return h('div.row', { style: { flex: '1 1 200px', flexWrap: 'nowrap' } }, r, lab);
  }

  /* ---------- portativ în cheia Fa (SVG) ---------- */
  const Y = (step) => 96 - (step - 18) * 5; // linia de jos = Sol (G2 scris), pas 18
  function staffSvg(bars, fin, base, o) {
    o = o || {};
    let x = 54, k = base || 0, out = '', prevPos = o.prevPos || null;
    bars.forEach((bar, bi) => {
      if (o.chords && o.chords[bi]) out += `<text class="ch" x="${x + 2}" y="11">${o.chords[bi]}</text>`;
      bar.forEach((it) => {
        const p = parse(it.n), w = it.d <= 0.5 ? 26 : it.d <= 1 ? 34 : it.d <= 2 ? 48 : 64, cx = x + 14, y = Y(p.step);
        let g = '';
        for (let st = 16; st >= p.step; st -= 2) g += `<line class="lg" x1="${cx - 9.5}" x2="${cx + 9.5}" y1="${Y(st)}" y2="${Y(st)}"/>`;
        for (let st = 28; st <= p.step; st += 2) g += `<line class="lg" x1="${cx - 9.5}" x2="${cx + 9.5}" y1="${Y(st)}" y2="${Y(st)}"/>`;
        if (p.acc) g += `<text class="ac" x="${cx - 13}" y="${y + 5}">${accSign(p.acc)}</text>`;
        g += `<ellipse class="hd${it.d >= 2 ? ' open' : ''}" cx="${cx}" cy="${y}" rx="5.8" ry="4.2" transform="rotate(-20 ${cx} ${y})"/>`;
        if (it.d < 4) {
          const up = p.step < 22, sx = up ? cx + 5.4 : cx - 5.4, ey = up ? y - 28 : y + 28;
          g += `<line class="stm" x1="${sx}" x2="${sx}" y1="${y}" y2="${ey}"/>`;
          if (it.d <= 0.5) g += `<path class="stm" d="M${sx},${ey} q9,${up ? 6 : -6} 5,${up ? 17 : -17}"/>`;
        }
        const f = fin && fin[k];
        if (f && o.fingers !== false) {
          g += `<text class="fn" x="${cx}" y="38">${f.f}</text>`;
          if (f.pos && f.f !== '0' && f.pos !== prevPos) { g += `<text class="ps" x="${cx}" y="24">poz. ${posName(f.pos)}</text>`; prevPos = f.pos; }
        }
        if (o.names !== false) g += `<text class="nm" x="${cx}" y="133">${ro(it.n)}</text>`;
        out += `<g class="contrabas-n" data-i="${k}"><rect x="${x}" y="14" width="${w}" height="124" fill="transparent"/>${g}</g>`;
        x += w; k++;
      });
      out += `<line class="ln" style="opacity:.8" x1="${x + 2}" x2="${x + 2}" y1="56" y2="96"/>`;
      x += 12;
    });
    const W = x - 4;
    let lines = '';
    for (let i = 0; i < 5; i++) lines += `<line class="ln" x1="4" x2="${W - 2}" y1="${56 + i * 10}" y2="${56 + i * 10}"/>`;
    const clef = '<circle class="cdot" cx="17" cy="66" r="3.8"/><path class="clef" d="M17,66 C17,54 34,52 34,67 C34,80 23,90 12,96"/><circle class="cdot" cx="41" cy="61" r="2"/><circle class="cdot" cx="41" cy="71" r="2"/>';
    return { html: `<svg viewBox="0 0 ${W} 140" role="img" aria-label="Portativ în cheia Fa">${lines}${clef}${out}</svg>`, w: W, prevPos };
  }

  // Partitură cu redare: bars = [[{n, d}]], opțiuni {bpm, mode, modes (afișează arco/pizz), chords, perLine, caption}
  function scoreWidget(el, cfg) {
    const flat = [].concat(...cfg.bars);
    const fin = fingerings(flat.map((it) => snd(it.n)));
    const per = cfg.perLine || (window.innerWidth >= 900 ? 4 : 2);
    let mode = cfg.mode || 'pizz', bpm = cfg.bpm || 80, player = null;
    const wrap = h('div.col', { style: { gap: '8px' } });
    let base = 0, prevPos = null;
    for (let i = 0; i < cfg.bars.length; i += per) {
      const chunk = cfg.bars.slice(i, i + per);
      const r = staffSvg(chunk, fin, base, { prevPos, chords: cfg.chords && cfg.chords.slice(i, i + per) });
      prevPos = r.prevPos; base += [].concat(...chunk).length;
      const box = h('div.contrabas-score', { html: r.html });
      box.firstChild._w = r.w;
      wrap.append(box);
    }
    const maxW = Math.max(...[...wrap.children].map((b) => b.firstChild._w));
    [...wrap.children].forEach((b) => { const g = b.firstChild; g.style.width = (g._w / maxW) * 100 + '%'; g.style.maxWidth = Math.round(g._w * 1.45) + 'px'; });
    const info = h('p.small.muted', { 'aria-live': 'polite' }, cfg.caption || 'Apasă pe o notă ca s-o auzi sau pornește redarea. Cifrele de deasupra sunt degetele (0 = coardă liberă).');
    const mark = (i) => {
      wrap.querySelectorAll('.contrabas-n.on').forEach((g) => g.classList.remove('on'));
      if (i == null) return;
      const g = wrap.querySelector('.contrabas-n[data-i="' + i + '"]');
      if (g) g.classList.add('on');
      info.textContent = ro(flat[i].n) + ' — ' + describe(fin[i]);
    };
    wrap.addEventListener('click', (e) => {
      const g = e.target.closest && e.target.closest('.contrabas-n');
      if (!g) return;
      const i = +g.dataset.i;
      if (player) player.stop();
      voice(mode, mtof(snd(flat[i].n)), { dur: mode === 'arco' ? 1 : 1.3 });
      mark(i);
    });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (player) { player.stop(); return; }
      btn.textContent = 'Oprește';
      player = playSeq(flat.map((it) => ({ midi: snd(it.n), d: it.d })), { bpm, mode, onNote: mark, onEnd: () => { player = null; btn.textContent = 'Ascultă'; mark(null); } });
    } }, 'Ascultă');
    const ctl = h('div.row', btn);
    if (cfg.modes !== false) ctl.append(modeSeg(mode, (v) => { mode = v; }));
    ctl.append(tempoCtl(bpm, cfg.minBpm || 40, cfg.maxBpm || 160, (v) => { bpm = v; }));
    el.append(h('div.col', ctl, wrap, info));
  }

  /* ---------- grif cu puncte (poziții, walking) ---------- */
  // dots: [{s, n, t (text), cls, label}], onPick(dot)
  function dotBoard(cfg) {
    const maxN = cfg.maxN || 5, W = 600, H = 200, NUT = 66;
    const K = (W - NUT - 40) / (1 - Math.pow(2, -maxN / 12));
    const xOf = (n) => (n === 0 ? 30 : NUT + K * (1 - Math.pow(2, -n / 12)));
    const yOf = (s) => 30 + s * 46;
    const host = h('div.contrabas-board');
    const scroller = h('div.scroll-x', host);
    function draw(dots) {
      let svg = `<rect x="${NUT}" y="8" width="${W - NUT - 6}" height="${H - 16}" rx="4" fill="#0b100f" stroke="#33443f"/><rect x="${NUT - 5}" y="8" width="6" height="${H - 16}" fill="#d9cdb4"/>`;
      for (let n = 1; n <= maxN; n++) svg += `<line x1="${xOf(n)}" x2="${xOf(n)}" y1="12" y2="${H - 12}" stroke="#33443f" stroke-dasharray="3 4"/>`;
      STR.forEach((st, s) => { svg += `<line x1="6" x2="${W - 6}" y1="${yOf(s)}" y2="${yOf(s)}" stroke="${s < 2 ? '#d9e2dd' : '#c9a25a'}" stroke-width="${2 + s * 0.9}"/>`; });
      dots.forEach((d, i) => {
        const x = xOf(d.n), y = yOf(d.s);
        svg += `<g class="contrabas-dot${d.n === 0 ? ' open' : ''}${d.cls ? ' ' + d.cls : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${d.label || ''}"><rect x="${x - 22}" y="${y - 22}" width="44" height="44" fill="transparent"/><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 4.5}">${d.t}</text></g>`;
      });
      host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="min-width:${W}px">${svg}</svg>`;
      host._dots = dots;
    }
    const pick = (g) => {
      const d = host._dots[+g.dataset.i];
      g.classList.add('hit'); setTimeout(() => g.classList.remove('hit'), 260);
      if (cfg.onPick) cfg.onPick(d);
    };
    host.addEventListener('click', (e) => { const g = e.target.closest && e.target.closest('.contrabas-dot'); if (g) pick(g); });
    host.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('contrabas-dot')) { e.preventDefault(); pick(e.target); } });
    draw(cfg.dots || []);
    return { el: scroller, draw, light(s, n) {
      host.querySelectorAll('.contrabas-dot.hit').forEach((g) => g.classList.remove('hit'));
      const i = host._dots.findIndex((d) => d.s === s && d.n === n);
      const g = i >= 0 && host.querySelector('.contrabas-dot[data-i="' + i + '"]');
      if (g) { g.classList.add('hit'); if (g.scrollIntoView && scroller.scrollWidth > scroller.clientWidth) scroller.scrollLeft = Math.max(0, xOf(n) - scroller.clientWidth / 2); }
    } };
  }
  function posDots(pos, labels) {
    const base = pos === 'h' ? 1 : 2, dots = [];
    STR.forEach((st, s) => {
      dots.push({ s, n: 0, t: labels === 'note' ? st.ro : '0', label: 'Coarda ' + st.ro + ' liberă' });
      [1, 2, 4].forEach((f, k) => { const n = base + k; dots.push({ s, n, f, t: labels === 'note' ? roPc(st.midi + n) : String(f), label: roPc(st.midi + n) + ', coarda ' + st.ro + ', degetul ' + f }); });
    });
    return dots;
  }
  // Demo de poziție: grif cu degetele 1-2-4 în poziția ½ sau I
  function posBoard(el, cfg) {
    let pos = cfg.pos || 'h', labels = cfg.labels || 'finger', mode = 'pizz';
    const out = h('p', { 'aria-live': 'polite' }, 'Apasă pe un punct ca să auzi nota.');
    const board = dotBoard({ dots: posDots(pos, labels), onPick: (d) => {
      const m = STR[d.s].midi + d.n;
      voice(mode, mtof(m), { dur: 1.1 });
      out.textContent = both(m) + ' — coarda ' + STR[d.s].ro + (d.n === 0 ? ' liberă' : ', degetul ' + d.f + ', poziția ' + posName(pos));
    } });
    const redraw = () => board.draw(posDots(pos, labels));
    const ctl = h('div.row');
    if (cfg.toggle) ctl.append(seg([['h', 'Poziția ½'], ['1', 'Poziția I']], pos, (v) => { pos = v; redraw(); }, 'Poziția'));
    ctl.append(seg([['finger', 'Degete'], ['note', 'Note']], labels, (v) => { labels = v; redraw(); }, 'Etichete'), modeSeg(mode, (v) => { mode = v; }));
    el.append(h('div.stage', ctl, board.el, out, h('p.muted.small', 'Linia deschisă din stânga este prăgușul; punctele goale sunt corzile libere. Liniile punctate marchează semitonurile — pe contrabasul adevărat ele nu există, le găsești cu urechea.')));
  }

  /* ---------- lecții: date ---------- */
  const q = (arr, d) => arr.map((n) => ({ n, d: d || 1 }));
  const SCALES = {
    fa: { name: 'Fa major', pos: '½', up: ['F2', 'G2', 'A2', 'Bb2', 'C3', 'D3', 'E3', 'F3'] },
    sib: { name: 'Si♭ major', pos: '½', up: ['Bb2', 'C3', 'D3', 'Eb3', 'F3', 'G3', 'A3', 'Bb3'] },
    sol: { name: 'Sol major', pos: 'I', up: ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F#3', 'G3'] },
  };
  const scaleBars = (k) => { const u = SCALES[k].up, d = u.slice().reverse(); return [q(u.slice(0, 4)), q(u.slice(4)), q(d.slice(0, 4)), q(d.slice(4))]; };

  function jacques(minor) {
    const n = { 1: 'D3', 2: 'E3', 3: minor ? 'F3' : 'F#3', 4: 'G3', 5: 'A3', 6: minor ? 'Bb3' : 'B3', 0: 'A2' };
    const b = (...xs) => xs.map(([deg, d]) => ({ n: n[deg], d }));
    const p1 = b([1, 1], [2, 1], [3, 1], [1, 1]), p2 = b([3, 1], [4, 1], [5, 2]);
    const p3 = b([5, 0.5], [6, 0.5], [5, 0.5], [4, 0.5], [3, 1], [1, 1]), p4 = b([1, 1], [0, 1], [1, 2]);
    return [p1, p1, p2, p2, p3, p3, p4, p4];
  }

  // Linii de walking originale (note scrise). Fiecare măsură are 4 pătrimi.
  const BASIC = ['F7', 'B♭7', 'F7', 'F7', 'B♭7', 'B♭7', 'F7', 'F7', 'C7', 'B♭7', 'F7', 'C7'];
  const LINES = [
    { id: 'arpegii', title: '1 · Note din acord', chords: BASIC,
      desc: 'Fundamentala pe timpul 1, apoi terța și cvinta acordului. Totul în poziția de jumătate și pe corzi libere.',
      bars: ['F2 A2 C3 A2', 'Bb2 D3 F3 D3', 'F2 A2 C3 D3', 'Eb3 D3 C3 A2', 'Bb2 D3 F3 D3', 'Bb2 C3 D3 E3', 'F3 Eb3 D3 C3', 'F2 A2 Bb2 B2', 'C3 E3 G3 C3', 'Bb2 D3 F3 G3', 'F3 D3 C3 A2', 'C3 Bb2 A2 G2'] },
    { id: 'trepte', title: '2 · Mers treptat', chords: BASIC,
      desc: 'Linia urcă și coboară din treaptă în treaptă, iar pe timpul 4 apare câte o notă de pasaj cromatică spre acordul următor.',
      bars: ['F2 G2 A2 C3', 'Bb2 C3 D3 E3', 'F3 D3 C3 A2', 'F2 A2 C3 B2', 'Bb2 C3 D3 F3', 'Bb3 Ab3 G3 Gb3', 'F3 Eb3 D3 C3', 'F2 G2 A2 B2', 'C3 E3 D3 C3', 'Bb2 D3 Eb3 E3', 'F3 C3 A2 B2', 'C3 Bb2 G2 E2'] },
    { id: 'jazz', title: '3 · Blues de jazz', chords: ['F7', 'B♭7', 'F7', 'Cm7  F7', 'B♭7', 'B°', 'F7/C', 'D7', 'Gm7', 'C7', 'F7  D7', 'Gm7  C7'],
      desc: 'Armonia de jazz adaugă acorduri de trecere (B°, D7, Gm7) și un turnaround în ultimele două măsuri. Apar și note din poziția I.',
      bars: ['F2 A2 C3 A2', 'Bb2 C3 D3 E3', 'F3 Eb3 D3 Db3', 'C3 Eb3 F3 A2', 'Bb2 D3 C3 Bb2', 'B2 D3 F3 D3', 'C3 F3 E3 Eb3', 'D3 F#3 A3 Ab3', 'G3 F3 D3 Bb2', 'C3 E3 G3 Gb3', 'F3 A3 D3 F#3', 'G3 Bb2 C3 E2'] },
  ];
  LINES.forEach((L) => { L.notes = L.bars.map((b) => b.split(' ')); L.flat = [].concat(...L.notes); L.fin = fingerings(L.flat.map(snd)); });

  /* ---------- lecții: demo-uri ---------- */
  function rolesDemo(el) {
    const W = (n, d, x) => Object.assign({ midi: snd(n), d }, x || {});
    const roles = [
      ['Orchestră: note lungi cu arcușul', 60, 'arco', [W('D3', 4), W('A2', 4), W('Bb2', 2), W('A2', 2), W('D3', 4)]],
      ['Jazz: walking pizzicato', 112, 'pizz', LINES[0].flat.slice(0, 16).map((n) => W(n, 1)).concat([W('Bb2', 2)])],
      ['Taraf: fundamentală și cvintă, scurt', 126, 'arco', ['D3', 'A2', 'D3', 'A2', 'D3', 'A2', 'D3', 'A2', 'A2', 'E2', 'A2', 'E2', 'D3', 'A2'].map((n) => W(n, 1, { short: true })).concat([W('D3', 2)])],
    ];
    let player = null, cur = null;
    const row = h('div.row');
    roles.forEach(([label, bpm, mode, items]) => {
      const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
        const same = cur === b;
        if (player) player.stop();
        if (same) return;
        cur = b; b.setAttribute('aria-pressed', 'true');
        player = playSeq(items, { bpm, mode, onEnd: () => { b.setAttribute('aria-pressed', 'false'); player = null; cur = null; } });
      } }, label);
      row.append(b);
    });
    const open = h('div.row');
    STR.slice().reverse().forEach((st) => open.append(h('button.btn', { type: 'button', onclick: () => pizz(mtof(st.midi), { dur: 1.6 }) }, 'Coarda ' + st.ro + ' (' + st.en + ')')));
    el.append(h('div.stage', h('h4', 'Ascultă cele trei roluri'), row, h('h4', 'Cele patru corzi, de la cea mai groasă'), open,
      h('p.muted.small', 'Sunetele au armonice adăugate ca să se audă și într-un difuzor mic; într-o cască bună sau o boxă vei simți și fundamentala gravă.')));
  }

  function checklist(el, title, items) {
    const count = h('span.chip.num', '0 din ' + items.length);
    const box = h('div.card', h('div.row', { style: { justifyContent: 'space-between' } }, h('h4', title), count));
    items.forEach((t) => {
      const c = h('input', { type: 'checkbox', onchange: () => { count.textContent = box.querySelectorAll('input:checked').length + ' din ' + items.length; } });
      box.append(h('label.contrabas-check', c, h('span', t)));
    });
    el.append(box);
  }

  // Potrivire de intonație în cenți (folosit la acordare și în tabul „Intonație”)
  function intonation(el, cfg) {
    let target, secret, ref = null, own = null, checked = false, rounds = 0, points = 0, sumErr = 0;
    const title = h('h3'), sub = h('p.muted.small', cfg.hint);
    const slider = h('input.contrabas-wide', { type: 'range', min: -60, max: 60, step: 1, value: 0, 'aria-label': cfg.sliderLabel, oninput: () => { if (own) own.setFreq(ownF(), 0.02); } });
    const ownF = () => mtof(target.midi) * Math.pow(2, (+slider.value - secret) / 1200);
    const ndl = h('div.ndl'), meter = h('div.contrabas-meter', h('div.zone'), h('div.mid'), ndl);
    const result = h('p', { 'aria-live': 'polite' }, 'Pornește ambele sunete și mișcă cursorul până dispar „bătăile” dintre ele.');
    const score = h('p.small.muted.num');
    const bRef = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => toggle('ref') }, 'Referința');
    const bOwn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => toggle('own') }, cfg.ownLabel);
    const bCheck = h('button.btn.primary', { type: 'button', onclick: check }, 'Verifică');
    const bNext = h('button.btn', { type: 'button', onclick: next }, 'Altă notă');
    function stopAll() {
      if (ref) { ref.stop(); ref = null; } if (own) { own.stop(); own = null; }
      bRef.setAttribute('aria-pressed', 'false'); bOwn.setAttribute('aria-pressed', 'false');
    }
    function toggle(which) {
      if (which === 'ref') {
        if (ref) { ref.stop(); ref = null; } else ref = A.tone(mtof(target.midi), { partials: [1, 0.7, 0.45, 0.3, 0.2, 0.12, 0.08], dur: null, gain: 0.2, attack: 0.05, release: 0.15 });
        bRef.setAttribute('aria-pressed', String(!!ref));
      } else {
        if (own) { own.stop(); own = null; } else own = arco(ownF(), { dur: null, gain: 0.26 });
        bOwn.setAttribute('aria-pressed', String(!!own));
      }
      S.onLeave(stopAll);
    }
    function next() {
      stopAll(); checked = false;
      let t; do { t = cfg.pool[Math.floor(Math.random() * cfg.pool.length)]; } while (cfg.pool.length > 1 && target && t.midi === target.midi);
      target = t;
      secret = Math.round(Math.random() * 40 - 20);
      const err = (Math.random() < 0.5 ? -1 : 1) * Math.round(15 + Math.random() * 25);
      slider.value = secret + err; slider.disabled = false; bCheck.disabled = false;
      ndl.style.left = '50%'; ndl.style.opacity = '0';
      title.textContent = cfg.title(target);
      result.textContent = 'Pornește ambele sunete și mișcă cursorul până dispar „bătăile” dintre ele.'; result.className = '';
    }
    function check() {
      if (checked) return; checked = true;
      const err = +slider.value - secret, a = Math.abs(err);
      const pts = a <= 3 ? 3 : a <= 8 ? 2 : a <= 15 ? 1 : 0;
      rounds++; points += pts; sumErr += a;
      ndl.style.opacity = '1'; ndl.style.left = Math.max(2, Math.min(98, 50 + err)) + '%';
      const where = err === 0 ? 'exact pe notă' : a + ' cenți ' + (err > 0 ? 'prea sus' : 'prea jos');
      result.textContent = (pts === 3 ? 'Excelent: ' : pts === 2 ? 'Foarte bine: ' : pts === 1 ? 'Aproape: ' : 'Mai încearcă: ') + where + '.';
      result.className = pts >= 2 ? 'good' : pts === 1 ? '' : 'bad';
      slider.disabled = true; bCheck.disabled = true;
      const best = S.store.get(ID + '.' + cfg.key, null), avg = sumErr / rounds;
      if (rounds >= 5 && (best == null || avg < best)) S.store.set(ID + '.' + cfg.key, Math.round(avg * 10) / 10);
      showScore();
    }
    function showScore() {
      const best = S.store.get(ID + '.' + cfg.key, null);
      score.textContent = 'Runde: ' + rounds + ' · puncte: ' + points + ' din ' + rounds * 3 + (rounds ? ' · abatere medie: ' + (sumErr / rounds).toFixed(1) + ' cenți' : '') + (best != null ? ' · cel mai bun rezultat (minimum 5 runde): ' + best + ' cenți' : '');
    }
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, cfg.eyebrow), title, sub,
      h('div.row', bRef, bOwn), h('label.field', cfg.sliderLabel, slider),
      h('div.col', { style: { gap: '4px' } }, meter, h('div.row.small.muted', { style: { justifyContent: 'space-between' } }, h('span', '−50 cenți (jos)'), h('span', 'corect'), h('span', '+50 cenți (sus)'))),
      result, h('div.row', bCheck, bNext), score));
    next(); showScore();
  }

  function pizzDemo(el) {
    scoreWidget(el, { bars: [q(['G3', 'G3', 'D3', 'D3']), q(['A2', 'A2', 'E2', 'E2']), q(['A2', 'A2', 'D3', 'D3']), [{ n: 'G3', d: 1 }, { n: 'D3', d: 1 }, { n: 'G3', d: 2 }]], bpm: 72, mode: 'pizz', modes: false,
      caption: 'Numai corzi libere: Sol, Re, La, Mi. Numără „1-2-3-4” și ciupește exact pe bătaie, alternând arătătorul cu mijlociul.' });
  }

  function longTones(el) {
    let s = 1, cur = null, bpm = 60;
    const bow = h('div.contrabas-bow'), track = h('div.contrabas-bowtrack', h('div.str'), bow);
    const dir = h('b', { style: { fontSize: '1.25rem', color: '#e0a443' } }, '∏ tras'), cnt = h('span.num', { style: { fontSize: '1.25rem', fontWeight: 700 } }, '–');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { const on = m.toggle(); btn.textContent = on ? 'Oprește' : 'Pornește'; } }, 'Pornește');
    const m = S.metronome({ bpm, steps: 8, click: true,
      onSchedule(step, t) { if (step % 4 === 0) { if (cur) cur.stop(); cur = arco(mtof(STR[s].midi), { when: t, dur: (4 * 60 / m.bpm) * 0.96, attack: 0.12 }); } },
      onStep(step) {
        cnt.textContent = String((step % 4) + 1);
        if (step % 4 === 0) {
          const down = step === 0;
          dir.textContent = down ? '∏ tras (în jos)' : 'V împins (în sus)';
          bow.style.transition = 'transform ' + (4 * 60 / m.bpm) + 's linear';
          bow.style.transform = 'translateX(' + (down ? '61%' : '0') + ')';
        }
      },
      onStop() { if (cur) { cur.stop(); cur = null; } bow.style.transition = 'transform .2s'; bow.style.transform = 'translateX(0)'; cnt.textContent = '–'; btn.textContent = 'Pornește'; },
    });
    el.append(h('div.stage', h('div.row', btn, seg(STR.slice().reverse().map((st) => [String(STR.indexOf(st)), st.ro]), '1', (v) => { s = +v; }, 'Coarda'), tempoCtl(bpm, 44, 80, (v) => { m.bpm = v; })),
      h('div.row', { style: { justifyContent: 'space-between' } }, dir, h('span', 'Bătaia: ', cnt)), track,
      h('p.muted.small', 'Patru bătăi pe un arcuș tras, patru pe unul împins. Bara se mișcă odată cu arcușul: împarte-l egal, ca să nu rămâi fără păr la bătaia a patra.')));
  }

  function clefDemo(el) {
    scoreWidget(el, { bars: [q(['E2', 'A2', 'D3', 'G3'], 2)], perLine: 4, bpm: 60, modes: false, mode: 'pizz', minBpm: 40, maxBpm: 100,
      caption: 'Cele patru corzi libere, așa cum se scriu: Mi sub portativ, La în primul spațiu, Re pe linia a treia, Sol în spațiul al patrulea.' });
    scoreWidget(el, { bars: [q(['G2', 'B2', 'D3', 'F3']), [{ n: 'A3', d: 4 }], q(['A2', 'C3', 'E3', 'G3'])], perLine: 4, bpm: 66, modes: false,
      caption: 'Liniile (Sol, Si, Re, Fa, La), apoi spațiile (La, Do, Mi, Sol). Apasă pe note ca să le auzi.' });
  }

  function walkLesson(i) {
    return (el) => {
      const L = LINES[i];
      scoreWidget(el, { bars: L.notes.map((b) => q(b)), chords: L.chords, bpm: 96, mode: 'pizz', modes: false, minBpm: 60, maxBpm: 160,
        caption: L.desc + ' În tabul „Walking” o poți cânta cu ride și tempo reglabil.' });
    };
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrument', title: 'Contrabasul și rolul lui', level: 1, minutes: 6,
      html: `<p>Contrabasul este cel mai mare și mai grav instrument cu coarde și arcuș. Are patru corzi groase, o cutie de rezonanță înaltă cât un om și o <strong>tastieră (grif) fără taste</strong>: locul fiecărei note îl găsești cu urechea și cu memoria mâinii.</p>
<ul><li><strong>Părțile principale:</strong> melcul și cheile de acordare, prăgușul, gâtul, tastiera, cutia cu cele două „ef”-uri, călușul, cordarul și țepușa pe care se sprijină pe podea.</li>
<li><strong>Mărimea:</strong> cei mai mulți adulți cântă pe un contrabas de 3/4, cu lungimea corzii vibrante de aproximativ 105 cm. Copiii încep pe 1/4 sau 1/2.</li>
<li><strong>Acordajul:</strong> Mi – La – Re – Sol (E A D G), din cvartă în cvartă – nu în cvinte, ca vioara sau violoncelul.</li></ul>
<p>Rolul lui este același peste tot: <strong>temelia</strong>. Dă nota cea mai de jos a armoniei și, împreună cu toba sau cu țambalul, ține pulsul.</p>
<ul><li><strong>În orchestră</strong> cântă mai ales cu arcușul (<em>arco</em>) și dublează adesea violoncelele cu o octavă mai jos.</li>
<li><strong>În jazz</strong> cântă aproape numai ciupit (<em>pizzicato</em>): o notă pe fiecare bătaie, linia numită <em>walking bass</em>.</li>
<li><strong>În taraf</strong> marchează timpii cu fundamentala și cvinta acordului, de obicei cu lovituri scurte de arcuș, și susține ritmul de horă, sârbă sau brâu.</li></ul>
<p class="note">Contrabasul este instrument transpozitoriu la octavă: <strong>sună cu o octavă mai jos decât e scris</strong>. Așa notele lui încap pe portativul în cheia Fa fără multe linii suplimentare.</p>`,
      demo: rolesDemo },
    { id: 'postura', title: 'Poziția: în picioare sau pe scaun', level: 1, minutes: 7,
      html: `<p>Un contrabas ținut bine stă aproape singur în echilibru. Dacă trebuie să-l strângi cu mâna stângă ca să nu cadă, poziția e greșită – iar mâna stângă trebuie să rămână liberă pentru note.</p>
<h4>În picioare</h4>
<ul><li>Reglează țepușa astfel încât <strong>prăgușul să ajungă cam la înălțimea sprâncenelor</strong>.</li>
<li>Stai cu tălpile depărtate la lățimea umerilor, greutatea egală pe ambele picioare, genunchii relaxați.</li>
<li>Instrumentul stă puțin în fața piciorului stâng, ușor înclinat spre tine și rotit spre dreapta; marginea din spate a cutiei se sprijină pe partea stângă a abdomenului, lângă șold.</li></ul>
<h4>Pe scaun</h4>
<ul><li>Folosește un scaun înalt de contrabas (de regulă 60–75 cm). Piciorul stâng stă pe bara scaunului, dreptul pe podea.</li>
<li>Instrumentul se sprijină pe interiorul coapsei stângi; spatele rămâne drept, nu aplecat peste cutie.</li></ul>
<h4>Mâna stângă</h4>
<ul><li>Degetele rotunjite, ca și cum ai ține o cană mare; apasă cu vârfurile.</li>
<li>Degetul mare stă relaxat în spatele gâtului, cam în dreptul degetului 2.</li>
<li>Cotul e ridicat, în prelungirea mâinii – nu lipit de corp. Greutatea brațului apasă coarda, nu strânsoarea dintre degete și degetul mare.</li></ul>
<p class="note">Ambele poziții sunt corecte. În orchestră se stă des pe scaun, la jazz și în taraf mai mult în picioare. Alege una pentru început și păstreaz-o câteva săptămâni.</p>`,
      demo: (el) => checklist(el, 'Verifică-te în oglindă', ['Prăgușul este cam la înălțimea sprâncenelor.', 'Pot lua mâna stângă de pe gât și contrabasul nu cade.', 'Umerii sunt la aceeași înălțime și relaxați.', 'Cotul stâng este ridicat, încheietura dreaptă (nu frântă).', 'Ajung cu mâna dreaptă comod la capătul de jos al tastierei.']) },
    { id: 'acordare', title: 'Acordarea și corzile libere', level: 1, minutes: 9,
      html: `<p>De la cea mai groasă la cea mai subțire, corzile sunt:</p>
<table><tr><th>Coarda</th><th>Nota</th><th>Sunet real</th><th>Se scrie</th></tr>
<tr><td>IV</td><td>Mi (E)</td><td>E1 ≈ 41 Hz</td><td>prima linie suplimentară de sub portativ</td></tr>
<tr><td>III</td><td>La (A)</td><td>A1 = 55 Hz</td><td>primul spațiu</td></tr>
<tr><td>II</td><td>Re (D)</td><td>D2 ≈ 73 Hz</td><td>linia a treia</td></tr>
<tr><td>I</td><td>Sol (G)</td><td>G2 = 98 Hz</td><td>spațiul al patrulea</td></tr></table>
<p>Între două corzi vecine este o <strong>cvartă perfectă</strong> (5 semitonuri). Cheile contrabasului au mecanism cu șurub: se rotesc ușor și fin, puțin câte puțin.</p>
<h4>Cum acordezi</h4>
<ol><li>Ia nota La de la un acordor sau de la pian și acordează coarda La.</li>
<li>Sunetele foarte grave se compară greu, așa că basiștii acordează cu <strong>flajeolete</strong> (armonice). Atinge ușor coarda Re la un sfert din lungime (acolo unde ar fi nota Sol) și coarda Sol la o treime (acolo unde ar fi nota Re): cele două flajeolete trebuie să dea exact același Re înalt.</li>
<li>Repetă între La și Re, apoi între Mi și La.</li></ol>
<p class="note">Când două sunete sunt aproape, dar nu identice, auzi un „wa-wa-wa” – <strong>bătăi</strong>. Cu cât te apropii, cu atât bătăile se răresc; când dispar, corzile sunt acordate. Încearcă mai jos.</p>`,
      demo: (el) => intonation(el, { key: 'acordare', eyebrow: 'Acordează coarda', pool: STR.map((s) => ({ midi: s.midi, name: s.ro + ' (' + s.en + ')' })),
        title: (t) => 'Coarda ' + t.name, hint: 'Coarda ta este dezacordată. „Rotește cheia” cu cursorul până sună la fel cu referința.', ownLabel: 'Coarda ta', sliderLabel: 'Cheia de acordare' }) },
    { id: 'pizzicato', title: 'Pizzicato', level: 1, minutes: 8,
      html: `<p><em>Pizzicato</em> (prescurtat <em>pizz.</em>) înseamnă că ciupești coarda cu degetul în loc s-o freci cu arcușul. La contrabas se ciupește altfel decât la chitară.</p>
<h4>Pizzicato de jazz</h4>
<ul><li>Sprijină <strong>degetul mare</strong> al mâinii drepte pe marginea tastierei, aproape de capătul ei de jos.</li>
<li>Așază pe coardă <strong>partea laterală a arătătorului</strong>, nu doar vârful: cu cât mai multă carne atinge coarda, cu atât sunetul e mai plin.</li>
<li><strong>Trage coarda în lateral</strong>, de-a lungul tastierei, cu greutatea brațului; degetul se oprește pe coarda vecină, mai groasă. Nu smulge coarda în sus – ar plesni de tastieră.</li>
<li>La tempo mai rapid alternezi arătătorul cu mijlociul.</li></ul>
<h4>Pizzicato în orchestră</h4>
<p>Mișcarea e aceeași, dar arcușul rămâne în mână, ținut cu celelalte degete, ca să poți reveni repede la <em>arco</em>. Sunetul este de obicei mai scurt și mai rotund.</p>
<p class="note">Nota durează cât timp degetul mâinii stângi ține coarda apăsată. Pentru note lungi și legate, ține apăsat până la nota următoare; pentru note scurte, ridică ușor degetul.</p>`,
      demo: pizzDemo },
    { id: 'arcus', title: 'Arcușul: francez sau german', level: 1, minutes: 8,
      html: `<p>Contrabasul este singurul instrument cu coarde pentru care există două feluri de arcuș, ținute complet diferit. Niciunul nu e „mai bun”; contează școala profesorului tău.</p>
<table><tr><th></th><th>Arcuș francez</th><th>Arcuș german</th></tr>
<tr><td>Talonul</td><td>îngust, ca la violoncel</td><td>înalt și lat</td></tr>
<tr><td>Priza</td><td>de deasupra, cu palma în jos</td><td>din lateral, cu palma spre interior, „ca o strângere de mână”</td></tr>
<tr><td>Degetele</td><td>degetul mare îndoit, sprijinit lângă talon; celelalte degete atârnă peste baghetă</td><td>degetul mare deasupra baghetei, arătătorul și mijlociul pe lateral, degetul mic sub talon</td></tr></table>
<p>Arcușul german este răspândit mai ales în Germania, Austria și Europa Centrală și de Est; cel francez în Franța, Marea Britanie și America. Întreabă-ți profesorul ce arcuș se folosește la școala ta.</p>
<h4>Valabil pentru amândouă</h4>
<ul><li>Strânge șurubul până când între păr și baghetă încape cam un creion; slăbește-l după ce termini de cântat.</li>
<li>Dă părul cu <strong>sacâz</strong> de contrabas (mai moale și mai lipicios decât cel de vioară), cu mișcări rare.</li>
<li>Arcușul merge <strong>perpendicular pe coardă</strong>, între capătul tastierei și căluș.</li>
<li><strong>∏</strong> = arcuș tras (în jos, de la talon spre vârf); <strong>V</strong> = arcuș împins (în sus, de la vârf spre talon).</li></ul>` },
    { id: 'note-lungi', title: 'Note lungi cu arcușul', level: 1, minutes: 10,
      html: `<p>Nota lungă pe coardă liberă este exercițiul cu care încep ziua și studenții, și basiștii de orchestră. Scopul: un sunet egal de la talon până la vârf, fără scârțâit și fără „găuri”.</p>
<ul><li><strong>Greutate, nu apăsare.</strong> Lasă greutatea brațului să cadă în coardă prin arcuș; umărul rămâne jos.</li>
<li><strong>Viteză constantă.</strong> Împarte arcușul în patru părți egale, câte una pe bătaie.</li>
<li><strong>Punctul de contact.</strong> Corzile groase (Mi, La) cer arcuș mai lent și mai greu; pe Sol arcușul poate merge mai repede și mai ușor.</li>
<li><strong>Schimbul de arcuș</strong> se face din încheietură și degete, fără accent.</li></ul>
<p>Cântă zilnic câte patru arcușuri pe fiecare coardă, la 60 de bătăi pe minut. Când iese curat, coboară la 50: cu cât nota e mai lungă, cu atât e mai greu.</p>`,
      demo: longTones },
    { id: 'simandl', title: 'Sistemul 1-2-4', level: 2, minutes: 8,
      html: `<p>Pe contrabas distanțele sunt mari: lângă prăguș, un semiton înseamnă aproape 6 cm. De aceea în pozițiile de jos nu se folosește câte un deget pe semiton, ca la chitara bas, ci digitația descrisă în metoda lui Franz Simandl:</p>
<ul><li><strong>Degetul 1</strong> (arătătorul) – prima notă.</li>
<li><strong>Degetul 2</strong> (mijlociul) – un <strong>semiton</strong> mai sus.</li>
<li><strong>Degetul 4</strong> (degetul mic) – încă un <strong>semiton</strong> mai sus.</li>
<li><strong>Degetul 3</strong> (inelarul) nu cântă singur: stă lipit de 4 și apasă împreună cu el.</li></ul>
<p>Mâna acoperă deci <strong>un ton întreg</strong> între 1 și 4. Pentru orice notă aflată mai departe, muți toată mâna (schimb de poziție) sau treci pe altă coardă.</p>
<p class="note">Când apeși cu 4, toate degetele stau pe coardă (1, 2, 3 și 4). Când apeși cu 2, și 1 rămâne jos. Mâna își păstrează astfel forma, iar intonația rămâne stabilă.</p>
<p>Schimbă mai jos între poziția de jumătate și poziția I și observă că forma mâinii rămâne aceeași; se mută doar cu un semiton.</p>`,
      demo: (el) => posBoard(el, { pos: 'h', toggle: true, labels: 'finger' }) },
    { id: 'pozitia-jumatate', title: 'Poziția de jumătate', level: 2, minutes: 10,
      html: `<p>În <strong>poziția de jumătate</strong> (notată ½) degetul 1 stă la un semiton de prăguș. Este poziția cea mai joasă și, împreună cu corzile libere, îți dă deja aproape toate notele de care ai nevoie în Fa major și Si♭ major.</p>
<table><tr><th>Coarda</th><th>0</th><th>1</th><th>2</th><th>4</th></tr>
<tr><td>Sol</td><td>Sol</td><td>La♭ (Sol♯)</td><td>La</td><td>Si♭</td></tr>
<tr><td>Re</td><td>Re</td><td>Mi♭ (Re♯)</td><td>Mi</td><td>Fa</td></tr>
<tr><td>La</td><td>La</td><td>Si♭ (La♯)</td><td>Si</td><td>Do</td></tr>
<tr><td>Mi</td><td>Mi</td><td>Fa</td><td>Fa♯ (Sol♭)</td><td>Sol</td></tr></table>
<p>Observă: nota de sub degetul 4 se află la un ton întreg sub coarda liberă următoare (Do pe coarda La, apoi Re liber; Fa pe coarda Re, apoi Sol liber). De aceea gamele trec firesc de la degetul 4 la coarda liberă vecină.</p>
<p class="note">Exercițiu: pe fiecare coardă cântă rar 0 – 1 – 2 – 4 – 2 – 1 – 0, cu acordorul în față. Verifică mai ales degetul 4: Do de pe coarda La trebuie să sune ca Do-ul unui pian.</p>`,
      demo: (el) => posBoard(el, { pos: 'h', labels: 'note' }) },
    { id: 'pozitia-1', title: 'Poziția I', level: 2, minutes: 10,
      html: `<p>Mută toată mâna cu un semiton mai sus față de poziția de jumătate și ești în <strong>poziția I</strong>: degetul 1 stă acum la un ton întreg de prăguș.</p>
<table><tr><th>Coarda</th><th>0</th><th>1</th><th>2</th><th>4</th></tr>
<tr><td>Sol</td><td>Sol</td><td>La</td><td>Si♭</td><td>Si</td></tr>
<tr><td>Re</td><td>Re</td><td>Mi</td><td>Fa</td><td>Fa♯</td></tr>
<tr><td>La</td><td>La</td><td>Si</td><td>Do</td><td>Do♯</td></tr>
<tr><td>Mi</td><td>Mi</td><td>Fa♯</td><td>Sol</td><td>Sol♯ (La♭)</td></tr></table>
<p>Multe note se pot cânta în ambele poziții, cu alt deget: Mi de pe coarda Re este degetul 2 în poziția ½ și degetul 1 în poziția I. Alegi poziția în care ai și notele vecine. Sol major și Re major stau comod în poziția I; Fa major și Si♭ major în poziția ½.</p>
<h4>Schimbul de poziție</h4>
<ul><li>Degetul mare se mută <strong>odată cu mâna</strong>, nu rămâne în urmă.</li>
<li>Slăbește apăsarea, alunecă ușor pe coardă, apoi apasă din nou. Forma 1-2-4 rămâne neschimbată.</li>
<li>Exersează pe coarda Sol: La♭ – La – Si♭ (poziția ½), mută, La – Si♭ – Si (poziția I).</li></ul>`,
      demo: (el) => posBoard(el, { pos: '1', toggle: true, labels: 'note' }) },
    { id: 'cheia-fa', title: 'Citirea în cheia Fa', level: 2, minutes: 9,
      html: `<p>Muzica pentru contrabas se scrie în <strong>cheia Fa</strong>. Cele două puncte ale cheii încadrează linia a patra (numărând de jos): acolo este nota <strong>Fa</strong>. De la ea le afli pe toate celelalte.</p>
<ul><li><strong>Liniile</strong>, de jos în sus: Sol – Si – Re – Fa – La.</li>
<li><strong>Spațiile</strong>, de jos în sus: La – Do – Mi – Sol.</li>
<li>Sub portativ: Fa (imediat sub prima linie) și Mi (pe prima linie suplimentară) – coarda cea mai groasă.</li></ul>
<p>Cele patru corzi libere sunt reperele tale: <strong>Mi</strong> sub portativ, <strong>La</strong> în primul spațiu, <strong>Re</strong> pe linia din mijloc, <strong>Sol</strong> în spațiul de sus. Orice altă notă din pozițiile ½ și I se află la cel mult două trepte de una dintre ele.</p>
<p class="note">Nu uita: ce citești sună cu o octavă mai jos. Când cânți din aceeași partitură cu un violoncel, sunteți la o octavă distanță – exact efectul dorit de compozitor.</p>
<p>După ce asculți exemplele, mergi în tabul <strong>Antrenament</strong> și exersează citirea pe puncte.</p>`,
      demo: clefDemo },
    { id: 'piesa', title: 'Prima piesă: „Frère Jacques”', level: 2, minutes: 12,
      html: `<p>Canonul popular francez „Frère Jacques” este prima melodie potrivită pentru contrabas dintr-un motiv special: Gustav Mahler i-a dat-o unui <strong>contrabas solo</strong>, în minor, la începutul părții a treia din Simfonia nr. 1.</p>
<p>Ai mai jos ambele variante, pornind de pe coarda Re liberă:</p>
<ul><li><strong>Re major</strong> – stă în <strong>poziția I</strong>: Mi cu degetul 1 și Fa♯ cu 4 pe coarda Re; La cu 1 și Si cu 4 pe coarda Sol.</li>
<li><strong>Re minor (ca la Mahler)</strong> – stă în <strong>poziția ½</strong>: Mi cu degetul 2 și Fa cu 4 pe coarda Re; La cu 2 și Si♭ cu 4 pe coarda Sol.</li></ul>
<p>Re, Sol și La de jos sunt corzi libere. Cântă întâi pizzicato, rar, apoi cu arcușul: câte un arcuș pe notă, pornind cu arcuș tras.</p>
<p class="note">Fiecare frază se cântă de două ori. La optimi (măsurile 5–6) numără „1-și-2-și-3-4”.</p>`,
      demo(el) {
        const box = h('div.col');
        const show = (minor) => { box.replaceChildren(); scoreWidget(box, { bars: jacques(minor), bpm: 84, mode: 'pizz', minBpm: 50, maxBpm: 132 }); };
        el.append(seg([['M', 'Re major (poziția I)'], ['m', 'Re minor, ca la Mahler (poziția ½)']], 'M', (v) => show(v === 'm'), 'Varianta'), box);
        show(false);
      } },
    { id: 'gama-fa', title: 'Gama Fa major', level: 2, minutes: 9,
      html: `<p>Fa major are un singur bemol: <strong>Si♭</strong>. Pe o octavă, de la Fa de pe coarda Mi până la Fa de pe coarda Re, gama se cântă în întregime în <strong>poziția de jumătate</strong>, fără niciun schimb:</p>
<table><tr><th>Nota</th><td>Fa</td><td>Sol</td><td>La</td><td>Si♭</td><td>Do</td><td>Re</td><td>Mi</td><td>Fa</td></tr>
<tr><th>Coarda</th><td>Mi</td><td>Mi</td><td>La</td><td>La</td><td>La</td><td>Re</td><td>Re</td><td>Re</td></tr>
<tr><th>Degetul</th><td>1</td><td>4</td><td>0</td><td>1</td><td>4</td><td>0</td><td>2</td><td>4</td></tr></table>
<p>Semitonurile gamei sunt La–Si♭ (coardă liberă – degetul 1) și Mi–Fa (degetele 2–4). Restul sunt tonuri întregi.</p>
<p class="note">Exersează întâi pizzicato, apoi cu arcușul: o notă pe arcuș, apoi două note legate pe un arcuș. Pentru claritate, alterațiile sunt scrise aici la fiecare notă, nu la cheie.</p>`,
      demo: (el) => scoreWidget(el, { bars: scaleBars('fa'), bpm: 72 }) },
    { id: 'game-sib-sol', title: 'Gamele Si♭ major și Sol major', level: 2, minutes: 10,
      html: `<p><strong>Si♭ major</strong> (doi bemoli: Si♭ și Mi♭) are exact aceeași digitație ca Fa major, mutată cu o coardă mai sus – încă un avantaj al acordajului în cvarte. Rămâi în <strong>poziția de jumătate</strong>:</p>
<table><tr><th>Nota</th><td>Si♭</td><td>Do</td><td>Re</td><td>Mi♭</td><td>Fa</td><td>Sol</td><td>La</td><td>Si♭</td></tr>
<tr><th>Coarda</th><td>La</td><td>La</td><td>Re</td><td>Re</td><td>Re</td><td>Sol</td><td>Sol</td><td>Sol</td></tr>
<tr><th>Degetul</th><td>1</td><td>4</td><td>0</td><td>1</td><td>4</td><td>0</td><td>2</td><td>4</td></tr></table>
<p><strong>Sol major</strong> (un diez: Fa♯) se cântă în <strong>poziția I</strong>, pentru că ai nevoie de Fa♯ cu degetul 4 pe coarda Re:</p>
<table><tr><th>Nota</th><td>Sol</td><td>La</td><td>Si</td><td>Do</td><td>Re</td><td>Mi</td><td>Fa♯</td><td>Sol</td></tr>
<tr><th>Coarda</th><td>Mi</td><td>La</td><td>La</td><td>La</td><td>Re</td><td>Re</td><td>Re</td><td>Sol</td></tr>
<tr><th>Degetul</th><td>2</td><td>0</td><td>1</td><td>2</td><td>0</td><td>1</td><td>4</td><td>0</td></tr></table>
<p class="note">În Sol major trei note din opt sunt corzi libere. Folosește-le ca să-ți verifici intonația: Sol de pe coarda Mi (degetul 2) trebuie să sune exact cu o octavă sub coarda Sol liberă.</p>`,
      demo(el) {
        const box = h('div.col');
        const show = (k) => { box.replaceChildren(); scoreWidget(box, { bars: scaleBars(k), bpm: 72 }); };
        el.append(seg([['sib', 'Si♭ major'], ['sol', 'Sol major']], 'sib', show, 'Gama'), box);
        show('sib');
      } },
    { id: 'walking-1', title: 'Walking bass pe blues în Fa', level: 3, minutes: 15,
      html: `<p><em>Walking bass</em> înseamnă o notă pe fiecare bătaie, în pătrimi egale, care „merge” de la un acord la altul. Bluesul de 12 măsuri în Fa este locul clasic unde se învață:</p>
<table><tr><td>F7</td><td>B♭7</td><td>F7</td><td>F7</td></tr><tr><td>B♭7</td><td>B♭7</td><td>F7</td><td>F7</td></tr><tr><td>C7</td><td>B♭7</td><td>F7</td><td>C7</td></tr></table>
<p>Notele acordurilor: <strong>F7</strong> = Fa, La, Do, Mi♭ · <strong>B♭7</strong> = Si♭, Re, Fa, La♭ · <strong>C7</strong> = Do, Mi, Sol, Si♭.</p>
<h4>Trei reguli pentru început</h4>
<ol><li><strong>Timpul 1:</strong> fundamentala acordului. Ascultătorul trebuie să audă armonia de la tine.</li>
<li><strong>Timpii 2 și 3:</strong> alte note din acord (terța, cvinta) sau trepte ale gamei.</li>
<li><strong>Timpul 4:</strong> o notă aflată la o treaptă sau la un semiton de fundamentala care urmează – ea „trage” spre măsura următoare.</li></ol>
<p>Cântă legat: fiecare notă ține până la următoarea. În jazz, pulsul are accentele pe timpii 2 și 4 – acolo bate și hi-hat-ul.</p>
<p class="note">Linia de mai jos este scrisă pentru această lecție și stă aproape toată în poziția de jumătate. Învaț-o câte patru măsuri, la 70–80 BPM.</p>`,
      demo: walkLesson(0) },
    { id: 'walking-2', title: 'Walking: note de pasaj și blues de jazz', level: 3, minutes: 15,
      html: `<p>După ce linia din note de acord merge fără oprire, o faci să curgă cu două unelte:</p>
<ul><li><strong>Mersul treptat:</strong> legi fundamentalele prin trepte ale gamei (Fa – Sol – La – Do → Si♭).</li>
<li><strong>Apropierea cromatică:</strong> pe timpul 4 pui nota aflată la un semiton sub sau peste ținta ta (Si → Do, Sol♭ → Fa), chiar dacă nu face parte din acord.</li></ul>
<p>Jazzul îmbogățește și armonia bluesului. O variantă foarte folosită:</p>
<table><tr><td>F7</td><td>B♭7</td><td>F7</td><td>Cm7 F7</td></tr><tr><td>B♭7</td><td>B°</td><td>F7/C</td><td>D7</td></tr><tr><td>Gm7</td><td>C7</td><td>F7 D7</td><td>Gm7 C7</td></tr></table>
<ul><li><strong>Cm7 – F7</strong> pregătește sosirea pe B♭7.</li>
<li><strong>B°</strong> (Si – Re – Fa – La♭) urcă basul cromatic: Si♭ – Si – Do.</li>
<li><strong>D7 – Gm7 – C7 – F7</strong> este un lanț de cvinte, iar ultimele două măsuri formează <em>turnaround</em>-ul care te întoarce la început.</li></ul>
<p>Când un acord ține doar două bătăi, cânți fundamentala lui și încă o notă. Mai jos este linia 3; pe a doua o găsești în tabul „Walking”.</p>
<p class="note">Următorul pas: improvizează-ți propria linie. Păstrează fundamentala pe timpul 1 și schimbă, pe rând, doar notele de pe timpii 2–4.</p>`,
      demo: walkLesson(2) },
  ];
  /* ---------- tab „Cântă”: grif fără taste ---------- */
  const POS_NAMES = ['½', 'I', 'II', 'II½', 'III', 'III½', 'IV', 'V', 'V½', 'VI', 'VI½', 'VII'];
  const KEYS = ['12345', 'qwert', 'asdfg', 'zxcvb'];
  function renderPlay(el) {
    const NUT = 70, K = 1360, W = Math.round(NUT + K * 0.5 + 44), SP = 48, TOP = 36, H = TOP + 3 * SP + 36;
    const xOf = (n) => NUT + K * (1 - Math.pow(2, -n / 12));
    const nOf = (x) => (x <= NUT ? 0 : Math.min(12.6, -12 * Math.log2(Math.max(0.05, 1 - (x - NUT) / K))));
    const yOf = (s) => TOP + s * SP;
    let mode = S.store.get(ID + '.mod', 'pizz'), guides = true, snap = false;
    const voices = {};

    let svg = `<rect x="${NUT}" y="8" width="${W - NUT - 6}" height="${H - 16}" rx="4" fill="#0b100f" stroke="#33443f"/><rect x="${NUT - 6}" y="8" width="7" height="${H - 16}" fill="#d9cdb4"/><g class="g">`;
    for (let n = 1; n <= 12; n++) {
      svg += `<line x1="${xOf(n)}" x2="${xOf(n)}" y1="12" y2="${H - 12}" stroke="#33443f" stroke-dasharray="3 4"/>`;
      STR.forEach((st, s) => { svg += `<text x="${xOf(n)}" y="${yOf(s) - 9}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#9db0aa">${roPc(st.midi + n)}</text>`; });
    }
    svg += '</g>';
    STR.forEach((st, s) => {
      svg += `<line x1="4" x2="${W - 4}" y1="${yOf(s)}" y2="${yOf(s)}" stroke="${s < 2 ? '#d9e2dd' : '#c9a25a'}" stroke-width="${2.2 + s}"/>`;
      svg += `<text x="34" y="${yOf(s) - 9}" text-anchor="middle" font-size="13" font-weight="700" fill="#e0a443">${st.ro}</text>`;
    });
    svg += '<g class="mk"></g>';
    const boardEl = h('div.contrabas-board', { html: `<svg class="contrabas-free" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Grif de contrabas fără taste. Apasă sau trage pe o coardă.">${svg}</svg>` });
    const svgEl = boardEl.firstChild, gGuides = svgEl.querySelector('.g'), gMk = svgEl.querySelector('.mk');
    let ruler = '';
    POS_NAMES.forEach((p, i) => { ruler += `<line x1="${xOf(i + 1)}" x2="${xOf(i + 1)}" y1="0" y2="8" stroke="#9db0aa"/><text x="${xOf(i + 1)}" y="24">${p}</text>`; });
    const rulerEl = h('div.contrabas-ruler', { html: `<svg viewBox="0 0 ${W} 34" width="${W}" height="34" aria-hidden="true"><text x="34" y="24">poziția</text>${ruler}</svg>` });
    const inner = h('div', { style: { width: W + 'px' } }, boardEl, rulerEl);

    const big = h('b', '–'), detail = h('span', 'Apasă pe o coardă. În stânga prăgușului sună coarda liberă.'), ndl = h('div.ndl', { style: { opacity: '0' } });
    function show(s, n) {
      const m = STR[s].midi + n, near = Math.round(m), cents = Math.round((m - near) * 100);
      big.textContent = roPc(near);
      detail.textContent = PC_EN[pc(near)] + ' · coarda ' + STR[s].ro + (n < 0.02 ? ' liberă' : '') + ' · ' + (cents === 0 ? 'exact' : (cents > 0 ? '+' : '−') + Math.abs(cents) + ' cenți');
      ndl.style.opacity = '1'; ndl.style.left = 50 + cents + '%';
    }
    function mark(id, s, n) {
      let c = voices[id].mk;
      if (!c) { c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 13); c.setAttribute('fill', '#e0a443'); c.setAttribute('fill-opacity', '.85'); c.setAttribute('stroke', '#fff3d6'); c.setAttribute('stroke-width', '2'); gMk.append(c); voices[id].mk = c; }
      c.setAttribute('cx', n === 0 ? 34 : xOf(n)); c.setAttribute('cy', yOf(s));
    }
    function start(id, s, n) {
      end(id, true);
      if (snap) n = Math.round(n);
      const f = mtof(STR[s].midi + n);
      voices[id] = { s, n, mode, v: mode === 'arco' ? arco(f, { dur: null }) : pizz(f, { dur: 1.8 }) };
      mark(id, s, n); show(s, n);
      S.onLeave(cleanup);
    }
    function move(id, s, n) {
      const v = voices[id]; if (!v) return;
      if (snap) n = Math.round(n);
      if (s !== v.s || (snap && v.mode === 'pizz' && n !== v.n)) { start(id, s, n); return; }
      if (n === v.n) return;
      v.n = n; v.v.setFreq(mtof(STR[s].midi + n), 0.012); mark(id, s, n); show(s, n);
    }
    function end(id, quick) {
      const v = voices[id]; if (!v) return;
      if (v.mode === 'arco' || quick) v.v.stop();
      if (v.mk) v.mk.remove();
      delete voices[id];
    }
    function pt(e, strict) {
      const r = svgEl.getBoundingClientRect(), x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
      const s = Math.max(0, Math.min(3, Math.round((y - TOP) / SP)));
      if (strict && Math.abs(y - yOf(s)) > SP / 2 + 2) return null;
      return { s, n: x < NUT - 2 ? 0 : nOf(x) };
    }
    svgEl.addEventListener('pointerdown', (e) => { const p = pt(e, true); if (!p) return; e.preventDefault(); try { svgEl.setPointerCapture(e.pointerId); } catch (err) {} start('p' + e.pointerId, p.s, p.n); });
    svgEl.addEventListener('pointermove', (e) => { if (!voices['p' + e.pointerId]) return; const p = pt(e); move('p' + e.pointerId, p.s, p.n); });
    const up = (e) => end('p' + e.pointerId);
    svgEl.addEventListener('pointerup', up); svgEl.addEventListener('pointercancel', up);
    svgEl.addEventListener('contextmenu', (e) => e.preventDefault());

    const keyMap = {};
    KEYS.forEach((row, s) => row.split('').forEach((k, n) => { keyMap[k] = { s, n }; }));
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
      const k = keyMap[e.key.toLowerCase()]; if (!k) return;
      e.preventDefault(); start('k' + e.key.toLowerCase(), k.s, k.n);
    };
    const ku = (e) => end('k' + e.key.toLowerCase());
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    function cleanup() { Object.keys(voices).forEach((id) => end(id, true)); }
    S.onLeave(() => { cleanup(); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); });

    const open = h('div.row');
    STR.slice().reverse().forEach((st) => open.append(h('button.btn', { type: 'button', onclick: () => { const s = STR.indexOf(st); voice(mode, mtof(st.midi), { dur: mode === 'arco' ? 1.4 : 1.8 }); big.textContent = st.ro; detail.textContent = st.en + ' · coarda ' + st.ro + ' liberă'; ndl.style.opacity = '1'; ndl.style.left = '50%'; void s; } }, st.ro + ' liber')));
    const tg = (label, on, fn) => { const b = h('button.btn', { type: 'button', 'aria-pressed': String(on), onclick: () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); fn(v); } }, label); return b; };
    el.append(h('div.stage',
      h('div.row', modeSeg(mode, (v) => { mode = v; S.store.set(ID + '.mod', v); cleanup(); }), tg('Ghidaje', guides, (v) => { gGuides.style.display = v ? '' : 'none'; }), tg('Lipește de notă', snap, (v) => { snap = v; })),
      h('div.contrabas-read', big, detail),
      h('div.contrabas-meter', h('div.zone'), h('div.mid'), ndl),
      h('div.scroll-x', inner),
      open,
      h('p.muted.small', 'Griful nu are taste: nota se schimbă continuu când aluneci cu degetul, iar indicatorul arată cu câți cenți ești deasupra sau dedesubtul notei. Oprește „Ghidaje” ca să cânți doar după ureche. Pe telefon, derulează griful trăgând de banda cu poziții de sub el.')),
      h('div.grid',
        h('div.card', h('h3', 'Arco și pizzicato'), h('p.small', 'În modul Arco nota ține cât timp ții apăsat și poți face glissando sau vibrato mișcând degetul. În modul Pizzicato fiecare atingere este o ciupitură care se stinge singură.')),
        h('div.card', h('h3', 'De la tastatură'), h('p.small', { html: 'Fiecare rând de taste este o coardă, de la coarda liberă până la semitonul 4: <kbd>1</kbd>–<kbd>5</kbd> Sol, <kbd>Q</kbd>–<kbd>T</kbd> Re, <kbd>A</kbd>–<kbd>G</kbd> La, <kbd>Z</kbd>–<kbd>B</kbd> Mi.' })),
        h('div.card', h('h3', 'Ce auzi'), h('p.small', 'Sunetul este cel real al contrabasului, cu o octavă sub notele scrise. Am adăugat armonice ca să distingi notele și în difuzorul telefonului; fundamentala o auzi în căști.'))));
  }

  /* ---------- tab „Walking” ---------- */
  function renderWalking(el) {
    let L = LINES[S.store.get(ID + '.linie', 0)] || LINES[0], bassOn = true, drumsOn = true, cells = [];
    const chart = h('div.contrabas-chart'), desc = h('p.muted.small'), now = h('p', { 'aria-live': 'off' }, 'Apasă „Pornește”: o măsură de numărătoare, apoi cele 12 măsuri se repetă.');
    const board = dotBoard({ dots: [], onPick: (d) => pizz(mtof(STR[d.s].midi + d.n), { dur: 1.2 }) });
    const ghost = () => { const dots = []; STR.forEach((st, s) => { for (let n = 0; n <= 4; n++) dots.push({ s, n, t: roPc(st.midi + n), cls: 'ghost', label: roPc(st.midi + n) + ', coarda ' + st.ro }); }); return dots; };
    board.draw(ghost());
    const ride = (t, g) => { A.noise({ when: t, dur: 0.3, gain: g, filter: 'highpass', freq: 6500 }); A.tone(5200, { when: t, dur: 0.1, type: 'triangle', gain: g * 0.22, attack: 0.001, release: 0.12 }); };
    const hat = (t) => A.noise({ when: t, dur: 0.05, gain: 0.09, filter: 'highpass', freq: 9000 });
    function build() {
      chart.replaceChildren(); cells = []; desc.textContent = L.desc;
      L.notes.forEach((bar, b) => {
        const row = h('div.contrabas-cells');
        bar.forEach((n, i) => {
          const k = b * 4 + i, f = L.fin[k];
          const c = h('button.contrabas-cell', { type: 'button', 'aria-label': ro(n) + ', ' + describe(f), onclick: () => { if (m.running) return; pizz(mtof(snd(n)), { dur: 1.2 }); light(k); } }, ro(n), h('i', f.f === '0' ? '0' : STR[f.s].ro + ' ' + f.f));
          cells.push(c); row.append(c);
        });
        chart.append(h('div.contrabas-bar', h('div.hd', h('span.num', String(b + 1)), h('b', L.chords[b])), row));
      });
    }
    function light(k) {
      cells.forEach((c, i) => c.classList.toggle('on', i === k));
      if (k == null || k < 0) return;
      const f = L.fin[k];
      now.textContent = 'Măsura ' + (Math.floor(k / 4) + 1) + ' · ' + L.chords[Math.floor(k / 4)].replace(/\s+/g, ' – ') + ' · ' + ro(L.flat[k]) + ': ' + describe(f);
      board.light(f.s, f.n);
    }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { const on = m.toggle(); btn.textContent = on ? 'Oprește' : 'Pornește'; } }, 'Pornește');
    const m = S.metronome({ bpm: S.store.get(ID + '.tempo', 96), steps: 1e9, stepsPerBeat: 3, click: false,
      onSchedule(k, t) {
        const spb = 60 / m.bpm;
        if (k < 12) { if (k % 3 === 0) A.tone(k === 0 ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.1, release: 0.03 }); return; }
        const j = (k - 12) % 144, beat = Math.floor(j / 3), sub = j % 3, bi = beat % 4;
        if (sub === 0) {
          if (bassOn) pizz(mtof(snd(L.flat[beat])), { when: t, dur: spb * 1.02, gain: 1.1 });
          if (drumsOn) { ride(t, 0.075); if (bi % 2 === 1) hat(t); }
        } else if (sub === 2 && bi % 2 === 1 && drumsOn) ride(t, 0.045);
      },
      onStep(k) {
        if (k < 12) { if (k % 3 === 0) now.textContent = 'Numărătoare: ' + (k / 3 + 1) + ' din 4'; return; }
        const j = (k - 12) % 144; if (j % 3 === 0) light(j / 3);
      },
      onStop() { light(null); btn.textContent = 'Pornește'; },
    });
    const sel = h('select.input', { 'aria-label': 'Linia de walking', onchange: () => { m.stop(); L = LINES[+sel.value]; S.store.set(ID + '.linie', +sel.value); build(); now.textContent = 'Apasă pe o notă ca s-o auzi sau pornește redarea.'; } }, LINES.map((x, i) => h('option', { value: String(i), selected: x === L }, x.title)));
    const tg = (label, fn) => { const b = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); fn(v); } }, label); return b; };
    build();
    el.append(h('div.stage',
      h('div.row', btn, sel, tg('Bas', (v) => { bassOn = v; }), tg('Ride', (v) => { drumsOn = v; }), tempoCtl(m.bpm, 60, 180, (v) => { m.bpm = v; S.store.set(ID + '.tempo', v); })),
      desc, chart, now, board.el,
      h('p.muted.small', 'Sub fiecare notă: coarda și degetul (0 = coardă liberă). Oprește „Bas” și cântă tu linia peste ride; hi-hat-ul bate pe timpii 2 și 4.')),
      h('div.grid',
        h('div.card', h('h3', 'Cum exersezi'), h('p.small', 'Începe la 70–80 BPM. Cântă patru măsuri în buclă până merg fără oprire, apoi adaugă următoarele patru. Abia după aceea crește tempoul cu câte 8 BPM.')),
        h('div.card', h('h3', 'Simbolurile de acord'), h('p.small', 'F7 = Fa cu septimă, B♭7 = Si♭ cu septimă, C7 = Do cu septimă, Gm7 = Sol minor cu septimă, B° = Si micșorat, F7/C = Fa7 cu Do în bas. Două acorduri într-o măsură țin câte două bătăi.')),
        h('div.card', h('h3', 'Liniile sunt originale'), h('p.small', 'Cele trei linii au fost scrise pentru această școală, pe armonia tradițională a bluesului în Fa. Folosește-le ca model, apoi schimbă câte o notă și fă-ți propria linie.'))));
  }

  /* ---------- tab „Intonație” ---------- */
  function renderInton(el) {
    const pool = [];
    for (let m = 38; m <= 47; m++) { const l = locate(m); pool.push({ midi: m, name: both(m) + ' — coarda ' + STR[l.s].ro + (l.n ? ', semitonul ' + l.n : ' liberă') }); }
    intonation(el, { key: 'intonatie', eyebrow: 'Potrivește nota', pool, title: (t) => t.name,
      hint: 'Pe grif nu există taste: degetul trebuie dus exact pe notă. Nota ta pornește fals; mișcă „degetul” până sună la fel cu referința.', ownLabel: 'Nota ta', sliderLabel: 'Poziția degetului pe coardă' });
    el.append(h('div.grid',
      h('div.card', h('h3', 'Ce este un cent'), h('p.small', 'Un semiton are 100 de cenți. Lângă prăguș, pe un contrabas de 3/4, 10 cenți înseamnă cam 6 mm pe coardă. Un basist bun stă de obicei la mai puțin de 10 cenți de notă.')),
      h('div.card', h('h3', 'Ascultă bătăile'), h('p.small', 'Când cele două sunete merg împreună și sunt aproape, auzi o pulsație. Cu cât pulsează mai rar, cu atât ești mai aproape. La sunete grave bătăile sunt lente, deci ai răbdare câteva secunde.')),
      h('div.card', h('h3', 'Punctaj'), h('p.small', 'Până la 3 cenți: 3 puncte. Până la 8 cenți: 2 puncte. Până la 15 cenți: 1 punct. Abaterea medie se salvează după minimum 5 runde.'))));
  }

  /* ---------- tab „Antrenament”: citire în cheia Fa ---------- */
  function renderTrain(el) {
    const POOLS = { libere: ['E2', 'A2', 'D3', 'G3'], pozitii: ['E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3'], tot: ['E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4'] };
    let pool = S.store.get(ID + '.citire.set', 'pozitii'), cur = null, ok = 0, total = 0, streak = 0, locked = false, timer = null;
    if (!POOLS[pool]) pool = 'pozitii';
    const staff = h('div.contrabas-score.contrabas-quiz'), msg = h('p', { 'aria-live': 'polite', style: { minHeight: '3em' } }, 'Ce notă este? Alege numele ei.'), score = h('p.small.muted.num');
    const answers = h('div.contrabas-answers');
    const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    LET.forEach((L) => answers.append(h('button.btn', { type: 'button', 'data-l': L, onclick: () => answer(L) }, L_RO[L])));
    function showScore() {
      const best = S.store.get(ID + '.citire.record', 0);
      score.textContent = 'Corecte: ' + ok + ' din ' + total + ' · serie: ' + streak + ' · record serie: ' + best;
    }
    function next() {
      locked = false;
      let n; do { n = POOLS[pool][Math.floor(Math.random() * POOLS[pool].length)]; } while (n === cur);
      cur = n;
      staff.innerHTML = staffSvg([[{ n, d: 4 }]], null, 0, { names: false }).html;
      [...answers.children].forEach((b) => { b.classList.remove('on'); b.style.borderColor = ''; b.disabled = false; });
      msg.textContent = 'Ce notă este? Alege numele ei.'; msg.className = '';
    }
    function answer(L) {
      if (locked) return; locked = true;
      const right = cur[0], good = L === right;
      total++; if (good) { ok++; streak++; } else streak = 0;
      if (streak > S.store.get(ID + '.citire.record', 0)) S.store.set(ID + '.citire.record', streak);
      const f = fingerings([snd(cur)])[0], l = locate(snd(cur));
      const where = l.n === 0 ? 'coarda ' + STR[l.s].ro + ' liberă' : l.n <= 4 ? 'coarda ' + STR[l.s].ro + ', degetul ' + f.f + ' în poziția ' + posName(f.pos) : 'coarda Sol, mai sus de poziția I';
      msg.textContent = (good ? 'Corect: ' : 'Nu. Este ') + L_RO[right] + ' — ' + where + '.';
      msg.className = good ? 'good' : 'bad';
      [...answers.children].forEach((b) => { b.disabled = true; if (b.dataset.l === right) b.classList.add('on'); });
      pizz(mtof(snd(cur)), { dur: 1.1 });
      showScore();
      timer = setTimeout(next, good ? 1100 : 2400);
    }
    const kd = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'SELECT') return;
      const L = e.key.toUpperCase(); if (LET.includes(L)) { e.preventDefault(); answer(L); }
    };
    document.addEventListener('keydown', kd);
    S.onLeave(() => { clearTimeout(timer); document.removeEventListener('keydown', kd); });
    el.append(h('div.card',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Citește în cheia Fa'),
        seg([['libere', 'Corzi libere'], ['pozitii', 'Pozițiile ½ și I'], ['tot', 'Până la Re de sus']], pool, (v) => { pool = v; S.store.set(ID + '.citire.set', v); clearTimeout(timer); next(); }, 'Set de note')),
      staff, msg, answers, score,
      h('p.small.muted', { html: 'De la tastatură poți răspunde cu literele notelor: <kbd>C</kbd> Do, <kbd>D</kbd> Re, <kbd>E</kbd> Mi, <kbd>F</kbd> Fa, <kbd>G</kbd> Sol, <kbd>A</kbd> La, <kbd>B</kbd> Si. După fiecare răspuns auzi nota și afli unde se cântă.' })),
      h('div.grid',
        h('div.card', h('h3', 'Repere'), h('p.small', 'Corzile libere: Mi sub portativ (pe linia suplimentară), La în primul spațiu, Re pe linia a treia, Sol în spațiul al patrulea. Fa este pe linia dintre cele două puncte ale cheii.')),
        h('div.card', h('h3', 'Ține minte'), h('p.small', 'Linii, de jos în sus: Sol – Si – Re – Fa – La. Spații: La – Do – Mi – Sol. Tot ce citești sună cu o octavă mai jos.'))));
    next(); showScore();
  }

  /* ---------- tab „Referințe” ---------- */
  function renderRef(el) {
    let rows = '';
    POS_NAMES.slice(0, 7).forEach((p, i) => {
      rows += '<tr><td><strong>' + p + '</strong></td>' + STR.map((st) => '<td>' + [1, 2, 3].map((k) => roPc(st.midi + i + k)).join(' – ') + '</td>').join('') + '</tr>';
    });
    const scaleBox = h('div.col');
    const showScale = (k) => { scaleBox.replaceChildren(h('p.small.muted', SCALES[k].name + ' pe o octavă, în poziția ' + SCALES[k].pos + '.')); scoreWidget(scaleBox, { bars: scaleBars(k), bpm: 72 }); };
    el.append(
      h('div.card', h('h3', 'Pozițiile după Simandl'),
        h('p.small.muted', 'Pentru fiecare coardă: notele de sub degetele 1 – 2 – 4. Poziția se numește după locul degetului 1; între 1 și 2 și între 2 și 4 este mereu câte un semiton.'),
        h('div.scroll-x', h('table.contrabas-table', { html: '<tr><th>Poziția</th>' + STR.map((s) => '<th>Coarda ' + s.ro + ' (' + s.roman + ')</th>').join('') + '</tr>' + rows })),
        h('p.small.muted', 'Notele cu ♯ și ♭ au câte două nume (La♭ = Sol♯, Mi♭ = Re♯, Si♭ = La♯, Fa♯ = Sol♭, Do♯ = Re♭). Mai sus, mâna ajunge la călcâiul gâtului, iar mai departe se trece la poziția de police (cu degetul mare pe coardă).')),
      h('div.card', h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', 'Game pe o octavă'), seg([['fa', 'Fa major'], ['sib', 'Si♭ major'], ['sol', 'Sol major']], 'fa', showScale, 'Gama')), scaleBox),
      h('div.grid',
        h('div.card', h('h3', 'Acordaj'), h('p.small', { html: 'Mi – La – Re – Sol (E1 A1 D2 G2), în cvarte perfecte. Sună cu o octavă mai jos decât se scrie. Unele contrabasuri de orchestră au și o a cincea coardă, Si grav, sau o extensie care coboară coarda Mi până la Do.' })),
        h('div.card', h('h3', 'Semne de arcuș'), h('p.small', { html: '<strong>arco</strong> – cu arcușul · <strong>pizz.</strong> – ciupit · <strong>∏</strong> – arcuș tras (în jos) · <strong>V</strong> – arcuș împins (în sus) · arcul de legato – mai multe note pe același arcuș.' })),
        h('div.card', h('h3', 'Degete'), h('p.small', { html: '<strong>0</strong> – coardă liberă · <strong>1</strong> – arătător · <strong>2</strong> – mijlociu · <strong>4</strong> – degetul mic, sprijinit de inelar (3). Cifrele romane I–IV numesc corzile, de la Sol (I) la Mi (IV).' })),
        h('div.card', h('h3', 'Îngrijire'), h('p.small', 'Slăbește părul arcușului după cântat, șterge sacâzul de pe corzi cu o cârpă uscată și nu lăsa instrumentul lângă calorifer: lemnul crapă la aer foarte uscat.'))));
    showScale('fa');
  }

  S.register({
    id: ID,
    name: 'Contrabas',
    family: 'Coarde',
    tagline: 'Temelia orchestrei, a jazzului și a tarafului: arco, pizzicato și walking bass.',
    intro: 'Patru corzi groase acordate în cvarte, un grif fără taste și sunetul cel mai grav din familia corzilor. Înveți poziția, arcușul, digitația 1-2-4 și primele linii de walking pe blues.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'walking', label: 'Walking', render: renderWalking },
      { id: 'intonatie', label: 'Intonație', render: renderInton },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'referinte', label: 'Referințe', render: renderRef },
    ],
  });
})();
