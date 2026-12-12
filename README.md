# ترتيل المصحف — Quran Reader Web 3.0

Static HTML/CSS/JavaScript website. No backend or build step.

## GitHub Pages
1. Create a repository and upload the contents of this folder (index.html at repository root).
2. Settings > Pages > Build and deployment > Deploy from a branch > main / (root) > Save.
3. Open the published HTTPS address. Enable HTTPS if offered.

## Sources and limitations
- Quran text and font are unchanged from V2.5; see tanzil.txt and amiri-OFL.txt.
- Verse audio: EveryAyah (https://everyayah.com/data/), Islamic Network, and Mualim. New EveryAyah folder names checked against the public directory; live audio and complete coverage not tested. Audio rights remain with their owners; verify permission for public streaming/linking and attribution before release. No recordings redistributed here.
- Tafsir: spa5k/tafsir_api via jsDelivr; network access required.
- Namiq Mustafa and Ammar Al-Obaidi: external archive links and optional local recording player, not synchronized per-ayah sources. No fabricated timing.
- Reading works with bundled data; online audio and tafsir require connectivity. Offline audio download and native Android Auto are not supported.
- Browser data is origin-specific; export/import supported data before migrating to GitHub Pages.
- JavaScript syntax checked; browser and live streaming tests are still needed before publishing.

### 3.1
Full-surah options for Ammar Al-Obaidi and Namiq Mustafa use the Way2Quran public API (runtime lookup, no rehosting). Namiq availability on that API is unverified; the listed surahs are from eTilawa. If lookup fails, the app reports an error rather than playing another reciter. No ayah synchronization for full recordings. Gallery retrieves matching reciter photos at runtime, with a neutral icon when unavailable. Live API and photos were not tested in this environment. Source credit is shown in the gallery. Review source terms before public deployment.
