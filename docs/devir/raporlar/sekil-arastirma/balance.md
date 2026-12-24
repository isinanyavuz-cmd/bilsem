# Terazi (balance) türü: şekil araştırması

Tarih: 2026-12-06 · Kapsam: yalnız araştırma, koda dokunulmadı · Repo: main, 3535471

## 1. Bugün kullanılanlar

Üreteç `js/gen-extra.js` → `B.GEN.balance`, çizim `scaleDraw()` / `scalesSvg()`.

- **Terazi çizimi:** iki kefeli, eşit kollu, mürekkep çizgili terazi (bilerek kil değil), kol ±11° eğilir, ayak krem tahta, mil sarı top. Soru işaretli kefe sarı `S.mark` kutusu.
- **Şekiller (yalnız 6):** daire, kare, üçgen, yıldız, kalp, altıgen. Her şekil tek renkte, düz dolgu, aynı boyutta. Renkler `S.COLORS` (kırmızı, mavi, sarı, yeşil, mor, turuncu); her soruda şekil ve renk birlikte değişiyor, yani şekil ile renk aynı bilgiyi taşıyor.
- **Kademe 1-3 (sıralama):** 4-6 şekil, ikişer ikişer karşılaştıran n-1 terazi, her kefede tek şekil. Sorular: en ağır/en hafif, "k. sırada hangisi", "X'ten ağır kaç şekil var".
- **Kademe 4 (dengede terazi, "kaç tane eder"):** zincir (1A = kB, 1B = mC → 1A = ? C) ve toplam (A = B + C). **Not:** `Bilsem.LEVELS` artık [1, 2, 3] (En Zor 2026-12-03'te kaldırıldı), bu yüzden bu biçim uygulamada büyük ihtimalle hiç çıkmıyor. Kodda ulaşan bir yol bulamadım; ekranda doğrulanmadı.
- `js/shapes.js` içinde olup terazide kullanılmayan şekiller: elmas, beşgen, artı, ok, ay, damla, yarım daire, pac, bayrak, L. Ayrıca `fill: 'stripe' | 'empty'`, `size` ve küp görselleri (`assets/kil/kup-*.webp`, `isoCube`) var.

## 2. Araştırmada görülen terazi şekil aileleri (özet)

- **Türk hazırlık kaynakları:** "Figürsel eşitlik / Denge ve Terazi" olarak geçiyor. Görülen şekiller: yıldız, eşkenar dörtgen (elmas), üçgen, kare, daire; "★ kaç birimdir" gibi şekle sayı değeri verilen sorular ve "sağ kefeye hangi iki ağırlık konmalı" gibi şıkları şekil çifti olan sorular.
- **ABD/İngiltere/Avustralya ilkokul kaynakları:** geometrik şekiller (kare, daire, üçgen, elmas, beşgen, oval, dikdörtgen), hayvanlar (fare, kuş, kirpi, baykuş), günlük nesneler (muz, oyuncak, küp). Ayrıca **asma mobil** (tavana asılı dengeli çubuklar) ve **dengesiz mobil** (şekilleri ağırdan hafife sırala) biçimleri. NSW'nin mobil görevi doğrudan 3-4. sınıf için.
- **CogAT 2-3. sınıf:** sayısal bulmacalarda alt satırdan üste şekil yerine koyma (◆, ● yardımcı şekiller), 1-3 adımlı zincir.

## 3. Önerilen yeni şekiller ve biçimler (öncelik sırasıyla)

| # | Ad | Kısa tarif | Kademe | Çizim (kil dili) | bu yaş grubu / karışma notu | Kaynak |
|---|----|-----------|--------|------------------|----------------------|--------|
| 1 | **Elmas, beşgen, artı, ay, damla** | Terazinin şekil havuzunu 6'dan 11'e çıkar. | Kolay-Zor | Çok kolay: `S.SHAPES`'te hazır, yalnız listeye eklenir. | Beşgen ile altıgeni aynı soruda kullanma (küçük boyda karışır). Damla ile kalp yan yana sorun değil. | [NCTM Pan Balance – Shapes](https://www.nctm.org/Classroom-Resources/Illuminations/Interactives/Pan-Balance----Shapes/), [ilkokuldijital 3. sınıf](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/) |
| 2 | **Kefede birden çok şekil (dengesiz)** | "2 kare, 1 daireden ağır" gibi çoklu yükle eğik terazi; sıralama için tek-tek karşılaştırmanın ötesinde akıl yürütme. | Orta-Zor | Kolay: `scaleDraw` zaten çoklu yük çiziyor (m = 2-3). | Zor kademe için iyi. Toplam 3 şekli geçmesin. | [National Math Festival – Imbalance Problems](https://nationalmathfestival.org/resources/imbalance-problems) |
| 3 | **Dengede terazi biçimini Zor'a geri al** | Bugünkü kademe 4 (kaç tane eder) erişilemiyor gibi. Basit zincirini (k, m ≤ 2) Zor'a taşı. | Zor | Var, yeni çizim yok. | bu yaş grubuna uygun: 2×2, 2+1 gibi küçük sayılar. | [Math Mammoth Scales Puzzles](https://www.mathmammoth.com/preview/Multiplication_2_Scales_Puzzles.pdf), [CogAT number puzzles](https://open-exam-prep.com/study-guides/cogat-grade-3/number-puzzles-series/number-puzzles-balance) |
| 4 | **Şık olarak şekil çifti** | "Dengede kalması için sağ kefeye hangisi konmalı?" Şıklar tek şekil değil, ikili gruplar (ör. üçgen + kare). | Orta-Zor | Kolay: şık kutusuna iki `figAt` yan yana. | Şıklar dar ekranda küçülür; 2 şekli geçme. | [tahtaapp örnek soru](https://www.tahtaapp.com/sorudetay/9-sinif-matematik-soru-741650), [bilsemzeka deneme s.18](https://bilsemzeka.com/wp-content/uploads/2023/11/BILSEM-ZEKA-DENEME-SINAVI-2024-v2.2-1.pdf) |
| 5 | **Kil küpler / küp kuleleri** | Ağırlık birimi olarak küp: "1 yıldız = 3 küp". Küp sayısı görsel sayı gibi çalışır, rakam okuma gerekmez. | Orta-Zor | Kolay: `assets/kil/kup-*.webp` hazır. | Küp rengi şekil renkleriyle çakışmasın (sarı/mavi/kırmızı ton farkı var). | [Stanford DREME – Heavier or Lighter](https://preschoolmath.stanford.edu/resource/heavier-or-lighter-2) (küp/Unifix ile tartma) |
| 6 | **Asma mobil (dengede)** | Tavandan asılı çubuk; iki uçta şekiller, alt dallar. Denge = iki taraf eşit. "Üçgen kaç küp eder?" | Zor | Orta: `S.rope` + yatay çubuklar; kollar hep düz olduğu için açı hesabı yok. | NSW görevi doğrudan 3-4. sınıf. 2 katmanı geçmesin. | [NSW Math mobiles – Stage 2](https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s2-math-mobiles), [SolveMe Mobiles (EDC)](https://apps.apple.com/app/id977720372) |
| 7 | **Dengesiz mobil (sırala)** | Asılı şekillerden eğik dallar; en ağırdan hafife sırala. Bugünkü sıralamanın görsel çeşidi. | Orta-Zor | Orta: mobil çizimi + eğik çubuk. | İyi bir çeşitlilik; aynı mantık, farklı resim. | [National Math Festival – Imbalance Problems](https://nationalmathfestival.org/resources/imbalance-problems) |
| 8 | **Tahterevalli + hayvanlar** | Terazi yerine tahterevalli; fare, kuş, kirpi, baykuş gibi hayvanlar. Kolay kademede ısınma. | Kolay | Zor: hayvanlar kil raster ister (Canva hattı); emoji standartla çelişir. Tahterevalli çizimi kolay. | Gerçek dünya bilgisi tuzağı: fil ve fare koyma; benzer boyda hayvan seç ki çocuk resme baksın, bilgisine değil. | [NRICH – Seesaw Shenanigans](https://nrich.maths.org/14796), [Stanford DREME](https://preschoolmath.stanford.edu/resource/heavier-or-lighter-2) |
| 9 | **Kil meyveler** | Elma, armut, çilek, muz. Meyveli İşlem'in emoji sorunuyla aynı set olarak üretilebilir. | Kolay-Orta | Zor: kil raster set gerekir. | Benzer boyda meyve seç (karpuz koyma). | [Stanford DREME](https://preschoolmath.stanford.edu/resource/heavier-or-lighter-2) (muz örneği) |
| 10 | **Büyük-küçük aynı şekil** | Aynı şeklin büyük ve küçüğü farklı ağırlıkta olabilir; "büyük olan ağır değil, terazi ne diyor?" | Zor | Kolay: `f.size` hazır. | Yanıltıcı olduğu için yalnız Zor'da ve az; açıklamada vurgula. | Gözlem, belirli kaynak yok (kendi önerim) |
| 11 | **Çizgili / boş dolgulu eşi** | Aynı şekil ve renk, farklı dolgu = farklı nesne. | Zor | Kolay: `fill: 'stripe' / 'empty'` hazır. | Dikkat yükü yüksek; bir soruda tek çift. | Kendi önerim (shapes.js'te hazır) |
| 12 | **Şekle değer verme** | "Kalp 2 küp ise yıldız kaç küp?" (sayı yerine küp/nokta) | Zor | Kolay. | Rakam yerine nokta/küp kullan ki okuma gerekmesin. | [ilkokuldijital "Denge ve Terazi"](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/) |

## 4. Genel riskler

- **Renk körlüğü:** bugün şekil ve renk birlikte değiştiği için kırmızı-yeşil karışması tek başına soruyu bozmaz. Yeni şekil eklerken bu kuralı koru: iki nesne hiçbir zaman yalnız renkle ayrılmasın.
- **Benzer şekil çiftleri:** beşgen-altıgen, daire-altıgen (küçük boy), elmas-kare (dönük kare gibi görünür). Aynı soruda birlikte gelmesin.
- **Okuma:** soru metinleri ("k. sırada", "kaç şekil var") okuma istiyor; sesli okuma yoksa Kolay kademede yalnız "en ağır/en hafif" kalsın.
- **Gerçek dünya bilgisi:** hayvan ve meyvede boyut farkı ağırlık ipucu verir; benzer boylu nesne seç.

## 5. Uygulama notu (önerilen sıra)

1. Hemen, çizim gerektirmeyenler: #1 şekil havuzu, #3 dengede terazi Zor'a, #2 çoklu yük, #4 çift şık, #5 küp birimi.
2. Sonra yeni çizim: #6-7 mobil (yeni `mobileDraw`), #8 tahterevalli.
3. Ayrı görsel iş: #8-9 kil hayvan/meyve seti (Canva hattı; Meyveli İşlem ve Görsel Hafıza ile ortak üretilebilir).
4. Yeni üreteçte çeldirici adayını 3'ten fazla ver (Q.finish dengelesin), `tests/sizinti.test.js` sınırları.

## Kaynaklar (açılıp içeriği doğrulananlar)

- NCTM Illuminations, Pan Balance – Shapes: https://www.nctm.org/Classroom-Resources/Illuminations/Interactives/Pan-Balance----Shapes/
- National Math Festival, Imbalance Problems: https://nationalmathfestival.org/resources/imbalance-problems
- NSW Education, Math mobiles – Stage 2 (3-4. sınıf): https://education.nsw.gov.au/teaching-and-learning/curriculum/mathematics/mathematics-curriculum-resources-k-12/thinking-mathematically-resources/mathematics-s2-math-mobiles
- EDC, SolveMe Mobiles (App Store): https://apps.apple.com/app/id977720372
- NRICH, Seesaw Shenanigans: https://nrich.maths.org/14796
- Stanford DREME, Heavier or Lighter: https://preschoolmath.stanford.edu/resource/heavier-or-lighter-2
- Math Mammoth, Scales Puzzles örnek sayfa: https://www.mathmammoth.com/preview/Multiplication_2_Scales_Puzzles.pdf
- Open Exam Prep, CogAT 3. sınıf Number Puzzles: https://open-exam-prep.com/study-guides/cogat-grade-3/number-puzzles-series/number-puzzles-balance
- ilkokuldijital, 3. sınıf BİLSEM atölyesi ("Denge ve Terazi"): https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- bilsemzeka deneme sınavı (soru 18, Terazi): https://bilsemzeka.com/wp-content/uploads/2023/11/BILSEM-ZEKA-DENEME-SINAVI-2024-v2.2-1.pdf
- tahtaapp, eşit kollu terazi örnek soru: https://www.tahtaapp.com/sorudetay/9-sinif-matematik-soru-741650
- bilsemteknik, soru tipleri ("Figürsel Eşitlik: şekillerle denge kur"): https://bilsemteknik.com/bilsem-sorulari

Not: Editör Yayınevi 2. sınıf deneme PDF'i ve altinkarne çözüm PDF'i açılamadı, Scribd belgelerinin içeriği görünmüyor; bunlar rapora alınmadı.
