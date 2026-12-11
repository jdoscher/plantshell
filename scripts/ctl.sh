#!/usr/bin/env bash
# ctl.sh on|off|restart|status|shot [file]|start [t=final&pause | t=12.5 | -]
set -u
APP="$(cd "$(dirname "$0")/.." && pwd)"
CONF="$HOME/.config/plantshell"
OFF="$CONF/kiosk-off"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}" WAYLAND_DISPLAY="${WAYLAND_DISPLAY:-wayland-0}"
mkdir -p "$CONF"
kill_browser() { pkill -f -- "--user-data-dir=$HOME/.local/share/plantshell/chromium" || true; }
case "${1:-status}" in
  off)     touch "$OFF"; kill_browser; echo "off";;
  on)      rm -f "$OFF"
           pgrep -f "[p]lantshell/scripts/kiosk.sh" >/dev/null || setsid -f "$APP/scripts/kiosk.sh" >/dev/null 2>&1 < /dev/null
           echo "on";;
  restart) kill_browser; echo "relaunching";;
  start)   if [ "${2:--}" = "-" ]; then rm -f "$CONF/start"; else echo "$2" > "$CONF/start"; fi
           kill_browser; echo "start point: ${2:--}";;
  shot)    f="${2:-/tmp/plantshell-$(date +%H%M%S).png}"; grim "$f" && echo "$f";;
  status)  pgrep -fa "[p]lantshell/chromium" | head -1 | cut -c1-60; [ -f "$OFF" ] && echo "kiosk-off set"; true;;
  *) echo "usage: $0 on|off|restart|status|shot [file]|start [spec|-]" >&2; exit 2;;
esac
