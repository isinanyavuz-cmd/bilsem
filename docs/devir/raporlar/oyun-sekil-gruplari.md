# Oyun çeşitleri ve şekil grupları (2026-12-12, main bcead11)

## Sinan'ın 22:27 düzeltmelerinden sonraki öneri (en güncel)

| Oyun | Tek şekil grubu | Not |
|---|---|---|
| Farklı Olan | Sade geometri: dikdörtgen, yamuk, sekizgen, çeyrek daire, paralelkenar, dik üçgen, yumurta, kapsül (8) | İç içe konunca kolay okunan dışbükey şekiller; Şekil Benzetmesi'nden alınır. Deniz canlıları çıkar |
| Şekil Benzetmesi | Girintili geometri: kapı, ok ucu, pırıltı, T, Z, H, kesik kare, flama, fıstık, fasulye, virgül, leke, basamaklar (16) | 8 şekli Farklı Olan'a verir |
| Ayna Görüntüsü | Kadranlı nesneler: duvar saati, çalar saat, pusula, hız göstergesi, baskül kadranı, kronometre, barometre, termometre kadranı | Yeni çizim (Canva). Simetrik nesneler ve çiftlik çıkar |
| Mini Sudoku | Daireler, her biri ayrı renk | Satranç taşları çıkar. Daire yalnız burada: Şekil Örüntüsü'nden çıkar (10 şekil kalır) |
| Simetri | Kareli kâğıt | Kare ızgara yalnız burada kalır |
| Şeffaf Kâğıt | Üçgenli kâğıt: her kare çapraz bölünmüş, üçgenler boyanır | Kare ızgaradan ayrılır |
| Parça Birleştirme | Tangram parçaları: büyük/küçük üçgen, kare, paralelkenar | Kare parçalardan ayrılır |
| Döndürme | Taşıtlar | Bayrak ve L çıkar |
| Gölge Bulma | Doğa ve hava (kil) | Karışık 40 resim yerine |
| Diğer 13 şekilli oyun | Önceki tablodaki gibi | Değişmez |

---


## Düzeltilmiş liste: her oyuna TEK şekil grubu (Sinan 22:18)

Kural: her oyun yalnız bir gruptan şekil kullanır; bir şekil yalnız bir grupta olur.

| # | Oyun | Tek şekil grubu | Şu ankinden farkı |
|---|------|------|------|
| 1 | Şekil Örüntüsü | Klasik şekiller | Aynı |
| 2 | Şekil Tablosu | Köşeli şekiller | Aynı |
| 3 | Şekil Benzetmesi | Geometri | Aynı (alt takımlar hepsi geometri) |
| 4 | Desen Tamamlama | Desen motifleri | Aynı, 5 şekil az: yeni motif eklenmeli |
| 5 | Farklı Olan | Deniz canlıları | Aynı |
| 6 | Döndürme | Taşıtlar | Bayrak ve L şekli çıkar |
| 7 | Ayna Görüntüsü | Çiftlik hayvanları | Simetrik nesneler (papatya, mum, çapa, uçak, kelebek...) çıkar |
| 8 | Gölge Bulma | Doğa ve hava (güneş, bulut, şimşek, yaprak, kar, yıldız, ay, ağaç, çam, çiçek, mantar) | 40 karışık kil resim yerine tek tema |
| 9 | Şekil Sayma | Uzay | Aynı |
| 10 | Aynısını Bul | Spor | Aynı |
| 11 | Farkı Bul | Giysiler | Aynı |
| 12 | Görsel Hafıza | Çalgılar | Aynı |
| 13 | Mini Sudoku | Satranç taşları | Aynı |
| 14 | Şekil Şifresi | Gizli işaretler | Aynı |
| 15 | Eşitlik | Hazine | Aynı |
| 16 | Terazi | Kaplar | Aynı |
| 17 | Ok Yolu | Hayvanlar ve yemleri | Aynı (tek tema) |
| 18 | Meyveli İşlem | Meyveler | Aynı |
| 19 | Şifre Çözme | Dedektif | Aynı |
| 20 | Sayı Makinesi | Atölye aletleri | Aynı (alet, tırmık, kap hepsi atölye) |
| 21-31 | Şeffaf Kâğıt, Üst Üste Çizgiler, Simetri, Parça Birleştirme, Küp Sayma, Küpün Yüzünü Bul, Küp Görünümü, Küp Açılımı, Katlama, Sayı Örüntüsü, Sayı Hafızası | Şekil yok | Kare, küp, çizgi ya da sayı çizer; şekil grubuna gerek yok |

