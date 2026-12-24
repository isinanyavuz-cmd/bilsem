# Görsel notlar

## Kodda nerede

- `js/shapes.js`: tek görsel standart (`STIL`, `COLORS`, yardımcılar). Üreteçler renk kodu yazamaz; `tests/stil.test.js` denetler.
- `js/sekil-ek.js`: şekil takımları (`S.SET`), oyun başına grup (`S.GRUP`), kullanılmayanlar (`S.YEDEK`). `tests/grup.test.js`.
- `js/nesne.js`: kil nesneler ve gölge siluetleri (`S.Obj`).
- `js/app.js` `VARSAYILAN_STIL`: çocuğun gördüğü stil. Değiştirmek için bu sabit yeter ('kagit', 'kil', 'ahsap', 'kece',
  'bilimsel', 'editoryal').
- Resimler: `assets/sekil/<kimlik>-<renk>[-<dolgu>].webp` (düz), `assets/stil/<stil>/...` (altı stil).
- Vektör bölümler (örüntü, tablo, benzetme, desen) stil dokusuyla kaplanır (`RESIM.kaplama`).
- Doku üretimi: `python3 tools/stil-doku.py`, sonra `node tools/stil-resim.js`.
- Deneme: `sekil-deneme.html` (yönetici) ve `index.html?deneme=1&oyna=<tür>&k=<1-3>`; hesaba kayıt yazmaz.
- Göz kontrolü: `tools/galeri.html?cat=a,b&lv=1,2,3&seed=7`.

## Bilinen sınırlar

- Çizimi olmayan şekil düz görünüme döner: tırmıklar hiçbir stilde yok; kâğıtta sarmal, editoryalde matkap yok.
- İnce şekillerde (askı, çekiç, makas, trompet vb.) içi boş/çizgili hâl okunmuyor; üreteç `S.dolguVar` ile sorar.
- Safari'de desen içi resim denenmedi.

## Canva ile çizim

- Maskot ve simge kaynak tasarımı `DAHcDO-J1pU` (eski Claude hesabına bağlı Canva hesabında; yeni hesaba da aynı Canva hesabı bağlanmalı).
- Tam boy indirme `export-download.canva.com` ister. İzin yoksa yalnız önizleme alınır: tasarımda işlem aç, geçici sayfa ekle,
  resmi yerleştir; cevap 600 piksellik önizlemeyi verir; **sonra işlemi mutlaka iptal et**.
- Üslup tutsun diye önceki sayfayı referans resim olarak ver. Bizim görünüm: düz dolgu, aynı rengin koyusundan kenar, altı renk.
- Canva kesin sayı tutturamıyor (tırmık dişi, basamak sayısı): sonucu say ya da vektör kullan.
- Medya kimlikleri: `raporlar/canva-sekil-takimlari.md`.
- Higgsfield bağlantısı yalnız okur, görsel üretmez.
- Çizim betikleri ve ara kesimler depoda yok, özel devir paketinde. Oyundaki son resimler `assets/` altında.
