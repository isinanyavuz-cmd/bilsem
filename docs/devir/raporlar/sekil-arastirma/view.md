# Küp Görünümü (view): şekil araştırması

Tarih: 2026-12-06. Yalnız araştırma; koda dokunulmadı. Repo main'e göre okundu.

## 1. Bugün ne kullanılıyor

`js/gen-sinif3.js` içindeki `B.GEN.view`:

- **Nesne:** Tek ve aynı tonda kil küplerden oluşan kule ızgarası (`S.cubes`, izometrik). Taban Kolay'da 2x2/3x2, Orta'da 3x3, Zor'da 4x3 ya da 3x4. Kat sayısı en çok 3 (Kolay, Orta) ya da 4 (Zor). Kuleler arkaya doğru alçalıyor, havada küp yok.
- **Ton:** `S.CUBE_TONES` içinden tek renk (sarı, mavi, kırmızı). `S.cubes`'un `mixed` seçeneği var ama bu türde kullanılmıyor.
- **Bakış:** Yalnız iki yön var: sol yüz ya da sağ yüz (`S.eye` yatay göz ve turuncu ok).
- **Şıklar:** Zemin çizgisi üstünde tek tonlu kare sütunlar (`silhouette`). Çeldiriciler: ters sıra (öbür yandan bakış), öbür yönün görünüşü, bir sütunu ±1.
- **Eksikler:** Renk bilgisi yok, üstten bakış yok, ön/arka yok, ters soru (görünüşten yapıyı bulma) yok, küp dışı cisim ya da nesne yok.

## 2. Kaynaklarda ne var (kısa)

- **BİLSEM hazırlık siteleri** "Küp Görünüm"ü ayrı tür sayıyor ("Gözün olduğu yerden nasıl görünür?"). bilsemteknik'in 2. sınıf örneğinde **küpler renkli ve göz yapının üstünde**. Cevap, üst yüzlerin renk haritası (ortada mor, arkada sarı, yanlarda pembe vb.). Bizde bu biçim yok.
- **11+ sözel olmayan akıl yürütme (CEM, Atom, Blackstone):** "3B şeklin üstten görünüşü" türü. Zorluğu boşluklar, üst katlar ve kısmen gizli küpler artırıyor.
- **OISE (Toronto) ders planı:** Önü çıkartmayla işaretli küp heykeller. Üstten görünüşü verilen yapıyı seçme, önden görünüşü yapıyla eşleştirme, yan görünüşü çizme.
- **Türkiye 7. sınıf "Cisimlerin farklı yönlerden görünümleri":** 6 yön (ön, arka, sağ, sol, üst, alt). Üstten görünümde boş kare küp yok demek. Bizim için yaş üstü, ama ön/arka ve üst yönleri doğrudan uyarlanabilir.
- **Yeni Zelanda müfredatı Seviye 2 (ARB "Different views III"):** Silindir, küp, dikdörtgen prizma, koni ve üçgen prizmanın üstten, önden ve yandan görünüşü. Bizim yaş grubuna uygun.
- **Gelişim psikolojisi:** Frick ve ark. 2014 fotoğrafçı görevi: 90° ve 180° bakış açısı farkı 0°'den zor, 8 yaşında doğruluk %76. van den Heuvel-Panhuizen ve ark. 2015: "Ne görür?" soruları "Nasıl görünür?" sorularından kolay, üstten ve alttan bakış zor, gözlemcinin resimde görünmesi işi kolaylaştırıyor.

## 3. Önerilen yeni şekiller ve biçimler (öncelik sırasıyla)

