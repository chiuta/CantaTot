/* SPDX-License-Identifier: Apache-2.0 */
/* Trombon tenor (Si♭, scris în Do, cheia Fa). Toate notele se calculează din model: poziție (1–7) + armonică (1–8). */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= model ================= */
  const BASE = M.midi('Bb1');                       // fundamentala poziției 1 (nota pedală)
  // armonica k -> semitonuri peste fundamentală (temperat); armonica 7 e din natură cu ~31 de cenți mai jos
  const HARM = [null, 0, 12, 19, 24, 28, 31, 34, 36];
  const H7_FLAT = 31;
  const RO = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const LET = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const DIA = [[0, 0], [1, 1], [1, 0], [2, 1], [2, 0], [3, 0], [4, 1], [4, 0], [5, 1], [5, 0], [6, 1], [6, 0]]; // [literă, bemol]
  const pc = (m) => ((m % 12) + 12) % 12, oct = (m) => Math.floor(m / 12) - 1;
  const ro = (m) => RO[pc(m)];
  const roO = (m) => RO[pc(m)] + oct(m);
  const intl = (m) => LET[pc(m)] + oct(m);
  const both = (m) => ro(m) + ' (' + intl(m) + ')';
  const noteAt = (p, k) => BASE + HARM[k] - (p - 1);                 // nota (MIDI) pentru poziția p, armonica k
  const centsAt = (s, k) => (BASE + HARM[k] - s) * 100 - (k === 7 ? H7_FLAT : 0); // s = semitonuri coborâte de culisă (continuu)
  const hz = (cents) => 440 * Math.pow(2, (cents - 6900) / 1200);
  const hzM = (m) => hz(m * 100);
  const ext = (s) => (Math.pow(2, s / 12) - 1) / (Math.SQRT2 - 1);   // cât e trasă culisa (0..1); pozițiile se răresc spre capăt
  const unext = (f) => 12 * Math.log2(1 + Math.max(0, Math.min(1, f)) * (Math.SQRT2 - 1));
  const TUBE_CM = 274;                                               // lungimea aproximativă a tubului în Si♭
  const cmAt = (p) => Math.round(TUBE_CM * (Math.pow(2, (p - 1) / 12) - 1) / 2);

  // toate felurile de a cânta nota m: [{p, k}], cea mai apropiată poziție prima; armonica 7 la sfârșit
  function ways(m) {
    const out = [];
    for (let k = 1; k <= 8; k++) { const p = BASE + HARM[k] - m + 1; if (p >= 1 && p <= 7 && !(k === 7 && p === 1)) out.push({ p, k }); }
    return out.sort((a, b) => (a.k === 7) - (b.k === 7) || a.p - b.p);
  }
  const primary = (m) => ways(m)[0];
  const posLabel = (w) => (w.k === 7 ? '♯' + w.p : String(w.p));
  const LOW = M.midi('E2'), HIGH = M.midi('Bb4');

  /* ================= curățenie (timere, sunete, listeneri) ================= */
  const fns = [];
  function cleanup() { while (fns.length) { try { fns.pop()(); } catch (e) { console.error(e); } } }
  function onClean(fn) { fns.push(fn); S.onLeave(cleanup); }
  function later(fn, ms) { const id = setTimeout(fn, ms); onClean(() => clearTimeout(id)); return id; }

  /* ================= sunet de alamă ================= */
  const live = new Set();
  // o = {when, dur (null = ține), gain, attack, slides: [[tStart, tEnd, hz]]}
  function brass(f, o) {
    o = o || {};
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime);
    const osc = c.createOscillator(), osc2 = c.createOscillator(), flt = c.createBiquadFilter(), env = c.createGain(), mix = c.createGain();
    osc.type = 'sawtooth'; osc2.type = 'sawtooth'; osc2.detune.value = 5;
    osc.frequency.setValueAtTime(f, t); osc2.frequency.setValueAtTime(f, t);
    mix.gain.value = 0.5;
    const att = o.attack == null ? 0.035 : o.attack, peak = o.gain == null ? 0.2 : o.gain;
    const open = (x) => Math.min(5200, x * 5 + 500);
    flt.type = 'lowpass'; flt.Q.value = 1.1;
    flt.frequency.setValueAtTime(Math.max(180, f * 1.1), t);                     // filtrul se deschide la atac…
    flt.frequency.exponentialRampToValueAtTime(open(f) * 1.25, t + att + 0.04);
    flt.frequency.setTargetAtTime(open(f) * 0.8, t + att + 0.05, 0.12);          // …și se așază
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak, t + att); env.gain.setTargetAtTime(peak * 0.85, t + att, 0.15);
    (o.slides || []).forEach((sl) => {
      [osc, osc2].forEach((x) => { x.frequency.setValueAtTime(sl[3] || f, t + sl[0]); x.frequency.exponentialRampToValueAtTime(sl[2], t + sl[1]); });
    });
    osc.connect(mix); osc2.connect(mix); mix.connect(flt); flt.connect(env); env.connect(A.out);
    osc.start(t); osc2.start(t);
    let stopped = false;
    const v = {
      stop(at) {
        if (stopped) return; stopped = true; live.delete(v);
        const s = Math.max(at || c.currentTime, c.currentTime);
        env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, 0.03);
        osc.stop(s + 0.3); osc2.stop(s + 0.3);
      },
      setFreq(x, glide) {
        const n = c.currentTime, g = glide || 0.012;
        osc.frequency.setTargetAtTime(x, n, g); osc2.frequency.setTargetAtTime(x, n, g);
        flt.frequency.cancelScheduledValues(n); flt.frequency.setTargetAtTime(open(x) * 0.8, n, 0.05);
      },
    };
    live.add(v);
    if (o.dur != null) { const end = t + o.dur; env.gain.setTargetAtTime(0, end, 0.03); osc.stop(end + 0.3); osc2.stop(end + 0.3); osc.onended = () => live.delete(v); }
    onClean(stopAll);
    return v;
  }
  function stopAll() { [...live].forEach((v) => v.stop()); live.clear(); }
  const playNote = (m, dur, when) => brass(hzM(m), { dur: dur || 0.9, when });
  const playWay = (p, k, dur) => brass(hz(centsAt(p - 1, k)), { dur: dur || 0.9 });

  /* ================= CSS ================= */
  if (!document.getElementById('trombon-style')) {
    document.head.append(h('style', { id: 'trombon-style', html: `
.trombon-svg{display:block;width:100%;height:auto;max-width:920px;margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none}
.trombon-svg.trombon-drag{cursor:ew-resize}
.trombon-svg text{font:700 24px var(--font-body);fill:#9db0aa;text-anchor:middle}
.trombon-svg .trombon-mk line{stroke:#55695f;stroke-width:2;stroke-dasharray:4 4}
.trombon-svg .trombon-mk .trombon-cur text{fill:#e0a443}
.trombon-svg .trombon-mk .trombon-cur line{stroke:#e0a443;stroke-dasharray:none}
.trombon-spot{fill:none;stroke:#fff;stroke-width:4;opacity:0}
.trombon-spot.trombon-show{opacity:1}
.trombon-read{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 18px;align-items:center}
.trombon-big{font:800 2.4rem/1 var(--font-display);min-width:3.4em;color:#f6d58f}
.trombon-big small{font:600 .95rem var(--font-body);color:#9db0aa;margin-left:8px}
.trombon-meter{position:relative;height:16px;border-radius:8px;background:#1d2b28;border:1px solid #33443f}
.trombon-meter::before{content:"";position:absolute;left:50%;top:-4px;bottom:-4px;width:2px;background:#9db0aa;margin-left:-1px}
.trombon-meter::after{content:"";position:absolute;left:45%;right:45%;top:0;bottom:0;background:rgba(95,195,145,.28)}
.trombon-needle{position:absolute;top:-3px;width:8px;height:20px;border-radius:4px;background:#e0a443;margin-left:-4px;left:50%;z-index:1}
.trombon-needle.trombon-ok{background:#5fc391}
.trombon-seg{display:flex;gap:4px;width:100%;max-width:620px}
.trombon-seg .btn{flex:1 1 0;min-width:0;padding:4px 0;min-height:44px;text-align:center}
.trombon-seg .btn small{display:block;font-weight:500;font-size:.68rem;opacity:.8;white-space:nowrap}
.trombon-blow{min-height:56px;min-width:150px;font-size:1.05rem;touch-action:none;user-select:none;-webkit-user-select:none}
.trombon-lbl{font-size:.8rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#9db0aa}
.trombon-staff{color:var(--ink);display:block;max-width:100%;height:auto}
.trombon-staff .trombon-l{stroke:currentColor;stroke-width:1;fill:none}
.trombon-staff .trombon-n{fill:currentColor;stroke:currentColor}
.trombon-staff .trombon-n text{stroke:none}
.trombon-staff .trombon-n.trombon-on{fill:var(--brass);stroke:var(--brass)}
.trombon-staff .trombon-n[data-click]{cursor:pointer}
.trombon-staff .trombon-lab{font:700 13px var(--font-body);fill:var(--brass);stroke:none;text-anchor:middle}
.trombon-staff .trombon-nm{font:600 10px var(--font-body);fill:var(--muted);stroke:none;text-anchor:middle}
.trombon-rows{display:flex;flex-direction:column;gap:6px;min-width:0}
.trombon-pips{display:flex;gap:4px}
.trombon-pips i{width:30px;height:30px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;font:700 .85rem var(--font-body);font-style:normal;color:var(--muted)}
.trombon-pips i.trombon-on{background:var(--brass);border-color:var(--brass);color:var(--surface)}
.trombon-mx{border-collapse:separate;border-spacing:3px;width:100%;max-width:760px;table-layout:fixed}
.trombon-mx th{font:700 .78rem var(--font-body);color:var(--muted);padding:2px}
.trombon-mx th:first-child{width:30px}
.trombon-mx td{padding:0}
.trombon-mx button{width:100%;min-height:42px;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:7px;font:700 .8rem/1.15 var(--font-body);cursor:pointer;padding:2px 0}
.trombon-mx button small{display:block;font-weight:500;font-size:.66rem;color:var(--muted)}
.trombon-mx button:hover{border-color:var(--ink)}
.trombon-mx button.trombon-main{background:var(--brass-soft);border-color:var(--brass)}
.trombon-mx button.trombon-h7{opacity:.6;border-style:dashed}
.trombon-mx button.trombon-on{background:var(--ink);color:var(--surface)}
.trombon-mx button.trombon-on small{color:var(--surface)}
.trombon-tbl{border-collapse:collapse;width:100%;max-width:620px;font-size:.95rem}
.trombon-tbl th,.trombon-tbl td{border-bottom:1px solid var(--line);padding:5px 10px 5px 0;text-align:left}
.trombon-tbl .btn{min-height:36px;padding:4px 12px}
.trombon-posn{font:800 1.15rem var(--font-display);color:var(--brass)}
.trombon-q{font:800 2.2rem/1.1 var(--font-display)}
.trombon-ans{display:flex;gap:6px;flex-wrap:wrap}
.trombon-ans .btn{flex:1 1 44px;min-height:48px;font-size:1.05rem;padding:4px 6px}
.trombon-ans .btn.trombon-right{background:var(--good);border-color:var(--good);color:var(--surface)}
.trombon-ans .btn.trombon-wrong{background:var(--bad);border-color:var(--bad);color:var(--surface)}
.trombon-breath{height:26px;border-radius:13px;background:#1d2b28;border:1px solid #33443f;overflow:hidden}
.trombon-breath i{display:block;height:100%;width:0;background:#e0a443;border-radius:13px}
.trombon-count{font:800 2rem/1 var(--font-display);color:#f6d58f}
.trombon-parts{display:flex;flex-wrap:wrap;gap:6px}
.trombon-parts .btn{min-height:40px;padding:6px 10px;font-size:.9rem}
` }));
  }

  /* ================= desenul trombonului ================= */
  const X0 = 150, TRAVEL = 300, VBW = 790;
  const markX = (p) => X0 + ext(p - 1) * TRAVEL;
  function hornSVG(marks) {
    let mk = '';
    for (let p = 1; p <= 7; p++) { const x = markX(p).toFixed(1); mk += `<g data-p="${p}"><line x1="${x}" y1="176" x2="${x}" y2="192"/><text x="${x}" y="216">${p}</text></g>`; }
    return `<svg class="trombon-svg" viewBox="0 0 ${VBW} 222" role="img" aria-label="Trombon văzut din lateral: muștiucul în stânga, culisa se trage spre dreapta, pozițiile 1–7 marcate dedesubt.">
<g class="trombon-mk"${marks ? '' : ' style="display:none"'}>${mk}</g>
<path d="M128 165 H60 A47.5 47.5 0 0 1 60 70 H190" fill="none" stroke="#c98f2f" stroke-width="7"/>
<path d="M188 66.5 C228 65 244 50 262 24 L262 116 C244 90 228 75 188 73.5 Z" fill="#e0a443"/>
<line x1="262" y1="24" x2="262" y2="116" stroke="#f6d58f" stroke-width="4" stroke-linecap="round"/>
<line x1="76" y1="70" x2="76" y2="165" stroke="#a87a2a" stroke-width="4"/>
<path d="M128 125 H458 M128 165 H458" fill="none" stroke="#cfd6d1" stroke-width="5"/>
<path d="M92 115 L104 121 L130 123 L130 127 L104 129 L92 135 Z" fill="#d9e2dd"/>
<g class="trombon-slide">
<path d="M144 125 H462 A20 20 0 0 1 462 165 H144" fill="none" stroke="#e0a443" stroke-width="9" stroke-linecap="round"/>
<line x1="150" y1="125" x2="150" y2="165" stroke="#f6d58f" stroke-width="7"/>
<circle cx="150" cy="145" r="10" fill="#f6d58f" stroke="#14201e" stroke-width="2"/>
<path d="M474 158 l10 12" stroke="#cfd6d1" stroke-width="4" stroke-linecap="round"/>
</g>
<circle class="trombon-spot" r="24" cx="0" cy="0"/>
</svg>`;
  }

  /* ================= culisa interactivă ================= */
  // o: {k, s, selector, ks:[...], marks, readout, keys, posButtons, blowBtn, onChange}
  function slideWidget(o) {
    o = Object.assign({ k: 3, s: 0, selector: true, ks: [1, 2, 3, 4, 5, 6, 7, 8], marks: true, readout: true, keys: false, posButtons: true, blowBtn: true }, o || {});
    let s = o.s, k = o.k, voice = null, raf = 0;
    const src = new Set();
    const horn = h('div', { html: hornSVG(o.marks) });
    const svg = horn.firstChild, slideG = svg.querySelector('.trombon-slide'), mkG = svg.querySelector('.trombon-mk');
    svg.classList.add('trombon-drag');
    const big = h('div.trombon-big'), needle = h('div.trombon-needle'), meter = h('div.trombon-meter', { 'aria-hidden': 'true' }, needle);
    const info = h('div.small.muted', { 'aria-live': 'polite' });
    const posBtns = [], kBtns = {};
    const posRow = h('div.trombon-seg', { role: 'group', 'aria-label': 'Poziții de culisă' });
    for (let p = 1; p <= 7; p++) { const b = h('button.btn', { type: 'button', 'aria-label': 'Poziția ' + p, onclick: () => api.goto(p - 1) }, String(p)); posBtns.push(b); posRow.append(b); }
    const kRow = h('div.trombon-seg', { role: 'group', 'aria-label': 'Armonica (tensiunea buzelor)' });
    o.ks.forEach((kk) => { const b = h('button.btn', { type: 'button', onclick: () => api.setK(kk) }, String(kk), h('small', '')); kBtns[kk] = b; kRow.append(b); });
    const blowB = h('button.btn.primary.trombon-blow', { type: 'button', 'aria-pressed': 'false' }, 'Suflă (ține apăsat)');
    const hold = (el, name) => {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} blow(name, true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => el.addEventListener(ev, () => blow(name, false)));
    };
    hold(blowB, 'btn');
    blowB.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.repeat) blow('enter', true); });
    blowB.addEventListener('keyup', (e) => { if (e.key === 'Enter') blow('enter', false); });
    blowB.addEventListener('blur', () => blow('enter', false));

    function blow(name, on) {
      if (on) src.add(name); else src.delete(name);
      if (src.size && !voice) { voice = brass(hz(centsAt(s, k)), { dur: null }); }
      else if (!src.size && voice) { voice.stop(); voice = null; }
      blowB.setAttribute('aria-pressed', src.size ? 'true' : 'false');
    }
    function update(glide) {
      slideG.setAttribute('transform', 'translate(' + (ext(s) * TRAVEL).toFixed(1) + ' 0)');
      const cents = centsAt(s, k), mf = cents / 100, near = Math.round(mf), dev = Math.round((mf - near) * 100);
      const np = Math.round(s), sd = Math.round((s - np) * 100);
      if (voice) voice.setFreq(hz(cents), glide);
      if (o.readout) {
        big.replaceChildren(roO(near), h('small', intl(near)));
        needle.style.left = (50 + Math.max(-50, Math.min(50, dev))) + '%';
        needle.classList.toggle('trombon-ok', Math.abs(dev) <= 5);
        let t = 'Poziția ' + (np + 1) + (Math.abs(sd) < 3 ? ', exact' : sd > 0 ? ' + ' + sd + ' cenți: culisa e prea afară' : ' − ' + (-sd) + ' cenți: culisa e prea înăuntru');
        t += ' · nota sună ' + (dev === 0 ? 'curat' : (dev > 0 ? 'cu ' + dev + ' cenți prea sus' : 'cu ' + (-dev) + ' cenți prea jos'));
        if (k === 7) t += ' (armonica 7 e joasă din natură)';
        info.textContent = t;
      }
      posBtns.forEach((b, i) => b.classList.toggle('on', Math.abs(s - i) < 0.03));
      [...mkG.children].forEach((g, i) => g.classList.toggle('trombon-cur', Math.abs(s - i) < 0.03));
      const p = Math.round(s) + 1;
      o.ks.forEach((kk) => { kBtns[kk].classList.toggle('on', kk === k); kBtns[kk].lastChild.textContent = ro(noteAt(p, kk)); kBtns[kk].setAttribute('aria-label', 'Armonica ' + kk + ': ' + ro(noteAt(p, kk))); });
      if (o.onChange) o.onChange(s, k);
    }
    const api = {
      get s() { return s; }, get k() { return k; },
      setS(v, glide) { s = Math.max(0, Math.min(6, v)); update(glide); },
      setK(v) { if (o.ks.indexOf(v) < 0 && o.selector) return; k = v; update(0.02); },
      goto(target, ms, done) {
        cancelAnimationFrame(raf);
        const from = s, t0 = performance.now(), d = ms == null ? 160 : ms;
        const step = (now) => { const f = Math.min(1, (now - t0) / d); api.setS(from + (target - from) * f); if (f < 1) raf = requestAnimationFrame(step); else if (done) done(); };
        raf = requestAnimationFrame(step);
      },
      blow, showMarks(on) { mkG.style.display = on ? '' : 'none'; },
    };
    // tragerea culisei cu degetul / mouse-ul
    let dragging = false;
    const fromEvent = (e) => { const r = svg.getBoundingClientRect(); return unext(((e.clientX - r.left) / r.width * VBW - X0) / TRAVEL); };
    svg.addEventListener('pointerdown', (e) => { e.preventDefault(); dragging = true; cancelAnimationFrame(raf); try { svg.setPointerCapture(e.pointerId); } catch (x) {} api.setS(fromEvent(e), 0.03); blow('drag', true); });
    svg.addEventListener('pointermove', (e) => { if (dragging) api.setS(fromEvent(e)); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => svg.addEventListener(ev, () => { if (dragging) { dragging = false; blow('drag', false); } }));
    if (o.keys) {
      const kd = (e) => {
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'select' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) blow('space', true); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); api.setS(s + (e.shiftKey ? 0.01 : 0.05)); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); api.setS(s - (e.shiftKey ? 0.01 : 0.05)); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const i = o.ks.indexOf(k) + (e.key === 'ArrowUp' ? 1 : -1); if (o.selector && o.ks[i]) { e.preventDefault(); api.setK(o.ks[i]); } }
        else if (e.key >= '1' && e.key <= '7') api.goto(+e.key - 1);
      };
      const ku = (e) => { if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); blow('space', false); } };
      const blur = () => blow('space', false);
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); window.addEventListener('blur', blur);
      onClean(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); });
    }
    onClean(() => { cancelAnimationFrame(raf); src.clear(); if (voice) { voice.stop(); voice = null; } });
    api.el = h('div.col', { style: { gap: '14px' } },
      o.readout && h('div.trombon-read', big, h('div.col', { style: { gap: '8px' } }, meter, info)),
      horn,
      o.posButtons && h('div.col', { style: { gap: '4px' } }, h('span.trombon-lbl', 'Poziția culisei'), posRow),
      o.nudge !== false && h('div.row', { style: { gap: '6px' } },
        h('button.btn', { type: 'button', 'aria-label': 'Culisa cu 5 cenți mai înăuntru', onclick: () => api.setS(s - 0.05) }, '← 5 cenți'),
        h('button.btn', { type: 'button', 'aria-label': 'Culisa cu 5 cenți mai afară', onclick: () => api.setS(s + 0.05) }, '5 cenți →'),
        h('span.muted.small', 'reglaj fin al culisei')),
      o.selector && h('div.col', { style: { gap: '4px' } }, h('span.trombon-lbl', 'Buzele: armonica (jos → sus)'), kRow),
      o.blowBtn && h('div.row', blowB, h('span.muted.small', o.keys ? 'Sau trage direct de culisă: sună cât o ții.' : 'Trage de culisă: sună cât o ții.')));
    update();
    return api;
  }

  /* ================= portativ în cheia Fa ================= */
  const dia = (m) => oct(m) * 7 + DIA[pc(m)][0];      // Sol2 (linia de jos) = 18
  const spOf = (d) => (d >= 4 ? 52 : d >= 2 ? 42 : d <= 0.5 ? 27 : 33);
  // items: [{m (sau null = pauză), d, label, name, i, bar}]
  function staffSVG(items, o) {
    o = o || {};
    const ds = items.filter((it) => it.m != null).map((it) => dia(it.m));
    const maxD = Math.max(26, ...ds), minD = Math.min(18, ...ds);
    const yTop = Math.max(14, (maxD - 26) * 5 + 12), yB = yTop + 40, yOf = (d) => yB - (d - 18) * 5;
    const low = Math.max(yB + (18 - minD) * 5 + 8, yB + 16);
    const labY = low + 15, nmY = labY + (o.names ? 14 : 0), H = nmY + 8;
    let x = o.clef === false ? 12 : 52, body = '';
    items.forEach((it, idx) => {
      const sp = o.sp || spOf(it.d || 1), cx = x + sp / 2, d = it.d || 1;
      let g = '';
      if (it.m == null) {
        g += `<path d="M${cx - 3} ${yB - 30} l6 8 l-5 6 l6 8 q-8 -3 -5 5" fill="none" stroke-width="2"/>`;
      } else {
        const dd = dia(it.m), y = yOf(dd), hollow = d >= 2;
        for (let l = 16; l >= dd; l -= 2) g += `<line class="trombon-l" x1="${cx - 10}" y1="${yOf(l)}" x2="${cx + 10}" y2="${yOf(l)}"/>`;
        for (let l = 28; l <= dd; l += 2) g += `<line class="trombon-l" x1="${cx - 10}" y1="${yOf(l)}" x2="${cx + 10}" y2="${yOf(l)}"/>`;
        g += `<ellipse cx="${cx}" cy="${y}" rx="5.8" ry="4.2" transform="rotate(-20 ${cx} ${y})" ${hollow ? 'fill="none" stroke-width="1.7"' : 'stroke-width="0.5"'}/>`;
        if (d < 4) {
          const up = dd < 22, sx = up ? cx + 5.2 : cx - 5.2, ey = up ? y - 29 : y + 29;
          g += `<line x1="${sx}" y1="${y}" x2="${sx}" y2="${ey}" stroke-width="1.4"/>`;
          if (d <= 0.5) g += `<path d="M${sx} ${ey} q9 ${up ? 6 : -6} 5 ${up ? 17 : -17}" fill="none" stroke-width="1.6"/>`;
        }
        if (d === 3 || d === 1.5) g += `<circle cx="${cx + 10.5}" cy="${dd % 2 ? y : y - 2.5}" r="1.6"/>`;
        if (DIA[pc(it.m)][1]) g += `<text x="${cx - 14}" y="${y + 5}" font-size="16" font-family="serif" text-anchor="middle">♭</text>`;
        if (it.label != null) g += `<text class="trombon-lab" x="${cx}" y="${labY}">${it.label}</text>`;
        if (o.names) g += `<text class="trombon-nm" x="${cx}" y="${nmY}">${ro(it.m)}</text>`;
      }
      body += `<g class="trombon-n" data-i="${it.i == null ? idx : it.i}"${o.click && it.m != null ? ' data-click="1"' : ''}>${g}</g>`;
      x += sp;
      if (it.bar) { body += `<line class="trombon-l" x1="${x + 4}" y1="${yTop}" x2="${x + 4}" y2="${yB}"/>`; x += 9; }
    });
    const W = Math.max(x + 6, o.minW || 0);
    let lines = '';
    for (let i = 0; i < 5; i++) lines += `<line class="trombon-l" x1="2" y1="${yTop + i * 10}" x2="${W - 2}" y2="${yTop + i * 10}"/>`;
    const yF = yTop + 10;
    const clef = o.clef === false ? '' : `<g class="trombon-n"><circle cx="16" cy="${yF}" r="3.6"/><path d="M16 ${yF} c0 -12 17 -13 17 2 c0 13 -10 21 -21 27" fill="none" stroke-width="2.8" stroke-linecap="round"/><circle cx="41" cy="${yF - 5}" r="1.9"/><circle cx="41" cy="${yF + 5}" r="1.9"/></g>`;
    return `<svg class="trombon-staff" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria || 'Portativ în cheia Fa'}">${lines}${clef}${body}</svg>`;
  }

  /* ================= piese ================= */
  function parse(txt) {
    return txt.split('|').map((ms) => ms.trim().split(/\s+/).map((tok) => { const a = tok.split(':'); return { m: a[0] === 'r' ? null : M.midi(a[0]), d: a[1] ? +a[1] : 1 }; }));
  }
  const SONGS = [
    { id: 'oda', title: 'Odă bucuriei', by: 'L. van Beethoven, Simfonia a 9-a (1824)', bpm: 96,
      txt: 'D3 D3 Eb3 F3 | F3 Eb3 D3 C3 | Bb2 Bb2 C3 D3 | D3:1.5 C3:.5 C3:2 | D3 D3 Eb3 F3 | F3 Eb3 D3 C3 | Bb2 Bb2 C3 D3 | C3:1.5 Bb2:.5 Bb2:2 | C3 C3 D3 Bb2 | C3 D3:.5 Eb3:.5 D3 Bb2 | C3 D3:.5 Eb3:.5 D3 C3 | Bb2 C3 F2:2 | D3 D3 Eb3 F3 | F3 Eb3 D3 C3 | Bb2 Bb2 C3 D3 | C3:1.5 Bb2:.5 Bb2:2',
      tip: 'Doar cinci note în registrul mediu, plus un Fa grav în poziția 6. Atenție la drumul lung 4 → 6 (Re → Do): mișcă repede culisa, dar suflă egal.' },
    { id: 'frate', title: 'Frère Jacques (Frate Iacob)', by: 'canon tradițional francez', bpm: 100,
      txt: 'Bb2 C3 D3 Bb2 | Bb2 C3 D3 Bb2 | D3 Eb3 F3:2 | D3 Eb3 F3:2 | F3:.5 G3:.5 F3:.5 Eb3:.5 D3 Bb2 | F3:.5 G3:.5 F3:.5 Eb3:.5 D3 Bb2 | Bb2 F2 Bb2:2 | Bb2 F2 Bb2:2',
      tip: 'Optimile din măsurile 5–6 cer limbă ușoară („da-da-da-da”) și mișcări scurte: 1 – 4 – 1 – 3.' },
    { id: 'sfintii', title: 'Când sfinții mărșăluiesc', by: 'spiritual tradițional american', bpm: 132,
      txt: 'Bb2 D3 Eb3 | F3:4 | r Bb2 D3 Eb3 | F3:4 | r Bb2 D3 Eb3 | F3:2 D3:2 | Bb2:2 D3:2 | C3:4 | r D3 D3 C3 | Bb2:3 Bb2 | D3:2 F3:2 | F3:2 Eb3:2 | Eb3:2 D3 Eb3 | F3:2 D3:2 | Bb2:2 C3:2 | Bb2:4',
      tip: 'Piesa de suflet a tromboniștilor de dixieland. Notele lungi se țin pline până la capăt; respiră în pauze.' },
  ];
  const SCALE = { id: 'gama', title: 'Gama Si♭ major', bpm: 80, txt: 'Bb2 C3 D3 Eb3 | F3 G3 A3 Bb3:2 | Bb3 A3 G3 F3 | Eb3 D3 C3 Bb2:2' };

  function songView(box, song, o) {
    o = o || {};
    const measures = parse(song.txt), flat = [];
    let beat = 0;
    measures.forEach((ms) => ms.forEach((n, j) => { n.i = flat.length; n.t = beat; beat += n.d; n.bar = j === ms.length - 1; if (n.m != null) n.label = posLabel(primary(n.m)); flat.push(n); }));
    const rows = h('div.trombon-rows');
    const pips = h('div.trombon-pips', { 'aria-hidden': 'true' });
    for (let p = 1; p <= 7; p++) pips.append(h('i', String(p)));
    const now = h('span.small.muted', { 'aria-live': 'polite' }, 'Sub fiecare notă: poziția culisei.');
    let bpm = S.store.get('trombon.bpm.' + song.id, song.bpm), playing = false, timers = [];
    const tempoL = h('span.num.small', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 50, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; tempoL.textContent = bpm + ' BPM'; S.store.set('trombon.bpm.' + song.id, bpm); } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, 'Ascultă');
    const mark = (i) => {
      rows.querySelectorAll('.trombon-on').forEach((g) => g.classList.remove('trombon-on'));
      [...pips.children].forEach((x) => x.classList.remove('trombon-on'));
      if (i < 0) return;
      const n = flat[i], g = rows.querySelector('[data-i="' + i + '"]');
      if (g) g.classList.add('trombon-on');
      if (n.m != null) { const w = primary(n.m); pips.children[w.p - 1].classList.add('trombon-on'); now.textContent = both(n.m) + ' – poziția ' + w.p; }
    };
    function stop() { playing = false; timers.forEach(clearTimeout); timers = []; stopAll(); mark(-1); btn.textContent = 'Ascultă'; }
    function play() {
      playing = true; btn.textContent = 'Oprește';
      const spb = 60 / bpm, t0 = A.now() + 0.12;
      flat.forEach((n) => {
        if (n.m != null) brass(hzM(n.m), { when: t0 + n.t * spb, dur: n.d * spb * 0.9, attack: 0.03 });
        timers.push(setTimeout(() => mark(n.i), (n.t * spb + 0.12) * 1000));
      });
      timers.push(setTimeout(stop, (beat * spb + 0.5) * 1000));
      onClean(stop);
    }
    box.append(h('div.row', btn, h('label.row.small', { style: { gap: '6px' } }, 'Tempo', range, tempoL)), h('div.row', pips, now), rows);
    // rânduri: câte măsuri încap pe lățime
    const W = Math.max(280, (rows.clientWidth || box.clientWidth || 640) - 4);
    const mw = (ms) => ms.reduce((a, n) => a + spOf(n.d), 0) + 9;
    let cur = [], w = 58, out = [];
    measures.forEach((ms) => { if (cur.length && w + mw(ms) > W) { out.push(cur); cur = []; w = 58; } cur = cur.concat(ms); w += mw(ms); });
    if (cur.length) out.push(cur);
    out.forEach((r) => rows.append(h('div', { html: staffSVG(r, { names: o.names, click: true, aria: song.title + ', portativ cu pozițiile culisei' }) })));
    rows.addEventListener('click', (e) => { const g = e.target.closest('[data-click]'); if (!g || playing) return; const n = flat[+g.dataset.i]; mark(n.i); playNote(n.m, 0.8); });
  }

  /* ================= lecții ================= */
  const posTable = () => {
    const ref = ['închisă: culisa complet înăuntru, sprijinită ușor pe opritoare', 'cam ' + cmAt(2) + ' cm afară (trei degete)', 'brațul culisei ajunge puțin <b>înainte</b> de marginea pavilionului', 'brațul culisei trece <b>imediat după</b> marginea pavilionului', 'cam o palmă după pavilion, brațul aproape întins', 'braț întins comod, fără să te apleci', 'braț complet întins; se văd „ciorapii” tuburilor interioare'];
    let r = '';
    for (let p = 1; p <= 7; p++) r += `<tr><td><b>${p}</b></td><td>${ro(noteAt(p, 1))}</td><td>${ref[p - 1]}</td><td class="num">${p === 1 ? '0' : '≈ ' + cmAt(p)} cm</td></tr>`;
    return `<div class="scroll-x"><table><thead><tr><th>Poz.</th><th>Seria lui</th><th>Reper</th><th>Culisa trasă</th></tr></thead><tbody>${r}</tbody></table></div>`;
  };
  const seriesText = (p) => [2, 3, 4, 5, 6, 7, 8].map((k) => roO(noteAt(p, k)) + (k === 7 ? ' (joasă)' : '')).join(', ');
  const scaleNotes = ['Bb2', 'C3', 'D3', 'Eb3', 'F3', 'G3', 'A3', 'Bb3'].map((n) => M.midi(n));

  const LESSONS = [
    { id: 'parti', title: 'Părțile trombonului și îngrijirea culisei', level: 1, minutes: 7,
      html: `<p>Trombonul tenor este un tub de alamă lung de aproape trei metri, îndoit de două ori. Nu are clape și nici pistoane: înălțimea sunetului o schimbi <b>lungind tubul cu culisa</b> și strângând sau relaxând buzele. Este acordat în Si♭, dar se scrie „în Do”, în <b>cheia Fa</b>: nota scrisă este exact nota care sună.</p>
<p>Instrumentul se desface în trei: <b>muștiucul</b>, <b>culisa</b> (două tuburi interioare fixe peste care alunecă tubul exterior în formă de U) și <b>partea cu pavilion</b>, care are în spate cotul de acord.</p>
<h3>Montarea</h3>
<ol><li>Ține culisa <b>blocată</b> cu zăvorul cât timp o manevrezi.</li><li>Prinde pavilionul în mâna stângă, introdu culisa în mufă astfel încât cele două părți să formeze un unghi puțin mai mic de 90° și strânge piulița, fără forță.</li><li>Muștiucul se pune cu o răsucire ușoară. Nu-l bate cu palma: se înțepenește.</li></ol>
<h3>Îngrijirea culisei</h3>
<ul><li>Culisa e partea cea mai delicată: o singură lovitură mică o face să agațe. <b>Nu sprijini niciodată trombonul pe culisă</b> și nu-l lăsa pe scaun.</li><li>Unge tuburile interioare cu cremă sau ulei de culisă (o cantitate cât un bob de mazăre pe „ciorapi”, capetele îngroșate), apoi stropește-le cu apă din pulverizator. Repetă stropitul de câte ori culisa pare leneșă.</li><li>După cântat golește apa prin <b>cheia de apă</b> (suflă ușor, fără buzz), șterge instrumentul și blochează culisa înainte de a-l pune în cutie.</li><li>O dată pe lună spală culisa cu apă călduță și o perie flexibilă, apoi unge-o din nou. Cotul de acord primește vaselină pentru alămuri.</li></ul>
<p class="note">Atinge numele părților de mai jos ca să le vezi pe desen.</p>`,
      demo(el) {
        const dx = ext(3) * TRAVEL;
        const parts = [
          ['Muștiuc', 110, 125, 'Aici vibrează buzele. Se sprijină pe mijlocul gurii, cu presiune mică.'],
          ['Pavilion', 240, 70, 'Pâlnia prin care iese sunetul. Marginea lui este reperul pentru pozițiile 3 și 4.'],
          ['Cot de acord', 16, 118, 'Culisa mică din spate. O tragi puțin afară ca să cobori acordajul întregului instrument.'],
          ['Brațul culisei', 150 + dx, 145, 'Traversa de care ține mâna dreaptă: cu degetul mare și primele două degete, fără să strângi.'],
          ['Tuburi interioare', 200, 145, 'Fixe, subțiri, cu „ciorapi” la capăt. Pe ele se pune crema de culisă.'],
          ['Culisa exterioară', 380 + dx, 165, 'Tubul în U care alunecă. Orice lovitură aici se simte imediat la cântat.'],
          ['Cheia de apă', 480 + dx, 164, 'Clapeta de la capătul culisei prin care golești condensul.'],
          ['Zăvorul culisei', 136, 125, 'Inelul de lângă muștiuc care blochează culisa în poziția 1 când nu cânți.'],
        ];
        const horn = h('div', { html: hornSVG(true) }), svg = horn.firstChild, spot = svg.querySelector('.trombon-spot');
        svg.querySelector('.trombon-slide').setAttribute('transform', 'translate(' + dx.toFixed(1) + ' 0)');
        const txt = h('p', { 'aria-live': 'polite' }, 'Culisa este desenată în poziția 4.');
        const row = h('div.trombon-parts');
        parts.forEach((p) => row.append(h('button.btn', { type: 'button', onclick: (e) => {
          spot.setAttribute('cx', p[1]); spot.setAttribute('cy', p[2]); spot.classList.add('trombon-show');
          [...row.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); txt.textContent = p[0] + ': ' + p[3];
        } }, p[0])));
        el.append(h('div.stage', horn, row, txt));
      } },
    { id: 'postura', title: 'Postura și ținerea instrumentului', level: 1, minutes: 5,
      html: `<p>Trombonul se cântă la fel de bine în picioare și pe scaun. Regula e aceeași: <b>instrumentul vine la tine, nu tu la el</b>.</p>
<h3>Corpul</h3>
<ul><li>Spatele drept, umerii lăsați, capul sus. Pe scaun stai pe jumătatea din față, cu ambele tălpi pe podea.</li><li>Pavilionul arată puțin în jos față de orizontală; pupitrul stă ușor în dreapta ta, ca să vezi notele pe lângă pavilion.</li></ul>
<h3>Mâna stângă duce toată greutatea</h3>
<ul><li>Degetul mare se agață de <b>traversa pavilionului</b>.</li><li>Arătătorul se întinde spre muștiuc și se sprijină pe mufa lui sau chiar lângă ea.</li><li>Celelalte trei degete cuprind <b>traversa fixă a culisei</b> (cea dinspre tine).</li><li>Trombonul se sprijină pe umărul stâng doar ușor; încheietura stângă rămâne dreaptă.</li></ul>
<h3>Mâna dreaptă doar conduce culisa</h3>
<ul><li>Ține brațul culisei între degetul mare și vârfurile arătătorului și mijlociului, ca pe un creion gros. Inelarul și degetul mic stau relaxate sub tub.</li><li>Mișcarea pornește din <b>încheietură și cot</b>, nu din umăr. Pozițiile 1–3 se fac aproape numai din încheietură și antebraț.</li><li>Mâna dreaptă nu apasă niciodată instrumentul spre buze.</li></ul>
<p class="note">Probă: ține trombonul doar cu stânga și ia dreapta de pe culisă. Dacă muștiucul nu se mișcă de pe buze, ținerea e corectă.</p>` },
    { id: 'respiratia', title: 'Respirația', level: 1, minutes: 6,
      html: `<p>Trombonul consumă mult aer, mai ales în registrul grav. Sunetul frumos vine dintr-un <b>aer cald, larg și continuu</b>, nu din forță.</p>
<ul><li><b>Inspiră pe gură</b>, pe la colțurile buzelor, fără zgomot, ca la un căscat mic. Burta și coastele de jos se lărgesc; umerii nu urcă.</li><li><b>Expiră</b> ca și cum ai aburi un geam: „hooo”. Gâtul rămâne deschis.</li><li>Aerul nu se ține pe loc: inspirația trece direct în sunet, ca un leagăn care nu se oprește sus.</li></ul>
<h3>Exercițiul 4 – 8</h3>
<p>Inspiră 4 timpi, suflă egal 8 timpi. Când devine ușor: inspiră 2, suflă 12; apoi inspiră 1, suflă 16. Fă-l mai întâi fără instrument, apoi pe o notă lungă.</p>`,
      demo(el) {
        const bar = h('i'), count = h('div.trombon-count.num', '–'), phase = h('div', 'Apasă „Pornește” și respiră odată cu bara.');
        let tm = null, mode = [4, 8];
        const sel = h('select.input', { 'aria-label': 'Tipar de respirație', onchange: () => { mode = sel.value.split('-').map(Number); } },
          h('option', { value: '4-8' }, 'inspiră 4 – suflă 8'), h('option', { value: '2-12' }, 'inspiră 2 – suflă 12'), h('option', { value: '1-16' }, 'inspiră 1 – suflă 16'));
        const stop = () => { clearInterval(tm); tm = null; btn.textContent = 'Pornește'; bar.style.width = '0'; count.textContent = '–'; };
        const start = () => {
          const t0 = performance.now(); btn.textContent = 'Oprește';
          tm = setInterval(() => {
            const beat = (performance.now() - t0) / 1000, cyc = mode[0] + mode[1], x = beat % cyc, inn = x < mode[0];
            bar.style.width = (inn ? (x / mode[0]) * 100 : (1 - (x - mode[0]) / mode[1]) * 100) + '%';
            phase.textContent = inn ? 'Inspiră pe gură, larg' : 'Suflă egal: „hooo”';
            count.textContent = String(Math.floor(inn ? x : x - mode[0]) + 1);
          }, 50);
          onClean(stop);
        };
        const btn = h('button.btn.primary', { type: 'button', onclick: () => (tm ? stop() : start()) }, 'Pornește');
        el.append(h('div.stage', h('div.row', count, phase), h('div.trombon-breath', bar), h('div.row', btn, sel, h('span.muted.small', 'Un timp = o secundă (60 BPM).'))));
      } },
    { id: 'buzz', title: 'Buzz-ul: vibrația buzelor', level: 1, minutes: 7,
      html: `<p>La alămuri sunetul îl fac <b>buzele</b>, nu instrumentul. Trombonul doar amplifică și „rotunjește” bâzâitul lor.</p>
<ol><li>Spune „mmm”, cu buzele lipite ușor și colțurile gurii ferme (nu zâmbi, nu țuguia).</li><li>Suflă aer prin mijlocul buzelor până încep să vibreze: „bzzzz”. Obrajii nu se umflă.</li><li>Fă același lucru <b>doar în muștiuc</b>, ținut cu două degete. Muștiucul stă pe mijlocul gurii, cam jumătate pe buza de sus, jumătate pe cea de jos (la mulți tromboniști puțin mai mult pe cea de sus).</li><li>Fă „sirena”: urcă și coboară sunetul lin. Buze mai strânse și aer mai rapid = sunet mai înalt; buze relaxate și aer mai lent = sunet mai grav.</li></ol>
<p>Muștiucul de trombon e mare, deci buzz-ul e grav și lejer. Două-trei minute pe zi sunt de ajuns.</p>
<p class="note">Greșeli frecvente: apăsarea muștiucului pe buze ca să „iasă” nota, buze prea strânse (sunet subțire, pițigăiat) și aer oprit de limbă sau de gât.</p>`,
      demo(el) {
        const buzz = (f, dur, slides) => {
          const c = A.ctx(), t = c.currentTime + 0.02, o = c.createOscillator(), f1 = c.createBiquadFilter(), g = c.createGain();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t);
          (slides || []).forEach((s) => o.frequency.exponentialRampToValueAtTime(s[1], t + s[0]));
          f1.type = 'bandpass'; f1.frequency.value = 1100; f1.Q.value = 0.6;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.05); g.gain.setTargetAtTime(0, t + dur, 0.04);
          o.connect(f1); f1.connect(g); g.connect(A.out); o.start(t); o.stop(t + dur + 0.3);
          A.noise({ when: t, dur: dur, gain: 0.03, filter: 'bandpass', freq: 2500, q: 0.5, attack: 0.05 });
          onClean(() => { try { g.gain.cancelScheduledValues(0); g.gain.value = 0; o.stop(); } catch (e) {} });
        };
        const F3 = hzM(M.midi('F3')), B2 = hzM(M.midi('Bb2')), B3 = hzM(M.midi('Bb3'));
        el.append(h('div.stage', h('p', 'Ascultă cum sună buzz-ul în muștiuc, apoi aceeași notă în trombon.'),
          h('div.row',
            h('button.btn', { type: 'button', onclick: () => buzz(F3, 1.6) }, 'Buzz pe Fa'),
            h('button.btn', { type: 'button', onclick: () => buzz(B2, 3.2, [[0.3, B2], [1.5, B3], [2.9, B2]]) }, 'Sirenă Si♭ – Si♭'),
            h('button.btn.primary', { type: 'button', onclick: () => playNote(M.midi('F3'), 1.6) }, 'Fa3 în trombon')),
          h('p.muted.small', 'Imită sirena cu buzele tale: întâi fără muștiuc, apoi cu el.')));
      } },
    { id: 'prima-nota', title: 'Prima notă: Fa sau Si♭', level: 1, minutes: 8,
      html: `<p>Cu culisa în <b>poziția 1</b> (închisă), trombonul dă de la sine mai multe note. Cele mai ușoare pentru început sunt <b>Fa (F3)</b> și <b>Si♭ (B♭2)</b>, aflat o cvartă mai jos. Oricare iese prima e bună.</p>
<ol><li>Inspiră larg pe gură.</li><li>Pune buzele ca la buzz și spune în muștiuc „<b>taaa</b>”: vârful limbii atinge gingia din spatele dinților de sus și se retrage, dând drumul aerului.</li><li>Ține sunetul 4 timpi, drept, fără să tremure și fără să crească sau să scadă.</li></ol>
<ul><li>Dacă a ieșit o notă mai gravă decât Fa, e Si♭: relaxezi mai puțin buzele și sufli aer mai rapid ca să urci la Fa.</li><li>Dacă a ieșit una mai înaltă (Si♭ de sus), lasă falca puțin mai jos și gândește „tooo”.</li><li>Sunetul se termină <b>cu aerul</b>, nu cu limba („taaa”, nu „taaat”).</li></ul>
<p class="note">Țintă pentru prima săptămână: Fa și Si♭ ținute câte 8 secunde, cu același volum de la început până la sfârșit.</p>`,
      demo(el) {
        let m = M.midi('F3'), v = null, t0 = 0, tm = null;
        const sec = h('div.trombon-count.num', '0,0 s'), msg = h('span.muted', 'Ține butonul apăsat cât „sufli”.');
        const pick = h('div.row');
        [['F3', 'Fa (F3)'], ['Bb2', 'Si♭ (B♭2)']].forEach((x, i) => pick.append(h('button.btn' + (i ? '' : '.on'), { type: 'button', onclick: (e) => { m = M.midi(x[0]); [...pick.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); } }, x[1])));
        const stop = () => { if (!v) return; v.stop(); v = null; clearInterval(tm); const s = (performance.now() - t0) / 1000; msg.textContent = s >= 8 ? 'Excelent: 8 secunde pline.' : s >= 4 ? 'Bine: 4 timpi. Încearcă acum 8 secunde.' : 'Prea scurt. Inspiră mai mult și ține măcar 4 secunde.'; };
        const start = () => { if (v) return; v = brass(hzM(m), { dur: null, attack: 0.04 }); t0 = performance.now(); msg.textContent = 'Taaaaa…'; tm = setInterval(() => { sec.textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100); onClean(stop); };
        const b = h('button.btn.primary.trombon-blow', { type: 'button' }, 'Suflă (ține apăsat)');
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} start(); });
        ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((ev) => b.addEventListener(ev, stop));
        b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
        b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } });
        el.append(h('div.stage', h('div', { html: staffSVG([{ m: M.midi('Bb2'), d: 4, label: '1' }, { m: M.midi('F3'), d: 4, label: '1' }], { names: true }), style: { background: '#fbfcfa', borderRadius: '8px', padding: '8px', alignSelf: 'flex-start', color: '#16211f' } }),
          pick, h('div.row', b, sec), msg));
      } },
    { id: 'pozitii', title: 'Cele 7 poziții ale culisei', level: 1, minutes: 10,
      html: `<p>Culisa are <b>7 poziții</b>. Fiecare lungește tubul cât să coboare sunetul cu <b>un semiton</b> față de poziția dinainte. Cum pe culisă nu sunt semne, pozițiile se învață după repere și, mai ales, <b>după ureche</b>.</p>
${posTable()}
<p>Observă că distanțele <b>cresc</b> spre capăt: de la 1 la 2 sunt cam ${cmAt(2)} cm, iar de la 6 la 7 aproape ${cmAt(7) - cmAt(6)} cm. Un tub mai lung are nevoie de mai mult adaos pentru același semiton.</p>
<p>Pornind de la Fa (poziția 1) și coborând poziție cu poziție, fără să schimbi buzele, obții: ${[1, 2, 3, 4, 5, 6, 7].map((p) => ro(noteAt(p, 3))).join(' – ')}.</p>
<p class="note">Reperul cel mai sigur: la poziția 3 brațul culisei e chiar înaintea pavilionului, la 4 imediat după el. Verifică de fiecare dată cu urechea: reperele diferă puțin de la un instrument la altul.</p>`,
      demo(el) {
        const w = slideWidget({ k: 3, selector: false, keys: true });
        const run = h('button.btn', { type: 'button', onclick: () => { for (let p = 1; p <= 7; p++) later(() => { w.setS(p - 1); playWay(p, 3, 0.55); }, (p - 1) * 700); } }, 'Ascultă Fa coborând 1 → 7');
        el.append(h('div.stage', w.el, h('div.row', run, h('span.muted.small', { html: 'Taste: <kbd>1</kbd>–<kbd>7</kbd> poziții, <kbd>←</kbd> <kbd>→</kbd> reglaj fin, <kbd>Spațiu</kbd> suflă.' }))));
      } },
    { id: 'armonice', title: 'Seria armonică pe o poziție', level: 2, minutes: 10,
      html: `<p>În aceeași poziție, fără să miști culisa, poți cânta un șir întreg de note doar din <b>buze și aer</b>. Este <b>seria armonică</b> a tubului. În poziția 1 (seria lui Si♭):</p>
<p><b>${seriesText(1)}</b>, iar sub ele nota pedală ${roO(noteAt(1, 1))}.</p>
<ul><li>Jos notele sunt rare (octavă, cvintă, cvartă), sus se îndesesc (terțe, apoi secunde). De aceea în registrul acut aceeași notă se poate cânta în mai multe poziții.</li><li><b>Armonica 7</b> (${roO(noteAt(1, 7))} în poziția 1) este din natură prea joasă, cu aproape o treime de semiton. În poziția 1 nu se folosește; în celelalte poziții se corectează scurtând puțin poziția.</li><li>Armonica 5 (${roO(noteAt(1, 5))}) e și ea ușor joasă (vreo 14 cenți): ascult-o și urc-o puțin din culisă când ține mult.</li></ul>
<p>Trecerea între armonice fără limbă se numește <b>legato de buze</b> (lip slur) și e exercițiul zilnic al oricărui alămist: Si♭ – Fa – Si♭, apoi la fel în pozițiile 2, 3… până la 7.</p>
<p>Fiecare poziție are seria ei: poziția 2 = seria lui La (${seriesText(2).split(', ').slice(0, 4).join(', ')}…), poziția 3 = seria lui La♭ și așa mai departe, până la seria lui Mi în poziția 7.</p>`,
      demo(el) {
        const w = slideWidget({ k: 2, ks: [1, 2, 3, 4, 5, 6, 7, 8], keys: true });
        const slur = (seq) => { w.blow('auto', true); seq.forEach((k, i) => later(() => w.setK(k), i * 420)); later(() => w.blow('auto', false), seq.length * 420); };
        el.append(h('div.stage', w.el, h('div.row',
          h('button.btn', { type: 'button', onclick: () => slur([2, 3, 2, 3, 4, 3, 2]) }, 'Legato de buze 2–3–4'),
          h('button.btn', { type: 'button', onclick: () => slur([2, 3, 4, 5, 6, 5, 4, 3, 2]) }, 'Urcă până la armonica 6'),
          h('span.muted.small', { html: '<kbd>↑</kbd> <kbd>↓</kbd> schimbă armonica.' }))));
      } },
    { id: 'atac', title: 'Atacul cu limba și legato-ul de trombon', level: 2, minutes: 8,
      html: `<p>Fiecare notă începe cu o mișcare mică a limbii, ca o consoană pusă pe coloana de aer. Aerul <b>nu se oprește</b> între note; limba doar îl „taie” o clipă.</p>
<ul><li><b>„Ta”</b>: atac clar, pentru note detașate și marcate.</li><li><b>„Da”</b>: limbă moale, pentru note legate.</li></ul>
<h3>De ce legato-ul de trombon e special</h3>
<p>La trompetă sau la corn, sub un arc de legato doar prima notă se atacă. La trombon, dacă miști culisa fără limbă între două note de pe aceeași armonică, se aude <b>tot drumul</b> dintre ele: un glissando. De aceea tromboniștii cântă legato cu <b>limbă moale „da-da-da”</b>, sincronizată perfect cu o mișcare <b>rapidă</b> a culisei: culisa pleacă în ultima clipă și ajunge exact când limba atinge.</p>
<p>Fără limbă se poate lega doar atunci când nota următoare e pe <b>altă armonică</b> (de exemplu Si♭2 → Fa3 în poziția 1, sau Fa3 în 1 → Sol3 în 4): schimbarea de armonică „rupe” singură glissando-ul. Se numește legato natural.</p>
<p class="note">Exersează rar: Fa – Mi♭ – Re – Do (pozițiile 1 – 3 – 4 – 6), întâi „ta”, apoi „da”, apoi fără limbă, ca să auzi ce trebuie evitat.</p>`,
      demo(el) {
        const ns = ['F3', 'Eb3', 'D3', 'C3'].map((n) => M.midi(n)), beat = 0.55;
        const items = ns.map((m) => ({ m, d: 1, label: posLabel(primary(m)) }));
        const ta = () => { const t = A.now() + 0.05; ns.forEach((m, i) => brass(hzM(m), { when: t + i * beat, dur: beat * 0.6, attack: 0.012, gain: 0.23 })); };
        const da = () => { const t = A.now() + 0.05; ns.forEach((m, i) => brass(hzM(m), { when: t + i * beat, dur: beat * 0.98, attack: 0.05, gain: 0.19 })); };
        const smear = () => { const sl = []; for (let i = 1; i < ns.length; i++) sl.push([i * beat - 0.16, i * beat, hzM(ns[i]), hzM(ns[i - 1])]); brass(hzM(ns[0]), { when: A.now() + 0.05, dur: beat * ns.length, slides: sl }); };
        el.append(h('div.card', h('div.scroll-x', { html: staffSVG(items, { names: true }) }), h('div.row',
          h('button.btn', { type: 'button', onclick: ta }, '„Ta-ta-ta-ta” (detașat)'),
          h('button.btn.primary', { type: 'button', onclick: da }, '„Da-da-da-da” (legato)'),
          h('button.btn', { type: 'button', onclick: smear }, 'Fără limbă (se aude culisa)'))));
      } },
    { id: 'gama', title: 'Gama Si♭ major', level: 2, minutes: 12,
      html: `<p>Si♭ major este gama „de acasă” a trombonului. Are doi bemoli: <b>Si♭ și Mi♭</b>. Pe o octavă, de la Si♭2 la Si♭3:</p>
<div class="scroll-x"><table><thead><tr><th>Nota</th>${scaleNotes.map((m) => '<td>' + ro(m) + '</td>').join('')}</tr></thead><tbody><tr><th>Poziția</th>${scaleNotes.map((m) => '<td><b>' + primary(m).p + '</b></td>').join('')}</tr></tbody></table></div>
<p>Ține minte șirul: <b>${scaleNotes.map((m) => primary(m).p).join(' – ')}</b>.</p>
<ul><li>Drumul cel mai lung este de la Si♭ (1) la Do (6): mișcă brațul hotărât, dar fără să smucești instrumentul.</li><li>De la Re (4) la Mi♭ (3) și de la La (2) la Si♭ (1) culisa vine <b>spre tine</b> în timp ce sunetul urcă.</li><li>Între Si♭ (1) → Do (6) și Fa (1) → Sol (4) se schimbă și armonica: buzele se strâng puțin.</li><li>Cântă gama rar, cu note lungi, apoi cu „da” legat. Urcă și coboară dintr-o singură respirație abia când intonația e sigură.</li></ul>`,
      demo(el) { const c = h('div.card'); el.append(c); songView(c, SCALE, { names: true }); } },
    { id: 'glissando', title: 'Glissando', level: 2, minutes: 6,
      html: `<p>Trombonul este singurul instrument de alamă din orchestră care poate aluneca lin între note: culisa e continuă. Efectul se numește <b>glissando</b> și se notează cu o linie oblică între două note.</p>
<ul><li>Un glissando adevărat se poate face doar <b>pe aceeași armonică</b>, deci cel mult pe distanța dintre pozițiile 1 și 7: o cvartă mărită (șase semitonuri). Exemplu: Si♭3 (poziția 1) → Mi3 (poziția 7).</li><li>Aerul rămâne <b>plin și constant</b> tot drumul; limba atacă doar prima notă. Dacă aerul slăbește, sunetul „cade” pe armonica de dedesubt.</li><li>Culisa se mișcă <b>egal</b>, pe toată durata notei, nu doar la sfârșit.</li><li>În sus (culisa vine spre tine) e nevoie de puțin mai mult aer spre final.</li></ul>
<p>Glissando-ul e și un exercițiu excelent de intonație: oprește-te din alunecare exact pe o poziție și verifică după acul de cenți.</p>`,
      demo(el) {
        const w = slideWidget({ k: 4, ks: [2, 3, 4, 5, 6], keys: true });
        const gl = (k, a, b) => { w.setK(k); w.setS(a); w.blow('auto', true); later(() => w.goto(b, 1300, () => later(() => w.blow('auto', false), 450)), 450); };
        el.append(h('div.stage', w.el, h('div.row',
          h('button.btn', { type: 'button', onclick: () => gl(4, 0, 6) }, roO(noteAt(1, 4)) + ' → ' + roO(noteAt(7, 4)) + ' (1 → 7)'),
          h('button.btn', { type: 'button', onclick: () => gl(3, 6, 0) }, roO(noteAt(7, 3)) + ' → ' + roO(noteAt(1, 3)) + ' (7 → 1)'),
          h('button.btn', { type: 'button', onclick: () => gl(4, 3, 0) }, roO(noteAt(4, 4)) + ' → ' + roO(noteAt(1, 4)) + ' (4 → 1)'))));
      } },
    { id: 'cheia-fa', title: 'Citirea în cheia Fa', level: 2, minutes: 10,
      html: `<p>Trombonul citește în <b>cheia Fa</b> (cheia de bas). Semnul pornește de pe linia a patra (numărată de jos), iar cele două puncte o încadrează: pe acea linie stă <b>Fa (F3)</b>, chiar prima ta notă.</p>
<ul><li><b>Liniile</b>, de jos în sus: Sol – Si – Re – Fa – La.</li><li><b>Spațiile</b>, de jos în sus: La – Do – Mi – Sol.</li><li>Sub portativ: Fa (lipit de prima linie) și Mi (pe o linie suplimentară). Deasupra: Si (lipit de ultima linie) și <b>Do central (C4)</b> pe prima linie suplimentară.</li></ul>
<p>Trombonul nu transpune: Si♭ scris sună Si♭. Bemolii se pun de obicei la cheie; în această aplicație îi scriem la fiecare notă, ca să fie mai ușor de urmărit.</p>
<p class="note">Atinge notele de mai jos ca să le auzi și să vezi poziția. Apoi exersează în tabul „Antrenament” → „Citire în cheia Fa”.</p>`,
      demo(el) {
        const ms = ['E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4'].map((n) => M.midi(n));
        const items = ms.map((m) => ({ m, d: 4, label: posLabel(primary(m)) }));
        const out = h('p', { 'aria-live': 'polite' }, 'Notele naturale de la Mi2 la Re4, cu poziția sub fiecare.');
        const box = h('div.scroll-x', { html: staffSVG(items, { names: true, click: true, sp: 36 }) });
        box.addEventListener('click', (e) => { const g = e.target.closest('[data-click]'); if (!g) return; const m = ms[+g.dataset.i]; box.querySelectorAll('.trombon-on').forEach((x) => x.classList.remove('trombon-on')); g.classList.add('trombon-on'); playNote(m, 0.8); out.textContent = both(m) + ' – poziția ' + primary(m).p + (dia(m) % 2 ? ', în spațiu' : ', pe linie'); });
        el.append(h('div.card', box, out));
      } },
    { id: 'piesa', title: 'Prima piesă: Odă bucuriei', level: 2, minutes: 15,
      html: `<p>Tema din finalul Simfoniei a 9-a de Beethoven folosește doar notele <b>Si♭, Do, Re, Mi♭, Fa</b> din gama pe care o știi, plus un Fa grav. Pozițiile: Si♭ = 1, Do = 6, Re = 4, Mi♭ = 3, Fa = 1 (Fa grav = 6).</p>
<ol><li>Spune ritmul pe „da”, bătând timpii.</li><li>Cântă doar primele patru măsuri, rar (în jur de 70 BPM), cu respirație după măsura 4.</li><li>Mișcă doar culisa, fără sunet, privind notele: mâna trebuie să știe drumul 4 – 3 – 1 – 3 – 4 – 6 – 1.</li><li>Leagă frazele: câte patru măsuri într-o respirație.</li></ol>
<p class="note">Atinge orice notă ca s-o auzi singură. Alte două piese te așteaptă în tabul „Piese”.</p>`,
      demo(el) { const c = h('div.card'); el.append(c); songView(c, SONGS[0]); } },
    { id: 'alternative', title: 'Poziții alternative și intonație fină', level: 3, minutes: 12,
      html: `<p>De la Fa3 în sus, multe note se pot cânta în două sau trei poziții. Poziția alternativă se alege când scurtează drumul culisei sau ajută legato-ul.</p>
<ul><li><b>Fa3 în poziția 6</b> (în loc de 1): lângă Do3 (6), ca în Do – Fa – Do, mâna nu se mai mișcă deloc.</li><li><b>Re4 în poziția 4</b> (în loc de 1): între Do4 (3) și Mi♭4 (3) drumul e mult mai scurt; în plus, Re4 din poziția 1 e ușor jos.</li><li><b>Si♭3 în poziția 5</b> (în loc de 1): util în pasaje cu La♭ și Sol♭ în jur; sună puțin jos, deci poziția se scurtează un pic.</li><li><b>Sol4</b>: în poziția 4 sau în „2 scurtat” (♯2), pe armonica 7. Semnul ♯ în fața unei poziții înseamnă „puțin mai sus decât poziția”, adică culisa trasă ceva mai puțin.</li></ul>
<h3>Intonația nu e niciodată „gata”</h3>
<ul><li>Armonica 5 (Re4, Re♭4, Do4…) e din natură cam cu 14 cenți jos: scurtezi puțin poziția.</li><li>Armonica 6 (Fa4, Mi4, Mi♭4…) e ușor sus: lungești foarte puțin.</li><li>Armonica 7 e jos cu aproape 31 de cenți: se cântă mereu în poziții scurtate și niciodată în poziția 1.</li><li>Acordează-te cu cotul de acord pe Si♭3 sau Fa3 și lasă 1–2 mm rezervă la poziția 1, ca să poți corecta și în sus.</li></ul>`,
      demo(el) {
        const pairs = [['F3', 'Fa3: 1 sau 6'], ['Bb3', 'Si♭3: 1 sau 5'], ['D4', 'Re4: 1 sau 4'], ['G4', 'Sol4: 4 sau ♯2']];
        const out = h('p.muted.small', { 'aria-live': 'polite' }, 'Ascultă aceeași notă în două poziții. La Sol4, poziția 2 „exactă” sună vizibil jos.');
        const grid = h('div.col');
        pairs.forEach((pr) => {
          const m = M.midi(pr[0]), row = h('div.row', h('b', { style: { minWidth: '7.5em' } }, pr[1]));
          ways(m).forEach((w) => {
            row.append(h('button.btn', { type: 'button', onclick: () => { playWay(w.p, w.k, 1.1); out.textContent = both(m) + ', poziția ' + w.p + ', armonica ' + w.k + (w.k === 7 ? ': cu 31 de cenți prea jos dacă nu scurtezi poziția.' : '.'); } }, 'poz. ' + w.p + (w.k === 7 ? ' exactă' : '')));
            if (w.k === 7) row.append(h('button.btn', { type: 'button', onclick: () => { playNote(m, 1.1); out.textContent = both(m) + ', poziția ♯' + w.p + ' (scurtată): acum sună curat.'; } }, 'poz. ♯' + w.p));
          });
          grid.append(row);
        });
        el.append(h('div.card', grid, out));
      } },
  ];

  /* ================= tab: Cântă ================= */
  function tabPlay(el) {
    let lastK = S.store.get('trombon.k', 3);
    if (!(lastK >= 1 && lastK <= 8)) lastK = 3;
    const w = slideWidget({ k: lastK, keys: true, onChange: (s, k) => { if (k !== lastK) { lastK = k; S.store.set('trombon.k', k); } } });
    el.append(
      h('div.stage', w.el),
      h('div.grid',
        h('div.card', h('h3', 'Cum se cântă aici'), h('p.small', 'Trage de culisă pe desen: sună cât o ții și auzi glissando-ul real. Butoanele 1–7 o duc exact pe poziție. Rândul „Buzele” alege armonica, adică nota pe care ar „prinde-o” buzele mai strânse sau mai relaxate.')),
        h('div.card', h('h3', 'Tastatură'), h('p.small', { html: '<kbd>Spațiu</kbd> suflă (ține apăsat) · <kbd>1</kbd>–<kbd>7</kbd> poziții · <kbd>←</kbd> <kbd>→</kbd> culisa cu 5 cenți (cu <kbd>Shift</kbd>: 1 cent) · <kbd>↑</kbd> <kbd>↓</kbd> armonica' })),
        h('div.card', h('h3', 'Acul de cenți'), h('p.small', 'Arată cât de departe e sunetul de cea mai apropiată notă temperată. Verde = sub 5 cenți. Un semiton are 100 de cenți; pe trombon, între două poziții vecine se află toate nuanțele dintre ele.'))));
  }

  /* ================= tab: Poziții ================= */
  function tabPositions(el) {
    const out = h('p', { 'aria-live': 'polite' }, 'Atinge o căsuță ca să auzi nota.');
    const tb = h('table.trombon-mx');
    const head = h('tr', h('th', { 'aria-label': 'Armonica' }, 'arm.'));
    for (let p = 1; p <= 7; p++) head.append(h('th', 'poz. ' + p));
    tb.append(h('thead', head));
    const body = h('tbody'); tb.append(body);
    for (let k = 8; k >= 1; k--) {
      const tr = h('tr', h('th', String(k)));
      for (let p = 1; p <= 7; p++) {
        const m = noteAt(p, k), pr = primary(m), main = pr.p === p && pr.k === k;
        const b = h('button' + (main ? '.trombon-main' : '') + (k === 7 ? '.trombon-h7' : ''), { type: 'button', 'aria-label': both(m) + ', poziția ' + p + ', armonica ' + k, onclick: () => {
          tb.querySelectorAll('.trombon-on').forEach((x) => x.classList.remove('trombon-on')); b.classList.add('trombon-on'); playWay(p, k, 1);
          out.textContent = both(m) + ' – poziția ' + p + ', armonica ' + k + (k === 7 ? ' (joasă: se cântă cu poziția scurtată)' : k === 1 ? ' (notă pedală)' : main ? ' – poziția obișnuită' : ' – poziție alternativă; obișnuită: ' + pr.p);
        } }, ro(m), h('small', intl(m)));
        tr.append(h('td', b));
      }
      body.append(tr);
    }
    const list = h('table.trombon-tbl', h('thead', h('tr', h('th', 'Nota'), h('th', 'Poziția'), h('th', 'Alternative'), h('th', ''))));
    const lb = h('tbody'); list.append(lb);
    for (let m = HIGH; m >= LOW; m--) {
      const ws = ways(m);
      lb.append(h('tr', h('td', h('b', roO(m)), ' ', h('span.muted.small', intl(m))), h('td.trombon-posn', String(ws[0].p)),
        h('td.small', ws.slice(1).map((w) => (w.k === 7 ? '♯' + w.p + ' (arm. 7, scurtată)' : String(w.p))).join(', ') || '–'),
        h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + roO(m), onclick: () => playNote(m, 1) }, 'Ascultă'))));
    }
    el.append(
      h('div.card', h('h3', 'Harta culisei: poziție × armonică'),
        h('p.small.muted', 'Coloanele sunt pozițiile (fiecare coboară cu un semiton), rândurile sunt armonicele (de jos în sus, buze tot mai strânse). Evidențiat: poziția obișnuită a notei. Punctat: armonica 7, joasă din natură.'),
        h('div.scroll-x', tb), out),
      h('div.card', h('h3', 'Tabel complet: notă → poziție'),
        h('p.small.muted', 'De la ' + roO(HIGH) + ' la ' + roO(LOW) + '. Între ' + roO(LOW) + ' și nota pedală ' + roO(BASE) + ' trombonul tenor simplu nu are note (pentru ele există ventilul de cvartă). Pedalele: ' + [1, 2, 3, 4, 5, 6, 7].map((p) => roO(noteAt(p, 1)) + ' = ' + p).join(', ') + '.'),
        h('div.scroll-x', list)),
      h('div.card', h('h3', 'Gama Si♭ major'), h('p', { html: scaleNotes.map((m) => ro(m) + ' <b class="trombon-posn">' + primary(m).p + '</b>').join(' · ') }),
        h('div.row', h('button.btn', { type: 'button', onclick: () => { const t = A.now() + 0.05; scaleNotes.forEach((m, i) => playNote(m, 0.42, t + i * 0.45)); } }, 'Ascultă gama'))));
  }

  /* ================= tab: Antrenament ================= */
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  function scoreLine(key) {
    const st = { ok: 0, n: 0, streak: 0, best: S.store.get('trombon.' + key, 0) };
    const el = h('p.num', { 'aria-live': 'polite' });
    const show = () => { el.textContent = 'Corecte: ' + st.ok + ' din ' + st.n + ' · Serie: ' + st.streak + ' · Record: ' + st.best; };
    show();
    return { el, hit(good) { st.n++; if (good) { st.ok++; st.streak++; if (st.streak > st.best) { st.best = st.streak; S.store.set('trombon.' + key, st.best); } } else st.streak = 0; show(); } };
  }
  function gamePos(el) {
    const pool = []; for (let m = LOW; m <= M.midi('F4'); m++) pool.push(m);
    const sc = scoreLine('rec.poz'), q = h('div.trombon-q'), st = h('div'), fb = h('p', { 'aria-live': 'polite' }, 'Alege poziția culisei. Dacă nota are mai multe poziții, oricare e bună.');
    const ans = h('div.trombon-ans'); let m = 0, done = false;
    const next = () => {
      let n; do { n = rnd(pool); } while (n === m); m = n; done = false;
      q.replaceChildren(roO(m), ' ', h('span.muted', { style: { fontSize: '1rem', fontWeight: 600 } }, intl(m)));
      st.innerHTML = staffSVG([{ m, d: 4 }], { minW: 130 });
      [...ans.children].forEach((b) => { b.className = 'btn'; });
    };
    for (let p = 1; p <= 7; p++) ans.append(h('button.btn', { type: 'button', 'aria-label': 'Poziția ' + p, onclick: (e) => {
      if (done) return; done = true;
      const ws = ways(m).filter((w) => w.k !== 7), good = ws.some((w) => w.p === p);
      e.currentTarget.classList.add(good ? 'trombon-right' : 'trombon-wrong');
      if (!good) ans.children[ws[0].p - 1].classList.add('trombon-right');
      playNote(m, 0.7); sc.hit(good);
      fb.textContent = (good ? 'Corect. ' : 'Nu. ') + roO(m) + ' se cântă în poziția ' + ws.map((w) => w.p).join(' sau ') + '.';
      later(next, good ? 900 : 1900);
    } }, String(p)));
    el.append(h('div.card', h('span.eyebrow', 'În ce poziție e nota?'), h('div.row', { style: { gap: '20px' } }, q, st), ans, fb, sc.el));
    next();
  }
  function gameClef(el) {
    const pool = []; for (let m = LOW; m <= M.midi('F4'); m++) if (!DIA[pc(m)][1]) pool.push(m);
    const names = [0, 2, 4, 5, 7, 9, 11];
    const sc = scoreLine('rec.cheie'), st = h('div'), fb = h('p', { 'aria-live': 'polite' }, 'Ce notă este pe portativ?');
    const ans = h('div.trombon-ans'); let m = 0, done = false;
    const next = () => { let n; do { n = rnd(pool); } while (n === m); m = n; done = false; st.innerHTML = staffSVG([{ m, d: 4 }], { minW: 150 }); [...ans.children].forEach((b) => { b.className = 'btn'; }); };
    names.forEach((c, i) => ans.append(h('button.btn', { type: 'button', onclick: (e) => {
      if (done) return; done = true;
      const good = pc(m) === c;
      e.currentTarget.classList.add(good ? 'trombon-right' : 'trombon-wrong');
      if (!good) ans.children[names.indexOf(pc(m))].classList.add('trombon-right');
      playNote(m, 0.7); sc.hit(good);
      fb.textContent = (good ? 'Corect: ' : 'Era ') + both(m) + ', ' + (dia(m) % 2 ? 'în spațiu' : 'pe linie') + '. Poziția ' + primary(m).p + '.';
      later(next, good ? 900 : 2000);
    } }, RO[c])));
    el.append(h('div.card', h('span.eyebrow', 'Citire în cheia Fa'), st, ans, fb, h('p.small.muted', 'Liniile: Sol – Si – Re – Fa – La. Spațiile: La – Do – Mi – Sol.'), sc.el));
    next();
  }
  function gameTune(el) {
    let target = null, drone = null, n = 0, sum = 0, good = 0, checked = false;
    const w = slideWidget({ k: 3, selector: false, marks: false, readout: false, posButtons: false, blowBtn: false, keys: true });
    const title = h('h3'), fb = h('p', { 'aria-live': 'polite' }), stat = h('p.num.muted.small', 'Încă nicio încercare.');
    const stopDrone = () => { if (drone) { drone.stop(); drone = null; droneB.setAttribute('aria-pressed', 'false'); } };
    const hear = () => A.tone(hzM(target.m), { type: 'triangle', dur: 1.4, gain: 0.22, attack: 0.03, release: 0.2 });
    const droneB = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (drone) return stopDrone(); drone = A.tone(hzM(target.m), { type: 'triangle', dur: null, gain: 0.14, attack: 0.05 }); droneB.setAttribute('aria-pressed', 'true'); onClean(stopDrone); } }, 'Ține ținta (burdon)');
    const next = () => {
      stopDrone(); checked = false;
      const k = rnd([2, 3, 4, 5, 6]), p = rnd([2, 3, 4, 5, 6, 7]);
      target = { k, p, m: noteAt(p, k) };
      w.showMarks(false); w.setK(k);
      let s0; do { s0 = Math.random() * 6; } while (Math.abs(s0 - (p - 1)) < 0.8);
      w.setS(s0);
      title.textContent = 'Găsește pe culisă nota ' + roO(target.m) + ' (' + intl(target.m) + ')';
      fb.textContent = 'Ascultă ținta, apoi trage de culisă până când sunetul tău e la fel. Reperele sunt ascunse: te ajută doar urechea.';
      checkB.disabled = false;
    };
    const check = () => {
      if (checked) return; checked = true; checkB.disabled = true; stopDrone();
      const c = Math.round((target.p - 1 - w.s) * 100), a = Math.abs(c);
      n++; sum += a; if (a <= 10) good++;
      w.showMarks(true);
      fb.innerHTML = (a <= 5 ? '<b class="good">Perfect.</b> ' : a <= 15 ? '<b class="good">Bine.</b> ' : '<b class="bad">Mai e de lucru.</b> ') +
        (c === 0 ? 'Exact pe notă.' : 'Ești cu ' + a + ' cenți prea ' + (c > 0 ? 'sus (culisa prea înăuntru)' : 'jos (culisa prea afară)') + '.') + ' Era poziția ' + target.p + '.';
      stat.textContent = 'Încercări: ' + n + ' · sub 10 cenți: ' + good + ' · abatere medie: ' + Math.round(sum / n) + ' cenți';
    };
    const checkB = h('button.btn.primary', { type: 'button', onclick: check }, 'Verifică');
    el.append(h('div.stage', h('span.trombon-lbl', 'Intonație pe culisă'), title, w.el,
      h('div.row', h('button.btn', { type: 'button', onclick: hear }, 'Ascultă ținta'), droneB, checkB, h('button.btn', { type: 'button', onclick: next }, 'Altă notă')),
      fb, stat, h('p.muted.small', { html: 'Sună cât ții de culisă sau cu <kbd>Spațiu</kbd>; reglaj fin cu <kbd>←</kbd> <kbd>→</kbd>. Cu burdonul pornit, bătăile dintre cele două sunete dispar când ești exact.' })));
    next();
  }
  function tabTrain(el) {
    const modes = [['poz', 'Poziția notei', gamePos], ['int', 'Intonație pe culisă', gameTune], ['cheie', 'Citire în cheia Fa', gameClef]];
    const bar = h('div.row', { role: 'group', 'aria-label': 'Alege exercițiul' }), box = h('div.col');
    const show = (id) => {
      cleanup(); S.store.set('trombon.joc', id);
      const md = modes.find((x) => x[0] === id) || modes[0];
      [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', modes[i] === md ? 'true' : 'false'));
      box.replaceChildren(); md[2](box);
    };
    modes.forEach((md) => bar.append(h('button.btn', { type: 'button', onclick: () => show(md[0]) }, md[1])));
    el.append(bar, box);
    show(S.store.get('trombon.joc', 'poz'));
  }

  /* ================= tab: Piese ================= */
  function tabSongs(el) {
    const bar = h('div.row', { role: 'group', 'aria-label': 'Alege piesa' }), box = h('div.col');
    const show = (id) => {
      cleanup(); S.store.set('trombon.piesa', id);
      const sg = SONGS.find((x) => x.id === id) || SONGS[0];
      [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', SONGS[i] === sg ? 'true' : 'false'));
      const card = h('div.card', h('div', h('h3', sg.title), h('p.muted.small', sg.by + ' · domeniu public · în Si♭ major')), h('p.small', sg.tip));
      box.replaceChildren(card); songView(card, sg);
    };
    SONGS.forEach((sg) => bar.append(h('button.btn', { type: 'button', onclick: () => show(sg.id) }, sg.title)));
    el.append(bar, box, h('p.muted.small', 'Numărul de sub fiecare notă este poziția culisei. Atinge o notă ca s-o auzi; bemolii sunt scriși la fiecare notă.'));
    show(S.store.get('trombon.piesa', 'oda'));
  }

  S.register({
    id: 'trombon',
    name: 'Trombon',
    family: 'Suflători',
    tagline: 'Alama cu culisă: șapte poziții, glissando adevărat și un sunet cald, în cheia Fa.',
    intro: 'Trombon tenor în Si♭, scris în Do, în cheia Fa. Înveți buzz-ul, cele 7 poziții ale culisei, seria armonică și primele piese, cu o culisă virtuală pe care o tragi cu degetul.',
    lessons: LESSONS,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'pozitii', label: 'Poziții', render: tabPositions },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
    ],
  });
})();
