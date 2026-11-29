import math
import os
import struct
import wave

SR = 44100
DURATION = 60.0
TOTAL_SAMPLES = int(SR * DURATION)

buf_l = [0.0] * TOTAL_SAMPLES
buf_r = [0.0] * TOTAL_SAMPLES

def add_tone(t_start, t_end, freq_start, freq_end, amp=0.35, pan=0.0):
    i0 = max(0, int(t_start * SR))
    i1 = min(TOTAL_SAMPLES, int(t_end * SR))
    n = max(1, i1 - i0)
    gl = amp * (1.0 - max(0.0, pan))
    gr = amp * (1.0 + min(0.0, pan))
    phase = 0.0
    for i in range(i0, i1):
        u = (i - i0) / n
        env = math.sin(math.pi * min(1.0, u * 6.0)) * (1.0 - u * 0.85)
        freq = freq_start + (freq_end - freq_start) * u
        phase += 2.0 * math.pi * freq / SR
        s = math.sin(phase) * env
        buf_l[i] += s * gl
        buf_r[i] += s * gr

def add_noise_burst(t_start, t_end, amp=0.25):
    i0 = max(0, int(t_start * SR))
    i1 = min(TOTAL_SAMPLES, int(t_end * SR))
    n = max(1, i1 - i0)
    seed = 1234567
    for i in range(i0, i1):
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        white = (seed / 0x3FFFFFFF) - 1.0
        u = (i - i0) / n
        env = (1.0 - u) * min(1.0, u * 15.0)
        buf_l[i] += white * amp * env
        buf_r[i] += white * amp * env

# Beat 1 (0.0-0.5s): Sharp metallic SHING + sub drop
add_tone(0.04, 0.48, 2200, 900, 0.30)
add_tone(0.10, 0.50, 95, 38, 0.55)

# Beat 2 (0.5-5.0s): Soot-squall wind + crack-snap + landing thoom
add_noise_burst(0.5, 4.9, 0.14)
add_tone(1.5, 1.75, 1400, 420, 0.35)
add_tone(3.5, 4.2, 110, 34, 0.65)

# Beat 3 (5.0-12.0s): Nib-spire hum + tuning chimes + wrist-tap ping
add_tone(5.0, 12.0, 62, 62, 0.22)
add_tone(7.2, 8.2, 880, 880, 0.18)
add_tone(9.5, 10.1, 1320, 1760, 0.22)

# Beat 4 (12.0-25.0s): Warm lantern chime + playful synth
add_tone(14.5, 15.5, 523.25, 659.25, 0.16)
add_tone(19.0, 20.5, 659.25, 783.99, 0.16)

# Beat 5 (25.0-31.0s): Glass shatter + BRAAAM horn
add_noise_burst(25.0, 25.8, 0.45)
add_tone(25.6, 30.2, 58, 44, 0.55)

# Beat 6 (31.0-41.0s): White-out static + heartbeat
add_noise_burst(31.0, 34.0, 0.32)
for hb in [35.0, 36.2, 37.4, 38.6, 39.8]:
    add_tone(hb, hb + 0.35, 72, 36, 0.55)

# Beat 7 (41.0-48.0s): 10-hit combo + overload + rift throw
for k in range(10):
    t = 42.0 + k * 0.32
    add_tone(t, t + 0.18, 160, 42, 0.45)
add_noise_burst(46.2, 47.9, 0.35)

# Beat 8 (48.0-54.0s): Multiverse warp swirl
add_tone(48.0, 54.0, 240, 960, 0.28)
add_noise_burst(48.5, 53.8, 0.18)

# Beat 9 (54.0-59.5s): Crash BOOM + weapon SHING
add_tone(54.0, 55.6, 130, 32, 0.72)
add_noise_burst(54.0, 55.2, 0.40)
add_tone(58.4, 59.3, 2400, 1200, 0.32)

# Beat 10 (59.5-60.0s): Colossal blackout BOOM
add_tone(59.5, 60.0, 100, 30, 0.78)
add_noise_burst(59.5, 60.0, 0.35)

os.makedirs('public/audio', exist_ok=True)
out_path = 'public/audio/ep01_cinema_sfx.wav'
with wave.open(out_path, 'w') as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray()
    for l, r in zip(buf_l, buf_r):
        cl = max(-0.98, min(0.98, l))
        cr = max(-0.98, min(0.98, r))
        frames.extend(struct.pack('<hh', int(cl * 32767), int(cr * 32767)))
    wf.writeframes(bytes(frames))

print(f"GENERATED_AUDIO_OK: {out_path} ({TOTAL_SAMPLES} samples)")
