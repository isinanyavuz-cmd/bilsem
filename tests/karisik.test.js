/* Karışık Usta (2026-12-10): taçtan sonra, başka bir günde kuralları karışık kullanmak. Haftada bir, yolun durak 3'ünde. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const U = B.StoreUtil, S = B.Store;
U.YALNIZ_DENEME = false;   // eski program (Bugünün yolu, Günün Görevi, ek görev): 2026-12-22'de gizlendi, kuralları duruyor; yeni program tests/yalniz-deneme.test.js
const DD = S.denemeDurum;   // deneme sınırı ayarı kalktı (2026-12-20); deneme günü olmayan yolu denemek için günün denemesi taklit edilir
const denemeYok = (yok) => { S.denemeDurum = yok ? () => ({ ok: false, kisa: true, sonGunler: true }) : DD; };
const T = '2026-12-09';   // çarşamba; hafta 2026-12-07 pazartesi başlar

function fresh(tac) {
  S.data = U.blank();
  denemeYok(true);                            // deneme günü kuralı bu testlerde karışmasın
  S.data.days = { '2026-12-08': { n: 5, ok: 5, daily: true } };
  S.data.exams = [{ date: '2026-12-08', n: 20, ok: 15 }];
  B.SEQ.forEach((id) => S.setStar(id, 3));
  B.CATS.forEach((c) => { for (let i = 0; i < 5; i++) S.recordAnswer(c.id, 3, true, 10000); });
  (tac || []).forEach((id) => { S.data.cats[id].usta = 1; });
  S.day(T).daily = true;
  return S;
}
const TAC4 = ['matrix', 'stack', 'balance', 'sym'];
const sec = (gun) => S.yol(gun || T).duraklar[2].secenek.map((s) => s.key);
const keyK = 'karisik::karisik';

test('karışık usta: 2 taçla çıkmıyor, 3 taçla durak 3\'ün başında; en çok üç seçenek', () => {
  fresh(TAC4.slice(0, 2));
  assert.strictEqual(S.karisikAcik(T), false);
  assert.ok(!sec().includes(keyK), sec().join(' '));
  S.data.cats.balance.usta = 1;
  assert.strictEqual(S.karisikAcik(T), true);
  const s = sec();
  assert.strictEqual(s[0], keyK, s.join(' '));
  assert.ok(s.length <= 3, s.join(' '));
  assert.strictEqual(s[s.length - 1], 'bolumler::serbest');
  // Usta listesinde olmayan (bekletilen) türün tacı sayılmaz
  fresh(['matrix', 'stack', 'memory']);
  assert.strictEqual(S.karisikAcik(T), false);
});

test('karışık usta: seçenekler üçü aşınca "başka bir Usta turu"nun yerini alır', () => {
  fresh(TAC4.slice(0, 3));
  const once = (() => { S.data.cats.matrix.usta = 0; S.data.cats.stack.usta = 0; const x = sec(); S.data.cats.matrix.usta = 1; S.data.cats.stack.usta = 1; return x; })();
  assert.strictEqual(once.length, 3, once.join(' '));
  assert.ok(once.some((k) => /^usta:/.test(k)), once.join(' '));
  const s = sec();
  assert.deepStrictEqual(s, [keyK].concat(once.filter((k) => !/^usta:/.test(k))));
});

test('karışık usta: bölümler bitmemişse ve deneme gününde yok', () => {
  fresh(TAC4);
  S.data.cats[B.SEQ[B.SEQ.length - 1]].yz = 0;
  assert.strictEqual(S.karisikAcik(T), false);
  assert.ok(!sec().includes(keyK));
  fresh(TAC4);
  denemeYok(false);
  S.data.days = { '2026-11-20': { n: 5 }, '2026-12-08': { n: 5, daily: true } };
  S.data.exams = [{ date: '2026-12-05', n: 20, ok: 15 }];
  assert.strictEqual(S.gunIsi(T), 'deneme');
  assert.strictEqual(S.karisikAcik(T), false);
  assert.deepStrictEqual(S.yol(T).duraklar.map((d) => d.id), ['is']);
  S.addExam({ date: T, n: 20, ok: 15 });   // deneme bugün çözüldü: yine yok
  assert.strictEqual(S.karisikAcik(T), false);
});

test('karışık usta: tur 5 soru, 4 Usta (taçlı, ayrı türler) + 1 Zor, soru tekrarı yok', () => {
  fresh(TAC4.concat(['code', 'path']));
  const tac = S.karisikTac();
  for (let seed = 1; seed <= 40; seed++) {
    const rng = new B.RNG(seed), plan = S.karisikPlan(rng), round = B.makeRound(plan, rng);
    assert.strictEqual(plan.length, 5);
    assert.strictEqual(round.length, 5, 'seed ' + seed);
    const usta = round.filter((q) => q.usta), zor = round.filter((q) => !q.usta);
    assert.strictEqual(usta.length, 4);
    assert.strictEqual(zor.length, 1);
    assert.strictEqual(zor[0].level, B.TOP);
    assert.ok(usta.every((q) => tac.includes(q.type)), usta.map((q) => q.type).join());
    assert.strictEqual(new Set(usta.map((q) => q.type)).size, 4, 'dört ayrı tür');
    assert.ok(!usta.some((q) => q.type === zor[0].type), 'Zor sorusu seçilen Usta türlerinden değil');
    assert.strictEqual(new Set(round.map(B.qKey)).size, 5, 'soru tekrarı yok');
  }
});

test('karışık usta: 3 taçla tür tekrar eder, soru tekrar etmez; Zor sorusu en zayıf türden', () => {
  fresh(TAC4.slice(0, 3));
  for (let i = 0; i < 8; i++) S.recordAnswer('equiv', 3, false, 30000);
  for (let seed = 1; seed <= 40; seed++) {
    const rng = new B.RNG(seed), round = B.makeRound(S.karisikPlan(rng), rng);
    const usta = round.filter((q) => q.usta);
    assert.strictEqual(usta.length, 4, 'seed ' + seed);
    assert.strictEqual(new Set(usta.map((q) => q.type)).size, 3);
    assert.strictEqual(new Set(round.map(B.qKey)).size, round.length, 'aynı soru iki kez yok');
    assert.deepStrictEqual(round.filter((q) => !q.usta).map((q) => [q.type, q.level]), [['equiv', 3]]);
  }
});

test('karışık usta: en uzun süredir Usta sorusu görülmeyen taçlı türler önce', () => {
  fresh(TAC4.concat(['code']));
  const now = Date.now();
  // code'a en yeni Usta cevabı: beş taçlı türden dördü seçilirken dışarıda kalan o olur
  ['matrix', 'stack', 'balance', 'sym'].forEach((id, i) => S.data.cats[id].hist.push([B.USTA_LV, 1, 10, 0, now - (10 - i) * 864e5]));
  S.data.cats.code.hist.push([B.USTA_LV, 1, 10, 0, now]);
  assert.ok(S.ustaSon('code') > S.ustaSon('matrix'));
  for (let seed = 1; seed <= 10; seed++) {
    const tur = S.karisikPlan(new B.RNG(seed)).filter((p) => p.usta).map((p) => p.type).sort();
    assert.deepStrictEqual(tur, ['balance', 'matrix', 'stack', 'sym']);
  }
  // hiç Usta cevabı olmayan taçlı tür (geçmişten düşmüş) en önce gelir
  S.data.cats.path.usta = 1;
  for (let seed = 1; seed <= 10; seed++) assert.ok(S.karisikPlan(new B.RNG(seed)).some((p) => p.usta && p.type === 'path'));
});

test('karışık usta: hafta içinde oynanınca yoldan kalkar, ertesi hafta geri gelir; durak 2 değişmez', () => {
  fresh(TAC4);
  const k2 = S.yol(T).duraklar[1].is.key;
  assert.strictEqual(S.yolTur(k2.split(':')[0], k2.split(':')[1], { key: k2, y2: false }, T), 2);
  assert.strictEqual(S.yol(T).sira, 2);
  assert.strictEqual(sec()[0], keyK);
  // turu oyna: cevaplar kayda (Usta 4., Zor 3. kademe), hafta işareti, durak 3 biter
  const plan = S.karisikPlan(new B.RNG(7));
  plan.forEach((p) => S.recordAnswer(p.type, p.usta ? B.USTA_LV : p.level, true, 20000));
  S.karisikBitti(T);
  assert.strictEqual(S.yolTur('karisik', '', { key: k2, y2: true }, T), 3);
  S.day(T).sure = U.GUN_DK * 60;   // zorunlu günlük süre doldu
  const y = S.yol(T);
  assert.strictEqual(y.duraklar[1].is.key, k2, 'durak 2 aynı gün değişmez');
  assert.deepStrictEqual([y.bitti, S.data.days[T].y3], [true, 'karisik:']);
  assert.ok(!sec().includes(keyK));
  // aynı haftanın öbür günleri (pazar dahil) önerilmez; ertesi pazartesi geri gelir
  assert.strictEqual(S.karisikAcik('2026-12-07'), false);
  assert.strictEqual(S.karisikAcik('2026-12-13'), false);
  assert.ok(!sec('2026-12-12').includes(keyK));
  assert.strictEqual(S.karisikAcik('2026-12-14'), true);
  assert.strictEqual(sec('2026-12-14')[0], keyK);
  // durak 2 kuralı Karışık Usta'dan etkilenmez
  const ertesi = S.yol('2026-12-14').duraklar[1].is.key;
  S.data.days[T].ku = 0;
  assert.strictEqual(S.yol('2026-12-14').duraklar[1].is.key, ertesi);
});

test('karışık usta: yıldız, taç ve rozet değişmez; Usta 4., Zor 3. kademe yazılır', () => {
  fresh(TAC4);
  const yildiz = S.totalStars(), tac = S.karisikTac().slice(), yz = JSON.stringify(B.SEQ.map((id) => S.data.cats[id].yz)), rozet = JSON.stringify(S.data.badges);
  const plan = S.karisikPlan(new B.RNG(3));
  plan.forEach((p, i) => S.recordAnswer(p.type, p.usta ? B.USTA_LV : p.level, i % 2 === 0, 20000));
  S.karisikBitti(T);
  assert.strictEqual(S.totalStars(), yildiz);
  assert.deepStrictEqual(S.karisikTac(), tac);
  assert.strictEqual(JSON.stringify(B.SEQ.map((id) => S.data.cats[id].yz)), yz);
  assert.strictEqual(JSON.stringify(S.data.badges), rozet);
  plan.forEach((p) => {
    const h = S.data.cats[p.type].hist;
    assert.ok(h.some((x) => x[0] === (p.usta ? 4 : 3) && x[4] > 0), p.type);
  });
  // kayıt okununca (dropTop) Usta cevabı 4. kademede kalır
  const d = U.parse(JSON.stringify(S.data));
  const u = plan.find((p) => p.usta);
  assert.strictEqual(d.cats[u.type].hist[d.cats[u.type].hist.length - 1][0], 4);
});

test('karışık usta: iki cihaz birleşmesinde hafta işareti korunur', () => {
  fresh(TAC4);
  S.karisikBitti(T);
  const a = U.parse(JSON.stringify(S.data));
  const b = U.parse(JSON.stringify(Object.assign(JSON.parse(JSON.stringify(S.data)), { ts: (S.data.ts || 0) + 5 })));
  delete b.days[T].ku; b.days[T].n = 999;   // öbür cihaz daha çok çözmüş ama Karışık Usta'yı görmemiş
  for (const m of [U.merge(a, b), U.merge(b, a)]) {
    assert.strictEqual(m.days[T].ku, 1);
    S.data = m;
    assert.strictEqual(S.karisikHafta(T), true);
    assert.strictEqual(S.karisikAcik(T), false);
  }
  // yalnız bir cihazda olan gün de taşınır
  const c = U.parse(JSON.stringify(a)); c.days = { '2026-12-10': { n: 5, ok: 5, ku: 1 } };
  const d = U.parse(JSON.stringify(a)); delete d.days[T].ku;
  S.data = U.merge(d, c);
  assert.strictEqual(S.karisikHafta(T), true);
});
