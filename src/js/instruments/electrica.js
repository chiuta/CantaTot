/* SPDX-License-Identifier: Apache-2.0 */
/* Chitară electrică — modul pentru „Școala de instrumente”. Vezi MODULE_API.md. */
(function () {
  'use strict';
  const S = window.School, h = S.h, A = S.audio, M = S.music;
  const ID = 'electrica';

  /* ================= teorie de bază ================= */
  // index = numărul corzii - 1 (coarda 1 = Mi subțire … coarda 6 = Mi gros)
  const OPEN = [64, 59, 55, 50, 45, 40];
  const STR_RO = ['Mi', 'Si', 'Sol', 'Re', 'La', 'Mi'];
  const RO_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const LETTER_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const midiAt = (s, f) => OPEN[s - 1] + f;
  const pc = (m) => ((m % 12) + 12) % 12;
  const roLetter = (m) => M.ro(m) + ' (' + M.name(m, false) + ')';

  /* ================= stil ================= */
  if (!document.getElementById('electrica-style')) {
    const st = document.createElement('style');
    st.id = 'electrica-style';
    st.textContent = `
.electrica-fb{display:grid;user-select:none;-webkit-user-select:none;padding:4px 0 2px}
.electrica-slab{display:grid;place-items:center;height:42px;font:600 .76rem var(--font-body);color:#9db0aa}
.electrica-cell{position:relative;height:42px;border:0;border-right:2px solid #8f9c96;padding:0;margin:0;background:#2a201b;cursor:pointer;touch-action:pan-x;display:grid;place-items:center;min-width:0;border-radius:0;-webkit-tap-highlight-color:transparent}
.electrica-cell::before{content:"";position:absolute;left:0;right:0;top:50%;height:var(--sw,2px);transform:translateY(-50%);background:var(--sc,#d9e2dd);pointer-events:none}
.electrica-cell.nut{background:transparent;border-right:6px solid #e6e0cf}
.electrica-cell.inlay{z-index:1}
.electrica-cell.inlay::after{content:"";position:absolute;left:50%;bottom:-6px;width:11px;height:11px;border-radius:50%;background:#77827d;transform:translateX(-50%);pointer-events:none}
.electrica-cell:focus-visible{outline-offset:-3px;z-index:3}
.electrica-dot{position:relative;z-index:2;min-width:28px;height:28px;padding:0 5px;border-radius:14px;display:none;place-items:center;font:700 .72rem var(--font-body);background:#d9e2dd;color:#14201e;pointer-events:none;white-space:nowrap;transition:transform .1s}
.electrica-dot.show{display:grid}
.electrica-dot.root{background:#e0a443}
.electrica-dot.blue{background:#7fc4f0}
.electrica-dot.dim{background:#3b4d48;color:#e9efe9}
.electrica-dot.hit{background:#5fc391}
.electrica-dot.miss{background:#ef7d70}
.electrica-dot.now{box-shadow:0 0 0 3px #fff}
.electrica-fnum{text-align:center;font-size:.75rem;color:#9db0aa;padding-top:8px}
.electrica-fnum.mark{color:#e0a443;font-weight:700}
.electrica-tab{display:flex;flex-wrap:wrap;gap:4px 0}
.electrica-bar{flex:1 1 270px;max-width:430px;min-width:0}
.electrica-bar svg{display:block;width:100%;height:auto}
.electrica-bar .ln{stroke:#5a6c66;stroke-width:1}
.electrica-bar .bl{stroke:#9db0aa;stroke-width:1.5}
.electrica-bar .bt{stroke:#33443f;stroke-width:1}
.electrica-bar text{font-family:var(--font-body);fill:#e9efe9}
.electrica-bar .fr{font-size:12.5px;font-weight:700;paint-order:stroke;stroke:var(--stage);stroke-width:5px;stroke-linejoin:round}
.electrica-bar .sn{font-size:9px;fill:#9db0aa;font-weight:600}
.electrica-bar .pm{font-size:8px;fill:#e0a443;font-weight:700}
.electrica-bar .pk{font-size:11px;fill:#e0a443;font-weight:700}
.electrica-bar .lb{font-size:11px;fill:#e0a443;font-weight:700}
.electrica-bar .cur{fill:rgba(224,164,67,.3);display:none}
.electrica-bar .cur.on{display:block}
.electrica-read{min-height:1.5em;font-weight:600}
.electrica-big{font:800 2rem/1.1 var(--font-display)}
.electrica-meter{position:relative;height:46px;border:1px solid var(--stage-line);border-radius:8px;margin:4px 36px 18px}
.electrica-meter i{position:absolute;top:0;bottom:0;width:1px;background:#5a6c66}
.electrica-meter span{position:absolute;top:100%;transform:translateX(-50%);font-size:.72rem;color:#9db0aa;white-space:nowrap;padding-top:2px}
.electrica-meter b{position:absolute;top:8px;left:0;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#e0a443;transition-property:left;transition-timing-function:ease-out}
.electrica-guitar{display:block;width:100%;max-width:640px;height:auto}
.electrica-guitar text{font:700 11px var(--font-body);fill:#14201e;text-anchor:middle}
.electrica-legend{columns:2;column-gap:24px;margin:0;padding-left:1.4em;font-size:.9rem}
.electrica-legend li{break-inside:avoid;margin-bottom:4px}
.electrica-chart{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.electrica-chart div{border:1px solid var(--stage-line);border-radius:8px;padding:8px 6px;text-align:center;font-weight:700}
.electrica-chart div small{display:block;font-weight:500;color:#9db0aa;font-size:.72rem}
.electrica-chart div.on{background:#3a2e17;border-color:#e0a443}
.electrica-pick{display:flex;flex-wrap:wrap;gap:8px}
.electrica-sub{font:600 1.15rem var(--font-display);margin:0}
@media (max-width:520px){.electrica-legend{columns:1}.electrica-big{font-size:1.6rem}}
`;
    document.head.append(st);
  }

  /* ================= amplificatorul: lanț propriu ================= */
  const SOUNDS = {
    clean: { label: 'Clean', pre: 1, post: 1.0, lp: 6500, hp: 60, wet: 0.14, drive: false },
    crunch: { label: 'Crunch', pre: 2.6, post: 0.5, lp: 4600, hp: 80, wet: 0.08, drive: true },
    distors: { label: 'Distors', pre: 26, post: 0.24, lp: 3800, hp: 110, wet: 0.06, drive: true },
  };
  let sound = S.store.get(ID + '.sunet', 'crunch');
  if (!SOUNDS[sound]) sound = 'crunch';
  let amp = null;
  const pots = { vol: 1, tone: 20000 };
  let soundSubs = [];

  function driveCurve() {
    const n = 2048, c = new Float32Array(n), k = 3, norm = Math.tanh(k);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(k * x) / norm; }
    return c;
  }
  function getAmp() {
    if (amp) return amp;
    const c = A.ctx(), out = A.out;
    const input = c.createGain(), vol = c.createGain(), hp = c.createBiquadFilter(), pre = c.createGain(), shaper = c.createWaveShaper();
    const mid = c.createBiquadFilter(), lp = c.createBiquadFilter(), tone = c.createBiquadFilter(), post = c.createGain();
    const delay = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
    hp.type = 'highpass'; mid.type = 'peaking'; mid.frequency.value = 850; mid.Q.value = 0.8; mid.gain.value = 3;
    lp.type = 'lowpass'; lp.Q.value = 0.9; tone.type = 'lowpass'; tone.Q.value = 0.5;
    shaper.oversample = '4x'; delay.delayTime.value = 0.11; fb.gain.value = 0.18;
    input.connect(vol); vol.connect(hp); hp.connect(pre); pre.connect(shaper); shaper.connect(mid); mid.connect(lp); lp.connect(tone); tone.connect(post);
    post.connect(out); post.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(out);
    amp = { c, out, input, vol, hp, pre, shaper, lp, tone, post, wet, curve: driveCurve() };
    applySound(true);
    return amp;
  }
  function applySound(now) {
    if (!amp) return;
    const p = SOUNDS[sound], t = amp.c.currentTime, set = (param, v) => (now ? param.setValueAtTime(v, t) : param.setTargetAtTime(v, t, 0.02));
    amp.shaper.curve = p.drive ? amp.curve : null;
    set(amp.pre.gain, p.pre); set(amp.post.gain, p.post); set(amp.lp.frequency, p.lp); set(amp.hp.frequency, p.hp); set(amp.wet.gain, p.wet);
    set(amp.vol.gain, pots.vol); set(amp.tone.frequency, pots.tone);
  }
  function setSound(id) {
    if (!SOUNDS[id]) return;
    sound = id; S.store.set(ID + '.sunet', id); applySound();
    soundSubs = soundSubs.filter((s) => s.el.isConnected); soundSubs.forEach((s) => s.fn());
  }
  function setPots(vol, tone) { pots.vol = vol; pots.tone = tone; applySound(); }

  function soundSwitch() {
    const btns = {}, el = h('div.row', { role: 'group', 'aria-label': 'Sunetul amplificatorului' }, h('span.small.muted', 'Sunet:'));
    Object.keys(SOUNDS).forEach((id) => el.append(btns[id] = h('button.btn', { type: 'button', onclick: () => setSound(id) }, SOUNDS[id].label)));
    const fn = () => Object.keys(btns).forEach((id) => btns[id].setAttribute('aria-pressed', String(id === sound)));
    fn(); soundSubs.push({ el, fn });
    return el;
  }

  /* S.audio.pluck deviat în lanțul nostru: prindem nodurile create în timpul apelului. */
  function capturePluck(freq, opts) {
    const a = getAmp(), c = a.c, res = { src: null, g: null, h: null };
    c.createGain = function () {
      const g = Object.getPrototypeOf(c).createGain.call(c);
      const orig = g.connect;
      g.connect = function (dest) { const args = Array.prototype.slice.call(arguments); if (dest === a.out) args[0] = a.input; return orig.apply(g, args); };
      res.g = g; return g;
    };
    c.createBufferSource = function () { res.src = Object.getPrototypeOf(c).createBufferSource.call(c); return res.src; };
    try { res.h = A.pluck(freq, opts); } finally { delete c.createGain; delete c.createBufferSource; }
    return res;
  }

  /* O notă de chitară electrică. o: when, len (s până la stingere), pm (palm mute), gain, soft */
  function play(midi, o) {
    o = o || {};
    const a = getAmp(), c = a.c, t = Math.max(o.when || 0, c.currentTime);
    const pm = !!o.pm, gain = o.gain == null ? 0.5 : o.gain;
    const r = capturePluck(M.freq(midi), { when: t, dur: 2.6, gain: gain, bright: pm ? 0.28 : o.soft ? 0.45 : 0.85 });
    const len = pm ? 0.07 : Math.min(o.len || 2.2, 2.3);
    const g = r.g, src = r.src;
    if (g) { g.gain.setValueAtTime(gain, t); g.gain.setTargetAtTime(0, t + len, pm ? 0.03 : 0.05); }
    if (src) { try { src.stop(t + len + 0.6); } catch (e) {} }
    let lfo = null;
    const hd = {
      ratio: 1,
      // schimbă înălțimea cu „semi” semitonuri la momentul when; glide > 0 = alunecare (bend / slide), 0 = salt (hammer-on / pull-off)
      pitch(semi, when, glide) {
        if (!src) return;
        const p = src.playbackRate, w = Math.max(when || 0, c.currentTime, t), nr = Math.pow(2, semi / 12);
        p.setValueAtTime(hd.ratio, w);
        if (glide) p.exponentialRampToValueAtTime(nr, w + glide); else p.setValueAtTime(nr, w + 0.001);
        hd.ratio = nr;
      },
      live(semi) {
        if (!src) return;
        const p = src.playbackRate, nr = Math.pow(2, semi / 12);
        p.cancelScheduledValues(c.currentTime); p.setTargetAtTime(nr, c.currentTime, 0.025); hd.ratio = nr;
      },
      vib(when, depth) {
        if (!src || lfo) return;
        const w = Math.max(when || 0, c.currentTime, t), lg = c.createGain();
        lfo = c.createOscillator(); lfo.frequency.value = 5.6;
        lg.gain.setValueAtTime(0, w); lg.gain.linearRampToValueAtTime(depth || 0.012, w + 0.18);
        lfo.connect(lg); lg.connect(src.playbackRate); lfo.start(w); lfo.stop(t + len + 0.6);
      },
      stop(at) {
        const s = Math.max(at || 0, c.currentTime);
        if (g) { g.gain.cancelScheduledValues(s); g.gain.setTargetAtTime(0, s, 0.02); }
        if (src) { try { src.stop(s + 0.15); } catch (e) {} }
        if (lfo) { try { lfo.stop(s + 0.15); } catch (e) {} }
      },
    };
    return hd;
  }
  // power chord: tonică + cvintă (+ octavă) pornind de pe coarda s (4, 5 sau 6)
  function chordShape(s, f, three) {
    const out = [[s, f], [s - 1, f + 2]];
    if (three !== false && s - 2 >= 1) out.push([s - 2, f + 2 + (s - 2 === 2 ? 1 : 0)]);
    return out;
  }
  function playChord(shape, o) {
    o = o || {};
    const t = Math.max(o.when || 0, A.now());
    return shape.map((p, i) => play(midiAt(p[0], p[1]), { when: t + i * 0.012, len: o.len, pm: o.pm, gain: 0.36 }));
  }

  /* ================= tobe și bas sintetizate ================= */
  const drum = {
    k(t) { A.tone(46, { when: t, glideFrom: 150, dur: 0.11, type: 'sine', gain: 0.6, attack: 0.002, release: 0.09 }); },
    s(t) { A.noise({ when: t, dur: 0.15, gain: 0.3, filter: 'bandpass', freq: 1900, q: 0.6 }); A.tone(185, { when: t, dur: 0.05, type: 'triangle', gain: 0.2, attack: 0.002, release: 0.05 }); },
    h(t) { A.noise({ when: t, dur: 0.04, gain: 0.09, filter: 'highpass', freq: 7500 }); },
  };
  const bassNote = (m, t, d) => A.tone(M.freq(m), { when: t, dur: d, type: 'triangle', gain: 0.24, cutoff: 600, attack: 0.008, release: 0.06 });
  const DRUMS = {
    rock: { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    drive: { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    metal: { k: 'x.xx....x.xx....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    half: { k: 'x.........x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    shuffle: { k: 'x.....x.....', s: '...x.....x..', h: 'x.xx.xx.xx.x' },
    click: { k: '', s: '', h: 'x...x...x...x...' },
  };

  /* ================= temporizatoare curate ================= */
  const timers = new Set();
  function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }
  function later(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id); S.onLeave(clearTimers); return id;
  }
  // rulează o listă [{audio(time) -> handle, vis()}] la interval fix; întoarce stop()
  function sequence(items, gap, done) {
    const t0 = A.now() + 0.06, ids = [], hs = []; let dead = false;
    items.forEach((it, i) => {
      const t = t0 + i * gap;
      if (it.audio) { const r = it.audio(t); if (r) hs.push(r); }
      ids.push(setTimeout(() => { if (!dead && it.vis) it.vis(); }, (i * gap + 0.06) * 1000));
    });
    ids.push(setTimeout(() => { if (!dead && done) done(); }, (items.length * gap + 0.1) * 1000));
    const stop = () => { if (dead) return; dead = true; ids.forEach(clearTimeout); hs.forEach((x) => [].concat(x).forEach((y) => y && y.stop && y.stop())); };
    S.onLeave(stop); return stop;
  }

  /* ================= griful ================= */
  const INLAY = [3, 5, 7, 9, 12, 15];
  function fretboard(o) {
    const frets = o.frets || 15, cells = {}, base = {};
    const el = h('div.electrica-fb', { style: { gridTemplateColumns: '34px 38px repeat(' + frets + ', minmax(44px, 1fr))', minWidth: 72 + frets * 44 + 'px' } });
    for (let s = 1; s <= 6; s++) {
      el.append(h('div.electrica-slab', { title: 'Coarda ' + s }, STR_RO[s - 1]));
      for (let f = 0; f <= frets; f++) {
        const dot = h('span.electrica-dot');
        let cls = 'button.electrica-cell' + (f === 0 ? '.nut' : '');
        if ((s === 3 && INLAY.includes(f) && f !== 12) || ((s === 2 || s === 4) && f === 12)) cls += '.inlay';
        const cell = h(cls, {
          type: 'button', 'aria-label': 'Coarda ' + s + ', ' + (f ? 'tasta ' + f : 'liberă') + ': ' + M.ro(midiAt(s, f)),
          onpointerdown: (e) => { if (e.button) return; o.onDown && o.onDown(s, f, e, cell); },
          onclick: (e) => { if (e.detail === 0 && o.onDown) o.onDown(s, f, null, cell); },
        }, dot);
        cell.style.setProperty('--sw', (1 + (s - 1) * 0.5) + 'px'); cell.style.setProperty('--sc', s > 3 ? '#e0a443' : '#d9e2dd');
        cells[s + ':' + f] = { cell, dot };
        el.append(cell);
      }
    }
    el.append(h('div'));
    for (let f = 0; f <= frets; f++) el.append(h('div.electrica-fnum' + (INLAY.includes(f) ? '.mark' : ''), f === 0 ? '' : String(f)));
    function paint(k) {
      const b = base[k], d = cells[k].dot;
      d.className = 'electrica-dot' + (b ? ' show ' + (b.c || '') : ''); d.textContent = b ? b.t : ''; d.style.transform = '';
    }
    const api = {
      el: h('div.scroll-x', el), frets,
      setDots(list) { Object.keys(base).forEach((k) => delete base[k]); list.forEach((d) => { if (cells[d.s + ':' + d.f]) base[d.s + ':' + d.f] = d; }); Object.keys(cells).forEach(paint); },
      press(s, f, text, cls) {
        const k = s + ':' + f; if (!cells[k]) return null; const d = cells[k].dot;
        d.classList.add('show', 'now'); if (cls) d.className = 'electrica-dot show now ' + cls; if (text != null && (!base[k] || cls)) d.textContent = text; return d;
      },
      release(s, f) { const k = s + ':' + f; if (cells[k]) paint(k); },
      flash(s, f, text, cls, ms) { api.press(s, f, text, cls); later(() => api.release(s, f), ms || 350); },
      reveal(s, f) { const c = cells[s + ':' + f]; if (c && c.cell.scrollIntoView) { try { c.cell.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) {} } },
    };
    return api;
  }

  /* ================= tabulatură ================= */
  /* Mini-limbaj: jetoane separate prin spațiu, „|” e doar decor.
     „6/3:2” = coarda 6, tasta 3, durată 2 pași; „5/0+4/2:2” = două note deodată; „r:4” = pauză;
     „C6/3” = power chord cu octavă, „c6/3” = doar tonică + cvintă; prefix „m” = palm mute;
     „3/5h7” hammer-on, „3/7p5” pull-off, „3/5s7” slide, „3/7b2” bend cu 2 semitonuri, sufix „~” vibrato;
     după durată „d”/„u” = pană în jos / în sus. */
  function parseTab(str, def) {
    const notes = []; let t = 0;
    str.split(/\s+/).forEach((tok) => {
      if (!tok || tok === '|') return;
      const m = /^(.+?)(?::(\d+)([du])?)?$/.exec(tok);
      let body = m[1]; const d = m[2] ? +m[2] : def || 2, pick = m[3] || null;
      if (body !== 'r') {
        let pm = false;
        if (body[0] === 'm') { pm = true; body = body.slice(1); }
        let parts;
        if (body[0] === 'C' || body[0] === 'c') {
          const q = body.slice(1).split('/');
          parts = chordShape(+q[0], +q[1], body[0] === 'C').map((p) => p[0] + '/' + p[1]);
        } else parts = body.split('+');
        parts.forEach((p, ci) => {
          const mm = /^(\d)\/(\d+)((?:[hps]\d+)*)(?:b(\d))?(~)?$/.exec(p);
          if (!mm) throw new Error('Tab invalid: ' + tok);
          const f = +mm[2], moves = []; let txt = String(f), prev = f;
          (mm[3].match(/[hps]\d+/g) || []).forEach((x) => { const k = x[0], nf = +x.slice(1); moves.push({ k, f: nf }); txt += (k === 's' ? (nf > prev ? '/' : '\\') : k) + nf; prev = nf; });
          const bend = mm[4] ? +mm[4] : 0;
          if (bend) txt += 'b' + (prev + bend);
          if (mm[5]) txt += '~';
          notes.push({ t, s: +mm[1], f, d, moves, bend, vib: !!mm[5], pm, pick: ci === 0 ? pick : null, txt, ci, chord: parts.length > 1 });
        });
      }
      t += d;
    });
    notes.total = t;
    return notes;
  }
  const rep = (tok, n) => Array(n).fill(tok).join(' ');
  function makeRiff(r) {
    r.spm = r.spm || 16; r.spb = r.spm === 12 ? 3 : 4;
    r.notes = parseTab(r.tab, r.def);
    r.bars = Math.ceil(r.notes.total / r.spm);
    return r;
  }

  function barSVG(riff, b) {
    const spm = riff.spm, cw = 272 / spm, X0 = 30, W = 308, H = 124, y = (s) => 28 + (s - 1) * 15;
    let o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Măsura ' + (b + 1) + '">';
    for (let i = riff.spb; i < spm; i += riff.spb) o += '<line class="bt" x1="' + (X0 + i * cw) + '" x2="' + (X0 + i * cw) + '" y1="' + y(1) + '" y2="' + y(6) + '"/>';
    for (let s = 1; s <= 6; s++) o += '<line class="ln" x1="' + X0 + '" x2="' + (X0 + 272) + '" y1="' + y(s) + '" y2="' + y(s) + '"/><text class="sn" x="2" y="' + (y(s) + 3) + '">' + STR_RO[s - 1] + '</text>';
    o += '<line class="bl" x1="' + X0 + '" x2="' + X0 + '" y1="' + y(1) + '" y2="' + y(6) + '"/><line class="bl" x1="' + (X0 + 272) + '" x2="' + (X0 + 272) + '" y1="' + y(1) + '" y2="' + y(6) + '"/>';
    o += '<rect class="cur" x="' + X0 + '" y="' + (y(1) - 9) + '" width="' + cw + '" height="' + (75 + 18) + '" rx="3"/>';
    const lb = riff.labels && riff.labels[b];
    o += '<text class="lb" x="' + X0 + '" y="11">' + (lb || '') + '</text><text class="sn" x="' + (X0 + 272) + '" y="11" text-anchor="end">' + (b + 1) + '</text>';
    riff.notes.forEach((n) => {
      if (Math.floor(n.t / spm) !== b) return;
      const x = X0 + (n.t - b * spm) * cw + 3;
      o += '<text class="fr" x="' + x + '" y="' + (y(n.s) + 4.5) + '">' + n.txt + '</text>';
      if (n.pm && n.ci === 0) o += '<text class="pm" x="' + x + '" y="' + (H - 6) + '">PM</text>';
      if (n.pick) o += '<text class="pk" x="' + x + '" y="' + (lb ? 22 : 14) + '">' + (n.pick === 'd' ? '⊓' : 'V') + '</text>';
    });
    return o + '</svg>';
  }

  function playTabNote(n, time, sd) {
    const dur = n.d * sd, len = Math.max(0.09, dur * 0.96);
    const hd = play(midiAt(n.s, n.f), { when: time + n.ci * 0.007, len, pm: n.pm, gain: n.chord ? 0.36 : 0.5 });
    const k = n.moves.length;
    n.moves.forEach((m, i) => {
      const w = time + Math.min(((i + 1) * dur) / (k + 1), (i + 1) * 0.26);
      if (m.k === 's') hd.pitch(m.f - n.f, w - 0.07, 0.09); else hd.pitch(m.f - n.f, w, 0);
    });
    if (n.bend) hd.pitch(n.bend, time + 0.04, Math.min(0.28, len * 0.45));
    if (n.vib) hd.vib(time + Math.min(len * 0.45, 0.5), 0.012);
  }

  /* Redă un riff cu cursor peste tobe. o: {sound: false ascunde comutatorul, onBar(b)} */
  function tabPlayer(riff, o) {
    o = o || {};
    const total = riff.bars * riff.spm, byStep = [];
    riff.notes.forEach((n) => (byStep[n.t] = byStep[n.t] || []).push(n));
    const dr = DRUMS[riff.drums || 'rock'];
    let drumsOn = true, gtrOn = true, lastBar = -1;
    const tab = h('div.electrica-tab'), bars = [];
    for (let b = 0; b < riff.bars; b++) { const d = h('div.electrica-bar', { html: barSVG(riff, b) }); bars.push({ el: d, cur: d.querySelector('.cur') }); tab.append(d); }
    const cw = 272 / riff.spm;
    function cursor(step) {
      const b = step < 0 ? -1 : Math.floor(step / riff.spm);
      bars.forEach((x, i) => { x.cur.classList.toggle('on', i === b); if (i === b) x.cur.setAttribute('x', 30 + (step - b * riff.spm) * cw); });
      if (b !== lastBar) {
        lastBar = b;
        if (b >= 0 && bars[b].el.scrollIntoView && riff.bars > 4) { try { bars[b].el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
        if (o.onBar) o.onBar(b);
      }
    }
    const m = S.metronome({
      bpm: riff.bpm, steps: total, stepsPerBeat: riff.spb, click: false,
      onSchedule(step, time) {
        const sd = 60 / m.bpm / riff.spb, i = step % riff.spm;
        if (drumsOn) { if (dr.k[i] === 'x') drum.k(time); if (dr.s[i] === 'x') drum.s(time); if (dr.h[i] === 'x') drum.h(time); }
        if (drumsOn && riff.bass && i % (riff.bassEvery || 2) === 0) { const bm = riff.bass[Math.floor(step / riff.spm)]; if (bm != null) bassNote(bm, time, sd * (riff.bassEvery || 2) * 0.8); }
        if (gtrOn && byStep[step]) byStep[step].forEach((n) => playTabNote(n, time, sd));
      },
      onStep: cursor,
      onStop() { cursor(-1); btn.textContent = 'Redă'; },
    });
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { getAmp(); if (m.toggle()) { btn.textContent = 'Oprește'; } } }, 'Redă');
    const lab = h('span.num.small', riff.bpm + ' BPM');
    const rng = h('input', { type: 'range', min: 40, max: 200, step: 2, value: String(riff.bpm), 'aria-label': 'Tempo', style: { width: '130px' }, oninput: () => { m.bpm = +rng.value; lab.textContent = m.bpm + ' BPM'; } });
    const tg = (label, get, set) => { const b = h('button.btn', { type: 'button', 'aria-pressed': String(get()), onclick: () => { set(!get()); b.setAttribute('aria-pressed', String(get())); } }, label); return b; };
    const el = h('div.col',
      h('div.row', btn, rng, lab, tg('Tobe', () => drumsOn, (v) => (drumsOn = v)), tg('Chitară', () => gtrOn, (v) => (gtrOn = v))),
      o.sound === false ? null : soundSwitch(), tab);
    return { el, stop: () => m.stop(), metro: m };
  }
  // mai multe exerciții într-un singur panou
  function multiTab(box, list, extra) {
    const stage = h('div.stage'), pick = h('div.electrica-pick'), body = h('div.col'), info = h('p.muted.small');
    let cur = null;
    const show = (i) => {
      if (cur) cur.stop();
      [...pick.children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      const r = list[i]; if (r.sound) setSound(r.sound);
      info.textContent = r.hint || ''; cur = tabPlayer(r); body.replaceChildren(cur.el);
    };
    list.forEach((r, i) => pick.append(h('button.btn', { type: 'button', onclick: () => show(i) }, r.title)));
    if (list.length > 1) stage.append(pick);
    stage.append(info, body);
    if (extra) stage.append(extra);
    stage.append(h('p.muted.small', LEGEND));
    box.append(stage); show(0);
  }
  const LEGEND = 'Cum citești: liniile sunt corzile (sus Mi subțire, jos Mi gros), cifrele sunt tastele, 0 = coardă liberă. h = hammer-on, p = pull-off, / și \\ = slide, 7b9 = bend de la tasta 7 până sună ca tasta 9, ~ = vibrato, PM = palm mute, ⊓ = pană în jos, V = pană în sus.';

  /* ================= riff-uri originale ================= */
  const G = 'm6/0:2 m6/0:1 m6/0:1';
  const RIFFS = [
    makeRiff({ id: 'rock', title: 'Asfalt încins', style: 'Rock', bpm: 104, sound: 'crunch', drums: 'rock',
      desc: 'Power chords pe coarda La (La5, Do5, Re5) cu lovituri înăbușite între ele, apoi o frază scurtă pe pentatonica de La minor.',
      focus: 'Alternarea rapidă între power chords deschise și palm mute.',
      tab: 'C5/0:2 mC5/0:1 mC5/0:1 C5/3:2 mC5/0:2 C5/5:3 C5/3:1 r:2 C5/0:2 | C5/0:2 mC5/0:1 mC5/0:1 C5/3:2 mC5/0:2 6/3:2 6/5:2 5/3:2 5/0:2' }),
    makeRiff({ id: 'ocoarda', title: 'Pe un singur fir', style: 'Rock pe o coardă', bpm: 112, sound: 'crunch', drums: 'drive',
      desc: 'Tot riff-ul stă pe coarda Mi groasă: coarda liberă ține pulsul, iar tastele 3, 5 și 7 (Sol, La, Si) desenează melodia.',
      focus: 'Optimi egale cu pana alternată și mutarea mâinii stângi de-a lungul grifului.',
      tab: '6/0:2 6/0:2 6/3:2 6/0:2 6/5:2 6/0:2 6/3:2 6/5:2 | 6/0:2 6/0:2 6/7:2 6/0:2 6/5:2 6/3:2 6/0:4' }),
    makeRiff({ id: 'blues', title: 'Tren de noapte', style: 'Blues shuffle', bpm: 96, spm: 12, sound: 'clean', drums: 'shuffle',
      desc: 'Shuffle în La: coarda La liberă plus tasta 2, apoi 4, pe coarda Re (cvintă, sextă), cu o urcare spre septima mică și un hammer-on Do–Do♯ la final.',
      focus: 'Ritmul de triolet „lung–scurt” și degetul 3 care se întinde până la tasta 4.',
      tab: '5/0+4/2:2 5/0+4/2:1 5/0+4/4:2 5/0+4/4:1 5/0+4/2:2 5/0+4/2:1 5/0+4/4:2 5/0+4/4:1 | 5/0+4/2:2 5/0+4/2:1 5/0+4/4:2 5/0+4/4:1 5/0+4/5:2 5/0+4/4:1 5/3h4:2 4/2:1' }),
    makeRiff({ id: 'punk', title: 'Trei acorduri și un garaj', style: 'Punk', bpm: 168, sound: 'distors', drums: 'drive',
      desc: 'Optimi neîntrerupte, toate cu pana în jos: Mi5, Sol5, La5, apoi Do5 și Si5 pe coarda La.',
      focus: 'Rezistența mâinii drepte și schimbarea acordului exact pe timpul 1.',
      tab: rep('C6/0:2', 8) + ' | ' + rep('C6/3:2', 8) + ' | ' + rep('C6/5:2', 8) + ' | ' + rep('C5/3:2', 4) + ' ' + rep('C5/2:2', 4) }),
    makeRiff({ id: 'metal', title: 'Galop de oțel', style: 'Metal simplu', bpm: 124, sound: 'distors', drums: 'metal',
      desc: 'Ritm de galop (o optime și două șaisprezecimi) cu palm mute pe coarda Mi liberă, tăiat de power chords: Sol5 și Fa♯5, apoi La♯5 și La5.',
      focus: 'Galopul jos–jos–sus cu palma pe punte și accentele deschise.',
      tab: rep(G, 3) + ' c6/3:2 c6/2:2 | ' + rep(G, 2) + ' c6/6:4 c6/5:4' }),
    makeRiff({ id: 'hard', title: 'Scântei', style: 'Hard rock cu legato', bpm: 96, sound: 'crunch', drums: 'half',
      desc: 'Pentatonica de Mi minor în poziție deschisă: hammer-on-uri de pe coardele libere La și Re și un slide Si–Re pe coarda La.',
      focus: 'Hammer-on apăsat, din deget, fără a doua lovitură de pană.',
      tab: '6/0:2 m6/0:1 m6/0:1 5/0h2:2 4/0h2:2 6/0:2 6/3:2 5/0h2:2 4/2:2 | 6/0:2 m6/0:1 m6/0:1 5/0h2:2 4/0h2:2 4/2:2 5/2s5:2 6/0:4' }),
  ];
  const riffById = (id) => RIFFS.find((r) => r.id === id);

  // blues în 12 măsuri în La
  const BLUES_FORM = ['A', 'A', 'A', 'A', 'D', 'D', 'A', 'A', 'E', 'D', 'A', 'E'];
  const BLUES = (function () {
    const root = { A: 5, D: 4, E: 6 }, nm = { A: 'La (A) · I', D: 'Re (D) · IV', E: 'Mi (E) · V' }, bs = { A: 33, D: 38, E: 40 };
    const bar = (ch) => { const s = root[ch], a = s + '/0+' + (s - 1) + '/2', b = s + '/0+' + (s - 1) + '/4'; return rep(a + ':2 ' + a + ':1 ' + b + ':2 ' + b + ':1', 2); };
    return makeRiff({ title: 'Blues în La', bpm: 92, spm: 12, drums: 'shuffle', sound: 'crunch', tab: BLUES_FORM.map(bar).join(' | '), labels: BLUES_FORM.map((c) => nm[c]), bass: BLUES_FORM.map((c) => bs[c]), bassEvery: 3 });
  })();
  const SOLO = makeRiff({ title: 'Primul solo', bpm: 84, drums: 'half', sound: 'crunch', labels: ['La', 'La', 'Re', 'Mi'], bass: [33, 33, 38, 40], bassEvery: 2,
    tab: '3/7b2:4 2/5:2 2/8:2 1/5~:4 r:4 | 2/8p5:2 3/7p5:2 4/7~:4 3/5h7:2 4/7:2 3/5:4 | 3/7:2 2/5:2 3/7b2:4 3/5:2 4/7:2 4/5h7:4 | 2/8:2 2/5:2 3/7p5:2 4/7:2 4/5s7~:8' });

  /* ================= game ================= */
  const SCALES = {
    pmin: { label: 'Pentatonică minoră', iv: [0, 3, 5, 7, 10], deg: ['1', '♭3', '4', '5', '♭7'], anchor: 0, text: 'Tonică, terță mică, cvartă, cvintă, septimă mică. Gama de bază pentru rock și blues.' },
    pmaj: { label: 'Pentatonică majoră', iv: [0, 2, 4, 7, 9], deg: ['1', '2', '3', '5', '6'], anchor: -3, text: 'Tonică, secundă, terță mare, cvintă, sextă. Folosește aceleași cinci tipare ca pentatonica minoră a relativei (cu 3 taste mai jos): se schimbă doar nota pe care te odihnești.' },
    blues: { label: 'Gama de blues', iv: [0, 3, 5, 6, 7, 10], deg: ['1', '♭3', '4', '♭5', '5', '♭7'], anchor: 0, text: 'Pentatonica minoră plus „nota albastră” (cvinta micșorată, marcată cu albastru). E o notă de trecere: nu te opri pe ea.' },
  };
  const WINDOWS = [[0, 3], [2, 5], [4, 8], [7, 10], [9, 12]];
  const FLAT_MINORS = [0, 2, 3, 5, 7, 10]; // tonici minore scrise cu bemoli
  function scaleCells(tonic, type, pos, maxFret) {
    const sc = SCALES[type], R = (tonic + sc.anchor - 4 + 24) % 12, out = [];
    let lo = 0, hi = maxFret;
    if (pos) { lo = R + WINDOWS[pos - 1][0]; hi = R + WINDOWS[pos - 1][1]; if (hi > maxFret) { lo -= 12; hi -= 12; } }
    for (let s = 6; s >= 1; s--) for (let f = Math.max(0, lo); f <= hi; f++) {
      const i = sc.iv.indexOf(pc(midiAt(s, f) - tonic));
      if (i >= 0) out.push({ s, f, i, midi: midiAt(s, f) });
    }
    out.lo = Math.max(0, lo); out.hi = hi;
    return out;
  }
  function scaleWidget(box, o) {
    o = o || {};
    let tonic = o.tonic == null ? 9 : o.tonic, type = o.type || 'pmin', pos = o.pos == null ? 1 : o.pos, deg = false, stopSeq = null;
    const positions = o.positions || [0, 1, 2, 3, 4, 5], types = o.types || Object.keys(SCALES);
    const fb = fretboard({ frets: 15, onDown(s, f) { play(midiAt(s, f)); fb.flash(s, f, M.ro(midiAt(s, f))); } });
    const info = h('p.small'), sub = h('p.muted.small'), posRow = h('div.row');
    const flats = () => FLAT_MINORS.includes(pc(tonic + SCALES[type].anchor));
    const nm = (m, i) => (type === 'blues' && i === 3 && RO_FLAT[pc(m)].length > 2) || flats() ? RO_FLAT[pc(m)] : M.ro(m);
    const playBtn = h('button.btn.primary', { type: 'button', onclick: run }, 'Ascultă gama');
    function draw() {
      if (stopSeq) { stopSeq(); stopSeq = null; playBtn.textContent = 'Ascultă gama'; }
      const cells = scaleCells(tonic, type, pos, 15), sc = SCALES[type];
      fb.setDots(cells.map((c) => ({ s: c.s, f: c.f, t: deg ? sc.deg[c.i] : nm(c.midi, c.i), c: c.i === 0 ? 'root' : type === 'blues' && c.i === 3 ? 'blue' : '' })));
      [...posRow.querySelectorAll('button')].forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.p === pos)));
      info.textContent = sc.label + ' de ' + nm(tonic + 60, 0) + ': ' + sc.iv.map((v, i) => nm(tonic + v + 60, i)).join(' – ') + '.';
      sub.textContent = (pos ? 'Poziția ' + pos + ': tastele ' + cells.lo + '–' + cells.hi + '. ' : 'Toate pozițiile, tastele 0–15. ') + 'Tonica e marcată cu auriu. ' + sc.text;
      playBtn.disabled = !pos;
      if (pos && cells.length) fb.reveal(3, Math.min(15, cells.lo + 2));
    }
    function run() {
      if (stopSeq) { stopSeq(); stopSeq = null; playBtn.textContent = 'Ascultă gama'; return; }
      const seen = {}, up = scaleCells(tonic, type, pos, 15).filter((c) => (seen[c.midi] ? false : (seen[c.midi] = 1))).sort((a, b) => a.midi - b.midi);
      const list = up.concat(up.slice(0, -1).reverse());
      playBtn.textContent = 'Oprește';
      stopSeq = sequence(list.map((c) => ({ audio: (t) => play(c.midi, { when: t, len: 0.5 }), vis: () => fb.flash(c.s, c.f, null, null, 240) })), 0.3, () => { stopSeq = null; playBtn.textContent = 'Ascultă gama'; });
    }
    positions.forEach((p) => posRow.append(h('button.btn', { type: 'button', 'data-p': String(p), onclick: () => { pos = p; draw(); } }, p ? 'Poziția ' + p : 'Tot griful')));
    const ctl = h('div.row');
    if (o.tonicSel !== false) {
      const sel = h('select', { 'aria-label': 'Tonica', onchange: () => { tonic = +sel.value; if (o.remember) S.store.set(ID + '.tonica', tonic); draw(); } });
      for (let i = 0; i < 12; i++) sel.append(h('option', { value: String(i) }, M.RO[i] === RO_FLAT[i] ? M.RO[i] + ' (' + M.SHARP[i] + ')' : M.RO[i] + ' / ' + RO_FLAT[i]));
      sel.value = String(tonic); ctl.append(h('label.field', 'Tonica', sel));
    }
    if (types.length > 1) {
      const sel = h('select', { 'aria-label': 'Gama', onchange: () => { type = sel.value; draw(); } });
      types.forEach((t) => sel.append(h('option', { value: t }, SCALES[t].label)));
      sel.value = type; ctl.append(h('label.field', 'Gama', sel));
    }
    const degBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { deg = !deg; degBtn.setAttribute('aria-pressed', String(deg)); draw(); } }, 'Arată treptele');
    box.append(h('div.stage', ctl.children.length ? ctl : null, posRow, fb.el, h('div.row', playBtn, degBtn, soundSwitch()), info, sub));
    draw();
  }

  /* ================= demo-uri pentru lecții ================= */
  function demoParts(box) {
    const svg = '<svg class="electrica-guitar" viewBox="0 0 640 214" role="img" aria-label="Schema unei chitare electrice cu părțile numerotate">' +
      '<path d="M40 108C40 50 110 40 170 55C200 62 215 60 240 40C262 26 282 40 264 62C252 78 250 88 250 96L250 120C250 130 252 140 264 156C282 180 262 194 240 180C215 162 200 158 170 165C110 182 40 168 40 108Z" fill="#a8452a" stroke="#e9efe9" stroke-width="2"/>' +
      '<rect x="244" y="96" width="300" height="24" fill="#3a2a22" stroke="#e9efe9" stroke-width="1.5"/>' +
      [270, 296, 322, 348, 374, 400, 424, 446, 468, 488, 506, 524].map((x) => '<line x1="' + x + '" x2="' + x + '" y1="96" y2="120" stroke="#9aa7a1" stroke-width="1.5"/>').join('') +
      '<rect x="541" y="95" width="5" height="26" fill="#e6e0cf"/>' +
      '<path d="M546 96L566 86L622 90C632 92 632 104 624 108L566 130L546 120Z" fill="#a8452a" stroke="#e9efe9" stroke-width="2"/>' +
      [572, 590, 608].map((x, i) => '<circle cx="' + x + '" cy="' + (84 - i) + '" r="5" fill="#d9e2dd"/><circle cx="' + (x - 4) + '" cy="' + (130 - i * 7) + '" r="5" fill="#d9e2dd"/>').join('') +
      '<rect x="196" y="88" width="16" height="40" rx="3" fill="#14201e" stroke="#d9e2dd"/><rect x="140" y="88" width="16" height="40" rx="3" fill="#14201e" stroke="#d9e2dd"/>' +
      '<rect x="100" y="90" width="12" height="36" rx="2" fill="#d9e2dd"/>' +
      [0, 1, 2, 3, 4, 5].map((i) => '<line x1="106" x2="544" y1="' + (99 + i * 3.6) + '" y2="' + (99 + i * 3.6) + '" stroke="' + (i < 3 ? '#e9efe9' : '#e0a443') + '" stroke-width="' + (0.7 + i * 0.18) + '"/>').join('') +
      '<circle cx="112" cy="150" r="9" fill="#14201e" stroke="#d9e2dd"/><circle cx="146" cy="158" r="9" fill="#14201e" stroke="#d9e2dd"/>' +
      '<line x1="186" y1="150" x2="196" y2="138" stroke="#d9e2dd" stroke-width="3" stroke-linecap="round"/><circle cx="196" cy="138" r="3.5" fill="#d9e2dd"/>' +
      '<circle cx="66" cy="140" r="6" fill="#14201e" stroke="#d9e2dd"/>' +
      [[1, 70, 80], [2, 204, 74], [3, 148, 74], [4, 106, 74], [5, 112, 176], [6, 148, 184], [7, 200, 162], [8, 60, 162], [9, 400, 80], [10, 543, 138], [11, 600, 62]]
        .map((p) => '<circle cx="' + p[1] + '" cy="' + p[2] + '" r="9" fill="#e0a443"/><text x="' + p[1] + '" y="' + (p[2] + 4) + '">' + p[0] + '</text>').join('') +
      '</svg>';
    const legend = h('ol.electrica-legend', ['Corp', 'Doza de grif', 'Doza de punte', 'Punte', 'Potențiometru de volum', 'Potențiometru de ton', 'Selector de doze', 'Mufă jack (ieșire)', 'Grif cu taste', 'Prag', 'Cap cu chei de acordaj'].map((t) => h('li', t)));
    let pk = 'ambele', vol = 1, tone = 1;
    const PK = { grif: ['Doza de grif', 2400], ambele: ['Ambele doze', 4200], punte: ['Doza de punte', 9000] };
    const apply = () => setPots(0.08 + vol * 0.92, Math.min(PK[pk][1], 500 * Math.pow(18, tone)));
    const row = h('div.row');
    Object.keys(PK).forEach((k) => row.append(h('button.btn', { type: 'button', 'data-k': k, 'aria-pressed': String(k === pk), onclick: () => { pk = k; [...row.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k))); apply(); strum(); } }, PK[k][0])));
    const strum = () => { apply(); [[5, 0], [4, 2], [3, 2], [2, 1], [1, 0]].forEach((p, i) => play(midiAt(p[0], p[1]), { when: A.now() + i * 0.035, gain: 0.34, len: 1.8 })); };
    const volR = h('input', { type: 'range', min: 0, max: 100, value: '100', 'aria-label': 'Volum', oninput: () => { vol = volR.value / 100; apply(); } });
    const toneR = h('input', { type: 'range', min: 0, max: 100, value: '100', 'aria-label': 'Ton', oninput: () => { tone = toneR.value / 100; apply(); } });
    S.onLeave(() => setPots(1, 20000));
    box.append(h('div.stage', h('div', { html: svg }), legend,
      h('h3.electrica-sub', 'Încearcă dozele și potențiometrele'), row,
      h('div.row', h('label.field', 'Volum', volR), h('label.field', 'Ton', toneR), h('button.btn.primary', { type: 'button', onclick: strum }, 'Ciupește un acord')),
      soundSwitch(),
      h('p.muted.small', 'Pune sunetul pe Crunch și dă volumul chitarei la jumătate: distorsiunea se curăță. Așa își controlează chitariștii sunetul direct din instrument.')));
  }

  function demoPower(box) {
    let root = [6, 3], three = true;
    const fb = fretboard({ frets: 12, onDown(s, f) { if (s < 5 || f > 10) { play(midiAt(s, f)); fb.flash(s, f, M.ro(midiAt(s, f))); return; } root = [s, f]; draw(); hit(); } });
    const read = h('p.electrica-read');
    const shape = () => chordShape(root[0], root[1], three);
    function draw() {
      const sh = shape(), m = midiAt(root[0], root[1]);
      fb.setDots(sh.map((p, i) => ({ s: p[0], f: p[1], t: ['1', '5', '8'][i], c: i === 0 ? 'root' : '' })));
      read.textContent = M.ro(m) + '5 (' + M.name(m, false) + '5): ' + sh.map((p) => M.ro(midiAt(p[0], p[1]))).join(' + ') + ' · tonica pe coarda ' + root[0] + ', ' + (root[1] ? 'tasta ' + root[1] : 'coardă liberă');
      [...pick.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === root.join(':'))));
    }
    const hit = (pm) => playChord(shape(), { pm });
    const pick = h('div.electrica-pick');
    [[6, 0], [6, 1], [6, 3], [6, 5], [5, 0], [5, 2], [5, 3], [5, 5]].forEach((r) => { const m = midiAt(r[0], r[1]); pick.append(h('button.btn', { type: 'button', 'data-k': r.join(':'), onclick: () => { root = r; draw(); hit(); } }, M.ro(m) + '5 (' + M.name(m, false) + '5)')); });
    const tb = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { three = !three; tb.setAttribute('aria-pressed', String(three)); draw(); } }, 'Cu octavă');
    box.append(h('div.stage', pick, fb.el, read,
      h('div.row', h('button.btn.primary', { type: 'button', onclick: () => hit() }, 'Lovește acordul'), h('button.btn', { type: 'button', onclick: () => hit(true) }, 'Cu palm mute'), tb),
      soundSwitch(), h('p.muted.small', 'Apasă orice tastă de pe coardele 6 sau 5 ca să muți tiparul acolo. 1 = tonica (degetul 1), 5 = cvinta (degetul 3), 8 = octava (degetul 4).')));
    draw();
  }

  function demoBend(box) {
    const dot = h('b'), meter = h('div.electrica-meter', h('i', { style: { left: '50%' } }),
      h('span', { style: { left: '0%' } }, 'Re · tasta 7'), h('span', { style: { left: '50%' } }, '+ semiton'), h('span', { style: { left: '100%' } }, '+ ton = Mi'), dot);
    const move = (semi, ms, delay) => later(() => { dot.style.transitionDuration = ms + 'ms'; dot.style.left = (semi / 2) * 100 + '%'; }, delay || 0);
    const D = 62;
    const acts = [
      ['Nota de pornire (tasta 7)', () => { move(0, 0); play(D); }],
      ['Nota-țintă (tasta 9)', () => { move(2, 0); play(D + 2); }],
      ['Bend de un ton', () => { move(0, 0); const n = play(D); n.pitch(2, A.now() + 0.12, 0.3); move(2, 300, 130); }],
      ['Bend de un semiton', () => { move(0, 0); const n = play(D); n.pitch(1, A.now() + 0.12, 0.25); move(1, 250, 130); }],
      ['Bend și revenire', () => { move(0, 0); const n = play(D), t = A.now(); n.pitch(2, t + 0.12, 0.3); n.pitch(0, t + 0.95, 0.3); move(2, 300, 130); move(0, 300, 950); }],
      ['Bend cu vibrato', () => { move(0, 0); const n = play(D), t = A.now(); n.pitch(2, t + 0.12, 0.3); n.vib(t + 0.6, 0.016); move(2, 300, 130); }],
      ['Bend prea scurt (fals)', () => { move(0, 0); const n = play(D); n.pitch(1.5, A.now() + 0.12, 0.3); move(1.5, 300, 130); }],
    ];
    box.append(h('div.stage', h('p.small', 'Coarda 3 (Sol), tasta 7. Ascultă întâi nota-țintă, apoi bend-ul: trebuie să ajungă exact la aceeași înălțime.'), meter,
      h('div.electrica-pick', acts.map((a, i) => h('button.btn' + (i === 2 ? '.primary' : ''), { type: 'button', onclick: a[1] }, a[0]))), soundSwitch()));
    multiTab(box, [makeRiff({ title: 'Frază cu bend', bpm: 80, drums: 'half', hint: 'Bend pe timpul 1, apoi două note din poziția 1 a pentatonicii de La minor.', tab: '3/7b2:4 2/5:2 2/8:2 3/7b2:4 3/5:4' })]);
  }

  function demoSlideVib(box) {
    const acts = [
      ['Slide în sus (5 → 7)', () => { const n = play(60); n.pitch(2, A.now() + 0.25, 0.1); }],
      ['Slide în jos (7 → 5)', () => { const n = play(62); n.pitch(-2, A.now() + 0.25, 0.1); }],
      ['Slide lung (5 → 12)', () => { const n = play(60); n.pitch(7, A.now() + 0.2, 0.28); }],
      ['Notă fără vibrato', () => { play(62); }],
      ['Vibrato îngust', () => { play(62).vib(A.now() + 0.25, 0.008); }],
      ['Vibrato larg', () => { play(62).vib(A.now() + 0.25, 0.022); }],
    ];
    box.append(h('div.stage', h('p.small', 'Toate exemplele sunt pe coarda 3 (Sol): tasta 5 = Do, tasta 7 = Re.'),
      h('div.electrica-pick', acts.map((a) => h('button.btn', { type: 'button', onclick: a[1] }, a[0]))), soundSwitch()));
    multiTab(box, [makeRiff({ title: 'Slide și vibrato', bpm: 76, drums: 'half', hint: 'Alunecă în notă, apoi ține-o cu vibrato.', tab: '3/5s7:4 3/7~:4 3/7s5:4 4/7~:4' })]);
  }

  function demoBlues(box) {
    const chart = h('div.electrica-chart');
    const nm = { A: ['La', 'I'], D: ['Re', 'IV'], E: ['Mi', 'V'] };
    BLUES_FORM.forEach((c, i) => chart.append(h('div', nm[c][0], h('small', 'măsura ' + (i + 1) + ' · ' + nm[c][1]))));
    const p = tabPlayer(BLUES, { onBar: (b) => [...chart.children].forEach((d, i) => d.classList.toggle('on', i === b)) });
    setSound(BLUES.sound);
    box.append(h('div.stage', h('h3.electrica-sub', 'Forma: 12 măsuri'), chart, p.el, h('p.muted.small', LEGEND)));
  }

  /* ================= lecții ================= */
  const lessons = [
    { id: 'parti', title: 'Părțile chitarei electrice și amplificatorul', level: 1, minutes: 6,
      html: `<p>Chitara electrică aproape că nu se aude singură. Corzile de metal vibrează deasupra <strong>dozelor</strong> (magneți înfășurați cu sârmă), care transformă vibrația în semnal electric. Semnalul pleacă prin cablu la <strong>amplificator</strong>, iar acolo se naște de fapt sunetul.</p>
<ul><li><strong>Dozele.</strong> Doza de lângă grif sună cald și rotund; doza de lângă punte sună tăios și strălucitor. Dozele simple (single-coil) sunt clare și sticloase, cele duble (humbucker) sunt mai groase și fără bâzâit.</li>
<li><strong>Selectorul de doze</strong> alege ce doză ascultă amplificatorul: grif, punte sau amândouă.</li>
<li><strong>Potențiometrele.</strong> Volumul reduce semnalul (și, pe un amplificator saturat, curăță distorsiunea). Tonul taie frecvențele înalte.</li>
<li><strong>Amplificatorul</strong> are de obicei Gain (câtă distorsiune), Bass / Middle / Treble (egalizare) și Volume sau Master (cât de tare).</li></ul>
<p>Acordajul standard este același ca la chitara acustică, de la coarda 6 (cea groasă) la coarda 1: <strong>Mi La Re Sol Si Mi</strong> (E2 A2 D3 G3 B3 E4).</p>
<p class="note">Ordinea de pornire: cablul în chitară, cablul în amplificator, volumul amplificatorului la zero, abia apoi pornești și urci încet. La oprire, invers.</p>`,
      demo: demoParts },
    { id: 'sunet', title: 'Clean, crunch, distors: cele trei sunete de bază', level: 1, minutes: 6,
      html: `<p>Când semnalul chitarei e mai puternic decât poate duce amplificatorul, vârfurile undei se turtesc. Asta e <strong>distorsiunea</strong>: sunetul devine mai gros, mai lung și mai agresiv.</p>
<table><tr><th>Sunet</th><th>Gain</th><th>La ce e bun</th></tr>
<tr><td>Clean</td><td>mic</td><td>acorduri complete, arpegii, funk, blues liniștit</td></tr>
<tr><td>Crunch</td><td>mediu</td><td>rock clasic, blues-rock; reacționează la cât de tare lovești</td></tr>
<tr><td>Distors</td><td>mare</td><td>power chords, riff-uri grele, solo-uri cu sustain lung</td></tr></table>
<p>Regula de aur: <strong>cu cât ai mai multă distorsiune, cu atât cânți mai puține note deodată</strong>. Un acord complet de șase corzi sună clar pe clean și tulbure pe distors; de aceea rockul folosește power chords.</p>
<p class="note">Distorsiunea amplifică și zgomotele. Corzile pe care nu le cânți trebuie atinse ușor (înăbușite) cu degetele libere ale mâinii stângi și cu palma dreaptă.</p>`,
      demo(box) {
        multiTab(box, [makeRiff({ title: 'Același riff, trei sunete', bpm: 92, hint: 'Pornește redarea și comută între Clean, Crunch și Distors în timp ce riff-ul merge.', tab: 'C6/0:4 C6/3:2 C6/5:4 C6/3:2 C6/0:4 | 6/0:2 6/3:2 6/5:2 5/3:2 5/5:2 5/3:2 6/5:4' })]);
      } },
    { id: 'pana', title: 'Pana și lovitura alternată', level: 1, minutes: 8,
      html: `<p>Ține pana între buricul degetului mare și latura arătătorului, cu doar 2–3 mm de vârf la vedere. Strânge cât să nu-ți scape, nu mai mult. Mișcarea pornește din încheietură, nu din cot.</p>
<p><strong>Lovitura alternată</strong> (alternate picking) înseamnă jos, sus, jos, sus, fără excepție: în jos pe timp, în sus pe „și”. Mâna se mișcă precum un pendul, chiar și atunci când schimbi coarda. Așa ajungi la viteză fără efort.</p>
<ul><li>⊓ = pană în jos (spre podea)</li><li>V = pană în sus</li></ul>
<p>Cântă cele trei exerciții încet, cu toba. Urcă tempoul doar când toate notele sună egal de tare.</p>
<p class="note">Greșeala clasică: două lovituri în jos la rând când treci pe altă coardă. Numără cu voce tare „jos-sus-jos-sus”.</p>`,
      demo(box) {
        const alt = (list) => list.map((p, i) => p + ':2' + (i % 2 ? 'u' : 'd')).join(' ');
        multiTab(box, [
          makeRiff({ title: '1. O singură coardă', bpm: 80, drums: 'click', hint: 'Coarda Mi groasă, liberă: opt optimi pe măsură.', tab: alt(Array(16).fill('6/0')) }),
          makeRiff({ title: '2. Schimb de coarde', bpm: 80, drums: 'click', hint: 'Patru note pe fiecare coardă liberă. Pendulul nu se oprește la schimbare.', tab: alt([6, 5, 4, 3].reduce((a, s) => a.concat(Array(4).fill(s + '/0')), [])) }),
          makeRiff({ title: '3. Păianjenul', bpm: 72, drums: 'click', hint: 'Tastele 5-6-7-8 cu degetele 1-2-3-4, câte un deget pe tastă.', tab: alt([6, 5, 4, 3].reduce((a, s) => a.concat([5, 6, 7, 8].map((f) => s + '/' + f)), [])) }),
        ]);
      } },
    { id: 'power', title: 'Power chords: acordurile de cvintă', level: 1, minutes: 8,
      html: `<p>Un <strong>power chord</strong> are doar două note diferite: <strong>tonica</strong> și <strong>cvinta perfectă</strong> (la 7 semitonuri deasupra), de obicei dublate cu octava tonicii. Se notează cu cifra 5: Sol5 (G5), La5 (A5).</p>
<p>Pentru că nu are terță, nu este nici major, nici minor. Tocmai de aceea rămâne limpede sub distorsiune și merge peste aproape orice.</p>
<p><strong>Tiparul</strong> (tonica pe coarda 6 sau 5):</p>
<ul><li>degetul 1 pe tonică;</li><li>degetul 3 cu o coardă mai jos (mai subțire) și două taste mai sus: cvinta;</li><li>degetul 4 sub degetul 3, pe coarda următoare, aceeași tastă: octava.</li></ul>
<p>Tiparul e <strong>mutabil</strong>: îl păstrezi neschimbat și doar îl deplasezi. Pe coarda 6: tasta 1 = Fa5, 3 = Sol5, 5 = La5, 7 = Si5, 8 = Do5. Pe coarda 5: tasta 2 = Si5, 3 = Do5, 5 = Re5, 7 = Mi5. Cu coarda liberă ai Mi5 (coarda 6) și La5 (coarda 5).</p>
<p class="note">Lovește numai cele două sau trei corzi ale acordului. Degetul 1 atinge ușor corzile de dedesubt ca să nu sune.</p>`,
      demo: demoPower },
    { id: 'palm', title: 'Palm mute și ritmul în optimi', level: 1, minutes: 7,
      html: `<p><strong>Palm mute</strong> (PM) este sunetul înfundat, „ciocănit”, al rockului și al metalului. Așezi marginea palmei drepte (partea dinspre degetul mic) chiar pe locul unde corzile ies din punte și lovești cu pana ca de obicei.</p>
<ul><li>Prea în spate, pe punte: nu se schimbă nimic.</li><li>Prea în față, spre doze: nota moare de tot.</li><li>Locul bun e o fâșie de câțiva milimetri; caută-l cu urechea.</li></ul>
<p>Farmecul vine din <strong>contrast</strong>: note înăbușite pe care le spargi cu un acord deschis, ridicând palma o clipă. În tabulatură, notele cu „PM” dedesubt se cântă înăbușit.</p>
<p class="note">Folosește doar pana în jos la început. La palm mute, loviturile în jos sună mai plin și mai egal.</p>`,
      demo(box) {
        multiTab(box, [
          makeRiff({ title: '1. Deschis, apoi PM', bpm: 96, sound: 'distors', hint: 'Patru optimi deschise, patru cu palma pe punte. Ascultă diferența.', tab: rep('c6/0:2', 4) + ' ' + rep('mc6/0:2', 4) }),
          makeRiff({ title: '2. Accente', bpm: 104, sound: 'distors', hint: 'Ridică palma doar pe acordurile fără PM.', tab: 'mc6/0:2 mc6/0:2 c6/0:2 mc6/0:2 mc6/0:2 mc6/0:2 c6/3:2 c6/5:2 | mc6/0:2 mc6/0:2 c6/0:2 mc6/0:2 mc6/0:2 mc6/0:2 c6/5:2 c6/3:2' }),
          makeRiff({ title: '3. Galop', bpm: 108, sound: 'distors', drums: 'metal', hint: 'O optime și două șaisprezecimi: jos, jos-sus.', tab: rep(G, 3) + ' c6/3:4 | ' + rep(G, 3) + ' c6/5:4' }),
        ]);
      } },
    { id: 'ocoarda', title: 'Riff-uri pe o singură coardă', level: 1, minutes: 8,
      html: `<p>Un <strong>riff</strong> este un motiv scurt care se repetă și ține piesa în picioare. Multe riff-uri mari stau pe o singură coardă groasă: coarda liberă bate pulsul, iar câteva taste desenează melodia.</p>
<p>Pe coarda Mi groasă, tastele <strong>0, 3, 5, 7, 10, 12</strong> dau Mi, Sol, La, Si, Re, Mi: pentatonica minoră de Mi, întinsă pe lungimea grifului. Pe coarda La, aceleași taste dau La, Do, Re, Mi, Sol, La: pentatonica minoră de La.</p>
<ul><li>Cântă cu degetul 1 și cu degetul 3, mutând toată mâna, nu întinzând degetele.</li><li>Păstrează optimile egale cu pana alternată sau numai în jos, pentru un sunet mai apăsat.</li><li>Încearcă aceleași riff-uri cu palm mute pe coarda liberă.</li></ul>
<p class="note">După ce le știi, inventează-ți propriul riff: păstrează ritmul și schimbă ordinea tastelor 0, 3, 5 și 7.</p>`,
      demo(box) {
        multiTab(box, [
          Object.assign({}, riffById('ocoarda'), { title: 'Pe coarda Mi', hint: 'Mi, Sol, La, Si pe coarda 6.' }),
          makeRiff({ title: 'Pe coarda La', bpm: 108, sound: 'crunch', drums: 'drive', hint: 'Același principiu, cu o coardă mai sus: La, Do, Re, Mi.', tab: '5/0:2 5/0:2 5/3:2 5/5:2 5/0:2 5/0:2 5/7:2 5/5:2 | 5/0:2 5/0:2 5/3:2 5/5:2 5/7:2 5/5:2 5/3:4' }),
        ]);
      } },
    { id: 'penta', title: 'Pentatonica minoră: pozițiile 1 și 2', level: 2, minutes: 10,
      html: `<p>Pentatonica minoră are cinci note: <strong>tonică, terță mică, cvartă, cvintă, septimă mică</strong>. În La: <strong>La, Do, Re, Mi, Sol</strong>. Este gama din care sunt făcute cele mai multe solo-uri de rock și blues.</p>
<p><strong>Poziția 1</strong> în La începe la tasta 5, cu tonica sub degetul 1 pe coarda 6. Câte două note pe fiecare coardă:</p>
<table><tr><th>Coarda</th><th>Taste</th><th>Degete</th></tr>
<tr><td>6 (Mi)</td><td>5, 8</td><td>1, 4</td></tr><tr><td>5 (La)</td><td>5, 7</td><td>1, 3</td></tr><tr><td>4 (Re)</td><td>5, 7</td><td>1, 3</td></tr>
<tr><td>3 (Sol)</td><td>5, 7</td><td>1, 3</td></tr><tr><td>2 (Si)</td><td>5, 8</td><td>1, 4</td></tr><tr><td>1 (Mi)</td><td>5, 8</td><td>1, 4</td></tr></table>
<p><strong>Poziția 2</strong> pornește de unde se termină prima (tastele 7–10): coarda 6: 8, 10; coarda 5: 7, 10; coarda 4: 7, 10; coarda 3: 7, 9; coarda 2: 8, 10; coarda 1: 8, 10. Notele de sus ale poziției 1 sunt notele de jos ale poziției 2.</p>
<p class="note">Învață tiparul urcând și coborând, cu pana alternată. Apoi caută cele trei tonici (La) din poziția 1: coarda 6 tasta 5, coarda 4 tasta 7, coarda 1 tasta 5. Pe ele se termină frazele.</p>`,
      demo(box) { scaleWidget(box, { tonic: 9, type: 'pmin', pos: 1, positions: [1, 2], tonicSel: false, types: ['pmin'] }); } },
    { id: 'legato', title: 'Hammer-on și pull-off', level: 2, minutes: 8,
      html: `<p><strong>Legato</strong> înseamnă note legate, cântate numai din mâna stângă, fără lovitură de pană pentru fiecare.</p>
<ul><li><strong>Hammer-on (h).</strong> Ciupești o notă, apoi lovești coarda ca un ciocănel cu alt deget, mai sus pe aceeași coardă. „5h7”: ciupești tasta 5, ciocănești tasta 7 cu degetul 3. Lovește cu vârful, aproape de bara de metal, hotărât.</li>
<li><strong>Pull-off (p).</strong> Invers: ții ambele degete pe coardă, ciupești nota de sus și apoi tragi degetul puțin în jos, spre podea, ca și cum ai ciupi coarda cu el. „7p5”: sună 7, apoi 5. Degetul de la tasta 5 trebuie să fie deja apăsat.</li></ul>
<p>Combinate rapid (5h7p5) dau fraze fluide, iar repetate la nesfârșit formează un <strong>tril</strong>.</p>
<p class="note">Ținta: nota a doua să sune la fel de tare ca prima. Cu distors e mai ușor; exersează și pe clean, ca să-ți întărești degetele.</p>`,
      demo(box) {
        multiTab(box, [
          makeRiff({ title: '1. Hammer-on', bpm: 76, drums: 'half', hint: 'Poziția 1 a pentatonicii de La minor, urcând.', tab: '6/5h8:4 5/5h7:4 4/5h7:4 3/5h7:4 | 2/5h8:4 1/5h8:4 2/5h8:4 3/5h7:4' }),
          makeRiff({ title: '2. Pull-off', bpm: 76, drums: 'half', hint: 'Aceeași poziție, coborând. Ambele degete apăsate înainte să ciupești.', tab: '1/8p5:4 2/8p5:4 3/7p5:4 4/7p5:4 | 5/7p5:4 6/8p5:4 5/7p5:4 4/7p5:4' }),
          makeRiff({ title: '3. Împreună', bpm: 80, drums: 'half', hint: 'O singură lovitură de pană pentru trei note.', tab: '3/5h7p5:4 4/7:4 3/5h7p5:4 4/7:4 | 2/5h8p5:4 3/7:4 3/5h7p5:4 4/7:4' }),
        ]);
      } },
    { id: 'bend', title: 'Bending: îndoirea corzii', level: 2, minutes: 10,
      html: `<p>La <strong>bend</strong> împingi coarda de-a lungul tastei, perpendicular pe grif, ca să-i crești tensiunea și deci înălțimea. Este tehnica prin care chitara electrică „cântă” ca o voce.</p>
<ul><li><strong>Bend de un ton</strong>: nota urcă două semitonuri, adică sună ca tasta aflată cu două mai sus. „7b9” = bend la tasta 7 până sună ca tasta 9.</li>
<li><strong>Bend de un semiton</strong>: sună ca tasta următoare.</li>
<li><strong>Bend și revenire</strong>: urci, apoi lași coarda să coboare fără s-o mai ciupești.</li></ul>
<p><strong>Cum:</strong> apasă cu degetul 3 și pune degetele 2 și 1 în spatele lui, pe aceeași coardă, ca să împingă toate trei. Degetul mare se agață peste marginea grifului. Mișcarea vine din rotirea încheieturii, ca la o clanță, nu din degete. Coardele 1–3 se împing în sus (spre tavan), coardele groase se trag în jos.</p>
<p class="note">Un bend fals se aude imediat. Cântă întâi nota-țintă (două taste mai sus), ține-o minte, apoi fă bend-ul până ajungi exact acolo.</p>`,
      demo: demoBend },
    { id: 'slidevib', title: 'Slide și vibrato', level: 2, minutes: 7,
      html: `<p><strong>Slide</strong> (glissando): ciupești o notă și aluneci cu degetul apăsat până la altă tastă, pe aceeași coardă. În tabulatură: „5/7” urcă, „7\\5” coboară. Păstrează apăsarea pe tot drumul și oprește-te chiar în spatele barei de metal a tastei-țintă.</p>
<p><strong>Vibrato</strong> (~) este o serie de bend-uri mici și regulate care fac o notă lungă să trăiască. Aceeași mișcare de încheietură ca la bend, doar mai mică: împingi puțin, revii, împingi, revii.</p>
<ul><li>Vibrato îngust și rapid: tensiune, nerv.</li><li>Vibrato larg și lent: dramatic, de blues.</li><li>Ritmul lui trebuie să fie egal; un vibrato neregulat sună a notă falsă.</li></ul>
<p class="note">Vibrato-ul este semnătura unui chitarist. Exersează-l zilnic câteva minute pe o singură notă ținută, cu metronomul, în optimi.</p>`,
      demo: demoSlideVib },
    { id: 'blues', title: 'Blues în 12 măsuri în La', level: 2, minutes: 12,
      html: `<p>Bluesul în 12 măsuri este forma pe care s-a clădit rockul. Are doar trei acorduri, construite pe treptele I, IV și V ale tonalității. În La: <strong>La (I), Re (IV), Mi (V)</strong>. Cântate complet, sunt de obicei acorduri de septimă: La7, Re7, Mi7.</p>
<p>Ordinea este mereu aceeași: patru măsuri pe I, două pe IV, două pe I, apoi V, IV, I și o măsură pe V care te întoarce la început (turnaround).</p>
<p><strong>Acompaniamentul shuffle</strong> folosește corzile libere. Pentru La: coarda La liberă împreună cu tasta 2 de pe coarda Re (cvinta), apoi cu tasta 4 (sexta). Pentru Re, același tipar pe corzile Re și Sol; pentru Mi, pe corzile Mi și La.</p>
<p>Ritmul nu este în optimi egale, ci „legănat”: fiecare timp se împarte în trei, iar tu cânți prima și a treia parte (lung–scurt, lung–scurt).</p>
<p class="note">Degetul 1 stă pe tasta 2, iar degetul 3 se întinde până la tasta 4 fără ca degetul 1 să se ridice. Lovește doar cele două corzi, cu pana în jos.</p>`,
      demo: demoBlues },
    { id: 'pozitii', title: 'Cele cinci poziții și legarea lor', level: 3, minutes: 10,
      html: `<p>Cele cinci note ale pentatonicii se repetă pe tot griful. Dacă împarți griful în zone de câte patru-cinci taste, obții <strong>cinci tipare</strong> care se îmbină ca piesele unui puzzle: marginea de sus a unuia este marginea de jos a următorului. După poziția 5 urmează din nou poziția 1, cu o octavă mai sus.</p>
<p>În La minor: poziția 1 la tastele 5–8, poziția 2 la 7–10, poziția 3 la 9–13, poziția 4 la 12–15, iar poziția 5 la 14–17 sau, cu o octavă mai jos, la 2–5.</p>
<ul><li>Învață câte o poziție pe săptămână, mereu legând-o de cea dinainte.</li><li>Treci dintr-o poziție în alta cu un slide pe coarda 3 sau pe coarda 5.</li><li>Schimbă tonica: tot desenul se mută, forma rămâne. Pentru Mi minor, poziția 1 începe pe corzile libere și, din nou, la tasta 12.</li></ul>
<p class="note">Nu le învăța ca pe cinci game separate. Caută tonica în fiecare poziție (punctele aurii) și termină frazele pe ea.</p>`,
      demo(box) { scaleWidget(box, { tonic: 9, type: 'pmin', pos: 0 }); } },
    { id: 'solo', title: 'Primul tău solo', level: 3, minutes: 12,
      html: `<p>Un solo bun nu înseamnă multe note, ci <strong>fraze</strong>: spui ceva, respiri, răspunzi. Acesta are patru măsuri, stă în întregime în poziția 1 a pentatonicii de La minor și folosește tot ce ai învățat.</p>
<ol><li><strong>Măsura 1:</strong> bend de un ton pe coarda 3, tasta 7 (Re urcă la Mi), două note pe coarda 2 și un La ținut cu vibrato. Apoi pauză.</li>
<li><strong>Măsura 2:</strong> două pull-off-uri coborând, tonica La cu vibrato, apoi un hammer-on.</li>
<li><strong>Măsura 3:</strong> un nou bend, acum peste acordul Re, și un hammer-on Sol–La.</li>
<li><strong>Măsura 4:</strong> coborâre și un slide lung în tonică, încheiat cu vibrato.</li></ol>
<p>Învață câte o măsură. Oprește butonul „Chitară” și cântă tu peste tobe și bas. Începe la 60 BPM.</p>
<p class="note">Apoi improvizează: păstrează ritmul frazelor și schimbă notele, rămânând în poziția 1. Termină pe La.</p>`,
      demo(box) { multiTab(box, [Object.assign({}, SOLO, { hint: 'Acompaniament: La, La, Re, Mi. Toate notele sunt din poziția 1 a pentatonicii de La minor (tastele 5–8).' })]); } },
  ];

  /* ================= tab „Cântă” ================= */
  function renderPlay(el) {
    const st = { pm: false, vib: false, pc: false, names: false, bend: 2 };
    const read = h('p.electrica-read', 'Apasă pe grif.');
    const fb = fretboard({ frets: 15, onDown });
    const names = () => { const l = []; if (st.names) for (let s = 1; s <= 6; s++) for (let f = 0; f <= 15; f++) { const m = midiAt(s, f); if (M.ro(m).length <= 3 && !M.ro(m).includes('♯')) l.push({ s, f, t: M.ro(m), c: 'dim' }); } fb.setDots(l); };
    const where = (s, f) => 'coarda ' + s + ', ' + (f ? 'tasta ' + f : 'liberă');
    const bendTxt = (b) => (b < 0.25 ? '' : ' · bend +' + (Math.abs(b - 1) < 0.25 ? 'un semiton' : Math.abs(b - 2) < 0.25 ? 'un ton' : (b / 2).toFixed(1).replace('.', ',') + ' tonuri'));
    let cleanup = null;
    function onDown(s, f, ev, cell) {
      if (cleanup) cleanup();
      if (st.pc && s >= 4 && f <= 12) {
        const sh = chordShape(s, f, true); playChord(sh, { pm: st.pm });
        sh.forEach((p, i) => fb.flash(p[0], p[1], ['1', '5', '8'][i], i ? '' : 'root', 450));
        const m = midiAt(s, f); read.textContent = M.ro(m) + '5 (' + M.name(m, false) + '5) · tonica pe ' + where(s, f); return;
      }
      const m = midiAt(s, f), hd = play(m, { pm: st.pm, len: 2.3 });
      if (st.vib && !st.pm) hd.vib(A.now() + 0.18, 0.012);
      const base = roLetter(m).replace(')', Math.floor(m / 12) - 1 + ')') + ' · ' + where(s, f);
      read.textContent = base;
      const dot = fb.press(s, f, M.ro(m));
      if (!ev || st.pm) { later(() => fb.release(s, f), 300); return; }
      const y0 = ev.clientY; let bent = 0, manual = false, done = false;
      try { cell.setPointerCapture(ev.pointerId); } catch (e) {}
      const vis = () => { dot.style.transform = 'translateY(' + (-bent * 6) + 'px)'; read.textContent = base + bendTxt(bent); };
      const timer = setTimeout(() => { if (manual || done) return; bent = st.bend; hd.pitch(bent, 0, 0.22); vis(); }, 330);
      const move = (e) => { const dy = Math.abs(e.clientY - y0); if (dy < 8 && !manual) return; manual = true; clearTimeout(timer); bent = Math.min(3, Math.max(0, (dy - 8) / 18)); hd.live(bent); vis(); };
      const up = () => {
        if (done) return; done = true; clearTimeout(timer); cleanup = null;
        cell.removeEventListener('pointermove', move); cell.removeEventListener('pointerup', up); cell.removeEventListener('pointercancel', up);
        if (bent) hd.live(0);
        fb.release(s, f);
      };
      cell.addEventListener('pointermove', move); cell.addEventListener('pointerup', up); cell.addEventListener('pointercancel', up);
      cleanup = up; S.onLeave(up);
    }
    const tg = (label, key, after) => { const b = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { st[key] = !st[key]; b.setAttribute('aria-pressed', String(st[key])); if (after) after(); } }, label); return b; };
    const bsel = h('select', { 'aria-label': 'Mărimea bend-ului', onchange: () => { st.bend = +bsel.value; } }, h('option', { value: '1' }, 'un semiton'), h('option', { value: '2' }, 'un ton'), h('option', { value: '3' }, 'un ton și jumătate'));
    bsel.value = '2';
    const strum = h('button.btn', { type: 'button', onclick: () => { for (let s = 6; s >= 1; s--) play(OPEN[s - 1], { when: A.now() + (6 - s) * 0.05, gain: 0.34 }); read.textContent = 'Corzile libere: Mi La Re Sol Si Mi (E2 A2 D3 G3 B3 E4)'; } }, 'Corzile libere');
    el.append(
      h('div.stage',
        h('div.row', { style: { justifyContent: 'space-between' } }, soundSwitch(), strum),
        h('div.row', tg('Palm mute', 'pm'), tg('Vibrato', 'vib'), tg('Power chord', 'pc'), tg('Arată notele', 'names', names), h('label.field', 'Bend la apăsare lungă', bsel)),
        fb.el, read),
      h('div.grid',
        h('div.card', h('h3', 'Bend'), h('p.small', 'Ține apăsat pe o notă: după o clipă coarda se îndoaie singură cu intervalul ales. Sau trage cu degetul în sus ori în jos cât ții apăsat și controlezi tu bend-ul, până la un ton și jumătate. Când dai drumul, nota revine.')),
        h('div.card', h('h3', 'Tehnici'), h('p.small', 'Palm mute scurtează și înfundă nota. Vibrato adaugă o legănare fiecărei note. Power chord cântă tonica, cvinta și octava pornind de pe coardele 6, 5 sau 4.')),
        h('div.card', h('h3', 'Griful'), h('p.small', 'Sus este coarda 1 (Mi subțire), jos coarda 6 (Mi gros), ca în tabulatură. Coloana din stânga pragului este coarda liberă. Reperele sunt la tastele 3, 5, 7, 9, 12 și 15; la tasta 12 notele se repetă cu o octavă mai sus.'))));
    names();
  }

  /* ================= tab „Riff-uri” ================= */
  function renderRiffs(el) {
    const pick = h('div.electrica-pick'), head = h('div.col'), body = h('div.col');
    let cur = null;
    function show(i) {
      if (cur) cur.stop();
      const r = RIFFS[i]; S.store.set(ID + '.riff', r.id); setSound(r.sound);
      [...pick.children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      head.replaceChildren(h('div.row', h('h3', { style: { font: '800 1.5rem var(--font-display)' } }, r.title), h('span.chip', r.style), h('span.muted.small.num', r.bpm + ' BPM · ' + r.bars + ' măsuri' + (r.spm === 12 ? ' · shuffle' : ''))),
        h('p.small', r.desc), h('p.small.muted', 'Ce exersezi: ' + r.focus));
      cur = tabPlayer(r); body.replaceChildren(cur.el);
    }
    RIFFS.forEach((r, i) => pick.append(h('button.btn', { type: 'button', onclick: () => show(i) }, r.title)));
    el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Șase riff-uri originale, scrise pentru acest curs. Alege unul, ascultă-l cu cursorul peste tobe, apoi oprește butonul „Chitară” și cântă-l tu.'),
      h('div.stage', pick, head, body, h('p.muted.small', LEGEND)));
    const saved = RIFFS.findIndex((r) => r.id === S.store.get(ID + '.riff'));
    show(saved < 0 ? 0 : saved);
  }

  /* ================= tab „Game” ================= */
  function renderScales(el) {
    el.append(h('p.muted', { style: { maxWidth: '66ch' } }, 'Tiparele de pe grif nu depind de tonalitate: alegi tonica, iar desenul se mută cu totul. Apasă pe orice punct ca să auzi nota.'));
    scaleWidget(el, { tonic: S.store.get(ID + '.tonica', 9), type: 'pmin', pos: 1, remember: true });
    el.append(h('div.grid',
      h('div.card', h('h3', 'Unde e tonica pe coarda 6'), h('p.small', 'Liberă Mi · 1 Fa · 3 Sol · 5 La · 7 Si · 8 Do · 10 Re · 12 Mi. Poziția 1 a pentatonicii minore pornește mereu cu degetul 1 pe tonica de pe coarda 6.')),
      h('div.card', h('h3', 'Minor sau major?'), h('p.small', 'Pentatonica majoră de Do are aceleași note ca pentatonica minoră de La (relativa ei, cu trei taste mai jos). Peste un acord major, tiparul minor mutat cu trei taste mai jos sună luminos, „country”.')),
      h('div.card', h('h3', 'Nota albastră'), h('p.small', 'Gama de blues adaugă o singură notă între cvartă și cvintă. În La este Mi♭: coarda 5 tasta 6 și coarda 3 tasta 8 în poziția 1. Treci prin ea, nu te opri pe ea.'))));
  }

  /* ================= tab „Antrenament” ================= */
  function renderTrain(el) {
    /* --- joc: găsește nota --- */
    (function () {
      let q = null, score = 0, tries = 0, streak = 0, sharps = false, locked = false;
      let best = S.store.get(ID + '.noteBest', 0);
      const prompt = h('p.electrica-big', ''), fbk = h('p.electrica-read', 'Apasă tasta potrivită pe coarda cerută.'), stat = h('p.small.num');
      const fb = fretboard({ frets: 12, onDown: answer });
      const stats = () => { stat.textContent = 'Corecte: ' + score + ' din ' + tries + ' · serie: ' + streak + ' · cea mai bună serie: ' + best; };
      function ask() {
        locked = false; fb.setDots([]);
        const pool = sharps ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 2, 4, 5, 7, 9, 11];
        let n; do { n = { s: 1 + Math.floor(Math.random() * 6), p: pool[Math.floor(Math.random() * pool.length)] }; } while (q && n.s === q.s && n.p === q.p);
        q = n;
        prompt.textContent = (M.RO[q.p] === RO_FLAT[q.p] ? M.RO[q.p] : M.RO[q.p] + ' / ' + RO_FLAT[q.p]) + ' pe coarda ' + q.s + ' (' + STR_RO[q.s - 1] + (q.s === 1 ? ' subțire' : q.s === 6 ? ' gros' : '') + ')';
      }
      function answer(s, f) {
        const m = midiAt(s, f); play(m, { len: 1 });
        if (locked) return;
        tries++;
        if (s === q.s && pc(m) === q.p) {
          score++; streak++; if (streak > best) { best = streak; S.store.set(ID + '.noteBest', best); }
          locked = true; fb.press(s, f, M.ro(m), 'hit'); fbk.className = 'electrica-read good'; fbk.style.color = '#5fc391';
          fbk.textContent = 'Corect: ' + roLetter(m) + ', tasta ' + f + '.'; later(ask, 850);
        } else {
          streak = 0; fb.flash(s, f, M.ro(m), 'miss', 700); fbk.style.color = '#ef7d70';
          fbk.textContent = s !== q.s ? 'Aceea e coarda ' + s + ' (' + STR_RO[s - 1] + '). Caută pe coarda ' + q.s + '.' : 'Acolo e ' + M.ro(m) + '. Mai încearcă.';
        }
        stats();
      }
      const reveal = () => { if (locked) return; streak = 0; tries++; stats(); const l = []; for (let f = 0; f <= 12; f++) if (pc(midiAt(q.s, f)) === q.p) l.push({ s: q.s, f, t: M.ro(midiAt(q.s, f)), c: 'root' }); fb.setDots(l); locked = true; fbk.style.color = ''; fbk.textContent = 'Uită-te, apoi treci la următoarea.'; };
      const tb = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { sharps = !sharps; tb.setAttribute('aria-pressed', String(sharps)); ask(); } }, 'Cu diezi și bemoli');
      el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Joc: găsește nota'), prompt, fb.el, fbk, stat,
        h('div.row', h('button.btn', { type: 'button', onclick: reveal }, 'Arată răspunsul'), h('button.btn', { type: 'button', onclick: ask }, 'Altă notă'), tb)));
      ask(); stats();
    })();

    /* --- antrenor de power chords --- */
    (function () {
      const POOL = [[6, 0], [6, 1], [6, 3], [6, 5], [6, 7], [6, 8], [5, 0], [5, 2], [5, 3], [5, 5], [5, 7]];
      const rnd = (not) => { let r; do { r = POOL[Math.floor(Math.random() * POOL.length)]; } while (not && midiAt(r[0], r[1]) % 12 === midiAt(not[0], not[1]) % 12); return r; };
      const nm = (r) => { const m = midiAt(r[0], r[1]); return M.ro(m) + '5 (' + M.name(m, false) + '5)'; };
      let cur = rnd(), next = rnd(cur), hits = 0, total = 0, got = false, hint = true;
      const big = h('p.electrica-big'), sub = h('p.small'), nx = h('p.muted.small'), stat = h('p.small.num', 'Pornește metronomul și lovește acordul cerut în fiecare măsură.');
      const dots = h('div.metro-dots', h('i'), h('i'), h('i'), h('i'));
      const fb = fretboard({ frets: 12, onDown(s, f) {
        if (s < 5 || f > 10) { play(midiAt(s, f)); return; }
        playChord(chordShape(s, f, true), {});
        const ok = s === cur[0] && f === cur[1];
        chordShape(s, f, true).forEach((p, i) => fb.flash(p[0], p[1], ['1', '5', '8'][i], ok ? 'hit' : 'miss', 400));
        if (m.running && ok && !got) { got = true; hits++; stats(); }
      } });
      const stats = () => { stat.textContent = 'Nimerite: ' + hits + ' din ' + total + ' măsuri'; };
      function draw() {
        big.textContent = nm(cur); sub.textContent = 'Tonica pe coarda ' + cur[0] + ', ' + (cur[1] ? 'tasta ' + cur[1] : 'coardă liberă');
        nx.textContent = 'Urmează: ' + nm(next);
        fb.setDots(hint ? chordShape(cur[0], cur[1], true).map((p, i) => ({ s: p[0], f: p[1], t: ['1', '5', '8'][i], c: i ? 'dim' : 'root' })) : []);
      }
      const m = S.metronome({ bpm: 70, steps: 4, click: true,
        onStep(step) {
          [...dots.children].forEach((d, i) => d.classList.toggle('on', i === step));
          if (step === 0) { if (total > 0) { cur = next; next = rnd(cur); } total++; got = false; draw(); stats(); }
        },
        onStop() { [...dots.children].forEach((d) => d.classList.remove('on')); btn.textContent = 'Pornește'; } });
      const btn = h('button.btn.primary', { type: 'button', onclick: () => { getAmp(); if (!m.running) { hits = 0; total = 0; } if (m.toggle()) { btn.textContent = 'Oprește'; } } }, 'Pornește');
      const lab = h('span.num.small', '70 BPM');
      const rng = h('input', { type: 'range', min: 50, max: 140, step: 2, value: '70', 'aria-label': 'Tempo', oninput: () => { m.bpm = +rng.value; lab.textContent = m.bpm + ' BPM'; } });
      const hb = h('button.btn', { type: 'button', 'aria-pressed': 'true', onclick: () => { hint = !hint; hb.setAttribute('aria-pressed', String(hint)); draw(); } }, 'Arată tiparul');
      el.append(h('div.stage', h('span.eyebrow', { style: { color: '#e0a443' } }, 'Antrenor de power chords'),
        h('div.row', { style: { alignItems: 'baseline', gap: '6px 18px' } }, big, nx), sub,
        h('div.row', btn, rng, lab, dots, hb), fb.el, stat, soundSwitch(),
        h('p.muted.small', 'La fiecare măsură (patru bătăi) apare un acord nou. Apasă tonica lui pe coarda 6 sau 5 înainte să se termine măsura. Când merge ușor, ascunde tiparul și urcă tempoul. Cu chitara reală în mână, folosește-l ca dictare: cântă acordul afișat pe timpul 1.')));
      draw();
    })();
  }

  /* ================= înregistrare ================= */
  S.register({
    id: ID,
    name: 'Chitară electrică',
    family: 'Coarde',
    tagline: 'Power chords, riff-uri, pentatonică, bending și primul solo, cu amplificator clean, crunch și distors.',
    intro: 'Tot ce e specific electricei: sunetul din amplificator, pana, power chords și palm mute, pentatonica pe tot griful, legato, bending și primul tău solo.',
    lessons,
    tabs: [
      { id: 'instrument', label: 'Cântă', render: renderPlay },
      { id: 'riffuri', label: 'Riff-uri', render: renderRiffs },
      { id: 'game', label: 'Game', render: renderScales },
      { id: 'antrenament', label: 'Antrenament', render: renderTrain },
    ],
  });
})();
