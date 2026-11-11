// ── Projects ("secret recipes") ────────────────────────────────
// Each one is a card in the Projects grid; clicking a card opens its page.
// To add a project, copy one block. Order here = order in the grid
// (3 across). Everything below except the first is a placeholder.
//   name:  the card's title
//   blurb: one line on the card
//   tags:  what it's made with (shown on the card and the page)
//   year:  shown on the page
//   steps: the page's sections, in order
export const projects = [
  {
    name: 'HK milk tea — this website',
    blurb: 'A portfolio you eat your way through.',
    tags: ['Astro', 'GSAP', 'hand-drawn SVG'],
    year: '2026',
    steps: [
      {
        heading: 'The idea',
        text: 'Placeholder: what this project is and why you made it. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      },
      {
        heading: "How it's made",
        text: 'Placeholder: the process, from drawing to code. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
      },
      {
        heading: 'What I learned',
        text: 'Placeholder: the takeaways. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
      },
    ],
  },
  ...['two', 'three', 'four', 'five', 'six'].map((n) => ({
    name: `Project ${n}`,
    blurb: 'Placeholder: one line about it.',
    tags: ['tool', 'tool'],
    year: '20XX',
    steps: [
      { heading: 'The idea', text: 'Placeholder: what it is and why. Lorem ipsum dolor sit amet, consectetur adipiscing elit.' },
      { heading: "How it's made", text: 'Placeholder: the process. Ut enim ad minim veniam, quis nostrud exercitation ullamco.' },
      { heading: 'What I learned', text: 'Placeholder: the takeaways. Duis aute irure dolor in reprehenderit in voluptate velit.' },
    ],
  })),
];
