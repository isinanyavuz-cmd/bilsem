/* Ödüller: unvanlar, rozetler, kayıtta saklanmaları ve iki cihaz birleşimi */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const B = require('./load.js');
const O = B.Odul, U = B.StoreUtil;

test('unvan toplam yıldızla yükselir, sonraki unvana kalan doğru', () => {
  assert.strictEqual(O.rankFor(0).i, 0);
  assert.strictEqual(O.rankFor(5).need, 1);
  assert.strictEqual(O.rankFor(6).name, 'Meraklı Kâşif');
  const top = O.rankFor(9999);
  assert.strictEqual(top.next, null);
  assert.strictEqual(top.p, 1);
  for (let i = 1; i < O.RANKS.length; i++) assert.ok(O.RANKS[i].min > O.RANKS[i - 1].min);
});

test('rozetler bir kez verilir ve kalır (haftalık hedef: haftada 4 gün)', () => {
  const d = U.blank();
  d.cats.pattern = { stars: [0, 0, 0], yz: 3, seen: 12, ok: 10, ms: 0, recent: [], skill: 1 };
  d.days = { '2026-12-01': { n: 5, ok: 4, daily: true }, '2026-12-02': { n: 3, ok: 3 }, '2026-12-03': { n: 2, ok: 2 }, '2026-12-04': { n: 1, ok: 1 } };
  const first = O.award(d, '2026-12-04');
  for (const id of ['ilk', 'gorev1', 'seri3', 'tam']) assert.ok(first.includes(id), id);
  assert.ok(!first.includes('zor') && !first.includes('dogru50'));
  assert.deepStrictEqual(O.award(d, '2026-12-04'), [], 'ikinci kez verilmez');
  assert.deepStrictEqual(O.award(d, '2026-12-20'), [], 'çalışılmayan haftada yeni rozet yok');
  assert.strictEqual(d.badges.seri3, '2026-12-04', 'kazanılan rozet kalır');
});

test('alan rozeti: alandaki her konudan yıldız gerekir', () => {
  const d = U.blank(), list = B.CATS.filter((c) => c.area === 'sozel');
  list.slice(1).forEach((c) => { d.cats[c.id] = { stars: [0, 0, 0], yz: 1, seen: 10, ok: 6, ms: 0, recent: [] }; });
  assert.ok(!O.award(d, '2026-12-03').includes('alan-sozel'));
  d.cats[list[0].id] = { stars: [0, 0, 0], yz: 2, seen: 10, ok: 8, ms: 0, recent: [] };
  assert.ok(O.award(d, '2026-12-03').includes('alan-sozel'));
});

test('yıldız kaydı yalnızca yeni kazanılan yıldızı döndürür', () => {
  const S = B.Store;
  S.data = U.blank();
  assert.strictEqual(S.setStar('pattern', 2), 2);
  assert.strictEqual(S.setStar('pattern', 1), 0);
  assert.strictEqual(S.setStar('pattern', 3), 1);
  assert.strictEqual(S.finishDaily(2), 2);
  assert.strictEqual(S.finishDaily(2), 0);
  assert.strictEqual(S.totalStars(), 5);
});

test('rozetler kayıtta kalır ve iki cihazda birleşir (erken gün)', () => {
  const a = U.parse(Object.assign(U.blank(), { ts: 2, badges: { ilk: '2026-12-02', seri3: '2026-12-03' } }));
  const b = U.parse(Object.assign(U.blank(), { ts: 1, badges: { ilk: '2026-12-01', tam: '2026-12-01' } }));
  const m = U.merge(a, b);
  assert.deepStrictEqual(m.badges, { ilk: '2026-12-01', seri3: '2026-12-03', tam: '2026-12-01' });
  assert.deepStrictEqual(U.parse(JSON.stringify(Object.assign(U.blank(), { badges: [1] }))).badges, {}, 'bozuk alan atılır');
});

test('üst üste doğru övgüsü yalnızca dönüm noktalarında', () => {
  assert.strictEqual(O.comboText(1), '');
  assert.strictEqual(O.comboText(2), '');
  assert.ok(O.comboText(3));
  assert.ok(O.comboText(5));
  assert.strictEqual(O.comboText(6), '');
  assert.ok(O.comboText(7));
  assert.ok(O.comboText(12));
});

test('her rozetin görseli var ve tek dosya sürümüne gömülebilir', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
  const ids = new Set();
  for (const b of O.BADGES) {
    assert.ok(!ids.has(b.id), 'yinelenen rozet ' + b.id); ids.add(b.id);
    assert.ok(b.name && b.how, b.id);
    if (b.art === 'flame') continue;
    const rel = 'assets/kil/' + b.art + '.webp';
    assert.ok(fs.existsSync(path.join(__dirname, '..', rel)), rel);
    assert.ok(app.includes("'" + rel + "'"), rel + ' app.js içinde tam yol olarak geçmeli');
  }
  assert.ok(O.BADGES.length >= 15);
});

test('Zorlu Tırmanış: bir turda zor soruların hepsi doğru; Zirve: 5 bölümde 3 yıldız', () => {
  const S = B.Store;
  S.data = U.blank();
  const d = S.data, ids = B.CATS.slice(0, 5).map((c) => c.id);
  ids.slice(0, 4).forEach((id) => S.setStar(id, 3));
  S.setStar(ids[4], 2);
  let got = O.award(d, '2026-12-03');
  assert.ok(!got.includes('zor') && !got.includes('enzor'));
  S.hardClear();
  got = O.award(d, '2026-12-03');
  assert.ok(got.includes('zor') && !got.includes('enzor'));
  S.setStar(ids[4], 3);
  got = O.award(d, '2026-12-03');
  assert.ok(got.includes('enzor'));
  assert.ok(!O.BADGES.some((b) => /En Zor|seviyede/.test(b.how)));
  /* tur sayacı bulut birleşiminde korunur */
  assert.strictEqual(U.merge(U.blank(), U.parse(JSON.stringify(d))).zorTam, 1);
});
