# Üst Üste Çizgiler (stack): şekil araştırması

Tarih: 2026-12-06 · Kod: main 3535471 · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün ne kullanılıyor

`js/gen-spatial.js` içindeki `B.GEN.stack`:

- **Tek nesne ailesi:** kil ip (`S.rope`): koyu kenar + renk + parlaklık. Çizgiler çerçevenin bir kenarından öbürüne gider, hepsi birbirini keser.
- **Çizgi biçimleri:** düz (Kolay, Orta); dalga, zikzak veya yay (Zor, tek biçim); dördü karışık (En Zor/4. kademe).
- **Sayı:** Kolay 4, Orta 5, Zor 6, 4. kademe 6 çizgi.
- **Renk:** 6 renkten (kırmızı, mavi, sarı, yeşil, mor, turuncu) seçiliyor. Çizgiyi tanımanın **tek yolu renk**.
- **Sorular:** en alttaki / en üstteki; alttan/üstten n'inci; 4. kademede "X'in hemen üstündeki/altındaki" ve "X'in üstünden/altından kaç çizgi geçiyor" (sayı cevap).
- **Şıklar:** kısa çizgi örneği + **renk adı yazısı** (`opt-cap`).

Kısacası tür tek bir görsel aileye (ip) ve tek bir soru kalıbına (sıra) dayanıyor; görünümü renk dışında değişmiyor.

## 2. Araştırmada ne bulundu

- **Türkçe BİLSEM kaynakları:** Taranan hazırlık sayfalarında (xyzakademi konu listesi, MentalUP, bankasinavlari görsel soruları, Editör yayınevi örnekleri) "üst üste konma sırası" diye ayrı bir başlık bulunamadı. En yakın başlıklar "perspektif/küpler" ve "şekil birleştirme". Yani bu tür BİLSEM'de doğrulanmış bir çekirdek tip değil; görsel dikkat ve uzamsal akıl yürütme egzersizi olarak değerli.
- **Asıl zengin kaynak Bebras / Beaver Computing Challenge** (bilgi-işlemsel düşünme yarışması). Tam olarak bu mantığı (kim kimin üstünde, hangi sırayla kondu) **3-4. sınıf (Years 3+4) kolay** soruları olarak kullanıyor: paralar, damgalar, robot parçaları, sofra, duvar kâğıdı, çubuklar.
- **Bulmaca siteleri:** Math is Fun ve Puzzle-a-Day'de 4 ve 8 eş kare kâğıdın konma sırası.
- **Etkinlik kartları:** "Layered Shapes" (daire, kare, üçgen, eşkenar dörtgen, beşgen, yıldız üst üste; satırdaki şekil sütundakinin üstünde olan kartı bul).
- **Ergoterapi / görsel algı:** "overlapping figures" (iç içe geçmiş şekillerden birinin dış çizgisini izle) ilkokul çağı için önerilen figür-zemin etkinliği.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut yardımcılarla hemen (`S.SHAPES`, `S.tile`, `S.rope`), **O** = yeni küçük yardımcı, **Z** = yeni çizim seti gerekir.

