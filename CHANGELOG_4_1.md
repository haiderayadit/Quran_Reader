# Quran Reader Web V4.1 — Change Log

Date: 2026-12-15

- Add fully localized Gregorian and Umm al-Qura Hijri date display on all app pages (header summary).
- Add local Hijri day offset setting (-2 through +2 days); automatic date refresh and on return from background.
- Add live page visit badge using Hits, activated on the production GitHub Pages origin only. Never invent a number on failure.
- Add responsive layout for date and visits on desktop, tablet and mobile.
- Add dynamically updated footer copyright in the requested owner's name, in Arabic and English.
- Preserve all existing Quran text, tafsir, audio code and reciter logic from V4.0 exactly.
- Restrict third-party counter permissions to images in the CSP; no API secrets, cookies or visitor identifiers in site code.
- Add new automated unit checks and offline browser render test.

Note: visits are page hits rather than unique persons; this metric starts only after deployment.
