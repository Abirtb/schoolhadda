import React, { useState } from 'react';
import { SentenceReorderingScreen as SentenceReorderingScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { AudioButton } from '../AudioButton';
import { ttsPlaceholder } from '@/utils/audio';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Props {
  screen: SentenceReorderingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

const initialWordOrders = (sentences: { id: string; words: string[] }[]) =>
  Object.fromEntries(sentences.map(s => [s.id, shuffle([...s.words])]));

export const SentenceReorderingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [wordOrders, setWordOrders] = useState<Record<string, string[]>>(() =>
    initialWordOrders(screen.sentences)
  );
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [draggedWord, setDraggedWord] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const currentSentence = screen.sentences[currentSentenceIndex];
  const currentOrder = wordOrders[currentSentence.id] || [];

  const getDisplayWord = (word: string) => {
    const idx = currentSentence.words.indexOf(word);
    if (idx === -1) return word;
    return currentSentence.wordsVocalized?.[idx] ?? word;
  };

  const handleReorder = (newOrder: string[]) => {
    setWordOrders({ ...wordOrders, [currentSentence.id]: newOrder });
  };

  const handleWordClick = (index: number) => {
    if (selectedIndex === null) {
      setSelectedIndex(index);
      return;
    }
    if (selectedIndex === index) {
      setSelectedIndex(null);
      return;
    }
    const newOrder = [...currentOrder];
    const a = newOrder[selectedIndex];
    const b = newOrder[index];
    newOrder[selectedIndex] = b;
    newOrder[index] = a;
    handleReorder(newOrder);
    setSelectedIndex(null);
  };

  const handleDragStart = (e: React.DragEvent, word: string) => {
    setDraggedWord(word);
    setSelectedIndex(null);
    e.dataTransfer.setData('text/plain', word);
    e.dataTransfer.effectAllowed = 'move';
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    e.dataTransfer.setDragImage(el, e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    setDragOverIndex(null);
    setDraggedWord(null);
    const word = e.dataTransfer.getData('text/plain');
    if (!word || !currentOrder.includes(word)) return;
    const fromIndex = currentOrder.indexOf(word);
    if (fromIndex === -1 || fromIndex === dropIndex) return;
    const newOrder = [...currentOrder];
    newOrder.splice(fromIndex, 1);
    newOrder.splice(dropIndex, 0, word);
    handleReorder(newOrder);
  };

  const handleDragEnd = () => {
    setDraggedWord(null);
    setDragOverIndex(null);
  };

  const handleCheck = () => {
    const isCorrect = JSON.stringify(currentOrder) === JSON.stringify(currentSentence.correct);
    
    if (isCorrect) {
      setCompleted(new Set([...completed, currentSentence.id]));
      setFeedback({ type: 'success', message: 'أحسنت!' });
      const sentenceToSpeak = currentOrder.map(w => getDisplayWord(w)).join(' ');
      ttsPlaceholder(sentenceToSpeak, 'ar');

      if (currentSentenceIndex < screen.sentences.length - 1) {
        setTimeout(() => {
          setCurrentSentenceIndex(currentSentenceIndex + 1);
          setFeedback(null);
        }, 2000);
      }
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
    }
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={completed.size === screen.sentences.length ? onComplete : undefined}
      onPrevious={onPrevious}
      showNext={completed.size === screen.sentences.length}
    >
      {feedback && (
        <Feedback
          type={feedback.type}
          message={feedback.message}
          onComplete={() => setFeedback(null)}
        />
      )}

      <div className="mt-8">
        <div className="text-center mb-6">
          <span className="text-arabic-large font-bold text-purple-800">
            الجملة {currentSentenceIndex + 1} من {screen.sentences.length}
          </span>
        </div>

        <p className="text-center text-sm text-gray-600 mb-2">
          اسحب الكلمات لترتيبها، أو انقر على كلمة ثم على أخرى لتبديلهما
        </p>
        <div className="card mb-6">
          <div className="flex flex-wrap gap-3 justify-center">
            {currentOrder.map((word, index) => (
              <div
                key={`${word}-${index}`}
                role="button"
                tabIndex={0}
                draggable
                onClick={() => handleWordClick(index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleWordClick(index);
                  }
                }}
                onDragStart={(e) => handleDragStart(e, word)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                style={{ userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'none' }}
                className={`card cursor-grab active:cursor-grabbing select-none transition-all ${
                  draggedWord === word ? 'opacity-50 scale-95' : ''
                } ${dragOverIndex === index ? 'ring-4 ring-green-400 scale-105' : ''} ${
                  selectedIndex === index ? 'ring-4 ring-blue-400 scale-105' : ''
                } hover:scale-105`}
              >
                <span className="text-arabic-large font-bold">{getDisplayWord(word)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <button onClick={handleCheck} className="btn-primary" disabled={completed.has(currentSentence.id)}>
            تحقق من الجملة
          </button>
          <AudioButton text={currentSentence.audio} size="md" />
        </div>

        {completed.has(currentSentence.id) && (
          <div className="text-center mt-4">
            <p className="text-arabic-large text-green-700 font-bold">✓ تم بنجاح!</p>
          </div>
        )}
      </div>
    </ScreenContainer>
  );
};
