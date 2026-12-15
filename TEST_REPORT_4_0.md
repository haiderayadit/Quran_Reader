# Quran Reader 4.0 — Engineering Test Report

Date: 2026-12-15

## Verified (in local engineering environment)

- `node --check` on all application JavaScript modules.
- Unit tests for static manifest, partial surah lists, exact reciter-name matching, direct MP3Quran URL building, Way2Quran API URL parsing and MP3Quran v3 fallback.
- Playwright/Chromium browser interactive UI (HTML injected into the page because outbound navigation is restricted in the execution environment; external hosts mocked by route fulfillment):
  - 7 Iraqi reciter cards available in Iraqi category.
  - Namiq Mustafa exactly 46 displayed surahs, without search.
  - Ammar Al-Obaidi exactly 50 displayed surahs, without search.
  - Neamah Al-Hassan 114 displayed surahs.
  - Playback source selections match selected reciter. No substitutions.
  - Server6 MP3Quran 404 triggers a same-reader fallback to Way2Quran.
  - Manual surah dropdown disables unrecorded titles.
  - No JavaScript runtime errors in the tested flows.
- Retained original Quran data bytes and checked SHA-256 (below).

## Unverified / limitations

- LIVE playback from the real mp3quran.net / way2quran.com servers: the current container cannot resolve those hosts, and browser navigation to the live website is restricted.
- End-to-end Content Security Policy enforcement on GitHub Pages origin: we statically audited the CSP domain allowlist, but Playwright test required stripping CSP for script injection.
- Actual long-duration audio buffering, mobile device playback, Bluetooth/audio background control and all files for every reciter: not tested in this environment.
- No commits or releases were made to the user's GitHub repository. This is a ZIP for user review and deployment.

## Quran original integrity

- quran.js: aa2aefb644d71e30394d1ccd228aed36d47de589d4333adc144bda0346484903
- tanzil.txt: bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8

Same data bytes as bundled in the user's QuranReader Web 3.1 and earlier source package.

## Live test after deploying to GitHub Pages

1. Open `/diagnostics.html` on hosted site.
2. Press Start Test and allow a metadata-only stream check for each Iraqi reciter.
3. Copy all failed source reports; check for HTTP 403, 404, 429, CSP blocked, media unsupported, or timeout.
4. Verify at least Al-Fatihah and one long surah per reciter in the main UI.
5. Use private/incognito browsing to avoid stale scripts; then publish to the production branch only after it passes.
