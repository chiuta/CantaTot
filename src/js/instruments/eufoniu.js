/* SPDX-License-Identifier: Apache-2.0 */
/* Eufoniu în Si♭, 3 pistoane (al 4-lea opțional), cheia Fa, sunet real. Modul de sine stătător. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- model fizic ---------- */
  // Seria deschisă: Si♭1 (pedală), Si♭2, Fa3, Si♭3, Re4, Fa4, Si♭4 = armonicele 1, 2, 3, 4, 5, 6, 8.
  const OPEN = [34, 46, 53, 58, 62, 65, 70], PARTIAL = [1, 2, 3, 4, 5, 6, 8];
  const VAL = [2, 1, 3, 5]; // pistonul 1 = −2 semitonuri, 2 = −1, 3 = −3, 4 (opțional) = −5
  // digitații cu al 4-lea piston, după semitonurile coborâte (0–11); simplificare: fără sistem compensator
  const COMBOS4 = [[0, 0, 0, 0], [0, 1, 0, 0], [1, 0, 0, 0], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 0, 1], [0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 1, 1]];
  function fing4(m) {
    for (let i = 1; i < OPEN.length; i++) { const d = OPEN[i] - m; if (d >= 0 && d <= 11) return { v: COMBOS4[d], h: i }; }
    return null;
  }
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
  const store = (k, f) => S.store.get('eufoniu.' + k, f), save = (k, v) => S.store.set('eufoniu.' + k, v);

  /* ---------- sunet ---------- */
  // Dinte de fierăstrău filtrat între 800 și 1500 Hz: sunet cald și rotund.
  function voice(m, o = {}) {
    const f = M.freq(m);
    return A.tone(f, {
      type: 'sawtooth', cutoff: Math.max(800, Math.min(1500, f * 5)), q: 0.8,
      attack: o.attack == null ? 0.06 : o.attack, release: o.release == null ? 0.14 : o.release,
      decay: 0.25, sustain: 0.85, gain: o.gain == null ? 0.3 : o.gain, when: o.when,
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
  if (!document.getElementById('euf-style')) {
    document.head.append(h('style', { id: 'euf-style', html: `
.euf-staff svg{max-width:none;display:block}
.euf-staff{color:var(--ink)} .stage .euf-staff{color:var(--stage-ink)}
.euf-n.euf-on{color:var(--brass)} .stage .euf-n.euf-on{color:#e0a443}
.euf-n[data-click]{cursor:pointer}
.euf-pistons{display:flex;gap:12px;justify-content:center}
.euf-piston{width:74px;height:132px;border:0;background:none;position:relative;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;padding:0;color:inherit;border-radius:10px}
.euf-piston .euf-cap{position:absolute;left:15px;right:15px;top:4px;height:15px;border-radius:8px 8px 3px 3px;background:#f3ead6;box-shadow:inset 0 -3px 0 #cfc2a3;transition:transform .07s}
.euf-piston .euf-stem{position:absolute;left:33px;width:8px;top:18px;height:32px;background:#b9c0c2;transition:transform .07s}
.euf-piston .euf-body{position:absolute;left:9px;right:9px;top:46px;bottom:0;border-radius:8px;background:linear-gradient(90deg,#8a5f14,#e0a443 38%,#f4cf7c 55%,#a9741b);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#14201e;font-weight:800;font-size:1.5rem;line-height:1;font-family:var(--font-display)}
.euf-piston .euf-body small{font:600 .72rem var(--font-body);opacity:.8}
.euf-piston[aria-pressed="true"] .euf-cap,.euf-piston[aria-pressed="true"] .euf-stem{transform:translateY(24px)}
.euf-piston[aria-pressed="true"] .euf-body{box-shadow:0 0 0 3px #f3ead6}
.euf-piston.euf-ro{cursor:default;width:58px;height:104px}
.euf-piston.euf-ro .euf-cap{left:11px;right:11px}.euf-piston.euf-ro .euf-stem{left:25px}.euf-piston.euf-ro .euf-body{left:6px;right:6px;top:44px;font-size:1.2rem}
.euf-dots{display:inline-flex;gap:4px;align-items:center;vertical-align:middle}
.euf-dots i{width:15px;height:15px;border-radius:50%;border:2px solid var(--muted);display:inline-block;box-sizing:border-box}
.euf-dots i.on{background:var(--brass);border-color:var(--brass)}
.stage .euf-dots i{border-color:#9db0aa}.stage .euf-dots i.on{background:#e0a443;border-color:#e0a443}
.euf-big{font:800 clamp(2rem,9vw,3.2rem)/1 var(--font-display);letter-spacing:-.01em}
.euf-read{display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.euf-harm{display:flex;flex-direction:column;align-items:center;gap:0;min-width:62px;padding:6px 8px;line-height:1.25}
.euf-harm small{font-weight:500;opacity:.75;font-size:.74rem}
.euf-blow{min-height:68px;font-size:1.1rem;width:100%;max-width:440px;align-self:center}
.stage .euf-blow.on{background:#f4cf7c;border-color:#f4cf7c;color:#14201e}
.euf-play{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
@media(min-width:900px){.euf-play.euf-wide{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center}}
.euf-table{border-collapse:collapse;width:100%;font-size:.94rem}
.euf-table th,.euf-table td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;white-space:nowrap}
.euf-table th{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.euf-table tr.euf-scale td:first-child{font-weight:700}
.euf-table .btn{min-height:36px;padding:4px 10px}
.euf-series{display:grid;grid-template-columns:96px repeat(6,minmax(64px,1fr));gap:6px;min-width:520px;align-items:center}
.euf-series .btn{padding:4px 2px;min-height:40px;font-size:.9rem}
.euf-series .euf-hd{font-size:.76rem;color:var(--muted);font-weight:700;text-align:center}
.euf-bars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.euf-bar{border:1px solid var(--stage-line);border-radius:8px;padding:7px 6px;display:flex;flex-direction:column;gap:2px;font-size:.8rem;min-width:0;line-height:1.3}
.euf-bar b{font:800 1.05rem var(--font-display)}
.euf-bar span{white-space:nowrap}
.euf-bar.on{border-color:#e0a443;background:#3a2e17}
.euf-bar span.on{color:#f4cf7c;font-weight:700}
.euf-lung{width:170px;height:170px;border-radius:50%;border:3px solid var(--brass);position:relative;display:grid;place-items:center;flex:0 0 auto}
.euf-lung i{position:absolute;inset:6px;border-radius:50%;background:var(--brass-soft);transform:scale(.3)}
.euf-lung div{position:relative;text-align:center;line-height:1.2}
.euf-lung b{display:block;font:800 2.2rem/1 var(--font-display)}
.euf-seg{display:flex;gap:6px;flex-wrap:wrap}
.euf-check{text-align:left;display:flex;gap:10px;align-items:flex-start;font-weight:500}
.euf-check::before{content:"";flex:0 0 18px;height:18px;border-radius:5px;border:2px solid var(--muted);margin-top:2px}
.euf-check[aria-pressed="true"]::before{background:var(--good);border-color:var(--good)}
.euf-ans{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:8px}
.euf-ans .btn{min-height:48px}
.euf-score{display:flex;gap:16px;flex-wrap:wrap;font-weight:600}
.euf-fb{min-height:1.6em;font-weight:600}
.stage .euf-fb.good{color:#7ddba9}.stage .euf-fb.bad{color:#ff9d91}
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
      let g = `<g class="euf-n" data-i="${i}"${o.onNote ? ' data-click="1"' : ''}><rect x="${cx}" y="0" width="${dx}" height="${H}" fill="transparent"/>`;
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
    const el = h('div.euf-staff.scroll-x', { html: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Portativ în cheia Fa">${lines}${clef}${body}</svg>` });
    const gs = [...el.querySelectorAll('.euf-n')];
    if (o.onNote) gs.forEach((g, i) => g.addEventListener('click', () => o.onNote(i)));
    return {
      el,
      hl(i) {
        gs.forEach((g, k) => g.classList.toggle('euf-on', k === i));
        if (i >= 0 && el.scrollWidth > el.clientWidth) { const x = xs[i]; if (x < el.scrollLeft + 40 || x > el.scrollLeft + el.clientWidth - 50) el.scrollLeft = Math.max(0, x - 80); }
      },
    };
  }

  const dots = (v) => h('span.euf-dots', { 'aria-label': 'pistoane ' + fl(v) }, v.map((on) => h('i' + (on ? '.on' : ''))));
  function piston(i, o = {}) {
    return h('button.euf-piston' + (o.ro ? '.euf-ro' : ''), { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Pistonul ' + (i + 1), tabindex: o.ro ? -1 : 0, disabled: o.ro ? true : null, oncontextmenu: (e) => e.preventDefault() },
      h('span.euf-cap'), h('span.euf-stem'), h('span.euf-body', String(i + 1), h('small', '−' + VAL[i] + (o.ro ? '' : ' st'))));
  }
  function pistonView() {
    const ps = [0, 1, 2].map((i) => piston(i, { ro: true }));
    return { el: h('div.euf-pistons', ps), set(v) { ps.forEach((p, i) => p.setAttribute('aria-pressed', v && v[i] ? 'true' : 'false')); } };
  }

  /* ---------- instrumentul cântabil ---------- */
  function playWidget(el, o = {}) {
    const v = [0, 0, 0, 0]; let hi = o.h == null ? 2 : o.h, snd = null, latch = true, four = store('four', false);
    const big = h('div.euf-big', ''), info = h('div.muted.small', ''), staffBox = h('div');
    const harmRow = h('div.row', { role: 'group', 'aria-label': 'Armonica (cât de strânse sunt buzele)' });
    const ps = [0, 1, 2, 3].map((i) => piston(i));
    const cur = () => OPEN[hi] - drop(v);
    function upd() {
      const m = cur();
      big.textContent = ro(m); info.textContent = en(m) + ' · ' + hz(m) + ' · pistoane ' + fl(v) + ' · armonica ' + PARTIAL[hi];
      staffBox.replaceChildren(staff([{ m, d: 4 }], { dx: 64, range: [34, 72] }).el);
      [...harmRow.children].forEach((b, i) => { b.setAttribute('aria-pressed', i === hi ? 'true' : 'false'); b.lastChild.textContent = ro(OPEN[i] - drop(v)); });
      ps.forEach((p, i) => { p.setAttribute('aria-pressed', v[i] ? 'true' : 'false'); if (i === 3) p.style.display = four ? '' : 'none'; });
      if (snd) snd.setFreq(M.freq(m), 0.012);
    }
    OPEN.forEach((_, i) => harmRow.append(h('button.btn.euf-harm', { type: 'button', onclick: () => { hi = i; upd(); } }, h('span', (i === 0 ? 'pedală' : 'arm. ' + PARTIAL[i])), h('small', ''))));
    const setV = (i, on) => { if (i === 3 && !four) return; if (!!v[i] === !!on) return; v[i] = on ? 1 : 0; upd(); };
    ps.forEach((p, i) => {
      p.addEventListener('pointerdown', (e) => { e.preventDefault(); if (latch) setV(i, !v[i]); else { try { p.setPointerCapture(e.pointerId); } catch (err) {} setV(i, 1); } });
      const rel = () => { if (!latch) setV(i, 0); };
      p.addEventListener('pointerup', rel); p.addEventListener('pointercancel', rel);
      p.addEventListener('keydown', (e) => { if (e.key === 'Enter') setV(i, !v[i]); });
    });
    const start = () => { if (snd) return; snd = voice(cur()); blow.classList.add('on'); S.onLeave(stop); };
    const stop = () => { if (!snd) return; snd.stop(); snd = null; blow.classList.remove('on'); };
    const blow = holdBtn('Suflă (ține apăsat)', start, stop, '.primary.euf-blow');
    const modeBtn = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { latch = !latch; modeBtn.setAttribute('aria-pressed', String(latch)); if (!latch) { v.fill(0); upd(); } } }, 'Pistoanele rămân apăsate');
    const fourBtn = h('button.btn', { type: 'button', 'aria-pressed': String(four), onclick: () => { four = !four; save('four', four); fourBtn.setAttribute('aria-pressed', String(four)); if (!four) v[3] = 0; upd(); } }, 'Piston 4 (opțional)');
    const kd = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '4') { if (!e.repeat) setV(+e.key - 1, 1); }
      else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) start(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hi = Math.min(OPEN.length - 1, hi + 1); upd(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(0, hi - 1); upd(); }
    };
    const ku = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key >= '1' && e.key <= '4') setV(+e.key - 1, 0); else if (e.key === ' ') { e.preventDefault(); stop(); }
    };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); stop(); });
    el.append(h('div.stage',
      h('div.euf-play' + (o.compact ? '' : '.euf-wide'),
        h('div.col', h('div.euf-read', h('div.col', { style: { gap: '4px' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Nota care sună'), big, info), staffBox),
          h('div.col', { style: { gap: '6px' } }, h('span.muted.small', 'Armonica – pe eufoniul real o alegi din buze și din viteza aerului:'), harmRow)),
        h('div.col', { style: { alignItems: 'center' } }, h('div.euf-pistons', ps), blow, h('div.row', { style: { justifyContent: 'center' } }, modeBtn, o.compact ? null : fourBtn)))));
    upd();
    return { set(m) { const f = fing(m) || fing4(m); if (!f) return; v.fill(0); f.v.forEach((x, i) => (v[i] = x)); if (v[3] && !four) { four = true; fourBtn.setAttribute('aria-pressed', 'true'); } hi = f.h; latch = true; modeBtn.setAttribute('aria-pressed', 'true'); upd(); } };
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
    const seg = h('div.euf-seg');
    const show = (n) => { if (n.m == null) { now.replaceChildren(h('span.muted.small', 'pauză')); return; } const f = fing(n.m); if (!f) { now.replaceChildren(h('strong', full(n.m))); return; } now.replaceChildren(h('strong', full(n.m)), dots(f.v), h('span.small', 'pistoane ' + fl(f.v))); };
    function build() {
      stop();
      const V = o.variants[cur], items = []; let acc = 0;
      V.notes.forEach((n, i) => {
        if (V.bar && i && Math.abs(acc % V.bar) < 0.01) items.push({ bar: true });
        items.push({ m: n.m, d: n.d, label: n.m == null ? '' : RO[n.m % 12], sub: n.m == null || !fing(n.m) ? '' : fl(fing(n.m).v) }); acc += n.d;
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

  /* ---------- respirație ---------- */
  const BREATH = [
    { l: '4 – 4', p: [4, 0, 4], t: 'egal: inspiri 4, sufli 4' },
    { l: '4 – 8', p: [4, 0, 8], t: 'sufli de două ori mai lung' },
    { l: '4 – 12', p: [4, 0, 12], t: 'o frază lungă de eufoniu' },
    { l: '2 – 12', p: [2, 0, 12], t: 'inspir rapid, ca între fraze' },
    { l: '1 – 8', p: [1, 0, 8], t: 'inspir într-un singur timp' },
    { l: '4 – 4 – 8', p: [4, 4, 8], t: 'cu o pauză relaxată, gâtul deschis' },
  ];
  function breathWidget(el) {
    let cur = store('breath.preset', 1), timer = 0, t0 = 0, cycles = 0, last = -1, beep = true;
    const fill = h('i'), ph = h('span.small', 'Gata?'), sec = h('b.num', '–'), cyc = h('span.num', '0'), desc = h('p.muted.small', '');
    const NAMES = ['Inspiră', 'Ține', 'Suflă'];
    const seg = h('div.euf-seg', BREATH.map((b, i) => h('button.btn.num', { type: 'button', onclick: () => { cur = i; save('breath.preset', i); stop(); mark(); } }, b.l)));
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
      h('div.row', { style: { gap: '22px' } }, h('div.euf-lung', fill, h('div', sec, ph)),
        h('div.col', h('div', 'Cicluri complete: ', cyc), h('div.row', btn, snd), h('p.muted.small', { style: { maxWidth: '34ch' } }, 'Cercul se umple cât inspiri și se golește cât sufli. Dacă amețești, oprește-te și respiră normal.')))));
    mark();
  }
  function longTone(el, ms) {
    let snd = null, t0 = 0, timer = 0, best = store('long', 0);
    const out = h('b.num.euf-big', '0,0 s'), rec = h('span.num', best ? best.toFixed(1).replace('.', ',') + ' s' : '–');
    const mk = (m) => holdBtn('Ține ' + full(m), () => { snd = voice(m); t0 = performance.now(); timer = setInterval(() => { out.textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100); },
      () => { clearInterval(timer); if (snd) { snd.stop(); snd = null; const s = (performance.now() - t0) / 1000; if (s > best) { best = Math.round(s * 10) / 10; save('long', best); rec.textContent = best.toFixed(1).replace('.', ',') + ' s'; } } }, '.primary');
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Notă lungă'), h('p.muted.small', 'Inspiră adânc, apoi ține butonul apăsat exact cât suflă tu în instrument (sau pe muștiuc). Țintă: 8 secunde cu sunet egal.'),
      h('div.row', { style: { gap: '18px' } }, out, h('span.muted.small', 'Record: ', rec)), h('div.row', ms.map(mk))));
  }

  /* ---------- antrenament ---------- */
  function scoreBar(key) {
    let ok = 0, tot = 0, streak = 0, best = store(key, 0);
    const a = h('span.num', '0 / 0'), b = h('span.num', '0'), c = h('span.num', String(best));
    return { el: h('div.euf-score.small', h('span', 'Corecte: ', a), h('span', 'Serie: ', b), h('span', 'Record serie: ', c)),
      add(good) { tot++; if (good) { ok++; streak++; if (streak > best) { best = streak; save(key, best); } } else streak = 0; a.textContent = ok + ' / ' + tot; b.textContent = String(streak); c.textContent = String(best); } };
  }
  const POOLS = [
    { l: 'Primele 5 note', ms: [46, 48, 50, 51, 53] },
    { l: 'Gama Si♭ major', ms: [46, 48, 50, 51, 53, 55, 57, 58] },
    { l: 'Mi2 – Si♭3, cromatic', ms: Array.from({ length: 19 }, (_, i) => 40 + i) },
    { l: 'Tot registrul (Mi2 – Si♭4)', ms: Array.from({ length: 31 }, (_, i) => 40 + i) },
  ];
  function valveQuiz(el) {
    let pool = store('quiz.pool', 1), q = 46, v = [0, 0, 0], done = false;
    const sc = scoreBar('quiz.best'), big = h('div.euf-big', ''), staffBox = h('div'), fb = h('div.euf-fb', { 'aria-live': 'polite' });
    const ps = [0, 1, 2].map((i) => { const p = piston(i); p.addEventListener('click', () => { if (done) return; v[i] = v[i] ? 0 : 1; p.setAttribute('aria-pressed', v[i] ? 'true' : 'false'); }); return p; });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => (done ? next() : check()) }, 'Verifică');
    function next() {
      const ms = POOLS[pool].ms; let n; do { n = ms[Math.floor(Math.random() * ms.length)]; } while (n === q && ms.length > 1);
      q = n; v = [0, 0, 0]; done = false; ps.forEach((p) => p.setAttribute('aria-pressed', 'false'));
      big.textContent = full(q); staffBox.replaceChildren(staff([{ m: q, d: 4 }], { dx: 64, range: [34, 72] }).el);
      fb.textContent = 'Apasă pistoanele potrivite (niciunul = 0), apoi „Verifică”.'; fb.className = 'euf-fb muted'; btn.textContent = 'Verifică';
    }
    function check() {
      const p = fing(q), good = valid(q, v), main = fl(v) === fl(p.v); done = true; sc.add(good);
      if (good) { voice(q, { dur: 0.9 }); fb.textContent = main ? 'Corect: ' + ro(q) + ' = ' + fl(p.v) + '.' : 'Merge și așa (digitație alternativă), dar cea obișnuită este ' + fl(p.v) + '.'; fb.className = 'euf-fb good'; }
      else { fb.textContent = 'Nu. ' + ro(q) + ' se ia cu ' + fl(p.v) + ' (armonica ' + PARTIAL[p.h] + ', ' + ro(OPEN[p.h]) + ' coborât cu ' + drop(p.v) + ' semitonuri).'; fb.className = 'euf-fb bad'; ps.forEach((x, i) => x.setAttribute('aria-pressed', p.v[i] ? 'true' : 'false')); }
      btn.textContent = 'Următoarea notă';
    }
    const sel = h('select', { 'aria-label': 'Note', onchange: () => { pool = +sel.value; save('quiz.pool', pool); next(); } }, POOLS.map((x, i) => h('option', { value: i, selected: i === pool }, x.l)));
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, h('div.col', { style: { gap: '4px' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Ce pistoane pentru…'), big), h('label.field', 'Note', sel)),
      h('div.row', { style: { gap: '20px', justifyContent: 'center' } }, staffBox, h('div.euf-pistons', ps)),
      fb, h('div.row', btn, h('button.btn', { type: 'button', onclick: () => voice(q, { dur: 0.9 }) }, 'Ascultă nota')), sc.el));
    next();
  }
  const SCALE_PC = [10, 0, 2, 3, 5, 7, 9];
  const READ = [
    { l: 'Pe portativ (Sol2 – La3)', lo: 43, hi: 57 },
    { l: 'Deasupra portativului (Si♭3 – Si♭4)', lo: 58, hi: 70 },
    { l: 'Tot (Mi2 – Si♭4)', lo: 40, hi: 70 },
  ];
  function readQuiz(el) {
    let lv = store('read.lv', 0), q = 0, missed = false;
    const sc = scoreBar('read.best'), staffBox = h('div', { style: { display: 'flex', justifyContent: 'center' } }), fb = h('div.euf-fb.muted', { 'aria-live': 'polite' }, 'Ce notă este? Armura gamei Si♭ major: Si și Mi sunt bemol.');
    const ans = h('div.euf-ans', SCALE_PC.map((pc) => h('button.btn', { type: 'button', onclick: (e) => pick(pc, e.currentTarget) }, RO[pc])));
    function next() {
      const ms = []; for (let m = READ[lv].lo; m <= READ[lv].hi; m++) if (SCALE_PC.includes(m % 12)) ms.push(m);
      let n; do { n = ms[Math.floor(Math.random() * ms.length)]; } while (n === q);
      q = n; missed = false; [...ans.children].forEach((b) => b.classList.remove('bad'));
      staffBox.replaceChildren(staff([{ m: q, d: 4 }], { dx: 70, range: [36, 72] }).el);
    }
    function pick(pc, b) {
      if (pc === q % 12) { voice(q, { dur: 0.7 }); sc.add(!missed); const f = fing(q); fb.textContent = 'Corect: ' + full(q) + ', pistoane ' + fl(f.v) + '. Următoarea!'; fb.className = 'euf-fb good'; next(); }
      else { missed = true; b.classList.add('bad'); fb.textContent = 'Nu e ' + RO[pc] + '. Numără de la o linie cunoscută: prima linie de jos e Sol2, linia cu cele două puncte e Fa3.'; fb.className = 'euf-fb bad'; }
    }
    const sel = h('select', { 'aria-label': 'Registru', onchange: () => { lv = +sel.value; save('read.lv', lv); next(); } }, READ.map((x, i) => h('option', { value: i, selected: i === lv }, x.l)));
    el.append(h('div.stage', h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, h('span.eyebrow', { style: { color: '#e0a443' } }, 'Citire în cheia Fa'), h('label.field', 'Registru', sel)), staffBox, fb, ans, sc.el));
    next();
  }

  /* ---------- articulații (ureche) ---------- */
  const ARTS = [
    { id: 'legato', l: 'Legato', d: 'notele curg una în alta, cu un singur atac la început sau cu atacuri foarte moi',
      play(ms, t0, st) { ms.forEach((m, i) => voice(m, { when: t0 + i * st, dur: st * 1.02, attack: 0.07, release: 0.1, gain: 0.3 })); } },
    { id: 'staccato', l: 'Staccato', d: 'note scurte, separate de liniște, cu atac clar',
      play(ms, t0, st) { ms.forEach((m, i) => voice(m, { when: t0 + i * st, dur: st * 0.3, attack: 0.012, release: 0.05, gain: 0.34 })); } },
    { id: 'tenuto', l: 'Tenuto', d: 'note ținute pe toată durata, cu atac moale, dar despărțite ușor',
      play(ms, t0, st) { ms.forEach((m, i) => voice(m, { when: t0 + i * st, dur: st * 0.9, attack: 0.03, release: 0.05, gain: 0.3 })); } },
    { id: 'accent', l: 'Accent', d: 'prima notă mai apăsată, restul moi',
      play(ms, t0, st) { ms.forEach((m, i) => voice(m, { when: t0 + i * st, dur: st * 0.85, attack: i ? 0.05 : 0.01, release: 0.06, gain: i ? 0.2 : 0.42 })); } },
  ];
  function artQuiz(el) {
    let q = null, tries = 0, base = 46;
    const sc = scoreBar('art.best'), fb = h('div.euf-fb.muted', { 'aria-live': 'polite' }, 'Ascultă și alege ce articulație auzi.');
    const motif = () => { const b = 46 + Math.floor(Math.random() * 5); return [b, b + 2, b + 4, b + 2]; };
    let ms = motif();
    const hear = () => { if (!q) next(); A.ctx(); q.play(ms, A.now() + 0.05, 0.4); };
    const ans = h('div.euf-ans', ARTS.map((a) => h('button.btn', { type: 'button', onclick: (e) => pick(a, e.currentTarget) }, a.l)));
    function next() { const old = q; do { q = ARTS[Math.floor(Math.random() * ARTS.length)]; } while (q === old); ms = motif(); tries = 0; [...ans.children].forEach((b) => b.classList.remove('bad')); }
    function pick(a, b) {
      if (!q) next();
      if (a === q) { sc.add(tries === 0); fb.textContent = 'Corect: ' + a.l + ' – ' + a.d + '.'; fb.className = 'euf-fb good'; next(); }
      else { tries++; b.classList.add('bad'); fb.textContent = 'Nu e ' + a.l + '. Mai ascultă o dată.'; fb.className = 'euf-fb bad'; }
    }
    next();
    el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Ce articulație auzi?'),
      h('p.muted.small', 'Patru note, aceeași melodie, felul de a le lega sau despărți se schimbă. Ascultă de câte ori vrei.'),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: hear }, 'Ascultă motivul')), ans, fb, sc.el));
  }

  /* ---------- lecții ---------- */
  const BB5 = [46, 48, 50, 51, 53], SCALE = [46, 48, 50, 51, 53, 55, 57, 58];
  const fingTable = (ms) => '<table><tr><th>Nota</th><th>Pistoane</th><th>De unde vine</th></tr>' + ms.map((m) => { const f = fing(m); return `<tr><td><strong>${ro(m)}</strong> (${en(m)})</td><td>${fl(f.v)}</td><td>${drop(f.v) ? ro(OPEN[f.h]) + ' coborât cu ' + drop(f.v) + (drop(f.v) === 1 ? ' semiton' : ' semitonuri') : 'notă deschisă (armonica ' + PARTIAL[f.h] + ')'}</td></tr>`; }).join('') + '</table>';
  const ODA1 = N([50, 50, 51, 53, 53, 51, 50, 48, 46, 46, 48, 50, [50, 1.5], [48, 0.5], [48, 2]]);
  const ODA2 = N([50, 50, 51, 53, 53, 51, 50, 48, 46, 46, 48, 50, [48, 1.5], [46, 0.5], [46, 2]]);
  const TW1 = N([46, 46, 53, 53, 55, 55, [53, 2], 51, 51, 50, 50, 48, 48, [46, 2]]);
  const TW2 = N([53, 53, 51, 51, 50, 50, [48, 2]]);
  const CLAIR = N([46, 46, 46, 48, [50, 2], [48, 2], 46, 50, 48, 48, [46, 4]]);

  const lessons = [
    { id: 'instrumentul', title: 'Eufoniul: vocea caldă a alămurilor', level: 1, minutes: 6,
      html: `<p>Eufoniul este un instrument de alamă cu tubul <strong>conic</strong>: se lărgește treptat de la muștiuc spre pavilion. Din cauza asta sunetul lui este mai moale, mai rotund și mai „cântat” decât al instrumentelor cu tub mai cilindric. Numele vine din greaca veche (<em>euphonos</em>, „cu sunet plăcut”).</p>
<p>Este instrumentul „tenor-bariton” al alămurilor: cântă linii melodice largi, solouri, contramelodii și întărește armonia între trompete și tubă. Îl găsești în fanfare, în brass band-uri și în orchestre de suflători; în orchestra simfonică apare rar, pentru solouri precum cele din unele partituri din secolul al XX-lea.</p>
<ul><li><strong>Muștiucul</strong> – în el vibrează buzele; este mai mare decât la trompetă sau trombon.</li><li><strong>Pistoanele</strong> – de obicei trei pe verticală, plus uneori al patrulea (lateral sau tot pe verticală), care lungesc tubul și coboară sunetul.</li><li><strong>Culisele de acord</strong> – țevi mobile pentru a corecta intonația.</li><li><strong>Pavilionul</strong> – pâlnia, de obicei îndreptată în sus.</li><li><strong>Cheia de apă</strong> – golește condensul.</li></ul>
<p>În acest curs folosim eufoniul în Si♭ cu trei pistoane; al patrulea apare ca opțiune. Denumirile diferă de la o țară la alta: în unele fanfare i se spune și „bariton” sau „tenor”, deși instrumentele nu sunt identice (baritonul are tubul mai puțin conic).</p>
<p class="note">Aici notele se scriu în <strong>cheia Fa, la înălțimea reală</strong> (partitură „de concert”). În brass band-urile britanice există și partituri în cheia Sol, transpuse în Si♭: acelea sunt un capitol separat, de făcut cu profesorul.</p>`,
      demo(el) {
        const ch = [58, 62, 65];
        el.append(h('div.card', h('h3', 'Ascultă registrul'), h('p.muted.small', 'Un acord de Si♭ major cântat de alămuri, apoi eufoniul care cântă dedesubt, pe Si♭2 și Fa3.'),
          h('div.row', h('button.btn', { type: 'button', onclick: () => brass(ch, { dur: 1.6, gain: 0.09 }) }, 'Acord fără eufoniu'),
            h('button.btn.primary', { type: 'button', onclick: () => { brass(ch, { dur: 1.6, gain: 0.09 }); voice(46, { dur: 1.6 }); voice(53, { dur: 1.6, gain: 0.2 }); } }, 'Același acord cu eufoniu')),
          h('p.muted.small', 'Întinderea de bază și notele extreme:'),
          h('div.row', [[46, 'Si♭2 – nota de bază'], [53, 'Fa3'], [58, 'Si♭3'], [65, 'Fa4 – registrul înalt'], [34, 'Si♭1 – nota pedală']].map(([m, l]) => h('button.btn', { type: 'button', onclick: () => voice(m, { dur: 1.3 }) }, l)))));
      } },
    { id: 'tinerea', title: 'Cum ții eufoniul', level: 1, minutes: 6,
      html: `<p>Un eufoniu cântărește de obicei între 3 și 5 kg. Se cântă șezând, cu instrumentul sprijinit pe coapsă, sau în picioare, ținut cu mâna stângă. Regula de aur: <em>adu instrumentul la tine, nu te duce tu la instrument</em>.</p>
<ol><li>Așază-te pe partea din față a scaunului, cu spatele drept și tălpile pe podea.</li><li>Sprijină eufoniul pe coapsa dreaptă sau pe un suport; pavilionul stă în sus.</li><li>Ridică sau înclină instrumentul până ce muștiucul vine exact la buze, fără să cobori sau să ridici bărbia.</li><li>Mâna stângă cuprinde instrumentul, de obicei pe țevile din partea de jos, și îl echilibrează. Dacă există piston 4, de obicei se apasă cu degetul mic al mâinii stângi sau al dreptei, după model.</li><li>Mâna dreaptă: degetul mare în inelul sau pe suport, arătătorul, mijlociul și inelarul <strong>arcuite</strong> pe pistoanele 1, 2 și 3.</li><li>Umerii jos, gâtul liber, pieptul deschis.</li></ol>
<p class="note">Nu apăsa muștiucul pe buze ca să „iasă” nota: sunetul vine din aer. Apăsarea oprește vibrația și obosește repede.</p>`,
      demo(el) {
        const items = ['Stau drept, pe marginea scaunului, cu tălpile pe podea', 'Instrumentul stă pe coapsă sau pe suport, nu atârnă', 'Muștiucul vine la buze fără să-mi mișc capul', 'Mâna stângă ține instrumentul în echilibru', 'Degetele mâinii drepte sunt arcuite pe pistoane', 'Umerii sunt coborâți și relaxați'];
        const cnt = h('strong.num', '0'); let n = 0;
        el.append(h('div.card', h('h3', 'Verificare înainte de prima notă'), items.map((t) => { const b = h('button.btn.euf-check', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); n += on ? 1 : -1; cnt.textContent = String(n); } }, t); return b; }),
          h('p.small', cnt, ' din ' + items.length + ' puncte bifate. Reia lista de fiecare dată când te așezi la instrument.')));
      } },
    { id: 'respiratia', title: 'Respirația: aer cald și mult', level: 1, minutes: 10,
      html: `<p>Tubul eufoniului e lat și lung, deci consumă mult aer. Aerul trebuie să fie <strong>lent, dar gros</strong>, nu rapid și subțire.</p>
<ul><li><strong>Inspiră pe gură</strong>, cu gura în forma silabei „ho”, fără zgomot, ca la un căscat.</li><li>Aerul coboară: se lărgesc întâi burta și coastele de jos, apoi pieptul. <strong>Umerii nu urcă.</strong></li><li><strong>Expiră aer cald</strong>, ca atunci când aburești un geam: „hoooo”.</li><li>Inspirul și expirul sunt o singură mișcare: nu ține aerul blocat înainte de notă.</li></ul>
<p>Exersează fără instrument, cu cronometrul de mai jos. Începe cu 4 – 4, apoi lungește expirul la 8 și 12 secunde. La final scurtează inspirul la 2 și la 1 secundă: așa respiri între frazele unei melodii.</p>
<p class="note">Cinci–șase cicluri sunt de ajuns la început. Dacă amețești, oprește-te și respiră normal.</p>`,
      demo(el) { breathWidget(el); } },
    { id: 'buzz', title: 'Buzz-ul: buze relaxate care vibrează', level: 1, minutes: 8,
      html: `<p>Sunetul îl fac buzele tale, care vibrează în muștiuc; instrumentul doar îl amplifică. Vibrația se numește <strong>buzz</strong>.</p>
<ol><li>Umezește buzele și apropie-le ca la litera „m”.</li><li>Ține colțurile gurii ferme (nu zâmbi, nu umfla obrajii), dar lasă <strong>mijlocul buzelor moale</strong>.</li><li>Suflă aer cald printre ele: buzele fâlfâie, ca atunci când imiți un motor.</li><li>Pune muștiucul pe centrul gurii, aproximativ jumătate pe buza de sus și jumătate pe cea de jos, și repetă.</li></ol>
<p>Dacă sunetul e subțire sau nu pornește, de obicei buzele sunt prea strânse ori aerul e prea puțin. Lasă falca să coboare, ca și cum ai spune „oh”.</p>
<p><strong>Exerciții pe muștiuc</strong> (2–3 minute pe zi): un buzz drept, ținut 4–6 secunde; apoi „sirena” – aluneci încet în sus și în jos, fără întreruperi.</p>`,
      demo(el) {
        let t1 = 0;
        const bz = (f, dur) => A.tone(f, { type: 'sawtooth', cutoff: 1900, q: 2, attack: 0.05, release: 0.12, gain: 0.13, dur });
        el.append(h('div.card', h('h3', 'Cum sună buzz-ul pe muștiuc'), h('p.muted.small', 'Fără instrument sunetul e bâzâit și subțire – e normal. Imită ce auzi.'),
          h('div.row', h('button.btn', { type: 'button', onclick: () => bz(M.freq(53), 2.5) }, 'Buzz drept (Fa3)'),
            h('button.btn', { type: 'button', onclick: () => { clearTimeout(t1); const s = bz(M.freq(53), 4); s.setFreq(M.freq(60), 0.45); t1 = setTimeout(() => s.setFreq(M.freq(48), 0.5), 1700); S.onLeave(() => clearTimeout(t1)); } }, 'Sirenă sus – jos'),
            h('button.btn.primary', { type: 'button', onclick: () => voice(53, { dur: 2.5 }) }, 'Același Fa3 în eufoniu'))));
      } },
    { id: 'prima-nota', title: 'Prima notă: Si♭2 și Fa3', level: 1, minutes: 10,
      html: `<p>Fără niciun piston apăsat, eufoniul poate scoate mai multe sunete, în funcție de buze și de aer. Cele două cu care pornește aproape orice începător sunt <strong>Si♭2</strong> (B♭2) și, mai sus, <strong>Fa3</strong> (F3). Oricare iese prima este bună.</p>
<ul><li>Inspiră amplu, „ho”, și suflă aer cald în instrument – fără limbă deocamdată, doar „hooo”.</li><li>Dacă a ieșit <strong>Fa3</strong> și vrei Si♭2: coboară falca, relaxează mijlocul buzelor, trimite aer mai lent și mai mult. Gândește „oh”.</li><li>Dacă a ieșit <strong>Si♭2</strong> și vrei Fa3: apropie puțin buzele și grăbește aerul. Gândește „uh”. Nu apăsa muștiucul.</li></ul>
<p>Pe portativ, în cheia Fa, Si♭2 stă pe a doua linie (cu un bemol în față), iar Fa3 pe a patra linie, între cele două puncte ale cheii.</p>
<p><strong>Exercițiu:</strong> note lungi. Ține fiecare notă 4 timpi, apoi 6, apoi 8, cu sunet egal de la început până la sfârșit. Pauză cât a durat nota.</p>`,
      demo(el) {
        el.append(h('div.card', h('h3', 'Cele două note fără pistoane'), staff([{ m: 53, d: 4, label: 'Fa3', sub: '0' }, { m: 46, d: 4, label: 'Si♭2', sub: '0' }], { dx: 70, onNote: (i) => voice([53, 46][i], { dur: 1.5 }) }).el, h('p.muted.small', 'Apasă pe note ca să le auzi, apoi cântă împreună cu sunetul ținut de mai jos.')));
        longTone(el, [53, 46]);
      } },
    { id: 'pistoanele', title: 'Pistoanele', level: 1, minutes: 8,
      html: `<p>Fiecare piston apăsat trimite aerul printr-o țeavă în plus. Tubul devine mai lung, deci sunetul coboară:</p>
<table><tr><th>Piston</th><th>Coboară cu</th></tr><tr><td>2 (mijlociul)</td><td>1 semiton</td></tr><tr><td>1 (arătătorul)</td><td>2 semitonuri (un ton)</td></tr><tr><td>3 (inelarul)</td><td>3 semitonuri</td></tr><tr><td>4 (opțional)</td><td>5 semitonuri (o cvartă)</td></tr></table>
<p>Combinate, pistoanele se adună: <strong>2</strong> = −1, <strong>1</strong> = −2, <strong>1-2</strong> = −3, <strong>2-3</strong> = −4, <strong>1-3</strong> = −5, <strong>1-2-3</strong> = −6 semitonuri. Pornind de la Fa3 deschis, cu aceleași buze, obții astfel Mi3, Mi♭3, Re3, Re♭3, Do3 și Si2.</p>
<ul><li>Apasă pistonul <strong>până la capăt</strong> și repede; unul apăsat pe jumătate dă un sunet înfundat.</li><li>Degetele rămân pe pistoane și când nu apasă.</li><li>Combinațiile cu pistonul 3 (1-3, 2-3, 1-2-3) sună puțin prea sus; cu timpul le corectezi cu culisele de acord sau din buze.</li></ul>
<p class="note">Pistonul 4 (opțional) coboară cu 5 semitonuri și înlocuiește combinația 1-3 (4 în loc de 1-3) cu o intonație mai bună. Mai multe despre el în lecția „Pistonul 4 și registrul grav”.</p>`,
      demo(el) { el.append(h('p.small.muted', 'Ține „Suflă” apăsat și schimbă pistoanele: armonica rămâne aceeași, sunetul coboară. De la tastatură: 1, 2, 3 (și 4, dacă îl activezi) = pistoane, spațiu = suflu.')); playWidget(el, { compact: true, h: 2 }); } },
    { id: 'cinci-note', title: 'Primele cinci note: Si♭ – Do – Re – Mi♭ – Fa', level: 1, minutes: 12,
      html: `<p>Între Si♭2 și Fa3 încap primele cinci trepte ale gamei Si♭ major. Do, Re și Mi♭ se iau toate „din” Fa3: aceleași buze ca pentru Fa, iar pistoanele coboară sunetul.</p>${fingTable(BB5)}
<p>Atenție la saltul dintre <strong>Si♭2 (0)</strong> și <strong>Do3 (1-3)</strong>: se schimbă și pistoanele, și armonica – buzele trec din poziția de „Si♭” în cea de „Fa”. Exersează-l separat, rar.</p>
<p><strong>Cum exersezi:</strong> întâi spune numele notelor și apasă pistoanele fără să sufli. Apoi cântă fiecare notă câte 4 timpi. Abia la urmă leagă-le în tempo.</p>`,
      demo(el) {
        seqWidget(el, { bpm: 66, variants: [
          { label: 'Note lungi', notes: N(BB5, 2), bar: 4 },
          { label: 'Urcare și coborâre', notes: N([46, 48, 50, 51, 53, 51, 50, 48, [46, 4]]), bar: 4 },
          { label: 'Pași și întoarceri', notes: N([46, 48, 46, 48, 50, 48, 50, 51, 50, 51, 53, 51, [53, 2], [46, 2]]), bar: 4 },
        ] });
      } },
    { id: 'articulatii', title: 'Articulații: atac, legato, staccato, accent', level: 2, minutes: 12,
      html: `<p>Articulația spune <em>cum</em> începe, se leagă și se termină o notă. La alămuri o faci cu limba și cu aerul.</p>
<ul><li><strong>Atacul cu limba:</strong> vârful limbii atinge ușor locul unde dinții de sus întâlnesc gingia, apoi se retrage – ca la silaba <strong>„do”</strong> (moale) sau <strong>„to”</strong> (mai clar). Limba nu lovește, doar <em>eliberează</em> aerul pregătit în spatele ei. La eufoniu vocala rămâne „o”: gura largă.</li><li><strong>Legato</strong> (arc deasupra notelor): notele se leagă, aerul curge fără oprire. Între armonici diferite pornești fiecare notă cu o silabă foarte moale („du”, „lu”); în aceeași armonică schimbi doar pistonul.</li><li><strong>Staccato</strong> (punct): notă scurtă, urmată de liniște. Se termină oprind aerul, nu cu limba.</li><li><strong>Tenuto</strong> (linie): notă ținută plin, cu atac moale.</li><li><strong>Accent</strong> (&gt;): atac mai puternic, urmat imediat de o notă mai moale.</li></ul>
<p>Eufoniul răspunde puțin mai lent decât trompeta: începe nota cu aerul <em>gata</em> în gură și atacă exact pe timp.</p>
<p><strong>Exercițiu:</strong> pe Fa3, cu metronomul: o notă întreagă, două doimi, patru pătrimi, opt optimi – toate la fel de pline. Apoi compară cele cinci note atacate și legate. Antrenează urechea în tabul „Antrenament” → „Articulații”.</p>`,
      demo(el) {
        const F = 53;
        seqWidget(el, { bpm: 72, click: true, variants: [
          { label: 'Întreagă → optimi', notes: N([[F, 4], [F, 2], [F, 2], F, F, F, F, [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 0.5], [F, 4]]), bar: 4 },
          { label: 'Cinci note, atacate', notes: N([46, 48, 50, 51, 53, 51, 50, 48, [46, 4]]), bar: 4 },
          { label: 'Cinci note, legato', notes: N([46, 48, 50, 51, 53, 51, 50, 48, [46, 4]]), bar: 4, legato: true },
          { label: 'Ritm de marș', notes: N([[F, 1], [F, 0.5], [F, 0.5], [F, 1], [F, 1], [46, 1], [46, 0.5], [46, 0.5], [46, 2]]), bar: 4 },
        ] });
      } },
    { id: 'gama', title: 'Gama Si♭ major, o octavă', level: 2, minutes: 12,
      html: `<p>Si♭ major este „gama de acasă” a eufoniului în Si♭. Are doi bemoli la armură: <strong>Si♭ și Mi♭</strong>.</p>${fingTable(SCALE)}
<p>Digitațiile, pe scurt: <strong>0, 1-3, 1-2, 1, 0, 1-2, 2, 0</strong>. Observă că Re3 și Sol3 au aceleași pistoane (1-2), la fel Si♭2, Fa3 și Si♭3 (0): diferă doar armonica, adică buzele și viteza aerului.</p>
<ul><li>Urcând, mărește treptat viteza aerului; nu strânge buzele și nu apăsa muștiucul.</li><li>Coborând, deschide gura și dă <em>mai mult</em> aer: notele grave se sting ușor dacă le lași fără suflu.</li><li>Respiră după patru note la început; ținta este toată gama, urcare și coborâre, pe o singură respirație.</li></ul>
<p>După ce gama merge, cânt-o în terțe și ca arpegiu (Si♭ – Re – Fa – Si♭).</p>`,
      demo(el) {
        seqWidget(el, { bpm: 72, variants: [
          { label: 'Urcare și coborâre', notes: N([46, 48, 50, 51, 53, 55, 57, 58, 58, 57, 55, 53, 51, 50, 48, 46]), bar: 4 },
          { label: 'În terțe', notes: N([46, 50, 48, 51, 50, 53, 51, 55, 53, 57, 55, 58, [58, 4]]), bar: 4 },
          { label: 'Arpegiu', notes: N([46, 50, 53, 58, 53, 50, [46, 2]]), bar: 4 },
        ] });
      } },
    { id: 'cheia-fa', title: 'Citirea în cheia Fa', level: 2, minutes: 12,
      html: `<p>Cheia Fa are două puncte care încadrează <strong>linia a patra</strong>: pe ea stă nota Fa (Fa3). De acolo numeri restul.</p>
<ul><li><strong>Liniile</strong>, de jos în sus: Sol2 – Si2 – Re3 – Fa3 – La3.</li><li><strong>Spațiile</strong>, de jos în sus: La2 – Do3 – Mi3 – Sol3.</li></ul>
<p>Eufoniul cântă cea mai mare parte a timpului pe portativ și deasupra lui:</p>
<table><tr><th>Poziție</th><th>Nota</th></tr><tr><td>a doua linie</td><td>Si♭2 (cu bemol în față sau în armură)</td></tr><tr><td>a patra linie</td><td>Fa3</td></tr><tr><td>spațiul de deasupra portativului</td><td>Si♭3 (cu bemol)</td></tr><tr><td>prima linie suplimentară de sus</td><td>Do4</td></tr><tr><td>spațiul de deasupra ei</td><td>Re4</td></tr><tr><td>a doua linie suplimentară</td><td>Mi4 (Mi♭4 cu bemol)</td></tr></table>
<p>Nu număra de fiecare dată de la portativ. Învață trei <strong>repere</strong>: Si♭2 (a doua linie), Fa3 (linia dintre cele două puncte) și Si♭3 (lipit deasupra portativului). Celelalte sunt la un pas de ele.</p>
<p>Armura gamei Si♭ major – doi bemoli – se scrie o singură dată, la începutul portativului: Si♭ și Mi♭ rămân bemol în orice octavă.</p>`,
      demo(el) {
        const ms = []; for (let m = 43; m <= 70; m++) if (SCALE_PC.includes(m % 12)) ms.push(m);
        let hide = false; const box = h('div'), out = h('div.row', { style: { minHeight: '28px' } }, h('span.muted.small', 'Apasă pe o notă.'));
        const draw = () => { const st = staff(ms.map((m) => ({ m, d: 4, label: hide ? '' : RO[m % 12], sub: hide ? '' : fl(fing(m).v) })), { dx: 40, onNote: (i) => { voice(ms[i], { dur: 0.8 }); st.hl(i); out.replaceChildren(h('strong', full(ms[i])), dots(fing(ms[i]).v), h('span.small', 'pistoane ' + fl(fing(ms[i]).v))); } }); box.replaceChildren(st.el); };
        const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hide = !hide; b.setAttribute('aria-pressed', String(hide)); draw(); } }, 'Ascunde numele (testează-te)');
        el.append(h('div.card', h('h3', 'Notele gamei Si♭ major, de la Sol2 la Si♭4'), box, out, h('div.row', b), h('p.muted.small', 'Pentru exerciții cu scor, deschide tabul „Antrenament” → „Cheia Fa”.')));
        draw();
      } },
    { id: 'piesa', title: 'Prima piesă: „Odă bucuriei”', level: 2, minutes: 15,
      html: `<p>Tema „Odei bucuriei” din Simfonia a IX-a de Ludwig van Beethoven (1824, domeniu public) încape exact în cele cinci note pe care le știi: Si♭2, Do3, Re3, Mi♭3 și Fa3. O cântăm în Si♭ major, în măsura de 4/4.</p>
<p>Melodia are două fraze aproape identice, de câte patru măsuri. Diferă doar ultima: prima frază se oprește pe <strong>Do</strong> (întrebare), a doua pe <strong>Si♭</strong> (răspuns). În ultima măsură a fiecărei fraze apare ritmul <em>pătrime cu punct – optime – doime</em>: numără „unu – (doi) și – trei – patru”.</p>
<ol><li>Citește notele cu voce tare, în ritm, apăsând pistoanele: Re Re Mi♭ Fa | Fa Mi♭ Re Do | Si♭ Si♭ Do Re | Re – Do Do.</li><li>Cântă fraza 1 rar (60 BPM), respirând după măsura a doua.</li><li>Adaugă fraza 2, apoi cântă totul, cu o respirație la mijlocul fiecărei fraze.</li><li>Urcă tempoul treptat până la 100 BPM, păstrând sunetul plin.</li></ol>
<p class="note">Atacă moale („do”), leagă notele între ele și gândește fraze lungi: eufoniul este un instrument care <em>cântă</em>. Mai multe piese găsești în tabul „Piese”.</p>`,
      demo(el) {
        seqWidget(el, { bpm: 76, variants: [{ label: 'Fraza 1', notes: ODA1, bar: 4 }, { label: 'Fraza 2', notes: ODA2, bar: 4 }, { label: 'Toată tema', notes: ODA1.concat(ODA2), bar: 4 }], note: 'L. van Beethoven – tema din finalul Simfoniei a IX-a, transpusă în Si♭ major pentru eufoniu.' });
      } },
    { id: 'pistonul-4', title: 'Pistonul 4 și registrul grav', level: 3, minutes: 10,
      html: `<p>Multe eufoniuri au <strong>al patrulea piston</strong>, care coboară sunetul cu 5 semitonuri (o cvartă perfectă, cât 1-3 la un loc, dar mai exact). Cu el:</p>
<ul><li><strong>4</strong> în loc de 1-3 (de exemplu Do3) și <strong>2-4</strong> în loc de 1-2-3 (Mi2, Si2): intonație mai curată.</li><li>Se acoperă golul dintre Mi2 și nota pedală Si♭1: <strong>1-4</strong> = Mi♭2, <strong>3-4</strong> = Re2, <strong>2-3-4</strong> = Re♭2, <strong>1-3-4</strong> = Do2, <strong>1-2-3-4</strong> = Si1 (iar Si♭1 este nota pedală).</li></ul>
<p class="note"><strong>Simplificare:</strong> digitațiile cu piston 4 din acest curs sunt calculate teoretic, adunând semitonurile. La un eufoniu <em>fără</em> sistem compensator, combinațiile cu 4 pentru notele grave sună prea sus și se corectează din buze și culise; multe instrumente au sistem compensator (țevi suplimentare) care repară această problemă. Cu profesorul, verifică digitațiile exacte ale instrumentului tău.</p>
<p>Notele pedală (armonica 1: Si♭1 și cele de sub ea, cu pistoane) se produc cu buzele foarte relaxate și mult aer. Sunetul lor este plin, dar lipsit de „miez”: se exersează separat, la sfârșitul sesiunii.</p>`,
      demo(el) {
        el.append(h('p.small.muted', 'Activează „Piston 4 (opțional)” și apasă pe notele rapide din tabul „Cântă”, ca să vezi digitațiile cu patru pistoane.'));
        const rows = [40, 39, 38, 37, 36, 35].map((m) => { const f = fing4(m); return h('tr', h('td', full(m)), h('td', dots(f.v), ' ', h('span.num', fl(f.v))), h('td', h('button.btn', { type: 'button', onclick: () => voice(m, { dur: 1 }) }, 'Ascultă'))); });
        el.append(h('div.card', h('h3', 'Golul dintre Mi2 și Si♭1, cu piston 4'), h('div.scroll-x', h('table.euf-table', h('thead', h('tr', h('th', 'Nota'), h('th', 'Pistoane'), h('th', ''))), h('tbody', rows))), h('p.muted.small', 'Calcul teoretic, de la Si♭2 coborât cu 6–11 semitonuri.')));
      } },
    { id: 'flexibilitate', title: 'Flexibilitate: legături de buze și registrul înalt', level: 3, minutes: 12,
      html: `<p>Cu aceleași pistoane, eufoniul dă un șir de note – <strong>seria armonicelor</strong>. Fără pistoane: Si♭2 – Fa3 – Si♭3 – Re4 – Fa4 – Si♭4 (și, cu buzele foarte relaxate, Si♭1 ca notă pedală). Trecerea de la una la alta, fără limbă și fără să schimbi pistoanele, se numește <strong>legătură de buze</strong> și este exercițiul zilnic al oricărui alămist.</p>
<ul><li>Urci <strong>grăbind aerul</strong> și ridicând ușor limba în gură („o” → „e”); cobori încetinind aerul și deschizând gura.</li><li>Colțurile gurii rămân ferme, muștiucul nu apasă mai tare când urci.</li><li>Aerul nu se oprește între note: e o singură suflare, ca un glissando cu „trepte”.</li></ul>
<p>Repetă același desen pe cele șapte poziții, coborând câte un semiton: <strong>0, 2, 1, 1-2, 2-3, 1-3, 1-2-3</strong>. Așa îți întărești buzele pe toate lungimile de tub.</p>
<p>Registrul înalt (peste Si♭3) vine din aceste exerciții, nu din forță. Digitații: Do4 = 1, Re4 = 0, Mi♭4 = 1, Fa4 = 0. Armonica a 5-a (Re4) sună de la natură puțin jos: corecteaz-o din buze.</p>
<p class="note">Armonica a 7-a (între Fa4 și Si♭4) este mult prea joasă și nu se folosește – de aceea lipsește din tabele.</p>`,
      demo(el) {
        const mk = (d, top) => { const s = OPEN.slice(1, top).map((o) => o - d); return N(s.concat(s.slice(0, -1).reverse()).map((m, i, arr) => (i === arr.length - 1 ? [m, 2] : m))); };
        seqWidget(el, { bpm: 66, variants: COMBOS.map((v, d) => ({ label: fl(v), notes: mk(d, 5), legato: true })).concat([{ label: '0, până la Fa4', notes: mk(0, 6), legato: true }]), note: 'Fiecare buton este o combinație de pistoane; toate notele dintr-un exercițiu se cântă fără să miști degetele.' });
      } },
    { id: 'frazare', title: 'Cântat expresiv: frazare și solo', level: 3, minutes: 12,
      html: `<p>Eufoniul este un instrument-cantabil: cel mai bun lucru pe care îl poți face este să-l faci să <em>cânte</em> ca o voce.</p>
<ul><li><strong>Frază:</strong> o idee muzicală, ca o propoziție. Găsește începutul și sfârșitul ei, respiră <em>doar</em> între fraze, nu în mijloc.</li><li><strong>Direcție:</strong> notele urcă spre un punct culminant și coboară după el; dă mai mult aer și intensitate spre vârf, mai puțin la final.</li><li><strong>Dinamici:</strong> piano (încet) și forte (tare) se fac cu aerul, nu cu apăsarea muștiucului. Crescendo = mai mult aer, treptat.</li><li><strong>Vibrato:</strong> mic, lent și natural; se învață mai târziu și cu profesorul. Nu îl pune pe orice notă.</li><li><strong>Intonația:</strong> eufoniul are tendința de a suna sus pe notele cu pistonul 3; ascultă mereu și corectează.</li></ul>
<p>Cântă „Au clair de la lune” (din tabul „Piese”) de trei ori: o dată ca un cântec de leagăn (piano, legato), o dată ca un marș (staccato), o dată ca o arie de operă (cu crescendo spre mijloc). Aceeași melodie, trei caractere.</p>`,
      demo(el) {
        seqWidget(el, { bpm: 66, variants: [{ label: 'Legato, încet', notes: CLAIR, bar: 4, legato: true }, { label: 'Staccato', notes: CLAIR, bar: 4 }], note: 'Melodie populară franceză, domeniu public. Încearcă să o cânți cu trei expresii diferite.' });
      } },
  ];

  /* ---------- taburi ---------- */
  function tabPlay(el) {
    const w = playWidget(el);
    const scale = [46, 48, 50, 51, 53, 55, 57, 58, 60, 62, 63, 65];
    el.append(h('div.card', h('h3', 'Note rapide'), h('p.muted.small', 'Apasă pe o notă: pistoanele și armonica se așază singure, ca să vezi digitația, și nota se aude.'),
      h('div.row', scale.map((m) => h('button.btn', { type: 'button', onclick: () => { w.set(m); voice(m, { dur: 0.9 }); } }, ro(m))))),
    h('div.grid',
      h('div.card', h('h3', 'Cum se cântă aici'), h('p.small', 'Alege armonica (pe instrumentul adevărat o alegi din buze), apasă pistoanele și ține „Suflă”. Sunetul durează cât ții apăsat și se schimbă pe loc când miști pistoanele. Butonul „Piston 4” adaugă al patrulea piston.')),
      h('div.card', h('h3', 'De la tastatură'), h('p.small', h('kbd', '1'), ' ', h('kbd', '2'), ' ', h('kbd', '3'), ' ', h('kbd', '4'), ' – pistoanele (cât ții tasta) · ', h('kbd', 'Spațiu'), ' – suflu · ', h('kbd', '↑'), ' ', h('kbd', '↓'), ' – armonica.')),
      h('div.card', h('h3', 'Eufoniu în Si♭, sunet real'), h('p.small', 'Notele apar în cheia Fa exact la înălțimea la care sună. Cu trei pistoane, între Si♭1 (pedală) și Mi2 este un gol; îl umple pistonul al patrulea.'))));
  }
  function tabRef(el) {
    const rows = [];
    for (let m = 70; m >= 28; m--) {
      const f = fing(m), f4 = fing4(m), al = f ? alts(m).filter((a) => a.h <= 6).slice(0, 2) : [];
      rows.push(h('tr' + (SCALE_PC.includes(m % 12) ? '.euf-scale' : ''), h('td', ro(m), h('span.muted', ' ' + en(m))), h('td', f ? [dots(f.v), ' ', h('span.num', fl(f.v))] : h('span.muted', '–')), h('td.num', f ? String(PARTIAL[f.h]) : '–'),
        h('td.muted.num', f && f4 && fl(f4.v) !== fl(f.v) ? fl(f4.v) : (!f && f4 ? fl(f4.v) : '–')), h('td.muted.num', al.length ? al.map((a) => fl(a.v)).join(', ') : '–'), h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + ro(m), onclick: () => voice(m, { dur: 1 }) }, 'Ascultă'))));
    }
    const sbox = h('div'); let st = null;
    const sItems = SCALE.map((m) => ({ m, d: 1, label: RO[m % 12], sub: fl(fing(m).v) }));
    st = staff(sItems, { dx: 44, onNote: (i) => { voice(SCALE[i], { dur: 0.8 }); st.hl(i); } }); sbox.append(st.el);
    const series = h('div.euf-series', h('span.euf-hd', { style: { textAlign: 'left' } }, 'Pistoane'), PARTIAL.slice(1).map((p) => h('span.euf-hd', 'arm. ' + p)));
    COMBOS.forEach((v, d) => {
      const ms = OPEN.slice(1).map((o) => o - d);
      series.append(h('button.btn', { type: 'button', style: { textAlign: 'left', paddingLeft: '8px' }, 'aria-label': 'Ascultă seria ' + fl(v), onclick: () => playList(ms, 0.36) }, h('span.num', fl(v) + (d === 3 ? ' (3)' : '')), ' ▸'),
        ...ms.map((m) => h('button.btn', { type: 'button', onclick: () => voice(m, { dur: 0.9 }) }, ro(m))));
    });
    const scalesRows = [[10, 'Si♭ major'], [3, 'Mi♭ major'], [5, 'Fa major']].map(([pc, l]) => {
      const ms = []; let m = 46; while (m % 12 !== pc) m++; const iv = [0, 2, 4, 5, 7, 9, 11, 12]; iv.forEach((x) => ms.push(m + x));
      return h('div.card', h('h3', l), h('div.row', ms.map((x) => h('button.btn', { type: 'button', onclick: () => voice(x, { dur: 0.7 }) }, ro(x), h('small.muted', ' ' + fl(fing(x).v))))), h('div.row', h('button.btn', { type: 'button', onclick: () => playList(ms.concat(ms.slice(0, -1).reverse()), 0.38) }, 'Ascultă gama')));
    });
    el.append(
      h('div.card', h('h3', 'Gama Si♭ major'), h('p.muted.small', 'Digitații: 0, 1-3, 1-2, 1, 0, 1-2, 2, 0. Apasă pe note ca să le auzi.'), sbox,
        h('div.row', h('button.btn.primary', { type: 'button', onclick: () => playList(SCALE.concat(SCALE.slice(0, -1).reverse()), 0.4) }, 'Ascultă gama'), h('button.btn', { type: 'button', onclick: () => playList([46, 50, 53, 58, 53, 50, 46], 0.42) }, 'Arpegiu Si♭ – Re – Fa – Si♭'))),
      h('div.card', h('h3', 'Alte game'), h('p.muted.small', 'Mi♭ major are trei bemoli (Si♭, Mi♭, La♭), Fa major unul (Si♭). Digitațiile sunt cele cu trei pistoane.')),
      ...scalesRows,
      h('div.card', h('h3', 'Seriile armonice'), h('p.muted.small', 'Fiecare combinație de pistoane dă propriul șir de note; alegi nota din buze. Fiecare rând este cu un semiton mai jos decât cel de deasupra. Butonul din stânga cântă tot rândul.'), h('div.scroll-x', series),
        h('p.muted.small', 'Sub armonica a 2-a există și nota pedală (armonica 1): Si♭1 fără pistoane. Armonica a 7-a este falsă și nu se folosește.')),
      h('div.card', h('h3', 'Tabel de digitații, Si♭4 – Mi1'), h('p.muted.small', 'Eufoniu în Si♭ cu trei pistoane; coloana „Cu piston 4” arată varianta cu al patrulea piston (calcul teoretic, vezi lecția despre pistonul 4). Notele gamei Si♭ major sunt îngroșate. „Alternativ” = alte combinații cu același rezultat, de obicei cu intonație mai slabă. Liniuță = nu există cu trei pistoane.'),
        h('div.scroll-x', h('table.euf-table', h('thead', h('tr', h('th', 'Nota'), h('th', 'Pistoane'), h('th', 'Armonica'), h('th', 'Cu piston 4'), h('th', 'Alternativ'), h('th', ''))), h('tbody', rows)))),
      h('div.grid',
        h('div.card', h('h3', 'Cele trei pistoane'), h('p.small', 'Pistonul 2 coboară cu 1 semiton, pistonul 1 cu 2, pistonul 3 cu 3. Combinațiile se adună: 2-3 = 4, 1-3 = 5, 1-2-3 = 6 semitonuri.')),
        h('div.card', h('h3', 'Al patrulea piston'), h('p.small', 'Coboară cu 5 semitonuri. Înlocuiește 1-3 (cu intonație mai bună) și completează notele dintre Mi2 și Si♭1.')),
        h('div.card', h('h3', 'Intonație'), h('p.small', 'Combinațiile cu pistonul 3 (1-3, 2-3, 1-2-3) sună sus: corectează cu culisa sau din buze. Armonica a 5-a (Re4) sună puțin jos.'))));
  }
  function tabPiese(el) {
    el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Melodii din domeniul public, transpuse în Si♭ major pentru registrul confortabil al eufoniului. Ascultă, citește pe portativ și cântă. Apasă pe o notă ca s-o auzi.'));
    seqWidget(el, { title: 'Odă bucuriei (Beethoven)', bpm: 76, variants: [{ label: 'Fraza 1', notes: ODA1, bar: 4 }, { label: 'Fraza 2', notes: ODA2, bar: 4 }, { label: 'Toată tema', notes: ODA1.concat(ODA2), bar: 4 }], note: 'Tema din finalul Simfoniei a IX-a, 1824.' });
    seqWidget(el, { title: 'Ah! vous dirai-je, maman (melodie populară franceză)', bpm: 84, variants: [{ label: 'Prima parte', notes: TW1, bar: 4 }, { label: 'A doua parte', notes: TW2, bar: 4 }, { label: 'Toată melodia', notes: TW1.concat(TW2, TW2, TW1), bar: 4 }], note: 'Aceeași melodie pe care o cunoști și ca „Twinkle, Twinkle, Little Star”. Structura: A – B – B – A.' });
    seqWidget(el, { title: 'Au clair de la lune (melodie populară franceză)', bpm: 72, variants: [{ label: 'Legato', notes: CLAIR, bar: 4, legato: true }, { label: 'Staccato', notes: CLAIR, bar: 4 }], note: 'Melodie populară franceză; versiune simplificată, în Si♭ major.' });
    seqWidget(el, { title: 'Motiv original de exercițiu: arpegii legate', bpm: 66, variants: [{ label: 'Arpegiu legato', notes: N([46, 53, 46, 53, 58, 53, 58, 53, 50, 48, [46, 2]]), bar: 4, legato: true }], note: 'Motiv scris pentru acest curs (nu este o piesă existentă): exersează legăturile între armonicele Si♭2, Fa3 și Si♭3.' });
  }
  function tabTrain(el) {
    const modes = [['pistoane', 'Ce pistoane?', valveQuiz], ['citire', 'Cheia Fa', readQuiz], ['art', 'Articulații', artQuiz], ['respiratie', 'Respirație', (b) => { breathWidget(b); longTone(b, [53, 46]); }]];
    let cur = store('train', 'pistoane');
    const box = h('div.col', { style: { gap: '16px' } });
    const seg = h('div.euf-seg', modes.map(([id, l]) => h('button.btn', { type: 'button', 'data-id': id, onclick: () => { cur = id; save('train', id); show(); } }, l)));
    function show() {
      [...seg.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === cur)));
      box.replaceChildren(); (modes.find((m) => m[0] === cur) || modes[0])[2](box);
    }
    el.append(seg, box); show();
  }

  S.register({
    id: 'eufoniu', name: 'Eufoniu', family: 'Suflători',
    tagline: 'Vocea caldă a alămurilor: trei pistoane, cheia Fa și melodii cantabile.',
    intro: 'Eufoniu în Si♭ cu trei pistoane (al patrulea, opțional), scris în cheia Fa la înălțimea reală. De la respirație și prima notă până la articulații, game și prime piese.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'digitatii', label: 'Digitații', render: tabRef },
      { id: 'piese', label: 'Piese', render: tabPiese },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
    ],
  });
})();
