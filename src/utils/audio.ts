/**
 * Audio utility functions.
 * Plays files from public/audio/; falls back to Arabic TTS with tashkeel.
 */

let currentAudio: HTMLAudioElement | null = null;
let cachedArabicVoice: SpeechSynthesisVoice | null = null;

/** Arabic tashkeel map: unvocalized -> vocalized for correct pronunciation (Google/browser TTS). */
const TASHKEEL_MAP: Record<string, string> = {
  // Letters/syllables
  'ز': 'زِ',
  'زَ': 'زَ', 'زُ': 'زُ', 'زِ': 'زِ', 'زا': 'زا', 'زو': 'زو', 'زي': 'زي',
  'زًا': 'زًا', 'زٌ': 'زٌ', 'زٍ': 'زٍ',
  // Zay lesson
  'زيت': 'زيتٌ', 'منزل': 'مَنزِلٌ', 'الخبز': 'الخُبْزُ', 'قرد': 'قِرْد', 'زهرة': 'زَهْرَة',
  'غزالة': 'غَزَالَة', 'أرنب': 'أَرْنَب', 'تلفاز': 'تِلْفَاز', 'ميزان': 'مِيزَان',
  'حلزون': 'حَلَزُون', 'موز': 'مَوْز', 'زرافة': 'زَرَافَة', 'مزمار': 'مِزْمَار',
  'زينة': 'زِينَة', 'خزانة': 'خِزَانَة', 'كنز': 'كَنْز', 'جزر': 'جَزَر',
  // Numbers 1–19
  'واحد': 'وَاحِد', 'اثنان': 'اثْنَان', 'اثنين': 'اثْنَيْن', 'ثلاثة': 'ثَلَاثَة',
  'أربعة': 'أَرْبَعَة', 'خمسة': 'خَمْسَة', 'ستة': 'سِتَّة', 'سبعة': 'سَبْعَة',
  'ثمانية': 'ثَمَانِيَة', 'تسعة': 'تِسْعَة', 'عشر': 'عَشْر',
  'أحد عشر': 'أَحَدَ عَشَر', 'اثنا عشر': 'اثْنَا عَشَر', 'ثلاثة عشر': 'ثَلَاثَةَ عَشَر',
  'أربعة عشر': 'أَرْبَعَةَ عَشَر', 'خمسة عشر': 'خَمْسَةَ عَشَر', 'ستة عشر': 'سِتَّةَ عَشَر',
  'سبعة عشر': 'سَبْعَةَ عَشَر', 'ثمانية عشر': 'ثَمَانِيَةَ عَشَر', 'تسعة عشر': 'تِسْعَةَ عَشَر',
  // Comparison
  'أخف': 'أَخَفّ', 'أثقل': 'أَثْقَل', 'خفيف': 'خَفِيف', 'ثقيل': 'ثَقِيل',
  'ريشة': 'رِيشَة', 'حجر': 'حَجَر', 'كتاب': 'كِتَاب', 'بالون': 'بَالُون',
  'تفاحة': 'تَفَّاحَة', 'بطيخ': 'بَطِّيخ',
  // Animals / nutrition
  'أسد': 'أَسَد', 'بقرة': 'بَقَرَة', 'طائر': 'طَائِر', 'حيوانات': 'حَيَوَانَات',
  'لحم': 'لَحْم', 'جزر': 'جَزَر', 'عشب': 'عُشْب', 'حبوب': 'حُبُوب',
  // Addition / math
  'الجمع': 'الجَمْع', 'جمع': 'جَمْع', 'عددين': 'عَدَدَيْن', 'معاً': 'مَعاً',
  'زائد': 'زَائِد', 'يساوي': 'يُسَاوِي', 'مجموع': 'مَجْمُوع',
  'واحد زائد واحد': 'وَاحِد زَائِد وَاحِد', 'اثنان زائد اثنان': 'اثْنَان زَائِد اثْنَان',
  'ثلاثة زائد واحد': 'ثَلَاثَة زَائِد وَاحِد', 'واحد زائد ثلاثة': 'وَاحِد زَائِد ثَلَاثَة',
  'اثنان زائد ثلاثة': 'اثْنَان زَائِد ثَلَاثَة', 'أربعة زائد واحد': 'أَرْبَعَة زَائِد وَاحِد',
  'ثلاثة زائد اثنان': 'ثَلَاثَة زَائِد اثْنَان', 'واحد زائد أربعة': 'وَاحِد زَائِد أَرْبَعَة',
  // Character names (zay lesson)
  'رمزي': 'رَمْزِي', 'زينب': 'زَيْنَب', 'العم حمزة': 'العَمّ حَمْزَة', 'حمزة': 'حَمْزَة',
  // Feedback / praise
  'أحسنت': 'أَحْسَنْتَ', 'أحسنت!': 'أَحْسَنْتَ', 'ممتاز': 'مُمْتَاز', 'ممتاز!': 'مُمْتَاز',
  'رائع': 'رَائِع', 'رائع!': 'رَائِع',
  // Common phrases
  'طفل صغير': 'طِفْل صَغِير', 'طفل كبير': 'طِفْل كَبِير', 'شاب': 'شَاب', 'كبير': 'كَبِير',
  'عد': 'عُد', 'اكتشف': 'اكتَشِف', 'كم': 'كَم', 'تفاحة': 'تَفَّاحَة', 'كرة': 'كُرَة', 'نجمة': 'نَجْمَة',
  'قطة': 'قِطَّة', 'كلب': 'كَلْب', 'كرات': 'كُرَات', 'نجوم': 'نُجُوم',
};

