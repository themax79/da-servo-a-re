# Le musiche dei luoghi e dei momenti: python luoghi.py nome -> nome.wav (e la durata del ciclo, se gira in tondo)
import numpy as np, subprocess, sys, re, json
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
from sf import SF, SR
src = open('oltremare.py', encoding='utf8').read(); a = src.index('SEM = {'); b = src.index('STRUM = {'); c = src.index('piste = {}'); d = src.index("TEMA_A = ")
S = SF('../../schede/orchestra/MuseScore_General.sf3'); R = np.random.default_rng(7); nome = sys.argv[1]; exec(src[a:b])
V = {'violini': (20, 48, -.35, .35, 1), 'violini2': (25, 48, -.1, .35, .5), 'viole': (30, 48, .2, .35, .5), 'celli': (40, 48, .35, .3, .65), 'bassi': (50, 48, .3, .25, .6), 'archi': (0, 49, 0, .45, .5), 'tremolo': (0, 44, 0, .45, .4), 'solo': (0, 40, -.2, .35, .75),
 'cello': (0, 42, .25, .4, .9), 'oboe': (0, 68, .15, .35, .85), 'flauto': (0, 73, .1, .4, .9), 'dolce': (0, 74, -.15, .35, .9), 'fagotto': (0, 70, .2, .3, .7), 'coro': (0, 52, 0, .55, .6), 'corni': (0, 60, -.3, .45, .5), 'trombe': (0, 56, .2, .4, .6),
 'organo': (0, 19, 0, .5, .9), 'cembalo': (0, 6, .3, .22, .5), 'arpa': (0, 46, -.3, .4, .6), 'celesta': (0, 8, .3, .45, .4), 'chitarra': (0, 24, .3, .2, .6), 'pizz': (0, 45, 0, .3, .7), 'pizz2': (0, 45, .3, .3, .5), 'campana': (0, 14, -.2, .6, .35), 'timpani': (0, 47, .1, .4, .55), 'perc': (128, 0, .1, .25, .4), 'gran': (128, 48, 0, .4, .4)}
STRUM = {k: (v[0], v[1], 1, v[2], v[3]) for k, v in V.items()}
exec(src[c:d].replace("np.interp(q, np.arange(len(w)), w, right=0)", "leggi(q, w)"))
def leggi(q, w): i = np.minimum(q.astype(int), len(w) - 2); f = q - i; return np.where(q < len(w) - 1, w[i] * (1 - f) + w[i+1] * f, 0)
js = open('../../gioco/suoni.js', encoding='utf8').read(); base = re.sub(r'\d$', '', nome)
if base == 'minuetto':
    Q, OTT, NM = 3, .42, [79, 78, 79, 74, 71, 74, 76, 74, 72, 71, 0, 0, 72, 74, 76, 78, 76, 78, 79, 74, 78, 79, 0, 0]; A = 'G Em C G Am D D G'.split(); IM = {v: k for k, v in ((n + str(o), SEM[n] + 12 * (o + 1)) for n in SEM for o in range(3, 7))}
    MEL = ['%s %s %s' % tuple(IM[m] if m else '.' for m in NM[i:i+3]) for i in range(0, 24, 3)]
else:
    r = re.search(r"  %s: \{ bpm: (\d+),([^\n]*?)acc: '([^']+)', mel: '([^']+)'" % base, js); terz = 'terzine' in r[2]; Q = 6 if terz else 8; A = r[3].split(); MEL = r[4].split('|')
    OTT = 30 / int(r[1]) * (.86 if terz else 1) / (1 + {'fuga0': .1, 'fuga1': .5, 'fuga2': 1}.get(nome, 0) * .28)
# strati: ogni riga suona in una battuta. x = accordo della battuta
def tappeto(st, base, v): return lambda a, t, i: [nota(st, m, t, Q * OTT * .98, v) for m in vicino(a, base)]
def arpeggio(st, base, giro, v, passo=1, lega=1.5):
    def f(a, t, i):
        X = vicino(a, base); X += [n + 12 for n in X]
        for k in range(int(Q / passo)): nota(st, X[giro[k % len(giro)]], t + k * passo * OTT, passo * OTT * lega, v + (8 if k == 0 else 0))
    return f
