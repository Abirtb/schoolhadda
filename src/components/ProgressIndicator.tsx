import React from 'react';
import { Lesson, Stage } from '@/types/lesson';

interface ProgressIndicatorProps {
  lesson: Lesson;
  currentStageIndex: number;
  currentScreenIndex: number;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  lesson,
  currentStageIndex,
  currentScreenIndex,
}) => {
  const totalScreens = lesson.stages.reduce((sum, stage) => sum + stage.screens.length, 0);
  let currentScreenNumber = 0;
  for (let i = 0; i < currentStageIndex; i++) {
    currentScreenNumber += lesson.stages[i].screens.length;
  }
  currentScreenNumber += currentScreenIndex + 1;
  const progress = (currentScreenNumber / totalScreens) * 100;

  return (
    <div className="w-full mb-4">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-sm font-bold text-gray-600">
          {currentScreenNumber} / {totalScreens} شاشة
        </span>
        <span className="text-sm font-bold text-indigo-600">{Math.round(progress)}%</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-5 overflow-hidden border-2 border-white shadow-soft">
        <div
          className="h-full rounded-full bg-gradient-to-r from-madrasati-leaf via-madrasati-sky to-madrasati-lavender transition-all duration-500 ease-out border-2 border-white"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
