# Quran Reader V4.1 — GitHub Pages update

## Destination

Repository: https://github.com/haiderayadit/Quran_Reader
Published site: https://haiderayadit.github.io/Quran_Reader/

## Deployment

1. Save a backup or create a test branch of the current repository.
2. Unzip the package.
3. Upload the **contents** of the package to the GitHub Pages publication root. Check that `index.html`, `style.css`, `site-meta.js`, `quran.js`, `catalog.js`, and all other files remain in the same root paths.
4. Commit the changes; wait for the Pages deployment job to complete.
5. Open the site with `Ctrl+F5`, or use an incognito window.
6. Confirm complete Gregorian and Hijri dates at the top of the site. Go to More and change the Hijri offset, then restore zero.
7. Confirm the live external visits badge on the hosted domain. It shows total **page hits since activation**, not historical totals or unique people.
8. Confirm copyright in the footer: `© [year] حيدر النقاش — جميع الحقوق محفوظة`.
9. Try listening with Iraqi reciters, search, bookmarks and mushaf browsing to catch regressions.

## Visitor counter details

- Provider: https://hits.sh (privacy policy: https://hits.sh/privacy/).
- The browser loads `https://hits.sh/haiderayadit.github.io/Quran_Reader.svg` with styling and a unique cache-busting query per page load. This counts a fresh page view.
- No API key, database, server, or sign-up is needed.
- The badge appears only on `haiderayadit.github.io/Quran_Reader`; local preview intentionally does not alter public statistics.
- External service/browser ad-blockers can stop the badge. A text error is displayed instead of a fictitious value.
- Public statistics: https://hits.sh/haiderayadit.github.io/Quran_Reader/
- If the domain/path changes, update `config` in `site-meta.js` and the counter badge target (and confirm the CSP `img-src` rule).

## Date behavior

- All website users see dates in their own device time zone.
- Hijri day comes from the browser's `islamic-umalqura` calendar, falls back to `islamic-civil` where required, and can be adjusted locally by -2 to +2 days.
- In some regions, published Hijri dates differ according to local moon-sighting authorities; this site does not claim to be an official announcement.

## Copyright and third-party content

The requested copyright line refers to original website implementation and design. Original licenses/attributions for Quran text, recitations, font and tafsir remain intact; see `COPYRIGHT_NOTICE.md`.

## Live verification limitation

The local testing environment could render the app with bundled assets and test behavior, but direct external navigation to GitHub Pages was blocked, so the live counter request must be verified on your public site after deploying.
