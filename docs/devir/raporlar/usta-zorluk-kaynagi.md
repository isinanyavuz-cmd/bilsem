# Usta turlarında zorluk nereden geliyor, nereden gelmeli?

> Durum (16 Aralık akşam): Şekil Şifresi ve Şifre Çözme Usta PR 112 ile, Küp Sayma Usta PR 113 ile yeniden yazıldı. Robot Yolu için ilk hükmüm yanlıştı, aşağıda düzeltildi.

Tarih: 16 Aralık 2026. Depo: main `ea5d458` (yerel ile uzak arasında fark yok). Kod değişmedi, yalnız ölçüm ve araştırma.

Sinan'ın iddiası: "Usta turları, özellikle Şekil Şifresi, BİLSEM sınav formatının dışına çıkıyor. Zorluk işlem kalabalığından değil başka bir şeyden gelmeli."

## 1. Kısa hüküm

**Şekil Şifresi ve Şifre Çözme için haklısın.** İkisinin Usta dalı, hazırlık kaynaklarının hiçbirinde görülmeyen bir biçimde ve zorluğu düşünmeden değil iş yükünden alıyor.

- Şekil Şifresi Usta: 5 şekilli şifre, 6 kutuluk örnek, 5 kutuluk cevap, üstüne gizli ters yazma. Kaynaklardaki şifre soruları 2 ile 4 sembol ve 2 ile 3 öğelik dizi kullanıyor.
- Şifre Çözme Usta: iki basamaklı iki sayıyı şekilden çevirip toplama ya da çıkarma. Soruların %53'ü elde ya da onluk bozma istiyor. Bu okul aritmetiği.

**Üç noktada seni düzeltiyorum:**

1. **"Usta turları" genellemesi doğru değil.** 18 Usta türünün 11'inde zorluk gerçekten düşünme adımından geliyor (Bölüm 3 tablosu). Sorun 3 türde belirgin (Şekil Şifresi, Şifre Çözme, Küp Sayma), 2 türde tartışmalı.
2. **"Kalabalık hiç olmamalı" bilimsel olarak fazla katı.** Zekâ testlerinin kendisinde bile soru zorluğunun ana kaynaklarından biri aynı anda akılda tutulan kural ve öğe sayısı. Ayrım şu: aynı anda birleştirilmesi gereken iki kural meşru bir zorluk, aynı basit işi beş kez arka arkaya yapmak ise yalnız yorgunluk. Hafıza ve dikkat türlerinde ise miktar zaten ölçülen şeyin kendisi.
3. **"Format" kesin bilinmiyor.** MEB içerik yayımlamıyor. Kıyas yapabildiğim tek şey ticari hazırlık kaynaklarının ortak tarifi. "Format dışı" derken kastettiğim bu.

Ek bulgu: Bu ilke kodda zaten yazılı (`js/core.js` satır 296: "zorluk hesap yükünden, nesne sayısından ya da ızgara büyüklüğünden değil, düşünme adımından gelir"). Dalga 2 ile eklenen Şekil Şifresi ve daha önce eklenen Şifre Çözme dalları bu ilkeye uymuyor. Yani sorun ilkenin eksikliği değil, iki dalın ilkeyi çiğnemesi.

## 2. Kanıt: Usta soruları gerçekte ne istiyor

Her türden 400 ile 3.000 arası soru üretip ölçtüm. Resimler: (resim depoda yok: sifre-kademeler.png), (resim depoda yok: usta-ornekler-1.png), (resim depoda yok: usta-ornekler-2.png).

### Şekil Şifresi (cipher)

| Kademe | Şifredeki şekil | Örnek satırı | Cevap satırı | Ek iş |
|---|---|---|---|---|
| Kolay | 3 | 4 kutu | 3 kutu | yok |
| Orta | 4 | 5 kutu | 4 kutu | yok |
| Zor | 5 (şekiller kendi aralarında karışır) | 6 kutu | 5 kutu | yok |
| Usta | 5 | 6 kutu | 5 kutu | şifreli satır tersten yazılmış |

