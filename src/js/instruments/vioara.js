/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — modulul VIOARĂ. Acordaj Sol-Re-La-Mi (G3 D4 A4 E5), poziția I. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio;

  /* ---------- date muzicale ---------- */
  // names[n] = [nume românesc, literă] pentru n semitonuri deasupra corzii libere (0..8)
  const STR = [
    { id: 'G', ro: 'Sol', open: 55, w: 4.5, col: '#e0a443', names: [['Sol', 'G'], ['La♭', 'A♭'], ['La', 'A'], ['Si♭', 'B♭'], ['Si', 'B'], ['Do', 'C'], ['Do♯', 'C♯'], ['Re', 'D'], ['Mi♭', 'E♭']] },
    { id: 'D', ro: 'Re', open: 62, w: 3.5, col: '#e0a443', names: [['Re', 'D'], ['Mi♭', 'E♭'], ['Mi', 'E'], ['Fa', 'F'], ['Fa♯', 'F♯'], ['Sol', 'G'], ['Sol♯', 'G♯'], ['La', 'A'], ['Si♭', 'B♭']] },
    { id: 'A', ro: 'La', open: 69, w: 2.5, col: '#d9e2dd', names: [['La', 'A'], ['Si♭', 'B♭'], ['Si', 'B'], ['Do', 'C'], ['Do♯', 'C♯'], ['Re', 'D'], ['Re♯', 'D♯'], ['Mi', 'E'], ['Fa', 'F']] },
    { id: 'E', ro: 'Mi', open: 76, w: 1.5, col: '#d9e2dd', names: [['Mi', 'E'], ['Fa', 'F'], ['Fa♯', 'F♯'], ['Sol', 'G'], ['Sol♯', 'G♯'], ['La', 'A'], ['La♯', 'A♯'], ['Si', 'B'], ['Do', 'C']] },
  ];
  const SIDX = { G: 0, D: 1, A: 2, E: 3 };
  const FING = ['0', '1', '1', '2', '2', '3', '3', '4', '4'];
  const FLAB = ['0', '1 jos', '1', '2 jos', '2 sus', '3', '3 sus', '4', '4 sus'];
  const FDESC = ['coardă liberă', 'degetul 1 coborât (lângă prăguș)', 'degetul 1', 'degetul 2 coborât (lipit de 1)', 'degetul 2 ridicat (lipit de 3)', 'degetul 3', 'degetul 3 ridicat', 'degetul 4', 'degetul 4 întins'];
  const PATTERN = [0, 2, 4, 5, 7]; // deget -> semitonuri, tiparul ton-ton-semiton-ton
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const rnd = (n) => Math.floor(Math.random() * n);

  const DOWN = '<svg class="vioara-bs" viewBox="0 0 12 12" role="img" aria-label="arcuș în jos"><path d="M2 11V2.5h8V11" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const UP = '<svg class="vioara-bs" viewBox="0 0 12 12" role="img" aria-label="arcuș în sus"><path d="M2 1.5l4 9.5 4-9.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';

  /* ---------- sunet ---------- */
  function bow(f, o) {
    return A.tone(f, Object.assign({
      type: 'sawtooth', dur: null, gain: 0.16, attack: 0.07, release: 0.14,
      cutoff: Math.min(5200, Math.max(1900, f * 4.5)), q: 0.9,
      vibrato: { rate: 5.6, depth: 11, delay: 0.3 },
    }, o || {}));
  }
  const pizz = (f, o) => A.pluck(f, Object.assign({ dur: 1.1, gain: 0.6, bright: 0.45 }, o || {}));

  /* Redă o listă de note [{m (midi|null), b (bătăi), leg (legată de precedenta), pizz}] */
  let activePlayer = null;
  function makePlayer() {
    let timers = [], cur = null, last = null, end = null;
    const P = {
      playing: false,
      stop() {
        timers.forEach(clearTimeout); timers = [];
        if (cur) { try { cur.setGain(0); } catch (e) {} cur = null; }
        if (last) { const p = last; last = null; setTimeout(() => { try { p.setGain(0); } catch (e) {} }, 170); }
        if (P.playing) { P.playing = false; if (end) end(); }
      },
      play(notes, o) {
        if (activePlayer && activePlayer !== P) activePlayer.stop();
        P.stop(); activePlayer = P;
        const spb = 60 / o.bpm, times = [];
        let t = A.now() + 0.12, i = 0;
        notes.forEach((n) => { times.push(t); t += n.b * spb; });
        P.playing = true; end = o.onEnd; S.onLeave(P.stop);
        const step = () => {
          if (!P.playing) return;
          if (i >= notes.length) { timers.push(setTimeout(P.stop, Math.max(0, (t - A.now()) * 1000))); return; }
          const n = notes[i], T = times[i], idx = i;
          let mine = null;
          if (n.m != null && !n.leg) {
            if (n.pizz) pizz(hz(n.m), { when: T });
            else {
              let d = n.b;
              for (let j = i + 1; j < notes.length && notes[j].leg; j++) d += notes[j].b;
              mine = last = bow(hz(n.m), { when: T, dur: Math.max(0.08, d * spb * 0.96 - 0.04), release: 0.09 });
            }
          }
          timers.push(setTimeout(() => {
            if (!P.playing) return;
            if (mine) cur = mine;
            if (n.leg && cur && n.m != null) cur.setFreq(hz(n.m), 0.012);
            if (o.onNote) o.onNote(idx, n);
          }, Math.max(0, (T - A.now()) * 1000)));
          i++;
          const nextT = i < notes.length ? times[i] : t;
          timers.push(setTimeout(step, Math.max(0, (nextT - A.now() - 0.09) * 1000)));
        };
        step();
      },
    };
    return P;
  }

  /* ține apăsat = sună; start() întoarce {stop} sau null */
  function holdable(el, start) {
    let hnd = null;
    const off = () => { if (hnd) { try { hnd.stop(); } catch (e) {} hnd = null; } el.classList.remove('is-on'); };
    const on = () => { off(); hnd = start(); el.classList.add('is-on'); };
    el.addEventListener('pointerdown', (e) => { if (e.button) return; on(); try { el.setPointerCapture(e.pointerId); } catch (err) {} });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((ev) => el.addEventListener(ev, off));
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); on(); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') off(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    S.onLeave(off);
    return el;
  }

  /* ---------- CSS ---------- */
  if (!document.getElementById('vioara-css')) {
    const st = document.createElement('style'); st.id = 'vioara-css';
    st.textContent = `
.vioara-bs{width:.85em;height:.85em;vertical-align:-.05em;display:inline-block}
.vioara-ng{display:grid;gap:6px 4px;align-items:center;justify-items:center;position:relative;max-width:460px;width:100%;margin:0 auto}
.vioara-ng-h{font:700 .82rem var(--font-body);color:#9db0aa;text-align:center;line-height:1.15;padding-bottom:4px}
.vioara-ng-h b{display:block;font:800 1.05rem var(--font-display);color:#e9efe9}
.vioara-ng-l{font-size:.74rem;font-weight:700;color:#9db0aa;white-space:nowrap;justify-self:end;padding-right:4px}
.vioara-ng-c{position:relative;width:100%;display:grid;place-items:center;min-height:50px}
.vioara-ng-c::before{content:"";position:absolute;top:-4px;bottom:-4px;left:50%;width:var(--w,2px);margin-left:calc(var(--w,2px)/-2);background:var(--c,#d9e2dd);opacity:.55;border-radius:2px}
.vioara-ng-nut{grid-column:2/-1;height:5px;width:100%;background:#e9e2cf;border-radius:2px;opacity:.85}
.vioara-cell{position:relative;width:48px;height:48px;border-radius:50%;border:1.5px solid #4a5f59;background:#1d2b28;color:#e9efe9;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;padding:0;font:700 .86rem var(--font-body);touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:transform .08s,background .12s,opacity .15s}
.vioara-cell small{font-size:.66rem;font-weight:600;color:#9db0aa;margin-top:3px}
.vioara-cell.open{border-style:dashed}
.vioara-cell:hover{border-color:#e9efe9}
.vioara-cell.is-on,.vioara-cell.mark{background:#e0a443;border-color:#e0a443;color:#14201e;transform:scale(1.08)}
.vioara-cell.is-on small,.vioara-cell.mark small{color:#3a2e17}
.vioara-cell.dim{opacity:.28}
.vioara-cell.in{border-color:#e0a443;box-shadow:0 0 0 2px rgba(224,164,67,.25)}
.vioara-grifwrap{display:flex;gap:20px;flex-wrap:wrap;align-items:flex-start}
.vioara-grif{position:relative;flex:1 1 300px;max-width:440px;min-width:260px;margin:0 auto;background:linear-gradient(90deg,#0d1211,#1a1513 12%,#221a16 50%,#1a1513 88%,#0d1211);border-radius:10px 10px 18px 18px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;overflow:hidden;border:1px solid #33443f}
.vioara-grif-top{position:absolute;left:0;right:0;top:0;background:#2a2320;border-bottom:6px solid #e9e2cf}
.vioara-grif-name{position:absolute;top:8px;transform:translateX(-50%);text-align:center;font:800 1rem var(--font-display);color:#e9efe9;line-height:1.1;pointer-events:none}
.vioara-grif-name small{display:block;font:600 .68rem var(--font-body);color:#9db0aa}
.vioara-grif-s{position:absolute;top:0;bottom:0;border-radius:2px;pointer-events:none;transform:translateX(-50%)}
.vioara-grif-s.vib{animation:vioara-vib .09s linear infinite}
@keyframes vioara-vib{0%{transform:translateX(calc(-50% - 1.2px))}50%{transform:translateX(calc(-50% + 1.2px))}100%{transform:translateX(calc(-50% - 1.2px))}}
.vioara-tape{position:absolute;left:38px;right:0;height:0;pointer-events:none}
.vioara-tape.main{border-top:5px solid rgba(224,164,67,.78)}
.vioara-tape.low{border-top:2px dashed rgba(217,226,221,.3)}
.vioara-tape-l{position:absolute;left:0;width:36px;text-align:right;transform:translateY(-50%);font:700 .7rem var(--font-body);color:#9db0aa;pointer-events:none;white-space:nowrap}
.vioara-tape-l.main{color:#e0a443;font-size:.95rem}
.vioara-dot{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#e0a443;box-shadow:0 0 0 5px rgba(224,164,67,.28);pointer-events:none}
.vioara-read{flex:1 1 220px;display:flex;flex-direction:column;gap:12px;min-width:0}
.vioara-big{font:800 2.6rem/1 var(--font-display);color:#e9efe9;min-height:1em}
.vioara-big small{font:600 1rem var(--font-body);color:#9db0aa;margin-left:8px}
.vioara-meter{position:relative;height:14px;border-radius:7px;background:#1d2b28;border:1px solid #33443f}
.vioara-meter::before{content:"";position:absolute;left:50%;top:-4px;bottom:-4px;width:2px;background:#9db0aa}
.vioara-meter i{position:absolute;top:1px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#e0a443;left:50%;transition:left .05s}
.vioara-meter i.ok{background:#5fc391}
.vioara-keys{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:.8rem;color:#9db0aa;align-items:center}
.vioara-keys kbd{background:#1d2b28;border-color:#33443f;color:#e9efe9}
.vioara-track{position:relative;padding:26px 0 30px}
.vioara-track input[type=range]{width:100%;margin:0;height:40px;display:block;position:relative;z-index:2;background:transparent}
.vioara-track-line{position:absolute;left:10px;right:10px;top:45px;height:3px;background:#d9e2dd;opacity:.5;border-radius:2px}
.vioara-tick{position:absolute;top:30px;height:32px;width:0;border-left:2px dashed rgba(217,226,221,.3);pointer-events:none}
.vioara-tick.main{border-left:4px solid rgba(224,164,67,.7);margin-left:-1px}
.vioara-tick span{position:absolute;top:-20px;left:-10px;width:20px;text-align:center;font:700 .78rem var(--font-body);color:#e0a443}
.vioara-target{position:absolute;top:26px;height:40px;width:0;border-left:3px solid #5fc391;pointer-events:none;z-index:3}
.vioara-target span{position:absolute;bottom:-22px;left:-30px;width:60px;text-align:center;font:700 .74rem var(--font-body);color:#5fc391}
.vioara-res{font-weight:700;min-height:1.5em}
.vioara-res.ok{color:#5fc391}.vioara-res.mid{color:#e0a443}.vioara-res.no{color:#ef9a8f}
.vioara-stats{display:flex;gap:18px;flex-wrap:wrap;font-size:.86rem;color:#9db0aa}
.vioara-stats b{color:#e9efe9;font-variant-numeric:tabular-nums}
.vioara-sheet{display:flex;flex-direction:column;gap:10px}
.vioara-line{display:flex;flex-wrap:wrap;gap:3px;padding-bottom:8px;border-bottom:1px dashed var(--line)}
.vioara-line:last-child{border-bottom:0;padding-bottom:0}
.vioara-nc{flex:0 0 auto;min-width:35px;padding:4px 2px 5px;border:1.5px solid var(--line);border-radius:8px;background:var(--surface);display:flex;flex-direction:column;align-items:center;gap:2px;line-height:1.1;transition:background .08s,transform .08s}
.vioara-nc.w15{min-width:52px}.vioara-nc.w2{min-width:66px}.vioara-nc.w05{min-width:32px}
.vioara-nc .bw{height:14px;color:var(--brass);font-weight:800;font-size:.8rem}
.vioara-nc .nm{font-weight:700;font-size:.86rem}
.vioara-nc .fg{width:20px;height:20px;border-radius:50%;background:var(--ink);color:var(--surface);font:700 .74rem var(--font-body);display:grid;place-items:center}
.vioara-nc .fg.o{background:none;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
.vioara-nc .sn{font-size:.64rem;color:var(--muted);font-weight:600}
.vioara-nc.cur{background:var(--brass-soft);border-color:var(--brass);transform:translateY(-2px)}
.vioara-nc.leg{border-left-style:dashed;margin-left:-3px}
.vioara-two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:860px){.vioara-two{grid-template-columns:minmax(0,1fr)}}
.vioara-dia{width:100%;max-width:620px;display:block;margin:0 auto}
.vioara-dia .pt circle{fill:#14201e;stroke:#e9efe9;stroke-width:1}
.vioara-dia .pt text{fill:#e9efe9;font:700 8px var(--font-body);text-anchor:middle}
.vioara-dia .pt.hot circle{fill:#e0a443;stroke:#e0a443}
.vioara-dia .pt.hot text{fill:#14201e}
.vioara-dia .pt{cursor:pointer}
.vioara-legend{display:flex;flex-wrap:wrap;gap:6px}
.vioara-legend .btn{min-height:36px;padding:4px 10px;font-size:.84rem}
.vioara-legend .btn b{color:#e0a443;margin-right:5px}
.vioara-staff{display:block;height:170px;max-width:none}
.vioara-staff .ln{stroke:var(--ink);stroke-width:1}
.vioara-staff .nt{cursor:pointer}
.vioara-staff .nt ellipse,.vioara-staff .nt .stem{fill:var(--ink);stroke:var(--ink)}
.vioara-staff .nt text{fill:var(--ink);font:600 12px var(--font-body);text-anchor:middle}
.vioara-staff .nt text.f{fill:var(--muted);font-size:11px}
.vioara-staff .nt.hot ellipse,.vioara-staff .nt.hot .stem{fill:var(--brass);stroke:var(--brass)}
.vioara-staff .nt.hot text{fill:var(--brass)}
.vioara-staff .clef{fill:none;stroke:var(--ink);stroke-width:2.4;stroke-linecap:round}
.vioara-check{display:flex;flex-direction:column;gap:6px}
.vioara-check label{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);cursor:pointer;min-height:40px}
.vioara-check input{margin-top:4px;accent-color:var(--brass);width:18px;height:18px;flex:none}
.vioara-bowanim{position:relative;height:26px;overflow:hidden}
.vioara-bowanim i{position:absolute;top:10px;left:0;width:70%;height:5px;border-radius:3px;background:linear-gradient(90deg,#3a2414 0 9%,#b98a56 9% 100%);transition:left .6s ease-in-out}
.vioara-bowanim.up i{left:30%}
.vioara-seg{display:inline-flex;align-self:flex-start;max-width:100%;border:1px solid var(--stage-line);border-radius:8px;overflow:hidden}
.vioara-seg .btn{border:0;border-radius:0}
.vioara-seg .btn+.btn{border-left:1px solid var(--stage-line)}
`;
    document.head.append(st);
  }

  /* ---------- componente ---------- */
  const seg = (opts, cur, onPick, label) => {
    const box = h('div.vioara-seg', { role: 'group', 'aria-label': label });
    opts.forEach(([v, t]) => box.append(h('button.btn', { type: 'button', 'aria-pressed': String(v === cur), onclick: (e) => { [...box.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); onPick(v); } }, t)));
    return box;
  };
  function tempoCtl(bpm, min, max) {
    const lab = h('span.num.small', bpm + ' BPM');
    const r = h('input', { type: 'range', min: min || 40, max: max || 160, step: 2, 'aria-label': 'Tempo', style: { width: '130px' } });
    r.value = bpm;
    const c = { bpm, el: h('label.row', { style: { gap: '8px', alignItems: 'center' } }, h('span.small', 'Tempo'), r, lab) };
    r.addEventListener('input', () => { c.bpm = +r.value; lab.textContent = c.bpm + ' BPM'; });
    return c;
  }

  /* Grilă de note (hartă de digitație) – celulele se țin apăsat ca să sune. */
  function noteGrid(o) {
    const strings = o.strings || [0, 1, 2, 3], semis = o.semis || PATTERN;
    const amb = semis.some((n) => n > 0 && semis.includes(n + 1) && FING[n] === FING[n + 1]) || semis.includes(1) || semis.includes(6);
    const el = h('div.vioara-ng', { style: { gridTemplateColumns: 'auto repeat(' + strings.length + ', minmax(50px, 1fr))' } });
    const cells = {};
    el.append(h('span'));
    strings.forEach((s) => el.append(h('div.vioara-ng-h', 'coarda', h('b', STR[s].ro + ' (' + STR[s].id + ')'))));
    semis.forEach((n) => {
      el.append(h('span.vioara-ng-l', n === 0 ? 'liberă' : (amb ? FLAB[n] : 'deget ' + FING[n])));
      strings.forEach((s) => {
        const nm = STR[s].names[n];
        const b = h('button.vioara-cell' + (n === 0 ? '.open' : ''), { type: 'button', 'aria-label': nm[0] + ' (' + nm[1] + '), coarda ' + STR[s].ro + ', ' + FDESC[n] }, nm[0], h('small', nm[1]));
        holdable(b, () => { if (o.onPlay) o.onPlay(s, n); return o.pizz && o.pizz() ? (pizz(hz(STR[s].open + n)), null) : bow(hz(STR[s].open + n)); });
        cells[s + ':' + n] = b;
        el.append(h('div.vioara-ng-c', { style: { '--w': STR[s].w + 'px', '--c': STR[s].col } }, b));
      });
      if (n === 0) el.append(h('span'), h('div.vioara-ng-nut', { title: 'prăguș' }));
    });
    let marked = null;
    return {
      el,
      mark(s, n) { if (marked) marked.classList.remove('mark'); marked = cells[s + ':' + n] || null; if (marked) marked.classList.add('mark'); },
      filter(keys) { Object.keys(cells).forEach((k) => { cells[k].classList.toggle('dim', !!keys && !keys.includes(k)); cells[k].classList.toggle('in', !!keys && keys.includes(k)); }); },
    };
  }

  /* „A0 A1 E2:2 D3_ -:1”  → note. Sufixe: l = deget coborât, h = ridicat, _ = legat de nota precedentă, :n = bătăi */
  function parse(line, isPizz) {
    return line.trim().split(/\s+/).map((tk) => {
      const m = /^([GDAE-])(\d?)([lh]?)(_?)(?::([\d.]+))?$/.exec(tk);
      if (!m) throw new Error('Notă greșită: ' + tk);
      const b = m[5] ? +m[5] : 1;
      if (m[1] === '-') return { m: null, b };
      const s = SIDX[m[1]], f = +m[2], n = PATTERN[f] + (m[3] === 'l' ? -1 : m[3] === 'h' ? 1 : 0);
      return { s, f, n, m: STR[s].open + n, b, leg: !!m[4], pizz: !!isPizz };
    });
  }

  /* Partitură simplă cu cartonașe: arcuș, notă, deget, coardă + redare. o: {lines, bpm, pizz, grid, note} */
  function sheet(o) {
    const lines = o.lines.map((l) => parse(l, o.pizz)), flat = [], cards = [];
    const box = h('div.vioara-sheet');
    let down = true;
    lines.forEach((ln) => {
      const row = h('div.vioara-line');
      ln.forEach((n) => {
        let c;
        if (n.m == null) c = h('div.vioara-nc', h('span.bw'), h('span.nm', 'pauză'));
        else {
          const nm = STR[n.s].names[n.n];
          let sym = '';
          if (o.pizz) sym = 'pizz';
          else if (n.leg) sym = '‿';
          else { sym = down ? DOWN : UP; down = !down; }
          c = h('div.vioara-nc' + (n.b >= 2 ? '.w2' : n.b > 1 ? '.w15' : n.b < 1 ? '.w05' : '') + (n.leg ? '.leg' : ''),
            h('span.bw', { html: sym }), h('span.nm', nm[0]), h('span.fg' + (n.n === 0 ? '.o' : ''), FING[n.n]), h('span.sn', STR[n.s].ro));
        }
        cards.push(c); flat.push(n); row.append(c);
      });
      box.append(row);
    });
    const used = [...new Set(flat.filter((n) => n.m != null).map((n) => n.s))].sort();
    const usedSemis = [...new Set(flat.filter((n) => n.m != null).map((n) => n.n).concat(o.semis || PATTERN.slice(0, 4)))].sort((a, b) => a - b);
    const grid = o.grid === false ? null : noteGrid({ strings: o.strings || used, semis: usedSemis });
    const P = makePlayer(), tempo = tempoCtl(o.bpm || 80, 40, 168);
    const clear = () => { cards.forEach((c) => c.classList.remove('cur')); if (grid) grid.mark(-1, -1); };
    const btn = h('button.btn.primary', { type: 'button', onclick: () => {
      if (P.playing) { P.stop(); return; }
      btn.textContent = 'Oprește';
      P.play(flat, { bpm: tempo.bpm, onNote: (i, n) => {
        cards.forEach((c, j) => c.classList.toggle('cur', j === i));
        if (grid) grid.mark(n.m == null ? -1 : n.s, n.n);
        if (window.innerWidth < 860 && o.follow) cards[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, onEnd: () => { btn.textContent = o.label || 'Ascultă'; clear(); } });
    } }, o.label || 'Ascultă');
    const head = h('div.row', { style: { alignItems: 'center', gap: '14px', flexWrap: 'wrap' } }, btn, tempo.el);
    const legend = h('p.small.muted', { html: o.pizz ? 'Cerc plin = deget apăsat, cerc gol = coardă liberă. Toate notele sunt ciupite (pizzicato).' : DOWN + ' arcuș în jos · ' + UP + ' arcuș în sus · ‿ nota se leagă în același arcuș · cerc gol = coardă liberă' });
    const left = h('div.card.col', { style: { gap: '12px' } }, o.title && h('h3', o.title), head, box, legend);
    if (!grid) { left.vioaraStop = P.stop; return left; }
    const two = h('div.vioara-two', left, h('div.stage', grid.el, h('p.muted.small', 'Nota care sună se aprinde pe grif. Poți și tu să ții apăsat pe o notă.')));
    two.vioaraStop = P.stop; return two;
  }

  /* ---------- diagrame ---------- */
  function diagram(el, svg, parts, title) {
    const info = h('p.small', { style: { minHeight: '3em' } }, 'Apasă pe un număr sau pe un nume ca să vezi la ce folosește.');
    const wrap = h('div', { html: svg });
    const legend = h('div.vioara-legend');
    const pick = (i) => {
      wrap.querySelectorAll('.pt').forEach((g) => g.classList.toggle('hot', +g.dataset.k === i));
      [...legend.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      info.replaceChildren(h('b', parts[i][0] + ': '), parts[i][1]);
    };
    parts.forEach((p, i) => legend.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(i) }, h('b', String(i + 1)), p[0])));
    wrap.querySelectorAll('.pt').forEach((g) => g.addEventListener('click', () => pick(+g.dataset.k)));
    el.append(h('div.stage', h('h3', title), wrap, legend, info));
  }
  const pt = (k, x, y) => `<g class="pt" data-k="${k}"><circle cx="${x}" cy="${y}" r="7.5"/><text x="${x}" y="${y + 2.8}">${k + 1}</text></g>`;
  const VIOLIN_SVG = `<svg class="vioara-dia" viewBox="0 0 364 140" role="img" aria-label="Schema unei viori, cu părțile numerotate">
<path d="M150 70C150 40 175 28 197 31c12 2 16 11 24 13 10 3 24 2 30-3 11-19 50-24 72-8 20 15 20 59 0 74-22 16-61 11-72-8-6-5-20-6-30-3-8 2-12 11-24 13-22 3-47-9-47-39Z" fill="#a8642a" stroke="#5e3514" stroke-width="2"/>
<path d="M259 44c-3 2-1 6 2 8s5 6 2 9M259 96c-3-2-1-6 2-8s5-6 2-9" fill="none" stroke="#2a1608" stroke-width="2.2" stroke-linecap="round"/>
<ellipse cx="316" cy="97" rx="19" ry="11" fill="#1c1410"/>
<rect x="32" y="63" width="30" height="14" rx="3" fill="#6d3f1b"/><circle cx="25" cy="70" r="9" fill="#6d3f1b" stroke="#5e3514"/><circle cx="25" cy="70" r="3.5" fill="none" stroke="#3a2010" stroke-width="1.5"/>
<path d="M38 63V52M50 63V52M44 77v11M56 77v11" stroke="#1c1410" stroke-width="4" stroke-linecap="round"/>
<rect x="62" y="64" width="90" height="12" fill="#6d3f1b"/>
<path d="M62 64.5h176v11H62z" fill="#1c1410"/>
<rect x="60" y="63" width="3" height="14" fill="#e9e2cf"/>
<path d="M296 61v18l38-5v-8z" fill="#1c1410"/>
<g stroke="#e6e0cf" stroke-width=".8"><path d="M40 66 298 64M46 68.6 298 68M42 71.4 298 72M48 74 298 76"/></g>
<rect x="270" y="50" width="3.5" height="40" rx="1" fill="#e4c890" stroke="#8a6a3a" stroke-width=".6"/>
<g fill="#cfd4d1"><circle cx="301" cy="64" r="1.8"/><circle cx="301" cy="68" r="1.8"/><circle cx="301" cy="72" r="1.8"/><circle cx="301" cy="76" r="1.8"/></g>
${pt(0, 14, 50)}${pt(1, 50, 100)}${pt(2, 68, 50)}${pt(3, 105, 90)}${pt(4, 130, 50)}${pt(5, 190, 92)}${pt(6, 250, 110)}${pt(7, 272, 38)}${pt(8, 350, 70)}${pt(9, 318, 99)}${pt(10, 300, 46)}${pt(11, 215, 56)}
</svg>`;
  const VIOLIN_PARTS = [
    ['Melc', 'capătul sculptat în spirală al viorii; este ornamental și îi dă instrumentului înfățișarea cunoscută.'],
    ['Cuie', 'cele patru chei de lemn pe care se înfășoară corzile. Cu ele faci acordarea „mare”; se împing ușor spre interior în timp ce le rotești, ca să nu alunece.'],
    ['Prăguș', 'pragul mic de la capătul limbii, pe care se sprijină corzile. De aici începe porțiunea care vibrează.'],
    ['Gât', 'partea pe care o cuprinde mâna stângă, între degetul mare și baza arătătorului, fără să o strângă.'],
    ['Limbă (tastieră)', 'placa neagră de abanos pe care apeși corzile. Nu are taste (bare) ca la chitară: locul exact al fiecărei note îl găsești cu auzul.'],
    ['Cutia de rezonanță', 'corpul viorii: fața din molid, spatele din paltin și eclisele (pereții laterali). Ea amplifică vibrația corzilor. Înăuntru, popicul leagă fața de spate.'],
    ['Efuri', 'cele două deschideri în formă de „f” prin care iese sunetul din cutie.'],
    ['Căluș', 'puntea subțire de paltin care ține corzile ridicate și duce vibrația lor la fața viorii. Nu e lipit: stă drept doar prin apăsarea corzilor.'],
    ['Cordar', 'piesa de care sunt prinse corzile la capătul de jos.'],
    ['Bărbie', 'suportul pe care se așază maxilarul (partea stângă), ca să ții vioara fără ajutorul mâinii.'],
    ['Acordoare fine', 'șuruburile mici de pe cordar, pentru reglajul fin al acordajului. La viorile de studiu există de obicei pe toate cele patru corzi.'],
    ['Corzi', 'patru corzi acordate din cvintă în cvintă: Sol (cea mai groasă), Re, La și Mi (cea mai subțire).'],
  ];
  const BOW_SVG = `<svg class="vioara-dia" viewBox="0 0 364 62" role="img" aria-label="Schema arcușului, cu părțile numerotate">
<path d="M22 26Q190 38 344 24" fill="none" stroke="#8a5a30" stroke-width="3.2" stroke-linecap="round"/>
<path d="M344 24l4 3-3 13h-5z" fill="#8a5a30"/>
<path d="M30 40H341" stroke="#efe9d8" stroke-width="2.4"/>
<rect x="26" y="27" width="24" height="15" rx="2" fill="#1c1410"/><circle cx="38" cy="34" r="2.6" fill="#e9e2cf"/>
<rect x="10" y="22.5" width="13" height="6" rx="2" fill="#cfd4d1"/>
<rect x="52" y="25" width="26" height="5" rx="2" fill="#cfd4d1" opacity=".75"/>
${pt(0, 12, 11)}${pt(1, 38, 53)}${pt(2, 66, 14)}${pt(3, 190, 20)}${pt(4, 190, 52)}${pt(5, 350, 12)}
</svg>`;
  const BOW_PARTS = [
    ['Șurub', 'prin rotire întinde sau slăbește părul. Înainte de cântat îl strângi până când între baghetă și păr, la mijloc, încape cam un creion; după cântat îl slăbești mereu.'],
    ['Talon (broască)', 'blocul de abanos de la capătul pe care îl ții în mână. „La talon” înseamnă partea arcușului de lângă mână.'],
    ['Înfășurătoare', 'porțiunea cu fir metalic și piele pe care se așază arătătorul și degetul mare.'],
    ['Baghetă', 'bățul arcușului, ușor curbat spre păr. Este elastic: curbura trebuie să rămână vizibilă și când părul e întins.'],
    ['Păr', 'fire din coadă de cal. Se freacă cu sacâz ca să „prindă” coarda; nu îl atinge cu degetele, pentru că grăsimea pielii îl face să alunece.'],
    ['Vârf', 'capătul opus talonului. La vârf arcușul este cel mai ușor, deci sunetul iese mai delicat.'],
  ];

  /* ---------- portativ ---------- */
  function staff(notes, onPick) {
    const X0 = 62, DX = 46, W = X0 + notes.length * DX + 10, y = (st) => 80 - (st - 30) * 5;
    let s = `<svg class="vioara-staff" viewBox="0 0 ${W} 170" width="${W}" role="img" aria-label="Portativ în cheia Sol">`;
    for (let i = 0; i < 5; i++) s += `<path class="ln" d="M4 ${40 + i * 10}H${W - 4}"/>`;
    s += '<path class="clef" d="M26 72c-4 0-6-3-6-6 0-4 3-7 7-7 6 0 10 5 10 10 0 7-6 11-12 11-8 0-14-6-14-14 0-9 7-15 13-21 6-6 9-12 9-19 0-5-1-9-4-9-4 0-6 8-5 16l6 50c1 7-2 11-7 11-3 0-6-2-6-5"/><circle cx="18.5" cy="103" r="3" fill="var(--ink)"/>';
    notes.forEach((n, i) => {
      const st = (Math.floor(n.m / 12) - 1) * 7 + 'CDEFGAB'.indexOf(n.nm[1][0]), cx = X0 + i * DX + 18, cy = y(st);
      s += `<g class="nt" data-i="${i}" tabindex="0" role="button" aria-label="${n.nm[0]}, coarda ${STR[n.s].ro}, ${FDESC[n.n]}"><rect x="${cx - 22}" y="0" width="44" height="170" fill="transparent" stroke="none"/>`;
      for (let l = 28; l >= st; l -= 2) s += `<path class="ln" d="M${cx - 11} ${y(l)}h22"/>`;
      for (let l = 40; l <= st; l += 2) s += `<path class="ln" d="M${cx - 11} ${y(l)}h22"/>`;
      if (n.nm[1].length > 1) s += `<text x="${cx - 14}" y="${cy + 4.5}" style="font-size:15px">${n.nm[1][1]}</text>`;
      s += `<ellipse cx="${cx}" cy="${cy}" rx="6.2" ry="4.4" transform="rotate(-20 ${cx} ${cy})"/>`;
      s += st < 34 ? `<path class="stem" d="M${cx + 5.6} ${cy - 1}v-29" stroke-width="1.4"/>` : `<path class="stem" d="M${cx - 5.6} ${cy + 1}v29" stroke-width="1.4"/>`;
      s += `<text x="${cx}" y="146">${n.nm[0]}</text><text class="f" x="${cx}" y="162">${n.n === 0 ? 'liberă' : 'deget ' + FING[n.n]}</text></g>`;
    });
    const wrap = h('div.scroll-x', { html: s + '</svg>' });
    wrap.querySelectorAll('.nt').forEach((g) => {
      const go = () => { wrap.querySelectorAll('.nt').forEach((x) => x.classList.toggle('hot', x === g)); onPick(notes[+g.dataset.i]); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    return wrap;
  }

  /* ---------- demo-uri pentru lecții ---------- */
  function demoParts(el) {
    diagram(el, VIOLIN_SVG, VIOLIN_PARTS, 'Vioara');
    diagram(el, BOW_SVG, BOW_PARTS, 'Arcușul');
  }
  function demoPosture(el) {
    const items = [
      'Stau drept, cu greutatea egală pe ambele picioare și umerii lăsați în jos.',
      'Vioara stă pe clavicula stângă, cu melcul spre stânga-față, aproape paralelă cu podeaua.',
      'Pot ține vioara doar cu capul și umărul câteva secunde, fără să strâng din maxilar.',
      'Încheietura mâinii stângi e dreaptă, nu lipită de gâtul viorii; degetul mare stă relaxat, în dreptul degetului 1.',
      'La arcuș: degetul mare e îndoit, degetul mic stă rotunjit deasupra baghetei, celelalte „atârnă” peste ea.',
      'Arcușul stă pe coardă la jumătatea distanței dintre căluș și limbă, paralel cu călușul.',
    ];
    const saved = S.store.get('vioara.postura', []);
    const count = h('b.num');
    const upd = () => { count.textContent = saved.filter(Boolean).length + ' din ' + items.length; };
    const box = h('div.vioara-check');
    items.forEach((t, i) => {
      const cb = h('input', { type: 'checkbox' }); cb.checked = !!saved[i];
      cb.addEventListener('change', () => { saved[i] = cb.checked; S.store.set('vioara.postura', saved); upd(); });
      box.append(h('label', cb, h('span', t)));
    });
    upd();
    el.append(h('div.card.col', { style: { gap: '12px' } }, h('h3', 'Verificare în oglindă'), h('p.muted.small', 'Bifează ce ai verificat înainte să începi să cânți. Bifat: ', count), box));
  }
  function demoTuning(el) {
    // tonuri de referință
    const refs = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
    const live = {};
    const stopAll = () => Object.keys(live).forEach((k) => { live[k].t.stop(); live[k].b.setAttribute('aria-pressed', 'false'); delete live[k]; });
    [2, 1, 0, 3].forEach((s) => {
      const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => {
        if (live[s]) { live[s].t.stop(); delete live[s]; b.setAttribute('aria-pressed', 'false'); return; }
        live[s] = { t: bow(hz(STR[s].open), { vibrato: null, gain: 0.12 }), b }; b.setAttribute('aria-pressed', 'true');
      } }, STR[s].ro + ' (' + STR[s].id + ') · ' + hz(STR[s].open).toFixed(1).replace('.', ',') + ' Hz');
      refs.append(b);
    });
    S.onLeave(stopAll);
    const fifths = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
    [[2, 1], [1, 0], [2, 3]].forEach(([a, b]) => fifths.append(holdable(h('button.btn', { type: 'button' }, STR[Math.min(a, b)].ro + ' + ' + STR[Math.max(a, b)].ro), () => {
      const t1 = bow(hz(STR[a].open), { vibrato: null, gain: 0.11 }), t2 = bow(hz(STR[b].open), { vibrato: null, gain: 0.11 });
      return { stop() { t1.stop(); t2.stop(); } };
    })));

    // exercițiu: acordează coarda
    let s = 2, off = 0, mine = null, ref = null;
    const range = h('input', { type: 'range', min: -60, max: 60, step: 1, 'aria-label': 'Rotește cuiul: mai jos sau mai sus' });
    const res = h('p.vioara-res', { 'aria-live': 'polite' });
    const cur = () => hz(STR[s].open) * Math.pow(2, (off + +range.value) / 1200);
    const bRef = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (ref) { ref.stop(); ref = null; } else ref = A.tone(hz(STR[s].open), { type: 'triangle', dur: null, gain: 0.14, attack: 0.03 }); bRef.setAttribute('aria-pressed', String(!!ref)); } }, 'Ton de referință');
    const bMine = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (mine) { mine.stop(); mine = null; } else mine = bow(cur(), { vibrato: null, gain: 0.12 }); bMine.setAttribute('aria-pressed', String(!!mine)); } }, 'Coarda mea');
    const silence = () => { if (ref) ref.stop(); if (mine) mine.stop(); ref = mine = null; bRef.setAttribute('aria-pressed', 'false'); bMine.setAttribute('aria-pressed', 'false'); };
    const fresh = () => { silence(); off = (rnd(2) ? 1 : -1) * (15 + rnd(26)); range.value = 0; res.textContent = ''; res.className = 'vioara-res'; };
    range.addEventListener('input', () => { if (mine) mine.setFreq(cur(), 0.02); });
    const pickS = seg([[2, 'La'], [1, 'Re'], [0, 'Sol'], [3, 'Mi']], 2, (v) => { s = v; fresh(); }, 'Coarda de acordat');
    S.onLeave(silence);
    fresh();
    el.append(
      h('div.stage', h('h3', 'Tonuri de referință'), h('p.muted.small', 'Apasă ca să pornești sau să oprești sunetul. Ordinea obișnuită: întâi La, apoi Re, Sol și la urmă Mi.'), refs,
        h('h3', { style: { marginTop: '8px' } }, 'Cum sună o cvintă curată'), h('p.muted.small', 'Ține apăsat: două corzi vecine cântate împreună. Când sunt acordate, sunetul e limpede și „gol”, fără bătăi.'), fifths),
      h('div.stage', h('h3', 'Exercițiu: acordează coarda'),
        h('p.muted.small', 'Coarda ta e dezacordată. Pornește ambele sunete, apoi mișcă încet cursorul („cuiul”) până când bătăile – acel „uau-uau” – se răresc și dispar.'),
        pickS, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, bRef, bMine),
        h('label.field', 'Cuiul: mai jos ← → mai sus', range),
        h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
          h('button.btn.primary', { type: 'button', onclick: () => {
            const d = off + +range.value, a = Math.abs(d);
            res.className = 'vioara-res ' + (a <= 4 ? 'ok' : a <= 12 ? 'mid' : 'no');
            res.textContent = (a <= 4 ? 'Acordat! ' : a <= 12 ? 'Aproape. ' : 'Încă se aude fals. ') + 'Abatere: ' + (d > 0 ? '+' : d < 0 ? '−' : '') + a + ' cenți' + (a > 4 ? (d > 0 ? ' (prea sus).' : ' (prea jos).') : '.');
          } }, 'Verifică'),
          h('button.btn', { type: 'button', onclick: fresh }, 'Dezacordează din nou')), res));
  }
  function demoOpen(el) {
    const anim = h('div.vioara-bowanim', h('i'));
    const lab = h('p.small', { html: 'Ține apăsat pe o coardă. La fiecare notă nouă arcușul schimbă direcția.' });
    let down = false;
    const row = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
    STR.forEach((st) => row.append(holdable(h('button.btn', { type: 'button', style: { flex: '1 1 70px', minHeight: '64px', flexDirection: 'column' } }, h('b', st.ro), h('span.small.muted', ' ' + st.id + (st.id === 'G' ? '3' : st.id === 'E' ? '5' : '4'))), () => {
      down = !down; anim.classList.toggle('up', !down);
      lab.innerHTML = (down ? DOWN + ' <b>în jos</b>: de la talon spre vârf' : UP + ' <b>în sus</b>: de la vârf spre talon') + ' · coarda ' + st.ro;
      return bow(hz(st.open));
    })));
    el.append(h('div.stage', h('h3', 'Cele patru corzi libere'), row, anim, lab));
    el.append(sheet({ title: 'Exercițiu: patru arcușuri pe fiecare coardă', lines: ['G0 G0 G0 G0', 'D0 D0 D0 D0', 'A0 A0 A0 A0', 'E0 E0 E0 E0', 'G0:2 D0:2 A0:2 E0:2'], bpm: 72, semis: [0], grid: false }));
  }
  function demoPizz(el) {
    const row = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
    STR.forEach((st) => row.append(h('button.btn', { type: 'button', style: { flex: '1 1 70px', minHeight: '64px' }, onpointerdown: (e) => { e.preventDefault(); pizz(hz(st.open)); }, onkeydown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) pizz(hz(st.open)); } }, st.ro + ' (' + st.id + ')')));
    el.append(h('div.stage', h('h3', 'Ciupește corzile'), h('p.muted.small', 'Atinge o coardă: sunetul e scurt și rotund, ca o picătură.'), row));
    el.append(sheet({ title: 'Exercițiu pizzicato: urcă și coboară', lines: ['G0 G0 D0 D0 A0 A0 E0:2', 'E0 E0 A0 A0 D0 D0 G0:2', 'G0 D0 A0 E0 A0 D0 G0:2'], bpm: 84, pizz: true, grid: false }));
  }
  const fingerDemo = (semis, lines, title, extra) => (el) => {
    const g = noteGrid({ strings: [1, 2], semis });
    el.append(h('div.stage', h('h3', 'Încearcă pe grif'), h('p.muted.small', 'Ține apăsat pe o notă ca să o cânți cu arcușul. Ascultă distanța dintre note, nu doar locul degetului.'), g.el, extra && extra()));
    el.append(sheet({ title, lines, bpm: 76, grid: false }));
  };
  function octaveCheck() {
    const mk = (s, label) => holdable(h('button.btn', { type: 'button' }, label), () => {
      const a = bow(hz(STR[s].open + 5), { gain: 0.12, vibrato: null }), b = bow(hz(STR[s - 1].open), { gain: 0.12, vibrato: null });
      return { stop() { a.stop(); b.stop(); } };
    });
    return h('div.col', { style: { gap: '8px' } }, h('p.muted.small', 'Verificarea degetului 3: cântat împreună cu coarda liberă de dedesubt trebuie să sune o octavă curată.'),
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, mk(2, 'Re (deget 3 pe La) + coarda Re'), mk(1, 'Sol (deget 3 pe Re) + coarda Sol')));
  }
  function demoScales(el) {
    el.append(sheet({ title: 'Gama Re major – o octavă', lines: ['D0 D1 D2 D3 A0 A1 A2 A3:2', 'A3 A2 A1 A0 D3 D2 D1 D0:2'], bpm: 80, strings: [1, 2] }));
    el.append(sheet({ title: 'Gama La major – o octavă', lines: ['A0 A1 A2 A3 E0 E1 E2 E3:2', 'E3 E2 E1 E0 A3 A2 A1 A0:2'], bpm: 80, strings: [2, 3] }));
  }
  function demoLegato(el) {
    el.append(sheet({ title: 'Détaché: câte un arcuș pe fiecare notă', lines: ['D0 D1 D2 D3 A0 A1 A2 A3'], bpm: 72, grid: false }));
    el.append(sheet({ title: 'Legato: două note într-un arcuș', lines: ['D0 D1_ D2 D3_ A0 A1_ A2 A3_', 'A3 A2_ A1 A0_ D3 D2_ D1 D0_'], bpm: 72, grid: false }));
    el.append(sheet({ title: 'Legato: patru note într-un arcuș', lines: ['D0 D1_ D2_ D3_ A0 A1_ A2_ A3_:1', 'A3 A2_ A1_ A0_ D3 D2_ D1_ D0_'], bpm: 72, grid: false }));
    el.append(sheet({ title: 'Schimbarea corzilor: legănat între două corzi', lines: ['D0:2 A0_:2 D0:2 A0_:2', 'A0 E0_ A0 E0_ A0 E0_ A0:2', 'G0 D0 A0 E0 E0 A0 D0 G0'], bpm: 72, grid: false }));
  }
  function demoReading(el) {
    const info = h('p', { 'aria-live': 'polite', style: { minHeight: '1.6em' } }, 'Apasă pe o notă de pe portativ ca să o auzi.');
    const holder = h('div');
    const sets = [['Corzile libere', [[0, 0], [1, 0], [2, 0], [3, 0]]]];
    STR.forEach((st, s) => sets.push(['Coarda ' + st.ro, PATTERN.map((n) => [s, n])]));
    sets.push(['Re major', [[1, 0], [1, 2], [1, 4], [1, 5], [2, 0], [2, 2], [2, 4], [2, 5]]]);
    const show = (i) => {
      const notes = sets[i][1].map(([s, n]) => ({ s, n, m: STR[s].open + n, nm: STR[s].names[n] }));
      holder.replaceChildren(staff(notes, (n) => {
        bow(hz(n.m), { dur: 0.9 });
        info.replaceChildren(h('b', n.nm[0] + ' (' + n.nm[1] + ')'), ' — coarda ' + STR[n.s].ro + ', ' + FDESC[n.n] + '.');
      }));
    };
    const chips = h('div.row', { style: { gap: '6px', flexWrap: 'wrap' } });
    sets.forEach((st, i) => chips.append(h('button.btn', { type: 'button', 'aria-pressed': String(i === 0), onclick: (e) => { [...chips.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); show(i); } }, st[0])));
    show(0);
    el.append(h('div.card.col', { style: { gap: '12px' } }, h('h3', 'Notele viorii pe portativ'), chips, holder, info));
  }

  /* ---------- piese ---------- */
  const SONGS = [
    { id: 'twinkle', title: '„Ah! vous dirai-je, maman” (Twinkle, Twinkle)', sub: 'melodie franceză, sec. XVIII · La major · corzile La și Mi', bpm: 92,
      tip: 'Prima piesă a aproape oricărui violonist. Folosește doar tiparul de bază: degetele 1, 2 și 3 pe La, degetul 1 pe Mi. Păstrează degetul 3 pe coardă cât timp cânți Re-Re, apoi ridică pe rând.',
      lines: ['A0 A0 E0 E0 E1 E1 E0:2', 'A3 A3 A2 A2 A1 A1 A0:2', 'E0 E0 A3 A3 A2 A2 A1:2', 'E0 E0 A3 A3 A2 A2 A1:2', 'A0 A0 E0 E0 E1 E1 E0:2', 'A3 A3 A2 A2 A1 A1 A0:2'] },
    { id: 'oda', title: '„Odă bucuriei”', sub: 'L. van Beethoven, Simfonia a IX-a (1824) · Re major · corzile Re, La și Sol', bpm: 104,
      tip: 'Aproape totul stă pe coarda Re; La apare ca o coardă liberă, iar la sfârșitul frazei a treia cobori pe coarda Sol pentru La grav (degetul 1). În fraza a treia, perechile de optimi se cântă cu arcuș scurt.',
      lines: ['D2 D2 D3 A0 A0 D3 D2 D1 D0 D0 D1 D2 D2:1.5 D1:0.5 D1:2', 'D2 D2 D3 A0 A0 D3 D2 D1 D0 D0 D1 D2 D1:1.5 D0:0.5 D0:2', 'D1 D1 D2 D0 D1 D2:0.5 D3:0.5 D2 D0 D1 D2:0.5 D3:0.5 D2 D1 D0 D1 G1:2', 'D2 D2 D3 A0 A0 D3 D2 D1 D0 D0 D1 D2 D1:1.5 D0:0.5 D0:2'] },
    { id: 'jacques', title: '„Frère Jacques” (Frate Ioane)', sub: 'canon tradițional francez · Re major · corzile Re, La și Sol', bpm: 100,
      tip: 'Patru motive, fiecare repetat. La „Ding, dang, dong” (ultimul rând) treci de pe Re pe coarda Sol și înapoi: pregătește cotul drept din timp. Se poate cânta în canon, a doua voce intrând după primul rând.',
      lines: ['D0 D1 D2 D0 D0 D1 D2 D0', 'D2 D3 A0:2 D2 D3 A0:2', 'A0:0.5 A1:0.5 A0:0.5 D3:0.5 D2 D0 A0:0.5 A1:0.5 A0:0.5 D3:0.5 D2 D0', 'D0 G1 D0:2 D0 G1 D0:2'] },
  ];

  /* ---------- lecții ---------- */
  const lessons = [
    { id: 'parti', title: 'Părțile viorii și ale arcușului', level: 1, minutes: 6, demo: demoParts, html: `
<p>Vioara este cel mai mic și cel mai acut instrument din familia corzilor cu arcuș. Are patru corzi, acordate din cvintă în cvintă: <b>Sol (G)</b>, <b>Re (D)</b>, <b>La (A)</b> și <b>Mi (E)</b>, de la cea mai groasă la cea mai subțire.</p>
<p>Sunetul apare când părul arcușului, frecat cu sacâz, agață și eliberează coarda de sute de ori pe secundă. Călușul duce vibrația la cutia de rezonanță, care o amplifică.</p>
<p class="note">Spre deosebire de chitară, limba viorii <b>nu are taste</b>. Nimic nu îți arată unde e nota: degetul trebuie pus exact, iar singurul judecător este urechea. De aceea, în acest curs asculți mult.</p>
<p>Mai jos ai două scheme. Apasă pe fiecare parte ca să afli cum se numește și la ce folosește.</p>` },
    { id: 'tinere', title: 'Cum ții vioara și arcușul', level: 1, minutes: 8, demo: demoPosture, html: `
<h3>Vioara</h3>
<ul>
<li>Stai drept, în picioare sau pe marginea scaunului. Vioara se așază pe <b>clavicula stângă</b>, iar partea stângă a maxilarului se sprijină pe bărbie. O contrabărbie (pernă de umăr) umple spațiul dintre vioară și umăr.</li>
<li>Melcul arată spre stânga-față, iar vioara stă aproape paralelă cu podeaua. Nu o lăsa să „cadă” spre piept.</li>
<li>Mâna stângă nu ține vioara: gâtul se sprijină ușor între degetul mare și baza arătătorului. Încheietura rămâne dreaptă, în prelungirea antebrațului, iar cotul vine sub vioară.</li>
<li>Degetele se numără altfel decât la pian: <b>1 = arătător, 2 = mijlociu, 3 = inelar, 4 = degetul mic</b>. Degetul mare nu are număr; 0 înseamnă coardă liberă.</li>
</ul>
<h3>Arcușul</h3>
<ul>
<li>Degetul mare, <b>îndoit</b>, se sprijină cu vârful în locul unde talonul întâlnește bagheta.</li>
<li>Mijlociul și inelarul trec peste baghetă, în dreptul degetului mare. Arătătorul se așază puțin mai departe, pe înfășurătoare, și dă greutatea.</li>
<li>Degetul mic stă <b>rotunjit, cu vârful deasupra baghetei</b>: el echilibrează arcușul când cânți la talon.</li>
<li>Mâna e moale, ca și cum ai ține o pasăre mică: destul cât să nu zboare, fără să o strângi.</li>
</ul>
<p class="note">Exersează priza întâi pe un creion. Fă zilnic „ștergătorul de parbriz”: ții arcușul vertical și îl înclini încet stânga-dreapta, fără ca degetele să-și piardă forma.</p>` },
    { id: 'acordare', title: 'Acordarea: La, apoi cvinte', level: 1, minutes: 8, demo: demoTuning, html: `
<p>O vioară neacordată nu poate suna curat, oricât de bine ai pune degetele. Acordează la începutul fiecărei repetiții.</p>
<table><tr><th>Coarda</th><th>Nota</th><th>Frecvența</th></tr>
<tr><td>IV (cea mai groasă)</td><td>Sol (G3)</td><td>196,0 Hz</td></tr>
<tr><td>III</td><td>Re (D4)</td><td>293,7 Hz</td></tr>
<tr><td>II</td><td>La (A4)</td><td>440,0 Hz</td></tr>
<tr><td>I (cea mai subțire)</td><td>Mi (E5)</td><td>659,3 Hz</td></tr></table>
<ol>
<li>Începe cu <b>La</b>, după un ton de referință (diapazon, pian sau tonurile de mai jos).</li>
<li>Continuă cu Re, apoi Sol, apoi Mi. Între două corzi vecine este mereu o <b>cvintă perfectă</b> (7 semitonuri).</li>
<li>Pentru corecții mici folosește <b>acordoarele fine</b> de pe cordar. Cuiele se folosesc doar la abateri mari: rotești foarte puțin și împingi ușor cuiul spre interior.</li>
<li>Coboară întâi sub notă și <b>urcă</b> spre ea: coarda ține mai bine acordajul și riști mai puțin să o rupi (mai ales coarda Mi).</li>
</ol>
<p class="note">Două sunete aproape egale produc <b>bătăi</b>: un „uau-uau” care se rărește pe măsură ce te apropii și dispare când sunetele coincid. Violoniștii acordează ascultând bătăile, cântând două corzi vecine deodată.</p>` },
    { id: 'corzi-libere', title: 'Corzile libere și trăsătura de arcuș', level: 1, minutes: 10, demo: demoOpen, html: `
<p>Primele sunete se cântă pe corzi libere, ca să te ocupi doar de mâna dreaptă.</p>
<ul>
<li>${DOWN} <b>Arcuș în jos</b>: pornești de la talon și tragi spre vârf; brațul se deschide din cot.</li>
<li>${UP} <b>Arcuș în sus</b>: pornești de la vârf și împingi spre talon; brațul se închide.</li>
</ul>
<p>Trei lucruri hotărăsc sunetul:</p>
<ol>
<li><b>Locul de contact</b>: la jumătatea distanței dintre căluș și capătul limbii. Arcușul rămâne <b>paralel cu călușul</b> pe tot drumul.</li>
<li><b>Greutatea</b>: lași greutatea brațului să se sprijine pe coardă prin arătător. Prea puțină dă un sunet șuierat; prea multă, unul scârțâit.</li>
<li><b>Viteza</b>: egală de la un capăt la altul, ca să nu se umfle sunetul.</li>
</ol>
<p>Fiecare coardă are <b>înălțimea ei de cot</b>: pe Sol cotul drept e cel mai sus, pe Mi cel mai jos. Schimbi coarda mișcând tot brațul, nu doar încheietura.</p>
<p class="note">Numără „unu-doi” pe fiecare arcuș și folosește toată lungimea părului. Un sunet lung și liniștit pe coardă liberă e cel mai bun exercițiu de vioară care există.</p>` },
    { id: 'pizzicato', title: 'Pizzicato: corzile ciupite', level: 1, minutes: 5, demo: demoPizz, html: `
<p><b>Pizzicato</b> (prescurtat <i>pizz.</i>) înseamnă să ciupești coarda cu degetul în loc să o freci cu arcușul. Când trebuie să revii la arcuș, în partitură scrie <b>arco</b>.</p>
<ul>
<li>Sprijină vârful degetului mare drept de colțul limbii, pe partea corzii Mi.</li>
<li>Ciupește cu perna <b>arătătorului</b>, deasupra limbii, la câțiva centimetri de capătul ei – nu lângă căluș, unde sunetul e sec.</li>
<li>Trage coarda într-o parte (spre dreapta), nu în sus, ca să nu pocnească de limbă.</li>
</ul>
<p>Pizzicato e util la început din două motive: înveți numele și ordinea corzilor fără grija arcușului și poți verifica locul degetelor mâinii stângi cu un sunet scurt și clar.</p>` },
    { id: 'deget1', title: 'Primul deget pe La și pe Re', level: 1, minutes: 8,
      demo: fingerDemo([0, 2], ['A0 A0 A1 A1 A0 A1 A0:2', 'D0 D0 D1 D1 D0 D1 D0:2', 'D0 D1 A0 A1 A1 A0 D1 D0'], 'Exercițiu: coardă liberă și degetul 1'), html: `
<p>Mâna stângă stă în <b>poziția I</b>, adică lângă prăguș. Degetul 1 (arătătorul) se așază la un <b>ton întreg</b> deasupra corzii libere:</p>
<ul><li>pe coarda La: <b>Si (B)</b></li><li>pe coarda Re: <b>Mi (E)</b></li></ul>
<p>Pe o vioară întreagă (4/4), asta înseamnă cam 3,5 cm de la prăguș. Apasă cu <b>vârful</b> degetului, cu falanga rotunjită ca un ciocănel, atât cât coarda să atingă ferm limba.</p>
<p class="note">Mulți începători lipesc benzi subțiri pe limbă ca reper pentru degete. Ele ajută ochiul, dar nota bună o găsește <b>urechea</b>: un milimetru în plus sau în minus se aude. Cântă coarda liberă, cântă Si, cântă din nou coarda liberă și întreabă-te de fiecare dată dacă distanța sună ca începutul unei game.</p>` },
    { id: 'deget2', title: 'Al doilea deget: Do♯ și Fa♯', level: 1, minutes: 8,
      demo: fingerDemo([0, 2, 4], ['A2 A1 A0:2 A2 A1 A0:2', 'A0:0.5 A0:0.5 A0:0.5 A0:0.5 A1:0.5 A1:0.5 A1:0.5 A1:0.5 A2 A1 A0:2', 'D2 D1 D0:2 D2 D1 D0:2', 'D0:0.5 D0:0.5 D0:0.5 D0:0.5 D1:0.5 D1:0.5 D1:0.5 D1:0.5 D2 D1 D0:2'], 'Exercițiu: „Hot Cross Buns” pe La, apoi pe Re'), html: `
<p>Degetul 2 (mijlociul) vine la încă un <b>ton întreg</b> deasupra degetului 1 – deci între ele rămâne un spațiu de un deget:</p>
<ul><li>pe coarda La: <b>Do♯ (C♯)</b></li><li>pe coarda Re: <b>Fa♯ (F♯)</b></li></ul>
<p>Acesta se numește „degetul 2 ridicat” (sau „sus”). Mai târziu vei învăța și varianta coborâtă, lipită de degetul 1, care dă Do și Fa naturali.</p>
<p><b>Regula degetelor care rămân jos:</b> când pui degetul 2, degetul 1 rămâne pe coardă. Mâna capătă astfel o formă stabilă, iar la coborâre nota de dedesubt e deja pregătită.</p>
<p class="note">Cele trei note La – Si – Do♯ sunt începutul gamei La major: „do-re-mi”. Cântecul de mai jos folosește doar aceste trei sunete.</p>` },
    { id: 'deget3', title: 'Al treilea deget și tiparul ton-ton-semiton', level: 1, minutes: 9,
      demo: fingerDemo([0, 2, 4, 5], ['A0 A1 A2 A3 A3 A2 A1 A0', 'D0 D1 D2 D3 D3 D2 D1 D0', 'A0 A2 A1 A3 A2 A1 A0:2'], 'Exercițiu: patru note în sus și în jos', octaveCheck), html: `
<p>Degetul 3 (inelarul) se așază la doar un <b>semiton</b> deasupra degetului 2: cele două degete <b>se ating</b>.</p>
<ul><li>pe coarda La: <b>Re (D)</b></li><li>pe coarda Re: <b>Sol (G)</b></li></ul>
<p>Ai acum primul tipar de degete al viorii:</p>
<p style="text-align:center"><b>0 — ton — 1 — ton — 2 — semiton — 3</b></p>
<p>Același tipar, pe orice coardă, dă primele patru note ale unei game majore: Re-Mi-Fa♯-Sol pe Re, La-Si-Do♯-Re pe La.</p>
<h3>Cum verifici fără taste</h3>
<ul>
<li>Degetul 3 sună cu <b>o octavă mai sus</b> decât coarda liberă vecină, mai groasă: Re de pe coarda La este octava corzii Re. Când e pus exact, coarda liberă de alături începe să vibreze singură și vioara „sună plin”.</li>
<li>Degetul 4 (degetul mic), la un ton deasupra degetului 3, dă <b>aceeași notă</b> ca următoarea coardă liberă: pe Re → La, pe La → Mi.</li>
</ul>` },
    { id: 'game', title: 'Gamele Re major și La major', level: 2, minutes: 10, demo: demoScales, html: `
<p>O gamă majoră urmează schema <b>ton – ton – semiton – ton – ton – ton – semiton</b>. Pe vioară, asta înseamnă tiparul ton-ton-semiton cântat pe două corzi vecine:</p>
<table><tr><th>Gama</th><th>Coarda de jos (0 1 2 3)</th><th>Coarda de sus (0 1 2 3)</th><th>Diezi</th></tr>
<tr><td><b>Re major</b></td><td>Re – Mi – Fa♯ – Sol</td><td>La – Si – Do♯ – Re</td><td>Fa♯, Do♯</td></tr>
<tr><td><b>La major</b></td><td>La – Si – Do♯ – Re</td><td>Mi – Fa♯ – Sol♯ – La</td><td>Fa♯, Do♯, Sol♯</td></tr></table>
<p>Digitația e identică în ambele game: <b>0 1 2 3</b> pe o coardă, apoi <b>0 1 2 3</b> pe următoarea. Semitonurile sunt mereu între degetele <b>2 și 3</b>.</p>
<ul>
<li>La urcare, lasă degetele jos pe măsură ce le pui. La coborâre, pune degetul 3 și pregătește-le pe 2 și 1 în spatele lui.</li>
<li>Ultima notă (degetul 3 pe coarda de sus) trebuie să sune la octavă cu prima: verifică!</li>
<li>Începe rar, cu arcușuri întregi, cu o notă pe arcuș.</li>
</ul>` },
    { id: 'legato', title: 'Legato și schimbarea corzilor', level: 2, minutes: 10, demo: demoLegato, html: `
<p><b>Legato</b> înseamnă mai multe note cântate <b>în același arcuș</b>, fără întrerupere. În partitură apare ca un arc (legato) deasupra notelor. Opusul lui, o notă pe fiecare arcuș, se numește <b>détaché</b>.</p>
<ul>
<li>Împarte arcușul egal: la două note legate, prima primește prima jumătate, a doua restul.</li>
<li>Mâna dreaptă merge mai departe liniștită; doar degetele mâinii stângi schimbă nota, căzând precis și la timp.</li>
<li>Nu apăsa mai tare la schimbarea notei – arcușul nu trebuie să „afle” că s-a schimbat ceva.</li>
</ul>
<h3>Schimbarea corzilor</h3>
<p>Arcușul trece de pe o coardă pe alta prin <b>ridicarea sau coborârea cotului</b>, pe un arc de cerc în jurul călușului. Mișcarea începe puțin înaintea notei noi, ca schimbarea să fie rotundă, nu smucită.</p>
<p class="note">La legato peste două corzi, gândește-te la o mișcare de legănare: brațul se apropie de noua coardă încă din timpul notei vechi. La trecerea de pe degetul 3 pe coarda liberă de sus, ține degetul jos până când coarda nouă sună deja.</p>` },
    { id: 'citire', title: 'Citirea notelor în cheia Sol', level: 2, minutes: 9, demo: demoReading, html: `
<p>Muzica pentru vioară se scrie în <b>cheia Sol</b>. Cheia se încolăcește în jurul liniei a doua (de jos), care devine nota Sol; de acolo, notele urcă pe rând: linie, spațiu, linie, spațiu.</p>
<ul>
<li>Pe linii, de jos în sus: <b>Mi – Sol – Si – Re – Fa</b>.</li>
<li>În spații, de jos în sus: <b>Fa – La – Do – Mi</b>.</li>
</ul>
<p>Cele patru corzi libere sunt reperele tale:</p>
<ul>
<li><b>Sol</b> – sub portativ, sub a doua linie suplimentară (cea mai gravă notă a viorii);</li>
<li><b>Re</b> – imediat sub prima linie a portativului;</li>
<li><b>La</b> – în al doilea spațiu;</li>
<li><b>Mi</b> – în al patrulea spațiu (cel de sus).</li>
</ul>
<p>Între două corzi libere încap exact degetele 1, 2 și 3: fiecare pas pe portativ (de pe linie în spațiu sau invers) înseamnă <b>degetul următor</b>. Numerele scrise deasupra notelor sunt digitația, iar semnele ${DOWN} și ${UP} arată direcția arcușului.</p>
<p class="note">Diezii de la începutul portativului (armura) sunt valabili pentru toată piesa: în Re major, orice Fa și orice Do se cântă Fa♯ și Do♯ – adică degetul 2 „sus”.</p>` },
    { id: 'piesa', title: 'Prima piesă: „Ah! vous dirai-je, maman”', level: 2, minutes: 12,
      demo: (el) => { el.append(sheet({ title: 'La major · 4/4', lines: SONGS[0].lines, bpm: 84, follow: true })); }, html: `
<p>Melodia aceasta franceză din secolul al XVIII-lea, cunoscută și drept „Twinkle, Twinkle, Little Star”, a fost folosită de Mozart pentru celebrele sale variațiuni. O cântăm în <b>La major</b>, pe corzile La și Mi, cu tiparul învățat: 0 – 1 – 2 – 3.</p>
<ol>
<li><b>Întâi pizzicato</b>, spunând numele notelor: La La Mi Mi Fa♯ Fa♯ Mi…</li>
<li><b>Apoi cu arcușul</b>, rar. Arcușul alternează: prima notă în jos, a doua în sus. Notele lungi de la sfârșitul fiecărui rând primesc tot arcușul.</li>
<li>La „Re Re Do♯ Do♯ Si Si La” pornește cu toate cele trei degete așezate pe coarda La și ridică-le pe rând.</li>
<li>Trecerile La ↔ Mi sunt schimbări de coardă: pregătește cotul.</li>
</ol>
<p class="note">Fiecare rând are șapte note, deci rândurile încep pe rând cu arcușul în jos și în sus. E un exercițiu bun: nota trebuie să sune la fel de frumos în ambele direcții.</p>
<p>După ce iese curat, mergi la tabul <b>Piese</b>: te așteaptă „Odă bucuriei” și „Frère Jacques”.</p>` },
  ];

  /* ---------- tab: Cântă ---------- */
  function renderPlay(el) {
    let mode = S.store.get('vioara.mod', 'arco'), free = !!S.store.get('vioara.liber', false), vib = S.store.get('vioara.vib', true) !== false;
    const TOP = 56, H = 478, GUT = 38, MAXN = 8.4;
    const K = (H - TOP) / (1 - Math.pow(2, -MAXN / 12));
    const yOf = (n) => TOP + K * (1 - Math.pow(2, -n / 12));
    const nOf = (y) => -12 * Math.log2(1 - (y - TOP) / K);
    const xCss = (s) => 'calc(' + GUT + 'px + (100% - ' + GUT + 'px) * ' + ((s + 0.5) / 4) + ')';
    const board = h('div.vioara-grif', { style: { height: H + 'px' }, role: 'application', 'aria-label': 'Griful viorii, poziția I. Patru corzi: Sol, Re, La, Mi. Ține apăsat ca să cânți.' });
    board.append(h('div.vioara-grif-top', { style: { height: TOP + 'px' } }));
    const lines = STR.map((st, s) => {
      board.append(h('div.vioara-grif-name', { style: { left: xCss(s) } }, st.ro, h('small', st.id + (s === 0 ? '3' : s === 3 ? '5' : '4'))));
      const l = h('div.vioara-grif-s', { style: { left: xCss(s), width: st.w + 'px', background: st.col, top: TOP - 4 + 'px' } });
      board.append(l); return l;
    });
    for (let n = 1; n <= 8; n++) {
      const main = PATTERN.includes(n);
      board.append(h('div.vioara-tape' + (main ? '.main' : '.low'), { style: { top: yOf(n) - (main ? 2.5 : 1) + 'px' } }));
      board.append(h('span.vioara-tape-l' + (main ? '.main' : ''), { style: { top: yOf(n) + 'px' } }, main ? FING[n] : FLAB[n]));
    }
    const big = h('div.vioara-big', { 'aria-live': 'polite' }, '–');
    const sub = h('p.muted', 'Ține apăsat pe o coardă ca să cânți.');
    const dot = h('i'), meter = h('div.vioara-meter', { 'aria-hidden': 'true' }, dot);
    const cents = h('p.small.num.muted', '');
    const meterBox = h('div.col', { style: { gap: '6px' } }, h('span.small.muted', 'Intonație (−50 … +50 cenți față de nota cea mai apropiată)'), meter, cents);
    const bowLab = h('p.small', { html: '&nbsp;' });
    let down = false;
    const active = new Map();
    const show = (s, n) => {
      const near = Math.max(0, Math.min(8, Math.round(n))), c = Math.round((n - near) * 100), nm = STR[s].names[near];
      big.replaceChildren(nm[0], h('small', '(' + nm[1] + ')'));
      sub.textContent = 'Coarda ' + STR[s].ro + ' · ' + FDESC[near];
      dot.style.left = 50 + Math.max(-50, Math.min(50, c)) + '%'; dot.classList.toggle('ok', Math.abs(c) <= 5);
      cents.textContent = c === 0 ? 'exact pe notă' : (c > 0 ? '+' : '−') + Math.abs(c) + ' cenți (' + (c > 0 ? 'prea sus' : 'prea jos') + ')';
    };
    const place = (a) => { a.dot.style.left = xCss(a.s); a.dot.style.top = (a.n === 0 && a.y < TOP ? TOP / 2 + 6 : yOf(a.n)) + 'px'; };
    const sound = (a) => {
      const f = hz(STR[a.s].open + a.n);
      if (mode === 'pizz') { pizz(f); a.tone = null; bowLab.innerHTML = '<b>pizz.</b> – coardă ciupită'; }
      else { down = !down; a.tone = bow(f, { vibrato: vib ? { rate: 5.6, depth: 11, delay: 0.3 } : null }); bowLab.innerHTML = down ? DOWN + ' arcuș <b>în jos</b>' : UP + ' arcuș <b>în sus</b>'; }
      lines[a.s].classList.add('vib'); show(a.s, a.n); place(a);
    };
    const release = (id) => {
      const a = active.get(id); if (!a) return;
      if (a.tone) a.tone.stop();
      a.dot.remove(); active.delete(id);
      if (![...active.values()].some((x) => x.s === a.s)) lines[a.s].classList.remove('vib');
    };
    const begin = (id, s, n, y) => {
      release(id);
      const a = { s, n, y, tone: null, dot: h('div.vioara-dot') };
      board.append(a.dot); active.set(id, a); sound(a);
    };
    const locate = (e) => {
      const r = board.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const s = Math.max(0, Math.min(3, Math.floor((x - GUT) / ((r.width - GUT) / 4))));
      let n = y <= TOP ? 0 : Math.min(MAXN, nOf(Math.min(y, H - 1)));
      if (!free) n = Math.min(8, Math.round(n));
      return { s, n, y };
    };
    board.addEventListener('pointerdown', (e) => {
      if (e.button) return; e.preventDefault();
      try { board.setPointerCapture(e.pointerId); } catch (err) {}
      const p = locate(e); begin(e.pointerId, p.s, p.n, p.y);
    });
    board.addEventListener('pointermove', (e) => {
      const a = active.get(e.pointerId); if (!a) return;
      const p = locate(e);
      if (p.s !== a.s) { begin(e.pointerId, p.s, p.n, p.y); return; }
      if (p.n === a.n) return;
      a.n = p.n; a.y = p.y;
      if (a.tone) { a.tone.setFreq(hz(STR[a.s].open + a.n), free ? 0.008 : 0.012); show(a.s, a.n); place(a); }
      else if (!free) sound(a); else { show(a.s, a.n); place(a); }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => board.addEventListener(ev, (e) => release(e.pointerId)));
    board.addEventListener('contextmenu', (e) => e.preventDefault());

    const ROWS = ['zxcvb', 'asdfg', 'qwert', '12345'];
    const keyOf = (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : ''; for (let s = 0; s < 4; s++) { const f = ROWS[s].indexOf(k); if (k && f >= 0) return { s, f, k }; } return null; };
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = keyOf(e); if (!k) return;
      e.preventDefault(); begin('k' + k.k, k.s, PATTERN[k.f], k.f === 0 ? 0 : TOP + 1);
    };
    const ku = (e) => { const k = keyOf(e); if (k) release('k' + k.k); };
    const allOff = () => [...active.keys()].forEach(release);
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); window.addEventListener('blur', allOff);
    S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('blur', allOff); allOff(); });

    const vibBtn = h('button.btn', { type: 'button', 'aria-pressed': String(vib), onclick: () => { vib = !vib; vibBtn.setAttribute('aria-pressed', String(vib)); S.store.set('vioara.vib', vib); } }, 'Vibrato');
    const hint = h('p.muted.small');
    const setHint = () => { hint.textContent = free ? 'Alunecare liberă: griful se poartă ca o vioară adevărată – nota depinde exact de locul degetului. Alunecă în sus și în jos și urmărește acul de intonație.' : 'Pe benzi: orice atingere se fixează pe cea mai apropiată notă. Benzile groase sunt degetele 1, 2, 3 și 4 din tiparul de bază; liniile punctate sunt pozițiile coborâte sau ridicate.'; meterBox.style.display = free ? '' : 'none'; };
    setHint();
    const keys = h('div.vioara-keys');
    [['Mi', '1 2 3 4 5'], ['La', 'Q W E R T'], ['Re', 'A S D F G'], ['Sol', 'Z X C V B']].forEach(([n, ks]) => keys.append(h('span', 'coarda ' + n), h('span', ks.split(' ').map((k) => [h('kbd', k), ' ']))));
    el.append(h('div.stage',
      h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } },
        seg([['arco', 'Arco (arcuș)'], ['pizz', 'Pizzicato']], mode, (v) => { mode = v; S.store.set('vioara.mod', v); allOff(); }, 'Mod de cântat'),
        seg([[false, 'Pe benzi'], [true, 'Alunecare liberă']], free, (v) => { free = v; S.store.set('vioara.liber', v); setHint(); allOff(); }, 'Intonație'),
        vibBtn),
      h('div.vioara-grifwrap', board,
        h('div.vioara-read', big, sub, bowLab, meterBox, hint,
          h('div.col', { style: { gap: '6px' } }, h('span.small.muted', 'De la tastatură (de la coarda liberă la degetul 4):'), keys)))));
    el.append(h('div.card', h('p.small', { html: '<b>Cum citești griful:</b> îl vezi ca atunci când ții vioara în față, cu prăgușul sus. Atinge zona de sus pentru coarda liberă. Distanțele dintre benzi se micșorează spre căluș, exact ca pe o vioară adevărată: pe o vioară 4/4, degetul 1 stă la circa 3,5 cm de prăguș, iar degetul 3 la circa 8 cm.' })));
  }

  /* ---------- tab: Intonație ---------- */
  function renderEar(el) {
    /* joc 1: potrivește nota */
    const st = S.store.get('vioara.ureche', { n: 0, sum: 0, best: null });
    let s = 2, semi = 2, checked = false, tone = null, tmr = null, guides = false;
    const MAX = 900, range = h('input', { type: 'range', min: 0, max: MAX, step: 1, 'aria-label': 'Locul degetului pe coardă' });
    const pos = (c) => 'calc(10px + (100% - 20px) * ' + c / MAX + ')';
    const ticks = h('div', { style: { display: 'none' } });
    for (let c = 0; c <= 800; c += 100) { const main = PATTERN.includes(c / 100); ticks.append(h('i.vioara-tick' + (main ? '.main' : ''), { style: { left: pos(c) } }, main && h('span', FING[c / 100]))); }
    const target = h('i.vioara-target', { style: { display: 'none' } }, h('span', 'ținta'));
    const track = h('div.vioara-track', h('div.vioara-track-line'), ticks, target, range);
    const goal = h('p'), res = h('p.vioara-res', { 'aria-live': 'polite' }), stats = h('div.vioara-stats');
    const silence = () => { clearTimeout(tmr); if (tone) { tone.stop(); tone = null; } };
    const sound = (ms) => {
      const f = hz(STR[s].open + range.value / 100);
      if (!tone) tone = bow(f, { vibrato: null, gain: 0.15 }); else tone.setFreq(f, 0.01);
      clearTimeout(tmr); tmr = setTimeout(silence, ms || 1000);
    };
    const drawStats = () => stats.replaceChildren(h('span', 'Încercări: ', h('b', String(st.n))), h('span', 'Abatere medie: ', h('b', st.n ? Math.round(st.sum / st.n) + ' cenți' : '–')), h('span', 'Cea mai bună: ', h('b', st.best == null ? '–' : st.best + ' cenți')));
    const fresh = () => {
      silence(); checked = false; semi = 1 + rnd(7);
      let v; do { v = rnd(MAX + 1); } while (Math.abs(v - semi * 100) < 90);
      range.value = v; range.disabled = false; target.style.display = 'none'; res.textContent = ''; res.className = 'vioara-res'; bCheck.disabled = false;
      const nm = STR[s].names[semi];
      goal.replaceChildren('Ținta: ', h('b', nm[0] + ' (' + nm[1] + ')'), ' pe coarda ' + STR[s].ro + ' — ' + FDESC[semi] + '.');
    };
    const playTarget = () => { silence(); bow(hz(STR[s].open + semi), { vibrato: null, dur: 1.4, gain: 0.15 }); };
    range.addEventListener('input', () => sound());
    const nudge = (d) => { if (range.disabled) return; range.value = Math.max(0, Math.min(MAX, +range.value + d)); sound(800); };
    const bCheck = h('button.btn.primary', { type: 'button', onclick: () => {
      if (checked) return; checked = true; silence();
      const d = Math.round(+range.value - semi * 100), a = Math.abs(d);
      st.n++; st.sum += a; if (st.best == null || a < st.best) st.best = a; S.store.set('vioara.ureche', st); drawStats();
      res.className = 'vioara-res ' + (a <= 6 ? 'ok' : a <= 20 ? 'mid' : 'no');
      res.textContent = (d === 0 ? 'Perfect, 0 cenți! ' : (d > 0 ? '+' : '−') + a + ' cenți ' + (d > 0 ? '(prea sus). ' : '(prea jos). ')) +
        (a <= 6 ? 'Intonație curată – sub pragul pe care îl aude majoritatea oamenilor.' : a <= 20 ? 'Aproape: se aude ușor fals lângă un alt instrument.' : a <= 50 ? 'Clar fals. Ascultă din nou ținta și caută bătăile.' : 'Ai nimerit mai aproape de altă notă. Compară cu coarda liberă.');
      target.style.left = pos(semi * 100); target.style.display = ''; range.disabled = true; bCheck.disabled = true;
    } }, 'Verifică');
    const gBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { guides = !guides; gBtn.setAttribute('aria-pressed', String(guides)); ticks.style.display = guides ? '' : 'none'; } }, 'Arată benzile-ghid');
    S.onLeave(silence);
    drawStats(); fresh();
    el.append(h('div.stage',
      h('h3', 'Potrivește nota'),
      h('p.muted.small', 'Ca pe o vioară fără benzi: asculți nota-țintă, apoi muți degetul (cursorul) pe coardă până când sunetul tău coincide cu ea. Prăgușul e în stânga; spre dreapta sunetul urcă. 100 de cenți = un semiton.'),
      h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, seg(STR.map((x, i) => [i, x.ro]), s, (v) => { s = v; fresh(); }, 'Coarda'), gBtn),
      goal,
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } },
        h('button.btn.primary', { type: 'button', onclick: playTarget }, 'Ascultă ținta'),
        h('button.btn', { type: 'button', onclick: () => sound(1400) }, 'Ascultă nota ta'),
        h('button.btn', { type: 'button', onclick: () => { silence(); bow(hz(STR[s].open), { vibrato: null, dur: 1.2, gain: 0.15 }); } }, 'Coarda liberă')),
      track,
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
        h('button.btn', { type: 'button', 'aria-label': 'Puțin mai jos', onclick: () => nudge(-3) }, '◂ mai jos'),
        h('button.btn', { type: 'button', 'aria-label': 'Puțin mai sus', onclick: () => nudge(3) }, 'mai sus ▸'),
        bCheck, h('button.btn', { type: 'button', onclick: fresh }, 'Notă nouă')),
      res, stats));

    /* joc 2: mai sus sau mai jos */
    const g = S.store.get('vioara.sus', { d: 40, best: null });
    let base = 69, dir = 1, heard = false, streak = 0, right = 0, total = 0, tm2 = [];
    const fb = h('p.vioara-res', { 'aria-live': 'polite' }, 'Apasă „Ascultă perechea”.'), info2 = h('div.vioara-stats');
    const draw2 = () => info2.replaceChildren(h('span', 'Diferența actuală: ', h('b', Math.round(g.d) + ' cenți')), h('span', 'Corecte: ', h('b', right + ' din ' + total)), h('span', 'Serie: ', h('b', String(streak))), h('span', 'Cea mai fină diferență auzită: ', h('b', g.best == null ? '–' : g.best + ' cenți')));
    const steps = [h('span.chip', { style: { background: '#1d2b28', color: '#e9efe9' } }, 'nota 1'), h('span.chip', { style: { background: '#1d2b28', color: '#e9efe9' } }, 'nota 2')];
    const lit = (i) => steps.forEach((c, j) => { c.style.background = j === i ? '#e0a443' : '#1d2b28'; c.style.color = j === i ? '#14201e' : '#e9efe9'; });
    const next = () => { base = 57 + rnd(24); dir = rnd(2) ? 1 : -1; heard = false; };
    const stop2 = () => { tm2.forEach(clearTimeout); tm2 = []; lit(-1); };
    const listen = () => {
      stop2();
      const t = A.now() + 0.05, f = hz(base);
      bow(f, { when: t, dur: 0.85, vibrato: null, gain: 0.15 });
      bow(f * Math.pow(2, (dir * g.d) / 1200), { when: t + 1.15, dur: 0.85, vibrato: null, gain: 0.15 });
      lit(0); tm2.push(setTimeout(() => lit(1), 1150), setTimeout(() => lit(-1), 2150));
      heard = true; bUp.disabled = bDn.disabled = false; bListen.textContent = 'Ascultă din nou';
    };
    const answer = (a) => {
      if (!heard) return;
      const ok = a === dir, d = Math.round(g.d); total++;
      if (ok) { right++; streak++; if (g.best == null || d < g.best) g.best = d; g.d = Math.max(3, g.d * 0.8); } else { streak = 0; g.d = Math.min(100, g.d * 1.5); }
      S.store.set('vioara.sus', g);
      fb.className = 'vioara-res ' + (ok ? 'ok' : 'no');
      fb.textContent = (ok ? 'Corect! ' : 'Nu chiar. ') + 'A doua notă era cu ' + d + ' cenți mai ' + (dir > 0 ? 'sus' : 'jos') + '. ' + (ok ? 'Următoarea pereche e mai apropiată.' : 'Următoarea pereche e mai depărtată.');
      next(); bUp.disabled = bDn.disabled = true; bListen.textContent = 'Ascultă perechea următoare'; draw2();
    };
    const bListen = h('button.btn.primary', { type: 'button', onclick: listen }, 'Ascultă perechea');
    const bDn = h('button.btn', { type: 'button', disabled: true, onclick: () => answer(-1) }, '↓ Mai jos');
    const bUp = h('button.btn', { type: 'button', disabled: true, onclick: () => answer(1) }, '↑ Mai sus');
    S.onLeave(stop2);
    next(); draw2();
    el.append(h('div.stage',
      h('h3', 'Mai sus sau mai jos?'),
      h('p.muted.small', 'Auzi două note aproape egale. A doua este puțin mai sus sau puțin mai jos decât prima? La fiecare răspuns corect diferența scade; la greșeală, crește. Un violonist exersat distinge 5–10 cenți.'),
      h('div.row', { style: { gap: '8px', alignItems: 'center' } }, steps),
      h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, bListen, bDn, bUp,
        h('button.btn', { type: 'button', onclick: () => { g.d = 40; S.store.set('vioara.sus', g); streak = right = total = 0; draw2(); fb.className = 'vioara-res'; fb.textContent = 'Am repornit de la 40 de cenți.'; } }, 'De la capăt')),
      fb, info2));
    el.append(h('div.card', h('p.small', { html: '<b>De ce contează:</b> pe vioară nu există taste care să fixeze nota. O abatere de 2 mm a degetului înseamnă deja în jur de 10–15 cenți în poziția I. Singura cale spre o intonație curată este să auzi diferența – iar auzul se antrenează, câteva minute pe zi.' })));
  }

  /* ---------- tab: Digitații ---------- */
  function renderMap(el) {
    const SC = [
      { id: 'tot', name: 'Toate notele', keys: null, text: 'Toate notele din poziția I, semiton cu semiton. Fiecare deget are două locuri posibile: mai aproape de prăguș („jos”) sau mai departe („sus”). Degetul 4 dă aceeași notă ca următoarea coardă liberă.' },
      { id: 'sol', name: 'Sol major (2 octave)', seq: [[0, 0], [0, 2], [0, 4], [0, 5], [1, 0], [1, 2], [1, 4], [1, 5], [2, 0], [2, 2], [2, 3], [2, 5], [3, 0], [3, 2], [3, 3]],
        text: 'Un diez: Fa♯. Pe corzile Sol și Re: 0 – 1 – 2 sus – 3 (semiton între degetele 2 și 3). Pe corzile La și Mi: 0 – 1 – 2 jos – 3 (Do și Sol naturali; semiton între degetele 1 și 2). Gama se termină cu degetul 2 pe Mi.' },
      { id: 're', name: 'Re major', seq: [[1, 0], [1, 2], [1, 4], [1, 5], [2, 0], [2, 2], [2, 4], [2, 5]],
        text: 'Doi diezi: Fa♯ și Do♯. Pe corzile Re și La același tipar: 0 – 1 – 2 sus – 3, cu degetele 2 și 3 lipite. Prima gamă pe care o învață violoniștii.' },
      { id: 'la', name: 'La major', seq: [[2, 0], [2, 2], [2, 4], [2, 5], [3, 0], [3, 2], [3, 4], [3, 5]],
        text: 'Trei diezi: Fa♯, Do♯ și Sol♯. Pe corzile La și Mi același tipar: 0 – 1 – 2 sus – 3. Atenție la Sol♯ pe coarda Mi: degetul 2 stă sus, lipit de 3.' },
    ];
    const grid = noteGrid({ semis: [0, 1, 2, 3, 4, 5, 6, 7] });
    const P = makePlayer(), tempo = tempoCtl(96, 50, 160);
    const text = h('p'), pat = h('div.col', { style: { gap: '4px' } });
    let cur = SC[0];
    const bPlay = h('button.btn.primary', { type: 'button', onclick: () => {
      if (P.playing) { P.stop(); return; }
      const up = cur.seq.map(([s, n]) => ({ s, n, m: STR[s].open + n, b: 1 }));
      const all = up.concat(up.slice(0, -1).reverse().map((x) => Object.assign({}, x)));
      all[all.length - 1].b = 2;
      bPlay.textContent = 'Oprește';
      P.play(all, { bpm: tempo.bpm, onNote: (i, n) => grid.mark(n.s, n.n), onEnd: () => { bPlay.textContent = 'Ascultă gama'; grid.mark(-1, -1); } });
    } }, 'Ascultă gama');
    const pick = (sc) => {
      P.stop(); cur = sc;
      grid.filter(sc.seq ? sc.seq.map(([s, n]) => s + ':' + n) : null);
      bPlay.disabled = !sc.seq; text.textContent = sc.text;
      pat.replaceChildren();
      if (sc.seq) {
        [0, 1, 2, 3].forEach((s) => {
          const ns = sc.seq.filter((x) => x[0] === s); if (!ns.length) return;
          pat.append(h('div.small', h('b', 'Coarda ' + STR[s].ro + ': '), ns.map((x) => STR[s].names[x[1]][0] + ' (' + (x[1] === 0 ? '0' : FLAB[x[1]]) + ')').join(' – ')));
        });
      }
    };
    const chips = seg(SC.map((x) => [x, x.name]), cur, pick, 'Gama');
    pick(cur);
    el.append(h('div.vioara-two',
      h('div.stage', h('h3', 'Harta poziției I'), h('div.scroll-x', chips), grid.el, h('p.muted.small', 'Ține apăsat pe orice notă ca să o auzi. Rândurile sunt la un semiton distanță; prăgușul e linia deschisă de sus.')),
      h('div.col', { style: { gap: '16px' } },
        h('div.card.col', { style: { gap: '12px' } }, h('h3', 'Tiparul de degete'), text, pat, h('div.row', { style: { gap: '14px', flexWrap: 'wrap', alignItems: 'center' } }, bPlay, tempo.el)),
        h('div.card.col', { style: { gap: '8px' } }, h('h3', 'De ținut minte'),
          h('div.prose', { html: `<ul>
<li><b>Degetele:</b> 1 arătător, 2 mijlociu, 3 inelar, 4 degetul mic; 0 = coardă liberă.</li>
<li><b>Semiton</b> = două degete lipite. <b>Ton</b> = un spațiu de un deget între ele.</li>
<li><b>Degetul 3</b> sună la octavă cu coarda liberă vecină mai groasă (Do pe Sol nu are pereche; Sol pe Re ↔ coarda Sol; Re pe La ↔ coarda Re; La pe Mi ↔ coarda La).</li>
<li><b>Degetul 4</b> = aceeași notă ca următoarea coardă liberă (Re, La, Mi); pe coarda Mi dă Si.</li>
<li>Întinderea viorii în poziția I: de la Sol (G3) până la Si (B5).</li>
</ul>` })))));
  }

  /* ---------- tab: Piese ---------- */
  function renderSongs(el) {
    const holder = h('div.col', { style: { gap: '14px' } });
    let sh = null;
    const show = (sg) => {
      S.store.set('vioara.piesa', sg.id);
      if (sh) sh.vioaraStop();
      sh = sheet({ lines: sg.lines, bpm: sg.bpm, follow: true, label: 'Redă piesa' });
      holder.replaceChildren(h('div.col', { style: { gap: '4px' } }, h('h2', sg.title), h('p.muted', sg.sub)), h('p.note', sg.tip), sh);
    };
    const saved = SONGS.find((x) => x.id === S.store.get('vioara.piesa')) || SONGS[0];
    const chips = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
    SONGS.forEach((sg) => chips.append(h('button.btn', { type: 'button', 'aria-pressed': String(sg === saved), onclick: (e) => { [...chips.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); show(sg); } }, sg.title.replace(/[„”]/g, '').replace(/ \(.*/, ''))));
    show(saved);
    el.append(chips, holder, h('p.small.muted', 'Toate melodiile sunt în domeniul public. Începe la un tempo mic, cântă împreună cu redarea, apoi crește tempoul câte puțin.'));
  }

  S.register({
    id: 'vioara',
    name: 'Vioară',
    family: 'Coarde',
    tagline: 'Arcuș, patru corzi și nicio tastă: înveți să cânți curat, cu urechea.',
    intro: 'De la ținerea viorii și primele arcușuri pe corzi libere până la game și prime piese în poziția I. Vioara nu are taste, așa că antrenăm mereu auzul.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: renderPlay },
      { id: 'intonatie', label: 'Intonație', render: renderEar },
      { id: 'digitatii', label: 'Digitații', render: renderMap },
      { id: 'piese', label: 'Piese', render: renderSongs },
    ],
  });
})();
