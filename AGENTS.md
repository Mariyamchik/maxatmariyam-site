# AGENTS.md

## Scope
Static personal website of Maxat Mariyam (KBTU, Information Systems). Languages: kk (default), ru, en. Hosting: InfinityFree, HTTPS, no server secrets.

## Commands
- Serve: `python3 -m http.server 8000`
- Language consistency: `node tools/check-i18n.js` (must print OK).
- Manual verification: see README "Run and check".

## Conventions
- All visible text lives in `js/i18n.js` with identical keys and array lengths in kk, ru and en. Never hardcode text in HTML or `app.js`.
- Semantic HTML5, one `h1` per page, visible focus, alt text for every image (from `galAlts` and `altProfile`), `prefers-reduced-motion` respected.
- No inline scripts or styles (Content-Security-Policy). Use `textContent`; `innerHTML` only for static strings. No external scripts, no inline secrets, no browser-only secrets.
- Do not publish phone, home address, grades, documents or identifiers. Do not invent awards, certificates or facts.
- Photos only with ownership or permission; consent for other people shown.
- No lorem ipsum, no unused code or packages. Files are UTF-8.

## Acceptance criteria
1. Five pages work on desktop and mobile with no horizontal scroll at 360 px.
2. Language switch on every page updates `lang`, title, description, nav, content and validation messages; kk is the default.
3. Filters, tabs, expandable cards and lightbox work with mouse and keyboard.
4. Contact form shows localized errors, a live character counter and a message preview; sends nothing to any server.
5. Missing photos never show broken images; no console errors; Lighthouse accessibility of at least 90.
6. Live site works over HTTPS with correct Kazakh/Cyrillic rendering.
