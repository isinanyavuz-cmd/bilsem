# Şekil Örüntüsü (pattern): şekil araştırması

Tarih: 2026-12-06 · Yalnız araştırma, kod değişmedi (main 3535471).

## 1. Bugün kullanılanlar

Üreteç: `js/gen-visual.js` içinde `B.GEN.pattern`. Çizim `js/shapes.js` (`SHAPES`, `figSvg`, `Grid.draw`).

| Kademe | Soru biçimi | Şekiller | Değişen özellik |
|---|---|---|---|
| Kolay | `unit`: ABC, AAB, ABB, ABAC, AABB tekrarı | daire, kare, üçgen, yıldız, kalp, beşgen, altıgen, artı, baklava | şekil + renk (birlikte) |
| Kolay | `rot`: 90° dönen şekil | ok, üçgen, kalp, damla, ay, dilimli daire, yarım daire | yön |
| Kolay | `count`: 1-2-3(-4) döngüsü | BASE şekilleri | adet |
| Orta | `two`: iki özellik, periyot 2 ve 3 | BASE | şekil / renk / boyut (3) / dolgu (dolu, boş, çizgili) |
| Orta | `rotcol`: 90° + renk | ROTS | yön + renk |
| Orta | `ring1`: 3x3 kare çerçevede dolaşan renkli kare + orta kare | kareli ızgara | konum |
| Zor | `three`: 90° + renk + boyut | ROTS | 3 özellik |
| Zor | `ring2`: iki kare farklı adımla dolaşıyor | kareli ızgara | 2 konum + orta |
| Zor | `rot45x`: 45° + renk + boyut | ok, dilimli daire | 3 özellik |

Kullanılan renkler: kırmızı, mavi, sarı, yeşil, mor, turuncu (6). `SHAPES` içinde örüntüde hiç kullanılmayan iki şekil var: bayrak, L şekli (ikisi de kiral, ayna türlerinde kullanılıyor).

**Eksik kalan aileler (kaynaklarla kıyasla):** şekil içinde hareket eden küçük öğe, boyalı dilim/çeyrek, nokta/zar sayısı, iç içe şekil, çizgi ekleme ve kenar sayısı, saat ibreleri, sürekli büyüyen/küçülen dizi, artan adımlı sayı dizisi. Bunların hepsi aşağıdaki kaynaklarda örnek olarak geçiyor.

## 2. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut yardımcılarla bir-iki satır, **O** = yeni küçük SVG parçası, **Z** = yeni çizim işi.

