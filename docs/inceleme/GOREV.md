# Görev: "Enes BİLSEM'e Hazırlanıyor" uygulamasının derin incelemesi

> Bu dosya, incelemeyi yapacak yapay zekâ yardımcısı (Codex) için görev talimatıdır.
> Baştan sona oku, sonra işe koyul. Çıktın bu klasöre yazılacak: `docs/inceleme/RAPOR.md`.

## Bağlam ve amaç

Bu depo, 2. ve 3. sınıf öğrencisini BİLSEM genel zihinsel yetenek tablet sınavına hazırlayan bir web uygulaması. Kullanıcısı gerçek bir çocuk ve velisi; ürün kararlarını veli (Sinan) veriyor. Saf HTML, CSS ve JavaScript; derleme adımı yok. Sorular hazır havuzdan gelmez, tohumlu rastgele üreteçlerle kuraldan üretilir: 30 soru türü, 5 alan, 3 kademe. `main` dalı GitHub Pages üzerinden doğrudan canlı sitedir.

Uygulama 60'tan fazla PR ile hızlı büyüdü: soru türleri, dört dalga yeni şekil, kademe ve tur yapısı, bölüm kilidi, oyun mekaniği (planlı tekrar, uyarlanır tur, haftalık hedef, keşif bileti), ödüller, veli paneli, seviye tespiti. Bu kararların çoğu tahmine dayanıyor ve gerçek çocuk verisiyle ayarlanmadı. Şimdi bütüne eleştirel gözle bakmak istiyoruz.

Senden istenen bir inceleme raporu: uygulamanın bugünkü hâlini her yönüyle eleştir ve her zayıf nokta için daha iyisini gerekçesiyle öner. Uygulama kodunu değiştirme. Rapor bir sonraki geliştirme dönemini planlamak için kullanılacak; bu yüzden her eleştirinin kanıtı, her önerinin gerekçesi ve maliyeti yazılı olmalı. Amaç kusur bulmak: iyi çalışan yerleri tek cümleyle "korunsun" diye not et, ağırlığı sorunlara ver.

## Önce oku

- `docs/DEVIR.md`: en güncel belge. Kurallar, alınmış kararlar ve bilinen zayıf noktalar burada. Son "dördüncü dalga" commit'inden önce yazıldı, kodun gerisinde kalan yerleri olabilir.
- `README.md`: kısmen eski (28 tür, 4 kademe, veli şifresi diyor). Çelişkide öncelik: kod, sonra DEVIR, sonra README. Bulduğun çelişkileri rapora yaz.
- `git log` ve erişebiliyorsan GitHub'daki PR açıklamaları: her kararın ne zaman ve neden alındığı commit mesajlarında yazılı. `docs/` altındaki klasörler her dalganın önce ve sonra ekran görüntülerini tutar.
- Kod haritası DEVIR §4'te. Kısaca: `js/core.js` (türler, bölüm sırası, tur kurma, çeldirici dengeleme), `js/gen-*.js` (üreteçler), `js/shapes.js` ve `js/nesne.js` (şekil, renk, dolgu, kil nesne havuzları), `js/store.js` (kayıt, Günün Görevi planı, deneme planı, planlı tekrar, bilet), `js/seviye.js` (seviye modeli), `js/odul.js` (unvan, rozet), `js/analiz.js` (veli grafikleri), `js/span.js` (Sayı Hafızası), `js/app.js` (arayüz ve süreler), `tests/`.

DEVIR'de adı geçen iki araştırma raporu (şekil araştırması ve oyun mekaniğindeki 10 öneri) depoda yok. İçeriklerini varsayma; yalnız DEVIR'de ve kodda izini gördüğün kadarını bil.

## Çalıştırma

Node 22. Testler: `npm test` (1-2 dakika). Node içinde soru üretmek:

```js
const B = require('./tests/load.js');
const q = B.generate('matrix', 2, new B.RNG(7));
```

