/* Olay listesi (2026-12-10): bağlam, boş, biçim ve şık ile sınırlı cevap kaydı (js/store.js olayEkle, olayDuzen). */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const S = B.Store, U = B.StoreUtil;
const DAY = 86400000;
const T0 = new Date(2026, 11, 10, 12).getTime();   // yerel öğlen

function withNow(t, fn) {
  const real = Date.now;
  Date.now = () => t;
  try { return fn(); } finally { Date.now = real; }
}
/* t anında bir cevap: recordAnswer + olay eki */
const cevap = (t, id, lv, ok, ms, hint, ek) => withNow(t, () => S.recordAnswer(id, lv, ok, ms, hint, ek));

test('olay: her bağlamda alanlar sırasıyla yazılır', () => {
  S.data = U.blank();
  cevap(T0, 'pattern', 2, true, 12400, false, { baglam: 'b', bicim: 'ceyrekDon', sik: 2 });
  cevap(T0 + 1000, 'net', 3, false, 30000, true, { baglam: 'g', bicim: 'olmaz', sik: 1 });
  cevap(T0 + 2000, 'balance', 4, true, 41000, false, { baglam: 'u', bicim: 'ortakSira', sik: 0 });
  cevap(T0 + 3000, 'code', 4, false, 25000, false, { baglam: 'k', bicim: 'add', sik: -1 });   // rakam şeridi
  cevap(T0 + 4000, 'sym', 3, false, 60000, false, { baglam: 'd', bos: true, bicim: 'eksen', sik: 2 });   // denemede boş
  assert.deepStrictEqual(S.data.olay, [
    [T0, 'pattern', 2, 'b', 1, 12, 0, 'ceyrekDon', 2],
    [T0 + 1000, 'net', 3, 'g', 0, 30, 1, 'olmaz', 1],
    [T0 + 2000, 'balance', 4, 'u', 1, 41, 0, 'ortakSira', 0],
    [T0 + 3000, 'code', 4, 'k', 0, 25, 0, 'add', -1],
    [T0 + 4000, 'sym', 3, 'd', 2, 60, 0, 'eksen', -1],
  ]);
  const h = S.cat('sym').hist;
  assert.deepStrictEqual(h[h.length - 1].slice(0, 3), [3, 0, 60], 'denemede boş, türün geçmişine yanlış olarak yazılır');
  assert.strictEqual(S.cat('sym').ok, 0);
});

test('olay: ek verilmezse olay yazılmaz; geçersiz bağlam ve uzun biçim', () => {
  S.data = U.blank();
  cevap(T0, 'pattern', 1, true, 4000);
  assert.deepStrictEqual(S.data.olay, []);
  cevap(T0, 'pattern', 1, true, 4000, false, { baglam: 'x', bicim: '', sik: 0 });
  assert.deepStrictEqual(S.data.olay, [], 'bilinmeyen bağlam yazılmaz');
  cevap(T0, 'pattern', 1, true, 400000, false, { baglam: 'b', bicim: 'abcdefghijklmnop', sik: 7 });
  assert.deepStrictEqual(S.data.olay[0].slice(5), [120, 0, 'abcdefghijkl', -1], 'süre 120 sn, biçim 12 karakter, şık 0-3 dışında -1');
});

test('olay: aynı milisaniyede yazılan cevaplar ayrı an alır (deneme sonu)', () => {
  S.data = U.blank();
  for (let i = 0; i < 4; i++) cevap(T0, 'odd', 1, true, 5000, false, { baglam: 'd', sik: 0 });
  assert.deepStrictEqual(S.data.olay.map((e) => e[0]), [T0, T0 + 1, T0 + 2, T0 + 3]);
  assert.strictEqual(U.olayDuzen(S.data.olay).length, 4, 'aynı türden dört cevap da kalır');
});

test('olay: en çok 200 cevap', () => {
  S.data = U.blank();
  for (let i = 0; i < 230; i++) cevap(T0 + i * 1000, 'odd', 1, true, 5000, false, { baglam: 'b', sik: 0 });
  assert.strictEqual(S.data.olay.length, U.OLAY_MAX);
  assert.strictEqual(S.data.olay[0][0], T0 + 30 * 1000, 'en eski 30 düştü');
});

test('olay: 28 günden eskisi düşer', () => {
  S.data = U.blank();
  cevap(T0, 'odd', 1, true, 5000, false, { baglam: 'b', sik: 0 });
  cevap(T0 + 10 * DAY, 'odd', 1, true, 5000, false, { baglam: 'b', sik: 0 });
  cevap(T0 + 28 * DAY, 'odd', 1, true, 5000, false, { baglam: 'b', sik: 0 });
  assert.strictEqual(S.data.olay.length, 3, 'tam 28 gün kalır');
  cevap(T0 + 28 * DAY + 1000, 'odd', 1, true, 5000, false, { baglam: 'b', sik: 0 });
  assert.deepStrictEqual(S.data.olay.map((e) => e[0]), [T0 + 10 * DAY, T0 + 28 * DAY, T0 + 28 * DAY + 1000]);
  const parsed = withNow(T0 + 40 * DAY, () => U.parse(JSON.stringify(Object.assign(U.blank(), { olay: [[T0, 'odd', 1, 'b', 1, 5, 0, '', 0], [T0 + 30 * DAY, 'odd', 1, 'b', 1, 5, 0, '', 0]] }))));
  assert.deepStrictEqual(parsed.olay.map((e) => e[0]), [T0 + 30 * DAY], 'okurken de uygulanır');
});

