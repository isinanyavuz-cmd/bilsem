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
  assert.strictEqual(list.length, 1488);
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

test('resimli bölümler gerçekten resim çiziyor; Benzetme, Farklı Olan, Mini Sudoku ve Ayna vektör', () => {
  const resimli = (id) => { for (let s = 1; s <= 60; s++) { const q = B.generate(id, 2, new B.RNG(s)); if (S.resimAdresleri(q.stem + q.options.map((o) => o.html).join('')).length) return true; } return false; };
  ['equiv', 'balance', 'code', 'cipher', 'count', 'diff', 'same', 'rotate'].forEach((id) => assert.ok(resimli(id), id));
  // 2026-12-12: Farklı Olan sade geometri, Mini Sudoku renkli daire, Ayna kadranlı nesneler; hepsi vektör
  ['analogy', 'odd', 'sudoku', 'mirror'].forEach((id) => { for (let lv = 1; lv <= 4; lv++) for (let s = 1; s <= 60; s++) {
    const q = B.generate(id, lv, new B.RNG(s));
    assert.deepStrictEqual(S.resimAdresleri(q.stem + q.options.map((o) => o.html).join('')), [], id + ' s' + lv + ' #' + s);
  } });
});

test('bölüm takımları ayrık: bir şekil iki bölümde yok', () => {
  // her oyunun tek şekil grubu (S.GRUP, 2026-12-12); tam denetim tests/grup.test.js
  const bolum = {};
  Object.keys(S.GRUP).forEach((b) => { bolum[b] = S.grupSekilleri(b).sekil; });
  const sahip = {};
  Object.keys(bolum).forEach((b) => bolum[b].forEach((k) => {
    assert.ok(S.SHAPES[k], b + ': ' + k + ' tanımlı değil');
    assert.ok(!sahip[k] || sahip[k] === b || S.ORTAK.includes(k), k + ' hem ' + sahip[k] + ' hem ' + b + ' takımında');
    sahip[k] = b;
  }));
  // resim şekillerin hepsi bir bölüme ait (yedekte duranlar dışında); Şekil Benzetmesi'ninkiler vektör
  // S.YEDEK: hiçbir oyunda olmayan resimler (2026-12-12 tek grup düzeninde Sayı Makinesi, Farklı Olan, Mini Sudoku ve Ayna'dan çıkanlar)
  Object.keys(S.SHAPES).filter((k) => S.SHAPES[k].img && S.YEDEK.indexOf(k) < 0).forEach((k) => assert.ok(sahip[k] && sahip[k] !== 'analogy', k));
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

// Farklı Olan (2026-12-11): cevabı belirleyen özellik dışında hiçbir özellik "üçü bir yanda" bölünmez. Çalgı / deniz canlısı
// ailesi (dış ve iç şekil) ile dış şeklin kendisi için: üçü bir yanda biri öbür yanda ise o tek kalan şık doğru cevaptır.
test('Farklı Olan: aile ya da şekil bakımından tek kalan şık hep doğru cevap', () => {
  const aile = (s) => (S.SET.calgi.includes(s) ? 'calgi' : S.SET.deniz.includes(s) ? 'deniz' : s);
  const tek = (vals) => {   // 3-1 bölünmede tek kalanın sırası, yoksa -1
    const say = {}; vals.forEach((v) => { say[v] = (say[v] || 0) + 1; });
    return Object.keys(say).length === 2 && Object.values(say).includes(1) ? vals.findIndex((v) => say[v] === 1) : -1;
  };
  for (let lv = 1; lv <= 3; lv++) {
    for (let seed = 1; seed <= 600; seed++) {
      const q = B.generate('odd', lv, new B.RNG(seed)), where = 'odd s' + lv + ' #' + seed;
      const f = q.options.map((o) => o.key.split('|'));
      if (!f.every((k) => S.SHAPES[k[0]])) continue;   // ayna türleri: anahtar başka biçimde
      const dis = f.map((k) => k[0]);
      [['aile', dis.map(aile)], ['şekil', dis]].forEach(([ad, vals]) => {
        const i = tek(vals);
        if (i >= 0) assert.strictEqual(i, q.answer, where + ': ' + ad + ' bakımından tek kalan şık cevap değil');
      });
      if (f.every((k) => k[7] && k[7] !== '-')) {
        const i = tek(f.map((k) => aile(k[7].split('.')[0])));
        if (i >= 0) assert.strictEqual(i, q.answer, where + ': iç şeklin ailesi bakımından tek kalan şık cevap değil');
      }
    }
  }
});
