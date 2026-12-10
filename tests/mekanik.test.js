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

test('günün görevi: zamanı gelen tekrarlar önce ve en çok %60, işaretli; tekrarsız ve geçerli', () => {
  fresh();
  const today = U.dayKey();
  ['matrix', 'fold', 'net', 'cipher'].forEach((id) => S.miss(id, U.addDays(today, -2)));
  const plan = S.dailyPlan(new B.RNG(3), 5);
  assert.strictEqual(plan.length, 5);
  assert.strictEqual(new Set(plan.map((p) => p.type)).size, 5);
  const rev = plan.filter((p) => p.tekrar);
  assert.strictEqual(rev.length, 3, '5 soruda en çok 3 tekrar');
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

/* ---------- ikinci kısım: haftalık hedef, keşif bileti, deneme sıklığı, ipucu ---------- */

test('haftalık hedef: hafta pazartesi başlar, boş gün kayıp değildir', () => {
  assert.strictEqual(U.weekStart('2026-12-06'), '2026-11-30', 'pazar → önceki pazartesi');
  assert.strictEqual(U.weekStart('2026-11-30'), '2026-11-30');
  const days = { '2026-11-30': { n: 3 }, '2026-12-02': { n: 5 }, '2026-12-04': { n: 0 }, '2026-12-06': { n: 1 }, '2026-11-29': { n: 9 } };
  assert.strictEqual(U.weekCount(days, '2026-12-06'), 3);
  assert.strictEqual(U.weekCount(days, '2026-12-07'), 0, 'yeni hafta sıfırdan, ceza yok');
  const four = { '2026-11-23': { n: 1 }, '2026-11-24': { n: 1 }, '2026-11-26': { n: 1 }, '2026-11-29': { n: 1 } };
  assert.strictEqual(U.weeksMet(four, 4), 1);
  assert.strictEqual(U.weeksMet(days, 4), 0);
});

test('haftalık rozetler: eski seri rozetleri durur, yenileri haftalık hedefle gelir', () => {
  const d = U.blank();
  d.badges = { seri7: '2026-11-20' };
  ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26'].forEach((k) => { d.days[k] = { n: 2, ok: 1 }; });
  const got = B.Odul.award(d, '2026-11-26');
  assert.ok(got.includes('seri3'), 'bir hafta hedef → Hafta Tamam');
  assert.ok(!got.includes('seri14'));
  assert.strictEqual(d.badges.seri7, '2026-11-20', 'kazanılmış rozet geri alınmaz');
});

test('keşif bileti: her 3 geçilen bölümde 1; kullanılınca düşer; birleştirmede kaybolmaz', () => {
  fresh();
  ['pattern', 'odd'].forEach((k) => S.setStar(k, 1));
  assert.strictEqual(S.biletVar(), 0);
  S.setStar('sym', 2);
  assert.strictEqual(S.biletVar(), 1);
  assert.strictEqual(S.biletKullan('net'), true);
  assert.strictEqual(S.biletVar(), 0);
  assert.strictEqual(S.biletKullan('cubes'), false, 'bilet yokken kullanılamaz');
  assert.strictEqual(B.catOpen(S.data.cats, 'net', S.data.eskiAcik), false, 'bilet bölümü açmaz');
  const a = U.parse(JSON.stringify(S.data)), b = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 9, bilet: { n: 0, ids: [] } })));
  assert.strictEqual(U.merge(b, a).bilet.n, 1);
  assert.deepStrictEqual(U.merge(b, a).bilet.ids, ['net']);
  assert.deepStrictEqual(U.parse(JSON.stringify({ v: 3, cats: {}, days: {}, exams: [] })).bilet, { n: 0, ids: [] });
});

