# doomgeneric — Emscripten/WASM web port

A fork of [ozkl/doomgeneric](https://github.com/ozkl/doomgeneric) that adds a JavaScript API for embedding and controlling DOOM in the browser via WebAssembly.

Build once with your own WAD, then serve and play. Browsers block WASM from `file://`, so a local server is required.

## Screenshots

![Start screen](screenshots/start-screen.png)
![Gameplay](screenshots/gameplay-1.png)
![Gameplay 2](screenshots/gameplay2.png)

## Running

```bash
# Python
python3 -m http.server 8080

# Node
npx serve .
```

Then open http://localhost:8080.

## WAD file

Place your DOOM WAD in the project root as `DOOM.WAD` before building:

- **Shareware (free):** Download `doom1.wad` and rename it to `DOOM.WAD`
- **Full game:** Copy your `DOOM.WAD` from a purchased copy (Steam / GOG)

> `DOOM.WAD` and the compiled build artifacts (`doom.js`, `doom.wasm`, `doom.data`) are not included. The game data is proprietary and owned by id Software / Bethesda Softworks — do not commit it.

## Controls

| Key | Action |
|-----|--------|
| WASD / Arrow keys | Move / Turn |
| Ctrl | Fire |
| Space | Use / Open |
| Shift | Run |
| Esc | Menu |

## What changed from upstream

**`doomgeneric/doomgeneric_emscripten.c`** — texture format fixed to `SDL_PIXELFORMAT_ARGB8888` + `SDL_TEXTUREACCESS_STREAMING` (matches DOOM's framebuffer layout), and a null guard added in `st_stuff.c` to prevent crashes when WAD lumps are missing.

**Added files:**
- `index.html` — browser front-end
- `doom-api.js` — JavaScript API wrapping the WASM module
- `doomgeneric/Makefile.doom` — Emscripten build configuration

## DoomAPI

`doom-api.js` starts DOOM and handles iframe embedding.

```js
// Same-page usage
DoomAPI.start({ canvas, status });

// Cross-origin iframe via postMessage (SDL keycodes)
iframe.contentWindow.postMessage({ type: 'doom_key_down', key: 13 }, '*');
iframe.contentWindow.postMessage({ type: 'doom_key_up',   key: 13 }, '*');
```

| | Description |
|---|---|
| `DoomAPI.start({ canvas, status })` | Load and start DOOM |
| `DoomAPI.Keys` | SDL keycode constants for postMessage consumers |

Keyboard input for same-page use is handled natively by Emscripten's SDL2 bridge — just click the canvas and play. postMessage dispatches synthetic `KeyboardEvent`s that the same bridge picks up, so no C exports are required.

## Building

```bash
# 1. Install Emscripten: https://emscripten.org/docs/getting_started/downloads.html
# 2. Place DOOM.WAD in the project root
cd doomgeneric
make -f Makefile.doom
```

This produces `doom.js`, `doom.wasm`, and `doom.data` in `doomgeneric/`. Then serve the project root.

---

## Credits

- **doomgeneric** by [ozkl](https://github.com/ozkl/doomgeneric)
- **DOOM** source code originally released by John Carmack / id Software (1997)

## License

GNU General Public License v2.0 — see [LICENSE](LICENSE).

The original doomgeneric project and the DOOM source code are licensed under GPL v2. This fork inherits that license. The LICENSE file is unchanged from upstream.
