/* Veli sayfalarının ortak girişi (denetim.html ve yonetici.html).
 *
 * İki sayfa da tek yöntemle açılır: "yonetici" kullanıcı adı + şifre. Giriş uygulamanın kullanıcı adı
 * mantığıyla yapılır (js/kullanici.js: ad → yonetici@<authDomain>, şifre → "bilsem:" + şifre).
 * Oturum ayrı bir Firebase örneğinde ("yonetici") tutulur: Enes aynı tablette uygulamaya girmiş olsa
 * bile bu sayfalardaki giriş/çıkış onun oturumunu etkilemez.
 *
 * Yetki istemcide değil kurallarda: firestore.rules yalnızca yönetici e-postasına (ve eski admins/{uid}
 * kayıtlarına) izin verir. Sayfa, sunucu 401/403 dönünce yetkisiz() ile girişe geri döner.
 *
 * Sayfada damgalı bir modül olarak yüklenir ve window.YoneticiKapisi olur (modüller sırayla çalışır):
 *   const kapi = window.YoneticiKapisi({ kutu, acilinca(user), kapaninca() });
 *   kapi.yetkisiz();   // sunucu reddetti
 */
import {
  initializeApp, getAuth, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut,
} from './vendor/firebase.js';

const L = window.BilsemLogin, cfg = window.BILSEM_FIREBASE;

const CSS = `
.yg { max-width: 460px; margin: 24px auto; padding: 20px; border-radius: 20px; background: var(--surface, var(--card, #fff)); color: var(--ink, #222);
  box-shadow: inset 0 0 0 2px var(--line, #ddd); display: flex; flex-direction: column; gap: 12px; font-family: var(--font-body, system-ui, sans-serif); }
.yg h1 { margin: 0; font: 800 24px/1.2 var(--font-display, inherit); }
.yg p { margin: 0; }
.yg .yg-sub { color: var(--ink-soft, var(--mute, #666)); font-weight: 600; }
.yg label { display: flex; flex-direction: column; gap: 4px; font-weight: 800; }
.yg input { font: 600 17px/1.3 inherit; padding: 12px 14px; border-radius: 14px; border: 2px solid var(--line-strong, var(--line, #bbb)); background: var(--bg, #fff); color: inherit; min-height: 48px; }
.yg input[readonly] { opacity: .75; }
.yg input[aria-invalid="true"] { border-color: var(--bad, #c0392b); }
.yg-btn { font: 800 18px/1 var(--font-display, inherit); min-height: 50px; padding: 10px 18px; border: 0; border-radius: 16px; cursor: pointer;
  background: var(--sun, var(--acc, #6c4fd1)); color: var(--sun-ink, #fff); box-shadow: 0 4px 0 var(--sun-dark, rgba(0,0,0,.25)); }
.yg-btn[disabled] { opacity: .6; cursor: default; }
.yg-link { background: none; border: 0; padding: 4px 0; font: inherit; font-weight: 700; color: var(--ink-soft, var(--mute, #666)); text-decoration: underline; cursor: pointer; align-self: flex-start; }
.yg-err { color: var(--bad-ink, var(--bad, #c0392b)); font-weight: 700; min-height: 1.2em; }
.yg-bar { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; max-width: 900px; margin: 0 auto; padding: 10px 14px 0;
  font: 700 14px/1.2 var(--font-body, system-ui, sans-serif); color: var(--ink-soft, var(--mute, #666)); }
.yg-bar a { color: inherit; }
.yg-bar button { font: inherit; padding: 6px 12px; border-radius: 10px; border: 2px solid var(--line-strong, var(--line, #bbb)); background: transparent; color: inherit; cursor: pointer; }
`;

