# Meyveli İşlem (fruit): şekil ve nesne araştırması

Tarih: 2026-12-06 · Kod tabanı: main 3535471 · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün ne kullanılıyor

- Üreteç: `js/gen-number.js` → `B.GEN.fruit`. Nesneler `FRUITS = ['🍎','🍌','🍇','🍓','🍊','🍉','🍒','🍐']`; her soruda 4 tanesi rastgele seçilip A/B/C/D değişkenlerine bağlanıyor.
- Çizim SVG değil, HTML: `eqHtml()` her satırı `.eq-row` kutusuna dizer, meyve `.eq-em` içinde **emoji yazı karakteri** olarak çıkar (`css/style.css:425-430`). Ana sayfa ikonu da emoji (`js/app.js:143`).
- Kademeler yalnız denklem yapısını değiştiriyor (Kolay: chain/sum/triple, Orta: all/sub/elim, Zor: swap/sumdiff/four, 4: tri/ratio/mix). Nesne türü, sayısı, boyutu, rengi hiçbir kademede değişmiyor.
- Sorunlar:
  - Emoji cihaza göre farklı çizilir (Android, iPad, Windows); kil standardının (`js/shapes.js`) dışında kalan tek sayısal tür. `gorsel-standart` notunda da "sırada" diye duruyor.
  - Karışma riski: 🍎 elma, 🍒 kiraz, 🍓 çilek üçü de kırmızı ve küçük boyda benzer leke gibi görünüyor. 🍐 armut ile 🍏 yok ama armut bazı cihazlarda sarı-yeşil, muza yakın renk. Kırmızı-yeşil renk körlüğünde 🍎/🍐/🍉 ayrımı yalnız siluete kalıyor.
  - Deneme modunda (`html.exam-on`) dudak/parlaklık gizleniyor ama emoji renkli kalıyor; standart dışı.

## 2. Araştırmada görülenler (kısa)

- Bu soru tipi Türk hazırlık kaynaklarında "meyveli işlem / şekilli işlem" adıyla geçiyor: MentalUP'ın zekâ soruları sayfasında muz, portakal, limon, çilek ile işlem; kare ve daireye sayı verilen "şekilli işlem"; resimden ağırlığı bulunan hayvanlar (ayı, tavşan, tilki).
- Yabancı kaynaklarda nesne seçimi çok daha geniş: üzüm, uğur böceği, top, bardak (Kids Academy, 1. sınıf); ağaç, çiçek, su damlası (MathEasily); "altı sonbahar simgesi" (Education.com, 3-4. sınıf); elma, muz, hindistan cevizi ile ünlü "fruit math" bulmacası (Global News).
- Üstün yetenek testlerinde nesne yerine **geometrik sembol** kullanılıyor: CogAT Level 9 sayı bulmacalarında ◆ ve ● bilinmeyen sayı (Sacramento okul bölgesi çalışma kâğıdı); NRICH ve CEMC "Shape Sums" bulmacalarında üçgen, daire, kare, altıgen bir ızgarada, satır ve sütun toplamları veriliyor (CEMC Problem A = 3-4. sınıf).
- CogAT nicel bölümünde "tren" soruları: iki trenin vagonlarındaki nesne sayısı eşitlenir (Riverside Insights). Kuzey Carolina'nın 2-3. sınıf etkinliğinde terazi kefelerinde şekiller ağırlık yerine geçiyor.
- Ortak ders: nesne kümesi değişebilir, ama **her nesne tek bakışta ayırt edilmeli ve okuma gerektirmemeli**. Nesneyi değiştirmek soruyu zorlaştırmaz; zorluğu nesne sayısı, nesne grupları ve dikkat tuzakları (boyut, adet) getiriyor.

## 3. Önerilen yeni şekil ve nesneler (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut `S.*` yardımcılarıyla birkaç path, **O** = yeni 2-4 parçalı kil path, **Z** = ayrıntılı çizim, Canva raster daha uygun.

