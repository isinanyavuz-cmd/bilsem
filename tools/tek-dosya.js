#!/usr/bin/env node
/* Uygulamayı tek bir HTML dosyasında toplar (CSS ve JS gömülü).
 *   node tools/tek-dosya.js cikti.html            -> çift tıklayınca açılan tam sayfa
 *   node tools/tek-dosya.js cikti.html --govde    -> yalnızca gövde (bir sayfanın içine gömmek için)
 *   node tools/tek-dosya.js cikti.html --sekilsiz -> şekil resimleri (assets/sekil/) gömülmez; dosya küçük kalır ama
 *                                                    resim şekiller görünmez
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = process.argv[2];
const bodyOnly = process.argv.includes('--govde');
const sekilsiz = process.argv.includes('--sekilsiz');
if (!out) { console.error('Kullanım: node tek-dosya.js <çıktı.html> [--govde]'); process.exit(1); }

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
if (/<script type="module"/.test(html)) console.warn('Not: giriş modülü (js/auth.js) bu tek dosya sürümüne eklenmez; hesap girişi bu sürümde çalışmaz.');
const scripts = Array.from(html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g)).map((m) => m[1]);   // ?v= damgası atılır
const appDiv = (html.match(/<div id="app"[^>]*>/) || ['<div id="app">'])[0] + '</div>';
const js = scripts.map((s) => fs.readFileSync(path.join(root, s), 'utf8').replace(/<\/script/g, '<\\/script')).join('\n');
const fonts = (html.match(/<link rel="stylesheet" href="https:\/\/fonts[^>]+>/) || [''])[0];
const title = (html.match(/<title>[^<]*<\/title>/) || ['<title>BİLSEM Hazırlık</title>'])[0];

// Stil ve betiklerdeki yerel görseller de HTML ile taşınır.
const inlineArt = (source) => source.replace(/(?:\.\.\/)?(assets\/kil\/[\w-]+\.webp)/g, (_, file) =>
  'data:image/webp;base64,' + fs.readFileSync(path.join(root, file)).toString('base64'));
// Şekil resimleri dosya olarak bulunmaz: Bilsem.Shapes.RESIM.gomulu içine data: adresi olarak gömülür (varsayılan açık)
let sekil = '';
if (!sekilsiz) {
  const dir = path.join(root, 'assets/sekil'), gomulu = {};
  if (fs.existsSync(dir)) fs.readdirSync(dir).filter((f) => f.endsWith('.webp')).sort().forEach((f) => {
    gomulu[f] = 'data:image/webp;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64');
  });
  sekil = 'Bilsem.Shapes.RESIM.gomulu = ' + JSON.stringify(gomulu) + ';\n';
}
const core = fonts + '\n<style>\n' + inlineArt(css) + '</style>\n' + appDiv + '\n<script>\n' + inlineArt(js) + '</script>\n' +
  (sekil ? '<script>\n' + sekil + '</script>\n' : '');
const page = bodyOnly
  ? title + '\n<meta name="claude:viewport-fit-sides" content="cover">\n' + core
  : '<!DOCTYPE html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    title + '\n</head>\n<body>\n' + core + '</body>\n</html>\n';

fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, page);
console.log(out + ' yazıldı (' + Math.round(page.length / 1024) + ' KB, ' + scripts.length + ' betik)');
