# Portfolio

A portfolio set as a Hong Kong café table ("you, 食飯!"), with hand-drawn
dishes you can interact with. Built with Astro and GSAP.

## Run it locally

```sh
npm install     # first time only
npm run dev     # then open http://localhost:4321
```

## Where things are

```
art/
  table.svg          shared by every dish
  wonton-soup/       the bowl, soup layers, and spoon  → About me
  milk-tea/          the cup layers                    → Projects
  menu/              the little menu on the table      → Menu screen
  clipboard-svg/     the check: board, bill, clip      → Resume
  pineapple-bun-svg/ plate, whole bun, bitten bun      → just for fun
  tea-egg-svg/       plate, peeled egg, 3 shell pieces → the easter egg
  mochi-svg/         tray + 3 mochi                    → chopsticks grab mode (just for fun)
  chopsticks-svg/    chopsticks + cat rest             → the chopsticks for the mochi
  fortune-cookie-svg/ plate, two wings, slip, crumbs  → Contact ("done eating? 飽啦")
  bag-svg/           thank-you bag + card (not used now; replaced by the fortune cookie)
src/
  pages/             one file per address: / (index), /about, /projects, /resume, /contact.
                     Each is one line: Cafe.astro with that page already open
  components/Cafe.astro    the whole site: table, dishes, panels
  components/Panel.astro   a full-screen panel (Projects, Resume)
  components/AboutPanel.astro  the About me page ("meet the chef")
  components/Menu.astro    the "how to eat here" menu screen
  scripts/
    menu.js          menu slides away to the table, and back up
    boil.js          the table's hand-drawn jitter
    focus-trap.js    keeps Tab inside an open menu or panel
    zoom-panel.js    shared: zoom in → show panel → reverse on close
    about-spoon.js   the spoon's zoom, and About's "say hi"
    about-panel.js   About me's entrance (polaroid, words, cards)
    sip-drink.js     shared: lift a drink and sip until it fills the screen
    projects-cup.js  the milk tea's settings for that
    recipes.js       the project cards inside Projects
    resume-clipboard.js  the clipboard's clip-pop + zoom into the bill
    bun.js           the pineapple bun's bite
    egg.js           peeling the tea egg
    mochi.js         chopsticks grab mode for the mochi
    contact.js       done eating → turns into a fortune cookie; crack it for your fortune (contact)
    pages.js         each page's address; the links at the top, "say hi", and back/forward (no animation)
    address.js       keeps the address bar in step with what's showing
    info.js          the "i" in the table's corner → the postcard
  data/projects.js   the projects: names, blurbs, tags, and their pages
  data/contact.js    your email, LinkedIn, and resume link (on the fortune)
    spoon-move.js, spoon-controls.js   spoon between table and soup
    *-geometry.js    measurements taken from the art
public/fonts/        put Tempting.woff2 here
public/img/stephanie.jpg   the About me photo (a 4:3 crop of about-me.JPG)
```

All art is drawn on a 2880×1800 canvas, shown on the 1440×900 stage.

## Features so far

**The table**
- Fixed 1440×900 scene that scales to fit any window
- The table stretches to the window's full width (9-slice), leaving room for more dishes
- The table and everything on it jitter slightly, like a redrawn cartoon ("boiling line": an SVG noise filter whose seed steps 10 times a second). The menu screen and panels stay still so the text is easy to read; off with "reduce motion".
- Mint/cream checkered tiles behind the table; the tabletop itself is off-white (`art/table-fill.png`, made from `table.svg`; it needs remaking if the table is redrawn)

**Wonton soup → About me**
- Soup art stacked in layers: bowl, broth, noodles, veggies, three wontons
- The spoon starts resting on the table. Click once and it swings over in a curved path and dips into the soup.
- The spoon's drawing changes when it changes places: empty above the table, full of broth once it's in the soup
- In the soup: click once to open About me; double-click to put the spoon back on the table (it scoops, lifts, and sets down)
- Opening About me: the spoon lifts toward you and stands up, then the camera dives into the broth until it fills the screen and the panel fades in
- Once the broth fills the screen it turns green, and the panel fades in
- About me panel ("meet the chef"): quieter and more professional than the rest of the site. Green page, cream words, yellow accents. Inter, with the script font for "about me" and small accents.
  - Row 1: a wide (4:3) polaroid of me (white frame, washi tape, tilted −4°); next to it the heading ("MEET THE CHEF" in small Inter capitals, then "about me" big in yellow script, a thin line under both) and a short, all-lowercase bio with a list of what I do outside of work (all one size)
  - A line across the page, then Row 2: two equal-height cards: "What do I bring to the table?" ("I take ideas from 0 to 1." in yellow Times New Roman italic, then a numbered list; card titles in small spaced capitals like "MEET THE CHEF") and a cream "Where I thrive" card (ending in "say hi")
  - "sound like your cup of tea? say hi →" is a link to /contact: About closes and the fortune cookie is there, cracked open, at once
  - "← back to the table", ✕, and Esc all close it ("press [esc] to exit" next to the ✕; hidden on touch screens); focus starts on the heading and goes back to the spoon
  - Entrance: the polaroid drops in, the words fade up, the cards rise (under 0.8s). With "reduce motion": just a fade
  - Scrolls when it doesn't fit, with no scrollbar showing; the back/✕ bar stays pinned at the top and the page fades under it. Stacks on narrow windows

