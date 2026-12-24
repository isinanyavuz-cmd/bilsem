# Ok Yolu (path): şekil araştırması

Tarih: 2026-12-06. Yalnız araştırma, koda dokunulmadı. Kaynak kod: `js/gen-logic.js` (B.GEN.path), çizim yardımcıları `js/shapes.js`.

## 1. Bugün kullanılan şekiller

| Öğe | Nasıl çiziliyor | Kademe |
|---|---|---|
| Tahta | `S.Grid.draw`, 5x5 (1-2. kademe) / 6x6 (3-4) boş kareler | hepsi |
| Başlangıç karesi | sarı bölge (`zone`) | hepsi |
| Kahraman | emoji: 🐰 🐭 🐵 🐻 🐢 | 1-3 |
| Hedef/çeldirici nesneler | emoji: 🥕 🍎 🧀 🍌 🍓 🌽 🍇 🍉 (4 tanesi tahtada) | hepsi |
| Mutlak yön oku | yeşil kil kutu üstünde beyaz kalın ok (`ARROW`), 4 yön | hepsi |
| Kare sayısı rozeti | okun köşesinde 2 / 3 (`S.badge`) | 3-4 |
| Dönüş komutu | turuncu kutu, kıvrık beyaz ok (sağa/sola çeyrek dönüş) | 4 |
| Robot | mavi `arrow` figürü, ucu baktığı yön | 4 |
| Şıklar | emoji nesne (ileri soru) ya da ok dizisi (ters soru: "hangi okları takip etmeli") | hepsi |

Soru biçimleri: (a) okları izle, hangi nesneye varır; (b) nesneye gitmek için hangi ok dizisi; (c) 4. kademede robotun göreli komutları (ileri / sağa dön / sola dön).

Eksik kalanlar: tahtada hiç engel yok, her kare geçilebilir; tekrar yalnız tek ok için (rozet); oklar hep tahtanın dışında, şerit halinde; çapraz yön, döngü bloğu, koşul, hata bulma, çizim yolu yok. Nesneler hâlâ emoji (cihaza göre farklı görünür).

## 2. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut yardımcılarla hemen (`S.block`, `S.Grid.draw`, `ARROW`, `S.badge`), **O** = yeni küçük bir SVG parçası, **Z** = yeni çizici/yeni soru mantığı.

### 1. Engel kareleri (kaya, su, çit)
- **Tarif:** Bazı kareler geçilmez: gri kil kaya bloğu ya da mavi dalgalı su karesi. Soru: "Hangi yol engele çarpmadan havuca ulaşır?" Çeldiriciler engelden geçen yollar olur; bugünkü "dışarı çıkan yol" çeldiricisinden çok daha doğal.
- **Kademe:** Kolay (1-2 engel), Orta (3-5).
- **Çizim:** K. Kaya = `S.block` gri/koyu, su = `S.waterLine` zaten var.
- **bu yaş grubu / risk:** Çok uygun. Kaya ile boş kare karışmasın diye kaya kabarık (dudaklı), boş kare düz kalmalı. Renk körlüğü: su mavi + dalga deseni, yalnız renge dayanma.
- **Kaynak:** Çobanoğlu, *Algoritma Temelli Bilgisayarsız Kodlama Etkinlikleri*, etkinlik 5-7 (kapalı yollar, ağlar, köpekler): https://cobankod.wordpress.com/wp-content/uploads/2019/11/bilgisayarsiz_kodlama_etkinlikleri_bulent_cobanoglu.pdf ; Code & Go Robot Mouse duvarları: https://media.aph.org/app/uploads/2022/05/Code-Go-Robot-Mouse-Activity-Guide.pdf

### 2. Ok labirenti (her karede bir ok)
- **Tarif:** Oklar şeritte değil, tahtanın karelerinin içinde. Başlangıçtan gir, bulunduğun karedeki okun gösterdiği kareye geç, nesneye/çıkışa varana kadar sürdür. Soru: "Tavşan hangi meyvede durur?" ya da "Hangi başlangıç karesinden yola çıkan çileğe ulaşır?"
- **Kademe:** Orta (4x4, düz yol), Zor (5x5, sapak/döngü tuzakları olan çeldiriciler).
- **Çizim:** K. Mevcut `ARROW` her kareye küçük ölçekte konur.
- **bu yaş grubu / risk:** Uygun, parmakla takip edilebilir. Çok ok olunca kalabalık; Kolay'da kullanma. Ok rengi tek (beyaz/yeşil zemin), yönü şekilden okunur, renk körlüğü sorunu yok.
- **Kaynak:** CSIRO Double Helix "Arrow maze": https://blog.doublehelix.csiro.au/arrow-maze ; UNC STEMIE "Maze: Flip the Arrow": https://stemielearningtrajectories.fpg.unc.edu/wp-content/uploads/Investigation-Maze-Flip-the-Arrow-.pdf

