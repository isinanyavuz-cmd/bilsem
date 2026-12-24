# Soru denetimi: hata ve yanlışlar

5 Aralık 2026 · main `1055702` · yalnız tespit ve öneri, kod değişmedi

## Özet

30 türün üreteç kodu satır satır okundu, her tür ve kademe için 1.500 soru (toplam 135.000) üretilip otomatik denetlendi, her türden 6 soru ekran görüntüsüyle çocuk gözüyle incelendi.

**Cevap anahtarı yanlış olan soru bulunmadı.** Aynı şıkkın iki kez çıktığı ya da iki şıkkın birebir aynı göründüğü soru da yok. Bulunan sorunlar üç kümede:

| # | Tür | Sorun | Ciddiyet | Sıklık |
| --- | --- | --- | --- | --- |
| 1 | Eşitlik (Orta) | İki satır birebir aynı çıkıyor | Yüksek | Orta soruların %76'sı |
| 2 | Sayı Örüntüsü (Zor) | İki cevap da savunulabilir (16 mı 14 mü) | Yüksek | Zor soruların %4,6'sı |
| 3 | Şekil Benzetmesi (Kolay, Orta) | "Bir artıyor" mu "iki katı" mı belli değil | Yüksek | Kolay %1,1, Orta %0,4 |
| 4 | Desen Tamamlama (Zor) | Döner desen gözle fark edilemiyor | Orta | Zor soruların yarısı |
| 5 | Üst Üste Çizgiler (Zor) | Dalgalı çizgiler üst üste binip sırayı gizliyor | Orta | Ara sıra |
| 6 | Katlama | Yönerge iki anlamlı, Zor'da oklar karışıyor | Orta | Hepsi |
| 7 | Ayna Görüntüsü (saat) | Turuncu nokta açıklanmıyor, Orta'da eleyerek çözülüyor | Orta | Saat soruları |
| 8 | Gölge Bulma | Gölgesi neredeyse aynı nesne çiftleri | Orta (cihazda doğrulanmadı) | Nadir |
| 9 | Şekil Sayma (Kolay), Eşitlik (Zor) | Doğru cevabın şık yeri dengesiz | Düşük | Sürekli |
| 10 | Şekil Örüntüsü (Zor) | 135° dönen küçük damla/kalp okunmuyor | Düşük | Zor'un bir kısmı |
| 11 | Küpün Yüzünü Bul (Kolay) | Cevap, resimde görünmeyen tek renk | Düşük | Kolay'ın hepsi |
| 12 | Görsel Hafıza | 4 resme de 8 resme de 6 saniye | Öneri | Hepsi |

**Tavsiyem:** önce 1, 2 ve 3 düzeltilsin (üçü de küçük kod değişikliği, çocuğa haksız yanlış yazdıran ya da hatalı görünen sorular). Sonra 4-7 tek bir görsel/metin turunda ele alınsın.

## Yüksek ciddiyet

### 1. Eşitlik, Orta: iki satır birebir aynı

- **Ne oluyor:** Orta kademede iki örnek eşitlik veriliyor ama 5.000 sorunun 3.798'inde (%76) ikisi tıpatıp aynı satır. Örnek: "altıgen = 3 yıldız" alt alta iki kez, sonra "3 altıgen = ? yıldız".
- **Tekrar:** `B.GEN.equiv(new B.RNG(1), 2)`; tohum 1, 2, 3. Galeri tohumu 7079 ve 7180.
- **Neden hata:** Çocuğa program bozulmuş gibi görünür. Ayrıca Orta, Kolay'dan zor olmuyor (ikinci satır bilgi katmıyor). İki şekilli sistemde ikinci satır zaten ilkinin katı olmak zorunda.
- **Zor'da:** %3,4 oranında aynı tekrar var (tohum 7, 9, 17).
- **Öneri:** Orta'da üç şekil ve zincir kullan (A = 2 B, B = 3 C, A = ? C). En azından üretimde "iki satır aynı olamaz" denetimi ekle; teste de koy.

### 2. Sayı Örüntüsü, Zor: iç içe dizide iki doğru cevap

- **Ne oluyor:** "İç içe iki dizi" tipinde (biri sabit artan, biri 2 katına çıkan) boşluk en sona gelince katlanan dizinin yalnız üç terimi görünüyor: 2, 4, 8, ?. Cevap anahtarı 16 diyor; ama farklar 2, 4, 6 diye de okunabilir ve 14 çıkar. 14 de şıklarda.
- **Örnek:** `7 2 9 4 11 8 13 ?` şıklar 13, 14, 15, 16 (tohum 5). `2 2 4 4 6 8 8 ?` (tohum 62). `3 2 5 4 7 8 9 ?` (tohum 70).
- **Tekrar:** `B.GEN.numseq(new B.RNG(5), 3)`.
- **Sıklık:** bu tipin %28'i, Zor sayı örüntülerinin %4,6'sı (20.000 soruda 928).
- **Öneri:** bu tipte boşluk, katlanan dizinin son terimi olmasın (boşluk 4, 5 ya da 6. sıraya gelsin) ya da dizi 10 terime uzatılsın. Geri kalan 14 kural tipi 18.000 soruda alternatif kural testinden temiz çıktı.

