# Musiche solenni della reggia: python solenni.py udienza|corteo|incoronazione -> nome.wav
import numpy as np, subprocess, sys, re
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
from sf import SF, SR
src = open('oltremare.py', encoding='utf8').read(); a = src.index('SEM = {'); b = src.index('STRUM = {'); c = src.index('piste = {}'); d = src.index("TEMA_A = ")
S = SF('../../schede/orchestra/MuseScore_General.sf3'); R = np.random.default_rng(7); nome = sys.argv[1]
exec(src[a:b]) # note, accordi
STRUM = {'violini': (20, 48, 1, -.35, .4), 'violini2': (25, 48, 1, -.1, .4), 'viole': (30, 48, 1, .2, .4), 'celli': (40, 48, 1, .4, .35), 'bassi': (50, 48, 1, .3, .3), 'archi': (0, 49, 1, 0, .45), 'oboe': (0, 68, 1, .15, .4),
 'trombe': (0, 56, 1, -.2, .45), 'trombe2': (0, 56, 1, .2, .45), 'corni': (0, 60, 1, -.3, .5), 'coro': (0, 52, 1, 0, .55), 'cembalo': (0, 6, 1, .3, .25), 'organo': (0, 19, 1, 0, .45), 'timpani': (0, 47, 1, .1, .4), 'batteria': (128, 48, 1, 0, .4)}
