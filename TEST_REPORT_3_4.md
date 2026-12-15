# Quran Reader 3.4 – Test Report

- JavaScript syntax: passed for all project JavaScript files (`node --check`).
- Catalog mock tests: passed (`node tests/catalog-unit-test.js`).
- Iraqi reciter menus: preloaded list avoids live API dependency for Namiq Mustafa (46), Ammar Al-Obaidi murattal (50), Neamah Al-Hassan (114). The limited catalogs display without search.
- Quran assets (`quran.js`, `tanzil.txt`, `amiri.woff2`): byte-for-byte compared against V3.3; unchanged.
- External streaming: NOT live-verified. Way2Quran direct URL is best-effort fallback. Media provider may reject requests or change URLs; test on the deployed GitHub Pages site.
- Source licensing: Way2Quran streams must not be copied or rehosted; attribution is shown by the app. See https://way2quran.com/en/api-terms.
- Website/browser e2e audio tests: not performed in this environment.
