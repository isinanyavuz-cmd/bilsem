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

test('tek sıra (SEQ): her tür tam bir kez, alan alan ORDER sırasıyla', () => {
  assert.deepStrictEqual(B.SEQ.slice().sort(), B.CATS.map((c) => c.id).sort());
  B.AREAS.forEach((a) => assert.deepStrictEqual(B.SEQ.filter((id) => B.catById(id).area === a.id), B.ORDER[a.id], a.id));
  assert.deepStrictEqual(B.SEQ, B.AREAS.reduce((a, x) => a.concat(B.ORDER[x.id]), []), 'önce Şekil biter, sonra Yön…');
  assert.strictEqual(B.catNo(B.SEQ[0]), 1);
  assert.strictEqual(B.prevCat(B.SEQ[0]), null);
  assert.strictEqual(B.nextCat(B.SEQ[B.SEQ.length - 1]), null);
});

test('yeni kayıtta yalnız ilk bölüm açık başlar', () => {
  const d = U.blank();
  B.SEQ.forEach((id, i) => assert.strictEqual(B.catOpen(d.cats, id, d.eskiAcik), i === 0, id));
  assert.strictEqual(B.nextToPlay(d.cats, d.eskiAcik).id, B.SEQ[0]);
  const p = U.parse(JSON.stringify(d));
  assert.deepStrictEqual(p.eskiAcik, []);
  B.SEQ.forEach((id, i) => assert.strictEqual(B.catOpen(p.cats, id, p.eskiAcik), i === 0, id));
});

test('5 soruda 3 doğru (1 yıldız) tek sıradaki bir sonraki bölümü açar, 2 doğru açmaz; açılan kalıcı', () => {
  const S = B.Store;
  S.data = U.blank();
  const [first, second, third] = B.SEQ, cats = S.data.cats;
  S.setStar(first, U.starsFor(2, 5));
  assert.ok(!B.catOpen(cats, second));
  S.setStar(first, U.starsFor(3, 5));
  assert.ok(B.catPassed(cats, first));
  assert.ok(B.catOpen(cats, second));
  assert.ok(!B.catOpen(cats, third));
  assert.strictEqual(B.nextToPlay(cats).id, second);
  S.setStar(first, U.starsFor(1, 5));   // kötü tur yıldızı düşürmez
  assert.ok(B.catOpen(cats, second));
  const again = U.parse(JSON.stringify(S.data));
  assert.ok(B.catOpen(again.cats, second, again.eskiAcik) && !B.catOpen(again.cats, third, again.eskiAcik));
  B.SEQ.slice(2).forEach((id) => assert.ok(!B.catOpen(again.cats, id, again.eskiAcik), id));
});

test('tek sıraya geçiş: eski kuralda açık olan bölümler açık kalır, sonrakiler tek sırayla açılır', () => {
  const g = B.ORDER.gorsel, s = B.ORDER.sayisal;
  const old = Object.assign(U.blank(), { cats: {
    [g[0]]: { stars: [0, 0, 0], yz: 2, seen: 5, ok: 4, ms: 0, recent: [], skill: 1 },
    [s[0]]: { stars: [0, 0, 0], yz: 0, seen: 5, ok: 1, ms: 0, recent: [], skill: 1 },
  } });
  delete old.sira; delete old.eskiAcik;
  const a = U.parse(JSON.stringify(old));
  /* eski kuralda açık: her alanın ilki + görselde 2. bölüm */
  const eskiAcik = B.AREAS.map((x) => B.ORDER[x.id][0]).filter((id) => id !== g[0]).concat([g[1]]);
  eskiAcik.forEach((id) => assert.ok(B.catOpen(a.cats, id, a.eskiAcik), id));
  assert.deepStrictEqual(a.eskiAcik.slice().sort(), eskiAcik.slice().sort());
  assert.ok(B.catOpen(a.cats, g[0], a.eskiAcik));
  B.SEQ.filter((id) => id !== g[0] && eskiAcik.indexOf(id) < 0).forEach((id) => {
    const p = B.prevCat(id);
    if (!p || p.id !== g[0]) assert.ok(!B.catOpen(a.cats, id, a.eskiAcik), id);
  });
  /* geçiş bir kez yapılır: sonraki okumada liste değişmez, yeni geçilen bölüm alanın eski sırasıyla bir şey açmaz */
  a.cats[g[1]] = Object.assign(a.cats[g[1]] || {}, { yz: 1, seen: 5, stars: [0, 0, 0], recent: [] });
  const b = U.parse(JSON.stringify(a));
  assert.deepStrictEqual(b.eskiAcik.slice().sort(), eskiAcik.slice().sort());
  if (B.prevCat(g[2]).id !== g[1]) assert.ok(!B.catOpen(b.cats, g[2], b.eskiAcik), 'alan içi eski sıra artık bölüm açmaz');
  assert.ok(B.catOpen(b.cats, B.nextCat(g[1]).id, b.eskiAcik), 'tek sırada sonraki açılır');
  /* birleştirmede açık bırakılanlar kaybolmaz */
  const m = U.merge(U.blank(), b);
  eskiAcik.forEach((id) => assert.ok(B.catOpen(m.cats, id, m.eskiAcik), id));
});

