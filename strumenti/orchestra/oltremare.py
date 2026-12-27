# OLTREMARE: brano originale, orchestra barocca con ritmica moderna. python oltremare.py -> oltremare.mp3
import numpy as np, subprocess, sys
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
from sf import SF, SR
S = SF('../../schede/orchestra/MuseScore_General.sf3'); R = np.random.default_rng(7); BPM = 122; OTT = 30 / BPM
SEM = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'Bb': 10, 'B': 11}
midi = lambda n: SEM[n[:-1]] + 12 * (int(n[-1]) + 1)
def acc(a): m = a.endswith('m'); r = SEM[a[:-1] if m else a]; return [r, r + (3 if m else 4), r + 7]
con = lambda x: x - 65536 if x > 32767 else x
tc = lambda x: 2 ** (x / 1200)
STRUM = { # banco, numero, volume, posizione, riverbero
 'violini': (20, 48, .85, -.35, .3), 'violini2': (25, 48, .6, -.1, .3), 'viole': (30, 48, .6, .2, .3), 'celli': (40, 48, .8, .4, .25), 'archi': (0, 49, .5, 0, .4),
 'solista': (0, 40, .5, -.2, .3), 'oboe': (0, 68, .95, .15, .32), 'flauto': (0, 73, .8, .1, .38), 'corni': (0, 60, .5, -.25, .45), 'coro': (0, 52, .45, 0, .5),
 'cembalo': (0, 6, .62, .3, .2), 'arpa': (0, 46, .7, -.3, .35), 'basso': (0, 33, 1.0, 0, .02), 'timpani': (0, 47, .8, .1, .35), 'batteria': (128, 0, .75, 0, .1)}
piste = {}; N = 0
def nota(st, m, t, dur, vel=95):
    b, p, _, pos, _ = STRUM[st]; t = max(0, t + R.normal(0, .004)); vel = int(np.clip(vel + R.normal(0, 4), 20, 127))
    for z, y in S.trova(b, p, m, vel):
        h = S.sh[y[53]]; w = S.onda(y[53]); g = lambda k, d=0: con(y.get(k, d % 65536)) + con(z.get(k, 0))
        root = y.get(58, h[6]); root = h[6] if root > 127 else root
        r = 2 ** (((m - root) * y.get(56, 100) / 100 + h[7] / 100 + g(51) + g(52) / 100) / 12) * h[5] / SR
        at, ho, de, su, re = tc(g(34, -12000)), tc(g(35, -12000)), tc(g(36, -12000)), 10 ** (-max(0, g(37)) / 200), min(tc(g(38, -12000)), 1.2)
        loop = y.get(54, 0) & 1; suona = dur if loop or b != 128 else 9; tot = suona + re
        if not loop: tot = min(tot, len(w) / r / SR)
        n = int(tot * SR); q = np.arange(n) * r; ls, le = h[3], h[4]
        if loop and le > ls + 8: q = np.where(q >= le, ls + (q - ls) % (le - ls), q)
        x = np.interp(q, np.arange(len(w)), w, right=0); T = np.arange(n) / SR
        e = np.minimum(1, T / max(at, .002)); d0 = at + ho; e = np.where(T > d0, np.maximum(su, 10 ** (-5 * (T - d0) / max(de, .01))), e)
        i = int(suona * SR)
        if i < n: e = e * np.where(T > suona, 10 ** (-3.2 * (T - suona) / max(re, .03)), 1)
        k = min(200, n); e[-k:] *= np.linspace(1, 0, k)
        fc = g(8, 13500) if 8 in y or 8 in z else 13500
        if fc < 13000: f = min(8.176 * 2 ** (fc / 1200) * (.55 + .45 * vel / 127), 19000); a = np.exp(-2 * np.pi * f / SR); x = lfilter([1 - a], [1, -a], x)
        x = x * e * (vel / 127) ** 1.7 * 10 ** (-max(0, g(48)) * .4 / 200)
        pan = np.clip(g(17) / 500 * .6 + pos, -1, 1); a = (pan + 1) * np.pi / 4; o = int(t * SR); P = piste.setdefault(st, np.zeros((2, N)))
        n = min(n, N - o); P[0, o:o+n] += x[:n] * np.cos(a); P[1, o:o+n] += x[:n] * np.sin(a)