**Milk tea → Projects**
- Cup art stacked in layers (saucer, cup back, tea, swirl, front rim). The teaspoon (`spoon.svg`) is drawn but not used for now.
- Hover or focus: the cup (not the saucer) lifts a little with a soft shadow
- Opening Projects (click the cup, or press Enter):
  - Lift: the cup rises off the saucer (the saucer stays on the table)
  - Sip: the cup comes up to you and tips forward until the tea fills the screen
- Once the tea fills the screen it turns red, and the panel fades in
- Closing plays it backwards and sets the cup back on its saucer
- The lift-and-sip is shared (`sip-drink.js`), so another drink only needs its layers, its surface measured, and a few settings
- Projects panel, "secret recipes": a grid of cream recipe cards, 3 across (2, then 1, on narrower windows). Each card shows a number, name, one-line blurb, and tags, and lifts on hover.
- Click a card (or Enter) to read that project; "← all recipes" goes back to the grid, with focus on the card you came from. Closing the panel resets it to the grid.
- Projects live in `src/data/projects.js`: "HK milk tea — this website" plus five placeholders

**The check (clipboard) → Resume**
- Clipboard art stacked in layers: board, bill (check-paper), clip on top
- Hover or focus: the whole clipboard grows a touch with a soft shadow
- Opening Resume (click, or Enter): the clip squishes down, then pops up with a bounce and a soft shadow underneath; the bill slides up out from under it, tilting a little; then it comes to the middle and grows until it fills the screen, its writing fading into a clean cream page
- Resume panel, "the bill": Experience, Education, and Skills laid out like receipt lines (placeholders), a red PAID stamp, and a "take your receipt ⤓" button for the PDF (put the file at `public/resume.pdf`)
- Closing plays it backwards: the page shrinks into the bill, the bill slides back under the clip, and the clip snaps down

**Pineapple bun (playground, no page)**
- Plate, then the whole bun and the bitten bun drawn in the same spot (bitten hidden at first)
- Hover or focus: the bun wiggles a little every so often
- Click (or Enter): it lifts off the plate with a shadow underneath, takes a chomp (squish, swaps to the bitten drawing, 3–4 golden crumbs fall and fade), and drops back with a small bounce
- Click the bitten bun: lift, set down, and a fresh bun pops in ("another one, please")
- With "reduce motion": the drawings just swap with a quick fade
- Moved up 20px from where it's drawn so the plate doesn't touch the soup spoon (`nudge` in `bun-geometry.js`)

**Tea egg (the easter egg)**
- Plate, the peeled egg, then three pieces of shell on top; it starts unpeeled
- Hover or focus: the egg wobbles a little every so often
- Peel it one piece at a time: each click gives a tiny cracking shake, and one piece hops off and falls beside the plate, spinning and fading on the table, showing the egg underneath
- Click a piece to knock that one off; click anywhere else on the egg (or press Enter) for the next one: top cap, then left, then right
- When the last piece is off, the peeled egg does a small happy bounce
- Once peeled, clicking does nothing yet, and its label changes to "Tea egg — peeled". Nothing is saved, so refreshing brings the shell back.
- With "reduce motion": each piece just fades out
- Moved 30px left and 12px up from where it's drawn so the plate doesn't touch the clipboard (`nudge` in `egg-geometry.js`)

