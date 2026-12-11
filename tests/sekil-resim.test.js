// Bölüm şekillerinin Canva resimleri (2026-12-11): üstveri ile assets/sekil/ birebir aynı, üretilen sorulardaki her resim
// diskte var, bölüm takımları birbirinden ayrık, resim şekil olmayan bir hâl istenince hata atıyor.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const B = require('./load.js');
const S = B.Shapes;

const DIR = path.join(__dirname, '..', 'assets', 'sekil');
const DISK = new Set(fs.readdirSync(DIR).filter((f) => !f.startsWith('.')));

test('resim listesi assets/sekil/ içeriğiyle birebir aynı', () => {
  const list = S.resimListesi(), set = new Set(list);
  assert.strictEqual(set.size, list.length, 'listede aynı ad iki kez');
  assert.deepStrictEqual(list.filter((f) => !DISK.has(f)), [], 'diskte olmayan resim');
  assert.deepStrictEqual([...DISK].filter((f) => !set.has(f)), [], 'üstveride olmayan dosya');
  assert.strictEqual(list.length, 1278);
});

const BOLUM = ['equiv', 'balance', 'sudoku', 'code', 'cipher', 'count', 'diff', 'same', 'machine', 'mirror', 'analogy', 'odd'];
test('bölümlerin soruları hatasız üretiliyor ve her şekil resmi diskte var', () => {
  for (const id of BOLUM) {
    for (let lv = 1; lv <= 4; lv++) {
      for (let seed = 1; seed <= 200; seed++) {
        const where = id + ' s' + lv + ' #' + seed;
        let q;
        assert.doesNotThrow(() => { q = B.generate(id, lv, new B.RNG(seed)); }, where);
        const html = [q.stem || '', q.memo ? q.memo.html : '', q.explain || ''].concat(q.options.map((o) => o.html || '')).join('');
        S.resimAdresleri(html).forEach((a) => assert.ok(DISK.has(a.slice('assets/sekil/'.length)), where + ': ' + a));
      }
    }
  }
});

test('resimli bölümler gerçekten resim çiziyor; Şekil Benzetmesi vektör kalıyor', () => {
  const resimli = (id) => { for (let s = 1; s <= 60; s++) { const q = B.generate(id, 2, new B.RNG(s)); if (S.resimAdresleri(q.stem + q.options.map((o) => o.html).join('')).length) return true; } return false; };
  ['equiv', 'balance', 'sudoku', 'code', 'cipher', 'count', 'diff', 'same', 'mirror', 'odd'].forEach((id) => assert.ok(resimli(id), id));
  for (let lv = 1; lv <= 4; lv++) for (let s = 1; s <= 100; s++) {
    const q = B.generate('analogy', lv, new B.RNG(s));
    assert.deepStrictEqual(S.resimAdresleri(q.stem + q.options.map((o) => o.html).join('')), [], 'benzetme s' + lv + ' #' + s);
  }
});

test('bölüm takımları ayrık: bir şekil iki bölümde yok', () => {
  const T = S.SET;
  const bolum = {
    equiv: T.hazine, balance: T.kaplar, code: T.dedektif, cipher: T.alfabe, count: T.uzay, diff: T.giysi, same: T.spor,
    machine: T.alet.concat(T.tirmik, T.kap), mirror: T.aynaTam.concat(T.aynaDik), analogy: T.geoA.concat(T.duz, T.yuvarlak, T.basamak),
    odd: T.calgi.concat(T.deniz), sudoku: Object.values(T.oyun),
  };
  const sahip = {};
  Object.keys(bolum).forEach((b) => bolum[b].forEach((k) => {
    assert.ok(S.SHAPES[k], b + ': ' + k + ' tanımlı değil');
    assert.ok(!sahip[k] || sahip[k] === b, k + ' hem ' + sahip[k] + ' hem ' + b + ' takımında');
    sahip[k] = b;
  }));
  // resim şekillerin hepsi bir bölüme ait; Şekil Benzetmesi'ninkiler vektör
  Object.keys(S.SHAPES).filter((k) => S.SHAPES[k].img).forEach((k) => assert.ok(sahip[k] && sahip[k] !== 'analogy', k));
  bolum.analogy.forEach((k) => assert.ok(S.SHAPES[k].d && !S.SHAPES[k].img, k));
  ['maca', 'sinek', 'yapboz', 'ruzgargulu'].forEach((k) => assert.ok(!S.SHAPES[k], k + ' silinmeli'));
});