### 3. Toplama yolu (yol üstündeki nesneleri say/topla)
- **Tarif:** Tahtada birkaç aynı nesne (ör. 4 elma) dağınık. Soru: "Hangi ok dizisi bütün elmaları toplayıp sepete varır?" ya da "Bu yolda kaç elma toplar?" (şıklar sayı).
- **Kademe:** Orta, Zor.
- **Çizim:** K (sepet/yuva için O).
- **bu yaş grubu / risk:** Çok uygun, Bebras 3-4. sınıf düzeyinde aynı görev var. Sayı şıkkında okuma yok.
- **Kaynak:** Bebras Unplugged Cards Beginner 3-4, "Ant Hill Scramble" ve "Rubbish Robots": https://amt.edu.au/wp-content/uploads/2024/02/BebrasUnpluggedCards_BEGINNER_3-4.pdf ; Bebras 2023 R1 Primary "Robot cleaning up trash": https://amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2023-R1-Primary-1.pdf

### 4. Çizim yolu (oklar hangi şekli çizer)
- **Tarif:** Kalem bir noktadan başlar, ok dizisini izleyerek çizgi bırakır. Soru: "Bu oklar hangi şekli çizer?" Şıklar ızgara üstünde 4 şekil (L, merdiven, kare, ev, U). Emoji gerekmez.
- **Kademe:** Orta (4-6 ok), Zor (rozetli 8-10 ok).
- **Çizim:** O. Şık başına küçük ızgara + kalın turuncu çizgi (`S.rope`/`dash` benzeri), başlangıç noktası sarı.
- **bu yaş grubu / risk:** Uygun, uzamsal görselleştirmeyi de çalıştırır. Ayna görüntüsü şekil çeldiricisi (L ile ters L) bilerek kullanılmalı; Kolay'da kullanma.
- **Kaynak:** Çobanoğlu, bölüm 4, etkinlik 42-51 (oklarla bilgisayar, ev, köpek çizme): yukarıdaki PDF.

### 5. Tekrar bloğu (ok grubunu tekrarla)
- **Tarif:** Kesik çizgili bir çerçeve içinde 2-3 ok, köşesinde "x3". Bugünkü rozet tek oku tekrarlıyor; bu, bir grubu tekrarlıyor (ör. [→ ↑] x3 = merdiven).
- **Kademe:** Zor.
- **Çizim:** O. Çerçeve `S.dash` + mevcut `S.badge`. "x3" yerine 3 nokta da olabilir (okuma yok).
- **bu yaş grubu / risk:** 3. sınıf için sınırda ama öğretilebilir; "rozet tek ok / çerçeve grup" farkı açıklama metninde verilmeli. Karışma riski: rozetli tek ok ile çerçeveli grup aynı soruda olmasın.
- **Kaynak:** Çobanoğlu, bölüm 3, etkinlik 26-36 ("... defa Tekrarla"); Cubetto fonksiyon bloğu: https://davidrihtarsic.github.io/Experiental_Learning_of_Robotics/Learning_Activities/Early_Robotics/Cubetto/02_Using_Functions.html

### 6. Kareler arası duvarlar
- **Tarif:** Kare yerine iki kare arasındaki kenarda kalın kil duvar şeridi. Robot o kenardan geçemez. Engel karesinden (öneri 1) daha ince bir düşünme ister.
- **Kademe:** Zor (robot kademesiyle birlikte).
- **Çizim:** O. Kenara oturan dar `S.block` (kahverengi/gri).
- **bu yaş grubu / risk:** Uygun ama ızgara çizgisiyle karışabilir: duvar en az 3 kat kalın ve dudaklı olmalı.
- **Kaynak:** Code & Go Robot Mouse Activity Guide (22 duvar parçası, kenarlara takılır): https://media.aph.org/app/uploads/2022/05/Code-Go-Robot-Mouse-Activity-Guide.pdf