Usta sorusunu çözmek için çocuğun yaptığı iş sırası:

1. Örnekte iki kez geçen şekli bul, düz okuyunca çeliştiğini gör, "tersten yazılmış" sonucuna var.
2. Beş şeklin her biri için örnekte yerini bul ve karşılığını **öbür uçtan sayarak** oku.
3. Beş karşılığı akılda tut ve tersten diz.
4. Dört şıkkı, her biri beş küçük şekil olmak üzere (20 şekil) tek tek karşılaştır.

Ölçümler (2.000 soru):

- Zor ile Usta arasındaki tek fark ters yazma. Kural sayısı, şekil sayısı, dizi boyu aynı.
- Yanlış şıkların %55'i doğru cevaptan tek kutuda, %34'ü iki kutuda farklı. Yani şıkları ayırmak akıl yürütme değil, kutu kutu göz karşılaştırması.
- "Tersini unuttu" hatasını yakalayan şık soruların yalnız **%9**'unda var. Sorunun tek düşünme öğesi olan ters yazmayı şıklar sınamıyor. Tersi kaçıran çocuk bir tuzağa düşmüyor, yalnızca cevabını şıklarda bulamayıp baştan başlıyor.
- Ters yazma resimde değil **yazıda** haber veriliyor ("Dikkat: şifreli satırda sıra da değişmiş olabilir"). Zor ile Usta sorusu yan yana konunca resim olarak ayırt edilemiyor. Sınavın okuma gerektirmediği söyleniyor, bu soru okumaya dayanıyor.
- Kısayol sızıntısı yok: şıkların sütun çoğunluğuyla tahmin %29 (şans %25).

Sonuç: Usta dalının zorluğu "bir kuralı keşfetmek" değil, "aynı arama işini beş kez, ters yönde, hata yapmadan tekrarlamak".

### Şifre Çözme (code)

| Kademe | Tablo | İstenen |
|---|---|---|
| Kolay | 4 şekil | 4 şekli sayıya çevir ya da sayıyı şekille yaz |
| Orta | 5 şekil (aynı şekil üç dolguda) | 4 ile 5 şekil |
| Zor | 6 şekil | 6 şekil çevir, ya da 4 ile 5 rakamı topla |
| Usta | 6 şekil | iki basamaklı iki sayıyı çevir, topla (%66) ya da çıkar (%34) |

Usta'da şifre işi Kolay'dan bile kısa (4 şekil çevirmek), zorluğun tamamı aritmetikte. %53'ünde elde ya da onluk bozma var. Bu, şifre becerisini değil 3. sınıf matematiğini ölçer.

### Öbür Usta türleri (Zor ile Usta farkı)

| Tür | Zor | Usta | Fark türü |
|---|---|---|---|
| Robot Yolu (path) | 4 ile 5 parçalı yol | 3 ile 4 parçalı yol, ort. 6,7 komut (dönüşler de komut sayılıyor), robotun baktığı yöne göre sağ/sol | düşünme adımı (16 Aralık düzeltmesi: ilk hâlinde "uzunluk" demiştim, yanlıştı) |
| Küp Sayma (cubes) | küpleri say | kutu hacmini çarpımla bul, say, çıkar (örn. 4×3×2 = 24, 24 − 11) | aritmetik |
| Kâğıt Katlama (fold) | 6 delik | iki katlama, yönlü delikler, 12 delik | öğe sayısı + bir ek kural |
| Farkı Bul (diff) | 9 nesne, ort. 1,7 fark | 11 nesne, ort. 3,5 fark, "kaç fark" | tarama yükü |
| Şeffaf Kâğıt (overlay) | 3×3, 2 ile 3 kâğıt | 5×5, 3 kâğıt, yarım kareler | öğe sayısı |
| Sayı Hafızası (span) | ort. 5,3 rakam | ort. 6,3 rakam, tersten | miktar (hafızada meşru) |

## 3. On sekiz Usta türünün dökümü

