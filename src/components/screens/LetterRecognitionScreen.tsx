import React, { useState } from 'react';
import { LetterRecognitionScreen as LetterRecognitionScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { AudioButton } from '../AudioButton';
import { playAudioByIdOrTts, ttsPlaceholder } from '@/utils/audio';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  screen: LetterRecognitionScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const LetterRecognitionScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [highlightedWord, setHighlightedWord] = useState<string | null>(null);
  const [bigLetter, setBigLetter] = useState<{ syllable: string; word: string } | null>(null);

  const handleWordClick = async (word: LetterRecognitionScreenType['words'][0]) => {
    // 1. الكلمة تُقرأ — play the word first
    await playAudioByIdOrTts(word.audio, 'ar');
    // 2. يتغير لون حرف الزاي — then highlight the letter Zay in the word
    setHighlightedWord(word.text);
    // 3. ويظهر كبير على الشاشة — then show the letter large on screen
    setBigLetter({ syllable: word.syllable, word: word.text });
    // 4. ويُقرأ منفصلًا — then read the letter separately (e.g. زَ)
    await ttsPlaceholder(word.syllable, 'ar');
    // Reset after a moment
    setTimeout(() => {
      setHighlightedWord(null);
      setBigLetter(null);
    }, 1500);
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={onComplete}
      onPrevious={onPrevious}
    >
      <AnimatePresence>
        {bigLetter && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-12 shadow-2xl text-center"
            >
              <div className="text-6xl md:text-8xl font-black text-purple-800 mb-4" style={{ fontFamily: 'inherit', direction: 'rtl' }}>
                {bigLetter.syllable}
              </div>
              <div className="text-arabic text-center text-gray-600">
                من كلمة: {bigLetter.word}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {screen.words.map((word) => {
          const isHighlighted = highlightedWord === word.text;

          return (
            <div
              key={word.text}
              role="button"
              tabIndex={0}
              onClick={() => handleWordClick(word)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleWordClick(word);
                }
              }}
              className={`card transform transition-all duration-300 hover:scale-105 text-center cursor-pointer ${
                isHighlighted ? 'bg-yellow-200 border-yellow-400 glow' : ''
              }`}
            >
              {word.image && (
                <div className="relative w-full aspect-square max-h-32 mx-auto mb-3 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={`/images/${word.image}`}
                    alt=""
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
              <div className="text-arabic-huge font-bold mb-2">
                {word.text.split('').map((char, i) => (
                  <span
                    key={i}
                    className={char === 'ز' && isHighlighted ? 'text-green-600 font-black scale-125 inline-block transition-colors duration-300' : ''}
                  >
                    {char}
                  </span>
                ))}
              </div>
              <div className="text-arabic text-gray-600 mb-2">{word.syllable}</div>
              <div onClick={(e) => e.stopPropagation()}>
                <AudioButton text={word.audio} size="sm" />
              </div>
            </div>
          );
        })}
      </div>
    </ScreenContainer>
  );
};
