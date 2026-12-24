# Şifre Çözme (code) türü için şekil araştırması

Tarih: 2026-12-06 · Kapsam: yalnız araştırma, koda dokunulmadı. Repo durumu: main 3535471.

## 1. Bugün kullanılan şekiller (js/gen-number.js `B.GEN.code`)

- **Kolay (kademe 1):** 4 sembol. Şekil havuzu: daire, kare, üçgen, yıldız, kalp, artı, altıgen (7 şekil). Her sembol ayrı şekil ve ayrı renk (6 renk: kırmızı, mavi, sarı, yeşil, mor, turuncu).
- **Orta/Zor (kademe 2-4):** 5-6 sembol. Daire, kare, üçgen, yıldız, kalp içinden 3 şekil × 3 renk kombinasyonundan seçilir. Aynı şekil farklı renkte tekrar eder: çocuk hem şekle hem renge bakmak zorunda.
- **Soru biçimleri:** şekil dizisini sayıya çevir (decode), sayıyı şekillerle yaz (encode), rakamların toplamı (digitsum), iki basamaklı şifreli sayılarla toplama/çıkarma.
- **Çizim:** `S.figAt` + `SHAPES` (js/shapes.js). Dosyada hazır olduğu halde bu türde **kullanılmayan** şekiller: baklava, beşgen, ok, ay, damla, yarım daire, dilimli daire, bayrak, L şekli. Ayrıca hazır ama kullanılmayan özellikler: `fill` (içi dolu / içi boş / çizgili), `size` (büyük / orta / küçük), `rot` (döndürme), `inner` (şeklin içinde küçük ikinci şekil), `count` (1-4 kopya).

Gözlem: Kademe 2-4'te ayırt edici özellik **yalnızca renk ve şekil**. Kırmızı, yeşil ve turuncu aynı tabloya düşebiliyor; bu, renk körü bir çocuk için (erkeklerde ~%8) iki sembolün ayırt edilemez olması demek.

## 2. Araştırmanın bulguları (kısa)

- **BİLSEM hazırlık siteleri (Türkçe):** Şifre sorularında ortak dil "şekil ↔ sayı tablosu" (daire, üçgen, kare, eşkenar dörtgen, altıgen, yıldız) ve "nesne ↔ sayı" (meyve emojileri). Bazı sitelerde yön kodlaması (ok ↔ yön), harf şifresi (okuma ister, uygulamaya uygun değil), tablosuz şifre (örneklerden kuralı çıkar) ve şekil değiştiren makine var.
- **İngiltere 11+ sözel olmayan akıl yürütme "Codes" soruları:** Harf kodları şeklin bir **özelliğine** bağlanır: şekil türü, boyut, gölgeleme/dolgu deseni, içteki çizgi, kopya sayısı, döndürme yönü, ok ucu sayısı. Kural tablo yerine örneklerden çıkarılır.
- **WISC/WPPSI Kodlama alt testleri:** 8 yaş altı için "içinde farklı çizgi olan şekiller" (Coding A), 8 yaş üstü için rakam-sembol eşlemesi (Coding B); okul öncesi için "Hayvan Kodlama" (hayvan resmi ↔ şekil). Yani şeklin içine konan küçük işaret ve hayvan/nesne resmi, yaşa uygun, köklü sembol aileleri.
- **Bebras (bilgisayarca düşünme yarışması, ilkokul):** Boncuk/kolye dizileri, iki tür ışıkla (yaprak/çiçek lambası) dizi kodları, renk desenleri.
- **Çocuk şifre etkinlikleri:** Şekil anahtarı (A = yıldız, B = daire…), domuz ağılı (pigpen) şifresi: ızgara parçası çizgiler + nokta, koordinat (ızgara) şifresi.
- **Raven, Cattell, NNAT, CogAT, OLSAT:** Ayrı bir şifre/kodlama alt testi yok (matris, şekil sınıflama, şekil analojisi). Bu türe doğrudan kaynak değiller; yalnızca şekil dili ortak (dolgu, döndürme, iç işaret).

## 3. Önerilen yeni şekiller (öncelik sırasıyla, en iyi 11)

Çizim notu: "Hazır" = js/shapes.js'te zaten var, kil dili otomatik. "Kolay çizim" = birkaç satırlık yeni `SHAPES` yolu. "Orta/zor çizim" = yeni nesne çizimi gerekir.

