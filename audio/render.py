"""Offline sound workshop for AETHERBOUND V7 (Infernal Ascension).
Zero external samples or AI audio models. Uses Karplus-Strong physical string modeling,
multi-formant orchestral synthesis, dispersive modal bells/blades, and multi-band transient
shaping baked to 24 kHz mono PCM in audio/bank.json with true-peak headroom.
"""
from pathlib import Path
import base64, json
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter

rng = np.random.default_rng(709)
sr = 24000
pi = np.pi
bank = {}

def time(s):
    return np.arange(round(sr * s)) / sr

def noise(t, lo, hi):
    z = sosfilt(butter(2, [lo, hi], btype='bandpass', fs=sr, output='sos'), rng.normal(size=len(t)))
    return z / (np.std(z) + 1e-8)

def lowpass(x, cutoff):
    return sosfilt(butter(2, cutoff, btype='lowpass', fs=sr, output='sos'), x)

def osc(freq):
    return np.sin(2 * pi * np.cumsum(freq) / sr)

def env(t, a, d):
    return (1 - np.exp(-t / a)) * np.exp(-d * t)

def bake(name, x):
    x = x - x.mean()
    n = len(x)
    x *= np.minimum(1, np.arange(n)[::-1] / min(sr * .08, n * .14)) * np.minimum(1, np.arange(n) / 28)
    peak = np.quantile(np.abs(x), .999) + 1e-8
    x = np.tanh(x / (peak * 1.20))
    bank[name] = base64.b64encode(np.round(x * 31200).astype('<i2').tobytes()).decode()

def resonance(f, peaks):
    return sum(g * np.exp(-.5 * ((f - c) / b) ** 2) for c, b, g in peaks)

def karplus_strong(freq, duration, damp=0.996, brightness=0.52):
    """Physical waveguide plucked string resonator (warm harp/lyre/celesta body)."""
    n_out = round(sr * duration)
    period = max(8, int(round(sr / freq)))
    # Filtered noise burst excitation (pluck transient + finger warmth)
    exc = rng.normal(size=period)
    exc = exc - exc.mean()
    # One-pole pre-smoothing for warm nylon/gut string tone
    for i in range(1, period):
        exc[i] = brightness * exc[i] + (1.0 - brightness) * exc[i - 1]
    buf = np.zeros(n_out + period, dtype=np.float64)
    buf[:period] = exc
    for i in range(period, n_out + period):
        buf[i] = damp * (0.52 * buf[i - period] + 0.48 * buf[i - period + 1])
    out = buf[:n_out]
    # Sympathetic wooden soundboard body resonance
    t = np.arange(n_out) / sr
    out += 0.14 * np.sin(2 * pi * freq * t) * np.exp(-t * 2.2)
    return out

