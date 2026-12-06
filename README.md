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
                     (spoon-in-bowl.svg, spoon-lifted.svg: the spoon you click)
  milk-tea/          the cup layers                    → Projects
                     (spoon.svg is here too, but not on the page: the cup
                     only uses saucer, cup-back, tea, tea-swirl, cup-front-rim;
                     see cupLayers in Cafe.astro)
  menu/              the little menu on the table      → the postcard's menu side
  clipboard-svg/     the check: board, bill, clip      → Resume
  pineapple-bun-svg/ plate, whole bun, bitten bun      → just for fun
  tea-egg-svg/       plate, peeled egg, 3 shell pieces → the easter egg
  mochi-svg/         tray + 3 mochi                    → chopsticks grab mode (just for fun)
  chopsticks-svg/    chopsticks + cat rest             → the chopsticks for the mochi
  fortune-cookie-svg/ plate, two wings, slip, crumbs  → Contact ("done eating? 飽啦")
  bag-svg/           thank-you bag + card (not used now; replaced by the fortune cookie)
  passport-svg/      passport + 5 decor pieces         → the playground (coming; copies in public/art/passport/)
src/
  pages/             one file per address: / (index), /about, /projects, /resume, /contact.
                     Each is one line: Cafe.astro with that page already open
  components/Cafe.astro    the whole site: table, dishes, panels
  components/Panel.astro   a full-screen panel (Resume)
  components/AboutPanel.astro  the About me page ("meet the chef")
  components/ProjectsPanel.astro  the Projects page: the drink menu
  components/Postcard.astro  the postcard: first thing at /, a note on one side, "how to eat here" on the other
  scripts/
    boil.js          the table's hand-drawn jitter
    focus-trap.js    keeps Tab inside an open postcard or panel
    zoom-panel.js    shared: zoom in → show panel → reverse on close
    about-spoon.js   the spoon's zoom, and About's "say hi"
    about-panel.js   About me's entrance (polaroid, words, cards)
    sip-drink.js     shared: lift a drink and sip until it fills the screen
    projects-cup.js  the milk tea's settings for that
    projects-menu.js Projects: the menu card, the scrap preview, the full recipe sheet, flipping cards
    resume-clipboard.js  the clipboard's clip-pop + zoom into the bill
    bun.js           the pineapple bun's bite
    egg.js           peeling the tea egg
    passport.js      the playground passport's hover reveal; openPlayground() (a stub for now)
    passport-geometry.js  where the passport and its decor go
    mochi.js         chopsticks grab mode for the mochi
    contact.js       done eating → turns into a fortune cookie; crack it for your fortune (contact)
    pages.js         each page's address; the links at the top, "say hi", and back/forward (no animation)
    address.js       keeps the address bar in step with what's showing
    info.js          the postcard: pops up first, flips over, and comes back from the "i" and the little menu
  data/projects.json the projects, one drink each (see "Adding a project" below)
  data/projects.ts   checks projects.json when the site is built, and sorts it
  data/site.js       your name and links (linkedin, github, resume, email): the postcard and the fortune both read them
  data/contact.js    the fortune's contact details (from site.js)
    spoon-move.js, spoon-controls.js   spoon between table and soup
    *-geometry.js    measurements taken from the art
public/fonts/        put Tempting.woff2 here
public/art/drinks/   the drink doodles on the Projects menu (placeholders for now:
                     milk-tea, lemon-tea, yuenyeung, mystery-mug)
