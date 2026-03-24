import { UserProgress } from '@/types/lesson';

const STORAGE_KEY = 'noor_progress';

export const saveProgress = (progress: UserProgress): void => {
  const allProgress = getProgress();
  const existingIndex = allProgress.findIndex(
    (p) => p.lessonId === progress.lessonId && p.stageId === progress.stageId && p.screenId === progress.screenId
  );

  if (existingIndex >= 0) {
    allProgress[existingIndex] = progress;
  } else {
    allProgress.push(progress);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(allProgress));
};

export const getProgress = (): UserProgress[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const getProgressForLesson = (lessonId: string): UserProgress[] => {
  return getProgress().filter((p) => p.lessonId === lessonId);
};

export const getProgressForScreen = (
  lessonId: string,
  stageId: string,
  screenId: string
): UserProgress | undefined => {
  return getProgress().find(
    (p) => p.lessonId === lessonId && p.stageId === stageId && p.screenId === screenId
  );
};

export const clearProgress = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
