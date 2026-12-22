/* Ödüller: yıldızlarla yükselen unvanlar ve rozetler (saf; kayıt Bilsem.Store'da durur).
   İlke: ödül çalışmaya ve emeğe verilir, ceza yoktur. Kazanılan rozet geri alınmaz.
   Deneme sınavı akışı ödül göstermez; denemeden gelen rozetler ana sayfaya dönünce açılır. */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};

  /* Unvanlar: toplam yıldıza göre. Bölüm başına en çok yıldız 9'dan 3'e inince eşikler küçültüldü (2026-12-05).
     Her unvan avatar çerçevesinin rengini de değiştirir (css: .rank-N). */
  const RANKS = [
    { min: 0, name: 'Çaylak Kâşif' },
    { min: 6, name: 'Meraklı Kâşif' },
    { min: 15, name: 'Yıldız Avcısı' },
    { min: 30, name: 'Gezegen Gezgini' },
    { min: 50, name: 'Uzay Pilotu' },
    { min: 80, name: 'Galaksi Kâşifi' },
    { min: 120, name: 'Yıldız Ustası' },
    { min: 170, name: 'Evren Bilgesi' },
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
    // Günün işi deneme olunca (2026-12-22, Günün Görevi gizlendi) iki rozetin tarifi değişti: günün denemesini bitirmek de sayılır; kimlikler aynı
    { id: 'gorev1', name: 'Görev Başında', how: 'İlk günlük çalışmanı bitir', art: 'yildiz', ok: (c) => c.dailies >= 1 },
    { id: 'gorev10', name: 'Görev Ustası', how: '10 ayrı günde günlük çalışmanı bitir', art: 'kupa', ok: (c) => c.dailies >= 10 },
    // Gün serisi yerine haftalık hedef (2026-12-06): kimlikler aynı, eskiden kazanılanlar durur
    { id: 'seri3', name: 'Hafta Tamam', how: 'Haftalık hedefi (haftada 4 gün) bir kez tuttur', art: 'flame', ok: (c) => c.weeks >= 1 },
    { id: 'seri7', name: 'Dört Hafta', how: 'Haftalık hedefi 4 kez tuttur', art: 'flame', ok: (c) => c.weeks >= 4 },
    { id: 'seri14', name: 'Sekiz Hafta', how: 'Haftalık hedefi 8 kez tuttur', art: 'flame', ok: (c) => c.weeks >= 8 },
    { id: 'tam', name: 'Üç Yıldız', how: 'Bir alıştırmada 3 yıldız al', art: 'yildiz', ok: (c) => c.maxStars >= 3 },
    // Kademe seçimi kalkınca (2026-12-05) iki rozetin tarifi değişti; kimlikler aynı, kazanılmışsa durur
    { id: 'zor', name: 'Zorlu Tırmanış', how: 'Bir turda zor soruların hepsini doğru yap', art: 'kup-kirmizi', ok: (c) => c.hardClears >= 1 },
    { id: 'enzor', name: 'Zirve', how: '5 bölümde 3 yıldız al', art: 'kupa', ok: (c) => c.full3 >= 5 },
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
    const U = Bilsem.StoreUtil, c = { seen: 0, ok: 0, maxStars: 0, full3: 0, hardClears: d.zorTam || 0, areaDone: {}, dailies: 0, streak: 0, weeks: 0, spanBest: 0, exams: (d.exams || []).length };
    const cats = d.cats || {};
    Object.keys(cats).forEach((k) => {
      const s = cats[k];
      c.seen += s.seen || 0; c.ok += s.ok || 0;
      const yz = s.yz || 0;
      if (yz > c.maxStars) c.maxStars = yz;
      if (yz >= 3) c.full3++;
    });
    (Bilsem.AREAS || []).forEach((a) => {
      const list = (Bilsem.CATS || []).filter((x) => x.area === a.id);
      c.areaDone[a.id] = list.length > 0 && list.every((x) => cats[x.id] && cats[x.id].yz > 0);
    });
    /* Günlük çalışma: Günün Görevi'nin bittiği ya da bir denemenin bitirildiği gün (deneme 2026-12-13'ten beri günün işi) */
    const gun = {};
    Object.keys(d.days || {}).forEach((k) => { if (d.days[k].daily || d.days[k].dn) gun[k] = 1; });   // dn: o gün bitirilen deneme (kalıcı; deneme listesi son 30 denemeyi tutar)
    (d.exams || []).forEach((e) => { if (e && e.date) gun[e.date] = 1; });
    c.dailies = Object.keys(gun).length;
    if (U && today) c.streak = U.streak(d.days || {}, today);
    if (U) c.weeks = U.weeksMet(d.days || {}, U.HAFTA_HEDEF);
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
