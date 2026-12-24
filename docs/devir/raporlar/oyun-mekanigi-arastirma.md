# Oyun mekaniği nasıl olmalı? Pedagojik ve bilimsel araştırma

Hazırlayan: Claude, 2026-12-06. Uygulama sürümü: main `3535471`. Yalnız araştırma; kod değişmedi.

Kanıt gücü etiketleri: **Güçlü** = çok sayıda deneyi toplayan meta-analiz ya da tutarlı tekrarlanmış bulgu. **Orta** = tek iyi deney, küçük örneklem ya da yetişkin/başka yaşta güçlü, çocukta sınırlı. **Zayıf** = şirket verisi, gözlemsel ilişki, uzman görüşü ya da modelden çıkarım.

---

## Özet (önce bunu oku)

1. **Uygulamanın iskeleti doğru.** Kısa tur (5 soru), anında ve açıklamalı geri bildirim, alıştırma ile süreli denemenin ayrı tutulması, cezasız ödül, karışık türlerden Günün Görevi ve sesli okuma araştırmayla uyumlu. Bunlar korunmalı.
2. **En büyük eksik: tekrar.** Yanlış yapılan soru türü sonraki günlerde planlı olarak geri gelmiyor. Aralıklı tekrar ve geri çağırma pratiği öğrenme biliminin en sağlam iki bulgusu; uygulamada yalnız Günün Görevi'ndeki "düşük doğruluk ağırlığı" kısmen bunu yapıyor.
3. **Zorluk çocuğa göre ayarlanmıyor.** Bölüm turu her çocuğa aynı 1 Kolay, 2 Orta, 2 Zor. Araştırma, başarının kabaca %70-85 bandında tutulmasını öneriyor (kanıt orta). `js/seviye.js` zaten çocuğun seviyesini ölçüyor; bölüm turunda kullanılmıyor.
4. **Tek sıralı kilit uzun.** 30 bölüm tek sırada; Sayı alanına 16 bölüm geçmeden, Mantık'a 26 bölüm geçmeden girilemiyor. Seçim hakkı çocuklarda iç motivasyonu belirgin artırıyor (kanıt güçlü), karışık ve aralıklı çalışma da kalıcılığı artırıyor. Kilit kalabilir ama çocuğa küçük bir seçim alanı açılmalı.
5. **Günlük doz ve mola tanımlı değil.** Günde ~15-20 dakika, haftada 4-5 gün yeterli ve güvenli bir hedef; uygulama bunu söylemeli ve 20 dakika sonra nazikçe mola önermeli.
6. **Gerçekçi beklenti.** MEB, BİLSEM için "hazırlık kursuyla zekâ artmaz" diyor. Araştırma da aynı yönde: test formatına aşinalık puanı biraz artırır (≈0,25 SS), ama yetenek artmaz ve beyin egzersizlerinin uzak aktarımı yok. Uygulamanın hedefi "sınav formatını tanımak, kaygıyı azaltmak, düşünmekten keyif almak" olmalı; aşırı yüklemek ters teper.

