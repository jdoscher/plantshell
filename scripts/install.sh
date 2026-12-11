#!/usr/bin/env bash
# Install plantshell for the current desktop user (Raspberry Pi OS, labwc). Re-runnable.
set -euo pipefail
APP="$(cd "$(dirname "$0")/.." && pwd)"
command -v chromium >/dev/null || { echo "chromium missing: sudo apt-get install -y chromium" >&2; exit 1; }
mkdir -p "$HOME/.config/autostart" "$HOME/.config/plantshell"
cat > "$HOME/.config/autostart/plantshell.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=plantshell
Exec=$APP/scripts/kiosk.sh
X-GNOME-Autostart-enabled=true
EOF
chmod +x "$APP/scripts/"*.sh
echo "installed; starts at login. Now: $APP/scripts/ctl.sh on"
