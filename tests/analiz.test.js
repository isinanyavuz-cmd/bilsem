const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const A = B.Analiz;
const ornek = require('../tools/analiz-ornek.js');

test('analiz: veri yokken çalışılmadı ve uyarı', () => {
  const r = A.compute({});
  assert.strictEqual(r.total, 0);
  assert.ok(r.types.every((t) => t.status === 'yok'));
  assert.strictEqual(r.overall, null);
  assert.match(A.html({}), /Henüz cevap yok/);
});

test('analiz: az veride hüküm verilmez', () => {
  const r = A.compute({ pattern: { seen: 3, ok: 0, ms: 9000, hist: [[1, 0, 2], [1, 0, 3], [1, 0, 2]] } });
  assert.strictEqual(r.types.find((t) => t.id === 'pattern').status, 'az');
  assert.ok(!r.summary.some((l) => /güçlü|zorlanıyor/.test(l)));
  assert.match(A.html({ pattern: { seen: 3, ok: 0, ms: 9000, hist: [] } }), /Az veri: 3 cevap/);
});

test('analiz: örnek veride güçlü ve zayıf türler, kovalar, öneri', () => {
  const r = A.compute(ornek(30));
  const st = (id) => r.types.find((t) => t.id === id).status;
  assert.strictEqual(st('path'), 'guclu');
  assert.strictEqual(st('shadow'), 'zayif');
  assert.strictEqual(r.types.find((t) => t.id === 'shadow').rush, true, 'hızlı yanlışlar acele sayılır');
  assert.strictEqual(r.buckets.reduce((s, b) => s + b.n, 0), r.timedN);
  assert.ok(r.rec.length > 0 && r.rec.length <= 4);
  assert.ok(r.rec.some((x) => x.id === 'shadow'));
  assert.ok(r.enough && r.overall);
  const h = A.html(ornek(30), { name: 'Enes' });
  assert.match(h, /Enes haritası/);
  assert.ok(!/NaN|undefined/.test(h), 'çıktıda NaN/undefined yok');
});

test('analiz: eski kayıt (hist yok) yalnızca toplamlarla çalışır', () => {
  const r = A.compute({ numseq: { seen: 10, ok: 9, ms: 100000 } });
  const t = r.types.find((x) => x.id === 'numseq');
  assert.strictEqual(t.sec, 10);
  assert.strictEqual(r.timedN, 0);
  assert.ok(!/NaN/.test(A.html({ numseq: { seen: 10, ok: 9, ms: 100000 } })));
});

test('analiz: her türde 3 cevap varken alan hükmü ve "yeterli" yok', () => {
  const r = A.compute(ornek(3));
  assert.strictEqual(r.enough, false);
  assert.ok(!r.summary.some((l) => /güçlü|zorlanıyor|hızlı çözüyor|yavaş/.test(l)), r.summary.join(' | '));
  assert.match(A.html(ornek(3)), /Az veri/);
});

/* ---------- Usta turları kartı ve biçim eki (2026-12-10, olay listesi) ---------- */
const U = B.StoreUtil, DAY = 86400000;
const T0 = new Date(2026, 11, 10, 12).getTime(), BUGUN = U.dayKey(new Date(T0));
const ol = (t, id, lv, bg, so, sn, ip, bc) => [t, id, lv, bg, so, sn, ip || 0, bc || '', -1];

