import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lesson } from '@/types/lesson';
import { getCurrentStudent, getAnalytics, getLessonCompletedScreens } from '@/utils/studentStorage';
import { getAllLessons, getLessonsBySection, SECTION_ARABIC, SECTION_SCIENCE } from '@/utils/lessons';
import { AstronomyBackground, Planet } from '@/components/AstronomyBackground';

const lessonColors: Record<string, string> = {
  'zay-shomool': 'from-purple-400 to-purple-600',
  'zay-tahleel': 'from-violet-400 to-purple-600',
  'zay-tarkeb': 'from-fuchsia-400 to-purple-600',
  'zay-intaj': 'from-indigo-400 to-purple-600',
  'zay-khat': 'from-purple-500 to-indigo-600',
  'human-growth': 'from-pink-400 to-rose-600',
  comparison: 'from-blue-400 to-cyan-600',
  'animal-nutrition': 'from-green-400 to-emerald-600',
  'numbers-11-19': 'from-orange-400 to-yellow-600',
  'number-discovery': 'from-amber-400 to-orange-600',
  'jam3': 'from-orange-500 to-amber-500',
};

const SECTION_TITLES: Record<string, string> = {
  [SECTION_ARABIC]: 'مجال اللغة العربية',
  [SECTION_SCIENCE]: 'مجال العلوم و التكنولوجيا',
};

export const LessonsList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sectionParam = searchParams.get('section');
  const lessons = sectionParam === SECTION_ARABIC || sectionParam === SECTION_SCIENCE
    ? getLessonsBySection(sectionParam)
    : getAllLessons();
  const student = getCurrentStudent();
  const analytics = student ? getAnalytics(student.id) : null;
  const totalStars = analytics?.totalStars ?? 0;
  const sectionTitle = sectionParam ? SECTION_TITLES[sectionParam] : null;

  const getLessonProgress = (lesson: Lesson) => {
    const lessonProgress = analytics?.lessons[lesson.id];
    const completedScreens = student ? getLessonCompletedScreens(student.id, lesson.id) : 0;
    const totalScreens = lesson.stages.reduce((sum, stage) => sum + stage.screens.length, 0);
    const progressPercent = totalScreens > 0 ? (completedScreens / totalScreens) * 100 : 0;
    return { lessonProgress, completedScreens, totalScreens, progressPercent };
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900">
      <AstronomyBackground />
      <Planet size={55} color="#60a5fa" x="8%" y="10%" delay={0.2} />
      <Planet size={42} color="#a78bfa" x="92%" y="14%" delay={0.4} />
      <Planet size={48} color="#fbbf24" x="12%" y="85%" delay={0.3} />
      <Planet size={40} color="#34d399" x="88%" y="82%" delay={0.5} />

      <header className="relative z-10 flex justify-between items-center py-5 px-8 max-w-7xl w-full mx-auto">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 flex items-center justify-center shadow-lg text-xl font-black text-white border-2 border-white/50">
            م
          </div>
          <span className="text-xl font-black text-white drop-shadow-lg">رفيقي في قسمي</span>
        </motion.div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 border-2 border-yellow-300/80 text-yellow-200 shadow-lg" title="النّجوم">
            <span className="text-lg font-black">★</span>
            <span className="text-lg font-black">{totalStars}</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg flex items-center gap-2"
          >
            لوحة التحكم
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg"
          >
            الرئيسية
          </motion.button>
        </div>
      </header>

      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-8 pb-12">
        <div className="mb-8">
          {sectionTitle && (
            <p className="text-white/90 font-bold text-sm md:text-base mb-2">{sectionTitle}</p>
          )}
          <h1 className="text-2xl md:text-4xl font-black text-white drop-shadow-lg flex items-center gap-3 mb-2">
            <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl font-black text-white border-2 border-white/50 shadow-lg">
              د
            </span>
            دروسي
          </h1>
          <p className="text-white/90 font-semibold text-sm md:text-base">اختر درساً ومتابعة التقدم</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {lessons.map((lesson) => {
            const { lessonProgress, completedScreens, totalScreens, progressPercent } = getLessonProgress(lesson);
            const grad = lessonColors[lesson.id] || 'from-indigo-400 to-purple-600';
            return (
              <div
                key={lesson.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/lesson/${lesson.id}`)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(`/lesson/${lesson.id}`); }}
                className="rounded-3xl bg-white/95 backdrop-blur-sm p-6 shadow-2xl border-2 border-white/90 cursor-pointer min-h-[260px] flex flex-col hover:-translate-y-2 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200"
              >
                <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${grad} flex items-center justify-center text-2xl font-black text-white mb-4 shadow-lg border-2 border-white mx-auto`}>
                  {lesson.title.charAt(0)}
                </div>
                <h2 className="text-lg font-black text-gray-800 text-center line-clamp-2 leading-tight mb-3">
                  {lesson.title}
                </h2>
                {lesson.description && (
                  <p className="text-gray-600 text-sm font-medium text-center line-clamp-2 mb-3 flex-1">
                    {lesson.description}
                  </p>
                )}
                <div className="mb-3">
                  <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
                    <span>التقدم</span>
                    <span>{completedScreens} / {totalScreens}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-[width] duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
                {lessonProgress && (
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center text-xs">
                    <div className="py-1.5 px-2 rounded-xl bg-indigo-100">
                      <span className="font-black text-indigo-700">{Math.round(lessonProgress.overallScore)}%</span>
                      <div className="font-bold text-gray-600">النقاط</div>
                    </div>
                    <div className="py-1.5 px-2 rounded-xl bg-purple-100">
                      <span className="font-black text-purple-700">{Math.floor(lessonProgress.totalTimeSpent / 60)}</span>
                      <div className="font-bold text-gray-600">دقيقة</div>
                    </div>
                    <div className="py-1.5 px-2 rounded-xl bg-pink-100">
                      <span className="font-black text-pink-700">{lessonProgress.totalAttempts}</span>
                      <div className="font-bold text-gray-600">محاولة</div>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); navigate(`/lesson/${lesson.id}`); }}
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-bold border-2 border-white/50 shadow-lg hover:scale-105 active:scale-[0.98] transition-transform"
                >
                  {progressPercent === 100 ? 'مراجعة الدرس' : progressPercent > 0 ? 'متابعة' : 'ابدأ'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
