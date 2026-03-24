import React, { useState } from 'react';
import { NumberDiscoveryScreen as NumberDiscoveryScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { motion } from 'framer-motion';

interface Props {
  screen: NumberDiscoveryScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const NumberDiscoveryScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const currentExercise = screen.exercises[currentIndex];
  const totalCount = currentExercise.items.reduce((sum, item) => sum + item.count, 0);
  const possibleNumbers = [
    currentExercise.targetNumber,
    currentExercise.targetNumber + 1,
    currentExercise.targetNumber - 1,
    currentExercise.targetNumber + 2
  ].filter(n => n > 0).sort(() => Math.random() - 0.5).slice(0, 4);

  const handleNumberSelect = (number: number) => {
    if (completed) return;

    setSelectedNumber(number);
    const isCorrect = number === currentExercise.targetNumber;

    if (isCorrect) {
      setFeedback({ type: 'success', message: 'رائع! اكتشفت العدد!' });
      setCompleted(true);
      if (currentIndex < screen.exercises.length - 1) {
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1);
          setSelectedNumber(null);
          setCompleted(false);
          setFeedback(null);
        }, 2000);
      }
    } else {
      setFeedback({ type: 'error', message: 'عد مرة أخرى' });
      setTimeout(() => {
        setSelectedNumber(null);
        setFeedback(null);
      }, 1500);
    }
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={completed && currentIndex === screen.exercises.length - 1 ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={completed && currentIndex === screen.exercises.length - 1}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="text-center mb-4 text-arabic-lg font-bold text-purple-700">
        التمرين {currentIndex + 1} من {screen.exercises.length}
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-8 mb-8">
        {currentExercise.items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: index * 0.1, type: "spring", stiffness: 200 }}
            className="flex flex-col items-center gap-2"
          >
            {Array.from({ length: item.count }).map((_, i) => (
              <motion.img
                key={i}
                src={item.image}
                alt="item"
                className="w-16 h-16 object-contain"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + i * 0.05 }}
                whileHover={{ scale: 1.2, rotate: 10 }}
              />
            ))}
          </motion.div>
        ))}
      </div>

      <div className="text-center mb-6">
        <div className="text-arabic-xl font-bold text-blue-600 mb-4">
          ما هو العدد الكلي؟
        </div>
        <AudioButton text={currentExercise.audio} size="md" />
      </div>

      <div className="grid grid-cols-2 gap-6 mt-8">
        {possibleNumbers.map((number, index) => {
          const isSelected = selectedNumber === number;
          const isCorrect = number === currentExercise.targetNumber;

          return (
            <motion.button
              key={number}
              onClick={() => handleNumberSelect(number)}
              disabled={completed}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ 
                opacity: 1, 
                scale: isSelected ? 1.15 : 1,
                y: isSelected ? -10 : 0
              }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`card text-center transform transition-all duration-300 relative ${
                isSelected
                  ? isCorrect
                    ? 'bg-gradient-to-br from-yellow-200 to-orange-200 border-4 border-yellow-400 shadow-2xl'
                    : 'bg-red-100 border-red-400 shake'
                  : 'hover:shadow-xl'
              }`}
            >
              <div className="text-7xl font-bold text-blue-600">
                {number}
              </div>
              {isSelected && isCorrect && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: [0, 360] }}
                  className="absolute -top-2 -right-2 text-5xl"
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
