/* Günün Görevi (rapor M-03): kesirli kademe ve uzun süredir görülmeyen türe ayrılan yer.
   2026-12-10: doğru yapılan türe 7 ve 14 gün sonra dönüş ("Hatırlayalım", Store.dueVade / gecikmeCevap). */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const S = B.Store, U = B.StoreUtil;
const DAY = 86400000;

function withNow(t, fn) {
  const real = Date.now;
  Date.now = () => t;
  try { return fn(); } finally { Date.now = real; }
}

test('günün görevi: kademe θ\'nın kesirli kısmı kadar olasılıkla bir üst kademe', () => {
  S.data = U.blank();
  S.cat('matrix').skill = 2.7;
  S.cat('odd').skill = 3.6;
  S.cat('net').skill = 1.2;
  const rng = new B.RNG(4), say = (id) => { const c = [0, 0, 0, 0]; for (let i = 0; i < 2000; i++) c[S.gorevKademe(id, rng)]++; return c; };
  const m = say('matrix');
  assert.strictEqual(m[1], 0);
  assert.ok(Math.abs(m[3] / 2000 - 0.7) < 0.04, 'θ 2,7: Zor payı ' + m[3] / 2000);
  assert.deepStrictEqual(say('odd'), [0, 0, 0, 2000], 'θ 3\'ün üstündeyse hep Zor');
  const n = say('net');
  assert.ok(Math.abs(n[2] / 2000 - 0.2) < 0.04 && n[3] === 0, 'θ 1,2: Orta payı ' + n[2] / 2000);
  assert.strictEqual(S.gorevKademe('path', rng), 1, 'hiç çözülmemiş tür Kolay');
});

test('günün görevi: tek yanlış çocuğu Orta\'ya kilitlemez (θ 2,75 iken soruların çoğu Zor)', () => {
  S.data = U.blank();
  [[1, 1], [2, 1], [2, 1], [3, 1], [3, 0]].forEach(([L, ok]) => S.recordAnswer('fold', L, !!ok, 15000));
  const th = S.cat('fold').skill;
  assert.ok(th > 2.5 && th < 3, 'ilk tur 5\'te 4: θ ' + th);
  assert.strictEqual(S.workLevel('fold'), 2, 'eski kural: hep Orta');
  const rng = new B.RNG(11);
  let zor = 0;
  for (let i = 0; i < 1000; i++) if (S.gorevKademe('fold', rng) === 3) zor++;
  assert.ok(zor > 550, 'yeni kural: 1000 soruda ' + zor + ' Zor');
});

test('günün görevi: bir yer en uzun süredir görülmeyen türe ayrılır, 7 günden eskiyse işaretli', () => {
  const T = Date.UTC(2026, 11, 20, 12);
  S.data = U.blank();
  withNow(T - 2 * DAY, () => B.CATS.forEach((c) => S.recordAnswer(c.id, 2, true, 10000)));
  // ipuçlu doğru: son yardımsız doğru (T - 2) değişmez, vade gelmez; yer eski kuralla (en uzun süredir görülmeyen) dolar
  withNow(T - 20 * DAY, () => S.recordAnswer('sudoku', 2, true, 10000, true));
  S.cat('sudoku').hist = S.cat('sudoku').hist.slice(-1);
  const plan = withNow(T, () => S.dailyPlan(new B.RNG(3), 5));
  assert.strictEqual(plan.length, 5);
  assert.strictEqual(new Set(plan.map((p) => p.type)).size, 5);
  const u = plan.filter((p) => p.uzun);
  assert.deepStrictEqual(u.map((p) => p.type), ['sudoku']);
  // 7 günden yeni: yer yine ayrılır ama etiket yok
  S.cat('sudoku').hist[0][4] = T - 3 * DAY;
  const p2 = withNow(T, () => S.dailyPlan(new B.RNG(3), 5));
  assert.ok(p2.some((p) => p.type === 'sudoku'), 'en eski görülen tür planda');
  assert.ok(!p2.some((p) => p.uzun));
  // tekrar soruları önce gelir; 3 tekrar + 1 uzun süredir görülmeyen + 1 ağırlıklı
  ['matrix', 'fold', 'net', 'cipher'].forEach((id) => S.miss(id, U.addDays(U.dayKey(), -2)));   // planlı tekrar gerçek takvimle işler
  S.cat('sudoku').hist[0][4] = T - 30 * DAY;
  const p3 = withNow(T, () => S.dailyPlan(new B.RNG(5), 5));
  assert.strictEqual(p3.filter((p) => p.tekrar).length, 3);
  assert.strictEqual(p3.filter((p) => p.uzun).length, 1);
  assert.strictEqual(p3.length, 5);
});

