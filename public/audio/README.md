# Audio files

**Put your generated `.mp3` files here.**

- **Folder:** `public/audio/` (this folder)
- **Format:** MP3 (or WAV)
- **Names:** Use the **exact** filename from the project’s `ASSETS_LIST.md` (e.g. `reading-text-full.mp3`, `zayt.mp3`, `eleven.mp3`).

The app loads audio by id: for each lesson, it requests `/audio/<id>.mp3`. If the file exists, it is played; otherwise the app falls back to browser TTS.
