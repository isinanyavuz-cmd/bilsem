const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');

const LEVELS = B.LEVELS;      // 1 Kolay, 2 Orta, 3 Zor
const RUNS = 300;
const gen = (id, lv, seed) => B.generate(id, lv, new B.RNG(seed));
const value = (q) => q.options[q.answer].value;
const forEach = (id, fn) => { for (const lv of LEVELS) for (let seed = 1; seed <= RUNS; seed++) fn(gen(id, lv, seed), lv, seed); };

test('her kategori için bir üretici var', () => {
  for (const c of B.CATS) assert.strictEqual(typeof B.GEN[c.id], 'function', c.id);
  assert.strictEqual(Object.keys(B.GEN).length, B.CATS.length);
  for (const c of B.CATS) assert.ok(B.AREAS.some((a) => a.id === c.area), c.id + ' alanı tanımlı');
});

test('her soru 3-4 farklı şık, tek doğru cevap ve açıklama içerir', () => {
  for (const c of B.CATS) forEach(c.id, (q, lv, seed) => {
    const where = c.id + ' s' + lv + ' #' + seed;
    assert.ok(q.options.length === 3 || q.options.length === 4, where);
    assert.strictEqual(new Set(q.options.map((o) => o.key)).size, q.options.length, where + ' aynı şık');
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, where);
    assert.ok(q.prompt.length > 5 && q.explain.length > 5, where);
    assert.ok(q.stem || q.memo || c.id === 'odd', where + ' görsel yok');
    const all = q.prompt + q.stem + q.explain + q.options.map((o) => o.html).join('') + (q.memo ? q.memo.html : '');
    assert.ok(!/undefined|NaN|null|\[object/.test(all), where + ' bozuk metin');
    for (const o of q.options) assert.ok(o.html && o.html.length > 5, where);
    if (q.options[0].value != null) for (const o of q.options) assert.ok(o.value >= 0, where + ' negatif şık');
  });
});

test('aynı tohum aynı soruyu üretir', () => {
  for (const c of B.CATS) for (const lv of LEVELS) {
    const a = gen(c.id, lv, 12345), b = gen(c.id, lv, 12345);
    assert.strictEqual(a.stem + a.prompt + a.answer, b.stem + b.prompt + b.answer, c.id);
  }
});

test('doğru cevabın yeri hep aynı şıkta değil', () => {
  for (const c of B.CATS) for (const lv of LEVELS) {
    const hits = [0, 0, 0, 0];
    let n = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const q = gen(c.id, lv, seed * 104729 + lv);
      hits[q.answer]++;
      n = Math.max(n, q.options.length);
    }
    for (let i = 0; i < n; i++) assert.ok(hits[i] >= 40, c.id + ' s' + lv + ' şık ' + i + ': ' + hits.join('/'));
  }
});

