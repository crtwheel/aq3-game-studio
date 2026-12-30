#!/usr/bin/env python3
"""AQ-3 procedural audio fallback (numpy + ffmpeg).

Use this when the host music/sound tools are missing, rate-limited or out of
daily allowance. Every cue is original and must be labelled "synthesized"
in assets/manifest.json, studio/AUDIO_SHEET.md and studio/CREDITS.md.

Run from the game folder:
    python3 <skill-dir>/scripts/audio_synth.py                    # platformer set, 14 cues
    python3 <skill-dir>/scripts/audio_synth.py --set action       # action set, 14 cues
    python3 <skill-dir>/scripts/audio_synth.py --set all          # 20 cues
    python3 <skill-dir>/scripts/audio_synth.py --out assets/audio

Writes <out>/<cue>.mp3 (44.1 kHz, 112 kbps stereo music/ambience, 96 kbps
mono SFX). Loops are synthesised with wrapped tails so the end joins the
start without a gap. Then wire the cues and rename or replace any cue the
game does not need. Requires numpy and ffmpeg (or FFMPEG=/path/to/ffmpeg).
"""
import argparse
import os
import subprocess
import numpy as np

SR = 44100
OUT = os.path.abspath(os.path.join("assets", "audio"))
RAW = os.path.join(OUT, "raw")

FFMPEG = os.environ.get("FFMPEG", "/opt/freebuff/ffmpeg/bin/ffmpeg")
if not os.path.exists(FFMPEG):
    FFMPEG = "ffmpeg"

rng = np.random.default_rng(412)


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def bell(freq, dur, amp=1.0, bright=1.0, decay=4.0):
    t = t_axis(dur)
    sig = np.zeros_like(t)
    for mult, a, dk in ((1.0, 1.0, 1.0), (2.01, 0.42 * bright, 1.4), (3.0, 0.22 * bright, 1.9), (4.19, 0.1 * bright, 2.6)):
        sig += a * np.sin(2 * np.pi * freq * mult * t) * np.exp(-t * decay * dk / max(0.08, dur))
    sig *= np.minimum(1.0, t / 0.004)
    return sig * amp


def musicbox(freq, dur, amp=1.0):
    t = t_axis(dur)
    sig = np.sin(2 * np.pi * freq * t) * np.exp(-t * 5.0 / max(0.1, dur))
    sig += 0.22 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 9.0 / max(0.1, dur))
    sig += 0.08 * np.sin(2 * np.pi * freq * 5.02 * t) * np.exp(-t * 14.0 / max(0.1, dur))
    sig *= np.minimum(1.0, t / 0.002)
    return sig * amp


def pad(freq, dur, amp=0.2, attack=0.25, release=0.45):
    t = t_axis(dur)
    sig = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 1.004 * t + 0.7)
    sig += 0.15 * np.sin(2 * np.pi * freq * 2 * t)
    env = np.minimum(1.0, t / attack) * np.minimum(1.0, (dur - t) / release)
    return sig * env * amp


def noise(dur, amp=1.0, lp=0.15, hp=0.0):
    n = int(dur * SR)
    sig = rng.standard_normal(n + 64)
    # one-pole low-pass
    a = np.clip(lp, 0.001, 1.0)
    out = np.empty_like(sig)
    acc = 0.0
    for i in range(len(sig)):
        acc += a * (sig[i] - acc)
        out[i] = acc
    if hp > 0:
        # high-pass by subtracting a slow running mean
        b = np.clip(hp, 0.001, 1.0)
        acc2 = 0.0
        hp_out = np.empty_like(out)
        for i in range(len(out)):
            acc2 += b * (out[i] - acc2)
            hp_out[i] = out[i] - acc2
        out = hp_out
    sig = out[64:64 + n]
    peak = np.max(np.abs(sig)) or 1.0
    return (sig / peak) * amp


def click(freq=1800, dur=0.05, amp=0.5):
    t = t_axis(dur)
    sig = np.sin(2 * np.pi * freq * t) * np.exp(-t * 55)
    sig += 0.4 * np.sin(2 * np.pi * freq * 0.5 * t) * np.exp(-t * 40)
    n = noise(dur, amp * 0.35, lp=0.6)
    sig[:len(n)] += n
    return sig * amp


def chirp(f0, f1, dur, amp=0.5):
    t = t_axis(dur)
    u = t / dur
    freq = f0 * (f1 / f0) ** u
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * amp


