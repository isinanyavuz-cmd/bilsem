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

test('5 soruda 3 doğru (1 yıldız) sıradaki bölümü açar, 2 doğru açmaz; açılan kalıcı', () => {
  const S = B.Store;
  S.data = U.blank();
  const [first, second, third] = B.areaCats('sayisal'), cats = S.data.cats;
  S.setStar(first.id, U.starsFor(2, 5));
  assert.ok(!B.catOpen(cats, second.id));
  S.setStar(first.id, U.starsFor(3, 5));
  assert.ok(B.catPassed(cats, first.id));
  assert.ok(B.catOpen(cats, second.id));
  assert.ok(!B.catOpen(cats, third.id));
  S.setStar(first.id, U.starsFor(1, 5));   // kötü tur yıldızı düşürmez
  assert.ok(B.catOpen(cats, second.id));
  const again = U.parse(JSON.stringify(S.data));
  assert.ok(B.catOpen(again.cats, second.id) && !B.catOpen(again.cats, third.id));
});

test('eski kayıt (kademe başına yıldız): bölüm yıldızı en iyi kademe, toplam ve açık bölümler eksilmez', () => {
  const list = B.areaCats('uzamsal');
  const old = Object.assign(U.blank(), { cats: {
    [list[0].id]: { stars: [3, 2, 1], seen: 30, ok: 24, ms: 0, recent: [], skill: 3 },
    [list[3].id]: { stars: [0, 2, 0], seen: 10, ok: 6, ms: 0, recent: [], skill: 2 },
  } });
  old.cats[list[0].id].acik = 1; old.bk = 2;   // ara sürümlerin bıraktığı alanlar zararsızdır
  const a = U.parse(JSON.stringify(old));
  assert.strictEqual(a.cats[list[0].id].yz, 3);
  assert.strictEqual(a.cats[list[3].id].yz, 2);
  const S = B.Store;
  S.data = a;
  assert.strictEqual(S.totalStars(), 8, 'eski toplam (3+2+1 ve 2) aynı kalır');
  assert.ok(B.catOpen(a.cats, list[1].id), 'yıldızlı bölümün ardındaki bölüm açık');
  assert.ok(B.catOpen(a.cats, list[3].id) && B.catOpen(a.cats, list[4].id));
  assert.ok(!B.catOpen(a.cats, list[2].id) && !B.catOpen(a.cats, list[5].id));
  /* yeni düzende kazanılan yıldız toplamı yalnız artırır */
  assert.strictEqual(S.setStar(list[3].id, 3), 1);
  assert.strictEqual(S.totalStars(), 9);
  assert.strictEqual(S.setStar(list[0].id, 2), 0);
  const m = U.merge(U.blank(), U.parse(JSON.stringify(S.data)));
  assert.strictEqual(m.cats[list[3].id].yz, 3);
  assert.ok(B.catOpen(m.cats, list[4].id));
});
