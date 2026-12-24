# Zorluk kademesi denetimi: tespit raporu

5 Aralık 2026

## Özet

Zorluk kademelerindeki hata gerçek: 30 türün 8'inde kademeler ciddi biçimde karışıyor, 14'ünde daha küçük sorunlar var, 8 tür düzgün ayrışıyor. Bu rapor yalnızca tespittir; kodda hiçbir şey değiştirilmedi.

Sorunun dört ayrı kaynağı var:

1. **En zor soru tipleri hiç çıkmıyor.** "En Zor" kademesi 3 Aralık'ta kaldırıldı ama üreteçlerde en zor tipler hâlâ 4. kademede duruyor. Bugünkü "Zor", eski dört kademenin üçüncüsü. Hiç sorulmayanlar arasında iki kareli halka örüntüsü, ters yazılan şifre, iki girişli makine, robot komutlu yol, simetri ekseni sayma, dengede terazi ve "kaç fark var" soruları var.
2. **Komşu kademeler aynı tarifi kullanıyor.** Küp Görünümü'nde Orta soruların yaklaşık %85-90'ı Kolay'da da birebir çıkıyor. Desen Tamamlama'da Orta'nın %48'i Kolay ile aynı yapıda. Küpün Yüzünü Bul'da Orta'nın %62'si Kolay'ın tek devirmeli sorusu.
3. **Bazı "Zor" tipler aslında tek kurallı.** Şekil Örüntüsü'nde Zor'un üçte biri tek renkli bir şeklin dönmesi; Orta'daki iki özellikli sorudan kolay. Farklı Olan'da Zor'un üçte biri "eğri kenarlı mı, düz kenarlı mı". Eşitlik'te cevap bazen doğrudan satırda yazıyor.
4. **Soru havuzu küçük ve renk "farklı soru" sayılıyor.** Tekrar engeli iki soruyu rengi farklıysa ayrı sayıyor; denetim paneli de öyle. Bu yüzden listede yalnızca rengi değişen sorular art arda geliyor. Bazı kademelerde havuz gerçekten dar: Katlama Kolay 253, Sayı Örüntüsü Zor 433, Küp Sayma Kolay 413 farklı soru; Şekil Sayma'nın iç içe şekil sorularında Orta 6, Zor 7 çizimle sınırlı.

Ayrıca oyunda alıştırma turunun son 2 sorusu bilerek bir üst kademeden geliyor. Kolay turda Orta, Orta turda Zor sorusu görülmesi bu yüzden; denetim panelinde bu etki yok.

## Şekil Örüntüsü

Şekil Örüntüsü'nde Zor kademe Orta'dan kolay soru üretiyor ve panelin Zor listesindeki 20 sorunun 12'si aynı sorunun renk değiştirmiş hâli.

| Kademe | Soru tipi | Pay | Panelde |
| --- | --- | --- | --- |
| Kolay | Birim tekrar ediyor (ABC, AAB, AABB) | %26 | 3, 5, 11, 12, 13, 15, 16, 18, 19, 20 |
| Kolay | Şekil sayısı 1, 2, 3 diye artıyor | %24 | 6, 9 |
| Kolay | Tek renkli şekil her adımda çeyrek tur dönüyor | %24 | 1, 2, 8, 10, 17 |
| Kolay | İki özellik birlikte: şekil ikide bir, renk üçte bir | %26 | 4, 7, 14 |
| Orta | İki özellik birlikte (şekil, renk, boyut, dolgudan ikisi) | %69 | 1, 2, 3, 6, 7, 9, 10, 11, 12, 14, 16, 17, 19, 20 |
| Orta | Çeyrek tur dönme ve renk sırası | %31 | 4, 5, 8, 13, 15, 18 |
| Zor | Tek renkli şekil her adımda yarım çeyrek tur (45°) dönüyor | %33 | 1, 2, 3, 4, 9, 11, 12, 14, 15, 17, 18, 19 |
| Zor | Halkada ilerleyen tek kare | %34 | 5, 6, 7, 10, 20 |
| Zor | Çeyrek tur dönme, renk sırası ve boyut | %33 | 8, 13, 16 |

Tespitler:

