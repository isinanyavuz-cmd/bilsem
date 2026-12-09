const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const V = B.Seviye, U = B.StoreUtil;
const rep = (x, k) => Array(k).fill(x);

test('seviye: veri yokken Kolay, tek cevapla kademe değişmez', () => {
  assert.strictEqual(V.estimate([]).level, 1);
  assert.strictEqual(V.estimate([[1, 1, 8]]).level, 1);
  assert.strictEqual(V.estimate([[3, 0, 20]], 3.2).level, 3, 'eski kayıttan gelen Zor seviye tek yanlışla düşmez');
  assert.strictEqual(V.estimate([]).conf, 'az');
});

test('seviye: Kolay alıştırmada hepsi doğru (son %30 Orta) olunca Orta önerilir', () => {
  const h = [].concat(rep([1, 1, 10], 7), rep([2, 1, 12], 3));
  assert.strictEqual(V.estimate(h).level, 2);
  const kotu = [].concat(rep([1, 1, 10], 7), rep([2, 0, 12], 3));
  assert.strictEqual(V.estimate(kotu).level, 1, 'Orta sorular yanlışsa Kolay kalır');
});

test('seviye: yarı yarıya doğru seviyeyi düşürür, yüksek doğruluk yükseltir', () => {
  const yari = [].concat(...rep([[2, 1, 15], [2, 0, 15]], 6));
  assert.strictEqual(V.estimate(yari).level, 1);
  assert.strictEqual(V.estimate([].concat(rep([3, 1, 15], 9), [[3, 0, 15]])).level, 3);
  assert.strictEqual(V.estimate(rep([3, 1, 10], 20)).level, 3);
  assert.strictEqual(V.estimate(rep([4, 1, 10], 20)).level, 3, '4. kademe (Usta) cevapları önerilen kademeyi Zor\'un üstüne çıkarmaz');
  assert.ok(V.estimate(rep([3, 1, 10], 40)).theta <= 3.9, 'Usta cevabı yokken θ en çok 3.9');
});

/* Usta (rapor M-01): Usta cevapları 4. kademe sayılır. Zor'da %89 yapan çocuk, 40 cevabın 15'i Usta. */
function ustaGecmis(ustaAcc, seed) {
  let s = seed, h = [], u = 0;
  const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 40; i++) {
    if (i % 8 >= 5) { u++; h.push([4, u % 5 < ustaAcc * 5 ? 1 : 0, 45]); continue; }   // Usta: tam oranla doğru
    const L = [1, 2, 3, 3, 3][i % 5], p = { 1: 0.93, 2: 0.9, 3: 0.89 }[L], sec = { 1: 9, 2: 20, 3: 29 }[L];
    h.push([L, r() < p ? 1 : 0, sec]);
  }
  return h;
}
const ortanca = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
test('seviye: Usta turunda zorlanmak θ\'yı düşürmez, başarı Zor\'un üstüne taşır', () => {
  const t = (acc, usta) => ortanca(Array.from({ length: 41 }, (_, k) => {
    const h = ustaGecmis(acc, k * 17 + 1);
    return V.estimate(usta ? h : h.filter((x) => x[0] !== 4)).theta;
  }));
  const yok = t(0.4, false), kotu = t(0.4, true), iyi = t(0.8, true);
  assert.ok(kotu >= yok - 0.1, 'Usta %40: ' + kotu + ', Usta yokken ' + yok);
  assert.ok(iyi >= yok + 0.3, 'Usta %80: ' + iyi + ', Usta yokken ' + yok);
  assert.ok(iyi > 3.6 && iyi <= V.MAX, 'Usta %80 θ: ' + iyi);
  const e = V.estimate(rep([4, 1, 20], 30));
  assert.strictEqual(e.level, 3, 'önerilen kademe en çok Zor');
  assert.strictEqual(V.adi(e), 'Usta');
  assert.strictEqual(V.adi(V.estimate(rep([3, 1, 10], 40))), 'Zor');
  assert.strictEqual(V.adi(V.estimate(rep([2, 1, 10], 10))), 'Orta');
});

