// ── The address bar ────────────────────────────────────────────
// Each page has its own address (src/pages/), so it can be linked to, and
// the browser's back button works. Whatever opens or closes a page calls
// showing(), which keeps the address in step with what's on screen.
// pages.js does the reverse: an address → that page.
export const PATHS = {
  table: '/',
  about: '/about',
  projects: '/projects',
  playground: '/playground',
  resume: '/resume',
  contact: '/contact',
};

// The page an address is for ('/about' and '/about/' are both About).
export function pageAt(path) {
  const clean = path.replace(/(\/index)?(\.html)?\/?$/, '') || '/';
  return Object.keys(PATHS).find((page) => PATHS[page] === clean) ?? 'table';
}

let shown = 'table'; // what's on screen right now
export const shownPage = () => shown;

// `page` is now on screen. record: add it to the browser's history (and
// the address bar), unless the address already says so. pages.js passes
// false when it's following the back button, or does that itself.
export function showing(page, { record = true } = {}) {
  shown = page;
  if (record && pageAt(location.pathname) !== page) history.pushState({ page }, '', PATHS[page]);
}