**Öncelikli 10 öneri** (ayrıntı §4'te): ilk kez görülen türde çözümlü örnek; yanlışların aralıklı tekrarı; seviyeye göre uyarlanan tur; günlük hedef ve mola; gün serisi yerine haftalık hedef; süreç övgüsü; kilitte küçük seçim hakkı; deneme sıklığı sınırı; isteğe bağlı ipucu; veliye "doğru kullanım" kartı.

---

## 1. Araştırma bulguları (konu konu)

### 1.1 Uygun zorluk: ne kadar başarı?

- **%85 kuralı (Wilson ve ark., 2019).** İkili sınıflama yapan, gradyan inişle öğrenen modellerde öğrenme hata oranı ≈%15,9 iken en hızlı. Gürültü türüne göre optimum %75-85 arasında kayıyor. Yazarlar insan eğitimine uygulamayı açıkça "varsayım" olarak sunuyor; çocukta test edilmedi. **Zayıf-orta** (güçlü matematik, dolaylı insan kanıtı). [1]
- **Rosenshine'ın öğretim ilkeleri:** bağımsız alıştırmada yüksek başarı oranı (~%80) hedeflenir; başarı düşükse öğrenci hatalarını pekiştirir. Sınıf gözlem araştırmalarına dayanan derleme. **Orta.** [2]
- **Yakınsal gelişim alanı / akış:** görev, çocuğun yapabildiğinin biraz üstünde olmalı; çok kolay sıkar, çok zor kaygı yaratır. Kuramsal çerçeve; oyunlarda yetkinlik duygusunun keyfi öngördüğü bulundu (Ryan, Rigby, Przybylski, 2006). **Orta.** [3]

**Çıkarım:** 4 şıklı sorularda şans %25. Hedef bant: bir türde son 10-20 soruda **%70-85 doğru**. %60 altı uzun sürerse zorluk düşmeli, %90 üstü uzun sürerse artmalı.

### 1.2 Tur uzunluğu, günlük doz, dikkat ve mola

- **Kısa turlar:** 7-9 yaş için kaç dakika dikkat sürdürülebildiğine dair güvenilir, tek bir sayı bulamadım ("yaş × 2-3 dakika" kuralı yaygın ama kaynağı belirsiz, kullanmıyorum). Tur başına 5 soru (~3-5 dakika) tek görevde dikkat yükünü düşük tutar. **Zayıf** (doğrudan kanıt yok, makul uygulama).
- **Doz:** Khan Academy'nin ~350 bin öğrencilik (3-8. sınıf) verisinde **haftada 30+ dakika** kullananlar beklenenden ~%20 fazla ilerlemiş; doz arttıkça kazanç artıyor. Gözlemsel ve şirket raporu. **Zayıf-orta.** [4]
- **Hareketli mola:** 5 dakikalık canlı ya da 10-15 dakikalık orta-yoğun hareket molaları çocuklarda göreve odaklanmayı çoğu çalışmada artırmış (11 müdahalenin 9'u); çalışmaların kalitesi düşük-orta. **Orta-zayıf.** [5]
- **Ekran süresi:** Aile ve Sosyal Hizmetler Bakanlığı (Şubat 2026) 6 yaş için günde en çok 60 dakika öneriyor; 7-12 yaş için sayı vermiyor, aileye göre sınır koymayı öneriyor. AAP de okul çağı için sabit saat vermiyor; aile medya planı, uyku (8-12 saat), günde 1 saat fiziksel etkinlik ve yatmadan 1 saat önce ekranı bırakmayı öneriyor. **Orta** (uzman kurumu görüşü). [6][7]

**Çıkarım:** Günde **15-20 dakika** (Günün Görevi + 2-3 bölüm turu ≈ 15-25 soru), **haftada 4-5 gün**. 20 dakika sonra mola önerisi. Uygulama süresi, çocuğun toplam ekran bütçesinin küçük bir parçası olmalı.

### 1.3 Aralıklı tekrar, geri çağırma, karışık çalışma

- **Geri çağırma pratiği (test etkisi):** Sınıf ortamındaki 50 deneyin %57'sinde orta-büyük yarar (Agarwal ve ark., 2021); ilkokul çocuklarında da gösterildi (Karpicke ve ark., 2016). **Güçlü.** [8][9]
- **Aralıklı öğrenme:** 1-2. sınıf çocuklarında aynı dersi dört güne yaymak, tek güne yığmaya göre bir hafta sonra daha iyi genelleme sağladı (Vlach ve Sandhofer, 2012). Yetişkinlerde çok güçlü, çocukta tutarlı. **Güçlü.** [10]
- **Karışık (interleaved) çalışma:** 4. sınıf çocuklarında problem türlerini karıştırmak alıştırma sırasında başarıyı düşürdü ama ertesi günkü testte puanı yaklaşık **iki katına** çıkardı (Taylor ve Rohrer, 2010). **Orta-güçlü.** [11]
- Duolingo, tekrar zamanlamasını öğrencinin unutma eğrisine göre ayarlayan bir model yayımladı (Settles ve Meeder, 2016). **Orta** (dil öğrenimi, yetişkin). [12]

**Çıkarım:** Bölüm turu yeni türü tanıtmak için iyi ama tek başına yetmez. Günün Görevi'nin karışık yapısı korunmalı; üstüne **yanlış yapılan türlerin 1, 3, 7 gün sonra geri gelmesi** eklenmeli. Karışık turda doğruluğun düşmesi normal; bu "kötü gidiyor" sanılmamalı.

### 1.4 Ustalaşarak ilerleme (kilit) ve seçim hakkı

- **Ustalaşmalı öğrenme (mastery learning):** 103 çalışmada sınav puanı ortalama **0,52 SS** arttı; tutumlar da olumlu (0,63). Ölçüt genelde %80-90. **Güçlü.** [13]
- **Seçim hakkı:** 41 çalışmada seçim iç motivasyonu artırdı (d ≈ 0,30), etki **çocuklarda yetişkinlerden güçlü**; 2-4 ardışık seçim en iyisi; öğrenmeyle ilgisiz seçimler (tema, karakter) bile işe yarıyor (Patall, Cooper, Robinson, 2008). **Güçlü.** [14]
- Öz-belirleme kuramı: yetkinlik, özerklik ve aidiyet ihtiyacı karşılanınca iç motivasyon artar; oyunlardaki keyfi de bunlar öngörüyor. **Güçlü** (kuram + çok sayıda çalışma). [3]

**Çıkarım:** Kilit (ustalaşma kapısı) bilimsel olarak savunulabilir. Ama 30 halkalı tek zincir hem özerkliği hem karışık çalışmayı daraltıyor. En iyi denge: **ilerleme sırası kalır, çocuğa her adımda 2-3 seçenek** ya da ara sıra serbest bölüm hakkı verilir.

### 1.5 Geri bildirim, ipucu, açıklama

- **Geri bildirim meta-analizi (Wisniewski, Zierer, Hattie, 2020; 435 çalışma):** ortalama d = 0,48. Yalnız ödül/ceza d = 0,24; doğru/yanlış bildirimi d = 0,46; **bilgi yüklü (neden yanlış, nasıl düşünülür) d = 0,99.** **Güçlü.** [15]
- **İpucu zamanlaması:** İstek üzerine verilen ipucu, hatadan sonra kendiliğinden verilen ipucundan daha çok öğrenme sağladı; en çok ipucu isteyenler kazandı (Razzaq ve Heffernan, 2010; ortaokul matematik). **Orta.** [16]
- **Çözümlü örnek etkisi:** acemiler için önce çözülmüş örnek görmek, doğrudan problem çözmekten daha verimli (bilişsel yük kuramı; Rosenshine ilkelerinde de "model göster" adımı). **Güçlü** (yetişkin ve okul çağı). [2]

### 1.6 Ödül, yıldız, rozet, seri

- **Oyunlaştırma meta-analizi (Sailer ve Homner, 2020):** bilişsel öğrenmede g = 0,49 ve titiz çalışmalarda da sağlam (0,42). Motivasyon (0,36) ve davranış (0,25) etkileri titiz çalışmalarda **anlamlı kalmıyor**. İş birliği + rekabet karışımı, saf rekabetten iyi. **Güçlü** (öğrenme), **zayıf** (motivasyon). [17]
- **Dışsal ödül (Deci, Koestner, Ryan, 1999; 128 deney):** beklenen somut ödüller iç motivasyonu düşürüyor (görev başına d = −0,40, bitirmeye d = −0,36, başarıya d = −0,28); **çocuklarda yetişkinlerden daha zararlı**. Sözel olumlu geri bildirim yetişkinde artırıyor, çocukta etkisi anlamsız (d = 0,11). **Güçlü.** [18]
- **Sınıfta rozet + sıralama tablosu** bir dönem boyunca iç motivasyonu ve sınav puanını düşürdü (Hanus ve Fox, 2015, üniversite). **Orta.** [19]
- **Seri (streak):** Duolingo'nun kendi verisine göre 7 günlük seriye ulaşanlar kursu 3,6 kat daha sık bitiriyor; seri dondurma hakkı da küçük bir artış sağlamış. Şirket blogu, nedensellik yok; kayıp kaçınması üzerine kurulu. **Zayıf.** [20]

**Çıkarım:** Yıldız ve rozetler, **bilgi verdiği** (ne öğrendin, ne kadar ilerledin) sürece zararsız ve yararlı; "ödül için oynama"ya dönüşürse çocukta iç motivasyonu düşürebilir. Somut ödül (oyuncak, ekran süresi karşılığı yıldız) bağlanmamalı. Seri kaybı kaygısı ilkokul çağında belirgin olabilir; esnek hedef daha güvenli.

### 1.7 Övgü dili ve gelişim zihniyeti

- **Mueller ve Dweck (1998):** zekâsı övülen çocuklar başarısızlıktan sonra daha az sebat etti ve daha kolay görev seçti; çabası övülenler sebat etti. **Orta-güçlü** (klasik, çok kez benzer bulgu). [21]
- **Gelişim zihniyeti müdahaleleri:** ortalama etki küçük (≈0,09 SS), risk altındaki öğrencilerde biraz büyük (≈0,15); bir meta-analiz etkinin yayın yanlılığından olabileceğini savunuyor. **Orta** (etki küçük, tartışmalı). [22]

**Çıkarım:** "Süpersin!" yerine "Dikkatli baktın!", "Kuralı buldun!" gibi süreç övgüsü. Mucize beklemeden, maliyeti sıfır bir düzeltme.

### 1.8 Süre baskısı ve kaygı

- Çocuklarda süre baskısı üzerine derleme (Caviola ve ark., 2017): süre baskısı strateji seçimini değiştiriyor; 3-4. sınıfta **kaygısı yüksek çocuklar süreli testte daha kötü**, süre kaldırılınca bir kısmı belirgin düzeliyor. Yazarlar kanıtın az ve tutarsız olduğunu söylüyor. **Zayıf-orta.** [23]

**Çıkarım:** Alıştırma süresiz kalmalı (bugün öyle). Süreli deneme, sınav formatına alışmak için seyrek kullanılmalı.

### 1.9 BİLSEM hazırlığının sınırı

- **MEB:** Özel Eğitim ve Rehberlik Genel Müdürü Doç. Dr. Mustafa Otrar (Hürriyet, 16 Aralık 2025): "Bir çocuğun zekâsını veya yeteneğini hazırlık kurslarıyla artırmanız mümkün değil." "BİLSEM için hazırlık kursu kavramı bilime aykırı, çocuğa da zarar verir." "BİLSEM seçmesi bir sınav değil." [24]
- **Tekrar sınav etkisi (Hausknecht ve ark., 2007; 107 örneklem):** aynı türde testi ikinci kez almak puanı ≈0,26 SS artırıyor; aynı form tekrarında 0,46; arada koçluk alanlarda 0,70. Yetişkin işe alım verisi; artış formata aşinalıktan, yetenekten değil. **Güçlü** (yetişkin), **orta** (çocuğa genelleme). [25]
- **Bilişsel antrenman:** çocuklarda çalışma belleği antrenmanının uzak aktarımı (zekâ, okul başarısı) yok; yakın aktarım var (Sala ve Gobet, 2017 ve sonrası). **Güçlü.** [26]
- Türkiye'de veliler çocuklarını uygulama, yayın ve sosyal medya kaynaklarıyla hazırlıyor; BİLSEM hakkında bilgileri sınırlı, beklentileri yüksek (Dilber, 2024; Bursa, 47 veli). **Zayıf-orta** (nitel). [27]

**Çıkarım:** Uygulamanın dürüst vaadi: "Sınavdaki soru biçimlerini tanı, şaşırma, rahat ol, düşünmeyi sev." Aşinalık gerçek bir kazanç (formatı bilmeyen çocuk dezavantajlı başlar), ama sınırlı; yoğun ve uzun hazırlık ek kazanç getirmez, kaygı ve isteksizlik riski taşır.

### 1.10 Eğitsel uygulama tasarımı

- Hirsh-Pasek ve ark. (2015): öğreten uygulamanın dört dayanağı **etkin zihinsel katılım, görevde kalma, anlamlılık, sosyal etkileşim**. Uyarı: görevle ilgisiz ses, hareket ve yan oyunlar dikkati dağıtır. **Orta** (derleme). [28]

**Çıkarım:** Kutlamalar kısa olmalı. Veliyle birlikte inceleme (sosyal etkileşim) güçlü bir kaldıraç: deneme sonrası incelemeyi veliyle yapmak önerilmeli.

---

## 2. Bugünkü kuralların tek tek değerlendirmesi

| # | Bugünkü kural | Karar | Gerekçe |
|---|---|---|---|
| 1 | Tur 5 soru (veli 5/7/10 seçebilir) | **Koru** | Kısa tur, dikkat yükü düşük; ilerleme hissi sık. 7-10 seçeneği yaşça büyük ya da istekli çocuk için yeterli. |
| 2 | Bölüm turu 1 Kolay + 2 Orta + 2 Zor, herkese aynı | **Değiştir (uyarla)** | Uygun zorluk bandı çocuğa göre değişir (§1.1). Zor türlerde ilk girişte başarı %50'ye düşebilir. Seviye ölçümü varken kullanılmıyor. Öneri 3. |
| 3 | 5'te 3 doğru sıradaki bölümü açar (%60) | **Koru, yorumu değiştir** | 5 soruda gerçek başarısı %70 olan çocuk %84 olasılıkla, %50 olan %50 olasılıkla geçer; rastgele basan %10. Kapı olarak makul ve hayal kırıklığını sınırlı tutar. Ama ustalaşma ölçütü (%80-90) değil; o yüzden "geçti" sonrası tekrarlar (öneri 2) şart. |
| 4 | 1-3 yıldız = 3/4/5 doğru | **Koru** | Bilgi veren, cezasız simge. |
| 5 | Tek sıralı kilit (B.SEQ, 30 bölüm, alan alan) | **Koru ama genişlet** | Ustalaşma kapısı iyi (§1.4). Ama seçim hakkı yok ve alanlar uzun süre görünmüyor. Öneri 7: küçük seçim alanı. Sinan'ın 2026-12-06 kararı (tek sıra, serpiştirme yok) bozulmadan eklenebilir. |
| 6 | Açılan bölüm bir daha kilitlenmez | **Koru** | Kayıp/ceza yok; özerklik. |
| 7 | Anında doğru/yanlış + doğru şık + açıklama, tek deneme | **Koru, güçlendir** | Bilgi yüklü geri bildirim en güçlü tür (d ≈ 0,99). Açıklamanın görsel vurgu ile verilmesi ve ilk kez görülen türde çözümlü örnek eklenmesi (öneri 1) etkiyi artırır. |
| 8 | Övgü: "Süpersin!", "Harika!"; yanlışta "Olsun, birlikte bakalım." | **Küçük değişiklik** | Kişi övgüsü yerine süreç övgüsü (öneri 6). Yanlış mesajları zaten nazik; iyi. |
| 9 | Üst üste doğru sayacı, yanlışta sessizce sıfırlanır | **Koru** | Cezasız. Ancak hızlı basmayı teşvik etmemeli; yalnız doğruluğa bağlı olması doğru. |
| 10 | Günün Görevi: bütün türler, zayıf ve az görülen türler ağırlıklı, asıl türler 2 kat, kilitsiz | **Koru, tekrar ekle** | Karışık + aralıklı çalışmanın uygulamadaki tek yeri; çok değerli. Eklenecek: yanlışların 1/3/7 gün sonra dönüşü (öneri 2). Hiç görülmemiş türün ilk kez burada çıkması durumunda çözümlü örnek göster. |
| 11 | Gün serisi (üst üste gün) + 3/7/14 gün rozetleri | **Değiştir** | Kayıp kaçınmasına dayanır, kanıtı zayıf, çocukta kaygı riski. Haftalık hedef ("haftada 5 gün") ve seri koruma (öneri 5). Kazanılmış rozetler kalır. |
| 12 | Unvanlar ve 19 rozet | **Koru** | Simgesel, cezasız, emek ve ilerleme odaklı. Somut ödüle (ekran süresi, oyuncak) bağlanmamalı; veliye bunu söyle (öneri 10). |
| 13 | Deneme: 20/40/60 soru, 60 sn/soru, geri dönüş yok, ödül yok, inceleme sonda | **Koru, sınırla** | Gerçek formata aşinalık için iyi ve alıştırmadan doğru ayrılmış. Süre baskısı kaygılı çocukta zararlı olabileceği için sıklık sınırı ve "uzun deneme"nin (60 dk) bu yaş grubu için tek oturumda ağır olduğu notu (öneri 8). |
| 14 | Alıştırma süresiz | **Koru** | Öğrenme sırasında süre baskısı yok (§1.8). |
| 15 | Sesli okuma düğmesi | **Koru** | 2-3. sınıfta okuma yükünü azaltır; sınav da okuma istemiyor. |
| 16 | Günlük süre/mola sınırı yok | **Ekle** | Öneri 4. |
| 17 | Seviye tespiti (θ) yalnız veli panelinde ve Günün Görevi kademesinde | **Genişlet** | Bölüm turunu da ayarlasın (öneri 3). Sabitler hâlâ tahmin; 1-2 haftalık gerçek veriyle ayarlanmalı. |
| 18 | İpucu yalnız bölüm penceresinde (soru sırasında yok) | **Ekle (isteğe bağlı)** | İstek üzerine ipucu öğrenmeyi artırır (öneri 9). Denemede kapalı kalmalı. |

---

## 3. Önerilen genel kullanım düzeni (çocuk için)

- **Gün:** Günün Görevi (5 soru, karışık + tekrarlar) → 1-2 bölüm turu (sıradaki ya da seçtiği) → bitti. ~15-20 dakika. 20 dakikada "Bugün çok iyi çalıştın, mola zamanı" ekranı; devam etmek mümkün ama varsayılan değil.
- **Hafta:** 4-5 gün çalışma; haftalık hedef. Bir gün boş geçerse kayıp yok.
- **Deneme:** İlk 2 hafta yok. Sonra haftada en çok 1 kısa deneme (20 soru). Orta/uzun deneme sınavdan önceki son haftalarda, en fazla birkaç kez. Deneme sonrası inceleme veliyle birlikte.
- **Ölçüm:** 2 hafta sonra veli panelinde tür bazında doğruluk: %60 altı türler için Kolay ağırlığı artar, %90 üstü türler Zor ağırlığı artar.

---

## 4. Öncelikli 10 öneri (etki / emek)

Emek: düşük ≈ yarım gün, orta ≈ 1-2 gün, yüksek ≈ 3+ gün.

1. **İlk kez görülen türde çözümlü örnek.** Bir türün ilk sorusundan önce tek ekranlık "Nasıl çözülür?" örneği: soru, doğru şık, adım adım vurgu (mevcut `explain` + `tip` metinleriyle). Dayanak: çözümlü örnek etkisi, Rosenshine "model göster" (güçlü). **Etki yüksek, emek orta.** Özellikle Günün Görevi'nde açılmamış tür çıktığında gerekli.
2. **Yanlışların aralıklı tekrarı.** Yanlış yapılan sorunun türü ve alt tipi (aynı soru değil, aynı kuraldan yeni soru) 1, 3 ve 7 gün sonra Günün Görevi'ne 1-2 soru olarak döner; üst üste iki kez doğru yapılınca listeden çıkar. Dayanak: geri çağırma + aralıklı tekrar + karışık çalışma (güçlü). **Etki yüksek, emek orta.**
3. **Seviyeye göre uyarlanan bölüm turu.** Turun 5 sorusunun kademe dağılımı, türdeki son başarıya göre: son 10 soruda <%60 ise 2-2-1, %60-85 ise bugünkü 1-2-2, >%85 ise 1-1-3. Hedef bant %70-85. Geçme kuralı (3/5) aynı kalır. Dayanak: uygun zorluk, %85 kuralı (orta). **Etki yüksek, emek orta.** (Not: Sinan 2-2-1'i genel kural olarak istemedi; bu öneri yalnız zorlanan türde devreye girer.)
4. **Günlük hedef ve mola.** Ana sayfada "Bugünkü hedef: Günün Görevi + 1 bölüm" ve tamamlanınca kutlama; 20 dakikalık kesintisiz kullanımda nazik mola ekranı (hareket önerisiyle: "kalk, 10 zıpla"). Veli panelinde günlük süre ve isteğe bağlı üst sınır. Dayanak: doz verisi, mola çalışmaları, ekran rehberleri (orta-zayıf). **Etki orta-yüksek, emek düşük.**
5. **Gün serisi yerine haftalık hedef.** "Bu hafta 3/5 gün" halkası; seri rozetleri "haftalık hedefi 1/4/8 kez tuttur" olarak dönüşür, eski rozetler kalır. Dayanak: kayıp kaçınması kaygısı, esneklik (zayıf ama riski düşük). **Etki orta, emek düşük.**
6. **Süreç övgüsü.** PRAISE listesini "Dikkatli baktın!", "Kuralı yakaladın!", "Sabırla düşündün!" gibi süreç cümlelerine çevir; zor soruda doğruya "Zor soruydu, vazgeçmedin!". Dayanak: Mueller ve Dweck (orta-güçlü). **Etki orta, emek çok düşük.**
7. **Kilitte küçük seçim hakkı.** Tek sıra kalır; ama her 3 bölüm geçişte bir "keşif bileti" kazanılır ve çocuk istediği kilitli bölümün ilk turunu açabilir (ya da her alanın ilk bölümü "tanışma" için baştan açık olur). Dayanak: seçim meta-analizi, çocukta etki büyük (güçlü); karışık çalışma (orta-güçlü). **Etki orta-yüksek, emek orta.**
8. **Deneme sıklığı ve dozu.** İlk 7 gün ve 15 bölüm geçilmeden deneme kartı "yakında" görünür; sonra haftada 1 kısa deneme önerilir. Uzun deneme (60 soru, ≈60 dk) için veli onayı ya da uyarısı. Sonuç ekranında puanın yanında "en çok gelişen tür" vurgusu. Dayanak: süre baskısı/kaygı (zayıf-orta), tekrar sınav etkisi (güçlü). **Etki orta, emek düşük.**
9. **İsteğe bağlı ipucu düğmesi (yalnız alıştırma).** Soru sırasında "İpucu" basınca türün `tip` metni ve bir görsel vurgu çıkar; yıldızı düşürmez ama ipucuyla doğru cevap "ipucuyla" olarak kaydedilir (seviye modeli bunu tam doğru saymaz). Dayanak: istek üzerine ipucu (orta). **Etki orta, emek orta.**
10. **Veliye "doğru kullanım" kartı.** Veli panelinde kısa bir kart: günlük süre önerisi, MEB'in görüşü, somut ödül bağlamama, kaygı işaretleri (ağlama, kaçınma, uykusuzluk) görülürse ara verme, denemeyi birlikte inceleme. Dayanak: MEB açıklaması, Deci ve ark., Hirsh-Pasek (orta-güçlü). **Etki orta, emek düşük.**

Önerilen sıra: 6 ve 10 (hemen, çok ucuz) → 4, 5, 8 (ucuz, kaygı ve doz riskini azaltır) → 1, 2, 3 (asıl öğrenme kazancı) → 7, 9.

**Yapılmaması önerilenler:** sıralama tablosu ya da başka çocuklarla kıyas; yıldızı somut ödüle bağlamak; alıştırmaya süre koymak; yanlışta yıldız/puan kesmek; tepki hızı (Stroop, N-Back) oyunları eklemek (uzak aktarım yok).

---

## 5. Açık sorular ve doğrulanamayanlar

- Gerçek BİLSEM tablet uygulamasının soru sayısı ve süresi resmî olarak yayımlanmıyor; denemenin 60 sn/soru biçimi gayriresmî kaynaklara dayalı.
- 7-9 yaş için "kaç dakika dikkat" sorusuna güvenilir tek sayı bulunamadı; 15-20 dakika önerisi doz verisi ve ekran rehberlerinden çıkarım.
- %85 kuralı modelden; 4 şıklı görsel bulmacalarda çocukta denenmedi.
- Çocuğun verisine bakılmadı; 2 hafta sonra tür bazında doğruluk ve süreyle öneri 3'ün eşikleri ayarlanmalı.

---

## Kaynaklar

1. Wilson, Shenhav ve ark. (2019). The Eighty Five Percent Rule for optimal learning. *Nature Communications*. https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579
2. Rosenshine, B. (2012). Principles of Instruction (özet). https://www.stmarys.ac.uk/partnerships/docs/research-and-literature-summaries/rl-summary-rosenshines-principles-of-instruction.pdf
3. Ryan, Rigby, Przybylski (2006). The motivational pull of video games: A self-determination theory approach. *Motivation and Emotion*. https://www.doi.org/10.1007/S11031-006-9051-8
4. Khan Academy (Kasım 2024). Efficacy Results. https://blog.khanacademy.org/?p=18194
5. Daly-Smith ve ark. (2018). Systematic review of acute physically active learning and classroom movement breaks. *BMJ Open Sport & Exercise Medicine*. https://pmc.ncbi.nlm.nih.gov/articles/PMC5884342
6. T.C. Aile ve Sosyal Hizmetler Bakanlığı (1 Şubat 2026). Ebeveynlere dijital uygulamalarda "ekran süresi" uyarısı. https://www.aile.gov.tr/btgmd/haberler/bakanliktan-ebeveynlere-dijital-uygulamalarda-ekran-suresi-uyarisi/
7. AAP (2016) okul çağı medya kullanımı politika bildirisi, AAFP özeti. https://www.aafp.org/pubs/afp/issues/2017/0701/p56.html
8. Agarwal, Nunes, Blunt (2021). Retrieval practice consistently benefits student learning. *Educational Psychology Review*. https://link.springer.com/10.1007/s10648-021-09595-9
9. Karpicke ve ark. (2016). Retrieval-Based Learning: Positive Effects of Retrieval Practice in Elementary School Children. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4786565/
10. Vlach, Sandhofer (2012). Distributing learning over time: the spacing effect in children's acquisition and generalization of science concepts. *Child Development*. https://pmc.ncbi.nlm.nih.gov/articles/PMC3399982
11. Taylor, Rohrer (2010). The effects of interleaved practice. *Applied Cognitive Psychology*. https://digitalcommons.usf.edu/psy_facpub/1760/
12. Settles, Meeder (2016). A Trainable Spaced Repetition Model for Language Learning. ACL. https://aclanthology.org/P16-1174/
13. Kulik, Kulik, Bangert-Drowns (1990). Effectiveness of Mastery Learning Programs: A Meta-Analysis. https://www.academia.edu/81783373/Effectiveness_of_Mastery_Learning_Programs_A_Meta_Analysis
14. Patall, Cooper, Robinson (2008). The effects of choice on intrinsic motivation and related outcomes. *Psychological Bulletin*. https://selfdeterminationtheory.org/wp-content/uploads/2019/10/2008_PatallCooperRobinson_PsychBulletin.pdf
15. Wisniewski, Zierer, Hattie (2020). The Power of Feedback Revisited. *Frontiers in Psychology*. https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456
16. Razzaq, Heffernan (2010). Hints: Is It Better to Give or Wait to Be Asked? ITS. https://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2010/ITS/Razzaq%20Hints%20Is%20It%20Better%20to%20Give%20or%20Wait.pdf
17. Sailer, Homner (2020). The Gamification of Learning: a Meta-analysis. *Educational Psychology Review*. https://link.springer.com/article/10.1007/s10648-019-09498-w
18. Deci, Koestner, Ryan (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. *Psychological Bulletin*. https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf
19. Hanus, Fox (2015). Assessing the effects of gamification in the classroom. *Computers & Education*. https://dblp.org/rec/journals/ce/HanusF15
20. Duolingo blog. How the Duolingo streak builds habit. https://blog.duolingo.com/how-duolingo-streak-builds-habit
21. Mueller, Dweck (1998). Praise for intelligence can undermine children's motivation and performance. *JPSP*. https://www.columbia.edu/cu/psychology/courses/3615/Readings/Mueller_Dweck.pdf
22. Tipton ve ark. (2023). *Psychological Bulletin* yorum makalesi: Macnamara ve Burgoyne (2023) ile Burnette ve ark. (2023) gelişim zihniyeti meta-analizlerinin karşılaştırması. https://pmc.ncbi.nlm.nih.gov/articles/PMC10495100/
23. Caviola ve ark. (2017). The Influence of Math Anxiety and Time Pressure on Children's Mathematical Performance (derleme). *Frontiers in Psychology*. https://pmc.ncbi.nlm.nih.gov/articles/PMC5585192
24. Hürriyet (16 Aralık 2025). "'BİLSEM' fırsatçılarına kanmayın" (Doç. Dr. Mustafa Otrar, MEB). https://www.hurriyet.com.tr/egitim/bilsem-firsatcilarina-kanmayin-43055398
25. Hausknecht ve ark. (2007). Retesting in selection: A meta-analysis of coaching and practice effects for tests of cognitive ability. *Journal of Applied Psychology*. https://ecommons.cornell.edu/server/api/core/bitstreams/4fbba765-0d9c-4940-8492-66fecaca5227/content
26. Sala, Gobet (2017). Working memory training in typically developing children: a meta-analysis. https://researchonline.lse.ac.uk/id/eprint/102203
27. Dilber, Y. (2024). Çocuğu BİLSEM Öğrenci Seçme Uygulamasına Katılan Velilerin BİLSEM Hakkındaki Görüşleri Üzerine Bir Vaka Çalışması. *Sinop Üniv. Eğitim Fak. Dergisi*. https://dergipark.org.tr/en/pub/suefd/article/1484062
28. Hirsh-Pasek ve ark. (2015). Putting Education in "Educational" Apps. *Psychological Science in the Public Interest*. https://www.psychologicalscience.org/publications/educational-apps.html
