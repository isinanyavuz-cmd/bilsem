# Ayna Görüntüsü (mirror): şekil araştırması

Tarih: 2026-12-06 · Repo: main, 3535471 · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün kullanılan şekiller (js/gen-spatial.js, `B.GEN.mirror`)

| Tür (`kind`) | Ne çiziliyor | Kademe |
|---|---|---|
| `grid` | Kareli desen (3×3 / 4×4 / 5×5 ızgara, 1–3 vurgu rengi) | Kolay ağırlıklı, Orta, Zor; En Zor'da yalnız bu (önce ayna sonra su = yarım tur) |
| `word` | Harf/rakam: F R P G J L 2 4 5 7 (`S.GLYPHS`), 1–3 tane, renkli | Kolay, Orta, Zor |
| `shapes` | 3×3 yerleşimde 3–5 parça: üçgen, yıldız, kalp, ok, damla, yarım daire + daire/kare/artı | Kolay, Orta, Zor |
| `clock` | Analog saat (akrep, yelkovan, turuncu tepe noktası) | Orta, Zor |

Her türde %40 olasılıkla ayna yerine **su yansıması** sorulur. Şekil kütüphanesinde (`js/shapes.js` `SHAPES`) kendiliğinden kiral (aynada değişen) yalnız `flag` ve `ell` var; ayna türü bunları doğrudan kullanmıyor.

**Eksik görülen**: hiç nesne/hayvan resmi yok, ayna hep dikey ya da yatay (çapraz yok), soru hep "aslı → görüntü" yönünde, çok adımlı yansıma yalnız En Zor'da ve yalnız ızgarada.

## 2. Kaynaklarda ne var (özet)

- Türk hazırlık siteleri yansımayı tablet sınavının olası tipleri arasında sayıyor, ama "garanti yok" diyor; örnekler hep b→d harfi, ok, kare, harf (bilsemteknik, egitimweb, bilsemplus, xyzakademi). Resmî içerik gizli.
- 11+ sözel olmayan akıl yürütme (İngiltere) yansımada dikey, yatay ve **çapraz** ayna çizgisi kullanıyor; tipik çeldirici "dönmüş kopya" (döndürme/yansıma tuzağı) ve "işaret yanlış köşede". Asimetrik F, L, köşesi işaretli dik üçgen, ok, saat kullanılıyor.
- Kanguru 2018 (3–4. sınıf) S22: bir cam karo kenarı boyunca **arka arkaya** aynalanıyor, en sağdaki karo soruluyor.
- NRICH (7–11 yaş): renkli blokların ayna görüntüsünü kurma; kare üzerinde ayna yeri bulma; cam masaya yansıyan dijital saat.
- education.com (2. sınıf): bir grup resim içinde **birbirinin ayna görüntüsü olan ikiliyi** bulma.
- Araştırma (Gregory vd. 2011, PMC3233365): çocuklar sağ-sol (dikey eksen) yansımada, alt-üst (yatay eksen) yansımaya göre yaklaşık iki kat daha çok hata yapıyor; 6–8 yaşta bile bu ayrım tam oturmamış olabiliyor. Deneyde makas, tarak, anahtar gibi gündelik nesneler kullanılmış. Sonuç: bu yaş grubu için ayna (sağ-sol) sudan daha zor; kademe ayarında bu hesaba katılmalı.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

Çizim zorluğu: **K** kolay (birkaç path, kil dudak+gövde+parlaklık hazır yardımcılarla), **O** orta (özel path ama tek renk), **Z** zor (çok parçalı ya da yeni yardımcı ister).