test('deneme sıklığı: ilk 14 gün kapalı, sonra 3 günde bir kısa; veli kapatabilir', () => {
  fresh();
  S.data.days = { '2026-12-01': { n: 3 } };
  let d = S.denemeDurum('2026-12-10');
  assert.strictEqual(d.ok, false);
  assert.strictEqual(d.acilis, '2026-12-15');
  d = S.denemeDurum('2026-12-15');
  assert.deepStrictEqual([d.ok, d.kisa], [true, true]);
  S.data.exams = [{ date: '2026-12-15', n: 20, ok: 15 }];
  d = S.denemeDurum('2026-12-17');
  assert.strictEqual(d.ok, false);
  assert.strictEqual(d.sonraki, '2026-12-18');
  assert.strictEqual(S.denemeDurum('2026-12-18').ok, true);
  assert.strictEqual(U.DENEME_ARA, 3);
  S.data.settings.denemeSinir = false;
  d = S.denemeDurum('2026-12-02');
  assert.deepStrictEqual([d.ok, d.kisa], [true, false]);
  fresh();
  assert.strictEqual(S.denemeDurum('2026-12-06').acilis, '2026-12-20', 'hiç çalışmamış hesapta bugünden 14 gün');
  assert.strictEqual(U.parse(JSON.stringify({ v: 3, settings: { qn: 5 }, cats: {}, days: {}, exams: [] })).settings.denemeSinir, true);
});

test('deneme: bütün bölümler geçildiyse 14 gün beklenmez', () => {
  fresh();
  S.data.days = { '2026-12-06': { n: 100 }, '2026-12-07': { n: 100 } };
  assert.strictEqual(S.denemeDurum('2026-12-09').ok, false);
  B.SEQ.forEach((id) => S.setStar(id, 1));
  assert.strictEqual(S.allPassed(), true);
  assert.deepStrictEqual(S.denemeDurum('2026-12-09'), { ok: true, kisa: true });
});

test('yönlendirme: günün ilk işi Günün Görevi, deneme günü onun yerine kısa deneme; ilk gün ve kapalıyken serbest', () => {
  fresh();
  const T = '2026-12-09';
  assert.strictEqual(S.gunIsi(T), null, 'ilk çalışma günü serbest');
  S.data.days = { [T]: { n: 5 } };
  assert.strictEqual(S.gunIsi(T), null, 'yalnız bugün çalışılmışsa hâlâ ilk gün');
  S.data.days = { '2026-12-08': { n: 5 } };
  assert.strictEqual(S.gunIsi(T), 'gorev');
  S.data.days[T] = { n: 5, daily: true };
  assert.strictEqual(S.gunIsi(T), null, 'görev bitince bölümler açık');
  // bölümler bitti: deneme günü; deneme Günün Görevi'nin yerine geçer
  B.SEQ.forEach((id) => S.setStar(id, 1));
  assert.strictEqual(S.gunIsi(T), 'deneme', 'görev yapılmış olsa da deneme günü');
  S.data.exams = [{ date: T, n: 20, ok: 15 }];
  assert.strictEqual(S.gunIsi(T), null, 'deneme çözülünce o gün başka zorunlu iş yok');
  assert.strictEqual(S.gunIsi('2026-12-10'), 'gorev');
  assert.strictEqual(S.gunIsi('2026-12-11'), 'gorev');
  assert.strictEqual(S.gunIsi('2026-12-12'), 'deneme', '3 gün sonra deneme günü: ısınma beklenmez');
  S.data.days['2026-12-12'] = { n: 5, daily: true };
  assert.strictEqual(S.gunIsi('2026-12-12'), 'deneme', 'Günün Görevi oynansa da günün işi deneme');
  S.data.settings.denemeSinir = false;
  assert.strictEqual(S.gunIsi('2026-12-12'), null, 'deneme sınırı kapalıyken zorunlu deneme yok');
  delete S.data.days['2026-12-12'];
  assert.strictEqual(S.gunIsi('2026-12-12'), 'gorev');
  S.data.settings.yonlendir = false;
  assert.strictEqual(S.gunIsi('2026-12-12'), null, 'veli yönlendirmeyi kapatabilir');
  assert.strictEqual(U.parse(JSON.stringify({ v: 3, settings: { qn: 5 }, cats: {}, days: {}, exams: [] })).settings.yonlendir, true);
});

