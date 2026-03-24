import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Student } from '@/types/student';
import { StudentAnalytics, PerformanceMetric } from '@/types/student';
import { getCurrentStudent, getAnalytics, getPerformanceMetrics } from '@/utils/studentStorage';
import { getLessonsBySection, SECTION_ARABIC, SECTION_SCIENCE } from '@/utils/lessons';
import { KawaiiMascot } from '@/components/KawaiiMascot';
import { AstronomyBackground, Planet } from '@/components/AstronomyBackground';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const arabicLessons = getLessonsBySection(SECTION_ARABIC);
  const scienceLessons = getLessonsBySection(SECTION_SCIENCE);

  useEffect(() => {
    const currentStudent = getCurrentStudent();
    if (!currentStudent) {
      navigate('/login');
      return;
    }
    setStudent(currentStudent);
    const studentAnalytics = getAnalytics(currentStudent.id);
    setAnalytics(studentAnalytics || null);
    setMetrics(getPerformanceMetrics(currentStudent.id, 7));
  }, [navigate]);

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900">
        <div className="w-16 h-16 rounded-full border-4 border-white border-t-transparent animate-spin" />
        <span className="mr-4 text-xl font-bold text-white">جاري التحميل...</span>
      </div>
    );
  }

  const totalStars = analytics?.totalStars ?? 0;
  const completedScreens = analytics?.totalScreensCompleted || 0;
  const allLessonsForProgress = [...arabicLessons, ...scienceLessons];
  const totalScreens = allLessonsForProgress.reduce((sum, l) => sum + l.stages.reduce((s, st) => s + st.screens.length, 0), 0);
  const progressPercent = totalScreens > 0 ? (completedScreens / totalScreens) * 100 : 0;
  const averageScore = analytics?.averageScore || 0;
  const totalTime = Math.floor((analytics?.totalTimeSpent || 0) / 60);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900">
      <AstronomyBackground />
      <Planet size={55} color="#60a5fa" x="8%" y="10%" delay={0.2} />
      <Planet size={42} color="#a78bfa" x="92%" y="14%" delay={0.4} />
      <Planet size={48} color="#fbbf24" x="12%" y="85%" delay={0.3} />
      <Planet size={40} color="#34d399" x="88%" y="82%" delay={0.5} />

      <header className="relative z-10 flex justify-between items-center py-5 px-8 max-w-7xl w-full mx-auto">
        <div
          role="button"
          tabIndex={0}
          className="flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
          onClick={() => navigate('/')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('/'); }}
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 flex items-center justify-center shadow-lg text-xl font-black text-white border-2 border-white/50">
            م
          </div>
          <span className="text-xl font-black text-white drop-shadow-lg">رفيقي في قسمي</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 border-2 border-yellow-300/80 text-yellow-200 shadow-lg" title="النّجوم">
            <span className="text-lg font-black">★</span>
            <span className="text-lg font-black">{totalStars}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/lessons')}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform"
          >
            دروسي
          </button>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('noor_student');
              navigate('/login');
            }}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform"
          >
            تسجيل الخروج
          </button>
        </div>
      </header>

      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-8 pb-12">
        {/* Hero card with stars */}
        <div className="rounded-3xl bg-white/95 backdrop-blur-sm p-6 md:p-8 shadow-2xl border-2 border-white/90 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <h1 className="text-2xl md:text-4xl font-black text-gray-800 mb-1">مرحباً {student.name}</h1>
              <p className="text-gray-600 font-bold mb-2">استمر في التعلم واللعب</p>
              <div className="flex items-center gap-2 text-amber-600">
                <span className="text-2xl font-black">★</span>
                <span className="text-xl font-black">{totalStars} نجوم</span>
              </div>
            </div>
            <div style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))' }}>
              <KawaiiMascot size={100} variant="wave" animate={false} />
            </div>
          </div>
        </div>

        {/* Two main section cards - main entry */}
        <section className="mb-10">
          <h2 className="text-xl md:text-2xl font-black text-white mb-6 flex items-center gap-2 drop-shadow-lg text-center w-full">
            اختر المجال
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <button
              type="button"
              onClick={() => navigate('/lessons?section=arabic')}
              className="rounded-3xl bg-white/95 backdrop-blur-sm p-8 shadow-2xl border-4 border-white/90 cursor-pointer flex flex-col items-center justify-center min-h-[220px] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-right"
              dir="rtl"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-3xl font-black text-white mb-4 shadow-lg border-4 border-white">
                أ
              </div>
              <h3 className="text-xl md:text-2xl font-black text-gray-800 mb-2">مجال اللغة العربية</h3>
              <p className="text-sm font-bold text-gray-600">{arabicLessons.length} درس</p>
            </button>
            <button
              type="button"
              onClick={() => navigate('/lessons?section=science')}
              className="rounded-3xl bg-white/95 backdrop-blur-sm p-8 shadow-2xl border-4 border-white/90 cursor-pointer flex flex-col items-center justify-center min-h-[220px] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-right"
              dir="rtl"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-cyan-600 flex items-center justify-center text-3xl font-black text-white mb-4 shadow-lg border-4 border-white">
                ع
              </div>
              <h3 className="text-xl md:text-2xl font-black text-gray-800 mb-2">مجال العلوم و التكنولوجيا</h3>
              <p className="text-sm font-bold text-gray-600">{scienceLessons.length} درس</p>
            </button>
          </div>
        </section>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { value: totalStars, label: 'نجوم', grad: 'from-amber-400 to-yellow-500' },
            { value: completedScreens, label: 'شاشة مكتملة', grad: 'from-blue-400 to-cyan-500' },
            { value: `${Math.round(averageScore)}%`, label: 'متوسط النقاط', grad: 'from-amber-400 to-orange-500' },
            { value: `${Math.round(progressPercent)}%`, label: 'التقدم', grad: 'from-green-400 to-emerald-500' },
          ].map((stat, i) => (
            <div
              key={i}
              className="rounded-3xl bg-white/95 backdrop-blur-sm p-4 shadow-xl border-2 border-white/90 hover:-translate-y-1 hover:scale-[1.02] transition-transform duration-200"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.grad} flex items-center justify-center text-lg font-black text-white mb-2 border-2 border-white shadow-lg`}>
                {String(stat.value).replace('%', '')}
              </div>
              <div className="text-xl md:text-2xl font-black text-gray-800">{stat.value}</div>
              <div className="text-xs font-bold text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 justify-center">
          <button
            type="button"
            onClick={() => navigate('/lessons')}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-black border-2 border-white/50 shadow-xl hover:scale-105 active:scale-[0.98] transition-transform"
          >
            جميع الدروس
          </button>
        </div>
      </div>
    </div>
  );
};
