import React, { useState, useMemo } from 'react';
import { MatchingScreen as MatchingScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Props {
  screen: MatchingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const MatchingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedImageWord, setSelectedImageWord] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const shuffledWordPairs = useMemo(() => shuffle(screen.pairs), [screen.pairs]);
  const shuffledImagePairs = useMemo(() => shuffle(screen.pairs), [screen.pairs]);

  const handleWordClick = (word: string) => {
    if (matched.has(word)) return;
    if (selectedImageWord !== null) {
      if (selectedImageWord === word) {
        setMatched((prev) => new Set([...prev, word]));
        setSelectedImageWord(null);
        setFeedback({ type: 'success', message: 'أحسنت!' });
      } else {
        setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
        setSelectedImageWord(null);
      }
      return;
    }
    setSelectedWord((prev) => (prev === word ? null : word));
    setSelectedImageWord(null);
  };

  const handleImageClick = (word: string) => {
    if (matched.has(word)) return;
    if (selectedWord !== null) {
      if (selectedWord === word) {
        setMatched((prev) => new Set([...prev, word]));
        setSelectedWord(null);
        setFeedback({ type: 'success', message: 'أحسنت!' });
      } else {
        setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
        setSelectedWord(null);
      }
      return;
    }
    setSelectedImageWord((prev) => (prev === word ? null : word));
    setSelectedWord(null);
  };

  // Only highlight the card the user clicked, not its pair (so we don't give the answer away)
  const allMatched = matched.size === screen.pairs.length;

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={allMatched ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={allMatched}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-2 space-y-2 max-h-[58vh] overflow-hidden flex flex-col">
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2 shrink-0">
          {shuffledWordPairs.map((pair) => {
            const selected = selectedWord === pair.word;
            const isMatched = matched.has(pair.word);

            return (
              <button
                key={pair.word}
                onClick={() => handleWordClick(pair.word)}
                disabled={isMatched}
                className={`card p-1.5 sm:p-2 transform transition-all duration-300 relative ${
                  selected ? 'bg-blue-200 border-blue-400 scale-105' : ''
                } ${isMatched ? 'bg-green-100 border-green-400 opacity-75' : 'hover:scale-105'}`}
              >
                <div className="text-center">
                  <h3 className="text-xs sm:text-sm font-bold mb-0.5 text-arabic line-clamp-2 leading-tight">{pair.word}</h3>
                  <AudioButton text={pair.audio} size="sm" />
                </div>
                {isMatched && (
                  <div className="absolute top-0.5 right-0.5 text-xs font-black text-green-600">✓</div>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2 min-h-0 flex-1">
          {shuffledImagePairs.map((pair) => {
            const selected = selectedImageWord === pair.word;
            const isMatched = matched.has(pair.word);

            return (
              <button
                key={`img-${pair.word}`}
                onClick={() => handleImageClick(pair.word)}
                disabled={isMatched}
                className={`card p-1 sm:p-1.5 transform transition-all duration-300 relative ${
                  selected ? 'bg-blue-200 border-blue-400 scale-105' : ''
                } ${isMatched ? 'bg-green-100 border-green-400 opacity-75' : 'hover:scale-105'}`}
              >
                <div className={`w-full rounded overflow-hidden bg-gray-100 flex items-center justify-center ${pair.imageEmoji ? 'h-12 sm:h-14' : 'h-14 sm:h-20 max-h-[12vh]'}`}>
                  {pair.imageEmoji ? (
                    <span className="text-2xl sm:text-3xl" role="img" aria-hidden>{pair.imageEmoji}</span>
                  ) : (
                    <img
                      src={`/images/${pair.image}`}
                      alt=""
                      className="w-full h-full object-contain"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  )}
                </div>
                {isMatched && (
                  <div className="absolute top-0.5 right-0.5 text-xs font-black text-green-600">✓</div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </ScreenContainer>
  );
};
