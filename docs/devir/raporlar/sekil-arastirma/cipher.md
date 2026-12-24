# Şekil Şifresi (cipher) türü için şekil araştırması

Tarih: 2026-12-06 · Kapsam: yalnız araştırma, koda dokunulmadı. Repo durumu: main 3535471.

## 1. Bugün kullanılan şekiller (js/gen-bilsem.js `B.GEN.cipher`)

- **Soru biçimi:** Örnek satırda her şekil başka bir şekle dönüşür (şekil → şekil eşleme). Çocuk eşlemeyi bulup alttaki satıra uygular. Okuma yok, sayı yok.
- **Şekil havuzu (`SHAPE_POOL`, 8 şekil):** daire, kare, üçgen, yıldız, kalp, artı, altıgen, baklava.
- **Kademeye göre sembol sayısı:** Kolay 3 giriş + 3 çıkış = 6 şekil; Orta 4 + 4 = **8 şekil, yani havuzun tamamı**; Zor 5 şekil, şifre aynı şekiller arasında karışır.
- **Renk:** Her şekle ayrı renk verilir (6 renk). Orta'da 8 şekil olduğu için 2 renk tekrar eder.
- **Çizim:** `S.tile` + `S.figAt` (kil dili, js/shapes.js `SHAPES`).

**Gözlemler (şekil seçimini doğrudan etkiliyor):**
1. **Havuz doymuş:** Orta kademede her soruda aynı 8 şekil çıkıyor, yalnızca sıraları değişiyor. Çeşitlilik için havuzun en az 14-16 şekle çıkması gerekiyor.
2. **Renk şekli ele veriyor:** Şekil ile renk bire bir bağlı olduğu için çocuk şekle hiç bakmadan yalnız renge bakarak çözebiliyor (ör. "kırmızı yerine mavi"). Bu bir hata değil ama türün ölçtüğü şeyi renk eşlemesine indiriyor.
3. **Renk körlüğü:** Kırmızı, yeşil ve turuncu aynı soruda bulunabiliyor. Şekiller farklı olduğu için çözüm kilitlenmez ama renk ipucu bu çocuklar için çalışmaz.
4. js/shapes.js'te **hazır olduğu halde bu türde kullanılmayan** şekiller: beşgen, ok, ay, damla, yarım daire, dilimli daire, bayrak, L şekli. Ayrıca hazır özellikler: `fill` (dolu/boş/çizgili), `size`, `rot`, `inner` (iç şekil), `count`.

## 2. Araştırmanın bulguları (kısa)

- **BİLSEM hazırlık siteleri (Türkçe):** Şifre türü genelde "sembol ↔ anlam eşle, yeni sembolü çöz" diye tarif ediliyor (sihirlibilsem). Örnekler çoğunlukla şekil ↔ sayı (●, ■, ▲; 🔵 🔺 🟦) ve harf ↔ sayı. Şekilden şekle dönüşen şifre örneği hazırlık sitelerinde **bulunamadı**; uygulamadaki biçim bu açıdan özgün. Resmî içerik gizli (MEB).
- **MEB okul öncesi etkinlik havuzu, "Sembollerle Kodlama":** Doğa sembolleri (yaprak, güneş, çiçek, ay, şimşek) geometrik şekillere (çember, üçgen, kare, dikdörtgen, elips) eşleniyor. Bu, uygulamadaki "şekil yerine şekil" biçiminin birebir karşılığı ve en yakın Türkçe kaynak.
- **İngiltere 11+ sözel olmayan akıl yürütme, "şekil kodları":** Kod şeklin bir **özelliğine** bağlanır: dış şekil, iç şekil, dolgu (beyaz/siyah/çizgili/noktalı), kenar çizgisi (düz/kesik/çift), boyut, sayı (nokta/çizgi), yön, iç öğenin konumu. Bilinen tuzak: benzer görünen şekle göre tahmin etmek.
- **WISC Kodlama alt testi:** 8 yaş altında "her şeklin içine ayrı çizgi" kodu, 8 yaş üstünde rakam-sembol eşlemesi. Yani şekil + iç çizgi, bu yaşa uygun köklü bir sembol ailesi.
- **Çocuk şifre etkinlikleri (pigpen):** Izgara parçası (⊔ ⊓ ⊏ ⊐ köşe), X dilimleri (V biçimi), içinde nokta olan eşleri.
- **Bebras (ilkokul):** Yaprak ve çiçek biçimli iki lambayla dizi kodları; ikili ızgara resimleri.
- **Raven, Cattell, NNAT, CogAT, OLSAT:** Ayrı bir şifre alt testi yok; bu türe doğrudan kaynak değiller (yalnız dolgu, iç şekil, yön gibi şekil dili ortak).

