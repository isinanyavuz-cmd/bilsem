/* Sayı Hafızası: sayı gösterilir, kapanır; süre bitmeden düzden ve tersten yazılır. 3 basamaktan 7 basamağa kadar ilerler. */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};
  const MIN = 3, MAX = 7, LIVES = 3;
  const MODES = [
    { id: 'both', name: 'Düzden ve tersten yaz', short: 'düzden ve tersten' },
    { id: 'fwd', name: 'Yalnız düzden yaz', short: 'yalnız düzden' },
    { id: 'bwd', name: 'Yalnız tersten yaz', short: 'yalnız tersten' },
  ];
  /* Düzey süreyi belirler: hem sayının göründüğü süre hem de her yazım için verilen süre = basamak sayısı × factor saniye */
  const LEVELS = [
    { id: 1, name: 'Kolay', factor: 2, text: 'Süre, basamak sayısının iki katı kadar saniyedir.' },
    { id: 2, name: 'Orta', factor: 1, text: 'Süre, basamak sayısı kadar saniyedir.' },
    { id: 3, name: 'Zor', factor: 2 / 3, text: 'Süre, basamak sayısının üçte ikisi kadar saniyedir.' },
  ];
  const levelOf = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];

  const reverse = (s) => s.split('').reverse().join('');

  /* n basamaklı sayı. Kolay ezberlenen kalıplar elenir: 0 ile başlamaz ya da bitmez (tersi de sayı gibi okunsun),
     aynı rakam yan yana gelmez, 1-2-3 ya da 3-2-1 gibi üçlü sıra olmaz, tersi kendisiyle aynı değildir. */
  function makeNumber(rng, n) {
    for (;;) {
      const d = [rng.int(1, 9)];
      while (d.length < n) {
        const last = d[d.length - 1], prev = d.length > 1 ? d[d.length - 2] : null;
        const v = d.length === n - 1 ? rng.int(1, 9) : rng.int(0, 9);
        if (v === last) continue;
        if (prev != null && Math.abs(v - last) === 1 && v - last === last - prev) continue;
        d.push(v);
      }
      const s = d.join('');
      if (s !== reverse(s)) return s;
    }
  }

  /* Bir oyunda sırayla istenen yazımlar: ['fwd'], ['bwd'] ya da ['fwd', 'bwd'] */
  const asks = (mode) => (mode === 'both' ? ['fwd', 'bwd'] : [mode]);
  const expected = (number, ask) => (ask === 'bwd' ? reverse(number) : number);
  /* n basamaklı sayı için saniye; onda bire yuvarlanır (Zor düzeyde 4 basamak 2,7 saniye) */
  const seconds = (n, level) => Math.round(n * levelOf(level).factor * 10) / 10;

  function newGame(mode, start, level) {
    return { mode: mode, level: levelOf(level).id, len: Math.max(MIN, Math.min(MAX, start || MIN)), lives: LIVES, best: 0, trials: 0, hits: 0, over: false, won: false };
  }
  /* Bir sayı denemesi bitti. Doğruysa bir basamak uzar; yanlışsa bir can gider ve aynı uzunluk yeni sayıyla yinelenir. */
  function advance(g, success) {
    g.trials++;
    if (success) {
      g.hits++;
      g.best = Math.max(g.best, g.len);
      if (g.len >= MAX) { g.over = true; g.won = true; } else g.len++;
    } else {
      g.lives--;
      if (g.lives <= 0) g.over = true;
    }
    return g;
  }

  /* ---------- Sayı Hafızası bölümü (Sayı alanı, 2026-12-09) ----------
     Sayı birkaç saniye görünür ve kapanır (q.memo), sonra dört şıktan doğru yazılışı seçilir. Sınav dokunmatik ve
     çoktan seçmeli olduğu için bölüm de öyledir; klavyeyle yazılan oyun (yukarıdaki newGame) bölüm penceresinden açılır.
     Kademeler basamak sayısı ve istenen yazımla ayrılır, iki kademe aynı (basamak, yazım) çiftini kullanmaz:
       Kolay: 4 basamak düzden ya da 3 basamak tersten
       Orta:  5 basamak düzden ya da 4 basamak tersten
       Zor:   6 basamak düzden, 5 basamak tersten ya da 5 basamağı küçükten büyüğe dizme
       (4. kademe, Usta için: 7 düzden, 6 tersten, 6 dizme)
     Sayı basamak başına 1 saniye görünür (en az 4 saniye). Çeldiriciler gerçek hafıza hatalarıdır: yan yana iki
     rakamın yer değiştirmesi, bir rakamın unutulup başkasıyla karışması (dizmede bir rakamın yerine başka rakam). */
  const KINDS = [null,
    [[4, 'fwd'], [4, 'fwd'], [3, 'bwd']],
    [[5, 'fwd'], [4, 'bwd']],
    [[6, 'fwd'], [5, 'bwd'], [5, 'sort']],
    [[7, 'fwd'], [6, 'bwd'], [6, 'sort']],
  ];
  const sortDigits = (s) => s.split('').sort().join('');
  /* Dizme sorusu için rakamları birbirinden farklı sayı */
  function distinctNumber(rng, n) {
    for (;;) {
      const s = makeNumber(rng, n);
      if (new Set(s).size === n && !s.includes('0') && sortDigits(s) !== s) return s;
    }
  }
  function boxes(n, text) {
    const S = Bilsem.Shapes, w = 58, gap = 10, W = n * w + (n - 1) * gap + 12;
    let inner = '';
    for (let i = 0; i < n; i++) {
      const x = 6 + i * (w + gap);
      inner += text ? S.tile(x, 6, w) + S.text(x + w / 2, 6 + w / 2 + 2, text[i], 40) : S.qtile(x, 6, w);
    }
    return S.svg(W, w + 12, inner, { maxW: W * 1.1 });
  }

  if (Bilsem.GEN) Bilsem.GEN.span = function (rng, level) {
    const Q = Bilsem.Q;
    const [n, ask] = rng.pick(KINDS[Math.max(1, Math.min(4, level))]);
    const number = ask === 'sort' ? distinctNumber(rng, n) : makeNumber(rng, n);
    const answer = ask === 'bwd' ? reverse(number) : ask === 'sort' ? sortDigits(number) : number;
    const q = { memo: { html: boxes(n, number), seconds: Math.max(4, n), title: 'Sayıya iyi bak!' }, stem: boxes(n), layout: 'wide' };
    q.prompt = ask === 'fwd' ? 'Az önce gördüğün sayı hangisiydi?'
      : ask === 'bwd' ? 'Az önce gördüğün sayının tersten yazılışı hangisi?'
        : 'Az önce gördüğün sayının rakamları küçükten büyüğe dizilince hangisi olur?';
    q.explain = 'Sayı ' + number + ' idi.' + (ask === 'bwd' ? ' Sondan başa okununca ' + answer + ' olur.' : ask === 'sort' ? ' Rakamları küçükten büyüğe: ' + answer.split('').join(', ') + '.' : '');
    q.meta = { number: number, ask: ask, len: n, answer: answer };
    const swap = (s, i) => s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2);
    /* Çeldirici de gösterilebilecek bir yazılış olmalı: yan yana aynı rakam yok (makeNumber da üretmez), 0 ile başlamaz;
       dizme sorusunda çeldirici de sıralı ve rakamları farklıdır (yoksa sayıyı hatırlamadan elenirdi).
       Tersten soruda düz yazılış şık olmaz: bir şıkkın tersi başka bir şıksa cevap o ikisinden biri diye anlaşılırdı. */
    const fine = (s) => s[0] !== '0' && !/(\d)\1/.test(s) && s !== reverse(answer);
    const modify = ask === 'sort'
      ? (s) => { const v = String(rng.int(1, 9)); return s.includes(v) ? null : sortDigits(s.replace(s[rng.int(0, n - 1)], v)); }
      : (s) => {
        const i = rng.int(0, n - 1);
        if (rng.chance(0.55) && i < n - 1) return swap(s, i);
        const v = String(rng.int(0, 9));
        return v === s[i] ? null : s.slice(0, i) + v + s.slice(i + 1);
      };
    const mk = (s) => ({ html: '<span class="opt-num opt-num-sm">' + s + '</span>', key: 's' + s });
    return Q.finish(rng, q, mk(answer), Q.spread(rng, answer, modify, (s) => s, { ok: fine }).map(mk));
  };

  Bilsem.Span = {
    MIN: MIN, MAX: MAX, LIVES: LIVES, MODES: MODES, LEVELS: LEVELS, levelOf: levelOf,
    reverse: reverse, makeNumber: makeNumber, asks: asks, expected: expected, seconds: seconds, newGame: newGame, advance: advance,
  };

  if (typeof module !== 'undefined') module.exports = Bilsem;
})(typeof window !== 'undefined' ? window : globalThis);
