# Küp Sayma (cubes): şekil araştırması

Tarih: 2026-12-06 · Kod tabanı: main 3535471 · Yalnız araştırma, koda dokunulmadı.

## 1. Bugün uygulamada ne var

Üreteç `B.GEN.cubes` (js/gen-spatial.js), çizim `S.cubes` (js/shapes.js).

- **Tek yapı ailesi: izometrik "yükseklik haritası".** Izgaradaki her hücrede dikey bir küp sütunu (`h[x][y]`). Arka köşe en yüksek, öne doğru yükseklik artmıyor; bu yüzden her sütunun tepesi hep görünür, gizli küp yalnızca "tepenin altındakiler".
- **Boyutlar:** Kolay 3×2/2×3/3×3, 5-9 küp, en çok 3 kat · Orta 3×3, 11-17 · Zor 3×4/4×4, 18-26, 4 kat · 4. kademe (kodda duruyor, En Zor arayüzden kaldırıldı) 4×4/5×4, 26-40.
- **İki soru kökü:** "Toplam kaç küp var?" ve (Orta ve üstünde %30-50) "Kesik çizgili 3×3×3 büyük küpe tamamlamak için kaç küp gerekir?"
- **Görünüm:** Canva kil küp resimleri (`assets/kil/kup-sari/mavi/kirmizi.webp`); komşu küpler (x+y+z) sırasına göre üç renge boyanıyor (süs amaçlı, renk soruya katılmıyor).
- **Cevap:** sayı şıkları (`Q.finishNum`); çeldiriciler alt kat sayısı ve "görünen küp sayısı".

Eksik olanlar: başka yapı biçimi yok (merdiven, piramit, köprü, çerçeve), gizli sütun yok, görsel şıklı soru yok, iki resim karşılaştırma yok, renk ya da üstten plan yok.

## 2. Kaynaklarda küp sayma nasıl soruluyor

