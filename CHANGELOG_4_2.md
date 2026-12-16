# Quran Reader Web V4.2 — Diagnostic-driven Namiq fix

Date: 2026-12-15

## Report from public site (user-supplied)

6 of the 7 Iraqi reciters could load Surah 001, while **Namiq Mustafa failed**:

`نامق مصطفى : FAILED : way: Reader not found on Way2Quran`

This is a **catalog/identity failure**, not evidence that every Iraqi reciter is broken. A published 46-surah list is not a tested list of streaming URLs.

## Changes

1. Removed the unconfirmed `namiq-mustafa` Way2Quran audio route for Namiq. Never auto-substitute another reciter.
2. Introduced a first-party audio manifest `namiq-audio.json` and optional `audio/namiq/{surah-number}.mp3` files. The manifest initially contains zero playable tracks because no licensed audio files were supplied.
3. The Namiq dialog only shows tracks registered for playback; otherwise displays a clear, legible explanation without sending visitors to another site.
4. Diagnostic screen labels Namiq `UNCONFIGURED` until an authorized recording is registered. It does not pretend an indexed surah is a playable file.
5. `tools/prepare_namiq.py` helps a maintainer validate and register approved MP3 recordings matching the numbered surahs. Requires explicit permission confirmation.
6. Preserved the other six Iraqi reciters' source configuration, the Qur'an text, the Hijri/Gregorian dates, the visit counter and the copyright notice.

## Important limits

**Namiq playback is NOT fixed for the public until valid, authorized recordings are provided.** Hosting/storage permissions and bandwidth are outside this patch. The 46-surah index can be verified at https://etilawa.com/reciters/namiq-mustafa/ but this page does not establish permission to redistribute its audio. Way2Quran terms explicitly prohibit downloading/re-hosting its streams.

Test reports: `TEST_REPORT_4_2.md`. Other changes in `CHANGELOG_4_1.md` etc.
