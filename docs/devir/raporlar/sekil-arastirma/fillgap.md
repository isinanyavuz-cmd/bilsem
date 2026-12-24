# Desen Tamamlama (fillgap) için şekil araştırması

Tarih: 2026-12-06 · Yalnız araştırma, koda dokunulmadı.

## Kısa sonuç

Uygulamadaki Desen Tamamlama bugün yalnızca **renkli kare mozaik** kullanıyor: boşluk hücrelere tam oturuyor ve şıklar hücre hücre karşılaştırılabiliyor. BİLSEM hazırlık kaynaklarında tarif edilen "resimden kopan parça" soruları ise **sürekli resimler** kullanıyor. Bu resimlerde yaprak, palamut, lale, hedef halkaları, çerçeve köşeleri, büyük bir üçgenin ucu ve boşluğun içinden geçen çizgiler var. Boşluk bu şekillerin ortasından geçiyor ve çocuktan beklenen beceri, parçanın **dört kenarının da komşu çizgilerle birleştiğini** görmek. En büyük eksik bu. Yeni şekillerin çoğu tek bir "kırpma" altyapısıyla eklenebilir (bkz. Uygulama notu).

## 1. Bugün kullanılanlar (js/gen-sinif3.js → buildPattern, B.GEN.fillgap)

- Tahta: 6x6 (Zor'da 8x8) kil kare ızgara (`S.Grid.draw`, `hole`), boşluk 2x2 (8x8'de 3x3).
- Renkler: `S.COLOR_IDS` içinden 2 (Kolay) ya da 3 renk. Şekil, doku ve çizgi yok, yalnız renk.
- Desen türleri:
  - Kolay: `tile` (2x2 kalıp tekrarı), `tile3` (3x3 kalıp)
  - Orta: `tile3`, `diag` (çapraz renk şeritleri)
  - Zor: `mirror` (iki eksende ayna), `half` (tek eksende ayna)
  - En Zor/4. kademe: `rot`, `mirror8`, `rot8` (çeyrek tur dönen ya da aynalı 8x8)
