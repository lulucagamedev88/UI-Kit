import React, { useEffect, useState } from 'react';
import { Subtitles, SkipForward } from 'lucide-react';
import { CUTSCENE_SLIDES } from '../data/molimoData';
import { audioManager } from '../utils/audioManager';
import { SciFiButton } from './SciFiButton';

interface CutscenePlayerProps {
  playerName: string;
  onComplete: () => void;
}

export const CutscenePlayer: React.FC<CutscenePlayerProps> = ({
  playerName,
  onComplete,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [subtitlesOn, setSubtitlesOn] = useState(true);

  const slide = CUTSCENE_SLIDES[slideIndex];
  const durationMs = slide.durationSeconds * 1000;

  useEffect(() => {
    setProgress(0);
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const ratio = Math.min(1, elapsed / durationMs);
      setProgress(ratio);
      if (ratio >= 1) {
        window.clearInterval(timer);
        if (slideIndex < CUTSCENE_SLIDES.length - 1) {
          setSlideIndex((i) => i + 1);
        } else {
          onComplete();
        }
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, [slideIndex, durationMs, onComplete]);

  const subtitleText = slide.subtitleText.replace(/\bKim\b/g, playerName || 'Kim');

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0D0B09]">
      {/* Animated slide background */}
      <img
        key={slide.cueId}
        src={slide.image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
        style={{
          transform: `scale(${1.0 + progress * 0.05})`,
          transition: 'transform 120ms linear',
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[#0D0B09]/25" />

      {/* Top letterbox bar */}
      <div className="absolute inset-x-0 top-0 z-20 flex h-16 items-center justify-between bg-[#0D0B09] px-6 sm:h-20">
        <div className="flex items-center gap-3">
          <span className="font-mono-tab text-[10px] tracking-[0.26em] text-[#C8A25A] uppercase">
            Prólogo · Cena 0{slideIndex + 1}/0{CUTSCENE_SLIDES.length}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioManager.playSelect();
              setSubtitlesOn((s) => !s);
            }}
            className={`flex h-8 cursor-pointer items-center gap-1.5 border px-3 font-mono-tab text-[10px] tracking-[0.14em] uppercase clip-chamfer-sm ${
              subtitlesOn
                ? 'border-[#C8A25A] bg-[#1D1712] text-[#E6D3A3]'
                : 'border-[#5B4732]/60 bg-[#14110E] text-[#A69578]'
            }`}
          >
            <Subtitles className="h-3.5 w-3.5" />
            <span>Legendas</span>
          </button>

          <SciFiButton
            size="sm"
            variant="ghost"
            showChevron={false}
            onClick={onComplete}
          >
            <span>Saltar</span>
            <SkipForward className="h-3.5 w-3.5" />
          </SciFiButton>
        </div>
      </div>

      {/* Bottom letterbox bar with subtitle and progress */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex min-h-24 flex-col items-center justify-center bg-[#0D0B09] px-6 py-4">
        {subtitlesOn && (
          <p className="max-w-2xl text-center font-display text-sm leading-relaxed tracking-[0.08em] text-[#EFE3C8] sm:text-base">
            “{subtitleText}”
          </p>
        )}

        {/* Slide progress segments */}
        <div className="mt-4 flex w-full max-w-md items-center gap-2">
          {CUTSCENE_SLIDES.map((s, idx) => (
            <div
              key={s.cueId}
              className="h-[3px] flex-1 overflow-hidden bg-[#282119]"
            >
              <div
                className="h-full bg-[#C8A25A] transition-all duration-75"
                style={{
                  width:
                    idx < slideIndex
                      ? '100%'
                      : idx === slideIndex
                        ? `${Math.round(progress * 100)}%`
                        : '0%',
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
