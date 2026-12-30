import React from 'react';

interface DesolateBackdropProps {
  /** Controls atmospheric scrim darkness depending on foreground density */
  tone?: 'menu' | 'loading' | 'registration' | 'modal' | 'hud' | 'ambient';
  /** Shifts focal solar position slightly to frame split layouts cleanly */
  align?: 'center' | 'right';
  showDust?: boolean;
  className?: string;
}

const DUST_MOTES = [
  { left: '14%', top: '26%', size: 2, delay: '0s', duration: '12s' },
  { left: '28%', top: '62%', size: 2, delay: '1.8s', duration: '14s' },
  { left: '44%', top: '38%', size: 2, delay: '3.2s', duration: '11s' },
  { left: '61%', top: '22%', size: 2, delay: '0.9s', duration: '13s' },
  { left: '72%', top: '54%', size: 3, delay: '2.6s', duration: '15s' },
  { left: '84%', top: '34%', size: 2, delay: '4.1s', duration: '12s' },
  { left: '36%', top: '78%', size: 2, delay: '2.1s', duration: '13s' },
  { left: '54%', top: '71%', size: 2, delay: '0.4s', duration: '10s' },
];

/**
 * Shared atmospheric desolate royal fantasy backdrop:
 * Ancient monumental ruined citadels, large diffused golden sun, dusty sepia haze,
 * and subtle architectural depth matching desolate_solar_ruins_bg.png.
 */
export const DesolateBackdrop: React.FC<DesolateBackdropProps> = ({
  tone = 'menu',
  align = 'right',
  showDust = true,
  className = '',
}) => {
  const scrimStyle =
    tone === 'loading'
      ? 'linear-gradient(180deg, rgba(12,10,8,0.28) 0%, rgba(12,10,8,0.08) 46%, rgba(12,10,8,0.62) 100%)'
      : tone === 'registration'
      ? 'radial-gradient(ellipse at 50% 42%, rgba(12,10,8,0.38) 0%, rgba(12,10,8,0.68) 68%, rgba(8,6,5,0.88) 100%)'
      : tone === 'modal'
      ? 'radial-gradient(ellipse at 50% 50%, rgba(12,10,8,0.54) 0%, rgba(9,7,6,0.82) 100%)'
      : tone === 'hud'
      ? 'linear-gradient(180deg, rgba(12,10,8,0.3) 0%, rgba(12,10,8,0.12) 55%, rgba(12,10,8,0.52) 100%)'
      : tone === 'ambient'
      ? 'linear-gradient(180deg, rgba(12,10,8,0.72) 0%, rgba(12,10,8,0.84) 55%, rgba(12,10,8,0.96) 100%)'
      : 'linear-gradient(90deg, rgba(12,10,8,0.72) 0%, rgba(12,10,8,0.34) 46%, rgba(12,10,8,0.06) 100%)';

  return (
    <div aria-hidden="true" className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}>
      <img
        src="/assets/desolate_solar_ruins_bg.png"
        alt=""
        className={`absolute inset-0 w-full h-full object-cover ${
          align === 'right' ? 'object-[72%_50%]' : 'object-center'
        }`}
      />

      {/* Atmospheric directional sepia haze & contrast scrim */}
      <div className="absolute inset-0" style={{ background: scrimStyle }} />

      {/* Warm diffused solar atmospheric bloom */}
      <div
        className="absolute inset-0"
        style={{
          background:
            align === 'right'
              ? 'radial-gradient(circle at 74% 46%, rgba(235,216,174,0.18) 0%, rgba(200,162,90,0.06) 36%, transparent 62%)'
              : 'radial-gradient(circle at 56% 42%, rgba(235,216,174,0.16) 0%, rgba(200,162,90,0.05) 38%, transparent 64%)',
        }}
      />

      {/* Restrained edge vignette framing the ruined horizon */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 90px rgba(6, 5, 4, 0.72)',
        }}
      />

      {/* Floating warm dust motes (compositor-only animation) */}
      {showDust && (
        <div className="absolute inset-0 overflow-hidden">
          {DUST_MOTES.map((mote, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#EFE3C8]/60 molimo-dust-mote"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                animationDelay: mote.delay,
                animationDuration: mote.duration,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