| # | Ad | Tarif | Kademe | Çizim | Kaynak |
|---|---|---|---|---|---|
| 1 | **Üst üste kâğıt kareler** | Aynı boy, farklı renk 3-6 kare kâğıt, kaydırılarak üst üste. "En alttaki kâğıt hangisi?" / "İlk hangisi kondu?" | Kolay (3) → Zor (6, döndürülmüş kareler) | K (`S.tile` dolgusu; boyama sırası = yığın sırası) | Math is Fun Overlapping Squares, Placing Sheets; Puzzle-a-Day; Bebras Painting wallpaper |
| 2 | **Karışık geometrik kartlar** | Daire, üçgen, kare, yıldız, altıgen, kalp aynı resimde üst üste. Şekil + renk birlikte farklı olduğundan renk körü çocuk da çözer. | Kolay (3 şekil) → Orta (5) | K (`S.SHAPES` d yolları hazır) | Layered Shapes etkinliği (Etsy, Chanafavors) |
| 3 | **Üst üste paralar / düğmeler** | Eş daireler üçgen ya da sıra hâlinde dizilmiş, her biri en az birine biniyor. "İlk konan para hangisi?" | Kolay → Orta | K (daire + kil dudak, içine küçük simge/çizgi deseni) | Bebras 2022 R1 Coin Triangle (3-4. sınıf, kolay) |
| 4 | **Mikado çubukları** | İpin yerine kalın, uçları yuvarlak tahta çubuklar. Soru: "Hiçbir çubuğu oynatmadan hangisini alabilirsin?" (= en üstteki) veya "Çubuklar hangi sırayla toplanır?" (sıra şıkları). | Orta → Zor | K (`S.rope` daha kalın, kısa, dış kenara değmeyen; çubuk uçlarına renk bandı) | Beaver Computing Challenge 2022 Pick Up Sticks; Wikipedia Pick-up sticks |
| 5 | **Ters soru: sıradan resme** | Üstte 3-4 parçanın konma sırası gösterilir (1→2→3 sırası şıklar gibi küçük resimlerle, yazısız); "Hangi resim çıkar?" Şıklar aynı parçaların farklı katmanlaşmış hâlleri. | Orta → Zor | K/O (aynı sahneyi farklı boyama sırasıyla çizmek yeter) | Bebras 2021 R2 Drawing A Robot (3-4. sınıf, kolay) |
| 6 | **Damga / çıkartma resmi** | Kalp, yıldız, bulut, ay gibi kil çıkartmalar üst üste basılmış. "İlk basılan damga hangisi?" | Kolay → Orta | K (`S.SHAPES` heart, star, moon, drop) | Bebras 2022 R1 Stamping; Bebras 2020 R2 Stamps (3-4. sınıf) |
| 7 | **Kurdeleler (geniş şerit)** | İnce ip yerine geniş, köşeli bant; kesişme kenarı çok net görünür. Kolay kademenin ip yerine geçebilir (görmesi en kolay olan). | Kolay | K (`S.rope` geniş + kare uç) | Paper weaving "over-under" (İrlanda 2. sınıf görsel sanatlar) |
| 8 | **Sofra katmanları** | Masa örtüsü, amerikan servis, tabak, peçete, kaşık. "En son ne kondu?" Gerçek hayat nesnesi, okuma gerektirmez. | Orta | Z (5-6 yeni kil nesne çizimi) | Bebras 2016 Setting the Table (3-4. sınıf) |
| 9 | **Dokuma deseni** | 3 yatay + 3 dikey şerit örülmüş; bir kesişme boş bırakılır, "Buraya hangisi gelmeli?" (alt-üst-alt düzenini sürdür). Desen + yığın karışımı. | Zor | O (ızgarada iki yönlü şerit, kesişmede kim üstte) | Paper weaving over-under kaynakları |
| 10 | **Olamaz resmi (döngü)** | Üç şerit: A, B'nin; B, C'nin; C, A'nın üstünde (gerçek kâğıtla yapılamaz). "Hangi resim gerçek kâğıtla yapılamaz?" | Zor | O (kesişmeleri tek tek boyamak gerekir, mevcut boyama sırası yetmez) | Fikir; Beaver Computing Challenge 2022 Building Instruction ("hangi kule yapılamaz") mantığından türetildi |

Daha düşük öncelikli, eklenmemesi önerilen: **düğüm olur mu?** (ip uçlarından çekilince düğüm kalır mı; NRICH, Scientific American düğüm bulmacaları). bu yaş grubu için soyut, hata payı yüksek.

## 4. Karışma ve uygunluk notları

