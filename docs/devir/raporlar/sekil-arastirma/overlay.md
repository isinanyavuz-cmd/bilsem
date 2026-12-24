# Şeffaf Kâğıt (overlay) için şekil araştırması

Tarih: 2026-12-06 · Kapsam: yalnız araştırma, koda dokunulmadı.

## 1. Bugün kullanılan şekiller

Kaynak: `js/gen-sinif3.js` içinde `B.GEN.overlay` (main, 2026-12-06).

- Tek öğe var: **ızgaradaki siyah kare**. Kâğıtlar `S.Grid.draw(..., {glass: true})` ile mavi cam zeminde çiziliyor.
- Kural tek: **birleşim** (bir kâğıtta siyahsa sonuçta da siyah).
- Kademeler: Kolay 3x3 iki kâğıt, Orta 4x4 iki kâğıt, Zor 4x4 üç kâğıt, 4. kademe 2-3 kâğıt ve bazılarında çeyrek/yarım tur döndürme.
- Çeldiriciler: döndürmesiz hâl, ters yön, XOR (yalnız birinde siyah), kesişim (ikisinde de siyah), tek kare değişikliği.
- Aynı birleşim/XOR fikri `matrix` türünde de var (`overlayMatrix`, 3x3 tek renk ızgara).

Sonuç: tür mantık olarak sağlam ama görsel olarak tekdüze. Her soru "siyah kare deseni" gibi görünüyor; şekil, çizgi, yarım kare ya da tanıdık resim yok.

## 2. Araştırmadan çıkanlar (kısa)

- BİLSEM'in resmî içeriği yayımlanmıyor. Türkçe hazırlık kaynaklarında "şeffaf kâğıt / üst üste koyma" sorusunu metin olarak doğrulayabileceğim bir örnek **bulamadım** (MentalUP BİLSEM kitabında da yok). Bu tür, BİLSEM'den çok yurt dışı yetenek testlerinden ve "superimposition" sorularından geliyor.
- Yurt dışı kaynaklarda bindirme kuralları: **birleşim** (her çizgi, eğri ve nokta sonuca geçer), **fark**, **kesişim** (yalnız ikisinde de olan), **XOR** (çakışan çizgiler silinir). Öğe türleri: kare içi çizgiler (orta çizgi, artı, köşegen, X), dörde bölünmüş daireler, 3x3 ızgaralar, çizgi parçaları ve siyah/beyaz noktalar, taramalı dolgular (yatay, çapraz, dikey).
- TACHS hazırlığında "matrix union": 2 sütun x 3 sıra = 6 daire, bir dairede herhangi birinde koyu varsa sonuçta koyu.
- NNAT "uzamsal görselleştirme" bölümünde çocuk bir resmin ayrı parçalarını görüp birleşmiş hâlini seçiyor.
- Hindistan sınavlarında yaygın ayrı bir soru tipi: **şeffaf kâğıt kesikli çizgiden katlanınca desen nasıl görünür** (katlanan yarı aynalanıp öbür yarının üstüne biner).
- NRICH (Cambridge, 7-11 yaş): iki şekil (ör. kare ve üçgen) üst üste kaydırılınca ortak bölgenin hangi şekil olduğunu kafada bulma.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim notu: "Kolay" = mevcut `S.Grid`/`S.block`/`SHAPES` yardımcılarıyla birkaç satır; "Orta" = yeni küçük yardımcı (hücre içi path); "Zor" = yeni çizim dili.