test('olay: iki cihaz birleşmesi; farklı olaylar toplanır, aynı olay bir kez, iki kez birleşince aynı', () => withNow(T0 + DAY, () => {
  const a = U.parse(JSON.stringify(U.blank())), b = U.parse(JSON.stringify(U.blank()));
  const e = (t, id, so) => [t, id, 2, 'g', so, 10, 0, '', 1];
  a.olay = [e(T0, 'odd', 1), e(T0 + 5000, 'net', 0)];
  b.olay = [e(T0 + 5000, 'net', 0), e(T0 + 2000, 'fold', 1), e(T0 + 5000, 'odd', 1)];   // aynı an, başka tür: ayrı olay
  a.ts = 1; b.ts = 2;
  const m = U.merge(a, b);
  assert.deepStrictEqual(m.olay.map((x) => x[0] + x[1]), [T0 + 'odd', T0 + 2000 + 'fold', T0 + 5000 + 'net', T0 + 5000 + 'odd']);
  const m2 = U.merge(m, b), m3 = U.merge(U.parse(JSON.stringify(m)), U.parse(JSON.stringify(m)));
  assert.deepStrictEqual(m2.olay, m.olay, 'aynı kayıt yeniden birleşince değişmez');
  assert.deepStrictEqual(m3.olay, m.olay);
  // birleşimden sonra da 200 sınırı
  a.olay = Array.from({ length: 150 }, (_, i) => e(T0 + i * 2, 'odd', 1));
  b.olay = Array.from({ length: 150 }, (_, i) => e(T0 + i * 2 + 1, 'odd', 1));
  const m4 = U.merge(a, b);
  assert.strictEqual(m4.olay.length, 200);
  assert.strictEqual(m4.olay[0][0], T0 + 100, 'en eskiler düştü');
  // 28 gün sınırı birleşimde
  a.olay = [e(T0 - 30 * DAY, 'odd', 1)]; b.olay = [e(T0, 'net', 1)];
  assert.deepStrictEqual(U.merge(a, b).olay.map((x) => x[1]), ['net']);
}));

test('olay: eski kayıt (alan yok) açılır, bozuk girdiler atılır', () => withNow(T0, () => {
  const eski = U.blank();
  delete eski.olay;
  const d = U.parse(JSON.stringify(eski));
  assert.deepStrictEqual(d.olay, []);
  const bozuk = Object.assign(U.blank(), { olay: [
    [T0, 'odd', 1, 'b', 1, 5, 0, '', 0],      // geçerli
    [T0, 'yok-tur', 1, 'b', 1, 5, 0, '', 0],  // bilinmeyen tür
    [T0, 'odd', 5, 'b', 1, 5, 0, '', 0],      // kademe
    [T0, 'odd', 1, 'z', 1, 5, 0, '', 0],      // bağlam
    [T0, 'odd', 1, 'b', 3, 5, 0, '', 0],      // sonuç
    [T0, 'odd', 1, 'b', 1, 5.5, 0, '', 0],    // süre tam sayı değil
    [T0, 'odd', 1, 'b', 1, 5, 0, '', 4],      // şık
    [T0 + 9 * DAY, 'odd', 1, 'b', 1, 5, 0, '', 0],   // gelecekte
    ['x', 'odd', 1, 'b', 1, 5, 0, '', 0], [T0, 'odd'], 'metin', null, { a: 1 },
    [T0 + 1, 'odd', 1, 'b', 0, 5, 1, '<script>', -1],   // biçim bozuk: boş metin olur
  ] });
  const p = U.parse(JSON.stringify(bozuk));
  assert.deepStrictEqual(p.olay, [[T0, 'odd', 1, 'b', 1, 5, 0, '', 0], [T0 + 1, 'odd', 1, 'b', 0, 5, 1, '', -1]]);
  assert.deepStrictEqual(U.parse(JSON.stringify(Object.assign(U.blank(), { olay: 'bozuk' }))).olay, []);
}));

test('olay: boyut bütçesi; 200 dolu olay 14 KB altında', () => {
  const uzunTur = B.CATS.map((c) => c.id).sort((a, b) => b.length - a.length)[0];
  const olay = Array.from({ length: 200 }, (_, i) => [T0 + i * 1000, uzunTur, 4, 'k', 2, 120, 1, 'abcdefghijkl', -1]);
  const n = JSON.stringify(olay).length;
  assert.ok(n < 14 * 1024, '200 olay ' + n + ' bayt');
});

test('olay: bütün ilerlemeyi sil olayları da siler', () => {
  S.data = U.blank();
  cevap(T0, 'odd', 1, true, 5000, false, { baglam: 'b', sik: 0 });
  assert.strictEqual(S.data.olay.length, 1);
  S.reset();
  assert.deepStrictEqual(S.data.olay, []);
});
