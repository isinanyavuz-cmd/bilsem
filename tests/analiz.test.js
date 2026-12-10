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

/* ---------- hüküm şartı: en az 8 cevap ve en az 2 ayrı gün; "Bu hafta" kartı (2026-12-10) ---------- */
const U = B.StoreUtil;
const an = (k, g, saat) => new Date(2026, 11, k, saat || 10).getTime();   // Aralık 2026, yerel saat
/* gunler: [[ayın günü, cevap sayısı, doğru sayısı], ...] → tür kaydı */
function tur(gunler, sn) {
  const hist = [];
  gunler.forEach(([g, n, d]) => { for (let i = 0; i < n; i++) hist.push([2, i < d ? 1 : 0, sn || 15, 0, an(g, 9 + i % 10) + i * 1000]); });
  const ok = hist.filter((h) => h[1]).length;
  return { seen: hist.length, ok: ok, ms: hist.length * (sn || 15) * 1000, recent: hist.map((h) => h[1]).slice(-20), stars: [0, 0, 0], skill: 2, hist: hist };
}
const durum = (cats, id) => A.compute(cats).types.find((t) => t.id === id).status;

test('hüküm şartı: 4 ya da 5 cevap tek günde hüküm yok; 8 cevap tek günde yok; 8 cevap iki günde var', () => {
  assert.strictEqual(durum({ pattern: tur([[8, 4, 4]]) }, 'pattern'), 'az');
  assert.strictEqual(durum({ pattern: tur([[8, 5, 0]]) }, 'pattern'), 'az', 'eskiden 5 yanlış "zorlanıyor" derdi');
  assert.strictEqual(durum({ pattern: tur([[8, 8, 1]]) }, 'pattern'), 'az', '8 cevap ama tek gün');
  assert.strictEqual(durum({ pattern: tur([[8, 5, 1], [9, 2, 0]]) }, 'pattern'), 'az', 'iki gün ama 7 cevap');
  assert.strictEqual(durum({ pattern: tur([[8, 4, 1], [9, 4, 1]]) }, 'pattern'), 'zayif');
  assert.notStrictEqual(durum({ pattern: tur([[8, 4, 4], [9, 4, 4]]) }, 'pattern'), 'az');
  assert.strictEqual(A.gunSay(tur([[8, 4, 4], [9, 4, 4], [9, 1, 1]])), 2);
  const h = A.html({ pattern: tur([[8, 8, 1]]) });
  assert.match(h, /Biraz daha örnek gerekiyor/);
  assert.ok(!/NaN|undefined/.test(h));
});

test('hüküm şartı: damgasız eski cevaplar topluca tek bir bilinmeyen gün sayılır', () => {
  const eski = (n) => Array.from({ length: n }, () => [2, 1, 12]);
  assert.strictEqual(durum({ numseq: { seen: 20, ok: 20, ms: 240000, recent: [], hist: eski(20) } }, 'numseq'), 'az', 'hepsi damgasız: tek gün');
  assert.strictEqual(durum({ numseq: { seen: 10, ok: 9, ms: 100000 } }, 'numseq'), 'az', 'geçmişi hiç olmayan eski kayıt');
  const k = tur([[9, 4, 4]]);
  k.hist = eski(6).concat(k.hist); k.seen = 10; k.ok = 10;
  assert.strictEqual(A.gunSay(k), 2, 'damgasızlar + bir damgalı gün');
  assert.notStrictEqual(durum({ numseq: k }, 'numseq'), 'az');
  const g = tur([[9, 8, 8]]); g.seen = 30; g.ok = 30;   // geçmişten düşmüş eski cevaplar da bilinmeyen gün
  assert.strictEqual(A.gunSay(g), 2);
});

test('hüküm şartı: alan hükmü, öneri ve "yeterli" sayısı aynı şarta bağlı', () => {
  const tekGun = {};
  ['pattern', 'odd', 'matrix', 'analogy'].forEach((id) => { tekGun[id] = tur([[8, 12, 3]]); });
  const r = A.compute(tekGun);
  assert.ok(!r.summary.some((l) => /zorlanıyor/.test(l)), r.summary.join(' | '));
  assert.ok(!r.rec.some((x) => /doğruluk/.test(x.why)), 'tek günlük veriyle "zayıf" önerisi yok');
  assert.ok(r.rec.some((x) => /tek günde/.test(x.why)), 'asıl tür için başka gün önerisi');
  const ikiGun = {};
  ['pattern', 'odd', 'matrix', 'analogy'].forEach((id) => { ikiGun[id] = tur([[8, 6, 2], [9, 6, 1]]); });
  assert.ok(A.compute(ikiGun).summary.some((l) => /zorlanıyor/.test(l)));
});

test('bu hafta: hiç veri yokken kart hatasız, 1. ve 6. satır var', () => {
  [undefined, {}, U.blank()].forEach((d) => {
    const H = A.hafta(d, '2026-12-10');
    const k = H.satirlar.map((s) => s.k);
    assert.strictEqual(k[0], 'gun');
    assert.strictEqual(k[k.length - 1], 'eylem');
    assert.ok(k.length <= 6 && k.indexOf('deneme') < 0 && k.indexOf('erken') < 0);
    assert.strictEqual(H.satirlar[0].t, 'Bu hafta henüz çalışılmadı.');
    assert.strictEqual(H.satirlar[1].t, 'Henüz 7 gün sonra dönen soru olmadı.');
    assert.strictEqual(H.satirlar[k.length - 1].t, 'Bu hafta ek bir şey gerekmiyor.');
    const h = A.haftaHtml(H);
    assert.match(h, /<h2>Bu hafta<\/h2>/);
    assert.ok(!/NaN|undefined|null|—/.test(h), h);
  });
});

