import React, { useState } from 'react';
import { NumberComparisonScreen as NumberComparisonScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { motion } from 'framer-motion';

interface Props {
  screen: NumberComparisonScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const NumberComparisonScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<'left' | 'right' | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const comparisons = screen.comparisons ?? [];
  const safeIndex = comparisons.length ? Math.min(currentIndex, comparisons.length - 1) : 0;
  const currentComparison = comparisons[safeIndex];

  const handleSelect = (side: 'left' | 'right') => {
    if (completed || !currentComparison) return;

    setSelected(side);
    const isCorrect = currentComparison.correct === side || 
                     (currentComparison.correct === 'equal' && side === 'left');

    if (isCorrect || (currentComparison.correct === 'equal')) {
      setFeedback({ type: 'success', message: 'رائع!' });
      setCompleted(true);
      if (safeIndex < comparisons.length - 1) {
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1);
          setSelected(null);
          setCompleted(false);
          setFeedback(null);
        }, 2000);
      }
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
      setTimeout(() => {
        setSelected(null);
        setFeedback(null);
      }, 1500);
    }
  };

  if (!comparisons.length || !currentComparison) {
    return (
      <ScreenContainer title={screen.title} instruction={screen.instruction} onNext={onComplete} onPrevious={onPrevious} showNext>
        <p className="text-arabic text-center py-8">لا توجد مقارنات.</p>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={completed && safeIndex === comparisons.length - 1 ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={completed && safeIndex === comparisons.length - 1}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="text-center mb-4 text-arabic-lg font-bold text-purple-700">
        السؤال {safeIndex + 1} من {comparisons.length}
      </div>

      <div className="flex items-center justify-center gap-8 mt-8">
        <motion.button
          onClick={() => handleSelect('left')}
          disabled={completed}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ 
            scale: selected === 'left' ? 1.15 : 1,
            opacity: 1,
            y: selected === 'left' ? -15 : 0
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`card flex flex-col items-center gap-4 p-8 transform transition-all duration-300 ${
            selected === 'left'
              ? 'bg-gradient-to-br from-green-200 to-emerald-200 border-4 border-green-400 shadow-2xl'
              : 'hover:shadow-xl'
          }`}
        >
          {currentComparison.left.image && (
            <motion.img
              src={currentComparison.left.image}
              alt={currentComparison.left.label}
              className="w-32 h-32 object-contain"
              animate={selected === 'left' ? { 
                scale: [1, 1.2, 1],
                rotate: [0, 5, -5, 0]
              } : {}}
            />
          )}
          <div className="text-5xl font-bold text-blue-600">
            {currentComparison.left.value}
          </div>
          {currentComparison.left.label && (
            <div className="text-arabic-lg font-bold">
              {currentComparison.left.label}
            </div>
          )}
        </motion.button>

        <motion.div
          className="text-6xl font-bold text-purple-600"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          VS
        </motion.div>

        <motion.button
          onClick={() => handleSelect('right')}
          disabled={completed}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ 
            scale: selected === 'right' ? 1.15 : 1,
            opacity: 1,
            y: selected === 'right' ? -15 : 0
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`card flex flex-col items-center gap-4 p-8 transform transition-all duration-300 ${
            selected === 'right'
              ? 'bg-gradient-to-br from-green-200 to-emerald-200 border-4 border-green-400 shadow-2xl'
              : 'hover:shadow-xl'
          }`}
        >
          {currentComparison.right.image && (
            <motion.img
              src={currentComparison.right.image}
              alt={currentComparison.right.label}
              className="w-32 h-32 object-contain"
              animate={selected === 'right' ? { 
                scale: [1, 1.2, 1],
                rotate: [0, -5, 5, 0]
              } : {}}
            />
          )}
          <div className="text-5xl font-bold text-blue-600">
            {currentComparison.right.value}
          </div>
          {currentComparison.right.label && (
            <div className="text-arabic-lg font-bold">
              {currentComparison.right.label}
            </div>
          )}
        </motion.button>
      </div>

      <div className="mt-6 text-center">
        <AudioButton text={currentComparison?.audio} size="md" />
      </div>
    </ScreenContainer>
  );
};
