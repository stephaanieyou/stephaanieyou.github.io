// ── Projects (the "drink menu") ────────────────────────────────
// The projects live in projects.json, one drink each. This file checks
// them when the site is built (a mistake stops the build with a message
// saying which project and what's wrong), and sorts them by `order`.
//
// Each project:
//   id           a short unique name, e.g. "traffic-stops"
//   order        its place on the menu: 1 first (shown as "01")
//   name         what it's called on the menu, e.g. "the 74% study"
//   drink        which drink it is, e.g. "lemon-tea" (just a name)
//   doodle       the drink's drawing, a file in public/, e.g.
//                "/art/drinks/lemon-tea.svg"
//   ringColor    the stamp's ring, a hex color like "#2E6B4F". The "02"
//                is written in it too, so keep it dark (4.5:1 on cream)
//   tags         up to 3, e.g. ["data", "stats"] (shown as #data #stats)
//   headline     the big line, e.g. "Hispanic drivers were 74% more likely…"
//   description  a sentence or two
//   image        optional: a real chart or screenshot in public/, e.g.
//                "/img/projects/traffic-stops.png" (the recipe shows a
//                dashed "a picture's coming" box without one)
//   imageAlt     what the image shows, for screen readers (needed with
//                an image), e.g. "Bar chart: arrest rates by race"
//   ingredients  the recipe's list (tools, data, people…)
//   method       the recipe's numbered steps
//   serves       a paragraph: who it was for, what came of it
//   writeup      optional: a longer write-up, a page here ("/projects/…")
//                or elsewhere ("https://…"). Adds "full write-up ↗"
//   status       "served" (done) or "brewing" (still in progress)
// An empty list ([]) shows an empty menu: just the "?" mug.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import raw from './projects.json';

export interface Project {
  id: string;
  order: number;
  name: string;
  drink: string;
  doodle: string;
  ringColor: string;
  tags: string[];
  headline: string;
  description: string;
  image?: string;
  imageAlt?: string;
  ingredients: string[];
  method: string[];
  serves: string;
  writeup?: string;
  status: 'served' | 'brewing';
}

function check(entry: Record<string, unknown>, index: number): Project {
  const where = `src/data/projects.json, project ${index + 1}${typeof entry.id === 'string' ? ` ("${entry.id}")` : ''}`;
  const fail = (problem: string): never => {
    throw new Error(`${where}: ${problem}`);
  };
  const text = (key: string) =>
    typeof entry[key] === 'string' && (entry[key] as string).trim()
      ? (entry[key] as string)
      : fail(`"${key}" should be text`);
  const maybeText = (key: string) =>
    entry[key] === undefined || entry[key] === '' ? undefined : text(key);
  const list = (key: string) =>
    Array.isArray(entry[key]) && (entry[key] as unknown[]).every((item) => typeof item === 'string')
      ? (entry[key] as string[])
      : fail(`"${key}" should be a list of text, like ["a", "b"]`);
  // A file in public/ (e.g. "/art/drinks/milk-tea.svg"), checked so a
  // typo doesn't become a broken picture.
  const file = (key: string, path: string | undefined) => {
    if (path === undefined) return undefined;
    if (!path.startsWith('/')) fail(`"${key}" should start with "/" (it's a file in public/)`);
    if (!existsSync(join(process.cwd(), 'public', path))) fail(`"${key}": there's no public${path}`);
    return path;
  };

  const project: Project = {
    id: text('id'),
    order: typeof entry.order === 'number' ? entry.order : fail('"order" should be a number'),
    name: text('name'),
    drink: text('drink'),
    doodle: file('doodle', text('doodle'))!,
    ringColor: /^#[0-9a-f]{6}$/i.test(String(entry.ringColor))
      ? (entry.ringColor as string)
      : fail('"ringColor" should be a hex color like "#2E6B4F"'),
    tags: list('tags'),
    headline: text('headline'),
    description: text('description'),
    image: file('image', maybeText('image')),
    imageAlt: maybeText('imageAlt'),
    ingredients: list('ingredients'),
    method: list('method'),
    serves: text('serves'),
    writeup: maybeText('writeup'),
    status: entry.status === 'served' || entry.status === 'brewing' ? entry.status : fail('"status" should be "served" or "brewing"'),
  };
  if (project.tags.length > 3) fail('"tags" can have at most 3');
  if (project.image && !project.imageAlt) fail('an "image" needs an "imageAlt": a few words on what it shows');
  return project;
}

const entries = raw as Record<string, unknown>[];
export const projects: Project[] = entries.map(check).sort((a, b) => a.order - b.order);

const ids = new Set<string>();
for (const project of projects) {
  if (ids.has(project.id)) throw new Error(`src/data/projects.json: two projects have the id "${project.id}"`);
  ids.add(project.id);
}
