# Quran Reader Web V4.1 — Test report

Date: 2026-12-15

## Passed

- `node --check` for all JavaScript modules including `site-meta.js`.
- `node tests/site-meta-test.js`: full Gregorian/Hijri dates, Arabic and English, Hijri +1 day adjustment and persistence, year-linked owner's copyright, no counter increment on local preview, counter endpoint on published origin, success and error states.
- `node tests/rebuild-unit-test.js` and `node tests/catalog-unit-test.js`: original V4.0 Iraqi reciter source manifest/fallback tests.
- HTML checks: all element IDs unique, all linked local scripts exist, CSP `img-src` explicitly permits only the newly added third-party counter domain alongside previous sources.
- Browser rendering via Playwright/Chromium with local HTML/CSS/JS inlined (needed because direct browser navigation is blocked in this environment). Desktop 1330×970 and mobile 390×844; visible complete dates and copyright; **no JavaScript runtime errors**. Screenshots in `tests/`.
- Source preservation: original `quran.js`, `tanzil.txt`, `amiri.woff2`, `reader.js`, `catalog.js`, `web-player.js`, `archive.js`, `gallery.js`, and `features.js` are byte-identical to the V4.0 release.
- Quran hashes: `quran.js` sha256 aa2aefb644d71e30394d1ccd228aed36d47de589d4333adc144bda0346484903; `tanzil.txt` sha256 bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8.

## Not verified / external dependencies

- End-to-end network delivery and increment of the Hits counter on the live deployed GitHub Pages origin: direct navigation to the production site is blocked in this environment. The source, counter endpoint format, and CSP allowlist were verified; please test a visit once deployed.
- Historial page views are not available to recover from the current static hosting setup. Badge counts start on first public request.
- The counter counts page loads (hits), not distinct persons. Same person visiting several times may increase count. It should not be presented as exact human audience.
- Actual remote reciter stream playback and third-party service availability were not re-tested; the entire reciter engine remains unchanged from V4.0.
- The offline screenshot test strips CSP and injects local content to render; production CSP was checked statically, not through a real production origin.
- No direct GitHub commit/push or site deploy was performed.
