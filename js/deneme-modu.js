/* Deneme modu (Sinan 2026-12-12): şekil deneme panelinden (sekil-deneme.html) açılan gerçek oyun ekranı.
 *
 * index.html?deneme=1 ile açılınca:
 *   - hesap ve bulut yok; ilerleme ayrı yerel kayıtta (bilsem.deneme.v3, js/store.js), çocuğun kaydına dokunulmaz;
 *   - bütün bölümler açık, Günün Görevi yönlendirmesi kapalı;
 *   - şekiller panelde seçilen stilde çizilir (genel stil ya da oyuna özel stil; çizimi olmayan şekil düz görünümde kalır);
 *     vektör çizilen şekiller stilin dokusuyla kaplanır; stil seçiliyken renkli çizimi olmayan soru biçimleri atlanır (aşağıda);
 *   - &oyna=<tür>&k=<1|2|3> verilirse o bölümün turu o kademede hemen başlar (k yoksa uygulamanın kendi karışımı).
 * Ayarlar panelin yazdığı localStorage 'bilsem.deneme.ayar' kaydından okunur: { stil: 'ahsap' | null, oyun: { <tür>: 'kil' | 'duz' } }.
 * Bu dosya index.html'de bütün betiklerden önce yüklenir (store.js kayıt anahtarını buna göre seçer); işin kalanı sayfa yüklenince. */
(function (root) {
  'use strict';
  const loc = root.location;
  const q = loc && typeof URLSearchParams !== 'undefined' ? new URLSearchParams(loc.search) : null;
  if (!q || q.get('deneme') !== '1') return;
  let ayar = {};
  try { ayar = JSON.parse(root.localStorage.getItem('bilsem.deneme.ayar') || '{}') || {}; } catch (e) { ayar = {}; }
  ayar.oyun = ayar.oyun || {};
  root.BILSEM_DENEME = ayar;

  /* Oyunun stili: oyuna özel seçim ('duz' düz görünüm demek); yoksa panelden açılan bölümün stili; o da yoksa genel stil.
     Sinan 2026-12-12: "bir stili seçip bir bölümü bitirip sıradakine geçince seçili stil kayboluyor": panelde bir bölüme özel stil
     seçip o bölümden başlayınca, sıradaki bölümler de (kendi seçimleri yoksa) aynı stilde açılır. */
  const acilan = q.get('oyna');
  const stilOf = (id) => { const s = ayar.oyun[id] || (acilan && ayar.oyun[acilan]) || ayar.stil || null; return s === 'duz' ? null : s; };

  root.addEventListener('load', () => {
    const B = root.Bilsem, S = B.Shapes, St = B.Store;
    /* Sinan 2026-12-12: "şekli seçip oynamaya başladığımda eski şekillere devam ediyor". Bir bölümün bazı soru biçimleri
       (çeyrek daire, ızgara, harf, saat, üçgen sayma gibi) şekil grubunu kullanmaz, düz çizilir. Stil seçiliyken bu biçimler atlanır:
       soru stil resmi içerene kadar (en çok 30 kez) yeniden üretilir. Bir kademede hiç stilli soru çıkmazsa (gölge, Döndürme Orta gibi) o kademede atlama bırakılır. */
    /* Vektör çizilen şekiller (Örüntü, Tablo, Benzetme, Desen, ızgara kareleri) hazır resim değildir; stil seçiliyken stilin dokusuyla
       kaplanır (js/shapes.js RESIM.kaplama). Doku desenleri sayfaya bir kez konur. */
    document.body.insertAdjacentHTML('afterbegin', S.kaplamaDefs());
    const stilsiz = {};
    const stilli = (q) => { try { return /assets\/stil\/|#bz-sk-/.test(JSON.stringify(q)); } catch (e) { return true; } };
    Object.keys(B.GEN).forEach((id) => {
      const g = B.GEN[id];
      const uret = function (self, args) {
        const once = S.RESIM.stil, kap = S.RESIM.kaplama;
        S.RESIM.stil = stilOf(id);
        S.RESIM.kaplama = !!S.RESIM.stil;
        try { return g.apply(self, args); } finally { S.RESIM.stil = once; S.RESIM.kaplama = kap; }
      };
      B.GEN[id] = function () {
        const q = uret(this, arguments), a = id + ':' + arguments[1];   // tür ve kademe
        if (!stilOf(id) || stilsiz[a] >= 60 || stilli(q)) return q;
        for (let t = 0; t < 30; t++) {
          let y;
          try { y = uret(this, arguments); } catch (e) { continue; }
          if (stilli(y)) { stilsiz[a] = 0; return y; }
          stilsiz[a] = (stilsiz[a] || 0) + 1;
        }
        return q;
      };
    });

    // şeritte ekrandaki bölümün stili yazar (bölüm değişince güncellenir); sürüm kodu da görünür ki eski kopya anlaşılsın
    const surum = (document.querySelector('[data-surum]') || { dataset: {} }).dataset.surum || '';
    const stilYazi = () => {
      const d = root.BilsemApp && root.BilsemApp.state ? root.BilsemApp.state() : {};
      const it = (d.view === 'quiz' || d.view === 'result') && d.ses && d.ses.items ? d.ses.items[Math.min(d.ses.idx, d.ses.items.length - 1)] : null;
      const tur = it && it.q ? it.q.type : null, cat = tur && B.catById(tur);
      const ad = stilOf(tur), st = ad && S.RESIM.stiller[ad];   // bölüm yokken (ana ekran) açılan bölümün ya da genel stil
      return (cat ? cat.name + ' · ' : '') + (st ? 'Stil: ' + st.ad : 'Düz görünüm');
    };
    const css = document.createElement('style');
    css.textContent = '.deneme-serit{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:8px 14px;background:#3b2a6b;color:#fff;font:700 14px/1.3 var(--font-body,system-ui,sans-serif)}.deneme-serit a{margin-left:auto;color:#ffe08a;font-weight:800}';
    document.head.appendChild(css);
    const serit = document.createElement('div');
    serit.className = 'deneme-serit';
    serit.innerHTML = '<b>Deneme modu</b><span><span class="deneme-stil"></span> · ilerleme Enes\'in kaydına yazılmaz' + (surum ? ' · sürüm ' + surum : '') + '</span><a href="sekil-deneme.html">← Panele dön</a>';
    document.body.insertBefore(serit, document.body.firstChild);
    const stilKutu = serit.querySelector('.deneme-stil');
    const seritYaz = () => { const y = stilYazi(); if (stilKutu.textContent !== y) stilKutu.textContent = y; };
    seritYaz();
    const appEl = document.getElementById('app');
    if (appEl && root.MutationObserver) new root.MutationObserver(seritYaz).observe(appEl, { childList: true });

    root.dispatchEvent(new CustomEvent('bilsem:auth', { detail: { configured: true, user: { uid: 'deneme', displayName: 'Deneme', email: '' }, cloud: null } }));
    St.data.eskiAcik = B.SEQ.slice();          // bütün bölümler açık
    St.data.settings.yonlendir = false;        // önce Günün Görevi kilidi yok
    St.save();
    root.dispatchEvent(new CustomEvent('bilsem:synced'));

    const oyna = q.get('oyna'), k = +q.get('k') || 0;
    if (oyna && B.catById(oyna)) root.BilsemApp.startPractice(oyna, false, false, k >= 1 && k <= 3 ? k : 0);
  });
})(typeof window !== 'undefined' ? window : globalThis);
