=====================================
= doomgeneric — WASM/Web port       =
=====================================

A fork of ozkl/doomgeneric that runs DOOM in the browser via WebAssembly.
Open index.html and DOOM runs. Serve the files with any static web server
(browsers require a web server for WASM — you can't just open the file).

RUNNING
-------
  python3 -m http.server 8080
  # or
  npx serve .

Then open http://localhost:8080.

WAD FILE
--------
Place your DOOM WAD as DOOM.WAD in the project root BEFORE building.
  - Shareware (free): download doom1.wad and rename it to DOOM.WAD
  - Full game: copy DOOM.WAD from a purchased copy (Steam / GOG)

DOOM.WAD and the build artifacts (doom.js, doom.wasm, doom.data) are NOT
included and must not be committed. The game data is proprietary.

CONTROLS
--------
  WASD / Arrow keys   Move / Turn
  Ctrl                Fire
  Space               Use / Open
  Shift               Run
  Esc                 Menu

SCREENSHOTS
-----------
  screenshots/start-screen.png  — main menu
  screenshots/gameplay-1.png    — in-game
  screenshots/gameplay2.png     — in-game

WHAT CHANGED FROM UPSTREAM
---------------------------
doomgeneric_emscripten.c:
  - Texture format fixed to ARGB8888 + STREAMING (matches DOOM's framebuffer)

st_stuff.c:
  - Null guard before V_DrawPatch to prevent crash when WAD lumps are missing

doom-api.js / index.html:
  - Keyboard handled natively by Emscripten's SDL2 bridge (click canvas, play)
  - postMessage API for cross-origin iframe control via synthetic KeyboardEvents

New files:
  index.html                  — browser front-end
  doom-api.js                 — JS API wrapping the WASM module
  doomgeneric/Makefile.doom   — Emscripten build configuration

BUILDING FROM SOURCE
--------------------
  # Install Emscripten: https://emscripten.org/docs/getting_started/downloads.html
  cd doomgeneric
  make -f Makefile.doom

CREDITS
-------
  doomgeneric by ozkl (https://github.com/ozkl/doomgeneric)
  DOOM source code by John Carmack / id Software (1997)

LICENSE
-------
GNU General Public License v2.0 — see LICENSE.
