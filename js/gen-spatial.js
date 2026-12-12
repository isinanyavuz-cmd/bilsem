/* Uzamsal sorular: döndürme, ayna görüntüsü, küp sayma, üst üste şekiller */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q, G = S.Grid;
  const COL = S.COLOR_IDS, r1 = S.r1;

  const tf = (rot, mirror) => ({ rot: ((rot % 360) + 360) % 360, mirror: !!mirror });
  const objOpt = (o, t) => ({ html: S.objSvg(o, t), key: S.objKey(o, t) });
  const gridOpt = (o, m) => ({ html: S.gridSvg(m, o.pal), key: 'g' + G.key(m) + o.pal.join('') });
  const gridObj = (rng, n) => S.randObj(rng, n === 5 ? { kind: 'grid', n: 5, cells: rng.int(9, 11), accent: 3 }
    : n === 4 ? { kind: 'grid', n: 4, cells: rng.int(6, 8), accent: 2 } : { kind: 'grid', n: 3, cells: rng.int(4, 5), accent: 1 });

  /* sağı solu farklı, yöne bakan kil resimler (yandan hayvanlar, eşyalar): döndürme ve ayna sorularında */
  /* Oyunların tek şekil grupları (2026-12-12; eskiden ikisi de aynı kil resimleri kullanırdı). Resimler kendi renginde (S.Img.renk). */
  const FACING = S.SET.tasit;      // Döndürme: yandan taşıtlar
  const yonlu = (id) => ({ kind: 'shape', shape: id, color: S.Img.renk(id) });

  /* Doğru şekle çok benzeyen, tek karesi kaymış çeldiriciler */
  function nearMisses(rng, o, m, count) {
    const out = [];
    for (let i = 0; i < count * 3; i++) out.push(gridOpt(o, G.nudge(rng, m, 2, ['move'])));
    return out;
  }

  /* Dönüş yönünü gösteren yay biçimli ok */
  function turnIcon(turn, cx, cy) {
    const R = 30, end = turn === 90 ? 0 : turn === 270 ? 180 : 90, sweep = turn === 270 ? 0 : 1;
    const p = (deg, rad) => [cx + rad * Math.cos(deg * Math.PI / 180), cy + rad * Math.sin(deg * Math.PI / 180)];
    const a = p(-90, R), b = p(end, R), tdeg = end + (sweep ? 90 : -90);
    const tip = [b[0] + 15 * Math.cos(tdeg * Math.PI / 180), b[1] + 15 * Math.sin(tdeg * Math.PI / 180)];
    const b1 = p(end, R - 12), b2 = p(end, R + 12), P = (pt) => r1(pt[0]) + ' ' + r1(pt[1]);
    const ac = S.STIL.accent;
    return '<path d="M' + P(a) + 'A' + R + ' ' + R + ' 0 0 ' + sweep + ' ' + P(b) + '" fill="none" stroke="' + ac + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M' + P(tip) + 'L' + P(b1) + 'L' + P(b2) + 'Z" fill="' + ac + '" stroke="' + ac + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + S.INK + '"/>';
  }
  /* Ayna (dik cam şerit) ve su (dalgalı çizgi) simgeleri */
  const flipIcon = (water, cx, cy) => (water ? S.waterLine(cx - 35, cx + 35, cy, 6) : S.mirrorLine(cx, cy - 34, cy + 34));
  const TURN_LABEL = { 90: 'çeyrek tur sağa', 270: 'çeyrek tur sola', 180: 'yarım tur' };
  const TURN_TEXT = { 90: 'sağa doğru çeyrek tur dönüyor', 270: 'sola doğru çeyrek tur dönüyor', 180: 'yarım tur dönüyor' };

  /* ---------- Döndürme ---------- */
  B.GEN.rotate = function (rng, level) {
    // üçüncü dalga (Kolay/Orta/Zor %35): kareli şekil yerine yöne bakan kil resim, harf/rakam ya da bayrak/L şekli
    // Kademeler ayrışsın (2026-12-09): resimli soruda Kolay yalnız kil resim, Orta harf/rakam ya da bayrak/L, Zor hepsi ama iki çeyrek tur.
    // Eskiden üç kademe de aynı resim havuzundan tek çeyrek tur soruyordu: Orta soruların beşte biri Kolay'da da çıkıyordu.
    // Sinan 2026-12-12 (deneme panelinde Orta'da taşıt çıkmıyordu): Orta'da da taşıt var. Kademeler aynı resmi sormasın diye havuz bölünür:
    // Kolay ilk dört taşıt, Orta kalan üçü, Zor hepsi (iki çeyrek tur).
    const pic = level < 4 && rng.chance(0.35) ? (level === 1 ? 'obj' : level === 2 ? rng.pick(['obj', 'glyph']) : rng.pick(['obj', 'obj', 'glyph'])) : null;   // 2026-12-12: bayrak ve L çıktı, şekil grubu yalnız taşıtlar
    const tasit = level === 1 ? FACING.slice(0, 4) : level === 2 ? FACING.slice(4) : FACING;
    const s = 150, o = pic === 'obj' ? yonlu(rng.pick(tasit)) : pic ? S.randObj(rng, { kind: pic }) : gridObj(rng, level === 1 ? 3 : level === 3 ? 5 : 4);
    const figure = S.objTile(o, tf(0), 6, 6, s);
    const q = {};

    if (level < 4) {
      // sağa ya da sola; bir, iki ya da üç kez çeyrek tur. İki çeyrek tur bazen "yarım tur" diye sorulur.
      const right = rng.chance(0.5), k = level < 3 ? 1 : pic ? 2 : rng.pick([1, 2, 2])   /* Sinan 2026-12-05: Kolay ve Orta'da en çok 1, Zor'da en çok 2 çeyrek tur */, half = k === 2 && rng.chance(0.3);
      const turn = (right ? 90 * k : 360 - 90 * k) % 360, yon = right ? 'sağa' : 'sola', KEZ = ['', 'bir', 'iki', 'üç'];
      q.prompt = half ? 'Şekil yarım tur dönerse (baş aşağı) hangisi olur?' : 'Şekil ' + yon + ' doğru ' + KEZ[k] + ' kez çeyrek tur dönerse hangisi olur?';
      const cx = s + 100, label = half ? 'yarım tur' : k === 1 ? 'çeyrek tur ' + yon : yon + ' ' + k + ' kez çeyrek tur';
      const times = (half || k === 1) ? '' : S.badge(cx + 50, 30, '×' + k, 17);
      q.stem = S.svg(s + 200, s + 12, figure + turnIcon(half ? 180 : right ? 90 : 270, cx, 66) + times + S.label(cx, 130, label, 17), { maxW: 380 });
      q.explain = k === 1 ? (right ? 'Sağa doğru çeyrek turda üstteki kısım sağa, sağdaki kısım alta geçer.' : 'Sola doğru çeyrek turda üstteki kısım sola, soldaki kısım alta geçer.')
        : k === 2 ? (half ? 'Yarım turda üst ile alt, sağ ile sol yer değiştirir.' : 'İki çeyrek tur bir yarım tur eder: üst ile alt, sağ ile sol yer değiştirir.')
          : right ? 'Sağa üç çeyrek tur, sola bir çeyrek tur ile aynı yere getirir: üstteki kısım sola geçer.'
            : 'Sola üç çeyrek tur, sağa bir çeyrek tur ile aynı yere getirir: üstteki kısım sağa geçer.';
      q.meta = { m: o.m, obj: pic ? o : null, turn: turn, right: right, k: k, result: o.m ? G.tf(o.m, tf(turn)) : null };
      const rots = rng.shuffle([turn + 90, turn + 180, turn + 270].map((r) => objOpt(o, tf(r))));
      const mirs = rng.shuffle([turn + 90, turn + 180, turn + 270].map((r) => objOpt(o, tf(r, true))));
      const wrong = level === 1 ? [rots[0], rots[1], objOpt(o, tf(turn, true)), mirs[0]]
        : level === 2 ? [objOpt(o, tf(turn, true)), mirs[0], rots[0], rots[1]]
          : pic ? [objOpt(o, tf(turn, true)), rots[0], mirs[0], rots[1], mirs[1], rots[2], mirs[2]]
            : [objOpt(o, tf(turn, true))].concat(nearMisses(rng, o, G.tf(o.m, tf(turn)), 1).slice(0, 1), [rots[0]], nearMisses(rng, o, G.tf(o.m, tf(turn)), 1), rots);
      return Q.finish(rng, q, objOpt(o, tf(turn)), wrong);
    }

    // iki adım: bir dönüş ve bir yansıma (sırası rastgele)
    const turn = rng.pick([90, 270, 180]), water = rng.chance(0.4), turnFirst = rng.chance(0.5);
    const doTurn = (m) => G.tf(m, tf(turn)), doFlip = (m) => (water ? G.flipV(m) : G.flipH(m));
    const result = turnFirst ? doFlip(doTurn(o.m)) : doTurn(doFlip(o.m));
    const flipText = water ? 'sudaki yansıması alınıyor' : 'aynadaki görüntüsü alınıyor';
    q.prompt = 'Şekil önce ' + (turnFirst ? TURN_TEXT[turn] : flipText) + ', sonra ' + (turnFirst ? flipText : TURN_TEXT[turn]) + '. Sonunda hangisi olur?';
    const icon = (isTurn, cx) => (isTurn ? turnIcon(turn, cx, 62) : flipIcon(water, cx, 62)) +
      S.label(cx, 128, isTurn ? TURN_LABEL[turn] : water ? 'su' : 'ayna', 16);
    const badge = (n, cx) => S.badge(cx, 15, n, 12);
    q.stem = S.svg(s + 262, s + 12, figure + badge(1, s + 72) + icon(turnFirst, s + 72) + badge(2, s + 194) + icon(!turnFirst, s + 194), { maxW: 440 });
    q.explain = 'Adım adım düşün: önce ' + (turnFirst ? TURN_TEXT[turn] : flipText) + ', sonra ' + (turnFirst ? flipText : TURN_TEXT[turn]) +
      '. Aynada sağ ile sol, suda üst ile alt yer değiştirir.';
    q.meta = { m: o.m, turn: turn, water: water, turnFirst: turnFirst, result: result };
    const wrong = rng.shuffle([doTurn(o.m), doFlip(o.m), turnFirst ? doTurn(doFlip(o.m)) : doFlip(doTurn(o.m))]).concat(rng.shuffle(S.TFS).map((t) => G.tf(o.m, t)));
    return Q.finish(rng, q, gridOpt(o, result), wrong.map((m) => gridOpt(o, m)));
  };

  /* ---------- Ayna Görüntüsü ---------- */
  /* Kareli şekil dışındaki resimler (2026-12-05, Sinan: "görüntüler hep kareli ızgara"): harf/rakam, şekillerden resim, saat.
     Her resim iki dönüşümle çizilir: P parçaların yerini, O parçaların kendi yönünü belirler. Doğru cevapta ikisi aynıdır;
     "yerler aynalı ama harfler düz" gibi yakın yanlışlarda ayrılır. */
  /* Bölümün kendi takımları (2026-12-10). FULL: döndürünce ve aynalayınca hiç değişmeyenler (papatya, tekerlek, pul; dört
     yönde eş). UPRIGHT: sağı solu eş, başı ve ayağı belli olanlar (aynada aynı kalır, suda baş aşağı döner). */
  const FULL = S.SET.aynaTam, UPRIGHT = S.SET.aynaDik;
  const LATTICE = [22, 50, 78];
  function scenePic(items) {
    const ori = (o, T) => (o.kind === 'glyph' || o.kind === 'obj' || S.SHAPES[o.shape].chiral ? T.rot + (T.mirror ? 'm' : '') : FULL.indexOf(o.shape) >= 0 ? '' : T.rot);
    const place = (it, T) => {
      let dx = it.x - 50, dy = it.y - 50;
      if (T.mirror) dx = -dx;
      for (let k = 0; k < T.rot / 90; k++) { const t = dx; dx = -dy; dy = t; }
      return [50 + dx, 50 + dy];
    };
    return {
      items: items,
      draw: (P, O, x, y, size) => items.map((it) => { const p = place(it, P), sz = it.s * size / 100; return S.objDraw(it.o, O, x + p[0] * size / 100 - sz / 2, y + p[1] * size / 100 - sz / 2, sz); }).join(''),
      key: (P, O) => 's' + items.map((it) => (it.o.ch || it.o.shape || it.o.id) + (it.o.color || '') + '@' + place(it, P).join(',') + ':' + ori(it.o, O)).sort().join('|'),
    };
  }
  function clockPic(hAng, mAng) {
    const T_ = S.STIL, ang = (a, T) => ((((T.mirror ? -a : a) + T.rot) % 360) + 360) % 360;
    return {
      draw: (P, O, x, y, size) => {
        const cx = x + size / 2, cy = y + size / 2, R = size * 0.46;
        const pt = (a, r) => r1(cx + r * Math.sin(a * Math.PI / 180)) + ' ' + r1(cy - r * Math.cos(a * Math.PI / 180));
        let o = '<circle class="bz-lip" cx="' + r1(cx) + '" cy="' + r1(cy + size * 0.035) + '" r="' + r1(R) + '" fill="' + T_.tileLip + '"/>' +
          '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(R) + '" fill="' + T_.tile + '" stroke="' + T_.tileLine + '" stroke-width="' + r1(size * 0.035) + '"/>';
        for (let k = 0; k < 12; k++) o += '<path d="M' + pt(k * 30, R * 0.8) + 'L' + pt(k * 30, R * 0.9) + '" stroke="' + T_.soft + '" stroke-width="' + r1(size * 0.022) + '" stroke-linecap="round"/>';
        const top = ang(0, P);
        o += '<circle cx="' + pt(top, R * 0.84).split(' ')[0] + '" cy="' + pt(top, R * 0.84).split(' ')[1] + '" r="' + r1(R * 0.11) + '" fill="' + T_.accent + '"/>';
        o += '<path d="M' + r1(cx) + ' ' + r1(cy) + 'L' + pt(ang(mAng, P), R * 0.7) + '" stroke="' + S.INK + '" stroke-width="' + r1(size * 0.045) + '" stroke-linecap="round"/>' +
          '<path d="M' + r1(cx) + ' ' + r1(cy) + 'L' + pt(ang(hAng, P), R * 0.44) + '" stroke="' + S.INK + '" stroke-width="' + r1(size * 0.075) + '" stroke-linecap="round"/>' +
          '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(size * 0.045) + '" fill="' + T_.accent + '"/>';
        return o;
      },
      key: (P) => 'k' + [0, hAng, mAng].map((a) => ang(a, P)).join(','),
    };
  }
  /* Kadranlı nesneler (Sinan 2026-12-12: Ayna Görüntüsü'nün şekil grubu, duvar saati gibi): pusula, hız göstergesi, baskül,
     kronometre, çalar saat. Gövdenin sağı solu eş, ibreler değil: aynada ibrenin yana bakışı ters döner. Çizim 100 birimlik
     yerel düzlemde, merkez (0, 0); dönüş ve ayna tek bir <g transform> ile uygulanır. Açılar tepeden saat yönünde derece. */
  const KADRAN = {
    pusula: { ad: 'Pusulanın', n: 1 },
    hiz: { ad: 'Hız göstergesinin', n: 1 },
    baskul: { ad: 'Baskülün', n: 1 },
    krono: { ad: 'Kronometrenin', n: 2 },
    calar: { ad: 'Çalar saatin', n: 2 },
  };
  function kadranPic(tur, acilar) {
    const T_ = S.STIL, INK = S.INK, RED = S.COLORS.red.fill;
    const nk = (a, r) => r1(r * Math.sin(a * Math.PI / 180)) + ' ' + r1(-r * Math.cos(a * Math.PI / 180));
    const govde = (r, cy) => '<circle cx="0" cy="' + (cy || 0) + '" r="' + r + '" fill="' + T_.tile + '" stroke="' + INK + '" stroke-width="3.2"/>';
    const cizgi = (a, r0, r1_, w, renk) => '<path d="M' + nk(a, r0) + 'L' + nk(a, r1_) + '" stroke="' + (renk || T_.soft) + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    const ibre = (a, r, w) => '<path d="M0 0L' + nk(a, r) + '" stroke="' + INK + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    const gobek = (r) => '<circle r="' + r + '" fill="' + T_.accent + '" stroke="' + INK + '" stroke-width="1.6"/>';
    const ciz = () => {
      let o = '';
      if (tur === 'pusula') {
        o += govde(42) + '<circle r="33" fill="none" stroke="' + T_.tileLine + '" stroke-width="1.6"/>';
        for (let k = 0; k < 8; k++) o += cizgi(k * 45, k % 2 ? 35 : 31, 39, k % 2 ? 1.6 : 2.6);
        o += '<path d="M0 -41L-6 -31H6Z" fill="' + T_.accent + '" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round"/>';   // kuzey işareti
        const a = acilar[0], uc = nk(a, 29), kuy = nk(a + 180, 29), y1 = nk(a + 90, 6.5), y2 = nk(a - 90, 6.5);
        o += '<path d="M' + uc + 'L' + y1 + 'L' + y2 + 'Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<path d="M' + kuy + 'L' + y1 + 'L' + y2 + 'Z" fill="' + T_.white + '" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>' + gobek(3.6);
      } else if (tur === 'hiz') {
        o += govde(43);
        for (let a = -120; a <= 120; a += 20) o += cizgi(a, a % 60 ? 33 : 29, 38, a % 60 ? 1.6 : 2.8);
        o += '<rect x="-11" y="17" width="22" height="9" rx="2.5" fill="' + T_.tileLine + '" stroke="' + INK + '" stroke-width="1.4"/>';   // kilometre sayacı
        o += ibre(acilar[0], 33, 3.6) + gobek(5);
      } else if (tur === 'baskul') {
        o += '<rect x="-40" y="-36" width="80" height="78" rx="12" fill="' + T_.tile + '" stroke="' + INK + '" stroke-width="3.2"/>' +
          '<rect x="-44" y="-45" width="88" height="10" rx="4" fill="' + T_.tileLine + '" stroke="' + INK + '" stroke-width="2"/>' +   // kefe
          '<path d="M-30 -2A34 34 0 0 1 30 -2L0 14Z" fill="' + T_.white + '" stroke="' + T_.tileLine + '" stroke-width="1.6" stroke-linejoin="round"/>';
        o += '<g transform="translate(0 14)">';
        for (let a = -60; a <= 60; a += 15) o += cizgi(a, a % 30 ? 33 : 29, 37, a % 30 ? 1.4 : 2.4);
        o += ibre(acilar[0], 34, 3.2) + gobek(4.5) + '</g>';
        o += '<rect x="-26" y="26" width="52" height="8" rx="4" fill="' + T_.tileLine + '"/>';
      } else if (tur === 'krono') {
        o += '<rect x="-6" y="-50" width="12" height="8" rx="2" fill="' + T_.tileLine + '" stroke="' + INK + '" stroke-width="1.6"/>' +
          '<circle cy="-53" r="4" fill="none" stroke="' + INK + '" stroke-width="2"/>' + govde(40, 2);
        o += '<g transform="translate(0 2)">';
        for (let k = 0; k < 12; k++) o += cizgi(k * 30, k % 3 ? 33 : 30, 37, k % 3 ? 1.5 : 2.6);
        o += '<circle cy="15" r="9" fill="' + T_.white + '" stroke="' + T_.tileLine + '" stroke-width="1.4"/>' +
          '<path d="M0 15L' + r1(8 * Math.sin(acilar[1] * Math.PI / 180)) + ' ' + r1(15 - 8 * Math.cos(acilar[1] * Math.PI / 180)) + '" stroke="' + RED + '" stroke-width="2" stroke-linecap="round"/>';
        o += ibre(acilar[0], 33, 3) + gobek(4.2) + '</g>';
      } else {
        o += [-1, 1].map((sx) => '<circle cx="' + 26 * sx + '" cy="-33" r="12" fill="' + T_.accent + '" stroke="' + INK + '" stroke-width="2"/>').join('') +
          '<path d="M0 -46V-36M-24 34L-31 45M24 34L31 45" stroke="' + INK + '" stroke-width="3.4" stroke-linecap="round"/>' + govde(37, 4);
        o += '<g transform="translate(0 4)">';
        for (let k = 0; k < 12; k++) o += cizgi(k * 30, 29, 33, k % 3 ? 1.5 : 2.6);
        o += ibre(acilar[1], 26, 2.8) + ibre(acilar[0], 17, 4.6) + gobek(3.6) + '</g>';
      }
      return o;
    };
    const ang = (a, T) => ((((T.mirror ? -a : a) + T.rot) % 360) + 360) % 360;
    return {
      tur: tur, acilar: acilar,
      draw: (P, O, x, y, size) => '<g transform="translate(' + r1(x + size / 2) + ' ' + r1(y + size / 2) + ') rotate(' + P.rot + ') scale(' + (P.mirror ? -1 : 1) * r1(size / 100 * 1000) / 1000 + ' ' + r1(size / 100 * 1000) / 1000 + ')">' + ciz() + '</g>',
      key: (P) => 'd' + tur + ':' + [0].concat(acilar).map((a) => ang(a, P)).join(','),
    };
  }
  B.kadranPic = kadranPic;   // bölüm simgesi (js/app.js)
  /* İbre açısı: tepeye ya da alta bakmasın (aynada aynı kalır), yan yatık da olmasın (suda aynı kalır) */
  const eksenUzak = (a) => [0, 90, 180, 270].every((b) => { const d = (((a - b) % 360) + 360) % 360; return Math.min(d, 360 - d) >= 20; });
  const yanAci = (rng, lo, hi) => rng.pick(Array.from({ length: (hi - lo) / 10 + 1 }, (_, i) => lo + i * 10).filter(eksenUzak));
  const picOpt = (pic, P, O) => ({ html: S.svg(100, 100, pic.draw(P, O || P, 8, 6, 84), { cls: 'opt-svg' }), key: pic.key(P, O || P) });
  const distinct8 = (pic) => new Set(S.TFS.map((t) => pic.key(t, t))).size === 8;

  /* Kareli olmayan ayna sorusu. kind: 'word' harf/rakam, 'clock' duvar saati, 'kadran' öbür kadranlı nesneler. */
  function mirrorPic(rng, level, kind) {
    const n = level === 1 ? (kind === 'shapes' ? 3 : 1) : level === 2 ? (kind === 'shapes' ? 4 : 2) : (kind === 'shapes' ? 5 : 3);
    let pic, near = [], hm;
    const I = tf(0), water = rng.chance(0.4), ans = water ? tf(180, true) : tf(0, true), other = water ? tf(0, true) : tf(180, true);
    for (let t = 0; ; t++) {
      if (t > 300) throw new Error('ayna resmi üretilemedi');
      if (kind === 'clock') {
        // Orta'da yelkovan çeyreklerde (12, 3, 6, 9), Zor'da ara sayılarda: iki kademe aynı saati sormaz
        const h = rng.int(1, 12), m = rng.pick(level === 2 ? [0, 15, 30, 45] : level === 3 ? [5, 10, 20, 25, 35, 40, 50, 55] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
        hm = [(h % 12) * 30 + m / 2, m * 6];
        if (Math.abs(hm[0] - hm[1]) < 40 || Math.abs(hm[0] - hm[1]) > 320) continue;       // akrep ile yelkovan üst üste binmesin
        pic = clockPic(hm[0], hm[1]);
      } else if (kind === 'kadran') {
        // Kolay tek ibreliler (pusula, hız göstergesi, baskül), Orta kronometre ve çeyrek saatli çalar saat, Zor ara dakikalı çalar saat:
        // kademeler aynı resmi sormaz
        const tur = level === 1 ? rng.pick(['pusula', 'hiz', 'baskul']) : level === 2 ? rng.pick(['krono', 'calar']) : 'calar';
        if (tur === 'calar') {
          const h = rng.int(1, 12), m = rng.pick(level === 2 ? [0, 15, 30, 45] : [5, 10, 20, 25, 35, 40, 50, 55]);
          hm = [(h % 12) * 30 + m / 2, m * 6];
          if (Math.abs(hm[0] - hm[1]) < 40 || Math.abs(hm[0] - hm[1]) > 320) continue;
        } else hm = tur === 'hiz' ? [yanAci(rng, -110, 110)] : tur === 'baskul' ? [yanAci(rng, -50, 50)] : tur === 'pusula' ? [yanAci(rng, 0, 350)] : [yanAci(rng, 0, 350), rng.pick([40, 70, 110, 140, 220, 250, 290, 320])];
        pic = kadranPic(tur, hm);
      } else {
        const xs = n === 1 ? [50] : n === 2 ? [27, 73] : [18, 50, 82], sz = n === 1 ? 84 : n === 2 ? 52 : 39, cols = rng.shuffle(COL);
        pic = scenePic(rng.sample(S.GLYPHS, n).map((ch, i) => ({ o: { kind: 'glyph', ch: ch, color: cols[i] }, x: xs[i], y: 50, s: sz })));
      }
      if (distinct8(pic)) break;
    }
    if (kind === 'clock') {
      // yakın yanlış: doğru yansımada yelkovan ya da akrep bir sayı kaymış
      near = rng.shuffle([[hm[0], hm[1] + 30], [hm[0], hm[1] - 30], [hm[0] + 30, hm[1]], [hm[0] - 30, hm[1]]]).map((a) => picOpt(clockPic(a[0], a[1]), ans));
    } else if (kind === 'kadran') {
      // yakın yanlış: doğru yansımada ibrelerden biri biraz kaymış (baskülde ibre pencereden çıkmasın)
      const d = pic.tur === 'baskul' ? 20 : 30, lim = pic.tur === 'baskul' ? 60 : pic.tur === 'hiz' ? 120 : 999;
      near = rng.shuffle(hm.flatMap((a, i) => [d, -d].map((x) => hm.map((b, j) => (i === j ? b + x : b))))
        .filter((v) => Math.abs(v[0]) <= lim && (pic.tur === 'calar' || eksenUzak(v[0])))).map((a) => picOpt(kadranPic(pic.tur, a), ans));
    } else {
      // yakın yanlış: yerler doğru ama parçalar kendi içinde çevrilmemiş (ya da tersi); iki parçanın yeri değişmiş
      near = [picOpt(pic, ans, I), picOpt(pic, I, ans)];
      if (pic.items.length > 1) {
        const it = pic.items.map((x) => Object.assign({}, x)), i = rng.int(0, it.length - 2), a = it[i].o;
        it[i].o = it[i + 1].o; it[i + 1].o = a;
        near.push(picOpt(scenePic(it), ans));
      }
      near = rng.shuffle(near);
    }
    return { pic: pic, water: water, ans: ans, other: other, near: near };
  }

  B.GEN.mirror = function (rng, level) {
    // Şekil grubu kadranlı nesneler (Sinan 2026-12-12: "ayna görüntüsünde duvar saati şekli olsun"): duvar saati ('clock'),
    // pusula, hız göstergesi, baskül, kronometre, çalar saat ('kadran'). Kareli şekil ve harf soruları azaldı; şekilli resim ve çiftlik hayvanları kalktı.
    const kind = level === 4 ? 'grid' : rng.pick([null, ['grid', 'word', 'kadran', 'kadran', 'kadran'], ['grid', 'word', 'clock', 'kadran', 'kadran'], ['grid', 'word', 'clock', 'clock', 'kadran', 'kadran']][level]);
    if (kind !== 'grid') {
      const M = mirrorPic(rng, level, kind), s = 130, g = 22, q = {}, I = tf(0);
      const noun = kind === 'clock' ? 'Saatin' : kind === 'kadran' ? KADRAN[M.pic.tur].ad : M.pic.items.length > 1 ? 'Yazının' : 'Şeklin';
      const tile = (x, y) => (kind === 'clock' || kind === 'kadran' ? '' : S.tile(x, y, s)) + M.pic.draw(I, I, x + s * 0.09, y + s * 0.09, s * 0.82);
      q.prompt = noun + (M.water ? ' sudaki yansıması hangisi?' : ' aynadaki görüntüsü hangisi?') + (kind === 'clock' ? ' Turuncu nokta saatin tepesidir.' : '');
      if (!M.water) {
        const W = s * 2 + g * 2 + 12, H = s + 12, mx = 6 + s + g;
        q.stem = S.svg(W, H, tile(6, 6) + S.mirrorLine(mx, 2, H - 2) + S.qtile(mx + g, 6, s), { maxW: 310 });
      } else {
        const W = s + 12, my = 6 + s + g;
        q.stem = S.svg(W, s * 2 + g * 2 + 12, tile(6, 6) + S.waterLine(2, W, my, 4) + S.qtile(6, my + g, s), { maxW: 150 });
      }
      q.explain = (M.water ? 'Suda üst ile alt yer değiştirir; sağ ve sol aynı kalır.' : 'Aynada sağ ile sol yer değiştirir; üst ve alt aynı kalır.') +
        (kind === 'word' && M.pic.items.length > 1 ? ' Hem harflerin sırası hem de her harfin kendisi çevrilir.' : kind === 'clock' ? ' Turuncu nokta saatin tepesini gösterir.' : kind === 'kadran' ? ' İbreler de ters yana döner.' : '');
      q.meta = { kind: kind, water: M.water, tur: M.pic.tur };
      const plain = [M.other, tf(180), I].map((t) => picOpt(M.pic, t));
      const turns = rng.shuffle([tf(90), tf(270), tf(90, true)]).map((t) => picOpt(M.pic, t));
      // saatte nokta doğru yerde, akrep ya da yelkovan kaymış şıklar öne alınır: yalnız noktaya bakarak eleme yapılamaz
      const wrong = kind === 'clock' || (kind === 'kadran' && level > 1) ? M.near.slice(0, 2).concat(rng.shuffle(plain), M.near.slice(2), turns)
        : level < 3 ? rng.shuffle(plain).concat(turns) : M.near.slice(0, 1).concat(rng.shuffle(plain), M.near.slice(1), turns);
      const right = picOpt(M.pic, M.ans), top = (o) => o.key.split(',')[0];
      return Q.finish(rng, q, right, wrong, 4, kind === 'clock' || (kind === 'kadran' && level > 1) ? { need: { ok: (d) => top(d) === top(right), count: 2 } } : undefined);
    }
    const o = gridObj(rng, level === 1 ? 3 : level === 2 ? 4 : 5);
    const s = 130, g = 22, q = {};
    const tile = (x, y) => S.objTile(o, tf(0), x, y, s);
    const mirrorLine = S.mirrorLine, waterLine = (x0, x1, y) => S.waterLine(x0, x1, y, 4);

    if (level === 4) {
      // önce ayna, sonra su: şekil baş aşağı döner
      const W = s * 2 + g * 2 + 12, mx = 6 + s + g, my = 6 + s + g;
      q.prompt = 'Şekil önce aynada, sonra suda yansıyor. Soru işaretinin yerine hangisi gelir?';
      q.stem = S.svg(W, W, tile(6, 6) + mirrorLine(mx, 2, 6 + s + 4) +
        S.ghost(mx + g, 6, s) +
        waterLine(mx + g - 10, W - 2, my) + S.qtile(mx + g, my + g, s), { maxW: 300 });
      q.explain = 'Aynada sağ ile sol, suda üst ile alt yer değiştirir. İkisi birlikte şekli baş aşağı çevirir.';
      const ans = G.tf(o.m, tf(180));
      // yakın yanlışlar yalnız doğru cevabın değil, öbür dönüşümlerin de yakını olur: doğru şık "merkezde" kalmaz
      const wrong = nearMisses(rng, o, ans, 1).slice(0, 1).concat(rng.shuffle([G.flipH(o.m), G.flipV(o.m), o.m]).map((m) => gridOpt(o, m)),
        nearMisses(rng, o, G.flipH(o.m), 1).slice(0, 1), nearMisses(rng, o, G.flipV(o.m), 1).slice(0, 1), nearMisses(rng, o, o.m, 1).slice(0, 1));
      return Q.finish(rng, q, gridOpt(o, ans), wrong);
    }

    const water = rng.chance(0.4);
    q.prompt = water ? 'Şeklin sudaki yansıması hangisi?' : 'Şeklin aynadaki görüntüsü hangisi?';
    if (!water) {
      const W = s * 2 + g * 2 + 12, H = s + 12, mx = 6 + s + g;
      q.stem = S.svg(W, H, tile(6, 6) + mirrorLine(mx, 2, H - 2) + S.qtile(mx + g, 6, s), { maxW: 310 });
    } else {
      const W = s + 12, my = 6 + s + g;
      q.stem = S.svg(W, s * 2 + g * 2 + 12, tile(6, 6) + waterLine(2, W, my) + S.qtile(6, my + g, s), { maxW: 150 });
    }
    q.explain = water ? 'Suda üst ile alt yer değiştirir; sağ ve sol aynı kalır.' : 'Aynada sağ ile sol yer değiştirir; üst ve alt aynı kalır.';
    const ans = water ? G.flipV(o.m) : G.flipH(o.m), other = water ? G.flipH(o.m) : G.flipV(o.m);
    const plain = [other, G.tf(o.m, tf(180)), o.m].map((m) => gridOpt(o, m));
    const wrong = level < 3
      ? rng.shuffle(plain).concat([tf(90), tf(270)].map((t) => objOpt(o, t)))
      : nearMisses(rng, o, ans, 1).slice(0, 1).concat(rng.shuffle(plain), nearMisses(rng, o, other, 1).slice(0, 1),
        nearMisses(rng, o, G.tf(o.m, tf(180)), 1).slice(0, 1), nearMisses(rng, o, o.m, 1).slice(0, 1));
    return Q.finish(rng, q, gridOpt(o, ans), wrong);
  };

  /* ---------- Küp Sayma ---------- */
  function heights(rng, W, D, maxH, range) {
    for (let t = 0; t < 600; t++) {
      const g = [];
      let sum = 0;
      for (let x = 0; x < W; x++) {
        g.push([]);
        for (let y = 0; y < D; y++) {
          // izleyiciye yaklaştıkça yükseklik artmaz: her sütunun tepesi görünür kalır
          const cap = Math.min(x ? g[x - 1][y] : maxH, y ? g[x][y - 1] : maxH);
          const v = (x === 0 && y === 0) ? rng.int(maxH - 1, maxH) : (rng.chance(0.45) ? cap : rng.int(0, cap));
          g[x].push(v);
          sum += v;
        }
      }
      if (sum >= range[0] && sum <= range[1]) return { h: g, total: sum };
    }
    throw new Error('küp yapısı üretilemedi');
  }
  function layerText(h, maxH) {
    const layers = [];
    for (let k = 1; k <= maxH; k++) {
      let n = 0;
      h.forEach((col) => col.forEach((v) => { if (v >= k) n++; }));
      if (n) layers.push(n);
    }
    return { layers: layers, text: 'Kat kat sayalım: ' + layers.map((n, i) => (i === 0 ? 'en alt katta ' : (i + 1) + '. katta ') + n).join(', ') + ' küp var.' };
  }

  B.GEN.cubes = function (rng, level) {
    const tone = rng.pick(S.CUBE_TONES), q = {};
    if (level >= 2 && rng.chance(level === 4 ? 0.5 : 0.3)) {
      // eksik küpler: 3x3x3'lük büyük küpe tamamlama
      const st = heights(rng, 3, 3, 3, level === 2 ? [17, 24] : [9, 16])   /* Orta'da az küp eksik, Zor'da çok */, need = 27 - st.total, c = S.cubes(st.h, 44, tone, [3, 3, 3], true);
      q.prompt = 'Bu yapıyı kesik çizgiyle gösterilen büyük küpe tamamlamak için kaç küp daha gerekir?';
      q.stem = S.svg(c.w, c.h, c.inner, { maxW: Math.min(330, c.w * 1.2) });
      q.meta = { heights: st.h, answer: need };
      q.explain = layerText(st.h, 3).text + ' Yapıda toplam ' + st.total + ' küp var. Büyük küpte her katta 9, üç katta 27 küp olur. 27 − ' + st.total + ' = ' + need + ' küp daha gerekir.';
      return Q.finishNum(rng, q, need, { min: 1, prefer: [st.total, need + 9, need - 9] });
    }
    if (level <= 2 && rng.chance(0.3)) {
      // merdiven: Kolay tek sıra, Orta iki sıra; basamakların altındaki küpler gizli
      // (iniş-çıkış merdiveni arkadaki basamağın tepesini gizlediği için alınmadı: her sütunun tepesi görünür kalmalı)
      const n = rng.int(3, 4), rows = level === 1 ? 1 : 2;
      const steps = Array.from({ length: n }, (_, i) => n - i);
      const h = steps.map((v) => Array(rows).fill(v)), total = steps.reduce((a, b) => a + b, 0) * rows;
      const c = S.cubes(h, 44, tone, null, true);
      q.prompt = 'Bu merdivende toplam kaç küp var?';
      q.stem = S.svg(c.w, c.h, c.inner, { maxW: Math.min(360, c.w * 1.25) });
      q.meta = { heights: h, answer: total, kind: 'stairs' };
      q.sim = 'stairs:' + steps.join('') + rows;
      q.explain = 'Basamakları tek tek say: ' + steps.join(' + ') + ' = ' + total / rows + (rows > 1 ? '. İki sıra var: ' + total / rows + ' + ' + total / rows + ' = ' + total : '') +
        '. Üstteki basamakların altında görünmeyen küpler de var.';
      return Q.finishNum(rng, q, total, { min: 1, prefer: [steps.length * rows, total - 1, total + 1] });
    }
    // (renkli kule sayma 2026-12-06'da kaldırıldı, Sinan: görünmeyen küplerin rengi hakkında yorum yapılamaz)
    const dims = rng.pick([null, [[3, 2], [2, 3], [3, 3]], [[3, 3]], [[4, 3], [3, 4], [4, 4]], [[4, 4], [4, 4], [5, 4]]][level]);
    const maxH = level < 3 ? 3 : 4, range = [null, [5, 9], [11, 17], [18, 26], [26, 40]][level];
    const st = heights(rng, dims[0], dims[1], maxH, range), c = S.cubes(st.h, level < 3 ? 44 : 36, tone, null, true), lt = layerText(st.h, maxH);
    q.prompt = 'Bu yapıda toplam kaç küp var?';
    q.stem = S.svg(c.w, c.h, c.inner, { maxW: Math.min(360, c.w * 1.25) });
    q.meta = { heights: st.h, answer: st.total };
    q.explain = lt.text + ' Toplam ' + st.total + ' küp.';
    return Q.finishNum(rng, q, st.total, { min: 1, prefer: [lt.layers[0], st.total - lt.layers[lt.layers.length - 1]] });
  };

  /* ---------- Üst Üste Çizgiler ---------- */
  const ORD = ['', 'birinci', 'ikinci', 'üçüncü', 'dördüncü', 'beşinci', 'altıncı'];
  const LW = 380, LH = 310, LPAD = 20;

  /* n doğru parçası. Çerçevenin kenarında sırayla 2n nokta seçilir ve her nokta tam karşısındakiyle birleştirilir:
     uçları böyle iç içe geçen kirişlerin her ikisi çerçevenin içinde mutlaka kesişir. Sonra uçlar küçük adımlarla
     oynatılarak kesişme noktaları birbirinden ve kenardan uzaklaştırılır, dar açılı kesişmeler açılır;
     böylece her çiftte hangi çizginin üstte olduğu rahat görülür. */
  const LINE_RULES = { 4: [34, 38, 0.3, 500], 5: [27, 36, 0.3, 900], 6: [17, 30, 0.24, 1200] };   // [noktalar arası, kenar payı, en küçük sinüs, adım]
  function edgePoint(u) {
    const w = LW - 2 * LPAD, h = LH - 2 * LPAD;
    let d = (((u % 1) + 1) % 1) * 2 * (w + h);
    if (d < w) return [LPAD + d, LPAD];
    d -= w;
    if (d < h) return [LPAD + w, LPAD + d];
    d -= h;
    if (d < w) return [LPAD + w - d, LPAD + h];
    return [LPAD, LPAD + h - (d - w)];
  }
  /* 1 ve üstü: bütün koşullar sağlanıyor */
  function lineScore(us, n, rule) {
    const e = us.map(edgePoint), pts = [];
    let f = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const ax = e[i + n][0] - e[i][0], ay = e[i + n][1] - e[i][1], cx = e[j + n][0] - e[j][0], cy = e[j + n][1] - e[j][1];
        const den = ax * cy - ay * cx, k = ((e[j][0] - e[i][0]) * cy - (e[j][1] - e[i][1]) * cx) / den;
        const x = e[i][0] + k * ax, y = e[i][1] + k * ay;
        f = Math.min(f, Math.abs(den) / (Math.hypot(ax, ay) * Math.hypot(cx, cy)) / rule[2], Math.min(x, y, LW - x, LH - y) / rule[1]);
        for (const p of pts) f = Math.min(f, Math.hypot(p[0] - x, p[1] - y) / rule[0]);
        pts.push([x, y]);
      }
    }
    return f;
  }
  function lineSet(rng, n) {
    const rule = LINE_RULES[n];
    for (let r = 0; r < 12; r++) {
      let us = Array.from({ length: 2 * n }, () => rng.next()).sort((a, c) => a - c), f = lineScore(us, n, rule);
      for (let it = 0; it < rule[3] && f < 1; it++) {
        const k = rng.int(0, 2 * n - 1), v = us[k] + (rng.next() - 0.5) * 0.08;
        const lo = k ? us[k - 1] : us[2 * n - 1] - 1, hi = k < 2 * n - 1 ? us[k + 1] : us[0] + 1;
        if (v <= lo + 0.004 || v >= hi - 0.004) continue;        // kenardaki sıra bozulmaz: kirişler kesişmeyi sürdürür
        const t = us.slice();
        t[k] = v;
        const g = lineScore(t, n, rule);
        if (g > f) { us = t; f = g; }
      }
      if (f >= 1) {
        const e = us.map(edgePoint);
        return rng.shuffle(Array.from({ length: n }, (_, i) => ({ x0: r1(e[i][0]), y0: r1(e[i][1]), x1: r1(e[i + n][0]), y1: r1(e[i + n][1]) })));
      }
    }
    throw new Error('çizgiler yerleşmedi');
  }

  /* Çizginin yolu. Uçlar hep doğrunun uçlarında kalır; böylece eğri çizgiler de birbirini mutlaka keser. */
  function linePath(l) {
    const dx = l.x1 - l.x0, dy = l.y1 - l.y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const at = (t, o) => r1(l.x0 + ux * t + nx * o) + ' ' + r1(l.y0 + uy * t + ny * o);
    if (l.style === 'arc') return 'M' + at(0, 0) + 'Q' + at(L / 2, l.amp * 4.5) + ' ' + at(L, 0);
    if (l.style === 'zigzag') {
      const k = Math.max(3, Math.round(L / 64));
      let d = 'M' + at(0, 0);
      for (let i = 1; i < k; i++) d += 'L' + at(L * i / k, i % 2 ? l.amp : -l.amp);
      return d + 'L' + at(L, 0);
    }
    if (l.style === 'wave') {
      const k = Math.max(2, Math.round(L / 88));
      let d = 'M' + at(0, 0);
      for (let t = 5; t < L; t += 5) d += 'L' + at(t, l.amp * Math.sin(Math.PI * k * t / L));
      return d + 'L' + at(L, 0);
    }
    return 'M' + at(0, 0) + 'L' + at(L, 0);
  }
  /* kesişmede kenarı kesilmeyen ip üsttedir */
  const lineDraw = (l, w) => S.rope(linePath(l), l.color, w);
  const lineOpt = (l) => ({
    html: '<span class="opt-pair">' + S.svg(100, 50, lineDraw({ x0: 12, y0: 25, x1: 88, y1: 25, color: l.color, style: l.style, amp: l.style === 'arc' ? 3 : 7 }, 12), { cls: 'opt-svg opt-line' }) +
      '<span class="opt-cap">' + S.COLORS[l.color].name + '</span></span>',
    key: 'l' + l.color,
  });

  B.GEN.stack = function (rng, level) {
    const n = [0, 4, 5, 6, 6][level];   // Zor: eğri çizgi + bir çizgi fazla (Sinan 2026-12-05)
    const styles = level < 3 ? ['straight'] : level === 3 ? [rng.pick(['wave', 'zigzag', 'arc'])] : ['straight', 'wave', 'zigzag', 'arc'];
    const cols = rng.sample(COL, n);
    // çizim sırası = alttan üste; yerleşimle ilgisi yok
    const lines = lineSet(rng, n).map((l, i) => Object.assign(l, { color: cols[i], style: rng.pick(styles), amp: (rng.chance(0.5) ? 1 : -1) * (n > 5 ? rng.int(5, 7) : rng.int(8, 11)) }));   // altı çizgide büyük dalgalar birbirine giriyordu
    const w = n > 5 ? 11 : 13;
    const q = { stem: S.svg(LW, LH, lines.map((l) => lineDraw(l, w)).join(''), { maxW: LW }) };
    const names = lines.map((l) => S.COLORS[l.color].name), cap = B.GenUtil.cap;
    q.explain = 'Kesiştikleri yerde kesintisiz görünen çizgi üsttedir. Alttan üste doğru sıra: ' + names.join(', ') + '.';
    q.meta = { n: n, lines: lines.map((l) => ({ x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1, color: l.color, style: l.style })), order: lines.map((l) => l.color) };
    const others = (skip) => rng.shuffle(lines.filter((_, i) => skip.indexOf(i) < 0)).map(lineOpt);

    if (level === 4) {
      const ask = rng.pick(['above', 'below', 'countAbove', 'countBelow']);
      q.meta.ask = ask;
      if (ask === 'above' || ask === 'below') {
        const r = ask === 'above' ? rng.int(0, n - 2) : rng.int(1, n - 1), a = ask === 'above' ? r + 1 : r - 1;
        q.prompt = cap(names[r]) + ' çizginin ' + (ask === 'above' ? 'hemen üstündeki' : 'hemen altındaki') + ' çizgi hangisi?';
        q.meta.ref = r; q.meta.answer = lines[a].color;
        return Q.finish(rng, q, lineOpt(lines[a]), others([a, r]));
      }
      const r = rng.int(0, n - 1), ans = ask === 'countAbove' ? n - 1 - r : r;
      q.prompt = cap(names[r]) + ' çizginin ' + (ask === 'countAbove' ? 'üstünden' : 'altından') + ' kaç çizgi geçiyor?';
      q.meta.ref = r; q.meta.answer = ans;
      return Q.finishNum(rng, q, ans, { min: 0, max: n - 1 });
    }

    const idx = level === 1 ? rng.pick([0, n - 1]) : level === 2 ? rng.pick([0, n - 1, 1, n - 2]) : rng.int(0, n - 1);
    q.prompt = idx === 0 ? 'En alttaki çizgi hangisi?' : idx === n - 1 ? 'En üstteki çizgi hangisi?'
      : idx < n / 2 ? 'Alttan ' + ORD[idx + 1] + ' çizgi hangisi?' : 'Üstten ' + ORD[n - idx] + ' çizgi hangisi?';
    q.meta.ask = 'rank'; q.meta.answer = lines[idx].color;
    return Q.finish(rng, q, lineOpt(lines[idx]), others([idx]));
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