public/img/stephanie.jpg   the About me photo (a 4:3 crop of about-me.JPG)
about-me.JPG         the original photo (in .gitignore, not committed)
```

The art is all SVG (plus `table-fill.png`). The only JPGs are the photos
above; there's no spoon JPG.

All art is drawn on a 2880×1800 canvas, shown on the 1440×900 stage.

## Features so far

**The table**
- Fixed 1440×900 scene that scales to fit any window
- The table stretches to the window's full width (9-slice), leaving room for more dishes
- The table and everything on it jitter slightly, like a redrawn cartoon ("boiling line": an SVG noise filter whose seed steps 10 times a second). The postcard and panels stay still so the text is easy to read; off with "reduce motion".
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
  - A line across the page, then Row 2: three equal-height cards (card titles in small spaced capitals like "MEET THE CHEF"): "What do I bring to the table?" (a numbered list), then a card with no title, just a Venn diagram of three see-through plates seen from above, labeled product, data, and engineering, darker where they overlap (darkest in the middle, where all three meet), and under it "I work at the intersection of product, data, and engineering.", then a cream "Where I thrive" card (ending in "say hi"). Between 900px and 1180px wide, the "bring" and plates cards sit side by side, with "Where I thrive" across the bottom
  - "sound like your cup of tea? say hi →" is a link to /contact: About closes and the fortune cookie is there, cracked open, at once
  - "← back to the table", ✕, and Esc all close it ("press [esc] to exit" next to the ✕; hidden on touch screens); focus starts on the heading and goes back to the spoon
  - Entrance: the polaroid drops in and the words fade up (under 0.8s). With "reduce motion": just a fade
  - Two screens. The photo and words fill the first, with a "scroll for more ↓" nudge (fades once you scroll; not on phones). The line and the three cards fill the second. On bigger windows (wider than 900px, taller than 640px) the page snaps between the two: any scroll down (wheel, trackpad, arrows, Page Down, Space) brings the whole second screen into view, and any scroll up from it goes back (the CSS snap in `AboutPanel.astro`, plus a little help for wheels and trackpads in `about-panel.js`). On phones it scrolls freely. The line and cards are hidden until you scroll to them, then fade up (the second card a beat after the first). They hide again each time the page opens. Tabbing into a card shows it at once; with "reduce motion" they're just there
  - Scrolls when it doesn't fit, with no scrollbar showing; the back/✕ bar stays pinned at the top and the page fades under it. Stacks on narrow windows

**Milk tea → Projects**
- Cup art stacked in layers (saucer, cup back, tea, swirl, front rim). The teaspoon (`spoon.svg`) is drawn but not used for now.
- Hover or focus: the cup (not the saucer) lifts a little with a soft shadow
- Opening Projects (click the cup, or press Enter):
  - Lift: the cup rises off the saucer (the saucer stays on the table)
  - Sip: the cup comes up to you and tips forward until the tea fills the screen
- Once the tea fills the screen it turns the cream of the tiles, and the panel fades in
- Closing plays it backwards and sets the cup back on its saucer
- The lift-and-sip is shared (`sip-drink.js`), so another drink only needs its layers, its surface measured, and a few settings
- Projects panel, a "drink menu" (`ProjectsPanel.astro`, `projects-menu.js`):
  - The table's mint/cream tiles around a warm cream surface with a wobbly green border (an SVG turbulence filter). "WHAT'S BEEN BREWING?" in small near-black capitals over "projects" in green script, like the other pages' headings; the card, scrap and recipe are lighter off-white paper on it. Everything else is in Caveat Brush, a crayon-style hand font. ✕ top right
  - The menu card, wide like a flashcard and turned a little (−2.5°): "you, 食飯!", "drink menu | click on one to learn more about it", then 4 × 2 slots. Each project is a round stamp in its own color (a double ring with an ink texture), its drink doodle, and its number, tilted a little (−12°, 8°, −4°…), with its name under it. Empty slots are dashed grey circles; the first says "in the works…". The last slot is always a mug with a red "?" ("concoct something with me?"), which goes to the fortune cookie (contact)
  - On wide screens the card sits in the middle until you pick a drink; then it slides left to make room for the scrap
  - Click a drink: a torn scrap of paper (taped at the top, ragged bottom) drops in next to the card, with a hand-drawn arrow from the card: the doodle, "no. 02 · #data #stats", the name, the headline, a sentence or two, "open ⤢" and "close ✕". Another drink: the scrap re-pops with that one, and its name gets a yellow highlighter swipe on the card. Focus moves to the scrap; "close" puts it away and focus goes back to the stamp
  - "open ⤢": the scrap grows into one big sheet (taped at both top corners, a little crooked): the name, tags, the doodle next to the project's picture (or a dashed "a picture's coming"), the headline and description, then "ingredients", "method" (numbered), and "serves". Along the bottom: ← the drink before · "full write-up ↗" (if there is one) · the drink after →. "back to the drink menu" or Esc shrinks it back into the scrap (Esc closes the recipe first, then the page)
  - More than 7 projects: a second card sits behind the first, and "flip the menu" swaps them. No projects: all empty slots and the "?" mug
  - Opening it from the milk tea: the card drops in and the stamps are pressed on one by one. With "reduce motion": crossfades only, no pops or flips
  - Always one screen, no scrolling: everything under the heading is laid out at full size, then scaled down to fit what's left of the window (`fit()` in `projects-menu.js`)
  - Under 1180px wide the scrap pops up over the card instead of beside it (no arrow). On phones, and short windows, the stamps get smaller (still four across); on a phone on its side the heading moves to the left of the card. The recipe sheet still scrolls when it's long, and is one column on phones
- Adding a project: add one to `src/data/projects.json` with `id`, `order` (1 first), `name`, `drink`, `doodle` (a file in `public/`, e.g. `/art/drinks/lemon-tea.svg`), `ringColor` (a dark hex color; the number is written in it), `tags` (up to 3), `headline`, `description`, `ingredients` (a list), `method` (a list of steps), `serves`, `status` (`"served"` or `"brewing"`, which shows "still brewing"), and optionally `image` + `imageAlt` (a real chart or screenshot in `public/`) and `writeup` (a link to a longer write-up). A mistake stops the build with a message saying which project and what's wrong (`projects.ts`), including a doodle or image that isn't in `public/`. Right now: this website (still brewing), the 74% study, and group playlists, with "TODO" for the ingredients, method, and serves

**The check (clipboard) → Resume**
- Clipboard art stacked in layers: board, bill (check-paper), clip on top
- Hover or focus: the whole clipboard grows a touch with a soft shadow
- Opening Resume (click, or Enter): the clip squishes down, then pops up with a bounce and a soft shadow underneath; the bill slides up out from under it, tilting a little; then it comes to the middle and grows until it fills the screen, its writing fading into a clean cream page
- Resume panel ("THE BILL" small above, "résumé" big in script, with an underlined "take your receipt ⤓" link right under it): Education, Experience, Projects, Technical skills (Claude Code first), and Leadership, from `You_Stephanie_Resume.pdf`, laid out like receipt lines ("Amazon ........ Aug 2026 – now", the role and place in italics, then what came of it). On phones the dates go under the name. A red PAID stamp. The link downloads the PDF (put the file at `public/resume.pdf`). `You_Stephanie_Resume.pdf` itself is in `.gitignore`, so it isn't committed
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

**Playground passport (top left)**
- A passport, floating very slowly (3px, 4s). The art and its spots are in canvas px (2880×1800), halved to the table's 1440×900 (`passport-geometry.js`)
- Hover or Tab to it (about 0.9s): it lifts and tilts, and its decor comes out of it: a cloud puffs out (squash and stretch), a heart pops in and then pulses, a small cloud puffs out, the dotted trail draws itself left to right, a plane flies in along it and floats, and a handwritten "still cooking up" note with an arrow to the passport fades up north-west of it (its spot is `PILL` in `passport-geometry.js`). Moving off plays it backwards, a bit faster. Focus shows a red ring around the passport too
- The whole group, plus a margin, is one button ("Open the playground passport"), so the decor popping out doesn't flicker the hover. Where its margin overlaps the tea egg's plate, the egg gets the clicks
- Clicking it (or Enter) opens it, turned sideways (`PassportOpen.astro`, a modal dialog): description on the top page, a placeholder rectangle for the prototype on the bottom page, scrappy (tilted, taped, dashed stitch). X, Esc, or a click outside closes it
- Touch screens (no hover): the pill always shows; the decor never comes out
- With "reduce motion": no float or pulse; hover just fades the decor and pill in and out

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
- Opened at a page's address, the postcard is skipped
- The address follows along when a dish opens a page (and goes back to `/` when it closes), so back and forward always work
- The tab title says which page it is ("about me · you, 食飯!")

**Shortcuts and info (top of the table, still: no squiggle)**
- "about · projects · playground · resume · contact" on the tiles above the table, lined up with its top right corner, for anyone short on time. They're real links (⌘-click opens a new tab); a plain click opens the page at once, no animation. Anything in the chopsticks is put down first, and an open fortune is put away. They're the first thing Tab reaches, and closing a page puts focus back on the link
- A round green "i" inside the table's top right corner. It and the links follow the table's corner however wide the window is. Click it: the postcard pops up on its note side (see "Postcard" below)
- Just left of the "i", a cream "start over" button (a turn-back arrow): it reloads the site at /, so every dish is back to how it started and the postcard stays away (it leaves a one-time note in sessionStorage, read by `info.js`)

**Done eating? 飽啦 (Contact): the fortune cookie**
- A green "done eating? 飽啦" button at the bottom of the table, centered under the wonton bowl, styled like the postcard's "let's eat!" button. It holds still (no squiggle)
- Click it: it shrinks away on the spot, then a fortune cookie on a little plate pops up next to the check (between the check and where the button was). The cookie stays on the table from then on. If the button had focus, focus moves to the cookie; screen readers hear "a fortune cookie, for you. Crack it open!"
- The cookie is shown at 42% of its drawn size, right of the check under the soup (`size` and `spot` in `cookie-geometry.js`), with its ink lines drawn bolder to match the other dishes (`line`)
- Hover (or Tab to) the cookie (the wings, not the plate): a little wiggle around the crease
- Click it (or Enter):
  1. squeeze: it squashes to 0.94 / 1.04
  2. crack: the wings swing apart around the crease and tilt 17°, still resting on the plate; the slip shows between them
  3. a beat, then the slip rises out in front, straightens, and grows (to 3× its drawn size, in the middle of the table). Then the fortune fades in over it, on its own paper: the slip's same hand-cut shape, outlined with a finer ink line (the drawing's ink gets too heavy that big), as real text: "contact me" (red), "feedback, questions, or just want to say hi?" (small, gray), and email · linkedin · resume (pdf) (green links, 44px tall). The paper's edge jitters like the table's lines (the words only a little, so they stay easy to read; still with reduce motion). Focus moves to the fortune; screen readers hear "fortune opened: contact info". The address is `/contact`
  4. crumbs pop up out of the crack, then fall onto the plate and fade
- While it's open, the rest of the table waits: Tab skips the other dishes, and a click anywhere on the table puts the fortune away
- The ✕ on the slip, Esc, clicking a wing, or clicking the table ("click anywhere or press [esc] to exit" under the slip; hidden on touch screens): the words fade, the slip goes back between the wings, and they snap shut with a tiny bounce (no crumbs). Focus goes back to the cookie
- The "contact" link at the top, About's "say hi", and `/contact` open it at once (the button already a cookie, no animation), and it closes the same way
- With "reduce motion": no pop, wiggle, crack, or crumbs; things fade
- Tweak by eye in `cookie-geometry.js`: where it sits (`spot`, `size`), where the slip is tucked (`slip.shift`, `slip.tilt`), how far the wings open (`crack`), where the slip rises to and how big (`reveal`), and the crumbs (`crumbs.shift`, `pop`). The fortune text is in `Cafe.astro` (`#fortune`); the email and LinkedIn are placeholders in `src/data/site.js`. It uses the handwritten font (Tempting, once its file is added)
- It all stays inside the 1440×900 table, so it scales with it. On a phone that makes the fortune's text small

