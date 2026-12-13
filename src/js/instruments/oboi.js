/* SPDX-License-Identifier: Apache-2.0 */
/* Oboi — modul pentru „Școala de instrumente”. Un singur fișier, de sine stătător. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('oboi-style')) {
    const st = document.createElement('style'); st.id = 'oboi-style';
    st.textContent = `
.oboi-dg { flex: 0 0 auto; }
.oboi-dg svg { display: block; width: 100%; height: auto; overflow: visible; }
.oboi-dg.sm { width: 78px; } .oboi-dg.md { width: 140px; } .oboi-dg.lg { width: min(100%, 320px); }
.oboi-dg text { font: 700 10px var(--font-body); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.oboi-dg .oboi-lab { fill: currentColor; opacity: .7; font-weight: 600; font-size: 9px; }
.oboi-dg [data-k] { cursor: pointer; touch-action: manipulation; }
.oboi-dg [data-k]:focus-visible { outline: 2px solid #e0a443; outline-offset: 2px; }
.oboi-play { display: grid; grid-template-columns: minmax(0, 320px) minmax(0, 1fr); gap: 20px; align-items: start; }
.oboi-read { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.oboi-big { font: 800 clamp(2.2rem, 8vw, 3.4rem)/1 var(--font-display); color: #e0a443; }
.oboi-blow { min-height: 64px; font-size: 1.1rem; touch-action: none; user-select: none; -webkit-user-select: none; }
.oboi-hold { touch-action: none; user-select: none; -webkit-user-select: none; }
.oboi-notes { display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 6px; }
.oboi-notes .btn { padding: 6px 4px; display: flex; flex-direction: column; align-items: center; line-height: 1.15; }
.oboi-notes .btn small { font-weight: 500; opacity: .65; font-size: .72rem; }
.oboi-strip { display: flex; gap: 18px; flex-wrap: wrap; align-items: flex-start; }
.oboi-strip > .col { flex: 1 1 220px; min-width: 0; }
.oboi-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.oboi-chip { border: 1px solid var(--stage-line); background: transparent; color: var(--stage-ink); border-radius: 7px; min-width: 40px; min-height: 40px; padding: 2px 6px; font-weight: 700; font-size: .86rem; cursor: pointer; }
.oboi-chip.long { min-width: 62px; } .oboi-chip.short { min-width: 34px; font-size: .78rem; padding: 2px 3px; }
.oboi-chip.on { background: #e0a443; border-color: #e0a443; color: #14201e; }
.oboi-tbl { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.oboi-tbl .card { align-items: center; text-align: center; padding: 14px 10px; }
.oboi-tbl .card h3 { font-size: 1.25rem; }
.oboi-bar { height: 14px; border-radius: 7px; background: #1d2b28; overflow: hidden; }
.oboi-bar > i { display: block; height: 100%; width: 0; background: #e0a443; }
.oboi-phase { font: 800 1.5rem var(--font-display); }
.oboi-count { font: 800 3rem/1 var(--font-display); font-variant-numeric: tabular-nums; color: #e0a443; }
.oboi-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.oboi-opts .btn { min-height: 48px; }
.oboi-opts .btn.ok { background: #1f4a37; border-color: #5fc391; } .oboi-opts .btn.no { background: #4a2420; border-color: #ef7d70; }
.oboi-game { display: flex; gap: 20px; flex-wrap: wrap; align-items: center; }
.oboi-game > .col { flex: 1 1 240px; min-width: 0; }
.oboi-check { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px; }
.oboi-check label { display: flex; gap: 10px; align-items: flex-start; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); cursor: pointer; min-height: 40px; }
.oboi-check input { margin-top: 4px; accent-color: var(--brass); width: 18px; height: 18px; flex: 0 0 auto; }
.oboi-slider { width: 100%; min-height: 40px; }
.oboi-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; }
@media (max-width: 700px) { .oboi-play { grid-template-columns: minmax(0, 1fr); } .oboi-play .oboi-dg.lg { margin: 0 auto; } }
`;
    document.head.append(st);
  }

  /* ---------- date: digitații ---------- */
  // L / R: starea celor 3 degete (1 = acoperit, 0 = ridicat, 'h' = jumătate de orificiu, doar la degetul 1 stâng)
  // clape: o1 = clapa I de octavă (deget mare stâng), o2 = clapa II de octavă (lateral, arătător stâng),
  // gs = Sol♯ (deget mic stâng), f = clapa de Fa (inelar drept), c / cs / eb = Do, Do♯, Mi♭ (deget mic drept)
  function F(l, r, ...keys) {
    const f = { L: [0, 0, 0], R: [0, 0, 0] };
    for (const ch of l) { if (ch === 'h') f.L[0] = 'h'; else f.L[+ch - 1] = 1; }
    for (const ch of r) f.R[+ch - 1] = 1;
    keys.forEach((k) => (f[k] = 1));
    return f;
  }
  const NOTES = [
    { m: 58, prof: 'Si♭ grav: toate degetele + clapa de Si♭ (deget mic stâng). Notă grea de emis – cu profesorul.' },
    { m: 59, prof: 'Si grav: toate degetele + clapa de Si (deget mic stâng). Cu profesorul.' },
    { m: 60, f: F('123', '123', 'c') },
    { m: 61, f: F('123', '123', 'cs') },
    { m: 62, f: F('123', '123') },
    { m: 63, f: F('123', '123', 'eb') },
    { m: 64, f: F('123', '12') },
    { m: 65, f: F('123', '12', 'f'), alt: F('123', '13'), altName: 'Fa „furculiță”' },
    { m: 66, f: F('123', '1') },
    { m: 67, f: F('123', '') },
    { m: 68, f: F('123', '', 'gs') },
    { m: 69, f: F('12', '') },
    { m: 70, f: F('1', '1') },
    { m: 71, f: F('1', '') },
    { m: 72, f: F('2', '') },
    { m: 73, f: F('h23', '123', 'cs') },
    { m: 74, f: F('h23', '123') },
    { m: 75, f: F('h23', '123', 'eb') },
    { m: 76, f: F('123', '12', 'o1') },
    { m: 77, f: F('123', '12', 'f', 'o1'), alt: F('123', '13', 'o1'), altName: 'Fa „furculiță”' },
    { m: 78, f: F('123', '1', 'o1') },
    { m: 79, f: F('123', '', 'o1') },
    { m: 80, f: F('123', '', 'gs', 'o1') },
    { m: 81, f: F('12', '', 'o2') },
    { m: 82, f: F('1', '1', 'o2') },
    { m: 83, f: F('1', '', 'o2') },
    { m: 84, f: F('2', '', 'o2') },
  ];
  const BY = {}; NOTES.forEach((n) => (BY[n.m] = n));
  const PLAYABLE = NOTES.filter((n) => n.f);
  const FLAT = { 3: 'Mi♭', 10: 'Si♭' };
  const ro = (m) => FLAT[m % 12] || M.ro(m);
  const lab = (m) => ro(m) + (Math.floor(m / 12) - 1);
  const intl = (m) => { const pc = m % 12; return (pc === 3 ? 'E♭' : pc === 10 ? 'B♭' : M.name(m, false).replace('#', '♯')) + (Math.floor(m / 12) - 1); };
  const EMPTY = () => F('', '');
  const clone = (f) => Object.assign({}, f, { L: f.L.slice(), R: f.R.slice() });
  const KEYS = ['o1', 'o2', 'gs', 'f', 'c', 'cs', 'eb'];
  function fkey(f) {
    // cu clapa a II-a de octavă apăsată, degetul mare poate rămâne pe clapa I (sistem semiautomat)
    return f.L.join('') + '|' + f.R.join('') + '|' + KEYS.filter((k) => f[k] && !(k === 'o1' && f.o2)).join(',');
  }
  const LOOKUP = {};
  PLAYABLE.forEach((n) => {
    LOOKUP[fkey(n.f)] = n.m;
    if (n.alt) { LOOKUP[fkey(n.alt)] = n.m; const e = clone(n.alt); e.eb = 1; LOOKUP[fkey(e)] = n.m; } // furculiță, cu sau fără Mi♭
  });
  const match = (f) => LOOKUP[fkey(f)];
  function ftext(f) {
    const hand = (a) => a.map((s, i) => (s === 'h' ? '½' : s ? i + 1 : '–')).join(' ');
    const names = { o1: 'clapa I de octavă', o2: 'clapa II de octavă', gs: 'clapa Sol♯', f: 'clapa de Fa', c: 'clapa de Do', cs: 'clapa de Do♯', eb: 'clapa de Mi♭' };
    const ks = KEYS.filter((k) => f[k]).map((k) => names[k]);
    return 'St. ' + hand(f.L) + ' | Dr. ' + hand(f.R) + (ks.length ? ' + ' + ks.join(', ') : '');
  }

  /* ---------- diagramă SVG generată din date ---------- */
  const HOLES = [['L', 0, 74], ['L', 1, 104], ['L', 2, 134], ['R', 0, 184], ['R', 1, 214], ['R', 2, 244]];
  const KPOS = { o1: [46, 48, '8ª I'], o2: [134, 48, '8ª II'], gs: [136, 134, 'Sol♯'], f: [136, 229, 'Fa'], cs: [42, 284, 'Do♯'], c: [90, 284, 'Do'], eb: [138, 284, 'Mi♭'] };
  function svgFor(f, o) {
    const it = o.interactive, tab = it ? ' tabindex="0" role="button"' : '';
    let s = '<svg viewBox="0 0 180 338" role="img" aria-label="' + (o.label || 'Digitație: ' + ftext(f)) + '">';
    s += '<path d="M87 30 L88.5 14 L85.5 2 L94.5 2 L91.5 14 L93 30 Z" fill="#d9b36a" stroke="#8a6a2c" stroke-width=".8"/><rect x="87.6" y="15" width="4.8" height="15" fill="#a8433a"/>';
    s += '<path d="M82 30 L98 30 L104 296 Q106 318 117 334 L63 334 Q74 318 76 296 Z" fill="#3a2620" stroke="#7a5646" stroke-width="1.2"/>';
    s += '<rect x="78.6" y="156" width="22.8" height="5" rx="2" fill="#b9c4c0"/><rect x="75.4" y="300" width="29.2" height="5" rx="2" fill="#b9c4c0"/>';
    if (o.labels) s += '<text class="oboi-lab" x="30" y="104">stânga</text><text class="oboi-lab" x="30" y="214">dreapta</text>';
    HOLES.forEach(([hd, i, y]) => {
      const v = f[hd][i], id = hd + i;
      s += '<g data-k="' + id + '"' + tab + (it ? ' aria-label="' + (hd === 'L' ? 'Stânga' : 'Dreapta') + ' degetul ' + (i + 1) + '" aria-pressed="' + !!v + '"' : '') + '>';
      s += '<circle cx="90" cy="' + y + '" r="12.5" fill="' + (v === 1 ? '#e0a443' : '#120d0b') + '" stroke="' + (v ? '#e0a443' : '#d9e2dd') + '" stroke-width="2"/>';
      if (v === 'h') s += '<path d="M77.5 ' + y + ' A12.5 12.5 0 0 0 102.5 ' + y + ' Z" fill="#e0a443"/>';
      if (o.labels) s += '<text x="90" y="' + y + '" fill="' + (v === 1 ? '#14201e' : '#9db0aa') + '">' + (i + 1) + '</text>';
      s += '</g>';
    });
    Object.keys(KPOS).forEach((k) => {
      const [x, y, t] = KPOS[k], on = !!f[k];
      s += '<g data-k="' + k + '"' + tab + (it ? ' aria-label="Clapa ' + t + '" aria-pressed="' + on + '"' : '') + '>';
      s += '<rect x="' + (x - 20) + '" y="' + (y - 12) + '" width="40" height="24" rx="12" fill="' + (on ? '#e0a443' : '#46544f') + '" stroke="' + (on ? '#e0a443' : '#9db0aa') + '" stroke-width="1.5"/>';
      s += '<text x="' + x + '" y="' + y + '" fill="' + (on ? '#14201e' : '#e9efe9') + '">' + t + '</text></g>';
    });
    if (it) {
      const on = f.L[0] === 'h';
      s += '<g data-k="half"' + tab + ' aria-label="Jumătate de orificiu la degetul 1 stâng" aria-pressed="' + on + '"><rect x="114" y="64" width="40" height="24" rx="6" fill="' + (on ? '#e0a443' : 'transparent') + '" stroke="' + (on ? '#e0a443' : '#9db0aa') + '" stroke-width="1.5" stroke-dasharray="' + (on ? '0' : '3 2') + '"/><text x="134" y="76" fill="' + (on ? '#14201e' : '#e9efe9') + '">½</text></g>';
    }
    return s + '</svg>';
  }
  // diagram(f, {size:'sm'|'md'|'lg', labels, interactive, onToggle(key)}) → element cu .set(f)
  function diagram(f, o = {}) {
    const el = h('div.oboi-dg.' + (o.size || 'md'));
    if (o.labels == null) o.labels = o.size !== 'sm';
    el.set = (nf) => { f = nf; el.innerHTML = svgFor(f || EMPTY(), o); };
    el.set(f);
    if (o.interactive) {
      const hit = (e) => { const g = e.target.closest('[data-k]'); if (!g) return; e.preventDefault(); o.onToggle(g.getAttribute('data-k')); const again = el.querySelector('[data-k="' + g.getAttribute('data-k') + '"]'); if (e.type === 'keydown' && again) again.focus(); };
      el.addEventListener('pointerdown', hit);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); hit(e); } });
    }
    return el;
  }

  /* ---------- sunet: partiale modelate de formanți (~1,15 kHz și ~2,9 kHz) ---------- */
  const g2 = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));
  function partials(hz) {
    const n = Math.max(3, Math.min(30, Math.floor(9000 / hz))), p = [];
    for (let k = 1; k <= n; k++) { const fr = k * hz; p.push((0.16 + g2(fr, 1150, 380) + 0.5 * g2(fr, 2900, 650)) / Math.pow(k, 0.55)); }
    return p;
  }
  const live = new Set();
  function oboe(note, o = {}) {
    const hz = typeof note === 'number' && note < 128 ? M.freq(note) : typeof note === 'string' ? M.freq(note) : note;
    const t = A.tone(hz, { partials: partials(hz), dur: o.dur === undefined ? null : o.dur, when: o.when, gain: o.gain || 0.2, attack: o.attack || 0.045, release: o.release || 0.09, cutoff: 6500, q: 0.7, vibrato: o.vibrato === false ? null : { rate: 5.3, depth: 9, delay: 0.45 } });
    if (o.dur === undefined || o.dur === null) {
      const hnd = { stop() { live.delete(hnd); t.stop(); }, setFreq(m) { const z = M.freq(m); t.setFreq(z, 0.012); } };
      live.add(hnd); S.onLeave(stopAll); return hnd;
    }
    return t;
  }
  function stopAll() { [...live].forEach((x) => x.stop()); }
  const timers = new Set();
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); S.onLeave(clearTimers); return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }

  // buton „ține apăsat”: start() întoarce {stop()}
  function holdBtn(spec, content, start, end) {
    let cur = null, kb = false;
    const off = () => { if (cur) { cur.stop(); cur = null; b.classList.remove('on'); if (end) end(); } };
    const on = () => { if (cur) return; cur = start() || { stop() {} }; b.classList.add('on'); S.onLeave(off); };
    const b = h(spec + '.oboi-hold', { type: 'button',
      onpointerdown: (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} on(); },
      onpointerup: off, onpointercancel: off, onlostpointercapture: off,
      onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); kb = true; on(); } },
      onkeyup: (e) => { if (kb) { kb = false; e.stopPropagation(); off(); } }, onblur: off, oncontextmenu: (e) => e.preventDefault() }, content);
    b.press = on; b.release = off;
    return b;
  }

  /* ---------- widgeturi comune ---------- */
  // rând de note de ținut apăsat + diagrama care se schimbă
  function noteStrip(el, midis, o = {}) {
    let cur = midis[0], useAlt = false;
    const dg = diagram(BY[cur].f, { size: 'md' });
    const title = h('div.oboi-big', { style: { fontSize: '2rem' } }), txt = h('p.muted.small');
    const show = (m, alt) => { cur = m; useAlt = alt; const n = BY[m], f = alt ? n.alt : n.f; dg.set(f); title.textContent = lab(m) + (alt ? ' – furculiță' : ''); txt.textContent = ftext(f) + ' · ' + intl(m) + ', ' + M.freq(m).toFixed(0) + ' Hz'; };
    const btns = h('div.row');
    midis.forEach((m) => {
      btns.append(holdBtn('button.btn', lab(m), () => { show(m, false); return oboe(m); }));
      if (o.alts && BY[m].alt) btns.append(holdBtn('button.btn', lab(m) + ' furculiță', () => { show(m, true); return oboe(m); }));
    });
    show(cur, false);
    el.append(h('div.stage', h('span.eyebrow', o.title || 'Ține apăsat pe o notă'), h('div.oboi-strip', dg, h('div.col', title, txt, btns, o.hint && h('p.muted.small', o.hint)))));
  }
  const parseSeq = (str) => str.trim().split(/\s+/).map((t) => { const [n, d] = t.split(':'); return [M.midi(n), d ? +d : 1]; });
  // redă o melodie cu digitația evidențiată
  function seqPlayer(el, seq, o = {}) {
    if (typeof seq === 'string') seq = parseSeq(seq);
    let bpm = o.bpm || 80, playing = false, mine = [], cur = null;
    const dg = diagram(BY[seq[0][0]].f, { size: 'md' });
    const now = h('div.oboi-big', { style: { fontSize: '1.8rem' } }, lab(seq[0][0])), txt = h('p.muted.small', ftext(BY[seq[0][0]].f));
    const chips = h('div.oboi-chips');
    const mark = (i) => { [...chips.children].forEach((c, j) => c.classList.toggle('on', j === i)); if (i >= 0) { const m = seq[i][0]; dg.set(BY[m].f); now.textContent = lab(m); txt.textContent = ftext(BY[m].f); } };
    seq.forEach(([m, d], i) => chips.append(h('button.oboi-chip' + (d >= 2 ? '.long' : d < 1 ? '.short' : ''), { type: 'button', title: lab(m) + ' – ' + ftext(BY[m].f), onclick: () => { if (playing) return; mark(i); oboe(m, { dur: 0.6 }); } }, ro(m))));
    const stop = () => { if (!playing) return; playing = false; mine.forEach(clearTimeout); mine.forEach((id) => timers.delete(id)); mine = []; if (cur) { cur.stop(); cur = null; } btn.textContent = 'Redă'; mark(-1); };
    const start = () => {
      A.ctx(); playing = true; btn.textContent = 'Oprește'; S.onLeave(stop);
      const spb = 60000 / bpm; let t = 60;
      seq.forEach(([m, d], i) => {
        mine.push(later(() => { if (cur) cur.stop(); mark(i); cur = oboe(m, { attack: 0.03 }); }, t));
        mine.push(later(() => { if (cur) { cur.stop(); cur = null; } }, t + d * spb * (o.legato ? 0.98 : 0.9)));
        t += d * spb;
      });
      mine.push(later(stop, t + 150));
    };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : start()) }, 'Redă');
    const lbl = h('span.num.small', bpm + ' BPM');
    const rng = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; lbl.textContent = bpm + ' BPM'; } });
    el.append(h('div.stage', o.title && h('span.eyebrow', o.title), h('div.oboi-strip', dg, h('div.col', now, txt, chips, h('div.row', btn, rng, lbl), o.hint && h('p.muted.small', o.hint)))));
  }

  // note lungi + respirație, cu cronometru
  function longTone(el) {
    let note = 67, target = 8, sound = true, iv = null, tone = null;
    const phase = h('div.oboi-phase', 'Pregătit'), count = h('div.oboi-count', '0,0'), bar = h('i'), info = h('p.muted.small');
    const refresh = () => { const b = S.store.get('oboi.long', { best: 0, n: 0 }); info.textContent = b.n ? 'Cea mai lungă notă dusă la capăt: ' + b.best + ' s · ' + b.n + ' note lungi exersate.' : 'Încă nicio notă lungă înregistrată. Începe cu 6–8 secunde.'; };
    const stop = () => { if (iv) { clearInterval(iv); iv = null; } if (tone) { tone.stop(); tone = null; } btn.textContent = 'Începe'; };
    const fmt = (x) => x.toFixed(1).replace('.', ',');
    const run = () => {
      A.ctx(); S.onLeave(stop); btn.textContent = 'Oprește';
      const t0 = performance.now(), IN = 3, OUT = 3; let st = 0;
      phase.textContent = 'Inspiră adânc, pe gură'; bar.style.width = '0%';
      iv = setInterval(() => {
        const t = (performance.now() - t0) / 1000;
        if (t < IN) { count.textContent = fmt(IN - t); return; }
        if (t < IN + target) {
          if (st === 0) { st = 1; phase.textContent = 'Ține nota ' + lab(note) + ' – sunet drept, egal'; if (sound) tone = oboe(note, { gain: 0.16 }); }
          count.textContent = fmt(t - IN); bar.style.width = ((t - IN) / target) * 100 + '%'; return;
        }
        if (t < IN + target + OUT) {
          if (st === 1) { st = 2; if (tone) { tone.stop(); tone = null; } phase.textContent = 'Expiră aerul rămas, apoi relaxează buzele'; bar.style.width = '100%'; }
          count.textContent = fmt(IN + target + OUT - t); return;
        }
        stop(); phase.textContent = 'Bravo! Odihnește buzele 10–15 secunde.'; count.textContent = target + ',0';
        const b = S.store.get('oboi.long', { best: 0, n: 0 }); S.store.set('oboi.long', { best: Math.max(b.best, target), n: b.n + 1 }); refresh();
      }, 80);
    };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (iv) { stop(); phase.textContent = 'Oprit'; } else run(); } }, 'Începe');
    const sel = (opts, val, fn, label) => { const s = h('select', { onchange: () => fn(+s.value) }, opts.map(([v, t]) => h('option', { value: v, selected: v === val }, t))); return h('label.field', label, s); };
    refresh();
    el.append(h('div.stage', h('span.eyebrow', 'Note lungi și respirație'),
      h('div.row', sel([[67, 'Sol4'], [69, 'La4'], [71, 'Si4'], [62, 'Re4'], [76, 'Mi5']], note, (v) => (note = v), 'Nota'),
        sel([[6, '6 secunde'], [8, '8 secunde'], [12, '12 secunde'], [16, '16 secunde'], [20, '20 secunde']], target, (v) => (target = v), 'Durata'),
        sel([[1, 'cu sunet-model'], [0, 'doar cronometru']], 1, (v) => (sound = !!v), 'Sunet')),
      phase, count, h('div.oboi-bar', bar), h('div.row', btn), info,
      h('p.muted.small', 'Ciclul: 3 secunde inspirație, nota ținută, 3 secunde în care dai afară aerul nefolosit. La oboi obosești mai degrabă de la aerul stătut decât de la lipsa lui.')));
  }

  // „dă La-ul”: potrivește după auz 440 / 442 Hz
  function tuneGame(el) {
    let ref = 440, bias = 0, on = false, tRef = null, tMe = null, checked = false;
    const cents = () => +rng.value + bias, myHz = () => ref * Math.pow(2, cents() / 1200);
    const res = h('p', { 'aria-live': 'polite' }, 'Pornește sunetul și mișcă cursorul până când „bătăile” (unduirea sunetului) dispar.');
    const score = h('span.chip.num');
    const sc = () => { const s = S.store.get('oboi.tune', { ok: 0, n: 0 }); score.textContent = 'Reușite: ' + s.ok + ' din ' + s.n; };
    const stop = () => { on = false; [tRef, tMe].forEach((t) => t && t.stop()); tRef = tMe = null; play.textContent = 'Pornește sunetul'; };
    const start = () => {
      on = true; S.onLeave(stop); play.textContent = 'Oprește sunetul';
      tRef = A.tone(ref, { partials: [1, 0.25, 0.12], dur: null, gain: 0.13, attack: 0.05 });
      const hz = myHz(), t = A.tone(hz, { partials: partials(440), dur: null, gain: 0.15, attack: 0.05, cutoff: 6500 }); tMe = t;
    };
    const fresh = () => { bias = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.round(Math.random() * 22)) - 0; rng.value = Math.round((Math.random() * 2 - 1) * 10); bias -= 0; checked = false; if (tMe) tMe.setFreq(myHz(), 0.02); res.className = ''; res.textContent = 'Rundă nouă: oboiul tău sună fals față de acordor. Corectează-l după auz.'; };
    const rng = h('input.oboi-slider', { type: 'range', min: -45, max: 45, step: 1, value: 0, 'aria-label': 'Înălțimea La-ului tău (mai jos – mai sus)', oninput: () => { if (tMe) tMe.setFreq(myHz(), 0.02); } });
    const play = h('button.btn.primary', { type: 'button', onclick: () => (on ? stop() : start()) }, 'Pornește sunetul');
    const pick = (v) => h('button.btn', { type: 'button', 'aria-pressed': String(ref === v), onclick: (e) => { ref = v; [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); if (on) { stop(); start(); } } }, 'La = ' + v + ' Hz');
    const check = h('button.btn', { type: 'button', onclick: () => {
      const c = cents(), good = Math.abs(c) <= 3;
      res.className = good ? 'good' : 'bad';
      res.textContent = (good ? 'Acordat! ' : Math.abs(c) <= 8 ? 'Aproape. ' : 'Încă se aud bătăi. ') + 'Abatere: ' + (c > 0 ? '+' : '') + c + ' cenți (' + myHz().toFixed(1).replace('.', ',') + ' Hz față de ' + ref + ' Hz)' + (c > 3 ? ' – ești prea sus.' : c < -3 ? ' – ești prea jos.' : '.');
      if (!checked) { checked = true; const s = S.store.get('oboi.tune', { ok: 0, n: 0 }); S.store.set('oboi.tune', { ok: s.ok + (good ? 1 : 0), n: s.n + 1 }); sc(); }
    } }, 'Verifică');
    bias = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.round(Math.random() * 20)); sc();
    el.append(h('div.stage', h('div.row', h('span.eyebrow', 'Dă La-ul'), score),
      h('div.row', pick(440), pick(442)),
      h('div.row', { style: { flexWrap: 'nowrap' } }, h('span.small.muted', { style: { whiteSpace: 'nowrap' } }, 'mai jos'), rng, h('span.small.muted', { style: { whiteSpace: 'nowrap' } }, 'mai sus')),
      h('div.row', play, check, h('button.btn', { type: 'button', onclick: fresh }, 'Rundă nouă')), res,
      h('p.muted.small', 'Se aud împreună un acordor (sunet simplu) și La-ul oboiului. Când sunt aproape, sunetul „bate” rar; când bătăile dispar, ești acordat. Țintă: cel mult 3 cenți abatere.')));
  }

  // joc: recunoaște digitația
  function fingerGame(el) {
    const POOLS = { 1: [60, 62, 64, 65, 66, 67, 69, 71, 72], 2: [60, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 76, 78, 79], 3: PLAYABLE.map((n) => n.m) };
    let lvl = S.store.get('oboi.game.lvl', 1), target = null, score = 0, streak = 0, locked = false;
    const dg = diagram(EMPTY(), { size: 'md' }), opts = h('div.oboi-opts'), msg = h('p', { 'aria-live': 'polite' }, 'Ce notă sună cu digitația din diagramă?');
    const stat = h('span.chip.num');
    const upd = () => { const best = S.store.get('oboi.game.best', 0); stat.textContent = 'Scor ' + score + ' · serie ' + streak + ' · record ' + best; };
    const next = () => {
      locked = false; const pool = POOLS[lvl]; let m; do { m = pool[Math.floor(Math.random() * pool.length)]; } while (m === target && pool.length > 1); target = m;
      dg.set(BY[m].f);
      const cand = new Set([m]); [m + 12, m - 12].forEach((x) => { if (BY[x] && BY[x].f && Math.random() < 0.6) cand.add(x); });
      const all = PLAYABLE.map((n) => n.m); while (cand.size < 4) { const x = all[Math.floor(Math.random() * all.length)]; if (Math.abs(x - m) <= 7 || Math.random() < 0.2) cand.add(x); }
      opts.replaceChildren(...[...cand].sort((a, b) => a - b).map((x) => h('button.btn', { type: 'button', onclick: (e) => answer(x, e.currentTarget) }, lab(x))));
      msg.className = ''; msg.textContent = 'Ce notă sună cu digitația din diagramă?';
    };
    const answer = (x, b) => {
      if (locked) return; locked = true; oboe(target, { dur: 0.7 });
      if (x === target) { score++; streak++; b.classList.add('ok'); msg.className = 'good'; msg.textContent = 'Corect: ' + lab(target) + ' – ' + ftext(BY[target].f); if (streak > S.store.get('oboi.game.best', 0)) S.store.set('oboi.game.best', streak); later(next, 1100); }
      else { streak = 0; b.classList.add('no'); [...opts.children].forEach((c) => { if (c.textContent === lab(target)) c.classList.add('ok'); }); msg.className = 'bad'; msg.textContent = 'Era ' + lab(target) + ' – ' + ftext(BY[target].f); later(next, 2400); }
      upd();
    };
    const lv = h('select', { onchange: () => { lvl = +lv.value; S.store.set('oboi.game.lvl', lvl); next(); } }, [[1, 'Începător: Do4–Do5 fără alterații grele'], [2, 'Mediu: cu half-hole și clapa I'], [3, 'Tot tabelul: Do4–Do6']].map(([v, t]) => h('option', { value: v, selected: v === lvl }, t)));
    upd(); next();
    el.append(h('div.stage', h('div.row', h('span.eyebrow', 'Jocul digitațiilor'), stat), h('label.field', 'Nivel', lv), h('div.oboi-game', dg, h('div.col', msg, opts))));
  }

  /* ---------- taburi ---------- */
  function playTab(el) {
    let f = EMPTY(), blowing = false, tone = null, fromBtn = false;
    const big = h('div.oboi-big', '—'), sub = h('p.muted'), txt = h('p.small.muted');
    const dg = diagram(f, { size: 'lg', labels: true, interactive: true, onToggle: (k) => {
      if (k === 'half') f.L[0] = f.L[0] === 'h' ? 1 : 'h';
      else if (k[0] === 'L' || k[0] === 'R') { const i = +k[1]; f[k[0]][i] = f[k[0]][i] ? 0 : 1; }
      else f[k] = f[k] ? 0 : 1;
      dg.set(f); update();
    } });
    function update() {
      const m = match(f);
      txt.textContent = ftext(f);
      if (m) { big.textContent = lab(m); sub.textContent = intl(m) + ' · ' + M.freq(m).toFixed(1).replace('.', ',') + ' Hz' + (BY[m].alt && fkey(f) !== fkey(BY[m].f) ? ' · digitația „furculiță”' : ''); }
      else { big.textContent = '—'; sub.textContent = 'Digitație care nu e în tabelul de bază. Încearcă: St. 1 2 3 pentru Sol.'; }
      [...grid.children].forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.m === m)));
      if (blowing) { if (m) { if (tone) tone.setFreq(m); else tone = oboe(m); } else if (tone) { tone.stop(); tone = null; } }
    }
    const blowOn = () => { blowing = true; const m = match(f); if (m) tone = oboe(m); else A.noise({ dur: 0.35, gain: 0.07, filter: 'bandpass', freq: 1800, q: 0.6, attack: 0.03 }); return { stop() { blowing = false; if (tone) { tone.stop(); tone = null; } } }; };
    const blow = holdBtn('button.btn.primary.oboi-blow', 'Suflă (ține apăsat)', blowOn);
    const grid = h('div.oboi-notes');
    PLAYABLE.forEach((n) => {
      const b = holdBtn('button.btn', [h('span', lab(n.m)), h('small', intl(n.m))], () => { f = clone(n.f); dg.set(f); fromBtn = true; update(); return oboe(n.m); });
      b.dataset.m = n.m; grid.append(b);
    });
    // tastatură: A S D F G H J K = Do4…Do5, Q W E R T Y U I = Do5…Do6, Spațiu = suflă
    const KB = { a: 60, s: 62, d: 64, f: 65, g: 67, h: 69, j: 71, k: 72, q: 72, w: 74, e: 76, r: 77, t: 79, y: 81, u: 83, i: 84 };
    const down = {};
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === ' ') { if (e.target.closest && e.target.closest('button, [role=button]')) return; e.preventDefault(); blow.press(); return; }
      const m = KB[k]; if (!m || down[k]) return;
      const b = [...grid.children].find((x) => +x.dataset.m === m); if (b) { down[k] = b; b.press(); }
    };
    const ku = (e) => { const k = e.key.toLowerCase(); if (k === ' ') blow.release(); if (down[k]) { down[k].release(); delete down[k]; } };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); stopAll(); });
    update();
    el.append(
      h('div.stage', h('div.oboi-play', dg,
        h('div.oboi-read', h('span.eyebrow', 'Nota recunoscută'), big, sub, txt, blow,
          h('div.row', h('button.btn', { type: 'button', onclick: () => { f = EMPTY(); dg.set(f); update(); } }, 'Ridică toate degetele')),
          h('p.muted.small', 'Atinge orificiile și clapele ca să formezi o digitație, apoi ține apăsat „Suflă”. Butonul „½” coboară arătătorul stâng pe jumătate de orificiu (half-hole). Poți schimba degetele în timp ce sufli.'))),
        h('span.eyebrow', 'Sau alege direct o notă (ține apăsat)'), grid,
        h('p.muted.small', { html: 'Tastatură: <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> = Do4–Do5, <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> <kbd>I</kbd> = Do5–Do6, <kbd>Spațiu</kbd> = suflă.' })),
      h('p.note.small', 'Oboiul este în Do: nota scrisă este nota care sună. Diagrama arată instrumentul din față: sus mâna stângă (degetele 1 2 3), jos mâna dreaptă (1 2 3); clapele din lateral sunt pentru degetele mici, degetul mare stâng și inelarul drept (clapa de Fa).'));
  }

  function tableTab(el) {
    el.append(h('div.prose', h('h2', 'Tabel de digitații'),
      h('p', 'Digitațiile de bază pentru ambitusul de lucru Do4–Do6 (sistem „conservator”, cel mai răspândit). Portocaliu = orificiu acoperit sau clapă apăsată; semicerc = jumătate de orificiu. Ține apăsat „Ascultă” pentru sunet.')));
    const mk = (n, f, extra) => h('div.card', h('h3', lab(n.m) + (extra ? ' ' : ''), extra && h('span.small.muted', extra)), h('span.small.muted', intl(n.m) + ' · ' + M.freq(n.m).toFixed(0) + ' Hz'),
      f ? diagram(f, { size: 'sm' }) : null, h('p.small', f ? ftext(f) : n.prof), !f && h('span.chip', 'cu profesorul'),
      holdBtn('button.btn', 'Ascultă', () => oboe(n.m)));
    const sect = (title, note, list) => { const g = h('div.oboi-tbl'); list.forEach((n) => { g.append(mk(n, n.f)); if (n.alt) g.append(mk(n, n.alt, '„furculiță”')); }); el.append(h('div.col', h('h3', title), h('p.muted.small', note), g)); };
    sect('Registrul grav: Si♭3–Do5', 'Fără clapă de octavă. Notele de sub Re4 cer degetele mici și o ambușură foarte relaxată.', NOTES.filter((n) => n.m <= 72));
    sect('Half-hole: Do♯5–Mi♭5', 'Arătătorul stâng se rostogolește în jos și descoperă orificiul mic din clapă; restul digitației e ca la octava de jos.', NOTES.filter((n) => n.m >= 73 && n.m <= 75));
    sect('Clapa I de octavă: Mi5–Sol♯5', 'Degetul mare stâng apasă clapa de octavă din spate; arătătorul acoperă din nou tot orificiul.', NOTES.filter((n) => n.m >= 76 && n.m <= 80));
    sect('Clapa II de octavă: La5–Do6', 'Clapa laterală, apăsată cu marginea arătătorului stâng (aproape de încheietura degetului).', NOTES.filter((n) => n.m >= 81));
    el.append(h('div.note', { html: '<strong>De lucrat cu profesorul:</strong> Si♭3 și Si3 grav, Fa „din stânga” (clapa de Fa pentru degetul mic stâng, acolo unde există), digitațiile de tril, notele de peste Do6 și orice digitație alternativă pentru intonație. Ele diferă de la un model de oboi la altul.' }),
      h('div.card', h('h3', 'Game pentru început'), h('div.prose', { html: '<table><tr><th>Gama</th><th>Note</th><th>Atenție la</th></tr><tr><td>Sol major</td><td>Sol La Si Do Re Mi Fa♯ Sol</td><td>Re5 cu half-hole, Mi5–Sol5 cu clapa I</td></tr><tr><td>Re major</td><td>Re Mi Fa♯ Sol La Si Do♯ Re</td><td>Do♯5 și Re5 cu half-hole</td></tr><tr><td>Do major</td><td>Do Re Mi Fa Sol La Si Do</td><td>Do4 cu degetul mic drept, Fa cu clapa</td></tr><tr><td>Fa major</td><td>Fa Sol La Si♭ Do Re Mi Fa</td><td>Si♭ = St. 1 2 | Dr. 1</td></tr></table>' })));
  }

  function trainTab(el) {
    const a = h('div'), b = h('div'), c = h('div');
    fingerGame(a); longTone(b); tuneGame(c);
    el.append(a, h('div.oboi-two', b, c));
  }

  const PIECES = [
    { t: 'Odă bucuriei', by: 'L. van Beethoven, Simfonia a IX-a (1824) – în Re major', bpm: 96, lvl: 'Re4–La4, doar digitații de bază',
      s: 'F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4:1.5 E4:.5 E4:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:.5 D4:2' },
    { t: 'Stea, steluță (Ah! vous dirai-je, maman)', by: 'melodie franceză din sec. XVIII – în Re major', bpm: 92, lvl: 'Re4–Si4, sărituri Re–La',
      s: 'D4 D4 A4 A4 B4 B4 A4:2 G4 G4 F#4 F#4 E4 E4 D4:2 A4 A4 G4 G4 F#4 F#4 E4:2 A4 A4 G4 G4 F#4 F#4 E4:2 D4 D4 A4 A4 B4 B4 A4:2 G4 G4 F#4 F#4 E4 E4 D4:2' },
    { t: 'Frère Jacques', by: 'canon tradițional francez – în Sol major', bpm: 100, lvl: 'Re4–Mi5: Do5, Re5 cu half-hole, Mi5 cu clapa de octavă',
      s: 'G4 A4 B4 G4 G4 A4 B4 G4 B4 C5 D5:2 B4 C5 D5:2 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 D4 G4:2 G4 D4 G4:2' },
  ];
  function piecesTab(el) {
    el.append(h('div.prose', h('h2', 'Piese'), h('p', 'Trei melodii din domeniul public. Apasă „Redă” și urmărește digitația fiecărei note; apoi cântă odată cu redarea, la un tempo mai lent. Atinge o notă ca s-o auzi separat.')));
    PIECES.forEach((p) => { const box = h('div.col'); box.append(h('div', h('h3', p.t), h('p.muted.small', p.by + ' · ' + p.lvl))); seqPlayer(box, p.s, { bpm: p.bpm }); el.append(box); });
    el.append(h('p.note.small', 'Respiră la sfârșitul frazelor (după notele lungi). Înainte de a inspira, dă afară aerul rămas – altfel te sufoci cu plămânii plini.'));
  }

  /* ---------- demo-uri de lecție ---------- */
  function demoReed(el) {
    const crow = () => { const a = A.tone(523.25, { type: 'sawtooth', dur: null, gain: 0.07, cutoff: 3200, q: 3, detune: -18, vibrato: { rate: 23, depth: 35, delay: 0 } }), b = A.tone(1046.5, { type: 'sawtooth', dur: null, gain: 0.06, cutoff: 3800, q: 2, detune: 14, vibrato: { rate: 17, depth: 30, delay: 0 } }), c = A.tone(261.6, { type: 'square', dur: null, gain: 0.03, cutoff: 1500 }); const hd = { stop() { live.delete(hd); a.stop(); b.stop(); c.stop(); } }; live.add(hd); S.onLeave(stopAll); return hd; };
    el.append(h('div.stage', h('span.eyebrow', 'Ascultă (ține apăsat)'),
      h('div.row', holdBtn('button.btn', '„Cântatul” anciei singure', crow), holdBtn('button.btn.primary', 'Oboiul: La4', () => oboe(69)), holdBtn('button.btn', 'Registrul grav: Re4', () => oboe(62)), holdBtn('button.btn', 'Registrul acut: La5', () => oboe(81))),
      h('p.muted.small', 'Ancia singură „croncăne”: un sunet aspru în care se aud mai multe octave de Do. Dacă iese doar un fluierat subțire, ancia e prea închisă sau o strângi prea tare. Sunetele sunt sintetizate – oboiul adevărat e mai cald.')));
  }
  function demoCheck(el) {
    const items = ['Înmoaie ancia 2–3 minute într-un păhărel cu apă (doar partea de trestie).', 'Unge ușor cu vaselină dopurile de plută, dacă intră greu.', 'Unește corpul superior cu cel inferior, răsucind puțin; nu strânge clapele lungi și aliniază punțile dintre corpuri.', 'Adaugă pavilionul, cu clapa lui ridicată ca să nu se agațe.', 'Introdu ancia până la capăt, cu lamele paralele cu buzele.', 'După cântat: scoate ancia, sufl-o de apă și pune-o în cutiuța aerisită.', 'Șterge interiorul fiecărui corp cu cârpa (sau pana) de șters.', 'Așază oboiul în cutie cu clapele în sus; nu-l lăsa la soare, pe calorifer sau în frig.'];
    const saved = S.store.get('oboi.check', []);
    const out = h('p.small.muted');
    const upd = () => { const n = saved.filter(Boolean).length; out.textContent = n === items.length ? 'Toți pașii bifați – rutina completă durează cam 5 minute.' : n + ' din ' + items.length + ' pași bifați.'; };
    const ul = h('ul.oboi-check', items.map((t, i) => h('li', h('label', h('input', { type: 'checkbox', checked: !!saved[i], onchange: (e) => { saved[i] = e.target.checked ? 1 : 0; S.store.set('oboi.check', saved); upd(); } }), h('span', t)))));
    upd(); el.append(h('div.col', h('h4', 'Lista ta de montare și îngrijire'), ul, out));
  }
  function demoHands(el) {
    const info = h('p', 'Atinge un orificiu sau o clapă ca să afli ce deget îl acționează.');
    const who = { L0: 'Arătătorul stâng (degetul 1). Tot el face half-hole-ul, rostogolindu-se în jos.', L1: 'Mijlociul stâng (degetul 2).', L2: 'Inelarul stâng (degetul 3).', R0: 'Arătătorul drept (degetul 1).', R1: 'Mijlociul drept (degetul 2).', R2: 'Inelarul drept (degetul 3). Tot el apasă clapa de Fa, de lângă orificiu.', o1: 'Clapa I de octavă: degetul mare stâng, pe spatele instrumentului (Mi5–Sol♯5).', o2: 'Clapa II de octavă: marginea arătătorului stâng, fără să ridici vârful degetului (La5–Do6).', gs: 'Clapa Sol♯: degetul mic stâng.', f: 'Clapa de Fa: inelarul drept, care se mută de pe orificiul 3 pe clapă.', c: 'Clapa de Do: degetul mic drept.', cs: 'Clapa de Do♯: degetul mic drept.', eb: 'Clapa de Mi♭: degetul mic drept (există și una pentru degetul mic stâng).', half: 'Half-hole: arătătorul stâng alunecă în jos și lasă liber orificiul mic din clapă.' };
    let f = EMPTY();
    const dg = diagram(f, { size: 'lg', labels: true, interactive: true, onToggle: (k) => { f = EMPTY(); if (k === 'half') f.L[0] = 'h'; else if (k[0] === 'L' || k[0] === 'R') f[k[0]][+k[1]] = 1; else f[k] = 1; dg.set(f); info.textContent = who[k]; } });
    el.append(h('div.stage', h('span.eyebrow', 'Ce deget, unde?'), h('div.oboi-play', dg, h('div.oboi-read', info, h('p.muted.small', 'Degetul mare drept nu apasă nimic: stă sub suportul de pe spatele corpului inferior și ține greutatea oboiului.')))));
  }
  function demoTongue(el) {
    let ts = [];
    const stop = () => { ts.forEach((t) => t.stop && t.stop()); ts = []; };
    const run = (kind) => { stop(); S.onLeave(stop); const t0 = A.now() + 0.06, beat = 0.5;
      if (kind === 0) ts.push(oboe(67, { dur: beat * 4, when: t0 }));
      else for (let i = 0; i < 4; i++) ts.push(oboe(67, { dur: kind === 1 ? beat * 0.9 : beat * 0.35, when: t0 + i * beat, attack: 0.02, release: 0.04, vibrato: false }));
    };
    el.append(h('div.stage', h('span.eyebrow', 'Același Sol, trei feluri de a-l porni'),
      h('div.row', h('button.btn', { type: 'button', onclick: () => run(0) }, 'O notă lungă (fără limbă)'), h('button.btn.primary', { type: 'button', onclick: () => run(1) }, 'Patru note legate cu limba: tu-tu-tu-tu'), h('button.btn', { type: 'button', onclick: () => run(2) }, 'Staccato: tut-tut-tut-tut')),
      h('p.muted.small', 'În toate trei aerul curge la fel de tare; doar limba atinge ancia și îi dă drumul. Exersează cu metronomul: patru pătrimi pe Sol, apoi pe La, apoi pe Si.'), S.ui.metronome({ bpm: 72, beats: 4 })));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrument', title: 'Oboiul și ancia dublă', level: 1, minutes: 8,
      html: `<p>Oboiul este un instrument de suflat din lemn (de obicei grenadilla, un abanos african) lung de vreo 65 cm, cu <strong>tub conic</strong> – îngust la ancie și tot mai larg spre pavilion. Are trei părți: <strong>corpul superior</strong> (mâna stângă), <strong>corpul inferior</strong> (mâna dreaptă) și <strong>pavilionul</strong>.</p>
<p>Sunetul îl face <strong>ancia dublă</strong>: două lame subțiri de trestie (<em>Arundo donax</em>) legate cu ață pe un tubușor metalic îmbrăcat în plută. Când sufli, lamele vibrează una față de cealaltă. De aici timbrul pătrunzător, ușor nazal, bogat în armonice, pe care îl recunoști imediat într-o orchestră.</p>
<p>Oboiul este <strong>în Do</strong>, netranspozitor: Sol-ul scris este chiar Sol-ul care sună. Ambitusul de lucru este Si♭3–Do6; ca începător vei cânta mai ales între Re4 și Do6.</p>
<h3>Ancia, înainte de orice sunet</h3>
<ul><li><strong>Înmoaie</strong> ancia 2–3 minute în apă curată. O ancie uscată nu vibrează și se poate crăpa; una ținută prea mult în apă se deschide excesiv.</li>
<li>Pentru început cere ancii <strong>moi</strong> sau <strong>mediu-moi</strong>. Ține-le într-o cutiuță aerisită, niciodată în tubul de plastic închis ermetic.</li>
<li><strong>„Cântatul” anciei</strong>: pune ancia singură ceva mai adânc în gură și suflă liber. O ancie bună „croncăne” – un sunet aspru în care se aud octave de Do. Apoi, cu ambușura de cântat, ancia singură trebuie să dea un sunet stabil, ca un fluierat de rață.</li></ul>
<p class="note">Nu atinge vârful anciei cu degetele sau cu dinții: are grosimea unei foi de hârtie și se ciobește ușor.</p>`,
      demo: demoReed },
    { id: 'montare', title: 'Montarea și îngrijirea', level: 1, minutes: 7,
      html: `<p>Mecanica oboiului este fină și se dereglează ușor. Două reguli: <strong>ține de lemn, nu de clape</strong> și <strong>răsucește puțin, nu forța</strong>.</p>
<ul><li>Între corpul superior și cel inferior există <strong>punți</strong> – pârghii mici care trebuie să ajungă una în dreptul celeilalte. Unește corpurile cu punțile decalate, apoi rotește până se aliniază.</li>
<li>Ancia intră <strong>până la capăt</strong> în locașul ei; dacă rămâne trasă afară, tot instrumentul sună jos. Lamele stau orizontal, paralel cu buzele.</li>
<li>Iarna, <strong>încălzește</strong> corpul superior în mâini sau sub haină înainte de a sufla: aerul cald într-un lemn rece îl poate crăpa.</li>
<li>După fiecare cântat <strong>șterge apa</strong> din interior. Trage cârpa încet prin corpul superior – tubul e foarte îngust acolo și cârpa se poate înțepeni.</li></ul>
<p>Bifează pașii de mai jos până devin rutină.</p>`,
      demo: demoCheck },
    { id: 'ambusura', title: 'Ambușura și presiunea aerului', level: 1, minutes: 10,
      html: `<p><strong>Ambușura</strong> este felul în care buzele țin ancia. La oboi buzele fac o pernă rotundă în jurul ei:</p>
<ul><li>Spune „o”, ca și cum ai fluiera. Colțurile gurii vin <strong>spre centru</strong>, nu spre urechi (nu zâmbi).</li>
<li>Buzele acoperă puțin dinții, de sus și de jos; bărbia rămâne întinsă, plată.</li>
<li>Pune vârful anciei pe buza de jos și lasă doar <strong>2–3 mm</strong> de trestie în gură. Prea multă ancie = sunet strident și fals; prea puțină = sunet sufocat.</li>
<li><strong>Nu mușca.</strong> Ancia e ținută de buze, din toate părțile egal, ca de un șiret strâns la gura unui săculeț.</li></ul>
<h3>Aer puțin, presiune mare</h3>
<p>Deschiderea anciei e minusculă, așa că prin oboi trece <strong>foarte puțin aer</strong>, dar împins cu <strong>presiune mare</strong> din abdomen. Urmarea ciudată: la sfârșitul frazei încă ai plămânii plini de aer „stătut”. De aceea oboistul <strong>întâi expiră surplusul</strong>, apoi inspiră aer proaspăt.</p>
<p class="note">Dacă amețești sau simți presiune în cap, oprește-te, respiră normal un minut. La început cântă în reprize de 5–10 minute, cu pauze.</p>`,
      demo: longTone },
    { id: 'postura', title: 'Postura și poziția mâinilor', level: 1, minutes: 6,
      html: `<p>Stai drept, în picioare sau pe marginea scaunului, cu umerii lăsați. Adu <strong>oboiul la gură</strong>, nu capul la oboi. Instrumentul face un unghi de aproximativ <strong>40–45°</strong> cu trunchiul; coatele stau puțin depărtate de corp.</p>
<ul><li><strong>Mâna stângă sus</strong>, mâna dreaptă jos – la fel pentru stângaci.</li>
<li><strong>Degetul mare drept</strong> stă sub suportul de pe spate și poartă greutatea. Degetul mare stâng se sprijină pe lemn, lângă clapa I de octavă.</li>
<li>Degetele sunt <strong>rotunjite</strong>, ca și cum ai ține o minge mică, și acoperă clapele cu perniță, nu cu vârful. Clapele oboiului au un orificiu mic în mijloc: trebuie astupat complet.</li>
<li>Degetele ridicate rămân la 1–2 cm deasupra clapelor, nu zboară departe.</li></ul>`,
      demo: demoHands },
    { id: 'si-la-sol', title: 'Primele note: Si, La, Sol', level: 1, minutes: 12,
      html: `<p>Primele trei note folosesc doar mâna stângă. Mâna dreaptă ține instrumentul, cu degetele deasupra clapelor ei.</p>
<table><tr><th>Nota</th><th>Mâna stângă</th></tr><tr><td>Si4 (B)</td><td>degetul 1</td></tr><tr><td>La4 (A)</td><td>degetele 1 2</td></tr><tr><td>Sol4 (G)</td><td>degetele 1 2 3</td></tr></table>
<p>Ține fiecare notă 4 timpi, cu sunet drept. Coboară Si–La–Sol și urcă înapoi fără să muști ancia. Dacă nota „scârțâie” sau sare la octavă, de obicei un deget nu acoperă bine orificiul din clapă.</p>
<p>Când cele trei note ies sigur, cântă mica melodie de mai jos – cunoscută ca „Hot Cross Buns”, un cântec tradițional englezesc.</p>`,
      demo(el) { noteStrip(el, [71, 69, 67]); seqPlayer(el, 'B4 A4 G4:2 B4 A4 G4:2 G4:.5 G4:.5 G4:.5 G4:.5 A4:.5 A4:.5 A4:.5 A4:.5 B4 A4 G4:2', { bpm: 80, title: 'Prima melodie pe trei note' }); } },
    { id: 'atac', title: 'Atacul cu limba', level: 1, minutes: 10,
      html: `<p>Notele nu se pornesc cu „ha” din gât, ci cu <strong>limba</strong>. Vârful limbii atinge ușor <strong>vârful anciei</strong> (colțul lamei de jos) și îi închide deschiderea; aerul e deja sub presiune în spatele ei. Când retragi limba, ca la silaba <strong>„tu”</strong> sau <strong>„du”</strong>, nota pornește curat.</p>
<ul><li>Limba e un <strong>robinet</strong>, nu un ciocan: se mișcă puțin și repede. Aerul nu se oprește între note.</li>
<li>Nota se termină tot din aer (sau prin revenirea ușoară a limbii la staccato), nu prin strângerea buzelor.</li>
<li>Falca și buzele nu se mișcă deloc când articulezi. Verifică în oglindă.</li></ul>
<p>Exercițiu: pe Sol, patru pătrimi „tu-tu-tu-tu” la 72 BPM, apoi opt optimi. Repetă pe La și Si.</p>`,
      demo: demoTongue },
    { id: 'fa-diez-mi-re', title: 'Mâna dreaptă: Fa♯, Mi, Re', level: 1, minutes: 12,
      html: `<p>Păstrezi Sol-ul (stânga 1 2 3) și adaugi pe rând degetele mâinii drepte:</p>
<table><tr><th>Nota</th><th>Stânga</th><th>Dreapta</th></tr><tr><td>Fa♯4 (F♯)</td><td>1 2 3</td><td>1</td></tr><tr><td>Mi4 (E)</td><td>1 2 3</td><td>1 2</td></tr><tr><td>Re4 (D)</td><td>1 2 3</td><td>1 2 3</td></tr></table>
<p>Observă: cu un deget drept obții <strong>Fa♯</strong>, nu Fa. Fa natural are digitația lui, pe care o înveți peste două lecții.</p>
<p>Cu cât cobori, cu atât ambușura trebuie să fie mai <strong>relaxată</strong> și gâtul mai deschis (gândește „o”). Notele grave ies greu dacă strângi ancia sau dacă un singur deget lasă aer să scape.</p>`,
      demo(el) { noteStrip(el, [67, 66, 64, 62]); seqPlayer(el, 'D4 E4 F#4 G4 A4 B4:2 B4 A4 G4 F#4 E4 D4:2', { bpm: 76, title: 'Șase note, urcând și coborând' }); } },
    { id: 'do', title: 'Do grav și Do mediu', level: 2, minutes: 10,
      html: `<p>Două Do-uri, două lumi diferite:</p>
<ul><li><strong>Do4</strong> (Do central): toate cele șase degete <em>plus</em> <strong>clapa de Do</strong>, apăsată cu degetul mic drept. E una dintre cele mai grave note; cere aer cald, ambușură lejeră și degete care etanșează perfect.</li>
<li><strong>Do5</strong>: doar <strong>mijlociul stâng</strong> (degetul 2), mâna dreaptă liberă. Din Si (stânga 1) arătătorul se ridică și mijlociul coboară.</li></ul>
<p>Exersează trecerea Si4–Do5–Si4 (arătătorul și mijlociul stâng își schimbă locul) și apoi Re4–Do4–Re4 (doar degetul mic). Degetul mic drept trebuie să rămână rotunjit, deasupra clapelor lui.</p>
<p class="note">Lângă clapa de Do sunt clapele de Do♯ și Mi♭, tot pentru degetul mic drept. Le găsești în tabul „Digitații”.</p>`,
      demo(el) { noteStrip(el, [60, 62, 71, 72]); } },
    { id: 'fa', title: 'Fa: două digitații', level: 2, minutes: 10,
      html: `<p>Fa natural se poate lua în două feluri, iar un oboist le folosește pe amândouă:</p>
<ul><li><strong>Fa obișnuit</strong> (cu clapă): stânga 1 2 3, dreapta 1 2, iar <strong>inelarul drept</strong> apasă <strong>clapa de Fa</strong>, mica clapă de lângă orificiul lui. Inelarul stă deci pe clapă, nu pe orificiu. Este digitația cu sunetul cel mai curat.</li>
<li><strong>Fa „furculiță”</strong>: stânga 1 2 3, dreapta <strong>1 – 3</strong> (mijlociul ridicat). Se folosește când înainte sau după Fa vine o notă care are nevoie de inelarul drept pe orificiu – Re, Mi♭, Do, Do♯ – pentru că inelarul nu poate aluneca legat de pe clapă pe orificiu.</li></ul>
<p>Regulă simplă: <strong>Mi–Fa–Sol</strong> → Fa obișnuit; <strong>Re–Fa</strong> sau <strong>Fa–Re</strong> → furculiță. Pe unele oboaie de studiu furculița sună mai înfundat; atunci se adaugă clapa de Mi♭. Multe instrumente au și un „Fa din stânga” pentru degetul mic stâng – îl vei lucra cu profesorul.</p>`,
      demo(el) { noteStrip(el, [64, 65, 67, 62], { alts: true, title: 'Compară cele două Fa-uri' }); seqPlayer(el, 'C4 D4 E4 F4 G4 A4 B4 C5:2 C5 B4 A4 G4 F4 E4 D4 C4:2', { bpm: 72, title: 'Gama Do major (cu Fa obișnuit)' }); } },
    { id: 'half-hole', title: 'Half-hole și clapele de octavă', level: 2, minutes: 15,
      html: `<p>Peste Do5 digitațiile se repetă ca în octava de jos, dar oboiul trebuie „convins” să sară la octavă. Sunt trei mecanisme, fiecare pentru o zonă:</p>
<table><tr><th>Note</th><th>Mecanism</th><th>Cine îl face</th></tr>
<tr><td>Do♯5, Re5, Mi♭5</td><td><strong>half-hole</strong> (jumătate de orificiu)</td><td>arătătorul stâng</td></tr>
<tr><td>Mi5 – Sol♯5</td><td><strong>clapa I de octavă</strong></td><td>degetul mare stâng</td></tr>
<tr><td>La5 – Do6</td><td><strong>clapa II de octavă</strong></td><td>marginea arătătorului stâng</td></tr></table>
<p><strong>Half-hole:</strong> arătătorul stâng nu se ridică, ci se <strong>rostogolește în jos</strong> pe prelungirea clapei, descoperind orificiul mic din mijloc. Re5 = digitația de Re4 cu half-hole.</p>
<p><strong>Clapa I:</strong> la Mi5 arătătorul se rostogolește înapoi (acoperă tot) și în același moment degetul mare apasă clapa de octavă. Mi5 = Mi4 + clapa I.</p>
<p>Trecerea grea este <strong>Re5 ↔ Mi5</strong>: half-hole-ul se închide exact când apare degetul mare. Exerseaz-o rar, fără să miști încheietura.</p>
<p class="note">Nu strânge buzele ca să „urci”. Octava vine din mecanism și dintr-un aer mai rapid, nu din mușcat.</p>`,
      demo(el) { noteStrip(el, [62, 74, 64, 76, 67, 79], { title: 'Aceeași digitație, o octavă mai sus' }); seqPlayer(el, 'C5 D5 E5 D5 C5 D5 E5 D5 C5:2', { bpm: 66, title: 'Trecerea Do5 – Re5 – Mi5' }); } },
    { id: 'game', title: 'Gamele Sol major, Re major și Do major', level: 2, minutes: 15,
      html: `<p>Gamele leagă tot ce ai învățat. Cântă-le zilnic, rar, cu sunet egal pe toate treptele, întâi legato (o singură respirație la urcare), apoi cu fiecare notă atacată cu limba.</p>
<ul><li><strong>Sol major</strong> (un diez: Fa♯) – Sol4 până la Sol5. Trece prin toate cele trei zone: Do5, Re5 cu half-hole, Mi5–Sol5 cu clapa I de octavă.</li>
<li><strong>Re major</strong> (doi diezi: Fa♯, Do♯) – Re4 până la Re5. Do♯5 și Re5 se iau cu half-hole; Do♯5 mai cere și clapa de Do♯ la degetul mic drept.</li>
<li><strong>Do major</strong> (fără alterații) – Do4 până la Do5, cu Fa obișnuit.</li></ul>
<p>Ascultă intonația: la oboi Do♯5 și Re5 tind să fie puțin joase și „moi”, iar Mi5–Sol5 cu prea multă presiune a buzelor urcă.</p>`,
      demo(el) {
        seqPlayer(el, 'G4 A4 B4 C5 D5 E5 F#5 G5:2 G5 F#5 E5 D5 C5 B4 A4 G4:2', { bpm: 72, title: 'Sol major' });
        seqPlayer(el, 'D4 E4 F#4 G4 A4 B4 C#5 D5:2 D5 C#5 B4 A4 G4 F#4 E4 D4:2', { bpm: 72, title: 'Re major' });
        seqPlayer(el, 'C4 D4 E4 F4 G4 A4 B4 C5:2 C5 B4 A4 G4 F4 E4 D4 C4:2', { bpm: 72, title: 'Do major' });
      } },
    { id: 'la-acord', title: 'La-ul de acord', level: 2, minutes: 8,
      html: `<p>Înaintea unui concert, <strong>oboiul dă La-ul</strong> după care se acordează toată orchestra. Motivele: sunetul lui pătrunzător se aude limpede prin tot ansamblul, iar înălțimea lui e stabilă – un oboi nu poate fi lungit sau scurtat ca alte instrumente, intonația ține mai ales de ancie.</p>
<ul><li>Nota este <strong>La4</strong>: mâna stângă, degetele 1 2.</li>
<li>Standardul internațional este <strong>La = 440 Hz</strong>; multe orchestre europene, inclusiv din România, acordează la <strong>442 Hz</strong>. Diferența e de numai 8 cenți, dar se aude.</li>
<li>Oboistul verifică La-ul cu acordorul, apoi îl ține lung, drept, <strong>fără vibrato</strong> și fără să-l „împingă”.</li></ul>
<p>Când două sunete sunt aproape la fel de înalte, se aud <strong>bătăi</strong> – o unduire a volumului. Cu cât bătăile sunt mai rare, cu atât ești mai aproape. Antrenează-ți urechea mai jos.</p>
<p class="note">Dacă La-ul tău e mereu jos: ancia e prea veche sau prea trasă afară, ori aerul e prea leneș. Dacă e mereu sus: muști ancia sau ai prea multă trestie în gură.</p>`,
      demo: tuneGame },
    { id: 'piesa', title: 'Prima piesă: Odă bucuriei', level: 2, minutes: 15,
      html: `<p>Tema din finalul Simfoniei a IX-a de <strong>Ludwig van Beethoven</strong> (1824) merge aproape numai treaptă cu treaptă. O cântăm în Re major, între Re4 și La4 – exact notele mâinii drepte plus Sol și La.</p>
<ol><li>Spune ritmul pe „tu”, bătând timpii: pătrimi egale, cu o pătrime cu punct + optime la sfârșitul fiecărui rând.</li>
<li>Cântă primele patru măsuri rar (60–70 BPM), respirând după nota lungă.</li>
<li>Adaugă al doilea rând, care diferă doar la ultimele trei note.</li>
<li>Ridică tempoul treptat până la 96–100 BPM.</li></ol>
<p>Respiră la jumătate: dă afară aerul rămas, apoi inspiră scurt pe gură, pe la colțurile buzelor, fără să scoți ancia.</p>`,
      demo(el) { seqPlayer(el, PIECES[0].s, { bpm: 84, title: 'Odă bucuriei – în Re major', hint: 'Atinge orice notă ca să-i vezi digitația. Alte piese găsești în tabul „Piese”.' }); } },
    { id: 'acut', title: 'Registrul acut: La5–Do6 și clapa II de octavă', level: 3, minutes: 12,
      html: `<p>De la <strong>La5</strong> în sus intră în joc <strong>clapa II de octavă</strong>, clapa laterală de pe corpul superior. O apeși cu <strong>marginea arătătorului stâng</strong>, aproape de încheietura degetului, printr-o mică rotire a mâinii – vârful arătătorului rămâne pe clapa lui.</p>
<table><tr><th>Nota</th><th>Digitație</th></tr><tr><td>La5</td><td>clapa II + stânga 1 2</td></tr><tr><td>Si♭5</td><td>clapa II + stânga 1 | dreapta 1</td></tr><tr><td>Si5</td><td>clapa II + stânga 1</td></tr><tr><td>Do6</td><td>clapa II + stânga 1 | dreapta 1</td></tr></table>
<p>Sunt aceleași digitații ca la La4–Do5, cu clapa II. Pe oboaiele cu sistem semiautomat (cele mai multe) degetul mare poate rămâne pe clapa I când apeși clapa II.</p>
<ul><li>Aerul devine <strong>mai rapid și mai concentrat</strong>, dar buzele nu strâng. Gândește vocala „i”.</li>
<li>Trecerea <strong>Sol5 ↔ La5</strong> schimbă clapa de octavă: exerseaz-o legat, foarte rar.</li>
<li>Peste Do6 digitațiile devin speciale și diferă între instrumente – cu profesorul.</li></ul>`,
      demo(el) { noteStrip(el, [79, 81, 82, 83, 84]); seqPlayer(el, 'G4 A4 B4 C5 D5 E5 F#5 G5 A5 B5 C6:2 C6 B5 A5 G5 F#5 E5 D5 C5 B4 A4 G4:2', { bpm: 72, title: 'Sol major prelungit până la Do6', legato: true }); } },
  ];

  S.register({
    id: 'oboi', name: 'Oboi', family: 'Suflători',
    tagline: 'Ancie dublă, timbru pătrunzător – instrumentul care dă La-ul orchestrei.',
    intro: 'Instrument de suflat din lemn cu ancie dublă și tub conic, în Do. Înveți ancia, ambușura, respirația și digitațiile de la Do4 la Do6, cu un oboi virtual pe care îl poți cânta în pagină.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'digitatii', label: 'Digitații', render: tableTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: piecesTab },
    ],
  });
})();