test('küp sayma: her sütunun tepesi görünür; cevap toplam ya da 27 eksi toplam', () => {
  forEach('cubes', (q) => {
    const h = q.meta.heights;
    let sum = 0;
    for (let x = 0; x < h.length; x++) for (let y = 0; y < h[x].length; y++) {
      sum += h[x][y];
      if (x) assert.ok(h[x - 1][y] >= h[x][y], 'arkadaki sütun daha alçak olamaz');
      if (y) assert.ok(h[x][y - 1] >= h[x][y], 'arkadaki sütun daha alçak olamaz');
    }
    assert.strictEqual((q.stem.match(/<image href="assets\/kil\/kup-/g) || []).length, sum, 'çizilen küp sayısı');
    assert.strictEqual(value(q), q.prompt.indexOf('tamamlamak') > 0 ? 27 - sum : sum);
  });
});

test('sayı örüntüsü: boşluk dizideki sayıdır, sayılar 0-200 arasındadır ve kurala uyar', () => {
  forEach('numseq', (q) => {
    const s = q.meta.seq, k = q.meta.kind;
    assert.strictEqual(value(q), s[q.meta.hole]);
    for (const v of s) assert.ok(Number.isInteger(v) && v >= 0 && v <= 200, k + ' aralık dışı: ' + v);
    for (let i = 3; i < s.length; i++) {
      if (k === 'fib') assert.strictEqual(s[i], s[i - 1] + s[i - 2]);
      if (k === 'trib') assert.strictEqual(s[i], s[i - 1] + s[i - 2] + s[i - 3]);
      if (k === 'double') assert.strictEqual(s[i], 2 * s[i - 1]);
      if (k === 'triple') assert.strictEqual(s[i], 3 * s[i - 1]);
      if (k === 'diffdbl') assert.strictEqual(s[i] - s[i - 1], 2 * (s[i - 1] - s[i - 2]));
      if (k === 'grow2') assert.strictEqual((s[i] - s[i - 1]) - (s[i - 1] - s[i - 2]), (s[2] - s[1]) - (s[1] - s[0]));
      if (k === 'mul2add' || k === 'mul2sub') assert.strictEqual(s[i] - 2 * s[i - 1], s[1] - 2 * s[0]);
    }
    if (k === 'square') s.forEach((v) => assert.strictEqual(Math.sqrt(v) % 1, 0));
  });
});

test('meyve işlemleri: bütün satırlar meyve değerleriyle tutuyor', () => {
  forEach('fruit', (q) => {
    const m = q.meta;
    const side = (toks) => {
      let sum = 0, sign = 1;
      for (const t of toks) {
        if (t === '+') sign = 1; else if (t === '−') sign = -1;
        else sum += sign * (t === '?' ? m.ans : (m.vals[t] != null ? m.vals[t] : t));
      }
      return sum;
    };
    assert.strictEqual(value(q), m.ans);
    for (const line of m.lines) {
      const i = line.indexOf('=');
      const l = side(line.slice(0, i)), r = side(line.slice(i + 1));
      assert.strictEqual(l, r, m.kind + ': ' + line.join(' '));
      assert.ok(l >= 0, 'negatif sonuç olmamalı');
    }
  });
});

test('ok yolu: oklar ve robot komutları hedefe götürür, yanlış şıklar götürmez', () => {
  const D = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] }, KEYS = ['U', 'R', 'D', 'L'];
  forEach('path', (q, lv) => {
    const m = q.meta;
    assert.deepStrictEqual(B.LogicUtil.walk(m.n, m.start, m.steps), m.target);
    assert.strictEqual(new Set(m.cells.map((c) => c.x + ',' + c.y)).size, 4, 'yiyecekler farklı karelerde');
    assert.ok(!m.cells.some((c) => c.x === m.start[0] && c.y === m.start[1]));
    assert.strictEqual(m.kind === 'robot', lv === 4);
    if (lv === 1) assert.strictEqual(m.kind, 'forward', 'en kolay kademede yalnız ok takibi sorulur');
    if (lv < 3) assert.ok(m.steps.every((st) => st.k === 1), 'ilk iki kademede oklar tek karelik');
    if (m.kind === 'robot') {
      // komutları bağımsız olarak yürüt
      let x = m.start[0], y = m.start[1], f = KEYS.indexOf(m.facing);
      for (const c of m.cmds) {
        if (c.t === 'R') f = (f + 1) % 4; else if (c.t === 'L') f = (f + 3) % 4;
        else { x += D[KEYS[f]][0] * c.k; y += D[KEYS[f]][1] * c.k; }
      }
      assert.deepStrictEqual([x, y], m.target);
      assert.ok(m.cmds[0].t !== 'R' || m.cmds[1].t !== 'R', 'baştan tam geri dönüş olmamalı');
    }
    if (m.kind === 'reverse') {
      q.options.forEach((o, i) => {
        const end = B.LogicUtil.walk(m.n, m.start, o.steps);
        assert.strictEqual(!!end && end[0] === m.target[0] && end[1] === m.target[1], i === q.answer, 'yalnız doğru şık hedefe varmalı');
      });
    } else assert.strictEqual(q.options[q.answer].key, 's' + m.cells[0].e);
  });
});

test('şifre çözme: cevap tablodan yeniden hesaplanınca aynı çıkar', () => {
  forEach('code', (q) => {
    const m = q.meta, num = (sq) => Number(sq.map((k) => m.digits[k]).join(''));
    assert.strictEqual(new Set(m.digits).size, m.digits.length);
    if (m.kind === 'decode') assert.strictEqual(q.options[q.answer].key, 'n' + num(m.seq));
    else if (m.kind === 'encode') { assert.ok(q.prompt.indexOf(String(num(m.seq))) > 0); assert.strictEqual(q.options[q.answer].key, 'r' + m.seq.join('')); }
    else if (m.kind === 'digitsum') assert.strictEqual(value(q), m.seq.reduce((a, k) => a + m.digits[k], 0));
    else {
      const r = m.kind === 'add' ? num(m.x) + num(m.y) : num(m.x) - num(m.y);
      assert.strictEqual(value(q), r);
      assert.ok(r >= 0 && r <= 99);
    }
  });
});

test('görsel hafıza: sorulan resim gerçekten gösterilmiş ya da gösterilmemiş', () => {
  forEach('memory', (q) => {
    const m = q.meta, ans = q.options[q.answer].key.slice(1), rest = q.options.filter((_, i) => i !== q.answer).map((o) => o.key.slice(1));
    assert.strictEqual(q.memo.seconds, 6);
    if (m.kind === 'where') assert.strictEqual(m.shown[m.hole], ans);
    else {
      assert.ok(m.shown.indexOf(ans) < 0, 'yeni ya da olmayan resim gösterilenlerde bulunmamalı');
      rest.forEach((e) => assert.ok(m.shown.indexOf(e) >= 0));
      if (m.kind === 'new') rest.forEach((e) => assert.notStrictEqual(e, m.shown[m.hole], 'giden resim şıklarda olmamalı'));
    }
  });
});

test('şekil sayma: iç içe şekillerde toplam bağımsız sayımla aynı', () => {
  forEach('count', (q) => {
    const m = q.meta;
    assert.strictEqual(value(q), m.total);
    if (m.kind === 'grid') {
      let n = 0;
      for (let s = 1; s <= Math.min(m.rows, m.cols); s++) for (let r = 0; r + s <= m.rows; r++) for (let c = 0; c + s <= m.cols; c++) n++;
      assert.strictEqual(m.total, n);
    }
    if (m.kind === 'fan' || m.kind === 'fanline') {
      // tepe noktasını içeren her üçgen: iki ışın (i < j) ve bir yatay düzey
      let n = 0;
      for (let i = 0; i <= m.n; i++) for (let j = i + 1; j <= m.n; j++) for (let l = 0; l <= m.lines; l++) n++;
      assert.strictEqual(m.total, n);
    }
    if (m.kind === 'diag') assert.strictEqual(m.total, 8);
    if (m.kind === 'diag16') assert.strictEqual(m.total, 16);
  });
});

test('sayı makinesi: bütün satırlar kurala uyar; iki girişli örnekler tek kurala uyar', () => {
  const U = B.ExtraUtil;
  forEach('machine', (q, lv) => {
    const m = q.meta;
    if (m.mode === 'sekil') return;   // şekil makinesi: ayrı testte
    assert.strictEqual(value(q), m.ans);
    assert.strictEqual(new Set(m.rows.map((r) => r.ins.join())).size, 4, 'girişler farklı');
    for (const r of m.rows) assert.ok(Number.isInteger(r.out) && r.out >= 0 && r.out <= 60, 'çıkan aralık dışı: ' + r.out);
    if (lv === 1) assert.strictEqual(m.rows[3].out, m.ans, 'en kolay kademede hep çıkan sayı sorulur');
    if (lv === 4) {
      for (const r of m.rows) assert.strictEqual(U.RULES2[m.rule][0](r.ins[0], r.ins[1]), r.out);
      const fits = Object.keys(U.RULES2).filter((k) => m.rows.slice(0, 3).every((r) => U.RULES2[k][0](r.ins[0], r.ins[1]) === r.out));
      assert.deepStrictEqual(fits, [m.rule]);
    } else if (m.rule === 'add' || m.rule === 'sub') {
      assert.ok(m.rows.every((r) => r.out - r.ins[0] === m.rows[0].out - m.rows[0].ins[0]));
    } else for (const r of m.rows) assert.strictEqual(U.RULES1[m.rule][0](r.ins[0]), r.out);
  });
});

test('şekil makinesi: her satırda kural doğru uygulanır, cevap doğru şık', () => {
  // kurallar üreticiden bağımsız yazıldı
  const CORNER = ['tirmik2', 'tirmik3', 'tirmik4', 'tirmik5'];   // şekil makinesinin kendi takımı: diş sayısı bir artan tırmıklar
  const R = {
    rot: (f) => Object.assign({}, f, { rot: ((f.rot || 0) + 90) % 360 }),
    fill: (f) => Object.assign({}, f, { fill: 'empty' }),
    count: (f) => Object.assign({}, f, { count: (f.count || 1) + 1 }),
    corner: (f) => Object.assign({}, f, { shape: CORNER[CORNER.indexOf(f.shape) + 1] }),
    swap: (f) => Object.assign({}, f, { shape: f.inner.shape, color: f.inner.color, inner: { shape: f.shape, color: f.color } }),
  };
  let n = 0;
  forEach('machine', (q, lv) => {
    const m = q.meta;
    if (m.mode !== 'sekil') return;
    n++;
    assert.ok(lv === 2 || lv === 3);
    const ids = m.rule.split('+');
    if (ids.length > 1 || m.holeIn) assert.strictEqual(lv, 3, 'zincir ve ters makine yalnız Zor');
    m.rows.forEach((r) => assert.strictEqual(B.Shapes.key(ids.reduce((f, id) => R[id](f), r.ins[0])), B.Shapes.key(r.out), m.rule));
    const want = m.holeIn ? m.rows[3].ins[0] : m.rows[3].out;
    assert.strictEqual(q.options[q.answer].key, B.Shapes.key(want));
    assert.strictEqual(new Set(m.rows.map((r) => B.Shapes.key(r.ins[0]))).size, 4);
    if (ids.includes('corner')) assert.ok(new Set(m.rows.slice(0, 3).map((r) => r.ins[0].shape)).size >= 2, 'diş kuralında örnekler farklı tırmıklardan');
  });
  assert.ok(n > 40, 'şekil makinesi az: ' + n);
});

test('terazi: zincir eksiksiz; dengeli terazilerde cevap doğru', () => {
  forEach('balance', (q, lv) => {
    const m = q.meta;
    if (m.groups) {
      // şekil grubu şıkları: yalnız doğru grubun ağırlığı (C cinsinden) k × m
      assert.ok(lv >= 3);
      q.options.forEach((o, i) => { const g = o.key.slice(1).split('|').map(Number); assert.strictEqual(g[0] * m.m + g[1] === m.k * m.m, i === q.answer, o.key); });
      return;
    }
    if (m.balanced) { assert.ok(lv >= 3); assert.strictEqual(value(q), m.kind === 'chain' ? m.k * m.m : m.m + 1); return; }
    assert.strictEqual(m.pairs.length, m.n - 1);
    assert.strictEqual(new Set(m.pairs.map((p) => Math.min(p[0], p[1]))).size, m.n - 1, 'her komşu çift bir kez karşılaştırılır');
    for (const p of m.pairs) assert.strictEqual(Math.abs(p[0] - p[1]), 1);
    if (m.ask === 'count') assert.strictEqual(value(q), m.answer);
  });
});

test('döndürme (en zor kademe): iki adımın sonucu bağımsız hesapla aynı', () => {
  const cw = (m) => m.map((_, r) => m.map((__, c) => m[m.length - 1 - c][r]));
  const lr = (m) => m.map((row) => row.slice().reverse()), ud = (m) => m.slice().reverse();
  for (let seed = 1; seed <= RUNS; seed++) {
    const q = gen('rotate', 4, seed), m = q.meta;
    const turn = (g) => { for (let i = 0; i < m.turn / 90; i++) g = cw(g); return g; };
    const flip = m.water ? ud : lr;
    assert.deepStrictEqual(m.result, m.turnFirst ? flip(turn(m.m)) : turn(flip(m.m)));
    assert.ok(q.options[q.answer].key.indexOf(m.result.map((r) => r.join('')).join('/')) === 1);
  }
});

test('kareli şekil dönüşümleri: dört çeyrek tur başa döner, ayna iki kez uygulanınca aynı kalır', () => {
  const G = B.Shapes.Grid, m = [[1, 0, 0], [2, 1, 0], [0, 0, 0]];
  assert.deepStrictEqual(G.rot(m), [[0, 2, 1], [0, 1, 0], [0, 0, 0]]);
  assert.deepStrictEqual(G.rot(G.rot(G.rot(G.rot(m)))), m);
  assert.deepStrictEqual(G.flipH(G.flipH(m)), m);
  assert.deepStrictEqual(G.flipV(m), [[0, 0, 0], [2, 1, 0], [1, 0, 0]]);
  assert.deepStrictEqual(G.tf(m, { rot: 180, mirror: false }), G.rot(G.rot(m)));
  assert.deepStrictEqual(G.tf(m, { rot: 180, mirror: true }), G.flipV(m), 'ayna + yarım tur = su yansıması');
  const n = G.nudge(new B.RNG(5), m, 2, ['move']);
  assert.notDeepStrictEqual(n, m);
  assert.strictEqual(n.flat().filter(Boolean).length, 3, 'taşıma kare sayısını değiştirmez');
});

test('şekil anahtarı: simetrik şekillerde dönüş fark yaratmaz', () => {
  const K = B.Shapes.key;
  assert.strictEqual(K({ shape: 'square', color: 'red', rot: 90 }), K({ shape: 'square', color: 'red' }));
  assert.strictEqual(K({ shape: 'hexagon', color: 'red', rot: 180 }), K({ shape: 'hexagon', color: 'red' }));
  assert.notStrictEqual(K({ shape: 'arrow', color: 'red', rot: 90 }), K({ shape: 'arrow', color: 'red' }));
  assert.notStrictEqual(K({ shape: 'arrow', color: 'red', rot: 45 }), K({ shape: 'arrow', color: 'red', rot: 90 }));
  assert.notStrictEqual(K({ shape: 'circle', color: 'red' }), K({ shape: 'circle', color: 'blue' }));
});

test('sayısal şıklar verilen alt ve üst sınırın dışına çıkmaz', () => {
  for (let seed = 1; seed <= 200; seed++) for (let c = 0; c <= 5; c++) {
    const q = B.Q.finishNum(new B.RNG(seed), {}, c, { min: 0, max: 5 });
    assert.strictEqual(q.options.length, 4);
    assert.strictEqual(q.options[q.answer].value, c);
    for (const o of q.options) assert.ok(o.value >= 0 && o.value <= 5);
  }
});

test('şekil tablosu (üst üste koyma): üçüncü sütun ilk ikisinin birleşimi ya da farkı', () => {
  let seen = 0;
  for (const lv of [3, 4]) for (let seed = 1; seed <= RUNS; seed++) {
    const q = gen('matrix', lv, seed), m = q.meta;
    if (!m || !m.rows) continue;
    seen++;
    m.rows.forEach((row) => row[2].forEach((line, r) => line.forEach((v, c) => {
      const a = row[0][r][c], b = row[1][r][c];
      if (m.kind === 'union') { assert.ok(!(a && b), 'birleşimde parçalar çakışmaz'); assert.strictEqual(v, a || b ? 1 : 0); }
      else assert.strictEqual(v, a !== b ? 1 : 0);
    })));
    const ans = m.rows[Math.floor(m.hole / 3)][m.hole % 3];
    assert.strictEqual(q.options[q.answer].key, 'g' + ans.map((r) => r.join('')).join('/'));
    if (m.kind === 'union') assert.strictEqual(m.hole % 3, 2, 'birleşimde yalnız üçüncü sütun sorulur');
  }
  assert.ok(seen > 100);
});

test('yeni şekil aileleri (S-04): çeyrek tablosu birleşim ya da xor, nokta tablosu toplam, çizgi demeti satır-sütun', () => {
  const say = {};
  for (const [lv, o] of [[2], [3], [3, { usta: true }]]) for (let seed = 1; seed <= 300; seed++) {
    const q = B.generate('matrix', lv, new B.RNG(seed), o), m = q.meta;
    say[m.kind] = (say[m.kind] || 0) + 1;
    if (m.dilim) {
      m.dilim.forEach((row) => row[2].forEach((v, i) => assert.strictEqual(v, m.kind === 'ceyrekX' ? row[0][i] ^ row[1][i] : row[0][i] | row[1][i])));
      const ans = m.dilim[Math.floor(m.hole / 3)][m.hole % 3];
      assert.ok(q.options[q.answer].key.endsWith('|' + ans.join('')));
      assert.ok(q.options.every((x) => x.key.split('|').pop() !== '0000'), 'boş şık yok');
      if (m.kind === 'ceyrek') assert.strictEqual(m.hole % 3, 2);
    }
    if (m.kind === 'nokta') {
      const n = (k) => k.split('|').pop().split('').filter((c) => c === '1').length;
      const c = q.options.map((x) => n(x.key));
      assert.strictEqual(new Set(c).size, 4, 'nokta şıklarında sayılar farklı');
      assert.ok(q.explain.includes(c[q.answer] + ' noktalı'));
    }
    if (m.kind === 'demet') assert.ok(q.options.every((x) => /^demet\|/.test(x.key)));
  }
  ['demet', 'ceyrek', 'nokta', 'ceyrekX'].forEach((k) => assert.ok(say[k] > 30, k + ' ' + say[k]));
  // çerçeve türü Zor'daki üç özellikli tabloda üçüncü özellik olabilir
  let cer = 0;
  for (let seed = 1; seed <= 400; seed++) { const q = gen('matrix', 3, seed); if (q.options.every((x) => /\|(tek|cift|kesik)$/.test(x.key))) cer++; }
  assert.ok(cer > 5, 'çerçeve: ' + cer);
  // adlar ve anahtarlar
  const S = B.Shapes;
  assert.strictEqual(S.name({ aile: 'demet', color: 'red', n: 3, yon: 135 }), '3 sağa yatık kırmızı çizgi');
  assert.notStrictEqual(S.key({ shape: 'square', color: 'red', cerceve: 'cift' }), S.key({ shape: 'square', color: 'red', cerceve: 'kesik' }));
  assert.strictEqual(S.key({ shape: 'square', color: 'red' }).split('|').length, 8, 'çerçevesiz eski anahtar değişmedi');
});

test('üç kademe var ve adları Kolay, Orta, Zor (En Zor kaldırıldı)', () => {
  assert.deepStrictEqual(B.LEVELS, [1, 2, 3]);
  assert.deepStrictEqual(B.LEVEL_NAMES.slice(1), ['Kolay', 'Orta', 'Zor']);
  assert.strictEqual(B.TOP, 3);
});

test('kademe yükseldikçe sorular büyür: küp sayısı, hafıza resmi', () => {
  const avg = (fn) => LEVELS.map((lv) => { let t = 0; for (let seed = 1; seed <= 200; seed++) t += fn(gen.apply(null, [fn.id, lv, seed])); return t / 200; });
  const cubes = (q) => q.meta.heights.flat().reduce((a, b) => a + b, 0); cubes.id = 'cubes';
  const pics = (q) => q.meta.shown.length; pics.id = 'memory';
  for (const fn of [cubes, pics]) {
    const a = avg(fn);
    for (let i = 1; i < a.length; i++) assert.ok(a[i] >= a[i - 1], fn.id + ': ' + a.join(' < '));
    assert.ok(a[a.length - 1] > a[0], fn.id);
  }
});

test('üst üste çizgiler: her iki çizgi kesişir, sıra tek biçimde belirlenir ve cevap sırayla tutar', () => {
  const cross = (a, b) => {
    const d = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const A = [a.x0, a.y0], B2 = [a.x1, a.y1], C = [b.x0, b.y0], D = [b.x1, b.y1];
    return d(A, B2, C) * d(A, B2, D) < 0 && d(C, D, A) * d(C, D, B2) < 0;
  };
  forEach('stack', (q, lv) => {
    const m = q.meta, n = m.n, L = m.lines;
    assert.strictEqual(n, [0, 4, 5, 6, 6][lv]);
    assert.strictEqual(new Set(m.order).size, n, 'her çizgi ayrı renkte');
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(cross(L[i], L[j]), 'kesişmeyen çizgi çifti');
    const styles = new Set(L.map((l) => l.style));
    if (lv < 3) assert.deepStrictEqual(Array.from(styles), ['straight']);
    if (lv === 3) { assert.strictEqual(styles.size, 1); assert.ok(!styles.has('straight')); }
    if (m.ask === 'rank' || m.ask === 'above' || m.ask === 'below') {
      assert.strictEqual(q.options[q.answer].key, 'l' + m.answer);
      if (m.ask === 'above') assert.strictEqual(m.order.indexOf(m.answer), m.ref + 1);
      if (m.ask === 'below') assert.strictEqual(m.order.indexOf(m.answer), m.ref - 1);
    } else {
      assert.strictEqual(value(q), m.answer);
      assert.strictEqual(m.answer, m.ask === 'countAbove' ? n - 1 - m.ref : m.ref);
      for (const o of q.options) assert.ok(o.value <= n - 1);
    }
    assert.strictEqual(m.ask === 'rank', lv < 4);
  });
});

test('döndürme: sağa ya da sola sayılı çeyrek turların sonucu bağımsız hesapla aynı', () => {
  const cw = (m) => m.map((_, r) => m.map((__, c) => m[m.length - 1 - c][r]));
  const seen = new Set();
  for (const lv of [1, 2, 3]) for (let seed = 1; seed <= RUNS; seed++) {
    const q = gen('rotate', lv, seed), m = q.meta;
    if (m.obj) {
      // resim, harf ya da bayrak: doğru şık aynalanmamış, açısı sağa k çeyrek tur
      const deg = ((m.right ? 90 * m.k : 360 - 90 * m.k) % 360);
      assert.strictEqual(q.options[q.answer].key, B.Shapes.objKey(m.obj, { rot: deg, mirror: false }));
      assert.strictEqual(new Set(q.options.map((o) => o.html)).size, 4);
      seen.add((m.right ? 'sağa' : 'sola') + m.k);
      continue;
    }
    let g = m.m;
    for (let i = 0; i < (m.right ? m.k : 4 - m.k); i++) g = cw(g);      // sola k kez = sağa 4 - k kez
    assert.deepStrictEqual(m.result, g);
    assert.ok(q.options[q.answer].key.indexOf(g.map((r) => r.join('')).join('/')) === 1);
    assert.ok(m.k >= 1 && m.k <= (lv < 3 ? 1 : 2), 'Kolay ve Orta en çok 1, Zor en çok 2 çeyrek tur');
    if (!/yarım tur/.test(q.prompt)) assert.ok(q.prompt.indexOf((m.right ? 'sağa' : 'sola') + ' doğru ' + ['', 'bir', 'iki', 'üç'][m.k] + ' kez') > 0, q.prompt);
    seen.add((m.right ? 'sağa' : 'sola') + m.k);
  }
  assert.strictEqual(seen.size, 4, 'iki yön ve bir, iki kez dönüşlerin hepsi çıkıyor');
});

test('şekil şifresi: örnek tek yöne uyar, cevap kuralla üretilir', () => {
  forEach('cipher', (q, lv) => {
    const m = q.meta, rev = lv >= 4;
    assert.strictEqual(m.rev, rev);
    const enc = (seq) => { const o = seq.map((k) => m.f[k]); return rev ? o.reverse() : o; };
    assert.deepStrictEqual(enc(m.ex), m.exCode);
    assert.deepStrictEqual(enc(m.target), m.answer);
    assert.ok(new Set(m.ex).size < m.ex.length, 'örnekte tekrar eden şekil olmalı');
    assert.ok(m.target.every((k) => m.ex.includes(k)), 'hedefteki her şekil örnekte görülmüş olmalı');
    assert.ok(!/[A-ZÇĞİÖŞÜ]{2}/.test(q.stem.replace(/<[^>]*>/g, '')), 'soruda harf olmamalı');
  });
});

// örnek satırı (ex) ile şifreli satır, düz ya da ters okumada tek bir eşlemeye uyuyor mu
function cipherUyar(ex, coded, ters) {
  const m = {};
  return ex.every((k, i) => { const c = coded[ters ? ex.length - 1 - i : i]; if (m[k] != null && m[k] !== c) return false; m[k] = c; return true; });
}

test('şekil şifresi: örnekten çıkarılan kuralla cevap şıklarda tek ve eşleme tutarlı', () => {
  const sig = (o) => o.html.replace(/\s+/g, '');
  const run = (lv, seed) => {
    const q = gen('cipher', lv, seed), m = q.meta, w = 'kademe ' + lv + ' tohum ' + seed;
    assert.strictEqual(new Set(m.all.map((a) => B.Shapes.key(a))).size, m.all.length, w);
    const coded = m.rev ? m.exCode.slice().reverse() : m.exCode, map = {}, back = {};
    m.ex.forEach((k, i) => { assert.ok(map[k] == null || map[k] === coded[i], w + ' tutarsız eşleme'); map[k] = coded[i]; back[coded[i]] = k; });
    // görünen şekil olarak da tutarlı: aynı şekil hep aynı karşılığa, farklı şekiller farklı karşılığa
    const vis = (k) => B.Shapes.key(m.all[k]), seen = {}, seenBack = {};
    m.ex.forEach((k, i) => { const a = vis(k), b = vis(coded[i]); assert.ok(seen[a] == null || seen[a] === b, w); seen[a] = b; assert.ok(seenBack[b] == null || seenBack[b] === a, w); seenBack[b] = a; });
    const out = m.target.map((k) => map[k]);
    assert.deepStrictEqual(m.rev ? out.reverse() : out, m.answer, w);
    assert.strictEqual(q.options.filter((o) => o.key === q.options[q.answer].key).length, 1, w);
    assert.strictEqual(new Set(q.options.map(sig)).size, q.options.length, w + ' aynı görünen şık');
    assert.ok(!m.rev && !/tersten|sıra da değişmiş/.test(q.prompt), w);   // gizli ters yazma 2026-12-16'da kalktı
    assert.ok(!cipherUyar(m.ex, m.exCode, true), w + ' örnek tersten okununca da tutarlı');
  };
  for (const lv of [1, 2, 3]) for (let seed = 1; seed <= 1500; seed++) run(lv, seed);
});

test('sayısal türlerde sayılar küçük kalır (kâğıt kalem gerekmez)', () => {
  forEach('machine', (q) => q.meta.mode !== 'sekil' && q.meta.rows.forEach((r) => assert.ok(r.out <= 30 && r.ins.every((x) => x <= 20), 'makine: ' + JSON.stringify(r))));
  forEach('fruit', (q) => assert.ok(Math.max(...Object.values(q.meta.vals)) <= 7 && q.meta.ans <= 30, 'meyve: ' + q.meta.ans));
});

/* ---------- Kademe ayrışması (2026-12-05 denetimi) ---------- */
test('kademeler ayrışır: komşu kademeler aynı soruyu üretmez', () => {
  // eskiden Küp Görünümü'nde Orta soruların ~%90'ı Kolay'da, Küp Sayma'da ~%15'i birebir çıkıyordu
  // 2026-12-09: beş türden bütün türlere yayıldı (Döndürme'de Orta'nın %21'i Kolay'da, Ayna'da Zor'un %19'u Orta'da çıkıyordu)
  for (const type of B.CATS.map((c) => c.id)) {
    const keys = [1, 2, 3].map((lv) => { const s = new Set(); for (let seed = 1; seed <= 400; seed++) s.add(B.qKey(gen(type, lv, seed))); return s; });
    for (const pair of [[1, 0], [2, 1]]) {
      let hit = 0;
      keys[pair[0]].forEach((k) => { if (keys[pair[1]].has(k)) hit++; });
      assert.ok(hit / keys[pair[0]].size < 0.02, type + ': kademe ' + (pair[0] + 1) + ' sorularının %' + Math.round(100 * hit / keys[pair[0]].size) + ' kadarı alt kademede de var');
    }
  }
});

test('şekil örüntüsü: Kolay tek, Orta iki, Zor üç özellik izletir', () => {
  for (let seed = 1; seed <= 300; seed++) {
    assert.ok(!/İkisi birlikte|Renkler sırayla|kare her adımda/.test(gen('pattern', 1, seed).explain), 'Kolayda tek özellik');
    const e3 = gen('pattern', 3, seed).explain;
    assert.ok(/Boyut|kare .* ilerliyor\. .* kare|Çizgi sayısı .* çizgiler .* renkler sırayla/.test(e3), 'Zorda üç özellik ya da iki kareli halka: ' + e3);
    assert.ok(!/üçgen/.test(e3));
  }
});

test('eşitlik: cevap verilen satırların hiçbirinden doğrudan okunmaz', () => {
  // sorulan taraf bir satırın bir yanıyla aynıysa öbür yanı sorulan birim şekil cinsinden olmamalı
  for (const lv of [1, 2, 3]) for (let seed = 1; seed <= 300; seed++) {
    const m = gen('equiv', lv, seed).meta, same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sum = (a) => a.reduce((p, c) => p + c, 0);
    const reads = (x, y) => same(x, m.ask) && y[m.unit] === sum(y);
    assert.ok(!m.rows.some((r) => reads(r.left, r.right) || reads(r.right, r.left)), 'kademe ' + lv + ' tohum ' + seed);
  }
});

/* Eşitlik kademeleri (2026-12-09): Enes'in verisinde en zayıf tür; Orta ve Zor üç bilinmeyenli denklem sistemiydi
   (soruların dörtte biri kesirli oran istiyordu). Zorluk artık yerine koyma adımından gelir. */
test('eşitlik: Orta zincir, Zor iki adım; şekiller birim şeklin tam katı, kesirli oran yok', () => {
  const kinds = { 2: new Set(), 3: new Set() }, answers = new Set();
  for (const lv of [2, 3]) for (let seed = 1; seed <= 600; seed++) {
    const q = gen('equiv', lv, seed), m = q.meta, w = m.small, where = 'kademe ' + lv + ' tohum ' + seed;
    kinds[lv].add(m.kind);
    if (lv === 2) answers.add(m.answer);
    assert.strictEqual(w[m.unit], 1, 'birim şekil 1 değil: ' + where);
    assert.strictEqual(m.rows.length, 2, where);
    // her satırın bir yanı tek cins şekil: iki yandan şekil silmek gerekmez
    m.rows.forEach((r) => assert.ok([r.left, r.right].some((s) => s.filter((c) => c > 0).length === 1), 'iki yanı da karışık satır: ' + where));
    assert.ok(m.answer >= 2 && m.answer <= 12, where);
    assert.ok(!/değer verelim/.test(q.explain), 'açıklama adım adım olmalı: ' + where);
    assert.ok(q.explain.includes(String(m.answer)), where);
    assert.strictEqual(q.options[q.answer].value, m.rows.length && m.ask.reduce((p, c, i) => p + c * w[i], 0), where);
  }
  assert.deepStrictEqual([...kinds[2]], ['zincir']);
  assert.deepStrictEqual([...kinds[3]].sort(), ['cikar', 'katman', 'toplam']);
  assert.deepStrictEqual([...answers].sort((a, b) => a - b), [4, 6, 8, 9, 12]);
});

test('eşitlik: Kolay tek eşitlik ve açıklaması tek adım; kullanılmayan 4. kademe de üretilebilir', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const q = gen('equiv', 1, seed);
    assert.strictEqual(q.meta.rows.length, 1);
    assert.ok(!/değer verelim/.test(q.explain), 'tohum ' + seed + ': ' + q.explain);
    assert.doesNotThrow(() => gen('equiv', 4, seed), 'kademe 4 tohum ' + seed);
  }
});

