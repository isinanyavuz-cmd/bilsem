/* Günlük program (2026-12-09): aşamalar sınav gününe göre, adımlar sırayla, deneme ritmi. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const U = B.StoreUtil, S = B.Store;

function bitmis() {
  S.data = U.blank();
  S.data.days = { '2026-12-06': { n: 100 }, '2026-12-07': { n: 100 } };
  B.SEQ.forEach((id) => S.setStar(id, 3));
  return S;
}
const ids = (p) => p.adimlar.map((a) => a.id).join(',');

test('aşamalar: tarih yoksa hazırlık; S-14 prova, S-2 son, S sınav, sonra', () => {
  assert.strictEqual(U.asamaFor(null, '2026-12-09').id, 'hazirlik');
  const s = '2027-01-20';
  assert.deepStrictEqual(U.asamaFor(s, '2027-01-05'), { id: 'hazirlik', kalan: 15 });
  assert.strictEqual(U.asamaFor(s, '2027-01-06').id, 'prova');
  assert.strictEqual(U.asamaFor(s, '2027-01-17').id, 'prova');
  assert.strictEqual(U.asamaFor(s, '2027-01-18').id, 'son');
  assert.strictEqual(U.asamaFor(s, '2027-01-19').id, 'son');
  assert.strictEqual(U.asamaFor(s, '2027-01-20').id, 'sinav');
  assert.strictEqual(U.asamaFor(s, '2027-01-21').id, 'sonra');
  assert.strictEqual(U.dayDiff('2026-12-31', '2027-01-01'), 1);
});

test('günlük adımlar: deneme günü deneme; öbür günler görev + usta; salı/cuma Sayı Hafızası', () => {
  bitmis();
  // 2026-12-09 çarşamba: bölümler bitti, deneme açık -> deneme günü
  assert.strictEqual(ids(S.program('2026-12-09')), 'deneme');
  S.data.exams = [{ date: '2026-12-09', n: 20, ok: 15 }];
  assert.strictEqual(S.program('2026-12-09').adimlar[0].done, true);
  assert.strictEqual(S.gunIsi('2026-12-09'), null);
  // perşembe: görev + usta (Şekil Tablosu taçsız)
  const p = S.program('2026-12-10');
  assert.strictEqual(ids(p), 'gorev,usta');
  assert.strictEqual(p.adimlar[1].hedef, 'matrix');
  assert.strictEqual(S.gunIsi('2026-12-10'), 'gorev');
  S.data.days['2026-12-10'] = { n: 5, daily: true };
  assert.strictEqual(S.gunIsi('2026-12-10'), 'usta');
  S.data.days['2026-12-10'].pu = 1;
  assert.strictEqual(S.gunIsi('2026-12-10'), null);
  // cuma: görev + usta + Sayı Hafızası
  assert.strictEqual(ids(S.program('2026-12-11')), 'gorev,usta,span');
  // usta tacı hepsinde varsa zayıf türde bölüm turu
  B.USTA.forEach((id) => S.setUsta(id));
  S.data.cats.equiv.recent = [0, 0, 1, 0, 1];
  const q = S.program('2026-12-11');
  assert.strictEqual(ids(q), 'gorev,tur,span');
  assert.strictEqual(q.adimlar[1].hedef, 'equiv');
  // 3 gün sonra yine deneme günü
  assert.strictEqual(ids(S.program('2026-12-12')), 'deneme');
});

test('bölümler bitmemişse tur hedefi sıradaki bölüm', () => {
  S.data = U.blank();
  S.data.days = { '2026-12-08': { n: 5 } };
  const p = S.program('2026-12-09');
  assert.strictEqual(ids(p), 'gorev,tur');
  assert.strictEqual(p.adimlar[1].hedef, B.SEQ[0]);
});

test('sınav takvimi: provada haftada bir orta deneme, son günlerde deneme yok, sınav günü program yok', () => {
  bitmis();
  S.data.settings.sinav = '2027-01-20';
  S.data.exams = [{ date: '2027-01-03', n: 20, ok: 15 }];
  let d = S.denemeDurum('2027-01-06');
  assert.deepStrictEqual([d.ok, d.orta], [true, true], 'provada ilk deneme orta');
  S.data.exams.push({ date: '2027-01-06', n: 40, ok: 30 });
  d = S.denemeDurum('2027-01-09');
  assert.deepStrictEqual([d.ok, !!d.orta], [true, false], 'aynı hafta ikinci deneme kısa');
  assert.strictEqual(S.denemeDurum('2027-01-13').orta, true, '7 gün sonra yine orta');
  assert.strictEqual(S.denemeDurum('2027-01-18').ok, false);
  assert.strictEqual(S.denemeDurum('2027-01-18').dinlen, true);
  assert.strictEqual(ids(S.program('2027-01-18')), 'gorev', 'son günler yalnız görev');
  assert.strictEqual(ids(S.program('2027-01-20')), '', 'sınav günü program yok');
  assert.strictEqual(S.gunIsi('2027-01-20'), null);
  assert.strictEqual(S.denemeDurum('2027-01-25').bitti, true);
});

test('haftanın programı denemeleri 3 günde bir yerleştirir', () => {
  bitmis();
  S.data.exams = [{ date: '2026-12-09', n: 20, ok: 15 }];
  const h = S.haftaProgrami(7, '2026-12-10');
  assert.deepStrictEqual(h.filter((g) => g.adimlar.some((a) => a.id === 'deneme')).map((g) => g.gun), ['2026-12-12', '2026-12-15']);
  S.data.exams = [];
  const h2 = S.haftaProgrami(7, '2026-12-09');
  assert.deepStrictEqual(h2.filter((g) => g.adimlar.some((a) => a.id === 'deneme')).map((g) => g.gun), ['2026-12-09', '2026-12-12', '2026-12-15'], 'bugünkü bekleyen deneme de sayılır');
});

test('sınav tarihi ayarı kayıtta doğrulanır; adım sayaçları birleşimde korunur', () => {
  const P = (set) => U.parse(JSON.stringify({ v: 3, settings: set, cats: {}, days: {}, exams: [] })).settings.sinav;
  assert.strictEqual(P({ sinav: '2027-01-20' }), '2027-01-20');
  assert.strictEqual(P({ sinav: 'yarın' }), null);
  assert.strictEqual(P({}), null);
  const k = '2026-12-10';
  const a = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, days: { [k]: { n: 6, ok: 3, pu: 1 } } })));
  const b = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, days: { [k]: { n: 5, ok: 3, sp: 1 } } })));
  const m = U.merge(a, b).days[k];
  assert.deepStrictEqual([m.pu, m.sp], [1, 1]);
  const c = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, days: { [k]: { n: 9, ok: 3 } } })));
  const e = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, days: { [k]: { n: 5, ok: 3, pu: 1, puId: 'overlay' } } })));
  assert.deepStrictEqual([U.merge(c, e).days[k].pu, U.merge(c, e).days[k].puId], [1, 'overlay'], 'tür kimliği sayaçla birlikte korunur');
});
