# Hesap devri: buradan başla

Bu dosya, projeyi başka bir Claude hesabında (ya da başka bir yardımcıyla) sürdürmek için **ilk okunacak** belgedir.
Durum tarihi: 27 Aralık 2026. Durum değiştikçe bu dosyayı güncelle.

> **Depo herkese açık.** Buraya çocuğun adını, yaşını, hesap adını, başarı verisini; hiçbir şifreyi, belirteci ya da
> e-postayı yazma. Dışarıda kalanların listesi 9. bölümde.

## Okuma sırası

1. Bu dosya: güncel durum, kurallar, yarım işler.
2. [docs/DEVIR.md](docs/DEVIR.md): teknik belge (kod yapısı, türler, kademeler, üreteç yazma, veri). **Bazı yerleri eskidir**, 4. bölüme bak.
3. [YAPILANLAR.md](YAPILANLAR.md): değişiklik günlüğü.
4. [docs/devir/OKU.md](docs/devir/OKU.md): eski hesabın notları, raporlar ve galeri kayıtları.

## 1. Amaç

İlkokul çağındaki bir çocuğun BİLSEM tablet ön değerlendirmesine hazırlandığı tarayıcı uygulaması. Saf HTML, CSS ve
JavaScript; derleme yok. Sorular havuzdan gelmez, tohumlu üreteçlerle üretilir. Giriş ve bulut kaydı Firebase
(proje `bilsemehenya`), yayın GitHub Pages: <https://isinanyavuz-cmd.github.io/bilsem/>. **`main` = canlı site.**

## 2. Sinan'ın kalıcı kuralları

### Proje talimatları (yeni projenin talimat alanına aynen yapıştır)

```text
Çalışma kuralı (iş bilgisayarı senkronizasyonu): D:\Bilsem klasöründe (iş bilgisayarı) çalışan her iş başlamadan önce `git fetch` ve `git pull` ile main'e yetişmeli, bitince değişiklikler commit edilip push edilmeli. Her işin başında ve sonunda `git status` ile yerel ve uzak arasında geride/önde kalan commit olup olmadığına bakılmalı; fark varsa Sinan'a bildirilmeli. Sinan'la Türkçe konuş.

Çalışma kuralı (sürüm bilgisi): Her push'tan veya birleştirmeden sonra, sayfada yazması gereken sürüm kodunu (node tools/surum.js'in index.html'e bastığı kod) Sinan'a yaz; Sinan sayfadaki sürümle karşılaştırıp canlı sitenin güncellenip güncellenmediğini anlasın.

Çalışma kuralı (otomatik birleştirme, Sinan 2026-12-06): Sinan açıkça "birleştirme" demedikçe, testleri geçen tüm değişiklikler (PR'lar) Sinan'ın onayı beklenmeden otomatik olarak main'e birleştirilir. Birleştirdikten sonra sürüm kodu Sinan'a bildirilir.
```

### Konuşmalarda verdiği kalıcı istekler

- "Bana sorular sorma, olması gerekenleri ve tavsiyeleri ver." Geri alınabilir kararı kendin ver, gerekçesini kısaca yaz,
  işi yürüt. Geri alınması zor işte (canlı veri, silme, Firebase kuralı yayımlama) önce onay al.
- Tur yapısı, kilit, ilerleme gibi büyük kurallarda **önce planı anlat**, sonra yap.
- İşe göre model seç: mekanik iş ucuz modelle, kod güçlü modelle (Sinan "opus yazsın" dedi).
- Zorluk döndürmeden, hesap yükünden ya da satır sayısından değil, **düşünme adımından** gelsin.
- Mola konusuna karışma. "Nasıl oynanır" ekranı ve yeni ekran ekleme.
- Stroop, N-Back gibi bilişsel egzersizler eklenmeyecek.

Ürün, içerik ve görsel kararların tam listesi: [hafiza-kararlar.md](docs/devir/hafiza-kararlar.md).

## 3. Şu anki durum

