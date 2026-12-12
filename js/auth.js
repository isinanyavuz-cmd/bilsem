/* Hesap girişi (Firebase Auth) ve ilerlemenin buluta kaydı (Firestore).
 * ES modülüdür: index.html içinde <script type="module"> ile yüklenir.
 * Firebase SDK'sı js/vendor/firebase.js içinde tek dosya olarak gelir (tools/firebase-entry.js'ten derlenir).
 *
 * Dışarıya iki nesne açar:
 *   window.BilsemAuth  -> signIn, signUp, forgot, google, apple, rename, out
 *   window.BilsemSync  -> push(): ilerlemeyi bulutla eşitler (kısa gecikmeli); sync(): hemen eşitler
 * Durum değişince "bilsem:auth" olayı yayınlanır (detail: { configured, user, cloud, offline, error }).
 * Eşitlemede buluttan gelen ilerleme bu cihazdakiyle birleşir; değiştiyse "bilsem:synced" olayı yayınlanır.
 *
 * Eşitleme: önce bulut kaydı okunur, bu cihazdakiyle birleştirilir (Bilsem.Store.mergeCloud), sonra
 * birleşen kayıt geri yazılır. Böylece iki cihaz birbirinin ilerlemesini silmez. İnternet yoksa uygulama
 * bu cihazdaki kayıtla çalışmayı sürdürür; bağlantı gelince ya da sayfaya dönülünce yeniden eşitlenir.
 */

import {
  initializeApp, deleteApp, getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  updateProfile, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInWithRedirect,
  getRedirectResult, signOut, sendPasswordResetEmail, EmailAuthProvider, reauthenticateWithCredential, deleteUser,
  getFirestore, doc, getDoc, setDoc, serverTimestamp,
} from './vendor/firebase.js';

const cfg = window.BILSEM_DENEME ? null : (window.BILSEM_FIREBASE || null);   // deneme modunda (js/deneme-modu.js) hesap yok
const app = cfg ? initializeApp(cfg) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const L = window.BilsemLogin;   // kullanıcı adıyla giriş (js/kullanici.js)

const MSG = {
  'auth/invalid-credential': 'E-posta ya da şifre yanlış.',
  'auth/invalid-login-credentials': 'E-posta ya da şifre yanlış.',
  'auth/user-not-found': 'E-posta ya da şifre yanlış.',
  'auth/wrong-password': 'E-posta ya da şifre yanlış.',
  'auth/email-already-in-use': 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
  'auth/invalid-email': 'E-posta adresi geçersiz.',
  'auth/missing-email': 'Önce e-posta adresini yaz.',
  'auth/missing-password': 'Şifreni yaz.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.',
  'auth/network-request-failed': 'İnternet bağlantısı yok gibi görünüyor.',
  'auth/popup-closed-by-user': 'Giriş penceresi kapatıldı.',
  'auth/cancelled-popup-request': 'Giriş penceresi kapatıldı.',
  'auth/account-exists-with-different-credential': 'Bu e-posta başka bir giriş yöntemiyle açılmış (ör. Google).',
  'auth/operation-not-allowed': 'Bu giriş yöntemi Firebase\'de açık değil.',
  'auth/unauthorized-domain': 'Bu adres Firebase\'de yetkili alan adları arasında değil.',
};
const BAD_LOGIN = ['auth/invalid-credential', 'auth/invalid-login-credentials', 'auth/user-not-found', 'auth/wrong-password'];
/* Hangi kutuyla ilgili olduğu (field) belli olan hatalar; ekran o kutuyu işaretleyip odaklar. */
const FIELD = { 'auth/weak-password': 'p', 'auth/missing-password': 'p', 'auth/email-already-in-use': 'u', 'auth/invalid-email': 'u', 'auth/missing-email': 'u' };
function fail(e, byName) {
  const bad = e && BAD_LOGIN.indexOf(e.code) >= 0;
  const err = new Error(byName && bad ? 'Kullanıcı adı ya da şifre yanlış.' : (e && MSG[e.code]) || 'Bir sorun oldu. Tekrar dene.');
  err.code = e && e.code;
  err.field = bad ? 'p' : (e && FIELD[e.code]) || '';
  return err;
}
function oops(msg, field) {
  const err = new Error(msg);
  err.field = field || '';
  return err;
}
function need() {
  if (!auth) throw new Error('Giriş henüz ayarlanmadı.');
}
function emit(detail) {
  window.dispatchEvent(new CustomEvent('bilsem:auth', { detail: detail }));
}

