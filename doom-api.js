/**
 * DoomAPI — embed DOOM in any page.
 *
 * Usage (same page):
 *   DoomAPI.start({ canvas });
 *
 * Usage (cross-origin iframe via postMessage):
 *   iframe.contentWindow.postMessage({ type: 'doom_key_down', key: 13 }, '*');
 *   iframe.contentWindow.postMessage({ type: 'doom_key_up',   key: 13 }, '*');
 *
 * Keyboard input is handled natively by Emscripten's SDL2 bridge.
 * postMessage dispatches synthetic KeyboardEvents that the bridge picks up.
 * Common SDL keycodes are listed in DoomAPI.Keys.
 */

const DoomAPI = (() => {
  let _started = false;
  let _messageHandler = null;

  // SDL2 keycodes (for postMessage consumers)
  const Keys = {
    UP:     1073741906,
    DOWN:   1073741905,
    LEFT:   1073741904,
    RIGHT:  1073741903,
    CTRL:   1073742048,  // fire
    SPACE:  32,          // use / open
    SHIFT:  1073742049,  // run
    ALT:    1073742050,
    ENTER:  13,
    ESCAPE: 27,
    W: 119, A: 97, S: 115, D: 100,
    ONE: 49, TWO: 50, THREE: 51, FOUR: 52, FIVE: 53,
    SIX: 54, SEVEN: 55, EIGHT: 56, NINE: 57, ZERO: 48,
    F1:  1073741882, F2:  1073741883, F3:  1073741884, F4:  1073741885,
    F5:  1073741886, F6:  1073741887, F7:  1073741888, F8:  1073741889,
    F9:  1073741890, F10: 1073741891, F11: 1073741892, F12: 1073741893,
    MINUS: 45, EQUALS: 61,
    TAB: 9, BACKSPACE: 8,
    COMMA: 44, PERIOD: 46,
    PAUSE: 1073741896,
  };

  // SDL keycode → KeyboardEvent.code (for postMessage → synthetic DOM event)
  const sdlToCode = {
    1073741906: 'ArrowUp',   1073741905: 'ArrowDown',
    1073741904: 'ArrowLeft', 1073741903: 'ArrowRight',
    1073742048: 'ControlLeft', 32: 'Space',
    1073742049: 'ShiftLeft',   1073742050: 'AltLeft',
    13: 'Enter', 27: 'Escape', 9: 'Tab', 8: 'Backspace',
    44: 'Comma', 46: 'Period', 45: 'Minus', 61: 'Equal',
    1073741882: 'F1',  1073741883: 'F2',  1073741884: 'F3',  1073741885: 'F4',
    1073741886: 'F5',  1073741887: 'F6',  1073741888: 'F7',  1073741889: 'F8',
    1073741890: 'F9',  1073741891: 'F10', 1073741892: 'F11', 1073741893: 'F12',
    1073741896: 'Pause',
  };
  for (let i = 97; i <= 122; i++) sdlToCode[i] = 'Key' + String.fromCharCode(i - 32);
  for (let i = 48; i <= 57;  i++) sdlToCode[i] = 'Digit' + String.fromCharCode(i);

  function _codeToKey(code) {
    if (code.startsWith('Key'))     return code.slice(3).toLowerCase();
    if (code.startsWith('Digit'))   return code.slice(5);
    if (code.startsWith('Control')) return 'Control';
    if (code.startsWith('Shift'))   return 'Shift';
    if (code.startsWith('Alt'))     return 'Alt';
    const map = { Space: ' ', Minus: '-', Equal: '=', Comma: ',', Period: '.' };
    return map[code] ?? code;
  }

  // Keys where we suppress browser defaults (scroll, refresh, help, etc.)
  const suppressKeys = new Set([
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'Space', 'Tab', 'F1', 'F3', 'F5', 'F10', 'F11',
  ]);

  async function start({ canvas, status }) {
    if (_started) throw new Error('DoomAPI.start() already called — reload to restart.');
    _started = true;
    if (status) status.textContent = 'Initialising WASM...';

    try {
      await createDoomModule({
        canvas,
        locateFile: path => `doomgeneric/${path}`,
        arguments: ['-iwad', 'DOOM.WAD', '-nomusic'],
        // Quit Game (and fatal errors) end in exit(); tell an embedding page so it can close its window
        instantiateWasm(imports, done) {
          const original = imports.env.exit;
          imports.env.exit = status => {
            if (window.parent !== window) window.parent.postMessage({ type: 'doom_exit', status }, '*');
            return original(status);
          };
          WebAssembly.instantiateStreaming(fetch('doomgeneric/doom.wasm'), imports)
            .then(({ instance, module }) => done(instance, module));
          return {};
        },
        print:    text => console.log('[doom]', text),
        printErr: text => console.error('[doom]', text),
      });
    } catch (err) {
      if (status) status.textContent = 'Failed to load DOOM.';
      throw err;
    }

    if (status) status.textContent = 'DOOM';

    // Focus canvas so Emscripten's SDL bridge receives keyboard events
    canvas.setAttribute('tabindex', '0');
    canvas.focus();
    canvas.addEventListener('click', () => canvas.focus());

    // Suppress browser default actions for keys DOOM uses
    canvas.addEventListener('keydown', e => {
      if (suppressKeys.has(e.code)) e.preventDefault();
    }, { passive: false });

    _listenPostMessage();
  }

  // Cross-origin iframe control: receive SDL keycodes via postMessage,
  // dispatch as synthetic KeyboardEvents for Emscripten's SDL bridge.
  function _listenPostMessage() {
    _messageHandler = e => {
      const { type, key } = e.data || {};
      const code = sdlToCode[key];
      if (!code) return;
      const evtType = type === 'doom_key_down' ? 'keydown'
                    : type === 'doom_key_up'   ? 'keyup'
                    : null;
      if (evtType)
        window.dispatchEvent(new KeyboardEvent(evtType, { code, key: _codeToKey(code), bubbles: true }));
    };
    window.addEventListener('message', _messageHandler);
  }

  return { start, Keys };
})();