test('mini sudoku (Zor): kutu kuralı olmadan çözülmez', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const m = gen('sudoku', 3, seed).meta, p = m.puzzle, seen = new Set();
    for (let i = 0; i < m.n; i++) { if (p[m.ask[0]][i]) seen.add(p[m.ask[0]][i]); if (p[i][m.ask[1]]) seen.add(p[i][m.ask[1]]); }
    assert.ok(m.n - seen.size > 1, 'tohum ' + seed);
  }
});

/* ---------- Soru hata denetimi (2026-12-05) ---------- */
test('eşitlik: verilen her satır gerekli (aynı ya da fazladan satır yok)', () => {
  for (const lv of [2, 3]) for (let seed = 1; seed <= 300; seed++) {
    const m = gen('equiv', lv, seed).meta, keys = m.rows.map((r) => [JSON.stringify(r.left), JSON.stringify(r.right)].sort().join('='));
    assert.strictEqual(new Set(keys).size, keys.length, 'iki satır aynı: kademe ' + lv + ' tohum ' + seed);
  }
});

test('sayı örüntüsü: iç içe dizide katlanan dizinin son terimi sorulmaz', () => {
  // 2, 4, 8, ? hem 16 (iki katı) hem 14 (artış 2, 4, 6) ile savunulur
  let n = 0;
  for (let seed = 1; seed <= 3000; seed++) {
    const m = gen('numseq', 3, seed).meta;
    if (m.kind !== 'inter2') continue;
    n++;
    assert.ok(m.hole < m.seq.length - 1, 'tohum ' + seed);
  }
  assert.ok(n > 50);
});

test('şekil benzetmesi: sayı kuralında örnek 1 → 2 iken soru 2 → ? olmaz', () => {
  for (const lv of [1, 2, 3]) for (let seed = 1; seed <= 1500; seed++) {
    const m = gen('analogy', lv, seed).meta;
    if (m && m.A && m.C && m.ids && m.ids.indexOf('count') >= 0) assert.ok(!(m.A.count === 1 && m.C.count === 2), 'kademe ' + lv + ' tohum ' + seed);
  }
});