def basso(st, base, righe, v): return lambda a, t, i: [nota(st, (lambda m: m - 12 if g and m > base + 14 else m)(base + (a[0] - base) % 12 + g), t + q * OTT, l * OTT, v + (6 if q == 0 else 0)) for q, l, g in righe]
def accordi(st, base, tempi, v, l=.7): return lambda a, t, i: [nota(st, m, t + q * OTT + k * .012, l * OTT, v) for q in tempi for k, m in enumerate(vicino(a, base))]
def colpi(st, righe): return lambda a, t, i: [nota(st, m, t + q * OTT, .4, v) for q, m, v in righe]
def bordone(st, note, v): return lambda a, t, i: [nota(st, m, t, Q * OTT * 1.0, v) for m in note]
def timp(righe): return lambda a, t, i: [nota('timpani', (lambda m: m if m <= 48 else m - 12)(38 + (a[0] - 38) % 12), t + q * OTT, OTT, v) for q, v in righe]
def ogni(n, s, f): return lambda a, t, i: f(a, t, i) if i % n == s else None
def terza(st, v): # seconda voce: la nota dell'accordo sotto la melodia
    def f(a, t, i):
        s = MEL[i % len(MEL)].split(); j = 0
        while j < Q:
            k = 1
            while j + k < Q and s[j+k] == '.': k += 1
            if s[j] not in '.-': x = midi(s[j]); nota(st, max(n for n in (o * 12 + p % 12 for o in range(2, 8) for p in a) if n < x - 2), t + j * OTT, k * OTT * .94, v)
            j += k
    return f
