/* Soru denetim paneli (denetim.html).
 *
 * Her tür ve kademe için sabit tohumlarla sıralı bir soru listesi üretilir; böylece "pattern · Orta · 7"
 * her açılışta aynı sorudur (üreteç kodu değişmedikçe). Her soruda doğru şık yeşil görünür; veli
 * "Sorun yok", "Kaldır" ya da "Düzelt" (not) kararı verir.
 *
 * Panel yalnızca yönetici girişiyle açılır (denetim-bulut.js). Kararlar bu tarayıcıya (localStorage) ve hemen
 * Firestore'daki "denetim" koleksiyonuna yazılır; önceki kararlar oradan yüklenir. "Dışa aktar" düğmesi kararları JSON verir.
 *
 * Her kararın "iz" alanı sorunun içerik kimliğidir: Bilsem.qKey(q) (çeldiriciler hariç) üzerinden kısa bir
 * özet. Kaldırılan soruları oyunda elemek için üreteç sonrası aynı izi hesaplayıp kara listede olanı
 * atlamak yeter (Bilsem.denetimIz); bu aşamada oyuna bağlı değildir.
 */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes;
  const PER = 20;                       // her tür + kademe için denetlenecek soru sayısı
  const KEY = 'bilsem.denetim.v1';
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const KARAR = { uygun: 'Sorun yok', kaldir: 'Kaldırılacak', duzelt: 'Düzeltilecek' };

  /* ---------- kimlik ve tohum ---------- */
  function fnv(str, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const hex = (n) => ('0000000' + n.toString(16)).slice(-8);
  B.denetimIz = function (q) { const k = B.qKey(q); return hex(fnv(k, 2166136261)) + hex(fnv(k, 0x9747b28c)); };

  /* (tür, kademe) için ilk PER farklı soru. Aynı içerik (qKey) tekrar gelirse atlanır. */
  const lists = {};
  function list(cat, lv) {
    const id = cat + '-' + lv;
    if (lists[id]) return lists[id];
    const out = [], seen = new Set();
    for (let s = 1; out.length < PER && s < PER * 6; s++) {
      const seed = fnv(cat + '|' + lv + '|' + s, 2166136261);
      let q;
      try { q = B.generate(cat, lv, new B.RNG(seed)); } catch (e) { continue; }
      const k = B.qKey(q);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ q: q, seed: seed, iz: B.denetimIz(q) });
    }
    return (lists[id] = out);
  }

  /* ---------- kararlar ---------- */
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
  const listeners = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* dolu */ } }
  const plain = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
  let izin = false;   // karar yalnızca yönetici girişiyle verilir (denetim-bulut.js açar)
  function setKarar(cat, lv, n, karar, not) {
    if (!izin) return null;
    const it = list(cat, lv)[n - 1], id = cat + '-' + lv + '-' + n;
    const old = store[id] || {};
    const rec = {
      id: id, tur: cat, kademe: lv, no: n, tohum: it.seed, iz: it.iz, soru: plain(it.q.prompt),
      karar: karar, not: not != null ? not : (old.not || ''), at: new Date().toISOString(),
    };
    if (!rec.karar && !rec.not) rec.karar = '';
    store[id] = rec;
    save();
    listeners.forEach((f) => f(rec));
    return rec;
  }
  /* Buluttan gelen kayıtları birleştirir: aynı soru için yeni olan kazanır. */
  function merge(recs) {
    let changed = 0;
    recs.forEach((r) => {
      if (!r || !r.id) return;
      const old = store[r.id];
      if (!old || (r.at || '') > (old.at || '')) { store[r.id] = r; changed++; }
    });
    if (changed) { save(); render(); }
    return changed;
  }

  /* ---------- görünüm ---------- */
  const el = document.getElementById('den');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let cloud = { text: 'Kararlar bu cihazda saklanıyor.', ok: false };

  function parse() {
    const m = /^#([a-z]+)(?:-(\d)(?:-(\d+))?)?$/.exec(location.hash);
    if (!m || !B.catById(m[1])) return null;
    const lv = Math.min(Math.max(Number(m[2] || 1), 1), B.TOP);
    return { cat: m[1], lv: lv, n: Math.min(Math.max(Number(m[3] || 1), 1), PER) };
  }
  function stats(cat, lv) {
    const r = { done: 0, kaldir: 0, duzelt: 0 };
    Object.keys(store).forEach((k) => {
      const x = store[k];
      if (x.tur !== cat || (lv && x.kademe !== lv) || !x.karar || x.no > PER) return;
      r.done++;
      if (x.karar === 'kaldir') r.kaldir++;
      if (x.karar === 'duzelt') r.duzelt++;
    });
    return r;
  }
  function badges(s) {
    return (s.kaldir ? '<span class="dn-b dn-kaldir">' + s.kaldir + ' kaldır</span>' : '') +
      (s.duzelt ? '<span class="dn-b dn-duzelt">' + s.duzelt + ' düzelt</span>' : '');
  }

  function home() {
    const total = B.CATS.length * B.LEVELS.length * PER;
    const all = Object.keys(store).map((k) => store[k]).filter((x) => x.karar);
    const notes = all.filter((x) => x.karar !== 'uygun').sort((a, b) => a.id.localeCompare(b.id, 'tr'));
    let html = '<main class="dn"><header class="dn-top"><h1>Soru denetimi</h1>' +
      '<p class="dn-sub">Bir bölüm seç. Her soruda doğru şık yeşil görünür. Sorun yoksa geç; değilse kaldır ya da ne düzeltilmeli yaz.</p>' +
      '<p class="dn-cloud' + (cloud.ok ? ' ok' : '') + '">' + esc(cloud.text) + '</p>' +
      '<p class="dn-sum"><b>' + all.length + '</b> / ' + total + ' soru denetlendi' + badges({ kaldir: all.filter((x) => x.karar === 'kaldir').length, duzelt: all.filter((x) => x.karar === 'duzelt').length }) + '</p></header>';
    B.AREAS.forEach((a) => {
      const cats = B.CATS.filter((c) => c.area === a.id);
      if (!cats.length) return;
      html += '<section class="dn-area" style="--area: var(--a-' + a.id + ')"><h2>' + esc(a.name) + '</h2><div class="dn-cats">' +
        cats.map((c) => {
          const s = stats(c.id);
          return '<a class="dn-cat" href="#' + c.id + '-1-1"><b>' + esc(c.name) + (c.core ? ' <small>asıl</small>' : '') + '</b>' +
            '<span class="dn-prog"><i style="width:' + Math.round(100 * s.done / (PER * B.LEVELS.length)) + '%"></i></span>' +
            '<span class="dn-meta">' + s.done + ' / ' + PER * B.LEVELS.length + badges(s) + '</span></a>';
        }).join('') + '</div></section>';
    });
    html += '<section class="dn-card"><h2>Kararları dışa aktar</h2>' +
      '<p class="dn-sub">Kararlar zaten bulutta. İstersen kopyalayıp sohbete yapıştır ya da dosya olarak indir.</p>' +
      '<div class="dn-row"><button type="button" class="btn btn-sun" data-act="copy">Kararları kopyala</button>' +
      '<button type="button" class="btn btn-ghost" data-act="download">Dosya indir (JSON)</button></div>' +
      (notes.length ? '<h3>Kaldır / düzelt listesi</h3><ul class="dn-list">' + notes.map((x) =>
        '<li><a href="#' + x.id + '">' + esc((B.catById(x.tur) || {}).name || x.tur) + ' · ' + B.LEVEL_NAMES[x.kademe] + ' · ' + x.no + '</a> ' +
        '<span class="dn-b dn-' + x.karar + '">' + KARAR[x.karar] + '</span>' + (x.not ? '<br><span class="dn-not">' + esc(x.not) + '</span>' : '') + '</li>').join('') + '</ul>' : '') +
      '</section></main>';
    el.innerHTML = html;
  }

  function question(p) {
    const cat = B.catById(p.cat), items = list(p.cat, p.lv), max = items.length;
    if (p.n > max) p.n = max;
    const it = items[p.n - 1], q = it.q, id = p.cat + '-' + p.lv + '-' + p.n, rec = store[id] || {};
    const lvTabs = B.LEVELS.map((l) => '<a class="dn-tab' + (l === p.lv ? ' on' : '') + '" href="#' + p.cat + '-' + l + '-1">' +
      B.LEVEL_NAMES[l] + ' <small>' + stats(p.cat, l).done + '/' + PER + '</small></a>').join('');
    const dots = items.map((_, i) => {
      const r = store[p.cat + '-' + p.lv + '-' + (i + 1)];
      return '<a class="dn-dot' + (i + 1 === p.n ? ' on' : '') + (r && r.karar ? ' k-' + r.karar : '') + '" href="#' + p.cat + '-' + p.lv + '-' + (i + 1) + '" aria-label="Soru ' + (i + 1) + '">' + (i + 1) + '</a>';
    }).join('');
    const opts = '<div class="opts opts-' + q.options.length + (q.layout === 'wide' ? ' opts-wide' : '') + '">' +
      q.options.map((o, i) => '<div class="opt' + (i === q.answer ? ' ok' : ' dim') + '"><span class="opt-letter">' + LETTERS[i] + '</span>' + o.html + '</div>').join('') + '</div>';
    el.innerHTML = '<main class="dn dn-q" style="--area: var(--a-' + cat.area + ')">' +
      '<header class="dn-bar"><a class="btn btn-ghost dn-back" href="#">Bölümler</a>' +
      '<div class="dn-title"><b>' + esc(cat.name) + '</b><small>Soru ' + p.n + ' / ' + max + '</small></div></header>' +
      '<nav class="dn-tabs">' + lvTabs + '</nav><nav class="dn-dots">' + dots + '</nav>' +
      '<p class="dn-id">Kimlik: <code>' + id + '</code> · tohum <code>' + it.seed + '</code> · iz <code>' + it.iz + '</code>' +
'</p>' +
      (rec.karar ? '<p class="dn-prev"><span class="dn-b dn-' + rec.karar + '">' + KARAR[rec.karar] + '</span> Önceki karar · ' + esc(tarih(rec.at)) +
        (rec.not ? '<br><span class="dn-not">Not: ' + esc(rec.not) + '</span>' : '') + '</p>' : '') +
      '<section class="quiz dn-quiz' + (p.cat === 'cubes' ? ' quiz-cubes' : '') + '">' +
      '<div class="q-prompt"><h1>' + q.prompt + '</h1></div>' +
      (q.memo ? '<p class="dn-memo">Önce bu resim ' + q.memo.seconds + ' saniye gösterilir:</p><div class="paper stem">' + q.memo.html + '</div><p class="dn-memo">Sonra soru:</p>' : '') +
      (q.stem ? '<div class="paper stem">' + q.stem + '</div>' : '') + opts +
      '<p class="tip"><b>Doğru cevap ' + LETTERS[q.answer] + '.</b> ' + q.explain + '</p></section>' +
      '<section class="dn-card dn-act">' +
      '<div class="dn-row"><button type="button" class="btn btn-ghost" data-act="prev"' + (p.n <= 1 ? ' disabled' : '') + '>‹ Önceki</button>' +
      '<button type="button" class="btn ' + (rec.karar === 'uygun' ? 'btn-good' : 'btn-sun') + '" data-act="ok">Sorun yok, sonraki ›</button>' +
      '<button type="button" class="btn btn-ghost" data-act="next"' + (p.n >= max ? ' disabled' : '') + '>Atla ›</button></div>' +
      '<label class="dn-lbl" for="dn-not">Düzelt: ne yanlış, nasıl olmalı?</label>' +
      '<textarea id="dn-not" rows="3" placeholder="Örnek: B şıkkı da doğru sayılabilir; açıklama karışık.">' + esc(rec.not || '') + '</textarea>' +
      '<div class="dn-row"><button type="button" class="btn btn-sun" data-act="fix">Düzelt notunu kaydet</button>' +
      (rec.karar === 'kaldir'
        ? '<button type="button" class="btn btn-ghost" data-act="undo">Kaldırmayı geri al</button>'
        : '<button type="button" class="btn btn-bad" data-act="remove">Bu soruyu kaldır</button>') + '</div>' +
      '<p class="dn-saved" id="dn-saved" aria-live="polite"></p></section></main>';
  }

  let shown = null;   // ekranda görünen sorunun kimliği (ana sayfada null)
  function render() {
    const p = parse(), id = p ? p.cat + '-' + p.lv + '-' + p.n : null;
    const ta = document.getElementById('dn-not');
    // yazarken buluttan gelen güncelleme yazılanı silmesin; başka soruya geçişte ise mutlaka yeniden çiz
    if (ta && document.activeElement === ta && id === shown) return;
    if (p) question(p); else home();
    shown = p ? p.cat + '-' + p.lv + '-' + p.n : null;   // question() n'yi listedeki son soruya kırpabilir
  }

  function tarih(iso) {
    const d = new Date(iso || '');
    return isNaN(d) ? '' : d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  }
  function go(p, n) { location.hash = '#' + p.cat + '-' + p.lv + '-' + n; }
  function flash(t) { const s = document.getElementById('dn-saved'); if (s) s.textContent = t; }

  function exportJson() {
    const recs = Object.keys(store).map((k) => store[k]).filter((x) => x.karar || x.not).sort((a, b) => a.id.localeCompare(b.id, 'tr'));
    return JSON.stringify({ surum: 1, tarih: new Date().toISOString(), kararlar: recs }, null, 2);
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act, p = parse();
    if (act === 'copy') {
      const t = exportJson();
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
        () => { b.textContent = 'Kopyalandı'; },
        () => { const w = document.createElement('textarea'); w.value = t; document.body.appendChild(w); w.select(); try { document.execCommand('copy'); b.textContent = 'Kopyalandı'; } catch (x) { /* elle */ } w.remove(); });
      return;
    }
    if (act === 'download') {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([exportJson()], { type: 'application/json' }));
      a.download = 'denetim-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      return;
    }
    if (!p) return;
    const max = list(p.cat, p.lv).length, note = (document.getElementById('dn-not') || {}).value || '';
    if (act === 'prev' && p.n > 1) go(p, p.n - 1);
    else if (act === 'next' && p.n < max) go(p, p.n + 1);
    else if (act === 'ok') {
      setKarar(p.cat, p.lv, p.n, note.trim() ? 'duzelt' : 'uygun', note.trim());
      if (p.n < max) go(p, p.n + 1); else render();
    } else if (act === 'remove') { setKarar(p.cat, p.lv, p.n, 'kaldir', note.trim()); if (p.n < max) go(p, p.n + 1); else render(); }
    else if (act === 'undo') { setKarar(p.cat, p.lv, p.n, note.trim() ? 'duzelt' : '', note.trim()); render(); }
    else if (act === 'fix') {
      if (!note.trim()) { flash('Önce ne düzeltilmesi gerektiğini yaz.'); return; }
      const old = store[p.cat + '-' + p.lv + '-' + p.n];
      setKarar(p.cat, p.lv, p.n, old && old.karar === 'kaldir' ? 'kaldir' : 'duzelt', note.trim());
      render();
      flash('Not kaydedildi.');
    }
  });
  document.addEventListener('keydown', (e) => {
    const p = parse();
    if (!p || /TEXTAREA|INPUT/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowLeft' && p.n > 1) go(p, p.n - 1);
    if (e.key === 'ArrowRight' && p.n < list(p.cat, p.lv).length) go(p, p.n + 1);
  });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

  document.body.insertAdjacentHTML('afterbegin', S.defs());
  render();

  /* denetim-bulut.js bu arayüzü kullanır */
  B.Denetim = {
    all: () => Object.keys(store).map((k) => store[k]),
    merge: merge,
    onChange: (f) => listeners.push(f),
    izin: (v) => { izin = !!v; },
    status: (text, ok) => { cloud = { text: text, ok: !!ok }; if (!parse()) render(); },
    list: list,
    PER: PER,
  };
  root.dispatchEvent && root.dispatchEvent(new Event('denetim:hazir'));
})(typeof window !== 'undefined' ? window : globalThis);
