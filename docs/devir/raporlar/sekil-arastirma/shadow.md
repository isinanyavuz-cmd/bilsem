# Gölge Bulma (shadow) – Şekil araştırması

Tarih: 2026-12-06 · Kaynak kod: `js/gen-extra.js` → `B.GEN.shadow` (main, 3535471) · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün kullanılanlar

**Mekanizma:** Soru resmi emoji(ler)den oluşur; şıklar aynı emojilerin CSS ile karartılmış hâlidir (`.opt-svg.golge { filter: brightness(0) }`). Bu yüzden gölge cihazın emoji çizimiyle her zaman örtüşür.

**Nesne aileleri (62 emoji):**
| Aile | Ters çevrilebilir mi | Nesneler |
|---|---|---|
| hayvan | evet | 🐈 🐕 🐇 🐄 🐖 🐑 🐎 🐘 🐫 🐐 🐅 🐁 🐒 🦒 🦏 🦌 |
| kanatlı/su | evet | 🐓 🦆 🐦 🐢 🐟 🐬 🐌 🐊 🦅 🦢 🦜 🐋 🦈 🦎 |
| doğa | hayır | 🌳 🌲 🌴 🌵 🌷 🌻 🍄 🍎 🍐 🍓 🍌 🥕 🍇 🍒 🌽 🍁 |
| eşya | hayır | 🏠 🔑 ☕ 🎈 🚀 🎸 🔔 ⛵ 🚲 🚗 🚌 🚂 👟 🎩 👑 🧸 |

