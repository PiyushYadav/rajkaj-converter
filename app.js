const $ = id => document.getElementById(id);
const HASH = "9127529f972a9351ebc9d873c150c6644a9baf588f79ec99515b80f9d36be33a";
const AUTH_KEY = "rajyakaryahindi_auth";
const THEME_KEY = "rajyakaryahindi-theme";
const AUTOCONVERT_KEY = "rajyakaryahindi-autoconvert";
const DRAFT_KEY = "rajyakaryahindi-draft";
const MAX_UNDO = 25;

let activeField = null;
let lastFocusedBeforeEditor = null;
let editorSnapshotBeforeOpen = null;
let flashTimer = null;
let autoConvertTimer = null;
let draftSaveTimer = null;
let autoConvertEnabled = false;
let isAutoConverting = false;

const undoStack = [];
const editorUndoStack = [];

// Pure-JS SHA-256 fallback for non-HTTPS contexts (e.g. file:// or local LAN HTTP)
function sha256Fallback(message) {
  const bytes = new TextEncoder().encode(message);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map(x => x.toString(16).padStart(8, "0")).join("");
}

async function hashPassword(pwd) {
  if (window.crypto && window.crypto.subtle) {
    const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pwd));
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  return sha256Fallback(pwd);
}

async function checkPassword() {
  const pwd = $("pwd").value;
  const message = $("msg");
  if (!pwd) {
    message.textContent = "Please enter the password.";
    return;
  }
  try {
    const hash = await hashPassword(pwd);
    if (hash === HASH) {
      try { localStorage.setItem(AUTH_KEY, "yes"); } catch (e) {}
      $("passwordOverlay").style.display = "none";
      message.textContent = "";
      $("legacy_text").focus();
    } else {
      message.textContent = "Incorrect password";
      $("pwd").select();
    }
  } catch (e) {
    message.textContent = "Unable to verify password.";
  }
}

function updateCount() {
  const n = $("legacy_text").value.length + $("unicode_text").value.length;
  $("lblcount1").textContent = "Total Characters: " + n;
}

function saveDraft() {
  clearTimeout(draftSaveTimer);
  try {
    const legacy = $("legacy_text").value;
    const unicode = $("unicode_text").value;
    if (!legacy && !unicode) {
      localStorage.removeItem(DRAFT_KEY);
    } else {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ legacy, unicode }));
    }
  } catch (e) {}
}

function scheduleSaveDraft() {
  clearTimeout(draftSaveTimer);
  draftSaveTimer = setTimeout(saveDraft, 300);
}

function restoreDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data && typeof data === "object") {
      if (typeof data.legacy === "string") $("legacy_text").value = data.legacy;
      if (typeof data.unicode === "string") $("unicode_text").value = data.unicode;
      return Boolean($("legacy_text").value || $("unicode_text").value);
    }
  } catch (e) {}
  return false;
}


function flash(s) {
  $("status").textContent = s;
  $("editorStatus").textContent = s;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => {
    $("status").textContent = "";
    $("editorStatus").textContent = "";
  }, 2000);
}

function editorCount() {
  const text = $("fullEditor").value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  $("editorCount").textContent = `Words: ${words} | Characters: ${text.length}`;
}

function setAppHeight() {
  const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  document.documentElement.style.setProperty("--app-height", `${Math.round(h)}px`);
}

// Undo history helpers
function updateUndoButtons() {
  $("undo").disabled = undoStack.length === 0;
  $("editorUndo").disabled = editorUndoStack.length === 0;
}

function pushUndoSnapshot() {
  const snap = {
    legacy: $("legacy_text").value,
    unicode: $("unicode_text").value
  };
  const top = undoStack[undoStack.length - 1];
  if (top && top.legacy === snap.legacy && top.unicode === snap.unicode) return;
  undoStack.push(snap);
  if (undoStack.length > MAX_UNDO) undoStack.shift();
  updateUndoButtons();
}

function performUndo() {
  if (undoStack.length === 0) return;
  const snap = undoStack.pop();
  $("legacy_text").value = snap.legacy;
  $("unicode_text").value = snap.unicode;
  updateCount();
  saveDraft();
  updateUndoButtons();
  flash("Undone");
}

