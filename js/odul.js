/* Ödüller: yıldızlarla yükselen unvanlar ve rozetler (saf; kayıt Bilsem.Store'da durur).
   İlke: ödül çalışmaya ve emeğe verilir, ceza yoktur. Kazanılan rozet geri alınmaz (gün serisi bozulsa da).
   Deneme sınavı akışı ödül göstermez; denemeden gelen rozetler ana sayfaya dönünce açılır. */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};

  /* Unvanlar: toplam yıldıza göre. Her unvan avatar çerçevesinin rengini de değiştirir (css: .rank-N). */
  const RANKS = [
    { min: 0, name: 'Çaylak Kâşif' },
    { min: 10, name: 'Meraklı Kâşif' },
    { min: 25, name: 'Yıldız Avcısı' },
    { min: 50, name: 'Gezegen Gezgini' },
    { min: 90, name: 'Uzay Pilotu' },
    { min: 140, name: 'Galaksi Kâşifi' },
    { min: 200, name: 'Yıldız Ustası' },
    { min: 280, name: 'Evren Bilgesi' },
  ];
  /* { i, name, min, next: sonraki unvan ya da null, need: sonraki unvana kalan yıldız, p: 0-1 ilerleme } */
  function rankFor(stars) {
    let i = 0;
    while (i < RANKS.length - 1 && stars >= RANKS[i + 1].min) i++;
    const r = RANKS[i], nx = RANKS[i + 1] || null;
    return { i: i, name: r.name, min: r.min, next: nx, need: nx ? nx.min - stars : 0, p: nx ? (stars - r.min) / (nx.min - r.min) : 1 };
  }

  /* Rozet koşulları kayıttan hesaplanır (ctx: özet). art: assets/kil görseli ya da 'flame'. */
  const BADGES = [
    { id: 'ilk', name: 'İlk Adım', how: 'İlk soruyu çöz', art: 'roket', ok: (c) => c.seen >= 1 },
    { id: 'gorev1', name: 'Görev Başında', how: 'İlk Günün Görevi\'ni bitir', art: 'yildiz', ok: (c) => c.dailies >= 1 },
    { id: 'gorev10', name: 'Görev Ustası', how: '10 gün Günün Görevi\'ni bitir', art: 'kupa', ok: (c) => c.dailies >= 10 },
    { id: 'seri3', name: '3 Gün Ateş', how: '3 gün üst üste çalış', art: 'flame', ok: (c) => c.streak >= 3 },
    { id: 'seri7', name: 'Bir Hafta Ateş', how: '7 gün üst üste çalış', art: 'flame', ok: (c) => c.streak >= 7 },
    { id: 'seri14', name: 'İki Hafta Ateş', how: '14 gün üst üste çalış', art: 'flame', ok: (c) => c.streak >= 14 },
    { id: 'tam', name: 'Üç Yıldız', how: 'Bir alıştırmada 3 yıldız al', art: 'yildiz', ok: (c) => c.maxStars >= 3 },
    { id: 'zor', name: 'Zorlu Tırmanış', how: 'Zor seviyede yıldız kazan', art: 'kup-kirmizi', ok: (c) => c.topLevel >= 3 },
    // En Zor kademesi kaldırılınca 'enzor' rozeti Zor'da 3 yıldıza bağlandı (kimlik aynı kaldı, kazanılmışsa durur)
    { id: 'enzor', name: 'Zirve', how: 'Zor seviyede 3 yıldız al', art: 'kupa', ok: (c) => c.topFull >= 3 },
    { id: 'dogru50', name: '50 Doğru', how: 'Toplam 50 soruyu doğru yap', art: 'kup-sari', ok: (c) => c.ok >= 50 },
    { id: 'dogru200', name: '200 Doğru', how: 'Toplam 200 soruyu doğru yap', art: 'kup-mavi', ok: (c) => c.ok >= 200 },
    { id: 'dogru500', name: '500 Doğru', how: 'Toplam 500 soruyu doğru yap', art: 'kupa', ok: (c) => c.ok >= 500 },
    { id: 'hafiza6', name: 'Hafıza Şampiyonu', how: 'Sayı Hafızası\'nda 6 basamağı doğru yaz', art: 'sayilar', ok: (c) => c.spanBest >= 6 },
    { id: 'deneme', name: 'Sınav Provası', how: 'Bir deneme sınavını bitir', art: 'kronometre', ok: (c) => c.exams >= 1 },
  ].concat((Bilsem.AREAS || []).map((a) => ({
    id: 'alan-' + a.id, name: a.name + ' Kâşifi', how: a.name + ' alanındaki her konudan yıldız kazan', art: 'alan-' + a.id, area: a.id,
    ok: (c) => c.areaDone[a.id] === true,
  })));

  /* Kayıttan rozetlerin baktığı özet. today: 'YYYY-AA-GG' (seri için). */
  function summary(d, today) {
    const U = Bilsem.StoreUtil, c = { seen: 0, ok: 0, maxStars: 0, topLevel: 0, topFull: 0, areaDone: {}, dailies: 0, streak: 0, spanBest: 0, exams: (d.exams || []).length };
    const cats = d.cats || {};
    Object.keys(cats).forEach((k) => {
      const s = cats[k];
      c.seen += s.seen || 0; c.ok += s.ok || 0;
      (s.stars || []).forEach((v, i) => { if (v > c.maxStars) c.maxStars = v; if (v > 0 && i + 1 > c.topLevel) c.topLevel = i + 1; if (v >= 3 && i + 1 > c.topFull) c.topFull = i + 1; });
    });
    (Bilsem.AREAS || []).forEach((a) => {
      const list = (Bilsem.CATS || []).filter((x) => x.area === a.id);
      c.areaDone[a.id] = list.length > 0 && list.every((x) => cats[x.id] && (cats[x.id].stars || []).some((v) => v > 0));
    });
    Object.keys(d.days || {}).forEach((k) => { if (d.days[k].daily) c.dailies++; });
    if (U && today) c.streak = U.streak(d.days || {}, today);
    const best = (d.span && d.span.best) || {};
    Object.keys(best).forEach((l) => Object.keys(best[l]).forEach((m) => { if (best[l][m] > c.spanBest) c.spanBest = best[l][m]; }));
    return c;
  }

  /* Yeni kazanılan rozetleri kayda yazar (d.badges[id] = gün) ve kimliklerini döndürür. */
  function award(d, today) {
    d.badges = d.badges && typeof d.badges === 'object' ? d.badges : {};
    const c = summary(d, today), out = [];
    BADGES.forEach((b) => { if (!d.badges[b.id] && b.ok(c)) { d.badges[b.id] = today; out.push(b.id); } });
    return out;
  }

  /* Alıştırma ya da görev içinde üst üste doğru sayısına göre kısa övgü (yalnızca dönüm noktalarında). */
  function comboText(n) {
    if (n === 3) return '3 doğru üst üste!';
    if (n === 5) return '5 doğru üst üste! Alev aldın!';
    if (n >= 7 && n % 5 === 2) return n + ' doğru üst üste! Durdurulamıyorsun!';
    return '';
  }

  Bilsem.Odul = { RANKS: RANKS, rankFor: rankFor, BADGES: BADGES, badge: (id) => BADGES.find((b) => b.id === id) || null, summary: summary, award: award, comboText: comboText };
  if (typeof module !== 'undefined') module.exports = Bilsem;
})(typeof window !== 'undefined' ? window : globalThis);
