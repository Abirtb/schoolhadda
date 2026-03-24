import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ttsPlaceholder } from '@/utils/audio';

interface FeedbackProps {
  type: 'success' | 'error';
  message: string;
  onComplete?: () => void;
}

export const Feedback: React.FC<FeedbackProps> = ({ type, message, onComplete }) => {
  const [show, setShow] = useState(true);

  // Play "أحسنت" (and other success/error messages) as audio when feedback is shown
  useEffect(() => {
    if (message && message.trim()) {
      ttsPlaceholder(message.trim(), 'ar').catch(() => {});
    }
  }, [message]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(() => onComplete?.(), 300);
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.8 }}
          className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 ${
            type === 'success' ? 'bg-green-500' : 'bg-orange-500'
          } text-white px-8 py-4 rounded-2xl shadow-2xl text-arabic-lg font-bold`}
        >
          <div className="flex items-center gap-3">
            <span>{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
