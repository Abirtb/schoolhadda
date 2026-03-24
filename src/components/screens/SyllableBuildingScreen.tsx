import React, { useState, useRef, useEffect } from 'react';
import { SyllableBuildingScreen as SyllableBuildingScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { ttsPlaceholder } from '@/utils/audio';
import { motion } from 'framer-motion';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const IMAGE_ALIASES: Record<string, string> = {
  'bread.jpg': 'khubz-combine.png',
  'bread.png': 'khubz-combine.png',
  'house.jpg': 'manzil-combine.png',
  'house.png': 'manzil-combine.png',
  'carrot.jpg': 'jazar-combine.png',
  'carrot.png': 'jazar-combine.png',
  'giraffe.png': 'zarafa-combine.png',
};

interface Props {
  screen: SyllableBuildingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const SyllableBuildingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [wordSlots, setWordSlots] = useState<Record<string, string[]>>(
    Object.fromEntries(screen.words.map(w => [w.id, []]))
  );
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const nextButtonRef = useRef<HTMLDivElement>(null);

  const currentWord = screen.words[currentWordIndex];
  const isLastWord = currentWordIndex === screen.words.length - 1;


  const handleSyllableDrop = (wordId: string, syllable: string, targetIndex: number) => {
    // Remove syllable from all words first
    const newWordSlots: Record<string, string[]> = {};
    Object.keys(wordSlots).forEach(wId => {
      newWordSlots[wId] = wordSlots[wId].filter(s => s !== syllable);
    });

    // Ensure array has enough slots
    const slots = newWordSlots[wordId] || [];
    while (slots.length <= targetIndex) {
      slots.push('');
    }

    // Add to target position
    slots[targetIndex] = syllable;
    newWordSlots[wordId] = slots;
    setWordSlots(newWordSlots);

    // Check if word is complete
    const word = screen.words.find(w => w.id === wordId);
    if (word && slots.length === word.syllables.length && 
        slots.every((s, i) => s === word.syllables[i])) {
      const newCompleted = new Set([...completed, wordId]);
      setCompleted(newCompleted);
      setFeedback({ type: 'success', message: 'أحسنت!' });
      ttsPlaceholder(word.target, 'ar');
    }
  };

  const getAvailableSyllables = () => {
    const slots = wordSlots[currentWord.id] || [];
    const used = slots.filter(Boolean);
    return shuffle(currentWord.syllables.filter(s => !used.includes(s)));
  };

  // Show Next when all words completed, all slots filled, or any progress so user can always proceed
  const allSlotsFilled = screen.words.every(
    (w) => (wordSlots[w.id]?.length ?? 0) === w.syllables.length &&
      (wordSlots[w.id] ?? []).every((s) => s.length > 0)
  );
  const hasAnyProgress = screen.words.some(
    (w) => (wordSlots[w.id]?.length ?? 0) > 0
  );
  const canProceed = completed.size === screen.words.length || allSlotsFilled || hasAnyProgress;

  const handleNext = () => {
    if (currentWordIndex < screen.words.length - 1) {
      setCurrentWordIndex((i) => i + 1);
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    if (canProceed && nextButtonRef.current) {
      nextButtonRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [canProceed]);

  const slots = wordSlots[currentWord.id] || [];
  const isWordCompleted = completed.has(currentWord.id);
  const imageSrc = currentWord.image
    ? `/images/${IMAGE_ALIASES[currentWord.image] || currentWord.image}`
    : null;

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={canProceed ? handleNext : undefined}
      onPrevious={currentWordIndex > 0 ? () => setCurrentWordIndex((i) => i - 1) : onPrevious}
      showNext={canProceed}
      nextLabel={isLastWord ? 'التالي' : 'الكلمة التالية'}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-6">
        <p className="text-arabic text-center font-bold text-purple-700 mb-4">
          {currentWordIndex + 1} / {screen.words.length}
        </p>

        <div className="exercise-area mb-6">
          <div className="flex justify-center mb-6">
            <div className="exercise-image-frame w-40 h-40 sm:w-48 sm:h-48">
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt=""
                  className="w-full h-full object-contain p-1"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <span className="text-4xl text-purple-400">?</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center mb-6">
            {currentWord.syllables.map((_, index) => (
              <div
                key={index}
                onDrop={(e) => {
                  e.preventDefault();
                  const syllable = e.dataTransfer.getData('text/plain');
                  handleSyllableDrop(currentWord.id, syllable, index);
                }}
                onDragOver={(e) => e.preventDefault()}
                className={`min-w-[5rem] h-14 border-2 border-dashed rounded-2xl flex items-center justify-center transition-all ${
                  slots[index]
                    ? 'bg-gradient-to-br from-green-50 to-emerald-100 border-green-400 shadow-sm'
                    : 'bg-white/80 border-slate-300'
                } ${isWordCompleted ? 'glow' : ''}`}
              >
                {slots[index] && (
                  <span className="text-arabic-large font-bold">{slots[index]}</span>
                )}
              </div>
            ))}
          </div>

          {isWordCompleted && (
            <div className="text-center text-2xl font-black text-green-600 mb-4">✓ أحسنت!</div>
          )}
        </div>

        <div className="card-lesson bg-white/95 border-2 border-purple-200/50">
          <h3 className="text-xl font-black text-center mb-4 text-gray-800" dir="rtl">المقاطع المتاحة</h3>
          <div className="flex flex-wrap gap-3 justify-center">
            {getAvailableSyllables().map((syllable, index) => (
              <motion.div
                key={`${syllable}-${index}`}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', syllable);
                }}
                className="rounded-2xl cursor-move hover:scale-105 transform transition-all py-3 px-5 border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white shadow-soft"
              >
                <span className="text-arabic-large font-bold">{syllable}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div ref={nextButtonRef} className="min-h-[1px]" aria-hidden="true" />
      </div>
    </ScreenContainer>
  );
};