| # | Ad | Tarif | Kademe | Çizim | Karışma riski / not |
|---|----|-------|--------|-------|---------------------|
| 1 | **Yarım kare üçgenler** | Hücreler köşegenle ikiye bölünmüş; kâğıtlarda yarım (üçgen) siyahlar var. İki tamamlayıcı yarım üst üste gelince tam kare olur, aynı yarım iki kez gelince yarım kalır. | Orta, Zor | Orta: hücre içine 4 yönlü üçgen path | Yön karışabilir (sol üst / sağ üst); 3x3'te tut. Renk körlüğü sorunu yok (siyah-beyaz). En büyük kazanç: basit sayma ile çözülemez. |
| 2 | **Parçalı resim** | Her kâğıtta tanıdık bir resmin bir parçası: ev (gövde, çatı, kapı/pencere), kardan adam (gövde, şapka, yüz), çiçek (sap, yaprak, taç). Üst üste gelince tam resim. Çeldiriciler: bir parçası eksik, bir parçası yanlış yerde, fazladan parça. | Kolay | Orta: kil şekillerden (`SHAPES` kare, üçgen, daire) birkaç parça | bu yaş grubu için en çekici olanı. Okuma yok. Kolay kademede ızgaradan daha sezgisel. |
| 3 | **Nokta-ızgarada çizgiler** | 3x3 noktalı zeminde her kâğıtta 2-3 çizgi parçası; birleşince bir şekil (ev, ok, kum saati, yıldız gibi) ya da çizgi deseni çıkar. | Orta, Zor | Orta: `S.rope`/düz `<path>`, kalın `W.bold` | Çizgiler çakışınca kaç çizgi olduğu anlaşılmaz; çakışan çizgi tek çizgi sayılır diye açıklama yazılmalı. |
| 4 | **Dörde bölünmüş daireler** | Bir ya da birkaç daire, her biri 4 dilim; kâğıtlarda bazı dilimler siyah. Birleşince hangi dilimler dolu? | Kolay (1 daire), Orta (2x2 daire) | Orta: dilim path'i (`pac` şekline yakın) | Çeyrek tur döndürmeyle birleşince Zor için iyi: dilimler kayar. |
| 5 | **Kare içi çizgiler (artı, X, orta çizgi)** | Her kâğıtta karenin içinde dikey, yatay, iki köşegenden biri ya da birkaçı. Birleşim: kaç çizgi, hangi yönler? (ör. dikey + yatay = artı; iki köşegen = X; hepsi = yıldız gibi 8 kollu). | Kolay | Kolay | Tek kutu, çok net. Kolay kademe için ızgaradan yumuşak giriş. |
| 6 | **Yerleşik küçük şekiller** | Izgara hücrelerinde siyah kare yerine kil şekiller (yıldız, kalp, daire, üçgen); her kâğıtta farklı şekiller farklı yerlerde. Sonuç hangi hücrede hangi şekil? Çeldirici: şekil yer değiştirmiş, bir şekil eksik. | Orta | Kolay: `SHAPES` + `COLORS` | Renk tek kodlayıcı olmamalı; şekiller biçimden ayırt edilmeli (renk körlüğü). Aynı hücreye iki şekil düşmesin (çizim belirsizleşir). |
| 7 | **Katlanan şeffaf kâğıt** | Tek şeffaf kâğıt, ortada kesikli çizgi; sağ yarı katlanıp sola biner. Sonuç: sol yarı + sağ yarının aynası. | Zor, 4. kademe | Kolay: mevcut ızgara + `S.dash` katlama çizgisi + `S.turn` ok | Katlama (fold) ve simetri türleriyle köprü. Ayrı bir alt tür olarak ekle; "katlanınca hangi yarı nereye gelir" Kolay'da zor kalır. |
| 8 | **Taramalı dolgular** | Kâğıtlarda hücre ya da şekil dolguları renk yerine çizgi deseni: yatay çizgili + dikey çizgili üst üste = kareli; çapraz + ters çapraz = baklava kafes. | Zor | Orta: SVG `<pattern>` | Renk körü dostu. Küçük ekranda ince çizgiler seçilemez; `W.thin` altına inme, hücre ≥ 28 px. |
| 9 | **Kaydırılan iki şekil, ortak bölge** | İki şeffaf şekil (kare + üçgen, iki daire, kare + daire) kısmen üst üste; soru: ikisinin de olduğu bölge hangi şekil? (NRICH "Overlaps") | Zor | Orta: iki şekil path'i + `clipPath` ile ortak bölge | Kural değişir (kesişim); soru cümlesi açık olmalı ("iki kâğıtta da boya olan yer"). Ayrı alt tür olarak dene. |
| 10 | **Ters çevrilen kâğıt (ayna)** | 4. kademede çeyrek turun yanında "kâğıdı ters çevir" (sağ-sol yer değiştirir) işareti. | 4. kademe | Kolay: `S.mirrorLine` ya da çift yönlü ok işareti | Dönme ile ayna çok karışır; tek sorudaysa tek dönüşüm kullan. |
| 11 | **Altı daire (2x3) birleşimi** | TACHS'taki gibi iki sütun üç sıra daire; koyu daireler birleşir. | Kolay | Kolay | Bugünkü kare ızgaranın daireli kardeşi; 1. kademede çeşitlilik için. |

Önermediklerim:
- **Renk karışımı** (mavi + sarı = yeşil): renk bilgisi ister, renk körlüğünde ayırt edilemez, gerçek şeffaf kâğıtta da böyle karışmaz. Kullanılmasın.
- **XOR'u ana kural yapmak** ("iki kâğıtta siyah varsa silinir"): şeffaf kâğıt fiziğine aykırı, bu yaş grubu için kafa karıştırır. Şık olarak kalsın, kural olarak `matrix` türünde zaten var.

## 4. Kademe planı önerisi

