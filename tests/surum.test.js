const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { stamp, notlar } = require('../tools/surum.js');
const Surum = require('../js/surum-notlari.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('index.html içindeki sürüm damgaları güncel (değilse: node tools/surum.js)', () => {
  const res = stamp(html, read, Surum.son().no);
  assert.strictEqual(res.html, html, 'bir dosya değişmiş ama damgası yenilenmemiş');
  assert.ok(res.files >= 12, 'bütün css ve js dosyaları damgalı');
  assert.match(html, /<div id="app" data-surum="[0-9a-f]{7}" data-surum-no="\d+\.\d+">/);
});

test('dosya içeriği değişince adresi ve sürüm kodu da değişir', () => {
  const a = stamp(html, read), b = stamp(html, (f) => read(f) + (f === 'js/app.js' ? '\n// değişti' : ''));
  assert.notStrictEqual(a.code, b.code);
  const urls = (h) => h.match(/js\/[a-z-]+\.js\?v=[0-9a-f]{8}/g);
  const changed = urls(a.html).filter((u, i) => u !== urls(b.html)[i]);
  assert.deepStrictEqual(changed.map((u) => u.split('?')[0]), ['js/app.js'], 'yalnız değişen dosyanın adresi değişir');
});

test('Windows ve Linux satır sonları aynı sürüm damgasını verir', () => {
  const source = '<script src="js/app.js"></script>';
  assert.strictEqual(stamp(source, () => 'a\r\nb\r\n').html, stamp(source, () => 'a\nb\n').html);
});

test('denetim.html içindeki damgalar da güncel (değilse: node tools/surum.js)', () => {
  const page = read('denetim.html');
  const res = stamp(page, read);
  assert.strictEqual(res.html, page, 'denetim paneli eski bir dosyayı yükler');
  assert.ok(res.files >= 14);
});

test('yonetici.html içindeki damgalar da güncel (değilse: node tools/surum.js)', () => {
  const page = read('yonetici.html');
  const res = stamp(page, read);
  assert.strictEqual(res.html, page, 'veli sayfası eski bir dosyayı yükler');
  assert.ok(res.files >= 4);
});

/* Sürüm notları (js/surum-notlari.js): her güncellemede en üste bir kayıt eklenir (node tools/surum.js yeni "Başlık"). */
test('sürüm notları biçimi doğru: numara artan, tarih sıralı, her sürümde veli maddesi', () => {
  assert.deepStrictEqual(Surum.denetle(), []);
  assert.strictEqual(notlar().son().no, Surum.son().no, 'araç ve uygulama aynı dosyayı okur');
  assert.match(html, new RegExp('data-surum-no="' + Surum.son().no.replace('.', '\\.') + '"'), 'index.html son sürüm numarasını taşır');
  assert.ok(html.indexOf('js/surum-notlari.js') > html.indexOf('js/core.js') && html.indexOf('js/surum-notlari.js') < html.indexOf('js/app.js'), 'notlar core.js ile app.js arasında yüklenir');
});

test('denetim bozuk sürüm notunu yakalar', () => {
  const iyi = { no: '1.1', tarih: '2026-01-02', baslik: 'b', cocuk: [], veli: ['v'] }, eski = { no: '1.0', tarih: '2026-01-01', baslik: 'a', cocuk: ['c'], veli: ['v'] };
  assert.deepStrictEqual(Surum.denetle([iyi, eski]), []);
  assert.ok(Surum.denetle([eski, iyi]).length, 'eski sürüm üstte');
  assert.ok(Surum.denetle([Object.assign({}, iyi, { veli: [] }), eski]).length, 'veli maddesi boş');
  assert.ok(Surum.denetle([Object.assign({}, iyi, { no: '1.0' }), eski]).length, 'aynı numara');
  assert.ok(Surum.denetle([Object.assign({}, iyi, { tarih: '2/1/2026' }), eski]).length, 'tarih biçimi');
});

test('"Neler yeni?" yalnızca görülmemiş ve çocuğa maddesi olan sürümleri gösterir', () => {
  const N = Surum.NOTLAR;
  assert.deepStrictEqual(Surum.yeniler(N[0].no), [], 'son sürüm görüldüyse pencere yok');
  assert.deepStrictEqual(Surum.yeniler(undefined).map((n) => n.no), N.slice(0, 1).filter((n) => n.cocuk.length).map((n) => n.no), 'ilk kez: yalnız son sürüm');
  if (N.length > 2) {
    const g = Surum.yeniler(N[2].no).map((n) => n.no);
    assert.deepStrictEqual(g, N.slice(0, 2).filter((n) => n.cocuk.length).map((n) => n.no), 'iki sürüm geride: ikisi birden, yeniden eskiye');
  }
  assert.ok(N.every((n) => n.cocuk.every((m) => m.length <= 140)), 'çocuk maddeleri kısa');
});