- **Sıra ters.** Zor'daki 45° dönme sorusunda tek şekil, tek renk ve tek kural var. Orta'nın ana tipinde iki özelliği aynı anda izlemek gerekiyor. Zor'un üçte biri Orta'dan kolay.
- **Zor'da aynı soru tekrar ediyor.** 45° tipinde yalnız 4 şekil (ok, damla, kalp, üçgen) ve 2 yön var. Paneldeki 12 sorunun 5'i dönen kalp, 3'ü damla, 3'ü ok. Fark yalnız renk ve boş kutunun yeri.
- **Kolay ile Zor aynı soruyu soruyor.** Kolay'daki çeyrek tur dönme ile Zor'daki 45° dönme arasındaki tek fark açı.
- **Kolay ile Orta örtüşüyor.** Kolay'ın %26'sı Orta'nın ana tipiyle aynı yapıda. Tek fark Kolay'da boş kutunun hep sonda olması.
- **Halka sorularının bir kısmı kolay.** Üçte birinde ortadaki kare hiç değişmiyor; yalnız tek kare ilerliyor (Zor 10 ve 20).
- **Asıl zor tipler kapalı.** İki kareli halka ve 45°/135° dönme + renk + boyut tipleri kaldırılan 4. kademede kaldı.

Öneri: Kolay'dan iki özellikli tipi çıkar. Orta'ya tek renkli 45° dönmeyi ve tek kareli halkayı taşı. Zor'u çeyrek tur + renk + boyut, iki kareli halka ve 45°/135° dönme + renk + boyut tiplerinden kur. Dönen şekil havuzunu 4'ten 7'ye çıkar.

## Tür tür durum

Sekiz türde kademeler ciddi biçimde karışıyor; tablo en kötüden iyiye sıralı. Yüzdeler, o kademede üretilen soruların payıdır.