- **Kolay**: #5 kare içi çizgiler, #2 parçalı resim, #11 altı daire, bugünkü 3x3 ızgara.
- **Orta**: #1 yarım kareler (3x3), #4 dörde bölünmüş daireler, #6 yerleşik şekiller, #3 nokta-ızgara çizgileri, bugünkü 4x4.
- **Zor**: #1 yarım kareler + 3 kâğıt, #7 katlanan kâğıt, #8 taramalı dolgular, #9 ortak bölge.
- **4. kademe**: yukarıdakilere çeyrek tur ya da (#10) ters çevirme.

## 5. Uygulama notu

- En hızlı ve en büyük kazanç: **#1 yarım kareler** ve **#2 parçalı resim**. İkisi de bugünkü `overlay` iskeletine "hücre değeri" genişletmesiyle girer: hücre 0/1 yerine 0-4 (boş, 4 yönlü yarım) ya da parça kimliği olur; birleşim kuralı hücre bazında `OR` yerine "yarımlar tamamlanırsa dolu" olur.
- Çizimde yalnız `S.*` yardımcıları ve `COLORS`; renk kodu yazma (`tests/stil.test.js`). Kil dili: yarım üçgenlerde de dudak + parlaklık.
- Çeldirici adayını 3'ten fazla ver (`Q.finish` dengelemesi için): yarım kareler için "yarım yerine tam kare", "yarım ters yönde", "bir kâğıdın yarımı eksik"; parçalı resim için "parça eksik", "parça kaymış", "fazladan parça".
- `q.sim` tekrar anahtarı ve `tests/sizinti.test.js` yeni alt türlerde de kontrol edilmeli; özellikle #2'de "en çok parçası olan şık doğrudur" sızıntısına dikkat (çeldiricilerde parça sayısı eşit tutulmalı).
- Alt türler `meta.kind` ile ayrılıp galeride (`tools/galeri.html?cat=overlay`) gözle denetlenmeli.

## 6. Kaynaklar (açıldı ve içeriği doğrulandı)

- [Open Exam Prep: Shape Addition, Subtraction, Overlap & Shading Logic](https://open-exam-prep.com/study-guides/ph-afp-officer-candidate/abstract-reasoning-patterns-matrix/shape-manipulation-arithmetic): birleşim/fark/kesişim/XOR kuralları, kare içi çizgiler, dörde bölünmüş daireler, taramalı dolgular.
- [Test Ninjas: TACHS Matrix Union](https://test-ninjas.com/tachs-course/tachs-ability-matrix-union-01): 2x3 daire düzeninde birleşim kuralı ve XOR ile ayırt etme.
- [NRICH: Overlaps](https://nrich.maths.org/5819) ve [yazdırılabilir sayfası](https://nrich.maths.org/sites/default/files/2026-09/overlaps-printable-sheet.pdf): 7-11 yaş, iki şeklin ortak bölgesini tahmin etme (kare + üçgen).
- [NRICH: Overlapping Again](https://nrich.maths.org/node/64140): şekli yarı yarıya kaydırıp ortak bölgeyi bulma, 7-11 yaş.
- [TestingMom: NNAT bölümleri](https://www.testingmom.com/tests/nnat-test/nnat-sections/): uzamsal görselleştirmede ayrı parçalardan birleşik resmi seçme.
- [Testbook: şeffaf kâğıt katlama sorusu](https://testbook.com/question-answer/how-the-pattern-would-appear-when-the-transparent--5f898c4a28d9c61cad862cbd) ve [PW: Paper Folding and Cutting](https://www.pw.live/ssc/exams/ssc-cgl-reasoning-paper-folding-and-cutting): "şeffaf kâğıt kesikli çizgiden katlanınca" soru tipi (desenler resimde, metinde tarif yok).
- [Seneca: Overlapping shapes örneği](https://senecalearning.com/en-GB/revision-notes/11/non-verbal-reasoning/11-non-verbal-reasoning/5-4-1-odd-one-out-overlapping-shapes-example): üçgen ve dairenin üst üste binip binmemesi kuralı.
- [11 Plus London NVR rehberi (PDF)](https://11pluslondon.co.uk/app/uploads/2020/07/Non-Verbal-Reasoning-11-Plus-London-Complete-Guide.pdf): "overlay" dönüşüm türü, şekillerin üst üste binmesi ya da kaynaşması; taramalı/noktalı dolgu çeşitleri.
- [MentalUP BİLSEM hazırlık kitabı (PDF)](https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf): şeffaf/üst üste soru içermiyor (Türkçe kaynakta bu türün az olduğuna kanıt).

Sınır: Kaynakların çoğunda şekiller resim olarak duruyor, metin okuyucuyla görülemedi; tarifler sayfa metnine ve açıklamalarına dayanıyor. Türkçe BİLSEM kaynağında bu türe ait doğrulanmış örnek bulunamadı.