test('sayısal şıklar: doğru cevabın yeri mümkün yerler arasında eşit dağılır', () => {
  const at = [0, 0, 0, 0];
  for (let seed = 1; seed <= 4000; seed++) { const q = B.Q.finishNum(new B.RNG(seed), {}, 2, { min: 1 }); at[q.answer]++; }
  assert.strictEqual(at[2] + at[3], 0);                       // 2'nin altında yalnız 1 var
  assert.ok(Math.abs(at[0] - at[1]) < 400, 'A ' + at[0] + ', B ' + at[1]);
  const mid = [0, 0, 0, 0];
  for (let seed = 1; seed <= 4000; seed++) mid[B.Q.finishNum(new B.RNG(seed), {}, 12, { min: 0 }).answer]++;
  mid.forEach((c) => assert.ok(c > 800 && c < 1200, mid.join(',')));
});

test('şekil örüntüsü (Zor): 135°lik adım yok', () => {
  for (let seed = 1; seed <= 600; seed++) assert.ok(!/bir buçuk çeyrek/.test(gen('pattern', 3, seed).explain), 'tohum ' + seed);
});

test('gölge: gölgesi ayırt edilemeyen nesne çiftleri birlikte yok', () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'gen-extra.js'), 'utf8');
  for (const pair of [['🐫', '🐪'], ['🐎', '🦓'], ['🌷', '🌹']]) assert.ok(!(src.includes(pair[0]) && src.includes(pair[1])), pair.join(' '));
});

test('ayna saati: yönerge turuncu noktayı açıklar, şıklar yalnız noktadan elenmez', () => {
  let n = 0;
  for (let seed = 1; seed <= 1500; seed++) {
    const q = gen('mirror', 2, seed);
    if (!q.meta || q.meta.kind !== 'clock') continue;
    n++;
    assert.ok(/Turuncu nokta/.test(q.prompt));
    // şık anahtarı 'k<tepe açısı>,…': doğru şıkla aynı tepeye sahip en az iki yanlış şık olmalı
    const top = (o) => o.key.slice(1).split(',')[0], right = top(q.options[q.answer]);
    assert.ok(q.options.filter((o) => top(o) === right).length >= 3, 'tohum ' + seed);
  }
  assert.ok(n > 100);
});

test('katlama: yönerge delmeyi ve açmayı ayrı söyler', () => {
  for (const lv of [1, 2, 3]) assert.ok(/katlıyken delindi\. Kâğıt açılınca/.test(gen('fold', lv, 5).prompt));
});

test('desen tamamlama (Zor): döner desen yok', () => {
  // kareli desende yalnız ayna; sürekli resimde (üçüncü dalga) halka, duvar kâğıdı, çapraz bant
  for (let seed = 1; seed <= 300; seed++) { const m = gen('fillgap', 3, seed).meta; assert.ok(m.pic ? ['halka', 'duvar', 'capraz'].includes(m.kind) : ['mirror', 'half'].includes(m.kind)); }
});

test('meyve işlemleri: Zor kademede iki bilinmeyenli denklem yok; üç satır, karşılaştırma ve yerine koyma', () => {
  const kinds = {};
  for (let i = 0; i < 300; i++) {
    const q = gen('fruit', 3, 4000 + i);
    kinds[q.meta.kind] = 1;
    assert.ok(['ikili', 'kat', 'mix'].includes(q.meta.kind), q.meta.kind);
    assert.ok(q.meta.ans > 0);
    assert.strictEqual(q.meta.lines.length, 4, 'Zor: üç bilgi satırı ve soru (uzun zincir 4. kademede)');
    assert.strictEqual(new Set(Object.values(q.meta.vals)).size, 4, 'resimlerin değerleri farklı');
  }
  assert.strictEqual(Object.keys(kinds).length, 3);
});

test('terazi Zor: "kaç şekil" sorusunun açıklaması sayıyı ve sayılan şekilleri söyler', () => {
  let n = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const q = gen('balance', 3, seed);
    if (q.meta.ask !== 'count') continue;
    n++;
    assert.ok(q.meta.answer === 0 ? /Cevap 0\./.test(q.explain) : q.explain.includes(q.meta.answer + ' şekil var: '), q.explain);
  }
  assert.ok(n > 50);
});

test('şekil sayma: doğru şık dört konuma da dengeli gelir', () => {
  for (const lv of [1, 2, 3]) {
    const at = [0, 0, 0, 0];
    for (let seed = 1; seed <= 2000; seed++) at[gen('count', lv, seed).answer]++;
    at.forEach((n, i) => assert.ok(n / 2000 > 0.2 && n / 2000 < 0.3, 'kademe ' + lv + ' konum ' + i + ': %' + Math.round(n / 20)));
  }
});

test('gölge Kolay: havuz geniş (eskiden 74 soruda bitiyordu)', () => {
  const s = new Set();
  for (let seed = 1; seed <= 2000; seed++) s.add(B.qKey(gen('shadow', 1, seed)));
  // 2026-12-12: şekil grubu 40 kil resimden doğa ve havanın 11 resmine indi (Sinan'ın kararı); havuz buna göre
  assert.ok(s.size > 250, 'farklı soru: ' + s.size);
});

/* ---------- Usta turu (2026-12-09) ---------- */
test('usta turu: Şekil Tablosu ve Şeffaf Kâğıt\'ta sorular Zor\'un en zor ailelerinden', () => {
  assert.deepStrictEqual(B.USTA_ZOR, ['matrix', 'overlay']);
  B.USTA_ZOR.forEach((t) => assert.ok(B.USTA.includes(t)));
  assert.deepStrictEqual([5, 7, 10].map(B.ustaNeed), [4, 6, 8]);
  for (let seed = 1; seed <= 60; seed++) {
    const round = B.makeRound(B.ustaSpecs('matrix', 5), new B.RNG(seed));
    assert.strictEqual(round.length, 5);
    round.forEach((q) => { assert.ok(q.usta && q.level === 3); assert.ok(['xor', 'latin4', 'latin3', 'ceyrekX', 'yolX'].includes(q.meta.kind), q.meta.kind); });
    assert.strictEqual(new Set(round.map(B.qKey)).size, 5);
  }
  const mk = {};
  for (let seed = 1; seed <= 300; seed++) mk[B.generate('matrix', 3, new B.RNG(seed), { usta: true }).meta.kind] = 1;
  assert.deepStrictEqual(Object.keys(mk).sort(), ['ceyrekX', 'latin3', 'latin4', 'xor', 'yolX']);
  // Şeffaf Kâğıt Usta 2026-12-20'de eksik kâğıt sorusu oldu; aşağıda ayrı sınanır
  // usta seçeneği verilmezse üreticiler eskisi gibi
  for (let seed = 1; seed <= 100; seed++) assert.ok(['latin3', 'sum', 'union', 'ceyrek', 'nokta', 'yol'].includes(gen('matrix', 3, seed).meta.kind));
});

test('usta dalga 1: on bir tür 4. kademe dalından, tur içinde soru tekrarı yok, Zor\'la çakışma yok', () => {
  // 2026-12-10 akşam: sudoku, same, balance yeni ailelerle geri alındı; sym ve analogy eklendi
  const dalga = ['stack', 'parts', 'diff', 'code', 'path', 'span', 'sudoku', 'same', 'balance', 'sym', 'analogy'];
  assert.deepStrictEqual(B.USTA.slice().sort(), B.USTA_ZOR.concat(dalga, Object.keys(DALGA2)).sort());   // dalga 2 aşağıda sınanır
  ['fruit', 'machine', 'equiv', 'roll', 'net'].forEach((t) => assert.ok(!B.USTA.includes(t), t + ' şimdilik Usta\'ya uygun değil'));
  // 4. kademe dalı Zor'dan fazla düşünme adımı istemeyen tür bekletiliyor (Görsel Hafıza: yalnız 9 nesne)
  assert.deepStrictEqual(B.USTA_BEKLE, ['memory']);
  B.USTA_BEKLE.forEach((t) => assert.ok(!B.USTA.includes(t), t + ' dalı düzelene kadar Usta\'da değil'));
  dalga.forEach((t) => {
    assert.ok(B.catById(t), t);
    const sp = B.ustaSpecs(t, 5);
    assert.ok(sp.every((x) => x.level === B.USTA_LV && x.usta));
    const zor = new Set();
    for (let s = 1; s <= 300; s++) zor.add(B.qKey(B.generate(t, 3, new B.RNG(s))));
    for (let seed = 1; seed <= 40; seed++) {
      const round = B.makeRound(sp, new B.RNG(seed));
      assert.strictEqual(round.length, 5);
      assert.strictEqual(new Set(round.map(B.qKey)).size, 5, t + ' turda aynı soru');
      round.forEach((q) => {
        assert.ok(q.usta && q.level === 4, t);
        assert.strictEqual(q.options.length, 4);
        assert.ok(q.answer >= 0 && q.answer < 4);
        assert.ok(!zor.has(B.qKey(q)), t + ' Usta sorusu Zor sorusuyla aynı');
      });
    }
  });
  B.USTA_ZOR.forEach((t) => assert.ok(B.ustaSpecs(t, 3).every((x) => x.level === B.TOP && x.usta)));
});

test('meyveli işlem Zor: doğru şık dört konuma dengeli dağılır, cevap en az 3', () => {
  const pos = [0, 0, 0, 0], N = 2000;
  for (let s = 1; s <= N; s++) { const q = B.generate('fruit', 3, new B.RNG(s)); pos[q.answer]++; assert.ok(q.meta.ans >= 3 && q.meta.ans <= 30); }
  pos.forEach((n, i) => assert.ok(n / N > 0.2 && n / N < 0.3, 'ABCD'[i] + ' konumu %' + Math.round(100 * n / N)));
});

test('küp açılımı: Orta ve Zor\'da "küp olmaz" biçimi de çıkar, Kolay\'da çıkmaz', () => {
  const oran = (lv) => { let n = 0; for (let s = 1; s <= 600; s++) if (B.generate('net', lv, new B.RNG(s)).meta.kind === 'olmaz') n++; return n / 600; };
  assert.strictEqual(oran(1), 0);
  assert.ok(oran(2) > 0.25 && oran(2) < 0.45);
  assert.ok(oran(3) > 0.25 && oran(3) < 0.42);
});

test('yeni şekil aileleri: Şekil Örüntüsü\'nde dönen çeyrek dilim (Orta) ve çizgi demeti (Zor)', () => {
  let ce = 0, de = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const q = B.generate('pattern', 2, new B.RNG(seed));
    if (q.meta && q.meta.kind === 'ceyrekDon') {
      ce++;
      const ds = q.meta.ds;
      for (let i = 1; i < ds.length; i++) assert.deepStrictEqual(ds[i], [ds[i - 1][3], ds[i - 1][0], ds[i - 1][1], ds[i - 1][2]]);
      assert.ok(q.options[q.answer].key.endsWith('|' + ds[q.meta.hole].join('')));
      assert.strictEqual(new Set(q.options.map((o) => o.key)).size, 4);
    }
    const z = B.generate('pattern', 3, new B.RNG(seed));
    if (/^Çizgi sayısı/.test(z.explain)) { de++; assert.ok(z.options.every((o) => /^demet\|/.test(o.key))); }
  }
  assert.ok(ce > 30 && de > 30, ce + ' ' + de);
});

/* ---------- Usta dalları (2026-12-10 akşam): sudoku, same, balance, sym, analogy ---------- */
const USTA5 = ['sudoku', 'same', 'balance', 'sym', 'analogy'];
const ustaSeed = (i) => 1000003 + 7919 * i;
const aile = (t, q) => (t === 'sym' ? q.meta.mode || 'tamamla' : q.meta.kind);

test('usta dalları: doğrudan çağrıda hata yok, Zor\'la kesişim yok, aile Zor\'dakinden farklı, doğru şık dengeli, turda tekrar yok', () => {
  USTA5.forEach((t) => {
    const zor = new Set(), zAile = new Set(), pos = [0, 0, 0, 0], uAile = new Set();
    for (let i = 0; i < 300; i++) {
      assert.doesNotThrow(() => B.GEN[t](new B.RNG(ustaSeed(i)), 4), t + ' doğrudan çağrı ' + i);
      const z = B.generate(t, 3, new B.RNG(ustaSeed(i)));
      zor.add(B.qKey(z)); zAile.add(aile(t, z));
    }
    let kes = 0;
    for (let i = 0; i < 300; i++) {
      const q = B.generate(t, 4, new B.RNG(ustaSeed(i)), { usta: true });
      if (zor.has(B.qKey(q))) kes++;
      pos[q.answer]++; uAile.add(aile(t, q));
      assert.strictEqual(q.options.length, 4, t);
    }
    assert.ok(kes / 300 < 0.02, t + ' Zor kesişimi ' + kes);
    uAile.forEach((a) => assert.ok(a && !zAile.has(a), t + ': Usta ailesi ' + a + ' Zor\'da da var'));
    pos.forEach((n, k) => assert.ok(n / 300 >= 0.18 && n / 300 <= 0.32, t + ' ' + 'ABCD'[k] + ' konumu %' + Math.round(n / 3)));
    for (let s = 1; s <= 40; s++) {
      const round = B.makeRound(B.ustaSpecs(t, 5), new B.RNG(s));
      assert.strictEqual(round.length, 5);
      assert.strictEqual(new Set(round.map(B.qKey)).size, 5, t + ' turda aynı soru');
    }
  });
});