| Tür | Durum | Sorun | Düzeltme önerisi |
| --- | --- | --- | --- |
| Küp Görünümü (view) | Ciddi | Orta, Kolay'ın alt kümesi: ikisi de 3x2 ya da 2x3 taban, en çok 3 kat. Orta soruların yaklaşık %85-90'ı Kolay'da birebir çıkıyor. Kademe başına yalnız 530-840 farklı soru var. | Kolay 2x2 ve 3x2, Orta 3x3, Zor 4x3 ve 4 kat olsun. |
| Desen Tamamlama (fillgap) | Ciddi | Kolay ve Orta aynı kalıpları kullanıyor. Orta'nın %48'i 2 renkli kalıp, yani Kolay ile aynı yapı. Panelde Kolay listesinin 20 sorusundan 19'u yalnız 6 farklı desenden çıkıyor; fark renk ve boşluğun yeri. | Orta'da hep 3 renk ve 3x3 kalıp ya da çapraz desen; Zor'a dönerek tekrar eden ve 8x8 desenleri aç. |
| Küpün Yüzünü Bul (roll) | Ciddi | Kolay'ın %40'ı devirme içermiyor, yalnız tablodan karşı yüzü okutuyor. Orta'nın %62'si Kolay'ın tek devirmeli sorusu. Zor'un %43'ü Orta'daki "2 devirme, üst yüz" sorusu. Orta'nın %14-22'si Kolay'da, Zor'un %10-14'ü Orta'da birebir çıkıyor. | Kolay hep 1 devirme, Orta hep 2 devirme, Zor 3 devirme ve yan ya da alt yüz. |
| Şekil Örüntüsü (pattern) | Ciddi | Zor'un %33'ü tek özellikli ve Orta'dan kolay. Kolay'ın %26'sı Orta'nın tipi. Zor'da aynı soru renk değiştirerek tekrar ediyor. | Bir önceki bölümde. |
| Şekil Sayma (count) | Ciddi | Orta ve Zor'un yarısı Kolay'daki dağınık şekil saymanın biraz kalabalığı. Öbür yarısı (iç içe şekil) Orta'da 6, Zor'da 7 çizimden ibaret; 20 soruda 5 tekrar. İkisi iki kademede aynı (10 üçgenli yelpaze, 14 kareli ızgara). Zor'daki 6 üçgenli çizim Orta'daki 10 üçgenliden kolay. | İç içe çizimleri kademeye göre ayır ve çeşitlendir (farklı ızgara boyları, köşegenli kareler); Zor'da dağınık saymaya boyut koşulu ekle. |
| Eşitlik (equiv) | Ciddi | Sorulan eşitlik, verilen satırın aynısı olabiliyor; cevap satırdan okunuyor. Kolay'da %28, Orta'da %32, Zor'da %10. | Sorulan sol taraf hiçbir satırın sol ya da sağ tarafıyla aynı olmasın; Orta ve Zor'da en az iki satır kullanmak gereksin. |
| Mini Sudoku (sudoku) | Ciddi | Hep tek adayı kalan kare soruluyor. Zor'un %86'sında 2x2 kutu kuralına hiç gerek yok; Orta ile aynı güçlükte. | Zor'da kutu kuralı ya da iki adım gerektiren kare sorulsun; Orta'da boş kare artsın. |
| Farklı Olan (odd) | Ciddi | Zor'un %34'ü "eğri kenar mı, düz kenar mı"; Kolay düzeyinde. Zor'un %33'ü Orta'nın %53'üyle aynı tip (ayna görüntüsü), yalnız ızgara 4x4. Orta'nın %23'ü Kolay'ın tek özellik sorusu. | Eğri/düz tipini Kolay'a indir. Zor'a "tek karesi kaymış" ve 5x5 ayna tiplerini aç. |
| Sayı Örüntüsü (numseq) | Orta | Orta'da 486, Zor'da 433 farklı soru var; 100 soruda 26 birebir tekrar. "3 katı" kuralı Zor'da ama yalnız 4 farklı soru üretiyor ve Orta'daki "2 katı" ile aynı güçlükte. | Başlangıç sayılarının aralığını genişlet; 3 katını Orta'ya indir; Zor'a kapalı duran tipleri aç (üç sayının toplamı, kat alıp ekleme). |
| Katlama (fold) | Orta | Kolay'da 253, Zor'da 316 farklı soru var; 100 soruda 27-29 birebir tekrar. Zor'un yarısı tek delikli. | Kolay'da 6x6'nın yarısını kullan ya da delik sayısını 1-3 yap; Zor'da 2-3 delik. |
| Küp Sayma (cubes) | Orta | Orta'nın %18'i 10 küplük 3x3 yapı; Kolay'da da %15'i birebir çıkıyor. Kolay'da yalnız 413 farklı yapı var, 100 soruda 23 tekrar. | Küp aralıkları çakışmasın: Kolay 5-9, Orta 11-17, Zor 18-26. Kolay'a 4x2 taban ekle. |
| Parça Birleştirme (parts) | Orta | Kolay'da renk ve dönme sayılmazsa yalnız 14, Orta'da 65 farklı bulmaca var. Kolay panel listesinde 20 sorunun 17'si 6 bulmacanın tekrarı. | Kolay'da alan 4-6 kare ve 3x4 tuval; Orta'da alan 7-9. |
| Meyveli İşlem (fruit) | Orta | Zor'un %32'si zincirleme tek adımlı çözüm (iki elma = 8, iki muz = bir elma); Kolay düzeyinde. Orta'daki "toplamı ve farkı verilen iki sayı" Zor'dakilerden zor olabilir. | Zincirleme tipi Orta'ya, toplam-fark tipini Zor'a taşı. |
| Şekil Benzetmesi (analogy) | Orta | Kolay'ın %20'si iki değişiklikli, yani Orta'nın tipi. Zor'un %33'ü yalnız döndürme içeren tek kurallı soru. | Kolay hep tek değişiklik olsun. Zor'daki kareli şekle ayna dönüşümünü de ekle. |
| Simetri (sym) | Küçük | Kolay'da yalnız 213 farklı desen var; 100 soruda 19 tekrar (renk hariç). | Kolay'da yatay ekseni de kullan. |
| Küp Açılımı (net) | Küçük | Kolay ve Orta aynı soru, yalnız yanlış şıklar farklı. Yalnız 11 doğru açılım olduğu için aynı açılım sık dönüyor. | Değiştirme gerekmez; Orta'ya "7 kareden hangisi fazla" tipini açmak çeşit katar. |
| Ayna Görüntüsü (mirror) | Küçük | Üç kademede işlem aynı, yalnız ızgara büyüyor. Zor'un üçte biri Orta ile aynı boyda (4x4). | Zor hep 5x5 olsun ya da "önce ayna sonra su" tipini aç. |
| Şekil Tablosu (matrix) | Küçük | Orta'nın %31'i Kolay'ın ana tipi (satır bir özelliği, sütun başka özelliği belirler). | Orta'da bu tipi kaldır ya da payını azalt. |
| Sayı Makinesi (machine) | Küçük | Orta'nın %21'i Kolay'ın "ekleme" kuralı. Zor'daki "yarısı" ve "20'den çıkar" kuralları Orta'daki "2 katının 1 fazlası"ndan kolay olabilir. | Eklemeyi Orta'dan çıkar; yarısı ve 20'den çıkarmayı Orta'ya indir; Zor'a iki girişli makineyi aç. |
| Üst Üste Çizgiler (stack) | Küçük | Orta'nın %50'si, Zor'un %41'i "en alttaki ya da en üstteki" sorusu; Kolay ile aynı soru, bir çizgi fazla. | Orta ve Zor'da yalnız ara sıraları sor; Zor'da 6 çizgi. |
| Terazi (balance) | Küçük | Orta'nın %35'i Kolay'ın "en ağır ya da en hafif" sorusu. | Orta'da yalnız sıra sor. |
| Gölge Bulma (shadow) | Küçük | Parça sayıları örtüşüyor: Orta'nın yarısı 3 parçalı (Kolay gibi), Zor'un yarısı 4 parçalı (Orta gibi). Yanlış şık türleri farklı. | Kolay 3, Orta 4, Zor 5 parça. |
| Döndürme (rotate) | Sorun yok | Izgara 3x3, 4x4, 5x5 diye büyüyor; Zor'da tek karesi kaymış yanlış şıklar var. | Gerekmez. |
| Şeffaf Kâğıt (overlay) | Sorun yok | 3x3, 4x4, çevirmeli 3x3. Zor'un ızgarası Orta'dan küçük ama çevirme adımı var. | İstenirse Zor 4x4 çevirmeli yapılabilir. |
| Şifre Çözme (code) | Sorun yok | Tablo 4, 5, 6 şekil; dizi 4, 4-5, 6 şekil. | Gerekmez. |
| Şekil Şifresi (cipher) | Sorun yok | 3, 4, 5 şekil. İpucu metni tersten yazılan şifreden söz ediyor ama o tip kapalı 4. kademede. | İpucunu düzelt ya da ters yazımı Zor'a aç. |
| Aynısını Bul (same) | Sorun yok | Desen ve dizi her kademede büyüyor. | Gerekmez. |
| Farkı Bul (diff) | Sorun yok | 6, 8, 9 şekil; Zor'da ince farklar (boyut, yön). | Gerekmez. |
| Görsel Hafıza (memory) | Sorun yok | 4, 6, 8 resim. | Gerekmez. |
| Ok Yolu (path) | Sorun yok | Kolay 5-6 ok, Orta 6-8 ok ve ters soru, Zor çok kareli oklar. | Gerekmez. |

