/* SPDX-License-Identifier: Apache-2.0 */
/* Dizi — flautul transversal chinez din bambus, cu membrană — modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Dizi „în Do” (simplificare didactică): cu toate găurile acoperite („tubul”) sună gradul 5 al gamei, Sol4.
  // Digitații: 6 caractere, de la gaura cea mai apropiată de gură la cea mai îndepărtată. x = acoperită, o = deschisă.
  const DEG = [
    { d: '5', m: 67, f: 'xxxxxx' }, { d: '6', m: 69, f: 'xxxxxo' }, { d: '7', m: 71, f: 'xxxxoo' },
    { d: '1', m: 72, f: 'xxxooo' }, { d: '2', m: 74, f: 'xxoooo' }, { d: '3', m: 76, f: 'xooooo' }, { d: '4', m: 77, f: 'oooooo' },
  ];
  const NOTES = DEG.map((n) => Object.assign({ hi: false }, n)).concat(DEG.map((n) => ({ d: n.d, m: n.m + 12, f: n.f, hi: true })));
  const LADDER = NOTES.map((n) => n.m);
  const BYMIDI = {}; NOTES.forEach((n) => (BYMIDI[n.m] = n));
  const BASE = {}; DEG.forEach((n) => (BASE[n.d] = n.m));
  const FINGERS = ['arătător stâng', 'mijlociu stâng', 'inelar stâng', 'arătător drept', 'mijlociu drept', 'inelar drept'];
  const KEYS = ['A', 'S', 'D', 'J', 'K', 'L'];
  const FIRSTOPEN = [77, 76, 74, 72, 71, 69]; // aproximare pentru digitații „în furcă”

  const jp = (m) => { const n = BYMIDI[m]; return n ? n.d + (n.hi ? '̇' : '') : '?'; };
  const nmRo = (m) => M.ro(m) + ' (' + M.name(m, false) + ')';
  const hz = (m, cents) => 440 * Math.pow(2, (m - 69 + (cents || 0) / 100) / 12);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const upOf = (m) => { const i = LADDER.indexOf(m); return i >= 0 && i < LADDER.length - 1 ? LADDER[i + 1] : m + 2; };
  const downOf = (m) => { const i = LADDER.indexOf(m); return i > 0 ? LADDER[i - 1] : m - 2; };

  // Ce sună o digitație oarecare. hi = suflu rapid (octava superioară).
  function recognize(f, hi) {
    const ex = DEG.find((n) => n.f === f);
    if (ex) return { m: ex.m + (hi ? 12 : 0), exact: true, n: ex };
    const k = f.indexOf('o');
    return { m: FIRSTOPEN[k < 0 ? 6 : k] + (hi ? 12 : 0) - (k < 0 ? 0 : 0), exact: false };
  }

  /* ================= sunet ================= */
  let wLo = null, wHi = null, nbuf = null, shaper = null;
  const live = new Set();
  function stopAll() { [...live].forEach((v) => v.stop()); live.clear(); }

  /* Voce de dizi: bambus (parțiale) + suflu + bâzâit de membrană (distorsiune ușoară filtrată, peste 1,5 kHz).
     o: when, dur (null = ținut), gain, membrane (implicit true), soft, bends [{at, midi, glide}], vib, flutter */
  function voice(m, o) {
    o = o || {};
    const c = A.ctx(), out = A.out, t = Math.max(o.when || 0, c.currentTime), f = hz(m);
    if (!wLo) {
      const mk = (p) => { const re = new Float32Array(p.length + 1), im = new Float32Array(p.length + 1); p.forEach((a, i) => (im[i + 1] = a)); return c.createPeriodicWave(re, im); };
      wLo = mk([1, 0.32, 0.16, 0.07, 0.03]); wHi = mk([1, 0.14, 0.06, 0.02]);
      nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      shaper = c.createWaveShaper(); const cur = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) { const x = (i / 511.5) - 1; cur[i] = Math.tanh(x * 5 + 0.4) - Math.tanh(0.4); }
      shaper.curve = cur;
    }
    const hi = m >= 79;
    const osc = c.createOscillator(), env = c.createGain(), fl = c.createGain();
    osc.setPeriodicWave(hi ? wHi : wLo);
    const peak = (o.gain == null ? 0.2 : o.gain) * (hi ? 0.62 : 1);
    const att = o.soft ? 0.1 : 0.03;
    osc.frequency.setValueAtTime(f, t);
    let curF = f;
    (o.bends || []).forEach((b) => {
      const nf = hz(b.midi), at = t + b.at;
      if (b.glide) { osc.frequency.setValueAtTime(curF, at); osc.frequency.exponentialRampToValueAtTime(nf, at + b.glide); } else osc.frequency.setValueAtTime(nf, at);
      curF = nf;
    });
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak * 1.1, t + att); env.gain.setTargetAtTime(peak, t + att, 0.06);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = o.vib ? 5.2 : 4.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib ? 24 : 4, t + 0.5);
    lfo.connect(lg); lg.connect(osc.detune);
    const fl2 = c.createOscillator(), fg = c.createGain(); fl2.frequency.value = 25; fg.gain.value = o.flutter ? 0.5 : 0; fl.gain.value = o.flutter ? 0.55 : 1;
    fl2.connect(fg); fg.connect(fl.gain);
    osc.connect(env); env.connect(fl); fl.connect(out);
    const nodes = [env.gain];
    const mem = o.membrane !== false;
    let bg = null;
    if (mem) {
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = Math.min(1500, f * 3); hp.Q.value = 0.7;
      bg = c.createGain(); bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(hi ? 0.42 : 0.3, t + att + 0.02);
      fl.connect(shaper); shaper.connect(hp); hp.connect(bg); bg.connect(out); nodes.push(bg.gain);
    }
    const src = c.createBufferSource(); src.buffer = nbuf; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(f * 2.4, 6000); bp.Q.value = 0.8;
    const ng = c.createGain(); ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(0.035 * (o.gain == null ? 1 : o.gain / 0.2), t + att + 0.02);
    src.connect(bp); bp.connect(ng); ng.connect(out); nodes.push(ng.gain);
    osc.start(t); lfo.start(t); fl2.start(t); src.start(t, Math.random() * 0.5);
    let ended = false;
    const end = (at) => { try { osc.stop(at); lfo.stop(at); fl2.stop(at); src.stop(at); } catch (e) {} };
    const v = {
      stop() { if (ended) return; ended = true; live.delete(v); const n = c.currentTime; nodes.forEach((g) => { g.cancelScheduledValues(n); g.setTargetAtTime(0, n, 0.02); }); end(Math.max(n, t) + 0.2); },
      setMidi(mm) { const n = c.currentTime; osc.frequency.cancelScheduledValues(n); osc.frequency.setTargetAtTime(hz(mm), n, 0.01); osc.setPeriodicWave(mm >= 79 ? wHi : wLo); bp.frequency.setTargetAtTime(Math.min(hz(mm) * 2.4, 6000), n, 0.02); },
    };
    if (o.dur != null) { const e = t + o.dur; nodes.forEach((g) => g.setTargetAtTime(0, e, 0.025)); end(e + 0.25); osc.onended = () => { ended = true; live.delete(v); }; }
    live.add(v); S.onLeave(stopAll);
    return v;
  }
  const blip = (m, dur) => voice(m, { dur: dur || 0.7 });

  function ornBends(orn, m, D) {
    if (orn === 'g') return [{ at: 0, midi: upOf(m) }, { at: 0.07, midi: m }];
    if (orn === 'l') return [{ at: 0, midi: m - 3 }, { at: 0.03, midi: m, glide: Math.min(0.2, D * 0.5) }];
    if (orn === 't') { const b = []; const n = Math.max(2, Math.floor(Math.min(D * 0.8, 1.2) / 0.09)); for (let i = 0; i < n; i++) b.push({ at: 0.1 + i * 0.09, midi: i % 2 ? m : upOf(m) }); if (n % 2) b.push({ at: 0.1 + n * 0.09, midi: m }); return b; }
    return null;
  }

  // "1:1 2:1:g 5':2 r:1" → evenimente (d = bătăi; ' = registrul superior; r = pauză).
  // Ornamente: g = notă de apoggiatură de sus, l = alunecare de jos, t = trilă, f = flatterzunge, v = vibrato.
  function parse(str) {
    const ev = [];
    str.trim().split(/\s+/).forEach((tk) => {
      if (tk === '|') return;
      const p = tk.split(':'), hi = p[0].endsWith("'"), dg = p[0].replace("'", '');
      ev.push({ m: dg === 'r' ? null : BASE[dg] + (hi ? 12 : 0), d: p[1] ? parseFloat(p[1]) : 1, orn: p[2] || null });
    });
    return ev;
  }
  // mode: 'tongue' | 'soft' | 'legato'. o: onStep(i), onEnd(), membrane
  function seqPlay(evs, bpm, o) {
    o = o || {};
    const spb = 60 / bpm, t0 = A.now() + 0.09, timers = [], vs = [];
    let t = 0, done = false;
    if (o.mode === 'legato') {
      const bends = []; let tt = 0;
      evs.forEach((e, i) => { if (i && e.m != null) bends.push({ at: tt, midi: e.m, glide: 0.04 }); tt += e.d * spb; });
      vs.push(voice(evs[0].m, { when: t0, dur: tt - 0.05, bends, membrane: o.membrane }));
    }
    evs.forEach((e, i) => {
      const D = e.d * spb;
      if (e.m != null && o.mode !== 'legato') {
        const len = Math.max(0.08, D * 0.9 - 0.02);
        vs.push(voice(e.m, { when: t0 + t, dur: len, bends: ornBends(e.orn, e.m, len), flutter: e.orn === 'f', vib: e.orn === 'v', soft: o.mode === 'soft', membrane: o.membrane }));
      }
      timers.push(setTimeout(() => o.onStep && o.onStep(i), (t + 0.09) * 1000));
      t += D;
    });
    const fin = () => { if (done) return; done = true; timers.forEach(clearTimeout); vs.forEach((v) => v.stop()); o.onEnd && o.onEnd(); };
    timers.push(setTimeout(fin, (t + 0.35) * 1000));
    S.onLeave(fin);
    return { stop: fin };
  }

  /* ================= stil ================= */
  function css() {
    if (document.getElementById('dizi-style')) return;
    document.head.append(h('style', { id: 'dizi-style', html: `
.dizi-tube { display: flex; align-items: center; gap: 5px; padding: 10px 14px; border-radius: 999px; min-width: max-content;
  background: linear-gradient(180deg, #8a9a4e, #5f6e33 55%, #4a5828); border: 1px solid #2f3a18; }
.dizi-emb { width: 26px; height: 16px; border-radius: 50%; background: #1b2418; border: 2px solid #c9d29a; flex: none; }
.dizi-mem { width: 28px; height: 22px; border-radius: 6px; flex: none; border: 2px solid #c9d29a; background: repeating-linear-gradient(45deg, #f1ecd6 0 3px, #cfc7a1 3px 6px); opacity: .95; }
.dizi-mem.off { background: #1b2418; opacity: .8; }
.dizi-gap { width: 8px; flex: none; }
.dizi-hole { width: 42px; height: 42px; border-radius: 50%; border: 2px solid #1b2418; background: #1b2418; color: #d9e2dd; font: 700 .8rem var(--font-body); display: flex; align-items: center; justify-content: center; flex: none; padding: 0; cursor: default; }
button.dizi-hole { cursor: pointer; touch-action: manipulation; }
.dizi-hole.x { background: #e0a443; border-color: #3a2e17; color: #14201e; }
.dizi-hole.hint { outline: 3px solid #d9e2dd; outline-offset: 2px; }
.dizi-end { width: 16px; height: 16px; border-radius: 50%; background: #2f3a18; flex: none; }
.dizi-keys { display: flex; gap: 5px; padding: 3px 14px 0 82px; min-width: max-content; font-size: .75rem; color: #9db0aa; }
.dizi-keys span { width: 42px; text-align: center; flex: none; }
.dizi-big { font-family: var(--font-display); font-size: 2.6rem; line-height: 1; min-width: 2ch; }
.dizi-blow { min-height: 64px; width: 100%; font-size: 1.05rem; user-select: none; -webkit-user-select: none; touch-action: none; }
.dizi-jp { font-family: var(--font-display); font-size: 1.25rem; letter-spacing: .04em; line-height: 2; }
.dizi-jp span { display: inline-block; padding: 0 5px; border-radius: 6px; margin: 1px; }
.dizi-jp span.cur { background: var(--brass); color: #14201e; }
.dizi-jp .b { opacity: .45; }
.dizi-jp .dur { font-size: .6em; opacity: .6; vertical-align: sub; }
.dizi-ladder { display: flex; gap: 6px; flex-wrap: wrap; }
.dizi-ladder .btn { min-width: 44px; padding: 8px 10px; font-family: var(--font-display); font-size: 1.1rem; }
.dizi-mini { font-family: ui-monospace, monospace; letter-spacing: .12em; }
.dizi-tbl { width: 100%; border-collapse: collapse; font-size: .92rem; }
.dizi-tbl th, .dizi-tbl td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); }
.dizi-meter { height: 10px; border-radius: 6px; background: var(--line); overflow: hidden; }
.dizi-meter i { display: block; height: 100%; width: 0; background: var(--brass); }
.dizi-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
.dizi-opts .btn { min-height: 48px; }
.dizi-ok { background: #cfe8d6 !important; border-color: var(--good) !important; color: #14201e !important; }
.dizi-no { background: #f2cfcf !important; border-color: var(--bad) !important; color: #14201e !important; }
` }));
  }

  /* ================= componente ================= */
  // Diagrama dizi-ului. opt: state, interactive, onChange(str), membrane (bool)
  function holesView(opt) {
    css(); opt = opt || {};
    let state = opt.state || 'oooooo';
    const row = h('div.dizi-tube', { role: 'group', 'aria-label': 'Găurile dizi-ului, de la gură spre capăt' });
    const memEl = h('span.dizi-mem' + (opt.membrane === false ? '.off' : ''), { title: 'Gaura cu membrană (mo kong)' });
    row.append(h('span.dizi-emb', { title: 'Gaura de suflat (embușura)' }), memEl, h('span.dizi-gap'));
    const hs = [];
    for (let i = 0; i < 6; i++) {
      const el = h(opt.interactive ? 'button.dizi-hole' : 'span.dizi-hole', opt.interactive ? { type: 'button', 'aria-label': 'Gaura ' + (i + 1) + ' (' + FINGERS[i] + ')', title: FINGERS[i], onclick: () => toggle(i) } : { title: FINGERS[i] }, String(i + 1));
      hs.push(el); row.append(el);
    }
    row.append(h('span.dizi-gap'), h('span.dizi-end'));
    const paint = () => hs.forEach((el, i) => { const on = state[i] === 'x'; el.classList.toggle('x', on); if (opt.interactive) el.setAttribute('aria-pressed', String(on)); });
    function toggle(i) { state = state.slice(0, i) + (state[i] === 'x' ? 'o' : 'x') + state.slice(i + 1); paint(); opt.onChange && opt.onChange(state); }
    paint();
    const keys = h('div.dizi-keys', h('span', ''), ...KEYS.map((k) => h('span', opt.interactive ? k : '')));
    const wrap = h('div.scroll-x', row, opt.interactive && opt.keys ? keys : null);
    return {
      el: wrap, get: () => state,
      set(s, silent) { state = s; paint(); if (!silent) opt.onChange && opt.onChange(state); },
      toggle, setMembrane(on) { memEl.classList.toggle('off', !on); },
      hint(f) { hs.forEach((el, i) => el.classList.toggle('hint', !!f && f[i] === 'x')); },
    };
  }

  function jpLine(evs, cur) {
    const box = h('div.dizi-jp');
    const spans = evs.map((e) => {
      const lab = e.m == null ? '0' : jp(e.m);
      const s = h('span' + (e.m == null ? '.b' : ''), lab, e.d !== 1 ? h('span.dur', ' ×' + e.d) : null);
      box.append(s); return s;
    });
    return { el: box, mark(i) { spans.forEach((s, k) => s.classList.toggle('cur', k === i)); } };
  }

  // Player de secvență cu notare numerică. opt: str, bpm, mode, caption
  function tuneCard(opt) {
    css();
    const evs = parse(opt.str), line = jpLine(evs);
    let bpm = opt.bpm || 80, mode = opt.mode || 'tongue', mem = true, player = null;
    const btn = h('button.btn.primary', { type: 'button', onclick: toggle }, 'Ascultă');
    const sl = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +sl.value; lbl.textContent = bpm + ' bpm'; } });
    const lbl = h('span.small.muted.num', bpm + ' bpm');
    const modeSel = h('select.input', { 'aria-label': 'Articulare', onchange: () => (mode = modeSel.value) }, h('option', { value: 'tongue' }, 'Cu limba (tu)'), h('option', { value: 'soft' }, 'Moale'), h('option', { value: 'legato' }, 'Legato'));
    modeSel.value = mode;
    const memB = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { mem = !mem; memB.setAttribute('aria-pressed', String(mem)); memB.textContent = mem ? 'Membrană: pusă' : 'Membrană: fără'; } }, 'Membrană: pusă');
    function stop() { if (player) player.stop(); }
    function toggle() {
      if (player) { stop(); return; }
      const p = seqPlay(evs, bpm, { mode, membrane: mem, onStep: (i) => line.mark(i), onEnd: () => { if (player === p) player = null; line.mark(-1); btn.textContent = 'Ascultă'; } });
      player = p; btn.textContent = 'Oprește';
    }
    return h('div.col', { style: { gap: '10px' } }, opt.caption ? h('p.small.muted', opt.caption) : null, line.el, h('div.row', btn, modeSel, memB, h('label.row.small', 'Tempo ', sl, lbl)));
  }

  /* ================= tab: Cântă ================= */
  function tabPlay(el) {
    css();
    let hi = false, blowing = null, mem = S.store.get('dizi.mem', true), down = false;
    const info = h('div.dizi-big.num', '·'), name = h('div.small.muted', ''), warn = h('div.small', { style: { color: '#e0a443' } }, '');
    const view = holesView({ interactive: true, keys: true, state: 'xxxxxx', membrane: mem, onChange: refresh });
    function cur() { return recognize(view.get(), hi); }
    function refresh() {
      const r = cur(); info.textContent = jp(r.m); name.textContent = nmRo(r.m) + ' · ' + hz(r.m).toFixed(0) + ' Hz · suflu ' + (hi ? 'rapid (octava sus)' : 'lent');
      warn.textContent = r.exact ? '' : 'Digitație în furcă: sunetul este doar aproximat aici. Gama de bază folosește digitațiile din tabul Digitații.';
      if (blowing) blowing.setMidi(r.m);
    }
    function startBlow() { if (blowing) return; blowing = voice(cur().m, { dur: null, membrane: mem, gain: 0.22 }); blowB.classList.add('on'); }
    function endBlow() { if (blowing) { blowing.stop(); blowing = null; } blowB.classList.remove('on'); }
    const blowB = h('button.btn.primary.dizi-blow', { type: 'button', onpointerdown: (e) => { e.preventDefault(); blowB.setPointerCapture && blowB.setPointerCapture(e.pointerId); startBlow(); }, onpointerup: endBlow, onpointercancel: endBlow, onlostpointercapture: endBlow }, 'Suflă (ține apăsat sau Spațiu)');
    const regB = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hi = !hi; regB.setAttribute('aria-pressed', String(hi)); regB.textContent = hi ? 'Suflu rapid: octava sus' : 'Suflu lent: octava jos'; refresh(); } }, 'Suflu lent: octava jos');
    const memB = h('button.btn', { type: 'button', 'aria-pressed': String(mem), onclick: () => { mem = !mem; S.store.set('dizi.mem', mem); memB.setAttribute('aria-pressed', String(mem)); memB.textContent = mem ? 'Membrană: pusă' : 'Membrană: fără'; view.setMembrane(mem); endBlow(); } }, mem ? 'Membrană: pusă' : 'Membrană: fără');
    const presets = h('div.dizi-ladder', ...DEG.map((n) => h('button.btn', { type: 'button', title: 'Digitația notei ' + n.d, onclick: () => view.set(n.f) }, n.d)));
    const onKey = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { down = true; startBlow(); } return; }
      if (e.repeat || e.ctrlKey || e.metaKey) return;
      const i = KEYS.indexOf(e.key.toUpperCase()); if (i >= 0) { view.toggle(i); return; }
      const d = DEG.find((n) => n.d === e.key); if (d) view.set(d.f);
    };
    const onUp = (e) => { if (e.code === 'Space') { down = false; endBlow(); } };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onUp);
    S.onLeave(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onUp); endBlow(); });
    refresh();
    el.append(h('div.stage',
      h('div.row', { style: { justifyContent: 'space-between', alignItems: 'flex-end' } }, h('div', info, name), h('div.row', regB, memB)),
      view.el, presets, warn, blowB,
      h('p.small.muted', 'Atinge găurile pentru a le acoperi (galben) sau a le deschide. Tastele A S D J K L comută găurile 1–6, cifrele 1–7 pun digitația notei respective, Spațiu suflă. Începe cu toate găurile acoperite: Sol (5).')),
      h('div.note', { style: { marginTop: '14px' } }, 'Modelul este un dizi „în Do” simplificat: cifra 5 = tubul închis. Digitațiile din octava superioară sunt aceleași, cu suflu mai rapid; la instrumentul real unele note acute se corectează cu digitații ușor diferite, lucruri pe care le arată profesorul.'));
  }

  /* ================= tab: Digitații ================= */
  function tabChart(el) {
    css();
    const rows = NOTES.map((n) => h('tr', h('td.num', { style: { fontWeight: 700 } }, n.d + (n.hi ? '̇' : '')), h('td', nmRo(n.m)), h('td.dizi-mini', n.f.replace(/x/g, '●').replace(/o/g, '○')), h('td.num', hz(n.m).toFixed(0) + ' Hz'), h('td', n.hi ? 'suflu rapid' : 'suflu lent'),
      h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + nmRo(n.m), onclick: () => blip(n.m, 0.8) }, 'Ascultă'))));
    const keys = [['Do', 'Sol'], ['Re', 'La'], ['Mi', 'Si'], ['Fa', 'Do'], ['Sol', 'Re']];
    el.append(
      h('div.card', h('h3', 'Digitațiile gamei (dizi „în Do”, tubul = 5)'),
        h('p.muted.small', '● gaură acoperită, ○ deschisă; de la gaura cea mai apropiată de gură (1) la cea mai îndepărtată (6). Octava de sus folosește aceleași digitații cu suflu mai rapid; înălțimile sunt cele ale modelului Do, reale la ±octavă după tipul de dizi.'),
        h('div.scroll-x', h('table.dizi-tbl', h('thead', h('tr', ...['Cifră', 'Notă', 'Găuri 1–6', 'Frecvență', 'Registru', ''].map((t) => h('th', t)))), h('tbody', rows)))),
      h('div.card', h('h3', 'Tonalități de dizi'),
        h('p', 'Dizi-ul se vinde în tonalități (Do, Re, Mi, Fa, Sol ș.a.). În această convenție, numele tonalității este nota care se notează cu 1, iar tubul închis dă nota 5 a gamei. Digitațiile cifrelor rămân identice; se schimbă doar înălțimea absolută.'),
        h('div.scroll-x', h('table.dizi-tbl', h('thead', h('tr', h('th', 'Dizi în'), h('th', 'Cifra 1 (digitația xxxooo)'), h('th', 'Cifra 5 (tub închis)'))), h('tbody', keys.map((k) => h('tr', h('td', k[0]), h('td', k[0]), h('td', k[1])))))),
        h('p.muted.small', 'Simplificare: instrumentele reale diferă ca octavă și ca acordaj fin; verifică întotdeauna pe instrumentul tău, cu un acordor.')),
      h('div.card', h('h3', 'Gama, pe scurt'),
        h('p', 'Cu tubul = 5, cifrele urcă astfel: 5 6 7 1 2 3 4 (jos), apoi 5 6 7 1 2 3 4 cu punct deasupra (sus). Pașii sunt tonuri întregi, cu excepția 7→1 și 3→4, care sunt semitonuri: este gama majoră, începută de la a cincea treaptă.'),
        h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { stopAll(); seqPlay(parse("5 6 7 1 2 3 4 5' 4 3 2 1 7 6 5:2"), 100, { mode: 'tongue' }); } }, 'Ascultă gama completă'), h('button.btn', { type: 'button', onclick: stopAll }, 'Oprește'))));
  }

  /* ================= tab: Antrenament ================= */
  function tabTrain(el) {
    css();
    const rec = S.store.get('dizi.rec', { f2n: 0, n2f: 0, ear: 0 });
    const modes = [['f2n', 'Digitație → notă'], ['n2f', 'Notă → digitație'], ['ear', 'Ureche']];
    let mode = 'f2n', score = 0, total = 0, streak = 0, q = null, locked = false;
    const tabs = h('div.row', { role: 'group', 'aria-label': 'Tip exercițiu' });
    const body = h('div.col', { style: { gap: '12px' } });
    const stat = h('div.row.small', { style: { gap: '14px' } });
    const fb = h('div.small', { 'aria-live': 'polite' }, '');
    function statUpd() { stat.replaceChildren(h('span.chip.num', 'Scor ' + score + '/' + total), h('span.chip.num', 'Serie ' + streak), h('span.chip.num', 'Record ' + (rec[mode] || 0))); }
    function bump(ok) {
      total++; if (ok) { score++; streak++; if (streak > (rec[mode] || 0)) { rec[mode] = streak; S.store.set('dizi.rec', rec); } } else streak = 0;
      statUpd();
    }
    function choose() { return pick(NOTES); }
    function optsFor(n, pool) { const others = shuffle(pool.filter((x) => x.m !== n.m)).slice(0, 3); return shuffle(others.concat(n)); }
    function next() {
      locked = false; fb.textContent = ''; fb.className = 'small'; body.replaceChildren();
      statUpd();
      if (mode === 'f2n') {
        const n = choose(); q = n;
        const v = holesView({ state: n.f });
        const box = h('div.dizi-opts');
        optsFor(n, NOTES).forEach((o) => { const b = h('button.btn', { type: 'button', onclick: () => answer(b, o.m === n.m, box, n) }, jp(o.m) + ' · ' + M.ro(o.m)); b.dataset.m = o.m; box.append(b); });
        body.append(h('div.stage', h('p', 'Ce notă dă această digitație? Suflu: ', h('b', n.hi ? 'rapid (octava sus)' : 'lent (octava jos)')), v.el, h('button.btn', { type: 'button', onclick: () => blip(n.m, 0.8) }, 'Ascultă răspunsul (după ce ai ghicit)')), box);
      } else if (mode === 'n2f') {
        const n = choose(); q = n;
        const v = holesView({ interactive: true, state: 'oooooo' });
        body.append(h('div.stage', h('p', 'Pune digitația pentru nota ', h('b.num', jp(n.m) + ' · ' + nmRo(n.m)), ' (suflu ' + (n.hi ? 'rapid' : 'lent') + ').'), v.el,
          h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { if (locked) return; locked = true; const ok = v.get() === n.f; bump(ok); v.hint(n.f); fb.textContent = ok ? 'Corect.' : 'Nu chiar. Digitația corectă (marcată): ' + n.f.replace(/x/g, '●').replace(/o/g, '○'); fb.className = 'small ' + (ok ? 'good' : 'bad'); voice(n.m, { dur: 0.7 }); nextB.hidden = false; } }, 'Verifică'), h('button.btn', { type: 'button', onclick: () => blip(n.m, 0.8) }, 'Auzi nota'))));
        body.append(h('div.row', nextB));
      } else {
        const n = pick(NOTES.slice(0, 7)); q = n;
        const box = h('div.dizi-ladder');
        DEG.forEach((o) => { const b = h('button.btn', { type: 'button', onclick: () => answer(b, o.m === n.m, box, n) }, o.d); b.dataset.m = o.m; box.append(b); });
        body.append(h('div.stage', h('p', 'Ascultă nota (octava de jos) și alege cifra.'), h('div.row', h('button.btn.primary', { type: 'button', onclick: () => blip(n.m, 1) }, 'Redă nota'), h('button.btn', { type: 'button', onclick: () => blip(5 && 67, 1) }, 'Referință: 5'))), box);
        setTimeout(() => { try { blip(n.m, 1); } catch (e) {} }, 0);
      }
    }
    const nextB = h('button.btn.primary', { type: 'button', hidden: true, onclick: () => { nextB.hidden = true; next(); } }, 'Următoarea');
    function answer(b, ok, box, n) {
      if (locked) return; locked = true; bump(ok);
      b.classList.add(ok ? 'dizi-ok' : 'dizi-no');
      if (!ok) [...box.children].forEach((x) => { if (+x.dataset.m === n.m) x.classList.add('dizi-ok'); });
      fb.textContent = ok ? 'Corect.' : 'Răspuns corect: ' + jp(n.m) + ' (' + nmRo(n.m) + ').'; fb.className = 'small ' + (ok ? 'good' : 'bad');
      voice(n.m, { dur: 0.7 }); nextB.hidden = false;
      if (!body.contains(nextB)) body.append(h('div.row', nextB));
    }
    function setMode(m) { mode = m; score = total = streak = 0; tabs.replaceChildren(...modes.map(([id, l]) => h('button.btn', { type: 'button', 'aria-pressed': String(id === mode), onclick: () => setMode(id) }, l))); nextB.hidden = true; next(); }
    el.append(h('div.card', h('h3', 'Antrenament'), h('p.muted.small', 'Trei exerciții: citești digitația, o construiești tu, sau recunoști nota după ureche. Recordul (cea mai lungă serie corectă) se păstrează pe acest dispozitiv.'), tabs, stat), body, fb,
      h('div.row', h('button.btn', { type: 'button', onclick: () => { rec.f2n = rec.n2f = rec.ear = 0; S.store.set('dizi.rec', rec); statUpd(); } }, 'Șterge recordurile')));
    setMode('f2n');
  }

  /* ================= tab: Melodii ================= */
  const TUNES = [
    { t: 'Au clair de la lune (folclor francez, domeniu public)', c: 'Prima piesă: doar cifrele 1, 2, 3 din octava de jos. Sun-o încet, cu „tu” clar la fiecare notă.', s: '1 1 1 2 3:2 2:2 1 3 2 2 1:4', bpm: 84 },
    { t: 'Scăriță de bambus (motiv original, compus pentru lecții)', c: 'Un motiv pentatonic scurt, fără cifrele 4 și 7: bun pentru a lega 5, 6, 1, 2, 3.', s: '5 6 1 2 | 3 2 1 6 | 5 6 1 3 | 2:2 1:2 | 3 2 1 6 | 5:4', bpm: 88 },
    { t: 'Oda bucuriei (Beethoven, tema, domeniu public)', c: "Tema începe pe 3 și urcă la 5 cu punct (octava de sus, suflu rapid). Studiază-o după „Octava de sus”.", s: "3 3 4 5':1 5' 4 3 2 | 1 1 2 3 3:1.5 2:.5 2:2", bpm: 92 },
  ];
  function tabTunes(el) {
    el.append(h('div.card', h('h3', 'Melodii'), h('p.muted.small', 'Cifrele sunt notația numerică (jianpu): 1 = Do. Punctul de deasupra înseamnă octava superioară. „×2” = două timpi. Alege articulația și tempoul, apoi ascultă și cântă împreună.')),
      ...TUNES.map((x) => h('div.card', h('h3', x.t), tuneCard({ str: x.s, bpm: x.bpm, caption: x.c }))));
  }

  /* ================= lecții ================= */
  function ladderDemo(el, ids, opt) {
    css(); opt = opt || {};
    const info = h('div.dizi-big.num', '·'), nm = h('div.small.muted', 'Alege o notă');
    const view = holesView({ state: 'xxxxxx' });
    const row = h('div.dizi-ladder');
    ids.forEach((n) => row.append(h('button.btn', { type: 'button', onclick: () => go(n) }, n.d + (n.hi ? '̇' : ''))));
    function go(n) { view.set(n.f); info.textContent = jp(n.m); nm.textContent = nmRo(n.m) + ' · suflu ' + (n.hi ? 'rapid' : 'lent'); blip(n.m, 0.9); }
    el.append(h('div.stage', h('div.row', info, nm), view.el, row));
    return { go };
  }
  function simpleBtns(el, defs) { css(); el.append(h('div.stage', h('div.row', ...defs.map((d) => h('button.btn' + (d.p ? '.primary' : ''), { type: 'button', onclick: d.fn }, d.t))))); }

  const lessons = [
    { id: 'ce-este', title: 'Ce este dizi-ul', level: 1, minutes: 6,
      html: '<p>Dizi (în pinyin <i>dízi</i>) este un flaut transversal chinezesc, de obicei din bambus. Se ține orizontal, către dreapta, ca un flaut obișnuit. Are o <b>gaură de suflat</b> (embușura), o <b>gaură cu membrană</b>, <b>șase găuri pentru degete</b> și, spre capăt, câteva găuri mici care nu se acoperă cu degetele în cântatul obișnuit (servesc, de regulă, pentru cordon sau decor).</p><p>Particularitatea lui este membrana: o foiță foarte subțire lipită peste gaura dintre embușură și găurile de degete. Ea vibrează odată cu aerul și dă dizi-ului sunetul luminos, ușor bâzâit. Atinge părțile din desen pentru detalii.</p>',
      demo(el) {
        css();
        const parts = { emb: ['Embușura', 'Gaura în care sufli, pe o parte a tubului. Buza de jos o acoperă parțial; aerul se frânge de marginea opusă ca la flautul traversier.'], mem: ['Gaura cu membrană', 'Acoperită cu o membrană foarte subțire. Dacă lipsește sau e ruptă, dizi-ul sună mat, fără bâzâit.'], holes: ['Cele șase găuri', 'Se acoperă cu pulpa degetelor. Stânga: arătător, mijlociu, inelar (găurile 1–3, spre gură). Dreapta: aceleași trei degete pe 4–6.'], end: ['Capătul', 'Găurile mici de la capăt nu fac parte din digitații. Nu le acoperi.'] };
        const out = h('p.note', 'Atinge o parte din desen.');
        const mk = (k, node) => { node.setAttribute('role', 'button'); node.tabIndex = 0; node.style.cursor = 'pointer'; const f = () => { out.replaceChildren(h('b', parts[k][0] + '. '), parts[k][1]); }; node.addEventListener('click', f); node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') f(); }); };
        const v = holesView({ state: 'oooooo' });
        const t = v.el.firstChild; mk('emb', t.children[0]); mk('mem', t.children[1]);
        [...t.children].slice(3, 9).forEach((x) => mk('holes', x)); mk('end', t.lastChild);
        el.append(h('div.stage', v.el, out));
      } },
    { id: 'tinut', title: 'Cum îl ții și postura', level: 1, minutes: 6,
      html: '<p>Stai drept, cu umerii relaxați. Ține dizi-ul orizontal, puțin spre dreapta, cu embușura la mijlocul buzei de jos. Mâna stângă acoperă găurile 1–3 (cele mai apropiate de gură), mâna dreaptă pe 4–6. Folosești <b>pulpa degetului</b> (partea moale), nu vârful, ca să închizi gaura complet.</p><ul><li>Degetele mari susțin tubul pe dedesubt; nu strânge.</li><li>Degetele rămân curbate, aproape de găuri, și se mișcă mic.</li><li>Verifică în oglindă: umerii jos, bărbia nu se apasă pe tub.</li></ul><p>Atinge găurile de mai jos și vezi ce deget le acoperă.</p>',
      demo(el) {
        css();
        const lab = h('p.note', 'Atinge o gaură.');
        const v = holesView({ interactive: true, state: 'xxxxxx', onChange: () => {} });
        v.el.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { lab.textContent = 'Gaura ' + (i + 1) + ': ' + FINGERS[i] + '.'; }));
        el.append(h('div.stage', v.el, lab));
      } },
    { id: 'membrana', title: 'Membrana și sunetul bâzâit', level: 1, minutes: 7,
      html: '<p>Gaura cu membrană se află între embușură și prima gaură de deget și <b>rămâne mereu neacoperită cu degetul</b>. Membrana este o foiță subțire, lipită cu un adeziv special; ea vibrează sub presiunea sunetului și adaugă armonice înalte. De aici vine timbrul strălucitor al dizi-ului.</p><p>Compară mai jos sunetul cu și fără membrană (simulare). Montarea, înlocuirea și întinderea membranei sunt delicate: cere ajutorul profesorului sau al unui meșter și evită să o atingi cu degetele umede.</p><p class="muted small">Detaliile de montare diferă de la un meșter la altul; aici nu le descriem pentru a nu da indicații greșite.</p>',
      demo(el) {
        simpleBtns(el, [{ t: 'Cu membrană', p: 1, fn: () => { stopAll(); seqPlay(parse('1 2 3 2 1:2'), 90, { mode: 'tongue', membrane: true }); } }, { t: 'Fără membrană', fn: () => { stopAll(); seqPlay(parse('1 2 3 2 1:2'), 90, { mode: 'tongue', membrane: false }); } }]);
      } },
    { id: 'primul-sunet', title: 'Primul sunet', level: 1, minutes: 8,
      html: '<p>Așază buza de jos pe marginea embușurii, ca și cum ai șopti „pu”. Buzele fac o fantă îngustă; aerul trece peste gaură și lovește marginea opusă. Începe cu <b>toate cele șase găuri acoperite</b>: este nota 5 (Sol în modelul nostru).</p><ol><li>Sufli lent, cald, fără să umfli obrajii.</li><li>Dacă aerul vâjâie fără ton, schimbă ușor unghiul, apropiind sau depărtând buza.</li><li>Ține nota 5 secunde egale, de câteva ori.</li></ol><p>Sunetul din demo îți arată ținta: continuu, fără tremur.</p>',
      demo(el) {
        css(); let v = null;
        const meter = h('div.dizi-meter', h('i')), b = h('button.btn.primary.dizi-blow', { type: 'button', onpointerdown: (e) => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); if (!v) { v = voice(67, { dur: null, gain: 0.22 }); t0 = Date.now(); tick(); } }, onpointerup: end, onpointercancel: end, onlostpointercapture: end }, 'Ține apăsat: Sol (5)');
        let t0 = 0, raf = 0;
        function tick() { if (!v) return; meter.firstChild.style.width = Math.min(100, ((Date.now() - t0) / 5000) * 100) + '%'; raf = requestAnimationFrame(tick); }
        function end() { if (v) { v.stop(); v = null; cancelAnimationFrame(raf); } meter.firstChild.style.width = '0'; }
        S.onLeave(end);
        el.append(h('div.stage', h('p.small.muted', 'Bara se umple în 5 secunde: asta e durata țintă.'), meter, b));
      } },
    { id: 'jianpu', title: 'Notația numerică (jianpu)', level: 1, minutes: 7,
      html: '<p>Muzica de dizi se scrie de obicei cu cifre: <b>1 = Do, 2 = Re, 3 = Mi, 4 = Fa, 5 = Sol, 6 = La, 7 = Si</b>, în tonalitatea instrumentului. Un punct deasupra cifrei înseamnă octava de sus; o linie sub cifră scurtează valoarea; „0” este pauză.</p><p>Pentru dizi se folosește convenția <b>tubul = 5</b>: cu toate găurile acoperite obții cifra 5, iar pe măsură ce deschizi găurile de jos în sus urci prin 6, 7, 1, 2, 3, 4. Atinge notele din demo.</p>',
      demo(el) { ladderDemo(el, NOTES.slice(0, 7)); } },
    { id: 'gama', title: 'Gama de bază: 5 6 7 1 2 3 4', level: 1, minutes: 10,
      html: '<p>Deschide găurile pe rând, de la capăt spre gură: 5 = xxxxxx, 6 = xxxxxo, 7 = xxxxoo, 1 = xxxooo, 2 = xxoooo, 3 = xooooo, 4 = oooooo (x = acoperită). Este o gamă majoră (Do) începută de la a cincea treaptă. Ridică un deget la fiecare notă, fără să schimbi suflul.</p><p>Exercițiu: urcă și coboară de 5 ori, apoi cântă fiecare notă 4 timpi. Nota 4 (toate deschise) iese adesea puțin ridicată sau instabilă: asta este normal, cere profesorului ajustarea suflului.</p>',
      demo(el) {
        css(); const d = ladderDemo(el, NOTES.slice(0, 7)); let p = null;
        el.append(h('div.row', { style: { marginTop: '8px' } }, h('button.btn.primary', { type: 'button', onclick: () => { stopAll(); const ids = [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0]; const evs = ids.map((i) => ({ m: DEG[i].m, d: 1 })); p = seqPlay(evs, 80, { mode: 'tongue', onStep: (i) => { const n = DEG[ids[i]]; d.go && 0; document.activeElement; } }); } }, 'Ascultă gama (80 bpm)'), h('button.btn', { type: 'button', onclick: stopAll }, 'Oprește')));
      } },
    { id: 'piesa', title: 'Prima piesă: Au clair de la lune', level: 1, minutes: 10,
      html: '<p>Cântec popular francez, din domeniul public. Folosește doar 1, 2 și 3 din octava de jos: 1 1 1 2 3 – 2 – | 1 3 2 2 1. Începe lent, cu „tu” la fiecare notă, apoi încearcă legato.</p>',
      demo(el) { el.append(tuneCard({ str: TUNES[0].s, bpm: 76 })); } },
    { id: 'articulare', title: 'Articulare: limba și legato', level: 2, minutes: 8,
      html: '<p>La dizi atacul notelor se face de obicei cu limba, ca și cum ai spune „tu” (limbă simplă). Pentru legato, aerul curge continuu și schimbi doar degetele. Alternarea dintre cele două dă frazării viață.</p><p>Ascultă aceeași frază în trei feluri.</p>',
      demo(el) {
        const s = '1 2 3 2 1 2 3:2';
        simpleBtns(el, [['Cu limba', 'tongue'], ['Moale', 'soft'], ['Legato', 'legato']].map(([t, m], i) => ({ t, p: !i, fn: () => { stopAll(); seqPlay(parse(s), 84, { mode: m }); } })));
      } },
    { id: 'octava', title: 'Octava de sus', level: 2, minutes: 10,
      html: '<p>Pentru octava superioară sufli mai <b>rapid</b> și mai îngust (buzele mai strânse, fanta mai mică), păstrând digitația. Aceleași găuri, alt registru: 5 cu toate acoperite devine 5 cu punct. În practică, unele note înalte cer digitații puțin diferite față de cele de jos; tabelul din aplicație este o simplificare, restul cu profesorul.</p><p>Ascultă salturile de octavă.</p>',
      demo(el) {
        simpleBtns(el, [{ t: "5 → 5̇", p: 1, fn: () => { stopAll(); seqPlay(parse("5:2 5':2"), 70, {}); } }, { t: "1 → 1̇", fn: () => { stopAll(); seqPlay(parse("1:2 1':2"), 70, {}); } }, { t: "Scara 5̇–2̇… mică", fn: () => { stopAll(); seqPlay(parse("5':1 6':1 7':1 1':2"), 70, {}); } }]);
      } },
    { id: 'ornamente', title: 'Ornamente simple', level: 2, minutes: 10,
      html: '<p>Câteva ornamente frecvente, descrise pe scurt (demo-ul le imită simplificat):</p><ul><li><b>Notă de apoggiatură</b>: o notă scurtă deasupra, înainte de cea principală (în tradiție, tehnici ca <i>dayin</i> și <i>dieyin</i> sunt apropiate; execuția exactă se învață cu profesorul).</li><li><b>Alunecare</b> (<i>huayin</i>): ridici sau cobori gradat degetele ca să treci lin între note.</li><li><b>Trilă</b> (<i>chanyin</i>): alternezi rapid cu nota vecină.</li><li><b>Flatterzunge</b> (<i>huashe</i>): vibrezi limba, ca la „rrr”, în timp ce sufli.</li><li><b>Vibrato</b>: ondulație ușoară a suflului.</li></ul><p class="muted small">Nu forța ornamentele până când nota simplă nu e stabilă.</p>',
      demo(el) {
        const ex = (t, s, p) => ({ t, p, fn: () => { stopAll(); seqPlay(parse(s), 70, {}); } });
        simpleBtns(el, [ex('Apoggiatură', '3:2:g 2:2:g 1:2', 1), ex('Alunecare', '1:1 3:2:l', 0), ex('Trilă', '2:3:t', 0), ex('Flatterzunge', '3:3:f', 0), ex('Vibrato', '3:3:v', 0)]);
      } },
    { id: 'oda', title: 'Oda bucuriei', level: 3, minutes: 10,
      html: "<p>Tema lui Beethoven (domeniu public) pe cifre: 3 3 4 5' 5' 4 3 2 | 1 1 2 3 3. 2 2. Cifra 5' (cu punct) cere octava de sus, deci suflu rapid cu digitația 5. Exersează izolat saltul 4 → 5' înainte de piesă.</p>",
      demo(el) { el.append(tuneCard({ str: TUNES[2].s, bpm: 80 })); } },
    { id: 'rutina', title: 'Rutina de exersat', level: 2, minutes: 8,
      html: '<p>O sesiune de 15–20 de minute: (1) 2 minute de note lungi pe 5, 1 și 3; (2) gama de bază de 3 ori, legato; (3) un pasaj dificil, încet; (4) piesa curentă; (5) 1 minut de ornamente. Pauze scurte dacă amețești de la respirație.</p>',
      demo(el) {
        const items = ['Note lungi (5, 1, 3)', 'Gama, legato', 'Pasaj dificil, încet', 'Piesa curentă', 'Ornamente (1 min)'];
        const st = S.store.get('dizi.rutina', {}), box = h('div.col', { style: { gap: '6px' } });
        items.forEach((t, i) => { const cb = h('input', { type: 'checkbox', checked: !!st[i], id: 'dizi-r' + i, onchange: () => { st[i] = cb.checked; S.store.set('dizi.rutina', st); } }); box.append(h('label.row', { for: 'dizi-r' + i }, cb, t)); });
        el.append(h('div.card', box, h('button.btn', { type: 'button', onclick: () => { for (const k in st) delete st[k]; S.store.set('dizi.rutina', st); box.querySelectorAll('input').forEach((c) => (c.checked = false)); } }, 'Resetează')));
      } },
  ];

  S.register({
    id: 'dizi', name: 'Dizi', family: 'Suflători',
    tagline: 'Flautul transversal chinezesc din bambus, cu membrană: sunet luminos, bâzâit.',
    intro: 'Dizi este un flaut transversal de bambus cu șase găuri și o membrană care îi dă timbrul strălucitor. Înveți ținerea, primul sunet, notația numerică, gama și primele piese.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'melodii', label: 'Melodii', render: tabTunes },
    ],
  });
})();
