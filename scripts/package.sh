#!/usr/bin/env bash
# Builds the release bundle that install.sh downloads: dist/pedroid-viewer-macos-<arch>.tar.gz
set -euo pipefail

cd "$(dirname "$0")/.."

arch="$(uname -m)"
stage="dist/pedroid-viewer"

npm ci --no-fund --no-audit
npm run build
cargo build --release

rm -rf dist
mkdir -p "$stage/resources" "$stage/scripts" "$stage/storage/app" "$stage/storage/logs"
cp target/release/pedroid-viewer LICENSE.md "$stage/"
cp -R public "$stage/"
rm -f "$stage/public/hot"
cp -R resources/views "$stage/resources/"
cp scripts/configure.sh scripts/launch-agent.sh scripts/uninstall.sh "$stage/scripts/"

tar -C dist -czf "dist/pedroid-viewer-macos-$arch.tar.gz" pedroid-viewer
echo "dist/pedroid-viewer-macos-$arch.tar.gz"
