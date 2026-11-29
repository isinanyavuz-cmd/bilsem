// Kullanıcı adıyla giriş: adın Firebase'in kabul edeceği e-posta ve şifreye çevrilmesi.
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/kullanici.js');
const cfg = { authDomain: 'bilsemehenya.firebaseapp.com' };

test('kullanıcı adı ile e-posta ayrılır, büyük/küçük harf ve Türkçe harfler sadeleşir', () => {
  assert.equal(L.username('Enes'), 'enes');
  assert.equal(L.username('  ENES '), 'enes');
  assert.equal(L.username('Işıl Çağ'), 'isil cag');
  assert.equal(L.username('a@b.co'), null);
  assert.equal(L.username(''), null);
  assert.ok(L.validName('enes'));
  assert.ok(!L.validName('isil cag'));
  assert.ok(!L.validName('e'));
});

test('Enes / enes Firebase kurallarına uyan sabit bir hesaba çevrilir', () => {
  const email = L.emailFor(L.username('Enes'), cfg);
  assert.equal(email, 'enes@bilsemehenya.firebaseapp.com');
  assert.match(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  const pw = L.passwordFor('enes');
  assert.ok(pw.length >= 6, 'Firebase en az 6 karakter ister');
  assert.equal(pw, L.passwordFor('enes'), 'her girişte aynı şifre');
  assert.notEqual(pw, L.passwordFor('enez'));
  assert.equal(L.nameOf(email, cfg), 'enes');
  assert.equal(L.nameOf('baba@gmail.com', cfg), null);
});

test('yalnızca listedeki çocuk hesabı ilk girişte kendiliğinden açılır', () => {
  assert.equal(L.autoCreate('enes'), 'Enes');
  assert.equal(L.autoCreate('ens'), null);
  assert.equal(L.autoCreate('constructor'), null);
  assert.equal(L.shownName('enes'), 'Enes');
  assert.equal(L.shownName('ali'), 'Ali');
});
