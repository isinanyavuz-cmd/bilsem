# Yapılanlar

Uygulamada yapılan işlerin kısa kaydı, en yenisi üstte. Her maddenin yanında hangi öneriye dayandığı yazar
(kimlikler araştırma raporundan: M-, S-, T-, Y-, E-).

## 2026-12-27 (2)

Sınav Provası 30 yerine 60 soru (Sürüm 3.10): zorlanılan türlerden üçer soru, bütün türler en az bir kez, çoğu iki kez
(`Store.provaPlan`, `StoreUtil.PROVA_N`).

## 2026-12-27

Sınav Provası (Sürüm 3.9): deneme penceresinin en üstünde, çocuğun son cevaplarına göre seçilen 30 soru.

- `Store.provaZayif`: son 10 cevapta (Usta hariç, en az 3 cevap) doğruluğu %80'in altında ya da süre ortancası 40 sn ve üstü
  olan türler, en çok 5.
- `Store.provaPlan`: bu türlerden ikişer soru (kendi kademesi ve bir altı), bütün asıl türler en az bir kez, kalan yerler en uzun
  süredir görülmeyenlerden. İlk 3 soru Kolay ısınma, son 2 soru iyi bilinen türlerden; arası kolaydan zora.
- Deneme gibi oynanır ve yazılır (süre, Telafi Turu, deneme listesi). Sınava 7 gün ya da daha az varken, tarih girilmemişken de,
  önerilen seçenek budur. Veli panelinde "Deneme sınavları" kartı ağırlık verilen türleri yazar.
- 30 dakika kuralı değişmedi. Eşikler (%80, 40 sn) gerçek kayıtla ayarlanmadı. Testler: `tests/prova.test.js`.

## 2026-12-24

Yapılan Usta turları mor kalır (Sürüm 3.8). Sürüm 3.7 etiketi yalnız Usta sırasının kaydına bağlamış, önceden yapılmış turları
da "açık" göstermişti.

- `Store.ustaCozulen`: usta işareti var ve en son başlanan Usta turu geçilmişse mor "Usta", yoksa beyaz "Usta turu açık".
- Kayıt `cats[id].ub` (son turun başladığı an) ve `uc` (son geçildiği an); iki cihazda yenisi alınır. `days[gün].ug` artık okunmaz.
- Eski kayıtta yarım kalan son tur olay listesinden bir kez çıkarılır (`ustaYarim`).

## 2026-12-22 (2)

Telafi Turu ve Usta sırası (Sürüm 3.6). Sinan: "Deneme çözüldükten sonra da yanlış yaptığı sorularla ilgili bölümden sorular
gelecek, bir adı olsun" ve "Deneme ve eksik sorular çözülünce tüm bölümler için Usta turlarını sırayla aç."

- **Telafi Turu** (`js/store.js` `telafiSpecs`, `telafiYaz`, `telafiBekleyen`, `telafiBitti`; `js/app.js` `startTelafi`, tur kipi
  `telafi`): biten denemede yanlış ya da boş kalan her soru için aynı türden, aynı kademeden yeni bir soru. En çok 10 soru,
  tür başına 2; en çok yanlış yapılan tür önce seçilir, tur kolaydan zora oynanır. Bölüm turu gibi (cevap hemen, ipucu,
  açıklama); yıldız, rozet, taç vermez. Bekleyen liste `days[gün].tf`, biten tur sayısı `tfn`. Olay kaydında bağlam `t`.
- **Günün sırası** (`Store.yol`, yalnız deneme): Telafi Turu bekliyorsa yolun ilk durağıdır; bitmeden gün kapanmaz, `gunIsi`
  `'telafi'` döner (bölümler ve Usta turları bekler). Süresi deneme süresine (`ds`) yazılmaz.
