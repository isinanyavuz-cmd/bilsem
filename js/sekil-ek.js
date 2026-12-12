/* Bölüm şekilleri (2026-12-10; resimler 2026-12-11): her bölümün kendi şekil takımı. Klasik 16 şekil (shapes.js SHAPES) yalnız
   Şekil Örüntüsü, Şekil Tablosu, Döndürme ve Ayna Görüntüsü'nde kalır; buradaki şekiller bölümlere S.SET üzerinden dağıtılır.
   - Resim şekiller (img): Canva çizimi, assets/sekil/<kimlik>-<renk>[-<dolgu>].webp (256×256, saydam zemin). img.renk: resmi olan
     renkler (null: altısı da), img.dolgu: asıl resimden (içi dolu) başka hangi dolgu hâlleri var (bos, cizgi, yari, nokta; duz: içine
     küçük şekil konan düz siluet), img.ic: içe konan küçük şeklin merkezi. Olmayan renk ya da dolgu istenirse S.fig hata atar;
     üreteçler önce S.dolguVar ile sorar. Resim üretim araçları: /mnt/project-files/bilsem/yeni-sekiller/canva/oyun/ (uret.py, plan.json).
   - Vektör şekiller (d): Şekil Benzetmesi'nin takımları (geoA, basamak, duz, yuvarlak); tek dış çizgili yol, S.fig klasik şekiller gibi
     boyar, döndürür, aynalar.
   Dosya elle bakılır. */
