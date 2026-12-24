# Şekil Benzetmesi (analogy): şekil araştırması

Tarih: 2026-12-06 · Repo: main `3535471` · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün ne kullanılıyor (js/gen-visual.js, `B.GEN.analogy`)

Soru düzeni: A → B ┊ C → ? (4 şık). Kademeye göre türler:

| Kademe | Tür | Ne değişiyor |
|---|---|---|
| 1 | figs1 | tek kural: dönme, içine küçük şekil, sayı +1, dolgu (dolu/boş), renk, boyut |
| 2 | figs2 | iki kural birlikte (ör. dönme+renk, sayı+dolgu) |
| 3 | figs3 / gridtf | üç kural birlikte; kareli şeklin 90/180/270 dönmesi |
| 4 | gridtf / inout / figs3x | kareli şekilde dönme + ayna; iç-dış yer değiştirme (renkleriyle); 3 kural (biri iç şekil) |

Şekil havuzları:
- **BASE**: daire, kare, üçgen, yıldız, kalp, beşgen, altıgen, artı, baklava
- **ROTS** (yönü belli): ok, üçgen, kalp, damla, ay, dilimli daire, yarım daire
- **HOLDERS** (içine şekil alan): daire, kare, üçgen, altıgen, beşgen, kalp, baklava
- İç şekil: daire, kare, üçgen, yıldız
- Kareli şekil (3×3 / 4×4 blok, 2 renk). Not: bayrak ve L şekli `shapes.js`'te var ama analogy'de kullanılmıyor.
- Özellikler: 6 renk, 3 boy (büyük/orta/küçük), 3 dolgu (dolu/boş/çizgili), adet 1-4.

**Boşluklar**: Şeklin *kendisi* hiç değişmiyor (kare hep kare kalıyor), şeklin üstünde konumu değişen küçük bir öğe yok, şeklin bir *parçası* boyanmıyor/silinmiyor, iki şeklin yan yana/üst üste düzeni yok, resimli (nesne) benzetme yok.

## 2. Kaynaklarda bu türün şekil aileleri

- CogAT "Figure Analogy" örnekleri: nokta ekleme/çıkarma, gölgeleme adımı (boş → gri → dolu), 90/180 dönme, dikey aynaya göre yansıma, bir konum sola/aşağı kayma, "sıradaki şekle geçme"; çoğu iki kuralı birleştiriyor.
- IMak (bilimsel madde üreteci): ana şekil dönmesi, ayna, bir çizgi parçasının silinmesi, köşedeki noktanın bir/iki kenar kayması. Zorluk sırası (zordan kolaya): saat yönü tersine kısa dönüş > uzun dönüş > ayna > saat yönünde kısa dönüş > nokta kayması. Kural sayısı arttıkça doğruluk düşüyor (r = −0,60).
- Raven/matris üreteçleri (Yang ve ark. 2021 derlemesi): ekleme, çıkarma, ilerleme, açık/kapalı şekil, yerleşim düzenleri (yan yana, üst üste, iç-dış, 2×2).
- TestPrep (CogAT): siyah-beyaz alanların yer değiştirmesi + dönme; çizgili daire → küçülüp çizgilerin ortasına oturma.
- OLSAT: iç-dış yer değiştirip yeni dıştakinin boyanması (bizde "inout" var, boyama eki yok).
- NNAT: "desen saat yönünde ilerliyor" (köşedeki öğe dönüyor).
- Türk hazırlık kaynakları (ilkokuldijital, Fenomen Çocuk "Benzetim", MentalUP BİLSEM demo): şekilde renk değişimi, yıldız sayısı + renk, ve **resimli ilişki** (rüzgârgülü→yel değirmeni, futbol topu→kale gibi).

## 3. Önerilen yeni şekiller / kurallar (öncelik sırasıyla)

