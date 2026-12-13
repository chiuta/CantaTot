/* SPDX-License-Identifier: Apache-2.0 */
/* Tin whistle în Re — modul pentru „Școala de instrumente”. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Digitații: 6 caractere, de sus (lângă gură) în jos. x = acoperită, o = deschisă.
  const F1 = { 74: 'xxxxxx', 76: 'xxxxxo', 78: 'xxxxoo', 79: 'xxxooo', 81: 'xxoooo', 83: 'xooooo', 84: 'oxxooo', 85: 'oooooo' };
  const F2 = { 86: 'oxxxxx' };
  const LOW = [74, 76, 78, 79, 81, 83, 85];            // gama Re major, prima octavă (cu Do♯)
  const SCALE2 = [74, 76, 78, 79, 81, 83, 85, 86, 88, 90, 91, 93, 95, 97];
  const LADDER = SCALE2;
  const TOPOPEN = [85, 83, 81, 79, 78, 76];
  const FINGERS = ['arătător stâng', 'mijlociu stâng', 'inelar stâng', 'arătător drept', 'mijlociu drept', 'inelar drept'];
  const KEYS = ['a', 's', 'd', 'j', 'k', 'l'];
  const hi = (m) => m >= 86;
  const lab = (m) => (m % 12 === 0 ? 'Do♮' : M.ro(m));
  const nm = (m) => lab(m) + (hi(m) ? ' acut' : '');
  const nmL = (m) => nm(m) + ' (' + M.name(m, false) + ')';
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function fingOf(m) {
    if (F1[m]) return F1[m];
    if (F2[m]) return F2[m];
    if (m > 86 && m <= 97) return fingOf(m - 12);
    return 'oooooo';
  }
  // Ce notă rezultă dintr-o digitație și un tip de suflu.
  function recognize(f, hard) {
    if (!hard) { for (const m of Object.keys(F1)) if (F1[m] === f) return { m: +m, ok: true }; }
    else {
      if (f === F2[86]) return { m: 86, ok: true };
      for (const m of [76, 78, 79, 81, 83, 85]) if (F1[m] === f) return { m: m + 12, ok: true };
    }
    const top = f.indexOf('o');
    return { m: (top < 0 ? 74 : TOPOPEN[top]) + (hard ? 12 : 0), ok: false };
  }
  const gStep = (m, d) => {
    let i = LADDER.indexOf(m);
    if (i < 0) i = LADDER.filter((x) => x < m).length - 1;
    const j = Math.max(0, Math.min(LADDER.length - 1, i + d));
    return j === i && d < 0 ? m - 1 : LADDER[j];
  };

  /* ================= sunet ================= */
  const live = new Set();
  const stopAll = () => { [...live].forEach((v) => v.stop && v.stop()); live.clear(); };
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function halt() { stopAll(); clearTimers(); }

  const cf = (m, cents) => M.freq(m) * Math.pow(2, (cents || 0) / 1200);
  // o notă scurtă/lungă. o: soft, slur (fără atac din limbă), gain, cents
  function tn(m, when, dur, o) {
    o = o || {};
    const f = cf(m, o.cents), k = hi(m);
    const v = A.tone(f, { when, dur, gain: (o.gain || 0.2) * (k ? 0.72 : 1), attack: o.soft ? 0.07 : o.slur ? 0.012 : 0.022, release: 0.07,
      partials: k ? [1, 0.07, 0.02] : [1, 0.17, 0.05, 0.02], cutoff: 5200, vibrato: dur > 0.7 ? { rate: 5, depth: 6, delay: 0.5 } : undefined });
    if (!o.soft && !o.slur) A.noise({ when, dur: 0.07, gain: k ? 0.07 : 0.05, filter: 'bandpass', freq: Math.min(f * 2.5, 6000), q: 1.2 });
    return v;
  }
  // notă cu ornament. type: none|cut|tap|roll. Returnează durata efectivă.
  function orn(m, type, when, dur, o) {
    o = o || {};
    const g = 0.045;
    if (type === 'none' || dur < 0.3) { tn(m, when, dur, o); return dur; }
    const up = gStep(m, 1), dn = gStep(m, -1);
    let seq;
    if (type === 'cut') seq = [[m, dur * 0.42], [up, g], [m, dur - dur * 0.42 - g]];
    else if (type === 'tap') seq = [[m, dur * 0.42], [dn, g], [m, dur - dur * 0.42 - g]];
    else seq = [[m, dur * 0.3], [up, g], [m, dur * 0.2], [dn, g], [m, dur - dur * 0.5 - 2 * g]];
    let t = when;
    seq.forEach((s, i) => { tn(s[0], t, s[1] + 0.012, Object.assign({}, o, { slur: i > 0 || o.slur, gain: (o.gain || 0.2) * (i > 0 && s[1] === g ? 0.9 : 1) })); t += s[1]; });
    return dur;
  }
  function playNow(m, dur, type, o) { const c = A.ctx(); orn(m, type || 'none', c.currentTime + 0.02, dur || 0.7, o); }

  /* ================= desen: fluier ================= */
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, at, ...kids) => { const e = document.createElementNS(NS, tag); Object.keys(at || {}).forEach((k) => e.setAttribute(k, at[k])); kids.forEach((c) => c && e.append(c)); return e; };
  const HY = [124, 174, 224, 292, 342, 392];
  function whistleSVG(fing, opt) {
    opt = opt || {};
    const svg = sv('svg', { viewBox: '0 0 130 440', class: 'tw-svg' + (opt.small ? ' small' : ''), role: 'img', 'aria-label': 'Fluier cu șase găuri' });
    svg.append(sv('rect', { x: 46, y: 6, width: 38, height: 52, rx: 7, class: 'tw-mouth' }), sv('rect', { x: 53, y: 20, width: 24, height: 4, rx: 2, class: 'tw-slit' }),
      sv('rect', { x: 42, y: 56, width: 46, height: 376, rx: 8, class: 'tw-body' }));
    const holes = [];
    HY.forEach((y, i) => {
      const c = sv('circle', { cx: 65, cy: y, r: 16, class: 'tw-hole' });
      holes.push(c);
      svg.append(c);
      if (!opt.small) svg.append(sv('text', { x: 100, y: y + 5, class: 'tw-lbl' }, document.createTextNode(String(i + 1))));
    });
    if (!opt.small) {
      svg.append(sv('text', { x: 0, y: 0, class: 'tw-hand', transform: 'translate(26 224) rotate(-90)', 'text-anchor': 'middle' }, document.createTextNode('stânga')), sv('text', { x: 0, y: 0, class: 'tw-hand', transform: 'translate(26 342) rotate(-90)', 'text-anchor': 'middle' }, document.createTextNode('dreapta')));
    }
    const set = (f) => holes.forEach((c, i) => c.classList.toggle('on', f[i] === 'x'));
    if (opt.onToggle) {
      holes.forEach((c, i) => {
        const hit = sv('circle', { cx: 65, cy: HY[i], r: 26, class: 'tw-hit', role: 'button', tabindex: 0, 'aria-label': 'Gaura ' + (i + 1) + ' (' + FINGERS[i] + ')' });
        hit.addEventListener('pointerdown', (e) => { e.preventDefault(); opt.onToggle(i); });
        hit.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); opt.onToggle(i); } });
        svg.append(hit);
      });
    }
    set(fing || 'oooooo');
    svg.set = set;
    return svg;
  }
  function diagCard(m, extra) {
    return h('div.tw-dcard', whistleSVG(fingOf(m), { small: true }), h('b', nmL(m)), h('span.small.muted.num', fingOf(m).split('').map((c) => (c === 'x' ? '●' : '○')).join(' ')), extra && h('span.small.muted', extra));
  }

  /* ================= piese ================= */
  const P = (s) => s.split(' ').map((x) => { const [n, b] = x.split(':'); return [M.midi(n), +b || 1]; });
  const PIECES = [
    { id: 'buns', title: 'Hot cross buns', note: 'Cântec pentru copii, domeniul public. Trei note: Fa♯, Mi, Re.', bpm: 84, level: 1, notes: P('F#5:1 E5:1 D5:2 F#5:1 E5:1 D5:2 D5:.5 D5:.5 D5:.5 D5:.5 E5:.5 E5:.5 E5:.5 E5:.5 F#5:1 E5:1 D5:2') },
    { id: 'lune', title: 'Au clair de la lune', note: 'Melodie tradițională franceză, domeniul public. Doar note lângă Re, pași mici.', bpm: 84, level: 1, notes: P('D5:1 D5:1 D5:1 E5:1 F#5:2 E5:2 D5:1 F#5:1 E5:1 E5:1 D5:4') },
    { id: 'oda', title: 'Odă bucuriei (Beethoven)', note: 'Tema din Simfonia a IX-a, domeniul public, transpusă în Re major.', bpm: 88, level: 1, notes: P('F#5:1 F#5:1 G5:1 A5:1 A5:1 G5:1 F#5:1 E5:1 D5:1 D5:1 E5:1 F#5:1 F#5:1.5 E5:.5 E5:2 F#5:1 F#5:1 G5:1 A5:1 A5:1 G5:1 F#5:1 E5:1 D5:1 D5:1 E5:1 F#5:1 E5:1.5 D5:.5 D5:2') },
    { id: 'jig', title: 'Jig de încălzire (motiv original)', note: 'Motiv ORIGINAL în 6/8, scris pentru acest curs: arpegiu de Re major. Încearcă să-l simți în „două”, câte trei optimi.', bpm: 100, level: 2, notes: P('D5:.5 F#5:.5 A5:.5 B5:.5 A5:.5 F#5:.5 G5:.5 B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 D5:.5 F#5:.5 A5:.5 B5:.5 A5:.5 F#5:.5 E5:.5 F#5:.5 E5:.5 D5:1.5') },
    { id: 'mixo', title: 'Motiv în Re mixolidian (original)', note: 'Motiv ORIGINAL cu Do natural (digitația „cu furca”), ca să exersezi trecerea Si – Do – Si.', bpm: 84, level: 2, notes: P('A5:1 B5:.5 C6:.5 B5:1 A5:1 G5:1 A5:.5 B5:.5 A5:1 F#5:1 G5:1 F#5:.5 E5:.5 D5:2') },
  ];

  function seqPlay(notes, bpm, onStep, onEnd, ornType) {
    halt();
    const spb = 60 / bpm, c = A.ctx(); let t = c.currentTime + 0.1, acc = 0;
    notes.forEach((n, i) => {
      const d = n[1] * spb;
      orn(n[0], ornType && d > 0.45 && n[1] >= 1.5 ? ornType : 'none', t, Math.max(0.12, d * 0.93));
      const idx = i; later(() => onStep && onStep(idx), (t - c.currentTime) * 1000);
      t += d; acc += d;
    });
    later(() => onEnd && onEnd(), (t - c.currentTime) * 1000 + 50);
  }
  function pieceWidget(el, piece) {
    const chips = h('div.tw-chips'), diag = h('div.tw-pdiag'), nowTxt = h('b', 'Apasă o notă sau „Ascultă”');
    let bpm = piece.bpm, playing = false;
    const show = (i) => {
      const m = piece.notes[i][0];
      [...chips.children].forEach((c, j) => c.classList.toggle('cur', j === i));
      diag.replaceChildren(whistleSVG(fingOf(m), { small: true }));
      nowTxt.textContent = nmL(m) + ' · ' + fingOf(m).replace(/x/g, '●').replace(/o/g, '○');
    };
    piece.notes.forEach((n, i) => chips.append(h('button.tw-chip' + (n[1] >= 2 ? '.long' : ''), { type: 'button', onclick: () => { halt(); playing = false; btn.textContent = 'Ascultă'; playNow(n[0], 0.6); show(i); } }, lab(n[0]) + (hi(n[0]) ? '′' : ''))));
    const lbl = h('span.num', bpm + ' BPM');
    const range = h('input', { type: 'range', min: 40, max: 160, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +range.value; lbl.textContent = bpm + ' BPM'; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (playing) { halt(); playing = false; btn.textContent = 'Ascultă'; return; }
      playing = true; btn.textContent = 'Oprește';
      seqPlay(piece.notes, bpm, show, () => { playing = false; btn.textContent = 'Ascultă'; });
    } }, 'Ascultă');
    S.onLeave(halt);
    el.append(h('div.stage', h('div.tw-piece', h('div.col', h('div.row', btn, range, lbl), chips, h('p.small.muted', 'Nota cu punct lung (mai mare) ține două timpi sau mai mult. ′ = octava a doua, cu suflu mai tare.'), nowTxt), diag)));
  }

  /* ================= demo-uri generice ================= */
  function notePad(el, notes, hardNote) {
    const diag = h('div.tw-pdiag', whistleSVG(fingOf(notes[0]), { small: true })), txt = h('b', 'Alege o notă');
    const grid = h('div.row');
    notes.forEach((m) => grid.append(h('button.btn', { type: 'button', onclick: () => { playNow(m, 0.9); diag.replaceChildren(whistleSVG(fingOf(m), { small: true })); txt.textContent = nmL(m) + ' · ' + fingOf(m).replace(/x/g, '●').replace(/o/g, '○') + (hi(m) ? ' · suflu mai tare' : ' · suflu blând'); } }, lab(m) + (hi(m) ? ' acut' : ''))));
    el.append(h('div.stage', h('div.tw-piece', h('div.col', grid, txt, h('p.small.muted', '● = gaură acoperită, ○ = deschisă, de sus în jos.')), diag)));
  }
  function ornDemo(el, type, label) {
    const notes = [74, 76, 78, 79, 81, 83];
    let m = 81, slow = false;
    const sel = h('select.input', { 'aria-label': 'Nota', onchange: () => { m = +sel.value; } }, notes.map((n) => h('option', { value: n, selected: n === m }, nmL(n))));
    const sl = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { slow = !slow; sl.setAttribute('aria-pressed', slow); } }, 'Foarte lent');
    el.append(h('div.stage', h('div.row', h('label.field', 'Nota', sel), sl),
      h('div.row', h('button.btn', { type: 'button', onclick: () => playNow(m, slow ? 2.2 : 1.1, 'none') }, 'Nota simplă'),
        h('button.btn.primary', { type: 'button', onclick: () => playNow(m, slow ? 2.2 : 1.1, type) }, label),
        h('button.btn', { type: 'button', onclick: () => { const c = A.ctx(); let t = c.currentTime + 0.05; for (let i = 0; i < 3; i++) { orn(m, i === 1 ? type : 'none', t, 0.55); t += 0.6; } } }, 'Trei note: simplă, ornament, simplă')),
      h('p.small.muted', 'Înălțimea exactă a notei de grație depinde de degetul ridicat; aici ea e simulată simplificat. Lucrează cu profesorul pentru degetul potrivit fiecărei note.')));
  }

  /* ================= instrument (tab Cântă) ================= */
  function playTab(el) {
    let cover = 'oooooo'.split(''), hard = false, blow = false, v = null, ptr = 0;
    const state = h('b.tw-now', ''), sub = h('span.muted.small', '');
    const svg = whistleSVG('oooooo', { onToggle: (i) => { cover[i] = cover[i] === 'x' ? 'o' : 'x'; refresh(); } });
    const cur = () => recognize(cover.join(''), hard);
    function refresh() {
      svg.set(cover.join(''));
      const r = cur();
      state.textContent = nmL(r.m);
      sub.textContent = r.ok ? 'digitație: ' + cover.join('').replace(/x/g, '●').replace(/o/g, '○') : 'digitație neobișnuită: sunet aproximativ, neclar pe un fluier real';
      if (v) v.setFreq(cf(r.m, hard ? 12 : 0), 0.015);
    }
    function start() {
      if (blow) return; blow = true; blowBtn.setAttribute('aria-pressed', 'true');
      const r = cur(), f = cf(r.m);
      v = A.tone(f, { dur: null, gain: hi(r.m) ? 0.15 : 0.21, attack: 0.04, release: 0.09, partials: hi(r.m) ? [1, 0.07, 0.02] : [1, 0.17, 0.05, 0.02], cutoff: 5200, vibrato: { rate: 5, depth: 6, delay: 0.7 } });
      A.noise({ dur: 0.07, gain: 0.05, filter: 'bandpass', freq: Math.min(f * 2.5, 6000), q: 1.2 }); live.add(v);
    }
    function end() { if (!blow) return; blow = false; blowBtn.setAttribute('aria-pressed', 'false'); if (v) { v.stop(); live.delete(v); v = null; } }
    const blowBtn = h('button.btn.primary.tw-blow', { type: 'button', 'aria-pressed': 'false', onpointerdown: (e) => { e.preventDefault(); blowBtn.setPointerCapture && blowBtn.setPointerCapture(e.pointerId); start(); }, onpointerup: end, onpointercancel: end, onlostpointercapture: end }, 'Suflă (ține apăsat)');
    const hardBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { hard = !hard; hardBtn.setAttribute('aria-pressed', hard); hardBtn.textContent = hard ? 'Suflu tare (octava a doua)' : 'Suflu blând (prima octavă)'; refresh(); } }, 'Suflu blând (prima octavă)');
    const quick = h('div.row');
    [74, 76, 78, 79, 81, 83, 85, 86, 88, 90, 91, 93, 95].forEach((m) => quick.append(h('button.btn.tw-q', { type: 'button', onclick: () => { cover = fingOf(m).split(''); hard = hi(m); hardBtn.setAttribute('aria-pressed', hard); hardBtn.textContent = hard ? 'Suflu tare (octava a doua)' : 'Suflu blând (prima octavă)'; refresh(); playNow(m, 0.8); } }, lab(m) + (hi(m) ? '′' : ''))));
    const ornRow = h('div.row');
    [['cut', 'Cut'], ['tap', 'Tap'], ['roll', 'Roll']].forEach((o) => ornRow.append(h('button.btn', { type: 'button', onclick: () => playNow(cur().m, 1.1, o[0]) }, o[1] + ' pe nota curentă')));
    const onKey = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      const k = e.key.toLowerCase(), i = KEYS.indexOf(k);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (i >= 0) { if (e.repeat) return; cover[i] = e.type === 'keydown' ? 'x' : 'o'; refresh(); }
      else if (e.code === 'Space') { e.preventDefault(); if (e.type === 'keydown') { if (!e.repeat) start(); } else end(); }
      else if (e.type === 'keydown' && k === 'h' && !e.repeat) hardBtn.click();
    };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    S.onLeave(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); end(); halt(); });
    el.append(h('div.stage', h('div.tw-play', h('div.tw-svgwrap', svg),
      h('div.col.tw-ctl', h('div.col', h('span.eyebrow', 'Nota curentă'), state, sub),
        h('div.row', blowBtn, hardBtn),
        h('p.small.muted', 'Atinge găurile din desen ca să le acoperi sau să le deschizi, apoi ține apăsat „Suflă”. La tastatură: ', h('kbd', 'A'), h('kbd', 'S'), h('kbd', 'D'), ' (stânga) și ', h('kbd', 'J'), h('kbd', 'K'), h('kbd', 'L'), ' (dreapta) acoperă găurile cât le ții apăsate, ', h('kbd', 'Spațiu'), ' = suflu, ', h('kbd', 'H'), ' = suflu tare.'),
        h('span.eyebrow', 'Note rapide'), quick, h('span.eyebrow', 'Ornamente'), ornRow))));
    el.append(h('div.note', 'Re = digitația cu toate găurile acoperite. Suflul tare urcă aceeași digitație cu o octavă (Re acut folosește altă digitație: prima gaură deschisă, restul acoperite). Digitațiile neobișnuite sună aproximativ aici.'));
    refresh();
  }

  /* ================= antrenament ================= */
  const best = (k) => S.store.get('tinwhistle.best.' + k, 0);
  function gameTab(el) {
    const MODES = [['f2n', 'Digitație → notă'], ['n2f', 'Notă → digitație'], ['ear', 'Ureche: ce notă?'], ['oct', 'Ureche: ce octavă?'], ['orn', 'Ureche: ce ornament?']];
    let mode = 'f2n', score = 0, total = 0, streak = 0, q = null;
    const head = h('div.row'), box = h('div.stage'), stat = h('div.row.small');
    const bar = h('div.row');
    MODES.forEach((m) => bar.append(h('button.btn', { type: 'button', 'data-m': m[0], onclick: () => { mode = m[0]; score = total = streak = 0; render(); } }, m[1])));
    function stats() { stat.replaceChildren(h('span.chip', 'Scor ' + score + '/' + total), h('span.chip', 'Serie ' + streak), h('span.chip', 'Record serie ' + best(mode))); [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === mode)); }
    function answer(ok, msg, nextFn) {
      total++; if (ok) { score++; streak++; if (streak > best(mode)) S.store.set('tinwhistle.best.' + mode, streak); } else streak = 0;
      stats();
      fb.className = 'tw-fb ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? 'Corect. ' : 'Nu chiar. ') + msg;
      next.hidden = false; box.querySelectorAll('button[data-a]').forEach((b) => (b.disabled = true));
    }
    const fb = h('p.tw-fb', ''), next = h('button.btn.primary', { type: 'button', hidden: true, onclick: () => render() }, 'Următoarea');
    const names = LOW.map((m) => m);
    function render() {
      halt(); box.replaceChildren(); fb.textContent = ''; fb.className = 'tw-fb'; next.hidden = true; stats();
      if (mode === 'f2n') {
        const m = pick(LOW), opts = h('div.row');
        box.append(h('div.tw-piece', h('div.col', h('b', 'Ce notă dă această digitație (suflu blând)?'), opts), h('div.tw-pdiag', whistleSVG(fingOf(m), { small: true }))), fb, next);
        shuffle(names).forEach((n) => opts.append(h('button.btn', { type: 'button', 'data-a': 1, onclick: (e) => { const ok = n === m; e.target.classList.add(ok ? 'on' : 'bad'); answer(ok, 'Este ' + nmL(m) + '.'); } }, lab(n))));
      } else if (mode === 'n2f') {
        const m = pick(LOW); let cov = 'oooooo'.split('');
        const svg = whistleSVG('oooooo', { onToggle: (i) => { cov[i] = cov[i] === 'x' ? 'o' : 'x'; svg.set(cov.join('')); } });
        const chk = h('button.btn.primary', { type: 'button', 'data-a': 1, onclick: () => { const ok = cov.join('') === fingOf(m); answer(ok, 'Digitația pentru ' + nmL(m) + ' este ' + fingOf(m).replace(/x/g, '●').replace(/o/g, '○') + '.'); svg.set(fingOf(m)); } }, 'Verifică');
        box.append(h('div.tw-piece', h('div.col', h('b', 'Arată digitația pentru ' + nmL(m) + ' (suflu blând).'), h('p.small.muted', 'Atinge găurile din desen ca să le acoperi.'), h('div.row', chk, h('button.btn', { type: 'button', onclick: () => playNow(m, 0.8) }, 'Ascultă nota'))), h('div.tw-pdiag', svg)), fb, next);
      } else if (mode === 'ear') {
        const pool = LOW.concat([74]); const m = pick(LOW), opts = h('div.row');
        q = m; const ref = h('button.btn', { type: 'button', onclick: () => playNow(74, 0.8) }, 'Re de referință'), again = h('button.btn.primary', { type: 'button', onclick: () => playNow(m, 0.9) }, 'Ascultă nota');
        box.append(h('div.col', h('b', 'Care este nota (în prima octavă)?'), h('div.row', again, ref), opts), fb, next);
        shuffle(names).forEach((n) => opts.append(h('button.btn', { type: 'button', 'data-a': 1, onclick: (e) => { const ok = n === m; e.target.classList.add(ok ? 'on' : 'bad'); answer(ok, 'Era ' + nmL(m) + '.'); playNow(m, 0.8); } }, lab(n))));
        setTimeout(() => {}, 0); void pool;
      } else if (mode === 'oct') {
        const base = pick([76, 78, 79, 81, 83]), isHi = Math.random() < 0.5, m = isHi ? base + 12 : base;
        box.append(h('div.col', h('b', 'Prima octavă (suflu blând) sau a doua (suflu tare)?'), h('div.row', h('button.btn.primary', { type: 'button', onclick: () => playNow(m, 0.9) }, 'Ascultă'), h('button.btn', { type: 'button', onclick: () => playNow(base, 0.7) }, 'Referință: prima octavă')),
          h('div.row', h('button.btn', { type: 'button', 'data-a': 1, onclick: (e) => { const ok = !isHi; e.target.classList.add(ok ? 'on' : 'bad'); answer(ok, 'Era ' + nmL(m) + '.'); } }, 'Prima octavă'), h('button.btn', { type: 'button', 'data-a': 1, onclick: (e) => { const ok = isHi; e.target.classList.add(ok ? 'on' : 'bad'); answer(ok, 'Era ' + nmL(m) + '.'); } }, 'A doua octavă'))), fb, next);
      } else {
        const t = pick(['none', 'cut', 'tap', 'roll']), m = pick([76, 78, 79, 81, 83]), L = { none: 'Fără ornament', cut: 'Cut', tap: 'Tap', roll: 'Roll' };
        box.append(h('div.col', h('b', 'Ce ornament auzi pe o notă lungă?'), h('div.row', h('button.btn.primary', { type: 'button', onclick: () => playNow(m, 1.3, t) }, 'Ascultă')),
          h('div.row', Object.keys(L).map((k) => h('button.btn', { type: 'button', 'data-a': 1, onclick: (e) => { const ok = k === t; e.target.classList.add(ok ? 'on' : 'bad'); answer(ok, 'Era: ' + L[t].toLowerCase() + '.'); } }, L[k]))),
          h('p.small.muted', 'Cut = o notă de grație mai sus; tap = una mai jos; roll = cut + tap pe aceeași notă.')), fb, next);
      }
    }
    S.onLeave(halt);
    el.append(bar, stat, box);
    render();
  }

  /* ================= piese ================= */
  function piecesTab(el) {
    PIECES.forEach((p) => {
      const d = h('div.card');
      d.append(h('div.row', h('h3', p.title), h('span.chip', p.level === 1 ? 'Începător' : 'Mediu')), h('p.small.muted', p.note));
      pieceWidget(d, p);
      el.append(d);
    });
  }

  /* ================= digitații (referință) ================= */
  function refTab(el) {
    const grid = h('div.tw-dgrid');
    LOW.concat([84]).sort((a, b) => a - b).forEach((m) => grid.append(diagCard(m, m === 84 ? 'Do natural, digitație „cu furca”' : 'suflu blând')));
    const grid2 = h('div.tw-dgrid');
    [86, 88, 90, 91, 93, 95, 97].forEach((m) => grid2.append(diagCard(m, m === 86 ? 'digitație proprie, suflu tare' : 'ca în prima octavă, suflu tare')));
    el.append(
      h('div.card', h('span.eyebrow', 'Prima octavă'), h('h3', 'Gama de Re major + Do natural'), h('p.small.muted', '● = acoperită, ○ = deschisă (de sus în jos: arătător, mijlociu, inelar stâng; arătător, mijlociu, inelar drept).'), grid),
      h('div.card', h('span.eyebrow', 'A doua octavă'), h('h3', 'Aceleași digitații, suflu mai tare'), grid2, h('p.small.muted', 'Mi′–Si′ și Do♯′ au digitația notei din prima octavă, doar suflul e mai puternic. Re′ este singurul care schimbă digitația. Notele foarte înalte pot cere un suflu foarte atent: mergi pe urechea ta și pe profesor.')),
      h('div.card', h('h3', 'Mai multe game cu același fluier în Re'), h('div.prose', { html: '<p>Un fluier în Re cântă confortabil în Re major, dar și în alte moduri care folosesc aceleași note, cu Do♯ sau cu Do natural:</p><ul><li><b>Re major</b>: Re Mi Fa♯ Sol La Si Do♯</li><li><b>Sol major</b>: Sol La Si Do Re Mi Fa♯ (Do natural)</li><li><b>Re mixolidian</b>: Re Mi Fa♯ Sol La Si Do (Do natural)</li><li><b>Mi dorian</b>: Mi Fa♯ Sol La Si Do♯ Re</li><li><b>La dorian</b>: La Si Do Re Mi Fa♯ Sol (Do natural)</li><li><b>Si minor (natural)</b>: Si Do♯ Re Mi Fa♯ Sol La</li></ul><p>Notele cromatice în afara acestor game (de exemplu Fa natural sau Sol♯) se obțin cu digitații speciale, mai nesigure ca intonație. Le înveți cu profesorul.</p>' })),
      h('div.card', h('h3', 'Ornamente pe scurt'), h('div.prose', { html: '<ul><li><b>Cut</b>: o notă de grație foarte scurtă, mai sus decât nota principală; se obține ridicând rapid un deget și așezându-l la loc, fără să atingi cu limba.</li><li><b>Tap (strike)</b>: o notă de grație mai jos; un deget de sub notă lovește scurt o gaură deschisă și o eliberează.</li><li><b>Roll</b>: pe o notă lungă, un cut urmat de un tap, fără să renunți la suflu; împarte nota în trei părți.</li></ul><p class="small muted">Care deget se folosește pentru fiecare notă variază după școală și după notă; cere sfatul profesorului.</p>' })),
      h('div.card', h('h3', 'Tin whistle și flautul dulce'), h('div.prose', { html: '<ul><li>Fluierul are șase găuri în față și <b>nu are gaură pentru police</b>; flautul dulce are una pe spate.</li><li>La flautul dulce a doua octavă cere de obicei și o „ciupire” a găurii de police; la tin whistle octava a doua vine în principal din <b>suflu mai tare</b>.</li><li>Un tin whistle obișnuit e construit pentru o singură gamă de bază (Re); flautul dulce cântă ușor game cromatice.</li><li>Tin whistle-ul este tub drept, adesea metalic, cu o „țeavă” subțire; ornamentele (cut, tap, roll) fac parte din stilul tradițional, în loc de legato lung.</li></ul>' })));
  }

  /* ================= lecții ================= */
  const L = [];
  L.push({ id: 'cunoaste', title: 'Cunoaște fluierul și ține-l corect', level: 1, minutes: 6,
    html: '<p>Tin whistle-ul (fluier de tablă) are un cioc cu o fantă îngustă prin care sufli, un tub și <b>șase găuri</b>. Fluierul „în Re” sună Re ca cea mai joasă notă, cu toate găurile acoperite.</p><ul><li>Mâna <b>stângă sus</b>: arătător, mijlociu și inelar pe găurile 1, 2, 3, cu pulpa degetelor (nu vârful).</li><li>Mâna <b>dreaptă jos</b>: la fel pe găurile 4, 5, 6; degetul mare drept susține fluierul din spate.</li><li>Buzele închid ușor ciocul, dinții nu mușcă. Spatele drept, umerii relaxați, fluierul în jos spre dreapta, la aproximativ 45°.</li></ul><div class="note">Dacă degetele nu închid complet găurile, vei auzi un sunet șuierat sau o notă greșită. Pulpa degetului trebuie să „închidă” bine gaura.</div>',
    demo(el) { const d = h('div.tw-piece', whistleSVG('xxxooo'), h('ol.small', FINGERS.map((f, i) => h('li', 'Gaura ' + (i + 1) + ': ' + f)))); el.append(h('div.stage', d)); } });
  L.push({ id: 'trei', title: 'Primele trei note: Si, La, Sol', level: 1, minutes: 8,
    html: '<p>Începem cu mâna stângă. Cu <b>1 deget</b> acoperit cânți <b>Si</b>; adaugi al doilea și cânți <b>La</b>; adaugi al treilea și cânți <b>Sol</b>. Suflă blând, ca și cum ai spune „tu”, nu „fu”.</p><p>Ține fiecare notă 4 timpi, respiră, repetă. Ascultă ca sunetul să fie curat, fără șuierat.</p>',
    demo(el) { notePad(el, [83, 81, 79]); } });
  L.push({ id: 'gama', title: 'Gama Re major', level: 1, minutes: 10,
    html: '<p>Gama de Re major pe un fluier în Re se cântă ridicând succesiv degetele de jos în sus: <b>Re</b> (toate acoperite), <b>Mi</b> (ridici degetul 6), <b>Fa♯</b> (și 5), <b>Sol</b> (și 4), <b>La</b> (și 3), <b>Si</b> (și 2), <b>Do♯</b> (toate deschise), apoi <b>Re acut</b> (octava a doua).</p><p>Urcă și coboară lent, fără pauze între note, apoi invers.</p>',
    demo(el) {
      notePad(el, LOW.concat([86]));
      el.append(h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { const sc = LOW.concat([86]).map((m) => [m, 1]); seqPlay(sc.concat(sc.slice(0, -1).reverse()), 100); } }, 'Ascultă gama urcând și coborând')));
      S.onLeave(halt);
    } });
  L.push({ id: 'suflu', title: 'Suflul: nici prea moale, nici prea tare', level: 1, minutes: 8,
    html: '<p>Pe tin whistle, <b>suflul controlează</b> și calitatea sunetului, și octava. Prea moale: sunetul e aerat și ușor scăzut. Prea tare: devine ascuțit, ușor mai sus ca intonație, iar peste un prag fluierul sare în octava a doua. Căutăm „zona verde”: suflu calm, stabil, din diafragmă.</p><p>Exercițiu: ține o notă (Mi) și variază suflul cu glisorul; observă cum se schimbă timbrul.</p>',
    demo(el) {
      let vc = null, on = false;
      const info = h('b', 'Zona potrivită'), r = h('input', { type: 'range', min: 0, max: 100, value: 45, 'aria-label': 'Forța suflului' });
      const apply = () => {
        const x = +r.value, upper = x >= 72, m = upper ? 88 : 76, cents = upper ? (x - 80) * 1 : x < 30 ? -25 + x * 0.8 : x < 60 ? (x - 45) * 0.4 : (x - 45) * 1.4;
        info.textContent = upper ? 'Prea tare pentru prima octavă: ai trecut în octava a doua (Mi acut).' : x < 30 ? 'Prea moale: sunet aerat, ușor jos.' : x < 60 ? 'Zona bună: sunet limpede și stabil.' : 'Prea tare: sunet ascuțit, ușor sus.';
        if (vc) { vc.setFreq(cf(m, cents), 0.03); vc.setGain((x < 30 ? 0.1 : 0.2) * (upper ? 0.72 : 1)); }
      };
      const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => {
        on = !on; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Oprește sunetul' : 'Pornește sunetul (Mi)';
        if (on) { vc = A.tone(cf(76), { dur: null, gain: 0.2, attack: 0.05, partials: [1, 0.17, 0.05, 0.02], cutoff: 5200 }); live.add(vc); apply(); } else if (vc) { vc.stop(); live.delete(vc); vc = null; }
      } }, 'Pornește sunetul (Mi)');
      r.oninput = apply; S.onLeave(halt);
      el.append(h('div.stage', h('div.row', btn), h('label.field', 'Forța suflului (moale – tare)', r), info, h('p.small.muted', 'Simulare simplificată: pragurile reale diferă de la fluier la fluier.')));
    } });
  L.push({ id: 'articulare', title: 'Atacul notei: limba și legato', level: 1, minutes: 8,
    html: '<p>Începi fiecare notă „cu limba”, ca și cum ai spune <b>tu</b> sau <b>du</b>: atingi scurt cerul gurii, fără să închizi fluxul de aer. Pentru <b>legato</b> (notele legate) schimbi digitația fără să mai atingi cu limba.</p><p>Pe tin whistle se alternează adesea notele articulate cu cele legate; la notele repetate, ornamentele (cut, tap) înlocuiesc atacul cu limba. Respiră la sfârșitul frazelor.</p>',
    demo(el) {
      const c = () => A.ctx().currentTime + 0.05;
      el.append(h('div.stage', h('div.row',
        h('button.btn.primary', { type: 'button', onclick: () => { let t = c(); [79, 81, 83, 81, 79, 81, 83, 81].forEach((m) => { tn(m, t, 0.34); t += 0.4; }); } }, 'Cu limba (tu-tu-tu)'),
        h('button.btn', { type: 'button', onclick: () => { let t = c(); [79, 81, 83, 81, 79, 81, 83, 81].forEach((m, i) => { tn(m, t, 0.4, { slur: i > 0 }); t += 0.4; }); } }, 'Legato (o singură „limbă”)'),
        h('button.btn', { type: 'button', onclick: () => { let t = c(); [79, 81, 83, 81].forEach((m, i) => { tn(m, t, 0.36, { slur: i % 2 === 1 }); t += 0.4; }); } }, 'Două legate, două cu limba'))));
    } });
  L.push({ id: 'octava', title: 'A doua octavă: suflu mai tare', level: 2, minutes: 8,
    html: '<p>Pentru a doua octavă folosești <b>aceleași digitații</b> pentru Mi, Fa♯, Sol, La, Si și Do♯, dar sufli <b>mai puternic</b> (aerul mai rapid, buzele puțin strânse). Pentru <b>Re acut</b> se schimbă digitația: prima gaură deschisă, celelalte cinci acoperite.</p><p>Trebuie să sufli ușor mai tare cu cât urci. Exercițiu: Mi–Mi acut, Fa♯–Fa♯ acut etc.; ascultă că cele două note sună „la fel”, doar octava e diferită.</p>',
    demo(el) {
      notePad(el, [76, 88, 78, 90, 79, 91, 81, 93, 83, 95, 86]);
      const c = () => A.ctx().currentTime + 0.05;
      el.append(h('button.btn.primary', { type: 'button', onclick: () => { let t = c(); [76, 88, 78, 90, 79, 91].forEach((m) => { tn(m, t, 0.5); t += 0.55; }); } }, 'Ascultă sărituri de octavă'));
    } });
  L.push({ id: 'do', title: 'Do natural și Do♯: două game', level: 2, minutes: 8,
    html: '<p><b>Do♯</b> (toate găurile deschise) face gama de Re major. <b>Do natural</b> se cântă cu o digitație „cu furca”: prima gaură deschisă, 2 și 3 acoperite, 4–6 deschise (○●●○○○). Folosit în loc de Do♯, gama devine Re mixolidian, iar piese în Sol major sau La dorian devin posibile.</p><p>Exersează Si – Do – Si – La cu digitația corectă, apoi Re mixolidian de la Re la Re.</p>',
    demo(el) {
      const s = h('div.row'); const row = (name, notes, fn) => h('button.btn', { type: 'button', onclick: () => seqPlay(notes.map((m) => [m, 1]), 100) }, name);
      el.append(h('div.stage', h('div.row', h('b', 'Compară cele două game'),
        row('Re major (Do♯)', [74, 76, 78, 79, 81, 83, 85, 86]), row('Re mixolidian (Do♮)', [74, 76, 78, 79, 81, 83, 84, 86]), row('Doar Do♮ – Do♯', [84, 85, 84, 85])), h('div.tw-dgrid', diagCard(84, 'Do natural'), diagCard(85, 'Do diez'))));
      S.onLeave(halt); void s;
    } });
  L.push({ id: 'cut', title: 'Ornamentul „cut”', level: 2, minutes: 10,
    html: '<p>Cut-ul este o notă de grație foarte scurtă, <b>mai sus</b> decât nota principală, obținută ridicând <b>rapid un deget și lăsându-l la loc</b>. Se folosește mai ales ca să despartă două note egale (fără limbă) sau să accentueze un început.</p><p>Începe lent: cântă nota, ridică degetul, pune-l la loc exact; nu trebuie să schimbi suflul. Mișcarea vine din deget, nu din mână. Ce deget folosești depinde de notă și de școală: lucrează cu profesorul.</p>',
    demo(el) { ornDemo(el, 'cut', 'Nota cu cut'); } });
  L.push({ id: 'tap', title: 'Ornamentul „tap” (strike)', level: 2, minutes: 10,
    html: '<p>Tap-ul (sau „strike”) este o notă de grație <b>mai jos</b> decât nota principală: un deget de <b>sub</b> notă cade scurt pe o gaură deschisă și se ridică imediat. Sună ca o mică „lovitură”.</p><p>Nu apăsa tare: trebuie doar să atingi gaura rapid și precis. Pe notele joase (fără o gaură liberă dedesubt) tehnica se adaptează: cere sfatul profesorului.</p>',
    demo(el) { ornDemo(el, 'tap', 'Nota cu tap'); } });
  L.push({ id: 'roll', title: 'Ornamentul „roll”', level: 3, minutes: 12,
    html: '<p>Roll-ul combină <b>un cut și un tap</b> pe aceeași notă lungă: notă – cut – notă – tap – notă, fără să reiei atacul cu limba. Dă o notă lungă o „trilă” ritmică, tipică pentru muzica tradițională irlandeză.</p><p>Exersează mai întâi cut-ul și tap-ul separat, apoi lipește-le pe o notă de două timpi. Încet, apoi mai repede; fiecare notă din roll trebuie să fie curată.</p>',
    demo(el) { ornDemo(el, 'roll', 'Nota cu roll'); } });
  L.push({ id: 'ritm', title: 'Ritm: jig și reel', level: 2, minutes: 10,
    html: '<p>Două ritmuri frecvente în muzica pentru fluier: <b>jig</b> (6/8, grupuri de trei optimi; se simte în „două”) și <b>reel</b> (în general 4/4, optimi curgătoare). Numără: jig = <b>1-2-3, 4-5-6</b> cu accent pe 1 și 4.</p><p>Pornește metronomul pe 6 pulsuri, apoi cântă Re, Fa♯, La, Si, La, Fa♯ (șase optimi) pe fiecare măsură.</p>',
    demo(el) { el.append(h('div.stage', S.ui.metronome({ bpm: 90, beats: 6 }))); S.onLeave(() => {}); } });
  L.push({ id: 'piesa', title: 'Prima piesă: Odă bucuriei', level: 1, minutes: 12,
    html: '<p>Tema lui Beethoven este în Re major pe fluier și folosește doar notele <b>Mi, Fa♯, Sol, La, Re</b>. Cântă-o întâi lent, apoi cu metronom. Ascultă modelul cu butonul „Ascultă”, apoi fii tu cel care cântă.</p>',
    demo(el) { pieceWidget(el, PIECES[2]); } });

  /* ================= stil ================= */
  if (!document.getElementById('tw-style')) {
    const st = document.createElement('style'); st.id = 'tw-style';
    st.textContent = `
.tw-svg{width:130px;height:440px;max-width:100%;color:var(--stage-ink,#e9efe9);display:block;touch-action:manipulation}
.tw-svg.small{width:60px;height:200px}
.tw-svg .tw-body,.tw-svg .tw-mouth{fill:rgba(128,150,140,.18);stroke:currentColor;stroke-width:2}
.tw-svg .tw-slit{fill:currentColor;opacity:.6}
.tw-svg .tw-hole{fill:none;stroke:currentColor;stroke-width:2.5}
.tw-svg .tw-hole.on{fill:currentColor}
.tw-svg .tw-lbl,.tw-svg .tw-hand{fill:currentColor;font:600 12px var(--font-body);opacity:.7}
.tw-svg .tw-hit{fill:transparent;cursor:pointer}
.tw-svg .tw-hit:focus-visible{stroke:#e0a443;stroke-width:3}
.tw-play,.tw-piece{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
.tw-svgwrap{flex:0 0 auto}
.tw-ctl,.tw-piece>.col{flex:1 1 240px;min-width:0}
.tw-pdiag{flex:0 0 auto;color:var(--stage-ink,#e9efe9)}
.tw-pdiag .tw-svg{color:var(--stage-ink,#e9efe9)}
.stage kbd{color:#14201e}
.tw-now{font:800 1.6rem var(--font-display)}
.tw-blow{min-height:48px}
.tw-q{min-width:44px}
.tw-chips{display:flex;flex-wrap:wrap;gap:6px}
.tw-chip{min-width:40px;min-height:40px;border-radius:8px;border:1px solid var(--stage-line);background:transparent;color:var(--stage-ink);font:600 .95rem var(--font-body);cursor:pointer;padding:0 8px}
.tw-chip.long{min-width:56px}
.tw-chip.cur{background:#e0a443;color:#14201e;border-color:#e0a443}
.tw-dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}
.tw-dcard{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)}
.tw-dcard .tw-svg{color:var(--ink)}
.stage .tw-dcard{background:transparent;border-color:var(--stage-line);color:var(--stage-ink)}
.stage .tw-dcard .tw-svg{color:var(--stage-ink)}
.tw-fb{min-height:1.4em;margin:0;font-weight:600}
.stage .good{color:#8fe0b3}.stage .bad{color:#ff9a8c}
.stage .btn.bad{border-color:#ff9a8c;color:#ff9a8c}
.tw-piece .tw-svg.small{margin:0 8px}
`;
    document.head.append(st);
  }

  S.register({
    id: 'tinwhistle', name: 'Tin whistle', family: 'Suflători',
    tagline: 'Fluierul irlandez în Re: șase găuri, ornamente și a doua octavă din suflu.',
    intro: 'Un fluier de tablă cu șase găuri, fără gaură pentru police: cânți gama de Re major cu digitații simple, treci în octava a doua doar sufând mai tare și înveți ornamentele cut, tap și roll.',
    lessons: L,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'antrenament', label: 'Antrenament', render: gameTab },
      { id: 'piese', label: 'Piese', render: piecesTab },
      { id: 'digitatii', label: 'Digitații', render: refTab },
    ],
  });
})();