def melodia(st, righe, bat, tr=0, vel=98, lega=.98):
    s = ' '.join(righe.split('|')).split(); i = 0
    while i < len(s):
        k = 1
        while i + k < len(s) and s[i+k] == '.': k += 1
        if s[i] not in '.-': nota(st, midi(s[i]) + tr, (bat * 8 + i) * OTT, k * OTT * lega, vel + (6 if i % 8 == 0 else 0))
        i += k
def vicino(a, base): return sorted(base + (n - base) % 12 for n in a)
TEMA_A = 'B4 . E5 . G5 . F#5 E5|F#5 . . D5 B4 . . .|C5 . E5 . G5 . A5 G5|G5 . F#5 . D5 . . .|E5 . A5 . C6 . B5 A5|B5 . G5 . E5 . . .|E5 . G5 F#5 E5 . C5 .|D#5 . . . F#5 . . .|B4 . E5 . G5 . F#5 E5|F#5 . . G5 F#5 D5 B4 .|C5 . E5 . G5 . C6 B5|B5 . A5 G5 D5 . . .|E5 . A5 . C6 . B5 A5|B5 . A5 . F#5 . D#5 .|E5 . . . G5 F#5 E5 D#5|E5 . . . . . - -'
TEMA_B = 'B5 . . . E6 . . D6|C6 . . B5 G5 . . .|B5 . . A5 B5 . D6 .|A5 . . . . . F#5 G5|A5 . . . C6 . . E6|B5 . . A5 G5 . . .|E5 . G5 . C6 . B5 .|B5 . . . D#6 . F#6 .|E6 . . . B5 . . E6|E6 . . D6 C6 . . .|D6 . . C6 B5 . D6 .|A5 . . . . . D6 C6|C6 . B5 A5 C6 . E6 .|D#6 . . C6 B5 . A5 .|G5 . . F#5 E5 . . .|E6 . . . . . - -'
CONTRO = 'G4 . . . B4 . . .|G4 . . . E4 . . .|D4 . . . G4 . . .|F#4 . . . D4 . . .|E4 . . . A4 . . .|G4 . . . B4 . . .|C5 . . . G4 . . .|F#4 . . . B4 . . .|B4 . . . G4 . . .|G4 . . . E4 . . .|B4 . . . G4 . . .|F#4 . . . A4 . . .|A4 . . . E4 . . .|F#4 . . . D#4 . . .|E4 . . . G4 . . .|G4 . . . . . . .'
PONTE = 'E5 . . . G5 . . .|F#5 . . . A5 . . .|D5 . F#5 . B5 . . .|G5 . . . E5 . . .|C5 . E5 . A5 . . .|F#5 . A5 . D6 . . .|B5 . . . G5 . . .|F#5 . A5 . D#6 . F#6 .'
PARTI = [('intro', 'Em Em C D Em Em C B', 0), ('A', 'Em Bm C G Am Em C B Em Bm C G Am B Em Em', 0), ('B', 'Em C G D Am Em C B Em C G D Am B Em Em', 0), ('ponte', 'C D Bm Em Am D G B', 0), ('B2', 'Em C G D Am Em C B Em C G D Am B Em Em', 2), ('fine', 'Em C D Em', 2)]
for _, a, _ in PARTI:
    N += len(a.split())
