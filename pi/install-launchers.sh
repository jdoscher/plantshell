#!/usr/bin/env bash
# Install the screen switcher, its long-press listener, launchers and the single boot autostart.
# Run on the Pi as the desktop user: ~/plantshell/pi/install-launchers.sh
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)"
BIN="$HOME/.local/bin"; APPS="$HOME/.local/share/applications"; ICONS="$HOME/.local/share/icons"
mkdir -p "$BIN" "$APPS" "$ICONS" "$HOME/Desktop" "$HOME/.config/autostart" "$HOME/.config/systemd/user" "$HOME/.config/libfm"

install -m 755 "$SRC/screen-mode" "$BIN/screen-mode"
install -m 755 "$SRC/screen-mode-exitd" "$BIN/screen-mode-exitd"
install -m 644 "$SRC/icons/solar-board.svg" "$ICONS/solar-board.svg"
install -m 644 "$SRC/icons/plant-shell.svg" "$ICONS/plant-shell.svg"

launcher() {  # file name comment mode icon
  cat > "$APPS/$1.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=$2
Comment=$3
Exec=$BIN/screen-mode $4
Icon=$ICONS/$5.svg
Terminal=false
Categories=Utility;
EOF
  install -m 755 "$APPS/$1.desktop" "$HOME/Desktop/$1.desktop"
}
launcher solar-board "Solar Board" "Panel dashboard (full screen)" solar solar-board
launcher plant-shell "Plant Shell" "Power plant terminal loop (full screen)" shell plant-shell
# older name for the same launcher
rm -f "$APPS/matrix-screen.desktop" "$HOME/Desktop/matrix-screen.desktop" "$ICONS/matrix-screen.svg"

# run launchers without the "execute this file?" prompt
conf="$HOME/.config/libfm/libfm.conf"
if [ -f "$conf" ] && grep -q '^quick_exec=' "$conf"; then
  sed -i 's/^quick_exec=.*/quick_exec=1/' "$conf"
elif [ -f "$conf" ] && grep -q '^\[config\]' "$conf"; then
  sed -i '/^\[config\]/a quick_exec=1' "$conf"
else
  printf '[config]\nquick_exec=1\n' >> "$conf"
fi

cat > "$HOME/.config/systemd/user/screen-mode-exitd.service" <<EOF
[Unit]
Description=long-press exit listener for the kiosk screens

[Service]
ExecStart=/usr/bin/python3 $BIN/screen-mode-exitd
Restart=always

[Install]
WantedBy=default.target
EOF
systemctl --user daemon-reload
systemctl --user enable --now screen-mode-exitd.service

# one autostart entry that brings back whichever app was last chosen
rm -f "$HOME/.config/autostart/plantshell.desktop" "$HOME/.config/autostart/solarvfd.desktop"
cat > "$HOME/.config/autostart/screen-mode.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=screen-mode
Exec=$BIN/screen-mode boot
X-GNOME-Autostart-enabled=true
EOF
# the solar server is started by screen-mode now, not at login
systemctl --user disable solarvfd.service 2>/dev/null || true
echo "launchers installed"