| # | Ad | Tarif | Kademe | Çizim (kil, SVG) | Not |
|---|----|-------|--------|------------------|-----|
| 1 | **Renkli küpler, üstten göz** | Kulelerdeki küpler farklı renkte, göz yukarıdan bakıyor. Şık, her sütunun en üst küpünün renginden oluşan kare ızgara. | Kolay (2x2, 2 kat), Orta (3x3), Zor (3x3 ve 4 renk) | Kolay. `S.cubes(..., mixed)` zaten var, ama rengi küp başına veriden almalı. Şık `S.block` ızgarası. Aşağı bakan göz için `S.eye` döndürülmeli. | BİLSEM sitesindeki biçimin aynısı. **Önce bu yapılmalı.** |
| 2 | **Renkli küpler, yandan göz** | Bugünkü soru, ama küpler renkli. Görünüşteki her karenin rengi, o hizada en öndeki küpün rengi. | Orta, Zor | Orta. Her (sütun, kat) için en yakın küpü bulan küçük bir hesap gerekiyor. | Arkadaki uzun kulenin rengi üstte görünür, öndekinin rengi altta. Çok iyi bir çeldirici kaynağı. |
| 3 | **Üstten görünüş (tek ton, kat planı)** | Göz yukarıda, şık yapının taban şekli. Boşluklu tabanlar (L, T, artı, köşesi eksik kare). | Kolay | Çok kolay. Şık, kare ızgarada dolu ve boş hücreler. | 11+ ve OISE'de var. Kolay kademeye yeni ve basit bir soru getirir. |
| 4 | **Önden ve arkadan göz (4 yön)** | Göz yalnız sol ve sağ yüzde değil, arka yüzlerde de olabilir. Arkadan bakış, öndekinin ayna sırası olur. | Zor | Kolay. Görünüş hesabı aynı, yalnız sıra ters. Gözü yapının arkasına, yarı saydam çizmek gerekir. | Karışma riski bilerek yüksek: sağ ve sol, ön ve arka ters sıra verir. Yalnız Zor kademede kullanılmalı. |
| 5 | **Ters soru: görünüşten yapıyı bul** | Bir görünüş (ör. soldan 3-1-2) veriliyor. "Hangi yapıyı soldan bakınca böyle görürsün?" Şıklar dört izometrik yapı. | Orta, Zor | Orta. Şıklarda küçük `S.cubes` çizimi var, şık kutusu dar, en çok 3x2 taban. | OISE'deki eşleştirme etkinliği. Aynı yeteneği öbür yönden ölçer. |
| 6 | **Basit cisimler: silindir, koni, piramit, üçgen prizma, küre** | Tek cisim ya da yan yana iki cisim. "Üstten bakınca ne görürsün?" Cevaplar: daire, ortası noktalı daire, kare ve köşegenleri, dikdörtgen vb. | Kolay | Orta. Kil dilinde yeni cisim çizimleri gerekiyor (elips ve gövde, dudak ile parlaklık). Görünüşler zaten var olan düz şekiller. | NZ Seviye 2 müfredatı. Karışma riski: koni ile silindirin üstten görünüşü. Koninin tepesini nokta ile göster. |
| 7 | **Masadaki nesneler: fotoğrafçı sorusu** | Yuvarlak masada 2-3 kil nesne (top, kupa, ağaç, küp). Kamera ya da robot maskot masanın bir yanında duruyor. "Robot hangi resmi çeker?" | Kolay (0°/180°), Orta (90°) | Orta-zor. Nesnelerin yandan görünüşü gerekiyor; `S.objDraw` nesneleri yan yana dizilerek kullanılabilir. | Frick 2014: 8 yaşta %76 doğruluk, tam bu yaş. En sık hata çocuğun kendi bakışını seçmesi, bu da hazır bir çeldirici. |
| 8 | **Görünürlük: "Göz hangi küpü göremez?"** | Bir küpte yıldız işareti var. "Bu küpü hangi göz görür?" (2-4 göz konumu) ya da "Soldan bakan göz kaç küp görür?" | Kolay | Kolay. Var olan çizim, üstüne yıldız ve birden fazla göz. | van den Heuvel-Panhuizen 2015: görünürlük soruları görünüş sorularından ~%25 kolay. İyi bir ısınma sorusu. |
| 9 | **Kulplu kupa ve asimetrik nesne** | Tek asimetrik nesne: kulplu kupa, tek kolu kalkık robot, bayraklı kule. "Arkadan (ya da yandan) nasıl görünür?" | Kolay | Orta. Kupa SVG'de basit. Robot için yeni maskot pozu gerekir (Canva hattı). | Frick 2014'teki tek nesneli maddeye karşılık gelir. Sağ-sol ayrımını öğretir. |
| 10 | **İki görünüş birden** | Önden ve üstten görünüş veriliyor. "Hangi yapı?" ya da "En az kaç küp?" | Zor | Orta. Hesap var, şıklar izometrik. | 7. sınıf konusunun basitleştirilmişi. Ancak 3x2 taban ve 3 kat ile sınırlı kalmalı, yoksa bu yaş grubu için ağır olur. |
| 11 | **Alttan göz (kuyudan bakış)** | Yapı cam masa üstünde, göz aşağıdan bakıyor. Cevap, üstten görünüşün aynası. | Zor | Kolay. #3'ün ayna çevirisi, cam için `Grid.draw glass` var. | Alttan bakış çocuklar için zor (van den Heuvel-Panhuizen 2015). Yalnız Zor kademede, renkli tabanla kullanılmalı. |

