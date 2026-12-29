import React, { useState } from 'react';
import { audioManager } from '../utils/audioManager';

export type SciFiButtonVariant = 'normal' | 'primary' | 'danger' | 'ghost';

interface SciFiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: SciFiButtonVariant;
  selected?: boolean;
  showChevron?: boolean;
  soundOnClick?: 'enter' | 'exit' | 'select' | 'none';
  align?: 'left' | 'center';
  size?: 'sm' | 'md' | 'lg';
}

export const SciFiButton: React.FC<SciFiButtonProps> = ({
  children,
  variant = 'normal',
  selected = false,
  showChevron = true,
  soundOnClick = 'enter',
  align = 'left',
  size = 'md',
  disabled = false,
  className = '',
  onClick,
  onMouseEnter,
  onFocus,
  ...rest
}) => {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);

  const isActive = !disabled && (hovered || focused || selected);

  const triggerSweep = () => {
    setSweepKey((k) => k + 1);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      if (!hovered) {
        audioManager.playSelect();
        triggerSweep();
      }
      setHovered(true);
    }
    onMouseEnter?.(e);
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    if (!disabled) {
      setFocused(true);
      triggerSweep();
    }
    onFocus?.(e);
  };

  const handleBlur = () => {
    setFocused(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    triggerSweep();
    if (soundOnClick === 'enter') audioManager.playEnter();
    else if (soundOnClick === 'exit') audioManager.playExit();
    else if (soundOnClick === 'select') audioManager.playSelect();
    onClick?.(e);
  };

  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-3.5 text-[11px] tracking-[0.14em]'
      : size === 'lg'
        ? 'h-12 px-6 text-[13px] tracking-[0.18em]'
        : 'h-10 px-4 text-[12px] tracking-[0.16em]';

  let surfaceClass = 'bg-[#1D1712]/90 border-[#7A5E3B]/75 text-[#E5D7BC]';
  let railClass = 'bg-[#E6D3A3]';

  if (disabled) {
    surfaceClass = 'bg-[#14110E]/70 border-[#5B4732]/35 text-[#5A4C3D] cursor-not-allowed';
  } else if (variant === 'danger') {
    surfaceClass = isActive
      ? 'bg-[#8C2D2D] border-[#C76D5C] text-[#EFE3C8]'
      : 'bg-[#3D1515]/85 border-[#8C2D2D]/90 text-[#EFE3C8]';
    railClass = 'bg-[#EFE3C8]';
  } else if (variant === 'primary') {
    surfaceClass = isActive
      ? 'bg-[#EFE3C8] border-[#E6D3A3] text-[#110E0B]'
      : 'bg-[#C8A25A] border-[#E6D3A3]/80 text-[#110E0B]';
    railClass = 'bg-[#110E0B]';
  } else if (variant === 'ghost') {
    surfaceClass = isActive
      ? 'bg-[#282119]/90 border-[#C8A25A]/70 text-[#EFE3C8]'
      : 'bg-transparent border-[#5B4732]/50 text-[#D8C7A4]';
    railClass = 'bg-[#C8A25A]';
  } else {
    surfaceClass = isActive
      ? 'bg-[#E6D3A3] border-[#EFE3C8] text-[#110E0B]'
      : 'bg-[#1D1712]/88 border-[#7A5E3B]/75 text-[#E5D7BC]';
    railClass = 'bg-[#110E0B]';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleClick}
      className={`group relative inline-flex items-center overflow-hidden border clip-scifi font-display font-semibold uppercase select-none transition-colors duration-150 active:translate-y-[1.5px] cursor-pointer ${
        align === 'center' ? 'justify-center' : 'justify-between'
      } ${sizeClasses} ${surfaceClass} ${className}`}
      {...rest}
    >
      {/* Subtle scanline texture on active */}
      <span
        className={`pointer-events-none absolute inset-0 scifi-scanlines transition-opacity duration-200 ${
          isActive ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Left vertical lock rail */}
      <span
        className={`pointer-events-none absolute left-0 top-0 bottom-0 w-[3px] origin-center transition-transform duration-200 ease-out ${railClass} ${
          isActive ? 'scale-y-100' : 'scale-y-0'
        }`}
      />

      {/* Diagonal luminous sweep */}
      {sweepKey > 0 && !disabled && (
        <span
          key={sweepKey}
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-[#EFE3C8]/55 to-transparent animate-scifi-sweep"
        />
      )}

      {/* Content with +6px nudge on active */}
      <span
        className={`relative z-10 flex items-center gap-2 transition-transform duration-200 ease-out ${
          isActive && align === 'left' ? 'translate-x-[6px]' : 'translate-x-0'
        }`}
      >
        {children}
      </span>

      {/* Gold/dark chevron indicator on right */}
      {showChevron && align === 'left' && !disabled && (
        <span
          className={`relative z-10 ml-3 flex items-center transition-all duration-200 ${
            isActive ? 'opacity-90 translate-x-0' : 'opacity-0 -translate-x-1'
          }`}
        >
          <svg
            width="10"
            height="12"
            viewBox="0 0 10 12"
            fill="none"
            className="block"
            aria-hidden="true"
          >
            <path
              d="M2 1.5L7.5 6L2 10.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="square"
            />
          </svg>
        </span>
      )}
    </button>
  );
};
