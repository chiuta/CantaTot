/* SPDX-License-Identifier: Apache-2.0 */
/* Țiteră — modul de instrument pentru „Școala de instrumente”. Țiteră de concert alpină. De sine stătător. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ================= date ================= */
  // Coarde de melodie (simplificat, în stilul acordajului „München”): La4 La4 Re4 Sol3 Do3. Rândul de sus = cea mai acută.
  const MEL = [
    { open: 69, nm: 'La (A4)', w: 1 }, { open: 69, nm: 'La (A4)', w: 1.3 }, { open: 62, nm: 'Re (D4)', w: 1.6 },
    { open: 55, nm: 'Sol (G3)', w: 2.2 }, { open: 48, nm: 'Do (C3)', w: 3 },
  ];
  const FRETS = 12;
  const ro = (m) => M.ro(m);
  const full = (m) => ro(m) + ' (' + M.name(m, false) + ')';
  const fullO = (m) => ro(m) + ' (' + M.name(m) + ')';

  // Acorduri simplificate (nu reflectă aranjamentul real al coardelor libere).
  const CHORDS = [
    { id: 'C', ro: 'Do major', pc: 0, iv: [0, 4, 7] }, { id: 'G', ro: 'Sol major', pc: 7, iv: [0, 4, 7] },
    { id: 'D', ro: 'Re major', pc: 2, iv: [0, 4, 7] }, { id: 'A', ro: 'La major', pc: 9, iv: [0, 4, 7] },
    { id: 'F', ro: 'Fa major', pc: 5, iv: [0, 4, 7] }, { id: 'Am', ro: 'La minor', pc: 9, iv: [0, 3, 7] },
    { id: 'Em', ro: 'Mi minor', pc: 4, iv: [0, 3, 7] }, { id: 'Dm', ro: 'Re minor', pc: 2, iv: [0, 3, 7] },
    { id: 'G7', ro: 'Sol septimă', pc: 7, iv: [0, 4, 7, 10] }, { id: 'C7', ro: 'Do septimă', pc: 0, iv: [0, 4, 7, 10] },
    { id: 'D7', ro: 'Re septimă', pc: 2, iv: [0, 4, 7, 10] }, { id: 'E7', ro: 'Mi septimă', pc: 4, iv: [0, 4, 7, 10] },
  ];
  const chordById = (id) => CHORDS.find((c) => c.id === id);
  const chName = (c) => M.RO[c.pc] + (c.iv[1] === 3 ? ' minor' : c.iv.length === 4 ? ' 7' : '');
  function voice(c) {
    const bass = 40 + ((c.pc - 40) % 12 + 12) % 12;                       // Mi2..Re♯3
    let prev = 55; const up = c.iv.map((i) => { let m = 48 + c.pc + i; while (m < prev) m += 12; prev = m; return m; });
    return { bass, up };
  }

  // Piese: note „Nume+octavă[:durata în bătăi]”. Durata implicită = 1 bătaie.
  const SONGS = [
    { id: 'stea', title: 'Stea, steluță (Ah! vous dirai-je, maman)', by: 'melodie tradițională franceză, domeniu public', bpm: 92, beats: 4,
      src: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
      chords: ['C', 'F', 'F', 'C', 'C', 'C', 'G7', 'G7', 'C', 'F', 'F', 'C'], hint: 'Acompaniamentul e o armonizare simplă, orientativă.' },
    { id: 'frere', title: 'Frère Jacques (Frate Ioane)', by: 'canon tradițional francez, domeniu public', bpm: 100, beats: 4,
      src: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2' },
    { id: 'clair', title: 'Au clair de la lune (începutul)', by: 'cântec tradițional francez, domeniu public', bpm: 96, beats: 4,
      src: 'C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4' },
    { id: 'oda', title: 'Odă bucuriei (tema)', by: 'L. van Beethoven, Simfonia a IX-a, 1824, domeniu public', bpm: 92, beats: 4,
      src: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2',
      chords: ['C', 'C', 'C', 'G7', 'C', 'C', 'C', 'C'], hint: 'Acompaniamentul e o armonizare simplă, orientativă.' },
    { id: 'vals', title: 'Vals alpin (motiv original)', by: 'motiv original scris pentru această școală, în 3/4', bpm: 96, beats: 3,
      src: 'E4 G4 C5 B4:2 G4 E4 G4 C5 B4 A4 G4 A4 C5 A4 G4 E4 C4 D4 G4 B4 C5:3',
      chords: ['C', 'G7', 'C', 'G7', 'F', 'C', 'G7', 'C'], hint: 'Motiv original; bas pe prima bătaie, acord pe a doua și a treia.' },
  ];
  function parseSong(sg) {
    let t = 0;
    return sg.src.split(/\s+/).map((tok) => { const [n, d] = tok.split(':'); const midi = M.midi(n), dur = d ? +d : 1; const o = { midi, t, d: dur }; t += dur; return o; });
  }
  SONGS.forEach((sg) => { sg.notes = parseSong(sg); sg.total = sg.notes.reduce((a, n) => Math.max(a, n.t + n.d), 0); });

  // Alege locul pe tastieră: cea mai acută coardă a cărei treaptă deschisă ≤ notă
  function loc(midi) {
    for (let s = 0; s < MEL.length; s++) { const f = midi - MEL[s].open; if (f >= 0 && f <= FRETS) return { s, f }; }
    return null;
  }

  /* ================= stil ================= */
  if (!document.getElementById('titera-style')) {
    const st = document.createElement('style'); st.id = 'titera-style';
    st.textContent = `
.titera-board{display:grid;grid-template-columns:84px repeat(13,42px);width:max-content;position:relative;padding:4px 0}
.titera-hd{font-size:.72rem;color:#9db0aa;text-align:center;padding:2px 0;font-variant-numeric:tabular-nums}
.titera-lab{font-size:.74rem;color:#d9e2dd;display:flex;align-items:center;padding-right:8px;justify-content:flex-end;text-align:right;line-height:1.1}
.titera-cell{position:relative;height:42px;min-width:42px;padding:0;background:transparent;border:0;border-right:2px solid #5d7068;color:#e9efe9;font:600 .7rem var(--font-body);cursor:pointer;display:flex;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.titera-cell.f0{border-right:4px solid #e0a443}
.titera-cell::before{content:"";position:absolute;left:0;right:0;top:50%;height:var(--w,1px);background:#b9c4bd;transform:translateY(-50%);opacity:.8}
.titera-cell:hover{background:#1d2b28}
.titera-cell:focus-visible{outline:2px solid #e0a443;outline-offset:-2px;z-index:2}
.titera-cell span{position:relative;z-index:1;background:#14201e;border-radius:6px;padding:0 3px;color:#d9e2dd}
.titera-cell.on{background:#3a2e17}
.titera-cell.on::after,.titera-cell.target::after{content:"";position:absolute;width:26px;height:26px;border-radius:50%;background:#e0a443;z-index:0;opacity:.9}
.titera-cell.target::after{background:transparent;border:3px solid #e0a443;animation:titera-pulse 1s infinite}
.titera-cell.bad{background:#4a2420}
.titera-cell.good{background:#1f4033}
@keyframes titera-pulse{50%{transform:scale(1.18);opacity:.5}}
.titera-free{display:flex;gap:6px;align-items:flex-end;flex-wrap:wrap}
.titera-fs{position:relative;width:46px;height:112px;background:transparent;border:0;cursor:pointer;color:#e9efe9;font:600 .72rem var(--font-body);display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;touch-action:manipulation}
.titera-fs::before{content:"";position:absolute;top:0;bottom:22px;left:50%;width:var(--w,2px);background:linear-gradient(#cfd8d2,#8fa098);transform:translateX(-50%)}
.titera-fs span{position:relative;background:#14201e;padding:1px 4px;border-radius:6px;text-align:center;line-height:1.1}
.titera-fs.on::before{background:#e0a443;box-shadow:0 0 8px #e0a443}
.titera-fs:focus-visible{outline:2px solid #e0a443;border-radius:6px}
.titera-chords{display:flex;flex-wrap:wrap;gap:6px}
.titera-chords .btn{min-height:42px;min-width:48px}
.titera-opts{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
.titera-opts label{display:inline-flex;gap:6px;align-items:center;min-height:40px;font-size:.88rem;cursor:pointer}
.titera-q{font-family:var(--font-display);font-size:1.25rem;min-height:2.4em}
.titera-score{display:flex;gap:14px;flex-wrap:wrap;font-variant-numeric:tabular-nums}
.titera-ans{display:flex;flex-wrap:wrap;gap:8px}
.titera-ans .btn{min-height:44px}
.titera-tbl{border-collapse:collapse;font-size:.85rem;font-variant-numeric:tabular-nums}
.titera-tbl th,.titera-tbl td{border:1px solid var(--line);padding:4px 8px;text-align:center;white-space:nowrap}
.titera-tbl th{background:var(--brass-soft);font-weight:600}
.titera-songs{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.titera-song{text-align:left;cursor:pointer;display:block;width:100%}
.titera-song[aria-pressed="true"]{border-color:var(--brass);outline:2px solid var(--brass)}
`;
    document.head.append(st);
  }

  /* ================= sunet ================= */
  const P = { ring: S.store.get('titera.ring', true), trem: S.store.get('titera.trem', false), notes: S.store.get('titera.notes', true) };
  let tremTimer = null;
  function stopTrem() { clearInterval(tremTimer); tremTimer = null; window.removeEventListener('pointerup', stopTrem); window.removeEventListener('pointercancel', stopTrem); }
  const melPluck = (midi, o = {}) => A.pluck(midi, Object.assign({ bright: P.ring ? 0.9 : 0.45, gain: P.ring ? 0.5 : 0.45, dur: 2.4 }, o));
  const freePluck = (midi, o = {}) => A.pluck(midi, Object.assign({ bright: 0.35, gain: 0.3, dur: 3 }, o));
  function strum(c, when, spread) {
    const v = voice(c), sp = spread == null ? 0.02 : spread;
    v.up.forEach((m, i) => freePluck(m, { when: when + i * sp, gain: 0.24 }));
  }
  function bassNote(c, when, fifth) { freePluck(voice(c).bass + (fifth ? 7 : 0), { when, gain: 0.42, dur: 3 }); }
  // Modele de acompaniament: pași pe bătaie
  const PATS = {
    vals: { name: 'Vals (3/4): bas – acord – acord', beats: 3, spb: 1, step(c, i, t) { if (i === 0) bassNote(c, t); else strum(c, t); } },
    mars: { name: 'Marș (4/4): bas – acord – bas – acord', beats: 4, spb: 1, step(c, i, t) { if (i % 2 === 0) bassNote(c, t, i === 2); else strum(c, t); } },
    arpegiu: { name: 'Arpegiu (4/4, optimi)', beats: 4, spb: 2, step(c, i, t) { const v = voice(c); const seq = [v.bass, v.up[0], v.up[1], v.up[2], v.up[1], v.up[2], v.up[1], v.up[0]]; freePluck(seq[i % 8], { when: t, gain: i === 0 ? 0.4 : 0.26 }); } },
  };

  /* ================= tastiera de melodie ================= */
  function board(opts = {}) {
    const el = h('div.titera-board', { role: 'group', 'aria-label': 'Coardele de melodie pe tastieră cu lunete' });
    const cells = [];
    el.append(h('div.titera-hd', ''));
    for (let f = 0; f <= FRETS; f++) el.append(h('div.titera-hd', f === 0 ? 'liberă' : String(f)));
    MEL.forEach((st, s) => {
      el.append(h('div.titera-lab', 'Coarda ' + (s + 1) + ' · ' + st.nm));
      cells[s] = [];
      for (let f = 0; f <= FRETS; f++) {
        const midi = st.open + f;
        const c = h('button.titera-cell.f' + (f === 0 ? '0' : 'x'), { type: 'button', 'aria-label': 'Coarda ' + (s + 1) + ', luneta ' + f + ': ' + fullO(midi), style: { '--w': st.w + 'px' } });
        const lab = h('span', ro(midi)); c.append(lab); c._lab = lab;
        const fire = () => {
          if (opts.sound !== false) melPluck(midi);
          if (!opts.quiet) { c.classList.add('on'); setTimeout(() => c.classList.remove('on'), 260); }
          if (opts.onPlay) opts.onPlay(s, f, midi, c);
        };
        c.addEventListener('pointerdown', (e) => {
          if (e.button) return; e.preventDefault(); c._ptr = true; fire();
          if (P.trem && opts.sound !== false) { stopTrem(); tremTimer = setInterval(() => melPluck(midi, { gain: 0.38 }), 95); window.addEventListener('pointerup', stopTrem); window.addEventListener('pointercancel', stopTrem); S.onLeave(stopTrem); }
        });
        c.addEventListener('click', (e) => { if (c._ptr) { c._ptr = false; return; } fire(); });
        el.append(c); cells[s][f] = c;
      }
    });
    const api = {
      el, cells,
      showNotes(b) { el.querySelectorAll('.titera-cell span').forEach((x) => (x.style.display = b ? '' : 'none')); },
      flash(s, f, cls, ms) { const c = cells[s] && cells[s][f]; if (!c) return; c.classList.add(cls); setTimeout(() => c.classList.remove(cls), ms || 400); },
      target(s, f) { api.clear(); if (cells[s] && cells[s][f]) cells[s][f].classList.add('target'); },
      clear() { el.querySelectorAll('.target').forEach((x) => x.classList.remove('target')); },
    };
    api.showNotes(opts.notes == null ? P.notes : opts.notes);
    return api;
  }
  const scrollWrap = (b) => h('div.scroll-x', b.el);

  /* ================= coarde libere + acorduri ================= */
  function freeStrings(c, onHit) {
    const v = voice(c), box = h('div.titera-free', { role: 'group', 'aria-label': 'Coarde libere pentru acordul ' + chName(c) });
    [v.bass].concat(v.up).forEach((m, i) => {
      const b = h('button.titera-fs', { type: 'button', 'aria-label': (i ? 'Coardă liberă ' : 'Bas ') + fullO(m), style: { '--w': (i ? 1.5 : 3) + 'px' } }, h('span', ro(m)));
      b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); b._p = true; hit(); });
      b.addEventListener('click', () => { if (b._p) { b._p = false; return; } hit(); });
      function hit() { freePluck(m, { gain: i ? 0.3 : 0.42 }); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 280); if (onHit) onHit(m); }
      box.append(b);
    });
    return box;
  }
  function chordPicker(cur, onPick, ids) {
    const box = h('div.titera-chords', { role: 'group', 'aria-label': 'Alege acordul' });
    (ids || CHORDS.map((c) => c.id)).forEach((id) => {
      const c = chordById(id);
      const b = h('button.btn', { type: 'button', 'aria-pressed': String(id === cur), title: c.ro, onclick: () => { [...box.children].forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); onPick(c); } }, id);
      box.append(b);
    });
    return box;
  }
  // Panou: alegi acordul, vezi coardele libere, auzi acordul
  function chordPanel(startId) {
    let cur = chordById(startId || 'C');
    const free = h('div'), info = h('p.small.muted');
    const render = () => {
      const v = voice(cur);
      free.replaceChildren(freeStrings(cur));
      info.textContent = cur.ro + ': bas ' + full(v.bass) + '; acord ' + v.up.map(full).join(' – ') + '.';
    };
    const play = (arp) => { A.ctx(); const t = A.now() + 0.05; bassNote(cur, t); if (arp) voice(cur).up.forEach((m, i) => freePluck(m, { when: t + 0.25 + i * 0.28, gain: 0.3 })); else strum(cur, t + 0.3, 0.025); };
    const el = h('div.col', { style: { gap: '10px' } },
      chordPicker(cur.id, (c) => { cur = c; render(); play(false); }),
      free, info,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => play(false) }, 'Ascultă acordul'), h('button.btn', { type: 'button', onclick: () => play(true) }, 'Arpegiu')));
    render();
    return el;
  }

  /* ================= opțiuni comune ================= */
  function optsBar(b) {
    const cb = (label, key, after) => h('label', h('input', { type: 'checkbox', checked: !!P[key], onchange: (e) => { P[key] = e.target.checked; S.store.set('titera.' + key, P[key]); if (!P.trem) stopTrem(); if (after) after(); } }), label);
    return h('div.titera-opts',
      cb('Inel de ciupit (sunet strălucitor)', 'ring'),
      cb('Tremolo (ține apăsat)', 'trem'),
      b ? cb('Arată numele notelor', 'notes', () => b.showNotes(P.notes)) : null);
  }
  const stage = (...k) => h('div.stage', ...k);

  /* ================= redare piesă ================= */
  function playSong(sg, bpm, withAcc, bd, cb) {
    const c = A.ctx(), spb = 60 / bpm, t0 = c.currentTime + 0.15, timers = [], hs = [];
    const delay = (t) => Math.max(0, (t - c.currentTime) * 1000);
    sg.notes.forEach((n, i) => {
      const w = t0 + n.t * spb;
      hs.push(melPluck(n.midi, { when: w, dur: 2.2 }));
      const p = loc(n.midi);
      timers.push(setTimeout(() => { if (p && bd) { bd.flash(p.s, p.f, 'on', Math.max(180, n.d * spb * 900)); } if (cb && cb.onNote) cb.onNote(i, n); }, delay(w)));
    });
    if (withAcc && sg.chords) {
      const pat = sg.beats === 3 ? PATS.vals : PATS.mars;
      sg.chords.forEach((id, bar) => { for (let k = 0; k < sg.beats; k++) { const w = t0 + (bar * sg.beats + k) * spb; if (w - t0 < sg.total * spb) pat.step(chordById(id), k, w); } });
    }
    timers.push(setTimeout(() => { if (cb && cb.onEnd) cb.onEnd(); }, delay(t0 + sg.total * spb) + 300));
    let stopped = false;
    const stop = () => { if (stopped) return; stopped = true; timers.forEach(clearTimeout); hs.forEach((x) => { try { x.stop(); } catch (e) {} }); };
    S.onLeave(stop);
    return { stop };
  }

  /* ================= demo-uri pentru lecții ================= */
  function demoPlayBoard(el, hint) {
    const b = board(); el.append(stage(optsBar(b), scrollWrap(b), h('p.small.muted', hint || 'Apasă orice căsuță: coloana „liberă” este coarda neapăsată, numerele sunt lunetele.')));
    return b;
  }
  function demoSong(el, sg) {
    let hd = null, idx = 0, mode = 'listen';
    const status = h('p.small.muted', 'Apasă „Ascultă” sau încearcă pas cu pas.');
    const show = () => { const n = sg.notes[idx], p = loc(n.midi); bd.target(p.s, p.f); status.textContent = 'Apasă ' + fullO(n.midi) + ' (nota ' + (idx + 1) + ' din ' + sg.notes.length + ')'; };
    const bd = board({ onPlay: (s, f, midi) => { if (mode !== 'step') return; if (midi === sg.notes[idx].midi) { idx++; if (idx >= sg.notes.length) { bd.clear(); status.textContent = 'Bravo, ai cântat piesa până la capăt!'; mode = 'listen'; } else show(); } else { bd.flash(s, f, 'bad', 350); status.textContent = 'Aproape; caută ' + fullO(sg.notes[idx].midi) + '.'; } } });
    const stopAll = () => { if (hd) hd.stop(); hd = null; bd.clear(); mode = 'listen'; };
    el.append(stage(h('div.row',
      h('button.btn.primary', { type: 'button', onclick: () => { stopAll(); hd = playSong(sg, sg.bpm * 0.8, true, bd, { onEnd: () => (status.textContent = 'Gata.') }); status.textContent = 'Se redă…'; } }, 'Ascultă'),
      h('button.btn', { type: 'button', onclick: () => { stopAll(); mode = 'step'; idx = 0; show(); } }, 'Cântă pas cu pas'),
      h('button.btn', { type: 'button', onclick: () => { stopAll(); status.textContent = 'Oprit.'; } }, 'Oprește')),
      scrollWrap(bd), status, h('p.small.muted', sg.title + ' — ' + sg.by)));
    S.onLeave(stopAll);
  }
  function demoLoop(el, progression, patId, bpm) {
    let m = null; const pat = PATS[patId], lab = h('div.titera-q', 'Acord: –');
    const bar = progression.map((id) => chordById(id));
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (!m) make(); const on = m.toggle(); btn.textContent = on ? 'Oprește' : 'Pornește acompaniamentul'; btn.setAttribute('aria-pressed', String(on)); if (!on) lab.textContent = 'Acord: –'; } }, 'Pornește acompaniamentul');
    function make() {
      m = S.metronome({ bpm, steps: pat.beats * pat.spb * bar.length, stepsPerBeat: pat.spb, click: false,
        onSchedule: (st, t) => { const per = pat.beats * pat.spb; pat.step(bar[Math.floor(st / per)], st % per, t); },
        onStep: (st) => { const per = pat.beats * pat.spb; lab.textContent = 'Acord: ' + bar[Math.floor(st / per)].id + ' · bătaia ' + (Math.floor((st % per) / pat.spb) + 1); },
        onStop: () => { btn.textContent = 'Pornește acompaniamentul'; btn.setAttribute('aria-pressed', 'false'); } });
    }
    const rng = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; if (m) m.bpm = bpm; tl.textContent = bpm + ' BPM'; } });
    const tl = h('span.num', bpm + ' BPM');
    el.append(stage(h('p.small.muted', pat.name + ' · ' + progression.join(' – ')), h('div.row', btn, rng, tl), lab));
    S.onLeave(() => { if (m) m.stop(); });
  }

  /* ================= lecții ================= */
  const lessons = [
    { id: 'instrument', title: 'Cum arată țitera de concert', level: 1, minutes: 6,
      html: `<p>Țitera de concert alpină are o cutie de rezonanță plată, pe care sunt întinse două feluri de coarde. Lângă tine stă <strong>tastiera cu lunete</strong> (fretboard-ul), cu puține coarde, pe care cânți melodia. În restul cutiei sunt multe <strong>coarde libere</strong>, care se ciupesc fără a fi apăsate și dau acompaniamentul: un bas și acorduri.</p>
<p>Instrumentul se așază de obicei pe o masă, cu tastiera spre cântăreț. Numărul exact de coarde libere variază de la un model la altul, așa că aici folosim o variantă <em>simplificată</em>: 5 coarde de melodie și acorduri generate pe baza unor note comune.</p>
<p>Ascultă diferența dintre cele două lumi.</p>`,
      demo(el) {
        const b = board({ quiet: false });
        el.append(stage(h('div.row', h('button.btn.primary', { type: 'button', onclick: () => melPluck(M.midi('A4')) }, 'Coardă de melodie (La)'), h('button.btn', { type: 'button', onclick: () => { A.ctx(); const t = A.now() + 0.05; bassNote(chordById('C'), t); strum(chordById('C'), t + 0.3, 0.03); } }, 'Coarde libere (acord Do)')),
          h('p.small.muted', 'Melodia sună izolat și strălucitor; acompaniamentul sună plin, ca o harpă.')));
      } },
    { id: 'pozitia', title: 'Poziția, mâna stângă și mâna dreaptă', level: 1, minutes: 6,
      html: `<p>Stai drept, cu antebrațele relaxate pe marginea mesei și țitera la înălțimea cotului. Mâna stângă ajunge pe tastieră, cu degetele curbate, și apasă coarda <strong>chiar în spatele lunetei</strong> (între luneta pe care vrei să cânți și cea dinaintea ei), nu pe metal.</p>
<p>Mâna dreaptă are două roluri: degetul mare poartă inelul și ciupește coardele de melodie, iar celelalte degete ciupesc coardele libere. Detaliile de postură variază de la școală la școală; cere profesorului să-ți corecteze mâinile.</p>
<p>Exercițiu de puls: ciupește o coardă liberă în ritmul metronomului, relaxat, 4 bătăi.</p>`,
      demo(el) { const b = board({ quiet: false }); el.append(stage(optsBar(b), scrollWrap(b), S.ui.metronome({ bpm: 60, beats: 4 }))); } },
    { id: 'inel', title: 'Inelul de ciupit și tremolo', level: 1, minutes: 8,
      html: `<p>Pe degetul mare drept se poartă un <strong>inel de ciupit</strong> (o piesă metalică sau din plastic). El atacă coarda sus-jos, scurt și clar, și dă un sunet strălucitor. Fără inel, cu pulpa degetului, sunetul e mai moale.</p>
<p>Un efect tipic al țiterei e <strong>tremolo</strong>: ciupești aceeași notă foarte repede, de mai multe ori, ca un sunet susținut. Pentru note lungi, tremolo-ul „ține” sunetul, care altfel se stinge repede.</p>
<p>Încearcă: bifează „Tremolo” și ține apăsat o căsuță; apoi compară inelul cu degetul liber.</p>`,
      demo(el) { demoPlayBoard(el, 'Compară sunetul cu și fără inel; apoi ține apăsat cu tremolo bifat.'); } },
    { id: 'coarde', title: 'Coardele de melodie și acordajul (simplificat)', level: 1, minutes: 8,
      html: `<p>În acest simulator, cele 5 coarde de melodie sunt: <strong>La (A4), La (A4), Re (D4), Sol (G3), Do (C3)</strong>, de la cea mai acută la cea mai gravă. Aceasta urmează tiparul acordajului „München”, folosit frecvent la țiterele de concert, dar este o <em>simplificare</em>: instrumentele reale diferă ca număr de coarde și ca acordaj, iar acordarea o faci întotdeauna cu un acordor și cu profesorul.</p>
<p>Două coarde sunt la aceeași notă (La). Așa ai mai multe locuri pe tastieră pentru aceeași înălțime și poți alege cea mai comodă.</p>
<p>Ascultă coardele libere, în ordine.</p>`,
      demo(el) {
        const row = h('div.row');
        MEL.forEach((st, i) => row.append(h('button.btn', { type: 'button', onclick: () => melPluck(st.open) }, (i + 1) + '. ' + st.nm)));
        el.append(stage(row, h('button.btn.primary', { type: 'button', onclick: () => { A.ctx(); const t = A.now() + 0.05; [4, 3, 2, 1, 0].forEach((s, k) => melPluck(MEL[s].open, { when: t + k * 0.5 })); } }, 'Ascultă toate (de jos în sus)')));
      } },
    { id: 'lunete', title: 'Lunetele: o notă la fiecare semiton', level: 1, minutes: 8,
      html: `<p>Pe tastieră, fiecare <strong>lunetă</strong> (fret) ridică sunetul cu un semiton. De la coarda liberă la luneta 12 urci o octavă întreagă. Pe coarda La (A4): lunetele 2, 3, 5 dau Si, Do, Re (sol-fa: <em>Si Do Re</em>), iar luneta 12 este La (A5).</p>
<p>Pe coarda Re (D4): liberă = Re, luneta 2 = Mi, luneta 3 = Fa, luneta 5 = Sol, luneta 7 = La, luneta 9 = Si, luneta 10 = Do.</p>
<p>Caută Do (C5) pe coarda La (luneta 3) și apoi pe coarda Re (luneta 10): aceeași notă, două locuri.</p>`,
      demo(el) { demoPlayBoard(el, 'Numele notelor sunt afișate în căsuțe; ascunde-le din bifă când ești pregătit să le ghicești.'); } },
    { id: 'prima', title: 'Prima melodie: Stea, steluță', level: 1, minutes: 10,
      html: `<p>O melodie tradițională franceză, în domeniul public, în Do major. Se cântă pe coardele Sol, Re și La: <strong>Do Do Sol Sol La La Sol</strong>, apoi <strong>Fa Fa Mi Mi Re Re Do</strong>.</p>
<p>Ascultă-o o dată, apoi cântă pas cu pas: ținta pulsează pe tastieră și avansează când nimerești nota.</p>`,
      demo(el) { demoSong(el, SONGS[0]); } },
    { id: 'frere', title: 'Frate Ioane și coarda Sol', level: 2, minutes: 8,
      html: `<p>„Frère Jacques” (Frate Ioane) se potrivește perfect: începe pe Do4 (pe coarda Sol, luneta 5) și coboară la <strong>Sol3</strong>, care este chiar coarda Sol liberă. Cântă-o încet și egal, fără să te grăbești la notele de optime.</p>`,
      demo(el) { demoSong(el, SONGS[1]); } },
    { id: 'acorduri', title: 'Coarde libere: bas și acorduri', level: 2, minutes: 10,
      html: `<p>Acompaniamentul se face cu coardele libere: un <strong>bas</strong> (nota fundamentală a acordului, grav) și un <strong>acord</strong> (treimea, cvinta etc., mai sus). Aici acordurile sunt generate simplificat din note, nu reproduc aranjamentul real al coardelor unei țitere, dar îți arată armonia.</p>
<p>Începe cu <strong>Do – Fa – Sol7 – Do</strong>, trei acorduri care acompaniază multe melodii simple.</p>`,
      demo(el) { el.append(stage(chordPanel('C'))); } },
    { id: 'vals', title: 'Vals alpin: bas – acord – acord', level: 2, minutes: 10,
      html: `<p>Țitera alpină cântă des în ritm de vals (3/4): <strong>bas</strong> pe prima bătaie, <strong>acord</strong> pe a doua și a treia. Pornește bucla și ascultă tiparul pe Do – Sol7 – Do – Sol7; apoi încearcă să ciupești singur coardele libere în ritm, peste bucla pornită.</p>`,
      demo(el) { demoLoop(el, ['C', 'G7', 'C', 'G7'], 'vals', 84); } },
    { id: 'impreuna', title: 'Melodie și acompaniament împreună', level: 3, minutes: 12,
      html: `<p>Pasul final: mâna dreaptă cântă melodia cu inelul, iar acompaniamentul vine din bucla de mai jos. Aici melodia este <strong>Vals alpin</strong>, un motiv original scris pentru această școală, în 3/4. Mai întâi o asculți cu acompaniament, apoi o încerci pas cu pas, ascultând acompaniamentul separat.</p>`,
      demo(el) { demoSong(el, SONGS[4]); } },
  ];

  /* ================= taburi ================= */
  function tabCanta(el) {
    const b = board();
    el.append(
      h('div.grid', { style: { gap: '14px' } },
        stage(h('h3', { style: { margin: 0, fontFamily: 'var(--font-display)' } }, 'Coarde de melodie (tastieră cu lunete)'), optsBar(b), scrollWrap(b),
          h('p.small.muted', 'Apasă o căsuță: prima coloană este coarda liberă, numerele sunt lunetele (câte un semiton). Poți folosi Tab și Enter de la tastatură.')),
        stage(h('h3', { style: { margin: 0, fontFamily: 'var(--font-display)' } }, 'Coarde libere (acompaniament)'), chordPanel('C'),
          h('p.small.muted', 'Aranjament simplificat: acordurile de aici nu reproduc coardele reale ale unei țitere.'))));
  }

  function tabAcomp(el) {
    let pat = S.store.get('titera.pat', 'vals'), prog = S.store.get('titera.prog', 0), bpm = S.store.get('titera.bpm', 88), m = null, curChord = chordById('C');
    const PROGS = [['C', 'F', 'G7', 'C'], ['C', 'Am', 'F', 'G7'], ['Am', 'Dm', 'E7', 'Am'], ['G', 'C', 'D7', 'G'], ['C', 'G7', 'C', 'G7']];
    const lab = h('div.titera-q', 'Apasă „Pornește”.'), seq = h('div.titera-chords'), btn = h('button.btn.primary', { type: 'button' }, 'Pornește');
    const free = h('div');
    const patSel = h('select.input', { 'aria-label': 'Model de acompaniament', onchange: () => { pat = patSel.value; S.store.set('titera.pat', pat); rebuild(); } }, Object.keys(PATS).map((k) => h('option', { value: k, selected: k === pat }, PATS[k].name)));
    const progSel = h('select.input', { 'aria-label': 'Progresie de acorduri', onchange: () => { prog = +progSel.value; S.store.set('titera.prog', prog); rebuild(); } }, PROGS.map((p, i) => h('option', { value: i, selected: i === prog }, p.join(' – '))));
    const tl = h('span.num', bpm + ' BPM'), rng = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; S.store.set('titera.bpm', bpm); tl.textContent = bpm + ' BPM'; if (m) m.bpm = bpm; } });
    const chips = [];
    function rebuild() {
      if (m) m.stop(); m = null; seq.replaceChildren(); chips.length = 0;
      PROGS[prog].forEach((id, i) => { const c = h('span.chip', id); chips.push(c); seq.append(c); });
      btn.textContent = 'Pornește'; btn.setAttribute('aria-pressed', 'false');
    }
    btn.addEventListener('click', () => {
      if (!m) {
        const P_ = PATS[pat], bar = PROGS[prog].map(chordById), per = P_.beats * P_.spb;
        m = S.metronome({ bpm, steps: per * bar.length, stepsPerBeat: P_.spb, click: false,
          onSchedule: (st, t) => P_.step(bar[Math.floor(st / per)], st % per, t),
          onStep: (st) => { const k = Math.floor(st / per); chips.forEach((c, i) => c.style.outline = i === k ? '2px solid #e0a443' : ''); lab.textContent = 'Acord: ' + bar[k].id + ' (' + bar[k].ro + ') · bătaia ' + (Math.floor((st % per) / P_.spb) + 1); free.replaceChildren(freeStrings(bar[k])); },
          onStop: () => { btn.textContent = 'Pornește'; btn.setAttribute('aria-pressed', 'false'); chips.forEach((c) => (c.style.outline = '')); lab.textContent = 'Oprit.'; } });
      }
      const on = m.toggle(); btn.textContent = on ? 'Oprește' : 'Pornește'; btn.setAttribute('aria-pressed', String(on));
    });
    S.onLeave(() => { if (m) m.stop(); });
    rebuild();
    const mb = board({ quiet: false });
    el.append(stage(
      h('div.row', h('label.field', 'Model', patSel), h('label.field', 'Progresie', progSel)),
      h('div.row', btn, rng, tl), seq, lab, free,
      h('h3', { style: { margin: '6px 0 0', fontFamily: 'var(--font-display)' } }, 'Cântă o melodie deasupra'), optsBar(mb), scrollWrap(mb),
      h('p.small.muted', 'Modelele sunt simplificate. Începe lent (60–70 BPM) și crește tempoul doar când bas și acord ies egale.')));
  }

  function scoreBox(key) {
    const best = h('b.num', String(S.store.get('titera.rec.' + key, 0))), sc = h('b.num', '0'), rd = h('b.num', '0/10');
    const el = h('div.titera-score', h('span', 'Scor: ', sc), h('span', 'Runda: ', rd), h('span', 'Record: ', best));
    return { el, set(score, round) { sc.textContent = score; rd.textContent = round + '/10'; }, finish(score) { const r = S.store.get('titera.rec.' + key, 0); if (score > r) { S.store.set('titera.rec.' + key, score); best.textContent = score; return true; } return false; } };
  }

  function tabAntr(el) {
    const mode = S.store.get('titera.game', 'gaseste');
    const body = h('div.col', { style: { gap: '12px' } });
    const games = [['gaseste', 'Găsește nota'], ['sus', 'Mai sus sau mai jos?'], ['coarda', 'Ce coardă liberă?']];
    const bar = h('div.row', { role: 'group', 'aria-label': 'Alege jocul' });
    const start = (id) => { stopAll(); S.store.set('titera.game', id); [...bar.children].forEach((b, i) => b.setAttribute('aria-pressed', String(games[i][0] === id))); body.replaceChildren(); ({ gaseste: gGaseste, sus: gSus, coarda: gCoarda })[id](body); };
    let cleanup = []; const stopAll = () => { cleanup.forEach((f) => f()); cleanup = []; };
    S.onLeave(stopAll);
    games.forEach(([id, t]) => bar.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => start(id) }, t)));
    el.append(h('p.muted', 'Zece runde per joc; recordul se păstrează pe acest dispozitiv.'), bar, body);
    start(['gaseste', 'sus', 'coarda'].includes(mode) ? mode : 'gaseste');

    function gGaseste(root) {
      const sc = scoreBox('gaseste'), msg = h('div.titera-q'); let round = 0, score = 0, tgt = null, lock = false;
      const bd = board({ notes: false, onPlay: (s, f, midi) => { if (!tgt || lock) return; lock = true; const ok = s === tgt.s && f === tgt.f; if (ok) { score++; bd.flash(s, f, 'good', 500); msg.textContent = 'Corect!'; } else { bd.flash(s, f, 'bad', 500); bd.flash(tgt.s, tgt.f, 'good', 900); msg.textContent = 'Nu: era ' + fullO(MEL[tgt.s].open + tgt.f) + ' pe coarda ' + (tgt.s + 1) + ', luneta ' + tgt.f + '.'; } sc.set(score, round); setTimeout(next, 1100); } });
      const next = () => { lock = false; if (round >= 10) { tgt = null; const rec = sc.finish(score); msg.textContent = 'Final: ' + score + '/10' + (rec ? ' · record nou!' : '') + '. Apasă „Din nou”.'; return; } round++; sc.set(score, round - 1); const s = Math.floor(Math.random() * 5), f = Math.floor(Math.random() * 13); tgt = { s, f }; msg.textContent = 'Găsește ' + fullO(MEL[s].open + f).replace(/ \(.*/, '') + ' pe coarda ' + (s + 1) + ' (' + MEL[s].nm + ').'; };
      const again = h('button.btn.primary', { type: 'button', onclick: () => { round = 0; score = 0; sc.set(0, 0); next(); } }, 'Din nou');
      root.append(stage(sc.el, msg, scrollWrap(bd), h('div.row', again), h('p.small.muted', 'Notele nu sunt afișate; calculează de la coarda liberă, câte un semiton pe lunetă. Fiind două coarde La, contează coarda cerută.')));
      next();
    }
    function mkChoice(root, key, title, mk, labels) {
      const sc = scoreBox(key), msg = h('div.titera-q'), ans = h('div.titera-ans'); let round = 0, score = 0, q = null, lock = false;
      const hear = h('button.btn', { type: 'button', onclick: () => q && q.play() }, 'Ascultă din nou');
      const next = () => { lock = false; if (round >= 10) { q = null; const rec = sc.finish(score); msg.textContent = 'Final: ' + score + '/10' + (rec ? ' · record nou!' : '') + '.'; return; } round++; sc.set(score, round - 1); q = mk(); msg.textContent = title; q.play(); };
      labels.forEach((l, i) => ans.append(h('button.btn', { type: 'button', onclick: () => { if (!q || lock) return; lock = true; if (i === q.ans) { score++; msg.textContent = 'Corect! ' + q.say; } else msg.textContent = 'Nu. Răspunsul: ' + labels[q.ans] + '. ' + q.say; sc.set(score, round); setTimeout(next, 1500); } }, l)));
      root.append(stage(sc.el, msg, ans, h('div.row', hear, h('button.btn.primary', { type: 'button', onclick: () => { round = 0; score = 0; sc.set(0, 0); next(); } }, 'Din nou'))));
      next();
    }
    function gSus(root) {
      mkChoice(root, 'sus', 'Ascultă două note. A doua este…', () => {
        const a = 57 + Math.floor(Math.random() * 14), d = 1 + Math.floor(Math.random() * 7), up = Math.random() < 0.5, b = up ? a + d : a - d;
        return { ans: up ? 0 : 1, say: fullO(a) + ' → ' + fullO(b) + '.', play() { A.ctx(); const t = A.now() + 0.05; melPluck(a, { when: t }); melPluck(b, { when: t + 0.7 }); } };
      }, ['Mai sus', 'Mai jos']);
    }
    function gCoarda(root) {
      const opens = [48, 55, 62, 69];
      const labels = opens.map((o) => MEL.find((x) => x.open === o).nm);
      const refB = h('button.btn', { type: 'button', onclick: () => { A.ctx(); const t = A.now() + 0.05; opens.forEach((o, i) => melPluck(o, { when: t + i * 0.5 })); } }, 'Ascultă cele 4 note de referință');
      mkChoice(root, 'coarda', 'Care coardă liberă de melodie ai auzit?', () => { const i = Math.floor(Math.random() * 4); return { ans: i, say: labels[i] + '.', play() { melPluck(opens[i]); } }; }, labels);
      root.append(h('div.row', refB));
    }
  }

  function tabPiese(el) {
    let sg = SONGS.find((x) => x.id === S.store.get('titera.song', 'stea')) || SONGS[0], bpm = sg.bpm, hd = null, mode = 'listen', idx = 0, acc = true;
    const list = h('div.titera-songs'), status = h('p.small.muted', 'Alege o piesă, apoi „Ascultă” sau „Cântă pas cu pas”.');
    const b = board({ onPlay: (s, f, midi) => { if (mode !== 'step') return; if (midi === sg.notes[idx].midi) { idx++; if (idx >= sg.notes.length) { b.clear(); mode = 'listen'; status.textContent = 'Bravo, ai cântat piesa până la capăt!'; } else show(); } else { b.flash(s, f, 'bad', 350); status.textContent = 'Aproape; caută ' + fullO(sg.notes[idx].midi) + '.'; } } });
    function show() { const n = sg.notes[idx], p = loc(n.midi); b.target(p.s, p.f); status.textContent = 'Apasă ' + fullO(n.midi) + ' · nota ' + (idx + 1) + ' din ' + sg.notes.length; }
    const stopAll = () => { if (hd) hd.stop(); hd = null; b.clear(); mode = 'listen'; };
    S.onLeave(stopAll);
    const tl = h('span.num', bpm + ' BPM'), rng = h('input', { type: 'range', min: 50, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rng.value; tl.textContent = bpm + ' BPM'; } });
    const info = h('p.small.muted');
    const accCb = h('label', h('input', { type: 'checkbox', checked: true, onchange: (e) => (acc = e.target.checked) }), 'Cu acompaniament (dacă piesa are)');
    const pick = (s) => { stopAll(); sg = s; S.store.set('titera.song', s.id); bpm = s.bpm; rng.value = bpm; tl.textContent = bpm + ' BPM'; [...list.children].forEach((x, i) => x.setAttribute('aria-pressed', String(SONGS[i] === s))); info.textContent = s.by + (s.hint ? ' · ' + s.hint : '') + (s.chords ? '' : ' · fără acompaniament'); status.textContent = 'Alege „Ascultă” sau „Cântă pas cu pas”.'; };
    SONGS.forEach((s) => list.append(h('button.card.titera-song', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(s) }, h('b', s.title), h('div.small.muted', s.by))));
    el.append(list, stage(
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => { stopAll(); status.textContent = 'Se redă…'; hd = playSong(sg, bpm, acc, b, { onEnd: () => (status.textContent = 'Gata.') }); } }, 'Ascultă'),
        h('button.btn', { type: 'button', onclick: () => { stopAll(); mode = 'step'; idx = 0; show(); } }, 'Cântă pas cu pas'),
        h('button.btn', { type: 'button', onclick: () => { stopAll(); status.textContent = 'Oprit.'; } }, 'Oprește')),
      h('div.row', rng, tl, accCb), status, scrollWrap(b), info));
    pick(sg);
  }

  function tabRef(el) {
    const tbl = h('table.titera-tbl', { 'aria-label': 'Notele pe coarde și lunete' });
    tbl.append(h('tr', h('th', 'Coarda'), ...Array.from({ length: FRETS + 1 }, (_, f) => h('th', f === 0 ? 'lib.' : String(f)))));
    MEL.forEach((st, s) => tbl.append(h('tr', h('th', (s + 1) + '. ' + st.nm), ...Array.from({ length: FRETS + 1 }, (_, f) => { const m = st.open + f; return h('td', { style: { cursor: 'pointer' }, onclick: () => melPluck(m), title: fullO(m) }, M.name(m, false) === M.name(st.open, false) && f === 0 ? ro(m) : ro(m)); }))));
    const tune = h('div.row'); [...MEL].reverse().forEach((st) => tune.append(h('button.btn', { type: 'button', onclick: () => melPluck(st.open) }, st.nm)));
    const chTbl = h('table.titera-tbl', { 'aria-label': 'Acordurile folosite' });
    chTbl.append(h('tr', h('th', 'Acord'), h('th', 'Bas'), h('th', 'Note')));
    CHORDS.forEach((c) => { const v = voice(c); chTbl.append(h('tr', { style: { cursor: 'pointer' }, onclick: () => { A.ctx(); const t = A.now() + 0.05; bassNote(c, t); strum(c, t + 0.25, 0.03); } }, h('td', c.id + ' · ' + c.ro), h('td', full(v.bass)), h('td', v.up.map(full).join(', ')))); });
    el.append(
      h('div.card.prose', h('h3', 'Acordaj (simplificat)'), h('p', 'Cele 5 coarde de melodie din acest simulator: La (A4), La (A4), Re (D4), Sol (G3), Do (C3), după tiparul acordajului „München”. Instrumentele reale au mai multe coarde libere și pot avea alt acordaj; folosește un acordor și cere sfatul profesorului. Ascultă referințele (de la grav la acut):'), tune),
      h('div.card', h('h3', 'Note pe lunete (apasă o celulă ca să o auzi)'), h('div.scroll-x', tbl)),
      h('div.card', h('h3', 'Acorduri de acompaniament (generate simplificat)'), h('p.small.muted', 'Apasă un rând ca să auzi acordul.'), h('div.scroll-x', chTbl)),
      h('div.card.note', h('b', 'De reținut: '), 'tastiera are 12 lunete aici (o octavă), la instrumentele reale sunt mai multe. Coarda liberă = fără apăsare; fiecare lunetă ridică un semiton.'));
  }

  S.register({
    id: 'titera', name: 'Țiteră', family: 'Coarde',
    tagline: 'Țitera de concert alpină: melodie pe tastieră cu lunete, acompaniament pe coarde libere.',
    intro: 'Cânți melodia cu inelul de ciupit pe coardele de pe tastieră, iar acordurile vin de pe coardele libere. Acordajul din simulator este simplificat.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabCanta },
      { id: 'acomp', label: 'Acompaniament', render: tabAcomp },
      { id: 'antren', label: 'Antrenament', render: tabAntr },
      { id: 'piese', label: 'Piese', render: tabPiese },
      { id: 'ref', label: 'Acorduri și acordaj', render: tabRef },
    ],
  });
})();