test('eski kayıt (kademe başına yıldız): bölüm yıldızı en iyi kademe, toplam ve açık bölümler eksilmez', () => {
  const list = B.areaCats('uzamsal');
  const old = Object.assign(U.blank(), { cats: {
    [list[0].id]: { stars: [3, 2, 1], seen: 30, ok: 24, ms: 0, recent: [], skill: 3 },
    [list[3].id]: { stars: [0, 2, 0], seen: 10, ok: 6, ms: 0, recent: [], skill: 2 },
  } });
  old.cats[list[0].id].acik = 1; old.bk = 2; delete old.sira; delete old.eskiAcik;   // ara sürümlerin bıraktığı alanlar zararsızdır
  const a = U.parse(JSON.stringify(old));
  assert.strictEqual(a.cats[list[0].id].yz, 3);
  assert.strictEqual(a.cats[list[3].id].yz, 2);
  const S = B.Store;
  S.data = a;
  assert.strictEqual(S.totalStars(), 8, 'eski toplam (3+2+1 ve 2) aynı kalır');
  assert.ok(B.catOpen(a.cats, list[1].id, a.eskiAcik), 'yıldızlı bölümün ardındaki bölüm açık kalır');
  assert.ok(B.catOpen(a.cats, list[3].id, a.eskiAcik) && B.catOpen(a.cats, list[4].id, a.eskiAcik));
  assert.ok(!B.catOpen(a.cats, list[2].id, a.eskiAcik) && !B.catOpen(a.cats, list[5].id, a.eskiAcik));
  /* yeni düzende kazanılan yıldız toplamı yalnız artırır */
  assert.strictEqual(S.setStar(list[3].id, 3), 1);
  assert.strictEqual(S.totalStars(), 9);
  assert.strictEqual(S.setStar(list[0].id, 2), 0);
  const m = U.merge(U.blank(), U.parse(JSON.stringify(S.data)));
  assert.strictEqual(m.cats[list[3].id].yz, 3);
  assert.ok(B.catOpen(m.cats, list[4].id, m.eskiAcik));
});

test('Sayı Hafızası bölümü (sira 2): eski kayıtta açık bölüm kapanmaz, bütün bölümleri bitiren için açık', () => {
  const s = B.ORDER.sayisal, i = s.indexOf('span');
  assert.ok(i > 0, 'span Sayı alanında');
  const rec = (yz) => ({ stars: [0, 0, 0], yz: yz, seen: 5, ok: 4, ms: 0, recent: [], skill: 1 });
  /* sıradaki bölümü span'ın hemen ardındaki olan kayıt: eski sırada o bölüm açıktı */
  const eski = B.SEQ.filter((k) => k !== 'span'), next = s[i + 1];
  const old = Object.assign(U.blank(), { sira: 1, eskiAcik: [], cats: {} });
  eski.slice(0, eski.indexOf(next)).forEach((k) => { old.cats[k] = rec(2); });
  const a = U.parse(JSON.stringify(old));
  assert.strictEqual(a.sira, 2);
  assert.ok(B.catOpen(a.cats, next, a.eskiAcik), next + ' açık kalır');
  assert.ok(B.catOpen(a.cats, 'span', a.eskiAcik), 'yeni bölüm açık');
  assert.strictEqual(B.nextToPlay(a.cats, a.eskiAcik).id, 'span');
  assert.ok(!B.catOpen(a.cats, B.nextCat(next).id, a.eskiAcik), 'sonrakiler kilitli kalır');
  /* bütün eski bölümleri bitiren: yeni bölüm açık ve sıradaki */
  const all = Object.assign(U.blank(), { sira: 1, eskiAcik: [], cats: {} });
  eski.forEach((k) => { all.cats[k] = rec(3); });
  const b = U.parse(JSON.stringify(all));
  assert.ok(B.SEQ.every((k) => B.catOpen(b.cats, k, b.eskiAcik)));
  assert.strictEqual(B.nextToPlay(b.cats, b.eskiAcik).id, 'span');
  /* geçiş bir kez: sonraki okumada liste aynı */
  assert.deepStrictEqual(U.parse(JSON.stringify(a)).eskiAcik, a.eskiAcik);
});
