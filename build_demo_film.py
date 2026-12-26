#!/usr/bin/env python3
"""Demo film <2min: AI narration + burned subtitles over cobalt scenes.

Honest label is burned into every scene and spoken in segment 1:
animated cards recreating the game flow, not a live screen recording.
"""
import os, subprocess

BASE = os.path.expanduser("~/workspace/cloud9-aura-arena")
A = os.path.join(BASE, "demo-assets")
VOICE = "avocado_v2:MAI_01"

SEGMENTS = [
    ("01-main", "This is Aura Arena, a forty-five second reflex game for the Cloud9 booth. "
                "A fan walks up, taps Play, and understands it in three seconds. "
                "This film uses animated cards recreating the game flow, not a live screen recording."),
    ("02-orbs", "Aura throws cobalt orbs into the arena. Tap them before they fade: "
                "base points plus a speed bonus, so a faster tap scores more. "
                "Gold orbs are rare, and they score triple."),
    ("03-decoy", "But watch the red decoys. Tapping one costs one hundred fifty points "
                 "and breaks your combo. Letting it fade is correct play. "
                 "Combos multiply your score: double at five hits, triple at ten, quadruple at fifteen."),
    ("04-gameplay", "Targets fade faster as the clock runs down. Booth mode is forty-five seconds; "
                    "Chill and Pro run for sixty. Mouse, touch, or keyboard, in English or Polish, "
                    "with optional sound and reduced-motion support."),
    ("05-result", "At the end: score, a grade from S to D, hits, accuracy, best combo, "
                  "and average reaction time. Instant bragging rights, zero sign-up. "
                  "The best score stays on that device, nothing is tracked."),
    ("06-closing", "Aura Arena is zero-dependency, open source, and tested: fourteen of fourteen tests pass. "
                   "A booth game anyone can finish in under a minute. "
                   "Built solo by Paulina and Senpai."),
]

def dur(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "csv=p=0", path]).decode().strip()
    return float(out)

def tts(text, path):
    subprocess.run(["/opt/hatch/bin/tts", "speak", "--voice", VOICE,
                    "--language", "en", "--output", path, "--text-stdin"],
                   input=text, check=True, capture_output=True, text=True, timeout=300)

def srt_time(s):
    h, m = int(s//3600), int(s % 3600//60)
    return f"{h:02d}:{m:02d}:{s % 60:06.3f}".replace(".", ",")

def main():
    parts, cues, t = [], [], 0.0
    for i, (scene, text) in enumerate(SEGMENTS, 1):
        mp3 = os.path.join(A, f"narr-{i}.mp3")
        tts(text, mp3)
        d = dur(mp3) + 0.6
        seg = os.path.join(A, f"seg-{i}.mp4")
        subprocess.run(["ffmpeg", "-y", "-loop", "1", "-i", os.path.join(A, f"scene-{scene}.png"),
                        "-i", mp3, "-t", f"{d:.2f}", "-r", "30",
                        "-vf", "zoompan=z='min(zoom+0.0006,1.06)':d=1:s=1920x1080,fade=t=in:st=0:d=0.4,fade=t=out:st="
                               f"{d-0.4:.2f}:d=0.4",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", seg],
                       check=True, capture_output=True)
        parts.append(seg)
        cues.append((t, t + d - 0.4, text)); t += d
        print(scene, f"{d:.1f}s")
    with open(os.path.join(A, "list.txt"), "w") as fh:
        for p in parts: fh.write(f"file '{p}'\n")
    raw = os.path.join(A, "film-raw.mp4")
    subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(A, "list.txt"),
                    "-c", "copy", raw], check=True, capture_output=True)
    srt = os.path.join(A, "subtitles.srt")
    with open(srt, "w") as fh:
        for i, (a, b, text) in enumerate(cues, 1):
            fh.write(f"{i}\n{srt_time(a)} --> {srt_time(b)}\n{text}\n\n")
    out = os.path.join(BASE, "aura-arena-demo.mp4")
    style = ("FontName=DejaVu Sans,FontSize=12,Bold=1,PrimaryColour=&HFFFFFF,"
             "OutlineColour=&H1A0033,BorderStyle=1,Outline=2,Shadow=1,Alignment=2,MarginV=30")
    subprocess.run(["ffmpeg", "-y", "-i", raw, "-vf", f"subtitles={srt}:force_style='{style}'",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "copy", out],
                   check=True, capture_output=True)
    print("FILM", out, f"{dur(out):.1f}s")

main()
