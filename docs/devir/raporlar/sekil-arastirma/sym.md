# Simetri (sym): şekil araştırması

Tarih: 2026-12-06 · Kapsam: yalnız araştırma, koda dokunulmadı. Repo main 3535471 üzerinden okundu.

## 1. Bugün ne kullanılıyor

Üreteç: `js/gen-sinif3b.js` içinde `B.GEN.sym`. Tüm sorular **tek renkli kil kare ızgarası** (`S.Grid.draw`) ile çiziliyor; başka şekil ailesi yok.

| Kademe | Izgara | Görev | Eksen |
|---|---|---|---|
| 1 Kolay | 4×4 | Boş yarıyı aynadaki gibi tamamla (4 şık) | Dikey |
| 2 Orta | 6×6 | Aynı görev | Dikey ya da yatay |
| 3 Zor | 5×5 | Aynı görev | Çapraz (sol üst → sağ alt) |
| 4 | 5×5 | "Kaç simetri ekseni var?" (0-4, sayı cevabı) | V, H, iki çapraz, döndürme tarifleri |

- Tek renk (her soruda PAL'dan bir renk), tek hücre tipi (tam kare).
- Çeldiriciler: verilen yarısı bir-iki kare farklı simetrik şekiller + tek kare çevrilmiş tamamlamalar (Q.finish dengeli).
- Ayrım: su yansıması, saat, harf/yazı, nesne aynası **zaten `mirror` türünde** (`js/gen-spatial.js`). Delikli kâğıt `fold` türünde. Bu yüzden aşağıdaki öneriler bu ikisine kaymayacak şekilde seçildi: sym = "simetrik yapıyı kur, ekseni bul, simetrik olanı ayırt et".

## 2. Kaynaklar ne diyor (kısa)

- **MEB 2. sınıf (MAT.2.3.7)**: "Verilen şekiller arasından simetrik olanları ayırt edebilme". Örnek nesneler: yaprak, elma, deniz yıldızı, kelebek, suda yansıma; katlanınca simetri oluşturan geometrik şekiller ve harfler.
- **MEB 3. sınıf (MAT.3.3.6-8)**: birden çok simetri doğrusu olan şekiller (kare, dikdörtgen, daire); **bir parçası verilen şekli yatay ve dikey doğruya göre tamamlama**; yönergeyle (kodlamayla) kurulan şekli tamamlama; **kilim desen ve motiflerinin simetri doğrularını çizme**. Yani ilkokul müfredatı bu türle birebir örtüşüyor.
- **Okul testleri (2. ve 4. sınıf)**: kalıplar "simetri doğrusu olmayanı bul", "hangi çizgi doğru/yanlış eksen", "kaç simetri doğrusu var", "hangisinin ekseni daha çok", "noktalı kâğıtta simetriğini çiz". Şekiller: kare, dikdörtgen, daire, üçgen, altıgen, harf, rakam.
- **BİLSEM hazırlık siteleri** (gayriresmî): simetri çoğunlukla "yansıma/ayna" ve "desen tamamlama" başlığı altında. ilkokuldijital'in 3. sınıf atölyesinde ayrıca "Simetriyi Tamamla" (çizgiye uzaklıkla kareleri yerleştir) var; şekil dili daire, kare, üçgen, eşkenar dörtgen, altıgen, beşgen, yıldız.
- **CogAT Seviye 8 (2-3. sınıf)**: simetri "Kâğıt Katlama" alt testinde; kesik şekiller daire, üçgen, kalp; iki katlamada delikler eksenlere göre çoğalıyor (bu bizde `fold`).
- **11+ sözel olmayan akıl yürütme (İngiltere)**: yansıma sorularında asimetrik figür kullan (L poligonu, köşesi işaretli dik üçgen, saat ibresi, köşede gölgeli nokta); en sık çeldirici **180° döndürme** ve yanlış eksen. Tek bir "işaret" parçasını izlemek ana çözüm yolu.
- **Dönme simetrisi**: 1. sınıftan itibaren önerilen etkinlik paketleri var ("şeklin eksik parçalarını tamamla", "kaç kez aynı görünür"); önce yansıma simetrisi öğrenilmeli.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut `S.Grid.draw` / `S.*` ile hemen, **O** = küçük yeni yardımcı, **Z** = yeni SVG çizim seti.

### 1) Çok renkli kareli desen (2-3 renk)
- Tarif: Bugünkü ızgara, ama kareler 2-3 renkte. Yarı tamamlanırken hem konum hem renk eşleşmeli.
- Kademe: Kolay (2 renk, 4×4) → Orta (3 renk, 6×6). Çeldirici: tek karenin rengi değişmiş (`Grid.nudge` 'recolor' hazır).
- Çizim: **K**. `Grid.draw` zaten `pal` dizisiyle çok renk çiziyor.
- Risk: kırmızı-yeşil ve mavi-mor yan yana olmasın; renk körlüğüne karşı sarı + mavi + kırmızı gibi parlaklığı farklı üçlü seç.
- Kaynak: MEB 3. sınıf kilim/motif etkinliği; ilkokuldijital "Simetriyi Tamamla".

### 2) Piksel resim nesneler (kelebek, ev, roket, robot yüzü, çiçek, kale, kardan adam, tekne, böcek)
- Tarif: 6×6 ile 8×8 ızgarada tanıdık, dikey eksene göre simetrik nesneler. Yarısı verilir, tamamı sorulur. Çocuk "kelebek oluyor" diye görsel ipucuyla başlar, ayrıntıda eler.
- Kademe: Kolay (6×6, tanıdık nesne, 2 renk) / Orta (8×8, 3 renk). Zorda nesne yatay eksende (ör. yatık roket).
- Çizim: **K**. Elle 10-15 matris yazmak yeterli; kil kareyle çizilir. Simetri garantili, test kolay.
- Risk: Çok tanıdık nesnede çocuk yalnız "tanıdık" şıkkı seçebilir; çeldiricilerin hepsi aynı nesneye benzemeli (tek kare kanat farkı).
- Kaynak: MEB 2. sınıf (kelebek, yaprak); Teach Starter ızgara etkinlikleri (tekne, örümcek, çiçek, yıldız, kale, kardan adam, gülen yüz).

### 3) "Hangisi simetrik?" (simetrik olanı ayırt et)
- Tarif: Dört şık şekil/desen; yalnız biri simetrik (ya da yalnız biri simetrik değil). Şıklar `js/shapes.js` şekilleri (kalp, ok, ay, damla, bayrak, L şekli, yıldız…) ya da kareli desenler.
- Kademe: Kolay (geometrik şekiller: kalp/yıldız/üçgen vs. bayrak/L) → Orta (kareli desenler, biri tek kare bozuk).
- Çizim: **K**. Şekiller hazır. Not: `SHAPES.sym` alanı **dönme** simetrisi; yansıma eksenleri için şekil başına ayrı bir alan (ör. `axes: ['V']`) eklenmeli.
- Risk: `pac` (dilimli daire), `moon`, `drop` yatay/dikey ekseni yönüne göre değişir; şeklin çizildiği yöne göre eksen hesaplanmalı.
- Kaynak: MEB MAT.2.3.7; testimiz.com 2. sınıf "simetri doğrusu olmayanı bul".

### 4) "Kesik çizgi doğru eksen mi?" (eksen seçme)
- Tarif: Aynı şekil dört kez çizilir, her birinde turuncu kesik çizgi farklı yerde (dikey, yatay, çapraz, kaymış dikey). Hangisinde çizgi şekli iki eş yarıya ayırıyor?
- Kademe: Kolay (kalp, ok: tek eksen) / Orta (dikdörtgen: çapraz çeldirici, çocukların klasik hatası) / Zor (kareli desen).
- Çizim: **K**. `S.dash` ile eksen hazır.
- Risk: Dikdörtgenin köşegeni simetri ekseni sanılır; bu tam ölçmek istediğimiz hata, ama açıklamada katlama tarifi şart.
- Kaynak: testimiz.com 2. sınıf "hangi simetri doğrusu doğru/yanlış çizilmiştir"; MEB MAT.3.3.6.

### 5) Yarım kare üçgen döşemeler (köşeden bölünmüş kareler)
- Tarif: Kareli zeminde bazı hücreler tam kare değil, köşegenle yarısı boyalı üçgen (◣◢◤◥). Dikey eksende ◣ → ◢ olur; çocuk hem konumu hem **yönü** çevirmeli.
- Kademe: Orta (dikey eksen, 4×4) / Zor (yatay ya da iki eksen).
- Çizim: **O**. `Grid.draw`'a hücre değeri için "üçgen yönü" desteği (kil dudaklı üçgen yolu) eklenmeli.
- Risk: Yanlış yönlü üçgen en güçlü çeldirici; bu yaş grubuna zor ama BİLSEM düzeyine uygun. Kolay kademede kullanma.
- Kaynak: 11+ NVR "köşesi işaretli dik üçgen" ve yön izleme önerisi (open-exam-prep).

### 6) Noktalı kâğıtta çizgi şekli
- Tarif: Noktalı zeminde çizgilerle çizilmiş açık/kapalı şekil (merdiven, şimşek, yarım ev). Eksenin öbür yanına yansıtılmış hali sorulur.
- Kademe: Orta / Zor (çapraz çizgiler içerir).
- Çizim: **O**. Nokta ızgarası + kalın turuncu olmayan çizgi (polyline); kil dilinde "ip" (`S.rope`) kullanılabilir.
- Risk: İnce çizgi tablette küçük kalabilir; `W.bold` kullan. Kareli versiyondan farklı bir beceri (çizgi uç noktası izleme).
- Kaynak: testimiz.com 4. sınıf "noktalı kâğıtta şeklin simetriğini çizme".

### 7) Kilim motifi (iki eksenli)
- Tarif: Baklava, kanca, yıldız gibi kilim motifleri kareli zeminde 2-3 renkle. Çeyreği (V+H) verilir, tamamı sorulur; ya da Kademe 4 gibi "kaç eksen" sorulur.
- Kademe: Zor (çeyrekten tamamlama) / Kademe 4 (eksen sayma).
- Çizim: **K** (ızgara) ya da **O** (baklava hücreleri). Türk kültürüne yakın, çocuk için anlamlı.
- Risk: Çeyrekten tamamlama yükü yüksek; 5×5 yerine 6×6 çift kenarlı ızgarada merkez karışmaz.
- Kaynak: MEB 3. sınıf "kilim desen ve motiflerinin simetri doğrularını çizme".

### 8) Dönme simetrisi: fırıldak / kar tanesi / pervane
- Tarif: Çeyreği verilmiş 4 kollu fırıldak deseni; "döndürerek tamamla". Ya da "bu şekil bir tam turda kaç kez aynı görünür?" (2, 3, 4, 6).
- Kademe: Zor / Kademe 4.
- Çizim: **K** (ızgara, `Grid.rot` var; Kademe 4 tariflerinde 'R' zaten var) ya da **O** (kollu SVG rozet).
- Risk: Fırıldak aynı zamanda ayna simetrik değildir, çocuk ayna ile karıştırır; ayrı yönerge ve tur oku (`S.turn`) gerekli. `rotate` türüyle karışmaması için soru "tamamla" biçiminde kalsın.
- Kaynak: Gift of Curiosity dönme simetrisi paketi (1. sınıf ve üstü önerilir).

### 9) Simetri bozanı bul
- Tarif: Tam (iki yarısı da dolu) simetrik desende tek kare yanlış. Şıklar dört kare konumu (A-D etiketli küçük işaret) ya da dört "düzeltilmiş" desen.
- Kademe: Orta / Zor.
- Çizim: **K**. `Grid.nudge` ile tek kare bozma hazır.
- Risk: İşaretli konum şıkları kalabalık olabilir; 5×5 ile sınırla.
- Kaynak: 11+ NVR "tek parçayı izle" yöntemi; MEB 3. sınıf "şeklin simetrisi hakkında yargıda bulunur".

### 10) Örüntü blokları rozet (altıgen, yamuk, üçgen, eşkenar dörtgen)
- Tarif: Ortada altıgen, çevresinde renkli üçgen/yamuk/baklava; bir sektörü eksik, hangi parça gelir.
- Kademe: Zor.
- Çizim: **Z**. Yeni çokgen yerleşim kodu gerekir; kil dudak açılı parçalarda zor.
- Risk: Yüksek çizim maliyeti; parça şekilleri (yamuk/baklava) küçükken birbirine benzer.
- Kaynak: Gift of Curiosity ("eksik parçaları tamamla"); NNAT desen tamamlama (testingmom, şekiller metinde tarif edilmiyor, doğrudan doğrulanamadı).

## 4. Uygulama notu (öneri sırası)

1. **Hemen, düşük maliyet (yalnız `gen-sinif3b.js`)**: 1 çok renkli desen, 2 piksel nesneler, 9 bozanı bul. Kademe 1-2'yi zenginleştirir; 3. sınıf müfredatıyla aynı.
2. **Küçük yardımcıyla**: 3 ve 4 için `js/shapes.js` şekillerine yansıma ekseni bilgisi (`axes`), 5 için `Grid.draw` üçgen hücre, 6 için nokta zemini.
3. **Sonra**: 7 kilim ve 8 fırıldak (Zor/Kademe 4), en son 10.
4. Her yeni varyant `Q.finish` ile 4+ aday çeldirici vermeli, `tests/sizinti.test.js` birleşik tahminciyle denetlenmeli ("yalnız simetrik olanı seç" kısayolu kapanmalı: bugünkü kod bunu iki simetrik çeldiriciyle zaten yapıyor, yeni varyantlarda da aynı kural).
5. `mirror` ve `fold` türlerine kaymamak için: su/saat/harf/delik bu türe eklenmesin. Harf ve rakam simetrisi okul testlerinde çok geçse de BİLSEM okuma gerektirmeyen dil kullandığı için önerilmedi.
6. Renk: her soruda en çok 3 renk, kırmızı-yeşil çifti yok; deneme modunda (`exam-on`) renkler sade kalır, desen renk farkına dayanıyorsa kontrastı kontrol et.

## 5. Kaynaklar (açıldı ve okundu)

- MEB TYMM, İlkokul Matematik 2. sınıf Tema 5 (MAT.2.3.7): https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/166
- MEB TYMM, İlkokul Matematik 3. sınıf Tema 5 (MAT.3.3.6-8, kilim motifleri): https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/284
- testimiz.com 2. sınıf simetri testi: https://testimiz.com/2-sinif/matematik/simetri-testi.html
- testimiz.com 4. sınıf simetri testi (noktalı kâğıt): https://testimiz.com/4-sinif/matematik/simetri-testi.html
- İlkokul Dijital, 3. sınıf BİLSEM atölyesi: https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- BİLSEM Teknik soru tipleri: https://bilsemteknik.com/bilsem-sorulari
- Yula BİLSEM, tablet sınavı rehberi: https://yulabilsem.com/rehber/bilsem-tablet-sinavi-nedir
- TÜBİTAK Bilim Çocuk, ip baskısı simetri etkinliği (PDF): https://bilimcocuk.tubitak.gov.tr/wp-content/uploads/sites/157/2025/09/ee172d0f-f359-4e89-ac9c-d6df41a129cf-1.pdf
- CogAT 7 Practice Activities, Level 8 Nonverbal (Shakopee okulları PDF): https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
- TestPrep-Online, CogAT Nonverbal: https://www.testprep-online.com/cogat-nonverbal
- Open Exam Prep, Kent Test dönme ve yansıma: https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-rotation-reflection
- Seneca, 11+ NVR yansımayı bul: https://senecalearning.com/en-GB/revision-notes/11/non-verbal-reasoning/11-non-verbal-reasoning/1-1-1-find-the-reflection-example
- Teach Starter, ızgarada simetri çizimi: https://teachstarter.com/au/blog/symmetry-for-kids-grid-drawing-activities
- Gift of Curiosity, dönme simetrisi etkinlikleri: https://www.giftofcuriosity.com/advanced-symmetry-activities-pack-with-20-rotational-symmetry-activities-for-children/

Açılamayan ya da içeriği doğrulanamayan kaynaklar (Editör Yayınevi BİLSEM PDF'leri, eokultv, testcoz) rapora alınmadı.
