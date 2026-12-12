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
  assert.match(src, /const stilli = /, 'soru stil resmi ya da dokusu içeriyor mu diye bakılmalı');
  assert.match(src, /for \(let t = 0; t < 30; t\+\+\)/, 'yeniden üretme sınırlı olmalı');
});

/* Stil kaplaması (2026-12-12): vektör şekiller seçili stilin dokusuyla boyanır; yalnız deneme modu ve paneli açar. */
test('her stilin altı renkte doku karosu ve kenar rengi var', () => {
  const st = S.RESIM.stiller;
  Object.keys(st).forEach((s) => {
    assert.ok(st[s].doku, s + ' stilinde doku yok');
    assert.ok(S.KAPLAMA[s], s + ' stilinin kaplama tarifi yok');
    S.COLOR_IDS.forEach((c) => {
      assert.ok(fs.existsSync(path.join(root, 'assets', 'stil', s, 'doku-' + c + '.webp')), s + ' doku-' + c);
      assert.match(st[s].kenar[c], /^#[0-9a-f]{6}$/, s + ' kenar ' + c);
    });
  });
});

test('kaplama açıkken vektör şekil stil dokusuyla, kapalıyken düz boyayla çizilir', () => {
  const f = { shape: 'star', color: 'red' }, duz = S.figSvg(f);
  assert.ok(!/bz-sk-/.test(duz), 'varsayılan çizimde doku olmamalı');
  assert.strictEqual(S.RESIM.kaplama, false, 'shapes.js varsayılanında kaplama kapalı (Enes\'in ekranında app.js açar)');
  const once = S.RESIM.stil;
  S.RESIM.stil = 'ahsap';
  try {
    assert.strictEqual(S.figSvg(f), duz, 'stil seçili ama kaplama kapalı: vektör şekil değişmez');
    S.RESIM.kaplama = true;
    ['solid', 'stripe', 'dots', 'half', 'empty'].forEach((fill) => assert.match(S.figSvg({ shape: 'star', color: 'red', fill: fill }), /url\(#bz-sk-ahsap-red\)/, fill));
    assert.match(S.figSvg({ shape: 'circle', color: 'blue', fill: 'stripe' }), /url\(#bz-ost-blue\)/, 'çizgili dolgu açık ton örtüyle');
    assert.match(S.figSvg({ aile: 'nokta', color: 'green', on: [1, 0, 1, 0, 1, 0, 1, 0, 1] }), /url\(#bz-sk-ahsap-green\)/, 'şekil aileleri de');
    assert.match(S.block(0, 0, 10, 10, 'yellow'), /url\(#bz-sk-ahsap-yellow\)/, 'ızgara kareleri de');
    assert.ok(!/bz-sk-/.test(S.Obj.opt(Object.keys(S.OBJ)[0]).html), 'kil resimler dokuyla kaplanmaz');
    assert.strictEqual(S.tone('ink').fill, S.STIL.ink, 'renk olmayan tonlar değişmez');
    const defs = S.kaplamaDefs();
    Object.keys(S.RESIM.stiller).forEach((s) => S.COLOR_IDS.forEach((c) => assert.ok(defs.indexOf('id="bz-sk-' + s + '-' + c + '"') >= 0, s + '-' + c + ' deseni')));
    S.COLOR_IDS.forEach((c) => assert.ok(defs.indexOf('id="bz-ost-' + c + '"') >= 0 && defs.indexOf('id="bz-odt-' + c + '"') >= 0));
    S.RESIM.stil = 'yok';
    assert.strictEqual(S.figSvg(f), duz, 'bilinmeyen stilde düz çizim');
  } finally { S.RESIM.stil = once; S.RESIM.kaplama = false; }
  assert.strictEqual(S.figSvg(f), duz);
});

test('deneme modu kaplamayı açar, açılan bölümün stilini sonraki bölümlere taşır', () => {
  const src = oku('js/deneme-modu.js');
  assert.match(src, /S\.RESIM\.kaplama = !!S\.RESIM\.stil/, 'üretim sırasında kaplama açılmalı');
  assert.match(src, /ayar\.oyun\[id\] \|\| \(acilan && ayar\.oyun\[acilan\]\) \|\| ayar\.stil/, 'stil sırası: oyuna özel, açılan bölüm, genel');
  assert.match(src, /S\.kaplamaDefs\(\)/, 'doku desenleri sayfaya konmalı');
});

/* Enes'in ekranı (Sinan 2026-12-12, Enes deneme panelinde Kâğıt kesmeyi seçti): stil tek sabitten, vektörler de kaplanır. */
test('Enes\'in ekranı kâğıt kesme stilinde, kaplama açık, desenler yalnız kendi stilinden', () => {
  const src = oku('js/app.js');
  assert.match(src, /const VARSAYILAN_STIL = 'kagit';/, 'varsayılan stil tek sabitte');
  assert.match(src, /S\.RESIM\.stil = S\.RESIM\.stil \|\| VARSAYILAN_STIL;/);
  assert.match(src, /if \(!window\.BILSEM_DENEME\) \{\s*S\.RESIM\.kaplama = true;/, 'deneme modu dışında kaplama açık');
  assert.match(src, /S\.kaplamaDefs\(S\.RESIM\.stil\)/, 'yalnız etkin stilin desenleri');
  const tek = S.kaplamaDefs('kagit');
  assert.ok(tek.indexOf('bz-sk-kagit-red') >= 0 && tek.indexOf('bz-sk-kil-red') < 0, 'tek stil süzgeci');
  assert.match(tek, /<rect [^>]*fill="#[0-9a-fA-F]{6}"\/><image/, 'resim yüklenmezse düz renk');
  const once = [S.RESIM.stil, S.RESIM.kaplama, S.RESIM.gomulu];
  try {
    S.RESIM.stil = 'kagit'; S.RESIM.kaplama = true;
    const y = S.resimYollari();
    S.COLOR_IDS.forEach((c) => assert.ok(y.some((a) => a.indexOf('assets/stil/kagit/doku-' + c + '.webp') === 0), 'önbellekte doku ' + c));
    assert.ok(y.some((a) => a.indexOf('assets/stil/kagit/') === 0 && !/doku-/.test(a)), 'önbellekte kâğıt şekil resimleri');
    S.RESIM.gomulu = {};
    assert.ok(!/bz-sk-/.test(S.figSvg({ shape: 'star', color: 'red' })), 'tek dosya önizlemede doku yok');
  } finally { S.RESIM.stil = once[0]; S.RESIM.kaplama = once[1]; S.RESIM.gomulu = once[2]; }
});