- **Renk körlüğü:** Bugün çizgiler yalnız renkle ayrılıyor ve 6 renkte kırmızı/yeşil/turuncu birlikte var (en sık görülen kırmızı-yeşil körlüğü). Öneri: her ip veya kâğıda ikinci bir işaret ekle (şerit, nokta, kafes deseni ya da ucunda küçük şekil). 2 ve 6 numaralı fikirler şekille ayrıldığı için bu sorunu kendiliğinden çözer.
- **Şıktaki yazı:** Şıklarda renk adı yazıyor ("kırmızı"). Sınav okuma gerektirmiyor; şık yalnız resim (renk örneği + desen) olmalı.
- **Benzer çiftler:** Turuncu-kırmızı ve mor-mavi çizgi kalınlığında karışabiliyor; aynı soruda birlikte kullanmamak iyi olur. Kare ile eşkenar dörtgen, daire ile oval aynı kartta olmasın.
- **Ölçek:** Kesişme noktası çok küçük kalırsa (dar açı) çocuk kenarı göremez; mevcut `lineScore` bunu çizgiler için zaten yapıyor, kâğıt/kart için de "en az şu kadar görünür örtüşme" kuralı gerekir.
- **bu yaş grubu:** Bebras bu soruları 3-4. sınıfa "kolay" diye veriyor; 3-4 parça Kolay, 5-6 parça Zor olarak uygun. 8 kâğıtlık bulmacalar (Math is Fun) yetişkin düzeyi; 6 üstüne çıkma.

## 5. Uygulama notu

- 1, 2, 3, 6 ve 7 numaralı fikirler mevcut yapıya en kolay girer: yığın sırası = SVG'de çizim sırası. `lineSet` yerine "kart yerleştirici" yazılır; her parça en az bir öncekiyle örtüşmeli ve her ikili örtüşmede alttakinin bir kısmı görünür kalmalı.
- Soru kalıpları (`rank`, `above/below`, `count`) aynen kullanılabilir; yalnız `lineOpt` yerine parça önizlemesi gerekir.
- Öneri sırası: önce kâğıt kareler ve karışık şekil kartları (Kolay/Orta için çeşitlilik), sonra ters soru (5) ve çubuklar (4) Zor kademeye, renk körlüğü için desen işareti tüm türe.
- Çeldirici adayını 3'ten fazla ver ki `Q.finish` dengeleyebilsin (sızıntı testi).

## 6. Kaynaklar (açıldı ve içeriği doğrulandı)

- Bebras Australia 2022 Round 1 Primary (Coin Triangle, Stamping): https://www.amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2022-R1-Primary.pdf
- Bebras Australia 2021 Round 2 Primary (Drawing A Robot): https://www.amt.edu.au/wp-content/uploads/2024/02/Bebras-Solutions-Guide-2021-R2-Primary.pdf
- Bebras Australia 2020 Round 2 (Stamps): https://www.amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2020-R2.pdf
- Bebras Australia 2018 (Painting wallpaper): https://www.amt.edu.au/wp-content/uploads/2024/02/Bebras-2018-Solution-Guide.pdf
- Bebras Australia 2016 (Setting the Table): https://www.amt.edu.au/wp-content/uploads/2024/02/2016-Bebras-Solution-Guide-AU.pdf
- Beaver Computing Challenge 2022, 7-8. sınıf (Pick Up Sticks, Building Instruction): https://cemc.uwaterloo.ca/sites/default/files/documents/2024/2022BCCContestSolutions7_8.html
- Math is Fun, Overlapping Squares: https://www.mathsisfun.com/puzzles/overlapping-squares.html
- Math is Fun, Placing Sheets (çözüm): https://www.mathsisfun.com/puzzles/placing-sheets-solution.html
- Puzzle-a-Day, In What Order Were These Squares Positioned?: https://puzzleaday.wordpress.com/2026/02/08/in-what-order-were-these-squares-positioned/
- Clarity Media, Stacked Ordering Puzzle: https://www.clarity-media.co.uk/stackedpuzzle.php
- Layered Shapes etkinliği: https://www.etsy.com/listing/1357651884/layered-shapes-printable-pdf-download ve https://chanafavors.com/layered-shapes/
- Oxford Health NHS, figür-zemin (overlapping figures): https://oxfordhealth.nhs.uk/wp-content/uploads/sites/22/2021/08/Visual-Perceptual-skills-figure-ground.pdf
- Paper weaving over-under (2. sınıf): https://flipeducation.ai/curriculum/ie/visual-arts/year-2/paper-weaving-over-and-under
- NRICH düğüm etkinliği (düşük öncelik için): https://nrich.maths.org/5787
- xyzakademi BİLSEM konu listesi (bu türün başlık olarak geçmediği): https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/
