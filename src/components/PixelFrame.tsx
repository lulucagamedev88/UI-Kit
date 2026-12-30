import React from 'react';
import { VeinsOverlay } from './VeinsOverlay';
import { ItemRarity } from '../data/molimoData';
import { playUiSound, UiAudioId } from '../utils/uiAudio';

export type PanelVariant = 'simple' | 'royal' | 'ancestral';
export type ButtonInteractionState = 'normal' | 'hover' | 'focus' | 'pressed' | 'disabled';
export type ButtonSigil = 'none' | 'diamond' | 'chevron' | 'play' | 'skip';

interface PixelPanelProps {
  children: React.ReactNode;
  variant?: PanelVariant;
  /** Signature top-left trapezoidal chamfered header tab */
  tabTitle?: string;
  /** Optional quiet right-side metadata aligned with the top tab */
  tabRight?: React.ReactNode;
  ornaments?: boolean;
  veins?: boolean;
  veinsOpacity?: number;
  veinsOffset?: [number, number];
  className?: string;
}

/**
 * Desolate Futuristic Fantasy — Minimalist Royal Frame:
 * Thin antique-gold hairlines with intentional asymmetric breaks, 45° chamfered corners,
 * airy internal space, and restored Artfact/Veins backdrop integration.
 */
export const PixelPanel: React.FC<PixelPanelProps> = ({
  children,
  variant = 'royal',
  tabTitle,
  tabRight,
  ornaments = true,
  veins = false,
  veinsOpacity = 0.065,
  veinsOffset = [0, 0],
  className = '',
}) => {
  const outerStroke =
    variant === 'simple'
      ? 'rgba(122, 94, 59, 0.55)'
      : variant === 'ancestral'
      ? 'rgba(214, 178, 108, 0.72)'
      : 'rgba(200, 162, 90, 0.58)';

  const surfaceBg =
    variant === 'simple'
      ? 'bg-[#0D0B09]/78'
      : variant === 'ancestral'
      ? 'molimo-stone-surface'
      : 'bg-[#0E0B09]/85';

  const chamferSize = variant === 'simple' ? 6 : 9;

  return (
    <div className={`relative ${tabTitle ? 'pt-4' : ''}`}>
      {/* Signature Top-Left Trapezoidal Chamfered Header Tab */}
      {tabTitle && (
        <div className="relative z-20 flex items-end justify-between gap-3 mb-[-1px]">
          <div className="relative inline-flex items-center bg-[#14100D]/95 px-4 pr-7 py-1 molimo-header-tab border-t border-l border-[#C8A25A]/70">
            <svg
              aria-hidden="true"
              viewBox="0 0 18 28"
              className="pointer-events-none absolute top-0 right-0 h-full w-[18px]"
              preserveAspectRatio="none"
            >
              <line x1="1" y1="0" x2="17" y2="28" stroke={outerStroke} strokeWidth="1" />
            </svg>
            <span className="font-royal text-[11px] font-semibold tracking-[0.18em] text-[#EFE3C8] uppercase whitespace-nowrap">
              {tabTitle}
            </span>
          </div>
          {tabRight && <div className="pb-1 pr-1">{tabRight}</div>}
        </div>
      )}

      {/* Main Minimalist Chamfered Container */}
      <div
        className={`relative overflow-hidden ${surfaceBg} ${
          variant === 'simple' ? 'molimo-chamfer-sm' : 'molimo-chamfer-md'
        } ${className}`}
      >
        {veins && (
          <VeinsOverlay
            opacity={veinsOpacity}
            offsetX={veinsOffset[0]}
            offsetY={veinsOffset[1]}
            className="z-0"
          />
        )}

        {/* Delicate 1px Hairlines with subtle geometric breaks (no heavy solid boxes) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 h-px z-20"
          style={{ left: `${chamferSize}px`, right: `${variant === 'simple' ? 28 : chamferSize}px`, backgroundColor: outerStroke }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 h-px z-20"
          style={{ left: `${variant === 'simple' ? 28 : chamferSize}px`, right: `${chamferSize}px`, backgroundColor: outerStroke }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 w-px z-20"
          style={{ top: `${chamferSize}px`, bottom: `${variant === 'simple' ? 22 : chamferSize}px`, backgroundColor: outerStroke }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 w-px z-20"
          style={{ top: `${variant === 'simple' ? 22 : chamferSize}px`, bottom: `${chamferSize}px`, backgroundColor: outerStroke }}
        />

        {/* Crisp 45° Corner Bevel Vectors */}
        {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => {
          const posClass =
            corner === 'tl'
              ? 'top-0 left-0'
              : corner === 'tr'
              ? 'top-0 right-0'
              : corner === 'bl'
              ? 'bottom-0 left-0'
              : 'bottom-0 right-0';

          const lineCoords =
            corner === 'tl'
              ? { x1: 0, y1: chamferSize, x2: chamferSize, y2: 0 }
              : corner === 'tr'
              ? { x1: 0, y1: 0, x2: chamferSize, y2: chamferSize }
              : corner === 'bl'
              ? { x1: 0, y1: 0, x2: chamferSize, y2: chamferSize }
              : { x1: 0, y1: chamferSize, x2: chamferSize, y2: 0 };

          return (
            <svg
              key={corner}
              aria-hidden="true"
              width={chamferSize + 1}
              height={chamferSize + 1}
              viewBox={`0 0 ${chamferSize} ${chamferSize}`}
              className={`pointer-events-none absolute ${posClass} z-20`}
            >
              <line
                x1={lineCoords.x1}
                y1={lineCoords.y1}
                x2={lineCoords.x2}
                y2={lineCoords.y2}
                stroke={outerStroke}
                strokeWidth="1"
              />
            </svg>
          );
        })}

        {/* Minimalist Asymmetric Corner Hairline Ticks (Ancestral & Royal only) */}
        {ornaments && variant !== 'simple' && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[5px] left-[12px] w-3 h-px bg-[#E6D3A3]/45 z-20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[5px] right-[12px] w-3 h-px bg-[#E6D3A3]/45 z-20"
            />
            {variant === 'ancestral' && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[12px] left-[5px] w-px h-3 bg-[#E6D3A3]/40 z-20"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[12px] right-[5px] w-px h-3 bg-[#E6D3A3]/40 z-20"
                />
              </>
            )}
          </>
        )}

        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
};

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  sigil?: ButtonSigil;
  soundRole?: UiAudioId | 'none';
  forceState?: ButtonInteractionState;
}

