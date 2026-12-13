/* SPDX-License-Identifier: Apache-2.0 */
/* Sousafon în Mi♭ (E♭), 3 valve (pistoane), cheia Fa, sunet real. Modul de sine stătător. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ---------- model fizic ---------- */
  // Sousafon în Mi♭: seria deschisă (armonicele 1, 2, 3, 4, 5, 6, 8) = Mi♭1, Mi♭2, Si♭2, Mi♭3, Sol3, Si♭3, Mi♭4.
  const OPEN = [27, 39, 46, 51, 55, 58, 63], PARTIAL = [1, 2, 3, 4, 5, 6, 8];
  const VAL = [2, 1, 3]; // valva 1 = −2 semitonuri, 2 = −1, 3 = −3
  const COMBOS = [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]]; // indice = semitonuri coborâte
  const drop = (v) => v.reduce((s, on, i) => s + (on ? VAL[i] : 0), 0);
  const fl = (v) => { const a = []; v.forEach((on, i) => { if (on) a.push(i + 1); }); return a.length ? a.join('+') : '0'; };
  function fing(m) {
    for (let i = 1; i < OPEN.length; i++) { const d = OPEN[i] - m; if (d >= 0 && d <= 6) return { v: COMBOS[d], h: i }; }
    const d = OPEN[0] - m; if (d >= 0 && d <= 6) return { v: COMBOS[d], h: 0 };
    return null;
  }
  function alts(m) {
    const p = fing(m), out = [];
    if (!p) return out;
    for (let i = 1; i < OPEN.length; i++) COMBOS.concat([[0, 0, 1]]).forEach((v) => {
      if (OPEN[i] - drop(v) === m && !(i === p.h && fl(v) === fl(p.v))) out.push({ v, h: i });
    });
    return out;
  }
  const valid = (m, v) => OPEN.some((o, i) => i > 0 && o - drop(v) === m);

  const RO = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const LET = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6], FLAT = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  const oct = (m) => Math.floor(m / 12) - 1;
  const ro = (m) => RO[m % 12] + oct(m), en = (m) => EN[m % 12] + oct(m);
  const full = (m) => ro(m) + ' (' + en(m) + ')';
  const dia = (m) => oct(m) * 7 + LET[m % 12];
  const hz = (m) => M.freq(m).toFixed(1).replace('.', ',') + ' Hz';
  const MAJ = new Set([3, 5, 7, 8, 10, 0, 2]); // gama Mi♭ major
  const store = (k, f) => S.store.get('sousafon.' + k, f), save = (k, v) => S.store.set('sousafon.' + k, v);
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- sunet ---------- */
  // Dinte de fierăstrău filtrat: armonicele 2–6 rămân puternice, ca nota gravă să se audă și în difuzoare mici.
  function voice(m, o = {}) {
    const f = M.freq(m);
    return A.tone(f, {
      type: 'sawtooth', cutoff: Math.max(550, Math.min(900, f * 7)), q: 0.9,
      attack: o.attack == null ? 0.04 : o.attack, release: o.release == null ? 0.1 : o.release,
      decay: 0.2, sustain: 0.85, gain: o.gain == null ? 0.34 : o.gain, when: o.when,
      dur: o.dur === undefined ? null : o.dur,
    });
  }
  function holdBtn(label, start, stop, cls) {
    let on = false;
    const up = () => { if (!on) return; on = false; b.classList.remove('on'); stop(); };
    const dn = () => { on = true; b.classList.add('on'); start(); S.onLeave(up); };
    const b = h('button.btn' + (cls || ''), {
      type: 'button',
      onpointerdown: (e) => { e.preventDefault(); if (on) return; try { b.setPointerCapture(e.pointerId); } catch (err) {} dn(); },
      onpointerup: up, onpointercancel: up, onlostpointercapture: up, oncontextmenu: (e) => e.preventDefault(),
      onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!on) dn(); } },
      onkeyup: (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } },
      onblur: up, style: { touchAction: 'none', userSelect: 'none' },
    }, label);
    return b;
  }
  // Redă o listă de {m, d, bar} la bpm; extra = a doua voce (opțional). Returnează stop().
  function playSeq(items, bpm, o = {}) {
    const t0 = A.now() + 0.12, spb = 60 / bpm, tones = [], timers = [];
    let t = 0;
    items.forEach((it, idx) => {
      if (it.bar) return;
      if (it.m != null) {
        tones.push(voice(it.m, { when: t0 + t * spb, dur: it.d * spb * (o.ratio || 0.88), gain: o.gain }));
        if (o.onNote) timers.push(setTimeout(() => o.onNote(idx), (0.12 + t * spb) * 1000));
      }
      t += it.d;
    });
    if (o.extra) { let u = 0; o.extra.forEach((it) => { if (it.bar) return; if (it.m != null) tones.push(voice(it.m, { when: t0 + u * spb, dur: it.d * spb * 0.9, gain: 0.2 })); u += it.d; }); }
    if (o.click) for (let b = 0; b < t; b++) A.tone(b % (o.beats || 4) === 0 ? 1568 : 1046, { when: t0 + b * spb, dur: 0.03, type: 'square', gain: 0.07, release: 0.03 });
    const stop = () => { timers.forEach(clearTimeout); tones.forEach((x) => { try { x.stop(); } catch (e) {} }); if (o.onEnd) { const f = o.onEnd; o.onEnd = null; f(); } };
    timers.push(setTimeout(stop, (0.2 + t * spb) * 1000));
    S.onLeave(stop);
    return stop;
  }

  /* ---------- stil ---------- */
  if (!document.getElementById('sousafon-style')) {
    document.head.append(h('style', { id: 'sousafon-style', html: `
.sousafon-staff svg{max-width:none;display:block}
.sousafon-staff{color:var(--ink)} .stage .sousafon-staff{color:var(--stage-ink)}
.sousafon-n.sousafon-on{color:var(--brass)} .stage .sousafon-n.sousafon-on{color:#e0a443}
.sousafon-pistons{display:flex;gap:12px;justify-content:center}
.sousafon-piston{width:74px;height:132px;border:0;background:none;position:relative;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;padding:0;color:inherit;border-radius:10px}
.sousafon-piston .sousafon-cap{position:absolute;left:15px;right:15px;top:4px;height:15px;border-radius:8px 8px 3px 3px;background:#f3ead6;box-shadow:inset 0 -3px 0 #cfc2a3;transition:transform .07s}
.sousafon-piston .sousafon-stem{position:absolute;left:33px;width:8px;top:18px;height:32px;background:#b9c0c2;transition:transform .07s}
.sousafon-piston .sousafon-body{position:absolute;left:9px;right:9px;top:46px;bottom:0;border-radius:8px;background:linear-gradient(90deg,#8a5f14,#e0a443 38%,#f4cf7c 55%,#a9741b);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#14201e;font-weight:800;font-size:1.5rem;line-height:1;font-family:var(--font-display)}
.sousafon-piston .sousafon-body small{font:600 .72rem var(--font-body);opacity:.8}
.sousafon-piston[aria-pressed="true"] .sousafon-cap,.sousafon-piston[aria-pressed="true"] .sousafon-stem{transform:translateY(24px)}
.sousafon-piston[aria-pressed="true"] .sousafon-body{box-shadow:0 0 0 3px #f3ead6}
.sousafon-piston.sousafon-ro{cursor:default;width:58px;height:104px}
.sousafon-piston.sousafon-ro .sousafon-cap{left:11px;right:11px}.sousafon-piston.sousafon-ro .sousafon-stem{left:25px}.sousafon-piston.sousafon-ro .sousafon-body{left:6px;right:6px;top:44px;font-size:1.2rem}
.sousafon-dots{display:inline-flex;gap:4px;align-items:center;vertical-align:middle}
.sousafon-dots i{width:15px;height:15px;border-radius:50%;border:2px solid var(--muted);display:inline-block;box-sizing:border-box}
.sousafon-dots i.on{background:var(--brass);border-color:var(--brass)}
.stage .sousafon-dots i{border-color:#9db0aa}.stage .sousafon-dots i.on{background:#e0a443;border-color:#e0a443}
.sousafon-big{font:800 clamp(2rem,9vw,3.2rem)/1 var(--font-display);letter-spacing:-.01em}
.sousafon-read{display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.sousafon-harm{display:flex;flex-direction:column;align-items:center;min-width:62px;padding:6px 8px;line-height:1.25}
.sousafon-harm small{font-weight:500;opacity:.75;font-size:.74rem}
.sousafon-blow{min-height:68px;font-size:1.1rem;width:100%;max-width:440px;align-self:center}
.stage .sousafon-blow.on{background:#f4cf7c;border-color:#f4cf7c;color:#14201e}
.sousafon-play{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
@media(min-width:900px){.sousafon-play.sousafon-wide{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center}}
.sousafon-table{border-collapse:collapse;width:100%;font-size:.94rem}
.sousafon-table th,.sousafon-table td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;white-space:nowrap}
.sousafon-table th{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.sousafon-table tr.sousafon-scale td:first-child{font-weight:700}
.sousafon-table .btn{min-height:36px;padding:4px 10px}
.sousafon-lung{width:170px;height:170px;border-radius:50%;border:3px solid var(--brass);position:relative;display:grid;place-items:center;flex:0 0 auto}
.sousafon-lung i{position:absolute;inset:6px;border-radius:50%;background:var(--brass-soft);transform:scale(.3)}
.sousafon-lung div{position:relative;text-align:center;line-height:1.2}
.sousafon-lung b{display:block;font:800 2.2rem/1 var(--font-display)}
.sousafon-seg{display:flex;gap:6px;flex-wrap:wrap}
.sousafon-check{text-align:left;display:flex;gap:10px;align-items:flex-start;font-weight:500}
.sousafon-check::before{content:"";flex:0 0 18px;height:18px;border-radius:5px;border:2px solid var(--muted);margin-top:2px}
.sousafon-check[aria-pressed="true"]::before{background:var(--good);border-color:var(--good)}
.sousafon-ans{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:8px}
.sousafon-ans .btn{min-height:48px}
.sousafon-score{display:flex;gap:16px;flex-wrap:wrap;font-weight:600}
.sousafon-fb{min-height:1.6em;font-weight:600}
.stage .sousafon-fb.good{color:#7ddba9}.stage .sousafon-fb.bad{color:#ff9d91}
.sousafon-tap{min-height:96px;width:100%;max-width:440px;align-self:center;font-size:1.25rem}
.sousafon-pieces{display:grid;gap:14px}
` }));
  }

  /* ---------- portativ în cheia Fa ---------- */
  // items: {m: midi|null (pauză), d: durată în timpi} sau {bar: true}. Returnează {el, mark(i)}.
  function staff(items, o = {}) {
    const sp = 10, dx = o.dx || 40, top = 34, X0 = 56;
    const ys = (m) => top + (26 - dia(m)) * sp / 2;
    const NS = 'http://www.w3.org/2000/svg';
    let x = X0, out = '';
    const ref = [];
    for (let i = 0; i < 5; i++) out += `<line x1="4" x2="@W@" y1="${top + i * sp}" y2="${top + i * sp}" stroke="currentColor" stroke-width="1" opacity=".55"/>`;
    const yF = top + sp;
    out += `<circle cx="16" cy="${yF}" r="4" fill="currentColor"/><path d="M12 ${yF} C12 ${yF - 11} 32 ${yF - 8} 32 ${yF + 5} C32 ${yF + 15} 21 ${yF + 24} 9 ${yF + 29}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="${yF - 5}" r="2.2" fill="currentColor"/><circle cx="38" cy="${yF + 5}" r="2.2" fill="currentColor"/>`;
    items.forEach((it, i) => {
      if (it.bar) { x += 2; out += `<line x1="${x}" x2="${x}" y1="${top}" y2="${top + 4 * sp}" stroke="currentColor" stroke-width="1.2" opacity=".7"/>`; x += dx * 0.45; ref[i] = null; return; }
      const cx = x + dx / 2;
      if (it.m == null) { out += `<rect class="sousafon-n" data-i="${i}" x="${cx - 7}" y="${top + 1.5 * sp}" width="14" height="5" fill="currentColor"/>`; ref[i] = i; x += dx * Math.max(1, Math.min(2, it.d)); return; }
      const d = dia(it.m), y = ys(it.m), up = d <= 22, hollow = it.d >= 2;
      let g = `<g class="sousafon-n" data-i="${i}">`;
      for (let l = 24 - 0; l <= 40 && 26 + 2 * ((l - 24) / 2) <= 100; l += 2) { /* sus */ if (26 + (l - 24) < 28) continue; break; }
      for (let l = 28; l <= d; l += 2) g += `<line x1="${cx - 11}" x2="${cx + 11}" y1="${ys(l * 0 + 0) * 0 + top + (26 - l) * sp / 2}" y2="${top + (26 - l) * sp / 2}" stroke="currentColor"/>`;
      for (let l = 16; l >= d; l -= 2) g += `<line x1="${cx - 11}" x2="${cx + 11}" y1="${top + (26 - l) * sp / 2}" y2="${top + (26 - l) * sp / 2}" stroke="currentColor"/>`;
      if (FLAT[it.m % 12]) g += `<text x="${cx - 21}" y="${y + 5}" font-size="17" fill="currentColor">♭</text>`;
      g += `<ellipse cx="${cx}" cy="${y}" rx="6.6" ry="4.9" transform="rotate(-18 ${cx} ${y})" fill="${hollow ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="1.6"/>`;
      if (it.d < 4) g += up ? `<line x1="${cx + 6}" x2="${cx + 6}" y1="${y}" y2="${y - 31}" stroke="currentColor" stroke-width="1.5"/>` : `<line x1="${cx - 6}" x2="${cx - 6}" y1="${y}" y2="${y + 31}" stroke="currentColor" stroke-width="1.5"/>`;
      if (it.d === 3) g += `<circle cx="${cx + 12}" cy="${y + (d % 2 === 0 ? -3 : 0)}" r="1.8" fill="currentColor"/>`;
      g += '</g>';
      out += g;
      if (o.labels) out += `<text x="${cx}" y="${top + 4 * sp + 62}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".8" font-family="var(--font-body)">${RO[it.m % 12]}</text>`;
      ref[i] = i; x += dx * Math.max(1, it.d > 1 ? Math.min(it.d, 2) * 0.9 : 1);
    });
    const W = Math.ceil(x + 14), H = top + 4 * sp + (o.labels ? 72 : 62);
    const wrap = h('div.sousafon-staff');
    wrap.innerHTML = `<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria || 'Portativ în cheia Fa'}">${out.replace(/@W@/g, W - 4)}</svg>`;
    const el = h('div.scroll-x', wrap);
    return { el, mark(i) { wrap.querySelectorAll('.sousafon-on').forEach((n) => n.classList.remove('sousafon-on')); if (i != null) wrap.querySelectorAll('[data-i="' + i + '"]').forEach((n) => n.classList.add('sousafon-on')); } };
  }

  /* ---------- valve ---------- */
  function dots(v) { return h('span.sousafon-dots', { 'aria-label': 'valve: ' + fl(v) }, v.map((on) => h('i' + (on ? '.on' : '')))); }
  function piston(i, o = {}) {
    const b = h('button.sousafon-piston' + (o.ro ? '.sousafon-ro' : ''), {
      type: 'button', 'aria-pressed': 'false', 'aria-label': 'Valva ' + (i + 1), tabindex: o.ro ? -1 : 0,
    }, h('span.sousafon-cap'), h('span.sousafon-stem'), h('span.sousafon-body', h('span', String(i + 1)), o.ro ? null : h('small', ['−1 ton', '−1/2 ton', '−1,5 tonuri'][i])));
    b.set = (on) => b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (!o.ro) {
      let down = false;
      const dn = () => { if (down) return; down = true; b.set(true); o.onChange(true); };
      const up = () => { if (!down) return; down = false; b.set(false); o.onChange(false); };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (er) {} dn(); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, up));
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); dn(); } });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } });
      b.release = up; b.press = dn;
    }
    return b;
  }
  function roPistons(v) { return h('div.sousafon-pistons', [0, 1, 2].map((i) => { const p = piston(i, { ro: true }); p.set(v[i]); return p; })); }
  const lowNote = (m) => h('span.num', full(m));

  /* ---------- piese (date) ---------- */
  const P = (s, d) => ({ m: M.midi(s), d });
  const bars = (arr) => { const o = []; arr.forEach((b, i) => { b.forEach((x) => o.push(x)); if (i < arr.length - 1) o.push({ bar: true }); }); return o; };
  const fromStr = (s) => s.trim().split(/\s+/).map((t) => { const [n, d] = t.split(':'); return P(n, +d); });
  const barsOf = (strs) => bars(strs.map(fromStr));
  const SCALE_UP = ['Eb2', 'F2', 'G2', 'Ab2', 'Bb2', 'C3', 'D3', 'Eb3'];
  const PIECES = [
    { id: 'gama', title: 'Gama Mi♭ major, o octavă în sus și în jos', tag: 'exercițiu', bpm: 70, beats: 4, items: barsOf(['Eb2:1 F2:1 G2:1 Ab2:1', 'Bb2:1 C3:1 D3:1 Eb3:1', 'D3:1 C3:1 Bb2:1 Ab2:1', 'G2:1 F2:1 Eb2:4']), note: 'Gama pe care se sprijină aproape tot repertoriul de marș. Un singur sunet lung pe nota, aer constant între note; la Eb2 final ține 4 timpi.' },
    { id: 'umpa', title: 'Um-pa simplu în Mi♭ (motiv original)', tag: 'bas în marș', bpm: 100, beats: 2, items: barsOf(['Eb2:1 Bb1:1', 'Eb2:1 Bb1:1', 'Ab2:1 Eb2:1', 'Ab2:1 Eb2:1', 'Bb1:1 F2:1', 'Bb1:1 F2:1', 'Eb2:1 Bb1:1', 'Eb2:2']), note: 'Măsura de 2/4. „Um” = fundamentala acordului pe timpul 1, „pa” = cvinta lui (pe timpul 2). Acorduri: Mi♭ – Mi♭ – La♭ – La♭ – Si♭ – Si♭ – Mi♭ – Mi♭ (I–I–IV–IV–V–V–I–I). Motiv scris de noi pentru exercițiu.', ratio: 0.6 },
    { id: 'marsbas', title: 'Linie de bas în marș, 4/4, cu notă de apropiere (motiv original)', tag: 'bas în marș', bpm: 108, beats: 4, items: barsOf(['Eb2:1 Bb1:1 Eb2:1 Bb1:1', 'Ab2:1 Eb2:1 Ab2:1 Eb2:1', 'Eb2:1 Bb1:1 Eb2:1 Bb1:1', 'Bb1:1 F2:1 Bb1:1 D2:1', 'Eb2:4']), note: 'Basul merge pe fundamentală – cvintă. În măsura a patra, Re2 este „sensibila” care „trage” spre Mi♭: o notă de apropiere folosită des în liniile de bas. Motiv original.', ratio: 0.6 },
    { id: 'oda', title: 'Oda bucuriei (Beethoven, domeniu public) – melodia, în Mi♭', tag: 'melodie', bpm: 80, beats: 4, items: barsOf(['G3:1 G3:1 Ab3:1 Bb3:1', 'Bb3:1 Ab3:1 G3:1 F3:1', 'Eb3:1 Eb3:1 F3:1 G3:1', 'G3:2 F3:2', 'G3:1 G3:1 Ab3:1 Bb3:1', 'Bb3:1 Ab3:1 G3:1 F3:1', 'Eb3:1 Eb3:1 F3:1 G3:1', 'F3:2 Eb3:2']), note: 'Tema din ultima parte a Simfoniei a 9-a, transpusă în Mi♭ ca să încapă în registrul sousafonului; ritmul din măsurile 4 și 8 este simplificat (fără optimi).' },
    { id: 'odabas', title: 'Basul pentru „Oda bucuriei” (armonizare simplă, originală)', tag: 'bas în marș', bpm: 80, beats: 4, items: barsOf(['Eb2:1 Bb1:1 Eb2:1 Bb1:1', 'Bb1:1 F2:1 Bb1:1 F2:1', 'Eb2:1 Bb1:1 Eb2:1 Bb1:1', 'Bb1:1 F2:1 Bb1:1 F2:1', 'Eb2:1 Bb1:1 Eb2:1 Bb1:1', 'Bb1:1 F2:1 Bb1:1 F2:1', 'Eb2:1 Bb1:1 Eb2:1 Bb1:1', 'Bb1:1 F2:1 Eb2:2']), with: 'oda', note: 'Alternează Mi♭ (I) și Si♭ (V). Bifează „Împreună cu melodia” ca să auzi cum se așază basul sub temă.', ratio: 0.6 },
  ];
  const beatsOf = (items) => items.reduce((s, it) => s + (it.bar ? 0 : it.d), 0);

  function pieceCard(p, o = {}) {
    const st = staff(p.items, { dx: 38, aria: p.title });
    let stop = null, bpm = p.bpm, withMel = false, click = true;
    const info = h('p.muted.small', p.note);
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { if (stop) { stop(); return; } go(); } }, 'Ascultă');
    const go = () => {
      A.ctx(); btn.textContent = 'Oprește';
      const extra = withMel && p.with ? PIECES.find((x) => x.id === p.with).items : null;
      stop = playSeq(p.items, bpm, { ratio: p.ratio, click, beats: p.beats, extra, onNote: (i) => st.mark(i), onEnd: () => { stop = null; btn.textContent = 'Ascultă'; st.mark(null); } });
    };
    const lab = h('span.num', bpm + ' BPM');
    const rg = h('input', { type: 'range', min: 40, max: 140, value: bpm, 'aria-label': 'Tempo', oninput: () => { bpm = +rg.value; lab.textContent = bpm + ' BPM'; } });
    const ck = h('input', { type: 'checkbox', checked: true, onchange: () => { click = ck.checked; } });
    const wm = p.with ? h('label.row.small', { style: { gap: '6px' } }, h('input', { type: 'checkbox', onchange: (e) => { withMel = e.target.checked; } }), 'Împreună cu melodia') : null;
    return h('div.card.col', { style: { gap: '10px' } }, h('div.row', { style: { justifyContent: 'space-between' } }, h('strong', p.title), h('span.chip', p.tag)), st.el, info,
      h('div.row', { style: { flexWrap: 'wrap', gap: '12px', alignItems: 'center' } }, btn, rg, lab, h('label.row.small', { style: { gap: '6px' } }, ck, 'Click de tempo'), wm));
  }

  /* ---------- instrument virtual ---------- */
  function playground(el, o = {}) {
    const v = [false, false, false]; let hi = o.h == null ? 1 : o.h, tone = null, blowing = false;
    const cur = () => OPEN[hi] - drop(v.map(Number));
    const big = h('div.sousafon-big'), sub = h('div.small.muted'), st = h('div');
    const draw = () => {
      const m = cur();
      big.textContent = ro(m); sub.textContent = en(m) + ' · ' + hz(m) + ' · armonica ' + PARTIAL[hi] + ', valve: ' + fl(v.map(Number));
      st.replaceChildren(staff([{ m, d: 1 }], { dx: 52, aria: 'Nota curentă: ' + full(m) }).el);
      [...hrow.children].forEach((b, i) => b.setAttribute('aria-pressed', i === hi));
    };
    const sync = () => { draw(); if (tone) tone.setFreq(M.freq(cur()), 0.04); };
    const ps = [0, 1, 2].map((i) => piston(i, { onChange: (on) => { v[i] = on; sync(); } }));
    const hrow = h('div.sousafon-seg', { role: 'group', 'aria-label': 'Armonica' }, OPEN.map((m, i) => h('button.btn.sousafon-harm', { type: 'button', 'aria-pressed': 'false', onclick: () => { hi = i; sync(); } }, h('b', 'a' + PARTIAL[i]), h('small', ro(m)))));
    const start = () => { A.ctx(); if (tone) return; blowing = true; tone = voice(cur()); };
    const end = () => { blowing = false; if (tone) { tone.stop(); tone = null; } };
    const blow = holdBtn('Suflă (ține apăsat)', start, end, '.sousafon-blow');
    const keys = { j: 0, k: 1, l: 2 };
    const kd = (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k in keys) { if (!e.repeat) ps[keys[k]].press && ps[keys[k]].press(); }
      else if (/^[1-7]$/.test(k)) { hi = +k - 1; sync(); }
    };
    const ku = (e) => { const k = e.key.toLowerCase(); if (k in keys) ps[keys[k]].release && ps[keys[k]].release(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    S.onLeave(() => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); end(); });
    el.append(h('div.stage', h('div.sousafon-play.sousafon-wide',
      h('div.col', { style: { gap: '12px', alignItems: 'center' } }, h('div.sousafon-pistons', ps), h('div.small.muted', { style: { textAlign: 'center' } }, 'Tastatură: J K L = valvele 1 2 3, cifrele 1–7 = armonica')),
      h('div.col', { style: { gap: '12px' } }, h('div.sousafon-read', h('div', big, sub)), st, h('div.small.muted', 'Armonica (nota din buze, fără valve):'), hrow, blow))));
    draw();
  }

  /* ---------- widgeturi pentru lecții ---------- */
  function checklist(items, key) {
    const saved = store('chk.' + key, []);
    const box = h('div.col', { style: { gap: '8px' } });
    items.forEach((t, i) => {
      const b = h('button.btn.sousafon-check', { type: 'button', 'aria-pressed': saved.includes(i) ? 'true' : 'false', onclick: () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); const s = new Set(store('chk.' + key, [])); on ? s.add(i) : s.delete(i); save('chk.' + key, [...s]); } }, t);
      box.append(b);
    });
    return box;
  }
  function lungDemo(el) {
    const circ = h('i'), word = h('b', 'Gata'), cnt = h('span', '');
    const ring = h('div.sousafon-lung', circ, h('div', word, cnt));
    const log = h('p.muted.small', 'Ciclu: inspiri 4 timpi pe gură, ții 1 timp, expiri 8 timpi pe „fuuu” (aer cald, ca pe o oglindă). Fără să ridici umerii.');
    let raf = 0, t0 = 0, cycles = 0, on = false;
    const btn = h('button.btn.primary', { type: 'button', onclick: () => { on ? stop() : run(); } }, 'Pornește');
    const bpmEl = h('input', { type: 'range', min: 50, max: 90, value: 60, 'aria-label': 'Tempo respirație (timpi pe minut)' });
    const bl = h('span.num', '60 timpi/min'); bpmEl.oninput = () => { bl.textContent = bpmEl.value + ' timpi/min'; };
    function frame(ts) {
      if (!on) return;
      const spb = 60 / bpmEl.value, t = (ts - t0) / 1000 / spb, c = t % 13;
      let ph, s;
      if (c < 4) { ph = 'Inspiră'; s = 0.3 + 0.7 * (c / 4); } else if (c < 5) { ph = 'Ține'; s = 1; } else { ph = 'Expiră'; s = 1 - 0.7 * ((c - 5) / 8); }
      circ.style.transform = 'scale(' + s.toFixed(3) + ')'; word.textContent = ph; cnt.textContent = Math.floor(c < 4 ? c + 1 : c < 5 ? 1 : c - 4) + '';
      const cy = Math.floor(t / 13); if (cy !== cycles) { cycles = cy; log.textContent = 'Cicluri terminate: ' + cycles; }
      raf = requestAnimationFrame(frame);
    }
    function run() { on = true; t0 = performance.now(); cycles = 0; btn.textContent = 'Oprește'; raf = requestAnimationFrame(frame); S.onLeave(stop); }
    function stop() { on = false; cancelAnimationFrame(raf); btn.textContent = 'Pornește'; word.textContent = 'Gata'; cnt.textContent = ''; circ.style.transform = 'scale(.3)'; }
    el.append(h('div.card.row', { style: { gap: '20px', alignItems: 'center', flexWrap: 'wrap' } }, ring, h('div.col', { style: { gap: '10px', flex: '1 1 220px' } }, log, h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, btn, bpmEl, bl))));
  }
  function holdDemo(el, m, text) {
    const rec = store('hold.' + m, 0); let t0 = 0, best = rec;
    const out = h('p.small.muted', 'Cel mai lung sunet ținut aici: ' + (rec ? rec.toFixed(1).replace('.', ',') + ' s' : '—'));
    const cur = h('span.num', '');
    let timer = 0, tn = null;
    const b = holdBtn(text || 'Ține ' + full(m), () => { A.ctx(); tn = voice(m); t0 = performance.now(); timer = setInterval(() => { cur.textContent = ((performance.now() - t0) / 1000).toFixed(1).replace('.', ',') + ' s'; }, 100); }, () => { clearInterval(timer); if (tn) { tn.stop(); tn = null; } const d = (performance.now() - t0) / 1000; if (d > best) { best = d; save('hold.' + m, d); out.textContent = 'Cel mai lung sunet ținut aici: ' + d.toFixed(1).replace('.', ',') + ' s (record nou)'; } }, '.sousafon-blow');
    S.onLeave(() => clearInterval(timer));
    el.append(h('div.stage', h('div.sousafon-read', h('div', h('div.sousafon-big', ro(m)), h('div.small.muted', en(m) + ' · ' + hz(m))), cur), b, out));
  }
  function noteRow(ms, el, withFing) {
    const row = h('div.sousafon-seg');
    ms.forEach((m) => { const f = fing(m); row.append(h('button.btn', { type: 'button', title: full(m), onclick: () => { A.ctx(); voice(m, { dur: 0.9 }); } }, ro(m) + (withFing && f ? ' · ' + fl(f.v) : ''))); });
    el.append(row);
  }
  function pistonDemo(el) {
    const lbl = h('p.small.muted'); const stg = h('div'); const hm = h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } });
    let vv = [false, false, false];
    const upd = () => {
      const d = drop(vv.map(Number)), r = OPEN.slice(1).map((o) => o - d);
      stg.replaceChildren(roPistons(vv.map(Number)));
      lbl.textContent = 'Valve: ' + fl(vv.map(Number)) + ' → coboară seria deschisă cu ' + d + (d === 1 ? ' semiton' : ' semitonuri') + '.';
      hm.replaceChildren(...r.map((m, i) => h('button.btn', { type: 'button', onclick: () => { A.ctx(); voice(m, { dur: 0.9 }); } }, 'a' + PARTIAL[i + 1] + ': ' + ro(m))));
    };
    const tog = [0, 1, 2].map((i) => h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { vv[i] = !vv[i]; e.currentTarget.setAttribute('aria-pressed', vv[i]); e.currentTarget.classList.toggle('on', vv[i]); upd(); } }, 'Valva ' + (i + 1)));
    el.append(h('div.card.col', { style: { gap: '10px' } }, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, tog), stg, lbl, hm));
    upd();
  }
  function tapGame(el) {
    const best = store('tap.best', 0); let hits = 0, tries = 0, beats = [], run = false;
    const sc = h('div.sousafon-score'), fb = h('div.sousafon-fb', 'Apasă „Pornește”, apoi lovește butonul mare la fiecare timp, ca basul într-un marș.');
    const bpm = h('input', { type: 'range', min: 60, max: 120, value: 80, 'aria-label': 'Tempo' }), bl = h('span.num', '80 BPM');
    const draw = () => { sc.replaceChildren(h('span', 'Lovituri bune: ' + hits + ' / ' + tries), h('span', 'Cel mai bun procent: ' + (store('tap.best', 0)) + '%')); };
    const dotsEl = h('div.metro-dots', h('i'), h('i'));
    const m = S.metronome({ bpm: 80, steps: 2, onSchedule: (s, t) => { beats.push({ s, t }); if (beats.length > 12) beats.shift(); }, onStep: (s) => [...dotsEl.children].forEach((d, i) => d.classList.toggle('on', i === s)), onStop: () => { run = false; go.textContent = 'Pornește'; if (tries >= 8) { const p = Math.round(100 * hits / tries); if (p > store('tap.best', 0)) save('tap.best', p); } draw(); } });
    bpm.oninput = () => { m.bpm = +bpm.value; bl.textContent = bpm.value + ' BPM'; };
    const go = h('button.btn.primary', { type: 'button', onclick: () => { if (m.running) m.stop(); else { hits = tries = 0; beats = []; m.start(); run = true; go.textContent = 'Oprește'; fb.textContent = 'Lovește pe fiecare click: timpul 1 = „um” (Mi♭), timpul 2 = „pa” (Si♭).'; draw(); } } }, 'Pornește');
    const tap = () => {
      if (!run) return; const c = A.ctx(), now = c.currentTime; let bb = null, dm = 9;
      beats.forEach((b) => { const d = Math.abs(now - b.t); if (d < dm) { dm = d; bb = b; } });
      if (!bb) return; tries++; voice(bb.s === 0 ? 39 : 34, { dur: 0.22, gain: 0.4 });
      const off = Math.round((now - bb.t) * 1000);
      if (dm < 0.12) { hits++; fb.className = 'sousafon-fb good'; fb.textContent = (dm < 0.06 ? 'Foarte bine' : 'Bine') + ' (' + (off > 0 ? '+' : '') + off + ' ms)'; }
      else { fb.className = 'sousafon-fb bad'; fb.textContent = off > 0 ? 'Prea târziu (+' + off + ' ms)' : 'Prea devreme (' + off + ' ms)'; }
      draw();
    };
    const tb = h('button.btn.sousafon-tap', { type: 'button', onpointerdown: (e) => { e.preventDefault(); tap(); }, onkeydown: (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tap(); } }, style: { touchAction: 'none' } }, 'Um–pa (lovește aici)');
    el.append(h('div.stage', h('div.row', { style: { gap: '10px', alignItems: 'center', flexWrap: 'wrap' } }, go, bpm, bl, dotsEl), tb, fb, sc));
    draw();
  }
  function articulate(el) {
    const mk = (label, ratio, sy) => h('button.btn', { type: 'button', onclick: () => { A.ctx(); const t0 = A.now() + 0.05; for (let i = 0; i < 4; i++) voice(i % 2 ? 34 : 39, { when: t0 + i * 0.5, dur: 0.5 * ratio, attack: sy ? 0.015 : 0.05, release: sy ? 0.03 : 0.12 }); } }, label);
    el.append(h('div.card.col', { style: { gap: '10px' } }, h('div.row', { style: { gap: '8px', flexWrap: 'wrap' } }, mk('Legato / lung („do-do-do”)', 0.97, false), mk('Normal („du”, ~75%)', 0.75, false), mk('Scurt de marș („tu”, ~45%)', 0.45, true)), h('p.muted.small', 'Aceleași 4 note, la 120 BPM. În marș, basul e scurt și clar pe început de timp; golul dintre note îl face limba, nu pauza de aer.')));
  }

  /* ---------- lecții ---------- */
  const L = [];
  L.push({ id: 'instrument', title: 'Instrumentul și cum îl porți', level: 1, minutes: 6,
    html: `<p>Sousafonul este o tubă făcută pentru a fi purtată în marș: tubul se înfășoară în jurul corpului, se sprijină pe umărul stâng, iar pâlnia uriașă privește în față, deasupra capului. Numele vine de la compozitorul de marșuri John Philip Sousa, a cărui formație a popularizat modelul.</p>
<p>Există sousafoane în <b>Si♭ (BB♭)</b> și în <b>Mi♭ (E♭)</b>. În acest modul folosim <b>sousafonul în Mi♭</b>: seria lui deschisă pornește de la Mi♭ (nota fundamentală, foarte gravă), iar tonalitățile de marș frecvente (Mi♭, La♭, Si♭) sunt comode. Sousafonul în Si♭ este cu o cvartă mai jos și mai mare, dar digitațiile (ce valve apeși) sunt aceleași, doar numele notelor se schimbă. Partidele se scriu de obicei în <b>cheia Fa, la sunet real</b>, deci ce vezi pe portativ este ce auzi; excepții există (cu profesorul).</p>
<p>Instrumentul are de obicei <b>3 valve (pistoane)</b>, apăsate cu degetele arătător, mijlociu și inelar ale mâinii drepte. Mâna stângă ajută la susținerea instrumentului. Pâlnia mare, gura de suflat largă și lungimea tubului cer mult aer și multă răbdare.</p>
<ul><li>Spate drept, umeri relaxați; greutatea instrumentului stă pe umăr, nu în brațe.</li><li>Gura de suflat la înălțimea gurii tale; nu te apleci după ea, o aduci tu la nivel (reglajul se face cu profesorul).</li><li>Încheieturile mâinii drepte relaxate, degetele curbate pe capacele valvelor.</li></ul>`,
    demo(el) { el.append(checklist(['Stau drept, cu privirea înainte', 'Instrumentul stă pe umăr, brațele nu îl strâng', 'Gura de suflat este la înălțimea gurii', 'Degetele 1-2-3 sunt curbate pe capacele valvelor', 'Respir calm, fără umerii ridicați'], 'pozitie')); } });
  L.push({ id: 'respiratia', title: 'Respirația: motorul sunetului grav', level: 1, minutes: 8,
    html: `<p>Notele grave consumă mult aer: nu cât de tare, ci cât de <b>mult și de constant</b>. Aerul vine din burtă (diafragmă) și din părțile laterale ale cutiei toracice, nu din ridicarea umerilor.</p>
<ol><li>Inspiră pe gură, rotund, ca la un căscat discret, 4 timpi.</li><li>Ține 1 timp, fără să blochezi gâtul.</li><li>Expiră 8 timpi, continuu, ca și cum ai încălzi o oglindă.</li></ol>
<p>Fă 4 cicluri la începutul fiecărei sesiuni. Dacă ți se învârte capul, oprește-te și stai jos: este obosire de la prea mult aer, nu un semn că trebuie să forțezi.</p>`, demo: lungDemo });
  L.push({ id: 'ambusura', title: 'Ambușura și primul sunet', level: 1, minutes: 8,
    html: `<p>Sunetul se naște din <b>vibrația buzelor</b> (buzz) în gura de suflat. La sousafon gura de suflat este mare, deci buzele au spațiu: colțurile gurii sunt ferme, mijlocul buzelor este moale și vibrează liber.</p>
<ul><li>Spune „pu” și lasă buzele să bâzâie în aer, fără instrument, 10 secunde.</li><li>Apoi bâzâie în gura de suflat singură (dacă o poți scoate), apoi pe instrument.</li><li>Fără valve apăsate, cu aer larg și cald, caută <b>Mi♭2</b> – armonica a doua, nota „de acasă” a acestui instrument.</li></ul>
<p>Nu ține să iasă tare: ține să iasă <b>stabil</b>. Încearcă sunetul de mai jos și vezi cât timp îl poți menține.</p>`,
    demo(el) { holdDemo(el, 39, 'Ține Mi♭2 (apasă și ține)'); } });
  L.push({ id: 'valve', title: 'Seria armonicelor și cele 3 valve', level: 1, minutes: 12,
    html: `<p>Fără nicio valvă, buzele pot scoate doar notele <b>seriei armonice</b>: la sousafonul nostru Mi♭1 (pedală), Mi♭2, Si♭2, Mi♭3, Sol3, Si♭3, Mi♭4 (armonicele 1, 2, 3, 4, 5, 6 și 8). Schimbi armonica din buze și din aer, nu din degete.</p>
<p>Valvele adaugă țeavă și coboară nota:</p>
<ul><li>Valva 1 = coboară cu <b>1 ton</b> (2 semitonuri)</li><li>Valva 2 = coboară cu <b>1/2 ton</b> (1 semiton)</li><li>Valva 3 = coboară cu <b>1 ton și jumătate</b> (3 semitonuri)</li></ul>
<p>Combinații: 1+2 = 3 semitonuri (la fel ca 3), 2+3 = 4, 1+3 = 5, 1+2+3 = 6. Împreună, cele 7 combinații acoperă o cvartă mărită sub fiecare armonică, adică orice notă din registru. Încearcă mai jos: alege valvele și vezi ce note rezultă din fiecare armonică.</p>
<p class="small muted">Notă: pe instrumente reale, combinațiile cu valva 3 (1+3, 2+3, 1+2+3) ies puțin prea sus; cu timpul înveți să le corectezi din buze sau cu tubul de acordaj, ceea ce se învață cu profesorul.</p>`, demo: pistonDemo });
  L.push({ id: 'gama', title: 'Gama Mi♭ major', level: 1, minutes: 10,
    html: `<p>Gama Mi♭ major are trei bemoli (Si♭, Mi♭, La♭): Mi♭ – Fa – Sol – La♭ – Si♭ – Do – Re – Mi♭. Este prietena sousafonului: prima notă este armonica 2, deschisă.</p>
<p>Digitații (valve): Mi♭2 = 0 · Fa2 = 1+2+3? <i>nu</i> – verifică în tabel, pentru că Fa2 se poate cânta pe armonica 3 (Si♭2) cu 1+3 (5 semitonuri). Folosește butoanele de mai jos: fiecare arată nota și valvele recomandate.</p>
<p>Cântă-o încet, un sunet lung pe fiecare notă, fără să te oprești să respiri între note în același tact.</p>`,
    demo(el) { const ms = SCALE_UP.map((s) => M.midi(s)); noteRow(ms, el, true); el.append(h('div.card', staff(ms.map((m) => ({ m, d: 1 })), { dx: 44, labels: true, aria: 'Gama Mi♭ major' }).el)); el.append(pieceCard(PIECES[0])); } });
  L.push({ id: 'articulatie', title: 'Articulația: note scurte, clare, de marș', level: 2, minutes: 8,
    html: `<p>Basul dintr-un marș are rol de „bătaie” a inimii: notele sunt <b>scurte și precise</b>. Articulezi cu vârful limbii, ca și cum ai spune „tu” sau „du” la începutul notei; aerul continuă să curgă, limba doar „taie” sunetul.</p>
<ul><li><b>Legato</b>: notele legate, aproape fără gol.</li><li><b>Normal</b> („du”): aproximativ trei sferturi din durată.</li><li><b>Scurt de marș</b> („tu”): sub jumătate din durată, atac clar.</li></ul>
<p>Ascultă diferența mai jos, apoi repetă pe o singură notă (Mi♭2) cu metronomul.</p>`, demo: articulate });
  L.push({ id: 'umpa', title: 'Um-pa: fundamentala și cvinta', level: 2, minutes: 12,
    html: `<p>În marșuri, polci și multe cântece de fanfară, basul cântă „um-pa”: pe <b>timpul 1</b> fundamentala acordului („um”), pe <b>timpul 2</b> cvinta sau o octavă (în varianta aici simplificată: cvinta). Percuția și celelalte instrumente completează restul.</p>
<p>Exemplu în Mi♭ (acord Mi♭): um = Mi♭2 (valve 0), pa = Si♭1 (valve 1+3, armonica 2). Pentru La♭: um = La♭2 (valva 1), pa = Mi♭2 (0). Pentru Si♭: um = Si♭1 (1+3), pa = Fa2 (1+3 pe armonica 3).</p>
<p>Ascultă motivul și apoi cântă împreună cu el, la tempo mic (70–90 BPM).</p>`, demo(el) { el.append(pieceCard(PIECES[1])); } });
  L.push({ id: 'metru', title: 'Marș în 2/4 și 4/4, ritm cu pasul', level: 2, minutes: 10,
    html: `<p>Marșul se numără pe pași: stânga-dreapta. În 2/4 sunt 2 timpi pe măsură (un pas pe timp), în 4/4 sunt 4 timpi (accent pe 1, mai mic pe 3). Tempoul unui marș este de obicei în jur de 100–130 BPM.</p>
<p>Exerciții: bate pe loc cu piciorul pe fiecare timp înainte de a cânta; spune „um-pa” cu glasul; apoi cântă. Dacă pierzi pasul, oprește-te și intră din nou pe timpul 1.</p>
<p>Joacă mai jos: lovește butonul pe fiecare click (timpul 1 = „um”, timpul 2 = „pa”) și vezi cât de aproape ești de bătaie.</p>`, demo: tapGame });
  L.push({ id: 'bas', title: 'Linie de bas în marș, cu notă de apropiere', level: 3, minutes: 12,
    html: `<p>Un bas bun nu repetă mereu aceeași pereche: pe schimbarea de acord adaugă o <b>notă de apropiere</b>, o notă dintr-o treaptă deasupra sau dedesubt care duce la acordul următor. În exemplu, ultimul timp al măsurii pe Si♭ este Re2, sensibila care „trage” spre Mi♭.</p>
<p>Progresia I–IV–I–V–I (Mi♭ – La♭ – Mi♭ – Si♭ – Mi♭) este scheletul multor marșuri simple. Ascultă linia cu click, apoi cântă-o fără partitură, după ureche.</p>`,
    demo(el) { el.append(pieceCard(PIECES[2])); } });
  L.push({ id: 'piesa', title: 'Prima piesă: „Oda bucuriei” cu bas de marș', level: 3, minutes: 15,
    html: `<p>„Oda bucuriei” (tema din finalul Simfoniei a 9-a de Beethoven) este în domeniul public. În Mi♭ melodia stă între Mi♭3 și Si♭3: o poți cânta cu sousafonul, fiind o armonică superioară, sau o poți lăsa celorlalți și cânta basul de sub ea.</p>
<p>Alege: cântă melodia, apoi basul (armonizare simplă, scrisă de noi), apoi ascultă cum se potrivesc. Notă de ritm: măsurile 4 și 8 sunt simplificate.</p>`,
    demo(el) { el.append(h('div.sousafon-pieces', pieceCard(PIECES[3]), pieceCard(PIECES[4]))); } });

  /* ---------- taburi ---------- */
  const tabPlay = { id: 'canta', label: 'Cântă', render(el) {
    el.append(h('p.muted', 'Sousafon virtual în Mi♭. Alege armonica, apasă valvele (J K L sau pe ecran) și ține apăsat „Suflă”. Schimbă valvele cât timp suflă ca să auzi nota alunecând.'));
    playground(el);
  } };

  function trainer(el) {
    el.append(h('p.muted', 'Două jocuri pe note din registrul sousafonului (Si1–Mi4 aproape). Scorurile se salvează pe acest dispozitiv.'));
    const range = [];
    for (let m = 33; m <= 63; m++) range.push(m);

    // joc 1: nota -> valvele
    const s1 = { ok: 0, n: 0, streak: 0 }, g1 = h('div.stage'), fb1 = h('div.sousafon-fb'), sc1 = h('div.sousafon-score');
    const vv = [false, false, false]; let tgt = 0, done = false;
    const ps1 = [0, 1, 2].map((i) => piston(i, { onChange: (on) => { if (!done) vv[i] = on; } }));
    // pistoane „lipicioase” în joc: apăsarea comută
    ps1.forEach((p, i) => { p.addEventListener('click', () => {}); });
    const tog1 = [0, 1, 2].map((i) => h('button.btn', { type: 'button', 'aria-pressed': 'false', style: { minHeight: '48px', minWidth: '64px' }, onclick: (e) => { if (done) return; vv[i] = !vv[i]; e.currentTarget.setAttribute('aria-pressed', vv[i]); e.currentTarget.classList.toggle('on', vv[i]); } }, 'Valva ' + (i + 1)));
    const stf1 = h('div'), q1 = h('div.sousafon-big');
    const draw1 = () => { sc1.replaceChildren(h('span', 'Corecte: ' + s1.ok + ' / ' + s1.n), h('span', 'Serie: ' + s1.streak), h('span', 'Record serie: ' + store('rec1', 0))); };
    const next1 = () => {
      done = false; vv.fill(false); tog1.forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.classList.remove('on'); });
      let m; do { m = range[rnd(range.length)]; } while (m === tgt); tgt = m;
      q1.textContent = ro(m); stf1.replaceChildren(staff([{ m, d: 1 }], { dx: 52, aria: 'Nota ' + full(m) }).el);
      fb1.className = 'sousafon-fb'; fb1.textContent = 'Ce valve apeși pentru ' + full(m) + '?'; draw1();
    };
    const chk1 = h('button.btn.primary', { type: 'button', onclick: () => {
      if (done) { next1(); return; }
      done = true; s1.n++; const ok = valid(tgt, vv.map(Number)), f = fing(tgt);
      if (ok) { s1.ok++; s1.streak++; if (s1.streak > store('rec1', 0)) save('rec1', s1.streak); fb1.className = 'sousafon-fb good'; fb1.textContent = 'Corect. Valve: ' + fl(vv.map(Number)) + ' (armonica ' + PARTIAL[OPEN.findIndex((o, i) => i > 0 && o - drop(vv.map(Number)) === tgt)] + ').'; }
      else { s1.streak = 0; fb1.className = 'sousafon-fb bad'; fb1.textContent = 'Nu. ' + full(tgt) + ' se cântă cu valvele ' + fl(f.v) + ' pe armonica ' + PARTIAL[f.h] + '.'; }
      A.ctx(); voice(tgt, { dur: 0.8 }); chk1.textContent = 'Următoarea'; draw1();
    } }, 'Verifică');
    const origNext = next1; const nx = () => { chk1.textContent = 'Verifică'; origNext(); };
    chk1.addEventListener('click', () => { if (chk1.textContent === 'Următoarea' && !done) nx(); });
    g1.append(h('div.row', { style: { justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' } }, q1, h('span.chip', 'Nota → valvele')), stf1, h('div.row', { style: { gap: '8px', flexWrap: 'wrap', justifyContent: 'center' } }, tog1), h('div.row', { style: { justifyContent: 'center' } }, chk1), fb1, sc1);
    el.append(h('h3', 'Joc 1 – Ce valve apeși?'), g1);
    next1();

    // joc 2: valve + armonică -> nota
    const s2 = { ok: 0, n: 0, streak: 0 }, g2 = h('div.stage'), fb2 = h('div.sousafon-fb'), sc2 = h('div.sousafon-score'), ans = h('div.sousafon-ans'), pv = h('div'), q2 = h('div.sousafon-big');
    let ans2 = 0, lock = false;
    const draw2 = () => { sc2.replaceChildren(h('span', 'Corecte: ' + s2.ok + ' / ' + s2.n), h('span', 'Serie: ' + s2.streak), h('span', 'Record serie: ' + store('rec2', 0))); };
    const next2 = () => {
      lock = false;
      const hi = 1 + rnd(5), combo = COMBOS[rnd(7)], m = OPEN[hi] - drop(combo); ans2 = m;
      pv.replaceChildren(roPistons(combo)); q2.textContent = 'Armonica ' + PARTIAL[hi] + ', valve ' + fl(combo);
      const ch = new Set([m]); while (ch.size < 5) { const c = m + [-3, -2, -1, 1, 2, 3][rnd(6)]; if (c >= 30 && c <= 66) ch.add(c); }
      ans.replaceChildren(...shuffle([...ch]).map((c) => h('button.btn', { type: 'button', onclick: () => {
        if (lock) return; lock = true; s2.n++; A.ctx(); voice(m, { dur: 0.8 });
        if (c === m) { s2.ok++; s2.streak++; if (s2.streak > store('rec2', 0)) save('rec2', s2.streak); fb2.className = 'sousafon-fb good'; fb2.textContent = 'Corect: ' + full(m) + '.'; }
        else { s2.streak = 0; fb2.className = 'sousafon-fb bad'; fb2.textContent = 'Nu. Era ' + full(m) + ' (armonica de bază ' + ro(OPEN[hi]) + ' coborâtă cu ' + drop(combo) + ' semitonuri).'; }
        draw2(); setTimeout(next2, 1500);
      } }, ro(c) + ' (' + en(c) + ')')));
      fb2.className = 'sousafon-fb'; fb2.textContent = 'Ce notă rezultă?'; draw2();
    };
    g2.append(h('div.row', { style: { justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' } }, q2, h('span.chip', 'Valvele → nota')), pv, ans, fb2, sc2);
    el.append(h('h3', { style: { marginTop: '24px' } }, 'Joc 2 – Ce notă rezultă?'), g2);
    next2();
    el.append(h('h3', { style: { marginTop: '24px' } }, 'Joc 3 – Um-pa pe tact'), h('p.muted', 'Lovește butonul pe fiecare click. Procentul bun se salvează la oprire (minimum 8 lovituri).'), (() => { const d = h('div'); tapGame(d); return d; })());
  }
  const tabTrain = { id: 'antrenament', label: 'Antrenament', render: trainer };

  const tabPieces = { id: 'piese', label: 'Piese și linii de bas', render(el) {
    el.append(h('p.muted', 'Exerciții și piese scurte. Motivele marcate „original” sunt scrise pentru acest curs; „Oda bucuriei” este în domeniul public. Ascultă, apoi cântă împreună, încet.'));
    el.append(h('div.sousafon-pieces', PIECES.map((p) => pieceCard(p))));
  } };

  const tabFing = { id: 'digitatii', label: 'Digitații', render(el) {
    el.append(h('p.muted', 'Sousafon în Mi♭, 3 valve. Notele din gama Mi♭ major sunt îngroșate. „Alternative” = alte armonici/combinații pentru aceeași notă (utile la pasaje rapide, cu profesorul).'));
    const rows = [];
    for (let m = 63; m >= 33; m--) {
      const f = fing(m), al = alts(m);
      rows.push(h('tr' + (MAJ.has(m % 12) ? '.sousafon-scale' : ''),
        h('td', ro(m)), h('td', en(m)), h('td', f ? dots(f.v) : '—'), h('td', f ? fl(f.v) : '—'), h('td', f ? 'a' + PARTIAL[f.h] : '—'),
        h('td.small.muted', al.length ? al.map((a) => 'a' + PARTIAL[a.h] + ' + ' + fl(a.v)).join(', ') : '—'),
        h('td', h('button.btn', { type: 'button', 'aria-label': 'Ascultă ' + full(m), onclick: () => { A.ctx(); voice(m, { dur: 0.9 }); } }, 'Ascultă'))));
    }
    el.append(h('div.scroll-x', h('table.sousafon-table', h('thead', h('tr', ['Nota', 'Intl.', 'Valve', 'Cifre', 'Armonica', 'Alternative', ''].map((t) => h('th', t)))), h('tbody', rows))));
    el.append(h('h3', { style: { marginTop: '24px' } }, 'Seria armonică deschisă (fără valve)'));
    const ser = h('div.sousafon-seg');
    OPEN.forEach((m, i) => ser.append(h('button.btn.sousafon-harm', { type: 'button', onclick: () => { A.ctx(); voice(m, { dur: 1 }); } }, h('b', 'a' + PARTIAL[i]), h('small', ro(m)))));
    el.append(ser, h('p.muted.small', 'Armonica 7 nu se folosește (este prea joasă față de scara temperată); de la armonica 6 la 8 treci direct, cu valve pentru notele dintre ele. Pedala (a1) este tare de scos și se folosește rar la început.'));
    el.append(h('h3', { style: { marginTop: '24px' } }, 'Valvele'), h('div.scroll-x', h('table.sousafon-table', h('thead', h('tr', ['Valve', 'Coboară', 'Semitonuri'].map((t) => h('th', t)))),
      h('tbody', [['0', 'nimic', '0'], ['2', '1/2 ton', '1'], ['1', '1 ton', '2'], ['1+2 sau 3', '1 ton și jumătate', '3'], ['2+3', '2 tonuri', '4'], ['1+3', '2 tonuri și jumătate', '5'], ['1+2+3', '3 tonuri', '6']].map((r) => h('tr', r.map((c) => h('td', c))))))));
  } };

  S.register({
    id: 'sousafon', name: 'Sousafon', family: 'Suflători',
    tagline: 'Basul care merge cu fanfara: aer larg, note scurte, um-pa.',
    intro: 'Tubă de marș în Mi♭, purtată pe umăr, cu 3 valve. Înveți respirația, ambușura, seria armonicelor, gama Mi♭ major și liniile de bas în marș (um-pa simplificat).',
    lessons: L, tabs: [tabPlay, tabTrain, tabPieces, tabFing],
  });
})();