| # | Ad | Kısa tarif | Kademe | Çizim (kil dili) | bu yaş grubu / karışma riski | Kaynak |
|---|---|---|---|---|---|---|
| 1 | **Kenar sayısı +1** | Üçgen→kare; aynı kural: beşgen→altıgen. Şeklin kendisi değişir. | Kolay–Orta | Kolay: mevcut SHAPES yeter, yalnız sıra (üçgen, kare, beşgen, altıgen) | Beşgen/altıgen küçükte karışabilir; büyük boy kullan, köşe sayısı sorusunu Orta'dan başlat | [CogAT ("next shape")](https://www.cogat.org/figure-analogy-practice/) |
| 2 | **Nokta (benek) ekle/çıkar** | Şeklin üstünde 1-4 beyaz benek (uğur böceği gibi); A→B bir benek eklenir/silinir. | Kolay | Kolay: `S.badge` benzeri küçük daire, dudak+parlaklık | Renk gerektirmez, renk körlüğüne uygun. Mevcut "adet"le karışmasın: adet = şekil sayısı, benek = şekil üstü | [CogAT](https://www.cogat.org/figure-analogy-practice/) |
| 3 | **Köşede gezen nokta** | Kare/üçgende köşelerden birinde küçük top; A→B top saat yönünde bir köşe ilerler. | Orta (2 köşe: Zor) | Kolay: şekil + konumlu küçük daire | Dönmeyle karışabilir; şekil dönmesin, yalnız nokta gezsin. İlk kez "konum" kavramı | [IMak](https://pmc.ncbi.nlm.nih.gov/articles/PMC6087760/), [NNAT](https://www.testingmom.com/tests/nnat-test/nnat-sections/nnat-reasoning-analogy/) |
| 4 | **Dilim boyama (yarım/çeyrek)** | Daire ya da kare 4 dilime bölünmüş, bir dilimi boyalı; A→B boyalı dilim bir adım döner ya da bir dilim daha boyanır. | Orta | Orta: clipPath ile dilim, `pac` yolu benzeri | Renkten bağımsız (konum), iyi. Dönme yönü (sağa/sola) bu yaş grubu için Orta-Zor | [CogAT gölgeleme](https://www.cogat.org/figure-analogy-practice/), [Yang 2021](https://cdn.vanderbilt.edu/t2-my/my-prd/wp-content/uploads/sites/2127/2022/02/Yang-et-al-2021-automatic-item-generation-of-figural-analogy-problems-a-review-and-outlook.pdf) |
| 5 | **Gölgeleme adımı (açık → orta → koyu)** | Aynı rengin üç tonu (tint → fill → edge); A→B bir ton koyulaşır. Mevcut dolu/boş'un üç adımlı hâli. | Kolay–Orta | Kolay: COLORS zaten tint/fill/edge taşıyor | Ton farkı sarıda zayıf; sarıyı bu kuraldan çıkar. Renk körü için tonlar parlaklıkla ayrışıyor, iyi | [CogAT](https://www.cogat.org/figure-analogy-practice/) |
| 6 | **Çizgi ekle/sil** | Şeklin içinde artı ya da çarpı biçimli 1-4 kol; A→B bir kol silinir/eklenir. | Orta | Kolay: `S.dash`/kalın çizgi, kil kenarlı | Çizgili dolguyla karışmasın: çizgili dolgu ile aynı soruda kullanma | [IMak](https://pmc.ncbi.nlm.nih.gov/articles/PMC6087760/), [TestPrep](https://www.testprep-online.com/cogat-nonverbal) |
| 7 | **İki renkli şekilde renk takası** | Şekil ikiye bölünmüş (sol yarı mavi, sağ yarı sarı); A→B yarıların renkleri yer değiştirir. Zor'da + dönme. | Orta–Zor | Orta: iki yarım yol | Kırmızı-yeşil çiftini aynı şekilde kullanma (renk körlüğü) | [TestPrep](https://www.testprep-online.com/cogat-nonverbal) |
| 8 | **Bütünden parça (kesme)** | Kare → yarısı (üçgen ya da dikdörtgen), daire → yarım daire; aynı kesme C'ye uygulanır. | Orta | Kolay: yarım daire var; kare yarısı yeni yol | "Hangi yarı kaldı" belirsizliği: kesik kısmı kesikli hayalet (`S.ghost`) olarak göster | [Yang 2021 (çıkarma)](https://cdn.vanderbilt.edu/t2-my/my-prd/wp-content/uploads/sites/2127/2022/02/Yang-et-al-2021-automatic-item-generation-of-figural-analogy-problems-a-review-and-outlook.pdf), [Reasoningability](https://www.reasoningability.com/non-verbal/shape-construction-visual/visual-analogy/) |
| 9 | **Yan yana → üst üste** | İki şekil yan yana durur; B'de üst üste (ya da sıraları ters) dizilir. | Orta | Kolay: iki `figAt` yerleşimi | Konum kavramı yeni; sıra tersine dönmesi Zor'a | [Yang 2021 (RAVEN düzenleri)](https://cdn.vanderbilt.edu/t2-my/my-prd/wp-content/uploads/sites/2127/2022/02/Yang-et-al-2021-automatic-item-generation-of-figural-analogy-problems-a-review-and-outlook.pdf), [Reasoningability](https://www.reasoningability.com/non-verbal/shape-construction-visual/visual-analogy/) |
| 10 | **İç-dış takası + boyama** | Mevcut "inout" kuralına ek: yeni dıştaki şeklin içi boşalır/dolar. | Zor | Kolay: var olanın üstüne | Üç adımlı, yalnız Zor | [OLSAT](https://www.giftedready.com/olsat/figural-reasoning/) |
| 11 | **Bayrak / L şekli dönme-ayna** | `shapes.js`'teki bayrak ve L (kiral şekiller) analogy'ye: A→B ayna, C'ye ayna. Kareli şekilden daha somut. | Orta | Hazır (`randObj kind:'shape'`) | Ayna/dönme karışması zaten çeldirici olarak işe yarar | [IMak](https://pmc.ncbi.nlm.nih.gov/articles/PMC6087760/), [CogAT](https://www.cogat.org/figure-analogy-practice/) |
| 12 | **Resimli ilişki benzetmesi** | Nesne çiftleri: balık→su ise arı→kovan; top→kale ise basketbol topu→pota; küçük→büyük (yavru→anne). Okuma yok. | Kolay | Zor: kil tarzı resim seti gerekir (Canva hattı), emoji kullanma | Kültürel bilgi ister; çocuğun tanıdığı nesnelerle sınırla | [CogAT 2. sınıf](https://www.cogat.org/practice/grade-2-cogat-practice/), [MentalUP BİLSEM kitabı](https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf), [Fenomen Çocuk Görsel Algı](https://fenomencocuk.com/wp-content/uploads/2023/06/Gorsel-Algi-3.-Sinif-Bilsem.pdf) |

## 4. Uygulama notu

- **İlk dalga (ucuz, çok kazanç)**: 1, 2, 3, 5, 11. Hepsi mevcut `S.*` yardımcılarıyla çizilir, yeni renk kodu gerekmez (`tests/stil.test.js` uyumlu). Bunlar `figs1/figs2` kural listesine yeni `id` olarak (`sides`, `dots`, `corner`, `shade`) eklenebilir; `T.push({ap, alt, txt})` kalıbı aynen uyar.
- **İkinci dalga**: 4, 6, 7, 8, 9 (yeni küçük SVG yolları + `shapes.js`'e iki-üç yardımcı).
- **Ayrı iş**: 12 resimli benzetme; ayrı alt tür ya da yeni kategori, kil resim seti (Canva) ister.
- Zorluk dağılımı önerisi (IMak bulgusuna dayalı): Kolay'da tek kural + nokta/benek/renk/ton; Orta'da kenar sayısı, köşede gezen nokta, dilim, kesme; Zor'da sola dönüş + ikinci kural, renk takası + dönme. Kural sayısı zorluğun en güçlü belirleyicisi, şekil çeşidi değil.
- **Belirsizlik tuzakları**: "sayı +1" ile "iki katı" (kodda zaten önleniyor); kenar sayısında 5→6 ile 5→7 (yedigen yok, sorun değil); benek ve şekil adedi aynı soruda olmasın; çizgi kolu ile çizgili dolgu aynı soruda olmasın.
- **Çeldirici için**: her yeni kural için en az 3 yanlış aday ver (ör. benekte −1, +2, aynı), `Q.finish` dengelesin (tests/sizinti.test.js sınırı).
- Sınav içeriği resmen gizli (MEB kılavuzu §4.2-b); öneriler gayriresmî hazırlık kaynakları ve benzer testlere (CogAT, NNAT, OLSAT, Raven türevleri) dayanıyor.

## 5. Kaynaklar (hepsi 2026-12-06'da açıldı)

- CogAT.org, Supplemental Figure Analogy Practice: https://www.cogat.org/figure-analogy-practice/
- CogAT.org, Grade 2 practice (resimli benzetme): https://www.cogat.org/practice/grade-2-cogat-practice/
- Blum & Holling 2018, IMak (PMC): https://pmc.ncbi.nlm.nih.gov/articles/PMC6087760/
- Yang ve ark. 2021, figürsel analoji madde üretimi derlemesi: https://cdn.vanderbilt.edu/t2-my/my-prd/wp-content/uploads/sites/2127/2022/02/Yang-et-al-2021-automatic-item-generation-of-figural-analogy-problems-a-review-and-outlook.pdf
- TestPrep-Online, CogAT Nonverbal: https://www.testprep-online.com/cogat-nonverbal
- GiftedReady, OLSAT Figural Reasoning: https://www.giftedready.com/olsat/figural-reasoning/
- TestingMom, NNAT Reasoning by Analogy: https://www.testingmom.com/tests/nnat-test/nnat-sections/nnat-reasoning-analogy/
- ReasoningAbility, Visual Analogy: https://www.reasoningability.com/non-verbal/shape-construction-visual/visual-analogy/
- İlkokul Dijital, 3. Sınıf BİLSEM (görsel analoji örneği): https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- Fenomen Çocuk, Görsel Algı 3. Sınıf BİLSEM denemesi (Benzetim): https://fenomencocuk.com/wp-content/uploads/2023/06/Gorsel-Algi-3.-Sinif-Bilsem.pdf
- MentalUP, BİLSEM Hazırlık Kitabı (BİLSEM demo örneği): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