test('usta özeti: olaylardan tür başına gün, soru, doğru, ipucu, ortanca süre; Karışık Usta toplamı', () => {
  const data = U.blank();
  data.cats.balance = { seen: 6, ok: 4, ms: 0, recent: [], usta: 1, hist: [] };
  data.olay = [
    ol(T0 - 2 * DAY, 'balance', 4, 'u', 1, 30), ol(T0 - 2 * DAY + 1, 'balance', 4, 'u', 1, 40, 1), ol(T0 - 2 * DAY + 2, 'balance', 4, 'u', 0, 20),
    ol(T0, 'balance', 4, 'u', 1, 34), ol(T0 + 1, 'balance', 4, 'u', 0, 50), ol(T0 + 2, 'balance', 4, 'k', 1, 36),
    ol(T0 + 3, 'equiv', 4, 'k', 1, 20), ol(T0 + 4, 'net', 4, 'k', 0, 40), ol(T0 + 5, 'sym', 4, 'k', 1, 25), ol(T0 + 6, 'odd', 3, 'k', 1, 10),
    ol(T0 + 7, 'pattern', 3, 'b', 1, 10), ol(T0 + 8, 'fold', 3, 'd', 2, 60),   // Usta değil
  ];
  const u = A.usta(data, BUGUN);
  const bal = u.turler.find((t) => t.id === 'balance');
  assert.deepStrictEqual([bal.gun, bal.n, bal.ok, bal.ipucu, bal.sec, bal.erken, bal.tac], [2, 6, 4, 1, 35, false, true]);
  assert.deepStrictEqual(u.turler.map((t) => t.id).sort(), ['balance', 'equiv', 'net', 'sym'], 'Zor sorusu (odd) ve Usta olmayanlar yok');
  assert.deepStrictEqual(u.karisik, { n: 5, ok: 4, ipucu: 0, gun: 1, erken: false });
  assert.strictEqual(A.ustaSatir(bal), '2 günde 6 sorudan 4 doğru, 1 ipucu, ortanca 35 sn');
  const eq = u.turler.find((t) => t.id === 'equiv');
  assert.strictEqual(eq.sec, null, '5 sorudan azsa süre yok');
  assert.strictEqual(A.ustaSatir(eq), '1 günde 1 sorudan 1 doğru, karar için erken');
  const h = A.ustaHtml(u, '<svg class="tac"></svg>');
  assert.match(h, /Usta turları/);
  assert.match(h, /<li><svg class="tac"><\/svg><span><b>Terazi:<\/b> 2 günde 6 sorudan 4 doğru/);
  assert.ok(!/<li><svg class="tac"><\/svg><span><b>Eşitlik/.test(h), 'taçsız türde taç yok');
  assert.match(h, /Karışık Usta \(toplam\):<\/b> 1 günde 5 sorudan 4 doğru/);
  assert.ok(!/NaN|undefined|—/.test(h));
});

test('usta özeti: olay yoksa (eski kayıt) türün geçmişindeki 4. kademe cevaplarından; olaydan öncekiler eklenir, çift sayılmaz', () => {
  const data = U.blank();
  const hs = [[4, 1, 30, 0, T0 - 3 * DAY], [4, 0, 50, 1, T0 - 3 * DAY + 1], [3, 1, 10, 0, T0 - 3 * DAY + 2], [4, 1, 20, 0, T0 - DAY], [4, 1, 40, 0, T0 - DAY + 1], [4, 1, 44, 0, T0 - DAY + 2],
    [4, 1, 33, 0, T0 - 40 * DAY]];   // son 4 haftanın dışında
  data.cats.fold = { seen: 7, ok: 6, ms: 0, recent: [], hist: hs };
  let u = A.usta(data, BUGUN);
  assert.deepStrictEqual(u.turler.map((t) => [t.id, t.gun, t.n, t.ok, t.ipucu, t.sec]), [['fold', 2, 5, 4, 1, 40]]);
  assert.strictEqual(u.karisik, null);
  // olay listesi T0 - DAY'de başladıysa ondan önceki geçmiş cevapları eklenir, sonrakiler olaydan gelir
  data.olay = [ol(T0 - DAY, 'fold', 4, 'u', 1, 20), ol(T0 - DAY + 1, 'fold', 4, 'u', 1, 40), ol(T0 - DAY + 2, 'fold', 4, 'u', 1, 44)];
  u = A.usta(data, BUGUN);
  assert.deepStrictEqual(u.turler.map((t) => [t.n, t.ok]), [[5, 4]], 'aynı cevap iki kez sayılmaz');
});

test('usta kartı: hiç Usta cevabı yoksa kart yok', () => {
  const data = U.blank();
  data.cats.odd = { seen: 2, ok: 1, ms: 0, recent: [], hist: [[3, 1, 10, 0, T0], [2, 0, 10, 0, T0]] };
  data.olay = [ol(T0, 'odd', 3, 'b', 1, 10), ol(T0 + 1, 'odd', 2, 'g', 0, 10)];
  const u = A.usta(data, BUGUN);
  assert.deepStrictEqual(u, { turler: [], karisik: null });
  assert.strictEqual(A.ustaHtml(u, 'x'), '');
  assert.strictEqual(A.ustaHtml(A.usta(U.blank(), BUGUN), 'x'), '');
});