const renderButtonSigil = (sigil: ButtonSigil, inkClass: string) => {
  if (sigil === 'none') return null;
  if (sigil === 'diamond') {
    return (
      <svg viewBox="0 0 10 10" className={`w-2.5 h-2.5 shrink-0 ${inkClass}`} aria-hidden="true">
        <polygon points="5,0.5 9.5,5 5,9.5 0.5,5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <polygon points="5,3 7,5 5,7 3,5" fill="currentColor" />
      </svg>
    );
  }
  if (sigil === 'chevron') {
    return (
      <svg viewBox="0 0 10 10" className={`w-2.5 h-2.5 shrink-0 ${inkClass}`} aria-hidden="true">
        <polyline points="3,2 7,5 3,8" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (sigil === 'play') {
    return (
      <svg viewBox="0 0 10 10" className={`w-2.5 h-2.5 shrink-0 ${inkClass}`} aria-hidden="true">
        <polygon points="2.5,1.5 8.5,5 2.5,8.5" fill="currentColor" />
      </svg>
    );
  }
  if (sigil === 'skip') {
    return (
      <svg viewBox="0 0 12 10" className={`w-3 h-2.5 shrink-0 ${inkClass}`} aria-hidden="true">
        <polygon points="1,1.5 6.5,5 1,8.5" fill="currentColor" />
        <line x1="9" y1="1.5" x2="9" y2="8.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  return null;
};

/**
 * Rectangular Asymmetric Sci-Fi Royal Button ("Validar Pacote" canonical silhouette):
 * Top-left cut (9px), bottom-left square, top-right square, bottom-right cut (9px).
 * Crisp futuristic hover/select/deselect sheen, edge rails, and targeting indicator.
 */
export const PixelButton: React.FC<PixelButtonProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  sigil = 'none',
  soundRole,
  forceState,
  disabled,
  onClick,
  onMouseEnter,
  onFocus,
  className = '',
  ...props
}) => {
  const isDisabled = Boolean(disabled) || forceState === 'disabled';
  const isForcedActive = forceState === 'hover' || forceState === 'focus' || forceState === 'pressed';
  const effectiveSound: UiAudioId | 'none' =
    soundRole ?? (variant === 'danger' || variant === 'ghost' ? 'exit' : 'enter');

  const sizeClasses =
    size === 'sm'
      ? 'px-5 py-2 text-[11px] min-h-[34px]'
      : size === 'lg'
      ? 'px-8 py-3 text-xs sm:text-sm min-h-[44px]'
      : 'px-6 py-2.5 text-xs min-h-[38px]';

  const getVisualPreset = () => {
    if (isDisabled) {
      return {
        bg: 'rgba(16, 13, 10, 0.45)',
        text: 'text-[#5C4E3E]',
        accentLine: 'rgba(92, 78, 62, 0.35)',
        bevelLine: 'rgba(92, 78, 62, 0.35)',
        sigilColor: 'text-[#5C4E3E]',
        hoverEdge: '',
        hoverRail: '',
        indicatorColor: 'rgba(92, 78, 62, 0.3)',
      };
    }

    if (variant === 'primary') {
      if (forceState === 'pressed') {
        return {
          bg: '#C8B07C',
          text: 'text-[#110E0B]',
          accentLine: '#FFF5DC',
          bevelLine: '#FFF5DC',
          sigilColor: 'text-[#110E0B]',
          hoverEdge: 'group-hover:bg-[#FFF5DC]',
          hoverRail: 'bg-[#120F0C]',
          indicatorColor: '#120F0C',
        };
      }
      if (forceState === 'hover' || forceState === 'focus') {
        return {
          bg: '#F2E5C4',
          text: 'text-[#0E0B08]',
          accentLine: '#FFFFFF',
          bevelLine: '#FFFFFF',
          sigilColor: 'text-[#0E0B08]',
          hoverEdge: 'group-hover:bg-[#FFFFFF]',
          hoverRail: 'bg-[#0E0B08]',
          indicatorColor: '#0E0B08',
        };
      }
      return {
        bg: '#DFCFA6',
        text: 'text-[#120F0C]',
        accentLine: 'rgba(239, 227, 200, 0.85)',
        bevelLine: 'rgba(255, 245, 220, 0.92)',
        sigilColor: 'text-[#120F0C]',
        hoverEdge: 'group-hover:bg-[#FFFFFF]',
        hoverRail: 'bg-[#0E0B08]/80',
        indicatorColor: '#120F0C',
      };
    }

    if (variant === 'danger') {
      if (forceState === 'pressed') {
        return {
          bg: 'rgba(64, 24, 20, 0.94)',
          text: 'text-[#F8EDE8]',
          accentLine: 'rgba(220, 118, 98, 0.95)',
          bevelLine: 'rgba(240, 150, 130, 0.95)',
          sigilColor: 'text-[#E89180]',
          hoverEdge: 'group-hover:bg-[#E89180]',
          hoverRail: 'bg-[#E89180]',
          indicatorColor: '#E89180',
        };
      }
      if (forceState === 'hover' || forceState === 'focus') {
        return {
          bg: 'rgba(54, 21, 18, 0.9)',
          text: 'text-[#F8EDE8]',
          accentLine: 'rgba(220, 118, 98, 0.88)',
          bevelLine: 'rgba(235, 138, 118, 0.95)',
          sigilColor: 'text-[#E89180]',
          hoverEdge: 'group-hover:bg-[#E89180]',
          hoverRail: 'bg-[#E89180]',
          indicatorColor: '#E89180',
        };
      }
      return {
        bg: 'rgba(22, 13, 12, 0.68)',
        text: 'text-[#D8B4AC]',
        accentLine: 'rgba(148, 64, 56, 0.62)',
        bevelLine: 'rgba(176, 84, 74, 0.78)',
        sigilColor: 'text-[#C46E62]',
        hoverEdge: 'group-hover:bg-[#E08A78]',
        hoverRail: 'bg-[#E08A78]',
        indicatorColor: '#D47B6A',
      };
    }

    if (variant === 'ghost') {
      if (forceState === 'hover' || forceState === 'focus') {
        return {
          bg: 'rgba(28, 22, 16, 0.72)',
          text: 'text-[#EFE3C8]',
          accentLine: 'rgba(230, 211, 163, 0.8)',
          bevelLine: 'rgba(245, 232, 196, 0.88)',
          sigilColor: 'text-[#E6D3A3]',
          hoverEdge: 'group-hover:bg-[#EFE3C8]',
          hoverRail: 'bg-[#E6D3A3]',
          indicatorColor: '#E6D3A3',
        };
      }
      return {
        bg: 'rgba(12, 10, 8, 0.25)',
        text: 'text-[#D8C7A4]',
        accentLine: 'rgba(122, 94, 59, 0.42)',
        bevelLine: 'rgba(160, 128, 82, 0.52)',
        sigilColor: 'text-[#C8A25A]',
        hoverEdge: 'group-hover:bg-[#E6D3A3]',
        hoverRail: 'bg-[#E6D3A3]',
        indicatorColor: '#E6D3A3',
      };
    }

    // Secondary: Sleek dark sci-fi chamfered rectangle; crisp champagne lock on Hover/Focus
    if (forceState === 'pressed') {
      return {
        bg: 'rgba(42, 33, 24, 0.96)',
        text: 'text-[#FFF6E0]',
        accentLine: 'rgba(244, 228, 188, 0.95)',
        bevelLine: 'rgba(255, 245, 220, 0.95)',
        sigilColor: 'text-[#FFF6E0]',
        hoverEdge: 'group-hover:bg-[#FFF5DC]',
        hoverRail: 'bg-[#EFE3C8]',
        indicatorColor: '#EFE3C8',
      };
    }
    if (forceState === 'hover' || forceState === 'focus') {
      return {
        bg: 'rgba(36, 28, 20, 0.92)',
        text: 'text-[#FFF6E0]',
        accentLine: 'rgba(230, 211, 163, 0.92)',
        bevelLine: 'rgba(244, 228, 188, 0.98)',
        sigilColor: 'text-[#F2E2B8]',
        hoverEdge: 'group-hover:bg-[#FFF5DC]',
        hoverRail: 'bg-[#E6D3A3]',
        indicatorColor: '#EFE3C8',
      };
    }
    return {
      bg: 'rgba(15, 12, 9, 0.72)',
      text: 'text-[#E5D7BC]',
      accentLine: 'rgba(138, 108, 68, 0.58)',
      bevelLine: 'rgba(200, 162, 90, 0.7)',
      sigilColor: 'text-[#C8A25A]',
      hoverEdge: 'group-hover:bg-[#F2E2B8]',
      hoverRail: 'bg-[#E6D3A3]',
      indicatorColor: '#E6D3A3',
    };
  };

  const visual = getVisualPreset();
  const hoverCss = isDisabled
    ? 'cursor-not-allowed opacity-60'
    : variant === 'primary'
    ? 'cursor-pointer hover:bg-[#F2E5C4] hover:text-[#0E0B08] active:translate-y-[1px] active:brightness-95'
    : variant === 'danger'
    ? 'cursor-pointer hover:bg-[#361512]/90 hover:text-[#F8EDE8] active:translate-y-[1px]'
    : variant === 'ghost'
    ? 'cursor-pointer hover:bg-[#1C1610]/76 hover:text-[#EFE3C8] active:translate-y-[1px]'
    : 'cursor-pointer hover:bg-[#241C14]/92 hover:text-[#FFF6E0] active:translate-y-[1px]';

  const focusRing =
    forceState === 'focus'
      ? 'outline-1 outline-offset-2 outline-[#E6D3A3]/80'
      : 'focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]/80';

  return (
    <button
      type="button"
      disabled={isDisabled}
      onMouseEnter={(e) => {
        if (!isDisabled) playUiSound('select', 0.62);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        if (!isDisabled) playUiSound('select', 0.62);
        onFocus?.(e);
      }}
      onClick={(e) => {
        if (!isDisabled && effectiveSound !== 'none') {
          playUiSound(effectiveSound);
        }
        onClick?.(e);
      }}
      style={{ backgroundColor: visual.bg }}
      className={`group font-royal relative overflow-hidden inline-flex items-center justify-center gap-2 font-medium tracking-[0.16em] uppercase whitespace-nowrap shrink-0 select-none transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] molimo-silhouette-btn ${
        isForcedActive ? 'molimo-scifi-active' : ''
      } ${sizeClasses} ${visual.text} ${hoverCss} ${focusRing} ${
        forceState === 'pressed' ? 'translate-y-[1px]' : ''
      } ${className}`}
      {...props}
    >
      {/* Sci-fi scanline veil on hover/focus */}
      {!isDisabled && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 molimo-scifi-scan transition-opacity duration-200 ${
              isForcedActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
            }`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 molimo-scifi-sweep"
          />
        </>
      )}

      {/* Full rectangular perimeter hairlines respecting TL + BR 9px cuts */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-[9px] right-0 h-px transition-colors duration-200 ${visual.hoverEdge}`}
        style={{ backgroundColor: visual.accentLine }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 right-[9px] h-px transition-colors duration-200 ${visual.hoverEdge}`}
        style={{ backgroundColor: visual.accentLine }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-[9px] bottom-0 w-px transition-colors duration-200 ${visual.hoverEdge}`}
        style={{ backgroundColor: visual.accentLine }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 top-0 bottom-[9px] w-px transition-colors duration-200 ${visual.hoverEdge}`}
        style={{ backgroundColor: visual.accentLine }}
      />

      {/* Asymmetric Diagonal 45° Corner Bevels (TL + BR only) */}
      <svg
        aria-hidden="true"
        width="10"
        height="10"
        viewBox="0 0 9 9"
        className="pointer-events-none absolute top-0 left-0"
      >
        <line x1="0" y1="9" x2="9" y2="0" stroke={visual.bevelLine} strokeWidth="1" />
      </svg>
      <svg
        aria-hidden="true"
        width="10"
        height="10"
        viewBox="0 0 9 9"
        className="pointer-events-none absolute bottom-0 right-0"
      >
        <line x1="0" y1="9" x2="9" y2="0" stroke={visual.bevelLine} strokeWidth="1" />
      </svg>

      {/* Futuristic left lock rail that expands smoothly on select/hover and retracts on deselect */}
      {!isDisabled && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 bottom-0 w-[2px] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isForcedActive
              ? 'h-[calc(100%-9px)] opacity-100'
              : 'h-0 opacity-0 group-hover:h-[calc(100%-9px)] group-hover:opacity-100 group-focus-visible:h-[calc(100%-9px)] group-focus-visible:opacity-100'
          }`}
          style={{ backgroundColor: visual.indicatorColor }}
        />
      )}

      {sigil !== 'none' && (
        <span className="relative z-10 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[1px]">
          {renderButtonSigil(sigil, visual.sigilColor)}
        </span>
      )}
      <span className="relative z-10 leading-none">{children}</span>
    </button>
  );
};

