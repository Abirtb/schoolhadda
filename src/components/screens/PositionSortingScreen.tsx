import React, { useState } from 'react';
import { PositionSortingScreen as PositionSortingScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { motion } from 'framer-motion';

interface Props {
  screen: PositionSortingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const PositionSortingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [columns, setColumns] = useState<Record<string, string[]>>({
    start: [],
    middle: [],
    end: [],
  });
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleWordDrop = (word: PositionSortingScreenType['words'][0], targetColumn: string) => {
    // Remove from all columns first (card is "picked up")
    const newColumns = {
      start: columns.start.filter(w => w !== word.text),
      middle: columns.middle.filter(w => w !== word.text),
      end: columns.end.filter(w => w !== word.text),
    };

    const isCorrect = word.position === targetColumn;
    if (isCorrect) {
      // Only add to the column when placement is correct
      newColumns[targetColumn as keyof typeof newColumns].push(word.text);
      setColumns(newColumns);
      const newCount = screen.words.filter(w => {
        const col = newColumns[w.position as keyof typeof newColumns];
        return col.includes(w.text);
      }).length;
      setCorrectCount(newCount);
      setFeedback({ type: 'success', message: 'أحسنت!' });
    } else {
      // Wrong column: don't add the word anywhere — it stays in the pool
      setColumns(newColumns);
      const newCount = screen.words.filter(w => {
        const col = newColumns[w.position as keyof typeof newColumns];
        return col.includes(w.text);
      }).length;
      setCorrectCount(newCount);
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
    }
  };

  const availableWords = screen.words.filter(
    word => !columns.start.includes(word.text) && 
            !columns.middle.includes(word.text) && 
            !columns.end.includes(word.text)
  );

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

      <div className="mt-4 space-y-3 max-h-[75vh] overflow-auto">
        <div className="text-center text-arabic font-bold text-purple-800">
          التقدم: {correctCount} / {screen.words.length}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
          {screen.columns.map((column) => (
            <div
              key={column.id}
              className="card-lesson min-h-[140px] p-2"
              onDrop={(e) => {
                e.preventDefault();
                const wordText = e.dataTransfer.getData('text/plain');
                const word = screen.words.find(w => w.text === wordText);
                if (word) handleWordDrop(word, column.id);
              }}
              onDragOver={(e) => e.preventDefault()}
            >
              {column.image && (
                <div className="flex justify-center mb-1">
                  <img
                    src={`/images/${column.image}`}
                    alt=""
                    className="h-12 w-auto object-contain object-top rounded border border-purple-200"
                  />
                </div>
              )}
              <h3 className="text-arabic text-sm font-bold text-center mb-2 text-purple-800 leading-tight">
                {column.label}
              </h3>
              <div className="space-y-1">
                {columns[column.id as keyof typeof columns].map((word) => {
                  const wordData = screen.words.find(w => w.text === word);
                  const isCorrect = wordData?.position === column.id;
                  return (
                    <div
                      key={word}
                      className={`p-1.5 rounded text-arabic text-center text-sm ${
                        isCorrect ? 'bg-green-100 border border-green-400' : 'bg-gray-100'
                      }`}
                    >
                      {word}
                      {isCorrect && <span className="mr-1 text-green-600">✓</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <p className="text-arabic text-center text-sm text-gray-600">اسحب الكلمة إلى الجدول المناسب</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {availableWords.map((word) => (
            <motion.div
              key={word.text}
              draggable
              onDragStart={(e) => {
                (e as unknown as React.DragEvent).dataTransfer.setData('text/plain', word.text);
              }}
              className="card-lesson cursor-move hover:scale-105 transform transition-all py-2 px-3 border-2 border-purple-200/50"
            >
              <div className="flex items-center gap-1">
                <span className="text-arabic text-sm">{word.text}</span>
                <AudioButton text={word.audio} size="sm" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </ScreenContainer>
  );
};
