import React, { useState, useMemo } from 'react';
import { OrderingScreen as OrderingScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { Reorder } from 'framer-motion';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface Props {
  screen: OrderingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const OrderingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const initialItems = useMemo(() => shuffleArray(screen.sentences), [screen.id]);
  const [items, setItems] = useState(initialItems);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);
  const [correctPositions, setCorrectPositions] = useState<Set<number>>(new Set());

  const checkOrder = () => {
    const correct = items.every((item, index) => {
      const expectedIndex = item.order;
      return index === expectedIndex;
    });

    if (correct) {
      setFeedback({ type: 'success', message: 'أحسنت!' });
      setCompleted(true);
      setCorrectPositions(new Set(items.map((_, i) => i)));
    } else {
      // Highlight correct positions
      const newCorrect = new Set<number>();
      items.forEach((item, index) => {
        if (index === item.order) {
          newCorrect.add(index);
        }
      });
      setCorrectPositions(newCorrect);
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
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-8 space-y-4">
        <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-3">
          {items.map((item, index) => {
            const isCorrect = correctPositions.has(index);
            
            return (
              <Reorder.Item
                key={item.id}
                value={item}
                className={`card cursor-move relative ${
                  isCorrect ? 'bg-green-100 border-green-400 glow' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-2xl shrink-0">☰</span>
                    {item.image && (
                      <div className="w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={`/images/${item.image}`}
                          alt=""
                          className="w-full h-full object-cover object-center"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      </div>
                    )}
                    <span className="text-arabic">{item.text}</span>
                  </div>
                  <AudioButton text={item.text} size="sm" ttsOnly />
                </div>
                {isCorrect && (
                  <div className="absolute top-2 right-2 text-lg font-black text-green-600">✓</div>
                )}
              </Reorder.Item>
            );
          })}
        </Reorder.Group>

        <div className="flex justify-center mt-6">
          <button onClick={checkOrder} className="btn-primary" disabled={completed}>
            تحقق من الترتيب
          </button>
        </div>
      </div>
    </ScreenContainer>
  );
};
