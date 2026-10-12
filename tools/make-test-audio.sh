#!/usr/bin/env bash
# Generates the test audio the checks in this folder use, into
# tools/fixtures/ (git-ignored — regenerate any time, it's quick).
#
#   fixtures/album/Mockup Sessions/  14 tagged 12s FLACs (pink noise) + cover.jpg
#   fixtures/tagged/Tagged/          one tagged FLAC with embedded art, one tagged MP3,
#                                    no folder cover — for the tag/embedded-art check
#   fixtures/tone/Tone/              a 20s stereo 1kHz sine at -18 dBFS — VU calibration
#                                    (must read exactly 0 VU at the default reference)
#   fixtures/long/Long/              one 70s track — crosses a minute boundary (tape counter)
#
# Needs ffmpeg (with libmp3lame for the MP3).
set -euo pipefail
cd "$(dirname "$0")"
F=fixtures
rm -rf "$F"
mkdir -p "$F/album/Mockup Sessions" "$F/tagged/Tagged" "$F/tone/Tone" "$F/long/Long"
q="-loglevel error -y"

A="$F/album/Mockup Sessions"
ffmpeg $q -f lavfi -i "gradients=s=600x600:c0=0x2b4a6f:c1=0xd98c3a:x0=0:y0=0:x1=600:y1=600:d=1" -frames:v 1 "$A/cover.jpg"
i=0
for t in "Reel to Reel" "Chrome Position" "Dolby B" "Auto Reverse" "Capstan" "Pinch Roller" \
         "Wow and Flutter" "Head Alignment" "Bias Adjust" "Side A" "Leader Tape" "C90" \
         "Demagnetiser" "Take-up Spool"; do
  i=$((i + 1)); n=$(printf %02d $i)
  ffmpeg $q -f lavfi -i "anoisesrc=color=pink:amplitude=0.4:d=12" -ac 2 -ar 44100 -sample_fmt s16 \
    -metadata TITLE="$t" -metadata ARTIST="The Test Tones" -metadata ALBUM="Mockup Sessions" \
    -metadata TRACKNUMBER=$i "$A/$n $t.flac"
done

T="$F/tagged/Tagged"
ffmpeg $q -f lavfi -i "gradients=s=300x300:c0=0x0f6b3a:c1=0xe0e040:d=1" -frames:v 1 "$F/art.jpg"
ffmpeg $q -f lavfi -i "sine=f=440:d=5" -i "$F/art.jpg" -map 0 -map 1 -c:v mjpeg -disposition:v attached_pic \
  -metadata TITLE="Flac Title" -metadata ARTIST="Flac Artist" -metadata ALBUM="Flac Album" "$T/01 file-name-a.flac"
ffmpeg $q -f lavfi -i "sine=f=440:d=5" -c:a libmp3lame -id3v2_version 3 \
  -metadata title="Mp3 Title" -metadata artist="Mp3 Artist" -metadata album="Mp3 Album" "$T/02 file-name-b.mp3"
rm "$F/art.jpg"

# 10^(-18/20) = 0.125893
ffmpeg $q -f lavfi -i "aevalsrc=0.125893*sin(2*PI*1000*t)|0.125893*sin(2*PI*1000*t):s=44100:d=20" \
  -c:a flac -sample_fmt s16 "$F/tone/Tone/01 minus18.flac"

ffmpeg $q -f lavfi -i "anoisesrc=color=pink:amplitude=0.3:d=70" -ac 2 -ar 44100 -sample_fmt s16 \
  -metadata TITLE="Seventy Seconds" "$F/long/Long/01 Seventy Seconds.flac"

echo "Test audio written to tools/$F/"