### 1. Köşelerde dolaşan nokta (çerçeve + küçük top)
- **Tarif:** Büyük kare, üçgen ya da baklava çerçeve sabit; küçük renkli top her adımda bir köşe ilerliyor (saat yönünde ya da tersine).
- **Kademe:** Kolay (tek top, kare). Orta (top + çerçeve rengi). Zor (iki top, zıt yönde ya da farklı adımla).
- **Çizim:** K. Çerçeve `figSvg` ile içi boş şekil, top `circle` küçük boyda. Köşe koordinatları `polyPts` ile hazır.
- **Neden:** Bugünkü `ring` aynı fikri kareli ızgarada yapıyor; çocuk için daha "oyun gibi" ve kaynaklarda en sık görülen kural.
- **Risk:** Üçgende köşe sayısı 3 olduğundan periyot 3; kare ile karıştırılmasın diye çerçeve şekli soru boyunca sabit kalmalı.
- Kaynak: [NGAT örnek N7](https://reasonwellpress.com/learn/ngat/practice-test/), [careerride Q5, Q30](https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx), [rehberpanda konum değişimi](https://rehberpanda.com/rehberler/tr-yos/konu-anlatim/iq-sekil-tamamlama/sekil-dizileri/)

### 2. Boyalı dilim (pasta daire / çeyrek boyalı kare)
- **Tarif:** Dört dilime bölünmüş daire ya da kare. (a) Tek boyalı dilim saat yönünde dönüyor. (b) Boyalı dilim sayısı 1, 2, 3, 4 diye artıyor.
- **Kademe:** Kolay (a, 90°). Orta (b ya da a + renk). Zor (iki renkli dilim zıt yönde).
- **Çizim:** O. Dört `path` dilim; boş dilimler `tile` tonu, boyalı dilim renk + dudak. Kil dilinde kolay.
- **Risk:** 8 dilim Zor'da bile bu yaş grubuna fazla; 4 dilimde kal.
- Kaynak: [pmtutor rehberi, Illustration 5 ve 8](https://www.pmtutor.org/resources/guides/Non-Verbal_Reasoning_Tests.pdf), [careerride Q9 (dolu oranı artıyor), Q19 (yarım boyalı daire dönüyor)](https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx)

### 3. Zar / nokta kartı
- **Tarif:** Kare kartta zar dizilişiyle 1-6 nokta. Kural: +1, -1, 1-3-5 (+2) ya da 1-2-1-2.
- **Kademe:** Kolay (+1). Orta (+2 ya da nokta sayısı + kart rengi). Zor (nokta sayısı + nokta rengi dönüşümlü).
- **Çizim:** K. `COUNT_LAYOUT` gibi sabit 6 diziliş; noktalar küçük `circle`.
- **Neden:** Zar dizilişi çocuğun sayıyı saymadan tanımasını sağlar; bugünkü `count` yalnız 1-4 döngüsü.
- **Risk:** 4 ve 5, 5 ve 6 dizilişi küçük ekranda karışabilir; şıklarda nokta boyu yeterince büyük olmalı.
- Kaynak: [NGAT N5](https://reasonwellpress.com/learn/ngat/practice-test/), [careerride Q2](https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx), [eduentry örnek dizi](https://eduentry.ai/subjects/non-verbal-reasoning)

### 4. İç içe şekil (dış şekil + içinde küçük şekil)
- **Tarif:** Büyük şeklin içinde küçük şekil. Kural: dış sabit, iç şekil sırayla değişiyor; ya da "daire içinde kare → kare içinde daire" yer değiştirme; ya da iç şekil rengi dışınkiyle değişiyor.
- **Kademe:** Orta (iç şekil döngüsü). Zor (iç ve dış ayrı periyotla değişiyor).
- **Çizim:** K. Kodda zaten `HOLDERS` listesi var (içine şekil sığanlar); iç şekil `size: 0.46`.
- **Risk:** İç şekil küçükken beşgen/altıgen/daire karışır; iç şekil yalnız daire, kare, üçgen, yıldız, kalp olsun.
- Kaynak: [pmtutor Illustration 9](https://www.pmtutor.org/resources/guides/Non-Verbal_Reasoning_Tests.pdf), [OLSAT series (dış ve iç şekli ayrı izle)](https://michael-kagan-ul06.squarespace.com/blog/olsat-series), [CogAT nonverbal örnek 2](https://testprep-online.com/cogat-nonverbal), [CogAT Level 8 öğretmen kılavuzu](https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf)

### 5. Kenar sayısı artan çokgen ve çizgi ekleme
- **Tarif:** (a) üçgen → kare → beşgen → altıgen → ? (b) Daire içine her adımda bir çizgi (çubuk) ekleniyor: 1, 2, 3 çizgi.
- **Kademe:** Kolay (b). Orta (a). Zor (a + renk döngüsü).
- **Çizim:** K. Çokgenler `SHAPES` içinde var; 7-8 kenar için `polyPts(7/8)` eklemek yeter. Çizgiler `S.dash`/`line` benzeri kalın çubuk.
- **Risk:** Altıgen sonrası yedigen/sekizgen daireye benziyor; dizi en çok 6 kenara çıkmalı.
- Kaynak: [careerride Q6 (çizgi), Q17 (kenar sayısı)](https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx), [NGAT N8](https://reasonwellpress.com/learn/ngat/practice-test/), [pmtutor Answer 6, 17](https://www.pmtutor.org/resources/guides/Non-Verbal_Reasoning_Tests.pdf)

### 6. Sürekli büyüyen / küçülen şekil
- **Tarif:** Aynı şekil her adımda biraz büyüyor (4-5 boy). Bugün boyut yalnız döngü (büyük-küçük) olarak var.
- **Kademe:** Kolay (yalnız boy). Orta (boy + renk).
- **Çizim:** K. Yalnız `size` değerleri (0.4, 0.55, 0.7, 0.85, 1).
- **Risk:** Komşu boylar şıkta ayırt edilemeyebilir; çeldiriciler en az iki boy uzakta olsun.
- Kaynak: [NGAT N2](https://reasonwellpress.com/learn/ngat/practice-test/), [rehberpanda doğrusal diziler](https://rehberpanda.com/rehberler/tr-yos/konu-anlatim/iq-sekil-tamamlama/sekil-dizileri/), [NNAT serial reasoning (boyut değişimi)](https://www.testingmom.com/tests/nnat-sections/nnat-serial-reasoning/)

### 7. Yarım boyalı kare / daire (dönen gölge)
- **Tarif:** Şeklin bir yarısı renkli, öbürü açık; renkli yarı her adımda üst → sağ → alt → sol.
- **Kademe:** Kolay. Orta'da üstüne küçük top eklenip zıt yönde döndürülebilir.
- **Çizim:** O. İki `path`; mevcut `semi` şeklinin açık zeminle birleşimi.
- **Not:** Boyalı dilim (2) ile aynı ailede; ikisi bir üreteçte "dilim sayısı 2 ya da 4" seçeneği olabilir.
- Kaynak: [pmtutor Illustration 8](https://www.pmtutor.org/resources/guides/Non-Verbal_Reasoning_Tests.pdf), [careerride Q19](https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx), [CogAT nonverbal örnek 1 (siyah-beyaz ters dönüyor)](https://testprep-online.com/cogat-nonverbal)

### 8. Artan adımla büyüyen küme (1, 2, 4, 7, ?)
- **Tarif:** Kutuda aynı şekilden 1, 2, 4, 7 tane; eklenen sayı her adımda bir artıyor. Basit sürümü 1, 2, 3, 4, ?.
- **Kademe:** Orta (1-2-3-4-5). Zor (artan adım, en çok 11 öğe).
- **Çizim:** O. Mevcut `count` en çok 4 öğe yerleştiriyor; 5-11 için ızgara yerleşimi gerekir.
- **Risk:** 7'den fazla öğe saymak bu yaş grubunda yavaş; öğeleri 5'li gruplarla dizmek sayımı kolaylaştırır.
- Kaynak: [bilsemplus örüntü yazısı (3. sınıf örneği 1, 2, 4, 7 üçgen)](https://www.bilsemplus.com/blog/oruntu-sorulari), [xyzakademi (artış miktarı değişen dizi)](https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/), [careerride Q53, Q55](https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx)

### 9. Saat ibreleri
- **Tarif:** Saat yüzü; akrep her adımda çeyrek tur, yelkovan başka adımla (ya da zıt yönde) dönüyor.
- **Kademe:** Zor (iki ibre = iki özellik). Orta'da tek ibre.
- **Çizim:** K. `js/gen-spatial.js` içinde `clockPic(hAng, mAng)` zaten var; ortak yere (`shapes.js`) taşınması yeter.
- **Risk:** Saat okumayı bilmeyi gerektirmesin; rakamsız yüz, yalnız ibre yönü. Akrep/yelkovan kalınlık ve renkle net ayrılmalı.
- Kaynak: [pmtutor Answer 20 (akrep saat yönünde, yelkovan tersine 90°)](https://www.pmtutor.org/resources/guides/Non-Verbal_Reasoning_Tests.pdf)

### 10. Artı / çarpı dönüşümü ve 45° dönen işaret
- **Tarif:** Artı ve çarpı (45° dönmüş artı) sırayla geliyor; Orta'da yer de değiştiriyor (köşeler arasında).
- **Kademe:** Kolay (+ × + ×). Orta (işaret + konum).
- **Çizim:** K. `plus` var, `rot: 45` ile çarpı olur.
- **Risk:** Artı 90° simetrik, 90° dönmesi görünmez; yalnız 45° kullan.
- Kaynak: [pmtutor Answer 2, 7, 24](https://www.pmtutor.org/resources/guides/Non-Verbal_Reasoning_Tests.pdf)

### 11. Fırıldak / güneş ışınları (kol sayısı artan)
- **Tarif:** Ortada daire, çevresinde 2, 3, 4, 5 ışın; ya da 4 kanatlı fırıldak dönüyor.
- **Kademe:** Orta.
- **Çizim:** O. Kil dilinde kalın yuvarlak uçlu çubuklar.
- **Risk:** 6'dan fazla ışın sayılması zor.
- Kaynak: [careerride Q3 (fırıldak), Q15 (yıldız kolları)](https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx)

### 12. Nesne resimleri (meyve, hayvan, taşıt) tekrar örüntüsü
- **Tarif:** Kolay'daki `unit` kalıplarının (ABC, AAB…) geometrik şekil yerine nesne resmiyle yapılması.
- **Kademe:** Kolay.
- **Çizim:** Z. Emoji cihaza göre değişiyor (gorsel-standart notu); kil tarzı raster set gerekir (Canva hattı).
- Kaynak: [xyzakademi (hayvanlar, meyveler, taşıtlar)](https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/)

## 3. Genel riskler

- **Renk körlüğü:** Paletteki kırmızı ve yeşil birlikte seçilebiliyor. Kuralın tek ipucu renk olduğunda (rotcol, two) kırmızı-yeşil aynı soruda olmasın ya da renge ek olarak şekil/dolgu farkı bulunsun.
- **Benzer şekil çiftleri:** beşgen-altıgen-daire (küçük boyda), kare-baklava (45° dönünce aynı görünür), ay-dilimli daire, yarım daire-damla (bazı açılarda). Dönme sorusunda simetrik şekil (artı, kare, daire, altıgen) kullanılmamalı; kod bunu `sym` ile zaten biliyor.
- **Okuma:** Önerilerin hiçbiri harf ya da rakam gerektirmiyor (saat yüzü rakamsız olmalı).

## 4. Uygulama notu (tavsiye)

1. İlk dalga (en ucuz, en çok etki): 1 köşede dolaşan nokta, 3 zar kartı, 6 büyüyen şekil, 10 artı/çarpı. Hepsi mevcut `figSvg` + küçük yerleşim koduyla çizilir.
2. İkinci dalga: 2 ve 7 boyalı dilim (tek yeni çizim parçası, iki aile), 4 iç içe şekil, 5 kenar sayısı/çizgi.
3. Üçüncü dalga: 8 artan küme, 9 saat (`clockPic` taşınır), 11 fırıldak.
4. 12 nesne resmi kil raster seti beklemeli.
- Her yeni biçim için çeldirici adayını 3'ten fazla ver ki `Q.finish` dengeleyebilsin; `tests/sizinti.test.js` sınırı korunmalı.
- Kademe kuralı korunur: Kolay tek özellik, Orta iki, Zor üç.

## 5. Kaynaklar (açıldı ve okundu)

Resmî içerik gizli (MEB kılavuzu §4.2b); aşağıdakiler gayriresmî hazırlık siteleri ve benzer testlerin (CogAT, NNAT, OLSAT, NGAT) örnek sayfalarıdır.

- bilsemkids, 2. sınıf örüntü soruları: https://bilsemkids.com/sorular/2-sinif/oruntu-sorulari
- bilsemplus, örüntü soruları: https://www.bilsemplus.com/blog/oruntu-sorulari
- xyzakademi, BİLSEM konu anlatımı: https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/
- rehberpanda, şekil dizileri: https://rehberpanda.com/rehberler/tr-yos/konu-anlatim/iq-sekil-tamamlama/sekil-dizileri/
- CogAT 7 Level 8 öğretmen kılavuzu (PDF): https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
- TestPrep-Online CogAT nonverbal: https://testprep-online.com/cogat-nonverbal
- TestPrep-Online CogAT Level 8 örnek: https://www.testprep-online.com/cogat-8-free-sample
- TestingMom NNAT serial reasoning: https://www.testingmom.com/tests/nnat-sections/nnat-serial-reasoning/
- OLSAT series: https://michael-kagan-ul06.squarespace.com/blog/olsat-series
- NGAT örnek test: https://reasonwellpress.com/learn/ngat/practice-test/
- Non-verbal reasoning rehberi (PDF): https://www.pmtutor.org/resources/guides/Non-Verbal_Reasoning_Tests.pdf
- careerride, series soruları: https://www.careerride.com/practice/placement/non-verbal-reasoning/series/series-practice-test-questions-non-verbal-reasoning.aspx
- eduentry, non-verbal reasoning: https://eduentry.ai/subjects/non-verbal-reasoning

Not: careerride ve pmtutor yetişkin/ortaokul düzeyine yakın; yalnız bu yaş grubuna indirgenebilen kurallar alındı.
