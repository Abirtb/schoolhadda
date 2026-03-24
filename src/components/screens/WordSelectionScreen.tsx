import React, { useState } from 'react';
import { WordSelectionScreen as WordSelectionScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { ttsPlaceholder } from '@/utils/audio';

/** Extract ز with its tashkeel (diacritic) from vocalized word for correct pronunciation. */
function getZayWithTashkeel(vocalizedWord: string): string {
  const idx = vocalizedWord.indexOf('ز');
  if (idx === -1) return 'ز';
  const next = vocalizedWord[idx + 1];
  // Arabic combining diacritics: Fathah َ, Dammah ُ, Kasrah ِ, Shadda ّ, Sukun ْ, etc. (U+064B–U+0652)
  if (next && /[\u064B-\u0652\u0670]/.test(next)) {
    return 'ز' + next;
  }
  return 'ز';
}

interface Props {
  screen: WordSelectionScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const WordSelectionScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleWordClick = async (word: WordSelectionScreenType['words'][0]) => {
    if (word.hasZay) {
      const newSelected = new Set(selected);
      if (newSelected.has(word.position)) {
        newSelected.delete(word.position);
      } else {
        newSelected.add(word.position);
      }
      setSelected(newSelected);

      const displayWord = word.textVocalized ?? word.text;
      const zaySyllable = getZayWithTashkeel(displayWord);
      await ttsPlaceholder(zaySyllable, 'ar');

      // Check completion
      const correctWords = screen.words.filter(w => w.hasZay);
      if (newSelected.size === correctWords.length && 
          correctWords.every(w => newSelected.has(w.position))) {
        setFeedback({ type: 'success', message: 'أحسنت!' });
      }
    } else {
      setFeedback({ type: 'error', message: 'هذه الكلمة لا تحتوي على حرف الزاي' });
    }
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={onComplete}
      onPrevious={onPrevious}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-8">
        <div className="bg-white rounded-xl p-6 border-2 border-blue-200 mb-6">
          <p className="text-arabic-large text-center mb-4">{screen.sentence}</p>
          <AudioButton text={screen.sentence} ttsOnly />
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          {screen.words.map((word) => {
            const isSelected = selected.has(word.position);
            const hasZay = word.hasZay;
            const displayText = word.textVocalized ?? word.text;

            return (
              <button
                key={word.position}
                onClick={() => handleWordClick(word)}
                className={`px-6 py-4 rounded-xl text-arabic-large font-bold transform transition-all duration-300 ${
                  isSelected && hasZay
                    ? 'bg-yellow-200 border-2 border-yellow-400 scale-110 glow'
                    : 'bg-gray-100 hover:scale-105'
                }`}
              >
                {displayText.split('').map((char, i) => (
                  <span
                    key={i}
                    className={char === 'ز' && isSelected ? 'text-red-600 font-extrabold text-3xl' : ''}
                  >
                    {char}
                  </span>
                ))}
              </button>
            );
          })}
        </div>
      </div>
    </ScreenContainer>
  );
};
