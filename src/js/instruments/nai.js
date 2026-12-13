/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul NAI (nai românesc, diatonic, în Sol major, 20 de tuburi: Si3 … Sol6). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date muzicale ---------- */
  const TUBES = ['B3', 'C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F#6', 'G6'].map((n) => M.midi(n));
  const N = TUBES.length;
  const KEY_CODES = ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'];
  const KEY_LABELS = ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const NAMES = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];
  const pc = (m) => ((m % 12) + 12) % 12;
  const nm = (m, sp) => (sp && sp[pc(m)]) || NAMES[pc(m)];
  const intl = (m) => M.name(m).replace('#', '♯');
  const full = (m, sp) => nm(m, sp) + ' (' + intl(m) + ')';
  const fq = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // unde se cântă o notă: direct pe tub sau pe tubul de deasupra, înclinat
  function locate(m) {
    let i = TUBES.indexOf(m);
    if (i >= 0) return { i, tilt: false };
    i = TUBES.indexOf(m + 1);
    return i >= 0 ? { i, tilt: true } : null;
  }

  /* ---------- stil ---------- */
  if (!document.getElementById('nai-style')) {
    const st = document.createElement('style'); st.id = 'nai-style';
    st.textContent = `
.nai-wrap{display:flex;flex-direction:column;gap:6px;min-width:0}
.nai-scroll{overflow-x:auto;max-width:100%;scrollbar-color:#4a5d57 transparent;padding-bottom:2px}
.nai-svg{display:block;margin:0 auto;height:auto;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;transition:transform .18s;transform-origin:50% 0}
.nai-static .nai-svg{cursor:default}
.nai-tilt .nai-svg{transform:scaleY(.95)}
.nai-grip{display:none;min-height:34px;align-items:center;justify-content:center;border:1px dashed var(--stage-line);border-radius:8px;color:#9db0aa;font-size:.82rem;touch-action:pan-x;user-select:none;position:sticky;left:0}
.nai-over .nai-grip{display:flex}
.nai-body{stroke:#7a5a22;stroke-width:1}
.nai-hole{fill:#2a1c08}
.nai-svg text{pointer-events:none;text-anchor:middle;font-family:var(--font-body)}
.nai-lab{font-weight:700;font-size:11.5px;fill:#2b1d07}
.nai-lab2{font-weight:600;font-size:9.5px;fill:#5d4415}
.nai-key{font-weight:600;font-size:10px;fill:#9db0aa}
.nai-side{font-weight:600;font-size:10.5px;fill:#9db0aa}
.nai-band{fill:#6b4a1c;stroke:#3f2a0c;pointer-events:none;opacity:.93}
.nai-dim{opacity:.34}
.nai-mark .nai-body{stroke:#fff;stroke-width:2}
.nai-markt .nai-body{fill:#9fdccb;stroke:#e9fff8;stroke-width:2}
.nai-markt .nai-lab2{fill:#0d4a3b;font-weight:700}
.nai-root .nai-hole{fill:#e0a443}
.nai-tl .nai-lab{fill:#0d4a3b}
.nai-on .nai-body{fill:#fff3cf;stroke:#fff;stroke-width:2;filter:drop-shadow(0 0 7px #e0a443)}
.nai-on.nai-ont .nai-body{fill:#c4f3e5;filter:drop-shadow(0 0 7px #8fd3c2)}
.nai-good .nai-body{fill:#8fe0b0;stroke:#fff}
.nai-bad .nai-body{fill:#f0a094;stroke:#fff}
.nai-hint .nai-body{stroke:#e0a443;stroke-width:3}
.nai-big{font-family:var(--font-display);font-weight:800;font-size:clamp(1.6rem,6vw,2.4rem);line-height:1.1;min-height:1.1em}
.nai-now{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;min-height:2.7rem}
.nai-chips{display:flex;flex-wrap:wrap;gap:5px}
.nai-chip{border:1px solid var(--stage-line);border-radius:6px;padding:2px 7px;font-size:.84rem;font-weight:600;color:var(--stage-ink);min-width:30px;text-align:center}
.nai-chip.t{border-color:#8fd3c2;color:#bfeee0}
.nai-chip.long{padding-right:16px}
.nai-chip.cur{background:#e0a443;border-color:#e0a443;color:#14201e}
.nai-chip.bar{border:0;min-width:0;padding:2px 0;color:#5d716b}
.nai-legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:.84rem;color:#9db0aa}
.nai-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.nai-bar{height:10px;border-radius:5px;background:var(--stage-line);overflow:hidden}
.nai-bar>i{display:block;height:100%;width:0;background:#e0a443}
.nai-score{display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:600}
.nai-score b{font-family:var(--font-display);font-size:1.3rem}
.nai-msg{min-height:1.6em;font-weight:600}
.nai-msg.ok{color:#8fe0b0}.nai-msg.no{color:#f0a094}
.nai-tbl{border-collapse:collapse;font-size:.92rem;width:100%}
.nai-tbl th,.nai-tbl td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;vertical-align:top}
.nai-blow{min-height:64px;font-size:1.05rem;touch-action:none;user-select:none;-webkit-user-select:none}
.nai-range{flex:1 1 160px;min-width:120px;min-height:40px}
.field .nai-range{flex:0 0 auto;width:100%}
`;
    document.head.append(st);
  }

  /* ---------- sunet de nai ---------- */
  let nbuf = null;
  function noiseBuffer(c) {
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    return nbuf;
  }
  const ATT = { tu: { a: 0.022, chiff: 1 }, du: { a: 0.06, chiff: 0.4 }, hu: { a: 0.16, chiff: 0 } };
  /* blow(midi, {when, dur (null = ținut), gain, attack:'tu'|'du'|'hu', vib (cenți), vibRate, toneMix, breathMix}) */
  function blow(midi, o = {}) {
    const c = A.ctx(), f = fq(midi), t = Math.max(o.when || 0, c.currentTime);
    const at = ATT[o.attack] || ATT.tu;
    const g = (o.gain == null ? 1 : o.gain) * Math.min(1.15, Math.pow(520 / f, 0.35));
    const tm = o.toneMix == null ? 1 : o.toneMix, bm = o.breathMix == null ? 1 : o.breathMix;
    const vib = o.vib == null ? 8 : o.vib;
    // tub închis la un capăt: armonice impare slabe peste fundamentală
    const tone = A.tone(f, { partials: [1, 0.025, 0.15, 0.008, 0.05, 0, 0.018], when: t, dur: null, gain: 0.3 * g * Math.max(tm, 0.0001), attack: at.a, release: 0.13, glideFrom: at.chiff ? f * 0.982 : null, vibrato: vib ? { rate: o.vibRate || 5.2, depth: vib, delay: o.vibDelay == null ? 0.28 : o.vibDelay } : null });
    // suflul: zgomot trece-bandă centrat pe frecvența notei, ținut cât sună nota
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), air = c.createBiquadFilter(), ng = c.createGain(), ag = c.createGain();
    src.buffer = noiseBuffer(c); src.loop = true;
    bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 3;
    air.type = 'bandpass'; air.frequency.value = Math.min(9000, f * 3); air.Q.value = 0.6; ag.gain.value = 0.16;
    const lvl = 0.42 * g * bm;
    ng.gain.setValueAtTime(0, t);
    ng.gain.linearRampToValueAtTime(lvl * (1 + 1.3 * at.chiff), t + Math.max(0.012, at.a * 0.6));
    ng.gain.setTargetAtTime(lvl, t + Math.max(0.012, at.a * 0.6), 0.05);
    src.connect(bp); bp.connect(ng); src.connect(air); air.connect(ag); ag.connect(ng); ng.connect(A.out);
    src.start(t, Math.random());
    // „chiff”: pocnetul scurt de aer de la începutul notei
    if (at.chiff) A.noise({ when: t, dur: 0.06, gain: 0.2 * g * at.chiff * Math.max(bm, 0.4), filter: 'bandpass', freq: Math.min(8000, f * 2.6), q: 1.1 });
    let stopped = false;
    const v = {
      stop(when) {
        if (stopped) return; stopped = true;
        const s = Math.max(when || c.currentTime, t + 0.03);
        tone.stop(s); ng.gain.cancelScheduledValues(s); ng.gain.setTargetAtTime(0, s, 0.04); src.stop(s + 0.4);
      },
      setMix(toneMix, breathMix) { tone.setGain(0.3 * g * toneMix); ng.gain.cancelScheduledValues(c.currentTime); ng.gain.setTargetAtTime(0.42 * g * breathMix, c.currentTime, 0.04); },
    };
    if (o.dur != null) v.stop(t + o.dur);
    return v;
  }

  /* ---------- timere cu curățare la părăsirea paginii ---------- */
  const timers = new Set(), held = new Set(), pendingHides = new Set();
  function clearAll() { timers.forEach(clearTimeout); timers.clear(); held.forEach((v) => v.stop()); held.clear(); [...pendingHides].forEach((f) => f()); pendingHides.clear(); }
  function later(fn, ms) { S.onLeave(clearAll); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function hold(v) { S.onLeave(clearAll); held.add(v); return v; }
  function release(v) { if (v) { v.stop(); held.delete(v); } }

  /* ---------- naiul desenat ---------- */
  let uid = 0;
  /* opts: {from, to, keys, flip, interactive, sides, onNote(i, tilt, midi), blowOpts() } */
  function makeNai(opts = {}) {
    const from = opts.from || 0, to = opts.to == null ? N - 1 : opts.to, n = to - from + 1;
    const W = 34, PAD = 12, id = 'naiG' + ++uid;
    let flip = !!opts.flip, tiltOn = false, shift = false, marks = null, sp = null;
    const interactive = opts.interactive !== false;
    const wrap = h('div.nai-wrap' + (interactive ? '' : '.nai-static')), scroll = h('div.nai-scroll');
    const grip = h('div.nai-grip', '↔ trage de aici ca să vezi restul naiului');
    wrap.append(scroll, grip);
    const iMin = 1 / fq(TUBES[N - 1]), iMax = 1 / fq(TUBES[0]);
    const lenOf = (i) => 100 + 165 * Math.pow((1 / fq(TUBES[i]) - iMin) / (iMax - iMin), 0.8);
    let svg, groups = {};
    const sounding = new Map(); // cheie (pointer/tasta) -> {i, v}

    function build() {
      const vbW = n * W + PAD * 2, top0 = opts.keys ? 34 : 20;
      let maxB = 0, body = '', upper = [], lower = [];
      for (let p = 0; p < n; p++) {
        const i = from + p, slot = flip ? p : n - 1 - p;
        const x = PAD + slot * W + 2, mid = (n - 1) / 2 || 1, y = top0 + 9 * Math.pow((slot - (n - 1) / 2) / mid, 2), L = lenOf(i);
        maxB = Math.max(maxB, y + L);
        body += '<g class="nai-tube" data-i="' + i + '">' +
          (opts.keys ? '<text class="nai-key" x="' + (x + 15) + '" y="' + (y - 9) + '">' + KEY_LABELS[i] + '</text>' : '') +
          '<rect class="nai-body" fill="url(#' + id + ')" x="' + x + '" y="' + y + '" width="30" height="' + L.toFixed(1) + '" rx="7"/>' +
          '<rect x="' + (x - 2) + '" y="' + (y - 4) + '" width="34" height="' + (L + 8).toFixed(1) + '" fill="transparent"/>' +
          '<ellipse class="nai-hole" cx="' + (x + 15) + '" cy="' + (y + 7) + '" rx="11.5" ry="5"/>' +
          '<text class="nai-lab" x="' + (x + 15) + '" y="' + (y + 31) + '"></text>' +
          '<text class="nai-lab2" x="' + (x + 15) + '" y="' + (y + 44) + '"></text></g>';
        upper.push([x - 2, y + 54], [x + 32, y + 54]); lower.push([x - 2, y + 66], [x + 32, y + 66]);
      }
      const order = (arr) => arr.slice().sort((a, b) => a[0] - b[0]);
      const poly = order(upper).concat(order(lower).reverse()).map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
      const vbH = maxB + (opts.sides ? 26 : 8);
      const sides = opts.sides ? '<text class="nai-side" style="text-anchor:start" x="' + PAD + '" y="' + (vbH - 6) + '">' + (flip ? 'grave' : '← stânga ta: acute') + '</text><text class="nai-side" style="text-anchor:end" x="' + (vbW - PAD) + '" y="' + (vbH - 6) + '">' + (flip ? 'acute' : 'dreapta ta: grave →') + '</text>' : '';
      scroll.innerHTML = '<svg class="nai-svg" viewBox="0 0 ' + vbW + ' ' + vbH.toFixed(0) + '" role="img" aria-label="Nai cu ' + n + ' tuburi" style="width:100%;min-width:' + Math.round(vbW * 1.24) + 'px;max-width:' + Math.round(vbW * 1.5) + 'px">' +
        '<defs><linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#b98a3e"/><stop offset=".3" stop-color="#ecd08f"/><stop offset=".62" stop-color="#d9b566"/><stop offset="1" stop-color="#a87a30"/></linearGradient></defs>' +
        body + '<polygon class="nai-band" points="' + poly + '"/>' + sides + '</svg>';
      svg = scroll.firstChild; groups = {};
      svg.querySelectorAll('.nai-tube').forEach((g) => (groups[g.dataset.i] = g));
      if (interactive) attach();
      for (let i = from; i <= to; i++) refresh(i);
    }
    function refresh(i) {
      const g = groups[i]; if (!g) return;
      const tilted = tiltOn || shift, m = TUBES[i], mk = marks && marks[i];
      let lab = nm(m, sp), lab2 = String(Math.floor(m / 12) - 1);
      g.classList.remove('nai-dim', 'nai-mark', 'nai-markt', 'nai-root', 'nai-tl');
      if (marks) {
        if (!mk) g.classList.add('nai-dim');
        else {
          if (mk.direct) g.classList.add('nai-mark');
          if (mk.tilt) { g.classList.add('nai-markt'); if (mk.direct) lab2 = '↓' + nm(m - 1, sp); else { lab = nm(m - 1, sp); lab2 = '↓ încl.'; } }
          if (mk.root) g.classList.add('nai-root');
        }
      } else if (tilted) { lab = nm(m - 1); lab2 = '↓'; g.classList.add('nai-tl'); }
      g.querySelector('.nai-lab').textContent = lab; g.querySelector('.nai-lab2').textContent = lab2;
    }
    function refreshAll() { for (let i = from; i <= to; i++) refresh(i); wrap.classList.toggle('nai-tilt', tiltOn || shift); }
    function show(i, tilt) {
      const g = groups[i]; if (!g) return;
      g.classList.add('nai-on'); g.classList.toggle('nai-ont', !!tilt);
      if (tilt) { g.querySelector('.nai-lab').textContent = nm(TUBES[i] - 1, sp); g.querySelector('.nai-lab2').textContent = '↓ încl.'; }
    }
    function hide(i) {
      const g = groups[i]; if (!g) return;
      for (const s of sounding.values()) if (s.i === i) return;
      g.classList.remove('nai-on', 'nai-ont'); refresh(i);
    }
    function reveal(i) {
      const g = groups[i]; if (!g || scroll.scrollWidth <= scroll.clientWidth + 2) return;
      const r = g.getBoundingClientRect(), sr = scroll.getBoundingClientRect();
      if (r.left < sr.left + 20 || r.right > sr.right - 20) scroll.scrollLeft += r.left + r.width / 2 - (sr.left + sr.width / 2);
    }
    function start(key, i, tilt) {
      stop(key);
      const m = TUBES[i] - (tilt ? 1 : 0);
      const v = opts.mute ? null : hold(blow(m, opts.blowOpts ? opts.blowOpts() : {}));
      sounding.set(key, { i, v }); show(i, tilt);
      if (opts.onNote) opts.onNote(i, tilt, m);
    }
    function stop(key) {
      const s = sounding.get(key); if (!s) return;
      sounding.delete(key); release(s.v); hide(s.i);
    }
    function stopAll() { [...sounding.keys()].forEach(stop); }
    function attach() {
      const at = (e) => {
        const el = document.elementFromPoint(e.clientX, e.clientY), g = el && el.closest && el.closest('.nai-tube');
        const key = 'p' + e.pointerId, cur = sounding.get(key);
        if (!g || !svg.contains(g)) { stop(key); return; }
        const i = +g.dataset.i;
        if (!cur || cur.i !== i) start(key, i, tiltOn || e.shiftKey);
      };
      const down = new Set();
      svg.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (err) {} down.add(e.pointerId); at(e); });
      svg.addEventListener('pointermove', (e) => { if (down.has(e.pointerId)) at(e); });
      const up = (e) => { down.delete(e.pointerId); stop('p' + e.pointerId); };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      svg.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    // tastatură
    const onKeyDown = (e) => {
      if (e.key === 'Shift') { if (!shift) { shift = true; refreshAll(); if (opts.onTilt) opts.onTilt(tiltOn || shift); } return; }
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tg = e.target && e.target.tagName;
      if (tg === 'SELECT' || tg === 'TEXTAREA' || (tg === 'INPUT' && e.target.type !== 'range')) return;
      const i = KEY_CODES.indexOf(e.code);
      if (i < from || i > to) return;
      e.preventDefault(); start('k' + e.code, i, tiltOn || e.shiftKey); reveal(i);
    };
    const onKeyUp = (e) => {
      if (e.key === 'Shift') { shift = false; refreshAll(); if (opts.onTilt) opts.onTilt(tiltOn || shift); return; }
      stop('k' + e.code);
    };
    const onBlur = () => { shift = false; stopAll(); refreshAll(); };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => wrap.classList.toggle('nai-over', scroll.scrollWidth > scroll.clientWidth + 2)) : null;
    let dead = false;
    function destroy() {
      if (dead) return; dead = true; stopAll();
      if (opts.keys) { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', onBlur); }
      if (ro) ro.disconnect();
    }
    build();
    if (opts.keys) { window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp); window.addEventListener('blur', onBlur); }
    if (ro) ro.observe(scroll);
    S.onLeave(destroy);
    return {
      el: wrap, show, hide, reveal, destroy, stopAll,
      get tilt() { return tiltOn || shift; },
      setTilt(b) { tiltOn = !!b; refreshAll(); },
      setFlip(b) { stopAll(); flip = !!b; build(); refreshAll(); },
      setMarks(mk, spelling) { marks = mk; sp = spelling || null; refreshAll(); },
      flash(i, cls, ms) { const g = groups[i]; if (!g) return; g.classList.add(cls); later(() => g.classList.remove(cls), ms || 500); },
      // redă vizual + sonor o notă programată
      play(m, sec, o) {
        const L = locate(m); if (!L) return;
        const v = hold(blow(m, o || {})); show(L.i, L.tilt); reveal(L.i);
        const off = () => { pendingHides.delete(off); release(v); hide(L.i); };
        pendingHides.add(off); later(off, sec * 1000);
      },
    };
  }

  /* redă o listă [[midi|null, secunde], …] pe un nai; întoarce durata totală */
  function runSeq(nai, seq, o) {
    let t = 0;
    seq.forEach(([m, sec]) => { if (m != null) { if (t === 0) nai.play(m, sec * 0.95, o); else later(() => nai.play(m, sec * 0.95, o), t * 1000); } t += sec; });
    return t;
  }

  /* ---------- player de melodii / game ---------- */
  /* notes: [[midi|null|'|', bătăi], …]  ('|' = bară de măsură, doar vizual) */
  function makePlayer(nai, notes, o = {}) {
    let bpm = o.bpm || 80, idx = 0, playing = false, timer = null, offTimer = null, voice = null, lastI = -1;
    const real = notes.filter((x) => x[0] !== '|');
    const chips = h('div.nai-chips');
    const chipEls = [];
    notes.forEach((x) => {
      if (x[0] === '|') { chips.append(h('span.nai-chip.bar', '|')); return; }
      const L = x[0] == null ? null : locate(x[0]);
      const c = h('span.nai-chip' + (L && L.tilt ? '.t' : '') + (x[1] >= 2 ? '.long' : ''), x[0] == null ? '–' : nm(x[0], o.spelling) + (L && L.tilt ? '↓' : ''));
      chipEls.push(c); chips.append(c);
    });
    const mark = (k) => chipEls.forEach((c, j) => c.classList.toggle('cur', j === k));
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, '▶ Redă');
    const stepBtn = h('button.btn', { type: 'button', onclick: step }, 'Pas cu pas ›');
    const resetBtn = h('button.btn', { type: 'button', onclick: () => { stop(); idx = 0; mark(-1); } }, '⏮ De la început');
    const lbl = h('span.num.small', bpm + ' BPM');
    const range = h('input.nai-range', { type: 'range', min: 40, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; lbl.textContent = bpm + ' BPM'; } });
    function silence() { clearTimeout(timer); clearTimeout(offTimer); timer = null; if (voice) { voice.stop(); voice = null; } if (lastI >= 0) { nai.hide(lastI); lastI = -1; } }
    function sound(k, sec) {
      silence();
      const m = real[k][0]; mark(k);
      if (m == null) return;
      const L = locate(m); if (!L) return;
      const v = (voice = blow(m)); nai.show(L.i, L.tilt); nai.reveal(L.i); lastI = L.i;
      offTimer = setTimeout(() => { v.stop(); if (voice === v) voice = null; }, sec * 1000);
    }
    function tick() {
      if (!playing) return;
      if (idx >= real.length) { stop(); idx = 0; return; }
      const sec = (real[idx][1] * 60) / bpm;
      sound(idx, sec * 0.93); idx++;
      timer = setTimeout(tick, sec * 1000);
    }
    function play() { S.onLeave(stop); if (idx >= real.length) idx = 0; playing = true; btn.textContent = '■ Oprește'; tick(); }
    function stop() { playing = false; btn.textContent = '▶ Redă'; silence(); }
    function step() {
      if (playing) stop();
      S.onLeave(stop);
      if (idx >= real.length) idx = 0;
      const k = idx; sound(k, Math.max(0.7, (real[k][1] * 60) / bpm)); idx++;
      timer = setTimeout(() => { if (lastI >= 0) { nai.hide(lastI); lastI = -1; } }, 1100);
    }
    const controls = h('div.row', btn, o.noStep ? null : stepBtn, o.noStep ? null : resetBtn, range, lbl);
    return { controls, chips, stop, el: h('div.col', controls, chips) };
  }

  /* ---------- game, arpegii, melodii ---------- */
  const SHARPSP = { 1: 'Do♯', 3: 'Re♯', 8: 'Sol♯', 10: 'La♯' };
  const SCALES = [
    { id: 'sol', kind: 'Gamă', name: 'Sol major', root: 'G4', steps: [0, 2, 4, 5, 7, 9, 11, 12], text: 'Gama naturală a naiului: fiecare treaptă este un tub, fără nicio înclinare. Fa♯ este deja „în instrument”.' },
    { id: 'mim', kind: 'Gamă', name: 'Mi minor natural', root: 'E4', steps: [0, 2, 3, 5, 7, 8, 10, 12], text: 'Relativa minoră a lui Sol major: exact aceleași tuburi, dar pornești și te oprești pe Mi. Nicio înclinare.' },
    { id: 'mia', kind: 'Gamă', name: 'Mi minor armonic', root: 'E4', steps: [0, 2, 3, 5, 7, 8, 11, 12], sp: SHARPSP, text: 'Treapta a șaptea urcată, Re♯, nu există ca tub. Înclinarea doar coboară, deci nu o poți lua din Re: o iei din tubul de deasupra, Mi, coborât cu un semiton.' },
    { id: 're', kind: 'Gamă', name: 'Re major', root: 'D4', steps: [0, 2, 4, 5, 7, 9, 11, 12], sp: SHARPSP, text: 'Re major are Fa♯ și Do♯. Fa♯ este tub. Do♯ NU se poate obține din tubul Do, fiindcă înclinarea doar coboară nota (din Do ai obține Si). Do♯ se cântă pe tubul Re, înclinat: Re coborât cu un semiton. De aceea tubul Re servește aici și pentru Do♯, și pentru Re – îndrepți naiul între ele.' },
    { id: 'do', kind: 'Gamă', name: 'Do major', root: 'C4', steps: [0, 2, 4, 5, 7, 9, 11, 12], text: 'Do major are Fa natural în loc de Fa♯. Fa se cântă pe tubul Fa♯, înclinat.' },
    { id: 'lam', kind: 'Gamă', name: 'La minor natural', root: 'A4', steps: [0, 2, 3, 5, 7, 8, 10, 12], text: 'Aceleași sunete ca Do major, pornind de pe La. Fa natural = tubul Fa♯ înclinat.' },
    { id: 'asol', kind: 'Arpegiu', name: 'Sol major (Sol–Si–Re)', root: 'G4', steps: [0, 4, 7, 12, 16, 19, 24], text: 'Sari câte un tub: Sol, Si, Re. Pe nai, o terță înseamnă mereu „un tub peste unul”.' },
    { id: 'amim', kind: 'Arpegiu', name: 'Mi minor (Mi–Sol–Si)', root: 'E4', steps: [0, 3, 7, 12, 15, 19, 24], text: 'Același desen de mișcare ca la Sol major, pornit de pe Mi: Mi, Sol, Si, din doi în doi.' },
    { id: 'are', kind: 'Arpegiu', name: 'Re major (Re–Fa♯–La)', root: 'D4', steps: [0, 4, 7, 12, 16, 19, 24], text: 'Acordul dominantei în Sol major. Toate cele trei sunete sunt tuburi.' },
    { id: 'ado', kind: 'Arpegiu', name: 'Do major (Do–Mi–Sol)', root: 'C4', steps: [0, 4, 7, 12, 16, 19, 24], text: 'Acordul subdominantei în Sol major. Fără înclinare.' },
    { id: 'alam', kind: 'Arpegiu', name: 'La minor (La–Do–Mi)', root: 'A4', steps: [0, 3, 7, 12, 15, 19], text: 'Fără înclinare: La, Do, Mi sunt tuburi.' },
    { id: 're7', kind: 'Arpegiu', name: 'Re7 (Re–Fa♯–La–Do)', root: 'D4', steps: [0, 4, 7, 10, 12, 16, 19, 22], text: 'Septima de dominantă a lui Sol major: Re, Fa♯, La, Do – patru tuburi din doi în doi. Se rezolvă pe Sol.' },
  ];
  function scaleMarks(sc) {
    const root = M.midi(sc.root), pcs = new Set(sc.steps.map((s) => pc(root + s))), marks = {};
    for (let i = 0; i < N; i++) {
      const d = pcs.has(pc(TUBES[i])), t = pcs.has(pc(TUBES[i] - 1)) && TUBES.indexOf(TUBES[i] - 1) < 0;
      if (d || t) marks[i] = { direct: d, tilt: t, root: pc(TUBES[i]) === pc(root) };
    }
    return marks;
  }
  const upDown = (sc, beats) => { const r = M.midi(sc.root), up = sc.steps.map((s) => [r + s, beats || 1]); return up.concat(up.slice(0, -1).reverse()); };

  const n_ = (s) => s.trim().split(/\s+/).map((tok) => { if (tok === '|') return ['|', 0]; const [a, b] = tok.split(':'); return [a === '-' ? null : M.midi(a), b ? +b : 1]; });
  const SONGS = [
    {
      id: 'oda', title: '„Odă bucuriei”', by: 'L. van Beethoven, tema din Simfonia a IX-a (domeniu public), în Sol major', bpm: 96,
      tip: 'Merge numai treaptă cu treaptă, pe tuburi vecine, între Sol și Re (cu un singur salt, spre Re grav). Fără înclinare. Atacă fiecare notă cu „tu”.',
      notes: n_('B4 B4 C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | B4:1.5 A4:.5 A4:2 | B4 B4 C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | A4:1.5 G4:.5 G4:2 | A4 A4 B4 G4 | A4 B4:.5 C5:.5 B4 G4 | A4 B4:.5 C5:.5 B4 A4 | G4 A4 D4:2 | B4 B4 C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | A4:1.5 G4:.5 G4:2'),
    },
    {
      id: 'frere', title: '„Frère Jacques”', by: 'cântec tradițional francez (domeniu public), în Sol major', bpm: 108,
      tip: 'Primul salt adevărat: la final, Sol – Re grav – Sol. Mută naiul spre stânga ta ca să ajungi la tubul Re din dreapta, capul rămâne pe loc.',
      notes: n_('G4 A4 B4 G4 | G4 A4 B4 G4 | B4 C5 D5:2 | B4 C5 D5:2 | D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 | D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 | G4 D4 G4:2 | G4 D4 G4:2'),
    },
    {
      id: 'hora', title: 'Horă mică în Mi minor', by: 'motiv original, compus pentru acest curs în stil de horă – nu este o melodie din folclor', bpm: 92, spelling: SHARPSP,
      tip: 'Exersezi înclinarea: Re♯ se cântă pe tubul Mi, înclinat (marcat ↓). Înclină scurt, apoi îndreaptă naiul la loc pentru Mi.',
      notes: n_('E5:.5 G5:.5 F#5:.5 E5:.5 | D#5:.5 E5:.5 B4 | C5:.5 E5:.5 D5:.5 C5:.5 | B4:2 | E5:.5 G5:.5 B5:.5 A5:.5 | G5:.5 F#5:.5 E5 | F#5:.5 E5:.5 D#5:.5 F#5:.5 | E5:2'),
    },
  ];

  /* ---------- piese de interfață ---------- */
  function tiltButton(nai, onChange) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); nai.setTilt(on); if (onChange) onChange(on); } }, 'Înclinat (−1 semiton)');
    return b;
  }
  const legend = () => h('div.nai-legend',
    h('span', h('i', { style: { background: '#ecd08f', outline: '2px solid #fff' } }), 'tub cântat normal'),
    h('span', h('i', { style: { background: '#9fdccb' } }), 'tub înclinat (notă cu ↓)'),
    h('span', h('i', { style: { background: '#e0a443', borderRadius: '50%' } }), 'tonica'));

  /* ====================== LECȚII ====================== */
  const lessons = [
    {
      id: 'istorie', title: 'Naiul: de unde vine și cine l-a făcut cunoscut', level: 1, minutes: 5,
      html: `<p>Naiul este un <strong>flaut multiplu</strong> (un „flaut al lui Pan”): un șir de tuburi închise la capătul de jos, în care sufli pe rând, câte un tub pentru fiecare notă. Instrumente de acest fel există din Antichitate în multe părți ale lumii; forma românească se recunoaște după tuburile așezate pe <strong>un singur rând, ușor curbat</strong>, și după acordajul diatonic.</p>
<p>La noi, naiul a fost multă vreme un instrument al <strong>lăutarilor</strong>: în tarafurile vechi cânta alături de vioară și cobză. La începutul secolului XX mai era cântat de puțini muzicanți.</p>
<ul><li><strong>Fănică Luca</strong> (1894–1968), lăutar și naist, a readus naiul pe scenă și a fost profesorul unei întregi generații de naiști, la București.</li>
<li><strong>Gheorghe Zamfir</strong> (n. 1941), elev al lui Fănică Luca, a dus naiul românesc în sălile de concert și în muzica de film din toată lumea.</li></ul>
<p>Repertoriul tradițional merge de la doine lente, cântate liber, până la hore și sârbe iuți. Piesa de virtuozitate „Ciocârlia”, în care instrumentul imită cântecul păsării, este strâns legată de nai.</p>
<p class="note">În acest curs folosim un nai de <strong>20 de tuburi, acordat în Sol major</strong>, de la Si la Sol, pe aproape trei octave. Naiul din pagină sună de la Si3 la Sol6 – un registru odihnitor pentru difuzoare; multe naiuri de concert sună mai sus.</p>`,
      demo(el) {
        const nai = makeNai({ interactive: false });
        const b = h('button.btn.primary', { type: 'button', onclick: () => { clearAll(); nai.stopAll(); const q = 0.42, G = (x) => M.midi(x); runSeq(nai, [[G('E5'), q * 3], [G('G5'), q], [G('F#5'), q], [G('E5'), q], [G('D5'), q], [G('E5'), q * 2], [G('B4'), q * 4]], { vib: 14 }); } }, '▶ Ascultă cum sună naiul');
        el.append(h('div.stage', h('div.row', b), nai.el, h('p.muted.small', 'Un sunet rotund, cu mult „aer” în el – suflul face parte din timbru.')));
      },
    },
    {
      id: 'constructie', title: 'Cum e construit: tuburi, ceară și curbură', level: 1, minutes: 5,
      html: `<p>Tuburile se fac din <strong>bambus</strong> sau din <strong>lemn</strong> strunjit (soc, paltin, cireș și altele) și sunt lipite unul de altul pe un suport curbat, numit adesea <em>brâu</em>. Capătul de sus e deschis și ușor teșit, ca buza să stea comod; capătul de jos e <strong>astupat</strong>.</p>
<ul><li><strong>Tub lung = sunet grav, tub scurt = sunet acut.</strong> Înălțimea notei depinde de lungimea coloanei de aer din tub.</li>
<li><strong>Acordajul se face cu ceară de albine.</strong> În fundul fiecărui tub se pune puțină ceară: mai multă ceară scurtează coloana de aer și <em>urcă</em> nota; dacă scoți din ceară, nota <em>coboară</em>. Așa se acordează fin fiecare tub.</li>
<li><strong>Curbura</strong> urmează mișcarea naturală a brațelor: fiecare tub ajunge în fața buzelor când rotești ușor instrumentul.</li></ul>
<p>Pentru că tubul e închis jos, sună cu o octavă mai jos decât un tub deschis de aceeași lungime și are un timbru moale, cu puține armonice. Ca ordin de mărime, coloana de aer are cam un sfert din lungimea de undă a notei.</p>`,
      demo(el) {
        const out = h('div.nai-now', h('span.nai-big', 'Atinge un tub'), h('span.muted', 'și compară lungimile'));
        const nai = makeNai({ sides: true, onNote(i, t, m) { const cm = (34300 / (4 * fq(TUBES[i]))).toFixed(1).replace('.', ','); out.replaceChildren(h('span.nai-big', full(m)), h('span.muted', 'coloană de aer de aproximativ ' + cm + ' cm · ' + Math.round(fq(m)) + ' Hz')); } });
        el.append(h('div.stage', out, nai.el, h('p.muted.small', 'Lungimile sunt orientative (un sfert de lungime de undă). Ține apăsat și trage peste tuburi ca să auzi cum urcă sunetul pe măsură ce tuburile se scurtează.')));
      },
    },
    {
      id: 'tinuta', title: 'Cum ții naiul', level: 1, minutes: 5,
      html: `<p>Regula de bază a naiului românesc: <strong>tuburile lungi (grave) stau în dreapta ta, cele scurte (acute) în stânga</strong>. Partea concavă a curburii e spre tine.</p>
<ol><li><strong>Mâna dreaptă</strong> ține capătul cu tuburile lungi, de jos: degetul mare în spate (spre tine), celelalte degete în față. Ea poartă cea mai mare parte din greutate.</li>
<li><strong>Mâna stângă</strong> sprijină ușor capătul cu tuburile scurte și conduce mișcarea fină.</li>
<li>Tuburile stau <strong>aproape vertical</strong>, cu marginea de sus la nivelul buzei de jos. Nu strânge: naiul trebuie să poată aluneca stânga–dreapta prin fața gurii.</li>
<li>Stai drept, cu umerii lăsați și coatele depărtate puțin de corp, ca să poți respira adânc.</li></ol>
<p class="note">În desenul de mai jos vezi naiul <strong>așa cum îl vede cântărețul</strong>: gravele în dreapta. Dacă te uiți la un naist din față, imaginea e în oglindă.</p>`,
      demo(el) {
        let flip = false;
        const nai = makeNai({ sides: true });
        const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { flip = !flip; nai.setFlip(flip); b.setAttribute('aria-pressed', String(flip)); cap.textContent = flip ? 'Vedere din față (în oglindă): așa îl vede publicul.' : 'Vederea cântărețului: tuburile lungi în dreapta ta.'; } }, 'Arată cum se vede din față');
        const cap = h('p.muted.small', 'Vederea cântărețului: tuburile lungi în dreapta ta.');
        el.append(h('div.stage', h('div.row', b), nai.el, cap));
      },
    },
    {
      id: 'ambusura', title: 'Ambușura și primul sunet', level: 1, minutes: 8,
      html: `<p>Sunetul se naște când un jet subțire de aer lovește <strong>muchia opusă</strong> a tubului – ca atunci când sufli peste gura unei sticle.</p>
<ol><li>Sprijină marginea tubului de <strong>buza de jos</strong>, imediat sub partea ei roșie. Buza acoperă cam un sfert din deschidere.</li>
<li>Întinde ușor buzele, ca într-un zâmbet mic, și lasă între ele o deschidere îngustă.</li>
<li>Suflă un fir de aer <strong>peste</strong> tub, spre muchia din față, nu în jos, în tub.</li>
<li>Caută unghiul: mișcă foarte puțin maxilarul sau naiul până când „fâșâitul” se transformă în sunet plin.</li></ol>
<p>Începe pe un tub din mijloc (de exemplu <strong>Re</strong>): tuburile foarte lungi cer mai mult aer, cele foarte scurte un jet mai fin și mai rapid. Respiră adânc, din abdomen, și suflă liniștit – un sunet frumos nu are nevoie de forță.</p>`,
      demo(el) {
        let v = null;
        const mix = () => { const x = +range.value, d = Math.abs(x - 50); const tone = Math.max(0, 1 - d / 30); return { tone: tone * tone, breath: 0.7 + (1 - tone) * 1.6, d }; };
        const say = () => { const m = mix(); msg.textContent = m.d < 9 ? 'Sunet plin: jetul lovește muchia exact cum trebuie.' : m.d < 28 ? 'Se aude nota, dar cu mult suflu. Mai caută puțin unghiul.' : 'Doar aer: jetul trece pe lângă muchie.'; msg.className = 'nai-msg ' + (m.d < 9 ? 'ok' : m.d < 28 ? '' : 'no'); };
        const range = h('input.nai-range', { type: 'range', min: 0, max: 100, value: 12, 'aria-label': 'Unghiul jetului de aer', oninput: () => { say(); if (v) { const m = mix(); v.setMix(m.tone, m.breath); } } });
        const msg = h('p.nai-msg', '');
        const on = (e) => { e.preventDefault(); if (v) return; const m = mix(); v = hold(blow(M.midi('D5'), { toneMix: m.tone, breathMix: m.breath, vib: 5 })); btn.classList.add('on'); };
        const off = () => { release(v); v = null; btn.classList.remove('on'); };
        const btn = h('button.btn.primary.nai-blow', { type: 'button', onpointerdown: on, onpointerup: off, onpointerleave: off, onpointercancel: off, onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) on(e); }, onkeyup: off, onblur: off }, 'Ține apăsat ca să sufli în tubul Re');
        el.append(h('div.stage', h('h3', 'Caută unghiul'), h('p.muted.small', 'Ține apăsat butonul și mută cursorul până când suflul devine notă. Pe naiul adevărat, „cursorul” este poziția buzei și a maxilarului.'),
          btn, h('label.field', 'Unghiul jetului de aer (prea în tub ← → prea pe deasupra)', range), msg));
        say();
      },
    },
    {
      id: 'atac', title: 'Atacul: „tu” și „du”', level: 1, minutes: 6,
      html: `<p>Fiecare notă începe cu limba, nu cu un „puf” de aer din piept. Vârful limbii atinge scurt cerul gurii, în spatele dinților de sus, și eliberează aerul ca la rostirea unei silabe:</p>
<ul><li><strong>„tu”</strong> – atac clar, precis. Este atacul de bază, bun pentru melodii ritmate.</li>
<li><strong>„du”</strong> – atac moale, pentru linii cântate, doine, legături între note.</li>
<li><strong>fără limbă („hu”)</strong> – nota crește încet din suflu. Folosit rar, ca efect.</li></ul>
<p>La pasaje repezi, naiștii alternează două silabe, <strong>„tu-cu”</strong> (dublu staccato). Deocamdată exersează „tu” egal, pe un singur tub, cu metronomul: patru note pe o respirație, apoi opt.</p>`,
      demo(el) {
        const nai = makeNai({ from: 5, to: 12, interactive: false });
        const m = M.midi('D5');
        const one = (a, lab) => h('button.btn', { type: 'button', onclick: () => { clearAll(); nai.play(m, 0.9, { attack: a, vib: 0 }); } }, lab);
        const ex = h('button.btn.primary', { type: 'button', onclick: () => { clearAll(); runSeq(nai, [[m, 0.5], [m, 0.5], [m, 0.5], [m, 0.5], [m, 0.25], [m, 0.25], [m, 0.25], [m, 0.25], [m, 1]], { attack: 'tu', vib: 0 }); } }, '▶ Exercițiu: tu tu tu tu · tu-tu-tu-tu tuu');
        el.append(h('div.stage', h('div.row', one('tu', '„tu” – clar'), one('du', '„du” – moale'), one('hu', 'fără limbă')), h('div.row', ex), nai.el,
          h('p.muted.small', 'Ascultă începutul fiecărei note: la „tu” se aude un mic pocnet de aer, la „du” aproape deloc.')), S.ui.metronome({ bpm: 72, beats: 4 }));
      },
    },
    {
      id: 'trecere', title: 'De la un tub la altul: se mișcă naiul, nu capul', level: 1, minutes: 7,
      html: `<p>Ambușura pe care ai găsit-o trebuie să rămână <strong>neschimbată</strong>. Ca să schimbi nota, <strong>mâinile deplasează naiul</strong> prin fața buzelor; capul și buzele stau pe loc. Curbura instrumentului face ca fiecare tub să ajungă în aceeași poziție față de gură.</p>
<ul><li>Pentru o notă <strong>mai înaltă</strong>, naiul alunecă spre <strong>dreapta ta</strong> (ca tuburile scurte, din stânga, să ajungă la gură).</li>
<li>Pentru o notă <strong>mai joasă</strong>, naiul alunecă spre <strong>stânga ta</strong>.</li>
<li>Mișcarea e mică și vine din antebrațe, cu o ușoară rotire – nu ridica umerii.</li>
<li>La început, oprește aerul o clipă între tuburi („tu – tu”), ca să nu se audă tuburile peste care treci. Mai târziu vei lega notele.</li></ul>
<p class="note">Exersează în oglindă: dacă îți vezi capul întorcându-se după tub, oprește-te și reia mai rar.</p>`,
      demo(el) {
        const nai = makeNai({ from: 5, to: 12, sides: true });
        const G = (x) => M.midi(x);
        const ex = (lab, seq) => h('button.btn', { type: 'button', onclick: () => { clearAll(); nai.stopAll(); runSeq(nai, seq.map((x) => [G(x), 0.5])); } }, lab);
        el.append(h('div.stage', h('p.muted.small', 'Ține apăsat și trage degetul (sau mouse-ul) peste tuburi: în pagină se mișcă degetul, la instrument se mișcă naiul.'), nai.el,
          h('div.row', ex('▶ Vecini: Sol–La–Sol–La', ['G4', 'A4', 'G4', 'A4', 'G4']), ex('▶ Trei tuburi: Sol–La–Si–La–Sol', ['G4', 'A4', 'B4', 'A4', 'G4']), ex('▶ Cinci tuburi sus-jos', ['G4', 'A4', 'B4', 'C5', 'D5', 'C5', 'B4', 'A4', 'G4']))));
      },
    },
    {
      id: 'gama-sol', title: 'Gama Sol major', level: 1, minutes: 8,
      html: `<p>Naiul nostru este acordat în <strong>Sol major</strong>: Sol – La – Si – Do – Re – Mi – Fa♯ – Sol. Tuburile vecine sunt la distanță de un ton sau de un semiton, exact ca treptele gamei, așa că gama se cântă mergând <strong>din tub în tub</strong>, fără să sari și fără să înclini nimic.</p>
<p>Semitonurile gamei sunt între <strong>Si–Do</strong> și <strong>Fa♯–Sol</strong>. Între celelalte tuburi vecine e câte un ton: acolo „lipsesc” notele pe care le vei obține mai târziu prin înclinare.</p>
<ul><li>Cântă rar, o notă pe bătaie, urcând și coborând.</li>
<li>Respiră după patru note la început; apoi încearcă toată octava pe o singură respirație.</li>
<li>Ascultă ca fiecare notă să fie la fel de plină: tuburile acute cer un jet mai subțire și mai iute.</li></ul>`,
      demo(el) {
        const sc = SCALES[0], nai = makeNai({ sides: true });
        nai.setMarks(scaleMarks(sc));
        const r = M.midi('G4'), two = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24].map((s) => [r + s, 1]);
        const p1 = makePlayer(nai, upDown(sc), { bpm: 84 });
        const b2 = h('button.btn', { type: 'button', onclick: () => { p1.stop(); clearAll(); runSeq(nai, two.concat(two.slice(0, -1).reverse()).map((x) => [x[0], 0.32])); } }, '▶ Două octave');
        el.append(h('div.stage', h('h3', 'Sol major, o octavă'), p1.el, nai.el, h('div.row', b2), legend()));
      },
    },
    {
      id: 'inclinare', title: 'Înclinarea: semitonurile care lipsesc', level: 2, minutes: 10,
      html: `<p>Naiul e diatonic: nu are tuburi pentru Fa natural, Si♭, Do♯, Mi♭ sau Sol♯. Aceste note se obțin prin <strong>înclinare</strong>: înclini puțin naiul și aduci maxilarul astfel încât <strong>buza de jos să acopere mai mult din gura tubului</strong>. Jetul de aer lovește muchia sub alt unghi, iar nota <strong>coboară</strong>. Cu puțin exercițiu, coborârea este exact de un semiton.</p>
<p><strong>Regula de aur: înclinarea doar coboară.</strong> Pentru o notă care lipsește, te duci la <strong>tubul de deasupra ei</strong> și îl cobori:</p>
<table><thead><tr><th>Vrei nota</th><th>Cânți pe tubul</th></tr></thead><tbody>
<tr><td>Fa (natural)</td><td>Fa♯, înclinat</td></tr>
<tr><td>Si♭ (La♯)</td><td>Si, înclinat</td></tr>
<tr><td>Do♯ (Re♭)</td><td>Re, înclinat</td></tr>
<tr><td>Mi♭ (Re♯)</td><td>Mi, înclinat</td></tr>
<tr><td>Sol♯ (La♭)</td><td>La, înclinat</td></tr></tbody></table>
<p class="note"><strong>Capcana cu Do♯:</strong> nu îl poți lua din tubul Do, fiindcă Do înclinat dă Si, nu Do♯. Do♯ este Re coborât cu un semiton.</p>
<p>Exercițiu: ține un sunet lung pe Fa♯, înclină încet până auzi Fa, revino. Verifică intonația cu un acordor sau cu naiul din pagină. Direcția și măsura exactă a mișcării se învață cel mai bine cu oglinda și, ideal, cu un profesor.</p>`,
      demo(el) {
        const out = h('div.nai-now', h('span.nai-big', 'Naiul e drept'), h('span.muted', 'apasă „Înclinat” și vezi cum se schimbă numele notelor'));
        const nai = makeNai({ sides: true, keys: true, onNote(i, t, m) { out.replaceChildren(h('span.nai-big', full(m)), h('span.muted', t ? 'tubul ' + nm(TUBES[i]) + ', înclinat: cu un semiton mai jos' : 'tubul ' + nm(TUBES[i]) + ', ținut drept')); } });
        const tb = tiltButton(nai);
        const G = (x) => M.midi(x);
        const ex = h('button.btn', { type: 'button', onclick: () => { clearAll(); nai.stopAll(); runSeq(nai, [[G('F#5'), 0.9], [G('F5'), 0.9], [G('F#5'), 0.9], [null, 0.3], [G('D5'), 0.9], [G('C#5'), 0.9], [G('D5'), 0.9]], { vib: 4 }); } }, '▶ Fa♯ → Fa → Fa♯, apoi Re → Do♯ → Re');
        el.append(h('div.stage', h('div.row', tb, ex), out, nai.el, h('p.muted.small', { html: 'Pe calculator poți ține apăsat <kbd>Shift</kbd> în loc de buton. Tuburile au pe ele tastele corespunzătoare.' })));
      },
    },
    {
      id: 'salturi', title: 'Salturi și arpegii', level: 2, minutes: 8,
      html: `<p>Melodiile nu merg numai din tub în tub. Un <strong>salt</strong> înseamnă să treci peste unul sau mai multe tuburi fără să le faci să sune.</p>
<ul><li><strong>Terța</strong> = sari un tub (Sol → Si). <strong>Cvinta</strong> = sari trei tuburi (Sol → Re). <strong>Octava</strong> = al optulea tub (Sol → Sol), adică sari șase.</li>
<li>Oprește aerul cu limba chiar înainte de mișcare, mută naiul hotărât și atacă din nou cu „tu” când tubul e în dreptul buzelor.</li>
<li>Învață distanțele „din mână”: nu te uita la tuburi, ascultă dacă ai nimerit.</li>
<li>Pentru notele acute strânge puțin deschiderea buzelor și grăbește aerul; pentru cele grave relaxează și dă mai mult aer, mai lent.</li></ul>
<p>Un <strong>arpegiu</strong> este un acord cântat notă cu notă. Pe nai, arpegiile acordurilor din Sol major se cântă sărind din doi în doi: Sol–Si–Re, Do–Mi–Sol, Re–Fa♯–La.</p>`,
      demo(el) {
        const nai = makeNai({ sides: true });
        const G = (x) => M.midi(x);
        const ex = (lab, s, d) => h('button.btn', { type: 'button', onclick: () => { clearAll(); nai.stopAll(); runSeq(nai, s.split(' ').map((x) => [G(x), d || 0.45])); } }, lab);
        el.append(h('div.stage', h('div.row',
          ex('▶ Terțe: Sol–Si, La–Do, Si–Re…', 'G4 B4 A4 C5 B4 D5 C5 E5 D5 F#5 E5 G5 F#5 A5 G5', 0.38),
          ex('▶ Arpegiu Sol major', 'G4 B4 D5 G5 D5 B4 G4'),
          ex('▶ Arpegiu Do major', 'C5 E5 G5 C6 G5 E5 C5'),
          ex('▶ Arpegiu Re major', 'D5 F#5 A5 D6 A5 F#5 D5'),
          ex('▶ Octave: Sol–Sol', 'G4 G5 G4 G5 A4 A5 A4', 0.55)), nai.el, h('p.muted.small', 'Urmărește cum sare lumina peste tuburi, apoi cântă tu același desen atingând tuburile.')));
      },
    },
    {
      id: 'vibrato', title: 'Vibrato și ornamente simple', level: 2, minutes: 8,
      html: `<p><strong>Vibrato</strong> este o ondulare ușoară a sunetului, care îl face să „cânte”. La nai se obține în două feluri, adesea combinate:</p>
<ul><li><strong>din suflu</strong> – pulsezi aerul din diafragmă, ca un „ha-ha-ha” foarte legat;</li>
<li><strong>din mână</strong> – mâna care ține naiul îl leagănă foarte puțin, schimbând ritmic unghiul față de buză.</li></ul>
<p>Începe cu note lungi: patru pulsații egale pe o bătaie rară, apoi tot mai repede, până devine o undă continuă. În doine, vibrato-ul apare de obicei spre finalul notei lungi, nu de la început.</p>
<p><strong>Ornamentele</strong> dau culoarea populară:</p>
<ul><li><strong>apogiatura</strong> – o notă foarte scurtă de pe tubul vecin, „agățată” înaintea notei principale;</li>
<li><strong>mordentul</strong> – nota, vecina de sus și iar nota, cât ai clipi;</li>
<li><strong>trilul</strong> – alternare rapidă între două tuburi vecine, făcută din mișcarea scurtă a mâinii.</li></ul>`,
      demo(el) {
        const nai = makeNai({ from: 5, to: 13, interactive: false });
        const D = M.midi('D5'), E = M.midi('E5');
        const vb = (lab, o) => h('button.btn', { type: 'button', onclick: () => { clearAll(); nai.play(D, 2.4, o); } }, lab);
        const sq = (lab, seq) => h('button.btn', { type: 'button', onclick: () => { clearAll(); runSeq(nai, seq, { vib: 6, attack: 'du' }); } }, lab);
        const tr = []; for (let k = 0; k < 10; k++) tr.push([k % 2 ? E : D, 0.085]); tr.push([D, 0.9]);
        el.append(h('div.stage', h('h3', 'Vibrato pe Re'), h('div.row', vb('Fără vibrato', { vib: 0 }), vb('Vibrato ușor', { vib: 14, vibRate: 5, vibDelay: 0.5 }), vb('Vibrato amplu, de doină', { vib: 34, vibRate: 5.8, vibDelay: 0.7 })),
          h('h3', 'Ornamente'), h('div.row', sq('Notă simplă', [[D, 1.1]]), sq('Apogiatură', [[E, 0.09], [D, 1.1]]), sq('Mordent', [[D, 0.1], [E, 0.1], [D, 1]]), sq('Tril Re–Mi', tr)), nai.el));
      },
    },
    {
      id: 'melodie', title: 'Prima melodie: „Odă bucuriei”', level: 2, minutes: 12,
      html: `<p>Tema „Odei bucuriei” a lui Beethoven se potrivește perfect ca primă melodie: în Sol major merge aproape numai <strong>din tub în tub</strong>, între Sol și Re, cu un singur salt mai mare, spre Re grav.</p>
<ol><li>Ascult-o o dată cu ochii pe nai și fredoneaz-o.</li>
<li>Folosește <strong>„Pas cu pas”</strong> și cântă fiecare notă pe instrument (sau pe naiul din tabul „Cântă”).</li>
<li>Respiră la sfârșitul fiecărui rând de patru măsuri – acolo unde e nota lungă.</li>
<li>Când merge fără opriri, urcă tempoul treptat. Apoi încearcă celelalte melodii din tabul „Melodii”.</li></ol>
<p class="note">Notele care se repetă (Si Si, Sol Sol, La La) se despart numai cu limba: „tu-tu”, fără să miști naiul.</p>`,
      demo(el) {
        const s = SONGS[0], nai = makeNai({ from: 2, to: 10 }), p = makePlayer(nai, s.notes, { bpm: 84 });
        el.append(h('div.stage', h('h3', s.title), p.el, nai.el));
      },
    },
  ];

  /* ====================== TABURI ====================== */
  function renderPlay(el) {
    let flip = S.store.get('nai.flip', false), vib = true;
    const out = h('div.nai-now', h('span.nai-big', 'Atinge un tub'), h('span.muted', 'sau trage peste mai multe pentru glissando'));
    const nai = makeNai({
      keys: true, sides: true, flip, blowOpts: () => ({ vib: vib ? 9 : 0 }),
      onNote(i, t, m) { out.replaceChildren(h('span.nai-big', full(m)), h('span.muted', t ? 'tubul ' + nm(TUBES[i]) + ', înclinat (−1 semiton)' : 'tubul ' + (i + 1) + ' din ' + N + ', numărând de la cel mai grav')); },
      onTilt(on) { if (tb.getAttribute('aria-pressed') !== 'true') tb.classList.toggle('on', on); },
    });
    const tb = tiltButton(nai);
    const fb = h('button.btn', { type: 'button', 'aria-pressed': String(flip), onclick: () => { flip = !flip; S.store.set('nai.flip', flip); fb.setAttribute('aria-pressed', String(flip)); nai.setFlip(flip); } }, 'Grave în stânga (ca la pian)');
    const vbn = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { vib = !vib; vbn.setAttribute('aria-pressed', String(vib)); } }, 'Vibrato');
    el.append(
      h('div.stage', h('div.row', tb, vbn, fb), out, nai.el,
        h('p.muted.small', 'Ține apăsat pe un tub cât vrei să sune nota. Trage degetul peste tuburi pentru glissando. Naiul e desenat așa cum îl ține cântărețul: tuburile lungi, grave, în dreapta.')),
      h('div.grid',
        h('div.card', h('h3', 'Tastatura calculatorului'), h('p', { html: 'Rândul de jos <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> <kbd>V</kbd> <kbd>B</kbd> <kbd>N</kbd> <kbd>M</kbd> <kbd>,</kbd> <kbd>.</kbd> <kbd>/</kbd> cântă cele zece tuburi grave, de la Si3 la Re5.' }), h('p', { html: 'Rândul de sus <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> <kbd>I</kbd> <kbd>O</kbd> <kbd>P</kbd> cântă cele zece tuburi acute, de la Mi5 la Sol6.' }), h('p.muted.small', 'Litera fiecărui tub e scrisă deasupra lui. Sol-urile sunt pe N, E și P.')),
        h('div.card', h('h3', 'Înclinarea'), h('p', { html: 'Apasă „Înclinat” sau ține <kbd>Shift</kbd>: fiecare tub sună cu un semiton mai jos, iar numele de pe tuburi se schimbă.' }), h('p.muted.small', 'Fa = Fa♯ înclinat · Si♭ = Si înclinat · Do♯ = Re înclinat · Mi♭ = Mi înclinat · Sol♯ = La înclinat.')),
        h('div.card', h('h3', 'Ce să încerci'), h('p', 'Gama Sol major de la N la E. Apoi o doină improvizată: note lungi pe Mi, Sol și Si, cu câte un Re♯ (Mi înclinat) înainte de Mi.'), h('p.muted.small', 'Poți ține mai multe taste deodată, dar un naist cântă o singură notă o dată.'))));
  }

  function renderTrain(el) {
    const box = h('div.col', { style: { gap: '16px' } });
    let cleanup = null;
    const modes = [
      { id: 'tub', label: 'Găsește tubul', fn: gameFind },
      { id: 'auz', label: 'Antrenament de auz', fn: gameEar },
      { id: 'suflu', label: 'Respirație și note lungi', fn: gameBreath },
    ];
    const bar = h('div.row');
    const open = (id) => {
      if (cleanup) cleanup(); cleanup = null; clearAll();
      S.store.set('nai.train', id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      box.replaceChildren();
      cleanup = modes.find((m) => m.id === id).fn(box) || null;
    };
    modes.forEach((m) => bar.append(h('button.btn', { type: 'button', 'data-id': m.id, onclick: () => open(m.id) }, m.label)));
    el.append(bar, box);
    S.onLeave(() => { if (cleanup) cleanup(); });
    const saved = S.store.get('nai.train', 'tub');
    open(modes.some((m) => m.id === saved) ? saved : 'tub');
  }

  function scoreBox(key) {
    let score = 0, streak = 0, best = S.store.get(key, 0);
    const el = h('div.nai-score');
    const draw = () => el.replaceChildren(h('span', 'Corecte: ', h('b.num', String(score))), h('span', 'Serie: ', h('b.num', String(streak))), h('span.muted', 'Cea mai bună serie: ', h('b.num', String(best))));
    draw();
    return { el, ok() { score++; streak++; if (streak > best) { best = streak; S.store.set(key, best); } draw(); }, miss() { streak = 0; draw(); } };
  }

  function gameFind(box) {
    const ALT = { 5: 'Fa (natural)', 10: 'Si♭ (La♯)', 1: 'Do♯ (Re♭)', 3: 'Mi♭ (Re♯)', 8: 'Sol♯ (La♭)' };
    const NAT = [7, 9, 11, 0, 2, 4, 6];
    let hard = S.store.get('nai.find.hard', false), target = -1, lock = false, misses = 0;
    const sb = scoreBox('nai.best.find');
    const prompt = h('span.nai-big', ''), sub = h('span.muted', ''), msg = h('p.nai-msg', '');
    const nai = makeNai({
      keys: true, sides: true,
      onNote(i, t, m) {
        if (lock) return;
        if (pc(m) === target) { lock = true; sb.ok(); nai.flash(i, 'nai-good', 650); msg.className = 'nai-msg ok'; msg.textContent = 'Corect: ' + full(m) + (t ? ' – tubul ' + nm(TUBES[i]) + ', înclinat.' : '.'); later(next, 850); }
        else {
          sb.miss(); misses++; nai.flash(i, 'nai-bad', 450); msg.className = 'nai-msg no';
          msg.textContent = 'Ai cântat ' + nm(m) + '. ' + (ALT[target] && !t ? 'Nota căutată nu are tub: pornește înclinarea și caută tubul de deasupra ei.' : ALT[target] ? 'Înclinarea coboară cu un semiton: caută tubul aflat cu un semiton mai sus decât nota.' : t ? 'Ai înclinarea pornită – nota aceasta are tubul ei.' : 'Mai încearcă.');
        }
      },
    });
    const tb = tiltButton(nai);
    function next() {
      lock = false; misses = 0;
      const pool = hard ? NAT.concat([5, 10, 1, 3, 8, 5, 10, 1, 3, 8]) : NAT;
      let t; do { t = pool[Math.floor(Math.random() * pool.length)]; } while (t === target);
      target = t;
      prompt.textContent = 'Găsește: ' + (ALT[t] || NAMES[t]);
      sub.textContent = ALT[t] ? 'nu are tub propriu – se obține prin înclinare' : 'orice tub cu această notă, ținut drept';
      msg.textContent = ''; msg.className = 'nai-msg';
    }
    const lv = h('button.btn', { type: 'button', 'aria-pressed': String(hard), onclick: () => { hard = !hard; S.store.set('nai.find.hard', hard); lv.setAttribute('aria-pressed', String(hard)); next(); } }, 'Cu semitonuri (înclinare)');
    box.append(h('div.stage', h('div.row', lv, tb, h('button.btn', { type: 'button', onclick: next }, 'Altă notă')), h('div.nai-now', prompt, sub), sb.el, nai.el, msg,
      h('p.muted.small', { html: 'Atinge tubul potrivit. Pentru notele fără tub, pornește „Înclinat” (sau ține <kbd>Shift</kbd>) și atinge tubul de deasupra.' })));
    next();
    return () => nai.destroy();
  }

  function gameEar(box) {
    let wide = S.store.get('nai.ear.wide', false), target = -1, tries = 0, lock = true, started = false;
    const sb = scoreBox('nai.best.ear');
    const msg = h('p.nai-msg', 'Apasă „Ascultă nota”, apoi atinge pe nai tubul pe care crezi că l-ai auzit.');
    const nai = makeNai({
      sides: true, keys: true,
      onNote(i) {
        if (lock || !started) return;
        if (i === target) { lock = true; tries === 0 ? sb.ok() : null; nai.flash(i, 'nai-good', 700); msg.className = 'nai-msg ok'; msg.textContent = 'Corect! Era ' + full(TUBES[i]) + (tries ? ' (din ' + (tries + 1) + ' încercări).' : ', din prima.'); later(() => { pick(); listen(); }, 1500); }
        else { tries++; sb.miss(); nai.flash(i, 'nai-bad', 400); msg.className = 'nai-msg no'; msg.textContent = (i < target ? 'Prea jos' : 'Prea sus') + ': ai cântat ' + nm(TUBES[i]) + '. Nota căutată e mai ' + (i < target ? 'sus (tub mai scurt).' : 'jos (tub mai lung).'); if (tries >= 3) nai.flash(target, 'nai-hint', 1200); }
      },
    });
    function pick() { const lo = wide ? 0 : 5, hi = wide ? N - 1 : 12; let t; do { t = lo + Math.floor(Math.random() * (hi - lo + 1)); } while (t === target); target = t; tries = 0; }
    function listen() { if (target < 0) pick(); started = true; lock = false; nai.stopAll(); blow(TUBES[target], { dur: 1.2 }); msg.className = 'nai-msg'; msg.textContent = 'Ce tub a sunat? Atinge-l pe nai.'; }
    const ref = h('button.btn', { type: 'button', onclick: () => { blow(M.midi('G4'), { dur: 1 }); nai.flash(5, 'nai-hint', 1000); } }, 'Reper: Sol');
    const lv = h('button.btn', { type: 'button', 'aria-pressed': String(wide), onclick: () => { wide = !wide; S.store.set('nai.ear.wide', wide); lv.setAttribute('aria-pressed', String(wide)); target = -1; cap.textContent = capText(); if (started) { pick(); listen(); } } }, 'Tot naiul (greu)');
    const capText = () => (wide ? 'Nota poate fi oricare dintre cele 20 de tuburi.' : 'Nota este între Sol4 și Sol5 (opt tuburi din mijloc).');
    const cap = h('p.muted.small', capText());
    box.append(h('div.stage', h('div.row', h('button.btn.primary', { type: 'button', onclick: listen }, '▶ Ascultă nota'), ref, lv), sb.el, msg, nai.el, cap,
      h('p.muted.small', 'Punctul se dă numai dacă nimerești din prima. După trei greșeli, tubul corect se conturează scurt.')));
    return () => nai.destroy();
  }

  function gameBreath(box) {
    let target = S.store.get('nai.long.sec', 8), note = 'G4', timer = null, voice = null, running = false;
    let done = S.store.get('nai.long.done', 0), record = S.store.get('nai.long.rec', 0);
    const ROUNDS = 4, IN = 4;
    const phase = h('span.nai-big', 'Pregătit'), count = h('span.nai-big.num', ''), info = h('span.muted', '');
    const bar = h('i'), stats = h('p.small.muted', '');
    const nai = makeNai({ from: 5, to: 12, interactive: false });
    const drawStats = () => (stats.textContent = 'Note lungi duse la capăt: ' + done + ' · cea mai lungă: ' + record + ' s');
    function halt(text) {
      running = false; clearInterval(timer); timer = null; if (voice) { voice.stop(); voice = null; }
      const L = locate(M.midi(note)); nai.hide(L.i);
      btn.textContent = '▶ Începe exercițiul'; phase.textContent = text || 'Pregătit'; count.textContent = ''; bar.style.width = '0'; info.textContent = '';
    }
    function run() {
      S.onLeave(halt); running = true; btn.textContent = '■ Oprește';
      const m = M.midi(note), L = locate(m);
      let round = 1, ph = 'in', t0 = performance.now();
      A.ctx();
      const startPhase = (p) => {
        ph = p; t0 = performance.now();
        if (p === 'out') { voice = blow(m, { vib: 7, vibDelay: 1.5, attack: 'du' }); nai.show(L.i, false); phase.textContent = 'Suflă: ține nota ' + nm(m); }
        else { if (voice) { voice.stop(); voice = null; } nai.hide(L.i); phase.textContent = 'Inspiră adânc, pe gură'; }
        info.textContent = 'Repetarea ' + round + ' din ' + ROUNDS;
      };
      startPhase('in');
      timer = setInterval(() => {
        const el = (performance.now() - t0) / 1000, len = ph === 'in' ? IN : target;
        bar.style.width = Math.min(100, (el / len) * 100) + '%';
        count.textContent = ph === 'in' ? String(Math.max(1, Math.ceil(IN - el))) : Math.floor(el) + ' / ' + target + ' s';
        if (el < len) return;
        if (ph === 'in') startPhase('out');
        else {
          done++; S.store.set('nai.long.done', done); if (target > record) { record = target; S.store.set('nai.long.rec', record); } drawStats();
          if (round >= ROUNDS) { halt('Bravo! ' + ROUNDS + ' note lungi de câte ' + target + ' s.'); return; }
          round++; startPhase('in');
        }
      }, 80);
    }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (running ? halt() : run()) }, '▶ Începe exercițiul');
    const selD = h('select', { onchange: () => { target = +selD.value; S.store.set('nai.long.sec', target); if (running) halt(); } }, [5, 8, 12, 16, 20].map((s) => h('option', { value: String(s), selected: s === target }, s + ' secunde')));
    const selN = h('select', { onchange: () => { if (running) halt(); note = selN.value; } }, [['G4', 'Sol (G4) – grav'], ['D5', 'Re (D5) – mediu'], ['G5', 'Sol (G5) – acut']].map((x) => h('option', { value: x[0] }, x[1])));
    drawStats();
    box.append(h('div.stage', h('div.row', h('label.field', 'Durata notei', selD), h('label.field', 'Tubul', selN), btn),
      h('div.nai-now', phase, count, info), h('div.nai-bar', bar), nai.el, stats),
      h('div.card', h('h3', 'Cum exersezi'), h('div.prose', { html: '<ul><li>Suflă împreună cu sunetul din pagină, pe același tub al naiului tău, și încearcă să ții nota egală până la capăt, fără să tremure și fără să scadă.</li><li>Inspiră pe gură, repede și adânc, lăsând abdomenul să se umfle; umerii nu urcă.</li><li>Dozează aerul: jet subțire și constant. Dacă rămâi fără aer, scurtează durata, nu forța.</li><li>Dacă amețești, oprește-te și respiră normal un minut – e semn că sufli prea mult aer pe lângă tub.</li></ul>' })));
    return () => { halt(); nai.destroy(); };
  }

  function renderScales(el) {
    let cur = SCALES.find((s) => s.id === S.store.get('nai.scale', 'sol')) || SCALES[0], player = null;
    const nai = makeNai({ sides: true });
    const title = h('h3', ''), text = h('p', ''), slot = h('div.col'), bars = h('div.col', { style: { gap: '8px' } });
    function open(sc) {
      if (player) player.stop();
      cur = sc; S.store.set('nai.scale', sc.id);
      bars.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === sc.id)));
      nai.setMarks(scaleMarks(sc), sc.sp);
      title.textContent = sc.kind + ': ' + sc.name; text.textContent = sc.text;
      player = makePlayer(nai, upDown(sc, sc.kind === 'Arpegiu' ? 1 : 1), { bpm: 88, spelling: sc.sp });
      slot.replaceChildren(player.el);
      nai.reveal(locate(M.midi(sc.root)).i);
    }
    ['Gamă', 'Arpegiu'].forEach((k) => bars.append(h('div.row', h('span.eyebrow', { style: { minWidth: '70px' } }, k === 'Gamă' ? 'Game' : 'Arpegii'), SCALES.filter((s) => s.kind === k).map((s) => h('button.btn', { type: 'button', 'data-id': s.id, onclick: () => open(s) }, s.name)))));
    el.append(bars, h('div.stage', title, slot, nai.el, legend()), h('div.note', text),
      h('div.grid',
        h('div.card', h('h3', 'Logica înclinării'), h('p', 'Înclinarea doar coboară nota, cu un semiton. Orice notă care nu are tub se cântă pe tubul aflat imediat deasupra ei.'),
          h('div.scroll-x', h('table.nai-tbl', { html: '<thead><tr><th>Nota dorită</th><th>Tubul</th><th>Apare în</th></tr></thead><tbody><tr><td>Fa</td><td>Fa♯ înclinat</td><td>Do major, La minor, Re minor</td></tr><tr><td>Do♯</td><td>Re înclinat</td><td>Re major, La major, Si minor</td></tr><tr><td>Re♯ / Mi♭</td><td>Mi înclinat</td><td>Mi minor armonic</td></tr><tr><td>Sol♯ / La♭</td><td>La înclinat</td><td>La major, La minor armonic</td></tr><tr><td>Si♭ / La♯</td><td>Si înclinat</td><td>Fa major, Re minor, Sol minor</td></tr></tbody>' }))),
        h('div.card', h('h3', 'De ce nu „Do înclinat” pentru Do♯'), h('p', 'Do♯ este mai sus decât Do. Dacă înclini tubul Do, sunetul coboară spre Si – nota greșită. Singura cale este tubul Re, coborât cu un semiton.'), h('p.muted.small', 'La fel: Re♯ vine din Mi, Sol♯ din La, La♯ din Si. Niciodată din tubul de dedesubt.')),
        h('div.card', h('h3', 'Tehnici, pe scurt'), h('div.prose.small', { html: '<ul><li><strong>Staccato:</strong> „tu” scurt, limba oprește și nota.</li><li><strong>Legato:</strong> „du” moale, aer continuu, naiul alunecă repede între tuburi vecine.</li><li><strong>Dublu staccato:</strong> „tu-cu-tu-cu” pentru pasaje iuți.</li><li><strong>Glissando:</strong> sufli continuu și tragi naiul peste mai multe tuburi.</li><li><strong>Vibrato:</strong> din diafragmă sau din legănarea mâinii.</li></ul>' })),
        h('div.card', h('h3', 'Tonalități comode pe un nai în Sol'), h('p', 'Fără înclinare: Sol major și Mi minor natural. Cu o singură notă înclinată: Do major și La minor (Fa), Re major și Si minor (Do♯).'), h('p.muted.small', 'Cu cât o tonalitate cere mai multe note înclinate, cu atât e mai grea. De aceea există naiuri acordate și în alte game.'))));
    open(cur);
  }

  function renderSongs(el) {
    let player = null;
    const nai = makeNai({ sides: true });
    const title = h('h3', ''), by = h('p.muted.small', ''), slot = h('div.col'), tip = h('p', '');
    const bar = h('div.row');
    function open(s) {
      if (player) player.stop();
      S.store.set('nai.song', s.id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === s.id)));
      title.textContent = s.title; by.textContent = s.by; tip.textContent = s.tip;
      player = makePlayer(nai, s.notes, { bpm: s.bpm, spelling: s.spelling });
      slot.replaceChildren(player.el);
      const first = s.notes.find((x) => typeof x[0] === 'number'); nai.reveal(locate(first[0]).i);
    }
    SONGS.forEach((s) => bar.append(h('button.btn', { type: 'button', 'data-id': s.id, onclick: () => open(s) }, s.title)));
    el.append(bar, h('div.stage', h('div.col', { style: { gap: '4px' } }, title, by), slot, nai.el,
      h('p.muted.small', '„Redă” cântă melodia și luminează tubul fiecărei note. „Pas cu pas” înaintează câte o notă, în ritmul tău. Poți atinge și tu tuburile ca să repeți. Notele cu ↓ se cântă pe tub înclinat.')),
      h('div.note', tip));
    open(SONGS.find((s) => s.id === S.store.get('nai.song')) || SONGS[0]);
  }

  S.register({
    id: 'nai', name: 'Nai', family: 'Suflători',
    tagline: 'Naiul românesc în Sol major: suflu, tuburi și înclinare, de la primul sunet la prima melodie.',
    intro: 'Douăzeci de tuburi acordate în Sol major, de la Si la Sol. Înveți să scoți sunetul, să treci de la un tub la altul și să obții semitonurile înclinând instrumentul.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'game', label: 'Game și tehnici', render: renderScales },
      { id: 'melodii', label: 'Melodii', render: renderSongs },
    ],
  });
})();