interface MenuListButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  selected?: boolean;
  tone?: 'default' | 'danger';
  soundRole?: UiAudioId | 'none';
  forceState?: ButtonInteractionState;
}

/**
 * Sci-Fi Royal Menu Button — exact same rectangular chamfer silhouette as "Validar Pacote":
 * Top-left cut (9px), bottom-left square, top-right square, bottom-right cut (9px).
 * Smooth futuristic select / deselect / hover energy sweep and targeting lock rail.
 */
export const MenuListButton: React.FC<MenuListButtonProps> = ({
  label,
  selected = false,
  tone = 'default',
  soundRole = 'enter',
  forceState,
  disabled = false,
  onClick,
  onMouseEnter,
  onFocus,
  className = '',
  ...props
}) => {
  const isDisabled = disabled || forceState === 'disabled';
  const effectiveState: ButtonInteractionState =
    forceState ?? (isDisabled ? 'disabled' : selected ? 'hover' : 'normal');

  const isHighlighted = effectiveState === 'hover' || effectiveState === 'pressed' || effectiveState === 'focus';
  const isDanger = tone === 'danger';

  const bgStyle = isDisabled
    ? 'rgba(14, 11, 9, 0.36)'
    : isHighlighted
    ? isDanger
      ? 'rgba(64, 22, 19, 0.92)'
      : '#E6D3A3'
    : 'rgba(16, 13, 10, 0.62)';

  const edgeColor = isDisabled
    ? 'rgba(88, 74, 58, 0.32)'
    : isHighlighted
    ? isDanger
      ? 'rgba(230, 128, 110, 0.92)'
      : '#FFF5DC'
    : isDanger
    ? 'rgba(148, 64, 56, 0.48)'
    : 'rgba(138, 108, 68, 0.48)';

  const textClass = isDisabled
    ? 'text-[#5A4C3D] cursor-not-allowed'
    : isHighlighted
    ? isDanger
      ? 'text-[#F8EDE8] font-semibold cursor-pointer'
      : 'text-[#110E0B] font-semibold cursor-pointer'
    : isDanger
    ? 'text-[#D8B4AC] hover:text-[#F8EDE8] cursor-pointer'
    : 'text-[#E5D7BC] hover:text-[#FFF6E0] cursor-pointer';

  const railColor = isDanger ? '#E89180' : '#110E0B';
  const hoverEdgeClass = isDisabled
    ? ''
    : isDanger
    ? 'group-hover:bg-[#E89180]'
    : 'group-hover:bg-[#FFF5DC]';

  return (
    <button
      type="button"
      disabled={isDisabled}
      onMouseEnter={(e) => {
        if (!isDisabled) playUiSound('select', 0.68);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        if (!isDisabled) playUiSound('select', 0.68);
        onFocus?.(e);
      }}
      onClick={(e) => {
        if (isDisabled) return;
        if (soundRole !== 'none') playUiSound(soundRole);
        onClick?.(e);
      }}
      style={{ backgroundColor: bgStyle }}
      className={`group font-royal relative overflow-hidden w-full text-left px-4 py-2.5 text-xs tracking-[0.16em] uppercase whitespace-nowrap shrink-0 select-none molimo-silhouette-btn transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#E6D3A3]/80 ${
        isHighlighted ? 'molimo-scifi-active' : ''
      } ${textClass} ${effectiveState === 'pressed' ? 'translate-y-[1px] brightness-95' : ''} ${className}`}
      {...props}
    >
      {/* Sci-fi scanline & light-sweep layers */}
      {!isDisabled && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 molimo-scifi-scan transition-opacity duration-200 ${
              isHighlighted ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
            }`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 molimo-scifi-sweep"
          />
        </>
      )}

      {/* Perimeter hairlines matching TL + BR cut silhouette */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-[9px] right-0 h-px transition-colors duration-200 ${hoverEdgeClass}`}
        style={{ backgroundColor: edgeColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 right-[9px] h-px transition-colors duration-200 ${hoverEdgeClass}`}
        style={{ backgroundColor: edgeColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-[9px] bottom-0 w-px transition-colors duration-200 ${hoverEdgeClass}`}
        style={{ backgroundColor: edgeColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 top-0 bottom-[9px] w-px transition-colors duration-200 ${hoverEdgeClass}`}
        style={{ backgroundColor: edgeColor }}
      />

      {/* Asymmetric Diagonal 45° Corner Bevels (TL + BR only) */}
      <svg
        aria-hidden="true"
        width="10"
        height="10"
        viewBox="0 0 9 9"
        className="pointer-events-none absolute top-0 left-0"
      >
        <line x1="0" y1="9" x2="9" y2="0" stroke={edgeColor} strokeWidth="1" />
      </svg>
      <svg
        aria-hidden="true"
        width="10"
        height="10"
        viewBox="0 0 9 9"
        className="pointer-events-none absolute bottom-0 right-0"
      >
        <line x1="0" y1="9" x2="9" y2="0" stroke={edgeColor} strokeWidth="1" />
      </svg>

      {/* Left sci-fi vertical lock rail */}
      {!isDisabled && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 bottom-0 w-[3px] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isHighlighted
              ? 'h-[calc(100%-9px)] opacity-100'
              : 'h-0 opacity-0 group-hover:h-[calc(100%-9px)] group-hover:opacity-100'
          }`}
          style={{ backgroundColor: isHighlighted ? railColor : isDanger ? '#E89180' : '#E6D3A3' }}
        />
      )}

      {/* Label + subtle futuristic chevron indicator */}
      <span className="relative z-10 flex items-center justify-between gap-2 leading-none">
        <span
          className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isHighlighted ? 'translate-x-1.5' : 'translate-x-0 group-hover:translate-x-1.5'
          }`}
        >
          {label}
        </span>
        {!isDisabled && (
          <svg
            viewBox="0 0 10 10"
            aria-hidden="true"
            className={`w-2.5 h-2.5 shrink-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isHighlighted
                ? 'opacity-90 translate-x-0'
                : 'opacity-0 -translate-x-2 group-hover:opacity-80 group-hover:translate-x-0'
            }`}
          >
            <polyline points="2.5,2 6.5,5 2.5,8" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        )}
      </span>
    </button>
  );
};

interface ArchitecturalTabButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  soundRole?: UiAudioId | 'none';
}

/**
 * Clean Unboxed Architectural Filter / Category Tab:
 * Minimal text with fine antique-gold underline rule & subtle surface tint (never a thick boxed pill).
 */
export const ArchitecturalTabButton: React.FC<ArchitecturalTabButtonProps> = ({
  children,
  active = false,
  soundRole = 'enter',
  disabled = false,
  onClick,
  onMouseEnter,
  className = '',
  ...props
}) => (
  <button
    type="button"
    disabled={disabled}
    onMouseEnter={(e) => {
      if (!disabled) playUiSound('select', 0.52);
      onMouseEnter?.(e);
    }}
    onClick={(e) => {
      if (disabled) return;
      if (soundRole !== 'none') playUiSound(soundRole);
      onClick?.(e);
    }}
    className={`font-royal relative px-3.5 py-1.5 text-[11px] tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors duration-100 focus-visible:outline-1 focus-visible:outline-[#E6D3A3] ${
      disabled
        ? 'text-[#554839] border-b border-transparent cursor-not-allowed opacity-60'
        : active
        ? 'bg-[#E6D3A3]/14 text-[#EFE3C8] font-semibold border-b-2 border-[#C8A25A] cursor-pointer'
        : 'bg-transparent text-[#A69578] border-b border-[#5B4732]/35 hover:text-[#EFE3C8] hover:border-[#C8A25A]/60 cursor-pointer'
    } ${className}`}
    {...props}
  >
    <span className="relative z-10 leading-none">{children}</span>
  </button>
);

export const PixelDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center gap-3 w-full ${className}`} aria-hidden="true">
    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#7A5E3B]/55 to-[#C8A25A]/60" />
    <div className="w-1.5 h-1.5 rotate-45 border border-[#C8A25A]/75" />
    <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#7A5E3B]/55 to-[#C8A25A]/60" />
  </div>
);

