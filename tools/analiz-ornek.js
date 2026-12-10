/* Analiz ekranı için sahte örnek veri (testler ve ekran görüntüsü). Gerçek çocuk verisi DEĞİLDİR.
   ornek(n): her türde yaklaşık n cevap; türlere farklı doğruluk/hız profili verilir. */
(function (root) {
  function ornek(n, seed) {
    let s = seed || 7;
    const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    const prof = { // [doğruluk, ortanca sn]
      pattern: [0.9, 9], odd: [0.85, 11], sym: [0.8, 14], fillgap: [0.75, 16], matrix: [0.7, 22], analogy: [0.65, 25],
      mirror: [0.8, 12], rotate: [0.55, 26], cubes: [0.6, 34], view: [0.5, 38], fold: [0.45, 30], roll: [0.6, 28],
      numseq: [0.9, 15], code: [0.85, 24], machine: [0.8, 18], fruit: [0.7, 35], equiv: [0.55, 40],
      same: [0.9, 10], count: [0.75, 14], shadow: [0.4, 5], diff: [0.8, 20], memory: [0.7, 8],
      sudoku: [0.85, 30], cipher: [0.6, 33], path: [0.95, 9], balance: [0.9, 12],
    };
    const cats = {};
    Object.keys(prof).forEach((id, i) => {
      const k = i % 7 === 6 ? 2 : n; // bazı türlerde az veri
      const [acc, sec] = prof[id];
      const hist = [];
      let ok = 0, ms = 0;
      for (let j = 0; j < k; j++) {
        const lv = j < k / 2 ? 1 : 2;
        const okj = r() < acc ? 1 : 0;
        const t = Math.max(1.5, Math.round(sec * (okj ? 1 : id === 'shadow' ? 0.5 : 1.3) * (0.5 + r()) * 10) / 10);
        // cevap anı: son 10 güne yayılır (tür kararı 2 ayrı gün ister); hep aynı başlangıçtan, sahte
        hist.push([lv, okj, t, 0, Date.UTC(2026, 11, 1, 9) + Math.floor((j * 10) / Math.max(1, k)) * 864e5 + j * 6e4]); ok += okj; ms += t * 1000;
      }
      cats[id] = { seen: k, ok: ok, ms: ms, recent: hist.map((h) => h[1]).slice(-10), stars: [0, 0, 0], skill: 1, hist: hist.slice(-40), base: null };
    });
    return cats;
  }
  if (typeof module !== 'undefined') module.exports = ornek; else root.AnalizOrnek = ornek;
})(typeof window !== 'undefined' ? window : globalThis);
