#!/usr/bin/env bash
# Regenerates resources/css/github-markdown.css from github-markdown-css (document styles)
# and highlight.js (GitHub code colors): each light theme as-is, then its dark theme scoped
# to .dark so the in-app theme switch (not the system setting) decides which one applies.
# Run after upgrading either package.
set -euo pipefail

cd "$(dirname "$0")/.."

source="node_modules/github-markdown-css"
version="$(node -p "require('./$source/package.json').version")"
styles="node_modules/highlight.js/styles"
hljs_version="$(node -p "require('./node_modules/highlight.js/package.json').version")"

{
    printf '/* GitHub styles: github-markdown-css v%s (MIT, sindresorhus) and highlight.js v%s GitHub themes (BSD-3-Clause).\n' "$version" "$hljs_version"
    printf '   Generated with scripts/github-markdown-css.sh: each light file as-is, then its dark file scoped to .dark so the app theme switch controls it. */\n\n'
    cat "$source/github-markdown-light.css"
    printf '\n'
    sed -E 's/\.markdown-body/.dark .markdown-body/g' "$source/github-markdown-dark.css"
    printf '\n'
    cat "$styles/github.css"
    printf '\n'
    # Every selector starts its own line in these files.
    sed -E 's/^(pre code\.hljs|code\.hljs|\.hljs)/.dark \1/' "$styles/github-dark.css"
} > resources/css/github-markdown.css

echo "resources/css/github-markdown.css (github-markdown-css v$version, highlight.js v$hljs_version)"
