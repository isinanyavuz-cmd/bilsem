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


  /* ---------- Yarım kareli parçalar (üçüncü dalga, 2026-12-06) ----------
     Her kare köşegenleriyle dört çeyrek üçgene bölünür: q 0 üst, 1 sağ, 2 alt, 3 sol. Bir karede ya dört çeyreğin
     hepsi (tam kare) ya da yan yana iki çeyrek (köşegenden kesik yarım kare, dik üçgen) bulunur. Parçalar kare ve yarım
     karelerden oluşur; bütünde eğik kenarlar çıkar, iki yarım kare bir kare eder. Çözücü parçaları döndürüp çevirerek dener. */
  const qk = (t) => t[0] + ',' + t[1] + ',' + t[2];
  function qnorm(ts) {
    const r0 = Math.min.apply(null, ts.map((t) => t[0])), c0 = Math.min.apply(null, ts.map((t) => t[1]));
    return ts.map((t) => [t[0] - r0, t[1] - c0, t[2]]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  }
  const qsig = (ts) => qnorm(ts).map(qk).join(';');
  const qrot = (ts) => qnorm(ts.map((t) => [t[1], -t[0], (t[2] + 1) % 4]));          // saat yönünde çeyrek tur
  const qflip = (ts) => qnorm(ts.map((t) => [t[0], -t[1], [0, 3, 2, 1][t[2]]]));
  function qvariants(ts) {
    const out = [], seen = new Set();
    let x = qnorm(ts);
    for (let m = 0; m < 2; m++) { for (let k = 0; k < 4; k++) { const s = qsig(x); if (!seen.has(s)) { seen.add(s); out.push(x); } x = qrot(x); } x = qflip(x); }
    return out;
  }
  /* hücre -> çeyrek kümesi (bit maskesi) */
  function qcells(ts) {
    const m = new Map();
    ts.forEach((t) => { const k = t[0] + ',' + t[1]; m.set(k, (m.get(k) || 0) | (1 << t[2])); });
    return m;
  }
  const HALVES = [3, 6, 12, 9];   // yan yana iki çeyrek: üst+sağ, sağ+alt, alt+sol, sol+üst
  const wellFormed = (ts) => Array.from(qcells(ts).values()).every((v) => v === 15 || HALVES.indexOf(v) >= 0);
  /* çeyrek komşuları: aynı karede yandaki iki çeyrek, komşu karede karşı çeyrek */
  function qnbrs(t) {
    const d = [[-1, 0], [0, 1], [1, 0], [0, -1]][t[2]];
    return [[t[0], t[1], (t[2] + 1) % 4], [t[0], t[1], (t[2] + 3) % 4], [t[0] + d[0], t[1] + d[1], (t[2] + 2) % 4]];
  }
  function qconnected(ts) {
    const set = new Set(ts.map(qk)), seen = new Set([qk(ts[0])]), st = [ts[0]];
    while (st.length) qnbrs(st.pop()).forEach((n) => { const k = qk(n); if (set.has(k) && !seen.has(k)) { seen.add(k); st.push(n); } });
    return seen.size === ts.length;
  }
  function qtiles(shape, vars) {
    const ts = qnorm(shape), set = new Set(ts.map(qk)), used = new Set(), done = vars.map(() => false);
    if (vars.reduce((a, v) => a + v[0].length, 0) !== ts.length) return false;
    const go = () => {
      const first = ts.find((t) => !used.has(qk(t)));
      if (!first) return true;
      for (let i = 0; i < vars.length; i++) {
        if (done[i]) continue;
        for (const v of vars[i]) for (const a of v) {
          if (a[2] !== first[2]) continue;
          const dr = first[0] - a[0], dc = first[1] - a[1], put = v.map((t) => [t[0] + dr, t[1] + dc, t[2]]);
          if (!put.every((t) => set.has(qk(t)) && !used.has(qk(t)))) continue;
          put.forEach((t) => used.add(qk(t))); done[i] = true;
          if (go()) return true;
          done[i] = false; put.forEach((t) => used.delete(qk(t)));
        }
      }
      return false;
    };
    return go();
  }
  const full = (cells) => [].concat.apply([], cells.map((p) => [0, 1, 2, 3].map((q) => [p[0], p[1], q])));
  const halfOf = (r, c, mask) => [0, 1, 2, 3].filter((q) => mask & (1 << q)).map((q) => [r, c, q]);
  const qdims = (ts) => [Math.max.apply(null, ts.map((t) => t[0])) + 1, Math.max.apply(null, ts.map((t) => t[1])) + 1];
  /* çizim: her kare (tam ya da yarım) bir kil çokgen */
  function drawQ(ts, color, x, y, c) {
    let out = '';
    qcells(ts).forEach((mask, k) => {
      const rc = k.split(',').map(Number), X = x + rc[1] * c, Y = y + rc[0] * c, e = c * 0.05;
      const TL = [X + e, Y + e], TR = [X + c - e, Y + e], BR = [X + c - e, Y + c - e], BL = [X + e, Y + c - e];
      const pts = mask === 15 ? [TL, TR, BR, BL] : { 3: [TL, TR, BR], 6: [TR, BR, BL], 12: [BR, BL, TL], 9: [BL, TL, TR] }[mask];
      out += S.polyBlock(pts, color, { lip: c * 0.08 });
    });
    return out;
  }
  /* Bütün + iki parça: kareli şekil iki parçaya bölünür; sınırdaki 1-2 kare köşegenden ikiye kesilip yarıları iki parçaya
     dağıtılır, Zor'da ayrıca bir dış kare yarıya indirilir (eğik dış kenar). */
  function halfPuzzle(rng, level) {
    const N = level === 2 ? 3 : 4, area = level === 2 ? [4, 5] : [5, 7];
    for (let t = 0; t < 400; t++) {
      const cells = growShape(rng, N, rng.int(area[0], area[1])), parts = split(rng, cells, 2, 2);
      if (!parts) continue;
      const own = new Map();
      parts.forEach((p, i) => p.forEach((c) => own.set(ck(c), i)));
      const P = [full(parts[0]), full(parts[1])];
      const drop = (i, r, c) => { P[i] = P[i].filter((x) => !(x[0] === r && x[1] === c)); };
      // sınır karesini kes: karenin bir yarısı komşu parçaya geçer
      const cuts = rng.int(1, level === 2 ? 1 : 2);
      let ok = true;
      for (let k = 0; k < cuts && ok; k++) {
        const opts = [];
        cells.forEach((p) => N4.forEach((d, di) => {
          const q = [p[0] + d[0], p[1] + d[1]];
          if (own.has(ck(q)) && own.get(ck(q)) !== own.get(ck(p)) && P[own.get(ck(p))].filter((x) => x[0] === p[0] && x[1] === p[1]).length === 4) opts.push([p, di]);
        }));
        if (!opts.length) { ok = false; break; }
        const pick = rng.pick(opts), p = pick[0], side = [2, 0, 1, 3][pick[1]];   // N4: aşağı, yukarı, sağ, sol -> çeyrek 2, 0, 1, 3
        const mask = rng.pick(HALVES.filter((h) => h & (1 << side))), i = own.get(ck(p));
        drop(i, p[0], p[1]);
        P[i] = P[i].concat(halfOf(p[0], p[1], 15 - mask));
        P[1 - i] = P[1 - i].concat(halfOf(p[0], p[1], mask));
      }
      if (!ok) continue;
      // dış kenardaki tam bir (Zor'da bazen iki) karenin yarısını at: bütünde eğik dış kenar olur. Yoksa doğru şık
      // "eğik kenarı olmayan tek şekil" olarak ele veriyordu
      for (let k = level >= 3 ? rng.int(1, 2) : 1; k > 0 && ok; k--) {
        const outer = [];
        cells.forEach((p) => N4.forEach((d, di) => { if (!own.has(ck([p[0] + d[0], p[1] + d[1]]))) outer.push([p, [2, 0, 1, 3][di]]); }));
        const o = rng.pick(outer), i = own.get(ck(o[0]));
        if (P[i].filter((x) => x[0] === o[0][0] && x[1] === o[0][1]).length !== 4) { ok = false; break; }
        drop(i, o[0][0], o[0][1]);
        P[i] = P[i].concat(halfOf(o[0][0], o[0][1], rng.pick(HALVES.filter((h) => !(h & (1 << o[1]))))));
      }
      if (!ok) continue;
      if (!P.every((p) => qconnected(p) && wellFormed(p))) continue;
      const forms = P.map((p) => qvariants(p).map(qsig).sort()[0]);
      if (forms[0] === forms[1]) continue;
      const whole = qnorm(P[0].concat(P[1]));
      // çözüm resmi için parçaların bütündeki yeri (ayrı ayrı normalleştirilince üst üste biniyordu)
      const u = P[0].concat(P[1]), r0 = Math.min.apply(null, u.map((t) => t[0])), c0 = Math.min.apply(null, u.map((t) => t[1]));
      const placed = P.map((p) => p.map((t) => [t[0] - r0, t[1] - c0, t[2]]));
      return { whole: whole, pieces: P.map(qnorm), placed: placed };
    }
    throw new Error('yarım kareli bulmaca üretilemedi');
  }
  /* çeldirici: bir yarım kareyi başka yere taşı ya da kesik yönünü çevir; çeyrek sayısı aynı kalır */
  function qnudge(rng, ts, M) {
    const cm = qcells(ts), keys = Array.from(cm.keys());
    for (let t = 0; t < 30; t++) {
      // yarım kareler önce: yarım kare sayısı azalan çeldiriciler de çıksın ("en az üçgenli şekil" doğruyu ele vermesin)
      const hk = keys.filter((kk) => cm.get(kk) !== 15), k = hk.length && rng.chance(0.6) ? rng.pick(hk) : rng.pick(keys), mask = cm.get(k);
      const m = new Map(cm);
      if (mask !== 15 && rng.chance(0.4)) {
        m.set(k, rng.pick(HALVES.filter((h) => h !== mask)));       // kesik başka köşegende / başka yöne
      } else {
        // yarım kare kadar çeyreği çıkar, başka bir karenin boş yarısına ekle
        if (mask === 15) m.set(k, rng.pick(HALVES)); else m.delete(k);
        const fr = [];
        m.forEach((v, kk) => {
          const p = kk.split(',').map(Number);
          if (v !== 15 && kk !== k) for (let w = 0; w < 4; w++) fr.push([p[0], p[1], 15]);
          N4.forEach((d) => { const q = [p[0] + d[0], p[1] + d[1]]; if (!m.has(q[0] + ',' + q[1]) && q.join(',') !== k) fr.push([q[0], q[1], rng.pick(HALVES)]); });
        });
        const to = rng.pick(fr), tk = to[0] + ',' + to[1];
        m.set(tk, to[2]);
      }
      let out = [];
      m.forEach((v, kk) => { const p = kk.split(',').map(Number); out = out.concat(halfOf(p[0], p[1], v)); });
      if (out.length !== ts.length || !qconnected(out) || !wellFormed(out)) continue;
      const D = qdims(qnorm(out));
      if (Math.max(D[0], D[1]) > M) continue;
      return qnorm(out);
    }
    return null;
  }
  function halfParts(rng, level) {
    const M = level === 2 ? 4 : 5;
    let Z, cands;
    for (let t = 0; ; t++) {
      if (t > 60) throw new Error('yarım kareli çeldirici bulunamadı');
      Z = halfPuzzle(rng, level);
      const pv = Z.pieces.map(qvariants), seen = new Set(qvariants(Z.whole).map(qsig));
      cands = [];
      for (let i = 0; i < 120 && cands.length < 8; i++) {
        const x = qnudge(rng, rng.chance(0.7) || !cands.length ? Z.whole : rng.pick(cands), M);
        if (!x) continue;
        const vs = qvariants(x).map(qsig);
        if (vs.some((s) => seen.has(s))) continue;
        vs.forEach((s) => seen.add(s));
        if (qtiles(x, pv)) continue;
        cands.push(x);
      }
      if (cands.length >= 4) break;
    }
    const turn = level >= 3;
    const opt = (ts, k) => {
      let x = qnorm(ts);
      for (let i = 0; i < k; i++) x = qrot(x);
      const D = qdims(x), c = 84 / M, ox = 50 - (D[1] * c) / 2, oy = 48 - (D[0] * c) / 2;
      return { html: S.svg(100, 100, drawQ(x, WHOLE, ox, oy, c), { cls: 'opt-svg' }), key: 'h' + qsig(x).replace(/;/g, '|'), halves: Array.from(qcells(x).values()).filter((v) => v !== 15).length };
    };
    const cs = 30, shown = Z.pieces.map((p) => (turn ? (() => { let x = p; for (let i = rng.int(1, 3); i > 0; i--) x = qrot(x); return x; })() : p));
    const colors = rng.sample(PIECE_COLORS.filter((c) => c !== 'green'), 2);
    let x = 8, inner = '';
    const H = Math.max.apply(null, shown.map((p) => qdims(p)[0])) * cs, y0 = 10;
    shown.forEach((p, i) => {
      const D = qdims(p);
      if (i) { inner += S.label(x + 10, y0 + H / 2, '+', 26); x += 22; }
      inner += drawQ(p, colors[i], x, y0 + (H - D[0] * cs) / 2, cs);
      x += D[1] * cs + 4;
    });
    inner += S.label(x + 12, y0 + H / 2, '=', 26) + S.qtile(x + 26, y0 + H / 2 - 24, 48);
    const W = x + 26 + 48 + 8;
    const q = { stem: S.svg(W, H + 24, inner, { maxW: Math.min(W * 1.6, 460) }) };
    q.prompt = 'Bu parçalar' + (turn ? ' (döndürülebilir)' : '') + ' boşluk kalmadan birleşince hangi şekil olur?';
    const c2 = 14, Dw = qdims(Z.whole);
    const sol = S.svg(Dw[1] * c2 + 8, Dw[0] * c2 + 8, Z.placed.map((p, i) => drawQ(p, colors[i], 4, 4, c2)).join(''), { cls: 'ex-svg' });
    q.explain = 'Parçalar şöyle yerleşir: ' + sol + 'Eğik kenarlar birbirine oturur: iki yarım kare yan yana gelince bir tam kare olur. ' +
      'Öbür şekillerin büyüklüğü aynı ama bir yarım kare başka yerde ya da başka yöne bakıyor; parçalar' + (turn ? ', döndürülse bile,' : '') + ' onları tam dolduramaz.';
    q.meta = { mode: 'yarim', whole: Z.whole, pieces: Z.pieces, placed: Z.placed, turn: turn };
    q.sim = 'y' + qvariants(Z.whole).map(qsig).sort()[0];
    const right = opt(Z.whole, turn ? rng.int(0, 3) : 0), few = (d) => d.halves <= right.halves;
    const ds = rng.shuffle(cands).map((cl) => opt(cl, turn ? rng.int(0, 3) : 0));
    return Q.finish(rng, q, right, ds, 4, { need: { ok: few, count: Math.min(ds.filter(few).length, rng.int(1, 2)) } });
  }

  /* ---------- Daire dilimleri ve kare + üçgen (Kolay, üçüncü dalga) ----------
     İki parça, bütündeki yerlerinde (döndürmeden) ayrı ayrı gösterilir. Bütünler 100'lük kutuda; parçaların yolu da
     bütünün koordinatındadır, böylece parça bütündeki yerinden kesilmiş gibi görünür. */
  const ARC = {
    daire: { name: 'daire', d: 'M14 50A36 36 0 1 1 86 50A36 36 0 1 1 14 50Z', parts: [['yarim', 'M14 50A36 36 0 0 1 86 50Z', [14, 14, 86, 50]], ['yarim', 'M14 50A36 36 0 0 0 86 50Z', [14, 50, 86, 86]]] },
    yarim: { name: 'yarım daire', d: 'M14 64A36 36 0 0 1 86 64Z', parts: [['ceyrek', 'M50 64H14A36 36 0 0 1 50 28Z', [14, 28, 50, 64]], ['ceyrek', 'M50 64V28A36 36 0 0 1 86 64Z', [50, 28, 86, 64]]] },
    uc: { name: 'dörtte üçü kalmış daire', d: 'M50 14A36 36 0 0 0 50 86A36 36 0 0 0 86 50H50Z', parts: [['yarim', 'M50 14V86A36 36 0 0 1 50 14Z', [14, 14, 50, 86]], ['ceyrek', 'M50 50H86A36 36 0 0 1 50 86Z', [50, 50, 86, 86]]] },
    kemer: { name: 'kemer', d: 'M24 86V50A26 26 0 0 1 76 50V86Z', parts: [['yarim', 'M24 50A26 26 0 0 1 76 50Z', [24, 24, 76, 50]], ['kare', 'M24 50H76V86H24Z', [24, 50, 76, 86]]] },
    ev: { name: 'ev', d: 'M28 88V44L50 14L72 44V88Z', parts: [['ucgen', 'M28 44L50 14L72 44Z', [28, 14, 72, 44]], ['kare', 'M28 44H72V88H28Z', [28, 44, 72, 88]]] },
    oval: { name: 'oval', d: 'M10 50A40 28 0 1 1 90 50A40 28 0 1 1 10 50Z' },
    damla: { name: 'damla', d: 'M50 12C58 28 78 44 78 62A28 28 0 0 1 22 62C22 44 42 28 50 12Z' },
    ceyrek: { name: 'büyük çeyrek daire', d: 'M22 82V22A60 60 0 0 1 82 82Z' },
  };
  const ARC_GOALS = ['daire', 'yarim', 'uc', 'kemer', 'ev'];
  const arcSet = (id) => (ARC[id].parts ? ARC[id].parts.map((p) => p[0]).sort().join('+') : id);
  function arcParts(rng) {
    const goal = rng.pick(ARC_GOALS), G0 = ARC[goal], colors = rng.sample(PIECE_COLORS.filter((c) => c !== 'green'), 2);
    const opt = (id) => ({ html: S.svg(100, 100, S.pathBlock(ARC[id].d, WHOLE, { lip: 3.5 }), { cls: 'opt-svg' }), key: 'a' + id });
    // parçalar yan yana, her biri bütündeki yönüyle
    let x = 8, inner = '';
    const sc = 1.1, H = 72 * sc, y0 = 10;
    G0.parts.forEach((p, i) => {
      const b = p[2], w = (b[2] - b[0]) * sc, h = (b[3] - b[1]) * sc;
      if (i) { inner += S.label(x + 10, y0 + H / 2, '+', 26); x += 24; }
      inner += '<g transform="translate(' + r1(x - b[0] * sc) + ' ' + r1(y0 + (H - h) / 2 - b[1] * sc) + ') scale(' + sc + ')">' + S.pathBlock(p[1], colors[i], { lip: 3 }) + '</g>';
      x += w + 6;
    });
    inner += S.label(x + 12, y0 + H / 2, '=', 26) + S.qtile(x + 26, y0 + H / 2 - 24, 48);
    const W = x + 26 + 48 + 8;
    const q = { stem: S.svg(W, H + 24, inner, { maxW: Math.min(W * 1.6, 440) }) };
    q.prompt = 'Bu iki parça boşluk kalmadan birleşince hangi şekil olur?';
    const sol = S.svg(60, 60, '<g transform="scale(0.6)">' + G0.parts.map((p, i) => S.pathBlock(p[1], colors[i], { lip: 2 })).join('') + '</g>', { cls: 'ex-svg' });
    q.explain = 'Parçalar şöyle birleşir: ' + sol + 'Bütün bir ' + G0.name + ' olur. Öbür şekilleri bu iki parçayla boşluksuz yapamayız.';
    q.meta = { mode: 'dilim', goal: goal };
    q.sim = 'd' + goal;
    const ds = rng.shuffle(Object.keys(ARC).filter((id) => id !== goal && arcSet(id) !== arcSet(goal))).map(opt);
    return Q.finish(rng, q, opt(goal), ds);
  }

  /* ---------- Tangram parçaları (dördüncü dalga, 2026-12-06) ----------
     Parçalar yarım kare ızgarasında: küçük üçgen (yarım kare), kare, orta üçgen (iki yarım kare), paralelkenar ve büyük
     üçgen. Oranlar gerçek tangramdaki gibi (küçük üçgen 1, kare/orta üçgen/paralelkenar 2, büyük üçgen 4 birim).
     Parçalar rastgele ama derli toplu bir siluette birleştirilir; şıklar iç çizgisiz siluettir (tangram kartı gibi).
     Orta'da büyük ve orta üçgen birlikte gelmez (boyları karışır). Çeldiriciler aynı büyüklükte ve bu parçalarla
     döşenemediği çözücüyle (qtiles) denetlenmiş siluetler. */
  const TAN = {
    kucuk: { name: 'küçük üçgen', q: [[0, 0, 12]] },
    kare: { name: 'kare', q: [[0, 0, 15]] },
    orta: { name: 'orta üçgen', q: [[0, 0, 6], [0, 1, 12]] },
    para: { name: 'paralelkenar', q: [[0, 0, 6], [0, 1, 9]] },
    buyuk: { name: 'büyük üçgen', q: [[0, 0, 12], [1, 0, 15], [1, 1, 12]] },
  };
  const tanQ = (id) => qnorm([].concat.apply([], TAN[id].q.map((t) => halfOf(t[0], t[1], t[2]))));
  /* Çeyrek kümesinin dış çizgisi (iç kenarlar silinir). Delik ya da tek noktada değen köşe varsa null. Birim: c */
  function outline(ts, x, y, c) {
    const P = (r, cc, k) => [[2 * cc, 2 * r], [2 * cc + 2, 2 * r], [2 * cc + 2, 2 * r + 2], [2 * cc, 2 * r + 2]][k];
    const cnt = new Map(), dir = [];
    ts.forEach((t) => {
      const A = P(t[0], t[1], t[2]), Bp = P(t[0], t[1], (t[2] + 1) % 4), C = [2 * t[1] + 1, 2 * t[0] + 1];
      [[A, Bp], [Bp, C], [C, A]].forEach((e) => {
        const k1 = e[0] + '>' + e[1], k2 = e[1] + '>' + e[0];
        cnt.set(k2, (cnt.get(k2) || 0) - 1); cnt.set(k1, (cnt.get(k1) || 0) + 1);
        dir.push(e);
      });
    });
    const next = new Map();
    for (const e of dir) {
      const k = e[0] + '>' + e[1];
      if (cnt.get(k) !== 1) continue;
      const a = String(e[0]);
      if (next.has(a)) return null;                      // aynı köşeden iki kenar: tek noktada değme
      next.set(a, e[1]);
    }
    if (!next.size) return null;
    const start = next.keys().next().value, pts = [];
    let cur = start;
    for (let i = 0; i <= next.size; i++) {
      pts.push(cur.split(',').map(Number));
      cur = String(next.get(cur));
      if (cur === start) break;
    }
    if (pts.length !== next.size) return null;          // birden çok halka: delik
    // aynı doğrultudaki ara köşeleri at
    const out = pts.filter((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
      return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]);
    });
    return 'M' + out.map((p) => r1(x + p[0] * c / 2) + ' ' + r1(y + p[1] * c / 2)).join('L') + 'Z';
  }
  /* parçaları sırayla, öncekilere bir kenarla değecek biçimde yerleştir */
  function tanArrange(rng, ids, maxD) {
    for (let t = 0; t < 300; t++) {
      const used = new Set(), placed = [];
      let ok = true;
      for (const id of ids) {
        const vs = qvariants(tanQ(id));
        let done = false;
        for (let k = 0; k < 60 && !done; k++) {
          const v = rng.pick(vs), dr = placed.length ? rng.int(-2, 3) : 2, dc = placed.length ? rng.int(-2, 3) : 2;
          const put = v.map((q) => [q[0] + dr + 2, q[1] + dc + 2, q[2]]);
          if (put.some((q) => used.has(qk(q)))) continue;
          if (placed.length && !qconnected([].concat.apply(put, placed))) continue;
          put.forEach((q) => used.add(qk(q)));
          placed.push(put);
          done = true;
        }
        if (!done) { ok = false; break; }
      }
      if (!ok) continue;
      const all = [].concat.apply([], placed), D = qdims(qnorm(all));
      if (Math.max(D[0], D[1]) > maxD || all.length / 4 < D[0] * D[1] * 0.5 || !outline(qnorm(all), 0, 0, 1)) continue;
      const r0 = Math.min.apply(null, all.map((q) => q[0])), c0 = Math.min.apply(null, all.map((q) => q[1]));
      return { whole: qnorm(all), placed: placed.map((p) => p.map((q) => [q[0] - r0, q[1] - c0, q[2]])) };
    }
    return null;
  }
  const TAN_SETS = {
    2: [['kucuk', 'kucuk', 'kare'], ['kucuk', 'kucuk', 'orta'], ['kare', 'kucuk', 'kucuk'], ['para', 'kucuk', 'kucuk'], ['orta', 'kare'], ['buyuk', 'kucuk', 'kucuk'], ['orta', 'para'], ['buyuk', 'kare'], ['kare', 'para', 'kucuk']],
    3: [['buyuk', 'orta', 'kucuk', 'kucuk'], ['buyuk', 'kare', 'kucuk', 'kucuk'], ['buyuk', 'para', 'kucuk', 'kucuk'], ['orta', 'kare', 'para'], ['buyuk', 'orta', 'kare'], ['orta', 'kare', 'kucuk', 'kucuk'], ['para', 'kare', 'kucuk', 'kucuk'], ['buyuk', 'orta', 'para']],
  };
  function tanParts(rng, level) {
    const M = 5, maxD = level === 2 ? 3 : 4;
    let ids, Z, cands;
    for (let t = 0; ; t++) {
      if (t > 60) throw new Error('tangram bulmacası üretilemedi');
      ids = rng.pick(TAN_SETS[level]);
      Z = tanArrange(rng, ids, maxD);
      if (!Z) continue;
      const pv = ids.map((id) => qvariants(tanQ(id))), seen = new Set(qvariants(Z.whole).map(qsig));
      cands = [];
      const tryAdd = (x) => {
        if (!x || !outline(x, 0, 0, 1)) return;
        const D = qdims(x);
        if (Math.max(D[0], D[1]) > M) return;
        const vs = qvariants(x).map(qsig);
        if (vs.some((sg) => seen.has(sg))) return;
        vs.forEach((sg) => seen.add(sg));
        if (qtiles(x, pv)) return;
        cands.push(x);
      };
      // başka parça takımıyla kurulmuş aynı büyüklükte siluetler (tangram kartı gibi) ve doğrunun biraz bozulmuşu
      const area = Z.whole.length, others = TAN_SETS[2].concat(TAN_SETS[3]).filter((o) => o.reduce((a, id) => a + tanQ(id).length, 0) === area && o.slice().sort().join() !== ids.slice().sort().join());
      for (let i = 0; i < 12 && others.length && cands.length < 4; i++) { const o = tanArrange(rng, rng.pick(others), maxD); if (o) tryAdd(o.whole); }
      for (let i = 0; i < 120 && cands.length < 8; i++) tryAdd(qnudge(rng, rng.chance(0.7) || !cands.length ? Z.whole : rng.pick(cands), M));
      if (cands.length >= 4) break;
    }
    const turn = level >= 3;
    const halves = (ts) => Array.from(qcells(ts).values()).filter((v) => v !== 15).length;
    const opt = (ts, k) => {
      let x = qnorm(ts);
      for (let i = 0; i < k; i++) x = qrot(x);
      const D = qdims(x), c = 84 / Math.max(4, D[0], D[1]), ox = 50 - (D[1] * c) / 2, oy = 48 - (D[0] * c) / 2;
      return { html: S.svg(100, 100, S.pathBlock(outline(x, ox, oy, c), WHOLE, { lip: 3 }), { cls: 'opt-svg' }), key: 't' + qsig(x).replace(/;/g, '|'), halves: halves(x) };
    };
    const cs = 30, shown = Z.placed.map((p) => { let x = qnorm(p); if (turn) for (let i = rng.int(0, 3); i > 0; i--) x = qrot(x); return x; });
    if (turn && shown.every((x, i) => qsig(x) === qsig(Z.placed[i]))) shown[0] = qrot(shown[0]);
    const colors = S.pickColors(rng, ids.length, ['red', 'yellow', 'green', 'orange', 'blue']);
    let x = 8, inner = '';
    const H = Math.max.apply(null, shown.map((p) => qdims(p)[0])) * cs, y0 = 10;
    shown.forEach((p, i) => {
      const D = qdims(p);
      if (i) { inner += S.label(x + 10, y0 + H / 2, '+', 26); x += 22; }
      inner += S.pathBlock(outline(p, x, y0 + (H - D[0] * cs) / 2, cs), colors[i], { lip: 3 });
      x += D[1] * cs + 4;
    });
    inner += S.label(x + 12, y0 + H / 2, '=', 26) + S.qtile(x + 26, y0 + H / 2 - 24, 48);
    const W = x + 26 + 48 + 8;
    const q = { stem: S.svg(W, H + 24, inner, { maxW: Math.min(W * 1.5, 480) }) };
    q.prompt = 'Bu tangram parçaları' + (turn ? ' (döndürülebilir)' : '') + ' boşluk kalmadan birleşince hangi şekil olur?';
    const c2 = 16, Dw = qdims(Z.whole);
    const sol = S.svg(Dw[1] * c2 + 8, Dw[0] * c2 + 8, Z.placed.map((p, i) => S.pathBlock(outline(p, 4, 4, c2), colors[i], { lip: 2 })).join(''), { cls: 'ex-svg' });
    const names = ids.map((id) => TAN[id].name);
    q.explain = 'Parçalar şöyle yerleşir: ' + sol + 'Parçalar: ' + names.join(', ').replace(/, ([^,]*)$/, ' ve $1') + '. İki küçük üçgen bir kare kadar, bir büyük üçgen iki kare kadar yer kaplar. ' +
      'Öbür şekiller de aynı büyüklükte ama bu parçalar' + (turn ? ', döndürülse bile,' : '') + ' onları boşluksuz dolduramaz.';
    q.meta = { mode: 'tangram', ids: ids, whole: Z.whole, placed: Z.placed, turn: turn };
    q.sim = 't' + qvariants(Z.whole).map(qsig).sort()[0];
    const right = opt(Z.whole, turn ? rng.int(0, 3) : 0), few = (d) => d.halves <= right.halves;
    const ds = rng.shuffle(cands).map((cl) => opt(cl, turn ? rng.int(0, 3) : 0));
    return Q.finish(rng, q, right, ds, 4, { need: { ok: few, count: Math.min(ds.filter(few).length, rng.int(1, 2)) } });
  }

  B.GEN.parts = function (rng, level) {
    if (level === 1 && rng.chance(0.3)) return arcParts(rng);
    // dördüncü dalga: Orta ve Zor'da %30 tangram; üçüncü dalga: kalanın bir kısmında yarım kareli parçalar
    if ((level === 2 || level === 3) && rng.chance(0.3)) return tanParts(rng, level);
    if (level >= 2 && level <= 3 && rng.chance(0.35)) return halfParts(rng, level);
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
  /* Bölümün kendi takımı (giysi, 10 şekil); çorap-bot karışan çift: şekil farkı bu çiftten seçilmez. */
  const DIFF_SHAPES = S.SET.giysi;
  /* Dönünce farkı açıkça görünenler: dönme simetrisi olmayan (sym 360) giysiler; kol saati yarım dönüşte neredeyse aynı göründüğü için yok.
     Dolgu hâlleri yalnız resmi olan giysilerde (S.dolguVar): askı ince, hep içi dolu kalır. */
  const TURNABLE = DIFF_SHAPES.filter((s) => S.SHAPES[s].sym === 360 && s !== 'kolsaati');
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
      else if (kind === 'shape') {
        const yeni = DIFF_SHAPES.filter((s) => s !== f.shape && !S.clashes([s, f.shape]) && S.dolguVar(s, f.fill));
        if (!yeni.length) continue;
        g.shape = rng.pick(yeni);
      }
      else if (kind === 'fill') {
        const yeni = FILLS.filter((s) => s !== (f.fill || 'solid') && S.dolguVar(f.shape, s));
        if (!yeni.length) continue;
        g.fill = rng.pick(yeni);
      }
      else if (kind === 'count') { if ((f.count || 1) !== 1) continue; g.count = 2; }
      else if (kind === 'size') g.size = (f.size || 1) === 1 ? 0.72 : 1;
      else if (kind === 'rot') { if (!TURNABLE.includes(f.shape) && f.fill !== 'half') continue; g.rot = ((f.rot || 0) + rng.pick([90, 180, 270])) % 360; }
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
      const dolgular = FILLS.filter((x) => x !== 'solid' && S.dolguVar(f.shape, x));
      if (v.includes('fill') && dolgular.length && rng.chance(0.35)) f.fill = rng.pick(dolgular);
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