## 4. Yaş uygunluğu ve karışma riskleri

- **bu yaş grubu için:** #1, #3, #6, #8 ve #9 Kolay kademeye uyar. #2, #5 ve #7 Orta için iyi. #4, #10 ve #11 yalnız Zor kademede olmalı.
- **Renk körlüğü:** Bugünkü üç ton (sarı, mavi, kırmızı) kırmızı-yeşil sorununa dayanıklı. Dördüncü renk gerekirse yeşil yerine **mor ya da beyaz** seçilmeli. Renk taşıyan şıklarda üst yüze küçük bir işaret (nokta, çizgi, halka) konursa soru renge bağımlı olmaz. Bu işaretler deneme modunda da kalmalı.
- **Benzer çiftler:** Soldan ve sağdan bakış (ters sıra), üstten ve alttan bakış (ayna), koni ve silindir (üstten ikisi de daire). Bu çiftler kasıtlı çeldirici olarak iyi, ama aynı soruda ikiden fazlası olmamalı.
- **Göz simgesi:** Üst ve alt bakış için göze ek olarak turuncu yön oku şart. Kaynaklara göre gözlemcinin resimde görünmesi soruyu kolaylaştırıyor.

## 5. Uygulama notu

- Önerilen sıra: **#1 → #3 → #2 → #8**. Hepsi var olan `S.cubes`, `S.block` ve `S.eye` ile yapılabilir ve en çok değer bunlardan gelir. Ardından **#6** (yeni kil cisimler) ve **#7** (nesneli sahne).
- Veri modeli: `h[x][y]` yükseklik dizisine bir de `col[x][y][z]` renk dizisi eklemek yeterli. `S.cubes`'un `mixed` dalı bugün rengi konuma göre döngüsel seçiyor; bunun yerine renk diziden okunmalı.
- `S.eye` bugün yalnız yatay bakıyor. Üst ve alt bakış için bir döndürme parametresi gerekiyor.
- Çeldirici adayı 3'ten fazla verilmeli ki `Q.finish` dengeleyebilsin (sızıntı testi). Renkli sorularda iki hazır çeldirici var: aynı renklerin ters sırası ve arkadaki küpün rengi.
- Her yeni biçim için `tools/galeri.html?cat=view` ile koyu tema ve deneme modu (`exam=1`) gözle denetlenmeli.

## 6. Kaynaklar (erişilip doğrulananlar)

- bilsemteknik, soru tipleri: https://bilsemteknik.com/bilsem-sorulari
- bilsemteknik, 2. sınıf örnekleri (renkli küp, üstten göz): https://bilsemteknik.com/bilsem-sorulari/2-sinif
- Blackstone Tutors, 3D shapes from above: https://www.blackstonetutors.com/non-verbal-reasoning-3d-shapes-from-above/
- Atom Learning, 11+ spatial reasoning: https://atomlearning.com/blog/11-plus-spatial-reasoning
- OISE Robertson, Perspective Taking ders planı: https://www.oise.utoronto.ca/robertson/lesson-plans/perspective-taking
- Sanal Okulumuz, Cisimlerin farklı yönlerden görünümleri: https://www.sanalokulumuz.com/cisimlerin-farkli-yonlerden-gorunumleri-konu-anlatimi-7-sinif/1361
- NZCER ARB, Different views III: https://arbs.nzcer.org.nz/resources/different-views-iii
- Frick, Möhring, Newcombe 2014 (Frontiers in Psychology): https://pmc.ncbi.nlm.nih.gov/articles/PMC4012199
- van den Heuvel-Panhuizen, Elia, Robitzsch 2015: https://www.pedocs.de/volltexte/2017/12801/pdf/vandenHeuvelPanhuizen_Elia_Robitzsch_2015_Kindergartners_performance.pdf

Bu ortamdan açılamadığı için yazılmayanlar: Editör Yayınevi BİLSEM PDF'leri, bilsemliyiz.com küp sayfası, sonerhoca.net çalışma kâğıdı PDF'i.
