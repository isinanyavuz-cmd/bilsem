# Parça Birleştirme (parts) için şekil araştırması

Hazırlayan: Claude, 2026-12-06. Yalnız araştırma; kodda değişiklik yok. Repo durumu: main 3535471.

## 1. Bugün türde ne var

Kaynak: `js/gen-parca.js` (`B.GEN.parts`).

- **Tek şekil ailesi: kare ızgaralı polyomino.** Bütün şekil, ızgarada büyüyen bitişik karelerden oluşuyor; parçalar onun bölünmesi. Her kare `S.block` ile kil kutucuk.
- **Renkler:** parçalar kırmızı / sarı / yeşil / turuncu, bütün (şıklar) hep mor.
- **Kademeler:** Kolay 3×3 ızgara, 5-6 kare, 2 parça. Orta 4×4, 7-8 kare, 2 parça. Zor 4×4, 8-10 kare, 2 parça döndürülmüş. 4. kademe 5×5, 10-12 kare, 4 parça döndürülmüş.
- **Çeldiriciler:** aynı kare sayısında, bir iki karesi oynatılmış şekiller. Çözücü (`tiles`) parçaları döndürüp **aynalayarak** da dener (`variants` içinde `flip` var).
- **Soru biçimi tek yönlü:** "Parçalar birleşince hangi şekil olur?" (parça → bütün).

Kısacası tür şu an tek bir görsel dil kullanıyor: dik açılı kareler. Eğik kenar, eğri kenar, resim ya da renk deseni yok.

## 2. Araştırmada ne bulundu

- **BİLSEM tarafı:** Sınav içeriği resmî olarak gizli. Gayriresmî hazırlık sitelerinde üç ilgili biçim geçiyor (ilkokuldijital 3. sınıf atölyesi):
  - Parça–Bütün: büyük şeklin eksik parçasını bul, kalan karelere ve **renklere** bak.
  - Parçaları Birleştir: hedef ızgarayı **döndürerek ama aynalamadan** tam dolduran parça grubunu seç.
  - Eksik Görseli Bul: kenardaki **çizgileri sürdüren** parçayı seç.
  - Ayrıca MentalUP BİLSEM kitabında buz parçalarıyla "boşluğa uyan parça" sorusu var (s. 11).
- **Benzer testler:**
  - NNAT Spatial Visualization (2. sınıftan başlıyor): iki desen üst üste gelince ne olur. Bu, bizdeki "overlay" türüne daha yakın.
  - Minnesota Paper Form Board: dağınık parçalar verilir, beş bütün şekilden hangisini oluşturdukları sorulur. Bizim türün birebir yetişkin karşılığı.
  - KABC-II Triangles: üçgen parçalarla resimdeki deseni kurma.
  - WISC Object Assembly ve SON-R Puzzles: kesilmiş bir **resmi** birleştirme.
- **Gelişim araştırması (Clements & Sarama, şekil birleştirme öğrenme yolu):**
  - Çocuk önce deneme yanılmayla parça yerleştirir.
  - "Şekil Birleştirici" düzeyinde açı ve kenar uzunluğuna bakarak önceden kestirir, bilerek döndürür ve çevirir.
  - Sonra bir parça grubunu başka grupla değiştirebilir ("2 üçgen = 1 eşkenar dörtgen").
  - Bulmacalar iç çizgili taslaktan iç çizgisiz siluete doğru zorlaşır.
  - Bu yaş grubu ikinci-üçüncü düzeyde. Yani eğik kenarlı (üçgen, yamuk) parçalar ve "aynı yeri başka parçalarla doldurma" fikri bu yaşa uygun.
  - Cambridge özeti ayrıca yalnız çokgen değil **eğri kenarlı şekillerle** de çalışılmasını öneriyor.
- **2-3. sınıf matematik:** Desen bloklarıyla altıgen kurma, okul müfredatında 2-3. sınıf etkinliği. Altıgen 2 yamuk, 3 eşkenar dörtgen ya da 6 üçgen ediyor. İki eş dik üçgen dikdörtgen ediyor, kare ile üçgen ev (beşgen) ediyor.

## 3. Önerilen yeni şekiller ve biçimler (öncelik sırasıyla)

"Çizim" sütunu, şeklin js/shapes.js kil diliyle (dudak + gövde + parlaklık, kenar dolgunun koyusu) SVG'de ne kadar kolay çizileceğini gösteriyor.

