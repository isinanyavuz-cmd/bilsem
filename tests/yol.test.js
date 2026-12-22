/* Bugünün yolu (araştırma raporu Y-01) ve deneme gününde tek iş deneme */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const U = B.StoreUtil, S = B.Store;
U.YALNIZ_DENEME = false;   // eski program (Bugünün yolu, Günün Görevi, ek görev): 2026-12-22'de gizlendi, kuralları duruyor; yeni program tests/yalniz-deneme.test.js
const DD = S.denemeDurum;   // deneme sınırı ayarı kalktı (2026-12-20); deneme günü olmayan yolu denemek için günün denemesi taklit edilir
const denemeYok = (yok) => { S.denemeDurum = yok ? () => ({ ok: false, kisa: true, sonGunler: true }) : DD; };
const T = '2026-12-09';

function fresh() {
  S.data = U.blank();
  S.data.days = { '2026-12-08': { n: 5, ok: 5, daily: true } };   // dün çalışılmış: ilk gün değil
  S.data.exams = [{ date: '2026-12-08', n: 20, ok: 15 }];
  denemeYok(true);   // 2026-12-13'ten beri deneme her gün; üç duraklı yol deneme yokken (veli kapattı, son 3 gün)
  return S;
}
const hepsiGecti = (yz) => B.SEQ.forEach((id) => S.setStar(id, yz || 1));
const sn = (id, sec, n) => { for (let i = 0; i < (n || 5); i++) S.recordAnswer(id, 3, true, sec * 1000); };
const ozet = (y) => y.duraklar.map((d) => d.id + '=' + (d.is ? d.is.key : d.secenek.map((s) => s.key).join('|')) + (d.tamam ? '✓' : '')).join(' ');

test('yol: bölümler sürerken durak 2 sıradaki bölüm; ısınma bitince sıra durak 2', () => {
  fresh();
  let y = S.yol(T);
  assert.deepStrictEqual(y.duraklar.map((d) => d.id), ['isinma', 'is', 'sec']);
  assert.strictEqual(y.sira, 0);
  assert.strictEqual(y.duraklar[1].is.key, 'cat:' + B.SEQ[0] + ':sira');
  S.day(T).daily = true;
  y = S.yol(T);
  assert.strictEqual(y.sira, 1);
  // durak 3 seçenekleri: Usta açık değilken Sayı Hafızası kilitli olabilir; "istediğin bölüm" hep var
  assert.strictEqual(y.duraklar[2].secenek.slice(-1)[0].kind, 'bolumler');
});

test('yol: bölümler bitince taçsız Usta türü, en az taçlı alandan ve en hızlı olandan', () => {
  fresh();
  hepsiGecti(1);
  // Usta açık değilken (3 yıldız yok): en çok yıldızlı taçsız Usta türünde yıldız turu
  S.setStar('parts', 2);
  assert.strictEqual(S.yol(T).duraklar[1].is.key, 'cat:parts:yildiz');
  // Usta'dan bekletilen tür (USTA_BEKLE: 2026-12-10'dan beri yalnız Görsel Hafıza) 3 yıldızlı olsa da yola Usta turu olarak girmez
  assert.ok(B.USTA_BEKLE.includes('memory'));
  S.setStar('memory', 3);
  assert.strictEqual(S.yol(T).duraklar[1].is.key, 'cat:parts:yildiz');
  // 3 yıldızlı iki Usta türü: hızlı olan önce
  S.setStar('stack', 3); S.setStar('code', 3);
  sn('stack', 40); sn('code', 12);
  assert.strictEqual(S.yol(T).duraklar[1].is.key, 'usta:code:usta');
  // code'un alanında taç varsa öbür alandaki tür öne geçer
  const alan = B.catById('code').area, komsu = B.CATS.find((c) => c.area === alan && c.id !== 'code' && B.USTA.includes(c.id));
  if (komsu) { S.setStar(komsu.id, 3); S.data.cats[komsu.id].usta = 1; }
  if (B.catById('stack').area !== alan) assert.strictEqual(S.yol(T).duraklar[1].is.key, 'usta:stack:usta');
});

test('yol: hepsi taçlıysa en zayıf türde güçlendirme', () => {
  fresh();
  hepsiGecti(3);
  B.USTA.forEach((id) => { S.data.cats[id].usta = 1; });
  B.CATS.forEach((c) => sn(c.id, 10));
  for (let i = 0; i < 8; i++) S.recordAnswer('equiv', 3, false, 30000);
  assert.strictEqual(S.yol(T).duraklar[1].is.key, 'cat:equiv:guclendir');
});

