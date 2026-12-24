# Küpün Yüzünü Bul (roll): şekil araştırması

Tarih: 2026-12-06. Kod: main 3535471, `js/gen-sinif3.js` içinde `B.GEN.roll`. Yalnız araştırma, koda dokunulmadı.

## 1. Bugün ne kullanılıyor

- **Tek nesne:** `S.isoCube` ile çizilen tek izometrik küp. Üst yüz parlak, sol yüz %12, sağ yüz %26 koyulaştırılmış.
- **Yüzlerde yalnız düz renk:** 6 renk (`S.COLORS`): kırmızı, mavi, sarı, yeşil, mor, turuncu. Simge, nokta, desen yok.
- **Şıklar:** renk lekesi (`S.swatchOpt`). Doğru cevap + 3 renk.
- **Kademeler:** Kolay 3 görünüm (sorulan yüz ikisinde üstte), Orta 3 görünüm (sorulan yüzün yeri değişir), Zor 3 görünüm (eleme ile çıkarım).
- **Zayıf noktalar:**
  - Bilgi yalnız renkte. Erkek çocuklarda renk körlüğü yaklaşık 12'de 1 ([design102](https://design102.blog.gov.uk/2019/09/06/today-is-colour-blind-awareness-day-how-aware-are-you/)). Kırmızı ile yeşil aynı küpte bulunuyor. Sağ yüzdeki %26 gölge, kırmızı/turuncu ve mavi/mor ayrımını da zorlaştırıyor.
  - Renkte "yön" yok. Bu yüzden türün kaynaklarda gördüğümüz en önemli zorluk katmanı, yani yüzün döndüğünde farklı görünmesi, hiç çalıştırılmıyor.

## 2. Kaynaklarda ne görülüyor