interface PixelProgressBarProps {
  label: string;
  current: number;
  max: number;
  tone: 'olive' | 'amber' | 'clay' | 'gold' | 'ruby' | 'champagne';
  segments?: number;
  statusText?: string;
}

export const PixelProgressBar: React.FC<PixelProgressBarProps> = ({
  label,
  current,
  max,
  tone,
  segments = 5,
  statusText,
}) => {
  const safeMax = Math.max(1, max);
  const ratio = Math.max(0, Math.min(1, current / safeMax));
  const blockCount = Math.max(1, segments);
  const filledBlocks = current <= 0 ? 0 : Math.min(blockCount, Math.max(1, Math.round(ratio * blockCount)));

  const fillColor =
    tone === 'clay' || tone === 'ruby'
      ? '#8C2D2D'
      : tone === 'olive' || tone === 'champagne'
      ? '#DFCFA6'
      : '#C8A25A';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-royal text-[#D8C7A4] tracking-wider">{label}</span>
        <div className="flex items-center gap-2 font-mono tabular-nums">
          {statusText && <span className="text-[10px] text-[#A69578]">{statusText}</span>}
          <span className="text-[#EFE3C8] font-semibold">
            {current}/{max}
          </span>
        </div>
      </div>
      <div
        className="h-2.5 bg-[#0D0B09] border border-[#7A5E3B]/65 p-[2px] flex gap-[3px]"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        {Array.from({ length: blockCount }).map((_, idx) => (
          <div
            key={idx}
            className="flex-1 h-full transition-colors duration-150"
            style={{
              backgroundColor: idx < filledBlocks ? fillColor : '#1A1510',
            }}
          />
        ))}
      </div>
    </div>
  );
};

