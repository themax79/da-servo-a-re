# Porta i brani nel gioco: python pubblica.py nome [nome...] (dalla cartella di questo file; i .wav li fanno luoghi.py e solenni.py)
# Serve la raccolta MuseScore_General.sf3 (licenza MIT, https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/) in schede/orchestra, piu' numpy, scipy e ffmpeg.
import io, os, re, json, subprocess, hashlib, glob, sys
from concurrent.futures import ThreadPoolExecutor
G = '../../gioco/'; DA = os.environ.get('WAV', '.') + '/'
FORTE = {'notturno': -25, 'chiaroluna': -25, 'veglia': -25, 'corale': -25, 'segrete': -25, 'ombre': -25, 'minuetto': -25, 'fuga0': -21.5, 'fuga1': -21.5, 'fuga2': -21.5}
CICLO = {'notturno': 56.470588, 'chiaroluna': 37.527273, 'veglia': 53.333333, 'corale': 64, 'segrete': 76.8, 'ombre': 48, 'minuetto': 20.16, 'fuga0': 26.305693, 'fuga1': 23.721275, 'fuga2': 21.126761}
def uno(n):
    w = DA + n + '.wav'; e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', w, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-[\d.]+) LUFS', e)[-1])
    return n, subprocess.run(['ffmpeg', '-v', 'error', '-i', w, '-af', 'volume=%.2fdB' % (FORTE.get(n, -24.1) - I), '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '64k', '-fflags', '+bitexact', '-f', 'ogg', '-'], capture_output=True, check=True).stdout
D = {}
for n, o in ThreadPoolExecutor(8).map(uno, sys.argv[1:]):
    f = '%s-%s.ogg' % (n, hashlib.md5(o).hexdigest()[:8])
    for v in glob.glob(G + 'musica/%s-*.ogg' % n): os.remove(v)
    open(G + 'musica/' + f, 'wb').write(o); D[n] = [f, CICLO.get(n, 0)]; print(f, len(o) // 1024, 'KB')
s = io.open(G + 'suoni.js', encoding='utf-8', newline='').read(); m = re.search(r'const DISCHI = (\{.*?\});', s); io.open(G + 'suoni.js', 'w', encoding='utf-8', newline='').write(s.replace(m[0], 'const DISCHI = ' + json.dumps({**json.loads(m[1]), **D}, separators=(',', ':')) + ';'))