**Mochi + chopsticks (playground, no page)**
- A tray with three mochi (Korean, mango, strawberry daifuku), each its own button, plus chopsticks resting on a cat rest
- Click the chopsticks (or Enter): you pick them up; they follow the pointer by their tips and the cursor hides over the table
- Holding them, click a mochi: they pinch it (tilt 6°) and it lifts with a quick stretch, following the tips. It keeps where you grabbed it (no jumping). Click again to put it down: anywhere over the tray it falls and squishes, nudged inside the rim, as many times as you like. Anywhere else, it falls onto the table, shakes "no" (the chopsticks shake too), and pops back up into the chopsticks: it can only go on the tray (later: a small warning there too)
- Click the cat rest (or line the chopsticks up roughly where they rest on it and click), or press Esc, to put them back on it: the only place they go down. With a mochi still in them, it shakes "only on the tray" instead. Esc while holding a mochi sends the mochi back first. While holding them, nothing else on the table reacts to clicks
- Without chopsticks, a mochi jiggles when you hover or click it
- Keyboard: Tab to a mochi, Enter to pick it up, arrow keys to move it 20px, Enter to put it down (only over the tray; otherwise it falls, shakes, and comes back up), Esc or Tab away to send it back. Screen readers hear "picked up mango mochi", "dropped …"
- With "reduce motion": no stretch, squish, or jiggle; things just move
- The chopsticks rest across the cat in the bottom right, as drawn. Held, their tips (bottom-left of the drawing) sit on the pointer and the sticks trail up and to the right; the pinch tilts around the tips. They're always drawn above the mochi. If the tips ever move in the art, change `tip` in `mochi-geometry.js`

**Pages and addresses**
- Every page has its own address: `/about`, `/projects`, `/resume`, `/contact` (and `/` for the table), so you can link straight to one. Each is a file in `src/pages/` that shows the site (`Cafe.astro`) with that page open
- The animations only play when you click something on the table (the spoon, the cup, the clipboard, "done eating?", the fortune cookie). Going from one page to another is instant, with no animation: opening an address, the links at the top, About's "say hi", and the browser's back and forward buttons. A page opened instantly closes instantly too (✕ or Esc)
- Opened at a page's address, the menu screen is skipped
- The address follows along when a dish opens a page (and goes back to `/` when it closes), so back and forward always work
- The tab title says which page it is ("about me · you, 食飯!")

**Shortcuts and info (top of the table, still: no squiggle)**
- "about · projects · resume · contact" on the tiles above the table, lined up with its top right corner, for anyone short on time. They're real links (⌘-click opens a new tab); a plain click opens the page at once, no animation. Anything in the chopsticks is put down first, and an open fortune is put away. They're the first thing Tab reaches, and closing a page puts focus back on the link
- A round green "i" inside the table's top right corner. It and the links follow the table's corner however wide the window is. Click it: the screen dims and a postcard (about 6×4) pops up in the middle, landing slightly tilted. The message side scrolls; the other side has a stamp, a postmark, and "to:" lines. Esc, the ✕, or clicking outside closes it, and focus goes back to the "i". With "reduce motion" it just fades. The text is placeholder: edit it in `Cafe.astro` (`<dialog id="info">`)

**Done eating? 飽啦 (Contact): the fortune cookie**
- A green "done eating? 飽啦" button at the bottom of the table, centered under the wonton bowl, styled like the menu's "order up!" button. It holds still (no squiggle)
- Click it: it shrinks away on the spot, then a fortune cookie on a little plate pops up next to the check (between the check and where the button was). The cookie stays on the table from then on. If the button had focus, focus moves to the cookie; screen readers hear "a fortune cookie, for you. Crack it open!"
- The cookie is shown at 42% of its drawn size, right of the check under the soup (`size` and `spot` in `cookie-geometry.js`), with its ink lines drawn bolder to match the other dishes (`line`)
- Hover (or Tab to) the cookie (the wings, not the plate): a little wiggle around the crease
- Click it (or Enter):
  1. squeeze: it squashes to 0.94 / 1.04
  2. crack: the wings swing apart around the crease and tilt 17°, still resting on the plate; the slip shows between them
  3. a beat, then the slip rises out in front, straightens, and grows (to 2.4× its drawn size, over the soup). The fortune fades in on it as real text: the fortune line (red), email · linkedin · resume (pdf) (green links, 44px tall), and "lucky numbers 4 · 8 · 16 · 23" (small, gray). Focus moves to the fortune; screen readers hear "fortune opened: contact info". The address is `/contact`
  4. crumbs pop up out of the crack, then fall onto the plate and fade
