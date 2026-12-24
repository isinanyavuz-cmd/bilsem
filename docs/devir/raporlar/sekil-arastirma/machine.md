# Sayı Makinesi (machine): şekil araştırması

Tarih: 2026-12-06. Yalnızca araştırma, koda dokunulmadı. Repo main 3535471 üzerinden okundu.

## 1. Bugün türde ne var?

`js/gen-extra.js` içindeki `B.GEN.machine` tamamen **sayı** kullanıyor; şekil yok.

- Görsel: solda "giren" sayı kutuları (1 ya da 2 tane), ortada içinde 3 dişli olan mor kil makine gövdesi, sağda "çıkan" sayı kutusu, aralarda turuncu oklar. 4 satır var, son satırda soru işareti kutusu.
- Kurallar:
  - Kolay: +k, −k, 2 katı.
  - Orta: 2 katı ±1, 3 katı, 10'dan çıkarma (%40 ihtimalle giren sayı sorulur).
  - Zor: 3 katı ±1, 2 katı+3, kare, 20'den çıkarma, yarısı.
  - En zor (4. kademe, iç kod): iki girişli; toplam+1, toplam+2, çarpım, çarpım+1, 2a+b, 2a−b.
- Cevaplar `Q.finishNum` ile sayı şıkları. Testler: çıkan ≤ 30, giren ≤ 20.
- Ana sayfa ikonu: mor blok üstünde "+2", yanlarda 3 ve 5 (`js/app.js:154`).

Yani türün "şekil dağarcığı" şu an yalnızca rakam kutuları + dişli makine. Yeni şekil eklemek, makineye **sayı dışı girdi** vermek demek.

## 2. Araştırmada ne bulundu (özet)

- Türkçe BİLSEM hazırlık sitelerinde makine sorusu az ve birbirine benziyor. En açık örnek ilkokuldijital "Kural Makinesi": **oklar** giriyor, her makine ok rengini, yönünü ya da üstündeki **nokta sayısını** değiştiriyor, makineler **zincir** gibi art arda bağlı (sonuncunun çıktısını bul).
- Uluslararası kaynaklarda aynı fikir "Shape Transformer / function machine" adıyla ilkokul alt sınıflarında yaygın: giren şekil **döndürülüyor, aynalanıyor** (Robertson/OISE, 6-9 yaş), ya da **parçalara bölünüyor** (Learning Trajectories).
- Kanguru 2023 (3-4. sınıf) "Chloe's machines": bir makine kâğıdı 90° çeviriyor, öbürü **damga** basıyor; hangi sırayla kullanıldı sorusu.
- CogAT 8. düzey şekil analojilerinde dönüşümler: ikiye kesip boyama, iki şeklin **yer değiştirmesi**, ortasını oyma, aynalama, **çizgi ekleme**.
- Bebras (3-4. sınıf) "Apples, bananas…": tabaklara art arda 4 işlem uygulanıyor; "Beaver the Alchemist": 2 yonca → 1 para gibi dönüşüm zinciri.
- Okuma gerektirmeyen sayı makinelerinin en yaygın 1. sınıf hâli: sayı yerine **sayılabilir nesne resmi** (Tudem 1. sınıf genel yetenek kitabındaki giriş-çıkış satırları; Teach Starter 2-3. sınıf makine kâğıtları sayıyla ama robot makine resmiyle).

## 3. Önerilen yeni şekiller / girdiler (öncelik sırasıyla)

Çizim notu: `S.shape`/`fig` zaten `color`, `size`, `rot`, `mirror`, `fill` (dolu/boş/çizgili), `inner` (iç şekil) ve `count` (1-4 kopya) destekliyor. Aşağıdakilerin çoğu **yeni çizim gerektirmiyor**; yalnız makine kutusuna sayı yerine `S.tile + fig` koymak yeterli.

