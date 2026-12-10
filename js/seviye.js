/* Seviye tespiti: her konuda son cevapların kademesi, doğruluğu ve süresinden çocuğun o konudaki yeteneğini tahmin eder.
   Saf hesap; kayıt (Store) her cevaptan sonra buradaki tahmini kullanır.

   Model: yetenek θ, 1 (Kolay) ile 4.9 arasında bir sayıdır; tam kısmı önerilen kademedir (en çok 3, Zor).
   Usta turu cevapları kayda 4. kademe olarak yazılır (2026-12-09, rapor M-01): Usta'da zorlanmak seviyeyi düşürmez,
   başarı ise θ'yı Zor'un üstüne taşır. Usta cevabı olmayan konuda θ eskisi gibi en çok 3.9 olur.
   θ = L iken L kademesindeki bir soruyu doğru yapma olasılığı yaklaşık %70'tir. Dört şıklı sorularda şans payı %25 olduğu için
   olasılık hiçbir zaman %25'in altına inmez:  P(doğru | L) = 0.25 + 0.75 · σ(EGIM · (θ − L) + 0.405)
   Her cevap bir "puan" taşır: yanlış 0; doğru 1, ama çok uzun süren doğru biraz daha az (en az 0.85); ipucuyla bulunan doğru 0.5. Yani hızlı ve doğru
   cevap yeteneğin kanıtıdır, uzun düşünülerek bulunan doğru da sayılır ama biraz daha az.
   Az veride aşırı tepki vermesin diye θ bir ön kabulden (prior: çalışılan kademe) başlar ve ancak yeterli kanıt birikince ondan uzaklaşır.
   Son cevaplar daha ağır basar (yarı ömür 20 cevap); böylece çocuk geliştikçe tahmin de güncellenir.
   Not: kademelerin zorluğu tahmindir, gerçek çocuklarla ölçülmedi; bu yüzden model bilerek yumuşak tutuldu. */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};

  const MIN = 1, MAX = 4.9, TOP = 3;   // TOP: önerilen (çalışma) kademesinin üst sınırı, Zor
  const USTA = 4;              // Usta turu cevaplarının kademesi
  const ZOR_MAX = 3.9;         // Usta cevabı yoksa θ'nın üst sınırı (yalnız Zor sorulardan Usta seviyesi çıkarılmaz)
  const EGIM = 1.2;            // kademe farkı başına ne kadar zorlaştığı
  const PRIOR_MU = 1.5;        // hiç verisi olmayan konu: Kolay ile Orta arası
  const PRIOR_SD = 0.6;
  const HALF = 20;             // son 20 cevap yarı ağırlıkta
  const KEEP = 40;             // konu başına saklanan son cevap sayısı
  const FAST = 20, SLOW = 60;  // saniye: 20 sn'ye kadar tam puan, 60 sn'de (deneme süresi) en az puan
  const SLOW_CREDIT = 0.85;
  const RUSH = 4;              // 4 sn'den kısa sürede verilen yanlış cevap: büyük olasılıkla tahmin

  const sig = (x) => 1 / (1 + Math.exp(-x));
  function pOk(theta, level) {
    return Math.min(0.98, 0.25 + 0.75 * sig(EGIM * (theta - level) + 0.405));
  }

  /* Bir cevabın puanı (0..1) ve ağırlığı. h = [kademe, doğru(1/0), saniye] */
  function credit(h) {
    if (!h[1]) return 0;
    if (h[3]) return 0.5;                            // ipucuyla doğru: yarım puan
    const s = h[2];
    if (!(s > FAST)) return 1;                       // süre bilinmiyorsa da tam puan
    if (s >= SLOW) return SLOW_CREDIT;
    return 1 - (1 - SLOW_CREDIT) * (s - FAST) / (SLOW - FAST);
  }
  // çok hızlı verilen yanlış cevap yetenek hakkında az şey söyler (tahmin edilmiş olabilir)
  const weightOf = (h) => (!h[1] && h[2] > 0 && h[2] < RUSH ? 0.5 : 1);

  function median(a) {
    if (!a.length) return null;
    const s = a.slice().sort((x, y) => x - y), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  /* hist: [[kademe, doğru, saniye], ...] eskiden yeniye. prior: ön kabul θ (yoksa PRIOR_MU).
     Dönen: theta, level (1–3), n (etkin cevap sayısı), conf ('az' | 'orta' | 'iyi'), acc (son cevaplarda doğru oranı),
     sec (doğru cevapların ortanca süresi), speed ('hizli' | 'normal' | 'yavas' | null), rush (acele ediyor mu). */
  function estimate(hist, prior) {
    hist = (hist || []).slice(-KEEP);
    const N = hist.length;
    const items = hist.map((h, i) => ({ L: Math.max(MIN, Math.min(USTA, h[0])), c: credit(h), w: weightOf(h) * Math.pow(0.5, (N - 1 - i) / HALF) }));
    const hi = items.some((it) => it.L >= USTA) ? MAX : ZOR_MAX;
    /* Ön kabul: çocuğun çalıştığı kademelerin (ağırlıklı) ortalaması; çocuk kendine uygun kademede çalışıyorsa
       tahmin oradan başlar ve doğrulukla yukarı ya da aşağı kayar. Eski kayıttan gelen beceri puanı varsa onunla yarı yarıya. */
    const known = typeof prior === 'number' && isFinite(prior) ? Math.max(MIN, Math.min(hi, prior)) : null;
    const sw = items.reduce((a, it) => a + it.w, 0);
    const tried = sw ? items.reduce((a, it) => a + it.w * it.L, 0) / sw : null;
    const mu = tried == null ? (known == null ? PRIOR_MU : known) : known == null ? tried + 0.5 : (tried + 0.5 + known) / 2;
    let best = mu, bestLp = -Infinity;
    for (let t = MIN * 100; t <= Math.round(hi * 100); t++) {
      const th = t / 100;
      let lp = -((th - mu) * (th - mu)) / (2 * PRIOR_SD * PRIOR_SD);
      for (const it of items) {
        const p = pOk(th, it.L);
        lp += it.w * (it.c * Math.log(p) + (1 - it.c) * Math.log(1 - p));
      }
      if (lp > bestLp) { bestLp = lp; best = th; }
    }
    const n = items.reduce((a, it) => a + it.w, 0);
    const last = hist.slice(-10);
    const okSecs = hist.filter((h) => h[1] && h[2] > 0).slice(-15).map((h) => h[2]);
    const sec = median(okSecs);
    const rushN = last.filter((h) => !h[1] && h[2] > 0 && h[2] < RUSH).length;
    return {
      theta: Math.round(best * 100) / 100,
      level: Math.max(1, Math.min(TOP, Math.floor(best))),
      n: Math.round(n * 10) / 10,
      conf: n < 6 ? 'az' : n < 15 ? 'orta' : 'iyi',
      acc: last.length ? last.filter((h) => h[1]).length / last.length : null,
      sec: sec == null ? null : Math.round(sec),
      speed: sec == null ? null : sec <= 12 ? 'hizli' : sec <= 30 ? 'normal' : 'yavas',
      rush: rushN >= 3,
    };
  }

  /* Birkaç konunun tahmininden ortak seviye (alan ya da genel). Asıl (core) konular iki kat ağırlıklı;
     her konunun ağırlığı en çok 20 cevaplık kanıtla sınırlı ki tek bir konu ortalamayı ele geçirmesin.
     En az 3 cevabı olan konular sayılır. Veri yoksa null. */
  function combine(list) {
    let sw = 0, st = 0, n = 0;
    list.forEach((x) => {
      if (!x.est || x.est.n < 3) return;
      const w = Math.min(20, x.est.n) * (x.core ? 2 : 1);
      sw += w; st += w * x.est.theta; n += x.est.n;
    });
    if (!sw) return null;
    const theta = Math.round((st / sw) * 100) / 100;
    return { theta: theta, level: Math.max(1, Math.min(TOP, Math.floor(theta))), n: Math.round(n), conf: n < 20 ? 'az' : n < 60 ? 'orta' : 'iyi' };
  }

  /* Seviyenin adı: θ 4 ve üstü "Usta" (yalnız Usta cevaplarıyla ulaşılır), yoksa önerilen kademenin adı. */
  function adi(e) {
    if (!e) return '';
    return e.theta >= USTA ? 'Usta' : (Bilsem.LEVEL_NAMES || ['', 'Kolay', 'Orta', 'Zor'])[e.level];
  }

  Bilsem.Seviye = { estimate: estimate, combine: combine, pOk: pOk, credit: credit, adi: adi, KEEP: KEEP, PRIOR_MU: PRIOR_MU, MIN: MIN, MAX: MAX, ZOR_MAX: ZOR_MAX, USTA: USTA };
  if (typeof module !== 'undefined') module.exports = Bilsem.Seviye;
})(typeof window !== 'undefined' ? window : globalThis);
