/* SPDX-License-Identifier: Apache-2.0 */
/* Melodică (clape + suflat, limbi libere) — modul pentru Școala de instrumente. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- stil (o singură dată) ---------- */
  if (!document.getElementById('melodica-style')) {
    const st = document.createElement('style');
    st.id = 'melodica-style';
    st.textContent = `
.melodica-kbwrap { padding-bottom: 6px; }
.melodica-kb { position: relative; user-select: none; -webkit-user-select: none; touch-action: none; }
.melodica-key { position: absolute; top: 0; padding: 0; border: 0; cursor: pointer; touch-action: none; display: flex; align-items: flex-end; justify-content: center; font: 600 .7rem var(--font-body); -webkit-tap-highlight-color: transparent; }
.melodica-key.w { height: 100%; width: 40px; background: #f2efe6; color: #14201e; border-right: 1px solid #7d847f; border-radius: 0 0 6px 6px; padding-bottom: 7px; }
.melodica-key.b { height: 62%; width: 26px; background: #1c2321; color: #e9efe9; border: 1px solid #000; border-radius: 0 0 4px 4px; z-index: 2; padding-bottom: 4px; font-size: .62rem; }
.melodica-key.w.on { background: #e0a443; }
.melodica-key.b.on { background: #a9690a; }
.melodica-key.w.hint { background: #bfe6d6; box-shadow: inset 0 -7px 0 #1f5d50; }
.melodica-key.b.hint { background: #2f7d6b; }
.melodica-key.w.play { background: #f3d18a; box-shadow: inset 0 -7px 0 #a9690a; }
.melodica-key.b.play { background: #a9690a; }
.melodica-key.w.no { background: #e8a79f; }
.melodica-key.b.no { background: #b3372c; }
.melodica-key.w.ok { background: #a8dcc0; }
.melodica-key.b.ok { background: #23794f; }
.melodica-pc { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.melodica-pc label { font-weight: 600; font-size: .9rem; }
.melodica-pc input[type=range] { flex: 1 1 160px; min-width: 120px; min-height: 40px; }
.melodica-bar { flex: 0 0 90px; height: 10px; background: #1d2b28; border-radius: 5px; overflow: hidden; }
.melodica-bar > i { display: block; height: 100%; background: #e0a443; width: 0; transition: width .06s; }
.melodica-mark { font: italic 700 1.15rem var(--font-display); min-width: 2.6em; color: #e0a443; }
.melodica-strip { display: flex; flex-wrap: wrap; gap: 4px; }
.melodica-ch { min-width: 38px; padding: 3px 6px; border: 1px solid var(--stage-line); border-radius: 6px; text-align: center; font-size: .85rem; line-height: 1.15; }
.melodica-ch small { display: block; font-size: .66rem; color: #9db0aa; }
.melodica-ch.rest { border-style: dashed; color: #9db0aa; }
.melodica-ch.cur { background: #e0a443; color: #14201e; border-color: #e0a443; }
.melodica-ch.cur small { color: #3a2e17; }
.melodica-ch.done { opacity: .45; }
.melodica-read { min-height: 1.6em; font: 600 1.05rem var(--font-display); }
.melodica-big { font: 800 2.2rem var(--font-display); letter-spacing: .02em; }
.melodica-holdbtn { min-height: 56px; font-size: 1.05rem; touch-action: none; user-select: none; -webkit-user-select: none; }
.melodica-row-between { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.melodica-chk { display: inline-flex; align-items: center; gap: 6px; font-size: .88rem; min-height: 40px; }
.melodica-chk input { width: 20px; height: 20px; accent-color: #e0a443; }
.melodica-pill { display: inline-block; padding: 1px 8px; border-radius: 999px; background: var(--brass-soft); font-weight: 700; font-size: .85rem; }
.melodica-tbl-wrap { overflow-x: auto; max-width: 100%; }
`;
    document.head.append(st);
  }

  /* ---------- teorie / date ---------- */
  const RO_L = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  const isBlack = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  const octOf = (m) => Math.floor(m / 12) - 1;
  const fullName = (m) => M.ro(m) + ' (' + M.name(m).replace('#', '♯') + ')';
  // 'Bb3' -> { ro: 'Si♭', en: 'B♭3' }
  function spell(tok) {
    const mm = /^([A-G])([#b]?)(-?\d)$/.exec(tok);
    const acc = mm[2] === '#' ? '♯' : mm[2] === 'b' ? '♭' : '';
    return { ro: RO_L[mm[1]] + acc, en: mm[1] + acc + mm[3] };
  }
  // "C4:2 D4 v r:1" -> [{m, b, tok, breath}]
  function parse(str) {
    return str.trim().split(/\s+/).map((t) => {
      if (t === 'v') return { m: null, b: 0.5, breath: true };
      const [n, bb] = t.split(':'), b = bb ? parseFloat(bb) : 1;
      if (n === 'r') return { m: null, b };
      return { m: M.midi(n), b, tok: n };
    });
  }
  const totalBeats = (seq) => seq.reduce((a, n) => a + n.b, 0);

  /* ---------- dinamică ---------- */
  const gainOf = (p) => 0.03 + 0.3 * Math.pow(p, 1.4);
  const cutoffOf = (p) => 1300 + p * 3900;
  const MARKS = [[0.08, 'pp'], [0.3, 'p'], [0.5, 'mp'], [0.68, 'mf'], [0.9, 'f'], [2, 'ff']];
  const markOf = (p) => MARKS.find((x) => p <= x[0])[1];
  const REED = [1, 0.5, 0.42, 0.3, 0.22, 0.15, 0.1, 0.07, 0.05];
  const toneOpts = (p, extra) => Object.assign({ partials: REED, gain: gainOf(p), cutoff: cutoffOf(p), q: 0.8 }, extra);
  const tu = (when, p) => A.noise({ when, dur: 0.05, filter: 'bandpass', freq: 2400, q: 0.9, gain: 0.04 + 0.1 * p, attack: 0.002 });

  /* ---------- voce (monofonică legato / cu limba / acorduri) ---------- */
  function makePlayer(mode0) {
    const P = { mode: mode0 || 'legato', p: +S.store.get('melodica.p', 0.55), listeners: [] };
    const tones = new Map(); // acorduri: midi -> ton
    let held = [], cur = null;
    const hz = (m) => M.freq(m);
    function start(m, soft) {
      return A.tone(hz(m), toneOpts(P.p, { dur: null, attack: soft ? 0.05 : 0.015, release: 0.1 }));
    }
    P.down = (m) => {
      A.ctx();
      if (P.mode === 'chord') { if (tones.has(m)) tones.get(m).stop(); tones.set(m, start(m)); return; }
      held = held.filter((x) => x !== m); held.push(m);
      if (P.mode === 'legato') {
        if (cur) { cur.tone.setFreq(hz(m), 0.012); cur.m = m; } else cur = { tone: start(m, true), m };
      } else {
        if (cur) cur.tone.stop();
        tu(A.now(), P.p); cur = { tone: start(m), m };
      }
    };
    P.up = (m) => {
      if (P.mode === 'chord') { const t = tones.get(m); if (t) { t.stop(); tones.delete(m); } return; }
      held = held.filter((x) => x !== m);
      if (!cur) return;
      if (held.length) { if (cur.m !== held[held.length - 1]) { cur.m = held[held.length - 1]; cur.tone.setFreq(hz(cur.m), 0.012); } } else { cur.tone.stop(); cur = null; }
    };
    P.setPressure = (p) => {
      P.p = Math.max(0, Math.min(1, p)); S.store.set('melodica.p', P.p);
      if (cur) cur.tone.setGain(gainOf(P.p));
      tones.forEach((t) => t.setGain(gainOf(P.p)));
      P.listeners.forEach((f) => f(P.p));
    };
    P.setMode = (m) => { P.allOff(); P.mode = m; };
    P.allOff = () => { tones.forEach((t) => t.stop()); tones.clear(); if (cur) cur.tone.stop(); cur = null; held = []; };
    return P;
  }

  /* ---------- claviatură ---------- */
  function keyboard(o) {
    const lo = o.lo, hi = o.hi, W = 40, BW = 26;
    const whites = []; for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
    const root = h('div.melodica-kb', { style: { width: whites.length * W + 'px', height: (o.height || 150) + 'px' } });
    const wrap = h('div.scroll-x.melodica-kbwrap', root);
    const els = new Map(), ptr = new Map();
    let labelFn = o.label || null;
    const kb = { el: wrap, els };
    const press = (m) => { els.get(m).classList.add('on'); o.onDown && o.onDown(m); };
    const release = (m) => { els.get(m).classList.remove('on'); o.onUp && o.onUp(m); };
    for (let m = lo; m <= hi; m++) {
      const black = isBlack(m);
      const wi = whites.filter((x) => x < m).length;
      const el = h('button.melodica-key.' + (black ? 'b' : 'w'), {
        type: 'button', tabindex: -1, 'aria-label': fullName(m), 'data-m': m,
        style: { left: (black ? wi * W - BW / 2 : wi * W) + 'px' },
        onpointerdown: (e) => {
          e.preventDefault(); if (ptr.has(e.pointerId)) return;
          ptr.set(e.pointerId, m); try { el.setPointerCapture(e.pointerId); } catch (x) { /* ignorat */ }
          press(m);
        },
        onpointerup: (e) => { if (ptr.get(e.pointerId) === m) { ptr.delete(e.pointerId); release(m); } },
        onpointercancel: (e) => { if (ptr.get(e.pointerId) === m) { ptr.delete(e.pointerId); release(m); } },
        oncontextmenu: (e) => e.preventDefault(),
      });
      els.set(m, el); root.append(el);
    }
    kb.press = (m, on) => { const el = els.get(m); if (el) el.classList.toggle('on', on); };
    kb.light = (m, cls, on) => { const el = els.get(m); if (el) el.classList.toggle(cls, on !== false); };
    kb.clear = (cls) => els.forEach((el) => el.classList.remove(cls));
    kb.setLabel = (fn) => {
      labelFn = fn;
      els.forEach((el, m) => { const t = labelFn ? labelFn(m) : null; el.textContent = t == null ? '' : t; });
    };
    kb.reveal = (m) => setTimeout(() => { const el = els.get(m); if (el) wrap.scrollLeft = Math.max(0, el.offsetLeft - wrap.clientWidth / 2 + 20); }, 30);
    kb.setLabel(labelFn);
    return kb;
  }
  const labelNames = (m) => (isBlack(m) ? null : M.ro(m) + octOf(m));

  /* ---------- control presiune ---------- */
  function pressureControl(player) {
    const mark = h('span.melodica-mark.num', markOf(player.p));
    const bar = h('i'), barBox = h('div.melodica-bar', { 'aria-hidden': 'true' }, bar);
    const range = h('input', { type: 'range', min: 0, max: 100, value: Math.round(player.p * 100), id: 'melodica-p-' + Math.random().toString(36).slice(2, 7), 'aria-label': 'Presiunea aerului', oninput: () => player.setPressure(range.value / 100) });
    const sync = (p) => { mark.textContent = markOf(p); bar.style.width = Math.round(p * 100) + '%'; range.value = Math.round(p * 100); };
    player.listeners.push(sync); sync(player.p);
    const el = h('div.melodica-pc', h('label', { for: range.id }, 'Presiunea aerului'), range, barBox, mark);
    return { el, sync };
  }

  /* ---------- tastatura calculatorului ---------- */
  const KEYMAP = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17 };
  function bindComputerKeys(b, lo, hi) {
    const downKeys = new Map();
    const typing = (e) => e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range';
    const kd = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); b.player.setPressure(b.player.p + (e.key === 'ArrowUp' ? 0.05 : -0.05)); return; }
      const k = e.key.toLowerCase();
      if (!(k in KEYMAP) || e.repeat || downKeys.has(k)) return;
      const m = 60 + KEYMAP[k]; if (m < lo || m > hi) return;
      downKeys.set(k, m); b.kb.press(m, true); b.player.down(m); if (b.hooks.down) b.hooks.down(m);
    };
    const ku = (e) => {
      const k = e.key.toLowerCase(); if (!downKeys.has(k)) return;
      const m = downKeys.get(k); downKeys.delete(k); b.kb.press(m, false); b.player.up(m); if (b.hooks.up) b.hooks.up(m);
    };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); });
  }

  function board(o) {
    o = o || {};
    const lo = o.lo || 53, hi = o.hi || 84;
    const player = makePlayer(o.mode || 'legato');
    const b = { player, hooks: { down: null, up: null }, lo, hi };
    b.kb = keyboard({ lo, hi, height: o.height || 150, label: o.label === undefined ? labelNames : o.label,
      onDown: (m) => { player.down(m); if (b.hooks.down) b.hooks.down(m); },
      onUp: (m) => { player.up(m); if (b.hooks.up) b.hooks.up(m); } });
    b.pc = pressureControl(player);
    bindComputerKeys(b, lo, hi);
    S.onLeave(() => player.allOff());
    return b;
  }

  /* ---------- redare secvențe ---------- */
  // art: 'legato' | 'tongue' | 'staccato'
  function playSeq(seq, o) {
    const c = A.ctx(), spb = 60 / (o.bpm || 80), tones = [], timers = [];
    const p0 = o.p == null ? 0.55 : o.p;
    let t = c.currentTime + 0.12, stopped = false;
    seq.forEach((n, i) => {
      const t0 = t, dur = n.b * spb; t += dur;
      const pp = typeof o.p === 'function' ? o.p(i, n) : p0;
      if (n.m != null) {
        const art = o.art || 'legato';
        const d = art === 'legato' ? dur + 0.03 : art === 'tongue' ? dur * 0.88 : Math.min(dur * 0.45, 0.35);
        if (art !== 'legato') tu(t0, pp);
        tones.push(A.tone(M.freq(n.m), toneOpts(pp, { when: t0, dur: d, attack: art === 'legato' ? 0.03 : 0.012, release: art === 'legato' ? 0.05 : 0.06 })));
      }
      timers.push(setTimeout(() => { if (!stopped && o.onNote) o.onNote(i, n); }, Math.max(0, (t0 - c.currentTime) * 1000)));
    });
    timers.push(setTimeout(() => { if (!stopped) { stopped = true; if (o.onEnd) o.onEnd(); } }, Math.max(0, (t - c.currentTime) * 1000) + 60));
    const stop = () => {
      const was = !stopped; stopped = true; timers.forEach(clearTimeout); tones.forEach((x) => x.stop());
      if (was && o.onEnd) o.onEnd();
    };
    S.onLeave(() => { stopped = true; timers.forEach(clearTimeout); tones.forEach((x) => x.stop()); });
    return { stop };
  }

  /* ---------- exercițiu cu secvență: ascultă + exersează ---------- */
  // cfg: { items:[{id,title,note,seq,bpm,fingers:{C4:1}}], lo, hi, art, names, hint }
  function sequenceStage(root, cfg) {
    const items = cfg.items;
    let item = items[0], seq = parse(item.seq), runner = null, practicing = false, pi = 0, mistakes = 0, targets = [];
    const b = board({ lo: cfg.lo || 53, hi: cfg.hi || 84, height: cfg.height || 130, mode: 'legato' });
    const status = h('p.melodica-read', { 'aria-live': 'polite' }, 'Apasă „Ascultă” sau „Exersează”.');
    const strip = h('div.melodica-strip');
    const artSel = h('select.input', { 'aria-label': 'Articulația' },
      h('option', { value: 'legato' }, 'Legato'), h('option', { value: 'tongue' }, 'Cu limba („tu”)'), h('option', { value: 'staccato' }, 'Staccato'));
    artSel.value = cfg.art || 'legato';
    const bpmLab = h('span.num', ''), bpmR = h('input', { type: 'range', min: 40, max: 140, value: item.bpm || cfg.bpm || 80, 'aria-label': 'Tempo', oninput: () => { bpmLab.textContent = bpmR.value + ' BPM'; } });
    bpmLab.textContent = bpmR.value + ' BPM';
    const namesChk = h('input', { type: 'checkbox', checked: cfg.names !== false, onchange: () => labels() });
    const hintChk = h('input', { type: 'checkbox', checked: cfg.hint !== false, onchange: () => showTarget() });
    const best = h('span.muted.small', '');
    let sel = null;
    if (items.length > 1) {
      sel = h('select.input', { 'aria-label': 'Alege melodia', onchange: () => { item = items.find((x) => x.id === sel.value); load(); } }, items.map((x) => h('option', { value: x.id }, x.title)));
    }
    function labels() {
      b.kb.setLabel((m) => {
        if (item.fingers) { const f = Object.keys(item.fingers).find((k) => M.midi(k) === m); if (f) return String(item.fingers[f]); }
        return namesChk.checked ? labelNames(m) : null;
      });
    }
    function chips() {
      strip.replaceChildren();
      seq.forEach((n, i) => {
        if (n.m == null) { strip.append(h('span.melodica-ch.rest', { 'data-i': i, title: n.breath ? 'respirație' : 'pauză' }, n.breath ? '’' : '·', h('small', n.breath ? 'aer' : 'pauză'))); return; }
        const sp = spell(n.tok);
        strip.append(h('span.melodica-ch', { 'data-i': i, title: sp.ro + ' (' + sp.en + ')' }, sp.ro, h('small', n.b === 1 ? sp.en : sp.en + ' ×' + n.b)));
      });
    }
    function load() {
      stopAll(); seq = parse(item.seq); if (item.bpm) { bpmR.value = item.bpm; bpmLab.textContent = item.bpm + ' BPM'; }
      chips(); labels();
      const rec = S.store.get('melodica.best.' + item.id, null);
      best.textContent = rec == null ? '' : 'Cel mai bun rezultat la exersare: ' + (rec === 0 ? 'fără greșeli' : rec + (rec === 1 ? ' greșeală' : ' greșeli'));
      status.textContent = item.note || 'Apasă „Ascultă” sau „Exersează”.';
      const first = seq.find((n) => n.m != null); if (first) b.kb.reveal(first.m);
    }
    function clearVis() { b.kb.clear('play'); b.kb.clear('hint'); b.kb.clear('ok'); b.kb.clear('no'); strip.querySelectorAll('.cur,.done').forEach((e) => e.classList.remove('cur', 'done')); }
    function stopAll() {
      if (runner) { const r = runner; runner = null; r.stop(); }
      practicing = false; b.hooks.down = null; b.player.allOff(); clearVis(); listenBtn.textContent = 'Ascultă'; practBtn.textContent = 'Exersează pas cu pas';
    }
    function showTarget() {
      b.kb.clear('hint'); strip.querySelectorAll('.cur').forEach((e) => e.classList.remove('cur'));
      if (!practicing) return;
      const idx = targets[pi]; const chip = strip.children[idx]; if (chip) chip.classList.add('cur');
      if (hintChk.checked) b.kb.light(seq[idx].m, 'hint', true);
    }
    function listen() {
      if (runner) { stopAll(); return; }
      stopAll(); listenBtn.textContent = 'Oprește';
      let prev = null;
      runner = playSeq(seq, {
        bpm: +bpmR.value, art: artSel.value, p: b.player.p,
        onNote: (i, n) => { if (prev != null) b.kb.light(prev, 'play', false); strip.querySelectorAll('.cur').forEach((e) => e.classList.remove('cur')); if (strip.children[i]) strip.children[i].classList.add('cur'); if (n.m != null) { b.kb.light(n.m, 'play', true); prev = n.m; } },
        onEnd: () => { runner = null; clearVis(); listenBtn.textContent = 'Ascultă'; },
      });
    }
    function practice() {
      if (practicing) { stopAll(); status.textContent = 'Exercițiu oprit.'; return; }
      stopAll(); practicing = true; pi = 0; mistakes = 0;
      targets = seq.map((n, i) => (n.m != null ? i : -1)).filter((i) => i >= 0);
      practBtn.textContent = 'Oprește exercițiul';
      status.textContent = 'Cântă notele în ordine. Fiecare notă se ia când o apeși.';
      showTarget();
      b.hooks.down = (m) => {
        if (!practicing) return;
        const idx = targets[pi];
        if (m === seq[idx].m) {
          const chip = strip.children[idx]; if (chip) { chip.classList.remove('cur'); chip.classList.add('done'); }
          b.kb.light(m, 'ok', true); setTimeout(() => b.kb.light(m, 'ok', false), 200);
          pi++;
          if (pi >= targets.length) finish(); else { status.textContent = 'Corect. ' + pi + ' / ' + targets.length + (mistakes ? ' · greșeli: ' + mistakes : ''); showTarget(); }
        } else {
          mistakes++; b.kb.light(m, 'no', true); setTimeout(() => b.kb.light(m, 'no', false), 250);
          status.textContent = 'Nu e aceasta. Caută ' + fullName(seq[idx].m).replace(/ \(.*/, '') + '. Greșeli: ' + mistakes;
        }
      };
    }
    function finish() {
      practicing = false; b.hooks.down = null; b.kb.clear('hint'); practBtn.textContent = 'Exersează pas cu pas';
      const rec = S.store.get('melodica.best.' + item.id, null);
      if (rec == null || mistakes < rec) S.store.set('melodica.best.' + item.id, mistakes);
      status.textContent = mistakes === 0 ? 'Bravo! Ai cântat tot fără nicio greșeală.' : 'Gata. Ai făcut ' + mistakes + (mistakes === 1 ? ' greșeală' : ' greșeli') + '. Mai încearcă, ținta e zero.';
      const r = S.store.get('melodica.best.' + item.id, mistakes); best.textContent = 'Cel mai bun rezultat la exersare: ' + (r === 0 ? 'fără greșeli' : r + (r === 1 ? ' greșeală' : ' greșeli'));
    }
    const listenBtn = h('button.btn.primary', { type: 'button', onclick: listen }, 'Ascultă');
    const practBtn = h('button.btn', { type: 'button', onclick: practice }, 'Exersează pas cu pas');
    artSel.addEventListener('change', () => { if (runner) { stopAll(); } });
    S.onLeave(stopAll);
    const stage = h('div.stage',
      cfg.title && h('h3', cfg.title),
      h('div.row', sel, h('label.melodica-chk', 'Articulație', artSel), h('label.melodica-chk', bpmR, bpmLab)),
      strip, b.kb.el, b.pc.el,
      h('div.row', listenBtn, practBtn, h('label.melodica-chk', namesChk, 'Nume pe clape'), h('label.melodica-chk', hintChk, 'Arată clapa următoare')),
      status, best);
    root.append(stage);
    load();
    return { stop: stopAll };
  }

  /* ---------- demo-uri pentru lecții ---------- */
  function playground(root, o) {
    o = o || {};
    const b = board({ lo: o.lo || 53, hi: o.hi || 84, mode: o.mode || 'legato', height: o.height || 140 });
    const read = h('div.melodica-read', { 'aria-live': 'polite' }, o.hint || 'Apasă o clapă.');
    b.hooks.down = (m) => { read.textContent = fullName(m); };
    root.append(h('div.stage', b.kb.el, b.pc.el, read, o.extra || null));
    b.kb.reveal(o.focus || 60);
    return b;
  }

  function explorer(root) {
    const b = board({ lo: 53, hi: 84, height: 140 });
    const read = h('div.melodica-read', { 'aria-live': 'polite' }, 'Apasă o clapă sau un buton de mai jos.');
    b.hooks.down = (m) => { read.textContent = fullName(m); };
    const names = h('input', { type: 'checkbox', checked: true, onchange: () => b.kb.setLabel(names.checked ? labelNames : null) });
    const show = (pcs) => { b.kb.clear('hint'); for (let m = 53; m <= 84; m++) if (pcs.includes(m % 12)) b.kb.light(m, 'hint', true); };
    const btn = (t, pcs) => h('button.btn', { type: 'button', onclick: () => { show(pcs); read.textContent = t; } }, t);
    root.append(h('div.stage', b.kb.el,
      h('div.row', btn('Arată toate notele Do', [0]), btn('Arată toate notele Fa', [5]), btn('Arată clapele negre', [1, 3, 6, 8, 10]),
        h('button.btn', { type: 'button', onclick: () => b.kb.clear('hint') }, 'Șterge'), h('label.melodica-chk', names, 'Nume pe clape')),
      b.pc.el, read));
    b.kb.reveal(60);
  }

  function dynamicsDemo(root) {
    const bar = h('i'), mark = h('span.melodica-big', '—'), read = h('div.melodica-read', { 'aria-live': 'polite' }, 'Alege o dinamică și ascultă cât de mult se schimbă sunetul.');
    bar.style.cssText = 'display:block;height:100%;background:#e0a443;width:0';
    const box = h('div', { style: { height: '14px', background: '#1d2b28', borderRadius: '7px', overflow: 'hidden', flex: '1 1 160px' } }, bar);
    let tone = null, timer = null;
    const stop = () => { clearInterval(timer); timer = null; if (tone) { tone.stop(); tone = null; } bar.style.width = '0'; mark.textContent = '—'; };
    S.onLeave(stop);
    function run(p0, p1, sec, label) {
      stop(); A.ctx();
      const pm = (p0 + p1) / 2;
      tone = A.tone('C4', toneOpts(pm, { dur: null, attack: 0.06, gain: gainOf(p0), release: 0.2 }));
      const t0 = performance.now();
      read.textContent = label;
      const upd = () => {
        const f = Math.min(1, (performance.now() - t0) / (sec * 1000)), p = p0 + (p1 - p0) * f;
        tone.setGain(gainOf(p)); bar.style.width = Math.round(p * 100) + '%'; mark.textContent = markOf(p);
        if (f >= 1) { clearInterval(timer); timer = null; const t = tone; tone = null; setTimeout(() => { t.stop(); bar.style.width = '0'; mark.textContent = '—'; }, 250); }
      };
      timer = setInterval(upd, 40); upd();
    }
    const b = (t, p, l) => h('button.btn', { type: 'button', onclick: () => run(p, p, 1.8, l) }, t);
    root.append(h('div.stage', h('div.row', box, mark),
      h('div.row', b('p (piano)', 0.2, 'p: aer puțin, sunet moale.'), b('mp', 0.4, 'mp: mijlociu spre moale.'), b('mf (mezzoforte)', 0.6, 'mf: aer mijlociu, sunet plin.'), b('f (forte)', 0.8, 'f: aer mult, sunet puternic dar încă frumos.')),
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => run(0.12, 0.88, 4, 'Crescendo: din ce în ce mai tare, aerul crește treptat.') }, 'Crescendo'),
        h('button.btn.primary', { type: 'button', onclick: () => run(0.88, 0.12, 4, 'Decrescendo: din ce în ce mai încet.') }, 'Decrescendo'),
        h('button.btn', { type: 'button', onclick: stop }, 'Oprește')),
      read));
  }

  function holdDemo(root) {
    const b = board({ lo: 60, hi: 72, height: 120 });
    const read = h('div.melodica-read', { 'aria-live': 'polite' }, 'Ține apăsat butonul și mișcă glisorul de presiune.');
    const btn = h('button.btn.primary.melodica-holdbtn', { type: 'button' }, 'Suflă o notă Do (ține apăsat)');
    let on = false;
    const down = (e) => { e.preventDefault(); if (on) return; on = true; try { btn.setPointerCapture(e.pointerId); } catch (x) { /* ignorat */ } b.player.down(60); b.kb.press(60, true); read.textContent = 'Presiune: ' + markOf(b.player.p) + '. Mișcă glisorul cu nota ținută.'; };
    const up = () => { if (!on) return; on = false; b.player.up(60); b.kb.press(60, false); };
    btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
    b.player.listeners.push((p) => { if (on) read.textContent = 'Presiune: ' + markOf(p); });
    root.append(h('div.stage', b.pc.el, btn, b.kb.el, read));
  }

  const CHORDS = [
    { n: 'Do major', s: 'C E G', notes: ['C4', 'E4', 'G4'] },
    { n: 'Fa major', s: 'F A C', notes: ['F4', 'A4', 'C5'] },
    { n: 'Sol major', s: 'G B D', notes: ['G3', 'B3', 'D4'] },
    { n: 'la minor', s: 'A C E', notes: ['A3', 'C4', 'E4'] },
  ];
  function chordsDemo(root) {
    const b = board({ lo: 53, hi: 84, mode: 'chord', height: 130 });
    const read = h('div.melodica-read', { 'aria-live': 'polite' }, 'Apasă un acord sau încearcă singur: mai multe clape odată.');
    b.hooks.down = (m) => { read.textContent = fullName(m); };
    const timers = []; S.onLeave(() => timers.forEach(clearTimeout));
    const playChord = (c, when, dur) => c.notes.forEach((n) => A.tone(M.freq(n), toneOpts(b.player.p * 0.8, { when, dur, gain: gainOf(b.player.p) * 0.45, attack: 0.04, release: 0.15 })));
    const light = (c, ms) => { c.notes.forEach((n) => b.kb.light(M.midi(n), 'play', true)); timers.push(setTimeout(() => c.notes.forEach((n) => b.kb.light(M.midi(n), 'play', false)), ms)); };
    const btns = CHORDS.map((c) => h('button.btn', { type: 'button', onclick: () => { A.ctx(); b.kb.clear('play'); playChord(c, A.now() + 0.02, 1.6); light(c, 1600); read.textContent = c.n + ': ' + c.notes.map((n) => spell(n).ro).join(' – '); } }, c.n));
    const prog = h('button.btn.primary', { type: 'button', onclick: () => {
      A.ctx(); b.kb.clear('play'); const spb = 60 / 70, t0 = A.now() + 0.05;
      [0, 1, 2, 0].forEach((ci, k) => { const c = CHORDS[ci]; playChord(c, t0 + k * 2 * spb, 2 * spb * 0.95); timers.push(setTimeout(() => { b.kb.clear('play'); light(c, 2 * spb * 950); read.textContent = c.n; }, k * 2 * spb * 1000)); });
    } }, 'Progresia Do – Fa – Sol – Do');
    root.append(h('div.stage', b.kb.el, b.pc.el, h('div.row', btns, prog), read));
    b.kb.reveal(60);
  }

  /* ---------- tab Cântă ---------- */
  function renderPlay(el) {
    const mode0 = S.store.get('melodica.mode', 'legato');
    const b = board({ lo: 53, hi: 84, mode: mode0, height: 170 });
    const read = h('div.melodica-read', { 'aria-live': 'polite' }, 'Apasă o clapă (sau folosește tastatura calculatorului).');
    b.hooks.down = (m) => { read.textContent = fullName(m); };
    const modes = [['legato', 'Legato (o notă, fără reatac)'], ['tongue', 'Cu limba (reatac la fiecare clapă)'], ['chord', 'Acorduri (mai multe clape)']];
    const mb = h('div.row', { role: 'group', 'aria-label': 'Mod de cântat' });
    const refresh = () => [...mb.children].forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.m === b.player.mode)));
    modes.forEach(([id, t]) => mb.append(h('button.btn', { type: 'button', 'data-m': id, onclick: () => { b.player.setMode(id); S.store.set('melodica.mode', id); refresh(); } }, t)));
    refresh();
    const names = h('input', { type: 'checkbox', checked: true, onchange: () => b.kb.setLabel(names.checked ? labelNames : null) });
    el.append(
      h('div.stage', h('div.melodica-row-between', h('h3', 'Melodica virtuală, 32 de clape (Fa3 – Do6)'), h('label.melodica-chk', names, 'Nume pe clape')),
        mb, b.kb.el, b.pc.el, read,
        h('p.muted.small', 'Tastatura calculatorului: rândul A S D F G H J K L ; \' = Do4 … Fa5 (clape albe), W E T Y U O P = clapele negre, săgețile sus/jos = mai mult/mai puțin aer. Pe telefon derulează claviatura lateral.')),
      h('div.card', h('h3', 'Cum folosești această pagină'),
        h('ul.small', h('li', 'Presiunea aerului este singurul control al volumului: apăsarea clapei nu schimbă tăria, exact ca la melodica reală.'),
          h('li', 'Legato: ține o clapă și apasă alta, nota se schimbă fără atac nou. Cu limba: fiecare clapă primește un mic „tu”.'),
          h('li', 'Acorduri: poți ține apăsate mai multe clape deodată, de exemplu Do–Mi–Sol.'))),
      h('div.card', h('h3', 'Metronom'), S.ui.metronome({ bpm: 80, beats: 4 })));
    b.kb.reveal(60);
  }

  /* ---------- tab Antrenament ---------- */
  function renderTrain(el) {
    const tabs = [['read', 'Citește nota'], ['ear', 'Ascultă nota'], ['air', 'Presiunea aerului']];
    const bar = h('div.row', { role: 'group', 'aria-label': 'Alege exercițiul' }), box = h('div.col');
    let cur = null;
    const show = (id) => {
      cur = id; [...bar.children].forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.id === id)));
      S.store.set('melodica.train', id); box.replaceChildren();
      leaveGame(); // oprește timerele jocului anterior
      if (id === 'air') airGame(box); else noteGame(box, id);
    };
    tabs.forEach(([id, t]) => bar.append(h('button.btn', { type: 'button', 'data-id': id, onclick: () => show(id) }, t)));
    el.append(bar, box, h('div.card', h('h3', 'Exercițiu cu metronomul'),
      h('p.small.muted', 'Alege o notă, repet-o patru ori pe fiecare bătaie cu „tu” egal, apoi șase bătăi legato (o singură „du” și doar degetele schimbă nota). Începe lent, la 60 BPM.'),
      S.ui.metronome({ bpm: 60, beats: 4 })));
    show(S.store.get('melodica.train', 'read'));
  }
  let gameCleanup = [];
  function leaveGame() { gameCleanup.forEach((f) => f()); gameCleanup = []; }

  function noteGame(box, mode) {
    const total = 10;
    const ear = mode === 'ear';
    let round = 0, score = 0, target = null, locked = false, active = false;
    const timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clean = () => timers.forEach(clearTimeout); S.onLeave(clean); gameCleanup.push(clean);
    const b = board({ lo: 60, hi: ear ? 72 : 84, height: 140, label: null });
    const prompt = h('div.melodica-big', 'Pregătit?');
    const info = h('div.melodica-read', { 'aria-live': 'polite' }, ear ? 'Ascultă nota și găsește clapa. Referința este Do central (Do4).' : 'Vezi numele unei note și apasă clapa potrivită, în orice octavă.');
    const sc = h('span.num', ''), rec = h('span.muted.small', '');
    const key = 'melodica.best.' + mode;
    const showRec = () => { const r = S.store.get(key, null); rec.textContent = r == null ? '' : 'Record: ' + r + ' / ' + total; };
    const acc = h('input', { type: 'checkbox' }), help = h('input', { type: 'checkbox', onchange: () => b.kb.setLabel(help.checked ? labelNames : null) });
    const pool = () => { const a = []; for (let m = 60; m <= (ear ? 72 : 83); m++) if (ear ? !isBlack(m) : (acc.checked || !isBlack(m))) a.push(m); return a; };
    const startBtn = h('button.btn.primary', { type: 'button', onclick: () => begin() }, 'Începe');
    const again = h('button.btn', { type: 'button', style: { display: ear ? '' : 'none' }, onclick: () => { if (target != null) { A.ctx(); A.tone(M.freq(target), toneOpts(b.player.p, { dur: 1.2, attack: 0.03 })); } } }, 'Repetă nota');
    const ref = h('button.btn', { type: 'button', style: { display: ear ? '' : 'none' }, onclick: () => { A.ctx(); A.tone(M.freq(60), toneOpts(b.player.p, { dur: 1.2, attack: 0.03 })); } }, 'Redă Do4 (referință)');
    function next() {
      round++; b.kb.clear('ok'); b.kb.clear('no'); locked = false;
      if (round > total) return end();
      const pl = pool(); let m; do { m = pl[Math.floor(Math.random() * pl.length)]; } while (m === target && pl.length > 1);
      target = m; sc.textContent = 'Runda ' + round + ' / ' + total + ' · scor ' + score;
      if (ear) { prompt.textContent = '?'; later(() => { A.ctx(); A.tone(M.freq(m), toneOpts(b.player.p, { dur: 1.2, attack: 0.03 })); }, 150); info.textContent = 'Ce notă auzi?'; }
      else { prompt.textContent = fullName(m).replace(/\d/, ''); info.textContent = 'Apasă această notă pe claviatură.'; }
    }
    function begin() { A.ctx(); round = 0; score = 0; active = true; startBtn.textContent = 'Reîncepe'; next(); }
    function end() {
      active = false; prompt.textContent = score + ' / ' + total;
      const r = S.store.get(key, null); let msg = 'Rezultat final.';
      if (r == null || score > r) { S.store.set(key, score); msg = 'Rezultat nou, cel mai bun de până acum!'; }
      info.textContent = msg; showRec(); sc.textContent = '';
    }
    b.hooks.down = (m) => {
      if (!active || locked) return;
      const good = ear ? m === target : (m % 12) === (target % 12);
      locked = true;
      if (good) { score++; b.kb.light(m, 'ok', true); info.textContent = 'Corect: ' + fullName(target) + '.'; }
      else { b.kb.light(m, 'no', true); b.kb.light(target, 'ok', true); info.textContent = 'Nu. Era ' + fullName(target) + '.'; }
      later(next, 900);
    };
    box.append(h('div.stage',
      h('div.row', startBtn, again, ref, sc),
      prompt, b.kb.el,
      h('div.row', !ear && h('label.melodica-chk', acc, 'Include clapele negre (diezi)'), h('label.melodica-chk', help, 'Ajutor: arată numele pe clape')),
      info, rec, b.pc.el));
    showRec(); b.kb.reveal(60);
  }

  function airGame(box) {
    const total = 8, targets = ['p', 'mp', 'mf', 'f'];
    let round = 0, score = 0, target = null, active = false, t0 = 0;
    const timers = []; const clean = () => timers.forEach(clearTimeout); S.onLeave(clean); gameCleanup.push(clean);
    const b = board({ lo: 60, hi: 72, height: 120 });
    const prompt = h('div.melodica-big', 'Pregătit?'), live = h('span.melodica-mark.num', markOf(b.player.p));
    b.player.listeners.push((p) => { live.textContent = markOf(p); });
    const info = h('div.melodica-read', { 'aria-live': 'polite' }, 'Setează glisorul la dinamica cerută, apoi ține apăsată o clapă cel puțin o secundă. Se verifică presiunea când o ridici.');
    const sc = h('span.num', ''), rec = h('span.muted.small', '');
    const key = 'melodica.best.aer';
    const showRec = () => { const r = S.store.get(key, null); rec.textContent = r == null ? '' : 'Record: ' + r + ' / ' + total; };
    const names = { p: 'p (piano, încet)', mp: 'mp (mezzopiano)', mf: 'mf (mezzoforte)', f: 'f (forte, tare)' };
    function next() {
      round++;
      if (round > total) { active = false; prompt.textContent = score + ' / ' + total; const r = S.store.get(key, null); if (r == null || score > r) { S.store.set(key, score); info.textContent = 'Rezultat nou, cel mai bun!'; } else info.textContent = 'Rezultat final.'; showRec(); sc.textContent = ''; return; }
      let t; do { t = targets[Math.floor(Math.random() * targets.length)]; } while (t === target);
      target = t; prompt.textContent = names[t]; sc.textContent = 'Runda ' + round + ' / ' + total + ' · scor ' + score;
    }
    b.hooks.down = () => { t0 = performance.now(); };
    b.hooks.up = () => {
      if (!active) return;
      const held = performance.now() - t0, got = markOf(b.player.p);
      if (held < 900) { info.textContent = 'Ține nota mai mult, cel puțin o secundă.'; return; }
      const ok = got === target;
      if (ok) score++;
      info.textContent = ok ? 'Corect, ai cântat ' + got + '.' : 'Ai cântat ' + got + ', se cerea ' + target + '.';
      timers.push(setTimeout(next, 900));
    };
    const start = h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); round = 0; score = 0; active = true; start.textContent = 'Reîncepe'; target = null; next(); } }, 'Începe');
    box.append(h('div.stage', h('div.row', start, sc), prompt, h('div.row', h('span.muted', 'Acum cânți:'), live), b.pc.el, b.kb.el, info, rec,
      h('p.muted.small', 'Intervale folosite: p până la 0,30 din glisor, mp 0,30–0,50, mf 0,50–0,68, f 0,68–0,90 (poziția glisorului împărțită la 100).')));
    showRec();
  }

  /* ---------- tab Melodii ---------- */
  const MELODII = [
    { id: 'oda', title: 'Oda bucuriei (Beethoven, tema)', bpm: 84, note: 'Tot cântecul stă în poziția Do–Sol: degetul 1 pe Do, 5 pe Sol.',
      fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 },
      seq: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2' },
    { id: 'maria', title: 'Mary Had a Little Lamb (tradițional)', bpm: 90, note: 'Mai ales note vecine (Do–Re–Mi), cu un salt la Sol; ideal pentru legato.',
      seq: 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4' },
    { id: 'steluta', title: 'Twinkle, Twinkle (melodie tradițională franceză)', bpm: 84, note: 'Atenție la saltul de cvintă Do–Sol și la mutarea mâinii spre La.',
      seq: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2' },
    { id: 'frate', title: 'Frate Iacob / Frère Jacques (cânon tradițional)', bpm: 96, note: 'Pentru ultimele două rânduri mâna se mută spre stânga (Sol3 sub Do4).',
      seq: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2' },
    { id: 'original', title: 'Respiră și curge (motiv original, pentru legato)', bpm: 66, note: 'Motiv original compus pentru acest curs. Respirația (’) cade între fraze.',
      seq: 'C4:2 E4:2 G4:2 E4:2 v A4:2 G4:2 F4:2 E4:2 v D4 E4 F4 D4 G4:2 E4:2 v D4:2 C4:4' },
  ];
  function renderSongs(el) {
    el.append(h('p.muted', { style: { maxWidth: '62ch' } }, 'Melodii simple din repertoriul tradițional și un motiv original. Ascultă mai întâi, apoi exersează pas cu pas: clapa următoare este luminată. Cu „Arată clapa următoare” oprit, exercițiul devine un test de memorie.'));
    sequenceStage(el, { items: MELODII, lo: 53, hi: 84, art: 'legato', height: 150 });
  }

  /* ---------- tab Game și acorduri ---------- */
  function scaleSeq(toks) { const up = toks, down = toks.slice(0, -1).reverse(); return up.join(' ') + ' ' + down.slice(0, -1).join(' ') + ' ' + toks[0] + ':2'; }
  const SCALES = [
    { id: 'sc-do', title: 'Do major', toks: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], fingers: { C4: 1, D4: 2, E4: 3, F4: 1, G4: 2, A4: 3, B4: 4, C5: 5 }, note: 'Fără alterații: doar clape albe. Cifrele sunt digitația de pian pentru mâna dreaptă, la urcare (adaptare, poți alege altă digitație comodă).' },
    { id: 'sc-sol', title: 'Sol major (un diez: Fa♯)', toks: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4'] },
    { id: 'sc-fa', title: 'Fa major (un bemol: Si♭)', toks: ['F3', 'G3', 'A3', 'Bb3', 'C4', 'D4', 'E4', 'F4'] },
    { id: 'sc-re', title: 'Re major (doi dieze: Fa♯, Do♯)', toks: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'] },
    { id: 'sc-lam', title: 'la minor natural', toks: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'] },
    { id: 'sc-lah', title: 'la minor armonic (Sol♯)', toks: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G#4', 'A4'] },
    { id: 'sc-pent', title: 'Pentatonică în Do (Do Re Mi Sol La)', toks: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'], note: 'Cinci sunete diferite: orice combinație sună bine, ideală pentru improvizație.' },
  ];
  function renderRef(el) {
    const items = SCALES.map((s) => Object.assign({ id: s.id, title: s.title, bpm: 72, seq: scaleSeq(s.toks), note: s.note || 'Urcă și coboară legato, apoi încearcă cu limba.' }, s.fingers ? { fingers: s.fingers } : {}));
    el.append(h('h3', 'Game: urcă și coboară'));
    sequenceStage(el, { items, lo: 53, hi: 86, art: 'legato', height: 130 });
    const chords = h('table', h('thead', h('tr', ['Acord', 'Note', 'Treaptă în Do major'].map((t) => h('th', t)))),
      h('tbody', [['Do major', 'Do – Mi – Sol (C E G)', 'I'], ['Fa major', 'Fa – La – Do (F A C)', 'IV'], ['Sol major', 'Sol – Si – Re (G B D)', 'V'], ['la minor', 'La – Do – Mi (A C E)', 'vi']].map((r) => h('tr', r.map((c) => h('td', c))))));
    const dyn = h('table', h('thead', h('tr', ['Semn', 'Nume', 'Aer (melodica)'].map((t) => h('th', t)))),
      h('tbody', [['pp', 'pianissimo, foarte încet', 'puțin, aproape în șoaptă'], ['p', 'piano, încet', 'puțin'], ['mp', 'mezzopiano', 'mediu spre puțin'], ['mf', 'mezzoforte', 'mediu'], ['f', 'forte, tare', 'mult, dar controlat'], ['ff', 'fortissimo, foarte tare', 'cât se poate fără sunet strident']].map((r) => h('tr', r.map((c) => h('td', c))))));
    const art = h('table', h('thead', h('tr', ['Semn', 'Nume', 'Cum sună pe melodica'].map((t) => h('th', t)))),
      h('tbody', [['arc peste note', 'legato (liră)', 'o singură „du”, degetele schimbă nota fără reatac'], ['punct sub/peste notă', 'staccato', 'notă scurtă, aerul se oprește repede'], ['liniuță', 'tenuto', 'notă ținută pe toată valoarea, cu atac ușor'], ['>', 'accent', 'atac mai puternic cu limba și un plus de aer']].map((r) => h('tr', r.map((c) => h('td', c))))));
    const names = h('table', h('thead', h('tr', ['Română', 'Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'].map((t) => h('th', t)))), h('tbody', h('tr', ['Literă internațională', 'C', 'D', 'E', 'F', 'G', 'A', 'B'].map((t) => h('td', t)))));
    el.append(
      h('div.card', h('h3', 'Acorduri simple pentru acompaniament'), h('div.melodica-tbl-wrap.prose', chords), h('p.small.muted', 'Pe melodica poți cânta două sau trei clape deodată, în modul „Acorduri” din tabul Cântă. La instrumentele cu 32 de clape, acordurile de trei sunete sunt la limita comodă a mâinii.')),
      h('div.card', h('h3', 'Dinamica'), h('div.melodica-tbl-wrap.prose', dyn)),
      h('div.card', h('h3', 'Articulația'), h('div.melodica-tbl-wrap.prose', art)),
      h('div.card', h('h3', 'Numele notelor'), h('div.melodica-tbl-wrap.prose', names), h('p.small.muted', 'Do central este Do4 (C4). Melodica cu 32 de clape începe la Fa3 (F3) și se termină la Do6 (C6), în total două octave și jumătate.')));
  }

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'instrumentul', title: 'Cunoaște melodica', level: 1, minutes: 6,
      html: `<p>Melodica este un instrument cu <b>clape ca de pian</b>, dar care se cântă <b>suflând</b> aer printr-un muștiuc. Sunetul vine de la niște lamele metalice mici, numite <b>limbi libere</b>, puse în vibrație de aerul tău. Când apeși o clapă, aerul poate trece doar prin limba acelei note.</p>
<p>Modelele obișnuite au 25, 27, 32 sau 37 de clape. Aici folosim modelul cu <b>32 de clape, de la Fa3 la Do6</b>, unul dintre cele mai răspândite.</p>
<ul><li><b>Cu muștiuc direct:</b> ții instrumentul cu mâna stângă și cânți cu dreapta, ca la o mică claviatură suflată.</li>
<li><b>Cu furtun flexibil:</b> pui melodica pe masă și cânți cu ambele mâini, iar furtunul duce aerul la gură.</li></ul>
<div class="note">Clapa nu are „forță”: oricât de tare ai apăsa, volumul îl dă doar aerul. De aceea controlul suflului este secretul melodicii.</div>
<p>Încearcă mai jos: apasă clape și ascultă. Poți deruli claviatura lateral.</p>`,
      demo(el) { playground(el, { hint: 'Apasă o clapă, apoi mișcă glisorul de presiune.' }); } },

    { id: 'aerul', title: 'Aerul: presiune și sunet', level: 1, minutes: 7,
      html: `<p>Suflă <b>constant și calm</b>, ca și cum ai sufla pe o ceașcă fierbinte, fără să te umfli în obraji. Aerul vine din abdomen: inspiră pe nas sau pe lateralul gurii, lasă umerii jos.</p>
<ul><li><b>Prea puțin aer:</b> sunet slab, nesigur, uneori nota nu pornește.</li>
<li><b>Aer potrivit:</b> sunet plin, stabil.</li>
<li><b>Prea mult aer:</b> sunet aspru, strident; la unele instrumente nota poate ieși ușor prea sus.</li></ul>
<p>Doar <b>sufli</b>, nu tragi aer prin muștiuc: instrumentul nu este făcut pentru asta și intră umezeală în el.</p>
<div class="note">Exercițiu: ține apăsat butonul de mai jos și mișcă glisorul de presiune. Ascultă cum se schimbă volumul și culoarea sunetului.</div>`,
      demo(el) { holdDemo(el); } },

    { id: 'clapele', title: 'Clapele și numele notelor', level: 1, minutes: 7,
      html: `<p>Clapele albe se numesc, în ordine, <b>Do Re Mi Fa Sol La Si</b> (în notația internațională C D E F G A B), apoi totul se repetă. Clapele negre sunt diezii și bemolii (ex. Do♯ = Re♭).</p>
<p>Cum găsești notele: clapele negre sunt în grupuri de <b>2</b> și de <b>3</b>. <b>Do</b> este mereu clapa albă din stânga grupului de două negre. <b>Fa</b> este în stânga grupului de trei.</p>
<p>Do din mijlocul instrumentului se numește <b>Do central (Do4, C4)</b>. Mai sus, numărul octavei crește.</p>
<p>Folosește butoanele pentru a vedea unde sunt notele Do și Fa pe toată claviatura.</p>`,
      demo(el) { explorer(el); } },

    { id: 'degete', title: 'Poziția mâinii și degetele 1–5', level: 1, minutes: 8,
      html: `<p>Degetele se numerotează de la <b>1 (degetul mare)</b> la <b>5 (degetul mic)</b>. Ține degetele ușor curbate, ca și cum ai ține o minge mică; încheietura rămâne dreaptă, relaxată.</p>
<p><b>Poziția Do:</b> degetul 1 pe Do, 2 pe Re, 3 pe Mi, 4 pe Fa, 5 pe Sol. Aproape toate melodiile simple se pot cânta fără să muți mâna.</p>
<p>Apasă clapele cu vârful degetelor, scurt și ușor; forța nu schimbă volumul. Cifrele sunt scrise pe clape. Apasă „Exersează” și urmează clapa luminată: 1-2-3-4-5-4-3-2-1.</p>`,
      demo(el) { sequenceStage(el, { items: [{ id: 'deg-1', title: 'Degetele 1–5 în sus și în jos', seq: 'C4 D4 E4 F4 G4 F4 E4 D4 C4:2', bpm: 70, fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, note: 'Cifrele de pe clape sunt degetele mâinii drepte.' }], lo: 53, hi: 79, height: 120 }); } },

    { id: 'limba', title: 'Articulația cu limba: „tu” și „du”', level: 1, minutes: 8,
      html: `<p>La melodica, <b>limba</b> pornește fiecare notă, ca la flaut sau la trompetă. Gândește o silabă:</p>
<ul><li><b>„tu”</b>: atac clar, scurt (staccato, ritmuri precise).</li>
<li><b>„du”</b>: atac mai moale, pentru melodii cântate.</li>
<li><b>Legato</b>: o singură „du” la început, apoi aerul curge continuu și doar degetele schimbă nota.</li></ul>
<p>Pentru note repetate (Do Do Do), limba este singurul mod de a le separa, fiindcă clapa rămâne la fel. Compară mai jos cele trei articulații cu aceeași melodie.</p>`,
      demo(el) { sequenceStage(el, { items: [
        { id: 'art-1', title: 'Note repetate și vecine', seq: 'C4 C4 D4 D4 E4 E4 D4:2', bpm: 76, note: 'Schimbă articulația și ascultă diferența.' },
        { id: 'art-2', title: 'Do – Mi – Sol', seq: 'C4 E4 G4 E4 C4:2', bpm: 76 }], lo: 53, hi: 79, height: 120 }); } },

    { id: 'dinamica', title: 'Dinamica: forte, piano, crescendo', level: 1, minutes: 7,
      html: `<p>Pe melodica nu poți apăsa mai tare clapa: <b>dinamica vine doar din aer</b>. Mai mult aer, sunet mai tare (<i>forte</i>, f); mai puțin aer, sunet mai încet (<i>piano</i>, p).</p>
<ul><li><b>Crescendo</b> (&lt;): aerul crește treptat.</li>
<li><b>Decrescendo</b> (&gt;): aerul scade treptat.</li></ul>
<p>Controlul fin se învață cel mai bine pe o notă lungă: ține Do 4–8 secunde și schimbă încet aerul. Dacă sunetul tremură sau pare să tușească, ai schimbat aerul prea brusc.</p>
<p>Ascultă cum sună fiecare nuanță și cele două mișcări de mai jos.</p>`,
      demo(el) { dynamicsDemo(el); } },

    { id: 'legato', title: 'Legato și respirația în frază', level: 2, minutes: 8,
      html: `<p>O <b>frază muzicală</b> este ca o propoziție: se cântă dintr-o suflare și se termină cu o respirație. Pe melodica poți respira doar în pauze, deci planifică unde.</p>
<ul><li>Alege locurile de respirație la finalul fiecărui rând sau după note lungi.</li>
<li>Inspiră repede, nu pierde ritmul: respirația ia un timp mic, scurtat din nota dinainte.</li>
<li>Cântă legato în interiorul frazei: aerul nu se oprește între note.</li></ul>
<p>Motivul de mai jos este <b>original</b>, scris pentru exercițiu. Respirațiile sunt semnul ’.</p>`,
      demo(el) { sequenceStage(el, { items: [MELODII[4]], lo: 53, hi: 79, height: 120 }); } },

    { id: 'gama', title: 'Gama Do major', level: 2, minutes: 9,
      html: `<p>Gama este o scară de opt note la distanță de tonuri și semitonuri. <b>Do major</b> folosește doar clape albe: Do Re Mi Fa Sol La Si Do. Semitonurile sunt între Mi–Fa și Si–Do.</p>
<p>Digitația de pian pentru mâna dreaptă la urcare este <b>1 2 3 – 1 2 3 4 5</b>: după degetul 3 pe Mi, degetul mare trece pe sub mână pe Fa. Poți începe lent: 60 BPM, apoi urcă.</p>
<p>Exersează gama legato, apoi cu limba. Urmărește să ai un sunet egal ca volum pe toate notele, deci aer constant.</p>`,
      demo(el) { sequenceStage(el, { items: [{ id: 'gama-do', title: 'Gama Do major', seq: scaleSeq(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']), bpm: 72, fingers: SCALES[0].fingers, note: 'Digitația de pian (adaptabilă) este scrisă pe clape.' },
        { id: 'gama-pent', title: 'Pentatonica Do', seq: scaleSeq(['C4', 'D4', 'E4', 'G4', 'A4', 'C5']), bpm: 72 }], lo: 53, hi: 79, height: 120 }); } },

    { id: 'oda', title: 'Prima melodie: Oda bucuriei', level: 2, minutes: 12,
      html: `<p>Tema din finalul Simfoniei a IX-a de Beethoven este un cântec de domeniu public și intră întreg în poziția Do–Sol: 3 3 4 5 – 5 4 3 2 – 1 1 2 3 – 3 2 2 (primul rând).</p>
<p>Pași de lucru: 1) Ascultă. 2) Exersează pas cu pas, cu clapa luminată. 3) Oprește luminarea și cântă din memorie. 4) Cântă legato, cu respirație la sfârșitul fiecărui rând.</p>`,
      demo(el) { sequenceStage(el, { items: [MELODII[0]], lo: 53, hi: 79, height: 120 }); } },

    { id: 'salturi', title: 'Salturi și mutarea mâinii', level: 2, minutes: 10,
      html: `<p>Când o melodie iese din cele cinci note, <b>muți mâna</b> fără să ridici capul și fără să te uiți la degete. Întâi o mică mișcare a încheieturii, apoi degetele cad pe clapele noi.</p>
<p>Exemple: <i>Twinkle, Twinkle</i> sare de la Do la Sol (cvintă) și urcă la La; <i>Frate Iacob</i> coboară la Sol3 în final. Cântă încet, apoi accelerează doar când nu mai greșești.</p>`,
      demo(el) { sequenceStage(el, { items: [MELODII[2], MELODII[3], MELODII[1]], lo: 53, hi: 79, height: 120 }); } },

    { id: 'acorduri', title: 'Acorduri și două sunete odată', level: 3, minutes: 10,
      html: `<p>Melodica este polifonică: dacă apeși mai multe clape, sună toate (cu aceeași aer). Un <b>acord major</b> are trei note: tonica, terța și cvinta, de exemplu <b>Do – Mi – Sol</b>.</p>
<p>Acordurile de bază în Do major: <b>Do major</b> (I), <b>Fa major</b> (IV), <b>Sol major</b> (V). În progresia Do–Fa–Sol–Do poți acompania multe cântece simple.</p>
<p>Nu e nevoie să cânți toate trei: două note (Do și Sol) sună deja plin și sunt mai comode pentru mână.</p>`,
      demo(el) { chordsDemo(el); } },

    { id: 'ingrijire', title: 'Îngrijirea și igiena instrumentului', level: 1, minutes: 5,
      html: `<ul><li>Folosește un <b>muștiuc personal</b>, pe care îl speli cu apă călduță și săpun, separat de instrument. Dacă ai furtun, scoate-l și spală-l la fel.</li>
<li>Nu sufla niciodată cu apă sau băutură în gură, nu mânca înainte de a cânta fără să te clătești.</li>
<li>Nu trage aer prin muștiuc; sufli doar.</li>
<li>După cântat, scoate muștiucul, scutură ușor instrumentul cu orificiul în jos ca să iasă condensul, apoi lasă-l la uscat.</li>
<li>Nu îndoi lamelele și nu băga obiecte în interior. Păstrează instrumentul în husă, ferit de umezeală și căldură puternică.</li>
<li>Acordajul este fix de la fabrică, în general la La = 440 Hz. Dacă o notă sună fals, nu încerca să o repari singur: apelează la un service.</li></ul>
<div class="note">Detaliile exacte (ce se poate demonta, cum se curăță) diferă între modele: citește instrucțiunile producătorului sau întreabă un profesor.</div>` },
  ];

  S.register({
    id: 'melodica', name: 'Melodică', family: 'Clape',
    tagline: 'Clape de pian și suflu de flaut: dinamică prin aer, legato și melodii simple.',
    intro: 'Melodica se cântă cu clape și se sună prin suflat. Aici înveți controlul presiunii aerului, articulația cu limba, gamele și primele melodii.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'melodii', label: 'Melodii', render: renderSongs },
      { id: 'game', label: 'Game și acorduri', render: renderRef },
    ],
  });
})();
