#!/usr/bin/env bash
# Configures a built pedroid-viewer (release bundle or source checkout): writes .env,
# asks for the optional NaN key, starts the background server and opens the app page.
set -euo pipefail

cd "$(dirname "$0")/.."
url="http://127.0.0.1:8000"

step() { printf '\n\033[1m→ %s\033[0m\n' "$1"; }
fail() { printf '\033[31m✗ %s\033[0m\n' "$1" >&2; exit 1; }

binary="./pedroid-viewer"
[[ -x "$binary" ]] || binary="./target/release/pedroid-viewer"
[[ -x "$binary" ]] || fail "pedroid-viewer is not built yet. Run scripts/setup.sh."

env_value() { sed -n "s/^$1=//p" .env | tail -n 1 | sed -e 's/^"//' -e 's/"$//'; }

set_env() {
    if grep -q "^$1=" .env; then
        KEY="$1" VALUE="$2" perl -i -pe 's/^\Q$ENV{KEY}\E=.*/$ENV{KEY}=$ENV{VALUE}/' .env
    else
        printf '%s=%s\n' "$1" "$2" >> .env
    fi
}

step "Preparing settings (.env)"
if [[ ! -f .env ]]; then
    cat > .env <<'EOF'
APP_NAME=pedroid-viewer
APP_ENV=local
APP_KEY=
APP_DEBUG=false
APP_URL=http://127.0.0.1:8000

LOG_CHANNEL=stderr
LOG_LEVEL=info

# The app has no database.
SESSION_DRIVER=cookie

# Prompt structurer (https://cloud.nan.builders). Optional: reading Markdown works without it.
NAN_API_KEY=
NAN_MODEL=deepseek-v4-flash
NAN_TIMEOUT=60
EOF
fi
[[ -n "$(env_value APP_KEY)" ]] || "$binary" key:generate >/dev/null 2>&1 || fail "Could not generate APP_KEY."
[[ "$(env_value SESSION_DRIVER)" == "cookie" ]] || set_env SESSION_DRIVER cookie

# Under `curl | bash` stdin is the script itself, so questions go to the terminal.
if [[ -z "$(env_value NAN_API_KEY)" ]] && (: </dev/tty) 2>/dev/null; then
    echo "Optional: a NaN API key enables the prompt structurer. Press Enter to skip."
    read -r -s -p "NAN_API_KEY: " nan_key </dev/tty && echo
    if [[ -n "$nan_key" ]]; then
        set_env NAN_API_KEY "$nan_key"
        [[ -n "$(env_value NAN_MODEL)" ]] || set_env NAN_MODEL deepseek-v4-flash
    fi
    unset nan_key
fi

step "Starting the server in the background"
scripts/launch-agent.sh install >/dev/null
scripts/launch-agent.sh restart >/dev/null

for _ in $(seq 1 30); do
    curl -fsS -o /dev/null "$url" 2>/dev/null && break
    sleep 0.5
done
curl -fsS -o /dev/null "$url" 2>/dev/null \
    || fail "The server did not answer at $url. Is port 8000 in use? Log: ~/Library/Logs/pedroid-viewer.log"

if [[ -z "${PEDROID_NO_BROWSER:-}" ]]; then
    open -a "Google Chrome" "$url" 2>/dev/null || open -a "Microsoft Edge" "$url" 2>/dev/null || open "$url"
fi

cat <<EOF

✓ pedroid-viewer is running at $url

Last step, in the browser window that just opened: install the app.
  Chrome: install icon at the right of the address bar
  Edge:   … → Apps → Install this site as an app
Then right-click any .md file in Finder → Open With → pedroid-viewer.
EOF
