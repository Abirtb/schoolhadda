import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lesson } from '@/types/lesson';
import { ScreenRouter } from '@/components/ScreenRouter';
import { ProgressIndicator } from '@/components/ProgressIndicator';
import { getCurrentStudent } from '@/utils/studentStorage';
import { recordScreenAttempt, markScreenCompleted, markStageCompleted, markLessonCompleted, getLessonProgressPosition, setLessonProgressPosition, getLessonCompletedScreens } from '@/utils/studentStorage';
import { getLessonById } from '@/utils/lessons';
import { useDb, api } from '@/utils/api';

/** Convert flat screen index (0-based) to stage + screen indices. */
function flatIndexToPosition(lesson: Lesson, flatIndex: number): { stageIndex: number; screenIndex: number } {
  let remaining = Math.max(0, flatIndex);
  for (let s = 0; s < lesson.stages.length; s++) {
    const screenCount = lesson.stages[s].screens.length;
    if (remaining < screenCount) {
      return { stageIndex: s, screenIndex: remaining };
    }
    remaining -= screenCount;
  }
  const last = lesson.stages.length - 1;
  const lastCount = lesson.stages[last]?.screens?.length ?? 1;
  return { stageIndex: last, screenIndex: Math.max(0, lastCount - 1) };
}

export const LessonPlayer: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const useBackend = useDb();
  const [lesson, setLesson] = useState<Lesson | null>(null);

  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [currentScreenIndex, setCurrentScreenIndex] = useState(0);
  const [lessonFinished, setLessonFinished] = useState(false);
  const screenStartTime = useRef<number>(Date.now());
  const attemptCount = useRef<number>(0);
  const positionRef = useRef({ stageIndex: 0, screenIndex: 0 });
  const lessonIdRef = useRef<string | null>(null);

  positionRef.current = { stageIndex: currentStageIndex, screenIndex: currentScreenIndex };
  if (lesson) lessonIdRef.current = lesson.id;

  // Load lesson and restore position (from localStorage or API when useDb)
  useEffect(() => {
    if (!lessonId) return;
    const loadedLesson = getLessonById(lessonId);
    if (!loadedLesson) {
      navigate('/lessons');
      return;
    }
    setLesson(loadedLesson);

    const student = getCurrentStudent();
    if (!student) return;

    const totalScreens = loadedLesson.stages.reduce((sum, st) => sum + st.screens.length, 0);

    const applyPosition = (saved: { stageIndex: number; screenIndex: number } | null) => {
      if (saved != null && typeof saved.stageIndex === 'number' && typeof saved.screenIndex === 'number') {
        const maxStage = loadedLesson.stages.length - 1;
        const maxScreen = loadedLesson.stages[saved.stageIndex]?.screens?.length ?? 0;
        if (maxScreen > 0) {
          const stageIndex = Math.max(0, Math.min(saved.stageIndex, maxStage));
          const screenIndex = Math.max(0, Math.min(saved.screenIndex, (loadedLesson.stages[stageIndex]?.screens?.length ?? 1) - 1));
          setCurrentStageIndex(stageIndex);
          setCurrentScreenIndex(screenIndex);
          return;
        }
      }
      const completed = getLessonCompletedScreens(student.id, loadedLesson.id);
      const nextFlat = Math.min(completed, Math.max(0, totalScreens - 1));
      const pos = flatIndexToPosition(loadedLesson, nextFlat);
      setCurrentStageIndex(pos.stageIndex);
      setCurrentScreenIndex(pos.screenIndex);
    };

    if (useBackend) {
      api
        .getLessonPosition(student.id, loadedLesson.id)
        .then((res) => {
          if (res.stageIndex != null && res.screenIndex != null) {
            applyPosition({ stageIndex: res.stageIndex, screenIndex: res.screenIndex });
          } else {
            applyPosition(getLessonProgressPosition(student.id, loadedLesson.id));
          }
        })
        .catch(() => applyPosition(getLessonProgressPosition(student.id, loadedLesson.id)));
    } else {
      applyPosition(getLessonProgressPosition(student.id, loadedLesson.id));
    }
  }, [lessonId, navigate]);

  // Save progress when leaving the lesson (navigate away, close tab) so user resumes where they left off
  useEffect(() => {
    return () => {
      const student = getCurrentStudent();
      const { stageIndex, screenIndex } = positionRef.current;
      const lid = lessonIdRef.current;
      if (student && lid) {
        setLessonProgressPosition(student.id, lid, stageIndex, screenIndex);
      }
    };
  }, [lesson?.id]);

  const currentStage = lesson?.stages?.[currentStageIndex];
  const currentScreen = currentStage?.screens?.[currentScreenIndex];

  useEffect(() => {
    screenStartTime.current = Date.now();
    attemptCount.current = 0;
  }, [currentScreen?.id]);

  const saveProgress = (stageIndex: number, screenIndex: number) => {
    const student = getCurrentStudent();
    if (student && lesson) {
      setLessonProgressPosition(student.id, lesson.id, stageIndex, screenIndex);
    }
  };

  const handleScreenComplete = (isCorrect: boolean = true) => {
    const student = getCurrentStudent();
    if (!lesson || !currentStage || !currentScreen) return;

    const timeSpent = Math.floor((Date.now() - screenStartTime.current) / 1000);
    attemptCount.current += 1;

    if (student) {
      recordScreenAttempt(
        student.id,
        lesson.id,
        currentStage.id,
        currentScreen.id,
        isCorrect,
        timeSpent
      );
      if (isCorrect) {
        markScreenCompleted(student.id, lesson.id, currentStage.id, currentScreen.id);
      }
    }

    // Move to next screen
    if (currentScreenIndex < currentStage.screens.length - 1) {
      const nextScreenIndex = currentScreenIndex + 1;
      setCurrentScreenIndex(nextScreenIndex);
      saveProgress(currentStageIndex, nextScreenIndex);
    } else if (currentStageIndex < lesson.stages.length - 1) {
      if (student) {
        markStageCompleted(student.id, lesson.id, currentStage.id);
      }
      const nextStageIndex = currentStageIndex + 1;
      setCurrentStageIndex(nextStageIndex);
      setCurrentScreenIndex(0);
      saveProgress(nextStageIndex, 0);
    } else {
      if (student) {
        markLessonCompleted(student.id, lesson.id);
      }
      setLessonFinished(true);
    }
  };

  const handlePrevious = () => {
    if (!lesson || !currentStage) return;
    if (currentScreenIndex > 0) {
      const prevScreenIndex = currentScreenIndex - 1;
      setCurrentScreenIndex(prevScreenIndex);
      saveProgress(currentStageIndex, prevScreenIndex);
    } else if (currentStageIndex > 0) {
      const prevStageIndex = currentStageIndex - 1;
      const prevStage = lesson.stages[prevStageIndex];
      const prevScreenIndex = prevStage?.screens?.length ? prevStage.screens.length - 1 : 0;
      setCurrentStageIndex(prevStageIndex);
      setCurrentScreenIndex(prevScreenIndex);
      saveProgress(prevStageIndex, prevScreenIndex);
    }
  };

  if (!lesson || !currentScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
        <div className="text-center z-10">
          <div className="w-12 h-12 mb-4 inline-block animate-spin rounded-full border-4 border-white border-t-transparent" />
          <p className="text-2xl font-black bg-gradient-to-r from-madrasati-leaf to-madrasati-sky bg-clip-text text-transparent">
            جاري التحميل...
          </p>
        </div>
      </div>
    );
  }

  if (lessonFinished) {
    return (
      <div className="min-h-screen p-6 md:p-8 flex items-center justify-center">
        <div className="max-w-md w-full card p-8 text-center">
          <h2 className="text-2xl md:text-3xl font-black text-green-700 mb-2" dir="rtl">
            انتهيت
          </h2>
          <p className="text-xl text-gray-700 mb-4" dir="rtl">
            أحسنت! انتهيت من الدرس.
          </p>
          <p className="text-base text-gray-600 mb-6" dir="rtl">
            لن يتم إخراجك. عندما تكون جاهزاً، اضغط الزر أدناه للعودة.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn-primary text-xl"
          >
            العودة إلى القائمة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <ProgressIndicator
        lesson={lesson}
        currentStageIndex={currentStageIndex}
        currentScreenIndex={currentScreenIndex}
      />
      <ScreenRouter
        screen={currentScreen}
        onComplete={handleScreenComplete}
        onPrevious={currentStageIndex > 0 || currentScreenIndex > 0 ? handlePrevious : undefined}
      />
    </div>
  );
};
