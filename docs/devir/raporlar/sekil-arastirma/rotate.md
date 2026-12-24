# Döndürme (rotate) için şekil araştırması

Tarih: 2026-12-06 · Kapsam: yalnız araştırma, koda dokunulmadı · Repo durumu: main 3535471

## 1. Bugün kullanılan şekiller

`B.GEN.rotate` (js/gen-spatial.js) **tek bir şekil ailesi** kullanıyor: kareli ızgara üstünde rastgele bitişik kil karelerden oluşan "blob" (polyomino).

| Kademe | Izgara | Dolu kare | Aksan (2. renk) kare | Dönüş |
|---|---|---|---|---|
| Kolay | 3×3 | 4-5 | 1 | 1 çeyrek tur, sağa/sola |
| Orta | 4×4 | 6-8 | 2 | 1 çeyrek tur (bazen "yarım tur") |
| Zor | 5×5 | 9-11 | 3 | 1-2 çeyrek tur |
| 4. kademe | 4×4 | 6-8 | 2 | dönüş + ayna/su yansıması, iki adım |

- Renkler `S.COLOR_IDS` içinden rastgele 2 tane (kırmızı, mavi, sarı, yeşil, mor, turuncu).
- Çeldiriciler: başka açıyla dönmüş hâl, ayna görüntüsü, Zor'da tek karesi kaymış "yakın yanlış".
- `js/shapes.js` içinde döndürmeye hazır başka nesneler **var ama rotate kullanmıyor**: `flag` (bayrak), `ell` (L şekli), `GLYPHS` (F R P G J L 2 4 5 7), `arrow`, `pac` (dilimli daire), `moon`, `drop`; ayrıca Ayna türündeki `clockPic` (saat) ve `scenePic` (kart üstünde birkaç şekil).

Sonuç: çocuk her döndürme sorusunda aynı görünümde (kareli tahta) şekil görüyor. Kaynaklarda döndürme soruları ok, harf, saat, işaretli şekil, resimli nesne ve hayvanla da soruluyor.

## 2. Önerilen yeni şekiller (öncelik sırasıyla)

Ortak kural (bütün kaynaklarda aynı): döndürmede kullanılacak şekil **simetrik olmamalı**, bir "işaret noktası" (ok ucu, bayrak, nokta, boyalı köşe) taşımalı. Kare, eşkenar üçgen, daire, artı, yıldız tek başına kullanılmaz; dönünce aynı görünür.

