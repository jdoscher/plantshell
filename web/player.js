// plantshell player: turns SCRIPT into a fixed timeline of screen ops, then plays it on a loop.
// Keys: space / tap = pause, left/right = -/+ 2 s, f = final frame, 1-5 = jump to marks, r = restart.
// URL: #t=12.5 or #t=final (start there), add &pause to start paused.
"use strict";

// deterministic RNG so every loop (and every seek) types identically
function rng(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
const NEAR = { a: "s", s: "d", d: "f", e: "r", r: "t", t: "y", o: "p", i: "o", n: "m", m: "n", l: "k", h: "j", c: "v", p: "o", u: "i" };

function build(script) {
  const R = rng(1999);
  const ops = []; // [timeMs, kind, arg]
  const marks = {};
  let t = 0;
  let prompt = "$ ";
  const put = (s) => ops.push([t, "put", s]);
  for (const step of script) {
    const [k, a, b, c] = step;
    if (k === "clear") ops.push([t, "clear"]);
    else if (k === "wait") t += a;
    else if (k === "mark") marks[a] = t;
    else if (k === "prompt") { if (a) prompt = a; put(prompt); }
    else if (k === "enter") { t += 120 + R() * 140; put("\n"); }
    else if (k === "out") { put(a + (c === "nolf" ? "" : "\n")); t += b || 0; }
    else if (k === "slow") { for (const ch of a) { put(ch); t += b; } }
    else if (k === "pw") { for (let i = 0; i < a; i++) t += 110 + R() * 160; }
    else if (k === "type") {
      let word = 0;
      for (let i = 0; i < a.length; i++) {
        const ch = a[i];
        // uneven human rhythm: quick inside words, hesitations at boundaries
        t += 55 + R() * 95 + (word === 0 ? R() * 120 : 0);
        if (NEAR[ch] && R() < 0.035) {
          put(NEAR[ch]); t += 220 + R() * 260;
          ops.push([t, "bs"]); t += 90 + R() * 80;
        }
        put(ch);
        word = /[\s\-=./]/.test(ch) ? 0 : word + 1;
        if (ch === " " && R() < 0.12) t += 250 + R() * 400;
      }
    } else if (k === "nodes") {
      for (let n = a; n <= b; n++) {
        const id = String(n).padStart(2, "0");
        put(`  node ${id}  breaker open `);
        t += 60 + R() * 90;
        put("..... ");
        t += 90 + R() * 160 + (n === a ? 500 : 0);
        put("OFFLINE\n");
        t += 40;
      }
    } else if (k === "box") {
      ops.push([t, "box", a]);
    }
  }
  return { ops, marks, length: t };
}

const TL = build(SCRIPT);
const screen = document.getElementById("screen");
const boxEl = document.getElementById("box");
const cursor = document.createElement("span");
cursor.className = "cursor";

// replay ops up to time t into a text buffer (cached: only replays forward from the last point)
let applied = 0, buf = "", box = null;
function stateAt(t) {
  while (applied < TL.ops.length && TL.ops[applied][0] <= t) {
    const [, kind, arg] = TL.ops[applied++];
    if (kind === "clear") { buf = ""; box = null; }
    else if (kind === "put") buf += arg;
    else if (kind === "bs") buf = buf.slice(0, -1);
    else if (kind === "box") box = arg;
  }
}

const ROWS = 27;
let shownText = null, shownBox = undefined;
function draw(t) {
  stateAt(t);
  // keep the last ROWS lines, like a scrolling terminal
  const lines = buf.split("\n");
  const text = lines.slice(-ROWS).join("\n");
  if (text !== shownText) {
    screen.textContent = text;
    screen.appendChild(cursor);
    shownText = text;
  }
  if (box !== shownBox) {
    shownBox = box;
    boxEl.hidden = !box;
    if (box) boxEl.innerHTML = box.map((l) => `<div>${l}</div>`).join("");
  }
}

// clock: loop time, with pause and seek
let paused = false, offset = 0, pauseAt = 0;
const now = () => performance.now();
function loopTime() { return ((paused ? pauseAt : now()) - offset) % TL.length; }
function seek(ms) {
  ms = ((ms % TL.length) + TL.length) % TL.length;
  applied = 0; buf = ""; box = null;
  if (paused) pauseAt = offset + ms; else offset = now() - ms;
}
function togglePause() {
  if (paused) { offset += now() - pauseAt; paused = false; document.body.classList.remove("paused"); }
  else { pauseAt = now(); paused = true; document.body.classList.add("paused"); }
}

let lastT = -1;
function frame() {
  const t = loopTime();
  if (t < lastT) { applied = 0; buf = ""; box = null; } // wrapped: start the loop over
  lastT = t;
  draw(t);
  requestAnimationFrame(frame);
}

const markNames = ["exploit", "login", "shell", "final"];
addEventListener("keydown", (e) => {
  if (e.key === " ") togglePause();
  else if (e.key === "ArrowLeft") seek(loopTime() - 2000);
  else if (e.key === "ArrowRight") seek(loopTime() + 2000);
  else if (e.key === "f") seek(TL.marks.final + 1500);
  else if (e.key === "r") seek(0);
  else if (/^[1-4]$/.test(e.key)) seek(TL.marks[markNames[+e.key - 1]]);
  else return;
  e.preventDefault();
});
// short tap = pause; hold 2 s = back to the desktop (screen-mode-exitd on the Pi)
let holdTimer = null, held = false;
addEventListener("pointerdown", () => {
  held = false;
  holdTimer = setTimeout(() => {
    held = true;
    fetch("http://127.0.0.1:8079/exit", { method: "POST", mode: "no-cors" }).catch(() => {});
  }, 2000);
});
addEventListener("pointerup", () => {
  clearTimeout(holdTimer);
  if (!held) togglePause();
});
addEventListener("pointercancel", () => clearTimeout(holdTimer));
addEventListener("contextmenu", (e) => e.preventDefault());

// #t=12.5 | #t=final [&pause]
offset = now();
const h = new URLSearchParams(location.hash.slice(1));
if (h.has("t")) {
  const v = h.get("t");
  seek(v in TL.marks ? TL.marks[v] + (v === "final" ? 1500 : 0) : parseFloat(v) * 1000);
}
if (h.has("pause")) togglePause();
console.log(`plantshell loop ${(TL.length / 1000).toFixed(1)} s`, JSON.stringify(TL.marks));
document.title = `plantshell ${(TL.length / 1000).toFixed(1)}s`;
requestAnimationFrame(frame);
