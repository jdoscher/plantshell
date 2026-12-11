# plantshell

![plantshell: one full loop on a 7" Raspberry Pi touch display](docs/plantshell.gif)

A ~60 s looping "hacker terminal" scene for photos, full screen on a Raspberry Pi display.
Inspired by the power-plant terminal beats of a well-known film; every line of text, host,
tool and name in it is original and fictional. Static page, no server, no network use.

- `web/script.js` the scene as steps (typing, output, pauses, marks).
- `web/player.js` builds a deterministic timeline (seeded RNG, so every loop and every seek
  is identical) and plays it on a loop.

Controls (keyboard or touch): space / tap = pause, left/right = -/+ 2 s, `1`-`4` = jump to
exploit / login / shell / final, `f` = final frame, `r` = restart.
Start somewhere else: `scripts/ctl.sh start "t=final&pause"` (or `t=12.5`); `start -` clears it.

Install on the Pi: `./scripts/install.sh && ./scripts/ctl.sh on` (desktop autostart, Chromium kiosk).
`scripts/ctl.sh on|off|restart|status|shot [file]`.

## Switching screens on the Pi (`pi/`)
`pi/install-launchers.sh` installs `screen-mode solar|shell|desktop|boot|status` (one
full-screen app at a time; the last choice comes back at login), desktop + menu launchers
"Solar Board" and "Plant Shell", and `screen-mode-exitd` (loopback :8079, accepts only the two
kiosk pages) so holding a finger on either screen for 2 s drops back to the desktop. Expects
the solar board ([solarvfd](https://github.com/jdoscher/solarvfd)) at `~/solarvfd`.

## License
MIT, see `LICENSE`.