| # | Şekil / aile | Tarif | Kademe | Çizim | bu yaş grubu uygunluk / karışma riski | Kaynak |
|---|---|---|---|---|---|---|
| 1 | **Hazırda bekleyen şekiller** | Baklava, ay, damla, ok, yarım daire, dilimli daire, bayrak havuza eklenir. | Kolay+ | Hazır | Çok uygun, adları bilinir. Beşgen/altıgen ve daire/dilimli daire yan yana karışabilir: aynı tabloya koyma (Kolay'da). | bilsemplus, ilkokuldijital (eşkenar dörtgen/altıgen anahtarları) |
| 2 | **Dolgu deseni** (içi dolu / içi boş / çizgili) | Aynı şekil ve renk, yalnız dolgu farklı. Renk yerine ikinci ayırt edici özellik. | Orta | Hazır (`fill`) | Renk körlüğüne dayanıklı; renk ipucunun yerine/yanına konmalı. Çizgili ile dolu küçük boyutta karışabilir, sembol ≥54 px kalmalı. | educationquizzes 11+ "shading or fill pattern" |
| 3 | **İç işaretli şekiller** (WISC Coding A tarzı) | Daire/kare/yıldız içinde küçük nokta, çizgi, artı, çarpı ya da küçük şekil. | Orta-Zor | Hazır (`inner`), çizgi/nokta için kolay ek | Yaşa uygun (Coding A 8 yaş altı için). İç işaret küçükse tablette görünmez: iç işaret kalın ve kontrastlı olmalı. | Wikipedia WISC (Coding), MentalUP BİLSEM kitabı s.16-17 (içinde eksi/artı/daire olan şekiller) |
| 4 | **Yön (döndürülmüş aynı şekil)** | Ok, bayrak, L şekli ya da üçgen 4 yöne döner; her yön ayrı rakam. | Zor | Hazır (`rot`) | Sağ/sol karışıklığı bu yaş grubunda hâlâ sık. Yalnız 4 ana yön (yukarı/aşağı/sağ/sol), çapraz yok. Aynı tabloda ayna eşi (bayrak sağa/sola) Zor'a. | educationquizzes 11+ (yön ve ok ucu sayısı kodu), bilsemkids "Yön Kodlaması" |
| 5 | **Kil meyve/nesne simgeleri** | Elma, armut, muz, çilek, balık, yaprak, ev, top gibi tek parça simgeler. | Kolay | Orta çizim (her biri ~3-4 yol) | Çok uygun, okuma yok. Emoji yerine kil SVG: hem görsel standart (emoji kaldırma işi) hem bu tür kazanır. Elma/kiraz, armut/limon benzer: renk+silüet farklı olsun. | bilsemkids "Görsel Şifre", bilsemplus emoji anahtar, Xello Secret Code Game |
| 6 | **Boyut** (büyük / küçük) | Aynı şekil, iki boy. Şekil+boy ya da renk+boy kombinasyonu. | Orta | Hazır (`size`) | Uygun. Orta boy ile büyük karışır: yalnız büyük/küçük (1 ve 0.46) kullan. | educationquizzes 11+ (size), shapes.js SIZE_NAMES |
| 7 | **Kopya sayısı** (1-3 küçük şekil) | Bir kutuda 1, 2 ya da 3 aynı şekil; sayı da kodun parçası. | Orta-Zor | Hazır (`count`) | **Sızıntı riski:** kopya sayısı rakama eşit olmamalı (2 yıldız ≠ 2). Eşitse soru bedavaya döner; eşit değilse Stroop benzeri çatışma Zor'a uygun. | educationquizzes 11+ "number" |
| 8 | **Hayvan simgeleri** (basit kil silüet) | Balık, kuş, kedi yüzü, kaplumbağa, tavşan kafası. | Kolay | Zor çizim | Çocuğu en çok çeken aile; WPPSI "Hayvan Kodlama"nın karşılığı. Çizim maliyeti yüksek; Canva kil hattıyla raster set de olur. | Wikipedia WPPSI (Animal Coding) |
| 9 | **Ağıl (pigpen) sembolleri** | Izgara parçası çizgiler: ⌐, ⊔, ⊓, ⊏, köşe, V; bir kısmı içinde nokta. | Zor | Kolay çizim (düz yollar) | Soyut, yalnız şekil algısı ister; ⊔/⊓ ve ⊏/⊐ ayna çiftleri bilerek zor. Kolay/Orta'da kullanma. | whatdowedoallday.com pigpen, momjunction (pigpen, ızgara şifresi) |
| 10 | **Boncuk dizisi sembolleri** | Her sembol 2-3 boncuktan kısa dizi (●●▬, ●▬●); Mors/Bebras kolye fikri. | Zor | Kolay çizim | Dikkat ve sıra takibi ister; 3 boncuğu geçme. Uzun dizilerde karışma yüksek. | Bebras 2023 Primary (kolye, ışık kodu), momjunction (Mors) |
| 11 | **İki parçalı sembol** (dış şekil + iç renk) | Dış şekil ve içindeki dolgu rengi bağımsız iki özellik; tablo 2×3. | Zor | Hazır (`inner` + renk) | 3. sınıf üst sınırı. Renk körlüğü için iç renkte kırmızı-yeşil birlikte kullanma. | MentalUP kitabı (şekil + iç işaret matrisi), 11+ iki harfli kodlar |

**Önerilmeyenler:** Harf/kelime şifresi (okuma ve alfabe ister; 2026-12-02 kararıyla uyumsuz), koordinat (A3/B5) şifresi (harf-rakam okuma), yalnız renk kareleri (renk körlüğü), zar yüzü = kendi rakamı (cevabı doğrudan verir).

## 4. Uygulama notu

1. **İlk ucuz adım (yeni çizim yok):** Kolay havuzuna #1'deki hazır şekiller; Orta/Zor'da renk yerine zaman zaman dolgu (#2), boyut (#6) ya da iç işaret (#3) ikinci özellik olsun. Bu hem çeşitliliği artırır hem renk körlüğü sorununu çözer.
2. **Renk körlüğü kuralı:** Aynı tabloda yalnız renkle ayrılan iki sembolde kırmızı-yeşil ve kırmızı-turuncu birlikte olmasın; ya da renk farkına her zaman ikinci bir özellik (dolgu/iç işaret) eşlik etsin.
3. **Yeni çizimler (#5, #8):** gorsel-standart'taki "emoji yerine kil set" işiyle birleştirilmeli; aynı set meyveli işlem, görsel hafıza ve ok yolunda da kullanılır.
4. **Yeni mekanik fikir (şekil değil, not olarak):** "Tablosuz şifre": 2-3 örnek (●▲ = 13, ▲■ = 35) verilip kural çıkarılır. Hazırlık sitelerinde (Sihirli Bilsem "örneklerden şekil ile sayı arasındaki şifreyi çözer") ve 11+ kodlarında var; Zor kademeye uygun.
5. **Çeldirici dengesi:** Yeni özelliklerde (dolgu, yön, iç işaret) yanlış şıklar yalnız o özelliği değiştirerek üretilebilir; `Q.spread`/`Q.finish` mantığı korunur, tests/sizinti.test.js ile kontrol edilir.
6. **Boyut:** Sembol kutusu şu an 54 px (seçenekte 46 px). İç işaret ve çizgili dolgu için en az bu boyut korunmalı; tablette gözle denenmeli.

## 5. Kaynaklar (erişilip doğrulananlar)

- BİLSEM Kids, 2. sınıf kodlama ve şifreleme: https://bilsemkids.com/sorular/2-sinif/kodlama-sifreleme-sorulari
- BİLSEM Plus, soru türleri (sembol eşleme anahtarı): https://www.bilsemplus.com/bilsem-sorulari
- BİLSEM Plus, şifre soruları (20 örnek; sembol-sayı, yön, dönüşüm makinesi): https://www.bilsemplus.com/blog/sifre-sorulari
- BİLSEM Teknik, soru tipleri: https://bilsemteknik.com/bilsem-sorulari
- İlkokul Dijital, 3. sınıf BİLSEM atölyesi (Sembol Şifresi: eşkenar dörtgen/kare/altıgen): https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- Sihirli Bilsem (şifre: örneklerden kural çıkarma): https://sihirlibilsem.com/
- MentalUP BİLSEM'e Hazırlık Kitabı (s.16-17 iç işaretli şekil matrisi): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- Education Quizzes 11+ "Looking at a shape and making a code" 1 ve 2: https://www.educationquizzes.com/11-plus/working-examples/looking-at-a-shape-and-making-a-code-1/ · https://www.educationquizzes.com/11-plus/exam-illustrations-nvr/looking-at-a-shape-and-making-a-code-2/
- Wikipedia, WISC (Coding, Symbol Search): https://en.wikipedia.org/wiki/WISC-R
- Wikipedia, WPPSI (Animal Coding): https://en.wikipedia.org/wiki/WPPSI
- Bebras Solution Guide 2023 R1 Primary: https://amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2023-R1-Primary-1.pdf
- Xello, Secret Code Game (2. sınıf, şekil anahtarı): https://help.xello.world/en-us/content/Resources/PDFs/Extension-K-2/Secret-Code-Game.pdf
- What Do We Do All Day, Pigpen cipher: https://www.whatdowedoallday.com/pigpen-cipher/
- MomJunction, çocuklar için şifreler (pigpen, Mors, ızgara): https://momjunction.com/articles/secret-ciphers-codes-for-kids_00736353

Erişilemeyen (rapora dayanak yapılmadı): Editör Yayınevi 3. sınıf BİLSEM PDF'leri (bu ortamdan indirme engellendi), Mavi Boncuk fliphtml5 kitapçığı (açılmadı).
