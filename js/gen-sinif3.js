/* 3. sınıf türleri: Desen Tamamlama, Şeffaf Kâğıt, Küpün Yüzünü Bul, Küp Görünümü, Küp Açılımı.
   Cevaplar kuraldan hesaplanır: küp yönü ve açılım için küp gerçekten yuvarlanır/katlanır. */
(function (root) {
  'use strict';
  const B = root.Bilsem, S = B.Shapes, Q = B.Q, G = S.Grid;
  const r1 = S.r1, PAL = S.COLOR_IDS;
  const nameOf = (id) => S.COLORS[id].name;

  /* ---------- ortak: siyah kareli şeffaf kâğıt çizimi ---------- */
  const blackGrid = (m, x, y, size, glass) => G.draw(m, ['black'], x, y, size, { glass: glass });
  const blackOpt = (m) => ({ html: S.gridSvg(m, ['black'], { glass: true }), key: 'b' + G.key(m) });

  /* ---------- Desen Tamamlama ---------- */
  const sub = (g, r0, c0, h) => g.slice(r0, r0 + h).map((row) => row.slice(c0, c0 + h));
  const randGrid = (rng, n, k) => Array.from({ length: n }, () => Array.from({ length: n }, () => rng.int(1, k)));
  const colorsUsed = (m) => new Set([].concat.apply([], m)).size;

  /* Dört köşe: bir çeyrekten simetriyle tüm desen. mode 'mirror' (aynalama) ya da 'rot' (çeyrek tur). */
  function quarters(q, mode) {
    const h = q.length, N = 2 * h, g = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < h; r++) for (let c = 0; c < h; c++) {
      const v = q[r][c];
      g[r][c] = v;
      if (mode === 'mirror') { g[r][N - 1 - c] = v; g[N - 1 - r][c] = v; g[N - 1 - r][N - 1 - c] = v; }
      else { g[c][N - 1 - r] = v; g[N - 1 - r][N - 1 - c] = v; g[N - 1 - c][r] = v; }
    }
    return g;
  }

  function buildPattern(rng, level) {
    // 1. kademede yalnız 2x2 kalıp vardı: iki renkle 7 farklı desen, turda tekrar kaçınılmazdı
    // Zor'da çeyrek tur dönen desen ('rot') gözle fark edilmiyordu; yerine tek eksenli ayna ('half') geldi (2026-12-05 denetimi).
    // Kolay: 2 renkli küçük kalıp. Orta: 3 renkli 3x3 kalıp ya da çapraz. Zor: aynalı ve döner desen (eskiden Kolay ile Orta aynı kalıplardı).
    const kinds = level === 1 ? ['tile', 'tile', 'tile3'] : level === 2 ? ['tile3', 'diag'] : level === 3 ? ['mirror', 'half'] : ['mirror8', 'ust'];   // Usta (dalga 2, 2026-12-15): dönme simetrili iki biçim çıktı, yerine iki desen üst üste
    const kind = rng.pick(kinds), k = level === 1 ? 2 : 3, pal = rng.sample(PAL, k);
    let N = 6, g, hole = 2, p = 0, dir = 1, free = true, quad = 0;
    if (kind === 'tile' || kind === 'tile3') {
      p = kind === 'tile' ? 2 : 3;
      const kk = k;
      let m;
      do { m = randGrid(rng, p, kk); } while (colorsUsed(m) < Math.min(kk, 2) || (kk === 3 && colorsUsed(m) < 3 && (p === 3 || rng.chance(0.7))));
      g = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (__, c) => m[r % p][c % p]));
    } else if (kind === 'diag') {
      p = rng.pick([3, 4]);
      let seq;
      do { seq = Array.from({ length: p }, () => rng.int(1, 3)); } while (colorsUsed([seq]) < 3 && !(p === 4 && colorsUsed([seq]) >= 2));
      dir = rng.pick([1, -1]);
      g = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (__, c) => seq[(((r + dir * c) % p) + p) % p]));
    } else if (kind === 'ust') {
      /* İki desen üst üste (Usta): çapraz şeritler (1. renk) ile küçük bir kalıbın tekrarı (2. renk) aynı kâğıda basılmış;
         ikisinin çakıştığı karede 3. renk. Her kare iki ayrı kuraldan birlikte hesaplanır. */
      N = 8; hole = 3;
      // kalıp seyrek: her pt×pt karede tek nokta (düzenli nokta ağı); yoğun kalıpla desen gözle ayrılmıyordu (390 px'te denendi)
      const ps = rng.pick([[3, 2], [4, 3], [4, 2]]), pd = ps[0], pt = ps[1];
      dir = rng.pick([1, -1]); p = pd * 10 + pt;
      const tile = Array.from({ length: pt }, () => Array(pt).fill(0));
      tile[rng.int(0, pt - 1)][rng.int(0, pt - 1)] = 1;
      const sv = rng.int(0, pd - 1);
      g = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (__, c) => {
        const a = (((r + dir * c + sv) % pd) + pd) % pd === 0 ? 1 : 0, b = tile[r % pt][c % pt];
        return a && b ? 3 : a ? 1 : b ? 2 : 0;
      }));
      quad = { pd: pd, pt: pt, tile: tile, sv: sv };
    } else if (kind === 'half') {
      // tek eksenli ayna: bir yarı rastgele, öbür yarı onun yansıması (dir 1: sol-sağ, -1: üst-alt)
      free = false;
      dir = rng.pick([1, -1]);
      let m;
      do { m = Array.from({ length: N }, () => Array.from({ length: N / 2 }, () => rng.int(1, 3))); } while (colorsUsed(m) < 3);
      g = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (__, c) => (dir === 1 ? m[r][Math.min(c, N - 1 - c)] : m[c][Math.min(r, N - 1 - r)])));
    } else {
      free = false;
      N = kind.endsWith('8') ? 8 : 6;
      quad = N / 2;
      if (N === 8) hole = 3;
      let q;
      do { q = randGrid(rng, quad, 3); } while (colorsUsed(q) < 3);
      g = quarters(q, kind.startsWith('rot') ? 'rot' : 'mirror');
    }
    let r0, c0;
    if (free) { r0 = rng.int(0, N - hole); c0 = rng.int(0, N - hole); }
    else if (kind === 'half') {          // boşluk tek bir yarının içinde kalır
      const a = rng.int(0, N - hole), b = rng.int(0, 1) * (N / 2) + rng.int(0, N / 2 - hole);
      r0 = dir === 1 ? a : b; c0 = dir === 1 ? b : a;
    } else {
      const h = N / 2, qr = rng.int(0, 1), qc = rng.int(0, 1);
      r0 = qr * h + rng.int(0, h - hole); c0 = qc * h + rng.int(0, h - hole);
    }
    return { kind: kind, pal: pal, g: g, N: N, hole: hole, r0: r0, c0: c0, p: p, dir: dir, ust: kind === 'ust' ? quad : null };
  }

  const PATTERN_WHY = {
    tile: 'Küçük bir kalıp aynen tekrar ediyor. Boşluğun yerindeki kareler desenin başka yerlerinde de var: oradaki renklere bakınca doğru parçayı buluruz.',
    tile3: 'Küçük bir kalıp aynen tekrar ediyor. Boşluğun yerindeki kareler desenin başka yerlerinde de var: oradaki renklere bakınca doğru parçayı buluruz.',
    diag: 'Renkler çapraz çizgiler hâlinde hep aynı sırayla tekrar ediyor. Boşluğun çevresindeki çaprazları devam ettirince doğru parça çıkar.',
    mirror: 'Desen ortadan hem yatay hem dikey aynalanmış gibi simetrik. Boşluğun aynadaki karşılığı olan parçaya bakınca doğru parçayı buluruz.',
    mirror8: 'Desen ortadan hem yatay hem dikey aynalanmış gibi simetrik. Boşluğun aynadaki karşılığı olan parçaya bakınca doğru parçayı buluruz.',
    half: 'Desenin bir yarısı öbür yarısının ayna görüntüsü. Boşluğun öbür yarıdaki karşılığına bakınca doğru parçayı buluruz.',
    rot: 'Desenin dört köşesi aynı parçanın çeyrek tur çevrilmiş hâli. Boşluk hangi köşedeyse, başka bir köşedeki parçayı çevirerek doğru parçayı buluruz.',
    ust: 'İki desen üst üste basılmış: çapraz şeritler ve düzenli aralıklarla dizilmiş noktalar. Nokta bir şeridin üstüne denk gelince üçüncü renk oluyor. Boşlukta şeritlerin ve noktaların nereden geçtiğini ayrı ayrı bulup birleştirince doğru parça çıkar.',
    rot8: 'Desenin dört köşesi aynı parçanın çeyrek tur çevrilmiş hâli. Boşluk hangi köşedeyse, başka bir köşedeki parçayı çevirerek doğru parçayı buluruz.',
  };


  /* ---------- Desen Tamamlama: sürekli resimler ----------
     Kareli desenin yanında kesintisiz resim: boşluktan geçen şeritler, çapraz çizgili zemin, hedef halkaları,
     şekilli duvar kâğıdı. Resim 288x288 birimlik alanda tanımlanır; renk(x, y) işlevi resmin her noktasının rengini
     verir. Şıklar resmin bir penceresidir (iç içe svg viewBox ile kırpılır); çeldiriciler resmin değiştirilmiş bir
     hâlinin (kaymış şerit, ters halka...) ya da pencerenin ayna/dönmüş hâlidir. Şık anahtarı pencerenin 14x14 noktalık
     renk örneğidir: aynı görünen iki şık aynı anahtarı alır, birbirine çok benzeyen çeldirici (6 noktadan az fark) atılır. */
  const PW = 288, SAMP = 14;
  const tn = (c) => S.tone(c);
  /* nokta-çokgen içinde mi (çift-tek kuralı) */
  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }
  /* duvar kâğıdı şekillerinin geometrisi (S.SHAPES ile aynı ölçüler, 100'lük kutuda merkez 0) */
  /* Oyunun kendi motifleri (S.SET.motif, 2026-12-12; eskiden Şekil Örüntüsü'nün klasik şekilleri). Geometri js/sekil-ek.js çizimleriyle aynı. */
  const polyOf = (k) => S.SHAPES[k].d.match(/points="([^"]+)"/)[1].split(' ').map((p) => p.split(',').map(Number));
  const Y4 = polyOf('yildiz4'), C5 = polyOf('cicek5'), MC = Math.sqrt(48 * 48 - 40 * 40);
  const GEO = {
    oval: (x, y) => (x / 38) * (x / 38) + (y / 26) * (y / 26) <= 1,
    yildiz4: (x, y) => inPoly(x, y, Y4),
    cicek5: (x, y) => inPoly(x, y, C5),
    simit: (x, y) => { const r = x * x + y * y; return r <= 36 * 36 && r >= 16 * 16; },
    mercek: (x, y) => (x + MC) * (x + MC) + y * y <= 48 * 48 && (x - MC) * (x - MC) + y * y <= 48 * 48,
  };
  const WALL_SHAPES = Object.keys(GEO);

  /* Resim türleri: make(rng, level) -> parametre; color(p, x, y) -> renk adı ('' zemin); draw(p) -> svg; vary(rng, p) -> değişmiş p */
  const PIC = {
    /* düz şeritler: yatay ve dikey kil şeritler; boşluk yalnız bir yöndeki şeritleri keser (kesişme boşlukta değil) */
    serit: {
      make(rng, level) {
        const cs = S.pickColors(rng, 3), w = () => rng.pick([26, 34, 44]);
        const hs = [{ at: rng.int(50, 110), w: w(), c: cs[0] }, { at: rng.int(170, 238), w: w(), c: cs[1] }].filter((_, i) => i === 0 || rng.chance(0.6));
        const vs = [{ at: rng.pick([rng.int(40, 70), rng.int(218, 248)]), w: w(), c: cs[2] }];
        return { hs: hs, vs: vs, top: rng.pick(['h', 'v']) };
      },
      color(p, x, y) {
        const hit = (list, t) => { const s = list.find((b) => Math.abs(t - b.at) <= b.w / 2); return s ? s.c : ''; };
        const h = hit(p.hs, y), v = hit(p.vs, x);
        return p.top === 'h' ? h || v : v || h;
      },
      draw(p) {
        const hb = p.hs.map((b) => S.block(-20, b.at - b.w / 2, PW + 40, b.w, b.c, { rx: 6 })).join('');
        const vb = p.vs.map((b) => S.block(b.at - b.w / 2, -20, b.w, PW + 40, b.c, { rx: 6 })).join('');
        return p.top === 'h' ? vb + hb : hb + vb;
      },
      hole(rng, p) {
        // boşluk bir yatay şeridin üstünde, dikey şeritten uzakta (kesişme sırası boşlukta görünmesin)
        const b = rng.pick(p.hs), hs = 96, v = p.vs[0];
        for (let t = 0; t < 60; t++) {
          const x = rng.int(12, PW - hs - 12), y = Math.round(b.at - hs / 2 + rng.int(-24, 24));
          if (y < 8 || y > PW - hs - 8) continue;
          if (x < v.at + v.w / 2 + 6 && x + hs > v.at - v.w / 2 - 6) continue;
          return { x: x, y: y, s: hs };
        }
        return null;
      },
      vary(rng, p) {
        const x = JSON.parse(JSON.stringify(p)), b = rng.pick(x.hs.concat(x.vs)), r = rng.int(0, 3);
        if (r === 0) b.at += rng.pick([-1, 1]) * rng.int(16, 30);
        else if (r === 1) b.w = rng.pick([18, 26, 34, 44, 54].filter((v) => v !== b.w));
        else if (r === 2) b.c = rng.pick(S.COLOR_IDS.filter((c) => c !== b.c && !S.cbClashes([c].concat(x.hs.concat(x.vs).filter((o) => o !== b).map((o) => o.c)))));
        else x.hs.push({ at: rng.int(20, 268), w: rng.pick([18, 26]), c: rng.pick(S.COLOR_IDS) });
        return x;
      },
    },
    /* çapraz çizgili zemin: eşit genişlikte, sırası tekrarlanan renkli bantlar; Zor'da üstünden bir şerit geçer */
    capraz: {
      make(rng, level) {
        const k = 3, cs = S.pickColors(rng, k + 1);
        return { seq: cs.slice(0, k), w: rng.pick([30, 36]), dir: rng.pick([1, -1]), off: rng.int(0, 60), band: level >= 3 || rng.chance(0.4) ? { at: rng.int(70, 218), w: 30, c: cs[k], v: rng.chance(0.5) } : null };
      },
      color(p, x, y) {
        if (p.band && Math.abs((p.band.v ? x : y) - p.band.at) <= p.band.w / 2) return p.band.c;
        const t = (x + p.dir * y + p.off + 4000) / p.w;
        return p.seq[Math.floor(t) % p.seq.length];
      },
      draw(p) {
        // bant n: x + dir*y + off + 4000 değeri [n*w, (n+1)*w) aralığında; dir 1 iken x+y=c, -1 iken x-y=c doğrularına paralel
        let out = '';
        const n0 = Math.floor((-PW - 60 + p.off + 4000) / p.w), n1 = Math.ceil((2 * PW + 60 + p.off + 4000) / p.w);
        for (let n = n0; n <= n1; n++) {
          const c0 = n * p.w - p.off - 4000, c1 = c0 + p.w, t = tn(p.seq[n % p.seq.length]);
          const pts = p.dir === 1 ? [[c0 + 20, -20], [c1 + 20, -20], [c1 - PW - 20, PW + 20], [c0 - PW - 20, PW + 20]]
            : [[c0 - 20, -20], [c1 - 20, -20], [c1 + PW + 20, PW + 20], [c0 + PW + 20, PW + 20]];
          out += '<polygon points="' + pts.map((q) => r1(q[0]) + ',' + r1(q[1])).join(' ') + '" fill="' + t.fill + '" stroke="' + t.edge + '" stroke-width="' + S.STIL.W.hair + '"/>';
        }
        if (p.band) out += p.band.v ? S.block(p.band.at - p.band.w / 2, -20, p.band.w, PW + 40, p.band.c, { rx: 6 }) : S.block(-20, p.band.at - p.band.w / 2, PW + 40, p.band.w, p.band.c, { rx: 6 });
        return out;
      },
      hole(rng, p) {
        const hs = 96;
        if (p.band) {
          const a = Math.round(p.band.at - hs / 2 + rng.int(-20, 20)), b = rng.int(12, PW - hs - 12);
          if (a < 8 || a > PW - hs - 8) return null;
          return p.band.v ? { x: a, y: b, s: hs } : { x: b, y: a, s: hs };
        }
        return { x: rng.int(20, PW - hs - 20), y: rng.int(20, PW - hs - 20), s: hs };
      },
      vary(rng, p) {
        const x = JSON.parse(JSON.stringify(p)), r = rng.int(0, p.band ? 4 : 3);
        if (r === 0) x.off += rng.pick([1, 2]) * p.w;                 // renkler bir bant kaymış
        else if (r === 1) x.dir = -x.dir;                               // bantlar öbür yana yatık
        else if (r === 2) x.seq = x.seq.slice().reverse();              // renk sırası ters
        else if (r === 3) { x.w = p.w === 30 ? 42 : 24; }               // bantlar kalın/ince
        else x.band.at += rng.pick([-1, 1]) * rng.int(16, 26);          // şerit kaymış
        return x;
      },
    },
    /* hedef halkaları: ortak merkezli renkli halkalar; boşluk merkezden uzakta, yaylar görünür */
    halka: {
      make(rng, level) {
        const k = rng.pick([3, 4]), cs = S.pickColors(rng, k);
        return { cx: rng.int(110, 178), cy: rng.int(110, 178), w: 22, seq: cs };
      },
      color(p, x, y) {
        const d = Math.hypot(x - p.cx, y - p.cy);
        return p.seq[Math.floor(d / p.w) % p.seq.length];
      },
      draw(p) {
        let out = '';
        for (let i = 13; i >= 0; i--) {
          const t = tn(p.seq[i % p.seq.length]);
          out += '<circle cx="' + p.cx + '" cy="' + p.cy + '" r="' + ((i + 1) * p.w) + '" fill="' + t.fill + '" stroke="' + t.edge + '" stroke-width="' + S.STIL.W.hair + '"/>';
        }
        return out + '<circle class="bz-gloss" cx="' + p.cx + '" cy="' + p.cy + '" r="' + 14 * p.w + '" fill="' + S.UP + '"/>';
      },
      hole(rng, p) {
        const hs = 96;
        for (let t = 0; t < 60; t++) {
          const x = rng.int(8, PW - hs - 8), y = rng.int(8, PW - hs - 8), d = Math.hypot(x + hs / 2 - p.cx, y + hs / 2 - p.cy);
          if (d >= 70) return { x: x, y: y, s: hs };
        }
        return null;
      },
      vary(rng, p) {
        const x = JSON.parse(JSON.stringify(p)), r = rng.int(0, 2);
        if (r === 0) x.seq = x.seq.slice(1).concat(x.seq[0]);           // renkler bir halka kaymış
        else if (r === 1) x.seq = x.seq.slice().reverse();
        else { x.cx += rng.pick([-1, 1]) * rng.int(30, 60); x.cy += rng.pick([-1, 1]) * rng.int(30, 60); }   // merkez başka yerde
        return x;
      },
    },
    /* şekilli duvar kâğıdı: tuğla dizilişli şekiller; satırlar sırayla iki şekil ve iki renk */
    duvar: {
      make(rng, level) {
        const sh = S.pickShapes(rng, WALL_SHAPES, 2), cs = S.pickColors(rng, 2);
        return { sh: sh, cs: cs, d: 64, off: rng.int(0, 63), oy: rng.int(0, 63), zig: level >= 3, swapCol: level >= 3 && rng.chance(0.5) };
      },
      item(p, i, j) {
        // j: satır, i: sütun. Zor'da renk sütuna göre de değişir; şekil satıra göre
        const sh = p.sh[((j % 2) + 2) % 2], c = p.cs[p.swapCol ? (((i + j) % 2) + 2) % 2 : (((j % 2) + 2) % 2)];
        return { shape: sh, color: c, rot: p.zig && (((i % 2) + 2) % 2) ? 180 : 0 };
      },
      centers(p, x0, y0, x1, y1) {
        const out = [];
        for (let j = Math.floor((y0 - p.oy) / p.d) - 1; j <= Math.ceil((y1 - p.oy) / p.d) + 1; j++)
          for (let i = Math.floor((x0 - p.off) / p.d) - 2; i <= Math.ceil((x1 - p.off) / p.d) + 1; i++)
            out.push({ i: i, j: j, x: p.off + i * p.d + (((j % 2) + 2) % 2) * p.d / 2, y: p.oy + j * p.d });
        return out;
      },
      color(p, x, y) {
        const k = 0.5;   // şekil 50 birim (100'lük kutunun yarısı)
        for (const c of this.centers(p, x - p.d, y - p.d, x + p.d, y + p.d)) {
          const f = this.item(p, c.i, c.j);
          let u = (x - c.x) / k, v = (y - c.y) / k;
          if (f.rot) { u = -u; v = -v; }
          if (Math.abs(u) < 42 && Math.abs(v) < 42 && GEO[f.shape](u, v)) return f.color + f.shape[0];
        }
        return '';
      },
      draw(p) {
        return this.centers(p, -40, -40, PW + 40, PW + 40).map((c) => S.figAt(this.item(p, c.i, c.j), c.x - 25, c.y - 25, 50)).join('');
      },
      hole(rng, p) { const hs = 96; return { x: rng.int(14, PW - hs - 14), y: rng.int(14, PW - hs - 14), s: hs }; },
      vary(rng, p) {
        const x = JSON.parse(JSON.stringify(p)), r = rng.int(0, 3);
        if (r === 0) x.off += p.d / 2;                                    // satır kayması yanlış
        else if (r === 1) x.sh = x.sh.slice().reverse();                  // şekiller yer değiştirmiş
        else if (r === 2) x.cs = x.cs.slice().reverse();                  // renkler yer değiştirmiş
        else if (p.zig) x.zig = false; else x.oy += p.d / 2;
        return x;
      },
    },
  };

  /* pencere dönüşümü (şık): 0 düz, 'h' yatay ayna, 'v' dikey ayna, 90 çeyrek tur */
  function sampleWin(kind, p, h, tf) {
    const P = PIC[kind];
    let s = '';
    for (let a = 0; a < SAMP; a++) for (let b = 0; b < SAMP; b++) {
      let u = (b + 0.5) / SAMP, v = (a + 0.5) / SAMP;
      if (tf === 'h') u = 1 - u; else if (tf === 'v') v = 1 - v; else if (tf === 90) { const t = u; u = v; v = 1 - t; }
      const c = P.color(p, h.x + u * h.s, h.y + v * h.s);
      s += sigChar(c);
    }
    return s;
  }
  const SIG = new Map([['', '.']]);
  const sigChar = (c) => { if (!SIG.has(c)) SIG.set(c, String.fromCharCode(65 + SIG.size)); return SIG.get(c); };
  const sigDiff = (a, b) => { let d = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) d++; return d + Math.abs(a.length - b.length); };
  function picWindow(kind, p, h, tf) {
    const cx = h.x + h.s / 2, cy = h.y + h.s / 2;
    const T = tf === 'h' ? 'translate(' + 2 * cx + ' 0) scale(-1 1)' : tf === 'v' ? 'translate(0 ' + 2 * cy + ') scale(1 -1)' : tf === 90 ? 'rotate(90 ' + cx + ' ' + cy + ')' : '';
    const inner = S.board(6, 4, 88, 88, { rx: 12 }) + '<svg x="8" y="6" width="84" height="84" viewBox="' + h.x + ' ' + h.y + ' ' + h.s + ' ' + h.s + '" overflow="hidden">' +
      '<g' + (T ? ' transform="' + T + '"' : '') + '>' + PIC[kind].draw(p) + '</g></svg>' +
      '<rect x="8" y="6" width="84" height="84" rx="4" fill="none" stroke="' + S.STIL.boardLine + '" stroke-width="' + S.STIL.W.thin + '"/>';
    return { html: S.svg(100, 100, inner, { cls: 'opt-svg' }), key: 'r' + sampleWin(kind, p, h, tf) };
  }
  const PIC_WHY = {
    serit: 'Şeritler boşluğun bir yanından girip öbür yanından çıkıyor. Şeridin rengine, kalınlığına ve yerine bakınca boşluktaki parça bulunur.',
    capraz: 'Renkli bantlar hep aynı sırayla ve aynı yana yatık devam ediyor. Boşluğun kenarındaki bantları içeri doğru sürdürünce doğru parça çıkar.',
    halka: 'Halkalar ortadaki merkezin çevresinde dönüyor. Boşluktaki yaylar da merkeze doğru kıvrılmalı ve renkler aynı sırayla gelmeli.',
    duvar: 'Şekiller tuğla gibi dizilmiş: her sıra bir öncekinden yarım adım kaymış ve sıralar şekil, renk bakımından sırayla değişiyor. Boşluğun çevresindeki sıraları sürdürünce doğru parça çıkar.',
  };

  function picQuestion(rng, level, kind) {
    const P = PIC[kind];
    let p, h;
    for (let t = 0; ; t++) {
      if (t > 60) throw new Error('resimli desen üretilemedi');
      p = P.make(rng, level); h = P.hole(rng, p);
      if (!h) continue;
      const sg = sampleWin(kind, p, h, 0);
      if (new Set(sg).size < 2) continue;          // boşlukta en az iki renk olsun
      break;
    }
    const right = picWindow(kind, p, h, 0);
    const cands = [];
    const add = (o) => { if (cands.every((c) => sigDiff(c.key, o.key) >= 6) && sigDiff(o.key, right.key) >= 6) cands.push(o); };
    // pencerenin aynası ve dönmüşü (halkalarda yayın yönü, şeritte yatık yön değişir)
    const tfs = rng.shuffle(['h', 'v', 90]);
    for (let i = 0; i < 40 && cands.length < 8; i++) {
      if (i < 3 && (level >= 2 || i === 0)) add(picWindow(kind, p, h, tfs[i]));
      else {
        let x = P.vary(rng, p);
        if (level >= 3 && rng.chance(0.3)) x = P.vary(rng, x);
        add(picWindow(kind, x, h, 0));
      }
    }
    const view = '<svg x="6" y="6" width="' + PW + '" height="' + PW + '" viewBox="0 0 ' + PW + ' ' + PW + '" overflow="hidden">' + P.draw(p) + '</svg>';
    const q = { prompt: 'Resimdeki boş yere hangi parça gelmeli?', stem: S.svg(300, 306, S.board(2, 2, 296, 296, { rx: 16 }) + view + S.qtile(6 + h.x, 6 + h.y, h.s), { maxW: 320 }) };
    q.meta = { kind: kind, pic: p, hole: h };
    q.sim = kind + ':' + JSON.stringify(p).replace(/\d+/g, (v) => String(Math.round(v / 20)));
    q.explain = PIC_WHY[kind];
    return Q.finish(rng, q, right, cands);
  }

  B.GEN.fillgap = function (rng, level) {
    // sürekli resim (2026-12-06, üçüncü dalga): Kolay şerit, Orta çapraz bant ya da şekilli duvar kâğıdı, Zor hedef halkaları ya da desenli duvar kâğıdı
    if (level < 4 && rng.chance(level === 1 ? 0.3 : 0.35)) return picQuestion(rng, level, rng.pick([null, ['serit'], ['capraz', 'duvar'], ['halka', 'duvar', 'capraz']][level]));
    // Usta: tek renkli parça çıkarsa desen yeniden kurulur (doğrudan çağrı da hata vermesin); iki desen üst üste ise boşlukta üç değer görünür
    let P = buildPattern(rng, level);
    for (let t = 0; level === 4 && t < 60 && colorsUsed(sub(P.g, P.r0, P.c0, P.hole)) < (P.ust ? 3 : 2); t++) P = buildPattern(rng, level);
    const h = P.hole, patch = sub(P.g, P.r0, P.c0, h);
    if (colorsUsed(patch) < 2) throw new Error('parça tek renk');
    const view = P.g.map((row) => row.slice());
    for (let r = 0; r < h; r++) for (let c = 0; c < h; c++) view[P.r0 + r][P.c0 + c] = 0;
    const size = 288;
    const stem = S.svg(300, 306, G.draw(view, P.pal, 6, 6, size, { hole: { r: P.r0, c: P.c0, h: h } }), { maxW: 320 });
    const mk = (m) => ({ html: S.gridSvg(m, P.pal), key: 'p' + G.key(m) });
    const single = [];
    for (let r = 0; r < h; r++) for (let c = 0; c < h; c++) for (let v = 1; v <= P.pal.length; v++) {
      if (v === patch[r][c]) continue;
      const m = patch.map((row) => row.slice());
      m[r][c] = v;
      single.push(m);
    }
    const tfs = [G.rot(patch), G.rot(G.rot(patch)), G.flipH(patch), G.flipV(patch)];
    const recolor = (m) => {
      const r = rng.int(0, h - 1), c = rng.int(0, h - 1), x = m.map((row) => row.slice());
      x[r][c] = rng.pick(Array.from({ length: P.pal.length }, (_, i) => i + 1).filter((v) => v !== x[r][c]));
      return x;
    };
    let pool = level >= 3 ? tfs : [];
    if (P.ust) {
      // yanlış anlama: şerit ya da kalıp bir kare kaymış, çakışma rengi unutulmuş (yalnız bir katman)
      const U = P.ust, at = (sv, dr, dc, both) => Array.from({ length: h }, (_, r) => Array.from({ length: h }, (__, c) => {
        const R = P.r0 + r, C = P.c0 + c, a = (((R + P.dir * C + sv) % U.pd) + U.pd) % U.pd === 0 ? 1 : 0, b = U.tile[(((R + dr) % U.pt) + U.pt) % U.pt][(((C + dc) % U.pt) + U.pt) % U.pt];
        return a && b ? both : a ? 1 : b ? 2 : 0;
      }));
      pool = [at(U.sv + 1, 0, 0, 3), at(U.sv - 1, 0, 0, 3), at(U.sv, 1, 0, 3), at(U.sv, 0, 1, 3), at(U.sv, 0, 0, 1), at(U.sv, 0, 0, 2)];
    }
    const ds = Q.spread(rng, patch, recolor, G.key, { pool: pool }).concat(rng.shuffle(tfs), rng.shuffle(single)).map(mk);
    const q = { prompt: 'Desendeki boş yere hangi parça gelmeli?', stem: stem };
    q.meta = { kind: P.kind, g: P.g, pal: P.pal, N: P.N, hole: h, r0: P.r0, c0: P.c0, p: P.p, dir: P.dir, patch: patch };
    // aynı desen, renkleri değişse de aynı soru sayılır: renkler ilk görülme sırasına göre yeniden adlandırılır
    const ren = new Map();
    q.sim = P.kind + ':' + P.g.map((row) => row.map((v) => { if (!ren.has(v)) ren.set(v, ren.size); return ren.get(v); }).join('')).join('/');
    q.explain = PATTERN_WHY[P.kind];
    return Q.finish(rng, q, mk(patch), ds);
  };

  /* ---------- Şeffaf Kâğıt ---------- */
  const ROT_NAME = { 1: 'saat yönünde çeyrek tur', 2: 'yarım tur', 3: 'saat yönünün tersine çeyrek tur' };
  const ROT_MARK = { 1: '↻ çeyrek tur', 2: '↻ yarım tur', 3: '↺ çeyrek tur' };
  const turn = (m, k) => { let x = m; for (let i = 0; i < k; i++) x = G.rot(x); return x; };
  const combine = (ms, fn) => ms[0].map((row, r) => row.map((_, c) => (fn(ms.map((m) => m[r][c])) ? 1 : 0)));
  const unionOf = (ms) => combine(ms, (v) => v.some(Boolean));
  const countOf = (m) => m.reduce((a, row) => a + row.reduce((x, y) => x + y, 0), 0);
  const ORD3 = ['birinci', 'ikinci', 'üçüncü'];

  /* Yarım kareli şeffaf kâğıt (dördüncü dalga, 2026-12-06): hücrede köşegenden kesik siyah yarım kare (çeyrek maskesi
     3 üst+sağ, 6 sağ+alt, 12 alt+sol, 9 sol+üst; 15 tam kare). Karşılıklı iki yarım üst üste gelince tam kare olur,
     aynı yarım iki kez gelince yarım kalır. Saymak yetmez: yarımların yönüne bakmak gerekir. Hücrede birbirini
     tamamlamayan iki yarım hiç gelmez (üç çeyrekli şekil çıkmasın). */
  const HALF4 = [3, 6, 12, 9], OPP = { 3: 12, 12: 3, 6: 9, 9: 6 }, HMIR = { 3: 9, 9: 3, 6: 12, 12: 6, 15: 15, 0: 0 };
  const hkey = (m) => 'q' + m.map((row) => row.map((v) => v.toString(16)).join('')).join('/');
  const halfOpt = (m) => ({ html: S.svg(100, 100, G.draw(m, ['black'], 8, 6, 84, { glass: true, halves: true }), { cls: 'opt-svg' }), key: hkey(m), tri: m.reduce((a, row) => a + row.filter((v) => v && v !== 15).length, 0) });
  function halfOverlay(rng, level, usta) {
    // Kolay 3x3 iki kâğıt, tek birleşme; Orta 3x3 iki kâğıt, iki-dört birleşme; Zor 3x3 üç kâğıt; Usta turu 3x3 iki kâğıtta eksik kâğıt (eksikKagit; 4. kademe 4x4)
    const n = usta ? 5 : level === 4 ? 4 : 3, ns = level >= 3 || usta ? 3 : 2, J = usta ? [4, 8] : level === 4 ? [3, 6] : level === 1 ? [1, 1] : [2, 4], empty = level === 1 ? 0.42 : 0.32;
    let sheets, result, joins;
    for (let t = 0; ; t++) {
      if (t > 500) throw new Error('yarım kareli kâğıtlar üretilemedi');
      sheets = Array.from({ length: ns }, () => Array.from({ length: n }, () => Array(n).fill(0)));
      result = Array.from({ length: n }, () => Array(n).fill(0));
      joins = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const x = rng.next(), who = rng.shuffle(Array.from({ length: ns }, (_, i) => i));
        if (x < empty) continue;
        if (x < empty + 0.34) {                                   // yarım: bir kâğıtta, bazen iki kâğıtta aynı yarım
          const h = rng.pick(HALF4);
          sheets[who[0]][r][c] = h;
          if (rng.chance(0.2)) sheets[who[1]][r][c] = h;
          result[r][c] = h;
        } else {                                          // tam: çoğunlukla karşılıklı iki yarımdan
          const y = rng.next(), h = rng.pick(HALF4);
          if (y < 0.65) { sheets[who[0]][r][c] = h; sheets[who[1]][r][c] = OPP[h]; joins.push([r, c, h]); }
          else if (y < 0.85) sheets[who[0]][r][c] = 15;
          else { sheets[who[0]][r][c] = 15; sheets[who[1]][r][c] = h; }
          result[r][c] = 15;
        }
      }
      const nz = (m) => m.reduce((a, row) => a + row.filter(Boolean).length, 0);
      if (joins.length < J[0] || joins.length > J[1] || sheets.some((m) => nz(m) < 2 || !m.some((row) => row.some((v) => v && v !== 15)))) continue;
      if (n * n - nz(result) < 2 || !result.some((row) => row.some((v) => v && v !== 15))) continue;
      break;
    }
    const sz = ns === 3 ? 92 : 112, gap = 34, W = ns * sz + (ns - 1) * gap + 16, H = sz + 40;
    let inner = '';
    sheets.forEach((m, i) => {
      const x = 8 + i * (sz + gap);
      inner += S.label(x + sz / 2, 14, 'Kâğıt ' + (i + 1), 15) + G.draw(m, ['black'], x, 28, sz, { glass: true, halves: true });
      if (i) inner += S.label(x - gap / 2, 28 + sz / 2, '+', 28);
    });
    const q = { stem: S.svg(W, H, inner, { maxW: Math.min(W * 1.15, 400) }) };
    q.prompt = 'Şeffaf kâğıtlar üst üste konuyor. Siyah kareler ve üçgenler nasıl görünür?';
    q.meta = { mode: 'yarim', sheets: sheets, result: result, n: n };
    q.sim = 'y' + ns + ':' + hkey(result);
    q.explain = 'Üst üste koyunca her karede kâğıtlardaki siyahlar birleşir. İki üçgen karşılıklı gelince (biri sol alt, öbürü sağ üst gibi) karenin tamamı siyah olur; ' +
      'aynı yönde iki üçgen gelirse üçgen olarak kalır. Bu soruda ' + joins.length + ' karede iki üçgen birleşip tam kare oluyor.';
    const cp = (m) => m.map((row) => row.slice());
    // yanlış anlamalar: birleşen üçgenlerden biri unutulmuş; ikinci kâğıt ters çevrilip konmuş; üçgen yerine tam kare
    const forgot = cp(result); joins.forEach((j) => { forgot[j[0]][j[1]] = j[2]; });
    const forgot1 = cp(result), j0 = rng.pick(joins); forgot1[j0[0]][j0[1]] = OPP[j0[2]];
    const flipSheet = (m) => m.map((row) => row.slice().reverse().map((v) => HMIR[v]));
    const orAll = (ms) => {
      const x = Array.from({ length: n }, () => Array(n).fill(0));
      ms.forEach((m) => m.forEach((row, r) => row.forEach((v, c) => { x[r][c] |= v; })));
      return x;
    };
    const flipped = orAll(sheets.map((m, i) => (i === ns - 1 ? flipSheet(m) : m)));
    const clean = (m) => m.every((row) => row.every((v) => !v || v === 15 || HALF4.indexOf(v) >= 0));
    const allFull = result.map((row) => row.map((v) => (v ? 15 : 0)));
    const mod = (m) => {
      const x = cp(m), r = rng.int(0, n - 1), c = rng.int(0, n - 1), v = x[r][c];
      if (!v) x[r][c] = rng.pick(HALF4);
      else if (v === 15) x[r][c] = rng.pick(HALF4);
      else x[r][c] = rng.chance(0.6) ? rng.pick(HALF4.filter((h) => h !== v)) : rng.chance(0.5) ? 15 : 0;
      return x;
    };
    const pool = [forgot, forgot1, flipped, allFull].filter(clean);
    const spread = Q.spread(rng, result, mod, hkey, { pool: pool });
    const more = [];
    for (let i = 0; i < 12; i++) more.push(mod(result));
    // "en az üçgenli şık" doğruyu ele vermesin: üçgeni doğrudan az ya da eşit olan çeldirici de seçilsin
    const right = halfOpt(result), ds = spread.concat(rng.shuffle(pool), more).map(halfOpt), few = (d) => d.tri <= right.tri;
    return Q.finish(rng, q, right, ds, 4, { need: { ok: few, count: Math.min(ds.slice(0, 8).filter(few).length, rng.int(1, 2)) } });
  }

  /* Usta turu (2026-12-20, Sinan "son önerine göre değiştir"): eksik kâğıt. Eskiden 5×5'te üç kâğıdı üst üste koymaktı; zorluk
     kare sayısından geliyordu. Şimdi ızgara küçük (3×3, iki kâğıt) ve soru ters: bir kâğıt ile sonuç verilir, öbür kâğıt sorulur.
     Kare kare çıkarım: sonuçta olup bilinen kâğıtta olmayan siyah eksik kâğıttan gelir; bilinen kâğıtta üçgen, sonuçta tam kare
     varsa eksik kâğıtta karşı üçgen (ya da tam kare) olmalı. Bilinenle aynı yarımı taşıyan kareler birden çok çözüme izin verir;
     o yüzden her yanlış şık "bilinen kâğıtla üst üste konunca sonucu vermez" diye denetlenir, doğru şık tek kalır.
     meta.tuzak: şık anahtarı -> hata adı. */
  function eksikKagit(rng) {
    const n = 3, bos = () => Array.from({ length: n }, () => Array(n).fill(0)), cp = (m) => m.map((row) => row.slice());
    const ust = (a, b) => a.map((row, r) => row.map((v, c) => v | b[r][c]));
    const temiz = (m) => m.every((row) => row.every((v) => !v || v === 15 || HALF4.indexOf(v) >= 0));
    const say = (m) => m.reduce((a, row) => a + row.filter(Boolean).length, 0);
    let bilinen, eksik, sonuc, joins;
    for (let t = 0; ; t++) {
      if (t > 800) throw new Error('eksik kâğıt üretilemedi');
      bilinen = bos(); eksik = bos(); joins = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const x = rng.next(), h = rng.pick(HALF4);
        if (x < 0.2) continue;
        if (x < 0.42) bilinen[r][c] = rng.chance(0.25) ? 15 : h;          // yalnız bilinen kâğıtta
        else if (x < 0.68) eksik[r][c] = rng.chance(0.25) ? 15 : h;       // yalnız eksik kâğıtta
        else { bilinen[r][c] = h; eksik[r][c] = OPP[h]; joins.push([r, c, h]); }   // karşılıklı iki üçgen: tam kare
      }
      sonuc = ust(bilinen, eksik);
      if (joins.length < 2 || joins.length > 3 || say(eksik) < 4 || say(eksik) > 6 || say(bilinen) < 3 || say(sonuc) > 8) continue;
      if (!eksik.some((row, r) => row.some((v, c) => v && !bilinen[r][c]))) continue;   // yalnız eksik kâğıttan gelen siyah da olsun
      break;
    }
    const sz = 96, gap = 34, W = 3 * sz + 2 * gap + 16, H = sz + 40, x1 = 8, x2 = 8 + sz + gap, x3 = 8 + 2 * (sz + gap), ters = rng.chance(0.5);
    const kx = ters ? x2 : x1, qx = ters ? x1 : x2;     // bilinen kâğıt bazen solda, bazen ortada
    const inner = S.label(kx + sz / 2, 14, 'Kâğıt ' + (ters ? 2 : 1), 15) + G.draw(bilinen, ['black'], kx, 28, sz, { glass: true, halves: true }) +
      S.label(qx + sz / 2, 14, 'Kâğıt ' + (ters ? 1 : 2), 15) + S.qtile(qx + 4, 32, sz - 8) + S.label(x2 - gap / 2, 28 + sz / 2, '+', 28) +
      S.label(x3 - gap / 2, 28 + sz / 2, '=', 28) + S.label(x3 + sz / 2, 14, 'Üst üste', 15) + G.draw(sonuc, ['black'], x3, 28, sz, { glass: true, halves: true });
    const q = { stem: S.svg(W, H, inner, { maxW: Math.min(W * 1.15, 400) }) };
    q.prompt = 'İki şeffaf kâğıt üst üste konunca sağdaki görüntü çıkıyor. Eksik kâğıt hangisi?';
    q.meta = { mode: 'eksikKagit', kind: 'eksikKagit', sheets: [bilinen, eksik], bilinen: bilinen, eksik: eksik, result: sonuc, n: n, joins: joins.length };
    q.sim = 'ek:' + hkey(bilinen) + hkey(eksik);
    q.explain = 'Kare kare bak. Sonuçta siyah olup verilen kâğıtta boş olan her kare eksik kâğıttan gelir. Verilen kâğıtta üçgen, sonuçta tam kare varsa eksik kâğıtta karşı üçgen olmalı: ' +
      'bu soruda ' + joins.length + ' karede böyle. Sonuçta boş olan kare eksik kâğıtta da boştur.';
    const tuzak = [];
    const ekle = (ad, m) => { if (temiz(m) && hkey(m) !== hkey(eksik) && hkey(ust(bilinen, m)) !== hkey(sonuc)) tuzak.push([ad, m]); };
    // sonuçtan verilen kâğıdın dolu karelerini silen: üçgenin tam kareye tamamlandığını görmez
    ekle('fark', sonuc.map((row, r) => row.map((v, c) => (bilinen[r][c] ? 0 : v))));
    const sirali = [];
    rng.shuffle(joins.slice()).forEach((j) => {
      const a = cp(eksik); a[j[0]][j[1]] = j[2]; sirali.push(['ayniUcgen', a]);          // karşı üçgen yerine aynı üçgen
      const b = cp(eksik); b[j[0]][j[1]] = 0; sirali.push(['unutur', b]);                // tamamlayan üçgeni unutur
    });
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const v = eksik[r][c];
      if (!sonuc[r][c]) { const a = cp(eksik); a[r][c] = rng.pick(HALF4); sirali.push(['fazla', a]); }                       // sonuçta boş kareye siyah koyar
      else if (v && v !== 15 && !bilinen[r][c]) { const a = cp(eksik); a[r][c] = rng.pick(HALF4.filter((h) => h !== v)); sirali.push(['yon', a]); }   // üçgenin yönünü şaşırır
    }
    ekle('sonuc', sonuc);   // sonucu olduğu gibi seçen (yalnız üst üste konunca sonucu vermiyorsa şıklara girer)
    const adlar = {}, liste = [];
    tuzak.slice(0, 1).concat(rng.shuffle(sirali), tuzak.slice(1)).forEach((z) => {
      const k = hkey(z[1]);
      if (!temiz(z[1]) || k === hkey(eksik) || adlar[k] != null || hkey(ust(bilinen, z[1])) === hkey(sonuc)) return;
      adlar[k] = z[0]; liste.push(z[1]);
    });
    q.meta.tuzak = adlar;
    const asil = (d) => adlar[d.key] === 'fark' || adlar[d.key] === 'ayniUcgen' || adlar[d.key] === 'unutur';
    const ds = liste.map(halfOpt);
    return Q.finish(rng, q, halfOpt(eksik), ds, 4, { need: { ok: asil, count: Math.min(2, ds.slice(0, 8).filter(asil).length) } });
  }

  B.GEN.overlay = function (rng, level, opt) {
    if (opt && opt.usta) return eksikKagit(rng);
    // Sinan 2026-12-12: Şeffaf Kâğıt'ın kendi şekli üçgenli kâğıt (kare ızgara Simetri'nin, tangram Parça Birleştirme'nin).
    // Her soru üçgenli: hücreler köşegenden yarım kare, iki karşılıklı üçgen tam kare olur. Eski kareli kâğıt soruları kalktı.
    return halfOverlay(rng, level, !!(opt && opt.usta));
  };

  /* ---------- Küpün Yüzünü Bul ---------- */
  /* Aynı küpün birkaç görünümü verilir; bir yüzün tam karşısındaki yüz sorulur (2026-12-05, Sinan: "devirme mantığı kalksın").
     Yüzler: T üst, B alt, E sağ (koyu), S sol (açık), W ve N görünmeyen arka yüzler. Her görünümde T, E, S görünür. */
  function roll(f, dir) {
    const g = Object.assign({}, f);
    if (dir === 'E') { g.T = f.W; g.E = f.T; g.B = f.E; g.W = f.B; }     // sağa devrilir: sağ yüzünün üstüne yatar
    else { g.T = f.N; g.S = f.T; g.B = f.S; g.N = f.B; }                  // sola devrilir: sol yüzünün üstüne yatar
    return g;
  }
  const faceKey = (f) => 'TBEWSN'.split('').map((k) => f[k]).join(',');
  /* küpün 24 duruşu: iki devirme bütün dönüşleri üretir */
  function poses(f0) {
    const seen = {}, list = [f0];
    seen[faceKey(f0)] = 1;
    for (let i = 0; i < list.length; i++) ['E', 'S'].forEach((d) => {
      const g = roll(list[i], d), k = faceKey(g);
      if (!seen[k]) { seen[k] = 1; list.push(g); }
    });
    return list;
  }
  const seenIn = (v) => [v.T, v.E, v.S];
  /* Görünümlerle çelişmeyen eşleştirmelerde hedef rengin karşısına gelebilen renkler.
     Kural: aynı resimde yan yana görünen iki yüz karşılıklı olamaz. */
  function oppCandidates(views, target) {
    const adj = {};
    views.forEach((v) => { const c = seenIn(v); c.forEach((a) => c.forEach((b) => { if (a !== b) adj[a + '|' + b] = 1; })); });
    const out = [];
    PAL.filter((c) => c !== target && !adj[target + '|' + c]).forEach((c) => {
      const r = PAL.filter((x) => x !== target && x !== c);
      const ok = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]].some((p) => !adj[r[p[0]] + '|' + r[p[1]]] && !adj[r[p[2]] + '|' + r[p[3]]]);
      if (ok) out.push(c);
    });
    return out;
  }
  function rollSvg(views) {
    const n = views.length, size = n === 2 ? 60 : 50, gap = n === 2 ? 34 : 20;
    const cs = views.map((v) => S.isoCube(v, size, { marks: true })), W = n * cs[0].w + (n - 1) * gap + 8;
    let inner = '';
    cs.forEach((c, i) => { inner += '<g transform="translate(' + r1(4 + i * (c.w + gap)) + ' 2)">' + c.inner + '</g>'; });
    return S.svg(W, cs[0].h + 4, inner, { maxW: n === 2 ? 330 : 420 });
  }
  const colorOpt = S.markOpt;   // küp yüzlerindeki gibi renk + işaret (renk körlüğü)
  const cap = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
  const listTr = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0]);

  B.GEN.roll = function (rng, level) {
    const cols = rng.shuffle(PAL), f0 = { T: cols[0], B: cols[1], E: cols[2], W: cols[3], S: cols[4], N: cols[5] };
    const opp = {};
    [['T', 'B'], ['E', 'W'], ['S', 'N']].forEach((p) => { opp[f0[p[0]]] = f0[p[1]]; opp[f0[p[1]]] = f0[p[0]]; });
    const all = poses(f0), target = rng.pick(PAL), answer = opp[target];
    const has = (v) => seenIn(v).indexOf(target) >= 0;
    const setKey = (v) => seenIn(v).slice().sort().join(',');
    const nbrs = (views) => { const s = new Set(); views.filter(has).forEach((v) => seenIn(v).forEach((c) => { if (c !== target) s.add(c); })); return Array.from(s); };
    let views;
    for (let t = 0; ; t++) {
      if (t > 2000) throw new Error('küp görünümü üretilemedi');
      if (level === 1) {
        // Kolay: sorulan yüz iki görünümde de üstte, dört komşusu görünür; üçüncü görünümde karşı yüz de vardır
        // (eskiden iki görünüm vardı ve cevap hep "resimde olmayan renk"ti: küpü düşünmeden bulunuyordu)
        views = rng.sample(all.filter((v) => v.T === target), 2);
        if (nbrs(views).length !== 4) continue;
        views = rng.shuffle(views.concat([rng.pick(all.filter((v) => !has(v)))]));
      } else if (level === 2) {
        // Orta: üç görünüm; ikisinde sorulan yüz (yeri değişir) ve dört komşusu, üçüncüde karşı yüz de görünür
        views = rng.sample(all.filter(has), 2).concat([rng.pick(all.filter((v) => !has(v)))]);
        if (nbrs(views).length !== 4 || views[0].T === target && views[1].T === target) continue;
        views = rng.shuffle(views);
      } else {
        // Zor: komşuların hepsi görünmez; cevap, öbür yüzlerin komşuluklarından eleyerek bulunur
        views = rng.sample(all, 3);
        if (new Set(views.map(setKey)).size < 3 || !views.some(has) || nbrs(views).length > 3) continue;
        const cand = oppCandidates(views, target);
        if (cand.length !== 1 || cand[0] !== answer) continue;
      }
      break;
    }
    const n = views.length, nb = nbrs(views);
    const q = { stem: rollSvg(views) };
    q.prompt = 'Aynı küpün ' + (n === 2 ? 'iki' : 'üç') + ' farklı görünümü var. ' + cap(nameOf(target)) + ' (' + S.MARK_NAMES[target] + ') yüzün tam karşısındaki yüz hangi renk?';
    const pairs = [target].concat(PAL.filter((c) => c !== target && c !== answer && PAL.indexOf(c) < PAL.indexOf(opp[c]))).map((c) => nameOf(c) + ' ↔ ' + nameOf(opp[c]));
    // hangi resimde hangi komşular görünüyor: çocuk açıklamayı resimle tek tek eşleştirebilsin
    const gor = views.map((v, i) => (has(v) ? (i + 1) + '. resimde ' + nameOf(target) + ' yüzün yanında ' + listTr(seenIn(v).filter((c) => c !== target).map(nameOf)) + ' var.' : '')).filter(Boolean).join(' ');
    q.explain = 'Aynı resimde yan yana görünen yüzler komşudur; komşu yüzler karşılıklı olamaz. ' +
      (nb.length === 4
        ? gor + ' Dört komşu bulundu. Geriye yalnız ' + nameOf(answer) + ' kalır; karşı yüz odur.'
        : gor + ' Bunlar karşı yüz olamaz. Kalan renkleri dene: yan yana görünen iki rengi karşı karşıya getirmeyen tek eşleştirme ' +
          pairs.join(', ') + '. Cevap: ' + nameOf(answer) + '.');
    q.meta = { faces: f0, views: views.map((v) => ({ T: v.T, E: v.E, S: v.S })), target: target, answer: answer };
    q.sim = level + ':' + target + '>' + answer + ':' + views.map((v) => (v.T === target ? 'T' : v.E === target ? 'E' : v.S === target ? 'S' : '-')).join('');   // aynı renk çifti ve aynı düzen "benzer soru"
    return Q.finish(rng, q, colorOpt(answer), rng.shuffle(PAL.filter((c) => c !== target && c !== answer)).map(colorOpt));
  };

  /* ---------- Küp Görünümü ---------- */
  function towers(rng, W, D, maxH) {
    const h = [];
    for (let x = 0; x < W; x++) {
      h.push([]);
      for (let y = 0; y < D; y++) {
        const lim = Math.min(x ? h[x - 1][y] : maxH, y ? h[x][y - 1] : maxH);
        const lo = x && y && rng.chance(0.3) ? 0 : 1;
        h[x].push(!x && !y ? maxH : rng.int(Math.min(lo, lim), lim));
      }
    }
    return h;
  }
  const viewLeft = (h) => h.map((col) => Math.max.apply(null, col));
  const viewRight = (h) => { const D = h[0].length, o = []; for (let y = D - 1; y >= 0; y--) o.push(Math.max.apply(null, h.map((col) => col[y]))); return o; };
  const same = (a, b) => a.join(',') === b.join(',');

  function silhouette(v, maxH, tone) {
    // karşıdan görünüş: zemin çizgisi üstünde küplerin ön yüzleri
    const n = v.length, c = Math.min(82 / n, 80 / maxH, 34), x0 = 9 + (82 - n * c) / 2, base = 90, gap = 1.6;
    let o = '<path d="M7 ' + (base + 2) + 'H93" stroke="' + S.STIL.boardLine + '" stroke-width="' + S.STIL.W.line + '" stroke-linecap="round"/>';
    v.forEach((hh, i) => { for (let k = 0; k < hh; k++) o += S.block(x0 + i * c + gap / 2, base - (k + 1) * c + gap / 2, c - gap, c - gap, tone, { rx: c * 0.14, flat: true }); });
    return o;
  }

  /* Üstten görünüş: yapıyla aynı açıda duran eşkenar dörtgen ızgara, her karede o kulenin tepe küpünün rengi (boş: zemin). */
  /* Üstten görünüş: düz kare ızgara (Sinan 2026-12-06: eğik çizim üstten bakış gibi görünmüyor). Satırlar y (alt satır sol yüz
     tarafı), sütunlar x (sağ sütun sağ yüz tarafı). Her karede o kulenin tepe küpünün rengi; boş kule zemin rengi. */
  function topGrid(top, x0, y0, c) {
    const W = top.length, D = top[0].length, gap = c * 0.08;
    let o = S.board(x0 - 4, y0 - 4, W * c + 8, D * c + 8, { rx: 8 });
    for (let x = 0; x < W; x++) for (let y = 0; y < D; y++) {
      const px = x0 + x * c + gap / 2, py = y0 + y * c + gap / 2, t = top[x][y] < 0 ? null : S.CUBE_TONES[top[x][y]];
      o += t ? S.block(px, py, c - gap, c - gap, t, { rx: c * 0.16, flat: true })
        : '<rect x="' + S.r1(px) + '" y="' + S.r1(py) + '" width="' + S.r1(c - gap) + '" height="' + S.r1(c - gap) + '" rx="' + S.r1(c * 0.16) + '" class="bz-cell" fill="' + S.STIL.tile + '"/>';
    }
    return o;
  }
  /* ızgaranın 8 dönüş/ayna hâli: şıklarda doğru cevabın döndürülmüşü olmasın (yön okumaya göre iki doğru çıkmasın) */
  function gridForms(g) {
    const rot = (m) => m[0].map((_, j) => m.map((r) => r[j]).reverse()), flip = (m) => m.map((r) => r.slice().reverse());
    const out = [];
    let m = g;
    for (let i = 0; i < 4; i++) { out.push(m, flip(m)); m = rot(m); }
    return out.map((x) => x.map((r) => r.join('')).join('/'));
  }
  function viewTop(rng, level) {
    const dims = level === 1 ? [2, 2] : [3, 3], maxH = level === 1 ? 2 : 3;
    for (let t = 0; t < 300; t++) {
      const h = towers(rng, dims[0], dims[1], maxH), col = h.map((r) => r.map((v) => Array.from({ length: v }, () => rng.int(0, 2))));
      const top = h.map((r, x) => r.map((v, y) => (v ? col[x][y][v - 1] : -1)));
      const flat = [].concat.apply([], top);
      if (new Set(flat.filter((v) => v >= 0)).size < 2) continue;
      // tepe küpünün altında başka renk olan bir kule olmalı: "alttaki rengi görmeyiz" çeldiricisi
      const under = [];
      h.forEach((r, x) => r.forEach((v, y) => { if (v > 1 && col[x][y][v - 2] !== col[x][y][v - 1]) under.push([x, y]); }));
      if (!under.length) continue;
      const c = S.cubes(h, 40, null, null, (x, y, z) => col[x][y][z]), W = c.w + 40, H = c.h + 70;
      const stem = S.svg(W, H, '<g transform="translate(20 66)">' + c.inner + '</g>' + S.eye(W / 2, 22, 46, 1) +
        S.arrow(W / 2, 40, W / 2, 62, { color: S.STIL.accent }), { maxW: Math.min(W * 1.2, 360) });
      const cs = 80 / Math.max(dims[0], dims[1]);
      const mk = (tp) => ({ html: S.svg(100, 100, topGrid(tp, 50 - dims[0] * cs / 2, 50 - dims[1] * cs / 2, cs), { cls: 'opt-svg' }), key: 't' + tp.map((r) => r.join('')).join('/') });
      const forms = new Set(gridForms(top));
      const copy = () => top.map((r) => r.slice());
      const wrong = [];
      under.forEach((p) => { const w = copy(); w[p[0]][p[1]] = col[p[0]][p[1]][h[p[0]][p[1]] - 2]; wrong.push(w); });
      for (let k = 0; k < 20; k++) {
        const w = copy(), x = rng.int(0, dims[0] - 1), y = rng.int(0, dims[1] - 1);
        if (w[x][y] < 0) continue;
        if (rng.chance(0.5)) w[x][y] = (w[x][y] + rng.int(1, 2)) % 3;
        else { const x2 = rng.int(0, dims[0] - 1), y2 = rng.int(0, dims[1] - 1), v = w[x][y]; w[x][y] = w[x2][y2]; w[x2][y2] = v; }
        wrong.push(w);
      }
      const wrongOk = wrong.filter((w) => !gridForms(w).some((k) => forms.has(k)));
      if (wrongOk.length < 3) continue;
      const q = {
        prompt: 'Göz yapıya tam üstten bakıyor. Göz hangi renkleri görür?',
        stem: stem,
        meta: { heights: h, colors: col, top: top, kind: 'top' },
        explain: 'Üstten bakınca her kulenin yalnız en üstteki küpü görünür; alttaki küplerin rengi görünmez.',
      };
      return Q.finish(rng, q, mk(top), wrongOk.map(mk));
    }
    throw new Error('üstten görünüş üretilemedi');
  }

  B.GEN.view = function (rng, level) {
    // Kademeler ayrışsın (2026-12-05): Kolay küçük taban, Orta 3x3, Zor 4x3 ve 4 kat. Eskiden Orta, Kolay'ın alt kümesiydi.
    if (level <= 2 && rng.chance(0.35)) return viewTop(rng, level);
    const dims = [null, rng.pick([[2, 2], [3, 2], [2, 3]]), [3, 3], rng.pick([[4, 3], [3, 4]]), rng.pick([[4, 3], [3, 4]])][level], maxH = [0, 3, 3, 4, 4][level];
    // 1. kademede de iki yön ve üç kat: 2 kat ve hep soldan bakınca doğru cevap her soruda aynı çıkıyordu
    const side = rng.pick(['L', 'R']), tone = rng.pick(S.CUBE_TONES);
    let h, vL, vR;
    for (let t = 0; ; t++) {
      if (t > 400) throw new Error('kule üretilemedi');
      h = towers(rng, dims[0], dims[1], maxH);
      vL = viewLeft(h); vR = viewRight(h);
      const v = side === 'L' ? vL : vR;
      if (new Set(v).size < 2 || same(v, v.slice().reverse()) || same(vL, vR)) continue;
      break;
    }
    const v = side === 'L' ? vL : vR, other = side === 'L' ? vR : vL;
    const c = S.cubes(h, 40, tone), ex = 78, W = c.w + 2 * ex, H = c.h + 24;
    const ey = H - 26, ax = side === 'L' ? 36 : W - 36, dx = side === 'L' ? 1 : -1;
    const arrow = S.arrow(ax + dx * 14, ey - 18, ax + dx * 46, ey - 44, { color: S.STIL.accent });
    const stem = S.svg(W, H, '<g transform="translate(' + ex + ' 12)">' + c.inner + '</g>' + S.eye(ax, ey, 46, dx) + arrow, { maxW: Math.min(W * 1.2, 420) });
    const q = { stem: stem };
    q.prompt = 'Şekildeki göz yapıya ' + (side === 'L' ? 'soldan (sol yüzün karşısından)' : 'sağdan (sağ yüzün karşısından)') + ' bakıyor. Göz yapıyı nasıl görür?';
    q.meta = { heights: h, side: side, view: v };
    q.explain = (side === 'L' ? 'Soldan bakınca sütunları soldan sağa görürüz' : 'Sağdan bakınca sütunları sağ yüzün solundan sağına görürüz') +
      '. Her sütunda en yüksek kuleyi saymak gerekir, arkadaki alçak kuleler gizlenir: ' + v.join(', ') + ' küp yüksekliğinde.';
    const mk = (vv) => ({ html: S.svg(100, 100, silhouette(vv, maxH, tone), { cls: 'opt-svg' }), key: 'v' + vv.join(',') });
    const bump = (vv, i, d) => { const o = vv.slice(); o[i] += d; return o; };
    const ds = [v.slice().reverse(), other];
    for (let i = 0; i < v.length; i++) { if (v[i] < maxH) ds.push(bump(v, i, 1)); if (v[i] > 1) ds.push(bump(v, i, -1)); }
    const nudge = (vv) => { const i = rng.int(0, vv.length - 1), d = rng.pick([1, -1]); return vv[i] + d >= 1 && vv[i] + d <= maxH ? bump(vv, i, d) : null; };
    const spread = Q.spread(rng, v, nudge, (vv) => vv.join(','), { pool: [v.slice().reverse(), other] });
    return Q.finish(rng, q, mk(v), spread.concat(rng.shuffle(ds)).filter((a) => a.length === v.length).map(mk));
  };

  /* ---------- Küp Açılımı ---------- */
  const D4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const ck = (r, c) => r + ',' + c;
  function normalize(cells) {
    const r0 = Math.min.apply(null, cells.map((c) => c[0])), c0 = Math.min.apply(null, cells.map((c) => c[1]));
    return cells.map((c) => [c[0] - r0, c[1] - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }
  const cellsKey = (cells) => cells.map((c) => c.join()).join(';');
  /* Küp yuvarlanarak katlama: her kareye alta gelen yüz numarası yazılır; 6 kare 6 farklı yüz verirse açılımdır. */
  const MOVES = [
    [0, 1, (s) => ({ B: s.E, E: s.T, T: s.W, W: s.B, N: s.N, S: s.S })],
    [0, -1, (s) => ({ B: s.W, W: s.T, T: s.E, E: s.B, N: s.N, S: s.S })],
    [1, 0, (s) => ({ B: s.S, S: s.T, T: s.N, N: s.B, E: s.E, W: s.W })],
    [-1, 0, (s) => ({ B: s.N, N: s.T, T: s.S, S: s.B, E: s.E, W: s.W })],
  ];
  /* Her karenin katlanınca geldiği yüz (0-5). Açılım küp olmuyorsa en az iki kare aynı yüze gelir: üst üste binen kareler. */
  function foldFaces(cells) {
    const idx = new Map(cells.map((c, i) => [ck(c[0], c[1]), i])), face = Array(cells.length).fill(-1);
    const go = (i, st) => {
      face[i] = st.B;
      for (const m of MOVES) {
        const j = idx.get(ck(cells[i][0] + m[0], cells[i][1] + m[1]));
        if (j != null && face[j] < 0) go(j, m[2](st));
      }
    };
    go(0, { B: 0, T: 1, N: 2, S: 3, E: 4, W: 5 });
    return face;
  }
  function fold(cells) {
    if (cells.length !== 6) return null;
    const idx = new Map(cells.map((c, i) => [ck(c[0], c[1]), i])), face = Array(6).fill(-1);
    const go = (i, st) => {
      face[i] = st.B;
      for (const m of MOVES) {
        const j = idx.get(ck(cells[i][0] + m[0], cells[i][1] + m[1]));
        if (j != null && face[j] < 0) go(j, m[2](st));
      }
    };
    go(0, { B: 0, T: 1, N: 2, S: 3, E: 4, W: 5 });
    return face.every((x) => x >= 0) && new Set(face).size === 6 ? face : null;     // karşı yüz: no ^ 1
  }
  function connected(cells) {
    const set = new Set(cells.map((c) => ck(c[0], c[1]))), seen = new Set([ck(cells[0][0], cells[0][1])]), st = [cells[0]];
    while (st.length) {
      const c = st.pop();
      for (const d of D4) { const k = ck(c[0] + d[0], c[1] + d[1]); if (set.has(k) && !seen.has(k)) { seen.add(k); st.push([c[0] + d[0], c[1] + d[1]]); } }
    }
    return seen.size === cells.length;
  }
  function transforms(cells) {
    const out = [];
    let cur = cells;
    for (let i = 0; i < 4; i++) {
      cur = cur.map((c) => [c[1], -c[0]]);
      out.push(normalize(cur), normalize(cur.map((c) => [c[0], -c[1]])));
    }
    return out;
  }
  const freeKey = (cells) => transforms(cells).map(cellsKey).sort()[0];

  let HEX = null;
  function hexominoes() {
    if (HEX) return HEX;
    let cur = [[[0, 0]]];
    for (let n = 2; n <= 6; n++) {
      const seen = new Map();
      cur.forEach((sh) => {
        const set = new Set(sh.map((c) => ck(c[0], c[1])));
        sh.forEach((c) => D4.forEach((d) => {
          const nr = c[0] + d[0], nc = c[1] + d[1];
          if (set.has(ck(nr, nc))) return;
          const t = normalize(sh.concat([[nr, nc]])), k = cellsKey(t);
          if (!seen.has(k)) seen.set(k, t);
        }));
      });
      cur = Array.from(seen.values());
    }
    const run = (cells) => {
      const set = new Set(cells.map((c) => ck(c[0], c[1])));
      let best = 1;
      cells.forEach((c) => D4.forEach((d) => { let n = 1; while (set.has(ck(c[0] + d[0] * n, c[1] + d[1] * n))) n++; best = Math.max(best, n); }));
      return best;
    };
    const block = (cells) => { const set = new Set(cells.map((c) => ck(c[0], c[1]))); return cells.some((c) => set.has(ck(c[0] + 1, c[1])) && set.has(ck(c[0], c[1] + 1)) && set.has(ck(c[0] + 1, c[1] + 1))); };
    HEX = { all: cur, valid: [], easy: [], hard: [] };
    cur.forEach((cells) => {
      if (fold(cells)) HEX.valid.push(cells);
      else if (block(cells) || run(cells) >= 5) HEX.easy.push(cells);
      else HEX.hard.push(cells);
    });
    return HEX;
  }

  /* Açılımın türü ve çocuğa gösterilecek tek adımlık neden (2026-12-10, Kolay/Orta çeldirici dengesi).
     Sıra önemli, ilk tutan neden yazılır:
       blok:  dört kare kare gibi bir arada (2×2),
       sira:  beş ya da altı kare tek sırada,
       kusak: dört kare tek sırada (kuşak gibi dolanır), kalan iki kare aynı yanda: bir uç açık kalır,
       kose:  bir kareden iki yana üçer kare; üçlü sıranın ucu karşı yüze gelir, iki uç da aynı yüze biner,
       ince:  bunların hiçbiri, ancak adım adım katlayınca görülür (Zor'un işi),
       kup:   küp açılımı (kusak: true ise dört kare kuşak, biri üstte biri altta iki kapak).
     red: açıklamada kırmızı boyanacak karelerin sırası (cells dizisindeki yer); blue: köşedeki kare (yalnız kose). */
  function netTur(cells) {
    const at = new Map(cells.map((c, i) => [ck(c[0], c[1]), i])), has = (r, c) => at.has(ck(r, c)), ix = (r, c) => at.get(ck(r, c));
    let line = null;
    cells.forEach((c) => [[0, 1], [1, 0]].forEach((d) => {
      if (has(c[0] - d[0], c[1] - d[1])) return;
      const l = [];
      for (let n = 0; has(c[0] + d[0] * n, c[1] + d[1] * n); n++) l.push(ix(c[0] + d[0] * n, c[1] + d[1] * n));
      if (!line || l.length > line.l.length) line = { l: l, d: d };
    }));
    const rest = cells.map((_, i) => i).filter((i) => line.l.indexOf(i) < 0);
    const side = (i) => (line.d[0] === 0 ? Math.sign(cells[i][0] - cells[line.l[0]][0]) : Math.sign(cells[i][1] - cells[line.l[0]][1]));
    if (fold(cells)) return { tur: 'kup', kusak: line.l.length === 4, red: [] };
    for (const c of cells) if (has(c[0] + 1, c[1]) && has(c[0], c[1] + 1) && has(c[0] + 1, c[1] + 1)) return { tur: 'blok', red: [ix(c[0], c[1]), ix(c[0] + 1, c[1]), ix(c[0], c[1] + 1), ix(c[0] + 1, c[1] + 1)] };
    if (line.l.length >= 5) return { tur: 'sira', red: line.l };
    if (line.l.length === 4 && side(rest[0]) === side(rest[1])) return { tur: 'kusak', red: rest };
    for (const c of cells) for (const a of D4) for (const b of D4) {
      if (a[0] * b[0] + a[1] * b[1] !== 0) continue;   // dik iki yön
      if (has(c[0] + a[0], c[1] + a[1]) && has(c[0] + 2 * a[0], c[1] + 2 * a[1]) && has(c[0] + b[0], c[1] + b[1]) && has(c[0] + 2 * b[0], c[1] + 2 * b[1])) {
        return { tur: 'kose', red: [ix(c[0] + 2 * a[0], c[1] + 2 * a[1]), ix(c[0] + 2 * b[0], c[1] + 2 * b[1])], blue: ix(c[0], c[1]) };
      }
    }
    const f = foldFaces(cells), n = {};
    f.forEach((x) => { n[x] = (n[x] || 0) + 1; });
    return { tur: 'ince', red: cells.map((_, i) => i).filter((i) => n[f[i]] > 1) };
  }
  const NET_NEDEN = {
    blok: 'Kırmızı dört kare kare gibi bir arada: kapanmaz.',
    sira: 'Kırmızı beş kare tek sırada: biri fazla, üst üste biner.',
    kusak: 'Dört kare kuşak olur ama kırmızı iki kare aynı yanda: bir uç açık kalır.',
    kose: 'Mavi kare taban olursa kırmızı iki kare de tavana kalkar, üst üste biner.',
    ince: 'Kırmızı kareler katlanınca aynı yüze gelir, üst üste biner.',
  };


  /* Serbest şekil başına (dönme/ayna eşleri bir) havuz: tür, sınırlayıcı kutu, en uzun sıra ve bütün duruşları. */
  let NETP = null;
  function netHavuz() {
    if (NETP) return NETP;
    const by = new Map();
    hexominoes().all.forEach((cells) => {
      const k = freeKey(cells);
      if (!by.has(k)) {
        const R = Math.max.apply(null, cells.map((c) => c[0])) + 1, C = Math.max.apply(null, cells.map((c) => c[1])) + 1, t = netTur(cells);
        let run = 0;
        const set = new Set(cells.map((c) => ck(c[0], c[1])));
        cells.forEach((c) => [[0, 1], [1, 0]].forEach((d) => { let n = 0; while (set.has(ck(c[0] + d[0] * n, c[1] + d[1] * n))) n++; run = Math.max(run, n); }));
        by.set(k, { key: k, tur: t.tur, kusak: !!t.kusak, box: Math.min(R, C) + 'x' + Math.max(R, C), run: run, fixed: [] });
      }
      by.get(k).fixed.push(cells);
    });
    NETP = Array.from(by.values());
    return NETP;
  }

  function netDraw(cells, box, o) {
    o = o || {};
    const R = Math.max.apply(null, cells.map((c) => c[0])) + 1, C = Math.max.apply(null, cells.map((c) => c[1])) + 1;
    const cs = Math.min(box / C, box / R, o.max || 1e9), ox = (box - C * cs) / 2, oy = (box - R * cs) / 2;
    // kâğıt açılım: kenarlar katlama çizgisi gibi; renkli açılımda her yüz bir kil kare
    const T = S.STIL, lw = r1(Math.max(2, cs / 14));
    let s = '<g stroke="' + T.paperLine + '" stroke-width="' + lw + '" stroke-linejoin="round">';
    cells.forEach((c, i) => {
      const x = ox + c[1] * cs, y = oy + c[0] * cs;
      s += '<rect class="bz-lip" x="' + r1(x) + '" y="' + r1(y + cs * 0.06) + '" width="' + r1(cs) + '" height="' + r1(cs) + '" fill="' + T.paperLine + '"/>';
    });
    cells.forEach((c, i) => {
      const x = ox + c[1] * cs, y = oy + c[0] * cs;
      s += '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(cs) + '" height="' + r1(cs) + '" fill="' + T.paper + '"/>' +
        (o.fills && o.fills[i] ? '<g stroke="none">' + S.block(x + cs * 0.1, y + cs * 0.1, cs * 0.8, cs * 0.8, o.fills[i], { rx: cs * 0.16, flat: true }) +
          // şıklardaki renk işareti (daire, çarpı, artı…) açılımdaki yüzde de olsun: Sinan 2026-12-12 "bu soruda hata var" (şıkta işaret var, açılımda yoktu)
          (o.mark ? S.colorMark(o.fills[i], 'translate(' + r1(x + cs * 0.1) + ' ' + r1(y + cs * 0.1) + ') scale(' + (cs * 0.008).toFixed(3) + ')') : '') + '</g>' : '');
    });
    s += '</g>';
    if (o.labels) cells.forEach((c, i) => { s += S.text(ox + (c[1] + 0.5) * cs, oy + (c[0] + 0.5) * cs, o.labels[i], cs * 0.5); });
    return s;
  }
  const netOpt = (cells) => ({ html: S.svg(100, 100, '<g transform="translate(6 6)">' + netDraw(cells, 88, { max: 30 }) + '</g>', { cls: 'opt-svg' }), key: 'n' + freeKey(cells) });

  /* "Hangi açılım küp olur / olmaz?" (2026-12-10, çeldirici dengesi): şıklara bakıp "3×4 kutuya sığanı seç" kuralı
     Kolay'da %97, Orta'da %50 tutuyordu (soru biçimine göre ayrı ölçünce Orta %90, Zor %67). 11 küp açılımının 10'u 3×4
     kutuya sığar; eski Kolay çeldiricilerinin (blok, 5-6'lı sıra) hiçbiri sığmıyordu. Küp olmayan altıgenlerden 3×4 kutuya
     yalnız beşi sığar: iki kuşak, iki köşe, bir ince (netTur). Artık her soruda k3 çeldirici 3×4 kutuda (her biri yarı
     olasılıkla doğru şıkla aynı en uzun sıradan seçilir), gerisi 3×4 dışından. Görünüşten tahmin aşağı yukarı 1/(1+k3)
     olur; k3 küçüldükçe çeşit artar, sızıntı da. Ayar 3.000 soruluk ölçümle seçildi (tests/sizinti.test.js, kör kutu).
     Kolay: üç çeldiricinin de nedeni tek adımda gösterilir (blok, sira, kusak, kose). Doğru şık 1-4-1 ya da 2-3-1
       açılımı: merdiven (2-2-2) ve 3-3 açılımlarının görünüşünde (en uzun sıra 2, 2×5 kutu) eşi olan küp olmayan şekil
       yok, şıklara bakan bulurdu. O ikisi "olmaz" sorularında açılım olarak, Zor'da az da olsa cevap olarak gelir.
     Orta: tam bir ince çeldirici (3×4 dışındaki üçünden), öbürleri Kolay türünden; "olmaz" sorusunda olmayan açılım
       3×4 kutudaki iki kuşaktan biri, üç açılımın en az 1-2'si onunla aynı kutu ve en uzun sırada.
     Zor: bariz (blok, sıra) çeldirici yok; 3×4 kutudaki ince şekil hep var (Orta'da hiç yok: iki kademe aynı soruyu
       üretmez). Doğru şık çoğunlukla 2-3-1 açılımı (ince şekille aynı en uzun sıra). "Olmaz" sorusunda olmayan açılım
       3×4 kutudaki iki köşeden ya da ince şekil. */
  // k3: 3×4 kutudaki çeldirici sayısı (listeden rastgele), m: "olmaz" sorusunda olmayan açılımla aynı kutu ve en uzun
  // sıradaki en az açılım sayısı, g: Zor'da cevabın merdiven ya da 3-3 olma olasılığı, f3: Zor'da cevabın 2-3-1 olma olasılığı.
  const NET_AYAR = {
    1: { k3: [1, 1, 2, 2, 3] },
    2: { k3: [1, 2, 2], m: [1, 1, 2] },
    3: { k3: [2, 2, 3], m: [1, 2], g: 0.05, f3: 0.7 },
  };

  function netKO(rng, level, bicim) {
    const A = NET_AYAR[level], P = netHavuz(), feat = (e) => e.box + '|' + e.run, in34 = (e) => e.box === '3x4';
    const kolay = (e) => ['blok', 'sira', 'kusak', 'kose'].indexOf(e.tur) >= 0, zor = (e) => ['kusak', 'kose', 'ince'].indexOf(e.tur) >= 0;
    const yanlis = level === 3 ? zor : kolay;                                     // çeldirici türleri (ince şık ayrıca seçilir)
    const span = (shown) => Math.max.apply(null, shown.map((cells) => Math.max.apply(null, cells.map((c) => Math.max(c[0], c[1]))) + 1));
    const draw = (shown, q) => { const s = span(shown); q.options.forEach((o, i) => { o.html = S.svg(100, 100, '<g transform="translate(6 6)">' + netDraw(shown[i], 88, { max: Math.min(30, 88 / s) }) + '</g>', { cls: 'opt-svg' }); }); return s; };
    const mini = (cells, s) => { const t = netTur(cells); return S.svg(60, 60, '<g transform="translate(3 3)">' + netDraw(cells, 54, { fills: cells.map((_, i) => (t.red.indexOf(i) >= 0 ? 'red' : i === t.blue ? 'blue' : null)), max: 54 / s }) + '</g>', { cls: 'exp-net', maxW: 60 }); };
    // şıkkın nedeni küçük çizimin yanında durur (exp-sik satır içi esnek kutu: yazı çizimin sağında kırılır)
    // çizim harfle aynı öğede: dar ekranda yazı yanında sıkışıp küçülmesin
    const sik = (i, cells, s) => '<span class="exp-sik"><b>' + 'ABCD'[i] + ' ' + mini(cells, s) + '</b> <span>' + NET_NEDEN[netTur(cells).tur] + '</span></span>';
    const target = S.isoCube({ T: 'paper', S: 'paper', E: 'paper' }, 34);
    const stem = S.svg(target.w, target.h, target.inner, { maxW: 84 });
    // her şekil rastgele bir duruşla çizilir; şık anahtarı serbest şekildir (dönme/ayna eşi iki şık aynı soruda olmaz)
    const finish = (q, right, list, lead) => {
      const cells = new Map(list.map((e) => [e.key, rng.pick(e.fixed)])), keys = new Set(lead.map((e) => 'n' + e.key));
      Q.finish(rng, q, netOpt(right), list.map((e) => netOpt(cells.get(e.key))), 4, { need: { ok: (d) => keys.has(d.key), count: lead.length } });
      const shown = q.options.map((o, i) => (i === q.answer ? right : cells.get(o.key.slice(1))));
      return { shown: shown, s: draw(shown, q) };
    };
    if (bicim === 'olmaz') {
      const badE = rng.pick(P.filter((e) => in34(e) && (level === 2 ? e.tur === 'kusak' : e.tur === 'kose' || e.tur === 'ince')));   // Orta kuşak, Zor köşe ya da ince
      const nets = rng.shuffle(P.filter((e) => e.tur === 'kup')), same = nets.filter((e) => feat(e) === feat(badE));
      const lead = same.slice(0, rng.pick(A.m));
      const bad = rng.pick(badE.fixed);
      const q = { prompt: 'Hangi açılım katlanınca küp olmaz?', stem: stem };
      const r = finish(q, bad, lead.concat(nets.filter((e) => lead.indexOf(e) < 0)), lead);
      q.meta = { bad: bad, kind: 'olmaz', tur: badE.tur, good: r.shown.filter((_, i) => i !== q.answer) };
      q.sim = badE.key;
      q.key = 'olmaz:' + q.options.map((o) => o.key).sort().join();
      q.explain = 'Öbür üç açılımı katlayınca 6 kare küpün 6 ayrı yüzü olur. ' + 'ABCD'[q.answer] + ' küp olmaz:<br>' + sik(q.answer, bad, r.s);
      return q;
    }
    const goods = P.filter((e) => e.tur === 'kup' && in34(e) && e.run >= 3);
    const gs = A.f3 == null ? goods : goods.filter((e) => (e.run === 3) === rng.chance(A.f3));
    const goodE = A.g && rng.chance(A.g) ? rng.pick(P.filter((e) => e.tur === 'kup' && goods.indexOf(e) < 0)) : rng.pick(gs), good = rng.pick(goodE.fixed);
    const k3 = rng.pick(A.k3);
    const lead = [];
    // Orta: tam bir ince çeldirici, 3×4 dışından; Zor: 3×4 kutudaki ince şekil hep var (Zor'da başka ince de gelebilir)
    if (level >= 2) lead.push(rng.pick(P.filter((e) => e.tur === 'ince' && in34(e) === (level === 3))));
    // 3×4 kutudaki çeldiriciler: doğru şıkla aynı en uzun sıradakiler yarı olasılıkla öne alınır
    const p34 = rng.shuffle(P.filter((e) => in34(e) && yanlis(e) && lead.indexOf(e) < 0));
    const near = p34.filter((e) => e.run === goodE.run && rng.chance(0.5));
    near.concat(p34.filter((e) => near.indexOf(e) < 0)).slice(0, Math.min(k3 - lead.filter(in34).length, 3 - lead.length)).forEach((e) => lead.push(e));
    const rest = rng.shuffle(P.filter((e) => !in34(e) && yanlis(e)));            // 3×4 dışından
    const q = { prompt: 'Hangi açılım katlanınca bir küp olur?', stem: stem };
    const r = finish(q, good, lead.concat(rest).slice(0, 8), lead);
    q.meta = { good: good, kind: 'hangi', bad: r.shown.filter((_, i) => i !== q.answer) };
    q.sim = goodE.key;                                                              // aynı açılım turda tekrar etmesin
    q.key = q.options.map((o) => o.key).sort().join();                              // gövde hep aynı küp: soruyu şıklar belirler
    q.explain = 'ABCD'[q.answer] + ' küp olur: ' +
      (goodE.kusak ? 'dört kare kuşak gibi dolanır, biri üstte biri altta iki kare iki ucu kapatır.' : 'katlayınca 6 kare küpün 6 ayrı yüzü olur.') +
      ' Öbürleri olmaz:' + q.options.map((o, i) => (i === q.answer ? '' : '<br>' + sik(i, r.shown[i], r.s))).join('');
    return q;
  }

  B.GEN.net = function (rng, level) {
    const H = hexominoes();
    /* "Hangi açılım küp olur?" Orta (2026-12-09): bir ince çeldirici; eskiden üçü de inceydi ve dört açılımı kafada
       katlamak Zor'daki "karşı yüz" sorusundan daha ağırdı (ilk gerçek veride 3 yanlışın 3'ü Orta'da).
       "Hangisi küp OLMAZ?" (2026-12-09, çeşit): üç şık gerçek açılım, biri değil. Kolay'da yok.
       Kolay, Orta ve Zor'un bu iki biçimi 2026-12-10'dan beri netKO'da (çeldirici dengesi); aşağıdaki eski "hangi" dalı
       yalnız 4. kademede çalışır. */
    const bicim = level === 2 ? (rng.chance(0.35) ? 'olmaz' : 'hangi') : level === 3 ? rng.pick(['hangi', 'karsi', 'olmaz']) : 'hangi';
    if (level <= 2 || (level === 3 && bicim !== 'karsi')) return netKO(rng, level, bicim);
    if (bicim === 'hangi') {
      const good = rng.pick(H.valid), uniq = (pool) => { const seen = new Set(), out = []; rng.shuffle(pool).forEach((cells) => { const k = freeKey(cells); if (!seen.has(k)) { seen.add(k); out.push(cells); } }); return out; };
      const cand = level === 1 ? uniq(H.easy) : level === 2 ? uniq(H.hard).slice(0, 1).concat(uniq(H.easy)) : uniq(H.hard);
      const hardKey = level === 2 ? netOpt(cand[0]).key : null;
      // çeldirici üçlüsü Q.finish'te seçilir: doğru açılım ne hep "en farklı" ne de hep "en tipik" şık olur
      const q = { prompt: 'Hangi açılım katlanınca bir küp olur?', stem: '' };
      const target = S.isoCube({ T: 'paper', S: 'paper', E: 'paper' }, 34);
      q.stem = S.svg(target.w, target.h, target.inner, { maxW: 84 });
      q.meta = { good: good, kind: 'hangi' };
      q.sim = freeKey(good);                       // 11 küp açılımı var: aynı açılım turda tekrar etmesin
      Q.finish(rng, q, netOpt(good), cand.map(netOpt), 4, hardKey ? { need: { ok: (d) => d.key === hardKey, count: 1 } } : null);
      const byKey = new Map(cand.map((c) => [netOpt(c).key, c]));
      q.meta.bad = q.options.filter((_, i) => i !== q.answer).map((o) => byKey.get(o.key));
      // dört şıkta kareler aynı boyda çizilir (Sinan 2026-12-05): en geniş açılıma göre ortak kare boyu
      const shown = q.options.map((o, i) => (i === q.answer ? good : byKey.get(o.key)));
      const span = Math.max.apply(null, shown.map((cells) => Math.max.apply(null, cells.map((c) => Math.max(c[0], c[1]))) + 1));
      q.options.forEach((o, i) => { o.html = S.svg(100, 100, '<g transform="translate(6 6)">' + netDraw(shown[i], 88, { max: Math.min(30, 88 / span) }) + '</g>', { cls: 'opt-svg' }); });
      q.key = q.options.map((o) => o.key).sort().join();   // gövde hep aynı küp: soruyu şıklar belirler
      // açıklama: yanlış her açılımda katlanınca aynı yüze gelen (üst üste binen) kareler boyalı gösterilir
      const clash = (cells) => { const f = foldFaces(cells), n = {}; f.forEach((x) => { n[x] = (n[x] || 0) + 1; }); return cells.map((_, i) => (n[f[i]] > 1 ? 'red' : null)); };
      const mini = (cells) => S.svg(60, 60, '<g transform="translate(3 3)">' + netDraw(cells, 54, { fills: clash(cells), max: 54 / span }) + '</g>', { cls: 'exp-net', maxW: 60 });
      q.explain = 'Küpün 6 yüzü var. Doğru açılımı katlayınca 6 kare 6 ayrı yüz olur. Öbür açılımlarda kırmızı kareler katlanınca aynı yüze gelir, üst üste biner; bir yüz de boş kalır: ' +
        q.options.map((o, i) => (i === q.answer ? '' : '<span class="exp-sik"><b>' + 'ABCD'[i] + '</b> ' + mini(shown[i]) + '</span>')).join(' ');
      return q;
    }
    if (level === 3) {
      const cells = rng.pick(H.valid), face = fold(cells), cols = rng.shuffle(PAL);
      const a = rng.int(0, 5), opp = face.indexOf(face[a] ^ 1);
      const q = { prompt: 'Bu açılım katlanıp küp yapılınca ' + nameOf(cols[a]) + ' yüzün tam karşısındaki yüz hangi renk olur?' };
      q.stem = S.svg(300, 280, '<g transform="translate(20 10)">' + netDraw(cells, 260, { fills: cols, max: 60, mark: true }) + '</g>', { maxW: 340 });
      q.meta = { cells: cells, colors: cols, ask: a, opposite: opp, kind: 'karsi' };
      q.sim = freeKey(cells);
      q.explain = 'Açılımı katlayınca ' + nameOf(cols[a]) + ' yüzün karşısına ' + nameOf(cols[opp]) + ' yüz gelir. Diğer dört renk ' + nameOf(cols[a]) + ' yüzün yanındaki yüzlerdir.';
      const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== a && i !== opp);
      return Q.finish(rng, q, colorOpt(cols[opp]), rng.shuffle(others).map((i) => colorOpt(cols[i])));
    }
    // 4. kademe: 7 kare çizilmiş, hangisi çıkarılırsa küp açılımı olur?
    const good = rng.pick(H.valid), set = new Set(good.map((c) => ck(c[0], c[1])));
    const adds = [];
    good.forEach((c) => D4.forEach((d) => { const r = c[0] + d[0], k = c[1] + d[1]; if (!set.has(ck(r, k))) adds.push([r, k]); }));
    const cells = normalize(good.concat([rng.pick(adds)]));
    if (Math.max.apply(null, cells.map((c) => c[0])) > 5 || Math.max.apply(null, cells.map((c) => c[1])) > 5) throw new Error('çok geniş');
    const removable = [], blocked = [];
    cells.forEach((_, i) => {
      const rest = cells.filter((__, j) => j !== i);
      (connected(rest) && fold(normalize(rest)) ? removable : blocked).push(i);
    });
    if (blocked.length < 3) throw new Error('yetersiz çeldirici');
    const label = rng.shuffle([1, 2, 3, 4, 5, 6, 7]), ans = rng.pick(removable);
    const q = { prompt: 'Bir küp açılımı için 7 kare çizilmiş ama 1 kare fazla. Hangi kareyi çıkarırsak açılım küp olur?' };
    q.stem = S.svg(300, 280, '<g transform="translate(20 10)">' + netDraw(cells, 260, { labels: label, max: 52 }) + '</g>', { maxW: 340 });
    q.meta = { cells: cells, labels: label, removable: removable.map((i) => label[i]), answer: label[ans] };
    q.sim = freeKey(good);
    q.explain = 'Küpün 6 yüzü var, açılımda 6 kare olmalı. ' + label[ans] + ' numaralı kareyi çıkarınca kalan 6 kare katlanınca üst üste binmeden 6 farklı yüz oluşturur.';
    return Q.finish(rng, q, Q.num(label[ans]), rng.shuffle(blocked).map((i) => Q.num(label[i])));
  };

  B.Net = { fold: fold, foldFaces: foldFaces, hexominoes: hexominoes, freeKey: freeKey, connected: connected, normalize: normalize, tur: netTur };

  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
