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

test('kullanıcı adıyla kendiliğinden hesap açılmaz; ad büyük harfle gösterilir', () => {
  assert.equal(L.autoCreate, undefined, 'kullanıcı adıyla kendiliğinden hesap açılmamalı');
  assert.equal(L.shownName('enes'), 'Enes');
  assert.equal(L.shownName('ali'), 'Ali');
});

test('giriş formu: boş alanlar Firebase\'e gitmeden yakalanır', () => {
  assert.deepEqual(L.checkSignIn('', ''), { field: 'u', msg: 'Kullanıcı adını ya da e-postanı yaz.' });
  assert.deepEqual(L.checkSignIn('   ', 'x'), { field: 'u', msg: 'Kullanıcı adını ya da e-postanı yaz.' });
  assert.deepEqual(L.checkSignIn('enes', ''), { field: 'p', msg: 'Şifreni yaz.' });
  assert.deepEqual(L.checkSignIn('ali@x.com', ''), { field: 'p', msg: 'Şifreni yaz.' });
  assert.equal(L.checkSignIn('enes', 'enes'), null);
});

test('hesap aç formu: ad, şifre ve şifre tekrarı denetlenir', () => {
  assert.equal(L.checkSignUp('', '1234', '1234').field, 'n');
  assert.equal(L.checkSignUp('Zeynep', '', '').field, 'p');
  assert.equal(L.checkSignUp('Zeynep', '1234', '1235').field, 'p2');
  assert.equal(L.checkSignUp('Zeynep', '1234', '1234'), null);
});

test('kullanıcı adı hatası neyin yanlış olduğunu söyler', () => {
  assert.match(L.nameError('Ali Can'), /boşluk/);
  assert.match(L.nameError('a'), /en az 2/);
  assert.match(L.nameError('ali!'), /yalnızca Türkçe harf, rakam, nokta, tire ve alt çizgi/);
  assert.match(L.nameError('ali@x'), /@/);
  assert.equal(L.nameError('Çağrı'), '');
  assert.equal(L.nameError('ali.can'), '');
});

test('şapkalı harfler düz harfe çevrilir', () => {
  assert.equal(L.username('Âli'), 'ali');
  assert.equal(L.username('Kâmil'), 'kamil');
  assert.equal(L.username('Îpek'), 'ipek');
  assert.ok(L.validName(L.username('Hûlya')));
});

test('görünen ad büyük harfle başlar (TDK)', () => {
  assert.equal(L.capital('zeynep'), 'Zeynep');
  assert.equal(L.capital('ipek'), 'İpek');
  assert.equal(L.capital('ılgaz'), 'Ilgaz');
  assert.equal(L.capital('  ali can '), 'Ali can');
  assert.equal(L.capital(''), '');
});

test('yönetici hesabı kurallardakiyle aynı e-postaya çevrilir', () => {
  const rules = require('fs').readFileSync(require('path').join(__dirname, '..', 'firestore.rules'), 'utf8');
  const fb = { authDomain: 'bilsemehenya.firebaseapp.com' };
  assert.equal(L.emailFor(L.username('Yonetici'), fb), L.adminEmail(fb));
  const m = rules.match(new RegExp("request\\.auth\\.token\\.email == '" + L.adminEmail(fb).replace(/\./g, '\\.') + "' && request\\.auth\\.uid == '([A-Za-z0-9_]+)'"));
  assert.ok(m, 'firestore.rules yönetici e-postası js/kullanici.js ile aynı değil ya da kimliğe sabitli değil');
  assert.equal(rules.split("'" + m[1] + "'").length, 2, 'kimlik (ya da YONETICI_UID yer tutucusu) tek yerde olmalı; sayfa onu değiştirir');
  assert.ok(L.ADMIN_MIN_PW >= 8);
});