/**
 * Strip emoji and other symbols from text before sending to TTS/translation API.
 * Keeps Arabic letters, numbers, spaces, and common punctuation.
 */
export function stripEmojiForTTS(text: string): string {
  if (typeof text !== 'string') return '';
  return text
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Replace ASCII digits and + = so TTS speaks full Arabic (e.g. "1 + 1 = 2" → "واحد زائد واحد يساوي اثنين"). */
function replaceNumbersAndSymbolsForTTS(text: string): string {
  const digits: Record<string, string> = {
    '0': 'صِفْر', '1': 'وَاحِد', '2': 'اثْنَان', '3': 'ثَلَاثَة', '4': 'أَرْبَعَة',
    '5': 'خَمْسَة', '6': 'سِتَّة', '7': 'سَبْعَة', '8': 'ثَمَانِيَة', '9': 'تِسْعَة',
  };
  let out = text.trim();
  out = out.replace(/\+/g, ' زَائِد ');
  out = out.replace(/\=/g, ' يُسَاوِي ');
  out = out.replace(/\s+/g, ' ').trim();
  for (const [num, ar] of Object.entries(digits)) {
    out = out.replace(new RegExp(num, 'g'), ar);
  }
  return out;
}

/** Apply tashkeel: replace known phrases/words with vocalized form for better TTS. */
function applyTashkeel(text: string): string {
  if (!text || typeof text !== 'string') return text;
  let out = text.trim();
  out = replaceNumbersAndSymbolsForTTS(out);
  const entries = Object.entries(TASHKEEL_MAP).sort((a, b) => b[0].length - a[0].length);
  for (const [unvoc, voc] of entries) {
    const re = new RegExp(unvoc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    out = out.replace(re, voc);
  }
  return out;
}

const VOICE_TIMEOUT_MS = 600;

/** Get first available Arabic voice. Resolves with null after timeout so TTS never hangs. */
function getArabicVoice(): Promise<SpeechSynthesisVoice | null> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve(null);
      return;
    }
    const synth = window.speechSynthesis;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const pick = (): SpeechSynthesisVoice | null => {
      const voices = synth.getVoices();
      const ar =
        voices.find((v) => v.lang.startsWith('ar') && (v.name.includes('Google') || v.name.includes('Microsoft'))) ??
        voices.find((v) => v.lang.startsWith('ar'));
      if (ar) {
        cachedArabicVoice = ar;
        return ar;
      }
      return null;
    };
    const done = (voice: SpeechSynthesisVoice | null) => {
      if (timer != null) clearTimeout(timer);
      resolve(voice);
    };

    if (cachedArabicVoice) {
      done(cachedArabicVoice);
      return;
    }
    const found = pick();
    if (found) {
      done(found);
      return;
    }
    timer = setTimeout(() => done(pick()), VOICE_TIMEOUT_MS);
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = () => {
        const voice = pick();
        synth.onvoiceschanged = null;
        done(voice ?? null);
      };
    } else {
      done(null);
    }
  });
}

/** Call early (e.g. on app load or first click) so Arabic voice is ready. */
export function initArabicVoice(): void {
  if ('speechSynthesis' in window) {
    getArabicVoice();
  }
}

/**
 * Speak Arabic text using browser TTS.
 * Must be called directly from a user click so speak() runs in the same gesture.
 * Tries ar-SA first; if synthesis fails, rejects so caller can handle.
 */
export const speakArabic = (text: string): Promise<void> => {
  const t = typeof text === 'string' ? text.trim() : '';
  if (!t) return Promise.resolve();
  if (!('speechSynthesis' in window)) return Promise.reject(new Error('Speech synthesis not supported'));

  const normalized = applyTashkeel(t);
  const synth = window.speechSynthesis;

  const speakWith = (lang: string, voice: SpeechSynthesisVoice | null): Promise<void> =>
    new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(normalized);
      utterance.lang = lang;
      if (voice) utterance.voice = voice;
      utterance.rate = 0.85;
      utterance.pitch = 1.1;
      utterance.onend = () => resolve();
      utterance.onerror = (e) => reject(new Error(String((e as SpeechSynthesisErrorEvent).error ?? 'synthesis failed')));
      try {
        synth.speak(utterance);
      } catch (err) {
        reject(err);
      }
    });

  const voice = cachedArabicVoice;
  const lang = voice?.lang ?? 'ar-SA';
  getArabicVoice(); // preload for next time

  return speakWith(lang, voice).catch((firstErr) => {
    synth.cancel();
    if (lang === 'ar-SA') {
      return speakWith('ar', null);
    }
    return Promise.reject(firstErr);
  });
};

