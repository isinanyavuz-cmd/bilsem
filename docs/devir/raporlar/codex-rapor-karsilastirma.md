# Codex geliştirme raporu ile dün akşamki değişikliklerin karşılaştırması

10 Aralık 2026 · main `32e6fd5` (PR 80, sürüm kodu `691d5dd`) üzerinde doğrulandı. Kod değiştirilmedi.

## Kısa sonuç

1. Dün akşam yapılanlar (PR 79 ve PR 80) Codex'in en önemli önerisini, yani "günün tek işi ve sakin bitiş"i zaten karşılıyor. Codex raporu PR 75 sürümünü incelediği için bunları görmedi; raporun 1 numaralı işi artık yapılmış durumda.
2. Asıl ayrışma Usta'da. Codex "iki pilotu sürdür, eski 4. kademeyi topluca açma" diyor; dün akşam on türde daha Usta açıldı. Kodda ölçtüm: bu on türün dördünde Usta sorusu Zor'dan daha çok düşünme adımı istemiyor, birinde daha kolay. Bu, "zorluk düşünme adımından gelsin" ilkemizle de çelişiyor. İlk düzeltilecek yer burası.
3. Deneme düzeninde üç kaynak üç ayrı şey söylüyor (Codex, ilerleme programımız, dün akşamki kod). Dün akşamki kural ikisinden de yoğun; seyreltmeyi öneriyorum.
4. Codex'in takip önerileri (veli haftalık kartı, doğru yapılana 7 ve 14 gün sonra dönüş) ve Kolay Küp Açılımı şık dengesi henüz yapılmadı.

Not: YAPILANLAR.md içindeki kimlikler (M-01 ile M-07, S-01 ile S-05, Y-01 ile Y-06) Codex raporundaki kimliklerle aynı değil. Evdeki çalışma başka bir araştırma raporuna dayanmış; o rapor depoda ve proje dosyalarında yok, onu göremedim. Aşağıdaki karşılaştırma Codex raporunun kendi kimlikleriyle (M-01 ile M-03, G-01, G-02, T-01, T-02, Y-01, Y-02).

## Dün akşam neler yapıldı

| PR | İş |
|---|---|
| 79 | Usta cevapları 4. kademe olarak kaydediliyor, seviye modeli 4,9'a uzuyor |
| 79 | Günün Görevi: kesirli kademe; bir yer en uzun süredir görülmeyen türe, "Uzun zaman oldu" etiketi |
| 79 | Şık harfi resmin dışında, üst şeritte |
| 79 | Sınav günü alanı; 21 günden uzaksa haftada bir, son 21 günde 3 günde bir kısa deneme, son 3 gün deneme yok |
| 79 | Deneme gününde kademe seçimi yok; boş cevap türe yanlış olarak yazılıyor; kısa deneme 16 asıl + 4 diğer |
| 79 | Usta dalga 1: on tür daha (Üst Üste Çizgiler, Parça Birleştirme, Farkı Bul, Aynısını Bul, Görsel Hafıza, Mini Sudoku, Şifre Çözme, Ok Yolu, Terazi, Sayı Hafızası) |
| 79 | Bugünün yolu (Isınma, Bugünün işi, Sen seç) ve "Bugünlük tamam" ekranı |
| 80 | Usta'da sayı şeridi (0-9) ve Ok Yolu'nda kareye dokunma |
| 80 | Dört yeni şekil ailesi (çeyrek boyalı, çizgi demeti, nokta düzeni, çerçeve türü), Şekil Tablosu ve Şekil Örüntüsü'nde |
| 80 | YAPILANLAR.md (depo kökü) |

Testler 309'dan 336'ya çıktı.

## Karşılaştırma tablosu

