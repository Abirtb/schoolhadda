import React, { useState } from 'react';
import { ReadingScreen as ReadingScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { getAudioUrl, playAudioFile, stopAudio, ttsPlaceholder } from '@/utils/audio';

interface Props {
  screen: ReadingScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const ReadingScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number | null>(null);
  const [isPlayingFull, setIsPlayingFull] = useState(false);

  const sentences = screen.text.split('\n').filter((s) => s.trim());

  const handlePlayFullText = async () => {
    if (isPlayingFull) {
      stopAudio();
      setIsPlayingFull(false);
      setCurrentSentenceIndex(null);
      return;
    }

    setIsPlayingFull(true);
    setCurrentSentenceIndex(null);
    try {
      const url = getAudioUrl(screen.audio);
      await playAudioFile(url);
    } catch {
      stopAudio();
      try {
        for (let i = 0; i < sentences.length; i++) {
          setCurrentSentenceIndex(i);
          await ttsPlaceholder(sentences[i].trim(), 'ar');
          await new Promise((r) => setTimeout(r, 400));
        }
      } catch (e) {
        console.error('Audio error:', e);
      }
    } finally {
      setIsPlayingFull(false);
      setCurrentSentenceIndex(null);
    }
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      instructionAudio={screen.audio}
      video={undefined}
      onNext={onComplete}
      onPrevious={onPrevious}
      showInstructionBar={false}
      showTitle={false}
    >
      <div className="space-y-6">
        <div className="flex justify-center mb-6">
          <button
            type="button"
            onClick={handlePlayFullText}
            className="btn-audio text-xl flex items-center justify-center gap-2"
          >
            <span>استمع للنص الكامل</span>
          </button>
        </div>

        {screen.image && (
          <div className="flex justify-center w-full max-w-lg mx-auto aspect-[4/3] rounded-2xl border-2 border-blue-200 overflow-hidden bg-gray-100">
            <img
              src={`/images/${screen.image}`}
              alt=""
              className="w-full h-full object-cover object-center"
            />
          </div>
        )}

        <div className="bg-white rounded-xl p-6 border-2 border-blue-200">
          <div className="space-y-4">
            {sentences.map((sentence, index) => (
              <div
                key={index}
                className={`text-arabic p-4 rounded-lg transition-all duration-300 ${
                  currentSentenceIndex === index
                    ? 'bg-yellow-200 border-2 border-yellow-400 shadow-lg scale-105'
                    : 'bg-gray-50'
                }`}
              >
                <p className="flex-1">{sentence.trim()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScreenContainer>
  );
};
