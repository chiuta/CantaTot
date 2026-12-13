/* SPDX-License-Identifier: Apache-2.0 */
/* Tabla — modul pentru „Școala de instrumente”. De sine stătător; vezi MODULE_API.md. */
(function () {
  const S = window.School, h = S.h, A = S.audio, M = S.music;

  /* ------------------------------------------------------------------ stil */
  if (!document.getElementById('tabla-style')) {
    const st = document.createElement('style');
    st.id = 'tabla-style';
    st.textContent = `
.tabla-svg { width: 100%; max-width: 640px; height: auto; display: block; margin: 0 auto; touch-action: none; user-select: none; -webkit-user-select: none; }
.tabla-svg .z { cursor: pointer; transition: filter .15s; }
.tabla-svg .z.hit { filter: brightness(1.7); transition: none; }
.tabla-svg text.w { fill: #eee; }
.tabla-svg text { font: 700 17px var(--font-body); fill: #2a2118; pointer-events: none; }
.tabla-svg text.sm { font-size: 14px; font-weight: 600; }
.tabla-svg text.cap { font-size: 15px; fill: #d9e2dd; letter-spacing: .05em; }
.tabla-log { display: flex; flex-wrap: wrap; gap: 4px; min-height: 30px; justify-content: center; margin-top: 8px; }
.tabla-log span { padding: 3px 8px; border-radius: 6px; font: 700 .8rem var(--font-body); background: #e0a443; color: #14201e; }
.tabla-log span.b { background: #f08a6c; } .tabla-log span.c { background: #7fd1b9; }
.tabla-btns { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 10px; }
.tabla-btns button { min-height: 44px; min-width: 64px; touch-action: manipulation; }
.tabla-cycle { display: flex; flex-wrap: wrap; gap: 8px 0; }
.tabla-vib { display: flex; border-left: 3px solid var(--line); padding-left: 4px; margin-right: 6px; }
.tabla-cell { width: 54px; min-height: 76px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); margin-right: 3px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 4px 2px; position: relative; }
.tabla-cell .mk { font: 800 .85rem var(--font-display); height: 1.1em; color: var(--brass); }
.tabla-cell .bol { font: 800 .98rem var(--font-body); }
.tabla-cell .nr { font-size: .7rem; color: var(--muted); }
.tabla-cell .act { font-size: .62rem; color: var(--muted); height: 1em; }
.tabla-cell.khali { border-style: dashed; }
.tabla-cell.sam { border-color: var(--brass); border-width: 2px; }
.tabla-cell.rest .bol { color: var(--muted); font-weight: 600; }
.tabla-cell.bay::after { content: ""; position: absolute; right: 4px; top: 4px; width: 7px; height: 7px; border-radius: 50%; background: #f08a6c; }
.tabla-cell.now { background: var(--brass); border-color: var(--brass); }
.tabla-cell.now .bol, .tabla-cell.now .mk, .tabla-cell.now .nr, .tabla-cell.now .act { color: #14201e; }
.tabla-cell.pick { cursor: pointer; border-color: var(--spruce); }
.tabla-cell.blank .bol { color: var(--spruce); }
.tabla-cell.ok { outline: 3px solid var(--good); } .tabla-cell.ko { outline: 3px solid var(--bad); }
.tabla-big { font: 800 1.5rem var(--font-display); min-height: 1.4em; }
.tabla-bar { position: relative; height: 48px; border-radius: 8px; background: #1d2b28; overflow: hidden; }
.tabla-bar::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: #e0a443; }
.tabla-bar i { position: absolute; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: #e9efe9; opacity: .35; }
.tabla-bar i.last { opacity: 1; background: #e0a443; width: 16px; height: 16px; margin: -8px 0 0 -8px; }
.tabla-ref table { border-collapse: collapse; font-size: .9rem; width: 100%; min-width: 520px; }
.tabla-ref th, .tabla-ref td { border-bottom: 1px solid var(--line); padding: 6px 10px 6px 0; text-align: left; vertical-align: top; }
.tabla-tag { font-size: .72rem; font-weight: 700; padding: 1px 7px; border-radius: 99px; border: 1px solid var(--line); white-space: nowrap; }
.tabla-tag.v { color: var(--muted); } .tabla-tag.s { color: var(--good); }
.tabla-kv { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; }
`;
    document.head.append(st);
  }

  /* ---------------------------------------------------------------- tonică */
  // Sa = tonica dayanului (MIDI). Implicit Do4 ≈ 261,6 Hz (aprox. 260 Hz).
  let sa = S.store.get('tabla.sa', 60);
  if (typeof sa !== 'number' || sa < 55 || sa > 70) sa = 60;
  const saHz = () => M.freq(sa);
  const saLabel = (m) => M.ro(m) + ' (' + M.name(m, false) + ')';

  /* ---------------------------------------------------------------- sunete */
  // Tipuri de lovitură: N = Na (dayan, margine), T = Tin (dayan, centru), U = Tun (dayan, variantă),
  // E = Te/Ti (dayan scurt, variantă), G = Ge (bayan deschis), K = Ke (bayan închis).
  function osc(c, t, f0, f1, peak, dec, glide) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (glide || 0.1));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
    o.connect(g); g.connect(A.out);
    o.start(t); o.stop(t + dec + 0.05);
  }
  function strike(kind, o) {
    o = o || {};
    const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), g = o.gain == null ? 1 : o.gain, f = saHz();
    switch (kind) {
      case 'N': // margine: ton clar, parțiale 1-2-3, decay lung
        osc(c, t, f, f, 0.5 * g, 0.65);
        osc(c, t, f * 2, f * 2, 0.22 * g, 0.5);
        osc(c, t, f * 3, f * 3, 0.1 * g, 0.4);
        A.noise({ when: t, dur: 0.02, gain: 0.1 * g, filter: 'bandpass', freq: 2500, q: 1 });
        break;
      case 'T': // centru: mai scurt, mai mult armonic 2
        osc(c, t, f, f, 0.4 * g, 0.5);
        osc(c, t, f * 2, f * 2, 0.3 * g, 0.4);
        osc(c, t, f * 3, f * 3, 0.16 * g, 0.3);
        A.noise({ when: t, dur: 0.025, gain: 0.12 * g, filter: 'bandpass', freq: 1700, q: 1 });
        break;
      case 'U': // Tun (variantă): ton plin, rezonant
        osc(c, t, f, f * 0.98, 0.5 * g, 0.9, 0.3);
        osc(c, t, f * 2, f * 1.96, 0.16 * g, 0.6, 0.3);
        A.noise({ when: t, dur: 0.015, gain: 0.06 * g, filter: 'lowpass', freq: 1200 });
        break;
      case 'E': // Te/Ti (variantă): scurt, înăbușit
        osc(c, t, f, f, 0.32 * g, 0.12);
        osc(c, t, f * 2, f * 2, 0.12 * g, 0.08);
        A.noise({ when: t, dur: 0.05, gain: 0.22 * g, filter: 'bandpass', freq: 2200, q: 1 });
        break;
      case 'G': // bayan deschis: bas cu glissando în sus
        osc(c, t, 84, 124, 0.9 * g, 0.55, 0.28);
        osc(c, t, 168, 230, 0.12 * g, 0.2, 0.2);
        A.noise({ when: t, dur: 0.05, gain: 0.2 * g, filter: 'lowpass', freq: 400 });
        break;
      case 'K': // bayan închis: sec, fără ton
        A.noise({ when: t, dur: 0.06, gain: 0.5 * g, filter: 'bandpass', freq: 1300, q: 0.9 });
        A.noise({ when: t, dur: 0.03, gain: 0.3 * g, filter: 'lowpass', freq: 380 });
        osc(c, t, 130, 110, 0.18 * g, 0.03, 0.02);
        break;
    }
  }

  // bol -> loviturile componente
  const BOL = {
    Na: ['N'], Ta: ['N'], Tin: ['T'], Tun: ['U'], Tu: ['U'], Te: ['E'], Ti: ['E'],
    Ge: ['G'], Ke: ['K'], Ka: ['K'], Dha: ['N', 'G'], Dhin: ['T', 'G'], Dhi: ['T', 'G'],
  };
  function playBol(bol, when, gain) {
    if (bol === 'Tirakita') { // variantă: patru lovituri rapide, aproximare
      const k = ['E', 'N', 'E', 'N'];
      k.forEach((s, i) => strike(s, { when: (when || A.now()) + i * 0.075, gain: (gain || 1) * 0.7 }));
      return;
    }
    (BOL[bol] || []).forEach((k) => strike(k, { when, gain }));
  }
  const hasBayan = (bol) => (BOL[bol] || []).includes('G') || (BOL[bol] || []).includes('K');

  /* ----------------------------------------------------------------- tala */
  // Grafiile bolurilor variază între școli; aici: Teental în forma Na Tin Tin Na la khali.
  const TALA = {
    teental: {
      name: 'Teental', beats: 16, groups: [4, 4, 4, 4], marks: ['x', '', '', '', '2', '', '', '', '0', '', '', '', '3', '', '', ''],
      bols: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Na', 'Tin', 'Tin', 'Na', 'Na', 'Dhin', 'Dhin', 'Dha'],
      info: '16 bătăi (matra), 4 + 4 + 4 + 4. Sam pe 1, tali (palmă) pe 5 și 13, khali (undă) pe 9.',
    },
    dadra: {
      name: 'Dadra', beats: 6, groups: [3, 3], marks: ['x', '', '', '0', '', ''],
      bols: ['Dha', 'Dhi', 'Na', 'Dha', 'Tu', 'Na'],
      info: '6 bătăi, 3 + 3. Sam pe 1, khali pe 4.',
    },
    keherwa: {
      name: 'Keherwa', beats: 8, groups: [4, 4], marks: ['x', '', '', '', '0', '', '', ''],
      bols: ['Dha', 'Ge', 'Na', 'Ti', 'Na', 'Ka', 'Dhi', 'Na'],
      info: '8 bătăi, 4 + 4. Sam pe 1, khali pe 5.',
    },
  };
  const ACT = { x: 'palmă', 2: 'palmă', 3: 'palmă', 0: 'undă' };

  /* ------------------------------------------------------------- utilitare */
  function scope() {
    const fns = [];
    const run = () => { while (fns.length) { try { fns.pop()(); } catch (e) { console.error(e); } } };
    return { add(fn) { fns.push(fn); S.onLeave(run); }, run };
  }
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function tonicSelect(onChange) {
    const sel = h('select.input', { 'aria-label': 'Tonica Sa a dayanului', onchange: () => { sa = +sel.value; S.store.set('tabla.sa', sa); if (onChange) onChange(); } },
      Array.from({ length: 12 }, (_, i) => 57 + i).map((m) => h('option', { value: m, selected: m === sa }, saLabel(m) + ' ≈ ' + Math.round(M.freq(m)) + ' Hz')));
    return h('label.field', h('span', 'Sa (tonica dayanului)'), sel);
  }

  /* --------------------------------------------- tobele (SVG, multi-touch) */
  const KEYS = { KeyJ: 'Na', KeyK: 'Tin', KeyL: 'Tun', KeyF: 'Ge', KeyD: 'Ke', KeyU: 'Dha', KeyI: 'Dhin' };
  function instrument(el, opts) {
    opts = opts || {};
    const sc = scope();
    const NS = 'http://www.w3.org/2000/svg';
    const log = h('div.tabla-log', { 'aria-live': 'off' });
    const mk = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = mk('svg', { viewBox: '0 0 640 320', class: 'tabla-svg', role: 'img', 'aria-label': 'Bayan (stânga) și dayan (dreapta) văzute de sus. Dayan: margine = Na, centru = Tin, cercul negru = Tun. Bayan: centru = Ge, margine = Ke.' });
    const zones = {};
    function zone(bol, shape, fill) {
      const e = mk(shape.t, Object.assign({ class: 'z', 'data-bol': bol }, shape.a)); e.style.fill = fill;
      zones[bol] = e; e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); hit(bol); });
      return e;
    }
    // bayan (stânga): margine = Ke, centru = Ge
    svg.append(mk('circle', { cx: 185, cy: 165, r: 138, fill: '#a9a9a0', stroke: '#6c6c66', 'stroke-width': 4 }));
    svg.append(zone('Ke', { t: 'circle', a: { cx: 185, cy: 165, r: 120 } }, '#d8c9a6'));
    svg.append(zone('Ge', { t: 'circle', a: { cx: 185, cy: 165, r: 74 } }, '#e8dcc0'));
    svg.append(mk('circle', { cx: 168, cy: 165, r: 30, fill: '#1c1c1c', 'pointer-events': 'none' }));
    // dayan (dreapta): margine = Na, centru = Tin, cerc negru = Tun
    svg.append(mk('circle', { cx: 480, cy: 165, r: 112, fill: '#8a5a33', stroke: '#5b3a20', 'stroke-width': 4 }));
    svg.append(zone('Na', { t: 'circle', a: { cx: 480, cy: 165, r: 96 } }, '#e2d3ae'));
    svg.append(zone('Tin', { t: 'circle', a: { cx: 480, cy: 165, r: 64 } }, '#ecdfc0'));
    svg.append(zone('Tun', { t: 'circle', a: { cx: 480, cy: 165, r: 30 } }, '#222'));
    const T = (x, y, s, c) => { const e = mk('text', { x, y, 'text-anchor': 'middle', class: c || '' }); e.textContent = s; svg.append(e); };
    T(185, 64, 'Ke (închis)'); T(185, 232, 'Ge (deschis)');
    T(480, 84, 'Na (margine)'); T(480, 130, 'Tin (centru)'); T(480, 171, 'Tun', 'sm w');
    const cap1 = mk('text', { x: 185, y: 312, 'text-anchor': 'middle', class: 'cap' }); cap1.textContent = 'BAYAN (stânga, bas)'; svg.append(cap1);
    const cap2 = mk('text', { x: 480, y: 312, 'text-anchor': 'middle', class: 'cap' }); cap2.textContent = 'DAYAN (dreapta, acordat pe Sa)'; svg.append(cap2);
    const flash = (bol) => { const e = zones[bol]; if (!e) return; e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 110); };
    function hit(bol) {
      playBol(bol);
      (BOL[bol] || []).forEach((k) => flash({ N: 'Na', T: 'Tin', U: 'Tun', E: 'Tin', G: 'Ge', K: 'Ke' }[k]));
      const cls = BOL[bol].includes('G') && BOL[bol].length > 1 ? 'c' : (bol === 'Ge' || bol === 'Ke' ? 'b' : '');
      log.append(h('span' + (cls ? '.' + cls : ''), bol));
      while (log.children.length > 14) log.firstChild.remove();
      if (opts.onHit) opts.onHit(bol);
    }
    const btns = h('div.tabla-btns', ['Dha', 'Dhin'].map((b) => h('button.btn', { type: 'button', onpointerdown: (e) => { e.preventDefault(); hit(b); }, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(b); } } }, b + (b === 'Dha' ? ' (Na + Ge)' : ' (Tin + Ge)'))));
    const kd = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) return;
      const b = KEYS[e.code]; if (b) { e.preventDefault(); hit(b); }
    };
    document.addEventListener('keydown', kd);
    sc.add(() => document.removeEventListener('keydown', kd));
    const help = h('p.small', { style: { color: 'var(--stage-ink)', textAlign: 'center', margin: '8px 0 0' } },
      'Taste: ', h('kbd', 'J'), ' Na · ', h('kbd', 'K'), ' Tin · ', h('kbd', 'L'), ' Tun · ', h('kbd', 'F'), ' Ge · ', h('kbd', 'D'), ' Ke · ', h('kbd', 'U'), ' Dha · ', h('kbd', 'I'), ' Dhin. Pe ecran tactil poți atinge ambele tobe deodată.');
    el.append(h('div.stage', svg, btns, log, help));
    return { hit };
  }

  /* ---------------------------------------- ciclu de tala (cântat / afișat) */
  // spec: {bols, groups, marks, beats}; opts: {bpm, loud}
  function cyclePlayer(el, spec, o) {
    o = o || {};
    const sc = scope();
    let cells = [], m = null, cycles = 0;
    const cyc = h('div.tabla-cycle', { role: 'group', 'aria-label': 'Ciclul tala' });
    const readout = h('div.tabla-big', { 'aria-live': 'off' }, ' ');
    const cnt = h('span.muted.small', '');
    const bpmV = h('span.num', String(o.bpm || 60));
    const layaV = h('span.muted.small', '');
    const setLaya = (b) => { layaV.textContent = b < 55 ? 'lent (vilambit, orientativ)' : b < 110 ? 'mediu (madhya, orientativ)' : 'rapid (drut, orientativ)'; };
    let drums = true;
    function build() {
      cyc.replaceChildren(); cells = [];
      let i = 0;
      spec.groups.forEach((g) => {
        const vib = h('div.tabla-vib');
        for (let k = 0; k < g; k++, i++) {
          const mk = spec.marks[i] || '', bol = spec.bols[i];
          const c = h('div.tabla-cell' + (mk === 'x' ? '.sam' : '') + (mk === '0' ? '.khali' : '') + (bol ? '' : '.rest') + (bol && hasBayan(bol) ? '.bay' : ''),
            h('span.mk', mk), h('span.bol', bol || '·'), h('span.nr', String(i + 1)), h('span.act', ACT[mk] || ''));
          cells.push(c); vib.append(c);
        }
        cyc.append(vib);
      });
    }
    build();
    function mark(step) {
      cells.forEach((c, i) => c.classList.toggle('now', i === step));
      if (step < 0) { readout.textContent = ' '; return; }
      const mk = spec.marks[step];
      readout.textContent = (step + 1) + ' · ' + (spec.bols[step] || 'pauză') + (mk ? ' · ' + (mk === '0' ? (step === 0 ? 'sam' : 'khali (undă)') : mk === 'x' ? 'sam (palmă)' : 'tali (palmă)') : '');
      if (step === 0) { cycles++; cnt.textContent = 'Cicluri: ' + cycles; }
    }
    function make() {
      if (m) m.stop();
      m = S.metronome({
        bpm: +bpmIn.value, steps: spec.bols.length, stepsPerBeat: 1, click: false,
        onSchedule: (step, t) => {
          const b = spec.bols[step];
          if (drums && b) playBol(b, t, o.loud || 1);
          if (clickOn.checked) A.tone(step === 0 ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.07, release: 0.03 });
        },
        onStep: mark,
        onStop: () => { mark(-1); play.textContent = 'Pornește'; play.setAttribute('aria-pressed', 'false'); },
      });
    }
    const bpmIn = h('input', { type: 'range', min: 30, max: 200, value: o.bpm || 60, 'aria-label': 'Tempo în bătăi pe minut', oninput: () => { bpmV.textContent = bpmIn.value; setLaya(+bpmIn.value); if (m) m.bpm = +bpmIn.value; } });
    const clickOn = h('input', { type: 'checkbox', checked: !!o.click });
    const drumsOn = h('input', { type: 'checkbox', checked: true, onchange: () => { drums = drumsOn.checked; } });
    const play = h('button.btn.primary', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (!m) make();
      if (m.running) { m.stop(); return; }
      cycles = 0; cnt.textContent = 'Cicluri: 0'; m.steps = spec.bols.length; m.bpm = +bpmIn.value; m.start();
      play.textContent = 'Oprește'; play.setAttribute('aria-pressed', 'true');
    } }, 'Pornește');
    sc.add(() => { if (m) m.stop(); });
    setLaya(+bpmIn.value);
    const api = {
      setSpec(s) { if (m) m.stop(); spec = s; build(); mark(-1); cycles = 0; cnt.textContent = ''; },
      stop() { if (m) m.stop(); },
    };
    el.append(h('div.card.col', { style: { gap: '12px' } },
      h('div.scroll-x', cyc), readout,
      h('div.row', { style: { flexWrap: 'wrap', gap: '14px', alignItems: 'center' } }, play,
        h('label.field', { style: { flex: '1 1 200px' } }, h('span', 'Tempo: ', bpmV, ' bătăi/min · ', layaV), bpmIn),
        h('label.row.small', { style: { gap: '6px' } }, drumsOn, 'Sunet de tobe'),
        h('label.row.small', { style: { gap: '6px' } }, clickOn, 'Metronom (click)'), cnt),
      h('p.small.muted', { style: { margin: 0 } }, 'Punctul roșu din colț = bol cu bayan (Ge sau Ke). La khali, bayanul tace.')));
    return api;
  }

  function listenBox(el, bols, descr) {
    el.append(h('div.card.col', { style: { gap: '8px' } }, h('div.eyebrow', 'Ascultă'),
      h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, bols.map((b) => h('button.btn', { type: 'button', style: { minHeight: '44px' }, onclick: () => playBol(b) }, b))),
      descr ? h('p.small.muted', { style: { margin: 0 } }, descr) : null));
  }

  /* ------------------------------------------------------------ compoziții */
  const KAYDA = {
    tema: ['Dha', 'Ge', 'Na', 'Tin', 'Na', 'Ge', 'Tin', 'Na', 'Na', 'Ke', 'Na', 'Tin', 'Na', 'Ke', 'Tin', 'Dha'],
    var1: ['Dha', 'Ge', 'Na', 'Tin', 'Dha', 'Ge', 'Na', 'Tin', 'Na', 'Ke', 'Na', 'Tin', 'Na', 'Ke', 'Tin', 'Dha'],
  };
  // tihai simplificat: Tin Dha _ Tin Dha _ Tin Dha, ultima lovitură pe sam (bătaia 17 = 1 din ciclul următor)
  const TIHAI = {
    bols: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Na', 'Tin', 'Dha', null, 'Tin', 'Dha', null, 'Tin', 'Dha'],
    groups: [4, 4, 4, 4, 1], marks: ['x', '', '', '', '2', '', '', '', '0', '', '', '', '3', '', '', '', 'x'],
  };
  const spec = (t) => ({ bols: t.bols, groups: t.groups, marks: t.marks });

  /* ---------------------------------------------------------------- lecții */
  const lessons = [
    {
      id: 'instrument', title: 'Instrumentul și părțile lui', level: 1, minutes: 6,
      html: `<p><b>Tabla</b> este o pereche de tobe din muzica clasică și populară a Indiei de Nord (și a țărilor vecine). Se cântă cu degetele și cu palma, nu cu bețe.</p>
<ul><li><b>Dayan</b> (toba din dreapta, cântată cu mâna dreaptă): mai mică, din lemn, acordată pe o notă precisă, <b>Sa</b> (tonica). Dă sunete acute, cu ton clar.</li>
<li><b>Bayan</b> (toba din stânga, cântată cu mâna stângă): mai mare, de obicei din metal sau lut, cu sunet grav. Cu baza palmei apăsată pe piele, înălțimea sunetului se modifică (de unde glissando-ul lui „Ge”).</li>
<li>Pielea fiecărei tobe are o <b>margine</b> (cu ton clar), o zonă <b>centrală</b> și un <b>cerc negru</b> (pastă de fier) care îi dă timbrul.</li></ul>
<p>Pentru dreptaci, dayanul stă la dreapta. Dacă ești stângaci, în practică se inversează adesea poziția tobelor. Întreabă un profesor.</p>
<p>Încearcă mai jos: atinge zonele pentru a auzi fiecare sunet.</p>`,
      demo(el) { instrument(el); },
    },
    {
      id: 'pozitie', title: 'Poziția șezut și mâinile', level: 1, minutes: 5,
      html: `<p>Se cântă șezând pe podea, picioarele încrucișate, spatele drept, dar relaxat. Tobele stau în fața ta, pe suporturi inelare (de pânză), ca să nu alunece.</p>
<ul><li>Dayanul la dreapta, bayanul la stânga, apropiate; coatele mai jos decât pielea tobelor.</li>
<li>Încheietura mâinii e liberă; degetele cad pe piele și sar înapoi (nu „apasă”), altfel sunetul se înăbușă.</li>
<li>Mâna stângă (bayan): palma rămâne aproape de piele; baza palmei poate apăsa sau aluneca pentru a schimba tonul.</li>
<li>Umerii jos, respirație calmă; începe lent.</li></ul>
<p class="note">Detaliile de poziție și de ținere a degetelor diferă între școli (gharane). Un profesor poate corecta ce nu se vede din text.</p>`,
    },
    {
      id: 'acordaj', title: 'Acordarea dayanului pe Sa', level: 1, minutes: 7,
      html: `<p>Dayanul se acordă pe <b>Sa</b>, nota de bază a muzicii (a cântărețului sau a instrumentului melodic). Tobele se acordă în mod real cu un ciocănel, lovind ușor blocurile de lemn dintre frânghii sau marginea inelului, până când <i>Na</i> sună exact ca nota de referință.</p>
<p>În această aplicație alegi tonica: dayanul virtual sună pe nota aleasă (implicit Do ≈ 260 Hz). Ține apăsat butonul ca să asculți nota de referință, apoi lovește „Na” și compară: ar trebui să sune ca aceeași notă.</p>
<p class="note">Acordarea pe un instrument real cere răbdare și un profesor; nu lovi puternic pielea sau inelul.</p>`,
      demo(el) {
        const sc = scope(); let held = null;
        const stop = () => { if (held) { held.stop(); held = null; } };
        const label = h('span.muted.small', '');
        const upd = () => { label.textContent = 'Sa = ' + saLabel(sa) + ', ' + saHz().toFixed(1) + ' Hz'; };
        const ref = h('button.btn.primary', { type: 'button', style: { minHeight: '48px', touchAction: 'none' },
          onpointerdown: (e) => { e.preventDefault(); stop(); held = A.tone(saHz(), { dur: null, gain: 0.22, attack: 0.02, release: 0.12, partials: [1, 0.2] }); },
          onpointerup: stop, onpointerleave: stop, onpointercancel: stop }, 'Ține apăsat: nota de referință Sa');
        sc.add(stop);
        el.append(h('div.card.col', { style: { gap: '10px' } }, tonicSelect(upd), h('div.row', { style: { flexWrap: 'wrap', gap: '10px', alignItems: 'center' } }, ref, h('button.btn', { type: 'button', style: { minHeight: '48px' }, onclick: () => strike('N') }, 'Na (dayan)')), label));
        upd();
      },
    },
    {
      id: 'na-tin', title: 'Dayanul: Na și Tin', level: 1, minutes: 8,
      html: `<p><b>Na</b> (în unele grafii <b>Ta</b>): lovitură cu vârful degetului arătător pe <i>marginea</i> pielii dayanului, apoi degetul se ridică imediat, ca sunetul să sune. Rezultă un ton clar, pe Sa.</p>
<p><b>Tin</b>: lovitură în zona <i>centrală</i> a pielii; sunet un pic mai plin, cu mai multă armonie de octavă.</p>
<p>Exercițiu: alternează încet Na – Tin – Na – Tin, lăsând fiecare sunet să sune.</p>
<p class="note">Grafiile bolurilor variază între cărți și școli. Aici folosim Na, Tin, Ge, Ke, Dha, Dhin; „Ta” = „Na”, „Ka” = „Ke”.</p>`,
      demo(el) { listenBox(el, ['Na', 'Tin'], 'Na: margine, ton clar. Tin: centru.'); instrument(el); },
    },
    {
      id: 'ge-ke', title: 'Bayanul: Ge și Ke', level: 1, minutes: 8,
      html: `<p><b>Ge</b> (sau <b>Ghe</b>): bayan <i>deschis</i>. Degetele lovesc pielea și revin, iar baza palmei alunecă ușor, dând un bas cu glissando în sus.</p>
<p><b>Ke</b> (sau <b>Ka</b>): bayan <i>închis</i>. Palma sau degetele rămân pe piele și înăbușă sunetul: lovitură seacă, fără ton.</p>
<p>Exercițiu: Ge – Ke – Ge – Ke, apoi Ge Ge Ke Ge. Observă contrastul între bas lung și lovitură scurtă.</p>`,
      demo(el) { listenBox(el, ['Ge', 'Ke'], 'Ge: bas care urcă. Ke: sec, fără ton.'); instrument(el); },
    },
    {
      id: 'dha-dhin', title: 'Dha și Dhin: două tobe deodată', level: 1, minutes: 8,
      html: `<p>Multe boluri sunt <b>combinații</b>, cu ambele mâini simultan:</p>
<ul><li><b>Dha</b> = Na (dayan) + Ge (bayan)</li><li><b>Dhin</b> = Tin (dayan) + Ge (bayan)</li></ul>
<p>Cele două lovituri trebuie să cadă exact odată. Exersează lent: întâi Ge singur, apoi adaugă Na deasupra. La Dhin, în loc de Na pe margine, mâna dreaptă lovește centrul.</p>`,
      demo(el) { listenBox(el, ['Na', 'Ge', 'Dha', 'Tin', 'Dhin'], 'Compară Na + Ge cu Dha, apoi Tin + Ge cu Dhin.'); instrument(el); },
    },
    {
      id: 'teental-bol', title: 'Teental pe vorbit (bol)', level: 2, minutes: 10,
      html: `<p>Tabla se învață mai întâi <b>vorbind</b> bolurile, apoi cântându-le. <b>Teental</b> este cea mai răspândită tala: 16 bătăi (matra), împărțite 4 + 4 + 4 + 4. Theka (modelul de bază) este:</p>
<p><b>Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Na Tin Tin Na | Na Dhin Dhin Dha</b></p>
<p>Rostește tare, odată cu ciclul, apăsat pe prima bătaie. Poți opri sunetul tobelor din bifa „Sunet de tobe” și să rostești singur.</p>
<p class="note">Grafiile variază: mulți scriu a treia grupă „Dha Tin Tin Ta” și a patra „Ta Dhin Dhin Dha”. Structura (bayan tace la khali) e aceeași.</p>`,
      demo(el) { cyclePlayer(el, spec(TALA.teental), { bpm: 50 }); },
    },
    {
      id: 'sam-khali', title: 'Sam, khali, tali: numărătoarea ciclului', level: 2, minutes: 9,
      html: `<p>Ciclul tala are puncte de reper:</p>
<ul><li><b>Sam</b>: prima bătaie, ținta spre care ajung toate frazele. Notat „x”.</li>
<li><b>Tali</b>: bătăi marcate cu palma (în Teental: 5 și 13), notate 2 și 3.</li>
<li><b>Khali</b> („gol”): bătaie marcată cu o <i>undă</i> a mâinii, fără sunet (în Teental: 9), notată 0. În theka, bayanul nu sună: de aceea bolurile sunt Na/Tin, fără Ge.</li></ul>
<p>Cântă „clap-wave”: palmă pe 1, palmă pe 5, undă pe 9, palmă pe 13, rostind bolurile. Dadra (6 bătăi, 3 + 3) are sam pe 1 și khali pe 4; Keherwa (8 bătăi, 4 + 4) are sam pe 1 și khali pe 5.</p>`,
      demo(el) { cyclePlayer(el, spec(TALA.teental), { bpm: 45 }); },
    },
    {
      id: 'theka-tobe', title: 'Theka de Teental pe tobe', level: 2, minutes: 12,
      html: `<p>Cântă acum theka pe cele două tobe, cu tempo lent și constant. Ordinea: citește bolul, pregătește ambele mâini, lovește în același timp (la Dha și Dhin).</p>
<p>Sfaturi: nu grăbi pe khali, nu te uita la mâini mai mult decât trebuie, mergi la tempo mai rapid doar când ciclul curge fără greșeli de trei ori la rând. Dacă pierzi sam-ul, oprește-te și reia de la 1.</p>`,
      demo(el) { cyclePlayer(el, spec(TALA.teental), { bpm: 50, loud: 0.5 }); instrument(el); },
    },
    {
      id: 'laya', title: 'Tempo (laya) și alte tala', level: 2, minutes: 8,
      html: `<p><b>Laya</b> înseamnă tempo. În mod obișnuit se vorbește de trei trepte: <b>vilambit</b> (lent), <b>madhya</b> (mediu) și <b>drut</b> (rapid). Nu există cifre fixe; mulți începători exersează lent și cresc treptat.</p>
<p>Alte tala utile, aici cu grafia lor uzuală (grafiile variază):</p>
<ul><li><b>Dadra</b> (6): Dha Dhi Na | Dha Tu Na</li><li><b>Keherwa</b> (8): Dha Ge Na Ti | Na Ka Dhi Na</li></ul>
<p>Alege-le din tabul „Theka”.</p>`,
      demo(el) { cyclePlayer(el, spec(TALA.keherwa), { bpm: 70 }); },
    },
    {
      id: 'kayda', title: 'Un kayda simplu (exemplu didactic)', level: 3, minutes: 12,
      html: `<p><b>Kayda</b> este o compoziție cu temă și variații, construită din bolurile de bază. Mai jos: un <i>exemplu didactic original, simplificat</i> în Teental, nu o compoziție tradițională.</p>
<p>Tema: Dha Ge Na Tin | Na Ge Tin Na | Na Ke Na Tin | Na Ke Tin Dha. La khali, Ge se înlocuiește cu Ke (bayanul „tace”). Variația: a doua grupă repetă începutul („Dha Ge Na Tin”).</p>
<p>Cântă tema de două ori, apoi variația, apoi iar tema, mereu terminând pe sam.</p>`,
      demo(el) {
        const wrap = h('div.col', { style: { gap: '10px' } });
        const box = h('div'); let pl = null;
        const pick = (name) => { if (pl) pl.setSpec({ bols: KAYDA[name], groups: [4, 4, 4, 4], marks: TALA.teental.marks }); };
        wrap.append(h('div.row', { style: { gap: '8px' } },
          h('button.btn', { type: 'button', onclick: () => pick('tema') }, 'Tema'), h('button.btn', { type: 'button', onclick: () => pick('var1') }, 'Variația')), box);
        el.append(wrap);
        pl = cyclePlayer(box, { bols: KAYDA.tema, groups: [4, 4, 4, 4], marks: TALA.teental.marks }, { bpm: 50 });
      },
    },
    {
      id: 'tihai', title: 'Tihai simplu: finalul spre sam', level: 3, minutes: 10,
      html: `<p><b>Tihai</b> este o frază repetată de trei ori, cu pauze egale, care se termină pe sam. Exemplu simplificat în Teental, pornind de la bătaia 10: <b>Tin Dha _ Tin Dha _ Tin Dha</b>, ultima lovitură nimerind pe sam (bătaia 1 a ciclului următor).</p>
<p>Numără pauzele („_”) cu mâna: dacă greșești, vei ateriza pe altă bătaie decât sam. Exersează lent, cu palma pe tali și unda pe khali.</p>`,
      demo(el) { cyclePlayer(el, spec(TIHAI), { bpm: 45 }); },
    },
    {
      id: 'improvizatie', title: 'Improvizație simplă pe theka', level: 3, minutes: 10,
      html: `<p>După ce theka e sigură, încearcă să „încarci” ciclul fără să pierzi sam-ul: păstrează bayanul (Ge) constant și variază dayanul, adaugă Tin în plus între loviturile de bază sau tace puțin și revino.</p>
<p>Regulă de aur: orice variație trebuie să se încheie exact pe bătaia următoare a ciclului. Dacă te rătăcești, revino la theka simplă pe următorul sam.</p>
<p class="note">Aici theka merge ușor în fundal; improvizează pe tobele de dedesubt.</p>`,
      demo(el) { cyclePlayer(el, spec(TALA.teental), { bpm: 50, loud: 0.45 }); instrument(el); },
    },
  ];

  /* ------------------------------------------------------------------ taburi */
  function tabCanta(el) {
    el.append(h('div.row', { style: { flexWrap: 'wrap', alignItems: 'end', gap: '14px', marginBottom: '10px' } }, tonicSelect(), h('p.muted.small', { style: { margin: 0 } }, 'Dayanul sună pe tonica aleasă.')));
    instrument(el);
  }

  function tabTheka(el) {
    let key = S.store.get('tabla.tala', 'teental'); if (!TALA[key]) key = 'teental';
    const info = h('p.muted', TALA[key].info);
    const slot = h('div'); let pl = null;
    const sel = h('select.input', { 'aria-label': 'Tala', onchange: () => { key = sel.value; S.store.set('tabla.tala', key); info.textContent = TALA[key].info; pl.setSpec(spec(TALA[key])); } },
      Object.keys(TALA).map((k) => h('option', { value: k, selected: k === key }, TALA[k].name + ' (' + TALA[k].beats + ')')));
    el.append(h('div.row', { style: { flexWrap: 'wrap', alignItems: 'end', gap: '14px', marginBottom: '8px' } }, h('label.field', h('span', 'Tala'), sel), tonicSelect()), info, slot,
      h('p.small.muted', 'Clap-wave: palmă pe sam și pe tali, undă a mâinii pe khali. Grafia bolurilor variază între școli.'));
    pl = cyclePlayer(slot, spec(TALA[key]), { bpm: 60 });
  }

  /* ---- Antrenament ---- */
  function recKey(k) { return 'tabla.rec.' + k; }
  function trainPrecision(el) {
    const sc = scope();
    const BPM = 70, N = 16;
    let m = null, beats = [], taps = [], on = false;
    const bar = h('div.tabla-bar'), out = h('p.tabla-big', ' '), rec = S.store.get(recKey('prec'), null);
    const info = h('p.muted.small', rec ? 'Record: ' + rec + ' ms medie' : 'Niciun record încă.');
    const tapBtn = h('button.btn.primary', { type: 'button', style: { minHeight: '72px', minWidth: '160px', fontSize: '1.1rem', touchAction: 'none' }, onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'Lovește (Na)');
    const start = h('button.btn', { type: 'button', onclick: begin }, 'Începe testul (' + N + ' lovituri)');
    function begin() {
      if (m) m.stop(); beats = []; taps = []; bar.replaceChildren(); out.textContent = 'Ascultă clic-ul și lovește pe bătaie.'; on = true;
      m = S.metronome({ bpm: BPM, steps: 4, stepsPerBeat: 1, click: true, onSchedule: (s, t) => { beats.push(t); }, onStop: () => { on = false; } });
      m.start(); sc.add(() => { if (m) m.stop(); });
    }
    function tap() {
      strike('N');
      if (!on || !beats.length) return;
      const now = A.now();
      let best = null;
      beats.forEach((b) => { const d = (now - b) * 1000; if (best == null || Math.abs(d) < Math.abs(best)) best = d; });
      if (Math.abs(best) > 60 / BPM * 500) return;
      taps.push(best);
      const x = 50 + Math.max(-1, Math.min(1, best / 250)) * 48;
      bar.querySelectorAll('i.last').forEach((i) => i.classList.remove('last'));
      bar.append(h('i.last', { style: { left: x + '%' } }));
      out.textContent = (best > 0 ? '+' : '') + Math.round(best) + ' ms (' + (Math.abs(best) < 30 ? 'foarte bine' : best > 0 ? 'ușor târziu' : 'ușor devreme') + ')';
      if (taps.length >= N) {
        m.stop();
        const avg = Math.round(taps.reduce((s, v) => s + Math.abs(v), 0) / taps.length);
        const prev = S.store.get(recKey('prec'), null);
        if (prev == null || avg < prev) { S.store.set(recKey('prec'), avg); info.textContent = 'Record nou: ' + avg + ' ms'; } else info.textContent = 'Medie: ' + avg + ' ms (record: ' + prev + ' ms)';
        out.textContent = 'Gata. Abatere medie: ' + avg + ' ms.';
      }
    }
    const kd = (e) => { if (e.code === 'Space' && !e.repeat && !/BUTTON|INPUT|SELECT/.test(e.target.tagName)) { e.preventDefault(); tap(); } };
    document.addEventListener('keydown', kd); sc.add(() => document.removeEventListener('keydown', kd));
    el.append(h('div.card.col', { style: { gap: '10px' } },
      h('p', 'Clic-ul merge la ' + BPM + ' bătăi/min. Lovește „Na” exact pe clic (buton sau bara de spațiu). Latența dispozitivului nu e compensată, deci valorile sunt orientative.'),
      h('div.row', { style: { gap: '10px', flexWrap: 'wrap' } }, start, tapBtn), bar,
      h('div.row.small.muted', { style: { justifyContent: 'space-between' } }, h('span', 'devreme'), h('span', 'la timp'), h('span', 'târziu')), out, info));
    return sc.run;
  }

  function trainRecognize(el) {
    const sc = scope();
    const POOL = ['Na', 'Tin', 'Ge', 'Ke', 'Dha', 'Dhin'];
    let q = 0, score = 0, cur = null, answered = false;
    const status = h('p.tabla-big', ' '), info = h('p.muted.small', 'Record: ' + S.store.get(recKey('rec'), 0) + ' / 10');
    const hear = h('button.btn.primary', { type: 'button', style: { minHeight: '48px' }, onclick: () => { if (cur) playBol(cur); } }, 'Ascultă din nou');
    const answers = h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, POOL.map((b) => h('button.btn', { type: 'button', style: { minHeight: '48px', minWidth: '80px' }, onclick: () => answer(b) }, b)));
    const next = h('button.btn', { type: 'button', onclick: nextQ }, 'Începe');
    function nextQ() {
      if (q >= 10) { q = 0; score = 0; }
      cur = POOL[rnd(POOL.length)]; answered = false; q++;
      status.textContent = 'Întrebarea ' + q + ' din 10. Ce bol e?'; playBol(cur); next.textContent = 'Următoarea';
    }
    function answer(b) {
      if (!cur || answered) return; answered = true;
      if (b === cur) { score++; status.textContent = 'Corect: ' + cur; status.className = 'tabla-big good'; } else { status.textContent = 'Era ' + cur + ' (ai ales ' + b + ')'; status.className = 'tabla-big bad'; }
      if (q >= 10) {
        const prev = S.store.get(recKey('rec'), 0);
        if (score > prev) S.store.set(recKey('rec'), score);
        status.textContent += ' · Scor final: ' + score + ' / 10'; info.textContent = 'Record: ' + Math.max(prev, score) + ' / 10'; next.textContent = 'Reia';
      }
    }
    sc.add(() => {});
    el.append(h('div.card.col', { style: { gap: '10px' } }, h('p', 'Ascultă un bol și alege-l. Indiciu: Ge și Dha/Dhin au bas; Ke e sec; Na și Tin sunt acute.'), h('div.row', { style: { gap: '8px' } }, next, hear), status, answers, info));
  }

  function trainComplete(el) {
    const POOLB = ['Dha', 'Dhin', 'Tin', 'Na'];
    let blanks = [], filled = {}, score = S.store.get(recKey('comp'), 0), streak = 0, sel = null, checked = false;
    const spec0 = TALA.teental;
    const grid = h('div'), status = h('p.tabla-big', ' '), info = h('p.muted.small', 'Cea mai lungă serie: ' + score);
    const choices = h('div.row', { style: { flexWrap: 'wrap', gap: '8px' } }, POOLB.map((b) => h('button.btn', { type: 'button', style: { minHeight: '48px', minWidth: '72px' }, onclick: () => put(b) }, b)));
    function pickBlanks() { const idx = shuffle(spec0.bols.map((_, i) => i)).slice(0, 3).sort((a, b) => a - b); blanks = idx; filled = {}; sel = idx[0]; checked = false; status.textContent = 'Alege bolul lipsă pentru celula marcată.'; status.className = 'tabla-big'; draw(); }
    function put(b) { if (sel == null || checked) return; filled[sel] = b; playBol(b); const i = blanks.indexOf(sel); sel = blanks.find((x, k) => k > i && !filled[x]); if (sel == null) sel = blanks.find((x) => !filled[x]); draw(); }
    function draw() {
      grid.replaceChildren();
      const cyc = h('div.tabla-cycle'); let i = 0;
      spec0.groups.forEach((g) => { const vib = h('div.tabla-vib'); for (let k = 0; k < g; k++, i++) {
        const idx = i, isB = blanks.includes(idx), mk = spec0.marks[idx];
        let cls = 'div.tabla-cell' + (mk === 'x' ? '.sam' : '') + (mk === '0' ? '.khali' : '');
        if (isB) cls += '.blank.pick';
        let txt = isB ? (filled[idx] || '?') : spec0.bols[idx];
        const c = h(cls, { onclick: isB && !checked ? () => { sel = idx; draw(); } : null, style: isB && sel === idx ? { outline: '3px solid var(--spruce)' } : null }, h('span.mk', mk), h('span.bol', txt), h('span.nr', String(idx + 1)));
        if (checked && isB) c.classList.add(filled[idx] === spec0.bols[idx] ? 'ok' : 'ko');
        vib.append(c);
      } cyc.append(vib); });
      grid.append(h('div.scroll-x', cyc));
    }
    const check = h('button.btn.primary', { type: 'button', onclick: () => {
      if (checked) { pickBlanks(); check.textContent = 'Verifică'; return; }
      if (blanks.some((b) => !filled[b])) { status.textContent = 'Completează toate celulele marcate.'; return; }
      checked = true; const ok = blanks.every((b) => filled[b] === spec0.bols[b]);
      if (ok) { streak++; status.textContent = 'Corect. Serie: ' + streak; status.className = 'tabla-big good'; if (streak > score) { score = streak; S.store.set(recKey('comp'), score); info.textContent = 'Cea mai lungă serie: ' + score; } }
      else { streak = 0; status.textContent = 'Nu chiar. Corect era: ' + blanks.map((b) => (b + 1) + ' = ' + spec0.bols[b]).join(', ') + '.'; status.className = 'tabla-big bad'; }
      draw(); check.textContent = 'Următoarea';
    } }, 'Verifică');
    el.append(h('div.card.col', { style: { gap: '10px' } }, h('p', 'Theka de Teental are trei celule goale. Alege o celulă, apoi bolul potrivit. Vezi mai întâi theka în tabul „Theka”.'), grid, choices, h('div.row', { style: { gap: '8px' } }, check), status, info));
    pickBlanks();
  }

  function tabAntrenament(el) {
    const modes = [['prec', 'Precizie ritm', trainPrecision], ['rec', 'Recunoaște bolul', trainRecognize], ['comp', 'Completează theka', trainComplete]];
    let cleanup = null;
    const body = h('div'), bar = h('div.row', { style: { flexWrap: 'wrap', gap: '8px', marginBottom: '10px' } });
    const show = (id) => {
      S.store.set('tabla.mode', id);
      [...bar.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
      if (cleanup) { cleanup(); cleanup = null; }
      body.replaceChildren(); cleanup = modes.find((m) => m[0] === id)[2](body) || null;
    };
    modes.forEach((m) => bar.append(h('button.btn', { type: 'button', 'data-id': m[0], 'aria-pressed': 'false', onclick: () => show(m[0]) }, m[1])));
    el.append(bar, body);
    const saved = S.store.get('tabla.mode', 'prec');
    show(modes.some((m) => m[0] === saved) ? saved : 'prec');
  }

  function tabSilabe(el) {
    const rows = [
      ['Na (Ta)', 'Dayan, vârful degetului pe marginea pielii; ton clar, pe Sa', 'Na', 's'],
      ['Tin', 'Dayan, centrul pielii; ton plin', 'Tin', 's'],
      ['Ge (Ghe)', 'Bayan deschis; bas cu glissando în sus', 'Ge', 's'],
      ['Ke (Ka)', 'Bayan închis; lovitură seacă, fără ton', 'Ke', 's'],
      ['Dha', 'Na + Ge deodată', 'Dha', 's'],
      ['Dhin', 'Tin + Ge deodată', 'Dhin', 's'],
      ['Tun (Tu)', 'Dayan, ton plin și lung; descriere și sunet orientative', 'Tun', 'v'],
      ['Te / Ti', 'Dayan, lovitură scurtă, înăbușită; descriere orientativă', 'Te', 'v'],
      ['Dhi', 'Variantă scurtă a lui Dhin (în Dadra, Keherwa); sunet orientativ', 'Dhi', 'v'],
      ['Tirakita', 'Patru lovituri rapide (frază de umplere); aici doar aproximat', 'Tirakita', 'v'],
    ];
    const tbody = h('tbody', rows.map((r) => h('tr', h('td', h('b', r[0])), h('td', r[1]), h('td', h('span.tabla-tag.' + r[3], r[3] === 's' ? 'de bază' : 'variantă')),
      h('td', h('button.btn', { type: 'button', style: { minHeight: '40px' }, onclick: () => playBol(r[2]) }, 'Ascultă')))));
    el.append(h('p.muted', 'Grafiile (scrierea) bolurilor variază între cărți și școli; aici folosim o singură grafie. „Variantă” = descriere sau sunet orientativ, de confirmat cu un profesor.'),
      h('div.scroll-x.tabla-ref', h('table', h('thead', h('tr', h('th', 'Bol'), h('th', 'Cum se cântă'), h('th', ''), h('th', ''))), tbody)));
  }

  S.register({
    id: 'tabla', name: 'Tabla', family: 'Percuție',
    tagline: 'Dayan și bayan: silabe (bol), tala Teental și ritmuri indiene',
    intro: 'Perechea de tobe din muzica Indiei de Nord. Înveți silabele (bol), acordezi dayanul pe Sa și cânți theka de Teental.',
    lessons,
    tabs: [
      { id: 'canta', label: 'Cântă', render: tabCanta },
      { id: 'theka', label: 'Theka', render: tabTheka },
      { id: 'antrenament', label: 'Antrenament', render: tabAntrenament },
      { id: 'silabe', label: 'Silabe', render: tabSilabe },
    ],
  });
})();
