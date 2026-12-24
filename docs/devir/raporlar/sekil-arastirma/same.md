# Aynısını Bul (same): şekil araştırması

Tarih: 2026-12-06 · Yalnız araştırma, kod değişmedi (main 3535471 üzerinden okundu).

## 1. Bugün kullanılanlar (js/gen-attention.js, `B.GEN.same`)

Soruların %60'ı **renkli ızgara**, %40'ı **şekil dizisi**.

| Biçim | Kademe | Ne çiziliyor | Çeldirici nasıl üretiliyor |
|---|---|---|---|
| Renkli ızgara | Kolay 4×4/7 kare, Orta 5×5/11, Zor 6×6/15, (En Zor 7×7/21, 4 renk) | `S.gridSvg`: kare hücreler, 3-4 renk (COLORS'tan rastgele) | `G.nudge`: bir hücreyi taşı veya rengini değiştir |
| Şekil dizisi | Kolay 4, Orta 6, Zor 8, (En Zor 9 şekil) | daire, kare, üçgen, yıldız, kalp, artı; en zorda ok, üçgen, kalp, damla + 0/90/180/270 dönüş | yan yana iki şekli değiştir, renk değiştir, biçim değiştir (en zorda dönüş) |

Gözlemler:
- Yalnız iki görsel aile var: düz renkli kareler ve tek parça düz şekil. `js/shapes.js` zaten **içi boş / çizgili dolgu, boy, iç şekil (`f.inner`), ayna** destekliyor ama `same` bunları hiç kullanmıyor.
- Ayrım hep renk veya konum. **Renk körlüğü riski**: ızgarada tek fark çoğu zaman bir hücrenin rengi. Paletteki kırmızı / yeşil / turuncu kırmızı-yeşil renk körü bir çocuk için birbirine karışır (erkeklerin yaklaşık 12'de 1'i).
- `Farkı Bul` (diff) türü de şekil + renk + dolgu + boy + dönüş kullanıyor. Yeni `same` şekilleri oradan farklı olmalı ki iki tür birbirinin kopyası olmasın.

## 2. Kaynaklarda bu soru tipi neye benziyor

- **TVPS-4 "Visual Discrimination"**: bir hedef ve 5 şık, yalnız biri tıpatıp aynı, diğerleri çok yakın benzer. Siyah-beyaz çizgi çizimler; örnek b ile d ayrımı. Aynı testteki "Form Constancy" ise dönmüş/büyümüş aynı şekli aratır (bu bizde `rotate` türüne düşer, `same` için önerilmez).
- **MEB görsel dikkat kitapçığı (Kemer İlçe MEM)**: 1. sınıfta 6/9, b/d, Q/O, 5/S, j/J, 8/B çiftleri; "verilen şekil sırasının aynısından kaç tane var" alıştırması. Türkiye'deki okul pratiği burada.
- **MentalUP BİLSEM hazırlık kitabı**: "Hepsi Aynı" sorusunda fark, şeklin içindeki turuncu noktanın eksikliği; şekillerin içinde artı, eksi, daire işaretleri.
- **Woodcock-Johnson IV**: Number Pattern Matching (831 138 831 183 gibi rakam kümelerinden aynı ikiliyi bulma), Pair Cancellation (hedef ikiliyi satırlarda arama).
- **Okul öncesi / ilkokul eşleştirme setleri**: desenli eldiven ve kar tanesi eşleştirme (PreKinders), simetrik desenli eldiven çiftleri (Wunderkiddy), "iki aynı robotu bul" (TeachSimple, Adobe Stock örnekleri), "aynı iki canavarı çizgiyle birleştir" (TeacherVision).
- **NHS çocuk ergoterapi notu**: boncukları renk/boy/şekle göre ayırma, domino, Snap, Pairs; b/d gibi benzer semboller.
- BİLSEM resmî içeriği gizli. Gayriresmî 2. sınıf listelerinde (bilsemteknik) ayrı bir "aynısını bul" başlığı yok; en yakınları Gölge, Yansıma ve Farklı Olan. Yani bu tür BİLSEM'de doğrudan değil, dikkat ve algı becerisi olarak yer alıyor.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** = mevcut yardımcılarla hemen, **O** = yeni küçük çizici (SVG yolu, 30-60 satır), **Z** = yeni çizici + dikkatli tasarım.

| # | Ad | Tarif | Kademe | Çizim | Risk / not | Kaynak |
|---|---|---|---|---|---|---|
| 1 | **İç işaretli şekil** | Büyük şeklin içinde küçük işaret (nokta, artı, eksi, küçük daire/üçgen). Dizi veya 2×2 kart. Çeldirici: iç işaret eksik, başka işaret, başka renk, başka köşeye kaymış. | Kolay, Orta | K (`f.inner` zaten var) | İç işaret küçük: tablette en az 14 px olmalı. Renk yerine işaret biçimi değişsin. | MentalUP kitabı |
| 2 | **Zar / domino noktaları** | Zar yüzü ya da domino taşı (iki yarı). Çeldirici: bir nokta eksik/fazla, 2-3-6 yüzünün 90° dönmüşü, domino yarıları yer değiştirmiş. | Kolay (tek zar), Orta (domino), Zor (3 domino dizisi) | K-O (yuvarlatılmış kare + daireler) | Renk gerektirmez, renk körü için güvenli. Dönmüş 2/3/6 ince bir fark, Zor'da kullan. | NHS ergoterapi (domino, eşleştirme oyunları) |
| 3 | **Boncuk dizisi** | İpe dizili 5-9 boncuk: yuvarlak, küp, silindir, damla; renk + biçim. Çeldirici: iki boncuk yer değiştirir, bir boncuğun biçimi değişir, ipin ucu. | Kolay 5, Orta 7, Zor 9 | O (ip çizgisi + kil boncuklar, `S.rope` var) | Mevcut şekil dizisine çok benzer: onun yerine geçebilir, ek olarak değil. | NHS (boncuk ayırma), bilsemteknik (boncuk örüntüleri) |
| 4 | **Ayna ikizi işaretler** | b/d/p/q, 6/9, 2/5, S/Z, F ve aynası gibi işaretlerden 3-4'lü kart. Çeldirici: bir işaret aynalanmış veya ters dönmüş. | Orta, Zor | K (`GLYPHS` ve ayna çizimi `gen-spatial`'da var) | Okuma gerektirmez ama harf tanır; bu yaş grubu için uygun. `mirror` türüyle karışmasın diye tek işaret değil, dizi sor. | MEB görsel dikkat kitapçığı, TVPS-4 (b/d) |
| 5 | **Robot yüzü** | çocuğun robot maskotuna benzer kafa: anten 1/2, göz yuvarlak/kare, ağız düz/gülen, yanak düğmesi sayısı, kulak. Çeldirici: tek parça farklı. | Orta, Zor | O | Çocuğu en çok çekecek seçenek. Parça sayısı arttıkça Zor olur. Renk yerine biçim değiştir. | TeachSimple robot eşleştirme, TeacherVision canavar eşleştirme |
| 6 | **Desenli eldiven / çorap** | Eldiven silüeti üzerinde şeritler, noktalar, zikzak, kalp. Çeldirici: şerit sırası, nokta sayısı, zikzak yönü. | Orta | O (silüet yolu + desen) | Desen ince olursa tablette seçilmez; en çok 3 desen bandı. | PreKinders eldiven eşleştirme, Wunderkiddy simetrik eldiven |
| 7 | **Nokta ızgarasında çizgi deseni** | 3×3 (Zor'da 4×4) nokta, aralarında 4-7 çizgi parçası (geometri tahtası gibi). Çeldirici: bir parça başka iki noktaya, ya da çapraz yönü ters. | Orta, Zor | K-O (çizgi + daire) | Tek renk, siyah çizgi: renk körü için en güvenli; deneme modunun sade görünümüne de uyar. | TVPS-4 (siyah-beyaz çizgi çizimler) |
| 8 | **Kar tanesi** | 6 kollu; her kolun ucunda çatal, daire, baklava veya ok. Çeldirici: tek kolun ucu farklı ya da ara dallar eksik. | Zor | O (bir kol çiz, 6 kez döndür) | Simetri yüzünden dönmüş hali aynı sayılır: anahtar fonksiyonu dönüşü 60°'ye göre normalleştirmeli. | PreKinders kar tanesi eşleştirme |
| 9 | **Kilim motifi kartı** | Kare kart içinde basamaklı geometrik motif: göz (baklava içinde nokta), muska (üçgen), yıldız, koçboynuzu, akrep (basamaklı baklava). Çeldirici: bir basamak eksik, bir çengel ters. | Zor | Z (ızgara üzerinde basamaklı çokgen) | Kültürel ve çok çekici; ama motifler birbirine benziyor (akrep/ejder), bu yüzden yalnız Zor'da. Önce piksel-ızgara (6×6) ile basit çiz. | Wikipedia "Kilim motifs" |
| 10 | **Rakam kümesi kartı** | 3-4 haneli kümeler: 831 / 138 / 813 / 183. Çeldirici: hanelerin yeri değişmiş, 6↔9. | Orta | K (metin) | Okuma değil sayı tanıma; ama `numseq`/`code` gibi sayı türleriyle karışabilir. Düşük öncelik. | Woodcock-Johnson IV Number Pattern Matching |
| 11 | **Mevcut diziye dolgu ve boy** | Şekil dizisinde içi boş / çizgili ve küçük boy da değişsin. | Orta, Zor | K (`fill`, `size` var) | `diff` türü aynı özellikleri kullanıyor; sadece dizide, karışmaz. | TVPS-4 (benzer şık), NHS (renk/boy/şekil) |

## 4. Uygulama notu (tavsiye)

1. **İlk paket (ucuz, çizici değişmeden)**: 1 İç işaretli şekil, 2 Zar/domino, 4 Ayna ikizi işaretler, 11 Dolgu/boy. Bunlar `S.figAt`, `f.inner`, `f.fill`, `f.size`, GLYPHS ile yazılır; yeni `same` alt biçimleri olarak `rng.pick` ile karışık sorulur.
2. **İkinci paket (yeni küçük çiziciler)**: 3 Boncuk dizisi (mevcut şekil dizisinin yerine), 7 Nokta-çizgi deseni, 5 Robot yüzü, 6 Eldiven.
3. **Üçüncü paket**: 8 Kar tanesi, 9 Kilim motifi.
4. **Renk körlüğü düzeltmesi (yeni şekilden bağımsız)**: ızgarada "recolor" farkı kırmızı↔yeşil↔turuncu arasında olmasın; renk farkı ancak mavi/sarı/mor gibi açıklığı farklı tonlarla olsun ya da renkle birlikte bir hücre de kaysın. Kaynak: Game Accessibility Guidelines, Colour Blind Awareness.
5. **Çeldirici kuralı**: her yeni biçimde en az 6 aday çeldirici üret ki `Q.finish` dengeleyebilsin (proje kuralı). Simetrik şekillerde `key` dönüşü normalleştirmeli (zar 1-4-5, kar tanesi 60°).
6. **Okuma gerekmez**: hepsi tek yönergeyle ("Üstteki ... tıpatıp aynısı hangisi?") çalışır.
7. Önerilmeyen: dönmüş/büyütülmüş "aynı şekli tanı" (TVPS Form Constancy). "Tıpatıp aynı" kuralıyla çelişir ve `rotate` türüyle çakışır.

## 5. Kaynaklar (hepsi 2026-12-06'da açıldı)

- TVPS-4 alt testleri (Riot IQ özeti): https://www.riotiq.com/articles/specific-iq-tests-and-formats/what-is-the-tvps-4
- MEB, Yaratıcı ve görsel dikkat geliştirme egzersizleri, veli kitapçığı (Kemer İlçe MEM): https://kemer07.meb.gov.tr/meb_iys_dosyalar/2020_04/29091652_YARATICI_VE_GORSEL_DYKKAT_GELYYTYRME_EGZERSYZY_EBEVEYNLERE_KYTAPCIK.pdf
- MentalUP BİLSEM'e hazırlık kitabı (1-4. sınıf): https://www.mentalup.net/blog/bilsem-soru-cevap/bilsem-hazirlik-kitabi-1-2-3-4-sinif.pdf
- bilsemteknik 2. sınıf soru türleri: https://bilsemteknik.com/bilsem-sorulari/2-sinif
- Woodcock-Johnson IV alt testleri: https://dyslexiaactionshop.co.uk/news/exploring-cognition-with-woodcock-and-johnson-iv-tests-of-cognitive-abilities.html
- WISC Symbol Search / Coding: https://en.wikipedia.org/wiki/WISC-R
- NHS çocuk ergoterapi, görsel algı becerileri: https://www.wsh.nhs.uk/CMS-Documents/Services/paediatric-occupational-therapy-pre-school-resourc/e.-Visual-Perception-Skills.pdf
- The OT Toolbox, görsel ayırt etme: https://www.theottoolbox.com/tag/visual-acuity/
- PreKinders kar tanesi ve eldiven eşleştirme: https://www.prekinders.com/snowflake-matching-cards
- Wunderkiddy simetrik eldiven: https://wunderkiddy.com/toddlers-activity/mittens-3
- TeachSimple robot eşleştirme: https://teachsimple.com/product/find-its-similar-20-exercises-of-robots
- TeacherVision "Match the Monsters": https://www.teachervision.com/comparing-objects/match-monsters
- Kilim motifleri: https://en.wikipedia.org/wiki/Kilim_motifs
- Renk körlüğü (okul): https://www.colourblindawareness.org/education/pre-school-primary-school/
- Game Accessibility Guidelines, rengi tek işaret yapma: https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/

Açılamayan / kullanılmayan: Editör Yayınevi 2. sınıf BİLSEM örnek PDF'leri (sunucu hatası verdi), ETS Identical Pictures testi (ayrıntı yalnız el kitabında).
