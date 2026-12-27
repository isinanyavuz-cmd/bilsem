/* Sınav Provası (Store.provaZayif, Store.provaPlan): sorular çocuğun son cevaplarına göre seçilir. Kayıtlar uydurmadır. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const S = B.Store, U = B.StoreUtil;
const core = B.CATS.filter((c) => c.core).map((c) => c.id);

/* durum: { tür: [doğru oranı, saniye, kademe] }; verilmeyen türler güçlü (hepsi doğru, 15 sn, Zor) */
function kur(durum) {
  S.data = U.blank();
  B.CATS.forEach((c) => {
    const [acc, sn, lv] = (durum && durum[c.id]) || [1, 15, 3];
    for (let i = 0; i < 10; i++) S.recordAnswer(c.id, lv, i < acc * 10, sn * 1000, false);
  });
}

test('zorlanılan türler: yanlışı çok ya da yavaş olan; az cevaplı tür ve Usta cevapları sayılmaz', () => {
  kur({ equiv: [0.5, 30, 3], fruit: [1, 55, 3], view: [0.7, 20, 3], cipher: [0.8, 25, 3] });
  for (let i = 0; i < 10; i++) S.recordAnswer('matrix', 4, false, 30000, false);   // Usta'da zorlanıyor, Zor'da iyi
  S.data.cats.net.hist = S.data.cats.net.hist.slice(0, 2).map((h) => [h[0], 0, 50, 0, h[4]]);
  assert.deepStrictEqual(S.provaZayif().map((x) => x.id), ['equiv', 'view', 'fruit']);
  assert.ok(Math.abs(S.provaZayif()[0].acc - 0.5) < 1e-9);
});

test('prova: 30 soru, zorlanılan türlerden ikişer, bütün asıl türler, kolay başlar ve güvenle biter', () => {
  const zayif = { equiv: [0.4, 40, 3], view: [0.5, 20, 3], net: [0.6, 25, 2], fruit: [1, 55, 3], machine: [0.9, 50, 3], roll: [0.7, 10, 3] };
  [null, { equiv: [0.4, 40, 3] }, zayif].forEach((d) => {
    kur(d);
    const z = S.provaZayif().map((x) => x.id);
    assert.ok(z.length <= U.PROVA_ZAYIF);
    for (let seed = 1; seed <= 60; seed++) {
      const p = S.provaPlan(new B.RNG(seed)), n = {};
      p.forEach((x) => { n[x.type] = (n[x.type] || 0) + 1; });
      assert.strictEqual(p.length, U.PROVA_N);
      Object.keys(n).forEach((id) => assert.strictEqual(n[id], z.includes(id) ? 2 : 1, id));
      z.forEach((id) => assert.strictEqual(n[id], 2, id));
      core.forEach((id) => assert.ok(n[id], id + ' eksik'));
      p.forEach((x, i) => { assert.ok(x.level >= 1 && x.level <= 3); if (i) assert.notStrictEqual(x.type, p[i - 1].type); });
      assert.ok(p.slice(0, 3).every((x) => x.level === 1 && !z.includes(x.type)), 'ısınma');
      assert.ok(p.slice(-2).every((x) => x.level <= 2 && !z.includes(x.type)), 'bitiş');
      const orta = p.slice(3, -2).map((x) => x.level);
      assert.deepStrictEqual(orta, orta.slice().sort(), 'arası kolaydan zora');
    }
  });
});

test('hiç kaydı olmayan çocukta da çalışır: 30 ayrı tür, Kolay', () => {
  S.data = U.blank();
  B.CATS.forEach((c) => S.cat(c.id));   // veli paneli açılınca çözülmemiş türlere de boş kayıt açılır
  const p = S.provaPlan(new B.RNG(3));
  assert.strictEqual(new Set(p.map((x) => x.type)).size, 30);
  assert.ok(p.every((x) => x.level === 1));
  assert.strictEqual(B.makeRound(p, new B.RNG(3)).length, 30);
});