test('resmi olmayan renk, dolgu ya da çerçeve istenince hata; sağı solu eş resim aynalanmaz', () => {
  assert.throws(() => S.figSvg({ shape: 'piyon', color: 'red' }), /piyon/);   // satranç taşı yalnız kendi renginde
  assert.doesNotThrow(() => S.figSvg({ shape: 'piyon', color: 'yellow' }));
  assert.throws(() => S.figSvg({ shape: 'aski', color: 'red', fill: 'empty' }), /askı/);
  assert.throws(() => S.figSvg({ shape: 'kilit', color: 'red', fill: 'half' }));
  assert.throws(() => S.figSvg({ shape: 'kilit', color: 'red', cerceve: 'kesik' }));
  assert.throws(() => S.figSvg({ shape: 'kilit', color: 'red', cerceve: 'cift' }));
  assert.throws(() => S.figSvg({ shape: 'kilit', color: 'ink' }));
  assert.throws(() => S.figSvg({ shape: 'gitar', color: 'red', inner: { shape: 'davul', color: 'blue' } }), /gitar/);   // düz siluet yok
  assert.doesNotThrow(() => S.figSvg({ shape: 'yengec', color: 'red', inner: { shape: 'davul', color: 'blue' } }));
  assert.throws(() => S.figSvg({ shape: 'yengec', color: 'red', fill: 'empty', inner: { shape: 'davul', color: 'blue' } }));
  // dolguVar: vektör şekil her dolguyu çizer, resim şekil yalnız resmi olanı
  assert.ok(S.dolguVar('yamuk', 'dots') && S.dolguVar('circle', 'half'));
  assert.ok(S.dolguVar('tisort', 'dots') && !S.dolguVar('aski', 'empty') && S.dolguVar('aski', 'solid') && !S.dolguVar('gitar', 'half'));
  // sağı solu eş şekil (yengeç): ayna çıktıyı değiştirmez; sağı solu farklı (at) ve yarısı boyalı şekil aynalanır
  assert.strictEqual(S.figSvg({ shape: 'yengec', color: 'red', mirror: true }), S.figSvg({ shape: 'yengec', color: 'red' }));
  assert.notStrictEqual(S.figSvg({ shape: 'at', color: 'red', mirror: true }), S.figSvg({ shape: 'at', color: 'red' }));
  assert.notStrictEqual(S.figSvg({ shape: 'tisort', color: 'red', fill: 'half', mirror: true }), S.figSvg({ shape: 'tisort', color: 'red', fill: 'half' }));
  // dönme simetrisi kadar döndürülmez (halka 90°, kol saati 180°)
  assert.strictEqual(S.figSvg({ shape: 'halka', color: 'red', rot: 90 }), S.figSvg({ shape: 'halka', color: 'red' }));
  assert.strictEqual(S.figSvg({ shape: 'kolsaati', color: 'red', rot: 180 }), S.figSvg({ shape: 'kolsaati', color: 'red' }));
  assert.notStrictEqual(S.figSvg({ shape: 'kolsaati', color: 'red', rot: 90 }), S.figSvg({ shape: 'kolsaati', color: 'red' }));
  // resim çizimi: dudak ve parlaklık katmanı yok; tek dosya gömülü adresi kullanılır
  const h = S.figSvg({ shape: 'kilit', color: 'blue', fill: 'stripe' });
  assert.ok(h.includes('assets/sekil/kilit-blue-cizgi.webp?v=') && !h.includes('bz-lip') && !h.includes('bz-gloss'));
  S.RESIM.gomulu = { 'kilit-blue-cizgi.webp': 'data:image/webp;base64,AAAA' };
  try { assert.ok(S.figSvg({ shape: 'kilit', color: 'blue', fill: 'stripe' }).includes('href="data:image/webp;base64,AAAA"')); } finally { S.RESIM.gomulu = null; }
  // defs: kırpma yolu yalnız vektör şekillere
  assert.ok(S.defs().includes('bz-in-yamuk') && !S.defs().includes('bz-in-kilit'));
});