| Zorluk kaynağı | Türler | Değerlendirme |
|---|---|---|
| Düşünme adımı (yeni kural ya da çıkarım) | Şekil Tablosu (xor, latin), Sudoku (iki adımlı eleme), Terazi (üç teraziden sıralama), Şekil Benzetmesi (iç-dış), Örüntü (iki örüntü iç içe), Simetri (eksen sayma, bozan kareye dokunma), Aynısını Bul (iki parçayı kafada birleştir), Parça Birleştirme (tangram), Desen Tamamlama (iki desen üst üste), Üst Üste Çizgiler, Robot Yolu (bakış yönüne göre sağ/sol) | Yerinde. Dokunma. |
| Miktar, ama ölçülen şey zaten miktar | Sayı Hafızası, Farkı Bul | Yerinde. Hafıza ve dikkatte uzunluk meşru zorluk. |
| İşlem kalabalığı ya da okul aritmetiği | **Şekil Şifresi, Şifre Çözme**, Küp Sayma | Değişmeli (Bölüm 6). |
| Öğe sayısı, tartışmalı | Şeffaf Kâğıt, Kâğıt Katlama | Aşağıdaki nota bak. |

Not (Şeffaf Kâğıt): 5 Aralık'ta bu tür için "zorluk çevirmeden değil kalabalıktan gelsin" kararını sen vermiştin. Bugünkü ilkenle çelişiyor. Bölüm 6'da kalabalıksız bir seçenek öneriyorum, karar senin.

## 4. Gerçek sınavda zorluk neyden geliyor

### Resmî olarak bilinen

- MEB ön değerlendirmenin içeriğini yayımlamıyor (2025-2026 kılavuzu §4.2(b)); soru sayısı, süre, soru tipi resmî kaynakta yok.
- MEB Özel Eğitim Genel Müdürü Otrar (Hürriyet, 16 Aralık 2025): "Biz burada bilgi ölçmüyoruz, ezber ölçmüyoruz, performans yarışı yapmıyoruz." Uygulananlar "bilimsel geçerliliği kanıtlanmış testler".

Bundan çıkan: iki basamaklı elde/onluk bozma (öğrenilmiş bilgi) resmî tarife açıkça ters.

### Hazırlık kaynaklarında şifre soruları

Baktığım dört kaynağın hepsi aynı tarifi veriyor: az sembol, kısa dizi.

| Kaynak | Şifre sorusu örnekleri | Sembol / dizi |
|---|---|---|
| bilsemplus.com | "🔵=1, 🔺=2, 🟦=3. 🔺🔵🟦 hangi sayı?" | 3 sembol, 3 öğe |
| bilsemkids.com (2. sınıf) | "🍎=1, 🍌=2 iken 🍎🍌🍎 kaçtır?", "A=1, B=2, C=3 iken CAB?" | 2 ile 3 sembol, 3 öğe |
| bilsemkids.com (3. sınıf) | "ADA = 141 ise DADA = ?", "A=1, C=3, E=5, K=?", "●=10, ■=5, ▲=2; (●+■)−▲ = ?" | 2 ile 3 sembol |
| xyzakademi.com.tr | Temel: "A=1, B=2, C=3; CA?" Orta: "her harf bir sonrakiyle şifrelenmiş, KED?" Zor: "şifresi DEF olan kelime hangisi?", "⭐+⭐=10, ⭐+🌙=13, 🌙?" | 2 ile 4 sembol, 2 ile 3 öğe |

Bu kaynaklarda "zor" etiketli sorularda zorluğu artıran şeyler:

1. **Kuralı örnekten çıkarmak**: tablo verilmez, "ADA = 141" gibi çözülmüş bir örnekten eşleşme bulunur.
2. **Ters çıkarım**: şifreli hâli verilir, aslı sorulur ("şifresi DEF olan kelime").
3. **Kuralın genellenmesi**: "A=1, C=3, E=5, K=?" tabloya bakmak yetmez, düzeni görmek gerekir.
4. **Bilinmeyeni bulma**: iki küçük eşitlikten sembolün değeri (tek basamak, eldesiz).

