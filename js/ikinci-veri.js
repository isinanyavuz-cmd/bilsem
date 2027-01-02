/* İkinci aşama (bireysel değerlendirme) hazırlığı: sözel etkinliklerin kelime ve bilgi dağarcığı.
 *
 * Bunlar çıkmış sınav sorusu değildir; MEB değerlendirme içeriğini yayımlamaz. Sorular bu listelerden her seferinde
 * yeniden kurulur (js/ikinci.js). Kaynak ve gerekçe: docs/ikinci-asama.md.
 * Yazım kuralı: KUME içinde bir kelime yalnız bir kümede geçer (tests/ikinci.test.js denetler); böylece iki doğru cevap çıkmaz.
 */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};

  /* Kümeler: ad (tekil, "İkisi de … ." cümlesine girer), ust (yakın kümeler aynı üst kümede), uyeler. */
  const KUME = [
    { id: 'meyve', ad: 'meyve', ust: 'yiyecek', uyeler: ['elma', 'armut', 'çilek', 'kiraz', 'muz', 'üzüm', 'şeftali', 'karpuz', 'portakal', 'incir'] },
    { id: 'sebze', ad: 'sebze', ust: 'yiyecek', uyeler: ['havuç', 'ıspanak', 'patlıcan', 'kabak', 'pırasa', 'lahana', 'bezelye', 'turp', 'marul', 'biber'] },
    { id: 'icecek', ad: 'içecek', ust: 'yiyecek', uyeler: ['süt', 'ayran', 'limonata', 'çay', 'şalgam', 'komposto'] },
    { id: 'evcil', ad: 'çiftlik hayvanı', ust: 'hayvan', uyeler: ['inek', 'koyun', 'keçi', 'tavuk', 'eşek', 'at', 'hindi', 'ördek'] },
    { id: 'yabani', ad: 'yabani hayvan', ust: 'hayvan', uyeler: ['aslan', 'kaplan', 'kurt', 'tilki', 'ayı', 'zürafa', 'fil', 'geyik'] },
    { id: 'bocek', ad: 'böcek', ust: 'hayvan', uyeler: ['karınca', 'arı', 'sinek', 'çekirge', 'uğur böceği', 'kelebek'] },
    { id: 'kus', ad: 'kuş', ust: 'hayvan', uyeler: ['serçe', 'kartal', 'leylek', 'baykuş', 'güvercin', 'martı', 'karga'] },
    { id: 'balik', ad: 'deniz canlısı', ust: 'hayvan', uyeler: ['hamsi', 'yunus', 'ahtapot', 'balina', 'denizatı', 'yengeç'] },
    { id: 'kara', ad: 'kara taşıtı', ust: 'tasit', uyeler: ['otobüs', 'kamyon', 'bisiklet', 'tren', 'traktör', 'motosiklet', 'otomobil'] },
    { id: 'deniz', ad: 'deniz taşıtı', ust: 'tasit', uyeler: ['gemi', 'kayık', 'vapur', 'yelkenli', 'denizaltı', 'sandal'] },
    { id: 'hava', ad: 'hava taşıtı', ust: 'tasit', uyeler: ['uçak', 'helikopter', 'balon', 'roket', 'planör'] },
    { id: 'giysi', ad: 'giysi', ust: 'esya', uyeler: ['gömlek', 'kazak', 'pantolon', 'etek', 'mont', 'atkı', 'eldiven', 'çorap'] },
    { id: 'mobilya', ad: 'mobilya', ust: 'esya', uyeler: ['masa', 'sandalye', 'koltuk', 'dolap', 'yatak', 'sehpa', 'kitaplık'] },
    { id: 'mutfak', ad: 'mutfak eşyası', ust: 'esya', uyeler: ['tencere', 'tava', 'kaşık', 'çatal', 'tabak', 'bardak', 'kepçe', 'süzgeç'] },
    { id: 'okul', ad: 'okul eşyası', ust: 'esya', uyeler: ['kalem', 'silgi', 'defter', 'cetvel', 'kalemtıraş', 'pergel', 'boya kalemi'] },
    { id: 'alet', ad: 'tamir aleti', ust: 'esya', uyeler: ['çekiç', 'testere', 'tornavida', 'pense', 'matkap', 'keser'] },
    { id: 'telli', ad: 'telli çalgı', ust: 'calgi', uyeler: ['gitar', 'keman', 'saz', 'ut', 'arp', 'kanun'] },
    { id: 'nefesli', ad: 'üflemeli çalgı', ust: 'calgi', uyeler: ['flüt', 'ney', 'zurna', 'kaval', 'trompet', 'mızıka'] },
    { id: 'vurmali', ad: 'vurmalı çalgı', ust: 'calgi', uyeler: ['davul', 'tef', 'darbuka', 'zil', 'bateri'] },
    { id: 'meslek', ad: 'meslek', ust: 'insan', uyeler: ['doktor', 'öğretmen', 'aşçı', 'pilot', 'terzi', 'marangoz', 'çiftçi', 'itfaiyeci', 'mimar'] },
    { id: 'akraba', ad: 'akraba', ust: 'insan', uyeler: ['teyze', 'amca', 'dayı', 'hala', 'dede', 'nine', 'kuzen', 'torun'] },
    { id: 'organ', ad: 'vücudumuzun bir parçası', ust: 'insan', uyeler: ['kalp', 'mide', 'akciğer', 'diz', 'dirsek', 'omuz', 'bilek', 'kulak'] },
    { id: 'mevsim', ad: 'mevsim', ust: 'zaman', uyeler: ['ilkbahar', 'yaz', 'sonbahar', 'kış'] },
    { id: 'ay', ad: 'ay adı', ust: 'zaman', uyeler: ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'] },
    { id: 'gun', ad: 'gün adı', ust: 'zaman', uyeler: ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'] },
    { id: 'hava_olayi', ad: 'hava olayı', ust: 'doga', uyeler: ['yağmur', 'kar', 'dolu', 'sis', 'rüzgâr', 'fırtına', 'çiy'] },
    { id: 'yeryuzu', ad: 'yeryüzü şekli', ust: 'doga', uyeler: ['dağ', 'ova', 'vadi', 'tepe', 'yayla', 'ada', 'göl', 'ırmak'] },
    { id: 'gok', ad: 'gökyüzünde görülen bir şey', ust: 'doga', uyeler: ['Güneş', 'Ay', 'yıldız', 'bulut', 'gökkuşağı', 'kuyruklu yıldız'] },
    { id: 'spor', ad: 'spor', ust: 'oyun', uyeler: ['futbol', 'yüzme', 'güreş', 'basketbol', 'voleybol', 'tenis', 'okçuluk'] },
    { id: 'sekil', ad: 'geometrik şekil', ust: 'okul', uyeler: ['üçgen', 'kare', 'daire', 'dikdörtgen', 'beşgen', 'altıgen'] },
    { id: 'duygu', ad: 'duygu', ust: 'insan', uyeler: ['sevinç', 'korku', 'öfke', 'üzüntü', 'şaşkınlık', 'merak', 'heyecan'] },
    { id: 'tat', ad: 'tat', ust: 'duyu', uyeler: ['tatlı', 'ekşi', 'acı', 'tuzlu'] },
    { id: 'yapi', ad: 'yapı', ust: 'yer', uyeler: ['ev', 'okul', 'hastane', 'köprü', 'kule', 'cami', 'apartman', 'fabrika'] },
    { id: 'olcu', ad: 'ölçme aracı', ust: 'esya', uyeler: ['terazi', 'termometre', 'metre', 'saat', 'kronometre', 'baskül'] },
  ];

  /* Benzetme ilişkileri: "A için B neyse, C için ?" Her çift aynı ilişkiyi taşır; bir kelime bir ilişkide bir kez. */
  const ILISKI = [
    { id: 'yavru', soz: 'yavrusu', cift: [['inek', 'buzağı'], ['koyun', 'kuzu'], ['at', 'tay'], ['tavuk', 'civciv'], ['keçi', 'oğlak']] },
    { id: 'yuva', soz: 'yaşadığı yer', cift: [['arı', 'kovan'], ['kuş', 'yuva'], ['at', 'ahır'], ['tavuk', 'kümes'], ['köpek', 'kulübe'], ['balık', 'su'], ['aslan', 'in']] },
    { id: 'alet', soz: 'kullandığı araç', cift: [['ressam', 'fırça'], ['marangoz', 'testere'], ['terzi', 'iğne'], ['berber', 'makas'], ['aşçı', 'kepçe'], ['çiftçi', 'traktör'], ['balıkçı', 'olta'], ['yazar', 'kalem']] },
    { id: 'yer', soz: 'çalıştığı yer', cift: [['öğretmen', 'okul'], ['doktor', 'hastane'], ['aşçı', 'mutfak'], ['pilot', 'uçak'], ['çiftçi', 'tarla'], ['kaptan', 'gemi'], ['garson', 'lokanta'], ['eczacı', 'eczane']] },
    { id: 'zit', soz: 'zıttı', cift: [['sıcak', 'soğuk'], ['uzun', 'kısa'], ['gece', 'gündüz'], ['dolu', 'boş'], ['hızlı', 'yavaş'], ['ağır', 'hafif'], ['açık', 'kapalı'], ['ıslak', 'kuru'], ['kalın', 'ince'], ['erken', 'geç']] },
    { id: 'parca', soz: 'parçası olduğu şey', cift: [['tekerlek', 'araba'], ['yaprak', 'ağaç'], ['sayfa', 'kitap'], ['parmak', 'el'], ['kanat', 'kuş'], ['pencere', 'ev'], ['tuş', 'piyano'], ['yelken', 'tekne']] },
    { id: 'is', soz: 'yaptığı iş', cift: [['makas', 'kesmek'], ['kalem', 'yazmak'], ['süpürge', 'süpürmek'], ['göz', 'görmek'], ['kulak', 'duymak'], ['burun', 'koklamak'], ['kürek', 'kazmak'], ['iğne', 'dikmek']] },
    { id: 'urun', soz: 'verdiği şey', cift: [['arı', 'bal'], ['inek', 'süt'], ['tavuk', 'yumurta'], ['koyun', 'yün'], ['ağaç', 'meyve'], ['bulut', 'yağmur'], ['Güneş', 'ışık'], ['soba', 'ısı']] },
  ];

  /* Zıt anlam: [kelime, zıttı] */
  const ZIT = [['sıcak', 'soğuk'], ['büyük', 'küçük'], ['uzun', 'kısa'], ['dolu', 'boş'], ['hızlı', 'yavaş'], ['ağır', 'hafif'], ['açık', 'kapalı'], ['ıslak', 'kuru'],
    ['kalın', 'ince'], ['erken', 'geç'], ['temiz', 'kirli'], ['yeni', 'eski'], ['genç', 'yaşlı'], ['zengin', 'yoksul'], ['güçlü', 'zayıf'], ['yakın', 'uzak'],
    ['karanlık', 'aydınlık'], ['sert', 'yumuşak'], ['tatlı', 'acı'], ['geniş', 'dar'], ['derin', 'sığ'], ['cesur', 'korkak'], ['çalışkan', 'tembel'], ['cömert', 'cimri'],
    ['doğru', 'yanlış'], ['başlangıç', 'bitiş'], ['giriş', 'çıkış'], ['soru', 'cevap'], ['dost', 'düşman'], ['savaş', 'barış'], ['kolay', 'zor'], ['ucuz', 'pahalı'],
    ['sessiz', 'gürültülü'], ['alçak', 'yüksek'], ['keskin', 'kör'], ['taze', 'bayat'], ['ham', 'olgun'], ['aç', 'tok'], ['az', 'çok'], ['iç', 'dış']];

  /* Eş anlam: [kelime, eş anlamlısı] */
  const ES = [['hediye', 'armağan'], ['siyah', 'kara'], ['beyaz', 'ak'], ['yıl', 'sene'], ['cevap', 'yanıt'], ['doktor', 'hekim'], ['kelime', 'sözcük'], ['kalp', 'yürek'],
    ['misafir', 'konuk'], ['yaşlı', 'ihtiyar'], ['fakir', 'yoksul'], ['rüzgâr', 'yel'], ['sınav', 'imtihan'], ['hikâye', 'öykü'], ['görev', 'vazife'], ['hatıra', 'anı'],
    ['şehir', 'kent'], ['sonbahar', 'güz'], ['elbise', 'giysi'], ['sahil', 'kıyı'], ['nehir', 'ırmak'], ['deprem', 'zelzele'], ['örnek', 'misal'], ['hayat', 'yaşam'],
    ['fikir', 'düşünce'], ['rüya', 'düş'], ['millet', 'ulus'], ['vatan', 'yurt'], ['tabiat', 'doğa'], ['isim', 'ad'], ['faydalı', 'yararlı'], ['küçük', 'ufak'],
    ['büyük', 'iri'], ['kırmızı', 'al'], ['öğrenci', 'talebe'], ['okul', 'mektep'], ['dilek', 'istek'], ['sorun', 'mesele'], ['acele', 'ivedi'], ['kuvvet', 'güç'],
    ['mutlu', 'sevinçli'], ['üzgün', 'kederli'], ['cesur', 'yürekli'], ['yardım', 'destek'], ['tören', 'merasim'], ['uzak', 'ırak'], ['barış', 'sulh'], ['özgür', 'hür']];

  /* Tanım: [kelime, tanımı]. Tanımlar birbirinden açıkça ayrılır. */
  const TANIM = [
    ['ada', 'dört yanı suyla çevrili kara parçası'], ['yarımada', 'üç yanı suyla çevrili kara parçası'], ['çöl', 'çok az yağmur alan, kumluk geniş yer'],
    ['orman', 'ağaçların sık ve bol olduğu geniş alan'], ['pusula', 'yönleri bulmaya yarayan araç'], ['harita', 'bir yerin kâğıt üzerine küçültülerek çizilmiş resmi'],
    ['takvim', 'günleri, haftaları ve ayları gösteren çizelge'], ['termometre', 'sıcaklığı ölçen araç'], ['teleskop', 'uzaktaki gök cisimlerini yakın gösteren araç'],
    ['mikroskop', 'gözle görülmeyecek kadar küçük şeyleri büyüten araç'], ['müze', 'eski ve değerli eserlerin sergilendiği yer'], ['kütüphane', 'kitapların okumak için bir arada tutulduğu yer'],
    ['eczane', 'ilaçların satıldığı yer'], ['liman', 'gemilerin yanaşıp durduğu yer'], ['baraj', 'suyu biriktirmek için akarsuyun önüne yapılan büyük duvar'],
    ['sera', 'bitkilerin soğuktan korunarak yetiştirildiği camlı yer'], ['mağara', 'dağın ya da kayanın içindeki büyük oyuk'], ['yanardağ', 'içinden ateş ve erimiş taş püskürten dağ'],
    ['gölge', 'ışığın önüne bir şey gelince arkasında oluşan karanlık'], ['yankı', 'sesin bir yere çarpıp geri dönmesi'], ['mıknatıs', 'demiri kendine çeken cisim'],
    ['sözlük', 'kelimelerin anlamlarını sırayla veren kitap'], ['alfabe', 'bir dilin harflerinin sıralı bütünü'], ['başkent', 'bir ülkenin yönetildiği şehir'],
    ['gökkuşağı', 'yağmurdan sonra gökte beliren renkli yay'], ['buhar', 'suyun ısınınca havaya karışan hâli'], ['fidan', 'yeni dikilmiş genç ağaç'],
    ['sürü', 'bir arada yaşayan hayvan topluluğu'], ['kuraklık', 'uzun süre yağmur yağmaması'], ['icat', 'daha önce olmayan bir şeyi ilk kez yapmak'],
    ['nesil', 'aynı yıllarda doğmuş insanların bütünü'], ['yolcu', 'bir yerden bir yere giden kimse'], ['komşu', 'evi evimize yakın olan kimse'],
    ['çığ', 'dağdan kopup yuvarlanan büyük kar kütlesi'], ['sel', 'çok yağmurdan sonra taşan suların her yeri kaplaması'], ['hasat', 'olgunlaşan ürünün tarladan toplanması'],
  ];

  /* Genel bilgi: s soru, c cevap, y yanlış şıklar (en az 3). */
  const BILGI = [
    { s: 'Güneş hangi yönden doğar?', c: 'Doğudan', y: ['Batıdan', 'Kuzeyden', 'Güneyden'] },
    { s: 'Sıcaklığı hangisiyle ölçeriz?', c: 'Termometreyle', y: ['Teraziyle', 'Cetvelle', 'Pusulayla'] },
    { s: 'Ağırlığı hangisiyle ölçeriz?', c: 'Teraziyle', y: ['Termometreyle', 'Cetvelle', 'Saatle'] },
    { s: 'Hangisi suda yaşar ama balık değildir?', c: 'Yunus', y: ['Hamsi', 'Alabalık', 'Sazan'] },
    { s: 'Bitkiler büyümek için en çok hangilerine ihtiyaç duyar?', c: 'Su ve ışığa', y: ['Tuz ve kuma', 'Rüzgâr ve taşa', 'Gürültü ve sise'] },
    { s: 'Ay, ışığını nereden alır?', c: 'Güneşten', y: ['Yıldızlardan', 'Dünyadan', 'Bulutlardan'] },
    { s: 'Hangi organımızla nefes alırız?', c: 'Akciğerlerimizle', y: ['Midemizle', 'Kalbimizle', 'Böbreklerimizle'] },
    { s: 'Kanı vücudumuza hangi organ pompalar?', c: 'Kalp', y: ['Mide', 'Akciğer', 'Beyin'] },
    { s: 'Ekmek en çok hangisinden yapılır?', c: 'Undan', y: ['Şekerden', 'Tuzdan', 'Pirinçten'] },
    { s: 'Un hangi bitkiden elde edilir?', c: 'Buğdaydan', y: ['Pamuktan', 'Çaydan', 'Ayçiçeğinden'] },
    { s: 'Kâğıt en çok neyden yapılır?', c: 'Ağaçtan', y: ['Taştan', 'Demirden', 'Camdan'] },
    { s: 'Hangisi kış uykusuna yatar?', c: 'Ayı', y: ['At', 'Güvercin', 'Koyun'] },
    { s: 'Hangisi yumurtadan çıkar?', c: 'Kaplumbağa', y: ['Kedi', 'İnek', 'Tavşan'] },
    { s: 'Bal yapan hayvan hangisidir?', c: 'Arı', y: ['Karınca', 'Kelebek', 'Sinek'] },
    { s: 'Türkiye\'nin başkenti neresidir?', c: 'Ankara', y: ['İstanbul', 'İzmir', 'Bursa'] },
    { s: 'Bayrağımızda hangi iki renk vardır?', c: 'Kırmızı ve beyaz', y: ['Mavi ve beyaz', 'Kırmızı ve sarı', 'Yeşil ve beyaz'] },
    { s: 'Yağmurdan sonra güneş açınca gökte ne görülebilir?', c: 'Gökkuşağı', y: ['Kuyruklu yıldız', 'Şimşek', 'Dolunay'] },
    { s: 'Su çok soğuyunca neye dönüşür?', c: 'Buza', y: ['Buhara', 'Kuma', 'Tuza'] },
    { s: 'Su kaynayınca neye dönüşür?', c: 'Buhara', y: ['Buza', 'Kara', 'Çamura'] },
    { s: 'Hangisi mıknatısa yapışır?', c: 'Demir çivi', y: ['Tahta kaşık', 'Cam bilye', 'Plastik tarak'] },
    { s: 'Hangisi suda yüzer?', c: 'Tahta parçası', y: ['Demir anahtar', 'Taş', 'Madenî para'] },
    { s: 'Dünya\'nın uydusu hangisidir?', c: 'Ay', y: ['Güneş', 'Mars', 'Kutup Yıldızı'] },
    { s: 'Üzerinde yaşadığımız gezegenin adı nedir?', c: 'Dünya', y: ['Mars', 'Ay', 'Güneş'] },
    { s: 'Trafik ışığında hangi renk "dur" demektir?', c: 'Kırmızı', y: ['Yeşil', 'Sarı', 'Mavi'] },
    { s: 'Yangın olunca hangisi aranır?', c: 'İtfaiye', y: ['Postane', 'Kütüphane', 'Eczane'] },
    { s: 'Hangi hayvan en uzun boyunludur?', c: 'Zürafa', y: ['Fil', 'Deve', 'At'] },
    { s: 'Karada yaşayan en büyük hayvan hangisidir?', c: 'Fil', y: ['Zürafa', 'Ayı', 'Aslan'] },
    { s: 'Hangisi bir mevsim değildir?', c: 'Bayram', y: ['Yaz', 'Kış', 'Sonbahar'] },
    { s: 'Yönümüzü bulmak için hangisini kullanırız?', c: 'Pusula', y: ['Terazi', 'Termometre', 'Büyüteç'] },
    { s: 'Dişlerimizi ne sıklıkta fırçalamalıyız?', c: 'Her gün, sabah ve akşam', y: ['Haftada bir', 'Ayda bir', 'Yalnız bayramlarda'] },
    { s: 'Kitabı yazan kişiye ne denir?', c: 'Yazar', y: ['Ressam', 'Terzi', 'Mimar'] },
    { s: 'Binaların planını kim çizer?', c: 'Mimar', y: ['Terzi', 'Eczacı', 'Aşçı'] },
    { s: 'Hangisi elektrikle çalışmaz?', c: 'Bisiklet', y: ['Buzdolabı', 'Ütü', 'Televizyon'] },
    { s: 'Süt hangi besini yapmak için kullanılır?', c: 'Peynir', y: ['Ekmek', 'Reçel', 'Makarna'] },
    { s: 'Kutuplarda hava nasıldır?', c: 'Çok soğuk', y: ['Çok sıcak', 'Hep yağmurlu', 'Hep ılık'] },
    { s: 'Hangisi geceleri avlanan bir kuştur?', c: 'Baykuş', y: ['Serçe', 'Güvercin', 'Martı'] },
    { s: 'Tırtıl büyüyünce neye dönüşür?', c: 'Kelebeğe', y: ['Arıya', 'Karıncaya', 'Örümceğe'] },
    { s: 'Kurbağa yavruyken suda nasıl yaşar?', c: 'İribaş olarak', y: ['Tırtıl olarak', 'Civciv olarak', 'Kuzu olarak'] },
    { s: 'Bir yılın ilk ayı hangisidir?', c: 'Ocak', y: ['Aralık', 'Mart', 'Eylül'] },
    { s: 'Okullar hangi mevsimde açılır?', c: 'Sonbaharda', y: ['Yazın', 'İlkbaharda', 'Kışın'] },
  ];

  /* Olay sıraları: beşer adım, her adım tek başına anlaşılır kısa cümle. */
  const SIRA = [
    ['Tohum toprağa ekilir', 'Toprak sulanır', 'Filiz topraktan çıkar', 'Fidan büyüyüp ağaç olur', 'Ağaç meyve verir'],
    ['Yumurta yuvaya bırakılır', 'Anne kuş yumurtanın üstüne yatar', 'Yumurta çatlar', 'Yavru kuş yumurtadan çıkar', 'Yavru kuş uçmayı öğrenir'],
    ['Buğday tarlaya ekilir', 'Buğday büyüyüp sararır', 'Buğday biçilir', 'Değirmende un yapılır', 'Undan ekmek pişirilir'],
    ['Gökyüzü bulutlanır', 'Yağmur yağmaya başlar', 'Yerde su birikintileri olur', 'Güneş açar', 'Su birikintileri kurur'],
    ['Sabah uyanılır', 'Yüz yıkanır', 'Kahvaltı edilir', 'Çanta alınıp evden çıkılır', 'Okula varılır'],
    ['Mektup yazılır', 'Mektup zarfa konur', 'Zarfın üstüne adres yazılır', 'Zarf posta kutusuna atılır', 'Postacı mektubu eve getirir'],
    ['Süt tencereye konur', 'Ocak yakılır', 'Süt ısınır', 'Süt kaynayıp kabarır', 'Ocak kapatılır'],
    ['Koyunun yünü kırkılır', 'Yün yıkanır', 'Yünden ip yapılır', 'İple kazak örülür', 'Kazak giyilir'],
    ['Tırtıl yumurtadan çıkar', 'Tırtıl yaprak yiyerek büyür', 'Tırtıl koza örer', 'Kozanın içinde değişir', 'Kozadan kelebek çıkar'],
    ['Diş fırçasına macun sıkılır', 'Dişler fırçalanır', 'Ağız suyla çalkalanır', 'Fırça yıkanır', 'Fırça yerine konur'],
    ['Çukur kazılır', 'Fidan çukura yerleştirilir', 'Çukur toprakla doldurulur', 'Fidana can suyu verilir', 'Fidan yaprak açar'],
    ['Kar yağar', 'Kardan büyük bir top yuvarlanır', 'Üstüne küçük bir top konur', 'Havuçtan burun takılır', 'Güneş çıkınca kardan adam erir'],
    ['Resim için kâğıt alınır', 'Kurşun kalemle çizilir', 'Boyalarla boyanır', 'Resmin kuruması beklenir', 'Resim duvara asılır'],
    ['Limonlar yıkanır', 'Limonlar sıkılır', 'Suyuna şeker ve su eklenir', 'Limonata karıştırılır', 'Limonata bardağa doldurulur'],
    ['Hava kararır', 'Sokak lambaları yanar', 'Yıldızlar görünür', 'Gece olur, herkes uyur', 'Sabah güneş doğar'],
    ['Otobüs durağına gidilir', 'Otobüs beklenir', 'Otobüs gelir', 'Otobüse binilir', 'İnilecek durakta inilir'],
    ['Kirli çamaşırlar makineye konur', 'Makine çalıştırılır', 'Çamaşırlar yıkanır', 'Çamaşırlar ipe asılır', 'Kuruyan çamaşırlar toplanır'],
    ['Kitap raftan seçilir', 'Kitabın kapağı açılır', 'İlk sayfa okunur', 'Kitap sonuna kadar okunur', 'Kitap rafa geri konur'],
    ['Hamur yoğrulur', 'Hamur açılır', 'Kurabiyeler kesilip tepsiye dizilir', 'Tepsi fırına verilir', 'Pişen kurabiyeler soğumaya bırakılır'],
    ['Balon ağıza alınır', 'Balon üflenir', 'Balon şişer', 'Balonun ağzı bağlanır', 'Balon ipinden tutulup gezdirilir'],
  ];

  /* Sözlü prova için anlama soruları: açık uçlu, veli okur. [soru, iyi bir cevabın özü] */
  const NEDEN = [
    ['Karşıdan karşıya geçmeden önce neden iki yana bakarız?', 'Araba gelip gelmediğini görmek, güvenli geçmek için.'],
    ['Yemekten önce neden ellerimizi yıkarız?', 'Ellerdeki mikroplar ağzımıza girip hasta etmesin diye.'],
    ['Kışın neden kalın giyiniriz?', 'Üşümemek, hasta olmamak için.'],
    ['Kütüphanede neden sessiz oluruz?', 'Okuyan ve çalışanları rahatsız etmemek için.'],
    ['Arabada neden emniyet kemeri takarız?', 'Ani duruşta ya da kazada yerimizden fırlamamak, korunmak için.'],
    ['Bitkileri neden sularız?', 'Bitkiler su olmadan yaşayamaz, kurur.'],
    ['Geceleri neden uyuruz?', 'Vücudumuz ve beynimiz dinlensin, ertesi gün güçlü olalım diye.'],
    ['Bulduğumuz bir cüzdanı neden sahibine vermeliyiz?', 'Bizim değil; sahibi üzülür, doğru olan geri vermektir.'],
    ['İnsanlar neden sıraya girer?', 'Herkesin hakkı korunsun, karışıklık olmasın diye.'],
    ['Süt neden buzdolabında saklanır?', 'Sıcakta çabuk bozulur; soğukta taze kalır.'],
    ['Evlerde neden pencere vardır?', 'İçeri ışık ve temiz hava girsin diye.'],
    ['Yolda neden trafik ışıkları vardır?', 'Araçlar ve yayalar sırayla geçsin, kaza olmasın diye.'],
  ];

  Bilsem.IkiVeri = { KUME: KUME, ILISKI: ILISKI, ZIT: ZIT, ES: ES, TANIM: TANIM, BILGI: BILGI, SIRA: SIRA, NEDEN: NEDEN };
  if (typeof module !== 'undefined') module.exports = Bilsem;
})(typeof window !== 'undefined' ? window : globalThis);
