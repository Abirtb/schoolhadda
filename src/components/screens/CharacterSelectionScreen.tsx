import React, { useState, useMemo } from 'react';
import { CharacterSelectionScreen as CharacterSelectionScreenType } from '@/types/lesson';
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

interface Props {
  screen: CharacterSelectionScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const CharacterSelectionScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const mode = screen.mode ?? 'match';

  const [selectedNameId, setSelectedNameId] = useState<string | null>(null);
  const [selectedPictureId, setSelectedPictureId] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const nameRow = useMemo(() => shuffle([...screen.characters]), [screen.id, screen.characters]);
  const pictureRow = useMemo(() => shuffle([...screen.characters]), [screen.id, screen.characters]);
  const orderRow = useMemo(() => shuffle([...screen.characters]), [screen.id, screen.characters]);

  const handleNameClick = (characterId: string) => {
    if (matched.has(characterId)) return;
    setSelectedNameId((prev) => (prev === characterId ? null : characterId));
    setSelectedPictureId(null);
  };

  const handlePictureClick = (characterId: string) => {
    if (matched.has(characterId)) return;

    if (selectedNameId !== null) {
      if (selectedNameId === characterId) {
        setMatched((prev) => new Set([...prev, characterId]));
        setSelectedNameId(null);
        setSelectedPictureId(null);
        setFeedback({ type: 'success', message: 'أحسنت!' });
      } else {
        setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
        setSelectedNameId(null);
        setSelectedPictureId(null);
      }
    } else {
      setSelectedPictureId((prev) => (prev === characterId ? null : characterId));
      setSelectedNameId(null);
    }
  };

  const handleOrderClick = (characterId: string) => {
    if (selectedOrder.includes(characterId)) return;
    const next = [...selectedOrder, characterId];
    setSelectedOrder(next);
    if (next.length === screen.characters.length) {
      const correct = screen.correctAnswer.every((id, i) => id === next[i]);
      if (correct) {
        setFeedback({ type: 'success', message: 'أحسنت!' });
      } else {
        setFeedback({ type: 'error', message: 'حاول مرة أخرى' });
        setSelectedOrder([]);
      }
    }
  };

  const isOrderComplete = mode === 'order' && selectedOrder.length === screen.characters.length;
  const isMatchComplete = mode === 'match' && matched.size === screen.characters.length;
  const completed = isOrderComplete || isMatchComplete;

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

      <div className="mt-4 space-y-4 max-w-4xl mx-auto">
        {mode === 'order' ? (
          <>
            <p className="text-arabic text-center text-gray-700 text-base shrink-0">
              اضْغَطْ عَلَى المَرَاحِلِ بِالتَّرْتِيبِ: ١ ثُمَّ ٢ ثُمَّ ٣ ثُمَّ ٤
            </p>
            <div className={`grid gap-3 shrink-0 ${screen.characters.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
              {orderRow.map((character) => {
                const index = selectedOrder.indexOf(character.id);
                const isSelected = index >= 0;
                const orderNum = index + 1;
                return (
                  <button
                    key={`order-${character.id}`}
                    type="button"
                    onClick={() => !completed && handleOrderClick(character.id)}
                    disabled={completed}
                    className={`card-lesson p-2 transform transition-all duration-300 relative text-center overflow-hidden ${
                      isSelected ? 'bg-green-50 border-green-400 ring-2 ring-green-300' : 'hover:scale-105'
                    } ${completed ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <div className="relative w-full aspect-[3/4] max-h-[18vh] mx-auto bg-gradient-to-br from-purple-200 to-blue-200 rounded-lg overflow-hidden mb-2">
                      {character.image && (
                        <img
                          src={`/images/${character.image}`}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover object-[50%_20%]"
                          loading="eager"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                    <h3 className="text-arabic text-sm font-bold line-clamp-2 leading-tight">{character.name}</h3>
                    <div onClick={(e) => e.stopPropagation()} className="flex justify-center mt-1">
                      <AudioButton text={character.name} size="sm" ttsOnly />
                    </div>
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-6 h-6 rounded-full bg-green-500 text-white text-sm font-black flex items-center justify-center">
                        {orderNum}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <p className="text-arabic text-center text-gray-700 text-base shrink-0">اختر الاسم الذي يناسب كل صورة</p>
            {/* Row of names (shuffled) — match to pictures below. */}
            <div className={`grid gap-3 shrink-0 ${screen.characters.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
              {nameRow.map((character) => {
                const isSelected = selectedNameId === character.id;
                const isMatched = matched.has(character.id);
                return (
                  <div
                    key={`name-${character.id}`}
                    role="button"
                    tabIndex={isMatched ? -1 : 0}
                    aria-pressed={isSelected}
                    aria-disabled={isMatched}
                    onClick={() => !isMatched && handleNameClick(character.id)}
                    onKeyDown={(e) => {
                      if (isMatched) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleNameClick(character.id);
                      }
                    }}
                    className={`card-lesson p-3 transform transition-all duration-300 relative text-center cursor-pointer ${
                      isSelected ? 'bg-blue-100 border-blue-500 scale-105 ring-2 ring-blue-300' : ''
                    } ${isMatched ? 'bg-green-50 border-green-400 opacity-90 cursor-default' : 'hover:scale-105'}`}
                  >
                    <h3 className="text-arabic text-base font-bold mb-1 line-clamp-2 leading-tight">{character.name}</h3>
                    <div onClick={(e) => e.stopPropagation()} className="flex justify-center">
                      <AudioButton text={character.name} size="sm" ttsOnly />
                    </div>
                    {isMatched && (
                      <div className="absolute top-1 right-1 text-sm font-black text-green-600">✓</div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Row of pictures (shuffled) — match to names above. */}
            <div className={`grid gap-3 ${screen.characters.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
              {pictureRow.map((character) => {
                const isSelected = selectedPictureId === character.id;
                const isMatched = matched.has(character.id);
                return (
                  <button
                    key={`pic-${character.id}`}
                    type="button"
                    onClick={() => handlePictureClick(character.id)}
                    disabled={isMatched}
                    className={`card-lesson p-1 transform transition-all duration-300 relative overflow-hidden ${
                      isSelected ? 'bg-blue-100 border-blue-500 scale-105 ring-2 ring-blue-300' : ''
                    } ${isMatched ? 'bg-green-50 border-green-400 opacity-90' : 'hover:scale-105'}`}
                  >
                    <div className="relative w-full aspect-[3/4] max-h-[20vh] mx-auto bg-gradient-to-br from-purple-200 to-blue-200 rounded-lg overflow-hidden">
                      <span className="absolute inset-0 flex items-center justify-center text-2xl font-black text-white/60 pointer-events-none" aria-hidden="true">?</span>
                      {character.image && (
                        <img
                          src={`/images/${character.image}`}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover object-[50%_20%]"
                          loading="eager"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                    {isMatched && (
                      <div className="absolute top-1 right-1 text-sm font-black text-green-600">✓</div>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </ScreenContainer>
  );
};
