import React from 'react';

interface VeinsOverlayProps {
  /** Low atmospheric opacity between 0.05 and 0.35 so text & controls stay effortless to read */
  opacity?: number;
  /** Offset shift in px so adjacent panels don't align identically */
  offsetX?: number;
  offsetY?: number;
  /** Optional antique/champagne gold tint override */
  tintColor?: string;
  /** Tile scale factor in px (defaults to native 480x274 pattern) */
  tileWidth?: number;
  tileHeight?: number;
  className?: string;
}

/**
 * "As Veias do Reino" (The Veins of the Kingdom)
 * Reutiliza exatamente a textura original preservada no projeto
 * (/assets/aistudio/Alert_Health_copy_237dfec9.png — 480x274),
 * sem redesenhar linhas, quadrados ou ramificações.
 */
export const VeinsOverlay: React.FC<VeinsOverlayProps> = ({
  opacity = 0.08,
  offsetX = 0,
  offsetY = 0,
  tintColor = '#C8A25A',
  tileWidth = 480,
  tileHeight = 274,
  className = '',
}) => {
  const maskUrl = "url('/assets/aistudio/Alert_Health_copy_237dfec9.png')";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
      style={{
        opacity,
        backgroundColor: tintColor,
        WebkitMaskImage: maskUrl,
        maskImage: maskUrl,
        WebkitMaskRepeat: 'repeat',
        maskRepeat: 'repeat',
        WebkitMaskSize: `${tileWidth}px ${tileHeight}px`,
        maskSize: `${tileWidth}px ${tileHeight}px`,
        WebkitMaskPosition: `${offsetX}px ${offsetY}px`,
        maskPosition: `${offsetX}px ${offsetY}px`,
        maskMode: 'luminance',
      }}
    />
  );
};
