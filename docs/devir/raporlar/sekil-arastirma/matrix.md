# Matris (Şekil Tablosu) için şekil araştırması

Tarih: 2026-12-06. Kapsam: yalnızca araştırma, kod değişmedi. Repo durumu: main, 3535471.

## 1. Bugün matris türünde neler var

Üreteç: `B.GEN.matrix` (`js/gen-visual.js`), çizim: `S.figAt` / `one()` (`js/shapes.js`).

**Şekiller**
- Temel havuz (BASE): daire, kare, üçgen, yıldız, kalp, beşgen, altıgen, artı, baklava.
- Dönen şekiller (ROTS, yön kuralı varsa): ok, üçgen, kalp, damla, ay, dilimli daire (pac), yarım daire.
- Üst üste koyma tabloları (union/xor): 3×3 kareli ızgarada boyalı kareler, tek renk.

**Değişen özellikler**
- Renk: 6 renk (kırmızı, mavi, sarı, yeşil, mor, turuncu).
- Sayı: 1–4 adet (kutuda sabit dizilim).
- Boyut: büyük / orta / küçük.
- Dolgu: dolu / boş / çizgili.
- Yön: 90° adımlarla dönme.

**Kurallar (kademeye göre)**
- Kolay: `rc1` (satır bir özelliği, sütun başka bir özelliği belirler), `latin1` (her satır ve sütunda her şekil bir kez).
- Orta: `latin2` (şekil ve renk dağılımı), `rc` (iki şekil dışı özellik).
- Zor: `latin3`, `sum` (1. ve 2. kutudaki sayılar toplanır), `union` (birleşim).
- En zor: `xor` (ortak kareler silinir), `latin4`.

**Eksik kalan kural aileleri**: konum kayması (bir öğenin kutu içinde yer değiştirmesi), sıralı ilerleme (boş → yarım → dolu gibi), iki katmanlı hücre (zemin + şekil, üst + alt). Hazırlık kaynaklarında ve Raven/NNAT tarzı testlerde bunlar sık geçiyor; aşağıdaki önerilerin çoğu bu boşluğu dolduruyor.

## 2. Kaynaklarda görülen şekil aileleri (özet)

- **Türkçe hazırlık siteleri**: renkli daire, kare, üçgen ve baklava; sayılacak yıldızlar; ok yönü (90°, 45°, 180°); dolgu sırası (boş, yarım, dolu), desenler (düz, çizgili, noktalı), beyaz/gri/siyah tonlar; bir hücre kayma; çeyrek tur dönen kesik köşe; renkleri saat yönünde dönen çiçek yaprakları; şekil içinde iç işaret (eksi, artı, daire). Hepsi "resmî değil" uyarısı yapıyor.
- **NNAT**: mavi, sarı, beyaz üç renk; X çizgili kare, artı çizgili kare, baklava; zemin rengi ile şekil renginin satıra göre değişmesi; köşelere yerleşmiş kareler ve ortada şekil (yansıma); üst/alt iki şeklin yer değiştirmesi; köşegen çizgiyle ikiye bölünmüş kutu.
- **CogAT (2. sınıf, Level 8 pratik kılavuzu)**: ikiye kesilip koyulaşan üçgen, ortası oyulmuş kare, köşelerinde kalp olan kare (çevirme), S şekli + eklenen çizgi, dört bölmeli kutuda iki şeklin yer değiştirmesi, beyaz/koyu dolgu sırası.
- **Raven / RAVEN veri seti / otomatik soru üretimi literatürü**: düzenler (tek merkez, 2×2 ve 3×3 ızgara, sol-sağ, üst-alt, iç-dış); özellikler sayı, konum, tür, boyut, renk; kurallar sabit, ilerleme, aritmetik, üçlü dağılım; ek olarak birleşim/kesişim/xor, yol boyunca ilerleyen nokta, çizgi parçaları, açık/kapalı şekil.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim notları kil dili için: tek renk gövde + dudak + parlaklık (`one()` ile aynı yol). "Kolay" = mevcut `SHAPES` tanımına bir `d` yolu eklemek yeter; "Orta" = `one()` / `fig()` içinde yeni bir katman gerekir; "Zor" = yeni hücre düzeni gerekir.