interface PixelSlotProps {
  selected?: boolean;
  rarity?: ItemRarity;
  onClick?: () => void;
  children?: React.ReactNode;
  quantity?: number;
  label?: string;
  sizeClass?: string;
}

export const PixelSlot: React.FC<PixelSlotProps> = ({
  selected = false,
  rarity,
  onClick,
  children,
  quantity,
  label,
  sizeClass = 'w-16 h-16',
}) => {
  const rarityClass =
    rarity === 'Sagrado'
      ? 'pixel-slot-sacred'
      : rarity === 'Nobre'
      ? 'pixel-slot-gold'
      : 'pixel-slot-recessed';

  const selectedStyle = selected
    ? 'border-[#EFE3C8] bg-[#241C14] shadow-[inset_0_0_0_1px_#E6D3A3]'
    : '';

  if (onClick) {
    return (
      <button
        type="button"
        onMouseEnter={() => playUiSound('select', 0.58)}
        onFocus={() => playUiSound('select', 0.58)}
        onClick={() => {
          playUiSound('enter', 0.75);
          onClick();
        }}
        aria-label={label}
        className={`relative flex items-center justify-center ${sizeClass} ${rarityClass} ${selectedStyle} transition-colors duration-100 cursor-pointer hover:border-[#C8A25A] focus-visible:outline-1 focus-visible:outline-[#E6D3A3]`}
      >
        {children}
        {typeof quantity === 'number' && quantity > 1 && (
          <span className="absolute bottom-1 right-1 px-1 bg-[#0D0B09]/92 text-[#EFE3C8] font-mono text-[10px] leading-tight tabular-nums">
            {quantity}
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      aria-label={label}
      className={`relative flex items-center justify-center ${sizeClass} ${rarityClass} ${selectedStyle}`}
    >
      {children}
      {typeof quantity === 'number' && quantity > 1 && (
        <span className="absolute bottom-1 right-1 px-1 bg-[#0D0B09]/92 text-[#EFE3C8] font-mono text-[10px] leading-tight tabular-nums">
          {quantity}
        </span>
      )}
    </div>
  );
};
