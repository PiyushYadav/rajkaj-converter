# RajKaj Live DevLys Editor

A separate offline-capable editor that accepts Unicode Hindi input and converts each word to DevLys 010 when Space is pressed (Enter also finalizes a word). It reuses the conversion mapping from the RajKaj Converter project.

## Install in the existing GitHub repository

1. Copy this entire `rajkaj-live-editor` folder into the **root** of `PiyushYadav/rajkaj-converter`.
2. Copy the existing `DevLys010.woff2` and `DevLys010.woff` font files from the repository root into this `rajkaj-live-editor` folder. The editor caches the local copies for offline use.
3. Commit and push the folder.
4. Open `https://piyushyadav.github.io/rajkaj-converter/rajkaj-live-editor/`.
5. In Safari on iPhone, use Share → Add to Home Screen. In Chrome, use the install option. Open once online so the app shell and font can be cached.

## Files

- `index.html` — editor page
- `editor.css` — UI and DevLys font-face declaration
- `editor.js` — word-finalization, paste, copy, and TXT export
- `converter-engine.js` — Unicode-to-DevLys conversion engine
- `manifest.webmanifest` and `service-worker.js` — install/offline support

## Important behaviour

- A word remains Unicode while being typed, then is replaced by DevLys-encoded text on Space or Enter.
- Pasted text is converted immediately.
- Copy and TXT export convert any remaining unfinalized Unicode text first.
- The output is legacy DevLys text, not Unicode Hindi. Open/use it with DevLys 010 selected in the target application.
- The editor needs a Unicode Hindi keyboard for typing. It does not provide a Hindi transliteration keyboard itself.

## Validation note

The converter was adapted from the project's current `Convert_to_Kritidev_010()` mapping and positional corrections. Please compare representative official-document words against the existing converter before relying on the editor for bulk/critical documents. A converted word is stored as DevLys text; to re-edit it with Unicode typing, delete and retype that word (a reverse-conversion editing mode is not included in this first version). Browser-native undo history for DOM-based word replacement can vary; save/export important work regularly.
