/* Parça-bütün (Parça Birleştirme) ve iki resim arasındaki farkı bulma (Farkı Bul).
   Gayriresmî hazırlık kaynaklarında geçen iki tür; resmî sınav içeriği gizli olduğundan birebir aynısı sayılmaz.
   Parça Birleştirme: çeldiriciler aynı sayıda kareden oluşur (kare saymak yetmez) ve verilen parçalarla
   döndürerek ya da çevirerek bile döşenemedikleri tek tek denetlenir. */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q;
  const r1 = S.r1;

  /* ---------- kareli parça yardımcıları: hücre listesi [[r, c], ...] ---------- */
  const ck = (p) => p[0] + ',' + p[1];
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function norm(cells) {
    const r0 = Math.min.apply(null, cells.map((p) => p[0])), c0 = Math.min.apply(null, cells.map((p) => p[1]));
    return cells.map((p) => [p[0] - r0, p[1] - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }
  const sig = (cells) => norm(cells).map(ck).join(';');
  const dims = (cells) => [Math.max.apply(null, cells.map((p) => p[0])) + 1, Math.max.apply(null, cells.map((p) => p[1])) + 1];
  const rot90 = (cells) => norm(cells.map((p) => [p[1], -p[0]]));
  const flip = (cells) => norm(cells.map((p) => [p[0], -p[1]]));
  /* parçanın birbirinden farklı (en çok 8) duruşu */
  function variants(cells) {
    const out = [], seen = new Set();
    let x = norm(cells);
    for (let m = 0; m < 2; m++) {
      for (let k = 0; k < 4; k++) {
        const s = sig(x);
        if (!seen.has(s)) { seen.add(s); out.push(x); }
        x = rot90(x);
      }
      x = flip(x);
    }
    return out;
  }
  const rotN = (cells, n) => { let x = norm(cells); for (let i = 0; i < n; i++) x = rot90(x); return x; };
  function connected(cells) {
    const set = new Set(cells.map(ck)), seen = new Set([ck(cells[0])]), st = [cells[0]];
    while (st.length) {
      const p = st.pop();
      N4.forEach((d) => { const k = (p[0] + d[0]) + ',' + (p[1] + d[1]); if (set.has(k) && !seen.has(k)) { seen.add(k); st.push([p[0] + d[0], p[1] + d[1]]); } });
    }
    return seen.size === cells.length;
  }
  /* Şekil, parçalarla (her biri tam bir kez, döndürülüp çevrilebilir) boşluksuz ve taşmasız döşenebiliyor mu?
     vars: her parçanın duruşları (variants). */
  function tiles(shape, vars) {
    const cells = norm(shape), set = new Set(cells.map(ck)), used = new Set(), done = new Array(vars.length).fill(false);
    if (vars.reduce((a, v) => a + v[0].length, 0) !== cells.length) return false;
    const go = () => {
      const first = cells.find((p) => !used.has(ck(p)));
      if (!first) return true;
      for (let i = 0; i < vars.length; i++) {
        if (done[i]) continue;
        for (const v of vars[i]) {
          // parçanın ilk hücresi (satır sırasıyla) boş ilk hücreye gelir
          const dr = first[0] - v[0][0], dc = first[1] - v[0][1];
          const put = v.map((p) => [p[0] + dr, p[1] + dc]);
          if (!put.every((p) => set.has(ck(p)) && !used.has(ck(p)))) continue;
          put.forEach((p) => used.add(ck(p)));
          done[i] = true;
          if (go()) return true;
          done[i] = false;
          put.forEach((p) => used.delete(ck(p)));
        }
      }
      return false;
    };
    return go();
  }

  /* Rastgele bağlı şekil: N x N içinde, merkeze yakın büyür. */
  function growShape(rng, N, area) {
    const mid = (N - 1) / 2, cells = [[Math.floor(mid), Math.floor(mid)]], set = new Set([ck(cells[0])]);
    while (cells.length < area) {
      const fr = [];
      cells.forEach((p) => N4.forEach((d) => {
        const q = [p[0] + d[0], p[1] + d[1]];
        if (q[0] < 0 || q[1] < 0 || q[0] >= N || q[1] >= N || set.has(ck(q))) return;
        const nb = N4.filter((e) => set.has((q[0] + e[0]) + ',' + (q[1] + e[1]))).length;
        for (let w = 0; w < nb; w++) fr.push(q);   // komşusu çok olan hücre daha sık: toplu şekiller
      }));
      const q = rng.pick(fr);
      set.add(ck(q)); cells.push(q);
    }
    return norm(cells);
  }
  /* Şekli k parçaya böler (her parça bağlı, en az 2 kare). */
  function split(rng, cells, k, minSize) {
    const set = new Set(cells.map(ck)), owner = new Map();
    const seeds = rng.sample(cells, k);
    seeds.forEach((p, i) => owner.set(ck(p), i));
    const size = seeds.map(() => 1);
    for (let guard = 0; owner.size < cells.length && guard < 500; guard++) {
      // en küçük parçalar önce büyür; böylece boylar yakın kalır
      const order = rng.shuffle(size.map((_, i) => i)).sort((a, b) => size[a] - size[b]);
      let grew = false;
      for (const i of order) {
        const fr = [];
        cells.forEach((p) => {
          if (owner.get(ck(p)) !== i) return;
          N4.forEach((d) => { const q = [p[0] + d[0], p[1] + d[1]]; if (set.has(ck(q)) && !owner.has(ck(q))) fr.push(q); });
        });
        if (!fr.length) continue;
        const q = rng.pick(fr);
        owner.set(ck(q), i); size[i]++; grew = true;
        break;
      }
      if (!grew) return null;
    }
    if (owner.size < cells.length || size.some((s) => s < minSize)) return null;
    return seeds.map((_, i) => cells.filter((p) => owner.get(ck(p)) === i));
  }
  /* Tek karelik oynama: kenardaki bir kare başka bir yere (şekle değecek biçimde) taşınır; kare sayısı aynı kalır. */
  function nudge(rng, cells, M, box) {
    const set = new Set(cells.map(ck));
    for (let t = 0; t < 12; t++) {
      const from = rng.pick(cells), rest = cells.filter((p) => p !== from);
      if (!connected(rest)) continue;
      const fr = [];
      rest.forEach((p) => N4.forEach((d) => { const q = [p[0] + d[0], p[1] + d[1]]; if (!set.has(ck(q))) fr.push(q); }));
      for (let u = 0; u < 4; u++) {
        const to = rng.pick(fr), all = rest.concat([to]);
        const rs = all.map((p) => p[0]), cs = all.map((p) => p[1]);
        const h = Math.max.apply(null, rs) - Math.min.apply(null, rs) + 1, w = Math.max.apply(null, cs) - Math.min.apply(null, cs) + 1;
        if (h > M || w > M) continue;
        if (box && (h * w > box || Math.max(h, w) >= M)) continue;
        return norm(all);
      }
    }
    return null;
  }

  /* Kil kareler: hücre listesi (x, y) köşesinden c boyunda çizilir. */
  const drawCells = (cells, color, x, y, c) => cells.map((p) => S.block(x + p[1] * c + c * 0.05, y + p[0] * c + c * 0.05, c * 0.9, c * 0.9, color, { rx: c * 0.2, lip: c * 0.08, flat: true })).join('');
  const PIECE_COLORS = ['red', 'yellow', 'green', 'orange'], WHOLE = 'purple';

  B.GEN.parts = function (rng, level) {
    // Sinan 2026-12-05: her kademede iki parça; Orta'da kare sayısı artar, Zor'da parçalar döndürülmüş verilir
    let P = [null, { N: 3, area: [5, 6], k: 2, turn: false }, { N: 4, area: [7, 8], k: 2, turn: false },
      { N: 4, area: [8, 10], k: 2, turn: true }, { N: 5, area: [10, 12], k: 4, turn: true }][level];
    const M = P.N + 1;   // şıkların tuvali: oynatılan kare bir sıra taşabilir
    // doğru şıktan büyük olmayan kutuya sığan ("derli toplu") çeldirici sayısı her soruda rastgele (0-3)
    const small = rng.int(0, 3);
    let whole, pieces, cands;
    for (let t = 0; ; t++) {
      if (t > 300) throw new Error('parça bulmacası üretilemedi');
      whole = growShape(rng, P.N, rng.int(P.area[0], P.area[1]));
      pieces = split(rng, whole, P.k, 2);
      if (!pieces) continue;
      // aynı biçimde iki parça olmasın (hangisinin nereye gittiği karışmasın)
      const forms = pieces.map((p) => variants(p).map(sig).sort()[0]);
      if (new Set(forms).size < pieces.length) continue;
      // çeldiriciler: bir ya da iki kare oynatılmış, parçalarla döşenemeyen şekiller
      const seen = new Set(variants(whole).map(sig)), pv = pieces.map(variants);
      cands = [];
      const tryAdd = (x) => {
        if (!x) return;
        const vs = variants(x).map(sig);
        if (vs.some((s) => seen.has(s))) return;
        vs.forEach((s) => seen.add(s));
        if (!connected(x) || tiles(x, pv)) return;
        cands.push(x);
      };
      // derli toplu çeldiriciler de olsun: yoksa "en derli toplu şekil" doğru cevabı ele verir
      const box = (x) => (Math.max.apply(null, dims(x)) > P.N ? Infinity : dims(x)[0] * dims(x)[1]), wb = box(whole);
      for (let i = 0; i < 40 && cands.filter((x) => box(x) <= wb).length < small; i++) tryAdd(nudge(rng, whole, M, wb));
      for (let i = 0; i < 20 && cands.filter((x) => box(x) <= wb).length < small; i++) tryAdd(growShape(rng, P.N, whole.length));
      for (let i = 0; i < 40 && cands.length < 7; i++) tryAdd(nudge(rng, whole, M));
      for (let i = 0; i < 60 && cands.length < 9; i++) tryAdd(nudge(rng, rng.pick(cands.length ? cands : [whole]), M));
      if (cands.filter((x) => box(x) > wb).length < 3 - small + 2 || cands.filter((x) => box(x) <= wb).length < small) continue;
      break;
    }
    // zor kademelerde bütün de döndürülmüş görünebilir
    const showTurn = P.turn ? rng.int(0, 3) : 0;
    const opt = (cells, rotate) => {
      const x = rotate ? rotN(cells, rotate) : norm(cells), D = dims(x), c = 84 / M;
      const ox = 50 - (D[1] * c) / 2, oy = 48 - (D[0] * c) / 2;
      return { html: S.svg(100, 100, drawCells(x, WHOLE, ox, oy, c), { cls: 'opt-svg' }), key: 'p' + Array.from({ length: M }, (_, r) => Array.from({ length: M }, (__, k) => (x.some((p) => p[0] === r && p[1] === k) ? 1 : 0)).join('')).join('/') };
    };
    // soru: parçalar yan yana, aralarında artı
    const cs = 28, shown = pieces.map((p) => {
      if (!P.turn) return norm(p);
      const k = rng.int(1, 3), x = rotN(p, k);
      return rng.chance(0.25) ? norm(p) : x;
    });
    if (P.turn && shown.every((x, i) => sig(x) === sig(pieces[i]))) shown[0] = rotN(pieces[0], 1);
    const colors = rng.sample(PIECE_COLORS, pieces.length);
    let x = 8, inner = '';
    const H = Math.max.apply(null, shown.map((p) => dims(p)[0])) * cs, y0 = 10;
    shown.forEach((p, i) => {
      const D = dims(p);
      if (i) { inner += S.label(x + 10, y0 + H / 2, '+', 26); x += 22; }
      inner += drawCells(p, colors[i], x, y0 + (H - D[0] * cs) / 2, cs);
      x += D[1] * cs + 4;
    });
    inner += S.label(x + 12, y0 + H / 2, '=', 26) + S.qtile(x + 26, y0 + H / 2 - 24, 48);
    const W = x + 26 + 48 + 8;
    const q = { stem: S.svg(W, H + 24, inner, { maxW: Math.min(W * 1.6, 460) }) };
    q.prompt = 'Bu parçalar' + (P.turn ? ' (döndürülebilir)' : '') + ' boşluk kalmadan birleşince hangi şekil olur?';
    // çözüm resmi: bütünde her parça kendi renginde
    const c2 = 14, Dw = dims(whole);
    let sol = '';
    pieces.forEach((p, i) => { sol += drawCells(p, colors[i], 4, 4, c2); });
    const solSvg = S.svg(Dw[1] * c2 + 8, Dw[0] * c2 + 8, sol, { cls: 'ex-svg' });
    const nm = (i) => S.COLORS[colors[i]].name;
    q.explain = 'Parçalar şöyle yerleşir: ' + solSvg + pieces.map((_, i) => nm(i)).join(', ').replace(/, ([^,]*)$/, ' ve $1').replace(/^./, (ch) => ch.toLocaleUpperCase('tr')) + ' parçalar birlikte bu şekli tam doldurur. ' +
      'Öbür şekillerde de ' + whole.length + ' kare var ama parçalar' + (P.turn ? ', döndürülse bile,' : '') + ' onları tam dolduramaz.';
    q.meta = { whole: whole, pieces: pieces, turn: P.turn };
    q.sim = variants(whole).map(sig).sort()[0] + '|' + pieces.map((p) => variants(p).map(sig).sort()[0]).sort().join('|');
    const correct = opt(whole, showTurn), wb = dims(whole)[0] * dims(whole)[1];
    const dist = rng.shuffle(cands).map((cl) => Object.assign(opt(cl, P.turn ? rng.int(0, 3) : 0), { box: Math.max.apply(null, dims(cl)) > P.N ? Infinity : dims(cl)[0] * dims(cl)[1] }));
    const compact = (d) => d.box <= wb;
    // tam istenen sayıda derli toplu çeldirici, kalanlar geniş olanlardan
    const ordered = dist.filter(compact).slice(0, small).concat(dist.filter((d) => !compact(d)));
    return Q.finish(rng, q, correct, ordered, 4, { need: { ok: compact, count: small } });
  };

  /* ---------- Farkı Bul ---------- */
  const DIFF_SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'hexagon', 'diamond', 'pentagon', 'moon', 'drop', 'arrow', 'flag'];
  const TURNABLE = ['triangle', 'heart', 'moon', 'drop', 'arrow', 'flag', 'pentagon'];
  const ROWS = ['üst', 'orta', 'alt'], ORD = ['birinci', 'ikinci', 'üçüncü', 'dördüncü'];
  const where = (r, c, R) => (R === 2 ? ['üst', 'alt'][r] : ROWS[r]) + ' sırada soldan ' + ORD[c];
  const sameF = (a, b) => S.key(a) === S.key(b);

  /* Bir şekli tek özelliğiyle değiştirir; kinds: color, shape, fill, size, rot */
  let FILLS = ['solid', 'empty', 'stripe'];
  function mutate(rng, f, kinds, taken) {
    for (let t = 0; t < 30; t++) {
      const kind = rng.pick(kinds), g = Object.assign({}, f);
      // renk farkı renk körlüğünde karışan çiftten (kırmızı-yeşil, mavi-mor...) seçilmez; şekil farkı karışan çiftten seçilmez
      if (kind === 'color') g.color = rng.pick(S.COLOR_IDS.filter((c) => c !== f.color && !S.cbClashes([c, f.color])));
      else if (kind === 'shape') g.shape = rng.pick(DIFF_SHAPES.filter((s) => s !== f.shape && !S.clashes([s, f.shape])));
      else if (kind === 'fill') g.fill = rng.pick(FILLS.filter((s) => s !== (f.fill || 'solid')));
      else if (kind === 'count') { if ((f.count || 1) !== 1) continue; g.count = 2; }
      else if (kind === 'size') g.size = (f.size || 1) === 1 ? 0.72 : 1;
      else if (kind === 'rot') { if (!TURNABLE.includes(f.shape) && f.fill !== 'half') continue; g.rot = ((f.rot || 0) + rng.pick([90, 180, 270])) % 360; }
      if (g.fill === 'half' && g.shape === 'moon') continue;   // ayda boyalı yarı seçilmiyor
      if (sameF(g, f) || taken.some((h) => h.shape === g.shape && h.color === g.color)) continue;
      return { f: g, kind: kind };
    }
    return null;
  }
  const KIND_TEXT = {
    color: (a, b) => S.COLORS[a.color].name + ' iken ' + S.COLORS[b.color].name + ' oldu',
    shape: (a, b) => S.SHAPES[a.shape].name + ' gitti, yerine ' + S.SHAPES[b.shape].name + ' geldi',
    fill: (a, b) => S.FILL_NAMES[a.fill || 'solid'] + ' iken ' + S.FILL_NAMES[b.fill || 'solid'] + ' oldu',
    size: (a, b) => ((b.size || 1) < (a.size || 1) ? 'küçüldü' : 'büyüdü'),
    rot: (a) => (a.fill === 'half' ? 'döndü, boyalı yarısı başka yana geçti' : 'döndü, yönü değişti'),
    count: () => 'tek iken iki oldu',
    gone: () => 'kayboldu',
  };

  B.GEN.diff = function (rng, level) {
    let P = [null, { R: 2, C: 3, n: 6, kinds: ['color', 'shape'], count: false },
      { R: 3, C: 3, n: 8, kinds: ['color', 'shape', 'fill', 'count'], count: false, vary: ['fill'] },
      { R: 3, C: 3, n: 9, kinds: ['fill', 'size', 'rot', 'color'], count: false, vary: ['fill', 'size', 'rot'] },
      { R: 3, C: 4, n: 11, kinds: ['fill', 'size', 'rot', 'color', 'shape', 'gone'], count: true, vary: ['fill', 'size', 'rot'] }][level];
    // Zor'da yarısı boyalı ve benekli dolgular da var (küçük ayrıntı farkı); mutate bu listeyi kullanır
    FILLS = level >= 3 ? ['solid', 'empty', 'stripe', 'half', 'dots'] : ['solid', 'empty', 'stripe'];
    // farklı (şekil, renk) ikilileri: her şekil resimde bir kez bulunur, şıkta karışmaz
    const combos = [];
    DIFF_SHAPES.forEach((s) => S.COLOR_IDS.forEach((c) => combos.push([s, c])));
    const pick = rng.sample(combos, P.n);
    const left = pick.map((x) => {
      const f = { shape: x[0], color: x[1] };
      const v = P.vary || [];
      if (v.includes('fill') && rng.chance(0.35)) f.fill = rng.pick(FILLS.filter((x) => x !== 'solid' && (x !== 'half' || f.shape !== 'moon')));
      if (v.includes('size') && rng.chance(0.3)) f.size = 0.72;
      if (v.includes('rot') && (TURNABLE.includes(f.shape) || f.fill === 'half') && rng.chance(0.4)) f.rot = rng.pick([90, 180, 270]);
      return f;
    });
    const slots = rng.sample(Array.from({ length: P.R * P.C }, (_, i) => i), P.n).sort((a, b) => a - b);
    const right = left.map((f) => Object.assign({}, f));
    // "kaç fark var" En Zor kalkınca Zor'a taşındı (Zor'da 2-4 fark, kaybolan şekil de olabilir)
    const countMode = P.count || level === 3 && rng.chance(0.3);
    if (countMode && !P.count) P = Object.assign({}, P, { kinds: P.kinds.concat(['gone']) });
    const nDiff = P.count ? rng.int(2, 5) : countMode ? rng.int(2, 4) : 1;
    const changed = rng.sample(left.map((_, i) => i), nDiff), changes = [];
    changed.forEach((i) => {
      const kinds = P.kinds.filter((k) => k !== 'gone' || changes.filter((c) => c.kind === 'gone').length === 0);
      if (kinds.includes('gone') && rng.chance(0.25)) { right[i] = null; changes.push({ i: i, kind: 'gone' }); return; }
      const m = mutate(rng, left[i], kinds.filter((k) => k !== 'gone'), right.filter((f, j) => f && j !== i));
      if (!m) throw new Error('değişiklik bulunamadı');
      right[i] = m.f; changes.push({ i: i, kind: m.kind });
    });
    // çizim: iki tahta yan yana
    const cs = 44, pad = 8, bw = P.C * cs + 2 * pad, bh = P.R * cs + 2 * pad, gap = 22;
    const pic = (list, x0) => S.board(x0, 4, bw, bh) + list.map((f, i) => {
      if (!f) return '';
      const s = slots[i], r = Math.floor(s / P.C), c = s % P.C;
      return S.figAt(f, x0 + pad + c * cs + 2, 4 + pad + r * cs + 2, cs - 4);
    }).join('');
    const W = 2 * bw + gap + 4;
    const q = { stem: S.svg(W, bh + 12, pic(left, 2) + pic(right, 2 + bw + gap), { maxW: Math.min(W * 1.5, 520) }) };
    const pos = (i) => where(Math.floor(slots[i] / P.C), slots[i] % P.C, P.R);
    const say = (ch) => pos(ch.i) + ' şekil (' + S.name(left[ch.i]) + ') ' + KIND_TEXT[ch.kind](left[ch.i], right[ch.i] || left[ch.i]);
    q.meta = { left: left, right: right, slots: slots, changes: changes, countMode: countMode };
    q.sim = changes.map((c) => slots[c.i] + c.kind + left[c.i].shape).sort().join(',');
    if (countMode) {
      q.prompt = 'İki resim arasında kaç fark var?';
      q.explain = 'Resimleri kare kare karşılaştır: ' + changes.slice().sort((a, b) => slots[a.i] - slots[b.i]).map(say).join('; ') + '. Toplam ' + nDiff + ' fark var.';
      return Q.finishNum(rng, q, nDiff, { min: 0, max: 8, prefer: [nDiff + 1, nDiff - 1] });
    }
    const ch = changes[0];
    q.prompt = 'İki resim arasında tek bir fark var. İkinci resimde farklı olan şekil hangisi?';
    q.explain = 'Resimleri kare kare karşılaştır: ' + say(ch) + '. İkinci resimde farklı olan şekil ' + S.name(right[ch.i]) + '. Öbür şekillerin hepsi iki resimde aynı.';
    const opt = (f) => ({ html: S.figSvg(f), key: S.key(f) });
    const dist = rng.shuffle(right.filter((f, i) => f && i !== ch.i)).map(opt);
    return Q.finish(rng, q, opt(right[ch.i]), dist);
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