### 3. Şekil Benzetmesi: "bir artıyor" mu, "iki katı" mı

- **Ne oluyor:** Örnek 1 şekil → 2 şekil iken soru 2 şekil → ? oluyor. Kural "bir artıyor" ise 3, "iki katına çıkıyor" ise 4. İkisi de şıklarda.
- **Tekrar:** `B.GEN.analogy(new B.RNG(14), 1)`; Kolay tohum 14, 296, 301; Orta 328, 980.
- **Sıklık:** Kolay %1,1, Orta %0,4, Zor %0,1.
- **Öneri:** örnek 1 → 2 ise soru şekli de 1 tane olsun, ya da örnek 2 → 3 ile başlasın. (`gen-visual.js`, `id === 'count'` dalı.)

## Orta ciddiyet

### 4. Desen Tamamlama, Zor: döner desen gözle görülmüyor

- Zor'un yarısı "dört köşe aynı parçanın çeyrek tur çevrilmiş hâli" (rot). 6×6, üç renkli rastgele desende ilkokul çağında bir çocuk bu simetriyi fark edemez; soru tahmine döner. Aynalı desen (mirror) ise görülebiliyor.
- **Örnek:** galeri tohumu 7118.
- **Öneri:** döner tipte dört çeyreği ince çizgiyle ayır ve çeyrek içi deseni sadeleştir (2 renk), ya da Zor'u aynalı + 8×8 aynalı yap, döneri kaldır.

### 5. Üst Üste Çizgiler, Zor: dalgalı çizgiler üst üste biniyor

- Zor'da 6 eğri çizgi var. Kesişme açısı denetimi düz kirişe göre yapıldığı için dalgalı iki çizgi uzun bir bölümde yan yana, üst üste gidebiliyor; hangisinin üstte olduğu okunmuyor.
- **Örnek:** galeri tohumu 7116 (kırmızı ile mor sağ altta birlikte akıyor).
- **Öneri:** eğri stillerde iki çizginin uzun süre yakın gitmesini reddeden denetim ekle, ya da Zor'u "6 düz çizgi" yap ve eğriyi yalnız 5 çizgide kullan. Mantık doğru: her çift kesişiyor, yay taşması 958 soruda sıfır.

### 6. Katlama: yönerge ve Zor'daki oklar

- **Yönerge:** "Kâğıt turuncu çizgiden katlanıp delikler açılıyor. Kâğıt tekrar açılınca nasıl görünür?" Aynı cümlede "açmak" iki ayrı anlamda. Öneri: "Kâğıt turuncu çizgiden katlandı ve delindi. Kâğıdı açınca nasıl görünür?"
- **Zor:** iki katlama oku aynı çeyrekte kesişip artı işareti gibi görünüyor; "2" rakamı da sağdaki büyük okun yanına düşüp "2 →" gibi okunuyor (galeri tohumu 7115). Öneri: okları farklı çeyreklere koy, 1 ve 2 rakamlarını okların ucuna yaz.

### 7. Ayna Görüntüsü, saat

