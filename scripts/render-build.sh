#!/usr/bin/env bash
# Build do site estático para o Render (ou qualquer host estático).
# Copia só o que o navegador usa para dist/. Uso: bash scripts/render-build.sh [subpasta]
#   ex.: bash scripts/render-build.sh la-vera-sibilla-italiana  → dist/la-vera-sibilla-italiana/
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/build-data.mjs
target="dist${1:+/$1}"
rm -rf dist
mkdir -p "$target"
cp -R index.html manifest.json sw.js js css fonts icons images "$target"/
echo "Site pronto em $target ($(du -sh "$target" | cut -f1))."
