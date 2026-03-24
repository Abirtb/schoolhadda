import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerTeacher, registerTeacherApi } from '@/utils/teacherStorage';
import { getSchools, getSchoolsFromApi, addSchool } from '@/utils/schools';
import { useDb } from '@/utils/api';
import { motion } from 'framer-motion';
import { AstronomyBackground, Planet } from '@/components/AstronomyBackground';

export const TeacherSignup: React.FC = () => {
  const navigate = useNavigate();
  const [school, setSchool] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [schools, setSchools] = useState<string[]>(() => getSchools());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSchoolsFromApi().then(setSchools);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const schoolTrimmed = school.trim();
    const pwd = password.trim();
    const confirm = confirmPassword.trim();

    if (!schoolTrimmed) {
      setError('اختر أو أدخل المدرسة');
      return;
    }
    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      setError('أدخل البريد الإلكتروني');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setError('أدخل بريداً إلكترونياً صحيحاً');
      return;
    }
    if (!pwd) {
      setError('أدخل كلمة المرور');
      return;
    }
    if (pwd.length < 4) {
      setError('كلمة المرور يجب أن تكون 4 أحرف على الأقل');
      return;
    }
    if (pwd !== confirm) {
      setError('كلمة المرور غير متطابقة');
      return;
    }

    addSchool(schoolTrimmed);
    setLoading(true);
    try {
      if (useDb()) {
        const result = await registerTeacherApi(schoolTrimmed, pwd, emailTrimmed);
        if (result.ok) {
          navigate('/teacher/login', { replace: true });
        } else {
          setError(result.error);
        }
      } else {
        const ok = registerTeacher(schoolTrimmed, pwd, emailTrimmed);
        if (ok) {
          navigate('/teacher/login', { replace: true });
        } else {
          setError('البريد الإلكتروني مسجل مسبقاً');
        }
      }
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
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-2xl font-black text-white mx-auto mb-4 shadow-lg border-2 border-white/50">
              م
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-gray-800 mb-2">إنشاء حساب معلم</h1>
            <p className="text-gray-600 text-sm font-semibold">سجّل مدرستك وبريدك الإلكتروني وكلمة المرور</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="signup-school" className="block text-right font-bold text-gray-700 mb-2">
                المدرسة
              </label>
              <select
                id="signup-school"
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
            <div>
              <label htmlFor="signup-email" className="block text-right font-bold text-gray-700 mb-2">
                البريد الإلكتروني
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@school.edu"
                className="w-full px-4 py-3 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-gray-900 bg-white text-right"
                style={{ caretColor: '#6366f1' }}
                autoComplete="email"
                dir="ltr"
              />
            </div>
            <div>
              <label htmlFor="signup-password" className="block text-right font-bold text-gray-700 mb-2">
                كلمة المرور
              </label>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="4 أحرف على الأقل"
                className="w-full px-4 py-3 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-gray-900 text-right bg-white"
                style={{ caretColor: '#6366f1' }}
                autoComplete="new-password"
                minLength={4}
              />
            </div>
            <div>
              <label htmlFor="signup-confirm" className="block text-right font-bold text-gray-700 mb-2">
                تأكيد كلمة المرور
              </label>
              <input
                id="signup-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="أعد كتابة كلمة المرور"
                className="w-full px-4 py-3 rounded-2xl border-2 border-indigo-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-gray-900 text-right bg-white"
                style={{ caretColor: '#6366f1' }}
                autoComplete="new-password"
              />
            </div>
            {error && (
              <p className="text-red-600 text-sm font-bold text-center">{error}</p>
            )}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-lg border-2 border-white/70 shadow-xl disabled:opacity-70"
            >
              {loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
            </motion.button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-4">
            لديك حساب؟{' '}
            <button
              type="button"
              onClick={() => navigate('/teacher/login')}
              className="font-bold text-indigo-600 hover:underline"
            >
              تسجيل الدخول
            </button>
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/')}
            className="w-full mt-4 py-3 rounded-full font-bold border-2 border-gray-300 text-gray-600 hover:bg-gray-100 transition-all"
          >
            العودة للرئيسية
          </motion.button>
        </motion.div>
      </main>
    </div>
  );
};
