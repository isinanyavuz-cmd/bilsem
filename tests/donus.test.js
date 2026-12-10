/* Doğruya dönüş (Codex M-02) ve veli haftalık kartı (Codex T-01), 2026-12-10. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const S = B.Store, U = B.StoreUtil, A = B.Analiz;
const DAY = 86400000;
const T0 = new Date(2026, 11, 10, 12).getTime();   // yerel öğlen: gün anahtarı kaymasın

function withNow(t, fn) {
  const real = Date.now;
  Date.now = () => t;
  try { return fn(); } finally { Date.now = real; }
}
const gun = (t) => U.dayKey(new Date(t));
const plan = (t, seed) => withNow(t, () => S.dailyPlan(new B.RNG(seed || 1), 5));

test('dönüş: doğru yapılan tür 7 gün sonra gelir, yardımsız doğruysa 14 gün sonra yeniden', () => {
  S.data = U.blank();
  withNow(T0, () => S.recordAnswer('fold', 2, true, 10000));
  assert.ok(!plan(T0 + 6 * DAY).some((p) => p.donus), '6. gün henüz yok');
  const p7 = plan(T0 + 7 * DAY);
  assert.deepStrictEqual(p7.filter((p) => p.donus).map((p) => p.type), ['fold'], '7. gün Hatırlayalım');
  assert.strictEqual(new Set(p7.map((p) => p.type)).size, 5, 'beş ayrı tür');
  withNow(T0 + 7 * DAY, () => { S.recordAnswer('fold', 2, true, 9000); S.donusAnswer('fold', true, false); });
  assert.strictEqual(S.data.donus.fold.ara, 14);
  assert.ok(!plan(T0 + 7 * DAY).some((p) => p.donus), 'aynı gün yeniden açınca ikinci dönüş yok');
  assert.ok(!plan(T0 + 14 * DAY).some((p) => p.donus), '7 gün sonra değil');
  assert.ok(plan(T0 + 21 * DAY).some((p) => p.type === 'fold' && p.donus), '14 gün sonra');
});

test('dönüş: yanlışsa yanlış tekrarı başlar, aralık 7\'ye iner; ipucuyla doğru aralığı büyütmez', () => {
  S.data = U.blank();
  withNow(T0, () => S.recordAnswer('net', 2, true, 10000));
  S.data.donus = { net: { ara: 14, gun: '', at: 1 } };
  withNow(T0 + 14 * DAY, () => { S.recordAnswer('net', 2, false, 10000); S.donusAnswer('net', false, false, gun(T0 + 14 * DAY)); });
  assert.strictEqual(S.data.donus.net.ara, 7);
  assert.ok(S.data.tekrar.net && S.data.tekrar.net.step === 0, 'yanlış tekrarı başladı');
  S.data = U.blank();
  withNow(T0, () => S.recordAnswer('net', 2, true, 10000));
  withNow(T0 + 7 * DAY, () => { S.recordAnswer('net', 2, true, 10000, true); S.donusAnswer('net', true, true); });
  assert.strictEqual(S.data.donus.net.ara, 7, 'ipucuyla doğru: aralık aynı');
  // ipucuyla doğru "son yardımsız doğru" sayılmaz: bir sonraki gün yine aday
  assert.ok(plan(T0 + 8 * DAY).some((p) => p.type === 'net' && p.donus));
});

test('dönüş: yanlış tekrarı bekleyen tür girmez; başka yerdeki yanlış aralığı 7\'ye indirir; günde bir', () => {
  S.data = U.blank();
  withNow(T0, () => ['odd', 'sym', 'rotate'].forEach((id) => S.recordAnswer(id, 2, true, 10000)));
  S.miss('odd', gun(T0 + 7 * DAY));
  const p = plan(T0 + 8 * DAY);
  assert.strictEqual(p.filter((x) => x.donus).length, 1, 'günde bir dönüş');
  assert.ok(!p.some((x) => x.type === 'odd' && x.donus), 'tekrarı bekleyen tür dönüş değil');
  S.data.donus.sym = { ara: 14, gun: '', at: 1 };
  S.miss('sym', gun(T0));
  assert.strictEqual(S.data.donus.sym.ara, 7);
});

test('dönüş: kayıt okunur, bozuk alanlar atılır, iki cihazda en yeni kayıt kazanır', () => {
  const d = U.parse(JSON.stringify(Object.assign(U.blank(), { donus: { fold: { ara: 14, gun: '2026-12-09', at: 5 }, yok: { ara: 14 }, net: { ara: 3, gun: 'x' } } })));
  assert.deepStrictEqual(d.donus, { fold: { ara: 14, gun: '2026-12-09', at: 5 }, net: { ara: 7, gun: '', at: 0 } });
  const a = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 2, donus: { fold: { ara: 7, gun: '2026-12-01', at: 9 } } })));
  const b = U.parse(JSON.stringify(Object.assign(U.blank(), { ts: 1, donus: { fold: { ara: 14, gun: '2026-12-08', at: 20 }, net: { ara: 14, gun: '', at: 1 } } })));
  const m = U.merge(a, b);
  assert.strictEqual(m.donus.fold.ara, 14);
  assert.ok(m.donus.net);
});

/* Haftalık kart */
function cevap(data, id, t, ok, hint, lv) {
  const c = data.cats[id] = data.cats[id] || { seen: 0, ok: 0, ms: 0, recent: [], stars: [0, 0, 0], skill: 1, hist: [] };
  c.seen++; if (ok) c.ok++; c.ms += 10000; c.hist.push([lv || 2, ok ? 1 : 0, 10, hint ? 1 : 0, t]);
  const k = gun(t), d = data.days[k] = data.days[k] || { n: 0, ok: 0 };
  d.n++; if (ok) d.ok++;
}

