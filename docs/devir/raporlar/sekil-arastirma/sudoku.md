# Mini Sudoku (sudoku): şekil araştırması

Tarih: 2026-12-06 · Repo: main `3535471` · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün ne kullanılıyor (`js/gen-sinif3b.js`, `B.GEN.sudoku`)

- Tek sembol ailesi: **renkli kil daire** (`S.figAt({shape:'circle', color})`). Semboller yalnız **renkle** ayrışıyor; şıklar da aynı renkli daireler.
- Renkler `S.COLOR_IDS` içinden rastgele 3 ya da 4 tane: kırmızı, mavi, sarı, yeşil, mor, turuncu.
- Kademeler yalnız ızgarayı değiştiriyor:
  - Kolay: 3×3, satır/sütun kuralı, en çok 4 boş.
  - Orta: 4×4, satır/sütun kuralı, en çok 6 boş.
  - Zor: 4×4 + 2×2 kutu kuralı (kutu kuralı gerçekten gereken kare sorulur), en çok 8 boş.
- Soru her zaman tek bir "?" karesi; cevap 3-4 renkten biri.
- Ana sayfa ikonu (`js/app.js:136`) kırmızı/mavi daireler.

**Önemli zayıf nokta: renk körlüğü.** Paleti döteranopi/protanopi benzetimiyle (Viénot matrisi) ölçtüm. Döteranopide **mavi-mor** neredeyse aynı (uzaklık 10/441), **kırmızı-yeşil** yakın (29), sarı-turuncu (53) de zayıf. Sudoku bugün tek ipucu olarak rengi kullandığı için bu çiftler aynı soruya düştüğünde soru renk körü bir çocuk için çözülemez olabilir. Erkek çocuklarda kırmızı-yeşil renk körlüğü yaygın olduğundan çocukta bilinmese bile ilk düzeltilmesi gereken bu.

## 2. Araştırmada görülenler (kısa)

