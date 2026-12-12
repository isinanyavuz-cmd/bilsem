/* Her oyunun tek şekil grubu (Sinan 2026-12-12): bir oyunda yalnız kendi grubunun şekilleri çıkar, bir şekil yalnız bir grupta olur.
   Üreteçler çalıştırılırken S ve S.Obj işlevlerine giden şekil tarifleri ({shape}, {obj}, {kind:'obj', id}, kil kimliği) toplanır. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const S = B.Shapes;

let cur = null;
const used = {};
const not = (tur, k) => { if (cur) { (used[cur] = used[cur] || {})[k] = 1; } };
function rec(a, d) {
  if (!a || d > 4 || typeof a !== 'object') return;
  if (Array.isArray(a)) { a.forEach((x) => rec(x, d + 1)); return; }
  if (typeof a.shape === 'string' && S.SHAPES[a.shape]) not(cur, 's:' + a.shape);
  if (typeof a.obj === 'string' && S.OBJ[a.obj]) not(cur, 'o:' + a.obj);
  if (a.kind === 'obj' && typeof a.id === 'string') not(cur, 'o:' + a.id);
  if (a.inner) rec(a.inner, d + 1);
  if (a.o) rec(a.o, d + 1);
}
const sar = (obj, nesneMi) => Object.keys(obj).forEach((k) => {
  const f = obj[k];
  if (typeof f !== 'function') return;
  obj[k] = function (...ar) {
    ar.forEach((x) => { if (nesneMi && typeof x === 'string' && S.OBJ[x]) not(cur, 'o:' + x); rec(x, 0); });
    return f.apply(this, ar);
  };
});
sar(S, false);
sar(S.Obj, true);

for (const c of B.CATS) {
  const g = B.GEN[c.id];
  if (!g) continue;
  cur = c.id;
  for (let k = 1; k <= 4; k++) for (let i = 0; i < 40; i++) { try { g(new B.RNG(i * 7919 + k), k); } catch (e) { /* bazı tohumlar üretilemez; generators testi bakar */ } }
}
cur = null;

test('her oyunda yalnız kendi şekil grubunun şekilleri çıkar', () => {
  Object.keys(used).forEach((oyun) => {
    const g = S.grupSekilleri(oyun), izin = new Set(g.sekil.map((k) => 's:' + k).concat(g.nesne.map((k) => 'o:' + k)));
    const disari = Object.keys(used[oyun]).filter((k) => !izin.has(k));
    assert.deepStrictEqual(disari, [], (B.catById(oyun) || {}).name + ' grubunun dışından şekil çiziyor');
  });
});

test('bir şekil yalnız bir oyunun grubunda; grupların şekilleri tanımlı', () => {
  const sahip = {};
  Object.keys(S.GRUP).forEach((oyun) => {
    assert.ok(B.catById(oyun), oyun + ' oyunu yok');
    const g = S.grupSekilleri(oyun);
    g.sekil.forEach((k) => assert.ok(S.SHAPES[k], k + ' şekli yok'));
    g.nesne.forEach((k) => assert.ok(S.OBJ[k] || S.Obj.PARAM[k], k + ' kil resmi yok'));
    g.sekil.map((k) => 's:' + k).concat(g.nesne.map((k) => 'o:' + k)).forEach((k) => {
      assert.ok(!sahip[k] || sahip[k] === oyun || S.ORTAK.includes(k.slice(2)), k + ' iki grupta: ' + sahip[k] + ', ' + oyun);
      sahip[k] = oyun;
    });
  });
});

test('şekil kullanan her oyunun bir grubu var', () => {
  Object.keys(used).forEach((oyun) => assert.ok(S.GRUP[oyun], oyun + ' şekil çiziyor ama grubu yok'));
});
