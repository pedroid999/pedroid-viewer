#!/usr/bin/env bash
# Stops the background server and removes what the installer added.
set -euo pipefail

cd "$(dirname "$0")/.."

scripts/launch-agent.sh uninstall
rm -f "$HOME/Library/Logs/pedroid-viewer.log"

# Only delete folders created by install.sh, never a source checkout.
if [[ -f .installed-by-script ]]; then
    app_dir="$PWD"
    cd "$HOME"
    rm -rf "$app_dir"
    echo "Removed $app_dir"
fi

cat <<'EOF'
To remove the browser app too: open chrome://apps (or edge://apps),
right-click pedroid-viewer → Remove.
EOF
