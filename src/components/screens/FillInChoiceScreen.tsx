import React, { useState } from 'react';
import { FillInChoiceScreen as FillInChoiceScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';

interface Props {
  screen: FillInChoiceScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const FillInChoiceScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSelect = (questionId: string, choiceId: string) => {
    if (answered.has(questionId)) return;

    const question = screen.questions.find((q) => q.id === questionId);
    if (!question) return;

    setSelected((prev) => ({ ...prev, [questionId]: choiceId }));

    if (choiceId === question.correctChoiceId) {
      setAnswered((prev) => new Set([...prev, questionId]));
      setFeedback({ type: 'success', message: 'أحسنت!' });
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
    }
  };

  const allAnswered = screen.questions.length > 0 && answered.size === screen.questions.length;
  const questionLabels: Record<string, string> = { a: 'أ)', b: 'ب)', c: 'ج)', d: 'د)' };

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
        {screen.questions.map((q) => {
          const isAnswered = answered.has(q.id);
          const chosenId = selected[q.id];
          const label = questionLabels[q.id] ?? q.id + ')';

          return (
            <div key={q.id} className="card">
              <p className="text-arabic text-gray-800 font-medium mb-4">
                <span className="font-bold text-gray-600 ml-1">{label}</span> {q.text}
              </p>
              <div className="flex flex-wrap gap-3">
                {screen.choices.map((choice) => {
                  const isSelected = chosenId === choice.id;
                  const isCorrect = choice.id === q.correctChoiceId;
                  const showAsCorrect = isAnswered && isCorrect;
                  const showAsWrong = isSelected && !isCorrect;

                  return (
                    <div
                      key={choice.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelect(q.id, choice.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelect(q.id, choice.id);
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
