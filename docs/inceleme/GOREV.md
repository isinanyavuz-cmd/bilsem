# Görev: "Enes BİLSEM'e Hazırlanıyor" uygulamasının derin incelemesi ve eleştirisi

> Bu dosya, incelemeyi yapacak yapay zekâ yardımcısı (Codex) için görev talimatıdır.
> Baştan sona oku, sonra işe koyul. Çıktın bu klasöre yazılacak: `docs/inceleme/RAPOR.md`.

Bu depodaki (`isinanyavuz-cmd/bilsem`) uygulamayı her yönüyle incele, eleştir ve her eleştirin için gerekçeli daha iyi bir alternatif öner. Bu bir **araştırma ve rapor** görevidir; uygulamanın kodunu değiştirmeyeceksin.

Raporu okuyacak kişi Sinan: uygulamayı geliştiren veli. Yazılımcı gibi değil, ürün sahibi gibi okur. Rapor Türkçe olsun; teknik terim kullandığında bir cümleyle açıkla. Değerlendirmeyi 3. sınıf (9 yaş) düzeyine göre yap; uygulama 2. sınıfa da hitap ediyor.

## 1. Sınırlar

- Uygulama kodunu değiştirme: `js/`, `css/`, `tests/`, `tools/`, kökteki `*.html`, `sw.js`, `firestore.rules`. `node tools/surum.js` çalıştırma. Bu dosyayı (`docs/inceleme/GOREV.md`) da değiştirme. `npm test` yeşil kalmalı.
- Bütün çıktın tek klasörde dursun: `docs/inceleme/`. Rapor `RAPOR.md`, ölçüm ve benzetim betikleri `betik/`, betik çıktıları `veri/`, ekran görüntüleri `goruntu/`. Uygulama kodunu ölçmek için sarman gerekiyorsa bunu kendi betiğinin içinde yap.
- `main`'e push etme (`main` = canlı site). İşi ayrı bir dalda bırak. Geçici bir bulut ortamında çalışıyorsan rapor ve betikler kaybolmasın diye o dalda commit et; birleştirmeye Sinan karar verir.
- `main`'e giren her dosya GitHub Pages'ta herkese açık olur: rapora çocukla ilgili kişisel bilgi, hesap adı ya da anahtar yazma.
- Canlı siteye, Firebase projesine ve gerçek kullanıcı verisine dokunma. Giriş gerektiren hiçbir şey deneme; aşağıdaki "girişsiz deneme" yolunu kullan. Gerçek çocuk verisi elinde yok; varmış gibi yazma.
- İnternet erişimin varsa dış kaynak araştırması yap. Yoksa bunu raporun başında açıkça söyle ve o bölümleri "kaynakla doğrulanamadı" diye işaretle; kaynak uydurma.

## 2. Uygulama bugün ne durumda (bağlam)

Aşağıdaki özet 2026-12-08 tarihli `main` (commit `41e97fe`, sayfadaki sürüm kodu `197e28d`) içindir. **Bu özeti doğru kabul etme; kodla karşılaştır ve uyuşmayan her yeri raporda ayrıca listele.**

**Belgeler.** Önce `docs/DEVIR.md`'yi oku: kurallar, alınmış kararlar ve bilinen zayıf noktalar orada. Son "dördüncü dalga" commit'inden önce yazıldı, kodun gerisinde kalan yerleri olabilir. `README.md` kısmen eski (28 tür, 4 kademe, veli şifresi diyor). Çelişkide öncelik: kod, sonra DEVIR, sonra README. `git log` ve erişebiliyorsan GitHub'daki PR açıklamaları her kararın ne zaman ve neden alındığını anlatır; `docs/` altındaki klasörler her dalganın önce ve sonra ekran görüntülerini tutar. DEVIR'de adı geçen iki araştırma raporu (şekil araştırması ve oyun mekaniğindeki 10 öneri) depoda yok; içeriklerini varsayma.

**Teknik yapı.** Saf HTML + CSS + JavaScript; derleme adımı, çatı ve paket bağımlılığı yok. GitHub Pages'te `main` dalından yayımlanır. Giriş ve bulut kaydı Firebase Authentication + Firestore; ilerleme cihazda `localStorage` (`bilsem.v3`), girişliyken hesabın kendi belgesinde. `sw.js` internetsiz açılış sağlar. Testler `npm test` (Node'un yerleşik koşucusu, ~255 test, 1-2 dakika). CI her PR'da testleri çalıştırır.

**Sorular.** Hazır soru havuzu yok. Her soru tohumlu rastgele üreteçle üretilir: `B.GEN.<tür>(rng, kademe)`, dosyalar `js/gen-*.js`. Görsellerin tek standardı `js/shapes.js` ve `js/nesne.js` (kil görünümlü SVG nesne seti). Sorularda 4 şık var; Mini Sudoku Kolay'da 3.

**Türler.** 30 tür, 5 alan. Bölüm sırası `B.ORDER`/`B.SEQ` (`js/core.js`):

