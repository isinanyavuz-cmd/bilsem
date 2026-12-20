# Devir belgesi: projeye yeni katılan için

Bu belge, projeyi Sinan'la birlikte yürütecek kişinin (ve onun kullandığı yapay zekâ yardımcısının)
kodu tanıması, doğru çalıştırması ve aynı kurallarla değişiklik yapması için yazıldı.
Son güncelleme: 2026-12-06 (oyun mekaniği).

> Bu belgede şifre, anahtar, hesap kimliği ya da çocukla ilgili kişisel bilgi yoktur ve olmamalıdır.
> Böyle bir bilgi gerekirse Sinan'dan doğrudan iste; depoya yazma.

---

## 1. Proje ne?

"Enes BİLSEM'e Hazırlanıyor": 2-3. sınıf öğrencisi için BİLSEM tablet sınavına hazırlık uygulaması.

- Saf HTML + CSS + JavaScript. Derleme adımı, çatı (framework), paket bağımlılığı yok.
- Sorular hazır havuzdan gelmez; her soru tohumlu rastgele üreteçle (kuraldan) üretilir, ezberlenemez.
- Giriş ve buluttaki ilerleme: Firebase (Authentication + Firestore). Firebase SDK'sı `js/vendor/firebase.js` içinde tek dosya.
- Yayın: GitHub Pages, `main` dalından → `https://isinanyavuz-cmd.github.io/bilsem/`.
  `main`'e giren her şey birkaç dakika içinde canlıya çıkar. **`main` = canlı site.**
- Sınavın içeriği resmen gizlidir (MEB kılavuzu soru tipi yayımlamaz). Soru türleri gayriresmî hazırlık
  kaynaklarındaki ortak tiplere göre seçildi: matris, örüntü, analoji, farklı olan, küp, yansıma, gölge,
  katlama, şifre, eşitlik, hafıza, parça-bütün, fark bulma. Sorular okuma gerektirmemeli, dokunarak cevaplanmalı.

## 2. Başlarken

1. Sinan seni GitHub deposuna (`isinanyavuz-cmd/bilsem`) ortak çalışan (collaborator) olarak ekler; daveti kabul et.
2. Depoyu klonla: `git clone https://github.com/isinanyavuz-cmd/bilsem.git`
3. Gerekenler: Node.js 22 (testler ve araçlar için), tarayıcı. Python yalnızca `npm start` için.
4. Çalıştır:
   - `npm start` → `http://localhost:8080` (yerel sunucu, `python3 -m http.server 8080`).
   - Ya da `index.html` dosyasını doğrudan tarayıcıda aç. `file://` ile giriş modülü çalışmaz
     (CORS), ama uygulamanın geri kalanı çalışır; girişsiz deneme için aşağıdaki olayı kullan.
