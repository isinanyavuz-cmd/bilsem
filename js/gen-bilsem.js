/* BİLSEM'in resmî tiplerinden eksik kalanlar: Şekil Şifresi (şifreleme) ve Eşitlik.
   Cevaplar hesaplanır; kural ve eşitlik sistemlerinin tek cevap verdiği üretimde denetlenir. */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q;
  const r1 = S.r1, PAL = S.COLOR_IDS;

  /* ---------- Şekil Şifresi ----------
     Okuma gerektirmez: örnekte her şeklin yerine hangi şeklin yazıldığına bakılır, aynı şifre yeni diziye uygulanır.
     Düzey 3'te şifre aynı şekiller arasında karışır; gizli ters yazma yalnızca (uygulamada kullanılmayan) düzey 4'te vardır, çünkü çocuğa tutarsız görünüyordu. Örnekte tekrar eden bir şekil bulunur; böylece "tersten mi
     yazılıyor" sorusunun tek cevabı olur (kural çıkarımı denetlenir). */
  /* 14 şekil; karışan çiftler (daire-dilimli daire, ay-yarım daire, damla-kalp) aynı soruya girmez (S.pickShapes).
     Beşgen yok: altıgenle karışıyor. */
  const SHAPE_POOL = ['circle', 'square', 'triangle', 'star', 'heart', 'plus', 'hexagon', 'diamond', 'moon', 'drop', 'arrow', 'semi', 'pac', 'flag'];
  /* Doğa resimleri (js/nesne.js). Yıldız ve ay yok: aynı adlı şekillerle karışır. */
  const NATURE = ['gunes', 'bulut', 'simsek', 'yaprak', 'cicek', 'agac', 'cam', 'kar', 'mantar'];
  /* örnek (ex) ile şifreli satır (coded) için hangi yönün (ters ya da düz) bir eşleme olarak tutarlı olduğu */
  function cipherFits(ex, coded, rev) {
    const m = {};
    for (let i = 0; i < ex.length; i++) {
      const c = coded[rev ? ex.length - 1 - i : i];
      if (m[ex[i]] != null && m[ex[i]] !== c) return false;
      m[ex[i]] = c;
    }
    return true;
  }

  B.GEN.cipher = function (rng, level) {
    const m = [0, 3, 4, 5, 5][level], rev = level >= 4, within = level >= 3;   // within: şifre aynı şekiller arasında dönüşür
    const exLen = m + 1, tLen = m;
    // tüm şekiller: 0..m-1 giriş, (within ise aynıları) yoksa m..2m-1 çıkış
    const nSym = within ? m : 2 * m, colors = S.COLOR_IDS;
    const cols = rng.shuffle(colors.slice());
    // hava-doğa sembolleri (MEB "Sembollerle Kodlama"): Kolay/Orta'da doğa resmi -> şekil, Zor'da doğa resimleri kendi arasında
    const nature = rng.chance(level === 1 ? 0.3 : 0.35);
    let all;
    if (nature && within) all = S.Obj.pick(rng, NATURE, m).map((id) => ({ obj: id }));
    else {
      const shapes = S.pickShapes(rng, SHAPE_POOL, nature ? m : nSym);
      all = shapes.map((sh, i) => ({ shape: sh, color: cols[i % cols.length] }));
      if (nature) all = S.Obj.pick(rng, NATURE, m).map((id) => ({ obj: id })).concat(all);
    }
    let f, ex, target;
    for (let t = 0; ; t++) {
      if (t > 500) throw new Error('şekil şifresi üretilemedi');
      if (within) {
        f = rng.shuffle(Array.from({ length: m }, (_, i) => i));
        if (f.some((v, i) => v === i)) continue;
      } else f = rng.shuffle(Array.from({ length: m }, (_, i) => m + i));
      ex = rng.shuffle(Array.from({ length: m }, (_, i) => i).concat([rng.int(0, m - 1)]));
      target = Array.from({ length: tLen }, () => rng.int(0, m - 1));
      if (new Set(target).size < Math.min(3, m) || new Set(target).size === m && level > 2 && rng.chance(0.4)) continue;
      const exCode0 = ex.map((k) => f[k]), exCode = rev ? exCode0.slice().reverse() : exCode0;
      if (!cipherFits(ex, exCode, rev) || cipherFits(ex, exCode, !rev)) continue;
      if (ex.join() === target.join()) continue;
      break;
    }
    const coded0 = ex.map((k) => f[k]), exCode = rev ? coded0.slice().reverse() : coded0;
    const enc = (seq, r) => { const o = seq.map((k) => f[k]); return r ? o.reverse() : o; };
    const answer = enc(target, rev);
    const cs = level >= 3 ? 40 : 46, g = 6, ink = (i) => all[i];
    const row = (seq, y, coded) => seq.map((k, i) => S.tile(8 + i * (cs + g), y, cs, coded ? { tone: 'purple' } : {}) + S.figAt(ink(k), 8 + i * (cs + g) + 4, y + 4, cs - 8)).join('');
    const W = Math.max(exLen, tLen) * (cs + g) + 16 - g;
    const pad = (n) => (W - (n * (cs + g) - g + 16)) / 2;       // satırı ortala
    const place = (n, svg) => '<g transform="translate(' + pad(n) + ' 0)">' + svg + '</g>';
    const arrow = (y) => S.arrow(W / 2, y + 1, W / 2, y + 17, { w: S.STIL.W.line, head: 9 });
    const y2 = 20 + cs + 24;
    const inner = S.label(W / 2, 10, 'şifre', 14) + place(exLen, row(ex, 20)) + arrow(20 + cs + 4) + place(exLen, row(exCode, y2, true)) +
      S.label(W / 2, y2 + cs + 22, 'aynı şifre', 14) + place(tLen, row(target, y2 + cs + 32)) + arrow(y2 + cs + 32 + cs + 4) +
      place(tLen, target.map((_, i) => S.qtile(8 + i * (cs + g), y2 + 2 * cs + 32 + 28, cs)).join(''));
    const q = { stem: S.svg(W, y2 + 2 * cs + 32 + 28 + cs + 8, inner, { maxW: Math.min(W * 1.2, 360) }) };
    const fromW = nature ? 'resimler' : 'şekiller', toW = nature && within ? 'resimlere' : 'şekillere';
    q.prompt = 'Şifrede üstteki ' + fromW + ' alttaki ' + toW + ' dönüşüyor.' + (rev ? ' Dikkat: şifreli satırda sıra da değişmiş olabilir.' : '') + ' Aynı şifreyle alttaki ' + fromW + ' nasıl yazılır?';
    q.speech = 'Şifreyi bul. Üstteki ' + fromW + ' alttaki ' + toW + ' dönüşüyor. Aynı şifreyle, alttaki ' + fromW + ' nasıl yazılır?';
    q.meta = { rev: rev, f: f, ex: ex, exCode: exCode, target: target, answer: answer, all: all, nature: nature };
    const pairs = [], seen = new Set();
    ex.forEach((k) => { if (!seen.has(k)) { seen.add(k); pairs.push(S.name(ink(k)) + ' yerine ' + S.name(ink(f[k]))); } });
    q.explain = 'Örnekte ' + pairs.join(', ') + ' yazılmış.' + (rev ? ' Şifreli satır ayrıca tersten yazılmış: sonuncu şekil başa gelmiş.' : '') +
      ' Aynı kuralı uygula: ' + answer.map((k) => S.name(ink(k))).join(', ') + '.';
    const key = (seq) => 'c' + seq.map((k) => String.fromCharCode(97 + k)).join('');
    const mk = (seq) => ({ html: S.svg(tLen * (46 + 6) + 2, 54, seq.map((k, i) => S.tile(4 + i * 52, 4, 46) + S.figAt(ink(k), 8 + i * 52, 8, 38)).join(''), { cls: 'opt-svg opt-svg-row' }), key: key(seq) });
    const outs = Array.from(new Set(f));
    const muts = [];
    muts.push(enc(target, !rev));                                   // ters/düz yanlış anlama
    for (let i = 0; i < tLen - 1; i++) if (answer[i] !== answer[i + 1]) { const x = answer.slice(); x[i] = answer[i + 1]; x[i + 1] = answer[i]; muts.push(x); }
    for (let i = 0; i < tLen; i++) outs.forEach((o) => { if (o !== answer[i]) { const x = answer.slice(); x[i] = o; muts.push(x); } });
    const nud = (from) => {
      const x = from.slice(), i = rng.int(0, tLen - 1);
      if (rng.chance(0.4) && i < tLen - 1) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } else x[i] = rng.pick(outs.filter((o) => o !== x[i]));
      return x;
    };
    const wrong = Q.spread(rng, answer, nud, key, { pool: rng.shuffle(muts).slice(0, 4) }).concat(rng.shuffle(muts));
    return Q.finish(rng, q, mk(answer), wrong.map(mk));
  };

  /* ---------- Eşitlik ---------- */
  const MULTI = (counts) => counts.reduce((a, c) => a + c, 0);
  const valueOf = (counts, v) => counts.reduce((a, c, i) => a + c * v[i], 0);
  /* sayı vektörlerini küçükten büyüğe tarar: ürün: tüm (c0..cn) boyları ≤ max toplam */
  function multisets(nT, maxTotal) {
    const out = [];
    const go = (i, left, cur) => {
      if (i === nT) { if (MULTI(cur) > 0) out.push(cur.slice()); return; }
      for (let c = 0; c <= left; c++) { cur.push(c); go(i + 1, left - c, cur); cur.pop(); }
    };
    go(0, maxTotal, []);
    return out;
  }

  /* Eşitlik sistemi sağlam mı: değerler 1..14 arasında tarandığında sorulan sayı tek mi, verilen her satır gerekli mi?
     Sağlamsa satırları sağlayan değer listesini (toplamı en küçük olan başta) döndürür, değilse null. */
  function eqCheck(nT, rows, ask, u) {
    const fits = (rs, vv) => rs.every((r) => valueOf(r.left, vv) === valueOf(r.right, vv));
    const scan = (rs, stopAt) => {
      const as = new Set(), good = [];
      const rec = (i, cur) => {
        if (as.size >= stopAt) return;
        if (i === nT) { if (fits(rs, cur)) { const tt = valueOf(ask, cur); as.add(tt % cur[u] === 0 ? tt / cur[u] : -1); good.push(cur.slice()); } return; }
        for (let x = 1; x <= 14; x++) { cur.push(x); rec(i + 1, cur); cur.pop(); }
      };
      rec(0, []);
      return { as: as, good: good };
    };
    const all = scan(rows, Infinity);
    if (all.as.size !== 1 || all.as.has(-1)) return null;
    // bir satır atılınca cevap hâlâ tekse o satır boşunadır (aynı satırın tekrarı da böyle yakalanır)
    if (!rows.every((_, skip) => scan(rows.filter((__, i) => i !== skip), 2).as.size > 1)) return null;
    return all.good.sort((x, y) => MULTI(x) - MULTI(y));
  }
  const sameSide = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* Kolay ve (uygulamada kullanılmayan) 4. kademe: rastgele eşitlik sistemi. Kolay tek eşitlik, iki şekil.
     4. kademe eski Zor'dur: üç bilinmeyenli iki eşitlik, sadeleştirme ve kesirli oran isteyebilir (3. sınıf için ağır). */
  function eqRandom(rng, level) {
    const easy = level <= 1, nT = easy ? 2 : 3, nRows = easy ? 1 : 2, hi = easy ? 4 : 8;
    const all = multisets(nT, 4);
    for (let t = 0; t < 4000; t++) {
      const v = Array.from({ length: nT }, () => rng.int(1, hi));
      if (new Set(v).size < nT) continue;
      const rows = [];
      for (let r = 0; r < nRows; r++) {
        const left = rng.pick(all.filter((c) => MULTI(c) >= 1 && MULTI(c) <= (easy ? 3 : 4)));
        const rights = all.filter((c) => valueOf(c, v) === valueOf(left, v) && !sameSide(c, left) && !c.some((x, i) => x > 0 && left[i] > 0));
        if (!rights.length) break;
        rows.push({ left: left, right: rng.pick(rights) });
      }
      if (rows.length < nRows) continue;
      const ask = rng.pick(all.filter((c) => MULTI(c) >= 1 && MULTI(c) <= (easy ? 3 : 4) && c.filter((x) => x > 0).length <= (easy ? 1 : 2)));
      const Tn = valueOf(ask, v), cand = [];
      for (let u = 0; u < nT; u++) if (!ask[u] && Tn % v[u] === 0 && Tn / v[u] >= 2 && Tn / v[u] <= 12) cand.push(u);
      if (!cand.length) continue;
      return { nT: nT, rows: rows, ask: ask, unit: rng.pick(cand) };
    }
    throw new Error('eşitlik sistemi üretilemedi');
  }

  /* Orta ve Zor (2026-12-09): zorluk hesaptan değil, yerine koyma adımından gelir. Bütün şekiller birim şeklin tam katıdır;
     kesirli oran ve iki yandan şekil silme yoktur.
     Orta 'zincir': A = B'ler, B = C'ler; A kaç C? (bir yerine koyma, sonra çarpma)
     Zor 'toplam': A ve C ayrı ayrı B cinsinden; sorulan tarafta ikisi birden
         'katman': C = A ile B'ler, A = B'ler; C'yi bulmak için önce A yerine konur
         'cikar' : A ile B birlikte C'ler eder, B = C'ler; A'yı bulmak için B'nin payı çıkarılır
     Şekil sırası: 0 = A, 1 = B, 2 = C. w: her şeklin birim şekil cinsinden değeri (açıklama için). */
  function eqPlan(rng, level) {
    const side = (a, b, c) => [a, b, c];
    const row = (l, r) => (rng.chance(0.5) ? { left: l, right: r } : { left: r, right: l });
    if (level === 2) {
      // önce cevap seçilir (4, 6, 8, 9, 12 eşit olasılıkla), sonra ona uyan zincir: yoksa cevapların yarıdan çoğu 12 olurdu
      const combos = [];
      for (let a = 2; a <= 4; a++) for (let b = 2; b <= 4; b++) for (let c = 1; c <= 3; c++) if (a * b * c <= 12) combos.push([a, b, c]);
      const target = rng.pick([4, 6, 8, 9, 12]), pickC = rng.pick(combos.filter((x) => x[0] * x[1] * x[2] === target));
      const k1 = pickC[0], k2 = pickC[1], m = pickC[2];
      const s1 = k1 === 2 && rng.chance(0.3) ? 2 : 1, s2 = k2 === 2 && rng.chance(0.3) ? 2 : 1;
      return { kind: 'zincir', k1: k1, k2: k2, s1: s1, s2: s2, unit: 2, w: [k1 * k2, k2, 1],
        rows: [row(side(s1, 0, 0), side(0, s1 * k1, 0)), row(side(0, s2, 0), side(0, 0, s2 * k2))], ask: side(m, 0, 0) };
    }
    const kind = rng.pick(['toplam', 'katman', 'cikar']);
    if (kind === 'toplam') {
      const k1 = rng.int(2, 4), k2 = rng.int(2, 4), a = rng.int(1, 2), c = rng.int(1, 2);
      return { kind: kind, k1: k1, k2: k2, unit: 1, w: [k1, 1, k2], rows: [row(side(1, 0, 0), side(0, k1, 0)), row(side(0, 0, 1), side(0, k2, 0))], ask: side(a, 0, c) };
    }
    if (kind === 'katman') {
      const k1 = rng.int(2, 3), j = rng.int(1, 2), c = rng.int(1, 2), a = rng.int(0, 1);
      return { kind: kind, k1: k1, j: j, unit: 1, w: [k1, 1, k1 + j], rows: [row(side(1, 0, 0), side(0, k1, 0)), row(side(0, 0, 1), side(1, j, 0))], ask: side(a, 0, c) };
    }
    // A ile B birlikte 5 C; B = 2 ya da 3 C (üç şekil de farklı ağırlıkta kalsın diye toplam 5)
    const j = rng.int(2, 3), t = 5, a = rng.int(1, 3), b = rng.int(0, 1);
    return { kind: kind, j: j, t: t, unit: 2, w: [t - j, j, 1], rows: [row(side(1, 1, 0), side(0, 0, t)), row(side(0, 1, 0), side(0, 0, j))], ask: side(a, b, 0) };
  }

  B.GEN.equiv = function (rng, level) {
    const planned = level === 2 || level === 3, nT = planned ? 3 : level <= 1 ? 2 : 3;
    // artı yok (toplama işaretiyle karışır), yarım daire yok ("iki yarım bir daire" sezgisi); beşgen-altıgen, damla-kalp birlikte gelmez
    const shapes = S.pickShapes(rng, ['circle', 'square', 'triangle', 'star', 'heart', 'hexagon', 'diamond', 'pentagon', 'moon', 'drop'], nT), colors = rng.sample(PAL, nT);
    const figs = shapes.map((s, i) => ({ shape: s, color: colors[i] }));
    let P, consistent;
    for (let t = 0; ; t++) {
      if (t > 400) throw new Error('eşitlik sistemi üretilemedi');
      P = planned ? eqPlan(rng, level) : eqRandom(rng, level);
      if (planned && new Set(P.w).size < nT) continue;          // iki şekil aynı ağırlıkta olmasın
      const n0 = valueOf(P.ask, planned ? P.w : [1, 1, 1]);
      if (planned && (n0 < 2 || n0 > 12 || MULTI(P.ask) > 4)) continue;
      // sorulan taraf verilen bir satırın aynısıysa cevap o satırdan okunur: en az bir adım düşünmek gereksin
      // (zincirde A = B'ler satırı varken "A kaç C?" sorulabilir: cevap o satırda yazmıyor)
      const reads = (x, y) => sameSide(x, P.ask) && (!planned || y[P.unit] === MULTI(y));
      if (P.rows.some((r) => reads(r.left, r.right) || reads(r.right, r.left))) continue;
      consistent = eqCheck(nT, P.rows, P.ask, P.unit);
      if (consistent) break;
    }
    const rows = P.rows, ask = P.ask, unit = P.unit, small = consistent[0], n = valueOf(ask, small) / small[unit];
    const size = 34, gap = 6;
    const items = (counts) => { const a = []; counts.forEach((c, i) => { for (let k = 0; k < c; k++) a.push(i); }); return a; };
    const width = (list) => list.length * (size + gap);
    const eq = (x, y) => S.label(x, y, '=', 34);
    const maxL = Math.max.apply(null, rows.map((r) => width(items(r.left))).concat([width(items(ask))])), maxR = Math.max.apply(null, rows.map((r) => width(items(r.right))).concat([size + 12 + size + gap]));
    const W = 16 + maxL + 40 + maxR, rowH = size + 18, H = 12 + (rows.length + 1) * rowH;
    let inner = '';
    const drawList = (list, x, y) => list.map((i, k) => S.figAt(figs[i], x + k * (size + gap), y, size)).join('');
    rows.forEach((r, ri) => {
      const y = 10 + ri * rowH;
      inner += drawList(items(r.left), 8 + maxL - width(items(r.left)), y) + eq(8 + maxL + 20, y + size / 2) + drawList(items(r.right), 8 + maxL + 40, y);
    });
    const yq = 10 + rows.length * rowH + 6;
    inner += S.dash('M8 ' + (yq - 8) + 'H' + (W - 8), { soft: true, w: S.STIL.W.thin, dash: '6 6' }) +
      drawList(items(ask), 8 + maxL - width(items(ask)), yq) + eq(8 + maxL + 20, yq + size / 2) + S.qtile(8 + maxL + 40, yq - 3, size + 6) + S.figAt(figs[unit], 8 + maxL + 40 + size + 12, yq, size);
    const q = { stem: S.svg(W, H + 14, inner, { maxW: Math.min(W * 1.25, 420) }) };
    q.prompt = 'Aynı şekiller hep aynı ağırlıkta. Son eşitlikte soru işaretinin yerine kaç tane gelmeli?';
    q.meta = { nT: nT, rows: rows, ask: ask, unit: unit, answer: n, small: small, kind: P.kind || 'serbest' };
    const nm = (i) => S.name(figs[i]), U = nm(unit);
    // "bir X = k Y" (satır iki katıyla verildiyse önce yarıya indirilir)
    const one = (x, k, y, s) => (s > 1 ? s + ' ' + nm(x) + ' = ' + s * k + ' ' + nm(y) + ', yani bir ' + nm(x) + ' = ' + k + ' ' + nm(y) + '. ' : 'Bir ' + nm(x) + ' = ' + k + ' ' + nm(y) + '. ');
    // sorulan taraf, birim şekil cinsinden: "2 A ve 1 C var: 2 × 3 + 4 = 10 B"
    const total = (w) => {
      const parts = [], sum = [];
      ask.forEach((c, i) => { if (c) { parts.push(c + ' ' + nm(i)); sum.push(c > 1 ? c + ' × ' + w[i] : String(w[i])); } });
      if (parts.length === 1 && MULTI(ask) === 1) return 'Cevap ' + n + '.';
      return 'Soruda ' + parts.join(' ve ') + ' var: ' + sum.join(' + ') + ' = ' + n + ' ' + U + '.';
    };
    const prefer = [n + 1, n - 1, n + 2, MULTI(ask)];
    if (P.kind === 'zincir') {
      q.explain = one(0, P.k1, 1, P.s1) + one(1, P.k2, 2, P.s2) + 'Her ' + nm(1) + ' yerine ' + P.k2 + ' ' + U + ' koy: bir ' + nm(0) + ' = ' + P.k1 + ' × ' + P.k2 + ' = ' + P.w[0] + ' ' + U + '. ' + total(P.w);
      prefer.push(P.k1 + P.k2, ask[0] * P.k1, ask[0] * P.k2);          // çarpmak yerine toplamak, tek eşitlikte kalmak
    } else if (P.kind === 'toplam') {
      q.explain = one(0, P.k1, 1) + one(2, P.k2, 1) + total(P.w);
      prefer.push(P.k1 + P.k2, ask[0] * P.k1, ask[2] * P.k2);
    } else if (P.kind === 'katman') {
      q.explain = one(0, P.k1, 1) + 'Bir ' + nm(2) + ' = bir ' + nm(0) + ' ve ' + P.j + ' ' + U + '; ' + nm(0) + ' yerine ' + P.k1 + ' ' + U + ' koy: ' + P.k1 + ' + ' + P.j + ' = ' + P.w[2] + ' ' + U + '. ' + total(P.w);
      prefer.push(ask[2] * P.k1, ask[2] * (P.j + 1), P.w[2]);
    } else if (P.kind === 'cikar') {
      q.explain = one(1, P.j, 2) + 'Bir ' + nm(0) + ' ile bir ' + nm(1) + ' birlikte ' + P.t + ' ' + U + ' ediyor. ' + 'Bunun ' + P.j + ' tanesi ' + nm(1) + '; kalan ' + P.t + ' − ' + P.j + ' = ' + P.w[0] + ' ' + U + ' bir ' + nm(0) + ' eder. ' + total(P.w);
      prefer.push(ask[0] * P.t, ask[0] * P.j, P.t);
    } else {
      // tek eşitlik (Kolay): sorulan şeklin bir tanesi kaç birim eder?
      const r = rows[0], x = ask.findIndex((c) => c > 0), sx = r.left[x] ? r.left : r.right, su = sx === r.left ? r.right : r.left;
      if (level <= 1 && sx[x] === MULTI(sx) && su[unit] === MULTI(su) && su[unit] % sx[x] === 0) {
        const k = su[unit] / sx[x];
        q.explain = one(x, k, unit, sx[x]) + (ask[x] > 1 ? 'Soruda ' + ask[x] + ' ' + nm(x) + ' var: ' + ask[x] + ' × ' + k + ' = ' + n + ' ' + U + '.' : 'Cevap ' + n + '.');
      } else {
        q.explain = 'Şekillere değer verelim: ' + figs.map((f, i) => S.name(f) + ' = ' + small[i]).join(', ') + '. ' +
          rows.map((rr) => valueOf(rr.left, small) + ' = ' + valueOf(rr.right, small)).join(', ') + ' eşitlikleri bu değerlerle doğru. Sorudaki sol taraf ' + valueOf(ask, small) + ' eder; bir ' + U + ' ' + small[unit] + ' olduğu için ' + valueOf(ask, small) + ' ÷ ' + small[unit] + ' = ' + n + ' tane gerekir.';
      }
    }
    return Q.finishNum(rng, q, n, { min: 1, prefer: prefer });
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
