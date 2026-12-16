#!/usr/bin/env node
/* index.html içindeki CSS ve JS adreslerine içerik damgası ekler: js/app.js?v=1a2b3c4d
 * Dosya değişince adresi de değişir; tarayıcı eski kopyayı kullanamaz, sayfayı yenilemek yeter.
 * Ayrıca bütün damgalardan tek bir sürüm kodu üretip <div id="app" data-surum="..."> içine yazar;
 * uygulama bu kodu ana sayfanın altında gösterir.
 *
 *   node tools/surum.js        -> index.html ve denetim.html, yonetici.html, sekiller.html, sekil-deneme.html dosyalarını günceller (her değişiklikten sonra çalıştırılır)
 *   node tools/surum.js yeni "Başlık"   -> js/surum-notlari.js'in en üstüne boş bir sürüm notu ekler (numara bir artar, tarih bugün)
 *
 * Sürüm notları (js/surum-notlari.js) insan için sürüm numarasını ("2.5") taşır; araç onu da
 * <div id="app" data-surum="..." data-surum-no="2.5"> içine yazar ve notların biçimini denetler.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const sha = (text) => crypto.createHash('sha1').update(text).digest('hex');

/* html -> damgaları güncel html */
function stamp(html, read, no) {
  const hashes = [];
  let out = html.replace(/((?:href|src)=")((?:css|js)\/[^"?]+)(?:\?v=[0-9a-f]*)?(")/g, (_, pre, file, post) => {
    const h = sha(read(file).replace(/\r\n/g, '\n')).slice(0, 8);
    hashes.push(h);
    return pre + file + '?v=' + h + post;
  });
  const code = sha(hashes.join('')).slice(0, 7);
  out = out.replace(/<div id="app"[^>]*>/, '<div id="app" data-surum="' + code + '"' + (no ? ' data-surum-no="' + no + '"' : '') + '>');
  return { html: out, code: code, files: hashes.length };
}

/* Sürüm notları dosyasını her seferinde diskten taze okur (require önbelleği yok). */
function notlar() {
  const file = path.join(root, 'js', 'surum-notlari.js');
  const mod = { exports: {} };
  new Function('module', 'globalThis', fs.readFileSync(file, 'utf8'))(mod, {});
  return mod.exports;
}

/* js/surum-notlari.js'in en üstüne doldurulacak boş bir kayıt ekler. */
function yeniNot(baslik) {
  const file = path.join(root, 'js', 'surum-notlari.js');
  const son = notlar().son().no.split('.').map(Number);
  const no = son[0] + '.' + (son[1] + 1);
  const d = new Date(), iki = (x) => String(x).padStart(2, '0');
  const tarih = d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate());
  const kayit = '    {\n      no: \'' + no + '\', tarih: \'' + tarih + '\', baslik: ' + "'" + (baslik || 'BAŞLIK YAZ').replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" + ', pr: [],\n' +
    '      cocuk: [\n        // Enes için kısa maddeler; çocuğa gösterilecek bir şey yoksa boş bırak\n      ],\n' +
    '      veli: [\n        // veli için en az bir madde\n      ]\n    },\n';
  const src = fs.readFileSync(file, 'utf8');
  const at = src.indexOf('const NOTLAR = [\n');
  if (at < 0) throw new Error('js/surum-notlari.js içinde "const NOTLAR = [" bulunamadı');
  const pos = at + 'const NOTLAR = [\n'.length;
  fs.writeFileSync(file, src.slice(0, pos) + kayit + src.slice(pos));
  return no;
}

module.exports = { stamp: stamp, notlar: notlar };

if (require.main === module && process.argv[2] === 'yeni') {
  const no = yeniNot(process.argv.slice(3).join(' '));
  console.log('js/surum-notlari.js: ' + no + ' eklendi. Maddeleri doldur, sonra node tools/surum.js çalıştır.');
} else if (require.main === module) {
  const N = notlar(), sorun = N.denetle();
  if (sorun.length) {
    console.error('Sürüm notlarında sorun var (js/surum-notlari.js):\n - ' + sorun.join('\n - '));
    process.exit(1);
  }
  const no = N.son().no;
  /* Uygulama (index.html) sürüm kodunu taşır; veli sayfaları (denetim.html, yonetici.html) yalnızca damgalanır. */
  ['index.html', 'denetim.html', 'yonetici.html', 'sekiller.html', 'sekil-deneme.html'].forEach((name, i) => {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) return;
    const before = fs.readFileSync(file, 'utf8');
    const res = stamp(before, (f) => fs.readFileSync(path.join(root, f), 'utf8'), i ? null : no);
    if (res.html !== before) fs.writeFileSync(file, res.html);
    console.log((i ? name + ' damgaları' : 'sürüm ' + no + ' · kod ' + res.code) + ' · ' + res.files + ' dosya' + (res.html !== before ? ' · ' + name + ' güncellendi' : ' · değişiklik yok'));
  });
}
