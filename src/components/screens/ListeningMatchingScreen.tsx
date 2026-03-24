import React, { useState, useMemo } from 'react';
import { ListeningMatchingScreen as ListeningMatchingScreenType } from '@/types/lesson';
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
  screen: ListeningMatchingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const ListeningMatchingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [selectedSentence, setSelectedSentence] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const shuffledPhrases = useMemo(() => shuffle([...screen.sentences]), [screen.id]);
  const shuffledImages = useMemo(() => shuffle([...screen.sentences]), [screen.id]);

  const handleSentenceClick = (sentenceId: string) => {
    setSelectedSentence(selectedSentence === sentenceId ? null : sentenceId);
  };

  const handleImageClick = (sentenceId: string) => {
    if (matched.has(sentenceId)) return;

    if (selectedSentence === sentenceId) {
      setMatched(new Set([...matched, sentenceId]));
      setSelectedSentence(null);
      setFeedback({ type: 'success', message: 'أحسنت!' });
    } else if (selectedSentence) {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
      setSelectedSentence(null);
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

      <div className="mt-4 flex flex-col items-center max-w-4xl mx-auto">
        <p className="text-arabic text-center text-gray-600 mb-4 text-base">
          اضغط على الجملة ثم على الصورة المناسبة
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full justify-items-center max-w-4xl">
          {shuffledPhrases.map((sentence) => {
            const isSelected = selectedSentence === sentence.id;
            const isMatched = matched.has(sentence.id);

            return (
              <div
                key={sentence.id}
                role="button"
                tabIndex={0}
                onClick={() => !isMatched && handleSentenceClick(sentence.id)}
                onKeyDown={(e) => {
                  if (isMatched) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSentenceClick(sentence.id);
                  }
                }}
                className={`card p-3 w-full max-w-[280px] transform transition-all duration-300 relative cursor-pointer ${
                  isMatched ? 'bg-green-100 border-green-400 opacity-75 cursor-default' : 'hover:scale-105'
                } ${isSelected ? 'bg-blue-200 border-blue-500 scale-105' : ''}`}
              >
                <div className="text-center">
                  <p className="text-arabic text-base mb-2 line-clamp-3 leading-snug font-medium">{sentence.text}</p>
                  <div onClick={(e) => e.stopPropagation()} className="flex justify-center">
                    <AudioButton
                      text={sentence.ttsOnly ? sentence.text : sentence.audio}
                      size="sm"
                      ttsOnly={!!sentence.ttsOnly}
                    />
                  </div>
                </div>
                {isMatched && (
                  <div className="absolute top-2 right-2 text-base font-black text-green-600">✓</div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full justify-items-center max-w-4xl mt-4">
          {shuffledImages.map((sentence) => {
            const isSelected = selectedSentence === sentence.id;
            const isMatched = matched.has(sentence.id);

            return (
              <button
                key={`img-${sentence.id}`}
                type="button"
                onClick={() => handleImageClick(sentence.id)}
                disabled={isMatched}
                className={`card p-2 w-full max-w-[280px] transform transition-all duration-300 relative overflow-hidden ${
                  isMatched ? 'bg-green-100 border-green-400 opacity-75' : 'hover:scale-105'
                } ${isSelected ? 'bg-blue-200 border-blue-500 scale-105' : ''}`}
              >
                <div className="w-full aspect-square max-h-[20vh] mx-auto rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  <img
                    src={`/images/${sentence.image}`}
                    alt=""
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                {isMatched && (
                  <div className="absolute top-2 right-2 text-base font-black text-green-600">✓</div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </ScreenContainer>
  );
};
