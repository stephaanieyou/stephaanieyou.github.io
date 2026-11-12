// ── Shortcuts at the top: about · projects · resume · contact ──
// For anyone short on time: each one opens its screen the same way the
// dish does (the spoon, the cup, the clipboard, the fortune cookie), without
// having to find it on the table.
//   • about:    the spoon dips into the soup (if it's on the table), then
//               zooms into About me
//   • projects: a sip of milk tea → Projects
//   • resume:   the clipboard pops open → Resume
//   • contact:  the fortune cookie drops onto the table (if it isn't there
//               already) and cracks open by itself
// Anything in the chopsticks is put down first. When a page closes, focus
// comes back to the shortcut that opened it.
import { goToAbout } from './spoon-controls.js';
import { openProjects } from './projects-cup.js';
import { openResume } from './resume-clipboard.js';
import { showContact } from './contact.js';
import { putAway } from './mochi.js';

const stage = document.getElementById('stage');

const go = {
  about: (button) => goToAbout(button),
  projects: (button) => openProjects(null, button),
  resume: (button) => openResume(null, button),
};

let busy = false; // one at a time
for (const button of document.querySelectorAll('[data-go]')) {
  button.addEventListener('click', async () => {
    if (busy || stage.inert) return; // a page is opening or open
    busy = true;
    putAway();
    const where = button.dataset.go;
    if (where === 'contact') await showContact();
    else await go[where](button);
    busy = false;
  });
}
