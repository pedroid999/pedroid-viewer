#!/usr/bin/env bash
# Regenerates resources/css/github-markdown.css from the github-markdown-css package:
# the light theme as-is, then the dark theme scoped to .dark so the in-app theme switch
# (not the system setting) decides which one applies. Run after upgrading the package.
set -euo pipefail

cd "$(dirname "$0")/.."

source="node_modules/github-markdown-css"
version="$(node -p "require('./$source/package.json').version")"

{
    printf '/* GitHub Markdown styles: github-markdown-css v%s (MIT, sindresorhus).\n' "$version"
    printf '   Generated with scripts/github-markdown-css.sh: the light file as-is, then the dark file scoped to .dark so the app theme switch controls it. */\n\n'
    cat "$source/github-markdown-light.css"
    printf '\n'
    sed -E 's/\.markdown-body/.dark .markdown-body/g' "$source/github-markdown-dark.css"
} > resources/css/github-markdown.css

echo "resources/css/github-markdown.css (v$version)"
