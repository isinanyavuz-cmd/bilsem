/* Sayfalar arası bağlantılar: ana sayfadan yönetici sayfalarına ve geri dönüş yolları kopmasın. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const oku = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const L = require('../js/kullanici.js');

test('yönetici sayfaları listesindeki her dosya depoda var', () => {
  assert.ok(L.PAGES.length >= 3);
  L.PAGES.forEach((p) => assert.ok(fs.existsSync(path.join(root, p.href)), p.href + ' yok'));
});

test('çocuğun uygulamasında (ana ekran, veli paneli) yönetici sayfalarına bağlantı yok', () => {
  const app = oku('js/app.js');
  L.PAGES.forEach((p) => assert.ok(app.indexOf(p.href) < 0, 'uygulamada ' + p.href + ' bağlantısı olmamalı'));
  assert.ok(app.indexOf('PAGES') < 0);
});

test('giriş ekranında yönetici adıyla giriş yönetici sayfasını açar, uygulamanın oturumunu açmaz', () => {
  const a = oku('js/auth.js');
  const i = a.indexOf('u.name === L.ADMIN');
  assert.ok(i > 0);
  const blok = a.slice(i, a.indexOf('\n    }', i));
  assert.match(blok, /initializeApp\(cfg, 'yonetici'\)/);
  assert.match(blok, /location\.assign\('yonetici\.html'\)/);
  assert.equal(L.PAGES[0].href, 'yonetici.html');
});

test('yönetici sayfalarında uygulamaya dönüş ve öbür sayfalar var', () => {
  const g = oku('js/yonetici-giris.js');
  assert.match(g, /href="index\.html"/);
  assert.match(g, /L\.PAGES/);
  const gal = oku('tools/galeri.html');
  ['index.html', 'denetim.html', 'yonetici.html'].forEach((h) => assert.ok(gal.indexOf('href="' + h + '"') > 0, 'galeride ' + h + ' bağlantısı yok'));
});
