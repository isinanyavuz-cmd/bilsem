/* Analiz: cevap süresi ve doğruluk grafikleri, çocuğun "haritası" (veli panelinden açılır).
   Kaynak: Store.data.cats. Her türde toplamlar (seen, ok, ms) ve son 40 cevabın geçmişi hist = [[kademe, doğru, saniye], ...].
   Süreye dayalı grafikler yalnızca geçmişten (hist) çizilir; geçmiş, seviye tespitiyle (PR #15) birlikte tutulmaya başladı,
   o yüzden eski cevapların süresi grafikte yoktur. Az veride sonuçlar "az veri" diye işaretlenir, kesin hüküm verilmez.
   compute() saf hesaptır (testlerde kullanılır), html() ekranı kurar. Grafik kütüphanesi yok: düz HTML çubuklar ve SVG. */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};

  /* Bir tür hakkında yorum için en az MIN_TYPE cevap ve en az MIN_GUN ayrı gün (Codex T-01, 2026-12-10: 5 cevapla tek bir
     günde "güçlü/zorlanıyor" denmesin; bir cevap etiketi değiştiriyordu). Gün, cevabın damgasından (hist[4]) bulunur;
     damgasız eski cevaplar (2026-12-09'dan önce) hepsi birlikte bir gün sayılır, çünkü damgalı cevaplardan öncedir. */
  const MIN_TYPE = 8;
  const MIN_GUN = 2;
  /* Seviye adı: Usta cevaplarıyla θ 4'ü geçtiyse "Usta", yoksa kademe adı (js/seviye.js) */
  const lvName = (e) => (Bilsem.Seviye && Bilsem.Seviye.adi ? Bilsem.Seviye.adi(e) : Bilsem.LEVEL_NAMES[e.level]);
  const MIN_ALL = 60;          // genel tablo için "yeterli veri" sayılan cevap
  const GOOD = 0.8, WEAK = 0.6;
  const FAST = 12, SLOW = 30, RUSH = 4;   // saniye: hızlı, yavaş, acele (seviye.js ile aynı eşikler)
  const BUCKETS = [[0, 4, '0–4'], [4, 10, '4–10'], [10, 20, '10–20'], [20, 40, '20–40'], [40, 60, '40–60'], [60, Infinity, '60+']];

  function median(a) {
    if (!a.length) return null;
    const s = a.slice().sort((x, y) => x - y), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  const p2 = (n) => (n < 10 ? '0' : '') + n;
  function gunOf(ms) { const d = new Date(ms); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  /* Türün cevaplarının dağıldığı ayrı gün sayısı (damgasız cevaplar bir gün sayılır; geçmiş yoksa ama cevap varsa 1) */
  function gunSay(hist, seen) {
    const g = {};
    let eski = false;
    hist.forEach((h) => { if (Number(h[4]) > 0) g[gunOf(Number(h[4]))] = 1; else eski = true; });
    const n = Object.keys(g).length + (eski ? 1 : 0);
    return n || (seen ? 1 : 0);
  }
  /* Türe hüküm verilebilir mi: en az MIN_TYPE cevap, en az MIN_GUN ayrı gün */
  function yeterli(d) {
    d = d || {};
    const hist = (Array.isArray(d.hist) ? d.hist : []).filter((h) => Array.isArray(h));
    return (d.seen || 0) >= MIN_TYPE && gunSay(hist, d.seen || 0) >= MIN_GUN;
  }
  const speedOf = (sec) => (sec == null ? null : sec <= FAST ? 'hizli' : sec <= SLOW ? 'normal' : 'yavas');

  /* cats: Store.data.cats. est: (id) => Seviye tahmini (Store.level); yoksa geçmişten hesaplanır. */
  function compute(cats, est) {
    const S = Bilsem.Seviye;
    const types = Bilsem.CATS.map((c) => {
      const d = cats[c.id] || {};
      const hist = (Array.isArray(d.hist) ? d.hist : []).filter((h) => Array.isArray(h));
      const timed = hist.filter((h) => h[2] > 0);
      const seen = d.seen || 0, ok = d.ok || 0;
      const e = seen || hist.length ? (est ? est(c.id) : S ? S.estimate(hist) : null) : null;
      const okSec = median(timed.filter((h) => h[1]).map((h) => h[2]));
      const allSec = timed.length ? median(timed.map((h) => h[2])) : seen ? (d.ms || 0) / seen / 1000 : null;
      const fastWrong = timed.filter((h) => !h[1] && h[2] < RUSH).length;
      const acc = seen ? ok / seen : null;
      const gun = gunSay(hist, seen), yeter = seen >= MIN_TYPE && gun >= MIN_GUN;
      let status = 'yok';
      if (yeter) {
        if (acc < WEAK) status = 'zayif';
        else if (acc >= GOOD && e && e.theta >= 2) status = 'guclu';
        else status = 'orta';
      } else if (seen > 0) status = 'az';
      return {
        id: c.id, name: c.name, area: c.area, core: !!c.core, seen: seen, ok: ok, acc: acc, avgSec: seen ? (d.ms || 0) / seen / 1000 : null,
        n: hist.length, gun: gun, yeter: yeter, timed: timed.length, okSec: okSec == null ? null : Math.round(okSec), sec: allSec == null ? null : Math.round(allSec),
        speed: speedOf(okSec), rush: timed.length >= 5 && fastWrong / timed.length >= 0.2, fastWrong: fastWrong, est: e, status: status,
        lastLevel: hist.length ? hist[hist.length - 1][0] : null,
      };
    });

    /* süre kovaları: bütün türlerin geçmişi birlikte; kademeye göre de ayrılır */
    const all = [];
    Bilsem.CATS.forEach((c) => { const d = cats[c.id]; if (d && Array.isArray(d.hist)) d.hist.forEach((h) => { if (Array.isArray(h) && h[2] > 0) all.push(h); }); });
    const buckets = BUCKETS.map((b) => {
      const inb = all.filter((h) => h[2] >= b[0] && h[2] < b[1]);
      const lv = [1, 2, 3].map((L) => { const x = inb.filter((h) => Math.min(3, h[0]) === L); return { n: x.length, ok: x.filter((h) => h[1]).length }; });
      return { lo: b[0], hi: b[1], label: b[2], n: inb.length, ok: inb.filter((h) => h[1]).length, lv: lv };
    });

    const areas = Bilsem.AREAS.map((a) => {
      const ts = types.filter((t) => t.area === a.id);
      const seen = ts.reduce((s, t) => s + t.seen, 0), ok = ts.reduce((s, t) => s + t.ok, 0);
      const okSecs = [];
      Bilsem.CATS.filter((c) => c.area === a.id).forEach((c) => { const d = cats[c.id]; if (d && Array.isArray(d.hist)) d.hist.forEach((h) => { if (h[1] && h[2] > 0) okSecs.push(h[2]); }); });
      const sec = median(okSecs);
      const comb = S ? S.combine(ts.map((t) => ({ core: t.core, est: t.est }))) : null;
      return {
        id: a.id, name: a.name, formal: a.formal, seen: seen, ok: ok, acc: seen ? ok / seen : null, okSec: sec == null ? null : Math.round(sec),
        speed: okSecs.length >= 5 ? speedOf(sec) : null, est: comb, types: ts,
        status: seen < 20 ? (seen ? 'az' : 'yok') : ok / seen >= GOOD ? 'guclu' : ok / seen < WEAK ? 'zayif' : 'orta',
      };
    });
    const overall = S ? S.combine(types.map((t) => ({ core: t.core, est: t.est }))) : null;
    const total = types.reduce((s, t) => s + t.seen, 0), timedN = all.length;

    /* önerilen sonraki çalışma: önce zayıf asıl türler, sonra hiç/az çalışılan asıl türler, sonra yavaş olanlar */
    const rec = [];
    const add = (t, why) => { if (rec.length < 4 && !rec.some((r) => r.id === t.id)) rec.push({ id: t.id, name: t.name, area: t.area, why: why }); };
    types.filter((t) => t.status === 'zayif').sort((a, b) => (b.core - a.core) || (a.acc - b.acc)).forEach((t) => add(t, 'doğruluk %' + Math.round(t.acc * 100) + ', Kolay kademeden ipucuyla tekrar'));
    types.filter((t) => t.rush).forEach((t) => add(t, 'hızlı verilen yanlışlar var; soruyu sonuna kadar okusun'));
    types.filter((t) => t.core && (t.status === 'yok' || t.status === 'az')).forEach((t) => add(t, t.seen ? 'yalnızca ' + t.seen + ' soru çözüldü' : 'hiç çalışılmadı; sınavda sık çıkan tür'));
    types.filter((t) => t.status !== 'zayif' && t.speed === 'yavas' && t.yeter).forEach((t) => add(t, 'doğru ama yavaş (' + t.okSec + ' sn); aynı kademede hız çalışması'));

    /* kısa Türkçe özet: yalnızca yeterli verisi olan alanlar için hüküm */
    const lines = [];
    // alan hükmü: en az 20 cevap ve en az iki türde yeterli veri
    const enough = areas.filter((a) => a.seen >= 20 && a.types.filter((t) => t.yeter).length >= 2);
    const strong = enough.filter((a) => a.status === 'guclu').map((a) => a.name);
    const weak = enough.filter((a) => a.status === 'zayif').map((a) => a.name);
    const slow = enough.filter((a) => a.speed === 'yavas').map((a) => a.name);
    const fast = enough.filter((a) => a.speed === 'hizli' && a.status !== 'zayif').map((a) => a.name);
    const list = (xs) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ve ' + xs[xs.length - 1];
    if (strong.length) lines.push(list(strong) + ' alanında güçlü.');
    if (weak.length) lines.push(list(weak) + ' alanında zorlanıyor.');
    if (fast.length) lines.push(list(fast) + ' sorularını hızlı çözüyor.');
    if (slow.length) lines.push(list(slow) + ' sorularında yavaş: doğru cevap için ortanca süre 30 saniyeyi geçiyor.');
    const rushT = types.filter((t) => t.rush).map((t) => t.name);
    if (rushT.length) lines.push('Acele belirtisi: ' + list(rushT) + ' türlerinde 4 saniyeden kısa sürede verilen yanlışlar sık.');
    const fastB = buckets[0], slowB = buckets[4].n + buckets[5].n ? { n: buckets[4].n + buckets[5].n, ok: buckets[4].ok + buckets[5].ok } : null;
    if (fastB.n >= 15 && fastB.ok / fastB.n < 0.5) lines.push('4 saniyeden kısa sürede verdiği cevapların yalnızca %' + Math.round(fastB.ok / fastB.n * 100) + '\'i doğru; hızlı cevaplar çoğunlukla tahmin.');
    if (slowB && slowB.n >= 15 && slowB.ok / slowB.n < 0.5) lines.push('40 saniyeden uzun düşündüğü soruların çoğunu yanlış yapıyor; bu sorular seviyesinin üstünde olabilir.');
    const none = areas.filter((a) => enough.indexOf(a) < 0).map((a) => a.name);
    if (none.length) lines.push(list(none) + ' alanında henüz yorum yapacak kadar cevap yok.');

    return { types: types, areas: areas, buckets: buckets, overall: overall, total: total, timedN: timedN, enough: total >= MIN_ALL && types.filter((t) => t.yeter).length >= 8, rec: rec, summary: lines };
  }

  /* ---------- çizim ---------- */
  const P = (x) => Math.round(x * 100);
  const STAT = {
    guclu: { t: 'Güçlü', i: '✓' }, orta: { t: 'Gelişiyor', i: '~' }, zayif: { t: 'Zorlanıyor', i: '!' }, az: { t: 'Az veri', i: '?' }, yok: { t: 'Çalışılmadı', i: '·' },
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fmt1 = (x) => String((Math.round(x * 10) / 10).toFixed(1)).replace('.', ',');
  // alan başına şekil: renk tek başına kimlik taşımasın (renk körlüğü)
  const SHAPE = { gorsel: 'circle', uzamsal: 'square', sayisal: 'triangle', dikkat: 'diamond', sozel: 'cross' };
  function mark(shape, x, y, r) {
    x = Math.round(x * 10) / 10; y = Math.round(y * 10) / 10;
    if (shape === 'circle') return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
    if (shape === 'square') return '<rect x="' + (x - r * 0.9) + '" y="' + (y - r * 0.9) + '" width="' + r * 1.8 + '" height="' + r * 1.8 + '" rx="1.5"/>';
    if (shape === 'triangle') return '<path d="M' + x + ' ' + (y - r * 1.15) + 'L' + (x + r * 1.1) + ' ' + (y + r * 0.8) + 'L' + (x - r * 1.1) + ' ' + (y + r * 0.8) + 'Z"/>';
    if (shape === 'diamond') return '<path d="M' + x + ' ' + (y - r * 1.25) + 'L' + (x + r * 1.1) + ' ' + y + 'L' + x + ' ' + (y + r * 1.25) + 'L' + (x - r * 1.1) + ' ' + y + 'Z"/>';
    return '<path d="M' + (x - r) + ' ' + (y - r) + 'L' + (x + r) + ' ' + (y + r) + 'M' + (x + r) + ' ' + (y - r) + 'L' + (x - r) + ' ' + (y + r) + '" class="x"/>';
  }
  function shapeIcon(area) {
    return '<svg class="an-shape" viewBox="0 0 16 16" aria-hidden="true" style="--area: var(--a-' + area + ')">' + mark(SHAPE[area], 8, 8, 5) + '</svg>';
  }

  /* 1) Haritası: 5 alan × türler (öğrenme sırasıyla) */
  function mapHtml(A, who) {
    const order = Bilsem.ORDER || {};
    const rows = A.areas.map((a) => {
      const ids = (order[a.id] || a.types.map((t) => t.id)).filter((id) => a.types.some((t) => t.id === id));
      const cells = ids.map((id) => {
        const t = a.types.find((x) => x.id === id), s = STAT[t.status];
        const info = t.seen ? '%' + P(t.acc) + ' doğru · ' + t.seen + ' soru' + (t.okSec != null ? ' · ' + t.okSec + ' sn' : '') : 'henüz soru yok';
        return '<div class="an-cell st-' + t.status + (t.core ? ' core' : '') + '" title="' + esc(t.name + ': ' + s.t + ', ' + info) + '">' +
          '<span class="an-ic" aria-hidden="true">' + s.i + '</span><b>' + esc(t.name) + '</b><small>' + (t.yeter ? '%' + P(t.acc) + (t.est ? ' · ' + lvName(t.est) : '') : t.seen ? t.seen + ' soru' : '—') +
          (t.speed === 'yavas' && t.yeter ? ' · yavaş' : '') + (t.rush ? ' · acele' : '') + '</small><span class="sr">' + s.t + '</span></div>';
      }).join('');
      const lv = a.est ? lvName(a.est) + ' ' + fmt1(a.est.theta) : a.seen ? 'seviye için az veri' : 'veri yok';
      return '<div class="an-area" style="--area: var(--a-' + a.id + ')"><div class="an-area-h">' + shapeIcon(a.id) + '<b>' + esc(a.formal) + '</b><span>' + lv +
        (a.seen ? ' · %' + P(a.acc) + ' doğru' : '') + (a.speed ? ' · ' + { hizli: 'hızlı', normal: 'normal hız', yavas: 'yavaş' }[a.speed] : '') + '</span></div>' +
        '<div class="an-cells">' + cells + '</div></div>';
    }).join('');
    const legend = '<div class="an-legend">' + ['guclu', 'orta', 'zayif', 'az', 'yok'].map((k) => '<span class="an-key st-' + k + '"><i aria-hidden="true">' + STAT[k].i + '</i>' + STAT[k].t + '</span>').join('') + '</div>';
    const crit = '<p class="note">Bir türe hüküm için en az ' + MIN_TYPE + ' cevap ve ' + MIN_GUN + ' ayrı gün gerekir. Güçlü: bu şartla %' + P(GOOD) + ' ve üstü doğru, seviye Orta ya da üstü. Zorlanıyor: %' + P(WEAK) + '\'ın altı. Az veri: ' + MIN_TYPE + '\'den az cevap ya da hepsi tek günde; bu kutulara göre karar vermeyin. Kalın kenarlı kutular sınavda sık çıkan asıl türler. Her satır, o alandaki bölümlerin sırasıyla dizildi.</p>';
    const ov = A.overall;
    const head = '<div class="an-theta">' + (ov ? '<b>' + lvName(ov) + '</b><span>genel yetenek tahmini θ = ' + fmt1(ov.theta) + ' (1 Kolay, 2 Orta, 3 Zor, 4 Usta) · ' + ov.n + ' cevaba göre</span>'
      : '<span>Genel yetenek tahmini için henüz yeterli cevap yok.</span>') + '</div>';
    const sum = A.summary.length ? '<ul class="an-sum">' + A.summary.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ul>' : '';
    const rec = A.rec.length ? '<h3>Sıradaki çalışma önerisi</h3><ol class="an-rec">' + A.rec.map((r) => '<li style="--area: var(--a-' + r.area + ')">' + shapeIcon(r.area) + '<b>' + esc(r.name) + '</b><span>' + esc(r.why) + '</span></li>').join('') + '</ol>' : '';
    return '<div class="card an-map"><h2>' + esc(who) + ' haritası</h2>' + head + sum + rec + '<h3>Türlere göre durum</h3>' + legend + rows + crit + '</div>';
  }

  /* 2) Kategorik: tür bazında doğruluk ve ortanca süre (iki ayrı ölçek, iki ayrı çubuk; çift eksen yok) */
  function typeChart(A) {
    const max = 60;
    const groups = A.areas.map((a) => {
      const rows = a.types.map((t) => {
        const low = !t.yeter;
        const acc = t.acc == null ? '' : '<i class="an-fill' + (low ? ' low' : '') + '" style="width:' + Math.max(1, P(t.acc)) + '%"></i>';
        const sec = t.sec == null ? '' : '<i class="an-fill sec' + (t.timed < MIN_TYPE ? ' low' : '') + '" style="width:' + Math.max(1, Math.min(100, (t.sec / max) * 100)) + '%"></i>';
        return '<div class="an-row" title="' + esc(t.name + ': ' + (t.seen ? '%' + P(t.acc) + ' doğru, ' + t.seen + ' soru' : 'soru yok') + (t.sec != null ? ', ortanca süre ' + t.sec + ' sn' : '')) + '">' +
          '<span class="an-name">' + esc(t.name) + '</span>' +
          '<span class="an-bar acc">' + acc + '<em class="ref70"></em></span><span class="an-val">' + (t.seen ? '%' + P(t.acc) + ' <small>' + t.seen + (low ? ' · az' : '') + '</small>' : '—') + '</span>' +
          '<span class="an-bar sec"><em class="ref12"></em><em class="ref30"></em>' + sec + '</span><span class="an-val">' + (t.sec != null ? t.sec + ' sn' : '—') + '</span></div>';
      }).join('');
      return '<div class="an-group" style="--area: var(--a-' + a.id + ')"><div class="an-gh">' + shapeIcon(a.id) + esc(a.formal) + '</div>' + rows + '</div>';
    }).join('');
    return '<div class="card an-types"><h2>Soru türlerine göre doğruluk ve süre</h2>' +
      '<div class="an-row an-hdr" aria-hidden="true"><span class="an-name"></span><span class="an-bar-h">Doğru cevap oranı <small>(çizgi: %70 hedef)</small></span><span></span><span class="an-bar-h">Cevap süresi, ortanca <small>(çizgiler: 12 ve 30 sn)</small></span><span></span></div>' +
      groups + '<p class="note">Doğruluk bütün cevaplardan, süre son 40 cevaptan hesaplanır (0–60 sn ölçeği). Açık renkli çubuklar ' + MIN_TYPE + '\'den az cevaba ya da tek güne dayanır; kesin sayılmaz.</p></div>';
  }

  /* 3a) Süre kovalarına göre doğruluk (sütun) */
  function bucketChart(A) {
    const W = 360, H = 210, L = 34, R = 8, T = 18, Bm = 44, pw = W - L - R, ph = H - T - Bm, bw = pw / A.buckets.length;
    let s = '<svg class="an-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Cevap süresine göre doğru cevap oranı">';
    s += '<rect class="zone rush" x="' + L + '" y="' + T + '" width="' + bw + '" height="' + ph + '"/>';
    s += '<rect class="zone slow" x="' + (L + bw * 4) + '" y="' + T + '" width="' + bw * 2 + '" height="' + ph + '"/>';
    s += '<text class="zl" x="' + (L + bw / 2) + '" y="' + (T - 5) + '" text-anchor="middle">acele</text><text class="zl" x="' + (L + bw * 5) + '" y="' + (T - 5) + '" text-anchor="middle">uzun düşünme</text>';
    [0, 25, 50, 75, 100].forEach((v) => { const y = T + ph - (v / 100) * ph; s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text class="ax" x="' + (L - 5) + '" y="' + (y + 4) + '" text-anchor="end">%' + v + '</text>'; });
    const y25 = T + ph - 0.25 * ph;
    s += '<text class="ax chance" x="' + (W - R - 2) + '" y="' + (y25 - 4) + '" text-anchor="end">şans %25</text>';
    A.buckets.forEach((b, i) => {
      const x = L + i * bw + 6, w = bw - 12, cx = L + i * bw + bw / 2;
      if (b.n) {
        const v = b.ok / b.n, h = Math.max(2, v * ph), y = T + ph - h;
        s += '<path class="col' + (b.n < 8 ? ' low' : '') + '" d="M' + x + ' ' + (T + ph) + 'V' + (y + 4) + 'Q' + x + ' ' + y + ' ' + (x + 4) + ' ' + y + 'H' + (x + w - 4) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + 4) + 'V' + (T + ph) + 'Z"><title>' + b.label + ' sn: %' + P(v) + ' doğru (' + b.ok + ' / ' + b.n + ')</title></path>';
        s += '<text class="val" x="' + cx + '" y="' + (y - 4) + '" text-anchor="middle">%' + P(v) + '</text>';
      }
      s += '<text class="ax" x="' + cx + '" y="' + (T + ph + 15) + '" text-anchor="middle">' + b.label + '</text><text class="ax n" x="' + cx + '" y="' + (T + ph + 29) + '" text-anchor="middle">' + b.n + ' cvp</text>';
    });
    s += '<text class="ax" x="' + (L + pw / 2) + '" y="' + (H - 2) + '" text-anchor="middle">cevap süresi (saniye)</text></svg>';
    const tbl = '<table class="an-tbl"><thead><tr><th>Süre</th><th class="num">Cevap</th><th class="num">Doğru</th><th class="num">Kolay</th><th class="num">Orta</th><th class="num">Zor</th></tr></thead><tbody>' +
      A.buckets.map((b) => '<tr><td>' + b.label + ' sn</td><td class="num">' + b.n + '</td><td class="num">' + (b.n ? '%' + P(b.ok / b.n) : '—') + '</td>' +
        b.lv.map((x) => '<td class="num">' + (x.n ? '%' + P(x.ok / x.n) + ' <small>(' + x.n + ')</small>' : '—') + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
    return '<div class="an-panel"><h3>Cevap süresine göre doğruluk</h3>' + svgOr(A.timedN, s) +
      '<details class="an-det"><summary>Tablo ve kademelere göre</summary><div class="table-wrap">' + tbl + '</div></details></div>';
  }
  const svgOr = (n, s) => (n ? s : '<p class="note">Süresi kayıtlı cevap yok.</p>');

  /* 3b) Tür noktaları: x = ortanca süre, y = doğruluk. Dört bölge: hızlı-doğru, acele, yavaş-doğru, zorlanıyor */
  function scatter(A) {
    const W = 360, H = 250, L = 34, R = 10, T = 14, Bm = 34, pw = W - L - R, ph = H - T - Bm, XM = 60;
    const X = (sec) => L + (Math.min(sec, XM) / XM) * pw, Y = (a) => T + ph - a * ph;
    const pts = A.types.filter((t) => t.seen >= 3 && t.sec != null);
    const xm = X(20), ym = Y(0.7);
    let s = '<svg class="an-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Soru türleri: cevap süresi ve doğruluk">';
    s += '<rect class="zone ideal" x="' + L + '" y="' + T + '" width="' + (xm - L) + '" height="' + (ym - T) + '"/>';
    s += '<rect class="zone rush" x="' + L + '" y="' + ym + '" width="' + (xm - L) + '" height="' + (T + ph - ym) + '"/>';
    s += '<rect class="zone slow" x="' + xm + '" y="' + T + '" width="' + (W - R - xm) + '" height="' + (ym - T) + '"/>';
    s += '<rect class="zone hard" x="' + xm + '" y="' + ym + '" width="' + (W - R - xm) + '" height="' + (T + ph - ym) + '"/>';
    [0, 25, 50, 75, 100].forEach((v) => { const y = Y(v / 100); s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text class="ax" x="' + (L - 5) + '" y="' + (y + 4) + '" text-anchor="end">%' + v + '</text>'; });
    [0, 10, 20, 30, 40, 50, 60].forEach((v) => { s += '<text class="ax" x="' + X(v) + '" y="' + (T + ph + 14) + '" text-anchor="middle">' + v + (v === 60 ? '+' : '') + '</text>'; });
    s += '<line class="mid" x1="' + xm + '" x2="' + xm + '" y1="' + T + '" y2="' + (T + ph) + '"/><line class="mid" x1="' + L + '" x2="' + (W - R) + '" y1="' + ym + '" y2="' + ym + '"/>';
    s += '<text class="zl" x="' + (L + 4) + '" y="' + (T + 12) + '">hızlı ve doğru</text><text class="zl" x="' + (W - R - 4) + '" y="' + (T + 12) + '" text-anchor="end">doğru ama yavaş</text>';
    s += '<text class="zl" x="' + (L + 4) + '" y="' + (T + ph - 5) + '">hızlı ama yanlış</text><text class="zl" x="' + (W - R - 4) + '" y="' + (T + ph - 5) + '" text-anchor="end">yavaş ve yanlış</text>';
    s += '<text class="ax" x="' + (L + pw / 2) + '" y="' + (H - 2) + '" text-anchor="middle">ortanca cevap süresi (saniye)</text>';
    pts.forEach((t) => {
      const x = X(t.sec), y = Y(t.acc);
      s += '<g class="pt' + (!t.yeter ? ' low' : '') + '" style="--area: var(--a-' + t.area + ')">' + mark(SHAPE[t.area], x, y, 5.5) +
        '<title>' + esc(t.name) + ': %' + P(t.acc) + ' doğru, ' + t.sec + ' sn, ' + t.seen + ' soru</title></g>';
    });
    // yalnızca dikkat gerektiren noktalar adıyla yazılır (hepsini yazmak üst üste biner)
    // yazılar birbirinin üstüne binerse önce alta/üste kaydırılır, olmazsa o ad yazılmaz (adı aşağıdaki listede var)
    const boxes = [];
    pts.filter((t) => t.yeter && (t.acc < 0.7 || t.sec > 20)).sort((a, b) => a.acc - b.acc).slice(0, 5).forEach((t) => {
      const x = X(t.sec), y = Y(t.acc), w = t.name.length * 6.2, right = x + 9 + w < W - R;
      const x0 = right ? x + 9 : x - 9 - w;
      const dy = [0, 12, -12].find((d) => !boxes.some((b) => x0 < b[0] + b[2] && b[0] < x0 + w && Math.abs(b[1] - (y + d)) < 12));
      if (dy == null) return;
      boxes.push([x0, y + dy, w]);
      s += '<text class="lbl" x="' + (right ? x + 9 : x - 9) + '" y="' + (y + dy + 4) + '" text-anchor="' + (right ? 'start' : 'end') + '">' + esc(t.name) + '</text>';
    });
    s += '</svg>';
    const zone = (f) => pts.filter((t) => t.yeter && f(t)).map((t) => t.name);
    const lists = [
      ['Hızlı ve doğru', zone((t) => t.sec <= 20 && t.acc >= 0.7)], ['Hızlı ama yanlış (acele?)', zone((t) => t.sec <= 20 && t.acc < 0.7)],
      ['Doğru ama yavaş', zone((t) => t.sec > 20 && t.acc >= 0.7)], ['Yavaş ve yanlış (zorlanıyor)', zone((t) => t.sec > 20 && t.acc < 0.7)],
    ].filter((z) => z[1].length);
    const legend = '<div class="an-legend">' + Bilsem.AREAS.map((a) => '<span class="an-key">' + shapeIcon(a.id) + esc(a.name) + '</span>').join('') + '</div>';
    return '<div class="an-panel"><h3>Türler: süre ve doğruluk birlikte</h3>' + (pts.length ? s + legend : '<p class="note">En az 3 cevabı olan tür yok.</p>') +
      (lists.length ? '<ul class="an-zones">' + lists.map((z) => '<li><b>' + z[0] + ':</b> ' + esc(z[1].join(', ')) + '</li>').join('') + '</ul>' : '') + '</div>';
  }

  function html(cats, opts) {
    opts = opts || {};
    const A = compute(cats, opts.est);
    const who = opts.name || 'Çocuğun';
    let warn = '';
    if (!A.total) warn = '<div class="an-warn"><b>Henüz cevap yok.</b> Grafikler, deneme sınavında ve bölüm turlarında verilen cevaplarla dolar.</div>';
    else if (!A.enough) warn = '<div class="an-warn"><b>Az veri: ' + A.total + ' cevap.</b> Grafikler yön gösterir ama kesin sonuç için en az ' + MIN_ALL + ' cevap ve türlerin çoğunda ' + MIN_TYPE + '+ cevap (en az ' + MIN_GUN + ' ayrı günde) gerekir (şu an ' + A.types.filter((t) => t.yeter).length + ' türde). "Az veri" işaretli türlere göre karar vermeyin.</div>';
    const tiles = '<div class="tiles"><div class="tile"><b>' + A.total + '</b><span>cevap (toplam)</span></div><div class="tile"><b>' + A.timedN + '</b><span>süresi kayıtlı cevap</span></div>' +
      '<div class="tile"><b>' + A.types.filter((t) => t.yeter).length + ' / ' + A.types.length + '</b><span>yeterli verisi olan tür</span></div>' +
      '<div class="tile"><b>' + (A.overall ? fmt1(A.overall.theta) : '—') + '</b><span>yetenek tahmini θ</span></div></div>';
    return warn + tiles + mapHtml(A, who) + typeChart(A) +
      '<div class="card an-time"><h2>Süre ve doğruluk</h2><div class="an-two">' + bucketChart(A) + scatter(A) + '</div>' +
      '<p class="note">Sınavda soru başına süre sınırlı. Sol üst bölge en iyisidir. Çok kısa sürede verilen yanlışlar acele ya da tahmin; uzun sürüp yanlış biten sorular seviyenin üstünde olabilir. Süreler son 40 cevaptan; eski cevapların süresi kayıtlı değil.</p></div>';
  }

  /* ---------- Haftalık veli kartı (Codex T-01, 2026-12-10) ----------
     Veli panelini açınca ilk görülen kısa özet: son 7 gün (bugün dahil). Satırlar: çalışma günleri ve süre, cevaplar,
     ara verilen türe dönüş, tür kararı, karar için erken olanlar, deneme, bu haftanın tek önerisi.
     Tür kararı son HAFTA_TUR_GUN gündeki yardımsız (ipucusuz), Usta olmayan, damgalı cevaplara bakar; en az MIN_TYPE cevap
     ve MIN_GUN ayrı gün yoksa hüküm verilmez ("karar için erken"). Damgasız eski cevaplar hangi güne ait bilinmediği için
     bu karta girmez. Pay ve payda aynı kaynaktan (cevap geçmişi) gelir.
     Dönüş: 7 ya da daha çok gün ara verilmiş türe gelen cevap (geçmişte bir önceki cevap en az DONUS_GUN gün önce).
     hafta(data, today) saf hesaptır; haftaHtml(H) kartı kurar. */
  const HAFTA_TUR_GUN = 28, DONUS_GUN = 7;
  function gunEkle(key, n) { const p = key.split('-').map(Number); return gunOf(new Date(p[0], p[1] - 1, p[2] + n).getTime()); }
  function gunMs(key) { const p = key.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]).getTime(); }
  function hafta(data, today) {
    const days = (data && data.days) || {}, cats = (data && data.cats) || {}, exams = (data && data.exams) || [];
    const bas = gunEkle(today, -6), t0 = gunMs(bas), t1 = gunMs(gunEkle(today, 1));
    const keys = [];
    for (let i = 0; i < 7; i++) keys.push(gunEkle(bas, i));
    const worked = (k) => !!(days[k] && days[k].n > 0);
    const gunler = keys.filter(worked).length;
    const oncekiGun = [7, 8, 9, 10, 11, 12, 13].map((i) => gunEkle(today, -i)).filter(worked).length;
    const sureler = keys.filter((k) => worked(k) && days[k].sure > 0).map((k) => days[k].sure / 60);
    const dk = sureler.length ? Math.round(median(sureler)) : null;

    /* Cevap ve doğru toplamları gün sayaçlarından (days): tür geçmişi (hist) türde son 40 cevabı tuttuğu için yoğun bir
       haftada eksik sayardı (Codex PR 82 incelemesi). Gün sayaçlarına Sayı Hafızası denemeleri de girer. */
    const topla = (ks) => ks.reduce((a, k) => { const d = days[k]; if (d) { a.n += d.n || 0; a.ok += d.ok || 0; } return a; }, { n: 0, ok: 0 });
    const bu = topla(keys), once = topla([7, 8, 9, 10, 11, 12, 13].map((i) => gunEkle(today, -i)));
    const n = bu.n, ok = bu.ok, onceN = once.n, onceOk = once.ok;
    let ipucu = 0;
    const donus = { n: 0, ok: 0 }, tur = [];
    const turBas = gunMs(gunEkle(today, -(HAFTA_TUR_GUN - 1)));
    Bilsem.CATS.forEach((c) => {
      const hist = ((cats[c.id] && cats[c.id].hist) || []).filter((h) => Array.isArray(h));
      const g = {};
      let tn = 0, tok = 0;
      hist.forEach((h, i) => {
        const t = Number(h[4]) || 0;
        if (!t || t >= t1) return;
        if (t >= t0) {
          if (h[3]) ipucu++;
          const prev = i > 0 ? Number(hist[i - 1][4]) || 0 : 0;
          if (prev && t - prev >= DONUS_GUN * 864e5 - 36e5) { donus.n++; if (h[1] && !h[3]) donus.ok++; }
        }
        if (t >= turBas && !h[3] && h[0] <= 3) { tn++; if (h[1]) tok++; g[gunOf(t)] = 1; }
      });
      if (tn) tur.push({ id: c.id, name: c.name, core: !!c.core, n: tn, ok: tok, gun: Object.keys(g).length, yeter: tn >= MIN_TYPE && Object.keys(g).length >= MIN_GUN });
    });
    const karar = tur.filter((t) => t.yeter);
    const zor = karar.filter((t) => t.ok / t.n < WEAK).sort((a, b) => (b.core - a.core) || (a.ok / a.n - b.ok / b.n));
    if (zor.length) zor[0].bicim = bicimEki(data && data.olay, zor[0].id, turBas, t1);
    const iyi = karar.filter((t) => t.ok / t.n >= GOOD).sort((a, b) => b.ok / b.n - a.ok / a.n || b.n - a.n);
    const erken = tur.filter((t) => !t.yeter).sort((a, b) => (b.core - a.core) || (b.n - a.n));
    const den = exams.filter((e) => e && e.date >= bas && e.date <= today).sort((a, b) => (a.at || 0) - (b.at || 0));
    return { bas: bas, son: today, gunler: gunler, oncekiGun: oncekiGun, dk: dk, n: n, ok: ok, ipucu: ipucu, onceN: onceN, onceOk: onceOk,
      donus: donus, karar: karar, zor: zor, iyi: iyi, erken: erken, deneme: den };
  }
  /* Soru biçimi adları (olay listesindeki biçim: üretecin meta.mode ya da meta.kind değeri). Yalnız üreteçte açıkça görülen ve
     adı veliye anlamlı biçimler; sözlükte olmayan biçim için ek yapılmaz. Aynı adı taşıyan biçimler (code: add, sub) birlikte sayılır. */
  const BICIM_AD = {
    net: { hangi: '"hangisi küp olur"', olmaz: '"hangisi küp olmaz"', karsi: 'karşı yüz' },
    sym: { eksen: 'eksen sayma', bozan: 'bozan kare' },
    code: { add: 'işlemli şifre', sub: 'işlemli şifre' },
    balance: { chain: 'zincir', sum: 'toplam', ortakSira: 'sıralama' },
    path: { robot: 'robot yolu' },
  };
  /* Türün [t0, t1) aralığındaki Usta olmayan, ipucusuz yanlışları (sonuç 0; boş sayılmaz; ipuculu cevap tür hükmünde de sayılmadığı için burada da sayılmaz) tek bir biçimde toplanıyorsa o biçimin adı:
     aynı biçimde en az 3 yanlış ve türdeki yanlışların en az yarısı. Yoksa ''. Kaynak yalnız olay listesi (hist biçim bilmez). */
  function bicimEki(olay, id, t0, t1) {
    const say = {};
    let top = 0;
    (Array.isArray(olay) ? olay : []).forEach((e) => {
      if (!Array.isArray(e) || e[1] !== id || e[4] !== 0 || e[6] || e[2] > 3 || e[0] < t0 || e[0] >= t1) return;
      top++;
      const ad = (BICIM_AD[id] || {})[e[7]], k = ad ? 'a:' + ad : 'k:' + e[7];
      say[k] = (say[k] || 0) + 1;
    });
    const en = Object.keys(say).sort((a, b) => say[b] - say[a] || (a < b ? -1 : 1))[0];
    return en && en.indexOf('a:') === 0 && say[en] >= 3 && say[en] * 2 >= top ? en.slice(2) : '';
  }

  /* ---------- Usta turları kartı (2026-12-10) ----------
     Usta ve Karışık Usta cevapları veli panelinde normal seviye sayılarından ayrı görünsün. usta(data, today) saf hesaptır:
     son USTA_GUN (28) gün (bugün dahil). Kaynak olay listesi (bağlam u ve k, kademe 4); olay listesinin en eski anından önceki
     Usta cevapları (olay yazılmadan önceki eski kayıt) türün geçmişindeki 4. kademe cevaplarından gelir, bağlam ayrımı olmadan.
     Tür başına: ayrı gün, soru, doğru, ipucu, ortanca süre (USTA_MIN, 5 sorudan azsa süre yok, "karar için erken").
     Karışık Usta toplamı: bağlam k olan bütün cevaplar (4 Usta + 1 Zor sorusu). Hiç Usta cevabı yoksa ustaHtml boş döner. */
  const USTA_GUN = 28, USTA_MIN = 5;
  function usta(data, today) {
    const cats = (data && data.cats) || {}, olay = ((data && data.olay) || []).filter((e) => Array.isArray(e));
    const t0 = gunMs(gunEkle(today, -(USTA_GUN - 1))), t1 = gunMs(gunEkle(today, 1)), UL = Bilsem.USTA_LV || 4;
    const ilk = olay.length ? Math.min.apply(null, olay.map((e) => Number(e[0]) || Infinity)) : Infinity;
    const per = {}, kar = { n: 0, ok: 0, ipucu: 0, g: {} };
    const ekle = (id, t, ok, sn, ip) => {
      const p = per[id] = per[id] || { n: 0, ok: 0, ipucu: 0, g: {}, s: [] };
      p.n++; if (ok) p.ok++; if (ip) p.ipucu++; p.g[gunOf(t)] = 1; p.s.push(sn);
    };
    olay.forEach((e) => {
      const t = Number(e[0]) || 0;
      if (t < t0 || t >= t1 || !Bilsem.catById(e[1])) return;
      if (e[3] === 'k') { kar.n++; if (e[4] === 1) kar.ok++; if (e[6]) kar.ipucu++; kar.g[gunOf(t)] = 1; }
      if ((e[3] === 'u' || e[3] === 'k') && e[2] === UL) ekle(e[1], t, e[4] === 1, Number(e[5]) || 0, e[6]);
    });
    Bilsem.CATS.forEach((c) => {
      ((cats[c.id] && cats[c.id].hist) || []).forEach((h) => {
        const t = Array.isArray(h) ? Number(h[4]) || 0 : 0;
        if (t && t < ilk && t >= t0 && t < t1 && h[0] === UL) ekle(c.id, t, h[1], Math.round(Number(h[2]) || 0), h[3]);
      });
    });
    const turler = Object.keys(per).map((id) => {
      const p = per[id], erken = p.n < USTA_MIN;
      return { id: id, name: Bilsem.catById(id).name, gun: Object.keys(p.g).length, n: p.n, ok: p.ok, ipucu: p.ipucu, erken: erken,
        sec: erken ? null : Math.round(median(p.s)), tac: !!(cats[id] && cats[id].usta) };
    }).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, 'tr'));
    return { turler: turler, karisik: kar.n ? { n: kar.n, ok: kar.ok, ipucu: kar.ipucu, gun: Object.keys(kar.g).length, erken: kar.n < USTA_MIN } : null };
  }
  /* Satır metni (düz yazı): "Terazi: 2 günde 10 sorudan 7 doğru, 1 ipucu, ortanca 34 sn" */
  function ustaSatir(t) {
    return t.gun + ' günde ' + t.n + ' sorudan ' + t.ok + ' doğru' + (t.ipucu ? ', ' + t.ipucu + ' ipucu' : '') + (t.erken ? ', karar için erken' : t.sec != null ? ', ortanca ' + t.sec + ' sn' : '');
  }
  /* tac: taç simgesi (js/app.js TAC); usta işareti olan türün satırında görünür. */
  function ustaHtml(U, tac) {
    if (!U || (!U.turler.length && !U.karisik)) return '';
    const li = U.turler.map((t) => '<li>' + (t.tac && tac ? tac : '') + '<span><b>' + esc(t.name) + ':</b> ' + esc(ustaSatir(t)) + '</span></li>');
    if (U.karisik) li.push('<li class="veli-usta-k"><span><b>Karışık Usta (toplam):</b> ' + esc(ustaSatir({ gun: U.karisik.gun, n: U.karisik.n, ok: U.karisik.ok, ipucu: U.karisik.ipucu, erken: U.karisik.erken, sec: null })) + '</span></li>');
    return '<div class="card veli-usta"><h2>Usta turları <small>son 4 hafta</small></h2><ul class="veli-usta-list">' + li.join('') + '</ul>' +
      '<p class="note">Usta soruları Zor\'un üstünde; burada ayrı sayılır. ' + USTA_MIN + ' sorudan azsa süre yazılmaz.' + (U.turler.some((t) => t.tac) && tac ? ' Taç: türde Usta turu geçildi.' : '') + '</p></div>';
  }

  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const tarih = (k) => { const p = k.split('-').map(Number); return p[2] + ' ' + AY[p[1] - 1]; };
  const ad = (xs, k) => { xs = xs.slice(0, k); return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ve ' + xs[xs.length - 1]; };
  /* Kartın satırları: [{ k: anahtar, t: metin }]. Metinler düz yazı (HTML değil). */
  function haftaSatir(H) {
    const L = [], pc = (a, b) => Math.round((a / b) * 100);
    L.push({ k: 'gun', t: H.gunler ? 'Son 7 günde ' + H.gunler + ' ayrı günde çalıştı' + (H.dk != null ? ', bir günde ortanca ' + H.dk + ' dakika' : '') + '. Önceki 7 günde ' + H.oncekiGun + ' gün.'
      : 'Son 7 günde hiç çalışmadı' + (H.oncekiGun ? ' (önceki 7 günde ' + H.oncekiGun + ' gün)' : '') + '.' });
    if (H.n) L.push({ k: 'cevap', t: H.n + ' cevap verdi (Sayı Hafızası dahil), %' + pc(H.ok, H.n) + '\'i doğru' + (H.ipucu ? ' (' + H.ipucu + ' soruda ipucu aldı)' : '') +
      (H.onceN >= MIN_TYPE ? '. Önceki 7 günde %' + pc(H.onceOk, H.onceN) + ' (' + H.onceN + ' cevap).' : '.') });
    L.push({ k: 'donus', t: H.donus.n ? 'En az ' + DONUS_GUN + ' gün ara verilen türlere dönünce gelen ' + H.donus.n + ' sorunun ' + H.donus.ok + '\'ini yardımsız çözdü.'
      : 'Bu hafta ' + DONUS_GUN + ' günden uzun ara verilmiş bir türe dönülmedi.' });
    if (H.zor.length) L.push({ k: 'zor', t: 'Zorlandığı tür: ' + H.zor.slice(0, 2).map((t) => t.name + ' (' + t.gun + ' ayrı günde ' + t.n + ' cevabın ' + t.ok + '\'i doğru' +
      (t.bicim ? '; yanlışlar özellikle ' + t.bicim + ' sorularında' : '') + ')').join(', ') + '.' });
    if (H.iyi.length) L.push({ k: 'iyi', t: 'Oturmuş görünen: ' + ad(H.iyi.map((t) => t.name), 4) + (H.iyi.length > 4 ? ' ve ' + (H.iyi.length - 4) + ' tür daha' : '') + ' (en az ' + MIN_TYPE + ' cevap, ' + MIN_GUN + '+ gün, %' + Math.round(GOOD * 100) + '+ doğru).' });
    if (!H.karar.length) L.push({ k: 'erken', t: 'Hiçbir türde son 4 haftada ' + MIN_GUN + ' ayrı günde ' + MIN_TYPE + ' yardımsız cevap birikmedi; tür hakkında karar vermek için erken.' });
    else if (H.erken.length) {
      const e = H.erken[0];
      L.push({ k: 'erken', t: e.name + ' için ' + (e.gun > 1 ? e.gun + ' ayrı günde' : 'tek günde') + ' yalnız ' + e.n + ' cevap var, karar vermek erken' + (H.erken.length > 1 ? ' (' + (H.erken.length - 1) + ' tür daha böyle).' : '.') });
    }
    const d = H.deneme[H.deneme.length - 1];
    L.push({ k: 'deneme', t: d ? (H.deneme.length > 1 ? 'Bu hafta ' + H.deneme.length + ' deneme; sonuncusunda ' : 'Kısa denemede ') + d.n + ' sorudan ' + d.ok + ' doğru, ' + (d.n - d.ok - (d.blank || 0)) + ' yanlış, ' + (d.blank || 0) + ' boş.'
      : 'Bu hafta deneme çözülmedi.' });
    let o;
    const yd = !Bilsem.StoreUtil || Bilsem.StoreUtil.YALNIZ_DENEME !== false, dk = (Bilsem.StoreUtil && Bilsem.StoreUtil.GUN_DK) || 30;   // yalnız deneme (2026-12-22): günün işi deneme
    if (H.zor.length) o = 'Bu hafta bir ' + H.zor[0].name + ' sorusunu birlikte açın; önce kendisi anlatsın, "İlk neye baktın?" diye sorup dinleyin.';
    else if (H.gunler < 2) o = yd ? 'Bu hafta az çalışıldı. Her gün ' + dk + ' dakika deneme hedefini birlikte takip edin.' : 'Bu hafta az çalışıldı. Haftada 4 gün, günde 15-20 dakika Günün Görevi yeterli.';
    else if (H.donus.n >= 4 && H.donus.ok / H.donus.n < 0.6) o = 'Ara verilen türlerde unutma var. Uygulama bu türleri 7 ve 14 gün sonra yeniden getiriyor; ek bir şey gerekmez, haftaya bu satıra yeniden bakın.';
    else if (!H.karar.length) o = 'Karar için örnek birikiyor. ' + (yd ? 'Günlük denemeye' : 'Günün Görevi\'ne') + ' devam etmesi yeterli; haftaya bakın.';
    else o = 'Belirgin bir zorlanma yok. ' + (yd ? 'Günlük denemeyle' : 'Günlük akışla (Günün Görevi, sonra Usta ya da bölüm turu)') + ' devam edin.';
    L.push({ k: 'oneri', t: o });
    return L;
  }
  function haftaHtml(H) {
    const L = haftaSatir(H);
    return '<div class="card hafta-kart"><h2>Bu hafta <small>' + esc(tarih(H.bas) + ' – ' + tarih(H.son)) + '</small></h2><ul class="hafta-list">' +
      L.map((x) => '<li class="hk-' + x.k + '">' + esc(x.t) + '</li>').join('') + '</ul>' +
      '<p class="note">Tür kararı son 4 haftadaki yardımsız cevaplara bakar; bir türde en az ' + MIN_TYPE + ' cevap ve ' + MIN_GUN + ' ayrı gün yoksa hüküm verilmez.</p></div>';
  }

  Bilsem.Analiz = { compute: compute, html: html, hafta: hafta, haftaSatir: haftaSatir, haftaHtml: haftaHtml, usta: usta, ustaSatir: ustaSatir, ustaHtml: ustaHtml, bicimEki: bicimEki, BICIM_AD: BICIM_AD, yeterli: yeterli, gunSay: gunSay, MIN_TYPE: MIN_TYPE, MIN_GUN: MIN_GUN, MIN_ALL: MIN_ALL, BUCKETS: BUCKETS, DONUS_GUN: DONUS_GUN };
  if (typeof module !== 'undefined') module.exports = Bilsem.Analiz;
})(typeof window !== 'undefined' ? window : globalThis);
