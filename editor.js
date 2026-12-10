(() => {
  const editor = document.getElementById('editor');
  const status = document.getElementById('status');
  const count = document.getElementById('count');
  let composing = false;

  const say = message => { status.textContent = message; };
  const textOf = () => editor.innerText.replace(/\r/g, '');
  const updateCount = () => { count.textContent = `${textOf().length.toLocaleString()} characters`; };
  const makeLegacy = value => {
    const span = document.createElement('span');
    span.className = 'devlys';
    span.textContent = unicodeToDevlys(value);
    return span;
  };

  // Convert the Unicode token immediately before the caret, within its current text node.
  function finalizeBeforeCaret() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.isCollapsed) return false;
    const caret = sel.getRangeAt(0);
    const node = caret.startContainer;
    if (node.nodeType !== Node.TEXT_NODE || !editor.contains(node)) return false;
    const offset = caret.startOffset;
    const before = node.data.slice(0, offset);
    const boundary = Math.max(before.lastIndexOf(' '), before.lastIndexOf('\n'), before.lastIndexOf('\t'), before.lastIndexOf('\u00a0'));
    const start = boundary + 1;
    const word = before.slice(start);
    if (!word.trim()) return false;

    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, offset);
    range.deleteContents();
    const legacy = makeLegacy(word);
    range.insertNode(legacy);
    const after = document.createTextNode('');
    legacy.parentNode.insertBefore(after, legacy.nextSibling);
    const next = document.createRange();
    next.setStart(after, 0); next.collapse(true);
    sel.removeAllRanges(); sel.addRange(next);
    return true;
  }

  function insertTextAtCaret(value) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) { editor.focus(); return; }
    const range = sel.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer) && range.commonAncestorContainer !== editor) {
      editor.focus();
      const r = document.createRange(); r.selectNodeContents(editor); r.collapse(false);
      sel.removeAllRanges(); sel.addRange(r);
    }
    const active = sel.getRangeAt(0);
    active.deleteContents();
    const node = document.createTextNode(value);
    active.insertNode(node);
    active.setStartAfter(node); active.collapse(true);
    sel.removeAllRanges(); sel.addRange(active);
  }

  editor.addEventListener('compositionstart', () => { composing = true; });
  editor.addEventListener('compositionend', () => { composing = false; updateCount(); });
  editor.addEventListener('keydown', event => {
    if (composing || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ') {
      event.preventDefault();
      finalizeBeforeCaret();
      insertTextAtCaret(' ');
      updateCount();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      finalizeBeforeCaret();
      insertTextAtCaret('\n');
      updateCount();
    }
  });
  editor.addEventListener('input', updateCount);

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

  // Convert a pending final token when the user clicks away or exports.
  window.addEventListener('beforeunload', () => {});
  updateCount();
})();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js'));
