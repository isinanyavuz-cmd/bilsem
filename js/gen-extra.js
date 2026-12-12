/* Sayı makinesi, gölge bulma, terazi */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q;
  const COL = S.COLOR_IDS, r1 = S.r1, INK = S.INK;

  /* ---------- Sayı Makinesi ---------- */
  // rows: [{ ins: [sayılar], out: sayı }]; son satırda hole: 'in' | 'out'
  // değer sayı ya da şekil (S.fig nesnesi) olabilir: şekil makinesinde kutular kare ve biraz büyük
  function machineSvg(rows, hole) {
    const fig = typeof rows[0].out === 'object', cell = (v, x, y, w) => (fig ? S.figAt(v, x + (w - th) / 2 + 3, y + 3, th - 6) : S.text(x + w / 2, y + th / 2, v, 32));
    const k = rows[0].ins.length, th = fig ? 66 : 58, gap = 10, tw = fig ? 66 : k === 2 ? 62 : 86, ow = fig ? 66 : 86, pad = 8, top = 28, aw = 40, mw = 92;
    const inW = k * tw + (k - 1) * 8, mx = pad + inW + aw, W = mx + mw + aw + ow + pad, H = top + rows.length * th + (rows.length - 1) * gap + pad;
    const arrow = (x, y) => S.arrow(x, y, x + 20, y);
    // makine: mor kil gövde, içinde dönen dişliler
    let inner = S.label(pad + inW / 2, 12, 'giren', 16) + S.label(mx + mw / 2, 12, 'makine', 16) + S.label(W - pad - ow / 2, 12, 'çıkan', 16) +
      S.block(mx, top - 4, mw, H - top - pad + 2, 'purple', { rx: 22, lip: 6, sw: S.STIL.W.line });
    const my = (top + H - pad) / 2, P = S.COLORS.purple;
    [[-16, -26, 20], [16, 6, 15], [-14, 34, 11]].forEach((g) => {
      const gx = mx + mw / 2 + g[0], gy = my + g[1];
      inner += '<circle cx="' + gx + '" cy="' + gy + '" r="' + g[2] + '" fill="none" stroke="' + P.tint + '" stroke-width="7" stroke-dasharray="7 5"/>' +
        '<circle cx="' + gx + '" cy="' + gy + '" r="' + (g[2] - 2) + '" fill="' + P.tint + '"/><circle cx="' + gx + '" cy="' + gy + '" r="' + r1(g[2] * 0.36) + '" fill="' + P.edge + '"/>';
    });
    rows.forEach((row, i) => {
      const y = top + i * (th + gap), last = i === rows.length - 1, xr = W - pad - ow;
      row.ins.forEach((v, j) => {
        const x = pad + j * (tw + 8);
        inner += last && hole === 'in' ? S.qtile(x, y, th, { w: tw }) : S.tile(x, y, th, { w: tw }) + cell(v, x, y, tw);
      });
      inner += arrow(pad + inW + 9, y + th / 2) + arrow(mx + mw + 9, y + th / 2) +
        (last && hole === 'out' ? S.qtile(xr, y, th, { w: ow }) : S.tile(xr, y, th, { w: ow }) + cell(row.out, xr, y, ow));
    });
    return S.svg(W, H, inner, { maxW: W });
  }

  // tek girişli kurallar: [işlev, açıklama, en küçük giriş, en büyük giriş]
  const RULES1 = {
    dbl: [(n) => 2 * n, 'Makine her sayının 2 katını alıyor.', 1, 9],
    dbl1: [(n) => 2 * n + 1, 'Makine sayının 2 katını alıp 1 ekliyor.', 1, 9],
    dblm: [(n) => 2 * n - 1, 'Makine sayının 2 katını alıp 1 çıkarıyor.', 1, 9],
    tri: [(n) => 3 * n, 'Makine her sayının 3 katını alıyor.', 1, 6],
    ten: [(n) => 10 - n, 'Makine her sayıyı 10\'dan çıkarıyor. Giren ile çıkanın toplamı hep 10.', 0, 10],
    tri1: [(n) => 3 * n + 1, 'Makine sayının 3 katını alıp 1 ekliyor.', 1, 6],
    trim: [(n) => 3 * n - 1, 'Makine sayının 3 katını alıp 1 çıkarıyor.', 1, 6],
    dbl3: [(n) => 2 * n + 3, 'Makine sayının 2 katını alıp 3 ekliyor.', 1, 8],
    sq: [(n) => n * n, 'Makine her sayıyı kendisiyle çarpıyor.', 1, 5],
    twenty: [(n) => 20 - n, 'Makine her sayıyı 20\'den çıkarıyor. Giren ile çıkanın toplamı hep 20.', 1, 19],
    half: [(n) => n / 2, 'Makine her sayının yarısını alıyor.', 2, 16],
  };
  // iki girişli kurallar
  const RULES2 = {
    sum1: [(a, b) => a + b + 1, 'Makine iki sayıyı toplayıp 1 ekliyor.'],
    sum2: [(a, b) => a + b + 2, 'Makine iki sayıyı toplayıp 2 ekliyor.'],
    prod: [(a, b) => a * b, 'Makine iki sayıyı çarpıyor.'],
    prod1: [(a, b) => a * b + 1, 'Makine iki sayıyı çarpıp 1 ekliyor.'],
    dsum: [(a, b) => 2 * a + b, 'Makine birinci sayının 2 katına ikinci sayıyı ekliyor.'],
    ddif: [(a, b) => 2 * a - b, 'Makine birinci sayının 2 katından ikinci sayıyı çıkarıyor.'],
    plain: [(a, b) => a + b, ''], sumd: [(a, b) => a + 2 * b, ''], dif: [(a, b) => a - b, ''],   // yalnız karışmayı önlemek için
  };

  /* ---------- Şekil makinesi (dördüncü dalga, 2026-12-06) ----------
     Sayı yerine şekil girer, makine şekli bir kurala göre değiştirir: çeyrek tur döndürür, içini boşaltır, bir tane daha
     ekler, tırmığa bir diş ekler ya da içteki ve dıştaki şeklin yerini değiştirir. Zor'da iki kural birlikte ya da "hangi şekil
     girmiş?" (tersine). Benzetmeden (analogy) farkı: kural üç örnek satırdan bulunur. Örnek satırlara başka hiçbir kural
     (yakın kurallar dahil: ters yöne/yarım tur dönme, çizgili yapma, iki tane ekleme) uymaz; uyarsa satırlar yeniden seçilir.
     Şekiller bölümün kendi takımlarından (2026-12-10): aletler (S.SET.alet), diş sayısı artan tırmıklar (S.SET.tirmik),
     içine küçük şekil sığan kaplar (S.SET.kap). */
  const GEN_SH = S.SET.alet;
  // dönünce yönü açıkça değişenler: dönme simetrisi olmayan aletler (2026-12-11: Canva çiziminde somun anahtarının iki ucu
  // farklı, o da artık dönen aletlerden; hepsi dönüyor)
  const TURN_SH = GEN_SH.filter((s) => S.SHAPES[s].sym === 360);
  // içi boş ve çizgili resmi olan aletler (çekiç, tornavida, somun anahtarı, makas ince: dolgu hâlleri okunmuyor, resmi yok)
  const FILL_SH = GEN_SH.filter((s) => S.dolguVar(s, 'empty') && S.dolguVar(s, 'stripe'));
  const CORNER = S.SET.tirmik;   // 2, 3, 4, 5 dişli tırmık: "bir köşe ekler" kuralı burada "bir diş ekler"
  const OUTER = S.SET.kap, INNER = S.SET.kap;   // iç ve dış şekil aynı takımdan, birbirinden farklı
  const cpF = (f) => Object.assign({}, f, f.inner ? { inner: Object.assign({}, f.inner) } : {});
  const setF = (f, o) => Object.assign(cpF(f), o);
  // ok: kural bu şekle uygulanabilir mi; fwd: makinenin yaptığı; back: tersi (çıkandan gireni bulmak için)
  const SRULES = {
    rot: { ok: (f) => TURN_SH.includes(f.shape), fwd: (f) => setF(f, { rot: ((f.rot || 0) + 90) % 360 }), back: (f) => setF(f, { rot: ((f.rot || 0) + 270) % 360 }),
      why: 'şekli saat yönünde çeyrek tur döndürüyor' },
    fill: { ok: (f) => (f.fill || 'solid') === 'solid' && !f.inner && S.dolguVar(f.shape, 'empty'), fwd: (f) => setF(f, { fill: 'empty' }), back: (f) => setF(f, { fill: 'solid' }), okBack: (f) => f.fill === 'empty',
      why: 'şeklin içini boşaltıyor' },
    count: { ok: (f) => (f.count || 1) <= 3 && !f.inner, fwd: (f) => setF(f, { count: (f.count || 1) + 1 }), back: (f) => setF(f, { count: (f.count || 1) - 1 }), okBack: (f) => (f.count || 1) >= 2,
      why: 'aynı şekilden bir tane daha ekliyor' },
    corner: { ok: (f) => CORNER.indexOf(f.shape) >= 0 && CORNER.indexOf(f.shape) < 3, fwd: (f) => setF(f, { shape: CORNER[CORNER.indexOf(f.shape) + 1] }),
      back: (f) => setF(f, { shape: CORNER[CORNER.indexOf(f.shape) - 1] }), okBack: (f) => CORNER.indexOf(f.shape) >= 1,
      why: 'tırmığa bir diş ekliyor (2 dişli tırmık 3 dişli olur, 3 dişli 4 dişli olur, 4 dişli 5 dişli olur)' },
    swap: { ok: (f) => !!f.inner, fwd: (f) => setF(f, { shape: f.inner.shape, color: f.inner.color, inner: { shape: f.shape, color: f.color } }),
      back: (f) => setF(f, { shape: f.inner.shape, color: f.inner.color, inner: { shape: f.shape, color: f.color } }),
      why: 'içteki şekille dıştaki şeklin yerini değiştiriyor (renkleri de yer değiştirir)' },
  };
  // yalnız karışmayı önlemek ve çeldirici için: makinenin yapmadığı yakın kurallar
  const NEAR = {
    rotL: { ok: (f) => TURN_SH.includes(f.shape), fwd: (f) => setF(f, { rot: ((f.rot || 0) + 270) % 360 }) },
    rot2: { ok: (f) => TURN_SH.includes(f.shape), fwd: (f) => setF(f, { rot: ((f.rot || 0) + 180) % 360 }) },
    stripe: { ok: (f) => (f.fill || 'solid') === 'solid' && !f.inner && S.dolguVar(f.shape, 'stripe'), fwd: (f) => setF(f, { fill: 'stripe' }) },
    count2: { ok: (f) => (f.count || 1) <= 2 && !f.inner, fwd: (f) => setF(f, { count: (f.count || 1) + 2 }) },
    cornerM: { ok: (f) => CORNER.indexOf(f.shape) >= 1, fwd: (f) => setF(f, { shape: CORNER[CORNER.indexOf(f.shape) - 1] }) },
    mirror: { ok: (f) => S.SHAPES[f.shape].chiral, fwd: (f) => setF(f, { mirror: !f.mirror }) },
  };
  const ALL_R = Object.assign({}, SRULES, NEAR);
  // aynı aileden iki kural tek bir kurala denk düşer (yarım tur + ters çeyrek tur = çeyrek tur): ikili kural sayılmaz
  const FAM = { rot: 'r', rotL: 'r', rot2: 'r', mirror: 'r', fill: 'f', stripe: 'f', count: 'c', count2: 'c', corner: 'k', cornerM: 'k', swap: 's' };
  const SCOMBO = [['rot', 'fill'], ['rot', 'count'], ['corner', 'fill'], ['corner', 'count'], ['count', 'fill']];
  const applyR = (ids, f) => ids.reduce((x, id) => (x && ALL_R[id].ok(x) ? ALL_R[id].fwd(x) : null), f);
  const fk = S.key;
  function shapeMachine(rng, level) {
    const ids = level === 3 && rng.chance(0.5) ? rng.pick(SCOMBO) : [rng.pick(Object.keys(SRULES))];
    const holeIn = level === 3 && ids.length === 1 && rng.chance(0.4);
    const has = (id) => ids.indexOf(id) >= 0;
    let rows;
    for (let t = 0; ; t++) {
      if (t > 400) throw new Error('şekil makinesi kuralı ayırt edilemedi');
      const colors = S.pickColors(rng, 4);
      // dolgu kuralında şekiller dolgusu olan aletlerden (yoksa kural uygulanamaz, deneme boşa gider)
      const pool = has('rot') ? (has('fill') ? TURN_SH.filter((s) => FILL_SH.includes(s)) : TURN_SH) : has('corner') ? CORNER.slice(0, 3) : has('fill') ? FILL_SH : GEN_SH;
      // diş kuralında üç başlangıç tırmığının hepsi örneklerde görünür (yalnız "4 dişli 5 dişli olur" sanılmasın)
      const shapes = pool.length >= 4 ? S.pickShapes(rng, pool, 4) : rng.shuffle(pool).concat([rng.pick(pool)]);
      rows = shapes.map((sh, i) => {
        const f = { shape: sh, color: colors[i] };
        if (has('rot')) f.rot = rng.pick([0, 90, 180, 270]);
        if (has('count')) f.count = rng.int(1, has('fill') || has('rot') ? 2 : 3);
        if (has('swap')) {
          const o = rng.pick(OUTER), inn = rng.pick(INNER.filter((x) => x !== o)), cc = S.pickColors(rng, 2, S.COLOR_IDS.filter((c) => c !== 'yellow'));
          f.shape = o; f.color = cc[0]; f.inner = { shape: inn, color: cc[1] };
        }
        return { ins: [f], out: applyR(ids, f) };
      });
      if (rows.some((r) => !r.out)) continue;
      if (new Set(rows.map((r) => fk(r.ins[0]))).size < 4 || new Set(rows.map((r) => fk(r.out))).size < 4) continue;
      // örneklere başka tek kural ya da başka ikili kural uymamalı
      const ex = rows.slice(0, 3);
      const fits = (cand) => ex.every((r) => { const o = applyR(cand, r.ins[0]); return o && fk(o) === fk(r.out); });
      const singles = Object.keys(ALL_R).filter((id) => fits([id]));
      const pairs = [];
      Object.keys(ALL_R).forEach((a) => Object.keys(ALL_R).forEach((b) => { if (a < b && FAM[a] !== FAM[b] && fits([a, b]) && fits([b, a])) pairs.push(a + '+' + b); }));
      if (ids.length === 1 ? singles.length !== 1 || pairs.length : singles.length || pairs.length !== 1) continue;
      break;
    }
    const last = rows[3], x = last.ins[0], y = last.out, ans = holeIn ? x : y;
    const q = {};
    q.prompt = holeIn ? 'Makineye hangi şekil girerse bu şekil çıkar?' : 'Makinenin kuralını bul. Soru işaretinin yerinden hangi şekil çıkar?';
    q.stem = machineSvg(rows, holeIn ? 'in' : 'out');
    const why = ids.map((id) => SRULES[id].why);
    q.explain = 'Makine ' + (why.length > 1 ? 'önce ' + why[0] + ', sonra ' + why[1] : why[0]) + '. Üç örnek satırın hepsinde böyle. ' +
      (holeIn ? 'Çıkan şekilden geriye gidince giren şekil bulunur.' : 'Soru işaretli satırda da aynı kural uygulanır.');
    q.meta = { mode: 'sekil', rule: ids.join('+'), rows: rows, ans: ans, holeIn: holeIn };
    q.sim = 's' + ids.join('+') + (holeIn ? '<' : '>') + x.shape;
    // çeldiriciler: kural hiç uygulanmamış, yakın kural, kuralın bir adımı eksik, doğru şeklin rengi ya da yönü bozulmuş
    const ds = [];
    const add = (f) => { if (f) ds.push(f); };
    if (holeIn) {
      add(y); add(applyR(ids, y));
      Object.keys(NEAR).forEach((id) => { if (NEAR[id].ok(y)) add(NEAR[id].fwd(y)); });
    } else {
      add(x);
      Object.keys(ALL_R).forEach((id) => { if (ids.indexOf(id) < 0 && ALL_R[id].ok(x)) { const o = ALL_R[id].fwd(x); add(o); if (ids.length > 1) add(applyR([ids[0]], o)); } });
      if (ids.length > 1) { add(applyR([ids[0]], x)); add(applyR([ids[1]], x)); }
    }
    const tweak = (f) => {
      const k = rng.int(0, 2);
      if (k === 0) return setF(f, { color: rng.pick(S.COLOR_IDS.filter((c) => c !== f.color && !S.cbClashes([c, f.color]) && (!f.inner || c !== f.inner.color))) });
      if (k === 1 && TURN_SH.includes(f.shape)) return setF(f, { rot: ((f.rot || 0) + rng.pick([90, 180, 270])) % 360 });
      if (k === 2 && !f.inner && (f.count || 1) < 4) return setF(f, { count: (f.count || 1) + 1 });
      return null;
    };
    const spread = Q.spread(rng, ans, tweak, fk, { pool: ds });
    const opt = (f) => ({ html: S.figSvg(f), key: fk(f) });
    return Q.finish(rng, q, opt(ans), spread.concat(rng.shuffle(ds)).map(opt));
  }

  B.GEN.machine = function (rng, level) {
    const q = {};
    // dördüncü dalga: Orta'da %30, Zor'da %35 şekil makinesi
    if ((level === 2 || level === 3) && rng.chance(level === 2 ? 0.3 : 0.35)) return shapeMachine(rng, level);
    if (level === 4) {
      const id = rng.pick(['sum1', 'sum2', 'prod', 'prod1', 'dsum', 'ddif']), fn = RULES2[id][0];
      let rows;
      for (let t = 0; t < 200; t++) {
        const seen = new Set();
        rows = [];
        while (rows.length < 4) {
          const a = rng.int(2, 5), b = rng.int(1, 4);
          if (seen.has(a + ',' + b) || a === b || fn(a, b) < 0) continue;
          seen.add(a + ',' + b);
          rows.push({ ins: [a, b], out: fn(a, b) });
        }
        // örnek satırlar başka hiçbir kurala uymamalı
        const fits = Object.keys(RULES2).filter((k) => rows.slice(0, 3).every((r) => RULES2[k][0](r.ins[0], r.ins[1]) === r.out));
        if (fits.length === 1) break;
        rows = null;
      }
      if (!rows) throw new Error('makine kuralı ayırt edilemedi');
      q.prompt = 'Makineye iki sayı giriyor, bir sayı çıkıyor. Kuralı bul: soru işaretinin yerine hangi sayı gelmeli?';
      q.stem = machineSvg(rows, 'out');
      q.meta = { rule: id, rows: rows, ans: rows[3].out };
      q.explain = RULES2[id][1] + ' ' + rows[3].ins[0] + ' ve ' + rows[3].ins[1] + ' girince ' + rows[3].out + ' çıkar.';
      return Q.finishNum(rng, q, rows[3].out, { min: 0, prefer: [rows[3].ins[0] + rows[3].ins[1], rows[3].ins[0] * rows[3].ins[1]] });
    }
    // 1. kademe: ekleme, çıkarma, 2 katı. 2. kademe: 2 katı ± 1, 3 katı, 10'dan çıkarma. 3. kademe: 3 katı ± 1, kare, yarı.
    let fn, why, lo, hi;
    const id = level === 1 ? rng.pick(['add', 'sub', 'dbl', 'dbl'])
      : level === 2 ? (rng.chance(0.2) ? 'add' : rng.pick(['dbl1', 'dblm', 'tri', 'ten']))
        : rng.pick(['tri1', 'trim', 'dbl3', 'sq', 'twenty', 'half']);
    if (id === 'add') {
      const k = level === 1 ? rng.int(2, 5) : rng.int(6, 9);
      fn = (n) => n + k; why = 'Makine her sayıya ' + k + ' ekliyor.'; lo = 1; hi = 10;
    } else if (id === 'sub') {
      const k = rng.int(4, 9);
      fn = (n) => n - k; why = 'Makine her sayıdan ' + k + ' çıkarıyor.'; lo = k; hi = k + 9;
    } else {
      fn = RULES1[id][0]; why = RULES1[id][1]; lo = RULES1[id][2]; hi = RULES1[id][3];
    }
    const pool = [];
    for (let n = lo; n <= hi; n++) if (id !== 'half' || n % 2 === 0) pool.push(n);
    const rows = rng.sample(pool, 4).map((n) => ({ ins: [n], out: fn(n) }));
    const holeIn = level > 1 && rng.chance(level === 2 ? 0.4 : 0.5), ans = holeIn ? rows[3].ins[0] : rows[3].out;
    q.prompt = holeIn ? 'Makineye hangi sayı girerse bu sayı çıkar?' : 'Makinenin kuralını bul. Soru işaretinin yerine hangi sayı gelmeli?';
    q.stem = machineSvg(rows, holeIn ? 'in' : 'out');
    q.meta = { rule: id, rows: rows, ans: ans };
    q.explain = why + ' ' + rows[3].ins[0] + ' girince ' + rows[3].out + ' çıkar.';
    return Q.finishNum(rng, q, ans, { min: 0, prefer: [holeIn ? rows[3].out : rows[3].ins[0]] });
  };

  /* ---------- Gölge Bulma ---------- */
  /* Kil nesne seti (js/nesne.js): renkli resim soruda, gölgesi şıklarda aynı çizimin tek renkli hâli. Gölgesi neredeyse aynı olan nesneler
     (ayı-panda, kedi-baykuş, top-portakal) havuzda yok. Sağı solu farklı nesnelerin (OBJ.flip) ters dönmüşü çeldirici olur;
     delikli nesnelerin (OBJ.hole) deliği kapanmış gölgesi de çeldiricidir: iç boşluk gölgede açık kalır. */
  // oyunun tek şekil grubu S.GRUP.shadow (Sinan 2026-12-12: doğa ve hava): iki aile, bitkiler ve gökteki/havadaki şeyler
  const GR = S.GRUP.shadow.nesne;
  const SH_FAMS = { bitki: GR.slice(0, 5), gok: GR.slice(5) };
  const FAMS = Object.keys(SH_FAMS), famOf = (e) => FAMS.find((f) => SH_FAMS[f].indexOf(e) >= 0), OB = S.Obj.OBJ;
  // yerleşimler: 100x100 kutuda nesne merkezleri ve boyları
  const LAYOUTS = {
    1: [[[50, 50, 84]]],
    2: [[[29, 60, 50], [73, 44, 44]], [[30, 40, 46], [71, 62, 50]], [[27, 52, 46], [73, 52, 46]]],
    3: [[[26, 68, 44], [74, 68, 44], [50, 26, 40]], [[24, 30, 38], [74, 32, 42], [50, 72, 46]], [[22, 54, 36], [53, 30, 36], [79, 66, 38]]],
  };
  const partsKey = (parts) => parts.map((p, i) => i + ':' + p.e + ':' + (p.flip ? 1 : 0) + ':' + p.k + ':' + (p.fh ? 1 : 0)).join('|');
  function partsDraw(parts, lay, sil) {
    return parts.map((p, i) => S.Obj.atC(p.e, lay[i][0], lay[i][1], lay[i][2] * p.k, { flip: p.flip, sil: sil, fillHoles: p.fh })).join('');
  }

  /* Parametrik siluetler: aynı nesnenin sayılabilir ayrıntısı (kol, sivri, diş, delik, kat) değişir. */
  const PARAMS = {
    kaktus: {
      name: 'kaktüs', tip: 'kolların sayısına, hangi yanda ve ne yükseklikte olduklarına',
      make(rng) { const n = rng.int(1, 3), arms = []; for (let t = 0; t < 60 && arms.length < n; t++) { const a = { s: rng.pick([-1, 1]), y: rng.int(0, 2) }; if (this.ok(arms.concat([a]))) arms.push(a); } return { arms: arms }; },
      ok(arms) { return arms.every((a, i) => arms.every((b, j) => i === j || a.s !== b.s || Math.abs(a.y - b.y) === 2)); },
      key(p) { return p.arms.map((a) => a.s + '' + a.y).sort().join(','); },
      vary(rng, p) {
        const arms = p.arms.map((a) => Object.assign({}, a)), r = rng.next(), i = rng.int(0, arms.length - 1);
        if (r < 0.35) arms[i].y = rng.pick([0, 1, 2].filter((y) => y !== arms[i].y));
        else if (r < 0.6) arms[i].s = -arms[i].s;
        else if (r < 0.8 && arms.length > 1) arms.splice(i, 1);
        else arms.push({ s: rng.pick([-1, 1]), y: rng.int(0, 2) });
        return this.ok(arms) && arms.length <= 3 ? { arms: arms } : null;
      },
    },
    tac: {
      name: 'taç', tip: 'sivri uçların sayısına',
      make(rng) { return { k: rng.int(3, 6), gem: rng.chance(0.5) }; },
      key(p) { return p.k + (p.gem ? 'g' : ''); },
      vary(rng, p, level) { const r = rng.next(); if (r < 0.7) { const k = p.k + rng.pick(level === 1 ? [-2, 2] : [-1, 1, -2]); return k >= 3 && k <= 7 ? { k: k, gem: p.gem } : null; } return { k: p.k, gem: !p.gem }; },
    },
    disli: {
      name: 'dişli', tip: 'dişlerin sayısına ve ortadaki deliğin biçimine',
      make(rng) { return { k: rng.int(5, 8), hole: rng.pick(['o', 's']) }; },
      key(p) { return p.k + p.hole + (p.fh ? 'f' : ''); },
      vary(rng, p, level) { const r = rng.next(); if (r < 0.55) { const k = p.k + rng.pick(level === 1 ? [-2, 2] : [-1, 1]); return k >= 5 && k <= 9 ? { k: k, hole: p.hole } : null; } return r < 0.8 ? { k: p.k, hole: p.hole === 'o' ? 's' : 'o' } : { k: p.k, hole: p.hole, fh: true }; },
    },
    dugme: {
      name: 'düğme', tip: 'deliklerin sayısına',
      make(rng) { return { n: rng.int(2, 4) }; },
      key(p) { return p.n + (p.fh ? 'f' : ''); },
      vary(rng, p) { return rng.chance(0.7) ? { n: rng.pick([2, 3, 4].filter((n) => n !== p.n)) } : { n: p.n, fh: true }; },
    },
    evler: {
      name: 'evler', tip: 'evlerin yüksekliğine, çatılarına ve sırasına',
      make(rng) { return { hs: [1, 2, 3].map(() => rng.int(1, 3)), roofs: [1, 2, 3].map(() => rng.pick(['t', 'f', 'd'])) }; },
      key(p) { return p.hs.join('') + p.roofs.join(''); },
      vary(rng, p) {
        const hs = p.hs.slice(), roofs = p.roofs.slice(), i = rng.int(0, 2), r = rng.next();
        if (r < 0.4) hs[i] = rng.pick([1, 2, 3].filter((h) => h !== hs[i]));
        else if (r < 0.75) roofs[i] = rng.pick(['t', 'f', 'd'].filter((x) => x !== roofs[i]));
        else { const j = (i + 1) % 3; [hs[i], hs[j]] = [hs[j], hs[i]]; [roofs[i], roofs[j]] = [roofs[j], roofs[i]]; }
        return { hs: hs, roofs: roofs };
      },
    },
  };
  // kademeye göre parametrik türler: Kolay'da farkı büyük olanlar
  // her parametrik tür tek kademede: komşu kademeler aynı gölgeyi sormaz
  // 2026-12-12: gölgenin şekil grubu doğa ve hava, parametrik siluetlerden yalnız kaktüs kaldı
  const PARAM_LV = { 1: ['kaktus'], 2: ['kaktus'], 3: ['kaktus'] };   // yalnız Zor ve Usta çağırır

  function shadowParam(rng, level) {
    const id = rng.pick(PARAM_LV[Math.min(level, 3)]), T = PARAMS[id], p = T.make(rng);
    const draw = (x, sil) => S.Obj.at({ parts: S.Obj.PARAM[id](x) }, 4, 4, 92, { sil: sil, fillHoles: x.fh });
    const mk = (x) => ({ html: S.svg(100, 100, draw(x, true), { cls: 'opt-svg' }), key: id + ':' + T.key(x) });
    const wrong = [], seen = new Set([mk(p).key]);
    for (let t = 0; t < 200 && wrong.length < 8; t++) {
      const x = T.vary(rng, rng.chance(0.3) && wrong.length ? wrong[rng.int(0, wrong.length - 1)].p : p, level);
      if (!x) continue;
      const o = mk(x);
      if (seen.has(o.key)) continue;
      seen.add(o.key); o.p = x; wrong.push(o);
    }
    const q = {
      prompt: 'Bu resmin gölgesi hangisi?',
      stem: S.svg(100, 100, draw(p, false), { maxW: 220 }),
      explain: 'Gölgede renkler görünmez ama dış çizgi ve delikler aynı kalır. ' + T.name.charAt(0).toUpperCase() + T.name.slice(1) + ' resminde ' + T.tip + ' bak.',
      meta: { param: id, p: p, n: 1 },
      sim: 'param:' + id,
    };
    return Q.finish(rng, q, mk(p), wrong.map((o) => ({ html: o.html, key: o.key })));
  }

  B.GEN.shadow = function (rng, level) {
    // Kolay: tek nesne, öbür şıklar başka nesnelerin gölgesi. Orta: iki nesne; biri benzeriyle değişmiş, ters dönmüş, deliği kapanmış ya da yerler değişmiş.
    // Zor: üç nesne; ayrıca boyu küçülmüş gölgeler. Zor'da bir kısmı parametrik siluet (kaktüs).
    // Şekil grubu doğa ve hava (2026-12-12): 11 kil resim, bitki ve gök iki aile.
    if (rng.chance([0, 0, 0, 0.35, 0.4][level])) return shadowParam(rng, level);   // kaktüs yalnız Zor'da: kademeler aynı gölgeyi sormaz
    // Kolay: yarısında iki nesne var ama öbür şıklarda bir nesne başka aileden (kolay ayırt edilir).
    const duo = level === 1 && rng.chance(0.5);
    const n = duo ? 2 : Math.min(level, 3), lay = rng.pick(LAYOUTS[n]);
    // döndürülmüş gölge: En Zor kalkınca Zor'a taşındı (yalnız çeyrek ya da yarım tur)
    const turn = level === 4 ? rng.pick([90, 180, 270]) : level === 3 && rng.chance(0.3) ? rng.pick([90, 180]) : 0;
    const q = { prompt: turn ? 'Bu resmin gölgesi döndürülmüş. Hangisi bu resmin gölgesi?' : 'Bu resmin gölgesi hangisi?' };
    // Orta ve Zor'da nesnelerden biri sağı solu farklı (şimşek, yaprak, ay) ve ters dönmüş çizilir; Kolay'ın çiftlerinde hiçbir nesne
    // ters dönmüş değil: kademeler aynı resmi sormaz. Çok nesneli soruda iki aile (bitki, gök) de bulunur.
    let ids;
    for (let t = 0; ; t++) {
      ids = rng.sample(GR, n);
      if (n === 1 || duo || t > 200) break;
      if (new Set(ids.map(famOf)).size < 2 || !ids.some((e) => OB[e].flip)) continue;
      break;
    }
    const parts = ids.map((e) => ({ e: e, flip: !duo && !!OB[e].flip && rng.chance(0.3), k: 1 }));
    if (n > 1 && !duo && !parts.some((p) => p.flip)) rng.pick(parts.filter((p) => OB[p.e].flip)).flip = true;
    const used = () => parts.map((p) => p.e);
    const kinds = duo ? ['far'] : level === 1 ? ['near', 'near', 'far'] : level === 2 ? ['near', 'flip', 'swap', 'near', 'hole'] : ['flip', 'size', 'near', 'swap', 'size', 'hole'];
    const mk = (ps) => ({
      html: S.svg(100, 100, '<g transform="rotate(' + turn + ' 50 50)">' + partsDraw(ps, lay, true) + '</g>', { cls: 'opt-svg' }),
      key: partsKey(ps),
    });
    const mutate = (from) => {
      const x = from.map((p) => Object.assign({}, p)), i = rng.int(0, n - 1), fam = famOf(x[i].e);
      let kind = rng.pick(kinds);
      if (kind === 'flip' && !OB[x[i].e].flip) kind = 'near';
      if (kind === 'hole' && !OB[x[i].e].hole) kind = 'near';
      if (kind === 'swap' && n < 2) kind = 'near';
      const taken = used().concat(x.map((p) => p.e));
      if (kind === 'near') { x[i].e = rng.pick(SH_FAMS[fam].filter((e) => taken.indexOf(e) < 0)); x[i].flip = x[i].flip && !!OB[x[i].e].flip; x[i].fh = false; }
      else if (kind === 'far') { x[i].e = rng.pick(SH_FAMS[rng.pick(FAMS.filter((f) => f !== fam))].filter((e) => taken.indexOf(e) < 0)); x[i].flip = false; }
      else if (kind === 'flip') x[i].flip = !x[i].flip;
      else if (kind === 'hole') x[i].fh = !x[i].fh;
      else if (kind === 'swap') {
        const j = (i + 1) % n, a = x[i];
        x[i] = Object.assign({}, x[j], { k: a.k }); x[j] = Object.assign({}, a, { k: x[j].k });
      } else x[i].k = x[i].k === 1 ? 0.62 : 1;
      return x;
    };
    const wrong = Q.spread(rng, parts, mutate, partsKey).map(mk);
    for (let t = 0; t < 12; t++) wrong.push(mk(mutate(parts)));
    q.stem = S.svg(100, 100, partsDraw(parts, lay, false), { maxW: 220 });
    q.explain = 'Gölgede renkler görünmez ama dış çizgi ve delikler aynı kalır.' + (turn ? ' Gölge döndürülmüş olsa da nesnelerin birbirine göre yeri değişmez.' : '') +
      (n === 1 ? ' Kulak, kuyruk, sap gibi çıkıntılara bak; diğer gölgeler başka nesnelere ait.' : ' Diğer şıklarda bir nesne başka, ters dönmüş, deliği kapanmış, yeri değişmiş ya da boyu küçük.');
    q.meta = { parts: parts.map((p) => Object.assign({}, p)), n: n };
    return Q.finish(rng, q, mk(parts), wrong);
  };

  /* ---------- Terazi ---------- */
  /* L, R: şekil dizileri ya da '?'; tilt: -1 sol ağır, 1 sağ ağır, 0 dengede */
  function scaleDraw(L, R, tilt, x0, y0) {
    const T = S.STIL, cx = x0 + 100, cy = y0 + 32, a = tilt * 11 * Math.PI / 180, dx = 66 * Math.cos(a), dy = 66 * Math.sin(a);
    const ends = [[cx - dx, cy - dy], [cx + dx, cy + dy]];
    let o = '<path d="M' + (cx - 36) + ' ' + (y0 + 142) + 'h72l-12 -13h-48z" fill="' + T.boardLine + '" stroke="' + INK + '" stroke-width="' + T.W.line + '" stroke-linejoin="round"/>' +
      '<path d="M' + cx + ' ' + cy + 'V' + (y0 + 129) + '" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M' + r1(ends[0][0]) + ' ' + r1(ends[0][1]) + 'L' + r1(ends[1][0]) + ' ' + r1(ends[1][1]) + '" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="' + S.COLORS.yellow.fill + '" stroke="' + INK + '" stroke-width="' + T.W.line + '"/>';
    ends.forEach((e, i) => {
      const py = e[1] + 54, ex = r1(e[0]), ey = r1(e[1]), load = i ? R : L;
      o += '<path d="M' + ex + ' ' + ey + 'L' + r1(e[0] - 30) + ' ' + r1(py) + 'M' + ex + ' ' + ey + 'L' + r1(e[0] + 30) + ' ' + r1(py) + '" stroke="' + INK + '" stroke-width="' + T.W.thin + '" fill="none"/>' +
        '<path d="M' + r1(e[0] - 34) + ' ' + r1(py) + 'h68a34 12 0 0 1 -68 0z" fill="' + T.tile + '" stroke="' + INK + '" stroke-width="' + T.W.line + '" stroke-linejoin="round"/>';
      if (load === '?') o += S.mark(e[0], py - 17, '?', 34);
      else {
        const m = load.length, s = m === 1 ? 40 : m === 2 ? 30 : 23, w = m * s;
        load.forEach((f, j) => { o += S.figAt(f, e[0] - w / 2 + j * s, py - s + 2, s); });
      }
    });
    return o;
  }
  /* o.no: terazilerin sol üstüne sıra numarası (açıklama "1. terazi" diye anlatırken) */
  function scalesSvg(list, o) {
    const cols = 2, rows = Math.ceil(list.length / cols), W = cols * 210, H = rows * 156;
    const lastRow = list.length - (rows - 1) * cols;
    return S.svg(W, H, list.map((sc, i) => {
      const r = Math.floor(i / cols), shift = r === rows - 1 ? (cols - lastRow) * 105 : 0, x = 5 + (i % cols) * 210 + shift, y = r * 156 + 4;
      return scaleDraw(sc[0], sc[1], sc[2], x, y) + (o && o.no ? S.badge(x + 16, y + 132, i + 1, 13) : '');
    }).join(''), { maxW: W });
  }

  /* Usta (2026-12-10): eğik terazilerle sıralama, ortak şekil ve grup çıkarımıyla. Dört şekil, üç terazi; her terazi bir yana
     eğik ya da dengede. Teraziler üç çeşit: tek tek (X ile Y), ortak şekilli (iki kefede de aynı Z var: Z'yi yok say, X ile Y
     karşılaştırılır) ve grup (tek X, Y ile Z'nin toplamından ağır: X ikisinden de ağır). "En ağır / en hafif hangisi?"
     Cevap ancak üç terazinin üçü birlikte kullanılınca çıkar (herhangi ikisi yetmez) ve en az bir terazi ortak ya da grup.
     Zor'daki aileler (yan yana tek şekilli eğik zincir, dengede zincir/toplam) bundan ayrı. Sayı yok, hesap yok. */
  function balanceUsta(rng) {
    const opt = (f) => ({ html: S.figSvg(f), key: S.key(f) });
    for (let t = 0; t < 600; t++) {
      const sh = S.pickShapes(rng, POOL, 4), co = rng.sample(COL, 4), F = sh.map((s, i) => ({ shape: s, color: co[i] }));
      const w = [0, 1, 2, 3].map(() => rng.int(1, 6));
      const sc = [];
      for (let k = 0; k < 3; k++) {
        const ids = rng.shuffle([0, 1, 2, 3]), tur = rng.pick(['tek', 'ortak', 'ortak', 'grup', 'grup']);
        const x = ids[0], y = ids[1], z = ids[2];
        if (tur === 'grup') {
          if (w[x] <= w[y] + w[z]) { k--; continue; }   // grup terazisi yalnız tek şekil ağır bastığında bilgi verir
          sc.push({ tur: tur, L: [x], R: [y, z], tilt: -1, facts: [[x, y, 1], [x, z, 1]] });
        } else {
          const d = Math.sign(w[x] - w[y]), L = tur === 'ortak' ? [z, x] : [x], R = tur === 'ortak' ? [z, y] : [y];
          sc.push({ tur: tur, L: L, R: R, tilt: -d, z: z, facts: [d >= 0 ? [x, y, d] : [y, x, 1]] });
        }
      }
      // kefeler rastgele yer değiştirir (ağır kefe hep solda olmasın)
      sc.forEach((s) => { if (rng.chance(0.5)) { const a = s.L; s.L = s.R; s.R = a; s.tilt = -s.tilt; } });
      if (!sc.some((s) => s.tur !== 'tek')) continue;
      const ask = rng.pick(['agir', 'hafif']);
      const solve = (list) => {
        // eşitlikleri birleştir, sonra "ağır" ilişkisinin geçişli kapanışı
        const rep = [0, 1, 2, 3];
        const find = (i) => (rep[i] === i ? i : (rep[i] = find(rep[i])));
        list.forEach((s) => s.facts.forEach((f) => { if (!f[2]) rep[find(f[0])] = find(f[1]); }));
        const gt = [0, 1, 2, 3].map(() => [false, false, false, false]);
        list.forEach((s) => s.facts.forEach((f) => { if (f[2]) gt[find(f[0])][find(f[1])] = true; }));
        for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (gt[i][k] && gt[k][j]) gt[i][j] = true;
        const ok = [0, 1, 2, 3].filter((i) => [0, 1, 2, 3].every((j) => j === i || (ask === 'agir' ? gt[find(i)][find(j)] : gt[find(j)][find(i)])));
        return ok.length === 1 ? ok[0] : -1;
      };
      const ans = solve(sc);
      if (ans < 0) continue;
      if ([0, 1, 2].some((k) => solve(sc.filter((_, i) => i !== k)) >= 0)) continue;   // üç terazi de gerekli
      // geçişlilik: cevabın en az bir şekille karşılaştırması hiçbir terazide doğrudan yok, zincirle çıkıyor
      const yon = (f) => (ask === 'agir' ? [f[0], f[1]] : [f[1], f[0]]);   // [u, v]: u, v'den (ağır | hafif)
      const kenar = [];
      sc.forEach((s, k) => s.facts.forEach((f) => { const e = yon(f); kenar.push({ u: e[0], v: e[1], eq: !f[2], k: k }); if (!f[2]) kenar.push({ u: e[1], v: e[0], eq: true, k: k }); }));
      const dolayli = [0, 1, 2, 3].filter((j) => j !== ans && !kenar.some((e) => e.u === ans && e.v === j && !e.eq));
      if (!dolayli.length) continue;
      const q = {};
      const nm = (i) => S.name(F[i]), Ab = (i) => S.COLORS[F[i].color].name + ' ' + S.SHAPES[F[i].shape].abl;
      const cumle = sc.map((s, k) => {
        const f = s.facts[0], bas = (k + 1) + '. terazi: ';
        if (s.tur === 'grup') return bas + 'tek ' + nm(f[0]) + ', ' + nm(s.facts[0][1]) + ' ile ' + nm(s.facts[1][1]) + ' birlikteyken bile ağır basıyor; demek ki ' + nm(f[0]) + ' ikisinden de ağır.';
        const ilk = s.tur === 'ortak' ? 'iki kefede de ' + nm(s.z) + ' var, onu yok say; ' : '';
        return bas + ilk + (f[2] ? nm(f[0]) + ' ' + Ab(f[1]) + ' ağır.' : nm(f[0]) + ' ile ' + nm(f[1]) + ' aynı ağırlıkta.');
      });
      q.prompt = ask === 'agir' ? 'Üç teraziye birlikte bak. En ağır şekil hangisi?' : 'Üç teraziye birlikte bak. En hafif şekil hangisi?';
      q.stem = scalesSvg(sc.map((s) => [s.L.map((i) => F[i]), s.R.map((i) => F[i]), s.tilt]), { no: true });
      const sif = ask === 'agir' ? 'ağır' : 'hafif';
      // dolaylı karşılaştırmaların yolu (en kısa zincir): "A, B'den ağır; B ile C aynı ağırlıkta; öyleyse A, C'den de ağır"
      const yol = (j) => {
        const onc = { [ans]: null }, kuyruk = [ans];
        while (kuyruk.length) { const u = kuyruk.shift(); kenar.forEach((e) => { if (e.u === u && !(e.v in onc)) { onc[e.v] = e; kuyruk.push(e.v); } }); }
        const zin = [];
        for (let v = j; onc[v]; v = onc[v].u) zin.unshift(onc[v]);
        const da = /an$/.test(Ab(j)) ? ' da ' : ' de ';
        return cap(zin.map((e) => (e.eq ? nm(e.u) + ' ile ' + nm(e.v) + ' aynı ağırlıkta' : nm(e.u) + ' ' + Ab(e.v) + ' ' + sif)).join('; ') + '; öyleyse ' + nm(ans) + ' ' + Ab(j) + da + sif + '.');
      };
      q.explain = cumle.join(' ') + ' Şimdi birleştir: ' + dolayli.map(yol).join(' ') + ' Böylece ' + nm(ans) + ' öbür üç şekilden ' + sif + ': en ' + sif + ' o.';
      q.meta = { kind: 'ortakSira', ask: ask, answer: ans, figs: F, scales: sc.map((s) => ({ tur: s.tur, L: s.L, R: s.R, tilt: s.tilt })) };
      q.sim = 'ortakSira:' + sc.map((s) => s.tur).sort().join('');
      return Q.finish(rng, q, opt(F[ans]), rng.shuffle(F.filter((_, i) => i !== ans)).map(opt));
    }
    throw new Error('terazi sıralaması üretilemedi');
  }

  /* Terazinin kendi takımı (kaplar, 10 şekil; yalnız Terazi ve onun Usta kademesi kullanır). Şekil ve renk birlikte değişir:
     iki nesne hiçbir zaman yalnız renkle ayrılmaz; şişe-vazo, kavanoz-fıçı birlikte gelmez (en çok 6 şekil gerekir). */
  const POOL = S.SET.kaplar;
  B.GEN.balance = function (rng, level) {
    const opt = (f) => ({ html: S.figSvg(f), key: S.key(f) });
    const abl = (f) => S.COLORS[f.color].name + ' ' + S.SHAPES[f.shape].abl;
    const q = {};
    if (level === 4) return balanceUsta(rng);

    if (level === 3 && rng.chance(0.35)) {
      // dengede duran teraziler: bir şekil diğerinden kaç tane eder? (En Zor kalkınca Zor'a taşındı)
      const sh = S.pickShapes(rng, POOL, 3), co = rng.sample(COL, 3);
      const A = { shape: sh[0], color: co[0] }, Bf = { shape: sh[1], color: co[1] }, C = { shape: sh[2], color: co[2] };
      const rep = (f, k) => Array.from({ length: k }, () => f), kind = rng.pick(['chain', 'chain', 'sum']);
      let list, ans, why;
      if (kind === 'chain') {
        const k = rng.pick([2, 3]), m = rng.pick([2, 3]);
        list = [[[A], rep(Bf, k), 0], [[Bf], rep(C, m), 0], [[A], '?', 0]];
        ans = k * m;
        why = 'Bir ' + S.name(A) + ' ' + k + ' ' + S.name(Bf) + ' eder. Her ' + S.name(Bf) + ' de ' + m + ' ' + S.name(C) + ' eder. ' + k + ' tane ' + m + ' = ' + ans + '.';
        q.meta = { kind: kind, k: k, m: m, ans: ans };
      } else {
        const m = rng.pick([2, 3]);
        list = [[[A], [Bf, C], 0], [[Bf], rep(C, m), 0], [[A], '?', 0]];
        ans = m + 1;
        why = 'Bir ' + S.name(A) + ', bir ' + S.name(Bf) + ' ile bir ' + S.name(C) + ' kadar ağır. ' + cap(S.name(Bf)) + ' yerine ' + m + ' ' + S.name(C) + ' koyarsak toplam ' + m + ' + 1 = ' + ans + ' eder.';
        q.meta = { kind: kind, m: m, ans: ans };
      }
      q.meta.balanced = true;
      // üçüncü dalga: şekil grubu şıkları (%40, zincirde). "Hangi grup tek bir A'yı dengeler?" Doğru grup karışık (B ve C);
      // çeldiricilerin bir kısmı aynı sayıda şekilden oluşur, şekil saymak yetmez.
      if (kind === 'chain' && rng.chance(0.4)) {
        const k = q.meta.k, m = q.meta.m, wA = k * m, w = (g) => g[0] * m + g[1];
        const goods = [];
        for (let b = 1; b < k; b++) { const c = (k - b) * m; if (b + c <= 5) goods.push([b, c]); }
        if (goods.length) {
          const good = rng.pick(goods), n0 = good[0] + good[1], bad = [];
          for (let b = 0; b <= 4; b++) for (let c = 0; c <= 5; c++) if (b + c >= 2 && b + c <= 5 && w([b, c]) !== wA && !(b === k && c === 0)) bad.push([b, c]);
          const same = rng.shuffle(bad.filter((g) => g[0] + g[1] === n0)), near = rng.shuffle(bad.filter((g) => g[0] + g[1] !== n0 && Math.abs(w(g) - wA) <= m));
          const gOpt = (g) => {
            const items = Array(g[0]).fill(Bf).concat(Array(g[1]).fill(C)), per = items.length <= 2 ? 2 : 3, sz = items.length <= 2 ? 40 : 28;
            const rows = Math.ceil(items.length / per);
            return { html: S.svg(100, 100, items.map((f, i) => { const r = Math.floor(i / per), inRow = Math.min(per, items.length - r * per), c = i - r * per;
              return S.figAt(f, 50 - inRow * sz / 2 + c * sz, 50 - rows * sz / 2 + r * sz, sz); }).join(''), { cls: 'opt-svg' }), key: 'g' + g[0] + '|' + g[1] };
          };
          const gl = [[[A], rep(Bf, k), 0], [[Bf], rep(C, m), 0]];
          q.prompt = 'İki terazi de dengede. Hangi şekil grubu tek bir ' + S.name(A) + ' kadar ağırdır?';
          q.stem = scalesSvg(gl);
          q.explain = 'Bir ' + S.name(A) + ' ' + k + ' ' + S.name(Bf) + ' eder; her ' + S.name(Bf) + ' de ' + m + ' ' + S.name(C) + '. Doğru grupta ' + good[0] + ' ' + S.name(Bf) + ' ve ' +
            good[1] + ' ' + S.name(C) + ' var: ' + good[0] + ' × ' + m + ' + ' + good[1] + ' = ' + wA + ' ' + S.name(C) + ' eder.';
          q.meta.groups = true; q.meta.good = good;
          return Q.finish(rng, q, gOpt(good), same.slice(0, 2).concat(near, same.slice(2), rng.shuffle(bad)).map(gOpt));
        }
      }
      q.prompt = 'İlk iki terazi dengede. Üçüncü teraziyi dengelemek için soru işaretli kefeye kaç tane ' + S.name(C) + ' konmalı?';
      q.stem = scalesSvg(list);
      q.explain = why;
      return Q.finishNum(rng, q, ans, { min: 1, prefer: [ans - 1, ans + 1, ans + 2] });
    }

    const n = level === 1 ? 4 : level === 2 ? rng.pick([4, 5]) : 6;
    const shapes = S.pickShapes(rng, POOL, n), cols = rng.sample(COL, n);
    const figs = shapes.map((s, i) => ({ shape: s, color: cols[i] }));      // 0 en ağır
    const pairs = rng.shuffle(Array.from({ length: n - 1 }, (_, i) => (rng.chance(0.5) ? [i, i + 1] : [i + 1, i])));
    q.stem = scalesSvg(pairs.map((p) => [[figs[p[0]]], [figs[p[1]]], p[0] < p[1] ? -1 : 1]));
    q.explain = 'Aşağı inen kefedeki şekil daha ağırdır. En ağırdan en hafife sıra: ' + figs.map((f) => S.name(f)).join(', ') + '.';
    const ask = rng.pick([null, ['end'], ['rank', 'rank', 'end'], ['rank', 'count', 'count']][level]);
    q.meta = { kind: 'chain', n: n, pairs: pairs, ask: ask };
    if (ask === 'count') {
      const r = rng.int(0, n - 1), heavier = rng.chance(0.5), ans = heavier ? r : n - 1 - r;
      q.prompt = cap(abl(figs[r])) + (heavier ? ' ağır' : ' hafif') + ' kaç şekil var?';
      q.meta.answer = ans;
      // sıra tek başına sayıyı söylemez: hangi şekillerin sayıldığını da yaz
      const kim = (heavier ? figs.slice(0, r) : figs.slice(r + 1)).map((f) => S.name(f));
      q.explain += ' ' + cap(abl(figs[r])) + (heavier ? ' ağır ' : ' hafif ') + (ans === 0 ? 'şekil yok; ' + (heavier ? 'en ağır' : 'en hafif') + ' şekil o. Cevap 0.'
        : ans + ' şekil var: ' + (kim.length > 1 ? kim.slice(0, -1).join(', ') + ' ve ' + kim[kim.length - 1] : kim[0]) + '.');
      return Q.finishNum(rng, q, ans, { min: 0, max: n - 1 });
    }
    const idx = ask === 'end' ? (rng.chance(0.5) ? 0 : n - 1) : rng.int(1, n - 2);
    q.prompt = ask === 'end' ? (idx === 0 ? 'Terazilere göre en ağır şekil hangisi?' : 'Terazilere göre en hafif şekil hangisi?')
      : 'Şekiller en ağırdan en hafife doğru sıralanırsa ' + (idx + 1) + '. sırada hangisi olur?';
    q.meta.answer = idx;
    return Q.finish(rng, q, opt(figs[idx]), rng.shuffle(figs.filter((_, i) => i !== idx)).map(opt));
  };
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  B.ExtraUtil = { RULES1: RULES1, RULES2: RULES2 };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
