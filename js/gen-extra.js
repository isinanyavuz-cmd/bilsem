/* Sayı makinesi, gölge bulma, terazi */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q;
  const COL = S.COLOR_IDS, r1 = S.r1, INK = S.INK;

  /* ---------- Sayı Makinesi ---------- */
  // rows: [{ ins: [sayılar], out: sayı }]; son satırda hole: 'in' | 'out'
  function machineSvg(rows, hole) {
    const k = rows[0].ins.length, th = 58, gap = 10, tw = k === 2 ? 62 : 86, pad = 8, top = 28, aw = 40, mw = 92;
    const inW = k * tw + (k - 1) * 8, mx = pad + inW + aw, W = mx + mw + aw + 86 + pad, H = top + rows.length * th + (rows.length - 1) * gap + pad;
    const arrow = (x, y) => S.arrow(x, y, x + 20, y);
    // makine: mor kil gövde, içinde dönen dişliler
    let inner = S.label(pad + inW / 2, 12, 'giren', 16) + S.label(mx + mw / 2, 12, 'makine', 16) + S.label(W - pad - 43, 12, 'çıkan', 16) +
      S.block(mx, top - 4, mw, H - top - pad + 2, 'purple', { rx: 22, lip: 6, sw: S.STIL.W.line });
    const my = (top + H - pad) / 2, P = S.COLORS.purple;
    [[-16, -26, 20], [16, 6, 15], [-14, 34, 11]].forEach((g) => {
      const gx = mx + mw / 2 + g[0], gy = my + g[1];
      inner += '<circle cx="' + gx + '" cy="' + gy + '" r="' + g[2] + '" fill="none" stroke="' + P.tint + '" stroke-width="7" stroke-dasharray="7 5"/>' +
        '<circle cx="' + gx + '" cy="' + gy + '" r="' + (g[2] - 2) + '" fill="' + P.tint + '"/><circle cx="' + gx + '" cy="' + gy + '" r="' + r1(g[2] * 0.36) + '" fill="' + P.edge + '"/>';
    });
    rows.forEach((row, i) => {
      const y = top + i * (th + gap), last = i === rows.length - 1, xr = W - pad - 86;
      row.ins.forEach((v, j) => {
        const x = pad + j * (tw + 8);
        inner += last && hole === 'in' ? S.qtile(x, y, th, { w: tw }) : S.tile(x, y, th, { w: tw }) + S.text(x + tw / 2, y + th / 2, v, 32);
      });
      inner += arrow(pad + inW + 9, y + th / 2) + arrow(mx + mw + 9, y + th / 2) +
        (last && hole === 'out' ? S.qtile(xr, y, th, { w: 86 }) : S.tile(xr, y, th, { w: 86 }) + S.text(xr + 43, y + th / 2, row.out, 32));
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

  B.GEN.machine = function (rng, level) {
    const q = {};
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
  /* Günlük ve doğa nesneleri (2026-12-05, Sinan: "kedi, köpek gibi nesnelerle"). Gölge, aynı resmin css ile karartılmış hâlidir
     (.golge), bu yüzden cihazın emoji çizimi ne olursa olsun gölge resimle birebir örtüşür.
     Gölgesi neredeyse aynı olan çiftler (tek/çift hörgüçlü deve, at/zebra, lale/gül) listede birlikte durmaz.
     flip: yandan çizilen, sağı solu farklı nesneler; yalnız bunların ters dönmüşü çeldirici olur. */
  const OBJ = {
    hayvan: { flip: true, list: ['🐈', '🐕', '🐇', '🐄', '🐖', '🐑', '🐎', '🐘', '🐫', '🐐', '🐅', '🐁', '🐒', '🦒', '🦏', '🦌'] },
    kanatli: { flip: true, list: ['🐓', '🦆', '🐦', '🐢', '🐟', '🐬', '🐌', '🐊', '🦅', '🦢', '🦜', '🐋', '🦈', '🦎'] },
    doga: { flip: false, list: ['🌳', '🌲', '🌴', '🌵', '🌷', '🌻', '🍄', '🍎', '🍐', '🍓', '🍌', '🥕', '🍇', '🍒', '🌽', '🍁'] },
    esya: { flip: false, list: ['🏠', '🔑', '☕', '🎈', '🚀', '🎸', '🔔', '⛵', '🚲', '🚗', '🚌', '🚂', '👟', '🎩', '👑', '🧸'] },
  };
  const FAMS = Object.keys(OBJ), famOf = (e) => FAMS.find((f) => OBJ[f].list.indexOf(e) >= 0);
  // yerleşimler: 100x100 kutuda nesne merkezleri ve boyları
  const LAYOUTS = {
    1: [[[50, 50, 78]]],
    2: [[[29, 60, 50], [73, 44, 44]], [[30, 40, 46], [71, 62, 50]], [[27, 52, 46], [73, 52, 46]]],
    3: [[[26, 68, 44], [74, 68, 44], [50, 26, 40]], [[24, 30, 38], [74, 32, 42], [50, 72, 46]], [[22, 54, 36], [53, 30, 36], [79, 66, 38]]],
  };
  const partsKey = (parts) => parts.map((p, i) => i + ':' + p.e + ':' + (p.flip ? 1 : 0) + ':' + p.k).join('|');
  function partsDraw(parts, lay) {
    return parts.map((p, i) => {
      const s = lay[i][2] * p.k, t = S.emoji(p.flip ? -lay[i][0] : lay[i][0], lay[i][1], p.e, s * 0.86);
      return p.flip ? '<g transform="scale(-1 1)">' + t + '</g>' : t;
    }).join('');
  }

  B.GEN.shadow = function (rng, level) {
    // Kolay: tek nesne, öbür şıklar başka nesnelerin gölgesi. Orta: iki nesne; biri benzeriyle değişmiş, ters dönmüş ya da yerler değişmiş.
    // Zor: üç nesne; ayrıca boyu küçülmüş gölgeler.
    const n = Math.min(level, 3), lay = rng.pick(LAYOUTS[n]);
    // döndürülmüş gölge: En Zor kalkınca Zor'a taşındı (yalnız çeyrek ya da yarım tur)
    const turn = level === 4 ? rng.pick([90, 180, 270]) : level === 3 && rng.chance(0.3) ? rng.pick([90, 180]) : 0;
    const q = { prompt: turn ? 'Bu resmin gölgesi döndürülmüş. Hangisi bu resmin gölgesi?' : 'Bu resmin gölgesi hangisi?' };
    const fams = (n === 1 ? [] : rng.shuffle(FAMS.filter((f) => OBJ[f].flip)).slice(0, 1)).concat(rng.shuffle(FAMS)).filter((f, i, a) => a.indexOf(f) === i).slice(0, n);
    const parts = rng.shuffle(fams).map((f) => ({ e: rng.pick(OBJ[f].list), flip: OBJ[f].flip && rng.chance(0.3), k: 1 }));
    const used = () => parts.map((p) => p.e);
    const kinds = level === 1 ? ['near', 'near', 'far'] : level === 2 ? ['near', 'flip', 'swap', 'near'] : ['flip', 'size', 'near', 'swap', 'size'];
    const mk = (ps) => ({
      html: S.svg(100, 100, '<g transform="rotate(' + turn + ' 50 50)">' + partsDraw(ps, lay) + '</g>', { cls: 'opt-svg golge' }),
      key: partsKey(ps),
    });
    const mutate = (from) => {
      const x = from.map((p) => Object.assign({}, p)), i = rng.int(0, n - 1), fam = famOf(x[i].e);
      let kind = rng.pick(kinds);
      if (kind === 'flip' && !OBJ[fam].flip) kind = 'near';
      if (kind === 'swap' && n < 2) kind = 'near';
      const taken = used().concat(x.map((p) => p.e));
      if (kind === 'near') x[i].e = rng.pick(OBJ[fam].list.filter((e) => taken.indexOf(e) < 0));
      else if (kind === 'far') x[i].e = rng.pick(OBJ[rng.pick(FAMS.filter((f) => f !== fam))].list.filter((e) => taken.indexOf(e) < 0));
      else if (kind === 'flip') x[i].flip = !x[i].flip;
      else if (kind === 'swap') {
        const j = (i + 1) % n, a = x[i].e, af = x[i].flip;
        x[i].e = x[j].e; x[i].flip = x[j].flip; x[j].e = a; x[j].flip = af;
      } else x[i].k = x[i].k === 1 ? 0.62 : 1;
      return x;
    };
    const wrong = Q.spread(rng, parts, mutate, partsKey).map(mk);
    for (let t = 0; t < 12; t++) wrong.push(mk(mutate(parts)));
    q.stem = S.svg(100, 100, partsDraw(parts, lay), { maxW: 220 });
    q.explain = 'Gölgede renkler görünmez ama dış çizgi aynı kalır.' + (turn ? ' Gölge döndürülmüş olsa da nesnelerin birbirine göre yeri değişmez.' : '') +
      (n === 1 ? ' Kulak, kuyruk, sap gibi çıkıntılara bak; diğer gölgeler başka nesnelere ait.' : ' Diğer şıklarda bir nesne başka, ters dönmüş, yeri değişmiş ya da boyu küçük.');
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
  function scalesSvg(list) {
    const cols = 2, rows = Math.ceil(list.length / cols), W = cols * 210, H = rows * 156;
    const lastRow = list.length - (rows - 1) * cols;
    return S.svg(W, H, list.map((sc, i) => {
      const r = Math.floor(i / cols), shift = r === rows - 1 ? (cols - lastRow) * 105 : 0;
      return scaleDraw(sc[0], sc[1], sc[2], 5 + (i % cols) * 210 + shift, r * 156 + 4);
    }).join(''), { maxW: W });
  }

  /* şekil ve renk birlikte değişir: iki nesne hiçbir zaman yalnız renkle ayrılmaz; beşgen-altıgen, damla-kalp birlikte gelmez */
  const POOL = ['circle', 'square', 'triangle', 'star', 'heart', 'hexagon', 'diamond', 'pentagon', 'plus', 'moon', 'drop'];
  B.GEN.balance = function (rng, level) {
    const opt = (f) => ({ html: S.figSvg(f), key: S.key(f) });
    const abl = (f) => S.COLORS[f.color].name + ' ' + S.SHAPES[f.shape].abl;
    const q = {};

    if (level === 4 || level === 3 && rng.chance(0.35)) {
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
