# Namiq Mustafa: Audio files (optional)

No recordings are bundled. To publish recordings, first verify identity and the license/permission for public streaming.

If you have permission, place each MP3 as `001.mp3`, `002.mp3`, ..., matching the actual surah number, *not* its position in the 46-item list.

Use `python tools/prepare_namiq.py /path/to/authorized/mp3/files --source-name "..." --source-url "https://..."` to validate and register files.

GitHub Pages is not a streaming CDN and large audio archives can exceed its quotas. You may need a licensed external host and a different audio-provider implementation for heavy traffic. Do not copy files from Way2Quran: their terms permit streaming only from their own servers.
