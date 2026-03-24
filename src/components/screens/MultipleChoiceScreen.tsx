import React, { useState, useRef, useLayoutEffect, useEffect, useMemo } from 'react';
import { MultipleChoiceScreen as MultipleChoiceScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';

const GRACE_MS = 800; // Block selection for N ms after mount (stale Enter/click from "Next" on previous question)

/** Shuffle array (Fisher–Yates) using a seed from screen id so order is stable per screen. */
function shuffleWithSeed<T>(arr: T[], seed: string): T[] {
  const out = [...arr];
  let n = out.length;
  const hash = (s: string) => s.split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0);
  const rng = (i: number) => Math.abs((hash(seed + i) % 2147483647) / 2147483647);
  while (n > 1) {
    const i = Math.floor(rng(n) * n);
    n--;
    [out[n], out[i]] = [out[i], out[n]];
  }
  return out;
}

interface Props {
  screen: MultipleChoiceScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const MultipleChoiceScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);
  const [allowSelection, setAllowSelection] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Always show correct answer first; shuffle the rest
  const displayedChoices = useMemo(() => {
    const correct = screen.choices.filter((c) => c.correct);
    const incorrect = shuffleWithSeed(
      screen.choices.filter((c) => !c.correct),
      screen.id
    );
    return [...correct, ...incorrect];
  }, [screen.id, screen.choices]);

  // When question changes (e.g. Q2 → Q3 → Q4), reset state so green layout doesn't carry over
  useEffect(() => {
    setSelected(null);
    setFeedback(null);
    setCompleted(false);
    setAllowSelection(false);
  }, [screen.id]);

  // Focus container before paint; enable selection only after grace period so no stray key/click selects first option
  useLayoutEffect(() => {
    containerRef.current?.focus({ preventScroll: true });
    setAllowSelection(false);
    const t = setTimeout(() => setAllowSelection(true), GRACE_MS);
    return () => clearTimeout(t);
  }, [screen.id]);

  const handleSelect = (choiceId: string) => {
    if (completed || !allowSelection) return;

    setSelected(choiceId);
    const choice = screen.choices.find(c => c.id === choiceId);
    
    if (choice?.correct) {
      setFeedback({ type: 'success', message: screen.successMessage ?? 'أحسنت!' });
      setCompleted(true);
    } else {
      setFeedback({ type: 'error', message: screen.errorMessage ?? 'حاول مرة أخرى' });
    }
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={completed ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={completed}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      {(screen.image || screen.image2) && (
        <div className="flex justify-center items-center gap-6 my-6 flex-wrap">
          {screen.image && (
            screen.imageCount && screen.imageCount > 1 ? (
              <div className="flex flex-wrap justify-center gap-2">
                {Array.from({ length: screen.imageCount }).map((_, i) => (
                  <img
                    key={i}
                    src={`/images/${screen.image}`}
                    alt=""
                    className="h-16 w-auto object-contain rounded-lg"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                ))}
              </div>
            ) : (
              <img
                src={`/images/${screen.image}`}
                alt=""
                className="max-h-48 w-auto object-contain rounded-xl"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            )
          )}
          {screen.image2 && (
            <>
              {screen.image && <span className="text-2xl font-bold text-gray-400" aria-hidden="">—</span>}
              <img
                src={`/images/${screen.image2}`}
                alt=""
                className="max-h-48 w-auto object-contain rounded-xl"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </>
          )}
        </div>
      )}

      <div
        ref={containerRef}
        tabIndex={-1}
        className="space-y-4 mt-8 outline-none"
        aria-label="اختر إجابة"
      >
        {displayedChoices.map((choice) => {
          const isSelected = selected === choice.id;
          const isCorrect = choice.correct;

          return (
            <div
              key={choice.id}
              role="button"
              tabIndex={0}
              onClick={() => handleSelect(choice.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect(choice.id);
                }
              }}
              aria-pressed={isSelected}
              aria-disabled={completed}
              className={`w-full card text-right transform transition-all duration-300 relative cursor-pointer ${
                completed ? 'pointer-events-none opacity-90' : !allowSelection ? 'pointer-events-none opacity-90' : ''
              } ${
                isSelected
                  ? isCorrect
                    ? 'bg-green-100 border-green-400 scale-105 shadow-xl'
                    : 'bg-red-100 border-red-400 shake'
                  : 'hover:scale-105 hover:shadow-xl'
              } ${isSelected && isCorrect ? 'glow' : ''}`}
            >
              <div className="flex items-center justify-between gap-4 flex-wrap">
                {choice.image && (
                  <div className="flex-shrink-0">
                    <img
                      src={`/images/${choice.image}`}
                      alt=""
                      className="h-24 w-auto object-contain rounded-lg"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  </div>
                )}
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-arabic-large">{choice.text}</span>
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <AudioButton text={choice.text} size="sm" ttsOnly />
                </div>
              </div>
              {isSelected && isCorrect && (
                <div className="absolute top-2 right-2 text-lg font-black text-green-600">✓</div>
              )}
            </div>
          );
        })}
      </div>
    </ScreenContainer>
  );
};
