/* BİLSEM'in resmî tiplerinden eksik kalanlar: Şekil Şifresi (şifreleme) ve Eşitlik.
   Cevaplar hesaplanır; kural ve eşitlik sistemlerinin tek cevap verdiği üretimde denetlenir. */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q;
  const r1 = S.r1, PAL = S.COLOR_IDS;

  /* ---------- Şekil Şifresi ----------
     Okuma gerektirmez: örnekte her şeklin yerine hangi şeklin yazıldığına bakılır, aynı şifre yeni diziye uygulanır.
     Düzey 3'te şifre aynı şekiller arasında karışır. Örnekte tekrar eden bir şekil bulunur ve örnek tersten okununca tutarlı
     bir şifre vermez; böylece okuma yönü tektir (kural çıkarımı denetlenir).
     Düzey 4 (Usta turu) 2026-12-16'da yeniden yazıldı: gizli ters yazma kalktı (zorluğu düşünmeden değil, beş şekillik
     aramayı ters yönde tekrarlamaktan geliyordu; ters yazma da yalnız yazıyla haber veriliyordu). Usta'da soru küçülür
     (4 şekil, 3-4 kutu) ve bir düşünme adımı ister; üç aile cipherUsta'da. */
  /* Bölümün kendi takımı (alfabe, 12 şekil); karışan çiftler (halka-hedef, dalga-zikzak, çarpı-üç kol) aynı soruya
     girmez (S.pickShapes). Bir soruda en çok 8 şekil gerekir (Orta: 4 giriş + 4 çıkış); çiftlerden biri seçilince
     en çok 9 şekil karışmadan seçilebilir, rastgele 8'li seçimlerin yaklaşık %12'si uygun (300 denemede kesin bulunur). */
  const SHAPE_POOL = S.SET.alfabe;
  /* örnek (ex) ile şifreli satır (coded) için hangi yönün (ters ya da düz) bir eşleme olarak tutarlı olduğu */
  function cipherFits(ex, coded, rev) {
    const m = {};
    for (let i = 0; i < ex.length; i++) {
      const c = coded[rev ? ex.length - 1 - i : i];
      if (m[ex[i]] != null && m[ex[i]] !== c) return false;
      m[ex[i]] = c;
    }
    return true;
  }
  const cipherKey = (seq) => 'c' + seq.map((k) => String.fromCharCode(97 + k)).join('');
  /* Soru resmi: üstte örnek (asıl satır, ok, şifreli mor satır), altta "aynı şifre" ile soru. ust/alt boşsa o satır soru
     kutularıdır: alt boşsa şifreli hâli, ust boşsa (geri çöz) aslı sorulur. */
  function cipherStem(ink, ex, exCode, ust, alt, n, cs) {
    const g = 6, W = Math.max(ex.length, n) * (cs + g) + 16 - g;
    const row = (seq, y, coded) => seq.map((k, i) => S.tile(8 + i * (cs + g), y, cs, coded ? { tone: 'purple' } : {}) + S.figAt(ink(k), 8 + i * (cs + g) + 4, y + 4, cs - 8)).join('');
    const soru = (y) => Array.from({ length: n }, (_, i) => S.qtile(8 + i * (cs + g), y, cs)).join('');
    const place = (k, svg) => '<g transform="translate(' + (W - (k * (cs + g) - g + 16)) / 2 + ' 0)">' + svg + '</g>';       // satırı ortala
    const arrow = (y) => S.arrow(W / 2, y + 1, W / 2, y + 17, { w: S.STIL.W.line, head: 9 });
    const y2 = 20 + cs + 24, y3 = y2 + cs + 32, y4 = y3 + cs + 28;
    const inner = S.label(W / 2, 10, 'şifre', 14) + place(ex.length, row(ex, 20)) + arrow(20 + cs + 4) + place(ex.length, row(exCode, y2, true)) +
      S.label(W / 2, y2 + cs + 22, 'aynı şifre', 14) + place(n, ust ? row(ust, y3) : soru(y3)) + arrow(y3 + cs + 4) + place(n, alt ? row(alt, y4, true) : soru(y4));
    return S.svg(W, y4 + cs + 8, inner, { maxW: Math.min(W * 1.2, 360) });
  }
  const cipherOpt = (ink, n) => (seq) => ({ html: S.svg(n * (46 + 6) + 2, 54, seq.map((k, i) => S.tile(4 + i * 52, 4, 46) + S.figAt(ink(k), 8 + i * 52, 8, 38)).join(''), { cls: 'opt-svg opt-svg-row' }), key: cipherKey(seq) });
  const buyuk = (t) => (t[0] === 'i' ? 'İ' : t[0] === 'ı' ? 'I' : t[0].toUpperCase()) + t.slice(1);

  /* ---------- Şekil Şifresi, Usta (4. kademe) ----------
     İlke: Zor'dan uzun dizi ya da çok şekil yok; soru küçülür, bir çıkarım adımı eklenir. Her yanlış şık adı konmuş bir
     düşünme hatasıdır (meta.tuzak: şık anahtarı -> hata adı) ve asıl tuzaklar şıklarda zorunlu yer alır (Q.finish need).
       geri    : şifreli satır verilir, aslı sorulur (ters çıkarım). Şifre dört şekilde tek halka döner; böylece şifreyi ileri
                 yönde uygulayan şık hiçbir kutuda doğruyla çakışmaz.
       eksik   : dört şekil kendi aralarında karışır ama örnekte yalnız üçünün karşılığı görünür; dördüncüye, alt satırda hiç
                 kullanılmamış tek şekil düşer (iki şekil aynı şekle dönüşmez: eleme).
       ozellik : şifre şeklin kimliğine değil özelliğine bakar (şekil durur renk döner, ya da renk durur şekil döner). Sorudaki
                 şekiller örneğin hiçbir satırında yoktur; kuralı ezberlemek yetmez, genellemek gerekir (soyutlama).
                 2026-12-21'de yeniden kuruldu, ayrıntı cipherOzellik'in başında. */
  function cipherBitir(rng, q, ink, n, answer, tuzak, zorunlu, say) {
    const mk = cipherOpt(ink, n), ak = cipherKey(answer), ad = {}, sira = [];
    tuzak.forEach((t) => { const k = cipherKey(t[1]); if (k !== ak && ad[k] == null) { ad[k] = t[0]; sira.push(t[1]); } });
    q.meta.tuzak = ad;
    return Q.finish(rng, q, mk(answer), sira.map(mk), 4, { need: { ok: (d) => zorunlu.indexOf(ad[d.key]) >= 0, count: say } });
  }
  const degis = (seq, i, v) => { const x = seq.slice(); x[i] = v; return x; };
  const takas = (seq, i) => { const x = seq.slice(); x[i] = seq[i + 1]; x[i + 1] = seq[i]; return x; };

  function cipherGeri(rng) {
    const m = 4, cols = rng.shuffle(S.COLOR_IDS.slice());
    const all = S.pickShapes(rng, SHAPE_POOL, m).map((sh, i) => ({ shape: sh, color: cols[i] })), ink = (k) => all[k];
    let f, ex, exCode, target, coded;
    for (let t = 0; ; t++) {
      if (t > 500) throw new Error('şekil şifresi (geri) üretilemedi');
      const halka = rng.shuffle([0, 1, 2, 3]);
      f = []; halka.forEach((k, i) => { f[k] = halka[(i + 1) % m]; });
      ex = rng.shuffle([0, 1, 2, 3].concat([rng.int(0, m - 1)]));
      exCode = ex.map((k) => f[k]);
      if (cipherFits(ex, exCode, true)) continue;
      target = Array.from({ length: m }, () => rng.int(0, m - 1));
      if (new Set(target).size < 3) continue;
      coded = target.map((k) => f[k]);
      // cevap ya da şifreli satır örnekte hazır durmasın
      if (ex.join('').indexOf(target.join('')) >= 0 || exCode.join('').indexOf(coded.join('')) >= 0) continue;
      break;
    }
    const q = { stem: cipherStem(ink, ex, exCode, null, coded, m, 46) };
    q.prompt = 'Şifrede üstteki şekiller alttaki şekillere dönüşüyor. Bu kez şifreli satır verildi. Hangi şekiller bu satıra dönüşür?';
    q.speech = 'Şifreyi bul. Üstteki şekiller alttaki şekillere dönüşüyor. Bu kez şifreli satır verildi. Hangi şekiller bu satıra dönüşür?';
    const ileri = coded.map((k) => f[k]);
    q.meta = { kind: 'geri', f: f, ex: ex, exCode: exCode, target: target, coded: coded, answer: target, ileri: ileri, all: all };
    const gor = [];
    coded.forEach((c, i) => { if (gor.indexOf(c) < 0) { gor.push(c); } });
    q.explain = 'Bu kez geriye doğru git: şifreli satırdaki her şekli örneğin alt satırında bul, tam üstündeki şekil onun aslıdır. ' +
      buyuk(gor.map((c) => 'şifreli ' + S.name(ink(c)) + ' aslında ' + S.name(ink(f.indexOf(c)))).join(', ')) + '. Cevap: ' + target.map((k) => S.name(ink(k))).join(', ') +
      '. Şifreyi bir kez daha ileri doğru uygulayan şık yanlış.';
    const tuzak = [['ileri', ileri], ['ayni', coded]];
    const kar = [];
    for (let i = 0; i < m; i++) kar.push(['yarim', degis(target, i, ileri[i])], ['yarim', degis(target, i, coded[i])]);   // tek kutuda yönü şaşıran
    for (let i = 0; i < m - 1; i++) if (target[i] !== target[i + 1]) kar.push(['takas', takas(target, i)]);
    return cipherBitir(rng, q, ink, m, target, tuzak.concat(rng.shuffle(kar)), ['ileri'], 1);
  }

  function cipherEksik(rng) {
    const m = 4, cols = rng.shuffle(S.COLOR_IDS.slice());
    const all = S.pickShapes(rng, SHAPE_POOL, m).map((sh, i) => ({ shape: sh, color: cols[i] })), ink = (k) => all[k];
    let f, u, ex, exCode, target;
    for (let t = 0; ; t++) {
      if (t > 500) throw new Error('şekil şifresi (eksik) üretilemedi');
      f = rng.shuffle([0, 1, 2, 3]);
      if (f.some((v, i) => v === i)) continue;
      u = rng.int(0, m - 1);
      const gorunen = [0, 1, 2, 3].filter((k) => k !== u);
      ex = rng.shuffle(gorunen.concat([rng.pick(gorunen)]));
      exCode = ex.map((k) => f[k]);
      if (cipherFits(ex, exCode, true)) continue;
      target = rng.shuffle([u].concat(rng.sample(gorunen, 2), [rng.pick(gorunen)]));   // görünmeyen şekil tam bir kez
      if (ex.join() === target.join()) continue;
      break;
    }
    const answer = target.map((k) => f[k]), p = target.indexOf(u);
    const q = { stem: cipherStem(ink, ex, exCode, target, null, m, 46) };
    q.prompt = 'Dört şekil kendi aralarında yer değiştiriyor. İki şekil aynı şekle dönüşmez. Aynı şifreyle alttaki şekiller nasıl yazılır?';
    q.speech = 'Şifreyi bul. Dört şekil kendi aralarında yer değiştiriyor. İki şekil aynı şekle dönüşmez. Aynı şifreyle, alttaki şekiller nasıl yazılır?';
    q.meta = { kind: 'eksik', f: f, ex: ex, exCode: exCode, target: target, answer: answer, eksik: u, yer: p, all: all };
    const pairs = [], seen = new Set();
    ex.forEach((k) => { if (!seen.has(k)) { seen.add(k); pairs.push(S.name(ink(k)) + ' yerine ' + S.name(ink(f[k]))); } });
    q.explain = 'Örnekte ' + pairs.join(', ') + ' yazılmış. ' + buyuk(S.name(ink(u))) + ' örneğin üst satırında yok. Ama iki şekil aynı şekle dönüşmez: alt satırda hiç kullanılmamış tek şekil ' +
      S.name(ink(f[u])) + '. Öyleyse ' + S.name(ink(u)) + ' yerine ' + S.name(ink(f[u])) + ' yazılır. Cevap: ' + answer.map((k) => S.name(ink(k))).join(', ') + '.';
    // görünmeyen şeklin kutusunda: olduğu gibi bırakan (kimlik) ve başka şeklin karşılığını ikinci kez kullanan (kullanilmis)
    const tuzak = [['kimlik', degis(answer, p, u)]];
    rng.shuffle([0, 1, 2, 3].filter((k) => k !== u && k !== f[u])).forEach((k) => tuzak.push(['kullanilmis', degis(answer, p, k)]));
    const kar = [];
    for (let i = 0; i < m; i++) if (i !== p) [0, 1, 2, 3].forEach((k) => { if (k !== answer[i]) kar.push(['karisik', degis(answer, i, k)]); });
    for (let i = 0; i < m - 1; i++) if (answer[i] !== answer[i + 1]) kar.push(['takas', takas(answer, i)]);
    return cipherBitir(rng, q, ink, m, answer, tuzak.concat(rng.shuffle(kar)), ['kimlik', 'kullanilmis'], 2);
  }

  /* Açıklama ve ipucu resmi: yan yana "şekil → şifreli şekil" çiftleri (soldaki düz, sağdaki mor kutuda; sorudaki gibi). */
  function cipherCiftler(ink, pairs) {
    const s = 40, ok = 28, ara = 20, W = pairs.length * (2 * s + ok) + (pairs.length - 1) * ara + 8;
    const inner = pairs.map((p, i) => {
      const x = 4 + i * (2 * s + ok + ara), x2 = x + s + ok;
      return S.tile(x, 4, s) + S.figAt(ink(p[0]), x + 3, 7, s - 6) + S.arrow(x + s + 6, 4 + s / 2, x2 - 6, 4 + s / 2, { w: S.STIL.W.line, head: 8 }) +
        S.tile(x2, 4, s, { tone: 'purple' }) + S.figAt(ink(p[1]), x2 + 3, 7, s - 6);
    }).join('');
    return S.svg(W, s + 12, inner, { cls: 'ex-svg ex-cift' });
  }

  /* ozellik, 2026-12-21'de yeniden kuruldu. Enes bu soruda 1/8 yaptı (geri çöz 8/8). Eski kuruluşun üç kusuru:
       1. Sorudaki şekillerin en az biri her soruda örneğin şifreli (mor) satırında duruyordu; onu orada bulup yukarı okuyan
          (geri çöz'ün öğrettiği yol) "ters" şıkkına varıyordu. Artık duran özellik soruda yepyeni değerler alır (renk dönüyorsa
          yeni şekiller, şekil dönüyorsa yeni renkler): sorudaki şekiller örneğin hiçbir satırında yoktur, aranacak resim kalmaz.
       2. Dönen özelliğin adımları örnekte dağınıktı. Artık örneğin her sütununda duran özellik gözle görülür biçimde aynıdır
          ve üç adımın üçü de görünür; adımlardan biri iki ayrı şekilde (ya da renkte) tekrar eder: "mavi olan, şekli ne olursa
          olsun, yeşil oluyor". Bu tekrar yüzünden üst ve alt satırın renk (şekil) sayıları da ayrıdır: kural "renkler bir kutu
          yana kaymış" diye okunamaz (üç sütunlu örnekte okunabiliyordu, iki ayrı cevap savunulurdu).
       3. İpucu ve açıklama yalnız yazıydı. Artık ikisi de kuralı resimle gösterir (q.ipucu, q.explain).
     k = duran * 3 + dönen; duran 0-2 örnekte, 3-5 soruda. */
  function cipherOzellik(rng) {
    const renk = rng.chance(0.5), yon = rng.pick([1, 2]), n = 3;
    let sh, co;
    if (renk) { sh = S.pickShapes(rng, SHAPE_POOL, 6); co = S.pickColors(rng, 3); }   // dönen üç renk renk körlüğünde de ayrışır
    else {
      // sorunun üç rengi kendi aralarında ayrışır (şıklar renk sırasıyla da ayrılır); örnekte renk yalnız "aynı kaldı"yı gösterir
      sh = S.pickShapes(rng, SHAPE_POOL, 3);
      const soru = S.pickColors(rng, 3);
      co = rng.shuffle(S.COLOR_IDS.filter((c) => soru.indexOf(c) < 0)).concat(soru);
    }
    const all = [];
    for (let d = 0; d < 6; d++) for (let v = 0; v < 3; v++) all.push(renk ? { shape: sh[d], color: co[v] } : { shape: sh[v], color: co[d] });
    const ink = (k) => all[k], dur = (k) => Math.floor(k / 3), don = (k) => k % 3;
    // a: dönen özelliği a adım, b: duran özelliği kendi üçlüsü içinde (örnek ya da soru) b adım döndür
    const cevir = (k, a, b) => { const d = dur(k); return (Math.floor(d / 3) * 3 + (d % 3 + b) % 3) * 3 + (don(k) + a) % 3; };
    const uygula = (k) => cevir(k, yon, 0);
    // örnek: üç sütunda üç duran değer ve üç adım birer kez; dördüncü sütun bir adımı başka bir duran değerle tekrarlar
    const p = rng.shuffle([0, 1, 2]), x = rng.int(0, 2);
    const ex = rng.shuffle([0, 1, 2].map((d) => d * 3 + p[d]).concat([x * 3 + rng.pick([0, 1, 2].filter((v) => v !== p[x]))]));
    let target;
    for (let t = 0; ; t++) {
      if (t > 500) throw new Error('şekil şifresi (özellik) üretilemedi');
      target = rng.sample([9, 10, 11, 12, 13, 14, 15, 16, 17], n);
      if (new Set(target.map(dur)).size >= 2 && new Set(target.map(don)).size >= 2) break;
    }
    const exCode = ex.map(uygula), answer = target.map(uygula);
    const q = { stem: cipherStem(ink, ex, exCode, target, null, n, 46) };
    q.prompt = 'Örnekte ne değişiyor, ne aynı kalıyor? Aynı şifreyle alttaki şekiller nasıl yazılır?';
    q.speech = 'Şifreyi bul. Örnekte ne değişiyor, ne aynı kalıyor? Aynı şifreyle, alttaki şekiller nasıl yazılır?';
    q.meta = { kind: 'ozellik', donen: renk ? 'renk' : 'sekil', yon: yon, ex: ex, exCode: exCode, target: target, answer: answer, all: all };
    const ad = (v) => renk ? S.COLORS[co[v]].name : S.SHAPES[sh[v]].name;
    // adımlar halka sırasıyla (mavi yeşile, yeşil turuncuya, turuncu maviye), her biri örnekteki bir sütunun resmiyle
    const ilk = don(ex[0]), sira = [ilk, (ilk + yon) % 3, (ilk + 2 * yon) % 3];
    const sutun = sira.map((v) => { const k = ex.find((e) => don(e) === v); return [k, uygula(k)]; });
    const adimlar = sira.map((v) => ad(v) + ' yerine ' + ad((v + yon) % 3));
    const neyi = renk ? 'rengini' : 'şeklini', kalan = renk ? 'şekil' : 'renk', degisen = renk ? 'renk' : 'şekil';
    const yok = renk ? 'Sorudaki şekiller örnekte yok' : 'Sorudaki renkler örnekte yok';   // duran özellik soruda yepyeni
    // açıklama kısa ve resimli (telefonda açıklama kutusu ekranın üçte biri): önce örnekten üç adım, sonra aynı adımlar soruda
    q.explain = 'Bu şifrede ' + kalan + ' aynı kalıyor, yalnız ' + degisen + ' değişiyor: ' + cipherCiftler(ink, sutun) +
      yok + ' ama kural aynı, her birinin yalnız ' + neyi + ' değiştir: ' + cipherCiftler(ink, target.map((k, i) => [k, answer[i]]));
    // ipucu (cevaptan önce): örneğin bir sütunu resimle; neyin değiştiğini ve bir adımı gösterir, öbür iki adım çocuğa kalır
    q.ipucu = yok + '; resmin aynısını arama. Örneğin bir kutusuna bak: ' + cipherCiftler(ink, [sutun[0]]) +
      buyuk(kalan) + ' aynı kalmış, yalnız ' + degisen + ' değişmiş: ' + adimlar[0] + ' gelmiş. Öbür ' + (renk ? 'renkler' : 'şekiller') +
      ' neye dönüşmüş? Sorudaki şekillerin de yalnız ' + neyi + ' değiştir.';
    /* Şıklar iki özellikte dengeli kurulur; yoksa "şekli ya da rengi en çok şıkla ortak olan" doğru çıkardı.
       kare : (duran özellik durur / döner) × (dönen özellik doğru yöne / ters yöne): neyin durduğu ve yön birlikte sınanır.
       ikili: dönen özelliği iki yöne döndüren iki şık + duran özelliği iki yöne döndüren iki şık: hangi özelliğin döndüğü ve yön.
       Duran özellik sorunun kendi üç değeri arasında döner (şıklarda örneğin şekilleri görünmez).
       Her iki düzende de her şık bir başkasıyla şekil sırasını, bir başkasıyla renk sırasını paylaşır (ya da hiçbiri paylaşmaz). */
    const ters = 3 - yon, duzen = rng.pick(['kare', 'ikili']);
    const hepsi = (a, b) => target.map((k) => cevir(k, a, b));
    const tuzak = duzen === 'kare'
      ? [['ters', hepsi(ters, 0)], ['ikisi', hepsi(yon, yon)], ['ikisiTers', hepsi(ters, yon)]]
      : [['ters', hepsi(ters, 0)], ['yanlisOzellik', hepsi(0, yon)], ['yanlisOzellik', hepsi(0, ters)]];
    q.meta.duzen = duzen;
    return cipherBitir(rng, q, ink, n, answer, tuzak, ['ters', 'ikisi', 'ikisiTers', 'yanlisOzellik'], 3);
  }

  B.GEN.cipher = function (rng, level) {
    if (level >= 4) return rng.pick([cipherGeri, cipherEksik, cipherOzellik])(rng);
    const m = [0, 3, 4, 4][level], within = level >= 3;   // within: şifre aynı şekiller arasında dönüşür. Zor 2026-12-20'de 5 şekilden 4'e indi: kademe farkı uzunluktan değil, şekillerin kendi aralarında karışmasından
    const exLen = m + 1, tLen = m;
    // tüm şekiller: 0..m-1 giriş, (within ise aynıları) yoksa m..2m-1 çıkış
    const nSym = within ? m : 2 * m, colors = S.COLOR_IDS;
    const cols = rng.shuffle(colors.slice());
    // yalnız oyunun grubu (gizli işaretler); eskiden hava-doğa resimleri de karışırdı (2026-12-12'de çıktı)
    const all = S.pickShapes(rng, SHAPE_POOL, nSym).map((sh, i) => ({ shape: sh, color: cols[i % cols.length] }));
    let f, ex, target;
    for (let t = 0; ; t++) {
      if (t > 500) throw new Error('şekil şifresi üretilemedi');
      if (within) {
        f = rng.shuffle(Array.from({ length: m }, (_, i) => i));
        if (f.some((v, i) => v === i)) continue;
      } else f = rng.shuffle(Array.from({ length: m }, (_, i) => m + i));
      ex = rng.shuffle(Array.from({ length: m }, (_, i) => i).concat([rng.int(0, m - 1)]));
      target = Array.from({ length: tLen }, () => rng.int(0, m - 1));
      if (new Set(target).size < Math.min(3, m) || new Set(target).size === m && level > 2 && rng.chance(0.4)) continue;
      if (cipherFits(ex, ex.map((k) => f[k]), true)) continue;   // örnek tersten okununca da tutarlı olmasın
      if (ex.join() === target.join()) continue;
      break;
    }
    const exCode = ex.map((k) => f[k]), ink = (i) => all[i];
    const enc = (seq, r) => { const o = seq.map((k) => f[k]); return r ? o.reverse() : o; };
    const answer = enc(target, false);
    const q = { stem: cipherStem(ink, ex, exCode, target, null, tLen, 46) };
    q.prompt = 'Şifrede üstteki şekiller alttaki şekillere dönüşüyor. Aynı şifreyle alttaki şekiller nasıl yazılır?';
    q.speech = 'Şifreyi bul. Üstteki şekiller alttaki şekillere dönüşüyor. Aynı şifreyle, alttaki şekiller nasıl yazılır?';
    q.meta = { kind: within ? 'icinde' : 'iki', rev: false, f: f, ex: ex, exCode: exCode, target: target, answer: answer, all: all, nature: false };
    const pairs = [], seen = new Set();
    ex.forEach((k) => { if (!seen.has(k)) { seen.add(k); pairs.push(S.name(ink(k)) + ' yerine ' + S.name(ink(f[k]))); } });
    q.explain = 'Örnekte ' + pairs.join(', ') + ' yazılmış. Aynı kuralı uygula: ' + answer.map((k) => S.name(ink(k))).join(', ') + '.';
    const key = cipherKey, mk = cipherOpt(ink, tLen);
    const outs = Array.from(new Set(f));
    const muts = [];
    muts.push(enc(target, true));                                   // tersten yazma yanılgısı
    for (let i = 0; i < tLen - 1; i++) if (answer[i] !== answer[i + 1]) { const x = answer.slice(); x[i] = answer[i + 1]; x[i + 1] = answer[i]; muts.push(x); }
    for (let i = 0; i < tLen; i++) outs.forEach((o) => { if (o !== answer[i]) { const x = answer.slice(); x[i] = o; muts.push(x); } });
    const nud = (from) => {
      const x = from.slice(), i = rng.int(0, tLen - 1);
      if (rng.chance(0.4) && i < tLen - 1) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } else x[i] = rng.pick(outs.filter((o) => o !== x[i]));
      return x;
    };
    const wrong = Q.spread(rng, answer, nud, key, { pool: rng.shuffle(muts).slice(0, 4) }).concat(rng.shuffle(muts));
    return Q.finish(rng, q, mk(answer), wrong.map(mk));
  };

  /* ---------- Eşitlik ---------- */
  const MULTI = (counts) => counts.reduce((a, c) => a + c, 0);
  const valueOf = (counts, v) => counts.reduce((a, c, i) => a + c * v[i], 0);
  /* sayı vektörlerini küçükten büyüğe tarar: ürün: tüm (c0..cn) boyları ≤ max toplam */
  function multisets(nT, maxTotal) {
    const out = [];
    const go = (i, left, cur) => {
      if (i === nT) { if (MULTI(cur) > 0) out.push(cur.slice()); return; }
      for (let c = 0; c <= left; c++) { cur.push(c); go(i + 1, left - c, cur); cur.pop(); }
    };
    go(0, maxTotal, []);
    return out;
  }

  /* Eşitlik sistemi sağlam mı: değerler 1..14 arasında tarandığında sorulan sayı tek mi, verilen her satır gerekli mi?
     Sağlamsa satırları sağlayan değer listesini (toplamı en küçük olan başta) döndürür, değilse null. */
  function eqCheck(nT, rows, ask, u) {
    const fits = (rs, vv) => rs.every((r) => valueOf(r.left, vv) === valueOf(r.right, vv));
    const scan = (rs, stopAt) => {
      const as = new Set(), good = [];
      const rec = (i, cur) => {
        if (as.size >= stopAt) return;
        if (i === nT) { if (fits(rs, cur)) { const tt = valueOf(ask, cur); as.add(tt % cur[u] === 0 ? tt / cur[u] : -1); good.push(cur.slice()); } return; }
        for (let x = 1; x <= 14; x++) { cur.push(x); rec(i + 1, cur); cur.pop(); }
      };
      rec(0, []);
      return { as: as, good: good };
    };
    const all = scan(rows, Infinity);
    if (all.as.size !== 1 || all.as.has(-1)) return null;
    // bir satır atılınca cevap hâlâ tekse o satır boşunadır (aynı satırın tekrarı da böyle yakalanır)
    if (!rows.every((_, skip) => scan(rows.filter((__, i) => i !== skip), 2).as.size > 1)) return null;
    return all.good.sort((x, y) => MULTI(x) - MULTI(y));
  }
  const sameSide = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* Kolay ve (uygulamada kullanılmayan) 4. kademe: rastgele eşitlik sistemi. Kolay tek eşitlik, iki şekil.
     4. kademe eski Zor'dur: üç bilinmeyenli iki eşitlik, sadeleştirme ve kesirli oran isteyebilir (3. sınıf için ağır). */
  function eqRandom(rng, level) {
    const easy = level <= 1, nT = easy ? 2 : 3, nRows = easy ? 1 : 2, hi = easy ? 4 : 8;
    const all = multisets(nT, 4);
    for (let t = 0; t < 4000; t++) {
      const v = Array.from({ length: nT }, () => rng.int(1, hi));
      if (new Set(v).size < nT) continue;
      const rows = [];
      for (let r = 0; r < nRows; r++) {
        const left = rng.pick(all.filter((c) => MULTI(c) >= 1 && MULTI(c) <= (easy ? 3 : 4)));
        const rights = all.filter((c) => valueOf(c, v) === valueOf(left, v) && !sameSide(c, left) && !c.some((x, i) => x > 0 && left[i] > 0));
        if (!rights.length) break;
        rows.push({ left: left, right: rng.pick(rights) });
      }
      if (rows.length < nRows) continue;
      const ask = rng.pick(all.filter((c) => MULTI(c) >= 1 && MULTI(c) <= (easy ? 3 : 4) && c.filter((x) => x > 0).length <= (easy ? 1 : 2)));
      const Tn = valueOf(ask, v), cand = [];
      for (let u = 0; u < nT; u++) if (!ask[u] && Tn % v[u] === 0 && Tn / v[u] >= 2 && Tn / v[u] <= 12) cand.push(u);
      if (!cand.length) continue;
      return { nT: nT, rows: rows, ask: ask, unit: rng.pick(cand) };
    }
    throw new Error('eşitlik sistemi üretilemedi');
  }

  /* Orta ve Zor (2026-12-09): zorluk hesaptan değil, yerine koyma adımından gelir. Bütün şekiller birim şeklin tam katıdır;
     kesirli oran ve iki yandan şekil silme yoktur.
     Orta 'zincir': A = B'ler, B = C'ler; A kaç C? (bir yerine koyma, sonra çarpma)
     Zor 'toplam': A ve C ayrı ayrı B cinsinden; sorulan tarafta ikisi birden
         'katman': C = A ile B'ler, A = B'ler; C'yi bulmak için önce A yerine konur
         'cikar' : A ile B birlikte C'ler eder, B = C'ler; A'yı bulmak için B'nin payı çıkarılır
     Şekil sırası: 0 = A, 1 = B, 2 = C. w: her şeklin birim şekil cinsinden değeri (açıklama için). */
  function eqPlan(rng, level) {
    const side = (a, b, c) => [a, b, c];
    const row = (l, r) => (rng.chance(0.5) ? { left: l, right: r } : { left: r, right: l });
    if (level === 2) {
      // önce cevap seçilir (4, 6, 8, 9, 12 eşit olasılıkla), sonra ona uyan zincir: yoksa cevapların yarıdan çoğu 12 olurdu
      const combos = [];
      for (let a = 2; a <= 4; a++) for (let b = 2; b <= 4; b++) for (let c = 1; c <= 3; c++) if (a * b * c <= 12) combos.push([a, b, c]);
      const target = rng.pick([4, 6, 8, 9, 12]), pickC = rng.pick(combos.filter((x) => x[0] * x[1] * x[2] === target));
      const k1 = pickC[0], k2 = pickC[1], m = pickC[2];
      const s1 = k1 === 2 && rng.chance(0.3) ? 2 : 1, s2 = k2 === 2 && rng.chance(0.3) ? 2 : 1;
      return { kind: 'zincir', k1: k1, k2: k2, s1: s1, s2: s2, unit: 2, w: [k1 * k2, k2, 1],
        rows: [row(side(s1, 0, 0), side(0, s1 * k1, 0)), row(side(0, s2, 0), side(0, 0, s2 * k2))], ask: side(m, 0, 0) };
    }
    const kind = rng.pick(['toplam', 'katman', 'cikar']);
    if (kind === 'toplam') {
      const k1 = rng.int(2, 4), k2 = rng.int(2, 4), a = rng.int(1, 2), c = rng.int(1, 2);
      return { kind: kind, k1: k1, k2: k2, unit: 1, w: [k1, 1, k2], rows: [row(side(1, 0, 0), side(0, k1, 0)), row(side(0, 0, 1), side(0, k2, 0))], ask: side(a, 0, c) };
    }
    if (kind === 'katman') {
      const k1 = rng.int(2, 3), j = rng.int(1, 2), c = rng.int(1, 2), a = rng.int(0, 1);
      return { kind: kind, k1: k1, j: j, unit: 1, w: [k1, 1, k1 + j], rows: [row(side(1, 0, 0), side(0, k1, 0)), row(side(0, 0, 1), side(1, j, 0))], ask: side(a, 0, c) };
    }
    // A ile B birlikte 5 C; B = 2 ya da 3 C (üç şekil de farklı ağırlıkta kalsın diye toplam 5)
    const j = rng.int(2, 3), t = 5, a = rng.int(1, 3), b = rng.int(0, 1);
    return { kind: kind, j: j, t: t, unit: 2, w: [t - j, j, 1], rows: [row(side(1, 1, 0), side(0, 0, t)), row(side(0, 1, 0), side(0, 0, j))], ask: side(a, b, 0) };
  }

  B.GEN.equiv = function (rng, level) {
    const planned = level === 2 || level === 3, nT = planned ? 3 : level <= 1 ? 2 : 3;
    // bölümün kendi takımı (hazine): artı, yarım daire gibi işlemle karışan şekil yok
    const shapes = S.pickShapes(rng, S.SET.hazine, nT), colors = rng.sample(PAL, nT);
    const figs = shapes.map((s, i) => ({ shape: s, color: colors[i] }));
    let P, consistent;
    for (let t = 0; ; t++) {
      if (t > 400) throw new Error('eşitlik sistemi üretilemedi');
      P = planned ? eqPlan(rng, level) : eqRandom(rng, level);
      if (planned && new Set(P.w).size < nT) continue;          // iki şekil aynı ağırlıkta olmasın
      const n0 = valueOf(P.ask, planned ? P.w : [1, 1, 1]);
      if (planned && (n0 < 2 || n0 > 12 || MULTI(P.ask) > 4)) continue;
      // sorulan taraf verilen bir satırın aynısıysa cevap o satırdan okunur: en az bir adım düşünmek gereksin
      // (zincirde A = B'ler satırı varken "A kaç C?" sorulabilir: cevap o satırda yazmıyor)
      const reads = (x, y) => sameSide(x, P.ask) && (!planned || y[P.unit] === MULTI(y));
      if (P.rows.some((r) => reads(r.left, r.right) || reads(r.right, r.left))) continue;
      consistent = eqCheck(nT, P.rows, P.ask, P.unit);
      if (consistent) break;
    }
    const rows = P.rows, ask = P.ask, unit = P.unit, small = consistent[0], n = valueOf(ask, small) / small[unit];
    const size = 34, gap = 6;
    const items = (counts) => { const a = []; counts.forEach((c, i) => { for (let k = 0; k < c; k++) a.push(i); }); return a; };
    const width = (list) => list.length * (size + gap);
    const eq = (x, y) => S.label(x, y, '=', 34);
    const maxL = Math.max.apply(null, rows.map((r) => width(items(r.left))).concat([width(items(ask))])), maxR = Math.max.apply(null, rows.map((r) => width(items(r.right))).concat([size + 12 + size + gap]));
    const W = 16 + maxL + 40 + maxR, rowH = size + 18, H = 12 + (rows.length + 1) * rowH;
    let inner = '';
    const drawList = (list, x, y) => list.map((i, k) => S.figAt(figs[i], x + k * (size + gap), y, size)).join('');
    rows.forEach((r, ri) => {
      const y = 10 + ri * rowH;
      inner += drawList(items(r.left), 8 + maxL - width(items(r.left)), y) + eq(8 + maxL + 20, y + size / 2) + drawList(items(r.right), 8 + maxL + 40, y);
    });
    const yq = 10 + rows.length * rowH + 6;
    inner += S.dash('M8 ' + (yq - 8) + 'H' + (W - 8), { soft: true, w: S.STIL.W.thin, dash: '6 6' }) +
      drawList(items(ask), 8 + maxL - width(items(ask)), yq) + eq(8 + maxL + 20, yq + size / 2) + S.qtile(8 + maxL + 40, yq - 3, size + 6) + S.figAt(figs[unit], 8 + maxL + 40 + size + 12, yq, size);
    const q = { stem: S.svg(W, H + 14, inner, { maxW: Math.min(W * 1.25, 420) }) };
    q.prompt = 'Aynı şekiller hep aynı ağırlıkta. Son eşitlikte soru işaretinin yerine kaç tane gelmeli?';
    q.meta = { nT: nT, rows: rows, ask: ask, unit: unit, answer: n, small: small, kind: P.kind || 'serbest' };
    const nm = (i) => S.name(figs[i]), U = nm(unit);
    // "bir X = k Y" (satır iki katıyla verildiyse önce yarıya indirilir)
    const one = (x, k, y, s) => (s > 1 ? s + ' ' + nm(x) + ' = ' + s * k + ' ' + nm(y) + ', yani bir ' + nm(x) + ' = ' + k + ' ' + nm(y) + '. ' : 'Bir ' + nm(x) + ' = ' + k + ' ' + nm(y) + '. ');
    // sorulan taraf, birim şekil cinsinden: "2 A ve 1 C var: 2 × 3 + 4 = 10 B"
    const total = (w) => {
      const parts = [], sum = [];
      ask.forEach((c, i) => { if (c) { parts.push(c + ' ' + nm(i)); sum.push(c > 1 ? c + ' × ' + w[i] : String(w[i])); } });
      if (parts.length === 1 && MULTI(ask) === 1) return 'Cevap ' + n + '.';
      return 'Soruda ' + parts.join(' ve ') + ' var: ' + sum.join(' + ') + ' = ' + n + ' ' + U + '.';
    };
    const prefer = [n + 1, n - 1, n + 2, MULTI(ask)];
    if (P.kind === 'zincir') {
      q.explain = one(0, P.k1, 1, P.s1) + one(1, P.k2, 2, P.s2) + 'Her ' + nm(1) + ' yerine ' + P.k2 + ' ' + U + ' koy: bir ' + nm(0) + ' = ' + P.k1 + ' × ' + P.k2 + ' = ' + P.w[0] + ' ' + U + '. ' + total(P.w);
      prefer.push(P.k1 + P.k2, ask[0] * P.k1, ask[0] * P.k2);          // çarpmak yerine toplamak, tek eşitlikte kalmak
    } else if (P.kind === 'toplam') {
      q.explain = one(0, P.k1, 1) + one(2, P.k2, 1) + total(P.w);
      prefer.push(P.k1 + P.k2, ask[0] * P.k1, ask[2] * P.k2);
    } else if (P.kind === 'katman') {
      q.explain = one(0, P.k1, 1) + 'Bir ' + nm(2) + ' = bir ' + nm(0) + ' ve ' + P.j + ' ' + U + '; ' + nm(0) + ' yerine ' + P.k1 + ' ' + U + ' koy: ' + P.k1 + ' + ' + P.j + ' = ' + P.w[2] + ' ' + U + '. ' + total(P.w);
      prefer.push(ask[2] * P.k1, ask[2] * (P.j + 1), P.w[2]);
    } else if (P.kind === 'cikar') {
      q.explain = one(1, P.j, 2) + 'Bir ' + nm(0) + ' ile bir ' + nm(1) + ' birlikte ' + P.t + ' ' + U + ' ediyor. ' + 'Bunun ' + P.j + ' tanesi ' + nm(1) + '; kalan ' + P.t + ' − ' + P.j + ' = ' + P.w[0] + ' ' + U + ' bir ' + nm(0) + ' eder. ' + total(P.w);
      prefer.push(ask[0] * P.t, ask[0] * P.j, P.t);
    } else {
      // tek eşitlik (Kolay): sorulan şeklin bir tanesi kaç birim eder?
      const r = rows[0], x = ask.findIndex((c) => c > 0), sx = r.left[x] ? r.left : r.right, su = sx === r.left ? r.right : r.left;
      if (level <= 1 && sx[x] === MULTI(sx) && su[unit] === MULTI(su) && su[unit] % sx[x] === 0) {
        const k = su[unit] / sx[x];
        q.explain = one(x, k, unit, sx[x]) + (ask[x] > 1 ? 'Soruda ' + ask[x] + ' ' + nm(x) + ' var: ' + ask[x] + ' × ' + k + ' = ' + n + ' ' + U + '.' : 'Cevap ' + n + '.');
      } else {
        q.explain = 'Şekillere değer verelim: ' + figs.map((f, i) => S.name(f) + ' = ' + small[i]).join(', ') + '. ' +
          rows.map((rr) => valueOf(rr.left, small) + ' = ' + valueOf(rr.right, small)).join(', ') + ' eşitlikleri bu değerlerle doğru. Sorudaki sol taraf ' + valueOf(ask, small) + ' eder; bir ' + U + ' ' + small[unit] + ' olduğu için ' + valueOf(ask, small) + ' ÷ ' + small[unit] + ' = ' + n + ' tane gerekir.';
      }
    }
    return Q.finishNum(rng, q, n, { min: 1, prefer: prefer });
  };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
