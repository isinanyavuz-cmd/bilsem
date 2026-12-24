# Farklı Olan (odd): şekil araştırması

Tarih: 2026-12-06. Yalnız araştırma; koda dokunulmadı. Kaynak kodu: `js/gen-visual.js` (`B.GEN.odd`), `js/shapes.js`.

## 1. Bugün ne kullanılıyor

**Şekiller (js/shapes.js SHAPES, 16 adet):** daire, kare, üçgen, baklava, beşgen, altıgen, yıldız, kalp, artı, ok, ay, damla, yarım daire, dilimli daire, bayrak, L şekli. Ayrıca kare ızgara parçaları (3x3, 4x4, 5x5 "blob") ve harf/rakam glifleri (F R P G J L 2 4 5 7).
**Renkler (6):** kırmızı, mavi, sarı, yeşil, mor, turuncu. **Doku:** dolu, boş, çizgili. **Boy:** büyük, küçük.

**Kurallar (kademe başına):**
| Kademe | Kural | Ne değişiyor |
|---|---|---|
| Kolay | size, fill, count, rot | boy, doku, adet (1-4), yön (ok, üçgen, kalp, damla, ay, dilim, yarım daire) |
| Orta | mirror, relation, noise2 | ayna görüntüsü (3x3 ızgara, şekil, glif); iç şekil dıştakiyle aynı mı; gürültülü tek özellik |
| Zor | mirror4, curved, relcolor | 4x4 ızgarada ayna; eğri kenar ↔ düz kenar; iç şeklin rengi |
| (4. kademe, artık kullanılmıyor) | near, mirror5 | bir karesi kaymış ızgara; 5x5 ayna |

Not: uygulama 2026-12-03'ten beri yalnız 1-3. kademeyi istiyor, bu yüzden `near` ve `mirror5` hiç çıkmıyor. Zor kademesi de "ayna"ya fazla yaslanıyor (Orta'da da ayna var). Yeni kurallar en çok Orta ve Zor'u çeşitlendirmeli.

## 2. Kaynaklarda görülen şekil aileleri ve kurallar

- **BİLSEM hazırlık (bilsemteknik "Farklı Olan" sayfası):** dört örnek: (a) T harfi + kırmızı top, topun yeri farklı; (b) büyük ağaç + iki yanında küçük ağaç, yandakilerin renk eşliği bozuk; (c) kutuda damla + külah, ikisi aynı yöne bakmıyor; (d) iç içe üçgenler, en içteki üçgenin yönü dıştakine göre ters değil. Sayfa açıkça "renk, yön, sayı, parçanın yeri" kurallarını sayıyor.
- **CogAT Level 8 (2. sınıf) öğretmen kılavuzu:** şekli eğik çizgiyle ikiye bölme, eşit ↔ eşit olmayan bölme (altıgen), sivri ↔ yuvarlatılmış köşe, iki küçük şeklin yan yana olup olmaması, iç şekilde çizgi olup olmaması, büyük şeklin üstünde/altında aynı küçük şekiller.
- **CogAT 3. sınıf rehberi (open-exam-prep):** açık ↔ kapalı şekil, kendini kesen çizgi (8, X), kopuk parça sayısı, köşe sayısı (tek/çift), dik açı, paralel kenar, eğri ↔ düz, ayna simetrisi, dönme simetrisi, eşit bölme, iç içe şekil, doku, **içteki nokta sayısı = köşe sayısı**.
- **OLSAT Level A-D (anaokulu-3. sınıf, testingmom):** örnek soru: "nokta köşede değil".
- **11+ NVR (educationquizzes):** ayna simetrisi olmayan şekil; küçük şekillerin yerleşimi; ok yönü ile doku arasındaki bağ (yatay çizgili → yukarı ok).

## 3. Önerilen yeni şekiller ve kurallar (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut `mk`/`one` ile birkaç satır SVG; **O** = yeni yardımcı ya da yeni SHAPES girdisi; **Z** = yeni çizim sistemi.

