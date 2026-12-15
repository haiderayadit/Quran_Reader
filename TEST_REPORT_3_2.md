# Quran Reader 3.2 — Test Report

## Completed

- All JavaScript files passed `node --check`.
- `TEST_CATALOG.js` passed mocked provider tests covering: Mualim Iraqi full-surah URL, Akram's full-surah URL, Way2Quran listed surahs, Way2Quran audio URL, rejection of unavailable surah, MP3Quran metadata and audio URL, Muhammad Hassan full-surah URL.
- SHA-256 hashes for `quran.js`, `tanzil.txt`, `amiri.woff2`, and `surahs.json` match the V3.1 source archive byte-for-byte.
- Checked HTML for dialog IDs, scripts and main reciter gallery.

## Not independently verified

- End-to-end playback in production on GitHub Pages is **NOT** verified: no live repository URL/account was supplied and network restrictions prevented direct provider API/CDN calls from the code environment.
- Chromium headless did not finish loading the local website in the test environment. No passing interactive browser test is claimed.
- Source inventory schema for Ammar and Namiq is defensive but still needs a live test with the current provider API.
- All 114 individual OPUS files were not probed for every Mualim reciter; provider's documented inventory is used.

## Release checklist

1. Preview deploy to a branch/staging URL.
2. Open every Iraqi reciter card and confirm the list appears.
3. Play a confirmed available surah for Raad, Peshawa, Farman, Akram, Ammar, Namiq, Muhammad Hassan and Neamah Al-Hassan.
4. Test pause/resume, previous/next full surah and audio loading error.
5. Test Arabic and English, smartphone and desktop layout.
6. Confirm unchanged reciters and Quran reading still work.
7. Only then update live GitHub Pages.
