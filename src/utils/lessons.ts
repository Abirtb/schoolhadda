import { Lesson } from '@/types/lesson';

// Import all lessons (zay split into 5 parts: شمول، تحليل، تركيب، انتاج كتابي، خط)
import zayShomoolLesson from '@/data/lessons/zay-shomool.json';
import zayTahleelLesson from '@/data/lessons/zay-tahleel.json';
import zayTarkebLesson from '@/data/lessons/zay-tarkeb.json';
import zayIntajLesson from '@/data/lessons/zay-intaj.json';
import zayKhatLesson from '@/data/lessons/zay-khat.json';
import humanGrowthLesson from '@/data/lessons/human-growth.json';
import comparisonLesson from '@/data/lessons/comparison.json';
import animalNutritionLesson from '@/data/lessons/animal-nutrition.json';
import numbers1119Lesson from '@/data/lessons/numbers-11-19.json';
import numberDiscoveryLesson from '@/data/lessons/number-discovery.json';
import jam3Lesson from '@/data/lessons/jam3.json';

const lessonsMap: Record<string, Lesson> = {
  'zay-shomool': zayShomoolLesson as Lesson,
  'zay-tahleel': zayTahleelLesson as Lesson,
  'zay-tarkeb': zayTarkebLesson as Lesson,
  'zay-intaj': zayIntajLesson as Lesson,
  'zay-khat': zayKhatLesson as Lesson,
  'human-growth': humanGrowthLesson as Lesson,
  'comparison': comparisonLesson as Lesson,
  'animal-nutrition': animalNutritionLesson as Lesson,
  'numbers-11-19': numbers1119Lesson as Lesson,
  'number-discovery': numberDiscoveryLesson as Lesson,
  'jam3': jam3Lesson as Lesson,
};

/** Section ids for the two main entry sections. */
export const SECTION_ARABIC = 'arabic';
export const SECTION_SCIENCE = 'science';

/** Lesson id -> section (only these two sections). */
export const lessonSection: Record<string, string> = {
  'zay-shomool': SECTION_ARABIC,
  'zay-tahleel': SECTION_ARABIC,
  'zay-tarkeb': SECTION_ARABIC,
  'zay-intaj': SECTION_ARABIC,
  'zay-khat': SECTION_ARABIC,
  'human-growth': SECTION_SCIENCE,
  'comparison': SECTION_SCIENCE,
  'animal-nutrition': SECTION_SCIENCE,
  'numbers-11-19': SECTION_SCIENCE,
  'number-discovery': SECTION_SCIENCE,
  'jam3': SECTION_SCIENCE,
};

export const getAllLessons = (): Lesson[] => {
  return Object.values(lessonsMap);
};

export const getLessonById = (id: string): Lesson | undefined => {
  return lessonsMap[id];
};

export const getLessonIds = (): string[] => {
  return Object.keys(lessonsMap);
};

export const getLessonsBySection = (section: string): Lesson[] => {
  return getAllLessons().filter((l) => lessonSection[l.id] === section);
};
