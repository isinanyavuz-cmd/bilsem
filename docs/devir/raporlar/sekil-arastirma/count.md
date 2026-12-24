# Şekil Sayma (count): şekil araştırması

Tarih: 2026-12-06 · Kod tabanı: main 3535471 · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün uygulamada ne var

Üreteç `B.GEN.count` (js/gen-attention.js, satır 59-160), alan "dikkat", destek türü (çekirdek değil).

**a) Dağınık şekiller (`scatter`)**: ızgaraya serpilmiş, hafif döndürülmüş kil şekiller; "Resimde kaç tane *mavi yıldız* var?"
- Şekil havuzu `CNT`: daire, kare, üçgen, yıldız, kalp, artı (6 tane). Renk: `S.COLORS` 6 renk.
- Kolay: 5×3 alan, 12-14 şekil, hedef 2-6 · Orta/Zor: 6-7 sütun × 4, 18-26 şekil, hedef 3-7.
- Çeldirici: aynı şekil başka renk, aynı renk başka şekil.

**b) İç içe çizgi şekiller (`nested`)**, yalnız Orta ve Zor'da %50:
- `fan`: tepeden açılan üçgen yelpazesi ("kaç üçgen?"), `fanline`: yelpaze + 1-2 yatay çizgi.
- `grid`: kareli alan ("büyük küçük kaç kare?"), 2×2 ile 3×5 arası.
- `diag`: köşegenli kare (8 üçgen).

**Kodda fark edilen iki ölü dal** (En Zor kaldırılınca `B.LEVELS = [1,2,3]` oldu):
- `bySize` ("küçük/büyük ... say") yalnız `level === 4` iken açılıyor, artık hiç çıkmıyor.
- `diag` yalnız `tier 3` (= level 4) listesinde, artık hiç çıkmıyor.
- Kolay hiç iç içe şekil görmüyor; Kolay = yalnız dağınık şekil.

**Eksikler:** dikdörtgen sayma yok, üst üste binen şekil yok, "resim içinde şekil" yok, gizli/eksik parça sayma yok, yöne göre sayma yok, ikili desen sayma yok. Sorular hep "şekil + renk" ya da "üçgen/kare toplamı".

## 2. Kaynaklarda şekil sayma nasıl soruluyor

