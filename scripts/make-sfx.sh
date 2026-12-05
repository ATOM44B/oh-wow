#!/usr/bin/env bash
# Regenerates the built-in sound effects with ffmpeg (original, royalty-free).
set -euo pipefail
cd "$(dirname "$0")/../public/sfx"
# Pop: quick downward pitch sweep
ffmpeg -y -loglevel error -f lavfi -i "aevalsrc='0.9*sin(2*PI*(900*t-2600*t*t))*exp(-28*t)':s=44100:d=0.18" -ac 2 pop.wav
# Whoosh: band-passed noise swelling in and out
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=0.35:c=pink:a=0.8" -af "bandpass=f=1800:w=1600,afade=t=in:d=0.18,afade=t=out:st=0.18:d=0.17,volume=1.6" -ar 44100 -ac 2 whoosh.wav
# Ding: two bright sine partials with a long decay
ffmpeg -y -loglevel error -f lavfi -i "aevalsrc='0.5*sin(2*PI*1318.5*t)*exp(-3.5*t)+0.35*sin(2*PI*1975.5*t)*exp(-4.5*t)+0.2*sin(2*PI*2637*t)*exp(-6*t)':s=44100:d=1.2" -ac 2 ding.wav
echo "SFX written to public/sfx"
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=0.9:c=white:a=0.6" -af "highpass=f=2500,lowpass=f=7000,volume=1.4,tremolo=f=11:d=0.85,afade=t=in:d=0.05,afade=t=out:st=0.6:d=0.3" -ar 44100 -ac 2 scribble.wav