Hiçbirinde zorluk dizi uzatarak, sembol çoğaltarak ya da gizli ters yazmayla artmıyor. Bizim Zor kademesi bile (5 şekil, 5 kutu) kaynakların en zorundan kalabalık.

Güven notu: bu siteler ticari ve kendi sorularını yazıyor, gerçek sınav sorusu değiller. Ama dördü birbirinden bağımsız aynı tarifi veriyor.

### Bilimsel literatür ne diyor (seni kısmen çürüten kısım)

- Carpenter, Just ve Shell (1990, Psychological Review): Raven matris sorularında zorluğun ana kaynağı, aynı anda akılda tutulup yönetilmesi gereken **kural sayısı**. Yani "çok kural" tek başına format dışı değil; zekâ testinin kendisi böyle zorlaşıyor.
- Primi (2001, Intelligence): matris sorularında zorluğu en çok artıran etken **algısal düzen** (öğelerin gözle kolay gruplanıp gruplanmaması), ikinci sırada bilgi miktarı (öğe ve kural sayısı), en az etkili olan kural tipi.
- Halford ve ark. (1998, Behavioral and Brain Sciences): çocuklar ilkokul çağında aynı anda üç değişkenli ilişkiyi işleyebiliyor, dört değişkenli ilişki yaklaşık 11 yaşında geliyor. bu yaş grubu için üst sınır: **aynı anda iki kural, üç ilişkili öğe**.
- Perret ve Dauvier (2018, Journal of Intelligence, 6 ile 12 yaş, 170 çocuk): matris zorluğunun ana kaynağı birleştirilecek kural sayısı; başarılı çocuklar zor soruya daha çok süre ayırıyor.
- Wechsler ölçeklerindeki Şifre alt testi: basit şekil-rakam eşleştirme, çok kolay ama süreli. Ölçtüğü şey akıl yürütme değil **işlem hızı**. Yani tablodan çevirme işinde zorluk gerçek testlerde kural karmaşıklığından değil hızdan geliyor.

