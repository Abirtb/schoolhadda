import React, { useState } from 'react';
import { VisualCountingScreen as VisualCountingScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { motion } from 'framer-motion';

interface Props {
  screen: VisualCountingScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const VisualCountingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const currentExercise = screen.exercises[currentIndex];
  const totalCount = currentExercise.items.reduce((sum, item) => sum + item.count, 0);
  const possibleAnswers = [
    currentExercise.correctAnswer,
    currentExercise.correctAnswer + 1,
    currentExercise.correctAnswer - 1,
    currentExercise.correctAnswer + 2
  ].filter(a => a > 0).sort(() => Math.random() - 0.5).slice(0, 4);

  const handleAnswerSelect = (answer: number) => {
    if (completed) return;

    setSelectedAnswer(answer);
    const isCorrect = answer === currentExercise.correctAnswer;

    if (isCorrect) {
      setFeedback({ type: 'success', message: 'ممتاز! عدّت بشكل صحيح!' });
      setCompleted(true);
      if (currentIndex < screen.exercises.length - 1) {
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1);
          setSelectedAnswer(null);
          setCompleted(false);
          setFeedback(null);
        }, 2000);
      }
    } else {
      setFeedback({ type: 'error', message: 'عد مرة أخرى' });
      setTimeout(() => {
        setSelectedAnswer(null);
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
        السؤال {currentIndex + 1} من {screen.exercises.length}
      </div>

      <div className="text-center mb-6">
        <div className="text-arabic-xl font-bold text-blue-600 mb-4">
          {currentExercise.question}
        </div>
        <AudioButton text={currentExercise.audio} size="md" />
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-8 mb-8">
        {currentExercise.items.map((item, groupIndex) => (
          <motion.div
            key={groupIndex}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: groupIndex * 0.2, type: "spring", stiffness: 200 }}
            className="flex flex-wrap justify-center gap-2 max-w-xs"
          >
            {Array.from({ length: item.count }).map((_, itemIndex) => (
              <motion.img
                key={itemIndex}
                src={item.image}
                alt="item"
                className="w-20 h-20 object-contain"
                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ 
                  delay: groupIndex * 0.2 + itemIndex * 0.05,
                  type: "spring",
                  stiffness: 300
                }}
                whileHover={{ scale: 1.3, rotate: 15, zIndex: 10 }}
                whileTap={{ scale: 0.9 }}
              />
            ))}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 mt-8">
        {possibleAnswers.map((answer, index) => {
          const isSelected = selectedAnswer === answer;
          const isCorrect = answer === currentExercise.correctAnswer;

          return (
            <motion.button
              key={answer}
              onClick={() => handleAnswerSelect(answer)}
              disabled={completed}
              initial={{ opacity: 0, y: 50 }}
              animate={{ 
                opacity: 1, 
                y: isSelected ? -15 : 0,
                scale: isSelected ? 1.15 : 1
              }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`card text-center transform transition-all duration-300 relative ${
                isSelected
                  ? isCorrect
                    ? 'bg-gradient-to-br from-green-200 to-emerald-200 border-4 border-green-400 shadow-2xl'
                    : 'bg-red-100 border-red-400 shake'
                  : 'hover:shadow-xl'
              }`}
            >
              <div className="text-7xl font-bold text-blue-600">
                {answer}
              </div>
              {isSelected && isCorrect && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ 
                    scale: [1, 1.5, 1],
                    rotate: [0, 360]
                  }}
                  transition={{ duration: 0.6 }}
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
