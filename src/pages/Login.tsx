import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveStudent, initializeAnalytics, saveAnalytics, getCurrentStudent, hydrateAnalytics } from '@/utils/studentStorage';
import { getSchools, getSchoolsFromApi, SECOND_SCHOOL } from '@/utils/schools';
import { useDb, api } from '@/utils/api';
import { motion } from 'framer-motion';
import { KawaiiMascot } from '@/components/KawaiiMascot';
import { AstronomyBackground, Planet } from '@/components/AstronomyBackground';
import type { StudentAnalytics } from '@/types/student';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [schools, setSchools] = useState<string[]>(() => getSchools());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getSchoolsFromApi().then(setSchools);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameTrimmed = name.trim();
    const schoolTrimmed = school.trim();
    if (!nameTrimmed || !schoolTrimmed) return;
    setError('');
    setLoading(true);
    try {
      if (useDb()) {
        const student = await api.findOrCreateStudent(nameTrimmed, schoolTrimmed);
        saveStudent({
          id: student.id,
          name: student.name,
          school: student.school,
          createdAt: student.createdAt,
          lastActive: student.lastActive,
        });
        try {
          const data = await api.getAnalytics(student.id);
          if (data && typeof data === 'object' && (data as StudentAnalytics).studentId) {
            hydrateAnalytics(student.id, data as StudentAnalytics);
          } else {
            saveAnalytics(initializeAnalytics(student.id));
          }
        } catch {
          saveAnalytics(initializeAnalytics(student.id));
        }
      } else {
        const existingStudent = getCurrentStudent();
        if (!existingStudent) {
          const student = {
            id: `student_${Date.now()}`,
            name: nameTrimmed,
            school: schoolTrimmed,
            createdAt: Date.now(),
            lastActive: Date.now(),
          };
          saveStudent(student);
          saveAnalytics(initializeAnalytics(student.id));
        } else {
          existingStudent.name = nameTrimmed;
          existingStudent.school = schoolTrimmed;
          existingStudent.lastActive = Date.now();
          saveStudent(existingStudent);
        }
      }
      navigate(schoolTrimmed === SECOND_SCHOOL ? '/welcome/arabic' : '/welcome');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900">
      <AstronomyBackground />
      <Planet size={50} color="#60a5fa" x="10%" y="15%" delay={0.2} />
      <Planet size={40} color="#a78bfa" x="88%" y="20%" delay={0.4} />
      <Planet size={45} color="#fbbf24" x="15%" y="80%" delay={0.3} />
      <Planet size={38} color="#34d399" x="85%" y="75%" delay={0.5} />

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
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/')}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 border-2 border-white/50 text-white text-sm font-bold shadow-lg"
        >
          الرئيسية
        </motion.button>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-8 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-sm p-8 shadow-2xl border-2 border-white/90"
        >
          <div className="flex flex-col items-center gap-6 mb-6">
            <div style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))' }}>
              <KawaiiMascot size={120} variant="wave" animate />
            </div>
            <div className="text-center">
              <h1 className="text-2xl md:text-3xl font-black text-gray-800 mb-2">مرحباً في رفيقي في قسمي!</h1>
              <p className="text-base text-gray-600 font-semibold">أدخل اسمك واختر مدرستك لتبدأ رحلة التعلم</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="student-name" className="block text-right font-bold text-gray-800 mb-2">
                الاسم
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اكتب اسمك هنا"
                autoComplete="name"
                className="login-name-input w-full px-4 py-3 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-lg font-semibold bg-white text-gray-900"
                style={{ caretColor: '#6366f1' }}
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="student-school" className="block text-right font-bold text-gray-800 mb-2">
                المدرسة
              </label>
              <select
                id="student-school"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-lg font-semibold bg-white text-gray-900 text-right"
                style={{ caretColor: '#6366f1' }}
                dir="rtl"
              >
                <option value="">اختر المدرسة</option>
                {schools.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="text-red-600 text-sm font-bold text-center">{error}</p>}
            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              disabled={!name.trim() || !school.trim() || loading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 text-white font-black text-lg border-2 border-white/70 shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'جاري الدخول...' : 'ابدأ التعلم الآن'}
            </motion.button>
          </form>
        </motion.div>
      </main>
    </div>
  );
};