Değişmesi gereken 3 oyun: Döndürme, Ayna Görüntüsü, Gölge Bulma.

---

## Önceki ayrıntılı liste

**Toplam: 31 oyun çeşidi** (Bilsem.CATS). 19'u çekirdek, 12'si destek. Şekil grubu (S.GRUP) tanımlı olan **20**, şekil grubu gerektirmeyen **11** (ızgara, küp, sayı).
Şu an her oyun yalnız kendi grubundan şekil çizer ve gruplar birbirinden ayrıktır (tests/grup.test.js). "Önerim" sütunu tür için bence en iyi grup; aynıysa "korunsun".

## A. Şekil grubu olan 20 oyun

| # | Oyun | Alan | Şu an kullanılan grup | Önerilen grup (ayrı) |
|---|------|------|------|------|
| 1 | Şekil Örüntüsü (pattern) | Görsel | Klasik şekiller: daire, kare, üçgen, yıldız, kalp, artı, ay, damla, ok, pac, yarım daire (11) | Korunsun. Bu 11 şekil yalnız burada kalır |
| 2 | Şekil Tablosu (matrix) | Görsel | Köşeli şekiller: beşgen, altıgen, baklava, kalkan, 6 köşeli yıldız, yonca, çatı, kule, yelken (9) | Korunsun. Tabloda satır/sütun kuralı için köşe sayısı farkı zaten iyi |
| 3 | Şekil Benzetmesi (analogy) | Görsel | Geometri 24: temel 7 + düz kenarlı 7 + yuvarlak 6 + basamak 4 | Korunsun. Basamak 4/5/6 küçük boyda benziyor: ya iri çizilsin ya basamak 3-4-5'e inilsin |
| 4 | Desen Tamamlama (fillgap) | Görsel | Desen motifleri: oval, 4 köşeli yıldız, çiçek, simit, mercek (5) | **Kumaş/duvar kâğıdı motifleri** (yeni çizim): damla yaprak, ay-yıldız, kalpli desen, balık pulu, ıspanak; 5'ten 8'e çıkar, tekrar daha zengin olur |
| 5 | Farklı Olan (odd) | Görsel | Deniz canlıları: yengeç, ahtapot, karides, denizatı, balina, denizanası, yunus, köpekbalığı, deniz kaplumbağası, fok, palyaço balığı (11) | Korunsun |
| 6 | Döndürme (rotate) | Uzamsal | Taşıtlar: araba, otobüs, kamyon, tren, bisiklet, helikopter, gemi + bayrak ve L | Korunsun. Yönü belli olduğu için taşıt iyi; yeni çizim: traktör, ambulans, denizaltı (düz kalan vektör sorular azalır) |
| 7 | Ayna Görüntüsü (mirror) | Uzamsal | Simetrik nesneler + çiftlik hayvanları: papatya, tekerlek, pul; mum, çapa, lale, dondurma, lamba, kardan adam, uçak, kelebek; inek, koyun, tavuk, keçi, eşek | **İkiye böl önerisi:** "Simetrik nesneler" (üst iki sıra) ve "Çiftlik" (hayvanlar yüzü yana bakar, soru biçimi de ayrı). Tek grup kuralı için ikisinden biri seçilmeli: önerim Çiftlik hayvanları |
| 8 | Gölge Bulma (shadow) | Dikkat | Kil resimler: 40 (hayvan, meyve, doğa, eşya) + parametrik siluetler (kaktüs, taç, dişli, düğme, evler) | Korunsun. Gölge çizimi vektör ister, o yüzden kil kalır |
| 9 | Şekil Sayma (count) | Dikkat | Uzay: gezegen, uçan daire, kuyruklu yıldız, uzaylı, uydu, robot, teleskop, astronot, göktaşı (9) | Korunsun |
| 10 | Aynısını Bul (same) | Dikkat | Spor: labut, dambıl, kaykay, düdük, koni, pota, sopa (7) | Korunsun; 7 az, +top çeşitleri değil (kare/daire ile karışır), yeni çizim: raket, yüzücü gözlüğü, madalya kordonu |
| 11 | Farkı Bul (diff) | Dikkat | Giysiler: tişört, pantolon, çorap, eldiven, bere, bot, elbise, kravat, askı, kol saati (10) | Korunsun |
| 12 | Görsel Hafıza (memory) | Dikkat | Çalgılar: gitar, davul, trompet, saksafon, arp, marakas, ksilofon, keman, flüt, akordeon, zil, tef (12) | Korunsun |
| 13 | Mini Sudoku (sudoku) | Sözel | Satranç taşları: at, fil, piyon, kale, vezir, şah (renk = taş) | Korunsun (altı taş altı renk, tam) |
| 14 | Şekil Şifresi (cipher) | Sözel | Gizli işaretler: halka, hedef, üç kol, çarpı, dalga, zikzak, kafes, kanca, sarmal, nota, anahtar deliği, ünlem (12) | Korunsun. Sarmal kâğıt/bilimsel stilde kusurlu, kil'de iyi |
| 15 | Eşitlik (equiv) | Sayısal | Hazine: mücevher, kristal, yüzük, kılıç, kabuk, madalya, kupa (7) | Korunsun; +sandık, anahtar, harita (yeni, hazine temalı) ile 10'a çıkar |
| 16 | Terazi (balance) | Sözel | Kaplar: kavanoz, şişe, kova, fıçı, çuval, bavul, tencere, çaydanlık, vazo, bidon (10) | Korunsun |
| 17 | Ok Yolu (path) | Sözel | Hayvan başları + yem: tavşan, fare, kedi, kurbağa, ayı + havuç, peynir, mısır, bal, ekmek | Korunsun |
| 18 | Meyveli İşlem (fruit) | Sayısal | Meyveler: elma, muz, üzüm, çilek, portakal, karpuz, kiraz, armut (8) | Korunsun |
| 19 | Şifre Çözme (code) | Sayısal | Dedektif: kilit, büyüteç, ampul, pati, göz, gözlük, bıyık, kalem, mıknatıs, kemik, kum saati, kamera (12) | Korunsun |
| 20 | Sayı Makinesi (machine) | Sayısal | Atölye: çekiç, tornavida, testere, vida, fiş, fırça, somun anahtarı, makas, matkap + tırmık 2-5 + alet çantası, tabela, pil, mezura | Korunsun. Tırmıklar hiçbir stilde çizilemedi (diş sayısı tutmuyor), düz kalır |