test('kayıt: Usta cevabı 4. kademeyle yazılır ve okununca korunur; daha büyük kademe 4\'e iner', () => {
  const S = B.Store;
  S.data = U.blank();
  for (let i = 0; i < 5; i++) S.recordAnswer('matrix', B.USTA_LV, true, 30000);
  assert.strictEqual(B.USTA_LV, 4);
  const d = U.parse(JSON.stringify(S.data));
  assert.deepStrictEqual(d.cats.matrix.hist.map((h) => h[0]), [4, 4, 4, 4, 4]);
  S.data.cats.matrix.hist[0][0] = 6;
  assert.strictEqual(U.parse(JSON.stringify(S.data)).cats.matrix.hist[0][0], 4);
  S.data.cats.matrix.hist[1][4] = Date.UTC(2026, 11, 2);
  assert.strictEqual(U.parse(JSON.stringify(S.data)).cats.matrix.hist[1][0], 3, 'Usta öncesi 4. kademe (En Zor) Zor\'a iner');
  S.data = U.blank();
  for (let i = 0; i < 20; i++) S.recordAnswer('matrix', 3, true, 25000);
  const once = S.level('matrix').theta;
  for (let i = 0; i < 5; i++) S.recordAnswer('matrix', B.USTA_LV, i < 2, 45000);
  assert.ok(S.level('matrix').theta >= once - 0.1, 'Usta\'da 5\'te 2: ' + S.level('matrix').theta + ' önce ' + once);
  assert.strictEqual(S.workLevel('matrix'), 3);
});

test('seviye: hızlı doğru yavaş doğrudan daha çok yükseltir, süre puanı en az 0.85', () => {
  const hizli = V.estimate(rep([1, 1, 8], 10)), yavas = V.estimate(rep([1, 1, 55], 10));
  assert.ok(hizli.theta > yavas.theta);
  assert.strictEqual(hizli.speed, 'hizli');
  assert.strictEqual(yavas.speed, 'yavas');
  assert.strictEqual(V.credit([1, 1, 90]), 0.85);
  assert.strictEqual(V.credit([1, 0, 5]), 0);
});

test('seviye: birkaç saniyede verilen yanlışlar acele olarak işaretlenir', () => {
  assert.strictEqual(V.estimate(rep([2, 0, 2], 5)).rush, true);
  assert.strictEqual(V.estimate(rep([2, 0, 15], 5)).rush, false);
});

test('kayıt: cevap geçmişi tutulur, öneri kademesi geçmişten gelir, geçmiş 40 cevapla sınırlı', () => {
  const S = B.Store;
  S.data = U.blank();
  assert.strictEqual(S.level('cubes'), null);
  for (let i = 0; i < 7; i++) S.recordAnswer('cubes', 1, true, 9000);
  for (let i = 0; i < 3; i++) S.recordAnswer('cubes', 2, true, 11000);
  const c = S.cat('cubes');
  assert.deepStrictEqual(c.hist[0].slice(0, 3), [1, 1, 9]);
  assert.strictEqual(S.workLevel('cubes'), 2);
  for (let i = 0; i < 50; i++) S.recordAnswer('cubes', 2, i % 2 === 0, 15000);
  assert.strictEqual(c.hist.length, V.KEEP);
  assert.strictEqual(S.workLevel('cubes'), 1, 'Orta kademede yarı yarıya doğru: Kolay önerilir');
  const L = S.levels();
  assert.ok(L.all && L.areas.uzamsal, 'genel ve alan seviyesi hesaplanır');
  assert.strictEqual(L.areas.sozel, null, 'veri olmayan alan boş');
});

test('kayıt: geçmişi olmayan eski konu eski beceri puanından başlar', () => {
  const S = B.Store;
  S.data = U.blank();
  S.data.cats.view = { stars: [3, 2, 0, 0], seen: 30, ok: 25, ms: 0, recent: [1], skill: 3.3 };
  assert.strictEqual(S.level('view').level, 3);
  S.recordAnswer('view', 3, false, 20000);
  assert.strictEqual(S.workLevel('view'), 3, 'tek yanlış eski seviyeyi düşürmez');
  assert.strictEqual(S.cat('view').base, 3.3);
});
