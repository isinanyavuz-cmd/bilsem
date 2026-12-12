/* Günün Görevi (rapor M-03): kesirli kademe ve uzun süredir görülmeyen türe ayrılan yer. */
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
  withNow(T - 20 * DAY, () => S.recordAnswer('sudoku', 2, true, 10000));
  S.cat('sudoku').hist = S.cat('sudoku').hist.slice(-1);
  const plan = withNow(T, () => S.dailyPlan(new B.RNG(3), 5));
  assert.strictEqual(plan.length, 5);
  assert.strictEqual(new Set(plan.map((p) => p.type)).size, 5);
  // sudoku 20 gün önce doğru yapılmıştı: yer doğruya dönüşe gider ("Hatırlayalım")
  assert.deepStrictEqual(plan.filter((p) => p.donus).map((p) => p.type), ['sudoku']);
  assert.ok(!plan.some((p) => p.uzun), 'dönüş varken ayrıca uzun yer yok');
  // son cevabı yanlışsa (dönüş adayı değil) yer en uzun süredir görülmeyene ayrılır
  S.cat('sudoku').hist[0][1] = 0;
  const u = withNow(T, () => S.dailyPlan(new B.RNG(3), 5)).filter((p) => p.uzun);
  assert.deepStrictEqual(u.map((p) => p.type), ['sudoku']);
  S.cat('sudoku').hist[0][1] = 1;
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
  assert.strictEqual(p3.filter((p) => p.donus).length, 1);
  assert.strictEqual(p3.length, 5);
});

test('günün görevi: hiç çözülmemiş tür "uzun süredir görülmeyen" sayılmaz; kısa görevde yer ayrılmaz', () => {
  S.data = U.blank();
  const plan = S.dailyPlan(new B.RNG(1), 5);
  assert.ok(!plan.some((p) => p.uzun));
  S.recordAnswer('pattern', 1, true, 5000);
  S.cat('pattern').hist[0][4] = 1;
  assert.ok(S.dailyPlan(new B.RNG(1), 5).some((p) => p.type === 'pattern' && p.donus), 'tek çözülen tür (doğru: dönüş)');
  S.cat('pattern').hist[0][1] = 0;
  assert.ok(S.dailyPlan(new B.RNG(1), 5).some((p) => p.type === 'pattern' && p.uzun), 'tek çözülen tür (yanlış: uzun)');
  assert.ok(!S.dailyPlan(new B.RNG(1), 3).some((p) => p.uzun || p.donus), '5\'ten kısa görevde ayrılmaz');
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

test('günün görevi kolaydan zora sıralanır: önce kademe, eşitse bölüm sırası', () => {
  S.data = U.blank();
  ['matrix', 'odd', 'net', 'sudoku', 'pattern', 'mirror'].forEach((id, i) => { S.cat(id).skill = 1 + (i % 3) * 0.9; });
  for (let seed = 1; seed <= 40; seed++) {
    const plan = S.gorevSirala(S.dailyPlan(new B.RNG(seed), 5));
    for (let i = 1; i < plan.length; i++) {
      const a = plan[i - 1], b = plan[i];
      assert.ok(a.level < b.level || (a.level === b.level && B.SEQ.indexOf(a.type) <= B.SEQ.indexOf(b.type)), seed + ': ' + JSON.stringify(plan));
    }
  }
  const p = S.gorevSirala([{ type: 'sudoku', level: 1 }, { type: 'pattern', level: 3 }, { type: 'odd', level: 1 }, { type: 'net', level: 2 }]);
  assert.deepStrictEqual(p.map((x) => x.type), ['odd', 'sudoku', 'net', 'pattern']);
});