| # | Şekil / öğe | Kısa tarif | Kademe | Çizim | Kaynak |
|---|---|---|---|---|---|
| 1 | **Yarım dolgu** (4. dolgu durumu) | Şeklin sol (ya da alt) yarısı dolu, öbür yarısı boş. Boş → yarım → dolu sıralı ilerleme kuralı kurulur. | Kolay–Orta | Orta: `clipPath` ile yarım boyama; boş kenar halkası korunur | ailevegitim, bilsemkids blog |
| 2 | **Çeyreği boyalı daire/kare** (dönen dilim) | Daire ya da kare 4'e bölünmüş, bir çeyreği renkli. Her adımda dilim saat yönünde bir çeyrek ilerler. | Orta | Kolay: çeyrek yay yolu + ince bölme çizgileri | bilsemteknik matris (kesik köşe), CogAT P6 |
| 3 | **Köşede gezen nokta** | Büyük boş kare/daire, köşesinde (ya da kenarında) küçük nokta. Nokta her adımda bir köşe ilerler. | Kolay–Orta | Kolay: mevcut şekil + küçük `circle` konumu | ailevegitim (konum kayması), arXiv 2201.08450 (IMak nokta yolu) |
| 4 | **Çizgili kare ailesi** | Kare içinde X, artı (+), tek köşegen (\ ya da /), yatay, dikey çizgi. Latin dağılımına çok uygun, renksiz de çalışır. | Kolay | Kolay: kare + `S.dash` benzeri kalın kil çizgi | NNAT Level B örneği (testprep-online) |
| 5 | **İç işaretli şekil** | Büyük şeklin ortasında küçük işaret: nokta, artı, eksi, halka. İkinci bir latin özelliği olur (şekil × işaret). | Kolay–Orta | Kolay: `f.inner` mekanizması var; 4 küçük işaret yolu eklenir | MentalUP BİLSEM kitabı s.17 örneği |
| 6 | **Zar yüzü düzeni** (1–6 nokta) | Sayı özelliği için 4'ten sonrası: zar dizilimiyle 5 ve 6. Toplama kuralında daha geniş aralık. | Kolay (1–3) / Orta (4–6) | Kolay: `COUNT_LAYOUT`'a 5 ve 6 eklemek | bilsemkids 2. sınıf (sayılan yıldızlar), RAVEN (sayı/aritmetik) |
| 7 | **Noktalı dolgu** (desen) | Çizgiliye ek ikinci desen: şeklin içi puantiyeli. Renk körlüğünde renk yerine desenle ayırt etmeyi sağlar. | Orta | Kolay: `bz-st-*` gibi `pattern` tanımı | ailevegitim, bilsemkids blog (düz/çizgili/noktalı) |
| 8 | **Zemin + şekil rengi** (iki katmanlı renk) | Kutunun zemini renkli, şekil başka renk. Satır zemini, sütun şekli belirler. | Orta–Zor | Orta: hücre zemini `tint` ile boyanır; `S.tile` için renk seçeneği gerekir | NNAT Level B serial reasoning örneği |
| 9 | **Saat ibresi / tek çubuk** | Daire kadran içinde tek kalın çubuk. 45° adımlarla döner (8 yön). 90° adımlı oka göre bir üst zorluk. | Orta (90°) / Zor (45°) | Kolay: daire + çubuk | bilsemkids blog (45° dönme), ailevegitim (yön) |
| 10 | **İç içe halkalar** | 1, 2, 3 eşmerkezli halka (ya da iç içe kare). Sayı özelliğinin "gömülü" biçimi. | Kolay | Kolay: ölçekli boş şekiller | arXiv 2201.08450 (embedding, Hornke & Habon), CogAT P3 |
| 11 | **İki şekilli hücre: üst/alt yer değiştirme** | Hücrede biri üstte biri altta iki şekil; kural yerlerini (ve renklerini) değiştirir. | Zor | Zor: yeni hücre düzeni (`up-down`) | NNAT analoji örneği, RAVEN up-down/left-right |
| 12 | **Dört yapraklı çiçek** | Merkez + 4 yaprak, yaprak renkleri her adımda saat yönünde bir yaprak kayar. Çocuğa sıcak gelen nesne. | Zor | Orta: 4 damla yolu döndürülerek | bilsemteknik matris sayfası |