- **Türkçe hazırlık siteleri:** Küp yüzleri çoğunlukla harfli (A–F) ([ilkokuldijital 3. sınıf](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/): küp açılımında karşı yüz, küp yuvarlamada üstteki harf). [bilsemteknik](https://bilsemteknik.com/bilsem-sorulari) "Küp Döndürme"yi 12 sık türden biri sayıyor. [bilsemplus küp soruları](https://www.bilsemplus.com/blog/kup-sorulari) açılımda "Karşılıklı yüzleri hayal et" ipucunu veriyor. Harf, okuma gerektirmese de bu yaş grubu için anlamsız simge; çocuk için şekil daha uygun.
- **NRICH, 7–11 yaş:** "[Dicey](https://nrich.maths.org/993)": altı renkli zar, üç görünüm, "maviye karşı hangi renk?". Bizim bugünkü sorunun neredeyse aynısı. "[A Puzzling Cube](https://nrich.maths.org/1140)": her yüz **renk + simge** (mor yıldızlı kırmızı, iki mavi çizgili sarı, yeşil kareli mor…), üç görünümden açılımı kurdurur.
- **Ohio ODMP:** "[Cube, Opposite Sides](https://u.osu.edu/odmp/?p=2831)": yüzlerde X, O, * gibi simgeler; hem "X'in karşısı ne?" hem "1. resimde **alttaki** yüz ne?" soruluyor. "[Painted face](https://u.osu.edu/odmp/?p=2809)": üç görünümde hangi yüzün boyandığını bulma.
- **NZCER ARBS:** "[Cubes and faces](https://arbs.nzcer.org.nz/node/5084)": yüzlerde iskambil simgeleri (sinek, kupa, karo, maça).
- **Hindistan yetenek sınavları ([testbook](https://testbook.com/reasoning/cubes-and-dice-reasoning)):** yüzlerde nokta, sayı, harf, simge, renk. Ortak yüz kuralı ve eleme kuralı. Standart zarda karşılıklılar toplamı 7.
- **İngiltere 11+ ([Atom Learning](https://atomlearning.com/blog/11-plus-spatial-reasoning), [Cognito](https://cognito.org/blog/11-plus-spatial-reasoning)):** yüzlerde daire, üçgen, baklava, çarpı, gölgeli bölge. Üçgen/ok "hangi komşuya bakıyor" kuralı. Eleme sırası: olmayan simge, karşılıklı yüz, yön.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim notu: "Kolay çizim" = `js/shapes.js` içinde zaten var, yalnız küp yüzüne yansıtmak gerekir (bkz. 4. bölüm).

| # | Ad | Tarif | Kademe | Çizim | Kaynak | bu yaş grubu / karışma riski |
|---|----|-------|--------|-------|--------|------------------------|
| 1 | **Renk + simge** | Her yüz hem kendi rengiyle boyanır hem ortasında beyaz, kendine özgü simge taşır (daire, üçgen, yıldız, kalp, artı, ay). Şık: aynı renkli simge. | Hepsi (varsayılan yapılmalı) | Kolay: `SHAPES` var | [NRICH 1140](https://nrich.maths.org/1140) | En güvenlisi. Renk körü çocuk simgeden ayırt eder. Kare ile baklavayı birlikte kullanma: kare, eğik yüzde baklava gibi görünür. |
| 2 | **Tek renk küp, simgeli yüzler** | Küp tek tonlu (kil gri ya da tek renk), yüzlerde 6 farklı koyu simge. Renk ipucu tamamen kalkar. | Orta, Zor | Kolay | [ODMP 2831](https://u.osu.edu/odmp/?p=2831), [Atom](https://atomlearning.com/blog/11-plus-spatial-reasoning) | Simgeler eğik yüzde küçülür; beşgen, altıgen ve daire karışır. Yalnız 1. maddedeki altılıyı kullan. |
| 3 | **Yönlü tek simge (ok / bayrak)** | Altı simgeden biri ok ya da bayrak; görünümden görünüme farklı yöne bakar. Çocuk "dönmüş ama aynı yüz" demeyi öğrenir. | Zor | Kolay (`arrow`, `flag`) | [Atom](https://atomlearning.com/blog/11-plus-spatial-reasoning) | Küpte **yalnız bir** yönlü simge olmalı; iki tane olursa aynı yüz mü farklı mı belirsizleşir. |
| 4 | **Çizgi sayısı (1-2-3 çizgi)** | Yüzlerde 1, 2, 3 paralel şerit (+ gerekirse nokta). Döndükçe yatay/dikey görünür. | Zor | Kolay (yeni küçük yol) | [NRICH 1140](https://nrich.maths.org/1140) ("2 mavi çizgi") | 2 çizginin yatayı ile dikeyi farklı yüz sanılabilir; Zor'da bilerek bu tuzak çalıştırılır. Kolay'da kullanma. |
| 5 | **Özel zar (nokta 1–6)** | Zar noktaları, ama karşılıklı yüzler toplamı 7 **değil** ("Bu zar sıradan zar değil"). | Orta | Kolay (daireler) | [testbook](https://testbook.com/reasoning/cubes-and-dice-reasoning) | Çocuk "7 kuralı"nı biliyorsa görünüme bakmadan yanlış cevap verir; yönergede söyle, şıklarda 7 tamamlayıcısını çeldirici yap. 2, 3, 6 nokta döndükçe farklı görünür (iyi). |
| 6 | **İskambil simgeleri** | Maça, kupa, karo, sinek + yıldız + ay. Kırmızı/siyah iki ton. | Orta | Orta: maça ve sinek için yeni yol gerekir | [NZCER](https://arbs.nzcer.org.nz/node/5084) | Kupa ile maça (ters kalp) tepetaklak görününce karışır; Zor için iyi tuzak, Kolay için değil. |
| 7 | **Yarı boyalı yüz** | Bir yüzün köşegenle yarısı boyalı; döndükçe boyalı yarı yer değiştirir. | Zor | Kolay (üçgen yol) | [Atom](https://atomlearning.com/blog/11-plus-spatial-reasoning) (gölgeli yüzler) | 3. maddedeki kural geçerli: küpte bir tane. Sağ yüzdeki gölgeyle karışmasın diye boyalı yarı koyu renkte olmalı. |
| 8 | **İç içe simge** | Simge içinde küçük simge (yıldız içinde nokta, daire içinde artı). Çeldirici: aynı dış şekil, farklı iç. | Zor | Kolay (`fig` `inner` destekliyor) | [ODMP 2831](https://u.osu.edu/odmp/?p=2831) | Eğik yüzde iç simge çok küçülür; küp boyutu 60'ın altına inmesin. |
| 9 | **Kil meyveler / nesneler** | Elma, armut, kiraz, çilek, havuç, mantar gibi resimler. Çocuğun en çok ilgisini çeken seçenek. | Kolay | Zor: emoji cihaza göre değişir, kil raster set gerekir (Canva hattı) | [NRICH 993](https://nrich.maths.org/993) mantığı, resimle | Elma/kiraz (ikisi kırmızı yuvarlak) yan yana olmasın. Emoji kullanma (bkz. gorsel-standart notu). |
| 10 | **Gizli yüz sorusu (soru çeşidi)** | Şekil değil, yeni soru kalıbı: "1. resimde küpün **altındaki** yüz hangisi?" Var olan renk/simgelerle çalışır. | Orta, Zor | Kod değişikliği küçük (cevap = karşı yüz of T) | [ODMP 2831](https://u.osu.edu/odmp/?p=2831), [ODMP 2809](https://u.osu.edu/odmp/?p=2809) | Kavram aynı (karşı yüz), çocuk "alttaki = üsttekinin karşısı" bağını kurar. |

**Tavsiyem:** 1. madde (renk + simge) bütün kademelerde varsayılan olsun; renk körlüğü riskini bir anda kapatır ve şıkları zenginleştirir. Zor'a 3 ve 4 eklenirse tür, kaynaklardaki "yön" zorluğunu da çalıştırır. 5 ve 10 ucuz çeşitlemeler. 9 güzel ama görsel üretim işi.

**Önerilen simge altılısı:** daire, üçgen, yıldız, kalp, artı, ay. Hepsi `SHAPES` içinde, siluetleri birbirinden çok farklı. Kullanma: kare (eğik yüzde baklava gibi), beşgen/altıgen (küçükken daireye benzer), damla/yarım daire (dönünce birbirine yakın).

## 4. Uygulama notu (koda geçilirse)

- **Yüze simge çizmek:** `fig()` 100×100 merkezli koordinatta çiziyor. `isoCube` içindeki yüzlere afin dönüşümle yansıt (a = s·0,866, b = s·0,5):
  - üst: `matrix(a/100, b/100, -a/100, b/100, 0, b)`
  - sol: `matrix(a/100, b/100, 0, s/100, -a/2, 1.5b+s/2)`
  - sağ: `matrix(a/100, -b/100, 0, s/100, a/2, 1.5b+s/2)`
  Simgeyi gölge (`bz-shade`) poligonundan **önce** çiz ki yan yüzde simge de gölgelensin, ışık tutarlı kalsın. Simgeyi yüzün %55–60'ı boyutunda tut.
- **Yön:** Bugün `roll()` yalnız hangi yüzün nerede olduğunu izliyor, yüzün kendi dönüşünü izlemiyor. Renk ve simetrik simgeler (daire, artı, yıldız) için bu yeterli. Ok, bayrak, çizgi, yarı boya için her yüze 0/90/180/270 dönüş bilgisi eklemek gerekir; devirme kuralları doğru tutulmazsa küp **imkânsız** görünür, bu en kolay hata noktası. Test olarak: 24 duruşun her birinde yönlü yüzlerin komşu yüze göre bakışı sabit kalmalı.
- **Şıklar:** `colorOpt` yerine yüz kimliğini (renk+simge) çizen bir `faceOpt` (`S.figSvg` ile). `PAL` yerine 6 yüz kimliği listesi; karşı yüz mantığı, `oppCandidates` ve açıklamalar değişmeden çalışır, yalnız `nameOf` simge adını da söylemeli ("kırmızı yıldızlı yüz").
- **Deneme modu:** `html.exam-on` dudak ve parlaklığı gizliyor; simge beyaz olduğu sürece okunur kalır. Koyu temada simgenin kenarı yüz renginin koyusu olmalı (kil dili).
- **Testler:** `tests/sizinti.test.js` şık sızıntısını ölçüyor; simgeli şıklarda "resimde görünmeyen simge" kendini ele verebilir (Kolay'da cevap eskiden hep resimde olmayan renkti). Bugünkü Kolay düzeltmesi (cevap 3. görünümde görünür) korunmalı.

## 5. Doğrulanamayanlar

- Resmî BİLSEM tablet sınavının küp yüzlerinde ne kullandığı gizli; yukarıdakiler gayriresmî Türkçe siteler ve yabancı benzer sınavlardan.
- Sayfalardaki örnek resimleri göremedim, yalnız metinlerini okudum; simge listeleri sayfa metninden.
- Simgelerin eğik yüzde tablette okunurluğu denenmedi; uygulamadan önce galeri aracıyla (`tools/galeri.html?cat=roll`) bakılmalı.
