const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const A = B.Analiz;
const ornek = require('../tools/analiz-ornek.js');

test('analiz: veri yokken çalışılmadı ve uyarı', () => {
  const r = A.compute({});
  assert.strictEqual(r.total, 0);
  assert.ok(r.types.every((t) => t.status === 'yok'));
  assert.strictEqual(r.overall, null);
  assert.match(A.html({}), /Henüz cevap yok/);
});

test('analiz: az veride hüküm verilmez', () => {
  const r = A.compute({ pattern: { seen: 3, ok: 0, ms: 9000, hist: [[1, 0, 2], [1, 0, 3], [1, 0, 2]] } });
  assert.strictEqual(r.types.find((t) => t.id === 'pattern').status, 'az');
  assert.ok(!r.summary.some((l) => /güçlü|zorlanıyor/.test(l)));
  assert.match(A.html({ pattern: { seen: 3, ok: 0, ms: 9000, hist: [] } }), /Az veri: 3 cevap/);
});

test('analiz: örnek veride güçlü ve zayıf türler, kovalar, öneri', () => {
  const r = A.compute(ornek(30));
  const st = (id) => r.types.find((t) => t.id === id).status;
  assert.strictEqual(st('path'), 'guclu');
  assert.strictEqual(st('shadow'), 'zayif');
  assert.strictEqual(r.types.find((t) => t.id === 'shadow').rush, true, 'hızlı yanlışlar acele sayılır');
  assert.strictEqual(r.buckets.reduce((s, b) => s + b.n, 0), r.timedN);
  assert.ok(r.rec.length > 0 && r.rec.length <= 4);
  assert.ok(r.rec.some((x) => x.id === 'shadow'));
  assert.ok(r.enough && r.overall);
  const h = A.html(ornek(30), { name: 'Enes' });
  assert.match(h, /Enes haritası/);
  assert.ok(!/NaN|undefined/.test(h), 'çıktıda NaN/undefined yok');
});

test('analiz: eski kayıt (hist yok) yalnızca toplamlarla çalışır', () => {
  const r = A.compute({ numseq: { seen: 10, ok: 9, ms: 100000 } });
  const t = r.types.find((x) => x.id === 'numseq');
  assert.strictEqual(t.sec, 10);
  assert.strictEqual(r.timedN, 0);
  assert.ok(!/NaN/.test(A.html({ numseq: { seen: 10, ok: 9, ms: 100000 } })));
});

test('analiz: her türde 3 cevap varken alan hükmü ve "yeterli" yok', () => {
  const r = A.compute(ornek(3));
  assert.strictEqual(r.enough, false);
  assert.ok(!r.summary.some((l) => /güçlü|zorlanıyor|hızlı çözüyor|yavaş/.test(l)), r.summary.join(' | '));
  assert.match(A.html(ornek(3)), /Az veri/);
});
