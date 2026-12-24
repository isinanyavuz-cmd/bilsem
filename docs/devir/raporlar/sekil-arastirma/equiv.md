# Eşitlik (equiv) için şekil araştırması

Tarih: 2026-12-06 · Tür: `equiv` (Eşitlik, sayısal alan, çekirdek) · Kod: `js/gen-bilsem.js` → `B.GEN.equiv`, çizim `js/shapes.js`

## 1. Bugün ne kullanılıyor

- **Şekiller (6):** daire, kare, üçgen, yıldız, kalp, altıgen. Her soruda bunlardan 2 (Kolay) ya da 3 (Orta/Zor) tanesi seçilir.
- **Renkler (6):** kırmızı, mavi, sarı, yeşil, mor, turuncu (`S.COLORS`). Her şekle ayrı renk verilir; şekil ve renk birlikte değişir.
- **Düzen:** Alt alta 1-3 satır "şekiller = şekiller" (iki tarafta ortak şekil yok), kesik çizgiyle ayrılmış soru satırı: "şekiller = ? × birim şekil". Cevap bir **sayı** (kaç tane).
- **Kullanılmayan ama hazır çizimi olan şekiller** (`SHAPES` içinde var): baklava, beşgen, artı, ok, ay, damla, yarım daire, dilimli daire, bayrak, L şekli.
- Komşu türler: `balance` (Terazi, sıralama), `fruit` (Meyveli İşlem, emoji meyve), `machine`. Önerilerde bunlarla çakışmamaya dikkat ettim.

## 2. Kaynaklarda ne gördüm

- **bilsemteknik "Figürsel Eşitlik" (Türkçe, BİLSEM hazırlık):** Kendi sayfaları "dengedeki iki taraf" şeklinde soruluyor. Kullanılan nesneler: **mavi/mor çubuk**, yıldız, kırmızı/turuncu/yeşil **daire**, pembe kare, üçgen. Çözüm hep "iki yandaki ortak şekilleri at" (sadeleştirme). **Cevap çoğu zaman sayı değil, şekil grubu:** "6 mavi çubuk = 2 yıldız", "üçgen + daire + üçgen = 4 üçgen", "karenin yanındaki 2 çubuğun yerine yıldız ve daire". Bizim türde olmayan iki fikir var: çubuk nesnesi ve şekil-gruplu şık.
- **BİLSEM Zeka deneme sınavı (PDF):** "Eşitlik" başlığında iki soru tipi: satırlarda şekil toplamı = sayı (Denklem, Kolay) ve **iki kefeli terazi** "ilk terazi dengede, ikinciyi dengelemek için sağ kefeye hangisi" (Terazi, Orta). Görseller PDF metninden okunamadı.
- **CogAT Number Puzzles:** Küçük sınıflarda sayılarla, 3. sınıfta "?" kare + yardımcı şekiller (baklava, daire) alt satırdan yukarı çözülür. Zincirleme (bir satırda bulunan şekli üst satırda yerine koyma) zorluk basamağı olarak kullanılıyor.
- **Math Kangaroo (1-2. sınıf ders seti, 2025 Ecolier):** Terazide **hayvan** (timsah-ördek), **meyve** (erik-elma), **mücevher takası** (safir-yakut), **deniz kabuğu ve bilye** (kabuk 6, bilye 1 değerinde).
- **Asılı denge / mobil (NSW Stage 2, SolveMe Mobiles, Brilliant):** Çubuktan sarkan şekiller; düz duruyorsa iki kol eşit. NSW örneğinde yıldız, altıgen, üçgen ve tepede toplam.
- **Şekil ızgarası (NRICH "Different Deductions" 7-11 yaş, CEMC "Shape Sums"):** Izgarada üçgen/kare/altıgen/daire, satır-sütun toplamları verilir, eksik toplam sorulur.

**Özet:** Şekil dili bizimkiyle aynı aile (temel geometrik şekiller + renk). Kaynaklardaki fark daha çok **sunuş**ta: kefeli terazi, asılı mobil, şekil-gruplu şık. Nesne olarak çubuk, bilye/kabuk, mücevher, meyve, hayvan öne çıkıyor.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

