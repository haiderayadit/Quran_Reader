# Test report — Quran Reader Web V4.2

Date: 2026-12-15

## Public-site evidence provided by user

- **OK (metadata load)**: Raad Al-Kurdi, Peshawa Qadir Al-Kurdi, Farman Shawani, Akram Al-Alaqmi, Ammar Al-Obaidi, Neamah Al-Hassan.
- **FAILED**: Namiq Mustafa (Way2Quran: `Reader not found`).

These are the user's browser-based audio-metadata results for first listed surahs. **They do not prove all 114/50/46 recordings of any reciter are healthy.**

## Tests performed in this environment

- PASS: Node syntax check for all shipped project JavaScript files.
- PASS: `tests/namiq-v42-test.js`: archive 46 vs playable 0, registered tracks correctly resolved to first-party files, no substitution, invalid numbers excluded, absence of manifest handled, unaffected direct Iraqi source unchanged.
- PASS: `tests/rebuild-unit-test.js`: six-reciter configurations and audio fallback logic with mocked provider data. **Mocked audio URLs are not live media proof**.
- PASS: `tests/site-meta-test.js`: dates, visitor counter configuration, language, rights attribution preserved.
- PASS: Playwright/Chromium UI smoke test via inline scripts: no page JavaScript exceptions, 36 reciter cards in four sections, Namiq dialog displays honest status, no clickable phantom surahs, contrast checked in screenshot `tests/preview_v42.png`.
- PASS: Byte-level SHA-256 comparison for `quran.js`, `tanzil.txt` against V4.1 input; no modifications.
- BLOCKED: Full page localhost/http navigation prevented by `ERR_BLOCKED_BY_ADMINISTRATOR` in this container; inline-script smoke test is not an end-to-end deployment test.
- NOT PERFORMED: Direct streaming from licensed Namiq MP3 files, because those media assets were not provided; no source should be invented.

## Release readiness

A safe **maintenance release** for accurate status reporting, not a completed Namiq recording integration. Test the other six reciters and keep a backup of V4.1 before deployment. When authorized media is added, verify first and last surah, seek, pause, mobile, network, and attribution from the public GitHub Pages URL.
