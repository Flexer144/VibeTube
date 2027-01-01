#!/bin/sh
set -eu
# Synthetic footage only. Run from VibeTube/ with FFmpeg and libvpx.
clip() {
  ffmpeg -loglevel error -y -f lavfi -i "gradients=size=768x432:rate=24:duration=8:seed=$2:type=$1:speed=0.028:n=4:c0=$3:c1=$4:c2=$5:c3=$6" -pix_fmt yuv420p -c:v libvpx-vp9 -crf 30 -b:v 0 -threads 3 -speed 4 "public/demo/$1.webm"
  ffmpeg -loglevel error -y -i "public/demo/$1.webm" -frames:v 1 "public/demo/$1.jpg"
}
clip spiral 42 0x121340 0x7059ed 0xff9aaf 0x111647
clip circular 61 0x08233f 0x10adba 0xbaf8ce 0x08233f
clip square 29 0x3e142f 0xff5533 0xffda73 0x59244d
