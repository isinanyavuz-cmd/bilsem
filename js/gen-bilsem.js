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

  B.GEN.equiv = function (rng, level) {
    const nT = level <= 1 ? 2 : 3,   /* Orta'da da üç şekil: iki şekille ikinci satır ilkinin tekrarı oluyordu */
      nRows = [0, 1, 2, 2, 3][level], hi = [0, 4, 6, 8, 9][level];
    // artı yok (toplama işaretiyle karışır), yarım daire yok ("iki yarım bir daire" sezgisi); beşgen-altıgen, damla-kalp birlikte gelmez
    const shapes = S.pickShapes(rng, ['circle', 'square', 'triangle', 'star', 'heart', 'hexagon', 'diamond', 'pentagon', 'moon', 'drop'], nT), colors = rng.sample(PAL, nT);
    const figs = shapes.map((s, i) => ({ shape: s, color: colors[i] }));
    const all = multisets(nT, 4);
    let v, rows, ask, T, unit, n, consistent;
    for (let t = 0; ; t++) {
      if (t > 2000) throw new Error('eşitlik sistemi üretilemedi');
      v = Array.from({ length: nT }, () => rng.int(1, hi));
      if (new Set(v).size < nT) continue;
      rows = [];
      let bad = false;
      for (let r = 0; r < nRows && !bad; r++) {
        const left = rng.pick(all.filter((c) => MULTI(c) >= 1 && MULTI(c) <= (level === 1 ? 3 : 4)));
        const rights = all.filter((c) => valueOf(c, v) === valueOf(left, v) && JSON.stringify(c) !== JSON.stringify(left) && !c.some((x, i) => x > 0 && left[i] > 0));
        if (!rights.length) { bad = true; break; }
        rows.push({ left: left, right: rng.pick(rights) });
      }
      if (bad) continue;
      // sorulan: sol tarafın toplamı, hangi şekilden kaç tanedir?
      const qLeft = rng.pick(all.filter((c) => MULTI(c) >= 1 && MULTI(c) <= (level <= 2 ? 3 : 4) && c.filter((x) => x > 0).length <= (level >= 3 ? 2 : 1)));
      // sorulan taraf verilen bir satırın aynısıysa cevap o satırdan okunur: en az bir adım düşünmek gereksin
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      if (rows.some((r) => same(r.left, qLeft) || same(r.right, qLeft))) continue;
      const Tn = valueOf(qLeft, v), cand = [];
      for (let u = 0; u < nT; u++) if (!qLeft[u] && Tn % v[u] === 0 && Tn / v[u] >= 2 && Tn / v[u] <= 12) cand.push(u);
      if (!cand.length) continue;
      const u = rng.pick(cand);
      // her değer üçlüsü (1..14) satırları sağlıyorsa sorulan sayı aynı mı?
      const answers = new Set(), good = [];
      const tri = (vv) => {
        if (rows.every((r) => valueOf(r.left, vv) === valueOf(r.right, vv))) {
          const tt = valueOf(qLeft, vv);
          answers.add(tt % vv[u] === 0 ? tt / vv[u] : -1);
          good.push(vv.slice());
        }
      };
      const rec = (i, cur) => { if (i === nT) { tri(cur); return; } for (let x = 1; x <= 14; x++) { cur.push(x); rec(i + 1, cur); cur.pop(); } };
      rec(0, []);
      if (answers.size !== 1 || answers.has(-1)) continue;
      // her satır gerekli olmalı: bir satır atılınca cevap hâlâ tekse o satır boşunadır (aynı satırın tekrarı da böyle yakalanır)
      const needed = rows.every((_, skip) => {
        const rest = rows.filter((__, i) => i !== skip), as = new Set();
        const rec2 = (i, cur) => {
          if (as.size > 1) return;
          if (i === nT) { if (rest.every((r) => valueOf(r.left, cur) === valueOf(r.right, cur))) { const tt = valueOf(qLeft, cur); as.add(tt % cur[u] === 0 ? tt / cur[u] : -1); } return; }
          for (let x = 1; x <= 14; x++) { cur.push(x); rec2(i + 1, cur); cur.pop(); }
        };
        rec2(0, []);
        return as.size > 1;
      });
      if (!needed) continue;
      ask = qLeft; unit = u; T = Tn; n = Tn / v[u]; consistent = good;
      break;
    }
    // en küçük tam sayı çözümü (açıklama için)
    consistent.sort((a, b) => a.reduce((x, y) => x + y, 0) - b.reduce((x, y) => x + y, 0));
    const small = consistent[0], size = 34, gap = 6;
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
    q.meta = { nT: nT, rows: rows, ask: ask, unit: unit, answer: n, small: small };
    const nm = (i) => S.name(figs[i]);
    q.explain = 'Şekillere değer verelim: ' + figs.map((f, i) => S.name(f) + ' = ' + small[i]).join(', ') + '. ' +
      rows.map((r) => valueOf(r.left, small) + ' = ' + valueOf(r.right, small)).join(', ') + ' eşitlikleri bu değerlerle doğru. Sorudaki sol taraf ' + valueOf(ask, small) + ' eder; bir ' + nm(unit) + ' ' + small[unit] + ' olduğu için ' + valueOf(ask, small) + ' ÷ ' + small[unit] + ' = ' + n + ' tane gerekir.';
    return Q.finishNum(rng, q, n, { min: 1, prefer: [n + 1, n - 1, n + 2, MULTI(ask)] });
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
