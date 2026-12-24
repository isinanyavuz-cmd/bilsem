# Küp Açılımı (net) için şekil araştırması

Tarih: 2026-12-06. Kod: `js/gen-sinif3.js` içinde `B.GEN.net` (main, 3535471). Yalnız araştırma, koda dokunulmadı.

## 1. Bugün kullanılan şekiller

| Kademe | Soru | Görsel |
|---|---|---|
| Kolay (1) | "Hangi açılım katlanınca küp olur?" | Gövde: boş hardal (kâğıt) izometrik küp. Şıklar: 6 kareli hardal kâğıt açılımlar (heksomino). Çeldiriciler kolay türden: 2x2 blok ya da 5'li uzun sıra içerenler. |
| Orta (2) | Aynı soru | Çeldiriciler zor türden: blok yok, sıra kısa ama yine katlanmıyor. |
| Zor (3) | "X renk yüzün karşısı hangi renk?" | 6 yüzü 6 renkli kil kare (kırmızı, mavi, sarı, yeşil, mor, turuncu). Şıklar renk lekesi. |
| En zor (4) | "7 kare çizilmiş, hangisi fazla?" | 7 kareli kâğıt açılım, karelerde 1-7 numara. Şıklar sayı. |

Kısacası tür üç şey kullanıyor: düz kâğıt kare, düz renkli yüz, numara. Yüzlerde **şekil, sembol, yön, nokta yok**; küp yalnızca gövdede süs olarak, şıklarda hiç yok. Kodda hazır olan ama bu türde kullanılmayan parçalar: `S.isoCube` (yüzleri ayrı renkli küp), `roll` türündeki `poses()` (küpün 24 duruşu), `S.SHAPES` içindeki yönlü şekiller (ok, bayrak, yarım daire, dilimli daire, L).

## 2. Araştırmada bulunan şekil aileleri

- **Türkçe BİLSEM hazırlık kaynakları**: küp açılımında yüzlere harf (A-F) yazıp "katlanınca E'nin karşısı hangisi" sorusu (ilkokuldijital 3. sınıf); "açık küpü kapalı hale getirme" alıştırmaları (sonerhoca). MentalUP hazırlık kitabı örneklerinde küp açılımı yok. Resmî içerik gizli, bu kaynakların hepsi gayriresmî.
- **İngiltere 11+ / sözel olmayan akıl yürütme**: yüzlerde daire, kare, üçgen, yıldız, çarpı, baklava; ayrıca ok, çapraz çizgi, yarı boyalı yüz, simetrisiz işaret. Soru "bu açılımdan hangi küp olur?" ve eleme sırası: önce karşı yüz çifti (ikisi aynı anda görünemez), sonra komşuluk, en son yön (Atom Learning, open-exam-prep).
- **Zar açılımı**: karşı yüzlerin toplamı 7; açılıma noktaları yerleştirme (EdPlace 4. yıl, Transum).
- **Kapaksız kutu (5 kare, pentomino)**: 12 pentominodan hangileri kapaksız kutu olur (NRICH 7-11 yaş, Figure It Out "Boxes of Tricks" Seviye 2-3).
- **Görünümden açılıma**: üç küp görünümünden yüzleri açılıma yerleştirme (NRICH "A puzzling cube", 7-11 yaş; yüzler renkli zemin + yıldız/çizgi/kare/daire).
- **Başka cisimlerin açılımı**: kare piramit, üçgen prizma, dikdörtgen prizma, silindir, koni, düzgün dörtyüzlü; 1-3. sınıf etkinlikleri (Super Teacher Worksheets).
- **CogAT (Level 8 ve 9)**: sözel olmayan bölümde küp açılımı **yok** (yalnız şekil matrisi, kâğıt katlama, sınıflama). Raven, NNAT, OLSAT için küp açılımı örneği doğrulayamadım; rapora kaynak olarak koymadım.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut yardımcılarla hemen; **O** = küçük yeni yardımcı (ör. izometrik yüze şekil eğme); **Z** = yeni çizim altyapısı.

