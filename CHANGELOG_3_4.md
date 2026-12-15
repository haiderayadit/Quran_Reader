# Quran Reader Web V3.4 – resilient Iraqi reciter catalogs

- Replaced fragile live-only catalog lookup for Namiq Mustafa, Ammar Al-Obaidi and Neamah Al-Hassan with bundled inventories sourced from publicly listed catalogs.
- Namiq Mustafa: 46 surahs; Ammar Al-Obaidi: 50 murattal surahs; Neamah Al-Hassan: 114 surahs.
- Reciter list displays without requiring a successful API call.
- Neamah Al-Hassan streams from a documented MP3Quran mirror endpoint (server8.mp3quran.net/namh/).
- Way2Quran tracks resolve first using its public API; fallback constructs a provider-hosted streaming URL when the API is unreachable. Fallback is best effort and not live-verified.
- Quran text files unchanged.

**Notice:** Way2Quran allows streaming/linking with credit, NOT downloading or rehosting. Always test playback on deployed GitHub Pages before releasing to users.