## 3. Önerilen yeni şekiller (öncelik sırasıyla, en iyi 11)

Çizim: "Hazır" = js/shapes.js'te var, kil dili otomatik. "Kolay" = birkaç satırlık yeni `SHAPES` yolu. "Orta" = birkaç parçalı yeni çizim.

| # | Şekil / aile | Tarif | Kademe | Çizim | bu yaş grubu uygunluk / karışma riski | Kaynak |
|---|---|---|---|---|---|---|
| 1 | **Hazırda bekleyen şekiller** | Ay, damla, ok (yukarı), yarım daire, dilimli daire, bayrak havuza girer. Havuz 8 → 14. | Kolay+ | Hazır | Hepsi adı bilinen şekiller. Dilimli daire ile daire, yarım daire ile ay aynı soruda karışabilir: Kolay'da aynı soruya koyma. Beşgen **önerilmez**: altıgenle küçük boyda karışıyor. | shapes.js; MEB etkinliği (ay) |
| 2 | **Hava ve doğa seti** | Güneş (daire + ışın), bulut, şimşek, yaprak, çiçek (5 yaprak), damla, ay, yıldız. Temalı set: "hava durumu şifresi". | Kolay-Orta | Kolay-Orta (şimşek ve yaprak tek yol; güneş, çiçek, bulut 2-3 parça) | Çok uygun, çocuğu çeker, adları bilinir. Güneş ile çiçek uzaktan benzer: ışınları ince üçgen, yaprakları yuvarlak çiz. | MEB Okul Öncesi Etkinlik Havuzu "Sembollerle Kodlama" (yaprak, güneş, çiçek, ay, şimşek) |
| 3 | **Tek renkli şifre** (yeni şekil değil, kural) | Orta ve Zor'da bütün semboller aynı renkte ya da renk şekilden bağımsız. | Orta-Zor | Hazır | Çocuğu gerçekten şekle baktırır; renk körlüğü sorununu da kaldırır. Bunun için havuzda #1-#2 ile en az 14 şekil gerekir. | 11+ tuzak listesi (benzerlikle eşleme), gözlem 2 |
| 4 | **Dolgu ailesi** (dolu / boş / çizgili) | Aynı şekil üç dolguyla üç ayrı sembol: ör. dolu kalp yerine çizgili kalp yazılır. | Orta-Zor | Hazır (`fill`) | Renk körlüğüne dayanıklı. Çizgili ile dolu, küçük kutuda (cs=40) karışabilir; çizgiler kalın olmalı. | 11+ şekil kodları (shading), educationquizzes örnek 3 |
| 5 | **İç işaretli şekiller** | Daire/kare içinde nokta, çizgi, artı, çarpı. Dış şekil aynı, iç işaret değişir. | Orta-Zor | Hazır (`inner`) + nokta/çizgi için kolay ek | WISC Kodlama'nın 8 yaş altı biçimi, yaşa uygun. İç işaret küçük kalırsa tablette kaybolur: kalın, koyu, şeklin ~%40'ı. | Wikipedia WISC (Kodlama), 11+ (inner shape), MentalUP s.16 |
| 6 | **Zar yüzleri** (1-4 nokta) | Yuvarlak köşeli kare içinde 1, 2, 3, 4 nokta. Sayma gerektirmeden kalıp olarak tanınır. | Kolay-Orta | Kolay | Çok okunaklı, okuma yok. 5 ve 6 nokta karışır, ekleme. Sayı türleriyle (code) karışmasın diye cevap sayı değil, yine şekil. | 11+ (count of dots), Bebras ikili ızgara fikri |
| 7 | **Yön ailesi** (ok 4 yön) | Aynı ok yukarı/aşağı/sağa/sola: dört ayrı sembol. İleri adım: şifre = "her ok sağa döner". | Zor | Hazır (`rot` + ok) | Sağ/sol karışıklığı bu yaş grubunda sık; yalnız 4 ana yön, çapraz yok. Kolay'da tek ok yönü kullan. | educationquizzes örnek 1-2 (yön kodu) |
| 8 | **Kenar çizgisi** (düz / kesik / çift) | Aynı şekil, farklı kenar. | Zor | Kolay (stroke-dasharray, iç içe ikinci kenar) | Kil dilinde dudak ve parlaklık kesik kenarı zayıflatabilir; önce gözle dene. Sarı kesik "cevap kutusu" ile karışmasın: kesik kenarı sarıda kullanma. | open-exam-prep "border line style" |
| 9 | **Pigpen parçaları** | ⊔ ⊓ ⊏ ⊐, köşe ⌐, V; bir kısmının içinde nokta. | Zor | Kolay (düz yollar) | Soyut; ⊔/⊓ ve ⊏/⊐ ayna çiftleri bilerek zor. Kolay/Orta'da kullanma. | teachbesideme pigpen tablosu |
| 10 | **İç öğenin konumu** | Karenin içinde küçük daire üstte/altta/solda/sağda. | Zor | Kolay | Konum farkı küçük; tablette yeterince büyük çiz. Sol/sağ riski #7 ile aynı. | open-exam-prep "position of inner element" |
| 11 | **Kil nesne simgeleri** | Elma, balık, ev, top, anahtar, kuş gibi tek parça silüetler. | Kolay | Orta-Zor (ya da Canva kil hattıyla raster) | Çocuğu en çok çeken aile; emoji yerine kil SVG. Code türü raporundaki (code.md #5, #8) setle ortak yapılırsa tek maliyet. | MEB etkinliği (doğa/nesne sembolleri), code.md araştırması |

## 4. Uygulama notu (tavsiye)

1. **İlk paket (çizici değişmeden, küçük iş):** #1 havuzu 14'e çıkarır. Aynı soruda karışan çiftleri (daire/dilimli daire, ay/yarım daire, damla/kalp) dışlayan küçük bir "karışan çiftler" listesi ekle.
2. **İkinci paket:** #2 hava-doğa setini `SHAPES`'e çiz (5 yeni yol). Sonra #3: Orta'da renk şekilden bağımsız, Zor'da tek renk. Bu, türü renk eşlemesinden gerçek şekil eşlemesine taşır.
3. **Üçüncü paket (Zor kademe için yeni boyut):** #4 dolgu ve #5 iç işaret. Burada sembol "şekil + özellik" olur; çeldiriciler (Q.finish) yalnız özelliği değişmiş kopyalardan seçilebilir, bu da iyi çeldirici üretir.
4. #7-#10 isteğe bağlı; önce çocuğun Zor doğruluk oranına bak.
5. Her yeni şekil için tests/stil.test.js kuralı geçerli: renk ve kutu yalnız `S.*` yardımcılarından.

## 5. Kaynaklar (açılıp okunanlar)

- Sihirli Bilsem, soru türleri: https://sihirlibilsem.com/rehber/bilsem-sinav-sorulari
- BilsemPlus, şifreleme örneği: https://www.bilsemplus.com/bilsem-sorulari
- Bilsem Teknik, şifreleme: https://bilsemteknik.com/bilsem-sorulari/sifreleme
- BilsemKids, 3. sınıf sorular (şekil şifresi ● ■ ▲): https://bilsemkids.com/sorular/3-sinif
- MentalUP BİLSEM'e Hazırlık Kitabı (s.16 iç işaretli şekil matrisi): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- MEB Okul Öncesi Etkinlik Havuzu, Sembollerle Kodlama: https://ulkemyanimda.github.io/OkulOncesiEtkinlikHavuzu/x/sembollerle_kodlama.pdf
- Education Quizzes 11+, şekil kodları örnek 2 ve 3: https://www.educationquizzes.com/11-plus/exam-illustrations-nvr/looking-at-a-shape-and-making-a-code-2/ , https://www.educationquizzes.com/11-plus/exam-illustrations-nvr/looking-at-a-shape-and-making-a-code-3/
- Open Exam Prep, Kent Test şekil kodları (özellik listesi ve tuzaklar): https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/shape-codes-letter-coding
- Wikipedia, WISC (Kodlama alt testi): https://en.wikipedia.org/wiki/WISC-R
- Teach Beside Me, pigpen şifresi: https://teachbesideme.com/pigpen-cipher-chart-free-printable-secret-code-alphabet-for-kids/
- Bebras Çözüm Kılavuzu 2023 R1 İlkokul (lamba kodları, ızgara resimleri): https://amt.edu.au/wp-content/uploads/2024/02/Bebras-Solution-Guide-2023-R1-Primary-1.pdf