test('günün görevi: hiç çözülmemiş tür "uzun süredir görülmeyen" sayılmaz; kısa görevde yer ayrılmaz', () => {
  S.data = U.blank();
  const plan = S.dailyPlan(new B.RNG(1), 5);
  assert.ok(!plan.some((p) => p.uzun));
  S.recordAnswer('pattern', 1, true, 5000);
  S.cat('pattern').hist[0][4] = 1;
  assert.ok(S.dailyPlan(new B.RNG(1), 5).some((p) => p.type === 'pattern' && p.uzun), 'tek çözülen tür');
  assert.ok(!S.dailyPlan(new B.RNG(1), 3).some((p) => p.uzun), '5\'ten kısa görevde ayrılmaz');
});

test('günün görevi: 40 gün boyunca hiçbir tür 16 günden uzun görülmeden kalmaz, Zor\'da %89 yapan çocukta sorular çoğunlukla Zor', () => {
  const T0 = Date.UTC(2026, 11, 10, 12);
  let worst = 0, zor = 0, tot = 0;
  for (let run = 1; run <= 6; run++) {
    S.data = U.blank();
    let s = run * 7;
    const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    const rng = new B.RNG(run), last = {};
    withNow(T0 - DAY, () => B.CATS.forEach((c) => { last[c.id] = 0; [1, 2, 2, 3, 3, 3, 3].forEach((L) => S.recordAnswer(c.id, L, r() < 0.9, 20000)); }));
    for (let d = 1; d <= 40; d++) {
      withNow(T0 + d * DAY, () => S.dailyPlan(rng, 5).forEach((p) => {
        tot++; if (p.level === 3) zor++;
        S.recordAnswer(p.type, p.level, r() < 0.89, 20000);
        last[p.type] = d;
      }));
      B.CATS.forEach((c) => { worst = Math.max(worst, d - last[c.id]); });
    }
  }
  assert.ok(worst <= 16, 'en uzun görülmeme ' + worst + ' gün');
  assert.ok(zor / tot >= 0.7, 'Zor payı ' + (zor / tot).toFixed(2));
});

/* ---------- doğru yapılan türe 7 ve 14 gün sonra dönüş (2026-12-10) ---------- */
const T = Date.UTC(2026, 11, 20, 12), gun = (t) => U.dayKey(new Date(t));
/* Bütün türler T - 2'de yardımsız doğru; seçilen türler istenen gün önce yardımsız doğru (tek cevap) */
function kur(eski) {
  S.data = U.blank();
  withNow(T - 2 * DAY, () => B.CATS.forEach((c) => { if (!(c.id in eski)) S.recordAnswer(c.id, 2, true, 10000); }));
  Object.keys(eski).forEach((id) => withNow(T - eski[id] * DAY, () => S.recordAnswer(id, 2, true, 10000)));
}

test('dönüş: son yardımsız doğrusu 7 gün önce olan tür ayrılmış yere girer ve "Hatırlayalım" işaretli; 6 gün önceyse girmez', () => {
  kur({ sudoku: 7 });
  const plan = withNow(T, () => S.dailyPlan(new B.RNG(3), 5));
  assert.strictEqual(plan.length, 5);
  assert.strictEqual(new Set(plan.map((p) => p.type)).size, 5, 'türler farklı');
  assert.deepStrictEqual(plan.filter((p) => p.gecikme).map((p) => p.type), ['sudoku']);
  assert.ok(!plan.some((p) => p.uzun), 'vadesi gelen varken "Uzun zaman oldu" yok');
  kur({ sudoku: 6 });
  const p2 = withNow(T, () => S.dailyPlan(new B.RNG(3), 5));
  assert.ok(!p2.some((p) => p.gecikme), '6 gün: vade yok');
  assert.ok(p2.some((p) => p.type === 'sudoku' && !p.uzun), 'eski kural: en uzun süredir görülmeyen, 7 günden yeni, etiketsiz');
});

