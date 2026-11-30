#!/usr/bin/env node
// Yerel klasörün GitHub ile ve öbür bilgisayarlarla eşit olup olmadığını denetler.
//
//   node tools/sync-kontrol.js              bakar, özetler, bu bilgisayarın durumunu paylaşır
//   node tools/sync-kontrol.js --cek        ayrıca güvenliyse çeker (yalnızca fast-forward)
//   node tools/sync-kontrol.js --yayinlama  bu bilgisayarın durumunu GitHub'a yazmaz
//
// Bilgisayarlar birbirini git üzerinden görür: her çalıştırmada bu bilgisayarın adı, açık dalı,
// son commit'i, commit edilmemiş ve push edilmemiş işi `sync-durum` dalına `<bilgisayar>.json`
// olarak yazılır (main'e dokunulmaz). Betik öbür bilgisayarların dosyalarını okuyup farkı özetler.
//
// "Güvenli çekme" demek: commit edilmemiş değişiklik yok ve yerelde uzakta olmayan commit yok.
// Betik kodu hiçbir zaman push etmez, birleştirme (merge) ya da rebase yapmaz. Tek push'u
// `sync-durum` dalındaki durum dosyasıdır.
// Çıkış kodu: 0 her şey eşit, 1 dikkat isteyen bir durum var, 2 git hatası.
'use strict';

const { execFileSync } = require('child_process');
const os = require('os');
const path = require('path');

const KOK = path.resolve(__dirname, '..');
const ANA = 'main';
const UZAK = 'origin';
const DURUM_DALI = 'sync-durum';
const CEK = process.argv.includes('--cek');
const YAYINLA = !process.argv.includes('--yayinlama');

// Bilinen bilgisayarlar. Listede olmayan bilgisayar kendi adıyla görünür.
const BILGISAYARLAR = {
  earendel: 'iş bilgisayarı',
};

function git(args, { sessiz = false, girdi, ortam } = {}) {
  try {
    return execFileSync('git', args, {
      cwd: KOK,
      encoding: 'utf8',
      input: girdi,
      env: ortam ? { ...process.env, ...ortam } : process.env,
      stdio: [girdi === undefined ? 'ignore' : 'pipe', 'pipe', sessiz ? 'ignore' : 'pipe'],
    }).trimEnd(); // baştaki boşluk korunur: `git status --porcelain` satırları boşlukla başlayabilir
  } catch (e) {
    if (sessiz) return null;
    throw e;
  }
}

function sayilar(sol, sag) {
  // sol...sag için { onde: solda olup sağda olmayan, geride: sağda olup solda olmayan }
  const cikti = git(['rev-list', '--left-right', '--count', `${sol}...${sag}`], { sessiz: true });
  if (!cikti) return null;
  const [onde, geride] = cikti.split(/\s+/).map(Number);
  return { onde, geride };
}

function durumMetni(ad, s, uzakAd) {
  if (!s) return `${ad}: ${uzakAd} ile karşılaştırılamadı`;
  if (!s.onde && !s.geride) return `${ad}: ${uzakAd} ile eşit`;
  const parca = [];
  if (s.geride) parca.push(`${s.geride} commit geride`);
  if (s.onde) parca.push(`${s.onde} commit önde (push edilmemiş)`);
  return `${ad}: ${uzakAd} ile karşılaştırınca ${parca.join(', ')}`;
}

function makineAdi(host) {
  const etiket = BILGISAYARLAR[host.toLowerCase()];
  return etiket ? `${etiket} (${host})` : host;
}

function sure(iso) {
  const dk = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (!Number.isFinite(dk)) return 'bilinmeyen zamanda';
  if (dk < 2) return 'az önce';
  if (dk < 60) return `${dk} dakika önce`;
  if (dk < 48 * 60) return `${Math.round(dk / 60)} saat önce`;
  return `${Math.round(dk / 1440)} gün önce`;
}

const uyarilar = [];
const yapilanlar = [];

