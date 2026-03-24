import React from 'react';
import { AudioButton } from './AudioButton';
import { VideoPlayer } from './VideoPlayer';

/** Match leading emoji (and spaces after) so we can render them larger. */
const LEADING_EMOJI = /^([\s\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{FE00}-\u{FE0F}]+)(.*)$/u;

function InstructionWithBigEmoji({ text }: { text: string }) {
  const m = text.match(LEADING_EMOJI);
  const emojiPart = m?.[1]?.trim();
  const rest = (m?.[2] ?? text).trim();
  if (emojiPart && rest) {
    return (
      <>
        <span className="text-3xl md:text-4xl align-middle" style={{ lineHeight: 1 }}>{emojiPart}</span>
        <span className="mr-2 align-middle">{rest}</span>
      </>
    );
  }
  return <>{text}</>;
}

interface ScreenContainerProps {
  title: string;
  instruction: string;
  instructionAudio?: string;
  video?: string;
  children: React.ReactNode;
  onNext?: () => void;
  onPrevious?: () => void;
  showNext?: boolean;
  nextLabel?: string;
  /** When false, hide the instruction bar (text + audio). */
  showInstructionBar?: boolean;
  /** When false, hide the title heading. */
  showTitle?: boolean;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  title,
  instruction,
  instructionAudio,
  video,
  children,
  onNext,
  onPrevious,
  showNext = true,
  nextLabel = 'التالي',
  showInstructionBar = true,
  showTitle = true,
}) => {
  return (
    <div className="min-h-screen p-6 md:p-8 relative overflow-hidden">
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="card-lesson mb-6">
          {showTitle && (
            <h1 className="text-2xl md:text-4xl font-black text-center mb-6 flex items-center justify-center gap-2 flex-wrap" style={{ color: '#2d3748' }}>
              {title}
            </h1>
          )}

          {video && (
            <div className="mb-6 rounded-[24px] overflow-hidden border-4 border-white shadow-soft-lg">
              <VideoPlayer src={video} title={title} className="w-full h-auto max-h-96" />
            </div>
          )}

          {showInstructionBar && (
            <div className="flex flex-wrap items-center justify-center gap-4 mb-6 p-5 rounded-2xl bg-gradient-to-r from-madrasati-mint/25 via-madrasati-sky/20 to-madrasati-lavender/25 border-2 border-purple-200/50 shadow-sm">
              <p className="text-lg md:text-xl text-gray-800 text-center font-bold flex flex-wrap items-center justify-center gap-2" dir="rtl">
              <InstructionWithBigEmoji text={instruction} />
            </p>
              <AudioButton text={instructionAudio ?? instruction} size="md" ttsOnly={!instructionAudio} />
            </div>
          )}

          <div className="mt-8">{children}</div>

          {(onPrevious || (showNext && onNext)) && (
            <div className="mt-8 flex justify-center gap-4 flex-wrap">
              {onPrevious && (
                <button type="button" onClick={onPrevious} className="btn-secondary text-xl active:scale-95 transition-transform">
                  ← السابق
                </button>
              )}
              {showNext && onNext && (
                <button type="button" onClick={onNext} className="btn-primary text-xl active:scale-95 transition-transform">
                  {nextLabel} →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
