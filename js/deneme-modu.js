/* Deneme modu (Sinan 2026-12-12): şekil deneme panelinden (sekil-deneme.html) açılan gerçek oyun ekranı.
 *
 * index.html?deneme=1 ile açılınca:
 *   - hesap ve bulut yok; ilerleme ayrı yerel kayıtta (bilsem.deneme.v3, js/store.js), çocuğun kaydına dokunulmaz;
 *   - bütün bölümler açık, Günün Görevi yönlendirmesi kapalı;
 *   - şekiller panelde seçilen stilde çizilir (genel stil ya da oyuna özel stil; çizimi olmayan şekil düz görünümde kalır);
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

  /* Oyunun stili: oyuna özel seçim ('duz' düz görünüm demek) yoksa genel stil. */
  const stilOf = (id) => { const s = ayar.oyun[id] || ayar.stil || null; return s === 'duz' ? null : s; };

  root.addEventListener('load', () => {
    const B = root.Bilsem, S = B.Shapes, St = B.Store;
    Object.keys(B.GEN).forEach((id) => {
      const g = B.GEN[id];
      B.GEN[id] = function () {
        const once = S.RESIM.stil;
        S.RESIM.stil = stilOf(id);
        try { return g.apply(this, arguments); } finally { S.RESIM.stil = once; }
      };
    });

    const st = ayar.stil && S.RESIM.stiller[ayar.stil];
    const css = document.createElement('style');
    css.textContent = '.deneme-serit{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:8px 14px;background:#3b2a6b;color:#fff;font:700 14px/1.3 var(--font-body,system-ui,sans-serif)}.deneme-serit a{margin-left:auto;color:#ffe08a;font-weight:800}';
    document.head.appendChild(css);
    const serit = document.createElement('div');
    serit.className = 'deneme-serit';
    serit.innerHTML = '<b>Deneme modu</b><span>' + (st ? 'Stil: ' + st.ad : 'Düz görünüm') + ' · ilerleme Enes\'in kaydına yazılmaz</span><a href="sekil-deneme.html">← Panele dön</a>';
    document.body.insertBefore(serit, document.body.firstChild);

    root.dispatchEvent(new CustomEvent('bilsem:auth', { detail: { configured: true, user: { uid: 'deneme', displayName: 'Deneme', email: '' }, cloud: null } }));
    St.data.eskiAcik = B.SEQ.slice();          // bütün bölümler açık
    St.data.settings.yonlendir = false;        // önce Günün Görevi kilidi yok
    St.save();
    root.dispatchEvent(new CustomEvent('bilsem:synced'));

    const oyna = q.get('oyna'), k = +q.get('k') || 0;
    if (oyna && B.catById(oyna)) root.BilsemApp.startPractice(oyna, false, false, k >= 1 && k <= 3 ? k : 0);
  });
})(typeof window !== 'undefined' ? window : globalThis);