| Alan | Türler (sırayla) |
|---|---|
| Şekil | pattern, odd, sym, fillgap, matrix, analogy, overlay, stack, parts |
| Yön | mirror, rotate, cubes, view, fold, roll, net |
| Sayı | numseq, code, machine, fruit, equiv |
| Dikkat ve Hafıza | same, count, shadow, diff, memory |
| Mantık Yürütme | path, balance, sudoku, cipher |

19'u "asıl" (çekirdek, `core: true`): pattern, matrix, analogy, fillgap, sym, parts, odd, rotate, mirror, cubes, roll, view, fold, numseq, code, memory, shadow, cipher, equiv. Kalan 11'i destek. Asıl türler denemede (~%90) ve Günün Görevi'nde (iki kat) daha sık gelir. Ayrıca ayrı bir oyun: Sayı Hafızası (`js/span.js`).

**Kademe ve zorluk.** Üç kademe: Kolay, Orta, Zor. Eski 4. kademe (En Zor) kaldırıldı; üreteçlerde 4. kademe dalları hâlâ duruyor, bir kısmı Zor'a taşındı, bir kısmı hiç çıkmıyor. Zorluk dereceleri tahmin; gerçek çocukla ölçülmedi.

**Tur ve ilerleme.** Bir bölüm = bir tür. Tur 5 soru (veli 5/7/10 seçebilir): 1 Kolay + 2 Orta + 2 Zor. Türdeki son 10 cevabın doğruluğu %60 altındaysa 2-2-1, %85 üstündeyse 1-1-3 (`B.mixFor`). 5'te 3 doğru bölümü geçirir ve sıradaki **tek** bölümü açar; 3/4/5 doğru = 1/2/3 yıldız. Bütün alanlar tek sırada, alan alan ilerler (önce Şekil'in 9 bölümü, sonra Yön, Sayı, Dikkat, Mantık); başta yalnız ilk bölüm açık. Geçilen her 3 bölüm bir "keşif bileti" verir; biletle kilitli bir bölüm yıldızsız denenir. Tur içinde aynı soru (`B.qKey`) iki kez çıkmaz, benzer soru (`B.qSim`) aralanır (`B.makeRound`).

