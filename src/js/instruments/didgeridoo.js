/* SPDX-License-Identifier: Apache-2.0 */
/* Didgeridoo — modul pentru Școala de instrumente. Sunet sintetizat (dronă, vocale/formanți, toot, ritm pe limbă). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('didg-style')) {
    const st = document.createElement('style'); st.id = 'didg-style';
    st.textContent = `
.didg-tube { width: 100%; height: 64px; display: block; }
.didg-tube .ring { fill: none; stroke: #e0a443; stroke-width: 2; opacity: 0; transform-box: fill-box; transform-origin: center; }
.didg-tube.on .ring { animation: didg-ring 1.6s ease-out infinite; }
.didg-tube.on .ring:nth-of-type(2) { animation-delay: .5s; } .didg-tube.on .ring:nth-of-type(3) { animation-delay: 1s; }
@keyframes didg-ring { 0% { opacity: .8; transform: scale(.4); } 100% { opacity: 0; transform: scale(1.6); } }
.didg-spec { width: 100%; height: 96px; display: block; background: #0d1715; border-radius: 8px; }
.didg-read { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: .9rem; }
.didg-read b { color: #e0a443; font-variant-numeric: tabular-nums; }
.didg-pad { width: 100%; min-height: 76px; border-radius: 12px; border: 2px solid #e0a443; background: #1d2b28; color: var(--stage-ink); font: 700 1.05rem var(--font-body); cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; }
.didg-pad.on { background: #e0a443; color: #14201e; }
.didg-ctrl { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; align-items: end; }
.didg-ctrl input[type=range] { width: 100%; min-height: 40px; }
.didg-tong { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.didg-tong .btn { min-height: 52px; touch-action: none; user-select: none; }
.didg-tong .btn.on, .didg-toot.on { background: #e0a443 !important; color: #14201e !important; }
.didg-toot { min-height: 52px; touch-action: none; user-select: none; }
.didg-cells { display: grid; grid-template-columns: repeat(8, minmax(34px, 1fr)); gap: 4px; }
.didg-cells span { text-align: center; padding: 10px 0; border: 1px solid var(--stage-line); border-radius: 6px; font-weight: 700; font-size: .85rem; }
.didg-cells span.rest { opacity: .45; }
.didg-cells span.on { background: #e0a443; color: #14201e; border-color: #e0a443; }
.didg-breath { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; align-items: end; text-align: center; font-size: .85rem; }
.didg-breath svg { width: 100%; height: 120px; }
.didg-phase { font: 700 1.3rem var(--font-display); min-height: 1.7em; }
.didg-bar { height: 10px; border-radius: 5px; background: #22332f; overflow: hidden; }
.didg-bar i { display: block; height: 100%; width: 0; background: #e0a443; }
.didg-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.didg-steps span { padding: 6px; border: 1px solid var(--stage-line); border-radius: 8px; text-align: center; font-size: .78rem; }
.didg-steps span.on { background: #e0a443; color: #14201e; border-color: #e0a443; font-weight: 700; }
.didg-bars { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; }
.didg-bars span { padding: 8px 2px; border: 1px solid var(--stage-line); border-radius: 6px; text-align: center; font-size: .75rem; }
.didg-bars span.on { background: #e0a443; color: #14201e; border-color: #e0a443; }
.didg-opts { display: flex; flex-wrap: wrap; gap: 8px; }
.didg-opts .btn { min-width: 84px; }
.didg-tab { border-collapse: collapse; width: 100%; font-size: .92rem; }
.didg-tab th, .didg-tab td { padding: 6px 10px; border-bottom: 1px solid var(--line); text-align: left; white-space: nowrap; }
.didg-chk { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
.didg-chk input { width: 22px; height: 22px; margin-top: 2px; }
.stage .btn.primary[aria-pressed="true"] { background: #3a2e17; color: var(--stage-ink); border-color: #e0a443; }
.btn.primary[aria-pressed="true"] { background: var(--brass-soft); color: var(--ink); border-color: var(--brass); }
@media (max-width: 520px) { .didg-spec { height: 80px; } .didg-breath svg { height: 96px; } }
`;
    document.head.appendChild(st);
  }

  /* ---------- date și fizică ---------- */
  const C_AIR = 343;
  const RO_N = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN_N = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  function noteOf(f) {
    const m = 69 + 12 * Math.log2(f / 440), r = Math.round(m), pc = ((r % 12) + 12) % 12, o = Math.floor(r / 12) - 1;
    return { cents: Math.round((m - r) * 100), ro: RO_N[pc] + o, en: EN_N[pc] + o };
  }
  const fOfL = (L) => C_AIR / (4 * L);
  const fmtL = (L) => L.toFixed(2).replace('.', ',') + ' m';
  const fmtHz = (f) => f.toFixed(1).replace('.', ',') + ' Hz';
  const DEF_L = 1.4;

  const VOW = [{ f1: 330, f2: 800 }, { f1: 700, f2: 1200 }, { f1: 450, f2: 2000 }];
  const VOW_NAME = ['„ooo”', '„aaa”', '„eee”'];
  function formants(v) {
    const x = Math.max(0, Math.min(1, v)) * 2, i = Math.min(1, Math.floor(x)), t = x - i, a = VOW[i], b = VOW[i + 1];
    return { f1: a.f1 + (b.f1 - a.f1) * t, f2: a.f2 + (b.f2 - a.f2) * t };
  }
  const vowLabel = (v) => VOW_NAME[Math.round(v * 2)];

  // silabe pe limbă (simplificat): zgomot trecut printr-un filtru trece-bandă
  const SYL = {
    dig: { label: 'dig', key: 'D', freq: 2600, q: 3, dur: 0.07, gain: 0.34 },
    a: { label: 'a', key: 'A', freq: 1300, q: 2, dur: 0.1, gain: 0.26 },
    ri: { label: 'ri', key: 'R', freq: 3400, q: 4, dur: 0.05, gain: 0.3, twice: true },
    du: { label: 'du', key: 'U', freq: 520, q: 1.4, dur: 0.12, gain: 0.55, thump: true },
  };
  function tongueSound(kind, when, f0) {
    const s = SYL[kind]; if (!s) return;
    A.noise({ when, dur: s.dur, gain: s.gain, filter: 'bandpass', freq: s.freq, q: s.q, attack: 0.002 });
    if (s.twice) A.noise({ when: when + 0.035, dur: s.dur, gain: s.gain * 0.8, filter: 'bandpass', freq: s.freq, q: s.q, attack: 0.002 });
    if (s.thump) A.tone((f0 || 70) * 2, { when, dur: 0.1, gain: 0.18, attack: 0.004, release: 0.06 });
  }

  /* ---------- tipare de ritm (originale, simplificate) ---------- */
  const PATS = [
    { id: 'puls', name: 'Puls de bază', steps: 'du . du . du . du .', note: 'Doar „du” pe fiecare a doua optime: pulsul pe care se sprijină restul.' },
    { id: 'diga', name: 'Dig-a', steps: 'dig a . . dig a . .', note: 'Două silabe rapide, apoi o pauză; cuplul „dig-a” repetat.' },
    { id: 'digari', name: 'Dig-a-ri-du', steps: 'dig a ri du dig a ri du', note: 'Cele patru silabe în șir, fără pauze: baza ritmurilor pe limbă.' },
    { id: 'saltat', name: 'Săltat', steps: 'du . ri du . ri du .', note: 'Accentul se mută: grupuri de câte trei optimi (3+3+2).' },
    { id: 'lung', name: 'Bătaie lungă', steps: 'du . . . dig . a .', note: 'Mult spațiu între lovituri; ține drona stabilă între ele.' },
    { id: 'galop', name: 'Galop', steps: 'du ri a du ri a du .', note: 'Trei, trei, două: un galop simplu.' },
    { id: 'intreb', name: 'Întrebare–răspuns', steps: 'dig a . . du . du .', note: 'O „întrebare” ușoară urmată de un „răspuns” grav.' },
    { id: 'val', name: 'Val', steps: 'dig a dig a ri du ri du', note: 'Începe în doi, se aglomerează spre final.' },
  ];
  PATS.forEach((p) => { p.seq = p.steps.split(' ').map((t) => (t === '.' ? null : t)); });
  const patById = (id) => PATS.find((p) => p.id === id);

  /* ---------- ajutoare ---------- */
  const timers = new Set();
  function clearTimers() { timers.forEach((t) => clearTimeout(t)); timers.clear(); }
  function later(fn, ms) { S.onLeave(clearTimers); const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; }
  const typing = (e) => /^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '') && e.target.type !== 'range';

  /* ---------- motorul de sunet: Voice ---------- */
  function Voice(f0) {
    const c = A.ctx(), LEV = 0.4;
    const mk = (t, f) => { const o = c.createOscillator(); o.type = t; o.frequency.value = f; return o; };
    const bq = (t, f, q) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; };
    const gn = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
    const saw = mk('sawtooth', f0), sub = mk('square', f0 / 2), vo = mk('sawtooth', f0 * 2), to = mk('sawtooth', f0 * 3), lfo = mk('sine', 0.3);
    vo.detune.value = 9;
    const lp = bq('lowpass', 700, 1.5), subG = gn(0.2), lfoG = gn(150);
    const bp1 = bq('bandpass', 700, 5), bp2 = bq('bandpass', 1200, 6), tbp = bq('bandpass', 900, 1.1), tlp = bq('lowpass', 2200, 0.7);
    const dry = gn(0.8), g1 = gn(1.3), g2 = gn(0.8), vG = gn(0), mix = gn(1), duck = gn(1), tongueG = gn(1), out = gn(0), tG = gn(0);
    const an = c.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.75;
    saw.connect(lp); sub.connect(subG); subG.connect(lp); lfo.connect(lfoG); lfoG.connect(lp.frequency);
    lp.connect(dry); dry.connect(mix); lp.connect(bp1); bp1.connect(g1); g1.connect(mix); lp.connect(bp2); bp2.connect(g2); g2.connect(mix);
    vo.connect(vG); vG.connect(bp1); vG.connect(bp2);
    mix.connect(duck); duck.connect(tongueG); tongueG.connect(out);
    to.connect(tlp); tlp.connect(tbp); tbp.connect(tG); tG.connect(out);
    out.connect(an); out.connect(A.out);
    [saw, sub, vo, to, lfo].forEach((o) => o.start());
    const V = { an, f0, holding: false, tooting: false, dead: false, vowel: 0.5, vowelEff: 0.5 };
    const T = (w) => Math.max(w || 0, c.currentTime);
    V.setVowel = (v, when) => {
      V.vowel = v; const t = T(when), f = formants(v);
      bp1.frequency.setTargetAtTime(f.f1, t, 0.05); bp2.frequency.setTargetAtTime(f.f2, t, 0.05);
      lp.frequency.setTargetAtTime(380 + f.f2 * 0.35, t, 0.06);
    };
    V.setVoice = (a) => vG.gain.setTargetAtTime(a * 0.7, c.currentTime, 0.05);
    V.setF0 = (hz) => {
      V.f0 = hz; const t = c.currentTime;
      saw.frequency.setTargetAtTime(hz, t, 0.04); sub.frequency.setTargetAtTime(hz / 2, t, 0.04);
      vo.frequency.setTargetAtTime(hz * 2, t, 0.04); to.frequency.setTargetAtTime(hz * 3, t, 0.04);
    };
    V.hold = (on, when) => {
      const t = T(when); V.holding = on; out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(on ? LEV : 0, t, on ? 0.05 : 0.09);
    };
    V.toot = (on, when) => {
      const t = T(when); V.tooting = on;
      tG.gain.cancelScheduledValues(t); duck.gain.cancelScheduledValues(t);
      if (on) {
        tG.gain.setValueAtTime(0, t); tG.gain.linearRampToValueAtTime(0.62, t + 0.012); tG.gain.setTargetAtTime(0.34, t + 0.02, 0.09);
        to.frequency.cancelScheduledValues(t); to.frequency.setValueAtTime(V.f0 * 2.7, t); to.frequency.exponentialRampToValueAtTime(V.f0 * 3, t + 0.05);
        duck.gain.setTargetAtTime(0.35, t, 0.03);
      } else { tG.gain.setTargetAtTime(0, t, 0.05); duck.gain.setTargetAtTime(1, t, 0.08); }
    };
    V.tongue = (kind, when) => {
      const t = T(when); tongueSound(kind, t, V.f0);
      tongueG.gain.setValueAtTime(0.6, t); tongueG.gain.linearRampToValueAtTime(1, t + 0.09);
    };
    V.dip = () => { const t = c.currentTime; tongueG.gain.cancelScheduledValues(t); tongueG.gain.setValueAtTime(0.12, t); tongueG.gain.linearRampToValueAtTime(1, t + 0.4); };
    V.destroy = () => {
      if (V.dead) return; V.dead = true;
      try { out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(0, c.currentTime, 0.03); [saw, sub, vo, to, lfo].forEach((o) => o.stop(c.currentTime + 0.3)); setTimeout(() => out.disconnect(), 400); } catch (e) { /* deja oprit */ }
    };
    V.setVowel(0.5);
    S.onLeave(V.destroy);
    return V;
  }

  /* ---------- spectru (rAF) ---------- */
  function Spectrum(getVoice) {
    const cv = h('canvas.didg-spec', { width: 600, height: 110, 'aria-label': 'Spectrul sunetului' });
    const g = cv.getContext('2d'); let raf = 0, seen = false, buf = null;
    function draw() {
      if (cv.isConnected) seen = true; else if (seen) return;
      raf = requestAnimationFrame(draw);
      const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
      const V = getVoice(); const N = 64;
      let vals = null;
      if (V && !V.dead) {
        const an = V.an, sr = A.ctx().sampleRate, nb = Math.min(an.frequencyBinCount, Math.floor(3000 / (sr / 2) * an.frequencyBinCount));
        if (!buf) buf = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(buf);
        vals = []; for (let i = 0; i < N; i++) { let m = 0; const a = Math.floor(i * nb / N), b = Math.max(a + 1, Math.floor((i + 1) * nb / N)); for (let k = a; k < b; k++) m = Math.max(m, buf[k]); vals.push(m / 255); }
      }
      g.fillStyle = '#e0a443';
      for (let i = 0; i < N; i++) { const v = vals ? vals[i] : 0, bh = Math.max(2, v * (H - 6)); g.globalAlpha = vals ? 0.9 : 0.3; g.fillRect(i * (W / N) + 1, H - bh, W / N - 2, bh); }
      g.globalAlpha = 1;
    }
    raf = requestAnimationFrame(draw);
    S.onLeave(() => { cancelAnimationFrame(raf); seen = true; });
    return cv;
  }

  function tubeSvg(L) {
    const x2 = 70 + Math.round((L - 0.8) * 320), mid = 32;
    return '<svg class="didg-tube" viewBox="0 0 520 64" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="didgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c58a3a"/><stop offset="1" stop-color="#7d5420"/></linearGradient></defs>' +
      '<path d="M20 ' + (mid - 8) + ' L' + x2 + ' ' + (mid - 12) + ' Q' + (x2 + 14) + ' ' + (mid - 22) + ' ' + (x2 + 22) + ' ' + (mid - 26) + ' L' + (x2 + 22) + ' ' + (mid + 26) + ' Q' + (x2 + 14) + ' ' + (mid + 22) + ' ' + x2 + ' ' + (mid + 12) + ' L20 ' + (mid + 8) + ' Z" fill="url(#didgG)" stroke="#e0a443" stroke-width="1.5"/>' +
      '<rect x="12" y="' + (mid - 10) + '" width="12" height="20" rx="5" fill="#e9efe9" opacity=".85"/>' +
      '<circle class="ring" cx="' + (x2 + 30) + '" cy="' + mid + '" r="20"/><circle class="ring" cx="' + (x2 + 30) + '" cy="' + mid + '" r="20"/><circle class="ring" cx="' + (x2 + 30) + '" cy="' + mid + '" r="20"/></svg>';
  }

  /* ---------- instrumentul interactiv ---------- */
  // opts: length, vowel, voice, toot, tongue, meter (cheie store pentru cronometru de ținere)
  function Play(o) {
    o = Object.assign({ length: true, vowel: true, voice: true, toot: true, tongue: true }, o || {});
    let V = null, L = DEF_L, vowel = 0.5, voiceAmt = 0, latched = false, padDown = false, holdStart = 0, holdLen = 0;
    const getV = () => { if (!V || V.dead) { V = Voice(fOfL(L)); V.setVowel(vowel); V.setVoice(voiceAmt); } return V; };
    const tube = h('div.didg-tube-box', { html: tubeSvg(L) });
    const readNote = h('b'), readF = h('b'), readV = h('b'), readS = h('b', 'liniște');
    const best = o.meter ? S.store.get(o.meter, 0) : 0;
    const readHold = o.meter ? h('span', 'Ținut: ', h('b', '0,0 s'), ' · cel mai lung: ', h('b', best ? best.toFixed(1).replace('.', ',') + ' s' : '–')) : null;
    const read = h('div.didg-read', h('span', 'Lungime ', h('b', { class: 'didg-L' }, fmtL(L))), h('span', 'Ton fundamental (aprox.) ', readF), h('span', 'Notă apropiată ', readNote), o.vowel && h('span', 'Vocală ', readV), h('span', 'Stare ', readS), readHold);
    const Lval = read.querySelector('.didg-L');
    function refresh() {
      const f = fOfL(L), n = noteOf(f);
      Lval.textContent = fmtL(L); readF.textContent = fmtHz(f); readNote.textContent = n.ro + ' (' + n.en + ')' + (n.cents ? ' ' + (n.cents > 0 ? '+' : '−') + Math.abs(n.cents) + '¢' : '');
      readV.textContent = vowLabel(vowel);
      tube.innerHTML = tubeSvg(L); tube.firstChild.classList.toggle('on', !!(V && (V.holding || V.tooting)));
      readS.textContent = V && V.tooting ? 'toot' : V && V.holding ? 'dronă' : 'liniște';
    }
    function sync() { const svg = tube.firstChild; if (svg) svg.classList.toggle('on', !!(V && (V.holding || V.tooting))); readS.textContent = V && V.tooting ? 'toot' : V && V.holding ? 'dronă' : 'liniște'; }
    const pad = h('button.didg-pad', { type: 'button', 'aria-label': 'Ține apăsat pentru dronă' }, 'Ține apăsat: dronă');
    const latchBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { latched = !latched; latchBtn.setAttribute('aria-pressed', latched); latchBtn.textContent = latched ? 'Dronă fixată (apasă ca să oprești)' : 'Fixează drona (fără a ține apăsat)'; applyHold(); } }, 'Fixează drona (fără a ține apăsat)');
    function applyHold() {
      const on = padDown || latched, v = getV();
      if (on && !v.holding) { holdStart = performance.now(); v.hold(true); }
      else if (!on && v.holding) {
        v.hold(false);
        if (o.meter) { holdLen = (performance.now() - holdStart) / 1000; if (holdLen > S.store.get(o.meter, 0)) { S.store.set(o.meter, holdLen); } }
      }
      pad.classList.toggle('on', on); sync();
    }
    const down = (e) => { e.preventDefault(); if (pad.setPointerCapture && e.pointerId != null) { try { pad.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } } padDown = true; applyHold(); };
    const up = () => { if (!padDown) return; padDown = false; applyHold(); };
    pad.addEventListener('pointerdown', down); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
    const lenIn = h('input', { type: 'range', min: 1.2, max: 1.6, step: 0.05, value: L, 'aria-label': 'Lungimea tubului în metri', oninput: () => { L = +lenIn.value; if (V && !V.dead) V.setF0(fOfL(L)); refresh(); } });
    const vowIn = h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': 'Vocala (formant): ooo, aaa, eee', oninput: () => { vowel = +vowIn.value / 100; if (V && !V.dead) V.setVowel(vowel); refresh(); } });
    const voiceIn = h('input', { type: 'range', min: 0, max: 100, value: 0, 'aria-label': 'Cantitatea de voce în tub', oninput: () => { voiceAmt = +voiceIn.value / 100; if (V && !V.dead) V.setVoice(voiceAmt); } });
    const tootBtn = h('button.btn.didg-toot', { type: 'button', 'aria-label': 'Toot (ține apăsat)' }, 'Toot (ține apăsat)');
    let tootDown = false;
    const tootSet = (on) => { if (tootDown === on) return; tootDown = on; const v = getV(); if (on && !v.holding) { v.hold(true); v.__tmpHold = true; } v.toot(on); if (!on && v.__tmpHold && !(padDown || latched)) { v.hold(false); } if (!on) v.__tmpHold = false; tootBtn.classList.toggle('on', on); sync(); };
    tootBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); try { tootBtn.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } tootSet(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => tootBtn.addEventListener(ev, () => tootSet(false)));
    const tongBtns = {};
    const tong = h('div.didg-tong');
    Object.keys(SYL).forEach((k) => {
      const b = h('button.btn', { type: 'button', 'aria-label': 'Silaba ' + SYL[k].label }, SYL[k].label, h('br'), h('span.small.muted', SYL[k].key));
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(k); });
      tongBtns[k] = b; tong.append(b);
    });
    function hit(k) { const v = getV(); v.tongue(k); const b = tongBtns[k]; if (b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 110); } }
    const keysDown = new Set();
    const onKey = (e) => {
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (e.key === ' ') { e.preventDefault(); if (!e.repeat) { padDown = true; applyHold(); } return; }
      if (e.repeat) { if (['t', 'd', 'a', 'r', 'u'].includes(k)) e.preventDefault(); return; }
      if (k === 't' && o.toot) { e.preventDefault(); tootSet(true); }
      else if (o.tongue && ({ d: 'dig', a: 'a', r: 'ri', u: 'du' })[k]) { e.preventDefault(); hit(({ d: 'dig', a: 'a', r: 'ri', u: 'du' })[k]); }
      else if (e.key === 'ArrowLeft' && o.vowel && e.target === document.body) { vowIn.value = Math.max(0, +vowIn.value - 8); vowIn.oninput(); }
      else if (e.key === 'ArrowRight' && o.vowel && e.target === document.body) { vowIn.value = Math.min(100, +vowIn.value + 8); vowIn.oninput(); }
      keysDown.add(k);
    };
    const onKeyUp = (e) => {
      if (e.key === ' ') { if (padDown) { e.preventDefault(); padDown = false; applyHold(); } return; }
      if (e.key.toLowerCase() === 't') tootSet(false);
    };
    const release = () => { padDown = false; tootDown && tootSet(false); if (V && !V.dead && V.holding && !latched) applyHold(); };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKeyUp); window.addEventListener('blur', release);
    S.onLeave(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', release); });
    // cronometrul de ținere (rAF scurt)
    if (o.meter) {
      let raf = 0;
      const tick = () => {
        if (!read.isConnected && holdStart) { /* oprit odată cu pagina */ }
        const t = V && V.holding ? (performance.now() - holdStart) / 1000 : holdLen;
        readHold.children[0].textContent = t.toFixed(1).replace('.', ',') + ' s';
        const b = S.store.get(o.meter, 0); readHold.children[1].textContent = b ? b.toFixed(1).replace('.', ',') + ' s' : '–';
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick); S.onLeave(() => cancelAnimationFrame(raf));
    }
    const ctrl = h('div.didg-ctrl',
      o.length && h('label.field', 'Lungimea tubului', lenIn),
      o.vowel && h('label.field', 'Vocala: ooo ← → eee (formant)', vowIn),
      o.voice && h('label.field', 'Voce în tub (simulată)', voiceIn));
    const el = h('div.stage', tube, Spectrum(() => V), read, pad, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, latchBtn, o.toot && tootBtn),
      ctrl, o.tongue && h('div', h('div.small.muted', { style: { marginBottom: '6px' } }, 'Ritm pe limbă (taste D · A · R · U sau atinge)'), tong),
      h('div.small.muted', 'Tastatură: Spațiu = dronă, T = toot, ← → = vocală. Sunetul este sintetizat; didgeridoo-ul real sună mai complex.'));
    refresh();
    return { el, getV, hit };
  }

  /* ---------- player de tipare ---------- */
  function PatternPlayer(o) {
    o = o || {};
    const list = (o.ids ? o.ids.map(patById) : PATS);
    let cur = list[0], bpm = o.bpm || 90, drone = true, V = null, m = null;
    const cells = h('div.didg-cells'), note = h('p.small.muted', { style: { margin: 0 } });
    const chips = h('div.didg-opts');
    const chipEls = list.map((p) => { const b = h('button.btn', { type: 'button', onclick: () => select(p) }, p.name); chips.append(b); return b; });
    function paint() {
      cells.replaceChildren(...cur.seq.map((t) => h('span' + (t ? '' : '.rest'), t ? SYL[t].label : '·')));
      note.textContent = cur.note; chipEls.forEach((b, i) => b.setAttribute('aria-pressed', list[i] === cur));
    }
    function select(p) { cur = p; paint(); }
    function stop() { if (m) m.stop(); }
    function cleanup() { if (V) { V.destroy(); V = null; } [...cells.children].forEach((c) => c.classList.remove('on')); btn.textContent = 'Pornește'; btn.setAttribute('aria-pressed', 'false'); }
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (m && m.running) { m.stop(); return; }
      V = Voice(fOfL(DEF_L)); if (drone) V.hold(true);
      m = S.metronome({ bpm, steps: 8, stepsPerBeat: 2, click: clickOn, onSchedule(step, t) { const k = cur.seq[step]; if (k) V.tongue(k, t); }, onStep(step) { [...cells.children].forEach((c, i) => c.classList.toggle('on', i === step)); }, onStop: cleanup });
      btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); m.start();
    } }, 'Pornește');
    let clickOn = true;
    const bpmLbl = h('b', bpm + ' BPM');
    const bpmIn = h('input', { type: 'range', min: 50, max: 130, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +bpmIn.value; bpmLbl.textContent = bpm + ' BPM'; if (m) m.bpm = bpm; } });
    const dr = h('input', { type: 'checkbox', checked: true, onchange: () => { drone = dr.checked; if (V) V.hold(drone); } });
    const ck = h('input', { type: 'checkbox', checked: true, onchange: () => { clickOn = ck.checked; if (m) m.click = clickOn; } });
    S.onLeave(stop);
    paint();
    return h('div.stage', chips, cells, note,
      h('div.didg-ctrl', h('label.field', 'Tempo ', bpmLbl, bpmIn), h('label.row', { style: { gap: '8px' } }, dr, ' Cu dronă'), h('label.row', { style: { gap: '8px' } }, ck, ' Clic metronom')),
      h('div.row', btn), h('div.small.muted', 'Tipare originale, simplificate: 8 pași de optime. „·” = pauză.'));
  }

  /* ---------- respirație circulară: antrenor în 4 faze ---------- */
  const PHASES = [
    { t: 'Suflă din plămâni', d: 'Buzz stabil, obrajii relaxați.' },
    { t: 'Umflă obrajii', d: 'Încă sufli din plămâni; obrajii se umplu cu aer.' },
    { t: 'Strânge obrajii, inspiră pe nas', d: 'Aerul din obraji ține sunetul, în timp ce tragi aer pe nas.' },
    { t: 'Înapoi pe plămâni', d: 'Închizi calea spre nas (palatul moale) și reiei suflul din plămâni.' },
  ];
  function Breath(o) {
    o = Object.assign({ cycles: 4, pd: 1.2, key: 'didgeridoo.breathBest' }, o || {});
    let pd = o.pd, V = null, raf = 0, run = null, withSound = true;
    const svg = h('div', { html: '<svg viewBox="0 0 330 120" aria-hidden="true"><g font-size="11" fill="#9db0aa" text-anchor="middle"><text x="55" y="116">plămâni</text><text x="165" y="116">obraji</text><text x="275" y="116">nas</text></g>' +
      '<rect id="dL0" x="30" y="8" width="50" height="90" rx="14" fill="none" stroke="#33443f" stroke-width="2"/><rect id="dL1" x="30" y="98" width="50" height="0" rx="14" fill="#e0a443"/>' +
      '<circle id="dC" cx="165" cy="55" r="14" fill="#e0a443" opacity=".85"/>' +
      '<g id="dN" opacity=".15" fill="#e0a443"><path d="M275 12 L295 46 H284 V92 H266 V46 H255 Z"/></g></svg>' });
    const $ = (id) => svg.querySelector('#' + id);
    const phase = h('div.didg-phase', 'Apasă „Start”'), desc = h('div.small.muted', { style: { minHeight: '2.6em' } }, 'Țelul: sunetul nu se întrerupe deloc. Apasă „Schimbă pasul” (sau Spațiu) exact când se trece la pasul următor.');
    const bar = h('div.didg-bar', h('i'));
    const steps = h('div.didg-steps', ...PHASES.map((p, i) => h('span', (i + 1) + '. ' + p.t)));
    const log = h('div.small', { style: { minHeight: '1.5em' } });
    const res = h('div.small', { 'aria-live': 'polite' });
    const sel = h('select.input', { 'aria-label': 'Tempo', onchange: () => { pd = +sel.value; } },
      ...[['1.6', 'Lent (1,6 s/pas)'], ['1.2', 'Mediu (1,2 s/pas)'], ['0.9', 'Rapid (0,9 s/pas)'], ['0.7', 'Foarte rapid (0,7 s/pas)']].map(([v, t]) => h('option', { value: v, selected: +v === o.pd }, t)));
    const snd = h('input', { type: 'checkbox', checked: true, onchange: () => { withSound = snd.checked; } });
    const tapBtn = h('button.didg-pad', { type: 'button', onclick: () => tap() }, 'Schimbă pasul (Spațiu)');
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => (run ? finish(true) : start()) }, 'Start');
    const best = h('span', 'Cel mai bun scor: ', h('b', S.store.get(o.key, 0) + '%'));
    const N = o.cycles * 4;
    function start() {
      const c = A.ctx(); void c;
      run = { t0: performance.now() + 1500, pd: pd * 1000, hit: new Array(N).fill(null), done: false };
      if (withSound) { V = Voice(fOfL(DEF_L)); V.setVowel(0.5); V.hold(true, A.now() + 1.5); }
      startBtn.textContent = 'Oprește'; res.textContent = ''; log.textContent = ''; run.pts = 0;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    }
    function tap() {
      if (!run) return;
      const now = performance.now(); if (now < run.t0 - run.pd * 0.5) return;
      const k = Math.round((now - run.t0) / run.pd);
      if (k < 1 || k >= N || run.hit[k] != null) return;
      const err = now - (run.t0 + k * run.pd), pts = Math.max(0, 1 - Math.abs(err) / (run.pd * 0.35));
      run.hit[k] = pts;
      log.textContent = 'Pasul ' + k + ': ' + (Math.abs(err) < 60 ? 'exact' : err < 0 ? 'prea devreme' : 'prea târziu') + ' (' + (err > 0 ? '+' : '−') + Math.abs(Math.round(err)) + ' ms)';
      log.className = 'small ' + (pts > 0.6 ? 'good' : 'bad');
      if (V && pts < 0.4) V.dip();
    }
    function finish(manual) {
      if (!run) return; const r = run; run = null; cancelAnimationFrame(raf);
      if (V) { V.hold(false); const v = V; later(() => v.destroy(), 300); V = null; }
      startBtn.textContent = 'Start'; phase.textContent = manual ? 'Oprit' : 'Gata'; bar.firstChild.style.width = '0';
      steps.querySelectorAll('span').forEach((s) => s.classList.remove('on')); $('dC').setAttribute('r', 14); $('dL1').setAttribute('height', 0);
      if (!manual) {
        let sum = 0, cnt = 0; r.hit.forEach((p, i) => { if (i >= 1) { cnt++; sum += p || 0; } });
        const score = Math.round(100 * sum / cnt), missed = r.hit.filter((p, i) => i >= 1 && p == null).length;
        const prev = S.store.get(o.key, 0); if (score > prev) S.store.set(o.key, score);
        best.lastChild.textContent = Math.max(prev, score) + '%';
        res.innerHTML = 'Constanță: <b>' + score + '%</b>' + (missed ? ' · pași ratați: ' + missed : '') + (score >= 85 ? ' — foarte constant.' : score >= 60 ? ' — bine; încearcă un tempo mai lent sau mai rapid.' : ' — mai încet la început; ține un ritm regulat.');
      }
    }
    function frame() {
      if (!run) return;
      if (!svg.isConnected) { finish(true); return; }
      const now = performance.now(), el = now - run.t0;
      if (el < 0) { phase.textContent = 'Pregătește-te… ' + Math.ceil(-el / 500) / 2 + ' s'; raf = requestAnimationFrame(frame); return; }
      if (el >= N * run.pd) { finish(false); return; }
      const k = Math.floor(el / run.pd), ph = k % 4, p = (el - k * run.pd) / run.pd;
      phase.textContent = (ph + 1) + '. ' + PHASES[ph].t; desc.textContent = PHASES[ph].d;
      steps.querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', i === ph));
      bar.firstChild.style.width = Math.round(p * 100) + '%';
      // animații: plămâni (aer), obraji (rază), nas (săgeată)
      const lung = [1 - 0.15 * p, 0.85 - 0.2 * p, 0.65 + 0.3 * p, 0.95 - 0.1 * p][ph];
      const cheek = [14 + 2 * p, 16 + 24 * p, 40 - 26 * p, 14][ph];
      $('dL1').setAttribute('height', 90 * lung); $('dL1').setAttribute('y', 98 - 90 * lung);
      $('dC').setAttribute('r', cheek); $('dN').setAttribute('opacity', ph === 2 ? 1 : 0.15);
      raf = requestAnimationFrame(frame);
    }
    const onKey = (e) => { if (e.key === ' ' && !typing(e)) { e.preventDefault(); if (!e.repeat) tap(); } };
    document.addEventListener('keydown', onKey);
    S.onLeave(() => { document.removeEventListener('keydown', onKey); cancelAnimationFrame(raf); if (V) { V.destroy(); V = null; } run = null; });
    return h('div.stage', phase, desc, svg, bar, steps, tapBtn, log, h('div.didg-ctrl', h('label.field', 'Tempo', sel), h('label.row', { style: { gap: '8px' } }, snd, ' Cu dronă (se întrerupe scurt când ratezi)')),
      h('div.row', startBtn, best), res,
      h('div.small.muted', 'Atenție: aplicația nu aude respirația ta; verifică doar sincronizarea pașilor. Dacă ți se face amețeală, oprește-te și respiră normal.'));
  }

  /* ---------- pacer de respirație nazală ---------- */
  function Pacer(inS, outS) {
    const ball = h('div', { style: { width: '90px', height: '90px', borderRadius: '50%', background: '#e0a443', margin: '0 auto', transform: 'scale(.5)' } });
    const txt = h('div.didg-phase', { style: { textAlign: 'center' } }, 'Apasă Start');
    let raf = 0, t0 = 0, on = false;
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (on) { on = false; cancelAnimationFrame(raf); btn.textContent = 'Start'; txt.textContent = 'Apasă Start'; ball.style.transform = 'scale(.5)'; return; } on = true; t0 = performance.now(); btn.textContent = 'Stop'; raf = requestAnimationFrame(fr); } }, 'Start');
    function fr() {
      if (!on) return; if (!ball.isConnected) { on = false; return; }
      const t = ((performance.now() - t0) / 1000) % (inS + outS);
      if (t < inS) { txt.textContent = 'Inspiră pe nas…'; ball.style.transform = 'scale(' + (0.5 + 0.5 * t / inS) + ')'; }
      else { txt.textContent = 'Expiră lent (ca un buzz)…'; ball.style.transform = 'scale(' + (1 - 0.5 * (t - inS) / outS) + ')'; }
      raf = requestAnimationFrame(fr);
    }
    S.onLeave(() => { on = false; cancelAnimationFrame(raf); });
    return h('div.stage', { style: { alignItems: 'center' } }, h('div', { style: { height: '100px', display: 'flex', alignItems: 'center' } }, ball), txt, btn, h('div.small.muted', 'Inspir ' + inS + ' s, expir ' + outS + ' s. Umerii rămân jos; burta se mișcă ușor.'));
  }

  /* ---------- secvență originală ---------- */
  const SEQ = [
    { v: 0, pat: null, toots: [], n: 'dronă „ooo”' },
    { v: 0.5, pat: null, toots: [], n: 'dronă „aaa”' },
    { v: 0.5, pat: 'puls', toots: [], n: 'puls' },
    { v: 0, pat: 'digari', toots: [], n: 'dig-a-ri-du' },
    { v: 1, pat: 'puls', toots: [0, 4], n: 'toot + puls' },
    { v: 0.5, pat: 'galop', toots: [], n: 'galop' },
    { v: 0.25, pat: 'val', toots: [6], n: 'val + toot' },
    { v: 0, pat: null, toots: [], n: 'liniștire' },
  ];
  function Sequence() {
    let m = null, V = null, bpm = 84;
    const bars = h('div.didg-bars', ...SEQ.map((b, i) => h('span', (i + 1) + '. ', b.n)));
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (m && m.running) { m.stop(); return; }
      V = Voice(fOfL(DEF_L)); V.hold(true);
      m = S.metronome({ bpm, steps: 64, stepsPerBeat: 2, click: false,
        onSchedule(step, t) {
          const bar = SEQ[Math.floor(step / 8)], s = step % 8; if (!bar) return;
          if (s === 0) V.setVowel(bar.v, t);
          const k = bar.pat ? patById(bar.pat).seq[s] : null; if (k) V.tongue(k, t);
          if (bar.toots.includes(s)) { V.toot(true, t); V.toot(false, t + 60 / bpm / 2 * 0.9); }
          if (step === 63) V.hold(false, t + 60 / bpm * 1.5);
        },
        onStep(step) { [...bars.children].forEach((c, i) => c.classList.toggle('on', i === Math.floor(step / 8))); if (step === 63) later(() => m && m.stop(), 60 / bpm * 1000); },
        onStop() { [...bars.children].forEach((c) => c.classList.remove('on')); if (V) { const v = V; later(() => v.destroy(), 600); V = null; } btn.textContent = 'Ascultă secvența'; btn.setAttribute('aria-pressed', 'false'); } });
      btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true'); m.start();
    } }, 'Ascultă secvența');
    S.onLeave(() => { if (m) m.stop(); });
    return h('div.stage', bars, h('div.row', btn, h('span.small.muted', '8 măsuri · ~84 BPM · motiv original')), h('div.small.muted', 'Urmărește cum se schimbă vocala, apar ritmurile și toot-ul. Apoi încearcă să o reproduci pe tabul „Cântă”.'));
  }

  /* ---------- antrenament ---------- */
  function ScoreLine(key) { const b = h('b', String(S.store.get(key, 0))); return { el: h('span.small.muted', 'Record: ', b), upd(v) { if (v > S.store.get(key, 0)) { S.store.set(key, v); b.textContent = v; } } }; }

  function precisionGame() {
    const KEY = 'didgeridoo.precBest', sc = ScoreLine(KEY);
    let m = null, beats = [], taps = [], bpm = 80, count = 0, finished = false;
    const out = h('div', { 'aria-live': 'polite', style: { minHeight: '3em' } }, 'Ascultă 4 bătăi de pregătire, apoi lovește cu „du” (buton, sau tasta U) exact pe 16 bătăi.');
    const dots = h('div.didg-bars', ...Array.from({ length: 8 }, () => h('span', '·')));
    const hitBtn = h('button.didg-pad', { type: 'button', 'aria-label': 'Lovește' }, 'Lovește (U sau Spațiu)');
    const doTap = () => { if (!m || !m.running) return; const t = A.now() - (A.ctx().outputLatency || 0); taps.push(t); tongueSound('du', A.now(), 70); hitBtn.classList.add('on'); setTimeout(() => hitBtn.classList.remove('on'), 90); };
    hitBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); doTap(); });
    const onKey = (e) => { if (typing(e) || e.repeat) return; if (e.key === ' ' || e.key.toLowerCase() === 'u') { e.preventDefault(); doTap(); } };
    document.addEventListener('keydown', onKey); S.onLeave(() => document.removeEventListener('keydown', onKey));
    const bpmIn = h('input', { type: 'range', min: 60, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +bpmIn.value; lbl.textContent = bpm + ' BPM'; } });
    const lbl = h('b', bpm + ' BPM');
    function result() {
      const spb = 60 / bpm, sc16 = beats.slice(4, 20); let pts = 0, hits = 0, sum = 0;
      sc16.forEach((bt) => { let best = null; taps.forEach((t) => { const e = t - bt; if (Math.abs(e) < spb * 0.4 && (best == null || Math.abs(e) < Math.abs(best))) best = e; }); if (best != null) { hits++; sum += Math.abs(best); pts += Math.max(0, 1 - Math.abs(best) / 0.15); } });
      const score = Math.round(100 * pts / 16); sc.upd(score);
      out.innerHTML = 'Scor: <b>' + score + '%</b> · bătăi lovite: ' + hits + '/16' + (hits ? ' · abatere medie: ' + Math.round(1000 * sum / hits) + ' ms' : '') + (score >= 80 ? ' — foarte precis.' : ' — mai încearcă, încet.');
    }
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (m && m.running) { m.stop(); return; }
      beats = []; taps = []; count = 0; finished = false;
      m = S.metronome({ bpm, steps: 4, click: true, onSchedule(step, t) { beats.push(t); count++; },
        onStep() { const i = beats.length - 1; [...dots.children].forEach((d, k) => { d.textContent = i < 4 ? (k < i + 1 && k < 4 ? '♩' : '·') : (k === i % 8 ? '●' : '·'); }); if (beats.length >= 20 + 1 && !finished) { finished = true; m.stop(); later(result, 500); } },
        onStop() { btn.textContent = 'Start (4 + 16 bătăi)'; } });
      out.textContent = 'Pregătire…'; btn.textContent = 'Oprește'; m.start();
    } }, 'Start (4 + 16 bătăi)');
    S.onLeave(() => { if (m) m.stop(); });
    return h('div.card', h('h3', 'Precizie față de metronom'), h('p.muted', 'Lovitura scurtă „du” pe fiecare bătaie; ritmul pe limbă trebuie să fie exact, ca drona să poarte ritmul.'),
      h('div.stage', dots, hitBtn, h('label.field', 'Tempo ', lbl, bpmIn), h('div.row', btn, sc.el), out));
  }

  function earVowel() {
    const KEY = 'didgeridoo.earVowel', sc = ScoreLine(KEY);
    let ans = 0, streak = 0, locked = false, V = null;
    const msg = h('div', { 'aria-live': 'polite', style: { minHeight: '1.6em' } });
    const opts = h('div.didg-opts');
    function play() {
      if (V) { V.destroy(); V = null; }
      V = Voice(fOfL(DEF_L)); V.setVowel(ans / 2); V.hold(true); const v = V;
      later(() => { v.hold(false); later(() => v.destroy(), 400); }, 2200);
    }
    function next() { ans = Math.floor(Math.random() * 3); locked = false; msg.textContent = 'Ascultă și alege vocala.'; msg.className = ''; play(); }
    ['„ooo”', '„aaa”', '„eee”'].forEach((n, i) => opts.append(h('button.btn', { type: 'button', onclick: () => {
      if (locked) return; locked = true;
      if (i === ans) { streak++; sc.upd(streak); msg.textContent = 'Corect! Serie: ' + streak; msg.className = 'good'; } else { streak = 0; msg.textContent = 'Era ' + VOW_NAME[ans] + '. Serie resetată.'; msg.className = 'bad'; }
      later(next, 1100);
    } }, n)));
    S.onLeave(() => { if (V) V.destroy(); });
    return h('div.card', h('h3', 'Ce vocală aud?'), h('p.muted', '„ooo” sună mai surd și rotund, „aaa” mai deschis, „eee” mai strălucitor și mai nazal. Cea mai lungă serie corectă se salvează.'),
      h('div.stage', opts, h('div.row', h('button.btn.primary', { type: 'button', onclick: () => (ans == null || !msg.textContent ? next() : play()) }, 'Ascultă / repetă'), sc.el), msg));
  }

  function earRhythm() {
    const KEY = 'didgeridoo.earRhythm', sc = ScoreLine(KEY);
    let target = null, choices = [], streak = 0, locked = true, V = null, m = null;
    const msg = h('div', { 'aria-live': 'polite', style: { minHeight: '1.6em' } }, 'Apasă „Ascultă ritmul”.');
    const opts = h('div.didg-opts');
    function play() {
      if (!target) return; if (m) m.stop();
      V = Voice(fOfL(DEF_L)); V.hold(true); let n = 0, v = V;
      m = S.metronome({ bpm: 90, steps: 8, stepsPerBeat: 2, click: false, onSchedule(step, t) { if (n >= 16) return; const k = target.seq[step]; if (k) v.tongue(k, t); n++; if (n === 16) v.hold(false, t + 0.4); },
        onStep() { if (n >= 16 && m) { const mm = m; later(() => { mm.stop(); }, 600); } }, onStop() { later(() => v.destroy(), 500); } });
      m.start();
    }
    function build() {
      target = PATS[Math.floor(Math.random() * PATS.length)];
      const others = PATS.filter((p) => p !== target).sort(() => Math.random() - 0.5).slice(0, 2); choices = [target, ...others].sort(() => Math.random() - 0.5);
      opts.replaceChildren(...choices.map((p) => h('button.btn', { type: 'button', onclick: () => {
        if (locked) return; locked = true;
        if (p === target) { streak++; sc.upd(streak); msg.textContent = 'Corect! Serie: ' + streak; msg.className = 'good'; } else { streak = 0; msg.textContent = 'Era „' + target.name + '” (' + target.steps.replace(/\./g, '·') + ').'; msg.className = 'bad'; }
      } }, p.name)));
      locked = false; msg.className = ''; msg.textContent = 'Care tipar este?'; play();
    }
    S.onLeave(() => { if (m) m.stop(); });
    return h('div.card', h('h3', 'Care este ritmul?'), h('p.muted', 'Se aude un tipar de 8 pași de două ori; alege numele lui dintre trei variante.'),
      h('div.stage', opts, h('div.row', h('button.btn.primary', { type: 'button', onclick: () => (target && !locked ? play() : build()) }, target && !locked ? 'Repetă' : 'Ascultă ritmul'), sc.el), msg));
  }

  /* ---------- tab Referințe ---------- */
  function refsTab(el) {
    let L = DEF_L, V = null;
    const rows = [1.2, 1.3, 1.4, 1.5, 1.6].map((l) => { const f = fOfL(l), n = noteOf(f); return h('tr', h('td', fmtL(l)), h('td', fmtHz(f)), h('td', n.ro + ' (' + n.en + ')' + (n.cents ? ', ' + (n.cents > 0 ? '+' : '−') + Math.abs(n.cents) + '¢' : ''))); });
    const out = h('p', { 'aria-live': 'polite' });
    const f12 = (f) => f * 3;
    function upd() { const f = fOfL(L), n = noteOf(f), n3 = noteOf(f12(f)); out.innerHTML = 'Lungime <b>' + fmtL(L) + '</b> → fundamental ≈ <b>' + fmtHz(f) + '</b> (≈ ' + n.ro + ' / ' + n.en + '), primul overtone („toot”) ≈ <b>' + fmtHz(f12(f)) + '</b> (≈ ' + n3.ro + ' / ' + n3.en + '). <span class="muted">Aproximativ.</span>'; }
    const range = h('input', { type: 'range', min: 0.9, max: 2.0, step: 0.05, value: L, 'aria-label': 'Lungimea tubului', oninput: () => { L = +range.value; upd(); if (V && !V.dead) V.setF0(fOfL(L)); } });
    const lbl = h('span');
    const play = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (V && !V.dead && V.holding) { V.hold(false); play.setAttribute('aria-pressed', 'false'); play.textContent = 'Ascultă fundamentala'; return; } if (V) V.destroy(); V = Voice(fOfL(L)); V.hold(true); play.setAttribute('aria-pressed', 'true'); play.textContent = 'Oprește'; } }, 'Ascultă fundamentala');
    const tootBtn = h('button.btn', { type: 'button', onclick: () => { if (!V || V.dead) { V = Voice(fOfL(L)); } V.toot(true); later(() => V && V.toot(false), 900); } }, 'Ascultă overtone-ul');
    upd();
    el.append(h('div.grid',
      h('div.card', h('h3', 'Lungime → ton fundamental (aproximativ)'),
        h('p.muted', 'Model fizic simplu: tub cilindric deschis la un capăt și „închis” de buze la celălalt, f ≈ c / (4·L), cu c ≈ 343 m/s (aer la ~20 °C). Primul overtone al acestui model este la ≈ 3·f (o octavă + o cvintă, a 12-a).'),
        h('div.scroll-x', h('table.didg-tab', h('thead', h('tr', h('th', 'Lungime'), h('th', 'f ≈ 343/(4·L)'), h('th', 'Notă apropiată'))), h('tbody', ...rows))),
        h('p.small.muted', 'Instrumentele reale au interior conic/neregulat, deschidere în clopot și buze moi, deci tonul real diferă de formulă (adesea e mai înalt); trateaz-o ca ordin de mărime. Tonurile se numesc „aproximativ”.')),
      h('div.card', h('h3', 'Calculează pentru altă lungime'), h('label.field', 'Lungime', range), out, h('div.row', play, tootBtn)),
      h('div.card', h('h3', 'Vocale și formanți (orientativ)'),
        h('div.scroll-x', h('table.didg-tab', h('thead', h('tr', h('th', 'Vocală'), h('th', 'F1 ≈'), h('th', 'F2 ≈'), h('th', 'Cum sună'))),
          h('tbody', h('tr', h('td', '„ooo”'), h('td', '330 Hz'), h('td', '800 Hz'), h('td', 'rotund, surd')), h('tr', h('td', '„aaa”'), h('td', '700 Hz'), h('td', '1200 Hz'), h('td', 'deschis, plin')), h('tr', h('td', '„eee”'), h('td', '450 Hz'), h('td', '2000 Hz'), h('td', 'strălucitor, nazal'))))),
        h('p.small.muted', 'Valorile sunt medii aproximative pentru voce vorbită; în aplicație sunt folosite pentru filtre trece-bandă mobile.')),
      h('div.card', h('h3', 'Mic glosar'), h('div.prose', { html: '<ul><li><b>Dronă</b> – sunetul grav, continuu, al tubului.</li><li><b>Overtone / „toot”</b> – sunet mai înalt, scurt, obținut din armonica următoare a tubului.</li><li><b>Respirație circulară</b> – inspir pe nas în timp ce obrajii mențin sunetul.</li><li><b>Formant</b> – zonă de frecvențe amplificată de forma gurii; schimbă vocala.</li><li><b>Yidaki</b> – numele folosit de comunitatea Yolŋu din nord-estul Arnhem Land; alte comunități folosesc alte nume.</li></ul>' })),
      h('div.card', h('h3', 'Respect'), h('p', 'Aplicația te învață tehnica sunetului, nu repertoriul. Pentru muzică și context, caută artiști și învățători aborigeni, iar când cumperi un instrument, alege meșteri sau surse care îi sprijină corect.'))));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'respect', title: 'Ce este didgeridoo-ul și respectul cultural', level: 1, minutes: 6,
      html: '<p>Didgeridoo-ul este un instrument de suflat din nordul Australiei, legat de comunități aborigene și de o tradiție veche. Pentru anumite comunități are un rol cultural și ceremonial. Numele „didgeridoo” este considerat un nume venit din afară; comunitățile au propriile denumiri, de exemplu <b>yidaki</b> la Yolŋu.</p><ul><li>Ascultă artiști aborigeni înainte și în timp ce înveți.</li><li>În unele comunități există reguli despre cine îl cântă și în ce context; informează-te din surse aborigene și respectă-le.</li><li>Nu-l trata ca pe o jucărie sau un decor; dacă vrei un instrument, caută meșteri și surse care sprijină comunitățile.</li><li>Această aplicație învață tehnica sunetului (buze, respirație, vocale), nu repertoriul tradițional.</li></ul><p class="note">Faptele culturale detaliate le afli de la oamenii care țin tradiția. Aici rămânem la ce se poate spune cu certitudine.</p>',
      demo(el) {
        const items = ['Voi asculta artiști aborigeni, nu doar tutoriale.', 'Voi învăța numele și contextul instrumentului, nu doar tehnica.', 'Voi cere sfatul unui învățător când nu sunt sigur de un aspect cultural.'];
        el.append(h('div.card', h('h3', 'Angajamentul meu'), ...items.map((t, i) => { const k = 'didgeridoo.pledge' + i; const cb = h('input', { type: 'checkbox', id: 'didg-pl' + i, checked: S.store.get(k, false), onchange: () => S.store.set(k, cb.checked) }); return h('div.didg-chk', cb, h('label', { for: 'didg-pl' + i }, t)); })));
      } },
    { id: 'anatomie', title: 'Anatomia unui didgeridoo și alegerea lungimii', level: 1, minutes: 7,
      html: '<p>Un didgeridoo este un tub lung, de obicei <b>1,2–1,6 m</b>, cu un capăt îngust (piesa de buze) și unul larg (clopotul). Tradițional se face din lemn scobit (de exemplu eucalipt scobit natural de termite); există și variante moderne din PVC sau bambus.</p><ul><li><b>Mai lung = mai grav</b>; mai scurt = mai înalt.</li><li>Piesa de buze trebuie să fie netedă; deseori se folosește ceară pentru confort.</li><li>Pentru început alege un tub de ~1,3–1,5 m, ușor de ținut, cu piesa de buze confortabilă.</li></ul><p>Modelul simplu <b>f ≈ 343 / (4·L)</b> dă ordinul de mărime al fundamentalei (aproximativ); instrumentele reale diferă.</p>',
      demo(el) { el.append(Play({ vowel: false, voice: false, toot: false, tongue: false }).el); } },
    { id: 'buze', title: 'Relaxarea buzelor și primul buzz', level: 1, minutes: 8,
      html: '<p>Sunetul pornește de la vibrația buzelor, ca la „pfff” sau ca atunci când imiți un motor. Spre deosebire de trompetă, buzele sunt <b>mult mai relaxate și mai moi</b>.</p><ol><li>Fără instrument: lasă maxilarul liber și suflă „brrr” cu buzele moi.</li><li>Încearcă să cobori tonul buzz-ului până devine grav.</li><li>Apoi lipește piesa de buze pe buze, fără să strângi; buzele stau înăuntrul cercului.</li><li>Dacă sunetul e ascuțit și subțire, buzele sunt prea încordate.</li></ol><p class="note">Un tub de carton sau PVC de ~1 m e bun pentru antrenament.</p>',
      demo(el) {
        const mk = (label, f, cut, q) => h('button.btn', { type: 'button', onclick: () => { A.tone(f, { type: 'sawtooth', dur: 1.6, gain: 0.22, attack: 0.04, release: 0.1, cutoff: cut, q: q || 1, vibrato: { rate: 24, depth: 14, delay: 0 } }); } }, label);
        el.append(h('div.card', h('h3', 'Cum sună un buzz'), h('div.didg-opts', mk('Prea încordat (ascuțit)', 330, 3200, 3), mk('Mijlociu', 140, 1400), mk('Relaxat (grav, moale)', 62, 650)), h('p.small.muted', 'Ținta este tipul „relaxat”. Sunete orientative, nu înregistrări reale.')));
      } },
    { id: 'drona', title: 'Dronă constantă', level: 1, minutes: 8,
      html: '<p>Prima țintă reală: o <b>dronă stabilă</b>, de aceeași tărie și același ton, câteva secunde la rând. Nu forța; un flux mic și constant de aer bate unul mare și neregulat.</p><ul><li>Începe cu 5 secunde; urcă treptat.</li><li>Observă cum buzele „plutesc”; dacă tonul sare, relaxează-te.</li><li>Pauze scurte între încercări.</li></ul><p>Mai jos simulezi exercițiul: ține apăsat cât poți fără să te oprești; cronometrul arată durata, iar recordul se salvează.</p>',
      demo(el) { el.append(Play({ length: false, vowel: false, voice: false, toot: false, tongue: false, meter: 'didgeridoo.holdBest' }).el); } },
    { id: 'nas', title: 'Respirația nazală', level: 1, minutes: 7,
      html: '<p>Pentru respirația circulară trebuie să poți <b>inspira pe nas</b> fără să te gândești. Antrenează-te fără instrument.</p><ul><li>Inspiră 4 secunde pe nas, expiră 6 secunde pe gură, ca un buzz lung.</li><li>Umerii rămân jos; burta se mișcă ușor.</li><li>Oprește-te dacă ți se face amețeală.</li></ul>',
      demo(el) { el.append(Pacer(4, 6)); } },
    { id: 'circular', title: 'Respirația circulară în 4 pași', level: 2, minutes: 12,
      html: '<p>Respirația circulară permite un sunet fără întreruperi. Pașii, simplificat:</p><ol><li><b>Suflă din plămâni</b> – buzz stabil.</li><li><b>Umflă obrajii</b> – încă sufli, obrajii se umplu.</li><li><b>Strânge obrajii și inspiră pe nas</b> – aerul din obraji ține sunetul.</li><li><b>Înapoi pe plămâni</b> – închizi calea spre nas și reiei suflul.</li></ol><p>Se exersează lent, adesea întâi cu apă și un pai, și cu un profesor. Jocul de mai jos antrenează <b>sincronizarea pașilor</b>, nu respirația reală.</p>',
      demo(el) { el.append(Breath({ cycles: 3, pd: 1.6 })); } },
    { id: 'vocale', title: 'Vocale și formanți', level: 2, minutes: 10,
      html: '<p>Fără să schimbi tonul, poți schimba <b>timbrul</b> mișcând limba și gura ca pentru „ooo – aaa – eee”. Asta mută formanții: zone de frecvențe amplificate de cavitatea gurii.</p><ul><li>„ooo” – gura rotunjită, sunet surd.</li><li>„aaa” – gura deschisă, sunet plin.</li><li>„eee” – limba sus, sunet strălucitor, nazal.</li></ul><p>Mișcă cursorul: filtrul din sinteză urmărește vocala. Adaugă puțină <b>voce în tub</b> pentru un timbru mai aspru.</p>',
      demo(el) { el.append(Play({ length: false, toot: false, tongue: false }).el); } },
    { id: 'toot', title: 'Toot-ul (overtone)', level: 2, minutes: 10,
      html: '<p>„Toot-ul” este un sunet mai înalt, scurt și accentuat, care sare peste drona de bază. În model, e cam o octavă + cvintă (a 12-a) mai sus. Cum îl abordezi, simplificat: buze puțin mai strânse, mai multă presiune, limba spre vârful gurii pentru un atac scurt, ca în „tu!”. Tehnica diferă de la om la om; folosește-o cu un profesor.</p><p>Ține apăsat butonul „Toot” (sau <kbd>T</kbd>): drona se retrage, apare tonul înalt cu atac ascuțit.</p>',
      demo(el) { el.append(Play({ length: false, vowel: false, voice: false, tongue: false }).el); } },
    { id: 'limba', title: 'Ritmuri pe limbă (dig-a-ri-du)', level: 2, minutes: 10,
      html: '<p>Drona poate avea ritm dacă lovești scurt cu limba. Silabele (simplificat): <b>dig</b> (clar), <b>a</b> (deschis), <b>ri</b> (două lovituri rapide), <b>du</b> (grav, mai plin).</p><ul><li>Fiecare silabă e o lovitură scurtă; drona nu se oprește.</li><li>Începe încet, doar „du . du .”.</li><li>Apoi „dig a ri du” în șir.</li></ul>',
      demo(el) { el.append(Play({ length: false, vowel: false, voice: false, toot: false }).el); } },
    { id: 'combinat', title: 'Ritmul împreună cu drona', level: 3, minutes: 12,
      html: '<p>Acum unești totul: drona continuă, iar limba desenează un tipar de 8 pași. Alege un tipar, pornește metronomul și ascultă. Apoi încearcă să-l repeți pe tabul „Cântă”.</p><ul><li>Începe la ~60 BPM.</li><li>Accentele sunt la „du”.</li><li>Dacă te pierzi, revino la „puls de bază”.</li></ul>',
      demo(el) { el.append(PatternPlayer({ bpm: 70 })); } },
    { id: 'secventa', title: 'O secvență originală', level: 3, minutes: 12,
      html: '<p>Un motiv scurt compus pentru această aplicație: 8 măsuri care combină vocalele, ritmurile și toot-ul. Ascult-o, apoi reproduc-o pe tabul „Cântă”. Nu este o piesă tradițională.</p><ol><li>Măsurile 1–2: dronă simplă, „ooo” apoi „aaa”.</li><li>3–4: apare ritmul.</li><li>5: toot.</li><li>6–7: galop și val.</li><li>8: liniștire.</li></ol>',
      demo(el) { el.append(Sequence()); } },
  ];

  /* ---------- înregistrare ---------- */
  S.register({
    id: 'didgeridoo',
    name: 'Didgeridoo',
    family: 'Suflători',
    tagline: 'Dronă adâncă, vocale și respirație circulară.',
    intro: 'Instrument de suflat din nordul Australiei, cu un rol cultural pentru comunități aborigene. Înveți tehnica sunetului: buze relaxate, dronă, vocale, toot și ritmuri pe limbă, cu respect pentru context.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render(el) {
        el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Ține apăsat butonul mare pentru dronă. Mișcă cursorul vocalei, apasă „Toot” și lovește silabele cu limba.'));
        el.append(Play({ meter: 'didgeridoo.holdBest' }).el);
      } },
      { id: 'respiratie', label: 'Respirație circulară', render(el) {
        el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Antrenor de sincronizare în 4 faze. Apasă „Schimbă pasul” (sau Spațiu) exact când trece de la o fază la alta. Scorul măsoară constanța ta, nu respirația reală.'));
        el.append(Breath({ cycles: 4, pd: 1.2 }));
      } },
      { id: 'ritmuri', label: 'Ritmuri', render(el) {
        el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Opt tipare originale, simplificate, cu „dig-a-ri-du”. Alege unul, pornește-l cu dronă și ascultă-l, apoi repetă-l în tabul „Cântă”.'));
        el.append(PatternPlayer({ bpm: 80 }));
      } },
      { id: 'antrenament', label: 'Antrenament', render(el) { el.append(h('div.grid', precisionGame(), earVowel(), earRhythm())); } },
      { id: 'referinte', label: 'Referințe', render: refsTab },
    ],
  });
})();