| # | Adı | Kısa tarif | Kademe | Çizim | Kaynak |
|---|-----|-----------|--------|-------|--------|
| 1 | **Nesne sayan makine** | Girişte 3 elma, çıkışta 5 elma (makine 2 ekliyor). Rakam yerine kil nesne ya da `count`'lu şekil. | Kolay | Kolay: emoji/kil nesne ya da `count` 1-4; 5+ için 2 sıra | [Tudem 1. sınıf genel yetenek](https://www.tudem.com/images/tadimlik/46f461s12gy2_genelyetenekpdf.pdf), [Teach Starter input-output](https://www.teachstarter.com/us/teaching-resource/input-output-machine-worksheet-set-us/) (2-3. sınıf, robot makine teması, sayılarla) |
| 2 | **Boyama makinesi** | Şekil girer, rengi değişir (kırmızı→mavi, sarı→yeşil). 3 örnekten renk eşlemesini bul. | Kolay | Hazır (`color`) | [ilkokuldijital Kural Makinesi](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/) |
| 3 | **Döndürme makinesi** | Şekil 90° (ya da 180°) dönerek çıkar. Asimetrik şekil şart: bayrak, L, ok, ay, dilimli daire. | Orta | Hazır (`rot`) | [Robertson Shape Transformer](https://www.oise.utoronto.ca/robertson/lesson-plans/shape-transformer), [Kanguru 2023 örnekleri](https://mathkangaroo.org/mks/wp-content/uploads/2023/05/2023-MK-Sample-Questions.pdf) |
| 4 | **Nokta/damga makinesi** | Makine şeklin içine bir nokta (ya da küçük yıldız) ekliyor; iki makine art arda olursa 2 nokta. | Kolay-Orta | Kolay (`inner` ya da küçük daireler) | [ilkokuldijital](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/), [Kanguru 2023](https://mathkangaroo.org/mks/wp-content/uploads/2023/05/2023-MK-Sample-Questions.pdf) |
| 5 | **Ok makinesi** | Ok girer; makine yönünü çevirir (sağa→aşağı) ve/veya rengini değiştirir. | Orta | Hazır (`arrow` şekli + `rot`) | [ilkokuldijital](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/) |
| 6 | **Zincir makine** | İki (Zor'da üç) makine arka arkaya: önce boyar, sonra döndürür. Her makinenin kuralı ayrı örneklerle gösterilir, son çıktıyı bul. | Zor | Orta: yerleşim yeni (yatay makine dizisi) | [ilkokuldijital](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/), [Bebras 2023 İlkokul](https://www.amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2023-R1-Primary-1.pdf) |
| 7 | **Büyüt/küçült makinesi** | Küçük şekil girer, büyük çıkar (ya da tersi). | Kolay | Hazır (`size`) | [Robertson](https://www.oise.utoronto.ca/robertson/lesson-plans/shape-transformer) (dönüşüm makinesi fikri) |
| 8 | **Ayna makinesi** | Şekil sağ-sol çevrilerek çıkar. Yalnız `chiral` şekillerle (bayrak, L). | Orta | Hazır (`mirror`) | [Robertson](https://www.oise.utoronto.ca/robertson/lesson-plans/shape-transformer), [CogAT 8 öğretmen kılavuzu](https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf) |
| 9 | **Doldurma makinesi** | İçi boş şekil girer, içi dolu (ya da çizgili) çıkar. | Orta | Hazır (`fill`) | [CogAT 8 kılavuzu](https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf) (gölgeleme) |
| 10 | **Yer değiştirme makinesi** | İki şekil yan yana girer (kare + daire), yerleri değişmiş çıkar; ya da iç-dış yer değiştirir (kare içinde daire → daire içinde kare). | Orta-Zor | Kolay (`inner`) | [CogAT 8 kılavuzu](https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf) |
| 11 | **Kesme makinesi** | Kare girer, 2 üçgen çıkar; altıgen girer, 6 üçgen ya da 2 yamuk çıkar. "Kaç parça çıkar?" ya da "hangi parçalar?" | Zor | Orta: kesik çizgili şekil + parça çizimi yeni | [Learning Trajectories Shape Transformer](https://www.learningtrajectories.org/math-activities/the-shape-transformer), [CogAT 8 kılavuzu](https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf) |
| 12 | **Kenar makinesi** | Makine şekle bir köşe ekliyor: üçgen→kare→beşgen→altıgen. Sayısal alanda kalır (köşe sayısı +1). | Orta-Zor | Hazır (mevcut çokgenler) | Kaynak yok: CogAT/Robertson dönüşüm fikrinden türetilmiş öneri |

Önermediklerim: basamak toplamı (10→1, 112→4; Tudem'de var ama bu yaş grubu için soyut), Bebras tarzı "2 yonca = 1 para" değiş tokuşu (Terazi ve Eşitlik türleriyle çakışıyor).

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- **Renk körlüğü**: Boyama makinesinde kırmızı↔yeşil ve mavi↔mor çiftlerini aynı soruda kullanma. Güvenli çiftler: kırmızı-mavi, sarı-mor, turuncu-mavi. Mümkünse renk değişimini ikinci bir ipucuyla (dolgu ya da nokta) destekle.
- **Döndürme ve aynalama karışır**: Simetrik şekillerde (daire, kare, artı, baklava) döndürme görünmez, aynalama ise döndürmeyle aynı sonucu verebilir. Yalnız `chiral: true` ya da `sym: 360` şekilleri kullan ve çeldiricide hem döndürülmüş hem aynalanmış hâli bulunsun (asıl öğretici çeldirici).
- **Baklava/kare**: Kare 45° dönünce baklavaya benzer; döndürme makinesinde kare kullanma.
- **Ay/dilimli daire, damla/kalp** küçük boyda birbirine benzer; Büyüt/küçült makinesinde küçük boyda bu çiftleri birlikte verme.
- **Analoji türüyle çakışma**: Tek dönüşümlü şekil makinesi, mevcut Benzetme (analogy) sorusunun aynısı olur. Ayırt etmek için makinede her zaman **en az 3 örnek satır** olsun ve Zor'da zincir/ters makine (çıkandan gireni bul) kullanılsın.
- **Nesne sayma**: 6'dan büyük sayılarda nesneleri 5'li gruplar hâlinde diz, yoksa soru sayma hızına döner.

## 5. Uygulama notu (öneri)

1. Tür "Sayı Makinesi" olarak sayısal alanda kalsın. Kolay kademeye **nesne sayan makine** (öneri 1) eklenmesi en uyumlu adım; sayısal kimliği korur, okumayı azaltır.
2. Şekil dönüştüren makineler (2-10) için ayrı bir alt tür ya da yeni tür ("Şekil Makinesi", alan: şekilsel/mantık) daha doğru olur; karar koordinatörde/Sinan'da.
3. `machineSvg` sayı kutusu yerine `S.tile + S.fig(f)` alacak şekilde genelleştirilebilir; cevaplar `Q.finish` ile şekil şıkları olur (3'ten fazla çeldirici adayı ver ki şık sızıntısı dengelensin).
4. Zincir makine için makineleri renkli ve küçük ikonlu (ör. boya fırçası damgası, dönen ok) çiz ki kuralı simge taşısın, yazı değil.

## Kaynaklar (hepsi 2026-12-06'da açıldı)

- ilkokuldijital, 3. Sınıf BİLSEM Hazırlık (Kural Makinesi): https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- Robertson Program (OISE, Toronto Üniv.), Shape Transformer: https://www.oise.utoronto.ca/robertson/lesson-plans/shape-transformer
- Learning Trajectories, The Shape Transformer: https://www.learningtrajectories.org/math-activities/the-shape-transformer
- Math Kangaroo 2023 örnek sorular: https://mathkangaroo.org/mks/wp-content/uploads/2023/05/2023-MK-Sample-Questions.pdf
- CogAT 7, Level 8 Nonverbal öğretmen kılavuzu: https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
- Bebras Avustralya 2023 İlkokul çözümleri: https://www.amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2023-R1-Primary-1.pdf
- Bebras Avustralya 2016 çözümleri (Beaver the Alchemist): https://www.amt.edu.au/wp-content/uploads/2024/02/2016-Bebras-Solution-Guide-AU.pdf
- NRICH, Chain of Changes (renk/şekil değişim zinciri, 5-7 yaş): https://nrich.maths.org/node/61951
- Tudem, 1. sınıf Genel Yetenek tadımlık: https://www.tudem.com/images/tadimlik/46f461s12gy2_genelyetenekpdf.pdf
- Teach Starter, Input-Output Machine çalışma kâğıdı (2-3. sınıf, sayılarla; robot makine çizimi): https://www.teachstarter.com/us/teaching-resource/input-output-machine-worksheet-set-us/

Not: Editör Yayınevi BİLSEM Data PDF'leri arama sonuçlarında çıktı ama açılamadı; içerikleri doğrulanamadığı için rapora alınmadı.
