/**
 * Live TTS via backend /api/tts (Google Translate) with Cache Storage.
 * Use when backend is available; audio.ts falls back to browser TTS if this fails.
 */

import { stopAudio, stripEmojiForTTS } from '@/utils/audio';

const CACHE_NAME = 'tts-audio-v1';

/** Build TTS URL with correct query: ?lang=ar&text=... (only values encoded, not & or =) */
function getTtsUrl(text: string, lang: string): string {
  const params = new URLSearchParams({ lang, text });
  return `/api/tts?${params.toString()}`;
}

/**
 * Speak text using backend TTS (Google Translate). Caches response in Cache Storage.
 * Stops any current playback before starting. Registers audio with audio module so stopAudio() works.
 * Strips emoji from text before sending to the API.
 */
export async function speakTTS(
  text: string,
  lang: string = 'ar',
  setCurrentAudio: (a: HTMLAudioElement | null) => void
): Promise<void> {
  const t = stripEmojiForTTS(typeof text === 'string' ? text.trim() : '');
  if (!t) return;

  stopAudio();

  const url = getTtsUrl(t, lang);
  let resp: Response | undefined;

  if ('caches' in window) {
    const cache = await caches.open(CACHE_NAME);
    resp = await cache.match(url);
    if (!resp) {
      resp = await fetch(url);
      if (!resp.ok) throw new Error('TTS failed');
      await cache.put(url, resp.clone());
    }
  } else {
    resp = await fetch(url);
    if (!resp.ok) throw new Error('TTS failed');
  }

  if (!resp) throw new Error('TTS failed');
  const blob = await resp.blob();
  const audioUrl = URL.createObjectURL(blob);
  const audio = new Audio(audioUrl);

  setCurrentAudio(audio);
  audio.onended = () => {
    setCurrentAudio(null);
    URL.revokeObjectURL(audioUrl);
  };
  audio.onerror = () => {
    setCurrentAudio(null);
    URL.revokeObjectURL(audioUrl);
  };

  await audio.play();
}

/**
 * Preload TTS for given texts so they are in cache when user clicks "استمع".
 * Call early (e.g. on app load or when entering a lesson). Fire-and-forget.
 */
export function preloadTTS(texts: string[], lang: string = 'ar'): void {
  if (!texts?.length) return;
  texts.forEach((t) => {
    const url = getTtsUrl(stripEmojiForTTS(t.trim()), lang);
    fetch(url).catch(() => {});
  });
}

/**
 * Preload TTS only when backend /api/tts is available (avoids 404 spam when server is off).
 * Runs after a short delay so the app loads first.
 */
export function preloadTTSWhenReady(texts: string[], lang: string = 'ar'): void {
  if (!texts?.length) return;
  const run = async () => {
    try {
      const probe = await fetch(getTtsUrl('ا', 'ar'));
      // 200 = ok, 400 = bad request, 502 = Google failed — backend is up
      if (probe.status === 404) return;
      preloadTTS(texts, lang);
    } catch {
      // Network error: backend not running, skip preload
    }
  };
  setTimeout(run, 500);
}