- **Resmî BİLSEM içeriği gizli.** MentalUP'ın 1-4. sınıf BİLSEM hazırlık kitabında sudoku/Latin kare sorusu yok; sudoku yalnız 9-10 yaş için önerilen oyunlar arasında adıyla geçiyor. En yakın tür, satır ve sütun boyunca kuralla yerleşen **şekil matrisleri** (yıldız, kare, üçgen, daire; sarı, mavi, pembe; içinde artı/eksi/daire işareti). Yani Mini Sudoku sınavda birebir çıkmasa da "matris" düşünmesini besleyen destek türü olarak doğru yerde.
- **Raven matrislerinde** Carpenter ve ark. (1990) kural sınıflamasındaki "3 değerin dağılımı" (Dis3) kuralı tam olarak Latin kare mantığı: nesneler satır ve sütunlara permütasyonla dağılıyor (Little, Lewandowsky ve Craig 2014'te aktarılıyor). Bu, sudoku türünü çekirdek matris türüne bağlayan köprü.
- **Türkçe çocuk kaynakları** (TEGV "Şekilli Sudoku", Aileden Okula "Şekillerle Sudoku", ilkokul1 "Şekilli Sudoku Kitapçığı", Twinkl "Şekilli Sudoku"): daire, üçgen, kare, dikdörtgen gibi geometrik şekiller; okul öncesinde 3×3 ile başlayıp 4×4'e geçiliyor; TEGV 9 şekil ve renkli kalemle 9×9 öneriyor.
- **İngilizce çocuk kaynakları:** resimli 4×4 sudokuda temalar çok çeşitli: geometrik şekiller (Math = Love "Shape Sudoku", 4-8 yaş), hayvan yüzleri, böcek ve çiçek, deniz canlıları (In The Playroom), çiftlik hayvanları inek-civciv-köpek-domuz, 2×2 kutulu (Smart Bunnies, 3-6 yaş), emoji ve minik böcekler (Teach Starter, 1-4. sınıf), dinozor ve kek (TES), mevsim simgeleri (Math = Love kış seti). DLTK emoji sudokusunun "normal" düzeyi 1-3. sınıf için.
- **Şekil + renk eşleşmesi:** "Shape Sudoku for Kids" sitesi her şekle sabit bir renk veriyor (daire kırmızı, kare turuncu, üçgen sarı, yıldız yeşil, kalp mavi, baklava mor) ve özellikle "şekiller silüetten de ayrışsın, renk körü çocuk da oynayabilsin" diyor. 6×6 (2×3 kutu) ızgara kullanıyor.
- **İki özellikli Latin kare:** ThinkFun "Shapes and Colors" (5-6. sınıf) 4 şekil × 4 renkli 16 jeton; her satır, sütun ve iki köşegende her şekil ve her renk birer kez. Bu, bu yaş grubu için "Zor"un üstü ama tek kareyi sordurursak (iki ayrı eleme) uygun bir Zor sorusu olur.

## 3. Önerilen yeni şekiller ve düzenler (öncelik sırasıyla)

Çizim: **K** = mevcut `S.*` yardımcılarıyla hazır, **O** = yeni 2-4 parçalı kil path, **Z** = ayrıntılı çizim, Canva raster daha uygun.

| # | Öneri | Kısa tarif | Kademe | Çizim | Not / risk |
|---|---|---|---|---|---|
| 1 | **Renk + şekil eşli semboller** | Her renk sabit bir şekille gelir: kırmızı daire, mavi kare, sarı üçgen, yeşil yıldız, mor kalp, turuncu baklava. Şıklar da aynı. | Hepsi | K | En önemli öneri. `SHAPES`te hepsi hazır, yalnız `shape:'circle'` yerine eşleme tablosu. Renk körlüğü sorununu tek başına çözer. Shape Sudoku for Kids'in yaptığı tam bu. Açıklama metni "kırmızı daire" diye ikisini birden söylemeli. |
| 2 | **Tek renk geometrik şekiller** | Hepsi aynı renk (ör. mor) daire, kare, üçgen, yıldız; yalnız silüet ayırır. | Orta | K | TEGV, Aileden Okula, Math = Love bu dili kullanıyor. Kolay'da renkli eşli (öneri 1), Orta'da tek renk vermek çocuğu silüete bakmaya alıştırır. Kare-baklava ve daire-altıgen aynı soruya girmesin (küçük boyda karışır). |
| 3 | **Uzay simgeleri** | Roket, halkalı gezegen, ay, yıldız (ileride uçan daire, kuyruklu yıldız). | Kolay, Orta | O (ay, yıldız K) | Uygulamanın uzay temasıyla uyumlu; silüetler çok farklı. Ay ve yıldız `SHAPES`te hazır; roket ve gezegen yeni kil path. Meyveli işlem raporundaki uzay setiyle ortak çizilebilir. |
| 4 | **Hayvan yüzleri** | Kedi, ayı, kurbağa, tavşan kafası (daire yüz + kulak). | Kolay, Orta | O | In The Playroom ve Smart Bunnies hayvanlı sudoku kullanıyor; uygulamada hayvan avatarları var, çocuk tanıyor. Panda ile ayı aynı soruda olmasın. |
| 5 | **Yön okları** | Aynı ok dört yöne bakar (yukarı, sağ, aşağı, sol); her satır/sütunda her yön bir kez. | Orta, Zor | K (`arrow` + `rot`) | Kendi önerim (kaynakla doğrulanmadı). Sudokuya uzamsal yön ayrımı ekler, `rotate` türüne köprü. Sağ/sol karışabilir; bu yaş grubu için yalnız 4 dik yön, çapraz yön yok. Renk tek olmalı ki ipucu yalnız yön olsun. |
| 6 | **Nokta sayısı (zar yüzü)** | Karede 1, 2, 3, 4 nokta (zar dizilişinde). | Kolay, Orta | K | Kendi önerim. Bir bakışta sayılır (4'e kadar), okuma gerekmez, renksizdir. Teach Starter ve Twinkl sayılı 4×4'le resimli arasında geçiş olarak kullanıyor; nokta bu geçişin görsel hali. |
| 7 | **Doku/dolgu** | Aynı şekil: içi dolu, içi boş, çizgili, (4×4 için) noktalı. | Zor | K-O | `FILL_NAMES` (dolu/boş/çizgili) hazır; 4. dolgu (noktalı ya da kareli) yeni. Renk körlüğüne dayanıklı. Küçük karede çizgili ile noktalı karışmasın diye 4×4'te kare boyu 66 px yeterli, daha küçük ızgarada kullanma. |
| 8 | **İki özellikli kare (şekil × renk)** | 3×3'te her karede bir şekil ve bir renk; her satır/sütunda her şekil ve her renk birer kez. "?" için hem şekli hem rengi bulmak gerek. | Zor | K | ThinkFun "Shapes and Colors" mantığı (orada 4×4 ve köşegen, 5-6. sınıf). bu yaş grubu için 3×3 ve köşegensiz. Şıklarda çeldirici "şekli doğru rengi yanlış" ve "rengi doğru şekli yanlış" olmalı; `Q.finish`'e 3'ten fazla aday ver. Raven Dis3 kuralına en yakın biçim; matris türüne hazırlar. |
| 9 | **Meyveler** | Elma, muz, üzüm, armut (kil SVG). | Kolay | O | Meyveli işlem raporunda önerilen kil meyve setiyle aynı çizim; iki tür ortak kullanır. Elma-çilek-kiraz aynı soruya girmesin (hepsi kırmızı). |
| 10 | **Boyut** | Aynı şekil büyük, orta, küçük (3×3). | Zor | K | Kendi önerim. `SIZE_NAMES` hazır. Orta boy ile büyük karışabilir; yalnız 3×3'te ve oran farkı net (1 / 0.72 / 0.46) iken. 4×4'e çıkarma. |
| 11 | **Düzensiz bölge (yapboz) 4×4** | 2×2 kutu yerine renkli zeminle ayrılmış L/T biçimli dört bölge. | Zor | K | Kendi önerim; "jigsaw sudoku" çeşidi. Sembol değil düzen önerisi. Bölge zemin rengi sembol renkleriyle karışmasın: bölgeleri renkle değil kalın çizgiyle ayır. |
| 12 | **6×6 (2×3 kutu)** | Altı sembol, altı satır/sütun. | Yalnız ileride | K | Shape Sudoku for Kids'in ızgarası. bu yaş grubunda tek "?" bile tabletin küçük karelerinde zorlayıcı; şu an önermiyorum, çocuk Zor'u rahat geçerse değerlendir. |

## 4. Uygulama notu

- İlk paket (çizim gerektirmez): **1 (renk+şekil eşi)** hemen; ardından **2, 5, 6, 8** yeni "sembol kipi" olarak. Üreteçte `cols` dizisinin yerine `{shape, color, rot, fill, dots}` nesnelerinden oluşan bir sembol kümesi seçilir; çözüm mantığı (`latinCount`, `fill`) değişmez, yalnız çizim (`figAt`) ve açıklama metni (`nameOf`) sembolden okunur.
- Kademe önerisi: Kolay = renk+şekil eşi ya da nokta/uzay/hayvan; Orta = tek renk silüet ya da yön okları; Zor = 2×2 kutulu, dolgu, iki özellikli 3×3.
- Sembol seçerken tek kural: **aynı soruda iki sembol hem renkte hem silüette benzemesin.** Bugünkü palette döteranopide mavi-mor ve kırmızı-yeşil çiftleri tek başına renge bırakılmamalı.
- İkinci paket (yeni çizim): 3 uzay, 4 hayvan, 9 meyve. Meyveli işlem raporundaki kil set ile ortak üretilirse iki tür bir kez çizimle beslenir.
- Açıklama metni sembolün tam adını söylemeli ("mavi kare", "sağa bakan ok", "üç nokta"); bugün yalnız renk adı söyleniyor.
- Sızıntı testi (`tests/sizinti.test.js`) iki özellikli kipte çeldiricilerin yarısı şekil, yarısı renk tutacak biçimde seçilmezse merkezlik tahmini kolaylaşır; dengelemeyi kontrol et.

## 5. Kaynaklar (açıldı ve içeriği doğrulandı)

- MentalUP, BİLSEM'e Hazırlık Kitabı 1-2-3-4. sınıf (PDF): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- TEGV, Şekilli Sudoku: https://tegv.org/2020/05/sekilli-sudoku
- Aileden Okula, Şekillerle Sudoku: https://ailedenokula.com/sekillerle-sudoku
- ilkokul1, Şekilli Sudoku Kitapçığı Seviye 1: https://www.ilkokul1.com/sekilli-sudoku-kitapcigi-seviye-1/
- Twinkl, Şekilli Sudoku: https://www.twinkl.com/resource/sekilli-sudoku-tr-a-1682857704
- Shape Sudoku for Kids (renk+şekil eşi, 6×6): https://sudoku-for-kids-hwndu.kinsta.page/shape-sudoku/
- ThinkFun, Shapes and Colors (iki özellikli Latin kare): https://legacy.thinkfun.com/wp-content/uploads/2010/10/ShapesAndColors.pdf
- Math = Love, Shape Sudoku 4×4: https://mathequalslove.net/?p=84608
- Math = Love, Winter Sudoku 4×4 (resimli tema): https://mathequalslove.net/winter-sudoku-4x4-puzzles-with-pictures
- In The Playroom, Beginner Picture Sudoku: https://intheplayroom.co.uk/beginner-picture-sudoku-for-kids-printable
- Smart Bunnies, Farm Animal Sudoku 4×4: https://smart-bunnies-web.pages.dev/activities/logic/farm-animal-sudoku-4x4
- Teach Starter, Picture-Based Sudoku for Kids: https://teachstarter.com/us/teaching-resource/picture-based-sudoku-for-kids-us
- DLTK, Emoji Sudoku: https://www.dltk-kids.com/crafts/emojis/sudoku.htm
- Little, Lewandowsky ve Craig (2014), Carpenter ve ark. (1990) Dis3 kuralı: https://pmc.ncbi.nlm.nih.gov/articles/PMC3968765
- Renk körlüğü ölçümü: kendi hesabım (Viénot 1999 döteranopi/protanopi matrisi, `S.COLORS` dolgu renkleri).
