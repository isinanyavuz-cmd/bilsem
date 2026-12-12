/* Kil nesne seti: meyve, hayvan, eşya ve hava-doğa resimleri (emoji yerine). Cihazdan bağımsız SVG, kil dili js/shapes.js ile aynı:
   her gövde parçasının altında koyu bir dudak, üstünde parlaklık; kenar dolgunun koyu tonu. Renk kodu yazılmaz, tonlar S.tone ile
   (COLORS ya da MAT) adla alınır. Her nesne 100x100 kutuda, merkez (50, 50).

   Parça: [ton, svg öğeleri, tür]. tür yok: gövde (dudak, parlaklık, gölgede görünür); 'x': ayrıntı (göz, damar; gölgede yok);
   'l': kil ip (stroke-width öğenin içinde değil, tür ardından sayı: ['brown', 'M..', 'l', 6]; gölgede görünür).
   Delik: gövde öğesinde fill-rule="evenodd"; gölgede delik açık kalır (Gölge Bulma'nın "iç boşluk" çeldiricisi bunu doldurur).

   Alanlar: name (yalın), dat (yönelme: "havuca"), fam (meyve, hayvan, yan, esya, doga), flip (sağı solu farklı), clash (aynı soruda
   birlikte kullanılmayan benzer nesnelerin grubu), hole (deliği var). */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem, S = Bilsem.Shapes, r1 = S.r1, INK = S.INK;
  const C = (x, y, r, a) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + (a || '') + '/>';
  const E = (x, y, rx, ry, a) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + (a || '') + '/>';
  const R = (x, y, w, h, rx, a) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '"' + (a || '') + '/>';
  const P = (d, a) => '<path d="' + d + '"' + (a || '') + '/>';
  const EO = ' fill-rule="evenodd"';
  /* halka: dış ve iç daire, iç kısım delik */
  const ring = (x, y, ro, ri) => P('M' + (x - ro) + ' ' + y + 'a' + ro + ' ' + ro + ' 0 1 0 ' + 2 * ro + ' 0a' + ro + ' ' + ro + ' 0 1 0 ' + -2 * ro + ' 0Z' +
    'M' + (x - ri) + ' ' + y + 'a' + ri + ' ' + ri + ' 0 1 0 ' + 2 * ri + ' 0a' + ri + ' ' + ri + ' 0 1 0 ' + -2 * ri + ' 0Z', EO);
  const eyes = (x1, x2, y, r) => ['ink', C(x1, y, r) + C(x2, y, r), 'x'];
  const shine = (x1, x2, y, r) => ['white', C(x1 + r * 0.35, y - r * 0.35, r * 0.38) + C(x2 + r * 0.35, y - r * 0.35, r * 0.38), 'x'];

  const OBJ = {
    /* ---------- meyve ve sebze ---------- */
    elma: { name: 'elma', dat: 'elmaya', fam: 'meyve', clash: 'kirmizi', parts: [
      ['brown', 'M50 34Q50 22 56 15', 'l', 4],
      ['green', P('M53 27C57 15 70 11 77 15C73 26 62 31 53 27Z')],
      ['red', P('M50 35C40 26 18 28 17 51C16 73 33 89 50 84C67 89 84 73 83 51C82 28 60 26 50 35Z')]] },
    muz: { name: 'muz', dat: 'muza', fam: 'meyve', flip: true, parts: [
      ['yellow', P('M22 24C20 56 44 82 80 76C86 75 86 68 80 67C52 66 34 50 32 25C31 18 23 18 22 24Z')],
      ['brown', R(21, 14, 11, 10, 3), 'x']] },
    uzum: { name: 'üzüm', dat: 'üzüme', fam: 'meyve', parts: [
      ['brown', 'M50 30V15', 'l', 4],
      ['green', P('M51 22C56 12 68 10 74 14C70 23 60 26 51 22Z')],
      ['purple', C(34, 40, 11) + C(56, 40, 11) + C(45, 40, 11) + C(66, 40, 11) + C(39, 56, 11) + C(61, 56, 11) + C(50, 56, 11) + C(44, 71, 11) + C(56, 71, 11) + C(50, 84, 9)]] },
    cilek: { name: 'çilek', dat: 'çileğe', fam: 'meyve', clash: 'kirmizi', parts: [
      ['red', P('M50 87C33 77 16 57 20 41C23 30 37 28 50 33C63 28 77 30 80 41C84 57 67 77 50 87Z')],
      ['yellow', E(38, 48, 2, 3) + E(52, 46, 2, 3) + E(64, 50, 2, 3) + E(44, 60, 2, 3) + E(58, 62, 2, 3) + E(50, 74, 2, 3) + E(32, 60, 2, 3) + E(68, 62, 2, 3), 'x'],
      ['green', P('M27 35L38 25L45 31L50 16L55 31L62 25L73 35C63 41 37 41 27 35Z')]] },
    portakal: { name: 'portakal', dat: 'portakala', fam: 'meyve', parts: [
      ['orange', C(50, 55, 31)],
      ['orange', C(38, 46, 1.6) + C(60, 42, 1.6) + C(66, 60, 1.6) + C(44, 66, 1.6) + C(54, 56, 1.6) + C(34, 60, 1.6), 'x'],
      ['green', P('M50 25C52 13 64 9 72 13C68 23 58 27 50 25Z')]] },
    karpuz: { name: 'karpuz', dat: 'karpuza', fam: 'meyve', parts: [
      ['green', P('M10 36H90A40 40 0 0 1 10 36Z')],
      ['red', P('M19 36H81A31 31 0 0 1 19 36Z')],
      ['ink', E(36, 46, 2.2, 3.4) + E(50, 52, 2.2, 3.4) + E(64, 46, 2.2, 3.4) + E(43, 58, 2.2, 3.4) + E(57, 58, 2.2, 3.4), 'x']] },
    kiraz: { name: 'kiraz', dat: 'kiraza', fam: 'meyve', clash: 'kirmizi', parts: [
      ['brown', 'M35 62Q40 34 58 18M64 64Q62 40 58 18', 'l', 3.5],
      ['green', P('M58 19C64 10 77 9 82 14C77 22 66 24 58 19Z')],
      ['red', C(34, 70, 15) + C(64, 72, 15)]] },
    armut: { name: 'armut', dat: 'armuda', fam: 'meyve', parts: [
      ['brown', 'M50 24Q50 15 55 10', 'l', 4],
      ['green', P('M50 22C58 22 61 33 62 41C73 49 79 60 77 71C75 83 63 89 50 89C37 89 25 83 23 71C21 60 27 49 38 41C39 33 42 22 50 22Z')]] },
    havuc: { name: 'havuç', dat: 'havuca', fam: 'meyve', flip: true, parts: [
      ['green', P('M58 28C50 16 52 8 56 6C60 12 62 20 62 26ZM62 28C66 16 74 12 80 12C78 20 72 26 64 30Z')],
      ['orange', P('M50 30C60 24 70 28 70 36C66 52 46 74 26 88C22 90 20 88 22 84C30 66 38 44 50 30Z')],
      ['orange', 'M46 46l6 4M38 60l6 4M32 72l5 3', 'x']] },
    peynir: { name: 'peynir', dat: 'peynire', fam: 'meyve', hole: true, parts: [
      ['yellow', P('M14 70L62 26L88 44V76H14ZM50 60m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM72 54m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM30 70m-6 0a6 6 0 0 0 12 0Z', EO)]] },
    misir: { name: 'mısır', dat: 'mısıra', fam: 'meyve', parts: [
      ['yellow', E(50, 46, 15, 34)],
      ['orange', 'M40 30H60M37 42H63M37 54H63M40 66H60M50 16V76', 'x'],
      ['green', P('M50 88C34 80 26 62 28 44C36 56 42 66 50 72C58 66 64 56 72 44C74 62 66 80 50 88Z')]] },
    mantar: { name: 'mantar', dat: 'mantara', fam: 'doga', clash: 'kirmizi', parts: [
      ['cream', P('M40 50H60L63 82C63 86 37 86 37 82Z')],
      ['red', P('M12 54C12 26 34 16 50 16C66 16 88 26 88 54C88 58 12 58 12 54Z')],
      ['white', C(32, 38, 6) + C(56, 30, 5) + C(70, 44, 6) + C(46, 46, 4), 'x']] },

    /* ---------- hayvan yüzleri (önden, simetrik) ---------- */
    tavsan: { name: 'tavşan', fam: 'hayvan', parts: [
      ['white', E(37, 28, 9, 22) + E(63, 28, 9, 22)],
      ['pink', E(37, 28, 4, 15) + E(63, 28, 4, 15), 'x'],
      ['white', C(50, 62, 26)],
      eyes(41, 59, 58, 3.6), ['pink', P('M46 66h8l-4 5z'), 'x']] },
    fare: { name: 'fare', fam: 'hayvan', parts: [
      ['gray', C(27, 36, 16) + C(73, 36, 16)],
      ['pink', C(27, 36, 9) + C(73, 36, 9), 'x'],
      ['gray', E(50, 60, 26, 24)],
      eyes(41, 59, 56, 3.6), ['pink', C(50, 69, 4), 'x']] },
    ayi: { name: 'ayı', fam: 'hayvan', clash: 'ayi', parts: [
      ['brown', C(28, 32, 12) + C(72, 32, 12)],
      ['cream', C(28, 32, 6) + C(72, 32, 6), 'x'],
      ['brown', C(50, 58, 29)],
      ['cream', E(50, 69, 13, 10), 'x'], eyes(39, 61, 53, 3.8), ['ink', E(50, 65, 5, 3.6), 'x']] },
    panda: { name: 'panda', fam: 'hayvan', clash: 'ayi', parts: [
      ['dark', C(27, 32, 12) + C(73, 32, 12)],
      ['white', C(50, 58, 29)],
      ['dark', E(38, 54, 7, 9, ' transform="rotate(25 38 54)"') + E(62, 54, 7, 9, ' transform="rotate(-25 62 54)"'), 'x'],
      ['white', C(39, 53, 2.6) + C(61, 53, 2.6), 'x'], ['ink', E(50, 68, 4.5, 3.2), 'x']] },
    kedi: { name: 'kedi', fam: 'hayvan', parts: [
      ['orange', P('M22 54L25 16L48 36ZM78 54L75 16L52 36Z')],
      ['pink', P('M28 40L29 26L38 34ZM72 40L71 26L62 34Z'), 'x'],
      ['orange', E(50, 60, 30, 26)],
      eyes(40, 60, 56, 3.6), ['pink', P('M46 64h8l-4 5z'), 'x'],
      ['ink', 'M20 64L36 66M20 72L36 70M80 64L64 66M80 72L64 70', 'x']] },
    kurbaga: { name: 'kurbağa', fam: 'hayvan', parts: [
      ['green', C(33, 36, 13) + C(67, 36, 13) + E(50, 62, 34, 24)],
      ['white', C(33, 35, 8) + C(67, 35, 8), 'x'], ['ink', C(34, 36, 4) + C(68, 36, 4), 'x'],
      ['ink', 'M36 68Q50 78 64 68', 'x']] },
    aslan: { name: 'aslan', fam: 'hayvan', parts: [
      ['orange', P('M50 14L60 20L72 18L76 30L86 38L82 50L86 62L76 70L72 82L60 80L50 86L40 80L28 82L24 70L14 62L18 50L14 38L24 30L28 18L40 20Z')],
      ['yellow', C(50, 52, 24)],
      eyes(41, 59, 48, 3.4), ['brown', P('M45 57h10l-5 6z'), 'x'], ['brown', 'M44 66Q50 70 56 66', 'x']] },
    baykus: { name: 'baykuş', fam: 'hayvan', parts: [
      ['purple', P('M22 20L36 30Q50 26 64 30L78 20L76 40C82 70 70 88 50 88C30 88 18 70 24 40Z')],
      ['white', C(39, 46, 11) + C(61, 46, 11), 'x'], ['ink', C(39, 46, 5) + C(61, 46, 5), 'x'],
      ['orange', P('M46 56h8l-4 8z'), 'x'], ['cream', E(50, 74, 13, 10), 'x']] },

    /* ---------- yandan hayvanlar (sağı solu farklı) ---------- */
    balik: { name: 'balık', fam: 'yan', flip: true, parts: [
      ['blue', P('M68 50L90 32V68Z')],
      ['blue', P('M12 50C22 30 50 26 72 50C50 74 22 70 12 50Z')],
      ['ink', C(28, 46, 3.4), 'x'], ['blue', 'M44 38Q52 50 44 62', 'x']] },
    kus: { name: 'kuş', fam: 'yan', flip: true, parts: [
      ['blue', P('M30 58L10 46L14 66Z')],
      ['orange', P('M76 36L92 40L76 45Z')],
      ['blue', C(46, 58, 24) + C(66, 38, 14)],
      ['blue', P('M36 54Q48 48 56 60Q46 70 36 54Z'), 'x'], ['ink', C(69, 35, 3), 'x'],
      ['orange', 'M42 80V88M52 80V88', 'l', 3]] },
    salyangoz: { name: 'salyangoz', fam: 'yan', flip: true, parts: [
      ['green', 'M74 52L70 34M80 54L84 36', 'l', 3],
      ['green', P('M12 80H78C86 80 88 70 84 64L80 54C78 48 70 48 70 56V72H14C8 72 8 80 12 80Z')],
      ['orange', C(46, 50, 24)],
      ['orange', 'M46 50m-4 0a4 4 0 1 1 8 0a9 9 0 1 1 -16 0a14 14 0 1 1 28 0', 'x']] },
    kaplumbaga: { name: 'kaplumbağa', fam: 'yan', flip: true, parts: [
      ['yellow', R(24, 62, 12, 18, 5) + R(56, 62, 12, 18, 5) + C(80, 56, 10) + P('M14 64L22 58V68Z')],
      ['green', P('M16 66C16 34 76 34 76 66Z')],
      ['green', P('M34 50L46 44L58 50L54 62H38Z'), 'x'], ['ink', C(83, 53, 2.4), 'x']] },
    ordek: { name: 'ördek', fam: 'yan', flip: true, parts: [
      ['orange', P('M78 36L94 41L78 46Z')],
      ['yellow', P('M14 54C22 56 34 58 46 56C46 44 54 26 66 26C80 26 82 44 72 52C84 54 90 62 84 72C76 84 34 86 22 74C16 68 12 60 14 54Z')],
      ['yellow', P('M30 62Q46 56 58 66Q44 76 30 62Z'), 'x'], ['ink', C(68, 36, 3), 'x']] },
    fil: { name: 'fil', fam: 'yan', flip: true, parts: [
      ['gray', R(22, 62, 12, 22, 4) + R(52, 62, 12, 22, 4) + P('M14 48L8 64L14 62Z')],
      ['gray', E(42, 52, 30, 22) + C(72, 42, 16) + P('M82 48C90 58 90 72 84 82L78 80C82 72 82 60 76 54Z')],
      ['gray', P('M58 34C50 36 48 52 58 58C64 52 64 40 58 34Z'), 'x'], ['ink', C(76, 38, 2.6), 'x']] },

    /* ---------- eşya ---------- */
    ev: { name: 'ev', fam: 'esya', parts: [
      ['cream', R(24, 46, 52, 40, 3)],
      ['red', P('M14 50L50 16L86 50Z')],
      ['brown', R(44, 62, 13, 24, 3), 'x'], ['blue', R(29, 56, 11, 11, 2) + R(62, 56, 11, 11, 2), 'x']] },
    anahtar: { name: 'anahtar', fam: 'esya', flip: true, hole: true, parts: [
      ['yellow', R(42, 44, 46, 12, 4) + R(70, 54, 7, 14, 2) + R(80, 54, 7, 18, 2)],
      ['yellow', ring(28, 50, 18, 8)]] },
    fincan: { name: 'fincan', fam: 'esya', flip: true, parts: [
      ['blue', P('M66 40C86 38 88 70 64 68V60C76 60 76 48 66 49Z')],
      ['white', E(46, 82, 32, 6)],
      ['blue', P('M20 32H70L66 72C65 78 60 82 54 82H36C30 82 25 78 24 72Z')],
      ['white', 'M30 20Q34 14 30 8M44 22Q48 16 44 10', 'x']] },
    balon: { name: 'balon', fam: 'esya', parts: [
      ['dark', 'M50 68Q44 78 52 86Q58 92 52 96', 'l', 1.5],
      ['red', E(50, 38, 24, 28) + P('M46 66H54L56 71H44Z')],
      ['white', E(40, 28, 4, 7), 'x']] },
    roket: { name: 'roket', fam: 'esya', parts: [
      ['orange', P('M42 76H58L50 94Z')],
      ['red', P('M36 54L22 74H38ZM64 54L78 74H62Z')],
      ['white', P('M50 8C66 20 66 48 62 76H38C34 48 34 20 50 8Z')],
      ['red', P('M50 8C58 14 62 22 63 28H37C38 22 42 14 50 8Z')],
      ['blue', C(50, 44, 8), 'x']] },
    can: { name: 'çan', fam: 'esya', parts: [
      ['yellow', C(50, 80, 7)],
      ['yellow', P('M50 14C64 14 70 26 70 42V60L80 72H20L30 60V42C30 26 36 14 50 14Z')],
      ['yellow', R(46, 8, 8, 8, 3)]] },
    yelkenli: { name: 'yelkenli', fam: 'esya', flip: true, parts: [
      ['white', P('M53 14V62H84Z') + P('M47 22V62H22Z')],
      ['dark', 'M50 12V66', 'l', 2],
      ['brown', P('M12 66H88L76 84H24Z')]] },
    araba: { name: 'araba', fam: 'esya', flip: true, parts: [
      ['red', P('M10 62C10 54 14 50 22 50L32 34C34 31 37 30 40 30H62C66 30 69 32 71 35L78 50C86 50 90 54 90 62V70H10Z')],
      ['blue', P('M38 36H50V50H30ZM56 36H64L70 50H56Z'), 'x'],
      ['dark', C(30, 72, 10) + C(70, 72, 10)], ['gray', C(30, 72, 4) + C(70, 72, 4), 'x']] },
    sapka: { name: 'şapka', fam: 'esya', parts: [
      ['dark', R(14, 70, 72, 10, 5) + R(30, 20, 40, 54, 4)],
      ['red', R(30, 58, 40, 10), 'x']] },
    hediye: { name: 'hediye', fam: 'esya', parts: [
      ['yellow', P('M50 30C40 14 24 18 30 28C34 32 44 32 50 30ZM50 30C60 14 76 18 70 28C66 32 56 32 50 30Z')],
      ['purple', R(22, 44, 56, 42, 4) + R(17, 32, 66, 14, 4)],
      ['yellow', R(45, 32, 10, 54), 'x']] },
    semsiye: { name: 'şemsiye', fam: 'esya', flip: true, parts: [
      ['dark', 'M50 50V80C50 88 40 88 40 80', 'l', 3],
      ['blue', P('M12 52C12 24 88 24 88 52C82 45 75 45 69 52C63 45 56 45 50 52C44 45 37 45 31 52C25 45 18 45 12 52Z')],
      ['dark', R(48, 14, 4, 10, 2)]] },
    top: { name: 'top', fam: 'esya', parts: [
      ['blue', C(50, 52, 32)],
      ['white', P('M50 20C38 34 38 70 50 84C44 70 44 34 50 20ZM18 52C32 44 68 44 82 52C68 50 32 50 18 52Z'), 'x'],
      ['yellow', C(50, 52, 6), 'x']] },

    /* ---------- hava ve doğa ---------- */
    gunes: { name: 'güneş', fam: 'doga', parts: [
      ['orange', [0, 45, 90, 135, 180, 225, 270, 315].map((a) => P('M50 8L57 22H43Z', ' transform="rotate(' + a + ' 50 50)"')).join('')],
      ['yellow', C(50, 50, 22)]] },
    bulut: { name: 'bulut', fam: 'doga', parts: [
      ['white', P('M26 72C12 72 10 54 24 52C22 36 42 30 50 40C56 26 78 30 76 48C90 48 92 72 76 72Z')]] },
    simsek: { name: 'şimşek', fam: 'doga', flip: true, parts: [
      ['yellow', P('M62 6L24 54H46L38 94L78 40H55Z')]] },
    yaprak: { name: 'yaprak', fam: 'doga', flip: true, parts: [
      ['brown', 'M18 82L30 70', 'l', 3.5],
      ['green', P('M26 76C20 40 44 18 84 16C84 52 62 80 26 76Z')],
      ['green', 'M28 74Q50 52 74 26M44 58L40 40M56 46L64 34M42 62L56 64', 'x']] },
    cicek: { name: 'çiçek', fam: 'doga', parts: [
      ['green', 'M50 52V90', 'l', 4],
      ['green', P('M50 76C40 64 24 66 22 70C30 78 42 80 50 76Z')],
      ['pink', [0, 72, 144, 216, 288].map((a) => C(50, 22, 12, ' transform="rotate(' + a + ' 50 40)"')).join('')],
      ['yellow', C(50, 40, 10)]] },
    agac: { name: 'ağaç', fam: 'doga', clash: 'yesil', parts: [
      ['brown', R(43, 58, 14, 30, 3)],
      ['green', C(50, 36, 22) + C(30, 50, 16) + C(70, 50, 16) + C(50, 56, 16)]] },
    cam: { name: 'çam', fam: 'doga', clash: 'yesil', parts: [
      ['brown', R(44, 74, 12, 16, 3)],
      ['green', P('M50 8L74 40H62L82 62H66L86 78H14L34 62H18L38 40H26Z')]] },
    kar: { name: 'kar tanesi', fam: 'doga', parts: [
      ['blue', [0, 60, 120].map((a) => '<g transform="rotate(' + a + ' 50 50)"><path d="M50 12V88M50 24L42 16M50 24L58 16M50 76L42 84M50 76L58 84"/></g>').join(''), 'l', 4]] },
    yildiz: { name: 'yıldız', fam: 'doga', parts: [['yellow', '<polygon points="50,10 61,38 90,38 66,56 75,86 50,68 25,86 34,56 10,38 39,38"/>']] },
    ay: { name: 'ay', fam: 'doga', flip: true, parts: [['yellow', P('M62 10A40 40 0 1 0 62 90A46 46 0 0 1 62 10Z')]] },
  };
  Object.keys(OBJ).forEach((id) => { OBJ[id].id = id; });
  const IDS = Object.keys(OBJ), ofFam = (...f) => IDS.filter((id) => f.indexOf(OBJ[id].fam) >= 0);

  /* Bir parçanın öğeleri: 'l' türünde her yol ayrı ip olur. */
  function lines(p, stroke, w) {
    const els = p[1].charAt(0) === '<' ? p[1] : '<path d="' + p[1] + '"/>';
    return '<g fill="none" stroke="' + stroke + '" stroke-width="' + r1(w) + '" stroke-linecap="round" stroke-linejoin="round">' + els + '</g>';
  }
  /* Renkli kil çizim. o.sil: gölge (tek renk, ayrıntısız); o.fillHoles: gölgede delikler dolu (çeldirici). */
  function draw(id, o) {
    o = o || {};
    const ob = typeof id === 'object' ? id : OBJ[id], parts = ob.parts;
    // stil denemesi (js/shapes.js RESIM.stil): bu nesnenin seçili stilde çizimi varsa resim (gölge her zaman vektör)
    const R = S.RESIM, st = !o.sil && R.stil && R.stiller[R.stil];
    if (st && st.nesne && st.nesne.indexOf(ob.id) >= 0) return '<image href="assets/stil/' + R.stil + '/nesne-' + ob.id + '.webp?v=' + R.v + '" x="2" y="2" width="96" height="96"/>';
    if (o.sil) {
      const ink = o.ink || INK;
      return '<g fill="' + ink + '" stroke="' + ink + '" stroke-width="2.5" stroke-linejoin="round"' + (o.fillHoles ? ' class="sil-full"' : '') + '>' + parts.filter((p) => p[2] !== 'x').map((p) =>
        p[2] === 'l' ? lines(p, ink, p[3] + 5) : (o.fillHoles ? p[1].replace(/ fill-rule="evenodd"/g, '') : p[1])).join('') + '</g>';
    }
    const body = parts.filter((p) => !p[2]).map((p) => p[1]).join('');
    let out = '<g class="bz-lip" transform="translate(0 3.5)" fill="' + S.STIL.inkDeep + '" fill-opacity=".22">' + body + '</g>';
    parts.forEach((p) => {
      const t = S.toneDuz(p[0]);   // kil resimler stil dokusuyla kaplanmaz (kendi stil resimleri var)
      if (p[2] === 'x') {
        // ayrıntı: koyu ton çizgi ya da düz dolgu
        out += p[1].charAt(0) === '<' ? '<g fill="' + t.fill + '" stroke="none">' + p[1] + '</g>' : lines(p, t.edge, 3);
      } else if (p[2] === 'l') {
        out += lines(p, t.edge, p[3] + 5) + lines(p, t.fill, p[3]);
      } else {
        out += '<g fill="' + t.fill + '" stroke="' + t.edge + '" stroke-width="' + S.STIL.W.thin + '" stroke-linejoin="round">' + p[1] + '</g>' +
          '<g class="bz-gloss" fill="' + S.UP + '">' + p[1] + '</g>';
      }
    });
    return out;
  }
  /* (x, y) köşeli s boyunda kutuya; o.flip ayna */
  function at(id, x, y, s, o) {
    const k = s / 100, f = o && o.flip;
    return '<g transform="translate(' + r1(x + (f ? s : 0)) + ' ' + r1(y) + ') scale(' + (f ? -k : k) + ' ' + k + ')">' + draw(id, o) + '</g>';
  }
  /* merkezi (cx, cy) olan s boyunda */
  const atC = (id, cx, cy, s, o) => at(id, cx - s / 2, cy - s / 2, s, o);
  /* şık: kutu içinde nesne */
  const opt = (id) => ({ html: S.svg(100, 100, at(id, 4, 4, 92), { cls: 'opt-svg' }), key: 'o' + id });
  /* yazı içinde küçük resim (açıklama, denklem) */
  const icon = (id) => '<svg class="ob-in" viewBox="0 0 100 100" aria-label="' + OBJ[id].name + '" role="img">' + draw(id) + '</svg>';

  /* Havuzdan n nesne: aynı benzerlik grubundan (clash) en çok bir tane. */
  function pick(rng, pool, n) {
    const out = [], used = new Set();
    for (const id of rng.shuffle(pool)) {
      const c = OBJ[id].clash;
      if (c && used.has(c)) continue;
      if (c) used.add(c);
      out.push(id);
      if (out.length === n) return out;
    }
    throw new Error('yeterli nesne yok');
  }

  /* ---------- Gölge için parametrik siluetler ----------
     Her biri parça listesi döndürür (OBJ ile aynı biçim), böylece renkli ve gölge çizimi aynı yoldan geçer. */
  const PARAM = {
    /* kaktüs: arms = [{ s: -1 sol | 1 sağ, y: 0 alt | 1 orta | 2 üst }] */
    kaktus(p) {
      // aynı yanda yalnız alt ve üst kol birlikte olabilir (orta kol öbürlerine değer)
      const ys = [66, 50, 34], d = p.arms.map((a) => { const y = ys[a.y], x = 50 + a.s * 10, x2 = 50 + a.s * 26; return 'M' + x + ' ' + y + 'H' + x2 + 'V' + (y - 12); }).join('');
      return [['orange', R(30, 80, 40, 12, 3)], ['green', d, 'l', 11], ['green', R(41, 18, 18, 66, 9)], ['green', 'M50 26V76', 'x']];
    },
    /* taç: k sivri, gem: üstlerinde top var mı */
    tac(p) {
      const k = p.k, w = 64, x0 = 18, step = w / (k - 1);
      let d = 'M' + x0 + ' 78V' + 30;
      for (let i = 1; i < k; i++) d += 'L' + r1(x0 + step * (i - 0.5)) + ' 54L' + r1(x0 + step * i) + ' 30';
      d += 'V78Z';
      const balls = p.gem ? Array.from({ length: k }, (_, i) => C(r1(x0 + step * i), 26, 5)).join('') : '';
      return [['yellow', P(d) + balls], ['red', C(50, 66, 5) + C(32, 66, 4) + C(68, 66, 4), 'x']];
    },
    /* dişli: k diş, hole: 'o' yuvarlak | 's' kare delik */
    disli(p) {
      const k = p.k, Ro = 40, Ri = 30;
      let d = '';
      for (let i = 0; i < k; i++) {
        const a0 = (i / k) * 2 * Math.PI, hw = Math.PI / k * 0.5;
        const pt = (a, r) => r1(50 + r * Math.cos(a)) + ' ' + r1(50 + r * Math.sin(a));
        d += (i ? 'L' : 'M') + pt(a0 - hw * 1.2, Ri) + 'L' + pt(a0 - hw * 0.8, Ro) + 'L' + pt(a0 + hw * 0.8, Ro) + 'L' + pt(a0 + hw * 1.2, Ri);
      }
      d += 'Z' + (p.hole === 's' ? 'M41 41H59V59H41Z' : 'M39 50a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z');
      return [['gray', P(d, EO)]];
    },
    /* düğme: n delik (2, 3 ya da 4) */
    dugme(p) {
      const spots = { 2: [[40, 50], [60, 50]], 3: [[50, 40], [40, 58], [60, 58]], 4: [[40, 40], [60, 40], [40, 60], [60, 60]] }[p.n];
      return [['blue', P('M12 50a38 38 0 1 0 76 0a38 38 0 1 0 -76 0Z' + spots.map((s) => 'M' + (s[0] - 5) + ' ' + s[1] + 'a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z').join(''), EO)],
        ['blue', C(50, 50, 28, ' fill="none"'), 'x']];
    },
    /* yan yana evler: hs = her evin kat sayısı (1-3), roofs = 't' üçgen | 'f' düz | 'd' kubbe */
    evler(p) {
      const n = p.hs.length, w = 84 / n, out = [], wall = ['cream', 'yellow', 'white'], roofC = ['red', 'blue', 'purple'];
      p.hs.forEach((h, i) => {
        const x = 8 + i * w, top = 90 - h * 20, rf = p.roofs[i];
        const roof = rf === 't' ? P('M' + r1(x - 1) + ' ' + top + 'L' + r1(x + w / 2) + ' ' + (top - 16) + 'L' + r1(x + w + 1) + ' ' + top + 'Z')
          : rf === 'd' ? P('M' + r1(x + 2) + ' ' + top + 'A' + r1(w / 2 - 2) + ' ' + r1(w / 2 - 2) + ' 0 0 1 ' + r1(x + w - 2) + ' ' + top + 'Z')
            : R(r1(x - 1), top - 6, r1(w + 2), 6, 2);
        out.push([wall[i % 3], R(r1(x + 1), top, r1(w - 2), h * 20)]);
        out.push([roofC[i % 3], roof]);
        out.push(['blue', R(r1(x + w / 2 - 5), top + 6, 10, 8, 2), 'x']);
      });
      return out;
    },
  };

  S.OBJ = OBJ;
  S.Obj = { OBJ: OBJ, IDS: IDS, ofFam: ofFam, draw: draw, at: at, atC: atC, opt: opt, icon: icon, pick: pick, PARAM: PARAM };

  if (typeof module !== 'undefined') module.exports = Bilsem;
})(typeof window !== 'undefined' ? window : globalThis);
