/* SPDX-License-Identifier: Apache-2.0 */
/* Boluri tibetane (boluri cântătoare) — modul pentru „Școala de instrumente”. Doar muzică și ascultare. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date ---------- */
  // Set de 6 boluri (acordaj orientativ; bolurile reale au înălțimi și parțiale ușor diferite).
  const NOTES = ['C3', 'D3', 'E3', 'G3', 'A3', 'C4'];
  const N = NOTES.length, MID = NOTES.map((n) => M.midi(n));
  const FREQ = NOTES.map((n) => M.freq(n));
  const label = (i) => M.ro(MID[i]) + ' (' + NOTES[i].replace('#', '♯') + ')';
  const SIZE = [1, 0.95, 0.9, 0.82, 0.76, 0.68];            // rază relativă: bol mai grav = mai mare
  // Rapoarte orientative ale parțialelor unui bol (NU armonice). Variază de la bol la bol.
  const RAT = [1, 2.71, 5.15, 8.46];
  const AMP = [1, 0.55, 0.28, 0.14];
  const DEC = [11, 6, 3.2, 1.6];                           // secunde (aprox.) până la dispariție
  const BEATW = [0.3, 0.7, 1.1, 1.9];                      // mică diferență în Hz între „perechile” de fiecare parțială
  const INT = ['unison', 'secundă mică', 'secundă mare', 'terță mică', 'terță mare', 'cvartă', 'tritonul', 'cvintă', 'sextă mică', 'sextă mare', 'septimă mică', 'septimă mare', 'octavă'];
  const CODES = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'];
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- stil ---------- */
  if (!document.getElementById('boluri-style')) {
    const st = document.createElement('style'); st.id = 'boluri-style';
    st.textContent = `
.boluri-cv{width:100%;height:300px;border-radius:12px;background:#0f1816;display:block;touch-action:none;cursor:pointer;outline-offset:2px}
.boluri-cv.small{height:130px}
.boluri-sel{display:flex;flex-wrap:wrap;gap:8px}
.boluri-sel .btn{min-width:58px;min-height:44px;padding:6px 10px;line-height:1.15;text-align:center}
.boluri-sel .btn small{display:block;font-size:.72rem;opacity:.75}
.boluri-ctl{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
.boluri-ctl .field{min-width:140px;flex:1}
.boluri-bars{display:flex;flex-direction:column;gap:6px}
.boluri-bar{display:flex;gap:8px;align-items:center;font-size:.85rem}
.boluri-bar span.nm{width:150px;flex:none}
.boluri-bar .tr{flex:1;height:12px;background:#1d2b28;border-radius:6px;overflow:hidden}
.boluri-bar .tr i{display:block;height:100%;width:0;background:#e0a443;border-radius:6px}
.boluri-big{font-family:var(--font-display);font-size:2rem}
.boluri-ring{width:min(240px,70vw);aspect-ratio:1;border-radius:50%;margin:8px auto;border:2px solid #e0a443;background:radial-gradient(circle,#2a3a36 0%,#14201e 70%);display:flex;align-items:center;justify-content:center;transform:scale(.55);color:#e9efe9;font-size:1.2rem;text-align:center}
.boluri-seq{display:flex;flex-wrap:wrap;gap:6px}
.boluri-seq span{padding:6px 9px;border-radius:8px;border:1px solid var(--line);min-width:44px;text-align:center;font-size:.85rem}
.boluri-seq span.on{background:var(--brass-soft);border-color:var(--brass);font-weight:700}
.boluri-seq span.gap{opacity:.55;border-style:dashed}
.boluri-table{width:100%;border-collapse:collapse;font-size:.92rem}
.boluri-table th,.boluri-table td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left}
.boluri-chk{display:flex;align-items:center;gap:10px;min-height:40px}
.boluri-chk input{width:20px;height:20px}
.boluri-score{display:flex;gap:16px;flex-wrap:wrap}
`;
    document.head.append(st);
  }

  /* ---------- sunet ---------- */
  let bus = null, vol = S.store.get('boluri.vol', 0.8);
  const live = new Set();
  function getBus() {
    const c = A.ctx();
    if (bus && bus.c === c) return bus;
    const g = c.createGain(); g.gain.value = vol; g.connect(A.out);
    bus = { c, g }; return bus;
  }
  function setVol(v) { vol = v; S.store.set('boluri.vol', v); if (bus) bus.g.gain.setTargetAtTime(v, bus.c.currentTime, 0.03); }

  // Lovitură: parțiale inarmonice, fiecare în două oscilatoare ușor diferite (bătăi interne lente).
  // f în Hz; vel 0..1; long = factor de durată; mask = parțiale folosite.
  function strikeHz(f, vel, when, long, mask) {
    const b = getBus(), c = b.c, t = Math.max(when || 0, c.currentTime + 0.005), lg = long || 1;
    vel = clamp(vel == null ? 0.7 : vel, 0.05, 1);
    RAT.forEach((r, k) => {
      if (mask && !mask[k]) return;
      const fr = f * r; if (fr > 11000) return;
      const peak = 0.2 * AMP[k] * Math.pow(vel, 1 + k * 0.45), tau = (DEC[k] * lg) / 4.6;
      for (let j = 0; j < 2; j++) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = fr + (j ? BEATW[k] : 0);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak * 0.5, t + 0.004 + k * 0.0015);
        g.gain.setTargetAtTime(0, t + 0.01, tau);
        o.connect(g); g.connect(b.g); o.start(t); o.stop(t + tau * 7 + 0.1);
      }
    });
    A.noise({ when: t, dur: 0.05, gain: 0.12 * vel, filter: 'bandpass', freq: 2600, q: 0.9 });
  }
  const strike = (i, vel, when, long, mask) => strikeHz(FREQ[i], vel, when, long, mask);

  // Voce ținută (frecare / sunet continuu). level 0..1 se schimbă fluid.
  function hold(f, o = {}) {
    const b = getBus(), c = b.c, t = c.currentTime, out = c.createGain();
    out.gain.value = 0; out.connect(b.g);
    const parts = [], mask = o.mask || [1, 1, 1, 0];
    RAT.forEach((r, k) => {
      if (!mask[k] || f * r > 11000) return;
      const pair = o.shimmer === false ? [0] : [0, BEATW[k] * 0.6];
      pair.forEach((off) => {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine'; osc.frequency.value = f * r + off; g.gain.value = 0.16 * AMP[k] * (k ? 0.7 : 1);
        osc.connect(g); g.connect(out); osc.start(t); parts.push({ osc, r, off });
      });
    });
    let wob = null;
    if (o.wobble !== false) {
      wob = c.createOscillator(); const wg = c.createGain(); wob.frequency.value = 0.35; wg.gain.value = 0.06; wob.connect(wg); wg.connect(out.gain); wob.start(t);
    }
    let stopped = false;
    const v = {
      level(x, tau) { if (!stopped) out.gain.setTargetAtTime(x * 0.9, c.currentTime, tau || 0.35); },
      setBase(hz) { parts.forEach((p) => p.osc.frequency.setTargetAtTime(hz * p.r + p.off, c.currentTime, 0.05)); },
      stop() {
        if (stopped) return; stopped = true; live.delete(v);
        const n = c.currentTime; out.gain.cancelScheduledValues(n); out.gain.setTargetAtTime(0, n, 0.25);
        parts.forEach((p) => p.osc.stop(n + 1.6)); if (wob) wob.stop(n + 1.6);
      },
    };
    live.add(v); return v;
  }
  function killAll() {
    live.forEach((v) => v.stop());
    if (bus) { const b = bus; b.g.gain.setTargetAtTime(0, b.c.currentTime, 0.05); setTimeout(() => { try { b.g.disconnect(); } catch (e) {} }, 400); bus = null; }
  }
  const leave = (fn) => S.onLeave(fn);
  S.onLeave(killAll);

  /* ---------- scenă: bolul pe canvas ---------- */
  // Un bol (selectabil), lovit cu atingere sau frecat cu mișcare circulară.
  function bowlStage(root, opt = {}) {
    let cur = opt.start || 3, mode = opt.mode || 'lovește', energy = 0, rub = null, rubLevel = 0, auto = false, autoSpeed = 0.5;
    let ang = null, lastT = 0, speed = 0, ptr = null, ripples = [], phase = 0, lastMove = 0, lastStr = 0;
    const cv = h('canvas.boluri-cv', { tabindex: 0, role: 'img', 'aria-label': 'Bol cântător: atinge pentru lovire, în modul Frecare mișcă degetul în cerc' });
    const readout = h('div.muted.small', { 'aria-live': 'polite' });
    const sel = h('div.boluri-sel');
    const btns = NOTES.map((n, i) => h('button.btn', { type: 'button', 'aria-pressed': i === cur, title: 'Tasta ' + (i + 1), onclick: () => { select(i); strikeCur(0.7); } }, M.ro(MID[i]), h('small', n)));
    btns.forEach((b) => sel.append(b));
    const modeBtns = ['lovește', 'frecare'].map((m) => h('button.btn', { type: 'button', 'aria-pressed': m === mode, onclick: () => setMode(m) }, m === 'lovește' ? 'Ciocănel (lovește)' : 'Baghetă (frecare)'));
    const autoBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => toggleAuto() }, 'Frecare automată');
    const speedIn = h('input', { type: 'range', min: 0.15, max: 1, step: 0.01, value: autoSpeed, 'aria-label': 'Viteza frecării automate', oninput: () => { autoSpeed = +speedIn.value; } });
    const volIn = h('input', { type: 'range', min: 0.1, max: 1, step: 0.01, value: vol, 'aria-label': 'Volum', oninput: () => setVol(+volIn.value) });
    const velIn = h('input', { type: 'range', min: 0.2, max: 1, step: 0.01, value: 0.7, 'aria-label': 'Forța loviturii' });
    function select(i) { stopRub(); cur = i; btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); upd(); if (mode === 'frecare' && auto) startRub(); }
    function setMode(m) { stopRub(); mode = m; modeBtns.forEach((b, j) => b.setAttribute('aria-pressed', ['lovește', 'frecare'][j] === m)); if (m === 'lovește') { auto = false; autoBtn.setAttribute('aria-pressed', 'false'); } upd(); }
    function upd() { readout.textContent = 'Bol: ' + label(cur) + ' · ' + FREQ[cur].toFixed(1).replace('.', ',') + ' Hz · ' + (mode === 'lovește' ? 'atinge bolul sau apasă tasta ' + (cur + 1) + ' / Spațiu' : 'ține apăsat și mișcă degetul în cerc în jurul bolului'); }
    function strikeCur(v) { strike(cur, v); energy = Math.min(1.2, energy + v); ripples.push({ t: performance.now(), a: v }); lastStr = performance.now(); }
    function startRub() { if (!rub) rub = hold(FREQ[cur]); }
    function stopRub() { if (rub) { rub.stop(); rub = null; } rubLevel = 0; speed = 0; }
    function toggleAuto() { if (mode !== 'frecare') setMode('frecare'); auto = !auto; autoBtn.setAttribute('aria-pressed', auto); if (auto) startRub(); else if (!ptr) stopRub(); }
    const angOf = (e) => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    cv.addEventListener('pointerdown', (e) => {
      cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      ptr = { x: e.clientX, y: e.clientY };
      if (mode === 'lovește') { const r = cv.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / (Math.min(r.width, r.height) / 2); strikeCur(clamp(+velIn.value * (0.8 + 0.4 * Math.min(1, d)), 0.15, 1)); }
      else { startRub(); ang = angOf(e); lastT = performance.now(); }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!ptr) return; ptr = { x: e.clientX, y: e.clientY };
      if (mode !== 'frecare') return;
      const a = angOf(e), t = performance.now(); let da = a - ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const dt = Math.max(8, t - lastT) / 1000; speed = speed * 0.7 + (Math.abs(da) / dt) * 0.3; ang = a; lastT = t; lastMove = t;
    });
    const up = () => { ptr = null; if (!auto) { if (rub) rub.level(0, 0.5); setTimeout(() => { if (!ptr && !auto) stopRub(); }, 1800); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const key = (e) => {
      if (!root.isConnected) return;
      if (e.target.matches && e.target.matches('input,select,textarea')) return;
      const i = CODES.indexOf(e.code);
      if (i >= 0 && !e.repeat) { select(i); if (mode === 'lovește') strikeCur(+velIn.value); }
      else if (e.code === 'Space' && !e.repeat && mode === 'lovește' && document.activeElement === cv) { e.preventDefault(); strikeCur(+velIn.value); }
    };
    window.addEventListener('keydown', key);
    let raf = 0, last = performance.now();
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (mode === 'frecare') {
        let target = 0;
        if (auto) target = autoSpeed;
        else if (ptr) { if (now - lastMove > 150) speed *= 0.9; target = clamp(speed / 7, 0, 1); }
        if (rub) { rubLevel += (target - rubLevel) * Math.min(1, dt * 2); rub.level(rubLevel * rubLevel * 0.9 + (rubLevel > 0.1 ? 0.05 : 0), 0.3); }
        phase += dt * (2 + 9 * rubLevel);
        energy = Math.max(energy * Math.pow(0.5, dt / 5), rubLevel);
      } else energy *= Math.pow(0.5, dt / 3.5);
      draw(now);
    }
    function draw(now) {
      const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hh);
      const cx = w / 2, cy = hh / 2, R = Math.min(w, hh) * 0.42 * SIZE[cur];
      ripples = ripples.filter((r) => now - r.t < 3200);
      ripples.forEach((r) => { const p = (now - r.t) / 3200; g.strokeStyle = 'rgba(224,164,67,' + (0.5 * (1 - p) * r.a).toFixed(3) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R * (1.05 + p * 0.55), 0, 7); g.stroke(); });
      const wob = Math.min(1, energy) * 0.018;
      const path = (rad, k) => { g.beginPath(); for (let a = 0; a <= 6.2832 + 0.05; a += 0.05) { const rr = rad * (1 + wob * Math.sin(4 * a + phase * k)); const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); a ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
      const gr = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R * 1.05); gr.addColorStop(0, '#f0c36a'); gr.addColorStop(0.6, '#b8812c'); gr.addColorStop(1, '#6e4a14');
      path(R, 1); g.fillStyle = gr; g.fill();
      path(R * 0.86, -1); g.fillStyle = '#2c2110'; g.fill();
      const gi = g.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 0.86); gi.addColorStop(0, '#4b3a1d'); gi.addColorStop(1, '#6b5226');
      path(R * 0.84, -1); g.fillStyle = gi; g.fill();
      g.strokeStyle = 'rgba(255,230,170,' + (0.25 + 0.5 * Math.min(1, energy)).toFixed(2) + ')'; g.lineWidth = 2; path(R * 0.97, 1); g.stroke();
      g.fillStyle = '#e9efe9'; g.font = '600 15px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(M.ro(MID[cur]) + ' · ' + NOTES[cur], cx, cy + 5);
      if (mode === 'frecare') { // bagheta
        const a = auto ? phase * 0.7 : ptr ? ang : -0.8, px = cx + R * 0.96 * Math.cos(a), py = cy + R * 0.96 * Math.sin(a);
        g.strokeStyle = '#d9e2dd'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px + Math.cos(a) * R * 0.9, py + Math.sin(a) * R * 0.9 - 14); g.lineTo(px, py); g.stroke();
        g.fillStyle = 'rgba(224,164,67,.9)'; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill();
      }
    }
    raf = requestAnimationFrame(frame);
    leave(() => { cancelAnimationFrame(raf); window.removeEventListener('keydown', key); stopRub(); });
    upd();
    root.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between', gap: '8px' } }, h('span.eyebrow', { style: { color: '#9db0aa' } }, 'Bol cântător'), h('div.row', ...modeBtns)),
      cv, readout, sel,
      h('div.boluri-ctl',
        h('label.field', 'Volum', volIn),
        h('label.field', 'Forța loviturii', velIn),
        h('label.field', 'Viteza frecării automate', speedIn),
        autoBtn)));
    return { select, strikeCur };
  }

  // Rând de butoane pentru a lovi boluri (mini)
  function miniBowls(root, opt = {}) {
    const ids = opt.ids || NOTES.map((_, i) => i), box = h('div.boluri-sel');
    ids.forEach((i) => box.append(h('button.btn', { type: 'button', onclick: () => { strike(i, opt.vel == null ? 0.7 : opt.vel); if (opt.onHit) opt.onHit(i); } }, M.ro(MID[i]), h('small', NOTES[i]))));
    root.append(box); return box;
  }

  /* ---------- parțiale ---------- */
  function partialLab(root) {
    let bowl = 3, on = [1, 1, 1, 1], harm = false, cur = null;
    const bars = h('div.boluri-bars'), fills = [];
    const names = ['Fundamentala', 'Parțiala 2', 'Parțiala 3', 'Parțiala 4'];
    const chk = RAT.map((r, k) => {
      const cb = h('input', { type: 'checkbox', checked: true, 'aria-label': names[k], onchange: () => { on[k] = cb.checked ? 1 : 0; fills[k].style.opacity = on[k] ? 1 : 0.25; } });
      const fill = h('i'); fill.style.width = (AMP[k] * 100) + '%'; fills.push(fill);
      bars.append(h('div.boluri-bar', cb, h('span.nm', names[k] + ' · ×' + String(r).replace('.', ',')), h('div.tr', fill), h('span.num', (FREQ[bowl] * r).toFixed(0) + ' Hz')));
      return cb;
    });
    const upd = () => { [...bars.children].forEach((row, k) => { row.lastChild.textContent = (harm ? FREQ[bowl] * (k + 1) : FREQ[bowl] * RAT[k]).toFixed(0) + ' Hz'; row.querySelector('.nm').textContent = names[k] + ' · ×' + String(harm ? k + 1 : RAT[k]).replace('.', ','); }); };
    const sel = h('select.input', { 'aria-label': 'Bol', onchange: () => { bowl = +sel.value; upd(); } }, NOTES.map((n, i) => h('option', { value: i, selected: i === bowl }, label(i))));
    const hb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { harm = !harm; hb.setAttribute('aria-pressed', harm); hb.textContent = harm ? 'Acum: armonice (1, 2, 3, 4)' : 'Acum: raporturi de bol'; upd(); } }, 'Acum: raporturi de bol');
    function play() {
      const f = FREQ[bowl], c = getBus().c, t = c.currentTime + 0.01, b = getBus();
      RAT.forEach((r, k) => {
        if (!on[k]) return; const fr = f * (harm ? k + 1 : r), peak = 0.2 * AMP[k], tau = DEC[k] / 4.6;
        const o = c.createOscillator(), g = c.createGain(); o.frequency.value = fr; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak * 0.7, t + 0.004); g.gain.setTargetAtTime(0, t + 0.01, tau);
        o.connect(g); g.connect(b.g); o.start(t); o.stop(t + tau * 7 + 0.1);
      });
    }
    root.append(h('div.stage', h('div.row', h('label.field', 'Bol', sel), hb, h('button.btn.primary', { type: 'button', onclick: play }, 'Ascultă')), bars,
      h('p.muted.small', 'Debifează parțialele ca să auzi ce aduce fiecare. Cu raporturile „de bol”, sunetul are o culoare metalică, cu clopoțel; cu armonice (1, 2, 3, 4) sună mai apropiat de o notă „de instrument cu coarde”. Valorile sunt orientative.')));
  }

  /* ---------- bătăi ---------- */
  function beatLab(root) {
    let bowl = 3, d = 1.5, vA = null, vB = null, t0 = 0, raf = 0, withP = false;
    const cv = h('canvas.boluri-cv.small', { role: 'img', 'aria-label': 'Anvelopa bătăilor: volumul urcă și coboară' });
    const info = h('div.boluri-big', { 'aria-live': 'off' });
    const dIn = h('input', { type: 'range', min: 0, max: 8, step: 0.1, value: d, 'aria-label': 'Diferența de frecvență în Hz', oninput: () => { d = +dIn.value; upd(); if (vB) vB.setBase(FREQ[bowl] + d); } });
    const sel = h('select.input', { 'aria-label': 'Bol de bază', onchange: () => { bowl = +sel.value; if (vA) { vA.setBase(FREQ[bowl]); vB.setBase(FREQ[bowl] + d); } upd(); } }, NOTES.map((n, i) => h('option', { value: i, selected: i === bowl }, label(i))));
    const pc = h('input', { type: 'checkbox', onchange: () => { withP = pc.checked; if (vA) { stop(); start(); } } });
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => (vA ? stop() : start()) }, 'Pornește cele două boluri');
    function upd() { info.textContent = d < 0.05 ? 'Unison: fără bătăi' : String(d.toFixed(1)).replace('.', ',') + ' bătăi pe secundă' + (d < 0.7 ? ' (foarte lente)' : d > 5 ? ' (rapide, sună „aspru”)' : ''); }
    function start() {
      const mask = withP ? [1, 1, 1, 0] : [1, 0, 0, 0];
      vA = hold(FREQ[bowl], { mask, shimmer: false, wobble: false }); vB = hold(FREQ[bowl] + d, { mask, shimmer: false, wobble: false });
      vA.level(0.6, 0.15); vB.level(0.6, 0.15); t0 = performance.now(); btn.textContent = 'Oprește'; btn.setAttribute('aria-pressed', 'true');
    }
    function stop() { if (vA) { vA.stop(); vB.stop(); vA = vB = null; } btn.textContent = 'Pornește cele două boluri'; btn.setAttribute('aria-pressed', 'false'); }
    function draw(now) {
      raf = requestAnimationFrame(draw);
      const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hh);
      const ts = vA ? (now - t0) / 1000 : 0, win = 4; // 4 secunde pe ecran
      g.strokeStyle = '#33443f'; g.beginPath(); g.moveTo(0, hh / 2); g.lineTo(w, hh / 2); g.stroke();
      g.strokeStyle = '#e0a443'; g.lineWidth = 2; g.beginPath();
      for (let x = 0; x <= w; x += 2) { const t = ts - win + (x / w) * win, env = Math.abs(Math.cos(Math.PI * d * t)); const y = hh / 2 - (vA ? env : Math.abs(Math.cos(Math.PI * d * (x / w) * win))) * (hh * 0.42); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.beginPath(); for (let x = 0; x <= w; x += 2) { const t = ts - win + (x / w) * win, env = Math.abs(Math.cos(Math.PI * d * t)); const y = hh / 2 + (vA ? env : Math.abs(Math.cos(Math.PI * d * (x / w) * win))) * (hh * 0.42); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    }
    raf = requestAnimationFrame(draw); leave(() => { cancelAnimationFrame(raf); stop(); });
    upd();
    root.append(h('div.stage', cv, info,
      h('div.boluri-ctl', h('label.field', 'Bol de bază', sel), h('label.field', 'Diferența dintre boluri: ' , dIn), btn),
      h('label.boluri-chk', pc, h('span', 'Cu parțialele superioare (mai aproape de un bol real)')),
      h('p.muted.small', 'Două sunete foarte apropiate ca înălțime se adună și se anulează pe rând: volumul „pulsează”. Numărul de pulsații pe secundă este chiar diferența de frecvență în Hz. Ascultă cu căști sau difuzoare bune; unele boxe mici nu redau bine sunetele grave.')));
  }

  /* ---------- respirație ---------- */
  function breathWidget(root) {
    let inh = 4, exh = 6, run = false, raf = 0, timer = 0, t0 = 0, cycles = 0, phaseNow = '';
    const ring = h('div.boluri-ring', 'Pregătit'), cnt = h('div.muted.small', { 'aria-live': 'polite' }, 'Cicluri: 0');
    const iIn = h('input', { type: 'range', min: 3, max: 6, step: 1, value: inh, 'aria-label': 'Durata inspirului', oninput: () => { inh = +iIn.value; lab(); } });
    const eIn = h('input', { type: 'range', min: 4, max: 8, step: 1, value: exh, 'aria-label': 'Durata expirului', oninput: () => { exh = +eIn.value; lab(); } });
    const l1 = h('span'), l2 = h('span');
    const lab = () => { l1.textContent = inh + ' s'; l2.textContent = exh + ' s'; };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (run ? stop() : start()) }, 'Pornește');
    function cycle() {
      if (!run) return;
      strike(5, 0.5, 0, 0.8); phaseNow = 'in'; t0 = performance.now(); ring.firstChild && (ring.textContent = 'Inspiră');
      timer = setTimeout(() => { if (!run) return; strike(1, 0.55, 0, 1.2); phaseNow = 'out'; t0 = performance.now(); ring.textContent = 'Expiră'; timer = setTimeout(() => { cycles++; cnt.textContent = 'Cicluri: ' + cycles; cycle(); }, exh * 1000); }, inh * 1000);
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      const p = (now - t0) / 1000; let s = 0.55;
      if (run && phaseNow === 'in') s = 0.55 + 0.45 * clamp(p / inh, 0, 1); else if (run && phaseNow === 'out') s = 1 - 0.45 * clamp(p / exh, 0, 1);
      ring.style.transform = 'scale(' + s.toFixed(3) + ')';
    }
    function start() { run = true; cycles = 0; cnt.textContent = 'Cicluri: 0'; btn.textContent = 'Oprește'; cycle(); }
    function stop() { run = false; clearTimeout(timer); phaseNow = ''; ring.textContent = 'Pregătit'; btn.textContent = 'Pornește'; }
    raf = requestAnimationFrame(loop); leave(() => { run = false; clearTimeout(timer); cancelAnimationFrame(raf); });
    lab();
    root.append(h('div.stage', ring, cnt,
      h('div.boluri-ctl', h('label.field', h('span', 'Inspir ', l1), iIn), h('label.field', h('span', 'Expir ', l2), eIn), btn),
      h('p.muted.small', 'Un bol mai înalt marchează începutul inspirului, unul mai grav începutul expirului. Este un exercițiu de ritm lent și de atenție la sunet; alege durate la care te simți confortabil și oprește-te oricând.')));
  }

  /* ---------- piese originale ---------- */
  // [bol, timp în bătăi, forță]; -1 = doar pauză (nu e nevoie, pauza = timp)
  const PIECES = [
    { id: 'unda', name: 'Undă (motiv original)', bpm: 44, long: 1.3, seq: [[3, 0, 0.6], [1, 4, 0.55], [0, 8, 0.7], [3, 12, 0.5], [4, 14, 0.5], [5, 16, 0.65]], note: 'Șase lovituri rare. Lasă fiecare sunet să se stingă aproape de tot înainte de următorul.' },
    { id: 'perechi', name: 'Perechi (motiv original)', bpm: 52, long: 1, seq: [[0, 0, 0.7], [3, 0, 0.5], [1, 4, 0.6], [4, 4, 0.45], [2, 8, 0.65], [5, 8, 0.5], [0, 12, 0.7], [3, 12, 0.5], [5, 12, 0.4]], note: 'Perechi de boluri lovite împreună; la final se adaugă și un al treilea. Ascultă cum se amestecă parțialele.' },
    { id: 'urcus', name: 'Urcuș și odihnă (motiv original)', bpm: 60, long: 0.9, seq: [[0, 0, 0.55], [1, 1.5, 0.55], [2, 3, 0.6], [3, 4.5, 0.6], [4, 6, 0.65], [5, 7.5, 0.75], [3, 12, 0.4], [0, 16, 0.6]], note: 'Gama urcă în pași egali, apoi urmează o pauză lungă și două lovituri blânde.' },
  ];
  function piecePlayer(root) {
    let pc = PIECES[0], timers = [], playing = false, bpm = pc.bpm;
    const seqBox = h('div.boluri-seq'), note = h('p.muted.small'), bpmIn = h('input', { type: 'range', min: 30, max: 80, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +bpmIn.value; bl.textContent = bpm + ' BPM'; } });
    const bl = h('span.num', bpm + ' BPM');
    const sel = h('select.input', { 'aria-label': 'Piesă', onchange: () => { stop(); pc = PIECES.find((p) => p.id === sel.value); bpm = pc.bpm; bpmIn.value = bpm; bl.textContent = bpm + ' BPM'; show(); } }, PIECES.map((p) => h('option', { value: p.id }, p.name)));
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, 'Ascultă');
    function show() {
      seqBox.replaceChildren(); pc.seq.forEach((e, i) => { seqBox.append(h('span', { 'data-i': i }, M.ro(MID[e[0]]) + ' (' + NOTES[e[0]] + ')' + ' · bătaia ' + String(e[1]).replace('.', ','))); });
      note.textContent = pc.note + ' Motiv scris pentru această școală, nu o piesă tradițională.';
    }
    function stop() { timers.forEach(clearTimeout); timers = []; playing = false; btn.textContent = 'Ascultă'; [...seqBox.children].forEach((c) => c.classList.remove('on')); }
    function play() {
      stop(); playing = true; btn.textContent = 'Oprește'; const spb = 60 / bpm; let end = 0;
      pc.seq.forEach((e, i) => {
        const ms = e[1] * spb * 1000; end = Math.max(end, ms);
        timers.push(setTimeout(() => { strike(e[0], e[2], 0, pc.long); [...seqBox.children].forEach((c, j) => c.classList.toggle('on', j === i)); }, ms));
      });
      timers.push(setTimeout(stop, end + 6000));
    }
    leave(stop); show();
    root.append(h('div.card', h('div.row', h('label.field', 'Piesă', sel), h('label.field', h('span', 'Tempo ', bl), bpmIn), btn), seqBox, note));
  }

  /* ---------- joc generic ---------- */
  function quiz(root, o) {
    const key = 'boluri.best.' + o.id; let round = 0, score = 0, streak = 0, cur = null, best = S.store.get(key, 0), answered = false;
    const fb = h('div', { 'aria-live': 'polite', style: { minHeight: '1.6em' } }), sc = h('div.boluri-score'), opts = h('div.row', { style: { flexWrap: 'wrap' } });
    const again = h('button.btn', { type: 'button', onclick: () => cur && cur.play() }, 'Ascultă din nou');
    const next = h('button.btn.primary', { type: 'button', onclick: () => nextRound() }, 'Următoarea');
    function paint() { sc.replaceChildren(h('span', 'Scor: ', h('b.num', score + ' / ' + round)), h('span', 'Serie: ', h('b.num', streak)), h('span', 'Cel mai bun scor: ', h('b.num', best))); }
    function nextRound() {
      answered = false; cur = o.make(); fb.textContent = ''; fb.className = ''; opts.replaceChildren();
      cur.options.forEach((p) => opts.append(h('button.btn', { type: 'button', onclick: (ev) => answer(p, ev.currentTarget) }, p.label)));
      next.disabled = true; cur.play();
    }
    function answer(p, b) {
      if (answered) return; answered = true; round++; next.disabled = false;
      if (p.value === cur.answer) { score++; streak++; fb.textContent = 'Corect. ' + (cur.explain || ''); fb.className = 'good'; b.classList.add('on'); }
      else { streak = 0; fb.textContent = 'Nu chiar. Răspunsul era: ' + cur.options.find((x) => x.value === cur.answer).label + '. ' + (cur.explain || ''); fb.className = 'bad'; }
      if (score > best) { best = score; S.store.set(key, best); } paint();
    }
    paint(); next.disabled = true;
    root.append(h('div.card', h('h3', o.title), h('p.muted', o.desc), sc, h('div.row', again, next), opts, fb));
    const start = h('button.btn.primary', { type: 'button', onclick: () => { start.remove(); nextRound(); } }, 'Începe');
    root.lastChild.insertBefore(start, opts);
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'ce-este', title: 'Ce este un bol cântător', level: 1, minutes: 5,
      html: '<p>Un bol cântător este un bol metalic care sună îndelung după ce e lovit sau frecat pe margine. Spre deosebire de o coardă sau un ton de flaut, sunetul lui nu are o singură „înălțime curată”: pe lângă nota principală, <b>fundamentala</b>, se aud și alte frecvențe, <b>parțiale</b>, care nu sunt multipli întregi ai fundamentalei. De aceea sună metalic, ca un clopoțel, și „strălucește”.</p><p>Ascultă pe rând cele șase boluri din set. Cele mari sună mai grav, cele mici mai sus. Lasă sunetul să se stingă singur și ascultă până la capăt.</p>',
      demo(el) { miniBowls(el); el.append(h('p.muted.small', 'Setul de aici este virtual: șase boluri acordate orientativ Do-Re-Mi-Sol-La-Do. Bolurile reale au acordaje și sunete diferite de la unul la altul.')); } },
    { id: 'pregatire', title: 'Pregătirea: așezare și ținere', level: 1, minutes: 5,
      html: '<p>Un bol sună bine doar dacă poate vibra liber. Așază-l pe o pernuță moale sau ține-l pe palma întinsă, cu degetele departe de margine și de pereții laterali. Dacă strângi bolul sau îl atingi cu degetele, sunetul se înăbușă.</p><p>Ciocănelul se ține ușor, ca un creion lung, fără strângere. Bagheta pentru frecare se ține mai ferm, dar relaxat din încheietură. Alege un loc liniștit: sunetul unui bol e blând și se pierde ușor în zgomot.</p>',
      demo(el) {
        const items = ['Bolul stă liber (pernă sau palmă deschisă)', 'Degetele nu ating pereții bolului', 'Umerii și încheietura sunt relaxate', 'Încăperea este liniștită', 'Telefonul este pe silențios'];
        const key = 'boluri.chk', st = S.store.get(key, [0, 0, 0, 0, 0]), res = h('p.muted.small');
        const upd = () => { const n = st.filter(Boolean).length; res.textContent = n === items.length ? 'Gata, ești pregătit.' : 'Bifate: ' + n + ' din ' + items.length; };
        el.append(h('div.card', h('h3', 'Listă de verificare'), ...items.map((t, i) => h('label.boluri-chk', h('input', { type: 'checkbox', checked: !!st[i], onchange: (e) => { st[i] = e.target.checked ? 1 : 0; S.store.set(key, st); upd(); } }), h('span', t))), res));
        upd();
      } },
    { id: 'lovirea', title: 'Lovirea cu ciocănelul', level: 1, minutes: 7,
      html: '<p>Lovește ușor, pe <b>exteriorul marginii</b>, apoi retrage ciocănelul imediat, ca să nu înăbușe vibrația. O lovitură moale dă un sunet mai rotund, cu puține parțiale înalte; una mai tare adaugă strălucire, dar nu face sunetul „mai plin”.</p><p>Încearcă trei forțe pe același bol: moale, medie, tare. Ascultă cât timp mai aud sunetul și cât de multă „strălucire” are la început.</p>',
      demo(el) {
        let bowl = 3; const sel = h('select.input', { 'aria-label': 'Bol', onchange: () => (bowl = +sel.value) }, NOTES.map((n, i) => h('option', { value: i, selected: i === 3 }, label(i))));
        el.append(h('div.card', h('label.field', 'Bol', sel), h('div.row', [['Moale', 0.25], ['Medie', 0.6], ['Tare', 1]].map(([t, v]) => h('button.btn', { type: 'button', style: { minHeight: '44px' }, onclick: () => strike(bowl, v) }, t)))));
      } },
    { id: 'decadere', title: 'Ascultă decăderea sunetului', level: 1, minutes: 6,
      html: '<p>Un bol sună multe secunde. Partea cea mai ușor de auzit la început sunt parțialele înalte, care dispar repede. Rămâne fundamentala, tot mai slabă. A asculta bine înseamnă a urmări sunetul până când nu mai ești sigur dacă îl mai auzi.</p><p>Lovește și apasă „Nu mai aud nimic” când sunetul a dispărut pentru tine. Ține minte că durata depinde și de zgomotul din cameră.</p>',
      demo(el) {
        let t0 = 0; const best = S.store.get('boluri.decay', 0), out = h('p', best ? 'Cea mai lungă ascultare: ' + best.toFixed(1).replace('.', ',') + ' s' : 'Încă nicio măsurătoare.');
        const stopB = h('button.btn', { type: 'button', disabled: true, onclick: () => { const d = (performance.now() - t0) / 1000; stopB.disabled = true; const b = Math.max(d, S.store.get('boluri.decay', 0)); S.store.set('boluri.decay', b); out.textContent = 'Ai auzit ' + d.toFixed(1).replace('.', ',') + ' s. Cel mai lung timp: ' + b.toFixed(1).replace('.', ',') + ' s.'; } }, 'Nu mai aud nimic');
        const go = h('button.btn.primary', { type: 'button', onclick: () => { strike(0, 0.7, 0, 1.4); t0 = performance.now(); stopB.disabled = false; out.textContent = 'Ascultă…'; } }, 'Lovește bolul grav (Do3)');
        el.append(h('div.card', h('div.row', go, stopB), out));
      } },
    { id: 'frecare', title: 'Frecarea circulară', level: 2, minutes: 10,
      html: '<p>Pentru un sunet continuu, bagheta se plimbă în cerc pe exteriorul marginii, cu viteză constantă și apăsare ușoară. La început sunetul apare greu, apoi se „prinde” și crește. O mișcare prea rapidă sau prea apăsată dă zgomot în loc de ton; una prea lentă nu pune bolul în vibrație.</p><p>În demo, trece la „Baghetă (frecare)”, ține apăsat și mișcă degetul în cerc în jurul bolului. Alternativ, folosește „Frecare automată” și reglează viteza. Oprește mișcarea și ascultă cum se stinge sunetul.</p>',
      demo(el) { bowlStage(el, { mode: 'frecare', start: 1 }); } },
    { id: 'partiale', title: 'Parțiale inarmonice', level: 2, minutes: 8,
      html: '<p>La o coardă, parțialele sunt aproape multipli întregi ai fundamentalei (×1, ×2, ×3…) și se contopesc într-o notă clară. La un bol, raporturile sunt neregulate; în acest simulator folosim valori orientative de aproximativ ×1, ×2,7, ×5,2, ×8,5, iar la un bol real ele diferă. Urechea le aude ca timbru metalic, cu „clopoțel”.</p><p>Debifează pe rând parțialele și compară cu varianta armonică.</p>',
      demo(el) { partialLab(el); } },
    { id: 'bataile', title: 'Bătăi între două boluri', level: 2, minutes: 10,
      html: '<p>Când două boluri au frecvențe foarte apropiate, sunetul „pulsează”: devine mai tare și mai slab periodic. Se numesc <b>bătăi</b>. Frecvența bătăilor este diferența dintre cele două frecvențe: 220 Hz și 221,5 Hz dau 1,5 bătăi pe secundă.</p><p>Mută glisorul de la 0 la 8 Hz. La zero nu e nicio bătaie (unison), la valori mici sunetul se leagănă lent, la valori mari devine aspru. Un singur bol are adesea bătăi interne lente, pentru că nu este perfect simetric.</p>',
      demo(el) { beatLab(el); } },
    { id: 'intervale', title: 'Două boluri împreună: intervale', level: 2, minutes: 8,
      html: '<p>Poți lovi două boluri odată sau pe rând. Distanța dintre note, <b>intervalul</b>, se numește după numărul de semitonuri: 2 semitonuri sunt o secundă mare, 3 o terță mică, 7 o cvintă, 12 o octavă. Bolurile au parțiale inarmonice, deci intervalele sună mai „difuz” decât la pian; ascultă-le totuși: octava și cvinta tind să sune mai stabil, secunda mai tensionat.</p>',
      demo(el) {
        let a = 0, b = 3; const rA = h('select.input', { 'aria-label': 'Primul bol', onchange: () => { a = +rA.value; upd(); } }, NOTES.map((n, i) => h('option', { value: i, selected: i === 0 }, label(i))));
        const rB = h('select.input', { 'aria-label': 'Al doilea bol', onchange: () => { b = +rB.value; upd(); } }, NOTES.map((n, i) => h('option', { value: i, selected: i === 3 }, label(i))));
        const out = h('p');
        function upd() { const s = Math.abs(MID[b] - MID[a]); out.textContent = 'Interval: ' + INT[s] + ' (' + s + (s === 1 ? ' semiton' : ' semitonuri') + ')'; if (!INT[s]) out.textContent = 'Interval de ' + s + ' semitonuri'; }
        upd();
        el.append(h('div.card', h('div.row', h('label.field', 'Primul', rA), h('label.field', 'Al doilea', rB)), out,
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { strike(a, 0.65); strike(b, 0.65); } }, 'Împreună'), h('button.btn', { type: 'button', onclick: () => { strike(a, 0.65); strike(b, 0.65, getBus().c.currentTime + 2.2); } }, 'Pe rând'))));
      } },
    { id: 'respiratie', title: 'Pauze și ritm lent', level: 3, minutes: 8,
      html: '<p>Muzica pentru bol este făcută la fel de mult din tăcere ca din sunet. Un ritm lent și regulat te ajută să asculți mai atent: o lovitură, o pauză în care sunetul se stinge, apoi următoarea. Aici legăm lovirea de un ciclu simplu de numărat: un bol înalt la început, unul grav la mijloc.</p><p>Alege durate care ți se par comode. Nu e nevoie să forțezi: scopul este doar să asculți cum se așază sunetul în pauze.</p>',
      demo(el) { breathWidget(el); } },
    { id: 'motiv', title: 'Un motiv de ascultat', level: 3, minutes: 10,
      html: '<p>Iată trei motive scurte, scrise special pentru această școală. Fiecare lovitură are loc la o anumită <b>bătaie</b> (tempo mic, 44–60 pe minut), iar pauzele sunt lungi. Ascultă mai întâi, apoi cântă-le pe setul din tabul „Cântă”, cu pauzele lor.</p>',
      demo(el) { piecePlayer(el); } },
    { id: 'improvizatie', title: 'Improvizație liberă', level: 3, minutes: 12,
      html: '<p>Reguli simple pentru o improvizație: (1) lovește rar, (2) lasă fiecare sunet să se aleagă singur înainte de următorul, (3) alternează lovitura cu frecarea, (4) încearcă două boluri apropiate pentru bătăi lente, (5) termină cu un sunet lung, care se stinge singur.</p><p>Nu există notă „greșită”: ascultă ce rămâne în cameră și răspunde acelui sunet.</p>',
      demo(el) { bowlStage(el, { start: 2 }); } },
  ];

  /* ---------- taburi ---------- */
  const tabs = [
    { id: 'canta', label: 'Cântă', render(el) {
      el.append(h('p.muted', 'Alege un bol. În modul „Ciocănel” lovești cu atingerea (mai aproape de margine = mai strălucitor). În modul „Baghetă” ții apăsat și mișcă în cerc; cu cât mișcarea e mai regulată, cu atât sunetul crește. Taste 1–6 aleg bolul, Spațiu lovește.'));
      bowlStage(el, { start: 3 });
    } },
    { id: 'bataile', label: 'Bătăi', render(el) { el.append(h('p.muted', 'Laborator de bătăi: două boluri ușor dezacordate.')); beatLab(el); } },
    { id: 'partiale', label: 'Parțiale', render(el) { el.append(h('p.muted', 'Compară sunetul unui bol cu un sunet armonic.')); partialLab(el); } },
    { id: 'respiratie', label: 'Respirație', render(el) { breathWidget(el); } },
    { id: 'piese', label: 'Piese', render(el) { el.append(h('p.muted', 'Motive originale, lente, pentru ascultare și exersare.')); piecePlayer(el); } },
    { id: 'antrenament', label: 'Antrenament', render(el) {
      const g = h('div.col');
      quiz(g, {
        id: 'inalt', title: 'Care e mai înalt?', desc: 'Ascultă două boluri pe rând și alege pe cel mai înalt ca ton.',
        make() {
          let a = Math.floor(Math.random() * N), b; do b = Math.floor(Math.random() * N); while (b === a);
          return { options: [{ label: 'Primul', value: 'a' }, { label: 'Al doilea', value: 'b' }], answer: MID[a] > MID[b] ? 'a' : 'b', explain: label(a) + ' și ' + label(b) + '.',
            play() { const t = getBus().c.currentTime; strike(a, 0.7, t + 0.05); strike(b, 0.7, t + 2.6); } };
        } });
      quiz(g, {
        id: 'bataile', title: 'Bătăi lente sau rapide?', desc: 'Două boluri sună împreună câteva secunde. Estimează cât de repede pulsează.',
        make() {
          const lv = rnd([{ d: 0.8, l: 'lente (sub 1,5 pe s)' }, { d: 3, l: 'medii (aprox. 3 pe s)' }, { d: 7, l: 'rapide (peste 5 pe s)' }]), i = Math.floor(Math.random() * N);
          return { options: [{ label: 'Lente', value: 0.8 }, { label: 'Medii', value: 3 }, { label: 'Rapide', value: 7 }], answer: lv.d, explain: 'Erau ' + lv.d.toString().replace('.', ',') + ' bătăi pe secundă.',
            play() { const a = hold(FREQ[i], { mask: [1, 0, 0, 0], shimmer: false, wobble: false }), b = hold(FREQ[i] + lv.d, { mask: [1, 0, 0, 0], shimmer: false, wobble: false }); a.level(0.6, 0.1); b.level(0.6, 0.1); setTimeout(() => { a.stop(); b.stop(); }, 3500); } };
        } });
      quiz(g, {
        id: 'mod', title: 'Lovire sau frecare?', desc: 'Ascultă sunetul și spune cum a fost produs.',
        make() {
          const rub = Math.random() < 0.5, i = Math.floor(Math.random() * N);
          return { options: [{ label: 'Lovire', value: 'l' }, { label: 'Frecare', value: 'f' }], answer: rub ? 'f' : 'l', explain: rub ? 'Frecarea începe lent și crește treptat.' : 'Lovitura începe imediat, cu atac clar.',
            play() { if (rub) { const v = hold(FREQ[i]); v.level(0.7, 0.8); setTimeout(() => v.level(0, 0.5), 2200); setTimeout(() => v.stop(), 3200); } else strike(i, 0.7); } };
        } });
      el.append(g);
    } },
    { id: 'referinte', label: 'Referințe', render(el) {
      const rows = NOTES.map((n, i) => h('tr', h('td', label(i)), h('td.num', FREQ[i].toFixed(1).replace('.', ',') + ' Hz'), h('td', (SIZE[i] * 100).toFixed(0) + '%')));
      el.append(h('div.card', h('h3', 'Setul virtual'), h('div.scroll-x', h('table.boluri-table', h('thead', h('tr', h('th', 'Bol'), h('th', 'Frecvență'), h('th', 'Mărime relativă'))), h('tbody', ...rows))),
        h('p.muted.small', 'Acordaj convențional (La4 = 440 Hz). Bolurile reale sunt rareori acordate exact; folosește urechea.')),
        h('div.card', h('h3', 'Cuvinte de reținut'), h('div.prose', { html: '<ul><li><b>Fundamentala</b>: frecvența cea mai joasă și de obicei cea mai puternică, cea care dă nota bolului.</li><li><b>Parțială</b>: oricare dintre frecvențele componente ale sunetului.</li><li><b>Inarmonic</b>: cu parțiale care nu sunt multipli întregi ai fundamentalei.</li><li><b>Bătăi</b>: pulsații de volum între două sunete cu frecvențe apropiate; ritmul lor în Hz este diferența dintre frecvențe.</li><li><b>Decădere</b>: scăderea treptată a volumului după lovitură.</li><li><b>Frecare</b>: mișcare circulară cu bagheta pe margine, pentru sunet susținut.</li></ul>' })),
        h('div.card', h('h3', 'Sfaturi'), h('div.prose', { html: '<ul><li>Lovește rar și ascultă până la capăt.</li><li>Nu atinge pereții bolului cu degetele în timp ce sună.</li><li>Pentru frecare: viteză constantă, apăsare mică, apoi crește treptat.</li><li>Păstrează volumul comod; sunetele grave pot fi mai tari decât par.</li><li>Un profesor te poate ajuta cu poziția mâinilor și alegerea bagheților.</li></ul>' })));
    } },
  ];

  S.register({
    id: 'boluri', name: 'Boluri tibetane', family: 'Percuție',
    tagline: 'Sunete lungi, bătăi lente și ascultare atentă.',
    intro: 'Un bol cântător sună prin lovire sau prin frecare circulară, cu parțiale inarmonice și o decădere lungă. Aici înveți să asculți, să lovești și să freci, apoi să combini boluri apropiate pentru bătăi lente.',
    lessons, tabs,
  });
})();
