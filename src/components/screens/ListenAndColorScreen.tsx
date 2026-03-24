import React, { useState } from 'react';
import { ListenAndColorScreen as ListenAndColorScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { Feedback } from '../Feedback';
import { playAudioByIdOrTts } from '@/utils/audio';

interface Props {
  screen: ListenAndColorScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const ListenAndColorScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [colored, setColored] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleItemClick = async (item: ListenAndColorScreenType['items'][0]) => {
    await playAudioByIdOrTts(item.audio, 'ar');

    if (item.hasZay) {
      // الصورة اللي فيها ز تضيء
      const newColored = new Set(colored);
      if (newColored.has(item.id)) {
        newColored.delete(item.id);
      } else {
        newColored.add(item.id);
      }
      setColored(newColored);
      setFeedback({ type: 'success', message: 'أحسنت!' });
    }
    // الأخرى تبقى بلا تغيير — لا رسالة خطأ، لا تغيير في الشكل
  };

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

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-8">
        {screen.items.map((item) => {
          const isLit = colored.has(item.id) && item.hasZay;

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => handleItemClick(item)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleItemClick(item); } }}
              className={`card cursor-pointer transform transition-all duration-300 hover:scale-105 relative overflow-hidden ${
                isLit ? 'ring-4 ring-amber-400 shadow-xl bg-amber-50' : ''
              }`}
            >
              <div className="w-full aspect-square min-h-[10rem] rounded-xl mb-3 overflow-hidden bg-gray-100 flex items-center justify-center relative">
                {item.image ? (
                  <>
                    <img
                      src={isLit && item.hasZay && item.imageColored
                        ? `/images/${item.imageColored}`
                        : `/images/${item.image}`}
                      alt=""
                      className={`w-full h-full object-contain transition-all duration-300 ${
                        !isLit && item.image === item.imageColored ? 'grayscale' : ''
                      }`}
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (isLit && item.imageColored && el.src.includes(item.imageColored)) {
                          el.src = `/images/${item.image}`;
                          el.onerror = null;
                        } else {
                          el.style.display = 'none';
                        }
                      }}
                    />
                    {isLit && item.hasZay && !item.imageColored && (
                      <div className="absolute inset-0 pointer-events-none bg-amber-200/40 mix-blend-multiply" aria-hidden />
                    )}
                  </>
                ) : (
                  <span className="text-4xl text-gray-400">?</span>
                )}
              </div>
              <div className="text-center">
                <h3 className="text-arabic-large font-bold">{item.word}</h3>
              </div>
              {isLit && (
                <div className="absolute top-2 right-2 text-lg font-black text-amber-600">✓</div>
              )}
            </div>
          );
        })}
      </div>
    </ScreenContainer>
  );
};
