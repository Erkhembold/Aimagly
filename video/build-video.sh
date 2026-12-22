#!/usr/bin/env bash
# Assemble the Aimagly walkthrough: 1920x1080, 30 fps, 60 s, crossfades, slow zoom/pan holds,
# burned-in captions (video/captions.srt, Inter on the sage accent).
#
#   bash video/build-video.sh
#
# Optional environment:
#   OUT=video/aimagly-walkthrough.mp4   output file
#   VOICEOVER=path/to/voiceover.mp3     mux a voice track (cut to 60 s)
#   NO_CAPTIONS=1                       skip burned-in captions (the .srt still ships separately)
#   FONTS_DIR=/path/to/Inter            folder with Inter .ttf/.otf if it is not installed system-wide
#   CRF=18                              final quality (lower = bigger/better)
#   REBUILD=1                           re-encode every segment (otherwise unchanged ones are reused)
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ASSETS="$HERE/assets"
BUILD="$HERE/build"
OUT="${OUT:-$HERE/aimagly-walkthrough.mp4}"
CRF="${CRF:-18}"
FPS=30

command -v ffmpeg >/dev/null || { echo "ffmpeg not found. Install it first (brew install ffmpeg / apt install ffmpeg)." >&2; exit 1; }
FILTERS="$(ffmpeg -hide_banner -filters 2>/dev/null || true)"
for f in zoompan xfade subtitles; do
  grep -q " $f " <<<"$FILTERS" || { echo "This ffmpeg build lacks the '$f' filter (subtitles needs libass)." >&2; exit 1; }
done
[ -s "$ASSETS/shotlist.tsv" ] || { echo "No capture found. Run: node video/capture-video-assets.mjs" >&2; exit 1; }

mkdir -p "$BUILD"
OUT="$(cd "$(dirname "$OUT")" && pwd)/$(basename "$OUT")"
# Encode to a temporary name and rename only when ffmpeg succeeds, so a stopped run never leaves a short file behind.
enc() { local out="$1"; shift; local tmp="${out%.mp4}.tmp.mp4"; ffmpeg -nostdin -v error -y "$@" "$tmp" && mv "$tmp" "$out"; }
SEG_ARGS=(-c:v libx264 -crf 16 -preset veryfast -pix_fmt yuv420p -r $FPS -an)

# 1) One file per segment (frame sequence or zoom-pan still), identical settings.
echo "• encoding segments"
n=0
while IFS=$'\t' read -r scene idx kind source frames zoom; do
  seg="$BUILD/seg_${scene}_$(printf %02d "$idx").mp4"
  src="$ASSETS/$source"
  # Reuse a segment that is newer than its frames (set REBUILD=1 to force a full re-encode).
  if [ -z "${REBUILD:-}" ] && [ -s "$seg" ] && [ "$seg" -nt "$src" ]; then n=$((n+1)); printf "\r  %d segments" "$n"; continue; fi
  if [ "$kind" = "seq" ]; then
    enc "$seg" -framerate $FPS -i "$ASSETS/$source/%05d.jpg" -frames:v "$frames" \
        -vf "scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p" "${SEG_ARGS[@]}"
  else
    # Pre-scale 2x so the slow zoom stays smooth, then zoom 1.00 -> 1.06 (in) or 1.06 -> 1.00 (out) toward the centre.
    if [ "$zoom" = "out" ]; then z="1.06-0.06*on/$frames"; else z="1+0.06*on/$frames"; fi
    enc "$seg" -i "$ASSETS/$source" -frames:v "$frames" \
        -vf "scale=3840:2160:flags=lanczos,zoompan=z='$z':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$frames:s=1920x1080:fps=$FPS,setsar=1,format=yuv420p" "${SEG_ARGS[@]}"
  fi
  n=$((n+1)); printf "\r  %d segments" "$n"
done < "$ASSETS/shotlist.tsv"
echo

# 2) One file per scene (stream copy).
echo "• joining scenes"
XFADE="$(awk -F'\t' '$1=="xfade"{print $2}' "$ASSETS/timeline.tsv")"
SCENES=()
while IFS=$'\t' read -r tag id secs frames; do
  [ "$tag" = "scene" ] || continue
  list="$BUILD/list_$id.txt"; : > "$list"
  while IFS=$'\t' read -r scene idx _; do
    [ "$scene" = "$id" ] && echo "file '$BUILD/seg_${scene}_$(printf %02d "$idx").mp4'" >> "$list"
  done < "$ASSETS/shotlist.tsv"
  enc "$BUILD/scene_$id.mp4" -f concat -safe 0 -i "$list" -c copy
  SCENES+=("$id:$secs")
done < "$ASSETS/timeline.tsv"

# 3) Crossfade the scenes (centred on each scene boundary) and burn captions: one final encode.
echo "• crossfading + captions → $OUT"
inputs=(); filt=""; cum=0; prev="v0"
for i in "${!SCENES[@]}"; do
  id="${SCENES[$i]%%:*}"; secs="${SCENES[$i]##*:}"
  inputs+=(-i "$BUILD/scene_$id.mp4")
  filt+="[$i:v]fps=$FPS,settb=1/$FPS,setpts=PTS-STARTPTS,setsar=1,format=yuv420p[s$i];"
done
last=$(( ${#SCENES[@]} - 1 ))
prev="s0"
for i in $(seq 1 $last); do
  cum="$(awk -v c="$cum" -v s="${SCENES[$((i-1))]##*:}" 'BEGIN{printf "%.3f", c+s}')"
  off="$(awk -v c="$cum" -v x="$XFADE" 'BEGIN{printf "%.3f", c-x/2}')"
  filt+="[$prev][s$i]xfade=transition=fade:duration=$XFADE:offset=$off[x$i];"
  prev="x$i"
done
if [ "${NO_CAPTIONS:-0}" = "1" ]; then
  filt+="[$prev]null[vout]"
else
  # libass sizes are relative to a 288-line script height, so x3.75 on 1080p: 11 ~ 41 px text, 3.5 ~ 13 px padding, 17 ~ 64 px from the bottom.
  style="FontName=Inter,Bold=1,FontSize=11,PrimaryColour=&H00FFFFFF,BorderStyle=3,OutlineColour=&H3034452F,Outline=3.5,Shadow=0,Alignment=2,MarginV=17"
  fonts=""; [ -n "${FONTS_DIR:-}" ] && fonts=":fontsdir=$FONTS_DIR"
  cp "$HERE/captions.srt" "$BUILD/captions.srt"   # final step runs inside $BUILD so the filter path needs no escaping
  filt+="[$prev]subtitles=captions.srt:original_size=1920x1080${fonts}:force_style='$style'[vout]"
fi

audio=(); amap=()
if [ -n "${VOICEOVER:-}" ]; then
  audio=(-i "$VOICEOVER"); amap=(-map "$(( ${#SCENES[@]} )):a" -c:a aac -b:a 192k)
fi
cd "$BUILD"
# ${arr[@]+"${arr[@]}"} keeps empty arrays safe under `set -u` on macOS's bash 3.2.
enc "$OUT" "${inputs[@]}" ${audio[@]+"${audio[@]}"} -filter_complex "$filt" -map "[vout]" ${amap[@]+"${amap[@]}"} \
    -c:v libx264 -crf "$CRF" -preset medium -pix_fmt yuv420p -r $FPS -t 60 -movflags +faststart

echo "• done"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 "$OUT"
echo "→ $OUT"
