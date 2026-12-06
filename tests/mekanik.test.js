/* Oyun mekaniği (2026-12-06): planlı tekrar (1-3-7 gün), uyarlanır tur, çözümlü örnek kaydı, günlük süre.
   Bölüm kilidi, 5 soruluk tur ve 5'te 3 geçme kuralı değişmez. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const U = B.StoreUtil, S = B.Store;
const T0 = '2026-12-01';

function fresh() { S.data = U.blank(); return S; }

test('uyarlanır tur: son başarıya göre 2-2-1 / 1-2-2 / 1-1-3, kademe düşmez, her kademe var', () => {
  const lv = (n, r) => B.practiceSpecs('pattern', n, r).map((s) => s.level).join('');
  assert.strictEqual(lv(5), '12233', 'geçmiş verilmezse bugünkü dağılım');
  assert.strictEqual(lv(5, [1, 0, 1]), '12233', '5 cevaptan azsa dağılım değişmez');
  assert.strictEqual(lv(5, [0, 0, 1, 1, 0]), '11223', '%60 altı: 2 Kolay 2 Orta 1 Zor');
  assert.strictEqual(lv(5, [1, 1, 1, 0, 1, 1, 0, 1, 1, 0]), '12233', '%70: 1-2-2');
  assert.strictEqual(lv(5, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]), '12333', '%85 üstü: 1 Kolay 1 Orta 3 Zor');
  assert.strictEqual(B.mixFor([0, 0, 0, 0, 0].concat([1, 1, 1, 1, 1, 1, 1, 1, 1, 1])), 'zor', 'yalnız son 10 cevaba bakılır');
  for (const n of B.ROUND_CHOICES) for (const r of [[], [0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1]]) {
    const l = B.practiceSpecs('pattern', n, r).map((s) => s.level);
    assert.strictEqual(l.length, n);
    assert.ok(l.every((x, i) => !i || x >= l[i - 1]), 'kademe düşmemeli');
    B.LEVELS.forEach((k) => assert.ok(l.includes(k), n + ' soruda ' + k + '. kademe yok'));
  }
});

test('geçme kuralı aynı: 5 soruda 3 doğru 1 yıldız', () => {
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5].map((k) => U.starsFor(k, 5)), [0, 0, 0, 1, 2, 3]);
});

test('planlı tekrar: yanlış 1, 3 ve 7 gün sonra döner; üç doğru tekrarla biter', () => {
  fresh();
  S.miss('matrix', T0);
  assert.deepStrictEqual(S.dueReviews(T0), [], 'aynı gün gelmez');
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 1)), ['matrix']);
  S.reviewAnswer('matrix', true, U.addDays(T0, 1));
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 2)), []);
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 3)), ['matrix']);
  S.reviewAnswer('matrix', true, U.addDays(T0, 3));
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 6)), []);
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 7)), ['matrix']);
  S.reviewAnswer('matrix', true, U.addDays(T0, 7));
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 30)), [], 'üçüncü doğru tekrardan sonra biter');
  assert.deepStrictEqual(S.pendingReviews(), []);
});

test('planlı tekrar: tekrarda yanlış olursa sayaç o günden baştan başlar', () => {
  fresh();
  S.miss('fold', T0);
  S.reviewAnswer('fold', true, U.addDays(T0, 1));
  S.reviewAnswer('fold', false, U.addDays(T0, 3));
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 3)), []);
  assert.deepStrictEqual(S.dueReviews(U.addDays(T0, 4)), ['fold']);
});

test('günün görevi: zamanı gelen tekrarlar önce ve en çok %40, işaretli; tekrarsız ve geçerli', () => {
  fresh();
  const today = U.dayKey();
  ['matrix', 'fold', 'net', 'cipher'].forEach((id) => S.miss(id, U.addDays(today, -2)));
  const plan = S.dailyPlan(new B.RNG(3), 5);
  assert.strictEqual(plan.length, 5);
  assert.strictEqual(new Set(plan.map((p) => p.type)).size, 5);
  const rev = plan.filter((p) => p.tekrar);
  assert.strictEqual(rev.length, 2, '5 soruda en çok 2 tekrar');
  rev.forEach((p) => assert.ok(['matrix', 'fold', 'net', 'cipher'].includes(p.type)));
  fresh();
  assert.strictEqual(S.dailyPlan(new B.RNG(3), 5).filter((p) => p.tekrar).length, 0, 'tekrar yoksa işaret de yok');
});

test('tekrar soruları turda işaretlenebilir: makeRound türleri korur', () => {
  fresh();
  S.miss('odd', U.addDays(U.dayKey(), -1));
  const plan = S.dailyPlan(new B.RNG(9), 5), qs = B.makeRound(plan, new B.RNG(9));
  assert.ok(qs.some((q) => q.type === 'odd'));
});

test('kayıt: tekrar ve çözümlü örnek alanları eski kayıtta boş başlar, bozuk girdiler atılır, ilerleme korunur', () => {
  const old = { v: 3, settings: { sound: true, qn: 5 }, cats: { pattern: { stars: [0, 0, 0], yz: 2, seen: 12, ok: 9, ms: 1000, recent: [1, 1, 0], skill: 2 } }, days: {}, exams: [], sira: 1 };
  const d = U.parse(JSON.stringify(old));
  assert.deepStrictEqual(d.tekrar, {});
  assert.deepStrictEqual(d.tanit, {});
  assert.strictEqual(d.cats.pattern.yz, 2);
  const bad = U.parse(JSON.stringify(Object.assign({}, old, { tekrar: { pattern: { from: '2026-12-01', step: 1, at: 5 }, yok: { from: '2026-12-01' }, odd: { from: 'x' }, sym: { from: '2026-12-01', step: 9 } }, tanit: { pattern: 1, yok: 1 } })));
  assert.deepStrictEqual(Object.keys(bad.tekrar).sort(), ['pattern', 'sym']);
  assert.strictEqual(bad.tekrar.sym.step, 3, 'adım en çok 3 (bitti)');
  assert.deepStrictEqual(bad.tanit, { pattern: 1 });
});

test('birleştirme: tekrar kaydında en yeni değişiklik kazanır, biten tekrar geri gelmez; çözümlü örnekler birleşir', () => {
  const a = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, tekrar: { matrix: { from: T0, step: 3, at: 200 }, fold: { from: T0, step: 0, at: 50 } }, tanit: { matrix: 1 } })));
  const b = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, tekrar: { matrix: { from: T0, step: 0, at: 100 }, net: { from: T0, step: 1, at: 60 } }, tanit: { net: 1 } })));
  for (const m of [U.merge(a, b), U.merge(b, a)]) {
    assert.strictEqual(m.tekrar.matrix.step, 3);
    assert.strictEqual(m.tekrar.fold.step, 0);
    assert.strictEqual(m.tekrar.net.step, 1);
    assert.deepStrictEqual(Object.keys(m.tanit).sort(), ['matrix', 'net']);
  }
});

test('çözümlü örnek: yalnız hiç çözülmemiş ve örneği gösterilmemiş türde', () => {
  fresh();
  assert.strictEqual(S.needsIntro('pattern'), true);
  S.introSeen('pattern');
  assert.strictEqual(S.needsIntro('pattern'), false);
  S.recordAnswer('odd', 1, true, 3000);
  assert.strictEqual(S.needsIntro('odd'), false, 'eski hesapta çözülmüş türde örnek çıkmaz');
});

test('günlük süre: tur başına en çok 30 dk eklenir, cihazlar birleşince büyüğü kalır', () => {
  fresh();
  S.addTime(600);
  S.addTime(99999);
  assert.strictEqual(S.todayTime(), 600 + 1800);
  const k = U.dayKey();
  const a = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, days: { [k]: { n: 5, ok: 3, sure: 300 } } })));
  const b = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, days: { [k]: { n: 3, ok: 3, sure: 900 } } })));
  assert.strictEqual(U.merge(a, b).days[k].sure, 900);
});
