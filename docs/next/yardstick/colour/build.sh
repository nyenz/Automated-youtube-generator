#!/bin/sh
# Builds the colour film from nothing. Work in a COPY outside the repo:
#   cp -r docs/next/yardstick/colour /tmp/film && cd /tmp/film && PLAYER=<repo>/styles/living-ink/player.html sh build.sh
# Then: node look.js sheet.jpg 2.6,5.3,33.6 640 3     (a sheet of seconds, needs ImageMagick)
#       node render.js 0 240 frames                    (pictures 0 to 240 at 24 a second, 1280x720, about 1 a second here)
#       python3 sound.py pack                          (needs pack/voice.wav, words.json, dist.json from bunker-pack.zip)
set -e
[ -d node_modules/three ] || npm i --silent three@0.180.0 esbuild
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
[ -f people.json ] || node cast.js
npx esbuild main.js --bundle --minify --format=iife --outfile=b.js --log-level=error
printf '<!DOCTYPE html><meta charset=utf-8><body style="margin:0;background:#111"><canvas></canvas><script src="b.js"></script>' > b.html
echo built
