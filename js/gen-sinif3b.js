/* 3. sınıf türleri, ikinci tur: Katlama, Simetri, Mini Sudoku.
   Her sorunun cevabı kuraldan hesaplanır; bulmacalarda çözümün tek olduğu üretimde denetlenir. */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q, G = S.Grid;
  const T = S.STIL, INK = S.INK, r1 = S.r1, PAL = S.COLOR_IDS;
  /* Mini Sudoku'nun şekil grubu (Sinan 2026-12-12): yalnız daireler, her biri ayrı renkte. Eskiden her rengin kendi satranç taşı vardı. */
  const sudokuFig = (id) => ({ shape: S.SET.daire[0], color: id });
  const symName = (id) => S.name(sudokuFig(id));
  const colorOpt = S.swatchOpt;
  const cellKey = (cells) => cells.map((c) => c[0] + ',' + c[1] + (c[2] || '')).sort().join(';');
  const uniq = (cells) => { const m = new Map(); cells.forEach((c) => m.set(c[0] + ',' + c[1], c)); return Array.from(m.values()); };

  /* ---------- Katlama ---------- */
  /* Kâğıt: hardal renkli, ince kareli; delikler koyu kenarlı ve içi açık. */
  function paperDraw(rows, cols, cs, holes, x, y) {
    const w = cols * cs, h = rows * cs;
    let s = '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')">' + S.board(0, 0, w, h, { paper: true, rx: 5 });
    let lines = '';
    for (let i = 1; i < cols; i++) lines += 'M' + r1(i * cs) + ' 2V' + r1(h - 2);
    for (let i = 1; i < rows; i++) lines += 'M2 ' + r1(i * cs) + 'H' + r1(w - 2);
    s += '<path d="' + lines + '" stroke="' + T.paperGrid + '" stroke-width="' + T.W.hair + '" fill="none"/>';
    holes.forEach((p) => {
      const cx = (p[1] + 0.5) * cs, cy = (p[0] + 0.5) * cs, k = p[2] || 'o', a = cs * 0.38;
      const att = ' fill="' + T.tile + '" stroke="' + INK + '" stroke-width="' + T.W.thin + '" stroke-linejoin="round"';
      if (k === 'o') { s += '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(cs * 0.3) + '"' + att + '/>'; return; }
      // yönlü delikler 'U' (yukarı) çiziminden döndürülür: R 90, D 180, L 270
      const rot = { U: 0, R: 90, D: 180, L: 270 }[k[1]] || 0;
      const d = k === 's' ? 'M' + -a * 0.85 + ' ' + -a * 0.85 + 'h' + a * 1.7 + 'v' + a * 1.7 + 'h' + -a * 1.7 + 'Z'
        : k[0] === 't' ? 'M0 ' + -a + 'L' + a + ' ' + a * 0.8 + 'H' + -a + 'Z'
          : k[0] === 'h' ? 'M' + -a + ' ' + a * 0.45 + 'A' + a + ' ' + a + ' 0 0 1 ' + a + ' ' + a * 0.45 + 'Z'
            : 'M0 ' + -a + 'L' + a + ' 0H' + a * 0.4 + 'V' + a + 'H' + -a * 0.4 + 'V0H' + -a + 'Z';   // ok
      s += '<path transform="translate(' + r1(cx) + ' ' + r1(cy) + ')' + (rot ? ' rotate(' + rot + ')' : '') + '" d="' + d.replace(/-?\d+\.\d+/g, (v) => r1(+v)) + '"' + att + '/>';
    });
    return s + '</g>';
  }
  const arrowPath = (x0, y0, x1, y1) => S.arrow(x0, y0, x1, y1, { color: T.accent, w: T.W.line, head: 9 });

  B.GEN.fold = function (rng, level) {
    const N = level === 1 ? 4 : 6;                           // 3. kademe 4x4'te yalnız 40 farklı soru veriyordu
    const two = level >= 3;
    const axis = two ? 'both' : rng.pick(['v', 'h']);
    const vf = axis === 'v' || axis === 'both', hf = axis === 'h' || axis === 'both';
    const vside = rng.pick(['L', 'R']), hside = rng.pick(['T', 'B']);          // katlanınca kâğıdın kalan yarısı
    const fr = hf ? N / 2 : N, fc = vf ? N / 2 : N, R0 = hf && hside === 'B' ? N / 2 : 0, C0 = vf && vside === 'R' ? N / 2 : 0;
    const k = level === 1 ? rng.int(1, 2) : level === 2 ? 2 : level === 3 ? rng.int(1, 2) : rng.int(2, 3);   // 1. kademe tek delikle yalnız 16 soru vardı
    /* Usta (2026-12-20'de yeniden yazıldı; eskiden üç yönlü delik ve açılınca 12 delikti, zorluk delik sayısından geliyordu):
       ters soru. İki katlamanın okları ve açılmış kâğıt verilir; "katlıyken nasıl görünüyordu?" sorulur. Delikler düz daire, 2-3 tane.
       Çıkarım: okun ucundaki yarı yerinde kalır; iki katlamadan sonra kalan çeyrek bulunur, o çeyrekteki delikler cevaptır.
       Öbür üç çeyrek cevabın ayna görüntüleridir ve üç yanlış şık onlardır (yanlış yarıyı yerinde sayan). */
    // delik biçimi (üçüncü dalga): Kolay'da daire/kare/üçgen, Orta'da yarım daire de, Zor'da ok. Yönlü delik açılınca aynalanır
    // (dikey katlamada sağ-sol, yatayda yukarı-aşağı yer değiştirir). Biçimsiz (yalnız daire) soru da sürer.
    const shaped = level !== 4 && rng.chance(level === 1 ? 0.4 : 0.5), dirs = ['U', 'D', 'L', 'R'];
    const kindPool = level === 1 ? ['s', 'tU', 'tD'] : level === 2 ? ['s', 'tU', 'tD', 'tL', 'tR', 'hU', 'hD', 'hL', 'hR'] : dirs.map((d) => 'a' + d).concat(['hU', 'hL', 'tU', 'tR']);
    const ayna = (c, v, h) => [h ? fr - 1 - c[0] : c[0], v ? fc - 1 - c[1] : c[1]];
    const ceyrekler = (cells) => [[false, false], [true, false], [false, true], [true, true]].map((a) => cells.map((c) => ayna(c, a[0], a[1])));
    let folded;
    for (let t = 0; ; t++) {
      if (t > 200) throw new Error('katlama: delikler seçilemedi');
      folded = rng.sample(Array.from({ length: fr * fc }, (_, i) => [Math.floor(i / fc), i % fc]), k).map((h) => (shaped ? h.concat([rng.pick(kindPool)]) : h));
      if (level !== 4 || new Set(ceyrekler(folded).map(cellKey)).size === 4) break;   // Usta: kalan çeyrek ile üç ayna görüntüsü ayrı görünmeli
    }
    const actual = folded.map((h) => [h[0] + R0, h[1] + C0].concat(h.slice(2)));
    const mirK = (kd, ax) => (kd && kd.length === 2 ? kd[0] + ((ax === 'v' ? { L: 'R', R: 'L' } : { U: 'D', D: 'U' })[kd[1]] || kd[1]) : kd);
    const withK = (c, r, cc, kd) => (kd ? [r, cc, kd] : [r, cc]);
    const unfold = (cells, v, h, keep) => {
      let o = cells.slice();
      if (v) o = o.concat(o.map((c) => withK(c, c[0], N - 1 - c[1], keep ? c[2] : mirK(c[2], 'v'))));
      if (h) o = o.concat(o.map((c) => withK(c, N - 1 - c[0], c[1], keep ? c[2] : mirK(c[2], 'h'))));
      return uniq(o);
    };
    const correct = unfold(actual, vf, hf);
    const cs = N === 4 ? 30 : 22, A = N * cs, gap = 44, W = 14 + A + gap + (fc * cs) + 14, H = A + 54, oy = 30;
    const baslik = S.label(14 + A / 2, 12, 'Kâğıt', 15) + S.label(14 + A + gap + (fc * cs) / 2, 12, 'Katlanmış', 15);
    let inner = paperDraw(N, N, cs, [], 14, oy);
    const dash = (d) => S.dash(d, { w: T.W.line, dash: '7 5' });
    if (vf) {
      inner += dash('M' + r1(14 + A / 2) + ' ' + (oy - 6) + 'V' + r1(oy + A + 6));
      const sx = vside === 'L' ? 14 + A * 0.85 : 14 + A * 0.15, ex = vside === 'L' ? 14 + A * 0.58 : 14 + A * 0.42;
      // iki katlamada oklar kâğıdın ayrı çeyreklerinde durur (eskiden artı gibi kesişiyordu); numara okun kuyruğunda
      const ay = oy + A * (!hf ? 0.5 : hside === 'T' ? 0.25 : 0.75);
      inner += arrowPath(sx, ay, ex, ay);
      if (two) inner += S.mark(sx, ay - 15, '1', 15);
    }
    if (hf) {
      inner += dash('M' + (14 - 6) + ' ' + r1(oy + A / 2) + 'H' + r1(14 + A + 6));
      const sy = hside === 'T' ? oy + A * 0.85 : oy + A * 0.15, ey = hside === 'T' ? oy + A * 0.58 : oy + A * 0.42;
      const ax = 14 + A * (!vf ? 0.5 : vside === 'L' ? 0.25 : 0.75);       // ikinci katlama, ilkinden sonra kalan yarının üstünde
      inner += arrowPath(ax, sy, ax, ey);
      if (two) inner += S.mark(ax + 15, sy, '2', 15);
    }
    if (level === 4) {
      const dort = ceyrekler(folded), anahtar = (cells) => 'f' + cellKey(cells);
      const W2 = 14 + A + gap + A + 14;
      let ic = S.label(14 + A / 2, 12, 'Kâğıt', 15) + S.label(14 + A + gap + A / 2, 12, 'Açılınca', 15) + inner;
      ic += S.arrow(14 + A + 8, oy + A / 2, 14 + A + gap - 8, oy + A / 2, { w: T.W.line, head: 9 }) + paperDraw(N, N, cs, correct, 14 + A + gap, oy);
      const q4 = { stem: S.svg(W2, H, ic, { maxW: Math.min(W2 * 1.25, 420) }) };
      q4.prompt = 'Kâğıt önce 1, sonra 2 numaralı okla katlandı, katlıyken delindi ve açıldı. Katlıyken nasıl görünüyordu?';
      const yan = vside === 'L' ? 'sağ yarı sola' : 'sol yarı sağa', dik = hside === 'T' ? 'alt yarı üste' : 'üst yarı alta';
      const ceyrek = (vside === 'L' ? 'sol' : 'sağ') + ' ' + (hside === 'T' ? 'üst' : 'alt');
      q4.explain = 'Katlarken okun ucundaki yarı yerinde durur, öbür yarı onun üstüne gelir. 1. okla ' + yan + ', 2. okla ' + dik + ' katlandı: geriye ' + ceyrek + ' çeyrek kalır. ' +
        'Açılmış kâğıdın ' + ceyrek + ' çeyreğindeki delikler, katlıyken delinen deliklerdir. Öbür çeyrekler bunun ayna görüntüsüdür.';
      const tuz = {};
      tuz[anahtar(dort[1])] = 'yanAyna'; tuz[anahtar(dort[2])] = 'dikAyna'; tuz[anahtar(dort[3])] = 'ikiAyna';
      q4.meta = { kind: 'tersKat', N: N, vf: vf, hf: hf, vside: vside, hside: hside, R0: R0, C0: C0, folded: folded, holes: correct, shaped: false, tuzak: tuz };
      const mk4 = (cells) => ({ html: S.svg(100, 100, paperDraw(fr, fc, 84 / fr, cells, 8, 8), { cls: 'opt-svg' }), key: anahtar(cells) });
      return Q.finish(rng, q4, mk4(dort[0]), [dort[1], dort[2], dort[3]].map(mk4));
    }
    inner += S.arrow(14 + A + 8, oy + A / 2, 14 + A + gap - 8, oy + A / 2, { w: T.W.line, head: 9 });
    inner += paperDraw(fr, fc, cs, folded, 14 + A + gap, oy + (A - fr * cs) / 2);
    const q = { stem: S.svg(W, H, baslik + inner, { maxW: Math.min(W * 1.25, 420) }) };
    // "delikler açılıyor… açılınca" iki anlama geliyordu: delme için "delindi", kâğıt için "açılınca"
    q.prompt = 'Kâğıt ' + (two ? 'önce 1, sonra 2 numaralı okla' : 'ok yönünde') + ' katlandı ve katlıyken delindi. Kâğıt açılınca nasıl görünür?';
    q.meta = { kind: level === 4 ? 'yonlu3' : two ? 'iki' : 'tek', N: N, vf: vf, hf: hf, R0: R0, C0: C0, folded: folded, holes: correct, shaped: shaped };
    q.explain = 'Katlanmış kâğıttaki her delik, açılınca katlama çizgisinin öbür yanında ayna görüntüsüyle de çıkar. ' + (two ? 'İki kez katlandığı için her delik dört yerde görünür.' : 'Bir kez katlandığı için her delik iki yerde görünür.') + ' Toplam ' + correct.length + ' delik olur.' + (shaped ? ' Deliğin biçimi de aynalanır: sağa bakan bir delik çizginin öbür yanında sola, yukarı bakan delik aşağı bakar.' : '');
    const mk = (cells) => ({ html: S.svg(100, 100, paperDraw(N, N, 84 / N, cells, 8, 6), { cls: 'opt-svg' }), key: 'f' + cellKey(cells) });
    const ds = [actual, unfold(actual, vf, false), unfold(actual, false, hf)];
    // yönlü delikte en yakın yanlış: yerler doğru ama delikler aynalanmadan kopyalanmış
    const plainCopy = shaped ? unfold(actual, vf, hf, true) : null;
    if (plainCopy && cellKey(plainCopy) !== cellKey(correct)) ds.unshift(plainCopy);
    ds.push(uniq(actual.concat(actual.map((c) => [N - 1 - c[0], N - 1 - c[1]].concat(c.slice(2))))));       // aynalama yerine yarım tur çevirme
    ds.push(uniq(actual.concat(actual.map((c) => [c[1], c[0]].concat(c.slice(2))))));                          // köşegen yansıması
    const shift = (cells) => {                                                              // doğru açılmışın bir deliği kaymış
      const c = cells.map((h) => h.slice()), i = rng.int(0, c.length - 1), d = rng.pick([[0, 1], [1, 0], [0, -1], [-1, 0]]);
      const nr = c[i][0] + d[0], nc = c[i][1] + d[1];
      if (nr < 0 || nc < 0 || nr >= N || nc >= N) return null;
      c[i] = [nr, nc].concat(c[i].slice(2));
      return uniq(c);
    };
    // Doğru açılım tüm yansımaları içerdiğinden en çok deliği olan şık olurdu. Fazladan delikli çeldiriciler de var:
    // bir yansıma fazladan uygulanmış ya da bir delik fazladan sayılmış hâller.
    const extra = [uniq(correct.concat(correct.map((c) => [N - 1 - c[0], N - 1 - c[1]].concat(c.slice(2))))), uniq(correct.concat(correct.map((c) => [c[1], c[0]].concat(c.slice(2)))))];
    if (!two) extra.push(unfold(actual, true, true));
    for (let t = 0; t < 4; t++) { const c = [rng.int(0, N - 1), rng.int(0, N - 1)].concat(shaped ? [rng.pick(correct)[2]] : []); extra.push(uniq(correct.concat([c]))); }
    const more = rng.shuffle(extra.filter((c) => c.length > correct.length));
    const spread = Q.spread(rng, correct, shift, cellKey, { pool: ds });
    for (let t = 0; t < 8; t++) { const x = shift(correct); if (x) spread.push(x); }
    return Q.finish(rng, q, mk(correct), spread.slice(0, 3).concat(more.slice(0, 3), spread.slice(3), rng.shuffle(ds), more.slice(3)).map(mk));
  };

  /* ---------- Simetri ---------- */
  const DIH = [
    (r, c) => [r, c], (r, c, N) => [c, N - 1 - r], (r, c, N) => [N - 1 - r, N - 1 - c], (r, c, N) => [N - 1 - c, r],
    (r, c, N) => [r, N - 1 - c], (r, c, N) => [N - 1 - r, c], (r, c) => [c, r], (r, c, N) => [N - 1 - c, N - 1 - r],
  ];
  const OPS = { V: DIH[4], H: DIH[5], D: DIH[6], A: DIH[7], R: DIH[1], R2: DIH[2] };
  const AXIS_NAME = { V: 'dikey', H: 'yatay', D: 'sol üstten sağ alta çapraz', A: 'sağ üstten sol alta çapraz' };
  const blankM = (N) => Array.from({ length: N }, () => Array(N).fill(0));
  const invariant = (m, f) => { const N = m.length; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const t = f(r, c, N); if (m[r][c] !== m[t[0]][t[1]]) return false; } return true; };

  /* Simetriyi bozan kare (dördüncü dalga, 2026-12-06): tam simetrik desende tek bir kare değişmiş (eklenmiş, silinmiş ya da
     iki renkte rengi değişmiş). Dört kare A-D harfiyle işaretli; yalnız biri değişince desen yeniden simetrik olur.
     Bozuk karenin aynadaki eşi şıklarda yoktur (o da değişse simetri dönerdi, iki cevap olurdu); eksen üstündeki
     kareler (çapraz eksende köşegen) kendi eşidir, aday olmaz. Harf rozeti karenin ortasında; karenin rengi çevresinde görünür. */
  const LETTERS = ['A', 'B', 'C', 'D'];
  function symBreak(rng, level) {
    // Sinan 2026-12-09: harfli dört aday "inanılmaz kolay" (dört kareye bakmak yetiyor, adaylar da aynı sütuna diziliyordu).
    // Orta: 6x6, harfli dört aday ama ayrı satır ve sütunlarda, iki yana dağılmış. Zor: 8x8, aday yok; bütün desen taranır ve
    // yanlış karenin satırı (dikey aynada) ya da sütunu (yatay aynada) sorulur. Yanlış kare ile eşi aynı satırda/sütunda olduğu için cevap tektir.
    const scan = level >= 3, kind = rng.pick(['V', 'H']), N = scan ? 8 : 6;
    const two = scan ? rng.chance(0.5) : false, K = two ? 2 : 1, pal = two ? S.pickColors(rng, 2) : [rng.pick(PAL)];
    const mirror = (r, c) => (kind === 'V' ? [r, N - 1 - c] : [N - 1 - r, c]);
    const side = (r, c) => ((kind === 'V' ? c < N / 2 : r < N / 2) ? 1 : 2);
    let full, n;
    for (let t = 0; ; t++) {
      if (t > 300) throw new Error('simetrik desen üretilemedi');
      full = blankM(N);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (side(r, c) !== 2 && rng.chance(0.45)) full[r][c] = rng.int(1, K);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (side(r, c) === 2) { const p = mirror(r, c); full[r][c] = full[p[0]][p[1]]; }
      n = full.reduce((a, row) => a + row.filter(Boolean).length, 0);
      if (n < N * 2 || n > N * N - N * 2) continue;
      if (two && new Set([].concat(...full).filter(Boolean)).size < 2) continue;
      // yalnız sorulan eksende simetrik olsun: tek eksen belirgin kalsın
      if (['V', 'H', 'D', 'A'].filter((o) => invariant(full, OPS[o])).length > 1) continue;
      break;
    }
    // bozuk kare: dolu ya da boş (yarı yarıya), iki renkte bazen yalnız rengi değişir
    const cells = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) cells.push([r, c]);
    const filledWant = rng.chance(0.5), cand = cells.filter((p) => !!full[p[0]][p[1]] === filledWant);
    const bad = rng.pick(cand.length ? cand : cells), m = full.map((row) => row.slice()), v0 = m[bad[0]][bad[1]];
    let how;
    if (two && v0 && rng.chance(0.4)) { m[bad[0]][bad[1]] = 3 - v0; how = 'recolor'; }
    else if (v0) { m[bad[0]][bad[1]] = 0; how = 'remove'; }
    else { m[bad[0]][bad[1]] = rng.int(1, K); how = 'add'; }
    const neden = how === 'add' ? 'bir kare boyanmış ama aynadaki eşi boş' : how === 'remove' ? 'bir kare boş ama aynadaki eşi boyalı' : 'bir karenin rengi aynadaki eşinin renginden farklı';

    if (scan) {
      // satır/sütun numaraları ızgaranın yanında; ayna çizgisi ortada
      const ox = kind === 'V' ? 32 : 6, oy = kind === 'V' ? 6 : 32, g = G.geom(N, 288);
      let inner = G.draw(m, pal, ox, oy, 288);
      inner += S.dash(kind === 'V' ? 'M' + (ox + 144) + ' ' + (oy - 6) + 'V' + (oy + 296) : 'M' + (ox - 6) + ' ' + (oy + 144) + 'H' + (ox + 296), { w: T.W.bold, dash: '10 8' });
      for (let i = 0; i < N; i++) {
        const k = g.pad + (i + 0.5) * g.c;
        inner += kind === 'V' ? S.label(16, oy + k + 6, i + 1, 17) : S.label(ox + k, 22, i + 1, 17);
      }
      const q = { stem: S.svg(kind === 'V' ? 326 : 300, kind === 'V' ? 306 : 332, inner, { maxW: 340 }) };
      const ad = kind === 'V' ? 'satır' : 'sütun', no = (kind === 'V' ? bad[0] : bad[1]) + 1;
      q.prompt = 'Turuncu çizgi bir ayna gibi ama desende bir kare yanlış. Yanlış kare kaçıncı ' + (kind === 'V' ? 'satırda' : 'sütunda') + '?';
      q.meta = { mode: 'bozan', sor: ad, N: N, kind: kind, m: m, full: full, bad: bad, how: how, two: two, no: no };
      q.sim = 'bs' + kind + ':' + G.key(full);
      q.explain = (kind === 'V' ? 'Her satırı tek tek kontrol et: çizginin solu ile sağı aynı mı? ' : 'Her sütunu tek tek kontrol et: çizginin üstü ile altı aynı mı? ') +
        no + '. ' + (kind === 'V' ? 'satırda' : 'sütunda') + ' ' + neden + '. Öbür ' + (kind === 'V' ? 'satırların' : 'sütunların') + ' iki yanı birbirinin ayna görüntüsü.';
      return Q.finishNum(rng, q, no, { min: 1, max: N });
    }

    // harfli adaylar: bozuk karenin eşi aday olmaz (o da değişse simetri dönerdi, iki cevap olurdu).
    // Dördü de ayrı satır ve ayrı sütunda, ikisi bir yanda ikisi öbür yanda: tek bir sıraya bakarak bulunmaz.
    const twin = mirror(bad[0], bad[1]), same = (p, q) => p[0] === q[0] && p[1] === q[1];
    let marks = null;
    for (let t = 0; t < 400 && !marks; t++) {
      const pickD = [bad];
      rng.shuffle(cells).forEach((p) => {
        if (pickD.length >= 4 || same(p, twin) || pickD.some((x) => x[0] === p[0] || x[1] === p[1])) return;
        const tw = mirror(p[0], p[1]);
        if (pickD.some((x) => same(x, tw) || (kind === 'V' ? x[0] === tw[0] : x[1] === tw[1]))) return;
        if (pickD.filter((x) => side(x[0], x[1]) === side(p[0], p[1])).length >= 2) return;
        pickD.push(p);
      });
      const dolu = pickD.filter((p) => m[p[0]][p[1]]).length;
      if (pickD.length === 4 && dolu >= 1 && dolu <= 3) marks = rng.shuffle(pickD);
    }
    if (!marks) throw new Error('aday kareler seçilemedi');
    const g = G.geom(N, 288), cc = (p) => [6 + g.pad + (p[1] + 0.5) * g.c, 6 + g.pad + (p[0] + 0.5) * g.c];
    let inner = G.draw(m, pal, 6, 6, 288);
    inner += S.dash(kind === 'V' ? 'M150 0V302' : 'M0 150H300', { w: T.W.bold, dash: '10 8' });
    marks.forEach((p, i) => { const xy = cc(p); inner += S.badge(xy[0], xy[1], LETTERS[i], r1(g.c * 0.27)); });
    const q = { stem: S.svg(300, 306, inner, { maxW: 320 }) };
    q.prompt = 'Turuncu çizgi bir ayna gibi ama desende bir kare yanlış. Harfli karelerden hangisi değişirse desen iki yanda aynı olur?';
    const ai = marks.indexOf(bad), L = LETTERS[ai];
    q.meta = { mode: 'bozan', N: N, kind: kind, m: m, full: full, bad: bad, how: how, marks: marks, two: two };
    q.sim = 'b' + kind + ':' + G.key(full);
    q.explain = L + ' karesine bak: ' + (how === 'add' ? 'o kare boyanmış ama aynadaki eşi boş.' : how === 'remove' ? 'o kare boş ama aynadaki eşi boyalı.' : 'rengi aynadaki eşinin renginden farklı.') +
      ' ' + L + ' ' + (how === 'add' ? 'silinince' : how === 'remove' ? 'boyanınca' : 'eşinin rengine boyanınca') + ' iki yan birbirinin ayna görüntüsü olur. Öbür harfli karelerin eşi zaten aynı.';
    q.options = LETTERS.map((x) => Q.text(x));
    q.answer = ai;
    return q;
  }

  /* Usta ikinci aile (2026-12-10): bozan kareye dokun. 6×6 tek renkli desen (Zor'daki bozan ailesi 8×8; boyu geçmez,
     telefonda kare ~50 px). Ek düşünme adımı: ayna çizgisi çizilmez; çocuk önce desenin hangi çizgiye göre simetrik
     olması gerektiğini (dikey, yatay ya da iki çaprazdan biri) bulur, sonra o çizgiye göre eşi tutmayan kareye dokunur.
     Tek kare değişikliğiyle simetri iki yoldan döner: bozan kare düzeltilir ya da aynadaki eşi ona uydurulur. Bu yüzden yönerge
     neyin yanlış olduğunu söyler: "bir kare fazladan boyanmış" (cevap boyalı kare, eşi boş) ya da "bir karenin boyası
     unutulmuş" (cevap boş kare, eşi boyalı). Üretimde denetlenir: 36 karenin her biri tek tek değiştirilir; dört eksenden
     birine göre deseni simetrik yapan kareler yalnız bozan kare ve eşidir (eşi yönergeye uymaz), bozuk desen hiçbir eksene
     göre simetrik değildir. Renk ipucu yok (tek renk).
     Şıklar ("3. satır, 2. sütun") yalnız kayıt ve soru kimliği için durur; Usta'da ekranda görünmez (q.dokun). */
  function symDokun(rng, usta) {
    const N = 6, kind = rng.pick(['V', 'H', 'D', 'A']), op = OPS[kind], col = rng.pick(PAL);
    const tut = (m) => ['V', 'H', 'D', 'A'].filter((o) => invariant(m, OPS[o]));
    const cells = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) cells.push([r, c]);
    for (let t = 0; t < 400; t++) {
      const full = blankM(N);
      cells.forEach((p) => { const e = op(p[0], p[1], N); if (full[e[0]][e[1]] === 0 && rng.chance(0.45)) { full[p[0]][p[1]] = 1; full[e[0]][e[1]] = 1; } });
      const n = full.reduce((a, row) => a + row.filter(Boolean).length, 0);
      if (n < 10 || n > 24) continue;
      if (tut(full).join() !== kind) continue;                       // yalnız bir eksen: çizgi tek biçimde bulunur
      const cand = cells.filter((p) => { const e = op(p[0], p[1], N); return e[0] !== p[0] || e[1] !== p[1]; });   // eksen üstündeki kare kendi eşidir
      const filledWant = rng.chance(0.5), pool = cand.filter((p) => !!full[p[0]][p[1]] === filledWant);
      const bad = rng.pick(pool.length ? pool : cand), m = full.map((row) => row.slice());
      m[bad[0]][bad[1]] = 1 - m[bad[0]][bad[1]];
      if (tut(m).length) continue;
      // tek kare değişikliğiyle simetri dönen kareler yalnız bozan kare ve eşi olmalı; yönergeye uyan (aynı dolulukta) yalnız bozan kare
      const twin = op(bad[0], bad[1], N), same = (p, x) => p[0] === x[0] && p[1] === x[1];
      const fix = cells.filter((p) => { const x = m.map((row) => row.slice()); x[p[0]][p[1]] = 1 - x[p[0]][p[1]]; return tut(x).length > 0; });
      if (fix.length !== 2 || !fix.some((p) => same(p, bad)) || !fix.some((p) => same(p, twin)) || m[twin[0]][twin[1]] === m[bad[0]][bad[1]]) continue;
      const how = m[bad[0]][bad[1]] ? 'add' : 'remove', ad = (p) => (p[0] + 1) + '. satır, ' + (p[1] + 1) + '. sütun';
      const g = G.geom(N, 288);
      const q = { stem: S.svg(300, 306, G.draw(m, [col], 6, 6, 288) + (usta ? S.dokunKareler(N, 6 + g.pad, 6 + g.pad, g.c) : ''), { maxW: 320 }) };
      q.prompt = 'Bu desen ortadan katlanınca iki yarısı tam üst üste oturmalı ama ' + (how === 'add' ? 'bir kare fazladan boyanmış' : 'bir karenin boyası unutulmuş') +
        '. Katlama çizgisini sen bul: dikey, yatay ya da çapraz olabilir. ' + (how === 'add' ? 'Fazla boyanan kare' : 'Boyanması gereken boş kare') + (usta ? 'ye dokun.' : ' hangisi?');
      q.meta = { mode: 'bozanDokun', N: N, kind: kind, m: m, full: full, bad: bad, how: how };
      q.sim = 'bd' + kind + ':' + G.key(full);
      if (usta) q.dokun = { k: bad[0] * N + bad[1], n: N };
      q.explain = 'Desen ' + AXIS_NAME[kind] + ' çizgiye göre simetrik olmalı. ' + ad(bad).replace(',', '') + 'daki kare ' +
        (how === 'add' ? 'boyanmış ama aynadaki eşi (' + ad(twin).replace(',', '') + ') boş.' : 'boş ama aynadaki eşi (' + ad(twin).replace(',', '') + ') boyalı.') +
        ' O kare ' + (how === 'add' ? 'silinince' : 'boyanınca') + ' iki yan birbirinin ayna görüntüsü olur.';
      // çeldiriciler: bozan karenin eşi, komşuları ve öbür eksenlerdeki eşleri (hepsi ayrı kare)
      const near = [twin].concat([[0, 1], [1, 0], [0, -1], [-1, 0]].map((d) => [bad[0] + d[0], bad[1] + d[1]]), ['V', 'H', 'D', 'A'].map((o) => OPS[o](bad[0], bad[1], N)));
      const yanlis = rng.shuffle(near.filter((p) => p[0] >= 0 && p[1] >= 0 && p[0] < N && p[1] < N)).concat(rng.shuffle(cells));
      return Q.finish(rng, q, Q.text(ad(bad)), yanlis.map((p) => Q.text(ad(p))));
    }
    throw new Error('tek bozan kareli desen üretilemedi');
  }

  B.GEN.sym = function (rng, level, opt) {
    // dördüncü dalga: Orta ve Zor'da %30 simetriyi bozan kareyi bul
    if ((level === 2 || level === 3) && rng.chance(0.3)) return symBreak(rng, level);
    // Usta: yarısı eksen sayma, yarısı bozan kareye dokun (Usta dışında dokunma yok; doğrudan çağrıda şıklı)
    if (level === 4 && rng.chance(0.5)) return symDokun(rng, !!(opt && opt.usta));
    const col = rng.pick(PAL), pal = [col];
    if (level === 4) {
      // Usta (2026-12-10): eksen sayısı 0, 1, 2 ve 4 eşit sıklıkta (eskiden yarıya yakını 1 eksendi; "1 de" diye tahmin %44 tutuyordu).
      // 0 eksenli şekiller dönünce kendine oturan (çeyrek ya da yarım tur) şekiller: simetrik görünür ama katlanınca oturmaz.
      const N = 5, hedef = rng.pick([0, 1, 2, 4]), recipes = { 0: [['R'], ['R2']], 1: [['V'], ['H'], ['D'], ['A']], 2: [['V', 'H'], ['D', 'A']], 4: [['V', 'H', 'D']] }[hedef];
      let m, axes;
      for (let t = 0; ; t++) {
        if (t > 2000) throw new Error('simetrik şekil üretilemedi');
        const rec = rng.pick(recipes);
        m = blankM(N);
        const seeds = rng.int(2, 4);
        for (let s = 0; s < seeds; s++) {
          const r = rng.int(0, N - 1), c = rng.int(0, N - 1), orbit = [[r, c]];
          for (let i = 0; i < orbit.length; i++) rec.forEach((o) => { const t2 = OPS[o](orbit[i][0], orbit[i][1], N); if (!orbit.some((p) => p[0] === t2[0] && p[1] === t2[1])) orbit.push(t2); });
          orbit.forEach((p) => { m[p[0]][p[1]] = 1; });
        }
        const filled = m.reduce((a, row) => a + row.reduce((x, y) => x + y, 0), 0);
        if (filled < 5 || filled > 17) continue;
        axes = ['V', 'H', 'D', 'A'].filter((o) => invariant(m, OPS[o]));
        if (axes.length !== hedef) continue;
        if (hedef === 0 && !rec.some((o) => invariant(m, OPS[o]))) continue;
        break;
      }
      const q = { stem: S.svg(300, 306, G.draw(m, pal, 6, 6, 288), { maxW: 320 }) };
      q.prompt = 'Bu şeklin kaç simetri ekseni var? (Eksen, şekli ortadan katlayınca iki yarının tam üst üste oturduğu çizgidir.)';
      q.meta = { mode: 'eksen', m: m, axes: axes.length, names: axes };   // meta.kind bu türde eksen yönü (V, H, D); aile adı mode'da
      q.explain = axes.length ? 'Şekli katlayarak denedik: ' + axes.map((o) => AXIS_NAME[o]).join(', ') + ' eksen' + (axes.length > 1 ? 'ler' : '') + ' var. Toplam ' + axes.length + ' simetri ekseni.' : 'Dikey, yatay ve iki çapraz katlamada da yarılar üst üste oturmuyor: simetri ekseni yok.';
      // şıklar hep 0, 1, 2, 4 (kare ızgarada tam 3 eksen olamaz): şık kümesi cevap hakkında bilgi vermez, doğru şıkkın yeri de
      // cevap sayısıyla birlikte dengelenir (finishNum'da 0 hep A, 4 hep D'ye düşüyor, şıklardan tahmin %45'i aşıyordu).
      // Usta'da cevap zaten rakam şeridiyle yazılır, şıklar görünmez.
      q.options = [0, 1, 2, 4].map(Q.num);
      q.answer = [0, 1, 2, 4].indexOf(axes.length);
      return q;
    }
    const N = level === 1 ? 4 : level === 2 ? 6 : 5, kind = level === 1 ? 'V' : level === 2 ? rng.pick(['V', 'H']) : 'D';
    // üçüncü dalga: Orta/Zor'da %40 iki renkli kareli desen (renk de yansır). Renkler renk körlüğünde karışmayan çiftten.
    const two = level >= 2 && rng.chance(0.4), K = two ? 2 : 1;
    if (two) pal.splice(0, 1, ...S.pickColors(rng, 2));
    const other = (v) => (K === 1 ? 1 - v : (v + rng.int(1, 2)) % 3);
    const inGiven = (r, c) => (kind === 'V' ? c < N / 2 : kind === 'H' ? r < N / 2 : c >= r);
    const mirror = (r, c) => (kind === 'V' ? [r, N - 1 - c] : kind === 'H' ? [N - 1 - r, c] : [c, r]);
    let given, full;
    for (let t = 0; ; t++) {
      if (t > 300) throw new Error('yarım şekil üretilemedi');
      given = blankM(N);
      let n = 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (inGiven(r, c) && rng.chance(0.5)) { given[r][c] = rng.int(1, K); n++; }
      if (n < N - 1) continue;
      if (two && new Set([].concat(...given).filter(Boolean)).size < 2) continue;
      full = given.map((row) => row.slice());
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!inGiven(r, c)) { const s = mirror(r, c); full[r][c] = given[s[0]][s[1]]; }
      const mk0 = DIH.map((d) => { const m = given.map((row) => row.slice()); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!inGiven(r, c)) { const s = d(r, c, N); m[r][c] = inGiven(s[0], s[1]) ? given[s[0]][s[1]] : 0; } return G.key(m); });
      if (new Set(mk0).size >= 4 && new Set(mk0).has(G.key(full))) break;
    }
    // tamamlanacak yarı sarı (soru işareti kutusunun rengi); çapraz eksende köşegen kareleri verilen yarıdadır
    const axisLine = kind === 'V' ? 'M150 0V302' : kind === 'H' ? 'M0 150H300' : 'M2 2L298 298';
    const q = { stem: S.svg(300, 306, G.draw(given, pal, 6, 6, 288, { zone: (r, c) => !inGiven(r, c) }) + S.dash(axisLine, { w: T.W.bold, dash: '10 8' }), { maxW: 320 }) };
    q.prompt = 'Turuncu kesik çizgi bir ayna gibi. Şeklin boş yarısı aynadaki görüntüsüyle tamamlanınca nasıl görünür?';
    q.meta = { N: N, kind: kind, given: given, full: full, two: two };
    q.explain = 'Ayna çizgisinin bir yanındaki her kare, öbür yanda çizgiye aynı uzaklıkta yansır. Çizgiye yakın kareler yine çizgiye yakın kalır.' + (two ? ' Karenin rengi de aynen yansır.' : '');
    const mk = (m) => ({ html: S.gridSvg(m, pal), key: 'y' + G.key(m) });
    const ds = DIH.map((d) => { const m = given.map((row) => row.slice()); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!inGiven(r, c)) { const s = d(r, c, N); m[r][c] = inGiven(s[0], s[1]) ? given[s[0]][s[1]] : 0; } return m; });
    const flips = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!inGiven(r, c)) { const m = full.map((row) => row.slice()); m[r][c] = other(m[r][c]); flips.push(m); }
    const flip = (m) => { const x = m.map((row) => row.slice()), p = rng.pick(free); x[p[0]][p[1]] = other(x[p[0]][p[1]]); return x; };
    const free = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!inGiven(r, c)) free.push([r, c]);
    // Yalnız doğru şık simetrik olursa çocuk verilen yarıya bakmadan "simetrik olanı" seçer. Bu yüzden iki çeldirici de
    // simetriktir ama verilen yarının bir karesi farklıdır: hangisinin verilen yarıyla aynı olduğuna bakmak gerekir.
    const complete = (g) => { const m = g.map((row) => row.slice()); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!inGiven(r, c)) { const p = mirror(r, c); m[r][c] = g[p[0]][p[1]]; } return m; };
    const givenCells = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (inGiven(r, c)) givenCells.push([r, c]);
    const flipG = (g, cells) => { const x = g.map((row) => row.slice()); cells.forEach((p) => { x[p[0]][p[1]] = other(x[p[0]][p[1]]); }); return x; };
    // iki renkte bir karenin yalnız rengi değişmiş simetrik çeldirici de olsun (renk de yansır)
    const recol = (g) => { const x = g.map((row) => row.slice()), on = givenCells.filter((p) => x[p[0]][p[1]]); if (!on.length) return null; const p = rng.pick(on); x[p[0]][p[1]] = 3 - x[p[0]][p[1]]; return x; };
    const gc = rng.shuffle(givenCells);
    const symWrong = [complete(flipG(given, [gc[0]])), complete(flipG(given, [gc[0], gc[1]])), complete(flipG(given, [gc[2]])), complete(flipG(given, [gc[3], gc[4]]))];
    if (two) { const a = recol(given); if (a) symWrong.unshift(complete(a)); }
    const symKeys = new Set(symWrong.map((m) => 'y' + G.key(m)));
    // sahte merkez: simetrik yanlışın kendisinden türeyen (simetrik olmayan) çeldiriciler
    const fake = [flip(symWrong[0]), flip(symWrong[2])];
    const spread = Q.spread(rng, full, flip, G.key, { pool: ds });
    return Q.finish(rng, q, mk(full), rng.shuffle(symWrong).concat(fake, spread, rng.shuffle(ds), rng.shuffle(flips)).map(mk), 4, { need: { ok: (d) => symKeys.has(d.key), count: 2 } });
  };

  /* ---------- Mini Sudoku ---------- */
  function latinCount(n, box, g, limit) {
    let count = 0, first = null;
    const ok = (r, c, v) => {
      for (let i = 0; i < n; i++) if (g[r][i] === v || g[i][c] === v) return false;
      if (box) { const br = r - (r % box), bc = c - (c % box); for (let i = 0; i < box; i++) for (let j = 0; j < box; j++) if (g[br + i][bc + j] === v) return false; }
      return true;
    };
    const go = (pos) => {
      if (count >= limit) return;
      while (pos < n * n && g[Math.floor(pos / n)][pos % n]) pos++;
      if (pos === n * n) { count++; if (!first) first = g.map((r) => r.slice()); return; }
      const r = Math.floor(pos / n), c = pos % n;
      for (let v = 1; v <= n; v++) if (ok(r, c, v)) { g[r][c] = v; go(pos + 1); g[r][c] = 0; }
    };
    go(0);
    return { count: count, first: first };
  }

  /* Usta (2026-12-10): iki adımlı sudoku. 4×4, kutulu. Hedef kare ilk bakışta (satır, sütun ve kutu) en az iki adaylı ve
     hiçbir satır, sütun ya da kutuda "tek yer" de değil; önce aynı satır, sütun ya da kutudaki bir yardımcı kare
     tek adımla bulunur, o yerleşince hedefin tek adayı kalır. Eskiden 4. kademe yalnız daha çok boş kareydi ve hedef
     2.000 sorunun 1.412'sinde tek satıra ya da sütuna bakarak çıkıyordu (Usta, Zor'dan kolaydı). Bulmaca tek çözümlü. */
  const SUDOKU_POS = (p) => (p[0] + 1) + '. satır ' + (p[1] + 1) + '. sütundaki';
  function sudokuUsta(rng) {
    const n = 4, box = 2, all = Array.from({ length: n * n }, (_, i) => [Math.floor(i / n), i % n]);
    const sameUnit = (a, b) => a[0] === b[0] || a[1] === b[1] || (a[0] >> 1 === b[0] >> 1 && a[1] >> 1 === b[1] >> 1);
    const candOf = (g, r, c) => [1, 2, 3, 4].filter((v) => all.every((p) => !(g[p[0]][p[1]] === v && sameUnit(p, [r, c]))));
    // "tek yer": v, satırda (ya da sütunda, kutuda) yalnız bu kareye konabiliyor
    const units = [];
    for (let i = 0; i < n; i++) { units.push(all.filter((p) => p[0] === i)); units.push(all.filter((p) => p[1] === i)); units.push(all.filter((p) => (p[0] >> 1) * 2 + (p[1] >> 1) === i)); }
    const hiddenSingle = (g, r, c) => units.some((u) => u.some((p) => p[0] === r && p[1] === c) && [1, 2, 3, 4].some((v) =>
      !u.some((p) => g[p[0]][p[1]] === v) && u.filter((p) => !g[p[0]][p[1]] && candOf(g, p[0], p[1]).indexOf(v) >= 0).length === 1 && candOf(g, r, c).indexOf(v) >= 0));
    for (let t = 0; t < 400; t++) {
      // rastgele tam çözüm: geri izlemeyle, her karede rakamlar karışık sırayla denenir
      const S0 = Array.from({ length: n }, () => Array(n).fill(0));
      const fill = (i) => {
        if (i === n * n) return true;
        const r = all[i][0], c = all[i][1];
        for (const v of rng.shuffle([1, 2, 3, 4])) if (candOf(S0, r, c).indexOf(v) >= 0) { S0[r][c] = v; if (fill(i + 1)) return true; S0[r][c] = 0; }
        return false;
      };
      if (!fill(0)) continue;
      const puzzle = S0.map((r) => r.slice()), want = rng.int(8, 10);
      let blanks = 0;
      for (const p of rng.shuffle(all)) {
        if (blanks >= want) break;
        const keep = puzzle[p[0]][p[1]];
        puzzle[p[0]][p[1]] = 0;
        if (latinCount(n, box, puzzle.map((x) => x.slice()), 2).count === 1) blanks++; else puzzle[p[0]][p[1]] = keep;
      }
      const empty = all.filter((p) => !puzzle[p[0]][p[1]]);
      const firsts = empty.filter((p) => candOf(puzzle, p[0], p[1]).length === 1);
      const pairs = [];
      empty.forEach((a) => {
        if (candOf(puzzle, a[0], a[1]).length < 2 || hiddenSingle(puzzle, a[0], a[1])) return;
        firsts.forEach((h) => {
          if (!sameUnit(a, h)) return;
          const g = puzzle.map((r) => r.slice());
          g[h[0]][h[1]] = S0[h[0]][h[1]];
          if (candOf(g, a[0], a[1]).length === 1) pairs.push([a, h]);
        });
      });
      if (!pairs.length) continue;
      const pr = rng.pick(pairs), ask = pr[0], help = pr[1];
      return { puzzle: puzzle, sol: S0, ask: ask, help: help, cand0: candOf(puzzle, ask[0], ask[1]) };
    }
    throw new Error('iki adımlı sudoku üretilemedi');
  }

  B.GEN.sudoku = function (rng, level) {
    if (level === 4) {
      const u = sudokuUsta(rng), n = 4, box = 2, cols = S.pickColors(rng, n), puzzle = u.puzzle, ask = u.ask, help = u.help;
      const cs = 66, W = n * cs + 20, nm = (v) => symName(cols[v - 1]);
      let inner = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const x = 10 + c * cs, y = 10 + r * cs, v = puzzle[r][c];
        if (r === ask[0] && c === ask[1]) inner += S.qtile(x + 2, y + 2, cs - 4);
        else { inner += S.tile(x + 2, y + 2, cs - 4); if (v) inner += S.figAt(sudokuFig(cols[v - 1]), x + cs * 0.08, y + cs * 0.06, cs * 0.84); }
      }
      inner += '<path d="M' + r1(10 + 2 * cs) + ' 6V' + (10 + n * cs + 4) + 'M6 ' + r1(10 + 2 * cs) + 'H' + (10 + n * cs + 4) + '" stroke="' + T.soft + '" stroke-width="' + T.W.line + '" stroke-linecap="round" stroke-dasharray="1 8"/>';
      const q = { stem: S.svg(W, W, inner, { maxW: 300 }) };
      q.prompt = 'Her satırda, her sütunda ve her 2×2 kutuda dört renk de birer kez bulunmalı. Soru işaretinin yerine hangi renk daire gelmeli? Önce başka bir boş kareyi bulman gerekebilir.';
      const hv = u.sol[help[0]][help[1]], av = u.sol[ask[0]][ask[1]];
      const ortak = help[0] === ask[0] ? 'aynı satırda' : help[1] === ask[1] ? 'aynı sütunda' : 'aynı kutuda';
      q.explain = 'Soru işaretine ilk bakışta ' + u.cand0.map(nm).join(' ya da ') + ' gelebilir; tek bakış yetmez. Önce ' + SUDOKU_POS(help) + ' boş kareyi bul: satırına, sütununa ve kutusuna bakınca oraya yalnız ' +
        nm(hv) + ' gelebilir. Bu kare soru işaretiyle ' + ortak + '. Sonra soru işaretine dön: ' + nm(hv) + ' da elenince geriye ' + nm(av) + ' kalır.';
      q.meta = { kind: 'ikiAdim', n: n, box: box, puzzle: puzzle, ask: ask, help: help, cand0: u.cand0, cols: cols, answer: av };
      const right = cols[av - 1], ballOpt = (c) => ({ html: S.figSvg(sudokuFig(c)), key: 'c' + c });
      return Q.finish(rng, q, ballOpt(right), rng.shuffle(cols.filter((c) => c !== right)).map(ballOpt), n);
    }
    const n = level === 1 ? 3 : 4, box = level >= 3 ? 2 : 0, maxBlank = [0, 4, 6, 8, 11][level];
    const cols = S.pickColors(rng, n);   // renk körlüğünde karışan çiftler aynı bulmacada yok (yalnız renk ayırt eder)
    // rastgele tam çözüm: ilk satırı karıştır, kalanı geri izlemeyle doldur
    let sol;
    for (let t = 0; ; t++) {
      if (t > 50) throw new Error('çözüm üretilemedi');
      const g = Array.from({ length: n }, () => Array(n).fill(0));
      g[0] = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1));
      const fill = (pos) => {
        if (pos === n * n) return true;
        const r = Math.floor(pos / n), c = pos % n;
        if (g[r][c]) return fill(pos + 1);
        for (const v of rng.shuffle(Array.from({ length: n }, (_, i) => i + 1))) {
          let bad = false;
          for (let i = 0; i < n && !bad; i++) if (g[r][i] === v || g[i][c] === v) bad = true;
          if (!bad && box) { const br = r - (r % box), bc = c - (c % box); for (let i = 0; i < box; i++) for (let j = 0; j < box; j++) if (g[br + i][bc + j] === v) bad = true; }
          if (bad) continue;
          g[r][c] = v;
          if (fill(pos + 1)) return true;
          g[r][c] = 0;
        }
        return false;
      };
      if (fill(1)) { sol = g; break; }
    }
    const puzzle = sol.map((r) => r.slice()), blanks = [];
    for (const p of rng.shuffle(Array.from({ length: n * n }, (_, i) => i))) {
      if (blanks.length >= maxBlank) break;
      const r = Math.floor(p / n), c = p % n, keep = puzzle[r][c];
      puzzle[r][c] = 0;
      if (latinCount(n, box, puzzle.map((x) => x.slice()), 2).count === 1) blanks.push([r, c]); else puzzle[r][c] = keep;
    }
    if (blanks.length < Math.min(maxBlank, 3)) throw new Error('çok az boş kare');
    const cand = (r, c) => {
      const seen = new Set();
      for (let i = 0; i < n; i++) { if (puzzle[r][i]) seen.add(puzzle[r][i]); if (puzzle[i][c]) seen.add(puzzle[i][c]); }
      if (box) { const br = r - (r % box), bc = c - (c % box); for (let i = 0; i < box; i++) for (let j = 0; j < box; j++) if (puzzle[br + i][bc + j]) seen.add(puzzle[br + i][bc + j]); }
      return Array.from({ length: n }, (_, i) => i + 1).filter((v) => !seen.has(v));
    };
    const easy = blanks.filter((b) => cand(b[0], b[1]).length === 1);
    if (!easy.length && level < 4) throw new Error('kolay kare yok');
    // Zor: kutu kuralı gerçekten gereksin (satır ve sütun tek başına yetmesin); yoksa Orta ile aynı güçlükte kalır
    const lineCand = (r, c) => { const seen = new Set(); for (let i = 0; i < n; i++) { if (puzzle[r][i]) seen.add(puzzle[r][i]); if (puzzle[i][c]) seen.add(puzzle[i][c]); } return n - seen.size; };
    const boxed = level === 3 ? easy.filter((b) => lineCand(b[0], b[1]) > 1) : [];
    if (level === 3 && !boxed.length) throw new Error('kutu kuralı gerekmiyor');
    const ask = rng.pick(boxed.length ? boxed : easy.length ? easy : blanks);
    const cs = n === 3 ? 84 : 66, W = n * cs + 20;
    let inner = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const x = 10 + c * cs, y = 10 + r * cs, v = puzzle[r][c];
      if (r === ask[0] && c === ask[1]) inner += S.qtile(x + 2, y + 2, cs - 4);
      else {
        inner += S.tile(x + 2, y + 2, cs - 4);
        if (v) inner += S.figAt(sudokuFig(cols[v - 1]), x + cs * 0.08, y + cs * 0.06, cs * 0.84);
      }
    }
    if (box) inner += '<path d="M' + r1(10 + (n / 2) * cs) + ' 6V' + (10 + n * cs + 4) + 'M6 ' + r1(10 + (n / 2) * cs) + 'H' + (10 + n * cs + 4) + '" stroke="' + T.soft + '" stroke-width="' + T.W.line + '" stroke-linecap="round" stroke-dasharray="1 8"/>';
    const q = { stem: S.svg(W, W, inner, { maxW: n === 3 ? 270 : 300 }) };
    q.prompt = box ? 'Her satırda, her sütunda ve her 2×2 kutuda dört renk de birer kez bulunmalı. Soru işaretinin yerine hangi renk daire gelmeli?'
      : 'Her satırda ve her sütunda ' + (n === 3 ? 'üç' : 'dört') + ' renk de birer kez bulunmalı. Soru işaretinin yerine hangi renk daire gelmeli?';
    const cn = cand(ask[0], ask[1]);
    const rowC = puzzle[ask[0]].filter(Boolean).map((v) => symName(cols[v - 1])), colC = puzzle.map((r) => r[ask[1]]).filter(Boolean).map((v) => symName(cols[v - 1]));
    q.explain = cn.length === 1
      ? (rowC.length ? 'Satırda ' + rowC.join(', ') + ' var' : 'Satırda hiç daire yok') + '; ' + (colC.length ? 'sütunda ' + colC.join(', ') + ' var' : 'sütunda hiç daire yok') + (box ? '; kutudaki daireler de eleniyor' : '') + '. Geriye ' + symName(cols[cn[0] - 1]) + ' kalır.'
      : 'Boş kareleri tek tek eleyerek ilerleyince soru işaretinin yerine ' + symName(cols[sol[ask[0]][ask[1]] - 1]) + ' gelir.';
    q.meta = { kind: box ? 'kutu' : 'satirSutun', n: n, box: box, puzzle: puzzle, ask: ask, cols: cols, answer: sol[ask[0]][ask[1]] };
    const right = cols[sol[ask[0]][ask[1]] - 1];
    // şıklar tablodaki gibi renk+şekil
    const ballOpt = (c) => ({ html: S.figSvg(sudokuFig(c)), key: 'c' + c });
    return Q.finish(rng, q, ballOpt(right), rng.shuffle(cols.filter((c) => c !== right)).map(ballOpt), n);
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
