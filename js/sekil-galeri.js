/* Şekil galerisi (sekiller.html): oyunda kullanılan bütün şekiller bölüm bölüm, tek sayfada.
 *
 * Yönetici her şekle dokunup seçer; seçili şekle yorum yazar ya da "Kaldır" der. Sayfanın altındaki çubukta
 * "Seçilenleri kaldır" düğmesi seçili şekillerin hepsini bir kerede kaldırılacak diye işaretler. Her bölümün
 * başında o bölüm için genel bir açıklama kutusu vardır.
 *
 * Kaldır bir KARARDIR: şekil oyundan silinmez. Kararlar bu tarayıcıya (localStorage) ve yönetici girişliyse
 * Firestore'daki "denetim" koleksiyonuna "galeri-" ile başlayan kimliklerle yazılır (js/sekil-galeri-bulut.js;
 * denetim koleksiyonunun kuralları olduğu gibi yeter, kural yayını gerekmez). "Kararları kopyala" düz metin verir.
 *
 * Kayıt biçimi (denetim kayıtlarıyla aynı alanlar):
 *   şekil:  { id: 'galeri-sekil-<kimlik>', tur: '<bölüm anahtarı>', iz: '<kimlik>', soru: '<ad> · <bölüm adı>', karar: 'kaldir' | '', not: '<yorum>' }
 *   bölüm:  { id: 'galeri-bolum-<anahtar>', tur: '<anahtar>', iz: 'bolum', soru: 'Bölüm açıklaması · <bölüm adı>', karar: '', not: '<açıklama>' }
 * Kimlik: klasik ve bölüm şekillerinde js/shapes.js SHAPES anahtarı, kil resimlerde 'nesne-<anahtar>'. */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes;
  const KEY = 'bilsem.sekilgaleri.v1';
  const ON = 'galeri-';
  const COL = ['blue', 'red', 'green', 'purple', 'orange', 'yellow'];
  const cat = (id) => (B.catById(id) || { name: id }).name;

  /* ---------- bölümler ve şekilleri ---------- */
  const TAKIM_ADI = {
    alet: 'Aletler', tirmik: 'Diş sayısı artan tırmıklar', kap: 'İçine şekil konanlar',
    aynaTam: 'Aynada aynı kalanlar', aynaDik: 'Sağı solu eş olanlar',
    geoA: 'Geometrik', basamak: 'Basamaklar', duz: 'Düz kenarlılar', yuvarlak: 'Yuvarlaklar',
    calgi: 'Çalgılar', deniz: 'Deniz canlıları',
  };
  const NESNE_AILE = { meyve: 'Meyve ve sebze', hayvan: 'Hayvanlar', yan: 'Yiyecekler', esya: 'Eşyalar', doga: 'Hava ve doğa' };
  /* [anahtar, bölüm adı, takımlar] — anahtar bölümün tür kimliği (core.js CATS) */
  const PLAN = [
    ['klasik', 'Klasik şekiller', null, 'Şekil Örüntüsü, Şekil Tablosu, Döndürme ve Ayna Görüntüsü'],
    ['analogy', null, ['geoA', 'duz', 'yuvarlak', 'basamak']],
    ['odd', null, ['calgi', 'deniz']],
    ['mirror', null, ['aynaTam', 'aynaDik']],
    ['code', null, ['dedektif']],
    ['machine', null, ['alet', 'tirmik', 'kap']],
    ['same', null, ['spor']],
    ['diff', null, ['giysi']],
    ['count', null, ['uzay']],
    ['sudoku', null, ['oyun']],
    ['cipher', null, ['alfabe']],
    ['equiv', null, ['hazine']],
    ['balance', null, ['kaplar']],
    ['nesne', 'Kil resimler', null, 'Görsel Hafıza, Gölge Bulma, Meyveli İşlem ve öbür resimli bölümler'],
  ];

  function renkOf(k, i) {
    const im = S.SHAPES[k].img;
    return im && im.renk ? im.renk[0] : COL[i % COL.length];
  }
  function sekil(k, i) {
    return { id: k, ad: S.SHAPES[k].name, f: { shape: k, color: renkOf(k, i), fill: 'solid' } };
  }

  let _bolumler = null;
  function bolumler() {
    if (_bolumler) return _bolumler;
    const setteki = new Set();
    Object.keys(S.SET).forEach((t) => { const v = S.SET[t]; (Array.isArray(v) ? v : Object.values(v)).forEach((k) => setteki.add(k)); });
    _bolumler = PLAN.map(([key, ad, takimlar, kullanim]) => {
      const b = { key: key, ad: ad || cat(key), kullanim: kullanim || '', gruplar: [] };
      if (key === 'klasik') {
        b.gruplar.push({ ad: '', sekiller: Object.keys(S.SHAPES).filter((k) => !setteki.has(k)).map(sekil) });
      } else if (key === 'nesne') {
        const fam = {};
        Object.keys(S.OBJ).forEach((k) => { const a = S.OBJ[k].fam || 'esya'; (fam[a] = fam[a] || []).push(k); });
        Object.keys(fam).forEach((a) => b.gruplar.push({
          ad: NESNE_AILE[a] || a,
          sekiller: fam[a].map((k) => ({ id: 'nesne-' + k, ad: S.OBJ[k].name, f: { obj: k } })),
        }));
      } else {
        takimlar.forEach((t) => {
          const v = S.SET[t], keys = Array.isArray(v) ? v : Object.values(v);
          b.gruplar.push({ ad: takimlar.length > 1 ? (TAKIM_ADI[t] || t) : '', sekiller: keys.map(sekil) });
        });
      }
      return b;
    });
    return _bolumler;
  }
  function tumSekiller() {
    const out = [];
    bolumler().forEach((b) => b.gruplar.forEach((g) => g.sekiller.forEach((s) => out.push({ bolum: b, s: s }))));
    return out;
  }

  /* ---------- kararlar ---------- */
  let store = {};
  try { store = JSON.parse((root.localStorage && root.localStorage.getItem(KEY)) || '{}') || {}; } catch (e) { store = {}; }
  const listeners = [];
  function save() { try { root.localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* dolu ya da yok */ } }
  let izin = false;

  const sekilId = (kimlik) => ON + 'sekil-' + kimlik;
  const bolumId = (key) => ON + 'bolum-' + key;
  function yaz(rec) {
    rec.at = new Date().toISOString();
    rec.kademe = 0; rec.no = 0; rec.tohum = 0;
    rec.not = String(rec.not || '').slice(0, 2000);
    rec.soru = String(rec.soru || '').slice(0, 300);
    store[rec.id] = rec;
    save();
    listeners.forEach((f) => f(rec));
    return rec;
  }
  function sekilKarar(b, s, degisen) {
    if (!izin) return null;
    const old = store[sekilId(s.id)] || {};
    return yaz({
      id: sekilId(s.id), tur: b.key, iz: s.id, soru: s.ad + ' · ' + b.ad,
      karar: 'karar' in degisen ? degisen.karar : (old.karar || ''),
      not: 'not' in degisen ? degisen.not : (old.not || ''),
    });
  }
  function bolumNotu(b, not) {
    if (!izin) return null;
    return yaz({ id: bolumId(b.key), tur: b.key, iz: 'bolum', soru: 'Bölüm açıklaması · ' + b.ad, karar: '', not: not });
  }
  const kayit = (id) => store[id] || null;
  function merge(recs) {
    let changed = 0;
    recs.forEach((r) => {
      if (!r || !r.id || r.id.indexOf(ON) !== 0) return;
      const old = store[r.id];
      if (!old || (r.at || '') > (old.at || '')) { store[r.id] = r; changed++; }
    });
    if (changed) { save(); if (api.render) api.render(); }
    return changed;
  }

  /* Kararların düz metin özeti (yapıştırıp göndermek için) */
  function ozet() {
    const satir = [];
    bolumler().forEach((b) => {
      const bn = kayit(bolumId(b.key)), lines = [];
      b.gruplar.forEach((g) => g.sekiller.forEach((s) => {
        const r = kayit(sekilId(s.id));
        if (!r || (!r.karar && !r.not)) return;
        lines.push('- ' + s.ad + ' (' + s.id + ')' + (r.karar === 'kaldir' ? ' [KALDIR]' : '') + (r.not ? ': ' + r.not : ''));
      }));
      if (!lines.length && !(bn && bn.not)) return;
      satir.push('## ' + b.ad);
      if (bn && bn.not) satir.push('Açıklama: ' + bn.not);
      satir.push.apply(satir, lines);
      satir.push('');
    });
    return satir.length ? 'Şekil galerisi kararları (' + new Date().toLocaleString('tr-TR') + ')\n\n' + satir.join('\n') : 'Henüz karar yok.';
  }
  function sayac() {
    let kaldir = 0, yorum = 0;
    tumSekiller().forEach(({ s }) => {
      const r = kayit(sekilId(s.id));
      if (r && r.karar === 'kaldir') kaldir++;
      if (r && r.not) yorum++;
    });
    return { kaldir: kaldir, yorum: yorum, toplam: tumSekiller().length };
  }

  const api = {
    KEY: KEY, bolumler: bolumler, tumSekiller: tumSekiller, sekilId: sekilId, bolumId: bolumId,
    sekilKarar: sekilKarar, bolumNotu: bolumNotu, kayit: kayit, merge: merge, ozet: ozet, sayac: sayac,
    all: () => Object.keys(store).map((k) => store[k]),
    onChange: (f) => listeners.push(f),
    izin: (v) => { izin = !!v; },
    render: null, status: () => {},
  };
  B.SekilGaleri = api;
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

  /* ---------- sayfa ----------
     Kartlar hep aynı boyda kalır (seçince büyümez, sayfa kaymaz). Dokunuş tek adım:
     - şekle dokun → seçilir ya da seçim kalkar (yalnız çerçeve değişir); son dokunulan şeklin yorumu alttaki çubuktan yazılır;
     - kartın altındaki "Kaldır" kutusu → tek dokunuşla kaldır kararı (seçim gerekmez). */
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const secili = new Set();
  let yalnizKarar = false, durumYazi = { text: '', ok: false }, aktif = null;
  const kutu = document.getElementById('sg');

  function kart(b, s) {
    const r = kayit(sekilId(s.id)) || {}, sec = secili.has(s.id), kal = r.karar === 'kaldir';
    if (yalnizKarar && !kal && !r.not) return '';
    return '<div class="sg-kart' + (sec ? ' sec' : '') + (kal ? ' kal' : '') + (r.not ? ' not' : '') + (aktif && aktif.s.id === s.id ? ' aktif' : '') +
      '" data-id="' + esc(s.id) + '" data-b="' + b.key + '">' +
      '<button type="button" class="sg-sec" aria-pressed="' + sec + '" aria-label="' + esc(s.ad) + ' seç">' +
      S.figSvg(s.f) + '<span class="sg-ad">' + esc(s.ad) + '</span><span class="sg-not-var" title="' + esc(r.not || '') + '" aria-hidden="true">💬</span>' +
      '<span class="sg-tik" aria-hidden="true">✓</span></button>' +
      '<label class="sg-kal"><input type="checkbox" data-kal' + (kal ? ' checked' : '') + '> Kaldır</label></div>';
  }

  function ustSayac() {
    const c = sayac(), el = kutu.querySelector('.sg-sayac');
    if (el) el.innerHTML = '<b>' + c.kaldir + '</b> şekil kaldırılacak, <b>' + c.yorum + '</b> şekle yorum yazıldı.';
  }
  function cubuk() {
    const el = kutu.querySelector('.sg-cubuk');
    if (!el) return;
    el.querySelector('.sg-sayi b').textContent = secili.size;
    el.querySelectorAll('[data-act="kaldir"], [data-act="geri"], [data-act="temizle"]').forEach((x) => { x.disabled = !secili.size; });
    const y = el.querySelector('.sg-yorum'), ta = y.querySelector('textarea');
    if (aktif) {
      y.hidden = false;
      y.querySelector('.sg-yorum-ad').textContent = aktif.s.ad + ' için yorum';
      const r = kayit(sekilId(aktif.s.id));
      if (document.activeElement !== ta) ta.value = (r && r.not) || '';
    } else y.hidden = true;
  }
  function kartYenile(id) {
    const el = kutu.querySelector('.sg-kart[data-id="' + id + '"]');
    if (!el) return;
    const r = kayit(sekilId(id)) || {};
    el.classList.toggle('sec', secili.has(id));
    el.classList.toggle('kal', r.karar === 'kaldir');
    el.classList.toggle('not', !!r.not);
    el.classList.toggle('aktif', !!aktif && aktif.s.id === id);
    el.querySelector('.sg-sec').setAttribute('aria-pressed', secili.has(id));
    el.querySelector('[data-kal]').checked = r.karar === 'kaldir';
    el.querySelector('.sg-not-var').title = r.not || '';
  }

  function render() {
    if (!kutu || kutu.hidden) return;
    const c = sayac();
    let h = '<header class="sg-ust"><h1>Şekil galerisi</h1><p class="sg-alt">Oyundaki bütün şekiller, bölüm bölüm (' + c.toplam + ' şekil). ' +
      'Şekle dokununca seçilir; yorumunu alttaki kutuya yaz. Kartın altındaki "Kaldır" kutusu tek dokunuşla işaretlenir. ' +
      'Seçtiklerini alttaki düğmeyle birden kaldırabilirsin. Kaldır bir karardır; şekil oyundan ayrıca çıkarılır.</p>' +
      '<p class="sg-alt"><span class="sg-sayac"></span> ' +
      '<label class="sg-suz"><input type="checkbox" data-suz' + (yalnizKarar ? ' checked' : '') + '> Yalnız kararlı olanları göster</label></p></header>';
    bolumler().forEach((b) => {
      const bn = kayit(bolumId(b.key));
      const ic = b.gruplar.map((g) => {
        const kartlar = g.sekiller.map((s) => kart(b, s)).join('');
        if (!kartlar) return '';
        return (g.ad ? '<h3>' + esc(g.ad) + '</h3>' : '') + '<div class="sg-izgara">' + kartlar + '</div>';
      }).join('');
      if (yalnizKarar && !ic && !(bn && bn.not)) return;
      h += '<section class="sg-bolum" id="b-' + b.key + '"><h2>' + esc(b.ad) + '</h2>' +
        (b.kullanim ? '<p class="sg-alt">Kullanıldığı yer: ' + esc(b.kullanim) + '</p>' : '') +
        '<label class="sg-aciklama">Bölüm açıklaması<textarea rows="2" data-bolum="' + b.key + '" placeholder="Bu bölümle ilgili genel notun…">' + esc(bn ? bn.not : '') + '</textarea></label>' +
        ic + '</section>';
    });
    h += '<div class="sg-alt-bosluk"></div>';
    h += '<div class="sg-cubuk" role="region" aria-label="Seçilenler">' +
      '<label class="sg-yorum" hidden><span class="sg-yorum-ad"></span><textarea rows="1" data-not placeholder="Yorum yaz…"></textarea></label>' +
      '<div class="sg-dugmeler"><span class="sg-sayi"><b>0</b> seçili</span>' +
      '<button type="button" class="sg-btn sg-kirmizi" data-act="kaldir">Seçilenleri kaldır</button>' +
      '<button type="button" class="sg-btn" data-act="geri">Kaldırmayı geri al</button>' +
      '<button type="button" class="sg-btn" data-act="temizle">Seçimi bırak</button>' +
      '<button type="button" class="sg-btn" data-act="kopya">Kararları kopyala</button></div>' +
      '<span class="sg-durum' + (durumYazi.ok ? ' ok' : '') + '" role="status">' + esc(durumYazi.text) + '</span></div>';
    const y = window.scrollY;
    kutu.innerHTML = S.defs() + h;
    ustSayac();
    cubuk();
    window.scrollTo(0, y);
  }
  api.render = render;
  api.status = (text, ok) => {
    durumYazi = { text: text, ok: !!ok };
    const el = kutu && kutu.querySelector('.sg-durum');
    if (el) { el.textContent = text; el.classList.toggle('ok', !!ok); }
  };

  const bul = (el) => {
    const k = el.closest('.sg-kart');
    if (!k) return null;
    const b = bolumler().find((x) => x.key === k.dataset.b);
    let s = null;
    b.gruplar.forEach((g) => g.sekiller.forEach((x) => { if (x.id === k.dataset.id) s = x; }));
    return { b: b, s: s };
  };
  function hepsi(karar) {
    tumSekiller().forEach(({ bolum, s }) => { if (secili.has(s.id)) sekilKarar(bolum, s, { karar: karar }); });
  }
  function seciliBirak() {
    const ids = [...secili];
    secili.clear();
    const eski = aktif; aktif = null;
    ids.forEach(kartYenile);
    if (eski) kartYenile(eski.s.id);
  }

  if (kutu) {
    kutu.addEventListener('click', (e) => {
      const sec = e.target.closest('.sg-sec');
      if (sec) {
        const x = bul(sec), id = x.s.id, eski = aktif;
        if (secili.has(id)) { secili.delete(id); if (aktif && aktif.s.id === id) aktif = null; }
        else { secili.add(id); aktif = x; }
        if (eski && eski.s.id !== id) kartYenile(eski.s.id);
        kartYenile(id);
        cubuk();
        return;
      }
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'kaldir') {
        const n = secili.size, ids = [...secili];
        hepsi('kaldir'); seciliBirak(); ids.forEach(kartYenile); ustSayac(); cubuk();
        api.status(n + ' şekil kaldırılacak diye işaretlendi.');
      } else if (act === 'geri') { const ids = [...secili]; hepsi(''); seciliBirak(); ids.forEach(kartYenile); ustSayac(); cubuk(); }
      else if (act === 'temizle') { seciliBirak(); cubuk(); }
      else if (act === 'kopya') {
        const t = ozet();
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
          () => api.status('Kararlar kopyalandı; istediğin yere yapıştırabilirsin.', true),
          () => { window.prompt('Kopyala:', t); });
      }
    });
    kutu.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-suz]')) { yalnizKarar = t.checked; render(); return; }
      if (t.matches('[data-kal]')) { const x = bul(t); sekilKarar(x.b, x.s, { karar: t.checked ? 'kaldir' : '' }); kartYenile(x.s.id); ustSayac(); return; }
      if (t.matches('[data-not]')) { if (aktif) { sekilKarar(aktif.b, aktif.s, { not: t.value.trim() }); kartYenile(aktif.s.id); ustSayac(); } return; }
      if (t.matches('[data-bolum]')) { const b = bolumler().find((x) => x.key === t.dataset.bolum); bolumNotu(b, t.value.trim()); }
    });
    /* Yazarken de kaydet: yazmayı bıraktıktan kısa süre sonra */
    let zam = null;
    kutu.addEventListener('input', (e) => {
      const t = e.target;
      if (!t.matches('[data-not], [data-bolum]')) return;
      clearTimeout(zam);
      zam = setTimeout(() => t.dispatchEvent(new Event('change', { bubbles: true })), 800);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
