/* SPDX-License-Identifier: Apache-2.0 */
/* Shakuhachi — flaut vertical japonez din bambus, 4 găuri în față + 1 pe spate. Modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Gărzi: [deget mare (spate), 1 (sus) .. 4 (jos)]; x = acoperită, o = deschisă.
  // Schemă orientativă pentru modelul standard „1.8” (Re4 ca notă de bază); detaliile variază: verifică cu un profesor.
  const NOTES = [
    { k: 'ro', n: 'Ro', m: 62, f: 'xxxxx' },
    { k: 'tsu', n: 'Tsu', m: 65, f: 'xxxxo' },
    { k: 're', n: 'Re', m: 67, f: 'xxxoo' },
    { k: 'chi', n: 'Chi', m: 69, f: 'xoxoo' },
    { k: 'ri', n: 'Ri', m: 72, f: 'ooxoo' },
  ];
  const byF = {}; NOTES.forEach((n) => (byF[n.f] = n));
  const roName = (m) => M.ro(m) + ' (' + M.name(m, false) + ')';
  const full = (n, hi) => n.n + (hi ? ' kan' : '') + ' = ' + roName(n.m + (hi ? 12 : 0));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const hz = (m, c) => 440 * Math.pow(2, (m - 69 + (c || 0) / 100) / 12);

  // Ce notă dă o digitație: exactă sau apropiată (prima gaură deschisă de sus).
  function recognize(f) {
    if (byF[f]) return { note: byF[f], exact: true };
    const i = f.slice(1).indexOf('o');
    const near = i < 0 ? NOTES[0] : [NOTES[4], NOTES[3], NOTES[2], NOTES[1]][i];
    return { note: near, exact: false };
  }

  /* ================= sunet ================= */
  let wave = null, nbuf = null;
  const live = new Set();
  function stopAll() { [...live].forEach((v) => v.stop()); live.clear(); }

  /* Voce de shakuhachi: sunet cald, parțiale puține + mult suflu (zgomot filtrat).
     o: when, dur (null = ținut), breath 0..1, air 0..1 (cât suflu zgomotos), cents (meri < 0 < kari), att, vib */
  function voice(m, o) {
    o = o || {};
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), f = hz(m);
    if (!wave) {
      const p = [1, 0.4, 0.14, 0.06, 0.03], re = new Float32Array(p.length + 1), im = new Float32Array(p.length + 1);
      p.forEach((a, i) => (im[i + 1] = a)); wave = c.createPeriodicWave(re, im);
      nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    let breath = o.breath == null ? 0.7 : o.breath, cents = o.cents || 0, air = o.air == null ? 0.4 : o.air;
    const osc = c.createOscillator(), lp = c.createBiquadFilter(), env = c.createGain();
    osc.setPeriodicWave(wave); osc.frequency.value = f; osc.detune.setValueAtTime(cents - 40, t); osc.detune.linearRampToValueAtTime(cents, t + 0.12);
    lp.type = 'lowpass'; lp.Q.value = 0.5;
    const tone = () => Math.max(900, f * (6 + cents / 25) * (0.5 + breath));
    lp.frequency.value = tone();
    const peakOf = () => 0.26 * (0.12 + 0.88 * breath * breath);
    const att = o.att || 0.09;
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peakOf(), t + att);
    const src = c.createBufferSource(); src.buffer = nbuf; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(f * 2.2, 6000); bp.Q.value = 1.1;
    const ng = c.createGain(); const nOf = () => (0.03 + 0.2 * air) * (0.3 + breath);
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(nOf(), t + att * 0.7);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib == null ? 6 : o.vib, t + 0.9); lfo.connect(lg); lg.connect(osc.detune);
    osc.connect(lp); lp.connect(env); env.connect(A.out); src.connect(bp); bp.connect(ng); ng.connect(A.out);
    osc.start(t); lfo.start(t); src.start(t, Math.random() * 0.5);
    let ended = false;
    const end = (at) => { try { osc.stop(at); lfo.stop(at); src.stop(at); } catch (e) {} };
    const v = {
      stop() { if (ended) return; ended = true; live.delete(v); const n = c.currentTime; [env.gain, ng.gain].forEach((g) => { g.cancelScheduledValues(n); g.setTargetAtTime(0, n, 0.05); }); end(Math.max(n, t) + 0.4); },
      setMidi(mm) { const n = c.currentTime; osc.frequency.cancelScheduledValues(n); osc.frequency.setTargetAtTime(hz(mm), n, 0.02); bp.frequency.setTargetAtTime(Math.min(hz(mm) * 2.2, 6000), n, 0.03); },
      setCents(cc) { cents = cc; osc.detune.setTargetAtTime(cc, c.currentTime, 0.05); lp.frequency.setTargetAtTime(tone(), c.currentTime, 0.05); },
      setBreath(b) { breath = b; const n = c.currentTime; env.gain.setTargetAtTime(peakOf(), n, 0.05); ng.gain.setTargetAtTime(nOf(), n, 0.05); lp.frequency.setTargetAtTime(tone(), n, 0.05); },
    };
    if (o.dur != null) { const e = t + o.dur; env.gain.setTargetAtTime(0, e, 0.1); ng.gain.setTargetAtTime(0, e, 0.1); end(e + 0.7); osc.onended = () => { ended = true; live.delete(v); }; }
    live.add(v); S.onLeave(stopAll);
    return v;
  }

  // Redă o frază [{m, d (timpi), cents, br (respirație după), rest}] — returnează {stop}.
  function playPhrase(ev, bpm, onStep, onEnd) {
    const c = A.ctx(), sp = 60 / bpm; let t = c.currentTime + 0.08; const timers = [];
    ev.forEach((e, i) => {
      const d = e.d * sp, delay = Math.max(0, (t - c.currentTime) * 1000);
      timers.push(setTimeout(() => onStep && onStep(i), delay));
      if (!e.rest) voice(e.m, { when: t, dur: Math.max(0.1, d * (e.br ? 0.82 : 0.95)), cents: e.cents, breath: e.b == null ? 0.7 : e.b, att: e.soft ? 0.18 : 0.09 });
      t += d + (e.br ? 0.35 : 0);
    });
    timers.push(setTimeout(() => { onStep && onStep(-1); onEnd && onEnd(); }, Math.max(0, (t - c.currentTime) * 1000) + 100));
    const r = { stop() { timers.forEach(clearTimeout); stopAll(); onStep && onStep(-1); onEnd && onEnd(); } };
    S.onLeave(() => timers.forEach(clearTimeout));
    return r;
  }
  const seq = (str) => str.trim().split(/\s+/).map((tk) => { // "Ro:2 Tsu:1:b Re:1:s" b = respirație, s = atac moale, r = pauză, K = octava sus
    const p = tk.split(':'), hi = p[0].endsWith('+'), name = p[0].replace('+', '');
    if (name === '_') return { rest: true, d: parseFloat(p[1] || 1) };
    const n = NOTES.find((x) => x.n === name);
    return { m: n.m + (hi ? 12 : 0), d: parseFloat(p[1] || 1), br: (p[2] || '').includes('b'), soft: (p[2] || '').includes('s') };
  });

  /* ================= stil ================= */
  if (!document.getElementById('shakuhachi-css')) {
    const st = document.createElement('style'); st.id = 'shakuhachi-css';
    st.textContent = `
.shaku-wrap{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start}
.shaku-holes{display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px 18px;border-radius:40px;background:linear-gradient(90deg,#4a3b22,#6f5a33 45%,#4a3b22);position:relative}
.shaku-holes:before{content:"";position:absolute;top:-6px;left:50%;width:34px;height:12px;margin-left:-17px;border-radius:50% 50% 0 0;background:#2b2314}
.shaku-hole{width:44px;height:44px;border-radius:50%;border:3px solid #1b150b;background:#e8d9b0;color:#14201e;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;touch-action:manipulation;font-size:.8rem;padding:0}
.shaku-hole[aria-pressed="true"]{background:#1b150b;color:#e8d9b0}
.shaku-hole.thumb{border-style:dashed;margin-bottom:6px}
.shaku-hole.sm{width:30px;height:30px;font-size:.7rem;border-width:2px;cursor:default}
.shaku-mini{display:inline-flex;flex-direction:column;gap:3px;align-items:center;padding:6px 8px;border-radius:16px;background:#5a4727}
.shaku-ctl{display:flex;flex-direction:column;gap:12px;flex:1;min-width:230px}
.shaku-big{font-family:var(--font-display);font-size:1.9rem;line-height:1.1;min-height:2.1rem}
.shaku-blow{min-height:56px;font-size:1.05rem;touch-action:none;user-select:none}
.shaku-meter{height:16px;border-radius:8px;background:#1d2b28;position:relative;overflow:hidden}
.shaku-meter i{position:absolute;top:0;bottom:0;background:#e0a443;opacity:.9}
.shaku-meter b{position:absolute;top:0;bottom:0;width:4px;background:#fff;margin-left:-2px}
.shaku-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.shaku-opt{min-height:44px;min-width:64px}
.shaku-seq{display:flex;gap:6px;flex-wrap:wrap}
.shaku-seq span{color:var(--ink);padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--surface);font-weight:600;min-width:40px;text-align:center}
.shaku-seq span.on{background:var(--brass-soft);border-color:var(--brass)}
.shaku-tab td,.shaku-tab th{padding:8px 10px;text-align:left;border-bottom:1px solid var(--line)}
.shaku-tab{border-collapse:collapse;width:100%}
.shaku-score{display:flex;gap:16px;flex-wrap:wrap}
.shaku-score .num{font-size:1.3rem}
.shaku-demo{display:flex;flex-direction:column;gap:12px}`;
    document.head.append(st);
  }

  /* ================= UI comune ================= */
  const holeEl = (state, i, onTap, small) => {
    const b = h(small ? 'span.shaku-hole.sm' + (i === 0 ? '.thumb' : '') : 'button.shaku-hole' + (i === 0 ? '.thumb' : ''), {
      type: small ? null : 'button', 'aria-pressed': state[i] === 'x' ? 'true' : 'false', 'aria-label': (i === 0 ? 'Deget mare, spate' : 'Gaura ' + i) + (state[i] === 'x' ? ', acoperită' : ', deschisă'),
      title: i === 0 ? 'Gaura din spate (deget mare)' : 'Gaura ' + i, onpointerdown: small ? null : (e) => { e.preventDefault(); onTap(i); },
    }, i === 0 ? 'T' : String(i));
    if (small && state[i] === 'x') b.setAttribute('aria-pressed', 'true');
    return b;
  };
  function miniF(f) { // schema statică a unei digitații
    const w = h('span.shaku-mini'); for (let i = 0; i < 5; i++) w.append(holeEl(f.split(''), i, null, true)); return w;
  }
  const noteBtns = (onPick, cls) => h('div.shaku-row', NOTES.map((n) => h('button.btn.shaku-opt' + (cls || ''), { type: 'button', onclick: () => onPick(n) }, n.n)));
  function record(key, val) { const b = S.store.get('shakuhachi.' + key, 0); if (val > b) { S.store.set('shakuhachi.' + key, val); return true; } return false; }

  // Instrument interactiv (folosit în tab și, redus, în lecții). cfg: {octave, meri, status}
  function playable(el, cfg) {
    cfg = cfg || {};
    const st = ['x', 'x', 'x', 'x', 'x']; let hi = false, cents = 0, breath = 0.7, v = null, blowing = false;
    const holes = h('div.shaku-holes'), big = h('div.shaku-big', { 'aria-live': 'polite' }, '—'), sub = h('div.muted.small');
    const cur = () => { const r = recognize(st.join('')); return { r, m: r.note.m + (hi ? 12 : 0) }; };
    function refresh() {
      const { r, m } = cur();
      [...holes.children].forEach((b, i) => { b.setAttribute('aria-pressed', st[i] === 'x'); });
      big.textContent = r.note.n + (hi ? ' kan' : '') + ' · ' + roName(m);
      sub.textContent = (r.exact ? 'Digitație standard.' : 'Combinație neobișnuită: afișez nota cea mai apropiată (prima gaură deschisă de sus).') + (cents < -20 ? ' Meri: capul plecat, sunet mai întunecat și mai jos.' : cents > 20 ? ' Kari: capul ridicat, sunet mai luminos și mai sus.' : '');
      if (v) v.setMidi(m);
    }
    const tap = (i) => { st[i] = st[i] === 'x' ? 'o' : 'x'; refresh(); };
    for (let i = 0; i < 5; i++) holes.append(holeEl(st, i, tap));
    const start = () => { if (blowing) return; blowing = true; blow.setAttribute('aria-pressed', 'true'); v = voice(cur().m, { dur: null, breath, cents }); };
    const stop = () => { if (!blowing) return; blowing = false; blow.setAttribute('aria-pressed', 'false'); if (v) v.stop(); v = null; };
    const blow = h('button.btn.primary.shaku-blow', { type: 'button', 'aria-pressed': 'false', onpointerdown: (e) => { e.preventDefault(); start(); }, onpointerup: stop, onpointercancel: stop, onpointerleave: stop, oncontextmenu: (e) => e.preventDefault() }, 'Suflă (ține apăsat sau Spațiu)');
    const chin = h('input', { type: 'range', min: -150, max: 60, step: 5, value: 0, 'aria-label': 'Poziția bărbiei: meri sau kari', oninput: (e) => { cents = +e.target.value; cl.textContent = (cents > 0 ? '+' : '') + cents + ' cenți'; if (v) v.setCents(cents); refresh(); } });
    const cl = h('span.num', '0 cenți');
    const br = h('input', { type: 'range', min: 20, max: 100, step: 1, value: 70, 'aria-label': 'Puterea suflului', oninput: (e) => { breath = e.target.value / 100; if (v) v.setBreath(breath); } });
    const oct = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hi = !hi; oct.setAttribute('aria-pressed', hi); oct.textContent = hi ? 'Registru sus (kan)' : 'Registru jos (otsu)'; refresh(); } }, 'Registru jos (otsu)');
    const keys = { q: 0, a: 1, s: 2, d: 3, f: 4 };
    const kd = (e) => { if (e.target.closest && e.target.closest('input,select,textarea')) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) start(); return; } if (e.repeat || e.ctrlKey || e.metaKey) return; const i = keys[e.key.toLowerCase()]; if (i != null) tap(i); };
    const ku = (e) => { if (e.code === 'Space') stop(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); stop(); });
    const side = h('div.shaku-ctl', big, sub, blow,
      h('label.field', 'Bărbie: meri (jos) ← → kari (sus) ', chin, h('span.small', cl)),
      h('label.field', 'Suflu', br),
      cfg.octave === false ? null : h('div.shaku-row', oct),
      h('div.small.muted', 'Taste: Q = deget mare (spate), A S D F = găurile 1–4, Spațiu = suflu. Apasă o gaură pentru a o acoperi sau a o deschide.'),
      h('div.shaku-row', NOTES.map((n) => h('button.btn.shaku-opt', { type: 'button', onclick: () => { for (let i = 0; i < 5; i++) st[i] = n.f[i]; refresh(); }, title: 'Setează digitația ' + n.n }, n.n))));
    el.append(h('div.stage', h('div.shaku-wrap', h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' } }, h('div.small.muted', 'față: găurile 1–4 · spate: T'), holes), side)));
    refresh();
  }

  /* ================= demo-uri pentru lecții ================= */
  const demos = {
    anatomie(el) {
      const info = h('p.note', 'Atinge o parte pentru explicație.'); const T = {
        'Utaguchi': 'Capătul de sus, tăiat oblic, cu o margine ascuțită. Aerul se rupe pe această muchie, ca la o sticlă; nu există piesă separată sau limbă.',
        'Gaura 1–4': 'Patru găuri în față, acoperite cu vârful degetelor (nu cu falanga).',
        'Gaura T': 'Gaura din spate, acoperită cu degetul mare stâng.',
        'Tubul': 'Tub de bambus, de obicei cu rădăcina la capătul de jos. Lungimea determină nota de bază: la modelul „1.8” este de aproximativ 54,5 cm (1,8 shaku), cu Re (D) ca notă de bază.',
      };
      el.append(h('div.shaku-demo', h('div.shaku-row', Object.keys(T).map((k) => h('button.btn.shaku-opt', { type: 'button', onclick: () => (info.textContent = k + ': ' + T[k]) }, k))), info));
    },
    tinere(el) { el.append(h('div.shaku-demo', h('div.small', 'Mâna stângă sus, dreapta jos. Împărțirea găurilor:'), h('div.shaku-row', ['T (spate): degetul mare stâng', '1 și 2: mâna stângă', '3 și 4: mâna dreaptă'].map((t, i) => h('span.chip', t))), h('p.muted.small', 'Ținere uzuală; unii cântăreți își aleg mâna de sus după confort. Verifică cu un profesor dacă ai dubii.'))); },
    embusura(el) {
      let v = null; const lab = h('div.shaku-big', 'Unghi mediu'), sl = h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': 'Unghiul aerului față de muchie', oninput: (e) => { const a = +e.target.value; lab.textContent = a < 25 ? 'Prea mult aer afară: sunet suflat, șoptit' : a > 75 ? 'Prea mult aer în tub: sunet înăbușit și slab' : 'Aer pe muchie: sunet plin'; if (v) { v.stop(); v = voice(62, { dur: null, air: a < 25 ? 1 : a > 75 ? 0.05 : 0.35, breath: a > 75 ? 0.3 : 0.7 }); } } });
      const b = h('button.btn.primary.shaku-blow', { type: 'button', onclick: () => { if (v) { v.stop(); v = null; b.textContent = 'Ascultă sunetul'; } else { const a = +sl.value; v = voice(62, { dur: null, air: a < 25 ? 1 : a > 75 ? 0.05 : 0.35, breath: a > 75 ? 0.3 : 0.7 }); b.textContent = 'Oprește'; } } }, 'Ascultă sunetul');
      S.onLeave(() => { if (v) v.stop(); v = null; });
      el.append(h('div.stage.shaku-demo', h('div', 'Mișcă bărbia: unghiul aerului schimbă timbrul (ilustrare sonoră simplificată).'), sl, lab, b));
    },
    tonlung(el) {
      let v = null; const bar = h('div.shaku-meter', h('b')), b = h('button.btn.primary.shaku-blow', { type: 'button', onclick: () => { if (v) { v.stop(); v = null; b.textContent = 'Pornește un ton Ro lung'; } else { v = voice(62, { dur: null, breath: 0.7 }); b.textContent = 'Oprește'; } } }, 'Pornește un ton Ro lung');
      S.onLeave(() => { if (v) v.stop(); v = null; });
      el.append(h('div.stage.shaku-demo', h('div.small', 'Ascultă un ton stabil: egal ca volum și înălțime. Scopul tău: același lucru, 10–15 secunde.'), b));
    },
    note(el) { const i = h('div'); playable(i, { octave: false }); el.append(i); },
    meri(el) {
      const out = h('p.note', 'Ro, apoi meri (jos), apoi kari (sus).'); const go = (cents, lab) => { voice(62, { dur: 1.6, cents, breath: cents < 0 ? 0.55 : 0.75 }); out.textContent = lab; };
      el.append(h('div.stage.shaku-demo', h('div.shaku-row',
        h('button.btn.shaku-opt', { type: 'button', onclick: () => go(0, 'Ro neutru (0 cenți).') }, 'Neutru'),
        h('button.btn.shaku-opt', { type: 'button', onclick: () => go(-60, 'Meri: cam −60 cenți, mai întunecat.') }, 'Meri'),
        h('button.btn.shaku-opt', { type: 'button', onclick: () => go(35, 'Kari: cam +35 cenți, mai luminos.') }, 'Kari')), out));
    },
    dinamica(el) {
      const mk = (lab, ev) => h('button.btn.shaku-opt', { type: 'button', onclick: () => { const c = A.ctx(), t = c.currentTime + 0.05, v = voice(67, { when: t, dur: null, breath: ev[0] }); ev.forEach((b, i) => setTimeout(() => v.setBreath(b), i * 700)); setTimeout(() => v.stop(), ev.length * 700); } }, lab);
      el.append(h('div.stage.shaku-demo', h('div.shaku-row', mk('Crescendo', [0.3, 0.5, 0.7, 0.95]), mk('Decrescendo', [0.95, 0.7, 0.5, 0.3]), mk('Umflat (messa di voce)', [0.3, 0.7, 0.95, 0.7, 0.3])), h('p.small.muted', 'Un singur sunet, cu suflul schimbat în timp.')));
    },
    kan(el) { const out = h('p.note', 'Ro jos, apoi Ro kan (octava sus): aceeași digitație, suflu mai ferm și puțin mai îngust.'); el.append(h('div.stage.shaku-demo', h('div.shaku-row', h('button.btn.shaku-opt', { type: 'button', onclick: () => voice(62, { dur: 1.8 }) }, 'Ro (jos)'), h('button.btn.shaku-opt', { type: 'button', onclick: () => voice(74, { dur: 1.8, breath: 0.85 }) }, 'Ro kan (sus)')), out)); },
    fraza(el) { phraseDemo(el, 'Ro:3:b Tsu:2 Re:3:b Ro:4', 50); },
    piesa(el) { phraseDemo(el, PIECES[0].seq, PIECES[0].bpm); },
  };
  function phraseDemo(el, str, bpm) {
    const ev = seq(str), box = h('div.shaku-seq'), spans = ev.map((e) => h('span', e.rest ? 'ma' : (NOTES.find((n) => n.m === (e.m > 72 + 2 ? e.m - 12 : e.m)) || {}).n + (e.m >= 74 ? '+' : '') + (e.br ? ' ’' : '')));
    box.append(...spans); let pl = null;
    const b = h('button.btn.primary.shaku-opt', { type: 'button', onclick: () => { if (pl) { pl.stop(); pl = null; return; } b.textContent = 'Oprește'; pl = playPhrase(ev, bpm, (i) => spans.forEach((s, j) => s.classList.toggle('on', j === i)), () => { pl = null; b.textContent = 'Ascultă'; }); } }, 'Ascultă');
    el.append(h('div.stage.shaku-demo', box, h('div.small.muted', '’ = respirație. Fiecare notă ține câțiva timpi.'), b));
  }

  /* ================= piese (originale) ================= */
  const PIECES = [
    { id: 'p1', title: 'Cinci pași (motiv original)', bpm: 54, seq: 'Ro:2 Tsu:2 Re:2 Chi:2:b Ri:3:b Chi:2 Re:2 Tsu:2 Ro:4', note: 'Urcă și coboară cele cinci note. Fiecare notă ține 2 timpi; respiră la semnul de respirație.' },
    { id: 'p2', title: 'Ro lung, ecou scurt (motiv original)', bpm: 48, seq: 'Ro:4:b Tsu:1 Ro:1 Re:2:b Tsu:2 Ro:4', note: 'Un ton lung, apoi o întrebare scurtă. Lasă pauze: în muzica japoneză, tăcerea (ma) contează.' },
    { id: 'p3', title: 'Dialog Tsu – Chi (motiv original)', bpm: 60, seq: 'Tsu:2 Chi:2 Tsu:1 Re:1 Ro:2:b Re:2 Chi:2 Ri:2 Chi:2:b Re:2 Tsu:4', note: 'Salturi mai mari, mai multe schimbări de digitație.' },
    { id: 'p4', title: 'Cu kan (motiv original)', bpm: 56, seq: 'Ro:2 Re:2 Chi:2:b Ro+:3:b Chi:2 Re:2 Tsu:2 Ro:4', note: 'Ro+ este octava de sus (kan): aceeași digitație ca Ro, cu suflu mai ferm.' },
  ];

  /* ================= taburi ================= */
  function tabPlay(el) { playable(el); }

  function tabTrain(el) {
    const mode = S.store.get('shakuhachi.mode', 'fing'); let sc = { ok: 0, n: 0, str: 0 }, q = null;
    const stage = h('div.stage'), top = h('div.shaku-row'), score = h('div.shaku-score'), body = h('div'), fb = h('div.note', { 'aria-live': 'polite' }, 'Alege un mod și răspunde.');
    const MODES = [['fing', 'Digitație → notă'], ['ear', 'După ureche'], ['mk', 'Meri sau kari?']];
    MODES.forEach(([id, lab]) => top.append(h('button.btn.shaku-opt', { type: 'button', 'aria-pressed': id === mode, onclick: () => { S.store.set('shakuhachi.mode', id); el.replaceChildren(); tabTrain(el); } }, lab)));
    const rec = () => 'rec.' + mode;
    function upd() { score.replaceChildren(h('div', 'Corecte ', h('span.num', sc.ok + '/' + sc.n)), h('div', 'Serie ', h('span.num', sc.str)), h('div', 'Record serie ', h('span.num', S.store.get('shakuhachi.' + rec(), 0)))); }
    function done(ok) { sc.n++; if (ok) { sc.ok++; sc.str++; if (record(rec(), sc.str)) fb.textContent += ' Record nou!'; } else sc.str = 0; upd(); }
    function nextQ() {
      body.replaceChildren(); fb.className = 'note';
      if (mode === 'fing') {
        q = pick(NOTES); body.append(h('p', 'Ce notă dă această digitație? (T = spate, 1–4 = față; plin = acoperit)'), miniF(q.f), h('div', { style: { height: '10px' } }), noteBtns((n) => { const ok = n === q; fb.className = 'note ' + (ok ? 'good' : 'bad'); fb.textContent = ok ? 'Corect: ' + full(q) + '.' : 'Nu: era ' + full(q) + '.'; voice(q.m, { dur: 1.2 }); done(ok); setTimeout(nextQ, 1500); }));
      } else if (mode === 'ear') {
        q = pick(NOTES); body.append(h('div.shaku-row', h('button.btn.primary.shaku-opt', { type: 'button', onclick: () => voice(q.m, { dur: 1.4 }) }, 'Ascultă'), h('button.btn.shaku-opt', { type: 'button', onclick: () => voice(62, { dur: 1.2 }) }, 'Referință: Ro')), h('p', 'Care notă ai auzit?'), noteBtns((n) => { const ok = n === q; fb.className = 'note ' + (ok ? 'good' : 'bad'); fb.textContent = ok ? 'Corect: ' + full(q) + '.' : 'Nu: era ' + full(q) + '.'; done(ok); setTimeout(nextQ, 1400); }));
        setTimeout(() => { try { voice(q.m, { dur: 1.4 }); } catch (e) {} }, 0);
      } else {
        q = { n: pick(NOTES), meri: Math.random() < 0.5 }; body.append(h('button.btn.primary.shaku-opt', { type: 'button', onclick: () => { voice(q.n.m, { dur: 1.2 }); voice(q.n.m, { when: A.now() + 1.5, dur: 1.2, cents: q.meri ? -70 : 45, breath: q.meri ? 0.55 : 0.75 }); } }, 'Ascultă perechea'), h('p', 'A doua notă este față de prima mai joasă și mai întunecată (meri) sau mai înaltă și mai luminoasă (kari)?'),
          h('div.shaku-row', [['Meri', true], ['Kari', false]].map(([lab, v]) => h('button.btn.shaku-opt', { type: 'button', onclick: () => { const ok = v === q.meri; fb.className = 'note ' + (ok ? 'good' : 'bad'); fb.textContent = ok ? 'Corect.' : 'Nu: era ' + (q.meri ? 'meri' : 'kari') + '.'; done(ok); setTimeout(nextQ, 1200); } }, lab))));
      }
    }
    stage.append(top, score, body, fb); el.append(stage); upd(); nextQ();
    // Ton lung: mini-joc
    const g = h('div.stage'), band = h('div.shaku-meter'), zone = h('i'), cursor = h('b'), res = h('div.note', 'Ton lung: ține indicatorul alb în zona aurie mișcând cursorul de suflu. Zona se deplasează încet, ca un suflu care se schimbă.');
    band.append(zone, cursor); const sl = h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': 'Suflu' });
    let raf = 0, v = null, t0 = 0, inn = 0, tot = 0;
    const btn = h('button.btn.primary.shaku-opt', { type: 'button', onclick: () => { if (raf) return end(); v = voice(62, { dur: null, breath: 0.6 }); t0 = performance.now(); inn = tot = 0; btn.textContent = 'Oprește'; loop(); } }, 'Start ton lung (20 s)');
    function end() { cancelAnimationFrame(raf); raf = 0; if (v) v.stop(); v = null; btn.textContent = 'Start ton lung (20 s)'; if (tot) { const p = Math.round((100 * inn) / tot); res.textContent = 'Stabilitate: ' + p + '%.' + (record('rec.long', p) ? ' Record nou!' : ' Record: ' + S.store.get('shakuhachi.rec.long', 0) + '%.'); } }
    function loop() {
      const t = (performance.now() - t0) / 1000, ctr = 50 + 22 * Math.sin(t * 0.7) + 8 * Math.sin(t * 1.9), w = 22, val = +sl.value;
      zone.style.left = ctr - w / 2 + '%'; zone.style.width = w + '%'; cursor.style.left = val + '%'; tot++; if (Math.abs(val - ctr) <= w / 2) inn++;
      if (v) v.setBreath(0.25 + 0.7 * (val / 100));
      if (t >= 20) return end(); raf = requestAnimationFrame(loop);
    }
    S.onLeave(() => { cancelAnimationFrame(raf); raf = 0; if (v) v.stop(); v = null; });
    g.append(h('div.eyebrow', 'Ton lung'), btn, band, sl, res); el.append(g);
  }

  function tabPieces(el) {
    const bpmEl = h('select.input', { 'aria-label': 'Tempo' }, [['lent', 0.75], ['normal', 1], ['mai rapid', 1.25]].map(([t, f], i) => h('option', { value: f, selected: i === 1 }, t)));
    el.append(h('div.card', h('p', 'Motive originale scurte, în pentatonica Ro–Tsu–Re–Chi–Ri, pentru exersat fraza și respirația. Nu sunt piese tradiționale.'), h('label.field', 'Tempo', bpmEl)));
    PIECES.forEach((p) => {
      const ev = seq(p.seq), box = h('div.shaku-seq'), spans = ev.map((e) => h('span', (NOTES.find((n) => n.m === (e.m >= 74 ? e.m - 12 : e.m)) || {}).n + (e.m >= 74 ? '+' : '') + (e.br ? ' ’' : '')));
      box.append(...spans); let pl = null;
      const b = h('button.btn.primary.shaku-opt', { type: 'button', onclick: () => { if (pl) { pl.stop(); return; } b.textContent = 'Oprește'; pl = playPhrase(ev, p.bpm * parseFloat(bpmEl.value), (i) => spans.forEach((s, j) => s.classList.toggle('on', j === i)), () => { pl = null; b.textContent = 'Ascultă'; }); } }, 'Ascultă');
      el.append(h('div.card', h('h3', p.title), box, h('p.small.muted', p.note), b));
    });
  }

  function tabChart(el) {
    const rows = NOTES.map((n) => h('tr', h('th', n.n), h('td', miniF(n.f)), h('td', roName(n.m) + ' / kan ' + roName(n.m + 12)), h('td', h('button.btn', { type: 'button', onclick: () => { voice(n.m, { dur: 1.2 }); } }, 'Jos'), ' ', h('button.btn', { type: 'button', onclick: () => voice(n.m + 12, { dur: 1.2, breath: 0.85 }) }, 'Sus'))));
    el.append(h('div.card', h('h3', 'Cele cinci note (model standard „1.8”)'), h('div.scroll-x', h('table.shaku-tab', h('thead', h('tr', h('th', 'Nume'), h('th', 'Digitație T,1–4'), h('th', 'Notă'), h('th', 'Ascultă'))), h('tbody', rows))),
      h('p.note', 'Scara este pentatonică: Re Fa Sol La Do (D F G A C). Digitațiile de aici sunt o schemă orientativă; la shakuhachi variază după model și școală, iar registrul de sus (kan) are adesea digitații proprii. Verifică cu un profesor.')),
      h('div.card', h('h3', 'Meri și kari'), h('p', 'Meri = capul plecat, sunet mai jos și mai întunecat; kari = capul ridicat, sunet mai sus și mai luminos. Aceeași digitație, alt unghi al aerului. Valorile din aplicație (aprox. −150 … +60 cenți) sunt ilustrative.'),
        h('div.shaku-row', h('button.btn.shaku-opt', { type: 'button', onclick: () => { NOTES.forEach((n, i) => voice(n.m, { when: A.now() + i * 0.8, dur: 0.7 })); } }, 'Redă scara în sus'), h('button.btn.shaku-opt', { type: 'button', onclick: () => { NOTES.slice().reverse().forEach((n, i) => voice(n.m, { when: A.now() + i * 0.8, dur: 0.7 })); } }, 'Redă scara în jos'))));
  }

  /* ================= lecții ================= */
  const L = (id, title, level, minutes, html, demo) => ({ id, title, level, minutes, html, demo: demo && demos[demo] });
  const lessons = [
    L('ce-este', 'Ce este shakuhachi', 1, 5, '<p>Shakuhachi este un flaut vertical japonez din bambus, suflat de la capătul de sus. Are <b>patru găuri în față și una în spate</b>. Nu are piesă bucală: sunetul se naște când aerul tău se rupe pe muchia tăiată a capătului de sus, numită <b>utaguchi</b>.</p><p>Modelul uzual de început este „1.8” (aproximativ 54,5 cm), cu Re (D) ca notă de bază. Scara naturală este pentatonică: Ro, Tsu, Re, Chi, Ri.</p>', 'anatomie'),
    L('tinere', 'Ținerea și postura', 1, 5, '<p>Stai drept, umerii relaxați, flautul oblic în față. Degetele acoperă găurile cu <b>vârful</b> degetului, nu cu falanga. Mâna stângă este deasupra, mâna dreaptă dedesubt; degetul mare stâng acoperă gaura din spate.</p><p>Ține flautul fără încordare; dacă brațele obosesc, odihnește-le puțin. Dacă ai dubii, cere ajutorul unui profesor.</p>', 'tinere'),
    L('embusura', 'Ambușura: primul sunet', 1, 10, '<p>Sprijină marginea de jos a capătului de sus pe buza de jos, sub buza inferioară, și suflă un jet îngust și lent de aer spre muchie. Nu sufla <i>în</i> tub și nu sufla <i>peste</i> tot aerul: obiectivul este ca jumătate din jet să lovească muchia.</p><p>Încearcă mici mișcări ale bărbiei și ale unghiului până obții un sunet. La început e normal să iasă doar aer. Exersează câte 2–3 minute, cu pauze.</p>', 'embusura'),
    L('ton-lung', 'Tonul lung Ro', 1, 8, '<p>Cu toate găurile acoperite, cântă Ro (Re/D) cât poți de lung și egal. Respiră din abdomen, suflul constant, fără să strângi buzele. Ascultă sunetul: să nu tremure și să nu urce/coboare.</p><p>Tonul lung este exercițiul de bază al instrumentului; exersează-l zilnic 3–5 minute.</p>', 'tonlung'),
    L('cinci-note', 'Cele cinci note', 1, 10, '<p>Prin deschiderea găurilor de jos în sus obții Ro (D), Tsu (F), Re (G), Chi (A) și Ri (C). Joacă cu simulatorul de mai jos: apasă găurile și ține apăsat butonul de suflu.</p><p>Schema din aplicație este orientativă; digitațiile exacte pot diferi după model.</p>', 'note'),
    L('meri-kari', 'Meri și kari', 2, 10, '<p>Aceeași digitație poate da înălțimi diferite după unghiul capului și al flautului. <b>Meri</b>: capul plecat, sunetul coboară și devine mai întunecat. <b>Kari</b>: capul ridicat, sunetul urcă și devine mai luminos. Așa se pot corecta notele și se colorează expresia.</p>', 'meri'),
    L('dinamica', 'Dinamica suflului', 2, 8, '<p>Un sunet pe shakuhachi nu este un nivel plat: suflul crește și scade pe parcursul notei. Exersează crescendo, decrescendo și umflarea sunetului pe un singur ton. Apoi poți adăuga un vibrato lent.</p>', 'dinamica'),
    L('kan', 'Registrul de sus (kan)', 2, 10, '<p>Cu suflul mai ferm și jetul de aer mai îngust, aceeași digitație dă notele din octava de sus (kan). Trecerea cere control: nu strânge degetele, nu încordezi umerii. Exersează alternând Ro și Ro kan.</p>', 'kan'),
    L('fraza', 'Respirația și fraza', 2, 10, '<p>Muzica pentru shakuhachi se desfășoară în fraze lungi, separate de respirații. Pauza (<b>ma</b>) este parte din muzică. Respiră când fraza se termină, nu când rămâi fără aer. Încearcă fraza de mai jos.</p>', 'fraza'),
    L('prima-piesa', 'Prima piesă (originală)', 3, 12, '<p>Motivul „Cinci pași” urcă și coboară pe scara pentatonică. Ascultă-l, apoi cântă-l încet, cu tonuri lungi, și respectă respirațiile. Mai multe motive găsești în tabul „Piese”. Un profesor te va ajuta să afli repertoriul tradițional.</p>', 'piesa'),
  ];

  S.register({
    id: 'shakuhachi', name: 'Shakuhachi', family: 'Suflători',
    tagline: 'Flautul de bambus japonez: ton lung, suflu și meri/kari.',
    intro: 'Shakuhachi se cântă cu patru găuri în față și una în spate, într-o scară pentatonică. Aici exersezi ambușura, tonul lung și controlul suflului.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabPlay },
      { id: 'antrenament', label: 'Antrenament', render: tabTrain },
      { id: 'piese', label: 'Piese', render: tabPieces },
      { id: 'digitatii', label: 'Digitații', render: tabChart },
    ],
  });
})();
