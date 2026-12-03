# Synthesized music bed (no samples, no licences): 110 BPM, Am7 - Fmaj7 - Cmaj7 - G6, soft kick + shaker.
# python3 audio_bed.py <out.wav> <seconds>
import sys, wave, struct, math, random
dur = float(sys.argv[2]); out = sys.argv[1]; sr = 48000
bpm = 110; beat = 60 / bpm; bar = beat * 4
chords = [[110.0, 130.81, 164.81, 196.0], [87.31, 110.0, 130.81, 164.81], [130.81, 164.81, 196.0, 246.94], [98.0, 123.47, 146.83, 164.81]]
random.seed(7)
n = int(dur * sr); L = []; R = []
lp = [0.0, 0.0]
for i in range(n):
    t = i / sr
    ci = int(t / (bar * 2)) % 4
    tc = t % (bar * 2)
    env = min(1, tc / 0.6) * (1 - max(0, (tc - (bar * 2 - 0.4)) / 0.4) * 0.6)
    pad = 0
    for k, f in enumerate(chords[ci]):
        for d in (-0.6, 0.6):           # detuned pair -> warm chorus
            pad += math.sin(2 * math.pi * (f * 2 + d) * t + k)
    pad *= 0.022 * env * (0.85 + 0.15 * math.sin(2 * math.pi * t / beat))
    bass_f = chords[ci][0]
    tb = t % beat
    bass = 0.10 * math.sin(2 * math.pi * bass_f * t) * math.exp(-tb * 3) if int(t / beat) % 2 == 0 else 0.05 * math.sin(2 * math.pi * bass_f * t) * math.exp(-tb * 4)
    kick = 0.32 * math.sin(2 * math.pi * (50 + 90 * math.exp(-tb * 30)) * tb) * math.exp(-tb * 9)
    th = (t + beat / 2) % beat
    shaker = 0.035 * (random.random() * 2 - 1) * math.exp(-th * 40)
    s = pad + bass + kick
    l = s + shaker * 0.8; r = s + shaker
    fade = min(1, t / 0.05) * min(1, (dur - t) / 0.3)
    L.append(max(-1, min(1, l * fade))); R.append(max(-1, min(1, r * fade)))
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
w.writeframes(b''.join(struct.pack('<hh', int(a * 32000), int(b * 32000)) for a, b in zip(L, R)))
