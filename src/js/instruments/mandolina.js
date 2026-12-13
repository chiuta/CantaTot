/* SPDX-License-Identifier: Apache-2.0 */
/* Mandolină — modul de instrument pentru „Școala de instrumente”. De sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  const OPEN = [55, 62, 69, 76];                       // Sol3 Re4 La4 Mi5 (G3 D4 A4 E5)
  const CN = ['Sol', 'Re', 'La', 'Mi'];                // numele corurilor, de la cel gros la cel subțire
  const CL = ['G', 'D', 'A', 'E'];
  const ro = (m) => M.ro(m);
  const full = (m) => ro(m) + ' (' + M.name(m) + ')';

  // frets/fingers în ordinea corurilor Sol-Re-La-Mi
  const CHORDS = [
    { id: 'G', short: 'Sol', ro: 'Sol major', root: 7, type: 'maj', frets: [0, 0, 2, 3], fingers: [0, 0, 1, 2] },
    { id: 'C', short: 'Do', ro: 'Do major', root: 0, type: 'maj', frets: [0, 2, 3, 0], fingers: [0, 1, 2, 0] },
    { id: 'D', short: 'Re', ro: 'Re major', root: 2, type: 'maj', frets: [2, 0, 0, 2], fingers: [1, 0, 0, 2] },
    { id: 'A', short: 'La', ro: 'La major', root: 9, type: 'maj', frets: [2, 2, 4, 0], fingers: [1, 1, 3, 0] },
    { id: 'Em', short: 'Mi m', ro: 'Mi minor', root: 4, type: 'min', frets: [0, 2, 2, 0], fingers: [0, 1, 2, 0] },
    { id: 'Am', short: 'La m', ro: 'La minor', root: 9, type: 'min', frets: [2, 2, 3, 0], fingers: [1, 1, 2, 0] },
    { id: 'E', short: 'Mi', ro: 'Mi major', root: 4, type: 'maj', frets: [1, 2, 2, 0], fingers: [1, 2, 3, 0] },
    { id: 'F', flat: true, short: 'Fa', ro: 'Fa major', root: 5, type: 'maj', frets: [5, 3, 0, 1], fingers: [4, 2, 0, 1] },
    { id: 'Bb', flat: true, short: 'Si♭', ro: 'Si bemol major', root: 10, type: 'maj', frets: [3, 0, 1, 1], fingers: [3, 0, 1, 1] },
    { id: 'Dm', flat: true, short: 'Re m', ro: 'Re minor', root: 2, type: 'min', frets: [2, 0, 0, 1], fingers: [2, 0, 0, 1] },
    { id: 'Gm', flat: true, short: 'Sol m', ro: 'Sol minor', root: 7, type: 'min', frets: [0, 0, 1, 3], fingers: [0, 0, 1, 3] },
    { id: 'Bm', short: 'Si m', ro: 'Si minor', root: 11, type: 'min', frets: [4, 0, 2, 2], fingers: [3, 0, 1, 1] },
    { id: 'Cm', flat: true, short: 'Do m', ro: 'Do minor', root: 0, type: 'min', frets: [0, 1, 3, 3], fingers: [0, 1, 3, 4] },
    { id: 'F#m', short: 'Fa♯ m', ro: 'Fa diez minor', root: 6, type: 'min', frets: [2, 4, 4, 2], fingers: [1, 2, 3, 1] },
    { id: 'G7', flat: true, short: 'Sol7', ro: 'Sol septimă', root: 7, type: '7', frets: [0, 0, 2, 1], fingers: [0, 0, 2, 1] },
    { id: 'D7', short: 'Re7', ro: 'Re septimă', root: 2, type: '7', frets: [2, 0, 3, 2], fingers: [1, 0, 3, 2] },
    { id: 'A7', short: 'La7', ro: 'La septimă', root: 9, type: '7', frets: [2, 2, 4, 3], fingers: [1, 1, 3, 2] },
    { id: 'E7', short: 'Mi7', ro: 'Mi septimă', root: 4, type: '7', frets: [1, 0, 2, 0], fingers: [1, 0, 2, 0] },
    { id: 'C7', flat: true, short: 'Do7', ro: 'Do septimă', root: 0, type: '7', frets: [3, 2, 3, 0], fingers: [2, 1, 3, 0] },
    { id: 'B7', short: 'Si7', ro: 'Si septimă', root: 11, type: '7', frets: [2, 1, 2, 2], fingers: [2, 1, 3, 4] },
  ];
  const chord = (id) => CHORDS.find((c) => c.id === id);
  const TYPE = { maj: 'Majore', min: 'Minore', 7: 'De septimă' };

  // Piese: jetoane „<cor><tastă>[:bătăi]”, cor = g d a e; durata implicită 1 bătaie
  const SONGS = [
    { id: 'oda', title: 'Odă bucuriei', by: 'L. van Beethoven, Simfonia a IX-a (1824)', key: 'Re major', bpm: 96, beats: 4,
      src: 'd4 d4 d5 a0 a0 d5 d4 d2 d0 d0 d2 d4 d4:1.5 d2:.5 d2:2 ' +
           'd4 d4 d5 a0 a0 d5 d4 d2 d0 d0 d2 d4 d2:1.5 d0:.5 d0:2 ' +
           'd2 d2 d4 d0 d2 d4:.5 d5:.5 d4 d0 d2 d4:.5 d5:.5 d4 d2 d0 d2 g2:2 ' +
           'd4 d4 d5 a0 a0 d5 d4 d2 d0 d0 d2 d4 d2:1.5 d0:.5 d0:2' },
    { id: 'frere', title: 'Frère Jacques (Frate Ioane)', by: 'canon tradițional francez', key: 'Sol major', bpm: 104, beats: 4,
      src: 'd5 a0 a2 d5 d5 a0 a2 d5 a2 a3 a5:2 a2 a3 a5:2 ' +
           'a5:.5 e0:.5 a5:.5 a3:.5 a2 d5 a5:.5 e0:.5 a5:.5 a3:.5 a2 d5 d5 d0 d5:2 d5 d0 d5:2' },
    { id: 'stea', title: 'Ah! vous dirai-je, maman (Stea, steluță)', by: 'melodie tradițională franceză, sec. XVIII', key: 'Re major', bpm: 100, beats: 4,
      src: 'd0 d0 a0 a0 a2 a2 a0:2 d5 d5 d4 d4 d2 d2 d0:2 ' +
           'a0 a0 d5 d5 d4 d4 d2:2 a0 a0 d5 d5 d4 d4 d2:2 ' +
           'd0 d0 a0 a0 a2 a2 a0:2 d5 d5 d4 d4 d2 d2 d0:2' },
    { id: 'clair', title: 'Au clair de la lune', by: 'cântec tradițional francez, sec. XVIII', key: 'Sol major', bpm: 100, beats: 4,
      src: 'd5 d5 d5 a0 a2:2 a0:2 d5 a2 a0 a0 d5:4 d5 d5 d5 a0 a2:2 a0:2 d5 a2 a0 a0 d5:4 ' +
           'a0 a0 a0 a0 d2:2 d2:2 a0 d5 d4 d2 d0:4 d5 d5 d5 a0 a2:2 a0:2 d5 a2 a0 a0 d5:4' },
  ];
  function parseSong(src) {
    let t = 0;
    return src.trim().split(/\s+/).map((tok) => {
      const m = /^([gdae])(\d+)(?::([\d.]+))?$/.exec(tok);
      const s = 'gdae'.indexOf(m[1]), f = +m[2], d = m[3] ? +m[3] : 1, n = { s, f, t, d, midi: OPEN[s] + f };
      t += d; return n;
    });
  }
  const song = (id) => SONGS.find((x) => x.id === id);

  /* ================= sunet ================= */
  // Coardă ciupită (Karplus-Strong, ca S.audio.pluck), dar cu bufferul redat la rata exactă,
  // ca cele două corzi ale unui cor să fie dezacordate cu exact câțiva cenți.
  const bufs = new Map();
  let busNode = null, busCtx = null, tremRate = 13;
  const voices = [], trems = new Set(), last = [null, null, null, null];
  function bus() {
    const c = A.ctx();
    if (busCtx !== c) {
      busCtx = c; busNode = c.createGain();
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 170;
      const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 3200; pk.gain.value = 4; pk.Q.value = 0.8;
      busNode.connect(hp); hp.connect(pk); pk.connect(A.out);
    }
    return busNode;
  }
  function ksBuf(N, f) {
    let b = bufs.get(N);
    if (b) return b;
    const c = A.ctx(), sr = c.sampleRate, len = Math.floor(sr * (f > 600 ? 1.0 : 1.5));
    b = c.createBuffer(1, len, sr);
    const d = b.getChannelData(0), raw = new Float32Array(N), line = new Float32Array(N);
    let prev = 0;
    for (let i = 0; i < N; i++) { prev += 0.92 * (Math.random() * 2 - 1 - prev); raw[i] = prev; }
    const off = Math.max(1, Math.floor(N / 6));       // pana lovește aproape de căluș: timbru subțire, luminos
    let peak = 0;
    for (let i = 0; i < N; i++) { line[i] = raw[i] - 0.6 * raw[(i + N - off) % N]; peak = Math.max(peak, Math.abs(line[i])); }
    for (let i = 0; i < N; i++) line[i] /= peak || 1;
    const decay = 0.9955 + Math.min(0.002, f / 600000);
    let p = 0;
    for (let i = 0; i < len; i++) { const q = (p + 1) % N; d[i] = line[p]; line[p] = (line[p] + line[q]) * 0.5 * decay; p = q; }
    const fade = Math.min(3000, len);
    for (let i = 0; i < fade; i++) d[len - 1 - i] *= i / fade;
    bufs.set(N, b);
    return b;
  }
  function voice(freq, cents, when, gain, phase) {
    const c = A.ctx(), sr = c.sampleRate, N = Math.max(8, Math.round(sr / freq));
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = ksBuf(N, freq);
    src.playbackRate.value = (freq * N / sr) * Math.pow(2, cents / 1200);
    g.gain.value = gain; src.connect(g); g.connect(bus());
    src.start(when, phase ? (N * 3.37) / sr : 0);
    return { stop(at) { const s = Math.max(at || 0, c.currentTime); try { g.gain.setTargetAtTime(0, s, 0.015); src.stop(s + 0.12); } catch (e) {} } };
  }
  // Un cor = două corzi la unison, ușor dezacordate. o: when, gain, up, cents [a, b]
  function course(midi, o = {}) {
    const c = A.ctx(), when = Math.max(o.when || 0, c.currentTime), f = M.freq(midi);
    const cents = o.cents || [-3, 3.5], g = (o.gain == null ? 0.8 : o.gain) * (o.up ? 0.82 : 1) * 0.42;
    const a = voice(f, cents[0], when + (o.up ? 0.006 : 0), g, false);
    const b = voice(f, cents[1], when + (o.up ? 0 : 0.006), g, true);
    const v = { stop(at) { a.stop(at); b.stop(at); } };
    voices.push(v); if (voices.length > 260) voices.splice(0, 100);
    return v;
  }
  function playNote(s, f, o = {}) {
    const when = Math.max(o.when || 0, A.now());
    if (last[s]) last[s].stop(when);
    return (last[s] = course(OPEN[s] + f, Object.assign({}, o, { when })));
  }
  function strum(frets, up, o = {}) {
    const t = Math.max(o.when || 0, A.now()), order = up ? [3, 2, 1, 0] : [0, 1, 2, 3];
    let k = 0;
    order.forEach((s) => { if (frets[s] == null) return; playNote(s, frets[s], { when: t + k * (o.spread || 0.016), gain: (o.gain || 0.7), up }); k++; });
  }
  function tremolo(s, f, o = {}) {
    let i = 0, next = A.now() + 0.01, alive = true;
    const tick = () => {
      const now = A.now(); if (next < now) next = now;
      while (alive && next < now + 0.1) {
        playNote(s, f, { when: next, gain: (o.gain || 0.75) * (i % 2 ? 0.85 : 1), up: i % 2 === 1 });
        next += (1 / tremRate) * (1 + (Math.random() - 0.5) * 0.05); i++;
      }
    };
    const id = setInterval(tick, 25);
    const t = { stop() { if (!alive) return; alive = false; clearInterval(id); trems.delete(t); } };
    trems.add(t); S.onLeave(stopAll); tick();
    return t;
  }
  function tremoloFor(s, f, when, dur, rate) {
    const n = Math.max(2, Math.round(dur * (rate || tremRate)));
    for (let i = 0; i < n; i++) playNote(s, f, { when: when + (i * dur) / n, gain: 0.7 * (i % 2 ? 0.85 : 1), up: i % 2 === 1 });
  }
  function stopAll() {
    [...trems].forEach((t) => t.stop());
    if (!busCtx) return;
    voices.splice(0).forEach((v) => v.stop());
  }

  /* ================= stil ================= */
  if (!document.getElementById('mandolina-style')) {
    const st = document.createElement('style'); st.id = 'mandolina-style';
    st.textContent = `
.mandolina-fb{display:grid;grid-template-columns:40px 46px repeat(var(--n),50px);width:max-content;user-select:none;-webkit-user-select:none}
.mandolina-fb.small{grid-template-columns:40px 42px repeat(var(--n),44px)}
.mandolina-fnum{font:600 .75rem var(--font-body);color:#9db0aa;text-align:center;padding-bottom:6px;font-variant-numeric:tabular-nums}
.mandolina-fnum.mk{color:#e0a443}
.mandolina-fnum.mk::after{content:"";display:block;width:5px;height:5px;border-radius:50%;background:#e0a443;margin:2px auto 0}
.mandolina-slabel{font:700 .8rem var(--font-body);color:#d9e2dd;display:flex;align-items:center}
.mandolina-cell{position:relative;height:44px;border:0;border-right:2px solid #aab3ae;background:#2b1e15;cursor:pointer;padding:0;touch-action:pan-x;display:grid;place-items:center;color:#14201e}
.mandolina-cell.open{background:#101a18;border-right:5px solid #e8e2cf}
.mandolina-cell::before{content:"";position:absolute;left:0;right:-2px;top:50%;height:5px;margin-top:-3px;border-top:1.5px solid #d9e2dd;border-bottom:1.5px solid #d9e2dd;pointer-events:none}
.mandolina-cell.open::before{right:-5px}
.mandolina-cell.c0::before,.mandolina-cell.c1::before{border-color:#e0a443}
.mandolina-cell.c0::before{border-width:2px;height:7px;margin-top:-4px}
.mandolina-cell:hover{background:#3a2a1e}
.mandolina-cell.open:hover{background:#1a2826}
.mandolina-cell:focus-visible{outline:3px solid #e0a443;outline-offset:-3px;z-index:2}
.mandolina-dot{position:relative;z-index:1;min-width:28px;height:28px;padding:0 3px;border-radius:14px;display:none;place-items:center;font:700 .72rem var(--font-body);background:#d9e2dd;color:#14201e;pointer-events:none;white-space:nowrap}
.mandolina-dot.show{display:grid}
.mandolina-dot.ghost{background:rgba(20,32,30,.82);color:#9db0aa;font-weight:600}
.mandolina-dot.root{background:#e0a443}
.mandolina-dot.good{background:#5fc391}
.mandolina-dot.bad{background:#ef7d70}
.mandolina-dot.now{background:#fff;box-shadow:0 0 0 4px rgba(224,164,67,.7)}
.mandolina-cell.hit{animation:mandolina-hit .25s}
@keyframes mandolina-hit{from{background:#8a6a2c}to{background:#2b1e15}}
.mandolina-status{min-height:1.5em;font-weight:600}
.mandolina-chord{display:block;color:var(--ink)}
.stage .mandolina-chord{color:#e9efe9}
.mandolina-chord .fin{fill:var(--surface);font:700 10px var(--font-body)}
.stage .mandolina-chord .fin{fill:#14201e}
.mandolina-chord .lab{fill:currentColor;opacity:.7;font:600 9.5px var(--font-body)}
.mandolina-chordcard{align-items:center;text-align:center;gap:6px}
.mandolina-chordcard h3{font-size:1.05rem}
.mandolina-chordcard.active{border-color:var(--brass);box-shadow:0 0 0 2px var(--brass)}
.mandolina-chords{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.mandolina-mini{display:flex;flex-wrap:wrap;gap:12px}
.mandolina-mini>div{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 12px;border:1px solid var(--stage-line);border-radius:10px;min-width:132px}
.mandolina-mini>div.active{border-color:#e0a443;background:#3a2e17}
.mandolina-tab{display:flex;flex-direction:column;gap:6px;color:var(--ink)}
.mandolina-tab svg{display:block;max-width:none}
.mandolina-tab .ln{stroke:var(--muted);stroke-width:1}
.mandolina-tab .bar{stroke:var(--ink);stroke-width:1.5}
.mandolina-tab .sl{fill:var(--muted);font:600 10px var(--font-body)}
.mandolina-tab .nt{cursor:pointer}
.mandolina-tab .nt rect{fill:var(--surface);stroke:transparent;stroke-width:1.5}
.mandolina-tab .nt text{fill:var(--ink);font:700 13px var(--font-body);font-variant-numeric:tabular-nums}
.mandolina-tab .nt.on rect{fill:var(--brass-soft);stroke:var(--brass)}
.mandolina-tab .nm{fill:var(--muted);font:500 9px var(--font-body)}
.mandolina-tab .tr{stroke:var(--brass);stroke-width:1.6;fill:none}
.mandolina-arrows{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;max-width:440px}
.mandolina-arrows span{display:grid;place-items:center;height:54px;border:1px solid var(--stage-line);border-radius:8px;font:700 1.3rem var(--font-body);color:#9db0aa;line-height:1}
.mandolina-arrows span small{font-size:.7rem;font-weight:600}
.mandolina-arrows span.on{background:#e0a443;color:#14201e;border-color:#e0a443}
.mandolina-parts{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;align-items:center}
.mandolina-parts svg{width:100%;height:auto}
.mandolina-parts [data-p]{transition:opacity .15s}
.mandolina-parts svg.sel [data-p]{opacity:.35}
.mandolina-parts svg.sel [data-p].on{opacity:1}
.mandolina-tune{display:grid;grid-template-columns:auto minmax(90px,1fr) auto;gap:10px;align-items:center}
.mandolina-tune input{width:100%;min-height:40px}
.mandolina-big{font:800 1.5rem var(--font-display)}
.mandolina-beats{display:flex;gap:8px}
.mandolina-beats i{width:16px;height:16px;border-radius:50%;border:2px solid #9db0aa}
.mandolina-beats i.on{background:#e0a443;border-color:#e0a443}
.mandolina-hold{min-height:56px;touch-action:none;user-select:none;-webkit-user-select:none}
.stage .btn.mandolina-hold.on{background:#e0a443;color:#14201e;border-color:#e0a443}
@media (max-width:640px){.mandolina-parts{grid-template-columns:minmax(0,1fr)}}
`;
    document.head.append(st);
  }

  /* ================= componente ================= */
  const MARKERS = [5, 7, 10, 12];
  function fretboard(o = {}) {
    const n = o.frets || 12, cells = [[], [], [], []], marks = [[], [], [], []];
    let names = false;
    const grid = h('div.mandolina-fb' + (o.small ? '.small' : ''), { role: 'group', 'aria-label': 'Griful mandolinei' });
    grid.style.setProperty('--n', n);
    grid.append(h('span'));
    for (let f = 0; f <= n; f++) grid.append(h('span.mandolina-fnum' + (MARKERS.includes(f) ? '.mk' : ''), f === 0 ? 'liber' : String(f)));
    for (let s = 3; s >= 0; s--) {
      grid.append(h('span.mandolina-slabel', CN[s]));
      for (let f = 0; f <= n; f++) {
        const dot = h('span.mandolina-dot');
        const b = h('button.mandolina-cell.c' + s + (f === 0 ? '.open' : ''), { type: 'button', 'aria-label': 'Corul ' + CN[s] + ', ' + (f ? 'tasta ' + f : 'liber') + ': ' + ro(OPEN[s] + f) }, dot);
        let held = false;
        const up = () => { if (!held) return; held = false; if (o.onUp) o.onUp(s, f); };
        b.addEventListener('pointerdown', (e) => { if (e.button > 0) return; held = true; api.flash(s, f); if (o.onDown) o.onDown(s, f); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, up));
        b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); held = true; api.flash(s, f); if (o.onDown) o.onDown(s, f); } });
        b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
        b.addEventListener('blur', up);
        b.addEventListener('contextmenu', (e) => e.preventDefault());
        cells[s][f] = b; b._dot = dot; grid.append(b);
      }
    }
    function draw(s, f) {
      const d = cells[s][f]._dot, mk = marks[s][f];
      if (mk) { d.className = 'mandolina-dot show ' + (mk.cls || ''); d.textContent = mk.text == null ? ro(OPEN[s] + f) : mk.text; }
      else if (names) { d.className = 'mandolina-dot show ghost'; d.textContent = ro(OPEN[s] + f); }
      else { d.className = 'mandolina-dot'; d.textContent = ''; }
    }
    const api = {
      el: h('div.scroll-x', grid), frets: n,
      set(s, f, mk) { if (f > n) return; marks[s][f] = mk || null; draw(s, f); },
      clear() { for (let s = 0; s < 4; s++) for (let f = 0; f <= n; f++) if (marks[s][f]) { marks[s][f] = null; draw(s, f); } },
      names(v) { names = v; for (let s = 0; s < 4; s++) for (let f = 0; f <= n; f++) draw(s, f); },
      flash(s, f) { if (f > n) return; const c = cells[s][f]; c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); },
    };
    return api;
  }

  function chordSvg(ch, scale) {
    const k = scale || 1, x = (s) => 26 + s * 24, top = 30, fh = 22;
    const mx = Math.max(...ch.frets.filter((f) => f != null)), pos = ch.frets.filter((f) => f > 0);
    const base = mx > 5 ? Math.min(...pos) : 1;
    let g = '';
    for (let i = 0; i <= 5; i++) g += `<line x1="${x(0) - 3}" x2="${x(3) + 3}" y1="${top + i * fh}" y2="${top + i * fh}" stroke="currentColor" stroke-width="${i === 0 && base === 1 ? 4 : 1}" opacity="${i === 0 && base === 1 ? 1 : 0.55}"/>`;
    if (base > 1) g += `<text class="lab" x="4" y="${top + fh * 0.5 + 3}">${base}</text>`;
    for (let s = 0; s < 4; s++) {
      g += `<line x1="${x(s) - 1.7}" x2="${x(s) - 1.7}" y1="${top}" y2="${top + 5 * fh}" stroke="currentColor" stroke-width="1"/><line x1="${x(s) + 1.7}" x2="${x(s) + 1.7}" y1="${top}" y2="${top + 5 * fh}" stroke="currentColor" stroke-width="1"/>`;
      const f = ch.frets[s];
      if (f == null) g += `<text class="lab" x="${x(s)}" y="${top - 8}" text-anchor="middle">×</text>`;
      else if (f === 0) g += `<circle cx="${x(s)}" cy="${top - 11}" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
      else {
        const y = top + (f - base + 0.5) * fh;
        g += `<circle cx="${x(s)}" cy="${y}" r="8.5" fill="currentColor"/><text class="fin" x="${x(s)}" y="${y + 3.6}" text-anchor="middle">${ch.fingers[s] || ''}</text>`;
      }
      g += `<text class="lab" x="${x(s)}" y="${top + 5 * fh + 15}" text-anchor="middle">${CN[s]}</text>`;
    }
    const lab = ch.ro + ': ' + ch.frets.map((f, s) => CN[s] + ' ' + (f ? 'tasta ' + f : 'liber')).join(', ');
    return `<svg class="mandolina-chord" role="img" aria-label="${lab}" viewBox="0 0 124 162" width="${124 * k}" height="${162 * k}">${g}</svg>`;
  }
  const FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const chordNotes = (ch) => ch.frets.map((f, s) => (ch.flat ? FLAT[(OPEN[s] + f) % 12] : ro(OPEN[s] + f))).join(' · ');
  const chordCode = (ch) => ch.frets.join('-');

  function toggleBtn(label, on, fn) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(!!on), onclick: () => { on = !on; b.setAttribute('aria-pressed', String(on)); fn(on); } }, label);
    return b;
  }
  // grup de butoane cu o singură selecție
  function choice(items, cur, fn) {
    const row = h('div.row', { role: 'group' });
    items.forEach(([val, label]) => row.append(h('button.btn', { type: 'button', 'aria-pressed': String(val === cur), 'data-v': String(val), onclick: () => { [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(val)))); fn(val); } }, label)));
    return row;
  }
  function holdBtn(label, start, stop) {
    let on = false;
    const dn = () => { if (on) return; on = true; b.classList.add('on'); start(); };
    const up = () => { if (!on) return; on = false; b.classList.remove('on'); stop(); };
    const b = h('button.btn.mandolina-hold', {
      type: 'button',
      onpointerdown: (e) => { if (e.button > 0) return; try { b.setPointerCapture(e.pointerId); } catch (err) {} dn(); },
      onpointerup: up, onpointercancel: up, onlostpointercapture: up, onblur: up,
      onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); dn(); } },
      onkeyup: (e) => { if (e.key === ' ' || e.key === 'Enter') up(); },
      oncontextmenu: (e) => e.preventDefault(),
    }, label);
    return b;
  }
  function range(label, min, max, val, fmt, fn, step) {
    const out = h('span.num', fmt(val));
    const inp = h('input', { type: 'range', min, max, step: step || 1, value: val, 'aria-label': label, oninput: () => { out.textContent = fmt(+inp.value); fn(+inp.value); } });
    return h('label.field', { style: { minWidth: '150px', flex: '1 1 150px', maxWidth: '260px' } }, h('span', label + ': ', out), inp);
  }

  /* ---------- tabulatură redabilă ---------- */
  function tabPlayer(sg, o = {}) {
    const notes = sg.notes || (sg.notes = parseSong(sg.src)), beats = sg.beats || 4;
    const total = notes.reduce((m, n) => Math.max(m, n.t + n.d), 0), bars = Math.ceil(total / beats - 1e-6);
    const bw = 30, mw = beats * bw + 14;
    let bpm = S.store.get('mandolina.bpm.' + sg.id, sg.bpm), trem = o.trem !== false, timers = [], playing = false, perRow = 0, els = [];
    const wrap = h('div.mandolina-tab'), info = h('p.small.muted.mandolina-status', 'Apasă pe orice cifră ca să auzi nota.');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, '▶ Redă');
    function render() {
      const w = wrap.clientWidth || 600, pr = Math.max(1, Math.min(4, Math.floor((w - 30) / mw)));
      if (pr === perRow) return; perRow = pr;
      let out = '';
      for (let r = 0; r * pr < bars; r++) {
        const nb = Math.min(pr, bars - r * pr), W = 28 + nb * mw + 2;
        let g = '';
        for (let s = 0; s < 4; s++) { const y = 24 + (3 - s) * 14; g += `<line class="ln" x1="26" x2="${W - 2}" y1="${y}" y2="${y}"/><text class="sl" x="0" y="${y + 3.5}">${CN[s]}</text>`; }
        for (let b = 0; b <= nb; b++) g += `<line class="bar" x1="${27 + b * mw}" x2="${27 + b * mw}" y1="24" y2="66"/>`;
        notes.forEach((n, i) => {
          const bar = Math.floor(n.t / beats + 1e-6);
          if (bar < r * pr || bar >= r * pr + nb) return;
          const x = 27 + (bar - r * pr) * mw + 15 + (n.t - bar * beats) * bw, y = 24 + (3 - n.s) * 14;
          if (trem && n.d >= 2) g += `<path class="tr" d="M${x - 5} 14l10 -3M${x - 5} 10l10 -3M${x - 5} 6l10 -3"/>`;
          g += `<g class="nt" data-i="${i}"><rect x="${x - 8}" y="${y - 7.5}" width="16" height="15" rx="3"/><text x="${x}" y="${y + 4.5}" text-anchor="middle">${n.f}</text></g>`;
          g += `<text class="nm" x="${x}" y="82" text-anchor="middle">${ro(n.midi)}</text>`;
        });
        out += `<svg viewBox="0 0 ${W} 88" width="${W}" height="88" role="img" aria-label="Tabulatură, rândul ${r + 1}">${g}</svg>`;
      }
      wrap.innerHTML = out; els = [];
      wrap.querySelectorAll('.nt').forEach((el) => { els[+el.dataset.i] = el; });
    }
    wrap.addEventListener('click', (e) => {
      const el = e.target.closest && e.target.closest('.nt'); if (!el) return;
      const n = notes[+el.dataset.i]; playNote(n.s, n.f); S.onLeave(stopAll); hl(+el.dataset.i);
      info.textContent = 'Linia ' + CN[n.s] + ', cifra ' + n.f + ' → ' + (n.f ? 'tasta ' + n.f : 'cor liber') + ' = ' + full(n.midi) + ', ' + durName(n.d) + '.';
    });
    const durName = (d) => (d === 1 ? 'o bătaie' : d === 0.5 ? 'jumătate de bătaie' : d === 1.5 ? 'o bătaie și jumătate' : d + ' bătăi');
    function hl(i) { els.forEach((e, k) => e && e.classList.toggle('on', k === i)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function stop() { clearTimers(); if (playing) stopAll(); playing = false; btn.textContent = '▶ Redă'; hl(-1); }
    function play() {
      stop(); playing = true; btn.textContent = '■ Oprește'; S.onLeave(stop);
      const t0 = A.now() + 0.15, spb = 60 / bpm;
      notes.forEach((n, i) => {
        const when = t0 + n.t * spb;
        if (trem && n.d >= 2) tremoloFor(n.s, n.f, when, n.d * spb * 0.97, Math.max(10, Math.min(14, 8 / spb / 1))); else playNote(n.s, n.f, { when, gain: 0.85 });
        timers.push(setTimeout(() => { hl(i); const e = els[i]; if (e && o.follow !== false) { const r = e.getBoundingClientRect(); if (r.bottom > window.innerHeight || r.top < 60) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, (when - A.now()) * 1000));
      });
      timers.push(setTimeout(stop, (t0 + total * spb - A.now()) * 1000 + 500));
    }
    const el = h('div.col',
      h('div.row', btn,
        range('Tempo', 50, 150, bpm, (v) => v + ' BPM', (v) => { bpm = v; S.store.set('mandolina.bpm.' + sg.id, v); }, 2),
        toggleBtn('Tremolo pe notele lungi', trem, (v) => { trem = v; perRow = 0; const was = playing; stop(); render(); if (was) play(); })),
      h('div.scroll-x', wrap), info);
    let ro_ = null;
    requestAnimationFrame(() => { render(); });
    if (window.ResizeObserver) { ro_ = new ResizeObserver(() => render()); ro_.observe(wrap); S.onLeave(() => ro_.disconnect()); }
    S.onLeave(stop);
    return el;
  }

  /* ---------- mini-componente pentru lecții ---------- */
  function miniChords(ids, onPick) {
    const box = h('div.mandolina-mini');
    ids.forEach((id) => {
      const c = chord(id);
      box.append(h('div', { 'data-id': id }, h('strong', c.ro + ' (' + c.id + ')'), h('div', { html: chordSvg(c) }),
        h('span.small.muted', chordNotes(c)),
        h('div.row', h('button.btn', { type: 'button', 'aria-label': 'Strum în jos ' + c.ro, onclick: () => { strum(c.frets, false); S.onLeave(stopAll); if (onPick) onPick(id); } }, '↓ Strum'),
          h('button.btn', { type: 'button', 'aria-label': 'Arpegiu ' + c.ro, onclick: () => { strum(c.frets, false, { spread: 0.28, gain: 0.85 }); S.onLeave(stopAll); } }, 'Pe rând'))));
    });
    box.active = (id) => [...box.children].forEach((d) => d.classList.toggle('active', d.dataset.id === id));
    return box;
  }
  // progresie de acorduri cu metronom: câte o măsură de 4 bătăi pentru fiecare acord
  function progression(ids, bpm0, box) {
    const beatsEl = h('div.mandolina-beats', h('i'), h('i'), h('i'), h('i')), nowEl = h('span.mandolina-big', chord(ids[0]).ro);
    let pattern = 'q';
    const m = S.metronome({
      bpm: bpm0 || 76, steps: ids.length * 8, stepsPerBeat: 2,
      onSchedule(step, time) {
        const c = chord(ids[Math.floor(step / 8)]), k = step % 8;
        if (pattern === 'q') { if (k % 2 === 0) strum(c.frets, false, { when: time, gain: k === 0 ? 0.7 : 0.5 }); }
        else if ([0, 2, 3, 5, 6, 7].includes(k)) strum(c.frets, k % 2 === 1, { when: time, gain: k === 0 ? 0.7 : 0.5 });
      },
      onStep(step) { const id = ids[Math.floor(step / 8)]; nowEl.textContent = chord(id).ro; if (box) box.active(id); [...beatsEl.children].forEach((d, i) => d.classList.toggle('on', i === Math.floor((step % 8) / 2))); },
      onStop() { stopAll(); btn.textContent = '▶ Pornește progresia'; btn.setAttribute('aria-pressed', 'false'); if (box) box.active(null); [...beatsEl.children].forEach((d) => d.classList.remove('on')); },
    });
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (m.toggle()) { btn.textContent = '■ Oprește'; btn.setAttribute('aria-pressed', 'true'); } } }, '▶ Pornește progresia');
    return h('div.col',
      h('p.muted.small', 'Progresie: ' + ids.map((i) => chord(i).short).join(' → ') + ' (câte 4 bătăi fiecare, apoi de la capăt)'),
      h('div.row', btn, nowEl, beatsEl),
      h('div.row', range('Tempo', 50, 140, m.bpm, (v) => v + ' BPM', (v) => { m.bpm = v; }, 2),
        choice([['q', 'Pătrimi ↓ ↓ ↓ ↓'], ['f', 'Ritm ↓ ↓↑ ↑↓↑']], 'q', (v) => { pattern = v; })));
  }
  function scaleDemo(el, seq, rootPc, label) {
    const fb = fretboard({ frets: 7, small: true, onDown: (s, f) => { playNote(s, f); S.onLeave(stopAll); } });
    const FING = [0, 1, 1, 2, 2, 3, 3, 4];
    let mode = 'n', timers = [], bpm = 90;
    const paint = (cur) => { fb.clear(); seq.forEach(([s, f], i) => fb.set(s, f, { text: mode === 'n' ? ro(OPEN[s] + f) : String(FING[f]), cls: i === cur ? 'now' : (OPEN[s] + f) % 12 === rootPc ? 'root' : '' })); };
    const stop = () => { timers.forEach(clearTimeout); timers = []; paint(-1); };
    const run = (order) => {
      stop(); S.onLeave(stop); S.onLeave(stopAll);
      const t0 = A.now() + 0.1, spb = 60 / bpm;
      order.forEach((idx, k) => { const [s, f] = seq[idx]; playNote(s, f, { when: t0 + k * spb, up: k % 2 === 1 }); timers.push(setTimeout(() => paint(idx), (0.1 + k * spb) * 1000)); });
      timers.push(setTimeout(() => paint(-1), (0.1 + order.length * spb) * 1000 + 300));
    };
    const up = seq.map((_, i) => i), down = up.slice().reverse();
    paint(-1);
    el.append(h('div.stage', h('strong', label), fb.el,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => run(up) }, '▶ Urcă'), h('button.btn', { type: 'button', onclick: () => run(down) }, '▶ Coboară'),
        h('button.btn', { type: 'button', onclick: () => run(up.concat(down.slice(1))) }, '▶ Dus-întors'), h('button.btn', { type: 'button', onclick: stop }, '■')),
      h('div.row', range('Tempo', 50, 160, bpm, (v) => v + ' BPM', (v) => { bpm = v; }, 5), choice([['n', 'Arată notele'], ['d', 'Arată degetele']], 'n', (v) => { mode = v; paint(-1); })),
      h('p.muted.small', 'Punctele aurii sunt tonica. Apasă pe orice punct ca să-l auzi; cântă cu pană alternată: ↓ ↑ ↓ ↑.')));
  }
  const SCALE_G = [[0, 0], [0, 2], [0, 4], [0, 5], [1, 0], [1, 2], [1, 4], [1, 5], [2, 0], [2, 2], [2, 3], [2, 5], [3, 0], [3, 2], [3, 3]];
  const SCALE_D = [[1, 0], [1, 2], [1, 4], [1, 5], [2, 0], [2, 2], [2, 4], [2, 5]];

  /* ================= lecții ================= */
  const lessons = [
    {
      id: 'parti', title: 'Părțile mandolinei și cum o ții', level: 1, minutes: 6,
      html: `<p>Mandolina este un instrument mic cu <strong>opt corzi de metal grupate câte două</strong>. Fiecare pereche se numește <strong>cor</strong>: cele două corzi sunt acordate la aceeași notă și se ating și se ciupesc împreună, ca o singură coardă. De aici vine sunetul ei luminos, ușor „tremurat”.</p>
<p>Există mandoline cu spatele bombat (napolitane) și cu spatele plat sau sculptat (tip A sau F). Toate au aceleași părți și același acordaj.</p>
<h3>Cum o ții</h3>
<ul>
<li>Stai pe un scaun fără brațe, cu spatele drept. Corpul mandolinei se sprijină pe coapsa dreaptă și de abdomen; o curea ajută mult, mai ales la modelele cu spate bombat, care alunecă.</li>
<li>Gâtul instrumentului urcă ușor spre stânga, cam la 30°. <strong>Mâna stângă nu susține gâtul</strong> – el stă între degetul mare și baza arătătorului, iar palma rămâne liberă, fără să atingă lemnul.</li>
<li>Antebrațul drept se sprijină ușor pe marginea corpului, iar mâna ajunge cu pana între gura de rezonanță și căluș.</li>
<li>Unghiile mâinii stângi trebuie tăiate scurt: degetele apasă cu vârful, perpendicular pe grif.</li>
</ul>
<p class="note">Corzile de metal în perechi apasă tare pe vârfurile degetelor. La început exersează 10–15 minute de câteva ori pe zi, nu o oră o dată.</p>`,
      demo(el) {
        const P = [['cap', 'Cap și chei', 'Cele opt chei (câte una pentru fiecare coardă) întind sau slăbesc corzile.'], ['prag', 'Prăguș', 'Bucata de os sau plastic cu opt crestături; de aici începe partea vibrantă a corzii.'], ['grif', 'Grif și taste', 'Barele de metal împart griful în taste. Apeși chiar în spatele barei, nu pe ea.'],
          ['corp', 'Corp (cutia de rezonanță)', 'Amplifică vibrația corzilor. Fața (tabla) e din molid.'], ['gura', 'Gura de rezonanță', 'Rotundă sau ovală (sau două „f”-uri la tipul F). Pe aici iese sunetul.'], ['calus', 'Căluș', 'Transmite vibrația corzilor către tablă. Nu e lipit: îl țin pe loc corzile.'], ['cordar', 'Cordar', 'Placa de metal de la capătul corpului, în care se agață corzile.'], ['corzi', 'Corzi (4 coruri)', 'Opt corzi în patru perechi: Sol, Re, La, Mi – de la cele groase la cele subțiri.']];
        let fr = ''; for (let i = 1; i <= 12; i++) { const x = 289 - 140 * (1 - Math.pow(2, -i / 12)) * 1.9; fr += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="65" y2="85" stroke="#b9bfba" stroke-width="1"/>`; }
        let st = ''; [69, 73, 77, 81].forEach((y, i) => { const c = i < 2 ? '#d9e2dd' : '#e0a443'; st += `<line x1="30" x2="335" y1="${y - 0.9}" y2="${y - 0.9 + (i - 1.5) * 1.2}" stroke="${c}" stroke-width=".8"/><line x1="30" x2="335" y1="${y + 0.9}" y2="${y + 0.9 + (i - 1.5) * 1.2}" stroke="${c}" stroke-width=".8"/>`; });
        let keys = ''; [300, 312, 324, 336].forEach((x) => { keys += `<circle cx="${x}" cy="52" r="4.5" fill="#d9e2dd"/><circle cx="${x}" cy="98" r="4.5" fill="#d9e2dd"/>`; });
        const svg = `<svg viewBox="0 0 360 150" role="img" aria-label="Schema unei mandoline cu părțile ei">
<g data-p="corp"><path d="M158 75 C140 28 22 12 22 75 C22 138 140 122 158 75Z" fill="#b5743a" stroke="#e8c9a0" stroke-width="2"/></g>
<g data-p="gura"><ellipse cx="108" cy="75" rx="13" ry="17" fill="#14201e" stroke="#e8c9a0" stroke-width="1.5"/></g>
<g data-p="grif"><rect x="150" y="65" width="140" height="20" fill="#2b1e15"/>${fr}</g>
<g data-p="cap"><path d="M291 63 L346 57 L346 93 L291 87Z" fill="#5a3a22" stroke="#e8c9a0" stroke-width="1.5"/>${keys}</g>
<g data-p="prag"><rect x="288" y="63.5" width="4" height="23" fill="#f3efe2"/></g>
<g data-p="cordar"><path d="M22 66 h14 v18 h-14 Z" fill="#c9cfca"/></g>
<g data-p="corzi">${st}</g>
<g data-p="calus"><rect x="60" y="56" width="5" height="38" rx="1.5" fill="#1d120b" stroke="#e8c9a0" stroke-width="1"/></g>
</svg>`;
        const fig = h('div', { html: svg }), svgEl = fig.firstChild, txt = h('p.mandolina-status', 'Alege o parte ca să o vezi pe desen.');
        const row = h('div.row');
        P.forEach(([id, name, desc]) => row.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: (e) => {
          [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
          svgEl.classList.add('sel'); svgEl.querySelectorAll('[data-p]').forEach((g) => g.classList.toggle('on', g.dataset.p === id));
          txt.textContent = name + ' – ' + desc;
        } }, name)));
        el.append(h('div.stage', h('div.mandolina-parts', fig, h('div.col', txt)), row));
      },
    },
    {
      id: 'pana', title: 'Pana și mâna dreaptă', level: 1, minutes: 6,
      html: `<p>Mandolina se cântă cu <strong>pană</strong> (plectru). Alege una destul de tare (0,8–1,2 mm) și cu vârful ușor rotunjit: una moale se îndoaie între cele două corzi ale corului și sună slab.</p>
<h3>Cum ții pana</h3>
<ol>
<li>Îndoaie relaxat arătătorul mâinii drepte și așază pana pe latura ultimei lui falange.</li>
<li>Pune pernuța degetului mare deasupra. Din strânsoare iese doar vârful: 2–3 mm.</li>
<li>Ține-o ferm, dar fără să încleștezi – cât să nu-ți scape. Celelalte degete rămân strânse lejer.</li>
</ol>
<h3>Mișcarea</h3>
<ul>
<li>Mișcarea vine din <strong>încheietură</strong>, nu din cot și nu din degete. Este mică: pana trece doar de corul pe care îl cânți.</li>
<li><strong>Lovitura în jos (↓)</strong> pornește spre podea și trece prin <em>ambele</em> corzi ale corului. <strong>Lovitura în sus (↑)</strong> se întoarce pe același drum.</li>
<li>Lovește între gura de rezonanță și căluș. Mai aproape de căluș sunetul e mai metalic, spre grif e mai cald.</li>
</ul>
<p class="note">Dacă auzi două sunete despărțite în loc de unul, pana intră prea adânc sau prea încet. Scoate mai puțin vârf și treci hotărât prin pereche.</p>`,
      demo(el) {
        let s = 2;
        const st = h('p.mandolina-status.muted', 'Corul La, liber.');
        const hit = (up) => { playNote(s, 0, { up }); S.onLeave(stopAll); st.textContent = 'Corul ' + CN[s] + ', lovitură în ' + (up ? 'sus ↑ (puțin mai ușoară)' : 'jos ↓'); };
        const ex = (pat) => { const t = A.now() + 0.08; S.onLeave(stopAll); pat.forEach((up, i) => playNote(s, 0, { when: t + i * 0.42, up })); st.textContent = pat.map((u) => (u ? '↑' : '↓')).join(' '); };
        el.append(h('div.stage', h('strong', 'Încearcă cele două lovituri pe un cor liber'),
          choice(CN.map((n, i) => [i, 'Corul ' + n]), s, (v) => { s = +v; hit(false); }),
          h('div.row', h('button.btn.primary', { type: 'button', style: { minWidth: '120px', minHeight: '56px' }, onclick: () => hit(false) }, '↓ În jos'), h('button.btn', { type: 'button', style: { minWidth: '120px', minHeight: '56px' }, onclick: () => hit(true) }, '↑ În sus')),
          h('div.row', h('button.btn', { type: 'button', onclick: () => ex([0, 0, 0, 0]) }, 'Ascultă: ↓ ↓ ↓ ↓'), h('button.btn', { type: 'button', onclick: () => ex([0, 1, 0, 1]) }, 'Ascultă: ↓ ↑ ↓ ↑')),
          st, h('p.muted.small', 'Pe instrument: cântă de patru ori în jos pe fiecare cor, rar și egal, urmărind ca ambele corzi ale perechii să sune deodată.')));
      },
    },
    {
      id: 'acordare', title: 'Acordarea corurilor', level: 1, minutes: 8,
      html: `<p>Mandolina se acordează <strong>în cvinte, exact ca vioara</strong>. De la corul cel mai gros (cel mai aproape de fața ta) la cel mai subțire:</p>
<table><tr><th>Cor</th><th>Notă</th><th>Frecvență</th></tr>
<tr><td>4 (cel mai gros)</td><td>Sol (G3)</td><td>196 Hz</td></tr><tr><td>3</td><td>Re (D4)</td><td>293,7 Hz</td></tr><tr><td>2</td><td>La (A4)</td><td>440 Hz</td></tr><tr><td>1 (cel mai subțire)</td><td>Mi (E5)</td><td>659,3 Hz</td></tr></table>
<h3>Pașii</h3>
<ol>
<li>Acordează <strong>o singură coardă</strong> din pereche după un acordor sau după un ton de referință. Pe cealaltă o poți opri cu un deget.</li>
<li>Adu a doua coardă la <strong>unison</strong> cu prima. Cât timp sunt diferite auzi <strong>bătăi</strong> – un „uau-uau” care pulsează. Cu cât te apropii, bătăile se răresc; când dispar, corul e acordat.</li>
<li>Verifică între coruri: <strong>tasta 7</strong> pe un cor dă nota corului următor, mai subțire (Sol tasta 7 = Re, Re tasta 7 = La, La tasta 7 = Mi).</li>
</ol>
<p class="note">Urcă mereu <em>spre</em> notă: dacă ai trecut de ea, slăbește puțin coarda și întinde din nou. Așa cheia rămâne fixă și acordajul ține mai mult.</p>`,
      demo(el) {
        const box = h('div.col'), res = h('p.mandolina-status');
        const off = OPEN.map(() => (Math.random() < 0.5 ? -1 : 1) * (10 + Math.round(Math.random() * 14)));
        OPEN.forEach((m, s) => {
          const inp = h('input', { type: 'range', min: -30, max: 30, step: 1, value: off[s], 'aria-label': 'Cheia celei de-a doua corzi din corul ' + CN[s],
            oninput: () => { off[s] = +inp.value; }, onchange: () => { off[s] = +inp.value; pair(); } });
          const pair = () => { S.onLeave(stopAll); if (last[s]) last[s].stop(); last[s] = course(m, { cents: [0, off[s]], gain: 0.9 }); };
          box.append(h('div.mandolina-tune',
            h('button.btn', { type: 'button', style: { minWidth: '92px' }, onclick: pair }, 'Corul ' + CN[s]),
            inp,
            h('button.btn', { type: 'button', 'aria-label': 'Ton de referință ' + CN[s], onclick: () => { S.onLeave(stopAll); if (last[s]) last[s].stop(); last[s] = course(m, { cents: [0, 0], gain: 0.9 }); } }, 'Reper')));
        });
        el.append(h('div.stage', h('strong', 'Adu a doua coardă la unison'),
          h('p.muted.small', 'În fiecare cor, o coardă e corectă și cealaltă e dezacordată. Apasă pe cor, ascultă bătăile, apoi mută cursorul (cheia) până când sunetul devine neted. „Reper” îți dă corul perfect acordat.'),
          box,
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => {
            const ok = off.filter((v) => Math.abs(v) <= 2).length;
            res.innerHTML = off.map((v, s) => '<span class="' + (Math.abs(v) <= 2 ? '' : 'muted') + '">' + CN[s] + ': ' + (Math.abs(v) <= 2 ? 'acordat' : (v > 0 ? 'prea sus cu ' : 'prea jos cu ') + Math.abs(v) + ' cenți') + '</span>').join(' · ') + (ok === 4 ? ' — Toate corurile sunt la unison!' : '');
          } }, 'Verifică'),
          h('button.btn', { type: 'button', onclick: () => { S.onLeave(stopAll); const t = A.now() + 0.05; OPEN.forEach((m, s) => { last[s] = course(m, { when: t + s * 0.7, cents: [0, off[s]] }); }); } }, 'Ascultă toate patru')),
          res));
      },
    },
    {
      id: 'libere', title: 'Corzile libere: Sol, Re, La, Mi', level: 1, minutes: 6,
      html: `<p>Un cor „liber” este unul pe care mâna stângă nu apasă nimic. Cele patru coruri libere sunt primele tale patru note – și reperele după care găsești toate celelalte.</p>
<ul>
<li><strong>Sol (G)</strong> – corul 4, cel mai gros, cel mai aproape de fața ta.</li>
<li><strong>Re (D)</strong> – corul 3.</li>
<li><strong>La (A)</strong> – corul 2.</li>
<li><strong>Mi (E)</strong> – corul 1, cel mai subțire, cel mai aproape de podea.</li>
</ul>
<p>Între două coruri vecine este mereu o <strong>cvintă perfectă</strong> (7 semitonuri): Sol→Re, Re→La, La→Mi. O formulă de ținut minte ordinea: „<em>Soarele Răsare La Mare</em>”.</p>
<p>Exercițiu: cântă câte patru lovituri în jos pe fiecare cor, urcând Sol–Re–La–Mi și coborând înapoi, numărând cu voce tare „1, 2, 3, 4”.</p>`,
      demo(el) {
        let target = -1, ok = 0, tot = 0;
        const st = h('p.mandolina-status', 'Ascultă întâi fiecare cor, apoi încearcă jocul.');
        const row = h('div.row');
        OPEN.forEach((m, s) => row.append(h('button.btn', { type: 'button', style: { minWidth: '72px', minHeight: '64px', flex: '1 1 72px' }, onclick: () => {
          playNote(s, 0); S.onLeave(stopAll);
          if (target < 0) { st.textContent = 'Corul ' + (4 - s) + ': ' + full(m); return; }
          tot++; if (s === target) { ok++; st.innerHTML = '<span class="good" style="color:#5fc391">Corect, a fost ' + CN[s] + '.</span> Scor: ' + ok + ' din ' + tot; } else st.innerHTML = '<span style="color:#ef7d70">Nu – ai apăsat ' + CN[s] + ', dar a sunat ' + CN[target] + '.</span> Scor: ' + ok + ' din ' + tot;
          target = -1;
        } }, h('div', h('div.mandolina-big', CN[s]), h('div.small.muted', CL[s] + ' · corul ' + (4 - s))))));
        el.append(h('div.stage', h('strong', 'Cele patru coruri libere'), row,
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { target = Math.floor(Math.random() * 4); S.onLeave(stopAll); playNote(target, 0); st.textContent = 'Ce cor ai auzit? Apasă pe el.'; } }, 'Joc: ghicește corul'),
            h('button.btn', { type: 'button', onclick: () => { if (target >= 0) playNote(target, 0); } }, 'Mai ascultă o dată')), st));
      },
    },
    {
      id: 'alternat', title: 'Pana alternată (alternate picking)', level: 1, minutes: 8,
      html: `<p>Regula de bază a mâinii drepte la mandolină: <strong>jos pe bătaie, sus între bătăi</strong>. Numeri „1 și 2 și 3 și 4 și”: pe cifre pana coboară (↓), pe „și” urcă (↑).</p>
<ul>
<li>Mâna se mișcă mereu ca un pendul, <em>chiar și când nu cânți o notă</em>. Dacă o notă lipsește, pana trece prin aer, dar păstrează direcția. Așa ritmul rămâne stabil.</li>
<li>Cele două lovituri trebuie să sune la fel de tare. De obicei ↑ iese mai slab – ascultă și egalizează.</li>
<li>Pătrimile (o notă pe bătaie) se cântă toate în jos; optimile (două pe bătaie) alternat ↓↑.</li>
</ul>
<p class="note">Pornește la 60 BPM. Crești tempoul cu 5 BPM abia după ce ai cântat un minut întreg fără nicio lovitură ratată.</p>`,
      demo(el) {
        let s = 2, sound = true;
        const arrows = h('div.mandolina-arrows');
        for (let i = 0; i < 8; i++) arrows.append(h('span', h('div', i % 2 ? '↑' : '↓'), h('small', i % 2 ? 'și' : String(i / 2 + 1))));
        const m = S.metronome({ bpm: 60, steps: 8, stepsPerBeat: 2,
          onSchedule(step, time) { if (sound) playNote(s, 0, { when: time, up: step % 2 === 1, gain: step % 2 ? 0.7 : 0.8 }); },
          onStep(step) { [...arrows.children].forEach((a, i) => a.classList.toggle('on', i === step)); },
          onStop() { stopAll(); [...arrows.children].forEach((a) => a.classList.remove('on')); btn.textContent = '▶ Pornește'; btn.setAttribute('aria-pressed', 'false'); } });
        const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (m.toggle()) { btn.textContent = '■ Oprește'; btn.setAttribute('aria-pressed', 'true'); } } }, '▶ Pornește');
        el.append(h('div.stage', h('strong', 'Optimi alternate pe un cor liber'), arrows,
          h('div.row', btn, range('Tempo', 40, 140, 60, (v) => v + ' BPM', (v) => { m.bpm = v; }, 5), toggleBtn('Se aude mandolina', true, (v) => { sound = v; })),
          choice(CN.map((n, i) => [i, 'Corul ' + n]), s, (v) => { s = +v; }),
          h('p.muted.small', 'Cântă odată cu demonstrația, apoi oprește sunetul mandolinei și rămâi doar cu metronomul. Pasul următor: câte o măsură pe fiecare cor, fără să te oprești la schimbare.')));
      },
    },
    {
      id: 'pozitia1', title: 'Degetele în poziția I', level: 2, minutes: 10,
      html: `<p>Pentru că mandolina are aceeași acordare și aproape aceeași lungime de coardă ca vioara, folosește <strong>aceeași digitație</strong>: fiecare deget acoperă <em>două taste</em>, nu una ca la chitară.</p>
<table><tr><th>Deget</th><th>Taste</th><th>Pe corul La, de exemplu</th></tr>
<tr><td>1 – arătător</td><td>1 și 2</td><td>La♯ / Si</td></tr><tr><td>2 – mijlociu</td><td>3 și 4</td><td>Do / Do♯</td></tr><tr><td>3 – inelar</td><td>5 și 6</td><td>Re / Re♯</td></tr><tr><td>4 – mic</td><td>7</td><td>Mi (= corul Mi liber)</td></tr></table>
<ul>
<li><strong>Tasta 7</strong> dă aceeași notă ca următorul cor liber. De aceea tiparul se repetă identic pe fiecare cor, mutat cu o cvintă.</li>
<li>Degetul 2 are două locuri: „jos” (tasta 3, lipit de degetul 1) sau „sus” (tasta 4, lipit de degetul 3). Gama în care cânți decide.</li>
<li>Apasă cu vârful degetului, <strong>imediat în spatele barei</strong>, pe ambele corzi ale corului. Degetele care au apăsat deja rămân jos cât urci pe același cor.</li>
</ul>`,
      demo(el) {
        const FING = [0, 1, 1, 2, 2, 3, 3, 4];
        let mode = 'd';
        const st = h('p.mandolina-status', 'Apasă pe grif ca să auzi nota și să vezi cu ce deget se ia.');
        const NAMES = ['cor liber', 'degetul 1 (arătător)', 'degetul 2 (mijlociu)', 'degetul 3 (inelar)', 'degetul 4 (mic)'];
        const fb = fretboard({ frets: 7, small: true, onDown: (s, f) => { playNote(s, f); S.onLeave(stopAll); st.textContent = 'Corul ' + CN[s] + ', ' + (f ? 'tasta ' + f : 'liber') + ' → ' + full(OPEN[s] + f) + ' – ' + NAMES[FING[f]]; } });
        const paint = () => { for (let s = 0; s < 4; s++) for (let f = 0; f <= 7; f++) fb.set(s, f, { text: mode === 'd' ? String(FING[f]) : ro(OPEN[s] + f), cls: f === 0 || f === 7 ? 'root' : FING[f] % 2 ? '' : 'ghost' }); };
        paint();
        el.append(h('div.stage', h('strong', 'Harta poziției I (tastele 0–7)'), fb.el,
          h('div.row', choice([['d', 'Arată degetele'], ['n', 'Arată notele']], 'd', (v) => { mode = v; paint(); }),
            h('button.btn', { type: 'button', onclick: () => { S.onLeave(stopAll); const t = A.now() + 0.05; [0, 1, 2].forEach((s, i) => { playNote(s, 7, { when: t + i * 1.2 }); playNote(s + 1, 0, { when: t + i * 1.2 + 0.5 }); fb.flash(s, 7); }); st.textContent = 'Tasta 7 și corul liber următor: Re–Re, La–La, Mi–Mi.'; } }, 'Compară tasta 7 cu corul următor')),
          st, h('p.muted.small', 'Auriu: corul liber și tasta 7 (aceeași notă cu următorul cor liber).')));
      },
    },
    {
      id: 'gama-sol', title: 'Gama Sol major', level: 2, minutes: 10,
      html: `<p>Sol major este gama „de acasă” a mandolinei: pornește de pe corul cel mai gros și încape toată în poziția I, pe două octave. Are un singur diez: <strong>Fa♯</strong>.</p>
<table><tr><th>Cor</th><th>Taste</th><th>Note</th><th>Degete</th></tr>
<tr><td>Sol</td><td>0 2 4 5</td><td>Sol La Si Do</td><td>0 1 2 3</td></tr>
<tr><td>Re</td><td>0 2 4 5</td><td>Re Mi Fa♯ Sol</td><td>0 1 2 3</td></tr>
<tr><td>La</td><td>0 2 3 5</td><td>La Si Do Re</td><td>0 1 2 3</td></tr>
<tr><td>Mi</td><td>0 2 3</td><td>Mi Fa♯ Sol</td><td>0 1 2</td></tr></table>
<p>Observă: pe corurile Sol și Re degetul 2 stă <strong>sus</strong> (tasta 4), iar pe La și Mi stă <strong>jos</strong> (tasta 3). Asta e toată diferența de învățat.</p>
<p class="note">Cântă rar, cu pană alternată, câte două lovituri pe fiecare notă (↓↑), apoi câte una. Spune numele notelor cu voce tare.</p>`,
      demo(el) { scaleDemo(el, SCALE_G, 7, 'Sol major, două octave'); },
    },
    {
      id: 'gama-re', title: 'Gama Re major', level: 2, minutes: 8,
      html: `<p>Mută tiparul primei octave din Sol major cu un cor mai jos (spre podea) și ai <strong>Re major</strong> – asta e frumusețea acordajului în cvinte. Re major are două dieze: <strong>Fa♯ și Do♯</strong>.</p>
<table><tr><th>Cor</th><th>Taste</th><th>Note</th><th>Degete</th></tr>
<tr><td>Re</td><td>0 2 4 5</td><td>Re Mi Fa♯ Sol</td><td>0 1 2 3</td></tr>
<tr><td>La</td><td>0 2 4 5</td><td>La Si Do♯ Re</td><td>0 1 2 3</td></tr></table>
<p>Pe ambele coruri degetul 2 stă <strong>sus</strong>, pe tasta 4. Tiparul „0-2-4-5, 0-2-4-5” pe două coruri vecine dă o gamă majoră oriunde l-ai începe: de pe Sol → Sol major, de pe Re → Re major, de pe La → La major.</p>
<p>„Odă bucuriei” și „Stea, steluță” din tabul „Piese” sunt în Re major și folosesc aproape numai aceste opt note.</p>`,
      demo(el) { scaleDemo(el, SCALE_D, 2, 'Re major, o octavă'); },
    },
    {
      id: 'acorduri1', title: 'Primele acorduri: Sol, Do, Re', level: 2, minutes: 12,
      html: `<p>La mandolină acordurile simple cer doar <strong>două degete</strong>, restul corurilor rămânând libere. Cu Sol, Do și Re poți acompania sute de cântece.</p>
<h3>Cum citești diagrama</h3>
<ul>
<li>Liniile verticale duble sunt corurile: de la stânga la dreapta <strong>Sol, Re, La, Mi</strong>. Linia groasă de sus este prăgușul.</li>
<li>Un punct arată tasta pe care apeși, iar cifra din el – degetul. Cerculețul gol de deasupra înseamnă cor liber.</li>
</ul>
<table><tr><th>Acord</th><th>Sol-Re-La-Mi</th><th>Cum îl pui</th></tr>
<tr><td>Sol (G)</td><td>0-0-2-3</td><td>degetul 1 pe La tasta 2 (Si), degetul 2 pe Mi tasta 3 (Sol)</td></tr>
<tr><td>Do (C)</td><td>0-2-3-0</td><td>degetul 1 pe Re tasta 2 (Mi), degetul 2 pe La tasta 3 (Do)</td></tr>
<tr><td>Re (D)</td><td>2-0-0-2</td><td>degetul 1 pe Sol tasta 2 (La), degetul 2 pe Mi tasta 2 (Fa♯)</td></tr></table>
<p class="note">De la Sol la Do, cele două degete se mută împreună cu un cor mai sus (spre fața ta), păstrându-și forma. Exersează doar această mutare, fără mâna dreaptă, de 20 de ori.</p>
<p>La strumming pana trece prin toate cele patru coruri dintr-o singură mișcare lejeră a încheieturii.</p>`,
      demo(el) {
        const box = miniChords(['G', 'C', 'D']);
        el.append(h('div.stage', h('strong', 'Ascultă și compară'), box, progression(['G', 'C', 'D', 'G'], 72, box)));
      },
    },
    {
      id: 'acorduri2', title: 'La, Mi minor, La minor și schimbările', level: 2, minutes: 12,
      html: `<p>Încă trei acorduri și ai tot ce-ți trebuie pentru tonalitățile Sol, Re și La minor.</p>
<table><tr><th>Acord</th><th>Sol-Re-La-Mi</th><th>Cum îl pui</th></tr>
<tr><td>Mi minor (Em)</td><td>0-2-2-0</td><td>degetul 1 pe Re tasta 2 (Mi), degetul 2 pe La tasta 2 (Si)</td></tr>
<tr><td>La minor (Am)</td><td>2-2-3-0</td><td>degetul 1 culcat peste Sol și Re la tasta 2 (La, Mi), degetul 2 pe La tasta 3 (Do)</td></tr>
<tr><td>La major (A)</td><td>2-2-4-0</td><td>la fel, dar degetul 3 pe La tasta 4 (Do♯)</td></tr></table>
<ul>
<li>Între La minor și La major se schimbă o singură notă: <strong>Do</strong> devine <strong>Do♯</strong>. Aceasta este terța – nota care face acordul minor sau major.</li>
<li>„Deget culcat” (mic baré): prima falangă a arătătorului apasă două coruri vecine deodată. Verifică fiecare cor pe rând, să nu sune înfundat.</li>
</ul>
<h3>Cum exersezi schimbările</h3>
<ol>
<li>Pune acordul, ridică degetele 1 cm, pune-le la loc – toate deodată.</li>
<li>Cântă un strum pe bătaia 1 și folosește bătăile 2–4 ca să te muți.</li>
<li>Apoi patru strumuri pe măsură, fără pauză la schimbare. Tabul „Antrenament” are un exercițiu exact pentru asta.</li>
</ol>`,
      demo(el) {
        const box = miniChords(['Em', 'Am', 'A']);
        const box2 = miniChords(['G', 'Em', 'C', 'D']);
        el.append(h('div.stage', h('strong', 'Cele trei acorduri noi'), box),
          h('div.stage', h('strong', 'Progresia clasică Sol – Mi minor – Do – Re'), box2, progression(['G', 'Em', 'C', 'D'], 76, box2)));
      },
    },
    {
      id: 'tabulatura', title: 'Citirea tabulaturii', level: 2, minutes: 8,
      html: `<p>Tabulatura (pe scurt „tab”) îți arată <strong>unde pui degetul</strong>, nu ce notă este. Pentru mandolină are <strong>patru linii – câte una pentru fiecare cor</strong>.</p>
<ul>
<li>Linia de <strong>sus</strong> este corul <strong>Mi</strong> (cel mai subțire), cea de <strong>jos</strong> corul <strong>Sol</strong> (cel mai gros). E „cu susul în jos” față de cum ții instrumentul, dar notele înalte sunt sus, ca pe portativ.</li>
<li><strong>Cifra</strong> este tasta: 0 = cor liber, 2 = tasta a doua, 5 = tasta a cincea.</li>
<li>Se citește de la stânga la dreapta. Cifrele așezate una sub alta se cântă deodată (acord).</li>
<li>Liniile verticale despart <strong>măsurile</strong>. În tabulaturile de aici, distanța dintre cifre arată durata: o notă lungă are mai mult loc după ea.</li>
<li>Trei liniuțe oblice deasupra unei cifre înseamnă <strong>tremolo</strong> pe nota aceea.</li>
</ul>
<p>Mai jos este gama Re major scrisă ca tabulatură, urcând și coborând. Apasă pe cifre și urmărește explicația.</p>`,
      demo(el) {
        const ex = { id: 'ex-re', bpm: 84, beats: 4, src: 'd0 d2 d4 d5 a0 a2 a4 a5 a5 a4 a2 a0 d5 d4 d2 d0 d0:2 a0:2 d0:4' };
        el.append(h('div.card', h('strong', 'Exemplu: gama Re major'), tabPlayer(ex, { trem: true })));
      },
    },
    {
      id: 'tremolo', title: 'Tremolo', level: 3, minutes: 12,
      html: `<p>Coarda mandolinei se stinge repede, așa că o notă lungă nu poate fi „ținută” ca la vioară. Soluția, devenită semnătura instrumentului: <strong>tremolo</strong> – repetarea foarte rapidă și egală a aceleiași note cu pana alternată (↓↑↓↑…), până când loviturile se contopesc într-un sunet continuu.</p>
<h3>Cum îl construiești</h3>
<ol>
<li><strong>Măsurat, rar.</strong> Metronom la 60 BPM, patru lovituri pe bătaie (șaisprezecimi): ↓↑↓↑. Toate egale ca tărie.</li>
<li><strong>Relaxează.</strong> Mișcarea este mică și vine din încheietură; pana abia trece de cor. Ține pana ceva mai lejer și ușor înclinată, ca să alunece prin corzi.</li>
<li><strong>Accelerează treptat</strong> până pe la 90–100 BPM în șaisprezecimi, apoi lasă numărătoarea: tremolo-ul liber are cam 10–14 lovituri pe secundă.</li>
<li><strong>Începe și termină curat.</strong> Pornește cu o lovitură în jos pe bătaie și oprește-te exact când începe nota următoare.</li>
</ol>
<p class="note">Greșeala obișnuită este încordarea brațului pentru viteză. Viteza vine din mișcarea mică, nu din forță. Dacă simți oboseală în antebraț, oprește-te și scutură mâna.</p>
<p>Tremolo se folosește pe notele lungi (doimi, note întregi) din melodiile cantabile – canțonete, romanțe, colinde. Notele scurte se cântă cu lovituri simple.</p>`,
      demo(el) {
        const NOTES = [[2, 0], [2, 2], [3, 0], [3, 3], [1, 4]];
        const row = h('div.row');
        NOTES.forEach(([s, f]) => { let t = null; row.append(holdBtn(h('div', h('div.mandolina-big', ro(OPEN[s] + f)), h('div.small', 'cor ' + CN[s] + (f ? ', tasta ' + f : ', liber'))), () => { t = tremolo(s, f); }, () => { if (t) t.stop(); })); });
        // tremolo măsurat
        const dots = h('div.mandolina-arrows');
        for (let i = 0; i < 8; i++) dots.append(h('span', h('div', i % 2 ? '↑' : '↓'), h('small', i % 4 === 0 ? String(i / 4 + 1) : '')));
        const m = S.metronome({ bpm: 60, steps: 8, stepsPerBeat: 4,
          onSchedule(step, time) { playNote(2, 0, { when: time, up: step % 2 === 1, gain: step % 4 === 0 ? 0.8 : 0.62 }); },
          onStep(step) { [...dots.children].forEach((a, i) => a.classList.toggle('on', i === step)); },
          onStop() { stopAll(); [...dots.children].forEach((a) => a.classList.remove('on')); btn.textContent = '▶ Tremolo măsurat'; btn.setAttribute('aria-pressed', 'false'); } });
        const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (m.toggle()) { btn.textContent = '■ Oprește'; btn.setAttribute('aria-pressed', 'true'); } } }, '▶ Tremolo măsurat');
        el.append(h('div.stage', h('strong', 'Ține apăsat pentru tremolo'),
          h('p.muted.small', 'Ține apăsat un buton (sau tasta Spațiu când e selectat) cât vrei să dureze nota.'), row,
          h('div.row', range('Viteză', 8, 16, tremRate, (v) => v + ' lovituri/s', (v) => { tremRate = v; }),
            h('button.btn', { type: 'button', onclick: () => { playNote(2, 0); S.onLeave(stopAll); } }, 'Compară: o singură lovitură pe La'))),
          h('div.stage', h('strong', 'Pasul 1: șaisprezecimi măsurate pe corul La'), dots,
            h('div.row', btn, range('Tempo', 40, 110, 60, (v) => v + ' BPM', (v) => { m.bpm = v; }, 5)),
            h('p.muted.small', 'Două bătăi, câte patru lovituri pe fiecare. Crește tempoul puțin câte puțin: pe la 100 BPM loviturile încep să se contopească.')));
      },
    },
    {
      id: 'piesa', title: 'Prima piesă: Odă bucuriei', level: 3, minutes: 15,
      html: `<p>Tema din finalul Simfoniei a IX-a de Beethoven stă aproape toată pe <strong>corul Re</strong>, cu o singură notă pe corul La liber și una pe corul Sol. Este în <strong>Re major</strong>, deci folosești tiparul 0-2-4-5 pe care îl știi deja.</p>
<h3>Plan de lucru</h3>
<ol>
<li><strong>Notele.</strong> Fără ritm, apasă pe cifre în tabulatură și găsește-le pe instrument: Fa♯ = tasta 4 (degetul 2), Sol = tasta 5 (degetul 3), Mi = tasta 2 (degetul 1).</li>
<li><strong>Primele patru măsuri</strong>, la 60 BPM, toate pătrimile cu lovituri în jos. Repetă până merg fără oprire.</li>
<li><strong>Finalul de frază</strong> (măsura 4): pătrime cu punct ↓, optime ↑, apoi doimea.</li>
<li><strong>Rândul al treilea</strong> are două optimi legate (Fa♯–Sol): cântă-le ↓↑. Ultima notă a rândului este La de jos, pe corul <em>Sol</em>, tasta 2.</li>
<li><strong>Tremolo</strong> pe doimile de la sfârșitul fiecărui rând, când restul merge curat.</li>
</ol>
<p class="note">Rândurile 1, 2 și 4 sunt aproape identice – doar ultima măsură diferă. Dacă știi primul rând, știi trei sferturi din piesă.</p>`,
      demo(el) { el.append(h('div.card', h('strong', 'Odă bucuriei – tabulatură'), tabPlayer(song('oda')))); },
    },
  ];

  /* ================= taburi ================= */
  const KEYROWS = ['zxcvbnm,', 'asdfghjk', 'qwertyui', '12345678'];

  function renderPlay(el) {
    let trem = false, cur = null, autoPat = false;
    const held = [null, null, null, null], st = h('p.mandolina-status', 'Apasă pe grif. Rândul de sus este corul Mi (cel mai subțire), ca în tabulatură.');
    const stopTrem = (s) => { if (held[s]) { held[s].stop(); held[s] = null; } };
    const down = (s, f) => {
      S.onLeave(stopAll); stopTrem(s);
      if (trem) held[s] = tremolo(s, f); else playNote(s, f);
      st.textContent = 'Corul ' + CN[s] + ', ' + (f ? 'tasta ' + f : 'liber') + ' → ' + full(OPEN[s] + f) + (trem ? ' · tremolo' : '');
    };
    const fb = fretboard({ frets: 12, onDown: down, onUp: (s) => stopTrem(s) });
    const paint = () => { fb.clear(); if (!cur) return; const c = chord(cur); c.frets.forEach((f, s) => fb.set(s, f, { text: f ? String(c.fingers[s] || '') : ro(OPEN[s]), cls: (OPEN[s] + f) % 12 === c.root ? 'root' : '' })); };
    const chordInfo = h('p.small.muted', 'Alege un acord: pozițiile apar pe grif (cifra = degetul, auriu = fundamentala).');
    const doStrum = (up, when) => { const c = cur ? chord(cur).frets : [0, 0, 0, 0]; strum(c, up, { when }); S.onLeave(stopAll); };
    const chips = h('div.row');
    CHORDS.forEach((c) => chips.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', 'aria-label': c.ro, 'data-id': c.id, onclick: () => {
      cur = cur === c.id && !m.running ? null : c.id;
      [...chips.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === cur)));
      paint(); chordInfo.textContent = cur ? c.ro + ' (' + c.id + '): ' + chordCode(c) + ' → ' + chordNotes(c) : 'Niciun acord ales: strumul cântă corurile libere.';
      if (cur && !m.running) doStrum(false);
    } }, c.short)));
    const PAT = [0, null, 0, 1, null, 1, 0, 1];
    const m = S.metronome({ bpm: 92, steps: 8, stepsPerBeat: 2, click: false,
      onSchedule(step, time) { if (PAT[step] != null) strum(cur ? chord(cur).frets : [0, 0, 0, 0], PAT[step] === 1, { when: time, gain: step === 0 ? 0.72 : 0.55 }); },
      onStop() { stopAll(); autoBtn.setAttribute('aria-pressed', 'false'); autoPat = false; } });
    const autoBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { autoPat = m.toggle(); autoBtn.setAttribute('aria-pressed', String(autoPat)); } }, 'Ritm automat ↓ ↓↑ ↑↓↑');
    const tremBtn = toggleBtn('Tremolo (ține apăsat)', false, (v) => { trem = v; if (!v) held.forEach((_, s) => stopTrem(s)); st.textContent = v ? 'Tremolo pornit: ține apăsată o notă cât vrei să dureze.' : 'Tremolo oprit: fiecare apăsare e o lovitură de pană.'; });
    el.append(h('div.stage',
      h('div.row', tremBtn, toggleBtn('Numele notelor', false, (v) => fb.names(v)),
        range('Viteză tremolo', 8, 16, tremRate, (v) => v + '/s', (v) => { tremRate = v; })),
      fb.el, st),
      h('div.stage', h('strong', 'Strumming de acorduri'), chips, chordInfo,
        h('div.row', h('button.btn.primary', { type: 'button', style: { minWidth: '110px', minHeight: '52px' }, onclick: () => doStrum(false) }, '↓ În jos'),
          h('button.btn', { type: 'button', style: { minWidth: '110px', minHeight: '52px' }, onclick: () => doStrum(true) }, '↑ În sus'), autoBtn,
          range('Tempo', 60, 140, 92, (v) => v + ' BPM', (v) => { m.bpm = v; }, 2))),
      h('div.card', h('strong', 'De la tastatură'),
        h('p.small.muted', { html: 'Tastele 0–7 ale fiecărui cor: Mi <kbd>1</kbd>…<kbd>8</kbd> · La <kbd>Q</kbd>…<kbd>I</kbd> · Re <kbd>A</kbd>…<kbd>K</kbd> · Sol <kbd>Z</kbd>…<kbd>,</kbd>. Strum: <kbd>↓</kbd> și <kbd>↑</kbd>. Cu tremolo pornit, ține tasta apăsată.' })));
    const keyOf = (e) => { const k = e.key.toLowerCase(); for (let s = 0; s < 4; s++) { const f = KEYROWS[s].indexOf(k); if (f >= 0 && k.length === 1) return [s, f]; } return null; };
    const kd = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) doStrum(e.key === 'ArrowUp'); return; }
      const k = keyOf(e); if (!k || e.repeat) return;
      fb.flash(k[0], k[1]); down(k[0], k[1]);
    };
    const ku = (e) => { const k = keyOf(e); if (k) stopTrem(k[0]); };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); stopAll(); });
  }

  function renderChords(el) {
    const grid = h('div.mandolina-chords');
    const draw = (type) => {
      grid.replaceChildren();
      CHORDS.filter((c) => type === 'all' || c.type === type).forEach((c) => grid.append(h('div.card.mandolina-chordcard',
        h('h3', c.ro), h('span.chip', c.id + ' · ' + chordCode(c)), h('div', { html: chordSvg(c, 1.1) }), h('span.small.muted', chordNotes(c)),
        h('div.row', { style: { justifyContent: 'center' } },
          h('button.btn', { type: 'button', 'aria-label': 'Strum ' + c.ro, onclick: () => { strum(c.frets, false); S.onLeave(stopAll); } }, '↓ Strum'),
          h('button.btn', { type: 'button', 'aria-label': 'Arpegiu ' + c.ro, onclick: () => { strum(c.frets, false, { spread: 0.26, gain: 0.85 }); S.onLeave(stopAll); } }, 'Pe rând')))));
    };
    el.append(h('div.prose', h('p', 'Cele ' + CHORDS.length + ' acorduri de mai jos sunt forme deschise din poziția I. Corurile sunt desenate de la stânga la dreapta Sol, Re, La, Mi; codul „0-0-2-3” dă tastele în aceeași ordine. Cifra din punct este degetul recomandat (1 arătător … 4 mic); aceeași cifră pe două coruri vecine înseamnă deget culcat.')),
      choice([['all', 'Toate'], ['maj', TYPE.maj], ['min', TYPE.min], ['7', TYPE[7]]], 'all', draw), grid,
      h('div.card', h('strong', 'Familii de acorduri utile'),
        h('div.prose', { html: '<table><tr><th>Tonalitate</th><th>I</th><th>IV</th><th>V(7)</th><th>relativa minoră</th></tr><tr><td>Sol major</td><td>Sol</td><td>Do</td><td>Re / Re7</td><td>Mi m</td></tr><tr><td>Re major</td><td>Re</td><td>Sol</td><td>La / La7</td><td>Si m</td></tr><tr><td>Do major</td><td>Do</td><td>Fa</td><td>Sol / Sol7</td><td>La m</td></tr><tr><td>La major</td><td>La</td><td>Re</td><td>Mi / Mi7</td><td>Fa♯ m</td></tr><tr><td>La minor</td><td>La m</td><td>Re m</td><td>Mi / Mi7</td><td>–</td></tr></table>' })));
    draw('all');
  }

  function renderTrain(el) {
    /* --- 1. note pe grif --- */
    let maxF = 7, target = null, score = 0, streak = 0, best = S.store.get('mandolina.best', 0), fb = null, timer = null, locked = false;
    const q = h('p.mandolina-big', ''), fbBox = h('div'), msg = h('p.mandolina-status', 'Apasă pe grif în locul cerut.'), sc = h('p.small.muted.num', '');
    const upd = () => { sc.textContent = 'Corecte: ' + score + ' · Serie: ' + streak + ' · Cea mai bună serie: ' + best; };
    const next = () => {
      locked = false; if (fb) fb.clear();
      let s, f; do { s = Math.floor(Math.random() * 4); f = Math.floor(Math.random() * (maxF + 1)); } while (target && target.s === s && target.f === f);
      target = { s, f, pc: (OPEN[s] + f) % 12 };
      q.textContent = 'Găsește ' + ro(OPEN[s] + f) + ' pe corul ' + CN[s];
    };
    const build = () => {
      fb = fretboard({ frets: maxF, small: maxF <= 7, onDown: (s, f) => {
        S.onLeave(stopAll); playNote(s, f); if (locked) return;
        const m = OPEN[s] + f;
        if (s === target.s && m % 12 === target.pc) {
          locked = true; score++; streak++; if (streak > best) { best = streak; S.store.set('mandolina.best', best); }
          fb.set(s, f, { cls: 'good' }); msg.innerHTML = '<span style="color:#5fc391">Corect: ' + full(m) + (f ? ', tasta ' + f : ', cor liber') + '.</span>';
          upd(); clearTimeout(timer); timer = setTimeout(() => { msg.textContent = 'Apasă pe grif în locul cerut.'; next(); }, 900);
        } else {
          streak = 0; fb.set(s, f, { cls: 'bad' }); upd();
          msg.innerHTML = '<span style="color:#ef7d70">Aici e ' + ro(m) + ' pe corul ' + CN[s] + '.</span> ' + (s !== target.s ? 'Caută pe corul ' + CN[target.s] + '.' : 'Mai încearcă.');
        }
      } });
      fbBox.replaceChildren(fb.el); next();
    };
    S.onLeave(() => clearTimeout(timer));
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Exercițiul 1 · Note pe grif'), q, fbBox, msg,
      h('div.row', choice([[7, 'Poziția I (tastele 0–7)'], [12, 'Tot griful (0–12)']], 7, (v) => { maxF = +v; build(); }),
        h('button.btn', { type: 'button', onclick: () => { if (!target) return; fb.set(target.s, target.f, { cls: 'root' }); playNote(target.s, target.f); S.onLeave(stopAll); streak = 0; upd(); } }, 'Arată-mi'),
        h('button.btn', { type: 'button', onclick: () => { msg.textContent = 'Apasă pe grif în locul cerut.'; next(); } }, 'Altă notă')), sc));
    build(); upd();

    /* --- 2. schimbări de acord --- */
    let a = S.store.get('mandolina.chA', 'G'), b = S.store.get('mandolina.chB', 'C'), sound = true, bars = 0;
    if (!chord(a)) a = 'G'; if (!chord(b)) b = 'C';
    const cards = h('div.mandolina-mini'), beatsEl = h('div.mandolina-beats', h('i'), h('i'), h('i'), h('i')), cnt = h('span.num.muted', 'Schimbări: 0');
    const drawCards = () => {
      cards.replaceChildren(...[a, b].map((id, i) => { const c = chord(id); return h('div', h('span.small.muted', i ? 'Măsura 2' : 'Măsura 1'), h('strong', c.ro + ' (' + c.id + ')'), h('div', { html: chordSvg(c, 1.15) }), h('span.small.muted', chordCode(c))); }));
    };
    const sel = (cur, fn) => { const s = h('select.input', { 'aria-label': 'Acord', onchange: () => fn(s.value) }); CHORDS.forEach((c) => s.append(h('option', { value: c.id, selected: c.id === cur }, c.ro))); return s; };
    const selA = sel(a, (v) => { a = v; S.store.set('mandolina.chA', v); drawCards(); }), selB = sel(b, (v) => { b = v; S.store.set('mandolina.chB', v); drawCards(); });
    const m = S.metronome({ bpm: S.store.get('mandolina.chBpm', 70), steps: 8,
      onSchedule(step, time) { if (sound && step % 4 === 0) strum(chord(step < 4 ? a : b).frets, false, { when: time + 0.005, gain: 0.7 }); },
      onStep(step) { [...cards.children].forEach((d, i) => d.classList.toggle('active', i === (step < 4 ? 0 : 1))); [...beatsEl.children].forEach((d, i) => d.classList.toggle('on', i === step % 4)); if (step % 4 === 0) { bars++; cnt.textContent = 'Schimbări: ' + Math.max(0, bars - 1); } },
      onStop() { stopAll(); go.textContent = '▶ Pornește'; go.setAttribute('aria-pressed', 'false'); [...cards.children].forEach((d) => d.classList.remove('active')); [...beatsEl.children].forEach((d) => d.classList.remove('on')); } });
    const go = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { bars = 0; cnt.textContent = 'Schimbări: 0'; if (m.toggle()) { go.textContent = '■ Oprește'; go.setAttribute('aria-pressed', 'true'); } } }, '▶ Pornește');
    const presets = h('div.row');
    [['G', 'C'], ['G', 'D'], ['C', 'D'], ['G', 'Em'], ['Em', 'Am'], ['Am', 'A'], ['D', 'A'], ['Am', 'E7']].forEach(([x, y]) => presets.append(h('button.btn', { type: 'button', onclick: () => { a = x; b = y; selA.value = x; selB.value = y; S.store.set('mandolina.chA', x); S.store.set('mandolina.chB', y); drawCards(); } }, chord(x).short + ' ↔ ' + chord(y).short)));
    drawCards();
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Exercițiul 2 · Schimbări de acord cu metronom'),
      h('p.muted.small', 'Câte o măsură de 4 bătăi pentru fiecare acord. Cântă un strum pe bătaia 1 și mută degetele pe bătăile 2–4; când merge, cântă pe toate cele patru bătăi și crește tempoul.'),
      h('div.row', h('label.field', 'Primul acord', selA), h('label.field', 'Al doilea acord', selB)), presets, cards,
      h('div.row', go, beatsEl, cnt),
      h('div.row', range('Tempo', 40, 160, m.bpm, (v) => v + ' BPM', (v) => { m.bpm = v; S.store.set('mandolina.chBpm', v); }, 2), toggleBtn('Se aude acordul pe bătaia 1', true, (v) => { sound = v; }))));
  }

  function renderSongs(el) {
    let cur = S.store.get('mandolina.song', 'oda'); if (!song(cur)) cur = 'oda';
    const box = h('div.card');
    const show = (id) => {
      stopAll(); cur = id; S.store.set('mandolina.song', id);
      const sg = song(id);
      box.replaceChildren(h('div.col', { style: { gap: '4px' } }, h('h3', sg.title), h('span.small.muted', sg.by + ' · ' + sg.key + ' · măsura 4/4 · domeniu public')), tabPlayer(sg));
    };
    el.append(choice(SONGS.map((s) => [s.id, s.title]), cur, show), box,
      h('div.prose', h('p.small.muted', 'Linia de sus este corul Mi, cea de jos corul Sol; cifra este tasta (0 = cor liber). Sub tabulatură sunt numele notelor. Cele trei liniuțe oblice marchează notele lungi cântate în tremolo. Toate piesele stau în poziția I: tastele 2, 4 și 5 se iau cu degetele 1, 2 și 3, iar tasta 3 cu degetul 2.')));
    show(cur);
  }

  S.register({
    id: 'mandolina',
    name: 'Mandolină',
    family: 'Coarde',
    tagline: 'Opt corzi în patru perechi, acordate ca vioara, pană și tremolo.',
    intro: 'Patru coruri duble acordate în cvinte – Sol, Re, La, Mi – cântate cu pana. Înveți digitația de vioară, acorduri pe două-trei degete și tremolo-ul care face mandolina să cânte.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'acorduri', label: 'Acorduri', render: renderChords },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
    _data: { CHORDS, SONGS, OPEN, SCALE_G, SCALE_D, parseSong },
  });
})();
