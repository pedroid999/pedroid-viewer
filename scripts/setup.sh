#!/usr/bin/env bash
# Builds pedroid-viewer from source on macOS, then configures and starts it.
# Safe to re-run; it is also how a source checkout updates.
set -euo pipefail

cd "$(dirname "$0")/.."

step() { printf '\n\033[1m→ %s\033[0m\n' "$1"; }
fail() { printf '\033[31m✗ %s\033[0m\n' "$1" >&2; exit 1; }

step "Checking requirements"
[[ "$(uname)" == "Darwin" ]] || fail "This script sets up macOS. Elsewhere, see README → Development."
command -v cargo >/dev/null || fail "Rust is missing. Install it from https://rustup.rs and run this again."
command -v npm >/dev/null || fail "Node.js is missing. Install Node.js 20+ (https://nodejs.org) and run this again."
node_major="$(node -p 'process.versions.node.split(".")[0]')"
(( node_major >= 20 )) || fail "Node.js 20+ is required (found $(node -v))."

step "Building (the first Rust build takes a few minutes)"
npm install --no-fund --no-audit
npm run build
cargo build --release

exec scripts/configure.sh
