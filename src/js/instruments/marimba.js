/* SPDX-License-Identifier: Apache-2.0 */
/* Marimba — modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'marimba';
  const st = { get: (k, f) => S.store.get(ID + '.' + k, f), set: (k, v) => S.store.set(ID + '.' + k, v) };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (n) => Math.floor(Math.random() * n);
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  const ro = (m) => M.ro(m);
  const letter = (m) => M.name(m, false).replace('#', '♯');
  const full = (m) => ro(m) + ' (' + letter(m) + Math.floor(m / 12 - 1) + ')';
  const hz = (m) => M.freq(m).toFixed(1).replace('.', ',') + ' Hz';

  /* ------------------------------------------------------------ CSS */
  if (!document.getElementById('marimba-style')) {
    const s = document.createElement('style'); s.id = 'marimba-style';
    s.textContent = `
.marimba-frame{position:relative;height:262px;margin:0 auto;border-radius:10px;background:linear-gradient(#2a1710,#170d09);border:1px solid #4b2c1f;user-select:none;-webkit-user-select:none}
.marimba-frame::before{content:"";position:absolute;left:6px;right:6px;bottom:30px;height:6px;border-radius:3px;background:#3d2418}
.marimba-bar{position:absolute;margin:0;padding:0;border:0;border-radius:6px;cursor:pointer;touch-action:pan-x;color:#f6e0cf;font:700 13px/1.1 var(--font-body);background:linear-gradient(90deg,#5a2c1b,#8a4a2f 42%,#74381f 62%,#4d2415);box-shadow:0 3px 0 rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.22);transition:filter .1s}
.marimba-bar.b{background:linear-gradient(90deg,#3f1c11,#63301e 45%,#52271a 62%,#371810);z-index:2;font-size:10px}
.marimba-bar::before,.marimba-bar::after{content:"";position:absolute;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:rgba(0,0,0,.45)}
.marimba-bar::before{top:16%}.marimba-bar::after{bottom:30%}
.marimba-lab{position:absolute;left:0;right:0;bottom:9%;display:flex;flex-direction:column;align-items:center;gap:1px;pointer-events:none}
.marimba-lab small{font-size:10px;font-weight:600;opacity:.75}
.marimba-bar.hit{filter:brightness(1.45)}
.marimba-bar.mark{box-shadow:0 0 0 3px #e0a443,0 3px 0 rgba(0,0,0,.55)}
.marimba-bar.root{box-shadow:0 0 0 3px #6fc3ac,0 3px 0 rgba(0,0,0,.55)}
.marimba-bar.target{box-shadow:0 0 0 3px #fff,0 0 20px rgba(255,255,255,.8);filter:brightness(1.25)}
.marimba-bar.ok{box-shadow:0 0 0 3px #5fc391,0 0 16px rgba(95,195,145,.8)}
.marimba-bar.wrong{box-shadow:0 0 0 3px #ef7d70,0 0 16px rgba(239,125,112,.8)}
.marimba-bar:focus-visible{outline:3px solid #e0a443}
.marimba-hint{font-size:.82rem;color:#9db0aa}
.marimba-big{font:800 clamp(1.8rem,7vw,2.6rem)/1.1 var(--font-display)}
.marimba-seq{display:flex;flex-wrap:wrap;gap:4px}
.marimba-step{min-width:34px;padding:4px 3px;border-radius:6px;border:1px solid #33443f;text-align:center;font-size:11px;line-height:1.2;color:#9db0aa}
.marimba-step b{display:block;font-size:14px;color:#e9efe9}
.marimba-step.d b{color:#e0a443}.marimba-step.s b{color:#6fc3ac}
.marimba-step.cur{background:#3a2518;border-color:#e9efe9}
.marimba-opts{display:flex;flex-wrap:wrap;gap:6px}
.marimba-opts .btn{padding:6px 12px}
.marimba-zone{position:relative;height:90px;border-radius:8px;cursor:pointer;touch-action:manipulation;background:linear-gradient(#6b3521,#8a4a2f 45%,#74381f);box-shadow:0 4px 0 rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.2);max-width:560px;width:100%}
.marimba-zone .nd{position:absolute;top:0;bottom:0;width:0;border-left:2px dashed rgba(255,255,255,.6)}
.marimba-zone .nt{position:absolute;bottom:4px;font-size:11px;font-weight:700;color:#f6e0cf;transform:translateX(-50%);white-space:nowrap;pointer-events:none}
.marimba-zone .dot{position:absolute;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#e0a443;pointer-events:none;opacity:0}
.marimba-zone .dot.on{opacity:1}
.marimba-meter{height:10px;border-radius:5px;background:#26332f;max-width:560px;width:100%;overflow:hidden}
.marimba-meter i{display:block;height:100%;background:#e0a443;width:0}
.marimba-q{display:flex;flex-wrap:wrap;gap:8px}
.marimba-q .btn{min-width:64px;padding:8px 12px}
`;
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------ cleanup central */
  const live = new Set();
  function stopAll() { live.forEach((f) => { try { f(); } catch (e) { /* ignorat */ } }); live.clear(); }
  function track(stopFn) { live.add(stopFn); S.onLeave(stopAll); return () => { live.delete(stopFn); stopFn(); }; }

  /* ------------------------------------------------------------ sunet */
  const MALLETS = [
    { id: 'moi', label: 'Moi (lână)', hard: 0.12 },
    { id: 'medii', label: 'Medii', hard: 0.45 },
    { id: 'dure', label: 'Dure (cauciuc)', hard: 0.85 },
  ];
  const DYN = [{ l: 'p (încet)', v: 0.4 }, { l: 'mf (mediu)', v: 0.7 }, { l: 'f (tare)', v: 1 }];
  const curHard = () => MALLETS[clamp(st.get('mal', 0), 0, 2)].hard;
  const curVel = () => DYN[clamp(st.get('dyn', 1), 0, 2)].v;

  // Lamelă de lemn: fundamentală puternică + armonic la 4× (acordaj marimba 1:4:10) + zgomotul ciocănelului.
  function strike(m, o = {}) {
    const vel = o.vel == null ? curVel() : o.vel, hard = o.hard == null ? curHard() : o.hard;
    const when = o.when || 0, zone = o.zone == null ? 1 : o.zone, f = M.freq(m);
    const dur = o.dur || clamp(0.3 + (88 - m) / 52 * 1.3, 0.3, 1.7);
    A.tone(f, { type: 'sine', when, gain: vel * 0.36 * (0.2 + 0.8 * zone), attack: 0.004, decay: dur * 0.9, sustain: 0, dur, release: 0.06 });
    if (f * 4 < 14000) A.tone(f * 4, { type: 'sine', when, gain: vel * (0.05 + 0.15 * hard) * (1.25 - 0.45 * zone), attack: 0.002, decay: 0.16, sustain: 0, dur: 0.2, release: 0.04 });
    if (hard > 0.4 && f * 9.9 < 12000) A.tone(f * 9.9, { type: 'sine', when, gain: vel * 0.05 * hard, attack: 0.001, decay: 0.05, sustain: 0, dur: 0.08, release: 0.02 });
    A.noise({ when, dur: 0.045, gain: vel * (0.04 + 0.1 * hard), filter: 'lowpass', freq: 500 + hard * 2600, q: 0.7 });
  }
  const rollRate = (m) => clamp(7 + (m - 48) / 5, 7, 17); // lovituri/s: mai lent în grav
  function startRoll(m, onHit) {
    let k = 0;
    const tick = () => { strike(m, { vel: curVel() * (k++ ? 0.62 : 0.85), dur: 0.5 }); if (onHit) onHit(); };
    tick();
    const id = setInterval(tick, 1000 / rollRate(m));
    return track(() => clearInterval(id));
  }

  /* ------------------------------------------------------------ claviatura de lamele */
  function board(o) {
    const lo = o.lo, hi = o.hi, W = o.w || 44, nat = [], idx = new Map(), bars = new Map(), tm = {};
    for (let m = lo; m <= hi; m++) if (!isBlack(m)) { idx.set(m, nat.length); nat.push(m); }
    const fr = h('div.marimba-frame', { style: { width: Math.max(nat.length * W, 120) + 'px' } });
    const wrap = h('div.scroll-x', fr), span = Math.max(1, hi - lo);
    for (let m = lo; m <= hi; m++) {
      const b = isBlack(m), H = Math.round(176 - 66 * ((m - lo) / span));
      const css = b ? { left: ((idx.get(m - 1) + 1) * W - 15) + 'px', width: '30px', top: '12px', height: Math.round(H * 0.6) + 'px' }
        : { left: (idx.get(m) * W + 2) + 'px', width: (W - 4) + 'px', top: (262 - 14 - H) + 'px', height: H + 'px' };
      const el = h('button.marimba-bar' + (b ? '.b' : ''), {
        type: 'button', style: css, 'aria-label': full(m),
        onpointerdown: (e) => { if (e.button > 0) return; o.onHit && o.onHit(m, e); },
        onpointerenter: (e) => { if (e.pointerType === 'mouse' && e.buttons === 1) o.onHit && o.onHit(m, e); },
        onpointerup: () => o.onRelease && o.onRelease(m),
        onpointerleave: () => o.onRelease && o.onRelease(m),
        onpointercancel: () => o.onRelease && o.onRelease(m),
        onclick: (e) => { if (e.detail === 0) { o.onHit && o.onHit(m, e); setTimeout(() => o.onRelease && o.onRelease(m), 120); } },
      }, h('span.marimba-lab', b ? h('span', letter(m)) : [h('span', ro(m)), h('small', letter(m) + (m % 12 === 0 ? Math.floor(m / 12 - 1) : ''))]));
      bars.set(m, el); fr.append(el);
    }
    const api = {
      el: wrap, bars,
      flash(m, cls = 'hit', ms = 170) { const e = bars.get(m); if (!e) return; e.classList.add(cls); const k = m + cls; clearTimeout(tm[k]); tm[k] = setTimeout(() => e.classList.remove(cls), ms); },
      set(ms, cls) { api.clear(cls); ms.forEach((m) => bars.get(m) && bars.get(m).classList.add(cls)); },
      clear(cls) { bars.forEach((e) => e.classList.remove(cls)); },
    };
    S.onLeave(() => Object.values(tm).forEach(clearTimeout));
    return api;
  }

  function playSeq(items, bpm, onStep, onEnd) {
    const c = A.ctx(), t0 = c.currentTime + 0.12, times = []; let acc = 0, i = 0, dead = false, iv; const tos = [];
    items.forEach((it) => { times.push(t0 + acc * 60 / bpm); acc += it.b; });
    const endT = t0 + acc * 60 / bpm;
    const stop = () => { dead = true; clearInterval(iv); tos.forEach(clearTimeout); };
    const handle = track(stop);
    iv = setInterval(() => {
      if (dead) return;
      while (i < items.length && times[i] < A.now() + 0.15) {
        const it = items[i], when = times[i], k = i++;
        (it.ms || [it.m]).forEach((m) => m != null && strike(m, { when, vel: it.v, dur: it.d }));
        tos.push(setTimeout(() => { if (!dead && onStep) onStep(k, it); }, Math.max(0, (when - A.now()) * 1000)));
      }
      if (i >= items.length && A.now() > endT) { handle(); if (onEnd) onEnd(); }
    }, 25);
    return { stop: handle };
  }

  const mkOpts = (labels, cur, onPick) => {
    const box = h('div.marimba-opts');
    const draw = () => { box.replaceChildren(...labels.map((l, i) => h('button.btn', { type: 'button', 'aria-pressed': String(i === cur), onclick: () => { cur = i; onPick(i); draw(); } }, l))); };
    draw(); return box;
  };
  const sel = (label, opts, cur, onch) => h('label.field', label, h('select.input', { onchange: (e) => onch(e.target.value) }, opts.map(([v, t]) => h('option', { value: v, selected: String(v) === String(cur) }, t))));

  const sound = (m, bd, flashCls) => { strike(m); bd && bd.flash(m, flashCls || 'hit'); };
  function simpleBoard(lo, hi, extra) {
    const bd = board({ lo, hi, onHit: (m) => { sound(m, bd); extra && extra(m, bd); } });
    return bd;
  }
  const stage = (...k) => h('div.stage', ...k);
  const mallets = () => h('div.col', { style: { gap: '4px' } }, h('span.marimba-hint', 'Ciocănele'), mkOpts(MALLETS.map((x) => x.label), st.get('mal', 0), (i) => st.set('mal', i)));
  const dynamics = () => h('div.col', { style: { gap: '4px' } }, h('span.marimba-hint', 'Dinamică'), mkOpts(DYN.map((x) => x.l), st.get('dyn', 1), (i) => st.set('dyn', i)));

  /* ------------------------------------------------------------ game */
  const SCALES = {
    major: { n: 'Major', iv: [0, 2, 4, 5, 7, 9, 11], f: 'T T ½ T T T ½' },
    minor: { n: 'minor natural', iv: [0, 2, 3, 5, 7, 8, 10], f: 'T ½ T T ½ T T' },
    harm: { n: 'minor armonic', iv: [0, 2, 3, 5, 7, 8, 11], f: 'T ½ T T ½ 1½ ½' },
    penta: { n: 'pentatonică majoră', iv: [0, 2, 4, 7, 9], f: 'T T 1½ T 1½' },
    chrom: { n: 'cromatică', iv: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], f: '½ ½ ½ ½ ½ ½ ½ ½ ½ ½ ½ ½' },
  };
  const ROOTS = M.RO.map((n, i) => [i, n]);
  function scaleItems(root, type, dir, base) {
    const iv = SCALES[type].iv, up = iv.map((x) => base + root + x).concat(base + root + 12);
    const arr = dir === 'down' ? up.slice().reverse() : dir === 'both' ? up.concat(up.slice(0, -1).reverse()) : up;
    return arr.map((m) => ({ m, b: 1 }));
  }
  function stepRow(items) {
    const row = h('div.marimba-seq');
    const cells = items.map((it, i) => h('div.marimba-step.' + (i % 2 ? 's' : 'd'), h('b', ro(it.m)), i % 2 ? 'S' : 'D'));
    cells.forEach((c) => row.append(c));
    row.mark = (k) => cells.forEach((c, i) => c.classList.toggle('cur', i === k));
    return row;
  }
  // panou de gamă: selecție + redare, folosit în tabul Game și în lecții
  function scalePanel(init) {
    const o = Object.assign({ root: 0, type: 'major', bpm: 90, locked: false }, init || {});
    const box = h('div.col'), info = h('div'), seqBox = h('div'), msg = h('p.marimba-hint');
    let bd = null, player = null;
    const draw = () => {
      if (player) player.stop(); player = null;
      const base = 48, iv = SCALES[o.type].iv, notes = [];
      for (let m = base; m <= 72; m++) if (iv.includes(((m - base - o.root) % 12 + 12) % 12)) notes.push(m);
      bd.set(notes, 'mark'); bd.set(notes.filter((m) => (m - o.root) % 12 === 0), 'root');
      const items = scaleItems(o.root, o.type, 'up', base);
      info.replaceChildren(h('b', ro(base + o.root) + ' ' + SCALES[o.type].n), ' — pași: ', h('span.num', SCALES[o.type].f), ' (T = ton, ½ = semiton). Note: ' + items.map((x) => ro(x.m)).join(' – '));
      seqBox.replaceChildren(stepRow(items));
    };
    bd = simpleBoard(48, 72);
    const play = (dir) => {
      if (player) player.stop();
      const items = scaleItems(o.root, o.type, dir, 48), row = stepRow(items); seqBox.replaceChildren(row);
      player = playSeq(items, o.bpm, (k, it) => { bd.flash(it.m, 'hit', 300); row.mark(k); }, () => row.mark(-1));
    };
    const ctl = h('div.row',
      !o.locked && sel('Tonică', ROOTS, o.root, (v) => { o.root = +v; draw(); }),
      !o.locked && sel('Tip', Object.keys(SCALES).map((k) => [k, SCALES[k].n]), o.type, (v) => { o.type = v; draw(); }),
      sel('Tempo', [[60, 'Lent (60)'], [90, 'Mediu (90)'], [130, 'Rapid (130)']], o.bpm, (v) => { o.bpm = +v; }),
      h('button.btn.primary', { type: 'button', onclick: () => play('up') }, 'Urcă'),
      h('button.btn', { type: 'button', onclick: () => play('down') }, 'Coboară'),
      h('button.btn', { type: 'button', onclick: () => play('both') }, 'Urcă și coboară'),
      h('button.btn', { type: 'button', onclick: () => { if (player) player.stop(); } }, 'Stop'));
    box.append(stage(ctl, bd.el, h('div', { style: { fontSize: '.92rem' } }, info), seqBox, msg), h('p.small.muted', 'Ortografie simplificată, cu diezi (La♯ este același lucru cu Si♭). D = mâna dreaptă, S = mâna stângă, alternate.'));
    draw();
    return box;
  }

  /* ------------------------------------------------------------ acorduri */
  const CHORDS = {
    maj: { n: 'major', iv: [0, 4, 7] }, min: { n: 'minor', iv: [0, 3, 7] }, dim: { n: 'diminuat', iv: [0, 3, 6] }, aug: { n: 'mărit', iv: [0, 4, 8] },
    d7: { n: 'septimă de dominantă', iv: [0, 4, 7, 10] }, maj7: { n: 'major 7', iv: [0, 4, 7, 11] }, min7: { n: 'minor 7', iv: [0, 3, 7, 10] },
  };
  const INTERVALS = [[1, 'secundă mică'], [2, 'secundă mare'], [3, 'terță mică'], [4, 'terță mare'], [5, 'cvartă perfectă'], [6, 'cvartă mărită (tritonul)'], [7, 'cvintă perfectă'], [8, 'sextă mică'], [9, 'sextă mare'], [10, 'septimă mică'], [11, 'septimă mare'], [12, 'octavă']];
  function chordPanel() {
    const o = { root: 0, type: 'maj' }, box = h('div.col'), msg = h('div'), tbl = h('div.marimba-opts');
    const bd = simpleBoard(48, 72);
    const notes = () => CHORDS[o.type].iv.map((x) => 48 + o.root + x);
    const draw = () => {
      const ns = notes(); bd.set(ns, 'mark'); bd.set([ns[0]], 'root');
      msg.replaceChildren(h('b', ro(ns[0]) + ' ' + CHORDS[o.type].n + ': '), ns.map(ro).join(' – '), ' (', CHORDS[o.type].iv.join(' · '), ' semitonuri de la tonică)');
    };
    const lit = (ns) => ns.forEach((m) => bd.flash(m, 'hit', 400));
    const together = () => { const ns = notes(); ns.forEach((m) => strike(m, { vel: 0.6 })); lit(ns); };
    const arp = () => { const ns = notes(); playSeq(ns.map((m) => ({ m, b: 0.5 })).concat([{ ms: ns, b: 2, v: 0.6 }]), 100, (k, it) => lit(it.ms || [it.m])); };
    const pairs = () => { const ns = notes(), p = []; ns.forEach((m, i) => { if (i + 1 < ns.length) p.push({ ms: [m, ns[i + 1]], b: 1 }); }); p.push({ ms: [ns[0], ns[ns.length - 1]], b: 2 }); playSeq(p, 80, (k, it) => lit(it.ms)); };
    INTERVALS.forEach(([k, name]) => tbl.append(h('button.btn', { type: 'button', onclick: () => { const a = 48 + o.root; strike(a); strike(a + k); lit([a, a + k]); } }, name + ' (' + k + ')')));
    box.append(stage(
      h('div.row', sel('Tonică', ROOTS, o.root, (v) => { o.root = +v; draw(); }), sel('Acord', Object.keys(CHORDS).map((k) => [k, CHORDS[k].n]), o.type, (v) => { o.type = v; draw(); }),
        h('button.btn.primary', { type: 'button', onclick: together }, 'Toate notele'), h('button.btn', { type: 'button', onclick: arp }, 'Arpegiu'), h('button.btn', { type: 'button', onclick: pairs }, 'Perechi (2 ciocănele)')),
      bd.el, h('div', { style: { fontSize: '.92rem' } }, msg),
      h('p.marimba-hint', 'Cu două ciocănele cânți două note odată (un interval). Un acord de trei sau patru note se cântă ca arpegiu, în perechi sau, la nivel avansat, cu patru ciocănele (cu profesorul).')),
      h('h4', 'Intervale de la tonica aleasă (apasă ca să le auzi)'), tbl);
    draw(); return box;
  }

  /* ------------------------------------------------------------ chestionar generic */
  function quiz(key, title, nextQ) {
    const box = h('div.col'), N = 10; let n = 0, ok = 0, q = null, locked = false;
    const sc = h('div.row'), prompt = h('div'), opts = h('div.marimba-q'), fb = h('p.small', { 'aria-live': 'polite' });
    const best = () => st.get('rec.' + key, 0);
    const head = () => sc.replaceChildren(h('span.chip', 'Întrebarea ' + Math.min(n + 1, N) + ' / ' + N), h('span.chip', 'Corecte: ' + ok), h('span.chip', 'Record: ' + best() + ' / ' + N));
    const ask = () => {
      if (n >= N) {
        if (ok > best()) st.set('rec.' + key, ok);
        head(); prompt.replaceChildren(h('div.marimba-big', ok + ' / ' + N), h('p', ok >= 9 ? 'Excelent!' : ok >= 6 ? 'Bine, mai exersează.' : 'Continuă să exersezi, apoi încearcă din nou.'));
        opts.replaceChildren(h('button.btn.primary', { type: 'button', onclick: () => { n = 0; ok = 0; fb.textContent = ''; ask(); } }, 'Din nou')); return;
      }
      q = nextQ(); locked = false; head(); fb.textContent = '';
      prompt.replaceChildren(h('div.marimba-big', q.prompt), q.play && h('button.btn', { type: 'button', onclick: q.play }, 'Ascultă din nou'));
      opts.replaceChildren(...q.options.map(([val, lab]) => h('button.btn', { type: 'button', onclick: (e) => {
        if (locked) return; locked = true; const good = val === q.answer; if (good) ok++;
        e.currentTarget.style.borderColor = good ? 'var(--good)' : 'var(--bad)';
        fb.textContent = good ? 'Corect!' : 'Nu chiar. Răspunsul era: ' + q.answerLabel;
        fb.className = 'small ' + (good ? 'good' : 'bad'); n++; setTimeout(ask, good ? 600 : 1500);
      } }, lab)));
      if (q.play) q.play();
    };
    box.append(h('div.card', h('h3', title), sc, prompt, opts, fb)); ask(); return box;
  }

  function findGame() {
    const box = h('div.col'), N = 10; let n = 0, ok = 0, target = 0, alt = false, busy = false;
    const sc = h('div.row'), prompt = h('div.marimba-big'), fb = h('p.small', { 'aria-live': 'polite' });
    const bd = board({ lo: 48, hi: 72, onHit: (m) => { strike(m); bd.flash(m); if (busy) return; busy = true; const good = m === target; if (good) ok++; bd.flash(m, good ? 'ok' : 'wrong', 600); if (!good) bd.flash(target, 'ok', 900); fb.textContent = good ? 'Corect!' : 'Nu. Era ' + full(target) + '.'; fb.className = 'small ' + (good ? 'good' : 'bad'); n++; setTimeout(next, 900); } });
    const head = () => sc.replaceChildren(h('span.chip', 'Runda ' + Math.min(n + 1, N) + ' / ' + N), h('span.chip', 'Corecte: ' + ok), h('span.chip', 'Record: ' + st.get('rec.find', 0) + ' / ' + N));
    const next = () => {
      busy = false; fb.textContent = '';
      if (n >= N) { if (ok > st.get('rec.find', 0)) st.set('rec.find', ok); head(); prompt.textContent = 'Scor: ' + ok + ' / ' + N; busy = true; return; }
      let m; do { m = 48 + rnd(25); } while ((!alt && isBlack(m)) || m === target);
      target = m; head(); prompt.textContent = 'Găsește: ' + ro(m) + (isBlack(m) ? '' : ' (' + letter(m) + ')');
      if (isBlack(m)) prompt.textContent = 'Găsește: ' + ro(m) + ' (' + letter(m) + ')';
    };
    box.append(stage(sc, prompt, bd.el, fb,
      h('div.row', h('label', { style: { display: 'inline-flex', gap: '8px', alignItems: 'center', minHeight: '40px' } }, h('input', { type: 'checkbox', onchange: (e) => { alt = e.target.checked; } }), 'Include lamelele alterate'),
        h('button.btn', { type: 'button', onclick: () => { n = 0; ok = 0; next(); } }, 'Reîncepe'))));
    next(); return box;
  }

  const NAT = [60, 62, 64, 65, 67, 69, 71];
  function earGame() {
    return quiz('ear', 'Ce notă auzi? (Do–Si, octava a 4-a)', () => {
      const m = NAT[rnd(7)];
      return { prompt: 'Ascultă…', play: () => strike(m, { vel: 0.8 }), options: NAT.map((x) => [x, ro(x)]), answer: m, answerLabel: ro(m) };
    });
  }
  function dirGame() {
    let wide = true;
    const box = h('div.col'), holder = h('div');
    const mk = () => quiz(wide ? 'dir' : 'dir2', wide ? 'A doua notă e mai sus sau mai jos? (salt mare)' : 'A doua notă e mai sus sau mai jos? (salt mic)', () => {
      const a = 55 + rnd(18), d = (wide ? 4 + rnd(8) : 1 + rnd(2)) * (rnd(2) ? 1 : -1), b = a + d;
      const play = () => playSeq([{ m: a, b: 1 }, { m: b, b: 1 }], 100);
      return { prompt: 'Sus sau jos?', play, options: [['up', 'Mai sus'], ['down', 'Mai jos']], answer: d > 0 ? 'up' : 'down', answerLabel: d > 0 ? 'mai sus' : 'mai jos' };
    });
    const draw = () => holder.replaceChildren(mk());
    box.append(mkOpts(['Salt mare', 'Salt mic (1–2 semitonuri)'], 0, (i) => { wide = i === 0; draw(); }), holder); draw(); return box;
  }

  /* ------------------------------------------------------------ piese */
  const SONGS = [
    { id: 'oda', t: 'Oda bucuriei (L. van Beethoven, tema, domeniu public)', bpm: 84, n: 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2' },
    { id: 'jacques', t: 'Frère Jacques (cântec tradițional francez)', bpm: 90, n: 'C4:1 D4:1 E4:1 C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 F4:1 G4:2 E4:1 F4:1 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1 C4:1 G3:1 C4:2 C4:1 G3:1 C4:2' },
    { id: 'steluta', t: 'Ah! vous dirai-je, maman („Twinkle, twinkle”, melodie tradițională)', bpm: 90, n: 'C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2' },
    { id: 'rulou', t: 'Pași pe lemn (motiv ORIGINAL pentru exercițiu, în Do major)', bpm: 80, n: 'C4:1 E4:1 G4:1 E4:1 C4:1 E4:1 G4:2 A4:1 G4:1 F4:1 E4:1 D4:1 E4:1 C4:2' },
  ];
  function parseSong(s) {
    const NM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    return s.n.split(' ').map((t) => { const [p, b] = t.split(':'); return { m: NM[p[0]] + (+p[1] + 1) * 12, b: +b }; });
  }
  function songPlayer(song) {
    const items = parseSong(song), box = h('div.col'), msg = h('p.small', { 'aria-live': 'polite' });
    let bpm = song.bpm, player = null, follow = false, pos = 0;
    const cells = items.map((it) => h('div.marimba-step', h('b', ro(it.m)), it.b + (it.b === 1 ? ' timp' : ' timpi')));
    const bd = board({ lo: 55, hi: 72, onHit: (m) => {
      strike(m); bd.flash(m);
      if (!follow) return;
      if (m === items[pos].m) { bd.flash(m, 'ok', 300); pos++; if (pos >= items.length) { follow = false; bd.clear('target'); msg.textContent = 'Bravo, ai cântat piesa până la capăt!'; msg.className = 'small good'; fb(-1); return; } show(); msg.textContent = ''; }
      else { bd.flash(m, 'wrong', 400); msg.textContent = 'Altă lamelă: urmează ' + ro(items[pos].m) + '.'; msg.className = 'small bad'; }
    } });
    const fb = (k) => cells.forEach((c, i) => c.classList.toggle('cur', i === k));
    const show = () => { bd.clear('target'); bd.flash(items[pos].m, 'target', 60000); fb(pos); };
    const stop = () => { if (player) player.stop(); player = null; };
    const play = () => { stop(); follow = false; bd.clear('target'); msg.textContent = ''; player = playSeq(items, bpm, (k, it) => { bd.flash(it.m, 'hit', 250); fb(k); }, () => fb(-1)); };
    const startFollow = () => { stop(); follow = true; pos = 0; msg.textContent = 'Cântă tu: apasă lamela marcată cu alb.'; msg.className = 'small'; show(); };
    box.append(stage(
      h('div.row', h('button.btn.primary', { type: 'button', onclick: play }, 'Ascultă'), h('button.btn', { type: 'button', onclick: startFollow }, 'Cântă tu (urmează lamelele)'), h('button.btn', { type: 'button', onclick: () => { stop(); follow = false; bd.clear('target'); fb(-1); } }, 'Stop'),
        sel('Tempo', [[60, 'Lent'], [song.bpm, 'Normal'], [Math.round(song.bpm * 1.3), 'Rapid']], song.bpm, (v) => { bpm = +v; })),
      bd.el, h('div.marimba-seq', cells), msg), h('p.small.muted', 'Note scrise pentru lamele (octava a 4-a). Dacă te încurci în „Cântă tu”, lamela potrivită rămâne marcată.'));
    return box;
  }

  /* ------------------------------------------------------------ taburi */
  function tabPlay(el) {
    const o = { mode: st.get('mode', 0), iv: st.get('iv', 7), start: st.get('start', 48) }, holder = h('div'), msg = h('p.marimba-hint');
    const KM = { a: 0, s: 2, d: 4, f: 5, g: 7, h: 9, j: 11, k: 12, l: 14, ';': 16, w: 1, e: 3, t: 6, y: 8, u: 10, o: 13, p: 15 };
    const rolls = new Map(), held = new Set();
    let bd = null;
    const down = (m) => {
      if (rolls.has(m)) return;
      if (o.mode === 1) { rolls.set(m, startRoll(m, () => bd.flash(m, 'hit', 90))); }
      else if (o.mode === 2) { strike(m); strike(m + o.iv); bd.flash(m); bd.flash(m + o.iv); }
      else { strike(m); bd.flash(m); }
      msg.textContent = full(m) + ' — ' + hz(m) + (o.mode === 2 ? '  +  ' + full(m + o.iv) : '');
    };
    const up = (m) => { const r = rolls.get(m); if (r) { r(); rolls.delete(m); } };
    const build = () => {
      [...rolls.values()].forEach((r) => r()); rolls.clear();
      bd = board({ lo: o.start, hi: o.start + 36, onHit: down, onRelease: up });
      holder.replaceChildren(bd.el);
    };
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      const k = KM[e.key.toLowerCase()]; if (k == null) return;
      const m = o.start + 12 + k; held.add(e.key); down(m);
    };
    const ku = (e) => { const k = KM[e.key.toLowerCase()]; if (k != null) up(o.start + 12 + k); held.delete(e.key); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });
    build();
    el.append(
      stage(
        h('div.row', { style: { alignItems: 'flex-end' } },
          h('div.col', { style: { gap: '4px' } }, h('span.marimba-hint', 'Tehnică'), mkOpts(['Lovitură simplă', 'Rulare (ține apăsat)', 'Interval (2 ciocănele)'], o.mode, (i) => { o.mode = i; st.set('mode', i); })),
          sel('Interval', INTERVALS.map(([k, n]) => [k, n]), o.iv, (v) => { o.iv = +v; st.set('iv', o.iv); }),
          sel('Registru', [[36, 'Do2 – Do5 (grav)'], [48, 'Do3 – Do6 (mediu)'], [60, 'Do4 – Do7 (acut)']], o.start, (v) => { o.start = +v; st.set('start', o.start); build(); })),
        h('div.row', { style: { alignItems: 'flex-end' } }, mallets(), dynamics()),
        holder,
        h('p.marimba-hint', 'Tastatură: rândul ', h('kbd', 'A S D F G H J K L ;'), ' = Do Re Mi Fa Sol La Si Do Re Mi (octava a doua a registrului), iar ', h('kbd', 'W E T Y U O P'), ' = lamelele alterate. Pe ecranul tactil derulează lateral pentru restul lamelelor.'),
        msg),
      h('div.note', 'Marimba sună la înălțimea scrisă (spre deosebire de xilofon, care sună o octavă mai sus decât se scrie). Lamelele grave sună mai lung, cele acute se sting repede, de aceea în registrul acut rularea este mai rapidă.'));
  }

  function tabTrain(el) {
    const games = [['Găsește lamela', findGame], ['Ascultă și alege nota', earGame], ['Sus sau jos?', dirGame]];
    const holder = h('div'); let cur = st.get('game', 0);
    const draw = () => { stopAll(); holder.replaceChildren(games[cur][1]()); };
    el.append(h('div.col', mkOpts(games.map((g) => g[0]), cur, (i) => { cur = i; st.set('game', i); draw(); }), holder));
    draw();
  }

  function tabSongs(el) {
    const holder = h('div'); let cur = clamp(st.get('song', 0), 0, SONGS.length - 1);
    const draw = () => { stopAll(); holder.replaceChildren(h('h3', SONGS[cur].t), songPlayer(SONGS[cur])); };
    el.append(h('div.col', sel('Piesa', SONGS.map((s, i) => [i, s.t]), cur, (v) => { cur = +v; st.set('song', cur); draw(); }), holder));
    draw();
  }

  /* ------------------------------------------------------------ demo-uri lecții */
  function demoTour(el) {
    const info = h('p', { 'aria-live': 'polite' }, 'Apasă o lamelă: cele lungi (stânga) sună grav, cele scurte (dreapta) sună acut.');
    const bd = simpleBoard(48, 72, (m) => { info.textContent = full(m) + ' — ' + hz(m) + (m < 55 ? ': lamelă lungă, rezonator lung.' : m > 66 ? ': lamelă scurtă, rezonator scurt.' : '.'); });
    el.append(stage(bd.el, info, mallets()));
  }
  function demoZone(el) {
    const z = (x) => { const d = Math.min(Math.abs(x - 0.224), Math.abs(x - 0.776)); return x > 0.224 && x < 0.776 ? 0.1 + 0.9 * clamp(d / 0.276, 0, 1) : 0.1 + clamp(d, 0, 0.224) * 2; };
    const dot = h('div.dot'), info = h('p', { 'aria-live': 'polite' }, 'Apasă pe lamelă în locuri diferite și compară.'), mt = h('div.marimba-meter', h('i'));
    const zone = h('div.marimba-zone', { onpointerdown: (e) => {
      const r = zone.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, 0, 1), v = z(x);
      strike(60, { zone: v, dur: 1.2 }); dot.style.left = (x * 100) + '%'; dot.classList.add('on'); setTimeout(() => dot.classList.remove('on'), 250);
      mt.firstChild.style.width = Math.round(v * 100) + '%';
      info.textContent = v > 0.85 ? 'Centru: sunet plin, cu fundamentală puternică.' : v < 0.3 ? 'Aproape de nod (dreptul suportului): sunet subțire, fără corp.' : x < 0.224 || x > 0.776 ? 'Spre capăt: sunet mai slab și mai aspru.' : 'Între centru și nod: sunet pe jumătate plin.';
    } }, h('div.nd', { style: { left: '22.4%' } }), h('div.nd', { style: { left: '77.6%' } }), h('span.nt', { style: { left: '22.4%' } }, 'nod (suport)'), h('span.nt', { style: { left: '50%' } }, 'centru'), h('span.nt', { style: { left: '77.6%' } }, 'nod (suport)'), dot);
    el.append(stage(zone, h('span.marimba-hint', 'Cât de plin e sunetul (model simplificat)'), mt, info, h('p.marimba-hint', 'Liniile punctate: aproximativ locurile unde lamela stă pe suporturi (nodurile fundamentalei).')));
  }
  function demoLayout(el) {
    const bd = simpleBoard(48, 84), info = h('p', 'Apasă „Arată Do” ca să vezi toate lamelele Do.');
    el.append(stage(h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { bd.set([48, 60, 72, 84], 'root'); info.textContent = 'Do (C) este lamela naturală din stânga grupului de 2 lamele alterate.'; } }, 'Arată Do'), h('button.btn', { type: 'button', onclick: () => { bd.clear('root'); } }, 'Șterge marcajul')), bd.el, info));
  }
  function demoHands(el) {
    const items = scaleItems(0, 'major', 'up', 60).slice(0, 8).concat([{ m: 67, b: 1 }, { m: 64, b: 1 }, { m: 60, b: 2 }]); items.length = 8;
    const row = stepRow(items), bd = simpleBoard(60, 72); let bpm = 70, pl = null;
    el.append(stage(h('div.row', sel('Tempo', [[50, 'Lent (50)'], [70, 'Mediu (70)'], [100, 'Rapid (100)']], bpm, (v) => { bpm = +v; }), h('button.btn.primary', { type: 'button', onclick: () => { if (pl) pl.stop(); pl = playSeq(items, bpm, (k, it) => { bd.flash(it.m, 'hit', 280); row.mark(k); }, () => row.mark(-1)); } }, 'Ascultă și urmărește'), h('button.btn', { type: 'button', onclick: () => pl && pl.stop() }, 'Stop')), bd.el, row,
      h('p.marimba-hint', 'Mâinile se alternează: D (dreapta, în auriu) și S (stânga, în verde). Cântă și tu pe lamele în același ritm.')));
  }
  function demoRoll(el) {
    const info = h('p', { 'aria-live': 'polite' }, 'Ține apăsat pe o lamelă pentru rulare; ridică degetul ca să oprești.');
    const roll = (m, sec) => { const stop = startRoll(m, () => bd.flash(m, 'hit', 80)); setTimeout(stop, sec * 1000); };
    const bd = board({ lo: 48, hi: 72, onHit: (m) => { const k = 'r' + m; bd.r = bd.r || {}; if (!bd.r[m]) bd.r[m] = startRoll(m, () => bd.flash(m, 'hit', 80)); info.textContent = full(m) + ': aprox. ' + Math.round(rollRate(m)) + ' lovituri pe secundă'; }, onRelease: (m) => { if (bd.r && bd.r[m]) { bd.r[m](); delete bd.r[m]; } } });
    el.append(stage(h('div.row', h('button.btn', { type: 'button', onclick: () => { strike(60, { dur: 1.2 }); } }, 'O lovitură (Do4)'), h('button.btn.primary', { type: 'button', onclick: () => roll(60, 2) }, 'Rulare 2 s (Do4)'), h('button.btn', { type: 'button', onclick: () => roll(48, 2) }, 'Rulare grav (Do3)'), h('button.btn', { type: 'button', onclick: () => roll(72, 2) }, 'Rulare acut (Do5)')),
      bd.el, info, h('p.marimba-hint', 'Viteza afișată este orientativă, doar pentru demonstrație.')));
  }
  function demoDyn(el) {
    const bd = simpleBoard(60, 72);
    const cresc = () => playSeq(scaleItems(0, 'major', 'up', 60).map((x, i) => Object.assign(x, { v: 0.25 + i * 0.105 })), 90, (k, it) => bd.flash(it.m, 'hit', 250));
    el.append(stage(h('div.row', { style: { alignItems: 'flex-end' } }, mallets(),
      h('div.col', { style: { gap: '4px' } }, h('span.marimba-hint', 'Aceeași notă (Do4) la trei dinamici'), h('div.row', DYN.map((d) => h('button.btn', { type: 'button', onclick: () => { strike(60, { vel: d.v }); bd.flash(60); } }, d.l)))),
      h('button.btn.primary', { type: 'button', onclick: cresc }, 'Crescendo pe gamă')), bd.el,
      h('p.marimba-hint', 'Ciocănele moi: sunet cald, rotund (potrivit pentru registrul grav). Ciocănele dure: atac mai clar și mai multe armonice, mai apropiat de xilofon, util în registrul acut.')));
  }
  function demoIntervals(el) {
    let iv = 7; const info = h('p', { 'aria-live': 'polite' }, 'Apasă o lamelă: cântă și nota de la intervalul ales (celălalt ciocănel).');
    const bd = board({ lo: 48, hi: 79, onHit: (m) => { strike(m); strike(m + iv); bd.flash(m); bd.flash(m + iv); info.textContent = ro(m) + ' + ' + ro(m + iv) + ' (' + INTERVALS.find((x) => x[0] === iv)[1] + ')'; } });
    el.append(stage(sel('Interval', INTERVALS.filter((x) => [3, 4, 5, 7, 9, 12].includes(x[0])), iv, (v) => { iv = +v; }), bd.el, info));
  }
  function demoSong(el) { el.append(songPlayer(SONGS[0])); }
  function demoScaleC(el) { el.append(scalePanel({ root: 0, type: 'major', locked: true })); }
  function demoScaleG(el) { el.append(scalePanel({ root: 7, type: 'major', locked: true })); }
  function demoChord(el) { el.append(chordPanel()); }

  /* ------------------------------------------------------------ lecții */
  const lessons = [
    { id: 'ce-este', title: 'Ce este marimba', level: 1, minutes: 6, demo: demoTour, html: `
<p>Marimba este un instrument cu <b>lamele de lemn</b> (de obicei palisandru sau o esență asemănătoare; există și lamele sintetice), așezate ca pe clapele unui pian. Sub fiecare lamelă atârnă un <b>rezonator</b>: un tub metalic acordat pe aceeași notă, care întărește sunetul și îl face cald și rotund.</p>
<ul><li>Lamelele lungi sună grav, cele scurte sună acut, iar rezonatoarele urmează aceeași regulă.</li>
<li>Se cântă cu <b>ciocănele</b> cu cap moale (lână sau fire), de obicei două sau patru, câte unul sau două în fiecare mână.</li>
<li>Marimba de concert are în jur de patru-cinci octave și sună la înălțimea scrisă.</li></ul>
<div class="note"><b>Cum o deosebești.</b> Xilofonul are lamele mai scurte, sunet sec și strălucitor, și sună o octavă mai sus decât se scrie. Vibrafonul are lamele de metal, pedală și motor pentru vibrato. Marimba are sunet adânc, cald și mai lung în grav, fără pedală și fără motor.</div>` },
    { id: 'postura', title: 'Postura și ținerea ciocănelelor', level: 1, minutes: 7, html: `
<p>Stai drept și relaxat, cu picioarele ușor depărtate. Instrumentul trebuie să fie aproximativ la nivelul taliei, ca să poți lovi cu antebrațele aproape orizontale și cu umerii lăsați.</p>
<h4>Ținerea (priza clasică cu două ciocănele)</h4>
<ul><li>Ține ciocănelul între <b>police și arătător</b>, aproximativ într-o treime de la capătul bețișorului: acolo este punctul de sprijin, care lasă ciocănelul să sară liber după lovitură.</li>
<li>Degetele de la mijloc, inelar și mic se strâng lejer în jurul lui; capătul bețișorului stă în palmă.</li>
<li>Palmele privesc în jos. Mișcarea vine din <b>încheietura mâinii</b>, nu din umăr.</li>
<li>Lovește și lasă ciocănelul să revină (rebound): nu apăsa pe lamelă.</li></ul>
<p>Ritmul în care înveți aceste detalii contează mai mult decât viteza. Cere profesorului să-ți corecteze priza la început.</p>` },
    { id: 'locul-loviturii', title: 'Unde lovești lamela', level: 1, minutes: 6, demo: demoZone, html: `
<p>O lamelă este sprijinită pe două suporturi apropiate de <b>noduri</b>, adică zonele care aproape nu vibrează (aproximativ la 22% de fiecare capăt). Cel mai plin sunet îl obții lovind în <b>centru</b>.</p>
<ul><li>Lovitura în centru: sunet plin, cu fundamentala clară.</li>
<li>Lovitura aproape de nod: sunet subțire și slab.</li>
<li>Lovitura la capăt: sunet mai slab și mai aspru.</li>
<li>Pe lamelele alterate (rândul din spate) lovești în centrul părții libere, nu în dreptul suportului.</li></ul>
<p>Demo-ul de mai jos este un model simplificat: arată tendința, nu o măsurătoare.</p>` },
    { id: 'dispunerea', title: 'Dispunerea lamelelor și numele notelor', level: 1, minutes: 6, demo: demoLayout, html: `
<p>Lamelele sunt așezate ca la pian: <b>rândul din față</b> are notele naturale (Do Re Mi Fa Sol La Si), <b>rândul din spate</b> are cele alterate (diezi și bemoli), în grupuri de 2 și 3.</p>
<ul><li>Do (C) este lamela naturală din stânga grupului de <b>2</b> lamele alterate.</li>
<li>Între Mi–Fa și Si–Do nu există lamelă alterată (acolo distanța este un semiton).</li>
<li>Do central (Do4, C4) are 261,6 Hz. Marimba sună exact cum este scris.</li></ul>
<p>Pe instrumentul de aici lamelele sunt etichetate cu numele românesc și litera internațională (C = Do, D = Re, E = Mi, F = Fa, G = Sol, A = La, B = Si).</p>` },
    { id: 'alternare', title: 'Mâinile alternate (dreapta–stânga)', level: 1, minutes: 7, demo: demoHands, html: `
<p>Regula de bază: <b>alternezi mâinile</b> (D S D S…). Începe cu mâna pe care o simți mai sigură, dar practică și varianta cu stânga.</p>
<ul><li>Fiecare mână lovește lamelele din zona ei; când gama urcă, mâinile se întâlnesc și una trece peste cealaltă (dreapta deasupra) fără să se lovească.</li>
<li>Începe lent, cu metronomul, cu lovituri egale ca volum.</li>
<li>Când trebuie să ajungi departe, mută-ți și picioarele, nu doar brațele.</li></ul>
<p>Exercițiu: cântă în demo primele opt note ale gamei Do, atent la alternarea D S.</p>` },
    { id: 'gama-do', title: 'Prima gamă: Do major', level: 1, minutes: 8, demo: demoScaleC, html: `
<p>Gama Do major folosește doar lamele din rândul din față: Do Re Mi Fa Sol La Si Do. Distanțele sunt <b>T T ½ T T T ½</b> (T = ton, ½ = semiton), cele două semitonuri fiind între Mi–Fa și Si–Do.</p>
<ul><li>Urcă și coboară în același tempo, alternând mâinile.</li>
<li>Ascultă dacă toate loviturile au același volum și aceeași claritate.</li>
<li>Crește tempoul treptat, doar dacă sunetul rămâne egal.</li></ul>
<p>Poți schimba și tonica din tabul „Game”, ca să vezi aceeași formulă în alte game.</p>` },
    { id: 'rularea', title: 'Rularea (tremolo)', level: 2, minutes: 9, demo: demoRoll, html: `
<p>Lemnul se stinge repede, așa că notele lungi se cântă cu <b>rulare</b>: lovituri foarte rapide, alternate, pe aceeași lamelă (D S D S…), atât de apropiate încât se aud ca un sunet continuu.</p>
<ul><li>În registrul grav rularea poate fi mai lentă, în registrul acut trebuie mai rapidă, fiindcă sunetul se stinge mai repede.</li>
<li>Loviturile rămân mici și egale; nu apăsa pe lamelă.</li>
<li>Un crescendo se face crescând înălțimea ciocănelelor, nu viteza.</li>
<li>Oprește rularea cu o lovitură finală puțin mai accentuată, pe timp.</li></ul>` },
    { id: 'ciocanele-dinamica', title: 'Ciocănele și dinamică', level: 2, minutes: 7, demo: demoDyn, html: `
<p>Sunetul depinde de <b>ciocănel</b> și de <b>înălțimea ridicată</b> a lui. Cu cât ridici mai sus, cu atât lovitura e mai tare (f); aproape de lamelă ai sunet încet (p).</p>
<ul><li>Ciocănele moi (lână): sunet cald, potrivit mai ales pentru registrul grav și melodii legate.</li>
<li>Ciocănele mai dure: atac mai clar, potrivit pentru viteză și pentru registrul acut.</li>
<li>Muzicienii folosesc adesea mai multe perechi și le schimbă în funcție de piesă.</li></ul>
<p>Încearcă demo-ul: aceeași notă la p, mf, f, apoi un crescendo pe gamă.</p>` },
    { id: 'intervale', title: 'Intervale cu două ciocănele', level: 2, minutes: 8, demo: demoIntervals, html: `
<p>Cu un ciocănel în fiecare mână poți lovi două lamele deodată. Distanța dintre ele se numește <b>interval</b>.</p>
<ul><li>Terță mare: 4 semitonuri (Do–Mi); terță mică: 3 (Do–Mi♭).</li>
<li>Cvintă perfectă: 7 semitonuri (Do–Sol); octavă: 12 (Do–Do).</li>
<li>Reține distanța dintre mâini ca pe o formă și mută-o împreună, păstrând încheieturile relaxate.</li>
<li>Cele două ciocănele trebuie să lovească simultan și cu aceeași forță.</li></ul>` },
    { id: 'prima-piesa', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 10, demo: demoSong, html: `
<p>Tema din „Oda bucuriei” (Beethoven, Simfonia a 9-a) este în domeniul public și se cântă în Do major, fără alterații, pe lamele din octava a 4-a.</p>
<ul><li>Mai întâi ascultă piesa, apoi folosește „Cântă tu” pentru a o cânta lamelă cu lamelă.</li>
<li>Alternează mâinile și caută frazele (patru măsuri fiecare).</li>
<li>Ținte: tempo lent și egal, apoi creșterea tempoului. Mai multe piese găsești în tabul „Piese”.</li></ul>` },
    { id: 'gama-sol', title: 'Game cu diez: Sol major și Fa♯', level: 2, minutes: 8, demo: demoScaleG, html: `
<p>Gama Sol major are un singur diez: <b>Fa♯</b>. Pe marimba este lamela alterată din rândul din spate, între Fa și Sol.</p>
<ul><li>Formula rămâne aceeași: T T ½ T T T ½.</li>
<li>Prima oară trece de la Fa♯ la Sol încet: mâna care lovește Fa♯ trebuie să ajungă în rândul din spate, deci apropie-te de instrument.</li>
<li>Încearcă și La minor natural (aceleași note ca Do major, dar pornind de la La).</li></ul>` },
    { id: 'acorduri', title: 'Acorduri și arpegii', level: 3, minutes: 10, demo: demoChord, html: `
<p>Un acord are cel puțin trei note. Cu două ciocănele cânți acordul <b>pe rând</b> (arpegiu) sau în <b>perechi</b> de note. Acordul major are formula 0–4–7 (tonică, terță mare, cvintă); cel minor 0–3–7.</p>
<ul><li>Începe cu arpegii lente, apoi cu perechi (tonică + cvintă).</li>
<li>Poți rula acordul distribuind notele între mâini.</li>
<li>Cu <b>patru ciocănele</b> poți lovi acordul întreg; este o tehnică separată, cu prize speciale, de învățat cu profesorul.</li></ul>
<p>În tabul „Acorduri” găsești toate tipurile și lista de intervale.</p>` },
  ];

  S.register({
    id: ID, name: 'Marimba', family: 'Percuție',
    tagline: 'Lamele de lemn cu rezonatoare, sunet cald și rotund.',
    intro: 'Marimba este un instrument cu lamele de lemn și rezonatoare tubulare. Aici înveți ținerea ciocănelelor, gamele, rularea și primele piese.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabSongs },
      { id: 'game', label: 'Game', render: (el) => el.append(scalePanel()) },
      { id: 'acorduri', label: 'Acorduri', render: (el) => el.append(chordPanel()) },
    ],
  });
})();