- Saatte rakam yok; tepeyi turuncu nokta gösteriyor ama bu yalnız cevap açıklamasında yazıyor, soruda değil.
- Orta'da iki çeldiricide nokta altta ya da yanda duruyor; ayna noktayı oynatmadığı için bunlar hemen eleniyor, geriye "aynısı" ile doğru cevap kalıyor (galeri tohumu 7080).
- **Öneri:** saat çeldiricilerinde nokta hep tepede kalsın, akrep ya da yelkovan kaysın (Zor'daki yakın yanlışlar gibi). İstersen 12, 3, 6, 9 rakamları yazılsın; gayriresmî kaynaklardaki saat soruları rakamlı.

### 8. Gölge Bulma: birbirine çok benzeyen çiftler

- Nesne listesinde gölgesi neredeyse aynı çiftler var: 🐫 ile 🐪, 🐎 ile 🦓, 🌷 ile 🌹. "Benzeri" çeldiricisi aynı aileden seçildiği için bu çiftler karşı karşıya gelebilir.
- **Doğrulama durumu:** bu, listeyi okuyarak yaptığım bir çıkarım; çocuğun tabletinde gözle bakmadım. Emoji çizimi cihaza göre değişiyor.
- **Öneri:** her çiftten birini listeden çıkar (🐪, 🦓, 🌹). Kalıcı çözüm, daha önce konuşulan kil raster sete geçiş.
- Telefonda (390 px) Zor'daki üç nesneli gölgeler okunuyor; taşma yok.

## Düşük ciddiyet ve öneriler

### 9. Doğru cevabın şık yeri

- Şekil Sayma Kolay'da doğru cevap 1.500 soruda A 347, B 541, C 402, D 210. Yani son şık %14, ikinci şık %36. Eşitlik Zor'da B %34, D %19; Makine ve Meyveli İşlem'de D %20-21.
- **Neden:** sayısal şıklar küçükten büyüğe sıralı ve alt sınır 1; küçük cevaplarda altta yer kalmıyor.
- **Öneri:** `Q.finishNum` içinde "cevaptan küçük kaç şık" seçimi sınır yüzünden kısılınca farkı ikişer aralıklı şıklarla kapat, ya da Şekil Sayma Kolay'da hedef sayıyı 3-7 yap.

### 10. Şekil Örüntüsü, Zor

- 45° ve 135° adımla dönen damla/kalp, üstüne boyut ve renk değişimi (galeri tohumu 7118). Küçük boyda damlanın yönü seçilmiyor; açıklamadaki "bir buçuk çeyrek tur" çocuk dili değil.
- **Öneri:** 135° ve 225° adımı kaldır; bu tipte yalnız ok ve dilimli daire kullan.

### 11. Küpün Yüzünü Bul, Kolay

- Sorulan yüzün dört komşusu da göründüğü için cevap, şıklar içinde resimde hiç bulunmayan tek renk. Düşünmeden "resimde olmayan" seçilebilir. Tasarımın doğal sonucu; alıştırma olarak kabul edilebilir. İstenirse Kolay'ın yarısı Orta'daki üç görünümlü biçime kaydırılabilir.

### 12. Görsel Hafıza

- Kolay'da 4, Zor'da 8 resim var ama süre hep 6 saniye. Öneri: resim başına yaklaşık 1 saniye (4 resim 5 sn, 6 resim 7 sn, 8 resim 9 sn). Bu bir zorluk tercihi; çocuğun doğruluk oranına göre karar verilmeli.

### 13. Küçük notlar

- **Farklı Olan, Zor (eğri/düz):** kalp, damla ve ayın sivri ucu var; "kenarı eğri" grubu tam temiz değil. Kalp ve damla yerine daire, yarım daire ve dilimli daire kullanılabilir.
- **Uzun yönergeler:** Küp Görünümü, Şekil Şifresi, Simetri ve Ok Yolu (Zor) yönergeleri 3-4 satır. "Sorular okuma gerektirmemeli" ilkesine göre kısaltılabilir. Örnek: "Göz yapıyı nasıl görür?" yeter, yön zaten resimde.
- **Mini Sudoku, Zor:** üretim denemelerinin %46'sı "kutu kuralı gerekmiyor" diye atılıyor; yeniden deneme sayesinde soru hep çıkıyor, hata değil.

## Temiz çıkanlar

Aşağıdaki türlerde mantık hatası ya da belirsizlik bulmadım: Şekil Tablosu, Simetri, Şeffaf Kâğıt, Parça Birleştirme, Döndürme, Küp Sayma, Küp Görünümü, Küp Açılımı, Şifre Çözme, Sayı Makinesi, Meyveli İşlem, Aynısını Bul, Farkı Bul, Ok Yolu, Terazi, Mini Sudoku, Şekil Şifresi.

Elle doğrulananlar:

- **Küp Görünümü:** çizimin eksenleri ile "soldan/sağdan" sütun sırası uyuşuyor (ters sıralı şık gerçekten yanlış).
- **Döndürme ve Ayna:** "sağa çeyrek tur" saat yönü; kareli şekil ile harf/şekil çizimi aynı yöne dönüyor. Harf listesi (F R P G J L 2 4 5 7) simetrisiz, iki şık aynı görünmüyor.
- **Küp Açılımı ve Küpün Yüzünü Bul:** katlama ve devirme kuralları gerçek küple tutarlı; Zor'daki eleme tek cevaba çıkıyor (iki örneği elle çözdüm).
- **Sayı Makinesi:** 12.000 soruda örneklere uyan ikinci bir kural yok.
- **Parça Birleştirme:** çeldiriciler parçalarla döşenemiyor (üreteç her birini deniyor).
- **Taşma:** Şifre Çözme, Aynısını Bul, Şekil Şifresi, Ok Yolu ve Gölge şıkları 390 px telefon ve 820 px tablet genişliğinde taşmıyor.

## Yöntem ve sınırlar

- Sorular Node'da `tests/load.js` ile üretildi; görseller `tools/galeri.html`'in doğru şıkkı işaretleyen bir kopyasıyla Chromium'da çizildi. "Galeri tohumu" olan örnekler `B.generate(tür, kademe, new B.RNG(tohum))` ile yeniden üretilir.
- Kademe çakışmaları (PR 44'te ele alınan zorluk denetimi) tekrar edilmedi.
- Bakılmayanlar: gerçek tablette emoji görünümü, koyu tema, deneme sınavı modu, sesli okuma. Zorluk yargıları benim tahminim; çocuğun sonuçlarıyla ölçülmedi.
- 4. kademe (En Zor) dalları uygulamada kullanılmadığı için denetlenmedi.
