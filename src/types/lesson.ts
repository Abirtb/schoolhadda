export interface Lesson {
  id: string;
  title: string;
  description: string;
  stages: Stage[];
}

export interface Stage {
  id: string;
  title: string;
  screens: Screen[];
}

export type ScreenType =
  | "reading"
  | "character-selection"
  | "multiple-choice"
  | "ordering"
  | "letter-recognition"
  | "listen-and-color"
  | "word-selection"
  | "matching"
  | "position-sorting"
  | "pronunciation"
  | "syllable-completion"
  | "syllable-building"
  | "sentence-reordering"
  | "sentence-sequencing"
  | "listening-matching"
  | "number-exercise"
  | "number-comparison"
  | "addition-exercise"
  | "number-discovery"
  | "visual-counting"
  | "fill-in-choice"
  | "addition-equation-fill"
  | "image-choice-list"
  | "multiple-select"
  | "youtube-videos";

export interface BaseScreen {
  id: string;
  type: ScreenType;
  title: string;
  instruction: string;
  video?: string; // Optional MP4 video for introduction/explanation
}

export interface ReadingScreen extends BaseScreen {
  type: "reading";
  text: string;
  audio: string;
  video?: string; // MP4 video path (optional)
  image?: string; // Optional illustration (e.g. olive-harvest.png)
}

export interface CharacterSelectionScreen extends BaseScreen {
  type: "character-selection";
  characters: Character[];
  correctAnswer: string[];
  /** "match" = link name to picture; "order" = tap stages in sequence 1→2→3→4. Default: match */
  mode?: "match" | "order";
}

export interface Character {
  id: string;
  name: string;
  image: string;
}

export interface MultipleChoiceScreen extends BaseScreen {
  type: "multiple-choice";
  choices: Choice[];
  /** Optional image shown above the choices (e.g. for "choose correct stage" exercises) */
  image?: string;
  /** Repeat the image N times (e.g. 6 apples for counting exercises) */
  imageCount?: number;
  /** Optional second image (e.g. for "observe and compare" exercises with two pictures) */
  image2?: string;
  /** Optional custom success message (e.g. "أحسنت! 🌟") */
  successMessage?: string;
  /** Optional custom error message (e.g. "حاوِل مَرَّة أُخرى") */
  errorMessage?: string;
}

export interface Choice {
  id: string;
  text: string;
  correct: boolean;
  /** Optional image for the choice (e.g. for "tap the light object" exercises) */
  image?: string;
}

export interface FillInChoiceScreen extends BaseScreen {
  type: "fill-in-choice";
  /** Shared list of options (e.g. رَضِيعٌ، طِفْلٌ، شابٌ، شَيْخٌ) */
  choices: FillInChoiceOption[];
  /** Questions: each has a sentence and the id of the correct option */
  questions: FillInChoiceQuestion[];
}

export interface FillInChoiceOption {
  id: string;
  text: string;
}

export interface FillInChoiceQuestion {
  id: string;
  /** The sentence with blank (e.g. أَنَا قَوِيٌّ وَنَشِيطٌ ... فَأَنَا: ___) */
  text: string;
  /** id of the correct choice from choices */
  correctChoiceId: string;
}

export interface ImageChoiceListScreen extends BaseScreen {
  type: "image-choice-list";
  /** Items: each has an image and the id of the correct choice */
  items: ImageChoiceListItem[];
  /** Shared choices (e.g. خفيف, ثقيل) */
  choices: ImageChoiceOption[];
}

export interface ImageChoiceListItem {
  id: string;
  image: string;
  correctChoiceId: string;
}

export interface ImageChoiceOption {
  id: string;
  text: string;
}

export interface MultipleSelectScreen extends BaseScreen {
  type: "multiple-select";
  /** Choices: user selects all that apply; correct=true means this choice must be selected for full marks */
  choices: Choice[];
}

export interface OrderingScreen extends BaseScreen {
  type: "ordering";
  sentences: OrderingSentence[];
}

export interface OrderingSentence {
  id: string;
  text: string;
  order: number;
  /** Optional image (e.g. for ordering growth stages with pictures) */
  image?: string;
}

export interface LetterRecognitionScreen extends BaseScreen {
  type: "letter-recognition";
  words: LetterWord[];
}

export interface LetterWord {
  text: string;
  syllable: string;
  audio: string;
  image?: string; // optional illustration (e.g. zayt.png, manzil.png, khubz.png)
}

export interface ListenAndColorScreen extends BaseScreen {
  type: "listen-and-color";
  items: ListenItem[];
}

export interface ListenItem {
  id: string;
  word: string;
  hasZay: boolean;
  /** Line / "before" image (always shown for items without ز; shown for items with ز until lit). */
  image: string;
  /** Colored / "after" image — only for items with ز; shown when the child has clicked and lit the picture. */
  imageColored?: string;
  audio: string;
}

export interface WordSelectionScreen extends BaseScreen {
  type: "word-selection";
  sentence: string;
  words: WordSelectionItem[];
}

export interface WordSelectionItem {
  text: string;
  /** Optional vocalized form (with tashkeel) for display. Falls back to text if omitted. */
  textVocalized?: string;
  hasZay: boolean;
  position: number;
}

export interface MatchingScreen extends BaseScreen {
  type: "matching";
  pairs: MatchingPair[];
}

export interface MatchingPair {
  word: string;
  image: string;
  audio: string;
  /** When set, show this emoji instead of loading image (e.g. for animal–food matching) */
  imageEmoji?: string;
}

export interface PositionSortingScreen extends BaseScreen {
  type: "position-sorting";
  words: PositionWord[];
  columns: PositionColumn[];
  /** Optional image showing placement of the letter (e.g. ز) as reference */
  referenceImage?: string;
}