### 7. Hatalı oku bul
- **Tarif:** Ok dizisi verilir, tavşan hedefe varamıyor. Soru: "Hangi ok yanlış?" Şıklar dizideki okların kendisi (1., 2., 3., 4. ok vurgulanmış).
- **Kademe:** Orta, Zor.
- **Çizim:** K. Şık = ok şeridi, bir ok sarı kesik çerçeveyle işaretli (standarttaki "buraya bak" dili).
- **bu yaş grubu / risk:** Uygun. Birden çok tek-ok düzeltmesi aynı hedefe götürüyorsa soru belirsiz olur: üreteç tek çözüm denetlemeli.
- **Kaynak:** UNC STEMIE "Flip the Arrow" (hata yakalama adımı): https://stemielearningtrajectories.fpg.unc.edu/wp-content/uploads/Investigation-Maze-Flip-the-Arrow-.pdf ; Code & Go "self-correction": yukarıdaki APH rehberi.

### 8. Robot hangi yöne bakar (yalnız dönüş)
- **Tarif:** Robot bir yöne bakıyor, ardından yalnız turuncu dönüş komutları (sağ, sağ, sol...). Soru: "Robot şimdi nereye bakar?" Şıklar 4 yönde mavi robot oku. 4. kademedeki göreli dönüşe hazırlık basamağı.
- **Kademe:** Kolay (2 dönüş), Orta (3-4 dönüş).
- **Çizim:** K. Mevcut `commandRow` ve mavi `arrow` figürü yeter.
- **bu yaş grubu / risk:** Çok uygun; çocuğun 4. kademedeki göreli yönü öğrenmesini kolaylaştırır. Sağ/sol dönüş okları ayna çifti: kıvrımın yönü belirgin kalmalı.
- **Kaynak:** Bebras Beginner 3-4 "Snake Samba" (90° dönüşlerle sonraki poz): https://amt.edu.au/wp-content/uploads/2024/02/BebrasUnpluggedCards_BEGINNER_3-4.pdf ; Code & Go dönüş kartları (90° sağ/sol).

### 9. Geri git komutu
- **Tarif:** Robot komutlarına sarı "geri" kartı: robot dönmeden bir kare geri gider. Yön değişmez, konum ters yönde değişir.
- **Kademe:** Zor.
- **Çizim:** K. Yeşil ileri kartı gibi, aşağı bakan ok, farklı renk (sarı).
- **bu yaş grubu / risk:** "Geri" ile "arkaya dön" karışabilir; yalnız Zor'da ve açıklama metniyle. Renk + ok yönü birlikte ayırt etsin.
- **Kaynak:** Code & Go Robot Mouse (sarı geri kartı): yukarıdaki APH rehberi.

### 10. Yön değiştiren kareler (koşul)
- **Tarif:** Tahtada içinde küçük ok bulunan özel kareler: kahraman bu kareye basınca okun yönüne döner ve oradan devam eder (bilardo/buz pisti gibi). Soru: "Tavşan hangi meyvede durur?"
- **Kademe:** Zor.
- **Çizim:** O. Kare içi turuncu yuvarlak pul + küçük ok.
- **bu yaş grubu / risk:** Zor ama ilgi çekici. Tahtada en çok 2 özel kare olmalı. Öneri 2 (ok labirenti) ile aynı türde olmasın, ayrı alt tür.
- **Kaynak:** Çobanoğlu, bölüm 2 koşullu yollar (etkinlik 14-21); Bebras Beginner 3-4 "Falling Robot" (kenarda yön değiştiren robot).

### 11. Tüp/merdiven yolu (yalnız aşağı ve köprüler)
- **Tarif:** 4-5 dikey tüp, aralarında yatay köprüler. Fare yukarıdan girer, aşağı iner, köprüye gelince karşı tüpe geçer. Soru: "Fare hangi tüpten girerse peynire ulaşır?"
- **Kademe:** Orta, Zor.
- **Çizim:** O. Dikey kil borular (`S.block`) + yatay köprüler.
- **bu yaş grubu / risk:** Uygun ve tablet ekranında okunaklı. Izgara değil, ayrı bir alt tür; tür adına ("Ok Yolu") tam oturmuyor, ileride ayrı tür de olabilir.
- **Kaynak:** Bebras Beginner 3-4 "Tube System": https://amt.edu.au/wp-content/uploads/2024/02/BebrasUnpluggedCards_BEGINNER_3-4.pdf

