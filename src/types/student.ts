export interface Student {
  id: string;
  name: string;
  school?: string;
  avatar?: string;
  createdAt: number;
  lastActive: number;
}

export interface ScreenAttempt {
  screenId: string;
  attempts: number;
  correctAttempts: number;
  timeSpent: number; // in seconds
  firstAttemptTime: number;
  lastAttemptTime: number;
  completed: boolean;
}

export interface StageProgress {
  stageId: string;
  screens: Record<string, ScreenAttempt>;
  completed: boolean;
  completionDate?: number;
  averageScore: number;
  totalTimeSpent: number;
}

export interface LessonProgress {
  lessonId: string;
  stages: Record<string, StageProgress>;
  startedAt: number;
  lastAccessed: number;
  completed: boolean;
  completionDate?: number;
  overallScore: number;
  totalTimeSpent: number;
  totalAttempts: number;
}

export interface StudentAnalytics {
  studentId: string;
  lessons: Record<string, LessonProgress>;
  totalLessonsCompleted: number;
  totalScreensCompleted: number;
  totalTimeSpent: number; // total across all lessons
  averageScore: number;
  improvementRate: number; // percentage improvement over time
  strengths: string[]; // areas where student excels
  areasForImprovement: string[]; // areas needing more practice
  weeklyProgress: WeeklyProgress[];
  /** Stars earned (one per unique screen completed successfully; no duplicate for same exercise). */
  totalStars: number;
  createdAt: number;
  updatedAt: number;
}

export interface WeeklyProgress {
  week: string; // YYYY-WW format
  lessonsCompleted: number;
  screensCompleted: number;
  averageScore: number;
  timeSpent: number;
}

export interface PerformanceMetric {
  date: string;
  score: number;
  screensCompleted: number;
  timeSpent: number;
}
