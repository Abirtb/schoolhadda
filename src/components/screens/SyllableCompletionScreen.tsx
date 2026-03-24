import React, { useState } from 'react';
import { SyllableCompletionScreen as SyllableCompletionScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';

interface Props {
  screen: SyllableCompletionScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

const IMAGE_ALIASES: Record<string, string> = {
  'bread.png': 'khubz-combine.png',
  'house.png': 'manzil-combine.png',
  'carrot.png': 'jazar-combine.png',
  'zaytoun.png': 'zaytoun-combine.png',
  'zaytoon.png': 'zaytoun-combine.png',
};

export const SyllableCompletionScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const questions = screen.questions;
  const question = questions[currentIndex];
  const allAnswered = answered.size === questions.length;
  const canProceed = allAnswered || answered.size > 0;
  const isLast = currentIndex === questions.length - 1;

  const handleSelect = (questionId: string, choiceText: string, isCorrect: boolean) => {
    if (answered.has(questionId)) return;

    setSelectedChoices((prev) => ({ ...prev, [questionId]: choiceText }));

    if (isCorrect) {
      setAnswered((prev) => new Set([...prev, questionId]));
      setFeedback({ type: 'success', message: 'أحسنت!' });
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      onComplete();
    }
  };

  const imageSrc = question.image
    ? `/images/${IMAGE_ALIASES[question.image] || question.image}`
    : null;

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={canProceed ? handleNext : undefined}
      onPrevious={currentIndex > 0 ? () => setCurrentIndex((i) => i - 1) : onPrevious}
      showNext={canProceed}
      nextLabel={isLast ? 'التالي' : 'السؤال التالي'}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-4">
        <p className="text-arabic text-center font-bold text-purple-700 mb-4">
          {currentIndex + 1} / {questions.length}
        </p>

        <div className="exercise-area max-w-lg mx-auto relative overflow-visible">
          {imageSrc && (
            <div className="flex justify-center mb-4">
              <div className="exercise-image-frame w-28 h-28">
                <img
                  src={imageSrc}
                  alt=""
                  className="w-full h-full object-contain p-1"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
            </div>
          )}
          {!imageSrc && (
            <>
              <p className="text-arabic text-center text-gray-600 mb-2 text-sm">
                الكلمة المستهدفة:
              </p>
              <p className="text-arabic text-center font-bold text-indigo-700 text-lg mb-4">
                {question.target}
              </p>
            </>
          )}
          <div className="ruled-strip mb-4 flex flex-col justify-center">
            <p className="text-arabic-huge text-center font-bold text-purple-800 mb-0.5">
              {question.partial}
            </p>
          </div>
          <p className="text-arabic text-center font-bold text-gray-700 mb-3">
            المقاطع المعروضة:
          </p>
          <div className="flex flex-wrap gap-4 justify-center items-end">
            {question.choices.map((choice, index) => {
              const isAnsweredQ = answered.has(question.id);
              const selected = selectedChoices[question.id];
              const isSelected = selected === choice.text;
              const isCorrect = choice.correct;
              const balloonColor = ['choice-balloon-green', 'choice-balloon-blue', 'choice-balloon-red'][index % 3];
              const stateClass = isSelected
                ? isCorrect
                  ? 'choice-balloon-correct scale-105'
                  : 'choice-balloon-wrong'
                : '';
              return (
                <button
                  key={index}
                  onClick={() => handleSelect(question.id, choice.text, isCorrect)}
                  disabled={isAnsweredQ}
                  className={`choice-balloon ${balloonColor} py-3 px-5 text-arabic-large ${stateClass} ${
                    isAnsweredQ && isCorrect ? 'opacity-90' : ''
                  }`}
                >
                  <span className="drop-shadow-sm">{choice.text}</span>
                  {isSelected && isCorrect && ' ✓'}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ScreenContainer>
  );
};