## Panelde bakılacak örnekler

Aşağıdaki kimlikler denetim panelinde doğrudan açılır; adres `denetim.html#kimlik` biçimindedir. Kimlikler bugünkü main sürümüne (9184681) göredir; üreteç kodu değişince aynı kimlik başka soru gösterebilir.

| Tür | Kimlikler | Görülecek şey |
| --- | --- | --- |
| Şekil Örüntüsü | [pattern-3-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-3-1), [pattern-3-9](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-3-9), [pattern-3-11](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-3-11), [pattern-3-15](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-3-15) | Dördü de Zor, dördü de dönen tek renkli kalp. |
| Şekil Örüntüsü | [pattern-1-17](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-1-17) ve [pattern-3-14](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-3-14) | Kolay ve Zor'da dönen ok; tek fark açı. |
| Şekil Örüntüsü | [pattern-1-4](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-1-4) ve [pattern-2-7](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-2-7) | Kolay ve Orta'da aynı yapı: şekil ve renk birlikte tekrar ediyor. |
| Şekil Örüntüsü | [pattern-3-10](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-3-10), [pattern-3-20](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#pattern-3-20) | Zor'da tek kare halkada ilerliyor; başka kural yok. |
| Küp Görünümü | [view-1-10](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#view-1-10) ve [view-2-5](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#view-2-5) | Kolay ve Orta'da birebir aynı soru (aynı yapı, aynı bakış yönü). |
| Şekil Sayma | [count-2-3](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#count-2-3) ve [count-3-12](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#count-3-12); [count-2-8](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#count-2-8) ve [count-3-10](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#count-3-10) | Orta ve Zor'da birebir aynı çizim: 3x3 ızgara (14 kare) ve 4 dilimli yelpaze (10 üçgen). |
| Şekil Sayma | [count-3-11](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#count-3-11) ve [count-2-8](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#count-2-8) | Zor'daki çizimde 6, Orta'dakinde 10 üçgen var; sıra ters. |
| Küpün Yüzünü Bul | [roll-1-4](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-1-4), [roll-1-9](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-1-9), [roll-1-11](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-1-11), [roll-1-20](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-1-20) | Devirme yok; cevap alttaki tablodan okunuyor. Dördü aynı soru. |
| Küpün Yüzünü Bul | [roll-1-3](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-1-3) ve [roll-2-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-2-1); [roll-2-2](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-2-2) ve [roll-3-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#roll-3-1) | Kolay ile Orta'da tek devirme ve üst yüz; Orta ile Zor'da iki devirme ve üst yüz. |
| Desen Tamamlama | [fillgap-1-2](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-1-2), [fillgap-1-4](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-1-4), [fillgap-1-6](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-1-6), [fillgap-1-7](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-1-7), [fillgap-1-9](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-1-9) | Beşi aynı desen; yalnız renkler ve boşluğun yeri farklı. |
| Desen Tamamlama | [fillgap-2-2](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-2-2), [fillgap-2-9](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-2-9), [fillgap-2-13](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fillgap-2-13) | Orta'da 2 renkli 2x2 kalıp; Kolay sorusuyla aynı yapı. |
| Eşitlik | [equiv-2-2](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#equiv-2-2), [equiv-2-5](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#equiv-2-5), [equiv-1-11](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#equiv-1-11), [equiv-3-18](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#equiv-3-18) | Sorulan eşitlik üstteki satırın aynısı; cevap satırda yazıyor. |
| Mini Sudoku | [sudoku-3-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#sudoku-3-1), [sudoku-3-4](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#sudoku-3-4) | Zor; satır ve sütun yetiyor, kutu kuralına gerek yok. Karşılaştırma: [sudoku-3-2](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#sudoku-3-2) kutuyu gerektiriyor. |
| Farklı Olan | [odd-3-12](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#odd-3-12), [odd-3-14](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#odd-3-14), [odd-3-16](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#odd-3-16) | Zor'da eğri kenar, düz kenar sorusu. |
| Farklı Olan | [odd-2-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#odd-2-1) ve [odd-3-2](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#odd-3-2) | Orta ve Zor'da aynı tip: üçü dönmüş, biri ayna görüntüsü. |
| Sayı Örüntüsü | [numseq-3-7](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#numseq-3-7) ve [numseq-2-4](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#numseq-2-4) | Zor'da 3 katı, Orta'da 2 katı; güçlük aynı. |
| Meyveli İşlem | [fruit-3-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fruit-3-1) ve [fruit-1-3](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#fruit-1-3) | Zor ve Kolay'da zincirleme, tek adımlı çözüm. |
| Şekil Benzetmesi | [analogy-3-4](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#analogy-3-4), [analogy-1-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#analogy-1-1) | Zor'da tek kural (yalnız döndürme); Kolay'da iki değişiklik. |
| Küp Sayma | [cubes-2-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#cubes-2-1), [cubes-1-3](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#cubes-1-3) | Orta ve Kolay'da 3x3 tabanlı, 10 küpe kadar yapı. |
| Parça Birleştirme | [parts-1-1](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#parts-1-1), [parts-1-11](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#parts-1-11), [parts-1-12](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#parts-1-12), [parts-1-16](https://isinanyavuz-cmd.github.io/bilsem/denetim.html#parts-1-16) | Dördü aynı bulmaca; yalnız renkler ve duruş farklı. |

## Ölçüm yöntemi ve sınırlar

Her tür, her kademede 2000-3000 farklı tohumla çalıştırıldı ve 30 üretecin kodu satır satır okundu. Ölçülenler:

- Her sorunun yapı sınıfı (kural tipi, ızgara boyu, adım sayısı, öğe sayısı) ve bu sınıfların kademelere dağılımı.
- Kademeler arası birebir aynı soru oranı (oyunun kendi soru kimliğiyle) ve renk dışında aynı soru oranı.
- Kademe içi tekrar: art arda 20 ve 100 soruda kaç tanesinin öncekilerden biriyle aynı olduğu.
- Denetim panelinin gösterdiği 30 x 3 x 20 sorunun hangi sınıfa düştüğü.

Sınırlar:

- "Şu tip daha kolay" yargıları kural sayısına ve adım sayısına dayanıyor; gerçek çocukla ölçülmedi. Tabloda "olabilir" denen yerler yorumdur.
- Örtüşme yüzdeleri örnek büyüklüğüne göre birkaç puan oynar.
- Panele yazılmış denetim notları okunamadı; buluttaki kayıtlar yönetici girişi istiyor.

Düzeltme sırası için öneri: önce kapalı duran 4. kademe tiplerini Zor'a taşımak ve sekiz ciddi türü düzeltmek, sonra tekrar engelini rengi yok sayacak biçimde sıkılaştırmak. Düzeltmeden sonra panel kimlikleri başka sorular göstereceği için mevcut denetim kararlarının bir kısmı geçersiz kalır.
