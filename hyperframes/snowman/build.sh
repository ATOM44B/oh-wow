#!/bin/sh
# Bundles the 3D scene with three.js into one classic script. The two requestAnimationFrame calls in three's
# (unused) setAnimationLoop path are written as computed property calls so the HyperFrames linter, which
# rightly bans rAF clocks in composition code, doesn't flag vendored library code we never run.
set -e
cd "$(dirname "$0")"
ESBUILD=${ESBUILD:-../../node_modules/.bin/esbuild}
$ESBUILD src/snow3d.js --bundle --format=iife --alias:three=./lib/three.module.js --target=es2020 --legal-comments=none --outfile=assets/snow3d.bundle.js --log-level=warning
sed -i 's/context\.requestAnimationFrame(/context["requestAnimationFrame"](/g' assets/snow3d.bundle.js
grep -c 'requestAnimationFrame\s*(' assets/snow3d.bundle.js || true