/** Max length per chunk for Google Translate TTS (avoids 414 / long URL issues). */
const GOOGLE_TTS_CHUNK_LEN = 180;

/**
 * Play Arabic (or other) text using Google Translate TTS URL.
 * Used as primary for "listen" when user wants Google-generated sounds.
 * Splits long text into chunks and plays in sequence.
 */
export const playGoogleTts = (text: string, lang: string = 'ar'): Promise<void> => {
  const t = typeof text === 'string' ? text.trim() : '';
  if (!t) return Promise.resolve();

  const tl = lang.startsWith('ar') ? 'ar' : lang.slice(0, 2);
  const chunks: string[] = [];
  for (let i = 0; i < t.length; i += GOOGLE_TTS_CHUNK_LEN) {
    chunks.push(t.slice(i, i + GOOGLE_TTS_CHUNK_LEN));
  }

  const playChunk = (index: number): Promise<void> => {
    if (index >= chunks.length) return Promise.resolve();
    const q = encodeURIComponent(chunks[index]);
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${tl}&client=tw-ob&q=${q}`;
    return new Promise((resolve, reject) => {
      stopAudio();
      const audio = new Audio(url);
      currentAudio = audio;
      audio.volume = 1;
      audio.onended = () => {
        currentAudio = null;
        playChunk(index + 1).then(resolve).catch(reject);
      };
      audio.onerror = () => {
        currentAudio = null;
        reject(new Error('Google TTS playback failed'));
      };
      audio.play().catch(reject);
    });
  };

  return playChunk(0);
};

/** Legacy name: Arabic TTS with tashkeel. Tries backend /api/tts (Google Translate + cache) first, then browser. */
export const ttsPlaceholder = async (text: string, lang: string = 'ar'): Promise<void> => {
  if (lang.startsWith('ar')) {
    try {
      const { speakTTS } = await import('@/lib/tts');
      const normalized = applyTashkeel(stripEmojiForTTS(text));
      await speakTTS(normalized, 'ar', (a) => {
        currentAudio = a;
      });
      return;
    } catch {
      // API unavailable or failed -> browser Web Speech API
    }
    try {
      return await speakArabic(text);
    } catch {
      // ignore
    }
    return;
  }
  return new Promise((resolve, reject) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.7;
      utterance.pitch = 1.2;
      utterance.onend = () => resolve();
      utterance.onerror = (e) => reject(e);
      window.speechSynthesis.speak(utterance);
    } else {
      resolve();
    }
  });
};

export const stopAudio = (): void => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

/**
 * Returns the full URL for an audio file by id so it works from any route and origin.
 */
export function getAudioUrl(audioId: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const path = base.endsWith('/') ? `${base}audio/` : `${base}/audio/`;
  const relative = `${path}${encodeURIComponent(audioId)}.mp3`;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return new URL(relative, window.location.origin).href;
  }
  return relative;
}

/**
 * Play audio file by URL. Call this from a user gesture; play() must run in same tick.
 */
export const playAudioFile = (audioUrl: string): Promise<void> => {
  stopAudio();
  return new Promise((resolve, reject) => {
    const audio = new Audio(audioUrl);
    currentAudio = audio;
    audio.volume = 1;
    audio.onended = () => {
      currentAudio = null;
      resolve();
    };
    audio.onerror = (e) => {
      currentAudio = null;
      reject(new Error('Audio playback failed'));
    };
    const p = audio.play();
    if (p !== undefined) {
      p.catch(reject);
    }
  });
};

/**
 * Play audio by id: tries file first; on failure falls back to TTS.
 * Must be called from a user gesture; play() is triggered immediately so browsers allow it.
 */
export const playAudioByIdOrTts = async (audioId: string, lang: string = 'ar'): Promise<void> => {
  const url = getAudioUrl(audioId);
  try {
    await playAudioFile(url);
  } catch {
    stopAudio();
    await ttsPlaceholder(audioId, lang);
  }
};

export interface RecordAudioResult {
  promise: Promise<Blob>;
  stop: () => void;
}

/** Start recording. Call stop() when the user is done; promise resolves with the blob. */
export const recordAudio = (): RecordAudioResult => {
  let stopFn: () => void = () => {};
  const promise = new Promise<Blob>((resolve, reject) => {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        const mediaRecorder = new MediaRecorder(stream);
        const audioChunks: Blob[] = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) audioChunks.push(event.data);
        };

        mediaRecorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          const audioBlob = audioChunks.length > 0
            ? new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' })
            : new Blob([], { type: 'audio/webm' });
          resolve(audioBlob);
        };

        mediaRecorder.start(100);

        stopFn = () => {
          if (mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
          }
        };
      })
      .catch(reject);
  });
  return { promise, stop: () => stopFn() };
};

export const playRecordedAudio = (blob: Blob): Promise<void> => {
  return new Promise((resolve, reject) => {
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(audioUrl);
      reject(new Error('Playback failed'));
    };
    audio.play().catch(reject);
  });
};
