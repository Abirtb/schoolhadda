import React, { useState, useRef } from 'react';
import { PronunciationScreen as PronunciationScreenType } from '@/types/lesson';
import { ScreenContainer } from '../ScreenContainer';
import { AudioButton } from '../AudioButton';
import { recordAudio, playRecordedAudio } from '@/utils/audio';

interface Props {
  screen: PronunciationScreenType;
  onComplete: () => void;
  onPrevious?: () => void;
}

export const PronunciationScreen: React.FC<Props> = ({ screen, onComplete, onPrevious }) => {
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const stopRecordingRef = useRef<(() => void) | null>(null);

  const handleStartRecord = () => {
    try {
      const { promise, stop } = recordAudio();
      stopRecordingRef.current = stop;
      setRecording(true);
      setRecordedBlob(null);
      promise
        .then((blob) => {
          setRecordedBlob(blob);
        })
        .catch((error) => {
          console.error('Recording error:', error);
          alert('حدث خطأ في التسجيل. تأكد من السماح بالوصول إلى الميكروفون.');
        })
        .finally(() => {
          setRecording(false);
          stopRecordingRef.current = null;
        });
    } catch (error) {
      console.error('Recording error:', error);
      alert('حدث خطأ في التسجيل. تأكد من السماح بالوصول إلى الميكروفون.');
    }
  };

  const handleStopRecord = () => {
    stopRecordingRef.current?.();
  };

  const handlePlayback = async () => {
    if (recordedBlob) {
      try {
        await playRecordedAudio(recordedBlob);
      } catch (error) {
        console.error('Playback error:', error);
      }
    }
  };

  return (
    <ScreenContainer
      title={screen.title}
      instruction={screen.instruction}
      onNext={onComplete}
      onPrevious={onPrevious}
    >
      <div className="mt-8 space-y-6">
        {screen.syllables.map((syllable, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <span className="text-arabic-huge font-bold text-purple-800">{syllable.text}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-600">تشغيل</span>
                <AudioButton text={syllable.audio} size="md" ttsOnly />
              </div>
            </div>
          </div>
        ))}

        <div className="card bg-gradient-to-br from-green-100 to-blue-100">
          <h3 className="text-arabic-large font-bold text-center mb-4">تسجيل صوت الطفل</h3>
          <div className="flex flex-col items-center gap-4">
            {recording ? (
              <button
                type="button"
                onClick={handleStopRecord}
                className="btn-primary bg-red-500"
              >
                إيقاف التسجيل
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartRecord}
                className="btn-primary"
              >
                ابدأ التسجيل
              </button>
            )}

            {recordedBlob && (
              <>
                <button type="button" onClick={handlePlayback} className="btn-secondary">
                  استمع لتسجيلك
                </button>
                <p className="text-arabic text-center text-green-700 font-bold">
                  رائع! جرّب مرة أخرى إن أحببت
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </ScreenContainer>
  );
};
