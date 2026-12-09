const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');

const G = B.Shapes.Grid;
const RUNS = 300;
const gen = (id, lv, seed) => B.generate(id, lv, new B.RNG(seed));
const forEach = (id, fn, levels) => { for (const lv of levels || B.LEVELS) for (let seed = 1; seed <= RUNS; seed++) fn(gen(id, lv, seed), lv, seed); };
const correctKey = (q) => q.options[q.answer].key;

/* Üreticiden bağımsız: küpü üç boyutlu vektörlerle yuvarlar. Her kareye alta gelen yüzün numarasını yazar. */
function rollFaces(cells) {
  const idx = new Map(cells.map((c, i) => [c.join(','), i])), out = Array(cells.length).fill(-1);
  const faces = { '0,0,1': 1, '0,0,-1': 0, '1,0,0': 4, '-1,0,0': 5, '0,1,0': 3, '0,-1,0': 2 };   // normal -> yüz no (karşılar: 0-1, 2-3, 4-5)
  const rot = {
    '0,1': (v) => [v[2], v[1], -v[0]],      // sağa (sütun +1): üst yüz sağa gider, sağ yüz alta iner
    '0,-1': (v) => [-v[2], v[1], v[0]],
    '1,0': (v) => [v[0], v[2], -v[1]],      // aşağıya (satır +1)
    '-1,0': (v) => [v[0], -v[2], v[1]],
  };
  // yuvarlanınca küp, kendi normal vektörleriyle birlikte döner: yeni normaldeki yüz = eskisinin döndürülmüşü
  const spin = (state, f) => { const n = {}; for (const k of Object.keys(state)) n[f(k.split(',').map(Number)).join(',')] = state[k]; return n; };
  const go = (i, st) => {
    out[i] = st['0,0,-1'];
    for (const d of Object.keys(rot)) {
      const dr = Number(d.split(',')[0]), dc = Number(d.split(',')[1]), j = idx.get((cells[i][0] + dr) + ',' + (cells[i][1] + dc));
      if (j != null && out[j] < 0) go(j, spin(st, rot[d]));
    }
  };
  go(0, faces);
  return out;
}
const isNet = (cells) => { const f = rollFaces(cells); return cells.length === 6 && f.every((x) => x >= 0) && new Set(f).size === 6; };

test('küp açılımı: 216 sabit altıgenden tam 11 serbest şekil küp olur; iki yöntem aynı sonucu verir', () => {
  const H = B.Net.hexominoes();
  assert.strictEqual(H.all.length, 216);
  assert.strictEqual(new Set(H.valid.map(B.Net.freeKey)).size, 11);
  for (const c of H.all) assert.strictEqual(!!B.Net.fold(c), isNet(c));
});

test('desen tamamlama: parça desenin kuralından gelir, yanlış şıklar farklıdır', () => {
  forEach('fillgap', (q) => {
    const m = q.meta, g = m.g, N = m.N;
    if (m.pic) return;   // sürekli resim: ayrı testte
    const patch = g.slice(m.r0, m.r0 + m.hole).map((r) => r.slice(m.c0, m.c0 + m.hole));
    assert.strictEqual(correctKey(q), 'p' + G.key(patch));
    assert.ok(new Set([].concat.apply([], patch)).size >= 2);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (m.kind === 'tile') assert.strictEqual(g[r][c], g[r % 2][c % 2]);
      if (m.kind === 'tile3') assert.strictEqual(g[r][c], g[r % 3][c % 3]);
      if (/^mirror/.test(m.kind)) { assert.strictEqual(g[r][c], g[r][N - 1 - c]); assert.strictEqual(g[r][c], g[N - 1 - r][c]); }
      if (/^rot/.test(m.kind)) assert.strictEqual(g[r][c], g[c][N - 1 - r]);
      if (m.kind === 'half') assert.strictEqual(g[r][c], m.dir === 1 ? g[r][N - 1 - c] : g[N - 1 - r][c]);
    }
    if (m.kind === 'diag') for (let r = 0; r + 1 < N; r++) for (let c = 0; c < N; c++) {
      const cc = c + m.dir;                          // (r+dir*c) sabit olan hücreler aynı renkte
      if (cc >= 0 && cc < N) assert.strictEqual(g[r + 1][c], g[r][cc]);
    }
    if (/^(mirror|rot)/.test(m.kind)) {                // boşluk tek bir çeyreğin içinde kalır
      const h = N / 2;
      assert.strictEqual(Math.floor(m.r0 / h), Math.floor((m.r0 + m.hole - 1) / h));
      assert.strictEqual(Math.floor(m.c0 / h), Math.floor((m.c0 + m.hole - 1) / h));
    }
  });
});

