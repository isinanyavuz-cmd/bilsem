// İkinci aşama bölümü (js/ikinci.js, js/ikinci-veri.js): üreteçler, veri ve kayıt.
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');
const U = B.StoreUtil, V = B.IkiVeri;
const URETEC = B.IKI.filter((c) => !c.oyun).map((c) => c.id);

test('ikinci aşama: birinci aşamanın tür listesine karışmaz', () => {
  B.IKI.forEach((c) => {
    assert.ok(!B.catById(c.id), c.id + ' B.CATS içinde olmamalı');
    assert.ok(!B.GEN[c.id], c.id + ' B.GEN içinde olmamalı');
    assert.strictEqual(B.turById(c.id), c);
    assert.ok(c.name && c.desc && c.tip && B.IKI_GRUP.some((g) => g.id === c.grup), c.id);
  });
  assert.strictEqual(B.turById('pattern'), B.catById('pattern'));
  assert.deepStrictEqual(Object.keys(B.GEN2).sort(), URETEC.slice().sort());
  assert.strictEqual(new Set(B.IKI.map((c) => c.id)).size, B.IKI.length);
});

test('ikinci aşama: her üreteç her seviyede geçerli ve tohumla aynı soruyu üretir', () => {
  URETEC.forEach((id) => {
    for (let lv = 1; lv <= 3; lv++) {
      for (let seed = 1; seed <= 120; seed++) {
        const q = B.generate(id, lv, new B.RNG(seed * 7919 + lv));
        assert.strictEqual(q.type, id);
        assert.ok(q.prompt && q.explain, id + ' metin');
        assert.ok(q.options.length >= 3 && q.options.length <= 4, id + ' şık sayısı');
        assert.strictEqual(new Set(q.options.map((o) => o.key)).size, q.options.length, id + ' şıklar farklı olmalı (tohum ' + seed + ')');
        assert.ok(q.answer >= 0 && q.answer < q.options.length);
        const q2 = B.generate(id, lv, new B.RNG(seed * 7919 + lv));
        assert.strictEqual(JSON.stringify(q2), JSON.stringify(q), id + ' belirlenimci olmalı');
      }
    }
  });
});

test('ikinci aşama: dinleme soruları sesli metin ve yazılı yedek taşır', () => {
  ['i_sayi', 'i_hikaye', 'i_yonerge'].forEach((id) => {
    for (let seed = 1; seed <= 60; seed++) {
      const d = B.generate(id, 1 + (seed % 3), new B.RNG(seed)).dinle;
      assert.ok(d && d.baslik && d.yazi, id);
      assert.ok(Array.isArray(d.metin) && d.metin.length && d.metin.every((m) => typeof m === 'string' && m), id);
    }
  });
});

test('Sesli Sayılar: cevap, okunan rakamların istenen sırasıdır ve rakamlar tekrar etmez', () => {
  const AD = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  for (let lv = 1; lv <= 3; lv++) {
    for (let seed = 1; seed <= 200; seed++) {
      const q = B.generate('i_sayi', lv, new B.RNG(seed * 31 + lv));
      const okunan = q.dinle.metin.map((m) => AD.indexOf(m));
      assert.ok(okunan.every((d) => d >= 0), 'rakam adı: ' + q.dinle.metin.join(' '));
      assert.strictEqual(new Set(okunan).size, okunan.length);
      const mod = q.key.split(':')[0];
      const beklenen = mod === 'ters' ? okunan.slice().reverse() : mod === 'sirali' ? okunan.slice().sort((a, b) => a - b) : okunan;
      assert.ok(okunan.every((d) => d >= 1), 'sıfır okunmaz');
      assert.strictEqual(B.seritCevap(q, Number(beklenen.join(''))), q.answer, 'mod ' + mod);
      assert.strictEqual(q.seritN, okunan.length);
      assert.ok(B.seritMi(q));
    }
  }
});

test('Labirent: mor top yalnız doğru kapıya ulaşır', () => {
  for (let lv = 1; lv <= 3; lv++) {
    for (let seed = 1; seed <= 150; seed++) {
      const q = B.generate('i_labirent', lv, new B.RNG(seed * 53 + lv)), L = q.meta.L;
      assert.deepStrictEqual(B.labirentUlas(L), [L.dogru], 'tohum ' + seed);
    }
  }
});