test('bu hafta: çalışılan gün ve süre ortancası; gecikmeli sayaçlı ve sayaçsız; deneme satırı', () => {
  const days = { '2026-12-06': { n: 9, ok: 8, sure: 3000, gn: 1, gok: 1 }, '2026-12-07': { n: 10, ok: 9, sure: 900 }, '2026-12-08': { n: 5, ok: 5, sure: 1500, gn: 2, gok: 1 },
    '2026-12-10': { n: 4, ok: 4, sure: 1200 } };
  let H = A.hafta({ days: days, cats: {}, exams: [] }, '2026-12-10');
  assert.strictEqual(H.satirlar[0].t, 'Bu hafta 3 ayrı gün çalıştı, günlük sürenin ortancası 20 dakika.', 'pazar önceki haftada');
  assert.strictEqual(H.satirlar[1].t, 'Son 14 günde 7 ya da 14 gün sonra dönen 3 sorunun 2 tanesi yardımsız doğru çözüldü.');
  assert.ok(!H.satirlar.some((s) => s.k === 'deneme'), 'deneme yoksa satır yok');
  // süresi kayıtlı olmayan günler: süre uydurulmaz; sayaçlar 14 günden eskiyse "olmadı"
  H = A.hafta({ days: { '2026-12-09': { n: 3, ok: 3 }, '2026-11-20': { n: 3, ok: 3, gn: 1, gok: 0 } } }, '2026-12-10');
  assert.strictEqual(H.satirlar[0].t, 'Bu hafta bir gün çalıştı; süre için yetecek örnek yok.');
  assert.strictEqual(H.satirlar[1].t, 'Son 14 günde 7 ya da 14 gün sonra dönen soru olmadı.');
  // deneme: boş sayısı varsa doğru, yanlış, boş; yoksa yalnız doğru / toplam
  H = A.hafta({ days: days, exams: [{ date: '2026-12-01', at: 1, n: 20, ok: 12, blank: 1, sec: 900 }, { date: '2026-12-08', at: 2, n: 20, ok: 14, blank: 2, sec: 1000 }] }, '2026-12-10');
  assert.strictEqual(H.satirlar.find((s) => s.k === 'deneme').t, 'Son deneme 08.12.2026 tarihinde çözüldü: 20 sorudan 14 doğru, 4 yanlış, 2 boş.');
  H = A.hafta({ exams: [{ date: '2026-12-08', n: 20, ok: 14 }] }, '2026-12-10');
  assert.strictEqual(H.satirlar.find((s) => s.k === 'deneme').t, 'Son deneme 08.12.2026 tarihinde çözüldü: 20 sorudan 14 doğru.');
});

test('bu hafta: 3. ve 6. satır aynı türü gösterir; destek yoksa erken tür; kıyas ve puan yok', () => {
  const ad = (id) => B.catById(id).name;
  const cats = {
    equiv: tur([[3, 5, 4], [8, 5, 2], [9, 5, 4]], 41),    // son 10 cevabın 6'sı doğru
    pattern: tur([[3, 6, 6], [8, 6, 5]]),                 // şartlı, %90 üstü
    cubes: tur([[8, 2, 1], [9, 1, 0]]),                   // bu hafta 3 cevap, iki günde
    odd: tur([[9, 2, 2]]),                                // bu hafta 2 cevap, yanlışı yok
  };
  let H = A.hafta({ cats: cats, days: { '2026-12-08': { n: 10, ok: 7, sure: 600 } } }, '2026-12-10');
  assert.strictEqual(H.destek, 'equiv');
  const t = (k) => (H.satirlar.find((s) => s.k === k) || {}).t;
  assert.strictEqual(t('destek'), 'En çok destek isteyen tür ' + ad('equiv') + ': son 10 cevabın 6\'sı doğru, ortanca 41 sn.');
  assert.strictEqual(t('eylem'), 'Bu hafta bir ' + ad('equiv') + ' sorusunu birlikte açıp \'İlk neye baktın?\' diye dinleyin.');
  assert.strictEqual(H.erken, 'cubes', 'en çok yanlışı olan');
  assert.strictEqual(t('erken'), ad('cubes') + ': iki günde yalnız 3 cevap var, karar vermek erken.');
  assert.ok(H.satirlar.length <= 6);
  assert.ok(!H.satirlar.some((s) => /%|puan|sıra|kazan|zekâ|ortalamanın/i.test(s.t)), H.satirlar.map((s) => s.t).join(' | '));
  // destek isteyen tür yoksa: eylem erken türe döner
  delete cats.equiv;
  H = A.hafta({ cats: cats }, '2026-12-10');
  assert.strictEqual(H.destek, null);
  assert.strictEqual((H.satirlar.find((s) => s.k === 'destek') || {}).t, 'Şartı sağlayan türlerde belirgin zorlanma yok.');
  assert.strictEqual(H.satirlar[H.satirlar.length - 1].t, ad('cubes') + ' için birkaç tur daha yeterli.');
  // tek günde 8 cevap: şart yok, erken satırı bunu söyler
  H = A.hafta({ cats: { fold: tur([[9, 9, 3]]) } }, '2026-12-10');
  assert.strictEqual((H.satirlar.find((s) => s.k === 'erken') || {}).t, ad('fold') + ': 9 cevabın hepsi tek günde, karar vermek erken.');
  assert.strictEqual(H.satirlar.find((s) => s.k === 'destek').t, 'Hangi türün desteğe ihtiyacı olduğunu söylemek için yetecek örnek yok.');
});