5. Test: `npm test` (Node'un yerleşik test koşucusu, `tests/*.test.js`, ~255 test, 1-2 dakika).

### Girişsiz deneme (tarayıcı konsolu ya da Playwright)

```js
window.dispatchEvent(new CustomEvent('bilsem:auth', { detail: {
  configured: true, user: { uid: 'test', displayName: 'Deneme', email: 'deneme@ornek.com' }, cloud: null } }));
// Sonra:
BilsemApp.startPractice('pattern');      // bölüm (tür) turu
BilsemApp.startDaily();                   // Günün Görevi
BilsemApp.startExam(0);                   // 0: 20 soruluk deneme
BilsemApp.state();                        // anlık durum
```

Node içinde soru üretmek: `const B = require('./tests/load.js'); B.generate('matrix', 2, new B.RNG(7))`.

## 3. Çalışma kuralları (önemli)

### Git ve dallar

- **İşe başlamadan önce:** `git fetch` + `git pull` ile `main`'e yetiş. `git status` ile yerel dalın
  uzaktan geride ya da önde olup olmadığına bak.
- **İş bitince:** commit et, push et, tekrar `git status`. Fark kalırsa Sinan'a söyle.
- `node tools/sync-kontrol.js` birden çok bilgisayarın depo durumunu karşılaştırır (`--cek` güvenliyse
  yalnız fast-forward çeker). Durum dosyalarını yalnız `sync-durum` dalına yazar, `main`'e dokunmaz.
- Doğrudan `main`'e push etme. Her iş kendi dalında yapılır ve **Pull Request** ile `main`'e girer.
  PR birleşince site güncellenir; birleştirmeye Sinan karar verir.
- CI: `.github/workflows/test.yml` ("Testler") her PR'da ve `main`'e her girişte `npm test` çalıştırır. Kırmızıyken birleştirme.
- İki kişi aynı dosyalara dokunabilir (özellikle `js/app.js`, `js/core.js`, `css/style.css`, `index.html`).
  PR'ı açmadan önce `main`'i dalına al; çakışma olursa çöz, `node tools/surum.js` çalıştır, testi geçir.

### Sürüm damgası (her CSS/JS değişikliğinde zorunlu)

- `node tools/surum.js` → `index.html`, `denetim.html`, `yonetici.html` içindeki CSS/JS adreslerine içerik
  damgası (`js/app.js?v=1a2b3c4d`) ve `index.html`'deki `<div id="app" data-surum="…">` içine **sürüm kodu** basar.
- Unutulursa `tests/surum.test.js` kırılır.
- Sürüm kodu ana sayfanın altında görünür. Her push/birleştirmeden sonra bu kodu Sinan'a yaz; Sinan sayfadaki
  kodla karşılaştırıp canlı sitenin güncellendiğini anlar. (Tarayıcı eski kopyayı gösteriyorsa sayfayı yenilemek yeter;
  `sw.js` önce ağdan ister.)
- Belge ya da görsel gibi CSS/JS dışı değişiklikler sürüm kodunu değiştirmez.

### Sürüm notları (kullanıcıya görünen her güncellemede)

- Notlar `js/surum-notlari.js` içinde, en yeni sürüm en üstte. Her kaydın insan için numarası (`2.5`), tarihi,
  başlığı, çocuk maddeleri (`cocuk`, Enes'e sade dille) ve veli maddeleri (`veli`, ayrıntılı) vardır.
- Yeni güncelleme: `node tools/surum.js yeni "Başlık"` en üste boş kayıt ekler (numara bir artar, tarih bugün).
  Maddeleri doldur, sonra `node tools/surum.js`. Veli maddesi boşsa ya da sıra bozuksa araç durur, test kırılır.
  Aynı gün birkaç küçük PR'ı tek sürümde toplamak serbest; o zaman yeni kayıt açmak yerine en üsttekine madde ekle.
- Çocuğa gösterilecek bir şey yoksa (yalnız veli ya da yönetici işi) `cocuk: []` bırak; o sürümde pencere açılmaz.
- Uygulama açılınca hesabın gördüğü son sürümden (`settings.gorulenSurum`, hesapla eşitlenir) yeni sürüm varsa
  "Neler yeni?" penceresi bir kez açılır (en çok 5 madde). Hiç çalışmamış yeni hesapta açılmaz.
  Ana sayfanın altındaki "Sürüm 2.5 · kod" yazısı bütün geçmişi açar; veli panelinde son üç sürümün veli notları durur.
- `node tools/surum.js` numarayı `<div id="app" data-surum="…" data-surum-no="2.5">` içine de yazar.

### Sinan'la çalışma biçimi

- Türkçe konuş, Türkçe yaz (kod içi yorumlar, commit mesajları, arayüz metinleri dâhil).
- "Soru sorma, olması gerekeni yap ve tavsiyeni söyle": geri alınabilir ürün/tasarım kararlarını kendin ver,
  kararı ve gerekçesini kısaca bildir. Geri alınması zor işler (canlı veri, hesap silme, Firebase kuralı
  yayımlama, toplu silme) için önce onay al. Sinan bazı işlerde (ör. tur yapısı) önce planı görmek istedi;
  büyük kurallarda planı önce anlat.
- Görsel tercih: Sinan kil (Canva) görünümünü seviyor; sıfırdan vektör yeniden tasarımları beğenmedi.
  Küçük düzeltme istendiğinde var olanı koru, baştan çizme.
- Değişikliği ekran görüntüsüyle göster (tablet ve telefon boyutu).

## 4. Kod yapısı

| Dosya | Ne yapar |
|---|---|
| `index.html` | Uygulamanın tek sayfası; script sırası önemlidir (`tests/load.js` aynı sırayı izler). |
| `js/core.js` | Tohumlu RNG (`B.RNG`), alanlar (`B.AREAS`), türler (`B.CATS`), bölüm sırası (`B.ORDER`), kademeler (`B.LEVELS`), soru yardımcıları (`B.Q.finish` çeldirici dengeleme), `B.generate`, `B.qKey`/`B.qSim`, `B.practiceSpecs`, `B.makeRound`. |
| `js/shapes.js` | Bütün soru/şık görsellerinin tek standardı (renkler, çizgi kalınlıkları, kil yardımcıları). |
| `js/gen-*.js` | Soru üreteçleri, `B.GEN.<tür>(rng, kademe)` olarak kaydolur. |
| `js/app.js` | Arayüz: ana sayfa, soru ekranı, sonuç, deneme, veli paneli, avatar/maskot, ödül pencereleri. |
| `js/store.js` | İlerleme kaydı (localStorage `bilsem.v3`), eski kayıt taşıma, bulutla birleştirme (`Store.merge`). |
| `js/auth.js`, `js/kullanici.js`, `js/firebase-config.js` | Giriş, kullanıcı adıyla giriş, bulut senkronu. Firebase yapılandırması herkese açıktır; güvenlik `firestore.rules` ile sağlanır. |
| `js/seviye.js` | Süre + doğruluktan seviye tahmini (veli paneli). |
| `js/analiz.js` | Veli panelindeki grafik analizi ve çocuğun haritası. |
| `js/odul.js` | Unvanlar ve rozetler (saf hesap). |
| `js/span.js` | Sayı Hafızası oyunu. |
| `denetim.html` + `js/denetim.js`, `js/denetim-bulut.js`, `css/denetim.css` | Soru denetim paneli (aşağıda). |
| `yonetici.html` + `js/yonetici.js`, `js/yonetici-giris.js` | Yönetici (veli) sayfası: hesap listesi; denetimle aynı giriş. |
| `sw.js` | Hizmet çalışanı: internetsiz açılış. |
| `firestore.rules` | Veri güvenlik kuralları (Firebase konsolunda elle yayımlanır). |
| `tools/surum.js` | Sürüm damgası. |
| `tools/galeri.html` | Bütün türleri uygulamanın CSS'iyle çizen görsel galeri. |
| `tools/tek-dosya.js` | Uygulamayı tek HTML dosyasına toplar (`--govde`: yalnız gövde). Giriş modülünü içermez. |
| `tools/analiz-ornek.js` | Analiz ekranı için sahte örnek veri (gerçek veri değil). |
| `tools/sync-kontrol.js` | Bilgisayarlar arası depo eşitliği denetimi. |

### Sayfalar arası geçiş

- Çocuğun uygulamasında (ana ekran, veli paneli) yönetici sayfalarına bağlantı yoktur.
- Yol: uygulamanın **giriş ekranına** yönetici kullanıcı adı ve şifresi yazılır → uygulama yerine **yönetici sayfası**
  (`yonetici.html`) açılır. Giriş, yönetici sayfalarının ayrı Firebase örneğinde yapılır (`js/auth.js` → `signIn`);
  çocuğun oturumu etkilenmez. Çocuk girişliyken adres çubuğuna `.../yonetici.html` yazmak da olur.
- Yönetici sayfası merkezdir: Soru denetimi, Görsel galeri ve Uygulama kartları + giriş yapanlar listesi.
  Bütün yönetici sayfalarının üst çubuğunda "Uygulamaya dön" ve öbür sayfalar bulunur.
- Veli paneli ve içindeki grafik analizi **şifresizdir** (2026-12-06, Sinan'ın isteği): ana ekrandaki "Veli paneli" düğmesi
  doğrudan açar. Çocuk da girebildiği için "Bütün ilerlemeyi sil" kutuya SİL yazılmadan çalışmaz. Eski kayıtlardaki
  `settings.pin` (şifre özeti) silinmez, sync bozulmasın diye durur ama hiçbir yerde okunmaz.
- Sayfa listesi tek yerde: `js/kullanici.js` içindeki `PAGES`. Yeni sayfa eklenince oraya (ve `tools/galeri.html` üstündeki çubuğa) yaz;
  `tests/sayfa-baglanti.test.js` denetler.

### Üreteçlerin dağılımı

| Dosya | Türler |
|---|---|
| `gen-visual.js` | pattern, matrix, analogy, odd (+ `Q.spread`) |
| `gen-spatial.js` | rotate, mirror, cubes, stack |
| `gen-sinif3.js` | fillgap, overlay, roll, view, net |
| `gen-sinif3b.js` | fold, sym, sudoku |
| `gen-number.js` | numseq, code, fruit |
| `gen-bilsem.js` | cipher, equiv |
| `gen-attention.js` | same, count, memory |
| `gen-extra.js` | shadow, machine, balance |
| `gen-logic.js` | path |
| `gen-parca.js` | parts, diff |

## 5. Türler, alanlar, bölümler

30 tür, 5 alan. Asıl (çekirdek, `core: true`) türler denemede ve Günün Görevi'nde yaklaşık iki kat sık gelir.
Bölüm sırası `B.ORDER` (alan içinde kolaydan zora):

| Alan | Bölüm sırası |
|---|---|
| Şekil (`gorsel`) | pattern, odd, sym, fillgap, matrix, analogy, overlay, stack, parts |
| Yön (`uzamsal`) | mirror, rotate, cubes, view, fold, roll, net |
| Sayı (`sayisal`) | numseq, code, machine, fruit, equiv |
| Dikkat ve Hafıza (`dikkat`) | same, count, shadow, diff, memory |
| Mantık Yürütme (`sozel`) | path, balance, sudoku, cipher |

Asıl türler: pattern, matrix, analogy, fillgap, sym, parts, odd, rotate, mirror, cubes, roll, view, fold, numseq, code, equiv, memory, shadow, cipher.
Tek bölüm sırası `B.SEQ` = `B.ORDER`'ın alan alan düz sırası: önce Şekil'in bütün bölümleri, sonra Yön, Sayı, Dikkat, Mantık.

Ayrıca ayrı bir oyun olarak **Sayı Hafızası** (`js/span.js`).

### Yeni tür eklerken kontrol listesi

1. Üreteci uygun `gen-*.js` dosyasına `B.GEN.<id> = function (rng, level) {…}` olarak yaz.
2. `B.CATS`'e ekle (`id`, `area`, `name`, `desc`, `tip`, asılsa `core: true`) ve **`B.ORDER`'a da ekle** (`B.SEQ` ondan türetilir; `tests/bolum.test.js` denetler).
3. Görselleri yalnız `js/shapes.js` yardımcılarıyla çiz; üreteçte renk kodu yazma (`tests/stil.test.js` denetler).
4. Çeldirici adayını 3'ten fazla ver ki `Q.finish` dengeleyebilsin (cevap sızıntısı, aşağıda).
5. Küçük yapı uzayı varsa `q.sim` ver (benzer soruların turda aralanması için).
6. `tests/` altına test ekle, `node tools/surum.js`, `npm test`.

## 6. Kademeler ve zorluk

- Üç kademe: 1 Kolay, 2 Orta, 3 Zor (`B.LEVELS`). Eskiden 4. kademe (En Zor) vardı, 2026-12-03'te kaldırıldı.
  Üreteçler 4. kademeyi hâlâ tanır ama uygulama istemez; eski kayıtlardaki 4. kademe Zor'a eşlenir (`store.js`).
- Kademe ayrışması kuralları (2026-12-05 denetiminden): komşu kademede birebir aynı soru < %2
  (`tests/generators.test.js` sonundaki testler). Zorluk mümkünse daha çok özellik/adım/eleme ile gelsin;
  Sinan "zorluk döndürmeden gelmesin" dedi (ör. overlay).
- **Cevap sızıntısı:** çocuk şıklara bakarak (merkezlik, öğe sayısı vb.) doğruyu tahmin edememeli.
  `Q.finish` çeldirici üçlüsünü buna göre seçer; `tests/sizinti.test.js` birleşik tahmincinin başarısını
  %60'ın altında tutar. Zayıf nokta: fold ve net ~%50.
- Zorluk dereceleri tahmindir; gerçek çocuk verisiyle henüz ayarlanmadı.
- Eşitlik (2026-12-09, ilk gerçek veriyle): Orta ve Zor üç bilinmeyenli denklem sistemiydi (kesirli oran, iki yandan şekil silme).
  Artık zorluk yerine koyma adımından gelir: Kolay tek eşitlik; Orta zincir (A = B'ler, B = C'ler, A kaç C?); Zor iki adım
  (`toplam`, `katman`, `cikar`; `meta.kind`). Bütün şekiller birim şeklin tam katı. Açıklama adım adım yerine koymayı anlatır.
  Eski sistem yalnız (uygulamada istenmeyen) 4. kademede. Denetim panelinde Eşitlik Orta/Zor soru numaraları kaydı.
- Küp Açılımı, Meyveli İşlem, Küpün Yüzünü Bul (2026-12-09, Enes'in verisiyle): Küp Açılımı'nda Orta (üç ince çeldirici) Zor'dan zordu.
  Şimdi Kolay 3 bariz yanlış, Orta 1 ince + 2 bariz, Zor yarı yarıya 3 ince çeldirici ya da renkli açılımda karşı yüz (`meta.kind` hangi/karsi);
  açıklamada yanlış şıkların üst üste binen kareleri kırmızı gösterilir. Meyveli İşlem Zor'da iki bilinmeyenli denklemler (swap, sumdiff) 4. kademeye gitti;
  Zor = ikili, kat, mix: üç bilgi satırı, sayılar en çok 6, satırlar karşılaştırılır ya da bir resim öbürünün cinsinden verilir
  (Sinan 2026-12-09: rakam basit, satır az, düşünme adımı çok). Uzun zincirler (four, geri) 4. kademede, Usta turu için bekliyor. Küpün Yüzünü Bul açıklaması komşuları resim resim sayar; Kolay bilerek 3 görünümde kaldı
  (2 görünümde cevap "resimde olmayan renk" oluyordu). Denetim panelinde bu üç türün soru numaraları kaydı.
- Kademe ayrımı (2026-12-09, Grok incelemesi doğrulandı): komşu kademe testi artık 30 türün hepsine bakar. Döndürme'de resimli soru Kolay'da yalnız kil resim,
  Orta'da harf/rakam/bayrak, Zor'da iki çeyrek tur. Ayna'da saat Orta'da çeyreklerde, Zor'da ara dakikalarda. Simetriyi bozan kare Orta'da tek renk dikey/yatay,
  Zor'da çapraz ya da iki renk. Gölge'de her parametrik siluet tek kademede; Kolay'ın yarısı iki nesneli ama şıklar bambaşka nesneler (havuz 74'ten ~1500'e).
  Şekil Sayma'da sayılan en az 4 (doğru şık D'ye de gelebilsin). Denetim panelinde bu beş türün soru numaraları kaydı.
- Usta turu (2026-12-09, pilot; Sinan onayladı): `B.USTA = ['matrix', 'overlay']`. Bölümde 3 yıldız alınınca bölüm sayfasında "Usta turu" düğmesi açılır
  (`startPractice(id, false, true)`, `B.ustaSpecs`). Sorular Zor kademesi sayılır (seviye modeli 1-3 ölçeğinde kalır) ama üreticiye `{usta:true}` gider:
  Şekil Tablosu'nda xor / latin4 / latin3 (ilk ikisi başka yerde çıkmaz), Şeffaf Kâğıt'ta 2026-12-20'den beri 3x3 iki kâğıtta eksik kâğıt sorulur (`eksikKagit`; önce 5x5 üç kâğıttı).
  Yıldızı ve kilidi değiştirmez; 5'te 4 doğru (`B.USTA_PASS` %80) `cats[id].usta = 1` yazar, kartta taç etiketi çıkar. Günlük yönlendirme usta turunu da bekletir.
  Yeni türe açmak için: üreticiye üçüncü parametreyi ekle, `B.USTA` listesine yaz, teste ekle.
- Simetriyi bozan kare (Sinan 2026-12-09: "inanılmaz kolay"): Orta'da harfli dört aday ayrı satır ve sütunlarda, iki yana ikişer (eskiden aynı sütuna diziliyordu).
  Zor'da aday yok: 8x8 desen taranır, yanlış karenin satırı (dikey ayna) ya da sütunu (yatay ayna) sorulur (`meta.sor`, `meta.no`); çapraz eksenli bozan kare kalktı.
  Şimşek resminin üstü sivri çizildi (düz uç "kutuya sığmamış" gibi görünüyordu) ve Döndürme/Ayna resim listesinden (FACING) çıkarıldı.

## 7. Tur yapısı ve bölüm kilidi

- Alıştırma ve Günün Görevi turu varsayılan 5 soru (`B.ROUND_N`; veli panelinden 5/7/10).
- Bir turda aynı soru (`B.qKey`) iki kez çıkmaz; benzer soru (`B.qSim`) mümkün olduğunca aralanır (`B.makeRound`).
- Bütün alanlar tek sırada ilerler (`B.SEQ`, 2026-12-06): en başta yalnız 1. bölüm (Şekil'in ilki) açık, gerisi kilitli;
  bir bölüm geçilince sıradaki tek bölüm açılır. Sıra alan alandır: Şekil biter, Yön başlar, sonra Sayı, Dikkat, Mantık. Ana sayfada kartlar alanlara göre gruplu, numara
  tek sıradaki yer; yalnız bir kart "Sıradaki" (`B.nextToPlay`).
- Geçiş: eski kuralda (her alanın ilki açık) açık olup geçilmemiş bölümler kayıtta bir kez `eskiAcik` listesine yazılır
  ve açık kalır (`sira: 1` geçişin yapıldığını gösterir; hiç ilerlemesi olmayan kayıt listeyi boş alır).
  `B.catOpen(cats, id, eskiAcik)`.
- Kademe seçimi yok: her bölüm tek tur ve zorluk tura dağıtılır
  (`B.practiceSpecs`): 5 soru = 1 Kolay + 2 Orta + 2 Zor (7 soru 1-3-3, 10 soru 2-4-4).
- Uyarlanır tur (2026-12-06): türdeki son 10 cevapta (en az 5 cevap) doğru oranı %60 altıysa 2-2-1, %85 üstüyse 1-1-3
  (`B.mixFor`, `B.MIX`). Hedef bant %70-85. Geçme kuralı (5'te 3) değişmez.
- Yıldız: 5 soruda 3/4/5 doğru = 1/2/3 yıldız (`B.PASS = 0.6`). 5'te 3 doğru sıradaki bölümü açar
  (`B.catStar`, `B.catPassed`, `B.catOpen`); açılan bölüm bir daha kilitlenmez.
- Kayıt: bölümün tek yıldızı `cats[id].yz` (0-3, `Store.setStar`). Eski sürümlerden kalan kademe yıldızları (`stars`)
  ve `bk`, `acik` alanları kayıtta durur ama yazılmaz; okurken `yz` bunların en büyüğüyle tamamlanır.
- Günün Görevi, deneme ve seviye tespiti kilitten etkilenmez.

### Oyun mekaniği (2026-12-06, araştırma raporundaki 10 öneri)

- **Planlı tekrar:** alıştırma, Günün Görevi ya da denemede yanlış yapılan tür kayıtta `tekrar[tür] = {from, step, at}`
  olur; yanlış gününden 1, 3 ve 7 gün sonra Günün Görevi'ne "Tekrar" etiketli soru olarak döner (aynı tür, yeni soru;
  5 soruda en çok 2). Tekrarda doğru bir sonraki adıma, üçüncü doğrudan sonra bitti (`step 3`, kayıt silinmez); yanlış
  sayacı o günden baştan başlatır. Birleştirmede en yeni `at` kazanır. `Store.miss/reviewAnswer/dueReviews/pendingReviews`.
- **Çözümlü örnek:** hiç çözülmemiş ve örneği gösterilmemiş türün ilk sorusundan önce tek ekran: tür açıklaması, ipucu,
  bir Kolay örnek soru doğru şıkkıyla ve açıklamasıyla (`introView`). "Anladım, başla" ya da "Atla"; kayıtta `tanit[tür]=1`.
  Denemede çıkmaz. Eski hesapta çözülmüş türlerde çıkmaz.
- **Süreç övgüsü:** doğruda "Kuralı yakaladın!", "Dikkatli baktın!"; zor soruda "Zor soruydu, vazgeçmedin!".
  Yanlışta ceza dili yok. Sonuç başlıkları "Emeğine sağlık!", "Dikkatli çalıştın!" vb.
- **Günlük hedef ve mola:** ana sayfada "Bugünkü hedef: Günün Görevi + 1 bölüm turu" şeridi (`days[gün].tur`).
  Her turun süresi `days[gün].sure`'ye (saniye, tur başına en çok 30 dk) eklenir; gün 20 dakikanın katını geçince sonuç
  ekranında nazik "Mola zamanı!" kartı. Engel yok.
- **Haftalık hedef:** gün serisi yerine "bu hafta N / 4 gün" (hafta pazartesi başlar, `U.HAFTA_HEDEF`, `U.weekCount`,
  `U.weeksMet`). Ana sayfadaki 7 gün şeridi bu haftayı gösterir. Seri rozetleri (`seri3/7/14`, kimlikler aynı) artık
  "haftalık hedefi 1/4/8 kez tuttur"; eskiden kazanılanlar durur. `Store.streak()` hâlâ var ama arayüzde kullanılmıyor.
- **Keşif bileti:** geçilen her 3 bölüm 1 bilet (`Store.biletKazanilan/biletVar/biletKullan`, kayıt `bilet {n, ids}`).
  Kilitli bölüm penceresinden biletle o bölümün bir turu oynanır; keşif turu yıldız vermez, kilidi açmaz, sırayı değiştirmez.
- **Yönlendirme (2026-12-09, Sinan: "Günün Görevi ve deneme Enes'in keyfine kalmasın"):** `Store.gunIsi()` günün ilk işini
  söyler: `'gorev'` (Günün Görevi yapılmamış), `'deneme'` (deneme günü) ya da `null`. İlk iş bitmeden bölüm turu başlamaz
  (kart soluk, pencere "Önce Günün Görevi" / "Bugün deneme günü" der); ana sayfada o kart "Bugünün ilk işi" etiketiyle çerçevelenir.
  Deneme günü deneme Günün Görevi'nin yerine geçer. İlk çalışma gününde uygulanmaz. Veli panelinde "Günlük yönlendirme: Açık/Kapalı"
  (`settings.yonlendir`, varsayılan açık). Günün Görevi'nde tekrar payı 5 soruda en çok 3; zorlanılan tür 4 kata kadar sık gelir.
- **Deneme sıklığı:** `Store.denemeDurum()`: ilk çalışma gününden 14 gün sonra ya da bütün bölümler geçilince açılır, sonra
  3 günde bir (`U.DENEME_ARA`) yalnız kısa deneme. Veli panelinde "Deneme sınırı: Açık/Kapalı" (`settings.denemeSinir`, varsayılan açık); kapalıyken eski davranış.
- **İpucu:** alıştırma ve Günün Görevi'nde soru altında "İpucu" düğmesi türün `tip` metnini açar. Yıldızı düşürmez;
  cevap geçmişine 4. öğe `1` yazılır ve seviye modeli o doğruyu yarım puan sayar (`js/seviye.js credit`). Denemede yok.
- **Veli paneli:** en üstte "Doğru kullanım" kartı (günde 15-20 dk, haftada 4-5 gün, amaç biçimi tanımak, somut ödüle
  bağlamama, kaygı işaretleri), bugünkü süre ve tekrar bekleyen türler.

## 8. Deneme sınavı

- Sıklık sınırı (veli kapatabilir): ilk 2 hafta ya da bölümler bitene kadar kapalı, sonra 3 günde 1 kısa deneme; deneme günü zorunlu ilk iş (yukarıda, yönlendirme).
- 20/40/60 soru, soru başına 60 sn (son 10 sn geri sayım), süre bitince otomatik geçiş, geri dönüş yok.
- Süre bitince seçili şık geçerli sayılır. X ile çıkış onay ister; o ana kadarki cevaplar tür istatistiğine yazılır
  ama deneme tamamlanmış sayılmaz.
- Asıl türler ağırlıklı (~%90). Görsel hafıza resmi 6 sn.
- Cevaplar yalnız sınav bitince, sonuç ekranındaki incelemede görünür. Denemede ödül/kutlama gösterilmez.

## 9. Ödül sistemi (`js/odul.js`)

- Unvanlar toplam yıldıza göre (eşikler 0/6/15/30/50/80/120/170); avatar çerçevesinin rengi unvanla değişir (`.rank-N`).
- 19 rozet; kayıtta `data.badges {id: gün}`, `Store.award()` verir. Rozet görselleri `app.js` içinde tam yolla yazılır
  (tek dosya gömmesi yolu düz metin olarak arar; yolu parçalayıp birleştirme).
- Kurallar: ödül cezasızdır, kazanılan rozet geri alınmaz, yanlışta "üst üste doğru" sayacı sessizce sıfırlanır.
- Sayaç biçimi: kesir (`n / m`) yalnız soru sayacında ("Soru 1 / 5"); yıldız her yerde ikon + sayı.

## 10. Görsel standart

- Tek adres `js/shapes.js`: `STIL`, `COLORS` ve yardımcılar (tile, board, block, arrow, Grid.draw, isoCube…).
  Kurallar dosyanın başındaki yorumda.
- Kil dili: ışık yukarıdan, her parça dudak + gövde + parlaklık, kenar siyah değil dolgunun koyusu.
  Sarı kesik çizgili kutu her yerde "cevap buraya". Deneme modunda (`html.exam-on`) süsler gizlenir.
- Gözle denetim: `tools/galeri.html?cat=pattern,matrix&lv=1,2,3&seed=7&theme=dark&exam=1&n=1`.
- Kil görseller `assets/kil/*.webp` (maskot pozları, avatarlar, alan ikonları, kupa). Canva ile üretildi.
- Kil nesne seti (2026-12-06, yeni şekiller ikinci dalga): `js/nesne.js` (`S.Obj`), emoji yerine SVG meyve, hayvan yüzü, yandan
  hayvan, eşya ve hava-doğa resimleri; renkler `S.tone` ile adla (COLORS ya da `S.MAT` malzeme tonları). `S.Obj.at/atC/opt/icon`,
  `S.Obj.pick` (aynı `clash` grubundan bir tane: kırmızı meyveler, ayı-panda, ağaç-çam). `{ sil: true }` gölge çizimi, `fillHoles`
  deliği kapanmış gölge. `S.Obj.PARAM`: parametrik siluetler (kaktüs kolu, taç sivrisi, dişli, düğme deliği, basamaklı evler).
  Meyveli işlem, ok yolu, görsel hafıza ve gölge bunu kullanır; artık emoji yok. Yeni nesne: parça listesi, 100x100 kutu.
- Dolgular: `solid`, `empty`, `stripe`, `half` (yarısı boyalı; dönüşü boyalı yarıyı da döndürür, `S.key` bunu ayırır), `dots` (benekli).
  Farkı Bul Zor'da half/dots da çıkar (ayda yarı boya yok). `S.cubes(h, s, tn, box, fn)`: fn(x, y, z) küpün `CUBE_TONES` sırası (renk
  soruda anlamlıysa). Küp sayma: merdiven (Kolay/Orta); küp görünümü: renkli üstten bakış (Kolay/Orta), şıklar düz kare ızgara ve
  doğru cevabın döndürülmüşü şık olmaz. Kural (Sinan): görünmeyen küplerin rengi sorulmaz (renkli kule sayma bu yüzden kaldırıldı).
- Üçüncü dalga 1. kısım (2026-12-06): figür `{ obj: 'gunes' }` kil nesne çizer (`S.fig/key/name` destekler). Şekil Şifresi'nde
  hava-doğa resimleri (Kolay/Orta resim -> şekil, Zor resimler kendi arasında), Şifre Çözme Kolay'da meyve/doğa tablosu.
  Desen Tamamlama'da sürekli resim (`PIC` gen-sinif3.js): şerit (Kolay), çapraz bant ve şekilli duvar kâğıdı (Orta), hedef halkaları,
  desenli duvar kâğıdı, şeritli çapraz bant (Zor). Resim `color(x, y)` işleviyle tanımlı; şık penceresi iç içe svg `viewBox` ile
  kırpılır, anahtar pencerenin 14x14 renk örneği (benzer çeldirici atılır). Parça Birleştirme'de yarım kareli parçalar (Orta/Zor,
  çeyrek üçgen ızgarası ve çözücüsü gen-parca.js) ve daire dilimi / kare + üçgen (Kolay). Yeni kil yardımcıları `S.polyBlock`,
  `S.pathBlock`. Galeri: `raw=1` tohumu aynen kullanır, `ans=1` doğru şıkkı işaretler.
- Üçüncü dalga 2. kısım: Döndürme'de (Kolay-Zor %35) kareli şekil yerine yöne bakan kil resim (`{ kind: 'obj', id }`, `S.objDraw/objKey`),
  harf ya da bayrak/L; Ayna'da 'animal' türü (yöne bakan 1-3 resim, `FACING` listesi gen-spatial.js). Katlama'da biçimli delikler
  (Kolay kare/üçgen, Orta yarım daire, Zor ok; delik `[r, c, tür]`, açılınca aynalanır, "aynalanmadan kopyalanmış" çeldiricisi).
  Simetri Orta/Zor %40 iki renkli (renk de yansır).
- Üçüncü dalga 3. kısım: Benzetme Orta/Zor'da şekli değiştiren kural ('corner': köşe sayısı bir artar, üçgen -> kare -> beşgen -> altıgen);
  Terazi Zor'da dengeli zincirde şekil grubu şıkları ("hangi grup bir A kadar ağır", `meta.groups`, anahtar 'g' + B sayısı + '|' + C sayısı).
- Yapılmadı (sonraki dalga): küp sayma "önce-sonra", üstten plan + sayılar, tangram siluetleri, desen blokları (üçgen ızgara).
- Şekil seçimi (2026-12-06, yeni şekiller ilk dalga): havuzdan şekil `S.pickShapes(rng, havuz, n)` ile seçilir; karışan çiftler
  (`S.CLASH`: beşgen-altıgen, daire-dilimli daire, ay-yarım daire, damla-kalp) aynı soruya girmez.
- Renk körlüğü: renk tek ayırt ediciyse renkler `S.pickColors` ile seçilir (`S.CB_CLASH`: kırmızı-yeşil, mavi-mor, kırmızı-turuncu
  birlikte gelmez, en çok 4 renk). Başka yerde renge ikinci ipucu eklenir: mini sudokuda her rengin sabit şekli var,
  küp yüzlerinde ve şıklarında renk işareti (`S.MARKS`, 90° dönünce değişmeyen simge), şifre çözmede Orta/Zor'da her rengin dolgusu.
- Yeni şekil araştırma raporları ve "sonraki dalga" listesi: proje dosyaları `bilsem/sekil-arastirma/<tür>.md`, PR #55 açıklaması.

## 11. Soru denetim paneli ve yönetici girişi

- `…/bilsem/denetim.html` (ana ekrandan bağlantı yok): Bölüm → Kolay/Orta/Zor → 20 soru. Adres `#tur-kademe-no`
  (ör. `#pattern-2-7`) her zaman aynı soruyu açar. Her soru için karar: uygun / kaldır / düzelt + not.
  Kararlar Firestore'a (`denetim/{tur-kademe-no}`) yazılır; soru izi (`iz`) ve metni de kayda girer, çünkü üreteç
  değişirse aynı adres başka soru gösterebilir.
- `…/bilsem/yonetici.html`: giriş yapmış hesapların listesi.
- İki sayfa da aynı **yönetici girişiyle** açılır (`js/yonetici-giris.js`). Yönetici hesabını ve şifresini Sinan yönetir;
  yetki `firestore.rules` içindeki `isAdmin()` ile verilir. Kural değişikliği Firebase konsolunda elle yayımlanır
  (depodaki dosya otomatik yayımlanmaz). Yönetici erişimi gerekirse Sinan'dan iste.
- Henüz yapılmadı: "kaldır" denen soruları oyunda elemek (üretimden sonra iz kara listedeyse atla).

## 12. Hesaplar ve veri

- Giriş: kullanıcı adı ya da e-posta (+ Google). Kullanıcı adı, arka planda sabit bir e-posta biçimine çevrilir
  (`js/kullanici.js`). **Bu biçimi değiştirme**; değişirse var olan kullanıcı adı hesapları açılmaz.
- İlerleme cihazda `localStorage`'da, girişliyken Firestore'da hesabın kendi belgesinde. Yazmadan önce
  buluttakiyle birleştirilir (yıldız/rekor en büyüğü). Kurallar her hesaba yalnız kendi belgesini okutur.
- Gerçek kullanıcı verisini test için kullanma; örnek veri için `tools/analiz-ornek.js` var.
- İki cihaz (2026-12-09): her cevap geçmişe cevap anı damgasıyla yazılır (`hist` = `[kademe, doğru, saniye, ipucu, an]`).
  `merge` aynı türde çok soru çözülen kaydı temel alır, öbür cihazda olup temelde olmayan damgalı cevapları sayaçlara ve
  geçmişe ekler (`addMissing`); aynı cevap iki kez sayılmaz. Damgasız eski cevaplar ortak sayılır. Gün sayaçları (`days`) hâlâ büyük olanı alır.
- Arka plan (2026-12-09): sayfa gizlenince (`visibilitychange`) soru süresi, deneme geri sayımı, hafıza sayaçları ve günlük
  çalışma süresi durur (`gizlen`/`gorun`, js/app.js). Tek seferlik sayaçlar `memoKur`/`memoSil` ile kurulur.
- Küp Açılımı (2026-12-09): "Hangi açılım küp olmaz?" biçimi eklendi (`meta.kind = 'olmaz'`; Orta'da %35 bariz, Zor'da üçte bir ince).
  Meyveli İşlem Zor'da cevap en az 3'tür (zincirde fark küçükse toplam sorulur), şık konumu dengeli.

## 13. Bilinen zayıf noktalar

- Zorluk dereceleri ve seviye modelinin sabitleri (`js/seviye.js`) tahmin; gerçek kullanımla ayarlanmadı.
- fold ve net türlerinde şıklardan tahmin oranı ~%50 (sınır %60).
- Ad değiştirme (hesap taşıma) gerçek Firebase'de denenmedi; eski kayıt sahipsiz kalır.
- Gerçek tablette uzun süreli kullanım testi yapılmadı.
- Tam test takımı 1-2 dakika sürüyor (parts üreteci yavaş).
- 4. kademe dalları hâlâ üreteçlerde duruyor (uygulama istemiyor). Terazi dengede-kaç, gölge döndürme, farkı bul kaç fark,
  şekil sayma boya göre ve köşegenli kare, farklı olan kayan kare Zor'a (köşegenli kare Orta'ya) taşındı; öbür türlerdekiler duruyor.

## 14. Sıradaki işler

1. 1-2 haftalık gerçek kullanım verisine göre (veli panelindeki tür bazında doğruluk/süre) kademe ve seviye ayarı.
2. Denetim panelinde "kaldır" denen soruların oyundan elenmesi.
3. Emoji nesnelerin kil görsellere çevrilmesi.
4. Görsel: gezegen haritası ana sayfa, yıldızla açılan ödüller, yeni maskot pozları.
5. Reddedilen/eklenmeyecekler: Stroop, N-Back gibi bilişsel egzersiz oyunları (sınav formatına uymuyor).
