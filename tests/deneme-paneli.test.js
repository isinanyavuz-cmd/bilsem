/* Şekil deneme paneli (sekil-deneme.html) ve deneme modu (index.html?deneme=1): stil resimleri, sayfa bağlantıları, kayıt ayrımı. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const B = require('./load.js');
require('../js/stil-resim.js');
const D = require('../js/sekil-deneme.js');
const S = B.Shapes;
const oku = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('stil listesindeki her şeklin bütün hâllerinin resmi diskte var', () => {
  const st = S.RESIM.stiller;
  assert.deepStrictEqual(Object.keys(st).sort(), ['ahsap', 'bilimsel', 'editoryal', 'kagit', 'kece', 'kil']);
  Object.keys(st).forEach((s) => {
    st[s].sekil.forEach((k) => {
      const im = S.SHAPES[k].img;
      assert.ok(im, s + ': ' + k + ' resim şekli değil');
      (im.renk || S.COLOR_IDS).forEach((c) => [''].concat(im.dolgu).forEach((d) => {
        const f = path.join(root, 'assets', 'stil', s, k + '-' + c + (d ? '-' + d : '') + '.webp');
        assert.ok(fs.existsSync(f), f + ' yok');
      }));
    });
    st[s].nesne.forEach((k) => assert.ok(fs.existsSync(path.join(root, 'assets', 'stil', s, 'nesne-' + k + '.webp')), s + ' nesne-' + k));
  });
});

test('stil seçilince çizimi olan şekil stil klasöründen, olmayan düz görünümden gelir', () => {
  const st = Object.keys(S.RESIM.stiller).find((s) => S.RESIM.stiller[s].sekil.length);
  if (!st) return;
  const var_ = S.RESIM.stiller[st].sekil[0], im = S.SHAPES[var_].img, c = im.renk ? im.renk[0] : 'blue';
  const yok = Object.keys(S.SHAPES).find((k) => S.SHAPES[k].img && S.RESIM.stiller[st].sekil.indexOf(k) < 0);
  const once = S.RESIM.stil;
  S.RESIM.stil = st;
  try {
    assert.match(S.figSvg({ shape: var_, color: c }), new RegExp('assets/stil/' + st + '/' + var_ + '-' + c + '\\.webp'));
    if (yok) assert.match(S.figSvg({ shape: yok, color: (S.SHAPES[yok].img.renk || ['blue'])[0] }), /assets\/sekil\//);
  } finally { S.RESIM.stil = once; }
  assert.match(S.figSvg({ shape: var_, color: c }), /assets\/sekil\//, 'stil kapalıyken düz görünüm');
});

test('panel sayfası yönetici listesinde, damgalı; deneme modu ilk betik ve kayıt ayrı anahtarda', () => {
  assert.ok(require('../js/kullanici.js').PAGES.some((p) => p.href === 'sekil-deneme.html'));
  const { stamp } = require('../tools/surum.js');
  const page = oku('sekil-deneme.html');
  assert.strictEqual(stamp(page, oku).html, page, 'node tools/surum.js çalıştır');
  const idx = oku('index.html');
  assert.ok(idx.indexOf('js/deneme-modu.js') < idx.indexOf('js/core.js'), 'deneme modu store.js\'ten önce yüklenmeli');
  assert.ok(idx.indexOf('js/stil-resim.js') > idx.indexOf('js/sekil-ek.js'));
  const st = oku('js/store.js');
  assert.match(st, /DENEME \? 'bilsem\.deneme\.v3' : 'bilsem\.v3'/);
  assert.match(st, /BilsemSync && !DENEME/);
  assert.match(oku('js/auth.js'), /BILSEM_DENEME \? null/);
});

test('her şekil grubunun panel kapsamı tutarlı', () => {
  Object.keys(S.GRUP).forEach((id) => {
    Object.keys(S.RESIM.stiller).forEach((s) => {
      const k = D.kapsam(id, s);
      assert.ok(k.var <= k.toplam, id + ' ' + s);
    });
  });
});

test('deneme modunda stil seçiliyken şekil grubunu kullanmayan soru biçimleri atlanır', () => {
  const src = oku('js/deneme-modu.js');
  assert.match(src, /assets\/stil\//, 'soru stil resmi içeriyor mu diye bakılmalı');
  assert.match(src, /for \(let t = 0; t < 30; t\+\+\)/, 'yeniden üretme sınırlı olmalı');
});