/* ---------- bulut kaydı ---------- */
let uid = null;          // şu an giriş yapmış hesap
let dirty = false;       // bu cihazda buluta gitmemiş değişiklik var
let timer = null;
let chain = Promise.resolve();

async function fetchCloud(who) {
  const snap = await getDoc(doc(db, 'users', who));
  return snap.exists() && typeof snap.data().data === 'string' ? snap.data().data : null;
}

/* Bir eşitleme turu: oku, birleştir, gerekirse yaz. Başarılıysa true. */
async function syncOnce() {
  const who = uid, Store = window.Bilsem && window.Bilsem.Store;
  if (!db || !who || !Store) return false;
  try {
    const cloud = await fetchCloud(who);
    if (uid !== who) return false;                       // bu arada çıkış yapıldı
    const before = JSON.stringify(Store.data);
    Store.mergeCloud(cloud);
    const text = JSON.stringify(Store.data);
    dirty = false;
    if (text !== before) window.dispatchEvent(new CustomEvent('bilsem:synced'));
    if (text !== cloud) await setDoc(doc(db, 'users', who), { data: text, updatedAt: serverTimestamp() });
    return true;
  } catch (e) {
    // İnternet yok ya da bulut yanıt vermedi: kayıt bu cihazda duruyor, bağlantı gelince yeniden denenir.
    dirty = true;
    return false;
  }
}
function sync() {
  clearTimeout(timer); timer = null;
  chain = chain.then(syncOnce, syncOnce);
  return chain;
}

window.BilsemSync = {
  push() {
    if (!db || !uid) return;
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(sync, 1200);
  },
  sync: sync,
  pending() { return dirty; },
};
window.addEventListener('online', () => { if (uid) sync(); });
document.addEventListener('visibilitychange', () => { if (uid && document.visibilityState === 'visible') sync(); });

/* ---------- giriş ---------- */
/* Kullanıcı adıysa { name, email } döndürür, e-postaysa null. */
function byName(raw, field) {
  const name = L.username(raw);
  if (name === null) return null;
  if (!L.validName(name)) throw oops(L.nameError(raw), field || 'u');
  return { name: name, email: L.emailFor(name, cfg) };
}
function emailOf(raw) {
  const e = String(raw || '').trim().toLowerCase();
  if (!e) throw oops('E-posta adresini yaz.', 'u');
  if (!EMAIL_RE.test(e)) throw oops('E-posta adresi geçersiz.', 'u');
  return e;
}
function passwordOf(raw) {
  const pw = String(raw || '');
  if (pw.length < 6) throw oops('Şifre en az 6 karakter olmalı.', 'p');
  return pw;
}
function providerSignIn(provider) {
  return signInWithPopup(auth, provider).catch((e) => {
    // Açılır pencere engellendiyse tam sayfa yönlendirmesiyle devam et.
    if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) {
      return signInWithRedirect(auth, provider);
    }
    throw fail(e);
  });
}

