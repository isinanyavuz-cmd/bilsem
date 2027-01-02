/* Sürüm notları: uygulamanın her güncellemesinde ne değişti?
 *
 * En yeni sürüm en üstte. Her kayıt:
 *   no     — insan için sürüm numarası ("2.5"). Her güncellemede bir artar; büyük değişiklikte ilk hane artar.
 *   tarih  — yayına girdiği gün (YYYY-AA-GG).
 *   baslik — tek satırlık özet.
 *   cocuk  — Enes'e gösterilen maddeler: kısa, "sen" diliyle, teknik kelime yok (1-4 madde).
 *   veli   — veli panelinde görünen maddeler: ne değişti, neden (1-6 madde).
 *   pr     — bu sürüme giren PR numaraları (isteğe bağlı).
 *
 * Uygulama açılınca, hesabın en son gördüğü sürümden yeni bir sürüm varsa "Neler yeni?" penceresi bir kez açılır
 * (js/app.js yenilikKontrol). Görülen sürüm hesabın ayarlarında durur (settings.gorulenSurum), iki cihazda bir kez görünür.
 *
 * Yeni güncelleme eklerken: `node tools/surum.js yeni "Başlık"` boş bir kayıt ekler; maddeleri doldurup
 * `node tools/surum.js` çalıştır. Boş ya da bozuk kayıt varsa araç ve tests/surum.test.js uyarır.
 * Çocuğa gösterilecek bir şey yoksa (yalnız veli ya da yönetici işi) cocuk: [] bırak; o sürümde pencere açılmaz.
 */