function pushEditorUndoSnapshot() {
  const snap = {
    field: activeField,
    value: $("fullEditor").value
  };
  const top = editorUndoStack[editorUndoStack.length - 1];
  if (top && top.field === snap.field && top.value === snap.value) return;
  editorUndoStack.push(snap);
  if (editorUndoStack.length > MAX_UNDO) editorUndoStack.shift();
  updateUndoButtons();
}

function performEditorUndo() {
  if (editorUndoStack.length === 0) return;
  const snap = editorUndoStack.pop();
  activeField = snap.field;
  const fullEditor = $("fullEditor");
  fullEditor.value = snap.value;
  const isLegacy = activeField === "legacy_text";
  fullEditor.classList.toggle("legacy-font", isLegacy);
  fullEditor.lang = isLegacy ? "" : "hi";
  $("editorTitle").textContent = isLegacy ? "DevLys 010 Editor" : "Unicode / Mangal Editor";
  $("editorConvert").textContent = isLegacy ? "Convert to Unicode" : "Convert to DevLys";
  editorCount();
  updateUndoButtons();
  flash("Undone");
}

// Auto-convert helpers
function applyAutoConvert(enabled, save = true) {
  autoConvertEnabled = Boolean(enabled);
  const btn = $("autoConvert");
  btn.setAttribute("aria-pressed", String(autoConvertEnabled));
  btn.textContent = autoConvertEnabled ? "Auto: On" : "Auto: Off";
  if (save) {
    try { localStorage.setItem(AUTOCONVERT_KEY, autoConvertEnabled ? "1" : "0"); } catch (e) {}
  }
}

function scheduleAutoConvert(sourceId, immediate = false) {
  if (!autoConvertEnabled || isAutoConverting) return;
  clearTimeout(autoConvertTimer);
  const run = () => {
    isAutoConverting = true;
    try {
      if (sourceId === "legacy_text") {
        convert_to_unicode();
      } else {
        Convert_to_Kritidev_010();
      }
      updateCount();
      saveDraft();
    } finally {
      isAutoConverting = false;
    }
  };
  if (immediate) {
    run();
  } else {
    autoConvertTimer = setTimeout(run, 180);
  }
}

// Share helper (Web Share API with .txt download fallback on desktop)
async function shareText(text) {
  const clean = (text || "").trim();
  if (!clean) {
    flash("Nothing to share");
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: "RajyaKaryaHindi", text: clean });
      flash("Shared");
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  // Fallback: download as UTF-8 .txt file
  const blob = new Blob([clean], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "RajyaKaryaHindi-text.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  flash("Saved as .txt");
}

// Fullscreen editor (Back discards, Done saves)
function openEditor(id) {
  lastFocusedBeforeEditor = document.activeElement;
  editorSnapshotBeforeOpen = {
    legacy: $("legacy_text").value,
    unicode: $("unicode_text").value
  };
  editorUndoStack.length = 0;
  updateUndoButtons();

  activeField = id;
  const fullEditor = $("fullEditor");
  fullEditor.value = $(id).value;
  fullEditor.classList.toggle("legacy-font", id === "legacy_text");
  fullEditor.lang = id === "unicode_text" ? "hi" : "";
  $("editorTitle").textContent = id === "legacy_text" ? "DevLys 010 Editor" : "Unicode / Mangal Editor";
  $("editorConvert").textContent = id === "legacy_text" ? "Convert to Unicode" : "Convert to DevLys";
  $("editorOverlay").classList.add("open");
  $("editorOverlay").setAttribute("aria-hidden", "false");
  document.body.classList.add("editor-open");
  setAppHeight();
  editorCount();
  setTimeout(() => fullEditor.focus(), 50);
}

function hideEditorOverlay() {
  $("editorOverlay").classList.remove("open");
  $("editorOverlay").setAttribute("aria-hidden", "true");
  document.body.classList.remove("editor-open");
  activeField = null;
  editorSnapshotBeforeOpen = null;
  editorUndoStack.length = 0;
  updateUndoButtons();
  if (lastFocusedBeforeEditor && typeof lastFocusedBeforeEditor.focus === "function") {
    lastFocusedBeforeEditor.focus();
  }
  lastFocusedBeforeEditor = null;
}