test('ikinci aşama verisi: kelimeler tek kümede, bilgi sorularının şıkları tutarlı', () => {
  const gor = {};
  V.KUME.forEach((k) => {
    assert.ok(k.uyeler.length >= 4, k.id + ' en az 4 üye');
    k.uyeler.forEach((u) => { assert.ok(!gor[u], u + ' iki kümede: ' + gor[u] + ', ' + k.id); gor[u] = k.id; });
  });
  V.BILGI.forEach((b) => {
    assert.ok(b.s && b.c && Array.isArray(b.y) && b.y.length >= 3, b.s);
    assert.ok(b.y.indexOf(b.c) < 0 && new Set(b.y).size === b.y.length, b.s);
  });
  V.SIRA.forEach((z) => assert.ok(z.length >= 4 && new Set(z).size === z.length));
});

test('Hızlı Eşleme ve sözlü prova', () => {
  const rng = new B.RNG(5);
  const sim = B.ikiSimgeler(rng);
  assert.strictEqual(sim.length, B.IKI_SIMGE);
  assert.strictEqual(new Set(sim).size, sim.length);
  assert.strictEqual(B.ikiHizPuan(12, 3), 9);
  assert.strictEqual(B.ikiHizPuan(1, 5), 0);
  for (let s = 1; s <= 40; s++) {
    const list = B.ikiSozlu(new B.RNG(s));
    assert.ok(list.length >= 5);
    list.forEach((m) => assert.ok(m.baslik && m.sor && m.cevap, JSON.stringify(m)));
  }
});

test('ikinci aşama kaydı: ayrı tutulur, bozuk veri temizlenir, iki cihaz birleşir', () => {
  const S = B.Store;
  S.data = U.blank();
  assert.deepStrictEqual(S.data.iki, U.ikiBlank());
  const once = JSON.stringify(S.data.cats);
  assert.strictEqual(S.ikiCevap('pattern', true, 1000), false);
  S.ikiCevap('i_sayi', true, 4000);
  S.ikiCevap('i_sayi', false, 6000);
  assert.strictEqual(JSON.stringify(S.data.cats), once, 'birinci aşama kayıtları değişmemeli');
  const c = S.data.iki.cats.i_sayi;
  assert.deepStrictEqual([c.seen, c.ok, c.ms, c.recent], [2, 1, 10000, [1, 0]]);
  const y0 = S.totalStars();
  assert.strictEqual(S.ikiYildiz('i_sayi', 2), 2);
  assert.strictEqual(S.ikiYildiz('i_sayi', 1), 0);
  assert.strictEqual(S.totalStars(), y0 + 2);
  assert.strictEqual(S.ikiHiz(14), true);
  assert.strictEqual(S.ikiHiz(9), false);
  assert.deepStrictEqual([S.data.iki.hiz.best, S.data.iki.hiz.n, S.data.iki.hiz.son], [14, 2, [14, 9]]);

  const n = U.normIki({ cats: { i_sayi: { seen: 5, ok: 99, recent: 'x', yz: 7 }, yok: { seen: 3 }, i_bilgi: null }, hiz: { best: -4, son: 'a' } });
  assert.deepStrictEqual(Object.keys(n.cats), ['i_sayi']);
  assert.ok(n.cats.i_sayi.ok <= 5 && n.cats.i_sayi.yz <= 3 && Array.isArray(n.cats.i_sayi.recent));
  assert.strictEqual(n.hiz.best, 0);
  assert.deepStrictEqual(U.normIki(null), U.ikiBlank());

  const a = { cats: { i_sayi: { seen: 10, ok: 8, ms: 1, recent: [1], yz: 1, at: 5 } }, hiz: { best: 12, n: 2, son: [12] } };
  const b = { cats: { i_sayi: { seen: 4, ok: 4, ms: 1, recent: [1], yz: 3, at: 9 }, i_bilgi: { seen: 2, ok: 1, ms: 1, recent: [0, 1], yz: 0, at: 1 } }, hiz: { best: 20, n: 1, son: [20] } };
  const m = U.ikiBirles(a, b);
  assert.strictEqual(m.cats.i_sayi.seen, 10);
  assert.strictEqual(m.cats.i_sayi.yz, 3);
  assert.strictEqual(m.cats.i_bilgi.seen, 2);
  assert.strictEqual(m.hiz.best, 20);
});
