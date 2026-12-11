// The loop's script. All text is original; hosts, tools and names are fictional.
// Steps:
//   ["prompt", text?]              print the shell prompt
//   ["type", "text"]               human typing (uneven speed, occasional typo + backspace)
//   ["enter"]                      newline after a typed command
//   ["wait", ms]                   pause
//   ["out", "line", ms, "nolf"?]   print a whole line (no newline with "nolf"), then wait ms
//   ["slow", "text", msPerChar]    print text at a fixed rate (progress dots)
//   ["pw", n]                      type n hidden password characters
//   ["nodes", a, b]                node shutdown list a..b
//   ["box", [lines]]               framed status box
//   ["clear"]                      clear the screen
//   ["mark", "name"]               a seek point (#t=name)
const HOST = "10.44.12.9";
const SCRIPT = [
  ["clear"],
  ["wait", 1200],
  ["prompt"],
  ["wait", 900],
  ["type", `nmap -sV -O --top-ports 2000 ${HOST}`],
  ["enter"],
  ["wait", 500],
  ["out", "Starting Nmap ( https://nmap.org ) at 02:14 local", 900],
  ["out", `Nmap scan report for ctl3.halverson.grid (${HOST})`, 120],
  ["out", "Host is up (0.0031s latency).", 120],
  ["out", "Not shown: 1999 filtered tcp ports (no-response)", 600],
  ["out", "PORT     STATE  SERVICE  VERSION", 80],
  ["out", "22/tcp   open   ssh      OpenSSH 2.9p2 (protocol 1.5/2.0)", 800],
  ["out", "Device type: general purpose", 60],
  ["out", "Aggressive OS guesses: none above threshold", 500],
  ["out", "Nmap done: 1 IP address (1 host up) scanned in 41.07 seconds", 1400],
  ["mark", "exploit"],
  ["prompt"],
  ["wait", 700],
  ["type", `./crcpwn -t ${HOST} -p 22 --set-root KESTREL7`],
  ["enter"],
  ["wait", 400],
  ["out", "[*] crcpwn 0.3 - legacy sshd deattack overflow", 300],
  ["slow", `[*] handshake with ${HOST}:22 `, 35],
  ["slow", "......", 160],
  ["out", " ok", 300],
  ["out", "[*] server offers protocol 1.5 -- target is in scope", 500],
  ["slow", "[*] spraying packets ", 35],
  ["slow", "................", 95],
  ["out", " hit", 400],
  ["out", "[+] remote uid=0", 300],
  ["out", "[+] root credential replaced", 300],
  ["out", "[+] done. log in as root / KESTREL7", 1600],
  ["mark", "login"],
  ["prompt"],
  ["wait", 600],
  ["type", `ssh root@${HOST}`],
  ["enter"],
  ["wait", 700],
  ["out", "Password: ", 0, "nolf"],
  ["wait", 900],
  ["pw", 8],
  ["enter"],
  ["wait", 1200],
  ["out", "", 0],
  ["out", "  ** HALVERSON RIDGE GENERATING STATION **", 0],
  ["out", "  unit 3 control / distribution master", 0],
  ["out", "  all sessions are recorded", 0],
  ["out", "", 900],
  ["mark", "shell"],
  ["prompt", "ctl3:~# "],
  ["wait", 900],
  ["type", "gridctl -s 7 shutdown nodes 01-24 --no-confirm"],
  ["enter"],
  ["wait", 700],
  ["out", "gridctl: sector 7, 24 nodes selected, interlocks overridden", 500],
  ["nodes", 1, 24],
  ["wait", 700],
  ["mark", "final"],
  ["box", ["SECTOR 7 GRID OFFLINE", "24 / 24 NODES DE-ENERGIZED"]],
  ["wait", 7000],
];
