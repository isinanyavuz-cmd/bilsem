/* Çekirdek: rastgele sayı üreteci, kategori listesi, soru yardımcıları */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};

  /* Tohumlu rastgele sayı üreteci (mulberry32): aynı tohum aynı soruyu üretir. */
  function RNG(seed) { this.s = (seed >>> 0) || 0x9e3779b9; }
  RNG.prototype.next = function () {
    let t = (this.s = (this.s + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  RNG.prototype.int = function (a, b) { return a + Math.floor(this.next() * (b - a + 1)); };
  RNG.prototype.pick = function (arr) { return arr[Math.floor(this.next() * arr.length)]; };
  RNG.prototype.chance = function (p) { return this.next() < p; };
  RNG.prototype.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  RNG.prototype.sample = function (arr, n) { return this.shuffle(arr).slice(0, n); };
  Bilsem.RNG = RNG;

  Bilsem.AREAS = [
    { id: 'gorsel', name: 'Şekil', formal: 'Görsel akıl yürütme' },
    { id: 'uzamsal', name: 'Yön', formal: 'Uzamsal düşünme' },
    { id: 'sayisal', name: 'Sayı', formal: 'Sayısal akıl yürütme' },
    { id: 'dikkat', name: 'Dikkat ve Hafıza', formal: 'Dikkat ve görsel hafıza' },
    { id: 'sozel', name: 'Mantık Yürütme', formal: 'Mantıksal çıkarım' },
  ];

  Bilsem.CATS = [
    { id: 'pattern', core: true, area: 'gorsel', name: 'Şekil Örüntüsü', desc: 'Sıradaki şekli bul', tip: 'Şekillerin hangi sırayla tekrar ettiğine bak. Rengi, şekli ve yönü ayrı ayrı kontrol et.' },
    { id: 'matrix', core: true, area: 'gorsel', name: 'Şekil Tablosu', desc: 'Boş kutuyu tamamla', tip: 'Önce satırlara, sonra sütunlara bak. Her satırda ne aynı kalıyor, ne değişiyor?' },
    { id: 'analogy', core: true, area: 'gorsel', name: 'Şekil Benzetmesi', desc: 'Aynı kuralı uygula', tip: 'İlk şekil ikinciye dönüşürken ne değişti? Aynı değişikliği üçüncü şekle uygula.' },
    { id: 'fillgap', core: true, area: 'gorsel', name: 'Desen Tamamlama', desc: 'Kopan parçayı bul', tip: 'Boşluğun çevresine bak. Desen tekrar ediyorsa aynı parçayı başka yerde ara; simetrikse karşı tarafa bak.' },
    { id: 'overlay', area: 'gorsel', name: 'Şeffaf Kâğıt', desc: 'Üst üste koyunca ne görünür?', tip: 'Bir karede herhangi bir kâğıtta siyah varsa üst üste koyunca o kare siyah olur. Çevrilecek kâğıdı önce çevir.' },
    { id: 'stack', area: 'gorsel', name: 'Üst Üste Çizgiler', desc: 'Hangi çizgi üstte, hangisi altta?', tip: 'İki çizginin kesiştiği yere bak: kesintisiz devam eden üstte, arkadan geçen alttadır. Çizgileri ikişer ikişer karşılaştır.' },
    { id: 'sym', core: true, area: 'gorsel', name: 'Simetri', desc: 'Aynadaki yarıyı tamamla', tip: 'Ayna çizgisine yakın kare, öbür yanda da çizgiye yakın olur. Simetri ekseni sayarken şekli kafanda katla.' },
    { id: 'parts', core: true, area: 'gorsel', name: 'Parça Birleştirme', desc: 'Parçalar hangi şekli yapar?', tip: 'Şıklardaki şekillerin hepsinde kare sayısı aynı; saymak yetmez. Parçaları kafanda tek tek yerleştir: önce en büyük parçayı koy, kalan boşluğa öbürlerini sığdır. Boşluk ya da taşan kare kalmamalı.' },
    { id: 'odd', core: true, area: 'gorsel', name: 'Farklı Olan', desc: 'Kurala uymayanı bul', tip: 'Üç şeklin ortak bir özelliği var. O özelliği taşımayan şekli ara.' },
    { id: 'rotate', core: true, area: 'uzamsal', name: 'Döndürme', desc: 'Şekli kafanda çevir', tip: 'Şeklin bir köşesini seç ve dönünce nereye gideceğini düşün.' },
    { id: 'mirror', core: true, area: 'uzamsal', name: 'Ayna Görüntüsü', desc: 'Yansımayı bul', tip: 'Aynada sağ ile sol yer değiştirir. Aynaya yakın olan parça yine aynaya yakın kalır.' },
    { id: 'cubes', core: true, area: 'uzamsal', name: 'Küp Sayma', desc: 'Gizli küpleri unutma', tip: 'Kat kat say. Üstteki küplerin altında da küp olduğunu unutma.' },
    { id: 'roll', core: true, area: 'uzamsal', name: 'Küpün Yüzünü Bul', desc: 'Karşı yüz hangi renk?', tip: 'Yan yana görünen yüzler komşudur, karşılıklı olamaz. Sorulan yüzün komşularını ele; kalan renk karşı yüzdür.' },
    { id: 'view', core: true, area: 'uzamsal', name: 'Küp Görünümü', desc: 'Gözün gördüğünü bul', tip: 'Gözün baktığı yönde her sütunun en yüksek kulesine bak. Arkadaki alçak kuleler görünmez.' },
    { id: 'net', area: 'uzamsal', name: 'Küp Açılımı', desc: 'Katlayınca küp olur mu?', tip: 'Açılımı kafanda katla: hiçbir kare başka bir karenin üstüne binmemeli. Dörtlü sıranın iki yanına birer kare gelir.' },
    { id: 'fold', core: true, area: 'uzamsal', name: 'Katlama', desc: 'Açılınca delikler nerede?', tip: 'Katlama çizgisi bir ayna gibidir. Katlanmış kâğıttaki her delik, açılınca çizginin öbür yanında da çıkar.' },
    { id: 'numseq', core: true, area: 'sayisal', name: 'Sayı Örüntüsü', desc: 'Sayıların kuralını bul', tip: 'Yan yana iki sayının farkına bak. Fark hep aynı mı, yoksa değişiyor mu?' },
    { id: 'fruit', area: 'sayisal', name: 'Meyveli İşlem', desc: 'Her meyve bir sayı', tip: 'Önce aynı meyveden oluşan satırı çöz. Bulduğun sayıyı diğer satırda yerine koy.' },
    { id: 'code', core: true, area: 'sayisal', name: 'Şifre Çözme', desc: 'Şekilleri sayıya çevir', tip: 'Tablodan her şeklin sayısını sırayla bul. Renge de şekle de dikkat et.' },
    { id: 'span', area: 'sayisal', name: 'Sayı Hafızası', desc: 'Sayıyı aklında tut', tip: 'Sayıyı ikişer ya da üçer rakamlık parçalara ayırıp içinden söyle: "47 - 29". Tersten sorulursa parçaları sondan başa oku.' },
    { id: 'machine', area: 'sayisal', name: 'Sayı Makinesi', desc: 'Makinenin kuralını bul', tip: 'Giren sayı ile çıkan sayıyı karşılaştır. Makine ekliyor mu, çıkarıyor mu, yoksa katını mı alıyor?' },
    { id: 'same', area: 'dikkat', name: 'Aynısını Bul', desc: 'Tıpatıp aynısı hangisi?', tip: 'Parça parça karşılaştır: önce üst satır, sonra orta, sonra alt.' },
    { id: 'diff', area: 'dikkat', name: 'Farkı Bul', desc: 'İki resim arasındaki farkı bul', tip: 'İki resmi kare kare karşılaştır: soldan sağa, satır satır. Her şeklin rengine, biçimine, boyuna, içine ve yönüne ayrı ayrı bak.' },
    { id: 'count', area: 'dikkat', name: 'Şekil Sayma', desc: 'Dikkatle say', tip: 'Saydığın şekli aklında işaretle. Soldan sağa, satır satır ilerle.' },
    { id: 'memory', core: true, area: 'dikkat', name: 'Görsel Hafıza', desc: 'Bak, aklında tut, hatırla', tip: 'Resimleri kendi kendine bir hikâye gibi söyle: "köpek topu kovalıyor".' },
    { id: 'shadow', core: true, area: 'dikkat', name: 'Gölge Bulma', desc: 'Resmin gölgesi hangisi?', tip: 'Renkleri unut, yalnızca dış çizgiye bak. Parçaların yerini, yönünü ve boyunu tek tek kontrol et.' },
    { id: 'sudoku', area: 'sozel', name: 'Mini Sudoku', desc: 'Her renk bir kez', tip: 'Soru işaretinin satırına ve sütununa bak: orada olan renkler olamaz. Kutudaki renkleri de ele.' },
    { id: 'cipher', core: true, area: 'sozel', name: 'Şekil Şifresi', desc: 'Şifre kuralını bul', tip: 'Örnekte her şeklin yerine hangi şeklin yazıldığına bak. Bir şeklin yeni şeklini bulunca aynı kuralı alttaki satıra uygula. Usta sorularında şifreli satırdan geriye gitmen, hiç kullanılmamış tek şekli bulman ya da yalnız rengin mi şeklin mi değiştiğini görmen gerekebilir.' },
    { id: 'equiv', core: true, area: 'sayisal', name: 'Eşitlik', desc: 'Şekillerle denge kur', tip: 'Bir eşitlikte öğrendiğini öbüründe kullan: bir şeklin yerine ona eşit olan şekilleri koy. Hepsi aynı cins şekle dönünce say.' },
    { id: 'path', area: 'sozel', name: 'Ok Yolu', desc: 'Okları takip et', tip: 'Parmağını başlangıç karesine koy ve her ok için bir kare ilerle.' },
    { id: 'balance', area: 'sozel', name: 'Terazi', desc: 'Hangisi daha ağır?', tip: 'Terazinin aşağı inen kefesi daha ağırdır. Şekilleri ağırdan hafife doğru sıraya diz.' },
  ];
  Bilsem.catById = function (id) { return Bilsem.CATS.find((c) => c.id === id); };

  /* Aşamalı bölümler. Bütün alanlar TEK bir sırada ilerler (Sinan, 2026-12-06): en başta yalnız B.SEQ'in ilki açıktır;
     bir bölüm geçilince (en az 1 yıldız, 5 soruda 3 doğru) sıradaki tek bölüm açılır. Açılan bölüm bir daha kilitlenmez.
     Her bölüm tek turdur; kademe seçimi yoktur, zorluk turun içine dağıtılır (practiceSpecs: 5 soruda 1 Kolay, 2 Orta, 2 Zor).
     Bölümün yıldızı (kayıtta `yz`, 0-3) kalıcıdır. Kademe başına yıldız tutulan eski kayıtlarda bölümün yıldızı
     en iyi kademesindeki yıldızdır (store.js). Günün Görevi, deneme ve seviye tespiti kilitten etkilenmez.
     B.ORDER her alanın kendi içindeki kolaydan zora sırasıdır (alan sayfaları ve analiz kullanır).
     B.SEQ alan alan düz sıradır (Sinan, 2026-12-06): önce Şekil'in bütün bölümleri, sonra Yön, Sayı, Dikkat, Mantık.
     ORDER'dan türetilir; yeni tür yalnız ORDER'a eklenir (tests/bolum.test.js denetler). */
  Bilsem.ORDER = {
    gorsel: ['pattern', 'odd', 'sym', 'fillgap', 'matrix', 'analogy', 'overlay', 'stack', 'parts'],
    uzamsal: ['mirror', 'rotate', 'cubes', 'view', 'fold', 'roll', 'net'],
    sayisal: ['numseq', 'code', 'span', 'machine', 'fruit', 'equiv'],
    dikkat: ['same', 'count', 'shadow', 'diff', 'memory'],
    sozel: ['path', 'balance', 'sudoku', 'cipher'],
  };
  Bilsem.SEQ = Object.keys(Bilsem.ORDER).reduce((a, k) => a.concat(Bilsem.ORDER[k]), []);
  Bilsem.PASS = 0.6;   // sıradaki bölümün açılması için gereken doğru oranı (5 soruda 3)
  /* Alanın türleri bölüm sırasıyla */
  Bilsem.areaCats = function (area) { return (Bilsem.ORDER[area] || []).map(Bilsem.catById).filter(Boolean); };
  /* Bölümün tek sıradaki numarası (1'den başlar; sırada yoksa 0) */
  Bilsem.catNo = function (id) { return Bilsem.SEQ.indexOf(id) + 1; };
  /* Tek sırada bir önceki ve bir sonraki bölüm (yoksa null) */
  Bilsem.prevCat = function (id) {
    const i = Bilsem.SEQ.indexOf(id);
    return i > 0 ? Bilsem.catById(Bilsem.SEQ[i - 1]) : null;
  };
  Bilsem.nextCat = function (id) {
    const i = Bilsem.SEQ.indexOf(id);
    return i >= 0 && i < Bilsem.SEQ.length - 1 ? Bilsem.catById(Bilsem.SEQ[i + 1]) : null;
  };
  /* cats: kayıttaki konu kayıtları ({id: {yz}}). Bölümün yıldızı, bölüm geçildi mi, açık mı?
     acik: tek sıraya geçerken eski kurala göre açık olduğu için açık bırakılan bölümler (kayıtta `eskiAcik`). */
  Bilsem.catStar = function (cats, id) { return (cats && cats[id] && cats[id].yz) || 0; };
  Bilsem.catPassed = function (cats, id) { return Bilsem.catStar(cats, id) > 0; };
  Bilsem.catOpen = function (cats, id, acik) {
    const p = Bilsem.prevCat(id);
    return !p || Bilsem.catPassed(cats, p.id) || Bilsem.catPassed(cats, id) || (!!acik && acik.indexOf(id) >= 0);
  };
  /* Oynanacak ilk bölüm: tek sırada açık olup henüz geçilmemiş ilk bölüm (hepsi geçildiyse null) */
  Bilsem.nextToPlay = function (cats, acik) {
    const id = Bilsem.SEQ.find((x) => Bilsem.catOpen(cats, x, acik) && !Bilsem.catPassed(cats, x));
    return id ? Bilsem.catById(id) : null;
  };
  /* Üç kademe: 1 Kolay, 2 Orta, 3 Zor. Eskiden 4. kademe (En Zor) vardı; Sinan isteğiyle kaldırıldı (2026-12-03).
     Üreticiler 4. kademeyi hâlâ tanır ama uygulama artık istemez; eski kayıtlardaki 4. kademe Zor'a eşlenir (store.js). */
  Bilsem.LEVELS = [1, 2, 3];
  Bilsem.LEVEL_NAMES = ['', 'Kolay', 'Orta', 'Zor'];
  Bilsem.TOP = 3;
  /* Alıştırma ve Günün Görevi turlarındaki soru sayısı (veli panelinden 5, 7 ya da 10 seçilebilir) */
  Bilsem.ROUND_N = 5;
  Bilsem.ROUND_CHOICES = [5, 7, 10];

  /* Soru üreticileri buraya kaydolur: GEN[tip] = function (rng, seviye) -> soru */
  Bilsem.GEN = {};

  const Q = Bilsem.Q = {};

  /* Şık anahtarını karşılaştırılabilir parçalara ayırır: konumlu liste ya da (";" varsa) küme. */
  function keyParts(k, asSet) {
    if (asSet) return { set: k.slice(1).split(';').filter(Boolean) };
    if (k.includes('|')) return { pos: k.split('|') };
    if (k.includes('+')) return { pos: k.split('+') };
    if (k.includes('/')) return { pos: k.split('/') };
    return { pos: Array.from(k) };
  }
  function partDist(a, b) {
    let d = 0;
    if (a.set) { a.set.forEach((t) => { if (!b.set.includes(t)) d++; }); b.set.forEach((t) => { if (!a.set.includes(t)) d++; }); return d; }
    for (let i = 0; i < Math.max(a.pos.length, b.pos.length); i++) if (a.pos[i] !== b.pos[i]) d++;
    return d;
  }
  /* Doğru şıkkın sırası: kaç şık ondan kesin olarak "daha merkezde" (diğerlerine toplamda daha yakın)
     ve (küme anahtarlarında) kaç şık ondan daha çok öğe içeriyor. */
  Q.ranks = function (keys, ai) {
    const asSet = keys.some((k) => k.includes(';'));
    const P = keys.map((k) => keyParts(k, asSet));
    const sums = P.map((a, i) => P.reduce((s, b, j) => s + (i === j ? 0 : partDist(a, b)), 0));
    const r = sums.filter((v) => v < sums[ai]).length;
    const size = asSet ? P.filter((p) => p.set.length > P[ai].set.length).length : null;
    // doğru şık öbür üçünün her öğesini içeriyor mu ("hepsini kapsayan şık")
    const sup = asSet && P.every((p, j) => j === ai || p.set.every((t) => P[ai].set.includes(t)));
    return { center: r, size: size, sup: sup, flat: new Set(sums).size === 1 };
  };

  /* Doğru şık + çeldiriciler -> karıştırılmış şıklar. Aynı anahtarlı çeldiriciler atılır.
     Sızıntı önleme: çeldirici adayları üçten fazlaysa (ilk 8 aday), doğru şıkkın "merkezlik" sırası (ve küme
     şıklarında öğe sayısı sırası) her soruda rastgele seçilen bir hedefe en yakın olacak üçlü seçilir. Böylece
     "diğerlerine en çok benzeyen", "en farklı olan" ya da "en çok deliği olan" ya da "ötekilerin hepsini kapsayan"
     şıkkı seçmek şanstan iyi sonuç vermez. Hedefi tutturan üçlüler arasında üreticinin öncelik sırası (listedeki yer) korunur.
     o.need = { ok: (şık) => bool, count }: seçilen üçlüde bu koşulu sağlayan en az count çeldirici bulunur. */
  Q.finish = function (rng, q, correct, distractors, n, o) {
    n = n || 4;
    const need = o && o.need;
    const seen = new Set([correct.key]);
    const cand = [];
    for (const d of distractors) {
      if (cand.length === (n === 4 ? 8 : n - 1)) break;
      if (!d || seen.has(d.key)) continue;
      seen.add(d.key);
      cand.push(d);
    }
    if (cand.length < n - 1) throw new Error('yetersiz çeldirici');
    let picked = need ? cand.filter((d) => need.ok(d)).slice(0, need.count).concat(cand.filter((d) => !need.ok(d))).slice(0, n - 1) : cand.slice(0, n - 1);
    if (n === 4 && cand.length > 3) {
      const tc = rng.int(0, 3), ts = rng.int(0, 3), supOk = rng.chance(0.2);
      let best = Infinity;
      for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) for (let c = b + 1; c < cand.length; c++) {
        if (need && [a, b, c].filter((i) => need.ok(cand[i])).length < need.count) continue;
        const R = Q.ranks([correct.key, cand[a].key, cand[b].key, cand[c].key], 0);
        if (R.flat && a + b + c > 3) continue;
        const cost = (Math.abs(R.center - tc) + (R.size == null ? 0 : Math.abs(R.size - ts)) + (R.sup && !supOk ? 2 : 0)) * 100 + a + b + c;
        if (cost < best) { best = cost; picked = [cand[a], cand[b], cand[c]]; }
      }
    }
    const opts = rng.shuffle([correct].concat(picked));
    q.options = opts;
    q.answer = opts.indexOf(correct);
    return q;
  };

  Q.num = function (v) { return { html: '<span class="opt-num">' + v + '</span>', key: 'n' + v, value: v }; };
  Q.text = function (t) { return { html: '<span class="opt-text">' + t + '</span>', key: 't' + t }; };
  Q.emoji = function (e) { return { html: '<span class="opt-emoji">' + e + '</span>', key: 'e' + e }; };

  /* Sayısal şıklar: küçükten büyüğe sıralı; doğru cevabın sırası rastgele. */
  Q.finishNum = function (rng, q, correct, o) {
    o = o || {};
    const min = o.min == null ? 0 : o.min, max = o.max == null ? Infinity : o.max;
    if (max - min < 3) throw new Error('sayı aralığı dar');
    // doğru cevaptan küçük kaç şık olacağı baştan seçilir; böylece yeri tahmin edilemez
    // yer, mümkün olanlar arasından eşit olasılıkla seçilir (eskiden küçük cevaplarda sınıra yığılıyordu: 2 için dörtte üç B)
    const below = rng.int(Math.max(0, 3 - (max - correct)), Math.min(3, correct - min));
    const lows = [], highs = [];
    rng.shuffle(o.prefer || []).forEach((v) => {
      if (!Number.isInteger(v) || v < min || v > max || v === correct) return;
      if (v < correct && lows.length < below && lows.indexOf(v) < 0) lows.push(v);
      if (v > correct && highs.length < 3 - below && highs.indexOf(v) < 0) highs.push(v);
    });
    for (let k = 1; lows.length < below; k++) if (lows.indexOf(correct - k) < 0) lows.push(correct - k);
    for (let k = 1; highs.length < 3 - below; k++) if (highs.indexOf(correct + k) < 0) highs.push(correct + k);
    const arr = lows.concat([correct], highs).sort((a, b) => a - b);
    q.options = arr.map(Q.num);
    q.answer = arr.indexOf(correct);
    return q;
  };

  Q.validate = function (q) {
    if (!q || !q.prompt || !Array.isArray(q.options)) throw new Error('eksik soru');
    if (q.options.length < 3 || q.options.length > 4) throw new Error('şık sayısı hatalı');
    if (!(q.answer >= 0 && q.answer < q.options.length)) throw new Error('cevap hatalı');
    const keys = new Set(q.options.map((o) => o.key));
    if (keys.size !== q.options.length) throw new Error('aynı şık iki kez');
    if (!q.explain) throw new Error('açıklama yok');
    return q;
  };

  /* Bir soru üretir; üretici nadiren tıkanırsa yeniden dener. */
  Bilsem.generate = function (type, level, rng, opt) {
    const gen = Bilsem.GEN[type] || (Bilsem.GEN2 && Bilsem.GEN2[type]);   // GEN2: ikinci aşama etkinlikleri (js/ikinci.js)
    if (!gen) throw new Error('bilinmeyen soru tipi: ' + type);
    let last;
    for (let i = 0; i < 80; i++) {
      try {
        const q = gen(rng, level, opt);
        q.type = type;
        if (opt && opt.usta) q.usta = true;
        q.level = level;
        if (q.stem == null) q.stem = '';
        // "= 3. 4 + 3" gibi sayıdan sonra gelen nokta çarpım/ondalık gibi okunur: sayı ya da emojiyle başlayan cümleler arasına virgül koy
        if (q.explain) q.explain = q.explain.replace(/([\d\p{Extended_Pictographic}])\.\s+(?=[\d\p{Extended_Pictographic}]|<svg)/gu, '$1,&nbsp; ');   // HTML ardışık boşluğu teke indirir: virgülden sonra iki boşluk için &nbsp;
        return Q.validate(q);
      } catch (e) { last = e; }
    }
    throw last;
  };

  /* ---------- Tur kurma: tekrar engeli ve zorluk ilerleyişi ---------- */
  /* Sorunun kimliği: çeldiriciler hariç (onlar her üretimde değişir, aynı soru "yeni" sanılırdı).
     Gövdesi olmayan sorularda (Farklı Olan gibi) şıkların kendisi sorudur. */
  const body = (q) => (q.stem || '') + (q.memo ? q.memo.html : '');
  Bilsem.qKey = function (q) {
    if (q.key != null) return q.type + ':' + q.key;
    const b = body(q);
    return q.prompt + '#' + (b ? b + '#' + q.options[q.answer].key : q.options.map((o) => o.key).sort().join());
  };
  /* Benzerlik anahtarı: çocuğun "bunu az önce çözdüm" diyeceği sorular aynı anahtarı taşır.
     Üretici q.sim verirse o kullanılır (kural türü, yapı); yoksa renkleri silinmiş görsel. */
  const decolor = (s) => s.replace(/\s(fill|stroke|stop-color|color)="[^"]*"/g, '').replace(/kup-[a-z]+/g, 'kup');
  Bilsem.qSim = function (q) {
    if (q.sim != null) return q.type + ':' + q.sim;
    const b = body(q);
    return q.prompt + '#' + decolor(b || q.options.map((o) => o.key + o.html).sort().join());
  };

  /* Alıştırma turu (Sinan, 2026-12-05): kademe seçilmez, zorluk turun içine dağıtılır ve kolaydan zora sıralanır.
     5 soruda 1 Kolay, 2 Orta, 2 Zor; 7 soruda 1-3-3; 10 soruda 2-4-4 (yaklaşık %20 Kolay, kalanı Orta ve Zor yarı yarıya).
     Uyarlanır tur (2026-12-06, oyun mekaniği önerisi 3): türdeki son cevaplar (recent, 1/0, en çok son 10) verilirse dağılım
     hedef bandı (%70-85 doğru) tutturmak için kayar: en az 5 cevapta doğru oranı %60'ın altındaysa 2 Kolay 2 Orta 1 Zor
     ("kolay"), %85'in üstündeyse 1 Kolay 1 Orta 3 Zor ("zor"), arada bugünkü 1-2-2 ("denge"). Her kademe en az bir kez gelir,
     kademe tur boyunca düşmez; geçme kuralı (5'te 3) değişmez. recent verilmezse dağılım her zaman 1-2-2'dir. */
  Bilsem.MIX_EASY = 0.2;
  Bilsem.MIX = { kolay: [0.4, 0.2], denge: null, zor: [0.2, 0.6] };   // [Kolay payı, Zor payı]
  Bilsem.MIX_LOW = 0.6; Bilsem.MIX_HIGH = 0.85; Bilsem.MIX_MIN = 5;
  Bilsem.mixFor = function (recent) {
    const r = Array.isArray(recent) ? recent.slice(-10) : [];
    if (r.length < Bilsem.MIX_MIN) return 'denge';
    const acc = r.reduce((a, b) => a + (b ? 1 : 0), 0) / r.length;
    return acc < Bilsem.MIX_LOW - 1e-9 ? 'kolay' : acc > Bilsem.MIX_HIGH + 1e-9 ? 'zor' : 'denge';
  };
  Bilsem.practiceSpecs = function (type, n, recent) {
    const m = Bilsem.MIX[Bilsem.mixFor(recent)];
    let kolay, zor;
    if (m) { kolay = Math.max(1, Math.round(n * m[0])); zor = Math.max(1, Math.round(n * m[1])); }
    else { kolay = Math.max(1, Math.round(n * Bilsem.MIX_EASY)); zor = Math.floor((n - kolay) / 2); }
    const orta = n - kolay - zor;
    return Array.from({ length: n }, (_, i) => ({ type: type, level: i < kolay ? 1 : i < kolay + orta ? 2 : 3 }));
  };

  /* Usta turu (2026-12-09; dalga 1 ile; 2026-12-10'da 8 türe indi, aynı gün beş türle 13'e çıktı; 2026-12-15 dalga 2 ile 18): bölümde 3 yıldız alındıktan sonra
     açılan daha zor tur. Yalnız USTA listesindeki türlerde.
     Sorular 4. kademe dalından (USTA_ZOR türlerinde Zor kademede {usta:true} aileleri). Cevaplar kayda USTA_LV (4) kademesiyle yazılır (js/seviye.js):
     Usta'da zorlanmak seviyeyi düşürmez, önerilen kademe en çok Zor kalır.
     Yıldızı ve kilidi değiştirmez; USTA_PASS oranında doğru (5'te 4) bölüme usta işareti kazandırır. */
  /* Dalga 1 (2026-12-09, araştırma raporu M-02): bu türlerin 4. kademe dalı Zor'la hiç çakışmıyor; Usta sorusu o daldan
     gelir. Şekil Tablosu ve Şeffaf Kâğıt, Zor kademede {usta:true} ile seçilen ailelerle kalır (USTA_ZOR).
     İlke (Sinan): zorluk hesap yükünden, nesne sayısından ya da ızgara büyüklüğünden değil, düşünme adımından gelir; ek döndürme/ayna yok.
     2026-12-10 sabah: dört tür bekletildi (USTA_BEKLE), 4. kademe dalları Zor'dan fazla düşünme adımı istemiyordu.
     2026-12-10 akşam: üçü yeni ailelerle geri alındı, iki tür eklendi (ölçüm: 2.000 tohumda doğrudan çağrı hatası 0, Zor'la kesişim 0):
       sudoku: iki adımlı (hedefin ilk bakışta en az iki adayı var; önce aynı satır/sütun/kutudaki bir kareyi bulmak gerekir),
       same: iki parçayı kafada birleştirip karşılaştır (6×6, Zor boyu; dizi dalındaki şekil çakışması hatası da giderildi),
       balance: ortak şekilli ve gruplu eğik terazilerle sıralama (üç terazi de gerekli, geçişlilik),
       sym: 5×5'te simetri eksenlerini sayma (0, 1, 2, 4 eşit sıklıkta), analogy: iç-dış yer değişimi (şekil mi, renk mi, ikisi mi).
     memory bekliyor: 4. kademe yalnız 9 nesne (8 yerine). Kazanılmış usta işareti ve 4. kademe cevapları kayıtta durur.
     Dalga 2 (2026-12-15, araştırma raporu M-02'nin "küçük düzeltme" türleri; 4. kademe dalları Usta'ya göre yeniden yazıldı):
       pattern: iki örüntü iç içe (tek ve çift sıralar ayrı şekil, ayrı kural; boşluk iki önceki şekilden çıkar),
       fillgap: 8×8 iki eksenli ayna ya da iki desen üst üste (çapraz şerit + kalıp, çakışan karede üçüncü renk); dönme simetrisi yok,
       cubes: boyu sorulan kutuya tamamlama (kutunun hacmi önce hesaplanır; Zor'daki 27'lik küp ezberden gelir), cevap sayı şeridi,
       fold: her zaman iki katlama ve üç yönlü delik, cipher: gizli ters sıra (2026-12-16'da kalktı, aşağıya bak).
     2026-12-16 (Sinan: "zorluk işlem kalabalığından değil başka bir şeyden gelmeli"; rapor proje dosyalarında usta-zorluk-kaynagi/rapor.md):
       cipher ve code Usta dalları yukarıdaki ilkeyi çiğniyordu (5 şekil + gizli ters yazma; iki basamaklı eldeli işlem). İkisi de küçüldü
       ve birer çıkarım adımı aldı. cipher: geri çöz, eksik eşleşme, özellik şifresi (4 şekil, 3-4 kutu). code: tabloyu örnekten çıkar,
       kapalı kart (hesap yok, üç basamaklı cevap). Yeni Usta dalı yazarken: Zor'dan uzun dizi, büyük ızgara ya da büyük sayı yok;
       ek kural yazıyla değil resimle anlaşılır; her yanlış şık adı konmuş bir düşünme hatasıdır (meta.tuzak).
       cubes: kutu hacmi çarpımı (4 × 3 × 2 = 24, 24 − 11) kalktı, yerine "hiçbir yüzü görünmeyen kaç küp var?" geldi (hesap yok).
       path dokunulmadı: Usta yolu Zor'dan kısa (3-4 parça), zorluk robotun baktığı yöne göre sağ/sol düşünmekten geliyor.
     2026-12-20 (Sinan: "son önerine göre usta turlarını değiştir"): overlay Usta artık 3×3 iki kâğıtta eksik kâğıdı sorar (üç kâğıtlı
       5×5 kalktı; 2026-12-05 "zorluk kalabalıktan gelsin" kararının yerini alır). fold Usta: yönlü delik kalktı, açılmış kâğıttan katlı
       hâl sorulur (tersKat). cipher Zor 5 şekilden 4'e indi.
     2026-12-21 (Enes cipher Usta'nın özellik şifresinde 1/8, geri çöz'de 8/8): özellik şifresi yeniden kuruldu. Sorudaki şekiller
       örneğin hiçbir satırında yok (duran özellik soruda yepyeni), örnek dört sütun, ipucu ve açıklama resimli (q.ipucu). */
  Bilsem.USTA_ZOR = ['matrix', 'overlay'];
  Bilsem.USTA_BEKLE = ['memory'];
  Bilsem.USTA = Bilsem.USTA_ZOR.concat(['stack', 'parts', 'diff', 'code', 'path', 'span', 'sudoku', 'same', 'balance', 'sym', 'analogy', 'pattern', 'fillgap', 'cubes', 'fold', 'cipher']);
  Bilsem.USTA_PASS = 0.8;
  Bilsem.USTA_LV = 4;   // Usta cevabının kayıttaki kademesi
  Bilsem.ustaNeed = (n) => Math.ceil(n * Bilsem.USTA_PASS - 1e-9);
  Bilsem.ustaSpecs = (type, n) => Array.from({ length: n }, () => ({ type: type, level: Bilsem.USTA_ZOR.indexOf(type) >= 0 ? Bilsem.TOP : Bilsem.USTA_LV, usta: true }));
  /* Sayı şeridi (araştırma raporu S-05): Usta sorusunun cevabı sayıysa (bütün şıklar 0 ya da daha büyük tam sayı)
     dört şık yerine 0-9 rakam şeridiyle yazılır; şans başarısı %25'ten %10'un altına iner. Şıklar soruda durur
     (yazılan sayı bir şıkka denk geliyorsa o şık seçilmiş sayılır), ama ekranda gösterilmez. */
  Bilsem.SERIT_MAX = 3;   // en çok basamak (cevabın uzunluğunu ele vermesin diye hep aynı)
  /* q.seritN (ikinci aşama, Sesli Sayılar): Usta dışında da şerit; en çok seritN basamak yazılır. */
  Bilsem.seritMi = (q) => !!(q && (q.seritN || (q.usta && q.options && q.options.length && q.options.every((o) => Number.isInteger(o.value) && o.value >= 0 && o.value < 1000))));
  Bilsem.seritCevap = (q, v) => q.options.findIndex((o) => o.value === v);

  /* Şartnamelerden soru listesi kurar. Aynı soru (qKey) turda iki kez çıkmaz; benzer soru (qSim) mümkün
     olduğunca hiç, olmazsa en uzun aradan sonra tekrar eder. */
  Bilsem.makeRound = function (specs, rng, o) {
    const tries = (o && o.tries) || 24;
    const keys = new Set(), lastSim = new Map(), out = [];
    specs.forEach((sp, i) => {
      let best = null, bestGap = -1, dup = null;
      for (let t = 0; t < tries; t++) {
        let q;
        try { q = Bilsem.generate(sp.type, sp.level, rng, sp.usta ? { usta: true } : undefined); } catch (e) { continue; }
        if (keys.has(Bilsem.qKey(q))) { dup = dup || q; continue; }
        const s = Bilsem.qSim(q), gap = lastSim.has(s) ? i - lastSim.get(s) : Infinity;
        if (gap > bestGap) { best = q; bestGap = gap; }
        if (gap === Infinity) break;
      }
      best = best || dup;
      if (!best) return;
      keys.add(Bilsem.qKey(best));
      lastSim.set(Bilsem.qSim(best), i);
      out.push(best);
    });
    return out;
  };

  if (typeof module !== 'undefined') module.exports = Bilsem;
})(typeof window !== 'undefined' ? window : globalThis);
