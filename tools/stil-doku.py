#!/usr/bin/env python3
"""Stil dokuları: vektör çizilen şekillerin (Örüntü, Tablo, Benzetme, Desen, ızgara, küp...) stil kaplaması.

Hazır resim olamayan şekiller (dolgu, kenar, dönme ve sayı kuralları tam geometri ister) seçili stilin dokusuyla boyanır
(js/shapes.js RESIM.kaplama, KAPLAMA). Bu betik her stil ve altı soru rengi için döşenebilir bir doku karosu üretir:

    assets/stil/<stil>/doku-<renk>.webp   256 px = 128 birim (bir şekilden büyük: şeklin içinde tekrar görünmez)
    assets/stil/doku.json                 stil başına kenar renkleri (tools/stil-resim.js bunu js/stil-resim.js'e yazar)

Renkler Canva stil çizimlerinden (assets/stil/<stil>/<şekil>-<renk>.webp) ölçülür ve soru renkleri birbirinden ayrılsın diye
oyunun kendi paletiyle yarı yarıya karıştırılır. Desen sayısaldır (FFT ile süzülmüş gürültü): karonun kenarları kusursuz birleşir.

Kullanım: python3 tools/stil-doku.py   (sonra node tools/stil-resim.js && node tools/surum.js)
Gerekenler: numpy, Pillow."""
import json, os, sys
import numpy as np
from PIL import Image

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
N = 256
STILLER = ['ahsap', 'kagit', 'kece', 'kil', 'bilimsel', 'editoryal']
RENKLER = ['red', 'blue', 'yellow', 'green', 'purple', 'orange']
OLCU_SEKIL = ['carpi', 'halka', 'uckol', 'dalga', 'zikzak']          # tek malzemeli, her stilde çizilmiş şekiller
# oyunun paleti (js/shapes.js COLORS): dolgu, kenar
PALET = {'red': ('#f0525f', '#b02c42'), 'blue': ('#3f8ef5', '#1f57b4'), 'yellow': ('#ffd23a', '#c08a0c'),
         'green': ('#37c06b', '#1a8345'), 'purple': ('#a467f0', '#6c3ab8'), 'orange': ('#ff9636', '#c05c17')}
hex3 = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
hexle = lambda v: '#%02x%02x%02x' % tuple(int(round(min(255, max(0, x)))) for x in v)


def olc(stil, renk):
    """Stil çizimlerinin bu renkteki koyu, orta ve açık tonu (parlaklık sırasına göre dilim ortalamaları)."""
    px = []
    for s in OLCU_SEKIL:
        a = np.asarray(Image.open(os.path.join(KOK, 'assets', 'stil', stil, '%s-%s.webp' % (s, renk))).convert('RGBA')).astype(float)
        px.append(a[a[..., 3] > 250][:, :3])
    px = np.concatenate(px)
    sira = np.argsort(px @ np.array([.299, .587, .114]))
    dilim = lambda lo, hi: px[sira[int(len(sira) * lo):int(len(sira) * hi)]].mean(0)
    return dilim(.02, .12), dilim(.4, .6), dilim(.88, .98)


def gurultu(tohum, sx, sy=None):
    """Dönemli gürültü: beyaz gürültünün alçak geçirgen süzülmüşü, -1..1. sx, sy: piksel cinsinden irilik."""
    sy = sx if sy is None else sy
    F = np.fft.fft2(np.random.RandomState(tohum).randn(N, N))
    fx, fy = np.fft.fftfreq(N)[None, :], np.fft.fftfreq(N)[:, None]
    o = np.real(np.fft.ifft2(F * np.exp(-2 * np.pi ** 2 * ((fx * sx) ** 2 + (fy * sy) ** 2))))
    o -= o.mean()
    return o / (np.abs(o).max() + 1e-9)


yy, xx = np.mgrid[0:N, 0:N] / N


def desen(stil):
    """Stilin parlaklık deseni (-1 koyu .. 1 açık) ve gücü."""
    if stil == 'ahsap':        # düze yakın ince koyu damarlar, yatay lifler
        egri = gurultu(1, 70, 26) * 0.55 + gurultu(2, 110, 60) * 0.5
        s = np.sin(2 * np.pi * (yy * 15 + egri * 1.1))
        damar = -np.clip((s - 0.72) / 0.28, 0, 1) ** 1.3
        return damar * 0.6 + gurultu(3, 30, 1.6) * 0.3 + gurultu(4, 80, 40) * 0.25, 0.6
    if stil == 'kagit':        # neredeyse düz, ince kâğıt dokusu
        return gurultu(5, 1.6) * 0.5 + gurultu(6, 10, 3) * 0.3 + gurultu(7, 60) * 0.25, 0.14
    if stil == 'kece':         # tüylü, sık
        return gurultu(8, 1.5) * 0.7 + gurultu(9, 4, 1.2) * 0.45 + gurultu(10, 1.2, 4) * 0.45 + gurultu(11, 70) * 0.12, 0.55
    if stil == 'kil':          # pürüzsüz, hafif dalgalı
        return gurultu(12, 60) * 0.6 + gurultu(13, 14) * 0.2 + gurultu(14, 1.8) * 0.15, 0.2
    if stil == 'bilimsel':     # ince çapraz tarama ve seyrek benek (gravür)
        tarama = np.sin(2 * np.pi * (xx + yy) * 30 + gurultu(15, 40) * 1.0)
        tarama = -np.clip((tarama - 0.4) / 0.6, 0, 1)
        benek = -np.clip((gurultu(16, 1.6) - 0.5) / 0.5, 0, 1)
        return tarama * 0.6 + benek * 0.8 + gurultu(17, 60) * 0.3, 0.5
    if stil == 'editoryal':    # suluboya: iri lekeler, kâğıt dokusu
        return gurultu(18, 45) * 0.9 + gurultu(19, 16) * 0.55 + gurultu(20, 6) * 0.25 + gurultu(21, 1.8) * 0.25, 0.85
    raise ValueError(stil)


def main():
    kenar = {}
    for st in STILLER:
        L, guc = desen(st)
        L = np.clip(L * guc, -1, 1)[..., None]
        kenar[st] = {}
        for c in RENKLER:
            koyu, orta, acik = olc(st, c)
            orta = (orta + hex3(PALET[c][0])) / 2          # soru renkleri ayrışsın: palete yarı yarıya yaklaş
            koyu = (koyu + hex3(PALET[c][1])) / 2
            acik = np.maximum(acik, orta)
            img = np.where(L >= 0, orta + (acik - orta) * L * 0.8, orta + (koyu - orta) * (-L))
            Image.fromarray(np.clip(img, 0, 255).astype('uint8'), 'RGB').save(
                os.path.join(KOK, 'assets', 'stil', st, 'doku-%s.webp' % c), quality=86, method=6)
            kenar[st][c] = hexle(koyu * 0.9)
    json.dump({'kenar': kenar}, open(os.path.join(KOK, 'assets', 'stil', 'doku.json'), 'w'), indent=1, sort_keys=True)
    print('doku:', len(STILLER) * len(RENKLER), 'karo')


if __name__ == '__main__':
    main()
