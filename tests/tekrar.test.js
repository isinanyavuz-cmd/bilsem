/* Alıştırma turunda tekrar ve zorluk ilerleyişi.
   - Aynı soru (B.qKey: çeldiriciler hariç soru kimliği) bir turda iki kez çıkmaz.
   - Benzer soru (B.qSim: renkleri silinmiş görsel ya da üreticinin verdiği yapı anahtarı) art arda gelmez,
     turda ortalama en çok 1 kez, 8-9-10. sorularda ortalama en çok 1 kez tekrar eder.
   - Turun son %30'u bir üst kademedendir (Zor hariç; Zor en yüksek kademe); kademe tur boyunca hiç düşmez. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js') && globalThis.Bilsem;

const ROUNDS = 12, LEN = 10;
const SIM_MAX = 1.0, LATE_MAX = 1.0;

test('alıştırma kademeleri sona doğru artıyor', () => {
  for (const L of B.LEVELS) {
    const sp = B.practiceSpecs('pattern', L, LEN);
    assert.strictEqual(sp.length, LEN);
    for (let i = 1; i < LEN; i++) assert.ok(sp[i].level >= sp[i - 1].level, 'kademe düşmemeli');
    const up = sp.filter((s) => s.level === L + 1).length;
    if (L < B.TOP) { assert.strictEqual(up, 3, 'son 3 soru bir üst kademe'); assert.deepStrictEqual(sp.slice(7).map((s) => s.level), [L + 1, L + 1, L + 1]); }
    else assert.ok(sp.every((s) => s.level === B.TOP));
  }
});

test('5 soruluk tur (varsayılan): son 2 soru bir üst kademe, Zor\'da hepsi Zor; 4. kademe hiç istenmez', () => {
  assert.strictEqual(B.ROUND_N, 5);
  for (const L of B.LEVELS) {
    const lv = B.practiceSpecs('pattern', L, B.ROUND_N).map((s) => s.level);
    assert.deepStrictEqual(lv, L < B.TOP ? [L, L, L, L + 1, L + 1] : [L, L, L, L, L]);
    assert.ok(lv.every((x) => x <= B.TOP));
  }
});

test('soru kimliği çeldiricilere bakmaz', () => {
  const q = B.generate('fold', 1, new B.RNG(3));
  const k = B.qKey(q), alt = Object.assign({}, q, { options: q.options.map((o, i) => (i === q.answer ? o : Object.assign({}, o, { key: o.key + 'x' }))) });
  assert.strictEqual(B.qKey(alt), k);
});

for (const c of B.CATS) {
  test('tekrar yok: ' + c.id, () => {
    for (const L of B.LEVELS) {
      let sim = 0, late = 0;
      for (let r = 0; r < ROUNDS; r++) {
        const qs = B.makeRound(B.practiceSpecs(c.id, L, LEN), new B.RNG(r * 7907 + L * 31 + 11));
        assert.strictEqual(qs.length, LEN, c.id + ' ' + L + ': tur eksik');
        const keys = new Set(), last = new Map();
        qs.forEach((q, i) => {
          const k = B.qKey(q), s = B.qSim(q);
          assert.ok(!keys.has(k), c.id + ' kademe ' + L + ' tur ' + r + ': ' + (i + 1) + '. soru aynen tekrar etti');
          if (last.has(s)) {
            assert.notStrictEqual(last.get(s), i - 1, c.id + ' kademe ' + L + ': benzer soru art arda geldi');
            sim++; if (i >= 7) late++;
          }
          keys.add(k); last.set(s, i);
        });
      }
      assert.ok(sim / ROUNDS <= SIM_MAX, c.id + ' kademe ' + L + ': turda ' + (sim / ROUNDS).toFixed(2) + ' benzer tekrar');
      assert.ok(late / ROUNDS <= LATE_MAX, c.id + ' kademe ' + L + ': 8-10. sorularda ' + (late / ROUNDS).toFixed(2) + ' benzer tekrar');
    }
  });
}
