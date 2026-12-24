# Görsel Hafıza (memory): yeni şekil araştırması

Tarih: 2026-12-06. Yalnız araştırma, kod değişmedi. Repo: main 3535471.

## 1. Bugün ne var

`js/gen-attention.js` içinde `B.GEN.memory`:

- **Nesneler:** 40 emoji (`PICS`): 22 hayvan (köpek, kedi, fare, tavşan, tilki, ayı, panda, kaplan, aslan, inek, domuz, kurbağa, maymun, tavuk, penguen, kaplumbağa, ahtapot, yunus, kelebek, arı, uğur böceği, balık) ve 18 eşya/doğa (top, balon, araba, roket, saat, hediye, anahtar, gökkuşağı, yıldız, ay, elma, muz, çilek, karpuz, bisiklet, gitar, ev, ayçiçeği).
- **Düzen:** kutucuk ızgarası; Kolay 2x2, Orta 3x2, Zor 4x2 (kodda 4. kademe için 3x3 kaldı, En Zor artık kullanılmıyor). Resim 6 sn gösterilir.
- **Soru tipleri (3):** "Soru işaretli kutuda hangisi vardı?" (konum), "Hangisi resimde yoktu?" (yokluk), "Resimlerden biri değişti, yeni gelen hangisi?" (değişim).
- **Zayıf noktalar:** (a) emoji cihaza göre değişir, kil standardına (`js/shapes.js`) uymaz; (b) tek bir nesne ailesi var, renk, sıra, desen ya da yer hafızası hiç sorulmuyor; (c) çeldiriciler her zaman çok farklı nesneler (köpek mi roket mi), yani benzer şekilleri ayırt etme hiç zorlanmıyor.

## 2. Araştırmada ne bulundu (kısa)

- BİLSEM sınav içeriği resmen gizli. Gayriresmî kaynaklarda görsel hafıza şu biçimlerde geçiyor: tek nesneyi birkaç saniye görüp aynı kategoriden nesneler arasında bulmak (MentalUP kitabı: çanta, ördek örnekleri), **sıra hafızası** (bilsemkids: beş şekil gösteriliyor, "yıldızın hemen önündeki şekil hangisi?", şıklar ◆ ■ ● ▲), konum ve sıra belleği, renk+şekil eşleştirme, ilişkisel (çift) bellek (ilkokuldijital BİLSEM atölyesi). Bir yayınevi denemesi resme bakma süresini 10 sn veriyor.
- Psikometri: 3-4. sınıflarda (ort. 8,5 yaş) kullanılan görsel-uzamsal bellek görevleri: dolu kare deseni (Visual Pattern Test), statik labirent yolu, Corsi blok sırası, şematik ev çizimlerini tanıma, çizgi/yarım daire sembol dizisi, nokta konumları (Mammarella ve ark. 2008). WISC-V Picture Span: gördüğü resimleri şıklardan, mümkünse sırasıyla seçme.
- **Kapasite:** görsel çalışma belleği 5-10 yaş arasında yaklaşık ikiye katlanır, 10 yaşta yetişkin düzeyine (3-4 öğe) yaklaşır (Riggs ve ark. 2006). Corsi aralığı 7 yaşta ~4,0, 8 yaşta ~4,9 blok. Yani bu yaş grubunda **ayrıntısı hatırlanacak** öğe sayısı 3-5 civarında tutulmalı; "hangisi vardı" gibi tanıma sorularında 6-9 öğe sorun değil.

## 3. Önerilen yeni şekil/nesne aileleri (öncelik sırasıyla)

Kademe: K = Kolay, O = Orta, Z = Zor. Çizim: kil dilinde (`S.fig`, `S.tile`, `Grid.draw`, `S.rope`, `S.block`) SVG ile ne kadar kolay çizilir.

