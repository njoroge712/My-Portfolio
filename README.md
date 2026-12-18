# My Portfolio

Personal portfolio site for John M. Njoroge, a student at African Leadership University. It tells his story as a journey from Kiambu to Kinangop to Kigali, and his mission of bringing digital skills to rural Kenya.

## What's on the page

- **Landing**: full-screen photo that shifts slightly with the pointer. The navbar shows a round profile photo and the full name, stays transparent over the photo, and gets a light blur and a thin bottom edge once you scroll past it.
- **Journey**: six stops along a dotted road that fills in as you scroll. Each stop opens to show the lesson from that part of the story.
- **Mission**: urban vs. rural digital-access figures that count up when they come into view, three expected obstacles with the plan for each, and a typed-out note from a 2031 self.
- **Projects**: cards with filter chips by type. They tilt toward the pointer on hover.
- **Skills**: tap a skill to see where it's used and a 1–5 level.
- **Contact**: email, WhatsApp, LinkedIn and GitHub links. The form opens the visitor's email app with the message filled in.

The theme is black for backgrounds and shadows, grey for edges and accents, and light blue for buttons.

## Structure

```
index.html        page markup only; loads the files below
Styles/
  base.css        colours, fonts, reset and shared components
  panorama.css    panoramic scroll layout
  nav.css         navbar and scroll progress bar
  hero.css        landing photo
  journey.css     road and stops
  mission.css     stats, obstacles, 2031 note
  projects.css    filter chips and cards
  skills.css      skill cloud and detail panel
  contact.css     form, contact links, footer
scripts/
  core.js         shared helpers; must load first
  data.js         project and skill content
  nav.js          mobile menu
  hero.js         photo pointer effect
  scroll.js       panoramic scroll engine, progress bar, active nav link
  journey.js      open and close lessons
  reveal.js       fade sections in as they appear
  mission.js      count-up, obstacles, typewriter note
  projects.js     filters and project cards
  skills.js       skill cloud and detail panel
  contact.js      mailto form and footer year
assets/
  hero.jpg        landing photo
  avatar.jpg      navbar profile photo
```

Each section has its own CSS and JS file, so a change to one section stays in one place. Script order in `index.html` matters: `core.js` and `data.js` come before the rest.

## Editing content

Projects and skills live in `scripts/data.js`. Add an object to `PROJECTS` (title, type, blurb, stack, colour, mark) or to `SKILLS` (name, group, level 1–5, note) and the page builds the cards, filters and skill buttons from it. Journey stops, mission text and contact details are written directly in `index.html`.

## Panoramic scroll

Modelled on the Panoramic Framer template. Scrolling down slides each section in from the right as four fanned strips that lock together, while the section underneath darkens. Sections taller than the screen scroll up inside their panel before the next one arrives. The settings are the `DESKTOP` and `PHONE` objects at the top of the engine in `scripts/scroll.js`: strip spread, scroll length per slide, and glide. Visitors who prefer reduced motion get a normal vertical page.

## Running locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Status

The layout and story sections are done. The project cards and skills in `scripts/data.js` are still sample content and will be replaced with real work over time.
