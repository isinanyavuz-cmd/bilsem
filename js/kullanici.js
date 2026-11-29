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
  /* İlk girişte hesabı kendiliğinden açılan kullanıcı adları (yazım hatasıyla boş hesap açılmasın diye listeli). */
  const KIDS = { enes: 'Enes' };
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
  function autoCreate(name) { return Object.prototype.hasOwnProperty.call(KIDS, name) ? KIDS[name] : null; }
  function shownName(name) { return autoCreate(name) || name.charAt(0).toLocaleUpperCase('tr') + name.slice(1); }

  const api = { username, validName, emailFor, passwordFor, nameOf, autoCreate, shownName, MIN_PW: 4 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BilsemLogin = api;
})(typeof window !== 'undefined' ? window : globalThis);
