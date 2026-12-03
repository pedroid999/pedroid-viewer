#!/usr/bin/env bash
# Keeps the release server running in the background on macOS, so the installed
# app always finds http://127.0.0.1:8000. Usage: scripts/launch-agent.sh install|restart|status|uninstall
set -euo pipefail

label="com.pedroid.viewer"
app_dir="$(cd "$(dirname "$0")/.." && pwd)"
binary="$app_dir/pedroid-viewer"
[[ -x "$binary" ]] || binary="$app_dir/target/release/pedroid-viewer"
plist="$HOME/Library/LaunchAgents/$label.plist"
log="$HOME/Library/Logs/pedroid-viewer.log"
domain="gui/$(id -u)"

# bootout returns before the job is gone; bootstrapping too early fails with error 5.
stop_agent() {
    launchctl bootout "$domain/$label" 2>/dev/null || true
    for _ in $(seq 1 20); do
        launchctl print "$domain/$label" >/dev/null 2>&1 || return 0
        sleep 0.25
    done
}

install() {
    [[ -x "$binary" ]] || { echo "Missing $binary. Run: npm run build && cargo build --release" >&2; exit 1; }
    [[ -d "$app_dir/public/build" ]] || { echo "Missing public/build. Run: npm run build" >&2; exit 1; }
    [[ -f "$app_dir/.env" ]] || { echo "Missing .env. Run scripts/configure.sh." >&2; exit 1; }

    mkdir -p "$(dirname "$plist")" "$(dirname "$log")"
    cat > "$plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$label</string>
  <key>ProgramArguments</key>
  <array><string>$binary</string></array>
  <key>WorkingDirectory</key><string>$app_dir</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$log</string>
  <key>StandardErrorPath</key><string>$log</string>
</dict>
</plist>
EOF
    plutil -lint "$plist" >/dev/null
    stop_agent
    launchctl bootstrap "$domain" "$plist"
    echo "Installed. The server starts at login; logs: $log"
}

uninstall() {
    stop_agent
    rm -f "$plist"
    echo "Uninstalled."
}

case "${1:-}" in
    install) install ;;
    restart) launchctl kickstart -k "$domain/$label" && echo "Restarted." ;;
    status) launchctl print "$domain/$label" | grep -E '^\s*(state|pid|last exit code) =' ;;
    uninstall) uninstall ;;
    *) echo "Usage: $0 install|restart|status|uninstall" >&2; exit 2 ;;
esac
