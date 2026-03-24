import React, { useState } from 'react';
import { NumberExerciseScreen as NumberExerciseScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { motion } from 'framer-motion';

interface Props {
  screen: NumberExerciseScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const NumberExerciseScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const handleNumberClick = (value: number) => {
    if (completed) return;

    const number = screen.numbers.find(n => n.value === value);
    if (!number) return;

    setSelectedNumbers(prev => {
      if (prev.includes(value)) {
        return prev.filter(v => v !== value);
      }
      return [...prev, value];
    });
  };

  const handleComplete = () => {
    if (selectedNumbers.length > 0) {
      setCompleted(true);
      onComplete(true);
    }
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={completed ? onComplete : handleComplete}
      onPrevious={onPrevious}
      showNext={selectedNumbers.length > 0}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="grid grid-cols-3 gap-6 mt-8">
        {screen.numbers.map((number, index) => {
          const isSelected = selectedNumbers.includes(number.value);

          return (
            <motion.button
              key={number.value}
              onClick={() => handleNumberClick(number.value)}
              disabled={completed}
              initial={{ opacity: 0, scale: 0.5, rotate: -180 }}
              animate={{ 
                opacity: 1, 
                scale: isSelected ? 1.1 : 1,
                rotate: 0,
                y: isSelected ? -10 : 0
              }}
              transition={{ 
                delay: index * 0.1,
                type: "spring",
                stiffness: 200
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`card text-center transform transition-all duration-300 relative ${
                isSelected
                  ? 'bg-gradient-to-br from-yellow-200 to-orange-200 border-4 border-yellow-400 shadow-2xl'
                  : 'hover:shadow-xl hover:border-yellow-300'
              }`}
            >
              <div className="flex flex-col items-center gap-3">
                <motion.div
                  animate={isSelected ? { 
                    scale: [1, 1.3, 1],
                    rotate: [0, 360]
                  } : {}}
                  transition={{ duration: 0.6 }}
                  className="text-6xl font-bold text-blue-600"
                >
                  {number.value}
                </motion.div>
                <div className="text-arabic-lg font-bold text-purple-700">
                  {number.display}
                </div>
                <AudioButton text={number.audio} size="sm" />
              </div>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: [0, 360] }}
                  className="absolute -top-2 -right-2 text-4xl"
                >
                  ✓
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </ScreenContainer>
  );
};