**Çeldirici türleri:** aynı aileden başka nesne (near), başka aileden nesne (far, yalnız Kolay), ters dönmüş (flip), iki nesnenin yeri değişmiş (swap), boyu küçülmüş (size).
**Kademeler:** Kolay 1 nesne · Orta 2 nesne · Zor 3 nesne + boy farkı.
**Not:** Kodda `level === 4` için "döndürülmüş gölge" dalı var; En Zor kaldırıldığından (PR #34) bu dal artık hiç çalışmıyor.

**Eksik görülen nokta:** Bütün şekiller emoji, yani gölge yalnızca dış çizgiden oluşuyor. Hazırlık kaynaklarındaki iki yaygın kurgu yok: (a) içteki beyaz boşlukların gölgede beyaz kalması, (b) bina/çatı gibi basamaklı, ölçülebilir küçük farklar. Emoji ile bu ince farklar üretilemez; parametrik SVG nesneler gerekir.

## 2. Araştırmadan çıkanlar (kısaca)

- BİLSEM hazırlık siteleri gölgeyi 12 standart tipten biri sayıyor ("Gölgesi hangisi?").
- bilsemteknik 2. sınıf örneği: **"Gölgede renkli yerler siyah olur, beyaz yerler beyaz kalır."** Yarım daireler ve kâselerden oluşan bir resim; parçalar yerinden oynamıyor. Yani soru dış çizgiyle bitmiyor, iç boşluklar da sayılıyor.
- bilsemkids 3. sınıf gölge soruları ev/çatı siluetleri üzerine: "Çatıdaki yükseklik farkını koruyan gölge hangisi?", "Evdeki bütün çıkıntıları koruyan silueti seç."
- bilsemsoru "Görsel Algı": içi boş (kontur) şeklin gölgesini, yani içi dolu hâlini bulma.
- xyzakademi gölge konusu: tek nesne + ayırt edici parça (filin hortumu, zürafanın boynu, kirpinin dikenleri, kelebeğin kanatları); orta/zor örnek nesneleri 🐘 🦒 🚁 🦋 🎸 🦔 🦩 🦂 🛸 🪁. Öğretmen notu: "Yönü kontrol edin: nesne sola dönükse gölgesi de sola bakar."
- MentalUP hazırlık kitabı: horoz resmi, şıklar leylek/tavuk/ördek/horoz siluetleri, yani **aynı aileden benzer kuşlar** çeldirici (bizdeki near ile aynı fikir).
- 1-3. sınıf matematik (WRDSB, NRICH "Shadow Play" 5-11 yaş): 3B cisimlerin (silindir, koni, küp, prizma, piramit) farklı yönlerden farklı gölge verdiği (kutu: daire ya da dikdörtgen).
- Algı araştırması (Wagemans vd. 2008, Perception 37): gündelik nesnelerin siluetten tanınması %0 ile %100 arasında değişiyor; delikleri doldurulmuş siluetler ayrıca test edilmiş. Sassi vd. 2010: büyük ölçekli ayırt edici biçimi olanlar (horoz, muz, ayakkabı, yılan) kolay; ince ayrıntısı olan ya da biçimsiz yuvarlak nesneler (testere, tarak, çöp kutusu) zor.
- Tangram siluetleri (USF ETC kartları: ayı, kanguru, deve, zürafa) çocuklara yönelik klasik siluet malzemesi.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut `S.SHAPES`/emoji ile hemen, **O** = basit yeni SVG yolu, **Z** = yeni çizim aracı gerekir.

| # | Şekil / aile | Tarif | Kademe | Çizim | Kaynak |
|---|---|---|---|---|---|
| 1 | **Delikli kil nesneler** (beyaz boşluk kalan gölge) | Simit/halka, düğme (2-4 delik), anahtar halkası, fincan kulpu, peynir dilimi, kapı (pencere boşluklu). Gölgede delikler beyaz kalır. Çeldirici: delik yok, delik sayısı farklı, delik yeri kaymış, delik şekli farklı. | Orta, Zor | O (`fill-rule="evenodd"`, kil konturu) | bilsemteknik 2. sınıf, Wagemans 2008 |
| 2 | **Basamaklı ev / şehir siluetleri** | 3-5 bloktan ev sırası: çatı tipi (üçgen, düz, kubbe), baca, kule, basamak yüksekliği. Çeldirici: bir bloğun boyu 1 basamak farklı, baca diğer tarafta, kule sivri yerine düz. | Kolay (2 blok) · Orta (3-4) · Zor (5, tek basamak farkı) | O (dikdörtgen + üçgen) | bilsemkids 3. sınıf |
| 3 | **Üst üste binmiş geometrik şekiller** | `S.SHAPES` içinden 2-3 şekil (daire+kare, yıldız+üçgen) kısmen örtüşür; gölge birleşik dış çizgi. Çeldirici: bir parça kaymış, döndürülmüş, başka şekille değişmiş. | Kolay (2) · Orta (3) · Zor (3 + dönme) | K | hazırlık sitelerindeki şekil dili (sinav-formati-arastirma), bilsemteknik |
| 4 | **Sayılabilir çıkıntılı parametrik nesneler** | Kaktüs (1-3 kol), taç (3-5 sivri), dişli çark (6-8 diş), anahtar (2-4 diş), çatal (3-4 diş), tarak. Çeldirici: bir çıkıntı eksik/fazla ya da yeri farklı. | Orta, Zor | O | xyzakademi ("ayırt edici parça"), Sassi 2010 (ince ayrıntı zorlaştırır) |
| 5 | **Yeni emoji hayvanları (belirgin çıkıntılı)** | 🦋 kelebek, 🦀 yengeç, 🐙 ahtapot, 🦕 uzun boyunlu dinozor, 🦖 T-rex, 🦩 flamingo, 🦔 kirpi, 🐿️ sincap, 🦘 kanguru, 🐧 penguen, 🦉 baykuş, 🐝 arı | Kolay (uzak aile), Orta-Zor (yakın çiftler) | K (yalnız listeye ekleme) | xyzakademi, USF tangram kartları |
| 6 | **Yeni emoji eşyalar/taşıtlar** | 🚁 helikopter, ✈️ uçak, ⚓ çapa, ☂️ şemsiye, 🔨 çekiç, ✂️ makas, 🪁 uçurtma, 🎺 trompet, 🛴 scooter, ⏰ çalar saat, 🪑 sandalye, 🛸 uzay aracı | Kolay, Orta | K | xyzakademi |
| 7 | **İçi boş çizim → dolu gölge** | Soru resmi yalnız kontur (kil kalın çizgi), şıklar dolu siluet. Çeldirici: bir köşe farklı, ayna görüntüsü. Kolay kademeye çeşit katar. | Kolay | K (mevcut şekiller, `fill="none"`) | bilsemsoru "Görsel Algı" |
| 8 | **Tangram hayvanları** | 7 tangram parçasından kedi, kuş, tavşan, deve, kayık. Renkli parçalar → tek renk gölge. Çeldirici: bir üçgen ters dönmüş ya da yeri değişmiş. | Orta, Zor | O (7 çokgen, sabit koordinatlar) | USF ETC tangram siluet kartları |
| 9 | **3B cisimlerin gölgesi** | Silindir (daire/dikdörtgen), koni (daire/üçgen), küp (kare), üçgen prizma, kare piramit. Soru: "Bu cisim hangi gölgeyi veremez/verir?" | Zor | Z (izometrik cisim çizimi; küp çizimi var, diğerleri yeni) | WRDSB 1-3. sınıf "Shadowy Shapes", NRICH Shadow Play |
| 10 | **Meyve-sebze ikilileri (yakın siluet)** | 🍋 limon, 🥑 avokado, 🍆 patlıcan, 🌶️ biber, 🍍 ananas, 🥦 brokoli, 🍉 karpuz dilimi | Orta | K | Sassi 2010 (ananasın tırtıklı tepesi zor) |

**Kademe önerisi:** Kolay: 3, 5, 6, 7 (uzak aileler, tek nesne). Orta: 1, 2, 4, 8 (tek fark, ama belirgin). Zor: 2 ve 4'ün tek basamak / tek çıkıntı farkı, 1'in delik yeri, 9.

## 4. Karışma riskleri ve bu yaş grubu uygunluğu

- **Siluette neredeyse aynı çiftler, aynı soruda yan yana durmamalı (mevcut kuralın devamı):** 🦕/🦒 (uzun boyun), 🐿️/🐁, 🦘/🐇, 🐧/🦉 (yuvarlak gövde), 🍋/🥑/🍐, 🌶️/🥕, ✈️/🚀, 🦀/🦂 (pençeler). Bunlar ancak bilerek "Zor" çeldiricisi yapılırsa kullanılmalı.
- **Ters dönme:** ✈️ ⚓ ☂️ ⏰ 🪑 simetrik ya da neredeyse simetrik; `flip: false` olmalı. 🦩 🦔 🦘 🐿️ 🦖 🚁 🛴 🎺 yan profil, `flip: true` olabilir.
- **Emoji desteği:** 🪁 🪑 (Unicode 12-13) eski tabletlerde kutu olarak görünebilir; ✂️ ☂️ ✈️ ⚓ bazı sistemlerde metin glifine dönebilir (VS16 `️` eklenmeli). Gölge resimden üretildiği için hatalı çizim gölgeye de geçer ama "kutu" görünmesi soruyu bozar. Yeni emoji eklenmeden önce galeri aracında Android/iPad'de bakılmalı.
- **Renk körlüğü:** Gölge tek renk olduğu için risk yok. Soru resminde (özellikle 3, 8) parçalar renkle değil kontur ve gölgeyle de ayrılmalı (kil kontur zaten var).
- **Okuma:** Hepsi okumasız. 9 numara (cisim gölgesi) "veremez" olumsuz sorusu 2. sınıf için kafa karıştırıcı olabilir; "hangisi olabilir" diye sorulmalı.
- **İnce farkın görünürlüğü:** 2 ve 4'te fark en az 1 basamak = kutunun ~%10'u olmalı; daha azı tablette görünmez, şans düzeyine iner.

## 5. Uygulama notu

- 5, 6, 10 yalnız `OBJ` listesine ekleme (en ucuz, hemen yapılabilir). Ancak bunlar soruyu çeşitlendirir, zorlaştırmaz.
- 1, 2, 4, 8 asıl kazanım: emoji yerine parametrik SVG nesneler. Önerilen yol: `js/shapes.js` içine kil dilinde küçük bir "siluet nesnesi" çizici (parçalar + delikler listesi). Gölge şıkkı `.golge` filtresiyle değil, aynı yolun `fill=INK` ile çizilmesiyle üretilir; delikler `evenodd` ile beyaz kalır. Böylece çeldiriciler parametre değiştirilerek (blok boyu, diş sayısı, delik yeri) üretilir ve `Q.spread`/`Q.finish` ile denge kolay sağlanır.
- 3 (örtüşen şekiller) mevcut `S.SHAPES` ile en hızlı yapılabilecek "BİLSEM'e benzeyen" eklentidir; ilk adım olarak önerilir.
- Ölü `level === 4` döndürme dalı ya Zor'a taşınmalı (yalnız 90/180, tek nesne) ya da silinmeli.
- Yeni çeldirici adayını 3'ten fazla ver (proje kuralı), sızıntı testi (`tests/sizinti.test.js`) yeni ailelerle tekrar çalıştırılmalı.

## Kaynaklar (hepsi 2026-12-06'da açılıp okundu)

- bilsemteknik, BİLSEM soru tipleri: https://bilsemteknik.com/bilsem-sorulari
- bilsemteknik, 2. sınıf örnekleri (gölge çözümü, "beyaz yerler beyaz kalır"): https://bilsemteknik.com/bilsem-sorulari/2-sinif
- bilsemkids, 3. sınıf soruları (çatı/ev siluetleri): https://bilsemkids.com/sorular/3-sinif
- bilsemsoru, "Görsel Algı" (içi boş → içi dolu gölge): https://bilsemsoru.com/bilsem-cikmis-sinav-sorulari.html
- XYZ Akademi, BİLSEM konu anlatımı, Gölge Eşleştirme: https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/
- MentalUP BİLSEM hazırlık kitabı (horoz gölgesi örneği): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- WRDSB, Math Grades 1-3 "Shadowy Shapes": https://schools.wrdsb.ca/athome/learn/elementary-home/elementary-2/math/math-grades-1-3/investigations/shadowy-shapes/
- NRICH, Shadow Play (5-11 yaş): https://nrich.maths.org/2350
- Wagemans vd. 2008, siluet ve kontur tanıma (özet): https://dare.uva.nl/id/1558904d-e2e9-41a4-b8e5-ddcfa82ffcc1
- Sassi vd. 2010 (nesne bazında kolay/zor örnekler): https://lirias.kuleuven.be/retrieve/132742
- USF ETC tangram siluet kartları (ayı, kanguru, deve, zürafa): https://etc.usf.edu/clipart/64700/64735/64735_animals_s.htm