- **BİLSEM'deki yeri:** Hazırlık sitesinin derlediği 12 temel tablet tipinde ayrı "şekil sayma" yok, sayma yalnız küp sayma olarak geçiyor ([bilsemteknik 12 tip](https://bilsemteknik.com/bilsem-sorulari)). Projedeki "destek tür" kararı bununla uyumlu. MentalUP'ın 1-4. sınıf hazırlık kitabında da sayma sorusu yok ([MentalUP PDF](https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf)).
- **Türk deneme sınavı (BİLSEM Zeka 2024):** "Şekil Becerisi" başlığında "herhangi bir boyutta toplam kaç kare vardır?" (13), "Parça Bütün" başlığında "**duvarın ortasından kaç tuğla çıkarılmıştır?**" (10) ([deneme v2.2](https://bilsemzeka.com/wp-content/uploads/2023/11/BILSEM-ZEKA-DENEME-SINAVI-2024-v2.2-1.pdf), [v2.3](https://bilsemzeka.com/wp-content/uploads/2023/11/BI%CC%87LSEM-ZEKA-DENEME-SINAVI-2024-v2.3.pdf)).
- **MEB görsel dikkat kitapçığı (Kemer RAM):** "Yanda verilen şekilden kaç tane var?" (30 sn) ve "**verilen şekil dizisinden kaç tane var?**" (ikili/üçlü desen arama, 1 dk) ([MEB kitapçık](https://kemer07.meb.gov.tr/meb_iys_dosyalar/2020_04/29091652_YARATICI_VE_GORSEL_DYKKAT_GELYYTYRME_EGZERSYZY_EBEVEYNLERE_KYTAPCIK.pdf)).
- **TÜBİTAK Meraklı Minik:** kalabalık sahnede "Kaç makas / defter / silgi var?" ([8-9 bulmaca](https://merakliminik.tubitak.gov.tr/system/files/merakliminik_arsiv/8-9-bulmaca.pdf)).
- **Kanguru Matematik 1-2. sınıf (2015):** üst üste çizgilerden oluşan şekilde kaç üçgen; 5 uğur böceğinin toplam benek sayısı; karışık şekillerden "**en az kaç tane çıkarılmalı ki tek tür kalsın**"; karda iz sayarak hayvan sayısı ([Kanguru 2015 gr1-2](https://www.arnos.gr/wp-content/uploads/2018/08/2015gr0102e.pdf)).
- **Kanguru 2018 gr1-2:** "**Lekenin altında kaç daire, kaç kare saklanıyor?**"; resimdeki ellerden kaçı **sağ el**; pizzadan **kaç dilim eksik** ([Kanguru 2018 gr1-2](https://arnos.gr/wp-content/uploads/2018/08/2018gr0102e.pdf)).
- **Kanguru derlemesi:** üçgenlerden yapılmış **kız resminde kaç üçgen**; **iglodan kaç blok eksik**; adadaki kurbağaları say; iki tuğla piramidin farkı ([MentalUP Kanguru listesi](https://www.mentalup.co/blog/kangaroo-math-problems)).
- **NRICH "Torn Shapes" (7-11 yaş):** kareli kâğıttan kopartılmış dikdörtgende baştaki kare sayısını bul ([NRICH 4963](https://nrich.maths.org/4963)).
- **Transum:** üçgeni parça sayısına göre saydırma (1 parçalı, 2 parçalı, ...), kare içinde üçgen, üst üste dikdörtgenler ([How Many Triangles](https://www.transum.org/software/SW/Starter_of_the_day/Students/HowMany.asp), [How Many Rectangles](https://www.transum.org/Software/SW/Starter_of_the_day/starter_november16.ASP)).
- **Brilliant "Triangle Triage":** bölünmüş üçgen (13), beşgen içinde yıldız (35); strateji: önce türleri listele, sonra boyuta göre say ([Brilliant](https://brilliant.org/wiki/triangle-triage/)). Yıldız/beşgen bu yaş grubu için fazla zor.
- **Görsel tarama çalışma kâğıdı:** üst üste binmiş renkli daire/kare/üçgen yığınında kırmızı üçgenleri say ([BART tarama](https://certtest.bart.gov/download/adult-visual-scanning-worksheets/7)).
- **Education.com "Robot Shapes":** şekillerden yapılmış robot resminde şekilleri bul ve say ([robot-shapes](https://www.education.com/worksheet/article/robot-shapes)).
- Raven, NNAT, CogAT'ta şekil sayma alt testi bilmiyorum ve kaynakta görmedim (doğrulanmadı); bu tür Türk hazırlık kaynaklarına ve Kanguru'ya özgü görünüyor.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

"Çizim" sütunu: **Kolay** = bugünkü `S.figAt` / çizgi yollarıyla hemen çizilir · **Orta** = küçük yeni yardımcı gerekir · **Zor** = yeni çizim dili gerekir.

| # | Ad | Kısa tarif | Kademe | Çizim | Kaynak |
|---|----|-----------|--------|-------|--------|
| 1 | **Şekillerden resim** | Daire, üçgen, kare, yarım daireden kurulmuş robot / ev / roket / tren. "Bu robotta kaç üçgen var?" Parçalar farklı boy ve dönüşte. | Kolay (6-9 parça), Orta (10-14, iki şekil sorulur: "kaç daire ve kare?") | Kolay: `S.figAt` + hazır yerleşim şablonları (3-4 resim) | [Kanguru kız resmi](https://www.mentalup.co/blog/kangaroo-math-problems), [Robot Shapes](https://www.education.com/worksheet/article/robot-shapes) |
| 2 | **Dikdörtgen sayma** | 1×3, 1×4 şerit ve 2×2, 2×3 ızgarada "büyük küçük kaç dikdörtgen?" "Kare de dikdörtgen mi?" karışıklığı olmasın diye hücreler yatık dikdörtgen çizilmeli (hiç kare oluşmaz). 1×n şerit: n(n+1)/2 → 1×3=6, 1×4=10; 2×n: 3·n(n+1)/2 → 2×2=9, 2×3=18. | Orta (şerit), Zor (2×2, 2×3) | Kolay: mevcut `grid` yolu | [Transum Rectangles](https://www.transum.org/Software/SW/Starter_of_the_day/starter_november16.ASP), [BİLSEM Zeka "kaç kare"](https://bilsemzeka.com/wp-content/uploads/2023/11/BILSEM-ZEKA-DENEME-SINAVI-2024-v2.2-1.pdf) |
| 3 | **Duvardan kaç tuğla eksik** | Kaydırmalı sıralı tuğla duvar, ortada düzensiz boşluk; "kaç tuğla çıkarılmış?" Yarım tuğlalar kenarda. Aynı aile: iglo, kareli kâğıt koparma. | Kolay (3-5 eksik, tek sıra), Orta (6-9, iki sıra), Zor (10-12, kaydırmalı sıralar) | Kolay: `S.block`/`tile` dikdörtgenleri | [BİLSEM Zeka s.19](https://bilsemzeka.com/wp-content/uploads/2023/11/BILSEM-ZEKA-DENEME-SINAVI-2024-v2.2-1.pdf), [NRICH Torn Shapes](https://nrich.maths.org/4963), [Kanguru iglo](https://www.mentalup.co/blog/kangaroo-math-problems) |
| 4 | **Üst üste binen çerçeve şekiller** | Yalnız kontur (içi boş ya da yarı saydam) 4-8 daire/kare/üçgen birbirinin üstünde. "Kaç daire var?" Çocuk kesişen çizgileri izlemeli. | Orta (4-6 şekil, tek tür sorulur), Zor (7-9, iki tür karışık) | Orta: kil gövde yerine kalın renkli kontur (yeni `S.outline` gibi ince yardımcı) | [BART tarama](https://certtest.bart.gov/download/adult-visual-scanning-worksheets/7), [Kanguru 2015 s.3](https://www.arnos.gr/wp-content/uploads/2018/08/2015gr0102e.pdf) |
| 5 | **Kare + iki köşegen + iki orta çizgi** | "Kaç üçgen?" = 16 (8 küçük + 4 orta + 4 büyük). Ara basamak: kare + bir köşegen + bir orta çizgi. Bugünkü ölü `diag` dalını Zor'a taşımakla birlikte düşünülmeli. | Orta (köşegenli kare = 8, bugün ölü), Zor (16) | Kolay: çizgi yolu | [Transum kare içinde üçgen](https://www.transum.org/software/SW/Starter_of_the_day/Students/HowMany.asp) |
| 6 | **Bölünmüş üçgen (3 kat)** | Kenarları üçe bölünmüş eşkenar üçgen (dokuz küçük): 9 + 3 + 1 = 13 üçgen; 2 kat: 4 + 1 = 5. Yelpazeden farklı, ters üçgenler de var. | Orta (2 kat = 5), Zor (3 kat = 13) | Kolay: çizgi yolu | [Brilliant Triangle Triage](https://brilliant.org/wiki/triangle-triage/) |
| 7 | **Lekenin altında saklananlar** | Düzenli ızgara (ör. daire-kare sırayla dizili) üstünde kil "mürekkep lekesi". Desen sürdüğüne göre "lekenin altında kaç daire var?" Örüntü + sayma. | Orta (3×4, tek sıra kapalı), Zor (4×5, iki türü ayrı say) | Orta: leke yolu (yeni, basit blob) | [Kanguru 2018 s.13](https://arnos.gr/wp-content/uploads/2018/08/2018gr0102e.pdf) |
| 8 | **Yöne göre sayma** | Dağınık oklar ya da bayraklar; "kaç ok **sağa** bakıyor?" Kanguru "sağ el" sorusunun okumasız hâli. Renk yerine yön ayırt edilir. | Kolay (yalnız sağ/sol), Orta (4 yön), Zor (bayrak ayna: sağa/sola dalgalanan) | Kolay: `arrow`/`flag` + `rot`/`mirror` hazır | [Kanguru 2018 s.9](https://arnos.gr/wp-content/uploads/2018/08/2018gr0102e.pdf) |
| 9 | **İkili desen arama** | Uzun şekil dizisinde (2-3 satır) "🔺🔵 yan yana kaç kez geçiyor?" Hedef ikili üstte gösterilir. Ters sıra (🔵🔺) çeldirici. | Orta (ikili, 12 şekil), Zor (üçlü, 18 şekil) | Kolay: `figRow` benzeri satır | [MEB görsel dikkat kitapçığı s.30](https://kemer07.meb.gov.tr/meb_iys_dosyalar/2020_04/29091652_YARATICI_VE_GORSEL_DYKKAT_GELYYTYRME_EGZERSYZY_EBEVEYNLERE_KYTAPCIK.pdf) |
| 10 | **Eksik pasta dilimi** | 6-8 eşit dilimli daire, bazı dilimler yok (kesik çizgili boşluk). "Kaç dilim eksik?" Zor'da iki pasta: "toplam kaç dilim eksik?" | Kolay (6 dilim, 1-3 eksik), Orta (8 dilim, iki pasta) | Kolay: `pac` dilim yolu genelleştirilir | [Kanguru 2018 s.3](https://arnos.gr/wp-content/uploads/2018/08/2018gr0102e.pdf) |
| 11 | **Uğur böceği benekleri** | 3-5 kil uğur böceği, her birinde 1-6 benek; "hepsinde toplam kaç benek?" (sayma + toplama). | Kolay (3 böcek, toplam ≤ 12), Orta (5 böcek, ≤ 21) | Orta: yeni küçük kil nesne (daire gövde + kanat çizgisi + benek) | [Kanguru 2015 s.5](https://www.arnos.gr/wp-content/uploads/2018/08/2015gr0102e.pdf) |
| 12 | **Tek tür kalsın** | Karışık 10-15 şekil; "en az kaç şekli çıkarırsan geriye tek tür şekil kalır?" Cevap = toplam − en kalabalık tür. | Zor | Kolay: bugünkü dağınık şekil çizimi aynen | [Kanguru 2015 s.12](https://www.arnos.gr/wp-content/uploads/2018/08/2015gr0102e.pdf) |

Önerilmeyenler: beşgen içindeki yıldız (35 üçgen, bu yaş grubu için fazla), karda iz sayma (çizimi zor ve belirsiz), Kanguru'nun sözel kurgulu soruları (okuma gerektiriyor).

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- **Renk körlüğü:** Bugünkü dağınık soruda kırmızı-yeşil hedef çifti ayırt edilemeyebilir (`red #f0525f` / `green #37c06b` erkeklerde ~%8 risk). Öneri: hedef rengin yanında kırmızı ve yeşil birlikte kullanılmasın ya da renk ayrımı soruluyorsa şekil de farklı olsun. 8 (yöne göre) ve 9 (desen) renk gerektirmiyor, bu açıdan güvenli.
- **Benzer şekil çiftleri:** daire / yarım daire / dilimli daire; kare / baklava (45° dönmüş kare çocuk için "kare" mi?); kalp / damla döndürülünce. Bir soruda bu çiftlerden ikisini birlikte kullanma, ya da kasıtlı çeldirici olarak yalnız Zor'da kullan.
- **Kural belirsizliği:** "Dikdörtgen" sorusunda kare de sayılır mı tartışması çıkıyor (Transum yorumlarında bile 26/27/28 kavgası var). Öneri 2'de bu yüzden şerit ve "parçalı dikdörtgen" kısıtı.
- **Döndürme:** Dağınık şekillerde ±14° iyi; üçgen ve ok için daha büyük döndürme "yön" sorusuyla karışır, öneri 8'de dönüş yalnız 0/90/180/270 olmalı.
- **Kalabalık:** 26 şekil tablet ekranında küçük kalıyor; üst üste (4) ve desen (9) için en çok 9 şekil / 18 öğe.

## 5. Uygulama notu

- Önce ölü dalları düzelt: `diag` Orta'ya, `bySize` Zor'a (ör. Zor'da %30). Kod değişmeden iki yeni soru kalıbı açılır.
- İlk paket (çizici değişmeden, `S.figAt` + çizgi yolu): 1 şekillerden resim, 2 dikdörtgen şeridi, 3 tuğla duvar, 5 köşegen+orta çizgi, 6 bölünmüş üçgen, 8 yöne göre, 12 tek tür kalsın. Hepsi sayı şıklı (`Q.finishNum`), çeldiriciler doğal: "yalnız küçükleri saydım" (2, 5, 6), "yarım tuğlayı saymadım" (3), "ters ikiliyi de saydım" (9).
- İkinci paket (küçük yeni yardımcı ister): 4 kontur şekiller (`S.outline`), 7 leke, 10 pasta dilimi, 11 uğur böceği. Renk ve çizgi `S.*` yardımcılarından gelmeli (`tests/stil.test.js`).
- Kolay kademeye şu an tek kalıp düşüyor; 1, 3, 8, 10 Kolay'ı çeşitlendirir.
- `q.sim` anahtarına yeni kalıp adı yazılmalı (ör. `wall:7`, `picture:robot:tri`) ki aynı tur içinde tekrar etmesin.