- While it's open, the rest of the table waits: Tab skips the other dishes, and a click anywhere on the table puts the fortune away
- The ✕ on the slip, Esc, clicking a wing, or clicking the table ("click anywhere or press [esc] to exit" under the slip; hidden on touch screens): the words fade, the slip goes back between the wings, and they snap shut with a tiny bounce (no crumbs). Focus goes back to the cookie
- The "contact" link at the top, About's "say hi", and `/contact` open it at once (the button already a cookie, no animation), and it closes the same way
- With "reduce motion": no pop, wiggle, crack, or crumbs; things fade
- Tweak by eye in `cookie-geometry.js`: where it sits (`spot`, `size`), where the slip is tucked (`slip.shift`, `slip.tilt`), how far the wings open (`crack`), where the slip rises to and how big (`reveal`), and the crumbs (`crumbs.shift`, `pop`). The fortune text is in `Cafe.astro` (`#fortune`); the email and LinkedIn are placeholders in `src/data/contact.js`. It uses the handwritten font (Tempting, once its file is added)
- It all stays inside the 1440×900 table, so it scales with it. On a phone that makes the fortune's text small

**Page colors**
- Every page is red or green, like the menu (About: green, Projects: red), set with `theme` in each dish's script. Resume is the exception: a cream page, like the bill it came from, with red accents.
- Words in cream, big titles in the menu's yellow. Black was too hard to read on red or green.

**Menu ("how to eat here")**
- Shows first, before the table: a cha chaan teng menu card titled "you, 食飯!", made in plain HTML/CSS for now (it will be redrawn). It slides up from the bottom when the page loads.
- Lists each dish, where it leads (like a price), and how to use it, plus the keyboard keys
- "order up! 開餐", Enter, or Esc: the menu slides down off the screen and the table shows
- The little menu drawn in the table's bottom right (`art/menu/menu-closed.svg`) slides it back up. It lifts with a soft shadow on hover or focus.
- Opening the menu focuses the menu itself, so no focus ring shows on "order up!" until you Tab to it
- The keys row ends with a quieter "Tab to move around" hint for keyboard users
- Fonts: Inter, plus Noto Sans TC for the Chinese

**Works for everyone**
- Every clickable thing is a real button with a name for screen readers, so Tab, Enter, and Space work
- Only the drawn shapes can be clicked, not the empty space around them
- Hover/focus shadow on the spoons, so you can tell they can be picked up
- No outline box around a focused dish: each one shows keyboard focus the same way it shows hover (a lift, a shadow, or a wiggle; the bun and egg also get a soft shadow)
- Panels: close with the X or Esc ("click to close or press [esc]"). Tab stays inside the panel, and focus goes back to the dish when it closes.
- Esc: every dialog (the menu, the pages, the postcard) listens for the key itself as well as the browser's own Esc-closes-a-dialog, because browsers don't always send that one (e.g. for a dialog that opened before you'd clicked anything). Whichever comes first closes it; the other does nothing.
- Only one panel can open at a time, and the table ignores clicks while one is opening
- With "reduce motion" on, panels simply fade in and out
- Resizing the window while a panel is open still closes back to the right spot

## Backlog

**High priority**
- [ ] **#1 Accessibility pass.** Keyboard focus should be easy to find when you're using Tab, without a loud box showing up for mouse users (e.g. after closing a page). Right now dishes show focus only with their hover lift/shadow/wiggle; check that's visible enough everywhere, and check the menu, panels, and recipe cards the same way. Also: test with a screen reader (VoiceOver), check color contrast on every page, and check every animation has a reduce-motion version. And tell keyboard users how to get around: a quiet "Tab to move around" hint on the menu (taken out for now).
- [x] **Menu on arrival:** lists the dishes and how to use them, closes to the table, and reopens from a small menu on the table
- [ ] **Make the menu and the table agree.** Some menu lines describe things that don't exist yet:
  - wonton noodles: the menu says "click again to scoop," but clicking again opens About me
- [ ] Storefront with an Enter button, shown before the menu
- [ ] Easter egg screen: clicking the peeled tea egg opens it (`peel()` in `egg.js` is where it goes)
- [ ] Different utensils for different things (the teaspoon is set aside for now). A top-down stir was considered: it would need top-view art, and dragging the side-view cup was tried and removed because it didn't feel smooth.
- [ ] Redraw the menu screen (an HTML/CSS placeholder now). Keep the words as real text on top of the art. The little menu on the table is drawn.

**Later**
- [ ] Add the Tempting font file to `public/fonts/` (check that its license covers websites)
- [ ] Fill in "[X, Y and Z]" in About me
- [ ] Replace the placeholder text in Projects (and the five placeholder projects), and Resume
- [ ] Add the resume PDF at `public/resume.pdf` (the "take your receipt" link and the fortune point there)
- [ ] Put your real email and LinkedIn in `src/data/contact.js` (placeholders now)
- [ ] Make it work on phones. On a narrow screen the whole table shrinks to about a quarter of its size, so the spoon and cup are tiny tap targets.