test('dönüş: bir Günün Görevi\'nde en çok bir gecikmeli soru; tekrar zamanı gelen tür o yere girmez', () => {
  kur({ sudoku: 9, path: 8, cipher: 12, matrix: 10 });
  [5, 10].forEach((n) => {
    const plan = withNow(T, () => S.dailyPlan(new B.RNG(4), n));
    assert.strictEqual(plan.filter((p) => p.gecikme).length, 1, n + ' soruda');
    assert.strictEqual(new Set(plan.map((p) => p.type)).size, n);
  });
  assert.deepStrictEqual(withNow(T, () => S.dueVade()), ['cipher', 'matrix', 'sudoku', 'path'], 'en uzun süredir görülmeyen önce');
  S.miss('cipher', U.addDays(U.dayKey(), -1));   // planlı tekrar gerçek takvimle işler
  const p = withNow(T, () => S.dailyPlan(new B.RNG(4), 5));
  assert.ok(p.some((x) => x.type === 'cipher' && x.tekrar && !x.gecikme));
  assert.deepStrictEqual(p.filter((x) => x.gecikme).map((x) => x.type), ['matrix']);
  assert.ok(p.filter((x) => x.tekrar).length <= 3);
  assert.ok(!withNow(T, () => S.dailyPlan(new B.RNG(4), 3)).some((x) => x.gecikme), '5\'ten kısa görevde yer ayrılmaz');
});

test('dönüş: gecikmeli soru yardımsız doğruysa ara 14 (13. gün vade yok, 14. gün var); yanlış ya da ipuçluysa 7', () => {
  kur({ sudoku: 7 });
  assert.deepStrictEqual(S.vade('sudoku'), { gun: gun(T - 7 * DAY), ara: 7, due: gun(T) });
  withNow(T, () => { S.recordAnswer('sudoku', 2, true, 9000); S.gecikmeCevap('sudoku', true); });
  assert.deepStrictEqual(S.vade('sudoku'), { gun: gun(T), ara: 14, due: gun(T + 14 * DAY) });
  assert.ok(S.dueVade(gun(T + 13 * DAY)).indexOf('sudoku') < 0, '13. gün vade yok');
  assert.ok(S.dueVade(gun(T + 14 * DAY)).indexOf('sudoku') >= 0, '14. gün vade var');
  // 14 gün sonra gelen gecikmeli soru da yardımsız doğruysa ara 14 kalır
  withNow(T + 14 * DAY, () => { S.recordAnswer('sudoku', 2, true, 9000); S.gecikmeCevap('sudoku', true); });
  assert.strictEqual(S.vade('sudoku').ara, 14);
  // yanlış: ara 7'ye döner, son yardımsız doğru günü değişmez (vade geçmişte kalır, tür yine vadeli)
  withNow(T + 28 * DAY, () => { S.recordAnswer('sudoku', 2, false, 9000); S.gecikmeCevap('sudoku', false); });
  assert.deepStrictEqual(S.vade('sudoku'), { gun: gun(T + 14 * DAY), ara: 7, due: gun(T + 21 * DAY) });
  // sonra yeniden yardımsız doğru (ara 14), ardından ipuçlu doğru: yardımsız sayılmaz, ara 7
  withNow(T + 29 * DAY, () => { S.recordAnswer('sudoku', 2, true, 9000); S.gecikmeCevap('sudoku', true); });
  assert.strictEqual(S.vade('sudoku').ara, 14);
  withNow(T + 43 * DAY, () => { S.recordAnswer('sudoku', 2, true, 9000, true); S.gecikmeCevap('sudoku', false); });
  assert.deepStrictEqual(S.vade('sudoku'), { gun: gun(T + 29 * DAY), ara: 7, due: gun(T + 36 * DAY) });
  // bölüm turu, Usta, deneme fark etmez: her yardımsız doğru günü günceller, arayı değiştirmez
  withNow(T + 44 * DAY, () => S.recordAnswer('sudoku', 4, true, 9000));
  assert.deepStrictEqual(S.vade('sudoku'), { gun: gun(T + 44 * DAY), ara: 7, due: gun(T + 51 * DAY) });
});