**Page colors**
- About is green, like the menu; Projects is a diner wall (tiles and a brick-red band); Resume is a cream page, like the bill it came from, with red accents. The color the zoom turns into is `theme` in each dish's script.
- Words in cream, big titles in the menu's yellow. Black was too hard to read on red or green.

**Postcard (the first thing you see)**
- At / the screen dims and a big postcard pops up over the table, landing slightly tilted. (Opened at a page's address, /about and so on, it doesn't, nor after "start over".)
- The note side: above the title, the places it's from in small gray caps, "DFW · RDU · HKG · AUS · ??", with "aus" darker (you are here; easter egg: click the "??" and it says "nyc?", click again for "??", no hint on purpose, in `info.js`). Then "greetings from you, 食飯!", then a small gray line under it: "(if you want to cut to the chase, click here to flip me over)". "click here" (red, wavy underline) flips the card. Then the letter from steph (edit it in `Postcard.astro`), signed "made with love, stephanie". The letter scrolls in its own box while the title and the shortcut line stay put; its edges fade while there's more to read above or below, and a "keep reading ↓" shows until you reach the end (`updateLetter()` in `info.js`). On the right, the address side: a "sent by" block in the middle, centered: a small SENT BY label, your name signed in the script font, your title under it in small type ("swe @ amazon | cs/stats @ duke", `title` in `src/data/site.js`), four green links with dashed underlines, all on one line: linkedin ↗ github ↗ resume ↗ email ↗, read from `src/data/site.js` (the first three open in a new tab, email is a mailto). A round red egg tart stamp top right with red wavy cancellation lines trailing off from under it (recolored to the "click here" red, #b03a26, from the pink originals in `art/postcard-stamps-svg/`). At the bottom, a handwritten p.s., aligned right and tilted (Gaegu): "p.s. in a hurry but hungry for more? close this and use the top bar to jump around.". (On phones the address side goes under the letter; the stamps get smaller)
- "click here" flips the card over (a 3D turn; a fade with "reduce motion") to the menu side, and focus moves to it (a heading only screen readers hear: "the menu: how to eat here"). "flip back to the note" turns it back
- The menu side: a big red 餐牌 ("menu") seal and "you, 食飯!", then six courses, not four (4 sounds like "death" in Chinese). Each is the course in red capitals (TO START, FIRST COURSE, DRINK PAIRING, CHEF'S SPECIAL, DESSERT, TO FINISH), a dotted line, the dish on the right, then what it opens in bold and how to eat it: this menu (the tutorial: the little menu on the table brings it back), wonton noodles (about me), HK milk tea (projects), passport (playground: click it to see what i'm cooking up), fortune cookie (contact: the "done eating? 飽啦" button under the table), the check (résumé). Then "add-ons (just for fun)": the pineapple bun, the tea egg, and the mochi. Then "flip back to the note" and "let's eat! 食飯啦"
- "let's eat!", the ✕, Esc, or a click outside: it drops back down and the table is yours. Focus goes to the table the first time, then back to whatever opened it
- Later: the "i" brings it back on the note side; the little menu drawn in the table's bottom right (`art/menu/menu-closed.svg`) brings it back on the menu side. The little menu lifts with a soft shadow on hover or focus
- On phones each side is one column and scrolls
- Fonts: the note is typed, in IBM Plex Mono (the shortcut line, the letter, the sign-off, the "to:" lines, "keep reading"), except its title and your name, in the script font, and the p.s. on the address side, in Gaegu. The menu side: Caveat Brush (the hand font) and Inter. Noto Sans TC for the Chinese

**Works for everyone**
- Every clickable thing is a real button with a name for screen readers, so Tab, Enter, and Space work
- Only the drawn shapes can be clicked, not the empty space around them
- Hover/focus shadow on the spoons, so you can tell they can be picked up
- No outline box around a focused dish: each one shows keyboard focus the same way it shows hover (a lift, a shadow, or a wiggle; the bun and egg also get a soft shadow)
- Panels: close with the X or Esc ("click to close or press [esc]"). Tab stays inside the panel, and focus goes back to the dish when it closes.
- Esc: every dialog (the pages, the postcard) listens for the key itself as well as the browser's own Esc-closes-a-dialog, because browsers don't always send that one (e.g. for a dialog that opened before you'd clicked anything). Whichever comes first closes it; the other does nothing.
- Only one panel can open at a time, and the table ignores clicks while one is opening
- With "reduce motion" on, panels simply fade in and out
- Resizing the window while a panel is open still closes back to the right spot

## Backlog

**High priority**
- [ ] **#1 Accessibility pass.** Keyboard focus should be easy to find when you're using Tab, without a loud box showing up for mouse users (e.g. after closing a page). Right now dishes show focus only with their hover lift/shadow/wiggle; check that's visible enough everywhere, and check the postcard, panels, and the projects menu the same way. Also: test with a screen reader (VoiceOver), check color contrast on every page, and check every animation has a reduce-motion version. And tell keyboard users how to get around: a quiet "Tab to move around" hint on the postcard (taken out for now).
- [x] **Postcard on arrival:** a note, and on the back the dishes and how to use them; closes to the table, and comes back from the "i" and the little menu on the table
- [ ] **Make the postcard's menu and the table agree.** Some menu lines describe things that don't exist yet:
  - wonton noodles: the menu says "click again to scoop," but clicking again opens About me
- [ ] Storefront with an Enter button, shown before the postcard
- [ ] Easter egg screen: clicking the peeled tea egg opens it (`peel()` in `egg.js` is where it goes)
- [ ] Different utensils for different things (the teaspoon is set aside for now). A top-down stir was considered: it would need top-view art, and dragging the side-view cup was tried and removed because it didn't feel smooth.
- [ ] The playground: the passport opens and flips (`openPlayground()` in `passport.js`)
- [ ] Photos in the postcard's letter: a small strip of polaroids you swipe (or arrow) through, each with a hand-written caption

**Later**
- [ ] Add the Tempting font file to `public/fonts/` (check that its license covers websites)
- [ ] Fill in "[X, Y and Z]" in About me
- [ ] Add projects to `src/data/projects.json`
- [ ] Add the resume PDF at `public/resume.pdf` (the "take your receipt" link and the fortune point there)
- [ ] Put your real LinkedIn, GitHub, and email in `src/data/site.js` (placeholders now)
- [ ] Postcard easter egg: once "??" has turned into "nyc?", hovering it shows a tiny, subtle note (something like "my dream loc")
- [ ] Make it work on phones. On a narrow screen the whole table shrinks to about a quarter of its size, so the spoon and cup are tiny tap targets.