window.BilsemAuth = {
  configured: !!auth,
  async signIn(email, password) {
    need();
    const bad = L.checkSignIn(email, password);
    if (bad) throw oops(bad.msg, bad.field);
    const u = byName(email);
    if (!u) {
      const e = emailOf(email);
      try { await signInWithEmailAndPassword(auth, e, password); } catch (err) { throw fail(err); }
      return;
    }
    /* Yönetici: giriş ekranına yönetici kullanıcı adı ve şifresi yazılınca çocuğun uygulaması değil yönetici sayfası açılır.
       Oturum yönetici sayfalarının kullandığı ayrı Firebase örneğinde ("yonetici", js/yonetici-giris.js) açılır;
       uygulamanın kendi oturumuna dokunulmaz. Ana ekranda yönetici sayfalarına başka bağlantı yoktur. */
    if (u.name === L.ADMIN) {
      try { await signInWithEmailAndPassword(getAuth(initializeApp(cfg, 'yonetici')), u.email, L.passwordFor(password)); }
      catch (err) { throw fail(err, true); }   // aynı adla yeniden initializeApp var olan örneği verir
      location.assign('yonetici.html');
      return;
    }
    try { await signInWithEmailAndPassword(auth, u.email, L.passwordFor(password)); } catch (err) { throw fail(err, true); }
  },
  /* Hesap aç: kullanıcı adı zorunlu ve ekranda görünen ad olur. E-posta boşsa kullanıcı adıyla giriş yapılan
     e-postasız bir hesap açılır; e-posta yazılırsa giriş ve şifre kurtarma o e-postayla yapılır. */
  async signUp(email, password, name) {
    need();
    const shown = L.capital(String(name || '').trim().slice(0, 30));
    if (!shown) throw oops('Kullanıcı adını yaz.', 'n');
    let e, pw, u = null;
    if (!String(email || '').trim()) {
      u = byName(shown, 'n');
      if (!u) throw oops('Kullanıcı adında @ olmamalı.', 'n');
      if (String(password || '').length < L.MIN_PW) throw oops('Şifre en az ' + L.MIN_PW + ' karakter olmalı.', 'p');
      e = u.email; pw = L.passwordFor(password);
    } else {
      e = emailOf(email); pw = passwordOf(password);
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, e, pw);
      await updateProfile(cred.user, { displayName: shown });
      await cred.user.reload();
      emitUser(auth.currentUser);      // ilk olay ad yazılmadan gelmiş olabilir
    } catch (err) {
      if (u && err && err.code === 'auth/email-already-in-use') throw oops('Bu kullanıcı adı alınmış. Başka bir ad dene.', 'n');
      throw fail(err, !!u);
    }
  },
  /* Şifre sıfırlama bağlantısını e-postaya gönderir. Hesabın var olup olmadığı bilgisi verilmez. */
  async forgot(email) {
    need();
    const asName = L.username(email);
    if (asName !== null) {
      throw oops(L.validName(asName) ? 'Kullanıcı adıyla açılan hesabın şifresi e-postayla sıfırlanamaz. Veline sor.' : 'E-posta adresi geçersiz.', 'u');
    }
    const e = emailOf(email);
    try { await sendPasswordResetEmail(auth, e); } catch (err) { throw fail(err); }
  },
  google() {
    need();
    const p = new GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    return providerSignIn(p);
  },
  apple() {
    need();
    const p = new OAuthProvider('apple.com');
    p.addScope('name');
    p.addScope('email');
    return providerSignIn(p);
  },
  /* Adı değiştirir. E-posta, Google ya da Apple hesabında yalnızca ekranda görünen ad değişir.
     Kullanıcı adıyla açılan hesapta giriş adı da değişir (bkz. renameLogin); bunun için hesabın şifresi gerekir. */
  async rename(name, password) {
    need();
    const u = auth.currentUser;
    if (!u || u.uid !== uid) throw new Error('Önce giriş yap.');
    const shown = L.capital(String(name || '').trim().slice(0, 30));
    if (!shown) throw oops('Yeni adı yaz.', 'n');
    const login = L.nameOf(u.email, cfg);
    if (!login) {
      try {
        await updateProfile(u, { displayName: shown });
        await u.reload();
      } catch (err) { throw fail(err); }
      emitUser(auth.currentUser);
      return { login: false };
    }
    const n = byName(shown, 'n');
    if (!n) throw oops('Kullanıcı adında @ olmamalı.', 'n');
    if (n.name === login) {
      // giriş adı aynı, yalnızca yazılışı değişti (ör. "enes" → "Enes")
      try {
        await updateProfile(u, { displayName: shown });
        await u.reload();
      } catch (err) { throw fail(err); }
      emitUser(auth.currentUser);
      return { login: false };
    }
    if (!String(password || '')) throw oops('Şifreni yaz.', 'p');
    await renameLogin(u, n, shown, L.passwordFor(password));
    return { login: true, name: n.name, shown: shown };
  },
  /* force olmadan, son değişiklik buluta gönderilemezse çıkış yapılmaz ve hata fırlatılır
     (çıkışta bu cihazdaki kayıt silindiği için ilerleme kaybolmasın). */
  async out(force) {
    need();
    const ok = await sync();          // son değişiklik de buluta gitsin
    if (!ok && dirty && !force) {
      const err = new Error('Son ilerleme henüz buluta gönderilemedi.');
      err.code = 'bilsem/unsynced';
      throw err;
    }
    uid = null;
    dirty = false;
    await signOut(auth);
  },
};