| # | Ad | Tarif | Kademe | Çizim | bu yaş grubu / karışma riski | Kaynak |
|---|---|---|---|---|---|---|
| 1 | **Renkli açılım → hangi küp** | Gövdede 6 renkli açılım; şıklarda 3 yüzü görünen renkli küp (`isoCube`). Çeldiriciler: karşı iki rengi yan yana gösteren küpler. | Kolay-Orta | K (`isoCube` + `poses` hazır) | Çok uygun; tek kural "karşı yüzler birlikte görünmez". Kırmızı-turuncu ve kırmızı-yeşil aynı soruda olmasın (renk körlüğü). | [Atom Learning](https://resources.atomlearning.co.uk/hubfs/Education/nets-cubes.pdf), [WorksheetWorks](https://worksheetworks.com/puzzles/cube-maps/which-cube-from-map.html) |
| 2 | **Kapaksız kutu (5 kare)** | "Hangi açılım katlanınca üstü açık kutu olur?" Gövde: üstü açık kil kutu. 8 pentominodan doğru olanlar; çeldirici: I, L, N gibi katlanmayanlar. | Kolay | K (`netDraw` 5 kareyle çalışır; kutu çizimi küçük ek) | 6 kareliden kolay, 2. sınıf için iyi bir giriş basamağı. | [NRICH 4](https://nrich.maths.org/4), [Boxes of Tricks](https://meaningfulmaths.nt.edu.au/mmws/nz/resource/boxes-tricks.html) |
| 3 | **Şekilli yüzler (yönsüz)** | Yüzlerde renk yerine/yanında daire, kare, yıldız, kalp, artı, baklava. Karşı yüz sorusu ve "hangi küp" sorusu şekille. | Kolay-Orta | O (yüz ortasına `S.fig`; küp yüzlerine eğik çizim için `matrix()` dönüşümü) | Renk körlüğü riskini kaldırır (şekil + renk birlikte). Kare yüze kare sembol koyma (kenarla karışır); daire-altıgen, baklava-kare birlikte kullanılmasın. | [open-exam-prep](https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-3d-nets-cubes), [NRICH 1140](https://nrich.maths.org/1140) |
| 4 | **Zar açılımı (noktalar)** | Yüzlerde 1-6 kil nokta. "Hangi açılım doğru zar olur?" (karşı toplam 7) ya da "boş yüze kaç nokta gelir?" | Orta | K (nokta = küçük daire) | 6'ya kadar nokta bir bakışta sayılır. "Toplam 7" kuralı ezber ister; ipucunda verilmeli. | [EdPlace](https://www.edplace.com/worksheet_info/11+/keystage2/year4/topic/1173/6555/3d-shapes:-drawing-dice-dots-on-net-cubes-), [Transum](https://www.Transum.org/software/SW/Starter_of_the_day/Students/Hot/Dice_Numbers.asp) |
| 5 | **Eksik kareyi tamamla** | 5 kare çizili, etrafında numaralı 4 gölge kutu; "6. kareyi nereye koyarsak küp olur?" (bugünkü 4. kademenin tersi). | Orta | K (`ghost`, `badge` hazır) | Sarı kesik kutu "cevap buraya" standardına oturur. | [NRICH 4](https://nrich.maths.org/4) (heksomino uzantısı) |
| 6 | **Görünümden açılıma (ters yön)** | 2-3 renkli küp görünümü gövdede; şıklarda renkli açılımlar, doğru olan bu küpü verir. | Orta-Zor | K (`rollSvg` + `netDraw` hazır) | `roll` türüyle aynı mantık, karışmasın diye görünüm sayısı 2'de tutulabilir. | [NRICH 1140](https://nrich.maths.org/1140), [NRICH 899](https://nrich.maths.org/899) |
| 7 | **Yönlü sembol (ok, bayrak, yarım daire)** | Yüzlerde yön gösteren şekil; doğru küpte okların yönü de tutmalı. | Zor | O-Z (sembolü yüz düzlemine eğmek ve 90° katlama dönüşünü hesaplamak) | bu yaş grubu için en zor kısım; yalnız en üst kademe. Benzer şık çok olur, 1 sembol yönlü, diğerleri yönsüz olsun. | [Atom Learning](https://resources.atomlearning.co.uk/hubfs/Education/nets-cubes.pdf), [open-exam-prep](https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-3d-nets-cubes) |
| 8 | **Başka cisim açılımı** | Kare piramit (kare+4 üçgen), üçgen prizma, kutu (dikdörtgen prizma), silindir (2 daire + dikdörtgen). "Bu açılım hangi cisim olur?" | Kolay | Z (açılımlar kolay; piramit/prizma/silindir kil 3B çizimleri yeni) | Okul müfredatına yakın, 2-3. sınıfa uygun. Koni açılımı (daire dilimi) bu yaş grubuna zor, eklenmesin. | [Super Teacher Worksheets](https://superteacherworksheets.com/nets.html) |
| 9 | **Yarı boyalı / çapraz yüz** | Yüz çaprazdan ikiye bölünmüş, bir yarısı renkli; katlanınca boyalı üçgenin hangi köşeye geleceği. | Zor | O | Karışma riski yüksek (dört yönü birbirine çok benzer); yalnız deneme sonrası, düşük sıklıkta. | [open-exam-prep](https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-3d-nets-cubes) |
| 10 | **Aynı köşede buluşan üç yüz** | Açılımda 3 yüz işaretli; "katlanınca bu üçü aynı köşede buluşur mu?" ya da "hangi üç renk bir köşede buluşur?" | Zor | K | Soyut; şıklar renk üçlüsü. 3. sınıf üst sınır. | [open-exam-prep](https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-3d-nets-cubes) |

Doğrulanmış bir okul kaynağı olarak da [NZCER ARBS 828](https://arbs.nzcer.org.nz/node/828): 6 açılımdan katlanan 3'ünü seçme, 4. yıl öğrencilerinde denenmiş (bugünkü Kolay/Orta sorunun aynısı, yani mevcut zorluk düzeyi bu yaş grubuna uygun).

## 4. Uygulama notu (tavsiye)

- **İlk dalga (ucuz, hemen):** 1 (renkli açılım → hangi küp), 2 (kapaksız kutu), 5 (eksik kareyi tamamla). Üçü de mevcut `netDraw`, `isoCube`, `poses`, `ghost` ile yazılır; yeni renk kodu gerekmez (`tests/stil.test.js` uyumlu).
- **Önerilen kademe sırası:** Kolay = kapaksız kutu + bugünkü "hangisi küp olur"; Orta = renkli açılım → hangi küp, eksik kareyi tamamla; Zor = karşı yüz (şekil+renk), görünümden açılım; En zor = yönlü sembol, 7 kareden fazlayı bul.
- **Renk körlüğü:** bugünkü 3. kademe yalnız renkle çalışıyor. Her renkli yüze bir şekil de koymak (öneri 3) bu riski kapatır ve şıklar `swatch` yerine "renk + şekil" kutusu olur.
- **Sızıntı:** "hangi küp" şıklarında çeldiriciyi "karşı iki yüz yan yana" ve "komşular doğru ama sıra ters (ayna)" diye karışık üret; tek tip çeldirici doğru şıkkı belli eder. `Q.finish`'e 3'ten fazla aday ver.
- **Çizim:** küp yüzüne şekil koymak için `isoCube`'a yüz başına `matrix(a,b,c,d,e,f)` ile eğilmiş `S.fig` eklenmesi yeterli (sol yüz: x ekseni aşağı-sağa eğik). Bu tek yardımcı 3, 4, 7, 9'un hepsini açar.
- **Kaçınılacaklar:** emoji ya da meyve/hayvan resmi yüzler (görsel standardı bozar), koni açılımı, aynı soruda 6'dan fazla farklı sembol.

## 5. Kaynaklar (açılıp okundu)

- ilkokuldijital, 3. Sınıf BİLSEM Hazırlık: https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- Soner Hoca, Bilsem (Küp) Etkinlikleri 1: https://sonerhoca.net/bilsem-kup-1/
- MentalUP BİLSEM hazırlık kitabı (küp açılımı yok): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- Atom Learning, Nets of cubes: https://resources.atomlearning.co.uk/hubfs/Education/nets-cubes.pdf
- open-exam-prep, Kent Test 3D Nets & Cubes: https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-3d-nets-cubes
- NRICH, A Puzzling Cube (7-11): https://nrich.maths.org/1140
- NRICH, Cube net / which cube (7-16): https://nrich.maths.org/899
- NRICH, Polydron pentomino kutular (7-11): https://nrich.maths.org/4
- Figure It Out, Boxes of Tricks: https://meaningfulmaths.nt.edu.au/mmws/nz/resource/boxes-tricks.html
- NZCER ARBS, Matching cubes and nets: https://arbs.nzcer.org.nz/node/828
- WorksheetWorks, Cubes From a Cube Map: https://worksheetworks.com/puzzles/cube-maps/which-cube-from-map.html
- EdPlace, Drawing dice dots on net cubes (4. yıl): https://www.edplace.com/worksheet_info/11+/keystage2/year4/topic/1173/6555/3d-shapes:-drawing-dice-dots-on-net-cubes-
- Transum, Dice Net Challenge: https://www.Transum.org/software/SW/Starter_of_the_day/Students/Hot/Dice_Numbers.asp
- Super Teacher Worksheets, Nets (1-3. sınıf): https://superteacherworksheets.com/nets.html
- CogAT 7 Level 8 Nonverbal öğretmen kılavuzu (küp açılımı yok): https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