| Codex önerisi | Durum | Açıklama |
|---|---|---|
| Y-01 Günün tek işi ilk düğmede, sonunda "Bugünlük tamam" | **Yapıldı** | Bugünün yolu ve Bugünlük tamam. Fark: Codex deneme gününde yalnız deneme istiyor, kod önce ısınma sonra deneme yaptırıyor (25 soru). |
| M-03 Sakin kapanış, hız rozeti yok, sürekli sayaç yok | **Büyük ölçüde yapıldı** | Kapanış var, mola önerisi 20 dakikada duruyor. Eksik: 20 dakika aşılınca varsayılan düğmenin "Bugünlük tamam" olması; şu an üç durak da bitmeden kapanış gelmiyor. |
| Y-02 Sınav gününe göre plan | **Kısmen, farklı kuralla** | Sınav günü alanı var. Sıklık Codex'ten yoğun (aşağıda). "Açıklamalı Eşitlik beşlisi" yok. |
| M-02 Doğru yapılana 7 ve 14 gün sonra dönüş, yanlışta tek adım | **Kısmen** | "En uzun süredir görülmeyen tür" yeri var; ama ölçü son görülme, son yardımsız doğru değil, 14 güne uzama yok. Yanlışta tek adımlı destek yapılmadı. |
| G-02 Yeni şekil ailesi cevaplama biçimini de değiştirsin | **Kısmen** | Sayı şeridi ve kareye dokun geldi (5 tür, yalnız Usta). Çeyrek boyalı aile Codex'in "dört bölgeli hücre"sine denk. "Nokta yolu" yapılmadı. |
| T-02 Usta ayrı izlensin, boşlar ayrı, yanlış strateji kaydı | **Kısmen, bir noktada ters** | Usta artık 4. kademe olarak ayrışıyor ama aynı seviye sayısına karışıyor. Boş cevap Codex'in dediğinin tersine yanlış sayılıyor. Olay listesi ve yanlış strateji kodu yok. |
| M-01 Pilotu sürdür, genişletme; sonra karışık Usta | **Çelişiyor** | On tür birden açıldı (aşağıda). Karışık Usta yapılmadı. |
| T-01 Veli panelinde haftalık tek karar kartı, en az 8 cevap ve 2 gün | **Yapılmadı** | Tür yorumu hâlâ 5 cevapla veriliyor (`js/analiz.js` MIN_TYPE = 5). |
| G-01 Kolay Küp Açılımı şık dengesi | **Yapılmadı** | Üreteç PR 75'ten beri değişmedi (aşağıda). |
| Eski metinler (README, seviye.js yorumu, app.js "MEB kılavuzu" notu) | **Yapılmadı** | Üçüncü raporda da çıkıyor. |
| Sınav öncesi veliye iki satırlık hazırlık notu | **Yapılmadı** | Küçük iş. |

## Kodda doğruladıklarım

Her tür için 2.000 soru ürettim (Codex'in tohumlarıyla).

| Bulgu | Sonuç |
|---|---|
| Mini Sudoku Usta, Zor'dan kolay | **Doğru.** Zor'da hedef kare hiçbir soruda yalnız satır ve sütunla çıkmıyor (0/2.000). Usta'da 1.412/2.000 soruda tek satır ya da sütuna bakmak yetiyor. Boş kare sayısı artmış (8'den 11'e) ama düşünme adımı azalmış. |
| Görsel Hafıza Usta'da yeni adım yok | **Doğru.** 8 nesne yerine 9 nesne, süre aynı 6 sn. Yalnız yük artıyor. |
| Aynısını Bul'da bir dal sessizce kayboluyor | **Doğru.** 4. kademede doğrudan çağrıların %36'sı hata veriyor, yeniden deneme bunu örtüyor; 2.000 Usta sorusunun hepsi 7×7 ızgara, yönü değişen dizi hiç gelmiyor. Usta = daha büyük ızgara taraması. |
| Terazi Usta, Zor ile aynı aile | **Doğru.** Usta'nın tamamı Zor'un %35'inde zaten gelen "zincir ve toplam" ailesi; birebir aynı soru yok ama yeni kural da yok. |
| Küp Açılımı 4. kademe hep "hangi" | **Doğru** (2.000/2.000). Şu an Usta listesinde değil, etkisi yok. |
| Kolay Küp Açılımı soruya bakmadan %61 | **Doğru, hatta daha kötü.** Basit bir kural ("3×4 çerçeveye sığan şık") %97 tutuyor: doğru şıkların hepsi bu çerçevede, çeldiricilerin hiçbiri değil. Orta'da %50, Zor'da %30. Aciliyeti düşük. |
| Y-01'deki ekran sorunu | **Eskidi.** PR 79 çözdü. |
| Zor Meyveli İşlem dağılımı, 309 test | **Eskidi.** PR 78 ve sonrası değiştirdi. |

Doğrulamadıklarım: Küpün Yüzü ve Küp Görünümü'nde Zor ile 4. kademenin aynı olması (ikisi de şu an Usta'da değil), ekran ölçüleri, dış kaynaklar, Codex'in MEB takvimini doğrulayamaması (bizim takvim haber kaynağından).

## Mevcut kararlarla çelişenler

