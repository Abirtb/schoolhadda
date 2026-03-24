import React, { useState, useMemo } from 'react';
import { SentenceSequencingScreen as SentenceSequencingScreenType } from '@/types/lesson';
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

const CARD_COLORS = [
  'bg-amber-100 border-amber-300',   // orange-brown
  'bg-green-100 border-green-300',   // green
  'bg-sky-100 border-sky-300',      // light blue
  'bg-yellow-100 border-amber-300',  // yellow-orange
];

interface Props {
  screen: SentenceSequencingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const SentenceSequencingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [assignments, setAssignments] = useState<Record<string, number>>({});
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const sentences = screen.sentences;
  const shuffledSentences = useMemo(() => shuffle([...sentences]), [screen.id]);
  const correctOrder = [...sentences].sort((a, b) => a.order - b.order).map(s => s.id);

  const getDisplayText = (s: (typeof sentences)[0]) => s.textVocalized ?? s.text;

  const handleAssign = (sentenceId: string) => {
    if (selectedNumber === null) return;
    setAssignments(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(id => {
        if (next[id] === selectedNumber) delete next[id];
      });
      next[sentenceId] = selectedNumber;
      return next;
    });
    setSelectedNumber(null);
  };

  const handleCheck = () => {
    const userOrder: string[] = [];
    for (let n = 1; n <= sentences.length; n++) {
      const id = Object.keys(assignments).find(id => assignments[id] === n);
      if (id) userOrder.push(id);
    }
    const isCorrect = userOrder.length === correctOrder.length &&
      userOrder.every((id, i) => id === correctOrder[i]);

    if (isCorrect) {
      setFeedback({ type: 'success', message: 'أحسنت!' });
      setCompleted(true);
    } else {
      setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
    }
  };

  const allAssigned = sentences.every(s => assignments[s.id] != null);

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
        <p className="text-center text-sm text-gray-600 mb-4">
          انقر على رقم ثم على السحابة بجانب الجملة لوضع الرقم
        </p>

        <div className="flex flex-wrap justify-center gap-3 mb-6">
          {[1, 2, 3, 4].slice(0, shuffledSentences.length).map(n => (
            <button
              key={n}
              type="button"
              onClick={() => setSelectedNumber(prev => prev === n ? null : n)}
              className={`w-12 h-12 rounded-full font-black text-lg border-2 transition-all ${
                selectedNumber === n
                  ? 'bg-green-500 text-white border-green-600 scale-110'
                  : 'bg-white border-gray-300 hover:border-green-400'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {shuffledSentences.map((sentence, index) => {
            const colorClass = CARD_COLORS[index % CARD_COLORS.length];
            const assigned = assignments[sentence.id];
            return (
              <div
                key={sentence.id}
                className={`flex items-center gap-4 flex-wrap rounded-2xl border-4 p-4 ${colorClass}`}
              >
                {sentence.image && (
                  <div className="shrink-0 w-24 h-24 rounded-xl overflow-hidden border-2 border-white/80 bg-white">
                    <img
                      src={`/images/${sentence.image}`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0 flex items-center gap-3 flex-wrap">
                  <span className="text-arabic text-xl font-medium" dir="rtl">
                    {getDisplayText(sentence)}
                  </span>
                  <AudioButton
                    text={sentence.textVocalized ?? sentence.text}
                    size="sm"
                    ttsOnly
                    className="shrink-0"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleAssign(sentence.id)}
                  className="w-14 h-12 rounded-2xl border-2 border-dashed border-gray-400 bg-white/80 flex items-center justify-center font-black text-xl text-gray-600 hover:border-green-500 hover:bg-green-50 transition-colors"
                  style={{
                    borderRadius: '50% 50% 45% 45% / 40% 40% 60% 60%',
                  }}
                  title="ضع الرقم هنا"
                >
                  {assigned != null ? assigned : '—'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center mt-6">
          <button
            onClick={handleCheck}
            className="btn-primary"
            disabled={completed || !allAssigned}
          >
            تحقق من الترتيب
          </button>
        </div>
      </div>
    </ScreenContainer>
  );
};
