/* Yalnız deneme (Sinan 2026-12-22: "Günün Görevi kısmını görünürden kaldır, denemeyi ön plana al; her gün yarım saat boyunca
   deneme yapacak"): günün tek işi deneme, zorunlu 30 dakika yalnız denemede geçen süreyle dolar. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const B = require('./load.js');
const U = B.StoreUtil, S = B.Store;
const T = U.dayKey(), DUN = U.addDays(T, -1), HEDEF = U.GUN_DK * 60;

function fresh() {
  S.data = U.blank();
  S.data.days = { [DUN]: { n: 5, ok: 5, daily: false } };   // dün çalışılmış: ilk gün değil
  return S;
}

test('yalnız deneme varsayılan açık; yol tek duraklı, Günün Görevi ve ek görev yok', () => {
  fresh();
  assert.strictEqual(U.YALNIZ_DENEME, true);
  assert.strictEqual(U.GUN_DK, 30);
  const y = S.yol(T);
  assert.deepStrictEqual(y.duraklar.map((d) => d.id + ':' + d.is.key), ['is:exam::deneme']);
  assert.deepStrictEqual([y.sira, y.bitti, y.sure, y.hedef, y.kalan, y.yalniz, y.sinavGunu], [0, false, 0, HEDEF, HEDEF, true, false]);
  assert.strictEqual(S.gunIsi(T), 'deneme');
  assert.strictEqual(S.gunDenemesiBekliyor(T), true);
  // Günün Görevi oynanmış olsa da yol ve günün işi değişmez
  S.day(T).daily = true;
  assert.deepStrictEqual(S.yol(T).duraklar.map((d) => d.id), ['is']);
  assert.strictEqual(S.gunIsi(T), 'deneme');
});

test('30 dakika yalnız deneme süresiyle dolar: bölüm turu saymaz, kısa deneme günü kapatmaz', () => {
  fresh();
  S.addTime(900);                               // bölüm turu: genel süreye yazılır, deneme süresine değil
  assert.strictEqual(S.todayTime(), 900);
  assert.strictEqual(S.denemeSure(T), 0);
  assert.strictEqual(S.yol(T).kalan, HEDEF);
  S.addTime(480, true);                         // 20 soruluk deneme 8 dakikada bitti
  S.addExam({ date: T, at: Date.now(), n: 20, ok: 17, blank: 0, sec: 500 });
  assert.strictEqual(S.denemeSure(T), 480);
  assert.strictEqual(S.todayTime(), 1380);
  let y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.sure, y.kalan], [false, 480, HEDEF - 480], 'bir deneme bitti ama süre dolmadı: gün açık');
  assert.strictEqual(S.gunIsi(T), 'deneme', 'bölümler hâlâ bekler');
  assert.strictEqual(S.gunDenemesiBekliyor(T), true);
  S.addTime(700, true);                         // yarıda bırakılan denemenin süresi de sayılır (uygulama logTime ile yazar)
  S.addTime(620, true);
  y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.sira, y.sure, y.kalan], [true, -1, 1800, 0]);
  assert.strictEqual(y.duraklar[0].tamam, true);
  assert.strictEqual(S.gunIsi(T), null, 'süre dolunca bölümler açılır');
  assert.strictEqual(S.gunDenemesiBekliyor(T), false);
  // ertesi gün sayaç sıfırdan başlar
  const YARIN = U.addDays(T, 1);
  assert.deepStrictEqual([S.yol(YARIN).sure, S.yol(YARIN).bitti, S.gunIsi(YARIN)], [0, false, 'deneme']);
});

test('tek deneme en çok 30 dakika yazar; 60 soruluk uzun deneme günü tek başına doldurur', () => {
  fresh();
  S.addTime(3000, true);
  assert.strictEqual(S.denemeSure(T), 1800);
  assert.strictEqual(S.yol(T).bitti, true);
});

test('kuralın geldiği gün: süre alanı yokken o günün bitmiş denemeleri sayılır, sonra üstüne eklenir', () => {
  fresh();
  S.data.days[T] = { n: 60, ok: 50, daily: false, sure: 1500 };
  S.data.exams = [{ date: DUN, n: 60, ok: 40, sec: 1700 }, { date: T, n: 40, ok: 35, sec: 900 }, { date: T, n: 60, ok: 50, sec: 2400 }];
  assert.strictEqual(S.denemeSure(DUN), 1700);
  assert.strictEqual(S.denemeSure(T), 900 + 1800, 'deneme başına en çok 30 dk');
  S.data.exams = [{ date: T, n: 20, ok: 15, sec: 400 }];
  assert.strictEqual(S.denemeSure(T), 400);
  S.addTime(300, true);
  assert.strictEqual(S.data.days[T].ds, 700);
  assert.strictEqual(S.denemeSure(T), 700, 'alan yazıldıktan sonra kayıttaki süre geçerli');
});

test('yönlendirme: ilk çalışma günü ve veli ayarı kapalıyken bölümler serbest, deneme yine günün işi', () => {
  S.data = U.blank();
  assert.strictEqual(S.gunIsi(T), null, 'ilk çalışma günü serbest');
  assert.strictEqual(S.yol(T).bitti, false);
  assert.strictEqual(S.gunDenemesiBekliyor(T), true);
  fresh();
  S.data.settings.yonlendir = false;
  assert.strictEqual(S.gunIsi(T), null, 'veli yönlendirmeyi kapatabilir');
  assert.strictEqual(S.yol(T).sira, 0);
});

test('sınav günü: deneme zorunlu değil, durak yok; önceki gün yine 30 dakika deneme', () => {
  fresh();
  S.data.settings.sinav = T;
  let y = S.yol(T);
  assert.deepStrictEqual([y.duraklar.length, y.bitti, y.kalan, y.sinavGunu], [0, true, 0, true]);
  assert.strictEqual(S.gunIsi(T), null);
  assert.strictEqual(S.gunDenemesiBekliyor(T), false);
  S.data.settings.sinav = U.addDays(T, 1);
  y = S.yol(T);
  assert.deepStrictEqual([y.duraklar.length, y.bitti, y.sinavGunu], [1, false, false]);
  assert.strictEqual(S.gunIsi(T), 'deneme');
  assert.strictEqual(S.yol(U.addDays(T, 1)).sinavGunu, true);
});

test('iki cihaz: günün deneme süresinde büyük olan kalır', () => {
  const a = U.blank(), b = U.blank();
  a.ts = 2; b.ts = 1;
  a.days[T] = { n: 20, ok: 15, daily: false, sure: 600, ds: 600 };
  b.days[T] = { n: 40, ok: 30, daily: false, sure: 1300, ds: 1250 };
  a.days[DUN] = { n: 5, ok: 5, daily: false, sure: 300 };
  b.days[DUN] = { n: 5, ok: 5, daily: false, sure: 300 };
  const m = U.merge(U.parse(a), U.parse(b));
  assert.strictEqual(m.days[T].ds, 1250);
  assert.strictEqual(m.days[T].sure, 1300);
  assert.ok(!('ds' in m.days[DUN]), 'deneme çözülmeyen güne alan eklenmez');
});

test('rozet: günün denemesini bitirmek de günlük çalışma sayılır (Günün Görevi gizli)', () => {
  const d = U.blank();
  d.days = { '2026-12-01': { n: 5, ok: 4, daily: true }, '2026-12-02': { n: 60, ok: 50 } };
  d.exams = [{ date: '2026-12-02', n: 60, ok: 50 }, { date: '2026-12-02', n: 20, ok: 18 }];
  assert.strictEqual(B.Odul.summary(d, '2026-12-02').dailies, 2, 'aynı günün iki denemesi tek gün');
  for (let i = 3; i <= 10; i++) d.exams.push({ date: '2026-12-' + (i < 10 ? '0' : '') + i, n: 60, ok: 50 });
  assert.strictEqual(B.Odul.summary(d, '2026-12-10').dailies, 10);
  assert.ok(B.Odul.award(d, '2026-12-10').includes('gorev10'));
  B.Odul.BADGES.forEach((b) => assert.ok(!/Günün Görevi/.test(b.how), b.id + ': tarifte gizlenen Günün Görevi geçmemeli'));
});

test('arayüz: deneme süresi ayrı yazılır, ana sayfa kartı deneme, eski yol bayrakla durur', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(/Store\.addTime\(cozmeSuresi\(ses\.items\) \/ 1000, ses\.mode === 'exam'\)/.test(app), 'logTime denemeyi ayrı yazar');
  assert.ok(/if \(y\.yalniz\) return denemeKart\(y\);/.test(app), 'ana sayfada yol yerine deneme kartı');
  assert.ok(/function denemeKart\(y\)[\s\S]{0,2500}data-act="exam-pick"/.test(app), 'kartın düğmesi deneme penceresini açar');
  U.YALNIZ_DENEME = false;                      // eski program silinmedi: bayrak kapanınca yol geri gelir
  try {
    fresh();
    S.data.settings.sinav = T;                  // sınav günü: eski programda ısınma, iş, sen seç
    assert.deepStrictEqual(S.yol(T).duraklar.map((d) => d.id), ['isinma', 'is', 'sec']);
    assert.strictEqual(S.gunIsi(T), 'gorev');
  } finally { U.YALNIZ_DENEME = true; }
});