| # | Ad | Tarif | Kademe | Çizim | Karışma / not |
|---|---|---|---|---|---|
| 1 | **Yöne bakan hayvan silüetleri** | Balık, kuş, salyangoz, ördek, tavşan: tek renk kil gövde + göz noktası + bir asimetrik işaret (kuyruk yukarı, kanat açık). Çocuk "hangi yöne bakıyor"a göre çözer. Su yansımasında baş aşağı. | Kolay | O | Simetrik hayvan (kelebek, ön yüzden kedi) kullanma, aynada değişmez. Göz ve kuyruk gibi en az iki ipucu olsun ki dönmüş kopya ile karışmasın. |
| 2 | **Gündelik kiral nesneler** | Anahtar (dişleri tek tarafta), makas, çaydanlık/fincan (kulp bir yanda), çekiç, ayakkabı, eldiven/el (başparmak). Araştırmadaki uyarıcılara yakın. | Kolay–Orta | O | Eldiven/elde başparmak tek ipucu; Orta'da kullan. Fincan tek başına aynada "kulp sağa/sola"; çeldiriciye dönmüş fincan koy. |
| 3 | **Yön levhası ve kıvrık oklar** | Sağa dönüş oku, U dönüşü, kıvrık ok, ok + nokta. Kaynaklarda ok en sık geçen figür. | Kolay | K | Düz yukarı ok aynada değişmez, kullanma (ya da yalnız "değişmeyen hangisi" sorusunda). |
| 4 | **Renkli blok sırası** | 3–5 blok yan yana ya da basamak gibi üst üste (NRICH ReflectoR). Aynada sıra ters döner, aynaya yakın blok yakın kalır. | Kolay–Orta | K (`S.block`) | Kırmızı-yeşil aynı soruda yan yana olmasın; renkle birlikte şekil işareti (nokta, çizgi) ver ki renk körü de çözebilsin. |
| 5 | **Zar ve domino yüzleri** | Zar 2, 3, 6 yüzü ve asimetrik domino (ör. 1|3 çapraz). Aynada 2 ve 3'ün çaprazı yön değiştirir; 6'nın sıraları döner. | Orta | K (daire + kare) | 4 ve 5 aynada değişmez, kullanma. 2 ve 3 yarım turda da değişmez; çeldirici seçimini buna göre yap. |
| 6 | **Ev/araba sahnesi** | Kil ev: kapı bir yanda, baca öbür yanda, pencere üstte; ya da yan görünüşte araba (ön/arka farklı). Şekillerden resim türünün daha "dünya" hali. | Orta | O | Ev önden simetrik çizilirse soru anlamsız; asimetri en az iki noktada olsun. |
| 7 | **Çapraz ayna** | Kareli desen ya da bayrak, 45° eğik ayna çizgisine göre yansır (11+ NVR). Mevcut ızgarada transpoz işlemi zaten var. | Zor (En Zor adayı) | K (yalnız eğik `mirrorLine`) | bu yaş grubu için zor; yalnız 3×3 ızgarada başla. "Çeyrek tur" kopyasıyla çok karışır, bu iyi bir çeldiricidir. |
| 8 | **Ardışık yansıma şeridi** | Karo bir kenar boyunca 3 kez aynalanır, sonuncusu sorulur (Kanguru 2018 S22). Çift sayıda yansıma aslını verir; içgörü sorusu. | Zor | K (mevcut karo + kopyala) | Okuma gerektirmez, şerit resmi yeter. Başta 2 kopya göster, son kutu soru işareti. |
| 9 | **Ters yön: aslını bul** | Görüntü verilir, "aynanın önündeki hangisi" sorulur. Mevcut tüm resimlerle çalışır, yeni şekil değil yeni yön. | Orta | Çizim yok | Aynı cevabı verir (ayna kendi tersidir) ama çocuk için farklı hissettirir; açıklamada belirt. |
| 10 | **Ayna ikilisini bul** | 4 resimden ikisi birbirinin ayna görüntüsü, öbürleri dönmüş kopya (education.com 2. sınıf). "Farklı olan" ile karıştırmamak için soru "hangi ikisi aynada birbirine bakar". | Orta–Zor | Çizim yok (dokunuşla iki seçim gerekir, arayüz işi) | Tek dokunuşlu şık yapısına sığmazsa şıklar ikili kart olarak çizilebilir. |
| 11 | **Dijital saat** | 7 parçalı rakamlarla 12:51 gibi saat; aynada rakam sırası ve her rakam ters (2↔5 benzeri). NRICH "Reflected Clock". | Zor | O (7 parçalı rakam yardımcısı) | 2 ve 5 aynada birbirine çok benzer; yalnız Zor'da. 1 ve 8 aynada değişmez, 1–2 tanesi kalsın ama hepsi olmasın. |
| 12 | **Noktalı kâğıtta çizgi resim** | Nokta ızgarasında kapalı çizgi şekil (tavşan kulağı, roket, şimşek). Bond "Mirror, mirror" bulmacası. | Orta | O (polyline + `Grid`) | İnce çizgi koyu temada zayıf görünebilir; `W.bold` kullan. |

