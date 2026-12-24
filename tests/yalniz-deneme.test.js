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

test('Telafi Turu planı: yanlış türlerden, tür başına en çok 2, toplam en çok 10, çok yanlış yapılan tür önce', () => {
  assert.deepStrictEqual([U.TELAFI_MAX, U.TELAFI_TUR], [10, 2]);
  assert.deepStrictEqual(U.telafiSpecs([]), []);
  assert.deepStrictEqual(U.telafiSpecs([['cipher', 2], ['fold', 3], ['cipher', 3], ['cipher', 3], ['yok-boyle-tur', 1], ['odd', 1]]),
    [['cipher', 2], ['fold', 3], ['odd', 1], ['cipher', 3]], 'tür başına 2; bilinmeyen tür atılır; kademe yanlış yapılan sorununki');
  const cok = [];
  B.SEQ.slice(0, 14).forEach((id, i) => { cok.push([id, 1 + (i % 3)]); cok.push([id, 3]); });
  const p = U.telafiSpecs(cok);
  assert.strictEqual(p.length, 10);
  assert.strictEqual(new Set(p.map((x) => x[0])).size, 10, 'önce her türden bir soru');
  p.forEach((x) => assert.ok(B.catById(x[0]) && x[1] >= 1 && x[1] <= B.TOP));
  assert.deepStrictEqual(U.telafiSpecs([['fold', 9], ['fold', 0]]), [['fold', B.TOP], ['fold', 1]], 'kademe 1..Zor arasına çekilir');
});

test('Telafi Turu: denemenin ardından önce o gelir, bitmeden gün kapanmaz; süresi deneme süresine yazılmaz', () => {
  fresh();
  S.addTime(1800, true);                        // 30 dakika doldu
  S.addExam({ date: T, at: Date.now(), n: 60, ok: 57, blank: 1, sec: 1900 });
  assert.strictEqual(S.telafiYaz([['cipher', 3], ['fold', 2], ['cipher', 3]], T), 3);
  let y = S.yol(T);
  assert.deepStrictEqual(y.duraklar.map((d) => d.id + (d.tamam ? '✓' : '')), ['telafi', 'is✓']);
  assert.deepStrictEqual([y.sira, y.bitti, y.duraklar[0].n, y.duraklar[0].is.key], [0, false, 3, 'telafi::telafi']);
  assert.strictEqual(S.gunIsi(T), 'telafi', 'bölümler ve Usta turları Telafi Turu bitene kadar bekler');
  S.addTime(240);                               // Telafi Turu'nun süresi: genel süreye
  assert.strictEqual(S.denemeSure(T), 1800);
  S.telafiBitti(T);
  y = S.yol(T);
  assert.deepStrictEqual([y.duraklar.length, y.bitti], [1, true]);
  assert.strictEqual(S.gunIsi(T), null);
  assert.deepStrictEqual([S.data.days[T].tfn, 'tf' in S.data.days[T]], [1, false]);
  // süre dolmadan: Telafi Turu önce, sonra yine deneme
  fresh();
  S.addTime(400, true);
  S.telafiYaz([['odd', 1]], T);
  assert.deepStrictEqual([S.yol(T).duraklar.map((d) => d.id).join(), S.gunIsi(T)], ['telafi,is', 'telafi']);
  S.telafiYaz([['fold', 2], ['odd', 2]], T);    // ikinci deneme: yeni yanlışlar önce, bekleyenler arkada
  assert.deepStrictEqual(S.telafiBekleyen(T), [['odd', 2], ['fold', 2], ['odd', 1]]);
  S.telafiBitti(T);
  assert.deepStrictEqual([S.yol(T).sira, S.gunIsi(T)], [0, 'deneme']);
  assert.strictEqual(S.telafiYaz([], T), 0, 'yanlışsız deneme Telafi Turu açmaz');
  assert.strictEqual(S.yol(T).duraklar.length, 1);
  // sınav günü ve eski programda Telafi Turu yok
  S.data.settings.sinav = T;
  assert.strictEqual(S.telafiYaz([['odd', 1]], T), 0);
  S.data.settings.sinav = '';
  U.YALNIZ_DENEME = false;
  try { assert.strictEqual(S.telafiYaz([['odd', 1]], T), 0); } finally { U.YALNIZ_DENEME = true; }
});