**Süre.** Alıştırma ve Günün Görevi süresiz (süre yalnızca kaydedilir, 120 sn'de kesilir). Deneme sınavı: 20/40/60 soru, soru başına 60 sn, son 10 sn geri sayım, süre bitince otomatik geçiş, geri dönüş yok, görsel hafıza resmi her kademede 6 sn. Deneme ilk çalışma gününden 14 gün sonra açılır, sonra 7 günde bir kısa deneme (veli kapatabilir). Günde 20 dakikanın katı aşılınca "mola zamanı" kartı çıkar, engel yoktur. Sayı Hafızası'nda süre basamak sayısına bağlıdır.

**Günün Görevi ve tekrar.** Karışık türlerden 5 soru; az çalışılan ve zorlanılan türler daha ağır çekilir (`Store.dailyPlan`). Yanlış yapılan tür 1, 3 ve 7 gün sonra Günün Görevi'ne "Tekrar" etiketli yeni soru olarak döner (5 soruda en çok 2).

**Geri bildirim.** Anında, açıklamalı. İlk kez görülen türde çözümlü örnek ekranı. İsteğe bağlı ipucu (türün sabit metni; seviye modelinde yarım puan sayılır). Doğruda süreç övgüsü, yanlışta ceza dili yok.

**Ödül.** `js/odul.js`: toplam yıldıza göre 8 unvan (eşikler 0/6/15/30/50/80/120/170), 19 rozet, üst üste doğruda anlık kutlama, haftalık hedef (haftada 4 gün). Ödül cezasız; kazanılan geri alınmaz. Denemede ödül gösterilmez. Avatarlar ve maskot pozları `assets/kil/` altında.

**Takip (veli paneli).** Şifresiz. `js/seviye.js`: her türde son 40 cevabın [kademe, doğru, saniye, ipucu] geçmişinden yetenek tahmini (θ); model `P(doğru) = 0.25 + 0.75·σ(1.2(θ−L)+0.405)`, hız ağırlığı var, sabitlerin hepsi tahmin. `js/analiz.js`: süre-doğruluk grafikleri ve "çocuğun haritası" (tür başına Güçlü / Gelişiyor / Zorlanıyor / Az veri; eşikler ≥5 soru, ≥%80, <%60). Ayrıca yönetici sayfası (`yonetici.html`) ve soru denetim paneli (`denetim.html`).

**Mevcut kalite denetimleri.**

- `tests/sizinti.test.js`: şıkların biçimine bakıp (soruya bakmadan) doğruyu tahmin eden birleşik tahmincinin başarısı %60 altında olmalı (şans %25). Bilinen zayıf nokta: fold ve net ~%50. `Q.finish` çeldiricileri dengeler.
- `tests/tekrar.test.js`: tur içi aynı/benzer soru denetimi.
- `tests/generators.test.js`: komşu kademede birebir aynı soru < %2 ve geçmiş hata düzeltmelerinin testleri.
- `tests/stil.test.js`: üreteçlerde elle renk kodu yasağı.

**Daha önce bulunup düzeltilenler (yeniden keşfetme; düzeltmenin tuttuğunu ölç).** Kademeler arası birebir aynı sorular (view, fillgap, roll, pattern, count, equiv, sudoku, odd); equiv'de gereksiz satır; numseq Zor'da iki doğru şık; analogy'de belirsiz sayı kuralı; stack'te üst üste binen çizgiler; fold yönergesi; count Kolay'da doğru şıkkın konum dağılımı (D ~%15, yapısal denildi); emoji nesnelerin kil SVG'ye çevrilmesi; renk körlüğü için `S.pickColors`/`S.CB_CLASH`; karışan şekil çiftleri için `S.CLASH`.

**Bilinen açıklar (`docs/DEVIR.md` §13).** Zorluk ve seviye sabitleri ölçülmedi; gerçek tablette uzun kullanım testi yok; ad değiştirme gerçek Firebase'de denenmedi; denetim panelinde "kaldır" denen sorular oyundan elenmiyor; tam test takımı yavaş (parts üreteci).

**Sınav hakkında bilinen.** BİLSEM ön değerlendirmesi tablette yapılır (1-3. sınıf). İçerik resmen gizlidir; MEB kılavuzu soru tiplerini yayımlamaz. Soru sayısı ve süre konusunda depodaki iki belge çelişiyor (README "her yıl kılavuzda duyurulur" diyor); kaynağından doğrula. Uygulamadaki tür seçimi ticari hazırlık kaynaklarındaki ortak tiplere dayanır; yani "sınava uygunluk" iddialarının hepsi gayriresmî kaynağa dayanır.

## 3. Nasıl çalıştırırsın

```bash
npm test                      # bütün testler
npm start                     # http://localhost:8080
```

Node içinde soru üretmek:

```js
const B = require('./tests/load.js');
const q = B.generate('matrix', 2, new B.RNG(7));   // { prompt, stem, options, answer, explain, type, level }, türüne göre meta ve sim
B.qKey(q); B.qSim(q);                                // soru kimliği ve benzerlik anahtarı
B.makeRound(B.practiceSpecs('pattern', 5), new B.RNG(1));
```

Günün Görevi ve deneme planı için `B.Store.dailyPlan` ve `B.Exam.examCats`; kullanım örnekleri `tests/` altında.

Tarayıcıda girişsiz deneme (Playwright ya da konsol):

```js
window.dispatchEvent(new CustomEvent('bilsem:auth', { detail: {
  configured: true, user: { uid: 'test', displayName: 'Deneme', email: 'deneme@ornek.com' }, cloud: null } }));
BilsemApp.startPractice('pattern'); BilsemApp.startDaily(); BilsemApp.startExam(0); BilsemApp.state();
```

Görsel galeri (giriş gerekmez): `tools/galeri.html?cat=pattern,matrix&lv=1,2,3&seed=7&n=6&ans=1` (`theme=dark`, `exam=1`, `raw=1` de var). Örnek analiz verisi: `tools/analiz-ornek.js`.

## 4. İncelenecek başlıklar

Her başlıkta önce bugünkü durumu kodu okuyarak ve mümkünse ölçerek ortaya koy, sonra eleştir, sonra daha iyisini öner. Başlık atlamayacaksın; bir başlıkta kayda değer sorun bulamazsan bunu ve neye baktığını yaz. Sorular başlangıç noktasıdır; liste dışında gördüğün her sorunu da yaz.

### 4.1 Soru türleri ve kapsam

- 30 türün her biri için: ne ölçüyor, sınav için gerekçesi ne (kaynaklı), 9 yaş için uygun mu, okuma gerektiriyor mu, yönergesi tek anlamlı mı. Tür adındaki beceriyi mi ölçüyor, yoksa saymaya, algıya ya da şık elemeye mi dayanıyor?
- Asıl/destek ayrımı doğru mu? Hangi tür asıl olmalı, hangisi çıkarılmalı ya da birleştirilmeli? Eksik olan tür var mı? Sayı Hafızası'nın sınavla ilgisi ne?
- Alan dağılımı dengeli mi (Şekil 9, Yön 7, Sayı 5, Dikkat 5, Mantık 4)? Alan adları ve türlerin alanlara dağıtımı tutarlı mı?
- Her üretecin iç tutarlılığı: cevap anahtarı yanlış olabilir mi, iki doğru şık çıkabilir mi, açıklama metni soruyla uyuşuyor mu? Tür × kademe başına en az 2000 soru üretip otomatik denetle; bulduğun her hatayı tohum numarasıyla ver. Testler hangi türlerde cevabı bağımsız hesaplıyor, hangilerinde yalnız biçime bakıyor?
- Her tür ve kademeden bir örneklemi doğru cevaba bakmadan kendin çöz. Takıldığın, iki cevabı savunulabilir bulduğun ya da açıklaması kuralı öğretmeyip yalnız cevabı söyleyen soruları tür, kademe ve tohumuyla kaydet.
- `B.generate` 80 denemeye kadar üretim hatasını yutuyor: tür ve kademe başına hata oranı ne?

### 4.2 Zorluk ve kademeler

- Her türde Kolay/Orta/Zor gerçekten ayrışıyor mu? Zorluğu ölçülebilir bir vekille (öğe sayısı, kural sayısı, adım sayısı, ızgara boyutu, çeldirici yakınlığı) say ve kademeler arası örtüşmeyi göster.
- Türler arası denge: bir türün Zor'u başka türün Kolay'ından kolay mı? Bölüm sırası (`B.SEQ`) gerçekten kolaydan zora mı? 2. ve 3. sınıf için taban ve tavan uygun mu?
- Zorluğun kaynağı doğru mu (akıl yürütme adımı mı, yoksa görsel kalabalık, küçük ayrıntı ya da hesap yükü mü)?
- Hiç çıkmayan 4. kademe dalları: hangileri ölü kod, hangileri Zor'a taşınmaya değer?
- Gerçek çocuk verisi olmadan zorluğu ayarlamanın en iyi yolu ne? Veri gelince hangi yöntem (ör. madde güçlüğü, basit IRT, Elo) bu ölçekte (tek çocuk, az veri) gerçekçi?

### 4.3 Süre

- Alıştırmanın süresiz, denemenin soru başına 60 sn olması doğru mu? Tür bazında tek süre adil mi (küp sayma ile farklı olan aynı süreyi mi hak ediyor)? Alıştırmadan denemeye zaman baskısına geçiş nasıl kurulmalı?
- Görsel hafızada 6 sn sabit süre, kademeye ve öğe sayısına göre nasıl olmalı? Sayı Hafızası'nın basamak başına süreleri?
- Deneme uzunlukları (20/40/60), 14 gün bekleme ve haftada 1 sınırı, 5 soruluk tur, 20 dk mola kartı: 9 yaş dikkat süresi ve sınav kaygısı literatürüne göre değerlendir.
- Süre verisi nasıl kaydediliyor (120 sn kesme, seviye modelindeki 20/60 sn ve 4 sn eşikleri), sekme arka plana geçince ya da çocuk ekranı bırakınca ölçüm bozuluyor mu?

### 4.4 Kademe ilerlemesi, bölüm kilidi, yıldızlar

- Tek sıralı kilit (30 bölüm, alan alan) motivasyon ve öğrenme açısından doğru mu? Çocuk zorlandığı bir bölümde takılırsa ne olur? Karışık çalışma (interleaving) ile bloklu çalışma literatürüne göre değerlendir.
- 5'te 3 geçme eşiği: farklı gerçek başarı oranlarında (rastgele tahmin, %50, %70, %85) geçme ve 3 yıldız olasılıklarını hesapla; sınırsız yeniden denemeyi de hesaba kat. "Geçti" neyi kanıtlıyor? 1-2-2 dağılımı ve uyarlanır karışım (%60/%85 eşikleri, son 10 cevap) ile birlikte benzetim yap; 5 soruluk turlarla bu sinyal ne kadar gürültülü, bant ne sıklıkta yanlış kayıyor?
- **İlerleme benzetimi:** farklı yetenek düzeyinde sanal çocuklarla (`js/seviye.js` modelini ya da kendi basit modelini kullan) günde 1 Günün Görevi + 1 bölüm turu oynat. 30 bölümün açılması kaç gün sürüyor? Çocuk nerede takılıyor? Son alanlara (Dikkat, Mantık) ne zaman ulaşıyor?
- Yıldız ekonomisi: en çok kaç yıldız kazanılabilir (bölüm yıldızları + günler), unvan eşikleri (…/120/170) buna göre erişilebilir mi ve ne kadar sürede? 19 rozetin her birinin koşulu erişilebilir mi, hangisi çok kolay ya da imkânsıza yakın?
- Bir bölüm geçildikten sonra o türe geri dönmek için sebep var mı? Geçilen bölüm unutulmaya mı bırakılıyor? 30 bölüm bitince çocuğa ne kalıyor?

### 4.5 Ödül mekanizması ve motivasyon

- Unvan, rozet, yıldız, anlık kutlama, haftalık hedef, keşif bileti, avatar/maskot: hangisi içsel motivasyonu destekliyor, hangisi dış ödüle bağımlılık ya da kaygı riski taşıyor? Öz-belirleme kuramı, aşırı gerekçelendirme etkisi, süreç övgüsü (Dweck) ve çocuk uygulamalarında oyunlaştırma araştırmalarına dayandır.
- Ödüller öğrenme davranışını mı (emek, tekrar, zor soruyu deneme) yoksa yalnızca sonucu mu ödüllendiriyor? Hızlı tıklayıp geçmeyi ya da kolay bölümü tekrar oynayıp yıldız toplamayı ödüllendiren bir açık var mı?
- Zaman çizelgesi: günde 15-20 dakika, haftada 4-5 gün çalışan çocuk için her rozet ve unvan kaçıncı gün geliyor? İlk hafta ile altıncı hafta deneyimi: ödül akışı zamanla kuruyor mu, ödülsüz uzun dönem var mı?
- Geri bildirim metinleri ve yanlış sonrası deneyim (`js/app.js` içindeki metinleri oku): 9 yaş diline uygun mu, açıklamalar gerçekten öğretiyor mu?

### 4.6 Takip ve analiz (veli paneli)

- `js/seviye.js` modelini eleştir: varsayımlar, sabitler, az veride davranış, ipucu ve hız ağırlığı, 4 şıklı soruda tahmin payı. Sentetik veriyle modelin bilinen yeteneği ne kadar doğru ve ne kadar çabuk geri bulduğunu ölç. Ön kabul çalışılan kademenin yarım kademe üstünden başlıyor; az veride tahmini yukarı çekiyor mu?
- `js/analiz.js` eşikleri (≥5 soru, %80, %60) istatistiksel olarak anlamlı mı? 5 soruda %80 ne kadar güvenilir bir hükümdür? Yanlış alarm ve gözden kaçırma oranını hesapla.
- Veli gerçekten neyi bilmek ister ve panel bunu veriyor mu: "bu hafta ne çalışmalı", "ilerliyor mu", "hangi türde neden zorlanıyor"? Eksik olan görünüm ne?
- Hangi veri kaydedilmiyor ama kaydedilmeli (ör. seçilen yanlış şık, soru tohumu, alt kural türü, çeldirici türü, ipucu zamanı)? Son 40 cevap sınırı yeterli mi? Sıradaki iş gerçek kullanım verisiyle kademe ayarı olduğuna göre, bunu mümkün kılmak için bugünden ne kaydedilmeli?
- Veli panelinin şifresiz olması ve çocuğun görebilmesi ne gibi sonuç doğurur?

### 4.7 Sorularda çıkan şekiller, çeşitlilik ve tekrar oranı

Burası ölçüme dayanmalı. En azından şunları üret:

- Tür × kademe başına N ≥ 5000 soruda: farklı `qKey` sayısı, farklı `qSim` sayısı (yapı uzayının gerçek büyüklüğü) ve bunların N'ye göre doyma eğrisi. Hangi tür × kademede havuz küçük?
- **Tur içi tekrar:** `B.makeRound` ile 1000 turda aynı ve benzer soru oranı.
- **Turlar arası tekrar:** aynı çocuk aynı bölümü 5, 10, 20 kez oynarsa ve 30 günlük benzetilmiş kullanımda daha önce gördüğü soruyu (aynı `qKey`) ve benzerini (aynı `qSim`) görme olasılığı. Turlar arasında tekrarı engelleyen bir kayıt var mı? Ön bakışta yok görünüyor (`qKey`/`qSim`, `js/app.js` ve `js/store.js` içinde geçmiyor); kodu oku ve doğrula.
- **Şekil ve renk sıklığı:** bütün türlerde hangi şekil, renk, dolgu ve nesne ne sıklıkla çıkıyor? Hiç ya da çok az çıkan, aşırı baskın olan var mı? `js/shapes.js` ve `js/nesne.js` içindeki setin (16 şekil, 6 renk, 5 dolgu, 48 kil nesne, 5 parametrik siluet) ne kadarı gerçekten kullanılıyor? Tür içinde alt kural türleri hangi oranda geliyor?
- Aynı türde art arda gelen soruların görsel olarak birbirine benzerliği (çocuğun "bu aynı soru" hissi). `qSim` bunu yakalıyor mu?
- Şekil seti gayriresmî hazırlık kaynaklarında görülen şekil diliyle (temel geometrik şekiller, küpler, oklar, çizgiler, noktalar) ne kadar örtüşüyor? Kil görünümü soyut şekil algısını kolaylaştırıyor mu, zorlaştırıyor mu?
- Küçük boyutta (telefon, şık kutusu) ayırt edilemeyen şekil çiftleri ve renk körlüğünde karışan durumlar. Galeriyi Playwright ile 390 px ve 820 px genişlikte, açık ve koyu temada görüntüleyip örnekle.

Kaba bir ön ölçümde (tür ve kademe başına 300 üretim, tek tohum, doğrulanmadı) şu sayılar çıktı; düzgün yöntemle yeniden ölç ve hangisinin çocuğun gözünde gerçekten tekrar anlamına geldiğini ayır (küçük sayı her zaman sorun değildir):

| Ölçü | Tür ve kademe | 300 üretimde farklı sayı |
|---|---|---|
| Farklı soru (`qKey`) | `shadow` Kolay | yaklaşık 70 |
| Farklı soru (`qKey`) | `cubes` Kolay | yaklaşık 130 |
| Farklı soru (`qKey`) | `count` Orta | yaklaşık 140 |
| Farklı soru (`qKey`) | `numseq` Orta ve Zor | 190-200 |
| Farklı benzerlik anahtarı (`qSim`) | `net` her kademe | 11 |
| Farklı benzerlik anahtarı (`qSim`) | `count` | 9-17 |
| Farklı benzerlik anahtarı (`qSim`) | `numseq` | 16-39 |
| Farklı benzerlik anahtarı (`qSim`) | `parts` Kolay | 18 |

### 4.8 Cevap ve şık sızıntısı

- `tests/sizinti.test.js` tahmincisini tekrar et, sonra **daha güçlü tahminciler** dene: doğru şıkkın konumu (A/B/C/D dağılımı, tür ve kademe bazında), şıkların ortak özelliklerinin çoğunluğu ("en çok ortak özelliği taşıyan şık"), görsel alan/öğe sayısı uç değeri, soru kökünde görünmeyen öğeyi içeren şıkları eleme, şık anahtarlarında basit bir sınıflandırıcı.
- Her tür × kademe için "soruya hiç bakmadan" ve "soruya yüzeysel bakarak" ulaşılabilen doğruluk oranını tablo yap. %60 sınırı çok mu gevşek?
- Çeldiriciler pedagojik olarak anlamlı mı (tipik hatayı temsil ediyor mu), yoksa bariz yanlış mı? Kaç şık ilk bakışta elenebiliyor?
- Açıklama, ipucu, çözümlü örnek ya da DOM (ör. `data-` nitelikleri, şık sırası, konsol) üzerinden cevabın sızdığı bir yer var mı? Denemede cevap sınav bitmeden görülebiliyor mu?

### 4.9 Görsel tasarım, kullanılabilirlik, erişilebilirlik

- Ana sayfa, bölüm penceresi, soru ekranı, sonuç, deneme, veli paneli: Playwright ile tablet (yatay ve dikey) ve telefon boyutunda, açık ve koyu temada ekran görüntüsü al ve değerlendir.
- 9 yaş için: dokunma hedefi boyutu, yazı boyutu, okuma yükü, ekran başına bilgi miktarı, gezinme derinliği, yanlışlıkla çıkma. Çocuk girişten soruya kadar tek başına ilerleyebiliyor mu?
- WCAG 2.1 AA: renk kontrastı (ölç), yalnızca renge dayanan bilgi, klavye ve ekran okuyucu, hareket azaltma tercihi, ses.
- Soru görsellerinin okunabilirliği: çizgi kalınlığı, küçük ayrıntı, kil gölgelerinin şekil kenarını bulandırması. Deneme modundaki sade görünüm gerçek sınav hissine yakın mı?
- Tutarlılık: aynı kavram her yerde aynı görsel dille mi anlatılıyor?

### 4.10 Pedagoji ve 9 yaş uygunluğu (genel çerçeve)

- Uygulamanın öğrenme tasarımını bütün olarak değerlendir: aralıklı tekrar (1/3/7 gün), çözümlü örnek, anında geri bildirim, uyarlanır zorluk, karışık günlük görev, deneme sınırı. Her biri literatürdeki hâliyle doğru uygulanmış mı?
- Planlı tekrar tür düzeyinde çalışıyor ve her yanlış sayacı baştan başlatıyor; günde en çok 2 tekrar sorusu varken kuyruk birikiyor mu? Günün Görevi'nin ağırlıkları (`Store.dailyPlan`) amacına hizmet ediyor mu? İpucu türün sabit metni; soruya özgü ipucu gerekir mi?
- Önerilen doz (günde 15-20 dk, haftada 4-5 gün) ve sınava kadar olan süre için gerçekçi bir çalışma planı uygulamanın yapısıyla uyuşuyor mu?
- Bu tür akıl yürütme alıştırmalarının sınav başarısına ve genel yeteneğe aktarımı hakkında araştırma ne diyor? (MEB'in "hazırlıkla zekâ artmaz" açıklamasını da ele al.) Uygulamanın dürüstçe vaat edebileceği fayda ne?
- Sınav kaygısı, ebeveyn baskısı ve çocuğun iyi oluşu açısından riskli tasarım kararı var mı?

### 4.11 Sınava uygunluk

- BİLSEM ön değerlendirmesi hakkında güncel resmî bilgiyi (MEB kılavuzu, duyurular) ve gayriresmî hazırlık kaynaklarını yeniden tara. Uygulamanın tür seti, soru biçimi, süre ve arayüzü bunlarla ne kadar örtüşüyor?
- Her iddiayı kaynağıyla ve kaynağın türüyle (resmî / ticari hazırlık sitesi / veli anlatısı) ver. Resmî kaynakta olmayan hiçbir şeyi "sınavda böyle" diye yazma.
- İkinci aşama (bireysel değerlendirme) için uygulamada yapılabilecek bir şey var mı, yoksa kapsam dışı mı kalmalı?

### 4.12 Performans

- İlk açılış ağırlığı (dosya boyutları, `js/vendor/firebase.js`, `assets/kil/*.webp`), önbellek stratejisi (`sw.js`, sürüm damgası), eski sürümde kalma riski.
- Tür × kademe başına soru üretim süresi (ortalama, %95, en kötü). Yavaş üreteçler (parts) düşük güçlü tablette donma yapar mı? Tur başında mı, soru soru mu üretiliyor?
- SVG karmaşıklığı ve DOM boyutu; uzun oturumda bellek. `localStorage` kaydının büyüklüğü ve büyüme hızı.

### 4.13 Test kapsamı ve kod sağlığı

- Testler neyi koruyor, neyi korumuyor? `js/app.js` (arayüz, ~1500 satır) için test var mı? Uçtan uca (tarayıcı) test eksikliği ne kadar risk?
- En değerli 10 eksik testi sırala.
- Tohumlu üretimin kırılganlığı: bir üreteç değişince denetim paneli kimlikleri ve eski kararlar kayıyor; daha sağlam bir kimlik şeması öner.
- Bakım yükü: tek dosyada çok iş, ölü kod (4. kademe dalları, kullanılmayan alanlar: `stars`, `bk`, `acik`, `settings.pin`, `Store.streak`), eski kayıt taşıma kodunun birikmesi, belge ile kod çelişkileri.

### 4.14 Güvenlik, gizlilik, veri

- `firestore.rules`: her kuralı oku; bir hesabın başka hesabın verisini okuyup yazabildiği, yönetici yetkisinin aşılabildiği ya da belge boyutu/alan doğrulamasının eksik olduğu yer var mı? Kullanıcı adı → e-posta eşlemesi hesap ele geçirmeye ya da kullanıcı adı dökümüne yol açar mı?
- İstemci tarafı: `innerHTML` ile kullanıcı girdisi (ad, avatar fotoğrafı, denetim notu) basılan yerler ve XSS; yönetici sayfalarının korunması; herkese açık Firebase yapılandırmasının sonuçları (kota tüketimi, App Check yokluğu).
- Bulut birleştirme (`Store.merge`): iki cihazda aynı anda oynanırsa veri kaybı ya da hileli ilerleme mümkün mü?
- Çocuk verisi: hangi kişisel veri tutuluyor, KVKK ve çocuk verisi açısından dikkat edilmesi gereken ne? Yalnızca gözlem yap; canlı sisteme istek gönderme.

### 4.15 Senin eklediklerin

Yukarıda sorulmamış ama önemli bulduğun her şey. Özellikle: bir yabancı gözüyle ilk 10 dakikada en çok rahatsız eden şey ne?

## 5. Dış araştırma

İnternet erişimin varsa şu konularda kaynak tara ve bulguları ilgili başlığa bağla:

- BİLSEM tanılama süreci (güncel MEB kılavuzu ve duyurular).
- Benzer sözel olmayan yetenek testlerinin (Raven, NNAT, CogAT'in sözel olmayan bölümü ve benzerleri) madde tipleri ve madde zorluğunu belirleyen etkenler (kural sayısı, öğe sayısı, çeldirici yapısı).
- Çocuklarda aralıklı tekrar, karışık çalışma, çözümlü örnek, geri bildirim ve en uygun zorluk bandı.
- Oyunlaştırma ve dış ödülün çocuk motivasyonuna etkisi.
- 8-10 yaş için dijital arayüz tasarımı (dokunma hedefi, okuma yükü, dikkat süresi).
- Bilişsel eğitimin aktarımı ve yetenek testlerinde alıştırma etkisi.
- Az veriyle yetenek kestirimi.
- Firebase güvenlik kuralları için iyi uygulamalar.

Her kaynak için bağlantı, tür (hakemli çalışma / resmî belge / ticari site / blog) ve senin güven derecen. Yalnız gerçekten açıp okuduğun kaynağı göster. Ticari hazırlık sitelerinin iddialarını resmî bilgi gibi sunma.

## 6. Kanıt kuralları

Her bulguyu şu etiketlerden biriyle işaretle ve karıştırma:

- **[KOD]** Kodu okuyarak doğruladın. Dosya ve satır ver (`js/core.js:210`).
- **[ÖLÇÜM]** Çalıştırıp ölçtün. Betiği, örneklem büyüklüğünü, tohumu ve sayıyı ver; betikler `docs/inceleme/betik/` altında dursun ki tekrar edilebilsin.
- **[EKRAN]** Ekran görüntüsünde gördün. Görüntünün yolunu ve boyut/tema bilgisini ver.
- **[KAYNAK]** Dış kaynak. Bağlantı ve kaynak türü.
- **[TAHMİN]** Kanıtın yok, uzman görüşü. Neyin bunu doğrulayacağını yaz.

Gerçek çocuk verisi olmadığından "çocuklar bunu zor buluyor" gibi cümleler en fazla [TAHMİN] ya da [KAYNAK] olabilir. Emin olmadığın yerde emin olmadığını söyle.

## 7. Raporun biçimi

1. **Yönetici özeti** (en çok bir sayfa): en önemli 10 bulgu, her biri bir cümle, ve genel hüküm (uygulamanın en güçlü 3 ve en zayıf 3 yanı).
2. **Bağlamdaki yanlışlar:** bu görev metnindeki, `docs/DEVIR.md`'deki ya da `README.md`'deki, kodla uyuşmayan her bilgi.
3. **Ölçüm sonuçları:** tür × kademe tabloları (havuz büyüklüğü, tur içi ve turlar arası tekrar, sızıntı oranları, cevap konumu dağılımı, üretim süresi, şekil/renk sıklığı), ilerleme benzetimi ve yıldız ekonomisi.
4. **Bulgular**, bölüm 4'teki başlık sırasıyla. Her bulgu şu kalıpta:
   - **Kimlik ve başlık** (ör. `Z-03 Küp Görünümü'nde Orta ile Zor ayrışmıyor`)
   - **Önem:** Kritik / Yüksek / Orta / Düşük (çocuğun öğrenmesine, sınava hazırlığına ya da veri güvenliğine etkisine göre)
   - **Bugünkü durum** ve **kanıt** (etiketiyle)
   - **Neden sorun**
   - **Daha iyisi:** somut öneri (hangi dosya, hangi sabit ya da kural); varsa iki alternatif ve hangisini neden seçtiğin
   - **Gerekçe:** öneriyi destekleyen ölçüm ya da kaynak
   - **Emek tahmini** (saat/gün) ve **risk** (neyi bozabilir, hangi kayıt ya da test etkilenir)
   - **Başarının ölçüsü:** düzeltme yapıldığında hangi sayı nasıl değişmeli (mümkünse eklenecek testin tarifi)
5. **Tür karnesi:** 30 türün her biri için tek satır: sınav gerekçesi, zorluk ayrışması, havuz büyüklüğü, sızıntı, görsel okunabilirlik, hüküm (kalsın / düzeltilsin / asıl olsun / destek olsun / çıkarılsın).
6. **Uygulama sırası:** bütün önerileri etki ve emeğe göre sırala. Üç dalga: hemen (1-2 gün), kısa vade (1-2 hafta), sonra. Birbirine bağımlı işleri belirt. Çocuğun 1-2 haftalık gerçek verisini beklemesi gereken işleri ayır ve o veriyle tam olarak neye bakılacağını yaz.
7. **Bilinçli tercihlere itirazlar:** bölüm 8'deki kararlardan birinin zarar verdiğini düşünüyorsan burada, kanıtıyla ve yerine ne önerdiğinle.
8. **Dokunulmaması gerekenler:** iyi çalıştığı için değiştirilmemesi gereken tasarım kararları ve nedeni.
9. **Açık sorular:** yalnızca Sinan'ın cevaplayabileceği ya da gerçek kullanım verisi gerektiren sorular.
10. **Ekler:** ölçüm betiklerinin listesi, ham tablolar, kaynakça.

Öneriler tarif olsun, kod değil; kısa sözde kod olabilir. Bitince son mesajında kısa bir özet ver: en önemli beş bulgu, en önemli beş öneri, yapılamayanlar.

## 8. Tutum

- Övgü raporu istenmiyor. Açık sözlü ol; ama her eleştirin bir kanıta ve uygulanabilir bir alternatife bağlı olsun. "Daha iyi olabilir" gibi içi boş cümle yazma.
- Yüzeysel uzun liste yerine derinlik: bir başlıkta beş zayıf madde yerine iki sağlam, ölçülmüş madde.
- Şu kararlar Sinan'ın bilinçli tercihi; "geri alınsın" demeyi keşif gibi sunma. Eleştirebilirsin, ama tercih olduğunu bilerek ve gerekçeyi güçlü tutarak:
  - 4. kademe (En Zor) kaldırıldı; üç kademe var.
  - Kademe ve sınıf seçimi yok; her bölüm tek tur, zorluk tura dağıtılır (1-2-2).
  - Bölümler tek sırada, alan alan açılır.
  - Gün serisi yerine haftalık hedef.
  - Veli paneli şifresiz.
  - Görsel dil kil görünümü; sıfırdan vektör yeniden tasarım reddedildi, emoji kullanılmıyor.
  - "Zorluk döndürmeden gelmesin"; "görünmeyen küplerin rengi sorulmaz".
  - Sorular okuma gerektirmemeli, dokunarak cevaplanmalı.
  - Ödül cezasız; kazanılan geri alınmaz.
  - Stroop, N-Back gibi bilişsel egzersiz oyunları eklenmeyecek.
- Uygulamanın tek kullanıcısı bir çocuk ve tek geliştiricisi bir veli. Kurumsal ölçek önerme (mikro servis, A/B altyapısı vb.); bu ölçekte gerçekçi olanı öner.
- Önce bölüm 4.1-4.8'i (soru kalitesi, zorluk, süre, ilerleme, ödül, takip, şekiller, tekrar, sızıntı) derinlemesine bitir; bunlar bu incelemenin asıl nedeni. Sonra kalan başlıklara geç.
- Bu büyük bir iş. Önce bütün türler için ölçüm betiklerini çalışır hâle getir, sonra derine in. Soru sormak için durma; kararsız kaldığın yerleri "Açık sorular" bölümüne yaz ve devam et. Yapamadığın bir şey olursa (tarayıcı yok, internet yok) raporun başında açıkça belirt ve kalanını tamamla.