test('sınav günü: sınava 21 günden çok varken haftada bir, son 21 günde 6 günde bir, son 3 gün deneme yok', () => {
  fresh();
  B.SEQ.forEach((id) => S.setStar(id, 1));   // açılış beklenmesin
  S.data.days = { '2026-11-01': { n: 5 } };
  const T = '2026-12-09';
  S.data.settings.sinav = U.addDays(T, 80);
  assert.strictEqual(S.sinavKalan(T), 80);
  assert.strictEqual(S.denemeAra(T), 7);
  S.data.exams = [{ date: T, n: 20, ok: 15 }];
  let d = S.denemeDurum(U.addDays(T, 3));
  assert.deepStrictEqual([d.ok, d.sonraki], [false, U.addDays(T, 7)], 'G = 80: haftada bir');
  assert.strictEqual(S.denemeDurum(U.addDays(T, 7)).ok, true);
  // G = 40 günü deneme: sonraki bir hafta sonra
  S.data.settings.sinav = U.addDays(T, 40);
  assert.strictEqual(S.denemeDurum(U.addDays(T, 6)).sonraki, U.addDays(T, 7));
  // G = 14: 6 günde bir (2026-12-10; önce 3 günde birdi)
  S.data.settings.sinav = U.addDays(T, 14);
  assert.strictEqual(S.denemeAra(T), 6);
  assert.strictEqual(S.denemeDurum(U.addDays(T, 3)).sonraki, U.addDays(T, 6));
  assert.strictEqual(S.denemeDurum(U.addDays(T, 6)).ok, true);
  // son 21 günde en çok 3 deneme: G = 21, 15, 9; G = 3 ve sonrası yok
  S.data.settings.sinav = U.addDays(T, 21);
  { const es = S.data.exams; S.data.exams = []; let n = 0;
    for (let i = 0; i <= 21; i++) { const g = U.addDays(T, i); if (S.denemeDurum(g).ok) { S.data.exams.push({ date: g, n: 20, ok: 15 }); n++; } }
    assert.strictEqual(n, 3, 'son 21 günde 3 deneme'); S.data.exams = es; }
  // geçiş: G = 24 iken çözülen denemeden sonra aralık son 21 güne girince kısalır
  S.data.settings.sinav = U.addDays(T, 24);
  assert.strictEqual(S.denemeDurum(U.addDays(T, 1)).sonraki, U.addDays(T, 6), 'G = 21 olan gün 6 günlük aralık');
  // G = 3 ve 0: deneme yok, yönlendirme Günün Görevi
  S.data.settings.sinav = U.addDays(T, 3);
  d = S.denemeDurum(T);
  assert.deepStrictEqual([d.ok, d.sonGunler], [false, true]);
  S.data.exams = [];
  assert.strictEqual(S.denemeDurum(T).ok, false, 'hiç deneme çözülmemiş olsa da son 3 gün yok');
  assert.strictEqual(S.gunIsi(T), 'gorev');
  S.data.settings.sinav = T;
  assert.strictEqual(S.sinavKalan(T), 0);
  assert.strictEqual(S.denemeDurum(T).ok, false);
  // G = 5: bugün deneme yapıldıysa sınava kadar başka deneme yok (sonraki yerine sonGunler)
  S.data.settings.sinav = U.addDays(T, 5);
  S.data.exams = [{ date: T, n: 20, ok: 15 }];
  d = S.denemeDurum(U.addDays(T, 1));
  assert.deepStrictEqual([d.ok, d.sonraki, d.sonGunler], [false, undefined, true]);
  // geçmiş ya da girilmemiş tarih: eski kural
  S.data.settings.sinav = U.addDays(T, -2);
  assert.strictEqual(S.denemeAra(T), 3);
  S.data.settings.sinav = null;
  assert.strictEqual(S.sinavKalan(T), null);
  assert.strictEqual(S.denemeAra(T), 3);
  // veli sınırı kapattıysa son günlerde de serbest
  S.data.settings.sinav = U.addDays(T, 1);
  S.data.settings.denemeSinir = false;
  assert.strictEqual(S.denemeDurum(T).ok, true);
});

