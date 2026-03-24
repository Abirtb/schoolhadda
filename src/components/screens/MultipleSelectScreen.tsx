import React, { useState } from 'react';
import { MultipleSelectScreen as MultipleSelectScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';

interface Props {
  screen: MultipleSelectScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const MultipleSelectScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const correctIds = new Set(screen.choices.filter((c) => c.correct).map((c) => c.id));

  const handleToggle = (choiceId: string) => {
    if (completed) return;

    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(choiceId)) next.delete(choiceId);
      else next.add(choiceId);
      return next;
    });
  };

  const handleCheck = () => {
    if (completed) return;

    const selectedCorrect = selected.size === correctIds.size && [...selected].every((id) => correctIds.has(id));
    if (selectedCorrect) {
      setCompleted(true);
      setFeedback({ type: 'success', message: 'أحسنت!' });
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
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
      {!completed && (
        <p className="text-center text-sm text-gray-600 mt-2 mb-4" dir="rtl">
          اضغط على البطاقة لتحديدها أو إلغاء التحديد، ثم اضغط تحقق.
        </p>
      )}
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-6 space-y-4" dir="rtl" aria-label="اختر كل المناسب">
        {screen.choices.map((choice) => {
          const isSelected = selected.has(choice.id);
          const isCorrect = choice.correct;

          return (
            <div
              key={choice.id}
              role="button"
              tabIndex={0}
              onClick={() => handleToggle(choice.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggle(choice.id);
                }
              }}
              aria-pressed={isSelected}
              aria-disabled={completed}
              className={`w-full card text-right flex items-center justify-between gap-4 cursor-pointer transition-all ${
                completed ? 'pointer-events-none opacity-90' : 'hover:scale-[1.02] hover:shadow-md'
              } ${
                isSelected
                  ? completed
                    ? isCorrect
                      ? 'bg-green-100 border-green-500'
                      : 'bg-red-100 border-red-400'
                    : 'bg-blue-50 border-blue-300'
                  : 'bg-white border-gray-200'
              }`}
            >
              <span className="text-arabic-large">{choice.text}</span>
              <div className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                    isSelected ? 'bg-blue-500 border-blue-600' : 'border-gray-400'
                  }`}
                >
                  {isSelected && <span className="text-white text-sm font-bold">✓</span>}
                </div>
                <AudioButton text={choice.text} size="sm" ttsOnly />
              </div>
            </div>
          );
        })}
      </div>

      {!completed && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleCheck}
            className="btn-primary text-xl"
          >
            تحقق
          </button>
        </div>
      )}
    </ScreenContainer>
  );
};