/* ---------- giriş adını değiştirme ----------
 * Firebase'de giriş adı, hesabın e-posta adresidir (ad@<authDomain>). Bu adres doğrulanamadığı için e-posta
 * değiştirme kullanılamaz (e-posta keşfi koruması açıkken Firebase buna izin vermez). Onun yerine:
 *   1. Şifre doğrulanır (eski hesaba yeniden giriş; silme için de gerekir) ve ilerleme bulutla eşitlenir.
 *   2. Yeni ad için ikinci bir Firebase örneğinde aynı şifreyle yeni hesap açılır; ad alınmışsa burada durulur.
 *   3. İlerleme (veli şifresi, avatar ve ayarlar dahil) yeni hesabın bulut kaydına yazılır.
 *   4. Eski hesap silinir, yeni hesapla giriş yapılır. Bu cihazdaki kayıt yeni hesaba geçer.
 * 4. adımdan önce bir hata olursa yeni hesap silinir, eski hesap olduğu gibi kalır. Eski bulut kaydı kural gereği
 * silinemez; sahibi olmayan bu kayda kimse erişemez. */
let renaming = false;
let waitUser = null;     // { uid, done } — yeni hesabın giriş olayı yayınlanınca çözülür
async function renameLogin(old, n, shown, pw) {
  if (renaming) throw new Error('Ad değiştiriliyor, biraz bekle.');
  renaming = true;
  const Store = window.Bilsem && window.Bilsem.Store;
  let side = null, made = null, oldGone = false;
  try {
    try {
      await reauthenticateWithCredential(old, EmailAuthProvider.credential(old.email, pw));
    } catch (err) {
      throw BAD_LOGIN.indexOf(err && err.code) >= 0 ? oops('Şifre yanlış.', 'p') : fail(err, true);
    }
    if (!(await sync())) throw new Error('İlerleme buluta gönderilemedi. İnternet bağlantını kontrol edip tekrar dene.');
    const text = JSON.stringify(Store.data);

    side = initializeApp(cfg, 'ad-degistir-' + Date.now());
    const sideAuth = getAuth(side);
    try {
      made = (await createUserWithEmailAndPassword(sideAuth, n.email, pw)).user;
    } catch (err) {
      if (err && err.code === 'auth/email-already-in-use') throw oops('Bu kullanıcı adı alınmış. Başka bir ad dene.', 'n');
      throw fail(err, true);
    }
    try {
      await updateProfile(made, { displayName: shown });
      await setDoc(doc(getFirestore(side), 'users', made.uid), { data: text, updatedAt: serverTimestamp() });
    } catch (err) { throw fail(err, true); }

    // Eski hesap siliniyor: bu andan sonra eski hesaba eşitleme yapılmasın.
    clearTimeout(timer); timer = null; dirty = false; uid = null;
    // Eski hesabın veli sayfasındaki kaydı gizlenir (silinemez; yeni hesap girişte kendi kaydını açar).
    try { await setDoc(doc(db, 'profiles', old.uid), { gone: true }, { merge: true }); } catch (err) { /* önemli değil */ }
    try {
      await deleteUser(old);
      oldGone = true;
    } catch (err) {
      uid = old.uid;
      try { await setDoc(doc(db, 'profiles', old.uid), { gone: false }, { merge: true }); } catch (e2) { /* sonraki girişte düzelir */ }
      throw fail(err, true);
    }
    const ready = new Promise((done) => { waitUser = { uid: made.uid, done: done }; });
    try {
      await signInWithEmailAndPassword(auth, n.email, pw);
    } catch (err) {
      renaming = false;
      emit({ configured: true, user: null, error: 'Adın değişti ama giriş yapılamadı. Yeni adın "' + n.name + '" ile giriş yap.' });
      return;
    }
    renaming = false;
    await Promise.race([ready, new Promise((r) => setTimeout(r, 15000))]);
  } finally {
    renaming = false;
    waitUser = null;
    if (made && !oldGone) { try { await deleteUser(made); } catch (e) { /* yeni hesap yarım kaldı; eski hesap sağlam */ } }
    if (side) { try { await deleteApp(side); } catch (e) { /* önemli değil */ } }
  }
}

