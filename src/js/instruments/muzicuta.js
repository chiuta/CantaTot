/* SPDX-License-Identifier: Apache-2.0 */
/* Muzicuță diatonică (10 găuri, Do, acordaj Richter) — modul pentru Școala de instrumente. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- date: acordajul Richter în Do ---------- */
  const BLOW = ['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'].map(M.midi);
  const DRAW = ['D4', 'G4', 'B4', 'D5', 'F5', 'A5', 'B5', 'D6', 'F6', 'A6'].map(M.midi);
  // câte trepte (semitonuri) de bend are fiecare gaură
  const BEND = { d: { 1: 1, 2: 2, 3: 3, 4: 1, 6: 1 }, b: { 8: 1, 9: 1, 10: 2 } };
  const MINUS = '−';
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

  const maxBend = (hole, d) => BEND[d][hole] || 0;
  const midiOf = (hole, d, bend) => (d === 'b' ? BLOW : DRAW)[hole - 1] - (bend || 0);
  const pc = (m) => ((m % 12) + 12) % 12;
  function ro(m, hole) { return m === 66 && hole === 2 ? 'Fa♯' : RO_FLAT[pc(m)]; }
  function en(m, hole) { return (m === 66 && hole === 2 ? 'F♯' : EN_FLAT[pc(m)]) + (Math.floor(m / 12) - 1); }
  const full = (m, hole) => ro(m, hole) + ' (' + en(m, hole) + ')';
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // tabulatură: număr = suflat, −număr = tras, apostrof = bend
  const tok = (hole, d, bend) => (d === 'd' ? MINUS : '') + hole + "'".repeat(bend || 0);

  /* notă → gaură. Întoarce toate variantele, cele fără bend primele. */
  function holesFor(midi) {
    const out = [];
    for (let hole = 1; hole <= 10; hole++) for (const d of ['b', 'd'])
      for (let b = 0; b <= maxBend(hole, d); b++) if (midiOf(hole, d, b) === midi) out.push({ h: hole, d, bend: b });
    return out.sort((x, y) => x.bend - y.bend);
  }
  // pref: 'b' (poziția 1: preferă suflatul, ex. Sol4 = 3) sau 'd' (poziția a 2-a: Sol4 = −2)
  function posFor(midi, pref) {
    const c = holesFor(midi);
    if (!c.length) throw new Error('Nota ' + M.name(midi) + ' nu există pe muzicuța în Do');
    const best = c.filter((x) => x.bend === c[0].bend);
    return best.find((x) => x.d === (pref || 'b')) || best[0];
  }
  // "C5:.5 D5 r:2 / E5" → [{pos:[{h,d,bend}], beats, br}]
  function parseNotes(str, pref) {
    const items = []; let br = false;
    str.trim().split(/\s+/).forEach((t) => {
      if (t === '/') { br = true; return; }
      const m = /^([A-G][b#]?\d|r)(?::([\d.]+))?$/.exec(t);
      if (!m) throw new Error('Notă invalidă: ' + t);
      items.push({ pos: m[1] === 'r' ? [] : [posFor(M.midi(m[1]), pref)], beats: m[2] ? +m[2] : 1, br }); br = false;
    });
    return items;
  }
  // "123:2 −123 4 −4'" → aceleași obiecte (pentru acorduri și exerciții scrise direct în tabulatură)
  function parseTab(str) {
    const items = []; let br = false;
    str.trim().split(/\s+/).forEach((t) => {
      if (t === '/') { br = true; return; }
      const m = /^([−-]?)(\d+)('*)(?::([\d.]+))?$/.exec(t);
      if (!m) throw new Error('Tabulatură invalidă: ' + t);
      const holes = m[2] === '10' ? [10] : m[2].split('').map(Number), d = m[1] ? 'd' : 'b';
      items.push({ pos: holes.map((x) => ({ h: x, d, bend: m[3].length })), beats: m[4] ? +m[4] : 1, br }); br = false;
    });
    return items;
  }
  const itemTok = (it) => it.pos.length ? (it.pos[0].d === 'd' ? MINUS : '') + it.pos.map((p) => p.h).join('') + "'".repeat(it.pos[0].bend) : '·';

  /* ---------- sunet: ancie liberă ---------- */
  const live = new Set();
  let handClosed = false;
  function voice(freq, o = {}) {
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime);
    const o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 5; g2.gain.value = 0.28;
    const from = o.glideFrom || (o.scoop ? freq * 0.982 : 0);
    [o1, o2].forEach((os) => {
      if (from) { os.frequency.setValueAtTime(from, t); os.frequency.exponentialRampToValueAtTime(freq, t + (o.glideFrom ? 0.22 : 0.07)); }
      else os.frequency.setValueAtTime(freq, t);
    });
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(7500, Math.max(2200, freq * 5)); lp.Q.value = 0.8;
    const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1350; pk.Q.value = 1.1; pk.gain.value = 8;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 200;
    const wah = c.createBiquadFilter(); wah.type = 'lowpass'; wah.Q.value = 2.5;
    wah.frequency.setValueAtTime((o.closed != null ? o.closed : handClosed) ? 650 : 7000, t);
    const env = c.createGain(), trem = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    const peak = o.gain == null ? 0.17 : o.gain;
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak, t + 0.035);
    lfo.frequency.value = 5.5; lg.gain.value = o.trem ? 0.4 : 0; trem.gain.value = 1;
    lfo.connect(lg); lg.connect(trem.gain);
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(pk); pk.connect(hp); hp.connect(wah); wah.connect(env); env.connect(trem); trem.connect(A.out);
    o1.start(t); o2.start(t); lfo.start(t);
    let stopped = false;
    const v = {
      stop(at) {
        if (stopped) return; stopped = true; live.delete(v);
        const s = Math.max(at || c.currentTime, c.currentTime);
        env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, 0.03);
        [o1, o2, lfo].forEach((x) => x.stop(s + 0.3));
      },
      setFreq(f, glide) { o1.frequency.setTargetAtTime(f, c.currentTime, glide || 0.05); o2.frequency.setTargetAtTime(f, c.currentTime, glide || 0.05); },
      setTrem(on) { lg.gain.setTargetAtTime(on ? 0.4 : 0, c.currentTime, 0.05); },
      setWah(closed, at) { wah.frequency.setTargetAtTime(closed ? 650 : 7000, Math.max(at || 0, c.currentTime), 0.035); },
    };
    if (o.dur != null) { const end = t + o.dur; env.gain.setTargetAtTime(0, end, 0.03); [o1, o2, lfo].forEach((x) => x.stop(end + 0.3)); stopped = true; v.kill = () => { try { env.gain.cancelScheduledValues(0); env.gain.setTargetAtTime(0, c.currentTime, 0.02); } catch (e) {} }; }
    else live.add(v);
    return v;
  }
  // redă o poziție (sau un acord) programat
  function playPos(pos, when, dur, extra) {
    return pos.map((p) => {
      const m = midiOf(p.h, p.d, p.bend);
      return voice(hz(m), Object.assign({ when, dur, gain: pos.length > 1 ? 0.085 : 0.17, scoop: p.d === 'd' && !p.bend, glideFrom: p.bend ? hz(midiOf(p.h, p.d, 0)) : 0, closed: false }, extra));
    });
  }

  /* ---------- CSS ---------- */
  if (!document.getElementById('muzicuta-style')) {
    document.head.append(h('style', { id: 'muzicuta-style', html: `
.muzicuta-wrap{display:flex;flex-direction:column;gap:14px;min-width:0}
.muzicuta-disp{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;min-height:2.6em}
.muzicuta-disp b{font:800 1.9rem/1 var(--font-display);color:#e0a443;font-variant-numeric:tabular-nums}
.muzicuta-disp span{color:#d9e2dd;font-weight:600}
.muzicuta-harp{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;padding:6px 8px 8px;border-radius:14px;background:linear-gradient(180deg,#dfe5e1 0,#aab5b0 26px,#7f8b86 27px,#5d6864 100%);max-width:780px;width:100%;margin:0 auto;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;box-shadow:inset 0 1px 0 #fff8,0 3px 0 #0006}
.muzicuta-hole{display:flex;flex-direction:column;min-width:0;border-radius:6px;position:relative}
.muzicuta-n{font:800 .95rem/22px var(--font-display);text-align:center;color:#24302d;font-variant-numeric:tabular-nums}
.muzicuta-half{height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;font-size:.82rem;line-height:1.1;background:#101917;color:#e9efe9;transition:background .08s}
.muzicuta-half small{font-size:.62rem;font-weight:600;opacity:.7}
.muzicuta-half.b{border-radius:5px 5px 0 0;border-bottom:1px dashed #3d4f4a;box-shadow:inset 0 3px 0 #e0a443}
.muzicuta-half.d{border-radius:0 0 5px 5px;box-shadow:inset 0 -3px 0 #6fc3ac}
.muzicuta-half.b.on,.muzicuta-half.b.mark{background:#e0a443;color:#14201e}
.muzicuta-half.d.on,.muzicuta-half.d.mark{background:#6fc3ac;color:#0c1614}
.muzicuta-half.hint::after{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.75;margin-top:3px}
.muzicuta-harp.compact .muzicuta-half{height:44px}
.muzicuta-legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:.84rem;color:#9db0aa;justify-content:center}
.muzicuta-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.muzicuta-seg{display:inline-flex;border:1px solid var(--stage-line);border-radius:8px;overflow:hidden}
.muzicuta-seg button{border:0;background:transparent;color:var(--stage-ink);min-width:42px;min-height:40px;font-weight:700;cursor:pointer;padding:0 10px}
.muzicuta-seg button+button{border-left:1px solid var(--stage-line)}
.muzicuta-seg button[aria-pressed="true"]{background:#3a2e17;box-shadow:inset 0 0 0 1px #e0a443}
.muzicuta-ctl{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}
.muzicuta-ctl label{font-size:.84rem;font-weight:600;color:#9db0aa;display:flex;align-items:center;gap:8px}
.muzicuta-tab{display:flex;flex-wrap:wrap;gap:5px;align-items:flex-start}
.muzicuta-tab .brk{flex-basis:100%;height:4px}
.muzicuta-tok{min-width:40px;min-height:44px;padding:4px 6px;border-radius:7px;border:1px solid var(--stage-line);background:#0d1614;color:#e9efe9;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 1.02rem/1.1 var(--font-display);font-variant-numeric:tabular-nums}
.muzicuta-tok small{font:600 .66rem/1.2 var(--font-body);color:#9db0aa}
.muzicuta-tok.b{border-bottom:3px solid #e0a443}.muzicuta-tok.d{border-bottom:3px solid #6fc3ac}
.muzicuta-tok.long{min-width:58px}.muzicuta-tok.rest{border-style:dashed;cursor:default;opacity:.55}
.muzicuta-tok.cur{background:#e9efe9;color:#14201e}.muzicuta-tok.cur small{color:#33443f}
.muzicuta-map{border-collapse:separate;border-spacing:3px;min-width:560px;width:100%}
.muzicuta-map th{font-size:.76rem;font-weight:700;color:var(--muted);text-align:right;padding-right:8px;white-space:nowrap}
.muzicuta-map td{padding:0;text-align:center}
.muzicuta-map td.hn{font:800 1rem var(--font-display);background:var(--ink);color:var(--surface);border-radius:4px;height:28px}
.muzicuta-cell{width:100%;min-width:42px;min-height:42px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);font-weight:700;font-size:.86rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.muzicuta-cell small{font-size:.64rem;font-weight:600;color:var(--muted)}
.muzicuta-cell.bend{border-style:dashed}
.muzicuta-cell.in{background:var(--brass-soft);border-color:var(--brass)}
.muzicuta-cell.root{background:var(--brass);color:var(--surface);border-color:var(--brass)}.muzicuta-cell.root small{color:var(--surface)}
.muzicuta-cell.dim{opacity:.38}
.muzicuta-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:420px}
.muzicuta-opts .btn{min-height:48px}
.muzicuta-opts .btn.ok{background:#1f5d50;border-color:#6fc3ac;color:#fff}.muzicuta-opts .btn.no{background:#6b2620;border-color:#ef7d70;color:#fff}
.muzicuta-q{font:800 1.5rem/1.15 var(--font-display)}
.muzicuta-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:520px}
.muzicuta-steps div{border:1px solid var(--stage-line);border-radius:8px;padding:10px 4px;text-align:center;font-weight:700;line-height:1.2}
.muzicuta-steps div small{display:block;font-weight:600;color:#9db0aa;font-size:.74rem}
.muzicuta-steps div.d.on{background:#6fc3ac;color:#0c1614}.muzicuta-steps div.b.on{background:#e0a443;color:#14201e}
.muzicuta-steps div.on small{color:inherit}
.muzicuta-bars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:560px}
.muzicuta-bars div{border:1px solid var(--stage-line);border-radius:8px;padding:8px 6px;line-height:1.2;font-weight:800;font-family:var(--font-display)}
.muzicuta-bars div small{display:block;font:600 .72rem var(--font-body);color:#9db0aa}
.muzicuta-bars div.IV{border-color:#e0a443}.muzicuta-bars div.V{border-color:#6fc3ac}
.muzicuta-bars div.on{background:#e9efe9;color:#14201e}.muzicuta-bars div.on small{color:#33443f}
.muzicuta-lung{height:26px;border-radius:13px;border:1px solid var(--stage-line);overflow:hidden;max-width:520px}
.muzicuta-lung i{display:block;height:100%;width:8%;background:#6fc3ac;border-radius:13px}
.muzicuta-tb{display:flex;gap:4px;align-items:flex-end;position:relative;height:74px;max-width:260px}
.muzicuta-tb div{flex:1;height:40px;border:2px solid var(--ink);border-radius:5px;display:grid;place-items:center;font-weight:800;font-family:var(--font-display)}
.muzicuta-tb div.open{background:var(--brass-soft);border-color:var(--brass)}
.muzicuta-tb::before{content:"limba acoperă 3 găuri";position:absolute;left:0;top:0;width:calc(75% - 3px);height:26px;border-radius:13px 13px 4px 4px;background:var(--line);font-size:.72rem;font-weight:700;display:grid;place-items:center;color:var(--ink)}
.muzicuta-tb::after{content:"aer";position:absolute;right:0;top:0;width:calc(25% - 3px);height:26px;font-size:.72rem;font-weight:700;display:grid;place-items:center;color:var(--brass)}
.muzicuta-tabtxt{font:800 1.05rem/1.7 var(--font-display);font-variant-numeric:tabular-nums;letter-spacing:.04em;white-space:nowrap}
@media (max-width:800px){
 .muzicuta-harp{margin:0 -10px;width:calc(100% + 20px);gap:2px;padding:4px 4px 6px;border-radius:10px}
 .muzicuta-half{font-size:.74rem;height:62px}
 .muzicuta-harp.compact .muzicuta-half{height:48px}
 .muzicuta-disp b{font-size:1.6rem}
}` }));
  }

  /* ---------- muzicuța desenată (widget refolosit peste tot) ---------- */
  // o: {compact, controls: 'full'|'bend'|'wah'|null, keys, onPlay(h,d,bend,midi), hint}
  function Harp(o = {}) {
    const st = { draw: false, bend: 0, trem: false };
    const act = new Map(), cells = {};
    const disp = h('div.muzicuta-disp', { 'aria-live': 'polite' }, h('b', '–'), h('span', o.hint || 'Atinge o gaură: jumătatea de sus = suflat, cea de jos = tras.'));
    const grid = h('div.muzicuta-harp' + (o.compact ? '.compact' : ''), { role: 'group', 'aria-label': 'Muzicuță cu 10 găuri. Sus suflat, jos tras.' });
    for (let i = 1; i <= 10; i++) {
      const b = h('div.muzicuta-half.b', h('span', ro(BLOW[i - 1])), h('small', en(BLOW[i - 1])));
      const d = h('div.muzicuta-half.d', h('span', ro(DRAW[i - 1])), h('small', en(DRAW[i - 1])));
      cells[i] = { b, d };
      grid.append(h('div.muzicuta-hole', { 'data-h': i }, h('span.muzicuta-n', i), b, d));
    }
    function say(t, sub) { disp.firstChild.textContent = t; disp.lastChild.textContent = sub || ''; }
    function describe(hole, d, bend) {
      const m = midiOf(hole, d, bend);
      say(tok(hole, d, bend), full(m, hole) + ' · gaura ' + hole + (d === 'b' ? ' suflat' : ' tras') + (bend ? ', bend ' + bend + (bend > 1 ? ' semitonuri' : ' semiton') : ''));
    }
    function start(key, hole, d) {
      stop(key);
      const bend = Math.min(st.bend, maxBend(hole, d)), m = midiOf(hole, d, bend);
      const v = voice(hz(midiOf(hole, d, 0)), { scoop: d === 'd', trem: st.trem });
      if (bend) v.setFreq(hz(m), 0.07);
      act.set(key, { v, h: hole, d });
      cells[hole][d].classList.add('on');
      describe(hole, d, bend);
      if (o.onPlay) o.onPlay(hole, d, bend, m);
    }
    function stop(key) {
      const a = act.get(key); if (!a) return;
      a.v.stop(); act.delete(key);
      if (![...act.values()].some((x) => x.h === a.h && x.d === a.d)) cells[a.h][a.d].classList.remove('on');
    }
    function stopAll() { [...act.keys()].forEach(stop); }
    function locate(e) {
      const el = document.elementFromPoint(e.clientX, e.clientY), cell = el && el.closest && el.closest('.muzicuta-hole');
      if (!cell || !grid.contains(cell)) return null;
      const hole = +cell.dataset.h, mid = cells[hole].b.getBoundingClientRect().bottom;
      return { h: hole, d: st.draw || e.clientY > mid ? 'd' : 'b' };
    }
    grid.addEventListener('pointerdown', (e) => {
      const hit = locate(e); if (!hit) return;
      e.preventDefault(); try { grid.setPointerCapture(e.pointerId); } catch (err) {}
      start('p' + e.pointerId, hit.h, hit.d);
    });
    grid.addEventListener('pointermove', (e) => {
      const a = act.get('p' + e.pointerId); if (!a) return;
      const hit = locate(e); if (hit && (hit.h !== a.h || hit.d !== a.d)) start('p' + e.pointerId, hit.h, hit.d);
    });
    const up = (e) => stop('p' + e.pointerId);
    grid.addEventListener('pointerup', up); grid.addEventListener('pointercancel', up); grid.addEventListener('lostpointercapture', up);
    grid.addEventListener('contextmenu', (e) => e.preventDefault());

    function setBend(n) {
      st.bend = Math.max(0, Math.min(3, n));
      if (bendSeg) [...bendSeg.children].forEach((b, i) => b.setAttribute('aria-pressed', i === st.bend));
      act.forEach((a) => { const b = Math.min(st.bend, maxBend(a.h, a.d)); a.v.setFreq(hz(midiOf(a.h, a.d, b)), 0.07); describe(a.h, a.d, b); });
    }
    function setHand(closed) { handClosed = closed; act.forEach((a) => a.v.setWah(closed)); if (wahBtn) wahBtn.setAttribute('aria-pressed', closed); }
    let bendSeg = null, wahBtn = null, drawBtn = null, tremBtn = null;
    const ctl = h('div.muzicuta-ctl');
    const C = o.controls;
    if (C === 'full') {
      drawBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { st.draw = !st.draw; drawBtn.setAttribute('aria-pressed', st.draw); drawBtn.textContent = st.draw ? 'Toată gaura = tras' : 'Sus suflat / jos tras'; } }, 'Sus suflat / jos tras');
      ctl.append(drawBtn);
    }
    if (C === 'full' || C === 'bend') {
      bendSeg = h('div.muzicuta-seg', { role: 'group', 'aria-label': 'Bend' });
      ['fără', "'", "''", "'''"].forEach((t, i) => bendSeg.append(h('button', { type: 'button', 'aria-pressed': String(i === 0), title: i ? 'bend de ' + i + (i > 1 ? ' semitonuri' : ' semiton') : 'fără bend', onclick: () => setBend(i) }, t)));
      ctl.append(h('label', 'Bend', bendSeg));
    }
    if (C === 'full') {
      tremBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { st.trem = !st.trem; tremBtn.setAttribute('aria-pressed', st.trem); act.forEach((a) => a.v.setTrem(st.trem)); } }, 'Vibrato de mână');
      ctl.append(tremBtn);
    }
    if (C === 'full' || C === 'wah') {
      wahBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', style: { touchAction: 'none' } }, 'Ține apăsat: mâna închisă');
      wahBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); setHand(true); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => wahBtn.addEventListener(ev, () => setHand(false)));
      ctl.append(wahBtn);
    }
    if (o.keys) {
      const kd = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
        const m = /^Digit(\d)$/.exec(e.code);
        if (m) { if (e.repeat) return; const hole = +m[1] || 10; start('k' + hole, hole, e.shiftKey || st.draw ? 'd' : 'b'); return; }
        if (e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) setBend(st.bend + 1); }
        else if (e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) setBend(st.bend - 1); }
        else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) setHand(true); }
        else if (e.code === 'KeyV' && !e.repeat && tremBtn) tremBtn.click();
      };
      const ku = (e) => {
        const m = /^Digit(\d)$/.exec(e.code);
        if (m) stop('k' + (+m[1] || 10)); else if (e.code === 'Space') setHand(false);
      };
      const blur = () => { stopAll(); setHand(false); };
      document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); window.addEventListener('blur', blur);
      S.onLeave(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); });
    }
    S.onLeave(() => { stopAll(); handClosed = false; });
    const legend = h('div.muzicuta-legend', h('span', h('i', { style: { background: '#e0a443' } }), 'sus = suflat (4)'), h('span', h('i', { style: { background: '#6fc3ac' } }), 'jos = tras (' + MINUS + '4)'));
    const el = h('div.muzicuta-wrap', disp, grid, legend, ctl.children.length ? ctl : null);
    return {
      el, say, stopAll, setBend,
      clearMarks() { for (let i = 1; i <= 10; i++) { cells[i].b.classList.remove('mark'); cells[i].d.classList.remove('mark'); } },
      mark(pos) { this.clearMarks(); pos.forEach((p) => cells[p.h][p.d].classList.add('mark')); },
      hint(list) { for (let i = 1; i <= 10; i++) { cells[i].b.classList.remove('hint'); cells[i].d.classList.remove('hint'); } (list || []).forEach((p) => cells[p.h][p.d].classList.add('hint')); },
    };
  }

  /* ---------- player de tabulatură ---------- */
  // pieces: [{title, notes | tab, pref, bpm, info}]
  function tabPlayer(root, pieces, o = {}) {
    const harp = Harp({ compact: true, controls: o.controls, hint: 'Apasă „Ascultă” sau atinge o notă din tabulatură.' });
    const tabBox = h('div.muzicuta-tab'), info = h('p.muted.small');
    let items = [], toks = [], timers = [], voices = [], cur = pieces[0], playing = false;
    const playBtn = h('button.btn.primary', { type: 'button', onclick: () => (playing ? stop() : play()) }, 'Ascultă');
    const bpmLbl = h('span.num.small', '');
    const range = h('input', { type: 'range', min: 40, max: 180, step: 2, 'aria-label': 'Tempo', oninput: () => { bpmLbl.textContent = range.value + ' BPM'; } });
    const sel = h('div.row');
    function describe(it) {
      if (it.pos.length === 1) { const p = it.pos[0], m = midiOf(p.h, p.d, p.bend); harp.say(itemTok(it), full(m, p.h) + ' · gaura ' + p.h + (p.d === 'b' ? ' suflat' : ' tras') + (p.bend ? ' cu bend' : '')); }
      else harp.say(itemTok(it), 'găurile ' + it.pos.map((p) => p.h).join(', ') + (it.pos[0].d === 'b' ? ' suflate' : ' trase') + ' împreună: ' + it.pos.map((p) => ro(midiOf(p.h, p.d, 0))).join(' – '));
    }
    function light(i) { toks.forEach((t, j) => t && t.classList.toggle('cur', j === i)); if (i >= 0 && items[i].pos.length) { harp.mark(items[i].pos); describe(items[i]); } else harp.clearMarks(); }
    function stop() {
      timers.forEach(clearTimeout); timers = []; voices.forEach((v) => v.kill && v.kill()); voices = [];
      playing = false; playBtn.textContent = 'Ascultă'; light(-1);
    }
    function play() {
      stop(); playing = true; playBtn.textContent = 'Oprește';
      const spb = 60 / +range.value, t0 = A.now() + 0.12; let b = 0;
      items.forEach((it, i) => {
        if (it.pos.length) {
          voices.push(...playPos(it.pos, t0 + b * spb, Math.max(0.12, it.beats * spb * 0.9)));
          timers.push(setTimeout(() => light(i), (b * spb + 0.12) * 1000));
        }
        b += it.beats;
      });
      timers.push(setTimeout(stop, (b * spb + 0.35) * 1000));
    }
    function load(p) {
      stop(); cur = p;
      items = p.notes ? parseNotes(p.notes, p.pref) : parseTab(p.tab);
      range.value = p.bpm || 90; bpmLbl.textContent = range.value + ' BPM';
      info.textContent = p.info || ''; info.style.display = p.info ? '' : 'none';
      [...sel.children].forEach((b, i) => b.setAttribute('aria-pressed', pieces[i] === p));
      tabBox.replaceChildren(); toks = [];
      items.forEach((it, i) => {
        if (it.br) tabBox.append(h('span.brk'));
        if (!it.pos.length) { toks.push(null); tabBox.append(h('span.muzicuta-tok.rest', { title: 'pauză' }, '·', h('small', 'pauză'))); return; }
        const p0 = it.pos[0];
        const t = h('button.muzicuta-tok.' + p0.d + (it.beats >= 2 ? '.long' : ''), { type: 'button', 'aria-label': itemTok(it) + ' ' + (p0.d === 'b' ? 'suflat' : 'tras'),
          onclick: () => { if (playing) stop(); playPos(it.pos, 0, 0.5); light(i); } },
          itemTok(it), h('small', it.pos.length > 1 ? 'acord' : ro(midiOf(p0.h, p0.d, p0.bend), p0.h)));
        toks.push(t); tabBox.append(t);
      });
      harp.say('–', 'Apasă „Ascultă” sau atinge o notă din tabulatură.');
    }
    if (pieces.length > 1) pieces.forEach((p) => sel.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => load(p) }, p.title)));
    root.append(h('div.stage', pieces.length > 1 ? sel : (pieces[0].title ? h('h3', pieces[0].title) : null), info, harp.el, tabBox,
      h('div.row', playBtn, h('label.row.small', { style: { gap: '8px' } }, h('span.muted', 'Tempo'), range, bpmLbl))));
    load(cur); S.onLeave(stop);
    return { harp, tabText: () => items.map(itemTok).join(' ') };
  }

  /* ---------- melodii (domeniu public) – scrise ca NOTE; tabulatura e generată ---------- */
  const SONGS = {
    susanna: { title: 'Oh! Susanna', bpm: 112, info: 'Stephen Foster, 1848 (domeniu public). Poziția 1, fără bend-uri: totul pe găurile 4–6.',
      notes: 'C5:.5 D5:.5 E5 G5 G5:1.5 A5:.5 G5 E5 C5:1.5 D5:.5 E5 E5 D5 C5 D5:3 / C5:.5 D5:.5 E5 G5 G5:1.5 A5:.5 G5 E5 C5:1.5 D5:.5 E5 E5 D5 D5 C5:4 / F5:2 F5:2 A5 A5:2 A5 G5 G5 E5 C5 D5:3 / C5:.5 D5:.5 E5 G5 G5:1.5 A5:.5 G5 E5 C5:1.5 D5:.5 E5 E5 D5 D5 C5:3' },
    oda: { title: 'Odă bucuriei', bpm: 104, info: 'Ludwig van Beethoven, Simfonia a IX-a, 1824 (domeniu public). În fraza a treia cobori o dată la gaura 3 suflat (Sol grav).',
      notes: 'E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:.5 D5:2 / E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2 / D5 D5 E5 C5 D5 E5:.5 F5:.5 E5 C5 D5 E5:.5 F5:.5 E5 D5 C5 D5 G4:2 / E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2' },
    sfintii: { title: 'Când sfinții mărșăluiesc', bpm: 132, info: '„When the Saints Go Marching In”, spiritual tradițional american (domeniu public). Motivul 4 5 −5 6 se repetă de trei ori.',
      notes: 'r C5 E5 F5 G5:4 r C5 E5 F5 G5:4 / r C5 E5 F5 G5:2 E5:2 C5:2 E5:2 D5:4 / r E5 E5 D5 C5:3 C5 E5:2 G5:2 G5:2 F5:2 / r:2 E5 F5 G5:2 E5:2 C5:2 D5:2 C5:4' },
    mielul: { title: 'Mielușelul Mariei', bpm: 100, info: '„Mary Had a Little Lamb”, cântec tradițional pentru copii (domeniu public). Doar găurile 4, 5 și 6.',
      notes: 'E5 D5 C5 D5 E5 E5 E5:2 / D5 D5 D5:2 E5 G5 G5:2 / E5 D5 C5 D5 E5 E5 E5 E5 / D5 D5 E5 D5 C5:4' },
  };
  const BLUES_HINT = [{ h: 2, d: 'd' }, { h: 3, d: 'd' }, { h: 4, d: 'b' }, { h: 4, d: 'd' }, { h: 5, d: 'd' }, { h: 6, d: 'b' }];

  /* ---------- widgeturi de exercițiu ---------- */
  function trainWidget(root) {
    const steps = h('div.muzicuta-steps',
      h('div.d', MINUS + '123', h('small', '„ta” · tras')), h('div.d', MINUS + '123', h('small', '„ca” · tras')),
      h('div.b', '123', h('small', '„tu” · suflat')), h('div.b', '123', h('small', '„cu” · suflat')));
    const lbl = h('span.num', '80 BPM');
    let accel = false, count = 0;
    const m = S.metronome({ bpm: 80, steps: 4, stepsPerBeat: 2, click: true,
      onSchedule(step, t) {
        const d = step < 2 ? 'd' : 'b', dur = 60 / m.bpm / 2 * 0.62;
        playPos([1, 2, 3].map((x) => ({ h: x, d, bend: 0 })), t, dur, { gain: step % 2 ? 0.06 : 0.1 });
      },
      onStep(step) {
        [...steps.children].forEach((c, i) => c.classList.toggle('on', i === step));
        if (step === 0 && accel && ++count % 2 === 0 && m.bpm < 168) { m.bpm += 4; range.value = m.bpm; lbl.textContent = m.bpm + ' BPM'; }
      },
      onStop() { [...steps.children].forEach((c) => c.classList.remove('on')); btn.textContent = 'Pornește trenul'; btn.setAttribute('aria-pressed', 'false'); } });
    const btn = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (m.toggle()) { btn.textContent = 'Oprește trenul'; btn.setAttribute('aria-pressed', 'true'); } } }, 'Pornește trenul');
    const range = h('input', { type: 'range', min: 50, max: 168, value: 80, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; lbl.textContent = m.bpm + ' BPM'; } });
    const acc = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { accel = !accel; acc.setAttribute('aria-pressed', accel); } }, 'Accelerează treptat');
    const whistle = h('button.btn', { type: 'button', onclick: () => {
      const t = A.now() + 0.03, pos = [{ h: 4, d: 'd', bend: 0 }, { h: 5, d: 'd', bend: 0 }];
      [[0, 0.9], [1.05, 0.35], [1.5, 1.1]].forEach(([s, d]) => playPos(pos, t + s, d, { trem: true }).forEach((v) => { v.setWah(true, t + s); v.setWah(false, t + s + 0.12); }));
    } }, 'Fluierul trenului (' + MINUS + '45)');
    root.append(h('div.stage', h('h3', 'Ritm de tren'),
      h('p.muted.small', 'Metronomul bate timpii; pe fiecare timp încap două acorduri. Doi timpi = „ta-ca tu-cu”: de două ori tras, de două ori suflat, pe găurile 1–2–3.'),
      steps, h('div.row', btn, range, lbl), h('div.row', acc, whistle)));
  }

  function quizWidget(root) {
    let score = 0, total = 0, streak = 0, best = S.store.get('muzicuta.best', 0), withBends = false, timer = 0, q = null;
    const qEl = h('div.muzicuta-q'), opts = h('div.muzicuta-opts'), fb = h('p.small', { 'aria-live': 'polite' }, ' ');
    const sc = h('span.num.small.muted');
    const upd = () => { sc.textContent = 'Scor: ' + score + ' din ' + total + ' · serie: ' + streak + ' · record: ' + best; };
    function next() {
      clearTimeout(timer);
      const pool = [];
      for (let i = 1; i <= 10; i++) for (const d of ['b', 'd']) for (let b = 0; b <= (withBends ? maxBend(i, d) : 0); b++) pool.push({ h: i, d, bend: b });
      let p; do { p = pool[Math.floor(Math.random() * pool.length)]; } while (q && p.h === q.h && p.d === q.d && p.bend === q.bend);
      q = p; const m = midiOf(p.h, p.d, p.bend), right = pc(m);
      const set = new Set([right]); while (set.size < 4) set.add(withBends ? Math.floor(Math.random() * 12) : [0, 2, 4, 5, 7, 9, 11][Math.floor(Math.random() * 7)]);
      const arr = [...set].sort(() => Math.random() - 0.5);
      qEl.textContent = 'Ce notă e ' + p.h + (p.d === 'b' ? ' suflat' : ' tras') + (p.bend ? ' cu bend ' + "'".repeat(p.bend) : '') + '?  (' + tok(p.h, p.d, p.bend) + ')';
      fb.textContent = ' '; fb.className = 'small';
      opts.replaceChildren(...arr.map((x) => h('button.btn', { type: 'button', onclick: (e) => {
        if (opts.dataset.done) return; opts.dataset.done = '1';
        const ok = x === right; total++;
        if (ok) { score++; streak++; if (streak > best) { best = streak; S.store.set('muzicuta.best', best); } } else streak = 0;
        e.currentTarget.classList.add(ok ? 'ok' : 'no');
        [...opts.children].forEach((b, i) => { if (arr[i] === right) b.classList.add('ok'); });
        fb.textContent = (ok ? 'Corect! ' : 'Nu chiar. ') + tok(p.h, p.d, p.bend) + ' = ' + full(m, p.h) + '.';
        playPos([p], 0, 0.7); upd();
        timer = setTimeout(next, ok ? 1100 : 2200);
      } }, x === 6 && p.h === 2 ? 'Fa♯ (F♯)' : RO_FLAT[x] + ' (' + EN_FLAT[x] + ')')));
      delete opts.dataset.done;
    }
    const bendBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { withBends = !withBends; bendBtn.setAttribute('aria-pressed', withBends); next(); } }, 'Include bend-urile');
    root.append(h('div.stage', h('h3', 'Ce notă e?'), qEl, opts, fb, h('div.row', bendBtn, sc)));
    upd(); next(); S.onLeave(() => clearTimeout(timer));
  }

  function earWidget(root) {
    let target = null, score = 0, total = 0, missed = false, wide = false;
    const fb = h('p', { 'aria-live': 'polite' }, 'Apasă „Notă nouă”, ascultă, apoi găsește nota pe muzicuță.');
    const sc = h('span.num.small.muted', 'Scor: 0 din 0');
    const hear = () => { if (target) playPos([target], 0, 0.9); };
    const harp = Harp({ compact: true, hint: 'Găurile 4–7, suflat sau tras.', onPlay(hole, d, bend, m) {
      if (!target) return;
      if (m === midiOf(target.h, target.d, 0)) {
        total++; if (!missed) score++;
        fb.textContent = 'Da! Era ' + tok(target.h, target.d, 0) + ' = ' + full(m) + (missed ? ' (fără punct, n-a fost din prima).' : '. +1 punct.'); fb.className = 'good';
        target = null; harp.hint(null); sc.textContent = 'Scor: ' + score + ' din ' + total;
      } else { missed = true; fb.textContent = 'Ai cântat ' + full(m) + ' – nota căutată e mai ' + (m < midiOf(target.h, target.d, 0) ? 'sus' : 'jos') + '. Mai încearcă.'; fb.className = 'bad'; }
    } });
    const nb = h('button.btn.primary', { type: 'button', onclick: () => {
      const lo = wide ? 1 : 4, hi = wide ? 10 : 7; let p;
      do { p = { h: lo + Math.floor(Math.random() * (hi - lo + 1)), d: Math.random() < 0.5 ? 'b' : 'd', bend: 0 }; } while (target && p.h === target.h && p.d === target.d);
      target = p; missed = false; fb.textContent = 'Ascultă… care gaură e? Suflat sau tras?'; fb.className = ''; hear();
    } }, 'Notă nouă');
    const wb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { wide = !wide; wb.setAttribute('aria-pressed', wide); } }, 'Toate cele 10 găuri');
    root.append(h('div.stage', h('h3', 'După ureche'), fb, harp.el, h('div.row', nb, h('button.btn', { type: 'button', onclick: hear }, 'Mai ascult o dată'), wb, sc)));
  }

  function breathWidget(root) {
    const bar = h('i'), lung = h('div.muzicuta-lung', bar), txt = h('div.muzicuta-q', 'Suflă 4 timpi, trage 4 timpi');
    const m = S.metronome({ bpm: 66, steps: 8, click: true,
      onSchedule(step, t) { if (step % 4 === 0) playPos([{ h: 4, d: step ? 'd' : 'b', bend: 0 }], t, (60 / m.bpm) * 3.8, { gain: 0.13 }); },
      onStep(step) {
        const draw = step >= 4, n = (step % 4) + 1;
        txt.textContent = (draw ? 'Trage (' + MINUS + '4)  ' : 'Suflă (4)  ') + n;
        bar.style.transition = 'width ' + 60 / m.bpm + 's linear'; bar.style.background = draw ? '#6fc3ac' : '#e0a443';
        bar.style.width = (draw ? 8 + n * 23 : 100 - n * 23) + '%';
      },
      onStop() { btn.textContent = 'Pornește exercițiul'; txt.textContent = 'Suflă 4 timpi, trage 4 timpi'; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (m.toggle()) btn.textContent = 'Oprește'; } }, 'Pornește exercițiul');
    root.append(h('div.stage', h('h3', 'Respiră odată cu muzicuța'), txt, lung,
      h('p.muted.small', 'Bara e plămânul tău: se golește când sufli în gaura 4 (Do) și se umple când tragi (Re). Burta iese la tras și se retrage la suflat; umerii stau pe loc.'), h('div.row', btn)));
  }

  function wahWidget(root) {
    const harp = Harp({ compact: true, controls: 'wah', hint: 'Ține o notă cu un deget și apasă butonul de mai jos cu celălalt.' });
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const auto = h('button.btn.primary', { type: 'button', onclick: () => {
      stop(); const t = A.now() + 0.05;
      const vs = playPos([{ h: 4, d: 'd', bend: 0 }], t, 2.6, { closed: true });
      for (let i = 0; i < 6; i++) vs.forEach((v) => { v.setWah(false, t + 0.15 + i * 0.42); v.setWah(true, t + 0.36 + i * 0.42); });
      harp.mark([{ h: 4, d: 'd' }]); harp.say(MINUS + '4', 'wah-wah-wah: mâna se deschide și se închide');
      timers.push(setTimeout(() => harp.clearMarks(), 2700));
    } }, 'Ascultă „wah-wah” pe ' + MINUS + '4');
    const cmp = h('button.btn', { type: 'button', onclick: () => {
      const t = A.now() + 0.05; playPos([{ h: 6, d: 'b', bend: 0 }], t, 1.1); playPos([{ h: 6, d: 'b', bend: 0 }], t + 1.4, 1.6, { trem: true });
      harp.say('6', 'întâi notă dreaptă, apoi cu vibrato de mână');
    } }, 'Notă dreaptă, apoi cu vibrato');
    root.append(h('div.stage', harp.el, h('div.row', auto, cmp)));
    S.onLeave(stop);
  }

  function bluesWidget(root) {
    const FORM = ['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V'];
    const CH = { I: { n: 'Sol (G)', root: 43, riff: MINUS + '2 ' + MINUS + '3 ' + MINUS + '4 ' + MINUS + '3' }, IV: { n: 'Do (C)', root: 48, riff: '4 5 6 5' }, V: { n: 'Re (D)', root: 50, riff: MINUS + '4 ' + MINUS + '5 ' + MINUS + '4 ' + MINUS + '4' } };
    Object.values(CH).forEach((c) => { c.items = parseTab(c.riff); });
    const bars = h('div.muzicuta-bars');
    FORM.forEach((f, i) => bars.append(h('div.' + f, (i + 1) + '. ' + CH[f].n, h('small', 'treapta ' + f))));
    const harp = Harp({ compact: true, controls: 'bend', hint: 'Pornește acompaniamentul și improvizează pe găurile marcate cu punct.' });
    harp.hint(BLUES_HINT);
    let riff = true;
    const lbl = h('span.num', '96 BPM');
    const m = S.metronome({ bpm: 96, steps: 48, click: false,
      onSchedule(step, t) {
        const bar = Math.floor(step / 4), beat = step % 4, c = CH[FORM[bar]], spb = 60 / m.bpm;
        A.pluck(hz(c.root + [0, 4, 7, 9][beat]), { when: t, dur: 1, gain: 0.55, bright: 0.45 });
        A.noise({ when: t, dur: 0.04, gain: beat % 2 ? 0.09 : 0.04, filter: 'highpass', freq: 6500 });
        if (beat % 2) [0, 4, 10].forEach((iv) => A.tone(hz(c.root + 12 + iv), { when: t, dur: 0.12, type: 'triangle', gain: 0.05, release: 0.08 }));
        if (riff) playPos(c.items[beat].pos, t, spb * 0.8, { gain: 0.11 });
      },
      onStep(step) {
        const bar = Math.floor(step / 4);
        [...bars.children].forEach((b, i) => b.classList.toggle('on', i === bar));
        if (riff) harp.mark(CH[FORM[bar]].items[step % 4].pos); else harp.clearMarks();
      },
      onStop() { [...bars.children].forEach((b) => b.classList.remove('on')); harp.clearMarks(); btn.textContent = 'Pornește acompaniamentul'; } });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (m.toggle()) btn.textContent = 'Oprește'; } }, 'Pornește acompaniamentul');
    const rb = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { riff = !riff; rb.setAttribute('aria-pressed', riff); } }, 'Cu riff de muzicuță');
    const range = h('input', { type: 'range', min: 60, max: 140, value: 96, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; lbl.textContent = m.bpm + ' BPM'; } });
    root.append(h('div.stage', h('h3', 'Blues în Sol, 12 măsuri'), bars, h('div.row', btn, rb, range, lbl), harp.el));
  }

  /* ---------- tabul „Hartă de note” ---------- */
  const SCALES = [
    { id: 'none', label: 'Toate notele', set: null },
    { id: 'c', label: 'Do major (poziția 1)', root: 0, set: [0, 2, 4, 5, 7, 9, 11], tab: '4 −4 5 −5 6 −6 −7 7' },
    { id: 'gb', label: 'Blues în Sol (poziția a 2-a)', root: 7, set: [7, 10, 0, 1, 2, 5], tab: "−2 −3' 4 −4' −4 −5 6" },
    { id: 'gp', label: 'Pentatonică majoră în Sol', root: 7, set: [7, 9, 11, 2, 4], tab: "−2 −3'' −3 −4 5 6" },
    { id: 'gm', label: 'Sol mixolidian (poziția a 2-a)', root: 7, set: [7, 9, 11, 0, 2, 4, 5], tab: "−2 −3'' −3 4 −4 5 −5 6" },
  ];
  function renderMap(el) {
    const table = h('table.muzicuta-map'), cells = [];
    const row = (label, d, bend) => {
      const tr = h('tr', h('th', { scope: 'row' }, label));
      for (let i = 1; i <= 10; i++) {
        if (bend > maxBend(i, d)) { tr.append(h('td')); continue; }
        const m = midiOf(i, d, bend);
        const b = h('button.muzicuta-cell' + (bend ? '.bend' : ''), { type: 'button', 'aria-label': tok(i, d, bend) + ' ' + full(m, i), onclick: () => { playPos([{ h: i, d, bend }], 0, 0.7); out.textContent = tok(i, d, bend) + ' = ' + full(m, i) + ' · gaura ' + i + (d === 'b' ? ' suflat' : ' tras') + (bend ? ', bend de ' + bend + (bend > 1 ? ' semitonuri' : ' semiton') : ''); } },
          ro(m, i), h('small', tok(i, d, bend)));
        cells.push({ b, m }); tr.append(h('td', b));
      }
      return tr;
    };
    const nums = h('tr', h('th', { scope: 'row' }, 'Gaura'));
    for (let i = 1; i <= 10; i++) nums.append(h('td.hn', i));
    table.append(row("Bend suflat ''", 'b', 2), row("Bend suflat '", 'b', 1), row('Suflat', 'b', 0), nums, row('Tras', 'd', 0), row("Bend tras '", 'd', 1), row("Bend tras ''", 'd', 2), row("Bend tras '''", 'd', 3));
    const out = h('p.num', { 'aria-live': 'polite' }, 'Atinge o celulă ca să auzi nota.');
    const stab = h('p.muzicuta-tabtxt', ' ');
    const chips = h('div.row');
    const pick = (s) => {
      [...chips.children].forEach((c, i) => c.setAttribute('aria-pressed', SCALES[i] === s));
      cells.forEach((c) => { const on = s.set && s.set.includes(pc(c.m)); c.b.classList.toggle('in', !!on && pc(c.m) !== s.root); c.b.classList.toggle('root', !!on && pc(c.m) === s.root); c.b.classList.toggle('dim', !!s.set && !on); });
      stab.textContent = s.tab ? 'O octavă: ' + s.tab : ' ';
    };
    SCALES.forEach((s) => chips.append(h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(s) }, s.label)));
    el.append(h('div.card', h('h3', 'Toate notele muzicuței în Do'), h('p.muted.small', 'Liniile punctate sunt bend-uri: note obținute coborând nota trasă (găurile 1–6) sau suflată (găurile 8–10). Evidențiază o gamă ca să vezi unde îi sunt notele.'),
      chips, h('div.scroll-x', table), out, h('div.scroll-x', stab)));
    pick(SCALES[0]);
    el.append(h('div.grid',
      h('div.card', h('h3', 'Cum citești tabulatura'), h('div.prose', { html: '<ul><li><b>4</b> – suflă în gaura 4</li><li><b>' + MINUS + '4</b> – trage aer prin gaura 4</li><li><b>' + MINUS + "4'</b> – trage cu bend de un semiton; <b>" + MINUS + "3''</b> – două semitonuri</li><li><b>123</b> – trei găuri deodată (acord)</li></ul>" })),
      h('div.card', h('h3', 'Acorduri'), h('div.prose', { html: '<ul><li><b>123, 456, 789</b> suflat – Do major (Do–Mi–Sol)</li><li><b>' + MINUS + '123</b> sau <b>' + MINUS + '234</b> – Sol major (Re–Sol–Si)</li><li><b>' + MINUS + '2345</b> – Sol7 (Sol–Si–Re–Fa)</li><li><b>' + MINUS + '456</b> – Re minor (Re–Fa–La)</li></ul>' })),
      h('div.card', h('h3', 'Pozițiile'), h('div.prose', { html: '<ul><li><b>Poziția 1</b> (straight harp): cânți în tonalitatea muzicuței – Do major. Nota de bază: 1, 4, 7, 10 suflat.</li><li><b>Poziția a 2-a</b> (cross harp): cânți cu o cvintă mai sus – Sol. Nota de bază: ' + MINUS + '2 (sau 3, 6, 9 suflat). Blues, country, rock.</li></ul>' })),
      h('div.card', h('h3', 'Ce muzicuță iei pentru poziția a 2-a'), h('div.prose', { html: '<table><tr><th>Piesa e în</th><th>Muzicuța</th></tr><tr><td>Sol (G)</td><td>Do (C)</td></tr><tr><td>La (A)</td><td>Re (D)</td></tr><tr><td>Mi (E)</td><td>La (A)</td></tr><tr><td>Re (D)</td><td>Sol (G)</td></tr><tr><td>Do (C)</td><td>Fa (F)</td></tr></table><p class="small muted">Regula: muzicuța e cu o cvartă mai sus decât tonalitatea piesei.</p>' }))));
  }

  /* ---------- lecții ---------- */
  const T = (s) => s.replace(/-(?=\d)/g, MINUS);
  const lessons = [
    { id: 'instrument', title: 'Instrumentul și tonalitățile', level: 1, minutes: 5,
      html: T(`<p>Muzicuța diatonică are <b>10 găuri</b> și 20 de ancii: în fiecare gaură o ancie sună când <b>sufli</b> și alta când <b>tragi</b> aer. Așa încap 19 note diferite, pe trei octave, într-un instrument cât palma.</p>
<p>Fiecare muzicuță e construită într-o singură tonalitate, gravată pe capac. Cursul folosește muzicuța în <b>Do (C)</b> – cea cu care începe aproape toată lumea.</p>
<p>Acordajul se numește <b>Richter</b> și are o logică simplă: orice sufli sună a acord de Do major (Do–Mi–Sol), iar găurile 1–4 trase dau acordul de Sol major. Prețul: în octava de jos lipsesc Fa și La, iar în cea de sus lipsește Si. Octava din mijloc (găurile 4–7) are toate cele șapte note.</p>
<div class="note"><b>Tabulatura din acest curs:</b> un număr înseamnă <b>suflat</b> (4), un număr cu minus înseamnă <b>tras</b> (-4), iar apostroful înseamnă bend (-4'). Mai multe cifre lipite (123) = găuri cântate împreună.</div>`),
      demo(el) { tabPlayer(el, [{ title: 'Toate notele suflate', tab: '1 2 3 4 5 6 7 8 9 10', bpm: 120 }, { title: 'Toate notele trase', tab: T('-1 -2 -3 -4 -5 -6 -7 -8 -9 -10'), bpm: 120 }, { title: 'Acordul suflat și cel tras', tab: T('123:2 -123:2 456:2 -234:2'), bpm: 80 }]); } },
    { id: 'tinere', title: 'Cum o ții', level: 1, minutes: 4,
      html: `<p>Ține muzicuța cu <b>numerele în sus</b> și cu <b>găurile joase (1) în stânga</b>, exact ca pe claviatura pianului: grav la stânga, acut la dreapta.</p>
<ul><li><b>Mâna stângă</b> o prinde ca pe un sandviș: arătătorul deasupra, pe capac, degetul mare dedesubt. Lasă partea din față liberă pentru buze.</li>
<li><b>Mâna dreaptă</b> se așază în spate, cu podul palmei lipit de cel al stângii, formând o cupă. Mai târziu o vei deschide și închide pentru efecte.</li>
<li>Bagă muzicuța <b>adânc între buze</b>, pe partea lor umedă dinăuntru, nu o ține cu buzele strânse la suprafață. Buze relaxate = sunet plin.</li>
<li>Stai drept, cu umerii lăsați. Miști muzicuța cu mâinile, nu capul.</li></ul>
<div class="note">Bate ușor muzicuța de palmă după ce cânți, cu găurile în jos, ca să iasă umezeala. Nu cânta imediat după ce ai mâncat.</div>`,
      demo(el) { tabPlayer(el, [{ title: 'De la grav (stânga) la acut (dreapta)', tab: '1:2 4:2 7:2 10:2', bpm: 90 }]); } },
    { id: 'acorduri', title: 'Suflat și tras: primele acorduri', level: 1, minutes: 6,
      html: T(`<p>Cel mai ușor sunet pe muzicuță e un <b>acord</b>: acoperi cu gura trei găuri și respiri prin ele. Nu sufla tare – respiră prin instrument cald și liniștit, ca atunci când aburești un geam.</p>
<ul><li><b>123 suflat</b> → Do–Mi–Sol = acordul de <b>Do major</b>.</li>
<li><b>-123 tras</b> → Re–Sol–Si = acordul de <b>Sol major</b>.</li>
<li><b>456 suflat</b> e tot Do major, o octavă mai sus; <b>-456 tras</b> e Re minor (Re–Fa–La).</li></ul>
<p>Alternează: suflă doi timpi, trage doi timpi. Nu lua aer pe nas – tot aerul trece prin muzicuță, în ambele sensuri. Instrumentul respiră odată cu tine.</p>`),
      demo(el) { tabPlayer(el, [{ title: 'Suflat – tras', tab: T('123:2 -123:2 123:2 -123:2'), bpm: 72 }, { title: 'Sus, pe 456', tab: T('456:2 -456:2 456:2 -456:2'), bpm: 72 }, { title: 'Jos și sus', tab: T('123 -123 456 -456 456 -123 123:2'), bpm: 80 }]); } },
    { id: 'o-nota', title: 'O singură notă: ambușura', level: 1, minutes: 8,
      html: T(`<p>Melodiile cer note curate, câte una. Sunt două feluri de a izola o gaură:</p>
<p><b>1. Buzele țuguiate.</b> Spune „uuu” și fă gura mică, cât să intre un pai, dar ține muzicuța tot adânc între buze, ușor înclinată cu spatele în sus. Dacă auzi două note, nu strânge buzele mai tare: mișcă muzicuța un milimetru la stânga sau la dreapta.</p>
<p><b>2. Tongue blocking (blocaj cu limba).</b> Deschide gura pe patru găuri și pune limba lată pe cele trei din stânga. Aerul trece doar prin colțul drept al gurii. Pare ciudat la început, dar dă un ton gros și îți permite mai târziu să adaugi acorduri ritmice ridicând limba.</p>
<div class="muzicuta-tb"><div>1</div><div>2</div><div>3</div><div class="open">4</div></div>
<p>Începe cu gaura 4: e în mijloc, cere puțin aer și sună ușor atât suflat (Do), cât și tras (Re). Ține fiecare notă patru timpi și ascultă să nu se audă vecinele.</p>`),
      demo(el) { tabPlayer(el, [{ title: 'Trei găuri, apoi una', tab: '345:2 4:2 345:2 4:2', bpm: 72 }, { title: 'Gaura 4: suflat și tras', tab: T('4:4 -4:4 4:2 -4:2 4:2 -4:2'), bpm: 80 }, { title: 'Găurile 4, 5, 6', tab: T('4:2 -4:2 5:2 -5:2 6:2 -6:2'), bpm: 80 }]); } },
    { id: 'gama', title: 'Gama Do major pe găurile 4–7', level: 1, minutes: 8,
      html: T(`<p>Octava din mijloc are toate notele gamei Do major. Tabulatura:</p>
<p class="muzicuta-tabtxt">4 -4 5 -5 6 -6 -7 7</p>
<p>Do Re Mi Fa Sol La <b>Si Do</b>. Până la gaura 6 mergi „suflat, tras, mută”. La gaura 7 ordinea se <b>inversează</b>: întâi tragi (Si), apoi sufli (Do). De la gaura 7 în sus, nota suflată e mai înaltă decât cea trasă.</p>
<div class="note">Capcana clasică: după -6 (La) nu sufla în 7. Rămâi pe tras, mută o gaură (-7 = Si), și abia apoi suflă (7 = Do). La coborâre: 7 -7 -6 6 -5 5 -4 4.</div>
<p>Cântă rar, cu note egale. Când merge, cântă gama fără să te uiți la tabulatură.</p>`),
      demo(el) { tabPlayer(el, [{ title: 'Urcare', notes: 'C5 D5 E5 F5 G5 A5 B5 C6:2', bpm: 84 }, { title: 'Coborâre', notes: 'C6 B5 A5 G5 F5 E5 D5 C5:2', bpm: 84 }, { title: 'Doar inversarea: 6 −6 −7 7', notes: 'G5 A5 B5 C6:2 C6 B5 A5 G5:2', bpm: 72 }]); } },
    { id: 'respiratie', title: 'Respirația din diafragmă', level: 1, minutes: 5,
      html: `<p>La muzicuță cânți și când expiri, și când inspiri, așa că respirația <i>este</i> tehnica. Aerul vine <b>din burtă</b>, nu din piept.</p>
<ul><li>Pune o mână pe burtă. Când <b>tragi</b>, burta se umflă; când <b>sufli</b>, se retrage. Umerii și pieptul rămân pe loc.</li>
<li>Gâtul stă deschis, ca la căscat. Un gât strâns dă un sunet subțire și note care „cad”.</li>
<li>Cântă încet. Anciile sună cel mai bine la volum mic și mijlociu; forța le dezacordează și le strică.</li>
<li>Dacă te umpli de aer (se întâmplă pe pasaje cu mult tras), lasă să scape puțin aer pe nas în timp ce sufli. Dacă rămâi fără aer, fă invers.</li></ul>`,
      demo(el) { breathWidget(el); } },
    { id: 'prima-melodie', title: 'Prima melodie', level: 1, minutes: 10,
      html: T(`<p>„Mielușelul Mariei” folosește doar trei găuri vecine și patru note: Do (4), Re (-4), Mi (5) și Sol (6). Începe pe <b>5 suflat</b>.</p>
<ul><li>Ascultă o dată întreaga melodie și urmărește gaura aprinsă.</li>
<li>Cântă prima linie singură, rar: <b>5 -4 4 -4 5 5 5</b>.</li>
<li>Notele repetate pe aceeași gaură le desparți spunând în gând „tu-tu-tu”, nu oprind aerul din gât.</li>
<li>Saltul 5 → 6 de la sfârșitul liniei a doua e singurul loc în care sari peste un tras: mută muzicuța, nu capul.</li></ul>`),
      demo(el) { tabPlayer(el, [SONGS.mielul]); } },
    { id: 'tren', title: 'Ritmul de tren', level: 2, minutes: 8,
      html: T(`<p>Trenul e primul ritm al oricărui muzicuțist și cel mai bun exercițiu de respirație. Acoperi găurile <b>1–2–3</b> și respiri ritmic:</p>
<p class="muzicuta-tabtxt">-123 -123 123 123</p>
<p>Două trase, două suflate, la nesfârșit. Articulează cu limba <b>„ta-ca”</b> la tras și <b>„tu-cu”</b> la suflat; primul din fiecare pereche e puțin mai apăsat. Pentru că tragi și sufli la fel de mult, nu rămâi niciodată fără aer.</p>
<ul><li>Pornește rar (70–80 BPM), ca un tren care pleacă din gară, și accelerează treptat.</li>
<li>Fluierul locomotivei: <b>-45</b> tras lung, cu mâna deschizându-se („uaaa”).</li></ul>`),
      demo(el) { trainWidget(el); } },
    { id: 'susanna', title: 'O piesă întreagă: „Oh! Susanna”', level: 2, minutes: 12,
      html: T(`<p>Clasicul muzicuței, scris de Stephen Foster în 1848. Stă întreg pe găurile 4–6, în poziția 1, fără niciun bend.</p>
<ul><li><b>Strofa</b> pornește cu 4 -4 5 și urcă la 6 și -6. Primele două note sunt scurte (optimi) – un mic avânt spre timpul tare.</li>
<li><b>Refrenul</b> („Oh! Susanna…”) începe pe <b>-5</b> (Fa), ținut doi timpi, de două ori; apoi urcă la -6 (La).</li>
<li>Linia a doua și ultima sunt aproape identice cu prima; diferă doar sfârșitul: prima rămâne „în aer” pe -4 (Re), celelalte se așază pe 4 (Do).</li></ul>
<p>Învaț-o pe linii, la 80 BPM, apoi urcă spre 112. Tabulatura de mai jos e calculată automat din notele melodiei.</p>`),
      demo(el) { tabPlayer(el, [SONGS.susanna]); } },
    { id: 'wah', title: 'Efecte de mână: wah și vibrato', level: 2, minutes: 6,
      html: T(`<p>Cupa formată de mâini e „amortizorul” muzicuței. Închisă, sunetul e întunecat și înfundat; deschisă, e strălucitor. Trecerea dintre ele spune <b>„wah”</b>.</p>
<ul><li>Stânga ține muzicuța; dreapta se lipește în spate, cu degetele strânse, fără goluri. Podurile palmelor rămân lipite – ele sunt balamaua.</li>
<li><b>Wah:</b> pornești nota cu cupa închisă și o deschizi ca pe o ușă. Merge cel mai bine pe note lungi trase: -4, -2, -45.</li>
<li><b>Vibrato de mână</b> (tremolo): flutură mâna dreaptă repede, de 5–6 ori pe secundă. Volumul pulsează și nota „cântă”.</li></ul>
<p>Efectul se aude mai tare pe notele joase și când cupa e cu adevărat etanșă.</p>`),
      demo(el) { wahWidget(el); } },
    { id: 'pozitia-2', title: 'Poziția a 2-a și gama de blues', level: 2, minutes: 10,
      html: T(`<p>Pe aceeași muzicuță în Do poți cânta în <b>Sol</b>, dacă îți muți „acasă” pe <b>-2 tras</b>. Asta e <b>poziția a 2-a</b> sau <i>cross harp</i> – felul în care se cântă aproape tot bluesul.</p>
<p>De ce? Notele importante cad pe <b>tras</b>, în găurile joase, unde sună gros și se pot îndoi (bend). Iar acordul de bază, -1234, e chiar Sol major.</p>
<p>Gama de blues în Sol (Sol, Si♭, Do, Re♭, Re, Fa, Sol):</p>
<p class="muzicuta-tabtxt">-2 -3' 4 -4' -4 -5 6</p>
<p>Două note cer bend (-3' și -4'). Până le înveți, folosește varianta fără bend-uri: <b>-2 -3 4 -4 -5 6</b>. Ea are Si natural (-3) în loc de Si♭, deci sună mai degrabă a pentatonică majoră cu Do și Fa, dar merge bine peste acordul de Sol.</p>
<div class="note">În poziția 1 nota de bază e suflată (4). În poziția a 2-a e trasă (-2). Aceeași notă Sol există și la 3 suflat – folosește-o când ai nevoie să scapi de aer.</div>`),
      demo(el) { tabPlayer(el, [
        { title: 'Fără bend-uri', tab: T('-2 -3 4 -4 -5 6:2 6 -5 -4 4 -3 -2:2'), bpm: 92 },
        { title: 'Gama de blues', notes: 'G4 Bb4 C5 Db5 D5 F5 G5:2 / G5 F5 D5 Db5 C5 Bb4 G4:2', pref: 'd', bpm: 84 },
        { title: 'Acordul de acasă', tab: T('-1234:2 -2:2 -1234:2 -2:2'), bpm: 80 },
        { title: 'Un riff', tab: T('-2 -2:.5 -3:.5 -4 -4:.5 -5:.5 6 -5 -4 -2:2'), bpm: 100 }], { controls: 'bend' }); } },
    { id: 'bend', title: 'Bend-ul pe găurile 4 și 1', level: 3, minutes: 12,
      html: T(`<p>Bend-ul coboară o notă trasă schimbând forma gurii, nu forța aerului. E sunetul „plâns” al bluesului și tehnica cea mai grea de până acum – de obicei iese după câteva zile de încercări.</p>
<ul><li>Trage curat <b>-4</b> (Re) spunând „<b>iii</b>”. Fără să te oprești, treci la „<b>uuu</b>” sau „ooo”: limba se retrage și coboară, maxilarul cade puțin. Nota alunecă spre <b>Re♭</b>: asta e <b>-4'</b>.</li>
<li>Alt truc: trage aer ca și cum ai fluiera invers o notă care coboară, sau spune „<b>ii-iu</b>”.</li>
<li>Nu trage mai tare. Fluxul rămâne constant; doar cavitatea gurii se mărește.</li>
<li><b>-1'</b> (Re → Re♭, cu o octavă mai jos) cere o gură și mai „mare”: spune „ooo” din fundul gâtului.</li></ul>
<p>Fiecare gaură are bend-urile ei: -1 și -4 coboară un semiton, -2 două, -3 trei, -6 unul. Găurile 5 și 7 practic nu se îndoaie, iar la 8–10 se îndoaie nota suflată.</p>
<div class="note">Pe muzicuța de mai jos, alege treapta de bend și ține apăsată jumătatea de jos a găurii. Poți schimba treapta în timp ce nota sună.</div>`),
      demo(el) { tabPlayer(el, [
        { title: "−4 → −4' → −4", tab: T("-4:2 -4':2 -4:2 -4':2 -4:2"), bpm: 72 },
        { title: "−1 → −1'", tab: T("-1:2 -1':2 -1:2 -1':2 -1:2"), bpm: 72 },
        { title: 'În gama de blues', notes: 'G4 Bb4 C5 Db5:2 D5:2 Db5 C5 Bb4 G4:2', pref: 'd', bpm: 80 }], { controls: 'bend' }); } },
    { id: 'blues-12', title: 'Blues în 12 măsuri', level: 3, minutes: 12,
      html: T(`<p>Aproape orice blues are aceeași schemă de 12 măsuri, pe trei acorduri. În Sol (poziția a 2-a pe muzicuța în Do):</p>
<table><tr><th>Măsurile</th><th>Acord</th><th>Pe muzicuță</th></tr>
<tr><td>1–4</td><td>Sol (I)</td><td>-2, acord -1234</td></tr>
<tr><td>5–6</td><td>Do (IV)</td><td>4, acord 123 sau 456 suflat</td></tr>
<tr><td>7–8</td><td>Sol (I)</td><td>-2</td></tr>
<tr><td>9</td><td>Re (V)</td><td>-4 (sau -1)</td></tr>
<tr><td>10</td><td>Do (IV)</td><td>4</td></tr>
<tr><td>11–12</td><td>Sol (I), apoi Re (V)</td><td>-2, apoi -4 ca să întoarcă</td></tr></table>
<p>Riff-ul din demo cântă arpegiul fiecărui acord: <b>-2 -3 -4 -3</b> pe Sol, <b>4 5 6 5</b> pe Do, <b>-4 -5 -4 -4</b> pe Re. Ascultă-l de două ori, apoi oprește riff-ul și cântă tu peste acompaniament.</p>
<p>Pentru improvizație: rămâi pe găurile cu punct (-2, -3, 4, -4, -5, 6), cântă fraze scurte și lasă pauze. Dacă îți iese bend-ul, apasă nota -4' înainte de -4.</p>`),
      demo(el) { bluesWidget(el); } },
  ];

  /* ---------- taburi ---------- */
  S.register({
    id: 'muzicuta', name: 'Muzicuță', family: 'Suflători',
    tagline: 'Zece găuri, suflat și tras: de la primul acord la blues în 12 măsuri.',
    intro: 'Muzicuță diatonică în Do, acordaj Richter. Înveți acordurile, notele curate, gama, poziția a 2-a, bend-ul și câteva piese clasice – cu tabulatură pe care o poți asculta.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render(el) {
        const harp = Harp({ controls: 'full', keys: true });
        el.append(h('div.stage', harp.el));
        el.append(h('div.grid',
          h('div.card', h('h3', 'Cu degetul sau mouse-ul'), h('div.prose', { html: '<ul><li>Jumătatea de <b>sus</b> a găurii = suflat, cea de <b>jos</b> = tras.</li><li>Glisează peste găuri fără să ridici degetul.</li><li>Comutatorul „Toată gaura = tras” face ca orice atingere să fie trasă.</li><li>Alege treapta de <b>bend</b> (\', \'\', \'\'\'); o poți schimba și în timp ce nota sună.</li></ul>' })),
          h('div.card', h('h3', 'De la tastatură'), h('div.prose', { html: '<ul><li><kbd>1</kbd>…<kbd>9</kbd>, <kbd>0</kbd> – suflat în găurile 1–10</li><li><kbd>Shift</kbd> + cifră – tras</li><li><kbd>↓</kbd> / <kbd>↑</kbd> – bend mai adânc / înapoi</li><li><kbd>Spațiu</kbd> ținut – mâna închisă (dă-i drumul pentru „wah”)</li><li><kbd>V</kbd> – vibrato de mână</li></ul>' })),
          h('div.card', h('h3', 'Încearcă'), h('div.prose', { html: T('<ul><li>Gama Do major: <b>4 -4 5 -5 6 -6 -7 7</b></li><li>Blues în Sol: <b>-2 -3 4 -4 -5 6</b></li><li>Bend: ține <b>-4</b> și apasă <kbd>↓</kbd></li><li>Acord: apasă împreună <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd></li></ul>') }))));
      } },
      { id: 'harta', label: 'Hartă de note', render: renderMap },
      { id: 'antrenament', label: 'Antrenament', render(el) { quizWidget(el); trainWidget(el); earWidget(el); } },
      { id: 'piese', label: 'Piese', render(el) {
        el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Patru melodii din domeniul public, în poziția 1. Tabulatura e generată din notele melodiei: număr = suflat, ' + MINUS + 'număr = tras. Gaura care sună se aprinde pe muzicuță.'));
        tabPlayer(el, [SONGS.susanna, SONGS.oda, SONGS.sfintii, SONGS.mielul]);
      } },
    ],
  });
})();