def thud(f0=120, dur=0.25, amp=0.7):
    t = t_axis(dur)
    u = t / dur
    freq = f0 * (1 - 0.55 * u)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sig = np.sin(phase) * np.exp(-t * 16 / max(0.1, dur))
    n = noise(dur, amp * 0.5, lp=0.12)
    sig[:len(n)] += n
    sig *= np.minimum(1.0, t / 0.003)
    return sig * amp


def mix(buf, sig, start, wrap=False):
    """Add sig into buf starting at `start` seconds. wrap=True wraps the tail."""
    i0 = int(round(start * SR))
    n = len(sig)
    if not wrap:
        end = min(len(buf), i0 + n)
        if end > i0 >= 0:
            buf[i0:end] += sig[:end - i0]
        return
    idx = (i0 + np.arange(n)) % len(buf)
    np.add.at(buf, idx, sig)


def normalize(buf, peak=0.89):
    m = np.max(np.abs(buf)) or 1.0
    return buf * (peak / m)


def save(name, buf, bitrate="96k", music=False):
    buf = np.clip(buf, -1.0, 1.0)
    wav = os.path.join(RAW, f"{name}.wav")
    mp3 = os.path.join(OUT, f"{name}.mp3")
    stereo = np.stack([buf, buf], axis=1) if music else None
    import wave
    with wave.open(wav, "wb") as w:
        w.setnchannels(2 if music else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        if music:
            frames = (stereo * 32767).astype("<i2").tobytes()
        else:
            frames = (buf * 32767).astype("<i2").tobytes()
        w.writeframes(frames)
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-b:a", bitrate, mp3], check=True)
    os.remove(wav)
    return mp3


# ── Music: 16 bars at 100 BPM (38.4 s), A minor, seamless loop ───────────────
NOTE = {
    "A2": 110.0, "E2": 82.41, "F2": 87.31, "C3": 130.81, "G2": 98.0, "D3": 146.83, "E3": 164.81,
    "A3": 220.0, "B3": 246.94, "C4": 261.63, "D4": 293.66, "E4": 329.63, "F3": 174.61,
    "F4": 349.23, "G3": 196.0, "G4": 392.0, "G#3": 207.65, "A4": 440.0, "B4": 493.88,
    "C5": 523.25, "D5": 587.33, "E5": 659.25, "F5": 698.46, "G5": 783.99, "G#5": 830.61,
    "A5": 880.0, "B5": 987.77, "C6": 1046.5, "D6": 1174.66, "E6": 1318.51,
}

def build_music():
    bpm = 100.0
    beat = 60.0 / bpm
    bar = beat * 4
    bars = 16
    length = bars * bar
    buf = np.zeros(int(length * SR) + 1)

    chords = ["Am", "Am", "F", "F", "C", "C", "G", "G", "Am", "Am", "F", "F", "Dm", "Dm", "E", "E"]
    chord_notes = {
        "Am": ("A2", ["A3", "C4", "E4"]),
        "F": ("F2", ["F3", "A3", "C4"]),
        "C": ("C3", ["C4", "E4", "G4"]),
        "G": ("G2", ["G3", "B3", "D4"]),
        "Dm": ("D3", ["D4", "F4", "A4"]),
        "E": ("E2", ["E3", "G#3", "B3"]),
    }
    phrase = [
        [("A5", 0, 1), ("E5", 2, 1), ("A5", 3, 1), ("C6", 4, 1), ("B5", 5, 1), ("A5", 6, 2)],
        [("E5", 0, 1), ("A5", 2, 1), ("G5", 3, 1), ("A5", 4, 2), ("E5", 6, 2)],
        [("F5", 0, 1), ("C6", 2, 1), ("A5", 3, 1), ("F5", 4, 1), ("A5", 5, 1), ("C6", 6, 2)],
        [("B5", 0, 1), ("A5", 2, 1), ("F5", 3, 1), ("A5", 4, 2), ("C5", 6, 2)],
        [("G5", 0, 1), ("E5", 2, 1), ("G5", 3, 1), ("C6", 4, 1), ("B5", 5, 1), ("G5", 6, 2)],
        [("E5", 0, 1), ("G5", 2, 1), ("C6", 3, 1), ("G5", 4, 2), ("E5", 6, 2)],
        [("D5", 0, 2), ("G5", 2, 1), ("B5", 3, 1), ("D6", 4, 2), ("B5", 6, 2)],
        [("G5", 0, 2), ("B5", 2, 1), ("D6", 3, 1), ("B5", 4, 2), ("G5", 6, 2)],
    ]
    phrase2 = [
        [("A5", 0, 1), ("E5", 2, 1), ("A5", 3, 1), ("C6", 4, 1), ("E6", 5, 1), ("C6", 6, 2)],
        [("B5", 0, 1), ("A5", 2, 1), ("E5", 3, 1), ("A5", 4, 3)],
        [("C6", 0, 1), ("A5", 2, 1), ("F5", 3, 1), ("A5", 4, 1), ("C6", 5, 1), ("A5", 6, 2)],
        [("F5", 0, 1), ("A5", 2, 1), ("C6", 3, 1), ("A5", 4, 2), ("F5", 6, 2)],
        [("D6", 0, 1), ("A5", 2, 1), ("F5", 3, 1), ("D5", 4, 1), ("F5", 5, 1), ("A5", 6, 2)],
        [("D5", 0, 2), ("F5", 2, 1), ("A5", 3, 1), ("D6", 4, 2), ("A5", 6, 2)],
        [("E5", 0, 1), ("G#5", 2, 1), ("B5", 3, 1), ("E6", 4, 2), ("D6", 6, 2)],
        [("B5", 0, 1), ("G#5", 2, 1), ("E5", 3, 1), ("B4", 4, 2), ("E5", 6, 2)],
    ]

    for b in range(bars):
        t0 = b * bar
        name = chords[b]
        root, triad = chord_notes[name]
        # bass: root on beats 1 and 3, octave pop on the and-of-2
        mix(buf, pad(NOTE[root], beat * 1.9, 0.20, attack=0.02, release=0.2), t0, wrap=True)
        mix(buf, pad(NOTE[root], beat * 1.9, 0.18, attack=0.02, release=0.2), t0 + beat * 2, wrap=True)
        mix(buf, musicbox(NOTE[root] * 2, beat * 0.9, 0.10), t0 + beat * 1.5, wrap=True)
        # soft chord pad
        for nt in triad:
            mix(buf, pad(NOTE[nt], bar * 0.98, 0.055, attack=0.35, release=0.5), t0, wrap=True)
        # ticking percussion: hi/lo quarters + quiet shaker eighths
        for q in range(4):
            f = 2100 if q % 2 == 0 else 1500
            mix(buf, click(f, 0.05, 0.085 if q % 2 == 0 else 0.06), t0 + q * beat, wrap=True)
        for e in range(8):
            sh = noise(0.035, 0.028, lp=0.75, hp=0.3)
            sh *= np.linspace(1, 0, len(sh))
            mix(buf, sh, t0 + e * beat * 0.5 + 0.01, wrap=True)
        # celesta arpeggio on off-beats (quiet)
        for i, nt in enumerate(triad):
            mix(buf, musicbox(NOTE[nt] * 2, beat * 0.55, 0.05), t0 + (i * 2 + 1) * beat * 0.5, wrap=True)
        # melody
        phrase_use = phrase if b < 8 else phrase2
        for nt, eighth, span in phrase_use[b % 8]:
            dur = span * beat * 0.5
            mix(buf, musicbox(NOTE[nt], dur * 1.9 + 0.25, 0.24), t0 + eighth * beat * 0.5, wrap=True)
            mix(buf, bell(NOTE[nt] * 0.5, dur + 0.4, 0.035, bright=0.4, decay=3.0), t0 + eighth * beat * 0.5, wrap=True)

    buf = buf[: int(length * SR)]
    buf = normalize(buf, 0.88)
    # short raised-cosine smoothing at the very seam to stop clicks (the wrapped tails already join)
    return buf


# ── Ambience loop: 8 s tick-tock, gear rumble, window wind ───────────────────
def build_amb():
    length = 8.0
    buf = np.zeros(int(length * SR) + 1)
    # tick-tock once a second
    for i in range(8):
        f = 1900 if i % 2 == 0 else 1250
        mix(buf, click(f, 0.06, 0.16), i * 1.0, wrap=True)
    # low gear rumble: 55 Hz + 82.5 Hz with slow LFO
    t = t_axis(length)
    lfo = 0.7 + 0.3 * np.sin(2 * np.pi * t / length * 2)
    rumble = (np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 82.5 * t) * 0.25 + 0.18 * noise(length, 1.0, lp=0.015)) * lfo
    buf[: len(rumble)] += rumble * 0.16
    # wind: band-passed noise with slow swell, wrapped
    wind = noise(length, 1.0, lp=0.25, hp=0.02) * (0.35 + 0.25 * np.sin(2 * np.pi * t / length + 0.9))
    buf[: len(wind)] += wind * 0.07
    buf = buf[: int(length * SR)]
    return normalize(buf, 0.7)


