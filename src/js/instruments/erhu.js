/* SPDX-License-Identifier: Apache-2.0 */
/* Erhu (vioară chineză cu două coarde) — modul pentru „Școala de instrumente”. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date și teorie ---------- */
  const STR = [
    { name: 'coarda joasă', open: 62 },   // Re4
    { name: 'coarda înaltă', open: 69 },  // La4
  ];
  const SPAN = 15;                         // semitonuri afișate pe fiecare coardă
  const KEYS = [
    { ro: 'Re', en: 'D', pc: 2 },
    { ro: 'Sol', en: 'G', pc: 7 },
    { ro: 'La', en: 'A', pc: 9 },
    { ro: 'Do', en: 'C', pc: 0 },
  ];
  const DEG = [0, 2, 4, 7, 9];             // pentatonica majoră (1 2 3 5 6)
  const MODE_NAMES = ['gong', 'shang', 'jue', 'zhi', 'yu'];  // denumirile tradiționale ale celor 5 trepte
  const fr = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const lab = (m) => M.ro(Math.round(m)) + ' (' + M.name(Math.round(m)) + ')';
  const pcsOf = (k) => new Set(DEG.map((d) => (KEYS[k].pc + d) % 12));
  const tonicOf = (k, mode) => (KEYS[k].pc + DEG[mode]) % 12;
  const semis = (d) => 12 * Math.floor(d / 5) + DEG[((d % 5) + 5) % 5];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const strFor = (m) => (m >= 69 ? 1 : 0);

  const st = {
    key: clamp(S.store.get('erhu.key', 0), 0, 3), mode: clamp(S.store.get('erhu.mode', 0), 0, 4),
    snap: S.store.get('erhu.snap', false), marks: S.store.get('erhu.marks', true),
    vib: S.store.get('erhu.vib', 12), vol: S.store.get('erhu.vol', 0.22),
  };
  const save = (k) => S.store.set('erhu.' + k, st[k]);

  /* ---------- stil ---------- */
  if (!document.getElementById('erhu-style')) {
    const css = `
.erhu-board{display:flex;flex-direction:column;gap:10px}
.erhu-lname{font-size:.78rem;color:#9db0aa;margin-bottom:3px}
.erhu-track{position:relative;height:66px;border-radius:10px;background:#1b2926;border:1px solid var(--stage-line);touch-action:none;user-select:none;-webkit-user-select:none;cursor:ew-resize;overflow:hidden}
.erhu-track:focus-visible{outline:2px solid #e0a443}
.erhu-str{position:absolute;left:0;right:0;top:50%;height:2px;background:linear-gradient(90deg,#c9b98f,#8f8566);transform:translateY(-50%)}
.erhu-track.act .erhu-str{background:#e0a443;box-shadow:0 0 8px #e0a443}
.erhu-mk{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed rgba(217,226,221,.28);pointer-events:none}
.erhu-mk.sm{border-left-color:rgba(217,226,221,.12);top:36%;bottom:36%}
.erhu-mk b{position:absolute;bottom:3px;left:0;transform:translateX(-50%);font:600 .68rem var(--font-body);color:#d9e2dd;white-space:nowrap}
.erhu-mk.ton{border-left:2px solid #e0a443}
.erhu-mk.ton b{color:#e0a443}
.erhu-mk.on{border-left:3px solid #fff}
.erhu-mk.on b{color:#fff}
.erhu-open{position:absolute;left:5px;top:5px;font-size:.66rem;color:#9db0aa;pointer-events:none}
.erhu-cur{position:absolute;top:6px;bottom:6px;width:3px;margin-left:-1px;border-radius:2px;background:#fff;opacity:0;pointer-events:none;box-shadow:0 0 6px #fff}
.erhu-track.act .erhu-cur{opacity:.9}
.erhu-read{min-height:1.6em;font:600 1.05rem var(--font-display);color:#fff}
.erhu-ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
.erhu-ctl .btn{min-height:40px}
.erhu-ctl select{min-height:40px}
.erhu-bar{height:14px;border-radius:7px;background:var(--line);position:relative;overflow:hidden}
.erhu-bar i{position:absolute;top:0;bottom:0;width:22%;background:var(--brass);border-radius:7px;transition:left linear}
.erhu-meter{height:18px;border-radius:9px;background:var(--line);position:relative}
.erhu-meter i{position:absolute;top:2px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--spruce)}
.erhu-meter u{position:absolute;left:50%;top:0;bottom:0;border-left:2px solid var(--ink);opacity:.4}
.erhu-notes{display:flex;flex-wrap:wrap;gap:6px}
.erhu-notes .btn{min-width:44px;min-height:40px}
.erhu-seq{display:flex;flex-wrap:wrap;gap:4px}
.erhu-seq span{padding:6px 9px;border-radius:8px;border:1px solid var(--line);background:var(--surface);font-size:.85rem;min-width:36px;text-align:center}
.erhu-seq span.on{background:var(--brass);color:#14201e;border-color:var(--brass)}
.erhu-svg{max-width:300px;width:100%;color:var(--ink)}
.erhu-score{display:flex;gap:14px;flex-wrap:wrap}
.erhu-score span{font-size:.9rem}
.erhu-tbl{width:100%;border-collapse:collapse;font-size:.9rem}
.erhu-tbl th,.erhu-tbl td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left}
`;
    document.head.append(h('style', { id: 'erhu-style' }, css));
  }

  /* ---------- sunet ---------- */
  const live = new Set(), timers = new Set(), intervals = new Set();
  function cleanup() {
    timers.forEach(clearTimeout); timers.clear();
    intervals.forEach(clearInterval); intervals.clear();
    live.forEach((v) => { try { v.stop(); } catch (e) {} }); live.clear();
  }
  const arm = () => S.onLeave(cleanup);
  function later(fn, ms) { arm(); const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function every(fn, ms) { arm(); const id = setInterval(fn, ms); intervals.add(id); return id; }
  const PART = [1, 0.9, 0.72, 0.5, 0.42, 0.28, 0.2, 0.12, 0.08];
  // voce de arcuș susținută; m poate fi fracționar (semitonuri)
  function startVoice(si, m, o) {
    o = o || {}; arm();
    const v = A.tone(fr(m), { partials: PART, attack: o.attack || 0.07, sustain: 1, dur: null, release: 0.14, cutoff: si ? 4300 : 3200, q: 1.1,
      gain: o.gain == null ? st.vol : o.gain, vibrato: o.vib ? { rate: 5.6, depth: o.vib, delay: 0.18 } : undefined });
    A.noise({ dur: 0.05, gain: 0.025, filter: 'bandpass', freq: 3200, q: 1 });
    live.add(v);
    return { set(mm, g) { v.setFreq(fr(mm), g || 0.012); }, gain(g) { v.setGain(g); }, stop() { v.stop(); live.delete(v); } };
  }
  function note(m, ms, o) {
    const v = startVoice(strFor(m), m, Object.assign({ vib: 0, attack: 0.04 }, o));
    later(() => v.stop(), ms || 700);
    return v;
  }
  // secvență [{m, b, g}] (m=null: pauză). Returnează {stop}
  function playSeq(seq, bpm, cb) {
    let t = 0, cur = null, ids = [], dead = false;
    const beat = 60000 / bpm;
    seq.forEach((n, i) => {
      ids.push(later(() => {
        if (dead) return;
        if (n.m == null) { if (cur) { cur.stop(); cur = null; } return; }
        if (n.g && cur) cur.set(n.m, 0.1);
        else { if (cur) cur.stop(); cur = startVoice(strFor(n.m), n.m, { vib: 8, attack: 0.05, gain: 0.2 }); }
        if (cb) cb(n, i);
      }, t));
      t += n.b * beat;
    });
    ids.push(later(() => { if (cur) cur.stop(); cur = null; if (cb) cb(null, -1); }, t + 100));
    return { stop() { dead = true; ids.forEach((id) => { clearTimeout(id); timers.delete(id); }); if (cur) { cur.stop(); cur = null; } if (cb) cb(null, -1); } };
  }

  /* ---------- „grif” virtual: benzi de înălțime continuă ---------- */
  // cfg: {pcs(), tonic(), snap(), marks(), vib(), onMove(m,si), onStart(), onEnd(m,si)}
  function makeBoard(cfg) {
    const lanes = [];
    const el = h('div.erhu-board');
    STR.forEach((s, si) => {
      const track = h('div.erhu-track', { tabindex: 0, role: 'slider', 'aria-label': 'Înălțime pe ' + s.name + ' (' + M.name(s.open) + ')', 'aria-valuetext': lab(s.open) });
      const cur = h('div.erhu-cur');
      const mk = h('div');
      track.append(h('div.erhu-str'), mk, h('div.erhu-open', 'coardă liberă'), cur);
      const pad = 16;
      const posCss = (m) => 'calc(' + pad + 'px + ' + (((m - s.open) / SPAN) * 100).toFixed(3) + '% * 1 - ' + (((m - s.open) / SPAN) * 2 * pad).toFixed(2) + 'px)';
      const draw = () => {
        mk.replaceChildren();
        if (!cfg.marks()) return;
        const pcs = cfg.pcs(), ton = cfg.tonic();
        for (let k = 0; k <= SPAN; k++) {
          const m = s.open + k, pc = m % 12, inS = pcs.has(pc);
          const e = h('div.erhu-mk' + (inS ? '' : '.sm') + (inS && pc === ton ? '.ton' : ''), { 'data-m': m, style: { left: posCss(m) } });
          if (inS) e.append(h('b', M.ro(m)));
          mk.append(e);
        }
      };
      let voice = null, lastM = s.open;
      const midiAt = (x) => {
        const r = track.getBoundingClientRect();
        const f = clamp((x - r.left - pad) / (r.width - 2 * pad), 0, 1);
        let m = s.open + f * SPAN;
        if (cfg.snap()) {
          const pcs = cfg.pcs(); let best = null;
          for (let k = 0; k <= SPAN; k++) { const c = s.open + k; if (pcs.has(c % 12) || k === 0) { if (best == null || Math.abs(c - m) < Math.abs(best - m)) best = c; } }
          m = best;
        }
        return m;
      };
      const move = (m) => {
        lastM = m; cur.style.left = posCss(m);
        track.setAttribute('aria-valuetext', lab(m));
        if (voice) voice.set(m, cfg.snap() ? 0.02 : 0.012);
        if (cfg.onMove) cfg.onMove(m, si);
      };
      const end = () => {
        if (!voice) return;
        voice.stop(); voice = null; track.classList.remove('act');
        if (cfg.onEnd) cfg.onEnd(lastM, si);
      };
      track.addEventListener('pointerdown', (e) => {
        e.preventDefault(); track.focus({ preventScroll: true });
        try { track.setPointerCapture(e.pointerId); } catch (x) {}
        if (voice) voice.stop();
        if (cfg.onStart) cfg.onStart();
        const m = midiAt(e.clientX);
        voice = startVoice(si, m, { vib: cfg.vib(), gain: st.vol });
        track.classList.add('act'); move(m);
      });
      track.addEventListener('pointermove', (e) => { if (voice) move(midiAt(e.clientX)); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => track.addEventListener(ev, end));
      // tastatură: săgeți = înălțime, Enter/Spațiu = cântă
      track.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 0.25 : 1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); const m = clamp(lastM + (e.key === 'ArrowRight' ? step : -step), s.open, s.open + SPAN);
          if (!voice) { cur.style.left = posCss(m); lastM = m; note(m, 500, { gain: st.vol }); track.setAttribute('aria-valuetext', lab(m)); if (cfg.onMove) cfg.onMove(m, si); if (cfg.onEnd) cfg.onEnd(m, si); }
        }
      });
      cur.style.left = posCss(s.open);
      const lane = { track, draw, hi(m, on) { mk.querySelectorAll('.erhu-mk').forEach((e) => e.classList.toggle('on', on && +e.dataset.m === m)); } };
      lanes.push(lane);
      el.append(h('div', h('div.erhu-lname', 'Coarda ' + (si ? 'înaltă' : 'joasă') + ' · liberă: ' + lab(s.open)), track));
    });
    const board = { el, lanes, refresh() { lanes.forEach((l) => l.draw()); }, hi(m, on) { lanes.forEach((l) => l.hi(m, on)); } };
    board.refresh();
    return board;
  }
  const readText = (m) => { const n = Math.round(m), c = Math.round((m - n) * 100); return lab(n) + '  ' + (c >= 0 ? '+' : '') + c + ' cenți'; };
  const mainCfg = (onMove, extra) => Object.assign({ pcs: () => pcsOf(st.key), tonic: () => tonicOf(st.key, st.mode), snap: () => st.snap, marks: () => st.marks, vib: () => st.vib, onMove }, extra || {});

  function toggleBtn(label, get, set) {
    const b = h('button.btn', { type: 'button', 'aria-pressed': String(get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(get())); } }, label);
    return b;
  }
  function sel(label, opts, val, on) {
    const s = h('select.input', { 'aria-label': label, onchange: () => on(+s.value) }, opts.map((o, i) => h('option', { value: i, selected: i === val }, o)));
    return h('label.field', h('span', label), s);
  }

  /* ---------- tab „Cântă” ---------- */
  function renderPlay(el) {
    const read = h('div.erhu-read', 'Atinge o coardă și trage degetul pe ea.');
    const board = makeBoard(mainCfg((m) => { read.textContent = readText(m); }, { onEnd: () => { read.textContent += '  (ridicat)'; } }));
    const controls = h('div.erhu-ctl',
      sel('Tonalitatea (treapta 1)', KEYS.map((k) => k.ro + ' (' + k.en + ')'), st.key, (v) => { st.key = v; save('key'); board.refresh(); }),
      sel('Nota de bază', MODE_NAMES.map((n, i) => 'treapta ' + [1, 2, 3, 5, 6][i] + ' (' + n + ')'), st.mode, (v) => { st.mode = v; save('mode'); board.refresh(); }),
      sel('Vibrato', ['fără', 'ușor', 'mediu', 'larg'], [0, 12, 25, 40].indexOf(st.vib) < 0 ? 1 : [0, 12, 25, 40].indexOf(st.vib), (v) => { st.vib = [0, 12, 25, 40][v]; save('vib'); }),
      h('label.field', h('span', 'Intensitate'), h('input', { type: 'range', min: 0.08, max: 0.4, step: 0.02, value: st.vol, 'aria-label': 'Intensitate', oninput: (e) => { st.vol = +e.target.value; save('vol'); } })),
      toggleBtn('Fixează pe notele gamei', () => st.snap, (v) => { st.snap = v; save('snap'); }),
      toggleBtn('Arată reperele', () => st.marks, (v) => { st.marks = v; save('marks'); board.refresh(); }));
    el.append(h('div.stage', controls, board.el, read,
      h('p.muted.small', 'Fără tastieră: înălțimea e continuă. Apasă și ține pentru sunet (arcuș), mută degetul pentru glissando. Cu tastatura: focalizează o coardă și folosește ← → (Shift = pași mici), sau cântă notele gamei cu tastele Q W E R T Y U I.')),
      h('div.card', h('h3', 'Cum folosești'), h('p.small', 'Liniile punctate sunt notele pentatonicii alese; cea aurie este nota de bază (final de melodie). Cursorul alb arată unde e „degetul”. Sub benzi citești cât de aproape ești de notă, în cenți (100 cenți = un semiton). Încearcă să nimerești nota fără repere, apoi verifică.')));
    // tastele Q..I = treptele gamei pe coarda curentă (cu repere)
    const keys = 'qwertyui', held = {};
    const list = () => { const pcs = pcsOf(st.key), out = []; for (let k = 0; k <= SPAN; k++) { const m = 62 + k; if (pcs.has(m % 12)) out.push(m); } return out; };
    const kd = (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.repeat || e.ctrlKey || e.metaKey) return;
      const i = keys.indexOf(e.key.toLowerCase()); if (i < 0 || held[i]) return;
      const m = list()[i]; if (m == null) return;
      held[i] = startVoice(strFor(m), m, { vib: st.vib }); read.textContent = readText(m); board.hi(m, true);
    };
    const ku = (e) => { const i = keys.indexOf(e.key.toLowerCase()); if (held[i]) { held[i].stop(); delete held[i]; board.hi(0, false); } };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); });
  }

  /* ---------- antrenament ---------- */
  function renderTrain(el) {
    // 1. Potrivește înălțimea
    const sc = S.store.get('erhu.best', { into: 0, ear: 0 });
    const bestEl = h('span.num', 'Record serie: ' + sc.into);
    let target = null, tries = 0, hits = 0, streak = 0, helper = false;
    const msg = h('div.erhu-read', 'Apasă „Notă nouă”, ascultă ținta, apoi caut-o cu degetul.');
    const tinfo = h('span.muted.small', '');
    const stats = h('span.num', 'Încercări: 0 · reușite: 0 · serie: 0');
    const newT = () => {
      const pcs = pcsOf(0), cand = [];
      for (let k = 2; k <= 14; k++) { const m = 62 + k; if (pcs.has(m % 12)) cand.push(m); }
      let t; do { t = rnd(cand); } while (t === target && cand.length > 1);
      target = t; msg.textContent = 'Țintă nouă (gama Re pentatonică). Ascultă-o și caut-o.'; tinfo.textContent = '';
      note(target, 1300, { gain: 0.25 });
    };
    const board = makeBoard({ pcs: () => pcsOf(0), tonic: () => 2, snap: () => false, marks: () => helper, vib: () => 0,
      onEnd(m) {
        if (target == null) { msg.textContent = 'Mai întâi apasă „Notă nouă”.'; return; }
        const err = (m - target) * 100, a = Math.abs(err); tries++;
        let word;
        if (a <= 12) { word = 'Excelent'; } else if (a <= 25) { word = 'Bine'; } else { word = a <= 60 ? 'Aproape' : 'Departe'; }
        if (a <= 25) { hits++; streak++; if (streak > sc.into) { sc.into = streak; S.store.set('erhu.best', sc); bestEl.textContent = 'Record serie: ' + sc.into; } } else streak = 0;
        msg.textContent = word + ': ai ajuns la ' + (err >= 0 ? '+' : '') + Math.round(err) + ' cenți de țintă (' + lab(target) + ').';
        tinfo.textContent = err > 25 ? 'Prea sus: coboară degetul spre cutie.' : err < -25 ? 'Prea jos: urcă degetul spre capul gâtului.' : '';
        stats.textContent = 'Încercări: ' + tries + ' · reușite: ' + hits + ' · serie: ' + streak;
      } });
    el.append(h('div.card', h('h3', 'Potrivește înălțimea'), h('p.small', 'Trage degetul până dai peste nota auzită. Se socotește poziția în care ridici degetul. Reușit = sub 25 de cenți (un sfert de semiton).'),
      h('div.stage',
        h('div.erhu-ctl', h('button.btn.primary', { type: 'button', onclick: newT }, 'Notă nouă'),
          h('button.btn', { type: 'button', onclick: () => { if (target != null) note(target, 1300, { gain: 0.25 }); else newT(); } }, 'Ascultă din nou'),
          h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { helper = !helper; e.currentTarget.setAttribute('aria-pressed', String(helper)); board.refresh(); } }, 'Arată reperele')),
        board.el, msg, h('div.erhu-score', stats, bestEl), tinfo)));

    // 2. Ce treaptă aud?
    let curDeg = null, answered = true, eStreak = 0, eTot = 0, eOk = 0, curKey = 0;
    const eBest = h('span.num', 'Record serie: ' + sc.ear);
    const eMsg = h('div.erhu-read', 'Ascultă nota de bază, apoi o treaptă. Care e?');
    const eStats = h('span.num', 'Întrebări: 0 · corecte: 0 · serie: 0');
    const degs = [0, 1, 2, 3, 4], names = ['1', '2', '3', '5', '6'];
    const btns = h('div.erhu-notes');
    const ask = () => {
      curKey = Math.floor(Math.random() * KEYS.length);
      curDeg = rnd(degs); answered = false;
      const base = 62 + ((KEYS[curKey].pc - 2 + 12) % 12);
      note(base, 800, { gain: 0.22 });
      later(() => note(base + DEG[curDeg], 1000, { gain: 0.25 }), 1000);
      eMsg.textContent = 'Nota de bază: ' + KEYS[curKey].ro + '. Ce treaptă urmează?';
    };
    const replay = () => { if (curDeg == null) return ask(); const base = 62 + ((KEYS[curKey].pc - 2 + 12) % 12); note(base, 800, { gain: 0.22 }); later(() => note(base + DEG[curDeg], 1000, { gain: 0.25 }), 1000); };
    names.forEach((n, i) => btns.append(h('button.btn', { type: 'button', 'aria-label': 'Treapta ' + n, onclick: () => {
      if (curDeg == null || answered) { eMsg.textContent = 'Apasă „Întrebare nouă”.'; return; }
      answered = true; eTot++;
      const nm = M.ro(62 + ((KEYS[curKey].pc - 2 + 12) % 12) + DEG[curDeg]);
      if (i === curDeg) { eOk++; eStreak++; eMsg.textContent = 'Corect: treapta ' + names[curDeg] + ' = ' + nm + '.'; if (eStreak > sc.ear) { sc.ear = eStreak; S.store.set('erhu.best', sc); eBest.textContent = 'Record serie: ' + sc.ear; } }
      else { eStreak = 0; eMsg.textContent = 'Nu: era treapta ' + names[curDeg] + ' = ' + nm + '.'; }
      eStats.textContent = 'Întrebări: ' + eTot + ' · corecte: ' + eOk + ' · serie: ' + eStreak;
    } }, 'Treapta ' + n)));
    el.append(h('div.card', h('h3', 'Ce treaptă aud?'), h('p.small', 'Treptele pentatonicii majore sunt 1, 2, 3, 5, 6 (în Re: Re, Mi, Fa♯, La, Si). Recunoașterea după ureche e baza intonației pe un instrument fără taste.'),
      h('div.erhu-ctl', h('button.btn.primary', { type: 'button', onclick: ask }, 'Întrebare nouă'), h('button.btn', { type: 'button', onclick: replay }, 'Ascultă din nou')),
      btns, eMsg, h('div.erhu-score', eStats, eBest)));
  }

  /* ---------- melodii originale ---------- */
  const PIECES = [
    { id: 'parau', title: 'Pârâu (motiv original)', bpm: 80, note: 'Mai ales pe coarda joasă, trepte apropiate, arcuș lung; La (treapta 5) este coarda înaltă liberă.',
      seq: [[0, 1], [1, 1], [2, 1], [1, 1], [0, 1], [1, 1], [2, 2], [3, 1], [2, 1], [1, 1], [0, 1], [1, 1], [0, 3]] },
    { id: 'amurg', title: 'Glissando în amurg (motiv original)', bpm: 66, note: 'Notele legate cu „~” se leagă printr-un glissando, fără a opri arcușul.',
      seq: [[2, 2], [3, 2, 1], [4, 2], [5, 2, 1], [4, 1], [3, 1], [2, 2], [0, 4, 1]] },
    { id: 'dans', title: 'Dans pe două coarde (motiv original)', bpm: 96, note: 'Ritm mai vioi; treapta 5 (La) și mai sus se cântă pe coarda înaltă.',
      seq: [[0, 0.5], [2, 0.5], [3, 1], [3, 0.5], [2, 0.5], [0, 1], [1, 0.5], [3, 0.5], [4, 1], [4, 0.5], [3, 0.5], [1, 1], [0, 2]] },
  ];
  const degName = (d) => M.ro(62 + semis(d));
  function pieceView(p, showBoard) {
    const seqEl = h('div.erhu-seq');
    const items = p.seq.map((n) => ({ m: 62 + semis(n[0]), b: n[1], g: !!n[2], d: n[0] }));
    items.forEach((n, i) => seqEl.append(h('span', { 'data-i': i }, (n.g ? '~ ' : '') + degName(n.d) + (n.b !== 1 ? ' (' + n.b + ')' : ''))));
    let bpm = p.bpm, player = null, prevM = 0;
    const board = showBoard ? makeBoard({ pcs: () => pcsOf(0), tonic: () => 2, snap: () => false, marks: () => true, vib: () => st.vib }) : null;
    const play = h('button.btn.primary', { type: 'button' }, 'Ascultă');
    const stopPlay = () => { if (player) { player.stop(); player = null; } };
    const cb = (n, i) => {
      seqEl.querySelectorAll('span').forEach((s) => s.classList.remove('on'));
      if (board) board.hi(0, false);
      if (n) { const s = seqEl.children[i]; if (s) s.classList.add('on'); if (board) board.hi(n.m, true); prevM = n.m; }
      else { play.textContent = 'Ascultă'; player = null; }
    };
    play.onclick = () => { if (player) { stopPlay(); return; } play.textContent = 'Oprește'; player = playSeq(items, bpm, cb); };
    const tempo = h('label.field', h('span', 'Tempo: ' + bpm), h('input', { type: 'range', min: 40, max: 140, step: 2, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; tempo.firstChild.textContent = 'Tempo: ' + bpm; } }));
    const box = h('div.stage', h('div.erhu-ctl', play, tempo), seqEl, board ? board.el : null, h('p.muted.small', p.note + ' Notele sunt în Re pentatonic; numerele în paranteză sunt durata în pulsuri.'));
    return box;
  }
  function renderPieces(el) {
    el.append(h('p.muted.small', 'Motive scurte compuse special pentru acest curs (nu sunt melodii existente). Ascultă, apoi cântă-le pe benzile de mai jos, urmărind reperele care se aprind.'));
    PIECES.forEach((p) => el.append(h('div.card', h('h3', p.title), pieceView(p, true))));
  }

  /* ---------- referințe ---------- */
  function renderRef(el) {
    const noteChip = (m) => h('button.btn', { type: 'button', 'aria-label': lab(m), onclick: () => note(m, 800, { gain: 0.25 }) }, M.ro(m));
    el.append(h('div.card', h('h3', 'Acordajul și ambitusul'),
      h('p.small', 'Cele două coarde se acordă în cvintă perfectă. Acordajul cel mai întâlnit: coarda joasă Re4 (D4), coarda înaltă La4 (A4). Ambitusul obișnuit al instrumentului este de aproximativ trei octave, începând de la Re4; cele mai înalte note se cântă aproape de capul gâtului și cer experiență (valorile exacte diferă după instrument și interpret).'),
      h('div.erhu-ctl', h('button.btn', { type: 'button', onclick: () => note(62, 1200) }, 'Re (D4)'), h('button.btn', { type: 'button', onclick: () => note(69, 1200) }, 'La (A4)'),
        h('button.btn', { type: 'button', onclick: () => { note(62, 1500, { gain: 0.16 }); note(69, 1500, { gain: 0.16 }); } }, 'Împreună'))));
    const gt = h('table.erhu-tbl', h('tr', h('th', 'Tonalitate'), h('th', 'Treptele 1 2 3 5 6')));
    KEYS.forEach((k, i) => {
      const row = h('td.erhu-notes');
      DEG.forEach((d) => row.append(noteChip(62 + ((k.pc - 2 + 12) % 12) + d)));
      row.append(h('button.btn', { type: 'button', 'aria-label': 'Redă gama ' + k.ro, onclick: () => { const b = 62 + ((k.pc - 2 + 12) % 12); playSeq(DEG.concat([12]).map((d) => ({ m: b + d, b: 0.6 })), 100, null); } }, 'Redă'));
      gt.append(h('tr', h('td', h('b', k.ro + ' (' + k.en + ')')), row));
    });
    el.append(h('div.card', h('h3', 'Game pentatonice majore'), h('div.scroll-x', gt), h('p.small', 'Structură: ton – ton – ton și jumătate – ton – ton și jumătate (2 2 3 2 3 semitonuri). Treptele au fost numerotate 1 2 3 5 6, ca în notația pe cifre.')));
    const mt = h('table.erhu-tbl', h('tr', h('th', 'Treapta de început'), h('th', 'Denumire tradițională'), h('th', 'Note (în Re)')));
    for (let i = 0; i < 5; i++) {
      const ns = []; for (let j = 0; j < 5; j++) ns.push(M.ro(62 + DEG[(i + j) % 5]));
      mt.append(h('tr', h('td', 'Treapta ' + [1, 2, 3, 5, 6][i]), h('td', MODE_NAMES[i]), h('td', ns.join(' – '))));
    }
    el.append(h('div.card', h('h3', 'Cele cinci moduri pentatonice'), h('div.scroll-x', mt), h('p.small', 'Aceleași cinci note, dar cu altă notă de final. Pornind de la treapta 6 obții pentatonica minoră (La – Do – Re – Mi – Sol în gama Do). Denumirile din a doua coloană sunt cele tradiționale chineze, în transcriere pinyin.')));
    const ct = h('table.erhu-tbl', h('tr', h('th', 'Interval'), h('th', 'Temperat'), h('th', 'Natural (raport simplu)')),
      h('tr', h('td', 'Secunda mare'), h('td', '200 cenți'), h('td', '≈ 204 cenți (9:8)')),
      h('tr', h('td', 'Terța mare'), h('td', '400 cenți'), h('td', '≈ 386 cenți (5:4)')),
      h('tr', h('td', 'Cvinta'), h('td', '700 cenți'), h('td', '≈ 702 cenți (3:2)')),
      h('tr', h('td', 'Sexta mare'), h('td', '900 cenți'), h('td', '≈ 884 cenți (5:3)')));
    el.append(h('div.card', h('h3', 'Intonația în cenți'), h('div.scroll-x', ct), h('p.small', 'Pe un instrument fără taste decizi tu înălțimea. Valorile de mai sus sunt reperul teoretic; în practică interpreții ajustează după ureche, în funcție de context. Nu există o regulă unică.')));
  }

  /* ---------- lecții ---------- */
  function drone(m, ms, g) { return note(m, ms, { gain: g || 0.1 }); }

  const SVG = '<svg class="erhu-svg" viewBox="0 0 220 300" role="img" aria-label="Schema simplificată a unui erhu"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="104" y1="10" x2="104" y2="205"/><line x1="116" y1="10" x2="116" y2="205"/><path d="M96 205 L96 300"/><line x1="110" y1="30" x2="110" y2="215" stroke-width="5" opacity=".35"/><rect x="70" y="205" width="80" height="70" rx="8" fill="currentColor" fill-opacity=".08"/><line x1="40" y1="150" x2="190" y2="150" stroke="#e0a443" stroke-width="4"/></g><g font-family="sans-serif" font-size="11" fill="currentColor"><text x="124" y="22">cap cu cheile</text><text x="124" y="108">gât (fără tastieră)</text><text x="150" y="145" fill="#b9831f">arcuș între coarde</text><text x="156" y="245">cutie de rezonanță</text><text x="2" y="50">coarda înaltă</text><text x="2" y="63">și joasă (în cvintă)</text></g></svg>';

  const lessons = [
    { id: 'instrument', title: 'Cum arată și cum sună erhu', level: 1, minutes: 6,
      html: '<p>Erhu este o vioară chineză cu doar <b>două coarde</b>. Cutia de rezonanță este mică, de obicei acoperită pe față cu piele de piton, iar sunetul e nazal, apropiat de vocea umană. Nu are tastieră și nu are cursor: coardele plutesc deasupra gâtului.</p>' + SVG +
        '<p>Trăsătura-cheie: <b>păr de cal arcușului trece între cele două coarde</b> și arcușul nu se scoate de acolo. Cu o mișcare mică a mâinii drepte pui în vibrație coarda joasă (arcușul împinge spre ea) sau pe cea înaltă. Mâna stângă nu apasă coarda pe gât: degetele ating coarda „în aer”.</p>' +
        '<p>Mai jos asculți cele două coarde libere. Sunt la distanță de o cvintă: Re (D4) și La (A4).</p>',
      demo(el) {
        el.append(h('div.erhu-ctl',
          h('button.btn.primary', { type: 'button', onclick: () => note(62, 1500) }, 'Coarda joasă · Re (D4)'),
          h('button.btn.primary', { type: 'button', onclick: () => note(69, 1500) }, 'Coarda înaltă · La (A4)'),
          h('button.btn', { type: 'button', onclick: () => { note(62, 1800, { gain: 0.15 }); note(69, 1800, { gain: 0.15 }); } }, 'Ambele')));
      } },
    { id: 'postura', title: 'Poziția corpului și arcușul', level: 1, minutes: 8,
      html: '<p>Stai pe un scaun stabil, cu spatele drept dar relaxat. Cutia de rezonanță se așază de obicei pe coapsa stângă, gâtul urcă vertical. Mâna stângă ține gâtul fără să-l strângă; mâna dreaptă conduce arcușul printre coarde, cu încheietura moale.</p>' +
        '<ul><li>Arcușul se mișcă în linie dreaptă, în unghi drept față de coarde.</li><li>Se aplică un pic de colofoniu pe păr; fără el, sunetul e șuierat.</li><li>Schimbarea direcției arcușului trebuie să fie cât mai netedă: sunetul nu are voie să „sară”.</li></ul>' +
        '<p>Exercițiu: <b>note lungi</b>. Pornește demo-ul și urmărește bara: o direcție (dus), apoi cealaltă (întors), fiecare de câte 3 secunde, cu volum egal. Pozițiile exacte ale mâinilor depind de școală: confirmă-le cu un profesor.</p>',
      demo(el) {
        const dirEl = h('b', 'Apasă Pornește'), bar = h('div.erhu-bar', h('i', { style: { left: '0%', transitionDuration: '3s' } }));
        let v = null, tm = null, dir = 0, on = false;
        const btn = h('button.btn.primary', { type: 'button' }, 'Pornește');
        const go = () => {
          dir ^= 1; const i = bar.firstChild; i.style.transitionDuration = '3s'; i.style.left = dir ? '78%' : '0%';
          dirEl.textContent = dir ? 'Întors' : 'Dus';
          if (v) { v.gain(0.03); later(() => v && v.gain(0.16), 90); }
          tm = later(go, 3000);
        };
        const stop = () => { on = false; if (v) v.stop(); v = null; clearTimeout(tm); btn.textContent = 'Pornește'; dirEl.textContent = 'Oprit'; };
        btn.onclick = () => {
          if (on) return stop();
          on = true; btn.textContent = 'Oprește'; v = startVoice(0, 62, { gain: 0.16, vib: 0 }); dir = 1; go();
        };
        S.onLeave(stop);
        el.append(h('div.erhu-ctl', btn, dirEl), bar);
      } },
    { id: 'acordaj', title: 'Acordajul în cvintă', level: 1, minutes: 7,
      html: '<p>Coardele sunt acordate în <b>cvintă perfectă</b>: cea joasă Re4, cea înaltă La4 (acordaj frecvent). Cvinta perfectă are raportul de frecvențe 3:2. Când e curată, armonicele celor două coarde coincid și nu se aud <b>bătăi</b> (pulsații). Când e puțin falsă, auzi un tremolo lent care se încetinește pe măsură ce te apropii.</p>' +
        '<p>În demo, coarda La e fixă. Mută cursorul până dispare pulsația și indicatorul ajunge la zero. Cheile se răsucesc ușor, iar coarda joasă se ține în mână stângă.</p>',
      demo(el) {
        let off = Math.round((Math.random() * 60 - 30) * 2) / 2 || 12, vD = null, vA = null;
        const rd = h('div.erhu-read', { style: { color: 'var(--ink)' } }), range = h('input', { type: 'range', min: -50, max: 50, step: 0.5, value: off, 'aria-label': 'Acordaj coarda joasă, în cenți' });
        const dot = h('i'), meter = h('div.erhu-meter', h('u'), dot);
        const f0 = 440 * 2 / 3;
        const upd = () => {
          off = +range.value; rd.textContent = (off > 0 ? '+' : '') + off + ' cenți' + (Math.abs(off) <= 3 ? ' · acordat!' : off > 0 ? ' · prea înaltă' : ' · prea joasă');
          dot.style.left = (50 + off) + '%'; if (vD) vD.set(0, 0); if (vD) vD.f(f0 * Math.pow(2, off / 1200));
        };
        const btn = h('button.btn.primary', { type: 'button' }, 'Ascultă');
        const stop = () => { if (vD) vD.stop(); if (vA) vA.stop(); vD = vA = null; btn.textContent = 'Ascultă'; };
        btn.onclick = () => {
          if (vD) return stop();
          arm();
          const mk = (f, g) => { const t = A.tone(f, { partials: [1, 0.7, 0.5, 0.35, 0.2], dur: null, attack: 0.1, gain: g, cutoff: 3500 }); live.add(t); return t; };
          const d = mk(f0 * Math.pow(2, off / 1200), 0.1), a = mk(440, 0.1);
          vD = { f(hz) { d.setFreq(hz, 0.03); }, set() {}, stop() { d.stop(); live.delete(d); } }; vA = { stop() { a.stop(); live.delete(a); } };
          btn.textContent = 'Oprește'; upd();
        };
        range.oninput = upd;
        S.onLeave(stop);
        el.append(h('div.erhu-ctl', btn, h('button.btn', { type: 'button', onclick: () => { range.value = (Math.random() * 60 - 30).toFixed(1); upd(); } }, 'Dezacordează')), range, meter, rd,
          h('p.muted.small', 'Reperul este cvinta curată 3:2 (cu 2 cenți peste cvinta temperată).'));
        upd();
      } },
    { id: 'intonatie', title: 'Fără tastieră: intonația', level: 1, minutes: 8,
      html: '<p>Pe chitară, taste îți spun unde e nota. Pe erhu nu există nici taste, nici semne pe gât: <b>pozițiile le conduce urechea</b>. Un decalaj de câțiva milimetri înseamnă deja o notă falsă. De aceea primele săptămâni se exersează mult cu note lungi, un acordaj bun și o referință (o coardă liberă, un acompaniament).</p>' +
        '<p>Demo-ul de mai jos este o coardă continuă. Încearcă mai întâi cu repere, apoi dezactivează-le și caută aceleași note după ureche. Observă cum arată cenții: ±10 cenți se aud ca „aproape”, peste 30 deja deranjează.</p>',
      demo(el) {
        let on = true; const read = h('div.erhu-read', 'Trage degetul pe coardă.');
        const board = makeBoard({ pcs: () => pcsOf(0), tonic: () => 2, snap: () => false, marks: () => on, vib: () => 0, onMove: (m) => { read.textContent = readText(m); } });
        el.append(h('div.stage', h('div.erhu-ctl', h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: (e) => { on = !on; e.currentTarget.setAttribute('aria-pressed', String(on)); board.refresh(); } }, 'Repere')), board.el, read));
      } },
    { id: 'pozitia1', title: 'Prima poziție: Re Mi Fa♯ Sol', level: 1, minutes: 8,
      html: '<p>În prima poziție mâna stă lângă capul gâtului. Pe coarda joasă (Re) obții, simplificat: <b>coarda liberă = Re, arătătorul = Mi, mijlociul = Fa♯, inelarul = Sol</b>. Pe coarda înaltă (La) aceleași degete dau La, Si, Do♯, Re. Aici apar și primele repere din gama Re major: Fa♯ și Do♯.</p>' +
        '<p>Atenție: aceasta este o schemă simplificată pentru început. Distanțele dintre degete se aud și se corectează după ureche; digitația completă (inclusiv degetul mic și pozițiile mai înalte) se învață cu un profesor.</p>',
      demo(el) {
        const rowOf = (si) => {
          const base = STR[si].open, r = h('div.erhu-notes');
          [['liberă', 0], ['deget 1', 2], ['deget 2', 4], ['deget 3', 5]].forEach(([n, s]) => r.append(h('button.btn', { type: 'button', onclick: () => note(base + s, 900) }, n + ' · ' + M.ro(base + s))));
          return h('div', h('p.small', h('b', 'Coarda ' + (si ? 'înaltă' : 'joasă'))), r);
        };
        el.append(rowOf(0), rowOf(1));
      } },
    { id: 'pentatonica', title: 'Gama pentatonică majoră', level: 1, minutes: 8,
      html: '<p>Muzica tradițională chineză folosește mult <b>gama pentatonică</b>: cinci note pe octavă, fără semitonuri. În tonalitatea Re: <b>Re Mi Fa♯ La Si</b>. Treptele 1 2 3 5 6 au și denumiri tradiționale: gong, shang, jue, zhi, yu.</p>' +
        '<p>Gama e ușor de cântat cu urechea pentru că notele se potrivesc între ele: aproape orice combinație sună bine. Apasă „Urcă” și „Coboară”, apoi alege altă tonalitate.</p>',
      demo(el) {
        let k = 0; const row = h('div.erhu-notes'), msg = h('p.small.muted', '');
        const base = () => 62 + ((KEYS[k].pc - 2 + 12) % 12);
        const draw = () => { row.replaceChildren(); DEG.concat([12]).forEach((d, i) => row.append(h('button.btn', { type: 'button', onclick: () => note(base() + d, 700) }, M.ro(base() + d)))); msg.textContent = 'Tonalitatea ' + KEYS[k].ro + ': ' + DEG.map((d) => M.ro(base() + d)).join(' – '); };
        const run = (up) => { const a = DEG.concat([12]).map((d) => ({ m: base() + d, b: 0.55 })); playSeq(up ? a : a.reverse(), 100, null); };
        el.append(h('div.erhu-ctl', sel('Tonalitate', KEYS.map((x) => x.ro), 0, (v) => { k = v; draw(); }), h('button.btn.primary', { type: 'button', onclick: () => run(true) }, 'Urcă'), h('button.btn', { type: 'button', onclick: () => run(false) }, 'Coboară')), row, msg);
        draw();
      } },
    { id: 'glissando', title: 'Glissando', level: 2, minutes: 7,
      html: '<p>Fiindcă nu există taste, poți aluneca degetul de-a lungul coardei și sunetul „curge” de la o notă la alta: <b>glissando</b>. Este una din marile bucurii ale erhu-ului. Regula: arcușul rămâne continuu, degetul alunecă cu viteză constantă și ajunge exact pe nota-țintă.</p>' +
        '<ul><li>Glissando scurt: un „suspin” de la o notă joasă la una apropiată.</li><li>Glissando lung: de la Re la La, cu viteză uniformă.</li></ul>' +
        '<p>Ascultă cele trei viteze, apoi încearcă pe coarda de dedesubt (trage degetul).</p>',
      demo(el) {
        const gl = (a, b, sec) => { const v = startVoice(0, a, { vib: 0, gain: 0.2, attack: 0.05 }); later(() => v.set(b, sec / 3), 350); later(() => v.stop(), 350 + sec * 1000 + 500); };
        const read = h('div.erhu-read', 'Încearcă singur pe bandă.');
        const board = makeBoard({ pcs: () => pcsOf(0), tonic: () => 2, snap: () => false, marks: () => true, vib: () => 0, onMove: (m) => { read.textContent = readText(m); } });
        el.append(h('div.erhu-ctl',
          h('button.btn', { type: 'button', onclick: () => gl(62, 64, 0.25) }, 'Scurt · Re→Mi'),
          h('button.btn', { type: 'button', onclick: () => gl(62, 69, 0.7) }, 'Mediu · Re→La'),
          h('button.btn', { type: 'button', onclick: () => gl(62, 74, 1.6) }, 'Lung · Re→Re5')),
          h('div.stage', board.el, read));
      } },
    { id: 'vibrato', title: 'Vibrato', level: 2, minutes: 8,
      html: '<p>Vibratoul face nota să „respire”: degetul stâng se leagănă ușor pe coardă, iar înălțimea oscilează în jurul notei. Parametrii care contează: <b>viteza</b> (de obicei câteva oscilații pe secundă) și <b>amplitudinea</b> (câțiva cenți până la sub un sfert de ton). Prea larg sau prea rapid sună nervos.</p>' +
        '<p>Începe fără vibrato, apoi adaugă-l treptat: nota ține întâi netedă, vibratoul pornește după o clipă. Cu demo-ul vezi punctul care se mișcă și auzi efectul.</p>',
      demo(el) {
        let rate = 5.5, depth = 20, v = null, t0 = 0;
        const dot = h('i'), meter = h('div.erhu-meter', h('u'), dot);
        const btn = h('button.btn.primary', { type: 'button' }, 'Cântă nota');
        const stop = () => { if (v) v.stop(); v = null; btn.textContent = 'Cântă nota'; };
        btn.onclick = () => {
          if (v) return stop();
          v = startVoice(0, 66, { vib: 0, gain: 0.2 }); t0 = performance.now(); btn.textContent = 'Oprește';
          every(() => {
            if (!v) return;
            const t = (performance.now() - t0) / 1000, k = Math.min(1, Math.max(0, (t - 0.5) / 0.7)), c = depth * k * Math.sin(2 * Math.PI * rate * t);
            v.set(66 + c / 100, 0.01); dot.style.left = (50 + (c / 60) * 50) + '%';
          }, 25);
        };
        S.onLeave(stop);
        const r1 = h('span.small', 'Viteză: ' + rate.toFixed(1) + ' Hz'), r2 = h('span.small', 'Amplitudine: ' + depth + ' cenți');
        el.append(h('div.erhu-ctl', btn), h('label.field', r1, h('input', { type: 'range', min: 3, max: 8, step: 0.1, value: rate, 'aria-label': 'Viteza vibratoului', oninput: (e) => { rate = +e.target.value; r1.textContent = 'Viteză: ' + rate.toFixed(1) + ' Hz'; } })),
          h('label.field', r2, h('input', { type: 'range', min: 0, max: 60, step: 1, value: depth, 'aria-label': 'Amplitudinea', oninput: (e) => { depth = +e.target.value; r2.textContent = 'Amplitudine: ' + depth + ' cenți'; } })), meter);
      } },
    { id: 'moduri', title: 'Cele cinci moduri pentatonice', level: 2, minutes: 8,
      html: '<p>Aceleași cinci note, cinci „tonici” posibile. Dacă gama Re pentatonică este Re Mi Fa♯ La Si și te oprești pe <b>Re</b> (treapta 1), sună „major”. Dacă începi și te oprești pe <b>Si</b> (treapta 6), ai pentatonica minoră: Si Re Mi Fa♯ La. Alege nota de final și ascultă cum se schimbă starea muzicii, deși notele sunt aceleași.</p>' +
        '<p>Ține apăsat „Burdon” pentru nota de final și cântă gama în tonalitatea Re.</p>',
      demo(el) {
        let mode = 0, bv = null;
        const msg = h('p.small', ''), row = h('div.erhu-notes');
        const seqOf = (i) => { const o = []; for (let j = 0; j <= 5; j++) { const d = i + j; o.push(62 + semis(d)); } return o; };
        const draw = () => { msg.textContent = 'Treapta ' + [1, 2, 3, 5, 6][mode] + ' (' + MODE_NAMES[mode] + '): ' + seqOf(mode).map((m) => M.ro(m)).join(' – '); };
        const play = () => { bv = drone(50 + semis(mode) % 12, 4200, 0.08); playSeq(seqOf(mode).map((m, i) => ({ m: m, b: i === 5 ? 1.6 : 0.6 })), 100, null); };
        MODE_NAMES.forEach((n, i) => row.append(h('button.btn', { type: 'button', onclick: () => { mode = i; draw(); play(); } }, 'Treapta ' + [1, 2, 3, 5, 6][i] + ' · ' + n)));
        el.append(h('p.small.muted', 'Alege o notă de final; se redă cu un burdon.'), row, msg); draw();
      } },
    { id: 'prima-melodie', title: 'Prima melodie: Pârâu', level: 2, minutes: 10,
      html: '<p>Un motiv original, scurt, în Re pentatonic, ca să pui totul cap la cap: arcuș lung, intonație curată, trepte apropiate. Parcurge-l în trei pași: (1) ascultă; (2) cântă-l încet, fără vibrato; (3) adaugă vibrato doar pe notele lungi. Cântă mai ales pe coarda joasă (La este coarda înaltă liberă). Dacă o notă iese falsă, oprește-te și caut-o cu nota liberă alături.</p>',
      demo(el) { el.append(pieceView(PIECES[0], true)); } },
    { id: 'intonatie-fina', title: 'Intonația fină: temperat și natural', level: 3, minutes: 8,
      html: '<p>Pianul e temperat: terța mare are 400 de cenți. Raportul simplu 5:4 dă ≈ 386 cenți, mai jos cu aproape 14. Pe un instrument fără taste poți alege. Cvinta se aude cel mai bine curată (3:2), pe când terța curată sună mai „liniștită”.</p>' +
        '<p>Ascultă cele două terțe peste Re. Diferența e mică, dar urechea antrenată o simte. Nu există o regulă unică pentru care se alege: se decide după context, de obicei cu urechea și cu profesorul. Pentatonica evită unele din aceste dileme, dar nu pe toate.</p>',
      demo(el) {
        const dyad = (cents) => { note(62, 1500, { gain: 0.14 }); note(62 + cents / 100, 1500, { gain: 0.14 }); };
        const seq = (cents) => { note(62, 700); later(() => note(62 + cents / 100, 800), 750); };
        el.append(h('div.erhu-ctl',
          h('button.btn', { type: 'button', onclick: () => dyad(400) }, 'Terță temperată (400)'),
          h('button.btn', { type: 'button', onclick: () => dyad(386.3) }, 'Terță naturală (≈ 386)'),
          h('button.btn', { type: 'button', onclick: () => seq(400) }, 'Pe rând: 400'),
          h('button.btn', { type: 'button', onclick: () => seq(386.3) }, 'Pe rând: 386')),
          h('p.muted.small', 'Diferența este de ≈ 14 cenți.'));
      } },
  ];

  S.register({
    id: 'erhu', name: 'Erhu', family: 'Coarde',
    tagline: 'Vioara chineză cu două coarde: fără tastieră, cu glissando și vibrato.',
    intro: 'Erhu are două coarde acordate în cvintă și un arcuș care trece între ele. Fără taste, înălțimea o conduci cu urechea: ideal pentru glissando, vibrato și pentatonică.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
      { id: 'melodii', label: 'Melodii', render: renderPieces },
      { id: 'game', label: 'Game și acordaj', render: renderRef },
    ],
  });
})();