test('haftalık kart: tek günde 4/5 hüküm vermez, iki günde 8 cevap verir', () => {
  const data = U.blank(), today = gun(T0);
  [1, 1, 1, 1, 0].forEach((ok, i) => cevap(data, 'equiv', T0 - DAY + i * 6e4, ok));
  let H = A.hafta(data, today);
  assert.strictEqual(H.karar.length, 0);
  assert.ok(A.haftaSatir(H).some((l) => l.k === 'erken' && /erken/.test(l.t)));
  [0, 0, 1].forEach((ok, i) => cevap(data, 'equiv', T0 + i * 6e4, ok));
  H = A.hafta(data, today);
  assert.deepStrictEqual(H.karar.map((t) => [t.id, t.n, t.gun]), [['equiv', 8, 2]]);
  assert.strictEqual(H.zor.length, 0, '8 cevapta 5 doğru: zorlanıyor değil (%62)');
  cevap(data, 'equiv', T0 + 5 * 6e4, 0);
  H = A.hafta(data, today);
  assert.deepStrictEqual(H.zor.map((t) => t.id), ['equiv'], '9 cevapta 5: %56');
  assert.ok(A.haftaSatir(H).find((l) => l.k === 'oneri').t.indexOf(B.catById('equiv').name) >= 0, 'öneri zorlandığı türü söyler');
});

test('haftalık kart: ipucu, Usta ve damgasız cevap tür kararına girmez; dönüş sayılır; deneme yoksa söylenir', () => {
  const data = U.blank(), today = gun(T0);
  for (let i = 0; i < 8; i++) cevap(data, 'matrix', T0 - (i % 2) * DAY - i * 6e4, true, true);   // hepsi ipuculu
  for (let i = 0; i < 8; i++) cevap(data, 'overlay', T0 - (i % 2) * DAY - i * 6e4, true, false, 4);   // Usta
  data.cats.pattern = { seen: 20, ok: 20, ms: 0, recent: [], hist: Array.from({ length: 20 }, () => [2, 1, 10]) };   // damgasız eski
  cevap(data, 'fold', T0 - 20 * DAY, true);
  cevap(data, 'fold', T0 - 2 * DAY, true);   // 18 gün aradan sonra dönüş, doğru
  const H = A.hafta(data, today);
  assert.strictEqual(H.karar.length, 0);
  assert.deepStrictEqual(H.donus, { n: 1, ok: 1 });
  assert.strictEqual(H.ipucu, 8);
  assert.strictEqual(H.deneme.length, 0);
  const L = A.haftaSatir(H);
  assert.match(L.find((l) => l.k === 'deneme').t, /deneme çözülmedi/);
  assert.match(L.find((l) => l.k === 'gun').t, /3 ayrı günde/);
  const html = A.haftaHtml(H);
  assert.ok(!/NaN|undefined/.test(html));
});

test('haftalık kart: boş kayıtta çalışır; deneme sonucu yanlış ve boşu ayırır', () => {
  const data = U.blank(), today = gun(T0);
  assert.ok(!/NaN|undefined/.test(A.haftaHtml(A.hafta(data, today))));
  data.exams.push({ date: gun(T0 - DAY), at: T0 - DAY, n: 20, ok: 15, blank: 2, sec: 900 });
  assert.match(A.haftaSatir(A.hafta(data, today)).find((l) => l.k === 'deneme').t, /20 sorudan 15 doğru, 3 yanlış, 2 boş/);
});

test('tür hükmü (harita): en az 8 cevap ve 2 ayrı gün', () => {
  const d = U.blank();
  for (let i = 0; i < 8; i++) cevap(d, 'odd', T0 + i * 6e4, true);
  assert.strictEqual(A.yeterli(d.cats.odd), false, 'tek günde 8');
  cevap(d, 'odd', T0 - DAY, true);
  assert.strictEqual(A.yeterli(d.cats.odd), true);
  assert.strictEqual(A.compute(d.cats).types.find((t) => t.id === 'odd').yeter, true);
  // damgasız eski cevaplar bir gün sayılır: eski + yeni bir gün = 2 gün
  const e = { seen: 10, ok: 9, hist: [[2, 1, 10], [2, 1, 10, 0, T0]] };
  assert.strictEqual(A.gunSay(e.hist, 10), 2);
  assert.strictEqual(A.yeterli({ seen: 10, ok: 9 }), false, 'geçmişi olmayan eski kayıt: gün bilinmiyor');
});

test('haftalık kart: toplamlar gün sayaçlarından, türde 40\'tan çok cevap olsa da eksik saymaz', () => {
  const S2 = B.Store, data = U.blank();
  S2.data = data;
  for (let i = 0; i < 20; i++) withNow(T0 + i * 6e4, () => S2.recordAnswer('odd', 2, false, 5000));
  for (let i = 0; i < 40; i++) withNow(T0 + (20 + i) * 6e4, () => S2.recordAnswer('odd', 2, true, 5000));
  const H = A.hafta(S2.data, U.dayKey());
  assert.strictEqual(H.n, 60);
  assert.strictEqual(H.ok, 40);
});