| # | Ad | Tarif | Kademe | Çizim (kil dili) | Kaynak | Not / karışma riski |
|---|----|-------|--------|------------------|--------|---------------------|
| 1 | **Çubuk** | Yuvarlak köşeli yatay dikdörtgen (en:boy ≈ 3:1) | Kolay → Zor | Çok kolay: `rect rx` tek satır | bilsemteknik Figürsel Eşitlik | Kaynakta en sık nesne. Kareyle karışmaz (oran farklı). Hafif ve "küçük birim" hissi verir; birim şekil olarak çok uygun. |
| 2 | **Baklava** | Dikey eşkenar dörtgen | Kolay → Zor | Hazır (`diamond`) | CogAT Number Puzzles (◆ yardımcı şekil) | Kare döndürülmüş gibi algılanmasın: kareyle aynı soruda kullanılabilir, çünkü bu türde döndürme yok; yine de kare+baklava aynı renkte olmasın. |
| 3 | **Beşgen** | Düzgün beşgen | Orta, Zor | Hazır (`pentagon`) | Hazırlık sitelerinin şekil dili (bkz. sinav-formati araştırması) | Altıgenle karışabilir. Kural: beşgen ve altıgen aynı soruda olmasın. |
| 4 | **Ay** | Hilal | Kolay → Zor | Hazır (`moon`) | Genel çocuk şekil seti | Hiçbir şekle benzemiyor, çok ayırt edici. |
| 5 | **Damla** | Su damlası | Kolay → Zor | Hazır (`drop`) | Genel çocuk şekil seti | Kalple uzaktan benzer gövde; kalp+damla aynı renkte olmasın. |
| 6 | **Bilye** | Küçük top, büyük parlak benekli | Kolay, Orta | Kolay: daire + ek parlaklık | Kangaroo 2025 Ecolier (kabuk-bilye) | **Daireyle karışır.** Daire olan soruda kullanma ya da bilyeyi belirgin küçük çiz. Daire yerine geçen bir "nesne" seçeneği olarak düşün. |
| 7 | **Deniz kabuğu** | Yelpaze biçimli tarak kabuğu, 4-5 oluklu | Orta, Zor | Orta: yelpaze yolu + oluk çizgileri (çizgi `W.thin`) | Kangaroo 2025 Ecolier | Okuma gerektirmez, çocuğa çekici. Bilyeyle eşleşik set: "1 kabuk = 6 bilye" türü büyük oranlar Zor'da. |
| 8 | **Mücevher (taş)** | Kesik üstlü, faset çizgili taş | Orta, Zor | Orta: altıgen tabanlı yol + 2-3 faset çizgisi | Math Kangaroo 1-2 "safir-yakut takası" | Renk asıl ayırıcı olacağı için **iki mücevheri yalnız renkle ayırma**; mücevher sorusunda öteki şekiller farklı biçimde olsun. |
| 9 | **Çiçek** | 5 yuvarlak yapraklı, ortası sarı | Kolay → Zor | Orta: 5 daire + merkez, tek renk + sarı göbek | NRICH/NSW tarzı şekil aileleri (genel) | Yıldızla (5 kollu) karışma riski düşük ama aynı renk verme. |
| 10 | **Yarım daire** | Düz kenar altta | Zor | Hazır (`semi`) | Genel geometri seti | **Dikkat:** çocuk sezgisiyle "2 yarım = 1 daire" diye düşünebilir. Ya daireyle aynı soruda kullanma, ya da bilerek Zor'da "sezgi tuzağı" olarak kullan ve değerleri sezgiye ters seç. Önerim: daireyle birlikte kullanma. |
| 11 | **Artı** | Kalın artı | Orta | Hazır (`plus`) | Genel | **İşlem işaretiyle karışır** (= işaretinin yanında "+" toplama gibi okunur). Bu türde kullanmamayı öneririm; listede uyarı için duruyor. |

**En iyi ilk paket (hemen eklenebilir, sıfır çizim):** baklava, beşgen, ay, damla. Bunlar `SHAPES`'te hazır; `B.GEN.equiv` içindeki şekil listesine eklemek yeter (yukarıdaki karışma kurallarıyla). **Sonra:** çubuk (tek satır çizim, kaynakta en çok geçen). **Daha sonra:** bilye + deniz kabuğu ve mücevher (yeni SVG yolu ister).

Hayvan siluetleri (ördek, timsah) ve meyveler kaynaklarda var ama önermiyorum: meyve `fruit` türüyle çakışır, hayvanları kil dilinde okunaklı çizmek zor ve emoji kullanımı standarda aykırı.

## 4. Şekil dışında önerilen sunuş/desen yenilikleri

Sinan yeni "şekil" istedi; ama araştırmada en büyük fark sunuşta çıktı, o yüzden kısaca ekliyorum:

