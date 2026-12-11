/* Bugünün yolu (araştırma raporu Y-01) ve deneme gününde tek iş deneme */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const U = B.StoreUtil, S = B.Store;
const T = '2026-12-09';

function fresh() {
  S.data = U.blank();
  S.data.days = { '2026-12-08': { n: 5, ok: 5, daily: true } };   // dün çalışılmış: ilk gün değil
  S.data.exams = [{ date: '2026-12-08', n: 20, ok: 15 }];          // dün deneme: bugün deneme günü değil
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
  assert.deepStrictEqual([y.bitti, y.duraklar.length], [true, 1]);
  // ertesi gün olağan üç duraklı yol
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
