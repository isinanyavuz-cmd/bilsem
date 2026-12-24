# Farkı Bul (diff): şekil araştırması

Tarih: 2026-12-06. Yalnız araştırma, koda dokunulmadı. Kaynak kod: `js/gen-parca.js` (`B.GEN.diff`, `DIFF_SHAPES`, `mutate`), `js/shapes.js`.

## 1. Bugün ne kullanılıyor

- **Şekiller (12, `DIFF_SHAPES`):** daire, kare, üçgen, yıldız, kalp, altıgen, baklava, beşgen, ay, damla, ok, bayrak. Dönebilenler: üçgen, kalp, ay, damla, ok, bayrak, beşgen.
- **Renk (6):** kırmızı, mavi, sarı, yeşil, mor, turuncu. **Doku:** dolu, boş, çizgili. **Boy:** büyük, orta.
- **Değişiklik türleri:** renk, şekil, doku, boy, yön (dönme), kaybolma.
- **Kademeler:** Kolay 2x3 tahta, 6 şekil, renk ya da şekil değişir. Orta 3x3, 8 şekil, + doku. Zor 3x3, 9 şekil, doku/boy/yön/renk.
- Soru biçimi tek: iki tahta yan yana, "ikinci resimde farklı olan şekil hangisi?".

**Dikkat:** "Kaç fark var?" sorusu ve "kayboldu" değişikliği yalnız 4. kademede tanımlı. Uygulama 2026-12-03'ten beri 4. kademeyi istemediği için ikisi de hiç çıkmıyor (`js/core.js`, `Bilsem.LEVELS = [1, 2, 3]`).

**Zayıf nokta:** Bütün nesneler düz geometrik şekil; fark hep şeklin "bütününde" (rengi, biçimi, yönü). Kaynaklardaki Farkı Bul ve "Aynısını bul" sorularının çoğu ise **küçük ayrıntıya** dayanıyor (eksik nokta, çentiğin yeri, boyalı yarı, iç şekil). Yeni öneriler bu boşluğu dolduruyor.

## 2. Kaynaklarda görülen aileler