## B. Şekil grubu gerektirmeyen 11 oyun (şimdilik grup yok; yalnız bilgi)

| # | Oyun | Ne çizer | Grup önerim |
|---|------|------|------|
| 21 | Şeffaf Kâğıt (overlay) | Kareli kâğıt, yarım kareler | Grup yok; kareli kâğıt kalsın |
| 22 | Üst Üste Çizgiler (stack) | Renkli çizgiler | Grup yok; çizgi/ip/şerit görünümü |
| 23 | Simetri (sym) | Kare ızgara, A-D harfli şıklar | Grup yok; renkli piksel ızgara |
| 24 | Parça Birleştirme (parts) | Kare parçalar, tangram | Grup yok; renkli parça kareleri |
| 25 | Küp Sayma (cubes) | Küp kuleleri | Grup yok |
| 26 | Küpün Yüzünü Bul (roll) | Yüz renkleri/işaretleri | Grup yok; yüzlerde işaret S.MARKS (nokta, çizgi) |
| 27 | Küp Görünümü (view) | Küp ızgarası | Grup yok |
| 28 | Küp Açılımı (net) | Kare açılımlar | Grup yok |
| 29 | Katlama (fold) | Kâğıt, delikler | Grup yok; delik biçimleri (daire, kare, üçgen) sade kalsın |
| 30 | Sayı Örüntüsü (numseq) | Sayılar | Grup yok |
| 31 | Sayı Hafızası (span) | Rakamlar | Grup yok |

## Bu listeden çıkan sonuçlar
- Grupları gerçekten **ayrı** tutan bir şey kodda var; gruplar çakışmıyor. Önerilerimin çoğu "korunsun" çünkü tek grup kuralı zaten uygulanmış durumda. Gerçek açıklar:
  1. **Mirror iki gruptan oluşuyor** (simetrik nesneler + çiftlik); kural "bir oyun, bir grup" ise biri seçilmeli.
  2. **Düz (stilsiz) kalan gruplar:** Örüntü, Tablo, Desen Tamamlama, Benzetme tamamen vektör; stil/kil dokusu yalnız kaplama ile gelir. Stil resmi istenirse bu dört için yeni çizim gerekir.
  3. **Az şekilli gruplar:** Desen Tamamlama 5, Aynısını Bul 7, Eşitlik 7. Önce bunlara yeni çizim eklemek tekrarı en çok azaltır.
- Kod değişmedi; yalnız okundu (js/core.js CATS, js/sekil-ek.js S.GRUP ve S.SET).
