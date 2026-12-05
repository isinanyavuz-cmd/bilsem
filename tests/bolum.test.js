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

test('bölümün adımları: Kolay açık başlar, geçilen adım sıradakini açar', () => {
  const S = B.Store;
  S.data = U.blank();
  const [first] = B.areaCats('sayisal'), cats = S.data.cats;
  assert.deepStrictEqual([1, 2, 3].map((lv) => B.stepOpen(cats, first.id, lv)), [true, false, false]);
  assert.strictEqual(B.nextStep(cats, first.id), 1);
  S.setStars(first.id, 1, U.starsFor(2, 5));   // 2/5: adım geçilmez
  assert.ok(!B.stepOpen(cats, first.id, 2));
  S.setStars(first.id, 1, U.starsFor(3, 5));
  assert.deepStrictEqual([1, 2, 3].map((lv) => B.stepOpen(cats, first.id, lv)), [true, true, false]);
  assert.strictEqual(B.nextStep(cats, first.id), 2);
  S.setStars(first.id, 2, U.starsFor(4, 5));
  assert.ok(B.stepOpen(cats, first.id, 3));
  assert.strictEqual(B.nextStep(cats, first.id), 3);
  S.setStars(first.id, 3, U.starsFor(5, 5));
  assert.strictEqual(B.nextStep(cats, first.id), 0);
});

test('sıradaki bölüm ancak Kolay, Orta ve Zor adımlarının üçü de geçilince (her biri 3/5) açılır; açılan kalıcı', () => {
  const S = B.Store;
  S.data = U.blank();
  const [first, second, third] = B.areaCats('sayisal'), cats = S.data.cats;
  S.setStars(first.id, 1, U.starsFor(5, 5));
  assert.ok(!B.catOpen(cats, second.id), 'yalnız Kolay yetmez');
  S.setStars(first.id, 2, U.starsFor(3, 5));
  assert.ok(!B.catOpen(cats, second.id), 'Kolay ve Orta yetmez');
  S.setStars(first.id, 3, U.starsFor(2, 5));
  assert.ok(!B.catOpen(cats, second.id), 'Zor 2/5 yetmez');
  S.setStars(first.id, 3, U.starsFor(3, 5));
  assert.ok(B.catPassed(cats, first.id));
  assert.ok(B.catOpen(cats, second.id));
  assert.ok(!B.catOpen(cats, third.id));
  S.setStars(first.id, 3, U.starsFor(1, 5));   // kötü tur yıldızı düşürmez
  assert.ok(B.catOpen(cats, second.id));
  /* yeni kuralla tutulan kayıt okunup yazılınca kural gevşemez */
  const again = U.parse(JSON.stringify(S.data));
  assert.ok(B.catOpen(again.cats, second.id) && !B.catOpen(again.cats, third.id));
  const fresh = U.parse(JSON.stringify(Object.assign(U.blank(), { cats: { [first.id]: { stars: [3, 0, 0], seen: 5, ok: 5, ms: 0, recent: [], skill: 1 } } })));
  assert.ok(!B.catOpen(fresh.cats, second.id), 'yeni kayıtta tek kademe sıradaki bölümü açmaz');
});

test('eski kayıt (ilk kural): açılmış bölümler açık kalır; bulut birleşiminde korunur', () => {
  const list = B.areaCats('uzamsal');
  const old = Object.assign(U.blank(), { cats: { [list[3].id]: { stars: [0, 2, 0], seen: 10, ok: 6, ms: 0, recent: [], skill: 2 } } });
  delete old.bk;   // kural değişmeden önce yazılmış kayıt
  const a = U.parse(JSON.stringify(old));
  assert.strictEqual(a.bk, 2);
  assert.ok(B.catOpen(a.cats, list[3].id), 'yıldızlı bölüm açık');
  assert.ok(B.catOpen(a.cats, list[4].id), 'eski kuralla açılmış bölüm açık kalır');
  assert.ok(!B.catOpen(a.cats, list[2].id));
  assert.ok(!B.catOpen(a.cats, list[5].id));
  assert.ok(B.stepOpen(a.cats, list[3].id, 2) && B.stepOpen(a.cats, list[3].id, 3), 'yıldızlı kademe ve sonraki adım açık');
  const m = U.merge(U.blank(), a);
  assert.ok(B.catOpen(m.cats, list[4].id));
  const again = U.parse(JSON.stringify(m));
  assert.ok(B.catOpen(again.cats, list[4].id) && !B.catOpen(again.cats, list[5].id));
});