Ek küçük fikir (yeni şekil değil): harf listesine aynada değişmeyen harfler (A, H, M, O, T, V, X, 8) **yalnız çeldirici olarak değil**, "aynada hangisi değişmez" sorusu için ayrı bir alt soru olarak eklenebilir. xyzakademi bu harfleri simetri konusunda listeliyor. Ancak bu daha çok Simetri (`sym`) türüne yakın; çakışmaması için orada değerlendirilmeli.

## 4. Uygulama notu

- **En çok getirisi olan ilk üç**: (1) hayvan silüetleri, (3) yön levhaları, (5) zar yüzleri. Üçü de `scenePic` / `objDraw` hattına `SHAPES` içine yeni kiral giriş (`chiral: true`) eklenerek sokulabilir; P (yer) ve O (yön) dönüşüm ayrımı hazır, yakın çeldiriciler ("yer doğru, kendi yönü çevrilmemiş") bedavaya gelir.
- (7) çapraz ayna ve (8) ardışık yansıma ızgara koduyla az iş; En Zor'a çeşit katar (bugün En Zor tek kalıp).
- (2), (6), (11), (12) yeni çizim ister; Kolay/Orta'yı zenginleştirmek için ikinci dalga.
- (9) ve (10) şekil değil soru yönü; (10) arayüzde çift seçim gerektirebilir.
- Kademe: araştırma sağ-sol yansımanın bu yaş grubuna alt-üstten daha zor geldiğini söylüyor; Kolay'da su yansıması oranı %40'tan yukarı çekilebilir (tahmin, çocukla ölçülmedi).
- Renk: COLORS'ta kırmızı ve yeşil var; renkle ayırt edilen şıklarda bu ikisini aynı soruda yan yana kullanma, şekil işaretiyle destekle.
- Yeni üreticide çeldirici adayını 3'ten fazla ver (Q.finish dengelemesi, `tests/sizinti.test.js`).

## 5. Kaynaklar (açılıp kontrol edildi)

- bilsemteknik, soru tipleri (yansıma: "Aynadaki görüntü hangisi?"): https://bilsemteknik.com/bilsem-sorulari
- egitimweb, 1. sınıf rehberi, Soru Tipi 6 su/ayna yansıması: https://egitimweb.com/konu/bi-lsem-1-sinif-deneme-sinavi-ve-hazirlik-rehberi.676/
- bilsemplus, 3. sınıf örnek (b/d/p/q): https://www.bilsemplus.com/blog/bilsem-3-sinif-ornek-sorular
- xyzakademi, yansıma ve simetri (ok, harf, simetrik nesneler): https://www.xyzakademi.com.tr/bilsem-konu-anlatimi-ve-cozumlu-sorular/
- Seneca, 11+ NVR "find the reflection": https://senecalearning.com/en-GB/revision-notes/11/non-verbal-reasoning/11-non-verbal-reasoning/1-1-1-find-the-reflection-example
- Open Exam Prep, Kent Test dönme ve yansıma (çapraz ayna, tuzaklar): https://open-exam-prep.com/study-guides/uk-kent-test/non-verbal-spatial-reasoning/spatial-rotation-reflection
- Kanguru 2018, 3–4. sınıf (S22 ardışık ayna): https://www.mentalup.co/img/blog/kangaroo-questions/2018_Grade-3-4.pdf
- NRICH, ReflectoR ! RotcelfeR (renkli bloklar): https://nrich.maths.org/6862/clue
- NRICH, Let Us Reflect (kare ve ayna yeri): https://nrich.maths.org/problems/let-us-reflect
- NRICH, Reflected Clock (dijital saat): https://nrich.maths.org/node/64710
- education.com, Find the Mirror Image (2. sınıf): https://www.education.com/worksheet/article/find-mirror-image
- Bond Logic Puzzles, Mirror Mirror (ızgarada çizim): https://cdn.oxfordowl.co.uk/2019/04/23/14/29/39/401/Bond_LogicPuzzles_WarmUp_MirrorMirror.pdf
- Cuemath, ayna ve su görüntüleri (harf, rakam, ok, nesne): https://cuemath.com/learn/maths-olympiad-mirror-and-water-images
- Gregory vd., çocuklarda ayna hataları (sağ-sol > alt-üst): https://pmc.ncbi.nlm.nih.gov/articles/PMC3233365

Not: CogAT sözel olmayan bölümünde ayrı yansıma tipi yok (yalnız kâğıt katlama); NNAT uzamsal görselleştirme sayfasında yansıma geçmiyor. Bu yüzden bu iki testten şekil önerisi alınmadı.
