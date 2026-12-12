/* Stil çizimlerinin listesi (şekil deneme paneli): assets/stil/<stil>/ klasörlerini tarar, js/stil-resim.js dosyasını yazar.
   Bir şekil bir stilde ancak bütün renk ve dolgu hâllerinin resmi varsa "çizilmiş" sayılır; kil resimler nesne-<kimlik>.webp.
   Kullanım: node tools/stil-resim.js   (sonra node tools/surum.js) */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const B = require(path.join(root, 'tests', 'load.js'));
const S = B.Shapes;
const STILLER = [
  ['ahsap', 'Ahşap oyuncak'], ['kagit', 'Kâğıt kesme'], ['kece', 'Keçe'], ['kil', 'Kil'], ['bilimsel', 'Bilimsel'], ['editoryal', 'Editoryal'],
];
const dokuYol = path.join(root, 'assets', 'stil', 'doku.json');
const DOKU = fs.existsSync(dokuYol) ? JSON.parse(fs.readFileSync(dokuYol, 'utf8')) : {};
const out = {};
STILLER.forEach(([id, ad]) => {
  const dir = path.join(root, 'assets', 'stil', id);
  const var_ = new Set(fs.existsSync(dir) ? fs.readdirSync(dir) : []);
  const sekil = Object.keys(S.SHAPES).filter((k) => {
    const im = S.SHAPES[k].img;
    if (!im) return false;
    const adlar = (im.renk || S.COLOR_IDS).flatMap((c) => [''].concat(im.dolgu).map((d) => k + '-' + c + (d ? '-' + d : '') + '.webp'));
    return adlar.every((a) => var_.has(a));
  });
  const nesne = Object.keys(S.OBJ).filter((k) => var_.has('nesne-' + k + '.webp'));
  out[id] = { ad: ad, sekil: sekil, nesne: nesne };
  // vektör şekillerin stil kaplaması (tools/stil-doku.py): altı rengin doku karosu varsa doku açık, kenar renkleri doku.json'dan
  if (S.COLOR_IDS.every((c) => var_.has('doku-' + c + '.webp')) && DOKU.kenar && DOKU.kenar[id]) { out[id].doku = true; out[id].kenar = DOKU.kenar[id]; }
});
const js = '/* Stil çizimleri listesi: node tools/stil-resim.js üretir, elle düzenleme. Şekil deneme paneli (sekil-deneme.html) ve deneme modu\n' +
  '   (js/deneme-modu.js) bir şeklin seçilen stilde resmi var mı diye buraya bakar; yoksa düz görünüm çizilir (js/shapes.js RESIM.stil). */\n' +
  '(function (root) {\n  \'use strict\';\n  root.Bilsem.Shapes.RESIM.stiller = ' + JSON.stringify(out, null, 1).replace(/\n\s*/g, ' ') + ';\n' +
  '})(typeof window !== \'undefined\' ? window : globalThis);\n';
fs.writeFileSync(path.join(root, 'js', 'stil-resim.js'), js);
STILLER.forEach(([id]) => console.log(id, out[id].sekil.length, 'şekil,', out[id].nesne.length, 'kil'));