test('sınav günü: sınav yakınsa 14 günlük açılış beklenmez; ayar kayıtta doğrulanır', () => {
  fresh();
  const T = '2026-12-09';
  S.data.days = { '2026-12-08': { n: 5 } };
  assert.strictEqual(S.denemeDurum(T).ok, false, 'tarih yokken ilk 14 gün kapalı');
  S.data.settings.sinav = U.addDays(T, 40);
  assert.strictEqual(S.denemeDurum(T).ok, false, 'sınav uzaksa açılış beklenir');
  S.data.settings.sinav = U.addDays(T, 18);
  assert.strictEqual(S.denemeDurum(T).ok, true, 'son 21 günde açılış beklenmez');
  const p = (v) => U.parse(JSON.stringify({ v: 3, settings: { sinav: v }, cats: {}, days: {}, exams: [] })).settings.sinav;
  assert.strictEqual(p('2027-01-24'), '2027-01-24');
  [undefined, '', '2027-02-31', '24.01.2027', 20270124, '2027-1-24'].forEach((v) => assert.strictEqual(p(v), null, String(v)));
  assert.strictEqual(U.blank().settings.sinav, null);
  assert.strictEqual(U.gunFark('2027-03-27', '2027-03-29'), 2, 'yaz saati geçişinde de tam gün');
});

test('ipucu: ipucuyla doğru cevap istatistikte doğru, seviye modelinde yarım puan', () => {
  fresh();
  S.recordAnswer('pattern', 2, true, 5000, true);
  const c = S.cat('pattern');
  assert.strictEqual(c.ok, 1);
  assert.deepStrictEqual(c.hist[0].slice(0, 4), [2, 1, 5, 1]);
  const full = B.Seviye.estimate([[2, 1, 5], [2, 1, 5], [2, 1, 5], [2, 1, 5]]).theta;
  const half = B.Seviye.estimate([[2, 1, 5, 1], [2, 1, 5, 1], [2, 1, 5, 1], [2, 1, 5, 1]]).theta;
  assert.ok(half < full, 'ipucuyla doğru tam doğrudan düşük: ' + half + ' < ' + full);
});

test('birleştirme: günün bölüm turu sayacı (günlük hedef) kaybolmaz', () => {
  const k = U.dayKey();
  const a = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, days: { [k]: { n: 6, ok: 3 } } })));
  const b = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, days: { [k]: { n: 5, ok: 3, tur: 1 } } })));
  assert.strictEqual(U.merge(a, b).days[k].tur, 1);
  assert.strictEqual(U.merge(b, a).days[k].tur, 1);
});

test('usta işareti: yıldızı değiştirmez, kayıtta ve iki cihaz birleşiminde korunur', () => {
  const s = fresh();
  s.setStar('matrix', 3);
  assert.strictEqual(s.setUsta('matrix'), true);
  assert.strictEqual(s.setUsta('matrix'), false, 'ikinci kez yeni sayılmaz');
  assert.strictEqual(s.data.cats.matrix.yz, 3);
  const a = JSON.parse(JSON.stringify(s.data)), b = U.blank();
  b.cats.matrix = Object.assign(JSON.parse(JSON.stringify(a.cats.matrix)), { seen: 9 });
  delete b.cats.matrix.usta;
  a.ts = 1; b.ts = 2;
  assert.strictEqual(U.merge(a, b).cats.matrix.usta, 1);
  assert.strictEqual(U.merge(b, a).cats.matrix.usta, 1);
  assert.strictEqual(U.parse(JSON.stringify(a)).cats.matrix.usta, 1);
});

