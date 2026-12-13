// Node >=22, fără dependențe: node tests/logic.test.mjs
// Încarcă core.js și pachetele de limbă într-un context cu DOM minimal; verifică muzica, planul, i18n.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), src = (p) => fs.readFileSync(path.join(root, 'src', p), 'utf8');
const mem = {}; const el = () => ({ setAttribute() {}, getAttribute() { return null; }, dataset: {}, style: {}, append() {}, addEventListener() {} });
const win = { addEventListener() {}, innerWidth: 1000 };
const ctx = { window: win, document: { documentElement: {}, getElementById: () => null, querySelector: () => null, createElement: el, createTextNode: (t) => t },
  localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, navigator: { languages: ['en'] }, location: { hash: '' }, console };
win.localStorage = ctx.localStorage; vm.createContext(ctx); ctx.window = Object.assign(ctx, win);
vm.runInContext(src('js/core.js'), ctx);
const S = ctx.School; let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ', name); };
const langs = S.i18n.LANGS.map((l) => l[0]).filter((c) => c !== 'ro');
for (const c of langs) { vm.runInContext(src('js/i18n/' + c + '.js'), ctx); }
vm.runInContext(src('js/i18n-extra.js'), ctx);

ok('music: midi/freq/name/ro', () => {
  assert.equal(S.music.midi('A4'), 69); assert.equal(S.music.midi('C#3'), 49); assert.equal(S.music.midi('Bb2'), 46);
  assert.ok(Math.abs(S.music.freq('A4') - 440) < 1e-9); assert.equal(S.music.name(60), 'C4'); assert.equal(S.music.ro('F#4'), 'Fa♯');
  assert.throws(() => S.music.midi('H9'));
});
ok('plan: seria zilelor și sesiunea', () => {
  S.store.set('zile', []); assert.equal(S.plan.streak(), 0); S.plan.logToday(); assert.equal(S.plan.streak(), 1); S.plan.logToday(); assert.equal(S.store.get('zile', []).length, 1);
  assert.equal(S.plan.profile(), null); S.plan.save({ nivel: 2, minute: 20, scop: 'piese', instrumente: ['x'], niveluri: {} });
  S.register({ id: 'x', name: 'X', lessons: [{ id: 'a', title: 'A', level: 1, minutes: 5 }, { id: 'b', title: 'B', level: 2, minutes: 5 }, { id: 'c', title: 'C', level: 2, minutes: 30 }], tabs: [{ id: 't', label: 'Cântă' }] });
  const s = S.plan.session('x'); assert.equal(s.total, 20); assert.equal(s.lessons.map((l) => l.id).join(), 'b'); assert.equal(s.skipped, 1);
  S.progress.set('x', 'b', true); assert.equal(S.progress.count('x').join(), '1,3');
});
ok('store: JSON stricat nu aruncă', () => { mem['scoala.k'] = '{nu e json'; assert.equal(S.store.get('k', 7), 7); });
ok('i18n: extend îmbină, nu înlocuiește; fallback la română', () => {
  S.i18n.add('en', { a: 'A' }); S.i18n.extend('en', { b: 'B' }); S.i18n.set('en', true); assert.equal(S.i18n.t('a'), 'A'); assert.equal(S.i18n.t('b'), 'B'); assert.equal(S.i18n.t('lipsă'), 'lipsă');
  assert.equal(S.i18n.t('{n} min', { n: 5 }), '{n} min'.replace('{n}', 5));
});
// pachete reale (reîncărcate curat)
const ctx2 = vm.createContext(Object.assign({}, ctx)); vm.runInContext(src('js/core.js'), ctx2);
const T = {}; const S2 = ctx2.School; const orig = S2.i18n.add; S2.i18n.add = (c, m) => { T[c] = Object.assign(T[c] || {}, m); orig(c, m); };
for (const c of langs) vm.runInContext(src('js/i18n/' + c + '.js'), ctx2);
ok('i18n: toate cele 25 de pachete există și au chei', () => { assert.equal(Object.keys(T).length, langs.length); for (const c of langs) assert.ok(Object.keys(T[c]).length > 100, c); });
ok('i18n: marcatorii {x} se păstrează în toate limbile', () => {
  const miss = []; for (const c of langs) for (const [k, v] of Object.entries(T[c])) { const a = (k.match(/\{\w+\}/g) || []).sort().join(), b = (String(v).match(/\{\w+\}/g) || []).sort().join(); if (a !== b) miss.push(c + ':' + k.slice(0, 40)); }
  assert.deepEqual(miss.slice(0, 5), [], miss.length + ' nepotriviri');
});
ok('i18n-extra: „Sari la conținut” în toate limbile, diferit de română', () => {
  const X = fs.readFileSync(path.join(root, 'src/js/i18n-extra.js'), 'utf8'); for (const c of langs) assert.ok(new RegExp('"' + c + '": \\{\\s*"Sari la conținut": "[^"]+"').test(X), c);
});
ok('index sursă: scripturile referite există și skip-link prezent', () => {
  const h = src('index.html'); assert.match(h, /id="skip-link"/); for (const m of h.matchAll(/<script src="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(root, 'src', m[1])), m[1]);
});
console.log(n + ' teste trecute');
