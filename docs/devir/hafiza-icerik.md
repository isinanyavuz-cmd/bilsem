# İçerik ve kurallar: neden böyle

## Sınav hakkında bilinen

- MEB kılavuzu soru sayısını, süreyi ve soru tiplerini **yayımlamıyor**. Türler gayriresmî hazırlık kaynaklarındaki ortak
  tiplere göre seçildi: matris, örüntü, benzetme, farklı olan, küp, yansıma, gölge, katlama, şifre, eşitlik, hafıza,
  parça-bütün, fark bulma. Ortak özellik: okuma istemez, dokunarak cevaplanır.
- 2026-2027 takvimi (basın haberi): tablet uygulaması 21 Aralık 2026 - 26 Şubat 2027.

## Üreteç yazarken öğrenilenler

- `Q.finish`'e 3'ten fazla çeldirici adayı ver; doğru şık biçiminden belli olmasın. `tests/sizinti.test.js` denetler.
- Çeldiriciler adlandırılmış bir hatadan gelsin (`meta.tuzak`).
- İki şekil ailesi aynı havuzdaysa aile de özellik sayılır: dört şekil 3-1 bölünürse ikinci doğru cevap çıkar (Farklı Olan).
- Komşu kademeler aynı soruyu üretmesin (eşik %2, 30 türde test var).
- Küçük soru uzayı olan türe `q.sim` ver (`tests/tekrar.test.js`).
- Şekil havuzu değişince denetim panelindeki soru numaraları kayar.
- Renk tek ipucu olmasın: mavi-mor ve kırmızı-yeşil renk körlüğünde karışır (`S.pickColors`, `CB_CLASH`).
- `matrix` üretecinde `opt` adında iç işlev var; parametreye `opt` deme.
- Yeni bölüm eklerken: `ORDER`'a ekle, `store.js`'te `SIRA`'yı artır, kimliği `YENI_BOLUM`'e yaz (yoksa eski kayıtlarda kilitli kalır).

## Usta turu

- Üç yıldızdan sonra açılır (Usta sırasında bu şart aranmaz). 5 soru, geçme 4; yıldızı ve kilidi değiştirmez.
- `matrix` ve `overlay` Zor kademede `{usta:true}`, öbürleri 4. kademe dalından.
- 16-20 Aralık'ta yeniden yazılanlar: cipher (geri çöz / eksik eşleşme / özellik), code (kuralı çıkar / eksik kart, hesap
  yok), cubes (hiçbir yüzü görünmeyen küpler), overlay (eksik kâğıdı bul), fold (açılmıştan katlıya).
- Özellik şifresi 21 Aralık'ta yeniden kuruldu: sorudaki duran özellik örnekte hiç görünmez. **Örneğin 4. sütununu silme**;
  3 sütunda kural "renkler bir kutu kaymış" diye de okunur ve iki cevap savunulabilir.
- `memory` bekliyor: 4. kademesi yalnız daha çok nesne gösteriyor, yeni düşünme adımı yok.

## Seviye ve takip

- `js/seviye.js`: son 40 cevaptan süre + doğrulukla yetenek tahmini. Sabitler tahmindir.
- Veli kartındaki tür hükmü en az 8 cevap ve 2 ayrı gün ister (son 28 gün, ipucusuz, Usta hariç).
- Yardımsız doğrudan 7, sonra 14 gün sonra tür geri gelir; yanlışta ara 7'ye iner. Yanlış türler 1/3/7 gün sonra tekrar.
  Bu ikisi Günün Görevi'ne bağlıdır; `YALNIZ_DENEME` açıkken çalışmaz.
- Olay kaydı (`data.olay`, en çok 200 cevap, 28 gün): an, tür, kademe, bağlam, sonuç (0/1/2 boş), saniye, ipucu, biçim, şık.
  Bağlam: b bölüm, g görev, u Usta, k karışık, d deneme, t telafi.
- 3-5 saniyede gelen doğru cevap tek başına "şıktan belli" kanıtı değildir.

## Yapılmamış şekil fikirleri

Aynada kıvrık ok; Eşitlik'te şekil grubu şıkları; desen blokları; küpte önce/sonra ve üstten plan; Şekil Tablosu'nda şekil
değiştiren kural; Şeffaf Kâğıt'ta parçalı resim. Ayrıntılar `raporlar/sekil-arastirma/`.
