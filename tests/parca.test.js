/* Parça Birleştirme ve Farkı Bul: cevap gerçekten doğru, çeldiriciler gerçekten yanlış. */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');

const RUNS = 150;
const cellsOf = (key) => {
  const out = [];
  key.slice(1).split('/').forEach((row, r) => Array.from(row).forEach((v, c) => { if (v === '1') out.push([r, c]); }));
  return out;
};
const norm = (cells) => {
  const r0 = Math.min(...cells.map((p) => p[0])), c0 = Math.min(...cells.map((p) => p[1]));
  return cells.map((p) => [p[0] - r0, p[1] - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
const sig = (cells) => norm(cells).map((p) => p.join(',')).join(';');
function variants(cells) {
  const out = new Map();
  let x = norm(cells);
  for (let m = 0; m < 2; m++) {
    for (let k = 0; k < 4; k++) { out.set(sig(x), x); x = norm(x.map((p) => [p[1], -p[0]])); }
    x = norm(x.map((p) => [p[0], -p[1]]));
  }
  return Array.from(out.values());
}
/* Bağımsız döşeme denetimi: parçaların her yerleşimini dener (üreticideki çözücüye güvenmez). */
function canTile(shape, pieces) {
  const want = new Set(shape.map((p) => p.join(',')));
  if (pieces.reduce((a, p) => a + p.length, 0) !== want.size) return false;
  const place = (i, used) => {
    if (i === pieces.length) return used.size === want.size;
    for (const v of variants(pieces[i])) for (const a of shape) {
      const put = v.map((p) => [p[0] + a[0] - v[0][0], p[1] + a[1] - v[0][1]].join(','));
      if (!put.every((k) => want.has(k) && !used.has(k))) continue;
      const next = new Set(used); put.forEach((k) => next.add(k));
      if (place(i + 1, next)) return true;
    }
    return false;
  };
  return place(0, new Set());
}

/* Yarım kareli parçalar: her kare dört çeyrek üçgen (0 üst, 1 sağ, 2 alt, 3 sol). Bağımsız çözücü. */
const qnorm = (ts) => {
  const r0 = Math.min(...ts.map((t) => t[0])), c0 = Math.min(...ts.map((t) => t[1]));
  return ts.map((t) => [t[0] - r0, t[1] - c0, t[2]]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
};
function qvariants(ts) {
  const out = new Map();
  let x = qnorm(ts);
  for (let m = 0; m < 2; m++) {
    for (let k = 0; k < 4; k++) { out.set(x.join(';'), x); x = qnorm(x.map((t) => [t[1], -t[0], (t[2] + 1) % 4])); }
    x = qnorm(x.map((t) => [t[0], -t[1], [0, 3, 2, 1][t[2]]]));
  }
  return Array.from(out.values());
}
function qcanTile(shape, pieces) {
  const want = new Set(shape.map((t) => t.join(',')));
  if (pieces.reduce((a, p) => a + p.length, 0) !== want.size) return false;
  const place = (i, used) => {
    if (i === pieces.length) return used.size === want.size;
    for (const v of qvariants(pieces[i])) for (const a of shape) {
      if (a[2] !== v[0][2]) continue;
      const put = v.map((t) => [t[0] + a[0] - v[0][0], t[1] + a[1] - v[0][1], t[2]].join(','));
      if (!put.every((k) => want.has(k) && !used.has(k))) continue;
      const next = new Set(used); put.forEach((k) => next.add(k));
      if (place(i + 1, next)) return true;
    }
    return false;
  };
  return place(0, new Set());
}


test('parça birleştirme (tangram): doğru şık parçalarla döşenir, çeldiriciler döşenmez, parça boyları tangram oranında', () => {
  let n = 0;
  const AREA = { kucuk: 2, kare: 4, orta: 4, para: 4, buyuk: 8 };   // çeyrek sayısı
  // 2026-12-12 (Sinan): Parça Birleştirme'nin her sorusu tangram; kare parçalı, yarım kareli ve daire dilimli sorular kalktı
  for (const lv of B.LEVELS) for (let seed = 1; seed <= 100; seed++) {
    const q = B.generate('parts', lv, new B.RNG(seed)), where = 's' + lv + ' #' + seed;
    assert.strictEqual(q.meta.mode, 'tangram', where);
    n++;
    const m = q.meta;
    m.placed.forEach((p, i) => assert.strictEqual(p.length, AREA[m.ids[i]], where + ' parça ' + m.ids[i]));
    if (lv === 2) assert.ok(!(m.ids.includes('buyuk') && m.ids.includes('orta')), where + ' Orta: büyük ve orta üçgen birlikte');
    const area = m.placed.reduce((a, p) => a + p.length, 0);
    q.options.forEach((o, i) => {
      const ts = o.key.slice(1).split('|').map((t) => t.split(',').map(Number));
      assert.strictEqual(ts.length, area, where + ' şık ' + i);
      assert.strictEqual(qcanTile(ts, m.placed), i === q.answer, where + ' şık ' + i);
      assert.ok(!/<line|stroke-dasharray/.test(o.html), where + ' şık iç çizgisiz siluet');
    });
    const pl = m.placed.flat().map((t) => t.join(','));
    assert.strictEqual(new Set(pl).size, pl.length, where + ' çözümde parçalar üst üste');
    assert.deepStrictEqual(pl.slice().sort(), m.whole.map((t) => t.join(',')).sort(), where);
  }
  assert.ok(n >= 300, 'tangram sorusu çıkmıyor');
});

test('farkı bul: tek fark sorusunda doğru şık değişen şekil, öbürleri iki resimde aynı', () => {
  const S = B.Shapes;
  for (const lv of [1, 2, 3]) for (let seed = 1; seed <= RUNS; seed++) {
    const q = B.generate('diff', lv, new B.RNG(seed)), { left, right, changes } = q.meta, where = 's' + lv + ' #' + seed;
    if (q.meta.countMode) { assert.strictEqual(lv, 3, where); continue; }
    const diffs = left.map((f, i) => (!right[i] || S.key(f) !== S.key(right[i]) ? i : -1)).filter((i) => i >= 0);
    assert.deepStrictEqual(diffs, [changes[0].i], where);
    assert.strictEqual(q.options[q.answer].key, S.key(right[changes[0].i]), where);
    q.options.forEach((o, k) => {
      if (k === q.answer) return;
      const i = right.findIndex((f) => f && S.key(f) === o.key);
      assert.ok(i >= 0 && S.key(left[i]) === o.key, where + ': çeldirici iki resimde de aynı olmalı');
    });
    // her (şekil, renk) ikilisi bir resimde bir kez: şık karışmaz
    [left, right].forEach((pic) => { const ids = pic.filter(Boolean).map((f) => f.shape + f.color); assert.strictEqual(new Set(ids).size, ids.length, where); });
  }
});

test('farkı bul: en zor kademede fark sayısı doğru', () => {
  const S = B.Shapes;
  const seen = new Set();
  for (let seed = 1; seed <= RUNS; seed++) {
    const q = B.generate('diff', 4, new B.RNG(seed)), { left, right } = q.meta;
    const n = left.filter((f, i) => !right[i] || S.key(f) !== S.key(right[i])).length;
    assert.strictEqual(q.options[q.answer].value, n, '#' + seed);
    seen.add(n);
  }
  assert.deepStrictEqual(Array.from(seen).sort(), [2, 3, 4, 5]);
});

test('farkı bul: Zor kademede "kaç fark var" sorusu da çıkar (2-4 fark) ve sayı doğru', () => {
  const S = B.Shapes;
  const seen = new Set();
  for (let seed = 1; seed <= RUNS; seed++) {
    const q = B.generate('diff', 3, new B.RNG(seed)), { left, right } = q.meta;
    if (!q.meta.countMode) continue;
    const n = left.filter((f, i) => !right[i] || S.key(f) !== S.key(right[i])).length;
    assert.strictEqual(q.options[q.answer].value, n, '#' + seed);
    seen.add(n);
  }
  assert.deepStrictEqual(Array.from(seen).sort(), [2, 3, 4]);
});

test('yeni türler: parça birleştirme asıl konu, farkı bul destek konusu', () => {
  assert.strictEqual(B.catById('parts').core, true);
  assert.ok(!B.catById('diff').core);
});