**Usta dalga 1.** İlerleme programımız üç kapı öngörüyordu: önce pilot verisi, sonra 4. kademe dallarının kalite denetimi, sonra tür bazında açma; ilk dalga asıl türlerdendi (Ayna, Desen Tamamlama, Benzetme, Küp Görünümü, Farklı Olan, Döndürme), destek türler sınavdan sonraya bırakılmıştı. Dün akşam kapılar atlandı ve çoğu destek türü olan on tür açıldı. Codex'in tablosu da aynı yönde uyarıyor: Görsel Hafıza "Usta'ya uygun değil", Terazi "yeni dal gerekir", Sudoku ve Aynısını Bul "küçük düzeltmeyle". Ölçüm dördünü de doğruluyor. Ayrıca Usta başarısı artık seviye sayısını 4'ün üstüne taşıdığı için, Zor'dan kolay bir Usta Sudoku'su "Usta" etiketini hak edilmeden verebilir.

Kalan sekiz tür (Şekil Tablosu, Şeffaf Kâğıt, Üst Üste Çizgiler, Parça Birleştirme, Farkı Bul, Şifre Çözme, Ok Yolu, Sayı Hafızası) sorunsuz görünüyor: Zor ile kesişim yok, Şifre Çözme ve Ok Yolu'nda gerçekten yeni işlem var, sayı şeridi şansı düşürüyor.

**Deneme günü.** Üç ayrı kural var:

| Kaynak | Deneme günü | Sınava yakın sıklık |
|---|---|---|
| Önceki kararımız (PR 68, program) | Deneme, Günün Görevi'nin yerine geçer | Son 14 günde haftada bir |
| Codex | Günün tek işi 20 soruluk deneme | Son 14 günde en çok haftada bir, öncesinde 7-10 gün ara |
| Dün akşamki kod | Önce ısınma (5), sonra deneme (20) | Son 21 günde 3 günde bir (6 denemeye kadar) |

Tavsiyem: deneme gününde tek iş deneme olsun (20 soru zaten 15-20 dakikalık bütçeyi dolduruyor) ve son 21 gündeki aralık 3 günden 6 güne çıksın. PR 79 bu ikisini zaten "Sinan'ın geri alabileceği tercih" diye işaretlemişti.

**Boş cevabın yanlış sayılması.** Codex "boşu öğrenme hatasına çevirme" diyor. Kodun gerekçesi de makul (yetişemediği tür haritada iyi görünmesin). Tavsiyem: kalsın; veli kartı yapılırken boş sayısı ayrıca gösterilsin.

**Açık PR 76** (günlük program) artık PR 79'un Bugünün yolu ile aynı işi başka biçimde yapıyor. Kapatılmasını öneririm.

## Önerilen iş sırası

| Sıra | İş | Emek | Neden |
|---|---|---|---|
| 1 | Usta temizliği: Sudoku, Görsel Hafıza, Aynısını Bul ve Terazi'yi Usta listesinden çıkar; Sudoku'da hedefin kutu çıkarımı istemesi ve Aynısını Bul'daki hatalı dal ayrı düzeltilince geri al | 2-4 saat | ilkeyle çelişen ve seviye sayısını şişiren tek yer |
| 2 | Deneme günü: tek iş deneme, son 21 günde 6 günde bir | 1-2 saat | sınav tarihi girilince kural devreye girer |
| 3 | Eski metinler (README, seviye.js yorumu, app.js notu) ve PR 76'yı kapatma | 1 saat | Üç rapordur bekliyor |
| 4 | Veli haftalık kartı; tür yorumu için en az 8 cevap ve 2 ayrı gün | yarım-1 gün | Codex T-01 ve programdaki 6. iş aynı şey |
| 5 | Doğru yapılana 7 ve 14 gün sonra dönüş (mevcut "uzun süredir görülmeyen" yerinin üstüne) | yarım-1 gün | Codex M-02; yalnız yanlışı tekrarlamak az iş üretir |
| 6 | Usta pilot verisine bak, sonra asıl türlerde Usta: önce Simetri (eksen sayma) ve Benzetme (iç-dış) | veriye bağlı | İki kaynağın da "hemen ya da küçük düzeltmeyle" dediği asıl türler |
| 7 | Kolay Küp Açılımı çeldiricileri | 1 gün | Sızıntı büyük ama yalnız Kolay'da |
| 8 | Karışık Usta, olay kaydı ve dışa aktarım, nokta yolu ailesi, öbür türlerde yeni cevap biçimleri | sınavdan sonra ya da sınav geç tarihteyse | Değeri var, aciliyeti yok |