Dönen nesnede `prompt`, `stem`, `options[].key`, `answer`, `explain` ve türüne göre `meta`, `sim` bulunur. `B.qKey(q)` aynı soruyu, `B.qSim(q)` benzer soruyu tanır. Tur kuranlar: `B.makeRound`, `B.practiceSpecs`, `B.Store.dailyPlan`, `B.Exam.examCats`; kullanım örnekleri `tests/` altında.

Soruları gözle görmek için `npm start`, sonra `http://localhost:8080/tools/galeri.html?cat=pattern,matrix&lv=1,2,3&seed=7&n=1&ans=1` (giriş gerekmez; `theme=dark`, `exam=1`, `raw=1` de var). Uygulamayı girişsiz açmak için DEVIR §2'deki `bilsem:auth` olayını kullan. Firebase'e, canlı veriye ve yönetici sayfalarına erişimin yok; gerek de yok.

## İnceleme iki ayaklı

**1. İçeriden ölçüm.** Kodu okumak yetmez; üreteçleri çalıştır ve say. Her tür ve kademe için binlerce soru üret, turları ve haftaları benzet, sonuçları tabloya dök. Soruların resimlerine de bak: galeriyi başsız tarayıcıyla aç, tablet ve telefon boyutunda ekran görüntüsü al ve 7-8 yaşında bir çocuğun gözüyle değerlendir. Ne sorulduğu anlaşılıyor mu, şıklar ayırt ediliyor mu, doğru cevap tek mi? Her tür ve kademeden bir örneklemi doğru cevaba bakmadan kendin çöz; takıldığın, iki cevabı savunulabilir bulduğun ya da açıklaması kuralı öğretmeyen soruları tür, kademe ve tohumuyla kaydet.

**2. Dışarıdan araştırma.** Şu sorulara kaynaklı cevap ara:

