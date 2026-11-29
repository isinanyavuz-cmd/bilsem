/* Hesap girişi (Firebase Auth) ve ilerlemenin buluta kaydı (Firestore).
 * ES modülüdür: index.html içinde <script type="module"> ile yüklenir.
 * Firebase SDK'sı js/vendor/firebase.js içinde tek dosya olarak gelir (tools/firebase-entry.js'ten derlenir).
 *
 * Dışarıya iki nesne açar:
 *   window.BilsemAuth  -> signIn, signUp, forgot, google, apple, out
 *   window.BilsemSync  -> push(): ilerlemeyi bulutla eşitler (kısa gecikmeli); sync(): hemen eşitler
 * Durum değişince "bilsem:auth" olayı yayınlanır (detail: { configured, user, cloud, offline, error }).
 * Eşitlemede buluttan gelen ilerleme bu cihazdakiyle birleşir; değiştiyse "bilsem:synced" olayı yayınlanır.
 *
 * Eşitleme: önce bulut kaydı okunur, bu cihazdakiyle birleştirilir (Bilsem.Store.mergeCloud), sonra
 * birleşen kayıt geri yazılır. Böylece iki cihaz birbirinin ilerlemesini silmez. İnternet yoksa uygulama
 * bu cihazdaki kayıtla çalışmayı sürdürür; bağlantı gelince ya da sayfaya dönülünce yeniden eşitlenir.
 */

import {
  initializeApp, getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  updateProfile, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInWithRedirect,
  getRedirectResult, signOut, sendPasswordResetEmail, getFirestore, doc, getDoc, setDoc, serverTimestamp,
} from './vendor/firebase.js';

const cfg = window.BILSEM_FIREBASE || null;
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
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.',
  'auth/network-request-failed': 'İnternet bağlantısı yok gibi görünüyor.',
  'auth/popup-closed-by-user': 'Giriş penceresi kapatıldı.',
  'auth/cancelled-popup-request': 'Giriş penceresi kapatıldı.',
  'auth/account-exists-with-different-credential': 'Bu e-posta başka bir giriş yöntemiyle açılmış (ör. Google).',
  'auth/operation-not-allowed': 'Bu giriş yöntemi Firebase’de açık değil.',
  'auth/unauthorized-domain': 'Bu adres Firebase’de yetkili alan adları arasında değil.',
};
const BAD_LOGIN = ['auth/invalid-credential', 'auth/invalid-login-credentials', 'auth/user-not-found', 'auth/wrong-password'];
function fail(e, byName) {
  const bad = e && BAD_LOGIN.indexOf(e.code) >= 0;
  const err = new Error(byName && bad ? 'Kullanıcı adı ya da şifre yanlış.' : (e && MSG[e.code]) || 'Bir sorun oldu. Tekrar dene.');
  err.code = e && e.code;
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
function byName(raw) {
  const name = L.username(raw);
  if (name === null) return null;
  if (!L.validName(name)) throw new Error('Kullanıcı adı yalnızca harf ve rakam içerebilir (en az 2 karakter).');
  return { name: name, email: L.emailFor(name, cfg) };
}
function emailOf(raw) {
  const e = String(raw || '').trim().toLowerCase();
  if (!e) throw new Error('E-posta adresini yaz.');
  if (!EMAIL_RE.test(e)) throw new Error('E-posta adresi geçersiz.');
  return e;
}
function passwordOf(raw) {
  const pw = String(raw || '');
  if (pw.length < 6) throw new Error('Şifre en az 6 karakter olmalı.');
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
    const u = byName(email);
    if (!u) {
      const e = emailOf(email);
      try { await signInWithEmailAndPassword(auth, e, password); } catch (err) { throw fail(err); }
      return;
    }
    const pw = L.passwordFor(password);
    try {
      await signInWithEmailAndPassword(auth, u.email, pw);
    } catch (err) {
      // Listedeki çocuk hesabı henüz yoksa ilk girişte açılır. Hesap zaten varsa şifre yanlıştır.
      const shown = L.autoCreate(u.name);
      if (!shown || BAD_LOGIN.indexOf(err && err.code) < 0 || String(password || '').length < L.MIN_PW) throw fail(err, true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, u.email, pw);
        await updateProfile(cred.user, { displayName: shown });
        await cred.user.reload();
        emitUser(auth.currentUser);    // ilk olay ad yazılmadan gelmiş olabilir
      } catch (err2) { throw fail(err2.code === 'auth/email-already-in-use' ? err : err2, true); }
    }
  },
  /* Hesap aç: kullanıcı adı zorunlu ve ekranda görünen ad olur. E-posta boşsa kullanıcı adıyla giriş yapılan
     e-postasız bir hesap açılır; e-posta yazılırsa giriş ve şifre kurtarma o e-postayla yapılır. */
  async signUp(email, password, name) {
    need();
    const shown = String(name || '').trim().slice(0, 30);
    if (!shown) throw new Error('Kullanıcı adını yaz.');
    let e, pw, u = null;
    if (!String(email || '').trim()) {
      u = byName(shown);
      if (!u) throw new Error('Kullanıcı adında @ olmamalı.');
      if (String(password || '').length < L.MIN_PW) throw new Error('Şifre en az ' + L.MIN_PW + ' karakter olmalı.');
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
      if (u && err && err.code === 'auth/email-already-in-use') throw new Error('Bu kullanıcı adı alınmış. Başka bir ad dene.');
      throw fail(err, !!u);
    }
  },
  /* Şifre sıfırlama bağlantısını e-postaya gönderir. Hesabın var olup olmadığı bilgisi verilmez. */
  async forgot(email) {
    need();
    if (byName(email)) throw new Error('Kullanıcı adıyla açılan hesabın şifresi e-postayla sıfırlanamaz. Veliden yardım iste.');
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

let lastCloud = null, lastOffline = false;
function emitUser(u) {
  if (!u || u.uid !== uid) return;
  const login = L.nameOf(u.email, cfg);           // kullanıcı adı hesabıysa adı
  const label = u.displayName || (login ? L.shownName(login) : u.email) || 'Hesap';
  const provider = login ? 'username' : (u.providerData && u.providerData[0] && u.providerData[0].providerId) || 'password';
  emit({ configured: true, user: { uid: u.uid, name: label, email: login ? '' : u.email || '', login: login || '', provider: provider }, cloud: lastCloud, offline: lastOffline });
}

if (auth) {
  // Açılır pencere yerine yönlendirme ile dönüldüyse sonucu al (hata varsa olay yoluyla gösterilir).
  getRedirectResult(auth).catch((e) => { if (e && e.code) emit({ configured: true, user: null, error: fail(e).message }); });

  onAuthStateChanged(auth, async (u) => {
    if (!u) {
      uid = null;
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
} else {
  emit({ configured: false, user: null });
}