/* ---------- iki cihaz: aynı türde ayrı ayrı çözülen cevaplar kaybolmaz ---------- */
test('birleştirme: iki cihaz aynı türde ayrı çalıştıysa cevaplar toplanır, aynı cevap iki kez sayılmaz', () => {
  const h = (lv, ok, sn, t) => [lv, ok, sn, 0, t];
  const ortak = [h(1, 1, 5, 1000), h(2, 1, 8, 2000), h(2, 0, 9, 3000)];
  const cat = (hist, o) => Object.assign({ stars: [0, 0, 0], yz: 1, seen: hist.length, ok: hist.filter((x) => x[1]).length, ms: hist.reduce((s, x) => s + x[2] * 1000, 0), recent: hist.map((x) => x[1]), skill: 1, hist: hist, base: null }, o);
  const A = ortak.concat([h(3, 1, 20, 5000), h(3, 1, 22, 7000), h(3, 0, 30, 9000)]);   // tablet: 3 yeni cevap
  const Bh = ortak.concat([h(2, 1, 10, 6000), h(3, 0, 25, 8000)]);                      // telefon: 2 yeni cevap
  const a = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, cats: { pattern: cat(A) } })));
  const b = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, cats: { pattern: cat(Bh) } })));
  for (const m of [U.merge(a, b), U.merge(b, a)]) {
    const c = m.cats.pattern;
    assert.strictEqual(c.seen, 8, '3 ortak + 3 + 2');
    assert.strictEqual(c.ok, 5);
    assert.strictEqual(c.ms, 129000);
    assert.deepStrictEqual(c.hist.map((x) => x[4]), [1000, 2000, 3000, 5000, 6000, 7000, 8000, 9000], 'geçmiş zaman sırasında');
    assert.deepStrictEqual(c.recent.slice(-5), [1, 1, 1, 0, 0]);
    assert.ok(c.skill >= 1 && c.skill <= 4);
    assert.deepStrictEqual(U.merge(m, b).cats.pattern, c, 'yeniden birleşince değişmez');
    assert.deepStrictEqual(U.merge(a, m).cats.pattern, c);
  }
  /* damgasız eski cevaplar ortak sayılır: sayaç büyümez */
  const eski = (n) => cat(Array.from({ length: n }, () => [1, 1, 5]));
  const m2 = U.merge(U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, cats: { odd: eski(6) } }))), U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, cats: { odd: eski(4) } }))));
  assert.strictEqual(m2.cats.odd.seen, 6);
  /* temelin geçmişi doluysa (40) ondan eski cevaplar eklenmez; yenileri eklenir */
  const dolu = Array.from({ length: 40 }, (_, i) => h(2, 1, 6, 10000 + i));
  const kucuk = [h(1, 1, 4, 500), h(1, 0, 4, 99999)];
  const m3 = U.merge(U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, cats: { sym: cat(dolu, { seen: 60, ok: 50 }) } }))), U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, cats: { sym: cat(kucuk) } }))));
  assert.strictEqual(m3.cats.sym.seen, 61);
  assert.strictEqual(m3.cats.sym.hist.length, 40);
  assert.strictEqual(m3.cats.sym.hist[39][4], 99999);
});

test('cevap kaydı: geçmişe cevap anı damgası yazılır, ipucu dördüncü sırada kalır', () => {
  fresh();
  S.recordAnswer('pattern', 2, true, 4000, true);
  S.recordAnswer('pattern', 2, false, 4000);
  const hs = S.data.cats.pattern.hist;
  assert.deepStrictEqual(hs.map((x) => x.slice(0, 4)), [[2, 1, 4, 1], [2, 0, 4, 0]]);
  assert.ok(hs.every((x) => x[4] > 1e12));
});
