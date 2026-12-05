const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const U = B.StoreUtil;

test('bölüm sırası: her tür tam bir kez, kendi alanında', () => {
  const all = [];
  B.AREAS.forEach((a) => {
    (B.ORDER[a.id] || []).forEach((id) => { assert.ok(B.catById(id), id); assert.strictEqual(B.catById(id).area, a.id, id); all.push(id); });
  });
  assert.deepStrictEqual(all.slice().sort(), B.CATS.map((c) => c.id).sort());
});

test('yalnız her alanın ilk bölümü açık başlar', () => {
  const cats = U.blank().cats;
  B.AREAS.forEach((a) => {
    const list = B.areaCats(a.id);
    assert.ok(B.catOpen(cats, list[0].id));
    list.slice(1).forEach((c) => assert.ok(!B.catOpen(cats, c.id), c.id));
  });
});

test('3/5 doğru (1 yıldız) sıradaki bölümü açar, 2/5 açmaz; açılan kalıcı', () => {
  const S = B.Store;
  S.data = U.blank();
  const [first, second, third] = B.areaCats('sayisal');
  S.setStars(first.id, 2, U.starsFor(2, 5));
  assert.ok(!B.catOpen(S.data.cats, second.id));
  S.setStars(first.id, 1, U.starsFor(3, 5));
  assert.ok(B.catOpen(S.data.cats, second.id));
  assert.ok(!B.catOpen(S.data.cats, third.id));
  S.setStars(first.id, 1, U.starsFor(1, 5));   // kötü tur yıldızı düşürmez
  assert.ok(B.catOpen(S.data.cats, second.id));
});

test('eski kayıt: yıldız alınmış bölüm ve ardındaki bölüm açık; bulut birleşiminde korunur', () => {
  const list = B.areaCats('uzamsal');
  const a = U.parse(JSON.stringify(Object.assign(U.blank(), { cats: { [list[3].id]: { stars: [0, 2, 0], seen: 10, ok: 6, ms: 0, recent: [], skill: 2 } } })));
  assert.ok(B.catOpen(a.cats, list[3].id));
  assert.ok(B.catOpen(a.cats, list[4].id));
  assert.ok(!B.catOpen(a.cats, list[2].id));
  const m = U.merge(U.blank(), a);
  assert.ok(B.catOpen(m.cats, list[4].id));
});