1. **Kefeli terazi görünümü** (Orta): "=" satırı yerine iki kefeli, dengede terazi. BİLSEM Zeka denemesi ve bilsemteknik böyle soruyor. `balance` türündeki terazi çizimi kullanılabilir. Mantık aynı kalır, yalnız çizim değişir.
2. **Şekil-gruplu şıklar** (Kolay, Orta): Cevap "kaç tane" sayısı yerine dört şık, her biri şekil grubu ("2 yıldız", "1 yıldız + 3 çubuk"...). bilsemteknik'in baskın biçimi. Okuma ve sayı yazma gerektirmez, tablete uygun.
3. **Asılı mobil** (Zor): Çubuktan sarkan şekiller, düz duruyor = denge. NSW Stage 2 (8-10 yaş) ve SolveMe Mobiles kaynaklı. Çizimi orta zorlukta (`S.rope` yardımcısı var).
4. **Şekil ızgarası** (Zor): 3×3 şekil ızgarası, satır toplamları verili, eksik sütun toplamı soruluyor (NRICH 7-11 yaş). Sayı içerdiği için yalnız Zor'da ve küçük değerlerle.

## 5. bu yaş grubu uygunluğu ve erişilebilirlik

- Bütün öneriler okuma gerektirmez; 2-3. sınıf kaynaklarında (Kangaroo 1-2, NSW Stage 2, bilsemteknik 2-3. sınıf) karşılığı var.
- **Renk körlüğü:** Bugünkü tasarımda her şeklin biçimi farklı, renk ikinci ipucu. Bu kural korunmalı: **bir soruda iki şekil asla yalnız renkle ayrılmasın.** Kırmızı-yeşil ve mavi-mor aynı soruda yan yana gelmesin (yeşil/kırmızı karışması en yaygın tür).
- **Benzer çiftler (aynı soruya koyma):** beşgen–altıgen, daire–bilye, daire–yarım daire, kare–baklava (aynı renkte), kalp–damla (aynı renkte), yıldız–çiçek (aynı renkte). Artı hiç kullanılmasın.
- **Boyut değişimi kullanılmasın:** Kural "aynı şekil aynı ağırlık"; büyük/küçük aynı şekil çocuğu yanıltır.

## 6. Uygulama notu (kod yazacak iş için)

- `B.GEN.equiv` içinde `rng.sample(['circle','square','triangle','star','heart','hexagon'], nT)` satırına yeni anahtarlar eklenir; seçimden sonra "yasak çift" denetimi (yukarıdaki liste) yapılmalı.
- Yeni çizimler (`stick`, `marble`, `shell`, `gem`, `flower`) `js/shapes.js` `SHAPES` içine `d` yolu olarak, ~40 birim yarıçapta eklenmeli; kil görünümü (dudak + parlaklık) `one()` tarafından otomatik gelir. Renk kodu yazılmamalı (`tests/stil.test.js`). `name/gen/abl` Türkçe ekleri açıklama metni için gerekli.
- Çubuk yatay olduğu için `figAt` içinde dar yükseklik gerekebilir; satır genişliği hesabı (`size + gap`) korunursa çubuk biraz kısa çizilmeli.
- Galeri ile gözle denetim: `tools/galeri.html?cat=equiv&lv=1,2,3`.

## Kaynaklar (hepsi açıldı ve içerik doğrulandı)

- bilsemteknik, Figürsel Eşitlik soruları: https://bilsemteknik.com/bilsem-sorulari/figursel-esitlik
- bilsemteknik, BİLSEM soru tipleri: https://bilsemteknik.com/bilsem-sorulari
- BİLSEM Zeka deneme sınavı 2024 (PDF): https://bilsemzeka.com/wp-content/uploads/2023/11/BILSEM-ZEKA-DENEME-SINAVI-2024-v2.2-1.pdf
- CogAT 3. sınıf Number Puzzles özeti: https://open-exam-prep.com/study-guides/cogat-grade-3/number-puzzles-series/number-puzzles-balance
- Math Kangaroo 1-2. sınıf "Balance the Scales" ders seti: https://mathkangaroo.oasis-lms.com/AssetListing/Lesson-Plans-SET-B-for-Grades-1-2-19333/PDF-Set-B-Level-1-2-Balance-the-Scales-Presentation-25151
- Kangaroo 2025 Ecolier soruları (PDF): https://www.matematica.pt/en/docs/kangaroo/enunciados/2025/2025_Ecolier.pdf
- NSW Eğitim Bakanlığı, Math mobiles Stage 2: https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s2-math-mobiles
- SolveMe Mobiles (uygulama): https://apps.apple.com/us/app/id977720372
- Brilliant, Balance Puzzles: https://brilliant.org/wiki/balance-puzzles/
- NRICH, Different Deductions (7-11 yaş): https://nrich.maths.org/differentdeductions
- CEMC (Waterloo), Shape Sums: https://www.cemc.uwaterloo.ca/pandocs/potw/2020-21/English/POTWA-20-A-N-17-S.html
- NC DPI, 2-3. sınıf Balance Puzzles: https://www.dpi.nc.gov/documents/advancedlearning/aig/balance-508/download

Not: bilsemteknik soru görselleri bu ortamdan indirilemedi; şekil adları sayfadaki çözüm metinlerinden ve görsel açıklamalarından alındı.
