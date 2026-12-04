#!/usr/bin/env bash
# Rebuilds the responsive photographs from the credited original files.
# Usage: scripts/images.sh <directory with originals>
# Expected originals (see docs/EDITORIAL.md for sources and licences):
#   horizon.jpg     PA230329 And the cows came to graze ps.jpg (Vistarphotos, CC BY-SA 4.0)
#   sheep-pair.jpg  Animals at Wishing Well Sanctuary (14025854344).jpg (Y'amal, CC BY 2.0)
#   goats.jpg       Buttercups Sanctuary for Goats 194 (33507368736).jpg (The Case Farm, CC BY 2.0)
#   herd.jpg        Valentino and Friends.jpg (Jennifer Hultz, CC BY 2.0)
#   octopus.jpg     Pulpo común (Octopus vulgaris), Parque natural de la Arrábida, Portugal, 2020-07-21, DD 33.jpg (Diego Delso, CC BY-SA 4.0)
# Documentary originals use the matching photo ID as filename (see docs/EDITORIAL.md).
# The five photographs above were cropped, resized and colour graded.
set -euo pipefail
src="${1:?originals directory}"
out="$(dirname "$0")/../public/images"
mkdir -p "$out"

# Dawn horizon: desaturated, cool silver grade.
hero='eq=saturation=0.25:gamma=0.95,colorbalance=rs=-0.08:gs=0.02:bs=-0.03:rm=-0.06:gm=0.03:bm=-0.02:rh=-0.04:gh=0.02'
# Portraits: gentle shared grade that keeps the animals' natural colour.
soft='eq=saturation=0.72:contrast=0.97:gamma=1.02,colorbalance=rs=-0.03:gs=0.015:bs=-0.01:rm=-0.02:gm=0.01'

encode() { # input filter name width [avif-crf] [webp-quality]
  local input=$1 filter=$2 name=$3 width=$4 crf=${5:-34} quality=${6:-74}
  ffmpeg -hide_banner -loglevel error -y -i "$input" -vf "$filter,scale=$width:-2:flags=lanczos" -frames:v 1 -c:v libwebp -quality "$quality" -compression_level 6 "$out/$name-$width.webp"
  ffmpeg -hide_banner -loglevel error -y -i "$input" -vf "$filter,scale=$width:-2:flags=lanczos,format=yuv420p" -frames:v 1 -c:v libaom-av1 -still-picture 1 -crf "$crf" -b:v 0 -cpu-used 4 "$out/$name-$width.avif"
}

encode_documentary() {
  local name width filter
  if [[ $# == 0 ]]; then
    set -- hen-cage hen-dust dairy-barn calf-contact calf-bond tiger-cage tiger-wild bull-ring hen-injury elephant-ride elephant-herd turtle-net turtle-swim cube-outreach
  fi
  for name in "$@"; do
    filter=null
    # Keep masked participants central and remove bystanders at the edges.
    if [[ $name == cube-outreach ]]; then filter='crop=2450:1850:405:570'; fi
    encode "$src/$name.jpg" "$filter" "$name" 480 30 83
    case "$name" in
      tiger-cage) continue ;;
      hen-cage) width=900 ;;
      *) width=960 ;;
    esac
    encode "$src/$name.jpg" "$filter" "$name" "$width" 30 83
    if [[ $name == elephant-herd ]]; then encode "$src/$name.jpg" null "$name" 1600 32 78; fi
  done
}

# Preserve documentary colour and the recorded event context.
if [[ ${2:-} == --documentary-only ]]; then
  shift 2
  encode_documentary "$@"
  exit
fi

for w in 960 1600 2400; do encode "$src/horizon.jpg" "$hero" horizon "$w"; done
# Portrait crop for phones keeps the rising sun and the three nearest cattle.
for w in 640 960 1280; do encode "$src/horizon.jpg" "crop=iw*0.5625:ih:iw*0.3788:0,$hero" horizon-portrait "$w"; done
for w in 800 1400; do encode "$src/sheep-pair.jpg" "$soft" sheep-pair "$w"; done
# Crop removes the garden chair at the right edge.
for w in 800 1400; do encode "$src/goats.jpg" "crop=iw*0.84:ih:0:0,$soft" goats "$w" 42 60; done
for w in 800 1400; do encode "$src/herd.jpg" "$soft" herd "$w" 38 66; done
for w in 800 1400; do encode "$src/octopus.jpg" "$soft" octopus "$w"; done
encode_documentary
ls -la "$out"