test('dönüş: eski kayıtta son yardımsız doğru geçmişten türetilir; damgasız geçmişte vade yok', () => {
  const h = (ok, hint, gunOnce) => [2, ok, 10, hint, T - gunOnce * DAY];
  S.data = U.parse({ v: 3, cats: { sudoku: { seen: 3, ok: 2, ms: 30000, recent: [1, 0, 1], skill: 2, stars: [1, 0, 0], yz: 1, hist: [h(1, 0, 9), h(0, 0, 3), h(1, 1, 2)] } } });
  assert.ok(!('ydg' in S.data.cats.sudoku), 'alan yazılmadan okunur');
  assert.deepStrictEqual(S.vade('sudoku'), { gun: gun(T - 9 * DAY), ara: 7, due: gun(T - 2 * DAY) }, 'ipuçlu doğru ve yanlış sayılmaz');
  const plan = withNow(T, () => S.dailyPlan(new B.RNG(2), 5));
  assert.deepStrictEqual(plan.filter((p) => p.gecikme).map((p) => p.type), ['sudoku']);
  // damgasız (h[4] yok) eski geçmiş: vade yok, yer eski kurala kalır ("Uzun zaman oldu")
  S.data = U.parse({ v: 3, cats: { sudoku: { seen: 5, ok: 5, ms: 50000, recent: [1, 1, 1, 1, 1], skill: 2, stars: [1, 0, 0], yz: 1, hist: [[2, 1, 10], [2, 1, 9]] } } });
  assert.strictEqual(S.vade('sudoku'), null);
  const p2 = withNow(T, () => S.dailyPlan(new B.RNG(2), 5));
  assert.ok(!p2.some((p) => p.gecikme));
  assert.ok(p2.some((p) => p.type === 'sudoku' && p.uzun));
  // bozuk alanlar atılır
  const d = U.parse({ v: 3, cats: { sudoku: { seen: 1, ok: 1, ms: 1000, recent: [1], skill: 1, stars: [0, 0, 0], ydg: '2026-02-31', ara: 30 } } });
  assert.ok(!('ydg' in d.cats.sudoku) && !('ara' in d.cats.sudoku));
});

test('dönüş: gün sayaçları (gn, gok) gecikmeli soruda artar', () => {
  kur({ sudoku: 7, path: 8 });
  const k = '2026-12-20';
  S.gecikmeCevap('sudoku', true, k);
  S.gecikmeCevap('path', false, k);
  assert.strictEqual(S.data.days[k].gn, 2);
  assert.strictEqual(S.data.days[k].gok, 1);
  assert.strictEqual(S.vade('path').ara, 7);
});

test('dönüş: iki cihaz birleşirken son günü yeni olan kazanır, gün sayaçlarında büyük olan', () => {
  const cat = (ydg, ara) => Object.assign({ seen: 4, ok: 4, ms: 4000, recent: [1, 1, 1, 1], skill: 2, stars: [1, 0, 0], yz: 1 }, ydg ? { ydg: ydg } : {}, ara ? { ara: ara } : {});
  const kayit = (cats, days, ts) => U.parse({ v: 3, cats: cats, days: days, ts: ts });
  const a = kayit({ sudoku: cat('2026-12-10', 14), path: cat('2026-12-01', 7), net: cat('2026-12-05', 7) }, { '2026-12-10': { n: 5, ok: 4, gn: 1, gok: 1 } }, 2);
  const b = kayit({ sudoku: Object.assign(cat('2026-12-15', 7), { seen: 2 }), path: cat('2026-12-01', 14), net: cat(null, null) }, { '2026-12-10': { n: 3, ok: 3, gn: 2, gok: 0 } }, 1);
  [U.merge(a, b), U.merge(b, a)].forEach((m) => {
    assert.strictEqual(m.cats.sudoku.ydg, '2026-12-15');
    assert.strictEqual(m.cats.sudoku.ara, 7, 'son günü yeni olanın arası');
    assert.strictEqual(m.cats.sudoku.seen, 4, 'temel kayıt yine çok soru çözülen');
    assert.strictEqual(m.cats.path.ara, 14, 'aynı gün: büyük ara');
    assert.strictEqual(m.cats.net.ydg, '2026-12-05', 'yalnız bir tarafta olan gün kalır');
    assert.strictEqual(m.days['2026-12-10'].gn, 2);
    assert.strictEqual(m.days['2026-12-10'].gok, 1);
  });
});

test('dönüş: aynı gün yeniden açınca aynı plan, plan kurmak kaydı değiştirmez', () => {
  kur({ sudoku: 9, path: 8, cipher: 12 });
  const once = JSON.stringify(S.data);
  const p1 = withNow(T, () => S.dailyPlan(new B.RNG(6), 5)), p2 = withNow(T + 3600000, () => S.dailyPlan(new B.RNG(6), 5));
  assert.deepStrictEqual(p1, p2);
  assert.strictEqual(JSON.stringify(S.data), once);
  [1, 2, 3, 7, 8].forEach((seed) => assert.deepStrictEqual(withNow(T, () => S.dailyPlan(new B.RNG(seed), 5)).filter((p) => p.gecikme).map((p) => p.type), ['cipher'], 'gecikmeli tür tohumdan bağımsız'));
});