try {
  git(['rev-parse', '--git-dir']);
} catch {
  console.error('Bu klasör bir git deposu değil: ' + KOK);
  process.exit(2);
}

const HOST = os.hostname();
console.log(`Bilgisayar: ${makineAdi(HOST)}`);
console.log(`Depo: ${KOK}`);
console.log('GitHub ile karşılaştırılıyor (git fetch)…');
try {
  git(['fetch', '--prune', UZAK]);
} catch (e) {
  console.error('git fetch başarısız oldu; internet bağlantısını ya da GitHub girişini kontrol edin.');
  console.error(String(e.stderr || e.message).trim());
  process.exit(2);
}

// --- Bu bilgisayarın durumu -------------------------------------------------

const porselen = git(['status', '--porcelain']);
const satirlar = porselen ? porselen.split('\n') : [];
const izlenen = satirlar.filter((s) => !s.startsWith('??'));
const izlenmeyen = satirlar.filter((s) => s.startsWith('??'));

const dal = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const ust = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}'], { sessiz: true });

console.log('');
console.log(`Açık dal: ${dal}${ust ? ` (takip ettiği: ${ust})` : ' (uzakta karşılığı yok)'}`);

let dalSay = null;
if (ust) {
  dalSay = sayilar('HEAD', '@{u}');
  console.log('  ' + durumMetni(dal, dalSay, ust));
}

let anaSay = null;
if (git(['rev-parse', '--verify', '--quiet', `refs/heads/${ANA}`], { sessiz: true })) {
  anaSay = sayilar(ANA, `${UZAK}/${ANA}`);
  if (dal !== ANA) console.log('  ' + durumMetni(ANA, anaSay, `${UZAK}/${ANA}`));
}

if (izlenen.length) {
  console.log(`  Commit edilmemiş değişiklik: ${izlenen.length} dosya`);
  for (const s of izlenen.slice(0, 10)) console.log('    ' + s);
  if (izlenen.length > 10) console.log(`    … ve ${izlenen.length - 10} dosya daha`);
  uyarilar.push('Bu bilgisayarda commit edilmemiş değişiklikler var.');
}
if (izlenmeyen.length) {
  console.log(`  Git'e eklenmemiş yeni dosya: ${izlenmeyen.length}`);
  for (const s of izlenmeyen.slice(0, 10)) console.log('    ' + s.slice(3));
}

// Push edilmemiş yerel dallar
const dallar = git(['for-each-ref', '--format=%(refname:short)|%(upstream:short)', 'refs/heads'])
  .split('\n')
  .filter(Boolean)
  .map((s) => {
    const [ad, takip] = s.split('|');
    return { ad, takip };
  })
  .filter((d) => d.ad !== DURUM_DALI);
const pushsuz = [];
for (const d of dallar) {
  if (d.takip) {
    const s = sayilar(d.ad, d.takip);
    if (s && s.onde) pushsuz.push({ dal: d.ad, commit: s.onde, metin: `${d.ad}: ${s.onde} commit ${d.takip} dalında yok` });
  } else {
    const s = sayilar(d.ad, `${UZAK}/${ANA}`);
    if (s && s.onde) {
      pushsuz.push({ dal: d.ad, commit: s.onde, metin: `${d.ad}: uzakta karşılığı yok, ${s.onde} commit ${UZAK}/${ANA} dalında yok` });
    }
  }
}
if (pushsuz.length) {
  console.log('');
  console.log('Push edilmemiş commit taşıyan yerel dallar:');
  for (const p of pushsuz) console.log('  ' + p.metin);
  uyarilar.push('Bu bilgisayarda push edilmemiş commitler var; gerekiyorsa elle push edin.');
}

// --- Güvenliyse çek ---------------------------------------------------------