# ── SFX ──────────────────────────────────────────────────────────────────────
def build_sfx():
    cues = {}

    b = np.zeros(int(0.09 * SR))
    mix(b, click(1700, 0.06, 0.7), 0.0)
    cues["ui-click"] = normalize(b, 0.5)

    b = np.zeros(int(0.12 * SR))
    mix(b, click(820, 0.09, 0.7), 0.0)
    mix(b, click(520, 0.08, 0.4), 0.025)
    cues["ui-back"] = normalize(b, 0.48)

    b = np.zeros(int(0.26 * SR))
    sp = chirp(300, 620, 0.16, 0.5) * (1 + 0.12 * np.sin(2 * np.pi * 38 * t_axis(0.16)))
    mix(b, sp, 0.0)
    puff = noise(0.12, 0.25, lp=0.5)
    mix(b, puff * np.linspace(1, 0, len(puff)), 0.02)
    cues["jump"] = normalize(b, 0.6)

    b = np.zeros(int(0.22 * SR))
    mix(b, thud(105, 0.2, 0.8), 0.0)
    mix(b, click(600, 0.04, 0.2), 0.005)
    cues["land"] = normalize(b, 0.62)

    b = np.zeros(int(0.3 * SR))
    n = noise(0.26, 0.8, lp=0.5, hp=0.08) * np.sin(np.linspace(0, np.pi, int(0.26 * SR))) ** 1.4
    mix(b, n, 0.0)
    mix(b, chirp(500, 1400, 0.12, 0.25), 0.0)
    mix(b, bell(1760, 0.16, 0.15, bright=0.6), 0.04)
    cues["dash"] = normalize(b, 0.62)

    b = np.zeros(int(0.75 * SR))
    for i, f in enumerate((1318.51, 1975.53, 2637.02)):
        mix(b, bell(f, 0.5, 0.38 - i * 0.05, bright=1.2, decay=4.5), i * 0.075)
    cues["shard"] = normalize(b, 0.62)

    b = np.zeros(int(0.95 * SR))
    mix(b, bell(329.63, 0.9, 0.4, bright=0.8, decay=2.2), 0.0)
    mix(b, bell(311.13, 0.9, 0.25, bright=0.8, decay=2.0), 0.08)
    mix(b, thud(85, 0.35, 0.6), 0.0)
    mix(b, noise(0.25, 0.25, lp=0.2) * np.linspace(1, 0, int(0.25 * SR)), 0.05)
    cues["death"] = normalize(b, 0.68)

    b = np.zeros(int(0.35 * SR))
    for i in range(3):
        mix(b, chirp(230 - i * 18, 170 - i * 12, 0.07, 0.35), i * 0.07)
        mix(b, click(1400, 0.03, 0.25), i * 0.07 + 0.02)
    cues["creak"] = normalize(b, 0.45)

    b = np.zeros(int(0.6 * SR))
    rattle = noise(0.4, 0.6, lp=0.35, hp=0.03) * np.linspace(1, 0.2, int(0.4 * SR))
    mix(b, rattle, 0.0)
    mix(b, thud(90, 0.35, 0.8), 0.06)
    for i in range(4):
        mix(b, click(900 - i * 120, 0.04, 0.25), 0.05 + i * 0.07)
    cues["crumble"] = normalize(b, 0.6)

    b = np.zeros(int(1.0 * SR))
    for i, f in enumerate((880.0, 1046.5, 1318.51)):
        mix(b, bell(f, 0.75, 0.34, bright=1.1, decay=4.0), i * 0.09)
        mix(b, musicbox(f * 2, 0.5, 0.12), i * 0.09)
    cues["clear"] = normalize(b, 0.62)

    b = np.zeros(int(2.6 * SR))
    for i, f in enumerate((440.0, 523.25, 659.25, 880.0)):
        mix(b, bell(f, 1.8, 0.36, bright=1.0, decay=2.6), i * 0.22)
        mix(b, musicbox(f * 2, 1.2, 0.14), i * 0.22)
    mix(b, pad(220.0, 2.4, 0.2, attack=0.3, release=0.8), 0.0)
    mix(b, pad(329.63, 2.4, 0.12, attack=0.3, release=0.8), 0.0)
    cues["win"] = normalize(b, 0.7)

    b = np.zeros(int(2.4 * SR))
    for i, f in enumerate((329.63, 277.18, 220.0)):
        mix(b, bell(f, 1.6, 0.4, bright=0.7, decay=2.2), i * 0.32)
    mix(b, thud(70, 1.0, 0.7), 0.1)
    rum = noise(1.6, 0.4, lp=0.08) * np.linspace(0.6, 0, int(1.6 * SR))
    mix(b, rum, 0.2)
    cues["lose"] = normalize(b, 0.68)

    # ---- generic action cues (also useful in other genres) -----------------
    b = np.zeros(int(0.22 * SR))
    n = noise(0.16, 0.9, lp=0.55, hp=0.1) * np.linspace(1, 0, int(0.16 * SR))
    mix(b, n, 0.0)
    mix(b, thud(150, 0.16, 0.8), 0.0)
    mix(b, click(1900, 0.04, 0.35), 0.0)
    cues["hit"] = normalize(b, 0.66)

    b = np.zeros(int(0.42 * SR))
    mix(b, thud(80, 0.35, 0.9), 0.0)
    mix(b, chirp(420, 180, 0.2, 0.4), 0.0)
    mix(b, bell(196.0, 0.35, 0.25, bright=0.5, decay=3.0), 0.02)
    cues["hurt"] = normalize(b, 0.68)

    b = np.zeros(int(0.26 * SR))
    n = noise(0.2, 0.9, lp=0.6, hp=0.15) * np.sin(np.linspace(0, np.pi, int(0.2 * SR))) ** 1.2
    mix(b, n, 0.0)
    mix(b, chirp(700, 2200, 0.12, 0.3), 0.0)
    mix(b, click(2400, 0.03, 0.3), 0.02)
    cues["slash"] = normalize(b, 0.62)

    b = np.zeros(int(0.55 * SR))
    for i, f in enumerate((1046.5, 1318.51, 1567.98)):
        mix(b, bell(f, 0.4, 0.34 - i * 0.05, bright=1.2, decay=5.0), i * 0.06)
    cues["pickup"] = normalize(b, 0.58)

    b = np.zeros(int(0.9 * SR))
    mix(b, chirp(196.0, 293.66, 0.5, 0.35), 0.0)
    mix(b, pad(146.83, 0.85, 0.25, attack=0.05, release=0.3), 0.0)
    mix(b, bell(587.33, 0.6, 0.25, bright=0.9, decay=3.2), 0.35)
    cues["powerup"] = normalize(b, 0.62)

    b = np.zeros(int(1.1 * SR))
    for i, f in enumerate((220.0, 277.18, 329.63)):
        mix(b, bell(f, 0.9, 0.4, bright=0.8, decay=2.6), i * 0.05)
    mix(b, thud(75, 0.5, 0.6), 0.0)
    cues["wave"] = normalize(b, 0.66)

    return cues


