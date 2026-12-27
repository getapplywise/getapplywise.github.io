# ApplyWise website

The public showcase page: hero, scroll story, features, privacy, early access and FAQ.
Plain HTML, CSS and JavaScript modules: no build step, no dependencies, no trackers, no outside requests.

## Files

| File | What it does |
|---|---|
| `index.html` | Page structure and all visible text (the text is reviewed in `COPY.md`) |
| `css/tokens.css` | Every colour, radius, shadow, font and timing. **Change the theme here only.** |
| `css/base.css` | Reset, typography, buttons, focus styles, scroll-reveal motion |
| `css/sections.css` | Header, hero, features, privacy, early access, FAQ, footer |
| `css/story.css` | The scroll story and its product mock-ups (`sc-` classes) |
| `js/config.js` | Settings: the early-access form link |
| `js/main.js` | Entry point: wires everything up |
| `js/dom.js` | Small helpers: element builder, abortable `sleep`, typing effects |
| `js/reveal.js` | Fades sections in as they scroll into view |
| `js/hero.js` | The hero's looping mock-up (runs only while visible) |
| `js/story.js` | Scroll story controller: which step is active, plays its scene, scales the stage |
| `js/scenes.js` | The five scenes (sample data only) |
| `icon.svg` | Logo and favicon |
| `COPY.md` | All page text with alternatives, for review |

## Standards kept

- **Accessible:** semantic landmarks and headings, skip link, visible focus, keyboard-usable FAQ,
  decorative animations hidden from screen readers, and `prefers-reduced-motion` respected
  (animations show their finished state).
- **Secure:** strict Content-Security-Policy (only this site's own files; no inline scripts), no cookies,
  no analytics, no forms posting anywhere. The sign-up is an external Google Form link.
- **Performant:** no frameworks or web fonts; animations pause when off screen; scenes stop when you
  scroll away.
- **Honest:** every claim matches what the extension does today; the demo uses sample data.

## Change things

- **Theme colours:** `css/tokens.css`.
- **Sign-up form:** put the Google Form link in `js/config.js` (`formUrl`).
- **Text:** `index.html` (and keep `COPY.md` in step).
- **A story step:** the step's text in `index.html` and its scene in `js/scenes.js` (same order).

## Preview locally

Serve this folder with any static server (ES modules don't load from `file://`), for example
`npx serve site` or `python -m http.server -d site 5180`, then open http://localhost:5180.

## Deploy

Published at https://getapplywise.github.io from the `getapplywise/getapplywise.github.io` repository
(GitHub Pages, `main` branch), which holds only this folder's public files (not `COPY.md` or `FORM-QUESTIONS.md`).
