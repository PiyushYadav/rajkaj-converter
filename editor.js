(() => {
  const editor = document.getElementById('editor');
  const status = document.getElementById('status');
  const count = document.getElementById('count');
  let composing = false;
  let conversionTimer = null;
  const CONVERSION_DELAY = 10000;

  const say = message => { status.textContent = message; };
  const textOf = () => editor.innerText.replace(/\r/g, '');
  const updateCount = () => { count.textContent = `${textOf().length.toLocaleString()} characters`; };
  const makeLegacy = value => {
    const span = document.createElement('span');
    span.className = 'devlys';
    span.textContent = unicodeToDevlys(value);
    return span;
  };

  // Convert the Unicode word immediately before the caret. If the user has
  // just typed a delimiter (space/newline/tab), leave that delimiter in place.
  function finalizeBeforeCaret() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.isCollapsed) return false;
    const caret = sel.getRangeAt(0);
    const node = caret.startContainer;
    if (node.nodeType !== Node.TEXT_NODE || !editor.contains(node) ||
        node.parentElement?.closest('.devlys')) return false;

    const before = node.data.slice(0, caret.startOffset);
    let end = caret.startOffset;
    while (end > 0 && /[ \n\t\u00a0]/.test(before[end - 1])) end--;
    const wordPrefix = before.slice(0, end);
    const boundary = Math.max(wordPrefix.lastIndexOf(' '), wordPrefix.lastIndexOf('\n'),
      wordPrefix.lastIndexOf('\t'), wordPrefix.lastIndexOf('\u00a0'));
    const start = boundary + 1;
    const word = before.slice(start, end);
    if (!word.trim()) return false;

    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, end);
    range.deleteContents();
    const legacy = makeLegacy(word);
    range.insertNode(legacy);

    // Put the caret after any delimiter that was already typed.
    const next = document.createRange();
    next.setStartAfter(legacy);
    next.collapse(true);
    const following = legacy.nextSibling;
    if (following && following.nodeType === Node.TEXT_NODE) {
      let pos = 0;
      while (pos < following.data.length && /[ \n\t\u00a0]/.test(following.data[pos])) pos++;
      if (pos) next.setStart(following, pos);
    }
    sel.removeAllRanges();
    sel.addRange(next);
    return true;
  }

  function scheduleWordConversion() {
    clearTimeout(conversionTimer);
    if (composing) return;
    conversionTimer = setTimeout(() => {
      if (finalizeBeforeCaret()) {
        updateCount();
        say('Word converted to DevLys 010.');
      }
    }, CONVERSION_DELAY);
  }


  editor.addEventListener('compositionstart', () => {
    composing = true;
    clearTimeout(conversionTimer);
  });
  editor.addEventListener('compositionend', () => {
    composing = false;
    updateCount();
    scheduleWordConversion();
  });
  // Convert automatically 500 ms after the most recent input. Space and Enter
  // are now ordinary editor input; neither is required to trigger conversion.
  editor.addEventListener('input', () => {
    updateCount();
    if (!composing) scheduleWordConversion();
  });

  // Paste is deliberately converted as a whole; line breaks and spaces are retained.
  editor.addEventListener('paste', event => {
    event.preventDefault();
    const pasted = (event.clipboardData || window.clipboardData).getData('text/plain');
    if (!pasted) return;
    const span = makeLegacy(pasted);
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) { editor.appendChild(span); }
    else {
      const range = sel.getRangeAt(0);
      if (!editor.contains(range.commonAncestorContainer) && range.commonAncestorContainer !== editor) {
        editor.appendChild(span);
      } else {
        range.deleteContents(); range.insertNode(span);
        range.setStartAfter(span); range.collapse(true);
        sel.removeAllRanges(); sel.addRange(range);
      }
    }
    updateCount(); say('Pasted text converted to DevLys 010.');
  });

  function convertPendingNodes() {
    // Convert remaining Unicode text nodes without re-converting existing DevLys spans.
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.data.trim() && !node.parentElement?.closest('.devlys')) nodes.push(node);
    }
    nodes.forEach(node => node.parentNode.replaceChild(makeLegacy(node.data), node));
    updateCount();
  }

  document.getElementById('convertAll').addEventListener('click', () => {
    convertPendingNodes(); say('Remaining Unicode text converted.'); editor.focus();
  });

  document.getElementById('copyText').addEventListener('click', async () => {
    convertPendingNodes();
    const value = textOf();
    try { await navigator.clipboard.writeText(value); say('DevLys text copied.'); }
    catch { say('Clipboard access unavailable. Select the text and copy manually.'); }
  });

  document.getElementById('downloadText').addEventListener('click', () => {
    convertPendingNodes();
    const blob = new Blob([textOf()], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'rajkaj-devlys-document.txt';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    say('TXT file downloaded.');
  });

  document.getElementById('newDoc').addEventListener('click', () => {
    if (!textOf().trim() || confirm('Start a new document? Current text will be cleared.')) {
      editor.replaceChildren(); updateCount(); say('New document ready.'); editor.focus();
    }
  });

  // Export buttons still convert any remaining Unicode text before copying/downloading.
  updateCount();
})();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js'));