test('Usta sırası: geçilmiş Usta\'lı bölümler bölüm sırasıyla, biten tur sırayı ilerletir, liste bitince baştan', () => {
  fresh();
  assert.strictEqual(S.ustaSira(T), null, 'geçilmiş Usta\'lı bölüm yokken sıra yok');
  B.SEQ.forEach((id) => S.setStar(id, 1));       // bölümler geçildi (3 yıldız şartı aranmaz)
  const liste = S.ustaListe();
  assert.deepStrictEqual(liste, B.SEQ.filter((id) => B.USTA.indexOf(id) >= 0));
  assert.strictEqual(liste.length, B.USTA.length);
  assert.deepStrictEqual(S.ustaSira(T), { id: liste[0], no: 1, n: liste.length, bugun: 0 });
  S.ustaSiraBitti(liste[0], T);
  S.ustaSiraBitti(liste[1], T);
  assert.deepStrictEqual(S.ustaSira(T), { id: liste[2], no: 3, n: liste.length, bugun: 2 });
  const YARIN = U.addDays(T, 1);
  assert.deepStrictEqual(S.ustaSira(YARIN), { id: liste[2], no: 3, n: liste.length, bugun: 0 }, 'ertesi gün kaldığı yerden');
  S.ustaSiraBitti(liste[liste.length - 1], YARIN);
  assert.strictEqual(S.ustaSira(YARIN).id, liste[0], 'son türden sonra baştan');
  assert.strictEqual(S.ustaSira(T).id, liste[2], 'geçmiş güne sonraki günün kaydı karışmaz');
});

test('Usta etiketi: yapılmış tur mor kalır; başlanıp geçilmeyen tur geçilene kadar açık görünür', () => {
  fresh();
  B.SEQ.forEach((id) => S.setStar(id, 3));
  const L = S.ustaListe(), coz = () => Object.keys(S.ustaCozulen()).sort(), hepsi = L.slice().sort();
  const cevap = (id, ok) => S.recordAnswer(id, B.USTA_LV, ok, 5000, false, { baglam: 'u', bicim: '', sik: 0 });
  assert.deepStrictEqual(coz(), [], 'işaret yokken hiçbiri çözülmüş değil');
  L.forEach((id) => S.setUsta(id));
  assert.deepStrictEqual(coz(), hepsi);
  S.ustaSiraBitti(L[L.length - 1], T);
  assert.deepStrictEqual(coz(), hepsi, 'sıra baştan başlayınca yapılmışlar geri alınmaz');
  cevap(L[1], false);                            // tek cevapta yarım bırakıldı
  assert.deepStrictEqual(coz(), hepsi.filter((id) => id !== L[1]));
  assert.strictEqual(S.cat(L[1]).usta, 1, 'usta işareti silinmez');
  S.recordAnswer(L[2], 3, false, 5000, false, { baglam: 'd', bicim: '', sik: 0 });
  assert.ok(S.ustaCozulen()[L[2]], 'denemedeki yanlış Usta etiketini değiştirmez');
  cevap(L[1], true); S.setUsta(L[1]);
  assert.deepStrictEqual(coz(), hepsi, 'geçince yeniden mor');
  cevap(L[1], true);
  assert.ok(!S.ustaCozulen()[L[1]], 'aynı milisaniyede başlayan yeni tur da açık sayılır');
});

test('Usta etiketi: eski kayıtta yarım kalan son tur olaylardan bulunur; iki cihaz birleştirme', () => {
  const t0 = Date.UTC(2026, 11, 22, 19), ol = (an, id, ok) => [an, id, 4, 'u', ok, 5, 0, '', 0];
  const d = U.blank();
  ['pattern', 'sym', 'parts', 'stack', 'fold'].forEach((id) => { d.cats[id] = { seen: 9, ok: 5, ms: 0, recent: [], stars: [3, 3, 3], yz: 3, usta: 1 }; });
  d.olay = [0, 1, 2, 3, 4].map((i) => ol(t0 - 5 * 864e5 + i, 'stack', 0))     // programdan önceki tur sayılmaz
    .concat([0, 0, 0, 0, 0, 1].map((ok, i) => ol(t0 + i * 1000, 'parts', ok)))
    .concat([0, 1, 2, 3, 4, 5, 6].map((i) => ol(t0 + 864e5 + i * 1000, 'pattern', 1)))
    .concat([ol(t0 + 864e5 + 9000, 'sym', 0)]);
  const ham = JSON.parse(JSON.stringify(d));
  S.data = U.parse(d);
  assert.deepStrictEqual(Object.keys(S.ustaCozulen()).sort(), ['fold', 'pattern', 'stack']);
  assert.ok(Object.keys(S.data.cats).every((id) => S.data.cats[id].usta === 1));
  S.data.olay = [];
  S.data = U.parse(JSON.parse(JSON.stringify(S.data)));
  assert.ok(!S.ustaCozulen().sym, 'olaylar düşse de bilgi kayıtta kalır');
  S.setUsta('sym');                              // bir cihazda geçildi, öbüründe eski kayıt
  const a = JSON.parse(JSON.stringify(S.data)); a.ts = 1; ham.ts = 2;
  [[a, ham], [ham, a]].forEach((x) => {
    S.data = U.merge(U.parse(JSON.parse(JSON.stringify(x[0]))), U.parse(JSON.parse(JSON.stringify(x[1]))));
    assert.deepStrictEqual(Object.keys(S.ustaCozulen()).sort(), ['fold', 'pattern', 'stack', 'sym']);
  });
});

