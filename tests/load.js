// Tüm çekirdek dosyaları tarayıcıdaki sırayla yükler.
require('../js/core.js');
require('../js/shapes.js');
require('../js/nesne.js');
require('../js/sekil-ek.js');
require('../js/gen-visual.js');
require('../js/gen-spatial.js');
require('../js/gen-number.js');
require('../js/gen-attention.js');
require('../js/gen-logic.js');
require('../js/gen-extra.js');
require('../js/gen-sinif3.js');
require('../js/gen-sinif3b.js');
require('../js/gen-bilsem.js');
require('../js/gen-parca.js');
require('../js/ikinci-veri.js');
require('../js/ikinci.js');
require('../js/span.js');
require('../js/seviye.js');
require('../js/analiz.js');
const B = require('../js/store.js');
require('../js/odul.js');
// Günlük program testleri önceki programları (yalnız deneme, Bugünün yolu) dener; ikinci aşama programı
// tests/ikinci-program.test.js'te açılıp denenir. Yayındaki değer js/store.js'te true'dur (aynı test denetler).
B.StoreUtil.IKI_PROGRAM = false;
module.exports = B;