test('desen tamamlama (sürekli resim): şıklar resmin penceresi, birbirinden belirgin farklı, boşlukta en az iki renk', () => {
  const kinds = new Set();
  for (const lv of [1, 2, 3]) for (let seed = 1; seed <= 200; seed++) {
    const q = B.generate('fillgap', lv, new B.RNG(seed)), m = q.meta;
    if (!m.pic) continue;
    kinds.add(lv + m.kind);
    const keys = q.options.map((o) => o.key);
    assert.strictEqual(new Set(keys).size, 4);
    assert.ok(new Set(keys[q.answer].slice(1)).size >= 2, 'boşluk tek renk');
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      let d = 0; for (let k = 1; k < keys[i].length; k++) if (keys[i][k] !== keys[j][k]) d++;
      assert.ok(d >= 6, lv + ' #' + seed + ' birbirine çok benzeyen şıklar');
    }
    q.options.forEach((o) => assert.ok(o.html.includes('viewBox="' + m.hole.x + ' ' + m.hole.y + ' ')));
  }
  for (const k of ['1serit', '2capraz', '2duvar', '3halka', '3duvar', '3capraz']) assert.ok(kinds.has(k), k);
});

test('şeffaf kâğıt: cevap, çevrilmiş kâğıtların birleşimidir', () => {
  const rotCw = (m) => m[0].map((_, c) => m.map((row, r) => m[m.length - 1 - r][c]));   // saat yönü: üreticiden bağımsız yazım
  forEach('overlay', (q) => {
    const m = q.meta, n = m.n;
    if (m.mode === 'yarim') return;   // yarım kareli kâğıtlar: ayrı testte
    const res = Array.from({ length: n }, () => Array(n).fill(0));
    m.sheets.forEach((s, i) => {
      let x = s;
      for (let k = 0; k < m.rots[i]; k++) x = rotCw(x);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (x[r][c]) res[r][c] = 1;
    });
    assert.strictEqual(correctKey(q), 'b' + G.key(res));
    assert.ok(n * n - res.flat().reduce((a, b) => a + b, 0) >= 2, 'tamamen kara olmasın');
    if (m.rots.some(Boolean)) {
      const plain = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => (m.sheets.some((s) => s[r][c]) ? 1 : 0)));
      assert.notStrictEqual(G.key(res), G.key(plain), 'çevirmek sonucu değiştirmeli');
    }
  });
});

