// İkinci aşama programı (StoreUtil.IKI_PROGRAM): günün işi 3 ayrı ikinci aşama etkinliği; deneme isteğe bağlı.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const B = require('./load.js');
const S = B.Store, U = B.StoreUtil;
const T = '2027-01-05', DUN = '2027-01-04';

function kur() {
  S.data = U.blank();
  S.data.days[DUN] = { n: 10, ok: 8, daily: true };   // önceki gün çalışılmış: yönlendirme uygulanır
}
const ac = (fn) => { U.IKI_PROGRAM = true; try { fn(); } finally { U.IKI_PROGRAM = false; } };

test('yayındaki program ikinci aşama programıdır (testler önceki programı dener)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'store.js'), 'utf8');
  assert.ok(/IKI_PROGRAM: true/.test(src));
  assert.strictEqual(U.IKI_GUN_N, 3);
});

test('günün işi: 3 ayrı etkinlik bitince gün kapanır, aynı etkinlik bir kez sayılır', () => ac(() => {
  kur();
  assert.strictEqual(S.gunIsi(T), 'iki');
  let y = S.yol(T);
  assert.ok(y.iki && y.yalniz && y.sinavGunu && !y.bitti && y.duraklar.length === 0);
  assert.strictEqual(S.ikiBitir('i_sayi', T), true);
  assert.strictEqual(S.ikiBitir('i_sayi', T), false);
  assert.strictEqual(S.ikiBitir('pattern', T), false);
  assert.strictEqual(S.ikiGun(T).n, 1);
  S.ikiBitir('i_bilgi', T);
  assert.strictEqual(S.gunIsi(T), 'iki');
  S.ikiBitir('i_hiz', T);
  const g = S.ikiGun(T);
  assert.deepStrictEqual([g.n, g.bitti, g.yapilan], [3, true, ['i_sayi', 'i_bilgi', 'i_hiz']]);
  assert.strictEqual(S.gunIsi(T), null);
  assert.strictEqual(S.yol(T).bitti, true);
  assert.strictEqual(S.ikiGun('2027-01-06').n, 0, 'ertesi gün sıfırdan başlar');
}));

test('öneri: ilk öneri dinleme grubundan, gruplar karışık, bugün yapılan önerilmez, eski oynanan önce', () => ac(() => {
  kur();
  let g = S.ikiGun(T);
  assert.strictEqual(g.oner.length, B.IKI.length);
  assert.strictEqual(new Set(g.oner).size, g.oner.length);
  assert.strictEqual(B.ikiById(g.oner[0]).grup, 'dinle');
  assert.strictEqual(new Set(g.oner.slice(0, 3).map((id) => B.ikiById(id).grup)).size, 3, 'ilk üç öneri üç ayrı gruptan');
  S.ikiBitir(g.oner[0], T);
  const g2 = S.ikiGun(T);
  assert.ok(g2.oner.indexOf(g.oner[0]) < 0);
  assert.notStrictEqual(B.ikiById(g2.oner[0]).grup, 'dinle', 'dinleme yapıldıysa sıradaki başka gruptan');
  // ertesi gün: dün oynanan dinleme etkinliği en sona kalır, başka bir dinleme etkinliği önerilir
  const y = S.ikiGun('2027-01-06');
  assert.strictEqual(B.ikiById(y.oner[0]).grup, 'dinle');
  assert.notStrictEqual(y.oner[0], g.oner[0]);
}));

test('deneme isteğe bağlı: günün denemesi beklemez, Telafi Turu yazılmaz', () => ac(() => {
  kur();
  assert.strictEqual(S.gunDenemesiBekliyor(T), false);
  assert.strictEqual(S.telafiYaz([['odd', 1]], T), 0);
  assert.deepStrictEqual(S.telafiBekleyen(T), []);
}));

test('yönlendirme kapalıysa ve ilk çalışma gününde bölümler beklemez', () => ac(() => {
  kur();
  S.data.settings.yonlendir = false;
  assert.strictEqual(S.gunIsi(T), null);
  S.data = U.blank();
  assert.strictEqual(S.gunIsi(T), null);
}));

test('bayrak kapalıyken önceki program aynen çalışır; gün kaydı iki cihazda birleşir', () => {
  kur();
  assert.strictEqual(S.yol(T).iki, undefined);
  assert.notStrictEqual(S.gunIsi(T), 'iki');
  const a = U.blank(), b = U.blank();
  a.days[T] = { n: 5, ok: 4, ik: ['i_sayi', 'i_bilgi'] };
  b.days[T] = { n: 3, ok: 3, ik: ['i_bilgi', 'i_hiz'] };
  const m = U.merge(a, b);
  assert.deepStrictEqual(m.days[T].ik.slice().sort(), ['i_bilgi', 'i_hiz', 'i_sayi']);
});
