/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul Voce (cântatul).
   Aplicația NU folosește microfonul: nu poate asculta ce cânți. Antrenează urechea, respirația, memoria melodică și înțelegerea tehnicii. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const NS = 'http://www.w3.org/2000/svg';
  const K = (k) => 'voce.' + k;
  let SCOPE = null;
  const onLeave = (fn) => { if (SCOPE) SCOPE.push(fn); S.onLeave(fn); };

  /* ------------------------------------------------------------------ date */
  const SOL = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const MAJ = [0, 2, 4, 5, 7, 9, 11];
  const PCD = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
  const INTERVALS = {
    1: ['secundă mică', 'Mi → Fa din „Oda bucuriei” (primele două note diferite)'],
    2: ['secundă mare', 'Do → Re din „Frate Ioane”'],
    3: ['terță mică', ''],
    4: ['terță mare', '„When the saints go marching in” (Do Mi Fa Sol)'],
    5: ['cvartă perfectă', 'începutul „Marșului nupțial” de Wagner („Aici vine mireasa”)'],
    6: ['cvartă mărită (tritonul)', ''],
    7: ['cvintă perfectă', '„Twinkle, twinkle, little star” (Do → Sol)'],
    8: ['sextă mică', ''],
    9: ['sextă mare', ''],
    10: ['septimă mică', ''],
    11: ['septimă mare', ''],
    12: ['octavă perfectă', '„Somewhere over the rainbow” (primele două note)'],
  };
  const dia = (m) => { const pc = ((m % 12) + 12) % 12; const d = PCD[pc] != null ? PCD[pc] : PCD[pc - 1]; return (Math.floor(m / 12) - 1) * 7 + d; };
  const hz = (m) => M.freq(m);
  const nm = (m) => M.ro(m) + ' (' + M.name(m) + ')';
  const degMidi = (deg, base) => (base == null ? 60 : base) + MAJ[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const sv = (tag, attrs, ...kids) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    kids.forEach((c) => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  };
  const fmtT = (s) => s.toFixed(1).replace('.', ',') + ' s';

  /* ------------------------------------------------------------------ css */
  function css() {
    if (document.getElementById('voce-css')) return;
    const st = document.createElement('style'); st.id = 'voce-css';
    st.textContent = `
.voce-wrap { display:flex; flex-direction:column; gap:14px; min-width:0; }
.voce-ctl { display:flex; flex-wrap:wrap; gap:10px; align-items:flex-end; }
.voce-ctl .field { min-width:130px; flex:1 1 130px; max-width:260px; }
.voce-keys { display:flex; flex-wrap:wrap; gap:6px; }
.voce-keys .btn { min-width:54px; min-height:44px; }
.voce-big { min-height:48px; padding:10px 20px; }
.voce-score { display:flex; flex-wrap:wrap; gap:6px 16px; font-size:.9rem; color:var(--muted); align-items:center; }
.voce-score b { color:var(--ink); }
.voce-fb { min-height:1.6em; font-weight:600; }
.voce-fb.good { color:var(--good); } .voce-fb.bad { color:var(--bad); }
.voce-box { border:1px solid var(--line); background:var(--surface); border-radius:12px; padding:14px; display:flex; flex-direction:column; gap:12px; min-width:0; }
.voce-ladder { display:grid; gap:3px; }
.voce-cell { height:20px; border-radius:4px; background:#1d2b28; border:1px solid var(--stage-line); transition:background .08s; }
.voce-cell.has { background:#34504a; }
.voce-cell.cur { background:#e0a443; }
.voce-cell.has.cur { background:#f6c868; }
.voce-colh { text-align:center; font-size:.7rem; color:#9db0aa; }
.voce-rowh { font-size:.72rem; color:#9db0aa; padding-right:6px; display:flex; align-items:center; justify-content:flex-end; white-space:nowrap; }
.voce-circle-wrap { display:flex; flex-direction:column; align-items:center; gap:8px; padding:6px 0; }
.voce-circle { width:170px; height:170px; border-radius:50%; background:radial-gradient(circle at 35% 30%, #f3c978, #e0a443 60%, #b9791f); transform:scale(.5); transition-property:transform; transition-timing-function:ease-in-out; box-shadow:0 0 40px rgba(224,164,67,.25); }
.voce-ring { width:200px; height:200px; display:flex; align-items:center; justify-content:center; border:2px dashed var(--stage-line); border-radius:50%; }
.voce-phase { font-family:var(--font-display); font-size:1.5rem; text-align:center; min-height:1.4em; }
.voce-count { font-size:2.2rem; font-weight:700; font-variant-numeric:tabular-nums; }
.voce-bar { height:8px; border-radius:4px; background:#1d2b28; width:100%; overflow:hidden; }
.voce-bar > i { display:block; height:100%; width:0; background:#e0a443; }
.voce-staffs { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap:6px 14px; }
.voce-staffs svg { width:100%; max-width:460px; height:auto; }
.voce-staff text { fill:var(--ink); font:600 11px var(--font-body); text-anchor:middle; }
.voce-staff .ln { stroke:var(--muted); stroke-width:1; }
.voce-staff .bar { stroke:var(--ink); stroke-width:1.2; }
.voce-staff .clef { fill:none; stroke:var(--ink); stroke-width:1.8; stroke-linecap:round; }
.voce-n { color:var(--ink); }
.voce-n.on { color:#d1832a; }
.voce-n .hd { fill:currentColor; stroke:currentColor; }
.voce-n .hd.o { fill:var(--surface); }
.voce-n .st { stroke:currentColor; stroke-width:1.3; fill:none; }
.voce-n text { fill:currentColor; }
.voce-n .lyr { font-weight:500; fill:var(--muted); }
.voce-n.on .lyr { fill:currentColor; }
.voce-tap { min-height:96px; font-size:1.2rem; width:100%; max-width:420px; }
.voce-kb { display:block; }
.voce-kb rect { cursor:pointer; }
.voce-slots { display:flex; gap:6px; flex-wrap:wrap; min-height:44px; }
.voce-slot { min-width:48px; min-height:44px; border:2px dashed var(--line); border-radius:8px; display:flex; align-items:center; justify-content:center; font-weight:700; }
.voce-slot.f { border-style:solid; border-color:var(--brass); background:var(--brass-soft); }
.voce-slot.bad { border-color:var(--bad); }
.voce-table { width:100%; border-collapse:collapse; font-size:.92rem; }
.voce-table th, .voce-table td { text-align:left; padding:6px 8px; border-bottom:1px solid var(--line); }
.voce-check { display:flex; gap:10px; align-items:flex-start; padding:6px 0; }
.voce-check input { width:22px; height:22px; margin-top:2px; flex:none; }
.voce-anat text { font:600 9px var(--font-body); fill:var(--muted); }
.voce-anat .part { fill:none; stroke:var(--ink); stroke-width:1.6; transition:stroke .15s, fill .15s; }
.voce-anat .part.hot { stroke:#d1832a; fill:var(--brass-soft); stroke-width:2.6; }
.voce-anat .mv { transition:transform 1.6s ease-in-out; transform-box:fill-box; }
.voce-anat.in .dia { transform:translateY(12px); }
.voce-anat.in .lungs { transform:scaleY(1.08) scaleX(1.05); transform-origin:50% 0; }
.voce-anat.in .belly { transform:scaleX(1.07); }
.voce-pitch { position:relative; height:200px; width:54px; border:1px solid var(--stage-line); border-radius:8px; }
.voce-dot { position:absolute; left:50%; width:22px; height:22px; margin-left:-11px; margin-top:-11px; border-radius:50%; background:#e0a443; }
@media (prefers-reduced-motion: reduce) { .voce-circle, .voce-anat .mv { transition-duration:.01s !important; } }
`;
    document.head.append(st);
  }
  css();

  /* ------------------------------------------------------------------ sunet */
  // Pian sintetic (referință și demo) și „ghid vocal” sinusoidal cu vibrato ușor.
  function pno(m, when, dur, gain) {
    return A.tone(hz(m), { partials: [1, 0.5, 0.25, 0.12, 0.06], when: when, dur: dur || 0.9, gain: gain == null ? 0.28 : gain, attack: 0.004, decay: 0.5, sustain: 0.1, release: 0.3, cutoff: 3500 });
  }
  function vox(m, when, dur, gain) {
    return A.tone(hz(m), { partials: [1, 0.18, 0.07], when: when, dur: dur, gain: gain == null ? 0.2 : gain, attack: 0.05, release: 0.12, vibrato: { rate: 5.2, depth: 12, delay: 0.3 } });
  }
  function clk(when, accent, gain) {
    A.tone(accent ? 1568 : 1046, { when: when, dur: 0.03, type: 'square', gain: gain == null ? 0.1 : gain, release: 0.03 });
  }
  function sess() {
    const hs = [], ts = []; let dead = false;
    return {
      add(x) { if (x) hs.push(x); return x; },
      at(time, fn) { ts.push(setTimeout(() => { if (!dead) fn(); }, Math.max(0, (time - A.now()) * 1000))); },
      stop() { dead = true; ts.forEach(clearTimeout); hs.forEach((x) => { try { x.stop(); } catch (e) { /* ignorat */ } }); },
    };
  }
  // „Deținător” de sesiune de redare: pornire/oprire curată + oprire la părăsirea paginii.
  function holder(onStop) {
    let s = null;
    const p = {
      get on() { return !!s; },
      begin() { p.end(); s = sess(); return s; },
      end() { if (s) { const x = s; s = null; x.stop(); if (onStop) onStop(); } },
    };
    onLeave(() => p.end());
    return p;
  }
  // Notă de referință ținută (sinus), pornește/oprește.
  function holdTone(getMidi, btn, labels) {
    let t = null;
    const stop = () => { if (t) { t.stop(); t = null; } btn.setAttribute('aria-pressed', 'false'); btn.textContent = labels[0]; };
    onLeave(stop);
    btn.addEventListener('click', () => {
      if (t) { stop(); return; }
      t = vox(getMidi(), 0, null, 0.22); btn.setAttribute('aria-pressed', 'true'); btn.textContent = labels[1];
    });
    return { stop };
  }
  function makeScore(key, label) {
    const st = S.store.get(K(key), { right: 0, total: 0, best: 0 });
    let streak = 0;
    const a = h('b', ''), b = h('b', ''), c = h('b', '');
    const el = h('div.voce-score', h('span', label || 'Corecte: ', a), h('span', 'Serie: ', b), h('span', 'Cea mai bună serie: ', c));
    const draw = () => { a.textContent = st.right + ' / ' + st.total; b.textContent = streak; c.textContent = st.best; };
    draw();
    return {
      el,
      add(ok) { st.total++; if (ok) { st.right++; streak++; st.best = Math.max(st.best, streak); } else streak = 0; S.store.set(K(key), st); draw(); },
    };
  }

  /* ------------------------------------------------------------------ portativ SVG */
  function drawClef(svg, x, yG) {
    const g = sv('g', { transform: 'translate(' + x + ',' + yG + ')' });
    g.append(sv('path', { class: 'clef', d: 'M -2 21 C 4 25 9 20 6 14 L 2.5 -33 C 2 -41 -6 -39 -6 -31 C -6 -21 5 -13 9 -5 C 13 4 7 12 -1 10 C -8 8 -8 -3 0 -5 C 5 -6 8 0 4 4' }));
    svg.append(g);
  }
  /* bars: [{notes:[{m, b, syl?, txt?}]}]. o: {W, first, last, lines:[fn(note)->text]} */
  function staff(o) {
    const W = o.W || 380, sp = 9, yt = 30, yb = yt + 4 * sp, lines = o.lines || [];
    const H = lines.length ? yb + 40 + lines.length * 14 : yb + 38;
    const svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'voce-staff', role: 'img', 'aria-label': o.label || 'Portativ' });
    for (let i = 0; i < 5; i++) svg.append(sv('line', { class: 'ln', x1: 4, x2: W - 4, y1: yt + i * sp, y2: yt + i * sp }));
    drawClef(svg, 18, yb - sp);
    let x0 = 38;
    if (o.time) {
      svg.append(sv('text', { x: 40, y: yt + 2 * sp - 1, style: 'font-size:17px;font-weight:800' }, o.time[0]));
      svg.append(sv('text', { x: 40, y: yt + 4 * sp - 1, style: 'font-size:17px;font-weight:800' }, o.time[1]));
      x0 = 54;
    }
    const bw = (W - x0 - 6) / o.bars.length, yOf = (m) => yb - (dia(m) - 30) * sp / 2;
    svg.append(sv('line', { class: 'bar', x1: x0 - 4, x2: x0 - 4, y1: yt, y2: yb }));
    const items = [], beams = [];
    o.bars.forEach((bar, bi) => {
      const bx = x0 + bi * bw; let start = 0; const total = bar.total || 4, pos = [];
      bar.notes.forEach((n, ni) => {
        const x = bx + 12 + (start / total) * (bw - 20), y = yOf(n.m), g = sv('g', { class: 'voce-n' });
        const d = dia(n.m);
        for (let l = 28; l >= d; l -= 2) g.append(sv('line', { class: 'ln', x1: x - 8, x2: x + 8, y1: yOf(M.midi('C4')) + (28 - l) * sp / 2, y2: yOf(M.midi('C4')) + (28 - l) * sp / 2, style: 'stroke:var(--ink)' }));
        for (let l = 40; l <= d; l += 2) g.append(sv('line', { class: 'ln', x1: x - 8, x2: x + 8, y1: yb - (l - 30) * sp / 2, y2: yb - (l - 30) * sp / 2, style: 'stroke:var(--ink)' }));
        const hollow = n.b >= 2;
        g.append(sv('ellipse', { class: 'hd' + (hollow ? ' o' : ''), cx: x, cy: y, rx: 5.4, ry: 3.9, transform: 'rotate(-20 ' + x + ' ' + y + ')', 'stroke-width': 1.4 }));
        const up = d < 34, sx = up ? x + 5 : x - 5, ye = up ? y - 27 : y + 27;
        if (n.b < 4) g.append(sv('line', { class: 'st', x1: sx, x2: sx, y1: y, y2: ye }));
        if (n.b === 1.5 || n.b === 3) g.append(sv('circle', { cx: x + 10, cy: y - (d % 2 === 0 ? 4.5 : 0), r: 1.6, fill: 'currentColor' }));
        pos.push({ n, x, y, sx, ye, up, start, g, flag: n.b === 0.5 });
        start += n.b;
        lines.forEach((fn, li) => { const t = fn(n); if (t) g.append(sv('text', { x: x, y: yb + 38 + li * 14, class: li ? 'lyr' : '' }, t)); });
        svg.append(g); items.push({ g: g, note: n });
      });
      // grinzi pentru perechi de optimi pe aceeași bătaie, altfel steag
      for (let i = 0; i < pos.length; i++) {
        const p = pos[i], q = pos[i + 1];
        if (!p.flag) continue;
        if (q && q.flag && p.start % 1 === 0 && p.up === q.up) {
          const e = p.up ? Math.min(p.ye, q.ye) : Math.max(p.ye, q.ye);
          p.g.append(sv('line', { class: 'st', x1: p.sx, x2: p.sx, y1: p.y, y2: e })); q.g.append(sv('line', { class: 'st', x1: q.sx, x2: q.sx, y1: q.y, y2: e }));
          p.g.append(sv('line', { class: 'st', x1: p.sx, x2: q.sx, y1: e, y2: e, 'stroke-width': 3 }));
          i++;
        } else {
          const d = p.up ? 1 : -1;
          p.g.append(sv('path', { class: 'st', d: 'M ' + p.sx + ' ' + p.ye + ' q ' + 7 + ' ' + d * 5 + ' ' + 4 + ' ' + d * 14 }));
        }
      }
      const lx = bx + bw;
      svg.append(sv('line', { class: 'bar', x1: lx, x2: lx, y1: yt, y2: yb }));
      if (o.last && bi === o.bars.length - 1) svg.append(sv('line', { class: 'bar', x1: lx - 4, x2: lx - 4, y1: yt, y2: yb, style: 'stroke-width:3.2' }));
    });
    return { svg, items };
  }

  /* ------------------------------------------------------------------ widgeturi comune */
  function field(label, control) { return h('label.field', label, control); }
  function sel(opts, val, onchange) {
    const s = h('select.input', { onchange: () => onchange && onchange(s.value) }, opts.map((o) => h('option', { value: o[0], selected: String(o[0]) === String(val) }, o[1])));
    return s;
  }

  /* Motor de faze cronometrate (respirație, ghiduri pas cu pas). */
  function phaseWidget(el, o) {
    o = o || {};
    const circle = o.circle !== false;
    const ph = h('div.voce-phase', 'Apasă „Pornește”'), cnt = h('div.voce-count', '–'), bar = h('i'), info = h('div.muted.small', '');
    const circ = h('div.voce-circle'), ring = h('div.voce-ring', circ);
    const stage = h('div.stage', h('div.voce-circle-wrap', circle && ring, ph, circle && cnt, h('div.voce-bar', bar), info));
    let cfg = { phases: [], cycles: 1 }, timer = null, idx = 0, cyc = 1, t0 = 0, running = false;
    const sound = { on: true };
    const cue = (k) => { if (!sound.on) return; try { A.tone(k === 'in' ? 392 : k === 'out' ? 262 : 330, { dur: 0.18, gain: 0.07, attack: 0.02, release: 0.1 }); } catch (e) { /* ignorat */ } };
    function setPhase(i) {
      idx = i; const p = cfg.phases[i]; t0 = performance.now();
      ph.textContent = p.label; info.textContent = (p.sub || '') + (cfg.cycles > 1 ? (p.sub ? ' · ' : '') + 'Ciclul ' + cyc + ' din ' + cfg.cycles : '');
      bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth;
      bar.style.transition = 'width ' + p.secs + 's linear'; bar.style.width = '100%';
      if (circle) { circ.style.transitionDuration = p.secs + 's'; circ.style.transform = 'scale(' + p.scale + ')'; }
      cnt.textContent = Math.ceil(p.secs); cue(p.cue);
    }
    function stop(done) {
      if (timer) clearInterval(timer); timer = null; running = false; btn.textContent = 'Pornește'; btn.classList.add('primary');
      bar.style.transition = 'none'; bar.style.width = '0';
      if (circle) { circ.style.transitionDuration = '.6s'; circ.style.transform = 'scale(.5)'; }
      cnt.textContent = '–';
      if (done) { ph.textContent = 'Gata. Bravo!'; info.textContent = o.doneText || ''; if (o.onDone) o.onDone(cfg.cycles); } else { ph.textContent = 'Oprit'; info.textContent = ''; }
    }
    function start() {
      if (running) { stop(false); return; }
      A.ctx(); running = true; cyc = 1; btn.textContent = 'Oprește'; btn.classList.remove('primary'); setPhase(0);
      timer = setInterval(() => {
        const p = cfg.phases[idx], el_ = (performance.now() - t0) / 1000;
        if (el_ >= p.secs) {
          if (idx + 1 < cfg.phases.length) setPhase(idx + 1);
          else if (cyc < cfg.cycles) { cyc++; setPhase(0); } else stop(true);
        } else cnt.textContent = Math.ceil(p.secs - el_);
      }, 100);
    }
    const btn = h('button.btn.primary.voce-big', { type: 'button', onclick: start }, 'Pornește');
    const snd = h('input', { type: 'checkbox', checked: true, onchange: () => (sound.on = snd.checked) });
    const ctl = h('div.row', { style: { alignItems: 'center', gap: '14px', flexWrap: 'wrap' } }, btn, o.sound !== false && h('label.small', { style: { display: 'flex', gap: '6px', alignItems: 'center' } }, snd, 'Semnale sonore discrete'));
    onLeave(() => { if (timer) clearInterval(timer); timer = null; running = false; });
    el.append(stage, ctl);
    return { set(c) { if (running) stop(false); cfg = c; if (circle) { circ.style.transitionDuration = '.3s'; circ.style.transform = 'scale(.5)'; } ph.textContent = 'Apasă „Pornește”'; info.textContent = ''; cnt.textContent = '–'; }, stop: () => running && stop(false) };
  }

  const BREATHS = {
    calm: { name: 'Calmă: inspir 4 s, expir 6 s', phases: [{ label: 'Inspiră pe nas', secs: 4, scale: 1, cue: 'in', sub: 'Lasă abdomenul și coastele inferioare să se extindă' }, { label: 'Expiră lent', secs: 6, scale: 0.5, cue: 'out', sub: 'Expir liniștit, pe gură, fără efort' }] },
    lung: { name: 'Expir lung: inspir 4 s, expir 8 s pe „sss”', phases: [{ label: 'Inspiră', secs: 4, scale: 1, cue: 'in', sub: 'Inspir fără să ridici umerii' }, { label: 'Expiră pe „sssss”', secs: 8, scale: 0.5, cue: 'out', sub: 'Un șuierat egal, ca un fir subțire de aer' }] },
    pauza: { name: 'Cu pauză: inspir 4, oprire 2, expir 6', phases: [{ label: 'Inspiră', secs: 4, scale: 1, cue: 'in', sub: 'Pe nas sau pe gură, după cum îți vine natural' }, { label: 'Oprește aerul, ușor', secs: 2, scale: 1, cue: 'hold', sub: 'Fără să încordezi gâtul; simplă pauză' }, { label: 'Expiră', secs: 6, scale: 0.5, cue: 'out', sub: 'Eliberează aerul treptat' }] },
    cutie: { name: 'Pătrată: 4 – 4 – 4 – 4', phases: [{ label: 'Inspiră', secs: 4, scale: 1, cue: 'in' }, { label: 'Oprește', secs: 4, scale: 1, cue: 'hold' }, { label: 'Expiră', secs: 4, scale: 0.5, cue: 'out' }, { label: 'Oprește', secs: 4, scale: 0.5, cue: 'hold' }], sub: '' },
    hm: { name: 'Expir pe „hm”: inspir 3 s, expir 8 s', phases: [{ label: 'Inspiră', secs: 3, scale: 1, cue: 'in', sub: 'Inspir scurt, relaxat' }, { label: 'Expiră pe „hmmm”', secs: 8, scale: 0.5, cue: 'out', sub: 'Buzele ușor lipite; simte vibrația la buze și nas' }] },
  };
  function breathTrainer(el, startId) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const total = () => S.store.get(K('breath.total'), 0);
    const tot = h('p.muted.small', 'Cicluri de respirație exersate în total: ' + total());
    let pid = startId || 'calm', cycles = 6;
    const ctl = h('div.voce-ctl');
    const w = { pw: null };
    const cfg = () => ({ phases: BREATHS[pid].phases, cycles });
    const s1 = sel(Object.keys(BREATHS).map((k) => [k, BREATHS[k].name]), pid, (v) => { pid = v; w.pw.set(cfg()); });
    const s2 = sel([[4, '4 cicluri'], [6, '6 cicluri'], [8, '8 cicluri'], [10, '10 cicluri']], cycles, (v) => { cycles = +v; w.pw.set(cfg()); });
    ctl.append(field('Exercițiu', s1), field('Durată', s2));
    wrap.append(ctl);
    w.pw = phaseWidget(wrap, { onDone: (n) => { S.store.set(K('breath.total'), total() + n); tot.textContent = 'Cicluri de respirație exersate în total: ' + total(); }, doneText: 'Dacă te-ai amețit, oprește-te și respiră normal.' });
    w.pw.set(cfg());
    wrap.append(tot, h('p.small.muted', 'Respiră confortabil, nu forța. Dacă simți amețeală, oprește exercițiul și respiră normal.'));
  }

  /* Cronometru de expirație (se măsoară singur: apeși când începi și când termini). */
  function stopwatch(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const MODES = { s: ['„sss” (șuierat egal)', 'Inspiră liniștit, apoi pornește cronometrul și expiră pe „sssss” cât mai egal.'], hm: ['„hmmm” (zumzet cu buzele lipite)', 'Zumzet ușor, pe o notă comodă, cu buzele lipite.'], zz: ['„zzz” (șuierat sonor)', 'Ca „sss”, dar cu vibrație în gât; poți simți vibrația cu degetele pe gât.'] };
    let mode = 's', t0 = 0, raf = null;
    const out = h('div.num', { style: { fontSize: '2.4rem', fontWeight: 700 } }, '0,0 s'), hint = h('p.muted.small', MODES.s[1]), best = h('p.small', '');
    const showBest = () => { const b = S.store.get(K('sw.' + mode), 0); best.textContent = b ? 'Cel mai bun timp înregistrat la acest sunet: ' + fmtT(b) : 'Încă n-ai un timp înregistrat la acest sunet.'; };
    const btn = h('button.btn.primary.voce-big', { type: 'button' }, 'Pornesc expirația');
    const stop = () => { cancelAnimationFrame(raf); raf = null; };
    onLeave(stop);
    btn.onclick = () => {
      if (raf == null) { t0 = performance.now(); btn.textContent = 'Am terminat expirația'; btn.classList.remove('primary'); const f = () => { out.textContent = fmtT((performance.now() - t0) / 1000); raf = requestAnimationFrame(f); }; f(); }
      else { const t = (performance.now() - t0) / 1000; stop(); out.textContent = fmtT(t); btn.textContent = 'Pornesc expirația'; btn.classList.add('primary'); const b = S.store.get(K('sw.' + mode), 0); if (t > b) { S.store.set(K('sw.' + mode), +t.toFixed(1)); } showBest(); }
    };
    const s = sel(Object.keys(MODES).map((k) => [k, MODES[k][0]]), mode, (v) => { mode = v; hint.textContent = MODES[v][1]; out.textContent = '0,0 s'; showBest(); });
    wrap.append(h('div.voce-ctl', field('Sunet', s)), h('div.voce-box', out, btn, hint, best, h('p.small.muted', 'Contează mai mult ca sunetul să fie egal și relaxat decât durata. Nu te compara cu alții, doar cu tine din săptămâna trecută.')));
    showBest();
  }

  /* Ghid pas cu pas cu timer (postură, buze, „ng”...). */
  function stepGuide(el, steps, title) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    wrap.append(h('h3', title));
    phaseWidget(wrap, { circle: false, sound: false, onDone: () => {} }).set({ phases: steps.map((s) => ({ label: s.label, secs: s.secs, sub: s.sub, scale: 1 })), cycles: 1 });
  }

  /* Sirenă: glissando de la o notă la octava ei și înapoi (ghid sinusoidal). */
  function siren(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    let base = S.store.get(K('siren.base'), 55), tone = null, timer = null, t0 = 0;
    const dot = h('div.voce-dot'), box = h('div.voce-pitch', dot), lab = h('div.muted.small', 'Apasă pe „Pornește sirena”'), btn = h('button.btn.primary', { type: 'button' }, 'Pornește sirena');
    const stage = h('div.stage.row', { style: { alignItems: 'center', gap: '20px' } }, box, h('div.col', { style: { gap: '8px' } }, lab, btn));
    const stop = () => { if (timer) clearInterval(timer); timer = null; if (tone) { tone.stop(); tone = null; } btn.textContent = 'Pornește sirena'; btn.classList.add('primary'); dot.style.top = '90%'; };
    onLeave(stop);
    btn.onclick = () => {
      if (timer) { stop(); return; }
      const f0 = hz(base); tone = A.tone(f0, { partials: [1, 0.2, 0.08], dur: null, gain: 0.2, attack: 0.1, release: 0.2 }); t0 = performance.now(); btn.textContent = 'Oprește'; btn.classList.remove('primary');
      timer = setInterval(() => {
        const t = (performance.now() - t0) / 1000, T = 8;
        if (t > T) { stop(); lab.textContent = 'Gata. Repetă pe o altă notă de pornire.'; return; }
        const x = t < T / 2 ? t / (T / 2) : 2 - t / (T / 2), semis = 12 * (0.5 - 0.5 * Math.cos(Math.PI * x));
        tone.setFreq(f0 * Math.pow(2, semis / 12), 0.03); dot.style.top = (90 - semis / 12 * 80) + '%'; lab.textContent = 'Acum: ' + M.ro(Math.round(base + semis));
      }, 40);
    };
    wrap.append(h('div.voce-ctl', field('Nota de pornire', sel(range(41, 69).map((m) => [m, nm(m)]), base, (v) => { base = +v; S.store.set(K('siren.base'), base); }))), stage, h('p.small.muted', 'Urmărește bila cu vocea pe „u” sau „ng”, ca o sirenă, fără salturi. Oprește-te dacă te forțezi la nota înaltă; poți coborî nota de pornire.'));
  }
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };

  /* Explorator de înălțime: glisezi un cursor și auzi un sunet continuu. */
  function explorer(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    let tone = null, m = 60;
    const lab = h('div.num', { style: { fontSize: '1.4rem', fontWeight: 700 } }, nm(60) + ' · ' + hz(60).toFixed(0) + ' Hz');
    const r = h('input', { type: 'range', min: 40, max: 84, value: 60, step: 1, 'aria-label': 'Înălțimea sunetului', style: { width: '100%' }, oninput: () => { m = +r.value; lab.textContent = nm(m) + ' · ' + hz(m).toFixed(0) + ' Hz'; if (tone) tone.setFreq(hz(m), 0.03); } });
    const btn = h('button.btn.primary.voce-big', { type: 'button' }, 'Ține sunetul');
    const stop = () => { if (tone) { tone.stop(); tone = null; } btn.textContent = 'Ține sunetul'; btn.classList.add('primary'); };
    onLeave(stop);
    btn.onclick = () => { if (tone) stop(); else { tone = A.tone(hz(m), { partials: [1, 0.2, 0.08], dur: null, gain: 0.2, attack: 0.08 }); btn.textContent = 'Oprește'; btn.classList.remove('primary'); } };
    wrap.append(h('div.voce-box', lab, r, btn, h('p.small.muted', 'Cântă împreună cu sunetul pe „a” sau „u”. Urcă sau coboară numai cât e comod: unde simți efort sau încordare, ai ajuns la marginea ambitusului tău de azi. E normal ca limita să difere de la o zi la alta.')));
  }

  /* Încălzire: gamă pe 5 note, cursor, metronom, transpunere. */
  function warmup(el, compact) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const SEQ = [0, 2, 4, 5, 7, 5, 4, 2, 0], N = SEQ.length + 2; // pas 0 = nota de pornire, 10 = respirație
    const st = Object.assign({ start: 57, rounds: 5, dir: 1, mode: 'guide', vowel: 'a', bpm: 66 }, S.store.get(K('wu'), {}));
    const save = () => S.store.set(K('wu'), st);
    const DEGS = ['I', 'II', 'III', 'IV', 'V'], rowOf = [0, 1, 2, 3, 4];
    const grid = h('div.voce-ladder', { style: { gridTemplateColumns: '28px repeat(' + N + ', 1fr)' } });
    const cells = [];
    for (let r = 4; r >= 0; r--) {
      grid.append(h('div.voce-rowh', DEGS[r]));
      for (let c = 0; c < N; c++) { const on = c >= 1 && c <= 9 && SEQ[c - 1] === [0, 2, 4, 5, 7][r]; const d = h('div.voce-cell' + (on ? '.has' : '')); grid.append(d); (cells[c] = cells[c] || []).push(d); }
    }
    grid.append(h('div'));
    for (let c = 0; c < N; c++) grid.append(h('div.voce-colh', c === 0 ? 'start' : c === N - 1 ? 'aer' : String(c)));
    const status = h('div', { style: { fontWeight: 600 } }, 'Alege nota și apasă „Pornește”.'), vowelEl = h('div.muted.small', '');
    const queue = []; let n = 0, m = null;
    const baseOf = (round) => st.start + st.dir * round;
    const showV = () => (vowelEl.textContent = 'Cântă toate cele 9 note pe vocala „' + st.vowel + '”, legat, fără să te oprești între ele. Pe pasul „start” doar asculți nota, pe pasul „aer” respiri.');
    function clear() { cells.forEach((col) => col.forEach((c) => c.classList.remove('cur'))); }
    function stop() { if (m && m.running) m.stop(); queue.length = 0; clear(); btn.textContent = 'Pornește'; btn.classList.add('primary'); }
    function startRun() {
      if (m && m.running) { stop(); status.textContent = 'Oprit.'; return; }
      if (baseOf(st.rounds - 1) + 7 > 80 || baseOf(st.rounds - 1) < 33) { status.textContent = 'Nota de pornire e prea la margine pentru atâtea runde; alege o altă notă sau mai puține runde.'; return; }
      n = 0; queue.length = 0;
      m = S.metronome({ bpm: st.bpm, steps: N, stepsPerBeat: 1,
        onSchedule(step, time) {
          const round = Math.floor(n / N); n++;
          if (round >= st.rounds) { setTimeout(() => { m.stop(); status.textContent = 'Gata: ' + st.rounds + ' runde. Bună treabă! Odihnește-te puțin.'; }, 0); return; }
          const b = baseOf(round), spb = 60 / m.bpm; queue.push({ round, step, b });
          if (step === 0) pno(b, time, spb * 1.6, 0.3);
          else if (step < N - 1) { const mm = b + SEQ[step - 1]; if (st.mode === 'demo') pno(mm, time, spb * 0.92, 0.28); else if (st.mode === 'guide') pno(mm, time, spb * 0.92, 0.1); }
        },
        onStep(step) { const q = queue.shift(); if (!q) return; clear(); cells[step].forEach((c) => c.classList.add('cur')); status.textContent = 'Runda ' + (q.round + 1) + ' din ' + st.rounds + ' · pornire ' + nm(q.b) + (step === 0 ? ' · ascultă nota' : step === N - 1 ? ' · respiră' : ' · treapta ' + ['I','II','III','IV','V'][[0,2,4,5,7].indexOf(SEQ[step - 1])] + ': ' + M.ro(q.b + SEQ[step - 1])); },
        onStop() { clear(); btn.textContent = 'Pornește'; btn.classList.add('primary'); } });
      m.start(); btn.textContent = 'Oprește'; btn.classList.remove('primary');
    }
    const btn = h('button.btn.primary.voce-big', { type: 'button', onclick: startRun }, 'Pornește');
    const listen = h('button.btn', { type: 'button', onclick: () => { pno(st.start, 0, 2, 0.32); } }, 'Ascultă nota de pornire');
    const hold = h('button.btn', { type: 'button', 'aria-pressed': 'false' }, 'Ține nota (referință)');
    holdTone(() => st.start, hold, ['Ține nota (referință)', 'Oprește nota']);
    const bpmL = h('span.num', st.bpm + ' BPM');
    const bpm = h('input', { type: 'range', min: 44, max: 100, value: st.bpm, 'aria-label': 'Tempo', oninput: () => { st.bpm = +bpm.value; bpmL.textContent = st.bpm + ' BPM'; if (m) m.bpm = st.bpm; save(); } });
    const PRESET = [['', 'Sugestii orientative'], [60, 'Soprană: Do4'], [57, 'Mezzosoprană: La3'], [55, 'Alto: Sol3'], [48, 'Tenor: Do3'], [45, 'Bariton: La2'], [41, 'Bas: Fa2']];
    const startSel = sel(range(40, 66).map((x) => [x, nm(x)]), st.start, (v) => { st.start = +v; save(); stop(); });
    wrap.append(
      h('div.voce-ctl',
        field('Nota de pornire', startSel),
        field('Punct de plecare orientativ', sel(PRESET, '', (v) => { if (v) { st.start = +v; startSel.value = v; save(); stop(); } })),
        field('Vocala', sel(['a', 'e', 'i', 'o', 'u', 'mi-a-ma'].map((v) => [v, v]), st.vowel, (v) => { st.vowel = v; showV(); save(); })),
        field('Ce cântă pianul', sel([['demo', 'Pianul cântă toată gama (demo)'], ['guide', 'Pian încet ca ghid'], ['self', 'Doar nota de pornire']], st.mode, (v) => { st.mode = v; save(); })),
        field('Număr de runde', sel([3, 4, 5, 6, 8].map((x) => [x, x]), st.rounds, (v) => { st.rounds = +v; save(); })),
        field('Direcția transpunerii', sel([[1, 'Urcă semiton cu semiton'], [-1, 'Coboară semiton cu semiton']], st.dir, (v) => { st.dir = +v; save(); stop(); }))),
      h('div.stage', grid, status, h('div.row', { style: { alignItems: 'center', gap: '12px', flexWrap: 'wrap' } }, btn, listen, hold), h('div.row', { style: { alignItems: 'center', gap: '10px' } }, h('span.small.muted', 'Tempo'), bpm, bpmL)),
      vowelEl, !compact && h('p.small.muted', 'Gama pe 5 note: 1–2–3–4–5–4–3–2–1 (Do–Re–Mi–Fa–Sol–Fa–Mi–Re–Do pe nota de pornire aleasă). După fiecare rundă, nota de pornire se mută cu un semiton. Încetează dacă simți încordare sau durere.'));
    showV();
    onLeave(stop);
  }

  /* Gama Do major cu silabe, cifre și litere; ținere Do. */
  function solfLadder(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const keys = h('div.voce-keys'), info = h('div.muted.small', 'Apasă o treaptă ca să o auzi (pian).');
    let shift = 0;
    const btns = [];
    for (let i = 0; i < 8; i++) {
      const deg = i, b = h('button.btn', { type: 'button', style: { flexDirection: 'column', display: 'inline-flex', minHeight: '64px', minWidth: '58px', gap: '2px' },
        onclick: () => { pno(degMidi(deg, 60 + shift), 0, 1, 0.3); info.textContent = SOL[deg % 7] + (deg === 7 ? ' (octava)' : '') + ' · treapta ' + (deg % 7 + 1) + (deg === 7 ? ' = 8' : '') + ' · litera ' + LET[deg % 7]; } },
        h('span', { style: { fontWeight: 700 } }, SOL[i % 7] + (i === 7 ? '’' : '')), h('span.small.muted', String(i + 1) + ' · ' + LET[i % 7]));
      btns.push(b); keys.append(b);
    }
    const seq = holder(() => btns.forEach((b) => b.classList.remove('on')));
    const up = h('button.btn.primary', { type: 'button', onclick: () => play(false) }, 'Gama în sus'), dn = h('button.btn', { type: 'button', onclick: () => play(true) }, 'Gama în jos');
    function play(rev) {
      const s = seq.begin(), t0 = A.now() + 0.05, order = range(0, 7); if (rev) order.reverse();
      order.forEach((d, i) => { const t = t0 + i * 0.6; s.add(pno(degMidi(d, 60 + shift), t, 0.55, 0.3)); s.at(t, () => { btns.forEach((b) => b.classList.remove('on')); btns[d].classList.add('on'); info.textContent = SOL[d % 7] + ' · ' + (d + 1); }); });
      s.at(t0 + 8 * 0.6, () => seq.end());
    }
    const ref = h('button.btn', { type: 'button', 'aria-pressed': 'false' }, 'Ține Do (referință)');
    holdTone(() => 60 + shift, ref, ['Ține Do (referință)', 'Oprește nota']);
    wrap.append(h('div.scroll-x', keys), h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, up, dn, ref, field('Registru', sel([[0, 'Do central (Do4)'], [-12, 'O octavă mai jos (Do3)'], [12, 'O octavă mai sus (Do5)']], 0, (v) => { shift = +v; }))), info);
  }

  /* ------------------------------------------------------------------ antrenament de auz */
  function intervalTrainer(el, compact) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const st = Object.assign({ level: 1, dir: 'up' }, S.store.get(K('iv.set'), {}));
    const score = makeScore('iv'), fb = h('div.voce-fb', ''), keys = h('div.voce-keys'), nxt = h('button.btn.primary', { type: 'button', disabled: true }, 'Următorul interval');
    const LV = { 1: [2, 4, 5, 7, 12], 2: [2, 3, 4, 5, 7, 9, 12], 3: range(1, 12) };
    let q = null, answered = true;
    const p = holder();
    const play = () => {
      if (!q) return; const s = p.begin(), t = A.now() + 0.05, a = q.a, b = q.b;
      if (st.dir === 'harm') { s.add(pno(a, t, 1.6, 0.26)); s.add(pno(b, t, 1.6, 0.26)); }
      else { s.add(pno(a, t, 0.9, 0.3)); s.add(pno(b, t + 1, 1.2, 0.3)); }
    };
    function ask() {
      const set = LV[st.level], iv = pick(set), down = st.dir === 'down' || (st.dir === 'mix' && rnd(2) === 0), base = 50 + rnd(18);
      q = { iv, a: down ? base + iv : base, b: down ? base : base + iv }; if (!down) { q.a = base; q.b = base + iv; }
      answered = false; fb.textContent = 'Ascultă și alege intervalul.'; fb.className = 'voce-fb'; nxt.disabled = true; buildKeys(); play();
    }
    function buildKeys() {
      keys.replaceChildren();
      LV[st.level].forEach((iv) => keys.append(h('button.btn', { type: 'button', onclick: () => answer(iv) }, INTERVALS[iv][0])));
    }
    function answer(iv) {
      if (answered || !q) return; answered = true; const ok = iv === q.iv; score.add(ok);
      const hint = INTERVALS[q.iv][1];
      fb.textContent = (ok ? 'Corect! ' : 'Nu chiar. Era ') + INTERVALS[q.iv][0] + ' (' + q.iv + ' semitonuri' + (st.dir === 'harm' ? ', cântate odată' : '') + '): ' + M.ro(q.a) + ' → ' + M.ro(q.b) + '.' + (hint ? ' Ajutor de memorie (orientativ): ' + hint + '.' : '');
      fb.className = 'voce-fb ' + (ok ? 'good' : 'bad'); nxt.disabled = false;
    }
    nxt.onclick = ask;
    const lvl = sel([[1, 'Nivel 1: 2M, 3M, 4P, 5P, 8P'], [2, 'Nivel 2: + 3m, 6M'], [3, 'Nivel 3: toate, 1–12 semitonuri']], st.level, (v) => { st.level = +v; S.store.set(K('iv.set'), st); ask(); });
    const dir = sel([['up', 'În sus (melodic)'], ['down', 'În jos (melodic)'], ['mix', 'Sus sau jos'], ['harm', 'Simultan (armonic)']], st.dir, (v) => { st.dir = v; S.store.set(K('iv.set'), st); ask(); });
    wrap.append(h('div.voce-ctl', field('Nivel', lvl), field('Direcție', dir)),
      h('div.voce-box', h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, h('button.btn.voce-big', { type: 'button', onclick: () => { A.ctx(); if (!q) ask(); else play(); } }, 'Ascultă din nou'), nxt), keys, fb, score.el),
      !compact && h('p.small.muted', 'Intervalul e distanța dintre două note, în semitonuri (jumătăți de ton). Încearcă să-l cânți în minte sau cu voce joasă după ce l-ai auzit: așa se leagă urechea de voce.'));
    buildKeys(); fb.textContent = 'Apasă „Ascultă din nou” ca să începi.';
  }

  function degreeTrainer(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const score = makeScore('deg'), fb = h('div.voce-fb', 'Apasă „Ascultă” ca să începi.'), keys = h('div.voce-keys');
    let lvl = S.store.get(K('deg.lvl'), 1), q = null, answered = true;
    const SETS = { 1: [0, 2, 4], 2: [0, 1, 2, 3, 4], 3: range(0, 6) };
    const p = holder();
    const play = () => {
      if (q == null) return; const s = p.begin(), t = A.now() + 0.05, ch = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]];
      ch.forEach((c, i) => c.forEach((x) => s.add(pno(48 + x, t + i * 0.55, 0.5, 0.15))));
      s.add(pno(60 + MAJ[q], t + 2.5, 1.3, 0.34));
    };
    function ask() { q = pick(SETS[lvl]); answered = false; fb.textContent = 'Ai auzit Do–Fa–Sol–Do (cadența), apoi nota misterioasă. Care treaptă e?'; fb.className = 'voce-fb'; play(); }
    SOL.forEach((s, i) => keys.append(h('button.btn', { type: 'button', onclick: () => {
      if (answered || q == null) return; answered = true; const ok = i === q; score.add(ok);
      fb.textContent = ok ? 'Corect! Era ' + SOL[q] + ' (treapta ' + (q + 1) + ').' : 'Nu chiar. Era ' + SOL[q] + ' (treapta ' + (q + 1) + '). Cântă-o în minte față de Do.'; fb.className = 'voce-fb ' + (ok ? 'good' : 'bad'); setTimeout(() => { if (answered) pno(60 + MAJ[q], 0, 0.8, 0.25); }, 50);
    } }, s)));
    wrap.append(h('div.voce-ctl', field('Nivel', sel([[1, 'Nivel 1: Do, Mi, Sol'], [2, 'Nivel 2: Do–Sol'], [3, 'Nivel 3: toate cele 7']], lvl, (v) => { lvl = +v; S.store.set(K('deg.lvl'), lvl); ask(); }))),
      h('div.voce-box', h('div.row', { style: { gap: '8px' } }, h('button.btn.primary.voce-big', { type: 'button', onclick: () => { A.ctx(); if (q == null) ask(); else play(); } }, 'Ascultă'), h('button.btn', { type: 'button', onclick: ask }, 'Altă notă')), keys, fb, score.el),
      h('p.small.muted', 'Cadența (Do–Fa–Sol–Do) îți „așază” urechea în gama Do major; apoi recunoști nota după felul în care „trage” spre Do.'));
  }

  function higherTrainer(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const score = makeScore('hi'), fb = h('div.voce-fb', 'Apasă „Ascultă” ca să începi.');
    let diff = S.store.get(K('hi.diff'), 5), q = null, answered = true;
    const p = holder();
    const play = () => { if (!q) return; const s = p.begin(), t = A.now() + 0.05; s.add(pno(q.a, t, 0.7, 0.3)); s.add(pno(q.b, t + 1, 0.9, 0.3)); };
    function ask() { const base = 52 + rnd(14), d = diff; const hiFirst = rnd(2) === 0; q = { a: hiFirst ? base + d : base, b: hiFirst ? base : base + d, first: hiFirst }; answered = false; fb.textContent = 'Care din cele două note a fost mai înaltă?'; fb.className = 'voce-fb'; play(); }
    function ans(first) { if (answered || !q) return; answered = true; const ok = first === q.first; score.add(ok); fb.textContent = ok ? 'Corect!' : 'Nu chiar: a fost ' + (q.first ? 'prima' : 'a doua') + ' mai înaltă.'; fb.className = 'voce-fb ' + (ok ? 'good' : 'bad'); }
    wrap.append(h('div.voce-ctl', field('Dificultate', sel([[5, 'Ușor: 5 semitonuri'], [2, 'Mediu: 2 semitonuri (un ton)'], [1, 'Greu: 1 semiton']], diff, (v) => { diff = +v; S.store.set(K('hi.diff'), diff); ask(); }))),
      h('div.voce-box', h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, h('button.btn.primary.voce-big', { type: 'button', onclick: () => { A.ctx(); if (!q) ask(); else play(); } }, 'Ascultă'), h('button.btn', { type: 'button', onclick: ask }, 'Altă pereche')),
        h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, h('button.btn.voce-big', { type: 'button', onclick: () => ans(true) }, 'Prima e mai înaltă'), h('button.btn.voce-big', { type: 'button', onclick: () => ans(false) }, 'A doua e mai înaltă')), fb, score.el));
  }

  function memoryTrainer(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    let len = 3, seq = [], got = [], listening = false, best = S.store.get(K('mem.best'), 0);
    const slots = h('div.voce-slots'), fb = h('div.voce-fb', 'Ascultă o melodie scurtă (Do–Sol), apoi repet-o apăsând notele.'), keys = h('div.voce-keys'), bestEl = h('div.voce-score', 'Cea mai lungă melodie reținută: ', h('b', String(best)));
    const p = holder();
    const draw = (bad) => { slots.replaceChildren(...seq.map((s, i) => h('div.voce-slot' + (got[i] != null ? '.f' : '') + (bad === i ? '.bad' : ''), got[i] != null ? SOL[got[i]] : '?'))); };
    const play = () => { const s = p.begin(), t = A.now() + 0.05; seq.forEach((d, i) => s.add(pno(60 + MAJ[d], t + i * 0.6, 0.55, 0.3))); listening = true; fb.textContent = 'Ascultă…'; fb.className = 'voce-fb'; s.at(t + seq.length * 0.6, () => { listening = false; fb.textContent = 'Acum repet-o.'; }); };
    function newSeq() { seq = []; for (let i = 0; i < len; i++) { let d; do d = rnd(5); while (i && d === seq[i - 1]); seq.push(d); } got = []; draw(); play(); }
    [0, 1, 2, 3, 4].forEach((d) => keys.append(h('button.btn.voce-big', { type: 'button', onclick: () => {
      if (!seq.length || listening || got.length >= seq.length) return; A.ctx(); pno(60 + MAJ[d], 0, 0.5, 0.3);
      const i = got.length; got.push(d);
      if (d !== seq[i]) { draw(i); fb.textContent = 'Nu chiar. Era ' + seq.map((x) => SOL[x]).join(' – ') + '. Reîncepi de la 3 note.'; fb.className = 'voce-fb bad'; len = 3; seq = []; return; }
      draw();
      if (got.length === seq.length) { if (len > best) { best = len; S.store.set(K('mem.best'), best); bestEl.lastChild.textContent = String(best); } fb.textContent = 'Corect! Încă una, cu o notă în plus.'; fb.className = 'voce-fb good'; len = Math.min(8, len + 1); setTimeout(newSeq, 900); }
    } }, SOL[d])));
    wrap.append(h('div.voce-box', h('div.row', { style: { gap: '8px' } }, h('button.btn.primary.voce-big', { type: 'button', onclick: () => { A.ctx(); if (!seq.length) newSeq(); else { got = []; draw(); play(); } } }, 'Ascultă melodia'), h('button.btn', { type: 'button', onclick: () => { len = 3; newSeq(); } }, 'Melodie nouă')), slots, keys, fb, bestEl),
      h('p.small.muted', 'Sfat: nu doar apăsa; cântă în minte (sau cu voce joasă) melodia înainte să răspunzi. Așa antrenezi memoria melodică.'));
  }

  /* ------------------------------------------------------------------ solfegiu */
  function readQuiz(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const score = makeScore('rd'), fb = h('div.voce-fb', ''), keys = h('div.voce-keys'), holderEl = h('div', { style: { maxWidth: '240px' } });
    let lvl = S.store.get(K('rd.lvl'), 1), m = 60, answered = false;
    const RG = { 1: [60, 67], 2: [60, 72], 3: [55, 79] };
    function ask() {
      const r = RG[lvl]; let x; const nat = []; for (let i = r[0]; i <= r[1]; i++) if (PCD[i % 12] != null) nat.push(i);
      do x = pick(nat); while (x === m && nat.length > 1); m = x; answered = false; fb.textContent = 'Ce notă este aceasta? (cheia Sol)'; fb.className = 'voce-fb';
      holderEl.replaceChildren(staff({ W: 200, bars: [{ notes: [{ m, b: 4 }], total: 4 }], label: 'O notă pe portativ' }).svg);
    }
    SOL.forEach((s, i) => keys.append(h('button.btn', { type: 'button', onclick: () => { if (answered) return; answered = true; const ok = dia(m) % 7 === i; score.add(ok); fb.textContent = ok ? 'Corect: ' + SOL[i] + '.' : 'Nu chiar: era ' + SOL[dia(m) % 7] + '.'; fb.className = 'voce-fb ' + (ok ? 'good' : 'bad'); pno(m, 0, 0.8, 0.25); } }, s)));
    wrap.append(h('div.voce-ctl', field('Nivel', sel([[1, 'Nivel 1: Do4–Sol4'], [2, 'Nivel 2: Do4–Do5'], [3, 'Nivel 3: Sol3–Sol5 (cu linii adiționale)']], lvl, (v) => { lvl = +v; S.store.set(K('rd.lvl'), lvl); ask(); }))),
      h('div.voce-box', holderEl, keys, fb, h('div.row', { style: { gap: '8px' } }, h('button.btn.primary', { type: 'button', onclick: ask }, 'Altă notă'), h('button.btn', { type: 'button', onclick: () => { A.ctx(); pno(m, 0, 0.9, 0.3); } }, 'Aud nota')), score.el));
    ask();
  }

  /* Generează o melodie scurtă în Do major (silabe + portativ), cântă tu, apoi verifică după ureche. */
  function melodyReader(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    let lvl = S.store.get(K('mr.lvl'), 1), shift = 0, bpm = 70, hide = false, mel = [];
    const out = h('div'), stat = h('div.voce-fb', ''), tally = S.store.get(K('mr.tally'), { ok: 0, close: 0, work: 0 });
    const tEl = h('div.voce-score');
    const drawT = () => tEl.replaceChildren(h('span', 'Autoevaluarea ta: nimerit ', h('b', String(tally.ok))), h('span', 'aproape ', h('b', String(tally.close))), h('span', 'de lucrat ', h('b', String(tally.work))));
    const p = holder(() => { items.forEach((it) => it.g.classList.remove('on')); });
    let items = [];
    function gen() {
      p.end(); const maxD = lvl === 1 ? 4 : 7, step = lvl === 3 ? 3 : lvl === 2 ? 2 : 1; let d = pick([0, 2, 4].filter((x) => x <= maxD)); const seq = [d];
      for (let i = 1; i < 5; i++) { let nd; let tries = 0; do { const mv = rnd(step + 1) * (rnd(2) ? 1 : -1); nd = d + mv; tries++; } while ((nd < 0 || nd > maxD || nd === d) && tries < 20); if (nd < 0 || nd > maxD || nd === d) nd = d === 0 ? 1 : d - 1; seq.push(nd); d = nd; }
      seq.push(0); mel = seq; draw(); stat.textContent = 'Pași: 1) ține Do, 2) citește silabele, 3) cântă-le pe metronom, 4) ascultă răspunsul și judecă-te.'; stat.className = 'voce-fb';
    }
    const nms = () => mel.map((d) => ({ m: degMidi(d, 60), b: 1 }));
    function draw() {
      const notes = nms(), bars = [{ notes: notes.slice(0, 4) }, { notes: [notes[4], notes[5], { m: degMidi(mel[5], 60), b: 2 }].slice(0, 2).map((n, i) => (i === 1 ? { m: n.m, b: 3 } : n)), total: 4 }];
      const stf = staff({ W: 380, time: ['4', '4'], bars, last: true, lines: [(n) => (hide ? '' : SOL[dia(n.m) % 7]), (n) => (hide ? '' : String(dia(n.m) % 7 + 1))], label: 'Melodia de citit' });
      items = stf.items; out.replaceChildren(h('div.voce-staffs', stf.svg));
    }
    const nowrap = (m0) => m0 + shift;
    function playMel(guideOnly, countIn) {
      const s = p.begin(), spb = 60 / bpm, t0 = A.now() + 0.1, off = countIn ? 4 : 0;
      if (countIn) for (let i = 0; i < 4; i++) clk(t0 + i * spb, i === 0);
      const order = items.map((it) => it.note);
      order.forEach((n, i) => { const t = t0 + (off + sum(order, i)) * spb; if (!guideOnly) s.add(pno(nowrap(n.m), t, n.b * spb * 0.95, 0.3)); s.at(t, () => { items.forEach((x) => x.g.classList.remove('on')); items[i].g.classList.add('on'); }); });
      const end = t0 + (off + sum(order, order.length)) * spb; s.at(end, () => p.end());
    }
    const sum = (a, i) => a.slice(0, i).reduce((x, n) => x + n.b, 0);
    const refB = h('button.btn', { type: 'button', 'aria-pressed': 'false' }, '1. Ține Do (referință)'); holdTone(() => 60 + shift, refB, ['1. Ține Do (referință)', 'Oprește nota']);
    const bpmEl = h('span.num', bpm + ' BPM');
    wrap.append(h('div.voce-ctl', field('Nivel', sel([[1, 'Nivel 1: pași mici, Do–Sol'], [2, 'Nivel 2: pași și sărituri mici'], [3, 'Nivel 3: toate, cu sărituri']], lvl, (v) => { lvl = +v; S.store.set(K('mr.lvl'), lvl); gen(); })), field('Registru de redare', sel([[0, 'Do central'], [-12, 'O octavă mai jos']], 0, (v) => { shift = +v; })),
      h('label.field', 'Tempo', h('div.row', { style: { alignItems: 'center', gap: '8px' } }, h('input', { type: 'range', min: 46, max: 100, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; bpmEl.textContent = bpm + ' BPM'; } }), bpmEl))),
      h('div.voce-box', out, h('label.small', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, h('input', { type: 'checkbox', onchange: (e) => { hide = e.target.checked; draw(); } }), 'Ascunde silabele (citește doar de pe portativ)'),
        h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, refB, h('button.btn', { type: 'button', onclick: () => { A.ctx(); playMel(true, true); } }, '2. Cântă tu, pe metronom (fără sunet de pian)'), h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); playMel(false, false); } }, '3. Ascult răspunsul'), h('button.btn', { type: 'button', onclick: gen }, 'Altă melodie')),
        stat, h('div.row', { style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, h('span.small.muted', 'Cum ți s-a părut?'),
          [['ok', 'Am nimerit'], ['close', 'Aproape'], ['work', 'Mai am de lucrat']].map((x) => h('button.btn', { type: 'button', onclick: () => { tally[x[0]]++; S.store.set(K('mr.tally'), tally); drawT(); stat.textContent = 'Notat. Aplicația nu te aude; evaluarea e a ta, sau a profesorului tău.'; } }, x[1]))), tEl),
      h('p.small.note', 'Aplicația nu are acces la microfon și nu poate verifica ce cânți. Judeci tu după ureche: dacă nota ta sună la fel cu pianul, ai nimerit. Dacă nu ești sigur, cere părerea unui profesor.'));
    drawT(); gen();
  }

  /* ------------------------------------------------------------------ ritm */
  const TOK = { q: { ev: [[1, 0]], syl: ['ta'] }, ee: { ev: [[0.5, 0], [0.5, 0]], syl: ['ti', 'ti'] }, h: { ev: [[2, 0]], syl: ['ta-a'] }, r: { ev: [[1, 1]], syl: ['(sus)'] }, syn: { ev: [[0.5, 0], [1, 0], [0.5, 0]], syl: ['ti', 'ta', 'ti'] } };
  function rhythmWidget(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    let lvl = S.store.get(K('rh.lvl'), 1), bpm = 70, pat = [], taps = [], t0 = 0, running = false;
    const POOL = { 1: ['q', 'q', 'ee', 'h'], 2: ['q', 'ee', 'h', 'r', 'q'], 3: ['q', 'ee', 'h', 'r', 'syn', 'ee'] };
    const out = h('div'), fb = h('div.voce-fb', ''), best = S.store.get(K('rh.best'), 0), bestEl = h('div.voce-score', 'Cel mai bun scor la tastat: ', h('b', best + '%'));
    const p = holder(() => { running = false; tapBtn.disabled = true; });
    const events = () => { const ev = []; let s = 0; pat.forEach((tk) => TOK[tk].ev.forEach((e, i) => { ev.push({ start: s, dur: e[0], rest: !!e[1], syl: TOK[tk].syl[i] }); s += e[0]; })); return ev; };
    function gen() {
      p.end(); pat = []; let left = 4; while (left > 0) { const ok = POOL[lvl].filter((k) => TOK[k].ev.reduce((a, e) => a + e[0], 0) <= left); const k = pick(ok); pat.push(k); left -= TOK[k].ev.reduce((a, e) => a + e[0], 0); }
      draw(); fb.textContent = 'Citește ritmul cu silabele (ta = o bătaie, ti-ti = două jumătăți), apoi ascultă-l sau bate-l.'; fb.className = 'voce-fb';
    }
    function draw() {
      const ev = events(), W = 380, x0 = 20, bw = (W - 2 * x0) / 4, y = 40, svg = sv('svg', { viewBox: '0 0 ' + W + ' 100', class: 'voce-staff', role: 'img', 'aria-label': 'Ritm de patru bătăi' });
      svg.append(sv('line', { class: 'ln', x1: 6, x2: W - 6, y1: y, y2: y }), sv('line', { class: 'bar', x1: 8, x2: 8, y1: y - 12, y2: y + 12 }), sv('line', { class: 'bar', x1: W - 8, x2: W - 8, y1: y - 12, y2: y + 12 }));
      for (let b = 0; b < 4; b++) svg.append(sv('text', { x: x0 + b * bw + 4, y: 90, style: 'fill:var(--muted);font-size:10px' }, String(b + 1)));
      const pos = ev.map((e) => ({ e, x: x0 + e.start * bw + 8 }));
      pos.forEach((q, i) => {
        const e = q.e, g = sv('g', { class: 'voce-n' }); q.g = g;
        if (e.rest) g.append(sv('path', { d: 'M ' + (q.x - 3) + ' ' + (y - 11) + ' l 6 6 l -6 6 l 6 6 q -6 0 -3 6', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
        else {
          g.append(sv('ellipse', { class: 'hd' + (e.dur >= 2 ? ' o' : ''), cx: q.x, cy: y, rx: 5.6, ry: 4, transform: 'rotate(-20 ' + q.x + ' ' + y + ')', 'stroke-width': 1.4 }), sv('line', { class: 'st', x1: q.x + 5, x2: q.x + 5, y1: y, y2: y - 26 }));
        }
        g.append(sv('text', { x: q.x, y: 78 }, e.syl)); svg.append(g);
      });
      for (let i = 0; i < pos.length; i++) { const a = pos[i], b = pos[i + 1]; if (a.e.dur === 0.5 && !a.e.rest && b && b.e.dur === 0.5 && !b.e.rest && a.e.start % 1 === 0) { svg.append(sv('line', { class: 'st', x1: a.x + 5, x2: b.x + 5, y1: y - 26, y2: y - 26, 'stroke-width': 3, style: 'stroke:var(--ink)' })); i++; } else if (a.e.dur === 0.5 && !a.e.rest) svg.append(sv('path', { class: 'st', style: 'stroke:var(--ink)', d: 'M ' + (a.x + 5) + ' ' + (y - 26) + ' q 6 4 4 12' })); }
      items = pos; out.replaceChildren(h('div.voce-staffs', svg));
    }
    let items = [];
    const spb = () => 60 / bpm;
    function run(tapMode) {
      A.ctx(); const s = p.begin(), t = A.now() + 0.15, ev = events().filter((e) => !e.rest); t0 = t; taps = []; running = tapMode;
      for (let i = 0; i < 4; i++) clk(t + i * spb(), i === 0, 0.12);
      if (tapMode) for (let i = 4; i < 8; i++) clk(t + i * spb(), false, 0.05);
      ev.forEach((e) => { const tt = t + (4 + e.start) * spb(); if (!tapMode) s.add(A.tone(392, { when: tt, dur: Math.min(e.dur * spb() * 0.8, 0.3), type: 'triangle', gain: 0.32, release: 0.06 })); });
      items.forEach((q) => { s.at(t + (4 + q.e.start) * spb(), () => { items.forEach((z) => z.g.classList.remove('on')); q.g.classList.add('on'); }); });
      fb.className = 'voce-fb'; fb.textContent = tapMode ? 'Numără 4 bătăi, apoi bate ritmul pe butonul mare (sau cu bara de spațiu).' : 'Ascultă…'; tapBtn.disabled = !tapMode;
      s.at(t + 8 * spb() + 0.35, () => { items.forEach((z) => z.g.classList.remove('on')); if (tapMode) grade(t, ev); p.end(); });
    }
    function grade(t, ev) {
      const ex = ev.map((e) => t + (4 + e.start) * spb()), tol = Math.max(0.17, spb() * 0.28), used = new Set(); let hit = 0, off = 0;
      ex.forEach((x) => { let bi = -1, bd = 9; taps.forEach((y, i) => { if (!used.has(i) && Math.abs(y - x) < bd) { bd = Math.abs(y - x); bi = i; } }); if (bi >= 0 && bd <= tol) { used.add(bi); hit++; off += taps[bi] - x; } });
      const extra = taps.length - used.size, pct = Math.max(0, Math.round(100 * (hit - extra * 0.5) / ex.length));
      fb.textContent = 'Ai nimerit ' + hit + ' din ' + ex.length + ' bătăi' + (extra > 0 ? ', plus ' + extra + ' în plus' : '') + ' (' + pct + '%).' + (hit ? ' Abatere medie: ' + (off / hit >= 0 ? '+' : '') + Math.round(off / hit * 1000) + ' ms (ține cont că ecranul și sunetul au o mică întârziere).' : '');
      fb.className = 'voce-fb ' + (pct >= 75 ? 'good' : 'bad'); const b = S.store.get(K('rh.best'), 0); if (pct > b) { S.store.set(K('rh.best'), pct); bestEl.lastChild.textContent = pct + '%'; }
    }
    const tap = () => { if (running) { taps.push(A.now()); } };
    const tapBtn = h('button.btn.primary.voce-tap', { type: 'button', disabled: true, onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'Bate aici (sau Spațiu)');
    const key = (e) => { if (e.code === 'Space' && running && !e.repeat) { e.preventDefault(); tap(); } };
    window.addEventListener('keydown', key); onLeave(() => window.removeEventListener('keydown', key));
    const bpmEl = h('span.num', bpm + ' BPM');
    wrap.append(h('div.voce-ctl', field('Nivel', sel([[1, 'Nivel 1: ta, ti-ti, ta-a'], [2, 'Nivel 2: + pauză'], [3, 'Nivel 3: + sincopă']], lvl, (v) => { lvl = +v; S.store.set(K('rh.lvl'), lvl); gen(); })),
      h('label.field', 'Tempo', h('div.row', { style: { alignItems: 'center', gap: '8px' } }, h('input', { type: 'range', min: 46, max: 110, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; bpmEl.textContent = bpm + ' BPM'; } }), bpmEl))),
      h('div.voce-box', out, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, h('button.btn.primary', { type: 'button', onclick: () => run(false) }, 'Ascultă ritmul'), h('button.btn', { type: 'button', onclick: () => run(true) }, 'Bate-l tu'), h('button.btn', { type: 'button', onclick: gen }, 'Alt ritm')), tapBtn, fb, bestEl));
    gen();
  }

  /* ------------------------------------------------------------------ anatomie */
  function anatomy(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const INFO = {
      lungs: ['Plămânii', 'Rezervorul de aer. Nu au mușchi proprii: își schimbă volumul când se mișcă diafragma și coastele. Aerul care trece pe lângă corzile vocale pornește sunetul.'],
      dia: ['Diafragma', 'Mușchi lat, în formă de cupolă, sub plămâni. La inspir se contractă și coboară, iar abdomenul se extinde ușor; la expir revine treptat. Nu o simți direct, ci prin mișcarea abdomenului și a coastelor inferioare.'],
      larynx: ['Laringele și corzile vocale', '„Cutia vocală”, la capătul de sus al traheei. Corzile vocale (pliurile vocale) sunt două benzi de țesut care se apropie și vibrează când trece aerul. Cu cât vibrează mai repede, cu atât sunetul e mai înalt.'],
      res: ['Rezonatorii', 'Gâtul (faringele), gura și cavitatea nazală. Ei dau culoare și volum sunetului produs de corzile vocale. Forma lor se schimbă cu vocalele, cu poziția limbii, a maxilarului și a buzelor.'],
    };
    const mk = (tag, k, a) => { const e = sv(tag, Object.assign({ class: 'part', 'data-k': k }, a)); return e; };
    const svg = sv('svg', { viewBox: '0 0 240 330', class: 'voce-anat', role: 'img', 'aria-label': 'Schemă simplificată: cap, gât, plămâni și diafragmă', style: 'width:100%;max-width:300px;height:auto' });
    const body = sv('path', { d: 'M62 138 Q120 118 178 138 L190 320 L50 320 Z', fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.6 });
    const head = sv('ellipse', { cx: 120, cy: 50, rx: 34, ry: 42, fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.6 });
    const neck = sv('path', { d: 'M105 90 L105 126 M135 90 L135 126', fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.6 });
    const res1 = mk('ellipse', 'res', { cx: 120, cy: 46, rx: 10, ry: 15 }), res2 = mk('ellipse', 'res', { cx: 120, cy: 74, rx: 17, ry: 8 }), res3 = mk('rect', 'res', { x: 112, y: 84, width: 16, height: 14, rx: 5 });
    const lar = mk('rect', 'larynx', { x: 110, y: 100, width: 20, height: 18, rx: 4 });
    const cord = sv('path', { d: 'M112 109 H118 M122 109 H128', stroke: 'var(--ink)', 'stroke-width': 2, fill: 'none' });
    const trach = sv('path', { d: 'M120 118 V148 M120 148 Q106 152 98 160 M120 148 Q134 152 142 160', fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.6 });
    const lungs = sv('g', { class: 'mv lungs' });
    lungs.append(mk('path', 'lungs', { d: 'M114 156 C80 156 70 196 76 232 C82 250 108 250 114 238 Z' }), mk('path', 'lungs', { d: 'M126 156 C160 156 170 196 164 232 C158 250 132 250 126 238 Z' }));
    const dia_ = sv('g', { class: 'mv dia' }); dia_.append(mk('path', 'dia', { d: 'M66 252 Q120 222 174 252', 'stroke-width': 3.6 }));
    const belly = sv('g', { class: 'mv belly' }); belly.append(sv('path', { d: 'M64 262 Q120 330 176 262', fill: 'none', stroke: 'var(--line)', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }));
    svg.append(body, head, neck, res1, res2, res3, lar, cord, trach, lungs, belly, dia_,
      sv('text', { x: 4, y: 18 }, 'rezonatori'), sv('text', { x: 4, y: 108 }, 'corzi vocale'), sv('text', { x: 4, y: 200 }, 'plămâni'), sv('text', { x: 4, y: 258 }, 'diafragmă'), sv('text', { x: 4, y: 300 }, 'abdomen'));
    const title = h('h3', INFO.lungs[0]), txt = h('p', INFO.lungs[1]), chips = h('div.voce-keys');
    const parts = svg.querySelectorAll('.part');
    function pickK(k) { parts.forEach((p) => p.classList.toggle('hot', p.getAttribute('data-k') === k)); title.textContent = INFO[k][0]; txt.textContent = INFO[k][1]; [...chips.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); }
    Object.keys(INFO).forEach((k) => chips.append(h('button.btn', { type: 'button', 'data-k': k, onclick: () => pickK(k) }, INFO[k][0])));
    parts.forEach((p) => { p.style.cursor = 'pointer'; p.addEventListener('click', () => pickK(p.getAttribute('data-k'))); });
    const bb = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = svg.classList.toggle('in'); bb.textContent = on ? 'Expiră (diafragma revine)' : 'Inspiră (diafragma coboară)'; } }, 'Inspiră (diafragma coboară)');
    wrap.append(h('div.row', { style: { gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' } }, h('div.col', { style: { gap: '10px', flex: '0 1 300px' } }, svg, bb), h('div.col', { style: { gap: '10px', flex: '1 1 260px', minWidth: 0 } }, h('p.small.muted', 'Schemă foarte simplificată, nu un desen anatomic exact. Apasă pe o parte.'), chips, title, txt)));
    pickK('lungs');
  }

  /* ------------------------------------------------------------------ ambitus */
  const VOICES = [
    ['soprană', 60, 84, 'C4–C6'], ['mezzosoprană', 57, 81, 'A3–A5'], ['alto', 53, 77, 'F3–F5'],
    ['tenor', 48, 72, 'C3–C5'], ['bariton', 45, 69, 'A2–A4'], ['bas', 40, 64, 'E2–E4'],
  ];
  function ambitus(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    let cur = 0;
    const lo = 36, hi = 84, WK = 15, whites = []; for (let m = lo; m <= hi; m++) if (PCD[m % 12] != null) whites.push(m);
    const svg = sv('svg', { viewBox: '0 0 ' + whites.length * WK + ' 84', width: whites.length * WK, height: 84, class: 'voce-kb', role: 'img', 'aria-label': 'Claviatură cu ambitusul evidențiat' });
    const keys = {};
    whites.forEach((m, i) => { const r = sv('rect', { x: i * WK, y: 0, width: WK - 1, height: 78, fill: '#fff', stroke: '#888', rx: 2 }); r.addEventListener('click', () => { A.ctx(); pno(m, 0, 0.8, 0.3); }); r.setAttribute('aria-label', nm(m)); keys[m] = r; svg.append(r); if (M.name(m, false) === 'C') svg.append(sv('text', { x: i * WK + WK / 2, y: 74, style: 'font:600 8px sans-serif;fill:#555;text-anchor:middle;pointer-events:none' }, 'Do' + (Math.floor(m / 12) - 1))); });
    whites.forEach((m, i) => { if (PCD[(m + 1) % 12] == null && m + 1 <= hi) { const r = sv('rect', { x: i * WK + WK - 5, y: 0, width: 10, height: 48, fill: '#222', rx: 2 }); r.addEventListener('click', () => { A.ctx(); pno(m + 1, 0, 0.8, 0.3); }); r.setAttribute('aria-label', nm(m + 1)); keys[m + 1] = r; svg.append(r); } });
    const title = h('h3', ''), txt = h('p', ''), chips = h('div.voce-keys');
    function show() {
      const v = VOICES[cur]; title.textContent = v[0].charAt(0).toUpperCase() + v[0].slice(1) + ' (orientativ): ' + v[3];
      txt.textContent = 'Aproximativ de la ' + nm(v[1]) + ' până la ' + nm(v[2]) + ', cam două octave. Orientativ: ambitusul real diferă de la o persoană la alta și se schimbă cu vârsta și cu antrenamentul.';
      for (const m in keys) { const inR = +m >= v[1] && +m <= v[2]; keys[m].setAttribute('fill', inR ? (PCD[m % 12] != null ? '#f1c26a' : '#9a6a12') : (PCD[m % 12] != null ? '#fff' : '#222')); }
      [...chips.children].forEach((b, i) => b.setAttribute('aria-pressed', i === cur));
      lowB.textContent = 'Ascultă nota joasă (' + M.ro(v[1]) + ')'; hiB.textContent = 'Ascultă nota înaltă (' + M.ro(v[2]) + ')';
    }
    VOICES.forEach((v, i) => chips.append(h('button.btn', { type: 'button', onclick: () => { cur = i; show(); } }, v[0])));
    const lowB = h('button.btn', { type: 'button', onclick: () => pno(VOICES[cur][1], 0, 1.6, 0.3) }, ''), hiB = h('button.btn', { type: 'button', onclick: () => pno(VOICES[cur][2], 0, 1.6, 0.3) }, '');
    wrap.append(chips, title, h('div.scroll-x', svg), h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, lowB, hiB), txt,
      h('p.small.note', 'Nu te forța spre extreme. Categoria vocii o stabilește un profesor, după ambitus, timbru și zona în care cânți comod (tesitura). Aceste intervale sunt doar un reper.'));
    show();
  }

  /* ------------------------------------------------------------------ acompaniament */
  const KEYS = { C: { n: 'Do major', root: 60, names: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'] }, G: { n: 'Sol major', root: 55, names: ['Sol', 'La', 'Si', 'Do', 'Re', 'Mi', 'Fa♯'] }, F: { n: 'Fa major', root: 53, names: ['Fa', 'Sol', 'La', 'Si♭', 'Do', 'Re', 'Mi'] }, D: { n: 'Re major', root: 62, names: ['Re', 'Mi', 'Fa♯', 'Sol', 'La', 'Si', 'Do♯'] } };
  const PROGS = {
    a: ['I – IV – V – I (cea mai simplă)', [[0, 'M'], [3, 'M'], [4, 'M'], [0, 'M']]],
    b: ['I – V – vi – IV (foarte folosită în piese pop)', [[0, 'M'], [4, 'M'], [5, 'm'], [3, 'M']]],
    c: ['I – vi – IV – V', [[0, 'M'], [5, 'm'], [3, 'M'], [4, 'M']]],
  };
  function progression(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const st = { key: 'C', prog: 'a', bpm: 72 };
    const cards = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }), info = h('p.small', ''), bass = { on: true };
    let m = null, lastQ = [];
    // terța: în gamă majoră, treptele I, IV, V sunt acorduri majore, vi minor – terța vine din gamă, deci nu modificăm
    const chordFix = (c) => { const k = KEYS[st.key], d = [c[0], c[0] + 2, c[0] + 4]; return { name: k.names[c[0] % 7] + (c[1] === 'm' ? ' minor' : ''), tones: d.map((x) => k.names[x % 7]), midi: d.map((x) => k.root + MAJ[x % 7] + 12 * Math.floor(x / 7)) }; };
    function draw() { const P = PROGS[st.prog][1]; cards.replaceChildren(...P.map((c, i) => { const x = chordFix(c); return h('div.voce-box', { style: { minWidth: '120px', flex: '1 1 120px', padding: '10px' }, 'data-i': i }, h('b', x.name), h('span.small.muted', x.tones.join(' · '))); })); }
    function stop() { if (m && m.running) m.stop(); [...cards.children].forEach((c) => (c.style.outline = 'none')); btn.textContent = 'Pornește'; btn.classList.add('primary'); }
    const btn = h('button.btn.primary.voce-big', { type: 'button', onclick: () => {
      if (m && m.running) { stop(); return; }
      lastQ = []; const P = PROGS[st.prog][1].map(chordFix);
      m = S.metronome({ bpm: st.bpm, steps: 16, stepsPerBeat: 1, onSchedule(step, time) { const ci = Math.floor(step / 4); if (step % 2 === 0) { P[ci].midi.forEach((x) => pno(x - 12, time, 60 / st.bpm * 1.8, 0.14)); if (bass.on && step % 4 === 0) pno(P[ci].midi[0] - 24, time, 60 / st.bpm * 1.8, 0.25); } if (step % 4 === 0) lastQ.push(ci); }, onStep(step) { if (step % 4 === 0) { const ci = lastQ.shift(); [...cards.children].forEach((c, i) => (c.style.outline = i === ci ? '3px solid #e0a443' : 'none')); info.textContent = 'Acum: ' + P[ci].name + ' · cântă una dintre notele ' + P[ci].tones.join(', ') + ', ținută lung.'; } }, onStop() { stop(); } });
      m.bpm = st.bpm; m.start(); btn.textContent = 'Oprește'; btn.classList.remove('primary');
    } }, 'Pornește');
    const bpmEl = h('span.num', st.bpm + ' BPM');
    const ref = h('button.btn', { type: 'button', 'aria-pressed': 'false' }, 'Ține tonica'); holdTone(() => KEYS[st.key].root, ref, ['Ține tonica', 'Oprește tonica']);
    wrap.append(h('div.voce-ctl', field('Progresia', sel(Object.keys(PROGS).map((k) => [k, PROGS[k][0]]), st.prog, (v) => { st.prog = v; stop(); draw(); })), field('Tonalitatea', sel(Object.keys(KEYS).map((k) => [k, KEYS[k].n]), st.key, (v) => { st.key = v; stop(); draw(); })),
      h('label.field', 'Tempo', h('div.row', { style: { alignItems: 'center', gap: '8px' } }, h('input', { type: 'range', min: 50, max: 110, value: st.bpm, 'aria-label': 'Tempo', oninput: (e) => { st.bpm = +e.target.value; bpmEl.textContent = st.bpm + ' BPM'; if (m) m.bpm = st.bpm; } }), bpmEl))),
      cards, h('div.row', { style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, btn, ref, h('label.small', { style: { display: 'flex', gap: '6px', alignItems: 'center' } }, h('input', { type: 'checkbox', checked: true, onchange: (e) => (bass.on = e.target.checked) }), 'Cu notă de bas')), info,
      h('p.small.muted', 'Fiecare acord are 4 bătăi. Încearcă: (1) ține tonica peste toată progresia și observă cum se schimbă „culoarea”; (2) cântă în fiecare măsură una dintre notele acordului afișat; (3) inventează o linie melodică simplă pe note ale acordului.'));
    draw(); onLeave(stop);
  }

  /* Listă de bifat, memorată. */
  function checklist(el, key, items) {
    const saved = S.store.get(K('chk.' + key), {});
    const box = h('div.voce-box');
    items.forEach((t, i) => { const c = h('input', { type: 'checkbox', checked: !!saved[i], onchange: () => { saved[i] = c.checked; S.store.set(K('chk.' + key), saved); } }); box.append(h('label.voce-check', c, h('span', t))); });
    box.append(h('button.btn', { type: 'button', onclick: () => { Object.keys(saved).forEach((k) => delete saved[k]); S.store.set(K('chk.' + key), saved); box.querySelectorAll('input').forEach((c) => (c.checked = false)); } }, 'Șterge bifele'));
    el.append(box);
  }

  /* Alegere ghid pas cu pas. */
  const GUIDES = {
    buze: ['Buzz de buze (buze vibrante, „motoraș”)', [
      { label: 'Relaxează buzele și maxilarul', secs: 6, sub: 'Umeri jos, respirație liniștită' },
      { label: 'Suflă ușor aer: buzele vibrează', secs: 12, sub: 'Presiune mică de aer; poți sprijini ușor obrajii cu degetele' },
      { label: 'Adaugă sunet pe o notă comodă', secs: 15, sub: 'Un „brrr” egal, fără să strângi gâtul' },
      { label: 'Alunecă încet în sus și în jos', secs: 15, sub: 'Ca o sirenă mică, doar cât e confortabil' },
      { label: 'Odihnă', secs: 6, sub: 'Respiră normal, înghite, relaxează fața' }] ],
    ng: ['„ng” (ca în „lung”)', [
      { label: 'Limba spre palat, maxilarul liber', secs: 6, sub: 'Ca la sfârșitul cuvântului „lung”; gura puțin deschisă' },
      { label: 'Zumzăie „ng” pe o notă comodă', secs: 14, sub: 'Simți vibrația în față, la nas și la ceafă; sunetul iese pe nas' },
      { label: 'Alunecă încet în sus și în jos', secs: 15, sub: 'Mică sirenă pe „ng”, fără apăsare' },
      { label: 'Deschide spre „a”', secs: 10, sub: 'Din „ng”, deschide treptat gura spre „a” fără să schimbi nota' },
      { label: 'Odihnă', secs: 6, sub: 'Respiră normal' }] ],
    hum: ['Zumzet cu buzele lipite („hm”)', [
      { label: 'Buzele ușor lipite, dinții nu se ating', secs: 6, sub: 'Limba relaxată, maxilarul liber' },
      { label: 'Zumzăie „mmm” pe o notă comodă', secs: 14, sub: 'Ar trebui să gâdile ușor buzele' },
      { label: 'Gama pe 5 note pe „mm”', secs: 16, sub: 'Urcă și coboară 1-2-3-4-5-4-3-2-1 încet, legat' },
      { label: 'Odihnă', secs: 6, sub: 'Respiră normal' }] ],
  };
  function guidePicker(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const box = h('div.voce-wrap'); let cur = null;
    const load = (k) => { if (cur) cur.stop(); box.replaceChildren(); cur = phaseWidget(box, { circle: false, sound: false }); cur.set({ phases: GUIDES[k][1].map((s) => ({ label: s.label, secs: s.secs, sub: s.sub, scale: 1 })), cycles: 1 }); };
    wrap.append(h('div.voce-ctl', field('Exercițiu', sel(Object.keys(GUIDES).map((k) => [k, GUIDES[k][0]]), 'buze', load))), box);
    load('buze');
  }

  /* ------------------------------------------------------------------ cântece */
  const N = (m, b, t) => ({ m: M.midi(m), b, txt: t || '' });
  const CHD = { C: [48, 52, 55], G: [43, 47, 50], F: [41, 45, 48], R: [36, 48, 55] };
  const SONGS = [
    { id: 'frate', title: 'Frate Ioane', tag: 'Tradițional, domeniu public', bpm: 84, canon: true,
      note: 'Melodia cunoscută și ca „Frère Jacques”. Versurile sunt o variantă românească răspândită; există și alte variante. Acompaniamentul este un simplu bordun Do–Sol, care nu schimbă armonia. Încearcă și canonul: a doua voce intră după două măsuri, cu o octavă mai jos.',
      chords: [['R'], ['R'], ['R'], ['R'], ['R'], ['R'], ['R'], ['R']],
      bars: [
        [N('C4', 1, 'Fra'), N('D4', 1, 'te'), N('E4', 1, 'Ioa'), N('C4', 1, 'ne')],
        [N('C4', 1, 'Fra'), N('D4', 1, 'te'), N('E4', 1, 'Ioa'), N('C4', 1, 'ne')],
        [N('E4', 1, 'dor'), N('F4', 1, 'mi'), N('G4', 2, 'tu')],
        [N('E4', 1, 'dor'), N('F4', 1, 'mi'), N('G4', 2, 'tu')],
        [N('G4', 0.5, 'Clo'), N('A4', 0.5, 'po'), N('G4', 0.5, 'te'), N('F4', 0.5, 'le'), N('E4', 1, 'su'), N('C4', 1, 'nă')],
        [N('G4', 0.5, 'Clo'), N('A4', 0.5, 'po'), N('G4', 0.5, 'te'), N('F4', 0.5, 'le'), N('E4', 1, 'su'), N('C4', 1, 'nă')],
        [N('C4', 1, 'Ding'), N('G3', 1, 'ding'), N('C4', 2, 'dong')],
        [N('C4', 1, 'Ding'), N('G3', 1, 'ding'), N('C4', 2, 'dong')],
      ] },
    { id: 'oda', title: 'Oda bucuriei (tema)', tag: 'Beethoven, domeniu public', bpm: 80,
      note: 'Tema din ultima parte a Simfoniei a 9-a de Beethoven, în Do major, simplificată pentru studiu. Doar solfegiu, fără versuri. Acompaniamentul este o armonizare simplă, de studiu, cu acordurile Do și Sol.',
      chords: [['C'], ['C', 'G'], ['C'], ['C', 'G'], ['C'], ['C', 'G'], ['C'], ['G', 'C']],
      bars: [
        [N('E4', 1), N('E4', 1), N('F4', 1), N('G4', 1)], [N('G4', 1), N('F4', 1), N('E4', 1), N('D4', 1)],
        [N('C4', 1), N('C4', 1), N('D4', 1), N('E4', 1)], [N('E4', 1.5), N('D4', 0.5), N('D4', 2)],
        [N('E4', 1), N('E4', 1), N('F4', 1), N('G4', 1)], [N('G4', 1), N('F4', 1), N('E4', 1), N('D4', 1)],
        [N('C4', 1), N('C4', 1), N('D4', 1), N('E4', 1)], [N('D4', 1.5), N('C4', 0.5), N('C4', 2)],
      ] },
    { id: 'scara', title: 'Urcă pe scară (motiv original)', tag: 'Motiv ORIGINAL, scris pentru această școală', bpm: 80,
      note: 'Un motiv scurt compus pentru exercițiu: urcă pe trepte, sare la Sol și se așază înapoi pe Do. Ideal ca prim solfegiu cântat pe un singur răsuflet pe frază.',
      chords: [['C'], ['C'], ['G'], ['C']],
      bars: [[N('C4', 1), N('D4', 1), N('E4', 1), N('F4', 1)], [N('G4', 2), N('E4', 2)], [N('F4', 1), N('E4', 1), N('D4', 1), N('E4', 1)], [N('C4', 4)]] },
  ];

  function songPlayer(el, onlyId) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    const list = onlyId ? SONGS.filter((s) => s.id === onlyId) : SONGS;
    const st = Object.assign({ id: list[0].id, bpm: null, lines: 'both', shift: 0, guide: true, acc: true, click: true, count: true, loop: false, canon: false }, onlyId ? {} : S.store.get(K('song.set'), {}));
    if (!list.find((s) => s.id === st.id)) st.id = list[0].id;
    const view = h('div'), noteEl = h('p.small.muted'), tally = h('div.voce-score'), status = h('div.voce-fb', '');
    let items = [], song = null;
    const p = holder(() => items.forEach((it) => it.g.classList.remove('on')));
    const stitle = h('h3', ''), tag = h('span.chip', '');
    const bpmEl = h('span.num', ''), bpmIn = h('input', { type: 'range', min: 50, max: 130, 'aria-label': 'Tempo', oninput: () => { st.bpm = +bpmIn.value; bpmEl.textContent = st.bpm + ' BPM'; } });
    const cnt = (id) => S.store.get(K('song.n.' + id), 0);
    function drawTally() { tally.replaceChildren(h('span', 'De câte ori ai spus că ai cântat-o: ', h('b', String(cnt(song.id))))); }
    function load() {
      p.end(); song = list.find((s) => s.id === st.id); stitle.textContent = song.title; tag.textContent = song.tag; noteEl.textContent = song.note;
      st.bpm = S.store.get(K('song.bpm.' + song.id), song.bpm); bpmIn.value = st.bpm; bpmEl.textContent = st.bpm + ' BPM'; drawTally(); draw();
      canonBox.style.display = song.canon ? '' : 'none';
    }
    function draw() {
      const hasT = song.bars.some((b) => b.some((n) => n.txt)), mode = hasT ? st.lines : 'sol';
      const solf = (n) => SOL[dia(n.m) % 7], lyr = (n) => n.txt;
      const lines = mode === 'sol' ? [solf] : mode === 'txt' ? [lyr] : [solf, lyr];
      view.replaceChildren(); items = [];
      const box = h('div.voce-staffs');
      for (let i = 0; i < song.bars.length; i += 2) {
        const r = staff({ W: 380, bars: song.bars.slice(i, i + 2).map((b) => ({ notes: b })), time: i === 0 ? ['4', '4'] : null, last: i + 2 >= song.bars.length, lines, label: 'Portativ: măsurile ' + (i + 1) + ' și ' + (i + 2) });
        box.append(r.svg); items.push(...r.items);
      }
      view.append(box);
    }
    function play() {
      A.ctx(); const s = p.begin(), spb = 60 / st.bpm, t0 = A.now() + 0.12, off = st.count ? 4 : 0, beats = song.bars.length * 4, canon = st.canon && song.canon;
      const flat = items.map((it) => it.note); const starts = []; let acc = 0; flat.forEach((n) => { starts.push(acc); acc += n.b; });
      function sched(tb, first) {
        const t = tb;
        if (first && st.count) for (let i = 0; i < 4; i++) clk(t + i * spb, i === 0, 0.12);
        const o = t + (first && st.count ? 4 : 0) * spb;
        flat.forEach((n, i) => {
          const tt = o + starts[i] * spb;
          if (st.guide) s.add(vox(n.m + st.shift, tt, n.b * spb * 0.92, 0.2));
          if (canon) s.add(vox(n.m + st.shift - 12, tt + 8 * spb, n.b * spb * 0.92, 0.13));
          s.at(tt, () => { items.forEach((x) => x.g.classList.remove('on')); items[i].g.classList.add('on'); });
        });
        if (st.acc) song.chords.forEach((c, bi) => { const hs = c.length === 1 ? [c[0], c[0]] : c; hs.forEach((nm_, k) => CHD[nm_].forEach((x, j) => s.add(pno(x, o + (bi * 4 + k * 2) * spb, spb * 1.9, j === 0 && nm_ === 'R' ? 0.16 : 0.1)))); });
        if (st.click) for (let b = 0; b < beats + (canon ? 8 : 0); b++) clk(o + b * spb, b % 4 === 0, 0.05);
        const end = o + (beats + (canon ? 8 : 0)) * spb;
        s.at(o + beats * spb, () => items.forEach((x) => x.g.classList.remove('on')));
        s.at(end - 0.05, () => { if (st.loop && p.on) { sched(end, false); } else { p.end(); status.textContent = 'Gata.'; } });
      }
      sched(t0, true); status.textContent = st.count ? 'Numără 4 bătăi, apoi cântă.' : 'Cântă!';
      playB.textContent = 'Oprește'; playB.classList.remove('primary');
    }
    const playB = h('button.btn.primary.voce-big', { type: 'button', onclick: () => { if (p.on) { p.end(); status.textContent = 'Oprit.'; } else play(); } }, 'Redă');
    const origEnd = p.end; p.end = function () { const w = p.on; origEnd(); playB.textContent = 'Redă'; playB.classList.add('primary'); return w; };
    const cb = (label, k, fn) => h('label.small', { style: { display: 'flex', gap: '6px', alignItems: 'center', minHeight: '40px' } }, h('input', { type: 'checkbox', checked: st[k], onchange: (e) => { st[k] = e.target.checked; if (fn) fn(); save(); } }), label);
    const save = () => { if (!onlyId) S.store.set(K('song.set'), Object.assign({}, st, { bpm: null })); if (song) S.store.set(K('song.bpm.' + song.id), st.bpm); };
    const canonBox = cb('Canon: a doua voce intră după 2 măsuri (octavă mai jos)', 'canon');
    bpmIn.addEventListener('change', save);
    wrap.append(
      !onlyId && h('div.voce-keys', list.map((s) => h('button.btn', { type: 'button', 'data-id': s.id, 'aria-pressed': s.id === st.id, onclick: (e) => { st.id = s.id; [...e.target.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === s.id)); load(); save(); } }, s.title))),
      h('div.row', { style: { alignItems: 'center', gap: '10px', flexWrap: 'wrap' } }, stitle, tag),
      h('div.voce-box', view,
        h('div.voce-ctl', field('Afișează sub note', sel([['both', 'Solfegiu și versuri'], ['sol', 'Doar solfegiu'], ['txt', 'Doar versuri']], st.lines, (v) => { st.lines = v; draw(); save(); })),
          field('Octava ghidului', sel([[0, 'Normal (Do4 = Do central)'], [-12, 'O octavă mai jos']], st.shift, (v) => { st.shift = +v; save(); })),
          h('label.field', 'Tempo', h('div.row', { style: { alignItems: 'center', gap: '8px' } }, bpmIn, bpmEl))),
        h('div.row', { style: { gap: '6px 18px', flexWrap: 'wrap' } }, cb('Ghid vocal (sinus)', 'guide'), cb('Acompaniament', 'acc'), cb('Metronom', 'click'), cb('Numărătoare 4 bătăi', 'count'), cb('Repetă în buclă', 'loop'), canonBox),
        h('div.row', { style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, playB, h('button.btn', { type: 'button', onclick: () => { S.store.set(K('song.n.' + song.id), cnt(song.id) + 1); drawTally(); } }, 'Am cântat-o și eu')), status, tally),
      noteEl, h('p.small.muted', 'Pentru a cânta singur melodia: oprește „Ghid vocal”, lasă doar acompaniamentul și metronomul și cântă tu. Aplicația nu te aude, deci verifică după ureche sau cu un profesor.'));
    load(); onLeave(() => p.end());
  }

  /* ------------------------------------------------------------------ jurnal simplu */
  function journal(el) {
    const wrap = h('div.voce-wrap'); el.append(wrap);
    let data = S.store.get(K('journal'), []);
    const list = h('div.col', { style: { gap: '4px' } }), keys = h('div.voce-keys');
    const draw = () => { list.replaceChildren(...data.slice(-6).reverse().map((e) => h('div.small', e.d + ' · ' + e.s + ' · ' + e.t))); if (!data.length) list.append(h('p.small.muted', 'Nicio notă încă.')); };
    const add = (t) => { const d = new Date(), z = d.getDate() + '.' + (d.getMonth() + 1); data.push({ d: z, s: 'sunet după ureche', t }); data = data.slice(-60); S.store.set(K('journal'), data); draw(); };
    [['Cam fals', 'cam fals'], ['Mijlociu', 'mijlociu'], ['Destul de curat', 'destul de curat'], ['Foarte bine', 'foarte bine']].forEach((x) => keys.append(h('button.btn', { type: 'button', onclick: () => add(x[1]) }, x[0])));
    wrap.append(h('div.voce-box', h('b', 'Jurnal de autoevaluare'), h('p.small.muted', 'După ce exersezi, notează cum ți s-a părut sunetul tău. Aplicația nu te aude: contează propria ureche, înregistrarea făcută cu telefonul sau părerea profesorului.'), keys, list));
    draw();
  }

  /* ------------------------------------------------------------------ lecții */
  const P = (s) => '<p>' + s + '</p>';
  const LESSONS = [
    { id: 'bun-venit', title: 'Ce poți (și ce nu poți) face aici', level: 1, minutes: 5,
      html: '<div class="note"><b>Spus deschis:</b> aplicația nu are acces la microfon, deci <b>nu poate asculta vocea ta</b> și nu îți corectează intonația. Nu poți afla de aici dacă ai cântat fals.</div>' +
        P('Ce poți antrena totuși foarte bine: <b>urechea</b> (intervale, trepte, înălțimi), <b>respirația</b> (cronometrată, cu animații), <b>memoria melodică</b>, citirea solfegiului și a ritmului, precum și <b>înțelegerea tehnicii</b> (anatomie, postură, încălzire, igienă vocală).') +
        P('Sunetul tău îl evaluezi singur, după ureche, pe baza notei de referință și a pianului, sau, mult mai bine, cu un profesor de canto. Înregistrează-te cu telefonul și ascultă-te: e cel mai sincer „oglindă” pentru voce.') +
        P('Cum folosești școala: începe cu respirația și postura, apoi încălzirea, apoi urechea și solfegiul, la final cântecele. Zilnic, 10–15 minute sunt mai bune decât o oră într-o singură zi.'),
      demo(el) { journal(el); } },
    { id: 'anatomie', title: 'Cum se face sunetul: anatomie simplificată', level: 1, minutes: 8,
      html: P('Vocea are trei „etaje”: <b>motorul</b> (aerul din plămâni, pus în mișcare de diafragmă și de mușchii respiratori), <b>vibratorul</b> (corzile vocale din laringe) și <b>rezonatorii</b> (gât, gură, nas), care modelează sunetul.') +
        P('Corzile vocale sunt, de fapt, două pliuri de țesut. Când aerul trece printre ele, ele vibrează; cu cât vibrează mai repede, cu atât nota e mai înaltă. Tu nu „strângi” sunetul în gât: îl lași să apară dintr-un flux de aer liber și constant.') +
        P('Schema de mai jos e simplificată. Apasă pe părți și pe butonul de inspir/expir.'),
      demo(el) { anatomy(el); } },
    { id: 'postura', title: 'Postura pentru cântat', level: 1, minutes: 5,
      html: P('O postură echilibrată lasă aerul și corzile să lucreze fără încordare. Nu e o poziție „de soldat”, ci una <b>lungă și relaxată</b>.') +
        '<ul><li>Picioarele la lățimea umerilor, greutatea ușor pe tălpi, genunchii nu sunt blocați.</li><li>Șoldurile sub umeri, coloana lungă, ca și cum un fir te-ar trage ușor de creștet.</li><li>Umerii relaxați, nici ridicați, nici trași înapoi cu forță.</li><li>Bărbia aproape paralelă cu podeaua, ceafa lungă.</li><li>Maxilarul liber, limba moale, fața relaxată.</li></ul>' +
        P('Poți cânta și așezat: stai în vârful scaunului, cu spatele drept și picioarele pe podea.'),
      demo(el) { checklist(el, 'postura', ['Picioarele la lățimea umerilor, genunchii ușor flexați', 'Coloana lungă, creștetul „tras în sus”', 'Umerii relaxați și jos', 'Bărbia paralelă cu podeaua', 'Maxilar, limbă și față relaxate']); const g = h('div', { style: { marginTop: '14px' } }); el.append(g); stepGuide(g, [{ label: 'Tălpile pe podea', secs: 6, sub: 'Simte greutatea egală pe ambele picioare' }, { label: 'Genunchii moi, coloana lungă', secs: 6, sub: 'Imaginează-ți un fir care te trage de creștet' }, { label: 'Umerii jos și relaxați', secs: 6, sub: 'Ridică-i o dată și lasă-i să cadă' }, { label: 'Ceafa lungă, bărbia paralelă', secs: 6, sub: 'Privirea înainte' }, { label: 'Maxilar și limbă libere', secs: 6, sub: 'Dinții nu se ating; masează ușor obrajii' }], 'Scanare corporală (30 s)'); } },
    { id: 'respiratie', title: 'Respirația: inspir și expir controlat', level: 1, minutes: 8,
      html: P('La cântat, <b>inspirul e scurt și liniștit</b>, iar <b>expirul e lung și controlat</b>. Încearcă o respirație „joasă”: la inspir, abdomenul se extinde ușor, iar coastele inferioare se deschid în lateral, fără să ridici umerii.') +
        P('Pune o mână pe abdomen și una pe coastele laterale. Dacă la inspir se mișcă în special umerii, încetinește și relaxează-i.') +
        P('Animația crește când inspiri și scade când expiri. Urmărește cercul și numărătoarea.') +
        '<p class="small muted">Dacă simți amețeală, oprește exercițiul și respiră normal.</p>',
      demo(el) { breathTrainer(el, 'calm'); } },
    { id: 'expir', title: 'Expirul susținut: „sss” și „hm”', level: 1, minutes: 7,
      html: P('Un expir <b>egal</b> e baza notelor lungi. Cu „sss” simți ușor dacă aerul curge constant: sunetul trebuie să fie fără urcușuri și fără pâlpâiri.') +
        P('„hm” (zumzet cu buzele lipite) adaugă sunet: simți vibrația la buze și în nas. Dacă o simți, sunetul nu e încordat în gât.') +
        P('Aici te cronometrezi singur: apeși când începi și apeși când termini. Nu te forța; scopul e egalitatea, nu recordul.'),
      demo(el) { stopwatch(el); } },
    { id: 'incalzire', title: 'Încălzirea vocală: buze, „ng”, sirenă', level: 1, minutes: 8,
      html: P('Înainte de cântat, încălzește corpul și vocea câteva minute. Cele mai blânde exerciții folosesc <b>sunete cu rezistență</b>: buzele care vibrează (buzz, <i>lip trill</i>), „ng” și zumzetul „mm”, pentru că ating corzile vocale fără efort.') +
        '<ul><li><b>Buzz de buze:</b> buzele relaxate, aer lin, sunet pe o notă comodă; apoi alunecări mici în sus și în jos.</li><li><b>„ng”:</b> ca la sfârșitul cuvântului „lung”, sunetul trece pe nas.</li><li><b>Sirenă:</b> alunecare lină de la o notă joasă la una mai înaltă și înapoi, pe „u” sau „ng”.</li></ul>' +
        P('Alege un exercițiu, apoi încearcă sirena cu ghidul sinusoidal.'),
      demo(el) { guidePicker(el); el.append(h('div', { style: { marginTop: '14px' } })); siren(el.lastChild); } },
    { id: 'gama5', title: 'Gama pe 5 note cu vocale', level: 1, minutes: 10,
      html: P('Gama pe cinci note (1–2–3–4–5–4–3–2–1) e exercițiul de bază al multor profesori. Pianul îți dă mai întâi <b>nota de pornire</b>; apoi o cânți pe o vocală, legat, într-un singur fir de aer.') +
        P('Se repetă la fiecare rundă cu un semiton mai sus (sau mai jos), în limitele în care îți e comod. Primele runde ar trebui să fie ușoare, aproape „fără efort”. Încearcă pe rând vocalele a, e, i, o, u.') +
        '<p class="small muted">Alege „Pianul cântă toată gama” ca să înveți exercițiul, apoi „Doar nota de pornire” ca să-l cânți singur după ureche.</p>',
      demo(el) { warmup(el, true); } },
    { id: 'solfegiu', title: 'Solfegiul: Do Re Mi Fa Sol La Si', level: 1, minutes: 8,
      html: P('Silabele <b>Do Re Mi Fa Sol La Si</b> numesc treptele gamei. Fiecare treaptă are și un număr (1–7) și o literă internațională: Do = C, Re = D, Mi = E, Fa = F, Sol = G, La = A, Si = B.') +
        P('Distanțele din gama majoră: ton, ton, semiton, ton, ton, ton, semiton (între Mi–Fa și Si–Do sunt semitonuri). Există și <b>semnele manuale Curwen-Kodály</b> (câte un gest pentru fiecare silabă), dar le înveți cel mai bine de la un profesor; aici lucrăm doar cu silabe și cifre.') +
        P('Apasă treptele și cântă-le tu după pian. Ține nota Do ca referință și cântă lângă ea.'),
      demo(el) { solfLadder(el); } },
    { id: 'intervale', title: 'Intervale după ureche', level: 2, minutes: 8,
      html: P('Un interval este distanța dintre două note. Dacă îl auzi „în cap” înainte să-l cânți, vei intona mai sigur. Tehnica clasică: asociază fiecare interval cu începutul unei melodii pe care o știi.') +
        '<ul><li>secundă mare: Do → Re, începutul din „Frate Ioane”</li><li>cvartă perfectă: începutul „Marșului nupțial” de Wagner</li><li>cvintă perfectă: Do → Sol din „Twinkle, twinkle”</li><li>octavă: „Somewhere over the rainbow”</li></ul>' +
        '<p class="small muted">Asocierile sunt ajutoare orientative; testează-le tu și alege-le pe cele care îți merg.</p>',
      demo(el) { intervalTrainer(el, true); } },
    { id: 'ritm', title: 'Citirea ritmului', level: 2, minutes: 8,
      html: P('Ritmul se citește cu silabe: <b>ta</b> = o bătaie, <b>ti-ti</b> = două jumătăți de bătaie, <b>ta-a</b> = două bătăi, iar pauza se numără în gând. Citește ritmul cu voce tare pe bătăile metronomului, apoi bate-l.') +
        P('La nivelul 3 apare sincopa (ti-ta-ti). Dacă greșești, încetinește tempoul: precizia vine înaintea vitezei.'),
      demo(el) { rhythmWidget(el); } },
    { id: 'registre', title: 'Registrele vocii', level: 2, minutes: 8,
      html: P('Vocea are zone în care sună și se simte diferit. Descrierea generală: <b>vocea de piept</b> (în zona joasă și medie, cu senzație de rezonanță în piept), <b>vocea de cap</b> (în zona înaltă, mai ușoară, cu senzația că vibrează sus) și <b>vocea mixtă</b> (o îmbinare a celor două, fără salt vizibil).') +
        P('Trecerea dintre registre poate fi simțită ca o mică schimbare de culoare sau de efort; pentru a o netezi lucrezi cu un profesor, care aude și corectează. Pe cont propriu, folosește sirena lină și gamele ușoare, fără apăsare.') +
        P('Cu explorarea de mai jos poți urca și coborî după ureche, cântând împreună cu sunetul. Oprește-te la primul semn de efort.'),
      demo(el) { explorer(el); } },
    { id: 'ambitus', title: 'Ambitusul și categoriile de voce', level: 2, minutes: 7,
      html: P('<b>Ambitusul</b> este distanța de la cea mai joasă la cea mai înaltă notă pe care o poți cânta. Categoriile obișnuite: soprană, mezzosoprană, alto (voci de femei și de copii), tenor, bariton, bas (voci de bărbați).') +
        P('Intervalele afișate sunt doar <b>orientative</b>. Categoria ta o stabilește un profesor după timbru, ambitus și zona în care cânți comod, nu după cea mai înaltă notă pe care o atingi o dată.'),
      demo(el) { ambitus(el); } },
    { id: 'igiena', title: 'Igiena vocală', level: 1, minutes: 6,
      html: P('Vocea e un instrument care nu se poate schimba: ai grijă de ea zilnic. Reguli generale, nu sfaturi medicale:') +
        '<ul><li><b>Hidratează-te</b> pe parcursul zilei, cu apă la temperatura camerei.</li><li><b>Odihnește-te:</b> somnul și pauzele între exerciții contează.</li><li><b>Evită forțarea:</b> strigatul prelungit, cântatul peste limitele confortabile, schimbarea bruscă a notei înalte.</li><li>Încălzește-te înainte de cântat și răcește vocea după (sirene ușoare, vorbire relaxată).</li><li>Evită fumul și aerul foarte uscat.</li><li>Dacă te doare gâtul sau vocea e răgușită mai multe zile, oprește exercițiile și vorbește cu un medic sau cu un profesor de canto.</li></ul>',
      demo(el) { checklist(el, 'igiena', ['Am băut apă astăzi', 'Am dormit suficient', 'M-am încălzit înainte să cânt', 'Nu am forțat nicio notă', 'Am făcut pauze scurte între exerciții']); } },
    { id: 'acompaniament', title: 'Cântatul cu acompaniament', level: 2, minutes: 10,
      html: P('Un acompaniament simplu repetă o <b>progresie de acorduri</b>. În tonalitatea Do major, cele mai folosite acorduri sunt Do (I), Fa (IV), Sol (V) și La minor (vi). Cântecul se așază „deasupra” acordurilor: de obicei, notele melodiei sunt note ale acordului sau sunt aproape de ele.') +
        P('Pornește progresia și ține tonica (Do) deasupra: observă cum se schimbă culoarea de la un acord la altul. Apoi alege câte o notă a acordului afișat și cânt-o lung.'),
      demo(el) { progression(el); } },
    { id: 'primul-cantec', title: 'Primul cântec: „Frate Ioane”', level: 2, minutes: 12,
      html: P('„Frate Ioane” folosește doar note apropiate (în jur de Do–La), cu o structură simplă: patru fraze, fiecare repetată. E perfect pentru primul cântec.') +
        P('Pași: 1) ascultă ghidul vocal; 2) cântă cu el solfegiul (Do Re Mi Do); 3) adaugă versurile; 4) oprește ghidul și cântă tu, cu acompaniamentul; 5) încearcă canonul.'),
      demo(el) { songPlayer(el, 'frate'); } },
    { id: 'memorie', title: 'Memoria melodică și cântatul după ureche', level: 3, minutes: 10,
      html: P('Un cântăreț bun poartă melodia „în cap”. Exercițiul: ascultă o secvență scurtă, cântă-o în minte, apoi reproduc-o. La început 3 note, apoi tot mai multe.') +
        P('Sfat: grupează notele în fraze mici și gândește-le prin silabe (Do Re Mi…), nu doar ca sunete.'),
      demo(el) { memoryTrainer(el); } },
  ];

  /* ------------------------------------------------------------------ taburi */
  function modes(el, list, key) {
    const box = h('div.voce-wrap'), bar = h('div.voce-keys');
    let cur = null;
    const show = (id) => {
      cleanup.forEach((f) => { try { f(); } catch (e) { /* ignorat */ } }); cleanup = [];
      const it = list.find((x) => x[0] === id) || list[0]; cur = it[0]; S.store.set(K('mode.' + key), cur);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === cur));
      box.replaceChildren(); SCOPE = cleanup; try { it[2](box); } catch (e) { console.error(e); box.append(h('p.bad', 'Nu s-a putut încărca: ' + e.message)); } finally { SCOPE = null; }
    };
    let cleanup = [];
    list.forEach((it) => bar.append(h('button.btn', { type: 'button', 'data-id': it[0], onclick: () => show(it[0]) }, it[1])));
    el.append(bar, box);
    show(S.store.get(K('mode.' + key), list[0][0]));
  }

  const TABS = [
    { id: 'incalzire', label: 'Încălzire', render(el) {
      el.append(h('p.note', 'Încălzire ghidată: pianul sintetic îți dă nota de pornire și, dacă vrei, cântă gama; tu cânți. Aplicația nu te aude: ascultă-te singur și oprește-te dacă simți încordare.'));
      modes(el, [
        ['gama', 'Gama pe 5 note', (b) => warmup(b)],
        ['siren', 'Sirenă', (b) => siren(b)],
        ['buze', 'Buze, „ng”, „mm”', (b) => guidePicker(b)],
      ], 'inc');
    } },
    { id: 'respiratie', label: 'Respirație', render(el) {
      modes(el, [['resp', 'Respirație cu animație', (b) => breathTrainer(b, 'calm')], ['expir', 'Cronometru de expirație', (b) => stopwatch(b)]], 'resp');
    } },
    { id: 'auz', label: 'Antrenament de auz', render(el) {
      modes(el, [
        ['iv', 'Intervale', (b) => intervalTrainer(b)], ['deg', 'Treptele gamei', (b) => degreeTrainer(b)], ['hi', 'Care e mai înaltă?', (b) => higherTrainer(b)], ['mem', 'Memorie melodică', (b) => memoryTrainer(b)],
      ], 'auz');
    } },
    { id: 'solfegiu', label: 'Solfegiu', render(el) {
      modes(el, [
        ['sc', 'Gama Do major', (b) => solfLadder(b)], ['mel', 'Citește și cântă', (b) => melodyReader(b)], ['port', 'Notele pe portativ', (b) => readQuiz(b)], ['rit', 'Ritm', (b) => rhythmWidget(b)],
      ], 'solf');
    } },
    { id: 'cantece', label: 'Cântece', render(el) { songPlayer(el); } },
  ];

  S.register({
    id: 'voce', name: 'Voce', family: 'Voce',
    tagline: 'Respirație, ureche, solfegiu și primele cântece (fără microfon)',
    intro: 'Aici antrenezi urechea, respirația, memoria melodică și înțelegerea tehnicii. Aplicația nu are acces la microfon și nu îți poate asculta vocea: sunetul tău îl evaluezi singur, după ureche, sau cu un profesor de canto.',
    lessons: LESSONS, tabs: TABS,
  });
})();
