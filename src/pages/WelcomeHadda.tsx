import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentStudent } from '@/utils/studentStorage';
import { getAudioUrl, playAudioFile, stopAudio } from '@/utils/audio';
import { AstronomyBackground, Planet } from '@/components/AstronomyBackground';
import { motion } from 'framer-motion';

export const WelcomeHadda: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const student = getCurrentStudent();
    if (!student) {
      navigate('/login');
      return;
    }
    const url = getAudioUrl('hadda');
    playAudioFile(url).catch(() => {});
    return () => stopAudio();
  }, [navigate]);

  const goToDashboard = () => {
    stopAudio();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900">
      <AstronomyBackground />
      <Planet size={55} color="#60a5fa" x="8%" y="10%" delay={0.2} />
      <Planet size={42} color="#a78bfa" x="92%" y="14%" delay={0.4} />
      <Planet size={48} color="#fbbf24" x="12%" y="85%" delay={0.3} />
      <Planet size={40} color="#34d399" x="88%" y="82%" delay={0.5} />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center max-w-md w-full"
        >
          <div className="rounded-3xl bg-white/95 backdrop-blur-sm p-8 shadow-2xl border-2 border-white/90 w-full flex flex-col items-center">
            <div className="w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-white shadow-xl mb-6 bg-white flex-shrink-0">
              <img
                src="/images/hadda-avatar.png"
                alt="حَدَة"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-gray-800 mb-2" dir="rtl">
              حَدَة
            </h1>
            <p className="text-gray-600 font-semibold mb-8 text-center" dir="rtl">
              رفيقتك في رحلة التعلم
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={goToDashboard}
              className="w-full py-4 rounded-full bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 text-white font-black text-lg border-2 border-white/70 shadow-xl"
            >
              اختر المجال
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