test('yol: durak 2 bitince gün içinde değişmez; durak 3 ancak durak 2\'den sonraki turla biter', () => {
  fresh();
  hepsiGecti(3);
  S.day(T).daily = true;
  const k = S.yol(T).duraklar[1].is.key;
  assert.ok(/^usta:/.test(k), k);
  const id = k.split(':')[1];
  // durak 2'den önce başlayan başka bir tur durak 3'ü bitirmez
  assert.strictEqual(S.yolTur('cat', 'pattern', { key: k, y2: false }, T), 0);
  assert.strictEqual(S.yolTur('usta', id, { key: k, y2: false }, T), 2);
  S.data.cats[id].usta = 1;   // tur geçildi, taç geldi: kural artık başka türü seçer ama yol değişmez
  let y = S.yol(T);
  assert.strictEqual(y.duraklar[1].is.key, k);
  assert.ok(y.duraklar[1].tamam);
  assert.strictEqual(y.sira, 2);
  assert.ok(!y.duraklar[2].secenek.some((s) => s.kind === 'usta' && s.id === id), 'seçeneklerde aynı Usta turu yok');
  assert.strictEqual(S.yolTur('cat', 'odd', { key: k, y2: true }, T), 3);
  y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.sira, y.duraklar[3].id], [false, 3, 'ek'], 'süre dolmadan gün kapanmaz');
  S.day(T).sure = U.GUN_DK * 60;
  y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.sira], [true, -1]);
  assert.strictEqual(S.yolTur('cat', 'odd', { key: k, y2: true }, T), 0, 'bir kez');
  // iki cihaz birleşirken biten duraklar korunur
  const a = U.parse(JSON.stringify(S.data)), b = U.parse(JSON.stringify(Object.assign(JSON.parse(JSON.stringify(S.data)), { ts: (S.data.ts || 0) + 5 })));
  delete b.days[T].y2; delete b.days[T].y3; b.days[T].n = 99;
  const m = U.merge(a, b);
  assert.deepStrictEqual([m.days[T].y2, m.days[T].y3], [k, 'cat:odd']);
});

test('yol: Sayı Hafızası bu hafta azsa seçenekte, çoksa en yavaş tür', () => {
  fresh();
  hepsiGecti(3);
  S.day(T).daily = true;
  B.CATS.forEach((c) => sn(c.id, 10));
  sn('machine', 55);
  const sec = () => S.yol(T).duraklar[2].secenek.map((s) => s.key);
  assert.ok(sec().includes('cat:span:span'), ozet(S.yol(T)));
  S.data.cats.span.hist.forEach((h) => { h[4] = Date.now(); });
  sn('span', 10, 6);   // bu hafta 11 cevap
  assert.ok(sec().includes('cat:machine:yavas'), sec().join(' '));
  assert.strictEqual(sec().length, 3);
});

test('deneme günü: tek iş deneme, Günün Görevi\'nin yerine geçer; yol tek duraklı', () => {
  fresh();
  denemeYok(false);
  hepsiGecti(1);
  S.data.days = { '2026-11-20': { n: 5 }, '2026-12-08': { n: 5, daily: true } };
  S.data.exams = [{ date: '2026-12-05', n: 20, ok: 15 }];
  assert.strictEqual(S.gunIsi(T), 'deneme', 'deneme gününde ısınma beklenmez');
  let y = S.yol(T);
  assert.strictEqual(ozet(y), 'is=exam::deneme');
  assert.strictEqual(y.sira, 0);
  S.day(T).daily = true;                       // Günün Görevi isteyerek oynansa da günün işi deneme kalır
  assert.strictEqual(S.gunIsi(T), 'deneme');
  assert.strictEqual(S.yol(T).bitti, false);
  S.addExam({ date: T, n: 20, ok: 15 });
  assert.strictEqual(S.gunIsi(T), null, 'denemeden sonra o gün zorunlu iş yok');
  y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.duraklar.map((d) => d.id)], [false, ['ek']], 'deneme bitince durak yoldan kalkar; süre dolmadıysa ek görev');
  S.day(T).sure = U.GUN_DK * 60;
  y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.duraklar.length], [true, 0]);
  S.addExam({ date: T, n: 10, ok: 8 });        // ek deneme serbest, yol değişmez
  // günün denemesi bekliyor mu: yönlendirme kapalı ya da ilk gün olsa da yol durağıyla aynı (Codex PR 117)
  { const g = U.addDays(T, 1); assert.strictEqual(S.gunDenemesiBekliyor(T), false);
    assert.strictEqual(S.gunDenemesiBekliyor(g), true);
    S.data.settings.yonlendir = false;
    assert.deepStrictEqual([S.gunIsi(g), S.gunDenemesiBekliyor(g)], [null, true]);
    S.data.settings.yonlendir = true; }
  assert.deepStrictEqual([S.yol(T).bitti, S.gunIsi(T)], [true, null]);
  // ertesi gün yine deneme (her gün); deneme kapalıyken olağan üç duraklı yol
  assert.deepStrictEqual(S.yol(U.addDays(T, 1)).duraklar.map((d) => d.id), ['is']);
  denemeYok(true);
  assert.deepStrictEqual(S.yol(U.addDays(T, 1)).duraklar.map((d) => d.id), ['isinma', 'is', 'sec']);
});

