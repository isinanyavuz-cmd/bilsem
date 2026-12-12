/* Şekil galerisi (sekiller.html): bütün şekiller bölüm bölüm görünür, kararlar denetim kurallarına uyar. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const B = require('./load.js');
const G = require('../js/sekil-galeri.js');
const { stamp } = require('../tools/surum.js');
const root = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const S = B.Shapes;

test('oyundaki her şekil ve kil resim galeride bir kez var ve çizilebiliyor', () => {
  const ids = G.tumSekiller().map((x) => x.s.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'aynı şekil iki kez');
  Object.keys(S.SHAPES).forEach((k) => assert.ok(ids.includes(k), k + ' galeride yok'));
  Object.keys(S.OBJ).forEach((k) => assert.ok(ids.includes('nesne-' + k), k + ' galeride yok'));
  G.tumSekiller().forEach(({ s }) => assert.match(S.figSvg(s.f), /<svg/, s.id));
});

test('her bölüm takımı kendi bölümünde görünür', () => {
  const b = (k) => G.bolumler().find((x) => x.key === k);
  const ids = (k) => b(k).gruplar.flatMap((g) => g.sekiller.map((s) => s.id));
  assert.deepStrictEqual(ids('sudoku').sort(), Object.values(S.SET.oyun).sort());
  assert.ok(S.SET.dedektif.every((k) => ids('code').includes(k)));
  assert.ok(S.SET.alfabe.every((k) => ids('cipher').includes(k)));
  assert.ok(S.SET.deniz.every((k) => ids('odd').includes(k)));
  assert.ok(S.SET.klasik.every((k) => ids('pattern').includes(k)));
  G.bolumler().forEach((x) => assert.ok(x.ad && x.ad !== x.key, x.key + ' adı yok'));
});

test('kararlar denetim koleksiyonunun kurallarına uyar (alanlar, karar değerleri, kimlik öneki)', () => {
  const rules = oku('firestore.rules');
  const blok = rules.slice(rules.indexOf('match /denetim/{id}'));
  const alanlar = blok.match(/hasOnly\(\[([^\]]*)\]\)/)[1].match(/'(\w+)'/g).map((x) => x.slice(1, -1));
  G.izin(true);
  const b = G.bolumler().find((x) => x.key === 'odd'), s = b.gruplar[0].sekiller[0];
  const r1 = G.sekilKarar(b, s, { karar: 'kaldir' });
  const r2 = G.sekilKarar(b, s, { not: 'çok küçük görünüyor' });
  const r3 = G.bolumNotu(b, 'genel not');
  [r1, r2, r3].forEach((r) => {
    assert.ok(r.id.startsWith('galeri-'));
    Object.keys(r).filter((k) => k !== 'id').forEach((k) => assert.ok(alanlar.includes(k), k + ' kurallarda yok'));
    assert.ok(['', 'kaldir'].includes(r.karar));
  });
  assert.strictEqual(r2.karar, 'kaldir', 'yorum yazmak kaldır kararını silmez');
  const oz = G.ozet();
  assert.match(oz, /Farklı Olan/);
  assert.match(oz, /\[KALDIR\]: çok küçük görünüyor/);
  assert.match(oz, /Açıklama: genel not/);
  assert.strictEqual(G.sayac().kaldir, 1);
  G.sekilKarar(b, s, { karar: '' });
  assert.strictEqual(G.sayac().kaldir, 0);
  G.izin(false);
  assert.strictEqual(G.sekilKarar(b, s, { karar: 'kaldir' }), null, 'girişsiz karar verilmez');
});

test('buluttan gelen kayıtlardan yalnız galeri kayıtları alınır; soru denetimi onları yok sayar', () => {
  assert.strictEqual(G.merge([{ id: 'pattern-1-1', at: 'z', karar: 'kaldir' }]), 0);
  assert.match(oku('js/denetim-bulut.js'), /indexOf\('galeri-'\) !== 0/);
});

test('sekiller.html damgaları güncel ve sayfa yönetici listesinde', () => {
  const page = oku('sekiller.html');
  assert.strictEqual(stamp(page, oku).html, page, 'node tools/surum.js çalıştır');
  assert.ok(require('../js/kullanici.js').PAGES.some((p) => p.href === 'sekiller.html'));
});
