#!/bin/bash
# Builds dist/sideline.html (the artifact), dist/preview.html (for local browser tests) and tests/t.js (script only, for node harnesses)
cd "$(dirname "$0")"; mkdir -p dist shots
{ cat src/head.html; echo '<style>'; cat src/style.css; echo '</style>'; cat src/body.html; echo '<script>'; cat src/logodata.js src/main.js; echo '</script>'; } > dist/sideline.html
{ echo '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'; cat dist/sideline.html; echo '</body></html>'; } > dist/preview.html
cat src/logodata.js src/main.js > tests/t.js
node --check tests/t.js && echo "build ok: $(wc -c < dist/sideline.html) bytes"
# dist/index.html is the exact page the claude.ai artifact serves (publish it with the claude-artifacts publish_files tool as index.html)
{ printf '%s\n' '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>'; cat dist/sideline.html; printf '\n</body></html>'; } > dist/index.html