M = lambda st, ott=0, v=96, lega=.97: ('mel', st, ott, v, lega)
B8 = [(0, 3.6, 0), (4, 3.6, 7)]; B6 = [(0, 2.8, 0), (3, 2.8, 7)]
barca = [tappeto('archi', 55, 62), basso('celli', 40, B6, 82), arpeggio('arpa', 57, [0, 2, 3, 4, 3, 2], 80)]
bosco = [tappeto('archi', 57, 58), arpeggio('arpa', 55, [0, 1, 2, 3, 2, 1], 82), basso('pizz', 40, [(0, 2, 0), (3, 2, 7)], 78)]
lag = [arpeggio('cembalo', 60, [0, 1, 2, 1], 78, 1, .8), basso('celli', 40, B8, 86), tappeto('archi', 55, 60)]
mask = [basso('pizz', 40, [(0, 1, 0), (4, 1, 7)], 96), accordi('pizz2', 60, [2, 6], 76), accordi('chitarra', 55, [2, 3, 6], 74)]
festa = [basso('celli', 40, [(0, 1.5, 0), (4, 1.5, 7)], 88), accordi('chitarra', 55, [0, 2, 3, 4, 6, 7], 84, .9), colpi('perc', [(0, 45, 100), (3, 54, 60), (4, 45, 80), (6, 54, 76), (7, 54, 56)])]
zoc = [basso('pizz', 40, [(0, 1, 0), (4, 1, 7)], 98), accordi('chitarra', 55, [0, 2, 4, 6], 82, .8), colpi('perc', [(0, 45, 96), (2, 76, 62), (4, 45, 74), (6, 76, 62), (7, 76, 50)])]
forn = [basso('fagotto', 40, [(0, .7, 0), (2, .7, 7), (4, .7, 0), (6, .7, 7)], 84), accordi('pizz2', 60, [1, 3, 5, 7], 70), colpi('perc', [(2, 76, 48), (6, 77, 52)])]
org = [tappeto('organo', 55, 84), basso('organo', 36, [(0, 7.9, 0)], 92)]
cel = [tappeto('tremolo', 48, 50), basso('bassi', 28, [(0, 7.9, 0)], 84), ogni(2, 0, timp([(0, 58), (1, 44)]))]
omb = [basso('pizz', 40, [(0, 1, 0), (4, 1, 7), (6, 1, 12)], 92), ogni(2, 1, tappeto('tremolo', 55, 44)), accordi('pizz2', 60, [3], 58)]
notte = [tappeto('archi', 55, 58), arpeggio('arpa', 53, [0, 2, 3, 4, 5, 4, 3, 2], 74), basso('celli', 36, [(0, 7.8, 0)], 70)]
luna = [arpeggio('arpa', 50, [0, 2, 3, 4, 3, 2], 80, 1, 3), tappeto('archi', 57, 50), basso('celli', 38, [(0, 5.8, 0)], 64)]
veg = [arpeggio('chitarra', 52, [0, 2, 3, 4, 3, 2, 3, 2], 84, 1, 2.5), basso('celli', 40, [(0, 7.8, 0)], 58)]
fu = [arpeggio('violini2', 60, [2, 1, 0, 1], 90, .5, .8), basso('celli', 40, [(k, .8, 0) for k in range(8)], 96), tappeto('tremolo', 55, 78), timp([(0, 104), (3, 80), (4, 96)])]
f1 = [basso('bassi', 28, [(k, .8, 0) for k in range(0, 8, 2)], 98), colpi('gran', [(k / 2, 38, 84 if k % 4 == 0 else 48) for k in range(16)])]
f2 = [tappeto('corni', 53, 104), accordi('trombe', 60, [0, 3, 6], 92, .5), ogni(4, 0, colpi('gran', [(0, 49, 96)])), timp([(5, 90), (6, 100), (7, 110)])]
fin = {'fuga0': [], 'fuga1': f1, 'fuga2': f1 + f2}.get(nome, [])
mi = [accordi('cembalo', 60, [0, 1, 2], 78, .8), basso('celli', 40, [(0, 2.8, 0)], 90), tappeto('archi', 55, 64)]
CONF = { # (giri: melodie e strati), gira in tondo?
 'gondole': ([[M('solo')] + barca, [M('oboe'), M('violini', 0, 78), terza('violini2', 74)] + barca], 0), 'boschetto': ([[M('flauto')] + bosco, [M('flauto'), terza('oboe', 74), M('violini', -12, 62)] + bosco], 0),
 'laguna': ([[M('violini')] + lag, [M('oboe'), M('violini', 0, 92), terza('violini2', 82), tappeto('corni', 53, 62)] + lag], 0), 'maschere': ([[M('dolce')] + mask, [M('violini', 0, 100, .8), M('flauto', 0, 84), terza('violini2', 80), colpi('perc', [(0, 54, 80), (2, 54, 54), (4, 54, 70), (6, 54, 54)])] + mask], 0),
 'sagra': ([[M('solo', 0, 104, .85), bordone('viole', [55, 62], 66)] + festa, [M('dolce'), M('solo', 0, 100, .85), terza('violini2', 84), bordone('viole', [55, 62], 72)] + festa], 0), 'zoccoli': ([[M('oboe', 0, 98, .85), bordone('viole', [57, 64], 62)] + zoc, [M('solo', 0, 104, .85), M('oboe', -12, 84, .85), bordone('viole', [57, 64], 68)] + zoc], 0),
 'fornelli': ([[M('pizz', 0, 104, 1), M('dolce', 0, 70, .5)] + forn, [M('dolce', 0, 96, .75), M('pizz', 0, 96, 1), terza('pizz2', 76)] + forn], 0),
 'corale': ([[M('organo', 0, 88)] + org, [M('coro', 0, 96), M('organo', 0, 70), terza('coro', 80), tappeto('coro', 53, 64)] + org], 1), 'segrete': ([[M('cello')] + cel, [M('cello'), M('fagotto', 0, 70), tappeto('coro', 48, 56), ogni(4, 0, colpi('campana', [(0, 60, 70)]))] + cel], 1),
 'ombre': ([[M('fagotto', 0, 92, .55)] + omb, [M('pizz', 12, 92, 1), M('fagotto', 0, 80, .5), M('celesta', 12, 60)] + omb], 1), 'notturno': ([[M('oboe', 0, 80)] + notte, [M('solo', 0, 84), terza('viole', 66), M('celesta', 0, 54)] + notte], 1),
 'chiaroluna': ([[M('flauto', 0, 84)] + luna, [M('flauto', 0, 86), terza('oboe', 56), M('celesta', 0, 62)] + luna], 1), 'veglia': ([[M('dolce', 0, 84)] + veg, [M('solo', 0, 78), M('dolce', 0, 62), tappeto('archi', 55, 52)] + veg], 1),
 'fuga': ([[M('violini', 0, 108, .85)] + fu + fin, [M('violini', 0, 112, .85), terza('oboe', 92), M('violini2', -12, 100, .85)] + fu + fin], 1), 'minuetto': ([[M('violini', 0, 100, .9), M('oboe', 0, 76, .9)] + mi, [M('violini', 0, 100, .9), M('flauto', 0, 84, .9), terza('violini2', 82)] + mi], 1)}