1. BİLSEM 2. ve 3. sınıf sınavının güncel biçimi: MEB kılavuzu aşamalar, tablet uygulaması, süre ve soru sayısı için ne diyor? Gayriresmî kaynaklarda (hazırlık yayınları, öğretmen ve veli anlatımları) hangi soru tipleri öne çıkıyor?
2. Benzer sözel olmayan yetenek testleri (Raven, NNAT, CogAT'in sözel olmayan bölümü ve benzerleri) hangi madde tiplerini kullanıyor; madde zorluğunu ne belirliyor (kural sayısı, öğe sayısı, çeldirici yapısı)?
3. 7-9 yaşta çalışma süresi, oturum uzunluğu, zaman baskısı ve sınav kaygısı üzerine ne biliniyor?
4. Öğrenme bilimi: aralıklı tekrar, karışık ve bloklu çalışma, çözümlü örnek, geri bildirim, hedef başarı oranı. Uygulamadaki 1-3-7 gün aralığı, %70-85 bandı ve alan alan sıralama bunlarla uyumlu mu?
5. Çocuk uygulamalarında yıldız, rozet, seri, unvan gibi dış ödüllerin iç motivasyona etkisi; süreç övgüsü.
6. Yetenek testlerinde alıştırma ve çalıştırma etkisi: alıştırma gerçek sınav puanına ne kadar ve hangi koşulda yansıyor?
7. Az veriyle uyarlanır zorluk ve yetenek kestirimi (IRT, Elo benzeri yöntemler); `js/seviye.js` buna göre nerede duruyor?
8. Çocuklar için arayüz ve erişilebilirlik (dokunma hedefi, okuma yükü, renk körlüğü) ve çocuk verisinin korunması (KVKK).

Yalnız gerçekten açıp okuduğun kaynağı göster: bağlantı ve kaynağın ne dediği. İnternete erişemiyorsan bunu raporun başında söyle ve hafızadan yazdıklarını "doğrulanmadı" diye işaretle. Kaynak uydurma.

## Neye bakılacak

Aşağıdaki sorular başlangıç noktası; liste dışında gördüğün her sorunu da yaz. Ağırlık A-I arasında.

### A. Soru türleri ve sınavla örtüşme

30 tür ve "asıl" (`core`) işaretleri sınavda çıkanı doğru yansıtıyor mu? Eksik tip, fazlalık tip, yanlış alana konmuş tip var mı? Her tür adındaki beceriyi mi ölçüyor, yoksa saymaya, algıya ya da şık elemeye mi dayanıyor? Sayı Hafızası'nın sınavla ilgisi ne?

### B. Soru kalitesi

Doğru cevap gerçekten tek mi? Testler hangi türlerde cevabı bağımsız hesaplıyor, hangilerinde yalnız biçime bakıyor? Okuma gerektiren soru metinleri, kuralı öğretmeyip yalnız cevabı söyleyen açıklamalar var mı? Çeldiriciler yaygın çocuk hatasını mı temsil ediyor, yoksa rastgele mi? Cevap sızıntısı: `tests/sizinti.test.js` eşiği %60, şans %25. Bu eşik yeterli mi, hangi türlerde şıklara bakarak tahmin şanstan belirgin iyi? Doğru şıkkın konumu dengeli mi? `B.generate` 80 denemeye kadar hatayı yutuyor: tür ve kademe başına üretim hata oranı ne?

### C. Zorluk ve kademeler

Her türde Kolay, Orta, Zor gerçekten ayrışıyor ve tekdüze artıyor mu? Zorluğu ne taşıyor: kural ve adım sayısı mı, yoksa ızgara büyüklüğü, öğe sayısı, döndürme mi? Türler arasında "Zor" aynı şey mi? 2. ve 3. sınıf için taban ve tavan uygun mu? Gerçek veri yokken zorluğu kestirmek için yapısal bir ölçü öner (adım sayısı, kural sayısı, çözüm uzayı, şık benzerliği) ve gerçek veri gelince nasıl ayarlanacağını tarif et. Üreteçlerde duran 4. kademe dalları ne olmalı?

### D. Süre

Denemede her soru 60 sn, alıştırmada süre yok, Görsel Hafıza resmi her kademede 6 sn, Sayı Hafızası'nda basamak başına süre, cevap süresi 120 sn'de kesiliyor, seviye modelinde 20/60 sn ve 4 sn eşikleri var. Bunlar gerçek sınavın süresiyle ve bu yaşın hızıyla uyumlu mu? Her türe aynı süre doğru mu? Alıştırmadan denemeye zaman baskısına geçiş nasıl kurulmalı? 5 soruluk tur, günlük hedef ve 20 dakikada mola önerisi bu yaş için uygun mu?

### E. Bölüm ve kademe ilerlemesi

Tek sıra (`B.SEQ`): önce Şekil'in 9 bölümü, sonra Yön, Sayı, Dikkat, Mantık. Çocuk son alanlara ne zaman ulaşıyor; bloklu ilerleme mi, karışık mı daha iyi öğretir? Geçme kuralı 5 soruda 3 doğru: dört şıkta tahminle ve sınırsız yeniden denemeyle geçme olasılığı ne, "geçti" neyi kanıtlıyor? Yıldız eşikleri (3/4/5), bölümün tek tur olması, açılan bölümün kapanmaması, bölüm başına en çok 3 yıldız. Uyarlanır tur (`B.mixFor`: son 10 cevap, %60 ve %85 eşikleri) 5 soruluk turlarla ne kadar gürültülü, bant ne sıklıkta yanlış kayıyor? 30 bölüm bitince çocuğa ne kalıyor? Farklı yetenek profillerinde yapay çocuklarla ilerlemeyi benzet: kaç tur, kaç gün, nerede tıkanma.

### F. Çalışma biçimleri

Günün Görevi (`Store.dailyPlan`: ağırlıklar, `workLevel`). Deneme (`Exam.examCats`, kademe sırası %20/%40/%40, açılma ve sıklık sınırı). Planlı tekrar (1-3-7 gün, tür düzeyinde; her yanlış sayacı baştan başlatıyor, günde en çok 2 tekrar sorusu varken kuyruk birikiyor mu?). Çözümlü örnek. İpucu (türün sabit metni, soruya özgü değil). Cevap sonrası açıklama. Her biri amacına hizmet ediyor mu, birbirleriyle çelişiyor mu?

### G. Ödül ve motivasyon

Yıldız, 8 unvan, 19 rozet, üst üste doğru övgüsü, haftalık hedef, keşif bileti, maskot. Günde 15-20 dakika, haftada 4-5 gün çalışan çocuk için zaman çizelgesini benzet: her rozet ve unvan kaçıncı gün geliyor, ödülsüz uzun dönemler ve erken tükenen ödüller nerede, en üst unvana ulaşılabiliyor mu? Hangi ödül emeği, hangisi yalnız hacmi ya da hızı ödüllendiriyor? Yıldız kolay yoldan biriktirilebiliyor mu? Süreç övgüsü ilkesiyle çelişen yerler var mı?

### H. Takip

Seviye modeli (`js/seviye.js`): bilinen yetenekte yapay çocuklarla dene. Tahmin kaç cevapta oturuyor, yanlılık var mı (ön kabul çalışılan kademenin yarım üstünden başlıyor), ipucu ve süre puanı sonucu nasıl etkiliyor? Veli paneli ve grafik analizi veliye doğru ve eyleme dönük bilgi veriyor mu, az veride fazla mı iddialı? Kayıtta tür başına son 40 cevap tutuluyor; alt tür, tohum ve seçilen şık kaydedilmiyor. Sıradaki iş gerçek kullanım verisiyle kademe ayarı olduğuna göre, bunu mümkün kılmak için bugünden ne kaydedilmeli?

### I. Şekiller, görsel dil ve tekrar oranı

Havuzlar: 16 şekil, 6 renk, 5 dolgu, 48 kil nesne (5 aile), 5 parametrik siluet. Ölç: her şekil, renk, dolgu ve nesne hangi türde ne sıklıkla çıkıyor; hiç ya da çok az kullanılan, aşırı baskın olan var mı; tür içinde alt kural türleri hangi oranda geliyor?

Tekrar: aynı soru (`qKey`) ve benzer soru (`qSim`) bir turda, aynı bölümün art arda turlarında ve 30 günlük benzetilmiş kullanımda ne sıklıkla yineleniyor; tür ve kademe başına etkin çeşitlilik ne?

Kaba bir ön ölçümde (tür ve kademe başına 300 üretim, tek tohum, doğrulanmadı) şu sayılar çıktı:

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

Bunları düzgün bir yöntemle yeniden ölç ve hangisinin çocuğun gözünde gerçekten "bunu az önce çözdüm" anlamına geldiğini ayır; küçük sayı her zaman sorun değildir.

Görsel taraf: şekiller tablet ve telefon boyutunda ayırt ediliyor mu, şıklar arası fark görülebiliyor mu, renk körlüğü önlemleri her türde işliyor mu, kil görünümünün sorunun okunmasını zorlaştırdığı yer var mı, gerçek sınavın görsel diliyle fark ne?

### J. Çocuk için kullanım

7-8 yaşında bir çocuk tek başına kullanabiliyor mu: giriş, ana sayfa, soru ekranı, geri bildirim metinleri, okuma yükü, dokunma hedefleri, telefon ve tablet yerleşimi, koyu tema, deneme modu, seslendirme.

### K. Teknik sağlık (kısa tut)

Yalnız ürün kalitesini etkileyen yerler: testlerin yakalamadığı hata sınıfları, yavaş üreteçler, ölü kod, belge ile kod çelişkileri, kayıt birleştirmede veri kaybı riski.

### L. Büyük resim

Bu uygulamayla çalışan çocuk gerçek sınavda daha iyi yapar mı? Uygulama neye daha çok, neye daha az yatırım yapmalı?

## Bilerek alınmış kararlar

Şunlar denendi ve bilinçli seçildi; "geri alınsın" demeyi keşif gibi sunma:

- 4. kademe (En Zor) kaldırıldı; üç kademe var.
- Kademe ve sınıf seçimi yok; her bölüm tek tur, zorluk tura dağıtılır.
- Bölümler tek sırada, alan alan açılır.
- Gün serisi yerine haftalık hedef (haftada 4 gün).
- Veli paneli şifresiz.
- Görsel dil kil görünümü; sıfırdan vektör yeniden tasarım reddedildi, emoji kullanılmıyor.
- Zorluk yalnız döndürmeyle gelmemeli; görünmeyen küplerin rengi sorulmaz.
- Sorular okuma gerektirmemeli, dokunarak cevaplanmalı.
- Ödül cezasız; kazanılan geri alınmaz.
- Stroop, N-Back gibi bilişsel egzersiz oyunları eklenmeyecek.

Kanıt bu kararlardan birinin çocuğa zarar verdiğini gösteriyorsa çekinmeden söyle; ama ayrı bir bölümde, kararın bilinçli olduğunu bilerek, kanıtıyla ve yerine ne önerdiğinle.

## Kanıt ölçütü

Her bulgunun dayanağı olsun: dosya ve satır, ölçülmüş sayı, yeniden üretilebilir örnek (tür, kademe, tohum), ekran görüntüsü ya da dış kaynak. Her bulguyu "ölçüldü", "kodda okundu", "çıkarım" ya da "doğrulanmadı" diye etiketle; emin olmadığını emin gibi yazma.

Her öneride şunlar bulunsun:

- ne değişecek (hangi dosya, hangi sabit ya da kural),
- neden (hangi bulguya dayanıyor),
- beklenen etki,
- emek (küçük, orta, büyük),
- risk,
- işe yaradığı nasıl ölçülür,
- değiştirdiği mevcut karar.

Öneriler tarif olsun, kod değil; kısa sözde kod olabilir.

## Teslim

`docs/inceleme/RAPOR.md` (Türkçe), şu sırayla:

1. Özet: en önemli 10 bulgu ve etki/emek sırasına dizilmiş en önemli 10 öneri.
2. Yöntem: ne ölçüldü, ne okundu, neye erişilemedi.
3. Geliştirme geçmişi: kararlar ve gerekçeleri, tarih sırasıyla, kısa.
4. Boyut boyut bulgular (A-L): mevcut durum, eleştiri ve kanıtı, öneri ve gerekçesi.
5. Tür kartları: 30 türün her biri için ne ölçtüğü, kademelerin ayrışması, çeşitlilik sayıları, görülen sorunlar (örnek tohumla), öneri.
6. Öneri tablosu: yukarıdaki alanlarla, öncelik sırasında.
7. Bilerek alınmış kararlara itirazlar (varsa).
8. Sinan'a sorular ve ancak gerçek veriyle cevaplanabilecekler.
9. Kaynakça.

Yanında:

- `tools/inceleme/`: ölçüm ve benzetim betikleri. Sabit tohumla yeniden çalıştırılabilir olsun; her betiğin başında ne ölçtüğü yazsın.
- `docs/inceleme/veri/`: betik çıktıları (CSV ya da JSON).
- `docs/inceleme/goruntu/`: yalnız bulguyu gösteren az sayıda ekran görüntüsü; toplamı birkaç MB'ı geçmesin.

Bitince kısa bir özet yaz: en önemli beş bulgu, en önemli beş öneri, yapılamayanlar.

## Sınırlar

- `js/`, `css/`, `tests/`, kökteki `*.html`, `sw.js` ve `firestore.rules` dosyalarına dokunma; `node tools/surum.js` çalıştırma. Uygulama kodunu ölçmek için sarman gerekiyorsa bunu kendi betiğinin içinde yap. `npm test` yeşil kalmalı.
- Bu dosyayı (`docs/inceleme/GOREV.md`) değiştirme.
- `main`'e push etme; işi ayrı dalda bırak. `main`'e giren her dosya GitHub Pages'ta herkese açık olur: rapora çocukla ilgili kişisel bilgi, hesap adı ya da anahtar yazma. Gerçek kullanıcı verisi kullanma; örnek veri gerekiyorsa `tools/analiz-ornek.js` var.
- Türkçe yaz.
- Bu büyük bir iş. Önce bütün türler için ölçüm betiklerini çalışır hâle getir, sonra derine in. Soru sormak için durma; kararsız kaldığın yerleri rapordaki sorular bölümüne yaz ve devam et. Yapamadığın bir şey olursa (tarayıcı yok, internet yok) yöntem bölümünde açıkça belirt ve kalanını tamamla.
