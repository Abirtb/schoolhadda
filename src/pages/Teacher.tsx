import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Student } from '@/types/student';
import { getAllStudentsFromApi, getAnalytics, getAnalyticsFromApi, getLessonCompletedScreens } from '@/utils/studentStorage';
import { getAllLessons } from '@/utils/lessons';
import { logoutTeacher, getTeacherSchool } from '@/utils/teacherAuth';
import { getSchools, getSchoolsFromApi } from '@/utils/schools';
import { useDb } from '@/utils/api';
import { AstronomyBackground, Planet } from '@/components/AstronomyBackground';
import type { StudentAnalytics } from '@/types/student';

export const Teacher: React.FC = () => {
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);
  const teacherSchool = getTeacherSchool();
  const useBackend = useDb();
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [analyticsMap, setAnalyticsMap] = useState<Record<string, StudentAnalytics>>({});

  useEffect(() => {
    const schoolFilter = useBackend ? (teacherSchool ?? undefined) : undefined;
    getAllStudentsFromApi(schoolFilter).then(setAllStudents);
  }, [refreshKey, useBackend, teacherSchool]);

  useEffect(() => {
    if (!useBackend || allStudents.length === 0) {
      setAnalyticsMap({});
      return;
    }
    let cancelled = false;
    Promise.all(
      allStudents.map(async (s) => {
        const a = await getAnalyticsFromApi(s.id);
        return [s.id, a] as const;
      })
    ).then((pairs) => {
      if (cancelled) return;
      const load: Record<string, StudentAnalytics> = {};
      pairs.forEach(([id, a]) => {
        if (a) load[id] = a;
      });
      setAnalyticsMap(load);
    });
    return () => {
      cancelled = true;
    };
  }, [useBackend, allStudents]);

  const [schoolFilter, setSchoolFilter] = useState<string>(() => teacherSchool || '');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const allLessons = useMemo(() => getAllLessons(), []);

  const [schoolsList, setSchoolsList] = useState<string[]>(() => getSchools());
  useEffect(() => {
    getSchoolsFromApi().then(setSchoolsList);
  }, [refreshKey]);
  const schools = schoolsList;
  const students = useMemo(() => {
    if (!schoolFilter.trim()) return allStudents;
    return allStudents.filter((s) => (s.school || '').trim() === schoolFilter.trim());
  }, [allStudents, schoolFilter]);

  const refreshStudents = () => {
    setRefreshKey((k) => k + 1);
    setSelectedStudent(null);
  };

  const getStudentProgress = (student: Student) => {
    const analytics = useBackend ? analyticsMap[student.id] ?? null : getAnalytics(student.id);
    const totalScreens = allLessons.reduce(
      (sum, l) => sum + l.stages.reduce((s, st) => s + st.screens.length, 0),
      0
    );
    const completed = analytics?.totalScreensCompleted ?? 0;
    const percent = totalScreens > 0 ? Math.round((completed / totalScreens) * 100) : 0;
    const score = Math.round(analytics?.averageScore ?? 0);
    const minutes = Math.floor((analytics?.totalTimeSpent ?? 0) / 60);
    return { completed, totalScreens, percent, score, minutes };
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900">
      <AstronomyBackground />
      <Planet size={50} color="#60a5fa" x="8%" y="10%" delay={0.2} />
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
          <span className="text-xl font-black text-white drop-shadow-lg">رفيقي في قسمي · لوحة المعلم</span>
        </motion.div>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={refreshStudents}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg"
          >
            تحديث
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              logoutTeacher();
              navigate('/teacher/login', { replace: true });
            }}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg"
          >
            تسجيل الخروج
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-full bg-white/20 border-2 border-white/50 text-white text-sm font-bold shadow-lg"
          >
            الرئيسية
          </motion.button>
        </div>
      </header>

      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-8 pb-12">
        {students.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-white/95 backdrop-blur-sm p-12 shadow-2xl border-2 border-white/90 text-center"
          >
            <div className="text-4xl font-black text-gray-400 mb-4">د</div>
            <p className="text-xl font-bold text-gray-700 mb-2">لا يوجد طلاب مسجلون بعد.</p>
            <p className="text-gray-600">عندما يدخل الطلاب أسماءهم من صفحة البداية، سيظهرون هنا.</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {students.map((student, index) => {
              const progress = getStudentProgress(student);
              const isSelected = selectedStudent?.id === student.id;
              return (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedStudent(isSelected ? null : student)}
                  className={`rounded-3xl bg-white/95 backdrop-blur-sm p-6 shadow-2xl border-2 cursor-pointer transition-all ${
                    isSelected ? 'border-indigo-400 ring-2 ring-indigo-200' : 'border-white/90 hover:border-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-black text-white border-2 border-white shadow-lg">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <h2 className="text-xl font-black text-gray-800">{student.name}</h2>
                        <p className="text-sm text-gray-600">
                          {student.school ? `${student.school} · ` : ''}
                          {progress.completed} / {progress.totalScreens} شاشة · {progress.percent}%
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-center">
                      <div>
                        <div className="text-2xl font-bold text-indigo-600">{progress.score}%</div>
                        <div className="text-xs text-gray-600">متوسط النقاط</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-purple-600">{progress.minutes}</div>
                        <div className="text-xs text-gray-600">دقيقة</div>
                      </div>
                      <div className="w-32">
                        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress.percent}%` }}
                            transition={{ duration: 0.5 }}
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-6 pt-6 border-t border-gray-200"
                    >
                      <h3 className="text-lg font-bold text-gray-800 mb-3">التقدم حسب الدرس</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {allLessons.map((lesson) => {
                          const done = getLessonCompletedScreens(
                            student.id,
                            lesson.id,
                            useBackend ? analyticsMap[student.id] : undefined
                          );
                          const total = lesson.stages.reduce((s, st) => s + st.screens.length, 0);
                          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                          return (
                            <div
                              key={lesson.id}
                              className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 border-2 border-indigo-100"
                            >
                              <span className="font-bold text-gray-800 truncate ml-2">{lesson.title}</span>
                              <span className="text-sm text-indigo-600 font-bold whitespace-nowrap">
                                {done}/{total} ({pct}%)
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