function saveAndCloseEditor() {
  if (activeField) {
    const prevLegacy = editorSnapshotBeforeOpen ? editorSnapshotBeforeOpen.legacy : $("legacy_text").value;
    const prevUnicode = editorSnapshotBeforeOpen ? editorSnapshotBeforeOpen.unicode : $("unicode_text").value;
    const nextValue = $("fullEditor").value;
    const changed = (activeField === "legacy_text" && nextValue !== prevLegacy) ||
                    (activeField === "unicode_text" && nextValue !== prevUnicode) ||
                    $("legacy_text").value !== prevLegacy ||
                    $("unicode_text").value !== prevUnicode;
    if (changed && editorSnapshotBeforeOpen) {
      undoStack.push(editorSnapshotBeforeOpen);
      if (undoStack.length > MAX_UNDO) undoStack.shift();
    }
    $(activeField).value = nextValue;
    if (autoConvertEnabled) {
      scheduleAutoConvert(activeField, true);
    }
    updateCount();
    saveDraft();
  }
  hideEditorOverlay();
}

function discardAndCloseEditor() {
  if (editorSnapshotBeforeOpen) {
    $("legacy_text").value = editorSnapshotBeforeOpen.legacy;
    $("unicode_text").value = editorSnapshotBeforeOpen.unicode;
    updateCount();
  }
  hideEditorOverlay();
  flash("Edits discarded");
}

function convertFromEditor() {
  pushEditorUndoSnapshot();
  const fullEditor = $("fullEditor");
  $(activeField).value = fullEditor.value;
  if (activeField === "legacy_text") {
    convert_to_unicode();
    activeField = "unicode_text";
    fullEditor.value = $("unicode_text").value;
    fullEditor.classList.remove("legacy-font");
    fullEditor.lang = "hi";
    $("editorTitle").textContent = "Unicode / Mangal Result";
    $("editorConvert").textContent = "Convert to DevLys";
  } else {
    Convert_to_Kritidev_010();
    activeField = "legacy_text";
    fullEditor.value = $("legacy_text").value;
    fullEditor.classList.add("legacy-font");
    fullEditor.lang = "";
    $("editorTitle").textContent = "DevLys 010 Result";
    $("editorConvert").textContent = "Convert to Unicode";
  }
  editorCount();
  flash("Converted");
}

