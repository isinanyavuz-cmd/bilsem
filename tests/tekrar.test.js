/* Alıştırma turunda tekrar ve zorluk ilerleyişi.
   - Aynı soru (B.qKey: çeldiriciler hariç soru kimliği) bir turda iki kez çıkmaz.
   - Benzer soru (B.qSim: renkleri silinmiş görsel ya da üreticinin verdiği yapı anahtarı) art arda gelmez,
     turda ortalama en çok 1 kez, 8-9-10. sorularda ortalama en çok 1 kez tekrar eder.
   - Tur kademe seçmez: zorluk tura dağıtılır (5 soruda 1 Kolay, 2 Orta, 2 Zor) ve tur boyunca hiç düşmez. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js') && globalThis.Bilsem;

const ROUNDS = 36, LEN = 10;
const SIM_MAX = 1.0, LATE_MAX = 1.0;

test('alıştırma turu: 5 soruda 1 Kolay, 2 Orta, 2 Zor; 7 soruda 1-3-3; 10 soruda 2-4-4; kademe düşmez', () => {
  assert.strictEqual(B.ROUND_N, 5);
  const lv = (n) => B.practiceSpecs('pattern', n).map((s) => s.level);
  assert.deepStrictEqual(lv(5), [1, 2, 2, 3, 3]);
  assert.deepStrictEqual(lv(7), [1, 2, 2, 2, 3, 3, 3]);
  assert.deepStrictEqual(lv(10), [1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
  B.ROUND_CHOICES.forEach((n) => {
    const l = lv(n);
    assert.strictEqual(l.length, n);
    assert.ok(l.every((x, i) => x >= 1 && x <= B.TOP && (i === 0 || x >= l[i - 1])), 'kademe düşmemeli, 4. kademe istenmemeli');
    B.LEVELS.forEach((k) => assert.ok(l.includes(k), n + ' soruluk turda ' + k + '. kademe yok'));
  });
});

test('soru kimliği çeldiricilere bakmaz', () => {
  const q = B.generate('fold', 1, new B.RNG(3));
  const k = B.qKey(q), alt = Object.assign({}, q, { options: q.options.map((o, i) => (i === q.answer ? o : Object.assign({}, o, { key: o.key + 'x' }))) });
  assert.strictEqual(B.qKey(alt), k);
});

for (const c of B.CATS) {
  test('tekrar yok: ' + c.id, () => {
    let sim = 0, late = 0;
    for (let r = 0; r < ROUNDS; r++) {
      const qs = B.makeRound(B.practiceSpecs(c.id, LEN), new B.RNG(r * 7907 + 11));
      assert.strictEqual(qs.length, LEN, c.id + ': tur eksik');
      const keys = new Set(), last = new Map();
      qs.forEach((q, i) => {
        const k = B.qKey(q), s = B.qSim(q);
        assert.ok(!keys.has(k), c.id + ' tur ' + r + ': ' + (i + 1) + '. soru aynen tekrar etti');
        if (last.has(s)) {
          assert.notStrictEqual(last.get(s), i - 1, c.id + ': benzer soru art arda geldi');
          sim++; if (i >= 7) late++;
        }
        keys.add(k); last.set(s, i);
      });
    }
    assert.ok(sim / ROUNDS <= SIM_MAX, c.id + ': turda ' + (sim / ROUNDS).toFixed(2) + ' benzer tekrar');
    assert.ok(late / ROUNDS <= LATE_MAX, c.id + ': 8-10. sorularda ' + (late / ROUNDS).toFixed(2) + ' benzer tekrar');
  });
}