- **MentalUP BİLSEM hazırlık kitabı, "Hepsi Aynı" sorusu:** birbirinin aynısı görünen şekiller; biri farklı çünkü **içindeki turuncu nokta eksik**. (Dikkat alanında doğrudan BİLSEM'e yönelik örnek.)
- **İlkokul Dijital 3. sınıf BİLSEM atölyesi:** "Aynısını Bul" (4 baykuş; kanat deseni, göğüs tüyü dizilişi, alın rengi değişiyor; "hangi resimde tam iki ayrıntı değişmiş?"), "Örüntü Hata Avcısı" (10 kutuluk sırada kuralı bozan kutu), "Görsel Tarama" (8x7 renkli şekil ızgarasında turkuaz daireyi bul), "Seçici Dikkat".
- **Kagan Eşleşen Tanıdık Şekiller Testi (MFFT):** bir model resim + 6 seçenek; biri aynı, beşi tek bir küçük ayrıntıda farklı. Okul öncesi ve ilkokul çocuklarıyla yaygın kullanılmış.
- **TVPS-4 (5-21 yaş):** Görsel ayırt etme = 5 benzer şekilden modelin tam aynısını bul (b/d örneği); Uzamsal ilişkiler = bir parçası ters çevrilmiş olanı bul; Biçim sabitliği = model büyüyüp dönse ya da büyük bir desene gömülse de bul.
- **d2 dikkat testi:** hedef "iki çizgili d"; çeldiriciler bir ya da üç çizgili d ve p. Yani fark **işaret sayısı ve yeri**.
- **Toulouse-Piéron testi:** her uyaran **bir kenarında kısa çizgi olan küçük kare**; çizginin yeri modelle aynı mı diye bakılır. (Normları yetişkin; fikir çocuk sürümüne uyarlanabilir.)
- **CogAT 7 Level 8 (2. sınıf) öğretmen kılavuzu:** ince farklar: üçgenin kesim yönü (dikey/çapraz), yarıların boyalı olup olmaması ve sırası, ortası oyulmuş karede oyuğun biçimi, karenin köşelerindeki kalplerin yeri, sivri ↔ yuvarlatılmış köşe, iç şekilde çizgi olup olmaması.
- **bilsemkids dikkat yazısı:** çocukların ayna/döndürme sorularında "şeklin ucundaki küçük bir kıvrımı ya da renk tonunu" kaçırdığını vurguluyor; ev çalışması olarak 7-10 farklı resim çiftleri öneriyor.

## 3. Önerilen yeni şekiller ve ayrıntılar (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut `S.*` ile hemen, **O** = `shapes.js`'e küçük ek, **Z** = yeni çizici.

| # | Ad | Tarif | Kademe | Çizim | Kaynak |
|---|---|---|---|---|---|
| 1 | **Benekli şekil** | Şeklin içinde 1-3 küçük beyaz/kil nokta. Fark: nokta eksik, fazla ya da yeri değişmiş. | Kolay (eksik nokta), Orta (sayı), Zor (yer) | K/O: `S.one` içine 1-3 daire | MentalUP "Hepsi Aynı", d2 |
| 2 | **İç şekilli şekil** | Büyük şekil içinde küçük şekil (`f.inner` zaten var). Fark: iç şeklin biçimi ya da rengi. | Orta, Zor | **K** (destek hazır, `S.key` ve çizim tanıyor) | CogAT L8 (iç şekil), MFFT |
| 3 | **Adetli şekil** | Kutuda 1-4 aynı şekil (`f.count` zaten var). Fark: bir tanesi eksik/fazla. | Kolay, Orta | **K** | d2 (işaret sayısı) |
| 4 | **Yarısı boyalı şekil** | Daire/kare/altıgen ikiye bölünmüş, bir yarısı renkli. Fark: boyalı yarı değişir ya da kesim yönü (dikey/yatay/çapraz). | Orta, Zor | O: `clipPath` ile yarım dolgu | CogAT L8 (kesim yönü, boyalı yarılar) |
| 5 | **Çentikli kare (işaretli kare)** | Kil kare, bir kenarının ortasında kısa çubuk (4 ya da 8 konum). Fark: çubuğun yeri. | Zor | O: kare + küçük dikdörtgen | Toulouse-Piéron, TVPS uzamsal ilişkiler |
| 6 | **Köşe işaretli kare** | Karenin bir köşesinde küçük kalp/nokta. Fark: hangi köşede. | Orta, Zor | O | CogAT L8 (köşedeki kalpler) |
| 7 | **Yüzlü kil top** | Yuvarlak kil yüz: iki göz + ağız. Fark: ağız gülüyor/düz/üzgün, gözler sağa/sola bakıyor, yanak. Çocuğu en çok çeken öğe. | Kolay (ağız), Orta (göz yönü) | O/Z: birkaç yay ve daire | MFFT (tanıdık nesne + tek ayrıntı), İlkokul Dijital baykuş |
| 8 | **Yeni doku türleri** | Mevcut çizgiliye ek: yatay/dikey/çapraz çizgi, benekli (puantiye), kareli. Fark: desen ya da çizgi yönü. | Orta (desen), Zor (yön) | O: `defs`'e `pattern` | CogAT L8 (gölgelendirme), TVPS görsel ayırt etme |
| 9 | **Kil nesneler (MFFT tarzı)** | Balık (yüzgeç/pul sayısı, kuyruk yönü), ev (pencere sayısı, baca), çiçek (yaprak sayısı, orta renk), uçurtma (kuyruk fiyonk sayısı), baykuş (kanat deseni). Her biri 2-4 parametreli. | Orta, Zor | **Z**: her nesneye ayrı çizici; Canva hattıyla raster de olabilir ama parametre değişmez | MFFT, İlkokul Dijital "Aynısını Bul" |
| 10 | **Sivri ↔ yuvarlak köşe** | Kare, üçgen, yıldız köşesi yuvarlatılmış ya da sivri. | Zor | O: `rx` / `stroke-linejoin` farkı | CogAT L8 (sivri/yuvarlak köşe) |
| 11 | **Ayna ikizli şekil** | Bayrak ve L şekli zaten `mirror` destekliyor; fark = ayna görüntüsü. | Zor | **K** | TVPS uzamsal ilişkiler |
| 12 | **Domino/zar yüzü** | Kil kutuda 1-6 nokta, zar dizilişinde. Fark: nokta sayısı ya da dizilişi. | Kolay, Orta | O | d2 (işaret sayısı), MentalUP nokta |

### Yeni soru biçimleri (aynı şekillerle)

- **Aynısını bul** (MFFT, TVPS): üstte bir model, 4 şık; yalnız biri tam aynı, ötekiler tek ayrıntıda farklı. Mevcut `Q.finish` yapısına doğrudan uyar.
- **Biri farklı ızgarası** (MentalUP "Hepsi Aynı", Habertürk dikkat testleri): 3x3 ya da 3x4 aynı nesne, biri tek ayrıntıda farklı; şıklar konum ("üst sırada soldan ikinci") yerine şekil resmi olmalı.
- **"Kaç fark var?"** biçimini Zor kademesine taşımak (2-3 fark) ve "kayboldu"yu Orta'ya açmak; ikisi şu an hiç çıkmıyor.

## 4. bu yaş grubu uygunluğu ve karışma riski

- Hepsi okuma gerektirmiyor; ilkokul ve okul öncesi testlerinden (MFFT, TVPS, CogAT L8) geliyor.
- **Küçük ayrıntılar** (nokta, çentik, köşe işareti) tablette küçük kalabilir: tahtada hücre 44 birim. Bu öğeler kullanılırken hücre büyütülmeli ya da şekil sayısı azaltılmalı.
- **Renk körlüğü:** renk değişikliğinde kırmızı ↔ yeşil ve turuncu ↔ kırmızı çiftlerinden kaçınılmalı (bugünkü `mutate` her rengi seçebiliyor). Yarısı boyalı ve benekli öğelerde fark renkle değil konumla verilmeli.
- **Benzer çiftler:** beşgen ↔ altıgen (küçükte), ay ↔ dilimli daire, damla ↔ kalp (dönmüşken), çentikli kare dönme ile karışır (çentiğin yeri = yön); bunlar aynı soruda farklı tür olarak bir arada olmamalı. Sivri ↔ yuvarlak köşe en ince fark, yalnız Zor.
- Yüzlü kil top ve kil nesneler çocuğun ilgisini en çok çekecek öğeler; uygulamanın kil diline (dudak + parlaklık) uygun çizilebilir.

## 5. Uygulama notu (öneri)

1. **Hemen, çizici değişmeden:** iç şekil (#2), adet (#3), ayna (#11) `mutate`'e yeni değişiklik türü olarak eklenebilir; `S.key` ve `S.name` bunları zaten tanıyor, yalnız `KIND_TEXT`'e cümle gerekir.
2. **Küçük `shapes.js` eki:** benek (#1), yarım boya (#4), yeni dokular (#8), çentik/köşe işareti (#5, #6), domino (#12). `tests/stil.test.js` kuralı gereği renkler yalnız `S.*` yardımcılarından.
3. **Ayrı iş:** yüzlü kil top (#7) ve MFFT tarzı kil nesneler (#9) yeni çizici ister; "Aynısını bul" biçimiyle birlikte gelmesi en verimli.
4. Çeldirici kuralı: her yeni değişiklik türünde çeldirici adayı 3'ten fazla verilmeli ki `Q.finish` sızıntıyı dengeleyebilsin; `tests/sizinti.test.js` sınırları geçerli.

## Kaynaklar

- MentalUP BİLSEM hazırlık kitabı (1-4. sınıf), "Hepsi Aynı" sorusu: https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- İlkokul Dijital, 3. sınıf BİLSEM atölyesi: https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- BİLSEM dikkat soruları (bilsemkids): https://bilsemkids.com/blog/bilsem-dikkat-sorulari
- Matching Familiar Figures Test özeti: https://personality-project.org/others/heineman/MFFT.HTM
- TVPS-4 alt testleri: https://www.riotiq.com/articles/specific-iq-tests-and-formats/what-is-the-tvps-4
- d2 dikkat testi: https://en.wikipedia.org/wiki/D2_Test_of_Attention
- Toulouse-Piéron (Coimbra Üniv.): https://pages.uc.pt/en/fpce/psyassessmentlab/tests/neuropsychological/toulouse-and-pieron ve TP-R örnek kitap: https://www.hogrefe-tea.com/recursos/Ejemplos/Extracto_libro_TP-R.pdf
- CogAT 7 Level 8 sözel olmayan testler öğretmen kılavuzu: https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
- Habertürk "Hepsi aynı görünüyor" dikkat testi (biri farklı ızgarası örneği): https://www.haberturk.com/yasam/foto/12-soruluk-dev-dikkat-testi-ilk-bakista-hepsi-ayni-gorunuyor-gizli-farklari-10-saniyede-bulabilir-misiniz-3898949
