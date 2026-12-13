/* SPDX-License-Identifier: Apache-2.0 */
/* Tubă în Si♭ (BB♭), 3 pistoane, cheia Fa, sunet real. Modul de sine stătător. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- model fizic ---------- */
  // Seria deschisă: Si♭0 (pedală), Si♭1, Fa2, Si♭2, Re3, Fa3, Si♭3 = armonicele 1, 2, 3, 4, 5, 6, 8.
  const OPEN = [22, 34, 41, 46, 50, 53, 58], PARTIAL = [1, 2, 3, 4, 5, 6, 8];
  const VAL = [2, 1, 3]; // pistonul 1 = −2 semitonuri, 2 = −1, 3 = −3
  const COMBOS = [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]]; // indice = semitonuri coborâte
  const drop = (v) => v.reduce((s, on, i) => s + (on ? VAL[i] : 0), 0);
  const fl = (v) => { const a = []; v.forEach((on, i) => { if (on) a.push(i + 1); }); return a.length ? a.join('-') : '0'; };
  function fing(m) {
    for (let i = 1; i < OPEN.length; i++) { const d = OPEN[i] - m; if (d >= 0 && d <= 6) return { v: COMBOS[d], h: i }; }
    const d = OPEN[0] - m; if (d >= 0 && d <= 6) return { v: COMBOS[d], h: 0 };
    return null;
  }
  function alts(m) {
    const p = fing(m), out = [];
    if (!p) return out;
    for (let i = 1; i < OPEN.length; i++) COMBOS.concat([[0, 0, 1]]).forEach((v) => {
      if (OPEN[i] - drop(v) === m && !(i === p.h && fl(v) === fl(p.v))) out.push({ v, h: i });
    });
    return out;
  }
  const valid = (m, v) => OPEN.some((o, i) => i > 0 && o - drop(v) === m);

  const RO = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const LET = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6], FLAT = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  const oct = (m) => Math.floor(m / 12) - 1;
  const ro = (m) => RO[m % 12] + oct(m), en = (m) => EN[m % 12] + oct(m);
  const full = (m) => ro(m) + ' (' + en(m) + ')';
  const dia = (m) => oct(m) * 7 + LET[m % 12];
  const hz = (m) => M.freq(m).toFixed(1).replace('.', ',') + ' Hz';
  const store = (k, f) => S.store.get('tuba.' + k, f), save = (k, v) => S.store.set('tuba.' + k, v);

  /* ---------- sunet ---------- */
  // Dinte de fierăstrău filtrat la 600–900 Hz: armonicele 2–6 rămân puternice, deci nota se aude și în difuzoare mici.
  function voice(m, o = {}) {
    const f = M.freq(m);
    return A.tone(f, {
      type: 'sawtooth', cutoff: Math.max(600, Math.min(900, f * 6)), q: 0.9,
      attack: o.attack == null ? 0.06 : o.attack, release: o.release == null ? 0.14 : o.release,
      decay: 0.25, sustain: 0.85, gain: o.gain == null ? 0.34 : o.gain, when: o.when,
      dur: o.dur === undefined ? null : o.dur, detune: o.detune,
    });
  }
  function brass(ms, o = {}) {
    ms.forEach((m) => A.tone(M.freq(m), { type: 'sawtooth', cutoff: 1500, q: 0.7, attack: 0.015, release: 0.05, gain: o.gain == null ? 0.055 : o.gain, when: o.when, dur: o.dur || 0.2 }));
  }
  function snare(t, g) {
    A.noise({ when: t, dur: 0.09, gain: g, filter: 'highpass', freq: 1700 });
    A.tone(185, { when: t, dur: 0.04, type: 'triangle', gain: g * 0.5, release: 0.04 });
  }
  function playList(ms, step, o) {
    step = step || 0.42; let i = 0, t = 0;
    const next = () => { if (i >= ms.length) return; voice(ms[i++], Object.assign({ dur: step * 0.9 }, o)); t = setTimeout(next, step * 1000); };
    const stop = () => { clearTimeout(t); i = ms.length; };
    next(); S.onLeave(stop); return stop;
  }
  // buton „ține apăsat”: pornește/oprește un sunet ținut
  function holdBtn(label, start, stop, cls) {
    let on = false;
    const up = () => { if (!on) return; on = false; b.classList.remove('on'); stop(); };
    const b = h('button.btn' + (cls || ''), {
      type: 'button',
      onpointerdown: (e) => { e.preventDefault(); if (on) return; on = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (err) {} start(); S.onLeave(up); },
      onpointerup: up, onpointercancel: up, onlostpointercapture: up, oncontextmenu: (e) => e.preventDefault(),
      onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!on) { on = true; b.classList.add('on'); start(); S.onLeave(up); } } },
      onkeyup: (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } },
      onblur: up, style: { touchAction: 'none', userSelect: 'none' },
    }, label);
    return b;
  }

  /* ---------- stil ---------- */
  if (!document.getElementById('tuba-style')) {
    document.head.append(h('style', { id: 'tuba-style', html: `
.tuba-staff svg{max-width:none;display:block}
.tuba-staff{color:var(--ink)} .stage .tuba-staff{color:var(--stage-ink)}
.tuba-n.tuba-on{color:var(--brass)} .stage .tuba-n.tuba-on{color:#e0a443}
.tuba-n[data-click]{cursor:pointer}
.tuba-pistons{display:flex;gap:12px;justify-content:center}
.tuba-piston{width:74px;height:132px;border:0;background:none;position:relative;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;padding:0;color:inherit;border-radius:10px}
.tuba-piston .tuba-cap{position:absolute;left:15px;right:15px;top:4px;height:15px;border-radius:8px 8px 3px 3px;background:#f3ead6;box-shadow:inset 0 -3px 0 #cfc2a3;transition:transform .07s}
.tuba-piston .tuba-stem{position:absolute;left:33px;width:8px;top:18px;height:32px;background:#b9c0c2;transition:transform .07s}
.tuba-piston .tuba-body{position:absolute;left:9px;right:9px;top:46px;bottom:0;border-radius:8px;background:linear-gradient(90deg,#8a5f14,#e0a443 38%,#f4cf7c 55%,#a9741b);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#14201e;font-weight:800;font-size:1.5rem;line-height:1;font-family:var(--font-display)}
.tuba-piston .tuba-body small{font:600 .72rem var(--font-body);opacity:.8}
.tuba-piston[aria-pressed="true"] .tuba-cap,.tuba-piston[aria-pressed="true"] .tuba-stem{transform:translateY(24px)}
.tuba-piston[aria-pressed="true"] .tuba-body{box-shadow:0 0 0 3px #f3ead6}
.tuba-piston.tuba-ro{cursor:default;width:58px;height:104px}
.tuba-piston.tuba-ro .tuba-cap{left:11px;right:11px}.tuba-piston.tuba-ro .tuba-stem{left:25px}.tuba-piston.tuba-ro .tuba-body{left:6px;right:6px;top:44px;font-size:1.2rem}
.tuba-dots{display:inline-flex;gap:4px;align-items:center;vertical-align:middle}
.tuba-dots i{width:15px;height:15px;border-radius:50%;border:2px solid var(--muted);display:inline-block;box-sizing:border-box}
.tuba-dots i.on{background:var(--brass);border-color:var(--brass)}
.stage .tuba-dots i{border-color:#9db0aa}.stage .tuba-dots i.on{background:#e0a443;border-color:#e0a443}
.tuba-big{font:800 clamp(2rem,9vw,3.2rem)/1 var(--font-display);letter-spacing:-.01em}
.tuba-read{display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.tuba-harm{display:flex;flex-direction:column;align-items:center;gap:0;min-width:62px;padding:6px 8px;line-height:1.25}
.tuba-harm small{font-weight:500;opacity:.75;font-size:.74rem}
.tuba-blow{min-height:68px;font-size:1.1rem;width:100%;max-width:440px;align-self:center}
.stage .tuba-blow.on{background:#f4cf7c;border-color:#f4cf7c;color:#14201e}
.tuba-play{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
@media(min-width:900px){.tuba-play.tuba-wide{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center}}
.tuba-table{border-collapse:collapse;width:100%;font-size:.94rem}
.tuba-table th,.tuba-table td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;white-space:nowrap}
.tuba-table th{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.tuba-table tr.tuba-scale td:first-child{font-weight:700}
.tuba-table .btn{min-height:36px;padding:4px 10px}
.tuba-series{display:grid;grid-template-columns:96px repeat(6,minmax(64px,1fr));gap:6px;min-width:520px;align-items:center}
.tuba-series .btn{padding:4px 2px;min-height:40px;font-size:.9rem}
.tuba-series .tuba-hd{font-size:.76rem;color:var(--muted);font-weight:700;text-align:center}
.tuba-bars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.tuba-bar{border:1px solid var(--stage-line);border-radius:8px;padding:7px 6px;display:flex;flex-direction:column;gap:2px;font-size:.8rem;min-width:0;line-height:1.3}
.tuba-bar b{font:800 1.05rem var(--font-display)}
.tuba-bar span{white-space:nowrap}
.tuba-bar.on{border-color:#e0a443;background:#3a2e17}
.tuba-bar span.on{color:#f4cf7c;font-weight:700}
.tuba-lung{width:170px;height:170px;border-radius:50%;border:3px solid var(--brass);position:relative;display:grid;place-items:center;flex:0 0 auto}
.tuba-lung i{position:absolute;inset:6px;border-radius:50%;background:var(--brass-soft);transform:scale(.3)}
.tuba-lung div{position:relative;text-align:center;line-height:1.2}
.tuba-lung b{display:block;font:800 2.2rem/1 var(--font-display)}
.tuba-seg{display:flex;gap:6px;flex-wrap:wrap}
.tuba-check{text-align:left;display:flex;gap:10px;align-items:flex-start;font-weight:500}
.tuba-check::before{content:"";flex:0 0 18px;height:18px;border-radius:5px;border:2px solid var(--muted);margin-top:2px}
.tuba-check[aria-pressed="true"]::before{background:var(--good);border-color:var(--good)}
.tuba-ans{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:8px}
.tuba-ans .btn{min-height:48px}
.tuba-score{display:flex;gap:16px;flex-wrap:wrap;font-weight:600}
.tuba-fb{min-height:1.6em;font-weight:600}
.stage .tuba-fb.good{color:#7ddba9}.stage .tuba-fb.bad{color:#ff9d91}
` }));
  }

  /* ---------- portativ în cheia Fa ---------- */
  // items: {m: midi|null (pauză), d: durată în timpi, label, sub} sau {bar: true}
  function staff(items, o = {}) {
    const sp = 9, dx = o.dx || 42;
    const ns = items.filter((it) => it.m != null);
    let lo = Math.min(18, ...ns.map((n) => dia(n.m))), hi = Math.max(26, ...ns.map((n) => dia(n.m)));
    if (o.range) { lo = Math.min(lo, dia(o.range[0])); hi = Math.max(hi, dia(o.range[1])); }
    const top = 16 + ((hi - 26) * sp) / 2, y = (d) => top + ((26 - d) * sp) / 2;
    const hasLab = items.some((it) => it.label), hasSub = items.some((it) => it.sub);
    const yLab = y(lo) + 24, ySub = yLab + (hasLab ? 15 : 0);
    const H = y(lo) + 12 + (hasLab ? 15 : 0) + (hasSub ? 16 : 0) + 4;
    let cx = 50, idx = 0, body = '';
    const xs = [];
    items.forEach((it) => {
      if (it.bar) { body += `<line x1="${cx + 3}" x2="${cx + 3}" y1="${y(26)}" y2="${y(18)}" stroke="currentColor" stroke-width="1.2"/>`; cx += 10; return; }
      const x = cx + dx / 2, i = idx++; xs.push(x);
      let g = `<g class="tuba-n" data-i="${i}"${o.onNote ? ' data-click="1"' : ''}><rect x="${cx}" y="0" width="${dx}" height="${H}" fill="transparent"/>`;
      if (it.m == null) g += `<rect x="${x - 6}" y="${y(22) - 5}" width="12" height="5" fill="currentColor"/>`;
      else {
        const d = dia(it.m), yy = y(d), dur = it.d || 1, hollow = dur >= 2, up = d < 22;
        for (let k = 16; k >= d; k -= 2) g += `<line x1="${x - 10}" x2="${x + 10}" y1="${y(k)}" y2="${y(k)}" stroke="currentColor" stroke-width="1.2"/>`;
        for (let k = 28; k <= d; k += 2) g += `<line x1="${x - 10}" x2="${x + 10}" y1="${y(k)}" y2="${y(k)}" stroke="currentColor" stroke-width="1.2"/>`;
        if (FLAT[it.m % 12]) g += `<text x="${x - 14}" y="${yy + 5}" font-size="16" text-anchor="middle" fill="currentColor">♭</text>`;
        g += `<ellipse cx="${x}" cy="${yy}" rx="5.8" ry="4.1" transform="rotate(-20 ${x} ${yy})" fill="${hollow ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="1.7"/>`;
        if (dur < 4) {
          const sx = up ? x + 5.4 : x - 5.4, ey = up ? yy - 3 * sp : yy + 3 * sp;
          g += `<line x1="${sx}" x2="${sx}" y1="${yy}" y2="${ey}" stroke="currentColor" stroke-width="1.5"/>`;
          if (dur < 1) g += `<path d="M${sx},${ey} q9,${up ? 6 : -6} 5,${up ? 15 : -15}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
        }
        if (dur === 1.5 || dur === 3) g += `<circle cx="${x + 11}" cy="${yy - (d % 2 ? 0 : sp / 2)}" r="1.8" fill="currentColor"/>`;
      }
      if (it.label) g += `<text x="${x}" y="${yLab}" font-size="11.5" text-anchor="middle" fill="currentColor">${it.label}</text>`;
      if (it.sub) g += `<text x="${x}" y="${ySub}" font-size="11.5" font-weight="700" text-anchor="middle" fill="currentColor" opacity=".75">${it.sub}</text>`;
      body += g + '</g>'; cx += dx;
    });
    const W = cx + 8, yF = y(24);
    let lines = '';
    for (let k = 18; k <= 26; k += 2) lines += `<line x1="4" x2="${W - 4}" y1="${y(k)}" y2="${y(k)}" stroke="currentColor" stroke-width="1" opacity=".7"/>`;
    const clef = `<circle cx="15" cy="${yF}" r="3.4" fill="currentColor"/><path d="M15,${yF} C15,${yF - 11} 32,${yF - 11} 32,${yF + 1} C32,${yF + 13} 21,${yF + 21} 9,${yF + 26}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="39" cy="${yF - 4.5}" r="1.9" fill="currentColor"/><circle cx="39" cy="${yF + 4.5}" r="1.9" fill="currentColor"/>`;
    const el = h('div.tuba-staff.scroll-x', { html: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Portativ în cheia Fa">${lines}${clef}${body}</svg>` });
    const gs = [...el.querySelectorAll('.tuba-n')];
    if (o.onNote) gs.forEach((g, i) => g.addEventListener('click', () => o.onNote(i)));
    return {
      el,
      hl(i) {
        gs.forEach((g, k) => g.classList.toggle('tuba-on', k === i));
        if (i >= 0 && el.scrollWidth > el.clientWidth) { const x = xs[i]; if (x < el.scrollLeft + 40 || x > el.scrollLeft + el.clientWidth - 50) el.scrollLeft = Math.max(0, x - 80); }
      },
    };
  }

  const dots = (v) => h('span.tuba-dots', { 'aria-label': 'pistoane ' + fl(v) }, v.map((on) => h('i' + (on ? '.on' : ''))));
  function piston(i, o = {}) {
    return h('button.tuba-piston' + (o.ro ? '.tuba-ro' : ''), { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Pistonul ' + (i + 1), tabindex: o.ro ? -1 : 0, disabled: o.ro ? true : null, oncontextmenu: (e) => e.preventDefault() },
      h('span.tuba-cap'), h('span.tuba-stem'), h('span.tuba-body', String(i + 1), h('small', '−' + VAL[i] + (o.ro ? '' : ' st'))));
  }
  function pistonView() {
    const ps = [0, 1, 2].map((i) => piston(i, { ro: true }));
    return { el: h('div.tuba-pistons', ps), set(v) { ps.forEach((p, i) => p.setAttribute('aria-pressed', v && v[i] ? 'true' : 'false')); } };
  }

  /* ---------- instrumentul cântabil ---------- */
  function playWidget(el, o = {}) {
    const v = [0, 0, 0]; let hi = o.h == null ? 2 : o.h, snd = null, latch = true;
    const big = h('div.tuba-big', ''), info = h('div.muted.small', ''), staffBox = h('div');
    const harmRow = h('div.row', { role: 'group', 'aria-label': 'Armonica (cât de strânse sunt buzele)' });
    const ps = [0, 1, 2].map((i) => piston(i));
    const cur = () => OPEN[hi] - drop(v);
    function upd() {
      const m = cur();
      big.textContent = ro(m); info.textContent = en(m) + ' · ' + hz(m) + ' · pistoane ' + fl(v) + ' · armonica ' + PARTIAL[hi];
      staffBox.replaceChildren(staff([{ m, d: 4 }], { dx: 64, range: [28, 58] }).el);
      [...harmRow.children].forEach((b, i) => { b.setAttribute('aria-pressed', i === hi ? 'true' : 'false'); b.lastChild.textContent = ro(OPEN[i] - drop(v)); });
      ps.forEach((p, i) => p.setAttribute('aria-pressed', v[i] ? 'true' : 'false'));
      if (snd) snd.setFreq(M.freq(m), 0.012);
    }
    OPEN.forEach((_, i) => harmRow.append(h('button.btn.tuba-harm', { type: 'button', onclick: () => { hi = i; upd(); } }, h('span', (i === 0 ? 'pedală' : 'arm. ' + PARTIAL[i])), h('small', ''))));
    const setV = (i, on) => { if (!!v[i] === !!on) return; v[i] = on ? 1 : 0; upd(); };
    ps.forEach((p, i) => {
      p.addEventListener('pointerdown', (e) => { e.preventDefault(); if (latch) setV(i, !v[i]); else { try { p.setPointerCapture(e.pointerId); } catch (err) {} setV(i, 1); } });
      const rel = () => { if (!latch) setV(i, 0); };
      p.addEventListener('pointerup', rel); p.addEventListener('pointercancel', rel);
      p.addEventListener('keydown', (e) => { if (e.key === 'Enter') setV(i, !v[i]); });
    });
    const start = () => { if (snd) return; snd = voice(cur()); blow.classList.add('on'); S.onLeave(stop); };
    const stop = () => { if (!snd) return; snd.stop(); snd = null; blow.classList.remove('on'); };
    const blow = holdBtn('Suflă (ține apăsat)', start, stop, '.primary.tuba-blow');
    const modeBtn = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { latch = !latch; modeBtn.setAttribute('aria-pressed', String(latch)); if (!latch) { v.fill(0); upd(); } } }, 'Pistoanele rămân apăsate');
    const kd = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '3') { if (!e.repeat) setV(+e.key - 1, 1); }
      else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) start(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hi = Math.min(OPEN.length - 1, hi + 1); upd(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(0, hi - 1); upd(); }
    };
    const ku = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key >= '1' && e.key <= '3') setV(+e.key - 1, 0); else if (e.key === ' ') { e.preventDefault(); stop(); }
    };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); stop(); });
    el.append(h('div.stage',
      h('div.tuba-play' + (o.compact ? '' : '.tuba-wide'),
        h('div.col', h('div.tuba-read', h('div.col', { style: { gap: '4px' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Nota care sună'), big, info), staffBox),
          h('div.col', { style: { gap: '6px' } }, h('span.muted.small', 'Armonica – pe tuba reală o alegi din buze și din viteza aerului:'), harmRow)),
        h('div.col', { style: { alignItems: 'center' } }, h('div.tuba-pistons', ps), blow, h('div.row', { style: { justifyContent: 'center' } }, modeBtn)))));
    upd();
    return { set(m) { const f = fing(m); if (!f) return; f.v.forEach((x, i) => (v[i] = x)); hi = f.h; latch = true; modeBtn.setAttribute('aria-pressed', 'true'); upd(); } };
  }

  /* ---------- redare de secvențe pe portativ ---------- */
  // o: {variants: [{label, notes: [{m, d}], legato, bar (timpi pe măsură)}], bpm, note}
  function seqWidget(el, o) {
    let cur = 0, met = null, endT = 0, st = null, bpm = o.bpm || 72, loop = false, click = !!o.click;
    const staffBox = h('div'), now = h('div.row', { style: { minHeight: '28px' } }, h('span.muted.small', 'Apasă pe o notă de pe portativ ca s-o auzi.'));
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (met && met.running ? stop() : start()) }, 'Ascultă');
    const lab = h('span.num.small', bpm + ' BPM');
    const rng = h('input', { type: 'range', min: 40, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; lab.textContent = bpm + ' BPM'; if (met) met.bpm = bpm; } });
    const tog = (text, get, set) => { const b = h('button.btn', { type: 'button', 'aria-pressed': String(get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(get())); } }, text); return b; };
    const seg = h('div.tuba-seg');
    const show = (n) => { if (n.m == null) { now.replaceChildren(h('span.muted.small', 'pauză')); return; } const f = fing(n.m); now.replaceChildren(h('strong', full(n.m)), dots(f.v), h('span.small', 'pistoane ' + fl(f.v))); };
    function build() {
      stop();
      const V = o.variants[cur], items = []; let acc = 0;
      V.notes.forEach((n, i) => {
        if (V.bar && i && Math.abs(acc % V.bar) < 0.01) items.push({ bar: true });
        items.push({ m: n.m, d: n.d, label: n.m == null ? '' : RO[n.m % 12], sub: n.m == null ? '' : fl(fing(n.m).v) }); acc += n.d;
      });
      st = staff(items, { onNote: (i) => { const n = V.notes[i]; if (n.m != null && !(met && met.running)) { voice(n.m, { dur: 0.7 }); st.hl(i); show(n); } } });
      staffBox.replaceChildren(st.el);
      [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === cur)));
    }
    function stop() { if (met) met.stop(); }
    function start() {
      const V = o.variants[cur], SPB = 2, starts = {}; let s = 0, ending = false, fired = 0;
      V.notes.forEach((n, i) => { starts[s] = i; s += Math.round(n.d * SPB); });
      const total = s;
      met = S.metronome({
        bpm, steps: total, stepsPerBeat: SPB, click,
        onSchedule(step, t) {
          if (ending) return;
          const i = starts[step];
          if (i != null && V.notes[i].m != null) voice(V.notes[i].m, { when: t, dur: (V.notes[i].d * 60) / met.bpm * (V.legato ? 1 : 0.84), attack: V.legato ? 0.05 : 0.03, release: V.legato ? 0.1 : 0.08 });
          if (step === total - 1 && !loop) { ending = true; met.click = false; endT = setTimeout(stop, (t - A.now() + 60 / met.bpm / SPB) * 1000 + 120); }
        },
        onStep(step) { if (!loop && fired++ >= total) return; const i = starts[step]; if (i != null) { st.hl(i); show(V.notes[i]); } },
        onStop() { clearTimeout(endT); btn.textContent = 'Ascultă'; if (st) st.hl(-1); },
      });
      btn.textContent = 'Oprește'; met.start();
    }
    if (o.variants.length > 1) o.variants.forEach((V, i) => seg.append(h('button.btn', { type: 'button', onclick: () => { cur = i; build(); } }, V.label)));
    el.append(h('div.card', o.title && h('h3', o.title), o.variants.length > 1 && seg, staffBox, now,
      h('div.row', btn, tog('În buclă', () => loop, (x) => (loop = x)), tog('Metronom', () => click, (x) => { click = x; if (met && met.running) met.click = x; }), rng, lab),
      o.note && h('p.muted.small', o.note)));
    build();
  }
  const N = (list, d) => list.map((x) => (Array.isArray(x) ? { m: x[0], d: x[1] } : { m: x, d: d || 1 }));

  /* ---------- bas de fanfară (um-pa) ---------- */
  const KEYS = [{ pc: 10, l: 'Si♭ major' }, { pc: 3, l: 'Mi♭ major' }, { pc: 5, l: 'Fa major' }];
  const PROGS = [
    { l: 'I – IV – V – I', b: [0, 0, 1, 1, 2, 2, 0, 0] },
    { l: 'I – IV – I – V', b: [0, 1, 0, 2, 0, 1, 2, 0] },
    { l: 'I – V – V – I', b: [0, 0, 2, 2, 2, 2, 0, 0] },
  ];
  const DEG = [{ n: 'I', st: 0 }, { n: 'IV', st: 5 }, { n: 'V', st: 7 }];
  function bandWidget(el) {
    let style = store('band.style', 'mars'), key = store('band.key', 0), prog = store('band.prog', 0), bpm = store('band.bpm.' + style, style === 'mars' ? 100 : 132);
    const parts = { tuba: true, alamuri: true, toba: true };
    let met = null, bars = [], st = null, cells = [];
    const grid = h('div.tuba-bars'), staffBox = h('div'), pv = pistonView(), big = h('div.tuba-big', '–'), sub = h('div.muted.small', 'Apasă „Pornește” și urmărește pistoanele.');
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (met && met.running ? met.stop() : start()) }, 'Pornește fanfara');
    const lab = h('span.num', bpm + ' BPM');
    const rng = h('input', { type: 'range', min: 60, max: 180, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; lab.textContent = bpm + ' BPM'; save('band.bpm.' + style, bpm); if (met) met.bpm = bpm; } });
    function build() {
      if (met) met.stop();
      const P = PROGS[prog].b, k = KEYS[key].pc;
      bars = P.map((dg, i) => {
        const pc = (k + DEG[dg].st) % 12, r = 32 + ((pc - 8 + 12) % 12), f = r <= 36 ? r + 7 : r - 5;
        const tri = [0, 4, 7].map((iv) => 55 + ((((r + iv - 55) % 12) + 12) % 12));
        const second = i > 0 && P[i - 1] === dg && !bars_alt[i - 1];
        bars_alt[i] = second;
        const notes = style === 'mars' ? [r, f] : [second && i < P.length - 1 ? f : r];
        return { dg, r, f, tri, notes, name: RO[pc] };
      });
      cells = []; grid.replaceChildren();
      const items = [];
      bars.forEach((b, i) => {
        const spans = b.notes.map((m) => h('span', ro(m) + ' · ' + fl(fing(m).v)));
        cells.push(spans);
        grid.append(h('div.tuba-bar', h('b', DEG[b.dg].n), h('span.muted', b.name), spans));
        if (i) items.push({ bar: true });
        b.notes.forEach((m) => items.push({ m, d: style === 'mars' ? 1 : 3, label: RO[m % 12], sub: fl(fing(m).v) }));
      });
      st = staff(items, { dx: 44 }); staffBox.replaceChildren(st.el);
      [...styleSeg.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === style)));
    }
    const bars_alt = [];
    function start() {
      const march = style === 'mars', per = march ? 4 : 3, total = bars.length * per;
      met = S.metronome({
        bpm, steps: total, stepsPerBeat: march ? 2 : 1, click: false,
        onSchedule(step, t) {
          const b = bars[Math.floor(step / per)], s = step % per, sd = 60 / met.bpm / (march ? 2 : 1);
          if (march) {
            if (s % 2 === 0) { if (parts.tuba) voice(b.notes[s / 2], { when: t, dur: sd * 1.25, attack: 0.03, gain: 0.36 }); }
            else if (parts.alamuri) brass(b.tri, { when: t, dur: sd * 0.5 });
            if (parts.toba) { snare(t, s % 2 ? 0.2 : 0.07); if (step === total - 1) snare(t + sd / 2, 0.14); }
          } else {
            if (s === 0) { if (parts.tuba) voice(b.notes[0], { when: t, dur: sd * 0.95, attack: 0.03, gain: 0.36 }); }
            else { if (parts.alamuri) brass(b.tri, { when: t, dur: sd * 0.4 }); if (parts.toba) snare(t, 0.1); }
          }
        },
        onStep(step) {
          const bi = Math.floor(step / per), s = step % per;
          [...grid.children].forEach((c, i) => c.classList.toggle('on', i === bi));
          const ni = march ? (s % 2 === 0 ? s / 2 : -1) : (s === 0 ? 0 : -1);
          if (ni >= 0) {
            const m = bars[bi].notes[ni]; cells.forEach((sp, i) => sp.forEach((x, j) => x.classList.toggle('on', i === bi && j === ni)));
            st.hl(march ? bi * 2 + ni : bi); pv.set(fing(m).v); big.textContent = ro(m); sub.textContent = 'pistoane ' + fl(fing(m).v) + ' · ' + DEG[bars[bi].dg].n + ' (' + bars[bi].name + ')';
          }
        },
        onStop() { btn.textContent = 'Pornește fanfara'; [...grid.children].forEach((c) => c.classList.remove('on')); cells.forEach((sp) => sp.forEach((x) => x.classList.remove('on'))); if (st) st.hl(-1); pv.set(null); },
      });
      btn.textContent = 'Oprește'; met.start();
    }
    const styleSeg = h('div.tuba-seg', [['mars', 'Marș (2/4)'], ['vals', 'Vals (3/4)']].map(([v, l]) => h('button.btn', { type: 'button', 'data-v': v, onclick: () => { style = v; save('band.style', v); bpm = store('band.bpm.' + v, v === 'mars' ? 100 : 132); rng.value = bpm; lab.textContent = bpm + ' BPM'; build(); } }, l)));
    const sel = (opts, val, fn, label) => { const s = h('select', { 'aria-label': label, onchange: () => fn(+s.value) }, opts.map((x, i) => h('option', { value: i, selected: i === val }, x.l))); return h('label.field', label, s); };
    const part = (k, l) => { const b = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { parts[k] = !parts[k]; b.setAttribute('aria-pressed', String(parts[k])); } }, l); return b; };
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, styleSeg,
        h('div.row', sel(KEYS, key, (x) => { key = x; save('band.key', x); build(); }, 'Tonalitate'), sel(PROGS, prog, (x) => { prog = x; save('band.prog', x); build(); }, 'Progresie'))),
      h('div.row', { style: { gap: '18px', justifyContent: 'center' } }, pv.el, h('div.col', { style: { gap: '4px', minWidth: '150px' } }, big, sub)),
      grid, staffBox,
      h('div.row', btn, rng, lab),
      h('div.row', h('span.muted.small', 'Cine cântă:'), part('tuba', 'Tuba'), part('alamuri', 'Alămuri'), part('toba', 'Tobă mică'))));
    build();
  }

  /* ---------- respirație ---------- */
  const BREATH = [
    { l: '4 – 4', p: [4, 0, 4], t: 'egal: inspiri 4, sufli 4' },
    { l: '4 – 8', p: [4, 0, 8], t: 'sufli de două ori mai lung' },
    { l: '4 – 12', p: [4, 0, 12], t: 'o frază lungă de tubă' },
    { l: '2 – 12', p: [2, 0, 12], t: 'inspir rapid, ca între fraze' },
    { l: '1 – 8', p: [1, 0, 8], t: 'inspir într-un singur timp' },
    { l: '4 – 4 – 8', p: [4, 4, 8], t: 'cu o pauză relaxată, gâtul deschis' },
  ];
  function breathWidget(el) {
    let cur = store('breath.preset', 1), timer = 0, t0 = 0, cycles = 0, last = -1, beep = true;
    const fill = h('i'), ph = h('span.small', 'Gata?'), sec = h('b.num', '–'), cyc = h('span.num', '0'), desc = h('p.muted.small', '');
    const NAMES = ['Inspiră', 'Ține', 'Suflă'];
    const seg = h('div.tuba-seg', BREATH.map((b, i) => h('button.btn.num', { type: 'button', onclick: () => { cur = i; save('breath.preset', i); stop(); mark(); } }, b.l)));
    const mark = () => { [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === cur))); desc.textContent = 'Inspir – ' + (BREATH[cur].p[1] ? 'pauză – ' : '') + 'expir, în secunde: ' + BREATH[cur].t + '.'; };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (timer ? stop() : start()) }, 'Începe exercițiul');
    const snd = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { beep = !beep; snd.setAttribute('aria-pressed', String(beep)); } }, 'Semnal sonor');
    function stop() { if (!timer) return; clearInterval(timer); timer = 0; btn.textContent = 'Începe exercițiul'; ph.textContent = 'Gata?'; sec.textContent = '–'; fill.style.transform = 'scale(.3)'; last = -1; }
    function tick() {
      const p = BREATH[cur].p, tot = p[0] + p[1] + p[2], el2 = (performance.now() - t0) / 1000, c = Math.floor(el2 / tot); let x = el2 - c * tot, i = 0;
      while (i < 2 && x >= p[i]) { x -= p[i]; i++; }
      if (c !== cycles) { cycles = c; cyc.textContent = String(c); }
      const k = i === 0 ? x / p[0] : i === 1 ? 1 : 1 - x / p[2];
      fill.style.transform = 'scale(' + (0.3 + 0.7 * k).toFixed(3) + ')';
      ph.textContent = NAMES[i]; sec.textContent = String(Math.ceil(p[i] - x));
      if (i !== last) { last = i; if (beep) A.tone(i === 0 ? 523 : i === 1 ? 440 : 349, { dur: 0.09, gain: 0.08, type: 'triangle' }); }
    }
    function start() { A.ctx(); cycles = 0; cyc.textContent = '0'; t0 = performance.now(); last = -1; timer = setInterval(tick, 50); tick(); btn.textContent = 'Oprește'; S.onLeave(stop); }
    el.append(h('div.card', h('h3', 'Cronometru de respirație'), seg, desc,
      h('div.row', { style: { gap: '22px' } }, h('div.tuba-lung', fill, h('div', sec, ph)),
        h('div.col', h('div', 'Cicluri complete: ', cyc), h('div.row', btn, snd), h('p.muted.small', { style: { maxWidth: '34ch' } }, 'Cercul se umple cât inspiri și se golește cât sufli. Dacă amețești, oprește-te și respiră normal.')))));
    mark();
  }
  function longTone(el, ms) {
    let snd = null, t0 = 0, timer = 0, best = store('long', 0);
    const out = h('b.num.tuba-big', '0,0 s'), rec = h('span.num', best ? best.toFixed(1).replace('.', ',') + ' s' : '–');
    const mk = (m) => holdBtn('Ține ' + full(m), () => { snd = voice(m); t0 = performance.now(); timer = setInterval(() => { out.textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100); },
      () => { clearInterval(timer); if (snd) { snd.stop(); snd = null; const s = (performance.now() - t0) / 1000; if (s > best) { best = Math.round(s * 10) / 10; save('long', best); rec.textContent = best.toFixed(1).replace('.', ',') + ' s'; } } }, '.primary');
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Notă lungă'), h('p.muted.small', 'Inspiră adânc, apoi ține butonul apăsat exact cât suflă tu în instrument (sau pe muștiuc). Țintă: 8 secunde cu sunet egal.'),
      h('div.row', { style: { gap: '18px' } }, out, h('span.muted.small', 'Record: ', rec)), h('div.row', ms.map(mk))));
  }

  /* ---------- antrenament ---------- */
  function scoreBar(key) {
    let ok = 0, tot = 0, streak = 0, best = store(key, 0);
    const a = h('span.num', '0 / 0'), b = h('span.num', '0'), c = h('span.num', String(best));
    return { el: h('div.tuba-score.small', h('span', 'Corecte: ', a), h('span', 'Serie: ', b), h('span', 'Record serie: ', c)),
      add(good) { tot++; if (good) { ok++; streak++; if (streak > best) { best = streak; save(key, best); } } else streak = 0; a.textContent = ok + ' / ' + tot; b.textContent = String(streak); c.textContent = String(best); } };
  }
  const POOLS = [
    { l: 'Primele 5 note', ms: [34, 36, 38, 39, 41] },
    { l: 'Gama Si♭ major', ms: [34, 36, 38, 39, 41, 43, 45, 46] },
    { l: 'Si♭1 – Fa3, cromatic', ms: Array.from({ length: 20 }, (_, i) => 34 + i) },
    { l: 'Tot registrul (Mi1 – Si♭3)', ms: Array.from({ length: 31 }, (_, i) => 28 + i) },
  ];
  function valveQuiz(el) {
    let pool = store('quiz.pool', 1), q = 34, v = [0, 0, 0], done = false;
    const sc = scoreBar('quiz.best'), big = h('div.tuba-big', ''), staffBox = h('div'), fb = h('div.tuba-fb', { 'aria-live': 'polite' });
    const ps = [0, 1, 2].map((i) => { const p = piston(i); p.addEventListener('click', () => { if (done) return; v[i] = v[i] ? 0 : 1; p.setAttribute('aria-pressed', v[i] ? 'true' : 'false'); }); return p; });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (done ? next() : check()) }, 'Verifică');
    function next() {
      const ms = POOLS[pool].ms; let n; do { n = ms[Math.floor(Math.random() * ms.length)]; } while (n === q && ms.length > 1);
      q = n; v = [0, 0, 0]; done = false; ps.forEach((p) => p.setAttribute('aria-pressed', 'false'));
      big.textContent = full(q); staffBox.replaceChildren(staff([{ m: q, d: 4 }], { dx: 64, range: [28, 58] }).el);
      fb.textContent = 'Apasă pistoanele potrivite (niciunul = 0), apoi „Verifică”.'; fb.className = 'tuba-fb muted'; btn.textContent = 'Verifică';
    }
    function check() {
      const p = fing(q), good = valid(q, v), main = fl(v) === fl(p.v); done = true; sc.add(good);
      if (good) { voice(q, { dur: 0.9 }); fb.textContent = main ? 'Corect: ' + ro(q) + ' = ' + fl(p.v) + '.' : 'Merge și așa (digitație alternativă), dar cea obișnuită este ' + fl(p.v) + '.'; fb.className = 'tuba-fb good'; }
      else { fb.textContent = 'Nu. ' + ro(q) + ' se ia cu ' + fl(p.v) + ' (armonica ' + PARTIAL[p.h] + ', ' + ro(OPEN[p.h]) + ' coborât cu ' + drop(p.v) + ' semitonuri).'; fb.className = 'tuba-fb bad'; ps.forEach((x, i) => x.setAttribute('aria-pressed', p.v[i] ? 'true' : 'false')); }
      btn.textContent = 'Următoarea notă';
    }
    const sel = h('select', { 'aria-label': 'Note', onchange: () => { pool = +sel.value; save('quiz.pool', pool); next(); } }, POOLS.map((x, i) => h('option', { value: i, selected: i === pool }, x.l)));
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, h('div.col', { style: { gap: '4px' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Ce pistoane pentru…'), big), h('label.field', 'Note', sel)),
      h('div.row', { style: { gap: '20px', justifyContent: 'center' } }, staffBox, h('div.tuba-pistons', ps)),
      fb, h('div.row', btn, h('button.btn', { type: 'button', onclick: () => voice(q, { dur: 0.9 }) }, 'Ascultă nota')), sc.el));
    next();
  }
  const SCALE_PC = [10, 0, 2, 3, 5, 7, 9];
  const READ = [
    { l: 'Pe portativ (Sol2 – La3)', lo: 43, hi: 57 },
    { l: 'Sub portativ (Fa1 – Fa2)', lo: 29, hi: 41 },
    { l: 'Tot (Fa1 – Si♭3)', lo: 29, hi: 58 },
  ];
  function readQuiz(el) {
    let lv = store('read.lv', 0), q = 0, missed = false;
    const sc = scoreBar('read.best'), staffBox = h('div', { style: { display: 'flex', justifyContent: 'center' } }), fb = h('div.tuba-fb.muted', { 'aria-live': 'polite' }, 'Ce notă este? Armura gamei Si♭ major: Si și Mi sunt bemol.');
    const ans = h('div.tuba-ans', SCALE_PC.map((pc) => h('button.btn', { type: 'button', onclick: (e) => pick(pc, e.currentTarget) }, RO[pc])));
    function next() {
      const ms = []; for (let m = READ[lv].lo; m <= READ[lv].hi; m++) if (SCALE_PC.includes(m % 12)) ms.push(m);
      let n; do { n = ms[Math.floor(Math.random() * ms.length)]; } while (n === q);
      q = n; missed = false; [...ans.children].forEach((b) => b.classList.remove('bad'));
      staffBox.replaceChildren(staff([{ m: q, d: 4 }], { dx: 70, range: [29, 58] }).el);
    }
    function pick(pc, b) {
      if (pc === q % 12) { voice(q, { dur: 0.7 }); sc.add(!missed); const f = fing(q); fb.textContent = 'Corect: ' + full(q) + ', pistoane ' + fl(f.v) + '. Următoarea!'; fb.className = 'tuba-fb good'; next(); }
      else { missed = true; b.classList.add('bad'); fb.textContent = 'Nu e ' + RO[pc] + '. Numără de la o linie cunoscută: prima linie de jos e Sol2, linia cu cele două puncte e Fa3.'; fb.className = 'tuba-fb bad'; }
    }
    const sel = h('select', { 'aria-label': 'Registru', onchange: () => { lv = +sel.value; save('read.lv', lv); next(); } }, READ.map((x, i) => h('option', { value: i, selected: i === lv }, x.l)));
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Citire în cheia Fa'), h('label.field', 'Registru', sel)), staffBox, fb, ans, sc.el));
    next();
  }

  /* ---------- lecții ---------- */
  const BB5 = [34, 36, 38, 39, 41], SCALE = [34, 36, 38, 39, 41, 43, 45, 46];
  const fingTable = (ms) => '<table><tr><th>Nota</th><th>Pistoane</th><th>De unde vine</th></tr>' + ms.map((m) => { const f = fing(m); return `<tr><td><strong>${ro(m)}</strong> (${en(m)})</td><td>${fl(f.v)}</td><td>${drop(f.v) ? ro(OPEN[f.h]) + ' coborât cu ' + drop(f.v) + (drop(f.v) === 1 ? ' semiton' : ' semitonuri') : 'notă deschisă (armonica ' + PARTIAL[f.h] + ')'}</td></tr>`; }).join('') + '</table>';
  const ODA1 = N([38, 38, 39, 41, 41, 39, 38, 36, 34, 34, 36, 38, [38, 1.5], [36, 0.5], [36, 2]]);
  const ODA2 = N([38, 38, 39, 41, 41, 39, 38, 36, 34, 34, 36, 38, [36, 1.5], [34, 0.5], [34, 2]]);

  const lessons = [
    { id: 'instrumentul', title: 'Tuba: fundamentul fanfarei și al orchestrei', level: 1, minutes: 6,
      html: `<p>Tuba este cel mai grav instrument de alamă. Tubul ei conic, înfășurat de mai multe ori, are la tuba în Si♭ (notată BB♭) aproximativ <strong>5,5 metri</strong>. A fost brevetată la Berlin în 1835 de Wilhelm Wieprecht și Johann Gottfried Moritz, deci este unul dintre cele mai tinere instrumente ale orchestrei.</p>
<p><strong>Rolul tău:</strong> cânți nota cea mai de jos a acordului – de obicei fundamentala. Pe ea își „așază” ceilalți intonația, iar împreună cu toba mare dai pulsul. Într-o orchestră simfonică este de regulă o singură tubă, lângă tromboni; într-o fanfară sunt doi sau mai mulți bași. Când basul e sigur și egal, toată formația sună bine.</p>
<ul><li><strong>Muștiucul</strong> – cel mai mare dintre alămuri; în el vibrează buzele.</li><li><strong>Pistoanele</strong> (sau valvele rotative) – trei, uneori patru; lungesc tubul și coboară sunetul.</li><li><strong>Culisele de acord</strong> – țevi mobile cu care se corectează intonația.</li><li><strong>Pavilionul</strong> – pâlnia largă prin care iese sunetul.</li><li><strong>Cheia de apă</strong> – golește condensul.</li></ul>
<p>Rudele ei: eufoniul (o octavă mai sus), heliconul și sousafonul (tube „de purtat”, înfășurate în jurul corpului, obișnuite în fanfarele care merg). Există tube în Si♭, Do, Mi♭ și Fa; în acest curs folosim tuba în Si♭ cu trei pistoane, cea mai răspândită în fanfare.</p>
<p class="note">În partiturile de orchestră și de fanfară tuba se scrie în <strong>cheia Fa, la înălțimea reală</strong>: nota scrisă este nota care sună. Numele „în Si♭” spune doar care este nota de bază a tubului, nu că ar fi un instrument transpozitor.</p>`,
      demo(el) {
        const ch = [58, 62, 65];
        el.append(h('div.card', h('h3', 'Ascultă ce face basul'), h('p.muted.small', 'Același acord de Si♭ major, cântat de alămuri – întâi fără tubă, apoi cu Si♭1 dedesubt.'),
          h('div.row', h('button.btn', { type: 'button', onclick: () => brass(ch, { dur: 1.6, gain: 0.09 }) }, 'Acord fără tubă'),
            h('button.btn.primary', { type: 'button', onclick: () => { brass(ch, { dur: 1.6, gain: 0.09 }); voice(34, { dur: 1.6 }); } }, 'Același acord cu tubă')),
          h('p.muted.small', 'Întinderea obișnuită a începătorului și sunetele extreme:'),
          h('div.row', [[34, 'Si♭1 – nota de bază'], [41, 'Fa2'], [46, 'Si♭2'], [53, 'Fa3 – registrul înalt'], [22, 'Si♭0 – nota pedală']].map(([m, l]) => h('button.btn', { type: 'button', onclick: () => voice(m, { dur: 1.3 }) }, l)))));
      } },
    { id: 'tinerea', title: 'Cum ții tuba', level: 1, minutes: 6,
      html: `<p>O tubă cântărește între 6 și 13 kg, așa că nu o ții în brațe: ea <strong>se sprijină</strong>, iar tu doar o echilibrezi. Regula de aur: <em>adu instrumentul la tine, nu te duce tu la instrument</em>.</p>
<ol><li>Așază-te pe partea din față a scaunului, cu spatele drept și tălpile pe podea.</li><li>Sprijină tuba pe coapse sau pe scaun, între picioare (copiii și cei scunzi folosesc un suport). Pavilionul stă în sus, puțin înclinat.</li><li>Rotește și înclină instrumentul până când muștiucul ajunge exact la buze, fără să ridici sau să cobori bărbia.</li><li>Mâna stângă cuprinde țevile din față și ține instrumentul în echilibru.</li><li>Mâna dreaptă: degetul mare în inelul lui, arătătorul, mijlociul și inelarul <strong>arcuite</strong>, cu pernițele pe pistoanele 1, 2 și 3.</li><li>Umerii jos, gâtul liber, pieptul deschis – ai nevoie de loc pentru aer.</li></ol>
<p class="note">Nu apăsa muștiucul pe buze ca să „iasă” nota. Apăsarea oprește vibrația și obosește repede; sunetul vine din aer.</p>`,
      demo(el) {
        const items = ['Stau drept, pe marginea scaunului, cu tălpile pe podea', 'Tuba se sprijină pe coapse / scaun / suport, nu atârnă în mâini', 'Muștiucul vine la buze fără să-mi mișc capul', 'Mâna stângă ține instrumentul în echilibru', 'Degetele mâinii drepte sunt arcuite pe pistoane', 'Umerii sunt coborâți și relaxați'];
        const cnt = h('strong.num', '0'); let n = 0;
        el.append(h('div.card', h('h3', 'Verificare înainte de prima notă'), items.map((t) => { const b = h('button.btn.tuba-check', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); n += on ? 1 : -1; cnt.textContent = String(n); } }, t); return b; }),
          h('p.small', cnt, ' din ' + items.length + ' puncte bifate. Reia lista de fiecare dată când te așezi la instrument, până devine reflex.')));
      } },
    { id: 'respiratia', title: 'Respirația amplă', level: 1, minutes: 10,
      html: `<p>Tuba consumă mai mult aer decât orice alt instrument de suflat: tubul e larg, iar notele grave cer un curent de aer <strong>lent, dar foarte gros</strong>. O respirație mică înseamnă sunet subțire și fraze rupte.</p>
<ul><li><strong>Inspiră pe gură</strong>, cu gura în forma silabei „ho” – fără zgomot, cu gâtul deschis, ca la un căscat.</li><li>Aerul coboară: se lărgesc întâi burta și coastele de jos, apoi pieptul. <strong>Umerii nu urcă.</strong></li><li><strong>Expiră aer cald</strong>, ca atunci când aburești un geam: „hoooo”. Aerul rece și subțire („fuuu”) e pentru trompetă, nu pentru tubă.</li><li>Inspirul și expirul sunt o singură mișcare: nu ține aerul blocat înainte de notă.</li></ul>
<p>Exersează fără instrument, cu cronometrul de mai jos. Începe cu 4 – 4, apoi lungește expirul la 8 și 12 secunde. La final, scurtează inspirul la 2 și la 1 secundă: așa respiri de fapt între frazele unui marș.</p>
<p class="note">Cinci–șase cicluri sunt de ajuns la început. Dacă amețești, e semn că ai respirat mai mult decât ești obișnuit: fă o pauză.</p>`,
      demo(el) { breathWidget(el); } },
    { id: 'buzz', title: 'Buzz-ul: buze relaxate care vibrează', level: 1, minutes: 8,
      html: `<p>Sunetul tubei îl fac buzele tale, care vibrează în muștiuc; instrumentul doar îl amplifică. Această vibrație se numește <strong>buzz</strong>.</p>
<ol><li>Umezește buzele și apropie-le ca la litera „m”.</li><li>Ține colțurile gurii ferme (nu zâmbi, nu umfla obrajii), dar lasă <strong>mijlocul buzelor moale</strong>.</li><li>Suflă aer cald printre ele: buzele încep să fâlfâie, ca atunci când imiți un motor.</li><li>Pune muștiucul pe centrul gurii, cam jumătate pe buza de sus și jumătate pe cea de jos, și repetă.</li></ol>
<p>Pentru tubă vibrația este <strong>lentă și largă</strong>. Dacă sunetul e subțire sau nu pornește, de obicei buzele sunt prea strânse ori aerul e prea puțin. Lasă falca să coboare, ca și cum ai spune „oh”.</p>
<p><strong>Exerciții pe muștiuc</strong> (2–3 minute pe zi): un buzz drept, ținut 4–6 secunde; apoi „sirena” – aluneci încet în sus și în jos, fără întreruperi.</p>`,
      demo(el) {
        let t1 = 0;
        const bz = (f, dur) => A.tone(f, { type: 'sawtooth', cutoff: 1900, q: 2, attack: 0.05, release: 0.12, gain: 0.13, dur });
        el.append(h('div.card', h('h3', 'Cum sună buzz-ul pe muștiuc'), h('p.muted.small', 'Fără instrument sunetul e bâzâit și subțire – e normal. Imită ce auzi.'),
          h('div.row', h('button.btn', { type: 'button', onclick: () => bz(M.freq(41), 2.5) }, 'Buzz drept (Fa2)'),
            h('button.btn', { type: 'button', onclick: () => { clearTimeout(t1); const s = bz(M.freq(41), 4); s.setFreq(M.freq(48), 0.45); t1 = setTimeout(() => s.setFreq(M.freq(36), 0.5), 1700); S.onLeave(() => clearTimeout(t1)); } }, 'Sirenă sus – jos'),
            h('button.btn.primary', { type: 'button', onclick: () => voice(41, { dur: 2.5 }) }, 'Același Fa2 în tubă'))));
      } },
    { id: 'prima-nota', title: 'Prima notă: Fa2 și Si♭1', level: 1, minutes: 10,
      html: `<p>Fără niciun piston apăsat, tuba poate scoate mai multe sunete, în funcție de buze și de aer. Cele două pe care le nimerește orice începător sunt <strong>Fa2</strong> (F2) și, mai jos, <strong>Si♭1</strong> (B♭1). Oricare iese prima este bună.</p>
<ul><li>Inspiră amplu, „ho”, și suflă aer cald în instrument – fără limbă deocamdată, doar „hooo”.</li><li>Dacă a ieșit <strong>Fa2</strong> și vrei Si♭1: coboară falca, relaxează mijlocul buzelor și trimite aer mai lent și mai mult. Gândește „oh”.</li><li>Dacă a ieșit <strong>Si♭1</strong> și vrei Fa2: apropie puțin buzele și grăbește aerul. Gândește „uh”. Nu apăsa muștiucul.</li></ul>
<p>Pe portativ, în cheia Fa, Fa2 stă imediat <em>sub prima linie</em>, iar Si♭1 stă <em>sub a doua linie suplimentară</em>, cu un bemol în față.</p>
<p><strong>Exercițiu:</strong> note lungi. Ține fiecare notă 4 timpi, apoi 6, apoi 8, cu sunet egal de la început până la sfârșit. Pauză cât a durat nota.</p>`,
      demo(el) {
        el.append(h('div.card', h('h3', 'Cele două note fără pistoane'), staff([{ m: 41, d: 4, label: 'Fa2', sub: '0' }, { m: 34, d: 4, label: 'Si♭1', sub: '0' }], { dx: 70, onNote: (i) => voice([41, 34][i], { dur: 1.5 }) }).el, h('p.muted.small', 'Apasă pe note ca să le auzi, apoi cântă împreună cu sunetul ținut de mai jos.')));
        longTone(el, [41, 34]);
      } },
    { id: 'pistoanele', title: 'Pistoanele', level: 1, minutes: 8,
      html: `<p>Fiecare piston apăsat trimite aerul printr-o țeavă în plus. Tubul devine mai lung, deci sunetul coboară:</p>
<table><tr><th>Piston</th><th>Coboară cu</th></tr><tr><td>2 (mijlociul)</td><td>1 semiton</td></tr><tr><td>1 (arătătorul)</td><td>2 semitonuri (un ton)</td></tr><tr><td>3 (inelarul)</td><td>3 semitonuri</td></tr></table>
<p>Combinate, pistoanele se adună: <strong>2</strong> = −1, <strong>1</strong> = −2, <strong>1-2</strong> = −3, <strong>2-3</strong> = −4, <strong>1-3</strong> = −5, <strong>1-2-3</strong> = −6 semitonuri. Pistonul 3 singur coboară cât 1-2 și se folosește doar ca digitație de rezervă. Pornind de la Fa2 deschis, cu aceleași buze, obții astfel Mi2, Mi♭2, Re2, Re♭2, Do2 și Si1.</p>
<ul><li>Apasă pistonul <strong>până la capăt</strong> și repede; un piston apăsat pe jumătate dă un sunet înfundat.</li><li>Degetele rămân pe pistoane și când nu apasă.</li><li>Combinațiile 1-3 și 1-2-3 sună puțin prea sus; cu timpul le corectezi trăgând o culisă.</li></ul>
<p class="note"><strong>Al patrulea piston</strong>, prezent pe multe tube, coboară cu 5 semitonuri (o cvartă). Înlocuiește combinația 1-3 (și 2-4 înlocuiește 1-2-3) cu o intonație mai bună și completează notele dintre Mi1 și pedala Si♭0, care nu există pe tuba cu trei pistoane.</p>`,
      demo(el) { el.append(h('p.small.muted', 'Ține „Suflă” apăsat și schimbă pistoanele: armonica rămâne aceeași, sunetul coboară. De la tastatură: 1, 2, 3 = pistoane, spațiu = suflu.')); playWidget(el, { compact: true, h: 2 }); } },
    { id: 'cinci-note', title: 'Primele cinci note: Si♭ – Do – Re – Mi♭ – Fa', level: 1, minutes: 12,
      html: `<p>Între Si♭1 și Fa2 încap primele cinci trepte ale gamei Si♭ major. Do, Re și Mi♭ se iau toate „din” Fa2: aceleași buze ca pentru Fa, iar pistoanele coboară sunetul.</p>${fingTable(BB5)}
<p>Atenție la saltul dintre <strong>Si♭1 (0)</strong> și <strong>Do2 (1-3)</strong>: se schimbă și pistoanele, și armonica – buzele trec din poziția de „Si♭” în cea de „Fa”. Exersează-l separat, rar.</p>
<p><strong>Cum exersezi:</strong> întâi spune numele notelor și apasă pistoanele fără să sufli. Apoi cântă fiecare notă câte 4 timpi. Abia la urmă leagă-le în tempo.</p>`,
      demo(el) {
        seqWidget(el, { bpm: 66, variants: [
          { label: 'Note lungi', notes: N(BB5, 2), bar: 4 },
          { label: 'Urcare și coborâre', notes: N([34, 36, 38, 39, 41, 39, 38, 36, [34, 4]]), bar: 4 },
          { label: 'Pași și întoarceri', notes: N([34, 36, 34, 36, 38, 36, 38, 39, 38, 39, 41, 39, [41, 2], [34, 2]]), bar: 4 },
        ] });
      } },
    { id: 'atacul', title: 'Atacul cu limba', level: 2, minutes: 10,
      html: `<p>Până acum ai pornit notele doar cu aerul. Ca să înceapă precis, împreună cu ceilalți, fiecare notă se pornește cu <strong>limba</strong>.</p>
<ul><li>Vârful limbii atinge ușor locul unde dinții de sus întâlnesc gingia, apoi se retrage – ca la silaba <strong>„to”</strong> sau, mai moale, <strong>„do”</strong>. La tubă vocala este „o”, nu „i”: gura rămâne largă.</li><li>Limba nu lovește: ea doar <em>eliberează</em> aerul care era deja pregătit în spatele ei.</li><li>Între note aerul curge mai departe; limba îl întrerupe o clipă, ca un deget care atinge un jet de apă.</li><li>Nota se termină oprind aerul, cu gura deschisă – niciodată cu limba („tot”), care dă un sfârșit sec.</li></ul>
<p>În grav, atacul tubei întârzie ușor: tubul lung are nevoie de timp ca să răspundă. De aceea basiștii atacă <strong>exact pe timp, chiar puțin în față</strong>, cu mult aer de la prima clipă.</p>
<p><strong>Exercițiu:</strong> pe Fa2, cu metronomul pornit: o notă întreagă, două doimi, patru pătrimi, opt optimi – toate la fel de pline. Apoi compară cele cinci note legate și atacate.</p>`,
      demo(el) {
        const F = 41;
        seqWidget(el, { bpm: 72, click: true, variants: [
          { label: 'Întreagă → optimi', notes: N([[F, 4], [F, 2], [F, 2], F, F, F, F, [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 4]]), bar: 4 },
          { label: 'Cinci note, atacate', notes: N([34, 36, 38, 39, 41, 39, 38, 36, [34, 4]]), bar: 4 },
          { label: 'Cinci note, legato', notes: N([34, 36, 38, 39, 41, 39, 38, 36, [34, 4]]), bar: 4, legato: true },
          { label: 'Ritm de marș', notes: N([[F, 1], [F, 0.5], [F, 0.5], [F, 1], [F, 1], [34, 1], [34, 0.5], [34, 0.5], [34, 2]]), bar: 4 },
        ] });
      } },
    { id: 'gama', title: 'Gama Si♭ major', level: 2, minutes: 12,
      html: `<p>Si♭ major este „gama de acasă” a tubei și a întregii fanfare. Are doi bemoli la armură: <strong>Si♭ și Mi♭</strong>.</p>${fingTable(SCALE)}
<p>Digitațiile, pe scurt: <strong>0, 1-3, 1-2, 1, 0, 1-2, 2, 0</strong>. Observă că Re2 și Sol2 au aceleași pistoane (1-2), la fel Si♭1, Fa2 și Si♭2 (0): diferă doar armonica, adică buzele și viteza aerului.</p>
<ul><li>Urcând, mărește treptat viteza aerului; nu strânge buzele și nu apăsa muștiucul.</li><li>Coborând, deschide gura și dă <em>mai mult</em> aer: notele grave se sting ușor dacă le lași fără suflu.</li><li>Respiră după patru note la început; ținta este toată gama, urcare și coborâre, pe o singură respirație.</li></ul>
<p>După ce gama merge, cânt-o în terțe și ca arpegiu (Si♭ – Re – Fa – Si♭): sunt exact notele pe care le vei cânta în liniile de bas.</p>`,
      demo(el) {
        seqWidget(el, { bpm: 72, variants: [
          { label: 'Urcare și coborâre', notes: N([34, 36, 38, 39, 41, 43, 45, 46, 46, 45, 43, 41, 39, 38, 36, 34]), bar: 4 },
          { label: 'În terțe', notes: N([34, 38, 36, 39, 38, 41, 39, 43, 41, 45, 43, 46, [46, 4]]), bar: 4 },
          { label: 'Arpegiu', notes: N([34, 38, 41, 46, 41, 38, [34, 2]]), bar: 4 },
        ] });
      } },
    { id: 'um-pa', title: 'Linii de bas „um-pa”: marș și vals', level: 2, minutes: 15,
      html: `<p>Cea mai tipică linie de tubă are două sunete pe acord: <strong>fundamentala</strong> (nota care dă numele acordului) și <strong>cvinta</strong> lui (a cincea treaptă). Tuba cântă „um”, iar alămurile medii răspund cu „pa”.</p>
<ul><li><strong>Marș (2/4):</strong> tuba cântă pe fiecare timp – fundamentala pe timpul 1, cvinta pe timpul 2. Acordurile vin pe contratimp: <em>um</em>-pa-<em>um</em>-pa.</li><li><strong>Vals (3/4):</strong> tuba cântă numai timpul 1, iar acordurile timpii 2 și 3: <em>um</em>-pa-pa. Când acordul ține două măsuri, prima are fundamentala, a doua cvinta.</li></ul>
<p>Cele trei acorduri de bază ale unei tonalități sunt treptele <strong>I, IV și V</strong>. În Si♭ major:</p>
<table><tr><th>Treapta</th><th>Acord</th><th>Fundamentală</th><th>Cvintă</th></tr><tr><td>I</td><td>Si♭</td><td>Si♭1 (0)</td><td>Fa2 (0)</td></tr><tr><td>IV</td><td>Mi♭</td><td>Mi♭2 (1)</td><td>Si♭1 (0)</td></tr><tr><td>V</td><td>Fa</td><td>Fa2 (0)</td><td>Do2 (1-3)</td></tr></table>
<p>Cântă notele <strong>scurt, rotund și egal</strong>, ca o minge care sare: fiecare „um” are atac clar și se oprește înainte de „pa”. Tempoul îl ții tu – nu grăbi.</p>
<p class="note">În tabul „Bas de fanfară” găsești aceleași linii în trei tonalități și pe mai multe progresii. Oprește vocea „Tuba” și cântă tu basul peste fanfară.</p>`,
      demo(el) { bandWidget(el); } },
    { id: 'cheia-fa', title: 'Citirea în cheia Fa, cu linii suplimentare', level: 2, minutes: 12,
      html: `<p>Cheia Fa are două puncte care încadrează <strong>linia a patra</strong>: pe ea stă nota Fa (Fa3). De acolo numeri restul.</p>
<ul><li><strong>Liniile</strong>, de jos în sus: Sol2 – Si2 – Re3 – Fa3 – La3.</li><li><strong>Spațiile</strong>, de jos în sus: La2 – Do3 – Mi3 – Sol3.</li></ul>
<p>Tuba își petrece însă mult timp <strong>sub portativ</strong>, pe linii suplimentare:</p>
<table><tr><th>Poziție</th><th>Nota</th></tr><tr><td>sub prima linie</td><td>Fa2</td></tr><tr><td>pe prima linie suplimentară</td><td>Mi2 (Mi♭2 cu bemol)</td></tr><tr><td>sub prima linie suplimentară</td><td>Re2</td></tr><tr><td>pe a doua linie suplimentară</td><td>Do2</td></tr><tr><td>sub a doua linie suplimentară</td><td>Si1 (Si♭1 cu bemol)</td></tr><tr><td>pe a treia linie suplimentară</td><td>La1</td></tr><tr><td>sub a treia / pe a patra</td><td>Sol1 / Fa1</td></tr></table>
<p>Nu număra de fiecare dată de la portativ. Învață trei <strong>repere</strong>: Fa2 (lipit sub portativ), Do2 (două linii suplimentare, nota pe linie) și Si♭1 (agățat sub a doua linie). Celelalte sunt la un pas de ele.</p>
<p>Armura gamei Si♭ major – doi bemoli – se scrie o singură dată, la începutul portativului: pe linia a doua (Si) și în spațiul al treilea (Mi). Toate notele Si și Mi din piesă sunt atunci bemol, în orice octavă.</p>`,
      demo(el) {
        const ms = []; for (let m = 29; m <= 58; m++) if (SCALE_PC.includes(m % 12)) ms.push(m);
        let hide = false; const box = h('div'), out = h('div.row', { style: { minHeight: '28px' } }, h('span.muted.small', 'Apasă pe o notă.'));
        const draw = () => { const st = staff(ms.map((m) => ({ m, d: 4, label: hide ? '' : RO[m % 12], sub: hide ? '' : fl(fing(m).v) })), { dx: 40, onNote: (i) => { voice(ms[i], { dur: 0.8 }); st.hl(i); out.replaceChildren(h('strong', full(ms[i])), dots(fing(ms[i]).v), h('span.small', 'pistoane ' + fl(fing(ms[i]).v))); } }); box.replaceChildren(st.el); };
        const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hide = !hide; b.setAttribute('aria-pressed', String(hide)); draw(); } }, 'Ascunde numele (testează-te)');
        el.append(h('div.card', h('h3', 'Notele gamei Si♭ major, de la Fa1 la Si♭3'), box, out, h('div.row', b), h('p.muted.small', 'Pentru exerciții cu scor, deschide tabul „Antrenament” → „Cheia Fa”.')));
        draw();
      } },
    { id: 'piesa', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 15,
      html: `<p>Tema „Odei bucuriei” din Simfonia a IX-a de Ludwig van Beethoven (1824, domeniu public) încape exact în cele cinci note pe care le știi: Si♭1, Do2, Re2, Mi♭2 și Fa2. O cântăm în Si♭ major, în măsura de 4/4.</p>
<p>Melodia are două fraze aproape identice, de câte patru măsuri. Diferă doar ultima măsură: prima frază se oprește pe <strong>Do</strong> (întrebare), a doua pe <strong>Si♭</strong> (răspuns). În ultima măsură a fiecărei fraze apare ritmul <em>pătrime cu punct – optime – doime</em>: numără „unu – (doi) și – trei – patru”.</p>
<ol><li>Citește notele cu voce tare, în ritm, apăsând pistoanele: Re Re Mi♭ Fa | Fa Mi♭ Re Do | Si♭ Si♭ Do Re | Re – Do Do.</li><li>Cântă fraza 1 rar (60 BPM), respirând după măsura a doua.</li><li>Adaugă fraza 2, apoi cântă totul, cu o singură respirație la mijlocul fiecărei fraze.</li><li>Urcă tempoul treptat până la 100 BPM, păstrând sunetul plin.</li></ol>
<p class="note">Atacă moale („do”), leagă notele între ele și gândește fraze lungi: chiar și la tubă, o melodie trebuie să <em>cânte</em>.</p>`,
      demo(el) {
        seqWidget(el, { bpm: 76, variants: [{ label: 'Fraza 1', notes: ODA1, bar: 4 }, { label: 'Fraza 2', notes: ODA2, bar: 4 }, { label: 'Toată tema', notes: ODA1.concat(ODA2), bar: 4 }], note: 'L. van Beethoven – tema din finalul Simfoniei a IX-a, transpusă în Si♭ major pentru registrul grav al tubei.' });
      } },
    { id: 'fanfara', title: 'Cântatul cu fanfara', level: 3, minutes: 12,
      html: `<p>În fanfară nu mai cânți pentru tine: ești <strong>podeaua</strong> pe care stau toți ceilalți. Câteva obiceiuri fac diferența dintre un basist bun și unul doar puternic.</p>
<ul><li><strong>Acordajul.</strong> Fanfara se acordează pe Si♭. Cântă Si♭2 și ascultă-l împreună cu nota de referință: dacă auzi „bătăi” (un vuiet care pulsează), nu sunteți la fel. Bătăi rare = aproape; fără bătăi = acordat. Dacă ești sus, tragi culisa principală; dacă ești jos, o împingi.</li><li><strong>Pulsul.</strong> Ascultă toba mare și dirijorul, nu melodia. Basul care întârzie trage toată formația înapoi.</li><li><strong>Echilibrul.</strong> Sunetul formației se clădește ca o piramidă: instrumentele grave cântă mai plin decât cele acute. Plin nu înseamnă forțat – un sunet rotund poartă mai departe decât unul strigat.</li><li><strong>Respirația în partidă.</strong> Când sunteți doi sau mai mulți bași, respirați pe rând, în locuri diferite, ca nota lungă să nu se rupă.</li><li><strong>Sfârșitul notelor.</strong> Opriți nota împreună, exact pe pauză; un bas care „atârnă” murdărește acordul următor.</li><li><strong>La marș.</strong> Respiră în ritmul pașilor și ține pavilionul stabil; pe drum se folosește de obicei heliconul sau sousafonul.</li></ul>
<p>Înainte de repetiție: 5 minute de respirație și note lungi, gama Si♭ major, apoi basul pieselor, rar, cu metronomul.</p>`,
      demo(el) {
        let a = null, b = null, cents = 14;
        const f0 = M.freq(46), out = h('strong.num', ''), rng = h('input', { type: 'range', min: -30, max: 30, step: 1, value: cents, 'aria-label': 'Dezacord în cenți', style: { flex: '1 1 180px' }, oninput: () => { cents = +rng.value; upd(); } });
        const upd = () => { const f = f0 * Math.pow(2, cents / 1200), bt = Math.abs(f - f0); out.textContent = (cents > 0 ? '+' : '') + cents + ' cenți · ' + (cents === 0 ? 'fără bătăi: acordat' : bt.toFixed(1).replace('.', ',') + ' bătăi pe secundă' + (cents > 0 ? ' (ești sus)' : ' (ești jos)')); if (b) b.setFreq(f, 0.02); };
        const stop = () => { if (a) { a.stop(); b.stop(); a = b = null; btn.textContent = 'Pornește cele două Si♭2'; } };
        const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (a) return stop(); a = voice(46, { gain: 0.22 }); b = voice(46, { gain: 0.22 }); upd(); btn.textContent = 'Oprește'; S.onLeave(stop); } }, 'Pornește cele două Si♭2');
        el.append(h('div.card', h('h3', 'Ascultă bătăile'), h('p.muted.small', 'O tubă ține Si♭2 corect, a doua e ușor dezacordată. Mișcă cursorul până când pulsația dispare – exact asta faci cu culisa de acord.'), h('div.row', btn, rng), out));
        upd();
      } },
    { id: 'flexibilitate', title: 'Flexibilitate: legături de buze și registrul înalt', level: 3, minutes: 12,
      html: `<p>Cu aceleași pistoane, tuba dă un șir întreg de note – <strong>seria armonicelor</strong>. Fără pistoane: Si♭1 – Fa2 – Si♭2 – Re3 – Fa3 – Si♭3 (și, cu buzele foarte relaxate, nota pedală Si♭0). Trecerea de la una la alta, fără limbă și fără să schimbi pistoanele, se numește <strong>legătură de buze</strong> și este exercițiul zilnic al oricărui alămist.</p>
<ul><li>Urci <strong>grăbind aerul</strong> și ridicând ușor limba în gură („o” → „e”); cobori încetinind aerul și deschizând gura („e” → „o”).</li><li>Colțurile gurii rămân ferme, muștiucul nu apasă mai tare când urci.</li><li>Aerul nu se oprește între note: e o singură suflare, ca un glissando cu „trepte”.</li></ul>
<p>Repetă același desen pe cele șapte poziții, coborând câte un semiton: <strong>0, 2, 1, 1-2, 2-3, 1-3, 1-2-3</strong>. Așa îți întărești buzele pe toate lungimile de tub.</p>
<p>Registrul înalt (peste Si♭2) vine din aceste exerciții, nu din forță. Digitații noi: Do3 = 1, Re3 = 0, Mi♭3 = 1, Fa3 = 0. Re3 este armonica a 5-a și sună de la natură puțin jos; unii îl iau cu 1-2 când trebuie ținut lung.</p>
<p class="note">Armonica a 7-a (între Fa3 și Si♭3) este mult prea joasă și nu se folosește – de aceea lipsește din tabele.</p>`,
      demo(el) {
        const mk = (d, top) => { const s = OPEN.slice(1, top).map((o) => o - d); return N(s.concat(s.slice(0, -1).reverse()).map((m, i, arr) => (i === arr.length - 1 ? [m, 2] : m))); };
        seqWidget(el, { bpm: 66, variants: COMBOS.map((v, d) => ({ label: fl(v), notes: mk(d, 5), legato: true })).concat([{ label: '0, până la Fa3', notes: mk(0, 6), legato: true }]), note: 'Fiecare buton este o combinație de pistoane; toate notele dintr-un exercițiu se cântă fără să miști degetele.' });
      } },
  ];

  /* ---------- taburi ---------- */
  function tabPlay(el) {
    const w = playWidget(el);
    const scale = [34, 36, 38, 39, 41, 43, 45, 46, 48, 50, 51, 53];
    el.append(h('div.card', h('h3', 'Note rapide'), h('p.muted.small', 'Apasă pe o notă: pistoanele și armonica se așază singure, ca să vezi digitația, și nota se aude.'),
      h('div.row', scale.map((m) => h('button.btn', { type: 'button', onclick: () => { w.set(m); voice(m, { dur: 0.9 }); } }, ro(m))))),
    h('div.grid',
      h('div.card', h('h3', 'Cum se cântă aici'), h('p.small', 'Alege armonica (pe instrumentul adevărat o alegi din buze), apasă pistoanele și ține „Suflă”. Sunetul durează cât ții apăsat și se schimbă pe loc când miști pistoanele.')),
      h('div.card', h('h3', 'De la tastatură'), h('p.small', h('kbd', '1'), ' ', h('kbd', '2'), ' ', h('kbd', '3'), ' – pistoanele (cât ții tasta) · ', h('kbd', 'Spațiu'), ' – suflu · ', h('kbd', '↑'), ' ', h('kbd', '↓'), ' – armonica.')),
      h('div.card', h('h3', 'Tubă în Si♭, sunet real'), h('p.small', 'Notele apar în cheia Fa exact la înălțimea la care sună. Sub Mi1, tuba cu trei pistoane mai are doar notele pedală; golul dintre ele îl umple pistonul al patrulea.'))));
  }
  function tabRef(el) {
    const rows = [];
    for (let m = 58; m >= 28; m--) {
      const f = fing(m), al = alts(m).filter((a) => a.h <= 6).slice(0, 2);
      rows.push(h('tr' + (SCALE_PC.includes(m % 12) ? '.tuba-scale' : ''), h('td', ro(m), h('span.muted', ' ' + en(m))), h('td', dots(f.v), ' ', h('span.num', fl(f.v))), h('td.num', String(PARTIAL[f.h])),
        h('td.muted.num', al.length ? al.map((a) => fl(a.v)).join(', ') : '–'), h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + ro(m), onclick: () => voice(m, { dur: 1 }) }, 'Ascultă'))));
    }
    const sbox = h('div'); let st = null;
    const sItems = SCALE.map((m) => ({ m, d: 1, label: RO[m % 12], sub: fl(fing(m).v) }));
    st = staff(sItems, { dx: 44, onNote: (i) => { voice(SCALE[i], { dur: 0.8 }); st.hl(i); } }); sbox.append(st.el);
    const series = h('div.tuba-series', h('span.tuba-hd', { style: { textAlign: 'left' } }, 'Pistoane'), PARTIAL.slice(1).map((p) => h('span.tuba-hd', 'arm. ' + p)));
    COMBOS.forEach((v, d) => {
      const ms = OPEN.slice(1).map((o) => o - d);
      series.append(h('button.btn', { type: 'button', style: { textAlign: 'left', paddingLeft: '8px' }, 'aria-label': 'Ascultă seria ' + fl(v), onclick: () => playList(ms, 0.36) }, h('span.num', fl(v) + (d === 3 ? ' (3)' : '')), ' ▸'),
        ...ms.map((m) => h('button.btn', { type: 'button', onclick: () => voice(m, { dur: 0.9 }) }, ro(m))));
    });
    el.append(
      h('div.card', h('h3', 'Gama Si♭ major'), h('p.muted.small', 'Digitații: 0, 1-3, 1-2, 1, 0, 1-2, 2, 0. Apasă pe note ca să le auzi.'), sbox,
        h('div.row', h('button.btn.primary', { type: 'button', onclick: () => playList(SCALE.concat(SCALE.slice(0, -1).reverse()), 0.4) }, 'Ascultă gama'), h('button.btn', { type: 'button', onclick: () => playList([34, 38, 41, 46, 41, 38, 34], 0.42) }, 'Arpegiu Si♭ – Re – Fa – Si♭'))),
      h('div.card', h('h3', 'Seriile armonice'), h('p.muted.small', 'Fiecare combinație de pistoane dă propriul șir de note; alegi nota din buze. Fiecare rând este cu un semiton mai jos decât cel de deasupra. Butonul din stânga cântă tot rândul.'), h('div.scroll-x', series),
        h('p.muted.small', 'Sub armonica a 2-a există și nota pedală (armonica 1): Si♭0 fără pistoane. Armonica a 7-a este falsă și nu se folosește.')),
      h('div.card', h('h3', 'Tabel de digitații, Si♭3 – Mi1'), h('p.muted.small', 'Tubă în Si♭ cu trei pistoane. Notele gamei Si♭ major sunt scrise îngroșat. „Alternativ” = alte combinații care dau aceeași notă, de obicei cu intonație mai slabă.'),
        h('div.scroll-x', h('table.tuba-table', h('thead', h('tr', h('th', 'Nota'), h('th', 'Pistoane'), h('th', 'Armonica'), h('th', 'Alternativ'), h('th', ''))), h('tbody', rows)))),
      h('div.grid',
        h('div.card', h('h3', 'Cele trei pistoane'), h('p.small', 'Pistonul 2 coboară cu 1 semiton, pistonul 1 cu 2, pistonul 3 cu 3. Combinațiile se adună: 2-3 = 4, 1-3 = 5, 1-2-3 = 6 semitonuri.')),
        h('div.card', h('h3', 'Al patrulea piston'), h('p.small', 'Coboară cu 5 semitonuri. 4 în loc de 1-3 (Do2, Fa1) și 2-4 în loc de 1-2-3 (Si1, Mi1) sună mai curat; tot el dă notele dintre Mi1 și Si♭0.')),
        h('div.card', h('h3', 'Intonație'), h('p.small', '1-3 și 1-2-3 sună sus: trage culisa pistonului 1 sau 3. Armonica a 5-a (Re3 și vecinele ei) sună puțin jos: ascultă și corectează din buze.'))));
  }
  function tabBand(el) {
    el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Tuba cântă „um” – fundamentala și cvinta acordului –, alămurile răspund cu „pa”, toba mică ține ritmul. Totul merge în buclă: urmărește pistoanele, apoi oprește vocea „Tuba” și cântă tu basul.'));
    bandWidget(el);
    el.append(h('div.grid',
      h('div.card', h('h3', 'Marș'), h('p.small', 'Măsură de 2/4: basul pe timpii 1 și 2 (fundamentală, apoi cvintă), acordurile pe contratimp. Note scurte, egale; tempo obișnuit 100–120 BPM.')),
      h('div.card', h('h3', 'Vals'), h('p.small', 'Măsură de 3/4: basul numai pe timpul 1, acordurile pe 2 și 3. Când acordul se repetă, alternezi fundamentala cu cvinta de la o măsură la alta.')),
      h('div.card', h('h3', 'I – IV – V'), h('p.small', 'Treptele I, IV și V sunt acordurile de bază ale tonalității. În Si♭ major: Si♭, Mi♭ și Fa; în Mi♭ major: Mi♭, La♭ și Si♭; în Fa major: Fa, Si♭ și Do.'))));
  }
  function tabTrain(el) {
    const modes = [['pistoane', 'Ce pistoane?', valveQuiz], ['citire', 'Cheia Fa', readQuiz], ['respiratie', 'Respirație', (b) => { breathWidget(b); longTone(b, [41, 34]); }]];
    let cur = store('train', 'pistoane');
    const box = h('div.col', { style: { gap: '16px' } });
    const seg = h('div.tuba-seg', modes.map(([id, l]) => h('button.btn', { type: 'button', 'data-id': id, onclick: () => { cur = id; save('train', id); show(); } }, l)));
    function show() {
      [...seg.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === cur)));
      box.replaceChildren(); (modes.find((m) => m[0] === cur) || modes[0])[2](box);
    }
    el.append(seg, box); show();
  }

  S.register({
    id: 'tuba', name: 'Tubă', family: 'Suflători',
    tagline: 'Basul fanfarei: trei pistoane, mult aer și linii „um-pa” în cheia Fa.',
    intro: 'Tubă în Si♭ cu trei pistoane, scrisă în cheia Fa la înălțimea reală. De la respirație și prima notă până la basul de marș și de vals.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'digitatii', label: 'Digitații', render: tabRef },
      { id: 'fanfara', label: 'Bas de fanfară', render: tabBand },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
    ],
  });
})();
