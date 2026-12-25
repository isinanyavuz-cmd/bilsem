# Teknik notlar ve tuzaklar

`docs/DEVIR.md`'de olmayanlar.

## Kayıt ve giriş

- Kullanıcı adının Firebase'e çevrilme biçimini (`js/kullanici.js`) **değiştirme**; değişirse var olan hesaplar açılamaz.
- Yerel kayıt `bilsem.v3`, bulut `users/{uid}`. İki cihaz `Store.merge` ile birleşir; `days` sayaçlarında büyük olan kalır.
- Gün kaydı alanları: `ds` denemede geçen süre, `dn` deneme sayısı, `tf`/`tfn` Telafi bekleyen/biten, `us` Usta sırası,
  `sure` etkin süre. Eski kayıttaki `ug` (Sürüm 3.7) artık okunmaz.
- Usta etiketi `cats[tür]` içinden: `usta` kazanılmış işaret, `ub` son turun başladığı, `uc` son geçildiği an (`Store.ustaCozulen`).
- Ad değiştirme aslında hesap taşımadır (yeni hesap, kopya, eskiyi sil); gerçek Firebase'de denenmedi.
- Yönetici kararları `denetim` koleksiyonunda: sorular `tur-kademe-no`, galeri `galeri-sekil-*` ve `galeri-bolum-*`.
- Çocuğun canlı kaydına siteye girerek bakma: giriş kayda yazar. Bakmak gerekirse Sinan'ın açık izniyle, yalnız okuyarak;
  sonucu depoya koyma.

## Test

- `tests/generators.test.js` tek başına yaklaşık 160 saniye.
- Eski programın testleri (yol, mekanik, karisik) başta `YALNIZ_DENEME`'yi kapatır; yeni kural `tests/yalniz-deneme.test.js`.
- `main` birleştirmesinden sonra bütün dosyalarda çakışma işareti ara; bir kez `denetim.html` öyle yayına girdi.
- Aynı gün iki iş aynı sürüm numarasını alabilir: PR'dan hemen önce `main`'i çek.
- `assets/kil/*.webp` tek dosya önizlemeye yalnız kaynakta tam yol düz metin geçerse gömülür; yolu parçalama.

## Ekran

- iPhone ana ekran kısayolunda üstte `safe-area-inset-top` payı şart; yeni sabit öğe eklerken unutma. Playwright'ta
  `Emulation.setSafeAreaInsetsOverride` ile sınanır.
- Telefonda açıklama kutusu ekranın %30'u; metni kısa tut.
- Zamanlayıcıları `memoKur`/`memoSil` ile kur; sayfa gizlenince süre durmalı.
- Güncelleme görünmüyorsa çoğunlukla önbellektir; önce sürüm kodunu karşılaştır.

## Claude bulut ortamı

- Canlı site (`github.io`) ağ izninde yok; yayını Actions'taki Pages çalışmasından doğrula.
- Playwright'ı `file://` ile kullan; giriş modülü çalışmaz, `bilsem:auth` olayıyla girişsiz test edilir.
- Firebase kuralı yayımlanamaz, yönetici hesabı açılamaz: bunları Sinan yapar.
- Klon sığ gelebilir; `git branch --no-merged` o zaman yanıltır, PR listesine bak.