### 1) Kart üstünde 2-3 küçük şekil ("pencereli kart")
- **Tarif:** Kare kil kart; köşelerinde/kenarlarında farklı küçük şekiller (kalp, damla, yıldız, nokta). Kart dönünce şekiller yer değiştirir.
- **Kademe:** Kolay (2 şekil, köşelerde) → Orta (3 şekil) → Zor (3 şekil + her biri yönlü: damla, ok, kalp; parçanın kendi yönü de döner).
- **Çizim:** Çok kolay. Ayna türündeki `scenePic` aynen kullanılabilir (P/O ayrımı yakın yanlışı da veriyor: "yerler doğru, damlanın yönü yanlış").
- **Kaynak:** [ilkokuldijital 3. sınıf BİLSEM atölyesi](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/) ("Pencereli Kartlar", "Şekil Dönüşümleri"); [NNAT çerçeve köşelerinde şekiller](https://testprep-online.com/nnat-spatial-visualization).
- **Risk:** Düşük. Simetrik şekiller (yıldız, daire) yalnız konum için kullanılsın.

### 2) Ok ve bükük ok
- **Tarif:** Tek kalın ok (Kolay); L biçiminde dönen ok, iki uçlu farklı renkli ok (Orta/Zor).
- **Kademe:** Kolay (düz ok, çeyrek/yarım tur), Orta-Zor (bükük ok; ayna çeldiricisi mümkün).
- **Çizim:** Çok kolay, `SHAPES.arrow` ve `S.arrow` hazır.
- **Kaynak:** [xyzakademi BİLSEM konu anlatımı, Döndürme](https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/) (oklar, 90/180/270°); [open-exam-prep CogAT 2. sınıf dönüşümler](https://open-exam-prep.com/study-guides/cogat-grade-2/figure-matrices/figure-matrices-transformations).
- **Risk:** Düz ok ayna simetrik, ayna çeldiricisi düz okla kurulamaz; ayna çeldiricisi için bükük ok şart.

### 3) Saat (akrep + yelkovan)
- **Tarif:** Kadranlı saat; tepe noktasında turuncu işaret. Saat dönünce akrep-yelkovan ve işaret birlikte döner.
- **Kademe:** Orta (iki kol farklı uzunlukta; ayna çeldiricisi zor fark edilir) / Kolay (tek kol).
- **Çizim:** Hazır: Ayna türündeki `clockPic` doğrudan döndürülebilir.
- **Kaynak:** [xyzakademi](https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/) (yelkovanın çeyrek turu); [open-exam-prep Kent testi, döndürme-yansıma](https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-rotation-reflection) (saat kolu şekli).
- **Risk:** Çocuk "saati okumaya" kayabilir; soru metni "saat kartı dönerse" diye kurulmalı.

### 4) İşaretli şekil (nokta, boyalı köşe, çentik)
- **Tarif:** Dik üçgen, yamuk, bayrak gibi kil parça; bir köşesinde renkli nokta ya da boyalı köşe.
- **Kademe:** Kolay (tek işaret) → Orta (iki işaret, farklı renk).
- **Çizim:** Kolay; `SHAPES` + küçük daire.
- **Kaynak:** [open-exam-prep Kent testi](https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-rotation-reflection) ("tek bir işaret noktasını izle"); [open-exam-prep CogAT 2](https://open-exam-prep.com/study-guides/cogat-grade-2/figure-matrices/figure-matrices-transformations) (bayrak, ofset nokta).
- **Risk:** Düşük. "İşaret doğru köşede ama şekil aynalı" iyi bir Orta çeldiricisi.

### 5) Eldiven / el (sağ el - sol el)
- **Tarif:** Başparmağı ayrı kil eldiven; Zor'da işaret eden el.
- **Kademe:** Kolay-Orta; ayna çeldiricisi (sol el) Zor için çok uygun.
- **Çizim:** Orta (tek path ile eldiven çizilir; parmaklı el zor, raster önerilir).
- **Kaynak:** [Effect of Body-Related Stimuli on Mental Rotation, PMC6362092](https://pmc.ncbi.nlm.nih.gov/articles/PMC6362092) (6-9 yaş çocuklar el ve yüz resimlerinde, soyut L çizgisinden daha başarılı; soyut çizgi en zor).
- **Risk:** Sağ/sol karışması zaten ölçülen şey; renk tek tutulmalı.

### 6) Hayvan silüeti / çizimi (balık, kuş, salyangoz, kedi)
- **Tarif:** Tek renk kil hayvan, yan profilden (baş bir tarafta, kuyruk öbür tarafta).
- **Kademe:** Kolay (balık, salyangoz) → Orta (kedi, kuş; ayna çeldiricisi).
- **Çizim:** SVG'de balık/salyangoz kolay; kedi/kuş için Canva kil raster (assets/kil) daha iyi.
- **Kaynak:** [Spatial Learning, Animal Mental Rotation](https://www.spatiallearning.org/tools/animal-mental-rotation) (hayvan çizimli zihinde döndürme, 4-6 yaş); [Quaiser-Pohl Picture Rotation Test anılan çalışma](https://pmc.ncbi.nlm.nih.gov/articles/PMC4923767).
- **Risk:** PMC6362092'ye göre çocuklar hayvan **yüzlerinde** zorlanıyor; yüz değil bütün gövde profili kullanılmalı.

### 7) Yönlü nesneler (tekne, araba, ayakkabı, çaydanlık)
- **Tarif:** Önü/arkası belli günlük nesne.
- **Kademe:** Kolay.
- **Çizim:** Tekne ve araba SVG'de kolay; ayakkabı/çaydanlık raster.
- **Kaynak:** [EdPlace 3. sınıf 2D döndürme](https://www.edplace.com/worksheet_info/11+/keystage2/year3/topic/1148/8135/2d-rotation-y3-level-2b) (tekne resmi).
- **Risk:** Ters dönmüş araba çocuğa "yanlış" görünebilir; bu iyi bir zorlayıcı ama Kolay'da yalnız çeyrek tur.

### 8) Dilimli daire (pasta, renkli çeyrekler)
- **Tarif:** Dört dilimi farklı renk daire ya da bir dilimi eksik daire (`pac`).
- **Kademe:** Orta-Zor (yarım tur ile ayna farkı ancak renk sırasıyla görülür).
- **Çizim:** Kolay.
- **Kaynak:** [ilkokuldijital, Şekil Dönüşümleri](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/) (renkli desene 90° döndürme).
- **Risk:** **Renk körlüğü:** komşu dilimlerde kırmızı-yeşil yan yana gelmesin; dilimlerde desen (çizgili/dolu) de kullanılabilir.

### 9) Harf ve rakam biçimleri (F, L, P, 4, 7)
- **Tarif:** Kil harf/rakam; okuma gerektirmez, şekil olarak kullanılır.
- **Kademe:** Orta-Zor.
- **Çizim:** Hazır (`GLYPHS`, `objDraw`).
- **Kaynak:** [xyzakademi](https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/) (L, T, F); [open-exam-prep Kent](https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-rotation-reflection) (F ile yarım tur-ayna farkı).
- **Risk:** 6/9, N/Z, S, b/d/p/q **kullanılmamalı** (döndürünce başka harf olur). L'nin aynası J'ye benzer; çocuk "J harfi" diye eleyebilir, bu bilinçli kullanılmalı.

### 10) Şimşek ve ay-yıldız gibi tek parça yönlü semboller
- **Tarif:** Kil şimşek (zikzak), hilal.
- **Kademe:** Kolay-Orta.
- **Çizim:** Kolay; `moon` hazır, şimşek tek path.
- **Kaynak:** [open-exam-prep CogAT 2](https://open-exam-prep.com/study-guides/cogat-grade-2/figure-matrices/figure-matrices-transformations) (şimşek).
- **Risk:** Hilal ayna simetrik (ayna çeldiricisi kurulamaz); şimşek kurulabilir.

### 11) Tek renkli kareli şekil (aksansız) — mevcut ailenin Zor varyantı
- **Tarif:** Bugünkü blob, ama aksan karesi yok, tek renk.
- **Kademe:** Zor.
- **Kaynak:** [Rotated Colour Cube Test, PMC4923767](https://pmc.ncbi.nlm.nih.gov/articles/PMC4923767): 7-10 yaşta renk ipucu kalkınca doğruluk %83,5'ten %48,7'ye düştü.
- **Risk:** Çok zorlaşabilir; yalnız Zor'da ve az sayıda.

### 12) Tek renkli izometrik küp (3 yüzü renkli) — ileri, isteğe bağlı
- **Kaynak:** aynı RCCT çalışması. `isoCube` hazır, ama Küp Döndürme (roll) türüyle çakışır; önerim rotate'e **koymamak**.

## 3. Uygulama notu

- **Hızlı kazanç (yalnız mevcut çizimlerle):** 1 (scenePic), 2 (arrow), 3 (clockPic), 9 (GLYPHS), 10 (moon) yeni çizim gerektirmeden rotate'e bağlanabilir. Her soruda nesne ailesi rastgele seçilsin, kareli şekil oranı ~%40'a insin.
- **Yeni SVG gerekenler:** işaretli şekil, eldiven, şimşek, tekne/araba, balık. Hepsi `S.objDraw` sözleşmesine `chiral` bayrağıyla eklenmeli (ayna farkı olan şekiller).
- **Raster gerekenler:** kedi/kuş, parmaklı el. Canva kil hattı (project-overview notu) ile.
- **Soru biçimi ekle:** "Döndürülmüş şekiller arasından verilen şeklin aynısını bul" (dönüş miktarı söylenmez, şıklar farklı açılarda, biri dışında hepsi ayna). Kaynak: [yapayzekaokulum BİLSEM deneme](https://www.yapayzekaokulum.com/bilsem-deneme) ("zihinsel döndürme" tanımı). Okuma yükü daha az, sınava daha yakın.
- **45° dönüş:** [xyzakademi](https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/) çapraz okla 45° dönüşten söz ediyor; ızgara şekillerle olmaz, yalnız ok/saat ailesinde ve en fazla Zor'da düşünülmeli.
- **Renk körlüğü:** Aksan ve dilim renklerinde kırmızı-yeşil çiftini tek ayırt edici olarak kullanma; COLOR_IDS'te ikisi de var.
- **Sızıntı:** Yeni ailelerde de çeldirici adayını 3'ten fazla ver (tests/sizinti.test.js eşiği).

## 4. Doğrulanamayanlar
- BİLSEM tablet sınavının döndürme sorularında hangi şekillerin çıktığı resmî olarak bilinmiyor (MEB içerik yayımlamıyor); yukarıdaki BİLSEM kaynakları gayriresmî hazırlık siteleri.
- Editör Yayınevi örnek deneme PDF'i ve Scribd belgeleri açılamadı, rapora alınmadı.
