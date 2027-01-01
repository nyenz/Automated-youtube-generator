# needs once, in this folder's copy outside the repo: npm i three@0.180.0 esbuild playwright
npx esbuild main.js --bundle --minify --format=iife --outfile=b.js --log-level=error && printf '<!DOCTYPE html><meta charset=utf-8><body style="margin:0;background:#111"><canvas></canvas><script src="b.js"></script>' > b.html
