/* Sayı şeridi (araştırma raporu S-05): Usta'da sayı cevaplı sorular rakamlarla yazılır */
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');

test('sayı şeridi: yalnız Usta sorularında ve bütün şıklar sayıysa; yazılan doğru sayı doğru şıkka denk gelir', () => {
  const pay = {};
  B.USTA.forEach((t) => {
    let n = 0;
    for (let s = 1; s <= 200; s++) {
      const sp = B.ustaSpecs(t, 1)[0], q = B.generate(t, sp.level, new B.RNG(s), { usta: true });
      if (!B.seritMi(q)) continue;
      n++;
      const v = q.options.map((o) => o.value);
      assert.strictEqual(new Set(v).size, v.length, t + ' şık değerleri farklı olmalı');
      assert.ok(String(q.options[q.answer].value).length <= B.SERIT_MAX);
      assert.strictEqual(B.seritCevap(q, q.options[q.answer].value), q.answer);
      assert.strictEqual(B.seritCevap(q, 1000), -1);   // şeritte olamayacak değer (Şifre Çözme Usta'da 999 gerçek bir şık olabilir)
    }
    pay[t] = n / 200;
  });
  ['diff', 'code'].forEach((t) => assert.strictEqual(pay[t], 1, t));
  assert.ok(pay.stack > 0.3, JSON.stringify(pay));
  ['matrix', 'path'].forEach((t) => assert.strictEqual(pay[t], 0, t));
  // Usta dışında hiç kullanılmaz (bölüm turları, Günün Görevi, deneme dört şıklı kalır)
  ['cubes', 'count', 'diff', 'code', 'fruit'].forEach((t) => {
    for (let s = 1; s <= 50; s++) for (const lv of [1, 2, 3]) assert.ok(!B.seritMi(B.generate(t, lv, new B.RNG(s))), t + lv);
  });
});

test('kareye dokun: Ok Yolu Usta sorusunda 36 dokunma karesi, doğru kare robotun vardığı yer, orada meyve yok', () => {
  for (let s = 1; s <= 150; s++) {
    const q = B.generate('path', 4, new B.RNG(s), { usta: true }), m = q.meta;
    assert.ok(q.dokun, 'dokun alanı');
    assert.strictEqual(q.dokun.n, m.n);
    assert.strictEqual(q.dokun.k, m.target[1] * m.n + m.target[0]);
    const ks = [...q.stem.matchAll(/data-act="kare" data-k="(\d+)"/g)].map((x) => Number(x[1]));
    assert.deepStrictEqual(ks, Array.from({ length: m.n * m.n }, (_, i) => i));
    assert.ok(/kareye dokun/i.test(q.prompt));
    assert.ok(!m.cells.slice(1).some((c) => c.x === m.target[0] && c.y === m.target[1]), 'öbür meyveler hedefte durmaz');
  }
  for (let s = 1; s <= 50; s++) {
    for (const lv of [1, 2, 3, 4]) {
      const q = B.generate('path', lv, new B.RNG(s));
      assert.ok(!q.dokun && !/data-act="kare"/.test(q.stem), 'Usta dışında dokunma yok');
    }
  }
});

/* Simetri Usta ikinci aile (2026-12-10): bozan kareye dokun. Katlama çizgisi çizilmez; yönerge neyin yanlış olduğunu söyler. */
test('kareye dokun: Simetri Usta\'da bozan kare; 36 dokunma karesi, doğru kare tek, Usta dışında dokunma yok, rakam şeridi değil', () => {
  const OP = [(r, c, n) => [r, n - 1 - c], (r, c, n) => [n - 1 - r, c], (r, c) => [c, r], (r, c, n) => [n - 1 - c, n - 1 - r]];
  const sim = (g) => OP.some((f) => g.every((row, r) => row.every((v, c) => { const t = f(r, c, g.length); return v === g[t[0]][t[1]]; })));
  let dokun = 0, eksen = 0;
  for (let i = 0; i < 300; i++) {
    const q = B.generate('sym', 4, new B.RNG(1000003 + 7919 * i), { usta: true });
    if (q.meta.mode === 'eksen') { eksen++; assert.ok(!q.dokun && B.seritMi(q)); continue; }
    dokun++;
    const g = q.meta.m, n = g.length, fazla = /fazladan boyanmış/.test(q.prompt);
    assert.ok(n <= 8 && n === 6, 'ızgara Zor\'daki bozan ailesinden büyük değil');
    assert.ok(q.dokun && q.dokun.n === n);
    assert.ok(new Set([].concat(...g).filter(Boolean)).size === 1, 'tek renk');
    assert.ok(/(Fazla boyanan|Boyanması gereken boş) kareye dokun\./.test(q.prompt), q.prompt);
    assert.ok(!/stroke-dasharray="10 8"/.test(q.stem), 'katlama çizgisi çizilmez');
    const ks = [...q.stem.matchAll(/data-act="kare" data-k="(\d+)"/g)].map((x) => Number(x[1]));
    assert.deepStrictEqual(ks, Array.from({ length: n * n }, (_, j) => j));
    // bağımsız: yönergeye uyan (fazla: boyalı, eksik: boş) karelerden tek değişiklikle simetri getiren tam bir kare var
    assert.ok(!sim(g), 'bozuk desen simetrik değil');
    const uyan = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (!!g[r][c] !== fazla) continue; const x = g.map((row) => row.slice()); x[r][c] = 1 - x[r][c]; if (sim(x)) uyan.push(r * n + c); }
    assert.deepStrictEqual(uyan, [q.dokun.k]);
    const r = Math.floor(q.dokun.k / n), c = q.dokun.k % n;
    assert.strictEqual(q.options[q.answer].key, 't' + (r + 1) + '. satır, ' + (c + 1) + '. sütun', 'kayıttaki doğru şık dokunulacak kare');
    assert.ok(!B.seritMi(q), 'şıklar sayı değil: rakam şeridi açılmaz');
    assert.strictEqual(q.options.length, 4);
  }
  assert.ok(dokun > 100 && eksen > 100, dokun + ' ' + eksen);
  for (let s = 1; s <= 80; s++) for (const lv of [1, 2, 3, 4]) {
    const q = B.generate('sym', lv, new B.RNG(s));
    assert.ok(!q.dokun && !/data-act="kare"/.test(q.stem), 'Usta dışında dokunma yok');
  }
});

test('kareye dokun: şık harfleri dokunmalı ve şeritli soruda cevap vermez; olay kaydında şık -1', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'js', 'app.js'), 'utf8');
  assert.ok(/if \(sc && \(sc\.serit \|\| sc\.dokun\) && sc\.chosen == null\) return;/.test(src), 'klavye harfleri dokunmalı soruda kapalı');
  assert.ok(/sik: bos \|\| it\.serit \|\| it\.dokun \|\| it\.chosen == null \? -1/.test(src), 'olayda şık -1');
  assert.ok(/dokun: !!\(q\.usta && q\.dokun\)/.test(src), 'dokunma yalnız Usta sorusunda');
});