const MSG = {
  'auth/invalid-credential': 'Kullanıcı adı ya da şifre yanlış.',
  'auth/invalid-login-credentials': 'Kullanıcı adı ya da şifre yanlış.',
  'auth/user-not-found': 'Kullanıcı adı ya da şifre yanlış.',
  'auth/wrong-password': 'Kullanıcı adı ya da şifre yanlış.',
  'auth/email-already-in-use': 'Yönetici hesabı zaten açılmış. Şifrenle giriş yap.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.',
  'auth/network-request-failed': 'İnternet bağlantısı yok gibi görünüyor.',
  'auth/operation-not-allowed': 'E-posta/şifre girişi Firebase\'de açık değil.',
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function yoneticiKapisi({ kutu, baslik, acilinca, kapaninca }) {
  if (!document.getElementById('yg-css')) {
    const st = document.createElement('style');
    st.id = 'yg-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  if (!cfg || !L) {
    kutu.innerHTML = '<div class="yg"><p class="yg-err">Firebase ayarlanmamış; giriş yapılamıyor.</p></div>';
    return { yetkisiz() {}, auth: null };
  }
  const auth = getAuth(initializeApp(cfg, 'yonetici'));
  let mod = 'giris', acik = false, sonHata = '';

  function form() {
    acik = false;
    if (kapaninca) kapaninca();
    const ac = mod === 'ac';
    kutu.innerHTML = '<form class="yg" novalidate>' +
      '<h1>' + esc(ac ? 'Yönetici hesabını aç' : (baslik || 'Yönetici girişi')) + '</h1>' +
      '<p class="yg-sub">' + (ac
        ? 'Bu yalnızca bir kez yapılır. Kullanıcı adı sabittir; en az ' + L.ADMIN_MIN_PW + ' karakterli bir şifre seç ve bir yere not et.'
        : 'Soru denetimi ve veli sayfası aynı hesapla açılır.') + '</p>' +
      '<label>Kullanıcı adı<input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" value="' + L.ADMIN + '"' + (ac ? ' readonly' : '') + '></label>' +
      '<label>Şifre<input name="p" type="password" autocomplete="' + (ac ? 'new-password' : 'current-password') + '"></label>' +
      (ac ? '<label>Şifre (tekrar)<input name="p2" type="password" autocomplete="new-password"></label>' : '') +
      '<p class="yg-err" role="alert">' + esc(sonHata) + '</p>' +
      '<button class="yg-btn" type="submit">' + (ac ? 'Hesabı aç ve gir' : 'Giriş yap') + '</button>' +
      '<button class="yg-link" type="button" data-mod="' + (ac ? 'giris' : 'ac') + '">' +
      (ac ? 'Hesap zaten açık: girişe dön' : 'Yönetici hesabı henüz yok mu? İlk kez aç') + '</button></form>';
    sonHata = '';
    const f = kutu.querySelector('form'), err = f.querySelector('.yg-err');
    f.querySelector('[data-mod]').onclick = () => { mod = ac ? 'giris' : 'ac'; form(); };
    (ac ? f.p : (f.u.value ? f.p : f.u)).focus();
    const bad = (input, msg) => { err.textContent = msg; if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); } };
    f.onsubmit = async (e) => {
      e.preventDefault();
      f.querySelectorAll('input').forEach((i) => i.removeAttribute('aria-invalid'));
      const name = L.username(f.u.value), pw = f.p.value;
      if (!name) return bad(f.u, 'Kullanıcı adını yaz.');
      if (!pw) return bad(f.p, 'Şifreni yaz.');
      if (ac && pw.length < L.ADMIN_MIN_PW) return bad(f.p, 'Şifre en az ' + L.ADMIN_MIN_PW + ' karakter olmalı.');
      if (ac && pw !== f.p2.value) return bad(f.p2, 'Şifreler aynı değil.');
      const btn = f.querySelector('.yg-btn');
      btn.disabled = true;
      btn.textContent = ac ? 'Açılıyor…' : 'Giriliyor…';
      try {
        if (ac) await createUserWithEmailAndPassword(auth, L.adminEmail(cfg), L.passwordFor(pw));
        else await signInWithEmailAndPassword(auth, L.emailFor(name, cfg), L.passwordFor(pw));
        mod = 'giris';
      } catch (x) {
        if (x && x.code === 'auth/email-already-in-use') mod = 'giris';
        sonHata = (x && MSG[x.code]) || 'Bir sorun oldu. Tekrar dene.';
        form();
        if (mod === 'giris' && x && MSG[x.code] && /yanlış/.test(MSG[x.code])) kutu.querySelector('[name=p]').setAttribute('aria-invalid', 'true');
      }
    };
  }

  function bar(user) {
    const ad = L.nameOf(user.email, cfg);
    const diger = /yonetici\.html/.test(location.pathname) ? ['denetim.html', 'Soru denetimi'] : ['yonetici.html', 'Giriş yapanlar'];
    kutu.innerHTML = '<div class="yg-bar"><span>' + esc(ad === L.ADMIN ? 'Yönetici' : ad ? L.shownName(ad) : (user.email || 'Hesap')) + ' olarak girdin</span>' +
      '<a href="' + diger[0] + '">' + diger[1] + '</a>' +
      '<button type="button" data-cik>Çıkış yap</button></div>';
    kutu.querySelector('[data-cik]').onclick = () => signOut(auth);
  }

  kutu.innerHTML = '<div class="yg"><p class="yg-sub">Giriş denetleniyor…</p></div>';
  onAuthStateChanged(auth, (user) => {
    if (!user) return form();
    bar(user);
    acik = true;
    acilinca(user);
  });

  return {
    auth,
    /* Sunucu bu hesabı reddetti: çıkış yap, girişte nedenini söyle. */
    yetkisiz() {
      if (!acik) return;
      const u = auth.currentUser;
      sonHata = u && u.email === L.adminEmail(cfg)
        ? 'Sunucu yönetici hesabını tanımadı: firestore.rules Firebase konsolunda henüz yayınlanmamış olabilir.'
        : 'Bu hesabın yönetici izni yok. "' + L.ADMIN + '" kullanıcı adıyla gir.';
      mod = 'giris';
      signOut(auth);
    },
  };
}

window.YoneticiKapisi = yoneticiKapisi;