test('şeffaf kâğıt (yarım kare): cevap çeyreklerin birleşimi; hücrede üç çeyrekli şekil yok', () => {
  let n = 0;
  forEach('overlay', (q, lv) => {
    const m = q.meta;
    if (m.mode !== 'yarim') return;
    n++;
    assert.ok(lv === 2 || lv === 3);
    const res = m.result.map((row, r) => row.map((_, c) => m.sheets.reduce((a, s) => a | s[r][c], 0)));
    res.flat().forEach((v) => assert.ok([0, 3, 6, 9, 12, 15].includes(v), 'hücre ' + v));
    assert.strictEqual(correctKey(q), 'q' + res.map((row) => row.map((v) => v.toString(16)).join('')).join('/'));
    // en az iki karede karşılıklı iki yarım tam kare oluyor
    let joins = 0;
    res.forEach((row, r) => row.forEach((v, c) => { if (v === 15 && m.sheets.every((s) => s[r][c] !== 15)) joins++; }));
    assert.ok(joins >= 2, 'birleşen yarım yok');
    q.options.forEach((o) => o.key.slice(1).replace(/\//g, '').split('').forEach((ch) => assert.ok('0369cf'.includes(ch), o.key)));
  }, [2, 3]);
  assert.ok(n > 60, 'yarım kareli soru az: ' + n);
});

test('küpün karşı yüzü: görünümler gerçek bir küpten, cevap tek', () => {
  const NORMAL = { T: [0, 0, 1], B: [0, 0, -1], E: [1, 0, 0], W: [-1, 0, 0], S: [0, 1, 0], N: [0, -1, 0] };
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  forEach('roll', (q, lv) => {
    const m = q.meta, cols = Object.values(m.faces), at = {}, opp = {};
    assert.strictEqual(new Set(cols).size, 6);
    for (const f of Object.keys(NORMAL)) at[m.faces[f]] = NORMAL[f];
    [['T', 'B'], ['E', 'W'], ['S', 'N']].forEach((p) => { opp[m.faces[p[0]]] = m.faces[p[1]]; opp[m.faces[p[1]]] = m.faces[p[0]]; });
    assert.strictEqual(m.answer, opp[m.target]);
    assert.strictEqual(correctKey(q), 'c' + m.answer);
    assert.strictEqual(m.views.length, 3);
    const adj = new Set(), nb = new Set();
    for (const v of m.views) {
      const c = [v.T, v.E, v.S];
      assert.strictEqual(det(at[v.T], at[v.E], at[v.S]), det(NORMAL.T, NORMAL.E, NORMAL.S), 'görünüm küpün gerçek bir köşesi (yön dahil)');
      for (const a of c) for (const b of c) if (a !== b) { adj.add(a + b); if (a === m.target) nb.add(b); }
    }
    // üreticiden bağımsız: görünümlerle çelişmeyen bütün eşleştirmelerde karşı yüz aynı çıkmalı
    const cand = new Set();
    const rec = (left, pairs) => {
      if (!left.length) { for (const p of pairs) { if (p[0] === m.target) cand.add(p[1]); if (p[1] === m.target) cand.add(p[0]); } return; }
      for (let i = 1; i < left.length; i++) if (!adj.has(left[0] + left[i])) rec(left.filter((x, k) => k && k !== i), pairs.concat([[left[0], left[i]]]));
    };
    rec(cols, []);
    assert.deepStrictEqual(Array.from(cand), [m.answer], 'tek çözüm');
    const shown = new Set([].concat(...m.views.map((v) => [v.T, v.E, v.S])));
    // Kolay: sorulan yüz göründüğü iki resimde de üstte; cevap da resimde var ("resimde olmayan renk" kestirmesi yok)
    if (lv === 1) { assert.strictEqual(m.views.filter((v) => v.T === m.target).length, 2); assert.strictEqual(nb.size, 4); assert.ok(shown.has(m.answer)); }
    else if (lv === 2) { assert.strictEqual(nb.size, 4); assert.ok(shown.has(m.answer)); }
    else assert.ok(nb.size >= 2 && nb.size <= 3, 'Zor: komşuların hepsi görünmez');
    assert.ok(!q.options.some((o) => o.key === 'c' + m.target), 'sorulan renk şıklarda olmaz');
  });
});

test('küp görünümü: cevap kulelerin gerçek silüetidir', () => {
  forEach('view', (q) => {
    const m = q.meta, h = m.heights, W = h.length, D = h[0].length;
    for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) {
      if (x) assert.ok(h[x - 1][y] >= h[x][y]);
      if (y) assert.ok(h[x][y - 1] >= h[x][y]);
    }
    if (m.kind === 'top') {
      // üstten görünüş: her karede tepe küpünün rengi, boş kulede -1
      const want = h.map((r, x) => r.map((v, y) => (v ? m.colors[x][y][v - 1] : -1)));
      assert.deepStrictEqual(m.top, want);
      assert.strictEqual(correctKey(q), 't' + want.map((r) => r.join('')).join('/'));
      assert.strictEqual(new Set(q.options.map((o) => o.key)).size, q.options.length);
      return;
    }
    let want = [];
    if (m.side === 'L') { for (let x = 0; x < W; x++) { let t = 0; for (let y = 0; y < D; y++) t = Math.max(t, h[x][y]); want.push(t); } }
    else { for (let y = D - 1; y >= 0; y--) { let t = 0; for (let x = 0; x < W; x++) t = Math.max(t, h[x][y]); want.push(t); } }
    assert.deepStrictEqual(m.view, want);
    assert.strictEqual(correctKey(q), 'v' + want.join(','));
  });
});

test('küp açılımı: cevap gerçekten küp olur, çeldiriciler olmaz', () => {
  forEach('net', (q, lv) => {
    const m = q.meta;
    if (m.kind === 'olmaz') {
      assert.ok(lv === 2 || lv === 3, 'Kolay\'da "olmaz" sorusu yok');
      assert.ok(!isNet(m.bad));
      assert.strictEqual(m.good.length, 3);
      for (const g of m.good) assert.ok(isNet(g));
      assert.strictEqual(new Set(m.good.map(B.Net.freeKey)).size, 3, 'üç ayrı küp açılımı');
      assert.strictEqual(correctKey(q), 'n' + B.Net.freeKey(m.bad));
      const H = B.Net.hexominoes(), hard = new Set(H.hard.map(B.Net.freeKey));
      assert.strictEqual(hard.has(B.Net.freeKey(m.bad)), lv === 3, 'Orta bariz, Zor ince');
      assert.strictEqual((q.explain.match(/exp-sik/g) || []).length, 1);
    } else if (lv <= 2 || m.kind === 'hangi') {
      assert.ok(isNet(m.good));
      assert.strictEqual(m.bad.length, 3);
      for (const b of m.bad) assert.ok(!isNet(b));
      assert.strictEqual(correctKey(q), 'n' + B.Net.freeKey(m.good));
      // Kolay üç bariz, Orta bir ince + iki bariz, Zor üç ince yanlış şık; açıklamada binen kareler işaretli
      const H = B.Net.hexominoes(), hard = new Set(H.hard.map(B.Net.freeKey));
      assert.strictEqual(m.bad.filter((b) => hard.has(B.Net.freeKey(b))).length, lv === 1 ? 0 : lv === 2 ? 1 : 3, 'kademe ' + lv);
      for (const b of m.bad) { const f = B.Net.foldFaces(b); assert.ok(new Set(f).size < 6, 'yanlış açılımda binen kare olmalı'); }
      assert.strictEqual((q.explain.match(/exp-sik/g) || []).length, 3);
    } else if (lv === 3) {
      assert.ok(isNet(m.cells));
      const f = rollFaces(m.cells);
      assert.strictEqual(f[m.opposite], f[m.ask] ^ 1);
      assert.strictEqual(correctKey(q), 'c' + m.colors[m.opposite]);
      assert.strictEqual(new Set(m.colors).size, 6);
    } else {
      assert.strictEqual(m.cells.length, 7);
      const works = (i) => { const rest = m.cells.filter((_, j) => j !== i); return B.Net.connected(rest) && isNet(B.Net.normalize(rest)); };
      const ok = m.cells.map((_, i) => i).filter(works).map((i) => m.labels[i]);
      assert.ok(ok.length >= 1);
      assert.deepStrictEqual(ok.slice().sort(), m.removable.slice().sort());
      assert.ok(ok.includes(m.answer));
      const shown = q.options.map((o) => o.value).filter((v) => v !== m.answer);
      for (const v of shown) assert.ok(!ok.includes(v), 'çeldirici de doğru olamaz');
    }
  });
});