| # | Ad | Kısa tarif | Kademe | Çizim | Kaynak |
|---|---|---|---|---|---|
| 1 | **Yarım kareli parçalar** | Kare ızgarada bazı hücreler köşegenden kesik yarım kare (dik üçgen). Parçalar kare + yarım kare karışımı, bütünde eğik kenar oluşur. Örnek: iki yarım kare bir kare, ya da büyük bir üçgen eder. | Orta, Zor | Orta. `S.block` yerine çokgen kil yardımcısı gerekir (`S.polyBlock`: dudak + gövde + parlaklık). Çözücü yarım hücreyle (4 dik üçgen yönü) genişletilir. | Clements & Sarama (ERIC ED594902); Stanford PreK Math, Spatial Relations |
| 2 | **Desen blokları (üçgen ızgara)** | Eşkenar üçgen, eşkenar dörtgen, yamuk, altıgen. Soru: "Bu iki yamuk birleşince hangisi olur?" Şıklarda altıgen, paralelkenar, büyük üçgen, yamuk. | Kolay (2 parça), Orta (3 parça, karışık) | Orta. Üçgen ızgara koordinatı ve 60°'lik döndürme gerekir. Çokgenler basit. | Kentucky Hexagon Challenge (2-3. sınıf); Illustrative Math 2. sınıf 6. ünite 6. ders |
| 3 | **Eksik parçayı bul (bütün → parça)** | Bütün şekil verilir, içinde bir parçanın yeri sarı kesikli boşluk. Hangi parça boşluğu doldurur? Mevcut polyomino motoru aynen kullanılır, yalnız soru yönü ters. | Kolay, Orta | Kolay. Var olan `drawCells` + `S.qtile`/ghost yeterli. | ilkokuldijital "Parça–Bütün"; MentalUP BİLSEM kitabı s. 11 |
| 4 | **Hangi parça grubu? (hedef → parça seti)** | Bütün (mor) verilir, her şıkta 2-3 renkli parça var. Hangi grup bütünü tam doldurur? Zor'da kural: "çevirmeden (aynalamadan) döndürebilirsin." | Orta, Zor | Kolay-orta. Şık başına küçük parça çizimi, `tiles` çözücüsü hazır. | ilkokuldijital "Parçaları Birleştir"; Minnesota Paper Form Board |
| 5 | **Daire dilimleri** | Yarım daire, çeyrek daire, üçte bir dilim. Örnek: iki yarım daire bir daire eder, iki çeyrek daire bir yarım daire eder. Çeldiriciler: elips, yanlış yönlü yarım daire, boşluklu daire. | Kolay | Kolay. `S.SHAPES` içinde `semi` ve `pac` zaten var, yay (arc) yolu basit. | Cambridge Espresso 46 (eğri kenarlı şekiller); Minnesota Paper Form Board |
| 6 | **Kesilmiş tanıdık şekil** | Kalp, yıldız, ay, damla, ok gibi `S.SHAPES` şekli düz ya da kırık bir çizgiyle 2-3 parçaya kesilir. Parçalar dağınık ve döndürülmüş verilir, şıklarda farklı şekiller ya da yanlış birleşmiş hâlleri var. | Kolay (2 parça, döndürmesiz), Orta (3 parça, döndürülmüş) | Kolay-orta. Var olan yol + `clipPath` ile iki yarım. Kil dudağı clip'e uymalı. | WISC Object Assembly (closer.ac.uk); SON-R Puzzles; Minnesota Paper Form Board |
| 7 | **Renk desenli parçalar** | Polyomino ama her kare kendi renginde. Bütünün renk deseni de şıklarda görünür: hem biçim hem renkler tutmalı. Çeldiricide biçim doğru, bir karenin rengi yanlış. | Orta, Zor | Kolay. Mevcut `drawCells` hücre başına renk alır. | ilkokuldijital "Parça–Bütün" (kalan karelerin renkleri); Cambridge Espresso 46 (Color Code çalışması, 6-9 yaş) |
| 8 | **Basit tangram siluetleri** | 2-4 tangram parçası: büyük/küçük ikizkenar dik üçgen, kare, paralelkenar. Hedefler: kare, büyük üçgen, ev, ok, balık, mum. Zor'da şıklar iç çizgisiz siluet. | Orta (2-3 parça), Zor (4 parça, iç çizgisiz) | Orta. Üçgen ve paralelkenar çokgeni kolay. 45°'lik döndürmeler ve çözücü için ayrıca hesap gerekir; ilk sürümde elle hazırlanmış küçük bir siluet listesi daha güvenli. | Transum Tangram Challenge; NRICH Square Tangram (7-11 yaş) |
| 9 | **Yapboz (girinti-çıkıntılı) parçalar** | Klasik yapboz parçası: kenarlarda yuvarlak çıkıntı ve girinti. 2×2 yapbozun bir parçası boş, hangi parça girer? Çeldiricilerde çıkıntı yanlış kenarda ya da girinti yerine çıkıntı. | Orta | Orta. Kenar başına 3 durumlu (düz / çıkıntı / girinti) yol üreteci yazılır. | UMSL görsel algı (Form/Split Form Puzzle, Slotted Puzzle); MentalUP s. 11 |
| 10 | **Çizgisi süren parça** | Kil kartta birkaç renkli çizgi ve bant var, bir kare parça eksik. Hangi parça çizgileri kesintisiz sürdürür? | Orta, Zor | Kolay. Düz ve kırık çizgiler; `S.rope`/`S.dash` benzeri. | ilkokuldijital "Eksik Görseli Bul" |
| 11 | **Pentomino ailesi + aynalama yasağı** | 4. kademede I, L, T, S, U, P gibi ünlü pentominolar. Kural "döndürebilirsin, ters çeviremezsin" olur. Çeldirici, parçalardan biri ayna hâliyle kullanılırsa döşenebilen şekil olur. | Zor (4. kademe) | Kolay. Mevcut motor; `variants` için `flip` kapatma seçeneği eklenir. | NRICH World of Tan 25 (pentominolar); ilkokuldijital (döndürme var, ayna yok) |
| 12 | **Kare + üçgen klasik birleşimleri** | İki büyük parça: kare + üçgen = ev; iki dik üçgen = dikdörtgen, büyük üçgen ya da paralelkenar. Hepsi aynı iki parçadan farklı yerleşimle çıktığı için çeldiriciler çok doğal. | Kolay | Kolay. 4-5 köşeli çokgen. | Stanford PreK Math, Spatial Relations; Illustrative Math 2. sınıf |

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- **Okuma yok:** Önerilerin hepsi resimle anlaşılıyor. Aynalama yasağı (öneri 11) için yönerge yerine soru üstünde küçük bir "↻ evet / ⇋ hayır" simgesi önerilir.
- **Renk körlüğü:** Bugünkü parça renkleri kırmızı ile yeşil. Kırmızı-yeşil renk körlüğünde ikisi karışır. Bugün parçaların biçimi farklı olduğu için sorun küçük, ama öneri 7 (renk desenli parça) **yalnız renge dayanırsa** riskli. Önerim:
  - Kırmızı ile yeşili aynı soruda kullanma.
  - Ya da hücrelere renkle birlikte küçük bir işaret koy (nokta, çizgi, yıldız).
  - Mavi-sarı-turuncu-mor arasından seçmek daha güvenli.
