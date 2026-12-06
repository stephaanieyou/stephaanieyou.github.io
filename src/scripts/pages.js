// ── Pages: the address bar, and the links at the top ───────────
// Every page has its own address: /about, /projects, /playground, /resume, /contact
// (and / for the table). Going straight to a page, with no animation:
//   • opening the site at its address (src/pages/)
//   • the links at the top of the table (about · projects · playground ·
//     resume · contact), and About's "say hi" (→ /contact)
//   • the browser's back and forward buttons
// The animations only play when you click a dish on the table (the spoon,
// the cup, the clipboard, the fortune cookie).
// Whatever's showing is closed at once first. Anything in the chopsticks
// is put down. When a page opened from a link closes, focus goes back to
// that link.
import { jumpToAbout } from './spoon-controls.js';
import { openAbout } from './about-spoon.js';
import { openProjects } from './projects-cup.js';
import { openResume } from './resume-clipboard.js';
import { jumpToContact, leaveContact } from './contact.js';
import { openPlayground, closePlayground } from './passport.js';
import { putAway } from './mochi.js';
import { pageAt, shownPage, showing } from './address.js';

const stage = document.getElementById('stage');

// How to open each panel page at once, and close it at once.
const panels = {
  about: { open: (focusAfter) => jumpToAbout(focusAfter, { record: false }), close: openAbout.close },
  projects: { open: (focusAfter) => openProjects(null, focusAfter, { instant: true, record: false }), close: openProjects.close },
  playground: { open: (focusAfter) => openPlayground({ instant: true, record: false, focusAfter }), close: closePlayground },
  resume: { open: (focusAfter) => openResume(null, focusAfter, { instant: true, record: false }), close: openResume.close },
};

// Show `page` at once. record: add it to the browser's history (not when
// following the back button, which already has).
async function go(page, { focusAfter = stage, record = true } = {}) {
  const from = shownPage();
  if (page === from) return;
  putAway();
  // Leave whatever's showing...
  panels[from]?.close({ instant: true, record: false });
  if (from === 'contact') await leaveContact({ record: false });
  // ...and show the new page.
  if (page === 'contact') await jumpToContact({ record: false });
  else panels[page]?.open(focusAfter);
  showing(page, { record });
}

// One at a time, in order (say, back pressed twice quickly).
let queue = Promise.resolve();
const goSoon = (page, options) => (queue = queue.then(() => go(page, options)));

// The links (about · projects · resume · contact, and "say hi"). A plain
// click opens the page right here; ⌘/Ctrl-click etc. still opens a new tab.
for (const link of document.querySelectorAll('a[data-go]')) {
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const inPanel = link.closest('dialog'); // "say hi": its page is about to close
    goSoon(link.dataset.go, { focusAfter: inPanel ? stage : link });
  });
}

// Back / forward.
addEventListener('popstate', () => goSoon(pageAt(location.pathname), { record: false }));

// Opened at a page's address: show it straight away.
const start = document.body.dataset.page;
if (start !== 'table') goSoon(start, { record: false });
