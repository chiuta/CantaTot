/* SPDX-License-Identifier: Apache-2.0 */
/* Fluier ciobănesc cu dop, 6 găuri, în Re — modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Digitații: 6 caractere, de la gaura de sus (lângă gură) la cea de jos. x = acoperită, o = deschisă.
  const F1 = { 74: 'xxxxxx', 76: 'xxxxxo', 78: 'xxxxoo', 79: 'xxxooo', 81: 'xxoooo', 83: 'xooooo', 84: 'oxxooo', 85: 'oooooo' };
  const F2 = { 86: 'oxxxxx', 88: 'xxxxxo', 90: 'xxxxoo', 91: 'xxxooo', 93: 'xxoooo', 95: 'xooooo' };
  const OCT1 = [74, 76, 78, 79, 81, 83, 84, 85], OCT2 = [86, 88, 90, 91, 93, 95];
  const ALL = OCT1.concat(OCT2);
  const LADDER = [74, 76, 78, 79, 81, 83, 85, 86, 88, 90, 91, 93, 95, 97];
  const TOPOPEN = [85, 83, 81, 79, 78, 76];
  const FINGERS = ['arătător stâng', 'mijlociu stâng', 'inelar stâng', 'arătător drept', 'mijlociu drept', 'inelar drept'];
  const KEYS = ['A', 'S', 'D', 'J', 'K', 'L'];
  const HY = [52, 68, 84, 108, 124, 140];

  const isHi = (m) => m >= 86;
  const fingOf = (m) => F1[m] || F2[m] || 'oooooo';
  const nm = (m) => (m === 84 || m === 96 ? 'Do' : M.ro(m)) + (isHi(m) ? ' acut' : '');
  const nmL = (m) => nm(m) + ' (' + M.name(m, false) + ')';
  const upOf = (m) => { const i = LADDER.indexOf(m); return i >= 0 && i < LADDER.length - 1 ? LADDER[i + 1] : m + 2; };
  const downOf = (m) => { const i = LADDER.indexOf(m); return i > 0 ? LADDER[i - 1] : m - 2; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Ce notă dă o digitație oarecare (hi = suflu tare).
  function recognize(f, hi) {
    if (!hi) { for (const m of OCT1) if (F1[m] === f) return { m, ok: true }; }
    else {
      if (f === 'oxxxxx' || f === 'xxxxxx') return { m: 86, ok: true, alt: f === 'xxxxxx' };
      for (const m of [76, 78, 79, 81, 83]) if (F1[m] === f) return { m: m + 12, ok: true };
      if (f === 'oxxooo') return { m: 96, ok: true, hard: true };
      if (f === 'oooooo') return { m: 97, ok: true, hard: true };
    }
    const top = f.indexOf('o');
    return { m: (top < 0 ? 74 : TOPOPEN[top]) + (hi ? 12 : 0), approx: true };
  }

  /* ================= sunet ================= */
  let w1 = null, w2 = null, nbuf = null;
  const live = new Set();
  function stopAll() { [...live].forEach((v) => v.stop()); live.clear(); }
  const hz = (m, cents) => 440 * Math.pow(2, (m - 69 + (cents || 0) / 100) / 12);

  /* Voce de fluier: sinus + puține parțiale, suflu (zgomot filtrat), „chiff” la atac.
     o: when, dur (null = ținut), gain, cents, soft (atac fără limbă), slur, bends [{at, midi, glide}] */
  function voice(m, o) {
    o = o || {};
    const c = A.ctx(), out = A.out, t = Math.max(o.when || 0, c.currentTime), f = hz(m, o.cents);
    if (!w1) {
      const mk = (p) => { const re = new Float32Array(p.length + 1), im = new Float32Array(p.length + 1); p.forEach((a, i) => (im[i + 1] = a)); return c.createPeriodicWave(re, im); };
      w1 = mk([1, 0.2, 0.08, 0.025]); w2 = mk([1, 0.09, 0.025]);
      nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const osc = c.createOscillator(), env = c.createGain(); osc.setPeriodicWave(isHi(m) ? w2 : w1);
    const peak = (o.gain == null ? 0.2 : o.gain) * (m >= 86 ? 0.55 : m >= 81 ? 0.8 : 1);
    const att = o.soft ? 0.1 : o.slur ? 0.012 : 0.028;
    if (o.bends || o.slur) osc.frequency.setValueAtTime(f, t);
    else { osc.frequency.setValueAtTime(f * (o.soft ? 0.95 : 0.975), t); osc.frequency.exponentialRampToValueAtTime(f, t + (o.soft ? 0.12 : 0.035)); }
    let curF = f;
    (o.bends || []).forEach((b) => {
      const nf = hz(b.midi), at = t + b.at;
      if (b.glide) { osc.frequency.setValueAtTime(curF, at); osc.frequency.exponentialRampToValueAtTime(nf, at + b.glide); } else osc.frequency.setValueAtTime(nf, at);
      curF = nf;
    });
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak * (o.soft ? 1 : 1.12), t + att); env.gain.setTargetAtTime(peak, t + att, 0.05);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 4.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(5, t + 0.6);
    lfo.connect(lg); lg.connect(osc.detune);
    const src = c.createBufferSource(); src.buffer = nbuf; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(f * 2, 5200); bp.Q.value = 0.9;
    const ng = c.createGain(), br = (o.breath == null ? 0.03 : o.breath);
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(br, t + att + 0.02);
    const cp = c.createBiquadFilter(); cp.type = 'bandpass'; cp.frequency.value = Math.min(f * 2.6, 7000); cp.Q.value = 1.4;
    const cg = c.createGain(); cg.gain.setValueAtTime(0, t);
    if (!o.soft && !o.slur) { cg.gain.linearRampToValueAtTime(0.11, t + 0.004); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); }
    osc.connect(env); env.connect(out); src.connect(bp); bp.connect(ng); ng.connect(out); src.connect(cp); cp.connect(cg); cg.connect(out);
    osc.start(t); lfo.start(t); src.start(t, Math.random() * 0.5);
    let ended = false;
    const end = (at) => { try { osc.stop(at); lfo.stop(at); src.stop(at); } catch (e) {} };
    const v = {
      stop() {
        if (ended) return; ended = true; live.delete(v);
        const n = c.currentTime;
        [env.gain, ng.gain, cg.gain].forEach((g) => { g.cancelScheduledValues(n); g.setTargetAtTime(0, n, 0.02); });
        end(Math.max(n, t) + 0.2);
      },
      setMidi(mm, cents) { const n = c.currentTime; osc.frequency.cancelScheduledValues(n); osc.frequency.setTargetAtTime(hz(mm, cents), n, 0.008); bp.frequency.setTargetAtTime(Math.min(hz(mm) * 2, 5200), n, 0.02); },
    };
    if (o.dur != null) {
      const e = t + o.dur; env.gain.setTargetAtTime(0, e, 0.022); ng.gain.setTargetAtTime(0, e, 0.022); end(e + 0.2);
      osc.onended = () => { ended = true; live.delete(v); };
    }
    live.add(v); S.onLeave(stopAll);
    return v;
  }

  function ornBends(orn, m, D, prev) {
    const up = upOf(m);
    if (orn === 'cut') return [{ at: 0, midi: up }, { at: 0.05, midi: m }];
    if (orn === 'mord') return [{ at: 0.09, midi: up }, { at: 0.17, midi: m }];
    if (orn === 'mordj') return [{ at: 0.09, midi: downOf(m) }, { at: 0.17, midi: m }];
    if (orn === 'tril') { const b = []; const n = Math.max(2, Math.floor(Math.min(D * 0.6, 1.3) / 0.085)); for (let i = 0; i < n; i++) b.push({ at: 0.12 + i * 0.085, midi: i % 2 ? m : up }); if (n % 2) b.push({ at: 0.12 + n * 0.085, midi: m }); return b; }
    if (orn === 'gl' && prev != null) return [{ at: 0, midi: prev }, { at: 0.04, midi: m, glide: Math.min(0.32, D * 0.5) }];
    return null;
  }

  // "D5:1 F#5:.5:cut ' | r:1" → evenimente. ' = respirație după nota precedentă.
  function parse(str) {
    const ev = [];
    str.trim().split(/\s+/).forEach((tk) => {
      if (tk === '|') return;
      if (tk === "'") { if (ev.length) ev[ev.length - 1].breath = true; return; }
      const p = tk.split(':');
      ev.push({ m: p[0] === 'r' ? null : M.midi(p[0]), d: p[1] ? parseFloat(p[1]) : 1, orn: p[2] || null });
    });
    return ev;
  }

  // Redă o secvență. o: mode ('tongue' | 'soft' | 'legato'), onStep(i), onEnd()
  function seqPlay(evs, bpm, o) {
    o = o || {};
    const spb = 60 / bpm, t0 = A.now() + 0.09, timers = [], vs = [];
    let t = 0, prev = null, done = false;
    if (o.mode === 'legato') {
      const bends = []; let tt = 0;
      evs.forEach((e, i) => { if (i) bends.push({ at: tt, midi: e.m }); tt += e.d * spb; });
      vs.push(voice(evs[0].m, { when: t0, dur: tt - 0.05, bends }));
    }
    evs.forEach((e, i) => {
      const D = e.d * spb;
      if (e.m != null && o.mode !== 'legato') {
        const len = Math.max(0.07, D * (e.breath ? 0.74 : 0.92) - 0.02);
        vs.push(voice(e.m, { when: t0 + t, dur: len, bends: ornBends(e.orn, e.m, len, prev), soft: o.mode === 'soft' }));
      }
      if (e.m != null) prev = e.m;
      timers.push(setTimeout(() => o.onStep && o.onStep(i), (t + 0.09) * 1000));
      t += D;
    });
    const fin = () => { if (!done) { done = true; if (o.onEnd) o.onEnd(); } };
    timers.push(setTimeout(fin, (t + 0.15) * 1000));
    const stop = () => { timers.forEach(clearTimeout); vs.forEach((v) => v.stop()); fin(); };
    S.onLeave(stop);
    return { stop };
  }

  /* ================= stil ================= */
  if (!document.getElementById('fluier-style')) {
    document.head.append(h('style', { id: 'fluier-style', html: `
.fluier-dg{display:inline-block;line-height:0}
.fluier-dg svg{display:block;width:100%;height:auto;overflow:visible}
.fluier-dg .tube{fill:var(--surface);stroke:var(--muted);stroke-width:1.2}
.fluier-dg .win{fill:var(--muted)}
.fluier-dg .h{fill:var(--surface);stroke:var(--ink);stroke-width:1.4}
.fluier-dg .h.x{fill:var(--ink)}
.fluier-dg .h.hl{stroke:var(--brass);stroke-width:3}
.fluier-dg .hit{fill:transparent;cursor:pointer}
.fluier-dg text{font:600 5.4px var(--font-body);fill:var(--muted)}
.fluier-dg text .k{fill:var(--brass);font-weight:700}
.stage .fluier-dg .tube{fill:#c79f63;stroke:#7d5c2e}
.stage .fluier-dg .win{fill:#2a1c0a}
.stage .fluier-dg .h{fill:#22160a;stroke:#6b4d24}
.stage .fluier-dg .h.x{fill:#f6ead2;stroke:#fff}
.stage .fluier-dg .h.hl{stroke:#ff8a5c;stroke-width:3}
.stage .fluier-dg text{fill:#9db0aa}
.stage .fluier-dg text .k{fill:#e0a443}
.fluier-play{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}
.fluier-play>.fluier-dg{flex:0 0 auto;width:min(100%,290px);touch-action:manipulation;user-select:none;-webkit-user-select:none}
.fluier-side{flex:1 1 240px;display:flex;flex-direction:column;gap:12px;min-width:0}
.fluier-read{display:flex;flex-direction:column;gap:2px;min-height:86px}
.fluier-big{font:800 2.4rem/1.05 var(--font-display)}
.fluier-hold{touch-action:manipulation;user-select:none;-webkit-user-select:none}
.stage .fluier-hold.primary.on{background:#3a2e17;color:#e9efe9}
.fluier-notes{display:flex;flex-wrap:wrap;gap:6px}
.fluier-notes .btn{min-width:54px;padding:8px 8px}
.fluier-board{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.fluier-board>.fluier-dg{flex:0 0 auto;width:58px}
.fluier-strip{display:flex;gap:4px;position:relative;padding-bottom:6px}
.fluier-cell{flex:0 0 auto;width:44px;display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid var(--stage-line);border-radius:8px;padding:5px 2px;font-size:.74rem;font-weight:700;background:none;color:inherit;cursor:pointer;line-height:1.15;text-align:center}
.fluier-cell .fluier-dg{width:24px}
.fluier-cell.cur{border-color:#e0a443;background:#3a2e17}
.fluier-cell .o2{color:#e0a443;font-size:.66rem;min-height:.8rem}
.fluier-cell .dur{font-weight:500;color:#9db0aa;font-size:.66rem}
.fluier-breath{flex:0 0 auto;align-self:center;font:800 1.3rem var(--font-display);color:#e0a443;padding:0 2px}
.fluier-tbl{border-collapse:collapse}
.fluier-tbl th,.fluier-tbl td{padding:6px 4px;text-align:center;border-bottom:1px solid var(--line);font-size:.85rem}
.fluier-tbl th:first-child{text-align:left;padding-right:12px;min-width:92px}
.fluier-tbl button{border:1px solid transparent;background:none;color:inherit;border-radius:8px;padding:6px 8px;cursor:pointer;min-width:48px;min-height:40px;display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:700;margin:0 auto}
.fluier-tbl button:hover{border-color:var(--ink)}
.fluier-tbl .fluier-dg{width:30px}
.fluier-quiz{display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.fluier-quiz>.fluier-dg{flex:0 0 auto;width:66px}
.fluier-pad{flex:0 0 auto;width:100px !important;touch-action:manipulation}
.fluier-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;max-width:340px}
.fluier-opts.wide{grid-template-columns:repeat(auto-fill,minmax(84px,1fr));max-width:none}
.fluier-anat{width:100%;max-width:520px;height:auto;display:block}
.fluier-anat text{font:600 11px var(--font-body);fill:#d9e2dd}
.fluier-anat line{stroke:#9db0aa;stroke-width:1}
.fluier-score{display:flex;gap:14px;flex-wrap:wrap;align-items:center}
.fluier-fam{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
` }));
  }

  /* ================= diagrama (SVG din date) ================= */
  // o: big (etichete de degete + taste), onHole(i) → interactivă. Returnează element cu .setF(fing, hl)
  function dg(fing, o) {
    o = o || {};
    const W = o.big ? 124 : 40;
    let s = '<svg viewBox="0 0 ' + W + ' 168" role="img"><path class="tube" d="M14 3h12l3 12v146a3 3 0 0 1-3 3h-12a3 3 0 0 1-3-3v-146z"/><rect class="win" x="16" y="20" width="8" height="5" rx="1"/>';
    HY.forEach((y, i) => {
      s += '<circle class="h" cx="20" cy="' + y + '" r="6"/>';
      if (o.big) s += '<text x="37" y="' + (y + 2) + '"><tspan class="k">' + KEYS[i] + '</tspan>  ' + FINGERS[i] + '</text>';
    });
    if (o.big) s += '<text x="37" y="24">gura · fereastra</text><text x="37" y="36" style="font-weight:700">mâna stângă</text><text x="37" y="97" style="font-weight:700">mâna dreaptă</text>';
    if (o.onHole) HY.forEach((y, i) => { s += '<circle class="hit" data-i="' + i + '" cx="20" cy="' + y + '" r="8"/>'; });
    s += '</svg>';
    const el = h('span.fluier-dg' + (o.cls || ''), { html: s });
    const svg = el.firstChild, holes = [...el.querySelectorAll('.h')];
    el.setF = (f, hl) => {
      holes.forEach((c, i) => { c.classList.toggle('x', f[i] === 'x'); c.classList.toggle('hl', hl != null && [].concat(hl).includes(i)); });
      svg.setAttribute('aria-label', 'Digitație: ' + [...f].map((ch) => (ch === 'x' ? 'acoperit' : 'deschis')).join(', '));
    };
    if (o.onHole) el.querySelectorAll('.hit').forEach((c) => c.addEventListener('pointerdown', (e) => { e.preventDefault(); o.onHole(+c.dataset.i); }));
    el.setF(fing, o.hl);
    return el;
  }

  /* ================= componente ================= */
  function hold(label, down, up, kb) {
    let on = false;
    const start = () => { if (on) return; on = true; b.classList.add('on'); down(); };
    const end = () => { if (!on) return; on = false; b.classList.remove('on'); if (up) up(); };
    const b = h('button.btn.fluier-hold', {
      type: 'button',
      onpointerdown: (e) => { try { b.setPointerCapture(e.pointerId); } catch (_) {} start(); },
      onpointerup: end, onpointercancel: end, onlostpointercapture: end, onblur: end,
      oncontextmenu: (e) => e.preventDefault(),
      onkeydown: (e) => { if (kb !== false && (e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); start(); } },
      onkeyup: (e) => { if (kb !== false && (e.key === 'Enter' || e.key === ' ')) end(); },
    }, label);
    return b;
  }

  // Panou: diagramă + butoane de note (ții apăsat = sună).
  function noteBoard(el, midis, o) {
    o = o || {};
    const d = dg(fingOf(midis[0]));
    const name = h('div.fluier-big', nm(midis[0])), sub = h('div.muted.small', 'Ține apăsat pe o notă ca să o auzi.');
    let v = null;
    const row = h('div.fluier-notes');
    midis.forEach((m) => row.append(hold(nm(m), () => {
      d.setF(fingOf(m)); name.textContent = nmL(m);
      sub.textContent = (isHi(m) ? 'Suflu mai tare, mai concentrat. ' : 'Suflu blând. ') + describe(fingOf(m));
      if (v) v.stop(); v = voice(m);
    }, () => { if (v) { v.stop(); v = null; } })));
    el.append(h('div.stage', o.title && h('span.eyebrow', o.title), h('div.fluier-board', d, h('div.col', { style: { gap: '4px', flex: '1 1 180px', minWidth: 0 } }, name, sub)), row, o.foot && h('p.muted.small', o.foot)));
  }
  function describe(f) {
    const n = (f.match(/x/g) || []).length;
    if (f === 'oxxooo') return 'Furculiță: prima gaură deschisă, a 2-a și a 3-a acoperite.';
    if (f === 'oxxxxx') return 'Toate acoperite, mai puțin prima gaură (arătătorul stâng ridicat).';
    if (n === 6) return 'Toate cele 6 găuri acoperite.';
    if (n === 0) return 'Toate găurile deschise – fluierul se sprijină pe degetele mari și pe degetul mic drept.';
    return 'Primele ' + n + ' găuri de sus acoperite' + (n === 1 ? ' (de fapt una singură: arătătorul stâng).' : '.');
  }

  // Player de melodii cu digitația evidențiată. tunes: [{title, sub, bpm, src}]
  function player(el, tunes, o) {
    o = o || {};
    let tune = tunes[0], evs = [], idx = 0, run = null, cells = [], stepV = null, fresh = true;
    const d = dg('xxxxxx'), name = h('div.fluier-big', '—'), sub = h('div.muted.small');
    const strip = h('div.fluier-strip'), wrap = h('div.scroll-x', strip);
    const info = h('p.muted.small');
    const tempo = h('input', { type: 'range', min: 40, max: 168, step: 2, 'aria-label': 'Tempo', oninput: () => { halt(); tl.textContent = tempo.value + ' BPM'; } });
    const tl = h('span.num.small');
    const bPlay = h('button.btn.primary', { type: 'button', onclick: () => (run ? halt() : play()) }, 'Redă');
    const show = (i, scroll) => {
      idx = i; const e = evs[i];
      cells.forEach((c, k) => c.classList.toggle('cur', k === i));
      if (e.m != null) { d.setF(fingOf(e.m)); name.textContent = nmL(e.m); sub.textContent = (isHi(e.m) ? 'Suflu tare (octava a II-a). ' : 'Suflu blând. ') + ORN_TXT[e.orn || ''] + (e.breath ? ' Respiră după această notă.' : ''); }
      else { name.textContent = 'pauză'; sub.textContent = ''; }
      if (scroll !== false && cells[i]) wrap.scrollLeft = cells[i].offsetLeft - wrap.clientWidth / 2 + 22;
    };
    const halt = () => { if (run) { const r = run; run = null; r.stop(); } if (stepV) { stepV.stop(); stepV = null; } bPlay.textContent = 'Redă'; };
    const play = () => {
      halt(); bPlay.textContent = 'Oprește';
      const from = idx >= evs.length - 1 ? 0 : idx;
      run = seqPlay(evs.slice(from), +tempo.value, { onStep: (i) => show(from + i), onEnd: () => { run = null; bPlay.textContent = 'Redă'; } });
    };
    const sound = (i) => {
      halt(); show(i); fresh = false; const e = evs[i]; if (e.m == null) return;
      const len = Math.max(0.25, e.d * 60 / +tempo.value * 0.92);
      let prev = null; for (let k = i - 1; k >= 0; k--) if (evs[k].m != null) { prev = evs[k].m; break; }
      stepV = voice(e.m, { dur: len, bends: ornBends(e.orn, e.m, len, prev) });
    };
    const load = (t) => {
      halt(); tune = t; evs = parse(t.src); idx = 0; cells = []; fresh = true;
      strip.replaceChildren();
      evs.forEach((e, i) => {
        const c = h('button.fluier-cell', { type: 'button', 'aria-label': (e.m == null ? 'pauză' : nm(e.m)) + ', ' + e.d + ' timpi', onclick: () => sound(i) },
          h('span', e.m == null ? '·' : nm(e.m).replace(' acut', '')), h('span.o2', e.m != null && isHi(e.m) ? 'acut' : ''),
          e.m != null ? dg(fingOf(e.m)) : h('span', { style: { height: '100px' } }), h('span.dur', DUR[e.d] || e.d + ' t'), h('span.o2', ORN_SHORT[e.orn || '']));
        cells.push(c); strip.append(c);
        if (e.breath) strip.append(h('span.fluier-breath', { title: 'respirație', 'aria-label': 'respirație' }, '’'));
      });
      tempo.value = t.bpm; tl.textContent = t.bpm + ' BPM';
      info.textContent = t.sub || '';
      show(0, false); wrap.scrollLeft = 0;
      [...chooser.children].forEach((b, k) => b.setAttribute('aria-pressed', tunes[k] === t));
    };
    const chooser = h('div.row');
    tunes.forEach((t) => chooser.append(h('button.btn', { type: 'button', onclick: () => load(t) }, t.title)));
    el.append(h('div.stage',
      tunes.length > 1 ? chooser : h('span.eyebrow', tune.title), info,
      h('div.fluier-board', d, h('div.col', { style: { gap: '4px', flex: '1 1 180px', minWidth: 0, minHeight: '92px' } }, name, sub)),
      h('div.row', bPlay,
        h('button.btn', { type: 'button', 'aria-label': 'Nota anterioară', onclick: () => sound(Math.max(0, idx - 1)) }, '← Pas'),
        h('button.btn', { type: 'button', 'aria-label': 'Nota următoare', onclick: () => sound(fresh ? idx : Math.min(evs.length - 1, idx + 1)) }, 'Pas →'),
        h('button.btn', { type: 'button', onclick: () => { halt(); show(0); fresh = true; } }, 'De la capăt'),
        h('label.row.small', { style: { gap: '8px' } }, 'Tempo', tempo, tl)),
      wrap,
      h('p.muted.small', 'Apasă pe orice notă din șir ca s-o auzi. Semnul ’ arată unde respiri.')));
    load(tune);
    S.onLeave(halt);
  }
  const DUR = { 0.5: '½ timp', 1: '1 timp', 1.5: '1½', 2: '2 timpi', 3: '3 timpi', 4: '4 timpi', 5: '5 timpi' };
  const ORN_TXT = { '': '', cut: 'Apogiatură scurtă: ridici o clipă degetul de deasupra.', mord: 'Mordent superior.', mordj: 'Mordent inferior.', tril: 'Tril cu nota de deasupra.', gl: 'Glissando: aluneci de pe gaură treptat.' };
  const ORN_SHORT = { '': '', cut: 'apog.', mord: 'mord.', mordj: 'mord.', tril: 'tril', gl: 'gliss.' };

  /* ================= melodii ================= */
  const T = {
    stea: { title: '„Ah! vous dirai-je, maman”', bpm: 96, sub: 'Cântec francez din secolul al XVIII-lea (domeniu public), cunoscut și ca „Twinkle, Twinkle, Little Star”. Re major, numai octava întâi.',
      src: "D5 D5 A5 A5 | B5 B5 A5:2 ' | G5 G5 F#5 F#5 | E5 E5 D5:2 ' | A5 A5 G5 G5 | F#5 F#5 E5:2 ' | A5 A5 G5 G5 | F#5 F#5 E5:2 ' | D5 D5 A5 A5 | B5 B5 A5:2 ' | G5 G5 F#5 F#5 | E5 E5 D5:2" },
    oda: { title: '„Odă bucuriei” (Beethoven)', bpm: 100, sub: 'Tema din Simfonia a IX-a de L. van Beethoven (1824, domeniu public) – primele două fraze. Re major, de la Re la La.',
      src: "F#5 F#5 G5 A5 | A5 G5 F#5 E5 | D5 D5 E5 F#5 | F#5:1.5 E5:.5 E5:2 ' | F#5 F#5 G5 A5 | A5 G5 F#5 E5 | D5 D5 E5 F#5 | E5:1.5 D5:.5 D5:2" },
    frate: { title: '„Frère Jacques” (Frate Iacob)', bpm: 104, sub: 'Canon francez tradițional (domeniu public), în Sol major: folosește Do natural în furculiță și urcă în octava a doua.',
      src: "G5 A5 B5 G5 | G5 A5 B5 G5 ' | B5 C6 D6:2 ' | B5 C6 D6:2 ' | D6:.5 E6:.5 D6:.5 C6:.5 B5 G5 | D6:.5 E6:.5 D6:.5 C6:.5 B5 G5 ' | G5 D5 G5:2 | G5 D5 G5:2" },
    doina: { title: 'Motiv original în stil de doină', bpm: 66, sub: 'Motiv ORIGINAL, scris pentru această lecție în stilul unei doine (nu este o melodie culeasă din folclor). Mod de Mi cu notele fluierului în Re; cântă-l liber, fără grabă, cu ornamente.',
      src: "B5:3:mord A5 G5 A5:1:cut B5:2 ' | D6:3 B5 A5:2:cut G5 F#5 ' | G5 A5 B5 A5:1:cut G5 F#5 E5:4:tril ' | E5 F#5:1:gl G5:2 F#5 E5:1:cut D5 E5:5" },
    brau: { title: 'Motiv original în ritm de brâu', bpm: 108, sub: 'Motiv ORIGINAL în măsură de 2/4, în spiritul unui joc vioi (nu este o melodie culeasă din folclor). Re major, atac clar cu limba pe fiecare notă.',
      src: "D5:.5 F#5:.5 A5:.5 F#5:.5 | G5:.5 B5:.5 A5:.5 G5:.5 | F#5:.5 A5:.5 G5:.5 E5:.5 | F#5:.5 D5:.5 D5:1 ' | A5:.5 B5:.5 A5:.5 G5:.5 | F#5:.5 G5:.5 A5:.5 F#5:.5 | E5:.5 F#5:.5 G5:.5 E5:.5 | D5:.5 D5:.5 D5:1" },
    gamaRe: { title: 'Gama Re major – urcare și coborâre', bpm: 84, sub: 'Ridici câte un deget, de jos în sus; la Re acut acoperi tot, mai puțin prima gaură, și sufli puțin mai tare.',
      src: "D5 E5 F#5 G5 A5 B5 C#6 D6:2 ' D6 C#6 B5 A5 G5 F#5 E5 D5:2" },
    gamaSol: { title: 'Gama Sol major – urcare și coborâre', bpm: 80, sub: 'De la Sol la Sol acut: Do este natural (furculiță), iar de la Re în sus sufli tare.',
      src: "G5 A5 B5 C6 D6 E6 F#6 G6:2 ' G6 F#6 E6 D6 C6 B5 A5 G5:2" },
    oct2: { title: 'Octava a doua: Re – Si acut', bpm: 80, sub: 'Aceleași digitații ca jos, cu suflu mai iute și mai concentrat.',
      src: "D6 E6 F#6 G6 A6 B6:2 ' B6 A6 G6 F#6 E6 D6:2" },
    frazare: { title: 'Aceeași temă, cu respirații marcate', bpm: 92, sub: 'Semnul ’ arată locul respirației: la sfârșit de frază, „furând” puțin din nota lungă dinainte, nu din cea care urmează.',
      src: "F#5 F#5 G5 A5 | A5 G5 F#5 E5 ' | D5 D5 E5 F#5 | F#5:1.5 E5:.5 E5:2 ' | F#5 F#5 G5 A5 | A5 G5 F#5 E5 ' | D5 D5 E5 F#5 | E5:1.5 D5:.5 D5:2" },
  };

  /* ================= demo-uri pentru lecții ================= */
  function anatomy() {
    const hx = [150, 176, 202, 240, 266, 292];
    let s = '<svg class="fluier-anat" viewBox="0 0 350 128" role="img" aria-label="Părțile fluierului cu dop: dop, fereastră, șase găuri, capăt deschis">' +
      '<path d="M14 52l14-6h296v26H28l-14-6z" fill="#c79f63" stroke="#7d5c2e" stroke-width="1.5"/>' +
      '<rect x="18" y="58" width="40" height="13" fill="#8a6434"/>' +
      '<rect x="60" y="47" width="11" height="8" fill="#22160a"/>';
    hx.forEach((x) => { s += '<circle cx="' + x + '" cy="59" r="6.5" fill="#22160a" stroke="#6b4d24"/>'; });
    s += '<line x1="38" y1="72" x2="38" y2="98"/><text x="14" y="112">dop</text>' +
      '<line x1="65" y1="46" x2="65" y2="24"/><text x="44" y="18">fereastră</text>' +
      '<line x1="144" y1="38" x2="208" y2="38"/><text x="136" y="30">mâna stângă</text>' +
      '<line x1="234" y1="38" x2="298" y2="38"/><text x="232" y="30">mâna dreaptă</text>' +
      '<line x1="324" y1="72" x2="324" y2="98"/><text x="262" y="112">capăt deschis</text>' +
      '<text x="96" y="112">6 găuri pentru degete</text><line x1="150" y1="98" x2="150" y2="70"/></svg>';
    return h('div', { html: s });
  }
  function demoIntro(el) {
    const st = h('div.stage', h('span.eyebrow', 'Fluier cu dop în Re'), anatomy());
    let run = null;
    const b = h('button.btn.primary', { type: 'button', onclick: () => { if (run) run.stop(); run = seqPlay(parse("B5:2:mord A5 G5 A5:1:cut B5:3 ' D6:2 B5 A5:3"), 70); } }, 'Ascultă cum sună');
    st.append(h('div.row', b, h('span.muted.small', 'Sunet sintetizat: ton curat, puțin suflu, un mic „chiff” la atac.')));
    el.append(st);
  }
  function demoHold(el) {
    let f = 'xxxxxx';
    const txt = h('p', 'Atinge o gaură ca să vezi ce deget o acoperă.');
    const d = dg(f, { big: true, onHole: (i) => { f = f.slice(0, i) + (f[i] === 'x' ? 'o' : 'x') + f.slice(i + 1); d.setF(f, i); txt.textContent = 'Gaura ' + (i + 1) + ' (numărată de sus): ' + FINGERS[i] + ' – acum ' + (f[i] === 'x' ? 'acoperită' : 'deschisă') + '.'; } });
    el.append(h('div.stage', h('span.eyebrow', 'Harta degetelor'), h('div.fluier-play', d, h('div.fluier-side', txt,
      h('p.muted.small', 'Disc deschis la culoare = gaură acoperită de deget; gaură întunecată = deschisă. Literele sunt tastele folosite în tabul „Cântă”.')))));
  }
  function demoBreath(el) {
    let v = null; const say = h('p.muted.small', 'Trei feluri de a sufla, pe aceeași digitație (Sol). Ține apăsat.');
    const mk = (label, opts, m, text) => hold(label, () => { if (v) v.stop(); v = voice(m, opts); say.textContent = text; }, () => { if (v) { v.stop(); v = null; } });
    el.append(h('div.stage', h('span.eyebrow', 'Cât de tare sufli?'), h('div.fluier-board', dg('xxxooo'), h('div.col', { style: { flex: '1 1 180px' } }, h('div.fluier-notes',
      mk('Prea slab', { cents: -45, gain: 0.07, breath: 0.07, soft: true }, 79, 'Prea slab: sunetul e șters, plin de aer și sună prea jos.'),
      mk('Potrivit', {}, 79, 'Potrivit: aer cald și egal, ca atunci când aburești un geam. Sunetul e curat și stabil.'),
      mk('Prea tare', { gain: 0.24, breath: 0.06, cents: 18 }, 91, 'Prea tare: nota „sare” în octava de sus și țipă. (Mai târziu vei face asta intenționat.)')), say))));
    noteBoard(el, [83, 81, 79], { title: 'Primele trei note', foot: 'Si = un deget, La = două, Sol = trei – toate de la mâna stângă.' });
  }
  function demoTongue(el) {
    const seq = parse('B5 A5 G5 A5 B5 A5 G5:2'); let run = null;
    const say = h('p.muted.small', 'Aceleași note, trei feluri de a le lega.');
    const d = dg('xooooo');
    const go = (mode, text) => () => { if (run) run.stop(); say.textContent = text; run = seqPlay(seq, 108, { mode, onStep: (i) => d.setF(fingOf(seq[i].m)) }); };
    el.append(h('div.stage', h('span.eyebrow', 'Compară atacul'), h('div.fluier-board', d, h('div.col', { style: { flex: '1 1 180px' } }, h('div.row',
      h('button.btn.primary', { type: 'button', onclick: go('tongue', 'Cu limba: fiecare notă începe curat, cu un „tu” ușor.') }, 'Cu limba: tu–tu–tu'),
      h('button.btn', { type: 'button', onclick: go('soft', 'Fără limbă, doar împingând aerul („hu–hu”): începuturile sunt moi și întârziate.') }, 'Fără limbă: hu–hu'),
      h('button.btn', { type: 'button', onclick: go('legato', 'Legato: un singur suflu, se mișcă doar degetele.') }, 'Legato: un singur suflu')), say))));
  }
  function demoLow(el) {
    let v = null; const say = h('p.muted.small', 'Ține apăsat și compară (simulare).');
    const mk = (label, fn, text) => hold(label, () => { if (v) v.stop(); v = fn(); say.textContent = text; }, () => { if (v) { v.stop(); v = null; } });
    el.append(h('div.stage', h('span.eyebrow', 'Etanș sau neetanș?'), h('div.fluier-board', dg('xxxxxx'), h('div.col', { style: { flex: '1 1 180px' } }, h('div.fluier-notes',
      mk('Re – găuri etanșe', () => voice(74), 'Toate găurile închise complet, suflu blând: Re sună plin.'),
      mk('Re – un deget scapă aer', () => voice(86, { cents: -30, gain: 0.1, breath: 0.09, bends: [{ at: 0.14, midi: 74 }, { at: 0.3, midi: 86 }, { at: 0.37, midi: 74 }, { at: 0.62, midi: 86 }, { at: 0.8, midi: 85 }] }), 'O gaură rămasă puțin deschisă: sunetul chițăie, sare și nu se așază. Caută degetul vinovat, de obicei inelarul.')), say))));
    noteBoard(el, [79, 78, 76, 74], { title: 'Coboară de la Sol la Re', foot: 'Adaugă pe rând degetele mâinii drepte: arătător (Fa♯), mijlociu (Mi), inelar (Re). Cu cât cobori, cu atât sufli mai blând.' });
  }
  function demoOct(el) {
    let v = null, m = 79;
    const d = dg(fingOf(m)), say = h('p.muted.small', 'Alege o digitație, apoi ține apăsat pe unul din cele două feluri de suflu.');
    const pickRow = h('div.row');
    [76, 78, 79, 81, 83].forEach((n) => pickRow.append(h('button.btn', { type: 'button', 'aria-pressed': n === m, onclick: (e) => { m = n; d.setF(fingOf(m));[...pickRow.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget)); } }, nm(n))));
    const mk = (label, hi) => hold(label, () => { if (v) v.stop(); v = voice(m + (hi ? 12 : 0)); say.textContent = hi ? nmL(m + 12) + ': aceleași degete, aer mai iute, buze puțin mai strânse.' : nmL(m) + ': suflu blând.'; }, () => { if (v) { v.stop(); v = null; } });
    el.append(h('div.stage', h('span.eyebrow', 'Aceleași degete, două octave'), pickRow, h('div.fluier-board', d, h('div.col', { style: { flex: '1 1 180px' } }, h('div.fluier-notes', mk('Suflu blând', false), mk('Suflu tare', true)), say))));
    player(el, [T.oct2]);
  }
  function demoFork(el) {
    noteBoard(el, [83, 84, 85, 86], { title: 'Si – Do – Do♯ – Re acut', foot: 'Ascultă diferența de un semiton dintre Do (furculiță) și Do♯ (toate deschise).' });
  }
  function demoOrn(el) {
    let m = 81, run = null;
    const d = dg(fingOf(m)), say = h('p.muted.small', 'Alege nota, apoi ornamentul. Degetul care se mișcă este încercuit.');
    const pickRow = h('div.row');
    [79, 81, 83].forEach((n) => pickRow.append(h('button.btn', { type: 'button', 'aria-pressed': n === m, onclick: (e) => { m = n; d.setF(fingOf(m));[...pickRow.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget)); } }, nm(n))));
    const go = (orn, text) => () => {
      if (run) run.stop();
      const f = fingOf(m), lo = downOf(m);
      const finger = orn === 'gl' || orn === 'mordj' ? fingOf(lo).lastIndexOf('x') : f.lastIndexOf('x');
      d.setF(f, orn ? finger : null);
      say.textContent = text.replace('{n}', nm(m)).replace('{u}', nm(upOf(m))).replace('{l}', nm(lo)).replace('{f}', FINGERS[finger] || '');
      const src = orn === 'gl' ? [{ m: lo, d: 1 }, { m, d: 2.5, orn }] : orn === 'cut' ? [{ m, d: 1 }, { m, d: 1, orn }, { m, d: 1, orn }, { m, d: 2, orn }] : [{ m, d: 1 }, { m, d: 3, orn }];
      run = seqPlay(src, 80, { mode: orn === 'gl' ? 'tongue' : undefined });
    };
    el.append(h('div.stage', h('span.eyebrow', 'Ornamente'), pickRow, h('div.fluier-board', d, h('div.col', { style: { flex: '1 1 200px' } }, h('div.row',
      h('button.btn', { type: 'button', onclick: go(null, 'Simplu: {n}, fără ornament.') }, 'Simplu'),
      h('button.btn.primary', { type: 'button', onclick: go('cut', 'Apogiatură scurtă (tăietură): {f} se ridică o clipită și cade la loc. Se aude un {u} foarte scurt, care desparte notele fără limbă.') }, 'Apogiatură'),
      h('button.btn', { type: 'button', onclick: go('mord', 'Mordent superior: {n} – {u} – {n}, repede, cu {f}.') }, 'Mordent'),
      h('button.btn', { type: 'button', onclick: go('mordj', 'Mordent inferior: {n} – {l} – {n}; {f} lovește scurt gaura de dedesubt.') }, 'Mordent inferior'),
      h('button.btn', { type: 'button', onclick: go('tril', 'Tril: {n} și {u} alternează repede; {f} bate ușor, fără să se îndepărteze de gaură.') }, 'Tril'),
      h('button.btn', { type: 'button', onclick: go('gl', 'Glissando: pornești de pe {l} și {f} alunecă încet de pe gaură, descoperind-o treptat, până la {n}.') }, 'Glissando')), say))));
  }

  /* ================= lecții ================= */
  const lessons = [
    { id: 'instrument', title: 'Fluierul și tradiția pastorală', level: 1, minutes: 5, demo: demoIntro, html:
      '<p>Fluierul este unul dintre cele mai vechi și mai răspândite instrumente populare românești, legat de viața ciobanilor: un tub de lemn, ușor de purtat la brâu, la care se cântă doine, cântece și melodii de joc.</p>' +
      '<p>Aici înveți <strong>fluierul cu dop, cu 6 găuri</strong>. „Dopul” este o bucată de lemn care astupă aproape tot capătul de sus și lasă doar un canal îngust: aerul trece prin canal, lovește muchia <strong>ferestrei</strong> și sunetul apare de la sine, fără o poziție specială a buzelor. De aceea este cel mai potrivit pentru început.</p>' +
      '<h3>Familia fluierelor</h3><ul>' +
      '<li><strong>Fluier cu dop</strong> – cel din acest curs.</li>' +
      '<li><strong>Fluier fără dop</strong> – un tub deschis la ambele capete; sunetul se formează din buze, pe marginea tubului, ceea ce cere mai mult exercițiu.</li>' +
      '<li><strong>Caval</strong> – fluier lung, fără dop, cu sunet grav și cald, suflat peste marginea tubului.</li>' +
      '<li><strong>Tilincă</strong> – tub fără nicio gaură pentru degete; melodia se face numai din armonice, schimbând tăria suflului și astupând sau lăsând liber capătul de jos.</li></ul>' +
      '<p class="note">Fluierul din lecții este <strong>în Re</strong>: cu toate găurile acoperite sună Re, iar ridicând degetele pe rând obții gama Re major. Există fluiere în multe tonalități (Do, Sol, La și altele) – mai lungi sună mai jos, mai scurte mai sus – dar <strong>digitațiile relative sunt aceleași</strong>, așa că tot ce înveți aici se mută pe orice fluier cu 6 găuri.</p>' },
    { id: 'tinuta', title: 'Cum ții fluierul', level: 1, minutes: 5, demo: demoHold, html:
      '<p>Fluierul cu 6 găuri nu are gaură pentru degetul mare. Convenția de astăzi este <strong>mâna stângă sus</strong> (lângă gură) și <strong>mâna dreaptă jos</strong>.</p><ul>' +
      '<li><strong>Stânga:</strong> arătătorul, mijlociul și inelarul acoperă primele trei găuri.</li>' +
      '<li><strong>Dreapta:</strong> arătătorul, mijlociul și inelarul acoperă ultimele trei.</li>' +
      '<li><strong>Degetele mari</strong> sprijină tubul pe dedesubt; <strong>degetul mic drept</strong> se poate rezema pe tub, ca să nu-ți scape fluierul când ridici toate degetele.</li>' +
      '<li>Acoperă găurile cu <strong>pernuța</strong> degetului, nu cu vârful: degetele stau aproape întinse, relaxate.</li>' +
      '<li>Ține fluierul înclinat în jos, cam la 45°, cu umerii lăsați. Capătul cu dop stă între buze, fără să-l muști și fără să acoperi fereastra.</li></ul>' +
      '<p>Degetele ridicate rămân aproape de găuri, la un deget distanță – așa vor ajunge repede înapoi.</p>' },
    { id: 'suflu', title: 'Suflul blând și primul sunet: Si, La, Sol', level: 1, minutes: 8, demo: demoBreath, html:
      '<p>Greșeala cea mai des întâlnită la început este suflul prea tare. Fluierul are nevoie de <strong>puțin aer, cald și egal</strong> – ca atunci când aburești un geam, nu ca atunci când stingi o lumânare.</p><ol>' +
      '<li>Acoperă doar prima gaură cu arătătorul stâng: aceasta este nota <strong>Si (B)</strong>. Suflă lung și liniștit, 4 secunde.</li>' +
      '<li>Adaugă mijlociul: <strong>La (A)</strong>.</li>' +
      '<li>Adaugă inelarul: <strong>Sol (G)</strong>.</li></ol>' +
      '<p>Începem cu aceste trei note pentru că folosesc o singură mână și iartă micile scăpări de aer. Dacă sunetul sare în sus și țipă, sufli prea tare; dacă e șters și fâșâit, sufli prea slab sau o gaură nu e acoperită bine.</p>' },
    { id: 'limba', title: 'Atacul cu limba', level: 1, minutes: 6, demo: demoTongue, html:
      '<p>Notele nu se pornesc „din piept”, cu câte un puf de aer, ci cu <strong>limba</strong>. Rostește în șoaptă „tu”: vârful limbii atinge cerul gurii în spatele dinților de sus și se desprinde, eliberând aerul. Fiecare notă nouă începe cu un „tu” (sau cu un „du” mai moale).</p><ul>' +
      '<li>Aerul curge <strong>continuu</strong>; limba doar îl întrerupe o clipă. Gândește „tuuu-tuuu-tuuu”, nu „hu! hu! hu!”.</li>' +
      '<li>Când mai multe note sunt cântate dintr-un singur suflu, fără limbă, mișcând numai degetele, se numește <strong>legato</strong>.</li></ul>' +
      '<p>Exercițiu: cântă Si–La–Sol–La–Si–La–Sol întâi cu limba pe fiecare notă, apoi legato. În muzica de fluier se folosesc amândouă, adesea amestecate cu ornamente făcute din degete (vezi lecția despre ornamente).</p>' },
    { id: 'jos', title: 'Notele de jos: Fa♯, Mi, Re – acoperirea etanșă', level: 1, minutes: 8, demo: demoLow, html:
      '<p>Acum intră în joc mâna dreaptă. Cu cele trei degete ale stângii pe loc (Sol), adaugi pe rând:</p><ul>' +
      '<li>arătătorul drept → <strong>Fa♯ (F♯)</strong></li><li>mijlociul drept → <strong>Mi (E)</strong></li><li>inelarul drept → <strong>Re (D)</strong>, nota cea mai joasă a fluierului.</li></ul>' +
      '<p>Notele de jos cer două lucruri: <strong>găuri închise complet</strong> și <strong>suflu și mai blând</strong>. O singură gaură care scapă aer – oricare, chiar și una de sus – strică nota: sunetul chițăie sau sare în octava de sus.</p>' +
      '<p class="note">Verificare: apasă degetele câteva secunde și uită-te la pernuțe. Ar trebui să vezi câte un cerc întreg imprimat pe fiecare deget; un cerc incomplet arată gaura care nu se închide.</p>' },
    { id: 'gama-re', title: 'Gama Re major', level: 1, minutes: 10, demo(el) { player(el, [T.gamaRe]); noteBoard(el, [74, 76, 78, 79, 81, 83, 85, 86], { title: 'Notele gamei, una câte una' }); }, html:
      '<p>Ai deja șase note. Cu încă două, gama <strong>Re major</strong> este completă: Re – Mi – Fa♯ – Sol – La – Si – Do♯ – Re.</p><ul>' +
      '<li>Pornești cu toate găurile acoperite (Re) și <strong>ridici câte un deget, de jos în sus</strong>: Mi, Fa♯, Sol, La, Si.</li>' +
      '<li><strong>Do♯ (C♯)</strong>: toate cele 6 găuri deschise. Fluierul stă pe degetele mari și pe degetul mic drept.</li>' +
      '<li><strong>Re acut</strong>: acoperi din nou tot, de regulă cu <strong>prima gaură lăsată deschisă</strong>, și sufli puțin mai tare.</li></ul>' +
      '<p>Trecerea Do♯ → Re acut este cea mai grea din gamă, fiindcă se mișcă aproape toate degetele deodată. Exerseaz-o separat, rar.</p>' },
    { id: 'prima-melodie', title: 'Prima melodie: „Ah! vous dirai-je, maman”', level: 1, minutes: 10, demo(el) { player(el, [T.stea]); }, html:
      '<p>O melodie pe care o știi sigur după ureche: cântecul francez din secolul al XVIII-lea, cunoscut în toată lumea și ca „Twinkle, Twinkle, Little Star”. În Re major încape în întregime în octava întâi.</p><ul>' +
      '<li>Începutul face un salt de la <strong>Re</strong> (toate acoperite) la <strong>La</strong> (două degete): ridică simultan cele patru degete de jos.</li>' +
      '<li>Fiecare notă se atacă cu limba; notele repetate (Re–Re, La–La) sunt despărțite doar de limbă, degetele nu se mișcă.</li>' +
      '<li>Respiră la sfârșitul fiecărui rând, după nota lungă.</li></ul>' +
      '<p>Lucrează pe rânduri, pas cu pas, apoi leagă-le la un tempo mic.</p>' },
    { id: 'octava-2', title: 'Octava a doua', level: 2, minutes: 10, demo: demoOct, html:
      '<p>Fluierul nu are o gaură de octavă. Registrul de sus se obține <strong>suflând mai tare, cu aceleași digitații</strong>: aerul mai iute face tubul să sune pe armonicul următor, cu o octavă mai sus.</p><ul>' +
      '<li>„Mai tare” înseamnă aer <strong>mai rapid și mai concentrat</strong>, nu mai mult aer: strânge puțin buzele și susține din abdomen.</li>' +
      '<li>Atacul cu limba ajută nota să „prindă” direct sus: un „ti” mai hotărât.</li>' +
      '<li><strong>Re acut</strong> se ia de regulă cu prima gaură deschisă; Mi, Fa♯, Sol, La și Si acut au exact digitațiile de jos.</li>' +
      '<li>Cu cât urci, cu atât e nevoie de suflu mai susținut; ultimele note pot fi stridente, deci cântă-le scurt și fără forțare.</li></ul>' +
      '<p>Exercițiu de bază: ține Sol, apoi, fără să miști degetele, treci în Sol acut și înapoi. Repetă pe fiecare digitație.</p>' },
    { id: 'do-natural', title: 'Do natural – digitația în furculiță', level: 2, minutes: 6, demo: demoFork, html:
      '<p>Fluierul este diatonic: din fabricație dă notele unei singure game. Totuși o notă în plus se obține ușor: <strong>Do natural (C)</strong>, cu un semiton sub Do♯.</p>' +
      '<p>Se folosește o <strong>digitație în furculiță</strong>: prima gaură deschisă, a doua și a treia acoperite, restul deschise. Degetele închise sub o gaură deschisă coboară puțin sunetul – destul cât să transforme Do♯ în Do.</p><ul>' +
      '<li>Suflă blând; furculițele sună ceva mai voalat decât notele obișnuite.</li>' +
      '<li>Fluierele diferă între ele: pe unele Do natural iese mai curat cu o altă combinație de degete sub prima gaură sau acoperind prima gaură doar pe jumătate. Încearcă și ascultă.</li></ul>' +
      '<p>Cu Do natural, pe fluierul în Re poți cânta și în <strong>Sol major</strong> – lecția următoare.</p>' },
    { id: 'sol-major', title: 'Gama Sol major și „Frère Jacques”', level: 2, minutes: 10, demo(el) { player(el, [T.gamaSol, T.frate]); }, html:
      '<p><strong>Sol major</strong> are un singur diez (Fa♯), deci față de Re major se schimbă o singură notă: Do♯ devine <strong>Do natural</strong>. Gama este Sol – La – Si – Do – Re – Mi – Fa♯ – Sol și trece din octava întâi în a doua.</p><ul>' +
      '<li>Sol, La, Si: suflu blând. Do: furculiță.</li>' +
      '<li>De la Re acut în sus: suflu tare, aceleași degete ca în octava de jos.</li>' +
      '<li>Trecerea Do → Re acut e comodă: din furculiță mai adaugi doar cele trei degete ale mâinii drepte.</li></ul>' +
      '<p>Canonul „Frère Jacques” („Frate Iacob”) folosește exact aceste note, plus un Re grav la sfârșit.</p>' },
    { id: 'respiratie', title: 'Respirația în frază', level: 2, minutes: 8, demo(el) { player(el, [T.frazare]); }, html:
      '<p>O melodie este alcătuită din fraze, la fel ca vorbirea. Respirația se face <strong>între fraze</strong>, nu la întâmplare și nu când rămâi fără aer.</p><ul>' +
      '<li>Inspiră <strong>pe gură</strong>, repede și fără zgomot, lăsând abdomenul să se umfle; umerii nu se ridică.</li>' +
      '<li>Timpul pentru respirație se „fură” din <strong>nota de dinainte</strong>, pe care o scurtezi puțin. Nota de după respirație intră la timp.</li>' +
      '<li>Fluierul consumă puțin aer. Dacă te sufoci, de obicei ai <em>prea mult</em> aer nefolosit: expiră restul și apoi inspiră.</li>' +
      '<li>Hotărăște dinainte unde respiri și notează locurile – aici sunt marcate cu ’.</li></ul>' +
      '<p>Mai jos este tema „Odei bucuriei” de Beethoven cu respirațiile marcate la fiecare două măsuri. Când îți iese ușor, încearcă să respiri doar la patru măsuri.</p>' },
    { id: 'ornamente', title: 'Ornamente: apogiaturi, mordente, triluri, glissando', level: 3, minutes: 12, demo: demoOrn, html:
      '<p>Farmecul fluierului stă în ornamente. Ele se fac <strong>din degete</strong>, pe un suflu neîntrerupt, și sunt atât de scurte încât nu se aud ca note separate, ci ca o „ciupitură” în sunet.</p><ul>' +
      '<li><strong>Apogiatura scurtă (tăietura cu degetul)</strong>: ridici pentru o clipită un deget aflat deasupra notei și îl lași să cadă la loc. Desparte două note fără limbă și dă atacului un mic accent.</li>' +
      '<li><strong>Mordentul</strong>: nota – vecina ei – nota, foarte repede. Superior (cu nota de deasupra) sau inferior (cu cea de dedesubt).</li>' +
      '<li><strong>Trilul</strong>: alternarea rapidă a notei cu cea de deasupra, bătând cu un singur deget.</li>' +
      '<li><strong>Glissando</strong>: degetul nu se ridică, ci alunecă într-o parte de pe gaură, descoperind-o treptat; sunetul urcă lin spre nota următoare.</li></ul>' +
      '<p class="note">Degetul care ornamentează se mișcă puțin și moale. Exersează întâi rar, pe note lungi (Sol, La, Si), apoi pune ornamentele în melodii – cu măsură: la început, unul pe frază.</p>' },
    { id: 'doina', title: 'O doină pe fluier (motiv original)', level: 3, minutes: 12, demo(el) { player(el, [T.doina, T.brau]); }, html:
      '<p><strong>Doina</strong> este un cântec liric cu ritm liber: notele lungi se țin cât simte cântărețul, cele scurte curg ca vorbirea, iar ornamentele fac parte din melodie. Este genul cel mai legat de fluierul ciobănesc.</p>' +
      '<p class="note">Motivul de mai jos este <strong>original</strong>, scris pentru această lecție <em>în stil de doină</em> – nu este o melodie culeasă din folclor. Al doilea, în ritm de brâu, este tot original și arată caracterul opus: măsurat, vioi, cu atac clar.</p><ul>' +
      '<li>Motivul de doină se sprijină pe <strong>Mi</strong>: cu notele gamei Re major, pornind de pe Mi, obții un mod minor, potrivit cu atmosfera.</li>' +
      '<li>Tempo-ul din player este doar orientativ. După ce știi notele, oprește playerul și cântă liber: lungește notele lungi, grăbește puțin coborârile.</li>' +
      '<li>Ornamentele sunt notate sub note (apog., mord., tril, gliss.). Învață întâi melodia fără ele.</li>' +
      '<li>Respiră la semnele ’ și lasă fraza să se stingă înainte de a o începe pe următoarea.</li></ul>' },
  ];

  /* ================= tab: Cântă ================= */
  function tabPlay(el) {
    let f = 'xxxooo', hi = false, cont = false, v = null;
    const pressed = new Set();
    const name = h('div.fluier-big'), sub = h('div.small'), sub2 = h('div.muted.small');
    const d = dg(f, { big: true, onHole: (i) => { f = f.slice(0, i) + (f[i] === 'x' ? 'o' : 'x') + f.slice(i + 1); update(); if (!v) ping(); } });
    const cur = () => recognize(f, hi);
    let pingV = null;
    const ping = () => { if (pingV) pingV.stop(); const r = cur(); pingV = voice(r.m, { dur: 0.5, cents: r.approx ? -35 : 0 }); };
    const blowStart = () => { if (v) return; if (pingV) pingV.stop(); const r = cur(); v = voice(r.m, { cents: r.approx ? -35 : 0 }); bBlow.classList.add('on'); };
    const blowStop = () => { if (v) { v.stop(); v = null; } bBlow.classList.remove('on'); };
    function update() {
      const r = cur(); d.setF(f);
      name.textContent = r.approx ? '≈ ' + nm(r.m) : nmL(r.m);
      sub.className = 'small ' + (r.approx ? 'muted' : '');
      sub.textContent = r.approx ? 'Digitație nestandard: pe un fluier adevărat ar suna nesigur, undeva sub ' + nm(r.m) + '.'
        : r.hard ? 'Notă foarte înaltă: iese greu și depinde de instrument.'
        : r.alt ? 'Re acut merge și așa; de regulă se lasă prima gaură deschisă.' : describe(f);
      sub2.textContent = hi ? 'Suflu tare – octava a doua.' : 'Suflu blând – octava întâi.';
      bOct.setAttribute('aria-pressed', hi); bCont.setAttribute('aria-pressed', cont);
      if (v) v.setMidi(r.m, r.approx ? -35 : 0);
    }
    const bBlow = hold('Suflă (ține apăsat)', blowStart, () => { if (!cont) blowStop(); }, false);
    bBlow.classList.add('primary');
    const bCont = h('button.btn', { type: 'button', onclick: () => { cont = !cont; cont ? blowStart() : blowStop(); update(); } }, 'Suflu continuu');
    const bOct = h('button.btn', { type: 'button', onclick: () => { hi = !hi; update(); if (!v) ping(); } }, 'Suflu tare (octava a II-a)');
    const setNote = (m) => { f = fingOf(m); hi = isHi(m); update(); };
    const notes = h('div.fluier-notes');
    ALL.forEach((m) => notes.append(hold(nm(m).replace(' acut', ' ↑'), () => { setNote(m); if (v) v.setMidi(m); else blowStart(); }, () => { if (!cont) blowStop(); }, false)));

    const DIG = [74, 76, 78, 79, 81, 83, 84, 85];
    const typing = (e) => e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
    const kd = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) blowStart(); return; }
      if (e.repeat) return;
      if (e.key === 'Shift') { hi = true; update(); return; }
      const k = KEYS.indexOf((e.code || '').replace('Key', ''));
      if (k >= 0 && e.code.startsWith('Key')) { pressed.add(k); f = f.slice(0, k) + 'x' + f.slice(k + 1); update(); return; }
      const dn = /^Digit([1-8])$/.exec(e.code || '');
      if (dn) { e.preventDefault(); let m = DIG[+dn[1] - 1]; if (e.shiftKey && F2[m + 12]) m += 12; setNote(m); pressed.add('d' + dn[1]); if (!v) blowStart(); }
    };
    const ku = (e) => {
      if (e.code === 'Space') { e.preventDefault(); if (!cont) blowStop(); return; }
      if (e.key === 'Shift') { hi = false; update(); return; }
      const k = KEYS.indexOf((e.code || '').replace('Key', ''));
      if (k >= 0 && e.code.startsWith('Key') && pressed.has(k)) { pressed.delete(k); f = f.slice(0, k) + 'o' + f.slice(k + 1); update(); return; }
      const dn = /^Digit([1-8])$/.exec(e.code || '');
      if (dn && pressed.delete('d' + dn[1]) && !cont && ![...pressed].some((x) => typeof x === 'string')) blowStop();
    };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); blowStop(); stopAll(); });

    el.append(h('div.stage',
      h('div.fluier-play', d, h('div.fluier-side',
        h('div.fluier-read', name, sub, sub2),
        h('div.row', bBlow, bCont), h('div.row', bOct,
          h('button.btn', { type: 'button', onclick: () => { f = 'xxxxxx'; update(); } }, 'Acoperă tot'),
          h('button.btn', { type: 'button', onclick: () => { f = 'oooooo'; update(); } }, 'Ridică tot')),
        h('p.muted.small', 'Atinge găurile ca să le acoperi sau să le deschizi; fluierul recunoaște digitația. Disc deschis la culoare = acoperită, gaură întunecată = deschisă.'))),
      h('span.eyebrow', 'Note gata făcute – ține apăsat'), notes,
      h('p.muted.small', { html: 'Tastatură: ții apăsat <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> (mâna stângă) și <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> (mâna dreaptă) ca să acoperi găurile, <kbd>Spațiu</kbd> = sufli, <kbd>Shift</kbd> = suflu tare. Sau direct notele: <kbd>1</kbd>–<kbd>8</kbd> = Re, Mi, Fa♯, Sol, La, Si, Do, Do♯ (cu <kbd>Shift</kbd> – octava a doua). Unele tastaturi nu simt mai mult de câteva taste apăsate deodată.' })));
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cum exersezi aici'), h('p.small', 'Pornește „Suflu continuu” și schimbă digitațiile: auzi notele legate, ca într-un singur suflu. Pentru note atacate cu limba, apasă scurt „Suflă” la fiecare notă.')),
      h('div.card', h('h3', 'Octava a doua'), h('p.small', 'Pe fluierul adevărat nu există comutator: octava de sus vine din suflul mai iute. Butonul „Suflu tare” ține locul acestui gest.')),
      h('div.card', h('h3', 'Încearcă furculița'), h('p.small', 'Deschide prima gaură și acoperă a doua și a treia: Do natural. Orice altă combinație neobișnuită e semnalată ca „nestandard”.'))));
    update();
  }

  /* ================= tab: Digitații ================= */
  function tabChart(el) {
    const beep = (m) => voice(m, { dur: 0.7 });
    const row = (label, list, hi) => {
      const tr = h('tr', h('th', label));
      OCT1.forEach((m1, i) => {
        const m = hi ? list[i] : m1;
        if (m == null) { tr.append(h('td.muted.small', hi && i >= 6 ? 'instabil' : '')); return; }
        tr.append(h('td', h('button', { type: 'button', 'aria-label': 'Ascultă ' + nm(m), onclick: () => beep(m) }, dg(fingOf(m)), h('span', nmL(m).replace(' acut', '')))));
      });
      return tr;
    };
    const table = h('table.fluier-tbl',
      h('thead', h('tr', h('th', 'Treapta'), ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII coborâtă', 'VII'].map((t) => h('th.muted', t)))),
      h('tbody', row('Octava întâi · suflu blând', OCT1, false), row('Octava a doua · suflu tare', OCT2, true)));
    el.append(h('div.card', h('h3', 'Fluier în Re – digitații pe două octave'),
      h('p.muted.small', 'Diagramele se citesc de sus (gura) în jos. Disc plin = gaură acoperită, cerc gol = gaură deschisă. Apasă pe o digitație ca s-o auzi.'),
      h('div.scroll-x', table),
      h('ul.small', { style: { margin: 0, paddingLeft: '1.2em' } },
        h('li', 'Re acut: de regulă cu prima gaură deschisă; merge și cu toate acoperite, suflând mai tare.'),
        h('li', 'Do natural (treapta a VII-a coborâtă): furculiță – prima deschisă, a 2-a și a 3-a acoperite. Pe unele fluiere sună mai curat cu altă combinație sau cu prima gaură acoperită pe jumătate.'),
        h('li', 'Do și Do♯ în octava a doua ies greu și diferă de la un instrument la altul; nu sunt folosite în acest curs.'))));

    // transpunere
    const KEYSIG = [{ n: 'Do', base: 72 }, { n: 'Re', base: 74 }, { n: 'Sol', base: 67 }, { n: 'La', base: 69 }];
    const ROF = { 10: 'Si♭' };
    const tr = h('div.scroll-x'), sel = h('div.row');
    const draw = (k) => {
      [...sel.children].forEach((b, i) => b.setAttribute('aria-pressed', KEYSIG[i] === k));
      const t = h('table.fluier-tbl', h('tbody', h('tr', h('th', 'Fluier în ' + k.n), OCT1.map((m) => {
        const tm = m - 74 + k.base, pc = ((tm % 12) + 12) % 12;
        const label = (k.n === 'Do' && ROF[pc]) || M.ro(tm);
        return h('td', h('button', { type: 'button', 'aria-label': 'Ascultă ' + label, onclick: () => voice(tm, { dur: 0.7 }) }, dg(fingOf(m)), h('span', label)));
      }))));
      tr.replaceChildren(t);
    };
    KEYSIG.forEach((k) => sel.append(h('button.btn', { type: 'button', onclick: () => draw(k) }, 'în ' + k.n)));
    el.append(h('div.card', h('h3', 'Aceleași degete, alt fluier'),
      h('p.muted.small', 'Digitațiile sunt relative: „toate acoperite” este mereu nota care dă numele fluierului, iar ridicând degetele pe rând urci gama lui majoră. Un fluier mai lung sună mai jos. Alege o tonalitate:'),
      sel, tr));
    draw(KEYSIG[1]);

    el.append(h('div.fluier-fam',
      h('div.card', h('h4', 'Game la îndemână (fluier în Re)'), h('p.small', 'Re major: Re Mi Fa♯ Sol La Si Do♯ Re.'), h('p.small', 'Sol major: Sol La Si Do Re Mi Fa♯ Sol (cu Do în furculiță).'), h('p.small', 'Pornind de pe Mi sau de pe Si cu notele gamei Re major obții moduri minore.')),
      h('div.card', h('h4', 'Ornamente pe scurt'), h('p.small', 'Apogiatură scurtă: ridici o clipă un deget de deasupra notei.'), h('p.small', 'Mordent: notă – vecină – notă. Tril: alternare rapidă cu nota de deasupra.'), h('p.small', 'Glissando: degetul alunecă de pe gaură treptat.')),
      h('div.card', h('h4', 'Familia'), h('p.small', 'Fluier cu dop · fluier fără dop · caval (5 găuri, 2 + 3) · tilincă (fără găuri, numai armonice).'))));
  }

  /* ================= tab: Antrenament ================= */
  function scoreBox(key) {
    let ok = 0, n = 0, streak = 0, best = S.store.get('fluier.best.' + key, 0);
    const el = h('div.fluier-score.small.num');
    const draw = () => el.replaceChildren(h('span', 'Scor: ', h('strong', ok + ' din ' + n)), h('span', 'Serie: ', h('strong', String(streak))), h('span.muted', 'Record serie: ' + best));
    draw();
    return { el, add(good) { n++; if (good) { ok++; streak++; if (streak > best) { best = streak; S.store.set('fluier.best.' + key, best); } } else streak = 0; draw(); } };
  }
  function tabTrain(el) {
    /* 1. Digitație → notă */
    (function () {
      const sc = scoreBox('citire'), d = dg('xxxxxx'), lab = h('div.muted.small'), opts = h('div.fluier-opts'), fb = h('p.small', { 'aria-live': 'polite' }, 'Ce notă dă această digitație?');
      let target = null, done = false;
      const next = () => {
        let m; do { m = pick(ALL); } while (m === target);
        target = m; done = false; d.setF(fingOf(m)); lab.textContent = isHi(m) ? 'Suflu tare (octava a II-a)' : 'Suflu blând (octava întâi)';
        fb.className = 'small'; fb.textContent = 'Ce notă dă această digitație?';
        const pool = shuffle(ALL.filter((x) => x !== m && isHi(x) === isHi(m))).slice(0, 3).concat(m);
        opts.replaceChildren(...shuffle(pool).map((x) => h('button.btn', { type: 'button', onclick: (e) => {
          if (done) return; done = true; const good = x === target; sc.add(good); voice(target, { dur: 0.6 });
          e.currentTarget.classList.add('on');
          fb.className = 'small ' + (good ? 'good' : 'bad'); fb.textContent = good ? 'Corect: ' + nmL(target) + '.' : 'Nu. Este ' + nmL(target) + ' – ' + describe(fingOf(target));
          nx.focus({ preventScroll: true });
        } }, nm(x))));
      };
      const nx = h('button.btn.primary', { type: 'button', onclick: next }, 'Următoarea');
      el.append(h('div.card', h('h3', '1. Citește digitația'), sc.el, h('div.fluier-quiz', d, h('div.col', { style: { flex: '1 1 220px', minWidth: 0 } }, lab, opts, fb, h('div.row', nx)))));
      next();
    })();
    /* 2. Notă → digitație */
    (function () {
      const sc = scoreBox('degete'); let f = 'oooooo', hi = false, target = null, done = false;
      const d = dg(f, { cls: '.fluier-pad', onHole: (i) => { if (done) return; f = f.slice(0, i) + (f[i] === 'x' ? 'o' : 'x') + f.slice(i + 1); d.setF(f); } });
      const q = h('div.fluier-big'), fb = h('p.small', { 'aria-live': 'polite' });
      const bHi = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (done) return; hi = !hi; bHi.setAttribute('aria-pressed', hi); } }, 'Suflu tare');
      const next = () => { let m; do { m = pick(ALL); } while (m === target); target = m; done = false; f = 'oooooo'; hi = false; d.setF(f); bHi.setAttribute('aria-pressed', 'false'); q.textContent = nmL(m); fb.className = 'small muted'; fb.textContent = 'Atinge găurile ca să le acoperi, alege suflul, apoi verifică.'; };
      const check = () => {
        if (done) return; done = true; const r = recognize(f, hi), good = !r.approx && r.m === target; sc.add(good);
        voice(r.m, { dur: 0.6, cents: r.approx ? -35 : 0 });
        fb.className = 'small ' + (good ? 'good' : 'bad');
        fb.textContent = good ? 'Corect!' : 'Nu chiar. ' + nm(target) + ': ' + describe(fingOf(target)) + (isHi(target) ? ' Cu suflu tare.' : ' Cu suflu blând.');
        if (!good) { d.setF(fingOf(target)); bHi.setAttribute('aria-pressed', isHi(target)); }
      };
      el.append(h('div.card', h('h3', '2. Pune degetele'), sc.el, h('div.fluier-quiz', h('div.stage', { style: { padding: '12px', alignItems: 'center' } }, d), h('div.col', { style: { flex: '1 1 220px', minWidth: 0 } }, h('span.muted.small', 'Arată digitația pentru:'), q, h('div.row', bHi, h('button.btn.primary', { type: 'button', onclick: check }, 'Verifică'), h('button.btn', { type: 'button', onclick: next }, 'Următoarea')), fb))));
      next();
    })();
    /* 3. Auz */
    (function () {
      const sc = scoreBox('auz');
      const LV = [{ n: 'Si – La – Sol', set: [79, 81, 83] }, { n: 'Re – La', set: [74, 76, 78, 79, 81] }, { n: 'Toată gama Re major', set: [74, 76, 78, 79, 81, 83, 85, 86] }];
      let lv = LV[0], target = null, done = true, run = null;
      const opts = h('div.fluier-opts.wide'), fb = h('p.small', { 'aria-live': 'polite' }), d = dg('oooooo'), dWrap = h('div', { style: { width: '46px', visibility: 'hidden' } }, d);
      const listen = () => { if (run) run.stop(); run = seqPlay([{ m: lv.set[0], d: 1.5 }, { m: null, d: 0.5 }, { m: target, d: 2 }], 90); };
      const next = () => {
        let m; do { m = pick(lv.set); } while (m === target && lv.set.length > 1);
        target = m; done = false; dWrap.style.visibility = 'hidden'; fb.className = 'small muted';
        fb.textContent = 'Auzi întâi nota de reper (' + nm(lv.set[0]) + '), apoi nota de ghicit.';
        opts.replaceChildren(...lv.set.map((x) => h('button.btn', { type: 'button', onclick: (e) => {
          if (done) return; done = true; const good = x === target; sc.add(good); e.currentTarget.classList.add('on');
          d.setF(fingOf(target)); dWrap.style.visibility = 'visible';
          fb.className = 'small ' + (good ? 'good' : 'bad'); fb.textContent = good ? 'Corect: ' + nmL(target) + '.' : 'Era ' + nmL(target) + '. Ascultă din nou și compară.';
        } }, nm(x))));
      };
      const lvRow = h('div.row');
      LV.forEach((L) => lvRow.append(h('button.btn', { type: 'button', 'aria-pressed': L === lv, onclick: (e) => { lv = L;[...lvRow.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget)); target = null; next(); } }, L.n)));
      el.append(h('div.card', h('h3', '3. Auz: ce notă ai auzit?'), sc.el, lvRow,
        h('div.row', h('button.btn.primary', { type: 'button', onclick: listen }, 'Ascultă'), h('button.btn', { type: 'button', onclick: () => { next(); listen(); } }, 'Următoarea')),
        h('div.fluier-quiz', dWrap, h('div.col', { style: { flex: '1 1 220px', minWidth: 0 } }, opts, fb))));
      next();
    })();
  }

  /* ================= tab: Melodii ================= */
  function tabTunes(el) {
    player(el, [T.stea, T.oda, T.frate, T.doina, T.brau]);
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cum lucrezi o melodie'), h('p.small', 'Întâi „Pas →”, notă cu notă, cu fluierul în mână. Apoi redă la tempo mic și cântă odată cu playerul. Crește tempo-ul abia când nu mai greșești.')),
      h('div.card', h('h3', 'Despre repertoriu'), h('p.small', 'Primele trei melodii sunt din domeniul public. Cele două motive „în stil de doină” și „în ritm de brâu” sunt originale, scrise pentru acest curs, și sunt etichetate ca atare.'))));
  }

  S.register({
    id: 'fluier', name: 'Fluier', family: 'Suflători',
    tagline: 'Fluierul ciobănesc cu dop, cu 6 găuri: de la primul sunet la doină și ornamente.',
    intro: 'Fluier românesc cu dop, în Re, cu șase găuri pentru degete. Înveți suflul, digitațiile pe două octave și ornamentele care îi dau glas.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'melodii', label: 'Melodii', render: tabTunes },
    ],
  });
})();
