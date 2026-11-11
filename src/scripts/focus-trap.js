// ── Keep Tab inside a dialog ───────────────────────────────────
// A modal <dialog> already makes the page behind it un-clickable, but Tab
// can still escape to the browser's address bar. This loops Tab and
// Shift+Tab around the dialog's own buttons and links instead.
export function trapTab(dialog) {
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || !dialog.matches(':modal')) return; // only while it covers the page
    const focusable = [
      ...dialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'),
    ].filter((el) => !el.disabled && el.checkVisibility()); // skip hidden ones
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    // Focus can also be on something that isn't in Tab order (like a
    // heading that was focused on purpose). Wrap if nothing comes after it.
    if (!focusable.includes(active)) {
      const ahead = focusable.filter((el) =>
        active.compareDocumentPosition(el) &
        (event.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING),
      );
      if (ahead.length === 0) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}
