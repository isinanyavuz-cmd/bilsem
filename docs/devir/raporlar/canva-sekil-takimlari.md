# Tüm şekil takımları, Canva çizimi (2026-12-11)

126 şeklin Canva'ya "bizim görünümde" (düz dolgu, koyu kenar, altı renk) çizdirilmiş hâli.

- `tarif.js` / `tarif.json`: 15 sayfanın Canva metni (şekil sırası ve rengi dahil). `yeniden.json`: merdiven ve düz kenarlılar için düzeltilmiş metinler.
- `medya.json`: ilk turdaki Canva medya kimlikleri. Son kullanılanlar aşağıda.
- `onizleme/`: Canva düzenleme oturumundan alınan en çok 600 piksellik önizlemeler (p26..p52 = plan.json sırası; basamakA/B, ref36, metin36, duz2, duz3 yeniden çizimler).
- `birlestir.py`: yarım sayfaları birleştirir, şekilleri tek tek keser (`sayfa/`, `ikon/`, `kesim.json`). `say.py`: tırmık dişi ve merdiven basamağı sayar.
- `sayfa2.js`: galeri sayfasını üretir (`yayin/index.html`, resimler `yayin/ikon/<kimlik>.webp`, tik mantığı `secim.js`). `dene2.js`: Playwright sınaması.

Son medya kimlikleri (https://www.canva.com/M/<kimlik>):
equiv MAHdbI5I9Rg, balance MAHdbO_mqDM, sudoku MAHdbEq2INE, code MAHdbNIIm10, cipher MAHdbN5mc6Y, count MAHdaq0uHTo,
diff MAHdbEntrNk, same MAHdbNf8qUU, alet MAHdbNNLFI8, tirmik MAHdbEi1bPY, kap MAHdbCBONhM, mirror MAHdbIeu3dA,
geo MAHdbGgNFX0, basamak 3 ve 6: MAHdbBmOMZc (solda 3, sağda 6), basamak 4 ve 5: MAHdbMfyIM0 (soldan 2. kırmızı = 4, 3. mavi = 5),
duz MAHdbMP9zU8, yuvarlak MAHdbOQMwFA.
Kullanılmayanlar: basamak ilk sayfa MAHdbN8-H3M (dördü de 5 basamak), MAHdbPgNjbA (4,5,5,5), MAHdbML36bM (3 ve 6, köşeli üslup),
duz ilk sayfa MAHdbFqxrMo (dik üçgen ikizkenar), MAHdbE0sDoM (Z şekli I kirişi çıktı).

## 2026-12-11 16:17 turu (Sinan'ın isteği)

Sinan: Mini Sudoku'da yalnız satranç taşları olsun, yenileri de üretilsin; Şekil Benzetmesi'nde tüm geometrik şekiller olsun; Farklı Olan'dan geometrik şekiller çıksın, gerekirse başka şekiller türetilsin.

Galeri artık 139 şekil (yayın sürümü 1796995933-63d4):
- sudoku 6: piyon, at, fil (kimlik `filtasi`, çünkü `fil` oyunda hayvan), kale, vezir, şah (kimlik `sah`). Maça, sinek, yapboz, rüzgârgülü çıkarıldı (resimleri `eski-ikon/`).
- analogy 24: 7 temel + 7 düz kenarlı + 6 yuvarlak + 4 merdiven (düz ve yuvarlaklar Farklı Olan'dan taşındı, kimlikler aynı).
- odd 13: çalgılar (gitar, davul, trompet, saksafon, arp, marakas, ksilofon) ve deniz canlıları (yengeç, ahtapot, karides, denizatı, balina, denizanası). Denizyıldızı çizildi ama küçük boyda klasik yıldıza benzediği için yayına konmadı (resmi `eski-ikon/denizyildizi.webp`).
- Sinan'ın tiklemediği 18 şekilden 13'ü yeniden çizildi (kimlik aynı): yuzuk, tencere, bidon, kemik, gezegen, kuyrukluyildiz, elbise, hedef, uckol, sarmal, flama, fistik, fasulye. Dokunulmayan 5: tirmik2, tirmik3 (yeniden çizim aynı çıktı), basamak4, basamak5, basamak6.

Bu turun medya kimlikleri:
satranç (at, fil, vezir, şah; referans MAHdbEq2INE) MAHdbRwIvAc; altı taş tek sayfa, kullanılmadı MAHdbZz4kAk;
çalgılar MAHdbXh9K_Y; deniz canlıları MAHdbQJb_q8; karides MAHdbaXxzHw;
yeniden çizilen nesneler (yüzük, tencere, bidon, kemik, gezegen, kuyruklu yıldız, elbise) MAHdbQBO2ws;
yeniden çizilen soyut şekiller (hedef, üç kol, [sarmal yanlış çıktı], çentikli şerit, fıstık, fasulye) MAHdbSOC9_Q; sarmal tek başına MAHdbdxx3S4;
tırmık 2 ve 3 denemesi, kullanılmadı MAHdbf639wo.

Dosyalar: `onizleme/tur3/` önizlemeler, `kes3.py` bu turun kesimi (`kesim3.json`), `sayfa2.js` güncel galeri üreteci (`sayfa2-ilk.js` 15:55 hâli), `eski-ikon/` yayından çıkan ve değiştirilen resimlerin eski hâlleri.
`sayfa2.js` içinde CIKAN, EK, YENIDEN, SIRA listeleri bu değişikliği taşır; `sekiller.json` değişmedi.
