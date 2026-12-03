#!/usr/bin/env bash
# One-step local setup on macOS: dependencies, .env, release build, background
# server and the browser page to install the app. Safe to re-run; it is also how you update.
set -euo pipefail

cd "$(dirname "$0")/.."
url="http://127.0.0.1:8000"

step() { printf '\n\033[1m→ %s\033[0m\n' "$1"; }
fail() { printf '\033[31m✗ %s\033[0m\n' "$1" >&2; exit 1; }

# Prints the value of KEY in .env, without surrounding quotes.
env_value() { sed -n "s/^$1=//p" .env | tail -n 1 | sed -e 's/^"//' -e 's/"$//'; }

# Sets KEY=VALUE in .env, replacing an existing line or appending one.
set_env() {
    local key="$1" value="$2"
    if grep -q "^$key=" .env; then
        KEY="$key" VALUE="$value" perl -i -pe 's/^\Q$ENV{KEY}\E=.*/$ENV{KEY}=$ENV{VALUE}/' .env
    else
        printf '%s=%s\n' "$key" "$value" >> .env
    fi
}

step "Checking requirements"
[[ "$(uname)" == "Darwin" ]] || fail "This script sets up macOS. On other systems follow README → Run it for development."
command -v cargo >/dev/null || fail "Rust is missing. Install it from https://rustup.rs and run this again."
command -v npm >/dev/null || fail "Node.js is missing. Install Node.js 20+ and run this again."

step "Installing frontend dependencies"
npm install --no-fund --no-audit

step "Preparing .env"
[[ -f .env ]] || cargo run --quiet -- key:generate
[[ "$(env_value SESSION_DRIVER)" == "cookie" ]] || set_env SESSION_DRIVER cookie

if [[ -z "$(env_value NAN_API_KEY)" || -z "$(env_value NAN_MODEL)" ]]; then
    if [[ -t 0 ]]; then
        echo "The prompt structurer needs a NaN key (press Enter to skip; reading Markdown works without it)."
        read -r -s -p "NAN_API_KEY: " nan_key && echo
        if [[ -n "$nan_key" ]]; then
            read -r -p "NAN_MODEL [deepseek-v4-flash]: " nan_model
            set_env NAN_API_KEY "$nan_key"
            set_env NAN_MODEL "${nan_model:-deepseek-v4-flash}"
        fi
        unset nan_key
    else
        echo "NAN_API_KEY / NAN_MODEL are not set: add them to .env to use the prompt structurer."
    fi
fi

step "Building (the first Rust build takes a few minutes)"
npm run build
cargo build --release

step "Starting the server in the background"
scripts/launch-agent.sh install
scripts/launch-agent.sh restart >/dev/null

for _ in $(seq 1 20); do
    curl -fsS -o /dev/null "$url" 2>/dev/null && break
    sleep 0.5
done
curl -fsS -o /dev/null "$url" || fail "The server did not answer at $url. Check: tail ~/Library/Logs/pedroid-viewer.log"

step "Ready at $url"
if [[ -t 1 ]]; then
    open -a "Google Chrome" "$url" 2>/dev/null || open -a "Microsoft Edge" "$url" 2>/dev/null || open "$url"
fi
cat <<'EOF'
Last step, in the browser (it cannot be automated): install the app
  Chrome: install icon in the address bar, or ⋮ → Cast, save and share → Install page as app
  Edge:   … → Apps → Install this site as an app
Then right-click any .md in Finder → Open With → pedroid-viewer.
EOF
