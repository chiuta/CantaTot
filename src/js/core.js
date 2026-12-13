/* SPDX-License-Identifier: Apache-2.0 */
/* Școala de instrumente — core: registry, routing, audio engine, shared UI.
   Instrument modules call School.register({...}). See MODULE_API.md. */
(function () {
  'use strict';
  const S = (window.School = {});
  const ORDER = ["chitara", "electrica", "bas", "ukulele", "mandolina", "banjo", "cobza", "vioara", "viola", "violoncel", "contrabas", "harpa", "tambal", "pian", "orga", "acordeon", "tobe", "cajon", "djembe", "xilofon", "kalimba", "flaut", "traversier", "clarinet", "oboi", "saxofon", "trompeta", "trombon", "corn", "tuba", "muzicuta", "fluier", "ocarina", "nai", "fagot", "cimpoi", "caval", "sitar", "oud", "bouzouki", "balalaika", "koto", "voce", "timpane", "conga", "tabla", "steelpan", "didgeridoo", "theremin", "harmonium", "flautpan", "oboidamore", "kora", "erhu", "shamisen", "cornet", "eufoniu", "vibrafon", "saz", "santur", "guzheng", "pipa", "charango", "dulcimer", "lauta", "harpaceltica", "titera", "clavecin", "celesta", "melodica", "sintetizator", "tinwhistle", "piccolo", "cornenglez", "shakuhachi", "dizi", "duduk", "bansuri", "flicorn", "clarinetbas", "sousafon", "marimba", "glockenspiel", "handpan", "bongo", "darbuka", "bodhran", "taiko", "boluri", "tamburina"];
  const PLANNED = { chitara: 'Chitară', pian: 'Pian', tobe: 'Tobe', vioara: 'Vioară', ukulele: 'Ukulele', bas: 'Chitară bas', flaut: 'Flaut dulce', trompeta: 'Trompetă', saxofon: 'Saxofon', nai: 'Nai', fagot: 'Fagot', cimpoi: 'Cimpoi', caval: 'Caval', sitar: 'Sitar', oud: 'Oud', bouzouki: 'Bouzouki', balalaika: 'Balalaică', koto: 'Koto', voce: 'Voce', timpane: 'Timpane', conga: 'Conga', tabla: 'Tabla', steelpan: 'Steelpan', didgeridoo: 'Didgeridoo', theremin: 'Theremin', harmonium: 'Harmonium', flautpan: "Flaut de pan", oboidamore: "Oboi d'amore", kora: "Kora", erhu: "Erhu", shamisen: "Shamisen", cornet: "Cornet", eufoniu: "Eufoniu", vibrafon: "Vibrafon", saz: "Saz (bağlama)", santur: "Santur", guzheng: "Guzheng", pipa: "Pipa", charango: "Charango", dulcimer: "Dulcimer", lauta: "Lăută", harpaceltica: "Harpă celtică", titera: "Țiteră", clavecin: "Clavecin", celesta: "Celestă", melodica: "Melodică", sintetizator: "Sintetizator", tinwhistle: "Tin whistle", piccolo: "Piccolo", cornenglez: "Corn englez", shakuhachi: "Shakuhachi", dizi: "Dizi", duduk: "Duduk", bansuri: "Bansuri", flicorn: "Flicorn", clarinetbas: "Clarinet bas", sousafon: "Sousafon", marimba: "Marimba", glockenspiel: "Glockenspiel", handpan: "Handpan", bongo: "Bongo", darbuka: "Darbuka", bodhran: "Bodhrán", taiko: "Taiko", boluri: "Boluri tibetane", tamburina: "Tamburină", electrica: 'Chitară electrică', mandolina: 'Mandolină', banjo: 'Banjo', cobza: 'Cobză', viola: 'Violă', violoncel: 'Violoncel', contrabas: 'Contrabas', harpa: 'Harpă', tambal: 'Țambal', acordeon: 'Acordeon', orga: 'Orgă', traversier: 'Flaut traversier', clarinet: 'Clarinet', oboi: 'Oboi', trombon: 'Trombon', corn: 'Corn', tuba: 'Tubă', muzicuta: 'Muzicuță', fluier: 'Fluier', ocarina: 'Ocarină', xilofon: 'Xilofon', kalimba: 'Kalimba', cajon: 'Cajon', djembe: 'Djembe' };
  const registry = {};

  /* ---------- i18n ---------- */
  // Source language: Romanian. A pack maps the exact Romanian string -> translation; missing keys fall back to Romanian.
  // Every text child and aria-label/title/placeholder/alt passed through h() is translated automatically.
  const LANGS = [['ro', 'Română'], ['en', 'English'], ['fr', 'Français'], ['it', 'Italiano'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'], ['hu', 'Magyar'],
    ['zh', '中文'], ['hi', 'हिन्दी'], ['ar', 'العربية'], ['bn', 'বাংলা'], ['ru', 'Русский'], ['ja', '日本語'], ['ur', 'اردو'], ['id', 'Bahasa Indonesia'], ['tr', 'Türkçe'],
    ['ko', '한국어'], ['vi', 'Tiếng Việt'], ['pl', 'Polski'], ['uk', 'Українська'], ['nl', 'Nederlands'], ['el', 'Ελληνικά'], ['cs', 'Čeština'], ['sv', 'Svenska'], ['th', 'ไทย'], ['fa', 'فارسی']];
  const RTL = ['ar', 'ur', 'fa'], packs = {};
  let lang = 'ro', dict = null, rec = null;
  const t = (str, vars) => {
    if (rec && typeof str === 'string') rec.add(str);
    let r = (dict && typeof str === 'string' && dict[str]) || str;
    if (vars) r = String(r).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return r;
  };
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
    document.title = t('CantaTot — învață să cânți la 90 de instrumente');
    const sf = document.getElementById('site-foot'); if (sf) sf.textContent = t('Apache-2.0 · 100% offline · fără telemetrie');
    const br = document.querySelector('.brand'); if (br) br.setAttribute('aria-label', t('Acasă'));
    const sk = document.getElementById('skip-link'); if (sk) sk.textContent = t('Sari la conținut');
    const nv = document.getElementById('nav'); if (nv) nv.setAttribute('aria-label', t('Instrumente'));
    const ls = document.getElementById('lang-select'); if (ls) { ls.value = lang; ls.setAttribute('aria-label', t('Limba')); }
    const md = document.querySelector('meta[name="description"]');
    if (md) { md.dataset.ro = md.dataset.ro || md.content; md.content = t(md.dataset.ro); }
  }
  S.i18n = {
    LANGS, t, get lang() { return lang; },
    add(code, map) { packs[code] = map; if (code === lang) { dict = map; } },
    // Merge extra keys into a pack (for small additions that do not warrant editing the big pack file).
    extend(code, map) { packs[code] = Object.assign(packs[code] || {}, map); if (code === lang) { dict = packs[code]; } },
    has(code) { return code === 'ro' || !!packs[code]; },
    set(code, silent) {
      if (!LANGS.some((l) => l[0] === code)) code = 'en';
      lang = code; dict = code === 'ro' ? null : packs[code] || null; applyLang();
      try { localStorage.setItem('scoala.lang', JSON.stringify(code)); } catch (e) {}
      if (!silent && S.i18n.onchange) S.i18n.onchange();
    },
    record(set) { rec = set; },
    detect() {
      let c = null; try { c = JSON.parse(localStorage.getItem('scoala.lang')); } catch (e) {}
      if (!c) { const n = (navigator.languages || [navigator.language || 'en']).map((x) => String(x).toLowerCase().split('-')[0]); c = n.find((x) => LANGS.some((l) => l[0] === x)) || 'en'; }
      return c;
    },
  };

  /* ---------- DOM helper ---------- */
  // h('div.card.big', {onclick: fn, style: {...}, html: '<b>x</b>'}, child, 'text', [more])
  const TR_ATTR = { 'aria-label': 1, title: 1, placeholder: 1, alt: 1, label: 1 };
  function h(spec, attrs, ...kids) {
    const parts = spec.split('.');
    const el = document.createElement(parts[0] || 'div');
    if (parts.length > 1) el.className = parts.slice(1).join(' ');
    if (attrs && (typeof attrs !== 'object' || attrs.nodeType || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : (TR_ATTR[k] && typeof v === 'string' ? t(v) : v));
    }
    const add = (c) => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else el.append(c.nodeType ? c : document.createTextNode(typeof c === 'string' ? t(c) : String(c))); };
    kids.forEach(add);
    return el;
  }
  S.h = h;

  /* ---------- storage + progress ---------- */
  S.store = {
    get(key, fallback) { try { const v = localStorage.getItem('scoala.' + key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem('scoala.' + key, JSON.stringify(value)); } catch (e) {} },
  };
  S.progress = {
    all() { return S.store.get('progress', {}); },
    isDone(inst, lesson) { return !!(this.all()[inst] || {})[lesson]; },
    set(inst, lesson, done) { const p = this.all(); (p[inst] = p[inst] || {})[lesson] = done ? 1 : 0; S.store.set('progress', p); if (done) S.plan.logToday(); },
    count(inst) { const m = registry[inst]; if (!m) return [0, 0]; return [m.lessons.filter((l) => this.isDone(inst, l.id)).length, m.lessons.length]; },
  };

  /* ---------- personal plan ---------- */
  const GOALS = {
    piese: { label: 'Să cânt piese cunoscute', share: 0.5, tab: /pies|melod|cântec|tabulat|învață/i, tip: 'cântă o piesă' },
    tehnica: { label: 'Tehnică solidă, pas cu pas', share: 0.4, tab: /antren|exerci|intona|sticking|rulour|digita/i, tip: 'fă exerciții de tehnică' },
    relaxare: { label: 'Relaxare, de plăcere', share: 0.5, tab: /^cântă|cântă/i, tip: 'cântă liber' },
    trupa: { label: 'Să cânt cu alții', share: 0.5, tab: /ritm|acompani|acord|linii|țiitur|walking|secven|bas de/i, tip: 'exersează acompaniamentul' },
  };
  const LEVELS = { 1: 'Încep de la zero', 2: 'Știu deja bazele', 3: 'Cânt de ceva vreme' };
  const dayKey = (d) => { const x = d || new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  S.plan = {
    GOALS, LEVELS,
    profile() { const p = S.store.get('profil', null); return p && p.nivel ? p : null; },
    save(p) { S.store.set('profil', p); },
    level(inst) { const p = this.profile(); if (!p) return 1; return (p.niveluri && p.niveluri[inst]) || p.nivel; },
    logToday() { const z = S.store.get('zile', []); const k = dayKey(); if (!z.includes(k)) { z.push(k); S.store.set('zile', z.slice(-400)); } },
    streak() { const z = new Set(S.store.get('zile', [])); let n = 0; const d = new Date(); if (!z.has(dayKey(d))) d.setDate(d.getDate() - 1); while (z.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; },
    practicedToday() { return S.store.get('zile', []).includes(dayKey()); },
    // Today's session for one instrument: lessons that fit the daily minutes + a practice tab chosen by goal.
    session(inst) {
      const mod = registry[inst], p = this.profile(); if (!mod || !p) return null;
      const lvl = this.level(inst), goal = GOALS[p.scop] || GOALS.piese;
      const open = mod.lessons.filter((l) => !S.progress.isDone(inst, l.id));
      let pool = open.filter((l) => (l.level || 1) >= lvl); if (!pool.length) pool = open;
      const share = (p.instrumente || []).length > 1 ? 1 / Math.min(3, p.instrumente.length) : 1;
      const total = Math.max(5, Math.round(p.minute * share)), budget = total * goal.share;
      const lessons = []; let used = 0;
      for (const l of pool) { const m = l.minutes || 5; if (lessons.length && used + m > budget) break; lessons.push(l); used += m; if (used >= budget) break; }
      const tab = mod.tabs.find((t) => goal.tab.test(t.label)) || mod.tabs[0] || null;
      const skipped = mod.lessons.filter((l) => (l.level || 1) < lvl && !S.progress.isDone(inst, l.id)).length;
      return { total, lessons, lessonMinutes: used, tab, practiceMinutes: Math.max(0, total - used), goal, skipped, finished: !open.length };
    },
  };
  // Open an instrument, optionally on a tab and a lesson.
  S.go = function (inst, tabId, lessonId) {
    if (lessonId) S.store.set('lesson.' + inst, lessonId);
    if (tabId) S.store.set('tab.' + inst, tabId);
    if (location.hash === '#' + inst) route(); else location.hash = '#' + inst;
  };
  function sessionCard(inst, compact) {
    const mod = registry[inst], s = S.plan.session(inst); if (!s) return null;
    const items = h('ol.plan-steps');
    s.lessons.forEach((l) => items.append(h('li', h('button.plan-link', { type: 'button', onclick: () => S.go(inst, 'lectii', l.id) }, l.title), h('span.muted.small.num', t(' ~{n} min', { n: l.minutes || 5 })))));
    if (s.tab && s.practiceMinutes > 0) items.append(h('li', h('button.plan-link', { type: 'button', onclick: () => S.go(inst, s.tab.id) }, t(s.tab.label) + ': ' + t(s.goal.tip)), h('span.muted.small.num', t(' ~{n} min', { n: s.practiceMinutes }))));
    return h('div.card.plan-card',
      h('div.row', { style: { justifyContent: 'space-between' } }, h('h3', compact ? 'Sesiunea ta de azi' : mod.name), h('span.chip.num', t('{n} min', { n: s.total }))),
      s.finished ? h('p.muted.small', 'Ai terminat toate lecțiile. Rămâi în formă cu exerciții și piese.') : null,
      items,
      s.skipped ? h('p.muted.small', (s.skipped === 1 ? t('O lecție de bază este marcată opțională pentru nivelul tău. Le găsești oricând în listă.') : t('{n} lecții de bază sunt marcate opționale pentru nivelul tău. Le găsești oricând în listă.', { n: s.skipped }))) : null,
      !compact && h('div.row', h('button.btn.primary', { type: 'button', onclick: () => (s.lessons[0] ? S.go(inst, 'lectii', s.lessons[0].id) : S.go(inst, s.tab && s.tab.id)) }, 'Începe sesiunea')));
  }
  function choice(label, options, value, onpick, multi) {
    const box = h('div.row', { role: 'group', 'aria-label': label });
    const has = (v) => (multi ? value.includes(v) : value === v);
    options.forEach(([v, text]) => box.append(h('button.btn', { type: 'button', 'aria-pressed': String(has(v)), onclick: () => onpick(v) }, text)));
    return h('div.col', { style: { gap: '6px' } }, h('span.small.muted', { style: { fontWeight: 600 } }, label), box);
  }
  function planSection(rerender) {
    const p = S.plan.profile(), editing = !p || S.store.get('profil.edit', false);
    const sec = h('section.family', { id: 'plan' });
    if (editing) {
      const d = Object.assign({ nivel: 1, minute: 20, scop: 'piese', instrumente: ['chitara'].filter((i) => registry[i]), niveluri: {} }, p || {}, S.store.get('profil.draft', {}));
      d.instrumente = d.instrumente.filter((i) => registry[i]);
      const set = (k, v) => { d[k] = v; S.store.set('profil.draft', d); rerender(); };
      const toggle = (id) => set('instrumente', d.instrumente.includes(id) ? d.instrumente.filter((x) => x !== id) : d.instrumente.concat(id));
      sec.append(h('h2', 'Lecții pe măsura ta'),
        h('p.muted', { style: { maxWidth: '60ch' } }, 'Răspunde la patru întrebări și primești în fiecare zi o sesiune potrivită cu nivelul, timpul și scopul tău.'),
        h('div.card', { style: { gap: '18px' } },
          choice('Ce instrumente vrei să înveți?', ORDER.filter((i) => registry[i]).map((i) => [i, registry[i].name]), d.instrumente, toggle, true),
          choice('Ce experiență ai?', Object.keys(LEVELS).map((k) => [+k, LEVELS[k]]), d.nivel, (v) => set('nivel', v)),
          choice('Cât timp ai pe zi?', [10, 20, 30, 45, 60].map((m) => [m, t('{n} min', { n: m })]), d.minute, (v) => set('minute', v)),
          choice('Ce îți dorești cel mai mult?', Object.keys(GOALS).map((k) => [k, GOALS[k].label]), d.scop, (v) => set('scop', v)),
          h('div.row', h('button.btn.primary', { type: 'button', disabled: !d.instrumente.length, onclick: () => { S.plan.save({ nivel: d.nivel, minute: d.minute, scop: d.scop, instrumente: d.instrumente, niveluri: d.niveluri || {} }); S.store.set('profil.edit', false); S.store.set('profil.draft', {}); renderNav(null); rerender(); } }, p ? 'Salvează planul' : 'Fă-mi planul'),
            !d.instrumente.length && h('span.small.bad', 'Alege cel puțin un instrument.'),
            p && h('button.btn', { type: 'button', onclick: () => { S.store.set('profil.edit', false); S.store.set('profil.draft', {}); rerender(); } }, 'Renunță'))));
      return sec;
    }
    const streak = S.plan.streak(), grid = h('div.grid', { style: { gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' } });
    p.instrumente.filter((i) => registry[i]).forEach((i) => grid.append(sessionCard(i)));
    sec.append(h('div.row', { style: { justifyContent: 'space-between' } }, h('h2', 'Planul tău de azi'),
        h('button.btn', { type: 'button', onclick: () => { S.store.set('profil.edit', true); rerender(); } }, 'Schimbă planul')),
      h('p.muted', t(LEVELS[p.nivel]) + ' · ' + t('{n} min pe zi', { n: p.minute }) + ' · ' + t(GOALS[p.scop].label).toLowerCase() + ' · ' +
        (streak ? (streak === 1 ? t('{n} zi la rând', { n: streak }) : t('{n} zile la rând', { n: streak })) : t('nicio zi la rând încă')) + (S.plan.practicedToday() ? t(', azi ai exersat') : '')),
      grid);
    return sec;
  }

  /* ---------- music theory helpers ---------- */
  const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const RO = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  S.music = {
    // 'A4' -> 69, 'C#3', 'Bb2'. Numbers pass through.
    midi(n) {
      if (typeof n === 'number') return n;
      const m = /^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(n);
      if (!m) throw new Error('Notă invalidă: ' + n);
      return BASE[m[1].toUpperCase()] + (m[2] === '#' || m[2] === '♯' ? 1 : m[2] ? -1 : 0) + (Number(m[3]) + 1) * 12;
    },
    freq(n) { return 440 * Math.pow(2, (this.midi(n) - 69) / 12); },
    name(midi, withOctave) { return SHARP[((midi % 12) + 12) % 12] + (withOctave === false ? '' : Math.floor(midi / 12) - 1); },
    // Romanian solfège name: 60 -> 'Do'
    ro(n) { return RO[((this.midi(n) % 12) + 12) % 12]; },
    SHARP, RO,
  };

  /* ---------- audio engine ---------- */
  let ctx = null, master = null, noiseBuf = null;
  const ksCache = new Map();
  const A = (S.audio = {
    // AudioContext (created lazily; call from a user gesture). A.out is the node to connect custom graphs to.
    ctx() {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ctx.createDynamicsCompressor();
        master = ctx.createGain(); master.gain.value = 0.9;
        master.connect(comp); comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    },
    get out() { A.ctx(); return master; },
    now() { return A.ctx().currentTime; },
    /* Plucked string (Karplus-Strong). freq in Hz or note name. opts: when, dur (s), gain, bright (0..1) */
    pluck(note, o = {}) {
      const c = A.ctx(), f = typeof note === 'string' ? S.music.freq(note) : note;
      const dur = o.dur || 2.2, bright = o.bright == null ? 0.6 : o.bright;
      const key = f.toFixed(2) + '|' + dur + '|' + bright;
      let buf = ksCache.get(key);
      if (!buf) {
        const sr = c.sampleRate, N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * dur);
        buf = c.createBuffer(1, len, sr);
        const d = buf.getChannelData(0), line = new Float32Array(N);
        let prev = 0;
        for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; prev = prev + bright * (r - prev); line[i] = prev; }
        const decay = 0.9985 - Math.min(0.004, f / 400000);
        let p = 0;
        for (let i = 0; i < len; i++) { const q = (p + 1) % N; d[i] = line[p]; line[p] = (line[p] + line[q]) * 0.5 * decay; p = q; }
        if (ksCache.size > 300) ksCache.clear();
        ksCache.set(key, buf);
      }
      const src = c.createBufferSource(), g = c.createGain(), t = Math.max(o.when || 0, c.currentTime);
      src.buffer = buf; g.gain.value = o.gain == null ? 0.5 : o.gain;
      src.connect(g); g.connect(master); src.start(t);
      return { stop(at) { const s = Math.max(at || c.currentTime, c.currentTime); g.gain.setTargetAtTime(0, s, 0.03); src.stop(s + 0.2); } };
    },
    /* Synth tone. opts: type ('sine'|'triangle'|'square'|'sawtooth'), partials [amp of harmonic 1,2,3...] (overrides type),
       when, dur (s; null = hold until .stop()), gain, attack, decay, sustain (0..1), release,
       cutoff (lowpass Hz), q, vibrato {rate, depth (cents), delay}, glideFrom (Hz), detune (cents).
       Returns {stop(at), setFreq(hz, glide), setGain(g)} */
    tone(note, o = {}) {
      const c = A.ctx(), f = typeof note === 'string' ? S.music.freq(note) : note;
      const t = Math.max(o.when || 0, c.currentTime);
      const osc = c.createOscillator(), env = c.createGain();
      if (o.partials) { const re = new Float32Array(o.partials.length + 1), im = new Float32Array(o.partials.length + 1); o.partials.forEach((a, i) => (im[i + 1] = a)); osc.setPeriodicWave(c.createPeriodicWave(re, im)); }
      else osc.type = o.type || 'sine';
      if (o.glideFrom) { osc.frequency.setValueAtTime(o.glideFrom, t); osc.frequency.exponentialRampToValueAtTime(f, t + 0.06); } else osc.frequency.setValueAtTime(f, t);
      if (o.detune) osc.detune.value = o.detune;
      let lfo = null;
      if (o.vibrato) {
        lfo = c.createOscillator(); const lg = c.createGain();
        lfo.frequency.value = o.vibrato.rate || 5.5; lg.gain.setValueAtTime(0, t);
        lg.gain.linearRampToValueAtTime(o.vibrato.depth || 20, t + (o.vibrato.delay == null ? 0.25 : o.vibrato.delay) + 0.15);
        lfo.connect(lg); lg.connect(osc.detune); lfo.start(t);
      }
      const peak = o.gain == null ? 0.25 : o.gain, att = o.attack == null ? 0.01 : o.attack, rel = o.release == null ? 0.12 : o.release;
      const sus = o.sustain == null ? 1 : o.sustain, dec = o.decay == null ? 0.1 : o.decay;
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak, t + att);
      if (sus < 1) env.gain.setTargetAtTime(peak * sus, t + att, dec / 3);
      let last = osc;
      if (o.cutoff) { const flt = c.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = o.cutoff; flt.Q.value = o.q || 0.7; osc.connect(flt); last = flt; }
      last.connect(env); env.connect(master); osc.start(t);
      let stopped = false;
      const stop = (at) => {
        if (stopped) return; stopped = true;
        const s = Math.max(at || c.currentTime, t + att);
        env.gain.cancelScheduledValues(s); env.gain.setTargetAtTime(0, s, rel / 3);
        osc.stop(s + rel * 2 + 0.05); if (lfo) lfo.stop(s + rel * 2 + 0.05);
      };
      const dur = o.dur === undefined ? 0.5 : o.dur;
      if (dur != null) stop(t + dur);
      return { stop, setFreq(hz, glide) { osc.frequency.setTargetAtTime(hz, c.currentTime, glide || 0.01); }, setGain(g) { env.gain.setTargetAtTime(g, c.currentTime, 0.03); } };
    },
    /* Filtered noise burst. opts: when, dur, gain, filter ('lowpass'|'highpass'|'bandpass'), freq, q, attack */
    noise(o = {}) {
      const c = A.ctx(), t = Math.max(o.when || 0, c.currentTime), dur = o.dur || 0.15;
      if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const src = c.createBufferSource(), g = c.createGain(); src.buffer = noiseBuf; src.loop = true;
      let last = src;
      if (o.filter) { const flt = c.createBiquadFilter(); flt.type = o.filter; flt.frequency.value = o.freq || 2000; flt.Q.value = o.q || 0.8; src.connect(flt); last = flt; }
      const peak = o.gain == null ? 0.3 : o.gain;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + (o.attack || 0.002)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      last.connect(g); g.connect(master); src.start(t, Math.random()); src.stop(t + dur + 0.05);
    },
  });

  /* ---------- metronome / step clock ---------- */
  // S.metronome({bpm, steps: 4, stepsPerBeat: 1, click: true, onSchedule(step, time), onStep(step)})
  // onSchedule fires slightly early with the exact audio time (schedule sounds there); onStep fires on time (update visuals).
  S.metronome = function (opt = {}) {
    let timer = null, next = 0, i = 0;
    const m = {
      bpm: opt.bpm || 80, steps: opt.steps || 4, stepsPerBeat: opt.stepsPerBeat || 1, click: opt.click !== false, running: false,
      start() {
        if (m.running) return; const c = A.ctx(); m.running = true; i = 0; next = c.currentTime + 0.1;
        timer = setInterval(tick, 25); tick(); S.onLeave(m.stop);
      },
      stop() { if (!m.running) return; m.running = false; clearInterval(timer); if (opt.onStop) opt.onStop(); },
      toggle() { m.running ? m.stop() : m.start(); return m.running; },
    };
    function tick() {
      const c = A.ctx();
      while (m.running && next < c.currentTime + 0.12) {
        const step = i % m.steps, t = next;
        if (m.click && step % m.stepsPerBeat === 0) A.tone(step === 0 ? 1568 : 1046, { when: t, dur: 0.03, type: 'square', gain: 0.12, release: 0.03 });
        if (opt.onSchedule) opt.onSchedule(step, t);
        if (opt.onStep) setTimeout(() => m.running && opt.onStep(step), Math.max(0, (t - c.currentTime) * 1000));
        next += 60 / m.bpm / m.stepsPerBeat; i++;
      }
    }
    return m;
  };

  /* ---------- shared UI ---------- */
  const leaveFns = [];
  S.onLeave = (fn) => { if (!leaveFns.includes(fn)) leaveFns.push(fn); };
  function runLeave() { while (leaveFns.length) { try { leaveFns.pop()(); } catch (e) { console.error(e); } } }

  let tabSeq = 0;
  S.ui = {
    // Tabs. tabs: [{id, label, render(panelEl)}]. Remembers the last tab under storeKey.
    tabs(root, tabs, storeKey) {
      const bar = h('div.tabs', { role: 'tablist' }), panel = h('div.tab-panel', { role: 'tabpanel' });
      let current = null;
      const show = (id) => {
        const tab = tabs.find((t) => t.id === id) || tabs[0];
        if (current === tab.id) return; current = tab.id;
        runLeave(); if (storeKey) S.store.set(storeKey, tab.id);
        [...bar.children].forEach((b) => { const on = b.dataset.id === tab.id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
        panel.setAttribute('aria-labelledby', uid + '-' + tab.id);
        panel.replaceChildren();
        try { tab.render(panel); } catch (e) { console.error(e); panel.append(h('p.bad', t('Această secțiune nu s-a putut încărca:') + ' ' + e.message)); }
      };
      const uid = 'tb' + (++tabSeq);
      tabs.forEach((t) => bar.append(h('button', { role: 'tab', type: 'button', id: uid + '-' + t.id, 'data-id': t.id, onclick: () => show(t.id) }, t.label)));
      // Keyboard: arrows / Home / End move between tabs (roving tabindex), as in the WAI-ARIA tabs pattern.
      bar.addEventListener('keydown', (e) => {
        const bs = [...bar.children], i = bs.indexOf(document.activeElement); if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
        const rtl = document.documentElement.dir === 'rtl'; let j = -1;
        if (e.key === 'ArrowRight') j = i + (rtl ? -1 : 1); else if (e.key === 'ArrowLeft') j = i + (rtl ? 1 : -1);
        else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = bs.length - 1;
        if (j < 0 && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault(); j = (j + bs.length) % bs.length; bs[j].focus(); show(bs[j].dataset.id);
      });
      root.append(bar, panel);
      show((storeKey && S.store.get(storeKey)) || tabs[0].id);
      return { show };
    },
    // Lesson browser with progress. lessons: [{id, title, level: 1|2|3, minutes, html, demo(el)}]
    lessons(root, instId, lessons) {
      const list = h('ol.lesson-list'), pane = h('div.lesson-pane');
      const LEVEL = { 1: 'Începător', 2: 'Mediu', 3: 'Avansat' };
      const key = 'lesson.' + instId, myLevel = S.plan.level(instId);
      const open = (id) => {
        const idx = Math.max(0, lessons.findIndex((l) => l.id === id)), L = lessons[idx];
        runLeave(); S.store.set(key, L.id);
        [...list.querySelectorAll('button')].forEach((b, i) => { b.setAttribute('aria-current', i === idx); b.classList.toggle('done', S.progress.isDone(instId, lessons[i].id)); });
        const done = S.progress.isDone(instId, L.id);
        const body = h('div.prose', { html: L.html || '' });
        const demoBox = h('div.col');
        pane.replaceChildren(
          h('div.lesson-meta', h('span.eyebrow', t('Lecția {i} din {n}', { i: idx + 1, n: lessons.length })), L.level && h('span.chip', LEVEL[L.level] || ''), L.minutes && h('span.muted.small', t('~{n} min', { n: L.minutes }))),
          h('h2', L.title), body, demoBox,
          h('div.lesson-foot',
            h('button.btn' + (done ? '.on' : '.primary'), { type: 'button', onclick: () => { S.progress.set(instId, L.id, !done); if (!done && lessons[idx + 1]) open(lessons[idx + 1].id); else open(L.id); } }, done ? '✓ Învățată (anulează)' : 'Am învățat lecția'),
            idx > 0 && h('button.btn', { type: 'button', onclick: () => open(lessons[idx - 1].id) }, '← Înapoi'),
            lessons[idx + 1] && h('button.btn', { type: 'button', onclick: () => open(lessons[idx + 1].id) }, 'Lecția următoare →'))
        );
        if (L.demo) { try { L.demo(demoBox); } catch (e) { console.error(e); demoBox.append(h('p.bad', t('Exercițiul nu s-a putut încărca:') + ' ' + e.message)); } }
      };
      lessons.forEach((L) => list.append(h('li', h('button', { type: 'button', onclick: () => { open(L.id); if (window.innerWidth < 800) pane.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, h('span', L.title, (L.level || 1) < myLevel ? h('em.opt', ' opțional') : null)))));
      root.append(h('div.lessons', list, pane));
      const saved = S.store.get(key);
      const firstOpen = lessons.find((l) => l.id === saved) || lessons.find((l) => !S.progress.isDone(instId, l.id) && (l.level || 1) >= myLevel) || lessons.find((l) => !S.progress.isDone(instId, l.id)) || lessons[0];
      open(firstOpen.id);
      return { open };
    },
    // Metronome widget (returns the element). opts: {bpm, beats}
    metronome(opts = {}) {
      const beats = opts.beats || 4, dots = h('div.metro-dots');
      for (let i = 0; i < beats; i++) dots.append(h('i'));
      const light = (s) => [...dots.children].forEach((d, i) => d.classList.toggle('on', i === s));
      const m = S.metronome({ bpm: opts.bpm || 80, steps: beats, onStep: light, onStop: () => { light(-1); btn.textContent = t('Pornește metronomul'); btn.setAttribute('aria-pressed', 'false'); } });
      const label = h('span.num', t('{n} BPM', { n: m.bpm }));
      const btn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: () => { const on = m.toggle(); if (on) { btn.textContent = t('Oprește metronomul'); btn.setAttribute('aria-pressed', 'true'); } } }, 'Pornește metronomul');
      const range = h('input', { type: 'range', min: 40, max: 200, value: m.bpm, 'aria-label': 'Tempo', oninput: () => { m.bpm = +range.value; label.textContent = t('{n} BPM', { n: m.bpm }); } });
      const el = h('div.metro', btn, range, label, dots); el.metronome = m; return el;
    },
    // Play a sequence: seq = [{t: beats from start, fn(time)}] at bpm. Returns total seconds.
    schedule(seq, bpm) { const t0 = A.now() + 0.08, spb = 60 / (bpm || 90); let end = 0; seq.forEach((e) => { e.fn(t0 + e.t * spb); end = Math.max(end, e.t * spb); }); return end; },
  };

  /* ---------- registry + routing ---------- */
  /* School.register({ id, name, family, tagline, intro, lessons: [...], tabs: [{id, label, render(el)}] }) */
  S.register = function (mod) {
    if (!mod || !mod.id) throw new Error('Modul fără id');
    mod.lessons = mod.lessons || []; mod.tabs = mod.tabs || [];
    registry[mod.id] = mod; S.instruments = registry;
  };

  const view = () => document.getElementById('view');
  function renderNav(active) {
    const nav = document.getElementById('nav'); nav.replaceChildren();
    const p = S.plan.profile(), mine = p ? p.instrumente.filter((i) => registry[i]) : [];
    const sel = h('select.input', { id: 'nav-select', 'aria-label': 'Alege instrumentul', onchange: () => { if (sel.value) location.hash = '#' + sel.value; } }, h('option', { value: '' }, 'Toate instrumentele…'));
    const groups = {};
    ORDER.filter((id) => registry[id]).forEach((id) => { const f = registry[id].family || 'Altele'; (groups[f] = groups[f] || h('optgroup', { label: f })).append(h('option', { value: id, selected: id === active && !mine.includes(id) }, registry[id].name)); });
    Object.values(groups).forEach((g) => sel.append(g));
    nav.append(h('a', { href: '#acasa', 'aria-current': active ? null : 'page' }, p ? 'Planul meu' : 'Acasă'));
    mine.forEach((id) => nav.append(h('a', { href: '#' + id, 'aria-current': id === active ? 'page' : null }, registry[id].name)));
    nav.append(sel);
  }
  function renderInstrument(mod) {
    const v = view(); v.replaceChildren();
    const [d, n] = S.progress.count(mod.id);
    v.append(h('div.inst-head', h('span.eyebrow', mod.family || ''), h('h1', mod.name), mod.intro && h('p', mod.intro)));
    const tabs = [];
    if (mod.lessons.length) tabs.push({ id: 'lectii', label: t('Lecții ({n})', { n }), render: (el) => S.ui.lessons(el, mod.id, mod.lessons) });
    mod.tabs.forEach((t) => tabs.push(t));
    const p = S.plan.profile();
    if (p) {
      const lv = h('select.input', { id: 'inst-level', 'aria-label': 'Nivelul tău la acest instrument', onchange: () => { p.niveluri = p.niveluri || {}; p.niveluri[mod.id] = +lv.value; S.plan.save(p); route(); } },
        Object.keys(LEVELS).map((k) => h('option', { value: k, selected: +k === S.plan.level(mod.id) }, LEVELS[k])));
      const card = sessionCard(mod.id, true);
      card.append(h('label.field', { style: { maxWidth: '260px' } }, t('Nivelul tău la {name}', { name: t(mod.name).toLowerCase() }), lv));
      v.append(card);
    }
    const box = h('div.col', { style: { gap: '20px' } }); v.append(box);
    S.ui.tabs(box, tabs, 'tab.' + mod.id);
  }
  function renderHome() {
    const v = view(); v.replaceChildren();
    const strings = h('div.hero-strings', { role: 'img', 'aria-label': 'Șase corzi de chitară. Trece cu degetul sau cu mouse-ul peste ele ca să le auzi.' });
    v.append(h('section.hero',
      h('div.col', h('span.eyebrow', 'Lecții interactive, de la zero'), h('h1', 'Învață să cânți. Începe cu chitara.'),
        h('p', 'Zeci de instrumente pe care le poți cânta direct în pagină, cu lecții scurte, exerciții, metronom și un plan zilnic făcut pe măsura ta. Trece peste corzile din dreapta ca să auzi Mi, La, Re, Sol, Si, Mi.'),
        h('div.row', h('a.btn.primary', { href: '#chitara', style: { textDecoration: 'none', display: 'inline-flex', alignItems: 'center' } }, 'Deschide cursul de chitară'))),
      h('div.stage', strings, h('p.muted.small', 'Corzile libere ale chitarei, de la cea mai groasă (sus) la cea mai subțire.'))));
    heroStrings(strings);
    v.append(planSection(() => { const y = window.scrollY; renderHome(); window.scrollTo(0, y); }));
    const fams = {};
    ORDER.forEach((id) => { const m = registry[id]; const f = m ? m.family || 'Altele' : 'În pregătire'; (fams[f] = fams[f] || []).push(id); });
    Object.keys(fams).forEach((f) => {
      const grid = h('div.grid');
      fams[f].forEach((id) => {
        const m = registry[id];
        if (!m) { grid.append(h('div.card.inst-card.soon', h('h3', PLANNED[id]), h('p.muted.small', 'În pregătire'))); return; }
        const [d, n] = S.progress.count(id);
        grid.append(h('a.card.inst-card', { href: '#' + id }, h('h3', m.name), h('p.muted.small', m.tagline || ''),
          h('div.progress-bar', { style: { marginTop: 'auto' } }, h('i', { style: { width: (n ? (d / n) * 100 : 0) + '%' } })),
          h('span.small.muted.num', t('{d} din {n} lecții învățate', { d, n }))));
      });
      v.append(h('section.family', h('h2', f), grid));
    });
  }
  function heroStrings(box) {
    const notes = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'], names = ['Mi', 'La', 'Re', 'Sol', 'Si', 'Mi'];
    const cv = h('canvas'); box.append(cv);
    const amp = notes.map(() => 0); let raf = 0, lastIdx = -1, down = false;
    const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    function draw(ts) {
      const w = box.clientWidth, hh = box.clientHeight, dpr = window.devicePixelRatio || 1;
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = hh * dpr; }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hh);
      let alive = false;
      notes.forEach((n, i) => {
        const y = ((i + 0.5) / 6) * hh, a = amp[i];
        g.beginPath(); g.lineWidth = 4 - i * 0.5; g.strokeStyle = i < 3 ? '#e0a443' : '#d9e2dd';
        for (let x = 38; x <= w; x += 6) { const k = Math.sin(((x - 38) / (w - 38)) * Math.PI); const yy = y + Math.sin(x * 0.09 + ts * 0.05) * a * k; x === 38 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
        g.stroke();
        g.fillStyle = '#9db0aa'; g.font = '600 13px ' + (css('--font-body') || 'sans-serif'); g.textBaseline = 'middle'; g.fillText(names[i], 0, y);
        amp[i] *= 0.95; if (amp[i] > 0.15) alive = true; else amp[i] = 0;
      });
      raf = alive ? requestAnimationFrame(draw) : 0;
    }
    function hit(e) {
      const r = box.getBoundingClientRect(), i = Math.min(5, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 6)));
      if (i === lastIdx) return; lastIdx = i;
      try { A.pluck(notes[i], { gain: 0.55 }); } catch (err) {}
      amp[i] = matchMedia('(prefers-reduced-motion: reduce)').matches ? 2 : 9; if (!raf) raf = requestAnimationFrame(draw);
    }
    // Keyboard: focus the strings and press 1-6 .
    box.tabIndex = 0;
    box.addEventListener('keydown', (e) => {
      const i = '123456'.indexOf(e.key); if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault(); try { A.pluck(notes[i], { gain: 0.55 }); } catch (err) {} amp[i] = 9; if (!raf) raf = requestAnimationFrame(draw);
    });
    box.addEventListener('pointerdown', (e) => { down = true; lastIdx = -1; hit(e); });
    box.addEventListener('pointermove', (e) => { if (down || (e.pointerType === 'mouse' && ctx)) hit(e); });
    window.addEventListener('pointerup', () => { down = false; });
    box.addEventListener('pointerleave', () => { lastIdx = -1; });
    requestAnimationFrame(draw);
    const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(draw); }); ro.observe(box);
    S.onLeave(() => ro.disconnect());
  }
  let routed = false;
  function route() {
    runLeave();
    const id = (location.hash || '').replace(/^#/, '');
    const mod = registry[id];
    renderNav(mod ? id : null);
    if (mod) renderInstrument(mod); else renderHome();
    document.title = mod ? t(mod.name) + ' · CantaTot' : t('CantaTot — învață să cânți la 90 de instrumente');
    window.scrollTo(0, 0);
    // After a navigation (not the first paint) move keyboard / screen-reader focus to the new view.
    if (routed) { const v = view(); if (v) { v.tabIndex = -1; try { v.focus({ preventScroll: true }); } catch (e) {} } }
    routed = true;
  }
  S.start = function () {
    S.i18n.set(S.i18n.detect(), true);
    const bar = document.getElementById('langbar');
    if (bar) {
      const sel = h('select.input', { id: 'lang-select', 'aria-label': 'Limba', onchange: () => S.i18n.set(sel.value) });
      LANGS.forEach(([c, n]) => sel.append(h('option', { value: c, selected: c === S.i18n.lang, lang: c }, n)));
      bar.append(sel);
    }
    const sk = document.getElementById('skip-link');
    if (sk) sk.addEventListener('click', (e) => { e.preventDefault(); const v = view(); if (v) { v.tabIndex = -1; v.focus(); } });
    S.i18n.onchange = () => route();
    window.addEventListener('hashchange', route); route();
  };
})();
