/* Denetim kararlarını Firestore'daki "denetim" koleksiyonuna yazar ve oradan okur (denetim.html).
 * Uygulamayla aynı oturumu kullanır: önce uygulamada veli hesabıyla giriş yapılmış olmalı.
 * Kurallar (firestore.rules) yalnızca admins koleksiyonundaki hesaba izin verir. İzin yoksa ya da giriş
 * yapılmamışsa kararlar yalnızca bu tarayıcıda kalır; panel yine çalışır. */
import { initializeApp, getAuth, onAuthStateChanged } from './vendor/firebase.js';

const B = window.Bilsem, D = B.Denetim, cfg = window.BILSEM_FIREBASE;
const base = cfg ? 'https://firestore.googleapis.com/v1/projects/' + cfg.projectId + '/databases/(default)/documents/denetim' : '';
let user = null, allowed = false;

const toFields = (r) => ({
  tur: { stringValue: r.tur }, kademe: { integerValue: String(r.kademe) }, no: { integerValue: String(r.no) },
  tohum: { integerValue: String(r.tohum) }, iz: { stringValue: r.iz }, soru: { stringValue: r.soru || '' },
  karar: { stringValue: r.karar || '' }, not: { stringValue: (r.not || '').slice(0, 2000) }, at: { stringValue: r.at },
});
const fromDoc = (d) => {
  const f = d.fields || {}, s = (k) => (f[k] && f[k].stringValue) || '', n = (k) => Number(f[k] && f[k].integerValue) || 0;
  return { id: d.name.split('/').pop(), tur: s('tur'), kademe: n('kademe'), no: n('no'), tohum: n('tohum'), iz: s('iz'), soru: s('soru'), karar: s('karar'), not: s('not'), at: s('at') };
};

async function call(url, opts) {
  const token = await user.getIdToken();
  return fetch(url, Object.assign({}, opts, { headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } }));
}

async function pull() {
  const recs = [];
  let page = '';
  for (let i = 0; i < 20; i++) {
    const res = await call(base + '?pageSize=300' + (page ? '&pageToken=' + encodeURIComponent(page) : ''));
    if (res.status === 401 || res.status === 403) return null;
    if (!res.ok) throw new Error(String(res.status));
    const j = await res.json();
    (j.documents || []).forEach((d) => recs.push(fromDoc(d)));
    if (!j.nextPageToken) break;
    page = j.nextPageToken;
  }
  return recs;
}

async function push(rec) {
  const res = await call(base + '/' + encodeURIComponent(rec.id), { method: 'PATCH', body: JSON.stringify({ fields: toFields(rec) }) });
  if (!res.ok) throw new Error(String(res.status));
}

async function start(u) {
  user = u;
  allowed = false;
  if (!u) return D.status('Giriş yapılmamış: kararlar yalnızca bu cihazda. Buluta da yazmak için önce uygulamada veli hesabıyla giriş yap.');
  try {
    const recs = await pull();
    if (recs === null) return D.status('Bu hesabın bulut izni yok: kararlar yalnızca bu cihazda. "Kararları kopyala" ile gönderebilirsin.');
    allowed = true;
    D.merge(recs);
    // Buluttaki eski ya da eksik kayıtları bu cihazdakilerle tamamla
    const remote = {};
    recs.forEach((r) => { remote[r.id] = r.at; });
    // karar ve notu boşaltılmış (geri alınmış) kayıtlar da gider ki buluttaki eski "kaldır" silinsin
    const missing = D.all().filter((r) => r.at && !(remote[r.id] && remote[r.id] >= r.at));
    for (const r of missing) await push(r);
    D.status('Kararlar buluta da kaydediliyor (' + (recs.length + missing.length) + ' kayıt).', true);
  } catch (e) {
    D.status('Buluta bağlanılamadı: kararlar şimdilik yalnızca bu cihazda.');
  }
}

D.onChange((rec) => {
  if (!allowed || !user) return;
  push(rec).catch(() => D.status('Son karar buluta yazılamadı; bu cihazda kayıtlı. Sayfayı yenileyince tekrar denenir.'));
});

if (cfg) {
  const auth = getAuth(initializeApp(cfg));
  onAuthStateChanged(auth, start);
} else {
  D.status('Firebase ayarlanmamış: kararlar yalnızca bu cihazda.');
}
