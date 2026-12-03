#!/usr/bin/env bash
# Installs or updates pedroid-viewer on macOS:
#   curl -fsSL https://raw.githubusercontent.com/pedroid999/pedroid-viewer/main/install.sh | bash
# Apple Silicon downloads the latest release; other Macs build from source.
set -euo pipefail

repo="pedroid999/pedroid-viewer"
dir="${PEDROID_VIEWER_DIR:-$HOME/.pedroid-viewer}"
arch="$(uname -m)"
asset="https://github.com/$repo/releases/latest/download/pedroid-viewer-macos-$arch.tar.gz"

fail() { printf '\033[31m✗ %s\033[0m\n' "$1" >&2; exit 1; }

[[ "$(uname)" == "Darwin" ]] || fail "pedroid-viewer installs on macOS. Elsewhere, see the README → Development."

printf '\033[1m→ Installing pedroid-viewer into %s\033[0m\n' "$dir"
mkdir -p "$dir"

archive="$(mktemp)"
trap 'rm -f "$archive"' EXIT

if curl -fsSL "$asset" -o "$archive" 2>/dev/null; then
    tar -xzf "$archive" -C "$dir" --strip-components 1
    touch "$dir/.installed-by-script"
    exec "$dir/scripts/configure.sh"
fi

echo "No ready-made build for this Mac ($arch): building from source."
command -v git >/dev/null || fail "Git is missing. Run: xcode-select --install"
if [[ -d "$dir/.git" ]]; then
    git -C "$dir" pull --ff-only
else
    [[ -z "$(ls -A "$dir")" ]] || fail "$dir is not empty. Remove it or set PEDROID_VIEWER_DIR."
    git clone "https://github.com/$repo.git" "$dir"
fi
touch "$dir/.installed-by-script"
exec "$dir/scripts/setup.sh"
