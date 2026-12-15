/* Şekil bulmacaları: örüntü, tablo, benzetme, farklı olan */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q, G = S.Grid;
  // beşgen-altıgen, damla-kalp gibi karışan çiftler aynı soruya girmez: örnekleme S.pickShapes ile
  // Her oyunun tek şekil grubu (2026-12-12, js/sekil-ek.js S.GRUP): Şekil Örüntüsü klasik şekiller (S.SET.klasik), Şekil Tablosu
  // köşeli şekiller (S.SET.matris), Benzetme AN, Farklı Olan OD. Bir şekil yalnız bir oyunda çıkar (tests/grup.test.js).
  const BASE = ['square', 'triangle', 'star', 'heart', 'plus', 'moon', 'drop'];   // Şekil Örüntüsü
  const ROTS = ['arrow', 'triangle', 'heart', 'drop', 'moon', 'pac', 'semi'];
  const MBASE = ['pentagon', 'hexagon', 'diamond', 'yildiz6', 'yonca', 'kalkan', 'kule'];   // Şekil Tablosu
  const MROTS = ['kalkan', 'cati', 'kule', 'yelken'];
  const AN = {
    // Benzetme tamamen vektör şekillerle çizilir (dolgu, kenar çizgisi, iç şekil her şekilde çizilebilsin)
    BASE: S.SET.geoA.concat(S.SET.duz, S.SET.yuvarlak),            // 19 şekil: geometrik, düz kenarlı, yuvarlak (dikdörtgen Farklı Olan'da)
    // dönünce yönü açıkça değişenler (dönme simetrisi olmayanlar)
    ROTS: ['yamuk', 'kapi', 'okucu', 'ceyrek', 'dikucgen', 'tsekli', 'kesikkare', 'flama', 'fasulye', 'virgul'],
    HOLDERS: ['yamuk', 'sekizgen', 'kapi', 'ceyrek', 'kesikkare', 'paralelkenar', 'yumurta', 'leke'],   // ortasına 0.36 boyda küçük şekil sığanlar
    TURNHOLD: ['yamuk', 'kapi', 'ceyrek', 'kesikkare'],            // hem dönen hem içine şekil alan
    CER: ['yamuk', 'sekizgen', 'kapi', 'ceyrek'],                  // kesik ve çift kenarı küçükken de okunanlar
    CERROT: ['yamuk', 'kapi', 'ceyrek'],                           // kenar çizgisi + dönme: iki listenin kesişimi
    INNER: ['pirilti', 'sekizgen', 'yamuk', 'ceyrek'],             // içe eklenen küçük şekil
    CHAIN: S.SET.basamak,                                          // 3, 4, 5, 6 basamaklı merdiven: basamak sayısı bir artar
  };
  // Farklı Olan (Sinan 2026-12-12): yalnız eşkenar üçgen, kare, dikdörtgen, daire, beşgen, altıgen; vektör (her dolgu çizilir)
  const OD = {
    BASE: S.SET.sade,
    FILL: S.SET.sade,
    // dönünce yönü açıkça değişenler: üçgen ve beşgen (öbürleri çeyrek ya da yarım turda aynı)
    ROTS: ['triangle', 'pentagon'],
    HOLDERS: S.SET.sade,                                           // altısının da içine küçük şekil sığar
    // içteki aynı şekil yarım tur dönük (innerdir): yarım turu açıkça görünen şekiller
    INNERDIR: ['triangle', 'pentagon'],
    RELINNER: ['circle'],                                          // renk farkı sorusunda içteki küçük şekil
    MIRROR: [],                                                    // aynası dönüşüne benzemeyen şekil yok: ayna sorusu kareli şekil ve harfle
  };
  // dört şekil: havuz yetiyorsa dördü farklı, yetmiyorsa iki şekil ikişer kez (şekil de ikiye iki bölünür, "üçü bir yanda" kuralı çıkmaz)
  const odPick = (rng, pool) => {
    for (let t = 0; t < 300; t++) { const s = rng.sample(pool, Math.min(4, pool.length)); if (s.length === 4 && !S.clashes(s)) return s; }
    const iki = S.pickShapes(rng, pool, 2);
    return rng.shuffle([iki[0], iki[0], iki[1], iki[1]]);
  };
  const COL = S.COLOR_IDS;
  const SIZES3 = [1, 0.72, 0.46];
  const FILLS3 = ['solid', 'empty', 'stripe'];
  const LABEL = { shape: 'şekil', color: 'renk', size: 'boyut', count: 'şekil sayısı', fill: 'iç dolgusu', rot: 'yön', cerceve: 'kenar çizgisi', yon: 'çizgilerin yönü', n: 'çizgi sayısı' };
  const CERCEVE3 = ['tek', 'cift', 'kesik'];

  /* Çeldirici dağılımı. Tüm çeldiriciler doğru cevabın tek değişiklikli hâli olursa doğru cevap
     "diğer üçüne en çok benzeyen" şık olur ve soruya bakmadan seçilebilir. Bu yüzden yapı rastgele seçilir:
     yıldız (hepsi doğruya yakın), sahte merkez (D1 doğrudan, D2 ve D3 D1'den türer) ya da zincir.
     modify(durum) -> yeni durum | null; keyOf(durum) -> şık anahtarı; o.pool: hazır (yanlış anlama) çeldiriciler;
     o.ok(durum): çeldirici gerçekten yanlış mı. Dönen liste yapıdaki çeldiricilerle başlar, sonra yedekler gelir. */
  Q.spread = function (rng, base, modify, keyOf, o) {
    o = o || {};
    const ok = o.ok || (() => true), bk = keyOf(base), seen = new Set([bk]);
    const take = (x) => { const k = keyOf(x); if (seen.has(k) || !ok(x)) return false; seen.add(k); return true; };
    const step = (from) => {
      for (let t = 0; t < 40; t++) { const x = modify(from); if (x && take(x)) return x; }
      return null;
    };
    const pool = rng.shuffle(o.pool || []).filter((x) => keyOf(x) !== bk && ok(x));
    const r = rng.next(), star = o.star == null ? 0.3 : o.star;
    const out = [];
    const add = (x) => { if (x) out.push(x); return x; };
    if (r < star) {
      pool.slice(0, 3).forEach((x) => { if (take(x)) out.push(x); });
      while (out.length < 3) { if (!add(step(base))) break; }
    } else {
      // sahte merkez ya da zincir: D1 doğruya yakın, yanlış anlama çeldiricileri uzak uçlarda yer alır
      const d1 = add(step(base));
      if (d1) {
        const d2 = add(step(d1));
        let d3 = null;
        if (d2) {
          const useMis = pool.length && rng.chance(0.5);
          if (useMis) { const x = pool.shift(); if (take(x)) d3 = add(x); }
          if (!d3) d3 = add(r < star + (1 - star) / 2 ? step(d1) : rng.chance(0.5) ? step(d2) : step(base));
        }
      }
      while (out.length < 3) { if (!add(step(base))) break; }
    }
    pool.forEach((x) => { if (take(x)) out.push(x); });
    for (let i = 0; i < 6; i++) add(step(base));
    return out;
  };

  const mk = (shape, color, extra) => Object.assign({ shape: shape, color: color, fill: 'solid', size: 1, rot: 0, count: 1 }, extra || {});
  const clone = (f, ch) => Object.assign({}, f, ch);
  const opt = (f) => ({ html: S.figSvg(f), key: S.key(f) });
  const colName = (c) => S.COLORS[c].name;
  const shName = (s) => S.SHAPES[s].name;
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const gridOpt = (m, pal) => ({ html: S.gridSvg(m, pal), key: 'g' + G.key(m) });

  function valName(attr, v) {
    if (attr === 'shape') return shName(v);
    if (attr === 'color') return colName(v);
    if (attr === 'size') return S.SIZE_NAMES[v];
    if (attr === 'fill') return S.FILL_NAMES[v];
    return String(v);
  }

  /* Bir şeklin, verilen özellik havuzlarından tek ya da iki özelliği değişmiş hâlleri (çeldirici). */
  function variants(rng, f, pools) {
    const keys = Object.keys(pools), singles = [], doubles = [];
    for (const k of keys) for (const v of pools[k]) if (v !== f[k]) singles.push(clone(f, { [k]: v }));
    if (keys.length >= 2) {
      for (let i = 0; i < 8; i++) {
        const pair = rng.sample(keys, 2);
        doubles.push(clone(f, { [pair[0]]: rng.pick(pools[pair[0]]), [pair[1]]: rng.pick(pools[pair[1]]) }));
      }
    }
    return rng.shuffle(singles).concat(doubles);
  }

  /* variants gibi, ama çeldiricilerin doğruya göre dizilişi Q.spread ile karışık (yıldız / sahte merkez / zincir). */
  function figSpread(rng, f, pools, pool) {
    const keys = Object.keys(pools);
    const mod = (g) => {
      const k = rng.pick(keys), vs = pools[k].filter((v) => v !== g[k]);
      return vs.length ? clone(g, { [k]: rng.pick(vs) }) : null;
    };
    return Q.spread(rng, f, mod, S.key, { pool: pool }).concat(variants(rng, f, pools));
  }

  /* Yan yana kutular; draw(i, x, y, s) kutunun içini çizer. bare: içerik kendi zeminini çizer (kareli şekil), kutu çizilmez. */
  function rowSvg(n, hole, draw, bare) {
    const s = 96, gap = 10, pad = 6;
    let inner = '';
    for (let i = 0; i < n; i++) {
      const x = pad + i * (s + gap);
      inner += i === hole ? S.qtile(x, pad, s) : (bare ? '' : S.tile(x, pad, s)) + draw(i, x, pad, s);
    }
    const W = pad * 2 + n * s + (n - 1) * gap;
    return S.svg(W, s + pad * 2, inner, { maxW: W * 0.95 });
  }
  const figRow = (figs, hole) => rowSvg(figs.length, hole, (i, x, y, s) => S.figAt(figs[i], x, y, s));

  /* ---------- Şekil Örüntüsü ---------- */
  const RING = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]];   // dış halka, saat yönünde
  const stepText = (s) => (s > 0 ? 'saat yönünde ' : 'saat yönünün tersine ') + Math.abs(s) + ' kare';

  function ringPattern(rng, two) {
    const len = 6, pal = rng.sample(COL, 4);
    const steps = rng.sample([1, -1, 2, -2, 3, -3], 2);
    const centre = two ? rng.shuffle([0, 3, 4]) : rng.pick([[3, 0], [0, 3]]);   // tek karede orta kare de değişir: iki özellik
    let a0, b0, clash;
    do {
      a0 = rng.int(0, 7); b0 = rng.int(0, 7); clash = false;
      for (let i = 0; i < len && two; i++) if ((((a0 + i * steps[0]) % 8) + 8) % 8 === (((b0 + i * steps[1]) % 8) + 8) % 8) clash = true;
    } while (clash);
    const frame = (i, da, db, dc) => {
      const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      const pa = RING[(((a0 + i * steps[0] + (da || 0)) % 8) + 8) % 8];
      m[1][1] = centre[(i + (dc || 0)) % centre.length];
      if (two) { const pb = RING[(((b0 + i * steps[1] + (db || 0)) % 8) + 8) % 8]; m[pb[0]][pb[1]] = 2; }
      m[pa[0]][pa[1]] = m[pa[0]][pa[1]] === 2 ? 0 : 1;        // çakışan çeldirici: anahtarı zaten farklı olur
      return m;
    };
    const hole = rng.int(2, len - 1);
    const offs = [[1, 0, 0], [-1, 0, 0], [2, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [1, 1, 0], [-1, 0, 1]];
    const fr = (o) => frame(hole, o[0], o[1], o[2]);
    const wrongOffs = Q.spread(rng, [0, 0, 0], (o) => { const x = o.slice(); x[rng.int(0, 2)] += rng.pick([1, -1, 2]); return x; }, (o) => G.key(fr(o)), { pool: offs });
    const wrong = wrongOffs.map(fr);
    let why = cap(colName(pal[0])) + ' kare her adımda ' + stepText(steps[0]) + ' ilerliyor.';
    if (two) why += ' ' + cap(colName(pal[1])) + ' kare ' + stepText(steps[1]) + ' ilerliyor.';
    const names = centre.map((v) => (v ? colName(pal[v - 1]) : 'boş'));
    if (new Set(centre).size > 1) why += ' Ortadaki kare sırayla ' + names.join(', ') + ' oluyor.';
    return {
      stem: rowSvg(len, hole, (i, x, y, s) => G.draw(frame(i), pal, x, y, s), true),
      correct: gridOpt(frame(hole), pal), wrong: wrong.map((m) => gridOpt(m, pal)), why: why,
    };
  }

  B.GEN.pattern = function (rng, level) {
    const q = { prompt: 'Soru işaretinin yerine hangisi gelmeli?' };
    // Kademe = aynı anda izlenen özellik sayısı (Sinan, 2026-12-05): Kolay tek özellik, Orta iki, Zor üç.
    // Tek özellikli 45° dönme (rot45) ve ortası sabit halka Zor'dan çıkarıldı; iki kareli halka ve rot45x Zor'a alındı.
    // yeni şekil aileleri (S-04): Orta'da dönen çeyrek dilimler, Zor'da üç özellikli çizgi demeti; nokta yolu (2026-12-10) Orta'da
    const kind = rng.pick([null, ['unit', 'rot', 'count'], ['two', 'two', 'rotcol', 'ring1', 'ceyrekDon', 'yolDiz'], ['three', 'ring2', 'rot45x', 'demet3'], ['icice']][level]);

    if (kind === 'icice') {
      /* Usta (dalga 2, 2026-12-15): iki örüntü iç içe. Tek sıralar bir şekil ve kuralla, çift sıralar başka bir şekil ve
         kuralla ilerler; boşluğun öncesindeki komşuya değil, iki önceki şekle bakmak gerekir (Sayı Örüntüsü'ndeki iç içe dizinin
         şekil hâli). Kural: boyalı dilim saat yönünde ya da tersine bir dilim döner ya da her adımda yarım tur atlar. Döndürme yok,
         öğe sayısı Zor'la aynı (dört dilim); ek adım, diziyi ikiye ayırmak. */
      const cw = (d) => [d[3], d[0], d[1], d[2]], ccw = (d) => [d[1], d[2], d[3], d[0]], yarim = (d) => cw(cw(d));
      const KURAL = { cw: cw, ccw: ccw, yarim: yarim };
      const KURAL_ADI = { cw: 'saat yönünde bir dilim dönüyor', ccw: 'saat yönünün tersine bir dilim dönüyor', yarim: 'her adımda yarım tur atlıyor' };
      const kurallar = rng.sample(['cw', 'ccw', 'yarim'], 2), bases = rng.shuffle(['circle', 'square']), cols = rng.sample(COL, 2);
      const d0 = () => { let d = rng.pick([[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0]]); for (let k = rng.int(0, 3); k > 0; k--) d = cw(d); return d; };
      const bas = [d0(), d0()], len = 6, ds = [];   // 7 öğe telefonda 40 px'e iniyordu
      for (let i = 0; i < len; i++) ds.push(i < 2 ? bas[i] : KURAL[kurallar[i % 2]](ds[i - 2]));
      const fig = (i, d) => ceyrek(bases[i % 2], cols[i % 2], d);
      const h = rng.int(4, len - 1), ans = ds[h], k = kurallar[h % 2];
      const ters = { cw: ccw, ccw: cw, yarim: cw }[k];
      // çeldiriciler: yanlış kural (öbür dizinin kuralı ya da ters yön), ilerletmeyi unutmak, komşudan devam etmek, şekli karıştırmak
      const pool = [ters(ds[h - 2]), ds[h - 2], KURAL[kurallar[(h + 1) % 2]](ds[h - 2]), cw(ds[h - 1]), ccw(ds[h - 1])].map((d) => fig(h, d))
        .concat([ceyrek(bases[(h + 1) % 2], cols[h % 2], ans), fig(h + 1, ans)]);
      const flip = (f) => { const d = f.d.slice(), i = rng.int(0, 3); d[i] = 1 - d[i]; return d.some(Boolean) && !d.every(Boolean) ? ceyrek(f.base, f.color, d) : null; };
      const wrong = Q.spread(rng, fig(h, ans), flip, S.key, { pool: pool });
      q.stem = figRow(ds.map((d, i) => fig(i, d)), h);
      const ad = (i) => colName(cols[i % 2]) + ' ' + (bases[i % 2] === 'circle' ? 'daire' : 'kare');
      q.explain = 'İki örüntü iç içe: ' + ad(0) + 'ler 1., 3., 5. sırada, ' + ad(1) + 'ler 2., 4., 6. sırada. ' + cap(ad(0)) + 'nin boyası ' + KURAL_ADI[kurallar[0]] +
        ', ' + ad(1) + 'nin boyası ' + KURAL_ADI[kurallar[1]] + '. Boş yer ' + (h + 1) + '. sırada; ' + (h + 1 - 2) + '. sıradaki ' + ad(h) + 'den devam edilir.';
      q.meta = { kind: kind, ds: ds, hole: h, kurallar: kurallar, bases: bases };
      q.sim = kind + ':' + kurallar.join('') + ':' + bases[0];
      return Q.finish(rng, q, ceyrekOpt(fig(h, ans)), wrong.map(ceyrekOpt));
    }

    if (kind === 'ceyrekDon') {
      // boyalı dilimler her adımda saat yönünde bir dilim ilerler
      const base = rng.pick(['circle', 'square']), color = rng.pick(COL), d0 = rng.pick([[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 0, 1, 0]]);
      const don = (d) => [d[3], d[0], d[1], d[2]], len = 6, ds = [rng.shuffle([d0, don(d0), don(don(d0)), don(don(don(d0)))])[0]];
      for (let i = 1; i < len; i++) ds.push(don(ds[i - 1]));
      const h = rng.int(2, len - 1), ans = ds[h];
      const wrong = Q.spread(rng, ans, (d) => { const x = d.slice(), i = rng.int(0, 3); x[i] = 1 - x[i]; return x.some(Boolean) && !x.every(Boolean) ? x : null; }, (d) => d.join(''),
        { pool: [don(ans), don(don(ans)), don(don(don(ans))), ds[h - 1]] });
      const f = (d) => ceyrek(base, color, d);
      q.stem = figRow(ds.map(f), h);
      q.explain = 'Boyalı ' + (d0.filter(Boolean).length > 1 ? 'dilimler' : 'dilim') + ' her adımda saat yönünde bir dilim ilerliyor.';
      q.meta = { kind: kind, ds: ds, hole: h };
      return Q.finish(rng, q, ceyrekOpt(f(ans)), wrong.map((d) => ceyrekOpt(f(d))));
    }

    if (kind === 'yolDiz') {
      // nokta yolu (2026-12-10): yol dış halkada (saat yönünde ya da tersine) her adımda bir bağlantı uzar ('ekle')
      // ya da aynı uzunlukta kalıp bir bağlantı ilerler ('ilerle'). Boşluk sonda da olabilir: yön ve kural görünen adımlardan çıkar.
      const RING_E = [0, 1, 8, 11, 5, 4, 9, 6];                                 // dış halkanın bağlantıları, saat yönünde
      const mod8 = (v) => ((v % 8) + 8) % 8, color = rng.pick(COL), yon = rng.pick([1, -1]), bas = rng.int(0, 7);
      const tur = rng.pick(['ekle', 'ilerle']), boy = tur === 'ekle' ? rng.int(1, 2) : rng.int(2, 3), len = tur === 'ekle' ? 6 : 6;
      // adım i: halkada bas + i*yon'dan (ilerle) ya da bas'tan (ekle) başlayan k bağlantı
      const parca = (from, k) => { const e = Array(12).fill(0); for (let j = 0; j < k; j++) e[RING_E[mod8(from + j * yon)]] = 1; return e; };
      const adim = (i) => (tur === 'ekle' ? parca(bas, boy + i) : parca(bas + i * yon, boy));
      const ds = []; for (let i = 0; i < len; i++) ds.push(adim(i));
      const h = rng.int(2, len - 1), ans = ds[h], say = (e) => e.filter(Boolean).length;
      const MERKEZ = [2, 3, 7, 10];                                             // ortadaki noktaya giden bağlantılar
      const pool = [ds[h - 1], tur === 'ekle' ? parca(bas, boy + h + 1) : parca(bas + (h + 1) * yon, boy),
        tur === 'ekle' ? parca(bas - yon, boy + h) : parca(bas + (h - 1) * yon, boy + 1),            // öbür uçtan uzamış / iki uçtan birden
        tur === 'ekle' ? parca(bas, boy + h - 1).map((v, i) => (i === rng.pick(MERKEZ) ? 1 : v)) : parca(bas - (h) * yon, boy)];   // ortaya sapmış / ters yöne gitmiş
      const mod = (e) => { const x = e.slice(), i = rng.int(0, 11); x[i] = 1 - x[i]; return say(x) ? x : null; };
      const wrong = Q.spread(rng, ans, mod, (e) => e.join(''), { pool: pool });
      q.stem = figRow(ds.map((e) => yol(color, e)), h);
      q.explain = tur === 'ekle' ? 'Yol her adımda ' + (yon > 0 ? 'saat yönünde' : 'saat yönünün tersine') + ' bir bağlantı uzuyor. Boş yere ' + say(ans) + ' bağlantılı yol gelmeli.'
        : 'Yolun uzunluğu değişmiyor; yol her adımda ' + (yon > 0 ? 'saat yönünde' : 'saat yönünün tersine') + ' bir bağlantı ilerliyor.';
      q.meta = { kind: kind, tur: tur, yol: ds, hole: h, yon: yon };
      return Q.finish(rng, q, opt(yol(color, ans)), wrong.map((e) => opt(yol(color, e))));
    }

    if (kind === 'ring1' || kind === 'ring2') {
      const r = ringPattern(rng, kind === 'ring2');
      q.stem = r.stem;
      q.explain = r.why;
      return Q.finish(rng, q, r.correct, r.wrong);
    }

    const seq = [];
    let hole, wrong, why;
    if (kind === 'demet3') {
      // çizgi sayısı birer artar, yön iki değer arasında gidip gelir, renk üçlü sırayla döner
      const yon = rng.sample([0, 90, 45, 135], 2), cols = S.pickColors(rng, 3), len = 5;
      for (let i = 0; i < len; i++) seq.push({ aile: 'demet', n: i + 1, yon: yon[i % 2], color: cols[i % 3] });
      hole = rng.int(2, len - 1);
      wrong = figSpread(rng, seq[hole], { n: [1, 2, 3, 4, 5], yon: yon, color: cols });
      why = 'Çizgi sayısı her adımda bir artıyor, çizgiler bir ' + S.YON_ADI[yon[0]] + ' bir ' + S.YON_ADI[yon[1]] + ' duruyor, renkler sırayla: ' + cols.map(colName).join(', ') + '. Boş yere ' + S.name(seq[hole]) + ' gelmeli.';
    } else if (kind === 'unit') {
      // üç ya da dört şekillik birim yinelenir; boşluk ortalarda da olabilir
      const tpl = rng.pick(['ABC', 'AAB', 'ABB', 'ABAC', 'AABB']);
      const sh = S.pickShapes(rng, BASE, 3), co = rng.sample(COL, 3);
      const F = { A: mk(sh[0], co[0]), B: mk(sh[1], co[1]), C: mk(sh[2], co[2]) };
      const p = tpl.length, len = p === 3 ? 7 : 8;
      for (let i = 0; i < len; i++) seq.push(F[tpl[i % p]]);
      hole = rng.int(2, len - 1);
      wrong = figSpread(rng, seq[hole], { shape: sh, color: co }, [F.A, F.B, F.C]);
      why = 'Şekiller şu sırayla tekrar ediyor: ' + tpl.split('').map((k) => S.name(F[k])).join(', ') + '. Boş yere ' + S.name(seq[hole]) + ' gelmeli.';
    } else if (kind === 'count') {
      const f = mk(rng.pick(BASE), rng.pick(COL)), cyc = rng.pick([[1, 2, 3], [3, 2, 1], [1, 2, 3, 4]]);
      const len = cyc.length === 3 ? 7 : 8;
      for (let i = 0; i < len; i++) seq.push(clone(f, { count: cyc[i % cyc.length] }));
      hole = rng.chance(0.5) ? len - 1 : rng.int(3, len - 2);
      wrong = figSpread(rng, seq[hole], { count: [1, 2, 3, 4] });
      why = 'Şekil sayısı ' + cyc.join(', ') + ' diye tekrar ediyor. Boş yere ' + S.name(seq[hole]) + ' gelmeli.';
    } else if (kind === 'two' || kind === 'two1') {
      // two1: şekil ikide bir, renk üçte bir değişir ve boşluk sondadır; two: herhangi iki özellik, boşluk her yerde
      const easy = kind === 'two1';
      const attrs = easy ? ['shape', 'color'] : rng.sample(['shape', 'color', 'size', 'fill'], 2), periods = easy ? [2, 3] : rng.pick([[2, 3], [3, 2]]);
      const base = mk(rng.pick(BASE), rng.pick(COL)), vals = {}, pools = {}, parts = [];
      attrs.forEach((a, i) => {
        const p = periods[i];
        const all = a === 'shape' ? S.pickShapes(rng, BASE, 3) : a === 'color' ? S.pickColors(rng, 3)
          : a === 'size' ? (p === 2 ? rng.shuffle([1, 0.46]).concat([0.72]) : rng.shuffle(SIZES3)) : rng.shuffle(FILLS3);
        vals[a] = all.slice(0, p);
        pools[a] = all;
        const head = a === 'shape' ? 'Şekiller' : a === 'color' ? 'Renkler' : a === 'size' ? 'Boyutlar' : 'İç dolgular';
        parts.push(head + ' sırayla: ' + vals[a].map((v) => valName(a, v)).join(', ') + '.');
      });
      for (let i = 0; i < 7; i++) seq.push(clone(base, { [attrs[0]]: vals[attrs[0]][i % periods[0]], [attrs[1]]: vals[attrs[1]][i % periods[1]] }));
      hole = easy ? 6 : rng.int(2, 6);
      wrong = figSpread(rng, seq[hole], pools);
      why = parts.join(' ') + ' İkisi birlikte tekrar ediyor. Boş yere ' + S.name(seq[hole]) + ' gelmeli.';
    } else {
      // dönen şekil: rot 90°; rotcol 90° + renk; three 90° + renk + boyut; rot45 45°; rot45x 45°/135° + renk + boyut
      const plain = kind === 'rot' || kind === 'rot45';
      const fine = kind === 'rot45' || kind === 'rot45x';
      // 45°'lik adımda yönü belirsiz kalan üçgen kullanılmaz; boyut da değişiyorsa küçük damla ve kalbin yönü seçilmiyor
      const shape = rng.pick(kind === 'rot45x' ? ['arrow', 'pac'] : fine ? ['arrow', 'drop', 'heart', 'pac'] : ROTS);
      const step = fine ? rng.pick([45, 315]) : rng.pick([90, 270]);   // 135°'lik adım gözle izlenemiyordu (2026-12-05 denetimi)
      const start = rng.pick([0, 90, 180, 270]);
      const cols = plain ? [rng.pick(COL)] : S.pickColors(rng, kind === 'rotcol' ? rng.pick([2, 3]) : 3);
      const sizes = (kind === 'three' || kind === 'rot45x') ? rng.shuffle([1, 0.6]) : [1];
      const len = plain ? 6 : 7;
      for (let i = 0; i < len; i++) seq.push(mk(shape, cols[i % cols.length], { rot: (start + i * step) % 360, size: sizes[i % sizes.length] }));
      hole = rng.int(2, len - 1);
      const c = seq[hole], pools = { rot: fine ? [45, 90, 135, 315, 270, 225].map((d) => (c.rot + d) % 360) : [0, 90, 180, 270] };
      if (cols.length > 1) pools.color = cols;
      if (sizes.length > 1) pools.size = sizes;
      wrong = figSpread(rng, c, pools);
      const dir = step < 180 ? 'sağa' : 'sola', amt = step % 90 === 0 ? 'çeyrek tur' : (step === 45 || step === 315) ? 'çeyrek turun yarısı kadar' : 'bir buçuk çeyrek tur';
      why = 'Şekil her adımda ' + dir + ' doğru ' + amt + ' dönüyor.' +
        (cols.length > 1 ? ' Renkler sırayla: ' + cols.map(colName).join(', ') + '.' : '') +
        (sizes.length > 1 ? ' Boyut bir ' + (sizes[0] === 1 ? 'büyük bir küçük' : 'küçük bir büyük') + ' gidiyor.' : '');
    }
    q.stem = figRow(seq, hole);
    q.explain = why;
    return Q.finish(rng, q, opt(seq[hole]), wrong.map(opt));
  };

  /* ---------- Şekil Tablosu (3x3) ---------- */
  const LATINS = [[[0, 1, 2], [1, 2, 0], [2, 0, 1]], [[0, 1, 2], [2, 0, 1], [1, 2, 0]]];

  function tableSvg(hole, draw, bare) {
    const s = 92, gap = 10, pad = 14, W = pad * 2 + 3 * s + 2 * gap;
    let inner = S.board(2, 2, W - 4, W - 4, { rx: 26 });
    for (let i = 0; i < 9; i++) {
      const x = pad + (i % 3) * (s + gap), y = pad + Math.floor(i / 3) * (s + gap);
      inner += i === hole ? S.qtile(x, y, s) : (bare ? '' : S.tile(x, y, s)) + draw(i, x, y, s);
    }
    return S.svg(W, W + 6, inner, { maxW: 300 });
  }

  function attrVals(rng, a, shapePool) {
    if (a === 'shape') return rng.sample(shapePool, 3);
    if (a === 'color') return S.pickColors(rng, 3);   // renk izlenen özellikse renk körlüğünde karışan çift yok
    if (a === 'size') return rng.chance(0.5) ? SIZES3.slice() : SIZES3.slice().reverse();
    if (a === 'count') return rng.chance(0.5) ? [1, 2, 3] : [3, 2, 1];
    if (a === 'fill') return rng.shuffle(FILLS3);
    if (a === 'cerceve') return rng.shuffle(CERCEVE3);
    const st = rng.pick([0, 90, 180, 270]);
    return [st, (st + 90) % 360, (st + 180) % 360];
  }

  /* Üst üste koyma tabloları: üçüncü sütun ilk ikisinin birleşimi (union) ya da ortak kareler silinmiş hâli (xor). */
  function overlayMatrix(rng, xor) {
    const pal = [rng.pick(COL)], cellsOf = () => { const a = []; for (let i = 0; i < 9; i++) a.push(i); return a; };
    const toGrid = (set) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => (set.has(r * 3 + c) ? 1 : 0)));
    const rows = [];
    for (let r = 0; r < 3; r++) {
      let A, Bs, C;
      for (let t = 0; t < 50; t++) {
        const pool = rng.shuffle(cellsOf());
        if (xor) {
          const common = pool.slice(0, rng.int(1, 2)), onlyA = pool.slice(2, 2 + rng.int(1, 2)), onlyB = pool.slice(4, 4 + rng.int(1, 3));
          A = new Set(common.concat(onlyA)); Bs = new Set(common.concat(onlyB)); C = new Set(onlyA.concat(onlyB));
        } else {
          A = new Set(pool.slice(0, rng.int(2, 3))); Bs = new Set(pool.slice(3, 3 + rng.int(2, 3))); C = new Set(Array.from(A).concat(Array.from(Bs)));
        }
        const keys = [A, Bs, C].map((x) => G.key(toGrid(x)));
        if (new Set(keys).size === 3 && !rows.some((row) => row.some((g) => keys.indexOf(G.key(g)) >= 0))) break;
      }
      rows.push([toGrid(A), toGrid(Bs), toGrid(C)]);
    }
    const hr = rng.int(0, 2), hc = xor ? rng.int(0, 2) : 2, hole = hr * 3 + hc;
    const ans = rows[hr][hc], others = rows[hr].filter((_, c) => c !== hc);
    const comb = (fn) => ans.map((row, r) => row.map((_, c) => (fn(others[0][r][c], others[1][r][c]) ? 1 : 0)));
    const lit = (g) => g.some((row) => row.some(Boolean));
    const wrong = Q.spread(rng, ans, (g) => G.nudge(rng, g, 1, ['move', 'add', 'remove']), G.key,
      { ok: lit, pool: [comb((a, b) => a || b), comb((a, b) => a !== b), comb((a, b) => a && b), others[0], others[1]] });
    return {
      rows: rows, hole: hole,
      stem: tableSvg(hole, (i, x, y, s) => G.draw(rows[Math.floor(i / 3)][i % 3], pal, x, y, s), true),
      correct: gridOpt(ans, pal), wrong: wrong.map((g) => gridOpt(g, pal)),
      why: xor
        ? 'Her satırda ilk iki şekil üst üste konuyor. İki şekilde de boyalı olan kareler siliniyor, yalnız birinde boyalı olanlar kalıyor.'
        : 'Her satırda ilk iki şekil üst üste konunca üçüncü şekil oluşuyor.',
    };
  }

  /* Yeni şekil aileleriyle tablolar (araştırma raporu S-04). */
  const ceyrek = (base, color, d) => ({ aile: 'ceyrek', base: base, color: color, d: d.slice() });
  const ceyrekOpt = (f) => ({ html: S.figSvg(f), key: S.key(f) });
  /* Çeyrek boyalı şekil: her satırda ilk iki şekil üst üste konunca üçüncüsü oluşur. birlesim: boyalı dilimler
     birleşir; xor (Usta): iki şekilde de boyalı olan dilim boş kalır. */
  function ceyrekMatrix(rng, xor) {
    const base = rng.pick(['circle', 'square']), color = rng.pick(COL), rows = [];
    const bits = (set) => [0, 1, 2, 3].map((i) => (set.indexOf(i) >= 0 ? 1 : 0));
    for (let r = 0; r < 3; r++) {
      let A, Bs, C;
      for (let t = 0; t < 60; t++) {
        const p = rng.shuffle([0, 1, 2, 3]);
        if (xor) { const ortak = p.slice(0, 1), a = p.slice(1, 1 + rng.int(0, 1)), b = p.slice(2, 2 + rng.int(1, 2)); A = bits(ortak.concat(a)); Bs = bits(ortak.concat(b)); }
        else { A = bits(p.slice(0, rng.int(1, 2))); Bs = bits(p.slice(2, 2 + rng.int(1, 2))); }
        C = A.map((v, i) => (xor ? v ^ Bs[i] : v | Bs[i]));
        const ks = [A, Bs, C].map((x) => x.join(''));
        if (C.some(Boolean) && new Set(ks).size === 3 && !rows.some((row) => row.some((x) => ks.indexOf(x.join('')) >= 0))) break;
      }
      rows.push([A, Bs, C]);
    }
    const hr = rng.int(0, 2), hc = xor ? rng.int(0, 2) : 2, hole = hr * 3 + hc, ans = rows[hr][hc], o = rows[hr].filter((_, c) => c !== hc);
    const comb = (fn) => ans.map((_, i) => (fn(o[0][i], o[1][i]) ? 1 : 0));
    const wrong = Q.spread(rng, ans, (d) => { const x = d.slice(), i = rng.int(0, 3); x[i] = 1 - x[i]; return x; }, (d) => d.join(''),
      { ok: (d) => d.some(Boolean), pool: [comb((a, b) => a || b), comb((a, b) => a !== b), comb((a, b) => a && b), o[0], o[1]] });
    return {
      rows: rows, hole: hole,
      stem: tableSvg(hole, (i, x, y, s) => S.figAt(ceyrek(base, color, rows[Math.floor(i / 3)][i % 3]), x, y, s)),
      correct: ceyrekOpt(ceyrek(base, color, ans)), wrong: wrong.map((d) => ceyrekOpt(ceyrek(base, color, d))),
      why: xor ? 'Her satırda ilk iki şekil üst üste konuyor. İki şekilde de boyalı olan dilim boşalıyor, yalnız birinde boyalı olan dilim boyalı kalıyor.'
        : 'Her satırda ilk iki şeklin boyalı dilimleri birleşince üçüncü şekil oluşuyor.',
    };
  }
  /* Nokta düzeni: her satırda birinci ve ikinci kutudaki noktaların sayısı toplanınca üçüncüdeki sayı çıkar.
     Noktaların yeri her kutuda başka; yalnız sayı önemli. */
  function noktaMatrix(rng) {
    const color = rng.pick(COL), duzen = (n) => { const on = Array(9).fill(0); rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8], n).forEach((i) => { on[i] = 1; }); return { aile: 'nokta', color: color, on: on }; };
    const pairs = rng.sample([[1, 2], [2, 1], [1, 3], [3, 1], [2, 2], [2, 3], [3, 2], [1, 4], [4, 1], [3, 3], [2, 4], [4, 2]], 3);
    const cells = [];
    pairs.forEach((p) => [p[0], p[1], p[0] + p[1]].forEach((n) => cells.push(duzen(n))));
    const hole = rng.pick([2, 5, 8]), n = pairs[hole / 3 | 0][0] + pairs[hole / 3 | 0][1];
    const yanlis = rng.shuffle([n - 2, n - 1, n + 1, n + 2].filter((v) => v >= 1 && v <= 9)).slice(0, 3).concat([n + 3 <= 9 ? n + 3 : n - 3]);
    return {
      hole: hole, cells: cells,
      stem: tableSvg(hole, (i, x, y, s) => S.figAt(cells[i], x, y, s)),
      correct: ceyrekOpt(cells[hole]), wrong: yanlis.map((v) => ceyrekOpt(duzen(v))),
      why: 'Her satırda birinci ve ikinci kutudaki noktalar toplanınca üçüncü kutudaki nokta sayısı çıkıyor. Boş kutuya ' + n + ' noktalı düzen gelmeli; noktaların yeri önemli değil.',
    };
  }

  /* Nokta yolu (beşinci aile, 2026-12-10): 3×3 noktada kalın bağlantılar. Her satırda ilk iki kutu üst üste konunca üçüncü
     oluşur: birleşim (Zor) ya da xor (Usta: iki kutuda da olan bağlantı silinir). Çeyrek ailesinin nokta yolu karşılığı.
     Kutulardaki bağlantılar kısa, kesintisiz yollar; anahtar bağlantı bağlantı (S.key). */
  const yol = (color, e) => ({ aile: 'yol', color: color, e: e.slice() });
  const YOL_KOMSU = (k) => S.YOL_KENAR.map((x, i) => i).filter((j) => j !== k && S.YOL_KENAR[j].some((v) => S.YOL_KENAR[k].indexOf(v) >= 0));
  /* n bağlantılı kesintisiz yol (aynı noktadan iki kez geçmez) */
  function yolCiz(rng, n) {
    for (let t = 0; t < 50; t++) {
      const e = Array(12).fill(0), k0 = rng.int(0, 11), uc = S.YOL_KENAR[k0].slice(), gez = new Set(uc);
      e[k0] = 1;
      let ok = true;
      for (let i = 1; i < n && ok; i++) {
        const son = rng.chance(0.5) ? 1 : 0, p = uc[son];
        const ad = rng.shuffle(S.YOL_KENAR.map((x, j) => j).filter((j) => !e[j] && S.YOL_KENAR[j].indexOf(p) >= 0 && !gez.has(S.YOL_KENAR[j][0] === p ? S.YOL_KENAR[j][1] : S.YOL_KENAR[j][0])));
        if (!ad.length) { ok = false; break; }
        const j = ad[0], q2 = S.YOL_KENAR[j][0] === p ? S.YOL_KENAR[j][1] : S.YOL_KENAR[j][0];
        e[j] = 1; gez.add(q2); uc[son] = q2;
      }
      if (ok) return e;
    }
    return null;
  }
  function yolMatrix(rng, xor) {
    const color = rng.pick(COL), rows = [], say = (e) => e.filter(Boolean).length;
    for (let r = 0; r < 3; r++) {
      let A, Bs, C;
      for (let t = 0; t < 80; t++) {
        A = yolCiz(rng, rng.int(2, 3)); Bs = yolCiz(rng, rng.int(2, 3));
        if (!A || !Bs) continue;
        const ortak = A.filter((v, i) => v && Bs[i]).length;
        if (xor ? ortak < 1 || ortak > 2 : ortak > 1) continue;     // xor'da silinen bağlantı görünsün
        C = A.map((v, i) => (xor ? v ^ Bs[i] : v | Bs[i]));
        const ks = [A, Bs, C].map((x) => x.join(''));
        if (say(C) >= 2 && new Set(ks).size === 3 && !rows.some((row) => row.some((x) => ks.indexOf(x.join('')) >= 0))) break;
        A = null;
      }
      if (!A) throw new Error('nokta yolu satırı kurulamadı');
      rows.push([A, Bs, C]);
    }
    const hr = rng.int(0, 2), hc = xor ? rng.int(0, 2) : 2, hole = hr * 3 + hc, ans = rows[hr][hc], o = rows[hr].filter((_, c) => c !== hc);
    const comb = (fn) => ans.map((_, i) => (fn(o[0][i], o[1][i]) ? 1 : 0));
    // çeldiriciler: öbür birleştirme kuralları, satırın öbür kutuları; doğrudan bir bağlantı eklenmiş, silinmiş ya da kaymış hâller
    const mod = (e) => {
      const x = e.slice(), on = x.map((v, i) => i).filter((i) => x[i]), off = x.map((v, i) => i).filter((i) => !x[i]), k = rng.pick(['ekle', 'sil', 'kay']);
      if (k === 'ekle') x[rng.pick(off)] = 1;
      else if (k === 'sil') x[rng.pick(on)] = 0;
      else { const a = rng.pick(on), b = rng.pick(YOL_KOMSU(a).filter((j) => !x[j])); if (b == null) return null; x[a] = 0; x[b] = 1; }
      return x;
    };
    const wrong = Q.spread(rng, ans, mod, (e) => e.join(''), { ok: (e) => say(e) >= 1, pool: [comb((a, b) => a || b), comb((a, b) => a !== b), comb((a, b) => a && b), o[0], o[1]] });
    return {
      rows: rows, hole: hole,
      stem: tableSvg(hole, (i, x, y, s) => S.figAt(yol(color, rows[Math.floor(i / 3)][i % 3]), x, y, s)),
      correct: opt(yol(color, ans)), wrong: wrong.map((e) => opt(yol(color, e))),
      why: xor ? 'Her satırda ilk iki kutu üst üste konuyor. İki kutuda da olan bağlantı siliniyor, yalnız birinde olan bağlantı kalıyor.'
        : 'Her satırda ilk iki kutudaki bağlantılar birleşince üçüncü kutu oluşuyor.',
    };
  }

  B.GEN.matrix = function (rng, level, secenek) {
    const q = { prompt: 'Tablodaki boş kutuya hangisi gelmeli?' };
    // Usta turu: bugün hiç çıkmayan iki kural (üst üste binince silinen şekiller, dört özellikli tablo) + Zor'un en zoru
    // yeni şekil aileleri (S-04): Orta'da çizgi demeti, Zor'da çeyrek boyalı şekil ve nokta düzeni, Usta'da çeyrek xor
    // nokta yolu (2026-12-10): Zor'da birleşim (yol), Usta'da xor (yolX); öbür ailelerin yanına bir seçenek olarak
    const kind = secenek && secenek.usta ? rng.pick(['xor', 'xor', 'latin4', 'latin4', 'latin3', 'ceyrekX', 'ceyrekX', 'yolX']) : rng.pick([null, ['rc1', 'rc1', 'latin1'], ['latin2', 'latin2', 'rc', 'demet'], ['latin3', 'sum', 'union', 'ceyrek', 'nokta', 'yol'], ['xor', 'xor', 'latin4']][level]);

    if (kind === 'yol' || kind === 'yolX') {
      const m = yolMatrix(rng, kind === 'yolX');
      q.stem = m.stem; q.explain = m.why; q.meta = { kind: kind, yol: m.rows, hole: m.hole };
      return Q.finish(rng, q, m.correct, m.wrong);
    }

    if (kind === 'ceyrek' || kind === 'ceyrekX') {
      const m = ceyrekMatrix(rng, kind === 'ceyrekX');
      q.stem = m.stem; q.explain = m.why; q.meta = { kind: kind, dilim: m.rows, hole: m.hole };
      return Q.finish(rng, q, m.correct, m.wrong);
    }
    if (kind === 'nokta') {
      const m = noktaMatrix(rng);
      q.stem = m.stem; q.explain = m.why; q.meta = { kind: kind, hole: m.hole };
      return Q.finish(rng, q, m.correct, m.wrong);
    }

    if (kind === 'union' || kind === 'xor') {
      const m = overlayMatrix(rng, kind === 'xor');
      q.stem = m.stem;
      q.explain = m.why;
      q.meta = { kind: kind, rows: m.rows, hole: m.hole };
      return Q.finish(rng, q, m.correct, m.wrong);
    }

    const cells = [];
    let hole = rng.int(0, 8), pools, why;
    if (kind === 'demet') {
      // çizgi demeti: her satırda çizgilerin yönü, her sütunda çizgi sayısı aynı
      const rv = rng.sample([0, 90, 45, 135], 3), cv = rng.pick([[1, 2, 3], [2, 3, 4], [3, 2, 1], [4, 3, 2]]), color = rng.pick(COL);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push({ aile: 'demet', color: color, yon: rv[r], n: cv[c] });
      pools = { yon: rv, n: [1, 2, 3, 4, 5] };
      why = 'Her satırda ' + LABEL.yon + ' aynı, her sütunda ' + LABEL.n + ' aynı.';
    } else if (kind === 'sum') {
      const pairs = rng.sample([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 2]], 3), sh = S.pickShapes(rng, MBASE, 3), co = rng.sample(COL, 3);
      pairs.forEach((p, r) => [p[0], p[1], p[0] + p[1]].forEach((n) => cells.push(mk(sh[r], co[r], { count: n }))));
      pools = { count: [1, 2, 3, 4], shape: sh };
      why = 'Her satırda birinci ve ikinci kutudaki şekillerin sayısı toplanınca üçüncü kutudaki sayı çıkıyor.';
    } else if (kind === 'rc' || kind === 'rc1') {
      // satır bir özelliği, sütun başka bir özelliği belirler; rc1'de özelliklerden biri hep şekil ya da renk
      let pair = rng.pick(kind === 'rc1'
        ? [['shape', 'count'], ['shape', 'size'], ['color', 'count'], ['shape', 'fill'], ['color', 'rot']]
        : [['rot', 'fill'], ['size', 'fill'], ['count', 'fill'], ['rot', 'size'], ['rot', 'count']]);
      if (rng.chance(0.5)) pair = [pair[1], pair[0]];
      const shapePool = pair.indexOf('rot') >= 0 ? MROTS : MBASE, base = mk(rng.pick(shapePool), rng.pick(COL));
      const rv = attrVals(rng, pair[0], shapePool), cv = attrVals(rng, pair[1], shapePool);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(clone(base, { [pair[0]]: rv[r], [pair[1]]: cv[c] }));
      pools = { [pair[0]]: rv, [pair[1]]: cv };
      why = 'Her satırda ' + LABEL[pair[0]] + ' aynı, her sütunda ' + LABEL[pair[1]] + ' aynı.';
    } else {
      // latin1: yalnız şekil; latin2: şekil + renk; latin3: + sütuna bağlı üçüncü özellik; latin4: + satıra bağlı dördüncü özellik
      const rows = rng.shuffle([0, 1, 2]), four = kind === 'latin4', one = kind === 'latin1';
      const sh = S.pickShapes(rng, four ? MROTS : MBASE, 3), co = rng.sample(COL, 3);
      const third = (one || kind === 'latin2') ? null : four ? 'rot' : rng.pick(['fill', 'size', 'count', 'cerceve']);
      const tv = third ? attrVals(rng, third, MROTS) : null, fv = four ? rng.shuffle(FILLS3) : null;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const f = mk(sh[LATINS[0][rows[r]][c]], one ? co[0] : co[LATINS[1][rows[r]][c]]);
          if (third) f[third] = tv[c];
          if (four) f.fill = fv[r];
          cells.push(f);
        }
      }
      pools = { shape: sh, color: one ? co.slice(0, 2) : co };
      if (third) pools[third] = tv;
      if (four) pools.fill = fv;
      why = (one ? 'Her satırda ve her sütunda her şekilden birer tane var.' : 'Her satırda ve her sütunda her şekilden ve her renkten birer tane var.') +
        (third ? ' Her sütunda ' + LABEL[third] + ' aynı.' : '') + (four ? ' Her satırda iç dolgusu aynı.' : '');
    }
    q.stem = tableSvg(hole, (i, x, y, s) => S.figAt(cells[i], x, y, s));
    q.explain = why + ' Boş kutuya ' + S.name(cells[hole]) + ' gelmeli.';
    q.meta = { kind: kind, hole: hole };
    return Q.finish(rng, q, opt(cells[hole]), figSpread(rng, cells[hole], pools).map(opt));
  };

  /* ---------- Şekil Benzetmesi (A -> B, C -> ?) ---------- */
  const arrowGlyph = (x, y) => S.arrow(x, y, x + 26, y, { w: 6 });
  /* draw: üç çizim işlevi (x, y, s) -> svg; bare: çizimler kendi zeminini getirir (kareli şekil) */
  function analogySvg(draw, bare) {
    const s = 96, y = 6, aw = 44, mid = 34;
    const xs = [6, 6 + s + aw, 6 + 2 * s + aw + mid, 6 + 3 * s + 2 * aw + mid], W = xs[3] + s + 6;
    const box = (i) => (bare ? '' : S.tile(xs[i], y, s)) + draw[i](xs[i], y, s);
    const inner = box(0) + arrowGlyph(xs[0] + s + 8, y + s / 2) + box(1) +
      S.dash('M' + (xs[1] + s + mid / 2) + ' ' + (y + 10) + 'v' + (s - 20), { soft: true, w: 4, dash: '1 10' }) +
      box(2) + arrowGlyph(xs[2] + s + 8, y + s / 2) + S.qtile(xs[3], y, s);
    return S.svg(W, s + 12, inner, { maxW: W * 0.95 });
  }
  const figDraw = (f) => (x, y, s) => S.figAt(f, x, y, s);

  const TF_TEXT = {
    r90: 'Şekil sağa doğru çeyrek tur dönüyor.', r270: 'Şekil sola doğru çeyrek tur dönüyor.', r180: 'Şekil yarım tur dönüyor.',
    m0: 'Şekil aynadaki gibi sağdan sola çevriliyor: sağ ile sol yer değiştiriyor.', m180: 'Şekil baş aşağı çevriliyor: üst ile alt yer değiştiriyor.',
  };
  function gridAnalogy(rng, hard) {
    const spec = hard ? { kind: 'grid', n: 4, cells: rng.int(6, 7), accent: 2 } : { kind: 'grid', n: 3, cells: rng.int(4, 5), accent: 1 };
    const A = S.randObj(rng, spec), C = S.randObj(rng, spec);
    const t = rng.pick(hard ? [{ rot: 90 }, { rot: 270 }, { rot: 180 }, { rot: 0, mirror: true }, { rot: 180, mirror: true }] : [{ rot: 90 }, { rot: 270 }, { rot: 180 }]);
    t.mirror = !!t.mirror;
    const o = (tf) => ({ html: S.objSvg(C, tf), key: S.objKey(C, tf) });
    const near = t.mirror
      ? [{ rot: (t.rot + 180) % 360, mirror: true }, { rot: 180, mirror: false }, { rot: 0, mirror: false }]
      : [{ rot: t.rot, mirror: true }, { rot: (t.rot + 180) % 360, mirror: false }, { rot: (t.rot + 90) % 360, mirror: false }];
    const rest = rng.shuffle(S.TFS);
    return {
      stem: analogySvg([(x, y, s) => S.objDraw(A, { rot: 0, mirror: false }, x, y, s), (x, y, s) => S.objDraw(A, t, x, y, s),
        (x, y, s) => S.objDraw(C, { rot: 0, mirror: false }, x, y, s)], true),
      correct: o(t),
      wrong: Q.spread(rng, t, (x) => (rng.chance(0.5) ? { rot: (x.rot + rng.pick([90, 180, 270])) % 360, mirror: x.mirror } : { rot: x.rot, mirror: !x.mirror }),
        (x) => o(x).key, { pool: near }).concat(rest).map(o),
      why: 'Kural: ' + TF_TEXT[(t.mirror ? 'm' : 'r') + t.rot] + ' Aynı kural üçüncü şekle uygulanıyor.',
    };
  }

  /* Nokta düzeniyle benzetme (2026-12-10): A'dan B'ye kural adımları sırayla uygulanır. kay: bütün noktalar bir sıra kayar
     (sağa, sola, aşağı ya da yukarı; örnekte ve soruda kayınca dışarı taşan nokta yok); ekle: bir nokta eklenir (yeri serbest:
     şıklarda eski noktaların hepsini taşıyıp tek nokta fazlası olan yalnız doğru şıktır); tersle: dolu yerler boşalır, boş
     yerler dolar; renk: renk değişir. Orta iki, Zor üç adım. Ekle adımında örnekteki ve sorudaki eklenen yer ayrı seçilir. */
  function noktaAnalogy(rng, q, zor) {
    const ids = zor ? rng.pick([['kay', 'ekle', 'renk'], ['tersle', 'ekle', 'renk']]) : rng.pick([['ekle', 'renk'], ['kay', 'renk'], ['kay', 'ekle'], ['tersle', 'renk']]);
    const dir = rng.pick([[0, 1, 'sağa', 'bir sütun'], [0, -1, 'sola', 'bir sütun'], [1, 0, 'aşağı', 'bir satır'], [-1, 0, 'yukarı', 'bir satır']]);
    const cols = S.pickColors(rng, 3), nok = (on, c) => ({ aile: 'nokta', color: c, on: on.slice() });
    const kay = (on, d) => { const x = Array(9).fill(0); for (let i = 0; i < 9; i++) if (on[i]) { const r = Math.floor(i / 3) + d[0], c = (i % 3) + d[1]; if (r < 0 || r > 2 || c < 0 || c > 2) return null; x[r * 3 + c] = 1; } return x; };
    const bos = (on) => on.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    // adımları uygula; ekle adımı için eklenen yer verilir (yoksa rastgele)
    const uygula = (f, skip, yer) => {
      let on = f.on.slice(), c = f.color;
      for (let i = 0; i < ids.length; i++) {
        if (i === skip) continue;
        const id = ids[i];
        if (id === 'kay') { on = kay(on, dir); if (!on) return null; }
        else if (id === 'tersle') on = on.map((v) => 1 - v);
        else if (id === 'ekle') { const b = bos(on); if (!b.length) return null; on[yer != null && b.indexOf(yer) >= 0 ? yer : rng.pick(b)] = 1; }
        else c = cols[1];
      }
      return nok(on, c);
    };
    let A, Bf, C, ans, kuruldu = false;
    for (let t = 0; t < 200; t++) {
      const yap = () => { const on = Array(9).fill(0); rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8], rng.int(2, ids.indexOf('tersle') >= 0 ? 4 : 3)).forEach((i) => { on[i] = 1; }); return nok(on, cols[0]); };
      A = yap(); C = yap();
      if (S.key(A) === S.key(C)) continue;
      Bf = uygula(A); ans = uygula(C);
      if (!Bf || !ans || S.key(Bf) === S.key(A) || S.key(ans) === S.key(C)) continue;
      if (S.key(ans) === S.key(Bf)) continue;                                      // örnek ile soru aynı sonuca varmasın
      kuruldu = true;
      break;
    }
    if (!kuruldu) throw new Error('nokta benzetmesi kurulamadı');
    const ekleVar = ids.indexOf('ekle') >= 0;
    const temel = ekleVar ? uygula(C, ids.indexOf('ekle')) : null;
    // Doğru şıkla aynı kurala uyan başka şık olmasın. A -> B'yi açıklayan bütün kurallar aranır (tersle var/yok, kay 4 yön ya da
    // yok, ekle var/yok; renk B'nin rengi); C'ye bunlardan biri uygulanınca çıkabilen her şık "doğru" sayılır ve çeldirici olamaz.
    const uyar = (kr, X, Y) => {
      let on = X.on.slice();
      if (kr.t) on = on.map((v) => 1 - v);
      if (kr.d) { on = kay(on, kr.d); if (!on) return false; }
      return on.every((v, i) => !v || Y.on[i]) && Y.on.filter((v, i) => v && !on[i]).length === (kr.e ? 1 : 0);
    };
    const kurallar = [];
    [null, [0, 1], [0, -1], [1, 0], [-1, 0]].forEach((d) => [0, 1].forEach((t) => [0, 1].forEach((e) => { if (uyar({ d: d, t: t, e: e }, A, Bf)) kurallar.push({ d: d, t: t, e: e }); })));
    const hedefRenk = A.color === Bf.color ? C.color : Bf.color;
    const dogruMu = (f) => f.color === hedefRenk && kurallar.some((kr) => uyar(kr, C, f));
    if (!dogruMu(ans)) throw new Error('nokta benzetmesi tutarsız');
    const ters = [dir[0] * -1, dir[1] * -1];
    const yanlis = [];
    ids.forEach((_, i) => { const x = uygula(C, i); if (x) yanlis.push(x); });          // bir adımı eksik
    if (ids.indexOf('kay') >= 0) { const x = uygula(C, ids.indexOf('kay')); if (x) { const k = kay(x.on, ters); if (k) yanlis.push(nok(k, x.color)); } }
    yanlis.push(C, Bf, nok(ans.on, cols[2]), nok(ans.on, cols[0]));
    if (ekleVar) {
      const b = bos(ans.on);
      if (b.length) { const x = ans.on.slice(); x[rng.pick(b)] = 1; yanlis.push(nok(x, ans.color)); }                 // iki nokta eklenmiş
      const on = ans.on.map((v, i) => i).filter((i) => ans.on[i] && temel.on[i]);
      if (on.length && b.length) { const x = ans.on.slice(); x[rng.pick(on)] = 0; x[rng.pick(b)] = 1; yanlis.push(nok(x, ans.color)); }   // bir nokta yer değiştirmiş
    }
    const mod = (f) => { const x = f.on.slice(), i = rng.int(0, 8); x[i] = 1 - x[i]; return x.some(Boolean) ? nok(x, f.color) : null; };
    const wrong = Q.spread(rng, ans, (f) => (rng.chance(0.25) ? nok(f.on, rng.pick(cols)) : mod(f)), S.key, { pool: yanlis.filter((f) => !dogruMu(f)), ok: (f) => !dogruMu(f) && f.on.some(Boolean) });
    const TXT = { kay: 'noktalar ' + dir[3] + ' ' + dir[2] + ' kayıyor', ekle: 'bir nokta ekleniyor', tersle: 'dolu yerler boşalıyor, boş yerlere nokta geliyor', renk: 'renk ' + colName(cols[1]) + ' oluyor' };
    q.stem = analogySvg([figDraw(A), figDraw(Bf), figDraw(C)]);
    q.explain = 'Kural: ' + ids.map((id) => TXT[id]).join(', ') + '. Aynı kural üçüncü kutuya uygulanınca ' + S.name(ans) + ' elde edilir.' + (ekleVar ? ' Eklenen noktanın yeri önemli değil; öbür noktalar yerinde kalmalı.' : '');
    q.meta = { kind: q.meta.kind, ids: ids, dir: dir.slice(0, 2), A: A, B: Bf, C: C };
    return Q.finish(rng, q, opt(ans), wrong.filter((f) => !dogruMu(f)).map(opt));
  }

  B.GEN.analogy = function (rng, level) {
    const q = { prompt: 'Soldaki değişime bak. Aynı kurala göre soru işaretinin yerine hangisi gelir?' };
    // Usta (4. kademe, 2026-12-10): yalnız iç-dış ailesi, üç kuralla: şekiller renkleriyle yer değiştirir (inout), yalnız şekiller
    // yer değiştirir ve renkler yerinde kalır (inoutSekil), yalnız renkler yer değiştirir (inoutRenk). Üç kuralın cevabı birbirinin
    // çeldiricisidir: örnekte neyin yer değiştirdiğini (şekil mi, renk mi, ikisi mi) ayırmak ek adımdır. Eskiden 4. kademenin yarısı
    // döndürme/ayna (gridtf) idi; Usta'da döndürme/ayna zorluğu istenmiyor. Zor'da bu aile yok.
    // Yeni aileler (2026-12-10): figs2 ve figs3 kurallarında kenar çizgisi (tek, çift, kesik) de değişebilir; Orta'da iki adımlı,
    // Zor'da üç adımlı nokta düzeni kuralı (noktalar bir sıra kayar, bir nokta eklenir, renk değişir ya da dolu-boş yer değiştirir).
    const kind = level === 1 ? 'figs1' : level === 2 ? rng.pick(['figs2', 'figs2', 'figs2', 'nokta2']) : level === 3 ? rng.pick(['figs3', 'figs3', 'gridtf', 'nokta3']) : rng.pick(['inout', 'inoutSekil', 'inoutRenk']);

    q.meta = { kind: kind };
    if (kind === 'nokta2' || kind === 'nokta3') return noktaAnalogy(rng, q, kind === 'nokta3');
    if (kind === 'gridrot' || kind === 'gridtf') {
      const g = gridAnalogy(rng, kind === 'gridtf');
      q.stem = g.stem;
      q.explain = g.why;
      return Q.finish(rng, q, g.correct, g.wrong);
    }
    if (kind === 'inout' || kind === 'inoutSekil' || kind === 'inoutRenk') {
      // iç ve dış yer değiştiriyor: şekil (s) ve renk (c) ayrı ayrı yer değiştirebilir
      const sh = S.pickShapes(rng, AN.HOLDERS, 4), co = S.pickColors(rng, 4);   // renk yer değişimi tek ipucu olabilir: renk körlüğünde karışan çift yok
      const make = (os, oc, is, ic) => mk(os, oc, { inner: { shape: is, color: ic } });
      const s = kind !== 'inoutRenk', c = kind !== 'inoutSekil';
      // kural: [dış şekil, dış renk, iç şekil, iç renk] -> yer değişmiş hâli
      const tf = (x, ss, cc) => make(ss ? x[2] : x[0], cc ? x[3] : x[1], ss ? x[0] : x[2], cc ? x[1] : x[3]);
      const a = [sh[0], co[0], sh[1], co[1]], k = [sh[2], co[2], sh[3], co[3]];
      const A = make.apply(null, a), Bf = tf(a, s, c), C = make.apply(null, k), ans = tf(k, s, c);
      q.stem = analogySvg([figDraw(A), figDraw(Bf), figDraw(C)]);
      q.meta.ornek = [A, Bf, C].map(S.key);
      q.explain = kind === 'inout' ? 'Kural: içteki şekil dışa, dıştaki şekil içe geçiyor; renkleri de kendileriyle birlikte gidiyor.'
        : kind === 'inoutSekil' ? 'Kural: içteki şekil dışa, dıştaki şekil içe geçiyor ama renkler yerinde kalıyor: dışın rengi dışta, için rengi içte.'
          : 'Kural: şekiller yerinde kalıyor, yalnız renkler yer değiştiriyor: içteki renk dışa, dıştaki renk içe geçiyor.';
      // çeldiriciler: öbür iki kuralın cevabı, hiç değişmemiş hâl, örneğin ikinci şekli; sonra bir şekli örnekteki şekille
      // karışmış hâller (doğru şıkkın da çeldiricilerin de "komşusu" olsun: yoksa şıklara bakıp merkezdekini seçmek tutar)
      const others = [[true, true], [true, false], [false, true]].filter((p) => p[0] !== s || p[1] !== c).map((p) => tf(k, p[0], p[1]));
      const karis = (f, ic) => clone(f, ic ? { inner: Object.assign({}, f.inner, { shape: sh[rng.int(0, 1)] }) } : { shape: sh[rng.int(0, 1)] });
      const komsu = [karis(ans, rng.chance(0.5)), karis(others[0], rng.chance(0.5)), karis(C, rng.chance(0.5)), karis(others[1], rng.chance(0.5))];
      const ilk = rng.shuffle(others.concat([C]));
      const kural = new Set(others.map((f) => S.key(f)));   // öbür kuralların cevabı en az biri şıklarda olsun
      return Q.finish(rng, q, opt(ans), [ilk[0], komsu[0], ilk[1], ilk[2], Bf].concat(komsu.slice(1)).map(opt), 4, { need: { ok: (d) => kural.has(d.key), count: 1 } });
    }

    // üçüncü dalga: şekli değiştiren kural ('corner': basamak sayısı bir artar; 3 -> 4 -> 5 -> 6 basamaklı merdiven)
    // kenar çizgisi (cerceve) dolgu ve iç şekille birlikte kullanılmaz: kesik kenar gövdeyi kendisi çizer
    const ids = kind === 'figs1' ? rng.pick([['rot'], ['inner'], ['count'], ['fill'], ['color'], ['size']]) : kind === 'figs2'
      ? rng.pick([['rot', 'fill'], ['rot', 'color'], ['count', 'color'], ['size', 'inner'], ['size', 'fill'], ['rot', 'size'], ['count', 'fill'], ['color', 'inner'], ['corner', 'color'], ['corner', 'fill'], ['cerceve', 'color'], ['cerceve', 'rot'], ['cerceve', 'count']])
      : rng.pick([['rot', 'color', 'size'], ['rot', 'fill', 'color'], ['count', 'color', 'fill'], ['size', 'fill', 'color'], ['rot', 'size', 'fill'], ['corner', 'color', 'size'], ['corner', 'fill', 'color'], ['cerceve', 'color', 'size'], ['cerceve', 'rot', 'color']]);
    const turns = ids.indexOf('rot') >= 0, holds = ids.indexOf('inner') >= 0;
    // hem dönen hem içine şekil alan şekiller: ortası dolu ve yönü belli olanlar
    // kenar çizgisi kuralında kesik kenar yıldız, kalp gibi girintili şekillerde küçükken okunmuyordu (2026-12-10 ekran denetimi)
    const cer = ids.indexOf('cerceve') >= 0;
    const pool = turns && holds ? AN.TURNHOLD : turns ? (cer ? AN.CERROT : AN.ROTS) : holds ? AN.HOLDERS : cer ? AN.CER : AN.BASE;
    const corner = ids.indexOf('corner') >= 0;
    const two = corner ? rng.sample(AN.CHAIN.slice(0, 3), 2) : S.pickShapes(rng, pool, 2), cols = rng.shuffle(COL);   // karışan çift (fasulye-virgül) birlikte gelmez
    const A = mk(two[0], cols[0]), C = mk(two[1], ids.indexOf('color') >= 0 ? cols[0] : cols[1]);
    const T = [];
    ids.forEach((id) => {
      if (id === 'color') {
        T.push({ ap: (f) => clone(f, { color: cols[2] }), alt: (f) => [cols[3], cols[4]].map((c) => clone(f, { color: c })), txt: 'rengi ' + colName(cols[2]) + ' oluyor' });
      } else if (id === 'cerceve') {
        const ab = rng.pick([['tek', 'cift'], ['tek', 'kesik'], ['cift', 'tek'], ['kesik', 'tek'], ['cift', 'kesik'], ['kesik', 'cift']]);
        A.cerceve = C.cerceve = ab[0];
        T.push({
          ap: (f) => clone(f, { cerceve: ab[1] }),
          alt: (f) => CERCEVE3.filter((v) => v !== f.cerceve && v !== ab[1]).map((v) => clone(f, { cerceve: v })).concat([clone(f, { cerceve: ab[0] })]),
          txt: 'kenar çizgisi ' + { tek: 'tek', cift: 'çift', kesik: 'kesik' }[ab[1]] + ' oluyor',
        });
      } else if (id === 'corner') {
        const NEXT = {}, PREV = {};
        AN.CHAIN.forEach((s, i) => { if (i) { NEXT[AN.CHAIN[i - 1]] = s; PREV[s] = AN.CHAIN[i - 1]; } });
        // çeldirici: bir basamak eksik, iki basamak fazla ya da merdiven olmayan bir şekil (kesik kare)
        T.push({
          ap: (f) => clone(f, { shape: NEXT[f.shape] }),
          alt: (f) => [PREV[f.shape] ? clone(f, { shape: PREV[f.shape] }) : null, NEXT[NEXT[f.shape]] ? clone(f, { shape: NEXT[NEXT[f.shape]] }) : null, clone(f, { shape: 'kesikkare' })].filter(Boolean),
          txt: 'merdivenin basamak sayısı bir artıyor',
        });
      } else if (id === 'size') {
        const shrink = rng.chance(0.6), to = shrink ? 0.46 : 1;
        A.size = C.size = shrink ? 1 : 0.46;
        T.push({ ap: (f) => clone(f, { size: to }), alt: (f) => [clone(f, { size: 0.72 })], txt: shrink ? 'şekil küçülüyor' : 'şekil büyüyor' });
      } else if (id === 'fill') {
        const toEmpty = rng.chance(0.5), to = toEmpty ? 'empty' : 'solid';
        A.fill = C.fill = toEmpty ? 'solid' : 'empty';
        T.push({ ap: (f) => clone(f, { fill: to }), alt: (f) => [clone(f, { fill: 'stripe' })], txt: toEmpty ? 'içi boşalıyor' : 'içi doluyor' });
      } else if (id === 'rot') {
        const d = rng.pick([90, 270, 180]);
        A.rot = rng.pick([0, 90, 180, 270]);
        C.rot = kind === 'figs1' ? A.rot : rng.pick([0, 90, 180, 270]);
        T.push({
          ap: (f) => clone(f, { rot: (f.rot + d) % 360 }),
          alt: (f) => [90, 180, 270].filter((x) => x !== d).map((x) => clone(f, { rot: (f.rot + x) % 360 })),
          txt: d === 90 ? 'şekil sağa doğru çeyrek tur dönüyor' : d === 270 ? 'şekil sola doğru çeyrek tur dönüyor' : 'şekil yarım tur dönüyor',
        });
      } else if (id === 'count') {
        A.count = rng.int(1, 2);
        // örnek 1 → 2 iken soru 2 → ? olursa "bir artıyor" (3) da "iki katı" (4) da savunulur: o eşleşme üretilmez
        C.count = A.count === 1 ? rng.pick([1, 3]) : rng.int(1, 3);
        T.push({
          ap: (f) => clone(f, { count: f.count + 1 }),
          alt: (f) => [f.count + 2 <= 4 ? clone(f, { count: f.count + 2 }) : null, f.count > 1 ? clone(f, { count: f.count - 1 }) : null].filter(Boolean),
          txt: 'şekil sayısı bir artıyor',
        });
      } else {
        const inn = rng.sample(AN.INNER, 2);
        const ic = COL.filter((c) => c !== A.color && c !== C.color && c !== cols[2]);
        T.push({
          ap: (f) => clone(f, { inner: { shape: inn[0], color: ic[0] } }),
          alt: (f) => [clone(f, { inner: { shape: inn[1], color: ic[0] } }), clone(f, { inner: { shape: inn[0], color: ic[1] } })],
          txt: 'içine küçük bir ' + shName(inn[0]) + ' ekleniyor',
        });
      }
    });
    const apAll = (f, skip) => T.reduce((x, t, i) => (i === skip ? x : t.ap(x)), f);
    const Bf = apAll(A), ans = apAll(C);
    // en güçlü çeldiriciler: kuralın bir adımı eksik uygulanmış hâller, sonra adımlardan biri yanlış uygulanmış hâller
    let wrong = T.map((_, i) => apAll(C, i));
    T.forEach((t, i) => { wrong = wrong.concat(t.alt(apAll(C, i))); });
    const modFig = (g) => { const alts = rng.pick(T).alt(g); return alts.length ? rng.pick(alts) : null; };
    wrong = Q.spread(rng, ans, modFig, S.key, { pool: wrong.slice(0, T.length).concat([C, Bf]), star: 0.15 })
      .concat(wrong.slice(T.length), [clone(ans, { color: cols[5] }), clone(ans, { shape: two[0] })]);
    // Yanlışların da "komşusu" olsun: yoksa doğru şık, ondan türeyen çeldiricilerin ortasında kalır ve soruya bakmadan seçilir.
    const foils = rng.shuffle(wrong.slice(0, 4)).slice(0, 2).map((w, i) => (i ? clone(w, { shape: two[0] }) : clone(w, { color: cols[5] })));
    wrong = wrong.slice(0, 3).concat(foils, wrong.slice(3));
    q.stem = analogySvg([figDraw(A), figDraw(Bf), figDraw(C)]);
    q.explain = 'Kural: ' + T.map((t) => t.txt).join(', ') + '. Aynı kural üçüncü şekle uygulanınca ' + S.name(ans) + ' elde edilir.';
    q.meta = Object.assign(q.meta || {}, { ids: ids, A: { count: A.count || 1 }, C: { count: C.count || 1 }, ornek: [A, Bf, C].map(S.key) });
    return Q.finish(rng, q, opt(ans), wrong.map(opt));
  };

  /* ---------- Farklı Olan ---------- */
  B.GEN.odd = function (rng, level) {
    const q = { prompt: 'Hangisi diğerlerinden farklı?', stem: '' };
    // yeni şekil aileleri (2026-12-10): Orta'da boyalı dilim sayısı (ceyrekSay) ve çizgi sayısı (demetSay), Zor'da dilimlerin
    // yan yana mı karşılıklı mı olduğu (ceyrekKomsu). Dördü aynı kurala uyar, biri uymaz; öbür özellikler (renk, yön, şeklin
    // kendisi: odPick) ya hepsinde aynı ya hepsinde farklı ya da ikiye iki bölünür: başka bir "üçü bir yanda" kuralı çıkmaz.
    const kind = rng.pick([null, ['size', 'fill', 'count', 'rot'], ['mirror', 'mirror', 'relation', 'noise2', 'ceyrekSay', 'demetSay'], ['mirror4', 'relcolor', 'near', 'innerdir', 'ceyrekKomsu'], ['near', 'near', 'mirror5']][level]);
    const tf = (rot, mirror) => ({ rot: rot, mirror: !!mirror });
    const don = (d) => [d[3], d[0], d[1], d[2]];

    if (kind === 'ceyrekSay') {
      // üçünde boyalı dilim sayısı aynı (aynı düzenin ayrı dönüşleri), farklı olanda bir eksik ya da fazla
      const base = rng.pick(['circle', 'square']), cols = rng.sample(COL, 4), k = rng.pick([1, 2, 3]);
      const d0 = k === 1 ? [1, 0, 0, 0] : k === 2 ? [1, 1, 0, 0] : [1, 1, 1, 0], rots = [d0, don(d0), don(don(d0)), don(don(don(d0)))];
      const rest = rng.sample(rots, 3).map((d, i) => ceyrek(base, cols[i + 1], d));
      const k2 = rng.pick([1, 2, 3].filter((v) => v !== k)), d2 = k2 === 1 ? [1, 0, 0, 0] : k2 === 2 ? rng.pick([[1, 1, 0, 0], [1, 0, 1, 0]]) : [1, 1, 1, 0];
      let dd = d2; for (let i = rng.int(0, 3); i > 0; i--) dd = don(dd);
      q.explain = 'Diğer üçünde dört dilimden ' + k + ' tanesi boyalı. Farklı olanda ' + k2 + ' dilim boyalı.';
      q.meta = { kind: kind, k: k, k2: k2 };
      return Q.finish(rng, q, ceyrekOpt(ceyrek(base, cols[0], dd)), rest.map(ceyrekOpt));
    }
    if (kind === 'demetSay') {
      // üçünde çizgi sayısı aynı; dördünün yönleri ve renkleri hep farklı (iki düz, iki yatık)
      const n = rng.int(2, 4), n2 = n + rng.pick([1, -1]), yon = rng.shuffle([0, 90, 45, 135]), cols = rng.sample(COL, 4);
      const all = [0, 1, 2, 3].map((i) => ({ aile: 'demet', color: cols[i], yon: yon[i], n: i ? n : n2 }));
      q.explain = 'Diğer üçünde ' + n + ' çizgi var. Farklı olanda ' + n2 + ' çizgi var; çizgilerin yönü ve rengi önemli değil.';
      q.meta = { kind: kind, n: n, n2: n2 };
      return Q.finish(rng, q, opt(all[0]), all.slice(1).map(opt));
    }
    if (kind === 'ceyrekKomsu') {
      // hepsinde iki dilim boyalı; üçünde boyalı dilimler yan yana, farklı olanda karşılıklı. Daire ve kare ikişer tane.
      const bases = rng.shuffle(['circle', 'circle', 'square', 'square']), cols = rng.sample(COL, 4);
      const yan = rng.sample([[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 1]], 3), kar = rng.pick([[1, 0, 1, 0], [0, 1, 0, 1]]);
      q.explain = 'Hepsinde iki dilim boyalı. Diğer üçünde boyalı dilimler yan yana. Farklı olanda boyalı dilimler karşı karşıya.';
      q.meta = { kind: kind };
      return Q.finish(rng, q, ceyrekOpt(ceyrek(bases[0], cols[0], kar)), yan.map((d, i) => ceyrekOpt(ceyrek(bases[i + 1], cols[i + 1], d))));
    }

    if (kind === 'mirror' || kind === 'mirror4' || kind === 'mirror5') {
      const spec = kind === 'mirror5' ? { kind: 'grid', n: 5, cells: rng.int(9, 10), accent: 3 }
        : kind === 'mirror4' ? { kind: 'grid', n: 4, cells: rng.int(6, 7), accent: 2 }
          : rng.pick([{ kind: 'grid', n: 3, cells: 4, accent: 1 }, { kind: 'grid', n: 3, cells: 5, accent: 1 }, { kind: 'glyph' }].concat(OD.MIRROR.length ? [{ kind: 'shape', pool: OD.MIRROR }] : []));
      const o = S.randObj(rng, spec), mk2 = (t) => ({ html: S.objSvg(o, t), key: S.objKey(o, t) });
      q.explain = 'Diğer üçü aynı şeklin döndürülmüş hâli. Farklı olan ise şeklin ters çevrilmiş (ayna) görüntüsü.';
      return Q.finish(rng, q, mk2(tf(rng.pick([0, 90, 180, 270]), true)), rng.sample([0, 90, 180, 270], 3).map((r) => mk2(tf(r))));
    }
    if (kind === 'near') {
      // üçü aynı şeklin dönmüş hâli; dördüncüde tek bir kare yer değiştirmiş
      const o = S.randObj(rng, { kind: 'grid', n: 4, cells: rng.int(6, 8), accent: 2 });
      const orbit = new Set(S.TFS.map((t) => G.key(G.tf(o.m, t))));
      let alt = null;
      for (let t = 0; t < 40 && !alt; t++) { const m = G.nudge(rng, o.m, 2, ['move']); if (!orbit.has(G.key(m))) alt = m; }
      if (!alt) throw new Error('yakın şekil bulunamadı');
      const mkG = (m) => ({ html: S.gridSvg(m, o.pal), key: 'g' + G.key(m) });
      q.explain = 'Diğer üçü aynı şeklin döndürülmüş hâli. Farklı olanda bir kare başka yerde duruyor.';
      return Q.finish(rng, q, mkG(G.tf(alt, tf(rng.pick([0, 90, 180, 270])))), rng.sample([0, 90, 180, 270], 3).map((r) => mkG(G.tf(o.m, tf(r)))));
    }

    let odd, rest;
    // içteki rengin farkı tek ipucuysa (relcolor) renk körlüğünde karışan çiftler kullanılmaz
    const colors = kind === 'relcolor' ? S.pickColors(rng, 4) : rng.sample(COL, 4);
    if (kind === 'innerdir') {
      // dıştaki ve içteki aynı şekil; üçünde içteki dıştakinin tersine bakıyor, farklı olanda aynı yöne.
      // İki şekil ikişer kez: şekil de aile de ikiye iki bölünür, tek kalan şekil ikinci bir cevap olmaz.
      const sh = rng.shuffle(S.pickShapes(rng, OD.INNERDIR, 2).flatMap((s) => [s, s])), rots = [0, 90, 180, 270];
      const fig = (i, same) => mk(sh[i], colors[i], { rot: rng.pick(rots), inner: { shape: null, color: colors[(i + 1) % 4], rot: same ? 0 : 180 } });
      const all = [fig(0, true), fig(1), fig(2), fig(3)];
      all.forEach((f) => { f.inner.shape = f.shape; });
      odd = all[0]; rest = all.slice(1);
      q.explain = 'Diğer üçünde içteki küçük şekil dıştakinin tersine bakıyor. Farklı olanda içteki şekil dıştakiyle aynı yöne bakıyor.';
      return Q.finish(rng, q, opt(odd), rest.map(opt));
    }
    if (kind === 'relation' || kind === 'relcolor') {
      const sh = odPick(rng, OD.HOLDERS);
      if (kind === 'relation') {
        const other = rng.pick(sh.filter((s) => s !== sh[0]));
        odd = mk(sh[0], colors[0], { inner: { shape: other, color: colors[1] } });
        rest = [1, 2, 3].map((i) => mk(sh[i], colors[i], { inner: { shape: sh[i], color: colors[(i + 1) % 4] } }));
        q.explain = 'Diğerlerinde içteki küçük şekil dıştaki şekille aynı. Farklı olanda içteki şekil başka.';
      } else {
        const inner = rng.pick(OD.RELINNER);
        odd = mk(sh[0], colors[0], { inner: { shape: inner, color: colors[1] } });
        rest = [1, 2, 3].map((i) => mk(sh[i], colors[i], { inner: { shape: inner, color: colors[i] } }));
        q.explain = 'Diğerlerinde içteki şekil dıştakiyle aynı renkte. Farklı olanda içteki şeklin rengi başka.';
      }
    } else {
      // tek özellik farkı. size/fill/count/rot: şekil ya da renkten yalnız biri değişir; noise2: ikisi de dördünde farklıdır
      const single = kind !== 'noise2', target = single ? kind : rng.pick(['size', 'fill', 'count']);
      const shapes = odPick(rng, target === 'rot' ? OD.ROTS : target === 'fill' ? OD.FILL : OD.BASE);   // aileler 4-0 ya da 2-2
      const varyShape = !single || (target !== 'rot' && rng.chance(0.5)), varyColor = !single || !varyShape;
      const vals = target === 'size' ? rng.shuffle([1, 0.46]) : target === 'fill' ? rng.sample(FILLS3, 2)
        : target === 'count' ? rng.sample([1, 2, 3, 4], 2) : rng.sample([0, 90, 180, 270], 2);
      const fig = (i, v) => mk(varyShape ? shapes[i] : shapes[0], varyColor ? colors[i] : colors[0], { [target]: v });
      odd = fig(0, vals[1]);
      rest = [1, 2, 3].map((i) => fig(i, vals[0]));
      q.explain = target === 'size' ? 'Diğer üçü ' + S.SIZE_NAMES[vals[0]] + '. Farklı olan ' + S.SIZE_NAMES[vals[1]] + '.'
        : target === 'fill' ? 'Diğer üçü ' + S.FILL_NAMES[vals[0]] + '. Farklı olan ' + S.FILL_NAMES[vals[1]] + '.'
          : target === 'count' ? 'Diğer kutularda ' + vals[0] + ' şekil var. Farklı olanda ' + vals[1] + ' şekil var.'
            : 'Diğer üçü aynı yöne bakıyor. Farklı olan başka yöne bakıyor.';
    }
    return Q.finish(rng, q, opt(odd), rest.map(opt));
  };

  B.GenUtil = { mk: mk, clone: clone, opt: opt, variants: variants, BASE: BASE, ROTS: ROTS, cap: cap };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