| | |
|---|---|
| Sürüm | **3.12** (kod ana sayfanın altında yazar) |
| `main` | Son kod değişikliği Sürüm 3.12 (Günün işi ikinci aşama) |
| Testler | 444 test: 441 geçti, 3 atlandı (atlananlar eskiden beri), 27 Aralık'ta çalıştırıldı |
| Yayın | `main` için son "Testler" ve Pages çalışmaları başarılı. Canlı sayfa bulut ortamından açılamıyor, gözle bakılmadı |
| Zamanlanmış iş | yok |

**İkinci aşama bölümü (Sürüm 3.11, 2 Ocak 2027):** ana sayfada, günün işinin altında her zaman açık bir bölüm.
Araştırma ve tasarım [docs/ikinci-asama.md](docs/ikinci-asama.md)'de.

- 10 etkinlik `js/ikinci.js`'te (`Bilsem.IKI`, üreteçler `Bilsem.GEN2`), kelime ve bilgi havuzu `js/ikinci-veri.js`'te.
  `B.CATS` ve `B.GEN`'e **girmez**; cevaplar `data.iki` altında ayrı tutulur (`Store.ikiCevap`, `ikiYildiz`, `ikiHiz`).
  Seviye, deneme planı, planlı tekrar, bilet ve günün işi etkilenmez.
- Dinleme etkinlikleri (`q.dinle`) metni tarayıcının sesli okumasıyla bir kez okur; ses yoksa yazıyla gösterir.
  Gerçek tablette ses denenmedi (bulut ortamında ses yok).
- **Günün programı (Sürüm 3.12, Sinan 2 Ocak 2027):** günün işi 3 ayrı ikinci aşama etkinliği (`Store.ikiGun`,
  `days[gün].ik`). Anahtar `StoreUtil.IKI_PROGRAM` (`js/store.js`, şimdi `true`); `false` yapılınca aşağıdaki yalnız
  deneme programı aynen geri gelir. Deneme isteğe bağlı, Telafi Turu yok. Birinci aşama bölümleri günün işi bitince açılır.
- Uygulama ikinci aşama ekranıyla açılır; birinci aşama ayrı ekran, sayfanın altındaki düğmeyle gidilir (`asama`, `js/app.js`).
- Testlerde `tests/load.js` bayrağı kapatır (eski program testleri aynen geçsin); yeni program `tests/ikinci-program.test.js`'te.

**Önceki program (22 Aralık - 2 Ocak, `IKI_PROGRAM = false` iken):** 30 dakika deneme → Telafi Turu → sırayla Usta turları.

- Anahtar: `StoreUtil.YALNIZ_DENEME` (`js/store.js`, şimdi `true`). `false` yapılınca eski program (Bugünün yolu, Günün
  Görevi) geri gelir. **Sınavdan sonra eski programa dönmek için bu bayrak yeter.**
- 30 dakika (`GUN_DK`) yalnız denemede geçen süredir. Denemeler 20/40/60 soru, soru başına 60 saniye, sayısı sınırsız.
- Sınav Provası: deneme penceresinin en üstünde, son cevaplara göre seçilen 60 soru (`Store.provaPlan`).
- Telafi Turu: yanlış ve boş sorularla aynı türden yeni sorular, en çok 10, tür başına en çok 2. Süresi 30 dakikaya katılmaz.
- Usta sırası: Usta'sı olan 18 tür, bölüm sırasıyla; liste bitince baştan. Kartta yapılmış tur mor "Usta";
  yapılmamış ya da son denemesi yarım kalmış tur beyaz "Usta turu açık" (`Store.ustaCozulen`, Sürüm 3.8).
- Sınav günü deneme verilmez; bunun için veli panelindeki **Sınav günü** alanı dolu olmalı (dolu mu, doğrulanmadı).

## 4. docs/DEVIR.md'de eskimiş yerler