- Türk hazırlık siteleri küp saymayı 12 temel tipten biri sayıyor; yapıların çoğu **kule kümesi**, ana tuzaklar: "havada küp durmaz", **arkada alçak çatı atlanır**, arkadaki kule resimde yukarıda olduğu için yüksek sanılır ([bilsemteknik küp sayma](https://bilsemteknik.com/bilsem-sorulari/kup-sayma), [12 soru tipi](https://bilsemteknik.com/bilsem-sorulari)).
- 2. sınıf yayınevi örneğinde ayrıca **boyalı büyük küp** sorusu var: 8 küplük küpün dışı boyanınca 3 yüzü boyalı kaç küp olur ([Editör 2. sınıf, s. 9](https://www.editoryayinevi.net/B%C4%B0LSEM/2/2-sinif-bilsem-editor-cozumlu-soru/files/basic-html/page9.html)).
- 3. sınıf örnek sınavda "**en az** kaç birim küp vardır" kökü geçiyor ([MentalUP 3. sınıf PDF](https://www.mentalup.net/blog/bilsem-soru-cevap/3-sinif-a.pdf)).
- Hazırlık uygulamalarında küp sayma yanında "üstten ve önden görünüşü verilen yapıyı bul" tipi de var ([İlkokul Dijital 3. sınıf BİLSEM](https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/)).
- Kanguru Matematik 1-2. sınıf: "Beş şekil küplerin yüz yüze yapıştırılmasıyla yapıldı. **Hangisinde en çok küp** var?" (görsel şıklı) ([Math Kangaroo 2020 örnek](https://kaplandm.github.io/FVE/contest_MK_sample_2020.pdf)).
- NRICH (7-11 yaş): **iniş-çıkış merdiveni**, **kare katlı piramit** (en üst küpün altındakileri düşün), L, artı ve çıkıntılı yapılar, 3×3×3 küpü delme ([Up and Down Staircases](https://nrich.maths.org/2283), [Picture a pyramid / staircases](https://nrich.maths.org/10245), [Building Blocks](https://nrich.maths.org/2343/note), [Lower primary cube activities](https://nrich.maths.org/10827)).
- Kanada okul etkinlikleri: **üstten planda sayılar** (her karede kule yüksekliği) ve "gökdelen" oyunu: hangi kulenin hangisini sakladığı ([OISE Skyscrapers](https://www.oise.utoronto.ca/robertson/lesson-plans/skyscrapers), [CEMC POTW: 9 mu 10 mu?](https://www.cemc.uwaterloo.ca/pandocs/potw/2020-21/English/POTWA-20-G-30-S.html)).
- Genel yetenek testleri: blok sayma sorularında yanlışların çoğu gizli küpü atlamaktan ([practiceaptitudetests](https://www.practiceaptitudetests.com/resources/spatial-reasoning-question-types/)). CogAT, NNAT, Raven'da küp sayma yok (CogAT sözel olmayan: matris, kâğıt katlama, sınıflama, [testprep-online](https://www.testprep-online.com/cogat-nonverbal)); bu tip daha çok Türk hazırlık kaynaklarına ve Kanguru'ya özgü.

## 3. Önerilen yeni şekiller (öncelik sırasıyla)

"Çizim" sütunu: **Kolay** = bugünkü `S.cubes(h[x][y])` yükseklik haritasıyla hemen çizilir; **Orta** = küçük ek gerekir; **Zor** = çizici değişmeli.

| # | Şekil / yapı | Tarif | Kademe | Çizim | Kaynak |
|---|---|---|---|---|---|
| 1 | **Merdiven** | Tek ya da iki sıra basamak: 1-2-3(-4). Çeşit: iniş-çıkış (1-2-3-2-1). Gizli küp sezgisini öğretmenin en temiz yolu. | Kolay (tek sıra), Orta (iki sıra, iniş-çıkış) | Kolay | NRICH 2283 |
| 2 | **Gizli arka sütun ("alçak çatı")** | Öndeki yüksek kule arkadaki alçak sütunun yalnız tepesini ya da bir yüzünü gösteriyor. Hazırlık sitelerinin bir numaralı tuzağı. | Orta, Zor | Orta: `heights()` "öne doğru artmaz" kuralını gevşetip her sütunun en az bir yüzünün göründüğünü denetleyen bir görünürlük testi gerekir | bilsemteknik küp sayma |
| 3 | **Hangisinde en çok/en az küp?** | 4 küçük yapı şıklarda; çocuk saymadan sezgiyle de karşılaştırabilir. Sayı okumayı azaltır. | Kolay (farklar ≥2), Orta (fark 1, gizli küp farkı) | Kolay (4 küçük `S.cubes` şık svg'si) | Kanguru 2020 1-2. sınıf |
| 4 | **Önce-sonra: kaç küp alındı / eklendi?** | Aynı yapının iki resmi, ok ile; bir ya da birkaç küp alınmış. Alınan küp gizli bir küpü açığa çıkarabilir. | Orta, Zor | Kolay (iki yükseklik haritası yan yana + `S.arrow`) | bilsemteknik "eksik küp" mantığı, NRICH 2343 |
| 5 | **Kare katlı piramit** | 3×3 + 2×2 + 1 = 14 (ya da 2×2+1 = 5). Ortadaki tepe küplerinin altındakiler gizli. | Kolay (5), Zor (14) | Orta: merkezli kat, arka köşe en yüksek değil; görünürlük testi (madde 2) ile birlikte | NRICH 10245 |
| 6 | **Harf/rakam biçimli düz yapı (L, T, artı, U)** | Tek kat ya da tek çıkıntılı, hepsi görünür; ilk soru için ısınma. | Kolay | Kolay | NRICH Building Blocks 2343 |
| 7 | **Üstten plan + sayılar** | Kareli planda her karede sayı (kule yüksekliği); "Bu plandaki yapı hangisi?" (4 izometrik şık) ya da "Kaç küp var?". | Orta, Zor | Kolay (`S.board` + sayı + şıklarda `S.cubes`) | OISE Skyscrapers, CEMC POTW, İlkokul Dijital "iki görünüşten model" |
| 8 | **Renk saymalı yapı** | "Bu yapıda kaç tane mavi küp var?" Her sütun tek renk olursa gizli küplerin rengi de bellidir. | Orta | Orta: `S.cubes`'a renk işlevi ekle (bugün renk x+y+z'ye göre süs) | (Türk yayınlarında renkli küp çizimleri yaygın; ayrı kaynak bulunamadı, kendi önerim) |
| 9 | **İçi boş çerçeve / kuyu** | 3×3 halka (8 küp), iki katlı halka (16). "Ortada küp yok" düşüncesi. | Orta | Orta: ortadaki boşluğun arkadan görünmesi için çizim sırası yeterli, ama boşluğun belli olması için zemin gölgesi iyi olur | NRICH 2343 (çıkıntılı yapılar), kendi önerim |
| 10 | **2×2×2 / 3×3×3 tamamlama genişletmesi** | Bugünkü "büyük küpe tamamla"nın Kolay sürümü: 2×2×2 (8) büyük küp, 1-3 eksik. | Kolay | Kolay (`box=[2,2,2]`) | bugünkü üreteç |
| 11 | **Boyalı büyük küp** | 2×2×2 küpün dışı boyanır, "kaç küpün 3 yüzü boyalı?" (hepsi, 8). 3×3×3'te "hiç boyası olmayan kaç?" (1). | Zor (yalnız 2×2×2 ve "hiç boyasız" kökü) | Orta (bir küpü dışarı çekilmiş gösterme) | Editör 2. sınıf s. 9 |
| 12 | **Köprü / kemer** | İki ayağın üstünde yatan sıra; altında boşluk. | Zor | Zor: yükseklik haritası havada küp çizemez; `S.cubes`'un voksel listesi alması gerekir | NRICH 2343 (çıkıntılı yapılar) |

Alınmaması önerilen: **"en az / en çok kaç küp olabilir"** (gizli küpün belirsiz olduğu yapılar). Sınav örneklerinde geçiyor ama tek doğru cevabı yalnız "havada küp durmaz + tam dolu" varsayımıyla var; bu yaş grubuna kafa karıştırıcı. Madde 2 ile aynı beceriyi ölçer.

## 4. bu yaş grubu uygunluğu ve karışma riski

- **Renk:** üç ton sarı/mavi/kırmızı, kırmızı-yeşil çifti yok; renk körlüğü için güvenli. Renk saymalı soru (8) eklenirse yalnız renge değil, mavi ↔ sarı gibi parlaklığı çok farklı çiftlere dayanmalı; kırmızı-turuncu yan yana olmamalı.
- **Süs renk + renk sorusu çakışması:** bugünkü karışık boyama (x+y+z) renkli soruda kullanılırsa gizli küpün rengi belirsiz olur. Renk sorusunda "sütun tek renk" kuralı şart.
- **Karışık yapılar:** 5×4 ve 4 kat (4. kademe, 26-40 küp) bu yaş grubu için üst sınırda; yeni biçimlerde 20 küp üstüne çıkmamak önerilir.
- **Benzer şık riski (madde 3, 7):** şıklardaki yapılar aynı boyut/renkte olursa ayırmak zor; şık yapıları en az bir sütun farklı olmalı, aynı tonda çizilmeli (renk ipucu vermesin).
- **Gizli sütun (2, 5):** öndeki kule arkadakini tamamen saklarsa soru çözümsüzleşir; her sütunun en az bir yüzü görünmeli.
- **Boyalı küp (11):** soyut; yalnız Zor'da ve tek kökle.

## 5. Uygulama notu

- Önerilen ilk paket (hepsi bugünkü çiziciyle): **1 Merdiven, 3 En çok küp, 4 Önce-sonra, 6 Harf biçimli, 10 2×2×2 tamamlama**. Bunlar yalnız yükseklik haritası üreten küçük işlevler; `S.cubes` değişmez.
- İkinci paket: **2 Gizli arka sütun, 5 Piramit, 7 Üstten plan, 8 Renk** için `S.cubes`'a (a) görünürlük denetimi, (b) isteğe bağlı renk işlevi eklenmeli. Görünürlük: her sütunun tepe ya da ön yüz poligonunun, kendisinden sonra çizilen küplerce tamamen örtülmediğini piksel ızgarasıyla (ör. 2 px) kontrol etmek yeterli.
- Üçüncü: **12 Köprü** için `S.cubes` voksel listesi `[[x,y,z],...]` kabul etmeli (sıralama zaten voksel üzerinden).
- Görsel şıklı sorular (3, 7) için `Q.finish` ile en az 4-5 çeldirici aday verilmeli (memory'deki sızıntı kuralı); şık svg'leri `cls:'opt-svg'` ile.
- Yeni kökler yönergeye kısa yazılmalı (okuma yükü): "Hangisinde en çok küp var?", "Kaç küp alındı?", "Kaç mavi küp var?".
