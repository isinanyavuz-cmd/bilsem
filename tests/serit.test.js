/* Sayı şeridi (araştırma raporu S-05): Usta'da sayı cevaplı sorular rakamlarla yazılır */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');

test('sayı şeridi: yalnız Usta sorularında ve bütün şıklar sayıysa; yazılan doğru sayı doğru şıkka denk gelir', () => {
  const pay = {};
  B.USTA.forEach((t) => {
    let n = 0;
    for (let s = 1; s <= 200; s++) {
      const sp = B.ustaSpecs(t, 1)[0], q = B.generate(t, sp.level, new B.RNG(s), { usta: true });
      if (!B.seritMi(q)) continue;
      n++;
      const v = q.options.map((o) => o.value);
      assert.strictEqual(new Set(v).size, v.length, t + ' şık değerleri farklı olmalı');
      assert.ok(String(q.options[q.answer].value).length <= B.SERIT_MAX);
      assert.strictEqual(B.seritCevap(q, q.options[q.answer].value), q.answer);
      assert.strictEqual(B.seritCevap(q, 999), -1);
    }
    pay[t] = n / 200;
  });
  ['diff', 'code'].forEach((t) => assert.strictEqual(pay[t], 1, t));
  assert.ok(pay.balance > 0.5 && pay.stack > 0.3, JSON.stringify(pay));
  ['matrix', 'same', 'path'].forEach((t) => assert.strictEqual(pay[t], 0, t));
  // Usta dışında hiç kullanılmaz (bölüm turları, Günün Görevi, deneme dört şıklı kalır)
  ['cubes', 'count', 'diff', 'code', 'fruit'].forEach((t) => {
    for (let s = 1; s <= 50; s++) for (const lv of [1, 2, 3]) assert.ok(!B.seritMi(B.generate(t, lv, new B.RNG(s))), t + lv);
  });
});

test('kareye dokun: Ok Yolu Usta sorusunda 36 dokunma karesi, doğru kare robotun vardığı yer, orada meyve yok', () => {
  for (let s = 1; s <= 150; s++) {
    const q = B.generate('path', 4, new B.RNG(s), { usta: true }), m = q.meta;
    assert.ok(q.dokun, 'dokun alanı');
    assert.strictEqual(q.dokun.n, m.n);
    assert.strictEqual(q.dokun.k, m.target[1] * m.n + m.target[0]);
    const ks = [...q.stem.matchAll(/data-act="kare" data-k="(\d+)"/g)].map((x) => Number(x[1]));
    assert.deepStrictEqual(ks, Array.from({ length: m.n * m.n }, (_, i) => i));
    assert.ok(/kareye dokun/i.test(q.prompt));
    assert.ok(!m.cells.slice(1).some((c) => c.x === m.target[0] && c.y === m.target[1]), 'öbür meyveler hedefte durmaz');
  }
  for (let s = 1; s <= 50; s++) {
    for (const lv of [1, 2, 3, 4]) {
      const q = B.generate('path', lv, new B.RNG(s));
      assert.ok(!q.dokun && !/data-act="kare"/.test(q.stem), 'Usta dışında dokunma yok');
    }
  }
});