const temizMi = izlenen.length === 0;
if (dalSay && dalSay.geride) {
  if (CEK && temizMi && !dalSay.onde) {
    git(['merge', '--ff-only', '@{u}']);
    yapilanlar.push(`${dal} dalı ${dalSay.geride} commit ileri alındı (fast-forward).`);
    dalSay = { onde: 0, geride: 0 };
  } else if (CEK && !temizMi) {
    uyarilar.push(`${dal} geride ama commit edilmemiş değişiklik olduğu için çekilmedi.`);
  } else if (CEK && dalSay.onde) {
    uyarilar.push(`${dal} hem önde hem geride (ayrışmış); elle birleştirilmesi gerekiyor.`);
  } else {
    uyarilar.push(`${dal} ${dalSay.geride} commit geride; çekmek için: node tools/sync-kontrol.js --cek`);
  }
}
if (dal !== ANA && anaSay && anaSay.geride) {
  if (CEK && !anaSay.onde) {
    // Açık dal değilse çalışma klasörüne dokunmadan ileri alınır.
    git(['fetch', UZAK, `${ANA}:${ANA}`]);
    yapilanlar.push(`${ANA} dalı ${anaSay.geride} commit ileri alındı (çalışma klasörüne dokunulmadan).`);
    anaSay = { onde: anaSay.onde, geride: 0 };
  } else if (CEK && anaSay.onde) {
    uyarilar.push(`${ANA} hem önde hem geride (ayrışmış); elle birleştirilmesi gerekiyor.`);
  } else {
    uyarilar.push(`${ANA} ${anaSay.geride} commit geride; çekmek için: node tools/sync-kontrol.js --cek`);
  }
}

// --- Durumu paylaş ----------------------------------------------------------

const dosyaAdi = HOST.toLowerCase().replace(/[^a-z0-9._-]/g, '_') + '.json';
const benim = {
  bilgisayar: HOST,
  klasor: KOK,
  zaman: new Date().toISOString(),
  dal,
  commit: git(['rev-parse', 'HEAD']),
  commitMesaji: git(['log', '-1', '--format=%s']),
  takipEttigi: ust || null,
  dalFarki: dalSay,
  anaCommit: git(['rev-parse', '--verify', '--quiet', `refs/heads/${ANA}`], { sessiz: true }),
  anaFarki: anaSay,
  commitEdilmemis: izlenen.map((s) => s.slice(3)),
  eklenmemis: izlenmeyen.length,
  pushEdilmemis: pushsuz.map(({ dal: d, commit }) => ({ dal: d, commit })),
};

function durumuYaz() {
  const kimlik = {
    GIT_AUTHOR_NAME: 'sync-kontrol',
    GIT_AUTHOR_EMAIL: 'sync-kontrol@localhost',
    GIT_COMMITTER_NAME: 'sync-kontrol',
    GIT_COMMITTER_EMAIL: 'sync-kontrol@localhost',
  };
  for (let deneme = 0; deneme < 3; deneme++) {
    const ust = git(['rev-parse', '--verify', '--quiet', `refs/remotes/${UZAK}/${DURUM_DALI}`], { sessiz: true });
    const girdiler = ust
      ? git(['ls-tree', ust]).split('\n').filter((s) => s && !s.endsWith('\t' + dosyaAdi))
      : [];
    const blob = git(['hash-object', '-w', '--stdin'], { girdi: JSON.stringify(benim, null, 2) + '\n' });
    girdiler.push(`100644 blob ${blob}\t${dosyaAdi}`);
    const agac = git(['mktree'], { girdi: girdiler.join('\n') + '\n' });
    const commit = git(
      ['commit-tree', agac, ...(ust ? ['-p', ust] : []), '-m', `${HOST} durumu`],
      { ortam: kimlik }
    );
    try {
      git(['push', '--quiet', UZAK, `${commit}:refs/heads/${DURUM_DALI}`]);
      git(['update-ref', `refs/remotes/${UZAK}/${DURUM_DALI}`, commit]);
      return true;
    } catch {
      // Başka bilgisayar aynı anda yazdıysa dalı tazeleyip yeniden dene.
      git(['fetch', '--quiet', UZAK, `+refs/heads/${DURUM_DALI}:refs/remotes/${UZAK}/${DURUM_DALI}`], { sessiz: true });
    }
  }
  return false;
}