/* Küp Açılımı'nda 2 günde 10 yardımsız cevaptan 3'ü doğru (zorlandığı tür) + verilen yanlış olayları */
function zorVeri(id, bicimler) {
  const data = U.blank(), hist = [];
  for (let i = 0; i < 10; i++) hist.push([2, i < 3 ? 1 : 0, 20, 0, T0 - (i < 5 ? 3 : 1) * DAY + i]);
  data.cats[id] = { seen: 10, ok: 3, ms: 200000, recent: [], hist: hist };
  data.olay = bicimler.map((b, i) => ol(T0 - DAY + i, id, 2, 'g', 0, 20, 0, b)).concat([ol(T0, id, 4, 'u', 0, 20, 0, 'olmaz'), ol(T0 + 1, id, 2, 'd', 2, 60, 0, 'olmaz')]);
  return data;
}
const zorSatir = (data) => A.haftaSatir(A.hafta(data, BUGUN)).find((l) => l.k === 'zor').t;

test('biçim eki: aynı biçimde en az 3 yanlış ve yanlışların en az yarısı ise eklenir', () => {
  const t = zorSatir(zorVeri('net', ['olmaz', 'olmaz', 'olmaz', 'olmaz', 'hangi', 'hangi', 'karsi']));
  assert.match(t, /^Zorlandığı tür: Küp Açılımı \(2 ayrı günde 10 cevabın 3'i doğru; yanlışlar özellikle "hangisi küp olmaz" sorularında\)\.$/);
  // işlemli şifre: add ve sub birlikte sayılır
  assert.match(zorSatir(zorVeri('code', ['add', 'sub', 'add', 'decode', 'encode'])), /özellikle işlemli şifre sorularında/);
});

test('biçim eki: şart tutmazsa ya da biçim sözlükte yoksa ek yok', () => {
  assert.ok(!/özellikle/.test(zorSatir(zorVeri('net', ['olmaz', 'olmaz', 'olmaz', 'hangi', 'hangi', 'hangi', 'karsi']))), 'yarıdan az');
  assert.ok(!/özellikle/.test(zorSatir(zorVeri('net', ['olmaz', 'olmaz']))), '3\'ten az (Usta ve boş sayılmaz)');
  assert.ok(!/özellikle/.test(zorSatir(zorVeri('pattern', ['ceyrekDon', 'ceyrekDon', 'ceyrekDon', 'ceyrekDon']))), 'sözlükte yok');
  assert.ok(!/özellikle/.test(zorSatir(zorVeri('path', ['forward', 'forward', 'forward', 'robot']))), 'en çok yanlışın biçimi sözlükte yok');
  assert.ok(!/özellikle/.test(zorSatir(zorVeri('net', []))), 'olay yok (eski kayıt)');
});

test('biçim eki: ipucu alınmış yanlışlar sayılmaz (tür hükmüyle aynı kural)', () => {
  const data = zorVeri('net', ['olmaz', 'olmaz', 'hangi']);
  // ipuculu iki "olmaz" yanlışı eklenir: sayılsaydı 4 "olmaz" olur ve ek çıkardı
  data.olay.push(ol(T0 - DAY + 10, 'net', 2, 'g', 0, 20, 1, 'olmaz'), ol(T0 - DAY + 11, 'net', 2, 'g', 0, 20, 1, 'olmaz'));
  assert.ok(!/özellikle/.test(zorSatir(data)));
  assert.strictEqual(A.bicimEki(data.olay, 'net', T0 - 7 * DAY, T0 + DAY), '');
  // ipuculu "hangi" yanlışları payda da sayılmaz: 3 ipucusuz "olmaz" yeter
  const d2 = zorVeri('net', ['olmaz', 'olmaz', 'olmaz']);
  for (let i = 0; i < 5; i++) d2.olay.push(ol(T0 - DAY + 20 + i, 'net', 2, 'g', 0, 20, 1, 'hangi'));
  assert.match(zorSatir(d2), /özellikle "hangisi küp olmaz" sorularında/);
});
