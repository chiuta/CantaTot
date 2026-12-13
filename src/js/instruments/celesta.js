/* SPDX-License-Identifier: Apache-2.0 */
/* Celestă — modul pentru „Școala de instrumente”. Clape care lovesc lamele metalice; sună cu o octavă mai sus decât se scrie. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- utilitare ---------- */
  const W = (n) => M.midi(n);                       // notă SCRISĂ -> midi (scris)
  const SOUND = 12;                                  // celesta sună cu o octavă mai sus
  const oct = (w) => Math.floor(w / 12) - 1;
  const lab = (w) => M.ro(w) + oct(w);               // „Do4”
  const full = (w) => lab(w) + ' (' + M.name(w) + ')';
  const isBlack = (w) => [1, 3, 6, 8, 10].indexOf(((w % 12) + 12) % 12) >= 0;
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const naturals = (from, to) => { const r = []; for (let m = W(from); m <= W(to); m++) if (NAT.indexOf(m % 12) >= 0) r.push(m); return r; };

  function bag() {
    const ts = new Set();
    const b = {
      after(ms, fn) { const id = setTimeout(() => { ts.delete(id); fn(); }, ms); ts.add(id); return id; },
      clear() { ts.forEach((id) => { clearTimeout(id); clearInterval(id); }); ts.clear(); },
    };
    S.onLeave(b.clear);
    return b;
  }

  /* ---------- sunet: lamele lovite de ciocănele ---------- */
  const ped = { on: false, pending: new Set(), subs: [], all: new Set() };
  const reg = { v: S.store.get('celesta.reg', 'clopot') };      // 'clopot' | 'moale'
  let outBus = null;
  function bus() {
    const c = A.ctx();
    if (outBus && outBus.c === c) return outBus;
    const g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 9000; g.gain.value = 1;
    g.connect(lp); lp.connect(A.out);
    outBus = { c, g, lp };
    return outBus;
  }
  // voce: o lamelă. dur == null: ține până la release(); sustain: lasă să sune liber (pedală)
  function voice(w, o) {
    o = o || {};
    const b = bus(), c = b.c, t = Math.max(o.when || 0, c.currentTime + 0.002), gain = o.gain == null ? 1 : o.gain;
    const f = M.freq(w + SOUND), bell = reg.v === 'clopot';
    const tau = Math.max(0.35, Math.min(2.4, 1.5 * Math.pow(523.25 / f, 0.45)));
    b.lp.frequency.setTargetAtTime(bell ? 9000 : 3200, c.currentTime, 0.01);
    const d = c.createGain(); d.gain.value = 1; d.connect(b.g);
    const oscs = [];
    const part = (mult, peak, tc, att) => {
      if (f * mult > 15000) return;
      const os = c.createOscillator(), e = c.createGain();
      os.type = 'sine'; os.frequency.value = f * mult;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(peak * gain, t + att); e.gain.setTargetAtTime(0, t + att, tc);
      os.connect(e); e.connect(d); os.start(t); os.stop(t + att + tc * 7.5); oscs.push(os);
    };
    part(1, 0.34, tau, 0.003);                          // fundamentala
    part(2, bell ? 0.07 : 0.05, tau * 0.45, 0.003);
    part(4.01, bell ? 0.11 : 0.015, bell ? 0.18 : 0.08, 0.001);   // „clinchetul” de clopoțel
    part(6.03, bell ? 0.045 : 0, 0.09, 0.001);
    A.noise({ when: t, dur: 0.012, gain: 0.03 * gain, filter: 'bandpass', freq: 4200, q: 1 });   // ciocănelul
    const v = {
      done: false,
      damp(at) {
        if (v.done) return; v.done = true; ped.all.delete(v);
        const a = Math.max(at || 0, c.currentTime);
        d.gain.cancelScheduledValues(a); d.gain.setValueAtTime(1, a); d.gain.setTargetAtTime(0, a, 0.06);
        oscs.forEach((os) => { try { os.stop(a + 0.5); } catch (e) {} });
      },
      release() { if (ped.on) ped.pending.add(v); else v.damp(); },
    };
    ped.all.add(v);
    if (o.dur != null) { if (o.sustain) ped.all.delete(v); else v.damp(t + o.dur); }
    return v;
  }
  function pedal(on) {
    if (ped.on === on) return;
    ped.on = on;
    if (!on) { ped.pending.forEach((v) => v.damp()); ped.pending.clear(); }
    ped.subs.forEach((fn) => fn(on));
  }
  function silence() {
    ped.on = false; ped.pending.clear();
    ped.all.forEach((v) => v.damp()); ped.all.clear();
    ped.subs.length = 0;
  }
  S.onLeave(silence);

  /* ---------- claviatură ---------- */
  const CKEYS = { KeyA: 'C4', KeyW: 'C#4', KeyS: 'D4', KeyE: 'D#4', KeyD: 'E4', KeyF: 'F4', KeyT: 'F#4', KeyG: 'G4', KeyY: 'G#4', KeyH: 'A4', KeyU: 'A#4', KeyJ: 'B4', KeyK: 'C5', KeyO: 'C#5', KeyL: 'D5', KeyP: 'D#5', Semicolon: 'E5' };
  function keyboard(o) {
    css(); S.onLeave(silence);
    const from = W(o.from), to = W(o.to), kw = o.w || 44, bw = Math.round(kw * 0.62);
    const keys = new Map(), kb = h('div.celesta-kb', { role: 'group', 'aria-label': 'Claviatura celestei, de la ' + full(from) + ' la ' + full(to) });
    let nw = 0;
    for (let m = from; m <= to; m++) {
      if (!isBlack(m)) {
        const k = h('div.celesta-w', { 'data-m': m, style: { left: nw * kw + 'px', width: kw + 'px' } },
          h('span.celesta-lbl', M.ro(m), m % 12 === 0 && h('small', ' ' + oct(m))));
        keys.set(m, k); kb.append(k); nw++;
      }
    }
    for (let m = from, n = 0; m <= to; m++) {
      if (!isBlack(m)) { n++; continue; }
      const k = h('div.celesta-b', { 'data-m': m, style: { left: n * kw - bw / 2 + 'px', width: bw + 'px' } });
      keys.set(m, k); kb.append(k);
    }
    kb.style.width = nw * kw + 'px';
    const wrap = h('div.scroll-x', { style: { maxWidth: '100%' } }, kb);
    const api = {
      el: wrap, onPress: o.onPress || null, muted: !!o.muted,
      flash(m, cls) { const k = keys.get(m); if (!k) return; k.classList.remove('celesta-' + cls); void k.offsetWidth; k.classList.add('celesta-' + cls); },
      light(list) { keys.forEach((k, m) => k.classList.toggle('celesta-lit', !!list && list.indexOf(m) >= 0)); },
      labels(on) { kb.classList.toggle('celesta-nolbl', !on); },
      has(m) { return keys.has(m); },
    };
    const held = new Map();
    const keyAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); const k = el && el.closest && el.closest('.celesta-w, .celesta-b'); return k && kb.contains(k) ? +k.dataset.m : null; };
    const down = (m, id) => {
      const old = held.get(id); if (old && old.m === m) return;
      if (old) { keys.get(old.m).classList.remove('celesta-on'); if (old.v) old.v.release(); }
      if (m == null) { held.delete(id); return; }
      const v = api.muted ? null : voice(m);
      held.set(id, { m, v }); keys.get(m).classList.add('celesta-on');
      if (api.onPress) api.onPress(m);
    };
    const up = (id) => { const old = held.get(id); if (!old) return; keys.get(old.m).classList.remove('celesta-on'); if (old.v) old.v.release(); held.delete(id); };
    kb.addEventListener('pointerdown', (e) => { e.preventDefault(); try { kb.setPointerCapture(e.pointerId); } catch (x) {} down(keyAt(e), e.pointerId); });
    kb.addEventListener('pointermove', (e) => { if (held.has(e.pointerId) || (e.buttons && e.pointerType === 'mouse')) down(keyAt(e), e.pointerId); });
    kb.addEventListener('pointerup', (e) => up(e.pointerId));
    kb.addEventListener('pointercancel', (e) => up(e.pointerId));
    if (o.keys !== false) {
      const ids = new Map();
      const typing = (e) => e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox';
      const kd = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || !wrap.isConnected || typing(e)) return;
        if (e.code === 'Space') { e.preventDefault(); pedal(true); return; }
        if (e.repeat || !CKEYS[e.code]) return;
        const m = W(CKEYS[e.code]); if (!keys.has(m)) return;
        e.preventDefault(); ids.set(e.code, 'k' + e.code); down(m, 'k' + e.code);
      };
      const ku = (e) => {
        if (e.code === 'Space') { if (!typing(e)) { e.preventDefault(); pedal(false); } return; }
        if (ids.has(e.code)) { ids.delete(e.code); up('k' + e.code); }
      };
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
      S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); });
    }
    return api;
  }

  /* ---------- redare de secvențe ---------- */
  // items: [{w, b}] (b în bătăi, w == null: pauză)
  function parse(str) {
    return str.trim().split(/\s+/).map((s) => { const p = s.split(':'); return { w: p[0] === 'R' ? null : W(p[0]), b: parseFloat(p[1] || '1') }; });
  }
  function player(kb, bg) {
    const p = { playing: false, cb: null };
    p.stop = () => { bg.clear(); p.playing = false; kb.light(null); if (p.cb) p.cb(-1); };
    // opts: bpm, sustain, onStep(i), onEnd()
    p.play = (items, opts) => {
      p.stop(); p.playing = true; p.cb = opts.onStep || null;
      const spb = 60 / opts.bpm, c = A.ctx(), t0 = c.currentTime + 0.12; let t = 0;
      items.forEach((it, i) => {
        if (it.w != null) voice(it.w, { when: t0 + t * spb, dur: it.b * spb * (opts.sustain ? 1 : 0.92), sustain: opts.sustain });
        const at = (0.12 + t * spb) * 1000;
        bg.after(at, () => { if (opts.onStep) opts.onStep(i); if (it.w != null) { kb.light([it.w]); kb.flash(it.w, 'ok'); } else kb.light(null); });
        t += it.b;
      });
      bg.after((0.12 + t * spb) * 1000 + 300, () => { p.playing = false; kb.light(null); if (opts.onStep) opts.onStep(-1); if (opts.onEnd) opts.onEnd(); });
    };
    return p;
  }

  /* ---------- widget de piesă (urmărește / ascultă) ---------- */
  function pieceWidget(el, piece, o) {
    o = o || {}; css();
    const bg = bag(), items = parse(piece.seq);
    const kb = keyboard({ from: piece.from || 'C4', to: piece.to || 'C6', w: o.w || 44 });
    const pl = player(kb, bg);
    let bpm = piece.bpm || 80, follow = false, idx = 0, errs = 0;
    const cells = items.map((it) => h('span.celesta-cell', it.w == null ? h('b', '·') : h('b', M.ro(it.w)), h('small', it.w == null ? 'pauză' : M.name(it.w, true))));
    const strip = h('div.celesta-strip', cells);
    const msg = h('div.celesta-msg', { 'aria-live': 'polite' }, 'Apasă „Ascultă”, apoi încearcă tu.');
    const mark = (i) => cells.forEach((c, j) => { c.classList.toggle('celesta-cur', j === i); });
    const nextPlayable = (i) => { while (i < items.length && items[i].w == null) i++; return i; };
    const pedChk = h('input', { type: 'checkbox', id: 'celesta-ped-' + piece.id, checked: !!piece.pedal });
    const bpmOut = h('span.num', bpm + ' BPM');
    const bpmIn = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +bpmIn.value; bpmOut.textContent = bpm + ' BPM'; } });
    const stopAll = () => { pl.stop(); follow = false; mark(-1); followBtn.classList.remove('on'); followBtn.setAttribute('aria-pressed', 'false'); };
    const listen = h('button.btn.primary', { type: 'button', onclick: () => {
      stopAll(); A.ctx(); pedal(false);
      msg.textContent = 'Ascult…';
      pl.play(items, { bpm, sustain: pedChk.checked, onStep: mark, onEnd: () => { msg.textContent = 'Gata. Acum încearcă tu cu „Cântă tu”.'; } });
    } }, 'Ascultă');
    const stopBtn = h('button.btn', { type: 'button', onclick: () => { stopAll(); msg.textContent = 'Oprit.'; } }, 'Oprește');
    const followBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      stopAll(); A.ctx(); follow = true; idx = nextPlayable(0); errs = 0;
      followBtn.classList.add('on'); followBtn.setAttribute('aria-pressed', 'true');
      mark(idx); kb.light([items[idx].w]); msg.textContent = 'Apasă clapa luminată: ' + full(items[idx].w) + '. Pe tastatură: A S D F G H J K.';
    } }, 'Cântă tu');
    kb.onPress = (m) => {
      if (!follow) return;
      if (m === items[idx].w) {
        idx = nextPlayable(idx + 1);
        if (idx >= items.length) {
          follow = false; mark(-1); kb.light(null); followBtn.classList.remove('on'); followBtn.setAttribute('aria-pressed', 'false');
          const best = S.store.get('celesta.piesa.' + piece.id, null);
          if (best == null || errs < best) S.store.set('celesta.piesa.' + piece.id, errs);
          msg.innerHTML = '<b class="good">Ai cântat piesa până la capăt!</b> Greșeli: ' + errs + (best != null ? ' (cel mai bun: ' + Math.min(best, errs) + ')' : '') + '.';
        } else { mark(idx); kb.light([items[idx].w]); msg.textContent = 'Următoarea: ' + full(items[idx].w); }
      } else { errs++; kb.flash(m, 'no'); msg.textContent = 'Nu e aceea. Caută ' + full(items[idx].w) + '.'; }
    };
    el.append(h('div.stage',
      h('div.celesta-title', h('b', piece.title), ' ', h('span.celesta-tag', piece.tag)),
      strip, kb.el, msg,
      h('div.row', { style: { flexWrap: 'wrap', gap: '8px', alignItems: 'center' } }, listen, followBtn, stopBtn,
        h('label.celesta-check', pedChk, 'Pedală'),
        h('label.celesta-check', 'Tempo ', bpmIn, bpmOut))));
    return { kb };
  }

  /* ---------- date: piese ---------- */
  const PIECES = [
    { id: 'ode', title: 'Oda bucuriei (fragment)', tag: 'Beethoven, domeniu public', bpm: 76, pedal: false, from: 'C4', to: 'C6',
      note: 'Melodia din finalul Simfoniei a IX-a, aici simplificată la o singură voce. Mâna dreaptă, degetarul 3-3-4-5 | 5-4-3-2 | 1-1-2-3 | 3-2-2.',
      seq: 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2' },
    { id: 'steluta', title: 'Ah! vous dirai-je, maman', tag: 'melodie tradițională franceză, domeniu public', bpm: 84, pedal: false, from: 'C4', to: 'C6',
      note: 'Melodia cunoscută în multe limbi (la noi, „Sclipește, mică stea”). Doar șase note vecine (Do–La): un salt de cvintă în sus, apoi coborâre pe trepte.',
      seq: 'C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2' },
    { id: 'clopotei', title: 'Clopoței (motiv original)', tag: 'motiv original, pentatonică Do', bpm: 92, pedal: true, from: 'C4', to: 'C6',
      note: 'Compus pentru această școală. Folosește doar Do Re Mi Sol La, deci nu poate suna „greșit”. Cu pedala, notele se amestecă ca într-o cutie muzicală.',
      seq: 'E5:.5 G5:.5 A5:1 G5:.5 E5:.5 D5:1 C5:.5 D5:.5 E5:1 G5:1 E5:2 E5:.5 G5:.5 A5:1 C6:1 A5:.5 G5:.5 E5:2 D5:.5 E5:.5 D5:.5 C5:.5 C5:3 R:1' },
    { id: 'cristal', title: 'Cutia de cristal (motiv original)', tag: 'motiv original, ritm de 3/4', bpm: 66, pedal: true, from: 'C4', to: 'C6',
      note: 'Compus pentru această școală, în 3/4, rar și liniștit. Pedala se schimbă la fiecare măsură (la fiecare trei bătăi), apăsând-o din nou imediat după ridicare.',
      seq: 'C5:1 E5:1 G5:1 C6:2 G5:1 A5:1 G5:1 E5:1 F5:1 E5:1 D5:1 D5:1 F5:1 A5:1 G5:2 E5:1 E5:1 D5:1 C5:1 C5:3' },
  ];

  /* ---------- lecții ---------- */
  function mini(el, o) {
    const bg = bag(), kb = keyboard({ from: o.from || 'C4', to: o.to || 'C6', w: o.w || 44, keys: o.keys }), out = h('div.celesta-msg', { 'aria-live': 'polite' }, o.hint || 'Atinge claviatura.');
    const box = h('div.stage', o.title && h('div.celesta-title', h('b', o.title)), kb.el, out, o.extra);
    el.append(box);
    return { bg, kb, out, box, pl: player(kb, bg) };
  }
  const btn = (txt, fn, cls) => h('button.btn' + (cls ? '.' + cls : ''), { type: 'button', onclick: fn }, txt);
  const play = (ms, w, dur, sus) => voice(w, { when: A.ctx().currentTime + ms / 1000 + 0.05, dur: dur, sustain: sus });
  const seqNotes = (list, gap, dur, sus, kb, bg) => { A.ctx(); list.forEach((w, i) => { play(i * gap, w, dur, sus); if (kb) bg.after(i * gap + 50, () => { kb.flash(w, 'ok'); }); }); };

  const LESSONS = [
    { id: 'ce-este', title: 'Ce este celesta', level: 1, minutes: 5,
      html: `<p>Celesta arată ca un pian mic, dar sunetul vine din <b>lamele de metal</b> (plăci de oțel) lovite de ciocănele cu fetru, fiecare lamelă fiind așezată deasupra unei mici cutii de rezonanță din lemn. De aici sunetul limpede, ca de clopoțel sau de cutie muzicală.</p>
<p>A fost patentată de Auguste Mustel la Paris, în 1886. Cea mai cunoscută apariție în orchestră este „Dansul Zânei Drajeu” din baletul <i>Spărgătorul de nuci</i> de Ceaikovski (1892).</p>
<p>Se cântă ca un pian: cu degetele pe clape, cu o pedală de sustain în dreapta. Pedala nu schimbă volumul, dar poți lovi clapa mai ușor sau mai apăsat, iar intensitatea se schimbă puțin.</p>
<p><b>Încearcă:</b> apasă clapele de mai jos. Poți și tasta literele A S D F G H J K de pe tastatură.</p>`,
      demo(el) { const d = mini(el, { title: 'Prima atingere', hint: 'Apasă orice clapă și ascultă cum se stinge sunetul.' }); d.kb.onPress = (m) => { d.out.textContent = 'Ai lovit lamela scrisă ' + full(m) + '.'; }; } },
    { id: 'octava', title: 'Scris și sunet: o octavă mai sus', level: 1, minutes: 7,
      html: `<p>Celesta este un instrument <b>transpozitor</b>: sună cu <b>o octavă mai sus</b> decât este scrisă pe portativ. Dacă citești Do4 (C4, Do central) și îl apeși, aude-se Do5 (C5).</p>
<p>De ce? Lamelele sunt scurte și sună în registrul acut; compozitorii scriu în portativ cu mai puține linii ajutătoare și fac partitura ușor de citit. Tu citești și cânți ca la pian; sunetul „urcă” singur.</p>
<p>Atenție: pe pian apeși Do4 și auzi Do4. La celestă apeși Do4 și auzi Do5. Pe ecran etichetele arată <b>nota scrisă</b>.</p>`,
      demo(el) {
        const d = mini(el, { title: 'Scris → sunet', hint: 'Apasă o clapă.' });
        d.kb.onPress = (m) => { d.out.innerHTML = 'Citești <b>' + full(m) + '</b> și auzi <b>' + full(m + SOUND) + '</b>.'; };
        d.box.append(h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } },
          btn('Ascultă Do scris, apoi Do sunat', () => { A.ctx(); pedal(false); play(0, W('C4'), 0.9); play(1000, W('C4') + 12, 0.9); d.out.textContent = 'Întâi ai auzit Do5 (nota scrisă Do4), apoi Do6 doar ca să compari octava.'; })));
      } },
    { id: 'clape', title: 'Clapele: albe, negre și grupele lor', level: 1, minutes: 6,
      html: `<p>Clapele negre sunt așezate în grupe de <b>două</b> și de <b>trei</b>. Nota <b>Do</b> este mereu imediat în stânga grupei de două clape negre. Nota <b>Fa</b> este în stânga grupei de trei.</p>
<p>Sunt șapte note naturale: Do Re Mi Fa Sol La Si (C D E F G A B), apoi se repetă la octavă. Clapele negre sunt diezi (♯) sau bemoli (♭): Do♯ este între Do și Re.</p>`,
      demo(el) {
        const d = mini(el, { title: 'Găsește reperele' });
        const show = (nm, test) => () => { const l = []; for (let m = W('C4'); m <= W('C6'); m++) if (test(m % 12)) l.push(m); d.kb.light(l); d.out.textContent = nm; };
        d.box.append(h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } },
          btn('Toate notele Do', show('Do (C) este în stânga grupei de două clape negre.', (p) => p === 0)),
          btn('Toate notele Fa', show('Fa (F) este în stânga grupei de trei clape negre.', (p) => p === 5)),
          btn('Clapele negre', show('Negre: Do♯ Re♯ | Fa♯ Sol♯ La♯ (grupe de 2 și 3).', (p) => [1, 3, 6, 8, 10].indexOf(p) >= 0)),
          btn('Șterge', () => { d.kb.light(null); d.out.textContent = 'Atinge claviatura.'; })));
        d.kb.onPress = (m) => { d.out.textContent = full(m) + (isBlack(m) ? ' (clapă neagră)' : ' (clapă albă)'); };
      } },
    { id: 'atingere', title: 'Postura și atingerea', level: 1, minutes: 7,
      html: `<p><b>Postura:</b> stai pe marginea scaunului, spatele drept dar relaxat, coatele puțin mai sus de clape, încheieturile libere. Degetele sunt curbate ca și cum ai ține o minge mică.</p>
<p><b>Atingerea:</b> lamelele răspund la fiecare gest. O apăsare lină dă un sunet rotund; o lovitură bruscă adaugă zgomot de ciocănel. Lasă greutatea brațului să cadă în deget, nu „împinge” clapa.</p>
<p><b>Legato și staccato:</b> legato înseamnă să ridici degetul abia când următorul a coborât; staccato, să-l ridici imediat. Pe celestă notele se sting repede dacă nu ții pedala, deci staccato sună scurt și delicat.</p>`,
      demo(el) {
        const d = mini(el, { title: 'Legato și staccato', hint: 'Ascultă diferența dintre cele două feluri de a atinge.' });
        const fig = [W('C4'), W('D4'), W('E4'), W('F4'), W('G4')];
        d.box.append(h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } },
          btn('Legato', () => { pedal(false); seqNotes(fig, 450, 0.46, false, d.kb, d.bg); d.out.textContent = 'Legato: notele se leagă, fără pauze între ele.'; }),
          btn('Staccato', () => { pedal(false); seqNotes(fig, 450, 0.1, false, d.kb, d.bg); d.out.textContent = 'Staccato: fiecare notă este scurtă, cu pauză după ea.'; })));
      } },
    { id: 'gama', title: 'Gama Do major, mâna dreaptă', level: 1, minutes: 10,
      html: `<p>Gama Do major folosește doar clapele albe: Do Re Mi Fa Sol La Si Do. Intervalele dintre trepte sunt <b>tonuri</b>, cu excepția a două <b>semitonuri</b>: Mi–Fa și Si–Do.</p>
<p>Degetarea standard pentru mâna dreaptă, în sus: <b>1 2 3 1 2 3 4 5</b>. Degetul mare (1) trece pe sub deget după Mi, ca să nu te mai muți cu mâna. În jos: 5 4 3 2 1 3 2 1.</p>
<p>Începe rar (50-60 pe minut), cu mâna relaxată, apoi accelerează câte 4 BPM. Folosește metronomul de mai jos.</p>`,
      demo(el) {
        const sc = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'].map(W), fing = [1, 2, 3, 1, 2, 3, 4, 5];
        const d = mini(el, { title: 'Gama cu degetare', to: 'C5', hint: 'Apasă „Cântă gama” sau fă-o tu pe clape.' });
        const row = h('div.celesta-strip', sc.map((m, i) => h('span.celesta-cell', h('b', M.ro(m)), h('small', 'deget ' + fing[i]))));
        d.box.insertBefore(row, d.kb.el);
        const hl = (i) => [...row.children].forEach((c, j) => c.classList.toggle('celesta-cur', j === i));
        let bpm = 60;
        d.box.append(h('div.row', { style: { flexWrap: 'wrap', gap: '8px', alignItems: 'center' } },
          btn('Cântă gama (în sus)', () => { A.ctx(); pedal(false); d.pl.play(sc.map((w) => ({ w, b: 1 })), { bpm, onStep: hl }); d.out.textContent = 'Ascult gama Do major.'; }, 'primary'),
          btn('Cântă gama (în jos)', () => { A.ctx(); pedal(false); d.pl.play(sc.slice().reverse().map((w) => ({ w, b: 1 })), { bpm, onStep: (i) => hl(i < 0 ? -1 : 7 - i) }); d.out.textContent = 'În jos: 5 4 3 2 1 3 2 1.'; }),
          h('label.celesta-check', 'Tempo ', h('input', { type: 'range', min: 40, max: 120, value: bpm, 'aria-label': 'Tempo', oninput: (e) => { bpm = +e.target.value; e.target.nextSibling.textContent = bpm + ' BPM'; } }), h('span.num', '60 BPM'))));
        d.box.append(S.ui.metronome({ bpm: 60, beats: 4 }));
        d.kb.onPress = (m) => { const i = sc.indexOf(m); hl(i); d.out.textContent = i >= 0 ? full(m) + ', degetul ' + fing[i] : full(m); };
      } },
    { id: 'pedala', title: 'Pedala de sustain', level: 2, minutes: 8,
      html: `<p>Pedala din dreapta ridică <b>amortizoarele</b>: lamelele continuă să vibreze după ce ai ridicat degetul. Fără pedală, nota se oprește când ridici clapa; cu pedală, sunetul se prelungește și notele se amestecă într-o „ploaie” de clinchete.</p>
<p>Pe partitură, <b>Ped.</b> înseamnă „apasă”, iar <b>*</b> înseamnă „ridică”. Regula de aur: schimbă pedala când se schimbă armonia (acordul), altfel sunetele se murdăresc.</p>
<p>La celestă pedala se folosește mai discret decât la pian: lamelele sună mult timp singure, mai ales în acut.</p>
<p>Pe ecran: apasă butonul „Pedală” sau ține apăsată tasta <kbd>Spațiu</kbd>.</p>`,
      demo(el) {
        const d = mini(el, { title: 'Cu și fără pedală', hint: 'Cântă câteva note, apoi ridică și apasă pedala.' });
        const arp = ['C4', 'E4', 'G4', 'C5', 'G4', 'E4'].map(W);
        const pb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => pedal(!ped.on) }, 'Pedală: ridicată');
        const upd = (on) => { pb.classList.toggle('on', on); pb.setAttribute('aria-pressed', on); pb.textContent = 'Pedală: ' + (on ? 'apăsată' : 'ridicată'); };
        ped.subs.push(upd); upd(ped.on);
        d.box.append(h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, pb,
          btn('Arpegiu fără pedală', () => { pedal(false); seqNotes(arp, 380, 0.3, false, d.kb, d.bg); d.out.textContent = 'Fără pedală: fiecare notă se oprește repede.'; }),
          btn('Arpegiu cu pedală', () => { pedal(false); seqNotes(arp, 380, 0.3, true, d.kb, d.bg); d.out.textContent = 'Cu pedală: notele sună împreună, ca un acord.'; })));
      } },
    { id: 'clopotel', title: 'Registrul de clopoțel', level: 2, minutes: 7,
      html: `<p>Cu cât notele sunt mai sus, cu atât sunetul devine mai „de clopoțel”: scurt, strălucitor. În registrul grav lamelele sună mai rotund și mai lung. Un compozitor alege octava după ce vrea: noapte liniștită sau cristal strălucitor.</p>
<p>Aici poți și alege <b>timbrul</b> modelat în pagină: „clopoțel” (cu partial strălucitor) sau „moale” (mai estompat). Acesta e un model simplificat al sunetului real, nu o înregistrare.</p>`,
      demo(el) {
        const d = mini(el, { title: 'Aceeași melodie în trei octave', from: 'C3', to: 'C6', w: 40 });
        const cell = ['E', 'G', 'A', 'G', 'E', 'D', 'C'];
        const make = (o) => cell.map((n) => W(n + o));
        const rb = [['clopot', 'Clopoțel'], ['moale', 'Moale']].map((r) => h('button.btn', { type: 'button', 'aria-pressed': reg.v === r[0], onclick: () => { reg.v = r[0]; S.store.set('celesta.reg', r[0]); rb.forEach((b, i) => { b.setAttribute('aria-pressed', ['clopot', 'moale'][i] === reg.v); b.classList.toggle('on', ['clopot', 'moale'][i] === reg.v); }); } }, r[1]));
        rb.forEach((b, i) => b.classList.toggle('on', ['clopot', 'moale'][i] === reg.v));
        d.box.append(h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, rb,
          btn('Octava 3 (grav)', () => { pedal(false); seqNotes(make(3), 330, 0.28, false, d.kb, d.bg); d.out.textContent = 'Scris în octava 3: sună rotund.'; }),
          btn('Octava 4', () => { pedal(false); seqNotes(make(4), 330, 0.28, false, d.kb, d.bg); d.out.textContent = 'Scris în octava 4.'; }),
          btn('Octava 5 (acut)', () => { pedal(false); seqNotes(make(5), 330, 0.28, false, d.kb, d.bg); d.out.textContent = 'Scris în octava 5: clopoțel limpede.'; })));
        d.kb.onPress = (m) => { d.out.textContent = full(m) + ' scris; sună ' + full(m + SOUND); };
      } },
    { id: 'stanga', title: 'Mâna stângă: acorduri și arpegii', level: 2, minutes: 10,
      html: `<p>Mâna stângă cântă acompaniamentul: o notă de bas, apoi restul acordului. Un acord de trei sunete (triadă) are rădăcina, terța și cvinta.</p>
<ul><li><b>Do</b> (C): Do Mi Sol</li><li><b>La minor</b> (Am): La Do Mi</li><li><b>Fa</b> (F): Fa La Do</li><li><b>Sol</b> (G): Sol Si Re</li></ul>
<p>Pe celestă, arpegiul (notele acordului cântate pe rând) sună foarte frumos cu pedala. Aici pornim cu bas jos și apoi trei note în sus.</p>`,
      demo(el) {
        const d = mini(el, { title: 'Arpegii în mâna stângă', from: 'C3', to: 'C5', w: 42 });
        const CH = { 'Do': ['C3', 'G3', 'C4', 'E4'], 'Lam': ['A3', 'C4', 'E4', 'A4'], 'Fa': ['F3', 'C4', 'F4', 'A4'], 'Sol': ['G3', 'B3', 'D4', 'G4'] };
        d.box.append(h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, Object.keys(CH).map((k) =>
          btn('Acord ' + (k === 'Lam' ? 'La minor' : k), () => { pedal(false); const l = CH[k].map(W); seqNotes(l, 320, 0.3, true, d.kb, d.bg); d.kb.light(l); d.bg.after(1500, () => d.kb.light(null)); d.out.textContent = 'Acord ' + (k === 'Lam' ? 'La minor' : k) + ': ' + l.map((w) => M.ro(w)).join(' – ') + '.'; }))));
      } },
    { id: 'prima-piesa', title: 'Prima piesă: Oda bucuriei', level: 2, minutes: 12,
      html: `<p>Oda bucuriei de Beethoven (domeniu public) este un bun început: se mișcă pe trepte, în Do major, mâna dreaptă. Notele repetate sunt un bun exercițiu de atingere uniformă.</p>
<p>Pași: (1) Ascultă. (2) Cântă tu pe clape, încet, cu aplicația care îți arată următoarea clapă. (3) Fără pedală. (4) La final, mărește tempoul.</p>`,
      demo(el) { pieceWidget(el, PIECES[0]); } },
    { id: 'pedala-piesa', title: 'O piesă originală cu pedală', level: 3, minutes: 12,
      html: `<p>„Clopoței” este un motiv original scris pentru această școală, în pentatonica Do: cinci note care sună bine împreună oricum le-ai aranja. Pedala unește notele, iar registrul acut dă efectul de cutie muzicală.</p>
<p>Încearcă mai întâi fără pedală, apoi bifează „Pedală” la ascultare. Observă cum se schimbă caracterul piesei.</p>`,
      demo(el) { pieceWidget(el, PIECES[2]); } },
  ];

  /* ---------- tab: Cântă ---------- */
  function playTab(el) {
    css();
    const kb = keyboard({ from: 'C3', to: 'C6', w: 46 });
    const out = h('div.celesta-msg', { 'aria-live': 'polite' }, 'Atinge o clapă sau folosește tastele A S D F G H J K (și W E T Y U pentru clapele negre).');
    kb.onPress = (m) => { out.innerHTML = 'Scris <b>' + full(m) + '</b> → sună <b>' + full(m + SOUND) + '</b>'; };
    const pb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => pedal(!ped.on) }, 'Pedală: ridicată');
    const upd = (on) => { pb.classList.toggle('on', on); pb.setAttribute('aria-pressed', on); pb.textContent = 'Pedală: ' + (on ? 'apăsată' : 'ridicată'); };
    ped.subs.push(upd); upd(ped.on);
    const rb = [['clopot', 'Clopoțel'], ['moale', 'Moale']].map((r) => h('button.btn', { type: 'button', onclick: () => { reg.v = r[0]; S.store.set('celesta.reg', r[0]); sync(); } }, r[1]));
    const sync = () => rb.forEach((b, i) => { const on = ['clopot', 'moale'][i] === reg.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    sync();
    const lbl = h('input', { type: 'checkbox', checked: true, onchange: (e) => kb.labels(e.target.checked) });
    el.append(h('div.stage',
      h('div.celesta-title', h('b', 'Celesta'), ' ', h('span.celesta-tag', 'scris Do3–Do6, sună o octavă mai sus')),
      kb.el, out,
      h('div.row', { style: { flexWrap: 'wrap', gap: '8px', alignItems: 'center' } }, pb, h('span.celesta-sep'), rb, h('label.celesta-check', lbl, 'Nume de note'))),
      h('p.muted.small', 'Pedala se ține și cu tasta Spațiu. Pe ecran etichetele arată nota scrisă pe portativ; sunetul este cu o octavă mai sus. Clapa Do poartă și numărul octavei.'));
  }

  /* ---------- tab: Antrenament ---------- */
  function trainTab(el) {
    css();
    const bg = bag();
    const modes = [['nume', 'Nume → clapă'], ['ureche', 'După ureche'], ['interval', 'Intervale'], ['memorie', 'Memorie']];
    let mode = S.store.get('celesta.mod', 'nume');
    if (!modes.some((m) => m[0] === mode)) mode = 'nume';
    const bar = h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } });
    const area = h('div');
    el.append(bar, area);
    const best = (k) => S.store.get('celesta.best.' + k, 0);
    const setBest = (k, v) => { if (v > best(k)) { S.store.set('celesta.best.' + k, v); return true; } return false; };
    const mkBar = () => { bar.replaceChildren(...modes.map((m) => h('button.btn' + (m[0] === mode ? '.on' : ''), { type: 'button', 'aria-pressed': m[0] === mode, onclick: () => { mode = m[0]; S.store.set('celesta.mod', mode); bg.clear(); silence(); go(); } }, m[1]))); };
    const go = () => { mkBar(); area.replaceChildren(); (({ nume, ureche, interval, memorie })[mode])(area); };

    // întrebări cu 10 runde
    function quiz(box, o) {
      const kb = keyboard({ from: 'C4', to: 'C5', w: 48, keys: true });
      const pool = naturals('C4', 'C5');
      let i = 0, ok = 0, target = null, locked = true;
      const prompt = h('div.celesta-prompt', '…'), score = h('div.celesta-score'), msg = h('div.celesta-msg', { 'aria-live': 'polite' });
      const upd = () => { score.textContent = 'Întrebarea ' + Math.min(i + 1, 10) + '/10 · corecte: ' + ok + ' · record: ' + best(o.id) + '/10'; };
      const next = () => {
        if (i >= 10) {
          const nb = setBest(o.id, ok);
          prompt.textContent = 'Rezultat: ' + ok + '/10'; msg.innerHTML = nb ? '<b class="good">Record nou!</b>' : 'Încearcă din nou ca să-ți depășești recordul.'; locked = true; kb.light(null); upd(); return;
        }
        let t; do { t = rnd(pool); } while (t === target && pool.length > 1);
        target = t; locked = false; kb.light(null); msg.textContent = ''; upd();
        o.ask(t, prompt, kb);
      };
      kb.onPress = (m) => {
        if (locked) return; locked = true;
        if (m === target) { ok++; kb.flash(m, 'ok'); msg.innerHTML = '<b class="good">Corect!</b> ' + full(m); }
        else { kb.flash(m, 'no'); kb.light([target]); msg.innerHTML = '<b class="bad">Nu.</b> Era ' + full(target) + '.'; }
        i++; upd(); bg.after(1100, next);
      };
      const rep = o.repeat ? btn('Ascultă din nou', () => { if (target != null) { A.ctx(); pedal(false); voice(target, { dur: 1.2 }); } }) : null;
      const start = btn('Început nou', () => { bg.clear(); i = 0; ok = 0; target = null; next(); }, 'primary');
      box.append(h('div.stage', h('div.celesta-title', h('b', o.title)), prompt, kb.el, score, msg, h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, start, rep, o.hint && btn('Arată clapa', () => { if (target != null) kb.light([target]); }))));
      upd(); prompt.textContent = 'Apasă „Început nou”.';
    }
    function nume(box) {
      quiz(box, { id: 'nume', title: 'Găsește nota pe claviatură', ask: (t, p) => { p.textContent = 'Găsește ' + M.ro(t) + ' (' + M.name(t, false) + '), octava ' + oct(t); }, hint: true });
    }
    function ureche(box) {
      quiz(box, { id: 'ureche', title: 'Ce notă ai auzit?', repeat: true, hint: false, ask: (t, p) => { p.textContent = 'Ascultă și apasă clapa scrisă'; A.ctx(); pedal(false); bg.after(150, () => voice(t, { dur: 1.2 })); } });
    }
    function interval(box) {
      const DEF = [['secundă', 1], ['terță', 2], ['cvintă', 4], ['octavă', 7]];
      const pool = naturals('C4', 'C6');
      let i = 0, ok = 0, cur = null, locked = true;
      const prompt = h('div.celesta-prompt', 'Apasă „Început nou”.'), score = h('div.celesta-score'), msg = h('div.celesta-msg', { 'aria-live': 'polite' });
      const upd = () => { score.textContent = 'Întrebarea ' + Math.min(i + 1, 10) + '/10 · corecte: ' + ok + ' · record: ' + best('interval') + '/10'; };
      const say = () => { if (!cur) return; A.ctx(); pedal(false); voice(cur.a, { when: A.ctx().currentTime + 0.05, dur: 0.8 }); voice(cur.b, { when: A.ctx().currentTime + 0.85, dur: 1.1 }); };
      const next = () => {
        if (i >= 10) { const nb = setBest('interval', ok); prompt.textContent = 'Rezultat: ' + ok + '/10'; msg.innerHTML = nb ? '<b class="good">Record nou!</b>' : 'Mai încearcă.'; locked = true; upd(); return; }
        const d = rnd(DEF), s = rnd(pool.slice(0, 8)), a = s, b = pool[pool.indexOf(s) + d[1]];
        cur = { a, b, name: d[0] }; locked = false; msg.textContent = ''; prompt.textContent = 'Ce interval (urcând) ai auzit?'; upd(); say();
      };
      const ans = h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, DEF.map((d) => h('button.btn.celesta-big', { type: 'button', onclick: () => {
        if (locked || !cur) return; locked = true;
        if (d[0] === cur.name) { ok++; msg.innerHTML = '<b class="good">Corect!</b> ' + M.ro(cur.a) + ' → ' + M.ro(cur.b) + ' = ' + cur.name + '.'; }
        else msg.innerHTML = '<b class="bad">Nu.</b> Era ' + cur.name + ': ' + M.ro(cur.a) + ' → ' + M.ro(cur.b) + '.';
        i++; upd(); bg.after(1500, next);
      } }, d[0])));
      box.append(h('div.stage', h('div.celesta-title', h('b', 'Intervale melodice'), ' ', h('span.celesta-tag', 'secundă = 2 trepte vecine, terță = 3, cvintă = 5, octavă = 8')),
        prompt, ans, score, msg, h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, btn('Început nou', () => { bg.clear(); i = 0; ok = 0; next(); }, 'primary'), btn('Ascultă din nou', say))));
      upd();
    }
    function memorie(box) {
      const kb = keyboard({ from: 'C4', to: 'C5', w: 48 }), P = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'].map(W);
      let seq = [], pos = 0, accept = false;
      const prompt = h('div.celesta-prompt', 'Apasă „Început”. Repetă melodia crescândă.'), msg = h('div.celesta-msg', { 'aria-live': 'polite' }), score = h('div.celesta-score');
      const upd = () => { score.textContent = 'Lungime: ' + seq.length + ' · record: ' + best('memorie'); };
      const showSeq = () => {
        accept = false; pos = 0; prompt.textContent = 'Ascultă…'; A.ctx(); pedal(false);
        seq.forEach((w, k) => { bg.after(500 + k * 600, () => { voice(w, { dur: 0.5 }); kb.light([w]); kb.flash(w, 'ok'); bg.after(400, () => kb.light(null)); }); });
        bg.after(500 + seq.length * 600, () => { accept = true; prompt.textContent = 'Acum tu (' + seq.length + ' note)'; });
      };
      const grow = () => { seq.push(rnd(P)); upd(); showSeq(); };
      kb.onPress = (m) => {
        if (!accept) return;
        if (m === seq[pos]) {
          kb.flash(m, 'ok'); pos++;
          if (pos >= seq.length) { accept = false; msg.innerHTML = '<b class="good">Corect!</b> Se adaugă o notă.'; setBest('memorie', seq.length); upd(); bg.after(900, () => { msg.textContent = ''; grow(); }); }
        } else { accept = false; kb.flash(m, 'no'); msg.innerHTML = '<b class="bad">Greșit.</b> Ai ajuns la ' + seq.length + ' note. Era ' + M.ro(seq[pos]) + '.'; setBest('memorie', seq.length - 1); seq = []; upd(); prompt.textContent = 'Apasă „Început” ca să reiei.'; }
      };
      box.append(h('div.stage', h('div.celesta-title', h('b', 'Memorie muzicală'), ' ', h('span.celesta-tag', 'pentatonică Do–La')), prompt, kb.el, score, msg,
        h('div.row', btn('Început', () => { bg.clear(); seq = []; msg.textContent = ''; grow(); }, 'primary'), btn('Ascultă din nou', () => { if (seq.length) showSeq(); }))));
      upd();
    }
    go();
  }

  /* ---------- tab: Piese ---------- */
  function piecesTab(el) {
    css();
    const sel = S.store.get('celesta.piesa', PIECES[0].id);
    const area = h('div'), bar = h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } });
    const noteEl = h('p.muted.small');
    const show = (id) => {
      const p = PIECES.find((x) => x.id === id) || PIECES[0];
      S.store.set('celesta.piesa', p.id);
      [...bar.children].forEach((b, i) => { const on = PIECES[i].id === p.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      silence(); area.replaceChildren(); pieceWidget(area, p);
      const rec = S.store.get('celesta.piesa.' + p.id, null);
      noteEl.textContent = p.note + (rec != null ? ' Cel mai bun rezultat la „Cântă tu”: ' + rec + ' greșeli.' : '');
    };
    PIECES.forEach((p) => bar.append(h('button.btn', { type: 'button', onclick: () => show(p.id) }, p.title.split(' (')[0])));
    el.append(bar, area, noteEl, h('p.muted.small', 'Piesele sunt scrise la înălțimea de pe portativ (mâna dreaptă). Celesta le sună cu o octavă mai sus. Motivele marcate „original” sunt compuse pentru această școală.'));
    show(sel);
  }

  /* ---------- tab: Referințe ---------- */
  function refTab(el) {
    css();
    const out = h('div.celesta-msg', { 'aria-live': 'polite' }, 'Apasă un buton ca să asculți.');
    const player2 = (label, list, gap, sus) => btn(label, () => { A.ctx(); pedal(false); list.map(W).forEach((w, i) => play(i * gap, w, sus ? 1.4 : gap / 1000 * 0.9, sus)); out.textContent = label + ': ' + list.map((n) => M.ro(W(n))).join(' – '); });
    const tbl = (rows) => h('table.celesta-tbl', h('tbody', rows.map((r) => h('tr', r.map((c, j) => h(j ? 'td' : 'th', c))))));
    el.append(
      h('div.card', h('h3', 'Scris și sunet'),
        tbl([['Scris (portativ)', 'Sună'], ['Do4 (C4, Do central)', 'Do5 (C5)'], ['La4 (A4)', 'La5 (A5)'], ['Do5 (C5)', 'Do6 (C6)'], ['Do3 (C3)', 'Do4 (C4)']]),
        h('p.muted.small', 'Celesta este transpozitor la octavă: se cântă scris, sună cu o octavă mai sus. Numărul de octave diferă de la un model la altul (în general 4 sau 5): verifică la instrumentul tău.')),
      h('div.card', h('h3', 'Game și arpegii (ascultă)'),
        h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } },
          player2('Do major (gama)', ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], 380),
          player2('La minor natural', ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'], 380),
          player2('Pentatonică Do', ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'], 380),
          player2('Triada Do (arpegiu)', ['C4', 'E4', 'G4', 'C5'], 320, true),
          player2('Triada Sol (arpegiu)', ['G3', 'B3', 'D4', 'G4'], 320, true)),
        out,
        h('p.muted.small', 'Do major: Do Re Mi Fa Sol La Si Do, fără diezi sau bemoli. La minor natural: La Si Do Re Mi Fa Sol La (aceleași clape albe). Pentatonica: cinci note din gama majoră (fără Fa și Si).')),
      h('div.card', h('h3', 'Degetare: gama Do major, mâna dreaptă'),
        tbl([['Sus', 'Do 1', 'Re 2', 'Mi 3', 'Fa 1', 'Sol 2', 'La 3', 'Si 4', 'Do 5'], ['Jos', 'Do 5', 'Si 4', 'La 3', 'Sol 2', 'Fa 1', 'Mi 3', 'Re 2', 'Do 1']]),
        h('p.muted.small', 'Degetul 1 este degetul mare. Mâna stângă folosește aceleași degete în sens invers (la gama în sus: 5 4 3 2 1 3 2 1).')),
      h('div.card', h('h3', 'Termeni'),
        tbl([['Sustain / pedala', 'Ridică amortizoarele: notele continuă să sune. În partitură: Ped. … *'], ['Legato', 'Legate, fără pauză între note'], ['Staccato', 'Scurte, desprinse'], ['Arpegiu', 'Notele unui acord cântate pe rând'], ['Triadă', 'Acord de trei sunete: rădăcină, terță, cvintă'], ['Octavă', 'Distanța dintre două note cu același nume (Do–Do)'], ['Transpozitor', 'Instrument care sună altfel decât se scrie']])),
      h('div.card', h('h3', 'Tastatura calculatorului'),
        h('p.small', 'A S D F G H J K = Do Re Mi Fa Sol La Si Do. Pe rândul de sus: W E T Y U = clapele negre. Spațiu = pedala (ține apăsat).')));
  }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('celesta-style')) return;
    const st = document.createElement('style'); st.id = 'celesta-style';
    st.textContent = `
.celesta-kb { position: relative; height: 190px; user-select: none; -webkit-user-select: none; touch-action: none; cursor: pointer; margin: 0 auto; }
.celesta-w { position: absolute; top: 0; height: 100%; box-sizing: border-box; background: linear-gradient(#fbf8ee, #e6e0cc); border: 1px solid #7d7762; border-radius: 0 0 7px 7px; color: #26261f; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px; font-size: .74rem; font-weight: 700; z-index: 1; }
.celesta-lbl { pointer-events: none; text-align: center; line-height: 1.1; }
.celesta-lbl small { font-weight: 600; opacity: .65; display: block; }
.celesta-nolbl .celesta-lbl { visibility: hidden; }
.celesta-b { position: absolute; top: 0; height: 62%; box-sizing: border-box; background: linear-gradient(#41453f, #0d100e); border-radius: 0 0 5px 5px; box-shadow: 0 3px 4px rgba(0,0,0,.5); z-index: 2; }
.celesta-w.celesta-on, .celesta-w.celesta-ok { background: linear-gradient(#ffe9b0, #e0a443); }
.celesta-b.celesta-on, .celesta-b.celesta-ok { background: linear-gradient(#c98a22, #7a4d0c); }
.celesta-w.celesta-no { background: linear-gradient(#ffd0c8, #ef7d70); }
.celesta-b.celesta-no { background: linear-gradient(#ef7d70, #8a2f24); }
.celesta-lit { box-shadow: inset 0 0 0 3px #e0a443, 0 0 14px 2px rgba(224,164,67,.8); }
.celesta-title { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 10px; font-family: var(--font-display); font-size: 1.1rem; }
.celesta-tag { font: 600 .74rem var(--font-body); color: #9fb3ab; }
.celesta-msg { min-height: 1.5em; font-size: .95rem; }
.celesta-prompt { font: 800 1.35rem var(--font-display); color: #e0a443; min-height: 1.7em; }
.celesta-score { font-weight: 600; font-size: .9rem; color: #c7d5cf; }
.celesta-big { min-height: 48px; min-width: 96px; }
.celesta-strip { display: flex; flex-wrap: wrap; gap: 3px; }
.celesta-cell { display: flex; flex-direction: column; align-items: center; min-width: 30px; padding: 3px 5px; border-radius: 6px; border: 2px solid transparent; background: rgba(255,255,255,.06); }
.celesta-cell b { font-size: .88rem; }
.celesta-cell small { font-size: .62rem; color: #9fb3ab; }
.celesta-cell.celesta-cur { background: rgba(224,164,67,.28); border-color: #e0a443; }
.celesta-check { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; font-weight: 600; font-size: .9rem; cursor: pointer; }
.celesta-check input[type=checkbox] { width: 18px; height: 18px; accent-color: #e0a443; }
.celesta-check input[type=range] { width: 130px; accent-color: #e0a443; }
.celesta-sep { width: 1px; height: 28px; background: #33443f; }
.celesta-tbl { width: 100%; border-collapse: collapse; font-size: .9rem; display: block; overflow-x: auto; }
.celesta-tbl th, .celesta-tbl td { text-align: left; padding: 6px 10px; border-bottom: 1px solid var(--line); white-space: nowrap; }
.celesta-tbl th { color: var(--muted); font-weight: 700; }
`;
    document.head.append(st);
  }

  S.register({
    id: 'celesta', name: 'Celestă', family: 'Clape',
    tagline: 'clape care lovesc lamele de metal: sunet de clopoțel și de cutie muzicală',
    intro: 'Celesta se cântă ca un pian mic, dar sună cu o octavă mai sus decât este scrisă, în clinchete limpezi. Începe cu clapele, apoi pedala și primele melodii.',
    lessons: LESSONS,
    tabs: [
      { id: 'canta', label: 'Cântă', render: playTab },
      { id: 'antrenament', label: 'Antrenament', render: trainTab },
      { id: 'piese', label: 'Piese', render: piecesTab },
      { id: 'referinte', label: 'Referințe', render: refTab },
    ],
  });
})();