/* Veli sayfası (yonetici.html) için herkese kapalı bir "profiles" kaydı: yalnızca ad, giriş türü ve son giriş zamanı.
 * E-posta ve ilerleme yazılmaz. Kurallar (firestore.rules) okumayı yalnızca admins koleksiyonundaki hesaplara açar.
 * Başarısız olursa sessizce geçilir; giriş bundan etkilenmez. */
let lastProfile = '';
function saveProfile(u, label, provider) {
  if (!db || renaming) return;
  if (!u.displayName && u.email && label === u.email) label = 'Adsız';   // e-posta adresi veli sayfasına yazılmaz
  const key = u.uid + '|' + label + '|' + provider;
  if (key === lastProfile) return;
  lastProfile = key;
  setDoc(doc(db, 'profiles', u.uid), { name: String(label).slice(0, 40), provider: provider, lastLogin: serverTimestamp(), gone: false }, { merge: true })
    .catch(() => { lastProfile = ''; });
}

let lastCloud = null, lastOffline = false;
function emitUser(u) {
  if (!u || u.uid !== uid) return;
  const login = L.nameOf(u.email, cfg);           // kullanıcı adı hesabıysa adı
  const label = u.displayName || (login ? L.shownName(login) : u.email) || 'Hesap';
  const provider = login ? 'username' : (u.providerData && u.providerData[0] && u.providerData[0].providerId) || 'password';
  saveProfile(u, label, provider);
  emit({ configured: true, user: { uid: u.uid, name: label, email: login ? '' : u.email || '', login: login || '', provider: provider }, cloud: lastCloud, offline: lastOffline });
  if (waitUser && waitUser.uid === u.uid) { waitUser.done(); waitUser = null; }
}

if (auth) {
  // Açılır pencere yerine yönlendirme ile dönüldüyse sonucu al (hata varsa olay yoluyla gösterilir).
  getRedirectResult(auth).catch((e) => { if (e && e.code) emit({ configured: true, user: null, error: fail(e).message }); });

  onAuthStateChanged(auth, async (u) => {
    if (!u) {
      uid = null;
      lastProfile = '';
      if (renaming) return;          // ad değiştirilirken eski hesap silindi; yeni hesapla hemen giriş yapılıyor
      emit({ configured: true, user: null });
      return;
    }
    let cloud, offline = false;
    try {
      cloud = await fetchCloud(u.uid);
    } catch (e) {
      cloud = undefined;
    }
    if (cloud === undefined) {
      // Bulut okunamadı. Bu cihazda aynı hesabın kaydı varsa onunla devam edilir (internetsiz çalışma);
      // yoksa boş bir kayıt buluttaki ilerlemenin üzerine yazılmasın diye giriş reddedilir.
      let owner = null;
      try { owner = localStorage.getItem('bilsem.owner'); } catch (err) { owner = null; }
      if (owner !== u.uid) {
        emit({ configured: true, user: null, error: 'Kayıtlara ulaşılamadı. İnternet bağlantını kontrol edip tekrar giriş yap.' });
        try { await signOut(auth); } catch (err) { /* zaten çıkılmış olabilir */ }
        return;
      }
      offline = true;
      dirty = true;
    }
    uid = u.uid;
    lastCloud = offline ? null : cloud;
    lastOffline = offline;
    emitUser(u);
  });
} else if (!window.BILSEM_DENEME) {
  emit({ configured: false, user: null });
}
