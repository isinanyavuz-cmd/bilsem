/* Dikkat ve hafıza: aynısını bul, şekil sayma, görsel hafıza */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q, G = S.Grid;
  const COL = S.COLOR_IDS, r1 = S.r1;

  /* ---------- Aynısını Bul ---------- */
  function randCells(rng, n, k, colors) {
    const m = Array.from({ length: n }, () => Array(n).fill(0)), all = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) all.push([r, c]);
    rng.sample(all, k).forEach((p) => { m[p[0]][p[1]] = rng.int(1, colors); });
    return m;
  }
  function figRow(figs, s, cls) {
    const gap = 6, W = figs.length * (s + gap) - gap + 8;
    const inner = figs.map((f, i) => S.tile(4 + i * (s + gap), 4, s) + S.figAt(f, 4 + i * (s + gap) + 3, 7, s - 6)).join('');
    return S.svg(W, s + 8, inner, cls ? { cls: cls } : { maxW: W });
  }

  /* Usta (2026-12-10): iki parçadan birleştir, sonra karşılaştır. 6×6 kareli şekil (Zor'la aynı boy) ikiye kesilmiş;
     parçalar yan yana, rastgele sırada durur. Turuncu kesik çizgi birleşen kenarı gösterir: dikey kesimde parçalar
     sağ-sol, yatay kesimde üst-alt birleşir (yatayda yan yana duran parçayı kafada alta koymak gerekir). Döndürme ve ayna yok.
     Çeldiriciler: parçaları ters sırada birleştiren şekil (ve onun bir karesi farklı hâli), bir karesi farklı şekiller.
     Eskiden 4. kademe yalnız 7×7 ızgaraydı; dizi dalı da hep hata verip yeniden denemeyle gizleniyordu (aşağıda). */
  function sameParca(rng) {
    const n = 6, colors = 3, h = n / 2, pal = S.pickColors(rng, 4), split = rng.pick(['dikey', 'yatay']);
    let m;
    for (let t = 0; ; t++) {
      if (t > 200) throw new Error('parçalı şekil üretilemedi');
      m = randCells(rng, n, rng.int(14, 16), colors);
      // iki parçada da en az 5 kare olsun; ters sıra doğru şekilden en az 4 karede ayrılsın
      const a = cut(m, split, 0), b = cut(m, split, 1), cnt = (p) => p.reduce((s, r) => s + r.filter(Boolean).length, 0);
      const ters = join(b, a, split);
      let fark = 0;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (ters[r][c] !== m[r][c]) fark++;
      if (cnt(a) >= 5 && cnt(b) >= 5 && fark >= 4) break;
    }
    const P = [cut(m, split, 0), cut(m, split, 1)], ters = join(P[1], P[0], split), once = rng.chance(0.5) ? 1 : 0;   // once: hangi parça solda durur
    const mk = (g) => ({ html: S.gridSvg(g, pal), key: G.key(g) });
    const nud = (g) => G.nudge(rng, g, colors, ['move', 'recolor', 'move']);
    const tersAile = new Set([G.key(ters)]), tersler = [ters];
    for (let i = 0; i < 4; i++) { const x = nud(ters); tersler.push(x); tersAile.add(G.key(x)); }
    const wrong = [ters, tersler[1]].concat(Q.spread(rng, m, nud, G.key), tersler.slice(2));
    for (let i = 0; i < 6; i++) wrong.push(nud(m));
    // çizim: iki parça yan yana; birleşen kenar turuncu kesik çizgi
    const cw = split === 'dikey' ? 26 : 22, pw = (split === 'dikey' ? h : n) * cw, gap = 44, y0 = 6;
    const ph = (split === 'dikey' ? n : h) * cw, W = 2 * pw + gap + 12;
    let inner = '';
    [once, 1 - once].forEach((pi, slot) => {
      const x = 6 + slot * (pw + gap), g = G.geom(split === 'dikey' ? h : n, pw), H = (split === 'dikey' ? n : h) * g.c + 2 * g.pad;
      inner += G.draw(P[pi], pal, x, y0, pw);
      const e = split === 'dikey' ? (pi === 0 ? 'M' + r1(x + pw + 5) + ' ' + (y0 - 2) + 'V' + r1(y0 + H + 2) : 'M' + r1(x - 5) + ' ' + (y0 - 2) + 'V' + r1(y0 + H + 2))
        : (pi === 0 ? 'M' + r1(x - 2) + ' ' + r1(y0 + H + 5) + 'H' + r1(x + pw + 2) : 'M' + r1(x - 2) + ' ' + (y0 - 5) + 'H' + r1(x + pw + 2));
      inner += S.dash(e, { w: S.STIL.W.bold, dash: '10 7' });
    });
    inner += S.label(6 + pw + gap / 2, y0 + ph / 2, '+', 34);
    const q = { prompt: 'İki parça turuncu kesik çizgili kenarlarından birleşiyor. Birleşince hangi şekil olur?' };
    q.stem = S.svg(W, ph + 2 * y0 + 6, inner, { maxW: split === 'yatay' ? 460 : 340 });   // yatay parçalar basık: tablette daha geniş
    const yer = split === 'dikey' ? ['sola', 'sağa'] : ['üste', 'alta'], ad = once === 0 ? ['soldaki', 'sağdaki'] : ['sağdaki', 'soldaki'];
    q.explain = 'Önce parçaları kafanda birleştir: kesik çizgisi ' + (split === 'dikey' ? 'sağında' : 'altında') + ' olan ' + ad[0] + ' parça ' + yer[0] + ', öbürü ' + yer[1] + ' gelir' +
      (split === 'yatay' ? ' (yan yana duran parçalar üst üste konur)' : '') + '. Sonra birleşen şekli şıklarla satır satır karşılaştır. Parçaları ters sırada birleştiren ya da bir karesi farklı olan şıklar yanlış.';
    q.meta = { kind: 'parca', split: split, once: once, pieces: P, full: m };
    q.sim = 'parca:' + split + ':' + G.key(m);
    return Q.finish(rng, q, mk(m), wrong.map(mk), 4, { need: { ok: (d) => tersAile.has(d.key), count: 1 } });
  }
  // parça: dikey kesimde 0 sol yarı, 1 sağ yarı; yatay kesimde 0 üst yarı, 1 alt yarı
  function cut(m, split, i) { const h = m.length / 2; return split === 'dikey' ? m.map((r) => r.slice(i * h, (i + 1) * h)) : m.slice(i * h, (i + 1) * h).map((r) => r.slice()); }
  function join(a, b, split) { return split === 'dikey' ? a.map((r, i) => r.concat(b[i])) : a.concat(b).map((r) => r.slice()); }

  B.GEN.same = function (rng, level) {
    if (level === 4) return sameParca(rng);
    const q = { prompt: 'Üstteki şeklin tıpatıp aynısı hangisi?' };
    if (rng.chance(0.6)) {
      const n = level + 3, colors = 3, k = [0, 7, 11, 15][level];
      const pal = S.pickColors(rng, 4), m = randCells(rng, n, k, colors);   // yeniden boyanan kare renk körlüğünde de ayırt edilsin
      const mk = (g) => ({ html: S.gridSvg(g, pal), key: G.key(g) });
      const nud = (g) => G.nudge(rng, g, colors, ['move', 'recolor', 'move']);
      const wrong = Q.spread(rng, m, nud, G.key).map(mk);
      for (let i = 0; i < 6; i++) wrong.push(mk(nud(m)));
      q.stem = S.svg(202, 206, G.draw(m, pal, 6, 6, 190), { maxW: 210 });
      q.explain = 'Satır satır karşılaştır. Diğer şıklarda bir ya da iki kare başka yerde ya da başka renkte.';
      q.meta = { kind: 'izgara' };
      return Q.finish(rng, q, mk(m), wrong);
    }
    // şekil dizisi. 2026-12-10: 4. kademenin dönen şekilli dizisi kaldırıldı. Kök neden: havuz ['arrow', 'triangle', 'heart', 'drop']
    // idi ve dördü birden seçiliyordu; damla ile kalp küçük boyda karışan çift (shapes.js CLASH), pickShapes her seferinde hata
    // fırlatıyordu (doğrudan çağrıların ~%40'ı). B.generate yeniden denediği için hata görünmüyor, 4. kademe hep 7×7 ızgara oluyordu.
    // Usta artık parçalı ailede (sameParca); döndürme zorluğu da istenmiyor.
    const len = [0, 4, 6, 8][level];
    const shapes = S.pickShapes(rng, S.SET.spor, level < 3 ? 3 : 4);   // bölümün kendi takımı (spor, 7 şekil)
    const cols = S.pickColors(rng, 3);
    let seq;
    do {
      seq = Array.from({ length: len }, () => ({ shape: rng.pick(shapes), color: rng.pick(cols), rot: 0 }));
    } while (new Set(seq.map(S.key)).size < Math.min(4, len - 1));
    const mutate = (from) => {
      const x = (from || seq).map((f) => Object.assign({}, f)), i = rng.int(0, len - 1);
      const kind = rng.pick(['swap', 'color', 'shape']);
      if (kind === 'swap') { const j = i < len - 1 ? i + 1 : i - 1, t = x[i]; x[i] = x[j]; x[j] = t; }
      else if (kind === 'color') x[i].color = rng.pick(cols.filter((c) => c !== x[i].color));
      else x[i].shape = rng.pick(shapes.filter((s) => s !== x[i].shape));
      return x;
    };
    const mk = (sq) => ({ html: figRow(sq, 46, 'opt-svg opt-svg-row'), key: sq.map(S.key).join('+') });
    const wrong = Q.spread(rng, seq, mutate, (sq) => sq.map(S.key).join('+')).map(mk);
    for (let i = 0; i < 6; i++) wrong.push(mk(mutate()));
    q.stem = figRow(seq, 64);
    q.layout = 'wide';
    q.explain = 'Soldan sağa tek tek karşılaştır. Diğer şıklarda en az bir şeklin yeri, rengi ya da biçimi farklı.';
    q.meta = { kind: 'dizi' };
    return Q.finish(rng, q, mk(seq), wrong);
  };

  /* ---------- Şekil Sayma ---------- */
  /* Bölümün kendi takımı (uzay, 9 şekil); gezegen-uçan daire, robot-astronot birlikte gelmez (en çok 5 şekil gerekir). */
  const CNT = S.SET.uzay;

  /* İç içe şekiller: tepeden yelpaze gibi açılan üçgenler, kareli alan, köşegenli kare */
  function nested(rng, tier) {
    const q = {}, INK = S.INK, PAPER = S.STIL.paper, LW = S.STIL.W.bold;
    // köşegenli kare (8) En Zor kalkınca Orta'ya alındı; Zor'a köşegen + orta çizgili kare (16) eklendi
    const kind = rng.pick(tier === 1 ? ['fan', 'grid', 'diag'] : tier === 2 ? ['fan', 'fanline', 'grid', 'diag16'] : ['fanline', 'fanline', 'grid', 'diag', 'diag16']);
    let total, why, inner, W, H, prefer, dims = {};
    if (kind === 'fan' || kind === 'fanline') {
      const lines = kind === 'fan' ? 0 : tier === 2 ? 1 : rng.pick([1, 2]);
      // kademeler aynı çizimi paylaşmaz: Orta'da en çok 10 üçgen ya da 11 kare, Zor'da en az 12
      const n = kind === 'fan' ? (tier === 1 ? rng.pick([2, 3, 4]) : rng.pick([5, 6])) : (lines === 2 ? rng.pick([2, 3]) : rng.pick([3, 4]));
      const base = n * (n + 1) / 2;
      total = base * (lines + 1);
      dims = { n: n, lines: lines };
      W = 300; H = 224;
      const ax = 150, ay = 14, by = 208, x0 = 22, x1 = 278;
      let d = '';
      for (let i = 1; i < n; i++) d += 'M' + ax + ' ' + ay + 'L' + r1(x0 + (x1 - x0) * i / n) + ' ' + by;
      for (let k = 1; k <= lines; k++) {
        const t = k / (lines + 1) * 0.92 + 0.04, y = ay + (by - ay) * t;
        d += 'M' + r1(ax + (x0 - ax) * t) + ' ' + r1(y) + 'H' + r1(ax + (x1 - ax) * t);
      }
      inner = '<path d="M' + ax + ' ' + ay + 'L' + x1 + ' ' + by + 'H' + x0 + 'Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linejoin="round"/>' +
        '<path d="' + d + '" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linecap="round" fill="none"/>';
      q.prompt = 'Bu şekilde toplam kaç üçgen var? Büyük küçük hepsini say.';
      const parts = [];
      for (let k = 1; k <= n; k++) parts.push(k + ' parçalı ' + (n - k + 1) + ' tane');
      why = 'Önce tabana kadar inen üçgenleri say: ' + parts.join(', ') + '; toplam ' + base + '.' +
        (lines ? ' Aynı üçgenler her yatay çizgide de biter. ' + base + ' × ' + (lines + 1) + ' = ' + total + ' üçgen.' : '');
      prefer = [n, base, n * (lines + 1), total - 1];
    } else if (kind === 'grid') {
      const rc = rng.pick(tier === 1 ? [[2, 2], [2, 3], [3, 2], [2, 4]] : tier === 2 ? [[3, 3], [3, 4], [4, 3], [4, 4]] : [[4, 4], [3, 4], [3, 5]]);
      const rows = rc[0], cols = rc[1], c = 300 / Math.max(cols, 4.6), parts = [];
      dims = { rows: rows, cols: cols };
      total = 0;
      for (let k = 1; k <= Math.min(rows, cols); k++) {
        const cnt = (rows - k + 1) * (cols - k + 1);
        total += cnt;
        parts.push(k === 1 ? 'küçük kareler ' + cnt + ' tane' : k * k + ' küçük kareden oluşan kareler ' + cnt + ' tane');
      }
      W = cols * c + 16; H = rows * c + 16;
      let d = '';
      for (let i = 1; i < cols; i++) d += 'M' + r1(8 + i * c) + ' 8v' + r1(rows * c);
      for (let i = 1; i < rows; i++) d += 'M8 ' + r1(8 + i * c) + 'h' + r1(cols * c);
      inner = '<rect x="8" y="8" width="' + r1(cols * c) + '" height="' + r1(rows * c) + '" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linejoin="round"/>' +
        '<path d="' + d + '" stroke="' + INK + '" stroke-width="' + LW + '" fill="none"/>';
      q.prompt = 'Bu şekilde toplam kaç kare var? Büyük küçük hepsini say.';
      why = 'Kareleri boyuna göre say: ' + parts.join(', ') + '. Toplam ' + total + ' kare.';
      prefer = [rows * cols, rows * cols + 1, total - 1];
    } else if (kind === 'diag16') {
      total = 16; W = 236; H = 236;
      inner = '<rect x="8" y="8" width="220" height="220" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linejoin="round"/>' +
        '<path d="M8 8L228 228M228 8L8 228M118 8V228M8 118H228" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linecap="round"/>';
      q.prompt = 'Bu şekilde toplam kaç üçgen var? Büyük küçük hepsini say.';
      why = 'Çizgiler kareyi 8 küçük üçgene böler. İki küçük üçgen kenar boyunca birleşince 4 orta üçgen olur. Köşegenler kareyi ikiye bölünce de 4 büyük üçgen çıkar. 8 + 4 + 4 = 16 üçgen.';
      prefer = [8, 12, 14];
    } else {
      total = 8; W = 236; H = 236;
      inner = '<rect x="8" y="8" width="220" height="220" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linejoin="round"/>' +
        '<path d="M8 8L228 228M228 8L8 228" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linecap="round"/>';
      q.prompt = 'Bu şekilde toplam kaç üçgen var? Büyük küçük hepsini say.';
      why = 'Köşegenler kareyi 4 küçük üçgene böler. Yan yana iki küçük üçgen birleşince 4 büyük üçgen daha oluşur. Toplam 8 üçgen.';
      prefer = [4, 6];
    }
    q.stem = S.svg(W, H, inner, { maxW: Math.min(310, W * 1.2) });
    q.explain = why;
    q.meta = Object.assign({ total: total, kind: kind }, dims);
    q.sim = kind + ':' + total;           // aynı çizim türü ve aynı sonuç: çocuk için aynı soru
    return Q.finishNum(rng, q, total, { min: 1, prefer: prefer });
  }

  B.GEN.count = function (rng, level) {
    if (level > 1 && rng.chance(0.5)) return nested(rng, level - 1);
    // dağınık şekiller: renk ve şekle (en zor düzeyde boya da) göre say
    const cols = [0, 5, 6, 7, 7][level], rows = level === 1 ? 3 : 4, bySize = level === 4 || level === 3 && rng.chance(0.3);   // boya göre sayma En Zor'dan Zor'a taşındı
    const total = level === 1 ? rng.int(12, 14) : level === 2 ? rng.int(18, 21) : rng.int(23, 26), k = rng.int(4, level < 3 ? 7 : 8);   // en az 4: doğru şık D'ye de gelebilsin (2-3 iken D'ye hiç gelemiyordu, A/B %63'tü)
    const shapes = S.pickShapes(rng, CNT, level < 3 ? 4 : 5), colors = S.pickColors(rng, 4);   // renk ayırt edici: renk körlüğünde karışan çift yok
    const tShape = shapes[0], tColor = colors[0], tSmall = rng.chance(0.5);
    const isTarget = (f) => f.shape === tShape && f.color === tColor && (!bySize || f.small === tSmall);
    const items = [];
    for (let i = 0; i < k; i++) items.push({ shape: tShape, color: tColor, small: bySize ? tSmall : rng.chance(0.3) });
    // en çok karışan çeldiriciler: aynı şekil başka renk, aynı renk başka şekil, aynısı ama başka boy
    while (items.length < total) {
      const r = rng.next();
      const f = { shape: r < 0.3 ? tShape : rng.pick(shapes), color: r >= 0.3 && r < 0.55 ? tColor : rng.pick(colors), small: bySize ? rng.chance(0.5) : rng.chance(0.3) };
      if (bySize && r >= 0.55 && r < 0.75) { f.shape = tShape; f.color = tColor; f.small = !tSmall; }
      if (!isTarget(f)) items.push(f);
    }
    const slots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push([c, r]);
    const place = rng.sample(slots, total);
    const inner = rng.shuffle(items).map((f, i) => {
      const s = f.small ? 44 + rng.int(0, 6) : 76 + rng.int(0, 12);
      const x = 10 + place[i][0] * 100 + rng.int(4, 96 - s), y = 10 + place[i][1] * 100 + rng.int(4, 96 - s);
      return '<g transform="rotate(' + rng.int(-14, 14) + ' ' + (x + s / 2) + ' ' + (y + s / 2) + ')">' + S.figAt(f, x, y, s) + '</g>';
    }).join('');
    const label = (bySize ? (tSmall ? 'küçük ' : 'büyük ') : '') + S.COLORS[tColor].name + ' ' + S.SHAPES[tShape].name;
    const q = {
      prompt: 'Resimde kaç tane ' + label + ' var?',
      stem: S.svg(cols * 100 + 20, rows * 100 + 20, inner, { maxW: cols * 100 + 20 }),
      meta: { total: k, kind: 'scatter' },
      sim: 'scatter:' + tShape,
    };
    q.explain = 'Soldan sağa, satır satır sayınca ' + k + ' tane ' + label + ' bulunur. Rengi' + (bySize ? ', biçimi ya da boyu' : ' ya da biçimi') + ' farklı olanları sayma.';
    return Q.finishNum(rng, q, k, { min: 1 });
  };

  /* ---------- Görsel Hafıza ---------- */
  /* Kil nesne seti (js/nesne.js): hayvan, yiyecek, eşya ve doğa resimleri; benzer olanlar (ayı-panda, kırmızı meyveler, ağaç-çam)
     aynı soruda birlikte gelmez. */
  const PICS = S.Obj.IDS;

  function picGrid(cols, rows, pics, hole) {
    const s = 96, gap = 10, pad = 6;
    let inner = '';
    for (let i = 0; i < cols * rows; i++) {
      const x = pad + (i % cols) * (s + gap), y = pad + Math.floor(i / cols) * (s + gap);
      if (pics) inner += S.tile(x, y, s) + S.Obj.at(pics[i], x + 8, y + 8, s - 16);
      else inner += i === hole ? S.qtile(x, y, s) : S.tile(x, y, s, { back: true });
    }
    const W = pad * 2 + cols * s + (cols - 1) * gap;
    return S.svg(W, pad * 2 + rows * s + (rows - 1) * gap, inner, { maxW: W * 0.95 });
  }

  B.GEN.memory = function (rng, level) {
    const dims = [null, [2, 2], [3, 2], [4, 2], [3, 3]][level], n = dims[0] * dims[1];
    const pool = S.Obj.pick(rng, PICS, n + 3), shown = pool.slice(0, n), fresh = pool.slice(n, n + 3);
    const kind = rng.pick(level < 3 ? ['where', 'where', 'absent'] : ['where', 'absent', 'new']);
    const q = { memo: { html: picGrid(dims[0], dims[1], shown), seconds: 6 }, stem: '' };
    q.explain = 'Resimde bunlar vardı: ' + shown.map(S.Obj.icon).join(' ');
    q.meta = { shown: shown, kind: kind };
    if (kind === 'absent') {
      q.prompt = 'Hangisi resimde yoktu?';
      return Q.finish(rng, q, S.Obj.opt(fresh[0]), rng.sample(shown, 3).map(S.Obj.opt));
    }
    const hole = rng.int(0, n - 1), others = rng.shuffle(shown.filter((_, i) => i !== hole));
    q.meta.hole = hole;
    if (kind === 'new') {
      // resimlerden biri değişmiş olarak yeniden gösterilir
      const now = shown.slice();
      now[hole] = fresh[0];
      q.prompt = 'Resimlerden biri değişti. Yeni gelen resim hangisi?';
      q.stem = picGrid(dims[0], dims[1], now);
      q.explain += '. ' + S.Obj.icon(shown[hole]) + ' gitti, yerine ' + S.Obj.icon(fresh[0]) + ' geldi.';
      return Q.finish(rng, q, S.Obj.opt(fresh[0]), others.map(S.Obj.opt));
    }
    q.prompt = 'Soru işaretli kutuda hangisi vardı?';
    q.stem = picGrid(dims[0], dims[1], null, hole);
    return Q.finish(rng, q, S.Obj.opt(shown[hole]), others.map(S.Obj.opt));
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
