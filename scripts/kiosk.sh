#!/usr/bin/env bash
# Full-screen Chromium on the plantshell loop (local file, no server). Started by the desktop autostart.
# Relaunches if Chromium exits; `scripts/ctl.sh off` stops that.
APP="$(cd "$(dirname "$0")/.." && pwd)"
PROFILE="$HOME/.local/share/plantshell/chromium"
OFF="$HOME/.config/plantshell/kiosk-off"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}" WAYLAND_DISPLAY="${WAYLAND_DISPLAY:-wayland-0}"
mkdir -p "$PROFILE" "$(dirname "$OFF")"
while [ ! -f "$OFF" ]; do
  START="$(cat "$HOME/.config/plantshell/start" 2>/dev/null)"   # optional, e.g. "t=final&pause"
  sed -i 's/"exited_cleanly":false/"exited_cleanly":true/; s/"exit_type":"[^"]*"/"exit_type":"Normal"/' \
    "$PROFILE/Default/Preferences" 2>/dev/null || true
  chromium --kiosk --ozone-platform=wayland --password-store=basic --user-data-dir="$PROFILE" \
    --noerrdialogs --disable-infobars --disable-session-crashed-bubble --no-first-run \
    --disable-features=Translate --check-for-update-interval=31536000 \
    --disable-background-timer-throttling --disable-renderer-backgrounding \
    --disable-backgrounding-occluded-windows --allow-file-access-from-files \
    "file://$APP/web/index.html${START:+#$START}"
  sleep 3
done
