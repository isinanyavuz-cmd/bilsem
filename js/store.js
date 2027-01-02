/* İlerleme kaydı: yıldızlar, günlük seri, kategori istatistikleri, sayı hafızası rekorları */
(function (root) {
  'use strict';
  const Bilsem = root.Bilsem = root.Bilsem || {};
  /* Deneme modu (şekil deneme paneli, js/deneme-modu.js): kayıt ayrı anahtarda, buluta gitmez; çocuğun kaydına dokunulmaz. */
  const DENEME = !!root.BILSEM_DENEME;
  const KEY = DENEME ? 'bilsem.deneme.v3' : 'bilsem.v3';
  const OLD_KEYS = DENEME ? [] : ['bilsem.v2', 'zekakasifi.v1'];     // kademeler değişmeden önceki kayıtlar
  const OWNER_KEY = DENEME ? 'bilsem.deneme.owner' : 'bilsem.owner';   // bu cihazdaki kaydın sahibi olan hesap (uid)
  /* Bölüm sırasının sürümü: 1 tek sıra (2026-12-06), 2 Sayı Hafızası bölümü eklendi (2026-12-09). Yeni bölüm eklenince
     SIRA artar ve bölüm YENI_BOLUM'e yazılır (parse içindeki geçiş açık bölümleri korur). */
  const SIRA = 2, YENI_BOLUM = ['span'];

  function lsGet(k) { try { return root.localStorage ? root.localStorage.getItem(k) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { if (root.localStorage) root.localStorage.setItem(k, v); } catch (e) { /* kayıt kapalı olabilir */ } }
  function lsDel(k) { try { if (root.localStorage) root.localStorage.removeItem(k); } catch (e) { /* önemli değil */ } }

  const spanBlank = () => ({ plays: 0, best: { 1: { both: 0, fwd: 0, bwd: 0 }, 2: { both: 0, fwd: 0, bwd: 0 }, 3: { both: 0, fwd: 0, bwd: 0 } } });
  /* settings.pin: eski veli şifresinin özeti. Veli paneli artık şifresiz; alan yalnızca eski kayıtlar ve
     cihazlar arası birleştirme bozulmasın diye durur, hiçbir yerde okunmaz. */
  /* İkinci aşama etkinliklerinin kaydı (js/ikinci.js): birinci aşamanın tür kayıtlarından (cats) ayrı tutulur; bölüm sırası,
     deneme, Günün Görevi, Usta ve seviye hesabı bunları görmez.
     cats[id] = { seen, ok, ms, recent (son 20 cevap, 1/0), yz (0-3 yıldız), at (son cevap anı) };
     hiz = { best (Hızlı Eşleme rekoru), n (oynanan oyun), son (son 10 puan) }. */
  const ikiBlank = () => ({ cats: {}, hiz: { best: 0, n: 0, son: [] } });
  const sayi0 = (v, ust) => Math.max(0, Math.min(ust == null ? Infinity : ust, Math.floor(Number(v) || 0)));
  function normIki(k) {
    const out = ikiBlank();
    if (!k || typeof k !== 'object') return out;
    const ids = (Bilsem.IKI || []).map((c) => c.id);
    Object.keys(k.cats && typeof k.cats === 'object' ? k.cats : {}).forEach((id) => {
      const c = k.cats[id];
      if (ids.indexOf(id) < 0 || !c || typeof c !== 'object') return;
      const seen = sayi0(c.seen);
      out.cats[id] = { seen: seen, ok: sayi0(c.ok, seen), ms: sayi0(c.ms), recent: (Array.isArray(c.recent) ? c.recent : []).slice(-20).map((v) => (v ? 1 : 0)), yz: sayi0(c.yz, 3), at: sayi0(c.at) };
    });
    const h = k.hiz && typeof k.hiz === 'object' ? k.hiz : {};
    out.hiz = { best: sayi0(h.best, 999), n: sayi0(h.n), son: (Array.isArray(h.son) ? h.son : []).slice(-10).map((v) => sayi0(v, 999)) };
    return out;
  }
  /* İki cihaz: her etkinlikte çok cevaplı kayıt alınır, yıldız ve rekor en büyüğüdür. */
  function ikiBirles(a, b) {
    const out = normIki(a), o = normIki(b);
    Object.keys(o.cats).forEach((id) => {
      const x = o.cats[id], y = out.cats[id];
      if (!y) { out.cats[id] = x; return; }
      const yz = Math.max(x.yz, y.yz);
      if (x.seen > y.seen || (x.seen === y.seen && x.at > y.at)) out.cats[id] = x;
      out.cats[id].yz = yz;
    });
    out.hiz = { best: Math.max(out.hiz.best, o.hiz.best), n: Math.max(out.hiz.n, o.hiz.n), son: o.hiz.n > out.hiz.n ? o.hiz.son : out.hiz.son };
    return out;
  }
  function blank() {
    return { v: 3, settings: { yonlendir: true, sinav: null, sound: true, qn: Bilsem.ROUND_N || 5, spanStart: 3, spanLevel: 1, spanTypeTimed: true, pin: null }, cats: {}, days: {}, exams: [], span: spanBlank(), profile: { avatar: null }, badges: {}, zorTam: 0, eskiAcik: [], sira: SIRA, tekrar: {}, donus: {}, tanit: {}, bilet: { n: 0, ids: [] }, olay: [], iki: ikiBlank(), ts: 0, sts: 0, shash: '', epoch: 0 };
  }

  /* Sayı hafızası kaydını bugünkü biçime getirir: rekorlar düzeye göre tutulur ve en çok MAX basamaktır.
     Düzeyler gelmeden önceki rekorlar (yazma süresi sınırsızdı) Kolay düzeye yazılır. */
  function normalizeSpan(sp, max) {
    const out = spanBlank(), cap = (v) => Math.max(0, Math.min(max, v || 0));
    if (!sp) return out;
    out.plays = sp.plays || 0;
    if (sp.best) {
      [1, 2, 3].forEach((l) => ['both', 'fwd', 'bwd'].forEach((m) => { out.best[l][m] = cap(sp.best[l] && sp.best[l][m]); }));
    } else ['both', 'fwd', 'bwd'].forEach((m) => { out.best[1][m] = cap(sp[m]); });
    return out;
  }

  /* Eski kayıtları dört kademeli biçime taşır (1 Kolay, 2 Orta, 3 Zor, 4 En Zor); ardından parse içinde dropTop
     4. kademeyi Zor'a katar (bugün üç kademe var).
     v1 (ilk sürüm: kolay, orta, zor): eski orta = 1. kademe, eski zor = 2. kademe; eski kolayın karşılığı yok.
     v2 (üç kademe): her kademe bir yukarı kayar; altına yeni 1. kademe eklenir.
     Hiç çözülmemiş konular 1. kademeden başlar. */
  const catBlank = () => ({ stars: [0, 0, 0], yz: 0, seen: 0, ok: 0, ms: 0, recent: [], skill: 1 });
  /* Bölümün toplam yıldıza katkısı: bölüm yıldızı (yz) + eski kademe yıldızlarından artan (toplam - en iyisi).
     Eski kayıtta yz en iyi kademe yıldızıyla başladığı için bu, geçişte eski toplamın aynısıdır. */
  function catTotal(c) {
    const st = Array.isArray(c.stars) ? c.stars : [];
    return (c.yz || 0) + st.reduce((a, b) => a + (b || 0), 0) - Math.max.apply(null, [0].concat(st.map((v) => v || 0)));
  }
  function migrate(d) {
    if (!d || (d.v !== 1 && d.v !== 2)) return d;
    Object.keys(d.cats || {}).forEach((k) => {
      const c = d.cats[k], st = c.stars || [0, 0, 0], sk = c.skill || 1;
      if (d.v === 1) { c.stars = [st[1] || 0, st[2] || 0, 0, 0]; c.skill = sk - 1; }
      else { c.stars = [0, st[0] || 0, st[1] || 0, st[2] || 0]; c.skill = sk + 1; }
      c.skill = c.seen ? Math.max(1, Math.min(4.9, Math.round(c.skill * 100) / 100)) : 1;
    });
    d.v = 3;
    return d;
  }

  /* En Zor (4. kademe) kaldırıldı: o kademedeki yıldızlar Zor'a katılır (büyüğü), beceri Zor'a indirilir.
     Her okumada çalışır (yerel ya da buluttan gelen eski kayıt); zaten üç kademeli kayıtta bir şey değiştirmez.
     Cevap geçmişinde 4. kademe iki anlam taşıyabilir: 2026-12-09'dan önceki (ya da zamanı yazılmamış) cevapta kaldırılan
     En Zor'dur ve Zor'a iner; sonrakinde Usta turu cevabıdır (Bilsem.USTA_LV) ve korunur. */
  const USTA_BAS = Date.UTC(2026, 11, 9);   // Usta cevaplarının 4. kademeyle yazılmaya başladığı gün
  function dropTop(c) {
    if (!c || typeof c !== 'object') return c;
    const TOP = Bilsem.TOP || 3, st = Array.isArray(c.stars) ? c.stars : [];
    c.stars = Array.from({ length: TOP }, (_, i) => (i < TOP - 1 ? st[i] || 0 : Math.max.apply(null, [0].concat(st.slice(i).map((v) => v || 0)))));
    if (typeof c.skill === 'number' && c.skill >= TOP + 1) c.skill = TOP + 0.9;
    if (typeof c.base === 'number' && c.base >= TOP + 1) c.base = TOP + 0.9;
    const UL = Bilsem.USTA_LV || TOP + 1;
    if (Array.isArray(c.hist)) c.hist.forEach((h) => { if (Array.isArray(h) && h[0] > TOP) h[0] = (h[4] || 0) >= USTA_BAS ? Math.min(UL, h[0]) : TOP; });
    return c;
  }

  function dayKey(d) {
    d = d || new Date();
    const p = (n) => (n < 10 ? '0' : '') + n;
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function addDays(key, n) {
    const p = key.split('-').map(Number);
    return dayKey(new Date(p[0], p[1] - 1, p[2] + n));
  }
  /* İki gün anahtarı arasındaki gün sayısı (b − a); yaz saati kaymasından etkilenmesin diye UTC ile. */
  function gunFark(a, b) {
    const u = (k) => { const p = k.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
    return Math.round((u(b) - u(a)) / 864e5);
  }
  /* Geçerli bir 'YYYY-AA-GG' tarihi mi (31 Şubat gibi taşan tarihler geçersiz) */
  const gunMu = (k) => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && addDays(k, 0) === k;


  /* Planlı tekrar (2026-12-06, oyun mekaniği önerisi 2): yanlış yapılan tür, yanlışın yapıldığı günden 1, 3 ve 7 gün sonra
     Günün Görevi'ne "tekrar" sorusu olarak döner (aynı soru değil, aynı türden yeni soru). Tekrar doğru çözülünce bir
     sonraki adıma geçer; üçüncü tekrar da doğruysa tür listeden çıkar (bitti). Tekrarda yanlış olursa sayaç baştan başlar.
     Kayıt: tekrar[tür] = { from: 'YYYY-MM-DD' (son yanlış günü), step: 0-3, at: zaman damgası }. step 3 = bitti; kayıt
     silinmez ki iki cihaz birleşirken eski kayıt geri gelmesin (merge en yeni `at`'ı alır). */
  const TEKRAR_GUN = [1, 3, 7];
  const BILET_HER = 3;          // keşif bileti: her 3 geçilen bölümde 1
  const DENEME_ILK_GUN = 0;     // deneme sınavı ilk çalışma gününden bu kadar gün sonra açılır (Sinan 2026-12-13: "sınav yaklaşıyor", bekleme yok; önce 14)
  const UZUN_GUN = 7;           // Günün Görevi'nde "Uzun zaman oldu" etiketi: tür en az bu kadar gündür görülmediyse
  const DENEME_ARA = 1;         // sonra bu kadar günde bir kısa deneme (Sinan 2026-12-13: "deneme sınavı her gün olsun"; önce 2, ondan önce 3)
  /* Sınav tarihi (settings.sinav, veli panelinden; Sinan 2026-12-09 onayı, B seçeneği): sınava PROVA_GUN günden fazla
     varken kısa deneme haftada bir (DENEME_UZAK), son PROVA_GUN günde PROVA_ARA günde bir; son SON_GUN günde (sınav günü
     dahil) deneme yok. Tarih girilmemişse ya da geçmişse DENEME_ARA.
     2026-12-10 (Sinan onayı): son 21 günde aralık 3 günden 6 güne çıktı; 3 günde bir, sınava kadar 6 deneme demekti.
     2026-12-12 (Sinan: "Denemeyi her iki günde bir yapsın"): bütün dönemlerde iki günde bir; yalnız son 3 gün deneme yok.
     2026-12-13 (Sinan: "deneme sınavı her gün olsun, sınav yaklaşıyor"): her gün, açılış beklemesi yok; son 3 gün yine yok.
     2026-12-17 (Sinan: "Her gün tam deneme olacak, sınava 11 gün var"): günlük deneme tam deneme (60 soru); son 3 gün
     arası kalktı, sınav gününe kadar her gün. Yalnız sınav günü (SON_GUN = 0) deneme yok. */
  const DENEME_UZAK = 1;   // 2026-12-13: her gün
  const PROVA_ARA = 1;
  const PROVA_GUN = 21;
  const PROVA_N = 60, PROVA_ZAYIF = 5;   // Sınav Provası: soru sayısı; ağırlık verilen zorlanılan tür sayısı (Store.provaPlan)
  const SON_GUN = 0;            // 2026-12-17: yalnız sınav günü deneme yok (önce son 3 gün)
  const GUN_DK = 30;            // zorunlu günlük çalışma süresi, dakika (Sinan 2026-12-12: yol erken biterse süre dolana kadar ek görev)
  /* Yalnız deneme (Sinan 2026-12-22: "Günün Görevi kısmını görünürden kaldır, denemeyi ön plana al; her gün yarım saat
     boyunca deneme yapacak"): günün tek işi deneme, zorunlu GUN_DK dakika yalnız denemede geçen süreyle dolar
     (days[gün].ds). Bugünün yolu (ısınma, durak 2/3, ek görev) silinmedi, gizlendi: StoreUtil.YALNIZ_DENEME = false
     eski programı geri getirir (eski programın testleri böyle çalışır). */
  const yalnizDeneme = () => Bilsem.StoreUtil.YALNIZ_DENEME !== false;
  /* İkinci aşama programı (Sinan 2027-01-02: "ikinci aşama günün işi olsun"): günün işi IKI_GUN_N ayrı ikinci aşama
     etkinliği (days[gün].ik). Deneme, Telafi Turu ve süre zorunluluğu yok; deneme isteğe bağlı açık kalır. Birinci aşamanın
     bölümleri ve Usta turları günün işi bitince açılır (yönlendirme ayarı kapalıysa hep açık).
     StoreUtil.IKI_PROGRAM = false yapılınca önceki program (yalnız deneme) aynen geri gelir. */
  const IKI_GUN_N = 3;
  const ikiProgram = () => Bilsem.StoreUtil.IKI_PROGRAM === true;
  /* Telafi Turu (Sinan 2026-12-22: "deneme çözüldükten sonra da yanlış yaptığı sorularla ilgili bölümden sorular gelecek, bir adı
     olsun"): biten denemede yanlış ya da boş kalan her soru için aynı türden, aynı kademeden YENİ bir soru. En çok TELAFI_MAX soru,
     tür başına en çok TELAFI_TUR; en çok yanlış yapılan tür önce. yanlis: [[tür, kademe], ...] deneme sırasıyla. Saf. */
  const TELAFI_MAX = 10, TELAFI_TUR = 2;
  function telafiSpecs(yanlis) {
    const say = {}, sira = [];
    (yanlis || []).forEach((y) => {
      if (!Array.isArray(y) || !Bilsem.catById(y[0])) return;
      if (!say[y[0]]) { say[y[0]] = []; sira.push(y[0]); }
      say[y[0]].push(Math.max(1, Math.min(Bilsem.TOP || 3, Math.round(Number(y[1])) || 1)));
    });
    sira.sort((a, b) => say[b].length - say[a].length);   // kararlı: eşitlerde deneme sırası
    const out = [];
    for (let k = 0; k < TELAFI_TUR; k++) sira.forEach((t) => { if (out.length < TELAFI_MAX && say[t][k] != null) out.push([t, say[t][k]]); });
    return out;
  }
  const KARISIK_TAC = 3, KARISIK_USTA = 4;   // Karışık Usta: açılması için en az 3 taçlı tür; turda 4 Usta + 1 Zor soru
  function normTekrar(t) {
    const out = {};
    if (!t || typeof t !== 'object' || Array.isArray(t)) return out;
    Object.keys(t).forEach((k) => {
      const e = t[k];
      if (!Bilsem.catById(k) || !e || typeof e.from !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.from)) return;
      out[k] = { from: e.from, step: Math.max(0, Math.min(TEKRAR_GUN.length, Math.floor(Number(e.step) || 0))), at: Number(e.at) || 0 };
    });
    return out;
  }
  /* Doğruya dönüş (Codex M-02, 2026-12-10): türde son yardımsız doğrunun üstünden DONUS_ILK (7) gün geçince Günün Görevi'nde
     bir yer o türe ayrılır, aynı türden yeni soru gelir ("Hatırlayalım"). Bu dönüş yardımsız doğru çözülürse türün aralığı
     DONUS_SONRA (14) güne çıkar; yanlışsa yanlış tekrarı (1, 3, 7) başlar ve aralık 7'ye iner. Türde başka bir yerde verilen
     yanlış da aralığı 7'ye indirir. Son yardımsız doğrunun günü cevap geçmişinden (damgalı cevaplar) okunur; ayrı saklanmaz.
     Günde en çok bir dönüş sorusu (Günün Görevi bugün yeniden oynansa da). Yanlış tekrarı bekleyen tür dönüşe girmez.
     Kayıt: donus[tür] = { ara: 7 | 14, gun: son dönüş sorusunun günü ('' hiç), at: zaman damgası } (birleştirmede en yeni at). */
  const DONUS_ILK = 7, DONUS_SONRA = 14;
  function normDonus(t) {
    const out = {};
    if (!t || typeof t !== 'object' || Array.isArray(t)) return out;
    Object.keys(t).forEach((k) => {
      const e = t[k];
      if (!Bilsem.catById(k) || !e || typeof e !== 'object') return;
      out[k] = { ara: Number(e.ara) === DONUS_SONRA ? DONUS_SONRA : DONUS_ILK, gun: gunMu(e.gun) ? e.gun : '', at: Number(e.at) || 0 };
    });
    return out;
  }
  /* Olay listesi (2026-12-10): tür geçmişi (hist) türde son 40 cevabı tutar ama cevabın hangi turda verildiğini, denemede boş mu
     bırakıldığını ve sorunun biçimini bilmez. data.olay bütün türlerin son cevaplarını kısa dizilerle tutar; en çok OLAY_MAX (200)
     cevap ve en yeni olaydan geriye OLAY_GUN (28) gün, hangisi önce dolarsa (eskiler düşer). Serbest metin, soru metni, tohum,
     cihaz ya da kişi bilgisi yazılmaz. Alan sırası:
       [0 an (ms), 1 tür kimliği, 2 kademe (1-4; 4 Usta), 3 bağlam, 4 sonuç, 5 süre (sn, tam sayı, en çok 120), 6 ipucu (0/1),
        7 biçim (üretecin meta.mode ya da meta.kind değeri, yoksa ''; en çok 12 karakter), 8 seçilen şık (0-3; rakam şeridi,
        kareye dokun ya da boş: -1)]
     Bağlam tek harf: b bölüm turu (keşif dahil), g Günün Görevi, u Usta turu, k Karışık Usta, d deneme, t Telafi Turu. Sonuç: 1 doğru, 0 yanlış,
     2 boş (yalnız denemede; türün geçmişine yine yanlış yazılır, bilinçli karar). Aynı olay (aynı an + tür) bir kez sayılır;
     bir cihazda olayların anı artan tutulur (aynı milisaniyede yazılan deneme cevapları +1 ms kaydırılır), böylece iki cihaz
     birleşirken aynı an + tür yalnız aynı cevaptır. Sınır en yeni olaya göre uygulanır (saat değil): saf ve tekrarlanabilir. */
  const OLAY_MAX = 200, OLAY_GUN = 28, BAGLAM = 'bgukdt', OLAY_ILK = Date.UTC(2026, 0, 1);
  function olayTemiz(e) {
    if (!Array.isArray(e) || e.length < 9) return null;
    const an = Number(e[0]), lv = Number(e[2]), so = Number(e[4]), sn = Number(e[5]), ik = Number(e[6]), sk = Number(e[8]);
    if (!Number.isInteger(an) || an < OLAY_ILK || an > Date.now() + 2 * 864e5) return null;   // gelecekteki an: bozuk saat
    if (typeof e[1] !== 'string' || !Bilsem.catById(e[1]) || !Number.isInteger(lv) || lv < 1 || lv > 4) return null;
    if (typeof e[3] !== 'string' || e[3].length !== 1 || BAGLAM.indexOf(e[3]) < 0 || [0, 1, 2].indexOf(so) < 0) return null;
    if (!Number.isInteger(sn) || sn < 0 || sn > 120 || (ik !== 0 && ik !== 1) || !Number.isInteger(sk) || sk < -1 || sk > 3) return null;
    const bc = typeof e[7] === 'string' && /^[A-Za-z0-9_]{0,12}$/.test(e[7]) ? e[7] : '';
    return [an, e[1], lv, e[3], so, sn, ik, bc, sk];
  }
  /* Temizler, aynı olayı (an + tür) bir kez alır, ana göre sıralar, 28 gün ve 200 sınırını uygular. */
  function olayDuzen(list) {
    const have = {}, out = [];
    (Array.isArray(list) ? list : []).forEach((e) => {
      const o = olayTemiz(e);
      if (!o || have[o[0] + ':' + o[1]]) return;
      have[o[0] + ':' + o[1]] = 1;
      out.push(o);
    });
    out.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
    if (!out.length) return out;
    const esik = out[out.length - 1][0] - OLAY_GUN * 864e5;
    return out.filter((o) => o[0] >= esik).slice(-OLAY_MAX);
  }
  const tekrarDue = (e) => (e.step >= TEKRAR_GUN.length ? null : addDays(e.from, TEKRAR_GUN[e.step]));
  /* İlk kez görülen türde çözümlü örnek gösterildi mi (önerisi 1): tanit[tür] = 1 */
  function normTanit(t) {
    const out = {};
    if (t && typeof t === 'object' && !Array.isArray(t)) Object.keys(t).forEach((k) => { if (Bilsem.catById(k) && t[k]) out[k] = 1; });
    return out;
  }

  /* Yeterlilik dilimleri (Sinan, 2026-12-05): hepsi doğru 3 yıldız, %70+ 2 yıldız, %60+ (Bilsem.PASS) 1 yıldız.
     5 soruda: 5 doğru 3, 4 doğru 2, 3 doğru 1 yıldız (ve sıradaki bölüm açılır), 2 ve altı yıldız yok. */
  function starsFor(correct, total) {
    if (!total) return 0;
    const r = correct / total;
    return correct >= total ? 3 : r >= 0.7 ? 2 : r >= (Bilsem.PASS || 0.6) - 1e-9 ? 1 : 0;
  }

  /* Eski beceri güncellemesi (geçmiş tutulmadan önceki kayıtlar bununla oluştu). Artık beceri Bilsem.Seviye ile
     cevap geçmişinden hesaplanıyor; bu fonksiyon yalnızca eski davranışı belgelemek için duruyor. */
  function nextSkill(skill, level, ok) {
    const cur = Math.floor(skill);
    const d = ok ? (level >= cur ? 0.15 : 0.05) : (level <= cur ? -0.2 : -0.05);
    return Math.max(1, Math.min(4.9, Math.round((skill + d) * 100) / 100));
  }

  /* Bugün (ya da bugün henüz oynanmadıysa dün) biten kesintisiz gün sayısı */
  function streak(days, today) {
    let k = today;
    if (!(days[k] && days[k].n > 0)) k = addDays(k, -1);
    let n = 0;
    while (days[k] && days[k].n > 0) { n++; k = addDays(k, -1); }
    return n;
  }

  /* Haftalık hedef (2026-12-06, oyun mekaniği önerisi 5): gün serisi yerine "bu hafta kaç gün çalıştın". Hafta pazartesi başlar.
     Bir gün boş geçerse kayıp yoktur; hedef HAFTA_HEDEF gün (raporun önerisi haftada 4-5 gün). */
  const HAFTA_HEDEF = 4;
  function weekStart(key) {
    const p = key.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]);
    return addDays(key, -((d.getDay() + 6) % 7));
  }
  const worked = (days, k) => !!(days[k] && days[k].n > 0);
  /* Bu haftanın (today'i içeren haftanın) çalışılan gün sayısı */
  function weekCount(days, today) {
    const w = weekStart(today);
    let n = 0;
    for (let i = 0; i < 7; i++) if (worked(days, addDays(w, i))) n++;
    return n;
  }
  /* Haftalık hedefin tutturulduğu hafta sayısı (bütün kayıt) */
  function weeksMet(days, target) {
    const per = {};
    Object.keys(days || {}).forEach((k) => { if (/^\d{4}-\d{2}-\d{2}$/.test(k) && worked(days, k)) { const w = weekStart(k); per[w] = (per[w] || 0) + 1; } });
    return Object.keys(per).filter((w) => per[w] >= (target || HAFTA_HEDEF)).length;
  }

  function textHash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return h.toString(16) + ':' + s.length;
  }

  /* Usta turunun son başlangıcı (cats[id].ub) 2026-12-24'te geldi. Ondan önce, Usta sırası programında (22 Aralık'tan beri)
     başlanıp geçilmeden kalan son tur olay listesinden bir kez çıkarılır. Yalnız ub yazılmamış türe bakar, hiçbir şey silmez. */
  const USTA_SIRA_BAS = Date.UTC(2026, 11, 21, 21);   // 22 Aralık 2026 00:00 (Türkiye)
  const TUR_ARA = 10 * 60000;                         // aynı turun iki cevabı arasındaki en uzun boşluk
  function ustaYarim(d) {
    Object.keys(d.cats).forEach((id) => {
      const c = d.cats[id];
      if (!c.usta || c.ub) return;
      const L = d.olay.filter((e) => e[1] === id && e[3] === 'u' && e[0] >= USTA_SIRA_BAS);
      if (!L.length) return;
      let i = L.length - 1;
      while (i > 0 && L[i][0] - L[i - 1][0] < TUR_ARA) i--;
      const tur = L.slice(i), ok = tur.filter((e) => e[4] === 1).length;
      if (ok < Bilsem.ustaNeed(Math.max(tur.length, Bilsem.ROUND_N || 5))) c.ub = tur[0][0];
    });
  }
  /* Ham metni bugünkü biçimde bir kayda çevirir; geçersizse null. */
  function parse(raw) {
    try {
      const d = migrate(typeof raw === 'string' ? JSON.parse(raw) : raw), b = blank();
      if (d && d.v === 3) {
        const Sp = Bilsem.Span;
        const out = Object.assign(b, d, { settings: Object.assign(b.settings, d.settings), span: normalizeSpan(d.span, Sp.MAX) });
        const set = out.settings;
        set.spanStart = Math.max(Sp.MIN, Math.min(Sp.MAX, set.spanStart));
        set.spanLevel = Sp.levelOf(set.spanLevel).id;
        set.spanTypeTimed = set.spanTypeTimed !== false;
        set.yonlendir = set.yonlendir !== false;
        delete set.denemeSinir;   // deneme sınırı kalktı (Sinan 2026-12-20): eski kayıttaki "Kapalı" günün denemesini yoldan düşürmesin
        set.sinav = gunMu(set.sinav) ? set.sinav : null;
        /* Kaldırılmış (ya da bilinmeyen) kategorilerin kayıtları toplamlara karışmasın diye atılır. */
        /* Soru sayısı ayarı: eski 'len' (10/15 varsayılanı) bırakılır, herkes yeni varsayılan 5 ile başlar. */
        delete set.len;
        if ((Bilsem.ROUND_CHOICES || [5, 7, 10]).indexOf(set.qn) < 0) set.qn = Bilsem.ROUND_N || 5;
        const cats = {};
        Object.keys(out.cats || {}).forEach((k) => { if (Bilsem.catById(k)) cats[k] = dropTop(out.cats[k]); });
        out.cats = cats;
        /* Bölümün tek yıldızı (yz, 0-3): kademe başına yıldız tutulan eski kayıtlarda en iyi kademedeki yıldızdır.
           Eski kademe yıldızları (stars) artık yazılmaz ama kayıtta durur; toplam yıldız onlarla hesaplanır (catTotal),
           böylece kimsenin toplamı, unvanı ya da açık bölümü eksilmez. Her okumada çalışır, yz yalnızca artar. */
        Object.keys(cats).forEach((k) => { cats[k].yz = Math.max(0, Math.min(3, Math.max(Number(cats[k].yz) || 0, Math.max.apply(null, [0].concat(cats[k].stars))))); });
        out.zorTam = Number(out.zorTam) || 0;
        /* Tek sıraya geçiş (2026-12-06): eski kuralda (her alanın ilki açık, alan içinde sıradaki) açık olan ama
           henüz geçilmemiş bölümler bir kez `eskiAcik` listesine yazılır ve açık kalır; kimsenin açık bölümü kapanmaz.
           Hiç ilerlemesi olmayan kayıt doğrudan tek sırayla başlar. */
        const acik = Array.isArray(out.eskiAcik) ? out.eskiAcik.filter((k, i, a) => Bilsem.catById(k) && a.indexOf(k) === i) : [];
        if (!(Number(d.sira) >= 1)) {
          const passed = (k) => !!(cats[k] && cats[k].yz > 0);
          const ilerleme = Object.keys(cats).some((k) => cats[k].yz > 0 || cats[k].seen > 0);
          if (ilerleme) {
            Object.keys(Bilsem.ORDER || {}).forEach((a) => Bilsem.ORDER[a].forEach((k, i, list) => {
              if (!passed(k) && (i === 0 || passed(list[i - 1])) && acik.indexOf(k) < 0) acik.push(k);
            }));
          }
        }
        /* Sıraya yeni bölüm girince (sira 2, 2026-12-09: Sayı Hafızası, Şifre Çözme ile Sayı Makinesi arasına) yeni bölümden
           hemen sonraki bölümün önceki bölümü değişir. O bölüm eski sırada açıktıysa (önceki geçilmişti) eskiAcik'e yazılır;
           böylece kimsenin açık bölümü kapanmaz. Yeni bölüm de önceki bölüm geçilmişse kendiliğinden açıktır. */
        if ((Number(d.sira) || 0) < SIRA && Object.keys(cats).some((k) => cats[k].yz > 0)) {
          const passed = (k) => !!(cats[k] && cats[k].yz > 0);
          const eski = Bilsem.SEQ.filter((k) => YENI_BOLUM.indexOf(k) < 0);
          eski.forEach((k, i) => { if (i > 0 && !passed(k) && passed(eski[i - 1]) && acik.indexOf(k) < 0) acik.push(k); });
        }
        out.eskiAcik = acik;
        out.sira = SIRA;
        out.ts = Number(out.ts) || 0;
        out.sts = Number(out.sts) || 0;
        out.shash = typeof out.shash === 'string' ? out.shash : '';
        out.epoch = Number(out.epoch) || 0;
        out.badges = out.badges && typeof out.badges === 'object' && !Array.isArray(out.badges) ? out.badges : {};
        out.tekrar = normTekrar(out.tekrar);
        out.donus = normDonus(out.donus);
        out.tanit = normTanit(out.tanit);
        out.olay = olayDuzen(out.olay);   // eski kayıtta yok: boş liste; bozuk girdiler atılır
        out.iki = normIki(out.iki);       // ikinci aşama etkinlikleri (eski kayıtta yok: boş)
        ustaYarim(out);
        const bl = out.bilet && typeof out.bilet === 'object' ? out.bilet : {};
        out.bilet = { n: Math.max(0, Math.floor(Number(bl.n) || 0)), ids: (Array.isArray(bl.ids) ? bl.ids : []).filter((k, i, a) => Bilsem.catById(k) && a.indexOf(k) === i) };
        return out;
      }
    } catch (e) { /* bozuk kayıt */ }
    return null;
  }

  /* İki cihazın kaydını birleştirir (saf; iki kayıt da parse edilmiş olmalı).
     İlerleme yalnızca artar: her konuda daha çok soru çözülmüş kayıt alınır, yıldızlar ve rekorlar en
     büyüğüdür, günler gün gün birleşir, deneme sonuçları birleşip yinelenenler atılır. Ayarlar ve profil
     en son değiştiren cihazdan gelir (sts). İlerleme bir cihazda sıfırlandıysa (epoch) sıfırlamadan önceki kayıt
     birleştirilmez; sıfırlanan taraf kazanır.
     İki cihaz aynı konuda ayrı ayrı çalıştıysa: çok soru çözülen kayıt temel alınır, öbür cihazda olup temelde
     olmayan cevaplar (cevap anı damgasıyla tanınır, addMissing) sayaçlara ve geçmişe eklenir; aynı cevap iki kez
     sayılmaz. Damgasız eski cevaplar ortak sayılır (eklenmez). Gün sayaçlarında (days) büyük olan alınır. */
  /* Kademe anahtara girmez: eski sürüm bir Usta cevabını (4) okurken Zor'a (3) indirse de aynı cevap sayılır. */
  const histKey = (h) => h[4] + ':' + h[1] + ':' + h[2];
  function addMissing(base, other) {
    if (!Array.isArray(other.hist) || !other.hist.length) return;
    const KEEP = Bilsem.Seviye.KEEP, bh = Array.isArray(base.hist) ? base.hist : [];
    /* Temelin geçmişi doluysa en eskisinden önceki cevaplar ondan düşmüş olabilir: onlar ortak sayılır. */
    const esik = bh.length >= KEEP ? (Number(bh[0][4]) || 0) : 0;
    const have = {};
    bh.forEach((h) => { if (h[4]) have[histKey(h)] = 1; });
    const extra = other.hist.filter((h) => Array.isArray(h) && h[4] && h[4] > esik && !have[histKey(h)]);
    if (!extra.length) return;
    if (!Array.isArray(base.hist)) base.base = base.seen ? base.skill : null;
    extra.forEach((h) => { base.seen = (base.seen || 0) + 1; if (h[1]) base.ok = (base.ok || 0) + 1; base.ms = (base.ms || 0) + Math.round((h[2] || 0) * 1000); });
    const all = bh.map((h, i) => ({ h: h, t: Number(h[4]) || 0, i: i })).concat(extra.map((h, i) => ({ h: h.slice(), t: h[4], i: bh.length + i })));
    all.sort((x, y) => x.t - y.t || x.i - y.i);
    base.hist = all.map((x) => x.h).slice(-KEEP);
    const son = base.hist.map((h) => (h[1] ? 1 : 0));
    const once = (base.recent || []).slice(0, Math.max(0, (base.recent || []).length - bh.length));   // geçmişten eski cevaplar
    base.recent = once.concat(son).slice(-20);
    base.skill = Bilsem.Seviye.estimate(base.hist, base.base).theta;
  }
  function merge(a, b) {
    if (a.epoch !== b.epoch) return JSON.parse(JSON.stringify(a.epoch > b.epoch ? a : b));
    const newer = (b.ts || 0) > (a.ts || 0) ? b : a;
    const out = JSON.parse(JSON.stringify(newer));
    const older = newer === a ? b : a;
    // ayarlar ve profil (veli şifresi dâhil) yalnızca kendileri en son değişen cihazdan gelir (sts);
    // öbür cihazda sonradan soru çözülmesi eski ayarları geri getirmez
    const setSrc = (older.sts || 0) > (out.sts || 0) ? older : null;
    if (setSrc) {
      out.settings = JSON.parse(JSON.stringify(setSrc.settings));
      out.profile = JSON.parse(JSON.stringify(setSrc.profile));
      out.sts = setSrc.sts; out.shash = setSrc.shash;
    }
    // konular
    Object.keys(older.cats).forEach((k) => {
      const o = older.cats[k], n = out.cats[k];
      if (!n) { out.cats[k] = JSON.parse(JSON.stringify(o)); return; }
      const oWins = (o.seen || 0) > (n.seen || 0);
      const base = oWins ? JSON.parse(JSON.stringify(o)) : n;
      addMissing(base, oWins ? n : o);
      base.stars = [0, 1, 2].map((i) => Math.max((o.stars || [])[i] || 0, (n.stars || [])[i] || 0));
      base.yz = Math.max(o.yz || 0, n.yz || 0);
      if (o.usta || n.usta) base.usta = 1;
      const ub = Math.max(o.ub || 0, n.ub || 0), uc = Math.max(o.uc || 0, n.uc || 0);
      if (ub) base.ub = ub;   // Usta turu en son ne zaman başladı / geçildi (ustaCozulen): iki cihazdan yenisi
      if (uc) base.uc = uc;
      out.cats[k] = base;
    });
    // tek sıraya geçişte açık bırakılan bölümler iki cihazda da açık kalır
    out.eskiAcik = (out.eskiAcik || []).concat((older.eskiAcik || []).filter((k) => (out.eskiAcik || []).indexOf(k) < 0));
    // günler
    Object.keys(older.days).forEach((k) => {
      const o = older.days[k], n = out.days[k];
      if (!n) { out.days[k] = Object.assign({}, o); return; }
      const base = (o.n || 0) > (n.n || 0) ? Object.assign({}, o) : n;
      base.daily = !!(o.daily || n.daily);
      const st = Math.max(o.stars || 0, n.stars || 0);
      if (st || 'stars' in o || 'stars' in n) base.stars = st;
      const sure = Math.max(o.sure || 0, n.sure || 0);
      if (sure) base.sure = sure;
      const ds = Math.max(o.ds || 0, n.ds || 0);
      if (ds || 'ds' in o || 'ds' in n) base.ds = ds;   // günün deneme süresi: iki cihazdan büyük olan
      const dn = Math.max(o.dn || 0, n.dn || 0), tfn = Math.max(o.tfn || 0, n.tfn || 0);
      if (dn) base.dn = dn;     // o gün bitirilen deneme sayısı
      if (tfn) base.tfn = tfn;  // o gün bitirilen Telafi Turu sayısı (bekleyen liste tf: çok cevaplı cihazınki, base ile gelir)
      const boy = (a) => (Array.isArray(a) ? a.length : 0), fark = boy(o.us) - boy(n.us);   // base n'nin kendisi olabilir: yazılmadan önce seçilir
      const us = fark > 0 ? o.us : n.us;
      if (Array.isArray(us) && us.length) base.us = us.slice();   // Usta sırasında o gün oynanan türler: uzun olan
      const tur = Math.max(o.tur || 0, n.tur || 0);
      if (tur) base.tur = tur;
      if (o.y2 || n.y2) base.y2 = n.y2 || o.y2;   // bugünün yolu: biten durak iki cihazda da bitmiş sayılır
      if (o.y3 || n.y3) base.y3 = n.y3 || o.y3;
      const ik = (Array.isArray(o.ik) ? o.ik : []).concat(Array.isArray(n.ik) ? n.ik : []).filter((v, i, a) => typeof v === 'string' && a.indexOf(v) === i);
      if (ik.length) base.ik = ik;   // günün ikinci aşama etkinlikleri: iki cihazın birleşimi
      if (o.ku || n.ku) base.ku = 1;   // Karışık Usta o gün oynandı: hafta işareti iki cihazda da korunur
      const ek = Math.max(o.ek || 0, n.ek || 0);
      if (ek) { const son = (n.ek || 0) >= (o.ek || 0) ? n.ekSon : o.ekSon; base.ek = ek; base.ekSon = son; }   // base n'nin kendisi olabilir: sonu önce seç   // süre dolana kadar biten ek görevler
      out.days[k] = base;
    });
    // denemeler
    const seen = {}, exams = [];
    older.exams.concat(out.exams).forEach((e) => { const k = JSON.stringify(e); if (!seen[k]) { seen[k] = 1; exams.push(e); } });
    exams.sort((x, y) => (x.at || 0) - (y.at || 0) || String(x.date).localeCompare(String(y.date)));
    out.exams = exams.slice(-30);
    // sayı hafızası
    out.span.plays = Math.max(older.span.plays || 0, out.span.plays || 0);
    Object.keys(out.span.best).forEach((l) => Object.keys(out.span.best[l]).forEach((m) => {
      out.span.best[l][m] = Math.max(out.span.best[l][m] || 0, (older.span.best[l] || {})[m] || 0);
    }));
    // rozetler: iki cihazda kazanılanların birleşimi, kazanma günü erken olan
    out.badges = Object.assign({}, out.badges || {});
    Object.keys(older.badges || {}).forEach((k) => {
      const o = older.badges[k], n = out.badges[k];
      out.badges[k] = n && String(n) < String(o) ? n : o;
    });
    out.zorTam = Math.max(out.zorTam || 0, older.zorTam || 0);
    // planlı tekrar: her türde en son değişen kayıt; çözümlü örnek: iki cihazda gösterilenlerin birleşimi
    out.tekrar = Object.assign({}, out.tekrar || {});
    Object.keys(older.tekrar || {}).forEach((k) => {
      const o = older.tekrar[k], n = out.tekrar[k];
      if (!n || (o.at || 0) > (n.at || 0)) out.tekrar[k] = Object.assign({}, o);
    });
    out.donus = Object.assign({}, out.donus || {});
    Object.keys(older.donus || {}).forEach((k) => {
      const o = older.donus[k], n = out.donus[k];
      if (!n || (o.at || 0) > (n.at || 0)) out.donus[k] = Object.assign({}, o);
    });
    out.tanit = Object.assign({}, older.tanit || {}, out.tanit || {});
    // keşif bileti: kullanılan bilet sayısı büyük olan, keşfedilen bölümlerin birleşimi
    const ob = older.bilet || { n: 0, ids: [] }, nb = out.bilet || { n: 0, ids: [] };
    out.bilet = { n: Math.max(ob.n || 0, nb.n || 0), ids: (nb.ids || []).concat((ob.ids || []).filter((k) => (nb.ids || []).indexOf(k) < 0)) };
    // olaylar: iki cihazınkinin birleşimi, aynı olay (an + tür) bir kez; ardından 200 / 28 gün sınırı
    out.olay = olayDuzen((older.olay || []).concat(out.olay || []));
    out.iki = ikiBirles(out.iki, older.iki);
    out.ts = Math.max(a.ts || 0, b.ts || 0);
    return out;
  }

  const Store = {
    data: blank(),
    /* Ham metindeki kaydı (bugünkü ya da eski biçim) okur. Geçerliyse true döner ve veriyi yükler. */
    hydrate(raw) {
      const d = parse(raw);
      if (d) this.data = d;
      return !!d;
    },
    /* Bu cihazdaki yerel kaydı okur (bugünkü ya da eski anahtar). */
    localRaw() {
      return [KEY].concat(OLD_KEYS).map(lsGet).find(Boolean) || null;
    },
    load() {
      const raw = this.localRaw();
      if (raw) this.hydrate(raw);
      return this.data;
    },
    /* Kaydı bu cihazda saklar ve (giriş yapılmışsa) hesabın bulut kaydına gönderir. */
    save() {
      this.data.ts = Date.now();
      const h = textHash(JSON.stringify([this.data.settings, this.data.profile]));
      if (h !== this.data.shash) { this.data.shash = h; this.data.sts = this.data.ts; }   // ayarlar değişti
      lsSet(KEY, JSON.stringify(this.data));
      if (root.BilsemSync && !DENEME) root.BilsemSync.push(this.data);
    },
    /* Hesap açıldığında ya da giriş yapıldığında çağrılır. cloudRaw bulut kaydının metnidir; yoksa null.
       (Bulut okunamadıysa bu fonksiyon çağrılmaz; aksi hâlde boş bir kayıt buluttaki ilerlemenin üzerine yazılırdı.)
       - Bulutta kayıt varsa onu kullanır (yalnızca bu cihaza yazılır, buluta geri gönderilmez).
       - Bulutta yoksa ve bu cihaz henüz bir hesaba bağlanmamışsa, bu cihazdaki ilerlemeyi ilk hesaba aktarır.
       - Aksi hâlde yeni, boş bir kayıtla başlar. */
    attach(uid, cloudRaw, offline) {
      const owner = lsGet(OWNER_KEY), localRaw = this.localRaw();
      const mine = owner === uid ? parse(localRaw) : null;     // bu cihazda aynı hesabın kaydı
      const cloud = cloudRaw ? parse(cloudRaw) : null;
      let source;
      if (offline) {
        // Bulut okunamadı (internet yok): bu hesabın bu cihazdaki kaydıyla devam edilir; bağlantı gelince birleştirilir.
        if (!mine) return 'none';
        this.data = mine;
        return 'local';
      }
      if (cloud && mine) {
        this.data = merge(cloud, mine);
        source = JSON.stringify(this.data) === JSON.stringify(cloud) ? 'cloud' : 'merged';
      } else if (cloud) { this.data = cloud; source = 'cloud'; }
      else if (mine) { this.data = mine; source = 'local'; }
      else if (!owner && localRaw && this.hydrate(localRaw)) source = 'adopted';
      else { this.data = blank(); source = 'blank'; }
      lsSet(OWNER_KEY, uid);
      lsSet(KEY, JSON.stringify(this.data));
      if (source !== 'cloud' && root.BilsemSync && !DENEME) root.BilsemSync.push(this.data);
      return source;
    },
    /* Bulut kaydını bu cihazdakiyle birleştirir (eşitleme sırasında). Birleşen kaydı döndürür. */
    mergeCloud(cloudRaw) {
      const cloud = cloudRaw ? parse(cloudRaw) : null;
      if (cloud) {
        this.data = merge(this.data, cloud);
        lsSet(KEY, JSON.stringify(this.data));
      }
      return this.data;
    },
    /* Çıkışta bu cihazdaki ilerlemeyi siler; ortak kullanılan bir cihazda bir sonraki çocuk onu görmesin. */
    detach() {
      this.data = blank();
      [KEY].concat(OLD_KEYS, [OWNER_KEY]).forEach(lsDel);
    },
    reset() {
      const s = this.data.settings;
      this.data = blank();
      this.data.settings = s;
      this.data.epoch = Date.now();   // öbür cihazlardaki eski ilerleme birleştirilirken geri gelmesin
      OLD_KEYS.forEach(lsDel);
      this.save();
    },
    cat(id) {
      const c = this.data.cats;
      if (!c[id]) c[id] = catBlank();
      return c[id];
    },
    /* Gün kaydı (days[gün]) alanları: n cevap, ok doğru, daily Günün Görevi bitti, stars Günün Görevi'nin en iyi yıldızı,
       sure çalışma süresi (sn), tur bölüm/Usta turu sayısı, y2/y3 bugünün yolunda biten durak 2/3 (yolTur),
       ku Karışık Usta oynandı (1; haftada bir öneri, karisikHafta), ek/ekSon zorunlu süre dolana kadar biten ek görev sayısı
       ve sonuncusu ('tür:kimlik', yolTur), ds denemede geçen etkin süre (sn; addTime, denemeSure), dn bitirilen deneme sayısı (addExam),
       tf bekleyen Telafi Turu soruları ([[tür, kademe]]; telafiYaz), tfn biten Telafi Turu sayısı, us Usta sırasında o gün oynanan türler
       (ustaSiraBitti); eski kayıttaki ug (Sürüm 3.7) artık okunmaz. Birleştirme merge'de alan alan. */
    day(key) {
      const d = this.data.days;
      key = key || dayKey();
      if (!d[key]) d[key] = { n: 0, ok: 0, daily: false };
      return d[key];
    },
    /* Her cevap konunun geçmişine yazılır (kademe, doğru mu, saniye); beceri puanı (skill) bu geçmişten
       Bilsem.Seviye ile yeniden hesaplanır. Geçmiş tutulmadan önce çözülmüş konularda eski beceri puanı ön kabul olur.
       ek verilirse (uygulama hep verir) cevap olay listesine de yazılır (olayEkle): { baglam, bos, bicim, sik }. */
    recordAnswer(id, level, ok, ms, hint, ek) {
      const c = this.cat(id);
      if (!Array.isArray(c.hist)) { c.hist = []; c.base = c.seen ? c.skill : null; }
      c.seen++;
      if (ok) c.ok++;
      c.ms += Math.max(0, Math.min(ms || 0, 120000));
      c.recent.push(ok ? 1 : 0);
      if (c.recent.length > 20) c.recent.shift();
      const h = [level, ok ? 1 : 0, Math.round(Math.max(0, Math.min(ms || 0, 120000)) / 100) / 10];
      h.push(hint ? 1 : 0);   // ipucuyla verilen cevap: seviye modeli doğruyu yarım sayar (js/seviye.js)
      const an = Date.now();
      h.push(an);             // cevap anı: iki cihaz birleşirken aynı cevabı tanımak için (mergeCat)
      c.hist.push(h);
      if (c.hist.length > Bilsem.Seviye.KEEP) c.hist.splice(0, c.hist.length - Bilsem.Seviye.KEEP);
      c.skill = this.level(id).theta;
      const d = this.day();
      d.n++;
      if (ok) d.ok++;
      if (ek && ek.baglam === 'u' && !((c.ub || 0) > (c.uc || 0))) c.ub = Math.max(an, (c.uc || 0) + 1);   // Usta turuna başlandı: geçilene kadar "açık" (ustaCozulen)
      if (ek) this.olayEkle({ an: an, id: id, level: level, ok: ok, ms: ms, hint: hint, baglam: ek.baglam, bos: ek.bos, bicim: ek.bicim, sik: ek.sik });
    },
    /* Olay listesine bir cevap ekler (alanlar olayTemiz'de). An bu cihazdaki son olaydan büyük tutulur. Geçersizse false. */
    olayEkle(o) {
      const L = Array.isArray(this.data.olay) ? this.data.olay : (this.data.olay = []);
      const son = L.length ? L[L.length - 1][0] : 0, an = Math.max(Math.round(Number(o.an) || Date.now()), son + 1);
      const sn = Math.round(Math.max(0, Math.min(Number(o.ms) || 0, 120000)) / 1000);
      const e = olayTemiz([an, o.id, Number(o.level), String(o.baglam || ''), o.bos ? 2 : o.ok ? 1 : 0, sn, o.hint ? 1 : 0,
        String(o.bicim || '').slice(0, 12), o.bos || !(o.sik >= 0 && o.sik <= 3) ? -1 : Math.floor(o.sik)]);
      if (!e) return false;
      L.push(e);
      const esik = an - OLAY_GUN * 864e5;
      while (L.length && (L.length > OLAY_MAX || L[0][0] < esik)) L.shift();
      return true;
    },
    /* ---------- ikinci aşama etkinlikleri (kayıt: data.iki, yukarıda normIki) ---------- */
    /* Günün işi (ikinci aşama programı): bugün bitirilen ayrı etkinlikler ve sıradaki öneriler.
       Öneri: bugün oynanmamışlar, en uzun süredir oynanmayan önce; bugün "dinle" grubundan hiç yoksa ilk öneri oradan;
       sonra bugün hiç çalışılmamış gruplar öne alınır. Dönen: { hedef, yapilan: [id], n, bitti, oner: [id] } */
    ikiGun(today) {
      today = today || dayKey();
      const d = this.data.days[today], L = Bilsem.IKI || [];
      const yapilan = (d && Array.isArray(d.ik) ? d.ik : []).filter((id, i, a) => L.some((c) => c.id === id) && a.indexOf(id) === i);
      const k = (this.data.iki && this.data.iki.cats) || {}, at = (id) => (k[id] && k[id].at) || 0;
      const havuz = L.filter((c) => yapilan.indexOf(c.id) < 0).map((c, i) => ({ c: c, i: i })).sort((a, b) => at(a.c.id) - at(b.c.id) || a.i - b.i).map((x) => x.c);
      const grup = new Set(yapilan.map((id) => L.find((c) => c.id === id).grup)), oner = [];
      const al = (c) => { oner.push(c.id); grup.add(c.grup); havuz.splice(havuz.indexOf(c), 1); };
      const dinle = havuz.find((c) => c.grup === 'dinle');
      if (!grup.has('dinle') && dinle) al(dinle);
      while (havuz.length) al(havuz.find((c) => !grup.has(c.grup)) || havuz[0]);
      return { hedef: IKI_GUN_N, yapilan: yapilan, n: Math.min(IKI_GUN_N, yapilan.length), bitti: yapilan.length >= IKI_GUN_N, oner: oner };
    },
    /* Bir etkinlik turu (ya da Hızlı Eşleme oyunu) bitti: günün listesine yazılır. Aynı etkinlik günde bir kez sayılır. */
    ikiBitir(id, today) {
      if (!Bilsem.ikiById || !Bilsem.ikiById(id)) return false;
      const d = this.day(today);
      d.ik = Array.isArray(d.ik) ? d.ik : [];
      this.ikiCat(id).at = Date.now();
      if (d.ik.indexOf(id) >= 0) return false;
      d.ik.push(id);
      return true;
    },
    ikiCat(id) {
      const k = this.data.iki = this.data.iki || ikiBlank();
      if (!k.cats[id]) k.cats[id] = { seen: 0, ok: 0, ms: 0, recent: [], yz: 0, at: 0 };
      return k.cats[id];
    },
    /* Cevap yalnız etkinliğin kendi kaydına ve günün sayacına yazılır; seviye, tekrar, olay listesi etkilenmez. */
    ikiCevap(id, ok, ms) {
      if (!Bilsem.ikiById || !Bilsem.ikiById(id)) return false;
      const c = this.ikiCat(id);
      c.seen++;
      if (ok) c.ok++;
      c.ms += Math.round(Math.max(0, Math.min(ms || 0, 120000)));
      c.recent.push(ok ? 1 : 0);
      if (c.recent.length > 20) c.recent.shift();
      c.at = Date.now();
      const d = this.day();
      d.n++;
      if (ok) d.ok++;
      return true;
    },
    ikiYildiz(id, stars) {
      const c = this.ikiCat(id), old = c.yz || 0;
      if (stars > old) { c.yz = Math.min(3, stars); return c.yz - old; }
      return 0;
    },
    /* Hızlı Eşleme puanı: rekor kırıldıysa true */
    ikiHiz(puan) {
      const k = this.data.iki = this.data.iki || ikiBlank(), h = k.hiz, p = sayi0(puan, 999);
      h.n++;
      h.son.push(p);
      if (h.son.length > 10) h.son.shift();
      if (p > h.best) { h.best = p; return true; }
      return false;
    },
    /* En iyi yıldız saklanır; yeni kazanılan yıldız sayısını döndürür (rekor kırılmadıysa 0). */
    setStar(id, stars) {
      const c = this.cat(id), old = c.yz || 0;
      if (stars > old) { c.yz = stars; return stars - old; }
      return 0;
    },
    /* Usta turu geçildi: bölüm kartına usta işareti. Yıldızı değiştirmez; ilk kez kazanıldıysa true döner. */
    setUsta(id) {
      const c = this.cat(id);
      c.uc = Math.max(Date.now(), c.ub || 0);   // son başlanan tur geçildi (ustaCozulen)
      if (c.usta) return false;
      c.usta = 1;
      return true;
    },
    /* Konudaki seviye tahmini (Bilsem.Seviye.estimate); hiç çözülmemiş konuda null. */
    level(id) {
      const c = this.cat(id);
      if (!c.seen) return null;
      return Bilsem.Seviye.estimate(c.hist || [], Array.isArray(c.hist) ? c.base : c.skill);
    },
    /* Genel ve alan seviyeleri: { all, areas: { gorsel: ... } }; veri yoksa null değerler. */
    levels() {
      const list = Bilsem.CATS.map((c) => ({ area: c.area, core: !!c.core, est: this.data.cats[c.id] ? this.level(c.id) : null }));
      const areas = {};
      (Bilsem.AREAS || []).forEach((a) => { areas[a.id] = Bilsem.Seviye.combine(list.filter((x) => x.area === a.id)); });
      return { all: Bilsem.Seviye.combine(list), areas: areas };
    },
    workLevel(id) { return Math.max(1, Math.min(Bilsem.TOP || 3, Math.floor(this.cat(id).skill))); },
    /* Bir tur zor sorularının hepsi doğru bitti ("Zorlu Tırmanış" rozeti buna bakar) */
    hardClear() { this.data.zorTam = (this.data.zorTam || 0) + 1; },
    /* Toplam yıldız: bölüm yıldızları + her günün görevinden kazanılan en iyi yıldız */
    totalStars() {
      let n = 0;
      Object.keys(this.data.cats).forEach((k) => { n += catTotal(this.data.cats[k]); });
      Object.keys(this.data.days).forEach((k) => { n += this.data.days[k].stars || 0; });
      const ik = (this.data.iki && this.data.iki.cats) || {};
      Object.keys(ik).forEach((k) => { n += ik[k].yz || 0; });   // ikinci aşama etkinliklerinin yıldızları
      return n;
    },
    /* Günün görevi: o günün en iyi yıldızı toplama eklenir; yeni kazanılan yıldız sayısını döndürür. */
    finishDaily(stars) {
      const d = this.day(), old = d.stars || 0;
      d.daily = true;
      d.stars = Math.max(old, stars);
      return d.stars - old;
    },
    /* Yeni kazanılan rozetleri kayda yazar ve kimliklerini döndürür (Bilsem.Odul). */
    award() { return Bilsem.Odul ? Bilsem.Odul.award(this.data, dayKey()) : []; },
    streak() { return streak(this.data.days, dayKey()); },
    weekCount() { return weekCount(this.data.days, dayKey()); },
    /* Keşif bileti (önerisi 7): geçilen her 3 bölüm 1 bilet kazandırır; bilet kilitli bir bölümün tek turunu açar.
       Keşif turu yıldız vermez ve kilidi açmaz (bölüm sırası aynı kalır). */
    biletKazanilan() { return Math.floor(Object.keys(this.data.cats).filter((k) => (this.data.cats[k].yz || 0) > 0).length / BILET_HER); },
    biletVar() { return Math.max(0, this.biletKazanilan() - ((this.data.bilet && this.data.bilet.n) || 0)); },
    biletKullan(id) {
      if (this.biletVar() < 1) return false;
      const b = this.data.bilet = this.data.bilet || { n: 0, ids: [] };
      b.n = (b.n || 0) + 1;
      if (b.ids.indexOf(id) < 0) b.ids.push(id);
      return true;
    },
    /* Sınava kalan gün (sınav günü 0); tarih girilmemişse null. */
    sinavKalan(today) {
      const s = this.data.settings.sinav;
      return gunMu(s) ? gunFark(today || dayKey(), s) : null;
    },
    /* O gün iki deneme arasında en az kaç gün olmalı; son günlerde (deneme yok) 0. */
    denemeAra(gun) {
      const G = this.sinavKalan(gun);
      if (G == null || G < 0) return DENEME_ARA;
      return G <= SON_GUN ? 0 : G > PROVA_GUN ? DENEME_UZAK : PROVA_ARA;
    },
    /* Deneme sıklığı: ilk çalışma gününden 14 gün sonra ya da bütün bölümler geçilince açılır (sınava 21 gün ya da daha az
       kaldıysa beklenmez), sonra denemeAra günde bir tam deneme (2026-12-17'den beri her gün, 60 soru).
       2026-12-20 (Sinan: "deneme sınırı olmasın, istediği kadar deneme çözsün"): bu yalnız GÜNÜN DENEMESİ (yoldaki durak, gunIsi) içindir;
       denemeler her zaman açıktır, ek denemeye sınır yok. Veli ayarı (settings.denemeSinir) kaldırıldı.
       Dönen: { ok, kisa: yalnız kısa mı, acilis: gün, sonraki: gün, sonGunler: sınav günü (deneme yok) } */
    allPassed() { return Bilsem.SEQ.every((id) => Bilsem.catPassed(this.data.cats, id)); },
    denemeDurum(today) {
      today = today || dayKey();
      if (!this.denemeAra(today)) return { ok: false, kisa: true, sonGunler: true };
      const G = this.sinavKalan(today), yakin = G != null && G >= 0 && G <= PROVA_GUN;
      const ks = Object.keys(this.data.days).filter((k) => worked(this.data.days, k)).sort();
      const ilk = ks[0] && ks[0] < today ? ks[0] : today, acilis = addDays(ilk, DENEME_ILK_GUN);
      if (today < acilis && !this.allPassed() && !yakin) return { ok: false, kisa: true, acilis: acilis };
      const son = (this.data.exams || []).map((e) => e.date).filter(Boolean).sort().pop();
      const hazir = (g) => { const a = this.denemeAra(g); return a > 0 && (!son || gunFark(son, g) >= a); };
      if (hazir(today)) return { ok: true, kisa: true };
      /* Sıradaki deneme günü: aralık sınav yaklaştıkça kısalır; sınava kadar başka deneme yoksa sonraki boş kalır. */
      for (let i = 1; i <= DENEME_UZAK; i++) {
        const g = addDays(today, i);
        if (!this.denemeAra(g)) break;
        if (hazir(g)) return { ok: false, kisa: true, sonraki: g };
      }
      return { ok: false, kisa: true, sonGunler: true };
    },
    /* Bugün denemede geçen etkin süre (sn): yalnız deneme sorusu çözerken işler (addTime). Alan yokken (kuralın geldiği gün
       daha önce çözülmüş denemeler) o günün bitmiş denemelerinin süresine bakılır; deneme başına en çok 30 dk. */
    denemeSure(today) {
      today = today || dayKey();
      const d = this.data.days[today];
      if (d && d.ds != null) return d.ds;
      return (this.data.exams || []).filter((e) => e.date === today).reduce((a, e) => a + Math.max(0, Math.min(1800, Math.round(e.sec || 0))), 0);
    },
    /* Günün denemesi (yoldaki deneme durağı) bugün henüz çözülmedi mi? Yönlendirme ayarından ve ilk günden bağımsız.
       2026-12-21 (Sinan): günün denemesinde de kademe ve soru sayısı seçilir; bugün bitirilen her deneme durağı kapatır. */
    gunDenemesiBekliyor(today) {
      today = today || dayKey();
      if (ikiProgram()) return false;   // ikinci aşama programı: deneme isteğe bağlı
      if (yalnizDeneme()) return this.denemeAra(today) > 0 && this.denemeSure(today) < GUN_DK * 60;   // süre dolana kadar
      if ((this.data.exams || []).some((e) => e.date === today)) return false;
      const dd = this.denemeDurum(today);
      return !!(dd.ok && dd.kisa);
    },
    /* Yönlendirme (Sinan 2026-12-09: "Günün Görevi ve deneme Enes'in keyfine kalmasın"): günün ilk işi.
       'deneme': deneme günü (sıra gelmiş, bugün çözülmemiş); 'gorev': Günün Görevi yapılmamış; null: bölümler serbest.
       İlk iş bitmeden bölüm turları başlamaz. Deneme günü deneme Günün Görevi'nin yerine geçer.
       İlk çalışma gününde (önceki günlerde hiç cevap yokken) ve veli kapattıysa (settings.yonlendir = false) uygulanmaz. */
    gunIsi(today) {
      today = today || dayKey();
      if (this.data.settings.yonlendir === false) return null;
      if (!Object.keys(this.data.days).some((k) => k < today && worked(this.data.days, k))) return null;
      if (ikiProgram()) return this.ikiGun(today).bitti ? null : 'iki';   // günün 3 etkinliği bitene kadar birinci aşama bölümleri bekler
      if (yalnizDeneme()) {   // 30 dakika deneme dolana ve Telafi Turu bitene kadar bölümler ve Usta turları bekler; Günün Görevi yok
        if (!this.denemeAra(today)) return null;
        return this.telafiBekleyen(today).length ? 'telafi' : this.gunDenemesiBekliyor(today) ? 'deneme' : null;
      }
      if ((this.data.exams || []).some((e) => e.date === today)) return null;
      /* Deneme günü tek iş denemedir, Günün Görevi'nin yerine geçer (2026-12-10, Sinan onayı: 20 soru günlük süreyi
         zaten dolduruyor; 9 Aralık akşamındaki "önce ısınma, sonra deneme" geri alındı). */
      const dd = this.denemeDurum(today);
      if (dd.ok && dd.kisa) return 'deneme';
      const d = this.data.days[today];
      return d && d.daily ? null : 'gorev';
    },
    /* Bugünün yolu (araştırma raporu Y-01): üç durak. 1 Isınma (Günün Görevi), 2 Bugünün işi, 3 Sen seç (üç seçenek).
       Deneme gününde yol tek duraklı: tam deneme (2026-12-10; 2026-12-17'den beri 60 soru). Yol bir öneridir; kilitler gunIsi'de, eskisi gibi.
       Durak 2 gün içinde değişmesin diye seçilen iş bitince gün kaydına yazılır (days[gün].y2 = anahtar); durak 3
       biterse days[gün].y3 = 'tür:kimlik' (seçilen tur). Anahtar: 'tür:kimlik:amaç' (ör. 'usta:parts:usta', 'cat:span:span', 'karisik::karisik'; Karışık Usta bitince y3 = 'karisik:').
       Dönen: { duraklar: [{ id, is | secenek, tamam }], sira: ilk bitmemiş durak (yoksa -1), bitti } */
    yol(today) {
      today = today || dayKey();
      if (ikiProgram()) {
        /* İkinci aşama programı: durak yok, süre yok; gün IKI_GUN_N etkinlikle kapanır. sinavGunu: deneme isteğe bağlı
           (ekranlar denemeyi zorunlu göstermesin). iki: günün durumu (ikiGun). */
        const g = this.ikiGun(today);
        return { duraklar: [], sira: -1, bitti: g.bitti, sure: 0, hedef: 0, kalan: 0, yalniz: true, sinavGunu: true, iki: g };
      }
      if (yalnizDeneme()) {
        /* Yalnız deneme (2026-12-22): tek durak deneme; denemede geçen süre GUN_DK dakikayı bulunca gün tamam. Kaç deneme,
           hangi kademe, kaç soru: çocuk seçer. Sınav günü durak yok (deneme isteğe bağlı). Isınma, durak 2/3 ve ek görev yok. */
        const hedef = GUN_DK * 60, sure = this.denemeSure(today), sinav = !this.denemeAra(today), tf = sinav ? [] : this.telafiBekleyen(today);
        const duraklar = sinav ? [] : [{ id: 'is', is: { kind: 'exam', key: 'exam::deneme' }, tamam: sure >= hedef }];
        /* Telafi Turu bekliyorsa önce o (denemenin hemen ardından, yanlışlar tazeyken); bitmeden gün kapanmaz. */
        if (tf.length) duraklar.unshift({ id: 'telafi', is: { kind: 'telafi', key: 'telafi::telafi' }, tamam: false, n: tf.length });
        const sira = duraklar.findIndex((x) => !x.tamam);
        return { duraklar: duraklar, sira: sira, bitti: sira < 0, sure: sure, hedef: hedef, kalan: sinav ? 0 : Math.max(0, hedef - sure), yalniz: true, sinavGunu: sinav };
      }
      const d = this.data.days[today] || {}, out = [];
      const denemeBugun = (this.data.exams || []).some((e) => e.date === today), dd = this.denemeDurum(today);
      /* 2026-12-20 (Sinan: "günün görevinde her zaman deneme olacak, bitirince günün görevinden kalkacak"): günün denemesi
         çözülünce durak yoldan kalkar (ek görev ya da "bugünlük tamam" kalır); ek denemeler yolun dışında, serbest. */
      if (denemeBugun || (dd.ok && dd.kisa)) { if (!denemeBugun) out.push({ id: 'is', is: { kind: 'exam', key: 'exam::deneme' }, tamam: false }); }
      else {
        out.push({ id: 'isinma', is: { kind: 'daily', key: 'daily::isinma' }, tamam: !!d.daily });   // anahtarsız durağın Başla düğmesi çalışmıyordu (2026-12-10)
        const is = d.y2 ? yolIs(d.y2) : this.yolIkinci();
        out.push({ id: 'is', is: is, tamam: !!d.y2 });
        out.push({ id: 'sec', secenek: this.yolSecenek(is, today), tamam: !!d.y3 });
      }
      /* Zorunlu süre (Sinan 2026-12-12): duraklar bitti ama bugünkü etkin süre (days.sure: yalnız tur içinde geçen,
         arka planda geçen süre sayılmaz) GUN_DK dakikadan azsa gün kapanmaz; sona bir "ek görev" durağı eklenir. */
      const sure = d.sure || 0, hedef = GUN_DK * 60;
      if (out.every((x) => x.tamam) && sure < hedef) out.push({ id: 'ek', is: this.ekIs(today), tamam: false, no: (d.ek || 0) + 1 });
      const sira = out.findIndex((x) => !x.tamam);
      return { duraklar: out, sira: sira, bitti: sira < 0, sure: sure, hedef: hedef, kalan: Math.max(0, hedef - sure) };
    },
    /* Ek görev: süre dolana kadar sıradaki iş. Adaylar sırayla: bölümler bitmediyse sıradaki bölüm, bittiyse durak 2 kuralı
       (taçsız Usta / 3 yıldız / güçlendirme); en zayıf tür; en yavaş tür; en az yıldızlı açık bölüm. Az önce biten iş (son ek görev; ilk ek görevde durak 2 ve 3) tekrar önerilmez;
       aday sırası biten ek görev sayısıyla döner (aynı durumda aynı sonuç). */
    ekIs(today) {
      const d = this.data.days[today || dayKey()] || {}, cats = this.data.cats, son = d.ekSon || '', ad = [];
      const acik = (id) => Bilsem.catOpen(cats, id, this.data.eskiAcik);
      const ekle = (x) => { if (x && !ad.some((a) => a.kind === x.kind && a.id === x.id)) ad.push(x); };
      const yok = (id) => acik(id) && !ad.some((a) => a.id === id);
      ekle(this.yolIkinci());
      const z = this.zayif(yok);
      if (z) ekle(yolYap('cat', z, 'guclendir'));
      const y = this.yavas(yok);
      if (y) ekle(yolYap('cat', y, 'yavas'));
      /* yedek: en az yıldızlı açık bölüm (3 yıldız yoksa yıldız turu, varsa güçlendirme) */
      const yz = (id) => (cats[id] && cats[id].yz) || 0;
      const az = Bilsem.SEQ.filter(yok).sort((a, b) => yz(a) - yz(b))[0];
      if (az) ekle(yolYap('cat', az, yz(az) >= 3 ? 'guclendir' : 'yildiz'));
      /* az önce biten iş tekrar önerilmez: son ek görev; ilk ek görevde durak 2 ve 3'te oynananlar */
      const yeni = d.ek ? [son] : [d.y3 || ''].concat(d.y2 ? [d.y2.split(':').slice(0, 2).join(':')] : []);
      const farkli = ad.filter((x) => yeni.indexOf(x.kind + ':' + x.id) < 0);
      const liste = farkli.length ? farkli : ad;
      return liste.length ? liste[(d.ek || 0) % liste.length] : yolYap('bolumler', '', 'serbest');
    },
    /* Durak 2 kuralı, ilk uyan: bölümler bitmediyse sıradaki bölüm; taçsız Usta türü varsa Usta turu (en az taçlı
       alandan, çocuğun en hızlı olduğu tür önce; Usta'sı açılmamışsa o bölümde 3 yıldız turu); hepsi taçlıysa en
       zayıf türde güçlendirme turu. (Veli sabitlemesi ve "zorlanıyor" etiketi sonraki işler; Karışık Usta durak 2'ye girmez, durak 3'te önerilir.) */
    yolIkinci() {
      const cats = this.data.cats;
      if (!this.allPassed()) {
        const n = Bilsem.nextToPlay(cats, this.data.eskiAcik);
        if (n) return yolYap('cat', n.id, 'sira');
      }
      const yz = (id) => (cats[id] && cats[id].yz) || 0, tac = (id) => !!(cats[id] && cats[id].usta);
      const tacsiz = Bilsem.USTA.filter((id) => !tac(id));
      if (tacsiz.length) {
        const alanTac = (id) => { const a = Bilsem.catById(id).area; return Bilsem.CATS.filter((c) => c.area === a && tac(c.id)).length; };
        const acik = tacsiz.filter((id) => yz(id) >= 3);
        if (acik.length) return yolYap('usta', acik.sort((a, b) => alanTac(a) - alanTac(b) || this.hiz(a) - this.hiz(b))[0], 'usta');
        return yolYap('cat', tacsiz.sort((a, b) => yz(b) - yz(a) || this.hiz(a) - this.hiz(b))[0], 'yildiz');
      }
      return yolYap('cat', this.zayif(), 'guclendir');
    },
    /* Durak 3: en çok üç seçenek. (a) başka bir Usta turu (taçsız ve hızlı olan önce), (b) bu hafta 10'dan az
       Sayı Hafızası cevabı varsa Sayı Hafızası, yoksa en uzun düşünülen tür, (c) istediğin bölümden bir tur.
       Karışık Usta açıksa (karisikAcik) seçeneklerin başına gelir; üçü aşarsa (a)'nın yerini alır (2026-12-10). */
    yolSecenek(is2, today) {
      const cats = this.data.cats, acik = (id) => Bilsem.catOpen(cats, id, this.data.eskiAcik), sec = [];
      const ayni = (id) => is2 && is2.id === id;
      const usta = Bilsem.USTA.filter((id) => ((cats[id] && cats[id].yz) || 0) >= 3 && !(ayni(id) && is2.kind === 'usta'))
        .sort((a, b) => (cats[a].usta ? 1 : 0) - (cats[b].usta ? 1 : 0) || this.hiz(a) - this.hiz(b));
      if (usta.length) sec.push(yolYap('usta', usta[0], 'usta'));
      const p = weekStart(today || dayKey()).split('-').map(Number), t0 = new Date(p[0], p[1] - 1, p[2]).getTime();
      const spanHafta = ((cats.span && cats.span.hist) || []).filter((h) => (h[4] || 0) >= t0).length;
      if (spanHafta < 10 && acik('span') && !ayni('span')) sec.push(yolYap('cat', 'span', 'span'));
      else { const y = this.yavas((id) => acik(id) && !ayni(id)); if (y) sec.push(yolYap('cat', y, 'yavas')); }
      sec.push(yolYap('bolumler', '', 'serbest'));
      if (this.karisikAcik(today)) {
        sec.unshift(yolYap('karisik', '', 'karisik'));
        if (sec.length > 3) sec.splice(sec.findIndex((s) => s.kind === 'usta'), 1);
      }
      return sec;
    },
    /* Karışık Usta (2026-12-10, araştırma önerisi): tek türden Usta turunda çocuk hangi kuralı kullanacağını zaten bilir ve
       taç bir kez kazanılınca kalıcılığı ölçmez. Taçtan sonraki hedef: başka bir günde kuralları karışık kullanmak.
       Şart: bölümlerin hepsi geçilmiş, Usta listesindeki (B.USTA) en az KARISIK_TAC türde usta işareti var, bu hafta (pazartesi
       başlar) henüz oynanmamış (days[gün].ku), bugün deneme günü değil. Haftada en çok bir kez yolun durak 3'ünde önerilir.
       Tur 5 soru: taçlı türlerden 4 Usta sorusu (ayrı türler; taçlı tür 4'ten azsa en eski tür tekrar eder, aynı soru
       gelmez: makeRound) + en zayıf türden (taçlı seçilenler dışında) 1 Zor soru; sıra karışık. Taçlı türlerde son Usta
       cevabı en eski olan önce (cevap geçmişindeki 4. kademe damgası; geçmişten düşmüşse ya da yoksa 0, en önce).
       Yıldız, unvan, rozet ve taç vermez, almaz. Cevaplar her zamanki gibi kayda (Usta 4., Zor 3. kademe). */
    karisikTac() { return Bilsem.USTA.filter((id) => this.data.cats[id] && this.data.cats[id].usta); },
    /* Türdeki son Usta cevabının anı (ms); yoksa 0. */
    ustaSon(id) {
      const h = ((this.data.cats[id] || {}).hist || []).filter((x) => Array.isArray(x) && x[0] === (Bilsem.USTA_LV || 4));
      return h.length ? Number(h[h.length - 1][4]) || 0 : 0;
    },
    /* today'i içeren haftada (pazartesi başlar) Karışık Usta oynandı mı */
    karisikHafta(today) {
      const w = weekStart(today || dayKey());
      for (let i = 0; i < 7; i++) { const d = this.data.days[addDays(w, i)]; if (d && d.ku) return true; }
      return false;
    },
    karisikAcik(today) {
      today = today || dayKey();
      if (!this.allPassed() || this.karisikTac().length < KARISIK_TAC || this.karisikHafta(today)) return false;
      const dd = this.denemeDurum(today);
      return !((this.data.exams || []).some((e) => e.date === today) || (dd.ok && dd.kisa));
    },
    /* Turun şartnamesi (rng dışarıdan; saf). */
    karisikPlan(rng) {
      const tac = rng.shuffle(this.karisikTac()), son = {};
      tac.forEach((id) => { son[id] = this.ustaSon(id); });
      tac.sort((a, b) => son[a] - son[b]);   // kararlı sıralama: eşitler karışık kalır
      const usta = [];
      for (let i = 0; i < KARISIK_USTA && tac.length; i++) usta.push(tac[i % tac.length]);
      const specs = usta.map((id) => Bilsem.ustaSpecs(id, 1)[0]);
      const z = this.zayif((id) => usta.indexOf(id) < 0) || this.zayif();
      specs.push({ type: z, level: Bilsem.TOP || 3 });
      return rng.shuffle(specs);
    },
    /* Karışık Usta bitti: gün kaydına hafta işareti. */
    karisikBitti(today) { this.day(today).ku = 1; },
    /* Türdeki son 10 cevabın süre ortancası (sn); hiç cevap yoksa 999 (bilinmeyen en sona). */
    hiz(id) {
      const h = ((this.data.cats[id] && this.data.cats[id].hist) || []).slice(-10).map((x) => x[2]).sort((a, b) => a - b);
      return h.length ? h[Math.floor(h.length / 2)] : 999;
    },
    /* En az 5 cevabı olan türler arasında süre ortancası en uzun olan (uygunsa). */
    yavas(uygun) {
      const ids = Bilsem.CATS.map((c) => c.id).filter((id) => uygun(id) && ((this.data.cats[id] && this.data.cats[id].hist) || []).length >= 5);
      return ids.sort((a, b) => this.hiz(b) - this.hiz(a))[0] || null;
    },
    /* Seviyesi en düşük tür (çözülmüş türler arasında; uygun verilirse yalnız uyanlar, uyan yoksa null); eşitlikte son 10 cevaptaki doğruluğu düşük olan. */
    zayif(uygun) {
      const ids = Bilsem.CATS.map((c) => c.id).filter((id) => this.data.cats[id] && this.data.cats[id].seen && (!uygun || uygun(id)));
      if (!ids.length) return uygun ? null : Bilsem.SEQ[0];
      const acc = (id) => { const r = this.data.cats[id].recent.slice(-10); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0.5; };
      return ids.sort((a, b) => this.level(a).theta - this.level(b).theta || acc(a) - acc(b))[0];
    },
    /* Bir bölüm ya da Usta turu bitti: yolun durağını işaretler. bas: tur başlarken { key: durak 2 anahtarı, y2: durak 2
       o an bitmiş miydi }. Durak 2'nin işi bittiyse 2, durak 2'den sonra başlayan herhangi bir tur bittiyse 3 döner. */
    yolTur(kind, id, bas, today) {
      const d = this.day(today), key = bas && bas.key;
      if (bas && bas.ek) { d.ek = (d.ek || 0) + 1; d.ekSon = kind + ':' + id; return 4; }   // zorunlu süre dolana kadar ek görev (deneme gününde ek görev duraklar[1]'dedir, durak 2 sayılmamalı)
      if (!d.y2 && key && key.indexOf(kind + ':' + id + ':') === 0) { d.y2 = key; return 2; }
      if (bas && bas.y2 && d.y2 && !d.y3) { d.y3 = kind + ':' + id; return 3; }
      return 0;
    },
    dailyDone() { const d = this.data.days[dayKey()]; return !!(d && d.daily); },
    addExam(sum) {
      this.data.exams.push(sum);
      if (this.data.exams.length > 30) this.data.exams.shift();
      /* Deneme listesi son 30 denemeyi tutar; günde birkaç deneme çözülünce eski günler listeden düşer. Bitirilen deneme gün
         kaydına da yazılır (dn), rozet sayımı (Odul.summary) kalıcı kayda bakar. */
      if (sum && gunMu(sum.date)) { const d = this.day(sum.date); d.dn = (d.dn || 0) + 1; }
    },
    /* Sınav Provası (2026-12-27): türlerin şimdiki durumu.
       Her türde son 10 cevaba bakılır; Usta cevapları (4. kademe) sayılmaz, prova Usta sormaz. En az 3 cevap varken doğruluğu
       %80'in altında ya da süre ortancası 40 sn ve üstü (sınır 60 sn) olan tür zorlanılan türdür. Dönen: zorlanılan türler, en
       zorlanılan önce, en çok PROVA_ZAYIF: [{ id, n, acc, sn }]. */
    provaZayif() {
      return Bilsem.CATS.map((c) => {
        const h = ((this.data.cats[c.id] || {}).hist || []).filter((x) => x[0] <= 3).slice(-10), sn = h.map((x) => x[2]).sort((a, b) => a - b);
        return { id: c.id, n: h.length, acc: h.length ? h.filter((x) => x[1]).length / h.length : 1, sn: h.length ? sn[Math.floor(sn.length / 2)] : 0 };
      }).filter((x) => x.n >= 3 && (x.acc < 0.8 || x.sn >= 40))
        .sort((a, b) => (1 - b.acc + Math.min(b.sn, 60) / 200) - (1 - a.acc + Math.min(a.sn, 60) / 200)).slice(0, PROVA_ZAYIF);
    },
    /* Provanın soruları: PROVA_N (60). Zorlanılan her türden 3 soru (biri bir alt kademeden); bütün asıl türler en az bir kez;
       kalan yerler en uzun süredir görülmeyen türlerden (liste baştan döner, çoğu tür iki kez gelir). İlk 3 soru iyi bilinen türlerden Kolay (ısınma), son 2 soru iyi bilinen
       türlerden Orta (güvenle bitsin); arası kolaydan zora. Güçlü türler sınavdaki gibi Orta ve Zor karışık gelir. */
    provaPlan(rng) {
      const zayif = this.provaZayif().map((x) => x.id), last = this.lastSeen(), top = Bilsem.TOP || 3;
      const kademe = (id) => { const l = this.data.cats[id] ? this.level(id) : null; return l ? l.level : 1; };
      const orta = [];
      zayif.forEach((id) => { const l = kademe(id); orta.push({ type: id, level: Math.max(1, l - 1) }, { type: id, level: l }, { type: id, level: l }); });
      const eski = (ids) => rng.shuffle(ids).sort((a, b) => (last[a] || 0) - (last[b] || 0));
      const kalan = Bilsem.CATS.filter((c) => zayif.indexOf(c.id) < 0);
      const diger = eski(kalan.filter((c) => c.core).map((c) => c.id)).concat(eski(kalan.filter((c) => !c.core).map((c) => c.id))), yer = PROVA_N - orta.length;
      const ek = [];   // liste yetmezse baştan döner
      while (diger.length + ek.length < yer) ek.push(diger[ek.length % diger.length]);
      /* Isınma ve bitiş: seviyesi en yüksek, eşitlikte en hızlı çözülen türler */
      const puan = {};
      diger.forEach((id) => { const l = this.data.cats[id] ? this.level(id) : null; puan[id] = (l ? l.theta : 0) - this.hiz(id) / 1000; });
      const iyi = diger.slice().sort((a, b) => puan[b] - puan[a]), bas = iyi.slice(0, 3), son = iyi.slice(3, 5);
      rng.shuffle(diger.filter((id) => bas.indexOf(id) < 0 && son.indexOf(id) < 0).concat(ek)).forEach((id, i) => {
        const l = kademe(id);
        orta.push({ type: id, level: l === top && i % 3 === 0 ? top - 1 : l });
      });
      /* Kolaydan zora; aynı kademede sıra karışık. Art arda aynı tür gelmez (olmazsa son karışım kalır). */
      let seq = null;
      for (let t = 0; t < 200; t++) {
        seq = rng.shuffle(orta).sort((a, b) => a.level - b.level);
        const ids = [bas[2]].concat(seq.map((x) => x.type), son[0]);
        if (ids.every((id, i) => !i || id !== ids[i - 1])) break;
      }
      return bas.map((id) => ({ type: id, level: 1 })).concat(seq, son.map((id) => ({ type: id, level: Math.min(2, Math.max(1, kademe(id))) })));
    },
    /* Telafi Turu: biten denemenin yanlışlarından bekleyen soru listesini yazar (yeni yanlışlar önce, önceki bekleyenler arkada).
       Yalnız "yalnız deneme" programında ve sınav günü dışında. Dönen: bekleyen soru sayısı. */
    telafiYaz(yanlis, today) {
      today = today || dayKey();
      if (ikiProgram() || !yalnizDeneme() || !this.denemeAra(today)) return 0;   // ikinci aşama programında Telafi Turu yok
      const liste = telafiSpecs((yanlis || []).concat(this.telafiBekleyen(today)));
      const d = this.day(today);
      if (liste.length) d.tf = liste; else delete d.tf;
      return liste.length;
    },
    telafiBekleyen(today) {
      const d = this.data.days[today || dayKey()];
      return d && Array.isArray(d.tf) ? d.tf.filter((x) => Array.isArray(x) && Bilsem.catById(x[0])) : [];
    },
    telafiBitti(today) { const d = this.day(today); delete d.tf; d.tfn = (d.tfn || 0) + 1; },
    /* Usta sırası (Sinan 2026-12-22: "deneme ve eksik sorular çözülünce tüm bölümler için Usta turlarını sırayla aç"): günün denemesi
       ve Telafi Turu bitince Usta turları bölüm sırasıyla (B.SEQ) tek tek önerilir; 3 yıldız şartı aranmaz, geçilmiş (en az 1 yıldız) her
       Usta'lı bölüm sıraya girer. Sıradaki tür: en son oynanan sıra türünden sonraki (days[gün].us'un son kaydı); liste bitince baştan.
       Dönen: { id, no: listede kaçıncı, n: liste boyu, bugun: bugün sırada oynanan } ya da geçilmiş Usta'lı bölüm yoksa null. */
    ustaListe() { return Bilsem.SEQ.filter((id) => Bilsem.USTA.indexOf(id) >= 0 && Bilsem.catPassed(this.data.cats, id)); },
    ustaSira(today) {
      today = today || dayKey();
      const liste = this.ustaListe(), days = this.data.days;
      if (!liste.length) return null;
      const ks = Object.keys(days).filter((k) => k <= today && Array.isArray(days[k].us) && days[k].us.length).sort();
      const son = ks.length ? days[ks[ks.length - 1]].us.slice(-1)[0] : '';
      const i = (liste.indexOf(son) + 1) % liste.length;   // son tür listede yoksa (-1) baştan
      const d = days[today];
      return { id: liste[i], no: i + 1, n: liste.length, bugun: d && Array.isArray(d.us) ? d.us.length : 0 };
    },
    ustaSiraBitti(id, today) {
      const d = this.day(today);
      d.us = (Array.isArray(d.us) ? d.us : []).concat([id]);
    },
    /* Bölüm kartında mor "Usta" görünen türler: usta işareti kazanılmış ve en son başlanan Usta turu geçilmiş (Sinan 2026-12-24:
       "yapmadıklarını beyaz yapacaktın"). Başlanıp geçilmeyen ya da yarım bırakılan tur, geçilene kadar beyaz "Usta turu açık" kalır.
       Usta sırasının baştan başlaması yapılmış turu geri almaz. ub son turun başladığı, uc son geçildiği an. Dönen: { tür: 1 }. */
    ustaCozulen() {
      const cats = this.data.cats, out = {};
      Object.keys(cats).forEach((id) => { const c = cats[id]; if (c.usta && !((c.ub || 0) > (c.uc || 0))) out[id] = 1; });
      return out;
    },
    /* Sayı Hafızası: her sayı denemesi günlük çalışmaya sayılır; rekor, ulaşılan en uzun basamak sayısıdır. */
    spanTrial(ok) {
      const d = this.day();
      d.n++;
      if (ok) d.ok++;
    },
    spanBest(level, mode, best) {
      const r = this.data.span.best[level];
      if (best > r[mode]) { r[mode] = best; return true; }
      return false;
    },
    spanPlayed() { this.data.span.plays++; },
    /* Planlı tekrar: türde yanlış yapıldı; tekrar sayacı bugünden başlar (1, 3, 7 gün sonra). */
    miss(id, today) {
      if (!Bilsem.catById(id)) return;
      this.data.tekrar = this.data.tekrar || {};
      this.data.tekrar[id] = { from: today || dayKey(), step: 0, at: Date.now() };
      const dn = this.data.donus = this.data.donus || {};
      if (dn[id] && dn[id].ara !== DONUS_ILK) dn[id] = { ara: DONUS_ILK, gun: dn[id].gun || '', at: Date.now() };
    },
    /* Türün son yardımsız doğru cevabının günü (damgalı geçmişten); yoksa null. */
    sonDogru(id) {
      const h = ((this.data.cats[id] || {}).hist || []).filter((x) => Array.isArray(x) && x[1] && !x[3] && Number(x[4]) > 0);
      return h.length ? dayKey(new Date(Number(h[h.length - 1][4]))) : null;
    },
    /* Bugün dönüş sorusu gelecek tür (yoksa null). Aday: son yardımsız doğrusunun üstünden aralığı (7 ya da 14 gün) geçmiş,
       yanlış tekrarı beklemeyen tür. En uzun süredir görülmeyen önce (eski "uzun zaman oldu" yeriyle aynı sıra, hiçbir tür geri kalmasın); eşitlikte asıl tür, sonra kimlik (aynı gün aynı sonuç). */
    donusAday(today, haric) {
      today = today || dayKey(new Date(Date.now()));
      const dn = this.data.donus || {}, t = this.data.tekrar || {}, last = this.lastSeen();
      if (Object.keys(dn).some((k) => dn[k].gun === today)) return null;
      const ad = Bilsem.CATS.map((c) => {
        const g = this.sonDogru(c.id);
        if (!g || (haric && haric.indexOf(c.id) >= 0) || (t[c.id] && tekrarDue(t[c.id]))) return null;
        const ara = (dn[c.id] && dn[c.id].ara) || DONUS_ILK, gun = gunFark(g, today);
        return gun >= ara ? { id: c.id, son: last[c.id], core: c.core ? 1 : 0 } : null;
      }).filter(Boolean);
      ad.sort((a, b) => a.son - b.son || b.core - a.core || a.id.localeCompare(b.id));
      return ad.length ? ad[0].id : null;
    },
    /* Dönüş sorusu cevaplandı: yardımsız doğruysa aralık 14 güne çıkar; ipucuyla doğruysa aralık aynı kalır;
       yanlışsa yanlış tekrarı başlar (miss) ve aralık 7'ye iner. */
    donusAnswer(id, ok, hint, today) {
      today = today || dayKey(new Date(Date.now()));
      const dn = this.data.donus = this.data.donus || {}, ara = (dn[id] && dn[id].ara) || DONUS_ILK;
      if (!ok) this.miss(id);
      dn[id] = { ara: !ok ? DONUS_ILK : hint ? ara : DONUS_SONRA, gun: today, at: Date.now() };
    },
    /* Günün Görevi'ndeki tekrar sorusu cevaplandı: doğruysa sonraki adım (üçüncüden sonra bitti), yanlışsa baştan. */
    reviewAnswer(id, ok, today) {
      const t = this.data.tekrar = this.data.tekrar || {}, e = t[id];
      if (!ok) { this.miss(id, today); return; }
      if (!e || e.step >= TEKRAR_GUN.length) return;
      t[id] = { from: e.from, step: e.step + 1, at: Date.now() };
    },
    /* Bugün (ya da daha önce) tekrar zamanı gelmiş türler, en eskisi önce. */
    dueReviews(today) {
      today = today || dayKey();
      const t = this.data.tekrar || {};
      return Object.keys(t).map((k) => ({ id: k, due: tekrarDue(t[k]) })).filter((x) => x.due && x.due <= today && Bilsem.catById(x.id))
        .sort((a, b) => a.due.localeCompare(b.due) || a.id.localeCompare(b.id)).map((x) => x.id);
    },
    /* Tekrar listesinde bekleyen (henüz bitmemiş) türler ve sıradaki tekrar günleri */
    pendingReviews() {
      const t = this.data.tekrar || {};
      return Object.keys(t).filter((k) => tekrarDue(t[k])).map((k) => ({ id: k, due: tekrarDue(t[k]), step: t[k].step }));
    },
    /* Çözümlü örnek: tür ilk kez çıkıyorsa (hiç çözülmemiş ve örneği gösterilmemiş) true */
    needsIntro(id) { const c = this.data.cats[id]; return !(this.data.tanit || {})[id] && !(c && c.seen > 0); },
    introSeen(id) { this.data.tanit = this.data.tanit || {}; this.data.tanit[id] = 1; },
    /* Günlük çalışma süresi (saniye): biten ya da yarıda bırakılan her turun süresi (tur başına en çok 30 dk) eklenir. */
    addTime(sec, deneme) {
      const s = Math.max(0, Math.min(1800, Math.round(sec || 0))), ds = deneme ? this.denemeSure() + s : 0;   // ds: gün kaydı açılmadan önce oku
      const d = this.day();
      d.sure = (d.sure || 0) + s;
      if (deneme) d.ds = ds;   // günün deneme süresi (yol, gunIsi)
      return d.sure;
    },
    todayTime() { const d = this.data.days[dayKey()]; return (d && d.sure) || 0; },
    /* Türlerin son görülme anı (ms): geçmişteki son cevabın damgası; hiç çözülmemiş ya da damgasız: 0. */
    lastSeen() {
      const out = {};
      Bilsem.CATS.forEach((c) => {
        const h = (this.data.cats[c.id] || {}).hist;
        out[c.id] = Array.isArray(h) && h.length && Array.isArray(h[h.length - 1]) ? Number(h[h.length - 1][4]) || 0 : 0;
      });
      return out;
    },
    /* Günün Görevi'nde sorunun kademesi (rapor M-03): seviyenin (θ) tam kısmı, kesir kısmı kadar olasılıkla bir üstü.
       θ = 2,7 ise %70 Zor, %30 Orta. Eskiden yalnız tam kısım kullanılıyordu: tek yanlış çocuğu günlerce Orta'da tutuyordu. */
    /* Günün Görevi sırası (Sinan 2026-12-13: "zorluk karmaşık ilerliyor"): kolaydan zora. Önce kademe, eşitse bölüm
       sırası (B.SEQ kolaydan zora dizili). Aynı kademe ve türde gelen sıra korunur. */
    gorevSirala(plan) {
      const sira = (t) => { const i = (Bilsem.SEQ || []).indexOf(t); return i < 0 ? 999 : i; };
      return plan.map((sp, i) => ({ sp, i }))
        .sort((a, b) => (a.sp.level - b.sp.level) || (sira(a.sp.type) - sira(b.sp.type)) || (a.i - b.i))
        .map((x) => x.sp);
    },
    gorevKademe(id, rng) {
      const th = Number(this.cat(id).skill) || 1, f = Math.floor(th);
      return Math.max(1, Math.min(Bilsem.TOP || 3, f + (rng.next() < th - f ? 1 : 0)));
    },
    /* Günün görevi: az çalışılan ve zorlanılan kategoriler daha sık gelir. Tekrar zamanı gelen türler (planlı tekrar)
       önce yerleşir: n sorunun en çok %60'ı (5 soruda 3; 2026-12-09'a kadar %40), `tekrar: true` işaretli.
       Sonra (5 ve daha uzun görevde) bir yer doğruya dönüşe (donusAday, `donus: true`); dönüş yoksa en az bir kez çözülmüş
       türler arasında en uzun süredir görülmeyene ayrılır
       (rapor M-03: doğru yapılan türe de geri dönülsün); 7 günden eskiyse `uzun: true` işaretli.
       Kalan yerler ağırlıklı çekilir: son cevaplarda zorlanılan tür 4 kata kadar sık gelir. Kademe: gorevKademe. */
    dailyPlan(rng, n) {
      const due = this.dueReviews().slice(0, Math.max(1, Math.floor(n * 0.6)));
      const plan0 = due.map((id) => ({ type: id, level: this.gorevKademe(id, rng), tekrar: true }));
      /* Bir yer doğruya dönüşe ayrılır (vadesi gelen tür varsa); yoksa en uzun süredir görülmeyen türe. */
      const dId = n >= 5 && plan0.length < n ? this.donusAday(null, due) : null;
      if (dId) plan0.push({ type: dId, level: this.gorevKademe(dId, rng), donus: true });
      else if (n >= 5 && plan0.length < n) {
        const last = this.lastSeen();
        const aday = rng.shuffle(Bilsem.CATS.map((c) => c.id).filter((id) => due.indexOf(id) < 0 && (this.data.cats[id] || {}).seen > 0))
          .sort((a, b) => last[a] - last[b]);
        if (aday.length) {
          const id = aday[0], sp = { type: id, level: this.gorevKademe(id, rng) };
          if (Date.now() - last[id] >= UZUN_GUN * 86400000) sp.uzun = true;
          plan0.push(sp);
        }
      }
      const pool = Bilsem.CATS.filter((c) => !plan0.some((p) => p.type === c.id)).map((c) => {
        const s = this.cat(c.id);
        const recent = s.recent.slice(-10);
        const acc = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 0.5;
        return { id: c.id, w: (1 + (1 - acc) * 6 + (s.seen < 5 ? 1 : 0)) * (c.core ? 2 : 1) };   // asıl konular iki kat ağırlıklı
      });
      const plan = plan0;
      while (plan.length < n && pool.length) {
        let r = rng.next() * pool.reduce((a, p) => a + p.w, 0), i = 0;
        while (i < pool.length - 1 && r >= pool[i].w) { r -= pool[i].w; i++; }
        const p = pool.splice(i, 1)[0];
        plan.push({ type: p.id, level: this.gorevKademe(p.id, rng) });
      }
      return plan;
    },
  };

  /* Deneme sınavı planı (saf: rastgele sayı üreteci dışarıdan gelir).
     Kademe sıraya göre: ilk %20 Kolay, sonraki %40 Orta, son %40 Zor. */
  /* Yol durağının işi ve anahtarı */
  function yolYap(kind, id, amac) { return { kind: kind, id: id, amac: amac, key: kind + ':' + id + ':' + amac }; }
  function yolIs(key) { const p = String(key).split(':'); return yolYap(p[0], p[1] || '', p[2] || ''); }
  function examLevel(k, n) { return k * 5 < n ? 1 : k * 5 < n * 3 ? 2 : 3; }
  /* Konu seçimi: asıl (core) konular yaklaşık iki kat sık gelir. n yeterliyse her asıl konu bir kez garantidir;
     kalan yerler torbadan çekilir (asıl konu 2, diğerleri 1 kopya; garanti edilen kopyalar torbadan düşülür).
     Art arda aynı konu gelmez. */
  function examCats(rng, n, last) {
    const core = Bilsem.CATS.filter((c) => c.core).map((c) => c.id), all = Bilsem.CATS.map((c) => c.id);
    const diger = all.filter((id) => core.indexOf(id) < 0), k = Math.round(n / 5);
    /* Kısa deneme (asıl konuların hepsine, yanında beşte bir yer kalmıyorsa; Sinan onayı 2026-12-09: 20 soruda 16 + 4):
       soruların beşte biri asıl olmayan türlerden. İki grupta da en uzun süredir görülmeyen türler önce gelir
       (last: tür → son cevap zamanı, Store.lastSeen); eşitlikte ve last yoksa rastgele. */
    const eski = (ids, m) => {
      const s = rng.shuffle(ids);
      if (last) s.sort((a, b) => (last[a] || 0) - (last[b] || 0));   // sıralama kararlı: eşitler karışık kalır
      return s.slice(0, m);
    };
    const kisa = n - core.length < k;
    const picks = kisa ? eski(core, n - k).concat(eski(diger, k)) : core.slice();
    let rest = kisa ? [] : rng.shuffle(all);
    while (picks.length < n) {
      if (!rest.length) rest = rng.shuffle(all.concat(core));
      picks.push(rest.pop());
    }
    let seq = null;
    for (let t = 0; t < 200; t++) {
      seq = rng.shuffle(picks);
      if (seq.every((id, i) => !i || id !== seq[i - 1])) return seq;
    }
    return seq;
  }

  Bilsem.Store = Store;
  Bilsem.Exam = { examLevel: examLevel, examCats: examCats };
  Bilsem.StoreUtil = { GUN_DK: GUN_DK, YALNIZ_DENEME: true, IKI_PROGRAM: true, IKI_GUN_N: IKI_GUN_N, TELAFI_MAX: TELAFI_MAX, TELAFI_TUR: TELAFI_TUR, telafiSpecs: telafiSpecs, TEKRAR_GUN: TEKRAR_GUN, DONUS_ILK: DONUS_ILK, DONUS_SONRA: DONUS_SONRA, HAFTA_HEDEF: HAFTA_HEDEF, BILET_HER: BILET_HER, DENEME_ILK_GUN: DENEME_ILK_GUN, DENEME_ARA: DENEME_ARA, DENEME_UZAK: DENEME_UZAK, PROVA_GUN: PROVA_GUN, PROVA_N: PROVA_N, PROVA_ZAYIF: PROVA_ZAYIF, SON_GUN: SON_GUN, KARISIK_TAC: KARISIK_TAC, KARISIK_USTA: KARISIK_USTA, gunFark: gunFark, UZUN_GUN: UZUN_GUN, weekStart: weekStart, weekCount: weekCount, weeksMet: weeksMet, tekrarDue: tekrarDue, dayKey: dayKey, addDays: addDays, starsFor: starsFor, catTotal: catTotal, nextSkill: nextSkill, streak: streak, migrate: migrate, blank: blank, normalizeSpan: normalizeSpan, parse: parse, merge: merge, OLAY_MAX: OLAY_MAX, OLAY_GUN: OLAY_GUN, olayDuzen: olayDuzen, ikiBlank: ikiBlank, normIki: normIki, ikiBirles: ikiBirles };

  if (typeof module !== 'undefined') module.exports = Bilsem;
})(typeof window !== 'undefined' ? window : globalThis);