(function (root) {
  'use strict';

  const NOTLAR = [
    {
      no: '3.12', tarih: '2027-01-02', baslik: 'Günün işi ikinci aşama', pr: [],
      cocuk: [
        'Artık ilk açılan ekran İkinci Aşama. Bugünün işi en üstte: her gün 3 etkinlik.',
        'Başla düğmesi sıradaki etkinliği açar. Üçünü bitirince bugünlük tamam.',
        'Birinci Aşama bölümleri ve deneme, sayfanın altındaki düğmeyle açılır.'
      ],
      veli: [
        'Uygulama ikinci aşama ekranıyla açılır. Birinci aşama (bölümler, Usta turları, deneme) ayrı bir ekrandır; sayfanın altındaki "Birinci Aşama" düğmesiyle gidilir.',
        'Günün işi artık 3 ikinci aşama etkinliği (yaklaşık 15 dakika). Uygulama sıradakini kendisi önerir: her gün biri dinleme etkinliği, uzun süredir oynanmayanlar önce. Aynı etkinlik günde bir kez sayılır.',
        'Günlük 30 dakika deneme ve Telafi Turu zorunluluğu kalktı. Deneme her zaman açık ve isteğe bağlıdır.',
        'Birinci aşamanın bölümleri ve Usta turları günün 3 etkinliği bitince açılır; veli panelinden "Günlük yönlendirme" kapatılırsa hep açık kalır.'
      ]
    },
    {
      no: '3.11', tarih: '2027-01-02', baslik: 'İkinci aşama bölümü', pr: [],
      cocuk: [
        'Yeni bölüm: İkinci Aşama. Ana sayfada, en üstte. Burada dinler, aklında tutar ve sözle düşünürsün.',
        'Sesli Sayılar ve Dinle, Hatırla sesli okunur. Tabletin sesini aç, iyi dinle: yalnız bir kez söylenir.',
        'Hızlı Eşleme: 60 saniyede kaç simgeyi sayısıyla eşlersin? Rekorunu kırmayı dene.'
      ],
      veli: [
        'Ana sayfaya "İkinci Aşama" bölümü eklendi: bireysel değerlendirmeye (RAM\'da bire bir uygulanan zekâ ölçeği) hazırlık için 10 etkinlik. Kilidi ve günlük sırası yoktur, her zaman açıktır.',
        'Dinle ve aklında tut: Sesli Sayılar (düz, tersten, küçükten büyüğe), Dinle Hatırla (kısa hikâye), Söyleneni Yap (sözlü yönerge). Metni tablet bir kez okur; ses yoksa yazıyla gösterilir.',
        'Sözle düşün: Ortak Yön (benzerlik, farklı olan, benzetme), Kelime Bilgisi, Genel Bilgi, Olay Sırası. Gör ve planla: Çiftleri Hatırla, Labirent. Hız: Hızlı Eşleme (60 saniye).',
        '"Sözlü prova": siz okursunuz, çocuk sesli cevaplar; değerlendirmedeki soru-cevap biçimine alışması içindir. "Veli rehberi" takvimi ve o gün yapılacakları özetler.',
        'Bu etkinlikler birinci aşamanın seviye, deneme ve günlük program hesabına girmez; sonuçları veli panelinde ayrı bir kartta görünür.',
        'Sorular çıkmış sınav sorusu değildir: MEB değerlendirme içeriğini yayımlamaz. Amaç alışkanlık kazandırmaktır, zekâ puanını yükseltmek değil.'
      ]
    },
    {
      no: '3.10', tarih: '2026-12-27', baslik: 'Sınav Provası 60 soru', pr: [],
      cocuk: [
        'Sınav Provası artık 60 soru. Yine kolay başlar, kolay biter.'
      ],
      veli: [
        'Sınav Provası 30 yerine 60 soru. Zorlanılan türlerden (en çok 5) üçer soru gelir, bütün türler en az bir kez çıkar.'
      ]
    },
    {
      no: '3.9', tarih: '2026-12-27', baslik: 'Sınav Provası', pr: [],
      cocuk: [
        'Yeni: Sınav Provası. Deneme penceresinin en üstünde. 30 soru, sana göre seçildi. Kolay başlar, kolay biter.'
      ],
      veli: [
        'Deneme penceresine "Sınav Provası" eklendi: 30 soru, soru başına en fazla 60 saniye. Sorular çocuğun son cevaplarına göre seçilir.',
        'Son 10 cevabında doğruluğu %80\'in altında kalan ya da sorusu 40 saniye ve üstü süren türlerden (en çok 5 tür) ikişer soru gelir; kalan sorular öbür konulara dağılır.',
        'Başta 3 Kolay ısınma sorusu, sonda iyi bildiği türlerden 2 soru vardır. Hangi türlere ağırlık verildiği veli panelinde "Deneme sınavları" kartında yazar.'
      ]
    },
    {
      no: '3.8', tarih: '2026-12-24', baslik: 'Yapılan Usta turları mor kalır', pr: [],
      cocuk: [
        'Yaptığın Usta turları yine mor "Usta". Yarım kalanlar beyaz "Usta turu açık" yazar; bitirince mor olur.'
      ],
      veli: [
        'Sürüm 3.7, daha önce yapılmış Usta turlarını da "açık" gösteriyordu. Yapılmış turlar yeniden mor "Usta" görünür; hiçbir kayıt silinmemişti.',
        'Başlanıp geçilmemiş ya da yarım bırakılmış son Usta turu, 5 soruda 4 doğru yapılana kadar beyaz "Usta turu açık" kalır. Usta sırası baştan başlayınca yapılmış turlar mor kalır.'
      ]
    },
    {
      no: '3.7', tarih: '2026-12-23', baslik: 'Usta turları çözülene kadar açık görünür', pr: [],
      cocuk: [
        'Usta turları yeniden açılınca sarı "Usta turu açık" yazar. Çözünce mor "Usta" olur.'
      ],
      veli: [
        'Daha önce usta işareti alınmış bölümler, Usta sırası yeniden açıldığında çözülmüş gibi görünüyordu. Artık tur bu sırada geçilene (5 soruda 4 doğru) kadar "Usta turu açık" etiketi durur.',
        'Sıradaki bütün Usta turları bitince sıra baştan başlar ve etiketler yeniden "Usta turu açık" olur. Kazanılan usta işaretleri silinmez, veli panelinde görünmeye devam eder.'
      ]
    },
    {
      no: '3.6', tarih: '2026-12-22', baslik: 'Telafi Turu ve sırayla Usta turları',
      cocuk: [
        'Yeni: Telafi Turu. Deneme bitince yanlış yaptığın türlerden yeni sorular gelir. Cevabı hemen görürsün, ipucu da var.',
        'Deneme ve Telafi Turu bitince Usta turları sırayla açılır: biri bitince sıradaki bölümün Usta turu gelir.'
      ],
      veli: [
        'Günün sırası üç adım oldu: 30 dakika deneme, her denemenin ardından Telafi Turu, ikisi de bitince sırayla Usta turları.',
        'Telafi Turu: denemede yanlış ya da boş kalan her soru için aynı türden, aynı kademeden yeni bir soru (en çok 10 soru, tür başına 2). Cevap hemen görünür, ipucu ve açıklama açıktır.',
        'Telafi Turu bitmeden gün kapanmaz, bölümler ve Usta turları açılmaz. Süresi 30 dakikalık deneme süresine sayılmaz.',
        'Usta turları bölüm sırasıyla tek tek önerilir (Usta\'sı olan 18 bölüm); kaldığı yerden ertesi gün devam eder, liste bitince baştan başlar. Zorunlu değildir.',
        'Bitirilen deneme artık gün kaydına da yazılıyor; günde birkaç deneme çözülse de "Görev Ustası" rozeti doğru sayılır.'
      ]
    },
    {
      no: '3.5', tarih: '2026-12-22', baslik: 'Her gün 30 dakika deneme',
      cocuk: [
        'Ana sayfanın en başında artık Deneme Sınavı var. Düğmeye bas, kademeyi ve soru sayısını seç, başla.',
        'Her gün 30 dakika deneme çözüyoruz. Bir deneme yetmezse "Bir deneme daha" de; çubuk dolunca bugünlük tamam.'
      ],
      veli: [
        'Ana sayfadaki "Bugünün yolu" kartı (ısınma, Günün Görevi, ek görevler) görünürden kaldırıldı; yerinde büyük Deneme Sınavı kartı var.',
        'Günün tek işi deneme: zorunlu 30 dakika yalnız denemede soru çözerken geçen süreyle dolar. Bir deneme süreyi doldurmazsa uygulama günü kapatmaz, yeni deneme önerir.',
        'Kademe ve soru sayısı (20, 40, 60) yine seçilir; günün ilk denemesinde 60 soru önerilir, kalan süre azaldıkça daha kısa deneme.',
        'Bölümler, 30 dakika dolunca açılır ("Günlük yönlendirme" ayarı kapatılırsa hep açıktır). Sınav günü deneme zorunlu değildir.',
        'Günün Görevi\'yle gelen tekrar soruları artık sorulmaz; her deneme bütün türlerden soru getirir. İki rozetin tarifi "günlük çalışma" oldu, bitirilen deneme de sayılır.',
        'Eski program silinmedi, gizlendi; istenirse geri açılır.'
      ]
    },
    {
      no: '3.4', tarih: '2026-12-21', baslik: 'Şekil Şifresi Usta\'da daha anlaşılır soru',
      cocuk: [
        'Şekil Şifresi Usta\'da bir soru sadeleşti: sorudaki şekiller örnekte hiç yok. Yalnız rengin mi şeklin mi değiştiğine bak.',
        'Bu soruda İpucu\'na basarsan kuralı küçük bir resimle görürsün.'
      ],
      veli: [
        'Şekil Şifresi Usta\'daki özellik şifresi sorusu yeniden kuruldu. Enes bu soru türünde 8 sorudan 1\'ini doğru yapmıştı (aynı turdaki "geri çöz" sorularında 8\'de 8).',
        'Eskiden sorulan şekiller örneğin mor satırında da duruyordu; orada bulup yukarı okuyan çocuk ters cevaba varıyordu. Artık soruda yepyeni şekiller (ya da renkler) var, aranacak resim kalmadı.',
        'Örnekte bir adım iki ayrı şekille tekrar eder: "mavi olan, şekli ne olursa olsun, yeşil oluyor" gözle görülür.',
        'İpucu ve açıklama kuralı resimle gösterir: ipucu örneğin tek kutusunu, açıklama üç adımı ve sorudaki üç kutunun cevabını çizer.'
      ]
    },
    {
      no: '3.3', tarih: '2026-12-21', baslik: 'Günün denemesinde seçenekler',
      cocuk: [
        'Günün denemesine başlarken kademeyi (Karışık, Kolay, Orta, Zor) ve soru sayısını (20, 40, 60) sen seçiyorsun.'
      ],
      veli: [
        'Bugünün yolundaki deneme artık doğrudan 60 soruluk tam denemeyi açmıyor: kademe (Karışık/Kolay/Orta/Zor) ve soru sayısı (20/40/60) seçilir; 60 soru önerilen olarak işaretli.',
        'Bugün bitirilen herhangi bir deneme günün denemesini tamamlar.'
      ]
    },
    {
      no: '3.2', tarih: '2026-12-20', baslik: 'Usta turlarında ters sorular', pr: [118],
      cocuk: [
        'Şeffaf Kâğıt ve Kâğıt Katlama\'nın Usta turları değişti: artık sonucu sana gösteriyoruz, başını sen buluyorsun.',
        'Şekil Şifresi\'nin Zor turunda şekil sayısı azaldı.'
      ],
      veli: [
        'Şeffaf Kâğıt Usta: üç kâğıtlı 5x5 kalabalık soru kalktı. Artık 3x3\'te bir kâğıt ve üst üste konmuş sonuç gösterilir, eksik kâğıt sorulur.',
        'Kâğıt Katlama Usta: yönlü delikler kalktı. Açılmış kâğıt gösterilir, katlıyken nasıl göründüğü sorulur; yanlış şıklar aynadan yanlış çevirmelerdir.',
        'Şekil Şifresi Zor: tablo 5 şekilden 4 şekle indi, sınav hazırlık kaynaklarındaki boyuta yaklaştı.',
        'Amaç aynı: Usta\'da zorluk kalabalıktan değil düşünme adımından gelsin. Yeni soruların Enes\'teki gerçek zorluğu henüz ölçülmedi.'
      ]
    },
    {
      no: '3.1', tarih: '2026-12-20', baslik: 'Deneme sınırı kalktı', pr: [117, 119],
      cocuk: [
        'Artık istediğin kadar deneme çözebilirsin. Deneme düğmesi hep açık!'
      ],
      veli: [
        'Deneme sınırı kaldırıldı: Enes günde istediği kadar deneme çözebilir, Deneme Sınavı düğmesi her zaman açık. Veli panelindeki "Deneme sınırı" ayarı kalktı.',
        'Bugünün yolunda her gün bir tam deneme durağı var (sınav günü hariç). Günün denemesi bitince durak yoldan kalkar; sonraki denemeler serbesttir.',
        'Günün denemesi bitene kadar deneme sayfasında yalnız tam deneme çıkar (yönlendirme kapalı olsa da); sonra kısa, orta ve kademe seçimi de açılır. Bütün denemeler veli panelindeki deneme listesine yazılır.'
      ]
    },
    {
      no: '3.0', tarih: '2026-12-17', baslik: 'Şekiller kâğıt kesme stilinde', pr: [116],
      cocuk: [
        'Şekiller artık renkli kâğıttan kesilmiş gibi görünüyor. Bakalım beğenecek misin!'
      ],
      veli: [
        'Enes\'in ekranındaki bütün soru ve şık şekilleri ahşap oyuncak stilinden kâğıt kesme stiline döndü. Resimli şekiller kâğıt çizimleriyle, Örüntü, Tablo, Benzetme gibi vektör bölümler kâğıt dokusuyla boyanır.',
        'Kâğıt çizimi olmayan birkaç şekil (sarmal, tırmıklar) ve küpler düz görünümde kalır.'
      ]
    },
    {
      no: '2.9', tarih: '2026-12-17', baslik: 'Telefonda üst çubuk saat çubuğunun altında kalmıyor', pr: [],
      cocuk: [
      ],
      veli: [
        'Telefonda ana ekrana eklenen uygulamada üst çubuk (avatar, Veli paneli düğmesi) saat ve pil çubuğunun altında kalıyordu, dokunulamıyordu. Sayfa artık telefonun üst boşluğu kadar aşağıdan başlıyor.',
        'Uzun pencereler (ör. "Neler yeni?") küçük ekranda üstten kesilmiyor; kapat düğmesine her zaman ulaşılır.'
      ]
    },
    {
      no: '2.8', tarih: '2026-12-17', baslik: 'Sınava kadar her gün tam deneme', pr: [114],
      cocuk: [
        'Sınava kadar her gün bir tam deneme çözeceksin: 60 soru, her soruya 60 saniye. Gerçek sınav gibi!',
        'Denemeyi bitirince süren dolmadıysa ek görevlerle devam edersin.'
      ],
      veli: [
        'Günlük deneme kısa denemeden (20 soru) tam denemeye (60 soru, en fazla 60 dakika) çıktı. Deneme günü tek iş denemedir; bitince günlük 30 dakika genelde dolar.',
        'Sınavdan önceki son 3 gün deneme yapılmıyordu; bu kural kalktı. Artık sınav gününe kadar her gün deneme var, yalnız sınav günü yok.',
        'Sınav tarihini veli panelindeki "Sınav günü" satırına girin; uygulama sınav günü denemeyi kendiliğinden kapatır.',
        'Kısa ve orta deneme, "Deneme sınırı" kapatılırsa seçilebilir.'
      ]
    },
    {
      no: '2.7', tarih: '2026-12-16', baslik: 'Küp Sayma Usta: görünmeyen küpler', pr: [113],
      cocuk: [
        'Küp Sayma Usta\'da yeni soru: arkada ve altta saklanan, hiçbir yüzü görünmeyen küpleri bulacaksın.'
      ],
      veli: [
        'Küp Sayma Usta: kutunun hacmini çarpımla bulup çıkarma yapılan soru kalktı (zorluk hesaptan geliyordu). Yerine "hiçbir yüzü görünmeyen kaç küp var?" sorusu geldi: hesap yok, resimde görünmeyeni akıl yürüterek bulmak gerekiyor.',
        'Robot Yolu Usta incelendi ve olduğu gibi bırakıldı: yol Zor\'dan kısa, zorluk robotun baktığı yöne göre sağ ve solu düşünmekten geliyor.'
      ]
    },
    {
      no: '2.6', tarih: '2026-12-16', baslik: 'Usta şifre soruları: daha az şekil, daha çok düşünme', pr: [112],
      cocuk: [
        'Şekil Şifresi Usta soruları kısaldı ama kurnazlaştı: bazen şifreli satırdan geriye gideceksin, bazen örnekte olmayan şekli sen bulacaksın.',
        'Bazı şifrelerde yalnız renk ya da yalnız şekil değişiyor. Neyin değiştiğine iyi bak!',
        'Şifre Çözme Usta\'da artık toplama çıkarma yok. Tabloyu ya da kapalı kartı örnekten sen çözeceksin.'
      ],
      veli: [
        'Usta turunda zorluk işlem kalabalığından değil düşünme adımından gelsin diye iki tür yeniden yazıldı. Bölüm turları, Günün Görevi ve deneme değişmedi.',
        'Şekil Şifresi Usta: beş şekilli şifre ve gizli ters yazma kalktı. Şimdi dört şekil, üç ya da dört kutu ve üç soru biçimi var: şifreli satırdan aslını bulma, örnekte görünmeyen şeklin karşılığını elemeyle bulma, şekle değil renge (ya da renge değil şekle) bakan şifre.',
        'Şifre Çözme Usta: iki basamaklı toplama ve çıkarma kalktı. Şimdi ya tablo verilmez ve rakamlar çözülmüş iki örnekten çıkarılır, ya da tabloda bir kartın rakamı kapalıdır ve örnekten bulunur. Cevap üç basamaklı sayıdır.',
        'Her yanlış şık belirli bir düşünme hatasına karşılık gelir (örneğin şifreyi ters yönde uygulamak); rastgele tek kutu farkı olan şıklar azaldı.'
      ]
    },
    {
      no: '2.5', tarih: '2026-12-16', baslik: 'Sürüm notları ve "Neler yeni?" penceresi', pr: [111],
      cocuk: [
        'Uygulama yenilenince sana neyin değiştiğini bu pencerede anlatacağım.',
        'Ana sayfanın en altındaki sürüm yazısına dokunursan eski yenilikleri de görebilirsin.'
      ],
      veli: [
        'Her güncellemenin notları artık uygulamada. Yeni sürüm açılınca çocuğa sade bir "Neler yeni?" penceresi bir kez çıkar.',
        'Veli panelinde "Sürüm notları" kartı: son güncellemeler veli için ayrıntılı anlatılır.',
        'Ana sayfanın altında sürüm numarası ve kodu birlikte yazar (ör. "Sürüm 2.5 · 1a2b3c4"); canlı sitenin güncellendiğini buradan anlayabilirsiniz.'
      ]
    },
    {
      no: '2.4', tarih: '2026-12-15', baslik: 'Usta turu beş türde daha', pr: [110],
      cocuk: [
        'Şekil Örüntüsü, Desen Tamamlama, Küp Sayma, Katlama ve Şekil Şifresi\'nde artık Usta turu var.',
        'Usta soruları daha zor: iki örüntü iç içe, iki kez katlanan kâğıt, büyük küp kutuları.'
      ],
      veli: [
        'Usta turu 13 türden 18 türe çıktı (Şekil Örüntüsü, Desen Tamamlama, Küp Sayma, Katlama, Şekil Şifresi).',
        'Bölüm turları, Günün Görevi ve deneme değişmedi; yalnızca bölüm bittikten sonra açılan Usta seviyesi eklendi.'
      ]
    },
    {
      no: '2.3', tarih: '2026-12-13', baslik: 'Ana sayfa sadeleşti, deneme her gün', pr: [108, 109],
      cocuk: [
        'Ana sayfada artık tek büyük kart var: Bugünün yolu. Sırayla durakları geçmen yeterli.',
        'Günün Görevi kolay sorulardan başlayıp zora gidiyor.',
        'Her gün kısa bir deneme sınavı yolunun içinde.'
      ],
      veli: [
        'Günün Görevi ile Bugünün yolu tek kartta birleşti; ayrı Deneme Sınavı kartı kalktı.',
        'Günün Görevi kolaydan zora sıralanır. Kısa deneme her gün yolun bir durağıdır.',
        'Günlük süre yalnızca soru çözerken sayılır (menülerde beklemek sayılmaz).'
      ]
    },
    {
      no: '2.2', tarih: '2026-12-12', baslik: 'Kâğıt kesme görünümü, günlük 30 dakika', pr: [93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107],
      cocuk: [
        'Şekiller yeni bir görünümde: kâğıttan kesilmiş gibi.',
        'Her oyunun kendi şekil takımı var: Farklı Olan\'da temel şekiller, Ayna\'da duvar saatleri, Sudoku\'da daireler.',
        'Her gün 30 dakika çalışıyoruz. Duraklar erken biterse sana ek görev gelir.',
        'Başla düğmeleri büyüdü, dokunması daha kolay.'
      ],
      veli: [
        'Günlük 30 dakika zorunlu süre: yol erken biterse süre dolana kadar ek görev verilir.',
        'Her oyun tek şekil grubu kullanır; çocuğun ekranı kâğıt kesme stilinde.',
        'Çözümlü örnek ekranı kapatıldı, Küp Açılımı\'nda yüz işaretleri eklendi.',
        'Yönetici tarafında şekil deneme paneli ve stil denemeleri (çocuğun ekranını etkilemez).'
      ]
    },
    {
      no: '2.1', tarih: '2026-12-11', baslik: 'Yeni şekil resimleri', pr: [90, 91, 92],
      cocuk: [
        'Bazı oyunlarda yeni resimler var: Sudoku\'da satranç taşları, Farklı Olan\'da çalgılar ve deniz canlıları.'
      ],
      veli: [
        'Bölüm şekillerinin bir kısmı yeni çizilmiş resimlerle değişti (sudoku satranç taşı, Farklı Olan çalgı ve deniz canlısı).',
        'Yönetici sayfalarına şekil galerisi eklendi: şekil başına yorum ve kaldır kararı.'
      ]
    },
    {
      no: '2.0', tarih: '2026-12-10', baslik: 'Bugünün yolu ve Usta turları', pr: [79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89],
      cocuk: [
        'Ana sayfada Bugünün yolu: ısınma, bölüm ve "sen seç" durakları.',
        'Bölümü bitirdiğin türlerde Usta turu açılıyor. Usta olunca taç kazanırsın!',
        'Haftada bir Karışık Usta turu: bütün kuralları karışık kullan.',
        'Bazı sorularda cevabı rakam tuşlarıyla yazıyor ya da kareye dokunuyorsun.'
      ],
      veli: [
        'Üç duraklı günlük yol ve Usta turları (önce 13 türde). Taçtan sonra haftada bir Karışık Usta önerilir.',
        'Veli panelinde haftalık kart: hafta özeti, zorlandığı ve güçlendiği türler. Doğru yapılan sorular 7 ve 14 gün sonra tekrar sorulur.',
        'Olay kaydı: son 200 cevap bağlamıyla (bölüm, görev, Usta, deneme) saklanır; veli panelinde Usta turları kartı.',
        'Yeni cevap biçimleri: sayı şeridi ve kareye dokunma.'
      ]
    },
    {
      no: '1.8', tarih: '2026-12-09', baslik: 'Önce Günün Görevi, deneme günü, Usta pilotu', pr: [67, 68, 69, 70, 71, 72, 73, 74, 75, 77, 78],
      cocuk: [
        'Her gün önce Günün Görevi ile ısınıyorsun, sonra bölümler açılıyor.',
        'Sayı Hafızası artık Sayı alanında bir bölüm.',
        'Şekil Tablosu ve Şeffaf Kâğıt\'ta ilk Usta turları.'
      ],
      veli: [
        'Günlük yönlendirme: bölümlerden önce Günün Görevi; belirli günler deneme günü (veli panelinden kapatılabilir).',
        'Kademe ayrımı düzeltildi (Döndürme, Ayna, Simetri, Gölge, Eşitlik); Küp Açılımı, Meyveli İşlem, Terazi düzeltmeleri.',
        'Uygulama arka plandayken süre durur; iki cihazda çözülen cevaplar toplanır.',
        'Sayı Hafızası Sayı alanında 19. bölüm oldu.'
      ]
    },
    {
      no: '1.7', tarih: '2026-12-06', baslik: 'Yeni şekiller ve oyun mekaniği', pr: [50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66],
      cocuk: [
        'Yepyeni şekiller: kil nesneler, yarısı boyalı şekiller, renkli küpler, tangram.',
        'Keşif bileti: kilitli bir bölümü bir kez deneyebilirsin.',
        'Zorlandığın soruları birkaç gün sonra yeniden görürsün; böylece daha iyi öğrenirsin.'
      ],
      veli: [
        'Dört dalgada yeni şekil havuzu; renk körlüğüne uygun ipuçları, emoji kaldırıldı.',
        'Oyun mekaniği: planlı tekrar, uyarlanır tur, mola önerisi, haftalık hedef, keşif bileti, deneme sınırı, ipucu.',
        'Veli paneli şifresi kaldırıldı; ilerleme silmek için kutuya SİL yazılır.',
        'Bölümler alan alan tek sırada açılır; soru hata denetimindeki kesin hatalar düzeltildi.'
      ]
    },
    {
      no: '1.6', tarih: '2026-12-05', baslik: 'Aşamalı bölümler ve grafik analizi', pr: [40, 41, 42, 44, 45, 46, 47, 48, 49],
      cocuk: [
        'Bölümler sırayla açılıyor. Bir bölümü bitirince sıradaki açılır.',
        'Her bölümde 3 yıldız kazanabilirsin.'
      ],
      veli: [
        'Bölüm kilidi ve yıldız dilimleri: her tur 1 Kolay, 2 Orta, 2 Zor sorudan oluşur.',
        'Veli panelinde grafik analizi ve çocuğun haritası (tür başına doğruluk ve süre).',
        'Zorluk kademeleri ayrıştırıldı; yönetici girişi, soru denetim paneli ve devir belgesi eklendi.'
      ]
    },
    {
      no: '1.5', tarih: '2026-12-04', baslik: 'Ödüller ve 5 soruluk turlar', pr: [32, 33, 34, 35, 36, 37, 38, 39],
      cocuk: [
        'Unvanlar ve rozetler kazanıyorsun; üst üste doğru yapınca kutlama var!',
        'Turlar artık 5 soru, daha kısa.',
        'Alanların adı sadeleşti: Şekil ve Sayı.'
      ],
      veli: [
        'Ödül sistemi: unvanlar, rozetler, anlık kutlama, gün şeridi.',
        'Tur uzunluğu 5 soru; En Zor kademesi kaldırıldı (Kolay, Orta, Zor).',
        'Sonuç ekranı tek ekrana sığar; veli sayfasında giriş yapanların listesi.'
      ]
    },
    {
      no: '1.4', tarih: '2026-12-02', baslik: 'Parça Birleştirme ve Farkı Bul', pr: [30, 31],
      cocuk: [
        'İki yeni oyun: Parça Birleştirme ve Farkı Bul.'
      ],
      veli: [
        'Yeni soru türleri: Parça Birleştirme (çekirdek) ve Farkı Bul (destek).',
        'Şekil Şifresi düzenlendi; sayı sorularında sayılar küçüldü.'
      ]
    },
    {
      no: '1.3', tarih: '2026-12-01', baslik: 'Kullanıcı adıyla giriş, seviye tespiti, avatarlar', pr: [13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
      cocuk: [
        'Kendi kullanıcı adınla giriş yapabilirsin.',
        'Karakterini seçebilirsin: robot, kil çocuk ya da kil hayvanlar.',
        'Adını hesap penceresinden değiştirebilirsin.'
      ],
      veli: [
        'E-postasız, kullanıcı adıyla hesap açma ve giriş.',
        'Seviye tespiti: her türde süre ve doğruluğa göre seviye hesaplanır.',
        'Avatar seçenekleri ve her avatara kendi maskot pozları; giriş ekranındaki hatalar düzeltildi.'
      ]
    },
    {
      no: '1.2', tarih: '2026-11-28', baslik: 'Kil görünümü ve uygulama simgesi', pr: [9, 10, 11, 12],
      cocuk: [
        'Şekiller ve maskot kil gibi yumuşak bir görünüme kavuştu. Yeni arkadaşın sevimli kil robot!',
        'Uygulamayı tabletin ana ekranına ekleyebilirsin.'
      ],
      veli: [
        'Bütün soru ve şık görselleri tek görsel standarda (kil dili) bağlandı.',
        'Alıştırmada aynı soru tekrar gelmez; turun son soruları biraz zorlaşır.',
        'Uygulama simgesi ve ana ekran kısayolu.'
      ]
    },
    {
      no: '1.1', tarih: '2026-11-27', baslik: 'Deneme sınavı ve internetsiz çalışma', pr: [3, 4, 5, 6, 7, 8],
      cocuk: [
        'Deneme sınavı bitince soruları tek tek inceleyebilirsin.',
        'İnternet yokken de çalışabilirsin.'
      ],
      veli: [
        'Deneme sınavı sadeleşti; bitince boş, doğru ve yanlış sorular ayrı etiketle incelenir.',
        'İnternetsiz açılış ve iki cihazın kayıtlarının birleşmesi.',
        'Şıklardan cevabı tahmin ettiren ipuçları kapatıldı.'
      ]
    },
    {
      no: '1.0', tarih: '2026-11-26', baslik: 'İlk sürüm',
      cocuk: [
        'Enes BİLSEM\'e Hazırlanıyor açıldı: şekil, sayı, yön, dikkat ve hafıza oyunları.'
      ],
      veli: [
        'BİLSEM tablet sınavına hazırlık: 28 soru türü, her soru yeniden üretilir (ezberlenemez).',
        'Günün Görevi, deneme sınavı ve veli paneli.'
      ]
    }
  ];

  /* Biçim denetimi: sorun listesi döner (boşsa her şey yerinde). tools/surum.js ve testler kullanır. */
  function denetle(list) {
    const L = list || NOTLAR, sorun = [], gorulen = {};
    if (!L.length) sorun.push('hiç sürüm notu yok');
    L.forEach((n, i) => {
      const ad = 'sürüm ' + (n && n.no ? n.no : '#' + i);
      if (!n || !/^\d+\.\d+$/.test(n.no || '')) sorun.push(ad + ': numara "2.5" biçiminde olmalı');
      else if (gorulen[n.no]) sorun.push(ad + ': numara iki kez kullanılmış');
      else gorulen[n.no] = 1;
      if (!n || !/^\d{4}-\d{2}-\d{2}$/.test(n.tarih || '')) sorun.push(ad + ': tarih YYYY-AA-GG olmalı');
      if (!n || !n.baslik) sorun.push(ad + ': başlık boş');
      if (!n || !Array.isArray(n.cocuk) || n.cocuk.some((m) => !m || typeof m !== 'string')) sorun.push(ad + ': cocuk maddeleri bir yazı listesi olmalı');
      if (!n || !Array.isArray(n.veli) || !n.veli.length || n.veli.some((m) => !m || typeof m !== 'string')) sorun.push(ad + ': en az bir veli maddesi gerekli');
      const once = L[i + 1];
      if (n && once && n.no && once.no) {
        const a = n.no.split('.').map(Number), b = once.no.split('.').map(Number);
        if (a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1])) sorun.push(ad + ': en yeni sürüm en üstte olmalı (' + once.no + ' altında)');
        if (n.tarih < once.tarih) sorun.push(ad + ': tarihi bir önceki sürümden eski');
      }
    });
    return sorun;
  }

  /* Görülen sürümden sonra gelen ve çocuğa gösterilecek maddesi olan sürümler (yeniden eskiye).
     gorulen hiç yoksa (ilk açılış) yalnızca son sürüm döner. */
  function yeniler(gorulen) {
    const i = NOTLAR.findIndex((n) => n.no === gorulen);
    const list = i < 0 ? NOTLAR.slice(0, 1) : NOTLAR.slice(0, i);
    return list.filter((n) => n.cocuk.length);
  }

  const Surum = { NOTLAR: NOTLAR, son: () => NOTLAR[0], denetle: denetle, yeniler: yeniler };
  if (root.Bilsem) root.Bilsem.Surum = Surum;
  if (typeof module !== 'undefined' && module.exports) module.exports = Surum;
})(typeof window !== 'undefined' ? window : globalThis);