| Bölüm | Orada yazan | Doğrusu |
|---|---|---|
| 2 | ~255 test | 441 test |
| 3 | Birleştirmeye Sinan karar verir | Testi geçen PR otomatik birleşir (6 Aralık kuralı) |
| 5 | 30 tür | 31: Sayı alanı artık `numseq, code, span, machine, fruit, equiv` |
| 6 | Usta pilotu | `B.USTA` 18 tür: matrix, overlay, stack, parts, diff, code, path, span, sudoku, same, balance, sym, analogy, pattern, fillgap, cubes, fold, cipher. `memory` bekliyor. Geçme 5'te 4 |
| 7-8 | Günün Görevi öncelikli, deneme aralıklı, `denemeSinir` ayarı | 3. bölümdeki program; deneme sınırı kaldırıldı |
| 7 | Çözümlü örnek ekranı | Kapalı (`COZUMLU_ORNEK = false`) |
| 10 | Kil görünümü | Varsayılan stil **kâğıt kesme** (`VARSAYILAN_STIL = 'kagit'`, `js/app.js`); her oyuna tek şekil grubu (`S.GRUP`) |
| 14 | Emoji nesnelerin çevrilmesi | Yapıldı |

README'deki Günün Görevi ve deneme anlatımı da eski programa göredir.

## 5. Açık PR'lar ve dallar

| Yer | Ne | Tavsiye |
|---|---|---|
| PR 1 `claude/awesome-cray-1cdhje` | 2./3. sınıf seçici (24 Kasım) | 25 Aralık'ta kapatıldı (Sinan onayladı), birleşmedi |
| PR 2 `claude/project-thread-n4dpjm` | Mat kil 3D görünüm | 25 Aralık'ta kapatıldı (Sinan onayladı), birleşmedi. Stil referans resimleri ve `kil-onizleme.html` proje dosyalarında: `bilsem/dal-temizligi/` |
| PR 14, 43, 76 | Birleşmeden kapandı | 76 (günlük program) yerini 3. bölümdeki programa bıraktı |
| `claude/serene-dirac-hobsri`, `gorsel-stil-yenileme` ve `main`'in ilerisinde görünen öbür 17 dal | Birleşmiş (squash) ya da bırakılmış iş | Sinan silinmesini onayladı (25 Aralık). Bulut oturumu silemedi (403); duruyorlarsa Sinan'ın bilgisayarından silinir. Liste ve git yedeği: proje dosyaları `bilsem/dal-temizligi/` |
| Öbür dallar | `main`'de olmayan commit'leri yok | Silinebilir |

Bekleyen açık PR yok (25 Aralık). Açık issue yok.

**Commit edilmemiş iş:** Bu belgeler hazırlanırken bakılan bulut kopyasında yoktu. Sinan'ın bilgisayarlarındaki (`D:\Bilsem` ve ikinci bilgisayar) durum
buradan görülemedi; bilinen son hâl 30 Kasım'da `main` ile eşitti. Her birinde şunu çalıştır:

```text
git fetch
git status
node tools/sync-kontrol.js
```

Betik `sync-durum` dalına yalnız o bilgisayarın durumunu yazar; dal henüz yok, ilk çalıştırmada oluşur.

## 6. Yarım işler ve Sinan'dan bekleyenler

**Sinan'ın yapması gerekenler**

1. `main`'in ilerisinde görünen 19 dal silindi mi, bak (5. bölüm).
2. Veli panelinde "Sınav günü" dolu mu, bak.
3. Depoda önceden kalan kişisel bilgi (9. bölüm, son madde): temizlik işi başlatılsın mı? (Tavsiye: evet.)
4. Denemede baştan itibaren ince süre çubuğu olsun mu? Şimdi yalnız son 10 saniye görünür. Karar gelmeden değiştirme.

**Başlanmış ya da kararı verilmiş, bitmemiş işler**

- "Kaldır" denen soruların (`denetim.html`) ve şekillerin (`sekiller.html`) oyundan çıkarılması. Kararlar Firestore
  `denetim` koleksiyonunda; Claude okuyamaz, Sinan sayfadaki **Kararları kopyala** ile metni verir.
  5 Aralık'taki soru kararlarının kopyası: [denetim-kararlari-2026-12-05.json](docs/devir/denetim-kararlari-2026-12-05.json).
- Seviye modeli sabitleri (`js/seviye.js`), %60/%85 eşikleri ve yeni Usta soruları gerçek kullanımla ayarlanmadı.
  Şekil Şifresi Usta'daki özellik sorusu 21 Aralık 19:53'te yeniden yazıldı; ölçümde yalnız sonrasına bak.
- Hiç denenmeyenler: gerçek tablet ve Safari (desen içi resimler), yönetici sayfaları gerçek yönetici girişiyle,
  ad değiştirme gerçek Firebase'de.
