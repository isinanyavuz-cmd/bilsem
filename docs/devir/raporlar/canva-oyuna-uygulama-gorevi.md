# Görev: Canva şekil resimlerini oyuna bağla

Depo: `/home/claude/bilsem` (dal `claude/project-thread-wdly69`, main ile birleştirilmiş, çalışma ağacı temiz + eklenmemiş `assets/sekil/`).
Saf JS tarayıcı uygulaması (BİLSEM sınavına hazırlık, bu yaş grubu). Yorumlar ve metinler Türkçe; mevcut üslubu koru.

## Neden

Şimdiye kadar bölümlerin şekilleri `js/sekil-ek.js` içindeki vektör yollarıyla (`d`) çiziliyordu. Kullanıcı Canva'nın çizdiği
resimleri beğendi ve "bunları uygula" dedi. Resimler hazır: `assets/sekil/` altında 1278 webp (256×256, saydam zemin, şekil
karenin ortasında ve en uzun kenarı karenin %92'si). Senin işin: çizim kodunu ve bölüm takımlarını bu resimlere bağlamak.

Dosya adı: `assets/sekil/<kimlik>-<renk>.webp` (içi dolu, asıl resim) ve `assets/sekil/<kimlik>-<renk>-<dolgu>.webp`.
- renk: red, blue, yellow, green, purple, orange
- dolgu: `bos` (fill 'empty'), `cizgi` ('stripe'), `yari` ('half', sol yarı boyalı), `nokta` ('dots'), `duz` (ayrıntısız düz siluet;
  yalnız içine küçük şekil konan dış şekil için)

Hangi şeklin hangi hâli var: `/home/claude/work/canva3/oyun/plan.json` ({kimlik: {dolgu: [...], renk: 'hepsi' | ['yellow']}}).
Diskteki dosya kümesi bu planla birebir aynı (1278). Planı koda elle taşı (aşağıdaki tablo aynı bilgiyi verir).

## 1. js/shapes.js

`one(f)` bütün şekil çiziminin geçtiği yer. Şeklin `img` alanı varsa resim dalı çalışır, yoksa bugünkü vektör dalı aynen kalır.

- `const RESIM = { kok: 'assets/sekil/', v: 1, gomulu: null }`, `Bilsem.Shapes.RESIM` olarak dışa aç.
  Adres: `RESIM.gomulu ? RESIM.gomulu[ad] : RESIM.kok + ad + '?v=' + RESIM.v` (ad = `kimlik-renk[-dolgu].webp`).
- Şekil üstverisi: `img: { renk: null (altı rengin hepsi) | ['yellow'], dolgu: ['bos','cizgi',...], ic: [dx, dy] }`.
  `ic` yalnız içine şekil alan dış şekillerde: küçük iç şeklin merkezi (birim, şeklin kendi ekseninde; yoksa [0,0]).
- Resim dalı (`f` aynı tarif: shape, color, fill, size, rot, mirror, inner, cerceve):
  - dolgu adı: `f.inner` varsa `duz` (ve f.fill dolu olmalı), yoksa solid → '', empty → bos, stripe → cizgi, half → yari, dots → nokta.
  - İstenen renk ya da dolgu o şekilde yoksa, ya da `f.cerceve` 'cift'/'kesik' ise: anlaşılır Türkçe mesajla `throw new Error(...)`.
    Sessizce vektöre düşme yok (resim şekillerinin `d` alanı kaldırılacak).
  - Dönüş: `rot = ((f.rot||0) % sym + sym) % sym`, `sym = f.fill === 'half' ? 360 : sh.sym` (key() ile aynı kural).
    Ayna: yalnız `sh.chiral || f.fill === 'half'` ise uygulanır. Gerekçe: resimde ışık parlaması çizime gömülü; sağı solu eş bir
    şekli aynalamak ya da dört yönde eş bir şekli döndürmek yalnız parlamanın yerini değiştirir ve istenmeyen ipucu olur.
  - Çıktı: aynı `<g transform="rotate(..) scale(±size size)">` grubu içinde
    `<image href="…" x="-43" y="-43" width="86" height="86"/>`. Dudak (bz-lip) ve parlaklık (bz-gloss) katmanı yok.
  - İç şekil (`f.inner`): dış şeklin grubunda `translate(ic) rotate(iç rot, iç şeklin sym'ine göre indirgenmiş) scale(0.36)`
    içinde iç şeklin kendi çizimi: iç şekil resimse `<image>` (asıl resim, iç rengi), vektörse bugünkü vektör iç çizim.
    Vektör dış şeklin içine resim iç şekil de aynı yardımcıyla çizilebilsin (şu an kullanılmıyor ama tek yol olsun).
- `defs()`: `bz-in-<şekil>` clipPath'leri yalnız `d` alanı olan şekiller için.
- Yardımcılar (dışa aç):
  - `dolguVar(shape, fill)`: vektör şekilde hep true; resim şekilde o dolgunun resmi var mı.
  - `resimListesi()`: üstveriden bütün dosya adlarını üretir (`kimlik-renk[-dolgu].webp`); test ve önbellek için.
  - `resimAdresleri(html)`: bir HTML parçasındaki `assets/sekil/...` adreslerini döndürür (test için).
- `key()` ve `name()` değişmez.

## 2. js/sekil-ek.js

Dosya artık elle bakılıyor (başlık yorumunu güncelle: resimler Canva çizimi, üretim araçları
`(eski proje klasörü) yeni-sekiller/canva/oyun/` altında `uret.py` + `plan.json`).

- Vektör kalan 24 şekil (`d` durur, `img` yok): geoA (7), basamak (4), duz (7), yuvarlak (6). Bunlar artık Şekil Benzetmesi'nin.
- Öbür şekillerin `d` alanını sil, `img` ekle (name, gen, abl, sym, chiral kalır).
- Tamamen sil: `maca`, `sinek`, `yapboz`, `ruzgargulu`.
- Yeni 17 şekil (hepsi sym 360; `d` yok):
  | kimlik | name | gen | abl | chiral |
  |---|---|---|---|---|
  | at | at | atın | attan | true |
  | filtasi | fil | filin | filden | false |
  | vezir | vezir | vezirin | vezirden | false |
  | sah | şah | şahın | şahtan | false |
  | gitar | gitar | gitarın | gitardan | false |
  | davul | davul | davulun | davuldan | false |
  | trompet | trompet | trompetin | trompetten | true |
  | saksafon | saksafon | saksafonun | saksafondan | true |
  | arp | arp | arpın | arptan | true |
  | marakas | marakas | marakasın | marakastan | false |
  | ksilofon | ksilofon | ksilofonun | ksilofondan | true |
  | yengec | yengeç | yengecin | yengeçten | false |
  | ahtapot | ahtapot | ahtapotun | ahtapottan | false |
  | karides | karides | karidesin | karidesten | true |
  | denizati | denizatı | denizatının | denizatından | true |
  | balina | balina | balinanın | balinadan | true |
  | denizanasi | denizanası | denizanasının | denizanasından | false |
- Resimle ölçülerek düzeltilen üstveri (Canva çizimi eski vektörden farklı):
  - `somunanahtari`: sym 360 (iki ucu farklı)
  - `konusma`, `klasor`, `uydu`, `aski`: chiral false
  - `kolsaati`: sym 180
- Resim planı (takım → ek dolgular; renk hepsi):
  - hazine, kaplar, alfabe, uzay, spor, aynaTam, aynaDik: yalnız asıl resim
  - dedektif: bos, cizgi
  - giysi: bos, cizgi, yari, nokta. İSTİSNA `aski`: yalnız asıl resim (ince şekil; dolgu hâlleri okunmuyor)
  - alet: bos, cizgi. İSTİSNA `cekic`, `tornavida`, `somunanahtari`, `makas`: yalnız asıl resim (ince)
  - tirmik: bos, cizgi
  - kap (yastik, etiket, bilet, konusma, klasor): duz
  - calgi + deniz: `gitar, arp, marakas, yengec, ahtapot, balina, denizanasi` → bos, cizgi; öbür altısı yalnız asıl resim
  - içine şekil alanlar (duz + ic): yengec [-0.2, 7.4], ahtapot [-0.3, -14.9], balina [-14.3, 2.1], denizanasi [0, -17],
    arp [-1.8, 0], marakas [2.2, -17.3]; kap takımında klasor [0, 4.2], öbürleri [0, 0]
  - satranç: yalnız kendi rengi: piyon yellow, at red, filtasi blue, kale green, vezir purple, sah orange
- `S.SET`:
  - `oyun: { red: 'at', blue: 'filtasi', yellow: 'piyon', green: 'kale', purple: 'vezir', orange: 'sah' }` (Mini Sudoku: satranç taşları)
  - yeni `calgi: ['gitar','davul','trompet','saksafon','arp','marakas','ksilofon']`,
    `deniz: ['yengec','ahtapot','karides','denizati','balina','denizanasi']` (Farklı Olan)
  - `duz`, `yuvarlak` durur ama yorumları "Şekil Benzetmesi" olur.
- `S.CLASH` ekleri: ['yamuk','paralelkenar'], ['dikdortgen','paralelkenar'], ['ceyrek','dikucgen'], ['kapi','yumurta'],
  ['fasulye','virgul'], ['sekizgen','leke'], ['ahtapot','denizanasi'].

## 3. Üreteçler

- `js/gen-sinif3b.js` (sudoku): yorum ve varsa şekil adı geçen metinler satranç taşlarına göre.
- `js/gen-visual.js`:
  - `AN.BASE = geoA + duz + yuvarlak` (20 şekil). `AN.ROTS` += dikucgen, tsekli, kesikkare, flama, fasulye, virgul.
    `AN.HOLDERS` += kesikkare, paralelkenar, yumurta, leke. `AN.TURNHOLD` += kesikkare. CER, CERROT, INNER, CHAIN aynı.
    `B.GEN.analogy` içinde AN.* havuzlarının her kullanımını oku: eklenen şekiller o kullanımın varsayımını (dönünce fark
    görünür, ayna kullanımı, içe şekil sığar…) bozuyorsa o kullanım için havuzu daralt. Benzetme tamamen vektör kalır.
  - `OD` (Farklı Olan) yeni takım:
    - BASE: calgi + deniz (13)
    - FILL: `OD.BASE.filter(dolguVar empty ve stripe)` (7 şekil); 'fill' hedefli sorular (kind 'fill', noise2'de fill) bu havuzdan
    - ROTS: gitar, trompet, saksafon, arp, marakas, karides, denizati, balina, ahtapot, denizanasi
    - HOLDERS: yengec, ahtapot, balina, denizanasi, arp, marakas
    - INNERDIR: ahtapot, balina, denizanasi, arp
    - RELINNER: yengec, davul, gitar
    - MIRROR: saksafon, karides, balina, denizati, arp, trompet
  - 'curved' türü kalkar; yerine 'aile': üçü çalgı biri deniz canlısı ya da tersi (yarı yarıya), dört renk farklı,
    aynı aileden üçü `S.pickShapes` ile. Açıklama: "Diğer üçü çalgı. Farklı olan denizde yaşayan bir canlı." /
    "Diğer üçü denizde yaşayan canlı. Farklı olan bir çalgı." Bu tür kolay olduğu için 1. kademe listesine girer
    (['size','fill','count','rot','aile']); 3. kademe listesinden 'curved' çıkar (5 tür kalır).
- `js/gen-extra.js` (şekil makinesi): `fill` kuralının `ok`'una ve NEAR `stripe`'a `S.dolguVar` koşulu ekle; `fill` içeren
  kuralda şekil havuzu dolgusu olan aletlerden seçilsin (rot+fill'de TURN_SH ile kesişim), yoksa 400 deneme boşa döner.
  somunanahtari yorumu güncellenir (artık dönen aletlerden).
- `js/gen-parca.js` (Farkı Bul): dolgu çeşitlemesi ve 'fill' değişikliği yalnız `S.dolguVar` olan şekil/dolgu ikilisine
  (askı hep içi dolu kalır). kolsaati dışlaması kalabilir.
- Öbür bölümler (equiv, balance, code, cipher, count, same, mirror) takım adlarından çizdiği için kod değişmeden resme geçer;
  yine de her birinde üretim hatasız mı diye sına.

## 4. Önbellek ve tek dosya

- `sw.js`: `?v=` damgalı adresler zaten önce önbellek. Ek: sayfa açıldıktan birkaç saniye sonra (boşta) sayfa hizmet
  çalışanına `S.resimListesi()` adreslerini mesajla yollar; çalışan önbellekte olmayanları küçük öbeklerle (aynı anda 4-6)
  indirip önbelleğe koyar, hata olursa sessiz geçer. Böylece ilk ziyaretten sonra resimler internetsiz de gelir. Mesajı yollayan
  kod `index.html`'deki kayıt betiğinde ya da `js/app.js` başlangıcında olabilir; testlerin beklediği yapıyı bozma.
- `tools/tek-dosya.js`: tek dosya önizlemede resimler dosya olarak bulunmaz. `assets/sekil/` içindekileri
  `Bilsem.Shapes.RESIM.gomulu = { 'ad.webp': 'data:image/webp;base64,...' }` olarak göm (varsayılan açık; `--sekilsiz` ile kapat).
- `tools/galeri.html` ve `denetim.html`, `yonetici.html`: resimler doğru adresten geliyor mu bak (galeri `<base href="../">` kullanıyor).
- CSS'te `.opt-svg`, `.q-svg` ya da koyu temada `<image>`'ı bozacak bir kural (filter vb.) var mı bak.

## 5. Testler

- Önce bugünkü durum: `npm test` 385 test, 382 geçti, 3 atlandı (eski), 0 hata; yaklaşık 2 dakika sürer.
  Düzeltirken yalnız kırılan test dosyasını çalıştır (`node --test tests/<dosya>`); bütün takımı en sonda bir kez.
- Eski yapıya bağlı testleri (silinen şekiller, `d` alanı beklentisi, 'curved' vb.) yeni yapıya göre güncelle. Hiçbir testi
  atlama, kapatma ya da ilgisiz bir denetimi gevşetme.
- Yeni `tests/sekil-resim.test.js`:
  1. `S.resimListesi()` ile `assets/sekil/` içeriği birebir aynı (eksik de fazla da yok).
  2. equiv, balance, sudoku, code, cipher, count, diff, same, machine, mirror, analogy, odd × her kademe × 200 tohum:
     üretim hata atmıyor; stem + şıklar + açıklamadaki her `assets/sekil/` adresi diskte var.
  3. Bölüm takımları ayrık: bir şekil kimliği iki bölümün takımında yok (equiv hazine; balance kaplar; code dedektif;
     cipher alfabe; count uzay; diff giysi; same spor; machine alet+tirmik+kap; mirror aynaTam+aynaDik;
     analogy geoA+duz+yuvarlak+basamak; odd calgi+deniz; sudoku oyun).
  4. `one()` resmi olmayan renk/dolgu/çerçeve isteğinde hata atıyor; sağı solu eş şekilde ayna çıktıyı değiştirmiyor.
- Her css/js değişikliğinden sonra en sonda `node tools/surum.js` (index.html'e sürüm basar; surum testi bunu denetler).

## 6. Gözle sınama (zorunlu)

Playwright kurulu: `require('playwright')`, `chromium.launch()` seçeneksiz çalışır; kurma. Depoyu `python3 -m http.server`
ile sun (kendi başlattığın sunucuyu işin sonunda kapat). Girişsiz sınama:
`window.dispatchEvent(new CustomEvent('bilsem:auth', {detail:{configured:true, user:{uid:'t',displayName:'T',email:'t@t'}, cloud:null}}))`,
sonra `window.BilsemApp.startPractice(id, kademe)`. Ya da soruyu `Bilsem.generate(id, kademe, new Bilsem.RNG(tohum))` ile üretip
`stem` ve şık HTML'ini boş bir sayfada (S.defs() ile) göster.
Değişen her bölümden en az iki sorunun ekran görüntüsünü al ve Read ile BAK: resimler kutuya oturuyor mu, boyutlar vektör
şekillerle uyumlu mu; iç şekiller (makinede kap içinde kap, Farklı Olan'da relation/relcolor/innerdir) dış şeklin gövdesine
oturuyor mu; Ayna Görüntüsü'nde şekiller doğru dönüyor mu; Farkı Bul'da dolgu hâlleri; sudoku satranç taşları; 'aile' sorusu.
Görüntüleri `/tmp/sekil-sinama/` altına koy, yollarını raporda ver.

## Yapma

- Commit, push, PR yok; onları ben yapacağım. `npm install` yok. `assets/sekil/` içindeki dosyalara dokunma.
- Kapsam dışı yeniden düzenleme yok; `js/app.js`'teki bölüm simgeleri (ICONS) klasik şekillerle kalır.

## Rapor

Değişen dosyalar, `npm test` son sayıları, bakılan ekran görüntülerinin yolları ve gördüğün kusurlar, bu belgeden sapılan
yerler ve nedeni, emin olmadığın noktalar.