(İlk üçü ve Wechsler bilgisi bilinen literatürden; bu oturumda tam metinlerini açamadım, yalnız Perret ve Dauvier'i doğrudan okudum.)

Buradan çıkan ayrım:

| | Meşru zorluk | Gürültü |
|---|---|---|
| Ne | Aynı anda birleştirilen kural (en çok 2), keşfedilmesi gereken kural, ters çıkarım, eksik bilgiden eleme, birbirine benzeyen şekiller, anlamlı çeldirici | Aynı basit adımın art arda tekrarı (dizi boyu), büyük sayılarla hesap, yazıyla verilen ek kural, tek kutusu farklı rastgele çeldirici |
| Neyi ölçer | Akıl yürütme | Sabır, dikkat süresi, okul bilgisi |

## 5. Kod ile format kıyası

| Ölçüt | Kaynaklardaki şifre sorusu | Şekil Şifresi Usta | Şifre Çözme Usta |
|---|---|---|---|
| Sembol sayısı | 2 ile 4 | 5 | 6 |
| Dizi boyu | 2 ile 3 | 5 | 2 + 2 |
| Zorluk kaynağı | kuralı çıkarma, ters çıkarım | uzunluk + ters yazma | iki basamaklı işlem |
| Okuma gereği | yok ya da tek cümle | uyarı cümlesi şart | yok |
| Çeldirici | belirli bir hatayı temsil eder (ters sıra, yanlış eşleşme) | %89 rastgele tek/iki kutu farkı | sayısal yakınlar |
| 60 saniyeye sığar mı | evet | ölçülmedi, büyük olasılıkla sınırda | evet |

Ölçemediğim şey: çocuğun Usta sonuçları. Bulut kaydını okuma denemem bu ortamda engellendi. Veli panelindeki "Usta turları" kartından şuna bakabilirsin: Şekil Şifresi Usta'da süre uzun ama doğruluk yüksekse zorluk kalabalıktan geliyor demektir (düşünme zorluğunda süre kısa, yanlış çok olur).

## 6. Öneri: tür başına format sadık tasarım

Ortak kurallar (hepsine uygulanır):

- Usta dalı Zor'dan uzun dizi, büyük ızgara ya da büyük sayı kullanmaz. Tersine, **küçülür** (4 sembol, 3 ile 4 kutu) ve düşünme adımı ekler.
- Ek kural yazıyla değil resimle anlaşılır.
- Her yanlış şık belirli bir düşünme hatasının sonucudur.
- Aynı anda en çok iki kural.

### Şekil Şifresi Usta: "ters" ailesi kalksın, yerine üç aile

**A. Geri çöz (ters çıkarım).** Örnek aynı: üstte asıl, altta şifreli (4 şekil). Soru satırında bu kez **şifreli** satır verilir (mor kutular), asıl satır sorulur. Arama sayısı aynı (3 ile 4), yön ters. Çeldiriciler: şifreyi ileri yönde uygulayan şık (asıl tuzak), bir eşleşmeyi karıştıran şık, şifreli satırın aynısı. Kaynaklarda "zor" diye geçen biçim tam olarak bu.

**B. Eksik eşleşme (eleme).** Şifre 4 şekil arasında karışıyor ama örnekte yalnız 3'ü görünüyor. Soru satırında dördüncü şekil de var. Çocuk "öbür üç şeklin yeri doldu, buna kalan tek şekil düşer" diye çıkarır. Çeldiriciler: görünmeyen şekli olduğu gibi bırakan, zaten kullanılmış bir karşılığı ikinci kez kullanan. Tek cevap olduğu üretimde denetlenebilir (bugünkü `cipherFits` mantığıyla).

**C. Özellik şifresi (soyutlama).** Şifre şeklin kimliğine değil özelliğine bakar: örneğin şekil aynı kalır, renk döner (kırmızı→mavi, mavi→sarı, sarı→kırmızı). Soru satırında örnekte **hiç görülmemiş** bir şekil-renk birleşimi vardır; çocuk kuralı "kanca nota oluyor" diye ezberleyemez, "renk değişiyor, şekil duruyor" diye genellemek zorundadır. Çeldiriciler: hem şekli hem rengi değiştiren, yanlış özelliği değiştiren, rengi ters yönde döndüren. Bu, matris ve benzetme sorularındaki zorlukla aynı cinsten ve kaynaklardaki "A=1, C=3, E=5, K=?" genellemesinin şekilli karşılığı.

Üçünde de 4 şekil, 3 ile 4 kutuluk cevap. Ters yazma ve uyarı cümlesi tamamen kalkar. Ayrıca Zor kademesini 5 şekil / 5 kutudan 4 şekil / 4 kutuya indirmeyi öneririm; kademe farkı zaten "şekiller kendi aralarında karışıyor" kuralından geliyor.

### Şifre Çözme Usta: iki basamaklı işlem kalksın

**A. Tabloyu sen çıkar.** Tablo yok. Çözülmüş iki örnek var (3 şekil → 3 rakam), dört şeklin değeri bu iki örnekten çıkar. Üçüncü dizi sorulur. Kaynaklardaki "ADA = 141 ise DADA = ?" biçimi.

**B. Eksik kart.** Tabloda bir kartın rakamı kapalı. Yanında o şekli içeren çözülmüş bir örnek var; önce kapalı rakam bulunur, sonra asıl dizi çevrilir. İki adımlı çıkarım, hesap yok.

**C. Küçük işlem (isteğe bağlı).** İşlem kalacaksa tek basamaklı, eldesiz, sonuç 20'yi geçmez: "(●+■)−▲". Kaynaklarda var, iki basamaklı elde yok.

Zor kademesindeki "aynı şekil üç dolguda" fikri iyi (algısal ayrım, Primi'nin en etkili bulduğu etken), kalsın.

### Robot Yolu Usta (düzeltme: dokunulmadı)

İlk hâlinde bu dalı "uzun yol" diye değişecekler arasına koymuştum. Koda yeniden bakınca yanlış olduğunu gördüm: Usta yolu Zor'dan kısa (3 ile 4 parça), komut sayısını dönüş komutları artırıyor ve asıl zorluk robotun baktığı yöne göre sağı solu düşünmek. Bu bir düşünme adımı, kalabalık değil. Olduğu gibi kaldı.

### Küp Sayma Usta

Kutu hacmi çarpımı yerine **görünmeyen küpler**: "Bu yapıda hiç görünmeyen kaç küp var?" ya da "Üstten bakınca kaç kare görünür?". Zorluk arkada kalan destek küplerini akıl yürütmeyle bulmaktan gelir; küp sorularının hazırlık kaynaklarındaki klasik zor biçimi bu.

### Şeffaf Kâğıt Usta (karar senin)

5×5 üç kâğıt yerine 3×3 ve ters soru: **"Hangi iki kâğıt üst üste konunca bu resim olur?"** ya da "Sonuç bu, ikinci kâğıt hangisi?". Kalabalık azalır, çıkarım eklenir. 5 Aralık kararını bilerek verdiysen bugünkü hâli kalabilir.

### Kâğıt Katlama Usta

İki katlama hazırlık kitaplarında yaygın, kalsın. Yönlü delik (üçgen, ok) kaynaklarda görmediğim bir ek. Öneri: yönlü delikleri kaldır, yerine **ters soru** koy: "Açılmış kâğıt bu, katlıyken delik neredeydi?".

### Dokunulmayacaklar

Şekil Tablosu, Sudoku, Terazi, Şekil Benzetmesi, Örüntü, Simetri, Aynısını Bul, Parça Birleştirme, Desen Tamamlama, Üst Üste Çizgiler, Sayı Hafızası, Farkı Bul.

## 7. Uygulama sırası (onaylarsan ayrı iş)

1. Şekil Şifresi Usta: üç yeni aile, "ters" kalkar, Zor 4/4'e iner. En büyük sapma burada.
2. Şifre Çözme Usta: "tabloyu sen çıkar" ve "eksik kart".
3. Küp Sayma Usta (Robot Yolu değişmeyecek).
4. Şeffaf Kâğıt ve Kâğıt Katlama (senin kararına göre).
5. Kalıcı koruma: teste "Usta dalı Zor'dan uzun dizi ya da büyük sayı kullanamaz" denetimi ve "her yanlış şık adlandırılmış bir hatadan gelir" denetimi.

Sınav penceresi 21 Aralık'ta açılıyor. 1 ve 2 küçük işler (tek dosyada birer üreteç dalı); önce onlar.

## Kaynaklar

- Hürriyet, 16 Aralık 2025, Otrar açıklaması: https://www.hurriyet.com.tr/egitim/bilsem-firsatcilarina-kanmayin-43055398
- bilsemplus.com soru türleri: https://www.bilsemplus.com/bilsem-sorulari
- bilsemkids.com 2. sınıf kodlama ve şifreleme: https://bilsemkids.com/sorular/2-sinif/kodlama-sifreleme-sorulari
- bilsemkids.com 3. sınıf: https://bilsemkids.com/sorular/3-sinif
- xyzakademi.com.tr konu anlatımı: https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/
- MentalUP BİLSEM hazırlık kitabı: https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- Perret ve Dauvier (2018), Journal of Intelligence 6(1): https://pmc.ncbi.nlm.nih.gov/articles/PMC6480807
- Carpenter, Just ve Shell (1990), Psychological Review 97(3), 404-431 (tam metin açılmadı)
- Primi (2001), Intelligence 30(1), 41-70 (tam metin açılmadı)
- Halford, Wilson ve Phillips (1998), Behavioral and Brain Sciences 21(6), 803-831 (tam metin açılmadı)
- Kod: `js/gen-bilsem.js` (cipher), `js/gen-number.js` (code), `js/core.js` satır 289-315 (Usta tanımı ve ilke)
