/* Veli sayfası: uygulamaya giriş yapmış hesapların adlarını listeler (yonetici.html).
 * Uygulamayla aynı adreste açıldığı için aynı oturumu kullanır; önce uygulamadan giriş yapmak yeter.
 * Liste Firestore'daki "profiles" koleksiyonundan gelir; kurallar yalnızca "admins" koleksiyonunda kimliği
 * olan hesaba okuma izni verir (firestore.rules). Sayfa gizlenmiş olsa da koruma kurallardadır.
 * Kayıtlar, hesabın uygulamaya ilk girişinden itibaren oluşur; bu özellikten önce açılıp bir daha girmeyenler görünmez. */
import { initializeApp, getAuth, onAuthStateChanged } from './vendor/firebase.js';

const cfg = window.BILSEM_FIREBASE;
const out = document.getElementById('out');
const TYPES = { username: 'Kullanıcı adı', password: 'E-posta', 'google.com': 'Google', 'apple.com': 'Apple' };

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function when(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d) ? '—' : d.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function notSignedIn() {
  out.innerHTML = '<p>Önce uygulamada veli hesabınla giriş yap, sonra bu sayfayı yenile.</p>' +
    '<a class="btn" href="./">Uygulamayı aç</a>';
}
function notAdmin(uid) {
  out.innerHTML = '<p class="err"><strong>Bu hesap veli olarak tanımlı değil.</strong></p>' +
    '<p>İlk kurulumda Firebase konsolunda <code>admins</code> koleksiyonuna bu hesabın kimliğiyle bir kayıt eklemen gerekir. Hesap kimliğin:</p>' +
    '<p><code id="uid">' + esc(uid) + '</code></p>' +
    '<button type="button" id="copy">Kimliği kopyala</button>';
  document.getElementById('copy').onclick = function () {
    try { navigator.clipboard.writeText(uid); this.textContent = 'Kopyalandı'; } catch (e) { /* elle seçilir */ }
  };
}

/* Firestore REST: profiles koleksiyonu, son girişe göre. Boş (alanı olmayan) kayıtlar atlanır. */
async function load(token) {
  const url = 'https://firestore.googleapis.com/v1/projects/' + cfg.projectId + '/databases/(default)/documents:runQuery';
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'profiles' }], limit: 1000 } }),
  });
  if (res.status === 403 || res.status === 401) return null;
  if (!res.ok) throw new Error('Liste alınamadı (' + res.status + ').');
  const rows = await res.json();
  const list = [];
  rows.forEach((r) => {
    if (!r.document) return;
    const f = r.document.fields || {};
    if (!f.name || (f.gone && f.gone.booleanValue)) return;
    list.push({ name: f.name.stringValue || '', provider: f.provider ? f.provider.stringValue : '', last: f.lastLogin ? f.lastLogin.timestampValue : '' });
  });
  list.sort((a, b) => (b.last || '').localeCompare(a.last || ''));
  return list;
}

function show(list) {
  out.innerHTML = '<div class="tools"><span class="count"></span>' +
    '<input type="search" id="q" placeholder="Ada göre ara" aria-label="Ada göre ara"><button type="button" id="again">Yenile</button></div>' +
    '<table><thead><tr><th>Ad</th><th>Giriş türü</th><th>Son giriş</th></tr></thead><tbody id="rows"></tbody></table>' +
    '<p class="muted" id="none" hidden>Henüz kayıt yok. Kayıtlar, hesapların bu sürümden sonraki ilk girişinde oluşur.</p>';
  const rows = document.getElementById('rows'), count = out.querySelector('.count');
  function draw() {
    const q = document.getElementById('q').value.trim().toLocaleLowerCase('tr-TR');
    const sel = list.filter((x) => !q || x.name.toLocaleLowerCase('tr-TR').indexOf(q) >= 0);
    count.textContent = sel.length === list.length ? list.length + ' hesap' : sel.length + ' / ' + list.length + ' hesap';
    rows.innerHTML = sel.map((x) => '<tr><td class="n">' + esc(x.name) + '</td><td>' + esc(TYPES[x.provider] || x.provider || '—') + '</td><td>' + esc(when(x.last)) + '</td></tr>').join('');
    document.getElementById('none').hidden = list.length > 0;
  }
  document.getElementById('q').oninput = draw;
  document.getElementById('again').onclick = () => run(auth.currentUser);
  draw();
}

let auth = null;
async function run(user) {
  if (!user) return notSignedIn();
  out.textContent = 'Yükleniyor…';
  try {
    const list = await load(await user.getIdToken());
    if (list === null) return notAdmin(user.uid);
    show(list);
  } catch (e) {
    out.innerHTML = '<p class="err">' + esc(e && e.message || 'Bir sorun oldu.') + '</p><button type="button" id="retry">Tekrar dene</button>';
    document.getElementById('retry').onclick = () => run(auth.currentUser);
  }
}

if (!cfg) {
  out.textContent = 'Firebase ayarlanmamış.';
} else {
  auth = getAuth(initializeApp(cfg));
  let first = true;
  onAuthStateChanged(auth, (u) => { first = false; run(u); });
  setTimeout(() => { if (first) notSignedIn(); }, 8000);
}