- Çeldiriciler: tek hücresi başka renk olan parçalar, 90/180 derece dönmüş ve aynalanmış parçalar (Zor'da), `Q.spread` ile yayılmış.
- shapes.js'te hazır ama bu türde kullanılmayan şekiller: daire, kare, üçgen, baklava, beşgen, altıgen, yıldız, kalp, artı, ok, ay, damla, yarım daire, dilimli daire, bayrak, L.

## 2. Kaynaklarda bu türde görülen şekil aileleri

| Aile | Nerede görüldü |
|---|---|
| Doğa motifleri: yaprak (sarı, yeşil, turuncu uçlu), palamut, lale | bilsemteknik desen tamamlama örnekleri 1, 2, 4 |
| Hedef (iç içe halkalar), boşluk birkaç hedefin kenarına denk geliyor | bilsemteknik örnek 3 |
| Çiçekli çerçeve / basamaklı bordür köşesi | bilsemteknik örnek 5 |
| Büyük geometrik şeklin ucu + çizgi demetleri (renk değiştiren çizgiler) | bilsemteknik örnek 6 |
| Siyah ya da renkli zemin üstünde motif | bilsemteknik örnek 4 |
| Duvar kâğıdı gibi tekrar eden renkli şekil karoları (kare, yıldız, altıgen, daire, üçgen, beşgen) | bilsemplus örnekler 18-20 |
| "Sürekli desen" (continuous pattern) ve parça-bütün tamamlama | Raven Renkli Matrisler (CPM) Set A, MDPI 2020 makalesi |
| Boşluğa giren çizgi ve renkleri devam ettirme, köşeleri çapa olarak kullanma | NNAT Pattern Completion (en kolay ve en yaygın tür) |
| Buz parçası gibi düzensiz parça-bütün | MentalUP hazırlık kitabı |

Not: Kaynakların hepsi gayriresmî hazırlık içeriği. Resmî soru tipleri yayımlanmıyor (MEB kılavuzu, bkz. proje notu sinav-formati-arastirma).

## 3. Önerilen yeni şekil ve desenler (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut SHAPES/Grid ile birkaç satır, **O** = yeni SVG yolu ya da kırpma altyapısı gerekiyor, **Z** = yeni çizim sistemi.

### 1) Boşluktan geçen düz şeritler / çizgiler
- **Tarif:** Kil tahta üstünde yatay, dikey ya da çapraz renkli şeritler. Boşluk şeritlerin üstüne rastgele (hücreye hizasız) düşüyor. Doğru parçada şeritler kenarlarda kesintisiz devam ediyor.
- **Kademe:** Kolay (tek yön, 2 renk) → Orta (çapraz + farklı kalınlık) → Zor (iki yönlü kafes, ekose).
- **Çizim:** O (şeritler basit `rect`/`path`, kırpma altyapısı gerekir).
- **Çeldirici:** şerit yarım kalınlık kaymış, şerit sırası ters, açı 90° dönmüş.
- **Kaynak:** Raven CPM Set A "continuous pattern"; NNAT ipucu "çizgileri ve renkleri boşluğa devam ettir".
- **Risk:** Düşük. Kayık çeldirici çok ince olursa bu yaş grubu için haksız olur; kayma en az yarım şerit olmalı.

### 2) Yapraklı / çiçekli doğa resmi
- **Tarif:** Zemin üstüne dağılmış kil yapraklar, palamutlar, laleler. Boşluk 2-3 motifin kenarını kesiyor.
- **Kademe:** Orta (2-3 motif, büyük) → Zor (5-6 motif, üst üste binen).
- **Çizim:** O (SHAPES'e `leaf`, `acorn`, `tulip` yolları eklenir; dudak + parlaklık kuralı aynen uyar).
- **Çeldirici:** aynı bölgenin aynalı hâli, bir motifi eksik ya da farklı renkte, komşu bölgeden alınmış parça.
- **Kaynak:** bilsemteknik örnekleri (BİLSEM'e en yakın tarif).
- **Risk:** Sarı/turuncu/yeşil yaprak renkleri renk körü çocukta karışabilir; motif şekli de farklı olmalı (yaprak ≠ palamut).

### 3) Hedef halkaları (iç içe daireler)
- **Tarif:** Tahtada 2-3 farklı büyüklükte hedef (3-4 renkli halka). Boşluk iki hedefin kenarına denk geliyor.
- **Kademe:** Orta → Zor (halka sayısı ve renk sırası farkı çeldiricide).
- **Çizim:** K-O (iç içe `circle` + kırpma).
- **Çeldirici:** halka renk sırası ters, eğrilik yönü ters (aynalı), halka sayısı bir eksik.
- **Kaynak:** bilsemteknik örnek 3.
- **Risk:** Halka sayısı farkı tablette küçük görünürse zor okunur; şıkları büyük tut.

### 4) Şekil karolu duvar kâğıdı
- **Tarif:** Hücre yerine mevcut SHAPES (yıldız, kalp, altıgen, daire, üçgen) renkli dizilerle tekrar ediyor; satırlar yarım adım kaydırılabilir (tuğla düzeni). Boşluk 1-2 şekli tam, komşuları yarım kesiyor.
- **Kademe:** Kolay (hizalı, 2 şekil) → Orta (kaydırılmış satır, 3 şekil) → Zor (şekiller sırayla dönüyor).
- **Çizim:** K (bugünkü `tile` mantığı + `figAt` ile şekil). Kırpmasız ilk sürüm de mümkün.
- **Çeldirici:** doğru şekil yanlış renk, doğru renk yanlış şekil (bilsemplus'taki çeldirici dili), satır kayması yanlış.
- **Kaynak:** bilsemplus desen tamamlama 18-20 ("duvar kâğıdı benzeri desen").
- **Risk:** beşgen-altıgen ve daire-sekizgen küçük boyda karışır; aynı desende birlikte kullanma.

### 5) Puantiye (benekli zemin)
- **Tarif:** Düzenli dizilmiş daireler, satırlar kaydırılmış; bazı beneklerin rengi bir kurala göre değişiyor (her 3. benek turuncu gibi).
- **Kademe:** Kolay → Orta.
- **Çizim:** K.
- **Çeldirici:** benek aralığı ya da renk sırası bir adım kaymış.
- **Kaynak:** doğrudan tarif bulunamadı; Raven "sürekli desen" ve NNAT "renk ve çizgiyi devam ettir" ilkesinin en basit örneği olarak öneriyorum.
- **Risk:** Düşük; Kolay için iyi bir giriş.

### 6) Dalga ve zikzak şeritler
- **Tarif:** Yatay dalga ya da zikzak renkli şeritler (kil şerit). Boşluk dalganın tepesini ya da çukurunu kesiyor.
- **Kademe:** Orta (tek dalga) → Zor (iki farklı dalga boyu üst üste).
- **Çizim:** O (`path` ile sinüs/zikzak).
- **Çeldirici:** faz kayması (tepe yerine çukur), aynalı dalga, şerit rengi sırası ters.
- **Kaynak:** Raven CPM Set A sürekli desen ve "kapanma" (closure) kümesi (MDPI 2020).
- **Risk:** Faz kayması küçükse fark edilmez; en az çeyrek dalga kaydır.

### 7) Büyük şeklin köşesi + çizgi demeti
- **Tarif:** Tahtayı kaplayan iri bir üçgen, daire ya da yıldızın bir köşesi boşluğa giriyor; arka planda renk değiştiren paralel çizgiler var.
- **Kademe:** Orta → Zor.
- **Çizim:** O.
- **Çeldirici:** köşe açısı farklı (sivri/küt), çizgiler yanlış yönde, çizgi rengi geçişi yanlış yerde.
- **Kaynak:** bilsemteknik örnek 6.
- **Risk:** Orta.

### 8) Çerçeve / halı bordürü köşesi
- **Tarif:** Resmin kenarında basamaklı bordür ve köşe süsü (çiçek ya da baklava). Boşluk bir köşeye ya da kenarın ortasına düşüyor; köşede bordür 90° dönüyor.
- **Kademe:** Zor.
- **Çizim:** O-Z (köşe dönüşü için bordür parçasını 4 kez döndürmek gerekir; `Grid.rot` mantığıyla aynı).
- **Çeldirici:** kenar parçası (köşe yerine), yanlış yöne dönmüş köşe.
- **Kaynak:** bilsemteknik örnek 5.
- **Risk:** Yön karışıklığı. Bugünkü `rot`/`mirror` desenlerine iyi bir somut karşılık.

### 9) Üçgen bölmeli kareler (yorgan karoları)
- **Tarif:** Her hücre çaprazdan iki renge bölünmüş; hücreler dönerek baklava, ok, rüzgârgülü gibi büyük şekiller oluşturuyor.
- **Kademe:** Orta → Zor.
- **Çizim:** K (bugünkü Grid'e hücre türü + yön eklenir; kırpma gerekmez).
- **Çeldirici:** bir hücrenin köşegeni ters yönde, parça aynalı.
- **Kaynak:** doğrudan doğrulanmış kaynak yok; mevcut mozaiğin bir adım ötesi olarak öneriyorum.
- **Risk:** Düşük, mevcut altyapıya en kolay eklenen seçenek.

### 10) Büyüyen düzen
- **Tarif:** Daireler ya da kareler soldan sağa (veya merkezden dışa) adım adım büyüyor; boşlukta bir ara boyut eksik.
- **Kademe:** Zor.
- **Çizim:** K.
- **Çeldirici:** bir adım büyük ya da küçük boy.
- **Kaynak:** bilsemteknik ipucu ("büyüyen bir düzen arayın"); bilsemplus boyut alt türü (6-8).
- **Risk:** Boy farkı en az %20 olmalı.

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- **Renk körlüğü:** Erkek çocukların yaklaşık 12'de 1'i (%8) renk görme eksikliği yaşıyor (Eduqas). Bugünkü fillgap **yalnız renge dayanıyor** ve palette kırmızı ile yeşil birlikte var. Öneri: aynı desende kırmızı-yeşil (ve turuncu-yeşil) çiftini kullanma; yeni desenlerde renk yerine ya da renge ek olarak şekil, yön ve doku farkı ver. Çocuğun renk görmesi bilinmiyor; basit bir Ishihara benzeri kontrol yapılabilir.
- **Benzer şekil çiftleri:** beşgen-altıgen, daire-sekizgen, baklava-kare (45°), ay-damla küçük boyda karışır. Aynı desende ve aynı şık takımında birlikte kullanma.
- **Okuma:** Önerilerin hiçbiri yazı gerektirmiyor.
- **Ayna ve dönüş:** bu yaş grubu için aynalı çeldirici Orta'da tek eksenle başlamalı; çift eksen ve çeyrek tur Zor'a kalmalı (bugünkü kademe düzeniyle uyumlu).

## 5. Uygulama notu

1. **Kırpma tabanlı parça altyapısı:** Bütün resim bir kez SVG olarak çizilir. Soru görselinde boşluk bölgesi sarı kesik çizgili kutuyla örtülür. Şıklar aynı çizimin `clipPath` ile kırpılmış kopyalarıdır: doğru konum, kaydırılmış konum, aynalanmış ya da dönmüş kırpım, bir öğesi silinmiş kopya. Böylece öneri 1, 2, 3, 6, 7 ve 8 aynı kodu paylaşır. Kil dudağı ve parlaklık zaten çizimin içinde olduğu için kırpılınca bozulmaz.
2. **İlk adım için en ucuz üçlü:** 4 (şekil karolu duvar kâğıdı), 9 (üçgen bölmeli kareler), 5 (puantiye). Bunlar bugünkü Grid ve SHAPES ile kırpmasız yapılabilir. Sonra kırpma altyapısı ve 1, 3, 2.
3. **Sızıntı denetimi:** Kaydırılmış kırpım çeldiricileri doğru parçaya çok benzer; `tests/sizinti.test.js` birleşik tahmincisine "en ortadaki konum" ve "en çok öğe" ipuçları eklenmeli. Çeldirici adayını 3'ten fazla ver ki `Q.finish` dengeleyebilsin.
4. **Yeni SHAPES:** `leaf`, `acorn`, `tulip` (doğa resmi için) ve isteğe bağlı `octagon`. Renk kodu yalnız `S.*` üzerinden (tests/stil.test.js).
5. Deneme modunda (`html.exam-on`) dudak ve parlaklık gizlendiği için ince şeritler düz görünür; şerit kalınlığı en az `W.line` olmalı.

## Kaynaklar

- bilsemteknik, Desen tamamlama örnekleri ve ipuçları: https://bilsemteknik.com/bilsem-sorulari/desen-tamamlama
- bilsemteknik, BİLSEM soru tipleri ("resimden kopan parçayı bul"): https://bilsemteknik.com/bilsem-sorulari
- bilsemplus, Desen tamamlama alt türleri ve 20 örnek: https://www.bilsemplus.com/blog/desen-tamamlama-sorulari
- Fenomen Çocuk, Görsel Algı 3. sınıf BİLSEM denemesi (desen tamamlama yönergesi): https://fenomencocuk.com/wp-content/uploads/2023/06/Gorsel-Algi-3.-Sinif-Bilsem.pdf
- MentalUP, BİLSEM hazırlık kitabı (parça-bütün, buz parçası): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- MentalUP, BİLSEM soru türleri ("Hangi parça bütünü tamamlar?"): https://www.mentalup.net/blog/bilsem-sinav-sorulari
- Raven Renkli Matrisler, çocuklarda madde kümeleri (sürekli desen, kapanma): https://www.mdpi.com/2076-3425/10/11/877
- Raven's Progressive Matrices genel biçim: https://en.wikipedia.org/wiki/Raven%27s_Progressive_Matrices
- NNAT Pattern Completion ipuçları: https://michael-kagan-ul06.squarespace.com/blog/nnat-pattern-completion
- NNAT bölümleri: https://www.testingmom.com/tests/nnat-test/nnat-sections/
- Renk körlüğü ve sınıf önerileri: https://www.eduqas.co.uk/articles/colour-blindness-in-the-classroom-5-ways-to-help-learners-with-cvd/

Not: Editör Yayınevi örnek PDF'leri bu ortamdan açılamadı, rapora alınmadı. Kaynakların çoğu görselleri metin olarak vermediği için şekil tarifleri yazılı çözümlerden çıkarıldı.