test('rozet: bitirilen deneme gün kaydına kalıcı yazılır; günde 4 deneme olsa da 10 gün sayılır', () => {
  S.data = U.blank();
  for (let g = 0; g < 12; g++) for (let k = 0; k < 4; k++) S.addExam({ date: U.addDays('2026-12-01', g), at: 0, n: 20, ok: 15, blank: 0, sec: 400 });
  assert.strictEqual(S.data.exams.length, 30, 'deneme listesi son 30 denemeyi tutar');
  assert.ok(new Set(S.data.exams.map((e) => e.date)).size < 10, 'liste tek başına 10 günü göstermez');
  assert.strictEqual(S.data.days['2026-12-01'].dn, 4);
  assert.strictEqual(B.Odul.summary(S.data, '2026-12-12').dailies, 12);
  assert.ok(B.Odul.award(S.data, '2026-12-12').includes('gorev10'));
  const m = U.merge(U.parse(JSON.parse(JSON.stringify(S.data))), U.parse(U.blank()));
  assert.strictEqual(m.days['2026-12-01'].dn, 4, 'iki cihaz birleşiminde korunur');
});

test('Telafi Turu cevapları olay kaydına bağlam "t" ile yazılır', () => {
  S.data = U.blank();
  S.recordAnswer('fold', 2, false, 14000, true, { baglam: 't', bicim: 'iki', sik: 1 });
  S.recordAnswer('odd', 1, true, 6000, false, { baglam: 'd', bicim: '', sik: 0 });
  assert.deepStrictEqual(S.data.olay.map((e) => e[1] + ':' + e[3]), ['fold:t', 'odd:d']);
  const geri = U.parse(JSON.parse(JSON.stringify(S.data)));
  assert.deepStrictEqual(geri.olay.map((e) => e[3]), ['t', 'd'], 'kayıt okunurken de atılmaz');
});

test('iki cihaz: Telafi Turu sayısı ve Usta sırası kaydı korunur', () => {
  const a = U.blank(), b = U.blank();
  a.ts = 2; b.ts = 1;
  a.days[T] = { n: 20, ok: 15, daily: false, tfn: 1, us: ['pattern'] };
  b.days[T] = { n: 60, ok: 50, daily: false, tfn: 2, us: ['pattern', 'sym'], tf: [['fold', 2]] };
  const m = U.merge(U.parse(a), U.parse(b));
  assert.deepStrictEqual([m.days[T].tfn, m.days[T].us, m.days[T].tf], [2, ['pattern', 'sym'], [['fold', 2]]]);
});

test('arayüz: deneme süresi ayrı yazılır, ana sayfa kartı deneme, eski yol bayrakla durur', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(/Store\.addTime\(cozmeSuresi\(ses\.items\) \/ 1000, ses\.mode === 'exam'\)/.test(app), 'logTime denemeyi ayrı yazar');
  assert.ok(/if \(y\.yalniz\) return denemeKart\(y\);/.test(app), 'ana sayfada yol yerine deneme kartı');
  assert.ok(/function denemeKart\(y\)[\s\S]{0,3500}data-act="exam-pick"/.test(app), 'kartın düğmesi deneme penceresini açar');
  assert.ok(/function denemeKart\(y\)[\s\S]{0,3500}data-act="telafi"[\s\S]{0,400}data-act="usta-sira"/.test(app), 'kart Telafi Turu ve Usta sırasına da götürür');
  assert.ok(/Store\.telafiYaz\(ses\.items\.filter\(\(it\) => it\.chosen !== it\.q\.answer\)/.test(app), 'deneme bitince yanlış ve boş sorulardan Telafi Turu yazılır');
  assert.ok(/ses\.mode === 'telafi'\) Store\.telafiBitti\(\)/.test(app), 'Telafi Turu bitince bekleyen liste silinir');
  assert.ok(/ses\.mode === 'telafi' \? 't'/.test(app), 'Telafi Turu cevabının olay bağlamı t');
  assert.ok(/!!ses\.usta && \(ustaVar\(ses\.cat\) \|\| \(Store\.yol\(\)\.bitti && Store\.ustaListe\(\)\.indexOf\(ses\.cat\) >= 0\)\)/.test(app), 'Usta sırasından oynanan tur "Tekrar oyna"da yine Usta turu');
  U.YALNIZ_DENEME = false;                      // eski program silinmedi: bayrak kapanınca yol geri gelir
  try {
    fresh();
    S.data.settings.sinav = T;                  // sınav günü: eski programda ısınma, iş, sen seç
    assert.deepStrictEqual(S.yol(T).duraklar.map((d) => d.id), ['isinma', 'is', 'sec']);
    assert.strictEqual(S.gunIsi(T), 'gorev');
  } finally { U.YALNIZ_DENEME = true; }
});
