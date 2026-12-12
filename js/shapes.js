/* Şekil çizimleri ve görsel standart ("kil dili"). Her şey SVG metni üretir; DOM gerekmez.

   GÖRSEL STANDART: soru ve şık görsellerinin bütün renkleri, çizgi kalınlıkları, köşe ve gölge kuralları
   bu dosyadadır (STIL, COLORS ve aşağıdaki yardımcılar). Üreteç dosyaları (gen-*.js) renk kodu yazmaz;
   tests/stil.test.js bunu denetler. Kurallar:
   - Işık hep yukarıdan gelir: her kil parçanın üstü parlak (bz-gloss), altında koyu bir dudak (bz-lip) vardır.
     Şekil dönse ya da aynalansa da dudak ekranda aşağıda kalır.
   - Kenar çizgisi siyah değil, dolgunun koyu tonudur (COLORS[..].edge). Mürekkep (STIL.ink) yalnız yazıda,
     gölge resimlerinde ve ince yapı çizgilerinde kullanılır.
   - Malzemeler: kil (6 renk), kutu ve tahta (krem), soru işareti kutusu (sarı, kesik çizgili), kâğıt (hardal),
     cam ve su (mavi), yön ve eksen işaretleri (turuncu).
   - Soru kâğıdı açık ve koyu temada aynı (açık) kalır; bu yüzden görseller tek palet kullanır.
   - Deneme sınavında (html.exam-on) css dudakları ve parlaklığı gizler: aynı şekiller süssüz görünür. */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};
  const r1 = (v) => Math.round(v * 10) / 10;

  const STIL = {
    ink: '#2b2048', inkDeep: '#140c2c', soft: '#6f5d78', white: '#ffffff',
    tile: '#fffaf0', tileLine: '#dcc4a2', tileLip: '#d6b990',          // şekil kutusu
    board: '#f3dfc0', boardLine: '#d3b68b',                             // tablo ve oyun tahtası zemini
    hi: '#fff1c4', hiLine: '#e09a00', hiInk: '#b87400',                 // soru işareti kutusu, başlangıç karesi
    accent: '#f08c00',                                                  // yön oku, katlama ve simetri çizgisi
    paper: '#ffe08a', paperLine: '#c9982a', paperGrid: '#e3bc52',       // katlanan kâğıt, küp açılımı
    glass: '#dcebff', glassLine: '#4d8fdd', water: '#2f9be1',           // ayna, şeffaf kâğıt, su
    W: { hair: 1.5, thin: 2.5, line: 3.5, bold: 5, sekil: 2.6 },   // sekil: şekil kenarı (Sinan 2026-12-12: bir tık ince, eskiden line)                    // çizgi kalınlıkları (100 birimlik kutuya göre)
    R: 0.2,                                                             // kutu köşe yuvarlaklığı (kenarın oranı)
    LIP: 4,                                                             // şeklin altındaki dudak (100 birimlik kutuda)
  };
  const INK = STIL.ink;

  /* fill: dolgu, edge: kenar ve dudak (dolgunun koyu tonu), tint: açık ton (çizgili dolgu, şifreli kutu) */
  const COLORS = {
    red: { name: 'kırmızı', fill: '#f0525f', edge: '#b02c42', tint: '#ffd6da' },
    blue: { name: 'mavi', fill: '#3f8ef5', edge: '#1f57b4', tint: '#d3e5ff' },
    yellow: { name: 'sarı', fill: '#ffd23a', edge: '#c08a0c', tint: '#fff1b8' },
    green: { name: 'yeşil', fill: '#37c06b', edge: '#1a8345', tint: '#cff2dc' },
    purple: { name: 'mor', fill: '#a467f0', edge: '#6c3ab8', tint: '#e8dbff' },
    orange: { name: 'turuncu', fill: '#ff9636', edge: '#c05c17', tint: '#ffe2c4' },
  };
  const COLOR_IDS = Object.keys(COLORS);
  const TONE_INK = { fill: STIL.ink, edge: STIL.ink, tint: '#cfc8dc', flat: true };       // gölge resmi: düz, tek renk
  const TONE_BLACK = { fill: STIL.ink, edge: STIL.inkDeep, tint: '#cfc8dc' };            // siyah kare
  const TONE_PAPER = { fill: STIL.paper, edge: STIL.paperLine, tint: '#fff3c9' };
  /* Kil nesnelerin (js/nesne.js) malzeme tonları: soru renkleri (COLORS) değildir, şıklar bunlarla ayrılmaz. */
  const MAT = {
    brown: { fill: '#b8743f', edge: '#7a4520', tint: '#ecd2b8' },     // sap, gövde, ayı
    cream: { fill: '#ffe3b3', edge: '#c99a55', tint: '#fff3dc' },     // ağız, karın, duvar
    white: { fill: '#fbf8f2', edge: '#9d93ad', tint: '#ffffff' },     // tavşan, bulut, yelken
    gray: { fill: '#aab3c6', edge: '#5f6a85', tint: '#e3e7ef' },      // fare, fil, tekerlek göbeği
    pink: { fill: '#ff9ec4', edge: '#c9568a', tint: '#ffe0ec' },      // kulak içi, burun
    dark: { fill: '#4a3f5c', edge: '#231a33', tint: '#bdb5c9' },      // panda kulağı, tekerlek, şapka
  };
  /* renk adı ya da hazır ton nesnesi -> ton */
  const toneDuz = (c) => (typeof c === 'object' ? c : c === 'ink' ? TONE_INK : c === 'black' ? TONE_BLACK : c === 'paper' ? TONE_PAPER : COLORS[c] || MAT[c]);
  /* Stil kaplaması açıksa (aşağıda RESIM.kaplama) altı soru rengi düz boya yerine seçili stilin dokusuyla boyanır. */
  const KAPLI = {};
  const tone = (c) => {
    const t = toneDuz(c), st = typeof c === 'string' && COLORS[c] ? kaplamaStil() : null;
    if (!st) return t;
    const k = st + '-' + c, bilgi = RESIM.stiller[st];
    return KAPLI[k] || (KAPLI[k] = { name: t.name, fill: 'url(#bz-sk-' + k + ')', edge: (bilgi.kenar && bilgi.kenar[c]) || t.edge, tint: t.tint, duz: t.fill, stil: st });
  };

  function polyPts(n, R, rot) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = ((rot || 0) + (i * 360) / n - 90) * Math.PI / 180;
      pts.push(r1(R * Math.cos(a)) + ',' + r1(R * Math.sin(a)));
    }
    return pts.join(' ');
  }
  function starPts(R, r) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i * 36 - 90) * Math.PI / 180, rad = i % 2 ? r : R;
      pts.push(r1(rad * Math.cos(a)) + ',' + r1(rad * Math.sin(a)));
    }
    return pts.join(' ');
  }

  /* sym: şekil kaç derecede bir kendisiyle aynı görünür (90'ın katlarıyla döndürmede). */
  const SHAPES = {
    circle: { name: 'daire', gen: 'dairenin', abl: 'daireden', sym: 90, d: '<circle r="36"/>' },
    square: { name: 'kare', gen: 'karenin', abl: 'kareden', sym: 90, d: '<rect x="-32" y="-32" width="64" height="64" rx="9"/>' },
    triangle: { name: 'üçgen', gen: 'üçgenin', abl: 'üçgenden', sym: 360, d: '<path d="M0 -38L35 24L-35 24Z"/>' },
    diamond: { name: 'baklava', gen: 'baklavanın', abl: 'baklavadan', sym: 180, d: '<path d="M0 -40L27 0L0 40L-27 0Z"/>' },
    pentagon: { name: 'beşgen', gen: 'beşgenin', abl: 'beşgenden', sym: 360, d: '<polygon points="' + polyPts(5, 38) + '"/>' },
    hexagon: { name: 'altıgen', gen: 'altıgenin', abl: 'altıgenden', sym: 180, d: '<polygon points="' + polyPts(6, 38) + '"/>' },
    star: { name: 'yıldız', gen: 'yıldızın', abl: 'yıldızdan', sym: 360, d: '<polygon points="' + starPts(40, 17) + '"/>' },
    heart: { name: 'kalp', gen: 'kalbin', abl: 'kalpten', sym: 360, d: '<path d="M0 33C-14 21-38 7-38-12C-38-26-27-34-16-34C-8-34-2-29 0-23C2-29 8-34 16-34C27-34 38-26 38-12C38 7 14 21 0 33Z"/>' },
    plus: { name: 'artı', gen: 'artının', abl: 'artıdan', sym: 90, d: '<path d="M-12 -36H12V-12H36V12H12V36H-12V12H-36V-12H-12Z"/>' },
    arrow: { name: 'ok', gen: 'okun', abl: 'oktan', sym: 360, d: '<path d="M0 -40L32 -4H14V38H-14V-4H-32Z"/>' },
    moon: { name: 'ay', gen: 'ayın', abl: 'aydan', sym: 360, d: '<path d="M18 -36A36 36 0 0 0 18 36A44 44 0 0 1 18 -36Z"/>' },
    drop: { name: 'damla', gen: 'damlanın', abl: 'damladan', sym: 360, d: '<path d="M0 -40C8 -24 26 -6 26 12A26 26 0 0 1 -26 12C-26 -6 -8 -24 0 -40Z"/>' },
    semi: { name: 'yarım daire', gen: 'yarım dairenin', abl: 'yarım daireden', sym: 360, d: '<path d="M-36 18A36 36 0 0 1 36 18Z"/>' },
    pac: { name: 'dilimli daire', gen: 'dilimli dairenin', abl: 'dilimli daireden', sym: 360, d: '<path d="M0 0L31 -18A36 36 0 1 0 31 18Z"/>' },
    flag: { name: 'bayrak', gen: 'bayrağın', abl: 'bayraktan', sym: 360, chiral: true, d: '<path d="M-22 -40H-13V-36L26 -20L-13 -4V40H-22Z"/>' },
    ell: { name: 'L şekli', gen: 'L şeklinin', abl: 'L şeklinden', sym: 360, chiral: true, d: '<path d="M-28 -38H-4V14H30V38H-28Z"/>' },
  };

  /* Küçük boyda birbirine karışan şekiller: aynı soruda birlikte kullanılmaz. */
  const CLASH = [['pentagon', 'hexagon'], ['circle', 'pac'], ['moon', 'semi'], ['drop', 'heart'], ['moon', 'drop']];
  const clashes = (list) => CLASH.some((c) => list.indexOf(c[0]) >= 0 && list.indexOf(c[1]) >= 0);
  /* Havuzdan n şekil: karışan çift birlikte gelmez. */
  function pickShapes(rng, pool, n) {
    for (let t = 0; t < 300; t++) { const s = rng.sample(pool, n); if (!clashes(s)) return s; }
    throw new Error('karışmayan şekil seçilemedi');
  }
  /* Renk körlüğünde karışan renk çiftleri (kırmızı-yeşil, mavi-mor, kırmızı-turuncu). Renk tek ayırt edici
     olduğunda bu çiftler aynı soruda kullanılmaz; en çok 4 renk böyle seçilebilir (daha çoğu için ikinci ipucu ekle). */
  const CB_CLASH = [['red', 'green'], ['blue', 'purple'], ['red', 'orange']];
  const cbClashes = (list) => CB_CLASH.some((c) => list.indexOf(c[0]) >= 0 && list.indexOf(c[1]) >= 0);
  function pickColors(rng, n, pool) {
    for (let t = 0; t < 300; t++) { const s = rng.sample(pool || COLOR_IDS, n); if (!cbClashes(s)) return s; }
    throw new Error('renk körlüğüne uygun renk seçilemedi');
  }

  const SIZE_NAMES = { 1: 'büyük', 0.72: 'orta boy', 0.46: 'küçük' };
  const FILL_NAMES = { solid: 'içi dolu', empty: 'içi boş', stripe: 'çizgili', half: 'yarısı boyalı', dots: 'benekli' };

  /* Dönmüş ya da aynalanmış bir parçanın kendi eksenlerinde "ekranın aşağısı" ve parlaklık yönü.
     Dönen: { dx, dy: aşağı yön birim vektörü, gl: parlaklık geçişinin kimliği } */
  function light(rot, mirror) {
    const a = (rot || 0) * Math.PI / 180, dx = (mirror ? -1 : 1) * Math.sin(a), dy = Math.cos(a);
    const k = ((Math.round(Math.atan2(-dy, -dx) / (Math.PI / 4)) % 8) + 8) % 8;
    return { dx: dx, dy: dy, gl: 'url(#bz-gl-' + k + ')' };
  }
  const UP = light(0, false).gl;

  /* ---------- Resim şekiller (2026-12-11) ----------
     Bölüm şekillerinin çoğu (js/sekil-ek.js) Canva'nın çizdiği hazır resimdir: assets/sekil/<kimlik>-<renk>[-<dolgu>].webp,
     256×256, saydam zemin, şekil ortada ve en uzun kenarı karenin %92'si. Şeklin img alanı hangi renk ve dolgu hâllerinin
     bulunduğunu söyler: { renk: null (altısı) | ['yellow'], dolgu: ['bos', 'cizgi', ...], ic: [dx, dy] (içe konan şeklin merkezi) }.
     Işık parlaması resme gömülü olduğu için resim yalnız gerekiyorsa aynalanır (sağı solu farklı şekil ya da yarısı boyalı)
     ve dönme simetrisi kadar döndürülmez: yoksa yalnız parlamanın yeri değişir, istenmeyen bir ipucu olur.
     RESIM.gomulu: tek dosya önizlemede { 'ad.webp': 'data:...' } (tools/tek-dosya.js). */
  const RESIM = { kok: 'assets/sekil/', v: 1, gomulu: null, stil: null, stiller: {}, kaplama: false };
  /* Stil kaplaması (2026-12-12, Sinan: "sıradaki bölüme geçince seçili stil kayboluyor"): vektör çizilen her şey (Örüntü, Tablo,
     Benzetme ve Desen şekilleri, ızgara kareleri, küpler, ipler) hazır resim olamaz: dolgu, kenar, dönme ve sayı kuralları tam
     geometri ister. RESIM.kaplama açıkken bunlar seçili stilin dokusuyla boyanır: assets/stil/<stil>/doku-<renk>.webp
     (tools/stil-doku.py üretir; renkler Canva stil çizimlerinden ölçülür), kenar rengi RESIM.stiller[stil].kenar.
     Yalnız şekil deneme modu (js/deneme-modu.js) ve paneli açar; Enes'in ekranında kapalıdır.
     KAPLAMA: stilin vektör şekle kattığı ayrıntılar. kenar: kenar çizgisi kalınlığı; mat: parlaklık yok; dudak: false ise alt dudak yok;
     ic: şeklin içinde, kenarı izleyen şeritler [renk ('kenar' | 'doku' | renk kodu), kalınlık, opaklık, kesik çizgi]. */
  const KAPLAMA = {
    ahsap: { kenar: 2.6, ic: [['#000000', 9, 0.14], ['#ffffff', 3.5, 0.2]] },                                     // oyma kenar
    kagit: { kenar: 4.4, mat: true, ic: [['#ffffff', 3, 0.28]] },                                                    // altta koyu ikinci kat kâğıt
    kece: { kenar: 2.3, ic: [['#fff6dc', 13.5, 0.9, '5.5 4.5'], ['doku', 10.5, 1], ['#000000', 5, 0.12]] },          // dikiş izi (kesik şerit, üstü dokuyla örtülür)
    kil: { kenar: 2.3, ic: [['#000000', 11, 0.1]] },                                                                 // yumuşak, tombul
    bilimsel: { kenar: 3, ic: [['#000000', 9, 0.22], ['#ffffff', 2.5, 0.35]] },                                    // koyu mürekkep kenar
    editoryal: { kenar: 2, mat: true, dudak: false, ic: [['kenar', 10, 0.28], ['kenar', 4, 0.32]] },             // suluboya: kenarda biriken boya
  };
  const kaplamaStil = () => { const st = !RESIM.gomulu && RESIM.kaplama && RESIM.stil && RESIM.stiller[RESIM.stil]; return st && st.doku && KAPLAMA[RESIM.stil] ? RESIM.stil : null; };
  /* Doku desenleri ve çizgili/benekli örtüler: sayfaya bir kez konur (deneme modu ve panel bütün stiller, Enes'in ekranı yalnız kendi stili: kaplamaDefs('kagit')).
     Desende resmin altında düz renk var: doku resmi yüklenmezse (çevrimdışı, eski tarayıcı) şekil saydam kalmaz. */
  function kaplamaDefs(yalniz) {
    let out = '';
    Object.keys(RESIM.stiller).forEach((st) => {
      if (yalniz && st !== yalniz) return;
      if (!RESIM.stiller[st].doku || !KAPLAMA[st]) return;
      COLOR_IDS.forEach((c) => {
        // karo şeklin merkezini ortalar (şekil -40..40): ek yeri şeklin içinden geçmez; resim yarım birim taşar ki ek yerinde çizgi kalmasın
        out += '<pattern id="bz-sk-' + st + '-' + c + '" x="-64" y="-64" width="128" height="128" patternUnits="userSpaceOnUse">' +
          '<rect x="-1" y="-1" width="130" height="130" fill="' + COLORS[c].fill + '"/>' +
          '<image href="assets/stil/' + st + '/doku-' + c + '.webp?v=' + RESIM.v + '" x="-0.5" y="-0.5" width="129" height="129" preserveAspectRatio="none"/></pattern>';
      });
    });
    COLOR_IDS.forEach((c) => {
      out += '<pattern id="bz-ost-' + c + '" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect x="6" width="6" height="12" fill="' + COLORS[c].tint + '"/></pattern>' +
        '<pattern id="bz-odt-' + c + '" width="16" height="16" patternUnits="userSpaceOnUse"><path fill-rule="evenodd" fill="' + COLORS[c].tint + '" d="M0 0H16V16H0ZM4 .4a3.6 3.6 0 1 0 .01 0ZM12 8.4a3.6 3.6 0 1 0 .01 0Z"/></pattern>';
    });
    return '<svg class="bz-defs bz-kaplama" width="0" height="0" aria-hidden="true" focusable="false"><defs>' + out + '</defs></svg>';
  }
  /* Stil denemesi (2026-12-12, şekil deneme paneli): RESIM.stil seçili stilin anahtarıysa ve o şeklin o stilde çizimi varsa
     (RESIM.stiller[stil].sekil, js/stil-resim.js) resim assets/stil/<stil>/ altından gelir; yoksa düz görünüm. */
  const stilKok = (id) => {
    const st = RESIM.stil && RESIM.stiller[RESIM.stil];
    return st && st.sekil && st.sekil.indexOf(id) >= 0 ? 'assets/stil/' + RESIM.stil + '/' : null;
  };
  const DOLGU_AD = { solid: '', empty: 'bos', stripe: 'cizgi', half: 'yari', dots: 'nokta' };
  const resimAdi = (id, renk, dolgu) => id + '-' + renk + (dolgu ? '-' + dolgu : '') + '.webp';
  const resimAdres = (ad) => (RESIM.gomulu && RESIM.gomulu[ad]) || RESIM.kok + ad + '?v=' + RESIM.v;
  /* Bu şeklin bu dolguyla çizilebilir mi? Vektör şekiller her dolguyu çizer; resim şekilde o hâlin resmi olmalı. */
  function dolguVar(shape, fill) {
    const im = SHAPES[shape].img;
    if (!im) return true;
    const d = DOLGU_AD[fill || 'solid'];
    return d === '' || (d != null && im.dolgu.indexOf(d) >= 0);
  }
  /* Üstveriden bütün resim dosyalarının adları (test ve önbellek için). */
  function resimListesi() {
    const out = [];
    Object.keys(SHAPES).forEach((k) => {
      const im = SHAPES[k].img;
      if (!im) return;
      (im.renk || COLOR_IDS).forEach((c) => [''].concat(im.dolgu).forEach((d) => out.push(resimAdi(k, c, d))));
    });
    return out;
  }
  /* Önbelleğe alınacak resim adresleri: seçili stilde çizimi olan şekil stil klasöründen (sw.js, index.html). */
  function resimYollari() {
    const out = resimListesi().map((ad) => {
      const id = ad.replace(/-(red|blue|yellow|green|purple|orange)(-[a-z]+)?\.webp$/, '');
      return (stilKok(id) || RESIM.kok) + ad + '?v=' + RESIM.v;
    });
    const kst = kaplamaStil();   // kaplama açıksa stilin doku karoları da (çevrimdışı açılışta vektör şekiller de stilli)
    if (kst) COLOR_IDS.forEach((c) => out.push('assets/stil/' + kst + '/doku-' + c + '.webp?v=' + RESIM.v));
    return out;
  }
  /* Bir HTML parçasındaki şekil resmi adresleri (sürüm damgası olmadan): ['assets/sekil/at-red.webp', ...] */
  function resimAdresleri(html) {
    return (String(html).match(/assets\/sekil\/[^"'?#)\s]+/g) || []);
  }
  /* Resim şeklin tek bir hâli: <image>. İstenen renk ya da dolgu yoksa hata (sessizce başka hâl çizilmez). */
  function resim(shape, color, dolgu) {
    const im = SHAPES[shape].img;
    if (typeof color !== 'string' || !COLORS[color] || (im.renk && im.renk.indexOf(color) < 0)) {
      throw new Error(SHAPES[shape].name + ' şeklinin ' + (COLORS[color] ? COLORS[color].name : String(color)) + ' renkte resmi yok');
    }
    if (dolgu && im.dolgu.indexOf(dolgu) < 0) throw new Error(SHAPES[shape].name + ' şeklinin "' + dolgu + '" dolgulu resmi yok');
    const ad = resimAdi(shape, color, dolgu), sk = RESIM.gomulu ? null : stilKok(shape);   // tek dosya önizlemede gömülü düz resim
    return '<image href="' + (sk ? sk + ad + '?v=' + RESIM.v : resimAdres(ad)) + '" x="-43" y="-43" width="86" height="86"/>';
  }
  /* İçe konan küçük şekil (dış şeklin kendi ekseninde, ic noktasında, 0.36 boyda). Dönüşü iç şeklin simetrisine göre indirgenir. */
  function icSekil(inner, dis) {
    const ish = SHAPES[inner.shape], c = (dis.img && dis.img.ic) || [0, 0];
    const rot = ((((inner.rot || 0) % ish.sym) + ish.sym) % ish.sym);
    const t = (c[0] || c[1] ? 'translate(' + c[0] + ' ' + c[1] + ') ' : '') + (rot ? 'rotate(' + rot + ') ' : '') + 'scale(0.36)';
    if (ish.img) return '<g transform="' + t + '">' + resim(inner.shape, inner.color, '') + '</g>';
    const ic = tone(inner.color);
    return '<g transform="' + t + '" fill="' + ic.fill + '" stroke="' + ic.edge + '" stroke-width="9">' + ish.d + '</g>';
  }
  /* Resim şeklin çizimi: one() ile aynı tarif (shape, color, fill, size, rot, mirror, inner, cerceve). */
  function oneResim(f) {
    const sh = SHAPES[f.shape], size = f.size || 1;
    if (f.cerceve === 'cift' || f.cerceve === 'kesik') throw new Error(sh.name + ' şeklinin ' + CERCEVE_ADI[f.cerceve] + ' resmi yok');
    let dolgu = DOLGU_AD[f.fill || 'solid'];
    if (dolgu == null) throw new Error(sh.name + ' şekli için bilinmeyen dolgu: ' + f.fill);
    if (f.inner) {
      if (dolgu !== '') throw new Error(sh.name + ' şeklinin içine şekil konunca içi dolu olmalı');
      dolgu = 'duz';
    }
    const sym = f.fill === 'half' ? 360 : sh.sym, rot = (((f.rot || 0) % sym) + sym) % sym;
    const mir = !!f.mirror && (sh.chiral || f.fill === 'half');
    const t = [];
    if (rot) t.push('rotate(' + rot + ')');
    if (mir || size !== 1) t.push('scale(' + (mir ? -size : size) + ' ' + size + ')');
    return '<g' + (t.length ? ' transform="' + t.join(' ') + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round">' +
      resim(f.shape, f.color, dolgu) + (f.inner ? icSekil(f.inner, sh) : '') + '</g>';
  }

  /* Tek bir şekil; merkez (0,0), yaklaşık 40 birim yarıçap. */
  function one(f) {
    if (SHAPES[f.shape].img) return oneResim(f);
    const sh = SHAPES[f.shape], col = tone(f.color), size = f.size || 1, L = light(f.rot, f.mirror);
    const lip = ' class="bz-lip" transform="translate(' + r1(L.dx * STIL.LIP) + ' ' + r1(L.dy * STIL.LIP) + ')"';
    const K = col.stil ? KAPLAMA[col.stil] : null;
    let body;
    if (K && (!f.fill || f.fill === 'solid' || f.fill === 'stripe' || f.fill === 'dots') && f.cerceve !== 'kesik') {
      // stil kaplaması: doku gövde, (çizgili/benekli ise) açık ton örtü, stilin iç şeritleri, en üstte kenar çizgisi
      const ic = K.ic.map((k) => '<g clip-path="url(#bz-in-' + f.shape + ')" fill="none" stroke="' + (k[0] === 'kenar' ? col.edge : k[0] === 'doku' ? col.fill : k[0]) +
        '" stroke-width="' + k[1] + '"' + (k[2] < 1 ? ' stroke-opacity="' + k[2] + '"' : '') + (k[3] ? ' stroke-dasharray="' + k[3] + '" stroke-linecap="butt"' : '') + '>' + sh.d + '</g>').join('');
      body = (K.dudak === false ? '' : '<g' + lip + ' fill="' + col.edge + '" stroke="' + col.edge + '" stroke-width="' + K.kenar + '">' + sh.d + '</g>') +
        '<g fill="' + col.fill + '">' + sh.d + '</g>' +
        (f.fill === 'stripe' || f.fill === 'dots' ? '<g fill="url(#bz-o' + (f.fill === 'stripe' ? 'st' : 'dt') + '-' + f.color + ')">' + sh.d + '</g>' : ic) +
        '<g fill="none" stroke="' + col.edge + '" stroke-width="' + K.kenar + '">' + sh.d + '</g>' +
        (K.mat ? '' : '<g class="bz-gloss" fill="' + L.gl + '">' + sh.d + '</g>');
    } else if (f.fill === 'empty') {
      // içi boş: koyu kenarlı renkli halka; sarı gibi açık renkler de seçilir
      body = '<g' + lip + ' fill="none" stroke="' + col.edge + '" stroke-width="11">' + sh.d + '</g>' +
        '<g fill="' + STIL.tile + '" stroke="' + col.edge + '" stroke-width="11">' + sh.d + '</g><g fill="none" stroke="' + col.fill + '" stroke-width="6.5">' + sh.d + '</g>';
    } else if (f.fill === 'half') {
      // yarısı boyalı: açık ton gövde, sol yarısı renkli (şekille birlikte döner; yönü de bir özelliktir)
      body = '<g' + lip + ' fill="' + col.edge + '" stroke="' + col.edge + '" stroke-width="' + STIL.W.sekil + '">' + sh.d + '</g>' +
        '<g fill="' + col.tint + '">' + sh.d + '</g><g clip-path="url(#bz-half)" fill="' + col.fill + '">' + sh.d + '</g>' +
        '<g fill="none" stroke="' + col.edge + '" stroke-width="' + STIL.W.sekil + '">' + sh.d + '</g>' +
        '<path d="M0 -46V46" stroke="' + col.edge + '" stroke-width="' + STIL.W.thin + '" clip-path="url(#bz-in-' + f.shape + ')"/>' +
        '<g class="bz-gloss" fill="' + L.gl + '">' + sh.d + '</g>';
    } else {
      const fill = f.fill === 'stripe' ? 'url(#bz-st-' + f.color + ')' : f.fill === 'dots' ? 'url(#bz-dt-' + f.color + ')' : col.fill;
      body = '<g' + lip + ' fill="' + col.edge + '" stroke="' + col.edge + '" stroke-width="' + STIL.W.sekil + '">' + sh.d + '</g>' +
        '<g fill="' + fill + '" stroke="' + col.edge + '" stroke-width="' + STIL.W.sekil + '">' + sh.d + '</g>' +
        (col.flat ? '' : '<g class="bz-gloss" fill="' + L.gl + '">' + sh.d + '</g>');
    }
    const t = [];
    if (f.rot) t.push('rotate(' + f.rot + ')');
    if (f.mirror || size !== 1) t.push('scale(' + (f.mirror ? -size : size) + ' ' + size + ')');
    /* Çerçeve türü: çift kenar (içte ikinci kenar çizgisi) ya da kesik kenar (açık gövde, kesik çizgi). */
    if (f.cerceve === 'cift') body += '<g transform="scale(0.7)" fill="none" stroke="' + col.edge + '" stroke-width="' + r1(STIL.W.bold / 0.7) + '">' + sh.d + '</g>';
    else if (f.cerceve === 'kesik') {
      body = '<g' + lip + ' fill="none" stroke="' + col.edge + '" stroke-width="9" stroke-dasharray="11 8">' + sh.d + '</g>' +
        '<g fill="' + col.tint + '" stroke="' + col.edge + '" stroke-width="9" stroke-dasharray="11 8">' + sh.d + '</g>';
    }
    const inner = f.inner ? icSekil(f.inner, sh) : '';
    return '<g' + (t.length ? ' transform="' + t.join(' ') + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round">' + body + inner + '</g>';
  }

  /* ---------- Yeni şekil aileleri (araştırma raporu S-04, ilk dalga) ----------
     Hepsi 100×100 kutuda, merkez (50, 50), kil dilinde (koyu kenar, dudak, parlaklık). Bir şekil { aile, ... } ile
     tarif edilir; fig, key ve name bu aileleri tanır. Anahtar her özelliği ayrı alanda taşır (sızıntı testi).
     - ceyrek: daire ya da kare dört dilime bölünür; d: [sol üst, sağ üst, sağ alt, sol alt] (1 boyalı, 0 boş)
     - demet: n (1-5) paralel çizgi; yon: 0 yatay, 90 dikey, 45 sola yatık (\\), 135 sağa yatık (/)
     - nokta: 3×3 yerde dolu noktalar; on: 9 elemanlı 0/1 dizisi (satır satır); boş yerler soluk halka
     - yol: 3×3 sabit nokta ve aralarındaki kalın bağlantılar; e: 12 elemanlı 0/1 dizisi (YOL_KENAR)
     Çerçeve türü (dördüncü aile) ayrı bir aile değil, bütün şekillere eklenen bir özelliktir: f.cerceve 'cift' ya da 'kesik'. */
  const CEYREK_YOL = {
    circle: ['M50 50H10A40 40 0 0 1 50 10Z', 'M50 50V10A40 40 0 0 1 90 50Z', 'M50 50H90A40 40 0 0 1 50 90Z', 'M50 50V90A40 40 0 0 1 10 50Z'],
    square: ['M50 50V13H22A9 9 0 0 0 13 22V50Z', 'M50 50V13H78A9 9 0 0 1 87 22V50Z', 'M50 50H87V78A9 9 0 0 1 78 87H50Z', 'M50 50H13V78A9 9 0 0 0 22 87H50Z'],
  };
  const CEYREK_DIS = { circle: '<circle cx="50" cy="50" r="40"/>', square: '<rect x="13" y="13" width="74" height="74" rx="9"/>' };
  const YON_ADI = { 0: 'yatay', 90: 'dikey', 45: 'sola yatık', 135: 'sağa yatık' };   // SVG'de dönüş saat yönünde: 45° \\ , 135° /
  /* Nokta yolunun bağlantıları: [nokta, nokta], noktalar satır satır 0-8. 0-5 yatay (satır başına iki), 6-11 dikey. */
  const YOL_KENAR = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [1, 4], [2, 5], [3, 6], [4, 7], [5, 8]];
  const AILE = {
    ceyrek: {
      draw(f) {
        const col = tone(f.color), dis = CEYREK_DIS[f.base], sira = CEYREK_YOL[f.base];   // sol üst, sağ üst, sağ alt, sol alt
        return '<g stroke-linejoin="round" stroke-linecap="round">' +
          '<g transform="translate(0 ' + STIL.LIP + ')" fill="' + col.edge + '">' + dis + '</g>' +
          '<g fill="' + STIL.tile + '">' + dis + '</g>' +
          sira.map((d, i) => (f.d[i] ? '<path d="' + d + '" fill="' + col.fill + '"/>' : '')).join('') +
          '<path d="M50 ' + (f.base === 'circle' ? 10 : 13) + 'V' + (f.base === 'circle' ? 90 : 87) + 'M' + (f.base === 'circle' ? 10 : 13) + ' 50H' + (f.base === 'circle' ? 90 : 87) + '" stroke="' + col.edge + '" stroke-width="' + STIL.W.line + '"/>' +
          '<g fill="none" stroke="' + col.edge + '" stroke-width="' + STIL.W.bold + '">' + dis + '</g></g>';
      },
      key: (f) => ['ceyrek', f.base, f.color, f.d.join('')].join('|'),
      name: (f) => 'dört diliminden ' + f.d.filter(Boolean).length + ' tanesi boyalı ' + COLORS[f.color].name + ' ' + (f.base === 'circle' ? 'daire' : 'kare'),
    },
    demet: {
      draw(f) {
        const col = tone(f.color), gap = 13, L = 58, y0 = -((f.n - 1) * gap) / 2;
        let lines = '';
        for (let i = 0; i < f.n; i++) lines += 'M-' + L / 2 + ' ' + r1(y0 + i * gap) + 'H' + L / 2;
        const g = (dy, stroke, w) => '<path transform="translate(0 ' + dy + ')" d="' + lines + '" stroke="' + stroke + '" stroke-width="' + w + '"/>';
        // çizgiler dönse de dudak ekranda aşağıda kalır: dönüş içteki gruba, kaydırma dıştakine
        return '<g transform="translate(50 50)" fill="none" stroke-linecap="round"><g transform="translate(0 3)"><g transform="rotate(' + f.yon + ')">' + g(0, col.edge, 10) + '</g></g>' +
          '<g transform="rotate(' + f.yon + ')">' + g(0, col.edge, 10) + g(0, col.fill, 5) + '</g></g>';
      },
      key: (f) => ['demet', f.color, f.n, f.yon].join('|'),
      name: (f) => f.n + ' ' + YON_ADI[f.yon] + ' ' + COLORS[f.color].name + ' çizgi',
    },
    nokta: {
      draw(f) {
        const col = tone(f.color), P = [26, 50, 74];
        let out = '<g stroke-linejoin="round">';
        f.on.forEach((v, i) => {
          const x = P[i % 3], y = P[Math.floor(i / 3)];
          out += v ? '<circle cx="' + x + '" cy="' + (y + 2.5) + '" r="10" fill="' + col.edge + '"/><circle cx="' + x + '" cy="' + y + '" r="10" fill="' + col.fill + '" stroke="' + col.edge + '" stroke-width="' + STIL.W.thin + '"/>'
            : '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + STIL.tileLine + '"/>';
        });
        return out + '</g>';
      },
      key: (f) => ['nokta', f.color, f.on.join('')].join('|'),
      name: (f) => f.on.filter(Boolean).length + ' ' + COLORS[f.color].name + ' noktalı düzen',
    },
    /* Nokta yolu (beşinci aile, 2026-12-10): 3×3 sabit nokta; komşu noktalar arasında kalın kil bağlantılar (köşegen yok).
       e: 12 elemanlı 0/1 dizisi, YOL_KENAR sırasıyla (önce 6 yatay, sonra 6 dikey bağlantı). Noktalar hep görünür. */
    yol: {
      draw(f) {
        const col = tone(f.color), P = [22, 50, 78];
        let d = '';
        YOL_KENAR.forEach((k, i) => { if (f.e[i]) d += 'M' + P[k[0] % 3] + ' ' + P[Math.floor(k[0] / 3)] + 'L' + P[k[1] % 3] + ' ' + P[Math.floor(k[1] / 3)]; });
        const yol = d ? '<path transform="translate(0 3)" d="' + d + '" stroke="' + col.edge + '" stroke-width="15"/><path d="' + d + '" stroke="' + col.edge + '" stroke-width="15"/>' +
          '<path d="' + d + '" stroke="' + col.fill + '" stroke-width="9"/><path class="bz-gloss" d="' + d + '" stroke="' + STIL.white + '" stroke-opacity=".35" stroke-width="2.5" transform="translate(0 -1.5)"/>' : '';
        let dots = '';
        for (let i = 0; i < 9; i++) dots += '<circle cx="' + P[i % 3] + '" cy="' + P[Math.floor(i / 3)] + '" r="6" fill="' + STIL.tile + '" stroke="' + INK + '" stroke-width="' + STIL.W.thin + '"/>';
        return '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + yol + '</g>' + dots;
      },
      key: (f) => ['yol', f.color].concat(f.e).join('|'),   // her bağlantı ayrı alanda (sızıntı ölçüsü bağlantı bağlantı karşılaştırır)
      name: (f) => f.e.filter(Boolean).length + ' bağlantılı ' + COLORS[f.color].name + ' nokta yolu',
    },
  };
  const CERCEVE_ADI = { tek: '', cift: 'çift kenarlı', kesik: 'kesik kenarlı' };

  const COUNT_LAYOUT = {
    1: { s: 1, pos: [[0, 0]] },
    2: { s: 0.5, pos: [[-23, 0], [23, 0]] },
    3: { s: 0.46, pos: [[0, -21], [-23, 19], [23, 19]] },
    4: { s: 0.46, pos: [[-22, -22], [22, -22], [-22, 22], [22, 22]] },
  };

  /* 100x100 kutunun içeriği */
  function fig(f) {
    // kil nesne (js/nesne.js): { obj: 'gunes' } şekil yerine resim
    if (f.obj) return Bilsem.Shapes.Obj.at(f.obj, 6, 6, 88, f.mirror ? { flip: true } : null);
    if (f.aile) return AILE[f.aile].draw(f);
    const L = COUNT_LAYOUT[f.count || 1];
    if (L.pos.length === 1) return '<g transform="translate(50 50)">' + one(f) + '</g>';
    return L.pos.map((p) => '<g transform="translate(' + (50 + p[0]) + ' ' + (50 + p[1]) + ') scale(' + L.s + ')">' + one(f) + '</g>').join('');
  }
  function figAt(f, x, y, s) {
    return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + r1(s) / 100 + ')">' + fig(f) + '</g>';
  }

  /* İki şekil aynı görünüyorsa anahtarları da aynıdır. */
  function key(f) {
    if (f.obj) return 'o|' + f.obj + (f.mirror ? '|m' : '');
    if (f.aile) return AILE[f.aile].key(f);
    const sym = f.fill === 'half' ? 360 : SHAPES[f.shape].sym;   // yarısı boyalı şeklin dönüşü boyalı yarının yönünü değiştirir
    const rot = (((f.rot || 0) % sym) + sym) % sym;
    return [f.shape, f.color, f.fill || 'solid', f.size || 1, rot, f.mirror ? 1 : 0, f.count || 1,
      f.inner ? f.inner.shape + '.' + f.inner.color + (f.inner.rot ? '.' + ((f.inner.rot % SHAPES[f.inner.shape].sym) + SHAPES[f.inner.shape].sym) % SHAPES[f.inner.shape].sym : '') : '-'].concat(f.cerceve ? [f.cerceve] : []).join('|');
  }

  function name(f) {
    if (f.obj) return Bilsem.Shapes.OBJ[f.obj].name;
    if (f.aile) return AILE[f.aile].name(f);
    const parts = [];
    if ((f.count || 1) > 1) parts.push(f.count);
    if (f.size && f.size !== 1) parts.push(SIZE_NAMES[f.size]);
    if (f.fill && f.fill !== 'solid') parts.push(FILL_NAMES[f.fill]);
    if (f.cerceve && CERCEVE_ADI[f.cerceve]) parts.push(CERCEVE_ADI[f.cerceve]);
    parts.push(COLORS[f.color].name, SHAPES[f.shape].name);
    return parts.join(' ');
  }

  function svg(w, h, inner, o) {
    o = o || {};
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" class="' + (o.cls || 'q-svg') + '"' +
      (o.cls ? '' : ' style="max-width:' + Math.round(o.maxW || w) + 'px"') + ' aria-hidden="true">' + inner + '</svg>';
  }
  function figSvg(f) { return svg(100, 100, fig(f), { cls: 'opt-svg' }); }

  /* ---------- yazı ---------- */
  function text(x, y, str, size, o) {
    o = o || {};
    /* başlık yazı tipi (Baloo 2) aynı boyda daha küçük göründüğü için bir miktar büyütülür */
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" dy="0.34em" text-anchor="middle" font-size="' + r1(size * 1.08) + '" font-weight="' + (o.weight || 800) +
      '" fill="' + (o.fill || INK) + '">' + str + '</text>';
  }
  /* yardımcı yazı: başlık, işlem işareti */
  function label(x, y, str, size) { return text(x, y, str, size, { fill: STIL.soft, weight: 700 }); }
  /* vurgulu yazı: adım numarası, dönüş işareti */
  function mark(x, y, str, size) { return text(x, y, str, size, { fill: STIL.hiInk }); }
  function emoji(x, y, ch, size) {
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" dy="0.36em" text-anchor="middle" font-size="' + r1(size) + '">' + ch + '</text>';
  }
  /* koyu yuvarlak içinde açık yazı: adım sırası, tekrar sayısı */
  function badge(x, y, str, r) {
    r = r || 12;
    return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '" fill="' + INK + '" stroke="' + STIL.tile + '" stroke-width="2"/>' + text(x, y, str, r * 1.25, { fill: STIL.white });
  }

  /* ---------- kutular ---------- */
  const rect = (x, y, w, h, rx, rest) => '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(rx) + '" ' + rest + '/>';
  /* Şekil kutusu. o.w, o.h: genişlik ve yükseklik; o.tone: renkli (açık tonlu) kutu; o.back: kapalı kart. */
  function tile(x, y, s, o) {
    o = o || {};
    const w = o.w || s, h = o.h || s, rx = s * STIL.R, lip = Math.max(2, s * 0.035), t = o.tone ? tone(o.tone) : null;
    const fill = o.back ? STIL.board : t ? t.tint : STIL.tile, line = t ? t.fill : o.back ? STIL.boardLine : STIL.tileLine;
    return rect(x, y + lip, w, h, rx, 'class="bz-lip" fill="' + (t ? t.fill : o.back ? STIL.boardLine : STIL.tileLip) + '"') +
      rect(x, y, w, h, rx, 'class="bz-tile' + (t ? ' bz-tone' : o.back ? ' bz-back' : '') + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + STIL.W.thin + '"');
  }
  /* Soru işareti kutusu: cevabın geleceği yer. o.w: genişlik; o.q: işaret (boş metin: işaretsiz). */
  function qtile(x, y, s, o) {
    o = o || {};
    const w = o.w || s, q = o.q == null ? '?' : o.q, dash = Math.max(5, s * 0.115);
    return rect(x, y, w, s, s * STIL.R, 'class="bz-q" fill="' + STIL.hi + '" stroke="' + STIL.hiLine + '" stroke-width="' + r1(Math.max(2.5, Math.min(4, s * 0.045))) +
      '" stroke-linecap="round" stroke-dasharray="' + r1(dash) + ' ' + r1(dash * 0.75) + '"') + (q ? text(x + w / 2, y + s / 2, q, s * 0.6, { fill: STIL.hiInk }) : '');
  }
  /* Henüz bilinmeyen ara adım: boş, kesik çizgili kutu. */
  function ghost(x, y, s) {
    return rect(x, y, s, s, s * STIL.R, 'fill="none" stroke="' + STIL.boardLine + '" stroke-width="' + STIL.W.line + '" stroke-linecap="round" stroke-dasharray="9 8"');
  }
  /* Tahta: tablo, ızgara ve oyun alanlarının zemini. o.glass: şeffaf kâğıt; o.paper: kâğıt. */
  function board(x, y, w, h, o) {
    o = o || {};
    const rx = o.rx == null ? Math.max(4, Math.min(w, h) * 0.08) : o.rx, lip = Math.max(2, Math.min(w, h) * 0.022);
    const fill = o.glass ? STIL.glass : o.paper ? STIL.paper : STIL.board, line = o.glass ? STIL.glassLine : o.paper ? STIL.paperLine : STIL.boardLine;
    return rect(x, y + lip, w, h, rx, 'class="bz-lip" fill="' + line + '"') +
      rect(x, y, w, h, rx, 'class="' + (o.glass ? 'bz-glass' : o.paper ? 'bz-paper' : 'bz-board') + '" fill="' + fill + '" stroke="' + line + '" stroke-width="' + STIL.W.thin + '"');
  }
  /* Kil blok: ızgara karesi, renk örneği, komut düğmesi, makine gövdesi. o.rx, o.lip, o.flat (dudak kutunun içinde kalır). */
  function block(x, y, w, h, c, o) {
    o = o || {};
    const t = tone(c), rx = o.rx == null ? Math.min(w, h) * 0.2 : o.rx, lip = o.lip == null ? Math.max(1.2, Math.min(w, h) * 0.09) : o.lip;
    const bh = o.flat ? h - lip : h;
    return rect(x, y + lip, w, bh, rx, 'class="bz-lip" fill="' + t.edge + '"' + (o.sw ? ' stroke="' + t.edge + '" stroke-width="' + o.sw + '"' : '')) +
      rect(x, y, w, bh, rx, 'fill="' + t.fill + '"' + (o.sw ? ' stroke="' + t.edge + '" stroke-width="' + o.sw + '"' : '')) +
      rect(x, y, w, bh, rx, 'class="bz-gloss" fill="' + UP + '"');
  }
  /* Kil çokgen: köşe listesi [[x, y], ...]; parça birleştirmedeki yarım kare, eğik kenarlı parçalar. o.lip: dudak kalınlığı */
  function polyBlock(pts, c, o) {
    o = o || {};
    const t = tone(c), lip = o.lip == null ? 3 : o.lip, P = (d) => pts.map((p) => r1(p[0]) + ',' + r1(p[1] + d)).join(' ');
    return '<polygon class="bz-lip" points="' + P(lip) + '" fill="' + t.edge + '" stroke="' + t.edge + '" stroke-width="' + STIL.W.hair + '" stroke-linejoin="round"/>' +
      '<polygon points="' + P(0) + '" fill="' + t.fill + '" stroke="' + t.edge + '" stroke-width="' + STIL.W.hair + '" stroke-linejoin="round"/>' +
      '<polygon class="bz-gloss" points="' + P(0) + '" fill="' + UP + '"/>';
  }
  /* Kil yol: eğri kenarlı parça (daire dilimi). d: svg yol verisi */
  function pathBlock(d, c, o) {
    o = o || {};
    const t = tone(c), lip = o.lip == null ? 3 : o.lip;
    return '<path class="bz-lip" transform="translate(0 ' + r1(lip) + ')" d="' + d + '" fill="' + t.edge + '" stroke="' + t.edge + '" stroke-width="' + STIL.W.hair + '" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="' + t.fill + '" stroke="' + t.edge + '" stroke-width="' + STIL.W.hair + '" stroke-linejoin="round"/>' +
      '<path class="bz-gloss" d="' + d + '" fill="' + UP + '"/>';
  }
  /* Renk örneği ve adı: renk soran şıklar (100x100). */
  /* Renk işareti: renkleri ayırt edemeyen çocuk için her renge sabit, 90° dönünce değişmeyen bir simge
     (küp yüzü devrilince yönü bozulmaz). 100x100 kutuda, dolgunun koyu tonuyla çizilir. */
  const MARKS = {
    red: '<circle cx="50" cy="50" r="17"/>',
    blue: '<rect x="33" y="33" width="34" height="34" rx="4"/>',
    yellow: '<path d="M42 28H58V42H72V58H58V72H42V58H28V42H42Z"/>',
    green: '<path transform="rotate(45 50 50)" d="M42 26H58V42H74V58H58V74H42V58H26V42H42Z"/>',
    purple: '<circle cx="50" cy="50" r="15" fill="none" stroke-width="9"/>',
    orange: '<circle cx="34" cy="34" r="8"/><circle cx="66" cy="34" r="8"/><circle cx="34" cy="66" r="8"/><circle cx="66" cy="66" r="8"/>',
  };
  const MARK_NAMES = { red: 'noktalı', blue: 'kareli', yellow: 'artılı', green: 'çarpılı', purple: 'halkalı', orange: 'dört noktalı' };
  function colorMark(id, tf) {
    const c = COLORS[id];
    return c && MARKS[id] ? '<g class="bz-mark"' + (tf ? ' transform="' + tf + '"' : '') + ' fill="' + c.edge + '" stroke="' + c.edge + '" fill-opacity=".85" stroke-opacity=".85">' + MARKS[id] + '</g>' : '';
  }
  function swatch(id, o) {
    return block(22, 6, 56, 56, id, { rx: 15, lip: 5, sw: STIL.W.line }) + (o && o.mark ? colorMark(id, 'translate(22 6) scale(.56)') : '') + text(50, 84, COLORS[id].name, 19);
  }
  const swatchOpt = (id) => ({ html: svg(100, 100, swatch(id), { cls: 'opt-svg' }), key: 'c' + id });
  const markOpt = (id) => ({ html: svg(100, 100, swatch(id, { mark: true }), { cls: 'opt-svg' }), key: 'c' + id });

  /* ---------- oklar ve işaretler ---------- */
  /* Düz ok. o.color (varsayılan: yardımcı gri), o.w kalınlık, o.head uç boyu. */
  function arrow(x0, y0, x1, y1, o) {
    o = o || {};
    const a = Math.atan2(y1 - y0, x1 - x0), w = o.w || STIL.W.bold, L = o.head || w * 2.1;
    const p = (d) => r1(x1 - L * Math.cos(a + d)) + ' ' + r1(y1 - L * Math.sin(a + d));
    return '<path d="M' + r1(x0) + ' ' + r1(y0) + 'L' + r1(x1) + ' ' + r1(y1) + 'M' + p(-0.7) + 'L' + r1(x1) + ' ' + r1(y1) + 'L' + p(0.7) +
      '" fill="none" stroke="' + (o.color || STIL.soft) + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  /* Kesik çizgi: katlama çizgisi, simetri ekseni (turuncu); o.soft: ayırıcı; o.color: başka renk. */
  function dash(d, o) {
    o = o || {};
    return '<path d="' + d + '" fill="none" stroke="' + (o.color || (o.soft ? STIL.boardLine : STIL.accent)) + '" stroke-width="' + (o.w || STIL.W.line) + '" stroke-dasharray="' + (o.dash || '9 7') + '" stroke-linecap="round"/>';
  }
  /* Kil ip: koyu kenar, renk ve ince bir parlaklık. d: yol, c: renk, w: kalınlık. */
  function rope(d, c, w) {
    const t = tone(c), common = '" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="';
    return '<path d="' + d + common + t.edge + '" stroke-width="' + (w + 5) + '"/><path d="' + d + common + t.fill + '" stroke-width="' + w + '"/>' +
      '<path class="bz-gloss" d="' + d + common + STIL.white + '" stroke-opacity=".3" stroke-width="' + r1(w * 0.28) + '"/>';
  }
  /* Dönüş oku: (cx, cy) çevresinde a0 açısından a1 açısına yay ve ok ucu (derece; 0 sağ, 90 aşağı). */
  function turn(cx, cy, r, a0, a1, o) {
    o = o || {};
    const w = o.w || STIL.W.bold, col = o.color || STIL.accent, rad = Math.PI / 180, cw = a1 > a0;
    const p = (a, rr) => r1(cx + (rr == null ? r : rr) * Math.cos(a * rad)) + ' ' + r1(cy + (rr == null ? r : rr) * Math.sin(a * rad));
    const h = w * 1.9, back = a1 - (cw ? 1 : -1) * (h / r) / rad * 0.9;
    const tx = -Math.sin(a1 * rad) * (cw ? 1 : -1), ty = Math.cos(a1 * rad) * (cw ? 1 : -1);
    const ex = cx + r * Math.cos(a1 * rad), ey = cy + r * Math.sin(a1 * rad);
    return '<path d="M' + p(a0) + 'A' + r + ' ' + r + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' ' + (cw ? 1 : 0) + ' ' + p(back) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="M' + r1(ex + tx * h * 0.35) + ' ' + r1(ey + ty * h * 0.35) + 'L' + p(back, r - h * 0.75) + 'L' + p(back, r + h * 0.75) + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/>';
  }
  /* Ayna: dik cam şerit. */
  function mirrorLine(x, y0, y1) {
    return rect(x - 5, y0, 10, y1 - y0, 5, 'fill="' + STIL.glass + '" stroke="' + STIL.glassLine + '" stroke-width="' + STIL.W.hair + '"') +
      '<path d="M' + r1(x) + ' ' + r1(y0 + 6) + 'V' + r1(y1 - 6) + '" stroke="' + STIL.glassLine + '" stroke-width="' + STIL.W.thin + '" stroke-dasharray="6 7" stroke-linecap="round"/>';
  }
  /* Su: yatay dalgalı çizgi. */
  function waterLine(x0, x1, y, w) {
    let d = 'M' + r1(x0) + ' ' + r1(y);
    for (let x = x0; x < x1 - 10; x += 20) d += 'q5 -7 10 0t10 0';
    return '<path d="' + d + '" fill="none" stroke="' + STIL.water + '" stroke-width="' + (w || STIL.W.bold) + '" stroke-linecap="round"/>';
  }
  /* Bakan göz; dir: 1 sağa, -1 sola bakar. */
  function eye(x, y, s, dir) {
    const w = s / 2, h = s * 0.3, px = (dir || 1) * s * 0.09;
    return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M' + r1(-w) + ' 0Q0 ' + r1(-h * 2.1) + ' ' + r1(w) + ' 0Q0 ' + r1(h * 2.1) + ' ' + r1(-w) + ' 0Z" fill="' + STIL.white + '" stroke="' + INK + '" stroke-width="' + STIL.W.line + '"/>' +
      '<circle cx="' + r1(px) + '" cy="0" r="' + r1(h * 0.78) + '" fill="' + COLORS.blue.fill + '" stroke="' + COLORS.blue.edge + '" stroke-width="' + STIL.W.hair + '"/>' +
      '<circle cx="' + r1(px) + '" cy="0" r="' + r1(h * 0.36) + '" fill="' + INK + '"/><circle cx="' + r1(px + h * 0.26) + '" cy="' + r1(-h * 0.28) + '" r="' + r1(h * 0.17) + '" fill="' + STIL.white + '"/></g>';
  }

  /* ---------- kareli şekiller: 0 boş, 1..n renk numarası ---------- */
  const Grid = {
    rot(m) { const n = m.length; return m.map((_, r) => m.map((__, c) => m[n - 1 - c][r])); },
    flipH(m) { return m.map((row) => row.slice().reverse()); },
    flipV(m) { return m.slice().reverse().map((row) => row.slice()); },
    key(m) { return m.map((r) => r.join('')).join('/'); },
    /* draw ile aynı yerleşim: kenar payı ve kare boyu. Kare merkezi: x + pad + (sütun + 0.5) * c */
    geom(cols, size) { const pad = Math.max(2, size * 0.03); return { pad: pad, c: (size - 2 * pad) / cols }; },
    /* Tek karelik fark: dolu bir kareyi komşu boş kareye taşır ya da rengini değiştirir. */
    nudge(rng, m, colors, kinds) {
      const n = m.length, x = m.map((r) => r.slice()), filled = [], empty = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) (x[r][c] ? filled : empty).push([r, c]);
      const kind = rng.pick(kinds || ['move']), p = rng.pick(filled);
      if (kind === 'recolor' && colors > 1) {
        let v;
        do { v = rng.int(1, colors); } while (v === x[p[0]][p[1]]);
        x[p[0]][p[1]] = v;
      } else if (kind === 'add' && empty.length) {
        const e = rng.pick(empty);
        x[e[0]][e[1]] = rng.int(1, colors || 1);
      } else if (kind === 'remove' && filled.length > 1) {
        x[p[0]][p[1]] = 0;
      } else if (empty.length) {
        const near = empty.filter((e) => Math.abs(e[0] - p[0]) + Math.abs(e[1] - p[1]) === 1);
        const e = near.length ? rng.pick(near) : rng.pick(empty);
        x[e[0]][e[1]] = x[p[0]][p[1]];
        x[p[0]][p[1]] = 0;
      }
      return x;
    },
    tf(m, t) {
      let x = t.mirror ? Grid.flipH(m) : m;
      for (let i = 0; i < ((t.rot || 0) / 90) % 4; i++) x = Grid.rot(x);
      return x;
    },
    /* Tahta üstünde kil kareler. pal: renk adları ya da tonlar. m dikdörtgen de olabilir (size genişliktir).
       o.glass: şeffaf kâğıt; o.halves: değerler çeyrek maskesi (15 tam kare, 3/6/12/9 köşegenden yarım kare); o.zone(r, c): doldurulacak bölge (sarı); o.hole: { r, c, h } soru işaretli boşluk. */
    draw(m, pal, x, y, size, o) {
      o = o || {};
      const rows = m.length, cols = m[0].length, g = Grid.geom(cols, size), pad = g.pad, c = g.c, H = rows * c + 2 * pad;
      const gap = Math.max(1, c * 0.08), rx = (c - gap) * 0.2;
      let s = '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')">' + board(0, 0, size, H, { glass: o.glass, rx: Math.max(4, c * 0.2 + pad) });
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < cols; k++) {
          const cx = pad + k * c + gap / 2, cy = pad + r * c + gap / 2, w = c - gap;
          if (o.hole && r >= o.hole.r && r < o.hole.r + o.hole.h && k >= o.hole.c && k < o.hole.c + o.hole.h) continue;
          if (o.halves && m[r][k] && m[r][k] !== 15) {
            // yarım kare (şeffaf kâğıt): değer çeyrek maskesi; 3 üst+sağ, 6 sağ+alt, 12 alt+sol, 9 sol+üst üçgeni
            const TL = [cx, cy], TR = [cx + w, cy], BR = [cx + w, cy + w], BL = [cx, cy + w];
            s += rect(cx, cy, w, w, rx, 'class="bz-cell" fill="' + (o.glass ? STIL.white : STIL.tile) + '"' + (o.glass ? ' fill-opacity=".7"' : '')) +
              polyBlock({ 3: [TL, TR, BR], 6: [TR, BR, BL], 12: [BR, BL, TL], 9: [BL, TL, TR] }[m[r][k]], pal[0], { lip: Math.max(1.2, w * 0.07) });
          } else if (o.halves && m[r][k]) s += block(cx, cy, w, w, pal[0], { rx: rx, flat: true });
          else if (m[r][k]) s += block(cx, cy, w, w, pal[m[r][k] - 1], { rx: rx, flat: true });
          else if (o.zone && o.zone(r, k)) s += rect(cx, cy, w, w, rx, 'class="bz-q" fill="' + STIL.hi + '" stroke="' + STIL.hiLine + '" stroke-width="' + r1(Math.max(1, c * 0.035)) + '" stroke-dasharray="' + r1(c * 0.12) + ' ' + r1(c * 0.1) + '"');
          else {
            s += rect(cx, cy, w, w, rx, 'class="bz-cell" fill="' + (o.glass ? STIL.white : STIL.tile) + '"' + (o.glass ? ' fill-opacity=".7"' : ''));
            // üçgenli kâğıt (2026-12-12): boş hücrede iki köşegen silik çizgi
            if (o.halves) s += '<path d="M' + r1(cx + rx * 0.3) + ' ' + r1(cy + rx * 0.3) + 'L' + r1(cx + w - rx * 0.3) + ' ' + r1(cy + w - rx * 0.3) + 'M' + r1(cx + w - rx * 0.3) + ' ' + r1(cy + rx * 0.3) + 'L' + r1(cx + rx * 0.3) + ' ' + r1(cy + w - rx * 0.3) + '" stroke="' + STIL.soft + '" stroke-width="' + r1(Math.max(0.8, c * 0.02)) + '" stroke-opacity=".55" fill="none"/>';
          }
        }
      }
      if (o.hole) {
        const h = o.hole.h * c - gap;
        s += '<g transform="translate(' + r1(pad + o.hole.c * c + gap / 2) + ' ' + r1(pad + o.hole.r * c + gap / 2) + ')">' + qtile(0, 0, h) + '</g>';
      }
      return s + '</g>';
    },
  };

  /* Döndürülüp ayna görüntüsü alınabilen nesneler: kareli şekil, harf/rakam, bayrak ve L şekli. */
  const TFS = [];
  [0, 90, 180, 270].forEach((rot) => { TFS.push({ rot: rot, mirror: false }); TFS.push({ rot: rot, mirror: true }); });
  const GLYPHS = ['F', 'R', 'P', 'G', 'J', 'L', '2', '4', '5', '7'];

  function blob(rng, n, k) {
    const m = Array.from({ length: n }, () => Array(n).fill(0));
    const filled = [[rng.int(0, n - 1), rng.int(0, n - 1)]];
    m[filled[0][0]][filled[0][1]] = 1;
    let guard = 0;
    while (filled.length < k && guard++ < 600) {
      const b = rng.pick(filled), d = rng.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      const r = b[0] + d[0], c = b[1] + d[1];
      if (r < 0 || c < 0 || r >= n || c >= n || m[r][c]) continue;
      m[r][c] = 1;
      filled.push([r, c]);
    }
    return { m: m, filled: filled };
  }

  /* spec: { kind: 'glyph' | 'shape' | 'grid', n, cells, accent, pool }. pool: 'shape' türünde seçilecek şekiller (varsayılan
     bayrak ve L); aynası hiçbir dönüşüne benzemeyen, dönme simetrisi olmayan şekiller olmalı. */
  function randObj(rng, spec) {
    if (spec.kind === 'glyph') return { kind: 'glyph', ch: rng.pick(GLYPHS), color: rng.pick(COLOR_IDS) };
    if (spec.kind === 'shape') return { kind: 'shape', shape: rng.pick(spec.pool || ['flag', 'ell']), color: rng.pick(COLOR_IDS) };
    for (let t = 0; t < 300; t++) {
      const b = blob(rng, spec.n, spec.cells);
      if (b.filled.length < spec.cells) continue;
      rng.sample(b.filled, spec.accent || 0).forEach((p) => { b.m[p[0]][p[1]] = 2; });
      const o = { kind: 'grid', m: b.m, pal: rng.sample(COLOR_IDS, 2) };
      if (new Set(TFS.map((tf) => objKey(o, tf))).size === 8) return o;
    }
    throw new Error('kareli şekil üretilemedi');
  }
  function objKey(o, tf) {
    if (o.kind === 'obj') return 'o' + o.id + '|' + tf.rot + (tf.mirror ? 'm' : '');   // yalnız sağı solu farklı (flip) nesneler kullanılır
    if (o.kind === 'grid') return 'g' + Grid.key(Grid.tf(o.m, tf)) + o.pal.join('');
    return o.kind[0] + (o.ch || o.shape) + o.color + '|' + tf.rot + (tf.mirror ? 'm' : '');
  }
  function objDraw(o, tf, x, y, s) {
    if (o.kind === 'grid') return Grid.draw(Grid.tf(o.m, tf), o.pal, x, y, s);
    if (o.kind === 'obj') {
      // kil nesne (js/nesne.js): kutunun ortası çevresinde döner ve aynalanır
      return '<g transform="translate(' + r1(x + s / 2) + ' ' + r1(y + s / 2) + ') rotate(' + tf.rot + ')' + (tf.mirror ? ' scale(-1 1)' : '') + '">' + Bilsem.Shapes.Obj.at(o.id, -s / 2, -s / 2, s) + '</g>';
    }
    if (o.kind === 'shape') return figAt({ shape: o.shape, color: o.color, rot: tf.rot, mirror: tf.mirror }, x, y, s);
    const col = COLORS[o.color], L = light(tf.rot, tf.mirror), lip = s * 0.045;
    const t = '<text dy="0.36em" text-anchor="middle" font-size="' + r1(s * 0.86) + '" font-weight="800" stroke-width="' + r1(s * 0.04) + '" stroke-linejoin="round" paint-order="stroke" ';
    return '<g transform="translate(' + r1(x + s / 2) + ' ' + r1(y + s / 2) + ') rotate(' + tf.rot + ')' + (tf.mirror ? ' scale(-1 1)' : '') + '">' +
      t + 'class="bz-lip" transform="translate(' + r1(L.dx * lip) + ' ' + r1(L.dy * lip) + ')" fill="' + col.edge + '" stroke="' + col.edge + '">' + o.ch + '</text>' +
      t + 'fill="' + col.fill + '" stroke="' + col.edge + '">' + o.ch + '</text></g>';
  }
  function objSvg(o, tf) { return svg(100, 100, objDraw(o, tf, 8, 6, 84), { cls: 'opt-svg' }); }
  /* Soru gövdesindeki nesne: kareli şekil kendi tahtasıyla, harf ve şekil bir kutunun içinde çizilir. */
  function objTile(o, tf, x, y, s) {
    if (o.kind === 'grid') return Grid.draw(Grid.tf(o.m, tf), o.pal, x, y, s);
    return tile(x, y, s) + objDraw(o, tf, x + s * 0.09, y + s * 0.09, s * 0.82);
  }
  /* kareli şekil şıkkı (100x100) */
  function gridSvg(m, pal, o) { return svg(100, 100, Grid.draw(m, pal, 8, 6, 84, o), { cls: 'opt-svg' }); }

  /* ---------- küpler ---------- */
  /* Küp yapısı: h[x][y] yükseklik. Dönen: { inner, w, h } */
  const CUBE_TONES = [
    { fill: '#f5ae17', edge: '#b37707', image: 'assets/kil/kup-sari.webp', name: 'sarı' },
    { fill: '#4269ca', edge: '#273f8f', image: 'assets/kil/kup-mavi.webp', name: 'mavi' },
    { fill: '#df5135', edge: '#9f2f1a', image: 'assets/kil/kup-kirmizi.webp', name: 'kırmızı' },
  ];
  function cubes(h, s, tn, box, mixed) {
    const a = s * 0.866, b = s * 0.5, items = [];
    for (let x = 0; x < h.length; x++) for (let y = 0; y < h[x].length; y++) for (let z = 0; z < h[x][y]; z++) items.push([x, y, z]);
    items.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[2] - q[2]);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, out = '';
    const firstTone = CUBE_TONES.indexOf(tn);
    for (const it of items) {
      const ox = (it[0] - it[1]) * a, oy = (it[0] + it[1]) * b - (it[2] + 1) * s;
      minX = Math.min(minX, ox - a); maxX = Math.max(maxX, ox + a);
      minY = Math.min(minY, oy); maxY = Math.max(maxY, oy + 2 * b + s);
      // Komşu küpleri farklı renklerle ayır; bakış yönü sorularında tek tonu koru.
      // mixed bir işlevse (x, y, z) -> CUBE_TONES sırası: renk soruda anlamlıdır (renk sayma, üstten görünüş)
      const color = typeof mixed === 'function' ? CUBE_TONES[mixed(it[0], it[1], it[2])] : mixed ? CUBE_TONES[(firstTone + it[0] + it[1] + it[2]) % CUBE_TONES.length] : tn;
      out += '<image href="' + color.image + '" x="' + r1(ox - a) + '" y="' + r1(oy) +
        '" width="' + r1(2 * a) + '" height="' + r1(2 * b + s) + '" preserveAspectRatio="none"/>';
    }
    let wire = '';
    if (box) {
      // kutunun görünen kenarları: üst yüz, öndeki üç dikme ve iki alt kenar
      const pt = (x, y, e) => { const v = [(x - y) * a, (x + y) * b - e * s]; minX = Math.min(minX, v[0]); maxX = Math.max(maxX, v[0]); minY = Math.min(minY, v[1]); maxY = Math.max(maxY, v[1]); return r1(v[0]) + ' ' + r1(v[1]); };
      const W = box[0], D = box[1], H = box[2];
      wire = '<path d="M' + pt(0, 0, H) + 'L' + pt(W, 0, H) + 'L' + pt(W, D, H) + 'L' + pt(0, D, H) + 'ZM' + pt(W, 0, H) + 'L' + pt(W, 0, 0) + 'L' + pt(W, D, 0) + 'L' + pt(0, D, 0) + 'L' + pt(0, D, H) +
        'M' + pt(W, D, H) + 'L' + pt(W, D, 0) + '" fill="none" stroke="' + STIL.soft + '" stroke-width="' + STIL.W.thin + '" stroke-dasharray="8 7" stroke-linecap="round"/>';
    }
    const pad = 8;
    return {
      inner: '<g transform="translate(' + r1(pad - minX) + ' ' + r1(pad - minY) + ')">' + out + wire + '</g>',
      w: maxX - minX + pad * 2,
      h: maxY - minY + pad * 2,
    };
  }
  /* Yüzleri ayrı renkli tek küp (çizim): f = { T üst, S sol, E sağ } renk adı ya da ton. Dönen: { inner, w, h } */
  /* o.marks: yüzlere renk işareti (MARKS) çizilir */
  function isoCube(f, s, o) {
    const a = s * 0.866, b = s * 0.5, pad = 6, sw = STIL.W.thin, marks = o && o.marks;
    const P = (pts) => pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join(' ');
    /* yüzün 100x100 yerel kutusu: köşe pts[0], bir kenar pts[1], öbür kenar pts[3] yönünde */
    const M = (pts) => { const q = (v) => r1(v / 100 * 1000) / 1000; return 'matrix(' + [q(pts[1][0] - pts[0][0]), q(pts[1][1] - pts[0][1]), q(pts[3][0] - pts[0][0]), q(pts[3][1] - pts[0][1]), r1(pts[0][0]), r1(pts[0][1])].join(' ') + ')'; };
    /* her yüz kendi renginin koyusuyla çevrilir; yan yüzler ışık almadığı için gölgelenir */
    const face = (pts, c, shade) => { const t = tone(c); return '<polygon points="' + P(pts) + '" fill="' + t.fill + '" stroke="' + t.edge + '" stroke-width="' + sw + '"/>' + (marks ? colorMark(c, M(pts)) : '') +
      (shade ? '<polygon class="bz-shade" points="' + P(pts) + '" fill="' + STIL.inkDeep + '" fill-opacity="' + shade + '" stroke="none"/>' : '<polygon class="bz-gloss" points="' + P(pts) + '" fill="' + UP + '" stroke="none"/>'); };
    const top = [[0, 0], [a, b], [0, 2 * b], [-a, b]], left = [[-a, b], [0, 2 * b], [0, 2 * b + s], [-a, b + s]], right = [[0, 2 * b], [a, b], [a, b + s], [0, 2 * b + s]];
    const outline = [[0, 0], [a, b], [a, b + s], [0, 2 * b + s], [-a, b + s], [-a, b]];
    return {
      inner: '<g transform="translate(' + r1(a + pad) + ' ' + pad + ')" stroke-linejoin="round">' +
        '<polygon class="bz-lip" transform="translate(0 ' + r1(s * 0.08) + ')" points="' + P(outline) + '" fill="' + STIL.inkDeep + '" fill-opacity=".3" stroke="' + STIL.inkDeep + '" stroke-opacity=".3" stroke-width="' + sw + '"/>' +
        face(left, f.S, 0.12) + face(right, f.E, 0.26) + face(top, f.T, 0) +
        '<path class="bz-gloss" d="M' + r1(-a + 3) + ' ' + r1(b + 2.5) + 'L0 ' + r1(2 * b + 2.5) + 'L' + r1(a - 3) + ' ' + r1(b + 2.5) + 'M0 ' + r1(2 * b + 4) + 'V' + r1(2 * b + s - 4) +
        '" fill="none" stroke="' + STIL.white + '" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/></g>',
      w: 2 * a + 2 * pad, h: 2 * b + s + 2 * pad + s * 0.08 + 2,
    };
  }

  /* Çizgili dolgu desenleri ve parlaklık geçişleri; sayfada bir kez bulunmalı. */
  function defs() {
    const gloss = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
      const a = k * Math.PI / 4, ux = Math.cos(a) / 2, uy = Math.sin(a) / 2;
      return '<linearGradient id="bz-gl-' + k + '" x1="' + r1(0.5 + ux) + '" y1="' + r1(0.5 + uy) + '" x2="' + r1(0.5 - ux) + '" y2="' + r1(0.5 - uy) + '">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".46"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>' +
        '<stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".13"/></linearGradient>';
    }).join('');
    return '<svg class="bz-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' + COLOR_IDS.map((id) =>
      '<pattern id="bz-st-' + id + '" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<rect width="12" height="12" fill="' + COLORS[id].tint + '"/><rect width="6" height="12" fill="' + COLORS[id].fill + '"/></pattern>' +
      '<pattern id="bz-dt-' + id + '" width="16" height="16" patternUnits="userSpaceOnUse">' +
      '<rect width="16" height="16" fill="' + COLORS[id].tint + '"/><circle cx="4" cy="4" r="3.6" fill="' + COLORS[id].fill + '"/><circle cx="12" cy="12" r="3.6" fill="' + COLORS[id].fill + '"/></pattern>').join('') +
      '<clipPath id="bz-half" clipPathUnits="userSpaceOnUse"><rect x="-60" y="-60" width="60" height="120"/></clipPath>' +
      Object.keys(SHAPES).filter((k) => SHAPES[k].d).map((k) => '<clipPath id="bz-in-' + k + '" clipPathUnits="userSpaceOnUse">' + SHAPES[k].d + '</clipPath>').join('') + gloss + '</defs></svg>';
  }

  /* Kareye dokun (S-05): n×n ızgaranın her karesinin üstünde görünmez dokunma alanı; numarası satır × n + sütun.
     x0, y0: ilk karenin sol üst köşesi, c: kare boyu. Ok Yolu ve Simetri Usta ortak kullanır (2026-12-10). */
  function dokunKareler(n, x0, y0, c) {
    let s = '';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
      s += '<rect class="dokun-kare" data-act="kare" data-k="' + (r * n + k) + '" x="' + r1(x0 + k * c + 1) + '" y="' + r1(y0 + r * c + 1) + '" width="' + r1(c - 2) + '" height="' + r1(c - 2) + '" rx="' + r1(c * 0.14) + '"/>';
    }
    return s;
  }

  Bilsem.Shapes = {
    STIL, INK, COLORS, COLOR_IDS, MAT, UP, SHAPES, RESIM, dolguVar, resimListesi, resimYollari, resimAdresleri, AILE, YOL_KENAR, YON_ADI, CERCEVE_ADI, CLASH, clashes, pickShapes, CB_CLASH, cbClashes, pickColors, SIZE_NAMES, FILL_NAMES, CUBE_TONES, TFS, GLYPHS, tone, toneDuz, KAPLAMA, kaplamaDefs,
    fig, figAt, figSvg, key, name, svg, text, label, mark, emoji, badge, tile, qtile, ghost, board, block, polyBlock, pathBlock, swatch, swatchOpt, markOpt, MARKS, MARK_NAMES, colorMark,
    arrow, dash, rope, turn, mirrorLine, dokunKareler, waterLine, eye, Grid, randObj, objKey, objDraw, objSvg, objTile, gridSvg, cubes, isoCube, defs, r1,
  };

  if (typeof module !== 'undefined') module.exports = Bilsem;
})(typeof window !== 'undefined' ? window : globalThis);
