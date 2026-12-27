# Lettore minimo di raccolte .sf3: strumenti -> campioni gia' decodificati
import struct, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
SR = 44100
class SF:
    def __init__(s, f):
        d = open(f, 'rb').read(); s.c = {}
        p = 12
        while p < len(d):
            n = struct.unpack('<I', d[p+4:p+8])[0]
            if d[p:p+4] == b'LIST':
                q = p + 12
                while q < p + 8 + n:
                    m = struct.unpack('<I', d[q+4:q+8])[0]; s.c[d[q:q+4].decode()] = d[q+8:q+8+m]; q += 8 + m + (m & 1)
            p += 8 + n + (n & 1)
        U = lambda k, f: list(struct.iter_unpack(f, s.c[k]))
        s.ph, s.pb, s.pg = U('phdr', '<20sHHHIII'), U('pbag', '<HH'), U('pgen', '<HH')
        s.ih, s.ib, s.ig, s.sh = U('inst', '<20sH'), U('ibag', '<HH'), U('igen', '<HH'), U('shdr', '<20sIIIIIBbHH')
        s.onde = {}
    def zone(s, bags, gens, a, b, ultimo):
        glob, out = {}, []
        for i in range(a, b):
            g = dict(gens[bags[i][0]:bags[i+1][0]])
            if ultimo in g: out.append({**glob, **g})
            elif i == a: glob = g
        return out
    def preset(s, banco, num):
        for i, h in enumerate(s.ph[:-1]):
            if h[1] == num and h[2] == banco:
                r = []
                for z in s.zone(s.pb, s.pg, h[3], s.ph[i+1][3], 41):
                    k = z[41]
                    for y in s.zone(s.ib, s.ig, s.ih[k][1], s.ih[k+1][1], 53): r.append((z, y))
                return r
    def trova(s, banco, num, nota, vel):
        def dentro(g): return all((g[k] & 255) <= v <= (g[k] >> 8) for k, v in ((43, nota), (44, vel)) if k in g)
        return [(z, y) for z, y in s.preset(banco, num) if dentro(z) and dentro(y)]
    def onda(s, i):
        if i not in s.onde:
            h = s.sh[i]; r = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(h[5]), '-'], input=s.c['smpl'][h[1]:h[2]], capture_output=True)
            s.onde[i] = np.frombuffer(r.stdout, np.float32)
        return s.onde[i]
if __name__ == '__main__':
    s = SF('../../schede/orchestra/MuseScore_General.sf3')
    print([(h[2], h[1], h[0].split(b'\0')[0].decode()) for h in sorted(s.ph[:-1], key=lambda h: (h[2], h[1])) if h[1] in (6, 33, 34, 40, 41, 42, 44, 45, 46, 47, 48, 49, 52, 60, 68, 73) or h[2] >= 128])
    for b, p, n in ((0, 48, 74), (0, 68, 74), (0, 6, 60), (0, 33, 36), (128, 0, 36)):
        for z, y in s.trova(b, p, n, 100): print(b, p, n, {k: v for k, v in z.items()}, y, s.sh[y[53]], len(s.onda(y[53])))
