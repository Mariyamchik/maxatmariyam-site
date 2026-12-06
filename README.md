# Maxat Mariyam: personal website (TSIS #01)

Static multilingual personal site (kk default, ru, en) for InfinityFree. No build step, no dependencies, no secrets.

## Live site
https://mariyam.freedev.app

## Structure
- `index.html`, `education.html`, `projects.html`, `gallery.html`, `contact.html`: page shells (no visible text; texts come from `js/i18n.js`).
- `js/i18n.js`: all texts in kk/ru/en (identical keys) plus `SITE` settings. **Edit texts here.**
- `js/app.js`: header/nav, language and theme switchers, card/tab/filter rendering, scroll reveal, gallery lightbox, contact form.
- `css/style.css`: pastel purple/blue/turquoise light and dark themes, responsive grid.
- `images/`: your photos (see `images/README.txt` for exact file names).
- `js/boot.js`: tiny script run before paint (JS flag, saved theme); external so the Content-Security-Policy needs no inline scripts.
- `tools/check-i18n.js`: consistency check for the three languages.
- `diagrams/`: editable Mermaid sources of the UML diagrams (sequence and component).
- `LICENSE`: MIT license (photos in `images/` are personal and are not licensed for reuse).

## Features
Language switcher on every page (`<html lang>`, title, description, nav, content, validation messages), light/dark theme, scroll-reveal animation, expandable cards, skill tabs, project/subject/photo filters, accessible lightbox, live form validation with a message preview, scroll-progress bar, back-to-top button, language corner (Korean and Turkish phrases), swipe in the lightbox, drifting background glow and an emoji-free SVG favicon.

## Language mechanism
Order: `?lang=` parameter, then `localStorage`, then default `kk`.

## Design decisions and trade-offs
1. **Client-side i18n from one JS dictionary**: texts are easy to review; but content needs JavaScript (a `noscript` notice is shown) and search engines see little text.
2. **Shell and cards rendered by JS from data**: no duplicated markup, one place to edit content; the same JavaScript dependency.
3. **Contact without a server**: validation in the browser, then a `mailto:` draft (if `SITE.email` is set) plus a copyable message; no keys, no spam-prone endpoint, but depends on the visitor's mail app.

## Settings to fill in (js/i18n.js, `SITE`)
- `email`: your public contact email. If empty, the address row is hidden and the form only shows a copyable message.
- `github` and `linkedin`: your profile URLs (https only). Empty ones are hidden.

Defaults are intentionally empty: a fake address such as name@example.com would publish a dead contact and a visible placeholder.

## Photos
Put your own photos in `images/` (names in `images/README.txt`). Captions and alt texts are `galCaps`, `galAlts` and `altProfile` in `js/i18n.js`: edit them to describe what each photo shows. Missing files show a neutral tile and a hint. Publish only your own photos or those you have permission to use, and get consent from every other person shown.

## Run and check
- Consistency: `node tools/check-i18n.js`
- Run locally: open `index.html`, or `python3 -m http.server 8000` and visit http://localhost:8000
- Check: all 5 pages in kk/ru/en at 360 px and 1280 px; light and dark theme; filters, tabs, cards; lightbox with keyboard; form with invalid and valid data; Lighthouse accessibility; validator.w3.org.

## Pre-upload checklist for InfinityFree
- [ ] `SITE.email` / `SITE.github` set or intentionally left empty
- [ ] Photos added, captions and alt texts match them, consent obtained for other people
- [ ] Texts in kk/ru/en proofread; every fact is true; no invented awards
- [ ] No phone, address, grades, documents or IDs anywhere
- [ ] Upload the folder contents (not the folder itself) into `htdocs`; `index.html` in its root; delete the default hosting page
- [ ] Opens via `https://`; Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) render correctly
- [ ] Every page on the live URL: language switch, navigation, gallery, form, mobile layout
- [ ] Source backed up in a repository; commit/tag, URL and screenshots recorded

## Security notes
- Every page has a Content-Security-Policy meta tag (scripts and styles only from this site, no inline scripts, no form posting). If InfinityFree ever injects its own script and something stops working, remove that one `<meta http-equiv="Content-Security-Policy">` line.
- User input is written only with `textContent` or URL-encoded into a `mailto:` link; profile links must start with `https://`.
- HTTPS: use the https:// address of your subdomain; there are no external resources, so no mixed content.

## Diagrams
Editable Mermaid sources are in `diagrams/*.mmd`; rendered pictures are `diagrams/*.png` and `.svg`.

![Sequence diagram: page load, language switch, contact form](diagrams/sequence-language-and-form.png)

![Component diagram](diagrams/component-architecture.png)