if (YAYINLA) {
  if (durumuYaz()) yapilanlar.push(`Bu bilgisayarın durumu ${DURUM_DALI} dalına yazıldı.`);
  else uyarilar.push(`Bu bilgisayarın durumu ${DURUM_DALI} dalına yazılamadı.`);
}

// --- Öbür bilgisayarlar -----------------------------------------------------

const durumRef = `refs/remotes/${UZAK}/${DURUM_DALI}`;
const durumDosyalari = git(['ls-tree', '--name-only', durumRef], { sessiz: true });
const obur = [];
for (const ad of (durumDosyalari || '').split('\n').filter((s) => s.endsWith('.json'))) {
  if (ad === dosyaAdi) continue;
  try {
    obur.push(JSON.parse(git(['show', `${durumRef}:${ad}`])));
  } catch {
    /* bozuk dosya: atla */
  }
}

console.log('');
if (!obur.length) {
  console.log('Öbür bilgisayarlar: henüz durum bildiren yok (orada da bu betik bir kez çalıştırılmalı).');
} else {
  console.log('Öbür bilgisayarlar:');
  for (const o of obur.sort((a, b) => String(a.bilgisayar).localeCompare(b.bilgisayar))) {
    console.log(`  ${makineAdi(o.bilgisayar)}, son bildirim ${sure(o.zaman)}`);
    const kisa = String(o.commit || '').slice(0, 7);
    console.log(`    Açık dal: ${o.dal}, son commit ${kisa} "${o.commitMesaji}"`);

    // Onun açık dalındaki commit ile buradaki karşılaştırma
    const bilinen = o.commit && git(['cat-file', '-e', `${o.commit}^{commit}`], { sessiz: true }) !== null;
    if (o.commit === benim.commit) {
      console.log('    Bu bilgisayarla aynı commit üzerinde.');
    } else if (!bilinen) {
      console.log('    Onun son commit\'i GitHub\'da yok (orada push edilmemiş).');
      uyarilar.push(`${makineAdi(o.bilgisayar)}: son commit'i GitHub'a push edilmemiş.`);
    } else {
      const s = sayilar('HEAD', o.commit);
      if (s) {
        const parca = [];
        if (s.geride) parca.push(`orada ${s.geride} commit var, burada yok`);
        if (s.onde) parca.push(`burada ${s.onde} commit var, orada yok`);
        console.log(`    Bu bilgisayarın açık dalıyla farkı: ${parca.join('; ') || 'yok'}.`);
      }
    }

    // Onun main'i GitHub'a göre
    if (o.anaCommit) {
      const s = sayilar(o.anaCommit, `${UZAK}/${ANA}`);
      if (s && s.geride) console.log(`    Oradaki ${ANA} şu anki GitHub'dan ${s.geride} commit geride (orada çekilmeli).`);
      else if (s) console.log(`    Oradaki ${ANA} GitHub ile eşit.`);
    }
    if (o.commitEdilmemis && o.commitEdilmemis.length) {
      console.log(`    Orada commit edilmemiş ${o.commitEdilmemis.length} dosya: ${o.commitEdilmemis.slice(0, 5).join(', ')}${o.commitEdilmemis.length > 5 ? ', …' : ''}`);
      uyarilar.push(`${makineAdi(o.bilgisayar)}: commit edilmemiş değişiklik var.`);
    }
    if (o.pushEdilmemis && o.pushEdilmemis.length) {
      console.log('    Orada push edilmemiş: ' + o.pushEdilmemis.map((p) => `${p.dal} (${p.commit} commit)`).join(', '));
      uyarilar.push(`${makineAdi(o.bilgisayar)}: push edilmemiş commit var.`);
    }
  }
}

console.log('');
for (const y of yapilanlar) console.log('Yapıldı: ' + y);
if (uyarilar.length) {
  console.log('Dikkat:');
  for (const u of uyarilar) console.log('  - ' + u);
  process.exit(1);
}
console.log('Her şey GitHub ile ve öbür bilgisayarlarla eşit.');
