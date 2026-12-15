# Quran Reader Web 4.0 — 2026-12-15

## Fixed
- Critical `Content-Security-Policy` omissions which blocked Way2Quran and MP3Quran audio and APIs.
- Unverified/fabricated URL fallback under the previous audio resolver.
- Broken direct Iraqi reciter links to `cdn.mualim.app` in previous versions.
- Partial reciter lists no longer require API connectivity before being displayed.
- Limited-recitation reader dropdown now disables unrecorded surahs.

## Rebuilt
- `catalog.js`: static per-reader recording lists; trusted hosts; API-based media resolution; fallback sources tied to same reciter.
- `web-player.js`: browser-native audio controls; real media error handling; retry next source; user gesture recovery.
- Gallery source attributions and optional photo loading.
- Added diagnostics webpage for hosted, real-network checks.
- A new smoke test which exercises the seven Iraqi reciters against simulated providers.

## Preserved
- Quran text and all previously existing local reading features.
- Existing Arabic/English interface, bookmarks, tafsir and navigation.
