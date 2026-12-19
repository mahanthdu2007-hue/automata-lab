#!/usr/bin/env bash
# Concatenate src/ into one self-contained HTML file.
set -e
cd "$(dirname "$0")"
OUT=FLAT_Simulation_Lab.html
{
  echo '<!DOCTYPE html>'
  echo '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  echo '<title>Formal Language and Automata Theory · 24CB310</title>'
  echo '<style>'; cat src/styles.css; echo '</style></head>'
  echo '<body>'
  echo '<div id="root"></div>'
  echo '<script>'; echo '"use strict";'
  cat src/core.js src/set1.js src/set2.js src/set3.js src/set4.js src/learn.js src/shell.js
  echo '</script></body></html>'
} > "$OUT"
echo "built $OUT ($(wc -c < "$OUT") bytes)"

