# Kâğıt Katlama (fold): şekil araştırması

Tarih: 2026-12-06 · Yalnız araştırma, koda dokunulmadı · Repo durumu: main 3535471

## 1. Bugün uygulamada ne var (js/gen-sinif3b.js, `B.GEN.fold`)

- **Kâğıt:** yalnız kare, hardal renkli, kareli (4×4 Kolay'da, 6×6 Orta ve üstünde).
- **Katlama:** yalnız dikey ya da yatay, tam ortadan. 1-2. kademe tek katlama, 3-4. kademe iki katlama (önce dikey, sonra yatay; numaralı oklar).
- **Delik:** yalnız **yuvarlak delik**, her zaman bir hücrenin tam ortasında. Katlama çizgisinin üstüne ya da kenara denk gelen delik yok.
- **Delik sayısı:** katlanmış kâğıtta 1-3 delik.
- **Şıklar:** açılmış kare kâğıtta delik düzeni. Çeldiriciler: yalnız bir eksende açma, yarım tur çevirme, köşegen yansıma, bir delik kaymış, fazladan delik.
- **Soru yönü:** yalnız "katlanmış + delinmiş → açılınca nasıl?" (ileri yön).

Kısacası tür, tek bir şekil (daire) ve tek bir katlama ailesi (dikey/yatay) kullanıyor. js/shapes.js'teki `SHAPES` (üçgen, kalp, yıldız, ok, bayrak, L, ay, yarım daire, baklava…) bu türde hiç kullanılmıyor.

## 2. Kaynaklarda görülen şekil ve katlama aileleri

- **CogAT Paper Folding (1-3. sınıf düzeyleri 7-9):** kare kâğıt, çoğu soruda tek katlama, bazen iki katlama; kesilen şekiller arasında **üçgen, daire, kalp** ve eşya biçimli kesikler var; bir soruda **büyük ve küçük iki farklı delik** birlikte. Üçgen ve kalp gibi simetrik olmayan şekillerin açılınca **ters döndüğü** öğretiliyor. K-2 düzeyinde delme yok, yalnız katlama görselleri.
- **CogAT 3. sınıf rehberi (open-exam-prep):** katlama çizgisinin **üstüne gelen delik açılınca tek büyük delik** olur; **yarım daire çizgi üstünde → tam daire**, **üçgen çizgi üstünde → baklava**, iki katlamada **merkez köşede çeyrek daire → ortada tam daire**, dış köşede çeyrek daire → dört köşede çeyrek daire. **Çapraz (köşegen) katlama** kareyi üçgene çevirir; tuzağı, köşegen yerine dikey/yatay yansıtmak.
- **Türk hazırlık siteleri:** ilkokuldijital "3. Sınıf BİLSEM" listesinde iki ayrı tür: **Kâğıt Katlama** (delik düzeni) ve **Zihinsel Katlama** ("saydam kâğıt katlandıktan sonra noktaların son görünümü"). Sihirli Bilsem yalnız "katlanıp delinen kâğıt açılınca delikler nerede" diyor. Kesme (makasla kenar kesme) Türk BİLSEM listelerinde görülmedi; CogAT'ta var.
- **Ekstrom Paper Folding Test (Vz-2):** 1-2 küçük daire delik, 5 şık; kâğıt katlama dışında hiç döndürülmez (yetişkin testi, kural kaynağı olarak).
- **Saydam kâğıt katlama (Hint yetenek sınavları, testbook):** desenli saydam kâğıt kesik çizgiden katlanınca desen üst üste biner; şıklar katlanmış hâl.

## 3. Önerilen yeni şekiller ve varyantlar (öncelik sırasıyla)

Çizim notu: "Kolay" = mevcut `paperDraw` ve `S.SHAPES` ile yapılır; "Orta" = yeni yardımcı (kırpma, yansıyan şekil) gerekir; "Zor" = yeni kâğıt geometrisi.

| # | Ad | Kısa tarif | Kademe | Çizim | Karışma riski / not | Kaynak |
|---|---|---|---|---|---|---|
| 1 | **Kare ve üçgen delik** | Yuvarlak yerine kare veya üçgen delik; üçgen açılınca ters döner (sivri ucu öbür yana bakar) | Kolay (kare), Orta (üçgen) | Kolay: `S.SHAPES.square/triangle` küçültülüp hücreye konur | Üçgenin yönü bu yaş grubu için asıl öğretici nokta; çeldirici "üçgen dönmemiş" olmalı | CogAT L8 rehberi, open-exam-prep |
| 2 | **Kalp delik** | Kalp biçimli delik; dikey katlamada aynı kalır, yatay katlamada baş aşağı döner | Orta | Kolay (`heart`) | Dikeyde simetrik olduğu için ipucu vermez; yatay katlamayla kullanılmalı | CogAT L8 rehberi |
| 3 | **Yön gösteren şekil (ok / bayrak / L)** | Simetrik olmayan şekil delik; açılınca ayna görüntüsü çıkar | Orta-Zor | Kolay (`arrow`, `flag`, `ell`, `chiral`) | Çocuk için en güçlü "ayna" sezgisi; ok en okunaklısı. Bayrak/L küçük boyda karışabilir, hücreyi büyük tut | CogAT (asimetrik şekiller ters döner) |
| 4 | **Çizgi üstünde yarım daire → tam daire** | Katlama çizgisine dayalı yarım daire kesik; açılınca çizginin ortasında tek tam daire | Orta | Orta: deliği çizgiye yaslamak için hücre dışı konum | Çeldirici: iki ayrı yarım daire ya da iki tam daire (CogAT "dikiş ayrılması" tuzağı) | open-exam-prep |
| 5 | **Çizgi üstünde üçgen → baklava** | Katlama çizgisine dayalı üçgen kesik; açılınca baklava (♦) | Orta-Zor | Orta (`diamond` hazır) | Baklava ile kare karışabilir; baklavayı dik tut | open-exam-prep |
| 6 | **Köşede çeyrek daire → ortada daire** | İki katlamadan sonra kapalı köşede çeyrek daire; açılınca ortada tek daire. Açık köşede ise dört köşede çeyrek daire | Zor | Orta (yay çizimi) | Hem "1 delik" hem "4 delik" şıkları doğal çeldirici | open-exam-prep |
| 7 | **İki farklı delik (büyük + küçük)** | Aynı katlanmış kâğıtta bir büyük ve bir küçük delik ya da daire + kare | Orta | Kolay (boyut `SIZE` zaten var) | Boyut farkı en az 1.6 kat olmalı; renk kullanma (renk körlüğü) | CogAT L8 rehberi |
| 8 | **Çapraz (köşegen) katlama** | Kare kâğıt köşeden köşeye katlanır, üçgen olur; delik köşegene göre yansır | Zor | Zor: üçgen kâğıt çizimi + köşegen kesik çizgi; ızgara yine kare kalabilir | bu yaş grubu için zor; yalnız 4. kademede ve tek katlamayla. Çeldirici: dikey/yatay yansıtılmış | open-exam-prep (CogAT 3. sınıf) |
| 9 | **Kenar çentiği (makasla kesik)** | Katlanmış kâğıdın açık kenarından yarım daire/üçgen kesilir; açılınca iki kenarda çentik | Orta | Orta: kâğıt dış hattı kırpılmalı (`clipPath`) | Türk listelerinde yok, CogAT'ta var; düşük öncelik | open-exam-prep, CogAT L8 |
| 10 | **Saydam kâğıt katlama (Zihinsel Katlama)** | Kareli saydam kâğıtta birkaç renkli nokta/şekil; kesik çizgiden katlanınca üst üste binen görünüm sorulur | Orta | Orta: `Grid.draw` `glass` seçeneği ve `overlay` türüyle benzer altyapı | Ayrı soru türü olabilir; `overlay` (üst üste) ile karışmamalı. Renk yerine şekil farkı kullan | ilkokuldijital (3. sınıf "Zihinsel Katlama"), testbook |
| 11 | **Ters soru: hangi katlama?** | Açılmış delik düzeni verilir, "hangi katlanmış kâğıt bunu verir?" ya da "hangi çizgiden katlandı?" | Zor | Kolay (mevcut çizimlerle) | Okuma yükü artar; komut kısa tutulmalı | CogAT ("katlanınca ya da açılınca") |
| 12 | **Dikdörtgen kâğıt** | Kare yerine yatay dikdörtgen (6×4) kâğıt | Kolay-Orta | Kolay (`paperDraw` satır/sütun alıyor) | Az yenilik ama çeşitlilik verir; katlama hep uzun kenarın ortasından | Genel (yeni fikir) |

**En iyi ilk 3 (hemen yapılabilir, en çok öğretir):** 1 (kare/üçgen delik), 3 (ok/bayrak gibi yön gösteren delik), 4 (çizgi üstünde yarım daire). Hepsi js/shapes.js'teki hazır şekillerle çizilir.

## 4. bu yaş grubu uygunluğu ve karışma riskleri

- Delik şekilleri tek renk kalmalı (kâğıt rengi içi açık delik); farkı renkle değil biçimle ver. Renk körlüğü riski böylece sıfır.
- Benzer çiftler: kare ↔ baklava (döndürülmüş kare), yarım daire ↔ ay, beşgen ↔ altıgen küçük boyda. Delikte beşgen/altıgen kullanma.
- Simetrik şekiller (daire, kare, artı) "dönme" bilgisini sınamaz; yön öğretmek için üçgen, kalp, ok, bayrak kullan.
- Delik hücrenin %60'ından küçük olmasın; 6×6 ızgarada asimetrik şekil okunmaz, bu varyantlarda 4×4 kalmalı.
- Çapraz katlama ve çeyrek daire köşe yalnız en üst kademe.

## 5. Uygulama notu (ileride kod işi için)

- `paperDraw` içindeki `<circle>` bir `hole` parametresine bağlanabilir: `{shape, rot, mirror}` → `S.SHAPES[shape].d` küçük ölçekte. Açılınca ayna için yansıyan hücrede `mirror` (dikey katlama) ya da `rot 180 + mirror` (yatay katlama) uygulanır; `one(f)` zaten `rot`/`mirror` destekliyor.
- Şık anahtarı (`cellKey`) şekil yönünü de içermeli, yoksa "üçgen dönmemiş" çeldiricisi doğru şıkla aynı sayılır.
- Yeni çeldirici: "şekil doğru yerde ama ters dönmemiş". Q.finish dengelemesi için 3'ten fazla aday ver (bellekteki kural).
- tests/sizinti.test.js: fold birleşik tahminde zaten ~%50; asimetrik delik sızıntıyı artırmamalı, test sınırı korunmalı.

## Kaynaklar (açılıp doğrulandı)

- CogAT 7 Practice Activities Teacher Guide, Level 8 Nonverbal (Shakopee okulları PDF): https://www.shakopee.k12.mn.us/cms/lib/MN01909221/Centricity/Domain/1643/CogAT_7_Practice_Activities_Teacher_Guide_-_Level_8_Nonverbal_Tests.pdf
- CogAT 3. sınıf, kâğıt katlama ve simetri: https://open-exam-prep.com/study-guides/cogat-grade-3/paper-folding-classification/paper-folding-crease-symmetry
- CogAT 3. sınıf, karmaşık açılımlar ve çeldiriciler: https://open-exam-prep.com/study-guides/cogat-grade-3/paper-folding-classification/nonverbal-complex-traps
- CogAT Paper Folding, sınıf başına soru sayıları: https://michael-kagan-ul06.squarespace.com/blog/cogat-paper-folding
- ilkokuldijital, 3. Sınıf BİLSEM Hazırlık (Kâğıt Katlama + Zihinsel Katlama): https://ilkokuldijital.com/ild-apps/bilsem-atolyesi/3-sinif-bilsem/
- Sihirli Bilsem, sınav soru türleri: https://sihirlibilsem.com/rehber/bilsem-sinav-sorulari
- Rehberpanda, katlama soruları (2^n kuralı): https://rehberpanda.com/rehberler/tr-yos/konu-anlatim/iq-sekil-tamamlama/katlama-sorulari/
- Ekstrom Paper Folding Test Vz-2 yönergesi: https://web.eecs.umich.edu/~weimerw/data/FSE2021_To_Read_or_to_Rotate/Participant%20Forms/PFT_Mental_Folding.pdf
- Saydam kâğıt katlama örneği: https://testbook.com/question-answer/how-the-pattern-would-appear-when-the-transparent--5f898c4a28d9c61cad862cbd

Not: Editör Yayınevi 2. sınıf BİLSEM PDF'leri ve MentalUP hazırlık kitabı açılamadı ya da katlama sorusu içermiyordu; rapora alınmadı. MEB içeriği resmen gizli.