- `firestore.rules` içindeki `YONETICI_UID` yer tutucudur. Yayındaki kurallar Firebase konsolunda; **dosyayı olduğu gibi
  yayımlama**, yönetici erişimi kapanır.
- `fold` ve `net` sorularında şıklardan tahmin oranı yaklaşık %50 (şans %25).

## 7. Sıradaki işler (öneri sırası)

1. Olay kaydından Usta sorularının doğruluk ve süresine bak; zorlayan ya da fazla kolay olanı ayarla.
2. Kişisel bilgi temizliği (9. bölüm).
3. "Kaldır" kararlarını uygula.
4. Sınavdan sonra `YALNIZ_DENEME`'yi kapat, seviye sabitlerini gerçek veriyle ayarla.
5. Şekil fikirleri: aynada kıvrık ok, Eşitlik'te şekil grubu şıkları, desen blokları, küpte önce/sonra ve üstten plan,
   Şekil Tablosu'nda şekil değiştiren kural. Kaynak: `docs/devir/raporlar/sekil-arastirma/`.
6. Görsel fikirler: gezegen haritası ana sayfa, unvanla açılan ödüller, yeni maskot pozları.

Onaylanmamış fikirler (kendiliğinden başlama): sesli Sayı Hafızası, Hızlı Eşleme, hikâye belleği, Corsi, "Kuralı Bul".

## 8. Test ve yayın adımları

1. `git fetch`, `git pull`, yeni dal.
2. Değişikliği yap. CSS/JS değiştiyse ve kullanıcıya görünüyorsa `node tools/surum.js yeni "Başlık"` ile sürüm notu ekle
   (çocuk maddesi en çok 140 karakter).
3. `node tools/surum.js` (sürüm kodunu basar; unutulursa test kırılır).
4. `npm test` (Node 22, 3-4 dakika).
5. PR açmadan hemen önce `main`'i yeniden al; en çok `js/surum-notlari.js` çakışır.
6. PR aç. "Testler" yeşilse birleştir (Sinan "birleştirme" demediyse).
7. Pages çalışmasının bittiğine bak, **sürüm kodunu Sinan'a yaz**.

Girişsiz deneme, üreteç yazma ve öbür teknik adımlar `docs/DEVIR.md` içinde.

## 9. Yeni hesapta kurulacaklar ve depoda olmayanlar

**Bağlantılar:** GitHub (Claude GitHub uygulaması bu depoya kurulu olmalı). Görsel üretilecekse Canva; tam boy indirme için
bulut ortamının ağ izinlerine `export-download.canva.com` eklenmeli. Firebase konsoluna Sinan kendi hesabıyla girer.

**Sırlar (değerleri burada yok):**

| Ne | Nerede durur |
|---|---|
| Çocuk hesabının ve yönetici hesabının kullanıcı adı/şifresi | Sinan'da |
| Yönetici hesap kimliği | Firebase konsolu, yayındaki Firestore kuralları |
| Firebase web yapılandırması | `js/firebase-config.js` (herkese açık olması normal; koruma kurallarda) |

**Depoya konmayanlar:** çocuğun durum raporu ve ilerleme programı, gelişim verisi notları, içinde kişisel bilgi geçen uzun
Codex/Grok raporları, hesap hata taraması ve çizim kaynak dosyaları. Bunlar Sinan'a ayrıca verilen
**özel devir paketi** (`ozel-devir-paketi.zip`) içinde. Yeni projeye dosya olarak yükle, **depoya koyma**.

**Eski hesapta kalanlar:** claude.ai sayfaları ve ekran görüntüsü klasörleri. Liste: [galeriler.md](docs/devir/galeriler.md),
[gorsel-dosyalar.md](docs/devir/gorsel-dosyalar.md).

**Önceden depoda olan kişisel bilgi:** Bu devirden önceki kod ve belgelerde çocuğun adı ve bazı kişisel ayrıntılar duruyor.
Devir belgeleri kod değiştirmediği için bunlara dokunulmadı; ayrı bir temizlik PR'ı gerekir. Geçmiş commit'lerde de kalacağı bilinmeli.