SETS = {
    # 14 cues each: 2 loops + 12 SFX. Platformer set matches the --platformer starter names.
    "platformer": ["ui-click", "ui-back", "jump", "land", "dash", "shard", "death", "creak", "crumble", "clear", "win", "lose"],
    "action": ["ui-click", "ui-back", "slash", "hit", "hurt", "pickup", "dash", "death", "powerup", "wave", "win", "lose"],
    "all": None,
}


def main():
    global OUT, RAW
    ap = argparse.ArgumentParser(description="AQ-3 procedural audio fallback (numpy + ffmpeg)")
    ap.add_argument("--out", default=OUT, help="output folder (default: ./assets/audio relative to cwd)")
    ap.add_argument("--set", choices=sorted(SETS), default="platformer", help="cue set to write (default: platformer)")
    args = ap.parse_args()
    OUT = os.path.abspath(args.out)
    RAW = os.path.join(OUT, "raw")
    os.makedirs(RAW, exist_ok=True)
    files = []
    files.append(save("music-main", build_music(), bitrate="112k", music=True))
    files.append(save("amb-loop", build_amb(), bitrate="112k", music=True))
    wanted = SETS[args.set]
    for name, buf in build_sfx().items():
        if wanted is None or name in wanted:
            files.append(save(name, buf, bitrate="96k", music=False))
    for f in files:
        print(f"{os.path.basename(f):18s} {os.path.getsize(f) / 1024:7.1f} KB")
    print(f"Wrote {len(files)} cues to {OUT} - label them 'synthesized' in the manifest, AUDIO_SHEET and CREDITS.")


if __name__ == "__main__":
    main()