export interface PositionWord {
  text: string;
  position: "start" | "middle" | "end";
  audio: string;
}

export interface PositionColumn {
  id: string;
  label: string;
  /** Optional small image for this column (e.g. ز placement reference) */
  image?: string;
}

export interface PronunciationScreen extends BaseScreen {
  type: "pronunciation";
  syllables: SyllableLine[];
}

export interface SyllableLine {
  text: string;
  audio: string;
}

export interface SyllableCompletionScreen extends BaseScreen {
  type: "syllable-completion";
  questions: SyllableQuestion[];
}

export interface SyllableQuestion {
  id: string;
  partial: string;
  target: string;
  /** Optional image for the target word (e.g. zaytoon.png for زيتون). */
  image?: string;
  choices: Choice[];
}

export interface SyllableBuildingScreen extends BaseScreen {
  type: "syllable-building";
  words: SyllableBuildingWord[];
}

export interface SyllableBuildingWord {
  id: string;
  target: string;
  image: string;
  syllables: string[];
  audio: string;
}

export interface SentenceReorderingScreen extends BaseScreen {
  type: "sentence-reordering";
  sentences: SentenceExercise[];
}

export interface SentenceExercise {
  id: string;
  words: string[];
  /** Optional vocalized (tashkeel) form for each word, 1:1 with words */
  wordsVocalized?: string[];
  correct: string[];
  audio: string;
}

export interface SentenceSequencingScreen extends BaseScreen {
  type: "sentence-sequencing";
  sentences: SentenceSequencingSentence[];
}

export interface SentenceSequencingSentence {
  id: string;
  text: string;
  /** Optional vocalized (tashkeel) form for display */
  textVocalized?: string;
  /** Correct position in sequence (1-based: 1 = first, 2 = second, ...) */
  order: number;
  audio?: string;
  /** Optional image path (e.g. /images/walid-wake.png) for phrase–picture match */
  image?: string;
}

export interface ListeningMatchingScreen extends BaseScreen {
  type: "listening-matching";
  sentences: ListeningSentence[];
}

export interface ListeningSentence {
  id: string;
  text: string;
  image: string;
  audio: string;
  /** When true, use TTS with sentence text instead of audio file */
  ttsOnly?: boolean;
}

export interface NumberExerciseScreen extends BaseScreen {
  type: "number-exercise";
  numbers: NumberItem[];
  targetRange?: { min: number; max: number };
}

export interface NumberItem {
  value: number;
  display: string;
  image?: string;
  audio: string;
}

export interface NumberComparisonScreen extends BaseScreen {
  type: "number-comparison";
  comparisons: ComparisonItem[];
}

export interface ComparisonItem {
  id: string;
  left: { value: number; image?: string; label?: string };
  right: { value: number; image?: string; label?: string };
  correct: "left" | "right" | "equal";
  audio: string;
}

export interface AdditionExerciseScreen extends BaseScreen {
  type: "addition-exercise";
  questions: AdditionQuestion[];
  /** Visual addition game: images for ? = and + (e.g. addition-question.png). When set, equation is shown as [ ? ] [ = ] [ leftBasket ] [ + ] [ rightBasket ]. */
  visualQuestionImage?: string;
  visualEqualsImage?: string;
  visualPlusImage?: string;
}

export interface AdditionQuestion {
  id: string;
  left: number;
  right: number;
  answer: number;
  leftImage?: string;
  rightImage?: string;
  audio: string;
}

/** Visual addition with grouped illustration and three fill-in rectangles: [ total ] = [ left ] + [ right ]. */
export interface AdditionEquationFillScreen extends BaseScreen {
  type: "addition-equation-fill";
  /** Image showing the two groups (e.g. cars in ovals) and arrows to the equation boxes. */
  image: string;
  /** Questions: each has left + right = answer (e.g. 3 + 2 = 5). */
  questions: AdditionEquationFillQuestion[];
}

export interface AdditionEquationFillQuestion {
  id: string;
  left: number;
  right: number;
  answer: number;
  audio?: string;
}

export interface NumberDiscoveryScreen extends BaseScreen {
  type: "number-discovery";
  exercises: DiscoveryExercise[];
}

export interface DiscoveryExercise {
  id: string;
  items: { image: string; count: number }[];
  targetNumber: number;
  audio: string;
}

export interface VisualCountingScreen extends BaseScreen {
  type: "visual-counting";
  exercises: CountingExercise[];
}

export interface CountingExercise {
  id: string;
  items: { image: string; count: number }[];
  question: string;
  correctAnswer: number;
  audio: string;
}

export interface YoutubeVideosScreen extends BaseScreen {
  type: "youtube-videos";
  videos: { id: string; title: string; url: string }[];
}

export type Screen =
  | ReadingScreen
  | CharacterSelectionScreen
  | MultipleChoiceScreen
  | FillInChoiceScreen
  | ImageChoiceListScreen
  | MultipleSelectScreen
  | OrderingScreen
  | LetterRecognitionScreen
  | ListenAndColorScreen
  | WordSelectionScreen
  | MatchingScreen
  | PositionSortingScreen
  | PronunciationScreen
  | SyllableCompletionScreen
  | SyllableBuildingScreen
  | SentenceReorderingScreen
  | SentenceSequencingScreen
  | ListeningMatchingScreen
  | NumberExerciseScreen
  | NumberComparisonScreen
  | AdditionExerciseScreen
  | AdditionEquationFillScreen
  | NumberDiscoveryScreen
  | VisualCountingScreen
  | YoutubeVideosScreen;

export interface UserProgress {
  lessonId: string;
  stageId: string;
  screenId: string;
  completed: boolean;
  score?: number;
  timestamp: number;
}
