/* Şekil deneme paneli (sekil-deneme.html, Sinan 2026-12-12): şekil stilini seç, bütün bölümleri gerçek oyun ekranında dene.
 *
 * Genel stil (düz görünüm ya da Sinan'ın beğendiği 6 stilden biri) ve istenirse oyuna özel stil seçilir; seçim bu tarayıcıda
 * 'bilsem.deneme.ayar' kaydına yazılır. Bölüm kartındaki kademe düğmeleri index.html?deneme=1&oyna=<tür>&k=<kademe> açar
 * (js/deneme-modu.js): bütün bölümler açık, ilerleme ayrı yerel kayıtta, Enes'in kaydına ve buluta dokunulmaz.
 * Kartta oyunun tek şekil grubu (js/sekil-ek.js S.GRUP) seçilen stilde görünür; stilde çizimi olmayan şekil düz görünümde kalır. */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes;
  const KEY = 'bilsem.deneme.ayar';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let ayar = {};
  try { ayar = JSON.parse(root.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { ayar = {}; }
  ayar.oyun = ayar.oyun || {};
  const kaydet = () => { try { root.localStorage.setItem(KEY, JSON.stringify(ayar)); } catch (e) { /* kayıt kapalı */ } };

  const STILLER = () => Object.keys(S.RESIM.stiller || {});
  const stilAdi = (s) => (!s || s === 'duz' ? 'Düz' : (S.RESIM.stiller[s] || { ad: s }).ad);
  const oyunStili = (id) => { const s = ayar.oyun[id] || ayar.stil || null; return s === 'duz' ? null : s; };

  /* Bir grubun resimli şekilleri ve kil resimleri; stilde kaçının çizimi var */
  function kapsam(id, stil) {
    const g = S.grupSekilleri(id), st = stil && S.RESIM.stiller[stil];
    const resimli = g.sekil.filter((k) => S.SHAPES[k].img), nes = id === 'shadow' ? [] : g.nesne.filter((k) => S.OBJ[k]);   // gölge hep vektör kil
    const toplam = resimli.length + nes.length;
    const var_ = st ? resimli.filter((k) => st.sekil.indexOf(k) >= 0).length + nes.filter((k) => st.nesne.indexOf(k) >= 0).length : 0;
    return { toplam: toplam, var: var_ };
  }
  function onizleme(id) {
    const g = S.grupSekilleri(id), once = S.RESIM.stil, kap = S.RESIM.kaplama;
    S.RESIM.stil = oyunStili(id);
    S.RESIM.kaplama = !!S.RESIM.stil;   // vektör şekiller stilin dokusuyla (js/shapes.js)
    try {
      const sek = g.sekil.map((k, i) => {
        const im = S.SHAPES[k].img, c = im && im.renk ? im.renk[0] : S.COLOR_IDS[i % 6];
        return '<span class="sd-sekil" title="' + esc(S.SHAPES[k].name) + '">' + S.figSvg({ shape: k, color: c }) + '</span>';
      });
      const nes = g.nesne.filter((k) => S.OBJ[k]).map((k) => '<span class="sd-sekil" title="' + esc(S.OBJ[k].name) + '">' + S.Obj.opt(k).html + '</span>');
      return sek.concat(nes).join('');
    } finally { S.RESIM.stil = once; S.RESIM.kaplama = kap; }
  }

  function stilSecici(ad, secili, bos) {
    const ops = (bos ? [['', bos]] : []).concat([['duz', 'Düz']], STILLER().map((s) => [s, stilAdi(s)]));
    return '<select data-stil="' + esc(ad) + '">' + ops.map(([v, t]) => '<option value="' + v + '"' + ((secili || '') === v ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>';
  }

  function kart(c) {
    const G = S.GRUP[c.id], adr = (k) => 'index.html?deneme=1&oyna=' + c.id + (k ? '&k=' + k : '');
    const dugmeler = [[1, 'Kolay'], [2, 'Orta'], [3, 'Zor'], [0, 'Karışık']].map(([k, t]) => '<a class="sd-oyna" href="' + adr(k) + '">' + t + '</a>').join('');
    // her bölümde stil seçilir: resim şekiller stil çizimiyle, vektör şekiller ve renkli kareler stilin dokusuyla gelir
    const secici = '<label class="sd-oyunstil">Bu oyunun stili ' + stilSecici(c.id, ayar.oyun[c.id] || '', 'Genel stil') + '</label>';
    let ust = '<p class="sd-grup">Şekil grubu yok (çizgi, küp, sayı ya da harf). Renkli kareler ve çizgiler stilin dokusuyla boyanır.</p>' + secici, alt = '';
    if (G) {
      const st = oyunStili(c.id), kp = kapsam(c.id, st);
      ust = '<p class="sd-grup">Şekil grubu: <b>' + esc(G.ad) + '</b>' + (st && kp.toplam ? ' · ' + esc(stilAdi(st)) + ' çizimi: ' + kp.var + '/' + kp.toplam : '') + '</p>' +
        (kp.toplam ? secici
          : c.id === 'shadow' ? '<p class="sd-grup">Gölge çizimi vektör ister: kil resimler her stilde kil kalır.</p>'
            : '<p class="sd-grup">Vektör şekiller (dolgu, kenar ve dönme kuralları için): stilin dokusuyla boyanır.</p>' + secici);
      alt = '<div class="sd-sekiller">' + onizleme(c.id) + '</div>';
    }
    return '<section class="sd-kart"><h3>' + B.catNo(c.id) + '. ' + esc(c.name) + '</h3>' + ust + alt + '<div class="sd-dugmeler">' + dugmeler + '</div></section>';
  }

  function render(kutu) {
    const alanlar = B.AREAS.map((a) => {
      const cats = B.areaCats(a.id);
      if (!cats.length) return '';
      return '<h2>' + esc(a.name) + '</h2><div class="sd-izgara">' + cats.map(kart).join('') + '</div>';
    }).join('');
    const ozet = STILLER().map((s) => {
      const st = S.RESIM.stiller[s];
      return '<li>' + esc(st.ad) + ': ' + st.sekil.length + ' şekil' + (st.nesne.length ? ', ' + st.nesne.length + ' kil resim' : '') + '</li>';
    }).join('');
    kutu.innerHTML = '<div class="sd-ust">' +
      '<nav class="sd-nav"><a href="index.html">← Uygulamaya dön</a><a href="yonetici.html">Yönetici sayfası</a><a href="sekiller.html">Şekil galerisi</a></nav>' +
      '<h1>Şekil deneme paneli</h1>' +
      '<p class="sd-alt">Stili seç, sonra bir bölümün kademesine dokun: gerçek oyun ekranı açılır. Bütün bölümler açık; denemeler Enes\'in kaydına ve buluta yazılmaz. ' +
      'Resim şekiller seçilen stilin çizimiyle, vektör şekiller ve renkli kareler stilin dokusuyla gelir; çizimi olmayan birkaç resim (tırmık gibi) düz kalır. ' +
      'Bir bölüme özel stil seçip o bölümden başlarsan sıradaki bölümler de aynı stilde açılır.</p>' +
      '<label class="sd-genel">Genel stil ' + stilSecici('genel', ayar.stil || 'duz') + '</label>' +
      '<details class="sd-ozet"><summary>Stillerde çizilmiş şekiller</summary><ul>' + ozet + '</ul></details>' +
      '<div class="sd-araclar"><a class="sd-oyna" href="index.html?deneme=1">Ana ekranı deneme modunda aç</a>' +
      '<button type="button" data-sifirla>Deneme kaydını sıfırla</button><span class="sd-durum" aria-live="polite"></span></div>' +
      '</div>' + alanlar;
  }

  function kur(kutu) {
    if (root.document && S.kaplamaDefs) root.document.body.insertAdjacentHTML('afterbegin', S.defs() + S.kaplamaDefs());   // doku desenleri ve kırpma yolları
    render(kutu);
    kutu.addEventListener('change', (e) => {
      const t = e.target;
      if (!t.dataset || t.dataset.stil == null) return;
      if (t.dataset.stil === 'genel') ayar.stil = t.value === 'duz' ? null : t.value;
      else if (t.value) ayar.oyun[t.dataset.stil] = t.value;
      else delete ayar.oyun[t.dataset.stil];
      kaydet();
      const y = root.scrollY;
      render(kutu);
      root.scrollTo(0, y);
    });
    kutu.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('[data-sifirla]')) return;
      ['bilsem.deneme.v3', 'bilsem.deneme.owner'].forEach((k) => { try { root.localStorage.removeItem(k); } catch (er) { /* yok */ } });
      const d = kutu.querySelector('.sd-durum');
      if (d) d.textContent = 'Deneme kaydı silindi.';
    });
  }

  B.SekilDeneme = { kur: kur, kapsam: kapsam, oyunStili: oyunStili, ayar: () => ayar };
  if (typeof module !== 'undefined') module.exports = B.SekilDeneme;
})(typeof window !== 'undefined' ? window : globalThis);