### 12. Çapraz oklar (8 yön)
- **Tarif:** ↗ ↘ ↙ ↖ okları; çapraz adım bir kare sağa + bir kare yukarı.
- **Kademe:** Yalnız Zor.
- **Çizim:** K (mevcut `ARROW` 45° döndürülür).
- **bu yaş grubu / risk:** Karışma riski en yüksek öneri: ↗ ile → / ↑ küçük ölçekte ayırt edilmesi zor. Düşük öncelik.
- **Kaynak:** BİLSEM Kids 2. sınıf "yön kodlama" sorusu (↑→ = Kuzeydoğu): https://bilsemkids.com/sorular/2-sinif/kodlama-sifreleme-sorulari

## 3. Nesneler (emoji yerine)

Ok Yolu'nun kahraman ve meyveleri emoji. Bunlar kil görünümlü sabit görsellerle değiştirilirse (görsel standart notundaki bekleyen iş) öneri 1, 3 ve 10 için şu ek nesneler gerekir: kaya, su karesi, çit/duvar, sepet/yuva (toplama varışı). Mevcut meyve seti (8 meyve) yeterli; karışma riski olan çiftler: 🍎 ile 🍓 (ikisi kırmızı), 🍌 ile 🌽 (ikisi sarı). Kil sette bu çiftlerin silueti farklı olmalı, renk körü için yalnız renge dayanılmamalı.

## 4. Uygulama notu

- **İlk paket (mevcut çiziciyle, az iş):** 1 Engel kareleri, 8 Robot hangi yöne bakar, 2 Ok labirenti, 7 Hatalı oku bul, 3 Toplama yolu. Hepsi `S.block`, `Grid.draw`, `ARROW`, `badge` ile çizilir; `walk()` fonksiyonuna engel listesi eklemek yeter.
- **İkinci paket (yeni SVG parçası):** 4 Çizim yolu, 5 Tekrar bloğu, 6 Duvarlar, 9 Geri komutu, 10 Yön değiştiren kareler.
- **Ayrı tür adayı:** 11 Tüp yolu. **Düşük öncelik:** 12 Çapraz oklar.
- Kademe önerisi: Kolay'a öneri 1 (az engel) ve 8 eklenebilir; Orta'ya 2, 3, 4, 7; Zor'a 5, 6, 9, 10.
- Yeni çeldiricilerde bellekteki kural geçerli: Q.finish'in dengelemesi için 3'ten fazla aday üret; "engele çarpan" ve "yanlış kareye varan" çeldiricileri karışık ver ki çocuk tek ipucuyla eleyemesin. tests/sizinti.test.js sınırı korunmalı.
- BİLSEM tablet sınavının resmî içeriği gizli; hazırlık sitelerinde (sihirlibilsem.com, bilsemkids.com) ok/yol takibi ayrı bir tür olarak anılmıyor. Bu tür sınavdan çok kodlama/algoritma düşüncesine dayalı bir destek türü; öneriler bu yüzden Bebras ve bilgisayarsız kodlama kaynaklarına dayanıyor.

## 5. Kaynaklar (hepsi açılıp okundu)

- Çobanoğlu, B. *Algoritma Temelli Bilgisayarsız Kodlama Etkinlikleri* (Türkçe PDF): https://cobankod.wordpress.com/wp-content/uploads/2019/11/bilgisayarsiz_kodlama_etkinlikleri_bulent_cobanoglu.pdf
- Bebras Unplugged Cards, Beginner 3-4: https://amt.edu.au/wp-content/uploads/2024/02/BebrasUnpluggedCards_BEGINNER_3-4.pdf
- Bebras Solution Guide 2023 R1 Primary: https://amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2023-R1-Primary-1.pdf
- CSIRO Double Helix, Arrow maze: https://blog.doublehelix.csiro.au/arrow-maze
- UNC STEMIE, Maze: Flip the Arrow: https://stemielearningtrajectories.fpg.unc.edu/wp-content/uploads/Investigation-Maze-Flip-the-Arrow-.pdf
- APH, Code & Go Robot Mouse Activity Guide: https://media.aph.org/app/uploads/2022/05/Code-Go-Robot-Mouse-Activity-Guide.pdf
- Cubetto, Using Functions: https://davidrihtarsic.github.io/Experiental_Learning_of_Robotics/Learning_Activities/Early_Robotics/Cubetto/02_Using_Functions.html
- BİLSEM Kids, 2. sınıf kodlama ve şifreleme soruları: https://bilsemkids.com/sorular/2-sinif/kodlama-sifreleme-sorulari
- Sihirli Bilsem, BİLSEM sınavında hangi sorular çıkar (ok yolu türünün listede olmadığını doğrulamak için): https://sihirlibilsem.com/rehber/bilsem-sinav-sorulari
