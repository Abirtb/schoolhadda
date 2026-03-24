import React, { useState, useEffect } from 'react';
import { AdditionEquationFillScreen as AdditionEquationFillScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';

interface Props {
  screen: AdditionEquationFillScreenType;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

/** Dotted-line rectangle for one number (like the design: thick outline, dotted). */
function EquationBox({
  value,
  onChange,
  placeholder,
  correct,
  showResult,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  correct?: boolean;
  showResult?: boolean;
  disabled?: boolean;
}) {
  const showCorrect = showResult && correct === true;
  const showWrong = showResult && correct === false;

  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      max={20}
      value={value}
      onChange={(e) => {
        const raw = e.target.value.replace(/\D/g, '').slice(0, 2);
        const normalized = raw === '' ? '' : String(parseInt(raw, 10) || 0);
        onChange(normalized);
      }}
      placeholder={placeholder ?? '؟'}
      disabled={disabled}
      className={`
        w-16 h-14 sm:w-20 sm:h-16 text-center text-2xl sm:text-3xl font-bold rounded-xl
        border-[3px] border-dashed
        placeholder:text-gray-400
        focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-500
        disabled:opacity-90
        ${!showResult ? 'bg-gray-100 border-gray-400 text-gray-800' : ''}
        ${showCorrect ? '!border-green-500 !border-solid bg-green-50 text-green-800' : ''}
        ${showWrong ? '!border-red-400 !border-solid bg-red-50 text-red-800' : ''}
      `}
      style={!showResult ? { borderStyle: 'dashed' } : undefined}
      aria-label={placeholder}
    />
  );
}

export const AdditionEquationFillScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const questions = screen.questions ?? [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [total, setTotal] = useState('');
  const [left, setLeft] = useState('');
  const [right, setRight] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Reset all inputs and counter when switching to a different screen (e.g. cars → apples)
  useEffect(() => {
    setCurrentIndex(0);
    setTotal('');
    setLeft('');
    setRight('');
    setFeedback(null);
    setSubmitted(false);
  }, [screen.id]);

  const safeIndex = questions.length ? Math.min(currentIndex, questions.length - 1) : 0;
  const currentQuestion = questions[safeIndex];

  const imageSrc = screen.image?.startsWith('/') ? screen.image : `/images/${screen.image}`;

  const handleCheck = () => {
    if (!currentQuestion || submitted) return;

    // Normalize: "03" → 3 so leading zeros don't cause wrong marking
    const t = parseInt(total, 10);
    const l = parseInt(left, 10);
    const r = parseInt(right, 10);

    const correctTotal = Number.isFinite(t) && t === currentQuestion.answer;
    const correctLeft = Number.isFinite(l) && l === currentQuestion.left;
    const correctRight = Number.isFinite(r) && r === currentQuestion.right;
    const allCorrect = correctTotal && correctLeft && correctRight;

    setSubmitted(true);
    if (allCorrect) {
      setFeedback({ type: 'success', message: 'أحسنت! 🌟' });
      if (safeIndex < questions.length - 1) {
        setTimeout(() => {
          setCurrentIndex((prev) => prev + 1);
          setTotal('');
          setLeft('');
          setRight('');
          setSubmitted(false);
          setFeedback(null);
        }, 2000);
      }
    } else {
      setFeedback({ type: 'error', message: 'حاوِل مَرَّة أُخرى' });
      setTimeout(() => {
        setFeedback(null);
        setSubmitted(false);
      }, 2000);
    }
  };

  const canSubmit =
    currentQuestion &&
    total.trim() !== '' &&
    left.trim() !== '' &&
    right.trim() !== '' &&
    !submitted;

  const completed = submitted && safeIndex === questions.length - 1;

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
      onNext={completed ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={completed}
    >
      {feedback && (
        <Feedback type={feedback.type} message={feedback.message} onComplete={() => setFeedback(null)} />
      )}

      {/* Top: illustration with two groups (e.g. cars in ovals) and arrows to equation */}
      <div className="flex justify-center my-6">
        <img
          src={imageSrc}
          alt=""
          className="max-w-full max-h-64 sm:max-h-72 w-auto object-contain rounded-lg border-2 border-gray-200 shadow-sm"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>

      {/* Right-to-left: [ total ] = [ left ] + [ right ] → 5 = 3 + 2. Accept 5, 3, 2 (rightmost box = 5). */}
      <div className="mt-6 mb-4" dir="rtl">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4" style={{ flexDirection: 'row-reverse' }}>
          <EquationBox
            value={total}
            onChange={setTotal}
            placeholder="؟"
            correct={submitted ? parseInt(total, 10) === currentQuestion.answer : undefined}
            showResult={submitted}
            disabled={submitted}
          />
          <span className="text-2xl sm:text-3xl font-bold text-gray-700">=</span>
          <EquationBox
            value={left}
            onChange={setLeft}
            placeholder="؟"
            correct={submitted ? parseInt(left, 10) === currentQuestion.left : undefined}
            showResult={submitted}
            disabled={submitted}
          />
          <span className="text-2xl sm:text-3xl font-bold text-purple-600">+</span>
          <EquationBox
            value={right}
            onChange={setRight}
            placeholder="؟"
            correct={submitted ? parseInt(right, 10) === currentQuestion.right : undefined}
            showResult={submitted}
            disabled={submitted}
          />
        </div>
      </div>

      {currentQuestion.audio && (
        <div className="flex justify-center my-4">
          <AudioButton text={currentQuestion.audio} size="md" />
        </div>
      )}

      <div className="flex justify-center mt-6">
        <button
          type="button"
          onClick={handleCheck}
          disabled={!canSubmit}
          className="card px-8 py-4 text-xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-purple-600 hover:to-indigo-600 transition"
        >
          تحقق
        </button>
      </div>

      {questions.length > 1 && (
        <p className="text-center text-arabic text-gray-600 mt-4">
          السؤال {safeIndex + 1} من {questions.length}
        </p>
      )}
    </ScreenContainer>
  );
};