| # | Ad | Kısa tarif | Kademe | Çizim | Kaynak |
|---|---|---|---|---|---|
| 1 | **Noktanın yeri** | Kare/üçgen/altıgen içinde küçük kil top. Üçünde top bir köşede, birinde kenar ortasında ya da merkezde. | Kolay-Orta | K (şekil + küçük daire; köşe koordinatları polyPts'ten) | OLSAT [testingmom](https://www.testingmom.com/tests/sections/figural-reasoning/), bilsemteknik (a) |
| 2 | **Nokta sayısı = köşe sayısı** | Üçgende 3, karede 4, beşgende 5 nokta; biri tutmuyor (karede 3 nokta). | Zor | K (mevcut count + polygon) | [open-exam-prep CogAT 3](https://open-exam-prep.com/study-guides/cogat-grade-3/paper-folding-classification/figure-classification-spatial) |
| 3 | **Eşit bölünmüş şekil** | Daire/kare/altıgen bir çizgiyle iki (Zor'da dört) eşit parçaya ayrılmış, biri eşit değil. Parçalardan biri renkli. | Orta-Zor | O (clipPath ile yarım boyama; çizgi S.dash) | [CogAT Level 8 kılavuzu](https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf) P1, P5 |
| 4 | **Açık ↔ kapalı şekil** | Halka, kare çerçeve, üçgen çerçeve (kapalı) ile C halkası, U, açık kare (açık). Kalın kil "tel" gibi. | Orta | O (S.rope benzeri kalın yol; yeni SHAPES: c-halka, u, açık kare) | open-exam-prep (topoloji) |
| 5 | **Ayna simetrisi var/yok** | Üçü simetrik (kalp, ok, ev, çam ağacı), biri simetrisiz (bayrak, L, damla eğik, şimşek). | Zor | K-O (bayrak, L zaten var; şimşek, ev eklenir) | [educationquizzes NVR](https://www.educationquizzes.com/11-plus/exam-illustrations-nvr/nvr-odd-one-out/), open-exam-prep |
| 6 | **Bileşik figür: büyük + iki küçük** | Ortada büyük şekil, iki yanında küçükleri. Üçünde küçükler aynı renkte (ya da büyükle aynı şekil), birinde değil. | Orta | K (mk üç kez, translate) | bilsemteknik (b), CogAT P4 |
| 7 | **İki parçanın yönü** | Kutuda ok + damla (ya da ok + üçgen). Üçünde ikisi aynı yöne bakıyor, birinde ters. | Zor | K (mk rot ile iki şekil) | bilsemteknik (c), educationquizzes ex.3 |
| 8 | **İç içe şeklin yönü** | Büyük üçgen içinde küçük üçgen; üçünde iç üçgen dıştakinin tersine bakıyor, birinde aynı yöne. Ok, damla, dilimli daire ile de olur. | Zor | K (inner'a rot eklemek) | bilsemteknik (d) |
| 9 | **Sivri ↔ yuvarlak köşe** | Aynı çokgenler; üçünün köşesi keskin, birinin yuvarlatılmış (ya da tersi). | Orta | K (rx/stroke-linejoin round) | CogAT Level 8 P6 |
| 10 | **Kopuk parça sayısı** | Şekil 2 parçaya bölünüp aralanmış; üçü 2 parça, biri 3 parça (ya da tek parça). | Orta-Zor | O | open-exam-prep |
| 11 | **Yeni temel şekiller** | oval, dikdörtgen, yamuk, paralelkenar, sekizgen, ev (kare + çatı), şimşek, bulut, çam ağacı. BASE/ROTS/HOLDERS havuzunu büyütür, mevcut kurallarda çeşit artar. | Hepsi | K (SHAPES'e path) | CogAT/open-exam-prep (dörtgen aileleri); bilsemteknik (ağaç) |
| 12 | **Dik açı var/yok** | Kare, dikdörtgen, dik üçgen, L ile eşkenar üçgen, baklava, altıgen. | Zor (yalnız ileride) | K | open-exam-prep |

**Önerilen yerleşim:** Kolay'a 1 ve 11 (yeni şekillerle mevcut kurallar). Orta'ya 3 (iki parça), 4, 6, 9. Zor'a 2, 5, 7, 8, 3 (dört parça). 10 ve 12 sonraya; bu yaş grubu için soyut kalabilir. Zor'da ayna (mirror4) ağırlığı azaltılabilir.

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- Hepsi okuma istemez; 1, 4, 6, 7, 8 çocuğun gündelik diline yakın ("top nerede", "ağzı açık", "aynı yöne bakıyor").
- 12 (dik açı) ve 10 (parça sayısı) 2-3. sınıf için zorlayıcı; ilk etapta önerilmez.
- **Benzer şekil çiftleri:** beşgen ↔ altıgen (küçük boyda karışır; nokta sayısı kuralında yalnız üçgen/kare/beşgen kullan); kare ↔ baklava (kare 45° dönünce baklava olur, yön kuralında kare kullanma); oval ↔ daire, dikdörtgen ↔ kare (boy kuralıyla birlikte kullanma); yamuk ↔ paralelkenar (yalnız Zor'da, ikisini aynı soruda çeldirici yapma); yuvarlatılmış köşe rx'i kil dili zaten rx=9 kullandığı için belirgin olmalı (keskin olanda rx=0, yuvarlakta rx≥16).
- **Renk körlüğü:** kırmızı-yeşil (ve turuncu-yeşil) tek ayırt edici çift olmamalı. Renk eşliğine dayanan 6 ve relcolor'da farklı rengi mavi/mor/sarı'dan seç, ya da renge ek olarak doku farkı ver.
- **Simetri kuralında** damla ve ay dönük çizildiğinde de simetrik; "simetrisiz" grubu yalnız bayrak, L, şimşek gibi gerçekten simetrisiz şekillerden kurulmalı.
- Eşit bölmede çizgi kalınlığı kil dudağıyla karışmamalı (S.dash/thin kullan).

## 5. Uygulama notu (koda geçilirse)

- Kurallar `B.GEN.odd` içindeki `kind` listesine yeni değerler olarak eklenir; çizim yalnız `S.*` yardımcılarıyla (tests/stil.test.js renk kodu yasağı).
- Yeni şekiller `SHAPES`'e `name/sym/chiral` alanlarıyla girer; `sym` doğru verilmezse rot/mirror kuralları yanlış soru üretir.
- Q.finish dengelemesi için her kuralda 3'ten fazla çeldirici adayı ver; tests/sizinti.test.js birleşik tahminci sınırı (%60) yeni kurallar için de çalıştırılmalı. Özellikle 1 ve 2'de "en çok nokta olan" ya da "tek merkezde olan" gibi soruya bakmadan seçilebilir ipuçları çıkmamalı.
- 4. kademe kuralları (`near`, `mirror5`) kullanılmıyor; `near` Zor'a taşınabilir.

## Kaynaklar (açıldı ve okundu)

- bilsemteknik, BİLSEM Farklı Olan Soruları: https://bilsemteknik.com/bilsem-sorulari/farkli-olan
- CogAT 7 Practice Activities Teacher Guide, Level 8 Nonverbal: https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
- open-exam-prep, CogAT Grade 3 Figure Classification: https://open-exam-prep.com/study-guides/cogat-grade-3/paper-folding-classification/figure-classification-spatial
- testingmom, OLSAT Figural Reasoning: https://www.testingmom.com/tests/sections/figural-reasoning/
- educationquizzes, 11+ NVR Odd One Out: https://www.educationquizzes.com/11-plus/exam-illustrations-nvr/nvr-odd-one-out/

Not: bilsemplus ve bilsemkids 3. sınıf sayfalarında "farklı olan" sorusu yok; editoryayinevi deneme PDF'i açılamadı. Bu yüzden kaynaklara alınmadı.
