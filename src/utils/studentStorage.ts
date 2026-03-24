import { Student, StudentAnalytics, LessonProgress, ScreenAttempt, PerformanceMetric } from '@/types/student';
import { useDb, api } from './api';

const STUDENT_KEY = 'noor_student';
const STUDENTS_LIST_KEY = 'noor_students';
const ANALYTICS_KEY = 'noor_analytics';

// Student Management
export const getCurrentStudent = (): Student | null => {
  try {
    const stored = localStorage.getItem(STUDENT_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const saveStudent = (student: Student): void => {
  localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
  const list = getAllStudents();
  const index = list.findIndex((s) => s.id === student.id);
  if (index >= 0) list[index] = { ...student };
  else list.push({ ...student });
  localStorage.setItem(STUDENTS_LIST_KEY, JSON.stringify(list));
  if (useDb()) {
    api.saveStudent({
      id: student.id,
      name: student.name,
      school: student.school,
      createdAt: student.createdAt,
      lastActive: student.lastActive,
    }).catch(() => {});
  }
};

export const getAllStudents = (): Student[] => {
  try {
    const stored = localStorage.getItem(STUDENTS_LIST_KEY);
    let list: Student[] = stored ? JSON.parse(stored) : [];
    if (list.length === 0) {
      const current = getCurrentStudent();
      if (current) {
        list = [current];
        localStorage.setItem(STUDENTS_LIST_KEY, JSON.stringify(list));
      }
    }
    return list;
  } catch {
    return [];
  }
};

/** When using DB, fetch students from API. Optional school filter (teacher's school). */
export async function getAllStudentsFromApi(schoolFilter?: string): Promise<Student[]> {
  if (!useDb()) {
    const list = getAllStudents();
    if (schoolFilter?.trim()) return list.filter((s) => (s.school || '').trim() === schoolFilter.trim());
    return list;
  }
  const list = await api.getStudents(schoolFilter?.trim() || undefined);
  return list.map((s) => ({
    id: s.id,
    name: s.name,
    school: s.school,
    createdAt: s.createdAt,
    lastActive: s.lastActive,
  }));
}

export const updateStudentLastActive = (): void => {
  const student = getCurrentStudent();
  if (student) {
    student.lastActive = Date.now();
    saveStudent(student);
  }
};

// Analytics Management
export const getAnalytics = (studentId: string): StudentAnalytics | null => {
  try {
    const allAnalytics = getAllAnalytics();
    return allAnalytics[studentId] || null;
  } catch {
    return null;
  }
};

/** When using DB, fetch analytics from API (e.g. for Teacher view of other students). */
export async function getAnalyticsFromApi(studentId: string): Promise<StudentAnalytics | null> {
  if (!useDb()) return getAnalytics(studentId);
  try {
    const data = await api.getAnalytics(studentId);
    if (data && typeof data === 'object' && (data as StudentAnalytics).studentId) return data as StudentAnalytics;
    return null;
  } catch {
    return null;
  }
}

/** Merge analytics from API into localStorage (e.g. after student login when useDb). */
export function hydrateAnalytics(studentId: string, data: StudentAnalytics): void {
  if (typeof data.totalStars !== 'number') {
    data.totalStars = Object.values(data.lessons).reduce(
      (sum, l) => sum + Object.values(l.stages).reduce(
        (s, st) => s + Object.values(st.screens).filter(sc => sc.completed).length, 0
      ), 0
    );
  }
  const allAnalytics = getAllAnalytics();
  allAnalytics[studentId] = data;
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(allAnalytics));
}

export const getAllAnalytics = (): Record<string, StudentAnalytics> => {
  try {
    const stored = localStorage.getItem(ANALYTICS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

export const saveAnalytics = (analytics: StudentAnalytics): void => {
  const allAnalytics = getAllAnalytics();
  allAnalytics[analytics.studentId] = analytics;
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(allAnalytics));
  if (useDb()) {
    api.saveAnalytics(analytics.studentId, analytics as unknown as Record<string, unknown>).catch(() => {});
  }
};

// Screen Attempt Tracking
export const recordScreenAttempt = (
  studentId: string,
  lessonId: string,
  stageId: string,
  screenId: string,
  isCorrect: boolean,
  timeSpent: number
): void => {
  let analytics = getAnalytics(studentId);
  
  if (!analytics) {
    analytics = initializeAnalytics(studentId);
  }
  if (typeof analytics.totalStars !== 'number') {
    analytics.totalStars = 0;
  }

  // Initialize lesson if not exists
  if (!analytics.lessons[lessonId]) {
    analytics.lessons[lessonId] = {
      lessonId,
      stages: {},
      startedAt: Date.now(),
      lastAccessed: Date.now(),
      completed: false,
      overallScore: 0,
      totalTimeSpent: 0,
      totalAttempts: 0,
    };
  }

  const lesson = analytics.lessons[lessonId];
  lesson.lastAccessed = Date.now();

  // Initialize stage if not exists
  if (!lesson.stages[stageId]) {
    lesson.stages[stageId] = {
      stageId,
      screens: {},
      completed: false,
      averageScore: 0,
      totalTimeSpent: 0,
    };
  }

  const stage = lesson.stages[stageId];

  // Initialize screen if not exists
  if (!stage.screens[screenId]) {
    stage.screens[screenId] = {
      screenId,
      attempts: 0,
      correctAttempts: 0,
      timeSpent: 0,
      firstAttemptTime: Date.now(),
      lastAttemptTime: Date.now(),
      completed: false,
    };
  }

  const screen = stage.screens[screenId];
  const wasAlreadyCompleted = screen.completed;
  screen.attempts += 1;
  screen.lastAttemptTime = Date.now();
  screen.timeSpent += timeSpent;

  if (isCorrect) {
    screen.correctAttempts += 1;
    screen.completed = true;
    // Award +1 star only the first time this screen is completed (no duplicate stars)
    if (!wasAlreadyCompleted) {
      analytics.totalStars = (analytics.totalStars || 0) + 1;
    }
  }

  // Update stage metrics
  stage.totalTimeSpent += timeSpent;
  const screenScores = Object.values(stage.screens).map(s => 
    s.attempts > 0 ? (s.correctAttempts / s.attempts) * 100 : 0
  );
  stage.averageScore = screenScores.reduce((a, b) => a + b, 0) / screenScores.length || 0;

  // Update lesson metrics
  lesson.totalAttempts += 1;
  lesson.totalTimeSpent += timeSpent;
  const stageScores = Object.values(lesson.stages).map(s => s.averageScore);
  lesson.overallScore = stageScores.reduce((a, b) => a + b, 0) / stageScores.length || 0;

  // Update overall analytics
  analytics.totalScreensCompleted = Object.values(analytics.lessons).reduce(
    (sum, l) => sum + Object.values(l.stages).reduce(
      (s, st) => s + Object.values(st.screens).filter(sc => sc.completed).length, 0
    ), 0
  );

  analytics.totalTimeSpent = Object.values(analytics.lessons).reduce(
    (sum, l) => sum + l.totalTimeSpent, 0
  );

  const allScores = Object.values(analytics.lessons).map(l => l.overallScore);
  analytics.averageScore = allScores.reduce((a, b) => a + b, 0) / allScores.length || 0;

  analytics.updatedAt = Date.now();
  saveAnalytics(analytics);
};

export const markScreenCompleted = (
  studentId: string,
  lessonId: string,
  stageId: string,
  screenId: string
): void => {
  const analytics = getAnalytics(studentId);
  if (!analytics || !analytics.lessons[lessonId] || !analytics.lessons[lessonId].stages[stageId]) {
    return;
  }

  const screen = analytics.lessons[lessonId].stages[stageId].screens[screenId];
  if (screen) {
    screen.completed = true;
    saveAnalytics(analytics);
  }
};

export const markStageCompleted = (
  studentId: string,
  lessonId: string,
  stageId: string
): void => {
  const analytics = getAnalytics(studentId);
  if (!analytics || !analytics.lessons[lessonId] || !analytics.lessons[lessonId].stages[stageId]) {
    return;
  }

  const stage = analytics.lessons[lessonId].stages[stageId];
  stage.completed = true;
  stage.completionDate = Date.now();
  saveAnalytics(analytics);
};

export const markLessonCompleted = (
  studentId: string,
  lessonId: string
): void => {
  const analytics = getAnalytics(studentId);
  if (!analytics || !analytics.lessons[lessonId]) {
    return;
  }

  const lesson = analytics.lessons[lessonId];
  lesson.completed = true;
  lesson.completionDate = Date.now();
  analytics.totalLessonsCompleted = Object.values(analytics.lessons).filter(l => l.completed).length;
  saveAnalytics(analytics);
};

// Initialize analytics for new student
export const initializeAnalytics = (studentId: string): StudentAnalytics => {
  return {
    studentId,
    lessons: {},
    totalLessonsCompleted: 0,
    totalScreensCompleted: 0,
    totalTimeSpent: 0,
    averageScore: 0,
    improvementRate: 0,
    strengths: [],
    areasForImprovement: [],
    weeklyProgress: [],
    totalStars: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
};

const LESSON_PROGRESS_KEY_PREFIX = 'noor_lesson_progress_';

export interface LessonProgressPosition {
  stageIndex: number;
  screenIndex: number;
}

/** Get saved position for a lesson (per student). Returns null if none. */
export const getLessonProgressPosition = (studentId: string, lessonId: string): LessonProgressPosition | null => {
  try {
    const key = `${LESSON_PROGRESS_KEY_PREFIX}${studentId}_${lessonId}`;
    const stored = localStorage.getItem(key);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as LessonProgressPosition;
    if (typeof parsed.stageIndex !== 'number' || typeof parsed.screenIndex !== 'number') return null;
    return { stageIndex: parsed.stageIndex, screenIndex: parsed.screenIndex };
  } catch {
    return null;
  }
};

/** Save current position for a lesson (per student). */
export const setLessonProgressPosition = (
  studentId: string,
  lessonId: string,
  stageIndex: number,
  screenIndex: number
): void => {
  try {
    const key = `${LESSON_PROGRESS_KEY_PREFIX}${studentId}_${lessonId}`;
    localStorage.setItem(key, JSON.stringify({ stageIndex, screenIndex }));
    if (useDb()) {
      api.setLessonPosition(studentId, lessonId, stageIndex, screenIndex).catch(() => {});
    }
  } catch {
    // ignore
  }
};

// Get completed screens count for a specific lesson (optional analytics when from API)
export const getLessonCompletedScreens = (
  studentId: string,
  lessonId: string,
  analyticsOverride?: StudentAnalytics | null
): number => {
  const analytics = analyticsOverride ?? getAnalytics(studentId);
  if (!analytics || !analytics.lessons[lessonId]) return 0;
  const lesson = analytics.lessons[lessonId];
  return Object.values(lesson.stages).reduce(
    (sum, stage) =>
      sum + Object.values(stage.screens).filter((s) => s.completed).length,
    0
  );
};

// Get performance metrics for charts
export const getPerformanceMetrics = (studentId: string, days: number = 30): PerformanceMetric[] => {
  const analytics = getAnalytics(studentId);
  if (!analytics) return [];

  const metrics: PerformanceMetric[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Calculate metrics for this day
    let screensCompleted = 0;
    let timeSpent = 0;
    let totalScore = 0;
    let scoreCount = 0;

    Object.values(analytics.lessons).forEach(lesson => {
      Object.values(lesson.stages).forEach(stage => {
        Object.values(stage.screens).forEach(screen => {
          const screenDate = new Date(screen.lastAttemptTime).toISOString().split('T')[0];
          if (screenDate === dateStr && screen.completed) {
            screensCompleted++;
            timeSpent += screen.timeSpent;
            if (screen.attempts > 0) {
              totalScore += (screen.correctAttempts / screen.attempts) * 100;
              scoreCount++;
            }
          }
        });
      });
    });

    metrics.push({
      date: dateStr,
      score: scoreCount > 0 ? totalScore / scoreCount : 0,
      screensCompleted,
      timeSpent,
    });
  }

  return metrics;
};
