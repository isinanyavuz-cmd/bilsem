// Soru denetim paneli (denetim.html): her tür ve kademede sabit, tekrarsız soru listesi çıkıyor mu?
const test = require('node:test');
const assert = require('node:assert');
const B = require('./load.js');

const el = { innerHTML: '', addEventListener() {} };
global.window = globalThis;
global.addEventListener = () => {};
global.dispatchEvent = () => {};
global.location = { hash: '' };
global.localStorage = { getItem: () => null, setItem() {} };
global.document = { getElementById: (id) => (id === 'den' ? el : null), addEventListener() {}, body: { insertAdjacentHTML() {} }, activeElement: { tagName: 'BODY' } };
require('../js/denetim.js');
const D = B.Denetim;

test('ana sayfa bütün bölümleri listeler', () => {
  B.CATS.forEach((c) => assert.ok(el.innerHTML.includes('href="#' + c.id + '-1-1"'), c.id));
});

test('her tür ve kademede ' + D.PER + ' farklı soru, aynı tohum aynı soru', () => {
  B.CATS.forEach((c) => B.LEVELS.forEach((lv) => {
    const a = D.list(c.id, lv);
    assert.strictEqual(a.length, D.PER, c.id + ' ' + lv);
    assert.strictEqual(new Set(a.map((x) => x.iz)).size, a.length, c.id + ' ' + lv + ' tekrar');
    const q = B.generate(c.id, lv, new B.RNG(a[3].seed));
    assert.strictEqual(B.denetimIz(q), a[3].iz, c.id + ' ' + lv + ' tohum');
  }));
});
