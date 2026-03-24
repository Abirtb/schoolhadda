import React, { useState } from 'react';
import { getAudioUrl, stopAudio, playAudioFile, ttsPlaceholder } from '@/utils/audio';

interface AudioButtonProps {
  /** Audio file id (e.g. "zayt") or Arabic text when ttsOnly. */
  text?: string | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  /** When true, only use Arabic TTS for the text (no file). Use for line-by-line reading. */
  ttsOnly?: boolean;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text: rawText,
  className = '',
  size = 'md',
  ttsOnly = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const text = typeof rawText === 'string' ? rawText.trim() : '';

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      stopAudio();
      setIsPlaying(false);
      return;
    }
    if (!text) return;

    setIsPlaying(true);
    try {
      if (ttsOnly) {
        await ttsPlaceholder(text, 'ar');
      } else {
        const url = getAudioUrl(text);
        await playAudioFile(url);
      }
    } catch (err) {
      if (!ttsOnly) {
        try {
          stopAudio();
          await ttsPlaceholder(text, 'ar');
        } catch (fallbackErr) {
          console.error('Audio playback error:', fallbackErr);
        }
      } else {
        console.error('Audio playback error (TTS):', err);
      }
    } finally {
      setIsPlaying(false);
    }
  };

  const sizeClasses = {
    sm: 'text-sm py-2 px-3',
    md: 'text-lg py-3 px-4',
    lg: 'text-xl py-4 px-6',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!text}
      className={`${sizeClasses[size]} ${className} flex items-center justify-center gap-2 text-white font-black rounded-[24px] shadow-soft border-4 border-white/90 transition-transform duration-150 active:scale-95 ${isPlaying ? 'bg-gradient-to-br from-madrasati-berry to-madrasati-coral scale-105' : 'bg-gradient-to-br from-madrasati-leaf to-emerald-500 hover:scale-105'} ${!text ? 'opacity-50 cursor-not-allowed' : ''}`}
      aria-label="استمع"
    >
      {size === 'sm' ? (
        <span className="text-base" aria-hidden>🎧</span>
      ) : (
        <span className="text-lg">{isPlaying ? 'إيقاف' : '🎧 استمع'}</span>
      )}
    </button>
  );
};