| # | Ad | Kısa tarif | Kademe | Çizim | Kaynak |
|---|----|-----------|--------|-------|--------|
| 1 | **Renkli kil şekiller (renk+şekil bağlama)** | Izgarada 3-6 renkli şekil (yıldız, kalp, daire, üçgen, ay, damla...). Soru: "Yıldız hangi renkteydi?" ya da "Hangisi aynen vardı?"; çeldiriciler doğru şeklin başka renkte olanı ve aynı renkte başka şekil. | K (3 öğe), O (4-5), Z (6, aynı şekil iki renkte) | Çok kolay: `S.fig({shape,color})`, 16 şekil x 6 renk hazır | ilkokuldijital (eşleştirme belleği: daire, yıldız, altıgen, baklava, üçgen x 5 renk); Riggs 2006 (renk değişimi saptama) |
| 2 | **Dolu kare deseni** | 3x3 / 4x4 tahtada bazı kareler boyalı; sonra 4 tahta gösterilir, "Hangisi aynıydı?" Çeldiriciler tek karesi kaymış desenler. | K (3x3, 3 dolu), O (4x4, 5 dolu), Z (4x4, 7 dolu) | Kolay: `Grid.draw` ve `S.block` mevcut; `Grid` zaten "bir kareyi kaydır" çeldiricisi üretiyor | Mammarella 2008 (Visual Pattern Test, 3 sn gösterim); ilkokuldijital (konum belleği) |
| 3 | **Şekil dizisi (sıra hafızası)** | Bir sırada 4-6 şekil (renkli). Soru: "Yıldızın hemen önünde hangisi vardı?" ya da "3. sırada hangisi vardı?" (sayı sözcüğü yerine sıranın üstünde nokta işareti). | K (4), O (5), Z (6, iki şekil aynı renk) | Kolay: `S.fig` yan yana, `S.qtile` boş yer | bilsemkids 3. sınıf soru 22; WISC-V Picture Span |
| 4 | **Saklı nesne / kapaklı kutular** | Kutuların birkaçında kil nesne (yıldız, top) görünür, sonra kutular kapanır; "Yıldız hangi kutudaydı?" Bugünkü "konum" sorusunun şekilli, daha seyrek hali (boş kutular da var). | K (4 kutu, 1 nesne), O (6 kutu, 2 nesne), Z (9 kutu, 3 nesne, hangisi nerede) | Kolay: `S.tile({back:true})` + `S.fig` | hedefdikkat "Saklambaç" (kutu sayısı artar, süre kısalır) |
| 5 | **Nokta konumları** | Kâğıt tahtada 3-6 renkli nokta (kil boncuk). Şıklar 4 tahta; biri aynı, diğerlerinde bir nokta yer değiştirmiş ya da eksik. | K (3), O (4-5), Z (6) | Kolay: `S.board({paper:true})` + küçük daireler | Mammarella 2008 (Dots reproduction) |
| 6 | **Yol çizgisi (statik labirent)** | 4x4 ızgarada turuncu bir yol (ip). Şıklarda dört yol; aynısını bul. Çeldirici bir dönüşü farklı yollar. | O (3 dönüş), Z (5 dönüş) | Orta: `S.rope` ve `Grid` var, yol üretici yazılmalı (ok yolu türündeki kod yeniden kullanılabilir) | Mammarella 2008 (Static mazes, 3 sn) |
| 7 | **Eşli şekiller (ilişkisel bellek)** | 3-4 çift gösterilir (mor daire ↔ sarı baklava). Soru: "Mor daire neyle eşti?" | O (3 çift), Z (4 çift, renkler tekrar eder) | Kolay: `S.fig` çiftleri arasında kısa çizgi | ilkokuldijital (ilişkisel bellek); Harel 2014 (CPAL, şekil-yer eşleme) |
| 8 | **İçi desenli şekiller** | Şekillerin içi dolu / boş / çizgili ya da içinde küçük işaret (artı, eksi, nokta). "Hangisi aynen vardı?" Çeldirici yalnız dolgusu farklı. | Z | Kolay: `fill: solid/empty/stripe` ve `inner` zaten `S.fig`'de | MentalUP kitabı (içinde artı/eksi/daire olan şekiller, dikkat bölümü) |
| 9 | **Şematik evler** | Kil evler: çatı rengi, pencere sayısı, kapı yeri farklı. 2-4 ev gösterilir, sonra 4 ev arasından görülen seçilir. Çok benzer çeldiriciler, gerçek "ayrıntı hafızası". | O (2 hedef), Z (3 hedef, tek ayrıntı farkı) | Orta: `S.block` dikdörtgen + üçgen çatı; yeni küçük çizici gerekir | Mammarella 2008 (Houses recognition, 2 sn) |
| 10 | **Tek nesne, aynı kategoride ara** | Tek kil nesne 4-6 sn; sonra aynı kategoriden 4 nesne (ördek → kuşlar) ya da aynı nesnenin 4 renk/desen hali (çanta). | K | Emoji ile hemen; kil hali için raster set gerekir | MentalUP BİLSEM hazırlık kitabı (çanta, ördek) |
| 11 | **Yönlü sembol dizisi** | Kısa çizgi ve yarım daireler farklı yönlerde (─ │ ╱ ◠ ◡) 3-5'li dizi. "Hangi dizi gösterildi?" | Z | Kolay: `S.rope`/`arrow` ya da `semi` şekli döndürülerek | Mammarella 2008 (Symbols reproduction) |

