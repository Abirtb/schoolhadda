import React, { useState } from 'react';
import { ImageChoiceListScreen as ImageChoiceListScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';

interface Props {
  screen: ImageChoiceListScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const ImageChoiceListScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSelect = (itemId: string, choiceId: string) => {
    if (answered.has(itemId)) return;

    const item = screen.items.find((i) => i.id === itemId);
    if (!item) return;

    setSelected((prev) => ({ ...prev, [itemId]: choiceId }));

    if (choiceId === item.correctChoiceId) {
      setAnswered((prev) => new Set([...prev, itemId]));
      setFeedback({ type: 'success', message: 'أحسنت!' });
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
    }
  };

  const allAnswered = screen.items.length > 0 && answered.size === screen.items.length;

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={allAnswered ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={allAnswered}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-6 space-y-8" dir="rtl">
        {screen.items.map((item) => {
          const isAnswered = answered.has(item.id);
          const chosenId = selected[item.id];

          return (
            <div key={item.id} className="card">
              <div className="flex justify-center mb-4">
                <img
                  src={`/images/${item.image}`}
                  alt=""
                  className="h-28 w-auto object-contain rounded-lg"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
              <div className="flex flex-wrap gap-3 justify-center">
                {screen.choices.map((choice) => {
                  const isSelected = chosenId === choice.id;
                  const isCorrect = choice.id === item.correctChoiceId;
                  const showAsCorrect = isAnswered && isCorrect;
                  const showAsWrong = isSelected && !isCorrect;

                  return (
                    <div
                      key={choice.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelect(item.id, choice.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelect(item.id, choice.id);
                        }
                      }}
                      aria-pressed={isSelected}
                      aria-disabled={isAnswered}
                      className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all cursor-pointer ${
                        isAnswered ? 'pointer-events-none opacity-90' : 'hover:scale-105 hover:shadow-md'
                      } ${
                        showAsCorrect
                          ? 'bg-green-100 border-green-500'
                          : showAsWrong
                            ? 'bg-red-100 border-red-400'
                            : 'bg-white border-gray-200'
                      }`}
                    >
                      <span className="text-arabic font-bold">{choice.text}</span>
                      <AudioButton text={choice.text} size="sm" ttsOnly />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ScreenContainer>
  );
};
