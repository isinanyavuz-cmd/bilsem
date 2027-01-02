/* Enes BİLSEM'e Hazırlanıyor — arayüz: ana sayfa, soru ekranı, sayı hafızası, sonuç, veli paneli */
(function () {
  'use strict';
  const B = window.Bilsem, S = B.Shapes, Store = B.Store, U = B.StoreUtil, Span = B.Span;
  /* Enes'in gördüğü şekillerin stili TEK YERDEN buradan değişir (geri almak için 'kil' yaz).
     Sinan 2026-12-12: önce "ana sayfa şekil gruplarını kil olarak değiştir" (PR 98), sonra deneme panelinde Enes Kâğıt kesmeyi seçti.
     Çizimi olan şekil assets/stil/<stil>/ altından gelir, olmayan (kâğıtta sarmal, tırmıklar) düz görünümde kalır (js/shapes.js RESIM.stil).
     Deneme modu üreteçleri kendi seçimiyle sarar (js/deneme-modu.js), tek dosya önizlemede gömülü düz resimler kullanılır. */
  const VARSAYILAN_STIL = 'kagit';   // Sinan 2026-12-17: "Şekilleri kâğıt stiline dönüştür" (önceki ahsap, ondan önce kagit)
  S.RESIM.stil = S.RESIM.stil || VARSAYILAN_STIL;
  /* Vektör şekiller (Örüntü, Tablo, Benzetme, Desen, ızgara kareleri) de stilin dokusuyla boyanır: Enes stili deneme panelinde böyle gördü,
     Sinan stilin her bölümde görünmesini istiyor. Deneme modu (js/deneme-modu.js) kendi seçimini ve desenlerini yönetir. */
  if (!window.BILSEM_DENEME) {
    S.RESIM.kaplama = true;
    if (!S.RESIM.gomulu) document.body.insertAdjacentHTML('afterbegin', S.kaplamaDefs(S.RESIM.stil));
  }
  const app = document.getElementById('app');
  const rng = new B.RNG((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  const LETTERS = ['A', 'B', 'C', 'D'];
  const COZUMLU_ORNEK = false;   // yeni türden önce "nasıl çözülür?" örnek ekranı (Sinan 2026-12-12 kapattı)
  const EXAM_Q_SEC = 60;   // denemede her sorunun kendi süresi (saniye)
  const EXAM_LOW = 10;     // son kaç saniyede geri sayım görünür
  const EXAMS = [{ n: 20, name: 'Kısa deneme' }, { n: 40, name: 'Orta deneme' }, { n: 60, name: 'Tam deneme' }];   // en fazla n × 60 sn = n dakika
  const TAM = 2;   // önerilen uzunluk (Sinan 2026-12-17: "Her gün tam deneme"); 2026-12-21'den beri günün denemesinde de uzunluk ve kademe seçilir
  /* Süreç övgüsü (2026-12-06, oyun mekaniği önerisi 6): kişiyi değil çabayı ve yolu över ("Süpersin" yerine "Kuralı yakaladın").
     Yanlışta ceza dili yok; açıklamaya yönlendirir. Zor soruda doğruya ayrı cümle. */
  const PRAISE = ['Kuralı yakaladın!', 'Dikkatli baktın!', 'Sabırla düşündün!', 'Adım adım çözdün!', 'İyi düşündün!', 'Her parçaya tek tek baktın!'];
  const PRAISE_ZOR = ['Zor soruydu, vazgeçmedin!', 'Zor soruda sabırla düşündün!'];
  const CHEER = ['Olsun, birlikte bakalım.', 'Yanlışlar da öğretir, açıklamaya bak.', 'Güzel denedin, şimdi kuralı görelim.'];
  const SPAN_PRAISE = ['Dikkatle baktın!', 'Aklında tuttun!', 'Sırayı korudun!'];
  const MOLA_DK = 20;   // günlük çalışma bu kadar dakikayı her geçtiğinde nazik mola önerisi (engel yok)
  const DAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  let view = 'home';     // home | quiz | result | parent | span
  let ses = null;        // etkin oturum
  let span = null;       // etkin sayı hafızası oyunu
  let hiz = null;        // etkin Hızlı Eşleme oyunu (ikinci aşama)
  let asama = 'iki';     // ana sayfa ekranı (ikinci aşama programında): 'iki' açılış ekranı, 'bir' birinci aşama bölümleri (düğmeyle gidilir)
  let sheet = null;      // açık pencere
  let clock = null, memoT = null, trVoice = null, actx = null;

  /* hesap: undefined = henüz bilinmiyor, null = giriş yapılmamış, nesne = giriş yapılmış */
  let user = undefined, loadFailed = false, authMode = 'in', authErr = '', authInfo = '', authBusy = false, authName = '', authShown = '', authLogin = '', authBad = '';
  /* authLogin: Giriş yap kutusu (kullanıcı adı ya da e-posta); authShown: Hesap aç'taki kullanıcı adı; authName: e-posta */

  /* ---------- simgeler ---------- */
  function star(on) {
    if (on) return '<svg viewBox="0 0 24 24" class="on" aria-hidden="true"><image href="assets/kil/yildiz.webp" width="24" height="24"/></svg>';
    return '<svg viewBox="0 0 24 24" class="off" aria-hidden="true"><path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="var(--surface-2)" stroke="var(--line-strong)" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  }
  function heart(on) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5.5 15.6 3 12.4 3 8.9 3 6.2 5 4.3 7.5 4.3c1.8 0 3.4 1 4.5 2.7 1.1-1.7 2.7-2.7 4.5-2.7C19 4.3 21 6.2 21 8.9c0 3.5-2.5 6.7-9 11.6z" fill="' +
      (on ? 'var(--bad)' : 'var(--surface-2)') + '" stroke="' + (on ? 'var(--bad-dark)' : 'var(--line-strong)') + '" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  }
  const starsRow = (n) => '<span class="stars-row">' + [0, 1, 2].map((i) => star(i < n)).join('') + '</span>';
  const I = {
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 2.2c.5 3.4 5 5.6 5 10.9a5.4 5.4 0 0 1-10.8 0c0-2.1.8-3.6 1.9-4.8.2 1.6.9 2.6 1.9 3.1-.5-3.6.4-6.9 2-9.2z" fill="#ff7a2e" stroke="#c94f10" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="11" rx="3" fill="#ffc84a" stroke="#b07a10" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#b07a10" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="15.4" r="1.7" fill="#b07a10"/><path d="M12 16.5v2" stroke="#b07a10" stroke-width="1.8" stroke-linecap="round"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.5" fill="none" stroke="#b07a10" stroke-width="2.4" stroke-linecap="round"/><rect x="4.5" y="10.5" width="15" height="11" rx="3" fill="#ffc84a" stroke="#b07a10" stroke-width="1.8"/><circle cx="12" cy="15.4" r="1.7" fill="#b07a10"/><path d="M12 16.5v2" stroke="#b07a10" stroke-width="1.8" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5l-7 7 7 7"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.6 7.6 0 0 1 0 11"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/></svg>',
    span: '<img class="hero-ico" src="assets/kil/sayilar.webp" alt="">',
    exam: '<img class="hero-ico" src="assets/kil/kronometre.webp" alt="">',
    rocket: '<img class="kil-roket" src="assets/kil/roket.webp" alt="">',
    avatar: '<img class="avatar-img kil-avatar" src="assets/kil/avatar.webp" alt="">',
  };
  /* maskot: sevinc | selam | dusun */
  const ENES = { sevinc: 'assets/kil/enes-sevinc.webp', selam: 'assets/kil/enes-selam.webp', dusun: 'assets/kil/enes-dusun.webp' };   // tam yollar: tek dosya aracı bunları gömer
  /* Robottan önceki çocuk karakteri: avatar menüsünde "cocuk" seçilince maskot da onun pozlarına döner. */
  const COCUK = { sevinc: 'assets/kil/cocuk-sevinc.webp', selam: 'assets/kil/cocuk-selam.webp', dusun: 'assets/kil/cocuk-dusun.webp' };
  const COCUK_AVATAR = '<img class="avatar-img kil-avatar" src="assets/kil/cocuk-avatar.webp" alt="">';
  /* Her hazır avatarın kendi maskotu: seçilen avatar bildirimde, sonuç ve giriş ekranında aynı pozlarla çıkar. */
  const MASKOT = {   // tam yollar: tek dosya aracı bunları gömer
    cocuk: COCUK,
    '🦊': { sevinc: 'assets/kil/tilki-sevinc.webp', selam: 'assets/kil/tilki-selam.webp', dusun: 'assets/kil/tilki-dusun.webp' },
    '🐼': { sevinc: 'assets/kil/panda-sevinc.webp', selam: 'assets/kil/panda-selam.webp', dusun: 'assets/kil/panda-dusun.webp' },
    '🦁': { sevinc: 'assets/kil/aslan-sevinc.webp', selam: 'assets/kil/aslan-selam.webp', dusun: 'assets/kil/aslan-dusun.webp' },
    '🐸': { sevinc: 'assets/kil/kurbaga-sevinc.webp', selam: 'assets/kil/kurbaga-selam.webp', dusun: 'assets/kil/kurbaga-dusun.webp' },
    '🐶': { sevinc: 'assets/kil/kopek-sevinc.webp', selam: 'assets/kil/kopek-selam.webp', dusun: 'assets/kil/kopek-dusun.webp' },
    '🦄': { sevinc: 'assets/kil/unicorn-sevinc.webp', selam: 'assets/kil/unicorn-selam.webp', dusun: 'assets/kil/unicorn-dusun.webp' },
    '🚀': { sevinc: 'assets/kil/roket-sevinc.webp', selam: 'assets/kil/roket-selam.webp', dusun: 'assets/kil/roket-dusun.webp' },
    '⚽': { sevinc: 'assets/kil/top-sevinc.webp', selam: 'assets/kil/top-selam.webp', dusun: 'assets/kil/top-dusun.webp' }
  };
  const maskot = () => { const a = Store.data.profile && Store.data.profile.avatar; return (a && MASKOT[a]) || ENES; };
  const ALAN = { gorsel: 'assets/kil/alan-gorsel.webp', uzamsal: 'assets/kil/alan-uzamsal.webp', sayisal: 'assets/kil/alan-sayisal.webp', dikkat: 'assets/kil/alan-dikkat.webp', sozel: 'assets/kil/alan-sozel.webp' };
  const KUPA = '<img class="kupa" src="assets/kil/kupa.webp" alt="">';
  const BILET = '<svg class="bilet-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V14a2 2 0 0 0 0-4z" fill="#ffc84a" stroke="#b07a10" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 6.5v11" stroke="#b07a10" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M9 9.2l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L6.1 11.3l2-.3z" fill="#fff6d8" stroke="#b07a10" stroke-width="1"/></svg>';
  const Odul = B.Odul;
  /* rozet görselleri (tam yollar: tek dosya aracı bunları gömer) */
  const ROZET_ART = { roket: 'assets/kil/roket.webp', yildiz: 'assets/kil/yildiz.webp', kupa: 'assets/kil/kupa.webp', sayilar: 'assets/kil/sayilar.webp', kronometre: 'assets/kil/kronometre.webp',
    'kup-kirmizi': 'assets/kil/kup-kirmizi.webp', 'kup-sari': 'assets/kil/kup-sari.webp', 'kup-mavi': 'assets/kil/kup-mavi.webp' };
  const rozetArt = (b) => (b.art === 'flame' ? '<span class="rozet-art rozet-flame">' + I.flame + '</span>'
    : '<img class="rozet-art" src="' + (ROZET_ART[b.art] || ALAN[b.area] || ROZET_ART.yildiz) + '" alt="">');
  const CONFETTI = '<div class="konfeti" aria-hidden="true">' + Array.from({ length: 18 }, (_, i) => '<i style="--k:' + i + '"></i>').join('') + '</div>';
  const SURUM = B.Surum || null;   // js/surum-notlari.js
  const enes = (poz) => '<img class="enes enes-' + poz + '" src="' + maskot()[poz] + '" alt="">';

  /* Avatar seçilmemişse kil robot, "cocuk" seçildiyse eski kil çocuk gösterilir. */
  /* Hazır avatarlar kil görsel; kayıtlı değer eski emoji olarak kalır, eski seçimler kendiliğinden yeni görsele geçer. */
  const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🐶', '🦄', '🚀', '⚽'];
  const AVATAR_KIL = {   // tam yollar: tek dosya aracı bunları gömer
    '🦊': ['Tilki', 'assets/kil/avatar-tilki.webp'], '🐼': ['Panda', 'assets/kil/avatar-panda.webp'],
    '🦁': ['Aslan', 'assets/kil/avatar-aslan.webp'], '🐸': ['Kurbağa', 'assets/kil/avatar-kurbaga.webp'],
    '🐶': ['Köpek', 'assets/kil/avatar-kopek.webp'], '🦄': ['Tek boynuzlu at', 'assets/kil/avatar-unicorn.webp'],
    '🚀': ['Roket', 'assets/kil/avatar-roket.webp'], '⚽': ['Futbol topu', 'assets/kil/avatar-top.webp']
  };
  const kilAvatar = (e) => '<img class="avatar-img kil-avatar" src="' + AVATAR_KIL[e][1] + '" alt="">';
  function avatarHtml() {
    const a = Store.data.profile && Store.data.profile.avatar;
    if (a === 'cocuk') return COCUK_AVATAR;
    if (a && a.indexOf('data:') === 0) return '<img class="avatar-img" src="' + a + '" alt="">';
    if (a && AVATAR_KIL[a]) return kilAvatar(a);
    if (a) return '<span class="avatar-emoji" aria-hidden="true">' + esc(a) + '</span>';
    return I.avatar;
  }
  function resizeImage(file, px) {
    return new Promise((resolve, reject) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const side = Math.min(img.width, img.height), sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        const c = document.createElement('canvas');
        c.width = c.height = px;
        c.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, px, px);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Görsel okunamadı.')); };
      img.src = url;
    });
  }

  /* kategori simgeleri: soru çizimleriyle aynı şekil kütüphanesinden; renk ve çizgi yalnızca Bilsem.Shapes'ten gelir */
  const F = (shape, color, extra) => Object.assign({ shape: shape, color: color }, extra || {});
  const at = (x, y, inner) => '<g transform="translate(' + x + ' ' + y + ')">' + inner + '</g>';
  const cmdTile = (x, y, rot) => S.block(x, y, 38, 38, 'green', { rx: 10, lip: 3 }) +
    '<g transform="translate(' + (x + 19) + ' ' + (y + 19) + ') rotate(' + rot + ') scale(.26)"><path d="M0 -40L32 -4H14V38H-14V-4H-32Z" fill="' + S.STIL.white + '"/></g>';
  const ICONS = {
    pattern: () => S.figAt(F('triangle', 'red'), 0, 30, 40) + S.figAt(F('square', 'blue'), 30, 30, 40) + S.figAt(F('triangle', 'red'), 60, 30, 40),
    matrix: () => S.tile(8, 8, 40) + S.figAt(F('triangle', 'green'), 8, 8, 40) + S.tile(52, 8, 40) + S.figAt(F('triangle', 'orange'), 52, 8, 40) +
      S.tile(8, 52, 40) + S.figAt(F('circle', 'green'), 8, 52, 40) + S.qtile(52, 52, 40),
    analogy: () => S.figAt(F('star', 'yellow'), 0, 22, 56) + S.arrow(56, 50, 69, 50, { w: 4 }) + S.figAt(F('star', 'yellow'), 68, 36, 28),
    odd: () => S.figAt(F('hexagon', 'blue'), 6, 6, 42) + S.figAt(F('hexagon', 'blue'), 52, 6, 42) + S.figAt(F('hexagon', 'blue'), 6, 52, 42) + S.figAt(F('pentagon', 'orange'), 52, 52, 42),
    rotate: () => S.Img.at('araba', 4, 22, 60) + S.turn(62, 48, 27, -88, 8, { w: 7 }),
    mirror: () => B.clockPic(305, 120).draw({ rot: 0, mirror: false }, null, 2, 28, 44) + S.mirrorLine(50, 10, 90) + B.clockPic(305, 120).draw({ rot: 0, mirror: true }, null, 54, 28, 44),
    cubes: () => { const c = S.cubes([[2, 1], [1, 0]], 26, S.CUBE_TONES[0]); return at((100 - c.w) / 2, (100 - c.h) / 2, c.inner); },
    fillgap: () => S.Grid.draw([[1, 2, 1], [2, 1, 2], [1, 2, 0]], ['blue', 'yellow'], 10, 9, 80, { hole: { r: 2, c: 2, h: 1 } }),
    overlay: () => S.Grid.draw([[3, 0], [0, 12]], ['black'], 6, 10, 52, { glass: true, halves: true }) + '<g opacity=".86">' + S.Grid.draw([[0, 12], [3, 0]], ['black'], 42, 38, 52, { glass: true, halves: true }) + '</g>',
    roll: () => { const c = S.isoCube({ T: 'yellow', S: 'blue', E: 'red' }, 34); return at(2, (100 - c.h) / 2 + 4, c.inner) + S.mark(82, 50, '?', 40); },
    view: () => { const c = S.cubes([[2, 1], [1, 0]], 20, S.CUBE_TONES[1]); return at(4 + (60 - c.w) / 2, (100 - c.h) / 2, c.inner) + S.eye(80, 28, 34, -1) + S.arrow(76, 42, 66, 52, { color: S.STIL.accent, w: 4.5 }); },
    net: () => [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].map((p) => S.board(p[0] * 23 + 4, p[1] * 23 + 14, 23, 23, { paper: true, rx: 3 })).join(''),
    sym: () => S.Grid.draw([[1, 0, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0], [1, 0, 0, 0]], ['blue'], 10, 9, 80, { zone: (r, c) => c > 1 }) + S.dash('M50 3V97', { w: 4, dash: '8 6' }),
    fold: () => S.board(12, 22, 76, 56, { paper: true, rx: 6 }) + S.dash('M50 22V79', { dash: '6 5' }) +
      [28, 72].map((x) => '<circle cx="' + x + '" cy="40" r="7" fill="' + S.STIL.tile + '" stroke="' + S.INK + '" stroke-width="' + S.STIL.W.thin + '"/>').join(''),
    sudoku: () => [['red', 'blue'], ['blue', 'red']].map((row, r) => row.map((k, c) => (r === 1 && c === 1 ? S.qtile(14 + c * 38, 14 + r * 38, 36) :
      S.tile(14 + c * 38, 14 + r * 38, 36) + S.figAt(F('circle', k), 18 + c * 38, 18 + r * 38, 28))).join('')).join(''),
    cipher: () => ['halka', 'hedef', 'uckol'].map((k, i) => S.tile(8 + i * 28, 12, 26) + S.Img.at(k, 10 + i * 28, 14, 22)).join('') + S.arrow(50, 45, 50, 56, { w: 3.5 }) +
      ['carpi', 'dalga', 'zikzak'].map((k, i) => S.tile(8 + i * 28, 62, 26, { tone: 'purple' }) + S.Img.at(k, 10 + i * 28, 64, 22)).join(''),
    equiv: () => S.Img.at('mucevher', 2, 14, 36) + S.Img.at('mucevher', 2, 50, 36) + S.label(46, 50, '=', 28) + S.Img.at('kupa', 56, 26, 46),
    stack: () => [['blue', 'M14 72L86 30'], ['yellow', 'M12 40L88 58'], ['red', 'M26 18L74 84']].map((l) => S.rope(l[1], l[0], 10)).join(''),
    numseq: () => S.tile(3, 35, 29) + S.text(17.5, 49.5, '2', 20) + S.tile(35.5, 35, 29) + S.text(50, 49.5, '4', 20) + S.qtile(68, 35, 29),
    fruit: () => S.Img.atC('elma', 23, 50, 46) + S.label(50, 50, '+', 24) + S.Img.atC('muz', 77, 50, 46),
    code: () => S.Img.at('kilit', 0, 26, 48) + S.label(53, 50, '=', 26) + S.text(78, 50, '7', 42),
    same: () => S.tile(4, 28, 44) + S.Img.at('pota', 8, 32, 36) + S.tile(52, 28, 44) + S.Img.at('pota', 56, 32, 36),
    parts: () => S.pathBlock('M8 16H40L8 48Z', 'yellow', { lip: 3 }) + S.label(50, 32, '+', 16) + S.block(60, 16, 30, 30, 'red', { rx: 3, flat: true }) +
      S.pathBlock('M22 58H78L50 86H22Z', 'purple', { lip: 3 }),
    diff: () => S.board(4, 22, 42, 56, { rx: 7 }) + S.board(54, 22, 42, 56, { rx: 7 }) + S.figAt(F('tisort', 'blue'), 9, 25, 32) + S.figAt(F('corap', 'yellow'), 9, 49, 32) +
      S.figAt(F('tisort', 'blue'), 59, 25, 32) + S.figAt(F('corap', 'red'), 59, 49, 32),
    count: () => S.Img.at('gezegen', 2, 4, 46) + S.Img.at('gezegen', 50, 18, 46) + S.Img.at('gezegen', 14, 50, 46),
    span: () => S.tile(2, 34, 30) + S.text(17, 50, '5', 22) + S.tile(35, 34, 30, { back: true }) + S.tile(68, 34, 30, { back: true }),
    memory: () => S.tile(6, 28, 42) + S.Img.at('gitar', 8, 30, 38) + S.qtile(52, 28, 42),
    path: () => S.Img.at('tavsanbas', 2, 6, 44) + cmdTile(53, 12, 90) + cmdTile(53, 54, 180) + S.Img.at('havuc', 4, 52, 42),
    machine: () => S.block(26, 20, 48, 56, 'purple', { rx: 12, lip: 5 }) + S.Img.atC('cekic', 50, 48, 36) + S.text(11, 49, '3', 24) + S.text(89, 49, '5', 24),
    shadow: () => S.Obj.at('agac', 2, 14, 54) + S.Obj.at('agac', 44, 32, 54, { sil: true }),
    balance: () => '<path d="M50 30V78M34 82h32M18 24L82 38" fill="none" stroke="' + S.INK + '" stroke-width="' + S.STIL.W.bold + '" stroke-linecap="round"/>' +
      '<circle cx="50" cy="31" r="5" fill="' + S.COLORS.yellow.fill + '" stroke="' + S.INK + '" stroke-width="' + S.STIL.W.thin + '"/>' + S.Img.at('kavanoz', 4, 20, 34) + S.Img.at('kova', 66, 36, 32),
  };
  const icon = (id) => S.svg(100, 100, ICONS[id](), { cls: 'cat-svg' });

  /* ---------- yardımcılar ---------- */
  const cur = () => (ses ? ses.items[ses.idx] : null);
  const fmtTime = (sec) => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const closeBtn = '<button type="button" class="icon-btn sheet-x" data-act="close" aria-label="Kapat">' + I.x + '</button>';

  function beep(seq) {
    if (!Store.data.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      let t = actx.currentTime + 0.01;
      seq.forEach((n) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'triangle';
        o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + n[1] + 0.03);
        t += n[1] * 0.75;
      });
    } catch (e) { /* ses çalınamazsa sessiz devam */ }
  }
  const SND = { ok: [[660, 0.12], [880, 0.2]], no: [[240, 0.16], [190, 0.26]], win: [[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.32]], done: [[523, 0.14], [659, 0.26]] };

  function findVoice() {
    try { trVoice = window.speechSynthesis.getVoices().find((v) => /^tr/i.test(v.lang)) || null; } catch (e) { trVoice = null; }
  }
  function speak(text) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'tr-TR'; u.rate = 0.9;
      if (trVoice) u.voice = trVoice;
      window.speechSynthesis.speak(u);
    } catch (e) { /* seslendirme yoksa geç */ }
  }

  /* ---------- dinleme (ikinci aşama etkinlikleri, q.dinle) ---------- */
  /* Parçaları sırayla sesli okur, aralarında `ara` ms bekler; bitince bitince(hata) çağrılır. Bitiş olayı gelmeyen
     cihazda süre dolunca sıradaki parçaya geçilir. Ses hiç çalışmıyorsa (hata) uygulama metni yazıyla gösterir. */
  let dinNo = 0, dinZ = null;
  const sesVar = () => 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  function dinDur() {
    dinNo++;
    clearTimeout(dinZ); dinZ = null;
    try { if (sesVar()) window.speechSynthesis.cancel(); } catch (e) { /* önemli değil */ }
  }
  function soyle(parcalar, ara, bitince) {
    dinDur();
    const no = dinNo;
    let i = 0, hata = false;
    const sira = () => {
      if (no !== dinNo) return;
      if (i >= parcalar.length) { bitince(hata); return; }
      const metin = parcalar[i++];
      let gecti = false;
      const son = () => { if (gecti || no !== dinNo) return; gecti = true; clearTimeout(dinZ); dinZ = setTimeout(sira, ara); };
      try {
        const u = new window.SpeechSynthesisUtterance(metin);
        u.lang = 'tr-TR'; u.rate = 0.85;
        if (trVoice) u.voice = trVoice;
        u.onend = son;
        u.onerror = () => { hata = true; son(); };
        dinZ = setTimeout(son, 2500 + metin.length * 140);
        window.speechSynthesis.speak(u);
      } catch (e) { hata = true; son(); }
    };
    sira();
  }
  function dinBitti(it) {
    if (!ses || cur() !== it || view !== 'quiz' || it.memoSeen) return;
    dinDur();
    it.memoSeen = true; it.din = '';
    it.t0 = performance.now();
    qClock();
    render();
  }

  /* ---------- oturum kurma ---------- */
  function makeItems(specs) {
    // tekrar engeli ve benzer soruları aralama core.js'de (B.makeRound); testler de aynı yolu kullanır
    // tekrar: Günün Görevi'nde planlı tekrar sorusu (planda her tür bir kez geçer, türüne göre eşlenir)
    // uzun: Günün Görevi'nde uzun süredir görülmeyen tür (Store.dailyPlan)
    // donus: Günün Görevi'nde doğruya dönüş sorusu, 7 ya da 14 gün sonra ("Hatırlayalım", Store.donusAday)
    const rev = specs.filter((sp) => sp.tekrar).map((sp) => sp.type), uzun = specs.filter((sp) => sp.uzun).map((sp) => sp.type), don = specs.filter((sp) => sp.donus).map((sp) => sp.type);
    // serit: Usta'da sayı cevaplı soru rakam şeridiyle yazılır (B.seritMi); girdi: yazılan rakamlar, girilen: onaylanan sayı
    return B.makeRound(specs, rng).map((q) => ({ q: q, chosen: null, ms: 0, t0: 0, memoSeen: false, msg: '', tekrar: rev.indexOf(q.type) >= 0, uzun: uzun.indexOf(q.type) >= 0, donus: don.indexOf(q.type) >= 0, serit: B.seritMi(q), girdi: '', dokun: !!(q.usta && q.dokun), secili: null }));
  }
  function begin(s) {
    stopTimers();
    ses = Object.assign({ idx: 0, startedAt: Date.now(), result: null }, s);
    const y = Store.yol(), d2 = y.duraklar[1];   // bugünün yolu: tur başlarken durak 2 neydi, bitmiş miydi
    ses.yolBas = { key: d2 && d2.is.kind !== 'exam' ? d2.is.key : '', y2: !!(d2 && d2.tamam), bitti: y.bitti, ek: y.sira >= 0 && y.duraklar[y.sira].id === 'ek' };
    /* İlk kez görülen tür (önerisi 1): sorusundan önce tek ekranlık çözümlü örnek ("nasıl çözülür?"). Denemede gösterilmez.
       Sinan 2026-12-12: "nasıl oynanır olayını iptal edelim" → COZUMLU_ORNEK kapalı; geri açmak için true yap. */
    if (COZUMLU_ORNEK && ses.mode !== 'exam') {
      const shown = {};
      ses.items.forEach((it) => { if (!shown[it.q.type] && Store.needsIntro(it.q.type)) { shown[it.q.type] = 1; it.intro = true; } });
    }
    sheet = null;
    view = 'quiz';
    enter();
  }
  /* Usta turu: 3 yıldızlı bölümde açılan daha zor tur (B.USTA). Yıldızı ve kilidi değiştirmez. */
  const TAC = '<svg class="tac" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 18.5 2.5 7.5l5.5 4.5L12 4.5l4 7.5 5.5-4.5-1 11z" fill="#ffc84a" stroke="#b07a10" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.5 21.3h15" stroke="#b07a10" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const ustaVar = (id) => B.USTA.indexOf(id) >= 0 && catStar(id) >= 3;
  const ustaOldu = (id) => !!(Store.data.cats[id] && Store.data.cats[id].usta);
  const ustaCozuldu = (id) => !!Store.ustaCozulen()[id];   // en son başlanan Usta turu geçildi; yarım kaldıysa kart "Usta turu açık" der
  function startPractice(id, kesif, usta, kademe) {
    const n = Store.data.settings.qn;
    if (usta) { begin({ mode: 'practice', cat: id, kesif: false, usta: true, items: makeItems(B.ustaSpecs(id, n)) }); return; }
    const specs = practiceSpecs(id, n);   // kademe seçilmez: 1-2-2, son başarıya göre kayar
    if (kademe) specs.forEach((sp) => { sp.level = kademe; });   // yalnız şekil deneme paneli (js/deneme-modu.js) kademe verir
    begin({ mode: 'practice', cat: id, kesif: !!kesif, items: makeItems(specs) });
  }
  /* Karışık Usta (2026-12-10): taçlı türlerden 4 Usta + en zayıf türden 1 Zor, sıra karışık (Store.karisikPlan).
     Haftada bir, yolun durak 3'ünde önerilir; yıldız, rozet, unvan ve taç vermez. Rakam şeridi ve kareye dokun sorunun türüne göre aynen. */
  function startKarisik() { begin({ mode: 'karisik', items: makeItems(Store.karisikPlan(rng)) }); }
  /* Telafi Turu (2026-12-22): biten denemede yanlış ya da boş kalan türlerden yeni sorular (Store.telafiYaz / telafiBekleyen).
     Bölüm turu gibi oynanır (cevap hemen görünür, ipucu ve açıklama var), kolaydan zora sıralı; yıldız, rozet, taç vermez. */
  function startTelafi() {
    const tf = Store.telafiBekleyen();
    if (!tf.length) return false;
    begin({ mode: 'telafi', items: makeItems(Store.gorevSirala(tf.map((x) => ({ type: x[0], level: x[1] })))) });
    return true;
  }
  /* Usta sırası (2026-12-22): günün denemesi ve Telafi Turu bitince Usta turları bölüm sırasıyla (Store.ustaSira). */
  function startUstaSira() {
    const us = Store.ustaSira();
    if (!us) return false;
    if (Store.gunIsi()) { sheet = { kind: 'once', id: us.id }; render(); return true; }
    startPractice(us.id, false, true);
    return true;
  }
  function startDaily(level) {
    const plan = Store.dailyPlan(rng, Store.data.settings.qn);
    if (level) plan.forEach((sp) => { sp.level = level; });
    Store.gorevSirala(plan).forEach((sp, i) => { plan[i] = sp; });   // kolaydan zora: kademe, sonra bölüm sırası
    begin({ mode: 'daily', fixed: level || 0, items: makeItems(plan) });
  }
  function startExam(i, level) {
    const ex = EXAMS[i], types = B.Exam.examCats(rng, ex.n, Store.lastSeen());
    const specs = types.map((t, k) => ({ type: t, level: level || B.Exam.examLevel(k, ex.n) }));   // seçilmediyse kolaydan zora
    begin({ mode: 'exam', exam: i, fixed: level || 0, deadline: 0, left: EXAM_Q_SEC, items: makeItems(specs) });
  }
  /* Sınav Provası (2026-12-27): 60 soru, türler ve kademeler çocuğun son cevaplarına göre (Store.provaPlan). Deneme gibi oynanır ve yazılır. */
  function startProva() { begin({ mode: 'exam', prova: true, fixed: 0, deadline: 0, left: EXAM_Q_SEC, items: makeItems(Store.provaPlan(rng)) }); }
  /* İkinci aşama etkinliği (js/ikinci.js): bölüm turu gibi oynanır (cevap hemen görünür, ipucu ve açıklama var). Kilidi, günün işi
     ve sırası yoktur; cevaplar birinci aşamanın kayıtlarına karışmaz (Store.ikiCevap). Hızlı Eşleme ayrı oyundur. */
  const ikiKayit = (id) => (Store.data.iki && Store.data.iki.cats && Store.data.iki.cats[id]) || null;
  function startIki(id) {
    const c = B.ikiById(id);
    if (!c) return;
    asama = 'iki';   // etkinlikten sonra ana sayfa ikinci aşama ekranına döner
    if (c.oyun) { hizStart(); return; }
    const k = ikiKayit(id);
    begin({ mode: 'iki', cat: id, items: makeItems(B.practiceSpecs(id, Store.data.settings.qn, k ? k.recent : [])) });
  }
  /* Uyarlanır tur: türdeki son 10 cevaba göre 2-2-1 / 1-2-2 / 1-1-3 (B.practiceSpecs) */
  const catRecent = (id) => (Store.data.cats[id] && Store.data.cats[id].recent) || [];
  const practiceSpecs = (id, n) => B.practiceSpecs(id, n, catRecent(id));
  /* Turun süresini günlük süreye ekler (mola önerisi ve veli paneli); bir oturum bir kez sayılır.
     Sinan 2026-12-13: yalnız soru çözme süresi sayılır (sonuç, açıklama, ana sayfa ekranı sayılmaz) ve bir soruda
     SORU_SURE_UST'ten uzun kalındıysa o soru süreye hiç eklenmez (takılıp kalmış ya da ekranı açık bırakmış). */
  const SORU_SURE_UST = 5 * 60 * 1000;
  function cozmeSuresi(items) {
    const simdi = performance.now();
    return items.reduce((a, it) => {
      let ms = it.ms || 0;
      if (it.t0 && (ses.mode === 'exam' || it.chosen == null) && !gizliP) ms += simdi - it.t0;   // yarıda bırakılan soru (denemede ms birikir)
      return a + (ms > 0 && ms <= SORU_SURE_UST ? ms : 0);
    }, 0);
  }
  function logTime() {
    if (!ses || ses.timed) return 0;
    ses.timed = true;
    const before = Store.todayTime(), after = Store.addTime(cozmeSuresi(ses.items) / 1000, ses.mode === 'exam');   // deneme süresi ayrıca birikir (günün 30 dakikası)
    return Math.floor(after / (MOLA_DK * 60)) > Math.floor(before / (MOLA_DK * 60)) ? Math.floor(after / 60) : 0;
  }
  function stopTimers() { clearInterval(clock); clock = null; memoSil(); dinDur(); }
  /* Tek seferlik sayaç (hafıza resmi, sayı hafızası): sayfa gizlenince kalan süresiyle bekletilebilsin diye işi ve bitişi saklanır. */
  let memoFn = null, memoBitis = 0, gizliP = 0, gizliD = 0, memoKalan = 0;
  function memoSil() { clearTimeout(memoT); memoT = null; memoFn = null; }
  function memoKur(fn, ms) {
    clearTimeout(memoT);
    memoFn = fn; memoBitis = performance.now() + ms;
    memoT = setTimeout(() => { memoT = null; memoFn = null; fn(); }, ms);
  }
  /* Sayfa arka plandayken (başka sekme, ana ekran, kilit) süre işlemez: soru süresi, deneme geri sayımı,
     hafıza sayaçları ve günlük çalışma süresi gizli kalınan kadar ötelenir. */
  function gizlen() {
    if (gizliP) return;
    gizliP = performance.now(); gizliD = Date.now();
    if (memoFn) { memoKalan = Math.max(0, memoBitis - gizliP); clearTimeout(memoT); memoT = null; }
  }
  function gorun() {
    if (!gizliP) return;
    const dp = performance.now() - gizliP, dd = Date.now() - gizliD;
    gizliP = 0; gizliD = 0;
    if (ses) {
      ses.startedAt += dd;
      if (ses.deadline) ses.deadline += dd;
      const it = cur();
      if (it && it.t0) it.t0 += dp;
    }
    if (span && span.t0) span.t0 += dp;
    if (span && span.bas) span.bas += dd;
    if (hiz && hiz.bas) hiz.bas += dp;
    if (memoFn) { const fn = memoFn; memoKur(fn, memoKalan); if (view === 'span' || view === 'quiz' || view === 'hiz') render(); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) gizlen(); else gorun(); });

  function enter() {
    memoSil();
    clearInterval(clock); clock = null;   // önceki sorunun süresi; yenisi soru görününce başlar
    if (ses.mode === 'exam') ses.left = EXAM_Q_SEC;
    const it = cur();
    if (it.intro) { it.example = it.example || introExample(it.q.type); render(); window.scrollTo(0, 0); return; }   // süre örnekten sonra başlar
    if (it.q.dinle && !it.memoSeen) it.din = sesVar() ? 'bekle' : 'yazi';   // dinleme: çocuk başlatır (ses için dokunma gerekir), süre soru görününce başlar
    else if (it.q.memo && !it.memoSeen) memoKur(memoDone, it.q.memo.seconds * 1000);
    else { it.t0 = performance.now(); qClock(); }
    render();
    window.scrollTo(0, 0);
  }
  function memoDone() {
    memoSil();
    const it = cur();
    if (!it || it.memoSeen || view !== 'quiz') return;
    it.memoSeen = true;
    it.t0 = performance.now();
    qClock();
    render();
  }
  function leave() {
    const it = cur();
    if (it && ses.mode === 'exam' && it.t0) { it.ms += performance.now() - it.t0; it.t0 = 0; }
  }
  /* denemede soru süresi: soru görününce (hafıza sorularında resim kapanınca) başlar, bitince sıradaki soruya geçilir */
  function qClock() {
    clearInterval(clock); clock = null;
    if (!ses || ses.mode !== 'exam') return;
    ses.deadline = Date.now() + EXAM_Q_SEC * 1000;
    ses.left = EXAM_Q_SEC;
    clock = setInterval(tick, 250);
  }
  function tick() {
    if (!ses || ses.mode !== 'exam' || view !== 'quiz' || gizliP) return;
    const left = Math.max(0, Math.ceil((ses.deadline - Date.now()) / 1000));
    if (left !== ses.left) {
      ses.left = left;
      const el = document.getElementById('clock');
      if (el) {
        el.querySelector('b').textContent = left;
        el.classList.toggle('hid', left > EXAM_LOW);
        el.classList.toggle('low', left <= EXAM_LOW);
      }
    }
    if (left <= 0) next();
  }

  /* Olay kaydı (Store.olayEkle): cevabın bağlamı, sorunun biçimi (üretecin meta.mode ya da meta.kind değeri) ve seçilen şık.
     Bağlam: d deneme, t Telafi Turu, g Günün Görevi, k Karışık Usta, u Usta turu, b bölüm turu. Rakam şeridi ve kareye dokunda şık -1. */
  function olayEk(it, bos) {
    const m = (it.q && it.q.meta) || {}, bicim = typeof m.mode === 'string' ? m.mode : typeof m.kind === 'string' ? m.kind : '';
    const baglam = ses.mode === 'exam' ? 'd' : ses.mode === 'telafi' ? 't' : ses.mode === 'daily' ? 'g' : ses.mode === 'karisik' ? 'k' : ses.usta ? 'u' : 'b';
    return { baglam: baglam, bos: !!bos, bicim: bicim, sik: bos || it.serit || it.dokun || it.chosen == null ? -1 : it.chosen };
  }
  function pick(i) {
    const it = cur();
    if (!it || view !== 'quiz' || it.intro || ((it.q.memo || it.q.dinle) && !it.memoSeen) || i >= it.q.options.length) return;   // çözümlü örnek açıkken (klavyeyle de) cevap verilmez
    if (ses.mode === 'exam') {
      it.chosen = it.chosen === i ? null : i;
      render();
      return;
    }
    if (it.chosen != null) return;
    it.chosen = i;
    it.ms = performance.now() - it.t0;
    const ok = i === it.q.answer;
    it.msg = rng.pick(ok ? (it.q.level >= B.TOP ? PRAISE_ZOR : PRAISE) : CHEER);
    ses.combo = ok ? (ses.combo || 0) + 1 : 0;   // yanlışta sessizce sıfırlanır, "seri bozuldu" denmez
    it.combo = ok ? Odul.comboText(ses.combo) : '';
    if (ses.mode === 'iki') Store.ikiCevap(it.q.type, ok, it.ms);   // ikinci aşama: kendi kaydı; seviye, tekrar ve olay listesi etkilenmez
    else Store.recordAnswer(it.q.type, it.q.usta ? B.USTA_LV : it.q.level, ok, it.ms, !!it.hint, olayEk(it));   // ipucuyla doğru seviyede yarım sayılır; Usta 4. kademe
    if (ses.mode === 'iki') { /* planlı tekrar yok */ }
    else if (it.tekrar) Store.reviewAnswer(it.q.type, ok);   // planlı tekrar: doğruysa sonraki adım, yanlışsa baştan
    else if (it.donus) Store.donusAnswer(it.q.type, ok, !!it.hint);   // doğruya dönüş: yardımsız doğruysa sonraki 14 gün sonra
    else if (!ok) Store.miss(it.q.type);                 // yanlış yapılan tür 1, 3, 7 gün sonra tekrar gelir
    Store.save();
    beep(ok ? SND.ok : SND.no);
    render();
    const fb = app.querySelector('.fb');
    if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function next() {
    const it = cur();
    if (!it || view !== 'quiz') return;
    if (ses.mode === 'exam' ? it.q.memo && !it.memoSeen : it.chosen == null) return;
    if (ses.idx >= ses.items.length - 1) { finish(); return; }
    leave();
    ses.idx++;
    enter();
  }
  function finish() {
    leave();
    stopTimers();
    let ok = 0, blank = 0;
    ses.items.forEach((it) => {
      const good = it.chosen === it.q.answer;
      if (good) ok++;
      if (it.chosen == null) blank++;
      /* Denemede boş kalan (süresi dolan ya da geçilen) soru da yanlış olarak yazılır; süresi soruda geçen süre,
         ölçülemediyse 60 sn. Böylece yetişilemeyen türler haritada olduğundan iyi görünmez. Olay listesinde ise sonucu
         "boş" (2) olarak ayrı durur. */
      if (ses.mode === 'exam') {
        Store.recordAnswer(it.q.type, it.q.level, good, it.chosen == null ? it.ms || EXAM_Q_SEC * 1000 : it.ms, false, olayEk(it, it.chosen == null));
        if (!good) Store.miss(it.q.type);
      }
    });
    const mola = logTime();
    const total = ses.items.length, stars = U.starsFor(ok, total);
    const sec = Math.round((Date.now() - ses.startedAt) / 1000);
    const rank0 = Odul.rankFor(Store.totalStars()).i;
    let gained = 0, badges = [];
    /* Bölümde en az 1 yıldız (5 soruda 3 doğru) sıradaki bölümü açar. */
    /* Keşif turu (bilet): yıldız vermez, kilit sırasını değiştirmez */
    const prac = ses.mode === 'practice' && !ses.kesif && !ses.usta, bilet0 = Store.biletKazanilan();
    const nx = prac ? B.nextCat(ses.cat) : null, wasOpen = nx ? catOpen(nx.id) : true;
    if (prac) {
      Store.day().tur = (Store.day().tur || 0) + 1;   // günlük hedef: bugün en az bir bölüm turu
      gained = Store.setStar(ses.cat, stars);
      const zor = ses.items.filter((it) => it.q.level >= B.TOP);
      if (zor.length && zor.every((it) => it.chosen === it.q.answer)) Store.hardClear();
    }
    let ustaYeni = false;
    if (ses.mode === 'practice' && ses.usta) {
      Store.day().tur = (Store.day().tur || 0) + 1;
      if (ok >= B.ustaNeed(total)) ustaYeni = Store.setUsta(ses.cat);
    }
    if (ses.mode === 'practice' && !ses.kesif) Store.yolTur(ses.usta ? 'usta' : 'cat', ses.cat, ses.yolBas);
    /* Usta sırası: gün tamamken oynanan Usta turu sıradaki türse sıra ilerler (geçse de geçmese de; "Tekrar oyna" ayrıca durur) */
    if (ses.mode === 'practice' && ses.usta && ses.yolBas && ses.yolBas.bitti) { const us = Store.ustaSira(); if (us && us.id === ses.cat) Store.ustaSiraBitti(ses.cat); }
    if (ses.mode === 'karisik') { Store.karisikBitti(); Store.yolTur('karisik', '', ses.yolBas); }   // hafta işareti; ödül yok
    const unlocked = nx && !wasOpen && catOpen(nx.id) ? nx.id : '';
    if (ses.mode === 'daily') gained = Store.finishDaily(stars);
    if (ses.mode === 'iki') { gained = Store.ikiYildiz(ses.cat, stars); Store.ikiBitir(ses.cat); }   // günün işi: bitirilen etkinlik
    if (ses.mode === 'exam') {
      Store.addExam({ date: U.dayKey(), at: Date.now(), n: total, ok: ok, blank: blank, sec: sec });
      Store.telafiYaz(ses.items.filter((it) => it.chosen !== it.q.answer).map((it) => [it.q.type, it.q.level]));   // Telafi Turu: yanlış ve boş kalan türlerden
    } else if (ses.mode === 'telafi') Store.telafiBitti();   // sade tur: rozet penceresi açmaz (rozet ana sayfada açılır)
    else if (ses.mode !== 'karisik') badges = Store.award();   // Karışık Usta rozet vermez; denemenin sonucu sade kalır; denemeden gelen rozet ana sayfada açılır
    Store.save();
    const rank1 = Odul.rankFor(Store.totalStars());
    const yolBitti = !(ses.yolBas && ses.yolBas.bitti) && Store.yol().bitti;   // bu tur yolun son durağıydı
    ses.result = { ok: ok, total: total, blank: blank, stars: stars, sec: sec, gained: gained, badges: badges, unlocked: unlocked, ustaYeni: ustaYeni, rankUp: rank1.i > rank0 ? rank1.name : '', mola: mola, bilet: Store.biletKazanilan() > bilet0, yolBitti: yolBitti };
    sheet = null;
    view = 'result';
    render();
    window.scrollTo(0, 0);
    beep(stars >= 2 ? SND.win : SND.done);
  }

  /* Denemeden X ile çıkış: deneme tamamlanmış sayılmaz (sonuç ve deneme kaydı yok), ama o ana kadar
     cevaplanan sorular konu istatistiğine yazılır; böylece veli panelindeki doğruluk oranları eksik kalmaz. */
  function abandonExam() {
    if (!ses || ses.mode !== 'exam' || view !== 'quiz' || ses.result) return 0;
    leave();
    let n = 0;
    ses.items.forEach((it) => {
      if (it.chosen == null) return;
      Store.recordAnswer(it.q.type, it.q.level, it.chosen === it.q.answer, it.ms, false, olayEk(it));
      if (it.chosen !== it.q.answer) Store.miss(it.q.type);
      n++;
    });
    logTime();
    Store.save();
    ses.result = { abandoned: true, answered: n };
    return n;
  }
  const examAnswered = () => (ses && ses.mode === 'exam' ? ses.items.filter((it) => it.chosen != null).length : 0);

  /* ---------- ana sayfa ---------- */
  /* Aşamalı bölümler (tek sıra, B.SEQ): kart bölümün tek sıradaki numarasını taşır; kilitliyse simge soluk, üstünde kilit,
     yıldız yerine "Kilitli" yazar. Açık kartta bölümün yıldızı (3 üzerinden) görünür; bütün sayfada oynanacak ilk
     geçilmemiş bölüm (B.nextToPlay) tek kart olarak "Sıradaki" diye vurgulanır. */
  const catOpen = (id) => B.catOpen(Store.data.cats, id, Store.data.eskiAcik);
  /* Yönlendirme: günün ilk işi (Günün Görevi ya da deneme) bitmeden açık bölümün penceresi "önce görev" der */
  const sheetKind = (id) => (Store.gunIsi() ? 'once' : !catOpen(id) ? 'kilit' : 'cat');   // bugünün işi bitmeden kilitli bölümde keşif bileti de sunulmaz
  const catStar = (id) => B.catStar(Store.data.cats, id);
  function catCard(c) {
    const yz = catStar(c.id), open = catOpen(c.id), nxt = B.nextToPlay(Store.data.cats, Store.data.eskiAcik), bekle = open && !!Store.gunIsi(), sira = !bekle && !!nxt && nxt.id === c.id;
    return '<button type="button" class="cat' + (open ? '' : ' kilitli') + (bekle ? ' bekle' : '') + (sira ? ' siradaki' : '') + '" data-act="cat" data-id="' + c.id + '"' + (open ? '' : ' aria-label="' + c.name + ', kilitli bölüm"') + '>' +
      '<span class="bolum-no">' + B.catNo(c.id) + '. bölüm</span>' + (ustaCozuldu(c.id) || (ustaOldu(c.id) && !ustaVar(c.id)) ? '<span class="usta-etiket">' + TAC + 'Usta</span>' : ustaVar(c.id) ? '<span class="usta-etiket yeni">' + TAC + 'Usta turu açık</span>' : '') + (sira ? '<span class="sira-etiket">Sıradaki</span>' : '') +
      '<span class="cat-ico">' + icon(c.id) + (open ? '' : '<span class="kilit-ico">' + I.lock + '</span>') + '</span><span class="cat-name">' + c.name + '</span><span class="cat-desc">' + c.desc + '</span>' +
      (open ? '<span class="cat-stars" role="img" aria-label="3 yıldızın ' + yz + ' tanesi kazanıldı">' + [0, 1, 2].map((k) => star(k < yz)).join('') + '</span>'
        : '<span class="cat-stars kilit-not">Kilitli</span>') + '</button>';
  }
  const fmtSec = (v) => String(v).replace('.', ',');
  function spanRecords() {
    const best = Store.data.span.best;
    const list = Span.LEVELS.map((l) => ({ name: l.name, v: Math.max(best[l.id].both, best[l.id].fwd, best[l.id].bwd) })).filter((x) => x.v);
    return list.length ? 'Rekor: ' + list.map((x) => x.name + ' ' + x.v + ' basamak').join(' · ') : 'Sayıları düzden ve tersten hatırla';
  }
  /* Ana sayfadaki ilerleme kartı: unvan ve sonraki unvana çubuk, son 7 günün alevleri, rozetler */
  function progressCard() {
    const total = Store.totalStars(), rk = Odul.rankFor(total), got = Store.data.badges || {};
    const nb = Odul.BADGES.filter((b) => got[b.id]).length;
    const today = U.dayKey(), keys = [];
    const ws = U.weekStart(today);   // haftalık hedef: pazartesiden pazara bu hafta
    for (let i = 0; i < 7; i++) keys.push(U.addDays(ws, i));
    const week = keys.map((k) => {
      const p = k.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]), on = !!(Store.data.days[k] && Store.data.days[k].n > 0);
      return '<span class="gun' + (on ? ' on' : '') + (k === today ? ' bugun' : '') + '"><i>' + (on ? I.flame : '') + '</i>' + DAYS[d.getDay()] + '</span>';
    }).join('');
    return '<section class="ilerleme">' +
      '<div class="unvan"><img class="unvan-ico" src="assets/kil/yildiz.webp" alt=""><div class="unvan-txt"><small>Unvanın</small><b>' + rk.name + '</b>' +
      '<span class="unvan-bar" aria-hidden="true"><i style="width:' + Math.round(rk.p * 100) + '%"></i></span>' +
      '<span class="unvan-not">' + (rk.next ? rk.next.name + ' için ' + rk.need + ' yıldız daha' : 'En yüksek unvan senin!') + '</span></div></div>' +
      '<div class="hafta" aria-label="Bu hafta">' + week + '</div>' +
      '<button type="button" class="rozet-btn" data-act="badges"><img src="assets/kil/kupa.webp" alt=""><span><b>' + nb + ' / ' + Odul.BADGES.length + '</b><small>rozet</small></span>' + I.back + '</button>' +
      '</section>';
  }
  const fmtGun = (k) => { const p = k.split('-').map(Number); return p[2] + ' ' + AYLAR[p[1] - 1]; };
  const denemeSiklik = () => ({ 7: 'Haftada bir', 6: 'Altı günde bir', 3: 'Üç günde bir', 2: 'İki günde bir' }[Store.denemeAra()] || 'Her gün');
  /* Veli panelindeki sınav günü satırı: kalan gün ve o dönemin deneme sıklığı */
  /* Veli paneli: Sınav Provası şu an hangi türlere ağırlık verir, neden */
  function provaNotu() {
    const z = Store.provaZayif();
    return '<p class="note"><b>Sınav Provası (' + U.PROVA_N + ' soru):</b> ' + (z.length
      ? 'son cevaplara göre şu türlerden üçer soru gelir: ' + z.map((x) => B.catById(x.id).name + ' (son ' + x.n + ' cevapta %' + pct(Math.round(x.acc * x.n), x.n) + ', ' + Math.round(x.sn) + ' sn)').join(', ') + '.'
      : 'son cevaplarda belirgin zorlanılan tür yok; sorular bütün konulara dağılır.') + '</p>';
  }
  function sinavNotu() {
    const G = Store.sinavKalan();
    if (G == null) return 'girilirse deneme sıklığı sınava göre ayarlanır';
    if (G < 0) return 'tarih geçti; deneme her gün';
    if (G === 0) return 'sınav bugün';
    const kalan = 'sınava ' + G + ' gün';
    return kalan + ': her gün deneme';
  }
  /* Deneme sıklığı (önerisi 8): Store.denemeDurum */
  function examCardText() {
    const d = Store.denemeDurum(), bugun = (Store.data.exams || []).some((e) => e.date === U.dayKey());
    if (bugun) return 'Bugünkü denemen tamam · istediğin kadar çöz';
    if (d.sonGunler && Store.sinavKalan() === 0) return 'Bugün sınav günü · istersen çöz';
    return 'İstediğin kadar çöz';
  }
  function weekText() {
    const n = Store.weekCount(), t = U.HAFTA_HEDEF;
    return n >= t ? 'Bu hafta ' + n + ' gün çalıştın, haftalık hedef tamam!' : 'Bu hafta ' + n + ' / ' + t + ' gün çalıştın.';
  }
  /* Bugünün yolu (araştırma raporu Y-01): üç durak, sıradaki durakta tek büyük düğme. Kural Store.yol'da. */
  const yolAd = (is) => {
    const c = is.id ? B.catById(is.id) : null, n = c ? c.name : '';
    if (is.kind === 'daily') return 'Günün Görevi';
    if (is.kind === 'exam') return 'Deneme sınavı';
    if (is.kind === 'telafi') return 'Telafi Turu';
    if (is.kind === 'usta') return 'Usta turu: ' + n;
    if (is.kind === 'karisik') return 'Karışık Usta';
    if (is.kind === 'bolumler') return 'İstediğin bölümden bir tur';
    return is.amac === 'yildiz' ? n + ': 3 yıldız, Usta açılsın' : is.amac === 'guclendir' ? 'Güçlendirme: ' + n
      : is.amac === 'span' ? n : is.amac === 'yavas' ? n + ': acele etmeden hızlan' : 'Sıradaki bölüm: ' + n;
  };
  const yolKisa = (is) => (is.kind === 'daily' ? 'ısınma' : is.kind === 'exam' ? 'deneme' : is.kind === 'telafi' ? 'Telafi Turu' : is.kind === 'usta' ? 'Usta turu (' + B.catById(is.id).name + ')' : is.kind === 'karisik' ? 'Karışık Usta' : is.kind === 'bolumler' ? 'kendi seçtiğin tur' : B.catById(is.id).name);
  const DURAK = { isinma: 'Isınma', is: 'Bugünün işi', sec: 'Sen seç' };
  /* Durak 3'te seçilip bitirilen tur (days[gün].y3 = 'tür:kimlik') */
  const secilen = (k) => { const p = String(k).split(':'); return p[0] === 'karisik' ? 'Karışık Usta' : B.catById(p[1]) ? yolKisa({ kind: p[0], id: p[1] }) : 'kendi seçtiğin tur'; };
  function yolGit(key) {
    const p = String(key).split(':'), kind = p[0], id = p[1];
    if (kind === 'daily') { if (Store.dailyDone()) sheet = { kind: 'daily' }; else { startDaily(0); return; } }
    else if (kind === 'exam') sheet = { kind: 'exam', level: 0 };
    else if (kind === 'telafi') { if (startTelafi()) return; }
    else if (kind === 'usta' && B.catById(id)) { if (ustaVar(id) && !Store.gunIsi()) { startPractice(id, false, true); return; } sheet = { kind: sheetKind(id), id: id }; }
    else if (kind === 'karisik') { if (Store.gunIsi()) sheet = { kind: 'once', id: '' }; else if (Store.karisikAcik()) { startKarisik(); return; } }
    else if (kind === 'cat' && B.catById(id)) { if (catOpen(id) && !Store.gunIsi()) { startPractice(id); return; } sheet = { kind: sheetKind(id), id: id }; }
    else if (kind === 'bolumler') { ses = null; sheet = null; view = 'home'; render(); const a = app.querySelector('.area'); if (a && a.scrollIntoView) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    else return;
    if (view !== 'home' && view !== 'result') view = 'home';
    render();
  }
  /* Yarının yolu: bugünkü duruma göre yarının ilk iki durağı */
  function yarinMetni() {
    const y = Store.yol(U.addDays(U.dayKey(), 1)), d2 = y.duraklar[1];
    if (y.iki) return 'Yarın yine ' + y.iki.hedef + ' etkinlik.';
    if (y.yalniz) return y.sinavGunu ? 'Yarın sınav günü. Bol şans!' : 'Yarın yine ' + Math.round(y.hedef / 60) + ' dakika deneme.';
    return d2 ? 'Yarınki yolun: ısınma, sonra ' + yolKisa(d2.is) + '.' : 'Yarın deneme günü: tek iş tam deneme.';
  }
  /* Zorunlu günlük süre (Sinan 2026-12-12, U.GUN_DK): bugünkü etkin süre çubuğu. Süre yalnız turlarda işler. */
  const kalanDk = (y) => Math.max(1, Math.ceil(y.kalan / 60));
  function sureCubuk(y) {
    const dk = Math.floor(y.sure / 60), hd = Math.round(y.hedef / 60), yuzde = Math.min(100, Math.round(100 * y.sure / y.hedef));
    return '<div class="gun-sure' + (y.kalan ? '' : ' dolu') + '" role="img" aria-label="Bugün ' + dk + ' / ' + hd + ' dakika"><span class="gun-sure-yazi"><b>' + dk + ' / ' + hd + ' dk</b>' +
      (y.kalan ? ' · ' + kalanDk(y) + ' dakika kaldı' : ' · bugünkü süre tamam') + '</span><span class="gun-sure-cubuk"><i style="width:' + yuzde + '%"></i></span></div>';
  }
  /* Bugünkü bitmiş denemelerin özeti: "2 deneme bitirdin: 80 sorudan 70 doğru." (yoksa boş) */
  function bugunDeneme() {
    const e = (Store.data.exams || []).filter((x) => x.date === U.dayKey());
    if (!e.length) return '';
    return 'Bugün ' + e.length + ' deneme bitirdin: ' + e.reduce((a, x) => a + (x.n || 0), 0) + ' sorudan ' + e.reduce((a, x) => a + (x.ok || 0), 0) + ' doğru.';
  }
  /* Yalnız deneme (Sinan 2026-12-22: "Günün Görevi kısmını görünürden kaldır, denemeyi ön plana al; her gün yarım saat boyunca
     deneme yapacak"): ana sayfanın büyük kartı deneme. Duraklar, ısınma ve ek görev yok; süre çubuğu denemede geçen süreyi
     gösterir, tek büyük düğme deneme penceresini (kademe ve soru sayısı) açar. Kural Store.yol'da (yalniz). */
  /* 2026-12-22 akşam (Sinan): günün sırası üç adım. 1) Deneme: 30 dakika. 2) Telafi Turu: her denemenin ardından, yanlış
     yapılan türlerden yeni sorular. 3) İkisi de bitince Usta turları bölüm sırasıyla. Kart o anki adımı gösterir; deneme
     her zaman açık kalır (küçük bağlantı). */
  const ustaSiraAd = (us) => B.catById(us.id).name;
  function denemeKart(y) {
    const hd = Math.round(y.hedef / 60), bv = Store.allPassed() ? 0 : Store.biletVar(), kilit = !!Store.gunIsi(), ozet = bugunDeneme();
    const yd = y.sira >= 0 ? y.duraklar[y.sira] : null, tel = !!yd && yd.id === 'telafi', us = y.bitti && !y.sinavGunu ? Store.ustaSira() : null;
    const baslik = tel ? 'Telafi Turu' : us ? 'Usta turları' : 'Deneme Sınavı';
    const soz = y.sinavGunu ? 'Bugün sınav günü. Bol şans! İstersen ısınmak için kısa bir deneme çöz.'
      : tel ? 'Son denemede yanlış yaptığın türlerden ' + yd.n + ' yeni soru. Önce bunları çöz.'
      : us ? 'Bugünkü deneme tamam. Şimdi Usta turları sırayla: sıradaki ' + ustaSiraAd(us) + ' (' + us.no + ' / ' + us.n + ').'
      : y.bitti ? 'Bugünlük tamam. ' + yarinMetni()
      : y.sure > 0 ? kalanDk(y) + ' dakika daha deneme çöz.'
      : 'Bugün ' + hd + ' dakika deneme çözüyoruz. Kademeyi ve soru sayısını sen seç.';
    const dugme = tel ? '<button type="button" class="btn btn-sun deneme-git" data-act="telafi">Telafi Turu\'na başla' + I.back + '</button>'
      : us ? '<button type="button" class="btn btn-sun deneme-git" data-act="usta-sira">' + TAC + 'Usta turu: ' + ustaSiraAd(us) + I.back + '</button>'
      : '<button type="button" class="btn btn-sun deneme-git" data-act="exam-pick">' + (y.sinavGunu ? 'Deneme çöz' : y.bitti || y.sure > 0 ? 'Bir deneme daha' : 'Denemeye başla') + I.back + '</button>';
    const not = (ozet ? ozet + ' ' : '') + (y.sinavGunu ? '' : tel ? 'Sonra denemeye devam.' : us ? 'Bölümler de açık.' : y.bitti ? 'Bölümler açık; istersen bir deneme daha çöz.'
      : kilit ? 'Süre dolunca Usta turları ve bölümler açılır.' : 'Süre yalnız denemede soru çözerken işler.');
    const denemeBag = tel || us ? '<button type="button" class="yol-deneme" data-act="exam-pick">' + I.exam + '<span>Deneme Sınavı</span></button>' : '';   // deneme her zaman açık
    return '<section class="yol yol-kart hero-yol hero-deneme' + (y.bitti && !y.sinavGunu ? ' yol-bitti' : '') + '" aria-label="' + baslik + '"><h2 class="yol-baslik">' + baslik + '</h2>' +
      '<p class="deneme-soz">' + soz + '</p>' + (y.sinavGunu ? '' : sureCubuk(y)) + dugme +
      '<p class="yol-not">' + (bv ? '<span class="hedef-bilet">' + BILET + bv + ' keşif bileti</span>' : '') + '<span>' + not + '</span>' + denemeBag + '</p></section>';
  }
  function yolStrip() {
    const y = Store.yol(), d = Store.data.days[U.dayKey()] || {}, dk = Math.floor((d.sure || 0) / 60);
    if (y.iki) return asama === 'bir' ? birKart(y) : ikiGunKart(y);
    if (y.yalniz) return denemeKart(y);
    const bv = Store.allPassed() ? 0 : Store.biletVar();
    const ek = y.duraklar.find((x) => x.id === 'ek');
    const durak = y.duraklar.filter((x) => x.id !== 'ek').map((x, i) => {
      const cur = i === y.sira, cls = 'durak' + (x.tamam ? ' on' : cur ? ' sira' : '');
      let alt;
      if (x.secenek) alt = cur ? '<span class="durak-sec">' + x.secenek.map((o) => '<button type="button" class="btn btn-ghost btn-sm" data-act="yol" data-key="' + o.key + '">' + yolAd(o) + '</button>').join('') + '</span>'
        : '<span class="durak-alt">' + (x.tamam ? 'Seçtiğin: ' + secilen(d.y3) : 'Üç seçenekten biri') + '</span>';
      else alt = '<span class="durak-alt">' + yolAd(x.is) + (x.is.kind === 'daily' ? ' · ' + Store.data.settings.qn + ' soru' : x.is.kind === 'exam' ? ' · kademe ve soru sayısı seç' : '') + '</span>' +
        '';
      // Başla düğmesi kartın kendi satırında: kutunun 2/3'ü genişliğinde, ortalı (Sinan 2026-12-12)
      const git = !x.secenek && cur ? '<button type="button" class="btn btn-sun durak-git" data-act="yol" data-key="' + x.is.key + '">Başla' + I.back + '</button>' : '';
      return '<li class="' + cls + '"' + (cur ? ' aria-current="step"' : '') + '><span class="durak-no" aria-hidden="true">' + (x.tamam ? '✓' : i + 1) + '</span><span class="durak-txt"><b>' + DURAK[x.id] + '</b>' + alt + '</span>' + git + '</li>';
    }).join('');
    const ekHtml = ek ? '<div class="yol-ek durak sira" aria-current="step"><span class="durak-no" aria-hidden="true">+</span><span class="durak-txt"><b>Ek görev ' + ek.no + ' · süre dolana kadar</b>' +
      '<span class="durak-alt">Duraklar bitti ama bugünkü ' + Math.round(y.hedef / 60) + ' dakika dolmadı. Şimdi bunu çöz: ' + yolAd(ek.is) + '</span>' +
      '</span><button type="button" class="btn btn-sun durak-git" data-act="yol" data-key="' + ek.is.key + '">Başla' + I.back + '</button></div>' : '';
    const not = y.bitti ? 'Bugünlük tamam. ' + yarinMetni() : ek ? 'Süre dolunca bugünlük tamam.' : Store.gunIsi() === 'deneme' ? 'Bugün deneme günü: önce tam deneme, süre dolmadıysa ek görevler.' : Store.gunIsi() ? 'Isınmadan sonra bölümler açılır.' : dk >= MOLA_DK ? 'Bugün ' + dk + ' dakika çalıştın. Kısa bir mola iyi gelir!' : 'Günde ' + Math.round(y.hedef / 60) + ' dakika çalışıyoruz.';
    /* 2026-12-13 (Sinan: "burası gereksiz yer kaplıyor, deneme ile birleştir, üst tarafı iptal et"): yol ayrı bant değil,
       Günün Görevi'nin yanındaki kart; Deneme Sınavı kartının yerini alır (deneme her gün yolun işi), denemeye bağlantı altta. */
    /* 2026-12-13 öğle (Sinan: "Günün Görevi ve Bugünün yolu aynı şeyi yapıyor, birleştirelim"): ayrı Günün Görevi kartı kalktı;
       yol, uzay sahneli tek büyük kart. */
    /* Tek olay (Sinan: "iki olay olmasın"): Günün Görevi ayrıca gösterilmez, yalnız yolun ısınma durağıdır. Deneme yolda
       değilse (sınav günü, günün denemesi bitti) seçmeli denemeye küçük bağlantı kalır. 2026-12-20 (Sinan: "deneme butonu sürekli
       aktif olsun"): bağlantı her zaman görünür, deneme sayısına sınır yok. */
    const denemeBag = '<button type="button" class="yol-deneme" data-act="exam-pick">' + I.exam + '<span>Deneme Sınavı · ' + examCardText() + '</span></button>';
    return '<section class="yol yol-kart hero-yol' + (y.bitti ? ' yol-bitti' : '') + '" aria-label="Bugünün yolu"><h2 class="yol-baslik">Bugünün yolu</h2>' + sureCubuk(y) + '<ol class="duraklar duraklar-dik">' + durak + '</ol>' + ekHtml +
      '<p class="yol-not">' + (bv ? '<span class="hedef-bilet">' + BILET + bv + ' keşif bileti</span>' : '') + '<span>' + not + '</span>' +
      denemeBag + '</p></section>';
  }
  /* ---------- ikinci aşama bölümü (js/ikinci.js) ---------- */
  const kt = (x, y, s, ch) => S.tile(x, y, s) + S.text(x + s / 2, y + s / 2, ch, s * 0.62);
  const IKI_ICON = {
    i_sayi: () => kt(6, 34, 26, '4') + kt(37, 34, 26, '7') + kt(68, 34, 26, '2') + S.arrow(20, 80, 80, 80, { w: 4 }),
    i_hikaye: () => S.board(12, 16, 76, 60, { paper: true, rx: 8 }) + S.dash('M22 30H78M22 42H78M22 54H52', { soft: true, dash: '60 0' }) + S.qtile(60, 58, 30),
    i_yonerge: () => S.figAt(F('square', 'blue'), 2, 30, 40) + S.arrow(44, 50, 56, 50, { w: 4 }) + S.figAt(F('circle', 'red'), 58, 30, 40),
    i_benzer: () => kt(6, 14, 38, 'A') + kt(56, 14, 38, 'B') + S.arrow(25, 56, 44, 74, { w: 4 }) + S.arrow(75, 56, 56, 74, { w: 4 }) + S.qtile(34, 66, 32),
    i_kelime: () => S.board(8, 26, 84, 48, { paper: true, rx: 10 }) + S.text(50, 50, 'a b c', 26),
    i_bilgi: () => S.figAt(F('circle', 'yellow'), 14, 14, 72) + S.text(50, 50, '?', 40),
    i_sira: () => kt(4, 36, 28, '1') + S.arrow(34, 50, 40, 50, { w: 3.5 }) + kt(42, 36, 28, '2') + S.arrow(72, 50, 78, 50, { w: 3.5 }) + S.qtile(70, 36, 28),
    i_cift: () => S.tile(8, 8, 38) + S.Img.at('inek', 12, 12, 30) + kt(14, 54, 26, '3') + S.tile(54, 8, 38) + S.Img.at('tavuk', 58, 12, 30) + S.qtile(60, 54, 26),
    i_labirent: () => S.board(10, 10, 80, 80, { paper: true, rx: 8 }) + '<path d="M30 10V50H54M70 30H50V70M30 70H70M90 50H72" fill="none" stroke="' + S.INK + '" stroke-width="' + S.STIL.W.bold + '" stroke-linecap="round"/>' + S.figAt(F('circle', 'purple'), 34, 14, 14),
    i_hiz: () => S.tile(6, 12, 34) + S.Img.at('halka', 9, 15, 28) + S.text(50, 29, '=', 22) + S.text(76, 29, '1', 30) + S.tile(6, 56, 34) + S.Img.at('zikzak', 9, 59, 28) + S.text(50, 73, '=', 22) + S.text(76, 73, '2', 30),
  };
  const ikiIcon = (id) => S.svg(100, 100, IKI_ICON[id](), { cls: 'cat-svg' });
  function ikiCard(c) {
    const k = ikiKayit(c.id), yz = (k && k.yz) || 0, hz = (Store.data.iki && Store.data.iki.hiz) || { best: 0 };
    const bugun = Store.ikiGun().yapilan.indexOf(c.id) >= 0;
    return '<button type="button" class="cat iki-kart' + (bugun ? ' bugun' : '') + '" data-act="iki" data-id="' + c.id + '">' + (bugun ? '<span class="iki-bugun">bugün ✓</span>' : '') +
      '<span class="cat-ico">' + ikiIcon(c.id) + '</span><span class="cat-name">' + c.name + '</span><span class="cat-desc">' + c.desc + '</span>' +
      (c.oyun ? '<span class="cat-stars kilit-not">' + (hz.best ? 'Rekor: ' + hz.best : '60 saniye') + '</span>'
        : '<span class="cat-stars" role="img" aria-label="3 yıldızın ' + yz + ' tanesi kazanıldı">' + [0, 1, 2].map((i) => star(i < yz)).join('') + '</span>') + '</button>';
  }
  /* Günün işi kartı (ikinci aşama programı): bugünkü 3 etkinlik, sıradaki öneri tek düğmeyle başlar. */
  function ikiGunKart(y) {
    const g = y.iki, on = g.oner.length ? B.ikiById(g.oner[0]) : null;
    const adim = Array.from({ length: g.hedef }, (_, i) => {
      const id = g.yapilan[i], c = id ? B.ikiById(id) : !g.bitti && g.oner[i - g.n] ? B.ikiById(g.oner[i - g.n]) : null;
      return '<li class="' + (id ? 'tamam' : i === g.n ? 'sira' : '') + '"><b>' + (id ? '✓' : i + 1) + '</b><span>' + (c ? c.name : '') + '</span></li>';
    }).join('');
    const soz = g.bitti ? 'Bugünlük tamam. ' + yarinMetni() + ' İstersen başka etkinlik de oynayabilirsin.'
      : g.n ? (g.hedef - g.n) + ' etkinlik kaldı. Sıradaki: ' + on.name + '.'
      : 'Bugün ' + g.hedef + ' etkinlik yapıyoruz. Dinle, düşün, sakin cevapla.';
    return '<section class="yol yol-kart hero-yol hero-deneme hero-iki' + (g.bitti ? ' yol-bitti' : '') + '" style="--area: var(--a-ikinci)" aria-label="Bugünün işi"><h2 class="yol-baslik">Bugünün işi</h2>' +
      '<p class="deneme-soz">' + soz + '</p><ol class="iki-adim" aria-label="Bugün ' + g.n + ' / ' + g.hedef + ' etkinlik">' + adim + '</ol>' +
      (g.bitti || !on ? '' : '<button type="button" class="btn btn-sun deneme-git" data-act="iki-start" data-id="' + on.id + '">' + (g.n ? 'Devam: ' : 'Başla: ') + on.name + I.back + '</button>') +
      '<p class="yol-not"><span>' + (g.bitti ? 'Birinci aşama bölümleri de açık.' : 'Aşağıdan başka bir etkinlik de seçebilirsin; her etkinlik günde bir kez sayılır.') + '</span></p></section>';
  }
  /* Birinci aşama ekranının üst kartı: deneme isteğe bağlı; bölümler günün işi bitince açılır. */
  function birKart(y) {
    const kilit = Store.gunIsi() === 'iki', ozet = bugunDeneme(), bv = Store.allPassed() ? 0 : Store.biletVar();
    return '<section class="yol yol-kart hero-yol hero-deneme" aria-label="Birinci Aşama"><h2 class="yol-baslik">Birinci Aşama</h2>' +
      '<p class="deneme-soz">' + (kilit ? 'Önce bugünün ' + y.iki.hedef + ' etkinliği (' + (y.iki.hedef - y.iki.n) + ' kaldı). Bitince bölümler ve Usta turları açılır. Deneme her zaman açık.'
        : 'Bölümler, Usta turları ve deneme sınavı burada. Hepsi isteğe bağlı.') + '</p>' +
      '<button type="button" class="btn btn-sun deneme-git" data-act="exam-pick">Deneme Sınavı' + I.back + '</button>' +
      '<p class="yol-not">' + (bv ? '<span class="hedef-bilet">' + BILET + bv + ' keşif bileti</span>' : '') + '<span>' + (ozet || 'Deneme günün işine sayılmaz.') + '</span></p></section>';
  }
  function ikiSection() {
    return '<section class="area iki-alan" style="--area: var(--a-ikinci)"><h2><span class="iki-rozet">2</span>İkinci Aşama<small>bire bir değerlendirmeye hazırlık</small></h2>' +
      '<p class="iki-soz">Bu kez bir öğretmenle baş başa olacaksın: o soracak, sen dinleyip cevaplayacaksın. Burada dinlemeyi, aklında tutmayı ve sözle düşünmeyi çalışıyoruz.' + (U.IKI_PROGRAM === true ? ' Her gün ' + U.IKI_GUN_N + ' etkinlik.' : ' Günde iki üç etkinlik yeter.') + '</p>' +
      '<div class="iki-ust"><button type="button" class="btn btn-sun btn-sm" data-act="sozlu">Sözlü prova · veliyle birlikte</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="iki-rehber">Veli için: ikinci aşama rehberi</button></div>' +
      B.IKI_GRUP.map((g) => '<h3 class="iki-grup">' + g.ad + '</h3><div class="cat-grid">' + B.IKI.filter((c) => c.grup === g.id).map(ikiCard).join('') + '</div>').join('') + '</section>';
  }
  /* Hızlı Eşleme (işlem hızı): üstte simge-sayı tablosu, ortada bir simge; sayısına dokunulur. 60 saniye. Puan doğru − yanlış. */
  function hizStart() {
    stopTimers();
    ses = null; span = null; sheet = null;
    view = 'hiz';
    hiz = { sim: B.ikiSimgeler(rng), cur: 0, dogru: 0, yanlis: 0, phase: 'hazir', son: '', rekor: false, bas: 0 };
    hiz.cur = rng.int(0, hiz.sim.length - 1);
    render();
    window.scrollTo(0, 0);
  }
  function hizBas() {
    if (!hiz || hiz.phase !== 'hazir') return;
    hiz.phase = 'oyna'; hiz.bas = performance.now();
    memoKur(hizBitti, B.IKI_SURE * 1000);
    render();
  }
  function hizTus(d) {
    if (!hiz || view !== 'hiz' || hiz.phase !== 'oyna' || sheet) return;
    const ok = d === hiz.cur;
    if (ok) hiz.dogru++; else hiz.yanlis++;
    hiz.son = ok ? 'ok' : 'no';
    let y = rng.int(0, hiz.sim.length - 2);
    if (y >= hiz.cur) y++;   // aynı simge art arda gelmez
    hiz.cur = y;
    render();
  }
  function hizBitti() {
    memoSil();
    if (!hiz || hiz.phase !== 'oyna') return;
    hiz.phase = 'bitti';
    hiz.puan = B.ikiHizPuan(hiz.dogru, hiz.yanlis);
    hiz.rekor = Store.ikiHiz(hiz.puan);
    Store.ikiBitir('i_hiz');
    Store.addTime(B.IKI_SURE);
    Store.save();
    sheet = null;
    render();
    beep(hiz.rekor ? SND.win : SND.done);
  }
  function hizView() {
    const h = hiz, n = h.sim.length, best = (Store.data.iki && Store.data.iki.hiz && Store.data.iki.hiz.best) || 0;
    if (h.phase === 'bitti') {
      return '<div class="page result" style="--area: var(--a-ikinci)"><div class="result-art">' + enes(h.puan ? 'sevinc' : 'dusun') + (h.rekor ? KUPA : '') + '</div>' +
        '<h1>' + (h.rekor ? 'Yeni rekor!' : 'Süre doldu!') + '</h1><div class="score">' + h.puan + '<small> puan</small></div>' +
        '<p class="result-sub">Hızlı Eşleme · ' + B.IKI_SURE + ' saniyede ' + h.dogru + ' doğru, ' + h.yanlis + ' yanlış. Puan = doğru − yanlış. ' + (h.rekor ? '' : 'Rekorun ' + best + '.') + '</p>' +
        '<div class="result-actions">' + (() => {
          const g = Store.yol().iki, on = g && !g.bitti && g.oner.length ? B.ikiById(g.oner[0]) : null;
          return on ? '<button type="button" class="btn btn-sun" data-act="iki-start" data-id="' + on.id + '">Sıradaki: ' + on.name + ' · ' + (g.n + 1) + ' / ' + g.hedef + '</button><button type="button" class="btn btn-ghost" data-act="hiz-again">Tekrar oyna</button>'
            : '<button type="button" class="btn btn-sun" data-act="hiz-again">Tekrar oyna</button>';
        })() + '<button type="button" class="btn btn-ghost" data-act="home">Ana sayfa</button></div></div>';
    }
    const anahtar = '<div class="paper hiz-anahtar" aria-label="Simge ve sayı tablosu">' + h.sim.map((k, i) => '<span class="hiz-cift"><i>' + S.Img.icon(k) + '</i><b>' + (i + 1) + '</b></span>').join('') + '</div>';
    const ust = '<header class="quiz-top"><button type="button" class="icon-btn" data-act="quit" aria-label="Çık">' + I.x + '</button>' +
      (h.phase === 'oyna' ? '<div class="memo-bar hiz-sure"><i style="animation-duration:' + B.IKI_SURE + 's;animation-delay:-' + Math.max(0, (performance.now() - h.bas) / 1000).toFixed(2) + 's"></i></div>' : '<div class="prog" aria-hidden="true"></div>') +
      '<span class="chip">' + star(true) + '<b>' + h.dogru + '</b></span></header>';
    if (h.phase === 'hazir') {
      return '<div class="page quiz hiz" style="--area: var(--a-ikinci)">' + ust + '<div class="q-head"><span class="q-tag">Hızlı Eşleme · ' + B.IKI_SURE + ' saniye</span><div class="q-prompt"><h1>Her simgenin bir sayısı var. Simge gelince sayısına dokun.</h1></div></div>' +
        anahtar + '<p class="note dinle-not">Tablo hep ekranda kalır. Önce doğru, sonra hızlı: her yanlış bir puan götürür.' + (best ? ' Rekorun ' + best + '.' : '') + '</p>' +
        '<button type="button" class="btn btn-sun dinle-bas" data-act="hiz-bas">Başla</button></div>';
    }
    return '<div class="page quiz hiz" style="--area: var(--a-ikinci)">' + ust + anahtar +
      '<div class="hiz-soru ' + h.son + '" aria-live="off"><i>' + S.Img.icon(h.sim[h.cur]) + '</i></div>' +
      '<div class="hiz-tuslar" style="--n:' + n + '">' + h.sim.map((_, i) => '<button type="button" class="serit-tus" data-act="hiz-tus" data-d="' + i + '">' + (i + 1) + '</button>').join('') + '</div></div>';
  }
  /* Veli panelindeki ikinci aşama kartı */
  function ikiVeliKart() {
    const ik = Store.data.iki || { cats: {}, hiz: { best: 0, n: 0, son: [] } };
    const satir = B.IKI.filter((c) => !c.oyun).map((c) => {
      const k = ik.cats[c.id] || { seen: 0, ok: 0, ms: 0, recent: [], yz: 0 };
      return '<tr style="--area: var(--a-ikinci)"><td><span class="dot"></span>' + c.name + '</td><td class="num">' + k.seen + '</td><td class="num">' + (k.seen ? '%' + pct(k.ok, k.seen) : '—') + '</td>' +
        '<td class="num">' + (k.seen ? Math.round(k.ms / k.seen / 1000) + ' sn' : '—') + '</td><td><span class="dots">' + k.recent.slice(-10).map((v) => '<i class="' + (v ? '' : 'x') + '"></i>').join('') + '</span></td>' +
        '<td class="num"><span class="tbl-star">' + star(k.yz > 0) + k.yz + '</span></td></tr>';
    }).join('');
    return '<div class="card"><h2>İkinci aşama etkinlikleri</h2><div class="table-wrap"><table><thead><tr><th>Etkinlik</th><th class="num">Çözülen</th><th class="num">Doğru</th><th class="num">Ort. süre</th><th>Son cevaplar</th><th class="num">Yıldız</th></tr></thead><tbody>' + satir + '</tbody></table></div>' +
      '<div class="set-row"><span>Hızlı Eşleme rekoru (60 saniyede doğru − yanlış)</span><b>' + (ik.hiz.best || '—') + '</b></div>' +
      '<div class="set-row"><span>Hızlı Eşleme: son oyunlar</span><b>' + (ik.hiz.son.length ? ik.hiz.son.join(' · ') : '—') + '</b></div>' +
      '<p class="note">Bu etkinlikler birinci aşamanın seviye ve deneme hesabına girmez. Sesli sorularda metin tablet tarafından bir kez okunur; bireysel değerlendirmede de sorular bir kez sorulur.</p>' +
      '<p class="note">İçerik çıkmış sınav sorusu değildir; MEB değerlendirme içeriğini yayımlamaz. Amaç, çocuğun dinleyip cevaplama biçimine alışmasıdır.</p></div>';
  }
  function homeView() {
    const pname = user && user.name ? esc(user.name) : 'Enes', ikiP = U.IKI_PROGRAM === true;
    return '<div class="page home' + (ikiP ? ' asama-' + asama : '') + '">' +
      '<header class="top"><div class="brand">' +
      '<button type="button" class="avatar-card rank-' + Odul.rankFor(Store.totalStars()).i + '" data-act="account" aria-label="Hesap bilgileri">' + avatarHtml() + '</button>' +
      '<div class="title-wrap"><div class="title-line"><span class="brand-name">' + pname + ' <b>BİLSEM\'e</b> Hazırlanıyor</span>' +
      '<span class="chips chips-inline"><span class="chip">' + star(true) + '<b>' + Store.totalStars() + '</b><small>yıldız</small></span>' +
      '<span class="chip">' + I.flame + '<b>' + Store.weekCount() + ' / ' + U.HAFTA_HEDEF + '</b><small>gün bu hafta</small></span></span></div>' +
      '<span class="brand-sub">' + (ikiP && asama !== 'bir' ? 'İkinci aşama: bireysel değerlendirmeye hazırlık' : ikiP ? 'Birinci aşama: genel yetenek alıştırmaları' : '2. ve 3. sınıf genel yetenek alıştırmaları') + '</span></div></div>' +
      '<button type="button" class="btn btn-ghost btn-sm parent-corner" data-act="parent">Veli paneli</button></header>' +
      progressCard() +
      (ikiP && asama === 'bir' ? '<div class="asama-geri"><button type="button" class="btn btn-ghost btn-sm" data-act="asama" data-id="iki">' + I.back + 'İkinci Aşama\'ya dön</button></div>' : '') +
      '<section class="hero">' +
      yolStrip() +
      '</section>' +
      (ikiP && asama === 'bir' ? '' : ikiSection()) +
      (ikiP && asama !== 'bir' ? '<section class="asama-gecis"><button type="button" class="btn btn-ghost asama-btn" data-act="asama" data-id="bir"><span>Birinci Aşama<small>bölümler, Usta turları ve deneme sınavı</small></span>' + I.back + '</button></section>' : '') +
      (ikiP && asama !== 'bir' ? [] : B.AREAS).map((a) => '<section class="area" style="--area: var(--a-' + a.id + ')"><h2><img class="alan-ico" src="' + ALAN[a.id] + '" alt="">' + a.name + '</h2><div class="cat-grid">' +
        B.areaCats(a.id).map(catCard).join('') + '</div></section>').join('') +
      '<p class="foot">Her gün kısa bir çalışma, arada bir uzun çalışmadan daha çok işe yarar.' +
      '<button type="button" class="surum" data-act="surumler" aria-label="Sürüm notları">Sürüm ' + (SURUM ? SURUM.son().no + ' · ' : '') + (app.dataset.surum || '') + '</button></p></div>';
  }

  /* ---------- soru ekranı ---------- */
  function optBtn(q, it, i, mode) {
    let cls = 'opt', attr = ' data-act="pick" data-i="' + i + '"';
    if (mode === 'exam') { if (it.chosen === i) cls += ' sel'; }
    else if (mode === 'done') {
      attr = ' disabled';
      cls += i === q.answer ? ' ok' : i === it.chosen ? ' no' : ' dim';
    }
    const burst = mode === 'done' && i === it.chosen && i === q.answer ? '<span class="burst" aria-hidden="true">' + '<i></i>'.repeat(8) + '</span>' : '';
    return '<button type="button" class="' + cls + '"' + attr + '><span class="opt-letter">' + LETTERS[i] + '</span>' + q.options[i].html + burst + '</button>';
  }
  /* Sayı şeridi (S-05): üstte yazılan sayı, altta 1-9, 0, sil ve Tamam. Bitince yazılan sayı yeşil ya da kırmızı. */
  const dogruSayi = (q) => q.options[q.answer].value;
  function seritHtml(q, it, done) {
    if (done) {
      const ok = it.chosen === q.answer;
      return '<div class="serit serit-bitti"><span class="serit-goster ' + (ok ? 'ok' : 'no') + '">' + (it.girilen != null ? it.girilen : '–') + '</span>' +
        (ok ? '' : '<span class="serit-dogru">Doğru cevap: <b>' + dogruSayi(q) + '</b></span>') + '</div>';
    }
    const tus = (d) => '<button type="button" class="serit-tus" data-act="rakam" data-d="' + d + '">' + d + '</button>';
    return '<div class="serit" role="group" aria-label="Cevabı rakamlarla yaz"><span class="serit-goster" aria-live="polite">' + (it.girdi ? esc(it.girdi) : '<i>?</i>') + '</span>' +
      '<div class="serit-tuslar">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(tus).join('') +
      '<button type="button" class="serit-tus serit-sil" data-act="rakam-sil" aria-label="Son rakamı sil"' + (it.girdi ? '' : ' disabled') + '>⌫</button></div>' +
      '<button type="button" class="btn btn-sun serit-tamam" data-act="rakam-tamam"' + (it.girdi ? '' : ' disabled') + '>Tamam</button></div>';
  }
  function seritYaz(d) {
    const it = cur();
    if (!it || !it.serit || view !== 'quiz' || it.chosen != null || it.intro || ((it.q.memo || it.q.dinle) && !it.memoSeen)) return;
    if (d === 'sil') it.girdi = it.girdi.slice(0, -1);
    else if (it.girdi === '0') it.girdi = d;
    else if (it.girdi.length < (it.q.seritN || B.SERIT_MAX)) it.girdi += d;
    render();
  }
  function seritTamam() {
    const it = cur();
    if (!it || !it.serit || view !== 'quiz' || it.chosen != null || !it.girdi) return;
    it.girilen = Number(it.girdi);
    pick(B.seritCevap(it.q, it.girilen));
  }
  /* Kareye dokun (S-05): soru gövdesindeki kareler dokunma alanı (data-act="kare"). Dokununca kare seçilir,
     Tamam ile onaylanır. Bitince doğru kare yeşil, yanlış dokunulan kare kırmızı. Renkler gövdeye özel stille verilir. */
  function dokunStem(q, it, done, id) {
    const sel = (k) => '#' + id + ' .dokun-kare[data-k="' + k + '"]';
    let css = '';
    if (done) {
      css = sel(q.dokun.k) + '{fill:var(--good);fill-opacity:.55;stroke:var(--good-dark);stroke-width:3}';
      if (it.dokunulan != null && it.dokunulan !== q.dokun.k) css += sel(it.dokunulan) + '{fill:var(--bad);fill-opacity:.5;stroke:var(--bad);stroke-width:3}';
    } else if (it.secili != null) css = sel(it.secili) + '{fill:var(--sun);fill-opacity:.6;stroke:var(--sun-dark);stroke-width:4}';
    return '<div class="paper stem stem-dokun' + (done ? ' dokun-bitti' : '') + '" id="' + id + '">' + (css ? '<style>' + css + '</style>' : '') + q.stem + '</div>';
  }
  function dokunHtml(it) {
    return '<div class="dokun-alt"><p class="note">' + (it.secili == null ? 'Cevap olan kareye dokun.' : 'Kare seçildi. Emin değilsen başka kareye dokun.') + '</p>' +
      '<button type="button" class="btn btn-sun" data-act="kare-tamam"' + (it.secili == null ? ' disabled' : '') + '>Tamam</button></div>';
  }
  function kareSec(k) {
    const it = cur();
    if (!it || !it.dokun || view !== 'quiz' || sheet || it.chosen != null || it.intro || !(k >= 0 && k < it.q.dokun.n * it.q.dokun.n)) return;
    it.secili = k;
    render();
  }
  function kareTamam() {
    const it = cur();
    if (!it || !it.dokun || view !== 'quiz' || it.chosen != null || it.secili == null) return;
    it.dokunulan = it.secili;
    pick(it.dokunulan === it.q.dokun.k ? it.q.answer : -1);
  }
  function optsHtml(q, it, mode) {
    return '<div class="opts opts-' + q.options.length + (q.layout === 'wide' ? ' opts-wide' : '') + '">' +
      q.options.map((_, i) => optBtn(q, it, i, mode)).join('') + '</div>';
  }
  function quizTop() {
    const n = ses.items.length, exam = ses.mode === 'exam';
    const right = exam
      ? '<span class="chip chip-time ' + (ses.left <= EXAM_LOW ? 'low' : 'hid') + '" id="clock">' + I.clock + '<b>' + ses.left + '</b></span>'
      : '<span class="chip' + (cur().chosen != null && cur().chosen === cur().q.answer ? ' bump' : '') + '">' + star(true) + '<b>' + ses.items.filter((it) => it.chosen != null && it.chosen === it.q.answer).length + '</b></span>';
    return '<header class="quiz-top"><button type="button" class="icon-btn" data-act="quit" aria-label="Çık">' + I.x + '</button>' +
      '<div class="prog" aria-hidden="true"><div class="prog-bar" style="width:' + pct(ses.idx + 1, n) + '%"></div></div>' +
      '<span class="prog-txt"><small>Soru</small> ' + (ses.idx + 1) + ' / ' + n + '</span>' + right + '</header>';
  }
  function quizView() {
    const it = cur(), q = it.q, cat = B.turById(q.type), exam = ses.mode === 'exam';
    if (it.intro && !exam) return introView(it);
    const area = ' style="--area: var(--a-' + (cat.area || 'ikinci') + ')"';
    if (q.dinle && !it.memoSeen) return dinleView(it, cat, area);
    if (q.memo && !it.memoSeen) {
      return '<div class="page quiz memo"' + area + '>' + quizTop() + '<h1>' + (q.memo.title || 'Resimlere iyi bak!') + '</h1>' +
        '<div class="paper stem">' + q.memo.html + '</div>' +
        '<div class="memo-bar"><i style="animation-duration:' + q.memo.seconds + 's;animation-delay:-' + (memoFn ? Math.max(0, q.memo.seconds - (memoBitis - performance.now()) / 1000) : 0).toFixed(2) + 's"></i></div>' +
        (exam ? '' : '<button type="button" class="btn btn-ghost" data-act="memo-done">Hazırım</button>') + '</div>';
    }
    const answered = it.chosen != null && !exam, last = ses.idx === ses.items.length - 1;
    const tag = exam ? '' : '<span class="q-tag' + (it.tekrar || it.uzun || it.donus ? ' tekrar-tag' : '') + '">' + (ses.mode === 'karisik' ? 'Karışık Usta · ' + cat.name : (ses.mode === 'telafi' ? 'Telafi Turu · ' : it.tekrar ? 'Tekrar · ' : it.donus ? 'Hatırlayalım · ' : it.uzun ? 'Uzun zaman oldu · ' : '') + cat.name + ' · ' + (q.usta ? 'Usta' : B.LEVEL_NAMES[q.level])) + '</span>';   // Karışık Usta'da hangisinin Zor sorusu olduğu yazmaz   // gerçek sınavda tür ve kademe yazmaz
    const prompt = '<div class="q-prompt"><h1>' + q.prompt + '</h1>' +
      (trVoice ? '<button type="button" class="icon-btn" data-act="speak" aria-label="Soruyu sesli oku">' + I.sound + '</button>' : '') + '</div>';
    const stem = it.dokun && !exam ? dokunStem(q, it, answered, 'dokun-' + ses.idx) : q.stem ? '<div class="paper stem">' + q.stem + '</div>' : '';
    let html = '<div class="page quiz' + (q.type === 'cubes' ? ' quiz-cubes' : '') + '"' + area + '>' + quizTop() +
      '<div class="q-head">' + tag + prompt + '</div>' + stem +
      (it.serit && !exam ? seritHtml(q, it, answered) : it.dokun && !exam ? (answered ? '' : dokunHtml(it)) : optsHtml(q, it, exam ? 'exam' : answered ? 'done' : 'live'));
    /* İsteğe bağlı ipucu (önerisi 9): yalnız alıştırma ve Günün Görevi'nde; yıldızı düşürmez. Sorunun kendi ipucu (q.ipucu,
       resimli olabilir) varsa o, yoksa türün genel ipucu gösterilir. */
    if (!exam && !answered) html += it.hint ? '<p class="tip ipucu" role="status"><b>İpucu:</b> ' + (q.ipucu || cat.tip) + '</p>'
      : '<div class="ipucu-row"><button type="button" class="btn btn-ghost btn-sm" data-act="hint">İpucu</button></div>';
    if (answered) {
      const ok = it.chosen === q.answer;
      html += '<div class="fb ' + (ok ? 'fb-ok' : 'fb-no') + '" role="status">' + enes(ok ? 'sevinc' : 'selam') +
        '<div class="fb-msg"><b>' + it.msg + '</b>' + (it.combo ? '<span class="combo">' + I.flame + it.combo + '</span>' : '') + (ok ? '' : it.serit ? 'Doğru cevap ' + dogruSayi(q) + '. ' : it.dokun ? 'Doğru kare yeşil. ' : 'Doğru cevap ' + LETTERS[q.answer] + ' şıkkı. ') + q.explain + '</div>' +
        '<button type="button" class="btn btn-sun" data-act="next">' + (last ? 'Bitir' : 'Devam') + '</button></div>';
    }
    if (exam) {
      html += '<div class="exam-nav"><button type="button" class="btn btn-sun" data-act="next">' + (last ? 'Bitir' : 'Sonraki') + '</button></div>';
    }
    return html + '</div>';
  }

  /* Dinleme ekranı (ikinci aşama): çocuk başlatır, metin bir kez okunur, bitince soru açılır. Ses yoksa ya da gelmiyorsa
     metin yazıyla gösterilir (bir büyük okur ya da çocuk kendi okur). */
  const KULAK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 26a14 14 0 0 1 28 0c0 9-9 11-9 19a8 8 0 0 1-15 3" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M28 27a6 6 0 0 1 12 0c0 4-5 5-5 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path class="dalga d1" d="M10 20a18 18 0 0 0 0 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path class="dalga d2" d="M3 14a30 30 0 0 0 0 28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
  function dinleView(it, cat, area) {
    const d = it.q.dinle;
    let govde;
    if (it.din === 'okunuyor') govde = '<div class="dinle-kulak on">' + KULAK + '</div><p class="dinle-soz" role="status">Dinle…</p>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="dinle-yazi">Ses gelmiyor, yazıyla göster</button>';
    else if (it.din === 'yazi') govde = '<div class="paper dinle-metin"><p>' + esc(d.yazi) + '</p></div>' +
      '<p class="note dinle-not">' + (sesVar() ? '' : 'Bu cihazda sesli okuma yok. ') + 'Bir büyüğün sesli okusun; yoksa kendin bir kez oku. ' + esc(d.not || '') + '</p>' +
      '<button type="button" class="btn btn-sun" data-act="dinle-tamam">Tamam, soruya geç</button>';
    else govde = '<div class="dinle-kulak">' + KULAK + '</div><button type="button" class="btn btn-sun dinle-bas" data-act="dinle-bas">' + I.sound + 'Dinlemeye başla</button>' +
      '<p class="note dinle-not">Yalnız bir kez okunur. Hazır olunca başlat.</p>';
    return '<div class="page quiz dinle"' + area + '>' + quizTop() + '<div class="q-head"><span class="q-tag">' + cat.name + ' · ' + B.LEVEL_NAMES[it.q.level] + '</span>' +
      '<div class="q-prompt"><h1>' + d.baslik + '</h1></div></div>' + govde + '</div>';
  }

  /* ---------- çözümlü örnek (ilk kez görülen tür) ---------- */
  /* Türden bir Kolay soru üretir; cevabı ve açıklamasıyla gösterilir. Turun sorusu değildir, sayılmaz. */
  function introExample(type) {
    for (let t = 0; t < 8; t++) { try { return B.generate(type, 1, rng); } catch (e) { /* yeniden dene */ } }
    return null;
  }
  function introView(it) {
    const q = it.example, cat = B.catById(it.q.type);
    const area = ' style="--area: var(--a-' + cat.area + ')"';
    const ex = q ? '<div class="ornek-soru"><p class="ornek-baslik">Örnek soru: <b>' + q.prompt + '</b></p>' +
      (q.memo ? '<div class="paper stem">' + q.memo.html + '</div><p class="note">Bu ' + (q.type === 'span' ? 'sayı' : 'resim') + ' birkaç saniye görünür, sonra kapanır ve soru gelir.</p>' : '') +
      (q.stem ? '<div class="paper stem">' + q.stem + '</div>' : '') + optsHtml(q, { chosen: q.answer }, 'done') +
      '<p class="tip"><b>Doğru cevap ' + LETTERS[q.answer] + ' şıkkı.</b> ' + q.explain + '</p></div>' : '';
    return '<div class="page quiz tanitim"' + area + '>' + quizTop() +
      '<div class="tanit-head">' + enes('dusun') + '<div><span class="q-tag">Yeni soru türü</span><h1>' + cat.name + ': nasıl çözülür?</h1>' +
      '<p>' + cat.desc + '. <b>İpucu:</b> ' + cat.tip + '</p></div></div>' + ex +
      '<div class="result-actions"><button type="button" class="btn btn-sun" data-act="intro-ok">Anladım, başla</button>' +
      '<button type="button" class="btn btn-ghost" data-act="intro-ok">Atla</button></div></div>';
  }
  /* Nazik mola önerisi (önerisi 4): engellemez, yalnızca söyler */
  function molaCard(dk) {
    return '<div class="card mola" role="status"><h2>Mola zamanı!</h2><p>Bugün ' + dk + ' dakikadır çalışıyorsun. Kısa bir mola beynine iyi gelir: kalk, su iç, 10 kez zıpla. ' +
      'İstersen sonra devam edersin.</p></div>';
  }

  /* ---------- sayı hafızası ---------- */
  function spanStart(mode, level) {
    stopTimers();
    ses = null; sheet = null;
    view = 'span';
    const set = Store.data.settings;
    span = { g: Span.newGame(mode, set.spanStart, level || set.spanLevel), phase: 'show', number: '', askIdx: 0, typed: '', entries: [], late: [], ok: false, record: false, total: 0, t0: 0, bas: Date.now(), typeTimed: set.spanTypeTimed !== false };
    spanShow();
  }
  /* Sayı Hafızası oyununun süresi de günlük süreye eklenir (oyun bitince ya da çıkınca, bir kez; arka plan sayılmaz). */
  function spanSure() {
    if (!span || span.timed || !span.bas) return;
    span.timed = true;
    Store.addTime((Date.now() - span.bas) / 1000);
  }
  /* süre sayacı: gösterme ve her yazım için aynı süre (düzeye göre) */
  function spanTimer(fn) {
    memoSil();
    span.total = Span.seconds(span.g.len, span.g.level);
    span.t0 = performance.now();
    memoKur(fn, span.total * 1000);
  }
  /* Yazma süresi isteğe bağlı: kapalıysa sayaç kurulmaz, çocuk "Tamam"a basana kadar bekler. */
  function spanTypeTimer() {
    if (span.typeTimed) spanTimer(spanTimeout);
    else { memoSil(); span.total = 0; }
  }
  function spanShow() {
    span.number = Span.makeNumber(rng, span.g.len);
    span.phase = 'show'; span.askIdx = 0; span.typed = ''; span.entries = []; span.late = [];
    spanTimer(spanHide);
    render();
    window.scrollTo(0, 0);
  }
  function spanHide() {
    memoSil();
    if (!span || view !== 'span' || span.phase !== 'show') return;
    span.phase = 'type';
    spanTypeTimer();
    render();
  }
  function spanKey(d) {
    if (!span || view !== 'span' || sheet || span.phase !== 'type' || span.typed.length >= span.g.len) return;
    span.typed += d;
    render();
  }
  function spanDel() {
    if (!span || view !== 'span' || sheet || span.phase !== 'type' || !span.typed) return;
    span.typed = span.typed.slice(0, -1);
    render();
  }
  function spanOk() { if (!sheet) spanSubmit(false); }
  function spanTimeout() { spanSubmit(true); }
  /* Yazılanı gönderir. Süre bittiyse o ana kadar yazılan neyse o sayılır (eksikse yanlış). */
  function spanSubmit(timeout) {
    if (!span || view !== 'span' || span.phase !== 'type') return;
    const list = Span.asks(span.g.mode), len = span.g.len;
    if (!timeout && span.typed.length !== len) return;
    memoSil();
    span.entries.push(span.typed);
    span.late.push(span.typed.length < len);
    span.typed = '';
    if (span.askIdx < list.length - 1) { span.askIdx++; spanTypeTimer(); render(); return; }
    span.ok = list.every((a, i) => span.entries[i] === Span.expected(span.number, a));
    span.shownLen = len;
    Span.advance(span.g, span.ok);
    Store.spanTrial(span.ok);
    if (span.ok && Store.spanBest(span.g.level, span.g.mode, span.g.best)) span.record = true;
    if (span.g.over) { Store.spanPlayed(); spanSure(); }
    Store.save();
    span.phase = 'result';
    beep(span.ok ? SND.ok : SND.no);
    render();
  }
  function spanNext() {
    if (!span || view !== 'span' || sheet || span.phase !== 'result') return;
    if (span.g.over) { span.phase = 'over'; render(); window.scrollTo(0, 0); beep(span.g.best ? SND.win : SND.done); }
    else spanShow();
  }
  /* azalan süre çubuğu; ekran yeniden çizilse de kaldığı yerden devam eder */
  function timeBar() {
    const gone = Math.min(span.total, (performance.now() - span.t0) / 1000);
    return '<div class="memo-bar"><i style="animation-duration:' + span.total + 's;animation-delay:-' + gone.toFixed(2) + 's"></i></div>';
  }
  /* rakam kutuları; marks verilirse her kutu doğru/yanlış boyanır */
  function digitsHtml(str, n, marks) {
    let out = '<div class="digits" style="--n:' + n + '">';
    for (let i = 0; i < n; i++) {
      const ch = str[i];
      out += '<span class="digit' + (ch == null ? (marks ? ' no' : i === str.length ? ' cur' : ' empty') : marks ? (marks[i] ? ' ok' : ' no') : '') + '">' + (ch == null ? '' : ch) + '</span>';
    }
    return out + '</div>';
  }
  function spanView() {
    const g = span.g, list = Span.asks(g.mode), mode = Span.MODES.find((m) => m.id === g.mode), lvl = Span.levelOf(g.level);
    const tag = '<span class="q-tag">Sayı Hafızası · ' + lvl.name + ' · ' + mode.name + '</span>';
    const n = span.phase === 'result' ? span.shownLen : g.len;
    let steps = '';
    for (let k = Span.MIN; k <= Span.MAX; k++) steps += '<i class="' + (k <= g.best ? 'done' : '') + (k === n && span.phase !== 'over' ? ' cur' : '') + '">' + k + '</i>';
    const top = '<header class="quiz-top"><button type="button" class="icon-btn" data-act="quit" aria-label="Çık">' + I.x + '</button>' +
      '<div class="steps" aria-label="Basamak sayısı">' + steps + '</div><span class="chip hearts" aria-label="Kalan can: ' + g.lives + '">' + [0, 1, 2].map((i) => heart(i < g.lives)).join('') + '</span></header>';
    const open = '<div class="page quiz span" style="--area: var(--a-hafiza)">' + top;

    if (span.phase === 'over') {
      const rec = Store.data.span.best[g.level][g.mode];
      return '<div class="page result" style="--area: var(--a-hafiza)"><div class="result-art">' + enes(g.best ? 'sevinc' : 'dusun') + (g.won ? KUPA : '') + '</div>' +
        '<h1>' + (g.won ? Span.MAX + ' basamağı da bildin!' : g.best ? 'Güzel hafıza!' : 'Bu sefer olmadı') + '</h1>' +
        '<div class="score">' + g.best + '<small> basamak</small></div>' +
        '<p class="result-sub">' + lvl.name + ' · ' + mode.name + ' · ' + g.hits + ' doğru, ' + (g.trials - g.hits) + ' yanlış · ' + (span.record ? 'Yeni rekor!' : rec ? 'Rekorun ' + rec + ' basamak' : 'Henüz rekor yok') + '</p>' +
        '<div class="result-actions"><button type="button" class="btn btn-sun" data-act="span-again">Tekrar oyna</button><button type="button" class="btn btn-ghost" data-act="home">Ana sayfa</button></div></div>';
    }
    if (span.phase === 'show') {
      return open + '<div class="span-head">' + tag + '<h1>Sayıya iyi bak!</h1><p>' + n + ' basamak, ' + fmtSec(span.total) + ' saniye</p></div>' +
        '<div class="paper stem">' + digitsHtml(span.number, n) + '</div>' + timeBar() + '</div>';
    }
    if (span.phase === 'type') {
      const ask = list[span.askIdx], full = span.typed.length === n;
      let keys = '';
      for (let d = 1; d <= 9; d++) keys += '<button type="button" class="key" data-act="span-key" data-d="' + d + '">' + d + '</button>';
      return open + '<div class="span-head">' + tag +
        '<h1>' + (ask === 'fwd' ? 'Sayıyı yaz' : 'Sayıyı tersten yaz') + '</h1><p>' + (span.typeTimed ? fmtSec(span.total) + ' saniyen var. ' : 'Acele etme, süre yok. ') + (list.length > 1 ? (span.askIdx + 1) + '. adım: ' : '') +
        (ask === 'fwd' ? 'gördüğün sırayla, soldan sağa' : 'son rakamdan başla, geriye doğru git') + '</p></div>' +
        '<div class="paper stem">' + digitsHtml(span.typed, n) + '</div>' + (span.typeTimed ? timeBar() : '') +
        '<div class="numpad">' + keys + '<button type="button" class="key key-del" data-act="span-del" aria-label="Sil"' + (span.typed ? '' : ' disabled') + '>' + I.del + '</button>' +
        '<button type="button" class="key" data-act="span-key" data-d="0">0</button>' +
        '<button type="button" class="key key-ok" data-act="span-ok"' + (full ? '' : ' disabled') + '>Tamam</button></div></div>';
    }
    // sonuç: sayı ve yazılanlar yan yana
    let rows = '<div class="span-row"><span>Sayı</span>' + digitsHtml(span.number, n) + '</div>';
    list.forEach((a, i) => {
      const want = Span.expected(span.number, a), got = span.entries[i], good = got === want;
      rows += '<div class="span-row"><span>' + (a === 'fwd' ? 'Düzden yazdığın' : 'Tersten yazdığın') + (span.late[i] ? ' (süre bitti)' : '') + '</span>' +
        digitsHtml(got, n, got.split('').map((ch, k) => ch === want[k])) + '</div>';
      if (!good) rows += '<div class="span-row"><span>' + (a === 'fwd' ? 'Doğrusu' : 'Tersten doğrusu') + '</span>' + digitsHtml(want, n) + '</div>';
    });
    const nextInfo = g.over ? (g.won ? 'En uzun sayıyı da bildin.' : 'Canların bitti.')
      : span.ok ? 'Sıradaki sayı ' + g.len + ' basamaklı.' : 'Aynı uzunlukta yeni bir sayı gelecek. Kalan can: ' + g.lives + '.';
    return open + '<div class="paper span-result">' + rows + '</div>' +
      '<div class="fb ' + (span.ok ? 'fb-ok' : 'fb-no') + '" role="status">' + enes(span.ok ? 'sevinc' : 'selam') +
      '<div class="fb-msg"><b>' + (span.ok ? rng.pick(SPAN_PRAISE) : 'Olmadı, bir daha deneyelim.') + '</b>' + nextInfo + '</div>' +
      '<button type="button" class="btn btn-sun" data-act="span-next">' + (g.over ? 'Bitir' : 'Devam') + '</button></div></div>';
  }

  /* ---------- sonuç ---------- */
  function areaBars(items) {
    return '<div class="bars">' + B.AREAS.map((a) => {
      const list = items.filter((it) => B.catById(it.q.type).area === a.id);
      if (!list.length) return '';
      const ok = list.filter((it) => it.chosen === it.q.answer).length;
      return '<div class="bar-row" style="--area: var(--a-' + a.id + ')"><span>' + a.name + '</span><div class="bar"><i style="width:' + pct(ok, list.length) + '%"></i></div><b>' + ok + ' / ' + list.length + ' <small>doğru</small></b></div>';
    }).join('') + '</div>';
  }
  /* sonuç ekranındaki ödüller: yeni yıldız, yeni unvan, yeni rozetler (deneme sınavında gösterilmez) */
  function rewardCard(r) {
    const parts = [];
    if (r.unlocked) parts.push('<span class="kazanc kazanc-bolum">' + I.unlock + 'Yeni bölüm açıldı: <b>' + B.catById(r.unlocked).name + '</b></span>');
    if (r.ustaYeni) parts.push('<span class="kazanc kazanc-usta">' + TAC + 'Usta işareti kazandın: <b>' + B.catById(ses.cat).name + '</b></span>');
    if (r.gained) parts.push('<span class="kazanc">' + star(true) + '+' + r.gained + ' yeni yıldız</span>');
    if (r.bilet) parts.push('<span class="kazanc kazanc-bilet">' + BILET + 'Keşif bileti kazandın! Kilitli bir bölümü bir kez deneyebilirsin.</span>');
    if (r.rankUp) parts.push('<span class="kazanc kazanc-unvan">Yeni unvan: <b>' + r.rankUp + '</b></span>');
    const bs = (r.badges || []).map(Odul.badge).filter(Boolean);
    let html = parts.length ? '<div class="kazanclar">' + parts.join('') + '</div>' : '';
    if (bs.length) html += '<div class="card rozet-yeni"><h2>Yeni rozet' + (bs.length > 1 ? 'ler' : '') + '!</h2><div class="rozetler">' + bs.map((b) => rozetHtml(b, true)).join('') + '</div></div>';
    if (!r.gained && !r.rankUp) {
      const rk = Odul.rankFor(Store.totalStars());
      if (rk.next) html += '<p class="result-sub sonraki">' + rk.next.name + ' unvanına ' + rk.need + ' yıldız kaldı.</p>';
    }
    return html;
  }
  function rozetHtml(b, on) {
    return '<div class="rozet' + (on ? ' on' : '') + '">' + rozetArt(b) + '<b>' + b.name + '</b><small>' + b.how + '</small></div>';
  }
  function resultView() {
    const r = ses.result, exam = ses.mode === 'exam', kar = ses.mode === 'karisik', tel = ses.mode === 'telafi', p = r.ok / r.total;
    const title = p >= 0.9 ? 'Emeğine sağlık!' : p >= 0.7 ? 'Dikkatli çalıştın!' : p >= 0.5 ? 'Güzel çalıştın!' : 'Her deneme öğretir!';
    let sub;
    if (ses.mode === 'practice' && ses.usta) {
      const need = B.ustaNeed(r.total);
      sub = B.catById(ses.cat).name + ' · Usta turu. ' + (r.ok >= need ? (r.ustaYeni ? 'Bu bölümün ustası oldun!' : 'Ustalığını bir kez daha gösterdin.')
        : 'Bunlar bölümün en zor soruları. Usta işareti için ' + r.total + ' sorudan ' + need + ' doğru gerekiyor; açıklamalara bakıp bir daha dene.');
    } else if (ses.mode === 'practice' && ses.kesif) {
      sub = B.catById(ses.cat).name + ' · Keşif turu. Bu bölümün yıldızı, sırası gelip bölüm açılınca kazanılır.';
    } else if (ses.mode === 'practice') {
      const best = catStar(ses.cat), nx = B.nextCat(ses.cat);
      sub = B.catById(ses.cat).name + (r.stars ? '' : ' · Açıklamalara bakıp bir daha dene. Yıldız için ' + r.total + ' sorudan ' + passNeed(r.total) + ' doğru yeterli' +
        (nx && !catOpen(nx.id) ? '; o zaman sıradaki bölüm de açılır' : '')) +
        (r.stars && !r.gained && best ? ' · Bu bölümdeki en iyin ' + best + ' yıldız' + (best < 3 ? '; geçersen yeni yıldız kazanırsın' : '') : '');
    } else if (ses.mode === 'iki') {
      sub = B.ikiById(ses.cat).name + ' · İkinci aşama etkinliği.' + (r.ok < r.total ? ' Yanlışların açıklamasına bak.' : ' Hepsini doğru yaptın.');
    } else if (ses.mode === 'karisik') {
      sub = karisikCumle(ses.items);
    } else if (tel) {
      sub = 'Telafi Turu: denemede yanlış yaptığın türlerden ' + r.total + ' yeni soru çözdün.' + (r.ok < r.total ? ' Yanlışların açıklamasına bak.' : ' Hepsini doğru yaptın.');
    } else if (ses.mode === 'daily') {
      const tk = ses.items.filter((it) => it.tekrar).length;
      sub = 'Günün görevi' + (ses.fixed ? ' (' + B.LEVEL_NAMES[ses.fixed] + ')' : '') + ' tamamlandı.' + (tk ? ' ' + tk + ' tekrar sorusu vardı.' : '') + ' ' + weekText();
    } else {
      sub = (ses.prova ? 'Sınav Provası' : EXAMS[ses.exam].name) + ' · ' + (ses.prova ? 'sana göre seçildi' : ses.fixed ? B.LEVEL_NAMES[ses.fixed] : 'karışık kademe') + ' · ' + r.blank + ' boş · süre ' + fmtTime(r.sec);
    }
    let html = '<div class="page result result-2col"><div class="res-main"><div class="result-art">' + enes(p >= 0.7 ? 'sevinc' : p >= 0.5 ? 'selam' : 'dusun') + (p >= 0.9 ? KUPA : '') + '</div><h1>' + title + '</h1>';
    if (ses.usta) html += '<div class="usta-sonuc' + (r.ok >= B.ustaNeed(r.total) ? ' on' : '') + '">' + TAC + '</div>';
    else if (!exam && !ses.kesif && !kar && !tel) html += '<div class="big-stars">' + [0, 1, 2].map((i) => star(i < r.stars)).join('') + '</div>';
    if (!exam && (r.gained || (r.badges && r.badges.length) || r.rankUp || r.unlocked || r.ustaYeni)) html = CONFETTI + html;
    html += '<div class="score">' + r.ok + '<small> / ' + r.total + ' doğru</small></div><p class="result-sub">' + sub + '</p></div><div class="res-side">';
    if (r.mola) html += molaCard(r.mola);
    const y = Store.yol();
    if (exam && y.yalniz && !y.sinavGunu) html += '<div class="card deneme-sure"><h2>Bugünkü deneme süresi</h2>' + sureCubuk(y) + '</div>';   // günün 30 dakikasından ne kadarı doldu
    if (!exam && !kar && !tel) html += rewardCard(r);   // Karışık Usta ve Telafi Turu: ödül, yıldız, unvan sözü yok
    if (ses.mode !== 'practice' && ses.mode !== 'iki' && !kar && !tel) html += '<div class="card"><h2>Konulara göre</h2>' + areaBars(ses.items) + '</div>';
    html += '<div class="card card-review"><div class="review-head"><h2>Sorulara tekrar bak</h2><p class="qchip-key"><span class="qchip ok">✓</span>doğru <span class="qchip no">✗</span>yanlış <span class="qchip blank">–</span>boş</p></div><div class="qchips">' + ses.items.map((it, i) => {
      const cls = it.chosen == null ? 'blank' : it.chosen === it.q.answer ? 'ok' : 'no';
      return '<button type="button" class="qchip ' + cls + '" data-act="review" data-i="' + i + '" aria-label="Soru ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('') + '</div></div>';
    html += '<div class="result-actions">';
    const sira = ses.kesif ? B.nextToPlay(Store.data.cats, Store.data.eskiAcik) : null, yd = y.sira >= 0 ? y.duraklar[y.sira] : null;
    /* Bugünün yolu: birincil düğme sıradaki durak (ya da günün kapanışı); "Tekrar oyna" ikincil (Karışık Usta'da yok: haftada bir) */
    const tekrarBtn = kar || tel ? '' : '<button type="button" class="btn btn-ghost" data-act="again">' + (exam ? 'Yeni deneme' : 'Tekrar oyna') + '</button>';
    /* Yalnız deneme (2026-12-22 akşam): denemenin ardından Telafi Turu; gün tamamsa sıradaki Usta turu (Store.ustaSira) */
    const us = y.yalniz && y.bitti && !y.sinavGunu ? Store.ustaSira() : null, yeniBolum = ses.mode === 'practice' && r.unlocked;
    if (ses.mode === 'iki') {
      const L = B.IKI, g = y.iki, on = g && !g.bitti && g.oner.length ? B.ikiById(g.oner[0]) : null, nx = on || L[(L.findIndex((c) => c.id === ses.cat) + 1) % L.length];
      /* günün işi sürüyorsa sıradaki öneri doğrudan başlar; gün bu turla bittiyse kapanış; sonrası serbest */
      html += (r.yolBitti ? '<button type="button" class="btn btn-sun" data-act="tamam">Bugünü bitir</button>'
        : on ? '<button type="button" class="btn btn-sun" data-act="iki-start" data-id="' + on.id + '">Sıradaki: ' + on.name + ' · ' + (g.n + 1) + ' / ' + g.hedef + '</button>'
        : '<button type="button" class="btn btn-sun" data-act="iki" data-id="' + nx.id + '">Sıradaki: ' + nx.name + '</button>') + tekrarBtn;
    } else if (y.yalniz && yd && yd.id === 'telafi' && !sira && !yeniBolum) {
      html += '<button type="button" class="btn btn-sun" data-act="telafi">Telafi Turu · ' + yd.n + ' soru</button>' + (exam ? '' : tekrarBtn);
    } else if (us && !sira && !yeniBolum) {
      html += '<button type="button" class="btn btn-sun" data-act="usta-sira">' + TAC + 'Usta turu: ' + ustaSiraAd(us) + '</button>' +
        (r.yolBitti ? '<button type="button" class="btn btn-ghost" data-act="tamam">Bugünü bitir</button>' : tekrarBtn);
    } else if (r.yolBitti) {
      html += '<button type="button" class="btn btn-sun" data-act="tamam">Bugünü bitir</button>' + tekrarBtn;
    } else if (yd && !sira && !(ses.mode === 'practice' && r.unlocked && !(yd.is && yd.is.id === r.unlocked))) {
      html += (yd.secenek ? '<button type="button" class="btn btn-sun" data-act="home">Sıradaki durak: Sen seç</button>'
        : yd.id === 'ek' ? '<button type="button" class="btn btn-sun" data-act="yol" data-key="' + yd.is.key + '">Sıradaki görev: ' + yolKisa(yd.is) + '</button>'
        /* yalnız deneme: süre dolana kadar birincil düğme yeni deneme (aynı kademeyle pencere açılır); bölüm turundan sonra denemeye götürür */
        : y.yalniz && exam ? '<button type="button" class="btn btn-sun" data-act="again">Bir deneme daha</button>'   // kalan süre üstteki "Bugünkü deneme süresi" kartında
        : y.yalniz ? '<button type="button" class="btn btn-sun" data-act="yol" data-key="' + yd.is.key + '">' + (tel ? 'Bir deneme daha' : 'Denemeye git') + ' · ' + kalanDk(y) + ' dk kaldı</button>'
        : '<button type="button" class="btn btn-sun" data-act="yol" data-key="' + yd.is.key + '">Sıradaki durak: ' + yolKisa(yd.is) + '</button>') +
        (y.yalniz && exam ? '' : tekrarBtn);
    } else if (sira) {
      html += '<button type="button" class="btn btn-sun" data-act="go-cat" data-id="' + sira.id + '">Sıradaki bölüm</button>';
    } else if (ses.mode === 'practice' && r.unlocked) {
      html += '<button type="button" class="btn btn-sun" data-act="cat" data-id="' + r.unlocked + '">Yeni bölüm</button><button type="button" class="btn btn-ghost" data-act="again">Tekrar oyna</button>';
    } else if (!kar && !tel) {
      html += '<button type="button" class="btn btn-sun" data-act="again">' + (exam ? 'Yeni deneme' : 'Tekrar oyna') + '</button>';
    }
    return html + '<button type="button" class="btn btn-ghost" data-act="home">Ana sayfa</button></div></div></div>';
  }

  /* Karışık Usta sonucu: kaç doğru ve hangi taçlı türün kuralını yeni soruda yine bulduğu (o türün Usta sorularının hepsi
     doğruysa). Sakin bir cümle; yıldız, taç ve konfeti yok. Tamlayan eki son adın son ünlüsüne göre: "Terazi'nin". */
  function tamlayan(ad) {
    const v = (ad.toLocaleLowerCase('tr').match(/[aeıioöuüâîû]/g) || ['e']).pop(), son = /[aeıioöuüâîû]$/i.test(ad);
    const u = /[aıâ]/.test(v) ? 'ı' : /[eiî]/.test(v) ? 'i' : /[ouû]/.test(v) ? 'u' : 'ü';
    return ad + "'" + (son ? 'n' : '') + u + 'n';
  }
  function karisikCumle(items) {
    const ok = items.filter((it) => it.chosen === it.q.answer).length, tur = [];
    items.forEach((it) => { if (it.q.usta && tur.indexOf(it.q.type) < 0) tur.push(it.q.type); });
    const bulunan = tur.filter((t) => items.every((it) => !(it.q.usta && it.q.type === t) || it.chosen === it.q.answer)).map((t) => B.catById(t).name);
    const liste = bulunan.length > 1 ? bulunan.slice(0, -1).join(', ') + ' ve ' + tamlayan(bulunan[bulunan.length - 1]) : bulunan.length ? tamlayan(bulunan[0]) : '';
    return 'Karışık Usta: ' + items.length + ' sorudan ' + ok + ' doğru. ' +
      (bulunan.length ? liste + ' kuralını bugün yine buldun.' : 'Kurallar karışınca zorlaşır; açıklamalara bakmak bir dahakine yardım eder.');
  }

  /* "Bugünlük tamam" (araştırma raporu Y-03): yolun son durağı bitince sakin kapanış. Engel ya da ceza yok;
     "Biraz daha" bölümlere götürür. Konfeti yok. */
  function tamamView() {
    const y = Store.yol(), d = Store.data.days[U.dayKey()] || {};
    if (y.iki) {
      return '<div class="page tamam"><div class="card tamam-kart">' + enes('selam') +
        '<h1>Bugünlük tamam.</h1><p class="tamam-ozet">Bugün ' + y.iki.yapilan.length + ' etkinlik bitirdin: ' + y.iki.yapilan.map((id) => B.ikiById(id).name).join(', ') + '.</p>' +
        '<p class="tamam-yarin">' + yarinMetni() + '</p>' +
        '<div class="result-actions"><button type="button" class="btn btn-sun" data-act="home">Kapat</button>' +
        '<button type="button" class="btn btn-ghost" data-act="home">Biraz daha oynamak istiyorum</button></div></div></div>';
    }
    if (y.yalniz) {
      const us = y.bitti && !y.sinavGunu ? Store.ustaSira() : null;
      return '<div class="page tamam"><div class="card tamam-kart">' + enes('selam') +
        '<h1>Bugünlük tamam.</h1><p class="tamam-ozet">Bugünkü ' + Math.round(y.hedef / 60) + ' dakikalık deneme süreni doldurdun. ' + bugunDeneme() + (d.tfn ? ' ' + d.tfn + ' Telafi Turu çözdün.' : '') + '</p>' +
        '<p class="tamam-yarin">' + yarinMetni() + '</p>' +
        '<div class="result-actions"><button type="button" class="btn btn-sun" data-act="home">Kapat</button>' +
        (us ? '<button type="button" class="btn btn-ghost" data-act="usta-sira">' + TAC + 'Usta turu: ' + ustaSiraAd(us) + '</button>'
          : '<button type="button" class="btn btn-ghost" data-act="yol" data-key="bolumler::serbest">Biraz daha oynamak istiyorum</button>') + '</div></div></div>';
    }
    const isler = y.duraklar.map((x) => (x.secenek ? secilen(d.y3) : yolKisa(x.is)));
    if (d.ek) isler.push(d.ek + ' ek görev');
    const liste = isler.length > 1 ? isler.slice(0, -1).join(', ') + ' ve ' + isler[isler.length - 1] : isler[0];
    return '<div class="page tamam"><div class="card tamam-kart">' + enes('selam') +
      '<h1>Bugünlük tamam.</h1><p class="tamam-ozet">' + (y.duraklar.length === 1 && !d.ek ? 'Bugünün işini bitirdin: ' : y.duraklar.length === 1 ? 'Bugün bitirdiklerin: ' : (y.duraklar.length === 3 ? 'Üç' : 'İki') + ' durağı da geçtin: ') + liste + '.</p>' +
      '<p class="tamam-yarin">' + yarinMetni() + '</p>' +
      ((d.sure || 0) >= 60 ? '<p class="note">Bugün ' + Math.round(d.sure / 60) + ' dakika çalıştın.</p>' : '') +
      '<div class="result-actions"><button type="button" class="btn btn-sun" data-act="home">Kapat</button>' +
      '<button type="button" class="btn btn-ghost" data-act="yol" data-key="bolumler::serbest">Biraz daha oynamak istiyorum</button></div></div></div>';
  }

  /* ---------- veli paneli ---------- */
  /* ---------- seviye tespiti (Bilsem.Seviye) ---------- */
  const CONF = { az: 'az veri, tahmini', orta: 'orta güven', iyi: 'güvenilir' };
  const fmtLvl = (t) => String(t.toFixed(1)).replace('.', ',');
  function lvlTag(e) {
    if (!e) return '<span class="lvl-tag none">—</span>';
    return '<span class="lvl-tag l' + e.level + (e.conf === 'az' ? ' soft' : '') + '" title="' + CONF[e.conf] + '">' + B.Seviye.adi(e) + ' <small>' + fmtLvl(e.theta) + '</small></span>';
  }
  /* 1 ile 3.9 arasındaki seviyeyi çubukta gösterir; çizgiler kademe sınırlarıdır. Usta seviyesi (4 ve üstü) çubuğu doldurur. */
  function lvlBar(e) {
    const w = e ? Math.min(100, Math.round(((e.theta - 1) / (B.Seviye.ZOR_MAX - 1)) * 100)) : 0;
    return '<span class="lvl-bar" aria-hidden="true">' + (e ? '<i style="width:' + Math.max(3, w) + '%"></i>' : '') + '</span>';
  }
  function levelCard(rows) {
    const who = esc(user && user.name ? user.name : 'Çocuğun');
    const L = Store.levels();
    if (!L.all) {
      return '<div class="card"><h2>Seviye tespiti</h2><p class="note">Seviye, her konuda verilen cevapların doğruluğundan ve süresinden hesaplanır. Henüz yeterli cevap yok; bir konuda en az 3 soru çözülünce burada görünür.</p></div>';
    }
    const areas = (B.AREAS || []).map((a) => {
      const e = L.areas[a.id];
      return '<div class="lvl-row" style="--area: var(--a-' + a.id + ')"><span class="lvl-name">' + a.formal + '</span>' + lvlBar(e) + (e ? lvlTag(e) : '<span class="lvl-tag none">veri yok</span>') + '</div>';
    }).join('');
    const est = rows.filter((r) => r.e && r.e.n >= 3);
    const slow = est.filter((r) => r.e.speed === 'yavas' && r.e.acc != null && r.e.acc >= 0.6);
    const rush = est.filter((r) => r.e.rush);
    const notes = [];
    if (rush.length) notes.push('<p class="note"><b>Acele ediyor olabilir:</b> ' + rush.map((r) => r.c.name).join(', ') + '. Son cevaplarda birkaç saniyede verilen yanlışlar var; soruyu sonuna kadar okumasını hatırlatın.</p>');
    if (slow.length) notes.push('<p class="note"><b>Doğru ama yavaş:</b> ' + slow.map((r) => r.c.name + ' (' + r.e.sec + ' sn)').join(', ') + '. Sınavda soru başına süre sınırlı; bu konularda aynı kademede biraz daha pratik hız kazandırır.</p>');
    return '<div class="card"><h2>' + who + ' şu an hangi seviyede?</h2>' +
      '<div class="lvl-all"><b>' + B.Seviye.adi(L.all) + '</b><span>genel seviye · ' + fmtLvl(L.all.theta) + ' · ' + L.all.n + ' cevaba göre, ' + CONF[L.all.conf] + '</span></div>' +
      '<div class="lvl-rows">' + areas + '</div>' + notes.join('') +
      '<p class="note">Nasıl hesaplanır: her konuda son 40 cevaba bakılır; hangi kademede çözüldüğü, doğru olup olmadığı ve ne kadar sürdüğü birlikte değerlendirilir. Bir kademedeki soruların yaklaşık %70\'ini doğru yapıyorsa o kademededir. Hızlı doğru cevaplar seviyeyi daha çok yükseltir; uzun süren doğrular da sayılır ama biraz daha az. Son cevaplar daha ağır basar. Az veride tahmin temkinlidir, birkaç cevapla birden değişmez. Ölçek: 1 Kolay, 2 Orta, 3 Zor, 4 Usta. Usta turu cevapları 4. kademe sayılır; Usta seviyesine yalnız Usta turlarıyla ulaşılır ve Usta turunda zorlanmak seviyeyi düşürmez. Üç türde usta işareti olunca haftada en çok bir kez Karışık Usta önerilir: taçlı türlerden dört Usta sorusu ve en zayıf türden bir Zor soru karışık sırayla gelir; kuralın kalıcı olup olmadığını yoklar, yıldız ya da taç vermez.' + (U.YALNIZ_DENEME !== false ? '' : ' Günün Görevi soruların kademesini bu seviyeye göre seçer.') + '</p></div>';
  }

  /* Veliye "doğru kullanım" kartı (önerisi 10) ve bu cihazdaki planlı tekrar durumu */
  function usageCard() {
    const dk = Math.floor(Store.todayTime() / 60), pend = Store.pendingReviews().sort((a, b) => a.due.localeCompare(b.due));
    const fmtD = (k) => k.split('-').reverse().slice(0, 2).join('.');
    const yd = U.YALNIZ_DENEME !== false, dd = Math.floor(Store.denemeSure() / 60);   // yalnız deneme (2026-12-22): günün işi 30 dakika deneme
    return '<div class="card kullanim"><h2>Doğru kullanım</h2><ul class="kullanim-list">' +
      (U.IKI_PROGRAM === true ? '<li><b>Günün işi: ' + U.IKI_GUN_N + ' ikinci aşama etkinliği.</b> Uygulama ikinci aşama ekranıyla açılır; sıradaki etkinliği kendisi önerir (her gün biri dinleme etkinliği). Aynı etkinlik günde bir kez sayılır. Birinci aşamanın bölümleri ve Usta turları günün işi bitince açılır; deneme her zaman açıktır ve isteğe bağlıdır. Aşağıdaki günlük deneme ve Telafi Turu kuralları bu programda uygulanmaz.</li>' : '') +
      (yd ? '<li><b>Her gün ' + U.GUN_DK + ' dakika deneme.</b> Günün tek işi deneme sınavıdır; Günün Görevi ve ek görevler gösterilmez. Süre yalnız denemede soru çözerken işler (uygulama arka plandayken saymaz). Bir deneme ' + U.GUN_DK + ' dakikayı doldurmazsa uygulama günü kapatmaz, "Bir deneme daha" der. Uygulama ' + MOLA_DK + ' dakikada kısa mola önerir.</li>' +
        '<li><b>Her denemeden sonra Telafi Turu:</b> denemede yanlış ya da boş kalan her soru için aynı türden, aynı kademeden yeni bir soru gelir (en çok ' + U.TELAFI_MAX + ' soru, tür başına ' + U.TELAFI_TUR + '). Cevap hemen görünür, ipucu ve açıklama açıktır; süresi deneme süresine sayılmaz. Telafi Turu bitmeden gün kapanmaz.</li>' +
        '<li><b>Sonra Usta turları, sırayla:</b> günün denemesi ve Telafi Turu bitince Usta turları bölüm sırasıyla tek tek önerilir (Usta\'sı olan ' + B.USTA.length + ' bölüm); liste bitince baştan başlar. Bölümler de o zaman açılır.</li>'
        : '<li><b>Günde ' + U.GUN_DK + ' dakika, haftada 4-5 gün.</b> Bugünün yolu erken biterse uygulama günü kapatmaz; süre dolana kadar sıradaki işi ek görev olarak verir. Süre yalnız soru çözerken işler (uygulama arka plandayken saymaz). Daha uzun ve yoğun çalışma ek kazanç getirmez, isteksizlik yapabilir. Uygulama ' + MOLA_DK + ' dakikada kısa mola önerir.</li>') +
      '<li><b>Amaç soru biçimlerini tanımak ve sınavda rahat olmak.</b> MEB\'e göre hazırlıkla zekâ artmaz ve BİLSEM seçmesi bir sınav değil, bir değerlendirmedir.</li>' +
      '<li><b>Sonuca değil çabaya övgü:</b> "Ne kadar dikkatli baktın" deyin. Yıldızları ekran süresi ya da oyuncak gibi ödüllere bağlamayın.</li>' +
      '<li><b>Sınava kadar her gün deneme:</b> kademe ve soru sayısı (' + EXAMS.map((e) => e.n).join('/') + ') seçilir; ' + (yd ? 'günün ilk denemesinde önerilen ' : 'önerilen ') + EXAMS[TAM].n + ' soru, soru başına 60 saniye. Sınav günü deneme ' + (yd ? 'zorunlu değil' : 'yok') + '. İncelemeyi birlikte yapın.</li>' +
      '<li><b>Kaygı işaretlerinde ara verin:</b> ağlama, oynamaktan kaçınma, uyku sorunu görürseniz birkaç gün bırakın.</li>' +
      (yd ? '<li>Deneme bitince "Sorulara tekrar bak" bölümünden yanlışlara birlikte bakın. Günün Görevi\'yle gelen 1-3-7 günlük tekrar soruları bu programda sorulmaz; yerini Telafi Turu alır.</li></ul>'
        : '<li>Yanlış yapılan türler 1, 3 ve 7 gün sonra Günün Görevi\'nde tekrar sorusu olarak gelir. Doğru yapılan türe de 7 gün sonra, o da doğruysa 14 gün sonra yeni bir soruyla dönülür ("Hatırlayalım", günde en çok bir soru). İlk kez çıkan türde önce çözümlü bir örnek gösterilir.</li></ul>') +
      (yd ? '<div class="set-row"><span>Bugünkü deneme süresi</span><b>' + dd + ' / ' + U.GUN_DK + ' dk</b></div>' : '') +
      '<div class="set-row"><span>Bugünkü çalışma süresi</span><b>' + dk + ' dk</b></div>' +
      (yd ? '' : '<div class="set-row"><span>Tekrar bekleyen türler</span><b>' + (pend.length ? pend.map((x) => B.catById(x.id).name + ' (' + fmtD(x.due) + ')').join(', ') : 'yok') + '</b></div>') + '</div>';
  }
  /* Veli paneli: son üç sürümün veli maddeleri; tam liste pencerede. */
  function surumKart() {
    if (!SURUM) return '';
    return '<div class="card surum-kart"><h2>Sürüm notları <small>şu an Sürüm ' + SURUM.son().no + '</small></h2>' +
      SURUM.NOTLAR.slice(0, 3).map((n) => '<div class="surum-veli"><h3><span class="surum-no">' + n.no + '</span>' + esc(n.baslik) + '<small>' + n.tarih.split('-').reverse().join('.') + '</small></h3>' +
        '<ul>' + n.veli.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul></div>').join('') +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="surumler">Bütün sürüm notları</button></div>';
  }
  function parentView() {
    const rows = B.CATS.map((c) => ({ c: c, s: Store.cat(c.id), e: Store.level(c.id) }));
    const seen = rows.reduce((a, r) => a + r.s.seen, 0), ok = rows.reduce((a, r) => a + r.s.ok, 0), ms = rows.reduce((a, r) => a + r.s.ms, 0);
    const set = Store.data.settings;
    const yeter = (r) => B.Analiz.yeterli(r.s);   // en az 8 cevap ve 2 ayrı gün (js/analiz.js)
    const weak = rows.filter((r) => yeter(r) && r.s.ok / r.s.seen < 0.7).sort((a, b) => a.s.ok / a.s.seen - b.s.ok / b.s.seen).slice(0, 3);
    const strong = rows.filter((r) => yeter(r) && r.s.ok / r.s.seen >= 0.9);

    const keys = [];
    for (let i = 6; i >= 0; i--) keys.push(U.addDays(U.dayKey(), -i));
    const vals = keys.map((k) => (Store.data.days[k] ? Store.data.days[k].n : 0));
    const max = Math.max(10, Math.max.apply(null, vals));
    const week = '<div class="week">' + keys.map((k, i) => {
      const p = k.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]);
      return '<div class="week-day"><b>' + vals[i] + '</b><i class="' + (vals[i] ? '' : 'zero') + '" style="height:' + Math.round((vals[i] / max) * 100) + '%"></i><span>' + DAYS[d.getDay()] + '</span></div>';
    }).join('') + '</div>';

    let advice;
    if (seen < 20) advice = '<p class="note">Öneri çıkarmak için henüz yeterli soru çözülmedi. Birkaç gün ' + (U.YALNIZ_DENEME !== false ? 'deneme çözüldükten' : 'Günün Görevi oynandıktan') + ' sonra burada güçlü ve zayıf konular görünür.</p>';
    else {
      advice = (weak.length
        ? '<p class="note"><b>Önce bunlara çalışın:</b> ' + weak.map((r) => r.c.name + ' (%' + pct(r.s.ok, r.s.seen) + ')').join(', ') + '. Bu konuları Kolay seviyeden başlatıp ipucunu birlikte okuyun.</p>'
        : '<p class="note">Belirgin bir zayıf konu görünmüyor. Orta ve Zor seviyelerle devam edebilirsiniz.</p>') +
        (strong.length ? '<p class="note"><b>Güçlü olduğu konular:</b> ' + strong.map((r) => r.c.name).join(', ') + '.</p>' : '');
    }

    const table = '<div class="table-wrap"><table><thead><tr><th>Konu</th><th>Seviye</th><th class="num">Çözülen</th><th class="num">Doğru</th><th class="num">Ort. süre</th><th>Son cevaplar</th><th class="num">Yıldız</th></tr></thead><tbody>' +
      rows.map((r) => {
        const s = r.s, acc = s.seen ? pct(s.ok, s.seen) : null;
        return '<tr style="--area: var(--a-' + r.c.area + ')"><td><span class="dot"></span>' + r.c.name + '</td><td>' + lvlTag(r.e) + '</td><td class="num">' + s.seen + '</td>' +
          '<td class="num">' + (acc == null ? '—' : '<span class="pill ' + (yeter(r) && acc < 70 ? 'weak' : yeter(r) && acc >= 90 ? 'strong' : '') + '">%' + acc + '</span>') + '</td>' +
          '<td class="num">' + (s.seen ? Math.round(s.ms / s.seen / 1000) + ' sn' : '—') + '</td>' +
          '<td><span class="dots">' + s.recent.slice(-10).map((v) => '<i class="' + (v ? '' : 'x') + '"></i>').join('') + '</span></td>' +
          '<td class="num"><span class="tbl-star">' + star((s.yz || 0) > 0) + (s.yz || 0) + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';

    const exams = Store.data.exams.slice(-8).reverse();
    const seg = (key, opts, val) => '<span class="seg">' + opts.map((o) =>
      '<button type="button" class="' + (o[0] === val ? 'on' : '') + '" data-act="set" data-key="' + key + '" data-val="' + o[0] + '" aria-pressed="' + (o[0] === val) + '">' + o[1] + '</button>').join('') + '</span>';

    return '<div class="page parent">' +
      '<header class="parent-top"><button type="button" class="icon-btn" data-act="home" aria-label="Ana sayfaya dön">' + I.back + '</button><h1>Veli paneli</h1></header>' +
      B.Analiz.haftaHtml(B.Analiz.hafta(Store.data, U.dayKey())) +
      B.Analiz.ustaHtml(B.Analiz.usta(Store.data, U.dayKey()), TAC) +
      '<div class="tiles"><div class="tile"><b>' + seen + '</b><span>çözülen soru</span></div>' +
      '<div class="tile"><b>' + (seen ? '%' + pct(ok, seen) : '—') + '</b><span>doğru cevap oranı</span></div>' +
      '<div class="tile"><b>' + Math.round(ms / 60000) + ' dk</b><span>soru başında geçen süre</span></div>' +
      '<div class="tile"><b>' + Store.weekCount() + ' / ' + U.HAFTA_HEDEF + '</b><span>bu hafta çalışılan gün</span></div></div>' +
      '<button type="button" class="card an-open" data-act="analiz"><span><b>Grafik analizi ve ' + esc(user && user.name ? user.name : 'çocuğun') + ' haritası</b><small>Soru türlerine göre doğruluk ve süre, güçlü ve zayıf türler, sıradaki çalışma önerisi</small></span>' + I.back + '</button>' +
      usageCard() +
      levelCard(rows) +
      ikiVeliKart() +
      '<div class="card"><h2>Son 7 gün: çözülen soru sayısı</h2>' + week + '</div>' +
      '<div class="card"><h2>Öneriler</h2>' + advice + '</div>' +
      '<div class="card"><h2>Konulara göre durum</h2>' + table + '</div>' +
      '<div class="card"><h2>Deneme sınavları</h2>' + (exams.length
        ? '<div class="table-wrap"><table><thead><tr><th>Tarih</th><th class="num">Soru</th><th class="num">Doğru</th><th class="num">Boş</th><th class="num">Süre</th></tr></thead><tbody>' +
          exams.map((e) => '<tr><td>' + e.date.split('-').reverse().join('.') + '</td><td class="num">' + e.n + '</td><td class="num">' + e.ok + ' (%' + pct(e.ok, e.n) + ')</td><td class="num">' + e.blank + '</td><td class="num">' + fmtTime(e.sec) + '</td></tr>').join('') +
          '</tbody></table></div>'
        : '<p class="note">Henüz deneme sınavı çözülmedi.</p>') + provaNotu() + '</div>' +
      '<div class="card"><h2>Sayı Hafızası</h2>' +
      '<div class="table-wrap"><table><thead><tr><th>Düzey</th>' + Span.MODES.map((m) => '<th class="num">' + m.short + '</th>').join('') + '</tr></thead><tbody>' +
      Span.LEVELS.map((l) => '<tr><td>' + l.name + '</td>' + Span.MODES.map((m) => { const v = Store.data.span.best[l.id][m.id]; return '<td class="num">' + (v ? v + ' basamak' : '—') + '</td>'; }).join('') + '</tr>').join('') +
      '</tbody></table></div><p class="note">En uzun doğru yazılan sayı. Süre: Kolay basamak sayısının iki katı, Orta basamak sayısı, Zor basamak sayısının üçte ikisi kadar saniye.</p>' +
      '<div class="set-row"><span>Oynanan oyun</span><b>' + Store.data.span.plays + '</b></div></div>' +
      surumKart() +
      '<div class="card"><h2>Ayarlar</h2>' +
      '<div class="set-row"><span>Ses efektleri</span>' + seg('sound', [[true, 'Açık'], [false, 'Kapalı']], set.sound) + '</div>' +
      '<div class="set-row"><span>Sayı Hafızası\'nda yazarken süre</span>' + seg('spanTypeTimed', [[true, 'Süreli'], [false, 'Süresiz']], set.spanTypeTimed !== false) + '</div>' +
      '<div class="set-row"><span>' + (U.YALNIZ_DENEME !== false ? 'Bölüm turlarında soru sayısı' : 'Alıştırma ve Günün Görevi\'nde soru sayısı') + '</span>' + seg('qn', B.ROUND_CHOICES.map((v) => [v, String(v)]), set.qn) + '</div>' +
      '<div class="set-row"><span>Günlük yönlendirme <small class="set-not">' + (U.IKI_PROGRAM === true ? 'birinci aşama bölümleri, günün ' + U.IKI_GUN_N + ' ikinci aşama etkinliği bitince açılır' : U.YALNIZ_DENEME !== false ? 'Usta turları ve bölümler, günün ' + U.GUN_DK + ' dakika denemesi ve Telafi Turu bitince açılır' : 'bölümlerden önce Günün Görevi; deneme günü Günün Görevi yerine tam deneme') + '</small></span>' + seg('yonlendir', [[true, 'Açık'], [false, 'Kapalı']], set.yonlendir !== false) + '</div>' +
      '<div class="set-row"><label for="sinav-gunu">Sınav günü <small class="set-not" data-sinav-not>' + sinavNotu() + '</small></label>' +
        '<span class="sinav-gir"><input type="date" id="sinav-gunu" class="pin-input login-input sinav-input" data-sinav value="' + (set.sinav || '') + '" min="' + U.dayKey() + '">' +
        (set.sinav ? '<button type="button" class="btn btn-ghost btn-sm" data-act="sinav-sil">Sil</button>' : '') + '</span></div>' +
      '<div class="set-row"><span>Bütün ilerlemeyi sil</span><button type="button" class="btn btn-ghost btn-sm" data-act="reset-ask">Sıfırla</button></div>' +
      '</div>' +
      '<div class="card"><h2>Sınav hakkında</h2>' +
      '<p class="note">BİLSEM genel zihinsel yetenek ön değerlendirmesi tablet üzerinde yapılır. Soru sayısı ve süre resmî olarak açıklanmıyor; buradaki denemeler bir tahmindir. Sınava kadar her gün bir deneme çözülür; önerilen ' + EXAMS[TAM].n + ' soruluk tam deneme.</p>' +
      '<p class="note">Buradaki sorular çıkmış sınav sorusu değildir. Aynı beceri alanlarında her seferinde yeniden üretilen alıştırmalardır; bu yüzden ezberlenemez.</p>' +
      '<p class="note">İlerleme hesabında saklanır; hangi cihazla girersen aynı ilerlemeyi görürsün.</p></div></div>';
  }

  /* Analiz ekranı (js/analiz.js): veli panelinin içinden açılır */
  function analizView() {
    return '<div class="page parent analiz">' +
      '<header class="parent-top"><button type="button" class="icon-btn" data-act="parent-back" aria-label="Veli paneline dön">' + I.back + '</button><h1>Grafik analizi</h1></header>' +
      B.Analiz.html(Store.data.cats, { name: user && user.name ? user.name : 'Çocuğun', est: (id) => Store.level(id) }) + '</div>';
  }

  /* n soruluk turda 1 yıldız (ve sıradaki bölüm) için gereken en az doğru sayısı */
  function passNeed(n) { return starNeed(n, 1); }
  function starNeed(n, s) { for (let k = 0; k <= n; k++) if (U.starsFor(k, n) >= s) return k; return n; }
  /* Turdaki kademe dağılımı: "1 kolay, 2 orta, 2 zor" */
  function mixText(id) {
    const sp = practiceSpecs(id, Store.data.settings.qn);
    return B.LEVELS.map((lv) => sp.filter((x) => x.level === lv).length + ' ' + B.LEVEL_NAMES[lv].toLocaleLowerCase('tr')).join(', ');
  }
  /* Uyarlanır turun açıklaması: dağılım kaydıysa çocuğa nedenini söyler */
  function mixNote(id) {
    const m = B.mixFor(catRecent(id));
    if (m === 'kolay') return '<p class="note">Son cevaplarına göre bu turda biraz daha çok kolay soru var. Kuralı oturtunca zor sorular artar.</p>';
    if (m === 'zor') return '<p class="note">Bu türde çok iyisin! Bu turda daha çok zor soru var.</p>';
    return '';
  }
  function dilimNote(id) {
    const n = Store.data.settings.qn, nx = B.nextCat(id), a = passNeed(n), b = starNeed(n, 2);
    return '<p class="note dilim"><b>' + a + ' doğru</b>: 1 yıldız' + (nx ? ' ve sıradaki bölüm (' + nx.name + ') açılır' : '') +
      (b > a ? ', <b>' + b + ' doğru</b>: 2 yıldız' : '') + ', <b>hepsi doğru</b>: 3 yıldız.</p>';
  }

  /* ---------- pencereler ---------- */
  function sheetView() {
    if (!sheet) return '';
    let body = '', wide = false;
    if (sheet.kind === 'cat') {
      const c = B.catById(sheet.id), yz = catStar(c.id), n = Store.data.settings.qn;
      body = '<div class="sheet-head"><span class="cat-ico">' + icon(c.id) + '</span><div><h2>' + c.name + '</h2><p>' + c.desc + '</p></div>' + closeBtn + '</div>' +
        '<p class="tip"><b>İpucu:</b> ' + c.tip + '</p><div class="levels">' +
        '<button type="button" class="level rec" data-act="start" data-id="' + c.id + '"><span>' + (yz ? 'Tekrar oyna' : 'Başla') +
        '<small>' + n + ' soru: ' + mixText(c.id) + '</small></span>' + starsRow(yz) + '</button>' +
        (ustaVar(c.id) ? '<button type="button" class="level usta-btn" data-act="usta" data-id="' + c.id + '">' + TAC + '<span>Usta turu<small>' + n + ' çok zor soru. ' +
          (ustaCozuldu(c.id) ? 'Bu turu çözdün, istersen bir daha dene.' : ustaOldu(c.id) ? 'Son denemen yarım kaldı. Çözmek için ' + B.ustaNeed(n) + ' doğru gerekiyor.' : B.ustaNeed(n) + ' doğruyla usta işareti kazanırsın. Yıldızların değişmez.') + '</small></span></button>' : '') +
        (c.id === 'span' ? '<button type="button" class="level yaz-btn" data-act="span-pick"><span>Yazarak oyna<small>Sayıyı klavyeyle yaz, basamak rekorunu büyüt.' + (/^Rekor/.test(spanRecords()) ? ' ' + spanRecords() + '.' : '') + '</small></span></button>' : '') +
        '</div>' + dilimNote(c.id) + mixNote(c.id);
    } else if (sheet.kind === 'once' && Store.gunIsi() === 'iki') {
      const c = B.catById(sheet.id), g = Store.ikiGun(), on = B.ikiById(g.oner[0]);
      body = '<div class="sheet-head"><span class="cat-ico">' + (c ? icon(c.id) : TAC) + '</span><div><h2>' + (c ? c.name : 'Karışık Usta') + '</h2><p>Önce bugünün etkinlikleri.</p></div>' + closeBtn + '</div>' +
        '<p class="tip">Her gün ilk iş ' + g.hedef + ' ikinci aşama etkinliği. Bugün ' + (g.hedef - g.n) + ' etkinlik kaldı. Bitince bu bölümler açılır.</p>' +
        '<div class="levels"><button type="button" class="level rec" data-act="iki-start" data-id="' + on.id + '"><span>Sıradaki: ' + on.name + '<small>' + (g.n + 1) + ' / ' + g.hedef + '</small></span></button></div>';
    } else if (sheet.kind === 'once') {
      const c = B.catById(sheet.id), gi = Store.gunIsi(), tf = gi === 'telafi', dn = gi === 'deneme' || tf, yy = Store.yol();   // c yoksa Karışık Usta
      body = '<div class="sheet-head"><span class="cat-ico">' + (c ? icon(c.id) : TAC) + '</span><div><h2>' + (c ? c.name : 'Karışık Usta') + '</h2><p>' + (tf ? 'Önce Telafi Turu.' : dn && yy.yalniz ? 'Önce bugünün denemesi.' : dn ? 'Bugün deneme günü.' : 'Önce Günün Görevi.') + '</p></div>' + closeBtn + '</div>' +
        '<p class="tip">' + (tf ? 'Son denemede yanlış yaptığın türlerden ' + Store.telafiBekleyen().length + ' yeni soru seni bekliyor. Deneme ve Telafi Turu bitince Usta turları ve bölümler açılır.'
          : dn && yy.yalniz ? 'Her gün ' + Math.round(yy.hedef / 60) + ' dakika deneme çözüyoruz. Bugün ' + kalanDk(yy) + ' dakika kaldı. Süre dolunca Usta turları ve bölümler açılır.'
          : dn ? denemeSiklik() + ' deneme var. Kademeyi ve soru sayısını sen seçersin. Denemeyi bitirince bölümler açılır.'
          : 'Her gün ilk iş Günün Görevi: ' + Store.data.settings.qn + ' karışık soru. Bitirince bölümler açılır.') + '</p>' +
        '<div class="levels"><button type="button" class="level rec" data-act="' + (tf ? 'telafi' : dn ? 'exam-pick' : 'daily') + '"><span>' + (tf ? 'Telafi Turu\'na başla' : dn ? 'Denemeye git' : 'Günün Görevi\'ni başlat') +
        '<small>' + (tf ? 'Cevabı hemen görürsün, ipucu var' : dn && yy.yalniz ? 'Kademeyi ve soru sayısını sen seç' : dn ? 'Bugünün tek işi' : 'Yaklaşık ' + Store.data.settings.qn + ' dakika') + '</small></span></button></div>';
    } else if (sheet.kind === 'kilit') {
      const c = B.catById(sheet.id), p = B.prevCat(c.id), n = Store.data.settings.qn, t = B.nextToPlay(Store.data.cats, Store.data.eskiAcik);
      body = '<div class="sheet-head"><span class="cat-ico kilitli-ico">' + icon(c.id) + '<span class="kilit-ico">' + I.lock + '</span></span><div><h2>' + c.name + '</h2><p>Bu bölüm henüz kilitli.</p></div>' + closeBtn + '</div>' +
        (catOpen(p.id) || !t
          ? '<p class="tip">Açmak için önce <b>' + p.name + '</b> bölümünde ' + n + ' sorudan en az <b>' + passNeed(n) + '</b> tanesini doğru yap.</p>' +
            '<div class="levels"><button type="button" class="level rec" data-act="go-cat" data-id="' + p.id + '"><span>' + p.name + '<small>Önceki bölüme git</small></span></button></div>'
          : '<p class="tip">Bölümler sırayla açılır; bu ' + B.catNo(c.id) + '. bölüm. Şimdi sırada <b>' + t.name + '</b> (' + B.catNo(t.id) + '. bölüm) var. ' +
            'Her bölümde ' + n + ' sorudan en az <b>' + passNeed(n) + '</b> tanesini doğru yapınca bir sonraki bölüm açılır.</p>' +
            '<div class="levels"><button type="button" class="level rec" data-act="go-cat" data-id="' + t.id + '"><span>' + t.name + '<small>Sıradaki bölüme git</small></span></button></div>');
      const bv = Store.biletVar();
      body += bv ? '<div class="levels"><button type="button" class="level bilet-btn" data-act="kesif" data-id="' + c.id + '">' + BILET + '<span>Keşif biletiyle bir kez dene<small>' + bv + ' biletin var. Keşif turu yıldız vermez, bölüm sırası değişmez.</small></span></button></div>'
        : '<p class="note">Her 3 bölümü geçince bir keşif bileti kazanırsın; biletle kilitli bir bölümü bir kez deneyebilirsin.</p>';
    } else if (sheet.kind === 'daily') {
      body = '<div class="sheet-head"><span class="cat-ico">' + I.rocket + '</span><div><h2>Günün Görevi</h2><p>Her konudan karışık ' + Store.data.settings.qn + ' soru. Hangi kademede olsun?</p></div>' + closeBtn + '</div><div class="levels">' +
        '<button type="button" class="level rec" data-act="daily-go" data-level="0"><span>Bana uygun<small>Her konuda kendi kademen</small></span></button>' +
        B.LEVELS.map((lv) => '<button type="button" class="level" data-act="daily-go" data-level="' + lv + '"><span>' + B.LEVEL_NAMES[lv] + '</span></button>').join('') + '</div>';
    } else if (sheet.kind === 'exam') {
      /* 2026-12-20: deneme sınırı yok, sayfa her zaman açık. 2026-12-21 (Sinan): günün denemesinde de kademe
         (Karışık/Kolay/Orta/Zor) ve soru sayısı seçilir; bugün bitirilen herhangi bir deneme günün denemesini kapatır. */
      /* 2026-12-22 (yalnız deneme): günün işi 30 dakika deneme. Kalan süre başta yazar; önerilen uzunluk kalan süreye göre
         (soru başına ortalama yarım dakika sayılır: 10 dakikaya kadar 20, 20 dakikaya kadar 40, daha çoksa 60 soru). */
      const dn = Store.gunDenemesiBekliyor(), lv = sheet.level || 0, yy = Store.yol(), kdk = yy.yalniz && dn ? kalanDk(yy) : 0;
      /* Sınava bir hafta ya da daha az varken (ya da tarih girilmemişken) önerilen Sınav Provası'dır */
      const G = Store.sinavKalan(), provaOner = dn && (G == null || (G > 0 && G <= 7));
      const oner = !dn || provaOner ? -1 : !yy.yalniz ? TAM : Math.max(0, EXAMS.findIndex((e) => e.n / 2 >= kdk));
      body = '<div class="sheet-head"><div><h2>' + (dn ? 'Bugünün denemesi' : 'Deneme Sınavı') + '</h2><p>' + (kdk ? 'Bugün ' + kdk + ' dakika daha deneme çözeceksin. ' : '') + 'Sınav Provası\'nı çöz ya da kademeyi ve soru sayısını kendin seç.</p></div>' + closeBtn + '</div>' +
        '<div class="levels"><button type="button" class="level' + (provaOner ? ' rec' : '') + '" data-act="prova"><span>Sınav Provası · ' + U.PROVA_N + ' soru<small>Sana göre seçildi · en fazla ' + U.PROVA_N + ' dakika</small></span></button></div>' +
        '<div class="set-row"><span>Kademe</span><span class="seg">' + [0].concat(B.LEVELS).map((l) =>
          '<button type="button" class="' + (l === lv ? 'on' : '') + '" data-act="exam-level" data-level="' + l + '" aria-pressed="' + (l === lv) + '">' + (l ? B.LEVEL_NAMES[l] : 'Karışık') + '</button>').join('') + '</span></div>' +
        '<p class="tip">' + (lv ? 'Bütün sorular <b>' + B.LEVEL_NAMES[lv] + '</b> kademesinden gelir.' : '<b>Karışık:</b> sorular kolaydan zora doğru sıralanır.') + '</p><div class="levels">' +
        EXAMS.map((e, i) => '<button type="button" class="level' + (i === oner ? ' rec' : '') + '" data-act="exam" data-i="' + i + '"><span>' + e.n + ' soru<small>' + e.name + ' · en fazla ' + e.n + ' dakika</small></span></button>').join('') +
        '</div><p class="note">Her sorunun 60 saniyesi var. Süre bitince sıradaki soruya geçilir; geri dönülmez. Boş kalan soru yanlış sayılır. Doğru cevaplar sınav bitince gösterilir. İstediğin kadar deneme çözebilirsin.</p>';
    } else if (sheet.kind === 'span') {
      const set = Store.data.settings, st = set.spanStart, lv = Span.levelOf(set.spanLevel), rec = Store.data.span.best[lv.id], sec = fmtSec(Span.seconds(st, lv.id)), timed = set.spanTypeTimed !== false;
      body = '<div class="sheet-head"><span class="cat-ico">' + I.span + '</span><div><h2>Sayı Hafızası</h2><p>Sayı bir süre görünür ve kapanır. Sonra süre bitmeden klavyeyle yazarsın.</p></div>' + closeBtn + '</div>' +
        '<div class="set-row"><span>Düzey</span><span class="seg">' + Span.LEVELS.map((l) =>
          '<button type="button" class="' + (l.id === lv.id ? 'on' : '') + '" data-act="span-level" data-level="' + l.id + '" aria-pressed="' + (l.id === lv.id) + '">' + l.name + '</button>').join('') + '</span></div>' +
        '<div class="set-row"><span>İlk sayı kaç basamaklı olsun?</span><span class="stepper">' +
        '<button type="button" class="icon-btn" data-act="span-len" data-d="-1" aria-label="Azalt"' + (st <= Span.MIN ? ' disabled' : '') + '>−</button><b>' + st + '</b>' +
        '<button type="button" class="icon-btn" data-act="span-len" data-d="1" aria-label="Artır"' + (st >= Span.MAX ? ' disabled' : '') + '>+</button></span></div>' +
                '<p class="tip"><b>' + lv.name + ':</b> ' + lv.text + ' ' + st + ' basamaklı sayı ' + sec + ' saniye görünür; ' +
        (timed ? 'her yazım için de ' + sec + ' saniye verilir.' : 'yazarken süre yoktur, istediğin kadar düşünebilirsin.') + '</p>' +
        '<div class="levels">' + Span.MODES.map((m) => '<button type="button" class="level' + (m.id === 'both' ? ' rec' : '') + '" data-act="span-go" data-mode="' + m.id + '"><span>' + m.name +
          '<small>' + (rec[m.id] ? lv.name + ' rekoru: ' + rec[m.id] + ' basamak' : lv.name + ' düzeyde henüz oynanmadı') + '</small></span></button>').join('') + '</div>' +
        '<p class="note">Doğru yazınca sayı bir basamak uzar, en çok ' + Span.MAX + ' basamak.' + (timed ? ' Süre bitince o ana kadar yazdığın sayılır.' : '') + ' Üç yanlışta oyun biter.</p>';
    } else if (sheet.kind === 'yenilik') {
      /* Yeni sürüm açılınca bir kez (yenilikKontrol): çocuğa sade maddeler, en yeni sürüm üstte. */
      const list = sheet.list, tek = list.length === 1;
      body = '<div class="sheet-head yenilik-head">' + enes('sevinc') + '<div><span class="q-tag">Sürüm ' + list[0].no + '</span><h2>Neler yeni?</h2>' +
        '<p>' + (tek ? 'Uygulama güncellendi. İşte yenilikler:' : 'Sen yokken uygulama ' + list.length + ' kez güncellendi. İşte yenilikler:') + '</p></div>' + closeBtn + '</div>' +
        '<ul class="yenilik-list">' + [].concat.apply([], list.map((n) => n.cocuk)).slice(0, 5).map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul>' +
        '<div class="sheet-actions"><button type="button" class="btn btn-ghost" data-act="surumler">Bütün sürüm notları</button>' +
        '<button type="button" class="btn btn-sun" data-act="close">Harika, başlayalım!</button></div>';
    } else if (sheet.kind === 'surumler') {
      wide = true;
      body = '<div class="sheet-head"><div><h2>Sürüm notları</h2><p>Şu an kullandığın: Sürüm ' + SURUM.son().no + (app.dataset.surum ? ' · kod ' + esc(app.dataset.surum) : '') + '</p></div>' + closeBtn + '</div>' +
        '<div class="surum-gecmis">' + SURUM.NOTLAR.map(surumHtml).join('') + '</div>';
    } else if (sheet.kind === 'badges' || sheet.kind === 'badges-new') {
      const got = Store.data.badges || {}, fresh = sheet.kind === 'badges-new';
      const list = fresh ? sheet.ids.map(Odul.badge).filter(Boolean) : Odul.BADGES.slice().sort((a, b) => (got[b.id] ? 1 : 0) - (got[a.id] ? 1 : 0));
      const rk = Odul.rankFor(Store.totalStars());
      body = (fresh ? CONFETTI : '') + '<div class="sheet-head"><div><h2>' + (fresh ? 'Yeni rozet' + (list.length > 1 ? 'ler' : '') + ' kazandın!' : 'Rozetlerin') + '</h2>' +
        '<p>' + (fresh ? 'Çalıştıkça yeni rozetler açılır.' : Odul.BADGES.filter((b) => got[b.id]).length + ' / ' + Odul.BADGES.length + ' rozet · Unvanın: ' + rk.name) + '</p></div>' + closeBtn + '</div>' +
        '<div class="rozetler">' + list.map((b) => rozetHtml(b, !!got[b.id])).join('') + '</div>' +
        (fresh ? '<button type="button" class="btn btn-sun" data-act="badges">Bütün rozetlerim</button>' :
          '<p class="note">Unvanlar: ' + Odul.RANKS.map((x, i) => (i === rk.i ? '<b>' + x.name + '</b>' : x.name) + ' (' + x.min + ')').join(' · ') + '</p>');
      wide = true;
    } else if (sheet.kind === 'iki') {
      const c = B.ikiById(sheet.id), k = ikiKayit(c.id), yz = (k && k.yz) || 0, n = Store.data.settings.qn, hz = (Store.data.iki && Store.data.iki.hiz) || { best: 0 };
      body = '<div class="sheet-head" style="--area: var(--a-ikinci)"><span class="cat-ico">' + ikiIcon(c.id) + '</span><div><h2>' + c.name + '</h2><p>' + c.desc + '</p></div>' + closeBtn + '</div>' +
        '<p class="tip"><b>İpucu:</b> ' + c.tip + '</p><div class="levels">' +
        '<button type="button" class="level rec" data-act="iki-start" data-id="' + c.id + '"><span>' + (c.oyun ? 'Oyuna başla' : yz ? 'Tekrar oyna' : 'Başla') +
        '<small>' + (c.oyun ? B.IKI_SURE + ' saniye' + (hz.best ? ' · rekorun ' + hz.best : '') : n + ' soru: kolaydan zora') + '</small></span>' + (c.oyun ? '' : starsRow(yz)) + '</button></div>' +
        (c.grup === 'dinle' ? '<p class="note">Sorular sesli okunur; tabletin sesini aç. Ses gelmezse metin yazıyla gösterilir, bir büyük okuyabilir.</p>' : '');
    } else if (sheet.kind === 'sozlu') {
      wide = true;
      body = '<div class="sheet-head"><div><h2>Sözlü prova</h2><p>Veli okur, çocuk sesli cevaplar. Ekrana çocuk bakmasın. Yaklaşık 5 dakika.</p></div>' + closeBtn + '</div>' +
        '<p class="tip">Bireysel değerlendirme böyle geçer: bir yetişkin sorar, çocuk söyleyerek cevaplar. Her soruyu <b>bir kez</b> ve düz bir sesle sorun; doğru ya da yanlış demeyin, "Teşekkürler, sıradaki" deyip geçin. Bilemediğinde "Bilmiyorum" demesi de olağandır.</p>' +
        '<ol class="sozlu">' + sheet.list.map((m) => '<li><b>' + m.baslik + '</b>' + (m.oku ? '<p class="sozlu-oku">' + esc(m.oku) + '</p>' : '') + '<p class="sozlu-sor">' + esc(m.sor) + '</p>' +
          '<details><summary>Beklenen cevap</summary><p>' + esc(m.cevap) + '</p></details></li>').join('') + '</ol>' +
        '<div class="sheet-actions"><button type="button" class="btn btn-ghost" data-act="sozlu">Yeni sorular</button><button type="button" class="btn btn-sun" data-act="close">Bitti</button></div>';
    } else if (sheet.kind === 'iki-rehber') {
      wide = true;
      body = '<div class="sheet-head"><div><h2>İkinci aşama: veli rehberi</h2><p>2026-2027 MEB kılavuzuna göre</p></div>' + closeBtn + '</div>' +
        '<div class="rehber"><h3>Ne olacak?</h3><ul><li>Çocuk, Rehberlik ve Araştırma Merkezi\'nde (RAM) bir uzmanla <b>bire bir</b> değerlendirilir. Mülakat değil, standart bir zekâ ölçeğidir; veli içeri girmez.</li>' +
        '<li>Kılavuz ölçeğin adını vermez ("Bakanlıkça belirlenen test bataryaları"). 2025\'te Türk Ulusal Zekâ Ölçeği (TUZÖ) kullanıldığı açıklandı. <b>Soruları hiçbir yerde yayımlanmaz</b>; "çıkmış sorular" diye satılanlar gerçek değildir.</li></ul>' +
        '<h3>Takvim</h3><ul><li>Ön değerlendirme sonucu: 5 Mart 2027</li><li>Randevu: 22 Mart - 2 Nisan · Giriş belgesi: 6 Nisan</li><li>Bireysel değerlendirme: 12 Nisan - 25 Haziran 2027</li><li>Sonuç: 9 Temmuz 2027</li></ul>' +
        '<h3>Nasıl çalışmalı?</h3><ul><li>Günde 10-15 dakika yeter: buradan iki üç etkinlik, haftada iki kez sözlü prova.</li>' +
        '<li>En büyük fark sözel tarafta olur ve bu ezberle gelmez: her gün birlikte kitap okuyun, okuduğunu anlattırın, "neden?", "nasıl benzer?" diye sorun.</li>' +
        '<li>Kutu oyunları, yapboz, blok ve labirent; birkaç adımlı yönergeler ("önce şunu al, sonra şuraya koy").</li>' +
        '<li>Aynı soruları tekrar tekrar çözdürmek işe yaramaz; amaç biçime alışmak ve sakin kalmaktır.</li></ul>' +
        '<h3>O gün</h3><ul><li>Uyku ve kahvaltı. Belgedeki saatte orada olun; 15 dakikadan fazla gecikende değerlendirme yapılmaz.</li>' +
        '<li>Çocukta telefon, akıllı saat ya da kayıt cihazı olmasın; başvuru geçersiz sayılır.</li>' +
        '<li>Çocuğa şunu söyleyin: "Bir öğretmenle bazı oyunlar oynayacaksın. Bilmediğin sorular olacak, bu normal; elinden geleni yap."</li></ul></div>' +
        '<div class="sheet-actions"><button type="button" class="btn btn-sun" data-act="close">Kapat</button></div>';
    } else if (sheet.kind === 'quit') {
      body = '<div class="sheet-head"><div><h2>Çıkmak istiyor musun?</h2><p>' +
        (view === 'hiz' ? 'Oyundan çıkarsan bu oyun sayılmaz.' : view === 'span' ? 'Oyundan çıkarsan bu oyun biter. Ulaştığın rekor kaydedildi.' : ses.mode === 'exam' ? 'Çıkarsan bu deneme yarım kalır ve sonucu verilmez. ' + (examAnswered() ? 'Şimdiye kadar cevapladığın ' + examAnswered() + ' soru konu istatistiklerine yazılır.' : 'Henüz cevapladığın soru yok.') : ses.mode === 'karisik' ? 'Şimdiye kadar çözdüğün sorular kaydedildi. Karışık Usta yarım kalırsa bu hafta yine önerilir.' : ses.mode === 'telafi' ? 'Şimdiye kadar çözdüğün sorular kaydedildi. Telafi Turu yarım kalırsa seni beklemeye devam eder.' : 'Şimdiye kadar çözdüğün sorular kaydedildi. Yıldız kazanmak için alıştırmayı bitirmelisin.') +
        '</p></div></div><div class="sheet-actions"><button type="button" class="btn btn-ghost" data-act="home">Çık</button><button type="button" class="btn btn-sun" data-act="close">Devam et</button></div>';
    } else if (sheet.kind === 'account') {
      const a = Store.data.profile && Store.data.profile.avatar;
      const prov = { password: 'E-posta ve şifre', username: 'Kullanıcı adı ve şifre', 'google.com': 'Google', 'apple.com': 'Apple' }[user && user.provider] || 'E-posta ve şifre';
      body = '<div class="sheet-head"><div class="acc-big">' + avatarHtml() + '</div><div><h2>Hesabın</h2><p>Karakterini seç ya da kendi fotoğrafını yükle.</p></div>' + closeBtn + '</div>' +
        '<div class="acc-info"><div><small>' + (user && user.login ? 'Kullanıcı adı' : 'Adın') + '</small><div class="acc-row"><b>' + esc(user ? user.name : '—') + '</b>' +
        '<button type="button" class="btn btn-ghost btn-sm acc-edit" data-act="rename-ask">' + I.pen + 'Değiştir</button></div></div>' +
        (user && user.login ? '' : '<div><small>E-posta</small><b>' + esc(user && user.email ? user.email : '—') + '</b></div>') +
        '<div><small>Giriş yöntemi</small><b>' + prov + '</b></div>' +
        (sheet.info ? '<p class="acc-ok" role="status">' + esc(sheet.info) + '</p>' : '') + '</div>' +
        '<div class="avatar-grid">' +
        '<button type="button" class="avatar-opt' + (!a ? ' on' : '') + '" data-act="avatar-set" data-v="" aria-label="Robot" aria-pressed="' + (!a) + '">' + I.avatar + '</button>' +
        '<button type="button" class="avatar-opt' + (a === 'cocuk' ? ' on' : '') + '" data-act="avatar-set" data-v="cocuk" aria-label="Çocuk" aria-pressed="' + (a === 'cocuk') + '">' + COCUK_AVATAR + '</button>' +
        AVATARS.map((e) => '<button type="button" class="avatar-opt' + (a === e ? ' on' : '') + '" data-act="avatar-set" data-v="' + e + '" aria-label="' + AVATAR_KIL[e][0] + '" aria-pressed="' + (a === e) + '">' + kilAvatar(e) + '</button>').join('') +
        '</div>' +
        '<div class="sheet-actions"><label class="btn btn-ghost avatar-file" for="avatar-file">' + (sheet.busy ? 'Fotoğraf hazırlanıyor…' : 'Fotoğraf seç') + '</label></div>' +
        (sheet.err ? '<p class="pin-err" role="alert">' + esc(sheet.err) + '</p>' : '') +
        '<div class="sheet-actions">' + outBtn('btn-bad', 'logout', 'Çıkış yap') + '<button type="button" class="btn btn-sun" data-act="close">Tamam</button></div>';
    } else if (sheet.kind === 'rename') {
      const byLogin = !!(user && user.login);
      body = '<div class="sheet-head"><div><h2>Adını değiştir</h2><p>' +
        (byLogin ? 'Yeni kullanıcı adınla giriş yaparsın. Şifren aynı kalır, yıldızların ve istatistiklerin yeni adına taşınır.'
          : 'Ekranda görünen adın değişir. Girişini yine aynı yöntemle yaparsın.') + '</p></div>' + (sheet.busy ? '' : closeBtn) + '</div>' +
        '<form class="pin-form" data-form="rename" novalidate>' +
        '<label class="field"><span>Yeni ' + (byLogin ? 'kullanıcı adı' : 'ad') + '</span><input name="n" class="pin-input login-input" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="30" value="' + esc(sheet.name != null ? sheet.name : user ? user.name : '') + '"' + (sheet.err && sheet.field !== 'p' ? ' aria-invalid="true"' : '') + (sheet.busy ? ' disabled' : '') + '></label>' +
        (byLogin ? '<label class="field" data-rename-pw' + (sameLogin(sheet.name != null ? sheet.name : user.name) ? ' hidden' : '') + '><span>Şifren</span><input name="p" type="password" class="pin-input login-input" autocomplete="current-password"' + (sheet.err && sheet.field === 'p' ? ' aria-invalid="true"' : '') + (sheet.busy ? ' disabled' : '') + '></label>' : '') +
        (sheet.err ? '<p class="pin-err" role="alert">' + esc(sheet.err) + '</p>' : '') +
        (byLogin ? '<p class="note">Kullanıcı adında Türkçe harf, rakam, nokta, tire ve alt çizgi olabilir (2–30 karakter, boşluk olmaz). Eski kullanıcı adın (' + esc(user.name) + ') artık çalışmaz.</p>' : '') +
        '<div class="sheet-actions"><button type="button" class="btn btn-ghost" data-act="account"' + (sheet.busy ? ' disabled' : '') + '>Vazgeç</button><button type="submit" class="btn btn-sun"' + (sheet.busy ? ' disabled' : '') + '>' + (sheet.busy ? 'Değiştiriliyor…' : 'Kaydet') + '</button></div></form>';
    } else if (sheet.kind === 'unsynced') {
      body = '<div class="sheet-head"><div><h2>İnternet bağlantısı yok</h2><p>Son çalışmalar henüz hesabına gönderilemedi. Şimdi çıkış yaparsan bu cihazdaki son ilerleme kaybolur.</p></div></div>' +
        '<p class="tip">İnternete bağlanınca ilerleme kendiliğinden gönderilir. Sonra çıkış yapabilirsin.</p>' +
        '<div class="sheet-actions">' + outBtn('btn-bad', 'logout-force', 'Yine de çık') + '<button type="button" class="btn btn-sun" data-act="close">Vazgeç</button></div>';
    } else if (sheet.kind === 'reset') {
      /* Veli paneli şifresiz: çocuk da açabilir. Bu yüzden silme, kutuya SİL yazılmadan yapılmaz. */
      body = '<div class="sheet-head"><div><h2>İlerleme silinsin mi?</h2><p>Bütün yıldızlar, rozetler, çalışma günleri ve istatistikler silinir. Bu işlem geri alınamaz.</p></div></div>' +
        '<form class="pin-form" data-form="reset" autocomplete="off" novalidate>' +
        '<label class="field"><span>Onaylamak için kutuya <b>SİL</b> yaz</span><input name="w" class="pin-input login-input" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="10"' + (sheet.err ? ' aria-invalid="true"' : '') + '></label>' +
        (sheet.err ? '<p class="pin-err" role="alert">' + esc(sheet.err) + '</p>' : '') +
        '<div class="sheet-actions"><button type="button" class="btn btn-ghost" data-act="close">Vazgeç</button><button type="submit" class="btn btn-bad">Sil</button></div></form>';
    } else if (sheet.kind === 'review') {
      wide = true;
      const i = sheet.i, it = ses.items[i], q = it.q, cat = B.turById(q.type);
      /* deneme bittikten sonra gözden geçirme: cevaplar burada açılır (deneme sürerken hiçbir yerde gösterilmez).
         Boş bırakılan soru yanlış sanılmasın diye ayrı etiketlenir; doğru şık yeşil, öbürleri soluk. */
      const st = it.chosen == null ? 'blank' : it.chosen === q.answer ? 'ok' : 'no';
      const badge = { blank: 'Boş bıraktın', ok: 'Doğru', no: 'Yanlış' }[st];
      const lead = st === 'blank' ? 'Bu soruyu boş bıraktın. Doğru cevap yeşil olan ' + LETTERS[q.answer] + ' şıkkı.'
        : st === 'ok' ? 'Doğru cevapladın.' : it.dokun ? 'Doğru kare yeşil, senin dokunduğun kare kırmızı.' : it.serit ? 'Sen ' + it.girilen + ' yazdın. Doğru cevap ' + dogruSayi(q) + '.' : 'Sen ' + LETTERS[it.chosen] + ' şıkkını seçtin. Doğru cevap ' + LETTERS[q.answer] + ' şıkkı.';
      const n = ses.items.length;
      body = '<div class="sheet-head"><div><h2>Soru ' + (i + 1) + ' <span class="rv-state rv-' + st + '">' + badge + '</span></h2><p>' + cat.name + ' · ' + (q.usta ? 'Usta' : B.LEVEL_NAMES[q.level]) + '</p></div>' + closeBtn + '</div>' +
        '<p class="rv-prompt">' + q.prompt + '</p>' +
        (q.memo ? '<div class="paper stem">' + q.memo.html + '</div>' : '') +
        (it.dokun ? dokunStem(q, it, true, 'dokun-rv') : q.stem ? '<div class="paper stem">' + q.stem + '</div>' : '') +
        (it.serit ? seritHtml(q, it, true) : it.dokun ? '' : optsHtml(q, it, 'done')) +
        '<p class="tip' + (st === 'blank' ? ' tip-blank' : '') + '"><b>' + lead + '</b> ' + q.explain + '</p>' +
        '<div class="sheet-actions"><button type="button" class="btn btn-ghost" data-act="review" data-i="' + (i - 1) + '"' + (i === 0 ? ' disabled' : '') + '>Önceki soru</button>' +
        '<span class="rv-pos">Soru ' + (i + 1) + ' / ' + n + '</span>' +
        '<button type="button" class="btn btn-ghost" data-act="review" data-i="' + (i + 1) + '"' + (i === n - 1 ? ' disabled' : '') + '>Sonraki soru</button></div>';
    }
    return '<div class="scrim"><div class="sheet' + (wide ? ' sheet-wide' : '') + '" role="dialog" aria-modal="true" tabindex="-1">' + body + '</div></div>';
  }

  function outBtn(cls, act, label) {
    return '<button type="button" class="btn ' + cls + '" data-act="' + act + '"' + (loggingOut ? ' disabled' : '') + '>' + (loggingOut ? 'Çıkılıyor…' : label) + '</button>';
  }

  /* ---------- giriş ekranı ---------- */
  function loadingView() {
    return '<div class="page login"><p class="note login-note">' +
      (loadFailed ? 'Giriş servisi yüklenemedi. Sayfayı yenileyip tekrar dene.' : 'Yükleniyor…') + '</p></div>';
  }
  function loginView() {
    const busy = authBusy || !window.BilsemAuth, dis = busy ? ' disabled' : '';
    const reset = authMode === 'reset';
    const pwField = (name, label, auto) => '<label class="field"><span>' + label + '</span><input name="' + name + '" type="password" class="pin-input login-input" autocomplete="' + auto + '"' + (authBad === name ? ' aria-invalid="true"' : '') + dis + '></label>';
    let form;
    if (reset) {
      /* Şifremi unuttum: yalnızca e-posta kutusu ve tek amaçlı gönder düğmesi kalır. */
      form = '<h2 class="login-title">Şifreni sıfırla</h2>' +
        '<p class="note">Hesabını açarken yazdığın e-postayı gir. Şifre sıfırlama bağlantısı o adrese gelir.</p>' +
        '<form data-form="auth" class="pin-form" novalidate>' +
        '<label class="field"><span>E-posta</span><input name="u" type="email" inputmode="email" class="pin-input login-input" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" value="' + esc(authLogin.indexOf('@') > 0 ? authLogin : authName.indexOf('@') > 0 ? authName : '') + '"' + (authBad === 'u' ? ' aria-invalid="true"' : '') + dis + '></label>' +
        (authErr ? '<p class="pin-err" role="alert">' + esc(authErr) + '</p>' : '') +
        (authInfo ? '<p class="note" role="status">' + esc(authInfo) + '</p>' : '') +
        '<button type="submit" class="btn btn-sun"' + dis + '>Sıfırlama bağlantısı gönder</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-act="auth-mode" data-mode="in"' + dis + '>Girişe dön</button>' +
        '</form>' +
        '<p class="note">Kullanıcı adıyla açılan (e-postasız) hesabın şifresi e-postayla sıfırlanamaz. Veline sor.</p>';
    } else {
      form = '<div class="seg login-tabs" role="group">' +
        '<button type="button" class="' + (authMode === 'in' ? 'on' : '') + '" data-act="auth-mode" data-mode="in" aria-pressed="' + (authMode === 'in') + '">Giriş yap</button>' +
        '<button type="button" class="' + (authMode === 'up' ? 'on' : '') + '" data-act="auth-mode" data-mode="up" aria-pressed="' + (authMode === 'up') + '">Hesap aç</button></div>' +
        '<form data-form="auth" class="pin-form" novalidate>' +
        (authMode === 'in'
          ? '<label class="field"><span>Kullanıcı adı ya da e-posta</span><input name="u" type="text" inputmode="email" class="pin-input login-input" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="' + esc(authLogin) + '"' + (authBad === 'u' ? ' aria-invalid="true"' : '') + dis + '></label>' +
            pwField('p', 'Şifre', 'current-password')
          : '<label class="field"><span data-name-label>' + (authName ? 'Adın' : 'Kullanıcı adı') + '</span><input name="n" class="pin-input login-input" autocomplete="' + (authName ? 'nickname' : 'username') + '" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="30" value="' + esc(authShown) + '"' + (authBad === 'n' ? ' aria-invalid="true"' : '') + dis + '></label>' +
            '<label class="field"><span>E-posta (isteğe bağlı)</span><input name="u" type="email" class="pin-input login-input" autocomplete="' + (authName ? 'username' : 'email') + '" autocapitalize="none" spellcheck="false" value="' + esc(authName) + '"' + (authBad === 'u' ? ' aria-invalid="true"' : '') + dis + '></label>' +
            pwField('p', 'Şifre', 'new-password') +
            pwField('p2', 'Şifre (tekrar)', 'new-password')) +
        (authErr ? '<p class="pin-err" role="alert">' + esc(authErr) + '</p>' : '') +
        (authInfo ? '<p class="note" role="status">' + esc(authInfo) + '</p>' : '') +
        '<button type="submit" class="btn btn-sun"' + dis + '>' + (authMode === 'in' ? 'Giriş yap' : 'Hesap aç') + '</button>' +
        (authMode === 'in' ? '<button type="button" class="btn btn-ghost btn-sm" data-act="auth-mode" data-mode="reset"' + dis + '>Şifremi unuttum</button>' : '') +
        '</form>' +
        '<div class="login-or"><span>veya</span></div>' +
        '<button type="button" class="btn btn-ghost" data-act="auth-google"' + dis + '>Google ile devam et</button>' +
        '<button type="button" class="btn btn-ghost" data-act="auth-apple"' + dis + '>Apple ile devam et</button>' +
        (authMode === 'up' ? '<p class="note">E-posta yazmazsan kullanıcı adınla giriş yaparsın (şifre en az 4 karakter, şifre sıfırlanamaz). E-posta yazarsan e-postanla giriş yaparsın (şifre en az 6 karakter); ilk kutudaki ad yalnızca ekranda görünür, şifreni unutursan kurtarma bağlantısı e-postana gelir.</p>' : '');
    }
    return '<div class="page login">' +
      '<header class="login-hero">' + enes('selam') +
      '<div><span class="brand-name">Enes BİLSEM\'e Hazırlanıyor</span><span class="brand-sub">' + (reset ? 'Şifreni mi unuttun? Sorun değil.' : authMode === 'up' ? 'Yeni hesap aç, hemen başla' : 'Devam etmek için giriş yap') + '</span></div></header>' +
      '<section class="card login-card">' + form + '</section></div>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function render() {
    if (user === undefined) { app.innerHTML = S.defs() + loadingView(); return; }
    if (user === null) { app.innerHTML = S.defs() + loginView(); return; }
    /* deneme sırasında süssüz sınav görünümü (css: html.exam-on); sonuç ekranı normal temada */
    document.documentElement.classList.toggle('exam-on', view === 'quiz' && !!ses && ses.mode === 'exam');
    const html = view === 'quiz' ? quizView() : view === 'result' ? resultView() : view === 'parent' ? parentView() : view === 'analiz' ? analizView() : view === 'span' ? spanView() : view === 'hiz' && hiz ? hizView() : view === 'tamam' ? tamamView() : homeView();
    app.innerHTML = S.defs() + html + sheetView();
    /* Pencere açıkken odak pencerede durur (ekran okuyucu ve klavye için); kapanınca açan düğmeye döner. */
    const box = app.querySelector('.sheet');
    if (box) box.focus({ preventScroll: true });
    else if (opener) { const o = app.querySelector('[data-act="' + opener + '"]'); opener = null; if (o) o.focus({ preventScroll: true }); }
  }
  let opener = null;   // pencereyi açan düğmenin data-act değeri

  /* ---------- olaylar ---------- */
  const actions = {
    home() { abandonExam(); if (ses && !ses.result && view === 'quiz') { logTime(); Store.save(); } if (span && view === 'span') { spanSure(); Store.save(); } stopTimers(); ses = null; span = null; hiz = null; sheet = null; view = 'home'; homeBadges(); yenilikKontrol(); render(); window.scrollTo(0, 0); },
    badges() { sheet = { kind: 'badges' }; render(); },
    asama(el) { if (view !== 'home') return; asama = el.dataset.id === 'bir' ? 'bir' : 'iki'; sheet = null; render(); window.scrollTo(0, 0); },
    iki(el) { const id = el.dataset.id; if (B.ikiById(id)) { sheet = { kind: 'iki', id: id }; render(); } },
    'iki-start'(el) { startIki(el.dataset.id); },
    sozlu() { sheet = { kind: 'sozlu', list: B.ikiSozlu(rng) }; render(); },
    'iki-rehber'() { sheet = { kind: 'iki-rehber' }; render(); },
    'dinle-bas'() {
      const it = cur();
      if (!it || view !== 'quiz' || !it.q.dinle || it.memoSeen || it.din !== 'bekle') return;
      it.din = 'okunuyor';
      render();
      soyle(it.q.dinle.metin, it.q.dinle.ara || 350, (hata) => { if (hata) { if (cur() === it && !it.memoSeen) { it.din = 'yazi'; render(); } } else dinBitti(it); });
    },
    'dinle-yazi'() { const it = cur(); if (!it || view !== 'quiz' || !it.q.dinle || it.memoSeen) return; dinDur(); it.din = 'yazi'; render(); },
    'dinle-tamam'() { const it = cur(); if (it && it.q.dinle && it.din === 'yazi') dinBitti(it); },
    'hiz-bas': hizBas,
    'hiz-tus'(el) { hizTus(Number(el.dataset.d)); },
    'hiz-again'() { hizStart(); },
    surumler() { if (SURUM) { sheet = { kind: 'surumler' }; render(); } },
    'span-pick'() { sheet = { kind: 'span' }; render(); },
    'span-go'(el) { spanStart(el.dataset.mode); },
    'span-len'(el) {
      const set = Store.data.settings;
      set.spanStart = Math.max(Span.MIN, Math.min(Span.MAX, set.spanStart + Number(el.dataset.d)));
      Store.save();
      render();
    },
    'span-level'(el) { Store.data.settings.spanLevel = Number(el.dataset.level); Store.save(); render(); },
    'span-key'(el) { spanKey(el.dataset.d); },
    'span-del': spanDel,
    'span-ok': spanOk,
    'span-next': spanNext,
    'span-again'() { sheet = { kind: 'span' }; render(); },
    parent() { sheet = null; view = 'parent'; render(); window.scrollTo(0, 0); },   // veli paneli şifresiz açılır
    analiz() { if (view !== 'parent') return; view = 'analiz'; render(); window.scrollTo(0, 0); },
    'parent-back'() { if (view !== 'analiz') return; view = 'parent'; render(); window.scrollTo(0, 0); },
    cat(el) { sheet = { kind: sheetKind(el.dataset.id), id: el.dataset.id }; render(); },
    'go-cat'(el) { const id = el.dataset.id; if (B.catById(id)) { sheet = { kind: sheetKind(id), id: id }; render(); } },
    'exam-pick'() { sheet = { kind: 'exam', level: 0 }; render(); },
    telafi() { sheet = null; if (!startTelafi()) { ses = null; view = 'home'; render(); } },
    'usta-sira'() { sheet = null; if (!startUstaSira()) { ses = null; view = 'home'; render(); } },
    yol(el) { if (view === 'home' || view === 'result' || view === 'tamam') yolGit(el.dataset.key); },
    tamam() { if (view !== 'result') return; stopTimers(); ses = null; sheet = null; view = 'tamam'; render(); window.scrollTo(0, 0); },
    'exam-level'(el) { sheet.level = Number(el.dataset.level); render(); },
    'daily-go'(el) { startDaily(Number(el.dataset.level)); },
    close() { if (locked()) return; sheet = null; render(); },
    start(el) { if (catOpen(el.dataset.id) && !Store.gunIsi()) startPractice(el.dataset.id); },
    usta(el) { if (ustaVar(el.dataset.id) && !Store.gunIsi()) startPractice(el.dataset.id, false, true); },
    kesif(el) {
      const id = el.dataset.id;
      if (!B.catById(id) || catOpen(id) || Store.gunIsi() || !Store.biletKullan(id)) return;
      Store.save();
      startPractice(id, true);
    },
    hint() {
      const it = cur();
      if (!ses || ses.mode === 'exam' || view !== 'quiz' || !it || it.chosen != null || it.hint) return;
      it.hint = true;
      render();
    },
    daily() { if (Store.dailyDone()) { sheet = { kind: 'daily' }; render(); } else startDaily(0); },   // ilk oyun tek dokunuş; tekrarında kademe sorulur
    exam(el) {
      const i = Number(el.dataset.i);
      startExam(i, sheet.level || 0);   // 2026-12-21: günün denemesinde de uzunluk ve kademe serbest
    },
    prova() { startProva(); },
    pick(el) { pick(Number(el.dataset.i)); },
    rakam(el) { seritYaz(String(el.dataset.d).slice(0, 1)); },
    'rakam-sil'() { seritYaz('sil'); },
    'rakam-tamam'() { seritTamam(); },
    kare(el) { kareSec(Number(el.dataset.k)); },
    'kare-tamam'() { kareTamam(); },
    next: next,
    'intro-ok'() {
      const it = cur();
      if (!it || !it.intro || view !== 'quiz') return;
      it.intro = false;
      Store.introSeen(it.q.type);
      Store.save();
      enter();
    },
    'memo-done'() { if (ses && ses.mode !== 'exam') memoDone(); },
    quit() { sheet = { kind: 'quit' }; render(); },
    review(el) {
      const i = Number(el.dataset.i);
      if (view !== 'result' || !ses || !ses.result || !(i >= 0 && i < ses.items.length)) return;   // cevaplar yalnızca bitmiş oturumda
      sheet = { kind: 'review', i: i }; render();
    },
    again() {
      if (ses.mode === 'iki') { startIki(ses.cat); return; }
      if (ses.mode === 'practice' && ses.kesif && !catOpen(ses.cat)) { sheet = { kind: 'kilit', id: ses.cat }; render(); return; }   // keşif turu tek sefer
      if (ses.mode === 'practice' && Store.gunIsi()) { sheet = { kind: 'once', id: ses.cat }; render(); return; }   // "Tekrar oyna" da yönlendirmeyi atlamaz
      /* bölüm tek tur: doğrudan yeniden başlar. Usta turu Usta olarak tekrarlanır: 3 yıldızla açılmışsa ya da Usta sırasından
         (gün tamam, bölüm sırada; 3 yıldız şartı yok) oynanmışsa. */
      if (ses.mode === 'practice') { startPractice(ses.cat, false, !!ses.usta && (ustaVar(ses.cat) || (Store.yol().bitti && Store.ustaListe().indexOf(ses.cat) >= 0))); return; }
      if (ses.mode === 'karisik' || ses.mode === 'telafi') { ses = null; sheet = null; view = 'home'; render(); return; }   // haftada bir / denemeye bağlı: sonuçta "Tekrar oyna" yok
      sheet = ses.mode === 'daily' ? { kind: 'daily' } : { kind: 'exam', level: ses.fixed || 0 };
      render();
    },
    speak() { const q = cur().q; speak(q.speech || q.prompt); },
    set(el) {
      const v = el.dataset.val;
      Store.data.settings[el.dataset.key] = v === 'true' || v === 'false' ? v === 'true' : Number(v);
      Store.save();
      render();
    },
    'sinav-sil'() { if (view !== 'parent') return; Store.data.settings.sinav = null; Store.save(); render(); },
    'reset-ask'() {
      if (view !== 'parent') return;
      sheet = { kind: 'reset' }; render();
      const inp = app.querySelector('[data-form=reset] [name=w]'); if (inp) inp.focus();
    },
    account() { sheet = { kind: 'account' }; render(); },
    'rename-ask'() {
      sheet = { kind: 'rename' }; render();
      const inp = app.querySelector('[data-form=rename] [name=n]'); if (inp) { inp.focus(); inp.select(); }
    },
    'avatar-set'(el) {
      Store.data.profile = Store.data.profile || { avatar: null };
      Store.data.profile.avatar = el.dataset.v || null;
      Store.save(); render();
    },
    'auth-mode'(el) {
      keepAuthFields();
      const m = el.dataset.mode;
      authMode = m === 'up' || m === 'reset' ? m : 'in'; authErr = ''; authInfo = ''; authBad = ''; render();
      const first = app.querySelector('[data-form=auth] input');
      if (authMode === 'reset' && first) first.focus();
    },
    'auth-google'() { socialAuth('google'); },
    'auth-apple'() { socialAuth('apple'); },
    'logout-force'() { actions.logout(null, true); },
    async logout(el, force) {
      if (!window.BilsemAuth || loggingOut) return;
      loggingOut = true;
      if (sheet) render();   // düğme "Çıkılıyor…" olur; son ilerleme buluta gönderilirken tekrar basılamaz
      try { await BilsemAuth.out(force); } catch (err) {
        loggingOut = false;
        // çıkışta hata olursa yerel kayıt silinmez; buluta gitmemiş ilerleme varsa sorulur
        if (err && err.code === 'bilsem/unsynced') sheet = { kind: 'unsynced' };
        else sheet = { kind: 'account', err: (err && err.message) || 'Çıkış yapılamadı. Tekrar dene.' };
        render();
        return;
      }
      loggingOut = false;
      Store.detach();
      ses = null; span = null; sheet = null; view = 'home';
      user = null; clearAuthForm();
      render();
    },
  };

  async function socialAuth(kind) {
    if (!window.BilsemAuth || authBusy) return;
    authBusy = true; authErr = ''; render();
    try { await BilsemAuth[kind](); } catch (err) { authErr = err.message || 'Giriş yapılamadı.'; }
    authBusy = false; render();
  }
  async function submitAuth(f) {
    if (!window.BilsemAuth || authBusy) return;
    if (authMode === 'reset') return forgotAuth(f);
    const email = f.querySelector('[name=u]').value, pw = f.querySelector('[name=p]').value;
    const nameEl = f.querySelector('[name=n]'), shown = nameEl ? nameEl.value : '';
    const pw2El = f.querySelector('[name=p2]');
    keepAuthFields();
    authErr = ''; authInfo = ''; authBad = '';
    /* Boş alan ve (hesap açarken) şifre tekrarı Firebase'e gitmeden denetlenir; hatalı kutu işaretlenip odaklanır. */
    const bad = authMode === 'in' ? window.BilsemLogin.checkSignIn(email, pw) : window.BilsemLogin.checkSignUp(shown, pw, pw2El ? pw2El.value : pw);
    const pw2 = pw2El ? pw2El.value : '';
    if (bad) { showAuthErr(bad.msg, bad.field, pw, pw2); return; }
    authBusy = true; render();
    let err = null;
    try {
      if (authMode === 'in') await BilsemAuth.signIn(email, pw);
      else await BilsemAuth.signUp(email, pw, shown);
    } catch (e) { err = e; }
    authBusy = false;
    if (user !== null) return;   // başarılıysa olay zaten ekranı değiştirir
    if (err) showAuthErr(err.message || 'Giriş yapılamadı.', err.field || '', pw, pw2);
    else render();
  }
  /* Hata gösterilir, ilgili kutu işaretlenip odaklanır (telefonda klavye açık kalır). Şifre kutusuyla ilgili olmayan
     hatada yazılan şifreler silinmez; şifre hatasında şifre kutuları boşalır. */
  function showAuthErr(msg, field, pw, pw2) {
    authErr = msg; authBad = field; render();
    const f = app.querySelector('[data-form=auth]');
    if (!f) return;
    const pwBad = field === 'p' || field === 'p2';
    if (!pwBad) {
      const a = f.querySelector('[name=p]'), b = f.querySelector('[name=p2]');
      if (a) a.value = pw || '';
      if (b) b.value = pw2 || '';
    }
    const target = f.querySelector('[name=' + (field === 'p2' ? 'p' : field || 'u') + ']') || f.querySelector('input');
    if (target) target.focus();
  }
  /* Giriş formundaki yazılanları saklar; sekme değişince her değer kendi kutusuna gider
     (kullanıcı adı E-posta kutusuna, e-posta Kullanıcı adı kutusuna kaymaz). */
  function keepAuthFields() {
    const f = app.querySelector('[data-form=auth]');
    if (!f) return;
    const u = f.querySelector('[name=u]'), n = f.querySelector('[name=n]');
    const uv = u ? u.value.trim() : '';
    if (authMode === 'in') {
      authLogin = uv;
      if (uv.indexOf('@') >= 0) authName = uv; else if (uv) { authShown = uv; authName = ''; }
    } else if (authMode === 'up') {
      authShown = n ? n.value.trim() : authShown;
      authName = uv;
      authLogin = uv || authShown;
    } else if (u) {
      authName = uv;
      if (uv) authLogin = uv;
    }
  }
  /* Çıkışta ve girişte form temizlenir: ortak cihazda bir sonraki kişi öncekinin adını görmesin. */
  function clearAuthForm() {
    authMode = 'in'; authErr = ''; authInfo = ''; authBad = ''; authName = ''; authShown = ''; authLogin = '';
  }
  /* Ad değiştirilirken pencere kapanmaz: ilerlemenin kopyası alındıktan sonra oynanırsa yeni hesaba geçmezdi. */
  /* Ana sayfaya dönerken (denemeden, sayı hafızasından ya da girişten sonra) yeni rozet varsa pencerede gösterilir. */
  function homeBadges() {
    const ids = Store.award();
    if (!ids.length) return;
    Store.save();
    sheet = { kind: 'badges-new', ids: ids };
    beep(SND.win);
  }
  /* Sürüm notları (js/surum-notlari.js). Hesabın en son gördüğü sürümden yeni bir sürüm varsa "Neler yeni?" bir kez açılır.
     Görülen sürüm ayarlarda durur (iki cihazda da bir kez görünür). Hiç çalışmamış yeni hesapta pencere açılmaz.
     Başka bir pencere (yeni rozet) açıksa sıra bir sonraki ana sayfa dönüşüne kalır. */
  function yenilikKontrol() {
    if (!SURUM || sheet || view !== 'home') return;
    const set = Store.data.settings, son = SURUM.son().no;
    if (set.gorulenSurum === son) return;
    const yeniHesap = !set.gorulenSurum && !Object.keys(Store.data.days || {}).length;
    const list = yeniHesap ? [] : SURUM.yeniler(set.gorulenSurum);
    set.gorulenSurum = son;
    Store.save();
    if (list.length) sheet = { kind: 'yenilik', list: list };
  }
  /* Bir sürümün kartı: çocuk ve veli maddeleri (veli maddeleri yalnız veli tarafında ya da tam listede). */
  function surumHtml(n, i) {
    const t = n.tarih.split('-').reverse().join('.');
    return '<section class="surum-not' + (i === 0 ? ' surum-yeni' : '') + '"><h3><span class="surum-no">' + n.no + '</span>' + esc(n.baslik) + '<small>' + t + '</small></h3>' +
      (n.cocuk.length ? '<ul>' + n.cocuk.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul>' : '') +
      '<details><summary>Veli için ayrıntı</summary><ul>' + n.veli.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul></details></section>';
  }
  function locked() { return loggingOut || !!(sheet && sheet.kind === 'rename' && sheet.busy); }
  let loggingOut = false;
  /* Yeni ad aynı giriş adına çıkıyorsa (yalnızca büyük/küçük harf değişti) şifre gerekmez. */
  function sameLogin(v) {
    const n = window.BilsemLogin.username(v);
    return !!(user && user.login && n !== null && n === user.login);
  }
  async function submitRename(f) {
    if (!window.BilsemAuth || !sheet || sheet.kind !== 'rename' || sheet.busy) return;
    const name = f.querySelector('[name=n]').value, pwEl = f.querySelector('[name=p]');
    sheet = { kind: 'rename', name: name, busy: true }; render();
    try {
      const r = await BilsemAuth.rename(name, pwEl ? pwEl.value : '');
      sheet = { kind: 'account', info: r && r.login ? 'Adın değişti. Bundan sonra "' + (r.shown || r.name) + '" ile giriş yap.' : 'Adın değişti.' };
    } catch (err) {
      sheet = user ? { kind: 'rename', name: name, err: err.message || 'Ad değiştirilemedi.', field: err.field || '' } : null;
    }
    render();
    if (sheet && sheet.kind === 'rename') {
      const p = app.querySelector('[data-form=rename] [name=p]');
      const inp = sheet.field === 'p' && p && p.offsetParent !== null ? p : app.querySelector('[data-form=rename] [name=n]');
      if (inp) inp.focus();
    }
  }
  async function forgotAuth(f) {
    if (!window.BilsemAuth || authBusy) return;
    keepAuthFields();
    authErr = ''; authInfo = ''; authBad = '';
    if (!authName) { authErr = 'E-posta adresini yaz.'; authBad = 'u'; render(); const el = app.querySelector('[data-form=auth] [name=u]'); if (el) el.focus(); return; }
    authBusy = true; render();
    try {
      await BilsemAuth.forgot(authName);
      authInfo = 'Bu e-posta ile bir hesap varsa şifre sıfırlama bağlantısı gönderildi. Gelen kutunu ve spam klasörünü kontrol et.';
    } catch (err) { authBusy = false; showAuthErr(err.message || 'Gönderilemedi.', 'u'); return; }
    authBusy = false; render();
  }

  /* hesap olayları: giriş, çıkış, bulut kaydının okunamaması */
  window.addEventListener('bilsem:auth', (e) => {
    const d = e.detail || {};
    loadFailed = false;
    authBusy = false;
    if (!d.configured) { user = null; authErr = 'Giriş henüz ayarlanmadı: js/firebase-config.js dosyasına Firebase bilgileri girilmeli.'; render(); return; }
    if (!d.user) {
      if (d.error) authErr = d.error;
      user = null; ses = null; span = null; sheet = null; view = 'home';
      render();
      return;
    }
    if (user && user.uid === d.user.uid) { user = d.user; render(); return; }   // yalnızca ad güncellendi (yeni hesap)
    Store.attach(d.user.uid, d.cloud, d.offline);   // bu cihazdaki kaydı hesabın kaydıyla birleştirir (internet yoksa yerel kayıtla devam)
    user = d.user; clearAuthForm();
    view = 'home'; sheet = null;
    homeBadges();   // eski kayıtta hak edilmiş rozetler de ilk açılışta verilir
    yenilikKontrol();   // yeni sürümün notları bir kez (rozet penceresi açıksa sonra)
    render(); window.scrollTo(0, 0);
  });
  /* başka bir cihazdan gelen ilerleme birleşti: soru ya da oyun sürmüyorsa ekranı yenile */
  window.addEventListener('bilsem:synced', () => {
    if (user && view !== 'quiz' && view !== 'span' && view !== 'hiz' && !(sheet && sheet.kind === 'sozlu') && !(sheet && sheet.kind === 'reset')) render();
  });
  setTimeout(() => { if (user === undefined) { loadFailed = true; render(); } }, 12000);

  app.addEventListener('click', (e) => {
    if (e.target.classList && e.target.classList.contains('scrim')) {
      if (sheet && !locked()) { sheet = null; render(); }
      return;
    }
    const el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.act];
    if (!fn) return;
    const had = !!sheet;
    fn(el);
    if (!had && sheet) opener = el.dataset.act;
  });

  /* Veli panelindeki sınav günü: geçerli bir tarih seçilince kaydedilir (yazarken yarım tarih gelirse beklenir). */
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || !t.matches || !t.matches('[data-sinav]') || view !== 'parent') return;
    const v = t.value;
    if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    Store.data.settings.sinav = v || null;
    Store.save();
    render();
  });
  /* Hesap aç: e-posta yazılınca ilk kutu artık giriş adı değil, ekranda görünen ad olur; etiket ona göre değişir. */
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t && t.name === 'n' && t.closest && t.closest('[data-form=rename]')) {
      const pw = app.querySelector('[data-rename-pw]');
      if (pw) pw.hidden = sameLogin(t.value);
      return;
    }
    if (authMode !== 'up' || !t || t.name !== 'u' || !t.closest || !t.closest('[data-form=auth]')) return;
    const withMail = !!t.value.trim(), label = app.querySelector('[data-name-label]'), n = app.querySelector('[data-form=auth] [name=n]');
    if (label) label.textContent = withMail ? 'Adın' : 'Kullanıcı adı';
    if (n) n.setAttribute('autocomplete', withMail ? 'nickname' : 'username');
    t.setAttribute('autocomplete', withMail ? 'username' : 'email');
  });
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f && f.dataset && f.dataset.form === 'auth') { e.preventDefault(); submitAuth(f); return; }
    if (f && f.dataset && f.dataset.form === 'rename') { e.preventDefault(); submitRename(f); return; }
    if (!f || !f.dataset || f.dataset.form !== 'reset') return;
    e.preventDefault();
    if (view !== 'parent') return;
    const w = f.querySelector('[name=w]').value.trim().toLocaleUpperCase('tr');
    if (w !== 'SİL') {
      sheet = { kind: 'reset', err: 'Silmek için kutuya SİL yaz. Vazgeçmek için Vazgeç\'e bas.' }; render();
      const inp = app.querySelector('[data-form=reset] [name=w]'); if (inp) inp.focus();
      return;
    }
    Store.reset(); sheet = null; render();
  });
  /* Fotoğraf seçme girdisi #app'in dışında durur: tablette galeri açılınca sayfa arka plana düşer, geri gelince
     eşitleme ekranı yeniden çizebilir. Girdi ekranla birlikte silinseydi seçilen fotoğrafın "change" olayı kaybolurdu.
     Girdi gizli ama display:none değil (bazı tarayıcılar display:none girdinin seçicisini açmıyor). */
  const avatarInput = document.createElement('input');
  avatarInput.type = 'file';
  avatarInput.accept = 'image/*';
  avatarInput.id = 'avatar-file';
  avatarInput.className = 'file-hidden';
  avatarInput.tabIndex = -1;
  avatarInput.setAttribute('aria-hidden', 'true');
  document.body.appendChild(avatarInput);
  avatarInput.addEventListener('change', () => {
    const file = avatarInput.files && avatarInput.files[0];
    if (!file) return;
    if (sheet && sheet.kind === 'account') { sheet.busy = true; sheet.err = ''; render(); }
    resizeImage(file, 160).then((url) => {
      Store.data.profile = Store.data.profile || { avatar: null };
      Store.data.profile.avatar = url;
      Store.save();
      if (sheet && sheet.kind === 'account') { sheet.busy = false; sheet.err = ''; }
      render();
    }).catch(() => {
      if (sheet && sheet.kind === 'account') { sheet.busy = false; sheet.err = 'Bu fotoğraf açılamadı. Başka bir fotoğraf seç ya da fotoğrafı JPG olarak kaydedip yeniden dene.'; render(); }
    }).then(() => { avatarInput.value = ''; });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet) { if (locked()) return; sheet = null; render(); return; }
    if (e.key === 'Tab' && sheet) {
      // Tab pencerenin içinde döner, arkadaki ana ekrana geçmez
      const box = app.querySelector('.sheet');
      const all = box ? [...box.querySelectorAll('button:not([disabled]), input:not([disabled]), label[for], [href]')].filter((x) => x.offsetParent !== null) : [];
      if (!all.length) return;
      const first = all[0], last = all[all.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || at === box)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !box.contains(at))) { e.preventDefault(); first.focus(); }
      return;
    }
    if (sheet || e.ctrlKey || e.metaKey || e.altKey) return;
    if (view === 'span' && span) {
      // sayı hafızası: rakamlar, Geri tuşu ve Enter
      if (/^[0-9]$/.test(e.key)) spanKey(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); spanDel(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (span.phase === 'type') spanOk(); else spanNext(); }
      return;
    }
    if (view !== 'quiz') return;
    const sc = cur();
    if (sc && sc.serit && sc.chosen == null && !sc.intro) {
      // sayı şeridi: rakamlar yazar, Geri siler, Enter onaylar
      if (/^[0-9]$/.test(e.key)) { seritYaz(e.key); return; }
      if (e.key === 'Backspace') { e.preventDefault(); seritYaz('sil'); return; }
      if (e.key === 'Enter') { e.preventDefault(); seritTamam(); return; }
    }
    if (sc && sc.dokun && sc.chosen == null && e.key === 'Enter' && sc.secili != null) { e.preventDefault(); kareTamam(); return; }
    if (sc && (sc.serit || sc.dokun) && sc.chosen == null) return;   // şık harfleriyle cevap verilmez
    const k = e.key.toLowerCase();
    const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
    if (k.length === 1 && i >= 0) { pick(i); return; }
    if (e.key === 'Enter' && document.activeElement === document.body) next();
  });

  if ('speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined') {
    findVoice();
    if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', findVoice);
  }

  render();   // hesap durumu gelene kadar "Yükleniyor"; giriş yoksa giriş ekranı

  // otomatik denetimler için
  window.BilsemApp = { startIki: startIki, startPractice: startPractice, startDaily: startDaily, startExam: startExam, startProva: startProva, startSpan: spanStart, state: () => ({ view: view, ses: ses, span: span, sheet: sheet, asama: asama }) };
})();