test('sudoku Usta: hedef tek adımda çıkmaz, önce bir yardımcı kare bulunur; bulmaca tek çözümlü', () => {
  const cells = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells.push([r, c]);
  const un = (a, b) => a[0] === b[0] || a[1] === b[1] || (a[0] >> 1 === b[0] >> 1 && a[1] >> 1 === b[1] >> 1);
  const cand = (g, p) => [1, 2, 3, 4].filter((v) => !cells.some((x) => g[x[0]][x[1]] === v && un(x, p)));
  for (let i = 0; i < 300; i++) {
    const q = B.generate('sudoku', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, g = m.puzzle.map((r) => r.slice());
    let n = 0, sol = null;
    const go = (k) => { if (n > 1) return; if (k === 16) { n++; sol = g.map((r) => r.slice()); return; } const p = cells[k]; if (g[p[0]][p[1]]) return go(k + 1); for (const v of cand(g, p)) { g[p[0]][p[1]] = v; go(k + 1); g[p[0]][p[1]] = 0; } };
    go(0);
    assert.strictEqual(n, 1, 'tek çözüm');
    assert.strictEqual(q.options[q.answer].key, 'c' + m.cols[sol[m.ask[0]][m.ask[1]] - 1]);
    const c0 = cand(m.puzzle, m.ask);
    assert.ok(c0.length >= 2, 'hedefin ilk bakışta en az iki adayı var');
    const birim = [(p) => p[0] === m.ask[0], (p) => p[1] === m.ask[1], (p) => p[0] >> 1 === m.ask[0] >> 1 && p[1] >> 1 === m.ask[1] >> 1];
    assert.ok(!birim.some((u) => c0.some((v) => cells.filter((p) => u(p) && !m.puzzle[p[0]][p[1]] && cand(m.puzzle, p).includes(v)).length === 1)), 'hedef "tek yer" de değil');
    const h = m.help, ch = cand(m.puzzle, h);
    assert.strictEqual(ch.length, 1, 'yardımcı kare tek adımda çıkar');
    const g2 = m.puzzle.map((r) => r.slice()); g2[h[0]][h[1]] = ch[0];
    assert.strictEqual(cand(g2, m.ask).length, 1, 'yardımcı yerleşince hedefin tek adayı kalır');
    assert.ok(/^Soru işaretine ilk bakışta .* Önce \d\. satır \d\. sütundaki boş kareyi bul/.test(q.explain) && q.explain.includes('Sonra soru işaretine dön'), q.explain);
  }
});

test('aynısını bul Usta: iki parça birleşince tek şık denk gelir; ızgara Zor boyunu aşmaz; dizi dalı doğrudan çağrıda hata vermez', () => {
  const G = B.Shapes.Grid;
  for (let i = 0; i < 300; i++) {
    const q = B.generate('same', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, P = m.pieces;
    const full = m.split === 'dikey' ? P[0].map((r, k) => r.concat(P[1][k])) : P[0].concat(P[1]);
    assert.strictEqual(full.length, 6); assert.strictEqual(full[0].length, 6);
    assert.strictEqual(q.options.filter((o) => o.key === G.key(full)).length, 1);
    assert.strictEqual(q.options[q.answer].key, G.key(full));
    const ters = m.split === 'dikey' ? P[1].map((r, k) => r.concat(P[0][k])) : P[1].concat(P[0]);
    assert.ok(q.options.some((o) => o.key === G.key(ters)) || q.options.some((o) => { const g = o.key.split('/'); let d = 0; g.forEach((r, a) => Array.from(r).forEach((v, b) => { if (Number(v) !== ters[a][b]) d++; })); return d === 1; }), 'ters sıradaki birleşim (ya da bir karesi farklı hâli) şıklarda');
  }
  // kök neden: dönen şekilli dizide damla ile kalp birlikte seçiliyordu; şimdi Kolay-Zor'da doğrudan çağrı hiç hata vermez
  for (const lv of [1, 2, 3, 4]) for (let i = 0; i < 300; i++) assert.doesNotThrow(() => B.GEN.same(new B.RNG(ustaSeed(i)), lv), 'kademe ' + lv);
});

test('terazi Usta: bütün tutarlı ağırlıklarda aynı tek cevap; üç terazi de gerekli; sayı yok', () => {
  for (let i = 0; i < 300; i++) {
    const q = B.generate('balance', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta;
    assert.strictEqual(m.kind, 'ortakSira');
    const sat = (w, list) => list.every((s) => Math.sign(s.R.reduce((a, k) => a + w[k], 0) - s.L.reduce((a, k) => a + w[k], 0)) === s.tilt);
    const ext = (w) => { const v = m.ask === 'agir' ? Math.max(...w) : Math.min(...w); return w.filter((x) => x === v).length === 1 ? w.indexOf(v) : -1; };
    const cevaplar = (list) => { const s = new Set(); for (let a = 1; a <= 7; a++) for (let b = 1; b <= 7; b++) for (let c = 1; c <= 7; c++) for (let d = 1; d <= 7; d++) if (sat([a, b, c, d], list)) s.add(ext([a, b, c, d])); return s; };
    assert.deepStrictEqual([...cevaplar(m.scales)], [m.answer]);
    assert.strictEqual(q.options[q.answer].key, B.Shapes.key(m.figs[m.answer]));
    [0, 1, 2].forEach((k) => assert.ok(cevaplar(m.scales.filter((_, j) => j !== k)).size > 1, 'iki terazi yetmemeli'));
    assert.ok(m.scales.some((s) => s.tur !== 'tek'));
    assert.ok(m.scales.every((s) => s.L.length <= 2 && s.R.length <= 2));
  }
});

test('simetri Usta: 5×5 tek renk; eksen sayısı dört ekseni yoklayan bağımsız sayımla aynı; 0, 1, 2, 4 dengeli', () => {
  // 2026-12-10: Usta sorularının yarısı bozan kareye dokun (tests/serit.test.js); eksen sorusu sayısı aynı kalsın diye 600 tohum
  const say = {};
  let ek = 0;
  for (let i = 0; i < 600; i++) {
    const q = B.generate('sym', 4, new B.RNG(ustaSeed(i)), { usta: true }), g = q.meta.m, N = g.length;
    if (q.meta.mode !== 'eksen') { assert.strictEqual(q.meta.mode, 'bozanDokun'); continue; }
    ek++;
    assert.strictEqual(N, 5);
    assert.ok(new Set([].concat(...g).filter(Boolean)).size === 1, 'renk ipucu olmasın');
    const tut = (f) => g.every((row, r) => row.every((v, c) => { const t = f(r, c); return v === g[t[0]][t[1]]; }));
    const n = [(r, c) => [r, N - 1 - c], (r, c) => [N - 1 - r, c], (r, c) => [c, r], (r, c) => [N - 1 - c, N - 1 - r]].filter(tut).length;
    assert.strictEqual(q.options[q.answer].value, n);
    assert.strictEqual(q.options.filter((o) => o.value === n).length, 1);
    assert.ok(B.seritMi(q), 'cevap rakam şeridiyle');
    say[n] = (say[n] || 0) + 1;
  }
  assert.ok(ek / 600 > 0.4 && ek / 600 < 0.6, 'eksen payı ' + ek);
  assert.deepStrictEqual(Object.keys(say).sort(), ['0', '1', '2', '4']);
  Object.values(say).forEach((v) => assert.ok(v / ek > 0.18 && v / ek < 0.32, JSON.stringify(say)));
});

test('şekil benzetmesi Usta: yalnız iç-dış ailesi, dönme ve ayna yok; kural örnekten çıkarılınca tek şık denk gelir', () => {
  const kinds = {};
  const parse = (k) => { const p = k.split('|'), inn = p[7].split('.'); return { os: p[0], oc: p[1], is: inn[0], ic: inn[1], rot: p[4], ayna: p[5] }; };
  for (let i = 0; i < 300; i++) {
    const q = B.generate('analogy', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta;
    kinds[m.kind] = 1;
    assert.ok(['inout', 'inoutSekil', 'inoutRenk'].includes(m.kind), m.kind);
    q.options.forEach((o) => { const x = parse(o.key); assert.ok(x.rot === '0' && x.ayna === '0', 'şıkta dönme/ayna: ' + o.key); });
    const A = parse(m.ornek[0]), Bb = parse(m.ornek[1]), C = parse(m.ornek[2]);
    const s = Bb.os === A.is, c = Bb.oc === A.ic, w = { os: s ? C.is : C.os, oc: c ? C.ic : C.oc, is: s ? C.os : C.is, ic: c ? C.oc : C.ic };
    const es = (x) => x.os === w.os && x.oc === w.oc && x.is === w.is && x.ic === w.ic;
    assert.strictEqual(q.options.filter((o) => es(parse(o.key))).length, 1);
    assert.ok(es(parse(q.options[q.answer].key)));
  }
  assert.deepStrictEqual(Object.keys(kinds).sort(), ['inout', 'inoutRenk', 'inoutSekil']);
});

/* ---------- Nokta yolu ve yeni aile bağlantıları (2026-12-10) ---------- */
const S = B.Shapes;
const kenarlar = (e) => new Set(e.map((v, i) => (v ? i : -1)).filter((i) => i >= 0));

test('nokta yolu (beşinci aile): 12 bağlantı komşu noktalar arasında, anahtar her bağlantıyı ayırır, ad sayıyı söyler', () => {
  assert.strictEqual(S.YOL_KENAR.length, 12);
  S.YOL_KENAR.forEach((k) => { const d = Math.abs(k[0] - k[1]); assert.ok((d === 1 && Math.floor(k[0] / 3) === Math.floor(k[1] / 3)) || d === 3, 'yalnız yatay ya da dikey komşu: ' + k); });
  assert.strictEqual(new Set(S.YOL_KENAR.map((k) => k.join())).size, 12);
  const e = Array(12).fill(0); e[0] = 1; e[7] = 1;
  const f = { aile: 'yol', color: 'blue', e: e };
  assert.strictEqual(S.name(f), '2 bağlantılı mavi nokta yolu');
  const keys = new Set();
  for (let i = 0; i < 12; i++) { const x = e.slice(); x[i] = 1 - x[i]; keys.add(S.key({ aile: 'yol', color: 'blue', e: x })); }
  assert.strictEqual(keys.size, 12);
  assert.ok(!keys.has(S.key(f)));
  const svg = S.fig(f);
  assert.strictEqual((svg.match(/<circle/g) || []).length, 9, 'dokuz sabit nokta');
  assert.strictEqual((S.fig({ aile: 'yol', color: 'red', e: Array(12).fill(0) }).match(/<circle/g) || []).length, 9);
});

test('nokta yolu tablosu: Zor\'da birleşim, Usta\'da xor; kural küme hesabıyla tutar, tek doğru şık', () => {
  let z = 0, u = 0;
  for (const [o, kind] of [[undefined, 'yol'], [{ usta: true }, 'yolX']]) for (let i = 0; i < 600; i++) {
    const q = B.generate('matrix', 3, new B.RNG(ustaSeed(i)), o), m = q.meta;
    if (m.kind !== kind) continue;
    if (o) u++; else z++;
    m.yol.forEach((row) => {
      const a = kenarlar(row[0]), b = kenarlar(row[1]), c = kenarlar(row[2]);
      const bek = kind === 'yol' ? new Set([...a, ...b]) : new Set([...a, ...b].filter((x) => !(a.has(x) && b.has(x))));
      assert.deepStrictEqual([...c].sort((x, y) => x - y), [...bek].sort((x, y) => x - y));
      if (kind === 'yolX') assert.ok([...a].some((x) => b.has(x)), 'xor satırında ortak bağlantı var (silinen görünür)');
    });
    const ans = m.yol[Math.floor(m.hole / 3)][m.hole % 3];
    const dogru = q.options.filter((x) => x.key.split('|').slice(2).join('') === ans.join(''));
    assert.strictEqual(dogru.length, 1);
    assert.strictEqual(q.options[q.answer], dogru[0]);
    assert.ok(q.options.every((x) => /^yol\|/.test(x.key) && x.key.split('|').slice(2).includes('1')), 'boş şık yok');
    if (kind === 'yol') assert.strictEqual(m.hole % 3, 2);
  }
  assert.ok(z > 60 && u > 50, z + ' ' + u);
  for (let i = 0; i < 400; i++) { const k = gen('matrix', 2, i).meta.kind; assert.ok(k !== 'yol' && k !== 'yolX', 'Orta\'da nokta yolu yok'); }
});

test('nokta yolu örüntüsü (Orta): kural ilk iki adımdan çıkar (uzama ya da ilerleme, yön), tek şık uyar', () => {
  const RING = [0, 1, 8, 11, 5, 4, 9, 6];
  let n = 0;
  for (let i = 0; i < 600; i++) {
    const q = B.generate('pattern', 2, new B.RNG(ustaSeed(i)));
    if (!q.meta || q.meta.kind !== 'yolDiz') continue;
    n++;
    const ds = q.meta.yol, h = q.meta.hole;
    assert.ok(h >= 2);
    ds.forEach((e) => assert.ok([2, 3, 7, 10].every((k) => !e[k]), 'yol dış halkada'));
    // bağımsız: halkadaki yerlerden adımı hesapla
    const yer = (e) => RING.map((k, j) => (e[k] ? j : -1)).filter((j) => j >= 0);
    const uz = yer(ds[1]).length - yer(ds[0]).length;
    assert.ok(uz === 0 || uz === 1);
    let bulundu = 0;
    for (const yon of [1, -1]) {
      const sonraki = (e) => { const a = new Set(yer(e)), x = Array(12).fill(0); a.forEach((j) => { x[RING[j]] = 1; }); const uc = [...a].filter((j) => !a.has((j + yon + 8) % 8)); if (uc.length !== 1) return null; x[RING[(uc[0] + yon + 8) % 8]] = 1; if (!uz) x[RING[[...a].filter((j) => !a.has((j - yon + 8) % 8))[0]]] = 0; return x; };
      let e = ds[0], ok = true;
      for (let j = 1; j < ds.length && ok; j++) { e = sonraki(e); ok = !!e && e.join('') === ds[j].join(''); }
      if (ok) bulundu++;
    }
    assert.strictEqual(bulundu, 1, 'yön tek biçimde belli');
    const dogru = q.options.filter((x) => x.key.split('|').slice(2).join('') === ds[h].join(''));
    assert.strictEqual(dogru.length, 1);
    assert.strictEqual(q.options[q.answer], dogru[0]);
  }
  assert.ok(n > 60, 'yolDiz ' + n);
  for (const lv of [1, 3]) for (let i = 0; i < 300; i++) { const q = gen('pattern', lv, i); assert.ok(!(q.meta && q.meta.kind === 'yolDiz'), 'yalnız Orta'); }
});

test('farklı olan: çeyrek dilim ve çizgi demeti aileleri; kuralı bozan tam bir şık, başka özellik üçe bir ayırmaz', () => {
  const say = {};
  for (const lv of [2, 3]) for (let i = 0; i < 600; i++) {
    const q = B.generate('odd', lv, new B.RNG(ustaSeed(i))), k = q.meta && q.meta.kind;
    if (!['ceyrekSay', 'demetSay', 'ceyrekKomsu'].includes(k)) continue;
    say[k] = (say[k] || 0) + 1;
    assert.strictEqual(lv, k === 'ceyrekKomsu' ? 3 : 2);
    const P = q.options.map((o) => o.key.split('|'));
    const ozel = k === 'demetSay' ? P.map((p) => p[2]) : k === 'ceyrekSay' ? P.map((p) => p[3].split('1').length - 1) : P.map((p) => (/^(1010|0101)$/.test(p[3]) ? 'karşı' : p[3].split('1').length - 1 === 2 ? 'yan' : 'başka'));
    const tek = ozel.map((v, j) => (ozel.filter((x) => x === v).length === 1 ? j : -1)).filter((j) => j >= 0);
    assert.deepStrictEqual(tek, [q.answer], k + ': ' + ozel.join(','));
    assert.strictEqual(new Set(ozel).size, 2);
    if (k === 'ceyrekKomsu') assert.ok(ozel.every((v) => v !== 'başka'), 'hepsinde iki dilim');
    (k === 'demetSay' ? [1, 3] : [1, 2]).forEach((f) => {
      const v = P.map((p) => p[f]), c = v.map((x) => v.filter((y) => y === x).length);
      assert.ok(!(c.filter((x) => x === 3).length === 3), k + ' alan ' + f + ' üçe bir ayırıyor: ' + v.join(','));
    });
    assert.strictEqual(new Set(q.options.map((o) => o.key)).size, 4);
  }
  ['ceyrekSay', 'demetSay', 'ceyrekKomsu'].forEach((k) => assert.ok(say[k] > 60, k + ' ' + say[k]));
});

test('şekil benzetmesi: nokta düzeni kuralı örnekten aranınca tek şık; kenar çizgisi kuralı alan farkıyla tek şık', () => {
  const kay = (on, d) => { const x = Array(9).fill(0); for (let i = 0; i < 9; i++) if (on[i]) { const r = Math.floor(i / 3) + d[0], c = (i % 3) + d[1]; if (r < 0 || r > 2 || c < 0 || c > 2) return null; x[r * 3 + c] = 1; } return x; };
  const parse = (k) => { const p = k.split('|'); return { c: p[1], on: Array.from(p[2]).map(Number) }; };
  const uyar = (kr, X, Y) => { let on = X.on.slice(); if (kr.t) on = on.map((v) => 1 - v); if (kr.d) { on = kay(on, kr.d); if (!on) return false; } return on.every((v, i) => !v || Y.on[i]) && Y.on.filter((v, i) => v && !on[i]).length === kr.e; };
  const KR = []; [null, [0, 1], [0, -1], [1, 0], [-1, 0]].forEach((d) => [0, 1].forEach((t) => [0, 1].forEach((e) => KR.push({ d: d, t: t, e: e }))));
  const NEXT = { basamak3: 'basamak4', basamak4: 'basamak5', basamak5: 'basamak6' };   // Şekil Benzetmesi'nin basamak zinciri
  const say = {};
  for (const lv of [2, 3]) for (let i = 0; i < 600; i++) {
    const q = B.generate('analogy', lv, new B.RNG(ustaSeed(i))), m = q.meta;
    if (m.kind === 'nokta2' || m.kind === 'nokta3') {
      say[m.kind] = (say[m.kind] || 0) + 1;
      assert.strictEqual(m.ids.length, lv);
      const A = parse(S.key(m.A)), Bb = parse(S.key(m.B)), C = parse(S.key(m.C));
      const kr = KR.filter((k) => uyar(k, A, Bb)), renk = A.c === Bb.c ? C.c : Bb.c;
      assert.ok(kr.length >= 1);
      const uyan = q.options.map((o, j) => (kr.some((k) => { const O = parse(o.key); return O.c === renk && uyar(k, C, O); }) ? j : -1)).filter((j) => j >= 0);
      assert.deepStrictEqual(uyan, [q.answer], 'seviye ' + lv + ' tohum ' + i);
    } else if ((m.kind === 'figs2' || m.kind === 'figs3') && m.ids.includes('cerceve')) {
      say[m.kind] = (say[m.kind] || 0) + 1;
      const [A, Bb, C] = m.ornek.map((k) => k.split('|'));
      assert.ok(A[8] && A[8] !== Bb[8], 'kenar çizgisi değişiyor');
      const w = C.map((c, j) => (A[j] === Bb[j] ? c : j === 4 ? String((+c + +Bb[j] - +A[j] + 720) % 360) : j === 6 ? String(+c + +Bb[j] - +A[j]) : j === 0 ? (NEXT[A[0]] === Bb[0] ? NEXT[c] : Bb[0]) : Bb[j])).join('|');
      assert.deepStrictEqual(q.options.map((o, j) => (o.key === w ? j : -1)).filter((j) => j >= 0), [q.answer]);
      assert.ok(!m.ids.includes('fill') && !m.ids.includes('inner'), 'kenar çizgisi dolgu ve iç şekille birlikte değil');
    }
  }
  ['nokta2', 'nokta3', 'figs2', 'figs3'].forEach((k) => assert.ok(say[k] > 40, k + ' ' + say[k]));
  for (let i = 0; i < 300; i++) { const k = gen('analogy', 1, i).meta; assert.ok(k.kind === 'figs1' && !k.ids.includes('cerceve')); }
});

/* ---------- Usta dalga 2 (2026-12-15): pattern, fillgap, cubes, fold, cipher ---------- */
const DALGA2 = { pattern: ['icice'], fillgap: ['mirror8', 'ust'], cubes: ['gizli'], fold: ['tersKat'], cipher: ['geri', 'eksik', 'ozellik'] };

test('usta dalga 2: listede; doğrudan çağrıda hata yok; yalnız Usta ailesi; Zor\'la kesişim yok; doğru şık dengeli; turda tekrar yok', () => {
  Object.keys(DALGA2).forEach((t) => {
    assert.ok(B.USTA.includes(t), t + ' Usta listesinde');
    const zor = new Set(), pos = [0, 0, 0, 0];
    for (let i = 0; i < 300; i++) {
      assert.doesNotThrow(() => B.GEN[t](new B.RNG(ustaSeed(i)), 4), t + ' doğrudan çağrı ' + i);
      const z = B.generate(t, 3, new B.RNG(ustaSeed(i)));
      zor.add(B.qKey(z));
      assert.ok(!DALGA2[t].includes(z.meta && z.meta.kind), t + ': Usta ailesi Zor\'da çıktı');
    }
    let kes = 0;
    for (let i = 0; i < 300; i++) {
      const sp = B.ustaSpecs(t, 1)[0], q = B.generate(t, sp.level, new B.RNG(ustaSeed(i)), { usta: true });
      assert.strictEqual(sp.level, 4, t);
      assert.ok(DALGA2[t].includes(q.meta.kind), t + ' ailesi ' + q.meta.kind);
      if (zor.has(B.qKey(q))) kes++;
      pos[q.answer]++;
      assert.strictEqual(q.options.length, 4, t);
    }
    assert.ok(kes / 300 < 0.02, t + ' Zor kesişimi ' + kes);
    pos.forEach((n, k) => assert.ok(n / 300 >= 0.18 && n / 300 <= 0.33, t + ' ' + 'ABCD'[k] + ' konumu %' + Math.round(n / 3)));
    for (let s = 1; s <= 40; s++) assert.strictEqual(new Set(B.makeRound(B.ustaSpecs(t, 5), new B.RNG(s)).map(B.qKey)).size, 5, t + ' turda aynı soru');
  });
});

test('şekil örüntüsü Usta: iki dizi iç içe; boşluk kendi dizisinin kuralından çıkar, komşudan çıkmaz; şıklarda tek doğru', () => {
  const R = { cw: (d) => [d[3], d[0], d[1], d[2]], ccw: (d) => [d[1], d[2], d[3], d[0]] };
  R.yarim = (d) => R.cw(R.cw(d));
  for (let i = 0; i < 300; i++) {
    const q = B.generate('pattern', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, h = m.hole;
    assert.ok(h >= 4 && h <= 5 && m.ds.length === 6);
    // her alt dizide gösterilen ardışık çiftler tek bir kurala uyar ve bu kural sorudaki kuraldır
    [0, 1].forEach((p) => {
      const uyan = Object.keys(R).filter((k) => { for (let j = p + 2; j < 6; j += 2) if (j !== h && j - 2 !== h && R[k](m.ds[j - 2]).join() !== m.ds[j].join()) return false; return true; });
      assert.deepStrictEqual(uyan, [m.kurallar[p]], 'tohum ' + i + ' dizi ' + p);
    });
    assert.strictEqual(R[m.kurallar[h % 2]](m.ds[h - 2]).join(), m.ds[h].join());
    const dogru = q.options.filter((o) => o.key === q.options[q.answer].key);
    assert.strictEqual(dogru.length, 1);
  }
});

test('desen tamamlama Usta: iki desen üst üste; her kare şerit ve kalıptan hesaplanır; dönme simetrili biçim yok', () => {
  let ust = 0;
  for (let i = 0; i < 300; i++) {
    const q = B.generate('fillgap', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta;
    assert.ok(!/^rot/.test(m.kind));
    if (m.kind !== 'ust') continue;
    ust++;
    assert.strictEqual(m.N, 8);
    const pd = Math.floor(m.p / 10), pt = m.p % 10;
    // kalıp, çakışmayan karelerden bulunur; şerit ise r + yön·c farkıyla
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const v = m.g[r][c], a = v === 1 || v === 3, b = v === 2 || v === 3;
      if (r + pt < 8) assert.strictEqual(b, m.g[r + pt][c] === 2 || m.g[r + pt][c] === 3, 'kalıp tekrar etmiyor ' + i);
      if (r + 1 < 8 && c - m.dir >= 0 && c - m.dir < 8) assert.strictEqual(a, m.g[r + 1][c - m.dir] === 1 || m.g[r + 1][c - m.dir] === 3, 'şerit çapraz değil ' + i);
    }
    assert.ok(pd !== pt);
  }
  assert.ok(ust > 100, 'ust ' + ust);
});

test('küp sayma Usta: görünmeyen küpler; hesap yok; cevap, hiçbir yüzü açık olmayan küplerin sayısı; görünen her küp gerçekten çizilir', () => {
  const dag = {};
  for (let i = 0; i < 400; i++) {
    const q = B.generate('cubes', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, h = m.heights, w = 'tohum ' + i;
    const var_ = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && h[x] != null && (h[x][y] || 0) > z;
    let gizli = 0, toplam = 0;
    h.forEach((col, x) => col.forEach((v, y) => {
      // izleyiciye yaklaştıkça yükseklik artmaz
      if (x) assert.ok(v <= h[x - 1][y], w);
      if (y) assert.ok(v <= h[x][y - 1], w);
      for (let z = 0; z < v; z++) {
        toplam++;
        const acik = !var_(x, y, z + 1) || !var_(x + 1, y, z) || !var_(x, y + 1, z);   // üst, sağ ön, sol ön yüzden biri açık
        if (!acik) gizli++;
        // açık yüzü olan küpün önünü (aynı bakış doğrusunda) başka küp tümüyle kapatmaz
        else for (let k = 1; k <= 4; k++) assert.ok(!var_(x + k, y + k, z + k), w + ' görünen küp kapanmış');
      }
    }));
    assert.strictEqual(m.total, toplam, w);
    assert.strictEqual(q.options[q.answer].value, gizli, w);
    assert.ok(gizli >= 2 && gizli <= 9, w);
    assert.ok(!/[×x] ?\d|kat\b/.test(q.prompt) && /görünmeyen/.test(q.prompt), w + ' istemde ölçü ya da hesap yok');
    assert.ok(!/stroke-dasharray/.test(q.stem), w + ' kutu çizgisi yok');
    assert.ok(B.seritMi(q), 'sayı şeridi');
    dag[gizli] = (dag[gizli] || 0) + 1;
  }
  assert.ok(Object.keys(dag).length >= 5, JSON.stringify(dag));
  Object.keys(dag).forEach((k) => assert.ok(dag[k] / 400 < 0.4, 'cevap ' + k + ' çok sık'));
});

test('katlama Usta: ters soru; iki katlama, düz 2-3 delik; cevap kalan çeyrek, yanlışlar üç ayna görüntüsü', () => {
  const yer = {};
  for (let i = 0; i < 400; i++) {
    const q = B.generate('fold', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, w = 'tohum ' + i, h = m.N / 2;
    assert.ok(m.vf && m.hf && !m.shaped && m.N === 6, w);
    assert.ok(m.folded.length >= 2 && m.folded.length <= 3 && m.holes.length === 4 * m.folded.length, w + ' Zor\'dan çok delik yok');
    assert.ok(/Katlıyken nasıl görünüyordu/.test(q.prompt) && /Açılınca/.test(q.stem), w);
    // kalan çeyrek ok yönlerinden: 1. ok yan katlama (vside kalan yan), 2. ok dikey katlama (hside kalan yan)
    assert.strictEqual(m.C0, m.vside === 'R' ? h : 0, w);
    assert.strictEqual(m.R0, m.hside === 'B' ? h : 0, w);
    // açılmış kâğıdın o çeyreğindeki delikler, katlıyken delinenlerdir
    const ceyrek = m.holes.filter((c) => c[0] >= m.R0 && c[0] < m.R0 + h && c[1] >= m.C0 && c[1] < m.C0 + h).map((c) => (c[0] - m.R0) + ',' + (c[1] - m.C0)).sort().join(';');
    assert.strictEqual(q.options[q.answer].key, 'f' + ceyrek, w);
    assert.strictEqual(m.folded.map((c) => c[0] + ',' + c[1]).sort().join(';'), ceyrek, w);
    // açılmış kâğıt iki eksende de simetrik
    const var_ = new Set(m.holes.map((c) => c[0] + ',' + c[1]));
    m.holes.forEach((c) => assert.ok(var_.has(c[0] + ',' + (m.N - 1 - c[1])) && var_.has((m.N - 1 - c[0]) + ',' + c[1]), w));
    // öbür üç şık cevabın ayna görüntüleri ve dördü de ayrı
    const ayna = (v, d) => 'f' + m.folded.map((c) => (d ? h - 1 - c[0] : c[0]) + ',' + (v ? h - 1 - c[1] : c[1])).sort().join(';');
    assert.deepStrictEqual(q.options.map((o) => o.key).sort(), [ayna(0, 0), ayna(1, 0), ayna(0, 1), ayna(1, 1)].sort(), w);
    assert.strictEqual(new Set(q.options.map((o) => o.key)).size, 4, w);
    q.options.forEach((o, k) => { if (k !== q.answer) assert.ok(m.tuzak[o.key], w); });
    yer[m.vside + m.hside] = (yer[m.vside + m.hside] || 0) + 1;
  }
  ['LT', 'LB', 'RT', 'RB'].forEach((k) => assert.ok(yer[k] > 60, 'kalan çeyrek ' + k + ' ' + yer[k]));
});

test('şeffaf kâğıt Usta: eksik kâğıt; 3×3 iki kâğıt; doğru şık bilinen kâğıtla sonucu veren tek şık; yanlışların adı var', () => {
  const ust = (a, b) => JSON.stringify(a.map((row, r) => row.map((v, c) => v | b[r][c])));
  const coz = (key) => key.slice(1).split('/').map((row) => row.split('').map((ch) => parseInt(ch, 16)));
  const adSay = {};
  for (let i = 0; i < 500; i++) {
    const sp = B.ustaSpecs('overlay', 1)[0], q = B.generate('overlay', sp.level, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, w = 'tohum ' + i;
    assert.strictEqual(sp.level, 3);
    assert.ok(m.kind === 'eksikKagit' && m.n === 3 && m.sheets.length === 2, w + ' Zor\'dan büyük ızgara ya da çok kâğıt yok');
    assert.strictEqual(ust(m.bilinen, m.eksik), JSON.stringify(m.result), w);
    assert.ok(m.result.every((row) => row.every((v) => [0, 3, 6, 9, 12, 15].includes(v))), w + ' üç çeyrekli kare');
    assert.ok(m.joins >= 2 && m.joins <= 3, w);
    const uyan = q.options.filter((o) => ust(m.bilinen, coz(o.key)) === JSON.stringify(m.result));
    assert.strictEqual(uyan.length, 1, w + ' sonucu veren şık tek olmalı');
    assert.strictEqual(uyan[0].key, q.options[q.answer].key, w);
    assert.deepStrictEqual(coz(q.options[q.answer].key), m.eksik, w);
    const adlar = q.options.filter((o, k) => k !== q.answer).map((o) => m.tuzak[o.key]);
    assert.ok(adlar.every(Boolean), w + ' adsız çeldirici');
    assert.ok(adlar.filter((a) => a === 'fark' || a === 'ayniUcgen' || a === 'unutur').length >= 2, w + ' ' + adlar);
    adlar.forEach((a) => { adSay[a] = (adSay[a] || 0) + 1; });
    assert.ok(/Eksik kâğıt hangisi/.test(q.prompt) && (q.stem.match(/Kâğıt [12]/g) || []).length === 2, w);
  }
  ['fark', 'ayniUcgen', 'unutur'].forEach((a) => assert.ok(adSay[a] > 100, a + ' ' + adSay[a]));
  // Usta seçeneği yoksa Zor eskisi gibi: üç kâğıt üst üste
  for (let seed = 1; seed <= 60; seed++) { const z = gen('overlay', 3, seed).meta; assert.ok(z.mode === 'yarim' && z.sheets.length === 3 && z.n === 3); }
  for (let seed = 1; seed <= 40; seed++) assert.strictEqual(new Set(B.makeRound(B.ustaSpecs('overlay', 5), new B.RNG(seed)).map(B.qKey)).size, 5);
});

test('şekil şifresi Zor: dört şekil kendi aralarında (2026-12-20: beşten dörde); Orta ile aynı boyda, farkı karışma', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const z = gen('cipher', 3, seed).meta, o = gen('cipher', 2, seed).meta;
    assert.ok(z.kind === 'icinde' && z.all.length === 4 && z.target.length === 4 && z.ex.length === 5, 'tohum ' + seed);
    assert.ok(z.f.every((v, k) => v !== k && v < 4), 'tohum ' + seed);
    assert.ok(o.kind === 'iki' && o.all.length === 8 && o.target.length === 4, 'tohum ' + seed);
  }
});


/* ---------- Usta'da zorluk kalabalıktan değil düşünme adımından (2026-12-16): Şekil Şifresi ve Şifre Çözme ---------- */
const anahtar = (seq) => 'c' + seq.map((k) => String.fromCharCode(97 + k)).join('');
const sikVar = (q, seq) => q.options.some((o) => o.key === anahtar(seq));
const yazisiz = (q) => !/[A-ZÇĞİÖŞÜ]{2}/.test(q.stem.replace(/<[^>]*>/g, ''));

test('şekil şifresi Usta: Zor\'dan kalabalık değil (en çok 4 kutu), ters yazma yok, her yanlış şık adı konmuş bir hata', () => {
  const say = {};
  for (let i = 0; i < 1500; i++) {
    const q = B.generate('cipher', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, w = m.kind + ' ' + i;
    const zor = B.generate('cipher', 3, new B.RNG(ustaSeed(i))).meta;
    say[m.kind] = (say[m.kind] || 0) + 1;
    assert.ok(m.target.length <= 4 && m.target.length <= zor.target.length && m.ex.length <= zor.ex.length, w + ' Zor\'dan uzun');
    assert.ok(!/tersten|sıra da değişmiş/.test(q.prompt) && q.layout !== 'wide' && yazisiz(q), w);
    assert.strictEqual(q.options[q.answer].key, anahtar(m.answer), w);
    assert.strictEqual(new Set(m.all.map((a) => B.Shapes.key(a))).size, m.all.length, w);
    assert.strictEqual(new Set(q.options.map((o) => o.html.replace(/\s+/g, ''))).size, 4, w + ' aynı görünen şık');
    q.options.forEach((o, k) => { if (k !== q.answer) assert.ok(m.tuzak[o.key], w + ' adsız çeldirici ' + o.key); });
  }
  ['geri', 'eksik', 'ozellik'].forEach((k) => assert.ok(say[k] > 350, k + ' ' + say[k]));
});

test('şekil şifresi Usta, geri çöz: şifreli satır verilir, aslı sorulur; ileri uygulayan şık hep var ve hiçbir kutuda doğruyla çakışmaz', () => {
  let n = 0;
  for (let i = 0; n < 300; i++) {
    const q = B.generate('cipher', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, w = 'geri ' + i;
    if (m.kind !== 'geri') continue;
    n++;
    assert.strictEqual(m.all.length, 4);
    assert.deepStrictEqual(m.ex.map((k) => m.f[k]), m.exCode, w);
    assert.ok(cipherUyar(m.ex, m.exCode, false) && !cipherUyar(m.ex, m.exCode, true), w + ' örnek tek yöne uymalı');
    assert.strictEqual(new Set(m.ex).size, 4, w + ' dört eşleşme de örnekte');
    // örnekten çıkarılan ters tabloyla şifreli satır çözülür
    const geri = {};
    m.ex.forEach((k, j) => { geri[m.exCode[j]] = k; });
    assert.deepStrictEqual(m.coded.map((c) => geri[c]), m.answer, w);
    assert.deepStrictEqual(m.answer.map((k) => m.f[k]), m.coded, w);
    assert.ok(m.ileri.every((k, j) => k !== m.answer[j]), w + ' şifre tek halka olmalı');
    assert.ok(sikVar(q, m.ileri) && m.tuzak[anahtar(m.ileri)] === 'ileri', w + ' ileri tuzağı şıklarda');
    assert.ok(/şifreli satır verildi/.test(q.prompt), w);
  }
});

test('şekil şifresi Usta, eksik eşleşme: bir şeklin karşılığı örnekte yok, elemeyle tek; kimlik ve kullanılmış tuzakları şıklarda', () => {
  let n = 0;
  for (let i = 0; n < 300; i++) {
    const q = B.generate('cipher', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, w = 'eksik ' + i, u = m.eksik;
    if (m.kind !== 'eksik') continue;
    n++;
    assert.ok(m.f.every((v, k) => v !== k) && new Set(m.f).size === 4, w + ' dört şekil kendi arasında, yerinde kalan yok');
    assert.ok(!m.ex.includes(u) && new Set(m.ex).size === 3, w + ' örnekte tam üç şeklin karşılığı var');
    assert.ok(cipherUyar(m.ex, m.exCode, false) && !cipherUyar(m.ex, m.exCode, true), w);
    // eleme: alt satırda hiç kullanılmamış tek şekil vardır ve görünmeyen şeklin karşılığı odur
    const bos = [0, 1, 2, 3].filter((k) => !m.exCode.includes(k));
    assert.deepStrictEqual(bos, [m.f[u]], w);
    assert.strictEqual(m.target.filter((k) => k === u).length, 1, w);
    assert.strictEqual(m.target[m.yer], u, w);
    const harita = {};
    m.ex.forEach((k, j) => { harita[k] = m.exCode[j]; });
    harita[u] = bos[0];
    assert.deepStrictEqual(m.target.map((k) => harita[k]), m.answer, w);
    const kimlik = m.answer.slice(); kimlik[m.yer] = u;
    assert.ok(sikVar(q, kimlik), w + ' görünmeyen şekli olduğu gibi bırakan şık');
    const adlar = q.options.filter((o, k) => k !== q.answer).map((o) => m.tuzak[o.key]);
    assert.ok(adlar.filter((a) => a === 'kimlik' || a === 'kullanilmis').length >= 2, w + ' ' + adlar);
    assert.ok(/aynı şekle dönüşmez/.test(q.prompt), w);
  }
});

test('şekil şifresi Usta, özellik şifresi (2026-12-21): sorudaki şekiller örneğin hiçbir satırında yok, kural tek özelliği döndürür, şıklar dengeli', () => {
  let n = 0;
  const gor = { renk: 0, sekil: 0, kare: 0, ikili: 0 };
  const KARISAN = [['red', 'green'], ['blue', 'purple'], ['red', 'orange']];
  const ayrisir = (list) => !KARISAN.some((c) => list.includes(c[0]) && list.includes(c[1]));
  for (let i = 0; n < 400; i++) {
    const q = B.generate('cipher', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, w = 'ozellik ' + i;
    if (m.kind !== 'ozellik') continue;
    n++; gor[m.donen]++; gor[m.duzen]++;
    // k = duran * 3 + dönen; duran 0-2 örnekte, 3-5 soruda
    const dur = (k) => Math.floor(k / 3), don = (k) => k % 3, renk = m.donen === 'renk';
    assert.strictEqual(m.all.length, 18, w);
    assert.ok(m.all.every((a, k) => (renk ? a.shape === m.all[dur(k) * 3].shape && a.color === m.all[don(k)].color
      : a.color === m.all[dur(k) * 3].color && a.shape === m.all[don(k)].shape)), w);
    assert.ok(m.ex.length === 4 && new Set(m.ex).size === 4 && m.ex.every((k) => dur(k) < 3), w + ' örnek dört ayrı şekil');
    assert.ok(m.target.length === 3 && new Set(m.target).size === 3 && m.target.every((k) => dur(k) >= 3), w);
    // sorudaki şekiller de doğru cevabın şekilleri de örneğin ne üst ne şifreli satırında görünür: aranacak resim yok
    const ornek = new Set(m.ex.concat(m.exCode).map((k) => B.Shapes.key(m.all[k])));
    m.target.concat(m.answer).forEach((k) => assert.ok(!ornek.has(B.Shapes.key(m.all[k])), w + ' sorudaki şekil örnekte görülmüş'));
    q.options.forEach((o) => o.key.slice(1).split('').forEach((c) => assert.ok(dur(c.charCodeAt(0) - 97) >= 3, w + ' şıkta örneğin şekli')));
    // örnek: üç duran değer ve üç adım da görünür; her sütunda duran özellik aynı, dönen özellik tek bir eşleme
    assert.ok(new Set(m.ex.map(dur)).size === 3 && new Set(m.ex.map(don)).size === 3, w + ' örnek üç şekli ve üç rengi göstermeli');
    const es = {};
    m.ex.forEach((k, j) => { const c = m.exCode[j]; assert.strictEqual(dur(c), dur(k), w); assert.ok(don(c) !== don(k), w); assert.ok(es[don(k)] == null || es[don(k)] === don(c), w); es[don(k)] = don(c); });
    assert.strictEqual(Object.keys(es).length, 3, w);
    assert.ok([0, 1, 2].every((v) => es[v] === (v + m.yon) % 3), w);
    // üst ve şifreli satırda dönen özelliğin sayıları ayrı: "renkler bir kutu yana kaymış" diye okunamaz
    assert.notStrictEqual(m.ex.map(don).sort().join(), m.exCode.map(don).sort().join(), w + ' kural yer değiştirme gibi okunabiliyor');
    const uygula = (k) => dur(k) * 3 + es[don(k)];
    assert.deepStrictEqual(m.target.map(uygula), m.answer, w);
    assert.ok(new Set(m.target.map(dur)).size >= 2 && new Set(m.target.map(don)).size >= 2, w);
    // renk tek ayırt edici olduğunda renk körlüğünde karışan çift yok: dönen üç renk, ya da (şekil dönerken) sorunun üç rengi
    assert.ok(ayrisir(renk ? [0, 1, 2].map((v) => m.all[v].color) : [3, 4, 5].map((d) => m.all[d * 3].color)), w + ' karışan renk çifti');
    assert.strictEqual(new Set(m.all.map((a) => a.color)).size, renk ? 3 : 6, w);
    // denge: şekil sırası ya da renk sırası ortaklığına bakan kör tahmin tek aday bulamaz
    const ks = q.options.map((o) => o.key.slice(1).split('').map((c) => c.charCodeAt(0) - 97));
    const puan = ks.map((a, x) => ks.filter((b, y) => y !== x && (b.map(dur).join() === a.map(dur).join() || b.map(don).join() === a.map(don).join())).length);
    assert.strictEqual(new Set(puan).size, 1, w + ' şıklar dengesiz ' + puan);
    assert.ok(sikVar(q, m.target.map((k) => dur(k) * 3 + (don(k) + 3 - m.yon) % 3)), w + ' ters yön tuzağı');
    // ipucu ve açıklama kuralı resimle gösterir; ipucu cevabı vermez (tek sütun), açıklama üç adımı ve sorudaki üç kutuyu çizer
    const resim = (t) => (t.match(/<svg/g) || []).length, kutu = (t) => (t.match(/class="bz-tile/g) || []).length;
    assert.ok(resim(q.ipucu) === 1 && kutu(q.ipucu) === 2, w + ' ipucu resmi');
    assert.ok(resim(q.explain) === 2 && kutu(q.explain) === 12, w + ' açıklama resmi');
    assert.ok(/ne değişiyor, ne aynı kalıyor/.test(q.prompt), w);
  }
  Object.keys(gor).forEach((k) => assert.ok(gor[k] > 120, k + ' ' + gor[k]));
});

test('şifre çözme Usta: hesap yok, üç basamaklı cevap sayı şeridiyle; rakamlar örnekten tek çıkar; adı konmuş tuzak şıklarda', () => {
  const say = { cikar: 0, kart: 0 };
  for (let i = 0; i < 1200; i++) {
    const q = B.generate('code', 4, new B.RNG(ustaSeed(i)), { usta: true }), m = q.meta, w = m.kind + ' ' + i;
    say[m.kind]++;
    const num = (sq) => Number(sq.map((k) => m.digits[k]).join(''));
    assert.ok(B.seritMi(q) && !/[+−]/.test(q.stem.replace(/<[^>]*>/g, '')) && !/işlem|topla/.test(q.prompt), w);
    assert.strictEqual(new Set(m.digits).size, m.digits.length, w);
    assert.strictEqual(m.seq.length, 3, w);
    assert.strictEqual(value(q), num(m.seq), w);
    const bil = {};   // çocuğun örneklerden ve tablodan öğrenebildiği rakamlar
    if (m.kind === 'cikar') {
      assert.strictEqual(m.digits.length, 4, w);
      assert.ok(!/board|tahta/.test(q.prompt) && q.stem.includes('>' + num(m.e1) + '<') && q.stem.includes('>' + num(m.e2) + '<'), w + ' iki çözülmüş örnek');
      [m.e1, m.e2].forEach((e) => { assert.strictEqual(new Set(e).size, 3, w); e.forEach((k) => { bil[k] = m.digits[k]; }); });
      // son satır iki örneği de ister: biri yalnız 1. örnekte, biri yalnız 2. örnekte olan şekil
      assert.ok(m.seq.some((k) => !m.e2.includes(k)) && m.seq.some((k) => !m.e1.includes(k)), w);
      assert.ok(m.seq.join() !== m.e1.join() && m.seq.join() !== m.e2.join(), w);
    } else {
      assert.strictEqual(m.digits.length, 5, w);
      m.digits.forEach((d, k) => { if (k !== m.kapali) bil[k] = d; });
      assert.ok(m.ex.filter((k) => k === m.kapali).length === 1 && new Set(m.ex).size === 3, w);
      bil[m.kapali] = m.digits[m.kapali];   // örnekte öbür iki şekil tabloda açık, kalan rakam kapalı kartın
      assert.ok(m.seq.includes(m.kapali) && m.seq.join() !== m.ex.join(), w);
      // kapalı kartın rakamı tabloda yazmaz: tabloda dört rakam ve bir soru işareti
      const kartlar = [...q.stem.matchAll(/font-size="36\.7"[^>]*>([^<]+)</g)].map((x) => x[1]);
      assert.deepStrictEqual(kartlar, m.digits.map((d, k) => (k === m.kapali ? '?' : String(d))), w);
    }
    assert.ok(m.seq.every((k) => bil[k] != null), w + ' bilinmeyen şekil soruldu');
    const adlar = q.options.filter((o, k) => k !== q.answer).map((o) => m.tuzak[o.value]);
    assert.ok(adlar.every(Boolean) && adlar.some((a) => a !== 'takas' && a !== 'karisik'), w + ' ' + adlar);
  }
  assert.ok(say.cikar > 450 && say.kart > 450, JSON.stringify(say));
});

test('Usta şifre soruları: şıkların biçiminden (merkez, uç, sütun çoğunluğu) kör tahmin şansa yakın; doğru şık konumu dengeli', () => {
  const fark = (a, b) => { let d = 0; for (let j = 0; j < Math.max(a.length, b.length); j++) if (a[j] !== b[j]) d++; return d; };
  ['cipher', 'code'].forEach((t) => {
    const R = {};
    for (let i = 0; i < 2400; i++) {
      const q = B.generate(t, 4, new B.RNG(ustaSeed(i)), { usta: true }), r = R[q.meta.kind] = R[q.meta.kind] || { n: 0, merkez: 0, uc: 0, cogun: 0, pos: [0, 0, 0, 0] };
      const ks = q.options.map((o) => o.key.slice(1)), top = ks.map((a, x) => ks.reduce((s, b, y) => s + (x === y ? 0 : fark(a, b)), 0));
      const lo = Math.min(...top), hi = Math.max(...top);
      r.n++; r.pos[q.answer]++;
      if (top[q.answer] === lo && top.filter((v) => v === lo).length === 1) r.merkez++;
      if (top[q.answer] === hi && top.filter((v) => v === hi).length === 1) r.uc++;
      let cog = '';
      for (let j = 0; j < ks[0].length; j++) { const c = {}; ks.forEach((k) => { c[k[j]] = (c[k[j]] || 0) + 1; }); const e = Object.entries(c).sort((a, b) => b[1] - a[1]); cog += e.length > 1 && e[0][1] === e[1][1] ? '?' : e[0][0]; }
      if (ks.indexOf(cog) === q.answer) r.cogun++;
    }
    Object.keys(R).forEach((k) => {
      const r = R[k];
      ['merkez', 'uc', 'cogun'].forEach((y) => assert.ok(r[y] / r.n < 0.4, t + ' ' + k + ' ' + y + ' %' + Math.round(100 * r[y] / r.n)));
      r.pos.forEach((v, j) => assert.ok(v / r.n > 0.18 && v / r.n < 0.33, t + ' ' + k + ' ' + 'ABCD'[j] + ' %' + Math.round(100 * v / r.n)));
    });
  });
});