| # | Öneri | Kısa tarif | Kademe | Çizim | Not / risk |
|---|---|---|---|---|---|
| 1 | **Kil meyve seti (emoji yerine SVG)** | Elma, armut, muz, üzüm salkımı, çilek, portakal, karpuz dilimi, kiraz çifti; kil dili (dudak + gövde + parlaklık). | Hepsi | O | En önemli iş: cihazdan bağımsız, standartla uyumlu. Her meyveye farklı `COLORS` tonu ver (elma kırmızı, muz sarı, üzüm mor, armut yeşil, portakal turuncu, yaban mersini mavi). Aynı soruda iki kırmızı meyve (elma+çilek+kiraz) birlikte seçilmesin. |
| 2 | **Geometrik kil şekiller** | `SHAPES` içindeki daire, kare, üçgen, yıldız, kalp, altıgen, ay, damla. | Orta, Zor | K | Hiç çizim maliyeti yok (`S.fig`). CogAT, CEMC, NRICH ve MentalUP'ın "şekilli işlem"i bu dili kullanıyor. Şekiller renk + siluetle iki kez ayrışır, renk körlüğüne dayanıklı. |
| 3 | **Uzay nesneleri** | Roket, halkalı gezegen, yıldız, ay, uçan daire, kuyruklu yıldız. | Hepsi | O | Uygulamanın uzay temasıyla uyumlu (maskot, uzay sahnesi, ileride gezegen haritası). Silüetleri birbirinden çok farklı. Yıldız ile ay `SHAPES`'te hazır. |
| 4 | **Sevimli hayvan yüzleri** | Ayı, kedi, kurbağa, panda, tilki, tavşan kafası; daire tabanlı yüz + kulak. | Hepsi | O | Uygulamada aynı hayvanların avatarları var, çocuk tanıyor. MentalUP hayvanlı ağırlık sorusu kullanıyor. Panda ile ayıyı aynı soruya koyma (benzer siluet). |
| 5 | **Adet tuzağı: gruplu nesne** | Bir resimde 1, 2 ya da 3 adet (tek kiraz / kiraz çifti / üçlü salkım). Değer adet başına. | Zor, 4 | K-O | Kendi önerim (kaynakla doğrulanmadı). Görsel dikkat ister: "2 kiraz" resmi = 2 × kiraz. Kolay/Orta'da kullanma; açıklamada "resimde iki kiraz var" demeli. bu yaş grubu için 3'ten fazla adet koyma. |
| 6 | **Satır-sütun ızgarası** | 3×3 ızgarada 2-3 tür şekil; sağda satır, altta sütun toplamları, bir toplam "?". | Zor, 4 | K | CEMC Problem A (3-4. sınıf) ve NRICH "What's It Worth?" biçimi. Yeni soru düzeni; mevcut satır denklemlerinin yanında "kind" olarak eklenebilir. Sayılar küçük kalmalı (≤ 20). |
| 7 | **Oyuncak ve günlük nesneler** | Top, balon, şeker, hediye kutusu, fincan, kalem. | Kolay, Orta | O | Kids Academy (1. sınıf) top ve bardak kullanıyor. Balon ile top aynı renkte yan yana gelirse karışabilir; farklı renk ver. |
| 8 | **Doğa nesneleri** | Ağaç, çiçek, su damlası, yaprak, mantar, güneş. | Kolay, Orta | O | MathEasily seti. Damla `SHAPES`'te hazır. Ağaç ile yaprak ikisi yeşil; aynı soruda kullanma. |
| 9 | **Uğur böceği (nokta sayılı)** | Kırmızı böcek, sırtında 1-3 nokta; değer nokta sayısına göre değil, böcek türüne göre sabit. | Zor | O | Kids Academy'de uğur böceği var. Tuzak: farklı nokta sayılı iki böcek iki ayrı değişken olur; bu yaş grubu için kafa karıştırıcı olabilir, yalnız 4. kademede dene. |
| 10 | **Boyut tuzağı** | Büyük elma ve küçük elma iki ayrı değişken. | 4 | K | Kendi önerim. `SIZE_NAMES` hazır (büyük / küçük). Renk yerine boyutla ayırmak renk körlüğüne dayanıklı. Fark net olmalı (1 ve 0.46 oranı; "orta boy" kullanma). |
| 11 | **Sebzeler** | Havuç, mısır, patlıcan, domates, biber. | Kolay, Orta | O | Meyve setinin devamı. Domates ile elma çok benzer; birlikte kullanma. |
| 12 | **Tren vagonu düzeni** | Vagonlarda nesneler; iki tren eşit olsun diye "?" vagonu. | Orta | K-O | CogAT "trains" biçimi. Bu bir nesne değil düzen önerisi; "equiv" türüyle çakışabilir, oraya daha uygun olabilir. |

