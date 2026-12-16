# Performance maintenance 5.4

This is an incremental performance patch based on V5.3, not a rewrite or a claim of gapless audio.

- UI synchronization throttled from 350ms to 850ms, and suspended when page is hidden.
- On sufficiently buffered connections, the next per-verse MP3 is warmed in a hidden Audio element near the end of the current verse. The application still has one visible audio player.
- Prefetch is disabled on 2G/data-saver connections and for full-surah audio, local files, single verse and repeat.
- Cache-busting version tags added for the modified JavaScript files.

Important: Per-verse remote MP3 files require separate HTTP requests. Truly uninterrupted transitions cannot be guaranteed by preloading, especially with slow networks or providers blocking caching. Full-surah streams generally avoid between-verse gaps. The player does not alter the reciter's identity.

Testing: JavaScript syntax verified. External audio and deployed GitHub playback have NOT been verified here. Test multiple reciters on a published HTTPS site before replacing production.