test('yolun her durağının ve seçeneğinin anahtarı var (Başla düğmesi data-key ile çalışır)', () => {
  const S = B.Store, U = B.StoreUtil;
  S.data = U.blank();
  S.data.days = { '2026-12-07': { n: 50 } };
  const bak = (gun) => S.yol(gun).duraklar.forEach((x) => {
    (x.secenek || [x.is]).forEach((o) => assert.ok(o && typeof o.key === 'string' && o.key.split(':').length === 3, 'anahtarsız durak: ' + JSON.stringify(o)));
  });
  bak('2026-12-10');
  B.SEQ.forEach((id) => S.setStar(id, 3));
  S.data.exams = [{ date: '2026-12-09', n: 20, ok: 15 }];
  bak('2026-12-10');
  bak('2026-12-12');
});

test('zorunlu süre: yol 30 dakikadan önce biterse gün kapanmaz, süre dolana kadar ek görev gelir', () => {
  fresh();
  hepsiGecti(1);
  assert.strictEqual(U.GUN_DK, 30);
  const d = S.day(T);
  d.daily = true; d.sure = 5 * 60;
  const k2 = S.yol(T).duraklar[1].is.key;
  S.yolTur(k2.split(':')[0], k2.split(':')[1], { key: k2, y2: false }, T);
  S.yolTur('cat', 'odd', { key: k2, y2: true }, T);
  let y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.sira, y.kalan], [false, 3, 25 * 60]);
  const e1 = y.duraklar[3];
  assert.deepStrictEqual([e1.id, e1.no, e1.tamam], ['ek', 1, false]);
  assert.ok(e1.is && e1.is.key.split(':').length === 3, ozet(y));
  // ek görev biter: sayaç artar, sıradaki ek görev aynı tür olmaz
  assert.strictEqual(S.yolTur(e1.is.kind, e1.is.id, { key: k2, y2: true, ek: true }, T), 4);
  d.sure += 4 * 60;
  y = S.yol(T);
  const e2 = y.duraklar[3];
  assert.strictEqual(e2.no, 2);
  assert.notStrictEqual(e2.is.kind + ':' + e2.is.id, e1.is.kind + ':' + e1.is.id, ozet(y));
  assert.strictEqual(S.data.days[T].ek, 1);
  // ek görev olmayan tur (ör. aynı gün tekrar) sayaç artırmaz
  assert.strictEqual(S.yolTur('cat', 'odd', { key: k2, y2: true }, T), 0);
  // süre dolunca gün biter
  d.sure = U.GUN_DK * 60;
  y = S.yol(T);
  assert.deepStrictEqual([y.bitti, y.kalan, y.duraklar.length], [true, 0, 3]);
  // iki cihaz: ek sayısı büyük olan korunur
  const a = U.parse(JSON.stringify(S.data)), b = U.parse(JSON.stringify(S.data));
  b.days[T].ek = 3; b.days[T].ekSon = 'cat:pattern'; b.ts = (a.ts || 0) + 5; delete a.days[T].ek;
  const m = U.merge(a, b);
  assert.deepStrictEqual([m.days[T].ek, m.days[T].ekSon], [3, 'cat:pattern']);
});

test('zorunlu süre: bölümler bitmediyse ek görev sıradaki bölüm', () => {
  fresh();
  const d = S.day(T);
  d.daily = true;
  const k2 = S.yol(T).duraklar[1].is.key;
  const id2 = k2.split(':')[1];
  S.setStar(id2, 2);
  S.yolTur('cat', id2, { key: k2, y2: false }, T);
  S.yolTur('cat', id2, { key: k2, y2: true }, T);
  const e = S.yol(T).duraklar[3];
  const nx = B.nextToPlay(S.data.cats, S.data.eskiAcik);
  assert.strictEqual(e.is.key, 'cat:' + nx.id + ':sira');
});

test('zorunlu süre: deneme gününde ek görev durak 2 sayılmaz; birleştirmede son ek görev korunur', () => {
  fresh();
  denemeYok(false);
  hepsiGecti(1);
  S.data.days = { '2026-11-20': { n: 5 }, '2026-12-08': { n: 5, daily: true } };
  S.data.exams = [{ date: '2026-12-05', n: 20, ok: 15 }, { date: T, n: 20, ok: 15 }];
  S.day(T).sure = 10 * 60;
  const y = S.yol(T), e = y.duraklar[0];
  assert.strictEqual(e.id, 'ek');   // günün denemesi bitince durak kalktı, ek görev ilk sırada (2026-12-20)
  assert.strictEqual(S.yolTur(e.is.kind, e.is.id, { key: e.is.key, y2: false, ek: true }, T), 4);
  assert.deepStrictEqual([S.data.days[T].ek, S.data.days[T].y2], [1, undefined]);
  assert.strictEqual(S.yol(T).duraklar[0].no, 2);
  const o = { n: 5, ek: 3, ekSon: 'cat:pattern' }, n = { n: 10 };
  const a = U.blank(), b = U.blank();
  a.days[T] = o; b.days[T] = n; b.ts = (a.ts || 0) + 5;
  const m = U.merge(U.parse(JSON.stringify(a)), U.parse(JSON.stringify(b)));
  assert.deepStrictEqual([m.days[T].ek, m.days[T].ekSon], [3, 'cat:pattern']);
});
