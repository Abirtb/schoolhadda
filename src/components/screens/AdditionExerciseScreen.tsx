import React, { useState } from 'react';
import { AdditionExerciseScreen as AdditionExerciseScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  screen: AdditionExerciseScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const AdditionExerciseScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const questions = screen.questions ?? [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const safeIndex = questions.length ? Math.min(currentIndex, questions.length - 1) : 0;
  const currentQuestion = questions[safeIndex];
  const isVisualMode = Boolean(
    screen.visualQuestionImage && screen.visualEqualsImage && screen.visualPlusImage
  );
  const possibleAnswers = currentQuestion
    ? isVisualMode
      ? [...new Set([currentQuestion.answer, currentQuestion.answer + 1, currentQuestion.answer - 1].filter(a => a > 0 && a <= 20))].sort(() => Math.random() - 0.5).slice(0, 3)
      : [
          currentQuestion.answer,
          currentQuestion.answer + 1,
          currentQuestion.answer - 1,
          currentQuestion.answer + 2
        ].filter(a => a > 0).sort(() => Math.random() - 0.5).slice(0, 4)
    : [];

  const handleAnswerSelect = (answer: number) => {
    if (completed || !currentQuestion) return;

    setSelectedAnswer(answer);
    const isCorrect = answer === currentQuestion.answer;

    if (isCorrect) {
      setFeedback({ type: 'success', message: 'ممتاز!' });
      setCompleted(true);
      if (safeIndex < questions.length - 1) {
        setTimeout(() => {
          setCurrentIndex(prev => prev + 1);
          setSelectedAnswer(null);
          setCompleted(false);
          setFeedback(null);
        }, 2000);
      }
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
      setTimeout(() => {
        setSelectedAnswer(null);
        setFeedback(null);
      }, 1500);
    }
  };

  if (!questions.length) {
    return (
      <ScreenContainer title={screen.title} instruction={screen.instruction} onNext={onComplete} showNext>
        <p className="text-arabic text-center py-8">لا توجد أسئلة.</p>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={completed && safeIndex === questions.length - 1 ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={completed && safeIndex === questions.length - 1}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      {!isVisualMode && (
        <div className="text-center mb-4 text-arabic-lg font-bold text-purple-700">
          السؤال {safeIndex + 1} من {questions.length}
        </div>
      )}

      {isVisualMode ? (
        <>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-6 mb-4" dir="rtl">
            {/* RTL: first basket (right side) — placeholder shows number if image missing */}
            <div className="h-20 sm:h-28 min-w-[5rem] flex items-center justify-center rounded-xl bg-amber-100/80 border-2 border-amber-300/60 overflow-hidden">
              <img src={currentQuestion.rightImage?.startsWith('/') ? currentQuestion.rightImage : `/images/${currentQuestion.rightImage}`} alt="" className="h-full w-auto object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; (e.currentTarget.nextElementSibling as HTMLElement)?.classList.remove('hidden'); }} />
              <span className="hidden text-3xl font-bold text-amber-700" aria-hidden="true">{currentQuestion.right}</span>
            </div>
            <img src={`/images/${screen.visualPlusImage}`} alt="" className="h-16 sm:h-20 w-auto object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            {/* second basket — placeholder shows number if image missing */}
            <div className="h-20 sm:h-28 min-w-[5rem] flex items-center justify-center rounded-xl bg-amber-100/80 border-2 border-amber-300/60 overflow-hidden">
              <img src={currentQuestion.leftImage?.startsWith('/') ? currentQuestion.leftImage : `/images/${currentQuestion.leftImage}`} alt="" className="h-full w-auto object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; (e.currentTarget.nextElementSibling as HTMLElement)?.classList.remove('hidden'); }} />
              <span className="hidden text-3xl font-bold text-amber-700" aria-hidden="true">{currentQuestion.left}</span>
            </div>
            <img src={`/images/${screen.visualEqualsImage}`} alt="" className="h-16 sm:h-20 w-auto object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <img src={`/images/${screen.visualQuestionImage}`} alt="" className="h-20 sm:h-24 w-auto object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          </div>
          <div className="flex items-center justify-center gap-2 sm:gap-4 mb-6 text-2xl sm:text-3xl font-bold text-gray-700" dir="rtl">
            <span>{currentQuestion.right}</span>
            <span>+</span>
            <span>{currentQuestion.left}</span>
            <span>=</span>
            <span>؟</span>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center gap-6 mt-8 mb-8" dir="rtl">
          {currentQuestion.leftImage && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
              <img src={currentQuestion.leftImage} alt={`${currentQuestion.left} items`} className="w-24 h-24 object-contain" />
            </motion.div>
          )}
          <div className="text-6xl font-bold text-blue-600">{currentQuestion.left}</div>
          <div className="text-5xl font-bold text-purple-600">+</div>
          {currentQuestion.rightImage && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }}>
              <img src={currentQuestion.rightImage} alt={`${currentQuestion.right} items`} className="w-24 h-24 object-contain" />
            </motion.div>
          )}
          <div className="text-6xl font-bold text-blue-600">{currentQuestion.right}</div>
          <div className="text-5xl font-bold text-purple-600">=</div>
          <motion.div className="text-6xl font-bold text-green-600 border-4 border-dashed border-green-400 px-6 py-3 rounded-2xl" animate={{ borderColor: selectedAnswer === currentQuestion.answer ? ['#4ade80', '#22c55e', '#4ade80'] : '#4ade80' }}>
            ?
          </motion.div>
        </div>
      )}

      <div className="mt-6 text-center mb-6">
        <AudioButton text={currentQuestion.audio} size="md" />
      </div>

      <div className={`grid gap-6 mt-8 ${isVisualMode ? 'grid-cols-3 max-w-lg mx-auto' : 'grid-cols-2'}`}>
        <AnimatePresence>
          {possibleAnswers.map((answer, index) => {
            const isSelected = selectedAnswer === answer;
            const isCorrect = answer === currentQuestion.answer;

            return (
              <motion.button
                key={answer}
                onClick={() => handleAnswerSelect(answer)}
                disabled={completed}
                initial={{ opacity: 0, y: 50 }}
                animate={{ 
                  opacity: 1, 
                  y: 0,
                  scale: isSelected ? 1.1 : 1
                }}
                exit={{ opacity: 0, scale: 0.8 }}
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
                    animate={{ scale: 1, rotate: [0, 360] }}
                    className="absolute -top-2 -right-2 text-5xl"
                  >
                    ✓
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </ScreenContainer>
  );
};