**Önermediklerim**: yarım meyve / dilimli meyveyle kesir (3. sınıf hedefinin dışında), saat veya para resmi (okuma ve birim bilgisi ister), aynı nesnenin yalnız renkle ayrıldığı çiftler (kırmızı elma / yeşil elma: renk körlüğü riski).

## 4. Uygulama notu

1. **Önce 1. öneri**: `js/shapes.js` içine `FRUIT` (ya da genel `OBJ`) sözlüğü ekle; her nesne `SHAPES` gibi `d` path ve `color` taşısın, `one()` ile aynı dudak/parlaklık hattından geçsin. `eqHtml` içinde `.eq-em` emojisi yerine küçük satır içi SVG (`S.svg(100,100, ...)`) bas. Böylece deneme modunda süssüz görünüm de kendiliğinden gelir. `tests/stil.test.js` renk kodu yasağını korur.
2. Nesne havuzunu kademeye bağla: Kolay meyve, Orta meyve + oyuncak/doğa, Zor + geometrik şekil ve uzay, 4. kademe + adet/boyut tuzağı ve ızgara.
3. Aynı soruda seçilecek 4 nesne için "karışma çiftleri" listesi tut (elma-çilek-kiraz-domates, ayı-panda, ağaç-yaprak, top-balon) ve `rng.sample` yerine bu çiftlerden en çok birini alan bir seçici kullan.
4. Açıklama (`why`) metni meyve emojisini yazıya gömüyor. SVG'ye geçince açıklamada nesne adı (elma, roket) ya da küçük SVG kullanılmalı.
5. Ana sayfa ikonu (`app.js:143`) aynı setten çizilsin.
6. Raster yol (Canva, kil fotoğraf görünümü) mümkün ama 8-30 küçük nesne için SVG daha hafif ve tutarlı; Sinan'ın eski kil görünümünü sevdiği notu varsa önce 2-3 nesneyi iki yolla da deneyip göster.

## 5. Kaynaklar

- MentalUP, Matematik zekâ soruları (meyveli ve şekilli işlem, hayvan ağırlıkları): https://www.mentalup.net/blog/zeka-sorulari-2
- Kids Academy, Understanding Pictures as Equations (1. sınıf; üzüm, uğur böceği, top, bardak): https://www.kidsacademy.mobi/printables/understanding_pictures_equations
- MathEasily, Picture Equations (ağaç, çiçek, damla; seviyeler): https://matheasily.com/picture-puzzles.html
- Education.com, Harvest Picture Puzzle (3-4. sınıf, 6 sembol): https://www.education.com/worksheet/article/harvest-picture-puzzle-mixed-operations
- Global News, viral meyve bulmacası (elma, muz, hindistan cevizi): https://globalnews.ca/news/2525216/solve-the-childrens-math-puzzle-thats-enraging-the-internet
- Sacramento City USD, CogAT Level 9 nicel alıştırmalar (◆ ● bilinmeyen sayı): https://www.scusd.edu/sites/main/files/file-attachments/practice_activities_quantitative_level_9.pdf
- Riverside Insights, CogAT nicel alt test maddeleri (trenler, denklemler): https://onlinehelp.riversideinsights.com/Help/Elevate/Topics/011_Plan_Your_CogAT_Testing_Program/Quantitative_Battery_Subtest_Items.htm
- NRICH, What's It Worth? (şekil ızgarası, satır/sütun toplamı): https://nrich.maths.org/1053
- CEMC Problem of the Week A, Shape Sums (3-4. sınıf serisi): https://www.cemc.uwaterloo.ca/pandocs/potw/2020-21/English/POTWA-20-A-N-17-S.html ve seri düzeyi https://cemc.uwaterloo.ca/resources/potw.php
- NC DPI, Advanced Learning Labs "Balance" (2-3. sınıf, şekillerle terazi): https://www.dpi.nc.gov/documents/advancedlearning/aig/balance-508/download