N = int((N * 8 * OTT + 4) * SR); B0 = 0
for nome, A, tr in PARTI:
    A = A.split(); L = len(A)
    for i, ch in enumerate(A):
        a = [n + tr for n in acc(ch)]; b = B0 + i; t = b * 8 * OTT; pieno = nome[0] == 'B'; ultima = nome == 'fine' and i == L - 1
        bas = 28 + (a[0] - 28) % 12; arp = vicino(a, 60)
        if ultima:
            for st, base in (('violini', 76), ('violini2', 67), ('viole', 59), ('celli', 43), ('cembalo', 60), ('corni', 55)):
                for m in vicino(a, base)[:3 if st != 'celli' else 1]: nota(st, m, t, 6 * OTT, 108)
            nota('basso', bas, t, 6 * OTT, 110); nota('timpani', 36 + (a[0] - 36) % 12, t, 2, 118); nota('batteria', 49, t, 4, 112); nota('batteria', 36, t, 1, 115); continue
        # clavicembalo in sedicesimi
        if nome != 'ponte':
            G = arp + [arp[0] + 12]; F = [0, 2, 1, 2, 3, 2, 1, 2] * 2
            for k in range(16): nota('cembalo', G[F[k]] + (0 if not pieno else 12 * (k % 4 == 0)), t + k * OTT / 2, OTT * .6, 92 if k % 4 == 0 else 74)
        else:
            H = arp + [n + 12 for n in arp]
            for k in range(8): nota('arpa', H[[0, 1, 2, 3, 4, 3, 2, 1][k]] - 12 * (k == 0), t + k * OTT, OTT * 2, 84)
            for m in vicino(a, 59): nota('archi', m, t, 7.8 * OTT, 72)
            for m in vicino(a, 62): nota('coro', m, t, 7.8 * OTT, 74)
            nota('celli', 40 + (a[0] - 40) % 12, t, 7.8 * OTT, 84)
        # archi che spingono
        if (nome == 'intro' and i >= 4) or pieno or nome == 'fine' or (nome == 'A' and i >= 8):
            for k in range(16 if pieno or nome == 'fine' else 8):
                pas = OTT / 2 if pieno or nome == 'fine' else OTT; v = (92 if k % 4 == 0 else 70) - (8 if nome == 'A' else 0); X = vicino(a, 62)
                nota('violini2', X[[2, 1, 0, 1][k % 4]], t + k * pas, pas * .8, v); 
                if k % 2 == 0: nota('viole', vicino(a, 55)[(k // 2) % 3], t + k * pas, pas * 1.6, v)
        if nome in ('A',):
            for m in vicino(a, 57): nota('archi', m, t, 7.7 * OTT, 60)
        if pieno or nome == 'fine':
            for m in vicino(a, 55): nota('archi', m, t, 7.8 * OTT, 82)
            nota('celli', 40 + (a[0] - 40) % 12, t, 3.8 * OTT, 98); nota('celli', 40 + (a[2] - 40) % 12, t + 4 * OTT, 3.8 * OTT, 92)
        # basso e batteria
        if nome != 'ponte' and (nome != 'intro' or i >= 4):
            for k, (q, l) in enumerate(((0, 1.4), (1.5, .4), (2, .9), (3, .9), (4, 1.4), (5.5, .4), (6, .9), (7, .9))):
                nota('basso', bas + (12 if q in (3, 7) and pieno else 7 if q == 6 else 0), t + q * OTT, l * OTT, 108 if q in (0, 4) else 92)
            forte = 0 if pieno or nome == 'fine' else -14
            for q in (0, 3, 4) if pieno else (0, 4): nota('batteria', 36, t + q * OTT, .5, 112 + forte)
            for q in (2, 6): nota('batteria', 38, t + q * OTT, .5, 104 + forte)
            for k in range(16 if pieno else 8): nota('batteria', 42, t + k * OTT / (2 if pieno else 1), .1, (84 if k % 2 == 0 else 56) + forte)
            if i == L - 1 or i == 7:
                for k, m in enumerate((50, 50, 48, 48, 45, 45, 43, 43)): nota('batteria', m, t + (4 + k / 2) * OTT, .4, 84 + 4 * k)
        elif nome == 'ponte' and i >= 6:
            for k in range(16): nota('batteria', 38, t + k * OTT / 2, .2, 34 + (i - 6) * 30 + k * 2)
        if i == 0 and nome != 'intro' or (nome == 'intro' and i == 4) or (pieno and i == 8): nota('batteria', 49, t, 3, 100 if nome != 'ponte' else 70)
        if (nome == 'intro' and i in (0, 2, 4, 6)) or (pieno and i % 4 == 0) or nome == 'fine': nota('timpani', 36 + (a[0] - 36) % 12, t, 1.5, 100)
        if (nome == 'intro' and i == 7) or (nome == 'ponte' and i == 7):
            for k in range(16): nota('timpani', 36 + (a[0] - 36) % 12, t + k * OTT / 2, .3, 50 + 4 * k)
    if nome == 'A':
        melodia('oboe', TEMA_A, B0, tr, 100); melodia('solista', '|'.join(TEMA_A.split('|')[8:]), B0 + 8, tr, 84)
    if nome[0] == 'B':
        melodia('violini', TEMA_B, B0, tr, 112); melodia('solista', TEMA_B, B0, tr, 96); melodia('corni', CONTRO, B0, tr, 88)
        melodia('violini2', TEMA_B, B0, tr - 12, 92)
        if nome == 'B2': melodia('oboe', TEMA_B, B0, tr, 98); melodia('coro', CONTRO, B0, tr + 12, 84)
    if nome == 'ponte': melodia('flauto', PONTE, B0, tr, 98); melodia('oboe', '|'.join(PONTE.split('|')[4:]), B0 + 4, tr - 12, 80)
    if nome == 'fine': melodia('violini', 'E6 . B5 . G5 . B5 .|C6 . G5 . E5 . G5 .|D6 . A5 . F#5 G5 A5 B5', B0, tr, 112); melodia('oboe', 'E6 . B5 . G5 . B5 .|C6 . G5 . E5 . G5 .|D6 . A5 . F#5 G5 A5 B5', B0, tr - 12, 98)
    B0 += L
# sala
n = int(2.2 * SR); T = np.arange(n) / SR; eco = R.normal(0, 1, (2, n)) * 10 ** (-3 * T / 2.0) * np.minimum(1, T / .012); eco = np.array([lfilter([.35], [1, -.65], e) for e in eco]); eco /= np.sqrt((eco ** 2).sum(1, keepdims=True))
mix = np.zeros((2, N)); mand = np.zeros((2, N))
for st, P in piste.items():
    _, _, v, _, r = STRUM[st]; rms = np.sqrt((P[:, np.abs(P).sum(0) > 1e-4] ** 2).mean()); X = P * v * (.1 / rms) * LIV[st] if (LIV := {'violini': 1.05, 'violini2': .5, 'viole': .4, 'celli': .6, 'archi': .5, 'solista': .55, 'oboe': .85, 'flauto': .85, 'corni': .5, 'coro': .5, 'cembalo': .5, 'arpa': .6, 'basso': .7, 'timpani': .6, 'batteria': .75}) else 0
    if st not in ('basso', 'batteria', 'timpani'): X = sosfilt(butter(2, 110, 'high', fs=SR, output='sos'), X)
    mix += X; mand += X * r; print(st, 'forza', round(20 * np.log10(np.sqrt((X ** 2).mean())), 1))
mix += np.array([fftconvolve(mand[k], eco[k])[:N] for k in (0, 1)]) * .9
mix = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), mix); mix /= np.sqrt((mix ** 2).mean()) / .16; mix = np.tanh(mix * .85) / .85 * .82
mix[:, -int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); print('durata', N / SR, 'picco', np.abs(mix).max())
raw = (np.clip(mix, -1, 1).T * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '192k', '-metadata', 'title=Oltremare', 'oltremare.mp3'], input=raw, check=True)
np.save('piste_oboe.npy', piste['oboe'][:, :int(60 * SR)].astype('f4')); np.save('piste_violini.npy', piste['violini'].astype('f4')); np.save('piste_basso.npy', piste['basso'].astype('f4'))