(function () {
  'use strict';
  const S = Bilsem.Shapes;
  const Y = {
    // hazine (Eşitlik)
    mucevher: { name: 'mücevher', gen: 'mücevherin', abl: 'mücevherden', sym: 360, img: { renk: null, dolgu: [] } },
    kristal: { name: 'kristal', gen: 'kristalin', abl: 'kristalden', sym: 360, img: { renk: null, dolgu: [] } },
    yuzuk: { name: 'yüzük', gen: 'yüzüğün', abl: 'yüzükten', sym: 360, img: { renk: null, dolgu: [] } },
    kilic: { name: 'kılıç', gen: 'kılıcın', abl: 'kılıçtan', sym: 360, img: { renk: null, dolgu: [] } },
    kabuk: { name: 'deniz kabuğu', gen: 'deniz kabuğunun', abl: 'deniz kabuğundan', sym: 360, img: { renk: null, dolgu: [] } },
    madalya: { name: 'madalya', gen: 'madalyanın', abl: 'madalyadan', sym: 360, img: { renk: null, dolgu: [] } },
    kupa: { name: 'kupa', gen: 'kupanın', abl: 'kupadan', sym: 360, img: { renk: null, dolgu: [] } },
    // kaplar (Terazi)
    kavanoz: { name: 'kavanoz', gen: 'kavanozun', abl: 'kavanozdan', sym: 360, img: { renk: null, dolgu: [] } },
    sise: { name: 'şişe', gen: 'şişenin', abl: 'şişeden', sym: 360, img: { renk: null, dolgu: [] } },
    kova: { name: 'kova', gen: 'kovanın', abl: 'kovadan', sym: 360, img: { renk: null, dolgu: [] } },
    fici: { name: 'fıçı', gen: 'fıçının', abl: 'fıçıdan', sym: 360, img: { renk: null, dolgu: [] } },
    cuval: { name: 'çuval', gen: 'çuvalın', abl: 'çuvaldan', sym: 360, img: { renk: null, dolgu: [] } },
    bavul: { name: 'bavul', gen: 'bavulun', abl: 'bavuldan', sym: 360, img: { renk: null, dolgu: [] } },
    tencere: { name: 'tencere', gen: 'tencerenin', abl: 'tencereden', sym: 360, img: { renk: null, dolgu: [] } },
    caydanlik: { name: 'çaydanlık', gen: 'çaydanlığın', abl: 'çaydanlıktan', sym: 360, img: { renk: null, dolgu: [] } },
    vazo: { name: 'vazo', gen: 'vazonun', abl: 'vazodan', sym: 360, img: { renk: null, dolgu: [] } },
    bidon: { name: 'bidon', gen: 'bidonun', abl: 'bidondan', sym: 360, img: { renk: null, dolgu: [] } },
    // dedektif (Şifre Çözme)
    kilit: { name: 'kilit', gen: 'kilidin', abl: 'kilitten', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    buyutec: { name: 'büyüteç', gen: 'büyütecin', abl: 'büyüteçten', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    ampul: { name: 'ampul', gen: 'ampulün', abl: 'ampulden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    pati: { name: 'pati izi', gen: 'pati izinin', abl: 'pati izinden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    goz: { name: 'göz', gen: 'gözün', abl: 'gözden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    gozluk: { name: 'gözlük', gen: 'gözlüğün', abl: 'gözlükten', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    biyik: { name: 'bıyık', gen: 'bıyığın', abl: 'bıyıktan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    kalem: { name: 'kalem', gen: 'kalemin', abl: 'kalemden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    miknatis: { name: 'mıknatıs', gen: 'mıknatısın', abl: 'mıknatıstan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    kemik: { name: 'kemik', gen: 'kemiğin', abl: 'kemikten', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    kumsaati: { name: 'kum saati', gen: 'kum saatinin', abl: 'kum saatinden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    kamera: { name: 'fotoğraf makinesi', gen: 'fotoğraf makinesinin', abl: 'fotoğraf makinesinden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    // alfabe (Şekil Şifresi)
    halka: { name: 'halka', gen: 'halkanın', abl: 'halkadan', sym: 90, img: { renk: null, dolgu: [] } },
    hedef: { name: 'hedef', gen: 'hedefin', abl: 'hedeften', sym: 90, img: { renk: null, dolgu: [] } },
    uckol: { name: 'üç kol', gen: 'üç kolun', abl: 'üç koldan', sym: 360, img: { renk: null, dolgu: [] } },
    carpi: { name: 'çarpı', gen: 'çarpının', abl: 'çarpıdan', sym: 90, img: { renk: null, dolgu: [] } },
    dalga: { name: 'dalga', gen: 'dalganın', abl: 'dalgadan', sym: 180, img: { renk: null, dolgu: [] } },
    zikzak: { name: 'zikzak', gen: 'zikzağın', abl: 'zikzaktan', sym: 360, img: { renk: null, dolgu: [] } },
    kafes: { name: 'kafes', gen: 'kafesin', abl: 'kafesten', sym: 90, img: { renk: null, dolgu: [] } },
    kanca: { name: 'kanca', gen: 'kancanın', abl: 'kancadan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    sarmal: { name: 'sarmal', gen: 'sarmalın', abl: 'sarmaldan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    nota: { name: 'nota', gen: 'notanın', abl: 'notadan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    anahtardeligi: { name: 'anahtar deliği', gen: 'anahtar deliğinin', abl: 'anahtar deliğinden', sym: 360, img: { renk: null, dolgu: [] } },
    unlem: { name: 'ünlem', gen: 'ünlemin', abl: 'ünlemden', sym: 360, img: { renk: null, dolgu: [] } },
    // uzay (Şekil Sayma)
    gezegen: { name: 'gezegen', gen: 'gezegenin', abl: 'gezegenden', sym: 360, img: { renk: null, dolgu: [] } },
    ucandaire: { name: 'uçan daire', gen: 'uçan dairenin', abl: 'uçan daireden', sym: 360, img: { renk: null, dolgu: [] } },
    kuyrukluyildiz: { name: 'kuyruklu yıldız', gen: 'kuyruklu yıldızın', abl: 'kuyruklu yıldızdan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    uzayli: { name: 'uzaylı', gen: 'uzaylının', abl: 'uzaylıdan', sym: 360, img: { renk: null, dolgu: [] } },
    uydu: { name: 'uydu', gen: 'uydunun', abl: 'uydudan', sym: 360, img: { renk: null, dolgu: [] } },
    robot: { name: 'robot', gen: 'robotun', abl: 'robottan', sym: 360, img: { renk: null, dolgu: [] } },
    teleskop: { name: 'teleskop', gen: 'teleskopun', abl: 'teleskoptan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    astronot: { name: 'astronot', gen: 'astronotun', abl: 'astronottan', sym: 360, img: { renk: null, dolgu: [] } },
    goktasi: { name: 'göktaşı', gen: 'göktaşının', abl: 'göktaşından', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    // giysi (Farkı Bul)
    tisort: { name: 'tişört', gen: 'tişörtün', abl: 'tişörtten', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    pantolon: { name: 'pantolon', gen: 'pantolonun', abl: 'pantolondan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    corap: { name: 'çorap', gen: 'çorabın', abl: 'çoraptan', sym: 360, chiral: true, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    eldiven: { name: 'eldiven', gen: 'eldivenin', abl: 'eldivenden', sym: 360, chiral: true, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    bere: { name: 'bere', gen: 'berenin', abl: 'bereden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    bot: { name: 'bot', gen: 'botun', abl: 'bottan', sym: 360, chiral: true, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    elbise: { name: 'elbise', gen: 'elbisenin', abl: 'elbiseden', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    kravat: { name: 'kravat', gen: 'kravatın', abl: 'kravattan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    aski: { name: 'askı', gen: 'askının', abl: 'askıdan', sym: 360, img: { renk: null, dolgu: [] } },
    kolsaati: { name: 'kol saati', gen: 'kol saatinin', abl: 'kol saatinden', sym: 180, img: { renk: null, dolgu: ['bos', 'cizgi', 'yari', 'nokta'] } },
    // spor (Aynısını Bul)
    lobut: { name: 'lobut', gen: 'lobutun', abl: 'lobuttan', sym: 360, img: { renk: null, dolgu: [] } },
    dambil: { name: 'dambıl', gen: 'dambılın', abl: 'dambıldan', sym: 180, img: { renk: null, dolgu: [] } },
    kaykay: { name: 'kaykay', gen: 'kaykayın', abl: 'kaykaydan', sym: 360, img: { renk: null, dolgu: [] } },
    duduk: { name: 'düdük', gen: 'düdüğün', abl: 'düdükten', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    koni: { name: 'koni', gen: 'koninin', abl: 'koniden', sym: 360, img: { renk: null, dolgu: [] } },
    pota: { name: 'pota', gen: 'potanın', abl: 'potadan', sym: 360, img: { renk: null, dolgu: [] } },
    sopa: { name: 'beyzbol sopası', gen: 'beyzbol sopasının', abl: 'beyzbol sopasından', sym: 360, img: { renk: null, dolgu: [] } },
    // alet (Sayı Makinesi: aletler)
    cekic: { name: 'çekiç', gen: 'çekicin', abl: 'çekiçten', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    tornavida: { name: 'tornavida', gen: 'tornavidanın', abl: 'tornavidadan', sym: 360, img: { renk: null, dolgu: [] } },
    testere: { name: 'testere', gen: 'testerenin', abl: 'testereden', sym: 360, chiral: true, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    vida: { name: 'vida', gen: 'vidanın', abl: 'vidadan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    fis: { name: 'fiş', gen: 'fişin', abl: 'fişten', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    firca: { name: 'fırça', gen: 'fırçanın', abl: 'fırçadan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    somunanahtari: { name: 'somun anahtarı', gen: 'somun anahtarının', abl: 'somun anahtarından', sym: 360, img: { renk: null, dolgu: [] } },
    makas: { name: 'makas', gen: 'makasın', abl: 'makastan', sym: 360, img: { renk: null, dolgu: [] } },
    matkap: { name: 'matkap', gen: 'matkabın', abl: 'matkaptan', sym: 360, chiral: true, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    // tirmik (Sayı Makinesi: diş sayısı bir bir artan zincir)
    tirmik2: { name: '2 dişli tırmık', gen: '2 dişli tırmığın', abl: '2 dişli tırmıktan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    tirmik3: { name: '3 dişli tırmık', gen: '3 dişli tırmığın', abl: '3 dişli tırmıktan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    tirmik4: { name: '4 dişli tırmık', gen: '4 dişli tırmığın', abl: '4 dişli tırmıktan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    tirmik5: { name: '5 dişli tırmık', gen: '5 dişli tırmığın', abl: '5 dişli tırmıktan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    // kap (Sayı Makinesi: içine küçük şekil sığanlar)
    yastik: { name: 'yastık', gen: 'yastığın', abl: 'yastıktan', sym: 90, img: { renk: null, dolgu: ['duz'], ic: [0, 0] } },
    etiket: { name: 'etiket', gen: 'etiketin', abl: 'etiketten', sym: 360, img: { renk: null, dolgu: ['duz'], ic: [0, 0] } },
    bilet: { name: 'bilet', gen: 'biletin', abl: 'biletten', sym: 180, img: { renk: null, dolgu: ['duz'], ic: [0, 0] } },
    konusma: { name: 'konuşma balonu', gen: 'konuşma balonunun', abl: 'konuşma balonundan', sym: 360, img: { renk: null, dolgu: ['duz'], ic: [0, 0] } },
    klasor: { name: 'dosya', gen: 'dosyanın', abl: 'dosyadan', sym: 360, img: { renk: null, dolgu: ['duz'], ic: [0, 4.2] } },
    // aynaTam (Ayna Görüntüsü: aynada aynı kalanlar)
    papatya: { name: 'papatya', gen: 'papatyanın', abl: 'papatyadan', sym: 90, img: { renk: null, dolgu: [] } },
    tekerlek: { name: 'tekerlek', gen: 'tekerleğin', abl: 'tekerlekten', sym: 90, img: { renk: null, dolgu: [] } },
    pul: { name: 'pul', gen: 'pulun', abl: 'puldan', sym: 90, img: { renk: null, dolgu: [] } },
    // aynaDik (Ayna Görüntüsü: başı ve ayağı belli, sağı solu eş olanlar)
    mum: { name: 'mum', gen: 'mumun', abl: 'mumdan', sym: 360, img: { renk: null, dolgu: [] } },
    capa: { name: 'çapa', gen: 'çapanın', abl: 'çapadan', sym: 360, img: { renk: null, dolgu: [] } },
    lale: { name: 'lale', gen: 'lalenin', abl: 'laleden', sym: 360, img: { renk: null, dolgu: [] } },
    dondurma: { name: 'dondurma', gen: 'dondurmanın', abl: 'dondurmadan', sym: 360, img: { renk: null, dolgu: [] } },
    lamba: { name: 'lamba', gen: 'lambanın', abl: 'lambadan', sym: 360, img: { renk: null, dolgu: [] } },
    kardanadam: { name: 'kardan adam', gen: 'kardan adamın', abl: 'kardan adamdan', sym: 360, img: { renk: null, dolgu: [] } },
    ucak: { name: 'uçak', gen: 'uçağın', abl: 'uçaktan', sym: 360, img: { renk: null, dolgu: [] } },
    kelebek: { name: 'kelebek', gen: 'kelebeğin', abl: 'kelebekten', sym: 360, img: { renk: null, dolgu: [] } },
    // geoA (Şekil Benzetmesi)
    dikdortgen: { name: 'dikdörtgen', gen: 'dikdörtgenin', abl: 'dikdörtgenden', sym: 180, d: '<path d="M-34.9 -23.9Q-32.8 -24.6 -26.8 -24.6L26.8 -24.6Q32.8 -24.6 34.6 -24.1Q36.3 -23.6 37.1 -22.8Q38 -21.9 38.5 -20.3Q39 -18.8 39 -12.8L39 12.8Q39 18.8 38.5 20.3Q38 21.8 37.4 22.5Q36.8 23.1 34.8 23.9Q32.8 24.6 26.8 24.6L-26.8 24.6Q-32.8 24.6 -34.6 24.1Q-36.4 23.5 -37.2 22.7Q-38.1 21.8 -38.5 20.4Q-39 19 -39 13L-39 -13.1Q-39 -19.1 -38.5 -20.5Q-38.1 -21.9 -37.5 -22.6Q-36.9 -23.2 -34.9 -23.9Z"/>' },
    yamuk: { name: 'yamuk', gen: 'yamuğun', abl: 'yamuktan', sym: 360, d: '<path d="M20.5 -27.6L39 27.7L-39 27.7L-20.5 -27.6Z"/>' },
    sekizgen: { name: 'sekizgen', gen: 'sekizgenin', abl: 'sekizgenden', sym: 90, d: '<path d="M-16.2 -39L16.2 -39L39 -16.2L39 16.2L16.2 39L-16.2 39L-39 16.2L-39 -16.2Z"/>' },
    kapi: { name: 'kemer', gen: 'kemerin', abl: 'kemerden', sym: 360, d: '<path d="M27.5 39L-27.5 39L-27.5 -7.7Q-27.5 -13.7 -26.9 -16.8Q-26.3 -19.9 -24.6 -23.5Q-22.8 -27 -20 -30Q-17.2 -33.1 -13.6 -35.2Q-9.9 -37.3 -5.7 -38.1Q-1.5 -39 2.3 -38.7Q6.1 -38.4 10.4 -36.6Q14.7 -34.8 18.1 -31.8Q21.4 -28.8 23.5 -25.1Q25.6 -21.5 26.6 -16.9Q27.5 -12.3 27.5 -6.3Z"/>' },
    okucu: { name: 'ok ucu', gen: 'ok ucunun', abl: 'ok ucundan', sym: 360, d: '<path d="M0 -31.6L39 8.4L38.9 31.6L0 -8.4L-38.9 31.6L-39 8.4Z"/>' },
    ceyrek: { name: 'çeyrek daire', gen: 'çeyrek dairenin', abl: 'çeyrek daireden', sym: 360, chiral: true, d: '<path d="M-39 -39L-30.7 -38.2Q-24.7 -37.7 -18.9 -36.2L-18.7 -36.1Q-12.9 -34.6 -7.4 -32.1L-5.6 -31.3Q-0.2 -28.7 4.7 -25.2L8.2 -22.7Q13.1 -19.2 16.1 -16.2Q19.2 -13.1 21.8 -9.8Q24.5 -6.4 27.5 -1.2L29.3 1.9Q32.2 7.1 33.8 11Q35.3 14.9 36.3 18.7Q37.3 22.5 37.9 28.4L39 38.9L-38.9 39Z"/>' },
    pirilti: { name: 'pırıltı', gen: 'pırıltının', abl: 'pırıltıdan', sym: 90, d: '<path d="M0 -39L1 -34.2Q2.2 -28.4 3.6 -24.4Q4.9 -20.5 5.8 -18.7Q6.7 -16.8 8.7 -14.1Q10.8 -11.4 12.2 -10.1Q13.7 -8.8 16.9 -6.9Q20.2 -5.1 24.3 -3.7Q28.4 -2.2 34.3 -1L39 0L34.3 1Q28.4 2.2 24.5 3.5Q20.6 4.8 18.6 5.8Q16.6 6.8 14 8.8Q11.3 10.8 10 12.2Q8.7 13.7 6.9 16.8Q5.1 20 3.7 24.1Q2.2 28.3 1 34.2L0 39L-1.1 34.2Q-2.3 28.3 -3.7 24.3Q-5 20.4 -5.9 18.6Q-6.8 16.8 -8.8 14Q-10.8 11.3 -12.3 10Q-13.8 8.7 -17 6.9Q-20.3 5 -24.4 3.6Q-28.5 2.2 -34.4 1L-39 0L-34.4 -1Q-28.5 -2.2 -24.4 -3.7Q-20.3 -5.1 -17 -6.9Q-13.8 -8.8 -12.3 -10.1Q-10.8 -11.4 -8.8 -14.1Q-6.8 -16.8 -5.9 -18.7Q-5 -20.5 -3.7 -24.4Q-2.3 -28.4 -1.1 -34.2Z"/>' },
    // basamak (Şekil Benzetmesi: basamak sayısı bir bir artan zincir)
    basamak3: { name: '3 basamaklı merdiven', gen: '3 basamaklı merdivenin', abl: '3 basamaklı merdivenden', sym: 360, chiral: true, d: '<path d="M12.9 -39L39 -39L39 39L-39 39L-39 12.9L-13.1 12.9L-13.1 -13L12.9 -13Z"/>' },
    basamak4: { name: '4 basamaklı merdiven', gen: '4 basamaklı merdivenin', abl: '4 basamaklı merdivenden', sym: 360, chiral: true, d: '<path d="M19.4 -39L39 -39L39 39L-39 39L-39 19.4L-19.5 19.4L-19.5 0L0 0L0 -19.5L19.4 -19.5Z"/>' },
    basamak5: { name: '5 basamaklı merdiven', gen: '5 basamaklı merdivenin', abl: '5 basamaklı merdivenden', sym: 360, chiral: true, d: '<path d="M23.3 -39L39 -39L39 39L-39 39L-39 23.3L-23.5 23.3L-23.5 7.7L-7.9 7.7L-7.9 -7.9L7.7 -7.9L7.7 -23.5L23.3 -23.5Z"/>' },
    basamak6: { name: '6 basamaklı merdiven', gen: '6 basamaklı merdivenin', abl: '6 basamaklı merdivenden', sym: 360, chiral: true, d: '<path d="M25.9 -39L39 -39L39 39L-39 39L-39 25.9L-26 25.9L-26 12.9L-13.1 12.9L-13.1 0L0 0L0 -13L12.9 -13L12.9 -26L25.9 -26Z"/>' },
    // duz (Şekil Benzetmesi: düz kenarlılar)
    paralelkenar: { name: 'paralelkenar', gen: 'paralelkenarın', abl: 'paralelkenardan', sym: 180, chiral: true, d: '<path d="M39 -25.7L20.5 25.6L-39 25.7L-20.5 -25.6Z"/>' },
    dikucgen: { name: 'dik üçgen', gen: 'dik üçgenin', abl: 'dik üçgenden', sym: 360, chiral: true, d: '<path d="M-37.8 -39L37.9 38.9L-37.9 39Z"/>' },
    tsekli: { name: 'T şekli', gen: 'T şeklinin', abl: 'T şeklinden', sym: 360, d: '<path d="M-39 -38.5L39 -38.5L39 -12.1L13.2 -12.1L13.2 38.5L-13.2 38.5L-13.2 -12.1L-39 -12.1Z"/>' },
    zsekli: { name: 'Z şekli', gen: 'Z şeklinin', abl: 'Z şeklinden', sym: 180, chiral: true, d: '<path d="M-39 -26L13 -26L13 0L39 0L39 26L-13 26L-13 0L-39 0Z"/>' },
    kesikkare: { name: 'köşesi kesik kare', gen: 'köşesi kesik karenin', abl: 'köşesi kesik kareden', sym: 360, chiral: true, d: '<path d="M-39 -39L8.3 -39L39 -8.3L39 39L-39 39Z"/>' },
    hsekli: { name: 'H şekli', gen: 'H şeklinin', abl: 'H şeklinden', sym: 180, d: '<path d="M-35.8 -39L-11.5 -39L-11.5 -11.6L11.5 -11.6L11.5 -39L35.8 -39L35.8 39L11.5 39L11.5 11.6L-11.5 11.6L-11.5 39L-35.8 39Z"/>' },
    flama: { name: 'çentikli şerit', gen: 'çentikli şeridin', abl: 'çentikli şeritten', sym: 360, d: '<path d="M-39 -23.6L39 -23.5L16.4 0L39 23.5L-39 23.6Z"/>' },
    // yuvarlak (Şekil Benzetmesi: yuvarlaklar)
    fistik: { name: 'fıstık', gen: 'fıstığın', abl: 'fıstıktan', sym: 180, d: '<path d="M8.3 -38.9Q9.6 -39 11.5 -38.7Q13.4 -38.3 16.7 -36.9Q19.9 -35.6 23.5 -32.9Q27.1 -30.2 28.5 -27.3Q29.9 -24.4 29.8 -20.3Q29.7 -16.2 29.1 -14.4Q28.4 -12.6 27.4 -11.1Q26.3 -9.5 22 -5.4L17.7 -1.2Q13.4 3 12.5 4.3Q11.6 5.6 11.1 7.2Q10.5 8.8 10 12.5Q9.5 16.1 9.4 21.1Q9.4 26.2 8.5 28.5Q7.6 30.8 5.3 33.1Q3.1 35.4 1 36.6Q-1 37.9 -3 38.4Q-4.9 39 -7 38.9Q-9.1 38.7 -13.8 37.1Q-18.5 35.6 -22.6 32.4Q-26.7 29.2 -28 27.2Q-29.2 25.2 -29.6 23.9Q-30 22.5 -29.8 18Q-29.6 13.5 -28.3 10.9Q-27.1 8.3 -22.2 4.8L-22.1 4.8Q-17.2 1.2 -14.6 -1.2Q-11.9 -3.7 -11 -5Q-10.1 -6.3 -9.5 -7.8Q-9 -9.4 -7.9 -15.3L-7 -20.6Q-5.9 -26.5 -4.7 -29.2Q-3.5 -31.8 -0.3 -34.5Q2.8 -37.2 5 -38Q7.1 -38.8 8.3 -38.9Z"/>' },
    yumurta: { name: 'yumurta', gen: 'yumurtanın', abl: 'yumurtadan', sym: 360, d: '<path d="M-4.1 -38.4Q-1.6 -39 0.7 -38.9Q3 -38.8 6.3 -37.6Q9.7 -36.4 11.8 -34.8Q14 -33.2 16.2 -30.6Q18.5 -28 20.5 -24.7Q22.5 -21.3 23.9 -17.5Q25.4 -13.8 26.5 -7.9L27.1 -4.7Q28.2 1.2 28.2 5.8Q28.2 10.3 27.7 12.9Q27.3 15.6 26.3 18.5Q25.3 21.4 23.7 24.1Q22.1 26.9 19.9 29.4Q17.7 31.9 15.3 33.6Q13 35.4 10.5 36.5Q8.1 37.7 4.8 38.3Q1.5 38.9 -1.5 38.7Q-4.5 38.6 -7.4 37.7Q-10.2 36.8 -12.8 35.3Q-15.4 33.9 -17.6 31.8Q-19.9 29.8 -22.8 25.2Q-25.7 20.6 -26.5 18.1Q-27.4 15.6 -27.9 12.1Q-28.4 8.6 -27.9 2.7L-27.7 -0.6Q-27.3 -6.6 -26.1 -11Q-25 -15.3 -23.1 -19.6Q-21.2 -23.9 -19.4 -26.7Q-17.5 -29.5 -15.2 -31.8Q-12.9 -34.2 -9.8 -36Q-6.7 -37.8 -4.1 -38.4Z"/>' },
    kapsul: { name: 'kapsül', gen: 'kapsülün', abl: 'kapsülden', sym: 180, d: '<path d="M16.7 -32.2Q20 -32.8 21.9 -32.7Q23.7 -32.6 26.2 -31.7Q28.7 -30.9 30.9 -29.3Q33.2 -27.8 34.5 -26.3Q35.7 -24.9 37.1 -21.7Q38.5 -18.5 38.8 -16.7Q39 -15 38.4 -11.4Q37.8 -7.8 37 -6.1Q36.1 -4.3 33.6 -1.7Q31 0.9 26.1 4.3L-5.2 26.2Q-10.1 29.7 -11.8 30.6Q-13.5 31.5 -16.7 32.2Q-20 32.8 -21.9 32.7Q-23.7 32.6 -26.2 31.7Q-28.7 30.9 -30.9 29.3Q-33.2 27.8 -34.5 26.3Q-35.7 24.9 -37.1 21.7Q-38.5 18.5 -38.8 16.7Q-39 15 -38.4 11.4Q-37.8 7.8 -37 6.1Q-36.1 4.3 -33.6 1.7Q-31 -0.9 -26.1 -4.3L5.2 -26.2Q10.1 -29.7 11.8 -30.6Q13.5 -31.5 16.7 -32.2Z"/>' },
    fasulye: { name: 'fasulye', gen: 'fasulyenin', abl: 'fasulyeden', sym: 360, chiral: true, d: '<path d="M-9.7 -38.5Q-4.3 -39 -1.3 -38.9Q1.7 -38.7 4.6 -38.1Q7.5 -37.4 10.8 -35.4Q14.2 -33.3 16.4 -31.1Q18.6 -28.9 20.7 -25.9Q22.8 -22.9 23.9 -20.5Q24.9 -18.1 25.8 -14.2Q26.8 -10.3 27 -6.3Q27.2 -2.3 26.9 0.9Q26.5 4 25.5 8.1Q24.4 12.2 22.3 17Q20.2 21.7 18.7 24Q17.1 26.4 14 29.3Q10.9 32.2 7.3 34.3Q3.8 36.4 1.3 37.4Q-1.2 38.3 -5.3 38.6Q-9.5 38.9 -12.9 38.2Q-16.3 37.4 -18.9 36Q-21.4 34.5 -23.3 32.2Q-25.2 29.9 -26.2 27.5Q-27.1 25.1 -27.1 23.7Q-27.1 22.2 -26.4 20.6Q-25.6 18.9 -21.8 14.2L-17.4 8.6Q-13.6 3.9 -12.6 2Q-11.6 0 -11.9 -2.5Q-12.2 -5.1 -13.5 -8Q-14.8 -10.9 -16.1 -12.8Q-17.4 -14.7 -20.8 -18Q-24.3 -21.3 -24.8 -22.6Q-25.4 -24 -25.5 -25.5Q-25.5 -27 -24.5 -29.8Q-23.6 -32.6 -21.9 -34.3Q-20.3 -36 -17.7 -37Q-15 -38 -9.7 -38.5Z"/>' },
    virgul: { name: 'virgül', gen: 'virgülün', abl: 'virgülden', sym: 360, chiral: true, d: '<path d="M-24.9 38.9L-23.4 37.5Q-19 33.5 -16.9 31Q-14.9 28.6 -13.5 26.5Q-12.2 24.4 -11.1 21.6Q-10 18.8 -9.7 16.2Q-9.5 13.5 -10 11.4Q-10.5 9.3 -11.6 7.3Q-12.7 5.3 -16.6 1.6L-16.5 1.2L-16.8 0.8Q-20.3 -4.1 -21.5 -7.6Q-22.7 -11.1 -22.8 -14.5Q-22.9 -17.9 -21.9 -21.3Q-21 -24.7 -19.7 -27.1Q-18.3 -29.5 -15.7 -32Q-13.2 -34.5 -10 -36.1Q-6.8 -37.8 -3.5 -38.4Q-0.3 -39 3.4 -38.6Q7.2 -38.2 10.1 -37.1Q13 -35.9 15.3 -34.2Q17.6 -32.4 19.6 -29.9Q21.6 -27.3 22.7 -24.8Q23.8 -22.4 24.3 -19.7Q24.8 -16.9 24.9 -13.4Q25 -9.8 24.4 -5.6Q23.8 -1.4 23.1 0.9Q22.3 3.2 20.3 7.2Q18.4 11.1 15.5 14.7Q12.7 18.3 10.8 20.2Q8.8 22 5.3 24.7Q1.8 27.3 -1.5 29.3Q-4.8 31.2 -9.5 33.3Q-14.2 35.5 -19.9 37.3Z"/>' },
    leke: { name: 'leke', gen: 'lekenin', abl: 'lekeden', sym: 360, chiral: true, d: '<path d="M17 35.4Q14 35.5 8.5 33.2L8 33Q2.5 30.6 0.5 30.4Q-1.4 30.2 -2.7 30.6Q-4 31 -7.3 33.6Q-10.6 36.2 -12.6 36.9Q-14.7 37.6 -18.2 36.2Q-21.6 34.8 -24.7 32.3Q-27.9 29.7 -28.8 27.4Q-29.8 25.1 -27.7 19.5L-27.3 18.2Q-25.2 12.5 -25.2 10.8Q-25.2 9 -26.3 7.6Q-27.3 6.1 -32.2 2.9Q-37.2 -0.4 -37.9 -1.3Q-38.6 -2.2 -38.8 -3.3Q-39 -4.5 -38.6 -6.7Q-38.3 -8.9 -37.4 -11.4Q-36.5 -13.8 -33.6 -18.2Q-30.7 -22.6 -28.6 -23.6Q-26.5 -24.6 -21.4 -23.3Q-16.4 -22.1 -14.5 -22.3Q-12.6 -22.5 -11.2 -23.7Q-9.8 -24.9 -6.9 -29.4Q-4.1 -34 -3 -35.1Q-1.9 -36.3 -0.2 -36.9Q1.5 -37.6 3.3 -37.3Q5.1 -37 8.7 -35.4Q12.2 -33.7 14.7 -31.7Q17.2 -29.7 18.2 -27.8Q19.3 -25.9 20.4 -21.3Q21.6 -16.7 22.5 -15.3Q23.4 -14 24.7 -13.2Q25.9 -12.4 30.2 -11.4Q34.5 -10.4 35.9 -9.6Q37.3 -8.8 37.9 -7.5Q38.6 -6.1 38.8 -3.9Q39 -1.7 38.7 1.1Q38.4 3.9 37.5 6.9Q36.6 9.8 35.2 11.5Q33.7 13.2 29.3 14.9Q24.8 16.5 23.5 17.5Q22.2 18.6 21.4 20.6Q20.6 22.5 19.7 27.6Q18.9 32.6 17 35.4Z"/>' },
    // calgi (Görsel Hafıza: çalgılar)
    gitar: { name: 'gitar', gen: 'gitarın', abl: 'gitardan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    davul: { name: 'davul', gen: 'davulun', abl: 'davuldan', sym: 360, img: { renk: null, dolgu: [] } },
    trompet: { name: 'trompet', gen: 'trompetin', abl: 'trompetten', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    saksafon: { name: 'saksafon', gen: 'saksafonun', abl: 'saksafondan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    arp: { name: 'arp', gen: 'arpın', abl: 'arptan', sym: 360, chiral: true, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [-1.8, 0] } },
    marakas: { name: 'marakas', gen: 'marakasın', abl: 'marakastan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [2.2, -17.3] } },
    ksilofon: { name: 'ksilofon', gen: 'ksilofonun', abl: 'ksilofondan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    // calgi, 2026-12-12 eklenenler (Görsel Hafıza'nın grubu: bir soruda 11 ayrı resim gerekir)
    keman: { name: 'keman', gen: 'kemanın', abl: 'kemandan', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    flut: { name: 'flüt', gen: 'flütün', abl: 'flütten', sym: 360, img: { renk: null, dolgu: [] } },
    akordeon: { name: 'akordeon', gen: 'akordeonun', abl: 'akordeondan', sym: 360, img: { renk: null, dolgu: [] } },
    zil: { name: 'zil', gen: 'zilin', abl: 'zilden', sym: 360, img: { renk: null, dolgu: [] } },
    tef: { name: 'tef', gen: 'tefin', abl: 'teften', sym: 360, img: { renk: null, dolgu: [] } },
    // deniz (Farklı Olan: deniz canlıları)
    yengec: { name: 'yengeç', gen: 'yengecin', abl: 'yengeçten', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [-0.2, 7.4] } },
    ahtapot: { name: 'ahtapot', gen: 'ahtapotun', abl: 'ahtapottan', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [-0.3, -14.9] } },
    karides: { name: 'karides', gen: 'karidesin', abl: 'karidesten', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    denizati: { name: 'denizatı', gen: 'denizatının', abl: 'denizatından', sym: 360, chiral: true, img: { renk: null, dolgu: [] } },
    balina: { name: 'balina', gen: 'balinanın', abl: 'balinadan', sym: 360, chiral: true, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [-14.3, 2.1] } },
    denizanasi: { name: 'denizanası', gen: 'denizanasının', abl: 'denizanasından', sym: 360, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [0, -17] } },
    // deniz, 2026-12-12 eklenenler (Farklı Olan yalnız deniz canlıları olunca). yonlu: dönünce yönü açıkça değişir
    yunus: { name: 'yunus', gen: 'yunusun', abl: 'yunustan', sym: 360, chiral: true, yonlu: true, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    kopekbaligi: { name: 'köpekbalığı', gen: 'köpekbalığının', abl: 'köpekbalığından', sym: 360, chiral: true, yonlu: true, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    kaplumbagadeniz: { name: 'deniz kaplumbağası', gen: 'deniz kaplumbağasının', abl: 'deniz kaplumbağasından', sym: 360, yonlu: true, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [-1.3, 0.3] } },
    fok: { name: 'fok', gen: 'fokun', abl: 'foktan', sym: 360, chiral: true, yonlu: true, img: { renk: null, dolgu: ['bos', 'cizgi'] } },
    palyacobaligi: { name: 'palyaço balığı', gen: 'palyaço balığının', abl: 'palyaço balığından', sym: 360, chiral: true, yonlu: true, img: { renk: null, dolgu: ['bos', 'cizgi', 'duz'], ic: [0.7, -1.7] } },
    // atölye eşyası (Sayı Makinesi: içine küçük şekil konanlar, 2026-12-12)
    aletcantasi: { name: 'alet çantası', gen: 'alet çantasının', abl: 'alet çantasından', sym: 360, img: { renk: null, dolgu: ['duz'], ic: [-0.3, 2.0] } },
    tabela: { name: 'tabela', gen: 'tabelanın', abl: 'tabeladan', sym: 360, img: { renk: null, dolgu: ['duz'], ic: [0, -12.1] } },
    pil: { name: 'pil', gen: 'pilin', abl: 'pilden', sym: 360, img: { renk: null, dolgu: ['duz'], ic: [-3, -0.3] } },
    mezura: { name: 'mezura', gen: 'mezuranın', abl: 'mezuradan', sym: 360, chiral: true, img: { renk: null, dolgu: ['duz'], ic: [-11.1, -0.3] } },
    // meyve (Meyveli İşlem: meyveler, 2026-12-12; yalnız kendi renginde resim)
    elma: { name: 'elma', gen: 'elmanın', abl: 'elmadan', dat: 'elmaya', sym: 360, img: { renk: ['red'], dolgu: [] } },
    muz: { name: 'muz', gen: 'muzun', abl: 'muzdan', dat: 'muza', sym: 360, img: { renk: ['yellow'], dolgu: [] } },
    uzum: { name: 'üzüm', gen: 'üzümün', abl: 'üzümden', dat: 'üzüme', sym: 360, img: { renk: ['purple'], dolgu: [] } },
    cilek: { name: 'çilek', gen: 'çileğin', abl: 'çilekten', dat: 'çileğe', sym: 360, img: { renk: ['red'], dolgu: [] } },
    portakal: { name: 'portakal', gen: 'portakalın', abl: 'portakaldan', dat: 'portakala', sym: 360, img: { renk: ['orange'], dolgu: [] } },
    karpuz: { name: 'karpuz', gen: 'karpuzun', abl: 'karpuzdan', dat: 'karpuza', sym: 360, img: { renk: ['green'], dolgu: [] } },
    kiraz: { name: 'kiraz', gen: 'kirazın', abl: 'kirazdan', dat: 'kiraza', sym: 360, img: { renk: ['red'], dolgu: [] } },
    armut: { name: 'armut', gen: 'armudun', abl: 'armuttan', dat: 'armuda', sym: 360, img: { renk: ['yellow'], dolgu: [] } },
    // yem (Ok Yolu: hayvan başları ve yemleri, 2026-12-12; yalnız kendi renginde resim)
    tavsanbas: { name: 'tavşan', gen: 'tavşanın', abl: 'tavşandan', dat: 'tavşana', sym: 360, img: { renk: ['purple'], dolgu: [] } },
    farebas: { name: 'fare', gen: 'farenin', abl: 'fareden', dat: 'fareye', sym: 360, img: { renk: ['blue'], dolgu: [] } },
    kedibas: { name: 'kedi', gen: 'kedinin', abl: 'kediden', dat: 'kediye', sym: 360, img: { renk: ['orange'], dolgu: [] } },
    kurbagabas: { name: 'kurbağa', gen: 'kurbağanın', abl: 'kurbağadan', dat: 'kurbağaya', sym: 360, img: { renk: ['green'], dolgu: [] } },
    ayibas: { name: 'ayı', gen: 'ayının', abl: 'ayıdan', dat: 'ayıya', sym: 360, img: { renk: ['red'], dolgu: [] } },
    havuc: { name: 'havuç', gen: 'havucun', abl: 'havuçtan', dat: 'havuca', sym: 360, img: { renk: ['orange'], dolgu: [] } },
    peynir: { name: 'peynir', gen: 'peynirin', abl: 'peynirden', dat: 'peynire', sym: 360, img: { renk: ['yellow'], dolgu: [] } },
    misir: { name: 'mısır', gen: 'mısırın', abl: 'mısırdan', dat: 'mısıra', sym: 360, img: { renk: ['yellow'], dolgu: [] } },
    bal: { name: 'bal', gen: 'balın', abl: 'baldan', dat: 'bala', sym: 360, img: { renk: ['orange'], dolgu: [] } },
    ekmek: { name: 'ekmek', gen: 'ekmeğin', abl: 'ekmekten', dat: 'ekmeğe', sym: 360, img: { renk: ['orange'], dolgu: [] } },
    // tasit (Döndürme: yandan taşıtlar (sağa bakar), 2026-12-12; yalnız kendi renginde resim)
    araba: { name: 'araba', gen: 'arabanın', abl: 'arabadan', dat: 'arabaya', sym: 360, chiral: true, img: { renk: ['red'], dolgu: [] } },
    otobus: { name: 'otobüs', gen: 'otobüsün', abl: 'otobüsten', dat: 'otobüse', sym: 360, chiral: true, img: { renk: ['yellow'], dolgu: [] } },
    kamyon: { name: 'kamyon', gen: 'kamyonun', abl: 'kamyondan', dat: 'kamyona', sym: 360, chiral: true, img: { renk: ['blue'], dolgu: [] } },
    tren: { name: 'tren', gen: 'trenin', abl: 'trenden', dat: 'trene', sym: 360, chiral: true, img: { renk: ['green'], dolgu: [] } },
    bisiklet: { name: 'bisiklet', gen: 'bisikletin', abl: 'bisikletten', dat: 'bisiklete', sym: 360, chiral: true, img: { renk: ['purple'], dolgu: [] } },
    helikopter: { name: 'helikopter', gen: 'helikopterin', abl: 'helikopterden', dat: 'helikoptere', sym: 360, chiral: true, img: { renk: ['orange'], dolgu: [] } },
    gemi: { name: 'gemi', gen: 'geminin', abl: 'gemiden', dat: 'gemiye', sym: 360, chiral: true, img: { renk: ['blue'], dolgu: [] } },
    // ciftlik (Ayna Görüntüsü: yandan çiftlik hayvanları (sağa bakar), 2026-12-12; yalnız kendi renginde resim)
    inek: { name: 'inek', gen: 'ineğin', abl: 'inekten', dat: 'ineğe', sym: 360, chiral: true, img: { renk: ['blue'], dolgu: [] } },
    koyun: { name: 'koyun', gen: 'koyunun', abl: 'koyundan', dat: 'koyuna', sym: 360, chiral: true, img: { renk: ['purple'], dolgu: [] } },
    tavuk: { name: 'tavuk', gen: 'tavuğun', abl: 'tavuktan', dat: 'tavuğa', sym: 360, chiral: true, img: { renk: ['orange'], dolgu: [] } },
    keci: { name: 'keçi', gen: 'keçinin', abl: 'keçiden', dat: 'keçiye', sym: 360, chiral: true, img: { renk: ['green'], dolgu: [] } },
    esek: { name: 'eşek', gen: 'eşeğin', abl: 'eşekten', dat: 'eşeğe', sym: 360, chiral: true, img: { renk: ['yellow'], dolgu: [] } },
    // oyun (Mini Sudoku: satranç taşları; her taşın yalnız kendi renginde resmi var)
    at: { name: 'at', gen: 'atın', abl: 'attan', sym: 360, chiral: true, img: { renk: ['red'], dolgu: [] } },
    filtasi: { name: 'fil', gen: 'filin', abl: 'filden', sym: 360, img: { renk: ['blue'], dolgu: [] } },
    piyon: { name: 'piyon', gen: 'piyonun', abl: 'piyondan', sym: 360, img: { renk: ['yellow'], dolgu: [] } },
    kale: { name: 'kale', gen: 'kalenin', abl: 'kaleden', sym: 360, img: { renk: ['green'], dolgu: [] } },
    vezir: { name: 'vezir', gen: 'vezirin', abl: 'vezirden', sym: 360, img: { renk: ['purple'], dolgu: [] } },
    sah: { name: 'şah', gen: 'şahın', abl: 'şahtan', sym: 360, img: { renk: ['orange'], dolgu: [] } },
  };
  /* Şekil Tablosu'nun kendi takımı (2026-12-12): beşgen, altıgen, baklava ve bunlar. Vektör; dolgu, kenar, döndürme serbest. */
  Object.assign(Y, {
    kalkan: { name: 'kalkan', gen: 'kalkanın', abl: 'kalkandan', sym: 360, d: '<path d="M-30 -36H30V-4C30 18 14 32 0 40C-14 32 -30 18 -30 -4Z"/>' },
    yildiz6: { name: 'altı köşeli yıldız', gen: 'altı köşeli yıldızın', abl: 'altı köşeli yıldızdan', sym: 180, d: '<polygon points="0,-40 11,-19.1 34.6,-20 22,0 34.6,20 11,19.1 0,40 -11,19.1 -34.6,20 -22,0 -34.6,-20 -11,-19.1"/>' },
    yonca: { name: 'yonca', gen: 'yoncanın', abl: 'yoncadan', sym: 90, d: '<path d="M0 -11A16 16 0 1 1 11 0A16 16 0 1 1 0 11A16 16 0 1 1 -11 0A16 16 0 1 1 0 -11Z"/>' },
    cati: { name: 'çatı', gen: 'çatının', abl: 'çatıdan', sym: 360, d: '<path d="M0 -38L36 4V30L0 -10L-36 30V4Z"/>' },
    kule: { name: 'kule', gen: 'kulenin', abl: 'kuleden', sym: 360, d: '<path d="M-20 38V-6C-20 -26 -10 -36 0 -40C10 -36 20 -26 20 -6V38Z"/>' },
    // Desen Tamamlama'nın duvar kâğıdı motifleri (2026-12-12); geometrisi js/gen-sinif3.js GEO ile aynı
    oval: { name: 'oval', gen: 'ovalin', abl: 'ovalden', sym: 180, d: '<ellipse rx="38" ry="26"/>' },
    yildiz4: { name: 'dört köşeli yıldız', gen: 'dört köşeli yıldızın', abl: 'dört köşeli yıldızdan', sym: 90, d: '<polygon points="0,-40 11,-11 40,0 11,11 0,40 -11,11 -40,0 -11,-11"/>' },
    cicek5: { name: 'çiçek', gen: 'çiçeğin', abl: 'çiçekten', sym: 360, d: '<polygon points="0,-38 3.8,-36.1 6.5,-30.8 7.7,-23.8 7.5,-16.9 6.9,-11.9 7.1,-9.7 9.2,-10.2 13.7,-12.4 20.2,-14.7 27.3,-15.7 33.1,-14.7 36.1,-11.7 35.5,-7.5 31.3,-3.3 25,0 18.4,1.9 13.4,2.9 11.4,3.7 12.6,5.6 16,9.2 20.2,14.7 23.4,21.1 24.3,26.9 22.3,30.7 18.1,31.4 12.8,28.8 7.7,23.8 3.8,18.1 1.4,13.7 0,12 -1.4,13.7 -3.8,18.1 -7.7,23.8 -12.8,28.8 -18.1,31.4 -22.3,30.7 -24.3,26.9 -23.4,21.1 -20.2,14.7 -16,9.3 -12.6,5.6 -11.4,3.7 -13.4,2.9 -18.4,1.9 -25,0 -31.3,-3.3 -35.5,-7.5 -36.1,-11.7 -33.1,-14.7 -27.3,-15.7 -20.2,-14.7 -13.7,-12.4 -9.2,-10.2 -7.1,-9.7 -6.9,-11.9 -7.5,-16.9 -7.7,-23.8 -6.5,-30.8 -3.8,-36.1"/>' },
    simit: { name: 'simit', gen: 'simidin', abl: 'simitten', sym: 90, d: '<path fill-rule="evenodd" d="M-36 0A36 36 0 1 0 36 0A36 36 0 1 0 -36 0ZM-16 0A16 16 0 1 0 16 0A16 16 0 1 0 -16 0Z"/>' },
    mercek: { name: 'mercek', gen: 'merceğin', abl: 'mercekten', sym: 180, d: '<path d="M0 -40A48 48 0 0 1 0 40A48 48 0 0 1 0 -40Z"/>' },
    yelken: { name: 'yelken', gen: 'yelkenin', abl: 'yelkenden', sym: 360, chiral: true, d: '<path d="M-24 36V-40C6 -24 26 4 30 36Z"/>' },
  });
  Object.keys(Y).forEach((k) => { S.SHAPES[k] = Y[k]; });

  /* Küçük boyda birbirine karışan yeni çiftler: aynı soruda birlikte kullanılmaz (S.pickShapes). */
  [['sise', 'vazo'], ['kavanoz', 'fici'], ['halka', 'hedef'], ['dalga', 'zikzak'], ['carpi', 'uckol'], ['gezegen', 'ucandaire'], ['robot', 'astronot'], ['corap', 'bot'], ['tornavida', 'firca'], ['bilet', 'etiket'], ['yumurta', 'kapsul'], ['fistik', 'fasulye'], ['goz', 'gozluk'], ['yamuk', 'paralelkenar'], ['dikdortgen', 'paralelkenar'], ['ceyrek', 'dikucgen'], ['kapi', 'yumurta'], ['fasulye', 'virgul'], ['sekizgen', 'leke'], ['ahtapot', 'denizanasi']].forEach((c) => S.CLASH.push(c));

  /* Bölüm takımları. */
  S.SET = {
    hazine: ['mucevher', 'kristal', 'yuzuk', 'kilic', 'kabuk', 'madalya', 'kupa'],   // Eşitlik
    kaplar: ['kavanoz', 'sise', 'kova', 'fici', 'cuval', 'bavul', 'tencere', 'caydanlik', 'vazo', 'bidon'],   // Terazi
    dedektif: ['kilit', 'buyutec', 'ampul', 'pati', 'goz', 'gozluk', 'biyik', 'kalem', 'miknatis', 'kemik', 'kumsaati', 'kamera'],   // Şifre Çözme
    alfabe: ['halka', 'hedef', 'uckol', 'carpi', 'dalga', 'zikzak', 'kafes', 'kanca', 'sarmal', 'nota', 'anahtardeligi', 'unlem'],   // Şekil Şifresi
    uzay: ['gezegen', 'ucandaire', 'kuyrukluyildiz', 'uzayli', 'uydu', 'robot', 'teleskop', 'astronot', 'goktasi'],   // Şekil Sayma
    giysi: ['tisort', 'pantolon', 'corap', 'eldiven', 'bere', 'bot', 'elbise', 'kravat', 'aski', 'kolsaati'],   // Farkı Bul
    spor: ['lobut', 'dambil', 'kaykay', 'duduk', 'koni', 'pota', 'sopa'],   // Aynısını Bul
    alet: ['cekic', 'tornavida', 'testere', 'vida', 'fis', 'firca', 'somunanahtari', 'makas', 'matkap'],   // Sayı Makinesi: aletler
    tirmik: ['tirmik2', 'tirmik3', 'tirmik4', 'tirmik5'],   // Sayı Makinesi: diş sayısı bir bir artan zincir
    kap: ['aletcantasi', 'tabela', 'pil', 'mezura'],   // Sayı Makinesi: içine küçük şekil sığan atölye eşyaları (2026-12-12; eskiden yastık, etiket, bilet, konuşma balonu, klasör)
    aynaTam: ['papatya', 'tekerlek', 'pul'],   // Ayna Görüntüsü: aynada aynı kalanlar
    aynaDik: ['mum', 'capa', 'lale', 'dondurma', 'lamba', 'kardanadam', 'ucak', 'kelebek'],   // Ayna Görüntüsü: başı ve ayağı belli, sağı solu eş olanlar
    geoA: ['yamuk', 'sekizgen', 'kapi', 'okucu', 'ceyrek', 'pirilti'],   // Şekil Benzetmesi
    // Farklı Olan (Sinan 2026-12-12 23:59): yalnız eşkenar üçgen, kare, dikdörtgen, daire, beşgen, altıgen. Üçgen ve kare Şekil Örüntüsü'nde,
    // beşgen ve altıgen Şekil Tablosu'nda, daire Mini Sudoku'da da var (S.ORTAK: iki oyunda bulunabilen temel geometri)
    sade: ['triangle', 'square', 'dikdortgen', 'circle', 'pentagon', 'hexagon'],
    basamak: ['basamak3', 'basamak4', 'basamak5', 'basamak6'],   // Şekil Benzetmesi: basamak sayısı bir bir artan zincir
    duz: ['paralelkenar', 'dikucgen', 'tsekli', 'zsekli', 'kesikkare', 'hsekli', 'flama'],   // Şekil Benzetmesi: düz kenarlılar
    yuvarlak: ['fistik', 'yumurta', 'kapsul', 'fasulye', 'virgul', 'leke'],   // Şekil Benzetmesi: yuvarlaklar
    calgi: ['gitar', 'davul', 'trompet', 'saksafon', 'arp', 'marakas', 'ksilofon', 'keman', 'flut', 'akordeon', 'zil', 'tef'],   // Görsel Hafıza: çalgılar (2026-12-12'ye dek Farklı Olan'daydı)
    deniz: ['yengec', 'ahtapot', 'karides', 'denizati', 'balina', 'denizanasi', 'yunus', 'kopekbaligi', 'kaplumbagadeniz', 'fok', 'palyacobaligi'],   // Farklı Olan: deniz canlıları
    oyun: { red: 'at', blue: 'filtasi', yellow: 'piyon', green: 'kale', purple: 'vezir', orange: 'sah' },   // 2026-12-12'ye dek Mini Sudoku; oyunda yok
    daire: ['circle'],   // Mini Sudoku: yalnız daireler, her biri ayrı renkte (Sinan 2026-12-12)

    klasik: ['square', 'triangle', 'star', 'heart', 'plus', 'moon', 'drop', 'arrow', 'pac', 'semi'],   // Şekil Örüntüsü
    matris: ['pentagon', 'hexagon', 'diamond', 'kalkan', 'yildiz6', 'yonca', 'cati', 'kule', 'yelken'],   // Şekil Tablosu
    yon: ['flag', 'ell'],
    meyve: ['elma', 'muz', 'uzum', 'cilek', 'portakal', 'karpuz', 'kiraz', 'armut'],   // Meyveli İşlem
    yem: ['tavsanbas', 'farebas', 'kedibas', 'kurbagabas', 'ayibas', 'havuc', 'peynir', 'misir', 'bal', 'ekmek'],   // Ok Yolu: ilk beşi kahraman, sonrası yem
    tasit: ['araba', 'otobus', 'kamyon', 'tren', 'bisiklet', 'helikopter', 'gemi'],   // Döndürme
    ciftlik: ['inek', 'koyun', 'tavuk', 'keci', 'esek'],   // Ayna Görüntüsü: yüzü hangi yana bakıyor
    motif: ['oval', 'yildiz4', 'cicek5', 'simit', 'mercek'],   // Desen Tamamlama: duvar kâğıdı motifleri   // Döndürme: bayrak ve L şekli (yanında yöne bakan kil hayvanlar)
  };

  /* Her oyunun tek şekil grubu (Sinan 2026-12-12: "her oyun türüne bir şekil grubu, bir oyunda sadece bir şekil grubundan
     şekiller çıksın"). takim: S.SET adları, nesne: kil resimler (js/nesne.js). Bir şekil yalnız bir grupta olur; üreteçlerin
     çizdiği her şekil kendi oyununun grubundadır (tests/grup.test.js). Kareli şekil, harf, dilimli daire, çizgi demeti gibi
     çizimler şekil grubuna girmez. Kil resimler yalnız Gölge Bulma'da (gölge çizimi vektör ister); panda, baykuş ve birkaç kil resim hiçbir oyunda yok. */
  S.GRUP = {
    pattern: { ad: 'Klasik şekiller', takim: ['klasik'] },
    matrix: { ad: 'Köşeli şekiller', takim: ['matris'] },
    fillgap: { ad: 'Desen motifleri', takim: ['motif'] },
    analogy: { ad: 'Girintili geometri', takim: ['geoA', 'duz', 'yuvarlak', 'basamak'] },
    odd: { ad: 'Temel geometri', takim: ['sade'] },
    rotate: { ad: 'Taşıtlar', takim: ['tasit'] },
    // Ayna Görüntüsü: akrep ve yelkovanlı duvar saati, vektör çizim, şekil kütüphanesinde değil (js/gen-spatial.js clockPic)
    mirror: { ad: 'Duvar saati', takim: [] },
    code: { ad: 'Dedektif', takim: ['dedektif'] },
    machine: { ad: 'Atölye', takim: ['alet', 'tirmik', 'kap'] },
    same: { ad: 'Spor', takim: ['spor'] },
    diff: { ad: 'Giysiler', takim: ['giysi'] },
    count: { ad: 'Uzay', takim: ['uzay'] },
    sudoku: { ad: 'Renkli daireler', takim: ['daire'] },
    cipher: { ad: 'Gizli işaretler', takim: ['alfabe'] },
    equiv: { ad: 'Hazine', takim: ['hazine'] },
    balance: { ad: 'Kaplar', takim: ['kaplar'] },
    memory: { ad: 'Çalgılar', takim: ['calgi'] },
    path: { ad: 'Hayvanlar ve yemleri', takim: ['yem'] },
    fruit: { ad: 'Meyveler', takim: ['meyve'] },
    // Gölge Bulma: doğa ve hava kil resimleri (Sinan 2026-12-12); bitki ve gök iki aile. param: kaktüs siluetleri (S.Obj.PARAM)
    shadow: { ad: 'Doğa ve hava', nesne: ['mantar', 'agac', 'cam', 'cicek', 'yaprak', 'gunes', 'bulut', 'simsek', 'kar', 'yildiz', 'ay'], param: ['kaktus'] },
  };
  /* Farklı Olan'ın temel geometrisi başka bir oyunun grubunda da bulunabilir (Sinan 2026-12-12); öbür şekiller tek grupta. */
  S.ORTAK = ['triangle', 'square', 'circle', 'pentagon', 'hexagon'];
  /* Hiçbir oyunun grubunda olmayan resim şekiller (2026-12-12 tek grup düzeninde çıkanlar ve yedekler). */
  S.YEDEK = ['yastik', 'etiket', 'bilet', 'konusma', 'klasor'].concat(S.SET.deniz, Object.values(S.SET.oyun), S.SET.aynaTam, S.SET.aynaDik, S.SET.ciftlik);
  /* Resim şekilleri kil resim gibi kullanmak (Görsel Hafıza, Meyveli İşlem, Ok Yolu; 2026-12-12): her şekil kendi renginde
     (img.yerli, yoksa resmi olan ilk renk, yoksa takımdaki sırasına göre). S.Obj ile aynı çağrılar: at, atC, icon, opt, pick. */
  const yerli = (k) => { const im = S.SHAPES[k].img; return (im && (im.yerli || (im.renk && im.renk[0]))) || S.COLOR_IDS[Object.keys(S.SHAPES).indexOf(k) % 6]; };
  const fg = (k) => ({ shape: k, color: yerli(k) });
  S.Img = {
    renk: yerli,
    at: (k, x, y, s) => S.figAt(fg(k), x, y, s),
    atC: (k, cx, cy, s) => S.figAt(fg(k), cx - s / 2, cy - s / 2, s),
    icon: (k) => '<svg class="ob-in" viewBox="0 0 100 100" aria-label="' + S.SHAPES[k].name + '" role="img">' + S.fig(fg(k)) + '</svg>',
    opt: (k) => ({ html: S.figSvg(fg(k)), key: 's' + k }),
    pick: (rng, pool, n) => S.pickShapes(rng, pool, n),
  };

  /* Oyunun grubundaki şekil kimlikleri: { sekil: [SHAPES anahtarları], nesne: [kil kimlikleri] } */
  S.grupSekilleri = function (oyun) {
    const g = S.GRUP[oyun];
    if (!g) return { sekil: [], nesne: [] };
    const sekil = [];
    (g.takim || []).forEach((t) => { const v = S.SET[t]; (Array.isArray(v) ? v : Object.values(v)).forEach((k) => sekil.push(k)); });
    return { sekil: sekil, nesne: (g.nesne || []).concat(g.param || []) };
  };
})();
