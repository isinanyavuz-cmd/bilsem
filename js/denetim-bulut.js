/* Denetim kararlarını Firestore'daki "denetim" koleksiyonuna yazar ve oradan okur (denetim.html).
 *
 * Panel yalnızca yönetici girişiyle açılır (js/yonetici-giris.js, window.YoneticiKapisi). Giriş yapılınca buluttaki bütün kararlar
 * yüklenir; böylece başka cihazda ya da sonraki denetimde verilmiş kararlar ilgili soruda ve bölüm listesinde
 * görünür. Her karar hemen buluta yazılır. Bağlantı yoksa karar bu cihazda "bekleyen" listesine girer ve
 * bağlantı gelince (ya da sayfa yeniden açılınca) gönderilir. Yetki kurallardadır (firestore.rules). */

const B = window.Bilsem, D = B.Denetim, cfg = window.BILSEM_FIREBASE;
const base = cfg ? 'https://firestore.googleapis.com/v1/projects/' + cfg.projectId + '/databases/(default)/documents/denetim' : '';
const QKEY = 'bilsem.denetim.bekleyen.v1';
const den = document.getElementById('den');
let user = null, kapi = null, yuklendi = 0;

/* bekleyen kararların kimlikleri (gönderilememiş) */
let bekleyen = new Set();
try { bekleyen = new Set(JSON.parse(localStorage.getItem(QKEY) || '[]')); } catch (e) { /* bozuk */ }
const saveQ = () => { try { localStorage.setItem(QKEY, JSON.stringify([...bekleyen])); } catch (e) { /* dolu */ } };

const toFields = (r) => ({
  tur: { stringValue: r.tur }, kademe: { integerValue: String(r.kademe) }, no: { integerValue: String(r.no) },
  tohum: { integerValue: String(r.tohum) }, iz: { stringValue: r.iz }, soru: { stringValue: (r.soru || '').slice(0, 300) },
  karar: { stringValue: r.karar || '' }, not: { stringValue: (r.not || '').slice(0, 2000) }, at: { stringValue: r.at },
});
const fromDoc = (d) => {
  const f = d.fields || {}, s = (k) => (f[k] && f[k].stringValue) || '', n = (k) => Number(f[k] && f[k].integerValue) || 0;
  return { id: d.name.split('/').pop(), tur: s('tur'), kademe: n('kademe'), no: n('no'), tohum: n('tohum'), iz: s('iz'), soru: s('soru'), karar: s('karar'), not: s('not'), at: s('at') };
};

class Yetkisiz extends Error {}
async function call(url, opts) {
  const token = await user.getIdToken();
  const res = await fetch(url, Object.assign({}, opts, { headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } }));
  if (res.status === 401 || res.status === 403) throw new Yetkisiz(String(res.status));
  if (!res.ok) throw new Error(String(res.status));
  return res;
}

async function pull() {
  const recs = [];
  let page = '';
  for (let i = 0; i < 20; i++) {
    const j = await (await call(base + '?pageSize=300' + (page ? '&pageToken=' + encodeURIComponent(page) : ''))).json();
    (j.documents || []).forEach((d) => { const r = fromDoc(d); if (r.id.indexOf('galeri-') !== 0) recs.push(r); });   // galeri- kayıtları şekil galerisinin (sekiller.html)
    if (!j.nextPageToken) break;
    page = j.nextPageToken;
  }
  return recs;
}
const push = (rec) => call(base + '/' + encodeURIComponent(rec.id), { method: 'PATCH', body: JSON.stringify({ fields: toFields(rec) }) });

function durum() {
  if (!user) return;
  if (bekleyen.size) D.status(bekleyen.size + ' karar buluta gönderilmeyi bekliyor (bağlantı gelince gider). Hepsi bu cihazda da kayıtlı.');
  else D.status('Kararlar bulutta. Buluttan ' + yuklendi + ' önceki karar yüklendi; yenileri anında kaydediliyor.', true);
}

let gonderiyor = false;
async function flush() {
  if (!user || gonderiyor || !bekleyen.size) return durum();
  gonderiyor = true;
  try {
    // Gönderim sürerken aynı soru yeniden değişirse kimlik kuyrukta kalır ve döngü yeni sürümü de gönderir.
    for (let tur = 0; tur < 5 && bekleyen.size; tur++) {
      const byId = {};
      D.all().forEach((r) => { byId[r.id] = r; });
      for (const id of [...bekleyen]) {
        const rec = byId[id];
        if (rec) await push(rec);
        const simdi = D.all().find((r) => r.id === id);
        if (!rec || !simdi || simdi.at === rec.at) { bekleyen.delete(id); saveQ(); }
      }
    }
  } catch (e) {
    if (e instanceof Yetkisiz) return kapi.yetkisiz();
  } finally {
    gonderiyor = false;
    durum();
  }
}

async function start(u) {
  user = u;
  den.hidden = false;
  D.izin(true);
  D.status('Önceki kararlar buluttan yükleniyor…');
  try {
    const recs = await pull();
    yuklendi = recs.filter((r) => r.karar || r.not).length;
    D.merge(recs);
    // Bu cihazda olup bulutta olmayan ya da buluttakinden yeni kararlar da gönderilsin
    // (karar ve notu boşaltılmış, yani geri alınmış kayıtlar da: buluttaki eski "kaldır" silinsin).
    const remote = {};
    recs.forEach((r) => { remote[r.id] = r.at; });
    D.all().forEach((r) => { if (r.at && !(remote[r.id] && remote[r.id] >= r.at)) bekleyen.add(r.id); });
    saveQ();
    await flush();
  } catch (e) {
    if (e instanceof Yetkisiz) return kapi.yetkisiz();
    D.status('Buluta bağlanılamadı. Kararlar bu cihazda tutuluyor ve bağlantı gelince gönderilecek.');
  }
}

D.izin(false);
den.hidden = true;
D.onChange((rec) => {
  bekleyen.add(rec.id);
  saveQ();
  flush();
});
window.addEventListener('online', flush);

kapi = window.YoneticiKapisi({
  kutu: document.getElementById('giris'),
  baslik: 'Soru denetimi',
  acilinca: start,
  kapaninca: () => { user = null; den.hidden = true; D.izin(false); },
});
setInterval(flush, 60000);
