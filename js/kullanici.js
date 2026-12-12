/* Kullanıcı adıyla giriş: e-postası olmayan çocuk hesapları için.
 * Firebase yalnızca e-posta + en az 6 karakterli şifre kabul eder. Kullanıcı adı ("Enes") arka planda
 * projenin kendi alan adındaki sabit bir adrese (enes@<authDomain>) çevrilir, şifrenin önüne de sabit bir
 * ek konur. Böylece çocuk yalnızca "Enes" ve "enes" yazar; bu adrese hiçbir zaman e-posta gönderilmez.
 *
 * Tarayıcıda window.BilsemLogin, testte require() ile kullanılır.
 */
(function (root) {
  'use strict';

  const PREFIX = 'bilsem:';         // şifre eki (Firebase'in 6 karakter sınırı için)
  const NAME_RE = /^[a-z0-9._-]{2,30}$/;
  const TR = { 'ı': 'i', 'i̇': 'i', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c', 'â': 'a', 'î': 'i', 'û': 'u' };

  function domainOf(cfg) {
    return String((cfg && cfg.authDomain) || 'bilsem.app').toLowerCase();
  }
  /* Ham giriş kullanıcı adıysa (içinde @ yoksa) sadeleştirilmiş adı, değilse null döndürür. */
  function username(raw) {
    const s = String(raw || '').trim();
    if (!s || s.indexOf('@') >= 0) return null;
    return s.toLocaleLowerCase('tr').replace(/i̇|[ışğüöçâîû]/g, (c) => TR[c]);
  }
  function validName(name) { return NAME_RE.test(name); }
  /* Geçersiz kullanıcı adı için neyin yanlış olduğunu söyleyen mesaj (ham yazılan addan). */
  function nameError(raw) {
    const s = String(raw || '').trim(), name = username(s);
    if (name === null) return s ? 'Kullanıcı adında @ olmamalı.' : 'Kullanıcı adını yaz.';
    if (/\s/.test(s)) return 'Kullanıcı adında boşluk olmamalı. Bitişik yaz ya da nokta, tire kullan (ör. ali.can).';
    if (name.length < 2) return 'Kullanıcı adı en az 2 karakter olmalı.';
    if (name.length > 30) return 'Kullanıcı adı en çok 30 karakter olabilir.';
    return validName(name) ? '' : 'Kullanıcı adında yalnızca Türkçe harf, rakam, nokta, tire ve alt çizgi olabilir.';
  }
  /* Ekranda görünen ad büyük harfle başlar (özel ad, TDK): "zeynep" → "Zeynep". */
  function capital(s) {
    const t = String(s || '').trim();
    return t ? t.charAt(0).toLocaleUpperCase('tr') + t.slice(1) : t;
  }
  function emailFor(name, cfg) { return name + '@' + domainOf(cfg); }
  function passwordFor(pw) { return PREFIX + String(pw || ''); }
  /* Bir e-posta kullanıcı adı hesabına aitse kullanıcı adını döndürür. */
  function nameOf(email, cfg) {
    const e = String(email || '').toLowerCase(), tail = '@' + domainOf(cfg);
    return e.length > tail.length && e.slice(-tail.length) === tail ? e.slice(0, -tail.length) : null;
  }
  function shownName(name) { return capital(name); }

  /* Formlar Firebase'e gitmeden önce boş alanları denetler. Hata varsa { field, msg } döndürür (field: kutunun adı). */
  function checkSignIn(login, pw) {
    if (!String(login || '').trim()) return { field: 'u', msg: 'Kullanıcı adını ya da e-postanı yaz.' };
    if (!String(pw || '')) return { field: 'p', msg: 'Şifreni yaz.' };
    return null;
  }
  function checkSignUp(name, pw, pw2) {
    if (!String(name || '').trim()) return { field: 'n', msg: 'Kullanıcı adını yaz.' };
    if (!String(pw || '')) return { field: 'p', msg: 'Şifreni yaz.' };
    if (pw !== pw2) return { field: 'p2', msg: 'Şifreler aynı değil. İki kutuya da aynı şifreyi yaz.' };
    return null;
  }

  /* Yönetici (veli) hesabı: denetim.html ve yonetici.html yalnızca bu kullanıcı adıyla açılır.
     Yetki sunucuda firestore.rules içindeki aynı e-postayla denetlenir (tests/kullanici.test.js ikisini karşılaştırır).
     Şifre en az ADMIN_MIN_PW karakter: bu hesap bütün kararları ve hesap listesini görür. */
  const ADMIN = 'yonetici';
  function adminEmail(cfg) { return emailFor(ADMIN, cfg); }

  /* Yönetici sayfaları: tek liste. İlki merkezdir (yönetici girişinden sonra açılan sayfa); merkezdeki kartlar ve
     yönetici sayfalarının üst çubuğu (js/yonetici-giris.js) buradan çizilir; yeni sayfa eklenince yalnız buraya yazılır.
     Çocuğun uygulamasında bu sayfalara bağlantı yoktur: giriş ekranına yönetici adı ve şifresi yazılınca merkez açılır. */
  const PAGES = [
    { href: 'yonetici.html', name: 'Yönetici sayfası', desc: 'Bütün yönetici sayfaları ve giriş yapan hesapların listesi' },
    { href: 'denetim.html', name: 'Soru denetimi', desc: 'Soruları tek tek gör; uygun, kaldır ya da düzelt diye işaretle' },
    { href: 'tools/galeri.html', name: 'Görsel galeri', desc: 'Bütün soru türlerinin örnek görselleri' },
    { href: 'sekiller.html', name: 'Şekil galerisi', desc: 'Her bölümün şekilleri tek sayfada; yorum yaz, kaldırılacakları işaretle' },
    { href: 'sekil-deneme.html', name: 'Şekil deneme paneli', desc: 'Şekil stilini seç, bütün bölümleri gerçek oyun ekranında dene (kayda yazılmaz)' },
  ];
  const api = { PAGES, ADMIN, ADMIN_MIN_PW: 8, adminEmail, username, validName, nameError, capital, emailFor, passwordFor, nameOf, shownName, checkSignIn, checkSignUp, MIN_PW: 4 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BilsemLogin = api;
})(typeof window !== 'undefined' ? window : globalThis);
