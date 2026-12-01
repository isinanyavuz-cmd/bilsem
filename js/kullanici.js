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
  const TR = { 'ı': 'i', 'i̇': 'i', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c' };

  function domainOf(cfg) {
    return String((cfg && cfg.authDomain) || 'bilsem.app').toLowerCase();
  }
  /* Ham giriş kullanıcı adıysa (içinde @ yoksa) sadeleştirilmiş adı, değilse null döndürür. */
  function username(raw) {
    const s = String(raw || '').trim();
    if (!s || s.indexOf('@') >= 0) return null;
    return s.toLocaleLowerCase('tr').replace(/i̇|[ışğüöç]/g, (c) => TR[c]);
  }
  function validName(name) { return NAME_RE.test(name); }
  function emailFor(name, cfg) { return name + '@' + domainOf(cfg); }
  function passwordFor(pw) { return PREFIX + String(pw || ''); }
  /* Bir e-posta kullanıcı adı hesabına aitse kullanıcı adını döndürür. */
  function nameOf(email, cfg) {
    const e = String(email || '').toLowerCase(), tail = '@' + domainOf(cfg);
    return e.length > tail.length && e.slice(-tail.length) === tail ? e.slice(0, -tail.length) : null;
  }
  function shownName(name) { return name.charAt(0).toLocaleUpperCase('tr') + name.slice(1); }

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

  const api = { username, validName, emailFor, passwordFor, nameOf, shownName, checkSignIn, checkSignUp, MIN_PW: 4 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BilsemLogin = api;
})(typeof window !== 'undefined' ? window : globalThis);