### Neden bu sıra
- 1–5 mevcut kural motoruna (rc, latin) yeni değer havuzu olarak takılabilir; az kodla çok çeşit getirir.
- 1, 2, 3 ve 9 "sıralı ilerleme" ve "konum kayması" kurallarını açar; bugün matriste bu aile yok.
- 4, 7 ve 10 renge dayanmadığı için renk körlüğüne karşı güvenli.
- 8, 11, 12 en çok emek isteyen, Zor kademeye ayrılacak işler.

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- Hepsi okuma gerektirmez; 2–3. sınıf seviyesinde. 45° yön (#9) ve iki katmanlı renk (#8) bu yaş grubu için gerçekten zor, yalnız Zor kademede kullanılmalı.
- **Benzer şekil çiftleri**: X çizgili kare ile artı çizgili kare küçük boyutta karışabilir, çizgiler kalın olmalı. Çeyrek dilim (#2) ile mevcut `pac` (dilimli daire) birlikte kullanılmamalı. Artı iç işareti (#5) ile mevcut "artı" temel şekli aynı tabloda olmamalı. Yarım dolgu (#1) ile `semi` (yarım daire) aynı tabloda olmamalı. Baklava ile 45° dönmüş kare zaten bilinen bir risk; köşegen çizgili kareyle de karışabilir.
- **Renk körlüğü**: mevcut 6 renkte kırmızı–yeşil ve kırmızı–turuncu çiftleri en riskli. Renk kuralı olan tablolarda bu çiftleri aynı tabloda kullanmamak ya da rengi desen/şekille pekiştirmek önerilir. Zemin + şekil renginde (#8) zemin için yalnız açık `tint` tonları, şekil için koyu tonlar kullanılmalı.
- **Küçük boyut**: zar 5–6 nokta ve iç işaretler sayı/boyut özelliğiyle birleşince çok küçülür; bu özellikler "küçük boyut" ile aynı soruda olmamalı.

## 5. Uygulama notu (yapılırsa)

- Yeni şekil yolları ve desenler yalnız `js/shapes.js` içine; renk kodu `gen-*.js` içine yazılamaz (`tests/stil.test.js`).
- 1, 6, 7: `one()` ve `COUNT_LAYOUT` / `FILL_NAMES` genişletmesi; `FILLS3` yanında 4'lü dolgu havuzu.
- 2, 3, 9: yeni bir `pos` özelliği (0–3 ya da 0–7) ve `attrVals` içinde ilerleme üreteci; açıklama metni "her adımda bir çeyrek ilerliyor".
- 4, 5, 10: `SHAPES` içine yeni yollar ya da `inner` için küçük işaret seti; `sym` değerleri (X ve artı 90, köşegen 180) doğru verilmeli ki dönme kuralları yanlış cevap üretmesin.
- Çeldiriciler `figSpread` / `Q.finish` ile dengelenmeli; yeni özellikler için 3'ten fazla aday verilmeli ki sızıntı testi (`tests/sizinti.test.js`) geçsin.

## Kaynaklar (erişildi ve içerik doğrulandı, 2026-12-06)

- bilsemkids, 2. sınıf matris soruları: https://bilsemkids.com/sorular/2-sinif/matris-sorulari
- bilsemkids, matris çözüm teknikleri: https://bilsemkids.com/blog/bilsem-matris-sorulari-cozum-teknikleri
- ailevegitim, BİLSEM matris soruları: https://ailevegitim.com/bilsem-matris-sorulari/
- bilsemteknik, matris örnekleri: https://bilsemteknik.com/bilsem-sorulari/matris
- MentalUP, BİLSEM'e hazırlık kitabı (PDF): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- TestPrep-Online, NNAT soru türleri: https://testprep-online.com/nnat-question-types
- TestPrep-Online, NNAT Level B örnek test: https://testprep-online.com/nnat-b-free-sample
- CogAT 7 pratik etkinlikleri öğretmen kılavuzu, Level 8 sözel olmayan testler (PDF): https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
- Zhang ve ark., RAVEN veri seti: https://arxiv.org/pdf/1903.02741
- Şekilsel analoji sorularının otomatik üretimi derlemesi: https://arxiv.org/pdf/2201.08450

Not: Türkçe hazırlık sitelerinin hepsi ticari ve gayriresmî; resmî BİLSEM içerikleri yayımlanmıyor. Sayfalardaki görseller doğrudan görülemedi, tarifler sayfaların yazılı açıklamalarından alındı.