**İlk paket tavsiyesi (çizici değişmeden):** 1, 2, 3, 4, 8. Hepsi `S.fig` ve `Grid` ile çizilir, emojiye bağımlılığı azaltır ve okuma gerektirmez. İkinci paket: 5, 7, 11. Yeni çizici isteyenler sonra: 6, 9, 10.

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- **Renk körlüğü:** erkek çocuklarda kırmızı-yeşil ayrımı en sık sorun. Renk soran sorularda (1, 7) kırmızı ile yeşil aynı soruda yan yana çeldirici olmasın; ya şekil de farklı olsun ya da mavi/sarı/turuncu/mor kullanılsın. Açıklamada renk adını yaz.
- **Benzer şekil çiftleri:** daire–dilimli daire (pac), baklava–kare (döndürülmüş), beşgen–altıgen, ay–yarım daire, damla–kalp küçük boyda karışır. Kolay kademede bu çiftleri aynı soruda kullanma; Zor kademede bilerek çeldirici yap.
- **Yük:** ayrıntı (renk/sıra/eş) sorulan sorularda Kolay 3, Orta 4-5, Zor en çok 6 öğe. bu yaş grubu görsel çalışma belleği ~3-4 öğe (Riggs 2006).
- **Sıra sözcükleri:** "3. sırada" okumak yerine dizinin üstünde işaret (sarı kesik kutu) kullan; okuma gerekmesin.
- **Süre:** 6 sn kalabilir; Zor kademede desen sorularında (2, 6) psikometride 3 sn kullanılıyor, ama tablet sınavında yayınevleri 10 sn veriyor. 6 sn makul orta yol.

## 5. Uygulama notu

- Yeni alt tipler `B.GEN.memory` içinde `kind` listesine eklenebilir; `memo.html` (gösterilen resim) ve `stem` (soru) yapısı aynen kullanılır.
- Çeldiricileri 3'ten fazla aday olarak ver ki `Q.finish` sızıntı dengesini yapabilsin (proje kuralı; `tests/sizinti.test.js`).
- Renkleri yalnız `S.*`'tan al (`tests/stil.test.js`).
- Emoji `PICS` listesi tamamen atılmamalı: hayvan/eşya tanıma Kolay kademe için iyi; kil raster sete geçiş ayrı iş (gorsel-standart notu).

## 6. Kaynaklar (açılıp okundu)

- bilsemkids, 3. sınıf BİLSEM soruları (sıra hafızası, renkli daireler): https://bilsemkids.com/sorular/3-sinif
- İlkokul Dijital, 3. sınıf BİLSEM atölyesi, "Bellek" bölümü (konum, sıra, eşleştirme, ilişkisel bellek): https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- MentalUP, BİLSEM'e hazırlık kitabı 1-4. sınıf (görsel hafıza: çanta, ördek): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- Becerikli BİLSEM, 1. sınıf görsel algı denemesi (görsel hafızada 10 sn bakma süresi): https://bzspawf7kutnnr84.public.blob.vercel-storage.com/wp-content/uploads/2023/06/Gorsel-Algi-1.-Sinif-Bilsem-1.pdf
- Hedef Dikkat, "Saklambaç" oyunu: https://hedefdikkat.com/
- Sihirli BİLSEM, soru türleri rehberi (sıra hafızası; içeriğin resmî olmadığı uyarısı): https://sihirlibilsem.com/rehber/bilsem-sinav-sorulari
- Mammarella, Pazzaglia, Cornoldi (2008), *Evidence for different components in children's visuospatial working memory*, BJDP (3-4. sınıf; desen, labirent, ev, sembol, nokta görevleri): https://www.research.unipd.it/retrieve/e14fb267-87b2-3de1-e053-1705fe0ac030/BJDP08.pdf
- Riggs ve ark. (2006), *Changes in the capacity of visual working memory in 5- to 10-year-olds*: https://repository.essex.ac.uk/13192/
- Corsi aralığı 7-8 yaş değerleri: https://pmc.ncbi.nlm.nih.gov/articles/PMC9936130
- Harel ve ark. (2014), *The Development of Associate Learning in School Age Children* (CPAL): https://pmc.ncbi.nlm.nih.gov/articles/PMC4094421
- WISC, Picture Span tarifi: https://en.wikipedia.org/wiki/WISC-R

Not: YouTube'daki "BİLSEM görsel hafıza tablet testi 2023" videosu okunamadı (getirme servisinin sınırı), rapora alınmadı.
