/* İkinci aşama (bireysel değerlendirme) hazırlığı: etkinlik listesi ve soru üreteçleri.
 *
 * Birinci aşamanın türlerinden (B.CATS, B.GEN) ayrıdır: bölüm sırasına, denemeye, Günün Görevi'ne ve Usta'ya girmez.
 * Etkinlikler B.IKI'de, üreteçler B.GEN2'de; kayıt Store.data.iki altında tutulur (js/store.js).
 * Sorular çıkmış sınav sorusu değildir: MEB değerlendirme içeriğini yayımlamaz. Etkinlikler, bireysel zekâ ölçeklerinin
 * ortak yetenek alanlarına (dinlediğini akılda tutma, sözel akıl yürütme, kelime ve genel bilgi, çağrışım belleği, planlama,
 * işlem hızı) göre seçildi. Kaynak ve gerekçe: docs/ikinci-asama.md.
 *
 * Dinleme: q.dinle = { baslik, metin: [okunacak parçalar], ara: parçalar arası ms, yazi: ses yoksa gösterilecek metin }.
 * Uygulama metni sesli okur (js/app.js); soru ve şıklar dinleme bitince görünür.
 * Sayı yazma: q.seritN verilirse cevap rakam şeridiyle yazılır (B.seritMi).
 */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q, V = B.IkiVeri;
  const GEN2 = B.GEN2 = {};

  B.IKI = [
    { id: 'i_sayi', grup: 'dinle', name: 'Sesli Sayılar', desc: 'Dinle, aklında tut, yaz', tip: 'Sayıları içinden tekrar et. Uzun diziyi ikişer ikişer öbekle: "47 - 29". Tersten istenirse önce hepsini aklında tut, sonra sondan başla.' },
    { id: 'i_hikaye', grup: 'dinle', name: 'Dinle, Hatırla', desc: 'Kısa hikâyeyi dinle, soruyu cevapla', tip: 'Dinlerken gözünün önünde canlandır: kim, nerede, ne yaptı, kaç tane? Sayıları ve renkleri özellikle aklında tut.' },
    { id: 'i_yonerge', grup: 'dinle', name: 'Söyleneni Yap', desc: 'Yönergeyi dinle, doğru sırayı bul', tip: 'Cümleyi sonuna kadar dinle. "Önce", "sonra", "-den önce" sözleri sırayı değiştirir; sırayı içinden tekrar et.' },
    { id: 'i_benzer', grup: 'soz', name: 'Ortak Yön', desc: 'Nasıl benzerler? Hangisi farklı?', tip: 'İki şeyin en önemli ortak yanını ara: ikisi de ne? Rengi ya da büyüklüğü değil, ne oldukları.' },
    { id: 'i_kelime', grup: 'soz', name: 'Kelime Bilgisi', desc: 'Eş anlam, zıt anlam, ne demek?', tip: 'Kelimeyi bir cümlenin içinde düşün. Zıt anlamda tam tersini, eş anlamda yerine koyabileceğin kelimeyi ara.' },
    { id: 'i_bilgi', grup: 'soz', name: 'Genel Bilgi', desc: 'Doğa, zaman, günlük yaşam', tip: 'Bildiğin bir şeye benzet. Günleri ve ayları sayarken parmaklarını kullanabilirsin.' },
    { id: 'i_sira', grup: 'soz', name: 'Olay Sırası', desc: 'Önce ne olur, sonra ne olur?', tip: 'Olayı baştan sona kafanda oynat. Bir şey olmadan öbürü olamıyorsa o daha öncedir.' },
    { id: 'i_cift', grup: 'gor', name: 'Çiftleri Hatırla', desc: 'Hangi resim hangi sayıyla?', tip: 'Her resmi sayısıyla birlikte içinden söyle: "inek üç, tavuk yedi". Sonra gözünü kapatıp tekrar et.' },
    { id: 'i_labirent', grup: 'gor', name: 'Labirent', desc: 'Hangi kapıya çıkılır?', tip: 'Parmağını kaldırmadan önce gözünle yolu izle. Kapıdan geriye doğru gitmek çoğu zaman daha kolaydır.' },
    { id: 'i_hiz', grup: 'hiz', name: 'Hızlı Eşleme', desc: '60 saniyede kaç tane?', tip: 'Üstteki tabloya bak, simgenin sayısına dokun. Önce doğru, sonra hızlı: yanlışlar puanı düşürür.', oyun: true },
  ];
  B.ikiById = function (id) { return B.IKI.find((c) => c.id === id) || null; };
  /* Birinci ya da ikinci aşama türü */
  B.turById = function (id) { return B.catById(id) || B.ikiById(id); };
  B.IKI_GRUP = [
    { id: 'dinle', ad: 'Dinle ve aklında tut' },
    { id: 'soz', ad: 'Sözle düşün' },
    { id: 'gor', ad: 'Gör ve planla' },
    { id: 'hiz', ad: 'Hızlı ve dikkatli' },
  ];
  B.IKI_SURE = 60;   // Hızlı Eşleme süresi (saniye)
  B.IKI_SIMGE = 6;   // Hızlı Eşleme'de simge sayısı

  const bas = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const cumle = (t) => ({ html: '<span class="opt-text opt-cumle">' + t + '</span>', key: 't' + t });
  const kisa = (t) => ({ html: '<span class="opt-text opt-soz">' + t + '</span>', key: 't' + t });
  const haric = (arr, x) => arr.filter((v) => v !== x);

  /* ---------- Sesli Sayılar ---------- */
  const RAKAM = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  /* n farklı rakam (1-9): ardışık sayma (3-4-5, 7-6-5) olmaz; ayrik: dizi zaten küçükten büyüğe gelmez */
  function rakamlar(rng, n, ayrik) {
    for (let t = 0; t < 200; t++) {
      const d = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], n);   // bir dizide aynı rakam iki kez geçmez
      let iyi = true;
      for (let i = 1; i < n && iyi; i++) {
        if (d[i] === d[i - 1]) iyi = false;
        if (i > 1 && d[i] - d[i - 1] === d[i - 1] - d[i - 2] && Math.abs(d[i] - d[i - 1]) === 1) iyi = false;
      }
      if (ayrik && d.every((v, i) => i === 0 || v > d[i - 1])) iyi = false;   // zaten sıralı gelmesin
      if (iyi) return d;
    }
    throw new Error('rakam dizisi kurulamadı');
  }
  const SAYI_MOD = {
    duz: { soru: 'Duyduğun sayıları aynı sırayla yaz.', once: 'Sayıları dinle. Sonra aynı sırayla yazacaksın.', cevap: (d) => d.slice(), ad: 'Aynı sırayla' },
    ters: { soru: 'Duyduğun sayıları sondan başa doğru yaz.', once: 'Sayıları dinle. Sonra sondan başa doğru yazacaksın.', cevap: (d) => d.slice().reverse(), ad: 'Sondan başa' },
    sirali: { soru: 'Duyduğun sayıları küçükten büyüğe doğru yaz.', once: 'Sayıları dinle. Sonra küçükten büyüğe doğru yazacaksın.', cevap: (d) => d.slice().sort((a, b) => a - b), ad: 'Küçükten büyüğe' },
  };
  GEN2.i_sayi = function (rng, level) {
    const mod = level <= 1 ? 'duz' : level === 2 ? rng.pick(['duz', 'ters']) : rng.pick(['duz', 'ters', 'sirali']);
    const n = mod === 'duz' ? [0, rng.pick([3, 4]), 5, 6][level] : mod === 'ters' ? [0, 3, 3, rng.pick([4, 5])][level] : rng.pick([4, 5]);
    const d = rakamlar(rng, n, mod === 'sirali'), M = SAYI_MOD[mod], c = M.cevap(d);
    const sayi = (a) => Number(a.join('')), opt = (a) => ({ html: '<span class="opt-num opt-num-sm">' + a.join('') + '</span>', key: 'n' + a.join(''), value: sayi(a) });
    // şıklar ekranda görünmez (cevap rakam şeridiyle yazılır); yine de soru doğrulanabilsin diye üç yakın yanlış durur
    const yan = [];
    for (let i = 0; i + 1 < n; i++) { const a = c.slice(); const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; yan.push(a); }
    for (let i = 0; i < n; i++) { const a = c.slice(); a[i] = a[i] % 9 + 1; yan.push(a); }
    yan.push(d.slice(), d.slice().reverse());
    const q = {
      prompt: M.soru, stem: '', seritN: n, key: mod + ':' + d.join(''), sim: mod + n,
      dinle: { baslik: M.once, metin: d.map((v) => RAKAM[v]), ara: 520, yazi: d.join(' – '), not: 'Veli okuyacaksa: saniyede bir sayı, düz bir sesle.' },
      explain: 'Okunan sayılar: ' + d.join(' – ') + '. ' + (mod === 'duz' ? '' : M.ad + ': ' + c.join(' – ') + '.'),
      meta: { mode: mod, n: n, d: d },
    };
    return Q.finish(rng, q, opt(c), rng.shuffle(yan).map(opt));
  };

  /* ---------- Dinle, Hatırla (hikâye) ---------- */
  const AD = ['Elif', 'Can', 'Zeynep', 'Mert', 'Defne', 'Kerem', 'Ada', 'Emir', 'Selin', 'Baran', 'Nehir', 'Toprak'];
  const KISI = [['annesiyle', 'Annesiyle'], ['babasıyla', 'Babasıyla'], ['dedesiyle', 'Dedesiyle'], ['ninesiyle', 'Ninesiyle'], ['ablasıyla', 'Ablasıyla'], ['teyzesiyle', 'Teyzesiyle'], ['amcasıyla', 'Amcasıyla']];
  const GUN = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];
  const YER = [['parka', 'parkta'], ['ormana', 'ormanda'], ['çarşıya', 'çarşıda'], ['köye', 'köyde'], ['müzeye', 'müzede'], ['kütüphaneye', 'kütüphanede'], ['deniz kıyısına', 'deniz kıyısında'], ['hayvanat bahçesine', 'hayvanat bahçesinde']];
  const RENK = ['kırmızı', 'mavi', 'sarı', 'yeşil', 'mor', 'turuncu'];
  const SAY = [null, 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki', 'on üç', 'on dört'];
  const HAYVAN = ['kedi', 'köpek', 'sincap', 'kaplumbağa', 'kirpi', 'serçe', 'tavşan', 'kurbağa'];
  const NESNE = [['balon', 'Balonlardan'], ['elma', 'Elmalardan'], ['kurabiye', 'Kurabiyelerden'], ['bilye', 'Bilyelerden'], ['çıkartma', 'Çıkartmalardan'], ['ceviz', 'Cevizlerden']];
  const TOPLA = ['ceviz', 'çilek', 'elma', 'fındık', 'mantar', 'kozalak'];
  const NEDEN_EV = [['yağmur başladı', 'Yağmur başladığı için'], ['hava karardı', 'Hava karardığı için'], ['çok acıktılar', 'Çok acıktıkları için'], ['anneleri seslendi', 'Anneleri seslendiği için']];
  const SABAH = [['yüzünü yıkadı', 'Yüzünü yıkadı'], ['dişlerini fırçaladı', 'Dişlerini fırçaladı'], ['yatağını topladı', 'Yatağını topladı'], ['kahvaltı etti', 'Kahvaltı etti'], ['çantasını hazırladı', 'Çantasını hazırladı']];
  const BULUNAN = ['eldiven', 'şapka', 'anahtar', 'kalem', 'top', 'atkı', 'şemsiye'];
  const KIME = [['öğretmenine', 'Öğretmenine'], ['annesine', 'Annesine'], ['arkadaşına', 'Arkadaşına'], ['komşusuna', 'Komşusuna'], ['okulun bekçisine', 'Okulun bekçisine']];
  const PET_AD = ['Pamuk', 'Boncuk', 'Fındık', 'Zeytin', 'Duman', 'Karamel', 'Minnoş'];
  const PET = ['kedi', 'köpek', 'tavşan', 'papağan', 'kaplumbağa'];
  const SEVER = [['peyniri', 'Peyniri'], ['havucu', 'Havucu'], ['balığı', 'Balığı'], ['sütü', 'Sütü'], ['elmayı', 'Elmayı'], ['yoğurdu', 'Yoğurdu']];
  const SAKLI = [['bahçede', 'Bahçede'], ['çatıda', 'Çatıda'], ['ağacın altında', 'Ağacın altında'], ['mutfakta', 'Mutfakta'], ['balkonda', 'Balkonda'], ['garajda', 'Garajda']];
  const BULAN = [['bir çocuk', 'Bir çocuk'], ['postacı', 'Postacı'], ['komşu teyze', 'Komşu teyze'], ['bahçıvan', 'Bahçıvan'], ['fırıncı', 'Fırıncı']];

  /* Her kalıp: { c: cümleler, s: [{ id, s: soru, d: doğru, y: yanlışlar, zor: çıkarım sorusu mu }] }. Kademe cümle sayısını belirler. */
  const sayiY = (rng, v, lo, hi) => rng.shuffle(haric([v - 2, v - 1, v + 1, v + 2, v + 3].filter((x) => x >= lo && x <= hi), v)).map((x) => bas(SAY[x]));
  const HIKAYE = {
    gezi(rng, lv) {
      const ad = rng.pick(AD), ki = rng.pick(KISI), gun = rng.pick(GUN), yer = rng.pick(YER), renk = rng.pick(RENK), n = rng.int(3, 6), ne = rng.pick(NESNE), hy = rng.pick(HAYVAN), k = rng.int(1, 2);
      const c = [ad + ' ' + gun + ' günü ' + ki[0] + ' ' + yer[0] + ' gitti.', 'Yanına ' + SAY[n] + ' ' + renk + ' ' + ne[0] + ' aldı.'];
      const s = [
        { id: 'yer', s: ad + ' nereye gitti?', d: bas(yer[0]), y: rng.shuffle(haric(YER, yer)).map((x) => bas(x[0])) },
        { id: 'kisi', s: ad + ' kiminle gitti?', d: ki[1], y: rng.shuffle(haric(KISI, ki)).map((x) => x[1]) },
        { id: 'kac', s: ad + ' yanına kaç ' + ne[0] + ' aldı?', d: bas(SAY[n]), y: sayiY(rng, n, 1, 9) },
        { id: 'renk', s: ad + ' yanına ne renk ' + ne[0] + ' aldı?', d: bas(renk), y: rng.shuffle(haric(RENK, renk)).map(bas) },
      ];
      if (lv >= 2) {
        c.push(bas(yer[1]) + ' bir ' + hy + ' gördü.');
        s.push({ id: 'gun', s: ad + ' hangi gün gitti?', d: bas(gun), y: rng.shuffle(haric(GUN, gun)).map(bas) });
        s.push({ id: 'hayvan', s: ad + ' orada hangi hayvanı gördü?', d: bas(hy), y: rng.shuffle(haric(HAYVAN, hy)).map(bas) });
      }
      if (lv >= 3) {
        c.push(ne[1] + ' ' + SAY[k] + ' tanesini arkadaşına verdi.');
        s.push({ id: 'kalan', zor: true, s: 'Geriye kaç ' + ne[0] + ' kaldı?', d: bas(SAY[n - k]), y: [bas(SAY[n]), bas(SAY[k])].concat(sayiY(rng, n - k, 1, 9)), acik: SAY[n] + ' taneden ' + SAY[k] + ' tanesini verdi: ' + n + ' − ' + k + ' = ' + (n - k) + '.' });
      }
      return { c: c, s: s };
    },
    topla(rng, lv) {
      const iki = rng.sample(AD, 3), a = iki[0], b = iki[1], ne = rng.pick(TOPLA), x = rng.int(3, 7), nd = rng.pick(NEDEN_EV);
      let y = rng.int(3, 7);
      if (y === x) y = x === 7 ? 5 : x + 1;
      const c = [a + ' ile ' + b + ' bahçede ' + ne + ' topladı.', a + ' ' + SAY[x] + ' tane, ' + b + ' ' + SAY[y] + ' tane topladı.'];
      const s = [
        { id: 'ne', s: 'Çocuklar ne topladı?', d: bas(ne), y: rng.shuffle(haric(TOPLA, ne)).map(bas) },
        { id: 'akac', s: a + ' kaç tane topladı?', d: bas(SAY[x]), y: [bas(SAY[y])].concat(sayiY(rng, x, 1, 9)) },
      ];
      if (lv >= 2) {
        c.push('Sonra ' + nd[0] + ', eve koştular.');
        s.push({ id: 'neden', s: 'Çocuklar neden eve koştu?', d: nd[1], y: rng.shuffle(haric(NEDEN_EV, nd)).map((v) => v[1]), uzun: true });
        s.push({ id: 'bkac', s: b + ' kaç tane topladı?', d: bas(SAY[y]), y: [bas(SAY[x])].concat(sayiY(rng, y, 1, 9)) });
      }
      if (lv >= 3) {
        const cok = x > y ? a : b;
        s.push({ id: 'cok', zor: true, s: 'Kim daha çok topladı?', d: cok, y: [x > y ? b : a, iki[2], 'İkisi eşit topladı'], acik: a + ' ' + x + ', ' + b + ' ' + y + ' tane topladı; ' + Math.max(x, y) + ' daha çok.' });
        s.push({ id: 'toplam', zor: true, s: 'İkisi birlikte kaç tane topladı?', d: bas(SAY[x + y]), y: [bas(SAY[x]), bas(SAY[y])].concat(sayiY(rng, x + y, 2, 14)), acik: x + ' + ' + y + ' = ' + (x + y) + '.' });
      }
      return { c: c, s: s };
    },
    sabah(rng, lv) {
      const ad = rng.pick(AD), is = rng.sample(SABAH, 2), renk = rng.pick(RENK), bu = rng.pick(BULUNAN), kime = rng.pick(KIME);
      const c = [ad + ' sabah kalkınca önce ' + is[0][0] + ', sonra ' + is[1][0] + '.', 'Okula giderken yolda ' + renk + ' bir ' + bu + ' buldu.'];
      const s = [
        { id: 'ne', s: ad + ' yolda ne buldu?', d: bas(bu), y: rng.shuffle(haric(BULUNAN, bu)).map(bas) },
        { id: 'renk', s: 'Yolda bulunan şey ne renkti?', d: bas(renk), y: rng.shuffle(haric(RENK, renk)).map(bas) },
      ];
      if (lv >= 2) {
        c.push('Onu ' + kime[0] + ' verdi.');
        s.push({ id: 'kime', s: ad + ' bulduğu şeyi kime verdi?', d: kime[1], y: rng.shuffle(haric(KIME, kime)).map((v) => v[1]) });
        s.push({ id: 'once', s: ad + ' sabah kalkınca ilk ne yaptı?', d: is[0][1], y: [is[1][1]].concat(rng.shuffle(SABAH.filter((v) => is.indexOf(v) < 0)).map((v) => v[1])), uzun: true });
      }
      if (lv >= 3) s.push({ id: 'sonra', zor: true, s: ad + ' okula gitmek için evden çıkmadan hemen önce ne yaptı?', d: is[1][1], y: [is[0][1]].concat(rng.shuffle(SABAH.filter((v) => is.indexOf(v) < 0)).map((v) => v[1])), uzun: true, acik: 'Önce ' + is[0][0] + ', sonra ' + is[1][0] + '; evden çıkmadan önceki son iş ikincisi.' });
      return { c: c, s: s };
    },
    hayvan(rng, lv) {
      const pa = rng.pick(PET_AD), pt = rng.pick(PET), sv = rng.pick(SEVER), sk = rng.pick(SAKLI), bl = rng.pick(BULAN), gun = rng.int(2, 4);
      const c = [pa + ' adında bir ' + pt + ' vardı.', 'En çok ' + sv[0] + ' severdi.'];
      const s = [
        { id: 'ad', s: 'Hikâyedeki hayvanın adı neydi?', d: pa, y: rng.shuffle(haric(PET_AD, pa)) },
        { id: 'tur', s: pa + ' hangi hayvandı?', d: bas(pt), y: rng.shuffle(haric(PET, pt)).map(bas) },
        { id: 'sever', s: pa + ' en çok neyi severdi?', d: sv[1], y: rng.shuffle(haric(SEVER, sv)).map((v) => v[1]) },
      ];
      if (lv >= 2) {
        c.push('Bir gün ' + sk[0] + ' saklandı ve kimse onu bulamadı.');
        c.push(bas(SAY[gun]) + ' gün sonra ' + bl[0] + ' onu buldu.');
        s.push({ id: 'nerede', s: pa + ' nerede saklandı?', d: sk[1], y: rng.shuffle(haric(SAKLI, sk)).map((v) => v[1]) });
        s.push({ id: 'kim', s: 'Saklanan hayvanı kim buldu?', d: bl[1], y: rng.shuffle(haric(BULAN, bl)).map((v) => v[1]) });
      }
      if (lv >= 3) s.push({ id: 'gun', zor: true, s: 'Hayvan kaç gün sonra bulundu?', d: bas(SAY[gun]), y: sayiY(rng, gun, 1, 7) });
      return { c: c, s: s };
    },
  };
  GEN2.i_hikaye = function (rng, level) {
    const tur = rng.pick(Object.keys(HIKAYE)), h = HIKAYE[tur](rng, level);
    const zor = h.s.filter((x) => x.zor), aday = level >= 3 && zor.length && rng.chance(0.7) ? zor : level >= 2 ? h.s.slice(2) : h.s;
    const so = rng.pick(aday.length ? aday : h.s);
    const ilgili = so.acik || ('Hikâyede şöyle geçiyordu: “' + h.c.join(' ') + '”');
    const q = {
      prompt: so.s, stem: '', key: tur + ':' + so.id + ':' + h.c.join(' '), sim: tur + ':' + so.id,
      dinle: { baslik: 'Hikâyeyi dinle. Sonra bir soru soracağım.', metin: h.c, ara: 380, yazi: h.c.join(' '), not: 'Veli okuyacaksa: bir kez, acele etmeden.' },
      explain: ilgili + (so.acik ? ' Hikâye: “' + h.c.join(' ') + '”' : ''),
      meta: { mode: tur, soru: so.id, cumle: h.c.length },
    };
    if (so.uzun) q.layout = 'wide';
    return Q.finish(rng, q, (so.uzun ? cumle : kisa)(so.d), so.y.map(so.uzun ? cumle : kisa));
  };

  /* ---------- Söyleneni Yap (yönerge) ---------- */
  const YS = [{ k: 'circle', e: 'daireye' }, { k: 'square', e: 'kareye' }, { k: 'triangle', e: 'üçgene' }];
  const YR = ['red', 'blue', 'yellow', 'green'];
  const nesneAd = (o) => S.COLORS[o.c].name + ' ' + o.s.e;
  function siraSvg(list) {
    const w = list.length * 100 + (list.length - 1) * 34;
    let inner = '';
    list.forEach((o, i) => {
      const x = i * 134;
      inner += S.figAt({ shape: o.s.k, color: o.c }, x + 8, 8, 84);
      if (i < list.length - 1) inner += S.arrow(x + 104, 50, x + 130, 50, { w: 4 });
    });
    return { html: S.svg(w, 100, inner, { cls: 'opt-svg opt-sira opt-sira-' + list.length }), key: list.map((o) => o.c[0] + o.s.k[0]).join('|') };
  }
  GEN2.i_yonerge = function (rng, level) {
    const n = level <= 1 ? 2 : 3;
    // nesneler: renkleri de şekilleri de birbirinden farklı (karışınca hangi özelliğin kaydığı belli olsun)
    const sek = rng.sample(YS, n), renk = rng.sample(YR, n), o = sek.map((s, i) => ({ s: s, c: renk[i] }));
    let metin, bicim;
    if (level <= 1) { bicim = 'duz'; metin = 'Önce ' + nesneAd(o[0]) + ', sonra ' + nesneAd(o[1]) + ' dokun.'; }
    else if (level === 2) { bicim = 'uc'; metin = 'Önce ' + nesneAd(o[0]) + ', sonra ' + nesneAd(o[1]) + ', en son ' + nesneAd(o[2]) + ' dokun.'; }
    else if (rng.chance(0.5)) { bicim = 'once'; metin = bas(nesneAd(o[1])) + ' dokunmadan önce ' + nesneAd(o[0]) + ', en son ' + nesneAd(o[2]) + ' dokun.'; }
    else { bicim = 'sonra'; metin = bas(nesneAd(o[0])) + ' dokunduktan sonra ' + nesneAd(o[1]) + ', en son ' + nesneAd(o[2]) + ' dokun.'; }
    const yan = [];
    // sıra hataları
    if (n === 2) yan.push([o[1], o[0]]);
    else [[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [2, 0, 1]].forEach((p) => yan.push(p.map((i) => o[i])));
    // özellik hataları: iki nesnenin rengi yer değiştirmiş, ya da bir nesnenin rengi/şekli başka
    const degis = (i, j) => o.map((v, t) => (t === i ? { s: v.s, c: o[j].c } : t === j ? { s: v.s, c: o[i].c } : v));
    yan.push(degis(0, 1));
    if (n === 3) yan.push(degis(1, 2), degis(0, 2));
    const bosR = haric(YR, null).filter((c) => renk.indexOf(c) < 0), bosS = YS.filter((s) => sek.indexOf(s) < 0);
    if (bosR.length) yan.push(o.map((v, t) => (t === 0 ? { s: v.s, c: bosR[0] } : v)));
    if (bosS.length) yan.push(o.map((v, t) => (t === n - 1 ? { s: bosS[0], c: v.c } : v)));
    const q = {
      prompt: 'Hangi sıra söylenene uyuyor?', stem: '', layout: 'wide', key: bicim + ':' + o.map((v) => v.c + v.s.k).join('>'), sim: bicim,
      dinle: { baslik: 'Söyleneni dinle. Sonra doğru sırayı seçeceksin.', metin: [metin], ara: 300, yazi: metin, not: 'Veli okuyacaksa: bir kez, düz bir sesle.' },
      explain: 'Söylenen: “' + metin + '” Sıra: ' + o.map((v) => S.COLORS[v.c].name + ' ' + S.SHAPES[v.s.k].name).join(', ') + '.',
      meta: { mode: bicim, n: n },
    };
    // sıra hatası ve özellik hatası birlikte bulunsun: yalnız sıraya ya da yalnız renge bakan çocuk ayrışsın
    return Q.finish(rng, q, siraSvg(o), rng.shuffle(yan.slice(0, n === 2 ? 1 : 5)).slice(0, n === 2 ? 1 : 2).concat(rng.shuffle(yan.slice(n === 2 ? 1 : 5))).map(siraSvg));
  };

  /* ---------- Ortak Yön (sözel benzerlik, farklı olan, benzetme) ---------- */
  const kumeOf = (id) => V.KUME.find((k) => k.id === id);
  GEN2.i_benzer = function (rng, level) {
    const tur = level <= 1 ? rng.pick(['farkli', 'ortak']) : level === 2 ? rng.pick(['ortak', 'farkliYakin', 'benzetme']) : rng.pick(['farkliYakin', 'benzetme', 'benzetme']);
    const q = { stem: '', meta: { mode: tur } };
    if (tur === 'farkli' || tur === 'farkliYakin') {
      const a = rng.pick(V.KUME.filter((k) => k.uyeler.length >= 4));
      const aday = V.KUME.filter((k) => k !== a && (tur === 'farkliYakin' ? k.ust === a.ust : k.ust !== a.ust));
      if (!aday.length) throw new Error('yakın küme yok');
      const b = rng.pick(aday), uc = rng.sample(a.uyeler, 3), tek = rng.pick(b.uyeler);
      q.prompt = 'Hangisi ötekilerden farklı?';
      q.key = tur + ':' + uc.slice().sort().join() + ':' + tek; q.sim = tur + ':' + a.id;
      q.explain = bas(tek) + ' bir ' + b.ad + '; ötekilerin üçü de ' + a.ad + '.';
      return Q.finish(rng, q, kisa(bas(tek)), uc.map((w) => kisa(bas(w))));
    }
    if (tur === 'ortak') {
      const a = rng.pick(V.KUME), iki = rng.sample(a.uyeler, 2);
      const yakin = rng.shuffle(V.KUME.filter((k) => k !== a && k.ust === a.ust)), uzak = rng.shuffle(V.KUME.filter((k) => k.ust !== a.ust));
      const yan = yakin.slice(0, 2).concat(uzak).slice(0, 5);
      const soz = (k) => cumle('İkisi de ' + k.ad);
      q.prompt = bas(iki[0]) + ' ile ' + iki[1] + ' nasıl benzer?';
      q.layout = 'wide';
      q.key = 'ortak:' + iki.slice().sort().join(); q.sim = 'ortak:' + a.id;
      q.explain = bas(iki[0]) + ' da ' + iki[1] + ' da birer ' + a.ad + '. En iyi cevap, ikisinin ne olduğunu söyleyen cevaptır.';
      return Q.finish(rng, q, soz(a), yan.map(soz));
    }
    // benzetme: A için B neyse, C için ?
    const r = rng.pick(V.ILISKI), cf = rng.sample(r.cift, Math.min(4, r.cift.length)), ornek = cf[0], soru = cf[1];
    // çeldiriciler: aynı ilişkinin başka cevapları + sorudaki kelimenin başka ilişkideki eşi (çağrışım tuzağı)
    const tuzak = [];
    V.ILISKI.forEach((x) => { if (x !== r) x.cift.forEach((c) => { if (c[0] === soru[0] && c[1] !== soru[1]) tuzak.push(c[1]); }); });
    const yan = tuzak.slice(0, 1).concat(cf.slice(2).map((c) => c[1]), [ornek[1]], rng.shuffle(r.cift.filter((c) => cf.indexOf(c) < 0)).map((c) => c[1]));
    q.prompt = bas(ornek[0]) + ' için ' + ornek[1] + ' neyse, ' + soru[0] + ' için de hangisi odur?';
    q.key = 'benzetme:' + r.id + ':' + ornek[0] + ':' + soru[0]; q.sim = 'benzetme:' + r.id;
    q.meta.iliski = r.id;
    q.explain = bas(ornek[1]) + ', ' + ornek[0] + ' için "' + r.soz + '" olur. Aynı bağ: ' + soru[0] + ' → ' + soru[1] + '.';
    return Q.finish(rng, q, kisa(bas(soru[1])), yan.filter((w) => w !== soru[1]).map((w) => kisa(bas(w))));
  };

  /* ---------- Kelime Bilgisi ---------- */
  GEN2.i_kelime = function (rng, level) {
    const tur = level <= 1 ? 'zit' : level === 2 ? rng.pick(['es', 'tanimdan']) : rng.pick(['es', 'tanima', 'tanimdan']);
    const q = { stem: '', meta: { mode: tur } };
    if (tur === 'zit' || tur === 'es') {
      const L = tur === 'zit' ? V.ZIT : V.ES, c = rng.pick(L), yon = rng.chance(0.5) ? 0 : 1, soz = c[yon], dogru = c[1 - yon];
      // çeldiriciler: öbür çiftlerden; eş anlamda kelimenin zıttı da tuzak olarak girer
      const tuzak = tur === 'es' ? V.ZIT.filter((z) => z.indexOf(soz) >= 0).map((z) => z[1 - z.indexOf(soz)]) : V.ES.filter((z) => z.indexOf(soz) >= 0).map((z) => z[1 - z.indexOf(soz)]);
      const havuz = rng.shuffle(L.filter((x) => x !== c)).map((x) => x[rng.int(0, 1)]).filter((w) => w !== soz && w !== dogru && c.indexOf(w) < 0);
      q.prompt = tur === 'zit' ? '“' + bas(soz) + '” kelimesinin zıt anlamlısı hangisi?' : '“' + bas(soz) + '” ile aynı anlama gelen kelime hangisi?';
      q.key = tur + ':' + soz; q.sim = tur;
      q.explain = tur === 'zit' ? bas(soz) + ' ile ' + dogru + ' birbirinin tersidir.' : bas(soz) + ' ve ' + dogru + ' aynı anlama gelir; cümlede birinin yerine öbürünü koyabilirsin.';
      return Q.finish(rng, q, kisa(bas(dogru)), tuzak.filter((w) => w !== dogru).slice(0, 1).concat(havuz).map((w) => kisa(bas(w))));
    }
    const t = rng.pick(V.TANIM), diger = rng.shuffle(V.TANIM.filter((x) => x !== t));
    q.key = tur + ':' + t[0]; q.sim = tur;
    if (tur === 'tanimdan') {
      q.prompt = 'Buna ne denir: “' + bas(t[1]) + '”?';
      q.explain = bas(t[0]) + ': ' + t[1] + '.';
      return Q.finish(rng, q, kisa(bas(t[0])), diger.map((x) => kisa(bas(x[0]))));
    }
    q.prompt = '“' + bas(t[0]) + '” ne demektir?';
    q.layout = 'wide';
    q.explain = bas(t[0]) + ': ' + t[1] + '.';
    return Q.finish(rng, q, cumle(bas(t[1])), diger.map((x) => cumle(bas(x[1]))));
  };

  /* ---------- Genel Bilgi ---------- */
  const AYLAR = kumeOf('ay').uyeler, GUNLER = kumeOf('gun').uyeler;
  const MEVSIM = { ocak: 'kış', şubat: 'kış', mart: 'ilkbahar', nisan: 'ilkbahar', mayıs: 'ilkbahar', haziran: 'yaz', temmuz: 'yaz', ağustos: 'yaz', eylül: 'sonbahar', ekim: 'sonbahar', kasım: 'sonbahar', aralık: 'kış' };
  const KAC = [['Bir haftada kaç gün vardır?', 7], ['Bir yılda kaç ay vardır?', 12], ['Bir yılda kaç mevsim vardır?', 4], ['Bir saatte kaç dakika vardır?', 60], ['Bir günde kaç saat vardır?', 24], ['Bir düzine kaç tanedir?', 12], ['Bir elde kaç parmak vardır?', 5], ['Üçgenin kaç köşesi vardır?', 3], ['Karenin kaç kenarı vardır?', 4], ['Örümceğin kaç bacağı vardır?', 8], ['Bir dakikada kaç saniye vardır?', 60]];
  const dongu = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];
  GEN2.i_bilgi = function (rng, level) {
    const tur = level <= 1 ? rng.pick(['bilgi', 'kac', 'gun1']) : level === 2 ? rng.pick(['bilgi', 'bilgi', 'ay1', 'mevsim']) : rng.pick(['bilgi', 'gun2', 'ay2', 'dunYarin']);
    const q = { stem: '', meta: { mode: tur }, sim: tur };
    if (tur === 'bilgi') {
      const b = rng.pick(V.BILGI), uzun = [b.c].concat(b.y).some((w) => w.length > 14);
      q.prompt = b.s; q.key = 'bilgi:' + b.s;
      q.explain = 'Doğru cevap: ' + b.c + '.';
      if (uzun) q.layout = 'wide';
      return Q.finish(rng, q, (uzun ? cumle : kisa)(b.c), b.y.map(uzun ? cumle : kisa));
    }
    if (tur === 'kac') {
      const k = rng.pick(KAC);
      q.prompt = k[0]; q.key = 'kac:' + k[0];
      q.explain = 'Doğru cevap ' + k[1] + '.';
      return Q.finishNum(rng, q, k[1], { min: 1, prefer: [k[1] - 2, k[1] - 1, k[1] + 1, k[1] + 2, 7, 12, 10, 30, 24, 60, 100].filter((v) => v > 0) });
    }
    if (tur === 'mevsim') {
      const ay = rng.pick(AYLAR), m = MEVSIM[ay];
      q.prompt = bas(ay) + ' ayı hangi mevsimdedir?'; q.key = 'mevsim:' + ay;
      q.explain = bas(ay) + ' ' + m + ' aylarındandır. Kış: aralık, ocak, şubat. İlkbahar: mart, nisan, mayıs. Yaz: haziran, temmuz, ağustos. Sonbahar: eylül, ekim, kasım.';
      return Q.finish(rng, q, kisa(bas(m)), haric(kumeOf('mevsim').uyeler, m).map((w) => kisa(bas(w))));
    }
    const ay = tur === 'ay1' || tur === 'ay2', L = ay ? AYLAR : GUNLER, i = rng.int(0, L.length - 1);
    let fark, soru, acik;
    if (tur === 'gun1' || tur === 'ay1') {
      fark = rng.pick([1, -1]);
      soru = bas(L[i]) + (ay ? ' ayından' : ' gününden') + (fark > 0 ? ' hemen sonra' : ' hemen önce') + ' hangi ' + (ay ? 'ay' : 'gün') + ' gelir?';
    } else if (tur === 'gun2' || tur === 'ay2') {
      fark = rng.pick([2, 3, -2]);
      soru = bas(L[i]) + (ay ? ' ayından ' : ' gününden ') + Math.abs(fark) + (ay ? ' ay ' : ' gün ') + (fark > 0 ? 'sonra' : 'önce') + ' hangi ' + (ay ? 'ay' : 'gün') + ' olur?';
    } else {
      // dün / yarın: iki adım
      const dun = rng.chance(0.5);
      fark = dun ? 2 : -2;
      soru = dun ? 'Dün ' + L[i] + ' idi. Yarın hangi gün?' : 'Yarın ' + L[i] + '. Dün hangi gündü?';
      acik = dun ? 'Dün ' + L[i] + ' ise bugün ' + dongu(L, i + 1) + ', yarın ' + dongu(L, i + 2) + '.' : 'Yarın ' + L[i] + ' ise bugün ' + dongu(L, i - 1) + ', dün ' + dongu(L, i - 2) + '.';
    }
    const dogru = dongu(L, i + fark);
    q.prompt = soru; q.key = tur + ':' + i + ':' + fark;
    q.explain = acik || ('Sırayla say: ' + [0, 1, 2, 3].map((k) => dongu(L, i + (fark > 0 ? k : -k))).slice(0, Math.abs(fark) + 1).join(fark > 0 ? ' → ' : ' ← ') + '.');
    // çeldiriciler: komşular (bir fazla, bir eksik sayma) ve ters yön
    const yan = [dongu(L, i - fark), dongu(L, i + fark + 1), dongu(L, i + fark - 1), L[i], dongu(L, i + fark + 2)].filter((w) => w !== dogru);
    return Q.finish(rng, q, kisa(bas(dogru)), yan.map((w) => kisa(bas(w))));
  };

  /* ---------- Olay Sırası ---------- */
  GEN2.i_sira = function (rng, level) {
    const z = rng.pick(V.SIRA), tur = level <= 1 ? rng.pick(['ilk', 'son']) : level === 2 ? rng.pick(['sonra', 'son', 'ilk']) : rng.pick(['once', 'ucuncu', 'sonra']);
    const q = { stem: '', layout: 'wide', meta: { mode: tur }, sim: tur, explain: 'Sıra şöyle: ' + z.map((s, i) => (i + 1) + '. ' + s).join('; ') + '.' };
    const ad = V.SIRA.indexOf(z);
    if (tur === 'ilk' || tur === 'son' || tur === 'ucuncu') {
      // beş adımdan dördü (sıra korunur); ilk, son ya da üçüncü sorulur
      const atla = tur === 'ucuncu' ? rng.pick([0, 4]) : rng.int(1, 3), dort = z.filter((_, i) => i !== atla);
      const hedef = tur === 'ilk' ? 0 : tur === 'son' ? 3 : 2;
      q.prompt = tur === 'ilk' ? 'Bunlardan hangisi en önce olur?' : tur === 'son' ? 'Bunlardan hangisi en son olur?' : 'Bunlar sıraya dizilince hangisi üçüncü olur?';
      q.key = tur + ':' + ad + ':' + atla;
      q.explain = 'Sıra şöyle: ' + dort.map((s, i) => (i + 1) + '. ' + s).join('; ') + '.';
      return Q.finish(rng, q, cumle(dort[hedef]), dort.filter((_, i) => i !== hedef).map(cumle));
    }
    const i = tur === 'sonra' ? rng.int(0, 3) : rng.int(1, 4), dogru = z[tur === 'sonra' ? i + 1 : i - 1];
    q.prompt = '“' + z[i] + '.” Bundan hemen ' + (tur === 'sonra' ? 'sonra' : 'önce') + ' hangisi olur?';
    q.key = tur + ':' + ad + ':' + i;
    return Q.finish(rng, q, cumle(dogru), z.filter((s) => s !== dogru && s !== z[i]).map(cumle));
  };

  /* ---------- Çiftleri Hatırla (çağrışım belleği) ---------- */
  const CIFT_RESIM = S.SET.ciftlik.concat(S.SET.deniz || []).slice(0, 9);
  function ciftSvg(resim, sayi, gizli) {
    const s = 104, gap = 12, pad = 6, n = resim.length;
    let inner = '';
    resim.forEach((r, i) => {
      const x = pad + i * (s + gap);
      inner += S.tile(x, pad, s) + S.Img.at(r, x + 10, pad + 10, s - 20);
      inner += gizli === i ? S.qtile(x + 22, pad + s + 12, 60) : S.tile(x + 22, pad + s + 12, 60, gizli == null ? null : { back: true }) + (gizli == null ? S.text(x + 52, pad + s + 42, String(sayi[i]), 34) : '');
    });
    const W = pad * 2 + n * s + (n - 1) * gap;
    return S.svg(W, pad * 2 + s + 12 + 60 + 6, inner, { maxW: W * 0.9 });
  }
  GEN2.i_cift = function (rng, level) {
    const n = [0, 3, 4, 5][level] || 5, resim = S.Img.pick(rng, CIFT_RESIM, n), sayi = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], n), h = rng.int(0, n - 1);
    const tersten = level >= 3 && rng.chance(0.5);
    const q = {
      memo: { html: ciftSvg(resim, sayi, null), seconds: n + 3, title: 'Hangi resim hangi sayıyla? İyi bak!' },
      key: (tersten ? 't' : 'd') + resim.join() + sayi.join('') + h, sim: (tersten ? 't' : 'd') + n,
      explain: 'Çiftler: ' + resim.map((r, i) => S.Img.icon(r) + ' ' + sayi[i]).join(', ') + '.',
      meta: { mode: tersten ? 'ters' : 'duz', n: n },
    };
    if (tersten) {
      q.prompt = sayi[h] + ' sayısı hangi resmin altındaydı?';
      q.stem = '';
      const yedek = S.Img.pick(rng, CIFT_RESIM.filter((r) => resim.indexOf(r) < 0), 1);
      return Q.finish(rng, q, S.Img.opt(resim[h]), rng.shuffle(resim.filter((_, i) => i !== h)).concat(yedek).map(S.Img.opt));
    }
    q.prompt = 'Soru işaretli kutuda hangi sayı vardı?';
    q.stem = ciftSvg(resim, sayi, h);
    const bos = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => sayi.indexOf(v) < 0));
    return Q.finish(rng, q, Q.num(sayi[h]), rng.shuffle(sayi.filter((_, i) => i !== h)).concat(bos).map(Q.num));
  };

  /* ---------- Labirent ---------- */
  /* n×n kare labirent. Ağaç biçiminde kazılır (her yere tek yol), sonra dört kenarda birer kapı açılır. Kapılardan yalnız
     birine ulaşılabilsin diye öbür üç kapının yolu, doğru yola dokunmayan bir yerden duvarla kapatılır.
     Dönen: { n, duvar: Set('x,y,yön'), bas: [x, y], kapi: [{ x, y, yon, renk }], dogru, yol: [[x, y]...] } */
  const YON = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // 0 yukarı, 1 sağ, 2 aşağı, 3 sol
  function labirent(rng, n) {
    for (let deneme = 0; deneme < 60; deneme++) {
      const ata = new Map(), acik = new Set(), kimlik = (x, y) => x + ',' + y;
      const bx = rng.int(Math.floor(n / 2) - 1, Math.floor(n / 2)), by = rng.int(Math.floor(n / 2) - 1, Math.floor(n / 2));
      const yigin = [[bx, by]];
      ata.set(kimlik(bx, by), null);
      while (yigin.length) {
        const c = yigin[yigin.length - 1], kom = [];
        YON.forEach((d, k) => { const x = c[0] + d[0], y = c[1] + d[1]; if (x >= 0 && y >= 0 && x < n && y < n && !ata.has(kimlik(x, y))) kom.push([x, y, k]); });
        if (!kom.length) { yigin.pop(); continue; }
        const s = rng.pick(kom);
        ata.set(kimlik(s[0], s[1]), c);
        acik.add(kimlik(c[0], c[1]) + ',' + s[2]); acik.add(kimlik(s[0], s[1]) + ',' + ((s[2] + 2) % 4));
        yigin.push([s[0], s[1]]);
      }
      const yolu = (x, y) => { const p = []; let c = [x, y]; while (c) { p.unshift(c); c = ata.get(kimlik(c[0], c[1])); } return p; };
      // her kenarda bir kapı: köşe olmayan rastgele hücre
      const kapi = [0, 1, 2, 3].map((yon) => { const t = rng.int(1, n - 2); return yon === 0 ? { x: t, y: 0, yon: 0 } : yon === 1 ? { x: n - 1, y: t, yon: 1 } : yon === 2 ? { x: t, y: n - 1, yon: 2 } : { x: 0, y: t, yon: 3 }; });
      const yollar = kapi.map((k) => yolu(k.x, k.y)), dogru = rng.int(0, 3), ana = new Set(yollar[dogru].map((c) => kimlik(c[0], c[1])));
      if (yollar[dogru].length < n + 1) continue;   // doğru yol çok kısa olmasın
      let olur = true;
      const kes = [];
      for (let j = 0; j < 4 && olur; j++) {
        if (j === dogru) continue;
        // doğru yolun dışında kalan adımlar: bunlardan biri duvarla kapatılır
        const p = yollar[j], aday = [];
        for (let t = 1; t < p.length; t++) if (!ana.has(kimlik(p[t][0], p[t][1]))) aday.push(t);
        if (aday.length < 2) { olur = false; break; }
        kes.push([p, rng.pick(aday.slice(0, Math.max(1, aday.length - 1)))]);   // kapının hemen dibinden değil, içeriden
      }
      if (!olur) continue;
      kes.forEach((v) => {
        const a = v[0][v[1] - 1], b = v[0][v[1]], k = YON.findIndex((d) => a[0] + d[0] === b[0] && a[1] + d[1] === b[1]);
        acik.delete(kimlik(a[0], a[1]) + ',' + k); acik.delete(kimlik(b[0], b[1]) + ',' + ((k + 2) % 4));
      });
      const renk = rng.shuffle(['red', 'blue', 'yellow', 'green']);
      kapi.forEach((k, i) => { k.renk = renk[i]; });
      return { n: n, acik: acik, bas: [bx, by], kapi: kapi, dogru: dogru, yol: yollar[dogru] };
    }
    throw new Error('labirent kurulamadı');
  }
  /* Başlangıçtan ulaşılan kapılar (test ve doğrulama için) */
  B.labirentUlas = function (L) {
    const gor = new Set([L.bas.join()]), sira = [L.bas];
    while (sira.length) {
      const c = sira.shift();
      YON.forEach((d, k) => { const x = c[0] + d[0], y = c[1] + d[1]; if (L.acik.has(c[0] + ',' + c[1] + ',' + k) && !gor.has(x + ',' + y)) { gor.add(x + ',' + y); sira.push([x, y]); } });
    }
    return L.kapi.map((k, i) => (gor.has(k.x + ',' + k.y) ? i : -1)).filter((i) => i >= 0);
  };
  B.labirentKur = labirent;
  function labirentSvg(L, yol) {
    const c = 46, pad = 30, n = L.n, W = n * c + pad * 2, ink = S.INK, w = S.STIL.W.bold;
    let inner = S.board(pad - 6, pad - 6, n * c + 12, n * c + 12, { paper: true, rx: 10 });
    const ciz = (x0, y0, x1, y1) => '<path d="M' + S.r1(x0) + ' ' + S.r1(y0) + 'L' + S.r1(x1) + ' ' + S.r1(y1) + '" stroke="' + ink + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
    const kapida = (x, y, yon) => L.kapi.some((k) => k.x === x && k.y === y && k.yon === yon);
    if (yol) inner += '<path d="M' + yol.map((p) => S.r1(pad + p[0] * c + c / 2) + ' ' + S.r1(pad + p[1] * c + c / 2)).join('L') + '" stroke="' + S.COLORS.purple.fill + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".75"/>';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const X = pad + x * c, Y = pad + y * c;
      if (!L.acik.has(x + ',' + y + ',0') && !(y === 0 && kapida(x, y, 0))) inner += ciz(X, Y, X + c, Y);
      if (!L.acik.has(x + ',' + y + ',3') && !(x === 0 && kapida(x, y, 3))) inner += ciz(X, Y, X, Y + c);
      if (y === n - 1 && !kapida(x, y, 2)) inner += ciz(X, Y + c, X + c, Y + c);
      if (x === n - 1 && !kapida(x, y, 1)) inner += ciz(X + c, Y, X + c, Y + c);
    }
    L.kapi.forEach((k) => {
      const cx = pad + k.x * c + c / 2 + YON[k.yon][0] * (c / 2 + 14), cy = pad + k.y * c + c / 2 + YON[k.yon][1] * (c / 2 + 14);
      inner += S.block(cx - 12, cy - 12, 24, 24, k.renk, { rx: 7, lip: 2 });
    });
    inner += S.figAt({ shape: 'circle', color: 'purple' }, pad + L.bas[0] * c + 9, pad + L.bas[1] * c + 9, c - 18);
    return S.svg(W, W, inner, { maxW: Math.min(460, W) });
  }
  GEN2.i_labirent = function (rng, level) {
    const n = [0, 5, 6, 7][level] || 7, L = labirent(rng, n), dk = L.kapi[L.dogru];
    const q = {
      prompt: 'Mor top hangi renkli kapıya ulaşabilir?', stem: labirentSvg(L), key: n + ':' + Array.from(L.acik).sort().join('').length + ':' + L.bas.join() + ':' + L.kapi.map((k) => k.x + '.' + k.y + k.renk[0]).join(),
      sim: 'lab' + n,
      explain: 'Mor çizgiyle gösterilen yol ' + S.COLORS[dk.renk].name + ' kapıya çıkıyor; öbür kapıların yolu duvarla kapalı.' + labirentSvg(L, L.yol),
      meta: { mode: 'lab' + n, n: n, L: L },
    };
    return Q.finish(rng, q, S.swatchOpt(dk.renk), L.kapi.filter((k) => k !== dk).map((k) => S.swatchOpt(k.renk)));
  };

  /* ---------- Hızlı Eşleme (işlem hızı): ayrı oyun, js/app.js ---------- */
  B.ikiSimgeler = function (rng) { return S.Img.pick(rng, S.SET.alfabe, B.IKI_SIMGE); };
  /* Puan: doğru − yanlış (sıfırın altına inmez). Rastgele dokunmak kazandırmaz. */
  B.ikiHizPuan = function (dogru, yanlis) { return Math.max(0, (dogru || 0) - (yanlis || 0)); };

  /* ---------- Sözlü prova (veli okur, çocuk sesli cevaplar): altı madde ---------- */
  B.ikiSozlu = function (rng) {
    const d = rakamlar(rng, rng.pick([4, 5]), false), t = rakamlar(rng, rng.pick([3, 4]), false);
    const k = rng.pick(V.KUME), iki = rng.sample(k.uyeler, 2), tn = rng.pick(V.TANIM), b = rng.pick(V.BILGI), nd = rng.pick(V.NEDEN);
    const h = HIKAYE[rng.pick(Object.keys(HIKAYE))](rng, 3), hs = rng.sample(h.s, Math.min(3, h.s.length));
    return [
      { baslik: 'Sayı tekrarı', oku: 'Saniyede bir sayı söyleyin: ' + d.join(' – '), sor: 'Aynı sırayla söyler misin?', cevap: d.join(' – ') },
      { baslik: 'Tersten sayı', oku: 'Saniyede bir sayı söyleyin: ' + t.join(' – '), sor: 'Şimdi sondan başa doğru söyler misin?', cevap: t.slice().reverse().join(' – ') },
      { baslik: 'Benzerlik', oku: '', sor: bas(iki[0]) + ' ile ' + iki[1] + ' nasıl benzer?', cevap: 'İyi cevap: ikisi de ' + k.ad + '. "İkisi de güzel" gibi yüzeysel bir cevapta "Başka nasıl benzerler?" diye bir kez sorun.' },
      { baslik: 'Kelime', oku: '', sor: '“' + bas(tn[0]) + '” ne demek?', cevap: 'İyi cevap: ' + tn[1] + '. Kendi cümlesiyle anlatması yeterli.' },
      { baslik: 'Genel bilgi', oku: '', sor: b.s, cevap: b.c },
      { baslik: 'Anlama', oku: '', sor: nd[0], cevap: 'İyi cevap: ' + nd[1] },
      { baslik: 'Hikâye', oku: 'Bir kez, acele etmeden okuyun: “' + h.c.join(' ') + '”', sor: 'Bana hikâyeyi anlatır mısın? Sonra: ' + hs.map((x) => x.s).join(' '), cevap: hs.map((x) => x.d).join(' · ') },
    ];
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
