/* Şekil galerisi kararlarını Firestore'a yazar ve oradan okur (sekiller.html).
 *
 * Kayıtlar soru denetiminin "denetim" koleksiyonuna "galeri-" ile başlayan kimliklerle girer; alanlar denetim
 * kayıtlarıyla aynıdır, bu yüzden firestore.rules değişmeden yazılabilir (soru denetimi bu kayıtları yok sayar).
 * Sayfa yalnızca yönetici girişiyle açılır. Bağlantı yoksa karar bu cihazda bekler, bağlantı gelince gönderilir. */

const B = window.Bilsem, G = B.SekilGaleri, cfg = window.BILSEM_FIREBASE;
const base = cfg ? 'https://firestore.googleapis.com/v1/projects/' + cfg.projectId + '/databases/(default)/documents/denetim' : '';
const QKEY = 'bilsem.sekilgaleri.bekleyen.v1';
const kutu = document.getElementById('sg');
let user = null, kapi = null, yuklendi = 0;

let bekleyen = new Set();
try { bekleyen = new Set(JSON.parse(localStorage.getItem(QKEY) || '[]')); } catch (e) { /* bozuk */ }
const saveQ = () => { try { localStorage.setItem(QKEY, JSON.stringify([...bekleyen])); } catch (e) { /* dolu */ } };

const toFields = (r) => ({
  tur: { stringValue: r.tur }, kademe: { integerValue: '0' }, no: { integerValue: '0' }, tohum: { integerValue: '0' },
  iz: { stringValue: r.iz }, soru: { stringValue: (r.soru || '').slice(0, 300) },
  karar: { stringValue: r.karar || '' }, not: { stringValue: (r.not || '').slice(0, 2000) }, at: { stringValue: r.at },
});
const fromDoc = (d) => {
  const f = d.fields || {}, s = (k) => (f[k] && f[k].stringValue) || '';
  return { id: d.name.split('/').pop(), tur: s('tur'), iz: s('iz'), soru: s('soru'), karar: s('karar'), not: s('not'), at: s('at'), kademe: 0, no: 0, tohum: 0 };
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
  for (let i = 0; i < 40; i++) {
    const j = await (await call(base + '?pageSize=300' + (page ? '&pageToken=' + encodeURIComponent(page) : ''))).json();
    (j.documents || []).forEach((d) => { const r = fromDoc(d); if (r.id.indexOf('galeri-') === 0) recs.push(r); });
    if (!j.nextPageToken) break;
    page = j.nextPageToken;
  }
  return recs;
}
const push = (rec) => call(base + '/' + encodeURIComponent(rec.id), { method: 'PATCH', body: JSON.stringify({ fields: toFields(rec) }) });

function durum() {
  if (!user) return;
  if (bekleyen.size) G.status(bekleyen.size + ' karar buluta gönderilmeyi bekliyor (bağlantı gelince gider). Bu cihazda kayıtlı.');
  else G.status('Kararlar bulutta' + (yuklendi ? ' (' + yuklendi + ' önceki karar yüklendi)' : '') + '.', true);
}

let gonderiyor = false;
async function flush() {
  if (!user || gonderiyor || !bekleyen.size) return durum();
  gonderiyor = true;
  try {
    for (let tur = 0; tur < 5 && bekleyen.size; tur++) {
      const byId = {};
      G.all().forEach((r) => { byId[r.id] = r; });
      for (const id of [...bekleyen]) {
        const rec = byId[id];
        if (rec) await push(rec);
        const simdi = G.all().find((r) => r.id === id);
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
  kutu.hidden = false;
  G.izin(true);
  G.render();
  G.status('Önceki kararlar buluttan yükleniyor…');
  try {
    const recs = await pull();
    yuklendi = recs.filter((r) => r.karar || r.not).length;
    G.merge(recs);
    const remote = {};
    recs.forEach((r) => { remote[r.id] = r.at; });
    G.all().forEach((r) => { if (r.at && !(remote[r.id] && remote[r.id] >= r.at)) bekleyen.add(r.id); });
    saveQ();
    await flush();
  } catch (e) {
    if (e instanceof Yetkisiz) return kapi.yetkisiz();
    G.status('Buluta bağlanılamadı. Kararlar bu cihazda tutuluyor ve bağlantı gelince gönderilecek.');
  }
}

G.izin(false);
kutu.hidden = true;
G.onChange((rec) => { bekleyen.add(rec.id); saveQ(); flush(); });
window.addEventListener('online', flush);

kapi = window.YoneticiKapisi({
  kutu: document.getElementById('giris'),
  baslik: 'Şekil galerisi',
  acilinca: start,
  kapaninca: () => { user = null; kutu.hidden = true; G.izin(false); },
});
setInterval(flush, 60000);