- **Benzer şekil çiftleri:**
  - Eşkenar dörtgen ile kare (45° döndürülmüş kare) karışır. Desen bloklarında eşkenar dörtgenin dar açısı belirgin olmalı.
  - Yamuk ile paralelkenar karışır.
  - Yarım daire ile çeyrek daireyi boyut farkı ayırır, şıklarda ikisini aynı büyüklükte gösterme.
  - Tangramda büyük ve orta üçgeni boyut farkı ayırır, aynı soruda ikisini birden kullanma (Orta'da).
- **Ayna parçalar:** L/J ve S/Z pentominoları çocukların en çok karıştırdığı çiftler. Bu yüzden yalnız Zor'da ve kural açıkça gösterilerek kullanılmalı.
- **Şık sızıntısı (projede bilinen konu):**
  - Eğik ve eğri kenarlı şekillerde "doğru şık en derli toplu olandır" ipucu tekrar doğabilir. Mevcut `small` (derli toplu çeldirici) mantığı korunmalı.
  - tests/sizinti.test.js yeni alt türlere de uygulanmalı.
  - Çeldirici adayı 3'ten fazla verilmeli ki Q.finish dengeleyebilsin.

## 5. Uygulama notu (öneri, yapılmadı)

- **İlk dalga, en az kod:** 3 (eksik parça), 4 (hangi grup), 7 (renk desenli), 11 (aynalama yasağı). Dördü de mevcut polyomino motoruyla yapılır, yeni çizim gerektirmez. Türü dört soru biçimine çıkarır.
- **İkinci dalga, yeni çizim gerekir:** 1 (yarım kare), 5 (daire dilimleri), 6 (kesilmiş tanıdık şekil), 12 (kare + üçgen).
  - Ortak altyapı: js/shapes.js'e çokgen ya da yol alan bir kil yardımcısı (`S.polyBlock(points|d, renk)`, dudak + gövde + parlaklık).
  - Renk kodu `gen-*.js` içine yazılmaz (tests/stil.test.js).
- **Üçüncü dalga:** 2 (desen blokları, üçgen ızgara), 8 (tangram), 9 (yapboz), 10 (çizgi süren). Bunlar ayrı geometri ya da elle hazırlanmış liste ister.
- **Kademe önerisi:**
  - Kolay: 5, 12, 6 (döndürmesiz), 3.
  - Orta: 1, 2, 7, 9, 10, 4.
  - Zor ve 4. kademe: 8 (iç çizgisiz), 11, 4 (aynalama yasaklı).
- **Deneme modu:** `html.exam-on` dudak ve parlaklığı gizliyor. Yeni çokgen yardımcısı da `bz-lip` / `bz-gloss` sınıflarını kullanmalı.

## 6. Kaynaklar (açılıp içeriği doğrulananlar)

- ilkokuldijital, 3. Sınıf BİLSEM atölyesi (Parça–Bütün, Parçaları Birleştir, Eksik Görseli Bul tarifleri): https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- MentalUP, BİLSEM'e Hazırlık Kitabı 1-4. sınıf (s. 11 eksik parça): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- Minnesota Paper Form Board Test (dağınık parçalar → beş bütünden biri): https://en.wikipedia.org/wiki/Minnesota_Paper_Form_Board_Test
- Kaufman Assessment Battery for Children (Triangles alt testi): https://en.wikipedia.org/wiki/Kaufman_Assessment_Battery_for_Children
- SON-tests (Puzzles, Mosaics): https://en.wikipedia.org/wiki/SON-tests
- WISC-III Object Assembly (CLOSER): https://closer.ac.uk/cross-study-data-guides/cognitive-measures-guide/explore/alspac/age8/wisc-iii/object-assembly
- NNAT soru türleri (Spatial Visualization 2. sınıftan itibaren): https://testprep-online.com/nnat-question-types
- TestingMom NNAT 2. sınıf örnekleri: https://www.testingmom.com/tests/nnat-test/nnat-by-grade-level/nnat-2nd-grade-practice-test/
- Clements & Sarama, şekil birleştirme öğrenme yolu (ERIC ED594902): https://files.eric.ed.gov/fulltext/ED594902.pdf
- Cambridge Mathematics, Espresso 46 – Building and breaking 2D and 3D shapes: https://www.cambridgemaths.org/Images/espresso_46_building_and_breaking_2d_and_3d_shapes.pdf
- Stanford PreK Math, Spatial Relations (desen bloklarıyla birleştirme ve ayırma): https://prek-math-te.stanford.edu/node/79
- Kentucky, Hexagon Challenge (2-3. sınıf): https://education.ky.gov/curriculum/conpro/Documents/Hexagon_Challenge_English.pdf
- Illustrative Mathematics, 2. sınıf 6. ünite 6. ders: https://im.kendallhunt.com/k5/teachers/grade-2/unit-6/lesson-6/lesson.html
- NRICH, Square Tangram (7-11 yaş): https://nrich.maths.org/5528
- NRICH, World of Tan 25 – Pentominoes: https://nrich.maths.org/14194
- Transum, Tangram Challenge: https://www.transum.org/Software/Tangrams/Challenge.asp
- UMSL, görsel algı değerlendirme notları (Form/Split Form Puzzle, Slotted Puzzle): https://www.umsl.edu/~garziar/visualperception3.htm

Not: BİLSEM'in kendi soru örnekleri resmî olarak yayımlanmıyor. Yukarıdaki BİLSEM bağlantıları gayriresmî hazırlık kaynakları. bilsemgk.com deneme sayfaları açılmadığı için listeye alınmadı.
