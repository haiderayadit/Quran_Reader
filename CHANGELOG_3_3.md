# QuranReader Web 3.3 — GitHub Pages update

- Country-grouped reciter gallery: Iraqi, Egyptian, Saudi, Other.
- Neamah Al-Hassan (`iq.nema`) explicitly displayed within the Iraqi gallery.
- For reciters with fewer than 114 indexed recordings, display all available surahs immediately without a search field.
- Full 114-surah libraries retain the search field.
- Live catalogs remain dependent on external audio providers. Inaccessible catalogs display a retry option rather than fabricated recordings.
- No Quran text, verse numbering, playback source URLs, or user storage schema changed.

## Publish
1. Backup live GitHub repository.
2. Extract zip and upload contents (including index.html) to the GitHub Pages publishing branch root.
3. Test Iraqi reciters in a browser against the deployed URL.
4. Hard refresh or use a private tab if cached scripts appear.