LIV = {'violini': 1, 'violini2': .55, 'viole': .5, 'celli': .7, 'bassi': .6, 'archi': .6, 'oboe': .7, 'trombe': .8, 'trombe2': .5, 'corni': .55, 'coro': .7, 'cembalo': .4, 'organo': .7, 'timpani': .6, 'batteria': .35}
exec(src[c:d].replace("np.interp(q, np.arange(len(w)), w, right=0)", "leggi(q, w)"))
def leggi(q, w): i = np.minimum(q.astype(int), len(w) - 2); f = q - i; return np.where(q < len(w) - 1, w[i] * (1 - f) + w[i+1] * f, 0)
js = open('../../gioco/suoni.js', encoding='utf8').read()
def dal_gioco(k): return re.search(r"  %s: \{ bpm: \d+, acc: '([^']+)', mel: '([^']+)'" % k, js).groups()
INC = ('Dm Bb F C Gm Dm A A Dm C Bb F Gm Dm A Dm F C Dm Bb Gm Dm A D', 'D5 . . . A5 . . G5|F5 . . E5 D5 . . .|C5 . . F5 A5 . . .|G5 . . . E5 . C5 .|Bb4 . D5 . G5 . . F5|A5 . . . F5 . D5 .|E5 . . F5 E5 . C#5 .|E5 . . . A4 . . .|D5 . . E5 F5 . . .|E5 . . F5 G5 . C6 .|Bb5 . . A5 G5 . F5 .|A5 . . . C6 . . .|Bb5 . . A5 G5 . D5 .|F5 . . E5 D5 . A5 .|A5 . . G5 E5 . C#5 .|D5 . . . D5 . . .|C6 . . . A5 . F5 .|G5 . . A5 G5 . E5 .|F5 . . G5 A5 . D6 .|D6 . . C6 Bb5 . . .|Bb5 . . A5 G5 . Bb5 .|A5 . . . F5 . A5 .|C#6 . . A5 E6 . C#6 .|D6 . . . . . . .')
def due(k): a, m = dal_gioco(k); return a + ' ' + a, m + '|' + m
# livello di ogni gruppo di 8 battute: 1 raccolto, 2 pieno, 3 trombe e timpani
(A, MEL), BPM, FORZE, FINE = {'udienza': (due('udienza'), 72, [1, 2, 3, 3], 'D'), 'corteo': (due('corteo'), 84, [2, 2, 3, 3], 'C'), 'incoronazione': (INC, 66, [1, 2, 3], 'D')}[nome]
if nome != 'udienza' and nome != 'corteo': ORG = True
else: ORG = False
A = A.split(); MEL = MEL.split('|'); L = len(A); OTT = 30 / BPM; N = int(((L * 8 + 8) * OTT + 4) * SR)
for x in MEL: assert len(x.split()) == 8, x
for i, ch in enumerate(A + [FINE]):
    a = acc(ch); t = i * 8 * OTT; fine = i == L; f = 3 if fine else FORZE[i // 8]; bas = 40 + (a[0] - 40) % 12; tim = 38 + (a[0] - 38) % 12; tim = tim if tim <= 48 else tim - 12
    if fine:
        for st, base in (('violini', 74), ('violini2', 66), ('viole', 57), ('archi', 55), ('corni', 53), ('coro', 60), ('trombe', 69), ('cembalo', 60), ('organo', 55)):
            for m in vicino(a, base): nota(st, m, t, 7 * OTT, 104)
        for st, m in (('celli', bas), ('bassi', bas - 12), ('organo', bas - 12)): nota(st, m, t, 7 * OTT, 108)
        nota('batteria', 49, t, 4, 100); nota('timpani', tim, t, 2, 118); continue
    # bassi puntati, passo da cerimonia
    for q, l, m in ((0, 2.8, 0), (3, .8, 0), (4, 2.8, 7), (7, .8, 7)) if f > 1 else ((0, 3.9, 0), (4, 3.9, 7)):
        n = bas + m - (12 if bas + m > 52 else 0); nota('celli', n, t + q * OTT, l * OTT, 96 if q in (0, 4) else 78); f > 1 and nota('bassi', n - 12 if n >= 40 else n, t + q * OTT, l * OTT, 96 if q in (0, 4) else 76)
    for m in vicino(a, 55): nota('archi', m, t, 7.9 * OTT, 66 + 10 * f)
    X = vicino(a, 60)
    for q, l in ((0, 2.7), (3, .7), (4, 2.7), (7, .7)): # accordi puntati, come nelle ouverture francesi
        if not ORG or f > 1:
            for m in X: nota('cembalo', m, t + q * OTT, l * OTT, 88 if q in (0, 4) else 70)
        if f > 1:
            nota('violini2', X[2], t + q * OTT, l * OTT, 80 + 6 * (q in (0, 4))); nota('viole', vicino(a, 55)[1], t + q * OTT, l * OTT, 80)
    if ORG:
        for m in vicino(a, 55): nota('organo', m, t, 7.9 * OTT, 84)
        nota('organo', bas - 12, t, 7.9 * OTT, 90)
    if f == 3 or ORG:
        for m in vicino(a, 60): nota('coro', m, t, 7.9 * OTT, 78 + 6 * (f == 3))
    if f == 3:
        for m in (vicino(a, 53)[0], vicino(a, 53)[2]): nota('corni', m, t, 7.8 * OTT, 90)
        for q, v in ((0, 112), (3, 74), (3.5, 80), (4, 100), (7, 70), (7.5, 78)): nota('timpani', tim, t + q * OTT, OTT, v)
        if i % 8 == 0: nota('batteria', 49, t, 4, 92)
    elif f == 2 and i % 2 == 0: nota('timpani', tim, t, OTT * 2, 84)
    if i % 8 == 7 and (i + 1 == L or FORZE[(i + 1) // 8] == 3):
        for k in range(16): nota('timpani', tim, t + (4 + k / 4) * OTT, .25, 46 + 4 * k)
for g, f in enumerate(FORZE):
    m = '|'.join(MEL[g*8:g*8+8]); b = g * 8
    if f == 1: melodia('oboe', m, b, 0, 90); melodia('violini', m, b, 0, 68)
    if f == 2: melodia('violini', m, b, 0, 102); melodia('oboe', m, b, 0, 86)
    if f == 3:
        melodia('violini', m, b, 0, 110); melodia('trombe', m, b, 0 if nome == 'udienza' or nome == 'corteo' else 0, 100, .92); melodia('oboe', m, b, 0, 84)
        for i, r in enumerate(m.split('|')): # seconda tromba: nota dell'accordo sotto la melodia
            s = r.split(); a = acc(A[b+i]); j = 0
            while j < 8:
                k = 1
                while j + k < 8 and s[j+k] == '.': k += 1
                if s[j] not in '.-': x = midi(s[j]); nota('trombe2', max(n for n in (o * 12 + p % 12 for o in range(4, 8) for p in a) if n < x - 2), ((b + i) * 8 + j) * OTT, k * OTT * .9, 88)
                j += k
n = int(3 * SR); T = np.arange(n) / SR; eco = R.normal(0, 1, (2, n)) * 10 ** (-3 * T / 2.8) * np.minimum(1, T / .02); eco = np.array([lfilter([.3], [1, -.7], e) for e in eco]); eco /= np.sqrt((eco ** 2).sum(1, keepdims=True))
mix = np.zeros((2, N)); mand = np.zeros((2, N)); sez = {}
for st, P in piste.items():
    r = STRUM[st][4]; X = P * LIV[st] * .1 / np.sqrt((P[:, np.abs(P).sum(0) > 1e-4] ** 2).mean())
    if st not in ('celli', 'bassi', 'timpani', 'organo'): X = sosfilt(butter(2, 110, 'high', fs=SR, output='sos'), X)
    mix += X; mand += X * r; sez[st] = [round(20 * np.log10(np.sqrt((X[:, int(g*64*OTT*SR):int((g+1)*64*OTT*SR)] ** 2).mean()) + 1e-6)) for g in range(len(FORZE))]
mix += np.array([fftconvolve(mand[k], eco[k])[:N] for k in (0, 1)])
mix = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), mix); mix /= np.sqrt((mix ** 2).mean()) / .13; mix = np.tanh(mix * .85) / .85 * .82; k = int(1.8 * SR); mix[:, -k:] *= np.linspace(1, 0, k)
print(nome, 'durata', round(N / SR, 1), 'picco', round(np.abs(mix).max(), 2), sez)
# intonazione delle melodie, strumento per strumento
for st in ('violini', 'trombe', 'oboe'):
    x = piste[st].sum(0); s = ' '.join(MEL).split(); fuori = []; tot = 0
    for i, z in enumerate(s):
        if z in '.-' or (st == 'trombe' and FORZE[i // 64] != 3) or (i + 1 < len(s) and s[i+1] != '.'): continue
        q = int((i * OTT + .15) * SR); w = x[q:q + int(.3 * SR)]; sp = np.abs(np.fft.rfft(w * np.hanning(len(w)), 65536)); f0 = 440 * 2 ** ((midi(z) - 69) / 12); fr = np.fft.rfftfreq(65536, 1 / SR); y = (fr > f0 * .95) & (fr < f0 * 1.05); ce = 1200 * np.log2(fr[y][sp[y].argmax()] / f0); tot += 1
        if abs(ce) > 30 or sp[(fr > f0 * .48) & (fr < f0 * .52)].max() > sp[y].max() * 1.5: fuori.append((i, z, round(ce)))
    print(' ', st, tot, 'note, fuori:', fuori)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', nome + '.wav'], input=(np.clip(mix, -1, 1).T * 32767).astype('<i2').tobytes(), check=True)