giri, tondo = CONF[base]; LB = len(A); Lung = 2 * LB * Q * OTT; N = int((Lung + (5 if tondo else 4)) * SR); controllo = []
if nome == 'minuetto':
    class Fermo: # il ballo si segue a tempo: nessuna incertezza
        def normal(s, m, d, n=None): return np.random.default_rng(3).normal(m, d, n) if n is not None else 0
    R = Fermo()
for g, strati in enumerate(giri):
    for i, ch in enumerate(A):
        x = acc(ch); t = (g * LB + i) * Q * OTT
        for f in strati:
            if not isinstance(f, tuple): f(x, t, i)
    for f in strati:
        if isinstance(f, tuple):
            _, st, ott, v, lega = f; s = ' '.join(MEL).split(); i = 0
            while i < len(s):
                k = 1
                while i + k < len(s) and s[i+k] == '.': k += 1
                if s[i] not in '.-':
                    t = (g * LB * Q + i) * OTT; nota(st, midi(s[i]) + ott, t, k * OTT * lega, v + (5 if i % Q == 0 else 0))
                    if k * OTT * lega > .3: controllo.append((st, midi(s[i]) + ott, t))
                i += k
n = int(2.4 * SR); T = np.arange(n) / SR; G = np.random.default_rng(5); eco = G.normal(0, 1, (2, n)) * 10 ** (-3 * T / 2.2) * np.minimum(1, T / .015); eco = np.array([lfilter([.33], [1, -.67], e) for e in eco]); eco /= np.sqrt((eco ** 2).sum(1, keepdims=True))
mix = np.zeros((2, N)); mand = np.zeros((2, N)); grande = 1.5 if base in ('corale', 'segrete') else 1; forza = {}
for st, P in piste.items():
    X = P * V[st][4] * .1 / np.sqrt((P[:, np.abs(P).sum(0) > 1e-4] ** 2).mean())
    if st not in ('celli', 'bassi', 'timpani', 'organo', 'fagotto', 'pizz', 'perc', 'gran', 'cello'): X = sosfilt(butter(2, 110, 'high', fs=SR, output='sos'), X)
    mix += X; mand += X * V[st][3] * grande; forza[st] = round(20 * np.log10(np.sqrt((X ** 2).mean())))
mix += np.array([fftconvolve(mand[k], eco[k])[:N] for k in (0, 1)]); mix = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), mix); K = int(round(Lung * SR))
if tondo: y = mix[:, :K].copy(); y[:, :N-K] += mix[:, K:] ; mix = np.concatenate([y, y[:, :int(.4 * SR)]], 1) # la coda rientra dall'inizio: il giro non si sente
else: k = int(1.5 * SR); mix[:, -k:] *= np.linspace(1, 0, k)
mix /= np.sqrt((mix ** 2).mean()) / .12; mix = np.tanh(mix * .85) / .85 * .82
fuori = []; provate = 0
for st, m, t in controllo:
    x = piste[st].sum(0); q = int((t + .08) * SR); w = x[q:q + int(.22 * SR)]; sp = np.abs(np.fft.rfft(w * np.hanning(len(w)), 65536)); f0 = 440 * 2 ** ((m - 69) / 12); fr = np.fft.rfftfreq(65536, 1 / SR); y = (fr > f0 * .95) & (fr < f0 * 1.05); ce = 1200 * np.log2(fr[y][sp[y].argmax()] / f0); so = (fr > f0 * .47) & (fr < f0 * .53); provate += 1
    if abs(ce) > 35 or (st not in ('organo', 'coro') and sp[so].max() > sp[y].max() * 3): fuori.append((st, m, round(ce)))
print(json.dumps({'nome': nome, 'ciclo': round(K / SR, 6) if tondo else 0, 'dura': round(mix.shape[1] / SR, 1), 'picco': round(float(np.abs(mix).max()), 2), 'note': provate, 'fuori': len(fuori), 'quali': str(fuori[:4]), 'salto': round(float(np.abs(mix[:, K - 1] - mix[:, 0]).max()), 3) if tondo else 0, 'forza': forza}))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', nome + '.wav'], input=(np.clip(mix, -1, 1).T * 32767).astype('<i2').tobytes(), check=True)
