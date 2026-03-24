import React from 'react';
import { Screen } from '@/types/lesson';
import { ReadingScreen } from './screens/ReadingScreen';
import { CharacterSelectionScreen } from './screens/CharacterSelectionScreen';
import { MultipleChoiceScreen } from './screens/MultipleChoiceScreen';
import { FillInChoiceScreen } from './screens/FillInChoiceScreen';
import { ImageChoiceListScreen } from './screens/ImageChoiceListScreen';
import { MultipleSelectScreen } from './screens/MultipleSelectScreen';
import { OrderingScreen } from './screens/OrderingScreen';
import { LetterRecognitionScreen } from './screens/LetterRecognitionScreen';
import { ListenAndColorScreen } from './screens/ListenAndColorScreen';
import { WordSelectionScreen } from './screens/WordSelectionScreen';
import { MatchingScreen } from './screens/MatchingScreen';
import { PositionSortingScreen } from './screens/PositionSortingScreen';
import { PronunciationScreen } from './screens/PronunciationScreen';
import { SyllableCompletionScreen } from './screens/SyllableCompletionScreen';
import { SyllableBuildingScreen } from './screens/SyllableBuildingScreen';
import { SentenceReorderingScreen } from './screens/SentenceReorderingScreen';
import { SentenceSequencingScreen } from './screens/SentenceSequencingScreen';
import { ListeningMatchingScreen } from './screens/ListeningMatchingScreen';
import { NumberExerciseScreen } from './screens/NumberExerciseScreen';
import { NumberComparisonScreen } from './screens/NumberComparisonScreen';
import { AdditionExerciseScreen } from './screens/AdditionExerciseScreen';
import { AdditionEquationFillScreen } from './screens/AdditionEquationFillScreen';
import { NumberDiscoveryScreen } from './screens/NumberDiscoveryScreen';
import { VisualCountingScreen } from './screens/VisualCountingScreen';
import { YoutubeVideosScreen } from './screens/YoutubeVideosScreen';

interface ScreenRouterProps {
  screen: Screen;
  onComplete: (isCorrect?: boolean) => void;
  onPrevious?: () => void;
}

export const ScreenRouter: React.FC<ScreenRouterProps> = ({ screen, onComplete, onPrevious }) => {
  switch (screen.type) {
    case 'reading':
      return <ReadingScreen screen={screen} onComplete={() => onComplete(true)} onPrevious={onPrevious} />;
    case 'character-selection':
      return <CharacterSelectionScreen screen={screen} onComplete={() => onComplete(true)} onPrevious={onPrevious} />;
    case 'multiple-choice':
      return <MultipleChoiceScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'fill-in-choice':
      return <FillInChoiceScreen screen={screen} onComplete={() => onComplete(true)} onPrevious={onPrevious} />;
    case 'image-choice-list':
      return <ImageChoiceListScreen screen={screen} onComplete={() => onComplete(true)} onPrevious={onPrevious} />;
    case 'multiple-select':
      return <MultipleSelectScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'ordering':
      return <OrderingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'letter-recognition':
      return <LetterRecognitionScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'listen-and-color':
      return <ListenAndColorScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'word-selection':
      return <WordSelectionScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'matching':
      return <MatchingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'position-sorting':
      return <PositionSortingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'pronunciation':
      return <PronunciationScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'syllable-completion':
      return <SyllableCompletionScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'syllable-building':
      return <SyllableBuildingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'sentence-reordering':
      return <SentenceReorderingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'sentence-sequencing':
      return <SentenceSequencingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'listening-matching':
      return <ListeningMatchingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'number-exercise':
      return <NumberExerciseScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'number-comparison':
      return <NumberComparisonScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'addition-exercise':
      return <AdditionExerciseScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'addition-equation-fill':
      return <AdditionEquationFillScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'number-discovery':
      return <NumberDiscoveryScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'visual-counting':
      return <VisualCountingScreen screen={screen} onComplete={onComplete} onPrevious={onPrevious} />;
    case 'youtube-videos':
      return <YoutubeVideosScreen screen={screen} onComplete={() => onComplete(true)} onPrevious={onPrevious} />;
    default:
      return <div>Unknown screen type</div>;
  }
};