async function copyValue(value) {
  if (!value) {
    flash("Nothing to copy");
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    flash("Copied");
  } catch {
    const temp = document.createElement("textarea");
    temp.value = value;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    temp.style.pointerEvents = "none";
    document.body.appendChild(temp);
    temp.select();
    temp.setSelectionRange(0, temp.value.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(temp);
    flash(ok ? "Copied" : "Copy failed — select and copy manually");
  }
}

async function pasteIntoTextarea(textarea) {
  if (!textarea) return;
  try {
    const text = await navigator.clipboard.readText();
    if (!text) {
      flash("Clipboard is empty");
      return;
    }
    if (textarea.id === "fullEditor") {
      pushEditorUndoSnapshot();
    } else {
      pushUndoSnapshot();
    }
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    textarea.setRangeText(text, start, end, "end");
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    if (textarea.id !== "fullEditor" && autoConvertEnabled) {
      scheduleAutoConvert(textarea.id, true);
    }
    textarea.focus();
    flash("Pasted");
  } catch (error) {
    flash("Allow clipboard access, then try Paste again");
    textarea.focus();
  }
}

function clearTextarea(textarea) {
  if (!textarea || !textarea.value) return;
  if (textarea.id === "fullEditor") {
    pushEditorUndoSnapshot();
  } else {
    pushUndoSnapshot();
  }
  textarea.value = "";
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
  flash("Cleared — tap Undo to restore");
}

function enableTabAsSpaces(textarea) {
  textarea.addEventListener("keydown", function (event) {
    if (event.key !== "Tab") return;
    event.preventDefault();
    this.setRangeText("    ", this.selectionStart, this.selectionEnd, "end");
    this.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function applyTheme(theme, save = true) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const button = $("themeToggle");
  button.setAttribute("aria-pressed", String(dark));
  button.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  $("themeLabel").textContent = dark ? "Light" : "Dark";
  $("themeIcon").textContent = dark ? "☀" : "☾";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = dark ? "#081521" : "#174a7e";
  if (save) {
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (error) {}
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light", false);
  $("themeToggle").addEventListener("click", () =>
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")
  );

  try {
    applyAutoConvert(localStorage.getItem(AUTOCONVERT_KEY) === "1", false);
  } catch (e) {
    applyAutoConvert(false, false);
  }
  $("autoConvert").addEventListener("click", () => {
    applyAutoConvert(!autoConvertEnabled);
    flash(autoConvertEnabled ? "Auto-convert On" : "Auto-convert Off");
  });

  let unlocked = false;
  try { unlocked = localStorage.getItem(AUTH_KEY) === "yes"; } catch (e) {}
  if (unlocked) {
    $("passwordOverlay").style.display = "none";
    $("legacy_text").focus();
  } else {
    $("pwd").focus();
  }

  $("passwordOpen").addEventListener("click", checkPassword);
  $("pwd").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      checkPassword();
    }
  });

  $("legacy_text").addEventListener("input", () => {
    updateCount();
    scheduleSaveDraft();
    scheduleAutoConvert("legacy_text");
  });
  $("unicode_text").addEventListener("input", () => {
    updateCount();
    scheduleSaveDraft();
    scheduleAutoConvert("unicode_text");
  });
  $("fullEditor").addEventListener("input", editorCount);

  $("toUnicode").addEventListener("click", () => {
    pushUndoSnapshot();
    convert_to_unicode();
    updateCount();
    saveDraft();
    flash("Converted to Unicode");
  });
  $("toLegacy").addEventListener("click", () => {
    pushUndoSnapshot();
    Convert_to_Kritidev_010();
    updateCount();
    saveDraft();
    flash("Converted to DevLys 010");
  });
  $("clear").addEventListener("click", () => {
    if ($("legacy_text").value || $("unicode_text").value) {
      pushUndoSnapshot();
      $("legacy_text").value = "";
      $("unicode_text").value = "";
      updateCount();
      saveDraft();
      flash("Cleared — tap Undo to restore");
    }
  });
  $("swap").addEventListener("click", () => {
    if (!$("legacy_text").value && !$("unicode_text").value) return;
    pushUndoSnapshot();
    const a = $("legacy_text").value;
    $("legacy_text").value = $("unicode_text").value;
    $("unicode_text").value = a;
    updateCount();
    saveDraft();
    flash("Swapped");
  });
  $("undo").addEventListener("click", performUndo);
  $("share").addEventListener("click", () => {
    const text = $("unicode_text").value.trim() || $("legacy_text").value.trim();
    shareText(text);
  });

  document.querySelectorAll("[data-clear]").forEach(b =>
    b.addEventListener("click", () => clearTextarea($(b.dataset.clear)))
  );
  document.querySelectorAll("[data-paste]").forEach(b =>
    b.addEventListener("click", () => pasteIntoTextarea($(b.dataset.paste)))
  );
  document.querySelectorAll("[data-copy]").forEach(b =>
    b.addEventListener("click", () => copyValue($(b.dataset.copy).value))
  );
  document.querySelectorAll("[data-expand]").forEach(b =>
    b.addEventListener("click", () => openEditor(b.dataset.expand))
  );

  $("editorBack").addEventListener("click", discardAndCloseEditor);
  $("editorDone").addEventListener("click", saveAndCloseEditor);
  $("editorConvert").addEventListener("click", convertFromEditor);
  $("editorUndo").addEventListener("click", performEditorUndo);
  $("editorShare").addEventListener("click", () => shareText($("fullEditor").value));

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && $("editorOverlay").classList.contains("open")) {
      discardAndCloseEditor();
    }
  });

  document.querySelectorAll("[data-size]").forEach(b =>
    b.addEventListener("click", () => {
      $("fullEditor").style.fontSize = b.dataset.size + "px";
      document.querySelectorAll("[data-size]").forEach(x => x.classList.toggle("active", x === b));
    })
  );

  ["legacy_text", "unicode_text", "fullEditor"].forEach(id => enableTabAsSpaces($(id)));

  if (window.visualViewport) {
    visualViewport.addEventListener("resize", setAppHeight);
    visualViewport.addEventListener("scroll", setAppHeight);
  }
  window.addEventListener("resize", setAppHeight);
  const restored = restoreDraft();
  window.addEventListener("pagehide", saveDraft);
  setAppHeight();
  updateCount();
  updateUndoButtons();
  if (restored && unlocked) flash("Draft restored");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("service-worker.js"));
}
