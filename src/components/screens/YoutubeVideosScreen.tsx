import React, { useState } from 'react';
import { YoutubeVideosScreen as YoutubeVideosScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';

function getYoutubeVideoId(url: string): string | null {
  try {
    if (url.includes('youtu.be/')) {
      const match = url.match(/youtu\.be\/([^?&#]+)/);
      return match ? match[1] : null;
    }
    const u = new URL(url);
    return u.searchParams.get('v');
  } catch {
    return null;
  }
}

interface Props {
  screen: YoutubeVideosScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const YoutubeVideosScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const videos = screen.videos;
  const video = videos[currentIndex];
  const isLast = currentIndex === videos.length - 1;
  const canGoNext = true;
  const showFinishNext = isLast;
  const nextLabel = isLast ? 'التالي' : 'الفيديو التالي';

  const handleNext = () => {
    if (currentIndex < videos.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      onComplete();
    }
  };

  const videoId = getYoutubeVideoId(video.url);

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={canGoNext ? handleNext : undefined}
      onPrevious={currentIndex > 0 ? () => setCurrentIndex((i) => i - 1) : onPrevious}
      showNext={canGoNext}
      nextLabel={nextLabel}
      showInstructionBar={false}
      showTitle={true}
    >
      <div className="max-w-2xl mx-auto">
        <p className="text-arabic text-center font-bold text-purple-700 mb-4">
          {currentIndex + 1} / {videos.length}
        </p>
        <div className="space-y-4">
          <p className="text-arabic-large text-center font-medium text-gray-800" dir="rtl">
            {video.title}
          </p>
          {videoId ? (
            <div className="aspect-video w-full rounded-2xl overflow-hidden border-2 border-blue-200 bg-black">
              <iframe
                title={video.title}
                src={`https://www.youtube.com/embed/${videoId}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          ) : (
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center py-4 px-6 rounded-xl border-2 border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100"
            >
              افتح الفيديو
            </a>
          )}
        </div>
      </div>
    </ScreenContainer>
  );
};