- **Usta sırası** (`Store.ustaListe`, `ustaSira`, `ustaSiraBitti`; `startUstaSira`): gün tamam olunca Usta turları bölüm
  sırasıyla önerilir (geçilmiş, Usta'sı olan bölümler; 3 yıldız şartı aranmaz). Gün tamamken biten sıradaki Usta turu sırayı
  ilerletir (`days[gün].us`), ertesi gün kaldığı yerden sürer, liste bitince baştan başlar.
- **Arayüz**: ana sayfa kartı o anki adımı gösterir (Deneme Sınavı / Telafi Turu / Usta turları); deneme küçük bağlantıyla hep
  açık. Deneme sonucunda birincil düğme "Telafi Turu · N soru"; gün tamamsa "Usta turu: bölüm adı" ve "Bugünü bitir".
- **Rozet** (Codex bulgusu, PR 122): `addExam` biten denemeyi gün kaydına da yazar (`days[gün].dn`); deneme listesi son 30
  denemeyi tuttuğu için günde birkaç deneme çözülünce "10 ayrı gün" sayılamıyordu.
- Testler: `tests/yalniz-deneme.test.js` (14 test).

## 2026-12-22

Yalnız deneme: Günün Görevi gizlendi, günün işi 30 dakika deneme (Sürüm 3.5). Sinan: "Günün Görevi kısmını görünürden
kaldır, denemeyi ön plana al. Her gün yarım saat boyunca deneme yapacak."

- **Kural** (`js/store.js`, `StoreUtil.YALNIZ_DENEME`, varsayılan açık): `Store.yol` tek duraklıdır (deneme); ısınma, durak
  2/3 ve ek görev yoktur. Gün, denemede geçen etkin süre `GUN_DK` (30) dakikayı bulunca biter. Süre `days[gün].ds`
  alanında birikir (`addTime(sn, deneme)`, biten ve yarıda bırakılan denemeler; deneme başına en çok 30 dk; iki cihazda
  büyük olan). Alan yokken o günün bitmiş denemelerinin süresine bakılır (`denemeSure`).
- **Yönlendirme**: `gunIsi` süre dolana kadar `'deneme'` döner, bölümler bekler; `'gorev'` hiç dönmez. İlk çalışma günü ve
  veli ayarı kapalıyken bölümler serbesttir. Sınav günü durak yoktur, deneme isteğe bağlıdır.
- **Ana sayfa** (`js/app.js`, `denemeKart`): "Bugünün yolu" kartının yerinde Deneme Sınavı kartı: söz, deneme süresi çubuğu
  ("12 / 30 dk · 18 dakika kaldı") ve tek büyük düğme (deneme penceresi: kademe ve soru sayısı).
- **Deneme penceresi**: kalan dakikayı yazar; önerilen uzunluk kalan süreye göre (10 dakikaya kadar 20, 20 dakikaya kadar
  40, daha çoksa 60 soru; soru başına ortalama yarım dakika varsayımı).
- **Sonuç ekranı**: "Bugünkü deneme süresi" kartı; süre dolmadıysa birincil düğme "Bir deneme daha · N dk kaldı",
  dolduysa "Bugünü bitir". "Bugünlük tamam" ekranı günün denemelerini özetler.
- **Veli paneli**: kullanım kartı, ayar açıklamaları ve haftalık öneri cümleleri yeni programa göre; "Bugünkü deneme
  süresi" satırı eklendi, "Tekrar bekleyen türler" satırı gizlendi (tekrar soruları Günün Görevi'yle geliyordu).
- **Rozetler** (`js/odul.js`): "Görev Başında" ve "Görev Ustası" artık "günlük çalışma" sayar: Günün Görevi'nin bittiği ya
  da bir denemenin bitirildiği gün. Kimlikler aynı, kazanılanlar durur.
- Eski program (Bugünün yolu, Günün Görevi, ek görev) silinmedi: `StoreUtil.YALNIZ_DENEME = false` geri getirir; eski
  testler (`tests/yol`, `mekanik`, `karisik`) bayrağı kapatarak çalışır. Yeni testler: `tests/yalniz-deneme.test.js`.

## 2026-12-21

Şekil Şifresi Usta, özellik şifresi yeniden kuruldu (Sürüm 3.4). Sinan: "Şekil Şifresi usta turunda soru türünü Enes
çözemiyor, sence zorluk nasıl, neden öyle". Enes'in kaydı (19-21 Aralık): geri çöz 8/8, eksik eşleşme 1/2, özellik şifresi 1/8.

- **Neden** (`js/gen-bilsem.js`, `cipherOzellik`): eski kuruluşta sorudaki şekillerin en az biri her soruda örneğin şifreli
  satırında duruyordu (3000 soruda ölçüldü: %30 bir, %61 iki, %9 üçü); orada bulup yukarı okuyan "ters" şıkkına varıyordu ve
  o şık her soruda vardı. Aynı tur "geri çöz" ile tam bu okumayı öğretiyor.
- **Yeni kuruluş**: duran özellik soruda yepyeni değerler alır (renk dönüyorsa 3 yeni şekil, şekil dönüyorsa 3 yeni renk);
  sorudaki ve şıklardaki hiçbir şekil örnekte yoktur. Örnek dört sütun: üç adımın üçü de görünür, biri iki ayrı duran
  değerle tekrar eder. Bu tekrar yüzünden üst ve alt satırda renk (şekil) sayıları ayrıdır; kural "renkler bir kutu kaymış"
  diye okunamaz (üç sütunlu örnekte okunabiliyordu). İstem iki cümleye indi.
- **Resimli ipucu ve açıklama**: soru kendi ipucunu taşıyabilir (`q.ipucu`, `js/app.js` türün genel ipucu yerine onu
  gösterir). İpucu örneğin tek sütununu, açıklama üç adımı ve sorudaki üç kutunun cevabını çizer (`cipherCiftler`).
- Şık düzenleri (`kare`, `ikili`) ve tuzak adları aynı; duran özellik artık sorunun kendi üç değeri arasında döner.
- Usta çıtası (5'te 4, 7'de 6) değişmedi. Yeni sorunun Enes'teki zorluğu ölçülmedi.
- Testler: `tests/generators.test.js` (sorudaki şekil örnekte yok, satırların sayıları ayrı, şıklar dengeli, resimler var).

## 2026-12-20

Usta'da kalan üç öneri (Sürüm 3.2). Sinan: "son önerine göre usta turlarını değiştir". Rapor: `bilsem/usta-zorluk-kaynagi/rapor.md`.

- **Şeffaf Kâğıt Usta** (`js/gen-sinif3.js`, `eksikKagit`): üç kâğıtlı 5x5 kalktı. 3x3, iki kâğıt: biri ve üst üste sonuç
  gösterilir, eksik kâğıt sorulur. Tuzaklar: sonuçtan bilineni silmek (`fark`), aynı üçgeni koymak, bir kareyi unutmak.
  Sinan'ın 2026-12-05 "zorluk kalabalıktan gelsin" kararının yerini alır.
- **Kâğıt Katlama Usta** (`js/gen-sinif3b.js`, `tersKat`): yönlü delikler kalktı. Açılmış kâğıt ve katlama okları verilir,
  katlı hâli sorulur; yanlış şıklar öbür üç çeyreğin aynaları (`yanAyna`, `dikAyna`, `ikiAyna`).
- **Şekil Şifresi Zor** (`js/gen-bilsem.js`): 5 şekil yerine 4 şekil.
- Testler: `tests/generators.test.js` (eksik kâğıt tek çözümlü, hiçbir yanlış şık sonucu vermiyor; katlı hâl açılınca verilen kâğıdı veriyor).

## 2026-12-16 (3)

Küp Sayma Usta: görünmeyen küpler (Sürüm 2.7). Aynı araştırmanın ikinci adımı.

- **Küp Sayma Usta** (`js/gen-spatial.js`): kutu hacmi çarpımı ve çıkarma (`kutu`) kalktı. Yeni aile `gizli`: "Hiçbir yüzü
  görünmeyen kaç küp var?" Bir küp, üstünde küp varsa ve izleyiciye bakan iki yanı da kapalıysa görünmez. Cevap 2-9, sayı şeridiyle.
- **Robot Yolu Usta** incelendi, değişmedi: yol Zor'dan kısa (3-4 parça; komut sayısını dönüşler artırıyor), zorluk robotun
  baktığı yöne göre sağ/sol düşünmekten geliyor. Rapordaki "uzunluk" hükmü düzeltildi.
- Testler: `tests/generators.test.js` (cevap bağımsız yüz hesabıyla tutuyor, görünen küp kapanmıyor, istemde ölçü yok).

## 2026-12-16 (2)

Usta'da zorluk kalabalıktan değil düşünme adımından (Sürüm 2.6). Sinan: "Usta turları, özellikle Şekil Şifresi, sınav formatı
dışına çıkıyor; zorluk işlem kalabalığından değil başka bir şeyden gelmeli." Araştırma raporu proje dosyalarında:
`bilsem/usta-zorluk-kaynagi/rapor.md`.

- **Şekil Şifresi Usta** (`js/gen-bilsem.js`): 5 şekil + gizli ters yazma kalktı. 4 şekil, 3-4 kutu, üç aile:
  `geri` (şifreli satır verilir, aslı sorulur), `eksik` (örnekte üç şeklin karşılığı var, dördüncüye alt satırda hiç
  kullanılmamış tek şekil düşer), `ozellik` (şekil durur renk döner ya da tersi; sorudaki birleşimler örnekte yok).
- **Şifre Çözme Usta** (`js/gen-number.js`): iki basamaklı toplama/çıkarma kalktı. `cikar` (tablo yok, çözülmüş iki
  örnekten rakamlar çıkarılır) ve `kart` (tabloda bir kartın rakamı kapalı, örnekten bulunur). Cevap üç basamaklı, sayı şeridiyle.
- Her yanlış şık adı konmuş bir hata (`meta.tuzak`); asıl tuzak şıklarda zorunlu. Özellik şifresinde şıklar şekil ve renk
  ortaklığı bakımından dengeli (kör tahmin tek aday bulamaz).
- Zor ve altı değişmedi. Robot Yolu ve Küp Sayma Usta sırada (ayrı iş).
- Testler: `tests/generators.test.js` (Usta Zor'dan kısa, kural örnekten tek çıkar, tuzaklar şıklarda, kör tahmin şansa yakın).

## 2026-12-16

Sürüm notları ve "Neler yeni?" penceresi (Sürüm 2.5).

- `js/surum-notlari.js`: 1.0'dan 2.5'e kadar bütün güncellemelerin notları (PR #3-#110 gruplanarak), çocuk ve veli için ayrı.
- Yeni sürüm açılınca Enes'e bir kez sade "Neler yeni?" penceresi; görülen sürüm hesapta saklanır. Ana sayfanın altındaki
  sürüm yazısı tam geçmişi açar; veli panelinde "Sürüm notları" kartı.
- `node tools/surum.js` notları denetler ve sürüm numarasını sayfaya yazar; `node tools/surum.js yeni "Başlık"` boş kayıt ekler.
  Testler: `tests/surum.test.js`.

## 2026-12-15

Usta dalga 2 (araştırma raporu M-02, "küçük düzeltmeyle" açılacak türler). Usta artık 18 türde (önce 13).

- **Şekil Örüntüsü:** iki örüntü iç içe. Tek sıralarda bir şekil, çift sıralarda başka bir şekil, her biri kendi kuralıyla
  (boyalı dilim saat yönünde, tersine ya da yarım tur). Boşluk komşudan değil, iki önceki şekilden çıkar. 6 öğe.
- **Desen Tamamlama:** 8×8 iki eksenli ayna ya da "iki desen üst üste" (çapraz şeritler ve seyrek nokta ağı; nokta şeride
  denk gelince üçüncü renk). Dönme simetrili iki biçim Usta'dan çıktı.
- **Küp Sayma:** kesik çizgili kutu artık 3×3×3 değil (ör. 4 × 3 taban, 2 kat); önce kutunun kaç küp aldığı hesaplanır.
  Kutunun boyu istemde yazar. Cevap sayı şeridiyle.
- **Katlama:** her zaman iki katlama ve üç yönlü delik (açılınca 12 delik, hepsinin yönü aynalanır).
- **Şekil Şifresi:** gizli ters sıra (istem uyarır); şık satırı tek sütunda büyük (S-02).
- Bölüm turları, Günün Görevi ve deneme değişmedi (yalnız 4. kademe dalları değişti).
- Testler: `tests/generators.test.js` (Zor'la kesişim yok, Usta ailesi Zor'da yok, şık konumu dengeli, kurallar bağımsız
  hesapla tutuyor). `npm test`: 410 test, hata yok. 390 px'te beş türün Usta sorusu tarayıcıda denendi.
- Sırada: dalga 3 (Küp Görünümü, Farklı Olan, Döndürme, Ayna Görüntüsü, Şekil Sayma, Sayı Örüntüsü, Gölge Bulma);
  Görsel Hafıza bekliyor; Meyveli İşlem, Sayı Makinesi, Eşitlik, Küpün Yüzünü Bul ve Küp Açılımı şimdilik Usta'ya uygun değil.

## 2026-12-10 (2)

Codex raporunun takip önerileri (T-01, M-02; buradaki kimlikler Codex raporununkiler).

### Yeni biçimler: Simetri Usta'da kareye dokun, nokta yolu, aileler Farklı Olan ve Benzetme'de (S-04, S-05)
- Simetri Usta: soruların yarısı eksen sayma, yarısı "bozan kareye dokun" (6×6, tek renk, telefonda kare ~46 px,
  tablette ~80 px). Katlama çizgisi çizilmez: çocuk önce çizgiyi (dikey, yatay, iki çapraz) bulur. Yönerge
  neyin yanlış olduğunu söyler ("fazladan boyanmış" ya da "boyası unutulmuş"), çünkü bozan kare yerine eşini
  değiştirmek de simetriyi getirir. Üreteç 36 kareyi tek tek değiştirip yönergeye uyan tek kare olduğunu denetler.
  Dokunma kareleri ortak yardımcıda (`S.dokunKareler`); Ok Yolu aynı yardımcıyı kullanır.
- Beşinci aile, nokta yolu (`S.AILE.yol`): 3×3 sabit nokta, komşular arasında kalın kil bağlantılar. Şekil Tablosu
  Zor'da birleşim, Usta'da xor; Şekil Örüntüsü Orta'da dış halkada uzayan ya da ilerleyen yol.
- Farklı Olan: Orta'da boyalı dilim sayısı ve çizgi sayısı, Zor'da boyalı dilimler yan yana mı karşı karşıya mı.
  Öbür özellikler hiçbir zaman "üçü bir yanda" ayrımı vermez.
- Şekil Benzetmesi: Orta/Zor kurallarında kenar çizgisi (tek, çift, kesik) değişebilir; nokta düzeniyle iki adımlı
  (Orta) ve üç adımlı (Zor) kural (kay, ekle, dolu-boş yer değiştir, renk). A'dan B'yi açıklayan her kurala uyan şık
  çeldirici olamaz. Usta'daki iç-dış ailesi aynı.
- Kalite kapısı (2.000 tohum): doğrudan çağrıda hata 0, bağımsız kural denetiminde hata 0, komşu kademe kesişimi 0.
  Testler: `tests/generators.test.js`, `tests/serit.test.js`.

### Olay kaydı: bağlam, boş ve soru biçimi; veli panelinde Usta ayrı
- Kayıtta yeni alan `olay`: bütün türlerin son cevapları, en çok 200 cevap ve 28 gün. Her olay kısa bir dizi:
  an, tür, kademe, bağlam (b bölüm, g Günün Görevi, u Usta, k Karışık Usta, d deneme), sonuç (1 doğru, 0 yanlış, 2 boş),
  süre (sn), ipucu, biçim (üretecin `meta.mode` ya da `meta.kind` değeri), seçilen şık (rakam şeridi, kare, boş: -1).
  Soru metni, tohum, cihaz ya da kişi bilgisi yazılmaz. 200 olay en çok ~11,6 KB; dolu bir kayıt ~58 KB.
- Denemede boş soru türün geçmişine eskisi gibi yanlış yazılır; olayda "boş" olarak ayrı durur.
- İki cihaz birleşirken olaylar birleşir, aynı olay (an + tür) bir kez sayılır. Eski kayıt sorunsuz açılır.
- Veli panelinde "Usta turları" kartı: tür başına kaç günde kaç sorudan kaç doğru, ipucu, ortanca süre (5 sorudan azsa
  "karar için erken"), Karışık Usta toplamı; olay yazılmadan önceki Usta cevapları türün geçmişinden gelir.
- Haftalık kartta zorlandığı türün yanlışları tek biçimde toplanıyorsa (en az 3 ve yarısı) kısa ek:
  "yanlışlar özellikle "hangisi küp olmaz" sorularında". Biçim adları `js/analiz.js` BICIM_AD sözlüğünde.
  Test: `tests/olay.test.js`, `tests/analiz.test.js`.

### Karışık Usta: taçtan sonra kuralları karışık kullanmak
- En az 3 türde usta işareti olunca ve bölümler bitmişse, haftada en çok bir kez (pazartesi başlayan hafta) bugünün
  yolunun "Sen seç" durağının başında "Karışık Usta" önerilir; üç seçenek sınırı için "başka bir Usta turu"nun yerini
  alır. Durak 2 değişmez; deneme gününde çıkmaz; günlük yönlendirme kilidi geçerli.
- Tur 5 soru: taçlı türlerden 4 Usta sorusu (ayrı türler; son Usta cevabı en eski olan önce; 3 taçta biri tekrar eder,
  aynı soru gelmez) + en zayıf türden 1 Zor soru, sıra karışık. Soru etiketi "Karışık Usta · Terazi".
- Yıldız, unvan, rozet, taç vermez ve almaz; konfeti yok. Sonuçta kaç doğru ve hangi türlerin kuralını yine bulduğu
  yazar. Gün kaydında yeni alan `ku` (birleşmede korunur). Test: `tests/karisik.test.js`.

### Küp Açılımı: şıklara bakarak çözülemez
- Eskiden Kolay'da "3×4 kutuya sığan şıkkı seç" kuralı %97 tutuyordu (11 küp açılımının 10'u 3×4 kutuya sığar,
  Kolay çeldiricilerinin hiçbiri sığmıyordu); soru biçimine göre ölçünce Orta %90, Zor %67.
- Artık her soruda 1-3 çeldirici de 3×4 kutuda. Kolay çeldiricileri tek adımda açıklanır: dört kare kare gibi,
  beş kare tek sırada, kuşağın iki kapağı aynı yanda, bir kareden iki yana üçlü sıra (uçlar aynı yüze gelir).
  Orta'da bir ince çeldirici, Zor'da 3×4 kutudaki ince şekil hep var. "Olmaz" sorusunda olmayan açılım da 3×4 kutuda.
- Açıklama her yanlış şık için nedeni söyler; ilgili kareler kırmızı (köşe kare mavi) boyalı.
- Görünüşten tahmin (kare sayısı, kutu, en uzun sıra, soru biçimi): Kolay %39, Orta %39, Zor %40 (şans %25).
  Yeni test: `tests/sizinti.test.js` kör kutu tahmincisi (sınır %45).

### Veli panelinde haftalık kart (T-01)
- Veli paneli "Bu hafta" kartıyla açılır: son 7 günde çalışılan gün ve ortanca süre, cevap ve doğru oranı (önceki
  7 günle), 7+ gün ara verilen türlere dönüşte yardımsız doğru, zorlandığı tür, karar için erken olan türler,
  son deneme (doğru/yanlış/boş ayrı), tek öneri.
- Bir türe hüküm için en az 8 cevap ve 2 ayrı gün gerekir (eskiden 5 cevap, gün şartı yoktu). Kural haritada,
  grafiklerde ve veli panelindeki zayıf/güçlü listesinde de aynı. Kartta tür kararı son 4 haftadaki yardımsız,
  Usta olmayan cevaplara bakar. Damgasız eski cevaplar haritada tek gün sayılır, karta girmez.

### Doğruya 7 ve 14 gün sonra dönüş (M-02)
- Günün Görevi'nde bir yer, son yardımsız doğrusunun üstünden 7 gün geçmiş türe ayrılır ("Hatırlayalım", yeni soru).
  Yardımsız doğruysa aralık 14 güne çıkar; yanlışsa yanlış tekrarı (1, 3, 7) başlar ve aralık 7'ye iner. Günde en çok
  bir dönüş; yanlış tekrarı bekleyen tür girmez. Vadesi gelen yoksa eski "Uzun zaman oldu" yeri sürer.
- Deneme günü kuralı değişmedi (deneme günü Günün Görevi yerine deneme).

### Usta dalları: üç tür geri döndü, iki tür eklendi
- Mini Sudoku, Aynısını Bul ve Terazi yeni Usta aileleriyle `B.USTA`'ya geri alındı; Simetri ve Şekil Benzetmesi eklendi.
  `USTA_BEKLE`'de yalnız Görsel Hafıza kaldı. Usta turu olan tür sayısı 8'den 13'e çıktı.
- Sudoku: iki adımlı bulmaca. Hedef karenin ilk bakışta en az iki adayı var; önce aynı satır, sütun ya da kutudaki
  bir kareyi bulmak gerekir. Açıklama iki adımı sırayla anlatır. 4×4, tek çözümlü.
- Aynısını Bul: şekil iki parça hâlinde, rastgele sırada verilir; turuncu kesik çizgi birleşen kenarı gösterir.
  Çocuk önce kafasında birleştirir, sonra karşılaştırır. 6×6 (Zor boyu). Dizi dalındaki gizli hata giderildi
  (dönen şekil havuzunda damla ile kalp birlikte seçiliyordu; çağrıların ~%40'ı hata verip yeniden deneniyordu).
- Terazi: üç eğik ya da dengede terazi; ortak şekilli (iki kefede aynı şekil) ve gruplu (tek şekil ikisinden ağır)
  teraziler. "En ağır / en hafif" ancak üç terazi birlikte kullanılınca ve zincirle çıkar. Sayı yok.
- Simetri: 5×5'te eksen sayma (0, 1, 2, 4 eşit sıklıkta). Şekil Benzetmesi: yalnız iç-dış yer değişimi (şekil mi,
  renk mi, ikisi mi yer değiştiriyor); Usta'da döndürme/ayna yok.
- Ölçüm (2.000 tohum, beş tür): doğrudan çağrı hatası 0, Zor'la kesişim 0, doğru şık konumu %23-27,
  şıklardan tahmin en çok %35, turda tekrar yok. Bağımsız çözücüler testlerde.

## 2026-12-10

Codex geliştirme raporu ile 9 Aralık akşamı yapılanların karşılaştırmasından çıkan ilk üç iş (Sinan onayı).

### Usta listesinden dört tür bekletildi
- Aynısını Bul, Görsel Hafıza, Mini Sudoku ve Terazi'de Usta turu kapatıldı (`B.USTA_BEKLE`). Bu türlerin 4. kademe
  soruları Zor'dan fazla düşünme adımı istemiyor: Sudoku'da hedef kare 2.000 sorunun 1.412'sinde tek satır ya da
  sütunla çıkıyor (Zor'da hiç), Görsel Hafıza yalnız 9 nesne, Aynısını Bul yalnız daha büyük ızgara (dizi dalı hata
  verip kayboluyor), Terazi Zor'da da gelen aile. Dal düzeltilince geri alınır.
- Kazanılmış usta işareti ve kayıtlı cevaplar silinmez. Usta turu olan tür sayısı 12'den 8'e indi.

### Deneme günü
- Deneme günü günün tek işi kısa denemedir; Günün Görevi'nin yerine geçer (önce ısınma, sonra deneme geri alındı).
  Yol tek duraklı olur, deneme bitince "Bugünlük tamam".
- Sınava son 21 günde kısa deneme 3 günde bir yerine 6 günde bir (en çok 3 deneme). Sınav günü girilmemişse
  eskisi gibi 3 günde bir.

### Eski metinler
- README (30 tür, üç kademe, 5 soruluk tur, şifresiz veli paneli), `js/seviye.js` üst yorumu (%70, 0,405, 0,85) ve
  veli panelindeki "MEB kılavuzunda duyurulur" notu düzeltildi.

## 2026-12-09 (akşam) · PR 80

Yeni cevap biçimleri ve yeni şekiller (araştırma raporu S-05 ve S-04'ün ilk adımı).

### Sayı şeridi (S-05)
- Usta'da cevabı sayı olan sorularda dört şık yerine 0-9 rakam şeridi: yazılan sayı, sil ve Tamam; klavyeyle de olur.
- Farkı Bul ve Şifre Çözme'nin bütün, Terazi ve Üst Üste Çizgiler'in yarıdan fazla Usta sorusu. Şans başarısı
  %25'ten %10'un altına iner. Bölüm turları, Günün Görevi ve deneme dört şıklı kalır.

### Kareye dokun (S-05)
- Ok Yolu Usta sorusunda hedef karede meyve yok; çocuk robotun varacağı kareye dokunur (36 kareden biri) ve
  Tamam ile onaylar. Bitince doğru kare yeşil, yanlış dokunulan kırmızı. Kareler telefonda ~47, tablette ~69 px.
- Motor genel: soru gövdesindeki `data-act="kare"` alanları; başka türlere de bağlanabilir.

### Yeni şekil aileleri, ilk dalga (S-04)
- Dört aile: çeyrek boyalı şekil (daire ya da kare, dört dilim), çizgi demeti (1-5 çizgi, dört yön), nokta düzeni
  (3×3 yerde dolu noktalar), çerçeve türü (tek, çift ya da kesik kenar).
- Şekil Tablosu: Orta'da çizgi demeti (satırda yön, sütunda sayı); Zor'da çeyrek dilimlerin birleşimi ve nokta
  toplamı; Usta'da çeyrek dilimlerde "ikisinde de boyalıysa boşalır" kuralı; Zor'un üç özellikli tablosunda
  üçüncü özellik kenar çizgisi olabilir.
- Şekil Örüntüsü: Orta'da saat yönünde dönen boyalı dilim; Zor'da sayısı artan, yönü ve rengi değişen çizgiler.
- Şık sızıntısı testi yeni sorularla da geçiyor.

### Doğrulama
- `npm test`: 336 test, hata yok. Tarayıcıda 390 ve 820 px'te üç yeni biçim ve yedi yeni soru çeşidi denendi.

## 2026-12-09 · PR 79 · sürüm d439c61

Araştırma raporundaki "Hemen" dalgası, ardından "Bugünün yolu" ve "Bugünlük tamam". Her madde ayrı commit.

### 1. Usta cevapları 4. kademe olarak kaydedilir (M-01)
- Usta turundaki cevaplar türün geçmişine kademe 4 ile yazılır; seviye modeli Usta'ya uzar.
- Usta'da zorlanmak seviyeyi düşürmez; önerilen kademe en çok Zor kalır. Kademe adı θ ≥ 4 ise "Usta".
- 9 Aralık 2026'dan önceki "En Zor" kayıtları eskisi gibi 3 sayılır. İki cihaz birleşirken eski bir sürüm 4'ü 3'e
  çevirse de aynı cevap iki kez sayılmaz.
- Dosyalar: `js/seviye.js`, `js/store.js`, `js/app.js`, `js/analiz.js`, `js/core.js`.

### 2. Günün Görevi: kesirli kademe ve uzun süredir görülmeyen tür (M-03)
- Kademe, türdeki kesirli seviyeden çekilir (ör. 2,6 → %60 Zor, %40 Orta).
- 5 ve daha çok soruda bir yer, en uzun süredir görülmeyen türe ayrılır; 7 günden eskiyse soruda
  "Uzun zaman oldu" etiketi çıkar.
- Testler: `tests/gorev.test.js` (40 günlük benzetimde bir türün görülmediği en uzun aralık ≤ 16 gün).

### 3. Şık harfi resmin dışında (S-01)
- A, B, C, D harfi şıkkın üstündeki şeride taşındı; 31 türün hiçbirinde şekille çakışmıyor (390 ve 820 px'te ölçüldü).

### 4. Deneme ve sınav günü (M-06, Y-02)
- Veli panelinde "Sınav günü" alanı. Sınava 21 günden çok varken haftada bir, son 21 günde 3 günde bir kısa deneme;
  son 3 günde (sınav günü dahil) deneme yok. Tarih girilmemişse ya da geçtiyse eski kural (3 günde bir).
  Sınav 21 gün içindeyse 14 günlük açılış beklenmez. Panelde "sınava N gün" yazar.
- Deneme gününde kademe seçimi gösterilmez; deneme hep kolaydan zora karışık başlar.
- Denemede boş kalan soru türün geçmişine yanlış olarak yazılır (süre ölçülemediyse 60 sn).
- Kısa deneme (20 soru): 16 asıl + 4 diğer tür; iki grupta da en uzun süredir görülmeyenler önce.
  40 ve 60 soruluk denemeler değişmedi.

### 5. Usta dalga 1: on türde daha Usta turu (M-02)
- Üst Üste Çizgiler, Parça Birleştirme, Farkı Bul, Aynısını Bul, Görsel Hafıza, Mini Sudoku, Şifre Çözme,
  Ok Yolu, Terazi, Sayı Hafızası. Sorular bu türlerin 4. kademe dalından gelir (Zor'la çakışmaz).
- Şekil Tablosu ve Şeffaf Kâğıt eskisi gibi. Toplam 12 tür (`B.USTA`, `B.USTA_ZOR`).

### 6. Bugünün yolu ve Bugünlük tamam (Y-01, Y-03)
- Ana sayfada günlük hedef şeridinin yerine üç durak: **Isınma** (Günün Görevi), **Bugünün işi**, **Sen seç**.
  Sıradaki durakta tek büyük "Başla" düğmesi.
- Bugünün işi, ilk uyan: bölümler bitmediyse sıradaki bölüm; taçsız Usta türü varsa Usta turu (en az taçlı alandan,
  en hızlı tür önce; Usta'sı açılmamışsa 3 yıldız turu); hepsi taçlıysa en zayıf türde güçlendirme turu.
  Seçilen iş gün içinde değişmez.
- Sen seç: başka bir Usta turu; bu hafta az oynandıysa Sayı Hafızası, değilse en uzun düşünülen tür;
  istediğin bölümden bir tur.
- Deneme gününde yol iki duraklı: önce ısınma, sonra kısa deneme (önceden deneme Günün Görevi'nin yerine geçiyordu).
- Tur sonunda birincil düğme "Sıradaki durak"; "Tekrar oyna" ikincil.
- Son durak bitince sakin "Bugünlük tamam" ekranı: geçilen duraklar ve yarının yolu. "Biraz daha oynamak
  istiyorum" bölümlere götürür; engel, ceza, konfeti yok.
- Kayıt: `days[gün].y2` (durak 2'nin işi), `days[gün].y3` (durak 3'te seçilen tur); iki cihaz birleşirken korunur.
- Testler: `tests/yol.test.js`.

### Doğrulama
- `npm test`: 332 test, hata yok; GitHub'daki testler de geçti.
- Tarayıcıda 390 ve 820 px: deneme gününde kademe satırı yok; 20 boş soru geçmişe 20 kayıt ekliyor; sınav günü
  girilip silinebiliyor; on Usta türü taşmadan açılıyor; bir gün baştan sona oynandı (ısınma → Usta turu →
  seçilen tur → Bugünlük tamam).

### Velinin yapacağı
- Sınav tarihi açıklanınca (giriş belgeleri 15 Aralık) veli panelindeki "Sınav günü" alanına girin.

### Sıradaki işler
- Yeni şekil ailelerini (nokta yolu dahil) Aynısını Bul ve Şifre Çözme'ye de bağlamak; "kareye dokun"u Desen
  Tamamlama'ya açmak. Simetri, Farklı Olan ve Benzetme bağlandı (2026-12-10 (2)).
- Karışık Usta ve taç rafı (M-02 madde 5, M-07).
- Güçlendirme turu ve veli sabitlemesi (Y-04, Y-06); Usta dalga 2.
