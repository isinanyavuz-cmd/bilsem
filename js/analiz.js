/* Analiz: cevap süresi ve doğruluk grafikleri, çocuğun "haritası" (veli panelinden açılır).
   Kaynak: Store.data.cats. Her türde toplamlar (seen, ok, ms) ve son 40 cevabın geçmişi hist = [[kademe, doğru, saniye, ipucu, an(ms)], ...].
   Süreye dayalı grafikler yalnızca geçmişten (hist) çizilir; geçmiş, seviye tespitiyle (PR #15) birlikte tutulmaya başladı,
   o yüzden eski cevapların süresi grafikte yoktur. Az veride sonuçlar "Biraz daha örnek gerekiyor" diye işaretlenir, kesin hüküm verilmez.
   hafta() veli panelinin "Bu hafta" kartının saf hesabıdır (DOM yok), haftaHtml() kartı kurar.
   compute() saf hesaptır (testlerde kullanılır), html() ekranı kurar. Grafik kütüphanesi yok: düz HTML çubuklar ve SVG. */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};

  /* Bir tür hakkında yorum (güçlü / orta / zorlanıyor) için en az MIN_TYPE cevap VE en az MIN_GUN ayrı gün (2026-12-10;
     önce 5 cevap yetiyordu, tek oturumdaki 5 cevap hüküm için azdı). Gün, geçmişteki damgalı cevabın yerel günüdür;
     damgasız cevaplar ve geçmişte olmayan eski cevaplar (seen > hist) topluca tek bir "bilinmeyen gün" sayılır. */
  const MIN_TYPE = 8, MIN_GUN = 2;
  const p2 = (n) => (n < 10 ? '0' : '') + n;
  const gunOf = (t) => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  /* Türün cevaplarının dağıldığı ayrı gün sayısı (d: Store.data.cats[tür]) */
  function gunSay(d) {
    if (!d) return 0;
    const hist = (Array.isArray(d.hist) ? d.hist : []).filter((h) => Array.isArray(h)), g = {};
    let bilinmeyen = (d.seen || 0) > hist.length;
    hist.forEach((h) => { if (Number(h[4]) > 0) g[gunOf(Number(h[4]))] = 1; else bilinmeyen = true; });
    return Object.keys(g).length + (bilinmeyen ? 1 : 0);
  }
  const yeterli = (d) => !!d && (d.seen || 0) >= MIN_TYPE && gunSay(d) >= MIN_GUN;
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
      const gun = gunSay(d), yeter = seen >= MIN_TYPE && gun >= MIN_GUN;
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
    types.filter((t) => t.core && (t.status === 'yok' || t.status === 'az')).forEach((t) => add(t, !t.seen ? 'hiç çalışılmadı; sınavda sık çıkan tür' : t.seen < MIN_TYPE ? 'yalnızca ' + t.seen + ' soru çözüldü' : t.seen + ' sorunun hepsi tek günde; başka bir gün de çözülsün'));
    types.filter((t) => t.status !== 'zayif' && t.speed === 'yavas' && t.yeter).forEach((t) => add(t, 'doğru ama yavaş (' + t.okSec + ' sn); aynı kademede hız çalışması'));

    /* kısa Türkçe özet: yalnızca yeterli verisi olan alanlar için hüküm */
    const lines = [];
    // alan hükmü: en az 20 cevap ve en az iki türde yeterli veri (MIN_TYPE cevap, MIN_GUN gün)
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
    guclu: { t: 'Güçlü', i: '✓' }, orta: { t: 'Gelişiyor', i: '~' }, zayif: { t: 'Zorlanıyor', i: '!' }, az: { t: 'Biraz daha örnek gerekiyor', i: '?' }, yok: { t: 'Çalışılmadı', i: '·' },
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
    const crit = '<p class="note">Hüküm için bir türde en az ' + MIN_TYPE + ' soru ve en az ' + MIN_GUN + ' ayrı gün gerekir. Güçlü: %' + P(GOOD) + ' ve üstü doğru, seviye Orta ya da üstü. Zorlanıyor: %' + P(WEAK) + '\'ın altı. Biraz daha örnek gerekiyor: ' + MIN_TYPE + '\'den az soru ya da hepsi tek günde; bu kutulara göre karar vermeyin. Kalın kenarlı kutular sınavda sık çıkan asıl türler. Her satır, o alandaki bölümlerin sırasıyla dizildi.</p>';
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
        const sec = t.sec == null ? '' : '<i class="an-fill sec' + (low || t.timed < MIN_TYPE ? ' low' : '') + '" style="width:' + Math.max(1, Math.min(100, (t.sec / max) * 100)) + '%"></i>';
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
    if (!A.total) warn = '<div class="an-warn"><b>Henüz cevap yok.</b> Grafikler, alıştırma, Günün Görevi ve deneme sınavında verilen cevaplarla dolar.</div>';
    else if (!A.enough) warn = '<div class="an-warn"><b>Az veri: ' + A.total + ' cevap.</b> Grafikler yön gösterir ama kesin sonuç için en az ' + MIN_ALL + ' cevap ve türlerin çoğunda en az ' + MIN_TYPE + ' cevap ve ' + MIN_GUN + ' ayrı gün gerekir (şu an ' + A.types.filter((t) => t.yeter).length + ' türde). "Biraz daha örnek gerekiyor" işaretli türlere göre karar vermeyin.</div>';
    const tiles = '<div class="tiles"><div class="tile"><b>' + A.total + '</b><span>cevap (toplam)</span></div><div class="tile"><b>' + A.timedN + '</b><span>süresi kayıtlı cevap</span></div>' +
      '<div class="tile"><b>' + A.types.filter((t) => t.yeter).length + ' / ' + A.types.length + '</b><span>yeterli verisi olan tür</span></div>' +
      '<div class="tile"><b>' + (A.overall ? fmt1(A.overall.theta) : '—') + '</b><span>yetenek tahmini θ</span></div></div>';
    return warn + tiles + mapHtml(A, who) + typeChart(A) +
      '<div class="card an-time"><h2>Süre ve doğruluk</h2><div class="an-two">' + bucketChart(A) + scatter(A) + '</div>' +
      '<p class="note">Sınavda soru başına süre sınırlı. Sol üst bölge en iyisidir. Çok kısa sürede verilen yanlışlar acele ya da tahmin; uzun sürüp yanlış biten sorular seviyenin üstünde olabilir. Süreler son 40 cevaptan; eski cevapların süresi kayıtlı değil.</p></div>';
  }

  /* ---------- veli paneli: "Bu hafta" kartı (2026-12-10) ----------
     Saf hesap: data = Store.data ({ cats, days, exams }), bugun = 'YYYY-AA-GG'. En çok altı kısa cümle; veri yetmeyen
     satır bunu söyler, sayı uydurmaz. Kıyas, sıralama, sınav kazanma yüzdesi, zekâ puanı yok.
     Dönen: { satirlar: [{ k, t }], destek: tür kimliği ya da null (3. satır), erken: tür kimliği ya da null (4. satır) }
     k: 'gun' (bu hafta çalışılan gün ve günlük süre ortancası), 'donus' (son 14 günde 7 ya da 14 gün sonra dönen sorular,
     days[gün].gn / gok), 'destek', 'erken', 'deneme' (son deneme), 'eylem' (tek öneri). */
  const DESTEK_ESIK = 0.8, SON_N = 10;
  /* Sayıya iyelik eki ("6'sı", "10'u"): okunuşun son hecesine göre */
  const IYELIK = ['ı', 'i', 'si', 'ü', 'ü', 'i', 'sı', 'si', 'i', 'u'], ONLAR = { 1: 'u', 2: 'si', 3: 'u', 4: 'ı', 5: 'si', 6: 'ı', 7: 'i', 8: 'i', 9: 'ı' };
  const iyelik = (n) => n + '\'' + (n % 10 || !n ? IYELIK[n % 10] : ONLAR[(n / 10) % 10] || 'ü');
  const GUN_AD = ['', 'tek', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi'];
  function sureYazi(sn) { return sn < 60 ? Math.round(sn) + ' saniye' : Math.round(sn / 60) + ' dakika'; }
  function hafta(data, bugun) {
    const U = Bilsem.StoreUtil;
    data = data || {};
    const days = data.days || {}, cats = data.cats || {}, exams = Array.isArray(data.exams) ? data.exams : [];
    bugun = bugun || U.dayKey();
    const ad = (id) => Bilsem.catById(id).name, out = [];
    const bas = U.weekStart(bugun);
    // 1) bu hafta çalışılan günler ve günlük süre ortancası
    const gunler = [];
    for (let k = bas; k <= bugun; k = U.addDays(k, 1)) if (days[k] && days[k].n > 0) gunler.push(k);
    const sureler = gunler.map((k) => Number(days[k].sure) || 0).filter((x) => x > 0), ort = median(sureler);
    let t1;
    if (!gunler.length) t1 = 'Bu hafta henüz çalışılmadı.';
    else {
      const kac = gunler.length === 1 ? 'Bu hafta bir gün çalıştı' : 'Bu hafta ' + gunler.length + ' ayrı gün çalıştı';
      t1 = kac + (ort == null ? '; süre için yetecek örnek yok.' : gunler.length === 1 ? ', o gün ' + sureYazi(ort) + '.' : ', günlük sürenin ortancası ' + sureYazi(ort) + '.');
    }
    out.push({ k: 'gun', t: t1 });
    // 2) doğru yapılan türe 7 ya da 14 gün sonra dönüş (Store.gecikmeCevap sayaçları)
    let gn = 0, gok = 0;
    for (let i = 0; i < 14; i++) { const d = days[U.addDays(bugun, -i)]; if (d) { gn += Number(d.gn) || 0; gok += Number(d.gok) || 0; } }
    const hic = !Object.keys(days).some((k) => (Number(days[k] && days[k].gn) || 0) > 0);
    out.push({ k: 'donus', t: gn ? 'Son 14 günde 7 ya da 14 gün sonra dönen ' + gn + ' sorunun ' + gok + ' tanesi yardımsız doğru çözüldü.'
      : hic ? 'Henüz 7 gün sonra dönen soru olmadı.' : 'Son 14 günde 7 ya da 14 gün sonra dönen soru olmadı.' });
    // 3) en çok destek isteyen tür: hüküm şartını sağlayanlar arasında son 10 cevapta doğruluğu en düşük (%80 altı)
    const sart = Bilsem.CATS.filter((c) => yeterli(cats[c.id]) && (cats[c.id].recent || []).length);
    const son = (id) => { const r = cats[id].recent.slice(-SON_N); return { n: r.length, ok: r.filter(Boolean).length }; };
    const dest = sart.map((c) => Object.assign({ id: c.id }, son(c.id))).filter((x) => x.ok / x.n < DESTEK_ESIK)
      .sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n)[0] || null;
    if (dest) {
      const sn = median((Array.isArray(cats[dest.id].hist) ? cats[dest.id].hist : []).slice(-SON_N).filter((h) => Array.isArray(h) && h[2] > 0).map((h) => h[2]));
      out.push({ k: 'destek', t: 'En çok destek isteyen tür ' + ad(dest.id) + ': son ' + dest.n + ' cevabın ' + iyelik(dest.ok) + ' doğru' + (sn == null ? '' : ', ortanca ' + Math.round(sn) + ' sn') + '.' });
    } else out.push({ k: 'destek', t: sart.length ? 'Şartı sağlayan türlerde belirgin zorlanma yok.' : 'Hangi türün desteğe ihtiyacı olduğunu söylemek için yetecek örnek yok.' });
    // 4) karar vermek için erken: bu hafta cevabı olan ama şartı sağlamayan tür (bu haftaki yanlışı en çok olan)
    const erken = Bilsem.CATS.map((c) => {
      const d = cats[c.id];
      if (!d || yeterli(d)) return null;
      const bu = (Array.isArray(d.hist) ? d.hist : []).filter((h) => Array.isArray(h) && Number(h[4]) > 0 && gunOf(Number(h[4])) >= bas && gunOf(Number(h[4])) <= bugun);
      return bu.length ? { id: c.id, n: bu.length, yanlis: bu.filter((h) => !h[1]).length, seen: d.seen || 0, gun: gunSay(d) } : null;
    }).filter(Boolean).sort((a, b) => b.yanlis - a.yanlis || b.n - a.n)[0] || null;
    if (erken) {
      out.push({ k: 'erken', t: erken.seen < MIN_TYPE
        ? ad(erken.id) + ': ' + (GUN_AD[erken.gun] || erken.gun) + ' günde yalnız ' + erken.seen + ' cevap var, karar vermek erken.'
        : ad(erken.id) + ': ' + erken.seen + ' cevabın hepsi tek günde, karar vermek erken.' });
    }
    // 5) son deneme
    const sd = exams.slice().sort((a, b) => (a.at || 0) - (b.at || 0) || String(a.date).localeCompare(String(b.date))).pop();
    if (sd) {
      const tarih = typeof sd.date === 'string' ? sd.date.split('-').reverse().join('.') : '', n = Number(sd.n) || 0, ok = Number(sd.ok) || 0;
      const bos = typeof sd.blank === 'number' && n ? sd.blank : null;
      out.push({ k: 'deneme', t: 'Son deneme' + (tarih ? ' ' + tarih + ' tarihinde' : '') + ' çözüldü: ' + (n ? n + ' sorudan ' : '') + ok + ' doğru' +
        (bos == null ? '' : ', ' + Math.max(0, n - ok - bos) + ' yanlış, ' + bos + ' boş') + '.' });
    }
    // 6) tek eylem
    out.push({ k: 'eylem', t: dest ? 'Bu hafta bir ' + ad(dest.id) + ' sorusunu birlikte açıp \'İlk neye baktın?\' diye dinleyin.'
      : erken ? ad(erken.id) + ' için birkaç tur daha yeterli.' : 'Bu hafta ek bir şey gerekmiyor.' });
    return { satirlar: out, destek: dest ? dest.id : null, erken: erken ? erken.id : null };
  }
  function haftaHtml(H) {
    return '<div class="card veli-hafta"><h2>Bu hafta</h2><ul class="kullanim-list hafta-list">' +
      H.satirlar.map((s) => '<li class="hafta-' + s.k + '">' + esc(s.t) + '</li>').join('') + '</ul></div>';
  }

  Bilsem.Analiz = { compute: compute, html: html, hafta: hafta, haftaHtml: haftaHtml, gunSay: gunSay, yeterli: yeterli, MIN_TYPE: MIN_TYPE, MIN_GUN: MIN_GUN, MIN_ALL: MIN_ALL, BUCKETS: BUCKETS };
  if (typeof module !== 'undefined') module.exports = Bilsem.Analiz;
})(typeof window !== 'undefined' ? window : globalThis);