# 1. Orchestral ensemble voices (warm multi-player strings, choir, French horn, wooden flute)
for kind, base, voices in [('alto', 220, 8), ('bass', 110, 6), ('choir', 220, 10), ('pipe', 440, 2), ('horn', 146.832, 5)]:
    t = time(3.5)
    acc = t * 0
    vowel = [(470, 92, 1.7), (930, 148, .88), (2420, 130, .24)]
    wood = [(260, 110, 1.42), (470, 112, 1.15), (1100, 390, .72), (2480, 380, .48)]
    brass = [(310, 120, 1.15), (540, 220, 1.62), (1280, 340, .62)]
    for v in range(voices):
        cents, phase, drift = rng.uniform(-.0085, .0085), rng.uniform(0, 6.28), rng.uniform(4.4, 5.7)
        vibrato = .0058 * np.sin(2 * pi * drift * t + phase) * (1 - np.exp(-t * 2.8))
        f = base * (1 + cents + vibrato + .0018 * np.sin(t * 7.4 + phase) - .014 * np.exp(-t * 15))
        a = 2 * pi * np.cumsum(f) / sr + phase
        voice = t * 0
        for h in range(1, min(32, 9800 // int(base))):
            hz = base * h
            if kind == 'choir':
                weight = (.14 + resonance(hz, vowel)) / h ** 1.34
            elif kind == 'pipe':
                weight = h ** -2.42 * (1 if h % 2 else .38)
            elif kind == 'horn':
                weight = (.34 + resonance(hz, brass)) / h ** 1.15
            else:
                weight = (.20 + resonance(hz, wood)) / h ** 1.10
            voice += weight * np.sin(a * h + .20 * np.sin(t * 5.8 + v + h))
        acc += voice * (.78 + .19 * np.sin(2.9 * t + phase))
    breath = noise(t, 780, 4200)
    if kind == 'pipe':
        acc += breath * .048 + noise(t, 340, 810) * .068
    elif kind != 'choir':
        acc += breath * .018 + noise(t, 540, 1400) * .09 * np.exp(-t * 10)
    bake(kind, acc * env(t, .24 if kind == 'choir' else .10 if kind == 'alto' else .042, .17) * np.clip((3.5 - t) / .7, 0, 1))

# 2. Physical Karplus-Strong Celestial Lyre + Warm Felt Piano + Cracked Meridian Bell
bake('lyre', karplus_strong(440.0, 2.8, damp=0.9968, brightness=0.58) + 0.35 * karplus_strong(440.8, 2.8, damp=0.9964, brightness=0.50))

t = time(3.4)
felt = karplus_strong(293.665, 3.4, damp=0.9978, brightness=0.28) * 0.55
for j, h in enumerate([1, 2, 3, 4, 5, 6, 7, 8, 9, 11]):
    f = 293.665 * h * (1 + .00024 * h * h)
    felt += ((j + 1) ** -1.55) * np.sin(2 * pi * f * t) * env(t, .004, 1.05 * (1 + .20 * j)) * 0.6
felt += lowpass(noise(t, 320, 2200), 1400) * env(t, .001, 68) * .055
bake('felt', felt)

for name, base, partials, damp in [
    ('bell', 293.665, [.5, 1, 1.193, 1.503, 2, 2.691, 3.14, 4.08, 5.26, 6.76], .82),
    ('chime', 880, [1, 2.013, 2.75, 4.32, 5.84, 8.41], 3.8),
    ('chain', 667, [1, 1.72, 2.63, 3.813, 4.98, 6.41, 8.7], 20)
]:
    t = time(min(4.2, 7 / damp))
    x = t * 0
    for j, h in enumerate(partials):
        f = base * h * (1 + .00026 * h * h)
        weight = (j + 1) ** -1.04
        for delta in [0, 1.02 + .004 * f ** .7]:
            x += weight * np.sin(2 * pi * (f + delta) * t) * env(t, .003, damp * (1 + .22 * j))
    x += noise(t, 520, 4000) * env(t, .001, 75) * .13
    bake(name, x)

# 3. Taiko / Orchestral War Drums & Impact Subs
for name, f, d in [('drum', 62, 4.4), ('rim', 156, 13.5), ('shock', 42, 2.55), ('thud', 96, 8.5)]:
    t = time(6 / d)
    x = osc(f * (1 + 2.05 * np.exp(-t * 56)))
    for j, k in enumerate([1.52, 1.93, 2.88, 3.52]):
        x += .50 / (1 + j) * np.sin(2 * pi * t * f * k) * np.exp(-t * (j + 1) * 3)
    x += .30 * noise(t, 110, 420) + .38 * noise(t, 950, 4200) * np.exp(-t * 86)
    if name == 'shock':
        x += noise(t, 52, 280) * .78
    bake(name, x * env(t, .0016, d))

# 4. Atmosphere, Wind, Wingbeats, Waterfalls & Rises
for name, d, lo, hi in [
    ('wind', 5, 95, 700), ('falls', 4, 360, 4000), ('thunder', 3.6, 30, 180),
    ('cloak', .48, 380, 3200), ('wing', 1.32, 48, 390), ('rush', .62, 120, 1520), ('rise', 1.56, 250, 3100)
]:
    t = time(d); u = t / d
    x = noise(t, lo, hi) + noise(t, lo, min(hi * 3, 9200)) * .20
    if name in ['wind', 'falls']:
        x *= .77 + .14 * np.cos(t * 2 * pi / d * 3) + .045 * np.cos(t * 2 * pi / d * 7)
    elif name == 'thunder':
        x *= env(t, .062, .90) * (.82 - .28 * np.cos(t * 11))
    else:
        x *= np.sin(u * pi) ** (1.66 if name != 'rise' else 3) * (.58 + .34 * np.sin(8 * u + .13))
    if name == 'wing':
        x += noise(t, 160, 680) * env(t, .18, 3) * .48 + osc(46 * np.ones_like(t)) * env(t, .08, 4.5) * .35
    bake(name, x)

# 5. Vesper Abyssal Demon Vocal-Tract Synthesizer
# Adapts Dennis Klatt (1980) cascade formant resonator architecture (guestdaniel/tdklatt, MIT)
# + Rosenberg asymmetric glottal pulse with stochastic pitch jitter/shimmer, false-fold sub-harmonic
# growl (f0/2), glottis-coupled pharyngeal rasp, abyssal whisper under-layer & convolved cavern reverb.
def _build_cavern_ir(dur=1.25):
    n = round(sr * dur)
    t_ir = np.arange(n) / sr
    ir = np.zeros(n, dtype=np.float64)
    ir[0] = 1.0
    # Dark stone cathedral early reflections (18ms .. 96ms)
    for ms, g in [(19, .34), (31, -.29), (47, .25), (64, -.21), (83, .17), (98, -.14)]:
        idx = int(sr * ms / 1000.0)
        if idx < n:
            ir[idx] += g
    # Dense low-passed dark abyssal decay tail (warm cavernous weight, zero harsh metallic ring)
    tail = lowpass(rng.normal(size=n), 1350) * np.exp(-t_ir * 4.2) * 0.24
    tail *= np.clip((t_ir - 0.022) / 0.045, 0.0, 1.0)
    ir += tail
    return ir / (np.sqrt(np.sum(ir ** 2)) + 1e-8)

_CAVERN_IR = _build_cavern_ir(1.15)

def _biquad_formant(x, freq, bw):
    """Klatt digital resonator (2nd-order all-pole formant filter)."""
    c = -np.exp(-2.0 * pi * bw / sr)
    b = 2.0 * np.exp(-pi * bw / sr) * np.cos(2.0 * pi * freq / sr)
    a = 1.0 - b - c
    return lfilter([a], [1.0, -b, -c], x)

def _rosenberg_glottal(f0_arr, open_q=0.58, jitter=0.032, sub_mix=0.46):
    """Asymmetric Rosenberg glottal flow derivative with organic vocal-fold jitter + ventricular sub-harmonic growl."""
    n = len(f0_arr)
    # Slow stochastic vocal-cord jitter (never static robot buzz!)
    jit = lowpass(rng.normal(size=n), 42)
    jit = jit / (np.std(jit) + 1e-8) * jitter
    inst_f = np.maximum(18.0, f0_arr * (1.0 + jit))
    phase = np.cumsum(inst_f) / sr
    p = phase % 1.0
    # Rosenberg glottal pulse derivative: smooth rise on [0, tp], sharp closing snap on [tp, tn], closed on [tn, 1]
    tp = open_q * 0.68
    tn = open_q
    g = np.zeros(n, dtype=np.float64)
    m1 = p < tp
    m2 = (p >= tp) & (p < tn)
    g[m1] = np.sin(pi * p[m1] / tp)
    g[m2] = -1.65 * np.sin(0.5 * pi * (p[m2] - tp) / max(1e-4, tn - tp))
    # Cycle-to-cycle false vocal fold period-doubling growl (sub-octave f0/2 + rough shimmer)
    sub_p = (phase * 0.5) % 1.0
    sub_g = np.where(sub_p < 0.44, np.sin(pi * sub_p / 0.44), -1.35 * np.sin(pi * np.clip((sub_p - 0.44) / 0.16, 0, 1)) * (sub_p < 0.60))
    shimmer = 1.0 + 0.22 * lowpass(rng.normal(size=n), 28)
    exc = (g + sub_mix * sub_g) * shimmer
    return exc, np.clip(np.abs(g) + 0.45 * np.abs(sub_g), 0.0, 1.5)

def demon_voice(span, f_start, f_peak, f_end, vowel_formants, rasp_gain=0.48, whisper_gain=0.22,
                sub_gain=0.52, reverb_mix=0.38, attack=0.06, inhale=False, double_voice=False):
    """Multi-layer cavernous Abyssal Demon voice: Glottal + Sub-growl + Klatt 4-formant tract + Rasp + Whisper + Cavern IR."""
    t = time(span)
    u = t / span
    if inhale:
        # Terrifying inward breath draw swelling toward end
        amp_env = (u ** 1.35) * np.clip((1.0 - u) / 0.08, 0.0, 1.0)
        f0 = f_start + (f_end - f_start) * (u ** 1.4)
    else:
        amp_env = (1.0 - np.exp(-t / attack)) * ((1.0 - u) ** 0.72) * (0.85 + 0.15 * np.sin(pi * u))
        peak_u = np.sin(pi * (u ** 0.78))
        f0 = f_start * (1.0 - u) + f_end * u + (f_peak - 0.5 * (f_start + f_end)) * peak_u

    # Layer 1: Primary glottal + ventricular false-fold growl
    exc, glot_mod = _rosenberg_glottal(f0, open_q=0.54, jitter=0.036, sub_mix=0.55)
    # Soft asymmetric throat saturation (adds organic snarling warmth without harsh square clipping)
    throat = np.tanh(exc * 1.45 + 0.18 * (exc ** 2))

    # Layer 2: Optional second lower demon harmony voice (for Evolution & Cataclysm Ultimates!)
    if double_voice:
        exc2, _ = _rosenberg_glottal(f0 * 0.78, open_q=0.60, jitter=0.044, sub_mix=0.68)
        throat = throat * 0.76 + np.tanh(exc2 * 1.55) * 0.52

    # Layer 3: Glottis-coupled turbulent pharyngeal rasp & wet roar breath
    asp = noise(t, 160, 1850) * (0.35 + 0.85 * glot_mod) * rasp_gain
    src = throat + asp

    # Layer 4: Klatt Hybrid Cascade (F1->F2 deep chest cavity) + Parallel (F3+F4 snarling vocal grit!)
    # Matches Dennis Klatt (1980) cascade/parallel branch so demon voice stays cavernous AND cuts cleanly on laptop speakers!
    f_a, f_b = vowel_formants
    def _tract_pass(sig, fmts):
        # Cascade F1->F2 for colossal chest/jaw body resonance
        chest_b = _biquad_formant(_biquad_formant(sig, fmts[0][0], fmts[0][1]), fmts[1][0], fmts[1][1])
        chest_b = chest_b / (np.std(chest_b) + 1e-8)
        # Parallel F3 + F4 + pre-emphasized pharyngeal grit for menacing demonic snarl articulation (900..2600 Hz)
        grit_src = np.diff(sig, prepend=sig[0])
        snarl_b = _biquad_formant(grit_src, fmts[2][0], fmts[2][1]) * 0.72 + _biquad_formant(grit_src, fmts[3][0], fmts[3][1]) * 0.48
        snarl_b = snarl_b / (np.std(snarl_b) + 1e-8)
        return chest_b * 0.82 + snarl_b * 0.44
    ya = _tract_pass(src, f_a)
    yb = _tract_pass(src, f_b)
    morph = np.clip((u - 0.18) / 0.58, 0.0, 1.0)
    morph = morph * morph * (3.0 - 2.0 * morph)
    tract = ya * (1.0 - morph) + yb * morph
    tract = tract / (np.std(tract) + 1e-8)

    # Layer 5: Deep chest sub-bass weight (clean 36..82 Hz fundamental anchor, zero mud)
    sub_body = osc(np.maximum(30.0, f0 * 0.65)) * sub_gain * (0.75 + 0.25 * glot_mod)

    # Layer 6: Haunting abyssal whisper under-layer (700..2600 Hz)
    whisp = noise(t, 720, 2600)
    whisp = _biquad_formant(whisp, 1080, 220) + 0.65 * _biquad_formant(whisp, 1940, 280)
    whisp = whisp / (np.std(whisp) + 1e-8) * whisper_gain
    whisp_env = np.sin(pi * u) ** 1.3
    if inhale:
        whisp_env = u ** 1.6

    dry = (tract * 0.96 + sub_body * 0.72 + whisp * whisp_env) * amp_env

    # Layer 7: Dark cathedral/cavern convolution reverb + sub-32Hz cleanup & smooth high-shelf control
    wet = fftconvolve(dry, _CAVERN_IR)[:len(t)]
    out = dry * (1.0 - reverb_mix * 0.45) + wet * reverb_mix
    out = sosfilt(butter(2, 32, btype='highpass', fs=sr, output='sos'), out)
    out = lowpass(out, 3800)
    return out

# Giant demon vocal-tract vowel formant presets (F1..F4 in Hz, Bandwidth in Hz — scaled 0.64x for 12m abyssal beast)
_V_AA = [(360, 75), (760, 110), (1560, 175), (2350, 240)]  # open roar /AA/
_V_OO = [(250, 65), (540, 95), (1380, 165), (2180, 220)]   # cavernous hollow /OO/
_V_EH = [(340, 80), (1040, 130), (1680, 185), (2480, 250)] # aggressive snarl /AE/
_V_GR = [(290, 72), (660, 105), (1490, 170), (2280, 230)]  # guttural chest growl

# Rebuild ALL Vesper voice cues cleanly (zero mosquito sirens, zero buzzing kazoos!)
bake('gullet', demon_voice(0.95, 62, 74, 42, (_V_EH, _V_GR), rasp_gain=0.58, whisper_gain=0.18, sub_gain=0.55, reverb_mix=0.34, attack=0.025))
bake('cry', demon_voice(1.12, 72, 92, 50, (_V_EH, _V_AA), rasp_gain=0.72, whisper_gain=0.34, sub_gain=0.40, reverb_mix=0.38, attack=0.032))
bake('hollow', demon_voice(1.75, 48, 54, 34, (_V_OO, _V_GR), rasp_gain=0.42, whisper_gain=0.40, sub_gain=0.68, reverb_mix=0.52, attack=0.14))
bake('answer', demon_voice(1.42, 46, 66, 40, (_V_GR, _V_AA), rasp_gain=0.52, whisper_gain=0.28, sub_gain=0.58, reverb_mix=0.44, attack=0.09))
bake('bellows', demon_voice(1.62, 52, 62, 38, (_V_OO, _V_AA), rasp_gain=0.86, whisper_gain=0.26, sub_gain=0.52, reverb_mix=0.40, attack=0.08))
bake('roar', demon_voice(2.35, 56, 82, 38, (_V_AA, _V_OO), rasp_gain=0.66, whisper_gain=0.26, sub_gain=0.66, reverb_mix=0.48, attack=0.045, double_voice=True))
bake('infernum', demon_voice(2.85, 50, 88, 34, (_V_EH, _V_OO), rasp_gain=0.76, whisper_gain=0.34, sub_gain=0.74, reverb_mix=0.54, attack=0.040, double_voice=True))
# New dedicated Vesper demon cues: Hurt recoil grunt, Ultimate inhaling incantation, Death rattle!
bake('vesperHurt', demon_voice(0.84, 78, 86, 44, (_V_EH, _V_GR), rasp_gain=0.70, whisper_gain=0.16, sub_gain=0.52, reverb_mix=0.32, attack=0.018))
bake('vesperUltCharge', demon_voice(1.58, 38, 52, 68, (_V_OO, _V_EH), rasp_gain=0.78, whisper_gain=0.48, sub_gain=0.64, reverb_mix=0.50, attack=0.12, inhale=True, double_voice=True))
bake('vesperDefeat', demon_voice(2.25, 62, 54, 28, (_V_AA, _V_OO), rasp_gain=0.64, whisper_gain=0.42, sub_gain=0.70, reverb_mix=0.58, attack=0.05, double_voice=True))

# 6. Warm Starfire Casts & Crystal Impact Splits (4 shuffled takes, zero harsh 2-5kHz buzz)
for i in range(4):
    t = time(.26); v = i * .072 + 1
    s = osc(v * (215 + 880 * np.exp(-t * 26) + 28 * np.sin(44 * t)))
    x = .34 * s * env(t, .008, 19) + .58 * noise(t, 640, 2900) * env(t, .004, 36)
    x += .76 * osc(92 + 340 * np.exp(-t * 56)) * env(t, .002, 24)
    bake('flint' + str(i), x)

    t = time(.70)
    x = noise(t, 130, 660) * env(t, .002, 16)
    for k in range(14):
        d = rng.uniform(.005, .28) ** 1.5; v = rng.uniform(720, 4400); u = np.maximum(0, t - d)
        x += rng.uniform(.08, .42) * np.sin(u * v * 2 * pi) * env(u, .002, rng.uniform(10, 44))
    bake('split' + str(i), x)

# 7. Charged Nova Solar Bloom
t = time(1.75)
x = env(t, .005, 3.3) * (osc(72 + 420 * np.exp(-21 * t)) + noise(t, 145, 2000) * .46)
for a in [1, 1.5, 2, 2.01, 3, 4.5]:
    x += osc(a * (293.66 - 154 * np.exp(-5 * t))) * env(t, .050, 2.8) / a
bake('bloom', x)

# 8. Signature Celestial Arsenal Layered Foley & Elemental Impacts
t = time(.70)
x = noise(t, 1200, 5600) * env(t, .008, 7.2) * .44 + osc(115 + 500 * np.exp(-t * 32)) * env(t, .004, 14) * .58
x += 0.55 * karplus_strong(1174.66, .70, damp=0.992, brightness=0.72)
for hz in [1760.0, 2349.32, 3135.96]:
    x += .24 * np.sin(2 * pi * (hz + 130 * np.exp(-t * 16)) * t) * env(t, .004, 6.4)
bake('frostCast', x)

t = time(1.08)
x = osc(58 + 235 * np.exp(-t * 36)) * env(t, .002, 6.2) * .92 + noise(t, 860, 5400) * env(t, .003, 8.8) * .50
for k in range(24):
    d = rng.uniform(.002, .36) ** 1.4; hz = rng.uniform(1100, 5100); u = np.maximum(0, t - d)
    x += rng.uniform(.11, .35) * np.sin(2 * pi * hz * u) * env(u, .0015, rng.uniform(12, 34))
bake('frostShatter', x)

t = time(1.60)
snap = noise(t, 1500, 6800) * env(t, .0012, 22) * 1.12
sub = (osc(50 + 185 * np.exp(-t * 28)) + .58 * osc(100 + 250 * np.exp(-t * 24))) * env(t, .003, 3.0)
rumble = noise(t, 42, 270) * env(t, .024, 2.1) * .92
crackle = noise(t, 2100, 6000) * env(t, .04, 5.4) * (.5 + .5 * np.sin(t * 72)) * .30
bake('thunderStrike', snap + sub + rumble + crackle)

t = time(.74)
whoosh = noise(t, 320, 3000) * np.sin(pi * np.clip(t / .44, 0, 1)) ** 1.4 * .74
steel = sum((.36 / (j + 1)) * osc((510 + 660 * np.exp(-t * 15)) * m) * env(t, .007, 7.2 + j * 2) for j, m in enumerate([1, 1.498, 2.01, 2.99]))
punch = osc(82 + 305 * np.exp(-t * 42)) * env(t, .002, 15.5) * .78
bake('bladeSlash', whoosh + steel + punch)

t = time(.68)
x = sum(.30 / (j + 1) * np.sin(2 * pi * (330 * m) * t) * env(t, .018, 4.6) for j, m in enumerate([1, 1.5, 2, 3]))
x += 0.32 * karplus_strong(659.25, .68, damp=0.994, brightness=0.62)
x += noise(t, 760, 3400) * env(t, .01, 12) * .22
bake('shieldUp', x)

t = time(1.30)
x = osc(88 + 410 * np.exp(-t * 46)) * env(t, .0015, 10.5) * .98
for j, hz in enumerate([587.33, 880.0, 1174.66, 1760.0, 2637.02, 3520.0]):
    x += (.46 / (1 + j * .45)) * np.sin(2 * pi * hz * t) * env(t, .0015, 3.0 + j * .85)
x += noise(t, 2200, 6200) * env(t, .001, 46) * .42
bake('parryClang', x)

t = time(1.38)
wob = 1 + .12 * np.sin(2 * pi * 6.4 * t)
x = (osc(64 * wob) + .62 * osc(96 * wob) + .36 * osc(128 * wob)) * env(t, .11, 1.85)
x += noise(t, 110, 880) * env(t, .09, 2.3) * .56
bake('voidRift', x)

t = time(1.48)
pull = osc(185 - 140 * np.clip(t / .24, 0, 1)) * np.clip(t / .22, 0, 1) * (t < .24)
boom_t = np.maximum(0, t - .20)
boom = (osc(46 + 255 * np.exp(-boom_t * 22)) + .68 * noise(t, 48, 400)) * env(boom_t, .004, 2.5) * (t >= .20)
sparkle = sum(.22 * np.sin(2 * pi * hz * boom_t) * env(boom_t, .01, 4.6) for hz in [659.25, 987.77, 1318.51]) * (t >= .20)
bake('cosmicImplode', pull * .82 + boom + sparkle)

t = time(2.3)
x = osc(52 + 165 * np.exp(-t * 14)) * env(t, .015, 1.7) * .88
for hz in [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66]:
    x += .26 * np.sin(2 * pi * hz * t + .18 * np.sin(t * 5.2)) * env(t, .055, 1.10)
x += 0.35 * karplus_strong(587.33, 2.3, damp=0.996, brightness=0.65)
x += noise(t, 340, 3800) * env(t, .05, 1.8) * .34
bake('ascendCall', x)

t = time(1.38)
x = (osc(108 + 20 * np.sin(t * 36)) + .72 * osc(216 + 16 * np.sin(t * 29)) + .45 * osc(432)) * env(t, .04, 1.15)
x += noise(t, 200, 3200) * env(t, .03, 1.25) * .60
bake('solarBeam', x)

# Four strokes scored as a single D minor phrase. Alternating down and up chirps
# with two transients on the cross, a bowed texture and a pitched falling break.
for j,(hz,span) in enumerate([(294,.32),(440,.36),(349,.48),(147,.72)]):
    t=time(span)
    scrape=noise(t,340,2600)*env(t,.018,12-j)*.97
    sub=osc(77-6*j+220*np.exp(-t*48))*env(t,.002,17-j*3)
    a=hz*(1+(.43 if j%2 else -.28)*np.exp(-t*24))
    tones=sum(osc(m*a)*env(t,.005,9-j+m*.64)/m for m in [1,1.501,2.011])
    x=sub+tones*.67+scrape
    if j==1:x+=np.roll(x,1470)*.55
    if j==2:x+=lowpass(np.tanh(tones*4),1650)*env(t,.04,8)
    if j==3:x+=noise(t,66,520)*env(t,.014,6)+.5*osc(161+90*np.exp(-t*6))*env(t,.024,5)
    bake('rend'+str(j+1),x)

# Old buzzing sawtooth-sine demon voice loop removed — replaced by Klatt-Rosenberg vocal-tract engine above!
t=time(.93)
bake('wingfall',(.45*noise(t,56,610)+.34*osc(65+83*np.exp(-t*16)))*env(t,.1,4)+noise(t,430,2100)*env(t,.03,12)*.24)
t=time(1.7)
bake('corona',sum(osc(hz*(1+.005*np.sin(9*t)))*env(t,.07+i*.055,1.9) for i,hz in enumerate([147,220,294,349,523,659]))+.34*noise(t,200,500)*env(t,.12,2.6))

# 9. Atomic Boss-Defeat Explosion Finale (4 layered takes: implosion, detonation, column/debris, quiet ringing aftermath)
t = time(.68)
u = np.clip(t / .54, 0, 1)
suction = (osc(235 - 196 * (u ** 1.45)) + .55 * osc(118 - 86 * u)) * (u ** .85) * (t < .54)
shimmer = sum(.16 * np.sin(2 * pi * (hz * (1 + .22 * u)) * t) for hz in [440.0, 659.25, 880.0, 1318.5]) * (u ** 1.6) * (t < .54)
vac = noise(t, 280, 2600) * (u ** 2.2) * (t < .52) * .42
bake('atomicCharge', suction + shimmer + vac)

t = time(3.35)
# Initial shock crack + secondary Mach-stem blast reflection at +0.21s
crack = noise(t, 420, 4800) * env(t, .0018, 13.5) * 1.15
mach_t = np.maximum(0, t - .21)
mach = (noise(t, 120, 1650) * env(mach_t, .006, 5.2) * .85 + osc(52 + 125 * np.exp(-mach_t * 14)) * env(mach_t, .005, 2.4) * .72) * (t >= .21)
# Deep seismic sub-bass with laptop-audible low-mid harmonics
sub_f = 29 + 74 * np.exp(-t * 6.5) + 18 * np.exp(-t * 28)
sub_core = (1.15 * osc(sub_f) + .68 * osc(sub_f * 2.0) + .36 * osc(sub_f * 3.0)) * env(t, .004, .92)
blast_body = lowpass(noise(t, 36, 480) * env(t, .016, .82), 520) * 1.35
# Supernatural Meridian resonance (deep bronze bell + abyssal fracture chord)
meridian_ring = sum((.26 / (1 + i * .35)) * osc(hz * (1 - .06 * np.exp(-t * 3.2))) * env(t, .025, .95 + i * .18) for i, hz in enumerate([73.42, 110.0, 146.83, 220.0, 293.66, 440.0]))
bake('atomicDetonate', crack + mach + sub_core + blast_body + meridian_ring)

t = time(3.85)
# Rising mushroom column thermal roar, gale-force wind past Linn, and tumbling fractured debris
gale = noise(t, 140, 1350) * np.sin(pi * np.clip(t / 3.85, 0, 1)) ** .75 * (.78 + .22 * np.sin(t * 5.2))
roar_low = noise(t, 38, 220) * env(t, .18, .52) * 1.12
debris = np.zeros_like(t)
for k in range(38):
    d = rng.uniform(.04, 2.65)
    u_d = np.maximum(0, t - d)
    hz = rng.uniform(190, 1950)
    debris += rng.uniform(.08, .28) * (noise(t, max(90, hz * .6), min(5200, hz * 1.6)) * env(u_d, .003, rng.uniform(9, 26)) + .35 * np.sin(2 * pi * hz * u_d) * env(u_d, .002, 18)) * (t >= d)
arc_crackle = noise(t, 1900, 5600) * env(t, .06, 1.3) * (.5 + .5 * np.sin(t * 43 + 2 * np.sin(t * 11))) ** 2 * .26
super_drone = (osc(73.42 * (1 + .03 * np.sin(t * 2.4))) + .5 * osc(110.0 * (1 - .02 * np.cos(t * 3.1)))) * env(t, .25, .65) * .38
bake('atomicColumn', gale * .85 + roar_low + debris * .55 + arc_crackle + super_drone)

t = time(3.45)
# Quiet aftermath: receding rumble, delicate ethereal ringing (gentle, never painful), serene wind & dawn chime
tail_rumble = noise(t, 36, 190) * env(t, .08, 1.45) * .52
hush_wind = noise(t, 260, 1200) * env(t, .35, .58) * .28
ethereal_ring = (.14 * np.sin(2 * pi * 1760.0 * t) + .09 * np.sin(2 * pi * 2349.32 * t)) * env(t, .14, 1.35)
dawn_chord = .28 * karplus_strong(293.66, 3.45, damp=0.997, brightness=0.48) + .22 * karplus_strong(440.0, 3.45, damp=0.997, brightness=0.52) + .18 * karplus_strong(587.33, 3.45, damp=0.997, brightness=0.56)
dawn_chord *= np.clip((t - .55) / .65, 0, 1) * np.exp(-np.maximum(0, t - .55) * .45)
bake('atomicAftermath', tail_rumble + hush_wind + ethereal_ring + dawn_chord)

Path(__file__).with_name('bank.json').write_text(json.dumps(bank, separators=(',', ':')), encoding='ascii')
print(len(bank), 'physical-modeled V7 sources baked at 24 kHz')
